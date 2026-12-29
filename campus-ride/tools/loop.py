"""Compile a periodic steel rail and its passenger camera from surveyed metres.
Run python loop.py ../../uestc-shahe after district.py, or use the checked-in plans.
Knots: east, south, height, target m/s. Station keys refer to the knot index.
"""

from pathlib import Path
import argparse
import base64
import gzip
import json
import math

import numpy as np
from scipy.interpolate import CubicSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from scipy.spatial import cKDTree
from shapely import contains_xy
from shapely.geometry import Polygon

from circuit import distance, unit
from district import footprint


def rolling(a, width):
    return gaussian_filter1d(a, width, axis=0, mode="wrap")


def envelope(a, spacing, slope, smooth):
    # Limit descent from either direction, respecting the seam.
    v = np.tile(a, 3)
    origin = np.arange(len(v)) * spacing * slope
    for span in (v, v[::-1]):
        span[:] = np.maximum.accumulate(span + origin) - origin
    return rolling(v[len(a) : -len(a)], smooth / spacing)


def ride(knots, blocks, clearance, fps=24):
    keys = np.array(knots + [knots[0]], dtype=float)
    k = distance(keys[:, :2])
    curve = CubicSpline(k, keys[:, :2], bc_type="periodic")
    # Continuous horizontal arc length lets the clearance envelope propagate in metres.
    u = np.linspace(0, k[-1], int(k[-1] * 4) + 1)
    a = curve(u)
    s = distance(a)
    along, delta = np.linspace(0, s[-1], round(s[-1] * 3), endpoint=False, retstep=True)
    marks = np.interp(k, u, s)
    x, z = CubicSpline(s, a, bc_type="periodic")(along).T
    h, requested = PchipInterpolator(marks, keys[:, 2:])(along).T
    floor = np.full_like(h, 3.6)

    def avoid(shape, roof):
        shape = shape.buffer(3.45)
        l, n, r, b = shape.bounds
        sub = np.where((x >= l) & (x <= r) & (z >= n) & (z <= b))[0]
        if len(sub):
            ix = sub[contains_xy(shape, x[sub], z[sub])]
            floor[ix] = np.maximum(floor[ix], roof + 4.6)

    for i, t, n, roof, base, outline in blocks:
        avoid(footprint(outline), roof)
    for cx, cz, w, d, yaw, roof in clearance:
        co, si = np.cos(yaw), np.sin(yaw)
        avoid(
            Polygon(
                np.array([[-w, -d], [w, -d], [w, d], [-w, d]])
                @ np.array([[co, si], [-si, co]])
                * 0.5
                + [cx, cz]
            ),
            roof,
        )
    protected = maximum_filter1d(floor, round(24 / delta), mode="wrap")
    height = envelope(np.maximum(h, protected), delta, 0.42, 9)
    if (height < floor - 2.5).any():
        raise ValueError("roof clearance")
    xyz = np.column_stack([x, height, z])
    xyz = np.vstack([xyz, xyz[0]])
    arc = distance(xyz)
    path = CubicSpline(arc, xyz, bc_type="periodic")
    lateral = np.linalg.norm(path(arc[:-1], 2), axis=1)
    curvature = np.maximum(
        maximum_filter1d(lateral, round(12 / delta), mode="wrap"), 0.0001
    )
    # Limit angular speed near a hairpin and ease out of the brake zone.
    limit = np.minimum(0.53 / curvature, np.sqrt(11 / curvature))
    speed = np.sqrt(envelope(-np.minimum(requested, limit) ** 2, delta, 7, 5) * -1)
    if min(speed) < 3:
        raise ValueError("knot radius too small")
    cost = np.r_[0.0, np.cumsum(np.diff(arc) * 2 / (speed + np.roll(speed, -1)))]
    seconds = round(cost[-1] * fps) / fps
    speed *= cost[-1] / seconds
    cost *= seconds / cost[-1]
    times = np.linspace(0, seconds, round(seconds * fps) + 1)
    d = PchipInterpolator(cost, arc)(times)[:-1]
    p = path(d)
    f = unit(path(d, 1))
    v = np.interp(d, arc, np.r_[speed, speed[0]])
    up = np.array([0.0, 1.0, 0.0])
    right = unit(np.cross(f, up))
    vertical = unit(np.cross(right, f))
    lateral_force = np.sum(path(d, 2) * right, axis=-1)
    bank = rolling(0.39 * np.tanh(v**2 * lateral_force / 19), fps * 0.28)[:, None]
    top = unit(vertical * np.cos(bank) + right * np.sin(bank))
    rh = unit(np.cross(f, top))
    eye = p + top * 1.42
    cam = unit(rolling(f, fps * 0.21))
    cam[:, 1] = cam[:, 1] * 0.74 - 0.06 - np.clip((p[:, 1] - 12) * 0.0047, 0, 0.31)
    cam = unit(cam)
    cr = unit(np.cross(cam, up))
    cu = unit(np.cross(cr, cam))
    fov = np.tan(np.deg2rad(79 + 9 * np.minimum(1, v / 33)) / 2)
    data = np.column_stack([eye, cr, cam, cu, fov, times[:-1], v, d, p, rh, f, top])
    data = np.vstack([data, data[0]])
    data[-1, [13, 15]] = [seconds, arc[-1]]
    # Self-clearance between non-adjacent spans, counting the joint only once.
    i, j = cKDTree(xyz[::3]).query_pairs(4.4, output_type="ndarray").T * 3
    gaps = arc[j] - arc[i]
    bad = i[np.minimum(gaps, arc[-1] - gaps) > 10]
    if len(bad):
        raise ValueError("track intersects near " + str(xyz[bad[0]].round(1)))
    print(
        round(arc[-1]),
        "m",
        round(seconds, 2),
        "s",
        round(min(v), 1),
        "-",
        round(max(v), 1),
        "m/s",
        round(min(height), 1),
        "-",
        round(max(height), 1),
        "m above grade",
    )
    return data.astype("<f4"), np.interp(marks, np.r_[along, s[-1]], cost)


def open_buildings(site, route, group="rooms"):
    """Place the pedestrian approach on the street side of a building.
    A station index reuses a stop or a named sight. An unnumbered building
    is a walk-only sight and never inserts an artificial stop on the rail.
    Coordinates describe the model, not actual access to a building.
    """
    visits = site["chapters"] + site["places"]
    site.setdefault("rooms", [])
    site.setdefault("overview", len(visits))
    for i, name, x, z, angle, kind, block, width, distance, *guide in route[group]:
        px = round(x - math.sin(angle) * distance, 2)
        pz = round(z + math.cos(angle) * distance, 2)
        if i is None:
            i = len(visits)
            desc = {
                "library": "从阅览区的书架旁走到窗边，坐下翻看校园导览。",
                "classroom": "穿过走廊，进入教室就座或在阅览区翻书。",
                "dorm": "参观宿舍样板间和公共空间。室内为示意布置。",
            }[kind]
            if block == 161325273:
                desc = "东一西侧的临水报告厅。由步道进门，选座后可切换大屏上的紫金港导览。"
            elif block == 237812466:
                desc = "借阅台旁有旋梯。上楼可沿回廊看书，穿过玻璃门去自习室。"
            place = [name, None, px, pz, x, z, guide[0] if guide else desc, 2.75]
            site["places"].append(place)
            visits.append(place)
        else:
            # Anchor the on-foot view to a reachable door, keeping the
            # authored train camera and the timetable exactly as they were.
            place = visits[i]
            place[2:6] = [px, pz, x, z]
            place[7] = 3.4 if distance >= 16 else 2.7
        assert width >= 0 and distance >= 3
        site["rooms"].append([i, name, x, z, angle, kind, block, width])
    for key in (0, 1):
        assert len({r[key] for r in site["rooms"]}) == len(site["rooms"])


def compile_route(root):
    config = json.loads((root / "tools/map.json").read_text("utf8"))
    route = json.loads((root / "tools/route.json").read_text("utf8"))
    db = json.loads(
        (root / "assets/plan.js")
        .read_text("utf8")
        .split("CampusPlan=")[1]
        .strip()
        .rstrip(";")
    )
    data, times = ride(route["knots"], db["blocks"], config["closures"])
    raw = gzip.compress(data.tobytes(), compresslevel=9, mtime=0)
    (root / "assets/ride.js").write_text(
        'window.TourData.ride="' + base64.b64encode(raw).decode("ascii") + '";\n',
        encoding="ascii",
    )
    stems = [
        "id",
        "key",
        "title",
        "campus",
        "city",
        "area",
        "en",
        "number",
        "backdrop",
        "range",
        "bounds",
        "scale",
        "horizon",
        "plants",
        "mist",
        "lawn",
        "rail",
        "spine",
    ]
    site = {k: config[k] for k in stems}
    site.update(
        duration=round(float(data[-1, 13]), 4),
        date=route["date"],
        note=route["note"],
        sun=[0.48, 0.72, 0.61],
        script=[
            "assets/plan",
            "assets/relief",
            "assets/ride",
            "../campus-ride/town",
            "../campus-ride/landmarks",
            "../campus-ride/architecture",
            "../campus-ride/doorways",
            config["file"],
        ],
    )
    site["chapters"] = [
        [title, round(float(times[n]), 3), *desc] for n, title, *desc in route["stops"]
    ]
    site["places"] = [[title, None, *desc] for title, *desc in route.get("places", [])]
    if route.get("rooms"):
        open_buildings(site, route)
    # Later walking routes are appended, preserving bookmarked building indices.
    site["places"].extend(
        [title, None, *desc] for title, *desc in route.get("walkways", [])
    )
    # Added entrances follow existing walk-only sights so shared links,
    # library side doors and recorded flyover targets retain their indices.
    if route.get("extensions"):
        open_buildings(site, route, "extensions")
    site["places"].extend(
        [title, None, *desc] for title, *desc in route.get("viewpoints", [])
    )
    # The later doors must follow the courtyards. Earlier stop numbers are
    # public URLs used by the hand-picked walks, scenic flights and galleries.
    if route.get("courtyard_rooms"):
        open_buildings(site, route, "courtyard_rooms")
    site["places"].extend(
        [title, None, *desc] for title, *desc in route.get("outdoor", [])
    )
    for name, _, *approach in site["chapters"] + site["places"]:
        assert len(approach) >= 6 and all(
            isinstance(v, (float, int)) and math.isfinite(v) for v in approach[:4]
        ), f"{name}: expected walk and look coordinates after the title"
    if route.get("looks"):
        site["cues"] = [
            [round(float(times[n] + dt), 3) for dt in (-3.1, -0.65, 0.75, 3.35)] + extra
            for n, *extra in route["looks"]
        ]
    assert site["chapters"][0][1] == 0 and all(
        a[1] < b[1] for a, b in zip(site["chapters"], site["chapters"][1:])
    )
    (root / "site.js").write_text(
        "window.site = " + json.dumps(site, ensure_ascii=False, indent=2) + "\n",
        encoding="utf8",
    )
    print("stops", [(v[0], round(v[1])) for v in site["chapters"]])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("campus", type=Path)
    compile_route(parser.parse_args().campus)
