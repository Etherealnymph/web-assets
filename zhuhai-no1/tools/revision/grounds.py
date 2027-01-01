"""Covered routes and the small site features visible along public walks."""

from building import *
from joinery import *


def palette(m):
    for n, c in [
        ("CanopyRed", "983d37"),
        ("StoneWhite", "f2f2ea"),
        ("FlagGold", "d6aa57"),
        ("Curb", "a79e86"),
        ("StampRed", "a4192d"),
        ("Heart", "b31939"),
        ("PlinthBlue", "93afcf"),
        ("LampWhite", "eae9de"),
        ("DayLamp", "fff5dd"),
        ("PavilionRoof", "264f6a"),
        ("BannerRed", "b82b36"),
        ("PaleLeaf", "7ca642"),
        ("TrimLeaf", "477831"),
        ("PathBrick", "af7862"),
        ("DarkPine", "284d3d"),
    ]:
        m.material(n, c)


def streetlamp(d, x, y, z=0, a=0, flag=False):
    f = d.section(frame(x, y, a, z))
    f.post("LampWhite", 0, 0, 0.014, 0.467, 0.144, 8, 0.094)
    f.post("LampWhite", 0, 0, 0.457, 5.112, 0.066, 8, 0.038)
    f.pole("LampWhite", 0, 0, 5.269, 1.63, 0, 5.608, 0.044, 6)
    f.pole("LampWhite", 0, 0, 4.868, 1.007, 0, 5.441, 0.033, 6)
    f.block("GreyLeg", 1.771, 0, 5.497, 0.723, 0.301, 0.143)
    f.block("Lamp", 1.764, 0, 5.471, 0.592, 0.282, 0.058)
    if flag:
        for side in (-1, 1):
            x = 0.345 * side
            f.block("BannerRed" if side == 1 else "Porcelain", x, 0, 3.006, 0.541, 0.046, 1.484)
            f.block("Porcelain" if side == 1 else "BannerRed", x, 0, 3.003, 0.543, 0.062, 0.089)
            f.block("GreyGasket", x, 0, 4.49, 0.672, 0.045, 0.043)
            for j, c in enumerate("文明" if side < 0 else "一中"):
                p = f.section(frame(x, -0.038, 0, 4.001 - 0.455 * j))
                tx = ("#a31d29", "#fff8eb") if side < 0 else ("#fffcf5", "#b82b36")
                plaque(p, 0, 0, 0, 0.335, 0.372, c, *tx)
                plaque(f.section(frame(x, 0.038, pi, 4.001 - 0.455 * j)), 0, 0, 0, 0.335, 0.372, c, *tx)


def walkway(d, x, y, X, Y, z=0.087, h=3.507, width=3.616, poles=True):
    length = hypot(X - x, Y - y)
    g = d.section(frame(x, y, atan2(Y - y, X - x), z))
    W = width / 2
    g.box("Porcelain", 0, -W, h, length, W, h + 0.16)
    for s in (-1, 1):
        g.block("Peach", length / 2, s * W, h + 0.14, length, 0.195, 0.207)
        g.block("Porcelain", length / 2, s * W, h + 0.326, length + 0.154, 0.211, 0.102)
    n = max(1, round(length / 5.315))
    for i in range(n + 1):
        u = length * i / n
        g.block("Porcelain", u, 0, h - 0.237, 0.262, width - 0.073, 0.253)
        if i < n:
            g.post("Lamp", u + length / n * 0.5, 0, h - 0.094, 0.081, 0.133, 10)
        if not poles and i not in (0, n):
            continue
        for s in (-1, 1):
            g.block("Porcelain", u, s * (W - 0.238), -0.107, 0.356, 0.389, h - 0.061)
            g.block("Limestone", u, s * (W - 0.238), -0.122, 0.409, 0.454, 0.691)
            g.block("Porcelain", u, s * (W - 0.238), 0.569, 0.458, 0.474, 0.093)
            g.block("Porcelain", u, s * (W - 0.238), h - 0.55, 0.509, 0.535, 0.483)


def museum(m):
    # Open the exit from the stair lobby into the previous shell and keep
    # the other three storeys of the stair tower exactly on their old axis.
    m.opening(25, frame(), (-53.39, -46.384, 0.264), (-52.126, -44.37, 3.435))
    d = m.build("博物馆 · 首层展厅与校园风貌展板", frame(z=0.26))
    b = d.box
    for y in (-46.39, -44.37):
        d.block("Walnut", -52.715, y, 0, 0.225, 0.11, 2.726)
    d.block("Walnut", -52.711, -45.381, 2.652, 0.227, 2.187, 0.121)
    g = d.section(frame(-52.923, -45.391, -pi / 2))
    plaque(g, 0, -0.014, 2.902, 1.86, 0.311, "校园展厅", "#fdf8e0", "#185047")
    # Each exterior pane on this storey still had the older solid triangle
    # directly behind it. Follow the surveyed polygon, retaining the lobby.
    ring = [
        (-71.265, -32.583),
        (-77.711, -35.054),
        (-81.136, -36.838),
        (-73.117, -50.519),
        (-69.558, -49.369),
        (-60.254, -46.753),
        (-56.719, -46.813),
        (-56.718, -46.753),
        (-57.213, -46.745),
        (-57.048, -37.096),
        (-52.679, -37.171),
        (-52.843, -46.819),
        (-53.338, -46.811),
        (-53.339, -46.871),
        (-49.804, -46.931),
        (-36.379, -50.783),
        (-28.211, -36.422),
        (-34.925, -32.953),
        (-41.687, -31.378),
        (-46.643, -30.41),
        (-54.869, -30.05),
        (-59.669, -30.214),
        (-65.605, -31.125),
    ]
    m.trim(25, frame(), lambda k, x, y, z, L, H: k == 28 or (k in [43, 72] and H[2] < 4.45))
    for i, ((x, y), (X, Y)) in enumerate(zip(ring, ring[1:] + ring[:1])):
        if 6 <= i <= 12:
            continue
        length = hypot(X - x, Y - y)
        f = d.section(frame(x, y, atan2(Y - y, X - x)))
        n = 0 if length < 4 else max(1, round(length / 5.421))
        for j in range(max(1, n)):
            L = length / max(n, 1)
            l = j * L
            r = l + L
            c = (l + r) / 2
            w = min(2.117, L * 0.483) if n else 0.0
            for u, v in ((l - 0.024, c - w / 2), (c + w / 2, r + 0.024)):
                f.box("GreyTile", u, -0.094, 0, v, 0.094, 4.229)
            f.box("Limestone", l, -0.098, 0.011, r, 0.14, 0.158)
            if not n:
                continue
            f.box("GreyTile", c - w / 2, -0.094, 0, c + w / 2, 0.094, 0.951)
            f.box("GreyTile", c - w / 2, -0.094, 3.239, c + w / 2, 0.094, 4.229)
            f.block("Porcelain", c, 0.0, 3.228, w + 0.189, 0.293, 0.093)
            f.block("Sill", c, 0.04, 0.897, w + 0.122, 0.328, 0.071)
            for u in [-0.5, -0.164, 0.164, 0.5]:
                f.block("GreyGasket", c + u * w, 0, 0.949, 0.057, 0.083, 2.286)
            for h in [0.945, 2.71, 3.189]:
                f.block("GreyGasket", c, 0, h, w, 0.094, 0.064)
            f.block("ClearPane", c, 0, 0.969, w - 0.031, 0.015, 2.223)
    # In the current walking tour this is an upright information stand.
    for x, y, ang, heading in [
        (-44.861, -33.766, -0.185, "校 园 风 貌"),
        (-65.874, -37.526, 0.203, "校 园 文 化"),
    ]:
        g = d.section(frame(x, y, ang))
        for s in [-1, 1]:
            g.block("Charcoal", s * 1.229, 0, 0.0, 0.244, 1.085, 0.081)
            g.post("GreyGasket", s * 1.229, 0, 0.066, 2.227, 0.049, 6)
        g.block("DeepTeal", 0, 0, 0.693, 2.654, 0.092, 1.802)
        g.block("CreamCloth", 0, -0.053, 0.732, 2.443, 0.029, 1.214)
        g.block("FlagGold", 0, -0.051, 1.992, 2.464, 0.012, 0.023)
        plaque(g, 0, -0.056, 2.08, 1.237, 0.301, heading, "#ead9b8", "#16363b")
        for j in range(3):
            u = (j - 1) * 0.787
            g.block(["Spruce", "PeachDeep", "PavilionRoof"][j], u, -0.078, 1.413, 0.693, 0.03, 0.481)
            for n in range(5):
                g.block("GreyGasket", u, -0.077, 0.858 + n * 0.113, 0.635 if n else 0.444, 0.024, 0.018)
    for c in (-68.707, -58.63, -47.882, -37.714):
        lights(d, c - 3.69, c + 3.69, -42.979, -34.119, 4.006, 2, 2)
    # Cap the arc directly over the display room so an upward view never
    # looks through the slab into the second-storey brick cladding.
    from shapely import Polygon, constrained_delaunay_triangles

    shell = Polygon(ring).buffer(-0.017)
    for piece in constrained_delaunay_triangles(shell).geoms:
        tri = list(piece.exterior.coords)[:3]
        if piece.exterior.is_ccw:
            tri.reverse()
        d.face("Chalk", [(x, y, 3.994) for x, y in tri])
    d.end()
    d = m.build("博物馆 · 红格栅与跨路雨廊")
    for i in range(18):
        u = -81.193 + i * 0.319
        v = -36.38 + i * 0.166
        d.block("CanopyRed", u, v, 0.111, 0.127, 0.43, 3.329)
    walkway(d, -81.512, -36.053, -74.72, -48.123)
    walkway(d, -81.743, -36.089, -68.651, -29.954)
    walkway(d, -68.651, -29.954, -56.813, -25.175)
    walkway(d, -56.813, -25.175, -54.763, -11.693)
    walkway(d, -74.101, -21.984, -54.606, -21.984, 0.079, 4.016, 2.48, False)
    walkway(d, -76.852, -21.976, -74.09, -21.976, 0.079, 4.016, 2.482)
    walkway(d, -54.056, 30.534, -51.989, 41.86, 0.077, 4.164, 3.551)
    for x, y in [(-82.544, -35.44), (-69.944, -21.987), (-58.731, -13.74), (-58.821, 27.744)]:
        streetlamp(d, x, y)
    d.end()


def gezhi_portal(m):
    # Measured in the source coordinate frame. The upper tread finishes at
    # -230.08 but the arch paving starts at -229.81. Bridge the 27 cm slot
    # and step down from the north end to the 7 cm high campus footpath.
    d = m.build("格致楼 · 双塔门廊接缝和北侧踏步")
    d.box("Pave2", -99.2, -230.091, 0.061, -84.8, -229.802, 0.696)
    for i in range(3):
        y = -212.19 + 0.36 * i
        z = 0.693 - (0.693 - 0.07) * (i + 1) / 4
        d.box("StepStone", -99.2, y - 0.012, 0.045, -84.8, y + 0.36, z)
        d.box("Sill", -99.2, y + 0.308, z - 0.04, -84.8, y + 0.368, z + 0.004)
    d.end()


def build(m):
    palette(m)
    museum(m)
