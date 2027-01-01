"""Dream Theater. Stage and audience floor use independent elevations.
The two foyers are connected through the actual aisles, not a vertical jump.
"""

from building import *
from joinery import *

lower = 0.62
rise = (17.46 - lower) / 3
rear = 2.898
top = 7.343
center = 26.7
stage = lower + 1.08


def theater_row(m):
    # One reusable, upholstered row. Leave the four aisle axes at 12.69,
    # 20.12, 33.28 and 40.77 clear for the full length, on both levels.
    d = m.build("梦想剧场 · 池座与楼座")
    for p, n in ((16.41, 10), (26.7, 18), (36.99, 10)):
        dx = 0.621
        for j in range(n):
            x = p + (j - (n - 1) * 0.5) * dx
            d.block("Charcoal", x, 0, 0.023, 0.249, 0.327, 0.051)
            d.block("Key", x, 0, 0.083, 0.119, 0.173, 0.331)
            d.block("Garnet", x, 0, 0.202, 0.47, 0.359, 0.231)
            d.block("HallSeat", x, -0.017, 0.399, dx - 0.081, 0.487, 0.088)
            d.block("TheaterBack", x, 0.261, 0.369, dx - 0.049, 0.173, 0.523)
            d.block("HallSeat", x, 0.174, 0.521, dx - 0.132, 0.045, 0.383)
            for s in [-1, 1]:
                d.pole(
                    "TheaterBack",
                    x + s * (dx * 0.5 - 0.084),
                    0.211,
                    0.907,
                    x + s * (dx * 0.5 - 0.084),
                    0.34,
                    0.907,
                    0.064,
                    6,
                )
            d.block("TheaterBack", x, 0.268, 0.862, dx - 0.157, 0.166, 0.109)
            d.block("BrassHandle", x, 0.362, 0.733, 0.162, 0.021, 0.066)
            for s in ([-1, 1] if j == 0 else [1]):
                a = x + s * 0.5 * dx
                d.block("TheaterBack", a, 0, 0.078, 0.043, 0.249, 0.522)
                d.block("Walnut", a, -0.012, 0.589, 0.093, 0.51, 0.063)
    return d


def tiers(m):
    row = theater_row(m)
    levels = []
    for upper, y0, dy, base, high, n in (
        (False, -25.14, 1.14, lower, rear, 17),
        (True, -13.45, 1.36, lower + rise, top, 6),
    ):
        d = m.build("梦想剧场 · " + ("二层楼座" if upper else "一层池座"))
        for i in range(n):
            y = y0 + i * dy
            z = base + (high - base) * (i + 1) / n
            d.box("NightBlue", 11.994, y, z - 0.274, 41.382, y + dy + 0.004, z)
            levels.append(frame(0, y + 0.56 * dy, z=z))
            for u in (12.69, 20.12, 33.28, 40.77):
                d.block("AisleLamp", u, y + 0.028, z, 0.833, 0.034, 0.008)
        if upper:
            # A dropped ceiling beneath the balcony clears the upper stalls.
            apron = y0 - 2.386
            d.box("NightBlue", 11.692, apron, 5.948, 41.763, y0 + 0.014, 6.28)
            d.box("CoolWhite", 11.6, apron - 0.072, 5.746, 41.71, -0.061, 5.961)
            d.box("Porcelain", 11.672, apron - 0.08, 5.929, 41.728, apron + 0.101, base + 0.2)
            d.block("WarmWhite", 26.7, apron - 0.131, base + 0.146, 30.28, 0.322, 0.131)
            for i in range(24):
                d.post("Charcoal", 12.111 + i * 1.274, apron - 0.163, 6.03, 0.11, 0.058, 6)
            rail(
                d,
                11.674,
                apron + 0.012,
                base + 0.212,
                41.727,
                apron + 0.012,
                base + 0.212,
                0.925,
                1.46,
                0.039,
            )
            rail(d, 11.804, apron, base + 0.208, 11.804, -4.9, top, 0.925)
            rail(d, 41.581, apron, base + 0.208, 41.581, -4.9, top, 0.925)
            for i in range(13):
                for j in range(4):
                    downlight(d, 12.786 + i * 2.314, -12.924 + j * 3.425, 5.721)
        d.end()
    row.end(levels)


def downlight(d, x, y, z):
    d.post("Charcoal", x, y, z - 0.041, 0.065, 0.109, 7)
    d.post("RoomStrip", x, y, z - 0.049, 0.014, 0.083, 7)


def chamber(m):
    d = m.build("梦想剧场 · 声学饰墙、楼座侧通道与吊顶")
    b = d.box
    b("NightBlue", 11.44, -31.811, 0.406, 41.893, -25.14, lower)
    b("NightBlue", 11.42, -5.774, rear - 0.225, 41.797, -1.61, rear)
    b("NightBlue", 11.72, -5.3, top - 0.252, 41.7, -1.582, top)
    b("NightBlue", 11.429, -24.924, lower - 0.22, 12.138, -5.572, lower)
    b("NightBlue", 41.22, -25.158, lower - 0.22, 41.903, -5.572, lower)
    # Full-height acoustic walls with doors at the front and back.
    for s in (-1, 1):
        x = center + s * 15.148
        for y, Y, z, h in [
            (-45.703, -29.45, 0.035, 16.923),
            (-29.448, -27.249, 3.321, 16.92),
            (-27.24, -4.346, 0.035, 16.92),
            (-4.352, -2.44, 5.451, 16.92),
            (-2.433, -1.601, 0.035, 16.92),
        ]:
            if s == -1 and y == -27.24:
                d.wall("OakPanel", x, y, x, -6.211, z, h, 0.261)
                d.wall("OakPanel", x, -6.211, x, -4.344, 5.449, h, 0.261)
                d.wall("OakPanel", x, -6.211, x, -4.344, z, 2.893, 0.261)
            else:
                d.wall("OakPanel", x, y, x, Y, z, h, 0.261)
        for i in range(11):
            y = -30.76 + i * 2.733
            u = x - 0.169 * s
            if -29.5 < y < -27.22 or -4.54 < y < -2.357 or (s < 0 and -6.5 < y < -4):
                continue
            d.block("BeechPanel", u, y, 0.625, 0.169, 0.149, 15.765)
            if i % 2 == 0:
                d.block("Sconce", u - 0.07 * s, y, 4.455, 0.179, 0.146, 0.358)
                if i < 9:
                    d.block("Key", u - 0.19 * s, y, 9.507, 0.349, 0.586, 0.791)
        for y in (-28.37, -3.495):
            # The near door opens from the side lobby, the opposite is closed.
            z = lower if y < -10 else rear
            g = d.section(frame(x - 0.178 * s, y, -s * pi / 2, z))
            if s < 0 and y > -10:
                continue
            if s > 0:
                g.block("TheaterBack", 0, 0.181, 0, 2.262, 0.134, 2.668)
            for a in (-1, 1):
                g.block("Walnut", a * 1.09, 0.047, 0, 0.092, 0.229, 2.723)
            plaque(g, 0, -0.079, 2.824, 0.952, 0.222, "安全出口", "#e4f9e3", "#177964")
        d.block("Walnut", x - 0.228 * s, -30.43, lower, 0.034, 2.488, 0.817)
    for z, Z in ((rear, 5.74), (top, 16.9)):
        for l, r in [(12.019 if z == rear else 11.399, 19.248), (20.995, 32.406), (34.15, 41.923)]:
            d.wall("OakPanel", l, -1.614, r, -1.614, z - 0.269, Z, 0.319)
        for u in (20.12, 33.28):
            d.block("OakPanel", u, -1.608, z + 2.327, 1.771, 0.326, Z - z - 2.327)
            plaque(d, u, -1.785, z + 2.403, 0.786, 0.196, "安全出口", "#ffffff", "#147866")
    b("OakPanel", 11.439, -1.81, 5.67, 41.836, -1.56, top - 0.056)
    for i in range(14):
        x = 12.189 + i * 2.22
        d.block("BeechPanel", x, -1.833, 7.501, 0.841, 0.151, 8.701)
    # Rear viewing window.
    b("GreyGasket", 24.318, -1.836, rear + 1.103, 29.095, -1.785, rear + 2.486)
    for i in (-1, 1):
        d.block("PaleBlue", 26.699 + i * 1.194, -1.872, rear + 1.173, 2.249, 0.044, 1.227)
    # Shallow faceted ceiling spanning the room, and banks of recessed lights.
    for j in range(8):
        y = -31.974 + 3.808 * j
        cy = 14.66 - 0.037 * j
        for k in range(14):
            x = 11.528 + k * 2.177
            X = x + 2.181
            h = lambda v: cy - 0.0043 * (v - 26.7) ** 2
            d.face("CoolWhite", [(x, y, h(x)), (x, y + 3.826, h(x)), (X, y + 3.826, h(X)), (X, y, h(X))])
            if j in [0, 1, 3, 5, 7]:
                for i in range(3):
                    downlight(d, x + 1.09, y + 0.468 + i * 0.929, h(x + 1.09) - 0.074)
    d.block("Charcoal", 26.694, -25.689, 13.612, 26.782, 1.146, 0.69)
    for i in range(24):
        x = 14.295 + i * 1.074
        d.pole("Key", x, -25.682, 13.685, x, -25.914, 13.404, 0.185)
        d.pole("RoomStrip", x, -25.914, 13.404, x, -25.943, 13.383, 0.138)
    d.end()


def platform(m):
    d = m.build("梦想剧场 · 木舞台、台口和乐池台阶")
    b = d.box
    b("OakFloor", 11.499, -45.672, 0.288, 41.905, -31.802, stage)
    for i in range(45):
        x = 11.792 + i * 0.67
        d.block("TrimWood", x, -38.786, stage, 0.017, 13.941, 0.003)
    for i in range(8):
        y = -45.587 + 1.708 * i
        d.block("TrimWood", 26.7, y, stage, 30.161, 0.013, 0.003)
    for s in (-1, 1):
        u = center + s * 10.374
        for i in range(6):
            y = -29.736 - 0.344 * i
            z = lower + 0.18 * (i + 1)
            d.block("OakFloor", u, y - 0.172, lower - 0.023, 2.082, 0.345, z - lower + 0.023)
            d.block("BrassHandle", u, y - 0.017, z - 0.006, 2.074, 0.041, 0.013)
        d.block("Key", center + 8.794 * s, -32.397, stage, 0.613, 0.607, 0.549)
        d.block("Key", center + 10.611 * s, -32.155, 6.443, 1.064, 1.196, 2.575)
        # The wings recede behind a pair of tall emerald legs.
        for j in range(4):
            x = center + (9.367 - 0.412 * j) * s
            y = -33.026 - j * 2.574
            for k in range(14):
                d.block(
                    "Spruce" if k % 2 else "CurtainShadow",
                    x + s * (k * 0.291),
                    y + 0.101 * (k % 2),
                    stage,
                    0.296,
                    0.343,
                    10.634,
                )
        d.block("Berry", center + 12.579 * s, -32.029, stage, 0.542, 0.564, 11.802)
        d.block("Walnut", center + 13.859 * s, -32.017, stage, 1.993, 0.212, 11.846)
    d.block("Night", 26.7, -43.583, stage, 29.959, 0.416, 13.561)
    d.block("Charcoal", 26.7, -42.71, stage + 1.175, 18.488, 0.441, 9.48)
    for i in range(94):
        d.block(
            "Berry" if i % 2 else "Garnet",
            14.984 + i * 0.252,
            -32.006 - (i % 2) * 0.09,
            10.627,
            0.257,
            0.313,
            1.653,
        )
    for s in (-1, 1):
        for i in range(9):
            d.block(
                "Berry" if i % 2 else "Garnet",
                center + s * (10.72 + i * 0.226),
                -32.277 - i % 2 * 0.108,
                stage,
                0.246,
                0.339,
                10.89,
            )
    d.block("OakFloor", 26.7, -31.961, 12.251, 29.996, 0.679, 2.755)
    d.block("BrassHandle", 26.7, -31.599, 12.411, 29.841, 0.067, 0.062)
    d.block("Key", 26.7, -37.823, 12.357, 27.812, 12.101, 0.229)
    for i in range(14):
        d.post("RoomStrip", 17.033 + i * 1.487, -35.499, 12.27, 0.096, 0.141)
    k = d.section(frame(33.669, -35.144, pi * 0.078, stage))
    for s in (-1, 1):
        k.pole("Charcoal", -0.612 * s, 0, 0, 0.612 * s, 0, 0.861, 0.048)
    k.block("Key", 0, 0, 0.802, 1.734, 0.432, 0.142)
    for i in range(45):
        u = (i - 22) * 0.036
        k.block("CoolWhite", u, 0.098, 0.944, 0.034, 0.181, 0.023)
        if i % 7 in (0, 1, 3, 4, 5):
            k.block("Key", u + 0.018, 0.054, 0.967, 0.027, 0.12, 0.033)
    f = d.section(frame(32.346, -38.683, 0, stage))
    f.pole("Berry", 0, -0.297, 0.527, 0, 0.27, 0.527, 0.521, 16)
    f.pole("Charcoal", 0, 0.264, 0.527, 0, 0.294, 0.527, 0.483, 16)
    for u, v, h in [(-0.718, -0.051, 1.027), (0.524, -0.128, 1.082), (-0.231, -0.073, 1.224)]:
        f.post("Silver", u, v, 0, h - 0.13, 0.033)
        f.post("TheaterBack", u, v, h - 0.242, 0.241, 0.219, 10)
        f.post("WarmWhite", u, v, h, 0.018, 0.226, 10)
        f.post("GreyLeg", u * 1.57, v - 0.242, 0, h + 0.571, 0.019)
        f.post("BrassHandle", u * 1.57, v - 0.242, h + 0.567, 0.039, 0.311, 12, 0.047)
    d.end()
    chair = m.build("梦想剧场 · 折椅与乐谱架")
    for s in (-1, 1):
        for t in (-1, 1):
            chair.pole("PearlGrey", s * 0.197, -0.204 * t, 0.013, s * 0.197, 0.209 * t, 0.532, 0.022, 6)
        chair.pole("GreyLeg", s * 0.194, -0.182, 0.492, s * 0.199, -0.246, 0.853, 0.023, 6)
    chair.block("GreyLeg", 0, 0, 0.459, 0.442, 0.41, 0.075)
    chair.block("GreyGasket", 0, -0.234, 0.726, 0.431, 0.038, 0.176)
    u = -0.154
    v = 0.55
    chair.end(
        [
            frame(center - 1.15 + (i - 3.5) * 1.476, -35.067 - j * 1.794, (i - 3.5) * 0.058, stage)
            for j in range(3)
            for i in range(8)
        ]
    )
    chair = m.build("梦想剧场 · 谱架")
    chair.post("Charcoal", u, v, 0.068, 0.827, 0.019)
    for j in range(3):
        chair.pole(
            "Charcoal",
            u,
            v,
            0.241,
            u + 0.231 * cos(j * 2 * pi / 3),
            v + 0.231 * sin(j * 2 * pi / 3),
            0.012,
            0.016,
            5,
        )
    chair.block("Key", u, v, 0.767, 0.462, 0.056, 0.358)
    for i in range(5):
        chair.block("GreyGasket", u + 0.071 * (i - 2), v + 0.032, 0.854, 0.049, 0.009, 0.039)
    chair.end(
        [
            frame(center - 1.15 + (i - 1.5) * 2.956, -35.067 - j * 1.794, (i - 1.5) * 0.074, stage)
            for j in range(2)
            for i in range(4)
        ]
    )


def entrance(m):
    # West apron and side lobby. A straight aisle connects each landing of
    # the roof staircase to the side of the small foyer.
    o = frame(2.76, -14.62, pi / 2, lower)
    d = m.build("梦想剧场 · 孔雀园侧登楼梯", o)
    dogleg(d, rise, 2.063, 1.18, 4.96, 7.08, 8.16, 16)
    for u in (-2.112, 2.112):
        d.block("CoolWhite", u, -4.664, 0, 0.151, 7.224, rise)
        d.block("Jade", u, -1.145, 0, 0.237, 0.363, rise)
    d.block("Chalk", 0, -8.168, 0, 4.423, 0.163, rise)
    d.block("RoomStrip", 0, -7.268, rise * 0.5 - 0.264, 0.974, 0.36, 0.072)
    for h in (0.388, 0.677, 0.992):
        d.pole("Silver", -2.052, -8.016, rise / 2 + h, 2.05, -8.016, rise / 2 + h, 0.038)
    d.block("Jade", 0, 0.163, rise - 0.456, 4.499, 0.237, 0.447)
    d.end([rise * i for i in range(3)])
    d = m.build("梦想剧场 · 西厅与楼梯平台", frame(z=lower))
    b = d.box
    b("FloorTile", 0.03, -31.715, -0.212, 11.64, -16.817, 0)
    b("FloorTile", 0.03, -16.817, -0.212, 3.94, -12.473, 0)
    b("FloorTile", 0, -12.475, -0.222, 11.69, -11.904, 0)
    b("GreyTile", 0, -31.873, 0, 11.563, -31.581, rise)
    b("CoolWhite", 0.012, -12.456, 0, 11.598, -12.108, rise)
    b("CoolWhite", 0.151, -31.667, rise - 0.237, 11.481, -16.864, rise - 0.216)
    b("OakPanel", 4.709, -24.925, 0, 5.056, -16.838, rise)
    b("OakPanel", 4.709, -31.65, 0, 5.056, -28.894, rise)
    b("OakPanel", 4.709, -28.903, 2.969, 5.056, -24.889, rise)
    b("Chalk", 5.081, -16.998, 0, 11.561, -16.852, rise)
    b("Carpet", 0.036, -28.411, 0, 7.591, -25.364, 0.013)
    b("Carpet", 7.58, -29.371, 0, 12.367, -27.111, 0.014)
    lights(d, 0.35, 11.28, -31.621, -16.992, rise - 0.249, 4, 6, True)
    f = d.section(frame(11.37, -28.369, -pi / 2))
    for i in [-1, 1]:
        f.block("Walnut", i * 1.028, -0.208, 0, 0.107, 0.388, 2.674)
        f.block("BenchBack", i * 0.942, -0.512, 0, 0.107, 1.054, 2.531)
        f.block("PaleBlue", i * 0.882, -0.464, 0.83, 0.021, 0.311, 1.211)
    plaque(f, 0, -0.184, 2.678, 1.114, 0.331, "观 众 厅", "#f9eddd", "#225c56")
    for x in (2.632, 6.86):
        for y in (-29.836, -23.575):
            planter(d, x, y, 0.017, 0.929)
    for y in (-22.982, -18.164):
        d.block("TimberLight", 3.968, y, 0.234, 0.611, 2.284, 0.214)
    for l, r in [(-31.677, -29.756), (-24.066, -12.407)]:
        f = d.section(frame(0, r, -pi / 2))
        facade(f, 0, r - l, 0, rise - 0.227, (), True, -1, "Porcelain")
    f = d.section(frame(0, -26.91, -pi / 2))
    portico(f, 0, 0, 0.012, 5.729, 4.804, 2.66)
    for j in range(4):
        f.box("StepStone", -4.345, -0.776 - j * 0.428, -0.597, 4.345, 0.093, -0.144 * j)
    f.box("Porcelain", -4.76, -3.141, 4.719, 5.946, 0.144, 5.051)
    for s in (-1, 1):
        planter(f, s * 3.441, -0.355, 0.028, 0.981)
    plaque(f, 4.363, -0.261, 2.132, 2.159, 1.075, "梦想剧场", "#3f251e", "#c9a572")
    d.end()
    d = m.build("梦想剧场 · 侧楼上层", frame(z=lower + rise))
    b = d.box
    b("FloorTile", 0.03, -31.662, -0.235, 11.616, -16.818, 0)
    b("FloorTile", 0.03, -16.818, -0.219, 3.94, -12.453, 0)
    b("FloorTile", 0, -12.472, -0.208, 11.547, -11.89, 0)
    b("Chalk", 4.697, -18.72, 0, 5.007, -16.779, rise)
    b("Chalk", 4.697, -24.184, 0, 5.007, -20.484, rise)
    b("Chalk", 4.697, -31.712, 0, 5.007, -26.261, rise)
    b("CoolWhite", 0.01, -31.715, 0, 11.627, -31.497, rise)
    b("Chalk", 7.91, -17.399, 0.001, 10.12, -17.087, 1.027)
    b("Chalk", 11.152, -31.531, 0.003, 11.508, -16.83, rise)
    facade(d.section(frame(0, -12.39, -pi / 2)), 0, 19.253, 0, rise, (), True, -1, "PeachDeep")
    lights(d, 0.36, 10.566, -31.535, -17.06, rise - 0.272, 3, 4)
    d.end([0, rise])
    d = m.build("梦想剧场 · 二楼楼座连接廊", frame(z=lower + rise))
    b = d.box
    b("FloorTile", 0, -12.48, -0.196, 11.679, -4.193, 0)
    b("Chalk", 10.998, -12.45, 0, 11.563, -4.28, rise)
    b("Chalk", 0, -12.41, 0, 0.173, -4.34, rise)
    b("Porcelain", 0, -4.421, 0.002, 8.964, -4.235, rise)
    for i in range(6):
        y = -7.896 + i * 0.403
        z = (top - lower - rise) * (i + 1) / 6
        d.block("Terrazzo", 9.618, y, -0.06, 2.691, 0.41, z + 0.06)
        d.block("Nosing", 9.617, y - 0.189, z - 0.01, 2.676, 0.041, 0.015)
    b("FloorTile", 8.263, -5.705, top - lower - rise - 0.223, 11.433, 0.715, top - lower - rise)
    b("CoolWhite", 0.01, -12.412, rise - 0.227, 11.606, -4.202, rise - 0.018)
    d.end()


def rear_lobby(m):
    d = m.build("梦想剧场 · 后厅与折返梯")
    b = d.box
    for h in (rear, top):
        b("FloorTile", 10.159, -1.688, h - 0.263, 36.918, 6.23, h)
        b("FloorTile", 10.204, -5.92, h - 0.236, 11.415, -1.653, h)
        for x in (14.703, 22.198, 28.982, 35.18):
            d.block("Porcelain", x, 5.825, h, 0.441, 0.443, 4.438)
        for x in (16.8, 31.96):
            d.block("Walnut", x, 4.749, h + 0.242, 2.529, 0.524, 0.264)
            planter(d, x - 1.829, 4.529, h, 0.994)
        lights(d, 11.04, 35.65, -1.311, 5.83, top - 0.276 if h == rear else 11.307, 8, 2)
    # Enclosed link between the stalls and the rear foyer. The open door
    # rests on the east jamb and leaves a clear path at the end of the stairs.
    b("Chalk", 10.036, -6.202, rear - 0.12, 10.294, -1.678, top - 0.15)
    b("Chalk", 12.025, -4.439, rear - 0.026, 12.236, -1.696, top - 0.147)
    b("Chalk", 12.005, -6.159, rear + 2.327, 12.281, -4.274, top - 0.128)
    b("Walnut", 12.007, -4.478, rear, 12.337, -4.363, rear + 2.327)
    b("Walnut", 10.264, -4.496, rear + 2.245, 12.326, -4.346, rear + 2.378)
    b("Walnut", 11.922, -4.506, rear + 0.022, 12.031, -3.616, rear + 2.238)
    b("Silver", 11.867, -3.826, rear + 0.918, 11.946, -3.624, rear + 0.969)
    b("SignPaper", 11.915, -4.292, rear + 1.216, 11.934, -3.824, rear + 1.835)
    for i in range(7):
        d.block("GreyLeg", 11.905, -4.064, rear + 1.283 + 0.061 * i, 0.013, 0.361, 0.014)
    d.model.material("ExitLED", "25b37c", light=[0.041, 0.53, 0.226])
    b("Walnut", 10.284, -4.906, rear + 2.19, 12.325, -4.48, rear + 2.372)
    b("ExitLED", 10.311, -4.912, rear + 2.131, 12.041, -4.853, rear + 2.204)
    for x in (10.049, 43.994):
        b("Chalk", x, -1.713, rear - 0.176, x + 0.274, 6.219, 12.017)
    b("Chalk", 36.597, 6.018, 0.058, 44.133, 6.264, 11.821)
    b("Porcelain", 36.611, -1.039, 11.531, 44.08, 6.253, 11.8)
    b("Chalk", 36.851, -1.746, 0.251, 43.366, 0.187, 11.837)
    b("Chalk", 43.586, 0.173, 0.006, 44.147, 6.227, 12.129)
    plaque(
        d.section(frame(26.63, -1.325, pi, 0)),
        0,
        -0.057,
        3.91,
        3.561,
        0.851,
        "梦 想 剧 场",
        "#ffe8c4",
        "#743b34",
    )
    H = top - rear
    W = 2.86
    f = d.section(frame(36.03, 3.28, pi / 2, rear))
    dogleg(f, H, W, 0.83, 4.888, 6.58, 7.57, 13, guard=False)
    for s in (-1, 1):
        rail(f, s * 2.7, -0.81, 0 if s < 0 else H, s * 2.7, -5.73, H / 2)
        rail(f, s * 2.7, -5.73, H / 2, s * 2.7, -7.335, H / 2)
    rail(f, -2.691, -7.337, H / 2, 2.697, -7.337, H / 2)
    rail(f, -0.138, -0.851, 0, -0.14, -5.676, H / 2)
    d.end()


def arch(m):
    o = frame(25.425, 6.117, pi)
    d = m.build("梦想剧场 · 一饭堂侧拱门与室外大阶梯", o)
    b = d.box
    for i in range(16):
        y = -6.591 + i * 0.377
        z = 0.16 + (rear - 0.16) * (i + 1) / 16
        b("StepStone", -5.685, y, 0.027, 5.678, y + 0.382, z)
        d.block("Sill", 0, y + 0.023, z - 0.009, 11.308, 0.054, 0.011)
    b("StepStone", -5.734, -0.569, rear - 0.315, 5.742, 0.34, rear)
    for x in (-5.445, -2.323, 0, 2.323, 5.445):
        rail(d, x, -6.545, 0.301, x, -0.722, rear, 0.933, 0.287, 0.03, "Key")
        rail(d, x, -0.711, rear, x, -0.118, rear, 0.931, 0.343, 0.032, "Key")
    for s in [-1, 1]:
        for h in (1.06, 2.108, 3.156, 4.204):
            d.block("Recess", s * 6.241, -6.76, h, 1.134, 0.04, 0.034)
    # The middle handrail divides the run but stops short of the doorway.
    b("PeachDeep", -15.21, -0.096, 0.045, -3.522, 0.307, 11.62)
    b("PeachDeep", 3.529, -0.096, 0.045, 15.21, 0.307, 11.62)
    b("PeachDeep", -3.581, -0.031, 8.662, 3.561, 0.307, 11.62)
    b("PeachDeep", -5.659, -0.051, 0, 5.663, 0.018, rear - 0.144)
    # Dark glazing above and beside the doors.
    for i in range(-5, 6):
        for j in range(5):
            if j < 2 and abs(i) in [1, 2]:
                continue
            h = rear + 1.171 * j
            d.block("GlassNight", i * 0.927, -0.049, h, 0.918, 0.096, 1.156)
            d.block("Key", i * 0.927, -0.122, h, 0.932, 0.072, 0.045)
            d.block("Key", i * 0.927 - 0.441, -0.112, h, 0.053, 0.079, 1.164)
    for s in (-1, 1):
        f = d.section(frame(1.406 * s, 0))
        for u in (-0.811, 0.813):
            f.block("Charcoal", u, -0.431, rear, 0.083, 0.914, 2.347)
            f.block("ClearPane", u, -0.352, rear + 0.112, 0.034, 0.815, 2.13)
        b("PeachDeep", s * 5.657, -6.745, 0, s * 6.898, 0, 13.184)
        b("WarmWhite", s * 5.649, -6.843, 0, s * 6.965, -5.307, 1.778)
        b("Eaves", s * 5.565, -6.966, 1.762, s * 7.037, -5.129, 1.93)
        for k in range(4):
            b("CoolWhite", s * 5.612, -6.871, 5.89 + k * 2.205, s * 6.963, -5.344, 6.024 + k * 2.205)
        d.block("Porcelain", s * 10.963, -0.232, 3.308, 8.369, 0.325, 4.953)
        for k in range(6):
            d.block("GreyReveal", s * 10.565, -0.451, 6.693 + 0.102 * k, 5.066, 0.155, 0.055)
        f = d.section(frame(10.8 * s, -0.461))
        planter(f, 0, -0.933, 0.187)
    # Build a true semicircular soffit with a pale trim and lintel.
    for i in range(36):
        a = i * pi / 36
        A = (i + 1) * pi / 36
        z = 6.04

        def p(u, r, y):
            return (r * cos(u), y, z + r * sin(u))

        for u, v, paint, y in [(5.652, 5.901, "Porcelain", -6.854), (5.9, 5.928, "GreyReveal", -6.841)]:
            d.face(paint, [p(a, u, y), p(a, v, y), p(A, v, y), p(A, u, y)])
        d.face(
            "PeachDeep",
            [
                p(a, 5.886, -6.732),
                (5.886 * cos(a), -6.732, 13.176),
                (5.886 * cos(A), -6.732, 13.176),
                p(A, 5.886, -6.732),
            ],
        )
        d.face(
            "Porcelain",
            [p(a, 5.644, -6.821), p(A, 5.644, -6.821), p(A, 5.644, -5.642), p(a, 5.644, -5.642)],
        )
    b("PeachDeep", -5.886, -6.817, 11.96, 5.886, -0.145, 13.168)
    b("Eaves", -7.176, -7.06, 13.162, 7.176, -0.085, 13.43)
    b("Porcelain", -5.736, -5.764, 9.761, 5.732, 0.124, 9.995)
    for y in (-1.412, -3.312, -5.147):
        d.block("Porcelain", 0, y, 9.459, 11.248, 0.314, 0.312)
        for x in (-3.611, 0, 3.611):
            downlight(d, x, y, 9.454)
    d.end()


def exterior(m):
    d = m.build("梦想剧场 · 舞台背墙、外窗及楼顶平台")
    b = d.box
    for p, n in [
        (frame(0.026, -31.347, -pi / 2), 14.67),
        (frame(0, -45.958), 44.03),
        (frame(43.97, -45.996, pi / 2), 46.07),
    ]:
        f = d.section(p)
        f.box("GreyTile", 0, -0.163, 0, n, 0.213, 5.881)
        f.box("PeachDeep", 0, -0.151, 5.87, n, 0.213, 11.818)
        f.box("Porcelain", 0, -0.155, 11.798, n, 0.219, 17.467)
        for z in (5.85, 11.76, 16.89):
            f.box("Eaves", -0.098, -0.332, z, n + 0.104, 0.339, z + 0.223)
        for i in range(1, int(n / 4.031)):
            u = 4.047 * i
            for z in (1.441, 7.38, 13.746):
                f.block("GlassNight", u, -0.186, z, 2.631, 0.122, 2.372)
                for j in range(4):
                    f.block("Frame", u - 0.38 * 3 + j * 0.765, -0.275, z, 0.053, 0.094, 2.369)
                f.block("Porcelain", u, -0.263, z - 0.108, 2.923, 0.31, 0.112)
                f.block("Frame", u, -0.272, z + 1.837, 2.646, 0.112, 0.062)
        for i in range(9):
            f.block("Grille", n * 0.5, -0.173, 10.181 + 0.117 * i, n * 0.471, 0.328, 0.045)
    b("Porcelain", 11.118, -0.232, 11.419, 43.988, 0.102, 17.461)
    b("PeachDeep", 11.194, -0.256, 10.622, 44.146, 6.213, 11.796)
    b("Roof", 11.02, -0.035, 11.72, 44.455, 6.42, 11.847)
    b("Chalk", 0.05, -12.373, lower + 2 * rise, 11.561, -12.044, 17.463)
    b("Porcelain", 10.965, -12.313, lower + rise, 11.612, -4.418, 17.47)
    b("Pave2", 0, -46.202, 17.23, 44.193, -16.843, 17.46)
    b("Pave2", 0, -16.841, 17.23, 3.944, 0.026, 17.46)
    b("Pave2", 3.93, -12.426, 17.23, 11.43, 0.021, 17.46)
    b("Pave2", 11.011, -16.876, 17.23, 44.173, 0.069, 17.46)
    b("Peach", -0.021, -16.75, 17.456, 0.182, -12.379, 20.809)
    b("Peach", 3.94, -16.827, 17.456, 11.003, -16.621, 20.82)
    b("Peach", 0.001, -12.485, 17.456, 11.087, -12.278, 20.822)
    b("Peach", 10.926, -16.806, 17.456, 11.169, -12.287, 20.819)
    b("Eaves", -0.298, -17.094, 20.807, 11.465, -11.97, 21.035)
    b("Roof", -0.156, -16.94, 21.029, 11.39, -12.076, 21.141)
    for x, y, X, Y in [(0, -46, 44, -46), (44, -46, 44, 0), (44, 0, 0, 0), (0, 0, 0, -46)]:
        d.wall("Porcelain", x, y, X, Y, 17.45, 18.302, 0.21)
        d.wall("Eaves", x, y, X, Y, 18.294, 18.406, 0.321)
    d.end()


def build(m):
    m.remove(31, 114, 116)
    for n, c in [
        ("Recess", "965c4b"),
        ("GlassNight", "1a2c3a"),
        ("TrimWood", "522526"),
        ("OakFloor", "783736"),
        ("OakPanel", "94593d"),
        ("BeechPanel", "a56e4d"),
        ("TheaterBack", "7e1821"),
        ("NightBlue", "263f5c"),
        ("Sconce", "ffffeb"),
        ("AisleLamp", "e8ac54"),
    ]:
        m.material(n, c, light=[0.33, 0.266, 0.11] if n in ("Sconce", "AisleLamp") else None)
    tiers(m)
    chamber(m)
    platform(m)
    entrance(m)
    rear_lobby(m)
    arch(m)
    exterior(m)
