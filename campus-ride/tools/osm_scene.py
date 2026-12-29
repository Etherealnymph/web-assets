"""Read an OSM XML extract in the campus frame (x east, z south, metres).
Only public landscape geometry is exported. The XML is a build input, never a web dependency.
"""

from pathlib import Path
import json
import math
import xml.etree.ElementTree as ET

import numpy as np
from shapely.geometry import LineString, Polygon, Point, MultiPolygon
from shapely.ops import linemerge, unary_union


def parts(g, name):
    if g.is_empty:
        return
    if g.geom_type == name:
        yield g
    elif hasattr(g, "geoms"):
        for b in g.geoms:
            yield from parts(b, name)


def flat(path, precision=2):
    p = np.asarray(path.coords if hasattr(path, "coords") else path)
    return np.round(p, precision).ravel().tolist()


def rings(poly):
    return [flat(r.coords[:-1]) for r in (poly.exterior, *poly.interiors)]


def save(target, key, data):
    target = Path(target)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(
        "// © OpenStreetMap contributors · ODbL 1.0 · see SOURCES.md\n"
        + "window.TourData."
        + key
        + "="
        + json.dumps(data, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf8",
    )
    print(target.name, target.stat().st_size, "bytes")


class Atlas:
    def __init__(self, src, origin, matrix=None, offset=(0.0, 0.0)):
        self.origin = np.array(origin)
        if matrix is None:
            lat = math.radians(origin[1])
            sx = (
                111412.84 * math.cos(lat)
                - 93.5 * math.cos(3 * lat)
                + 0.118 * math.cos(5 * lat)
            )
            sz = 111132.92 - 559.82 * math.cos(2 * lat) + 1.175 * math.cos(4 * lat)
            matrix = ((sx, 0.0), (0.0, -sz))
        self.matrix = np.array(matrix)
        self.offset = np.array(offset)
        xml = ET.parse(src).getroot()

        def tags(e):
            return {v.get("k"): v.get("v") for v in e.findall("tag")}

        self.points, self.pois = {}, {}
        for e in xml.iterfind("node"):
            id = int(e.get("id"))
            self.points[id] = (float(e.get("lon")), float(e.get("lat")))
            if len(e):
                self.pois[id] = tags(e)
        ids = list(self.points)
        self.points = dict(zip(ids, self.project(list(self.points.values()))))
        self.ways = {}
        for e in xml.iterfind("way"):
            ns = [int(v.get("ref")) for v in e.findall("nd")]
            if len(ns) > 1 and all(n in self.points for n in ns):
                self.ways[int(e.get("id"))] = (
                    np.array([self.points[n] for n in ns]),
                    tags(e),
                )
        self.rels = {}
        for e in xml.iterfind("relation"):
            refs = [
                (int(v.get("ref")), v.get("role"))
                for v in e.findall("member")
                if v.get("type") == "way"
            ]
            self.rels[int(e.get("id"))] = (refs, tags(e))

    def project(self, a):
        return (np.asarray(a) - self.origin) @ self.matrix + self.offset

    def path(self, id):
        return self.ways[id][0]

    def area(self, id):
        if id not in self.rels:
            return Polygon(self.path(id)).buffer(0)

        def loops(inner):
            paths = [
                self.path(w)
                for w, role in self.rels[id][0]
                if (role == "inner") == inner and w in self.ways
            ]
            if not paths:
                return MultiPolygon([])
            return unary_union(
                [
                    Polygon(line).buffer(0)
                    for line in parts(linemerge(paths), "LineString")
                    if line.is_closed and len(line.coords) >= 4
                ]
            )

        return loops(False).difference(loops(True))

    def gateways(self, school):
        for id, t in self.pois.items():
            if t.get("barrier") in ("gate", "lift_gate", "wicket_gate", "entrance"):
                p = Point(self.points[id])
                if p.distance(school.boundary) <= 5:
                    yield p.buffer(4.5)
        for a, t in self.ways.values():
            kind = t.get("highway")
            if not kind or t.get("access") == "no" or t.get("tunnel") == "yes":
                continue
            path = LineString(a)
            if not path.intersects(school.boundary):
                continue
            width = 2.4 if kind in ("footway", "steps", "cycleway", "path") else 6.5
            for p in parts(path.intersection(school.boundary), "Point"):
                yield p.buffer(width)
