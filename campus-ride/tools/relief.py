"""Extract the distant horizon from Mapzen Skadi (SRTM) .hgt.gz tiles.
SRTM data courtesy of the U.S. Geological Survey. Project: Tilezen/joerd.
Run with a local tile as the only argument. The walkable ground never uses this DEM.
"""

from pathlib import Path
import gzip, sys, json
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter


def axis(negative, positive, spacing, gain):
    samples = [0.0]
    for sign, limit in [(-1, negative), (1, positive)]:
        x = 0.0
        while x < limit:
            x = min(limit, x + spacing + x * gain)
            samples.append(round(sign * x))
    return sorted(samples)


def project(tile):
    if tile.name == "N22E113.hgt.gz":
        name = "zhuhai-no1"
        origin = (113.522694, 22.281383, 103069, 110739)
        offset = (1, 1)
        size = [-11.45, 13, 14000, 14000, 14000, 14000, 37, 0.023]
    elif tile.name == "N30E103.hgt.gz":
        name = "uestc-campus"
        origin = (103.928, 30.753, 95747, 110873)
        offset = (-289, 451)
        size = [36.25, 532, 84800, 6000, 23300, 73500, 162, 0.045]
    else:
        raise ValueError("expected N22E113.hgt.gz or N30E103.hgt.gz")
    rot, datum, west, east, north, south, delta, inc = size
    lon, lat, sx, sz = origin
    ox, oz = offset
    data = np.frombuffer(gzip.decompress(tile.read_bytes()), ">i2").reshape(3601, 3601)
    x = axis(west, east, delta, inc)
    z = axis(north, south, delta, inc)
    a, b = np.meshgrid(x, z)
    u = (a / sx + lon % 1) * 3600
    v = (b / sz + 1 - lat % 1) * 3600
    assert min(u.min(), v.min()) >= 0 and max(u.max(), v.max()) <= 3600
    height = map_coordinates(gaussian_filter(data.astype("f4"), 0.81), [v, u], order=1)
    # Smooth out urban radar returns at the edge of the much finer campus model.
    radius = np.hypot(a, b)
    skirt = np.clip((radius - 520) / 620, 0, 1)
    height = height - datum - radius**2 / (2 * 6371000)
    level = np.rint(np.maximum(-280, height) * skirt - 5 * (1 - skirt)).astype(np.int16)
    out = dict(x=x, z=z, rot=rot, offset=offset, level=level.ravel().tolist())
    target = Path(__file__).resolve().parents[2] / name / "assets/relief.js"
    target.write_text(
        "// Distant elevation · Mapzen Skadi · SRTM data courtesy of the U.S. Geological Survey\nwindow.TourData.hills="
        + json.dumps(out, separators=(",", ":"))
        + ";\n",
        encoding="utf8",
    )
    print(name, len(x), len(z), level.max(), target.stat().st_size)


if __name__ == "__main__":
    for item in sys.argv[1:]:
        project(Path(item))
