"""Internal return stairs and three rotated upper canopies.
The basement and bed modules stay on the original measured axes.
"""

from building import *
from joinery import *
from south import P


def rounded(m, t, name):
    o = at_core(t, t["z"])
    W = 1.866
    lip = t["lip"]
    L = lip + t["run"]
    H = t["step"] * 0.5
    d = m.build(name + " · 内院回转梯", o)
    # A semicircular half landing. Deck, handrail and vertical balusters follow
    # the same curve. Its inner end is a clear crossing between the two flights.
    count = 24
    for i in range(count):
        a = pi * i / count
        b = pi * (i + 1) / count
        x, y = W * cos(a), -L - W * sin(a)
        X, Y = W * cos(b), -L - W * sin(b)
        d.face("Terrazzo", [(0, -L, H), (X, Y, H), (x, y, H)])
        d.face("CoolWhite", [(0, -L, H - 0.199), (x, y, H - 0.199), (X, Y, H - 0.199)])
        d.face("Peach", [(x, y, H), (X, Y, H), (X, Y, H - 0.196), (x, y, H - 0.196)])
        for h in (H + 1.056, H + 0.793):
            d.pole("Silver", x, y, h, X, Y, h, 0.031, 6)
        if i % 2 == 0:
            d.post("Silver", x, y, H + 0.083, 0.974, 0.023, 6)
        d.wall("Porcelain", x, y, X, Y, H - 0.02, H + 0.511, 0.131)
    for s in (-1, 1):
        for i in range(t["risers"]):
            a = i / t["risers"]
            b = (i + 1) / t["risers"]
            y = -lip - a * t["run"]
            Y = -lip - b * t["run"]
            h = H * b if s < 0 else t["step"] - a * H
            d.box("Terrazzo", 0.037 * s, y, h - 0.289, W * s, Y, h)
            v = y if s < 0 else Y
            d.box("Nosing", 0.042 * s, v - 0.026, h - 0.012, (W - 0.026) * s, v + 0.022, h + 0.006)
        for x in (s * (W - 0.062), s * 0.108):
            rail(d, x, -lip, 0 if s < 0 else t["step"], x, -L, H, 0.994, 0.918, 0.033)
    d.end([i * t["step"] for i in range(4)])
    f = m.build(name + " · 回转梯入口", o)
    f.box("FloorTile", -W, -lip, -0.211, W, 0.996, 0.005)
    for s in (-1, 1):
        f.block("Porcelain", s * W, -lip, -0.214, 0.214, 0.209, t["step"])
    f.end([i * t["step"] for i in range(5)])


def canopy(m, t, name):
    o = at_core(t, t["z"] + t["start"] * t["step"])
    d = m.build(name + " · 三楼平台梯", o)
    dogleg(d, t["step"], 2.016, t["lip"], t["run"], t["turn"], t["back"], 10, -1, False)
    for s in (-1, 1):
        a = s * 1.982
        rail(d, a, -1.18, t["step"] if s > 0 else 0, a, -4.57, t["step"] / 2, 1.076, 0.829)
        rail(d, a, -4.57, t["step"] / 2, a, -6.532, t["step"] / 2, 0.991, 0.786)
    rail(d, -1.982, -6.54, t["step"] / 2, 1.982, -6.54, t["step"] / 2)
    d.end([0, t["step"]])
    f = m.build(name + " · 雨棚通廊", o)
    f.box("FloorTile", -2.144, -1.18, -0.211, 2.525, 3.182, 0.006)
    f.wall("Peach", -2.067, -1.18, -2.067, 0.397, 0.012, 0.611, 0.146)
    rail(f, -2.067, -1.18, 0.603, -2.067, 0.397, 0.603, 0.477)
    for u in (-2.05, 2.051):
        for y in (-6.536, -1.251):
            f.block("Porcelain", u, y, -0.226, 0.171, 0.196, 3.27)
    f.end([0, t["step"], 2 * t["step"]])
    g = m.build(name + " · 露台顶盖", o.turn(z=t["step"] * 3 - 0.21))
    g.box("Eaves", -2.237, -6.877, 0, 2.252, 3.101, 0.151)
    g.end()


def build(m):
    # The 12/22-only fourth teaching residence occupied a later open court.
    m.remove(38)
    m.remove_near([112], frame(), lambda x, y, h: -46.046 < x < -13.82 and 81.01 < y < 94.55)
    for index, (k, mid, other, name) in enumerate(
        [(206, 34, 165, "至明楼"), (208, 36, 170, "至贤楼"), (209, 37, 175, "至诚楼")]
    ):
        upper = P["courtStairs"][index]
        t = P["courtStairs"][index + 3]
        o = at_core(t)
        for i in (mid, other):
            m.opening(i, o, (-2.287, -0.397, 0.262), (2.287, 0.517, 16.46))
            m.opening(i, o, (-2.234, -13.808, 6.404), (2.248, -6.31, 16.728))
            m.opening(i, o, (-2.006, -18.356, 6.872), (5.168, -13.738, 16.711))
            m.opening(i, at_core(upper), (-2.095, -0.35, 6.893), (2.123, 0.816, 16.626))
        # Keep the 2F bedroom ceiling at 3F but remove the old rooftop
        # ventilator and the superimposed rail at the new staircase position.
        for i in (other + 4,):
            m.opening(i, o, (-2.411, -18.384, 6.892), (5.164, -13.811, 8.264))
        rounded(m, t, name)
        canopy(m, upper, name)
