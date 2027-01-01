"""South teaching courts. Build in the measured frame of each wing.
Room centres, door offsets, stair landings and gallery intersections have
separate survey origins. A landing-only fifth floor is not a teaching floor.
"""

from building import *
from joinery import *

P = json.loads(Path(__file__).with_name("plan.json").read_text("utf8"))
S = {int(k): v for k, v in P["south"].items()}
pitch = 3.75
H = pitch - 0.226


def floors(n):
    return [pitch * i for i in range(n)]


def core(a):
    return at_core(a, 0.32)


def measure(k):
    v = S[k]
    shafts = [p for p in v["stairs"] if not p.get("avenue")]
    f = core(shafts[0])
    D = shafts[0]["back"]
    boxes = [(f.local(p["x"], p["y"])[0], 2.31) for p in shafts]
    wash = f.local(v["wash"]["x"], v["wash"]["y"])[0]
    boxes.append((wash, 3.71))
    for p in v["rooms"]:
        boxes.append((f.local(p["x"], p["y"])[0], p["width"] / 2))
    if k in (62, 64):
        boxes.append((28.87 if k == 62 else -28.87, 2.29))
    if "rest" in v:
        r = v["rest"]
        boxes.append((f.local(r["x"], r["y"])[0], 1.045 if r.get("eastRoom") else 2.312))
    return f, shafts, wash, D, min(a - b for a, b in boxes), max(a + b for a, b in boxes)


def controls(d, x, y, H):
    d.block("DeepTeal", x, y, 2.947, 0.674, 0.073, 0.249)
    for i in range(3):
        d.block("SignPaper", x + (i - 1) * 0.126, y + 0.041, 2.998, 0.051, 0.012, 0.114)
    d.block("SignRed", x - 0.829, y, 1.019, 0.204, 0.108, 0.394)
    d.block("SignPaper", x - 0.829, y + 0.064, 1.081, 0.124, 0.02, 0.246)


def corridor_cupboards(d, x, N=6):
    w = 0.378
    d.block("PanelTeal", x, 0.405, 0.057, w * N + 0.055, 0.454, 0.946)
    for row in range(2):
        for i in range(N):
            u = x + (i - (N - 1) * 0.5) * w
            z = 0.097 + row * 0.447
            d.block("BlueLocker", u, 0.641, z, w - 0.022, 0.038, 0.426)
            d.block("Key", u + 0.126, 0.674, z + 0.184, 0.04, 0.027, 0.092)
            d.block("SignPaper", u, 0.664, z + 0.335, 0.128, 0.021, 0.04)
    d.block("Porcelain", x, 0.416, 1.003, w * N + 0.103, 0.542, 0.054)


def class_side(d, W, D, left=True, open_side=False):
    x = -W * 0.5
    if not left:
        x = -x
    if not open_side:
        d.wall("Chalk", x, -D + 0.111, x, -0.001, 0, H, 0.17)
        d.wall("Dado", x, -D + 0.114, x, -0.012, 0.02, 1.062, 0.187)
        d.wall("Skirting", x, -D + 0.11, x, -0.018, 0, 0.121, 0.205)
    else:
        for y, Y in [(-D, -8.1), (-6.645, -0.038)]:
            d.wall("Chalk", x, y, x, Y, 0, H, 0.16)
        d.wall("Chalk", x, -8.13, x, -6.598, 2.38, H, 0.161)


def rooms(m, k, o):
    data = S[k]
    t = data["rooms"]
    for ix, r in enumerate(t):
        W = r["width"]
        D = r["depth"]
        cx, cy, _ = o.local(r["x"], r["y"])
        x, y, _ = o.local(*r["entry"])
        origin = o.turn(cx, cy + D * 0.5)
        normal = next((a for a in r["levels"] if a[1] == "classroom"), None)
        if not normal:
            continue
        unit = W * 0.5 - 1.013
        side = 1 if x > cx else -1
        levels = [(q - 1) * pitch for q, _, seats in r["levels"] if seats]
        d = m.build(data["wing"] + " · 第" + str(ix + 1) + "开间", origin, data["map"])
        facade(d, -W / 2, W / 2, -D, H, (), True, -1, "Peach")
        facade(d, -W / 2, W / 2, 0, H, [(-unit, 1.386), (unit, 1.386)], True, 1, "Porcelain")
        controls(d, unit * side, 0.157, H)
        corridor_cupboards(d, 0, 7)
        for left in [True, False]:
            # Shared cabin walls are emitted once.
            if left or not any(abs(o.local(t2["x"], t2["y"])[0] - cx - W) < 0.1 for t2 in t):
                class_side(d, W, D, left)
        d.end(levels)
        for floor, kind, n in r["levels"]:
            if n == 0:
                continue
            p = origin.turn(0, -D * 0.5, z=(floor - 1) * pitch)

            def add(mid, a, b=0, angle=0, scale=None):
                m.reuse(
                    mid,
                    data["wing"] + f" · {floor}F · {ix+1}室 · " + m.primitives[mid]["name"],
                    p.turn(a, b, angle),
                    scale,
                )

            add(97, 0.07)
            if kind != "office":
                ang = pi if side > 0 else 0
                add(99, unit * side, 0, ang)
                for j, X in enumerate([-1.341, 0.83, 2.258]):
                    add(100 + (j % 2), -X * side, 0, ang)
    if k == 64:
        special(m, o, data)


def restroom(d, centre, D):
    q = d.section(frame(centre, 0))
    # Front wash bay with side entrances and an open double basin.
    for s in [-1, 1]:
        q.wall("Porcelain", s * 3.648, -D, s * 3.648, 0, 0, H, 0.191)
        q.wall("WashTile", s * 0.10, -0.024, s * 2.151, -0.024, 0, H, 0.193)
        q.wall("Chalk", s * 2.12, 0, s * 3.698, 0, 2.608, H, 0.19)
        q.block("Marine" if s > 0 else "Rose", s * 2.89, 0.113, 2.689, 0.474, 0.039, 0.405)
        q.wall("WashTile", s * 1.392, -0.511, s * 1.392, -2.425, 0, 2.4, 0.103)
        for a in range(5):
            q.wall(
                "WashTile",
                s * 2.018,
                -D + 0.509 + a * 1.155,
                s * 3.59,
                -D + 0.509 + a * 1.155,
                0,
                2.19,
                0.085,
            )
        for a in range(4):
            q.block("Jade", s * 2.112, -D + 1.082 + a * 1.155, 0.15, 0.071, 1.049, 1.981)
            q.block("DoorEdge", s * 2.049, -D + 0.804 + a * 1.155, 1.064, 0.06, 0.073, 0.131)
    q.wall("Porcelain", 0, -D + 0.1, 0, -1.001, 0, H, 0.195)
    facade(q, -3.67, 3.67, -D, H, (), True, -1, "Peach", blind=True)
    q.box("WashTile", -1.441, -0.414, 0, 1.441, -0.126, 1.282)
    q.box("Basin", -1.485, -0.692, 0.781, 1.485, -0.085, 0.865)
    q.box("Reflect", -1.252, -0.218, 1.248, 1.252, -0.105, 2.1)
    for x in [-0.926, 0, 0.926]:
        q.post("Silver", x, -0.37, 0.866, 0.252, 0.027)
        q.pole("Silver", x, -0.37, 1.118, x, -0.563, 1.118, 0.028)
    lights(q, -3.56, 3.56, -D, -0.512, H, 2, 3)


def stairwell(m, k, c):
    # A broad platform in front of a recessed flight and an intermediate turn.
    v = S[k]
    o = core(c)
    count = c["n"]
    back = c["back"]
    lip = c["lip"]
    s = 1 if c.get("reverseU") else -1
    d = m.build(v["wing"] + " · " + c["desc"] + " · 折返梯", o, v["map"])
    dogleg(d, pitch, 2.051, lip, c["run"], c["turn"], back, c["risers"], s)
    d.end(floors(count - 1))
    d = m.build(v["wing"] + " · " + c["desc"] + " · 梯窗", o, v["map"])
    for i in (-1, 1):
        d.wall("Porcelain", i * 2.164, -back, i * 2.164, -0.054, 0, H, 0.213)
        d.wall("Dado", i * 2.054, -back, i * 2.054, -1.076, 0.026, 1.132, 0.043)
        d.block("Porcelain", i * 2.143, 0.001, 0, 0.262, 0.308, H)
    # Windows are centred on half landings, not the finished-floor datum.
    for i in (-1, 1):
        d.block("Peach", 1.885 * i, -back, 0, 0.576, 0.245, pitch)
    d.block("RoomStrip", 0, -0.845, H - 0.114, 1.02, 0.316, 0.063)
    d.box("FloorTile", -2.291, -lip, -0.218, 2.294, 0.067, 0.004)
    d.end(floors(count))
    pane = m.build(v["wing"] + " · " + c["desc"] + " · 半层窗", o, v["map"])
    pane.block("Chalk", 0, -back, 0.818, 3.211, 0.236, 1.861)
    window(pane, -1.6, 1.6, -back, 2.671, 4.556, 4, -1)
    pane.end(floors(count - 1))
    infill = m.build(v["wing"] + " · 窗下与窗顶", o, v["map"])
    infill.block("Chalk", 0, -back, -0.159, 3.224, 0.237, 0.991)
    infill.block("Porcelain", 0, -back, (count - 1) * pitch + 0.805, 3.217, 0.234, H - 0.574)
    infill.end()
    numbering = m.build(v["wing"] + " · 楼层牌", o, v["map"])
    for h in range(count):
        label = numbering.section(frame(0, 0.21, pi, pitch * h))
        label.block("DeepTeal", -1.724, -0.066, 2.47, 0.489, 0.043, 0.741)
        plaque(label, -1.724, -0.097, 2.524, 0.385, 0.638, str(h + 1), "#ffffff", "#15565d")
    numbering.end()


def wing(m, k):
    o, shafts, wash, D, l, r = measure(k)
    v = S[k]
    levels = shafts[0]["n"]
    ends = sorted([o.local(t["x"], t["y"])[0] for t in shafts])
    name = v["wing"]
    d = m.build(name + " · 楼板、走廊", o, v["map"])
    d.box("FloorTile", l, 0, -0.223, r, 2.916, 0.003)
    d.box("Eaves", l, 2.849, -0.228, r, 3.03, -0.007)
    x = l
    for a in ends + [r + 2.118]:
        d.box("FloorTile", x, -D, -0.224, a - 2.118, 0, 0)
        d.box("Eaves", x, -D - 0.269, -0.214, a - 2.118, -D + 0.044, -0.002)
        x = a + 2.118
    d.end(floors(levels))
    d = m.build(name + " · 走廊梁柱", o, v["map"])
    u = round((r - l) / 4.023)
    dx = (r - l) / u
    apertures = [x for x in ends if k in [62, 64, 66, 67]]
    for j in range(u + 1):
        x = l + j * dx
        if not any(abs(x - t) < 1.116 for t in apertures) and not (k == 63 and abs(x) < 1.07):
            d.block("Porcelain", x, 2.668, 0, 0.296, 0.317, H)
        if j == u:
            continue
        d.block("Chalk", x, 1.384, H - 0.174, 0.235, 2.692, 0.174)
        d.post("Lamp", x + 0.5 * dx, 1.501, H - 0.082, 0.079, 0.155, 12)
    d.end(floors(levels))
    d = m.build(name + " · 临院栏杆", o, v["map"])
    edge = l
    holes = []
    if k in [62, 64, 66, 67]:
        holes.append((ends[-1 if k == 67 else 0] - 1.916, ends[-1 if k == 67 else 0] + 1.916))
    if k == 66:
        holes.insert(0, (ends[0] - 1.85, ends[0] + 1.85))
    if k == 63:
        holes.append((-1.85, 1.85))
    for a, b in holes + [(r, r)]:
        if a > edge:
            d.wall("Porcelain", edge, 2.751, a, 2.751, 0, 0.553, 0.167)
            d.wall("Sill", edge, 2.751, a, 2.751, 0.553, 0.596, 0.258)
            rail(d, edge, 2.754, 0.594, a, 2.754, 0.594, 0.499, 1.214, 0.034)
        edge = b
    d.end(floors(levels)[1:])
    upper = m.build(name + " · 红瓦坡屋面", o, v["map"])
    roof(upper, l, -D, r, 2.91, levels * pitch, 2.049)
    upper.end()
    finish = m.build(name + " · 洗手区与外墙", o, v["map"])
    restroom(finish, wash, D)
    for x in (l + 0.064, r - 0.064):
        finish.wall("Peach", x, -D, x, -0.012, 0, H, 0.216)
    if k in [40, 41, 65, 62, 63, 64]:
        bay = v.get("rest")
        if bay:
            cx = o.local(bay["x"], bay["y"])[0]
            w = 1.045 if bay.get("eastRoom") else 2.303
        else:
            w = 2.254
            cx = l + w if abs(l) > abs(r) else r - w
        f = finish.section(frame(cx, 0))
        if k in [40, 41, 65]:
            facade(f, -w, w, 0, H, [(0, 1.46)], False, 1, "Porcelain")
            f.wall("Porcelain", -w, -D, w, -D, 0, H, 0.211)
            f.wall("Porcelain", w - 0.113, -D + 0.107, w - 0.113, -0.104, 0, H, 0.045)
            f.block("Frame", 0.0, -D + 0.135, 2.133, 1.176, 0.062, 0.659)
            for i in range(8):
                f.block("Aluminium", 0, -D + 0.178, 2.16 + 0.077 * i, 1.126, 0.051, 0.054)
            for side in [-1, 1]:
                f.block("Skirting", side * (w - 0.152), -D * 0.5, 0.006, 0.082, D - 0.24, 0.137)
            f.block("DoorEdge", w - 0.153, -D + 2.688, 0, 0.067, 1.159, 2.466)
            f.block("Door", w - 0.195, -D + 2.688, 0, 0.064, 1.079, 2.413)
            f.block("GreyGasket", w - 0.238, -D + 2.232, 0.83, 0.045, 0.081, 0.244)
            f.block("Silver", w - 0.274, -D + 2.348, 1.021, 0.061, 0.226, 0.033)
            f.box("RoomStrip", -0.114, -D * 0.58, H - 0.13, 0.114, -D * 0.41, H - 0.043)
            f.box("GreyTile", -w + 0.1, -D + 0.11, 0, w - 0.1, -0.064, 0.021)
        else:
            f.wall("Porcelain", -w, -D, w, -D, 0, 0.622, 0.208)
            rail(f, -w, -D, 0.623, w, -D, 0.623, 0.47)
            f.post("Lamp", 0, -D * 0.5, H - 0.11, 0.073, 0.198)
    finish.end(floors(levels))
    if k == 63:
        plinth = m.build("尚德楼③ · 首层架空", o, v["map"])
        for u in range(6):
            for y in (-D + 0.275, -D * 0.5, 0):
                plinth.block("Porcelain", 2.39 + u * 8.007, y, 0, 0.464, 0.445, H)
        lights(plinth, 2.338, 42.28, -D, -0.037, H, 10, 3)
        plinth.end()
    rooms(m, k, o)
    for c in shafts:
        stairwell(m, k, c)


def special(m, o, v):
    """Shared duty desk behind the two ground-floor rooms at Shangde 1."""
    for k in (1, 2):
        r = v["rooms"][k]
        D = r["depth"]
        w = r["width"] * 0.5
        x, y, _ = o.local(r["x"], r["y"])
        X, Y, _ = o.local(*r["entry"])
        t = o.turn(x, y + D * 0.5)
        f = m.build("尚德楼① · " + ("校团委办公室" if k == 1 else "ID 机房"), t, v["map"])
        facade(f, -w, w, 0, H, [(X - x, 1.484)], True, 1, "Porcelain", -1, True)
        facade(f, -w, w, -D, H, (), True, -1, "Peach")
        class_side(f, w * 2, D, True, k == 2)
        if k == 2:
            class_side(f, w * 2, D, False)
        lights(f, -w + 0.12, w - 0.12, -D + 0.16, -0.082, H, 2, 3)

        def workstation(a, b):
            f.block("DeskMaple", a, b, 0.751, 1.436, 0.74, 0.063)
            for s in (-1, 1):
                f.block("CreamCloth", a + s * 0.593, b, 0, 0.09, 0.655, 0.755)
            f.block("Key", a, b - 0.13, 0.836, 0.427, 0.169, 0.038)
            f.post("Key", a, b - 0.142, 0.87, 0.24, 0.027)
            f.block("Key", a, b - 0.135, 1.013, 0.652, 0.089, 0.424)
            f.block("ScreenOff", a, b - 0.087, 1.036, 0.604, 0.02, 0.378)
            f.block("Spot", a - 0.133, b + 0.129, 0.822, 0.423, 0.118, 0.02)
            f.post("Key", a + 0.31, b + 0.129, 0.811, 0.034, 0.039)
            f.block("TaskFabric", a, b + 0.702, 0.42, 0.43, 0.402, 0.061)
            f.block("TaskFabric", a, b + 0.909, 0.564, 0.411, 0.071, 0.41)
            f.post("Key", a, b + 0.698, 0.013, 0.428, 0.067)

        if k == 2:
            f.wall("Chalk", -3.994, -5.194, 2.25, -5.194, 0, 3.556, 0.117)
            f.wall("Dado", -3.991, -5.121, 2.25, -5.121, 0, 1.268, 0.043)
            from lettering import glyph

            art = f.section(frame(0.008, -5.082, pi))
            for i, c in enumerate("信竞改变世界"):
                z = 2.052 + 0.03 * sin(i * 4.7)
                glyph(art, c, "Spot", (i - 2.5) * 0.421, -0.009, z, 0.407, 0.435, 0.006)
            # Decorative strokes, not legible personal signatures.
            for j in range(78):
                a = (j % 13 - 6) * 0.237 + 0.113 * cos(2.43 * j)
                c = (
                    2.161
                    + (0.072 * sin(j * 9.461))
                    + (-0.42 if j < 39 else 0.44)
                    + (j // 13 % 3 - 1) * 0.149
                )
                pts = [
                    (
                        a + 0.038 * u + 0.026 * sin(j * 3 + u * 1.7),
                        c + 0.052 * cos(j * 1.933 + u * (1.7 + 0.72 * sin(j))),
                    )
                    for u in range(5)
                ]
                for (p, q), (P, Q) in zip(pts, pts[1:]):
                    art.pole(
                        "GreyLeg" if j % 3 else "GreyGasket", p, -0.014, q, P, -0.014, Q, 0.0042, 4, False
                    )
            for j in range(45):
                b = -(j % 9) * 0.278 - 1.463
                c = 1.598 + j // 9 * 0.214 + 0.03 * cos(j)
                f.block(
                    [
                        "BookA",
                        "BookB",
                        "BookD",
                        "BookE",
                        "SkyPhoto" if "SkyPhoto" in m.mat else "BookBlue",
                    ][j % 5],
                    -3.958,
                    b,
                    c,
                    0.033,
                    0.253,
                    0.177,
                )
            workstation(-1.395, -4.518)
            workstation(1.712, -4.518)
            f.block("TimberLight", 0.042, -4.504, 0.757, 1.282, 0.779, 0.057)
            for u in (-0.55, 0.63):
                f.block("DeskSteel", u, -4.504, 0.018, 0.058, 0.625, 0.747)
            f.block("GreyGasket", 0.416, -4.404, 0.824, 0.403, 0.289, 0.024)
            f.block("Charcoal", 0.416, -4.552, 0.842, 0.401, 0.023, 0.258)
            f.block("ScreenOff", 0.416, -4.537, 0.865, 0.361, 0.009, 0.211)
            f.block("DeskSteel", -0.437, -4.516, 0.818, 0.27, 0.235, 0.034)
            f.post("Key", -0.437, -4.536, 0.841, 0.164, 0.026)
            for j in range(3):
                f.pole(
                    "Charcoal",
                    0.023,
                    -4.495,
                    0.968,
                    0.023 + 0.171 * cos(j * 2.094),
                    -4.495 + 0.171 * sin(j * 2.094),
                    0.814,
                    0.014,
                    6,
                )
            f.post("Key", 0.023, -4.495, 0.963, 0.25, 0.028)
            f.block("Charcoal", 0.028, -4.532, 1.181, 0.239, 0.127, 0.135)
            f.pole("Spot", 0.049, -4.487, 1.231, 0.049, -4.32, 1.231, 0.061)
            for i in (-2.045, 1.169, 3.018):
                workstation(i, -9.04)
        else:
            # A glazed interior partition has a central passage into the shared duty area.
            for a, A in [(-4.0, -0.39), (0.962, 4.0)]:
                f.box("ClearPane", a, -5.205, 0.05, A, -5.18, H - 0.01)
                for i in [a, (a + A) * 0.5, A]:
                    f.block("GreyGasket", i, -5.174, 0, 0.048, 0.061, H)
                for z in [0.127, 1.114, 2.582]:
                    f.box("GreyGasket", a, -5.221, z, A, -5.155, z + 0.045)
                for j in range(5):
                    f.block(
                        "PaperWhite" if j % 2 else "CreamPaper",
                        a + 0.407 + j * 0.462,
                        -5.15,
                        1.48 + 0.14 * (j % 2),
                        0.371,
                        0.021,
                        0.506,
                    )
            for i in range(4):
                g = f.section(frame(w - 0.093, -1.421 - 0.833 * i, -pi / 2))
                g.block("DarkRed", 0, 0, 1.457, 0.688, 0.074, 1.188)
                g.block("CreamPaper", 0, -0.048, 1.521, 0.583, 0.038, 1.053)
                for j in range(8):
                    g.block("GreyReveal", 0, -0.068, 1.685 + j * 0.092, 0.48, 0.015, 0.014)
            f.block("DeskMaple", -1.511, -2.38, 0.752, 1.146, 3.072, 0.062)
            for s in (-1, 1):
                f.block("Walnut", -1.51, -2.366 + s * 1.318, 0.007, 0.93, 0.073, 0.75)
            for i in range(3):
                f.block("TaskFabric", -0.538, -1.39 - i, 0.42, 0.384, 0.377, 0.051)
                f.block("ChairBlue", -0.336, -1.39 - i, 0.65, 0.048, 0.377, 0.193)
                for s in (-1, 1):
                    for u in (-1, 1):
                        f.block(
                            "DeskSteel", -0.538 + s * 0.16, -1.39 - i + u * 0.129, 0, 0.03, 0.03, 0.456
                        )
                f.block("BookBlue", -1.358, -1.395 - i, 0.811, 0.214, 0.28, 0.037)
            f.block("Buff", -1.675, -3.186, 0.815, 0.507, 0.463, 0.282)
            f.block("TimberLight", 0.381, -8.73, 0.068, 4.273, 0.822, 0.749)
            workstation(-2.842, -8.653)
        f.end()


def central(m, k, c):
    # Stair landing on the side of the long central spine.
    t = core(c)
    v = S[k]
    d = m.build(v["wing"] + " · 室外折返梯", t, v["map"])
    dogleg(d, pitch, 2.038, 1.18, 3.39, 5.51, 6.59, 9, -1, False)
    for s in (-1, 1):
        rail(d, s * 1.991, -1.18, 0 if s < 0 else pitch, s * 1.991, -4.57, pitch / 2, 1.092, 1.059)
        rail(d, s * 1.991, -4.57, pitch / 2, s * 1.991, -6.55, pitch / 2)
    rail(d, -1.991, -6.55, pitch / 2, 1.991, -6.55, pitch / 2)
    d.end(floors(c["n"] - 1))
    f = m.build(v["wing"] + " · 中轴平台", t, v["map"])
    f.box("FloorTile", -2.15, -1.18, -0.227, 2.15, 2.85, 0)
    for s in (-1, 1):
        for y in (-6.473, -1.251):
            f.block("Porcelain", s * 2.12, y, -0.26, 0.323, 0.342, 3.762)
        rail(f, s * 2.12, -1.165, 0.005, s * 2.12, -0.214, 0.005, 1.076, 0.502)
    f.end(floors(c["n"]))
    n = m.build(v["wing"] + " · 中庭顶板", t, v["map"])
    n.box("Chalk", -2.397, -6.94, c["n"] * pitch - 0.237, 2.397, 2.973, c["n"] * pitch)
    n.end()


def court_stairs(m):
    d = m.build("胜券广场东廊 · 棕榈梯", frame(-72.093, -199.3, 0, 0.32))
    dogleg(d, pitch, 1.706, 1.29, 3.08, 5.25, 6.233, 11, 1, False)
    for s in (-1, 1):
        rail(d, s * 1.682, -1.3, 0 if s > 0 else pitch, s * 1.682, -4.37, pitch / 2, 0.979, 0.877)
        rail(d, s * 1.682, -4.37, pitch / 2, s * 1.682, -6.17, pitch / 2)
    rail(d, -1.682, -6.161, pitch / 2, 1.682, -6.161, pitch / 2)
    d.end(floors(3))
    d = m.build("胜券广场东廊 · 棕榈梯平台", frame(-72.093, -199.3, 0, 0.32))
    d.box("FloorTile", -3.98, -1.29, -0.221, 1.777, 1.368, 0.006)
    d.wall("Porcelain", 1.672, 1.307, 1.672, -1.25, 0.0, 0.61, 0.157)
    rail(d, 1.671, 1.277, 0.606, 1.671, -1.274, 0.606, 0.477)
    d.end(floors(4))
