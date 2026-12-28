"""Rebuild the camera path, check clearances against the ODbL plan.
Requires Python, NumPy, SciPy and Shapely. Axes in the control table:
x (east along facade), z (towards south gate), rail height, preferred speed.
"""

import json, base64, gzip
from pathlib import Path
import numpy as np
from scipy.interpolate import CubicSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
from shapely import contains_xy
from shapely.geometry import Polygon
from circuit import extension


def build(base, length, points, landmarks, clearance, label):
    db = json.loads(
        (base / "plan.js")
        .read_text(encoding="utf8")
        .split("CampusPlan=")[-1]
        .split(";")[0]
    )
    cp = np.array(points, dtype=float)

    def dist(x):
        return np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]

    c = dist(cp[:, :3])
    u = np.linspace(0, c[-1], round(c[-1] * 5))
    pos = CubicSpline(c, cp[:, [0, 2, 1]], bc_type="natural")(u)
    s = dist(pos)
    speed = PchipInterpolator(c, cp[:, 3])(u)
    # Uniform deceleration to a full stop before a stationary closing shot.
    speed = np.maximum(speed, np.minimum(4, np.sqrt((s[-1] - s) * 3.0)))
    t = np.r_[0, np.cumsum(np.diff(s) * 2 / (speed[:-1] + speed[1:]))]
    speed *= t[-1] / (length - 3)
    t *= (length - 3) / t[-1]
    fps = 24
    time = np.linspace(0, length, fps * length + 1)
    curve = CubicSpline(s, pos)
    d = PchipInterpolator(t, s)(np.minimum(time, length - 3))
    v = PchipInterpolator(s, speed)(d)
    p = curve(d)

    def normal(row):
        return row / np.linalg.norm(row, axis=1)[:, None]

    def tangent(r):
        return normal(curve(np.clip(r, 0, s[-1]), 1))

    def smooth(a, sigma):
        return gaussian_filter1d(a, sigma, axis=0, mode="nearest")

    f = tangent(d)
    up = np.tile([0.0, 1.0, 0.0], (len(time), 1))
    right = normal(np.cross(f, up))
    # Smooth changes in bank before tight turns, with a reduced horizon tilt.
    turn = np.sum((tangent(d + 6) - tangent(d - 6)) * right, axis=1) / 12
    bank = smooth(0.64 * np.tanh(v * v * turn / 21), 8)
    rh = normal(
        right * np.cos(bank[:, None])
        - normal(np.cross(right, f)) * np.sin(bank[:, None])
    )
    uh = normal(np.cross(rh, f))
    eye = p + uh * 1.42
    eye = smooth(eye, 1.3)
    direction = normal(
        smooth(
            0.13 * tangent(d - 5) + 0.66 * tangent(d + 4) + 0.21 * tangent(d + 10), 4
        )
    )
    # Lift the gaze on approach, look slightly down from the crests.
    direction[:, 1] = (
        direction[:, 1] * 0.73
        - 0.064
        - np.minimum(0.16, np.maximum(0, p[:, 1] - 15) * 0.003)
    )
    direction[:, 1] += 0.094 * np.exp(-(((time - 11) / 6) ** 2)) + 0.185 * np.exp(
        -np.maximum(0, 147 - time) ** 2 / 35
    )
    direction = normal(direction)
    camRight = normal(np.cross(direction, uh))
    camUp = normal(np.cross(camRight, direction))
    fov = np.tan(np.deg2rad(79 + 10 * np.minimum(1, v / 34)) * 0.5)
    out = np.column_stack(
        [eye, camRight, direction, camUp, fov, time, v, d, p, rh, f, uh]
    ).astype("<f4")
    close = []
    for i, kind, floor, h, g, a in db["blocks"]:
        h = clearance(i, h)
        if h is None:
            continue
        shape = Polygon(
            *[np.reshape(a[0], (-1, 2)), [np.reshape(r, (-1, 2)) for r in a[1:]]]
        ).buffer(1.45)
        m = (
            contains_xy(shape, pos[:, 0], pos[:, 2])
            & (pos[:, 1] - 0.9 < h)
            & (pos[:, 1] + 2.7 > g)
        )
        if np.any(m):
            close.append(
                (
                    i,
                    np.round([t[m].min(), t[m].max()], 2).tolist(),
                    pos[m].mean(0).round(1).tolist(),
                )
            )
    si, sj = cKDTree(pos).query_pairs(3.45, output_type="ndarray").T
    cc = np.where(s[sj] - s[si] > 12)[0]
    print(
        "length",
        round(s[-1]),
        "min height",
        round(np.min(p[:, 1]), 2),
        "max speed",
        round(v.max(), 1),
        "max incline",
        round(np.rad2deg(np.arcsin(abs(f[:, 1]).max())), 1),
    )
    print(
        "buildings",
        close,
        "intersections",
        [(round(float(t[si[j]]), 1), round(float(t[sj[j]]), 1)) for j in cc[:1]],
    )
    print("seconds", [(i, round(float(np.interp(c[i], u, t)), 1)) for i in landmarks])
    if close or len(cc):
        raise SystemExit("Adjust keyframes and rebuild.")
    out = extension(base, out, clearance=clearance)
    asset = base64.b64encode(
        gzip.compress(out.tobytes(), compresslevel=9, mtime=0)
    ).decode("ascii")
    (base / "ride.js").write_text(
        "// "
        + label
        + ' · 24 Hz, x east along facade, y up, z toward gate\nwindow.TourData.ride="'
        + asset
        + '";\n',
        encoding="utf8",
    )
