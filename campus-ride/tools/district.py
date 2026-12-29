"""Build one local, north-up campus map using public map data and optional elevation.
Example: python district.py ../../uestc-shahe shahe.osm --dem N30E104.hgt.gz
Regeneration needs numpy, scipy and shapely >= 2. No network calls.
"""

import argparse
import gzip
import json
from pathlib import Path

import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

import plan
from osm_scene import Atlas, flat, parts, rings


def footprint(a):
    shell, *holes = [np.asarray(v).reshape(-1, 2) for v in a]
    return Polygon(shell, holes).buffer(0)


def relief(site, source, scales, dest):
    # Approximate distant relief only. DEM samples include canopy and rooftops.
    with gzip.open(source, "rb") as fp:
        arr = np.frombuffer(fp.read(), dtype=">i2")
    n = int(np.sqrt(arr.size))
    arr = arr.reshape(n, n)
    x0, z0 = site["origin"]
    dx, dz = scales

    def axis(pos, scale):
        v = (pos % 1) * scale
        half = min(10700, (min(v, scale - v) - 100))
        grid = np.r_[
            np.arange(0, 1500, 36), np.arange(1550, 3500, 83), np.arange(3600, half, 144)
        ]
        return np.r_[-grid[:0:-1], grid].astype(int)

    x, z = axis(x0, dx), axis(z0, dz)
    lon, lat = np.meshgrid(x0 % 1 + x / dx, 1 - z0 % 1 + z / dz)
    sample = map_coordinates(
        arr, [lat * (n - 1), lon * (n - 1)], order=1, mode="nearest"
    ).astype(float)
    base = np.median(sample[(np.abs(x)[None, :] < 320) & (np.abs(z)[:, None] < 320)])
    sample[sample < -200] = base
    soft = gaussian_filter(sample - base, 1.25)
    level = np.maximum(0, soft - 4).round().astype(int)
    hills = {
        "level": level.ravel().tolist(),
        "x": x.tolist(),
        "z": z.tolist(),
        "rot": 0,
        "offset": [0, 0],
    }
    (dest / "relief.js").write_text(
        "// Skadi terrain · USGS SRTM · see SOURCES.md\nwindow.TourData.hills="
        + json.dumps(hills, separators=(",", ":"))
        + ";\n",
        encoding="utf8",
    )


def quadrangles(config, db):
    """Add locally drawn wings before routing paths and computing clearance.

    Outlines use the courtyard's own axes in metres. They participate in the
    same collisions, clipping, minimap and rail clearance as imported geometry.
    """
    ids = {a[0] for a in db["blocks"]}
    walks = list(config["paths"])
    for court in config.get("quadrangles", []):
        x, z, angle = court["frame"]
        c, s = np.cos(angle), np.sin(angle)

        def project(coords):
            points = np.asarray(coords, dtype=float).reshape(-1, 2)
            return flat(points @ [[c, s], [-s, c]] + [x, z])

        for key, kind, floors, height, shapes in court["buildings"]:
            if key in ids:
                raise ValueError(f"duplicate block {key}")
            outline = [project(r) for r in shapes]
            shell, *holes = (np.reshape(r, (-1, 2)) for r in outline)
            polygon = Polygon(shell, holes)
            if not polygon.is_valid or polygon.area < 4:
                raise ValueError(f"invalid building {key}")
            db["blocks"].append([key, kind, floors, height, 0, outline])
            ids.add(key)
        for kind, width, bridge, coords in court["paths"]:
            walks.append([kind, width, bridge, project(coords)])
    return walks


def ground_wings(config, db):
    """Cut only the lower floors of a teaching block for a covered street.

    Retain the full footprint in blocks for the roof, overhead map and track
    envelope. Ground-level wall rendering and collision use the same cuts.
    """
    by_id = {key: outline for key, *_, outline in db["blocks"]}
    for spec in config.get("arcades", []):
        strip = box(*spec["bounds"])
        for key in spec["crossings"]:
            original = footprint(by_id[key])
            clipped = original.difference(strip)
            pieces = [p for p in parts(clipped, "Polygon") if p.area > 1]
            if not pieces or original.area - clipped.area < 1:
                raise ValueError(f"empty or uncut arcade wing {key}")
            db.setdefault("wings", {})[key] = [rings(p) for p in pieces]


def landscape(config, db, campus, atlas):
    walks = quadrangles(config, db)
    ground_wings(config, db)
    db["parcels"] = [
        rings(p) for p in sorted(parts(campus, "Polygon"), key=lambda g: -g.area)
    ]
    obstacles = unary_union([footprint(a) for *_, base, a in db["blocks"] if base < 2])
    water = unary_union([footprint(a) for i, t, a in db["grounds"] if t == "water"])
    obstacles_pad = obstacles.buffer(0.32)
    water_pad = water.buffer(0.36)
    # Supplement missing pedestrian links, without cutting through masonry or ponds.
    for n, (kind, width, bridge, coords) in enumerate(walks):
        path = LineString(np.reshape(coords, (-1, 2))).difference(obstacles_pad)
        if not bridge:
            path = path.difference(water_pad)
        for segment in parts(path, "LineString"):
            if segment.length > 2.3:
                db["roads"].append([1900000000 + n, kind, width, bridge, flat(segment)])
    # Keep walls on the dry boundary and leave actual entrances accessible.
    openings = list(atlas.gateways(campus))
    openings.extend(Point(x, z).buffer(r) for x, z, r in config["gates"])
    openings.extend([obstacles.buffer(0.25), water.buffer(0.9)])
    for _, kind, width, bridge, path in db["roads"]:
        if kind == "canal":
            openings.append(LineString(np.reshape(path, (-1, 2))).buffer(0.55 * width))
    walls = campus.boundary.difference(unary_union(openings))
    db["walls"] = []
    for wall in parts(walls, "LineString"):
        if wall.length < 1.25:
            continue
        wall = wall.simplify(0.21)
        db["walls"].append([int(wall.distance(water) < 3), flat(wall)])
    print("fence", round(walls.length), "m.", len(db["parcels"]), "land parcels")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("campus", type=Path)
    parser.add_argument("osm", type=Path)
    parser.add_argument("--dem", type=Path)
    args = parser.parse_args()
    folder = args.campus
    config = json.loads((folder / "tools/map.json").read_text(encoding="utf8"))
    atlas = Atlas(args.osm, config["origin"])
    dx, dz = np.abs(atlas.matrix.diagonal())
    # Outlines of multipolygons often also carry tags. Only the compound
    # feature should be emitted, otherwise courtyards and islands disappear.
    skip = set(config["skip"])
    for i, (refs, t) in atlas.rels.items():
        if t.get("type") == "multipolygon" and (
            t.get("natural") == "water" or "building" in t
        ):
            skip.update(
                w
                for w, role in refs
                if role == "outer"
                and w in atlas.ways
                and (
                    atlas.ways[w][1].get("natural") == "water"
                    or "building" in atlas.ways[w][1]
                )
            )
    plan.build(
        dict(
            origin=[*config["origin"], dx, dz],
            offset=[0, 0],
            angle=0,
            boundary=config["boundary"],
            skip=skip,
            extent=config["backdrop"],
            floors={int(k): n for k, n in config["floors"].items()},
            sports={int(k): v for k, v in config["sports"].items()},
            finish=lambda db, camp: landscape(config, db, camp, atlas),
        ),
        folder,
        args.osm,
    )
    if args.dem:
        relief(config, args.dem, (dx, dz), folder / "assets")


if __name__ == "__main__":
    main()
