"""Build the walk perimeter and public landscape layers, independent of the coaster.
Usage: python -B tools/grounds.py wuhan.osm && node tools/walking.cjs
"""

import base64
import gzip
from pathlib import Path
import sys
from zipfile import ZipFile

import numpy as np
from shapely import contains_xy, prepare
from shapely.geometry import LineString, Polygon, Point, box
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parent / "campus-ride/tools"))
from osm_scene import Atlas, flat, parts, rings, save

ASSETS = ROOT / "assets"


# The upstream model is rotated relative to geographic north. Fit to the shared
# sports court and building vertices in geodata/{courts,north,skyline}.
def campus_plan(file):
    return Atlas(
        file,
        (114.41, 30.51),
        ((95523.6674, -9450.3014), (-10915.8155, -110336.393)),
        (209.169223, 8.274542),
    )


def woodland(area):
    # Restore outlying trees actually present in the desktop model. Skip trees
    # already packed with the ride, below-ground shrubs, and overlapping trunks.
    with ZipFile(ROOT / "HUST-source.zip") as package:
        data = package.read("HUST-Campus-Coaster/scene/layout/flora.bin")
    trees = np.frombuffer(data, "<f4").reshape(-1, 8)
    a = (ASSETS / "hust-route.js").read_text(encoding="utf8").split('"')[1]
    raw = gzip.decompress(base64.b64decode(a))
    n, m, _ = np.frombuffer(raw, "<u4", 3)
    existing = np.frombuffer(raw, "<f4", 7 * m, 12 + 112 * n).reshape(-1, 7)
    near = set(map(tuple, existing[:, :2]))
    prepare(area)
    keep = contains_xy(area, trees[:, 0], -trees[:, 1])
    trees = trees[keep & (trees[:, 2] > 2.3)]
    out, occupied = [], set()
    for x, y, h, kind, *_ in trees:
        cell = (round(x / 5.0), round(y / 5.0))
        if (x, y) in near or cell in occupied:
            continue
        occupied.add(cell)
        out.append((round(x * 10), round(-y * 10), round(h * 10), int(kind)))
    blob = gzip.compress(np.asarray(out, "<i2").tobytes(), compresslevel=9, mtime=0)
    print(len(out), "extra crown candidates")
    return base64.b64encode(blob).decode("ascii")


def neighbourhood(db):
    """Additional campus detail and a low-cost horizon, in local metres."""
    # Retain mapped corners, replace only the guessed tower heights in the
    # Zisong residence group. Dorm 8 has seven levels in the EPC clarification.
    homes, pitches, lots, waters = [], [], [], []
    campus = db.area(10717498)
    # Exclude the actual towers to the west and the Yuyuan compound in the
    # east. Only the long, tightly spaced teaching-staff housing is adjusted.
    estates = unary_union(
        [db.area(i) for i in (1023153336, 1023153337, 1023153338, 1023153354)]
    )
    for i, (p, tags) in db.ways.items():
        if len(p) < 3:
            continue
        name = tags.get("name", "")
        if name.startswith("紫菘公寓") and "building" in tags:
            try:
                no = int(name[4:].strip("栋"))
            except ValueError:
                continue
            floors = int(tags.get("building:levels", 7 if no <= 12 else 6))
            homes.append([no, floors, flat(p[:-1])])
        elif tags.get("leisure") in ("pitch", "track") or "sport" in tags:
            poly = Polygon(p)
            if 70 < poly.area < 32000 and campus.intersects(poly):
                pitches.append(flat(poly.simplify(0.13).exterior))
        elif tags.get("natural") == "water" and Polygon(p).area > 100:
            waters.append(flat(Polygon(p).simplify(0.6).exterior))
        elif tags.get("building") == "apartments" and len(p) == 5:
            center = Polygon(p).centroid
            x, z = center.x, center.y
            if z >= -930 or not estates.contains(center):
                continue
            # Approximate the repeated south-facing rows and the two groups
            # with warm roof tiles. Neighbouring buildings keep their geometry.
            tiled = z < -1008 and ((-255 < x < -58) or (x > 158 and (z > -1101 or x < 505)))
            floors = int(tags.get("building:levels", 6))
            lots.append([int(tiled), floors, flat(p[:-1])])
    with ZipFile(ROOT / "HUST-source.zip") as src:
        dat = src.read("HUST-Campus-Coaster/scene/geodata/courts.dat").decode()
    courts = []
    for row in dat.splitlines():
        _, kind, x, y, width, depth, yaw = map(float, row.split())
        if x < -520 or x > 1730:
            courts.append([int(kind), x, -y, width, depth, -yaw])
    # The neighbouring school's blue running track and fabric-roofed court
    # are especially visible from the waterfront. Keep them free of trees.
    for way in [1023929903, 1040244804, *range(1040244811, 1040244817)]:
        p, tags = db.ways[way]
        edges = np.diff(p, axis=0)
        spans = np.linalg.norm(edges, axis=1)
        a, b = edges[spans.argmax()]
        w, h = sorted((spans[0::2].mean(), spans[1::2].mean()))
        angle = np.arctan2(-a, b) % np.pi
        kind = 4 if tags["sport"] == "soccer" else 2
        courts.append(
            [
                kind,
                *np.round(p[:4].mean(axis=0), 3),
                round(w, 3),
                round(h, 3),
                round(angle, 6),
            ]
        )
    # The model cuts the lakeside road at z=-1760. Retain the two carriageways
    # up to the mapped tunnel mouths and the surface road on the east bank.
    # The first points snap to the cut edges in the licensed source mesh.
    roads = []
    for start, ids in (
        ((1234.65, -1760.31), (-456199530,)),
        ((1243.31, -1760.29), (607689467, 388433251)),
        ((1251.3, -1759.4), (425879765, 425879764, 425879762, 425879860)),
        ((1223.1, -1760.07), (-425879763,)),
    ):
        line = [start]
        for way in ids:
            for point in db.ways[abs(way)][0][:: 1 if way > 0 else -1]:
                if point[1] < line[-1][1] - 2:
                    line.append(point)
        roads.append(flat(line))
    return dict(
        homes=homes, courts=courts, pitches=pitches, waters=waters, lots=lots, roads=roads
    )


def build(xml):
    db = campus_plan(xml)
    school = db.area(10717498)
    lake = db.area(20203998)
    assert 4.1e6 < school.area < 4.4e6 and lake.area > 500000
    # The public shore is accessible all the way along the west bank. The
    # middle of the lake is water, never a place for walls or for respawning.
    hull = Polygon(school.exterior)
    reach = unary_union(
        [
            hull.buffer(21),
            box(-122, -12, 122, 80),
            box(1080, -905, 1198, -835),
            box(1192, -1345, 1308, -1210),
        ]
    )
    land = [rings(p.simplify(0.38)) for p in parts(reach, "Polygon")]
    # Respect crossings and keep the desktop model's south masonry. No two
    # fences across the same footway. Close its unsurveyed end spans separately.
    openings = [
        box(-413, -3, 321, 69),
        box(1093, -907, 1173, -839),
        box(1192, -1307, 1266, -1262),
        box(1730, -1325, 1815, -1265),
        *db.gateways(hull),
    ]
    for x, z, radius in [
        (-448, 66, 9),
        (-1231, -287, 8),
        (-1164, -133, 7),
        (-584, -1249, 10),
        (-914, -720, 8),
        (345, 21, 12),
        (1889, 30, 12),
        (1746, 38, 10),
        (2154, -648, 7),
        (1260, -1298, 8),
        (2267, -823, 6),
    ]:
        openings.append(Point(x, z).buffer(radius))
    # Keep the outer path at the bottom of the flood plain open; an inner loop
    # would draw a wall directly on water.
    cut = unary_union([lake.buffer(8), box(1245, -2700, 2300, -1320), *openings])
    walls = []
    for id, role in db.rels[10717498][0]:
        if role != "outer":
            continue
        path, tags = db.ways[id]
        original = LineString(path)
        for line in parts(original.difference(cut), "LineString"):
            if line.length < 1.2:
                continue
            walls.append(
                [0 if tags.get("barrier") == "wall" else 1, flat(line.simplify(0.12))]
            )
    walls.extend([[0, [-413, 55.21, -413, 63.6]], [0, [321, 17.07, 321, 32.4]]])
    # Paths missing from the ride LOD. Determine their precise elevation from
    # the final dynamic walk mesh, not the raster survey or low-detail horizon.
    trails, avenues, centres = [], [], set()
    for id, (a, t) in db.ways.items():
        kind = t.get("highway")
        if not kind or t.get("tunnel") or t.get("bridge"):
            continue
        road = LineString(a)
        if not road.intersects(hull):
            continue
        if kind in ("footway", "steps", "path", "cycleway", "pedestrian", "track") or (
            a[:, 1].min() < -1070 and t.get("name") == "喻家山南路"
        ):
            for line in parts(road.intersection(reach), "LineString"):
                if line.length < 3:
                    continue
                if line.bounds[1] < -1150 or line.bounds[2] < -530 or line.bounds[0] > 1770:
                    widths = {
                        "steps": 2.1,
                        "path": 2.25,
                        "footway": 2.1,
                        "cycleway": 3,
                        "unclassified": 6.4,
                    }
                    trails.append([widths.get(kind, 3.6), flat(line.simplify(0.12))])
        if t.get("name") in (
            "喻园大道",
            "紫菘路",
            "北一路",
            "西三路",
            "启明路",
            "南一路",
            "湖溪路",
            "喻家山南路",
            "西一路",
            "喻家路",
            "东一路",
        ):
            name = t["name"]
            if road.length < 20:
                continue
            avenues.append([name, flat(road.simplify(0.35))])
            centres.add(name)
    print(len(trails), "trails,", len(avenues), "avenues,", len(walls), "perimeter runs")
    print(
        "fence centre lines",
        round(sum(LineString(np.array(q).reshape(-1, 2)).length for _, q in walls)),
    )
    return dict(
        limits=[-1320, -2650, 2320, 180],
        land=land,
        walls=walls,
        lake=flat(lake.exterior),
        shapes=[flat(db.path(w)) for w in (98867853, 944515195, 1040244817)],
        trails=trails,
        avenues=avenues,
        canopy=woodland(reach.buffer(72)),
        **neighbourhood(db),
    )


if __name__ == "__main__":
    save(ASSETS / "hust-grounds.js", "grounds", build(sys.argv[1]))
