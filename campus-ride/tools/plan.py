"""Build a metric ODbL plan from a local .osm extract with NumPy and Shapely. No network I/O.
The simplified output is © OpenStreetMap contributors, ODbL 1.0.
"""

import argparse
from pathlib import Path
from math import sin, cos, radians
import numpy as np, json
import xml.etree.ElementTree as ET
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import polygonize, unary_union


def build(config, root, source=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("osm", type=Path)
    parser.add_argument("--dest", type=Path, default=root / "assets/plan.js")
    args = parser.parse_args([str(source)] if source is not None else None)
    lon, lat, dx, dz = config["origin"]
    r = ET.parse(args.osm).getroot()

    def tags(e):
        return {t.get("k"): t.get("v") for t in e.findall("tag")}

    nodes = {
        int(n.get("id")): (
            (float(n.get("lon")) - lon) * dx,
            (lat - float(n.get("lat"))) * dz,
        )
        for n in r.findall("node")
    }
    w = {
        int(e.get("id")): [
            nodes[int(t.get("ref"))] for t in e.findall("nd") if int(t.get("ref")) in nodes
        ]
        for e in r.findall("way")
    }
    wt = {int(e.get("id")): tags(e) for e in r.findall("way")}
    nt = {int(n.get("id")): tags(n) for n in r.findall("node") if len(n.findall("tag"))}
    rels = {
        int(e.get("id")): (
            tags(e),
            [
                (int(m.get("ref")), m.get("role"))
                for m in e.findall("member")
                if m.get("type") == "way" and int(m.get("ref")) in w
            ],
        )
        for e in r.findall("relation")
        if tags(e).get("type") == "multipolygon"
    }

    # Plan in metres around axial centre of main building. +x aligned with the facade, +z towards south gate
    ox, oz = config["offset"]
    rot = radians(config["angle"])
    co, si = cos(rot), sin(rot)

    def orient(x, z):
        return round((x - ox) * co + (z - oz) * si, 2), round(
            (z - oz) * co - (x - ox) * si, 2
        )

    nodes = {i: orient(*p) for i, p in nodes.items()}
    w = {i: [orient(*p) for p in ring] for i, ring in w.items()}

    def geom(ways):
        rings = []
        for role in ["outer", "inner"]:
            x = [
                LineString(w[i])
                for i, a in ways
                if (a or "outer") == role and len(w[i]) > 1
            ]
            rings.append(unary_union(list(polygonize(x))).buffer(0))
        return rings[0].difference(rings[1])

    rm = {i: geom(ids) for i, (t, ids) in rels.items()}
    boundary = config["boundary"]
    camp = rm[boundary] if boundary in rm else Polygon(w[boundary]).buffer(0)

    # Keep building parts with known raised passages alongside the main shells.
    # Exclude aggregate outlines when the member blocks fully represent a building.
    skip = config["skip"]
    defaultFloors = config["floors"]
    arena = box(*config["extent"])

    def asxy(g):
        return [round(q, 2) for xy in g.coords for q in xy]

    def rings(p):
        return [asxy(a)[:-2] for a in [p.exterior, *p.interiors]]

    def polys(p):
        if p.is_empty:
            return []
        if p.geom_type == "Polygon":
            return [p] if p.area > 0.6 else []
        if not hasattr(p, "geoms"):
            return []
        return [q for pp in p.geoms for q in polys(pp)]

    def num(t, k, d):
        try:
            return float(t.get(k, d))
        except ValueError:
            return d

    blocks = []
    grounds = []
    roads = []
    trees = []
    rows = []

    def area(i, t, p):
        typ = t.get("building", t.get("building:part"))
        n = t.get("natural", t.get("landuse"))
        if t.get("leisure") == "garden":
            n = "grass"
        if n in ["construction", "brownfield", "residential"]:
            n = "surround"
        if t.get("leisure") == "swimming_pool":
            # Many mapped pools have no separate sport tag.
            n = "swimming"
        elif t.get("leisure") in ["pitch", "track"]:
            n = t.get("sport", "track")
        if i in config.get("sports", {}):
            n = config["sports"][i]
        if t.get("amenity") in ["parking", "parking_space", "bicycle_parking"]:
            n = "parking"
        if t.get("amenity") == "fountain":
            n = "water"
        if t.get("area") == "yes" and (t.get("highway") or i == 552968505):
            n = "plaza"
        if not typ and n not in [
            "water",
            "wood",
            "scrub",
            "grass",
            "grassland",
            "meadow",
            "forest",
            "tennis",
            "volleyball",
            "badminton",
            "basketball",
            "track",
            "running",
            "swimming",
            "soccer",
            "parking",
            "plaza",
            "surround",
        ]:
            return
        if p.is_empty or i in skip or not arena.intersects(p) or p.area > 1.4e6:
            return
        for q in polys(p.intersection(arena).simplify(0.09)):
            if typ:
                floor = int(
                    defaultFloors.get(
                        i,
                        num(
                            t,
                            "building:levels",
                            (
                                1
                                if q.area < 85 or typ == "roof"
                                else (10 if typ in ["residential", "apartments"] else 5)
                            ),
                        ),
                    )
                )
                ground = num(t, "min_height", num(t, "building:min_level", 0) * 4)
                height = num(
                    t,
                    "height",
                    floor
                    * (3.3 if typ in ["residential", "apartments", "dormitory"] else 4.15),
                )
                if height <= ground:
                    height += ground
                blocks.append([i, typ, floor, round(height, 2), round(ground, 2), rings(q)])
            else:
                grounds.append([i, n, rings(q)])

    for i, (t, ids) in rels.items():
        area(i, t, rm[i])
    widths = dict(
        motorway=15,
        motorway_link=9,
        primary=11,
        secondary=9,
        secondary_link=6,
        primary_link=7,
        tertiary=9,
        service=5.1,
        residential=8.6,
        unclassified=5.5,
        pedestrian=5,
        cycleway=3.3,
        steps=3,
        path=2.3,
        footway=2.6,
        track=3.2,
    )
    for i, t in wt.items():
        if len(w[i]) < 2 or not arena.intersects(LineString(w[i])):
            continue
        if t.get("natural") == "tree_row":
            rows.append(asxy(LineString(w[i])))
        if w[i][0] == w[i][-1] and len(w[i]) > 3 and t:
            area(i, t, Polygon(w[i]).buffer(0))
        typ = t.get("highway")
        if t.get("waterway") in ["stream", "drain"]:
            typ = "canal"
        if (
            typ not in widths
            and typ != "canal"
            or t.get("area") == "yes"
            or t.get("tunnel")
            or t.get("access") == "no"
        ):
            continue
        line = LineString(w[i]).intersection(arena)
        if line.is_empty:
            continue
        width = num(t, "width", 9 if typ == "canal" else widths[typ])
        bridge = int("bridge" in t)
        if t.get("name") == "银杏大道":
            width = 9.5
        for part in (
            [line] if line.geom_type == "LineString" else getattr(line, "geoms", ())
        ):
            if part.length > 0.16:
                roads.append([i, typ, width, bridge, asxy(part.simplify(0.07))])
    for i, t in nt.items():
        if t.get("natural") == "tree" and camp.distance(Point(nodes[i])) < 100:
            trees.append(nodes[i])
    db = dict(
        campus=rings(max(polys(camp), key=lambda p: p.area)),
        blocks=blocks,
        grounds=grounds,
        roads=roads,
        trees=trees,
        rows=rows,
    )
    if "finish" in config:
        config["finish"](db, camp)
    args.dest.parent.mkdir(parents=True, exist_ok=True)
    args.dest.write_text(
        "// Map data © OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright\nwindow.CampusPlan="
        + json.dumps(db, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf8",
    )
    print({k: len(v) for k, v in db.items()})
    return db
