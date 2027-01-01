"""North walkways in the coordinate frame of the two Houde wings."""

from building import *
from joinery import *
from grounds import streetlamp

o = frame(-94, 182, 0.402790949)
paths = json.loads(Path(__file__).with_name("slopes.json").read_text())


def tree(d, x, y, h, i, scale=2.72, slim=0.93, white=True):
    t = scale * (0.947 + 0.103 * sin(2.736 * i))
    d.reuse(104 + i % 5, x, y, i * 1.711, h, [slim * t, t, slim * t])
    if white:
        d.post("CoolWhite", x, y, h - 0.034, 1.06, slim * t * 0.113, 8, slim * t * 0.088)


def shrub(d, x, y, h, w=0.657, H=0.89, phase=0):
    # Shift the shoulder of each clipped bush to avoid uniform rows.
    a = phase * 0.571
    col = ["TrimLeaf", "Hedge", "PaleLeaf", "Foliage", "Greens"][phase % 5]

    def ring(i, j):
        u = a + (i + 0.32 * j) * pi / 3
        s = (0.57, 0.98, 0.729, 0.286)[j] * w
        return (x + s * cos(u), y + s * sin(u), h + (0.0, 0.361, 0.868, 1)[j] * H)

    for j in range(3):
        for i in range(6):
            v = [ring(i, j), ring(i + 1, j), ring(i + 1, j + 1), ring(i, j + 1)]
            d.face(col, v[:3])
            d.face(col, [v[0], v[2], v[3]])
    d.face(col, [ring(i, 3) for i in range(6)])


def fence(d, x, y, X, Y, h, H=2.445, solid=True, panels=3.052):
    l = hypot(X - x, Y - y)
    g = d.section(frame(x, y, atan2(Y - y, X - x), h))
    n = max(1, round(l / panels))
    if solid:
        g.block("Eaves", l / 2, 0, -0.15, l, 0.276, 0.335)
        for i in range(1 + round(l / 0.177)):
            g.block("IronFence", i * l / round(l / 0.177), 0, 0.134, 0.041, 0.048, H - 0.22)
        for h in [0.223, H * 0.79, H - 0.074]:
            g.block("IronFence", l / 2, 0, h, l, 0.102, 0.051)
    else:
        for h in (0, H * 0.45, H):
            g.block("WirePost", l / 2, 0, h, l, 0.042, 0.033)
        g.face("Links", [(0, 0, 0.019), (l, 0, 0.019), (l, 0, H), (0, 0, H)])
    for i in range(n + 1):
        g.block("IronFence" if solid else "WirePost", i * l / n, 0, -0.08, 0.086, 0.086, H + 0.155)


def roads(m):
    # Replace the sloping concrete shortcut with both arms of the walk,
    # including the junction behind the library and the hairpin by the gym.
    m.remove(59)
    # Keep old plantings outside the new road verges. The original file
    # contains low crowns at road height in the raised north precinct.
    strips = np.asarray([p for run in paths for p in run])

    def road_clearance(x, y, h):
        return bool(
            np.any(((strips[:, 0] - x) ** 2 + (strips[:, 1] - y) ** 2) < (strips[:, 3] + 3.26) ** 2)
        )

    m.remove_near(range(104, 109), o, road_clearance)
    d = m.build("西侧林荫路 · 图书馆支路与体育馆环路", o)
    for j, path in enumerate(paths):
        a = None
        prev = None
        for i, (x, y, h, w) in enumerate(path):
            u, v = path[max(0, i - 1)][:2]
            U, V = path[min(len(path) - 1, i + 1)][:2]
            yaw = atan2(V - v, U - u)
            r = -sin(yaw)
            s = cos(yaw)

            def p(dist, z=0):
                return (x + r * dist, y + s * dist, h + z)

            # Offset seams into the lower road slab to avoid coplanar faces.
            crown = 0.012 + 0.004 * (j % 3)
            b = [
                p(-w, crown),
                p(w, crown),
                p(-w, -0.127),
                p(w, -0.127),
                p(-w + 0.101, crown + 0.008),
                p(-w + 0.167, crown + 0.008),
                p(w - 0.101, crown + 0.008),
                p(w - 0.167, crown + 0.008),
                p(-w, -4.227),
                p(w, -4.227),
            ]
            if a:
                for v1, v2, col in [
                    (1, 0, "Asphalt"),
                    (2, 0, "Eaves"),
                    (3, 1, "Eaves"),
                    (5, 4, "StoneWhite"),
                    (6, 7, "StoneWhite"),
                    (8, 2, "Limestone"),
                    (9, 3, "Limestone"),
                ]:
                    d.face(col, [a[v1], a[v2], b[v2]])
                    d.face(col, [a[v1], b[v2], b[v1]])
            a = b
            if i % 2 == 0 or i == len(path) - 1:
                if j == 1 or j == 2 or (j == 0 and i > 27) or (j == 3 and i < 10):
                    for side in ([-1] if j == 3 else [1, -1]):
                        if j == 2 and (i < 10 or i > len(path) - 5):
                            continue
                        if j == 0 and i > len(path) - 5:
                            continue
                        if j == 1 and (i < 5 or i > len(path) - 4):
                            continue
                        q = p((w + 0.102) * side)
                        if prev and side in prev:
                            rail(d, *prev[side], *q, 0.946, 1.841, 0.031, "StoneWhite")
                        if prev == None:
                            prev = {}
                        prev[side] = q
            if j != 3 and i % 15 == 5 and i < len(path) - 5:
                u, v, _ = p(w + 0.537)
                streetlamp(d, u, v, h, yaw - pi / 2)
            if j == 0 and i % 6 == 1 and i < 68:
                for side in [1, -1]:
                    u, v, _ = p(side * (w + 2.337))
                    tree(d, u, v, max(0.036, h - 0.255), i + (1 if side == 1 else 4), 2.65, 0.806)
            if (j == 0 and i < 72 or j == 1 and 7 < i < 45) and i % 2 == 0:
                for side in [-1, 1]:
                    if j == 1 and side < 0 and 10 < i < 27:
                        continue
                    u, v, _ = p(side * (w + 1.038))
                    shrub(d, u, v, max(0.0, h - 0.414), 1.214, 1.32 + 0.542 * cos(i), i)
    # Campus fence, covered parking and the narrow strip between fence and hall.
    b = d.box
    b("Limestone", -17.778, 110.696, -0.445, 55.719, 175.988, 6.549)
    b("Asphalt", -17.49, 166.905, 6.548, 55.498, 175.865, 6.606)
    b("Asphalt", -17.603, 111.392, 6.548, -14.011, 166.937, 6.602)
    b("Asphalt", 50.262, 109.671, 6.549, 55.591, 166.962, 6.607)
    b("Asphalt", -17.696, 110.649, 6.55, -14.005, 112.6, 6.609)
    fence(d, -17.437, 113.934, -17.437, 175.819, 6.525, 2.554)
    fence(d, -17.437, 175.819, 55.486, 175.819, 6.525, 2.554)
    fence(d, 55.486, 175.819, 55.486, 100.178, 6.525, 2.584)
    # The service lane turns before the railings, not into the shed.
    for x1, x2 in [(53.685, 55.331), (-17.432, -16.988)]:
        b("Garden", x1, 111.766, 6.593, x2, 168.806, 6.711)
    for i in range(12):
        y = 113.804 + 4.743 * i
        tree(d, 54.429, y, 6.666, i, 3.572, 0.446)
        if i % 2 == 0:
            streetlamp(d, 50.385, y - 0.875, 6.596, 0)
            streetlamp(d, -13.565, y + 0.374, 6.592, pi)
        if i < 10:
            tree(d, -18.516, y, 6.104, i + 2, 2.991, 0.729)
        for j in range(5):
            for x in [54.02, -17.219]:
                shrub(d, x, y - 2.26 + j * 0.948, 6.681, 0.636, 0.534 + 0.27 * abs(cos(j + i)), i * 3 + j)
    for x, y in [(50.905, 151.923), (50.905, 144.667), (50.905, 125.418)]:
        d.block("SlateWall", x, y, 6.604, 0.326, 0.326, 0.047)
        for j in range(4):
            d.post(
                "CanopyRed" if j % 2 == 0 else "StoneWhite",
                x,
                y,
                6.648 + 0.137 * j,
                0.14,
                0.143 - 0.031 * j,
                8,
                0.111 - 0.031 * j,
            )
    for i in range(9):
        x = -13.838 + 7.711 * i
        tree(d, x, 175.435, 6.59, i, 3.44, 0.828)
    d.end()
    d = m.build("体育馆东侧 · 格栅窗、南北门和入口柱廊", o)
    for i in range(10):
        y = 114.989 + 5.391 * i
        d.block("Frost", 50.481, y, 6.69, 0.046, 4.396, 3.763)
        for j in range(8):
            d.block("IronFence", 50.541, y - 2.174 + 0.621 * j, 6.692, 0.13, 0.091, 3.914)
        for z in [6.734, 7.683, 9.468, 10.516]:
            d.block("IronFence", 50.551, y, z, 0.153, 4.442, 0.079)
        d.block("Eaves", 50.832, y, 10.539, 1.382, 5.465, 0.189)
        d.block("Lamp", 50.818, y, 10.496, 0.221, 1.231, 0.079)
    for y, a in [(111.434, 0), (167.516, pi)]:
        g = d.section(frame(19.1, y, a, 6.611))
        for k in range(6):
            # Leave the existing central opening and basketball hall intact.
            x = -11.69 + k * 5.982
            if a and x > 6:
                continue
            g.block("Frost", x, 0, 0.144, 4.943, 0.03, 3.484)
            for j in range(7):
                g.block("Aluminium", x - 2.464 + j * 0.821, -0.03, 0.135, 0.078, 0.113, 3.517)
            for z in [0.148, 1.335, 2.903, 3.642]:
                g.block("Aluminium", x, -0.05, z, 4.987, 0.116, 0.052)
            g.block("GreyTile", x + 2.915, -0.303, 0.003, 0.733, 1.167, 3.847)
            g.block("Eaves", x, -0.557, 3.833, 6.01, 1.784, 0.166)
            g.block("Lamp", x, -0.701, 3.793, 1.327, 0.224, 0.066)
    d.end()
    d = m.build("体育馆北侧 · 蓝顶车棚与隔栏", o.turn(-11.216, 171.345, 0, 6.616))
    for x in range(0, 55, 3):
        for y in (0, 3.204):
            d.block("DarkFrame", x, y, 0, 0.091, 0.091, 3.496 if y == 0 else 4.023)
        d.pole("DarkFrame", x, 0, 3.316, x, 3.204, 3.83, 0.063, 5)
    d.block("SlateWall", 27, 1.601, -0.033, 54, 3.213, 0.045)
    for i in range(8):
        y = -0.334 + 0.522 * i
        h = 3.465 + y * 0.134
        d.face(
            "PavilionRoof",
            [
                (-0.397, y, h),
                (54.436, y, h),
                (54.436, y + 0.53, h + 0.072),
                (-0.397, y + 0.53, h + 0.072),
            ],
        )
        d.block("DarkFrame", 27, y, h - 0.075, 54.843, 0.049, 0.081)
    for j in [-0.367, 3.844]:
        d.block("PavilionRoof", 27, j, 3.269 + j * 0.134, 54.941, 0.128, 0.197)
    d.block("Metal", 27, 0.018, 0.239, 54, 0.067, 2.369)
    for z in [0.187, 0.693, 0.916, 2.596, 3.411]:
        d.block("Aluminium", 27, -0.059, z, 54, 0.063, 0.062)
    for i in range(360):
        d.block("DarkFrame", i * 0.15, -0.037, 0.225, 0.034, 0.026, 2.357)
    for x in [0, 54]:
        for y in np.arange(0, 3.226, 0.153):
            d.block("DarkFrame", x, y, 0.1, 0.056, 0.031, 2.618)
    for x in [-1.238, 54.778]:
        d.block("SlateWall", x, 1.387, 0.0, 1.073, 1.004, 0.763)
        d.block("CanopyRed", x, 1.397, 0.718, 1.092, 1.03, 0.104)
    d.end()


def terraces(m):
    m.remove(51, 79)
    m.opening(49, o, (-14.023, 69.82, 2.992), (54.303, 110.084, 11.44))
    d = m.build("图书馆与体育馆 · 展翼平台和双段石阶", o)
    b = d.box
    # Retaining walls. Keep the full breadth of the first landing open.
    b("Limestone", -14.211, 71.903, 0.05, 11.657, 88.237, 4.003)
    b("Court", -14.301, 71.84, 4.002, 11.736, 88.304, 4.044)
    b("GreyTile", -16.843, 74.44, 0.15, -13.981, 79.53, 3.927)
    b("Asphalt", -14.169, 74.497, 4.012, 11.734, 79.164, 4.063)
    b("Limestone", -14.039, 93.93, 0.238, 11.858, 110.047, 6.567)
    b("Limestone", 11.788, 98.163, 0.239, 55.69, 110.361, 6.547)
    b("Court", -14.044, 93.901, 6.564, 11.924, 110.188, 6.611)
    b("Court", 11.724, 98.137, 6.54, 55.74, 110.293, 6.609)
    b("Court", -14.131, 110.093, 6.518, 50.918, 111.94, 6.608)
    for y, h, end, top, n, x, X in [
        (69.345, 2.936, 71.911, 4.045, 7, 2.13, 8.054),
        (88.201, 4.045, 93.972, 6.615, 16, -7.885, 6.252),
    ]:
        run = (end - y) / n
        for i in range(n):
            z = h + (i + 1) * (top - h) / n
            u = y + i * run
            b("StepStone", x, u, 0.261, X, u + run + 0.013, z)
            b("Sill", x, u - 0.008, z - 0.043, X, u + 0.071, z + 0.004)
            for l, r in [(-14.046, x), (X, 9.122 if n == 7 else 11.749)]:
                b("PeachDeep", l, u, 0.236, r, u + run + 0.008, z + 0.216)
                b("Eaves", l, u, z + 0.207, r, u + run + 0.008, z + 0.291)
                b("Garden", l + 0.172, u + 0.016, z + 0.287, r - 0.157, u + run, z + 0.315)
                if i % 3 == 1 and r - l > 1.8:
                    for k in range(5):
                        shrub(
                            d,
                            l + 0.58 + (k + 0.06) * (r - l - 1.09) / 4,
                            u,
                            z + 0.253,
                            0.901,
                            0.77 + 0.231 * sin(k + i),
                            i + k,
                        )
    # Right-hand flight down from library level to the tennis lane.
    for i in range(7):
        b("StepStone", 11.706 + i * 0.317, 73.977, 2.919, 12.033 + i * 0.317, 78.82, 4.045 - i * 0.156)
    for u, v, x, w in [(71.895, 73.973, 11.573, 11.577), (78.79, 87.942, 11.576, 11.573)]:
        rail(d, x, u, 4.031, w, v, 4.031, 1.001, 1.199, 0.038, "StoneWhite")
    for y, Y in [(71.984, 74.368), (80.36, 88.251)]:
        rail(d, -13.946, y, 4.034, -13.946, Y, 4.034, 1.057, 1.183, 0.036, "StoneWhite")
    rail(d, -13.854, 94.187, 6.613, -13.854, 110.496, 6.613, 1.027, 1.23, 0.038, "StoneWhite")
    rail(d, 11.467, 94.098, 6.6, 11.467, 98.473, 6.6, 1.033, 1.247, 0.036, "StoneWhite")
    for j in range(4):
        y = 79.648 + j * 2.316
        if j & 1 == 0:
            tree(d, 10.54, y, 4.051, j + 1, 3.39, 0.81)
        for k in range(3):
            shrub(d, 10.861, y + k * 0.731, 4.069, 0.653, 0.71 + (j % 2) * 0.164, j + k)
    for j in range(6):
        x = -10.078 if j < 3 else 0.02
        y = 64.46 + (j % 3 - 1) * 2.991
        d.block("PeachDeep", x, y, 2.942, 3.941, 2.989, 0.292)
        d.block("Eaves", x, y, 3.229, 4.021, 2.979, 0.102)
        d.block("Garden", x, y, 3.306, 3.878, 2.833, 0.083)
        for i in range(3):
            for k in range(4):
                shrub(
                    d,
                    x - 1.422 + 0.971 * k,
                    y - 0.978 + i,
                    3.358,
                    0.717,
                    0.528 + 0.147 * sin(k + j),
                    k + i + j,
                )
        if j % 3 == 0:
            tree(d, x, y, 3.353, 3 + j, 2.428, 0.9)
    # A fluted stone monolith with two upward-facing wings.
    g = d.section(frame(-1.962, 73.057, pi, 4.044))
    g.block("Limestone", 0, 0, 0, 2.326, 1.527, 0.229)
    g.block("StoneWhite", 0, 0, 0.211, 1.567, 1.07, 0.268)
    g.block("CoolWhite", 0, 0, 0.439, 1.243, 0.82, 1.962)
    for i in range(18):
        g.block("Curb", 0, -0.416, 0.577 + i * 0.092, 0.853, 0.012, 0.021)
    for s in [-1, 1]:
        for j in range(13):
            u = j / 13
            half = 0.588 + 1.669 * u
            z = 2.254 + u * 1.81
            g.block("StoneWhite", s * half, 0, z, 1.284, 0.823, 0.205)
            g.block("Curb", s * half, -0.415, z, 0.872, 0.013, 0.018)
        for j, t in enumerate(["严谨", "勤奋"] if s < 0 else ["求实", "创新"]):
            plaque(
                g,
                s * (1.993 - j * 0.277),
                -0.437,
                3.813 - 0.34 * j,
                0.741,
                0.34,
                t,
                "#555654",
                "#efede9",
                "simkai.ttf",
            )
    d.end()
    d = m.build("体育馆南侧 · 短跑道与网球场上沿", o)
    b = d.box
    b("Racetrack", -10.805, 101.839, 6.599, 50.29, 109.298, 6.635)
    for i in range(7):
        y = 101.877 + i * 1.228
        b("StoneWhite", -10.769, y, 6.635, 50.254, y + 0.052, 6.644)
    b("Eaves", 11.819, 98.192, 6.609, 54.981, 100.705, 6.86)
    b("Garden", 11.952, 98.35, 6.852, 54.841, 100.557, 6.912)
    for j in range(8):
        x = 12.991 + j * 5.569
        tree(d, x, 99.22, 6.873, 3 * j, 2.957, 0.818)
        for k in range(6):
            if x + k * 0.894 > 54.71:
                continue
            for p in [0, 1]:
                shrub(
                    d,
                    x + k * 0.894,
                    99.116 + p * 0.829,
                    6.88,
                    0.726 + 0.31 * (1 - p),
                    0.829 + 0.527 * (1 - p) + 0.21 * sin(j + k),
                    9 * j + k + p,
                )
    for y in (109.821,):
        b("Asphalt", 50.191, y - 0.726, 6.605, 55.723, 111.304, 6.631)
    d.end()


def tennis(m):
    d = m.build("网球场 · 两场地、球网、围网与入口", o)
    b = d.box
    b("Court", 11.926, 65.16, 2.814, 54.042, 98.145, 2.953)
    b("BrickCourt", 14.238, 65.88, 2.947, 49.711, 97.037, 3.012)
    b("BrickCourt", 11.883, 67.184, 2.944, 14.252, 71.921, 3.013)
    for y in [73.851, 89.028]:
        x = 31.819
        d.block("Tennis", x, y, 3.011, 23.825, 11.107, 0.014)
        for a in [-1, 1]:
            d.block("StoneWhite", x + a * 11.891, y, 3.024, 0.06, 11.151, 0.008)
            d.block("StoneWhite", x + a * 6.41, y, 3.026, 0.046, 8.214, 0.008)
            for v in [4.11, 5.492]:
                d.block("StoneWhite", x, y + a * v, 3.025, 23.798, 0.053, 0.009)
            d.post("IronFence", x, y + a * 6.311, 3.024, 1.103, 0.074, 8)
            d.block("IronFence", x, y + a * 6.313, 3.025, 0.194, 0.189, 0.127)
            d.face(
                "Nylon",
                [(x, y, 3.045), (x, y + a * 6.312, 3.045), (x, y + a * 6.312, 4.094), (x, y, 3.951)],
            )
            d.pole("StoneWhite", x, y, 3.951, x, y + a * 6.312, 4.091, 0.033, 6)
        d.block("StoneWhite", x, y, 3.025, 12.838, 0.041, 0.009)
        d.block("StoneWhite", x, y, 3.03, 0.065, 0.054, 0.928)
    for x, y, X, Y in [
        (13.312, 65.841, 49.744, 65.841),
        (49.744, 65.841, 49.744, 97.154),
        (49.744, 97.154, 14.248, 97.154),
        (14.248, 97.154, 14.248, 72.016),
        (14.248, 72.016, 13.312, 72.016),
        (13.312, 72.016, 13.312, 70.481),
        (13.312, 68.365, 13.312, 65.842),
    ]:
        fence(d, x, y, X, Y, 3.012, 4.483, False)
    g = d.section(frame(13.328, 69.435, -pi / 2, 2.966))
    for s in (-1, 1):
        g.block("IronFence", s * 1.065, 0, 0, 0.119, 0.128, 3.645)
    g.block("IronFence", 0, 0, 2.582, 2.122, 0.111, 0.117)
    g.block("Spruce", 0, 0, 2.742, 1.821, 0.067, 0.525)
    plaque(g, 0, -0.04, 2.776, 1.681, 0.447, "网 球 场", "#ffffff", "#008867")
    g.block("IronFence", 0, 0, 3.544, 2.121, 0.119, 0.092)
    for i in range(2):
        y = 67.261 + i * 4.126
        for j in range(5):
            x = 15.571 + j * 0.681
            for r in [-1, 1]:
                for s in [-1, 1]:
                    d.block("Aluminium", x + s * 0.218, y + r * 0.182, 3.013, 0.039, 0.039, 0.487)
            d.block("TimberLight", x, y, 3.468, 0.635, 0.509, 0.082)
            d.block("TimberLight", x, y - 0.238, 3.545, 0.64, 0.077, 0.401)
        for j in [0, 1]:
            d.block("BlueStool", x + 0.72 + j * 0.531, y, 3.013, 0.34, 0.344, 0.423)
            d.block("PinkStool", x + 0.72 + j * 0.531, y, 3.4, 0.395, 0.382, 0.086)
    for i in range(6):
        y = 68.682 + i * 5.441
        tree(d, 52.034, y, 2.945, i, 3.251, 0.893)
        for k in range(5):
            shrub(d, 50.843, y + k * 0.942 - 1.9, 2.956, 0.981, 1.433 + k * 0.126, i + k)
    for i in range(3):
        d.reuse(109, 18.898 + i * 8.147, 65.058, 1.51 * i, 2.945, [2.196, 2.751, 2.196])
    fence(d, 54.005, 65.072, 54.005, 98.003, 2.928)
    d.end()


def build(m):
    for name, col in [
        ("IronFence", "15202a"),
        ("DarkFrame", "55626b"),
        ("WirePost", "495b60"),
        ("Tennis", "236752"),
        ("BrickCourt", "964938"),
        ("Racetrack", "bd4938"),
        ("BlueStool", "244692"),
        ("PinkStool", "c63878"),
    ]:
        m.material(name, col)
    for name, col in [("Links", "46585e"), ("Nylon", "172331")]:
        k = m.material(name, col)
        material = m.g["materials"][k]
        material["alphaMode"] = "BLEND"
        material["pbrMetallicRoughness"]["baseColorFactor"][3] = 0.28
    arches(m)
    terraces(m)
    roads(m)
    tennis(m)


def arches(m):
    d = m.build("厚德楼 · 三拱门两侧台阶", o)
    for s in (-1, 1):
        l, X = sorted((s * 8.465, s * 13.598))
        for mid in (48, 54):
            m.opening(mid, o, (l, 18.001, 2.154), (X, 20.982, 5.978))
        for y in (17.961, 21.03):
            d.block("Peach", s * 10.751, y, 2.16, 3.334, 0.107, 3.905)
            d.block("Porcelain", s * 10.741, y, 2.16, 3.335, 0.133, 0.156)
        d.block("Chalk", s * 10.73, 19.49, 5.906, 3.381, 3.094, 0.118)
        d.block("RoomStrip", s * 10.716, 19.481, 5.827, 0.534, 0.416, 0.078)
        d.block("FloorTile", s * 10.837, 19.493, 2.115, 4.215, 2.976, 0.355)
        d.block("FloorTile", s * 12.782, 19.493, 2.216, 1.162, 2.936, 0.253)
        for j in range(2):
            d.block("StepStone", s * (8.29 + j * 0.327), 19.496, 2.139, 0.353, 2.919, 0.171 + j * 0.161)
            d.block("Sill", s * (8.156 + j * 0.327), 19.496, 2.286 + j * 0.161, 0.061, 2.922, 0.032)
        for t in (-1, 1):
            y = 19.49 + t * 1.272
            d.pole("Silver", s * 7.92, y, 3.017, s * 9.503, y, 3.51, 0.044, 7)
            d.pole("Silver", s * 9.503, y, 3.51, s * 10.194, y, 3.51, 0.044, 7)
            for x, h in [(8.285, 3.13), (9.503, 3.51)]:
                d.post("Silver", s * x, y, h - 0.934, 0.934, 0.031, 7)
    d.end()
