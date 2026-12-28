"""Prepare HUST 3D mesh and camera samples from prebuilt .geom layers.
Pass a repository checkout with 24 compiled .geom files. Input basis is XYZ, Z up.
The mesh and layouts are CC BY 4.0, WangXizhe-dev. See NOTICE.md.
"""

import numpy as np
import scipy.spatial as spatial
import struct, io, gzip, base64, time, argparse
from pathlib import Path
from collections import defaultdict, Counter

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("checkout", type=Path)
parser.add_argument(
    "--dest", type=Path, default=Path(__file__).resolve().parents[1] / "assets"
)
parser.add_argument("--lod", type=float, default=0.0037)
opt = parser.parse_args()
root = opt.checkout
opt.dest.mkdir(parents=True, exist_ok=True)
layers = "athletic bankbuildings boulevard district eastnine fauna gate gym history huxi labs lakeside landings library north parking pavilion people pool street town traffic twelve youth".split()
for name in layers:
    if not (root / "build" / "bin" / (name + ".geom")).is_file():
        parser.error(
            "Run python coast.py build --layers "
            + " ".join(layers)
            + " first (missing "
            + name
            + ")."
        )
cams = np.fromfile(root / "scene/layout/cams.bin", "<f4").reshape(-1, 32)
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/"campus-ride"/"tools"))
from circuit import extension
track=extension(Path(__file__).resolve().parents[1]/"assets",cams[::2,:28].copy(),hust=True)
cd = spatial.cKDTree(track[::2, :3])
groundRoute = spatial.cKDTree(track[::4, :2])


def near(pos):
    return cd.query(pos, workers=3)[0]


groups = defaultdict(list)
actors = []
count = Counter()
stats = Counter()
lod = opt.lod


def faces_for_layer(name):
    with open(root / ("build/bin/" + name + ".geom"), "rb") as f:
        while raw := f.read(40):
            n, j, k, t, a, b, *bounds = struct.unpack("<4I6f", raw)
            if a > 0 or t & (8 | 64 | 256 | 8192):
                f.seek(n * 32 + j * 4 + k * 80, 1)
                continue
            v = np.fromfile(f, "<u4", n * 8).reshape(-1, 8)
            faces = np.fromfile(f, "<u4", j).reshape(-1, 3)
            mx = np.fromfile(f, "<f4", k * 20).reshape(-1, 5, 4)
            if name in ("people", "traffic", "fauna"):
                # Actor poses are animated by the native renderer. Recover placement only.
                for i, m in enumerate(mx):
                    if near(m[3, :3]) < (96 if name == "people" else 174):
                        actors.append(
                            [
                                *m[3, :3],
                                np.arctan2(m[0, 1], m[0, 0]),
                                ["people", "traffic", "fauna"].index(name),
                            ]
                        )
                continue
            for m in mx:
                center = m[3, :3] + np.array(bounds[:3]) @ m[:3, :3]
                if near(center) - bounds[3] > min(b + 58, 1200):
                    continue
                pos = v.view("<f4")[:, :3]
                if not np.allclose(m[:4, :3], np.eye(4, 3)):
                    pos = pos @ m[:3, :3] + m[3, :3]
                for start in range(0, len(faces), 68000):
                    f1 = faces[start : start + 68000]
                    a0, a1, a2 = pos[f1[:, 0]], pos[f1[:, 1]], pos[f1[:, 2]]
                    centre = (a0 + a1 + a2) * 0.33333334
                    # Approximate projected size from the closest camera. Use a finer budget at
                    # the south gate, the engraved signs, the road paint and the structural skin.
                    dist = near(centre)
                    tags = v[f1[:, 0], 6] >> 24
                    area = np.linalg.norm(np.cross(a1 - a0, a2 - a0), axis=1) * 0.5
                    diam = np.linalg.norm(a1 - a0, axis=1)
                    detail = np.where(
                        ((tags >= 50) & (tags <= 58)) | (tags == 27) | (tags == 79),
                        0.3,
                        1.0,
                    )
                    factor = {
                        "gate": 0.55,
                        "library": 0.74,
                        "eastnine": 0.76,
                        "pavilion": 0.67,
                        "town": 1.12,
                        "boulevard": 1.15,
                        "huxi": 1.32,
                    }.get(name, 1)
                    cutoff = np.maximum(
                        0.00028,
                        np.square(np.maximum(1.0, dist - 2) * lod * factor * detail),
                    )
                    keep = (area > cutoff) & (
                        dist < np.minimum(1100, np.maximum(b + 20, 73) + diam * 0.56)
                    )
                    # Large silhouette planes, road surfaces, paved squares and water.
                    keep |= (area > 6) & (dist < 1370)
                    keep |= np.isin(tags, [10, 70, 66]) & (dist < 1660) & (area > 0.021)
                    if not keep.any():
                        continue
                    spot = centre[keep]
                    ff = f1[keep]
                    tag = tags[keep]
                    idx = ff.flatten()
                    coord = pos[idx]
                    colours = v[idx, 6]
                    if np.max(np.abs(m[:3, 3] - 1.0)) > 1e-3:
                        cc = np.zeros(len(colours), dtype="u4")
                        for j, shift in enumerate([16, 8, 0]):
                            cc |= (
                                np.clip(
                                    ((colours >> shift) & 255) * m[j, 3], 0, 255
                                ).astype("u4")
                                << shift
                            )
                        colours = cc | (colours & 0xFF000000)
                    # Source geodata already lie in metric coordinates. Split into horizontal
                    # cells so we can cull whole sections without walking millions of triangles.
                    tile = np.floor(spot[:, :2] / 102).astype("i4")
                    tileid = (
                        tile[:, 0] * 10000 + tile[:, 1] * 10 + (tag == 70).astype("i4")
                    )
                    sort = np.argsort(tileid, kind="stable")
                    order = tileid[sort]
                    coord = coord.reshape(-1, 3, 3)[sort]
                    colours = colours.reshape(-1, 3)[sort]
                    cut = np.r_[
                        0, 1 + np.flatnonzero(order[1:] != order[:-1]), len(order)
                    ]
                    for u, w in zip(cut, cut[1:]):
                        key = int(order[u])
                        groups[key].append(
                            (
                                coord[u:w].reshape(-1, 3).copy(),
                                colours[u:w].ravel().copy(),
                            )
                        )
                    count[name] += len(ff)
                    stats.update(dict(zip(*np.unique(tag, return_counts=True))))


def encode():
    data = io.BytesIO()
    chunks = 0

    def pack(pos, rgb, water):
        nonlocal chunks
        if len(pos) > 157284:
            split = (len(pos) // 6) * 3
            pack(pos[:split], rgb[:split], water)
            pack(pos[split:], rgb[split:], water)
            return
        low = pos.min(axis=0)
        sc = np.maximum(0.0004, (pos.max(axis=0) - low) / 65534)
        xyz = np.rint((pos - low) / sc).astype("<u2")
        # Unique vertices with a shared colour, stored in independent attribute planes.
        raw = np.empty((len(rgb), 5), "<u2")
        raw[:, :3] = xyz
        raw[:, 3:5] = rgb.view("<u2").reshape(-1, 2)
        a, first, ix = np.unique(
            raw.view("V10").ravel(), return_inverse=True, return_index=True
        )
        if len(a) > 65535:
            split = (len(pos) // 6) * 3
            pack(pos[:split], rgb[:split], water)
            pack(pos[split:], rgb[split:], water)
            return
        order = np.argsort(first)
        reorder = np.empty(len(first), dtype="<u2")
        reorder[order] = np.arange(len(first), dtype="<u2")
        vals = first[order]
        ids = reorder[ix.ravel()]
        data.write(struct.pack("<4I6f", len(vals), len(ids), water, 0, *low, *sc))
        coords = xyz[vals].T
        data.write(
            np.diff(coords, axis=1, prepend=np.zeros((3, 1), "<u2"))
            .astype("<u2")
            .tobytes()
        )
        data.write(rgb[vals].view("u1").reshape(-1, 4).T.tobytes())
        data.write(np.diff(ids, prepend=np.uint16(0)).astype("<u2").tobytes())
        chunks += 1

    for key in sorted(groups):
        items = groups[key]
        pack(
            np.concatenate([a for a, b in items]),
            np.concatenate([b for a, b in items]),
            key % 10 == 1,
        )
    return struct.pack("<I", chunks) + data.getvalue(), chunks


start = time.time()
for p in sorted(root / "build/bin" / (key + ".geom") for key in layers):
    faces_for_layer(p.stem)
    print(p.stem, count[p.stem], round(time.time() - start, 1), flush=True)
print(
    "total",
    sum(count.values()),
    len(groups),
    "actors",
    len(actors),
    "tags",
    stats.most_common(9),
    flush=True,
)
data, chunks = encode()
print("chunks", chunks, "MB", len(data) / 1e6, flush=True)


def script(name, buf):
    raw = gzip.compress(buf, compresslevel=7, mtime=0)
    out = base64.b64encode(raw).decode("ascii")
    print(name, len(raw), len(out), flush=True)
    (opt.dest / ("hust-" + name + ".js")).write_text(
        "// HUST Campus Coaster · WangXizhe-dev · CC BY 4.0 · see NOTICE.md\nwindow.TourData."
        + name
        + '="'
        + out
        + '";\n',
        encoding="utf8",
    )


script("campus", data)
flora = np.fromfile(root / "scene/layout/flora.bin", "<f4").reshape(-1, 8)
dist = groundRoute.query(flora[:, :2], workers=4)[0]
dem = np.fromfile(root / "scene/terrain/dem.bin", "<f4").reshape(673, 673)
flora = flora[
    (dist < 135)
    | ((dist < 435) & (np.arange(len(flora)) % 3 == 1))
    | ((dist < 760) & (np.arange(len(flora)) % 11 == 0))
]
x, y = flora[:, 0], flora[:, 1]
from scipy.ndimage import map_coordinates

z = map_coordinates(dem, [336 + y / 16, 336 + x / 16], order=1, mode="nearest")
z[y < 941] = 0
flora = np.column_stack([x, y, z - 0.09, flora[:, 2:6]])
# Thirty samples per second with interpolation. Camera, right, forward, up,
# half FOV horizontal tangent, time, speed, distance, rail centre and basis.
layout = io.BytesIO()
layout.write(struct.pack("<3I", len(track), len(flora), len(actors)))
for a in [track, flora, actors]:
    layout.write(np.asarray(a, "<f4").tobytes())
script("route", layout.getvalue())
print(len(flora), "trees", len(track), "cameras")
