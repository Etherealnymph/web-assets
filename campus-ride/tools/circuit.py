"""Extend a point-to-point path into an uninterrupted circuit, in metres.
The per-school return.json file specifies (x, z, rail height, m/s).
The incoming track and both tangent vectors are taken from the base ride.
"""

import json
import numpy as np
from scipy.interpolate import CubicSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation
from shapely import contains_xy
from shapely.geometry import Polygon


def _convert(samples, backwards):
    q = samples.copy()
    for j in (0, 3, 6, 9, 16, 19, 22, 25):
        sign = 1 if backwards else -1
        q[:, j + 1], q[:, j + 2] = -sign * samples[:, j + 2], sign * samples[:, j + 1]
    return q


def unit(a):
    return a / np.maximum(1.0e-9, np.linalg.norm(a, axis=-1, keepdims=True))


def ease(a):
    a = np.clip(a, 0, 1)
    return a * a * (3 - 2 * a)


def distance(a):
    return np.r_[0, np.cumsum(np.linalg.norm(np.diff(a, axis=0), axis=-1))]


def extension(base, source, clearance=None, hust=False):
    config = json.loads((base.parent / "tools" / "return.json").read_text("utf-8"))
    fps = 30 if hust else 24
    start = round(fps * config["joinSecond"])
    if not 0 < start < len(source):
        raise ValueError("joinSecond outside the base route")
    old = source[: start + 1].astype("f8")
    if hust:
        old = _convert(old, False)
    left = old[-1]
    right = old[0]
    controls = np.array(config["waypoints"])
    knots = np.vstack([left[16:19], controls[:, [0, 2, 1]], right[16:19]])
    # Endpoint derivatives remove the positional and heading jump on a new lap.
    c = distance(knots)
    curve = CubicSpline(c, knots, bc_type=((1, left[22:25]), (1, right[22:25])))
    u = np.linspace(0, c[-1], round(c[-1] * 4) + 1)
    pos = curve(u)
    s = distance(pos)
    speed = PchipInterpolator(c, np.r_[left[14], controls[:, 3], right[14]])(u)
    t = np.r_[0, np.cumsum(np.diff(s) * 2 / (speed[1:] + speed[:-1]))]
    dt = round(t[-1] * fps) / fps
    speed *= t[-1] / dt
    t *= dt / t[-1]
    time = np.linspace(0, dt, round(dt * fps) + 1)
    d = PchipInterpolator(t, s)(time)
    v = PchipInterpolator(s, speed)(d)
    r = CubicSpline(s, pos)
    p = r(d)
    f = unit(r(d, 1))
    y = np.broadcast_to(np.array([0.0, 1.0, 0.0]), p.shape)
    across = unit(np.cross(f, y))
    up = unit(np.cross(across, f))
    force = np.sum(r(d, 2) * across, axis=-1)
    bank = gaussian_filter1d(0.42 * np.tanh(v * v * force / 22), fps * 0.28)[:, None]
    surface = unit(up * np.cos(bank) + across * np.sin(bank))
    # Gently take up the endpoint bank, seat offset, and recorded camera
    # rotation. The seam can be passed at any speed without a hidden cut.
    approach = [(left, time), (right, dt - time)]
    for endpoint, elapsed in approach:
        blend = ease(1 - elapsed / 1.35)[:, None]
        surface = unit(surface * (1 - blend) + blend * endpoint[25:28])
    rh = unit(np.cross(f, surface))
    uh = unit(np.cross(rh, f))
    seat = 1.25 if hust else 1.42
    eye = p + uh * seat
    for i, (_, elapsed) in enumerate(approach):
        j = -i
        endpoint = [left, right][i]
        eye += ease(1 - elapsed / 1.7)[:, None] * (endpoint[:3] - eye[j])
    forward = unit(gaussian_filter1d(f, fps * 0.167, axis=0, mode="nearest"))
    forward[:, 1] = (
        forward[:, 1] * 0.8 - 0.053 - np.clip((p[:, 1] - 14) * 0.0028, 0, 0.2)
    )
    forward = unit(forward)
    camR = unit(np.cross(forward, uh))
    camU = unit(np.cross(camR, forward))
    orient = np.stack([camR, camU, -forward], axis=2)
    fov = np.tan(np.deg2rad(79 + 10 * np.minimum(1, v / 34)) / 2)
    for endpoint, elapsed in approach:
        other = np.stack([endpoint[3:6], endpoint[9:12], -endpoint[6:9]], axis=1)
        ix = np.nonzero(elapsed < 2.2)[0]
        a = Rotation.from_matrix(orient[ix])
        b = Rotation.from_matrix(other)
        mix = ease(1 - elapsed[ix] / 2.2)
        orient[ix] = (
            a * Rotation.from_rotvec((a.inv() * b).as_rotvec() * mix[:, None])
        ).as_matrix()
        fov[ix] = fov[ix] * (1 - mix) + endpoint[12] * mix
    out = np.column_stack(
        [
            eye,
            orient[:, :, 0],
            -orient[:, :, 2],
            orient[:, :, 1],
            fov,
            time + start / fps,
            v,
            d + left[15],
            p,
            rh,
            f,
            uh,
        ]
    )
    out[-1, :13] = right[:13]
    out[-1, 14] = right[14]
    out[-1, 16:] = right[16:]
    complete = np.vstack([old, out[1:]])
    # Compare non-adjacent spans only. Positions are sampled every 25 cm.
    i, j = cKDTree(pos).query_pairs(3.62, output_type="ndarray").T
    self_hits = np.nonzero(s[j] - s[i] > 10.5)[0]
    near = cKDTree(old[:, 16:19]).query(pos)[0]
    crossed = np.nonzero((near < 3.85) & (s > 10) & (s < s[-1] - 10))[0]
    print(
        "circuit",
        base.parent.name,
        round(complete[-1, 15], 2),
        "m",
        round(complete[-1, 13], 3),
        "s",
        "max slope",
        round(np.rad2deg(np.arcsin(np.abs(f[:, 1]).max())), 1),
    )
    print("waypoint times", np.round(np.interp(c, u, t) + start / fps, 1).tolist())
    issues = []
    if len(crossed):
        issues.append(("crossing", pos[crossed[::15]].round(1).tolist()[:12]))
    if len(self_hits):
        issues.append(("self", pos[i[self_hits[0]]].round(1).tolist()))
    if clearance:
        db = json.loads(
            (base / "plan.js").read_text("utf8").split("CampusPlan=")[-1].split(";")[0]
        )
        for k, kind, floor, h, g, outline in db["blocks"]:
            h = clearance(k, h)
            if h is None:
                continue
            poly = Polygon(
                np.reshape(outline[0], (-1, 2)),
                [np.reshape(r, (-1, 2)) for r in outline[1:]],
            ).buffer(1.53)
            m = (
                contains_xy(poly, pos[:, 0], pos[:, 2])
                & (pos[:, 1] - 0.9 < h)
                & (pos[:, 1] + 2.7 > g)
            )
            if np.any(m):
                issues.append(
                    ("building", k, round(h, 1), pos[m].mean(axis=0).round(1).tolist())
                )
    if issues:
        raise ValueError(str(issues[:15]))
    return (_convert(complete, True) if hust else complete).astype("<f4")
