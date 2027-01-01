"""Raised lettering on the few landmarks that can be approached at eye level.
Use local font outlines at build time. Never ship a font file with the site.
"""

import os
from functools import lru_cache
from pathlib import Path
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from shapely import Polygon, affinity, constrained_delaunay_triangles, orient_polygons
from building import frame, cos, sin, pi


class Outline(BasePen):
    def __init__(self, table):
        super().__init__(table)
        self.paths = []

    def _moveTo(self, p):
        self.paths.append([p])

    def _lineTo(self, p):
        self.paths[-1].append(p)

    def _qCurveToOne(self, b, c):
        a = self.paths[-1][-1]
        for t in (0.2, 0.4, 0.6, 0.8, 1.0):
            u = 1 - t
            self._lineTo(tuple(u * u * x + 2 * t * u * y + t * t * z for x, y, z in zip(a, b, c)))

    def _curveToOne(self, b, c, d):
        a = self.paths[-1][-1]
        for t in (0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1.0):
            u = 1 - t
            self._lineTo(
                tuple(
                    u * u * u * x + 3 * u * u * t * y + 3 * u * t * t * z + t * t * t * w
                    for x, y, z, w in zip(a, b, c, d)
                )
            )


@lru_cache(None)
def font(name):
    key = "CAMPUS_SERIF" if name == "timesbd.ttf" else "CAMPUS_SCRIPT"
    path = os.getenv(key, str(Path(os.getenv("WINDIR", "C:/Windows")) / "Fonts" / name))
    return TTFont(path, fontNumber=0)


@lru_cache(None)
def letter(c):
    f = font("timesbd.ttf" if c.isascii() else "simkai.ttf")
    g = f.getGlyphSet()
    pen = Outline(g)
    g[f.getBestCmap()[ord(c)]].draw(pen)
    value = Polygon()
    for path in pen.paths:
        if len(path) > 2:
            value = value.symmetric_difference(Polygon(path).buffer(0))
    x, y, X, Y = value.bounds
    return affinity.scale(
        affinity.translate(value, -0.5 * (x + X), -y), 1 / (X - x), 1 / (Y - y), origin=(0, 0)
    ).simplify(0.0022, True)


def cast(d, geometry, material, x, y, z, w, h, depth=0.016):
    shape = orient_polygons(affinity.scale(geometry, w, h, origin=(0, 0)))

    def pt(q, s=0):
        return (x + q[0], y + s, z + q[1])

    for tri in constrained_delaunay_triangles(shape).geoms:
        v = list(tri.exterior.coords)[:3]
        if not tri.exterior.is_ccw:
            v.reverse()
        d.face(material, [pt(p) for p in v])
        if depth > 0.013:
            d.face(material, [pt(p, depth) for p in v[::-1]])
    if depth <= 0:
        return
    for item in (shape.geoms if hasattr(shape, "geoms") else [shape]):
        for loop in [item.exterior, *item.interiors]:
            v = list(loop.coords)
            for u, U in zip(v, v[1:]):
                d.face(material, [pt(u), pt(u, depth), pt(U, depth), pt(U)])


def glyph(d, c, material, x, y, z, w, h, depth=0.014):
    cast(d, letter(c), material, x, y, z, w, h, depth)


def sign(m):
    # The palm avenue nameplate and its blue rectangular stone base.
    m.remove_near([109], frame(-87, -116), lambda x, y, z: abs(x) < 0.51 and abs(y) < 0.51)
    m.opening(70, frame(), (-97.105, -130.172, 0.011), (-86.85, -108.002, 2.291))
    d = m.build("棕榈大道 · 校名草坪")
    d.box("Garden", -96.743, -130.18, 0.008, -86.788, -108.001, 0.117)
    for x in [-96.797, -86.804]:
        d.block("Eaves", x, -119.083, 0.041, 0.119, 22.22, 0.152)
    d.end()
    d = m.build("棕榈大道 · 校名字牌", frame(-89.461, -114.35, -0.131, 0.137))
    d.block("PlinthBlue", 0, 0, 0.018, 10.833, 0.842, 0.761)
    d.block("Limestone", 0, 0, 0, 10.953, 0.941, 0.106)
    for i, c in enumerate("乐学求真从善创美"):
        glyph(
            d,
            c,
            "StoneWhite",
            0.399 * (i - 3.5) + (0.117 if i >= 4 else -0.117),
            -0.433,
            0.238,
            0.268,
            0.287,
            0.0,
        )
    v = []
    for j in range(76):
        t = 2 * pi * j / 76
        v.append(
            (0.5 * sin(t) ** 3, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t) + 17) / 29.0)
        )
    cast(d, Polygon(v), "Heart", -2.701, -0.248, 0.921, 2.471, 2.383, 0.494)
    d.block("StoneWhite", -2.701, 0, 0.755, 0.543, 0.392, 0.227)
    for c, x, w in [
        ("I", -4.648, 1.016),
        ("Z", -0.353, 1.752),
        ("H", 1.541, 1.757),
        ("Y", 3.234, 1.638),
        ("Z", 4.703, 1.416),
    ]:
        d.block("Porcelain", x, 0, 0.769, w * 0.883, 0.435, 0.128)
        glyph(d, c, "StoneWhite", x, -0.239, 0.885, w, 1.964, 0.472)
    for i in range(23):

        def at(t):
            return (-2.71 + 0.386 * sin(6 * t) * (0.24 + 0.84 * t), -0.26, 2.093 + 0.592 * t)

        d.pole("StoneWhite", *at(i / 23), *at((i + 1) / 23), 0.011, 5)
    d.block("Porcelain", -2.721, -0.255, 2.031, 0.729, 0.028, 0.091)
    d.end()


def steles(m):
    m.material("Sandstone", "ad9271")
    m.material("Basalt", "999ba1")
    d = m.build("上善若水 · 题字景石", frame(-66.61, -24.947, 3.115, 0.117))
    outline = Polygon(
        [
            (-2.05, 0.042),
            (-2.27, 0.471),
            (-1.955, 1.391),
            (-1.322, 2.253),
            (-0.742, 3.105),
            (-0.272, 3.485),
            (0.434, 3.424),
            (1.057, 2.874),
            (1.525, 2.203),
            (1.916, 1.766),
            (2.332, 0.522),
            (2.051, 0.042),
        ]
    )
    cast(d, outline, "Sandstone", 0, -0.739, 0, 1, 1, 1.35)
    for i, c in enumerate("上善若水"):
        glyph(d, c, "StampRed", -0.024, -0.751, 2.651 - 0.61 * i, 0.629, 0.542, 0.014)
    d.post("Hedge", 0, 0, 0.006, 0.201, 2.299, 18)
    d.end()
    d = m.build("耕读园 · 根碑", frame(-116.669, -52.048, pi / 2, 0.091))
    for i in range(3):
        d.block("Basalt", 0, 0, i * 0.143, 3.778 - i * 0.198, 1.554 - 0.173 * i, 0.15)
    d.block("Basalt", 0, 0, 0.41, 3.208, 0.694, 1.935)
    glyph(d, "根", "DarkPine", 1.087, -0.369, 1.055, 0.763, 0.908, 0.021)
    # The tiny cut marks are not transcribed as invented names.
    for i in range(17):
        for j in range((i * 3) % 6 + 6):
            for k in range(3):
                d.block(
                    "CanopyRed",
                    0.509 - i * 0.112 + 0.014 * sin(j + k),
                    -0.353,
                    1.922 - j * 0.118 - k * 0.019,
                    0.05 + 0.018 * cos(j + i + k),
                    0.012,
                    0.008,
                )
    d.end()


def gate_stone(m):
    # Approximate silhouette and inscription, observed from the south. The
    # unusually large perspective trapezoid in the 12/22 scene has no writing.
    m.trim(68, frame(-93, -270), lambda k, x, y, z, lo, hi: (k == 11) & (abs(x) < 3.7) & (abs(y) < 3.7))
    import io, numpy as np
    from PIL import Image

    rng = np.random.default_rng(2212)
    pixels = np.zeros((256, 256), np.float32)
    for res, amp in ((8, 4), (32, 4), (64, 3), (256, 7)):
        v = rng.normal(0, amp, (res, res)).astype("float32")
        pixels += np.asarray(Image.fromarray(v).resize((256, 256), Image.Resampling.BICUBIC))
    im = Image.fromarray(np.clip(np.array([197, 173, 139]) + pixels[:, :, None], 0, 255).astype("uint8"))
    stream = io.BytesIO()
    im.save(stream, format="PNG")
    m.material("GateGranite", "ffffff", tex=stream.getvalue())
    m.material("LilacFlowers", "b594d4")
    d = m.build("南门 · 题字石和花坛", frame(-93, -270, 0, 0.382))
    rim = [
        (-3.061, 0.051),
        (-2.422, 0.01),
        (1.873, 0.01),
        (2.857, 0.121),
        (3.116, 0.685),
        (2.903, 1.423),
        (2.727, 1.991),
        (2.48, 2.242),
        (1.942, 2.313),
        (1.595, 2.436),
        (0.389, 2.467),
        (-0.256, 2.357),
        (-1.421, 2.367),
        (-2.205, 2.271),
        (-2.485, 2.047),
        (-2.966, 1.859),
        (-3.123, 1.406),
        (-3.18, 0.462),
    ]
    contours = [
        [(x * 0.91, -1.111, z * 0.91 + 0.093) for x, z in rim],
        [(x * (1 + 0.024 * cos(i * 1.35)), -0.574 + 0.19 * sin(i), z) for i, (x, z) in enumerate(rim)],
        [(x * 0.94, 0.709 + 0.23 * sin(i * 3.3), z * 0.992) for i, (x, z) in enumerate(rim)],
        [(x * 0.803, 1.151, z * 0.828 + 0.152) for x, z in rim],
    ]
    for j, ring in enumerate(contours):
        for i, p in enumerate(ring):
            q = ring[i - 1]
            if j == 0:
                # Keep the same texture axes across adjacent front triangles.
                pts = [q, p, (0, -1.111, 1.14)]
                d.face("GateGranite", pts, [(x / 2.67, z / 2.67) for x, y, z in pts])
            else:
                d.face("GateGranite", [p, q, contours[j - 1][i - 1], contours[j - 1][i]])
            if j == 3:
                d.face("GateGranite", [p, q, (0, 1.151, 1.15)])
    for c, x, z, w, h in [
        ("春", 1.962, 0.714, 1.012, 1.146),
        ("風", 0.868, 1.278, 0.854, 0.724),
        ("化", 0.961, 0.423, 0.81, 0.748),
        ("雨", -0.235, 0.739, 0.954, 1.076),
        ("百", -1.17, 1.291, 0.477, 0.506),
        ("年", -1.13, 0.68, 0.498, 0.553),
        ("樹", -1.797, 1.261, 0.508, 0.529),
        ("人", -1.784, 0.677, 0.511, 0.51),
    ]:
        glyph(d, c, "StampRed", x, -1.118, z, w, h, 0.008)
    d.block("CanopyRed", -2.262, -1.117, 0.741, 0.139, 0.012, 0.158)
    d.block("DarkPine", 0, -1.486, 0.014, 6.496, 0.608, 0.158)
    d.block("Limestone", 0, -1.832, -0.064, 6.601, 0.132, 0.187)
    for s in (-1, 1):
        d.block("Limestone", 3.282 * s, 0.003, -0.093, 0.111, 3.577, 0.218)
    for i in range(85):
        x = -3.136 + (i % 41) * 0.157 + 0.036 * sin(3 * i)
        y = -1.317 - (i // 41) * 0.214
        if i > 81:
            break
        h = 0.216 + 0.08 * cos(i * 2.919)
        d.post("TrimLeaf", x, y, 0.138, h, 0.081, 5, 0.054)
        d.post("LilacFlowers" if i % 3 else "StoneWhite", x, y, 0.127 + h, 0.062, 0.064, 5, 0.048)
    d.end()


def build(m):
    sign(m)
    gate_stone(m)
    steles(m)
