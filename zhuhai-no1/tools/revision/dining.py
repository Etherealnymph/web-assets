"""Second canteen, its setback and the separate northern apartment facade."""

from building import *
from joinery import *

o = frame(-69.105, 170.509, 0.348322033353534)


def balcony(m):
    # Separate the original combined building on the survey's long axis.
    m.opening(43, o, (-6.249, -24.637, -0.351), (38.416, 7.115, 16.71))
    m.opening(43, o, (-6.249, -29.625, 0.032), (38.419, -24.612, 7.948))
    m.opening(43, o, (-1.799, -35.455, 0.254), (0.411, -26.916, 7.938))
    m.remove_near([111], o, lambda x, y, h: -4 < x < 34 and -35.96 < y < 2.899)
    d = m.build("二饭堂 · 北墙、取餐窗口与双层平台", o.turn(z=0.26))
    b = d.box
    b("FloorTile", -0.163, -31.086, -0.207, 32.387, -25.446, 0.004)
    b("Chalk", -0.273, -29.753, 0, 32.317, -29.536, 3.827)
    b("WashTile", -0.265, -29.778, 0, 32.316, -29.719, 1.146)
    for i in range(6):
        x = 5.75 + i * 3.987
        d.block("GreyGasket", x, -29.812, 0.861, 3.421, 0.108, 1.731)
        d.block("Frost", x, -29.896, 1.219, 3.148, 0.065, 1.238)
        d.block("Stainless", x, -30.334, 0.846, 3.491, 1.223, 0.137)
        d.block("WashTile", x, -30.281, 0, 3.39, 0.939, 0.876)
        d.block("DeepTeal", x, -29.919, 2.547, 3.491, 0.063, 0.475)
        for j in range(5):
            u = x + 0.558 * (j - 2)
            d.block("Stainless", u, -30.496, 1.012, 0.464, 0.454, 0.104)
            d.block(("Greens", "Soup", "CreamCloth")[(i + j) % 3], u, -30.485, 1.115, 0.401, 0.396, 0.036)
        d.block("Key", x + 1.461, -30.719, 0.988, 0.32, 0.179, 0.477)
        d.block("ColdWater", x + 1.468, -30.821, 1.153, 0.227, 0.036, 0.124)
    f = d.section(frame(0, -30.591, -pi / 2))
    g = d.section(frame(-0.055, -30.591, -pi / 2))
    for x, X in [(-3.221, -1.993), (1.994, 4.782)]:
        facade(f, x, X, 0, 3.792, (), True, -1, "Peach")
    portico(g, 0, 0, 0.003, 4.0, 3.739, 2.507)
    for s in [-1, 1]:
        g.block("Peach", s * 1.981, 0, 0, 0.147, 0.32, 3.802)
        g.post("GreyGasket", s * 1.228, -1.115, 3.413, 0.43, 0.021, 6)
    g.block("Walnut", 0, -1.102, 2.878, 2.901, 0.117, 0.816)
    plaque(g, 0, -1.179, 2.964, 2.456, 0.628, "二 饭 堂", "#eaba66", "#714128", "simkai.ttf")
    for s in [-1, 1]:
        for v in [3.001, 3.57]:
            g.post("BrassHandle", s * 1.328, -1.19, v, 0.079, 0.036, 6)
    g.block("Porcelain", 3.942, -1.083, 2.723, 2.28, 0.108, 0.963)
    plaque(g, 3.942, -1.148, 3.041, 2.152, 0.373, "节约粮食  文明用餐", "#38322b", "#f3ecdf")
    plaque(g, 3.942, -1.148, 2.761, 0.942, 0.22, "光 盘 行 动", "#91371f", "#f3ecdf")
    b("Pave2", -3.599, -37.785, -0.222, 0.236, -25.366, 0)
    for i in range(3):
        b("StepStone", -4.076 - 0.299 * i, -37.719, -0.266, -3.599, -25.292, -0.082 * i)
    for y in [-37.513, -34.875, -28.059, -24.475, -20.452, -15.813]:
        for x in (-3.317, 31.12):
            d.block("Porcelain", x, y, -0.204, 0.432, 0.471, 4.25)
            d.block("GreyTile", x, y, -0.209, 0.567, 0.614, 0.866)
        d.block("CoolWhite", -0.649, y, 3.456, 5.757, 0.398, 0.365)
        d.block("RoomStrip", -1.395, y - 0.839, 3.597, 1.542, 0.181, 0.137)
    # The serving windows and buffet hoods repeat on each of the three floors.
    d.end()
    f = m.build("二饭堂 · 二楼取餐区", o.turn(z=4.26))
    f.box("FloorTile", -0.167, -30.127, -0.23, 32.157, -25.512, 0.001)
    f.box("GreyTile", -3.442, -38.214, -0.214, 0.256, -15.163, 0)
    f.box("GreyTile", 0.138, -29.776, -0.222, 31.51, -15.136, 0)
    f.box("GreyTile", 30.717, -26.429, -0.229, 32.169, -15.033, 0.002)
    for k in (0, 1):
        g = f.section(frame(z=k * 4))
        for i in range(6):
            x = 5.444 + i * 4.068
            g.block("WashTile", x, -30.145, 0, 3.718, 1.179, 0.932)
            g.block("Stainless", x, -30.253, 0.931, 3.798, 1.173, 0.097)
            g.block("Key", x, -29.511, 1.026, 3.719, 0.043, 1.476)
            for j in range(5):
                g.block("Stainless", x + (j - 2) * 0.598, -30.215, 1.029, 0.485, 0.38, 0.151)
                g.block(
                    "Greens" if j % 2 else "Soup",
                    x + (j - 2) * 0.598,
                    -30.253,
                    1.186,
                    0.421,
                    0.313,
                    0.037,
                )
            g.block("DeepTeal", x, -29.747, 2.403, 3.863, 0.353, 0.386)
    facade(f, 0, 31.899, -25.136, 3.778, [(2, 2.016), (29.58, 2.196)], True, 1, "Peach")
    landing = f.section(frame(0, -30.652, -pi / 2))
    facade(landing, -5.498, -3.01, 0, 3.756, (), True, -1, "Peach")
    facade(landing, 1.147, 4.841, 0, 3.756, (), True, -1, "Peach")
    portico(landing, -0.932, 0, 0, 4.168, 3.739, 1.864)
    for t in [-1, 1]:
        landing.block("DeepTeal", -0.93 + t * 0.858, -0.45, 1.092, 0.083, 0.92, 0.095)
    plaque(landing, -2.536, -0.183, 2.864, 0.43, 0.548, "2", "#edf6ef", "#125453")
    f.block("Chalk", -1.561, -36.795, 0.0, 3.299, 0.178, 3.767)
    window(f, -2.613, -0.619, -36.668, 1.25, 2.84, 3)
    rail(f, -3.224, -37.451, 0.0, -3.224, -25.386, 0.0, 1.16, 0.963, 0.032, "Porcelain")
    for y in (-37.431, -34.768, -28.112, -25.133):
        f.block("Porcelain", -3.192, y, 0, 0.41, 0.446, 3.912)
        f.block("RoomStrip", -1.51, y, 3.503, 1.766, 0.199, 0.082)
    for x, y, X, Y in [
        (-3.298, -37.709, -3.298, -25.088),
        (-3.298, -25.088, -3.298, -15.296),
        (-3.298, -15.296, 31.821, -15.296),
        (31.821, -15.296, 31.821, -25.326),
    ]:
        f.wall("Peach", x, y, X, Y, 0, 0.726 if y < -30 else 1.067, 0.213)
        if y < -30:
            rail(f, x, y, 0.738, X, Y, 0.738, 0.541, 1.393, 0.028, "Porcelain")
        else:
            f.wall("Eaves", x, y, X, Y, 1.062, 1.141, 0.281)
    g = f.section(frame(-3.449, -26.733, -pi / 2))
    g.block("Garnet", -2.683, -0.057, 0.17, 5.778, 0.153, 0.806)
    plaque(g, -2.76, -0.146, 0.222, 5.21, 0.681, "节约粮食   文明用餐", "#fff1d1", "#991a1c")
    for j in range(5):
        x = 1.56 + j * 5.736
        y = -16.601
        f.block("Chalk", x, y, 0.067, 1.706, 0.706, 0.654)
        f.block("StepStone", x, y, 0.721, 1.899, 0.948, 0.115)
        f.block("Porcelain", x, y + 1.177, 0, 1.727, 0.654, 0.693)
        f.block("Hedge", x, y + 1.173, 0.69, 1.79, 0.628, 0.39)
        for s in (-1, 1):
            f.block("WarmWhite", x + s * 1.271, y, 0, 0.319, 1.409, 0.339)
            f.block("Walnut", x + s * 1.278, y, 0.334, 0.423, 1.56, 0.13)
    f.box("Porcelain", -3.537, -37.813, 3.723, 0.227, -25, 3.978)
    f.box("Porcelain", -0.223, -25.087, 3.722, 32.317, -24.667, 4.211)
    g = f.section(frame(z=4))
    facade(g, 0, 32.202, -24.703, 3.822, (), True, 1, "Porcelain")
    g.box("Eaves", -0.208, -25.202, 3.792, 32.117, -24.255, 4.036)
    f.end()


def second_residence(m):
    # The web tour specifies an exterior stop for the northern teachers’ flats.
    d = m.build("教师公寓2 · 门廊和外立面", o)
    d.box("GreyTile", 0, -13.29, 0.019, 31.214, -0.118, 0.631)
    d.box("Peach", 0.098, -13.163, 0.63, 31.021, -0.126, 17.815)
    d.box("Porcelain", -0.161, -13.327, 17.192, 31.306, 0.184, 17.843)
    roof(d, -0.192, -13.275, 31.249, 0.114, 17.982, 1.598)
    for x, y, ang, L, n in [
        (0, -13.21, 0, 31.13, 9),
        (31.091, -13.164, pi / 2, 13.12, 3),
        (31.08, -0.06, pi, 31.13, 9),
        (0.01, -0.012, -pi / 2, 13.179, 3),
    ]:
        f = d.section(frame(x, y, ang))
        for i in range(5):
            for j in range(n):
                u = (j + 0.5) * L / n
                h = i * 3.368 + 1.407
                if ang == -pi / 2 and j == 1:
                    if i > 0:
                        for k in range(7):
                            f.block("GreyLeg", u, -0.047, h + 0.163 * k, 1.151, 0.137, 0.151)
                    continue
                f.block("GreyGasket", u, -0.042, h, 2.039, 0.095, 1.676)
                for s in (-1, 1):
                    f.block("GlassNight", u + 0.485 * s, -0.112, h + 0.076, 0.915, 0.087, 1.518)
                f.block("CoolWhite", u, -0.131, h - 0.132, 2.185, 0.21, 0.139)
                if j % 2 == 0:
                    f.block("WarmWhite", u + 1.366, -0.255, h + 0.184, 0.559, 0.53, 0.523)
                    f.block("GreyLeg", u + 1.366, -0.528, h + 0.245, 0.51, 0.064, 0.336)
        for i in range(1, 5):
            f.block("Porcelain", L / 2, -0.112, 0.588 + i * 3.388, L, 0.131, 0.186)
    g = d.section(frame(0, -6.73, -pi / 2))
    g.block("Porcelain", 0, -1.428, 3.163, 5.559, 3.039, 0.354)
    g.block("Key", 0, -0.203, 0.188, 3.697, 0.197, 2.908)
    for s in (-1, 1):
        g.block("GlassEdge", s * 0.841, -0.347, 0.218, 1.623, 0.157, 2.49)
        g.post("Aluminium", s * 0.172, -0.471, 1.039, 0.688, 0.027)
    plaque(g, 0, -0.367, 2.799, 2.432, 0.308, "教 师 公 寓 2", "#eec88a", "#502716")
    d.end()


def build(m):
    balcony(m)
    second_residence(m)
