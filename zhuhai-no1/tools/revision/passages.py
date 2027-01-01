"""Use one continuous slab per level with parapets only on exterior edges."""

from south import *
from shapely import (
    LineString,
    Point,
    Polygon,
    box as rect,
    union_all,
    get_parts,
    constrained_delaunay_triangles,
)


def hull(f, l, y, r, Y):
    return Polygon([f.xy(x, u)[:2] for x, u in ((l, y), (r, y), (r, Y), (l, Y))])


def geometry(m):
    networks = defaultdict(list)
    lobbies = []
    cut = []
    foot = []
    for i, t in enumerate(P["links"]):
        if i in (8, 9):
            continue
        for chain in t["chains"]:
            a = [t["points"][str(k)] for k in chain]
            road = LineString([p[:2] for p in a])
            for k in t["levels"]:
                width = 1.492 if i != 4 else 1.398
                networks[k].append(road.buffer(width, cap_style="square", join_style="round", quad_segs=3))
    for k in (40, 41, 65, 62, 63, 64, 66, 67):
        f, s, w, D, l, r = measure(k)
        lobbies.append(hull(f, l - 0.19, -0.524, r + 0.26, 3.01))
        foot.append(hull(f, l - 0.45, -D - 0.04, r + 0.45, 3.48))
        for sh in S[k]["stairs"]:
            if sh.get("avenue"):
                c = core(sh)
                lobbies.append(hull(c, -2.39, -2.02, 2.39, 1.89))
                cut.append(hull(c, -2.138, -6.63, 2.138, -1.175))
    for a in [(-71.875, -199.3), (-57.57, -49.92), (-34.03, -49.42), (-106, -182.98), (-116.76, -219.54)]:
        lobbies.append(Point(*a).buffer(2.234))
    lobbies += [rect(-110.069, -222.43, -74.265, -215.887), rect(-117.01, -221.96, -106.45, -217.21)]
    lobbies = union_all(lobbies)
    cut = union_all(cut)
    foot = union_all(foot)
    for j, route in networks.items():
        y = (j - 1) * pitch + 0.32
        d = m.build("教学区 · 第" + str(j) + "层通廊", frame(z=y))
        d.model.material("HallTile", "d4d0c0")
        if j == 4:
            route.append(rect(-108.459, -222.269, -75.87, -219.681))
        if j in (2, 3, 4):
            route += [
                rect(-108.741, -220.531, -100.263, -217.266),
                rect(-84.496, -219.111, -75.485, -216.45),
            ]
        slab = union_all(route).difference(cut).simplify(0.021, preserve_topology=True)
        clean = slab.buffer(0.001).buffer(-0.001).simplify(0.006)
        for tr in get_parts(constrained_delaunay_triangles(clean)):
            a = list(tr.exterior.coords)[:-1]
            if not tr.exterior.is_ccw:
                a.reverse()
            d.face("FloorTile", [(x, t, 0.008) for x, t in a])
            d.face("CoolWhite", [(x, t, -0.181) for x, t in a[::-1]])
        for boundary in get_parts(clean.boundary):
            a = list(boundary.coords)
            for (x, v), (X, V) in zip(a, a[1:]):
                if hypot(X - x, V - v) < 0.009:
                    continue
                d.wall("Eaves", x, v, X, V, -0.219, 0.012, 0.087)
        edge = clean.boundary.difference(lobbies)
        for path in get_parts(edge):
            a = list(path.coords)
            for (x, v), (X, V) in zip(a, a[1:]):
                if hypot(X - x, V - v) < 0.105:
                    continue
                d.wall("Porcelain", x, v, X, V, 0.01, 0.366, 0.148)
                rail(d, x, v, 0.366, X, V, 0.366, 0.734, 1.259, 0.031, "Silver")
        d.end()
    # Supports avoid the ground-floor doors and do not span a staircase.
    d = m.build("教学区 · 廊下柱列")
    for x, lo, hi, height in [
        (-106.64, -136.42, -63.18, 11.57),
        (-77.12, -136.08, -63.24, 11.57),
        (-75.94, -218.586, -180.1, 11.57),
        (-15.26, -68, -54.16, 4.07),
    ]:
        k = max(2, round((hi - lo) / 5.31))
        for i in range(k):
            y = lo + (hi - lo) * (i + 0.5) / k
            for v in (-1, 1):
                u = x + v * 1.257
                p = Point(u, y)
                if foot.distance(p) < 0.22 or lobbies.distance(p) < 0.81 or cut.distance(p) < 0.307:
                    continue
                d.block("Porcelain", u, y, 0.029, 0.307, 0.316, height - 0.065)
                d.block("GreyTile", u, y, 0.047, 0.438, 0.435, 0.323)
    d.end()


def towers(m):
    # Retain the outer hipped roofs and central portal. Open the new two lobbies.
    for x, side, name in [(-103, -1, "西塔"), (-81, 1, "东塔")]:
        f = frame(x, -225.15, 0, 0.32)
        m.opening(64, f, (-4.34, -4.07, -0.262), (4.343, 9.477, 14.66))
        d = m.build("格致楼 · " + name + "走廊与四层楼板", f)
        b = d.box
        b("FloorTile", -4.246, -4.151, -0.187, 4.253, 4.867, 0.006)
        b("Chalk", -4.286, -4.062, 3.458, 4.286, 4.884, 3.521)
        facade(d, -4.26, 4.26, 4.694, H, [(-0.56 * side, 1.739)], True, 1, "Porcelain")
        facade(d, -4.26, 4.26, -4.008, H, (), True, -1, "Peach")
        for sign in (-1, 1):
            p = d.section(frame(sign * 4.188, 0.282, -pi * 0.5))
            facade(p, -4.398, 4.369, 0, H, (), True, sign, "Porcelain")
        lights(d, -4.067, 4.071, -3.91, 4.375, H, 3, 3)
        d.end(floors(4))
        # Ground-level pass-through and fourth floor crosswalk.
        g = m.build("格致楼 · " + name + "檐廊", f)
        g.box("FloorTile", -5.602, 4.819, -0.224, 5.548, 9.096, 0)
        for i in [-1, 1]:
            g.block("Porcelain", i * 4.062, 8.76, 0, 0.418, 0.418, H)
        g.end(floors(4))
        for level in range(4):
            d = m.build("格致楼 · " + name + f" · {level+1}层", f.turn(z=pitch * level))
            if level == 0:
                for i in [-1, 1]:
                    for j in range(4):
                        x = (j - 1.5) * 1.078
                        z = 1.822 + i * 0.368
                        d.block("Key", x, -3.754, z, 1.061, 0.083, 0.684)
                        d.block(
                            "MonitorBlue" if (i + j) % 2 else "ScreenOff",
                            x,
                            -3.687,
                            z + 0.03,
                            0.972,
                            0.036,
                            0.592,
                        )
                        d.block("LeafLight", x + 0.405, -3.664, z + 0.052, 0.031, 0.013, 0.015)
                d.block("Formica", 0, -0.801, 0.007, 4.978, 0.867, 0.792)
                for j in [-1, 0, 1]:
                    d.block("Key", 1.614 * j, -0.884, 0.875, 1.05, 0.061, 0.516)
                    d.block("Night", 1.614 * j, -0.848, 0.904, 1.011, 0.02, 0.445)
                    d.block("TaskFabric", 1.614 * j, -0.054, 0.452, 0.546, 0.423, 0.061)
                    d.post("Key", 1.614 * j, -0.054, 0, 0.461, 0.062)
            elif (level == 3 and side < 0) or (level == 1 and side > 0):
                for j in range(7):
                    x = (j - 3) * 1.063
                    d.block("Walnut", x, -3.544, 0.027, 1.038, 0.476, 2.557)
                    for a in range(5):
                        for u in range(10):
                            d.block(
                                ["BookA", "BookB", "BookD", "BookF", "BookJade"][(j * u + a) % 5],
                                x + (u - 4.5) * 0.097,
                                -3.28,
                                0.164 + a * 0.465,
                                0.078,
                                0.201,
                                0.315 + 0.069 * sin(a + u),
                            )
                for i in (-1, 1):
                    d.reuse(98, 1.607 * i, 0.527, 0)
            elif level == 2:
                for j in [-1, 1]:
                    for a in (-1, 1):
                        d.reuse(98, j * 1.42, a * 1.49, 0)
            else:
                d.block("OakPanel", 0, 0, 0.037, 1.462, 1.372, 0.46)
                for j in [-1, 1]:
                    d.block("Walnut", j * 1.756, 0, 0, 0.746, 2.748, 0.384)
                    d.block("Upholstery", j * 1.756, 0, 0.389, 0.688, 2.715, 0.177)
                    d.block("Upholstery", j * 2.118, 0, 0.46, 0.229, 2.718, 0.503)
            d.end()


def retained(m):
    # Interior walls and lecture room positions of Gezhi 1 and 2 are unchanged.
    for k, i in [(67, 19), (69, 20)]:
        for c in S[k]["stairs"]:
            f = core(c)
            D = c["back"]
            levels = c["n"]
            m.opening(i, f, (-2.046, -D + 0.137, -0.28), (2.041, -0.134, levels * pitch - 0.251))
            d = m.build(S[k]["wing"] + " · " + c["desc"] + "折返梯", f, S[k]["map"])
            turn_window(m, f, D, pitch, levels, c["desc"], [i])
            dogleg(d, pitch, 2.028, c["lip"], c["run"], c["turn"], D - 0.081, c["risers"])
            d.end(floors(levels - 1))
            land = m.build(S[k]["wing"] + " · " + c["desc"] + "梯厅", f, S[k]["map"])
            land.box("FloorTile", -2.121, -c["lip"], -0.189, 2.133, -0.023, 0.006)
            land.end(floors(levels))
    towers(m)


def build(m):
    m.remove(*range(12, 19), 22, 23, 24, 183, 184, 185, 186)
    for i in range(97, 104):
        m.nodes[i] = [a for a in m.nodes[i] if not a["name"].startswith(("立德楼", "尚德楼", "格致楼 ③"))]
    for i in range(91, 97):
        m.remove_near([i], frame(), lambda x, y, h: -158 < x < -15 and -195 < y < -54)
    for k in [40, 41, 65, 62, 63, 64, 66]:
        wing(m, k)
        for c in S[k]["stairs"]:
            if c.get("avenue"):
                central(m, k, c)
        f, _, _, D, l, r = measure(k)
        m.remove_near(range(104, 111), f, lambda x, y, h: l - 0.89 < x < r + 0.89 and -D - 2.83 < y < 5.0)
    geometry(m)
    court_stairs(m)
    retained(m)
    # Interrupt the two legacy parapets only at the new gallery openings.
    m.opening(65, frame(), (-79.44, -177.45, 4.084), (-76.366, -174.494, 6.877))
    m.opening(19, frame(), (-41.902, -215.977, 4.081), (-39.607, -214.62, 6.982))
