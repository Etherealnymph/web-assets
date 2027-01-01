"""Raised seating in the report hall, plus two separate lecture theatres.
Public floor and camera references fix the main axes. Interior fittings are
estimated from the walking views and remain independent of the seat picker."""

from building import *
from joinery import *
from lettering import glyph, letter, cast
from lobby import stage_frame, half, rear, upper, shell, hall_frame

# Height of the gallery and every seat is relative to the 0.41 m lobby.
front = 3.206
row_pitch = 1.119
centre_pitch = 0.584
aisle = 4.23
curtain = 6.29


def seat_row(d, u, y, z, n, pitch):
    for i in range(n):
        x = u + (i - (n - 1) / 2) * pitch
        w = pitch - 0.023
        d.block("SeatBase", x, y, z, w, 0.494, 0.386)
        d.block("SeatPanel", x, y + 0.247, z + 0.033, w - 0.074, 0.016, 0.292)
        d.block("PlumSeat", x, y, z + 0.379, w, 0.501, 0.089)
        d.block("PlumBack", x, y - 0.244, z + 0.407, w, 0.141, 0.472)
        d.block("SeatCloth", x, y - 0.242, z + 0.768, w + 0.014, 0.158, 0.249)
        d.block("SeatCloth", x, y - 0.242, z + 1.016, w - 0.044, 0.115, 0.029)
        for s in (-1, 1):
            f = d.section(frame(x, y - 0.242, pi if s == 1 else 0, z + 0.881))
            f.face("Garnet", [(-0.072, -0.084, 0.077), (0.012, -0.084, 0.045), (-0.005, -0.084, 0)])
            f.face("Garnet", [(-0.098, -0.084, -0.034), (-0.003, -0.084, -0.005), (0.094, -0.084, -0.032)])
            f.block("SeatPanel", 0, -0.084, -0.059, 0.229, 0.005, 0.012)
        for s in ([-1, 1] if i == 0 else [1]):
            v = x + s * pitch * 0.5
            d.block("ArmSteel", v, y + 0.028, z + 0.006, 0.057, 0.171, 0.556)
            d.block("SeatPanel", v, y + 0.014, z + 0.559, 0.079, 0.492, 0.064)


def doors(p):
    # A wall seen from the audience. Both openings pass through the mesh.
    for x in (-aisle, aisle):
        for i in (-1, 1):
            p.block("GreyReveal", x + i * 0.872, 0, 0, 0.113, 0.285, 2.374)
        p.block("GreyReveal", x, 0, 2.347, 1.858, 0.285, 0.108)
        plaque(p, x, -0.153, 2.595, 0.591, 0.184, "安全出口", "#d9f6da", "#066652")
    for a, b in ((-half, -aisle - 0.889), (-aisle + 0.889, aisle - 0.889), (aisle + 0.889, half)):
        p.box("WallBoard", a, -0.11, 0, b, 0.101, 2.45)
    p.box("WallBoard", -half, -0.109, 2.444, half, 0.104, 6.429)
    p.block("LineGrey", 0, -0.115, 2.135, 6.66, 0.019, 0.014)
    for i in range(1, 8):
        p.block("LineGrey", 0, -0.115, 2.135 + i * 0.593, 2 * half, 0.019, 0.014)
    for i in (-1, 1):
        p.block("TrimWhite", i * 2.493, -0.185, 0, 0.354, 0.186, 6.422)
    for j, txt in enumerate(["敬业笃行", "思索拓新", "至善至美"]):
        for k, c in enumerate(txt):
            glyph(
                p, c, "BrassRelief", (j - 1) * 4.853 + (k - 1.5) * 0.792, -0.162, 3.56, 0.422, 0.426, 0.027
            )


def house(d):
    # The two rear doorways sit on the same upper crosswalk, not a second floor.
    doors(d.section(frame(0, rear, pi, upper)))
    for s in (-1, 1):
        x = s * half
        d.wall("WallBoard", x, rear - 0.092, x, 11.991, 0, 8.685, 0.216)
        d.wall("Wainscot", x - s * 0.116, rear + 0.094, x - s * 0.116, 11.996, 0, 0.786, 0.054)
        for j in range(5):
            y = 2.196 - 3.006 * j
            d.block("ACPanel", s * (half - 0.145), y, 6.273, 0.081, 0.749, 0.559)
            for k in range(8):
                d.block("LineGrey", s * (half - 0.187), y, 6.297 + k * 0.066, 0.032, 0.725, 0.023)
            h = 0.504 + 0.409 * j
            v = 2.851 + 0.385 * j
            d.pole("SlateWall", s * 7.408, y - 1.179, v, s * 7.408, y + 1.179, v, 0.037)
            for k in range(19):
                a = y - 1.087 + 0.121 * k
                d.block(
                    "TrimWhite" if k % 2 else "WallBoard",
                    s * (7.411 + 0.033 * (k % 2)),
                    a,
                    h,
                    0.043,
                    0.123,
                    v - h - 0.038,
                )
        for z in (5.05, 5.74):
            d.pole("SlateWall", s * 7.43, 5.856, z, s * 7.43, 5.239, z - 0.28, 0.131, 9)
        # Side aisles turn across the front of the stage to the east foyer.
        p = d.section(frame(s * 6.614, curtain))
        p.box("WallBoard", -1.062, -0.124, 2.795, 1.054, 0.127, 7.527)
        for k in (-1, 1):
            p.block("WallBoard", k * 0.933, 0, 0, 0.245, 0.265, 2.83)
            p.block("GreyReveal", k * 0.785, -0.043, 0, 0.063, 0.279, 2.796)
        p.block("GreyReveal", 0, -0.034, 2.728, 1.597, 0.248, 0.103)
        plaque(p, 0, -0.148, 2.976, 0.793, 0.218, "安全出口", "#eafbe4", "#126b57")
        for k in range(6):
            p.block("LineGrey", 0, -0.137, 3.209 + k * 0.653, 1.967, 0.032, 0.024)
    # The camera in the public view stands on rise nine, 1.44 m above the lobby.
    for row in range(13):
        y = front - row * row_pitch
        z = (row + 1) * upper / 13
        d.box("AuditoriumCarpet", -7.525, y - row_pitch - 0.001, 0.001, 7.527, y, z)
        for s in (-1, 1):
            d.block("LightEdge", s * aisle, y - 0.044, z, 1.267, 0.055, 0.006)
        seat_row(d, 0, y - 0.622, z, 12, centre_pitch)
        for s in (-1, 1):
            seat_row(d, s * 6.157, y - 0.622, z, 4, 0.569)
    d.box("AuditoriumCarpet", -7.529, rear, 0, 7.527, front - 13 * row_pitch, upper)


def ceiling(d):
    # Recessed lights in the suspended grid above the seating. Only the stage
    # apron has round warm lights and the suspended row of movable spotlights.
    d.box("HallCeiling", -half, rear, 8.208, half, 12.003, 8.512)
    split = 0.663
    for i in range(17):
        d.block("GridLine", (i - 8) * 0.914, (rear + split) / 2, 8.186, 0.018, split - rear, 0.026)
    for j in range(14):
        d.block("GridLine", 0, split - j * 0.927, 8.185, 15.183, 0.018, 0.031)
    for i in range(-4, 5):
        for j in range(5):
            x = i * 1.607
            y = -0.553 - 2.501 * j
            d.block("ACPanel", x, y, 8.159, 0.846, 0.852, 0.048)
            if abs(i) == 3 and j in (0, 3):
                d.block("LineGrey", x, y, 8.139, 0.714, 0.717, 0.025)
                for k in range(-5, 6):
                    d.block("HallCeiling", x + 0.057 * k, y, 8.121, 0.033, 0.591, 0.023)
            else:
                d.block("RoomStrip", x, y, 8.144, 0.767, 0.76, 0.02)
    d.box("TrimWhite", -half, 0.713, 7.741, half, 11.859, 8.211)
    d.box("HallCeiling", -5.722, 2.111, 7.54, 5.722, 6.353, 7.765)
    for i in range(-6, 7):
        for y in (1.26, 3.34, 5.782):
            d.post("WarmLamp", i * 1.064, y, 7.725 if y < 2 or abs(i) == 6 else 7.516, 0.034, 0.095, 9)
    d.pole("ArmSteel", -6.832, 4.876, 7.39, 6.832, 4.876, 7.39, 0.033)
    for j in range(11):
        x = (j - 5) * 1.069
        d.post("Charcoal", x, 4.875, 7.136, 0.401, 0.041)
        d.block("Charcoal", x, 4.884, 6.881, 0.487, 0.438, 0.371)
        d.pole("Spot", x, 4.876, 6.907, x, 5.136, 6.517, 0.188, 9)
        d.post("Amber", x, 5.134, 6.511, 0.027, 0.143, 9)


def stage(d):
    b = d.box
    front_y = curtain - 0.139
    b("StepStone", -5.656, front_y, 0.002, 5.654, 11.914, 0.592)
    for j in range(19):
        b(
            "Plank" if j % 2 else "PlankDark",
            -5.65 + j * 0.595,
            front_y,
            0.59,
            -5.65 + (j + 1) * 0.595,
            11.913,
            0.611,
        )
    for s in (-1, 1):
        for k in range(4):
            b("Garnet", s * 5.625, 7.233, 0.006, s * (5.671 + k * 0.293), 8.517, 0.606 - 0.151 * k)
        # Narrow return curtain framing the wing opening on each side.
        d.block("WingBlack", s * 5.546, 10.339, 0.599, 0.159, 3.152, 6.553)
        d.block("Porcelain", s * 5.719, 10.296, 0, 0.157, 3.316, 6.493)
        d.block("WingBlack", s * 5.551, 7.597, 3.378, 0.174, 2.724, 3.224)
        for j in range(9):
            x = s * (5.079 + j * 0.069)
            r = s * (5.314 + j * 0.036)
            y = curtain + 0.218 + 0.04 * (j % 2)
            mat = "DrapeRed" if j % 2 else "Garnet"
            d.pole(mat, x, y, 0.612, r, y, 2.163, 0.078, 7)
            d.pole(mat, r, y, 2.163, x - s * (0.778 - 0.065 * j), y, 6.238, 0.104, 7)
        d.block("BrassHandle", s * 5.461, curtain + 0.231, 2.117, 0.539, 0.302, 0.088)
        for j in range(5):
            d.block("Spot", s * 6.763, curtain - 0.354, 4.518 + j * 0.39, 0.718, 0.673, 0.365)
            d.block("Charcoal", s * 6.763, curtain - 0.701, 4.536 + j * 0.39, 0.694, 0.013, 0.325)
        for u in (-0.216, 0.216):
            d.post("Key", s * 6.763 + u, curtain - 0.343, 6.438, 1.277, 0.019)
    # The stage backing is opaque on the auditorium side. In the east
    # foyer the reverse is a tiled wall with a skirting board.
    b("Porcelain", -5.785, 11.889, 0, 5.787, 12.044, 7.906)
    b("GreyTile", -5.828, 11.957, 0.005, 5.791, 12.083, 0.186)
    b("WingBlack", -5.634, 11.71, 0.59, 5.632, 11.901, 7.604)
    b("WingBlack", -5.649, curtain + 0.069, 6.044, 5.651, 11.912, 6.207)
    b("BackdropLED", -5.024, 11.562, 0.934, 5.022, 11.713, 5.817)
    for j, c in enumerate("宣读表彰决定"):
        cast(
            d,
            letter(c).buffer(0.029, quad_segs=1),
            "InkLED",
            (j - 2.5) * 0.524,
            11.509,
            3.214,
            0.398,
            0.381,
            0,
        )
    # Thin gold linework along the bottom edge of the projection.
    for j in range(15):
        d.block("Amber", (j - 7) * 0.184, 11.53, 1.195, 0.082, 0.014, 0.301)
    for j in range(3):
        d.block("Amber", 0, 11.523, 1.038 + j * 0.253, 3.98 - 0.29 * j, 0.019, 0.048)
    for i in range(72):
        x = -4.979 + i * 0.138
        h = lambda v: 1.071 + 0.174 * (v / 5) ** 2 + 0.052 * cos(2.74 * v)
        d.pole("Amber", x, 11.523, h(x), x + 0.139, 11.523, h(x + 0.139), 0.03, 5)
    for i in range(27):
        x = -4.979 + i * 0.129
        h = lambda v: 5.675 - 0.37 * cos((v + 3.441) * 1.695)
        d.pole("Amber", x, 11.524, min(5.792, h(x)), x + 0.129, 11.524, min(5.792, h(x + 0.129)), 0.016, 5)
    d.block("Spot", 0, curtain, 5.743, 11.748, 0.267, 1.013)
    text = "庆祝中国共产党成立105周年暨“七一”表彰大会"
    width = sum(0.25 if c.isdigit() else 0.453 for c in text)
    x = -width / 2
    for c in text:
        a = 0.25 if c.isdigit() else 0.453
        cast(
            d,
            letter(c).buffer(0.013, quad_segs=1),
            "InkLED",
            x + a / 2,
            curtain - 0.155,
            6.052,
            a * 0.807,
            0.363,
            0,
        )
        x += a
    d.block("SeatPanel", -4.014, 6.968, 0.614, 0.806, 0.645, 0.089)
    d.block("SeatPanel", -4.014, 6.968, 0.701, 0.61, 0.486, 1.107)
    d.block("BenchBack", -4.014, 6.968, 1.775, 0.858, 0.66, 0.094)
    d.block("Spot", -4.014, 7.032, 1.858, 0.589, 0.057, 0.324)
    d.post("Key", -4.263, 6.928, 1.827, 0.485, 0.021, 7)


def auditorium(m):
    for name, col in [
        ("SeatBase", "694738"),
        ("SeatPanel", "532f23"),
        ("PlumBack", "654551"),
        ("ArmSteel", "313747"),
        ("SeatCloth", "ebeef2"),
        ("HallCeiling", "ced2da"),
        ("GridLine", "8c9095"),
        ("LineGrey", "747778"),
        ("Wainscot", "aaa9a9"),
        ("WallBoard", "e7ecf1"),
        ("TrimWhite", "dce2ea"),
        ("ACPanel", "a8acaf"),
        ("LightEdge", "d5c8ad"),
        ("Plank", "af622e"),
        ("PlankDark", "964820"),
    ]:
        m.material(name, col)
    m.material("InkLED", "ffe5bd", light=[0.18, 0.145, 0.075])
    m.material("BackdropLED", "ff3e33", light=[0.76, 0.013, 0.004])
    d = m.build("报告厅 · 观众席与主席台", stage_frame, 903603130)
    house(d)
    ceiling(d)
    stage(d)
    d.end()


def tiered(m):
    # Independent north and south lecture rooms. Each one's west side is the front.
    floors = [frame(-38.24, -118.8, pi / 2, 0.32), frame(-39.13, -203.6, pi / 2, 0.32)]
    d = m.build("北、南阶梯教室 · 讲台和阶梯席", floors[0])
    b = d.box
    W = 8.415
    b("FloorTile", -W, -12.56, -0.256, W, 0.13, 0)
    b("Chalk", -W, -12.58, 5.44, W, 0.141, 5.59)
    roof(d, -W, -12.56, W, 0.12, 5.83, 0.84)
    plaster(d, -W, W, -12.49, 5.46, 0.26, "Porcelain")
    for s in (-1, 1):
        # Two exits in the front wall flank the board.
        g = d.section(frame(s * W, 0, -pi / 2))
        g.box("Peach", 0, -0.103, 0, 12.446, 0.103, 1.742)
        g.box("Porcelain", 0, -0.119, 4.782, 12.446, 0.119, 5.461)
        for i in range(5):
            g.block("Porcelain", 0.143 + 3.032 * i, 0, 1.739, 0.607, 0.277, 3.084)
        doorway(d, s * 5.635, -0.021, 1.64, 5.456, -1, 1)
        for a, A in ((0, 4.81), (6.446, W)):
            plaster(d, s * a, s * A, 0, 5.47, 0.226, "Porcelain")
        # Glazing along the long side. Its sill rises with the rows.
        for j in range(4):
            y = -1.633 - j * 3.032
            k = d.section(frame(s * (W - 0.137), y, s * pi / 2))
            window(k, -1.232, 1.232, 0.021, 1.74, 4.79, 3)
            for a in (-1, 1):
                drapes(k, 1.014 * a - 0.141, 1.014 * a + 0.141, 0.175, 1.536, 4.965)
        # Doors also open onto the exterior side pavement without a discontinuity.
        b("StepStone", s * 4.53, 0.07, -0.246, s * 6.73, 1.207, -0.123)
    for row in range(9):
        h = (row + 1) * 0.16
        y = -2.071 - row * 0.984
        b("Terrazzo", -8.231, y - 0.986, 0.003, 8.23, y, h)
        for t in (-2.645, 2.645):
            d.block("Nosing", t, y - 0.044, h, 0.988, 0.056, 0.005)
        wood_row(d, 0, y - 0.58, h, 7, 0.573)
        for s in (-1, 1):
            wood_row(d, s * 5.483, y - 0.58, h, 8, 0.568)
    b("Terrazzo", -8.214, -12.408, 0.011, 8.216, -10.927, 1.44)
    d.block("GreyLeg", -0.965, -0.176, 1.05, 6.98, 0.117, 3.019)
    for j in (-1, 1):
        for i in (0, 1):
            d.block("ChalkGreen", -0.965 + j * 1.711, -0.254, 1.097 + i * 1.457, 3.368, 0.059, 1.409)
    d.block("Key", 3.558, -0.187, 1.23, 2.202, 0.121, 1.76)
    d.block("PearlGrey", 3.558, -0.261, 1.294, 2.081, 0.021, 1.626)
    d.block("GreyLeg", 0.41, -1.206, 0.004, 1.568, 0.697, 1.064)
    d.block("GreyGasket", 0.41, -1.206, 1.061, 1.693, 0.765, 0.081)
    d.block("Charcoal", 0.54, -1.363, 1.139, 0.618, 0.256, 0.077)
    lights(d, -7.92, 7.92, -12.029, -0.128, 5.446, 4, 4)
    for j in range(4):
        d.block("Chalk", 0, -1.74 - j * 3.008, 5.227, 16.736, 0.242, 0.229)
    for i in (-1, 1):
        for j in range(3):
            f = d.section(frame(3.839 * i, -3.078 - j * 3.2))
            f.post("PearlGrey", 0, 0, 4.729, 0.702, 0.036)
            f.post("PearlGrey", 0, 0, 4.695, 0.143, 0.151)
            for k in range(3):
                a = f.section(frame(a=2 * pi * k / 3 + 0.281 * j))
                a.block("CoolWhite", 0.463, 0, 4.716, 0.743, 0.155, 0.033)
    d.post("Key", 0.057, -3.488, 4.418, 0.976, 0.032)
    d.block("PearlGrey", 0.057, -3.488, 4.267, 0.572, 0.411, 0.173)
    for x in (-8.017, 8.017):
        d.block("Key", x, -1.72, 2.81, 0.374, 0.588, 0.824)
    d.end(floors)
    # The second floor passages are outside these rooms, along the west walls.
    for x, y, Y, n in [(-40.75, -191.7, -214.35, "南"), (-39.86, -107.48, -130.35, "北")]:
        t = m.build(n + "阶梯教室 · 西廊", frame(x, y, 0, 4.07))
        t.box("FloorTile", -1.33, Y - y - 0.647, -0.265, 1.33, 0.676, 0)
        for s in (-1, 1):
            rail(t, s * 1.261, -0.707, 0, s * 1.261, Y - y + 0.759, 0, 1.102, 1.444, 0.04, "CoolWhite")
            for j in (0.232, 0.535):
                t.pole("CoolWhite", s * 1.26, -0.654, j, s * 1.26, Y - y + 0.699, j, 0.029)
            for k in range(3):
                t.block("Porcelain", s * 1.076, (Y - y) * (k + 0.5) / 3, -3.985, 0.294, 0.4, 3.725)
        t.end()


def build(m):
    m.remove(21)
    # Remove the old transverse wall and footings that ran through the new forecourt.
    m.opening(22, hall_frame, (13.85, -4.98, -0.44), (21.07, 5.04, 3.238))
    for mid in range(104, 111):
        for t in m.nodes[mid]:
            x, h, z = t["translation"]
            if 198.25 < z < 198.79 and abs(x + 143.06) < 0.223:
                t["translation"] = [-146.822, h, 198.56]
            if 181 < z < 184 and abs(x + 126) < 0.4:
                t["translation"] = [-132.38, h, 181.44]
            if 170 < z < 176 and abs(x + 128) < 0.4:
                t["translation"] = [-134.62, h, 177.11]
        m.remove_near(
            [mid],
            frame(),
            lambda x, y, h: -43.03 < x < -22.73 and (-132 < y < -106 or -216.87 < y < -191.1),
        )
    shell(m)
    auditorium(m)
    tiered(m)
