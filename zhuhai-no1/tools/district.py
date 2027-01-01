"""Extract the outdoor context from a full, locally generated CampusPlan."""
from argparse import ArgumentParser
from pathlib import Path
import json
from shapely.geometry import LineString, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union


def xy(ring):
    return list(zip(ring[::2], ring[1::2]))


def polygon(rings):
    return Polygon(xy(rings[0]), [xy(r) for r in rings[1:]]).buffer(0)


def flat(points):
    return [round(a, 3) for p in points for a in p]


def rings(p):
    p = orient(p)
    return [flat(r.coords[:-1]) for r in [p.exterior, *p.interiors]]


def pieces(g, cls):
    if g.is_empty:
        return
    if isinstance(g, cls):
        yield g
    else:
        for a in getattr(g, "geoms", ()):
            yield from pieces(a, cls)


def extract(db):
    # Two parking aprons in the mesh project beyond the OSM fence. Keep
    # surrounding trees, road markings and parcel edges off both aprons.
    campus = polygon(db["campus"])
    mask = unary_union([
        campus,
        Polygon([(-117.7, -50.1), (-95, -49.4), (-95, 27.4), (-119, 27.4)]),
        Polygon([(28, -430), (65.9, -445.5), (115, -325.2), (85, -313.6)]),
        Polygon([(-78, -512.6), (-9.2, -535.5), (-4.8, -524), (-75, -505)]),
    ])
    assert isinstance(mask, Polygon) and mask.is_valid
    blocks, grounds, roads = [], [], []
    for row in db["blocks"]:
        if polygon(row[-1]).disjoint(mask):
            blocks.append(row)
    for i, name, a in db["grounds"]:
        parcel = polygon(a)
        if parcel.disjoint(mask):
            grounds.append([i, name, a])
            continue
        for p in pieces(parcel.difference(mask), Polygon):
            if p.area > 1:
                grounds.append([i, name, rings(p)])
    buffers = {}
    for i, name, width, bridge, a in db["roads"]:
        if width not in buffers:
            buffers[width] = mask.buffer(width / 2 + 1.02)
        road = LineString(xy(a)).difference(buffers[width])
        for line in pieces(road, LineString):
            if line.length > 0.18:
                roads.append([i, name, width, bridge, flat(line.coords)])
    return dict(campus=rings(mask), blocks=blocks, grounds=grounds, roads=roads)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path)
    parser.add_argument("--out", type=Path, default=Path(__file__).resolve().parents[1] / "assets/district.js")
    args = parser.parse_args()
    raw = args.plan.read_text(encoding="utf-8").split("CampusPlan=")[1].split(";")[0]
    data = extract(json.loads(raw))
    args.out.write_text(
        "// Map data © OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright\n"
        + "window.ZhDistrict=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    print({key: len(group) for key, group in data.items()})
