"""Houde, second building, gymnasium-facing return. Portal locations measured
in the local frame of the gym stair, including a 45-degree teaching axis."""

from building import *
from joinery import *


def stepped_room(d):
    b = d.box
    t = d.section(frame(-3.2, 3.2, -pi / 4))
    t.wall("Chalk", -3.21, -7.25, 3.17, -7.25, 0, 3.61, 0.18)
    t.wall("Skirting", -3.18, -7.343, 3.16, -7.343, 0.01, 0.106, 0.03)
    # The first bench sits on the flat approach to the eight raised tiers.
    # In the 45° frame the two side blocks end before the final two tiers.
    assert 9 * 6 + 5 * 6 == 84
    wood_row(t, 0, -10.08, 0, 6, 0.661)
    for i in range(8):
        y = -10.596 - i * 0.974
        w = [3.08, 5.13, 5.13, 5.13, 5.13, 5.13, 4.24, 3.20][i]
        h = (i + 1) * 0.11
        t.box("Terrazzo", -w, y - 0.974, 0, w, y, h, 0.86)
        t.box("Nosing", -w, y - 0.041, h, w, y, h + 0.005)
        wood_row(t, 0, y - 0.57, h, 6, 0.661)
        if 1 <= i <= 5:
            for side in (-1, 1):
                wood_row(t, side * 3.99, y - 0.57, h, 3, 0.65)
    t.box("Terrazzo", -2.97, -18.55, 0.01, 2.97, -18.39, 0.88)
    rail(t, -2.87, -18.425, 0.88, 2.87, -18.425, 0.88, 0.84)
    # In this room there is no raised wooden dais. The desk stands in
    # front of a low wood panel on the tiled floor.
    t.block("BenchBack", 0, -7.405, 0.315, 5.64, 0.093, 0.875)
    slate(t, 0, -7.49, 1.123, 5.57, 1.536)
    t.block("BoardBlue", 2.865, -7.437, 1.311, 0.137, 0.077, 0.783)
    t.pole("ChalkDust", 0.502, -7.618, 1.461, 1.732, -7.618, 1.933, 0.009, 6)
    t.pole("ChalkDust", 1.219, -7.619, 1.46, 1.219, -7.619, 1.56, 0.008, 6)
    t.pole("ChalkDust", 1.219, -7.619, 1.56, 1.318, -7.619, 1.56, 0.008, 6)
    t.block("GreyLeg", 0.248, -8.491, 0.001, 1.15, 0.613, 0.069)
    lectern(t, 0.248, -8.491, 0.065, 1.473)
    for u in (-1.48, 1.48):
        for s in (-1, 1):
            t.post("DeskSteel", u + s * 0.68, -8.23, 3.062, 0.515, 0.013)
        t.block("Silver", u, -8.23, 3.024, 1.69, 0.154, 0.09)
        t.block("RoomStrip", u, -8.23, 2.985, 1.65, 0.133, 0.047)
    d.model.material("WarmLamp", "fffde3", light=[0.91, 0.85, 0.53])
    d.model.material("LectureCeiling", "cddcec")
    d.box("LectureCeiling", -18.641, -12.838, 3.556, -6.501, -0.113, 3.606)
    for i in range(4):
        for j in range(4):
            u, v = -17.136 + i * 3.012, -11.248 + j * 3.147
            d.block("GreyLeg", u, v, 3.473, 0.704, 0.703, 0.081)
            d.block("WarmLamp", u, v, 3.459, 0.652, 0.651, 0.018)
    # Ceiling-mounted return grille on the diagonal centreline.
    for v in (-9.681, -15.59):
        t.block("CoolWhite", 0, v, 3.476, 0.966, 0.966, 0.076)
        t.block("GreyGasket", 0, v, 3.456, 0.81, 0.81, 0.024)
        t.block("PearlGrey", 0, v, 3.44, 0.638, 0.638, 0.019)
        for j in range(-4, 5):
            t.block("GreyLeg", 0.063 * j, v, 3.432, 0.021, 0.532, 0.012)
    drapes(d, -18.735, -6.69, -12.659, 1.096, 3.22)
    drapes(d.section(frame(-18.476, -0.12, -pi / 2)), 0.08, 12.26, 0, 1.15, 3.22)
    for y in [-1.29, -11.7]:
        b("Key", -18.51, y - 0.172, 2.45, -18.21, y + 0.172, 2.88)


def lockers(d):
    d.model.material("LockerDoor", "497373")
    d.model.material("LockerSide", "365955")
    for k in range(11):
        y = -7.55 + k * 0.465
        d.block("LockerSide", -5.934, y, 0.045, 0.61, 0.464, 1.902)
        for l in range(3):
            h = 0.071 + l * 0.619
            d.block("LockerDoor", -5.609, y, h, 0.054, 0.446, 0.596)
            d.block("Charcoal", -5.574, y + 0.148, h + 0.224, 0.043, 0.035, 0.099)
            d.block("Silver", -5.554, y + 0.148, h + 0.231, 0.014, 0.021, 0.045)
            for j in range(3):
                d.block("Key", -5.574, y, h + 0.446 + j * 0.039, 0.013, 0.217, 0.015)
    lights(d, -6.24, -2.38, -12.91, -0.2, 3.61, 1, 3)


def tea(d):
    d.box("PearlGrey", -18.71, 0.108, 0.01, -13.592, 0.179, 1.651)
    d.model.material("Machine", "3a5e64")
    d.model.material("FaucetHot", "ae4a45")
    d.model.material("FaucetCold", "336889")
    d.model.material("WaterDisplay", "236fa8", light=[0.015, 0.052, 0.109])
    for x in (-17.876, -16.236, -14.596):
        d.block("Machine", x, 0.423, 0.01, 1.47, 0.546, 1.473)
        d.block("PearlGrey", x, 0.718, 0.094, 1.398, 0.08, 0.665)
        d.block("Machine", x, 0.742, 0.742, 1.315, 0.073, 0.707)
        d.block("Key", x, 0.796, 1.254, 0.309, 0.054, 0.168)
        d.block("WaterDisplay", x, 0.824, 1.274, 0.266, 0.012, 0.128)
        for g in range(3):
            d.block("PaleMint", x, 0.835, 1.293 + g * 0.036, 0.194 - 0.049 * g, 0.011, 0.008)
        for u in (-0.614, 0.614):
            d.block("PearlGrey", x + u, 0.806, 0.661, 0.139, 0.42, 0.795)
        d.block("DeskSteel", x, 0.835, 0.711, 1.45, 0.393, 0.064)
        d.block("GreyGasket", x, 0.874, 0.765, 1.13, 0.231, 0.017)
        for i in range(12):
            d.block("Silver", x - 0.522 + i * 0.094, 0.874, 0.784, 0.024, 0.224, 0.017)
        for s, v in [(1, "FaucetHot"), (-1, "FaucetCold")]:
            u = x + 0.322 * s
            d.block(v, u, 0.796, 1.264, 0.176, 0.056, 0.123)
            d.pole("Silver", u, 0.72, 1.158, u, 0.965, 1.158, 0.037)
            d.post("Silver", u, 0.969, 1.022, 0.154, 0.03)
            d.block(v, u, 0.942, 1.136, 0.126, 0.141, 0.075)
        d.block("Brushed", x, 0.554, 1.467, 1.507, 0.824, 0.065)
    lights(d, -18.9, -13.48, 0.12, 3.35, 3.61, 2, 1)


def terminal(e, levels):
    e.reuse(99, 15.036, -6.52, pi, levels=levels)
    for j, x in enumerate([7.28, 9.134, 10.985, 12.83]):
        e.reuse(102 + j % 2, x + 0.187, -6.53, pi, 0, (1.0, 1.0, 1.13), levels=levels)
    lights(e, 2.52, 15.86, -12.9, -0.16, 3.61, 4, 4)
    e.box("BoardBlue", 2.411, -10.695, 1.025, 2.473, -2.104, 2.55)
    for i in range(13):
        y = -10.3 + 0.635 * i
        e.block(
            "CreamPaper" if i % 3 else "PaperWhite", 2.481, y, 1.356 + i % 2 * 0.19, 0.016, 0.455, 0.682
        )
        for j in range(6):
            e.block(
                "GreyLeg",
                2.493,
                y,
                1.421 + i % 2 * 0.19 + j * 0.083,
                0.008,
                0.353 if j % 3 else 0.244,
                0.016,
            )
    e.pole("Key", 15.87, -2.68, 2.633, 15.75, -2.68, 2.633, 0.284, 32)
    e.pole("PaperWhite", 15.74, -2.68, 2.633, 15.731, -2.68, 2.633, 0.259, 32)
    for k in range(12):
        a = k * pi / 6
        u = -2.68 + cos(a) * 0.22
        v = 2.633 + sin(a) * 0.22
        e.block("Key", 15.725, u, v, 0.014, 0.018, 0.023)
    for u, v in [(-2.564, 2.744), (-2.721, 2.831)]:
        e.pole("Key", 15.71, -2.68, 2.633, 15.71, u, v, 0.012)


def gym_wing(m):
    c = frame(-84.32366963761746, 241.53777482168806, 3.5443836026294413, 2.47)
    m.opening(45, c, (-24, -19.2, 19.003), (-2.113, 3.37, 25))

    def replace(k, x, y, z, lo, hi):
        # Reuse the continuous concrete floor plates, but remove old partitions,
        # cabinets and shallower stair on the gym face, including its metalwork.
        h = np.mod(z + 0.002, 3.85)
        inner = (y < 1.38) & (y > -12.906) & (x > -18.724) & (x < 15.811)
        old = (y < 0.61) & (x < -2.26) & (z >= 15.402)
        stair = (np.abs(x) < 2.285) & (y < 0.16) & (y > -13.025)
        stair = stair & (z > -0.32) & (z < 19.01)
        floor = (k in (41, 54)) & (h > 3.606) & (h < 3.853) & (x.__abs__() > 2.29)
        close = (k in (54, 41)) & (lo[2] > -0.39) & (h < 0.009) & (hi[2] - lo[2] < 0.011) & (abs(x) > 2.298)
        remove = (inner | stair | old) & (z > -0.27) & (z < 19.10) & ~(floor | close)
        remove |= (k == 54) & (abs(x) < 2.315) & (y < -0.78) & (y > -12.99) & (z < 18.67)
        if k in (9, 66):
            remove = (x < -1.89) & (y < 0)
        remove |= (z > 19.005) & (x < -2.21) & (y < 1.65) & (lo[1] < -1)
        if k in (41, 54):
            remove |= (hi[2] >= 19.002) & (y < 1.68) & (x < -2.029)
        return remove

    m.trim(45, c, replace)
    m.remove_near(range(91, 104), c, lambda x, y, z: -21.6 <= x < 16.6 and -13.76 < y < 1.5)
    cap = lambda name: m.build("厚德楼② · " + name, c, 255616035)
    levels = [3.85 * k for k in range(5)]
    # The top floor ends in an open terrace rather than another lecture theatre.
    d = cap("临体育馆教室")
    facade(d, 2.247, 15.93, 0, 3.61, [(3.25, 1.45), (14.95, 1.465)], True, 1, "Chalk")
    d.wall("Chalk", 2.276, -13.01, 2.276, 0.019, 0, 3.61, 0.211)
    d.wall("Dado", 2.389, -12.91, 2.389, -0.145, 0.05, 1.01, 0.025)
    terminal(d, levels)
    d.end(levels)
    a = cap("阶梯教室、储物间与茶水间")
    a.wall("Chalk", -2.266, -13.012, -2.266, 0.098, 0, 3.61, 0.202)
    a.wall("Skirting", -2.377, -12.996, -2.377, 0.068, 0.0, 0.121, 0.026)
    for y, Y in [(-12.92, -11.555), (-10.006, -0.075)]:
        a.wall("Porcelain", -6.376, y, -6.376, Y, 0, 3.61, 0.186)
        a.wall("Skirting", -6.26, y, -6.26, Y, 0.013, 0.146, 0.046)
    a.box("Chalk", -6.469, -11.57, 2.25, -6.279, -10, 3.61)
    facade(a, -18.794, -6.384, -0.004, 3.61, [(-12, 2.064)], False, 1, "Porcelain", -1, True, narrow=True)
    facade(a, -6.384, -2.264, 0.002, 3.61, [(-4.3, 2.65)], False, 1, "Porcelain", -1, True)
    a.wall("Chalk", -13.488, 0.069, -13.488, 0.642, 0, 3.61, 0.197)
    a.wall("Chalk", -13.488, 2.392, -13.488, 3.493, 0, 3.61, 0.197)
    a.wall("Chalk", -13.488, 0.642, -13.488, 2.392, 2.31, 3.61, 0.197)
    a.wall("Chalk", -18.787, 0.07, -18.787, 3.467, 0, 3.61, 0.214)
    facade(a, -18.8, -13.493, 3.39, 3.61, (), True, 1, "Peach")
    stepped_room(a)
    lockers(a)
    tea(a)
    a.end(levels[:4])
    st = cap("体育馆侧 · 26 级折返梯")
    turn_window(m, c, 13.05, 3.85, 5, "厚德楼② · 体育馆侧", [45, 55, 61])
    dogleg(st, 3.85, 2.134, 6.144, 4.446, 11.82, 13.036, 13)
    st.end(levels[:4])
    f = cap("体育馆侧 · 梯前平台与后窗")
    f.box("FloorTile", -2.212, -6.153, -0.219, 2.203, 3.481, 0.003)
    f.box("Porcelain", -2.212, 3.272, 0.003, 2.203, 3.471, 0.651)
    f.box("Sill", -2.212, 3.218, 0.651, 2.203, 3.522, 0.714)
    rail(f, -2.181, 3.362, 0.717, 2.204, 3.362, 0.717, 0.423, 0.78, 0.037)
    f.wall("Dado", -2.143, -11.89, -2.143, -2.21, 0.004, 1.18, 0.121)
    f.wall("Dado", 2.143, -11.89, 2.143, -2.21, 0.004, 1.18, 0.121)
    lights(f, -1.68, 1.68, -5.226, -0.81, 3.61, 1, 2)
    f.end(levels)
    roof = cap("五层露台")
    roof.wall("Chalk", -2.257, -13, -2.257, 0, 15.4, 19.01, 0.224)
    roof.wall("Peach", -18.821, -12.926, -2.263, -12.926, 15.4, 16.45, 0.223)
    roof.wall("Peach", -18.821, -12.926, -18.821, 3.54, 15.4, 16.45, 0.223)
    for x, y, X, Y in [(-18.821, -12.926, -2.263, -12.926), (-18.821, -12.926, -18.821, 3.54)]:
        roof.wall("Sill", x, y, X, Y, 16.45, 16.528, 0.291)
    roof.wall("Eaves", -2.073, -13.807, -2.073, 3.415, 19.14, 19.557, 0.27)
    roof.wall("Peach", -2.1, -13.25, -2.1, 3.393, 19.007, 19.413, 0.132)
    roof.wall("Eaves", -20.68, 3.46, -2.056, 3.46, 19.12, 19.566, 0.253)
    for q in range(65):
        y = -13.72 + q * 0.264
        z = 19.56 + min(max(0, (y + 13.82) * 0.463), 2.396)
        roof.box("Roof", -2.136, y, 19.506, -2.022, y + 0.27, z)
    roof.end()


def arch_returns(m):
    for mid, x, y, lip, back, label in [
        (44, -115.15860294, 192.70261752, 2.494, 9.4, "厚德楼① · 拱门侧"),
        (44, -156.0696938, 175.27093533, 6.6645, 13.5705, "厚德楼① · 端部"),
        (45, -85.4309942, 205.717001, 2.494, 9.4, "厚德楼② · 拱门侧"),
    ]:
        c = frame(x, y, 0.40279094904, 2.47)

        def remove(k, x, y, h, lo, hi):
            inner = (
                (abs(x) < 2.034)
                & (y < -0.16)
                & (y > -(13.462 if mid == 44 else 12.08))
                & (h > -0.326)
                & (h < 18.96)
            )
            if k in [53, 54, 19, 55, 36, 42, 41, 18, 60, 8, 49, 50, 51, 52, 2, 43, 62]:
                return inner | (
                    (abs(x) < 2.17)
                    & (y < -1.2)
                    & (y > -back - 0.04)
                    & (h > -0.23)
                    & (h < 18.96)
                    & (k in [53, 55, 19, 36])
                )
            return False

        m.trim(mid, c, remove)
        osm = 255616033 if mid == 44 else 255616035
        d = m.build(label + " · 26 级折返梯", c, osm)
        dogleg(d, 3.85, 2.021, lip, 4.446, back - 1.23, back, 13)
        d.end([i * 3.85 for i in range(4)])
        if back < 11:
            # 32 cm rise from the platform. Split the exposed outside
            # edge into two treads before entering the first landing.
            tread = m.build(label + " · 外廊踏步", c, osm)
            tread.box("StepStone", -2.103, 1.071, -0.352, 2.107, 1.754, -0.157)
            tread.box("Nosing", -2.099, 1.712, -0.159, 2.104, 1.747, -0.149)
            tread.end()
        land = m.build(label + " · 梯厅", c, osm)
        land.box("FloorTile", -2.10, -lip, -0.228, 2.10, 1.231, 0.003)
        if back < 11:
            outer = 13.56 if mid == 44 else 12.13
            turn_window(m, c, back, 3.85, 5, label, [mid, 55], outer)
            facade_wall = m.build(label + " · 采光井", c, osm)
            for k in range(5):
                z = k * 3.85
                facade_wall.block(
                    "Chalk", 0, -back, 0 if k == 0 else z + 0.852, 4.168, 0.164, 2.622 if k == 0 else 1.77
                )
                for side in (-1, 1):
                    facade_wall.block("Chalk", side * 1.963, -back, z, 0.268, 0.213, 3.851)
            facade_wall.block("Chalk", 0, -back, 18.01, 4.13, 0.18, 1.104)
            facade_wall.end()
        else:
            turn_window(m, c, back, 3.85, 5, label, [mid])
        for s in (-1, 1):
            land.wall("Dado", s * 2, -back + 0.012, s * 2, -0.279, 0, 1.162, 0.078)
        land.block("RoomStrip", 0, -1.663, 3.44, 1.21, 0.258, 0.117)
        land.end([j * 3.85 for j in range(5)])
