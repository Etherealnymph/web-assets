"""Adapt the first and seventh floors of the supplied activities building.
The supplied rooms on floors 2–6 remain. Both stair towers now face the west lobby.
"""

from building import *
from joinery import *


def line(d, x, y, X, Y, z, w=0.042):
    d.wall("WhiteStripe", x, y, X, Y, z, z + 0.005, w)


def net(d, w, z, h, style="GreyGasket", step=0.075):
    n = int(w / step)
    b = d.block
    for i in range(n + 1):
        b(style, -w / 2 + i * w / n, 0, z, 0.008 if step > 0.05 else 0.003, 0.012, h)
    for i in range(round(h / step)):
        b(style, 0, 0, z + i * step, w, 0.009, 0.009 if step > 0.05 else 0.003)
    b("CoolWhite", 0, 0, z + h, w, 0.019, 0.026 if h > 0.6 else 0.009)


def ping_pong(m):
    d = m.build("艺体楼 · 乒乓球台")
    b = d.block
    b("RallyEdge", 0, 0, 0.682, 1.525, 2.74, 0.052)
    b("RallyBlue", 0, 0, 0.726, 1.525, 2.74, 0.035)
    for x in [-0.747, 0, 0.747]:
        b("WhiteStripe", x, 0, 0.761, 0.016 if x else 0.006, 2.706, 0.004)
    for s in [-1, 1]:
        b("WhiteStripe", 0, 1.352 * s, 0.761, 1.512, 0.016, 0.004)
        b("Key", s * 0.811, 0, 0.646, 0.038, 0.06, 0.293)
        b("Key", s * 0.767, 0, 0.646, 0.132, 0.043, 0.035)
        for y in [-1.077, 1.077]:
            x = 0.578 * s
            b("GreyGasket", x, y, 0.114, 0.041, 0.051, 0.571)
            d.pole("Charcoal", x - 0.034, y, 0.067, x + 0.034, y, 0.067, 0.063, 8)
            d.pole("GreyLeg", x - 0.037, y, 0.067, x + 0.036, y, 0.067, 0.027, 8)
            d.pole("Aluminium", x, y, 0.182, x, -y * 0.33, 0.68, 0.017, 5)
        b("RallyBlue", s * 0.582, 0, 0.101, 0.049, 2.214, 0.055)
    net(d, 1.624, 0.769, 0.152, "Frame", 0.025)
    for s in (-1, 1):
        p = d.section(frame(s * 0.327, s * 1.147, s * 0.491))
        p.post("DeskSide", 0, 0, 0.768, 0.021, 0.085, 14)
        p.post("Berry" if s > 0 else "Key", 0, 0, 0.787, 0.01, 0.084, 14)
        p.block("TimberLight", 0, s * 0.113, 0.773, 0.037, 0.132, 0.016)
    d.post("StopYellow", -0.111, 0.776, 0.766, 0.038, 0.019, 8)
    # Three rows, with the middle row opposite the gap in the west screens.
    d.end([frame(57.246 + i * 4.162, -96.127 + j * 8.728, 0, 0.512) for i in range(4) for j in range(3)])
    d = m.build("艺体楼 · 乒乓球区围挡", frame(z=0.512))

    def barrier(x, y, a):
        f = d.section(frame(x, y, a))
        f.block("RallyEdge", 0, 0, 0.072, 2.487, 0.047, 0.647)
        f.block("GreyGasket", 0, 0, 0.716, 2.512, 0.054, 0.035)
        for s in (-1, 1):
            f.block("Charcoal", 1.235 * s, 0, 0.015, 0.043, 0.053, 0.735)
            f.block("GreyGasket", 1.235 * s, 0, 0.012, 0.074, 0.569, 0.043)

    for y in (-100.37, -91.843, -82.978, -74.353):
        for x in (56.675, 59.527, 62.398, 65.274, 68.138, 70.958):
            if y in (-91.843, -82.978) and x in (59.527, 68.138):
                continue
            barrier(x, y, 0)
    for x in (54.885, 72.244):
        for y in (-98.873, -96.072, -93.271, -90.025, -86.998, -84.334, -81.287, -78.564, -75.826):
            barrier(x, y, pi / 2)
    for y in (-96.181, -86.217, -76.17):
        f = d.section(frame(54.897, y, -pi / 2))
        f.block("RallyEdge", 0, 0, 2.826, 3.534, 0.086, 0.41)
        for s in (-1, 1):
            f.post("Key", 1.146 * s, 0, 3.226, 0.963, 0.011)
        plaque(f, 0, -0.047, 2.877, 3.172, 0.302, "乒乓球区  /  TABLE TENNIS", "#eefeff", "#10345b")
    d.end()


def fitness(m):
    d = m.build("艺体楼 · 健身房跑步机")
    b = d.block
    b("GreyGasket", 0, 0.12, 0.041, 1.027, 1.941, 0.112)
    b("Charcoal", 0, 0.116, 0.156, 0.817, 1.801, 0.036)
    b("RedSteel", 0, 0.976, 0.157, 0.953, 0.246, 0.222)
    for s in [-1, 1]:
        d.pole("GreyLeg", s * 0.421, 0.838, 0.244, s * 0.422, 0.717, 1.411, 0.038, 6)
        d.pole("Key", s * 0.411, 0.789, 1.236, s * 0.414, 0.146, 1.236, 0.035, 6)
    b("Key", 0, 0.727, 1.238, 0.827, 0.183, 0.241)
    for u in range(4):
        b("PaleMint", u * 0.12 - 0.179, 0.628, 1.332, 0.076, 0.012, 0.028)
    d.end([frame(15.672 + i * 2.124, -72.918, z=0.51) for i in range(4)])
    d = m.build("艺体楼 · 深蹲架与卧推凳")
    for s in (-1, 1):
        for r in (-1, 1):
            x, y = s * 0.849, r * 0.834
            d.block("RedSteel", x, y, 0, 0.096, 0.096, 2.396)
            for i in range(13):
                d.block("Charcoal", x, y - 0.054, 0.48 + i * 0.124, 0.033, 0.017, 0.033)
        d.block("Charcoal", s * 0.849, 0, 0.02, 0.126, 2.116, 0.094)
        d.block("Charcoal", 0, s * 0.844, 2.292, 1.832, 0.117, 0.116)
        d.block("Charcoal", s * 0.854, 0, 2.262, 0.127, 1.896, 0.124)
        d.pole("Key", s * 0.899, -0.93, 1.487, s * 1.058, -0.93, 1.487, 0.263, 16)
        d.pole("RedSteel", s * 1.046, -0.93, 1.487, s * 1.127, -0.93, 1.487, 0.191, 16)
        d.block("Aluminium", 0, s * 0.746 - 0.69, 0, 0.116, 0.171, 0.44)
        d.block("GreyLeg", 0, s * 0.746 - 0.69, 0, 0.747, 0.13, 0.07)
    d.pole("Silver", -1.367, -0.93, 1.487, 1.367, -0.93, 1.487, 0.036, 8)
    d.block("Key", 0, -0.711, 0.412, 0.425, 1.949, 0.087)
    d.end([frame(25.36 + i * 3.881, -73.616, z=0.51) for i in range(3)])
    d = m.build("艺体楼 · 哑铃架与训练屏风", frame(z=0.51))
    for j in range(2):
        x = 19.654 + j * 9.2
        d.block("GreyGasket", x, -77.368, 0.591, 4.53, 0.614, 0.082)
        for s in [-1, 1]:
            d.block("Brushed", x + 1.973 * s, -77.381, 0.015, 0.142, 0.441, 0.586)
        for k in range(8):
            u = x + (k - 3.5) * 0.558
            d.pole("Silver", u, -77.655, 0.817, u, -77.058, 0.817, 0.035, 8)
            for v in [-77.538, -77.198]:
                d.pole("Charcoal", u, v - 0.066, 0.817, u, v + 0.074, 0.817, 0.159, 10)
    for i in range(7):
        f = d.section(frame(31.52, -99.609 + i * 1.303, -pi / 2))
        f.block("WarmWhite", 0, 0, 0.121, 1.311, 0.119, 1.926)
        f.block("CoolWhite", -0.641, 0, 0.09, 0.042, 0.165, 1.979)
        for s in (-1, 1):
            f.block("GreyLeg", 0.623 * s, 0, 0.052, 0.03, 0.52, 0.042)
            f.post("Charcoal", 0.623 * s, 0.167, 0.007, 0.073, 0.042)
    # Recessed entrance onto the training floor. The wall outside the
    # free weights returns to the north window, leaving the lobby clear.
    for z, z1, c in [(0, 0.934, "PaleLintel"), (0.934, 4.2, "StairWhite")]:
        d.wall(c, 13.601, -82.134, 13.601, -70.928, z, z1, 0.184)
        for a, b in ((13.601, 19.481), (21.527, 34.928)):
            d.wall(c, a, -82.134, b, -82.134, z, z1, 0.179)
        d.wall(c, 34.928, -82.134, 34.928, -70.92, z, z1, 0.178)
    d.box("StairWhite", 19.478, -82.219, 2.492, 21.534, -82.043, 4.2)
    for s in (-1, 1):
        u = 20.505 + s * 1.01
        d.block("DeepTeal", u, -82.13, 0.017, 0.089, 0.268, 2.516)
        f = d.section(frame(u, -82.142, pi / 2))
        for y in (-0.966, -0.037):
            f.block("DeepTeal", y, 0, 0.013, 0.065, 0.073, 2.472)
        for z in (0.035, 0.726, 2.41):
            f.block("DeepTeal", -0.501, 0, z, 0.985, 0.063, 0.067)
        f.block("GateGlass", -0.503, 0, 0.076, 0.898, 0.019, 2.351)
    plaque(d, 20.506, -82.237, 2.618, 2.629, 0.49, "健身房  /  FITNESS", "#fffff6", "#163940")
    d.box("MatEdge", 13.728, -82.04, 0.012, 34.833, -70.97, 0.016)
    for i in range(11):
        for j in range(6):
            d.block("WeightFloor", 14.692 + i * 1.918, -81.116 + j * 1.845, 0.016, 1.905, 1.834, 0.004)
    d.end()


def training(m):
    d = m.build("艺体楼 · 一楼训练厅", frame(z=0.5))
    d.box("GymMatte", 8.941, -101.413, 0.003, 71.617, -70.872, 0.012, 5.55)
    d.box("GymMatte", 4.964, -98.711, 0.002, 8.941, -73.971, 0.012, 5.55)
    d.box("GymMatte", 71.617, -91.585, 0.002, 75.571, -73.971, 0.012, 5.55)
    d.box("GymMatte", 71.589, -103.727, 0.002, 82.975, -91.585, 0.014)
    for x in [14.634, 22.467, 30.385, 38.689, 46.813, 55.554, 63.491, 71.288]:
        for y in [-91.691, -80.684]:
            d.block("CoolWhite", x, y, 0.001, 0.652, 0.648, 4.218)
            d.block("PaleLintel", x, y, 0.012, 0.668, 0.664, 0.851)
            d.block("GreyReveal", x, y, 0.008, 0.697, 0.683, 0.116)
            if x in (14.634, 38.689, 55.554, 63.491):
                for a in (0, -pi / 2):
                    g = d.section(frame(x, y, a))
                    g.block("DeepTeal", 0, -0.349, 0.529, 0.292, 0.033, 0.127)
                    plaque(g, 0, -0.367, 0.547, 0.217, 0.089, "← EXIT", "#e4ffea", "#126548")
        d.block("StairWhite", x, -86.151, 3.802, 0.49, 30.35, 0.408)
        d.block("CoolWhite", x, -86.267, 3.769, 0.539, 30.39, 0.084)
    # Long pipes run north to south and the skylight axes east to west.
    for i in range(16):
        x = 12.16 + i * 4.089
        d.pole("Sprinkler", x, -101.283, 3.513, x, -71.081, 3.513, 0.035, 8)
        for j in range(7):
            y = -99.308 + j * 4.343
            d.post("Sprinkler", x, y, 3.473, 0.741, 0.017, 6)
            d.post("BrassHandle", x, y, 3.406, 0.082, 0.035, 7)
            if i == 15:
                continue
            d.block("GreyGasket", x + 2.194, y, 3.952, 1.672, 0.205, 0.119)
            d.block("Lamp", x + 2.194, y, 3.922, 1.579, 0.177, 0.034)
    for y in (-99.97, -73.085):
        d.pole("Sprinkler", 11.8, y, 3.537, 73.644, y, 3.537, 0.043, 8)
    # Stop crossbeams at the outer cheek of each staircase. The two
    # intermediate landings must keep their full overhead clearance.
    for y in (-75.104, -82.333, -91.423, -96.772):
        d.box("StairWhite", 9.204, y - 0.232, 3.812, 12.325, y + 0.232, 4.193)
        d.block("Lamp", 10.446, y + 1.033, 3.928, 1.32, 0.174, 0.066)
    for x, X, y in [(9.21, 47.11, -101.299), (50.861, 71.364, -101.299), (9.194, 71.438, -70.941)]:
        d.box("PaleLintel", x, y - 0.055, 0.007, X, y + 0.05, 0.783)
    for x in (31.761, 34.858, 38.042, 41.301, 44.442, 47.289):
        line(d, x, -100.732, x, -92.177, 0.015, 0.027)
    for y in (-100.743, -92.177):
        line(d, 31.748, y, 47.29, y, 0.015, 0.027)
    for x in (33.212, 36.452, 39.722, 42.738):
        for j in range(18):
            a = j * 2 * pi / 18
            A = (j + 1) * 2 * pi / 18
            d.pole(
                "Charcoal",
                x + 0.48 * cos(a),
                -99.328 + 0.48 * sin(a),
                0.135,
                x + 0.48 * cos(A),
                -99.328 + 0.48 * sin(A),
                0.135,
                0.134,
                8,
            )
    for s in [-1, 1]:
        line(d, 31.944, -85.566 + 3.716 * s, 48.202, -85.566 + 3.716 * s, 0.016)
        line(d, 40.064 + s * 8.138, -89.292, 40.064 + s * 8.138, -81.848, 0.016)
    for i in range(8):
        if i in (5, 6):
            continue
        d.block("RallyEdge", 18.347 + 5.414 * i, -101.119, 0.004, 4.873, 0.104, 0.546)
    d.end()
    door = m.build("艺体楼 · 运动场侧门", frame(48.9425, -101.549, 0, 0.5))
    # The outside leaves occupy the two sides of the opening. The centre
    # stays clear from the top tread to the green rubber surface.
    for i in range(4):
        door.box("Plinth", -2.465, -0.963 - 0.472 * i, -0.452, 2.465, 0.248, -0.109 * i, 2.31)
    door.box("ArtsStone", -2.016, -0.146, 2.784, 2.016, 0.119, 4.177)
    door.box("Eaves", -2.555, -1.389, 3.197, 2.559, 0.262, 3.356)
    door.block("GreyGasket", 0, -0.589, 2.735, 2.71, 1.316, 0.092)
    for s in (-1, 1):
        door.block("ArtsStone", 1.659 * s, 0, 0, 0.648, 0.247, 2.795)
        door.block("ArtsPink", 2.013 * s, 0, 0, 0.165, 0.357, 3.219)
        g = door.section(frame(1.296 * s, -0.012, pi / 2))
        for u in (-1.274, -0.079):
            g.block("Frame", u, 0, 0.004, 0.064, 0.087, 2.715)
        for h in (0.051, 1.169, 2.677):
            g.block("Frame", -0.668, 0, h, 1.249, 0.078, 0.052)
        g.block("ClearPane", -0.665, 0, 0.098, 1.162, 0.022, 2.573)
    door.block("Frame", 0, -0.019, 2.646, 2.631, 0.118, 0.085)
    door.block("ExitGreen", 0, -0.62, 2.766, 0.613, 0.142, 0.162)
    plaque(door, 0, -0.693, 2.774, 0.497, 0.138, "安全出口", "#f2fff2", "#258258", lit=True)
    door.end()


def badminton(m):
    # The two window bands and the hanging lights need the full clear
    # height of the hall. Retain the outline and pitch breaks of the hip roof.
    mesh = m.primitives[26]
    for p in mesh["primitives"]:
        a = p["attributes"]
        pos = m.arr(a["POSITION"]).copy()
        pos[:, 1] = 31.11 + (pos[:, 1] - 26.64) * 0.55
        a["POSITION"] = m.store(pos)
        n = m.arr(a["NORMAL"]).copy()
        n[:, 1] /= 0.55
        n /= np.maximum(0.0001, np.linalg.norm(n, axis=1)[:, None])
        a["NORMAL"] = m.store(n)
    m.trim(161, frame(), lambda k, x, y, z, l, h: z > 26.25)
    d = m.build("艺体楼 · 羽毛球馆木地板与窗墙", frame(z=23.18))
    b = d.box
    b("Maple", 13.11, -101.435, 0.007, 71.514, -70.853, 0.027, 2.74)
    courts = [17.289 + i * 8.337 for i in range(7)]
    for sign in (-1, 1):
        y = -86.145 + sign * 13.722
        for row in (8.714, 13.045):
            d.block("CourtTrim", 42.311, -86.145 + sign * row, 0.026, 57.83, 0.065, 0.007)
        for i, x in enumerate(courts, 1):
            f = d.section(frame(x, -86.145 + sign * 9.66, pi if sign == 1 else 0))
            f.post("CourtTrim", 0, 0, 0.027, 0.007, 0.637, 32)
            # White inlaid figures, readable from the corresponding sideline.
            for k in ("bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc")[i - 1]:
                u, v, w, h = {
                    "a": (0, 0.281, 0.353, 0.055),
                    "b": (0.151, 0.14, 0.055, 0.308),
                    "c": (0.151, -0.14, 0.055, 0.313),
                    "d": (0, -0.281, 0.353, 0.055),
                    "e": (-0.151, -0.14, 0.055, 0.312),
                    "f": (-0.151, 0.14, 0.055, 0.311),
                    "g": (0, 0, 0.353, 0.052),
                }[k]
                f.block("WhiteStripe", u, v, 0.034, w, h, 0.004)
            g = d.section(frame(x, y))
            for j in (-1, 0, 1):
                g.block("Maple", 0, j * 0.139, 0.451, 3.271, 0.132, 0.066, 1.94)
            for j in (-1, 1):
                g.block("DeepTeal", 1.194 * j, 0, 0.027, 0.085, 0.422, 0.429)
    # Outline follows the actual offset southeast bay, rather than a box.
    outline = [
        (4.8, -98.851),
        (8.93, -98.851),
        (8.93, -101.563),
        (71.65, -101.563),
        (71.65, -103.831),
        (83.05, -103.831),
        (83.05, -91.348),
        (75.759, -91.348),
        (75.759, -73.41),
        (71.592, -73.41),
        (71.592, -70.712),
        (8.962, -70.712),
        (8.962, -73.43),
        (4.8, -73.43),
    ]
    for p, q in zip(outline, outline[1:] + [outline[0]]):
        x, y = p
        X, Y = q
        L = hypot(X - x, Y - y)
        g = d.section(frame(x, y, atan2(Y - y, X - x)))
        g.box("ArtsPink", 0, -0.102, 0, L, 0.162, 0.38)
        g.box("Porcelain", 0, -0.152, 7.64, L, 0.162, 7.97)
        g.box("ArtsPink", 0, -0.135, 7.222, L, 0.12, 7.65)
        N = max(1, round(L / 5.012))
        for j in range(N):
            u = j * L / N
            v = (j + 1) * L / N
            g.block("Porcelain", u, -0.012, 0, 0.328, 0.449, 7.912)
            g.block("ArtsPink", u, 0.208, 0.382, 0.265, 0.129, 6.954)
            if L > 25 and 10.0 <= (x + u * cos(atan2(Y - y, X - x))) < 73:
                g.block("Porcelain", u, 0.331, 0.027, 0.433, 0.537, 7.777)
                g.block("DeepTeal", u, 0.381, 0.029, 0.481, 0.61, 1.15)
                g.block("BrassHandle", u, 0.381, 1.172, 0.495, 0.623, 0.048)
            for rise, z, count in [(0.363, 3.207, 1), (3.597, 7.225, 3)]:
                g.box("ClearPane", u + 0.15, -0.006, rise, v - 0.156, 0.027, z)
                for i in range(count + 1):
                    g.block(
                        "Frame", u + 0.165 + i * (v - u - 0.33) / count, 0, rise, 0.059, 0.093, z - rise
                    )
                for t in (rise, z):
                    g.block("Frame", (u + v) * 0.5, 0, t, v - u - 0.297, 0.102, 0.058)
            g.box("Porcelain", u, 0.134, 3.224, v, -0.15, 3.587)
            for t in (2.562, 5.52):
                g.box("Frame", u, 0.05, t, v, -0.036, t + 0.048)
            for t in (0.435, 0.617):
                g.pole("Brushed", u, 0.228, t, v, 0.228, t, 0.023, 6)
            g.post("Brushed", (u + v) / 2, 0.228, 0.36, 0.28, 0.021, 6)
    for x, y, X, Y in [
        (4.798, -98.851, 8.928, -73.43),
        (8.928, -101.523, 71.62, -70.683),
        (71.62, -103.831, 83.047, -91.348),
        (71.62, -91.348, 75.758, -73.41),
    ]:
        b("StairWhite", x, y, 7.836, X, Y, 7.909)
    for i in range(12):
        x = 11.835 + i * 5.361
        for h in (7.069, 7.769):
            d.block("Truss", x, -86.181, h, 0.096, 30.187, 0.081)
        for j in range(14):
            y = -101.28 + j * 2.16
            d.pole("Truss", x, y, 7.102, x, y + 1.09, 7.781, 0.033, 6)
            d.pole("Truss", x, y + 1.09, 7.781, x, y + 2.161, 7.102, 0.033, 6)
        for j in range(6):
            y = -98.179 + j * 4.812
            d.block("Truss", x, y, 7.753, 5.36, 0.084, 0.071)
            for t in (-1, 1):
                d.post("GreyGasket", x, y + 1.19 * t, 6.405, 1.391, 0.017, 5)
            d.block("GreyGasket", x, y, 6.347, 0.212, 3.466, 0.109)
            d.block("Lamp", x, y, 6.318, 0.167, 3.391, 0.033)
    f = d.section(frame(74.792, -85.448, -pi / 2))
    f.block("Felt", 0, 0, 0.008, 10.851, 0.241, 3.238)
    for z in (0.22, 3.067):
        f.block("BrassHandle", 0, -0.126, z, 10.847, 0.026, 0.05)
    plaque(f, 0, -0.136, 1.479, 4.998, 1.075, "羽 毛 球 馆", "#f7f3dd", "#163630")
    plaque(f, 0, -0.137, 0.938, 4.265, 0.376, "BADMINTON   HALL", "#f7f3dd", "#163630")
    d.end()
    d = m.build("艺体楼 · 双打场与球网")
    d.block("CourtTrim", 0, 0, 0.001, 7.612, 16.21, 0.011)
    d.block("ShuttleGreen", 0, 0, 0.012, 6.944, 15.292, 0.009)
    for s in (-1, 1):
        for x in [s * 2.59, s * 3.05]:
            line(d, x, -6.7, x, 6.7, 0.025, 0.041)
        for y in [s * 1.98, s * 5.94, s * 6.70]:
            line(d, -3.05, y, 3.05, y, 0.025, 0.041)
        line(d, 0, 1.98 * s, 0, 6.717 * s, 0.025, 0.041)
        d.block("GreyGasket", 3.178 * s, 0, 0.025, 0.385, 0.47, 0.166)
        d.post("SteelBlue", 3.14 * s, 0, 0.191, 1.406, 0.042, 8)
        d.block("RallyBlue", 3.14 * s, 0, 0.19, 0.268, 0.269, 0.085)
    net(d, 6.305, 0.773, 0.772, "GreyGasket", 0.075)
    d.end([frame(x, -86.145, 0, 23.207) for x in courts])


def stair_towers(m):
    """Two mirrored flights, entered from the central hall and turning by the west windows."""
    levels = (0.50, 4.92, 9.34, 12.80, 16.26, 19.72, 23.18)
    width, run, depth = 1.99, 3.39, 5.40
    centre = 6.977
    m.remove(145, 146)
    for side, lip, name in [(1, -92.44, "西南折返梯"), (-1, -80.30, "西北折返梯")]:
        # In the original file these voids ran across the short side of the
        # lobby. Replace the surrounding slab strips as well as the railing.
        origin = frame(centre, lip, 0 if side == 1 else pi)
        lo, hi = sorted(((4.89 - centre) * side, (10.73 - centre) * side))
        m.opening(144, origin, (lo, -5.73, 4.317), (hi, 0.22, 24.31))
        for mid in range(148, 153):
            m.trim(
                mid,
                origin,
                lambda k, x, y, z, l, h: (
                    (abs(x) < 2.09) & (y < 0) & (y > -5.5)
                    if k in (m.mat["Lamp"], m.mat["Aluminium"])
                    else False
                ),
            )
        tower = m.build("艺体楼 · " + name, origin)
        t = side * (width + 0.092)
        for i, z in enumerate(levels):
            last = i == 6
            H = 3.18 if last else levels[i + 1] - z
            d = tower.section(frame(z=z))
            b = d.box
            if i:
                b("FloorTile", lo, -5.73, -0.21, hi, -depth, 0)
                b("FloorTile", lo, 0, -0.21, hi, 0.22, 0)
                b("FloorTile", lo, -depth, -0.21, -width, 0, 0)
                b("FloorTile", width, -depth, -0.21, hi, 0, 0)
            for code, h1, h2 in (
                ("PaleLintel", 0, 0.921),
                ("DeepTeal", 0.921, 0.97),
                ("StairWhite", 0.97, H),
            ):
                d.wall(code, t, -depth, t, 0.021, h1, h2, 0.176)
                d.wall(code, -side * width, -depth - 0.076, t, -depth - 0.076, h1, h2, 0.16)
            d.block("Brushed", t, 0.025, 0, 0.184, 0.042, H)
            if i:
                f = d.section(frame(t, -0.54, side * pi / 2))
                plaque(f, 0, -0.094, 1.257, 0.624, 0.42, str(i + 1) + "F", "#edfff5", "#103c40")
            if last:
                b("StairWhite", -width, -depth, H - 0.123, width, 0, H)
                rail(d, side * 0.085, 0.018, 0, side * width, 0.018, 0, 1.042, 0.91, 0.033, cap="DeepTeal")
                continue
            dogleg(d, H, width, 0, run, depth, depth, 11, side, False, "DeepTeal")
            for s in (1, -1):
                x = s * side * (width - 0.119)
                a = 0 if s > 0 else H
                d.pole("Brushed", x, -0.102, a + 0.917, x, -run, H * 0.5 + 0.917, 0.035)
                for k in (0.08, 0.44, 0.78, 0.972):
                    h = a + 0.917 + (H * 0.5 - a) * k
                    d.pole("Brushed", x, -run * k, h, x + s * side * 0.131, -run * k, h - 0.056, 0.021)
            # Mid-landing guard in front of the stair window and a light underneath.
            u = -side * (width - 0.075)
            v = -(run + depth) / 2
            d.post("Silver", u, v, H * 0.5, 0.986, 0.035, 7)
            for dz in (0.407, 0.936):
                d.pole("DeepTeal", u, -depth + 0.095, H * 0.5 + dz, u, -run - 0.051, H * 0.5 + dz, 0.031)
            d.block("RoomStrip", 0, v, H * 0.5 - 0.252, 1.078, 0.199, 0.054)
        tower.end()


def build(m):
    mat = m.material("GymMatte", "348965")
    # Subtle aggregate from the supplied model, tinted to match the rubber mat.
    stock = m.g["materials"][m.mat["Plinth"]]["pbrMetallicRoughness"]
    m.g["materials"][mat]["pbrMetallicRoughness"]["baseColorTexture"] = deepcopy(stock["baseColorTexture"])
    m.material("Truss", "d0dbe3")
    m.material("SteelBlue", "8198ab")
    m.material("ExitGreen", "2c9760")
    m.material("WeightFloor", "2d5846")
    m.material("MatEdge", "152d29")
    m.material("PaleLintel", "c1d4cc")
    m.material("RallyEdge", "133459")
    m.material("RallyBlue", "194977")
    m.material("Sprinkler", "8f1d24")
    m.material("WhiteStripe", "f5f4e1")
    m.material("CourtTrim", "0b473c")
    m.material("ShuttleGreen", "258877")
    m.remove(147, 153, 160)
    m.trim(164, frame(), lambda k, x, y, z, l, h: (z < 4) | (z > 22.98))
    for mid in (154, 161):
        m.opening(mid, frame(), (46.925, -102.698, 0.352), (50.96, -100.772, 4.484))
    m.material("StairWhite", "e0e5e6")
    stair_towers(m)
    training(m)
    fitness(m)
    ping_pong(m)
    badminton(m)
