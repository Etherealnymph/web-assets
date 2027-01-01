"""Residential courts, the east verge of Gengdu Garden and sports ground."""

from building import *
from joinery import *
from north import tree, shrub, fence
from grounds import streetlamp
from lettering import glyph


def palm_gate(m):
    # Just the inner faces which remained blank in the older model.
    d = m.build("至美楼 · 西翼内窗与空调机", frame(-163.291, 88.064, pi / 2, 0.32))
    for n in range(5):
        g = d.section(frame(3.711 + 3.683 * n, 0))
        g.block("PeachDeep", 0, 0.073, -0.027, 3.696, 0.164, 3.296)
        g.block("Porcelain", 0, -0.021, -0.033, 3.703, 0.107, 0.148)
        g.block("DeepTeal", -0.386, -0.059, 0.994, 2.067, 0.125, 1.787)
        for x in [-1.427, -0.952, -0.372, 0.113, 0.647]:
            g.block("IronFence", x, -0.151, 0.979, 0.066, 0.08, 1.814)
        for h in [1, 2.422, 2.76]:
            g.block("IronFence", -0.379, -0.151, h, 2.12, 0.115, 0.073)
        g.block("CoolWhite", 1.084, -0.407, 1.753, 1.03, 0.497, 0.729)
        g.pole("GreyLeg", 1.016, -0.619, 2.119, 1.016, -0.691, 2.119, 0.281, 12)
        g.pole("GreyGasket", 1.016, -0.692, 2.119, 1.016, -0.701, 2.119, 0.079, 8)
        for j in range(6):
            a = j * pi / 3
            g.pole(
                "GreyGasket",
                1.016,
                -0.701,
                2.119,
                1.016 + 0.267 * cos(a),
                -0.701,
                2.119 + 0.267 * sin(a),
                0.014,
                4,
            )
        for x in [0.762, 1.406]:
            g.block("DarkFrame", x, -0.363, 1.66, 0.061, 0.679, 0.071)
            g.pole("DarkFrame", x, -0.601, 1.65, x, -0.059, 1.308, 0.028, 5)
    d.end([3.27 * i for i in range(5)])
    d = m.build("至美楼 · 晾衣外廊", frame(-156.805, 95.846, 1.534, 3.59))
    for k in range(4):
        x = 2.052 + k * 4.051
        g = d.section(frame(x, 0))
        g.block("Peach", 0, 0, -0.195, 4.07, 0.204, 1.171)
        g.block("Porcelain", 0, 0, 0.979, 4.083, 0.254, 0.082)
        g.block("Porcelain", -1.972, 0.046, 0.015, 0.243, 0.372, 3.237)
        g.block("Lamp", 0.0, 1.165, 2.975, 0.471, 0.452, 0.048)
        g.block("PearlGrey", 0, 0.914, 3.009, 4.089, 2.282, 0.053)
        g.pole("Charcoal", -1.92, -0.119, 2.668, 1.92, -0.119, 2.668, 0.023, 6)
        for i in range(6):
            t = i + 6 * k
            if t % 7 == 0 or t % 11 == 5:
                continue
            u = -1.59 + 0.606 * i
            col = [
                "UniformBlue",
                "StoneWhite",
                "Charcoal",
                "UniformBlue",
                "CreamCloth",
                "CurtainFold",
                "CoolWhite",
            ][(i * 4 + k * 3) % 7]
            g.pole("Charcoal", u, -0.114, 2.679, u, -0.127, 2.512, 0.012, 4)
            if t % 4 == 2:
                g.block(col, u, -0.117, 2.349, 0.405, 0.064, 0.186)
                for s in [-1, 1]:
                    g.block(col, u + s * 0.118, -0.127, 1.604, 0.176, 0.068, 0.803)
            else:
                g.block(col, u, -0.126, 1.874, 0.354, 0.072, 0.647)
                for s in [-1, 1]:
                    g.pole(col, u + s * 0.103, -0.124, 2.402, u + s * 0.278, -0.121, 2.253, 0.106, 5)
                g.block("Porcelain", u, -0.178, 2.464, 0.119, 0.022, 0.072)
    d.end([3.27 * i for i in range(4)])
    d = m.build("至美楼 · 门禁和圆花池", frame(-156.805, 95.846, 1.534, 0.32))
    for j in range(14):
        d.block("CanopyRed", 10.312 + j * 0.128, 0.0, 0.013, 0.072, 0.291, 2.941)
    for x in [10.274, 15.228]:
        d.block("SlateWall", x, 0, -0.11, 0.35, 0.512, 3.2)
        d.block("Lamp", x, -0.277, 2.399, 0.208, 0.08, 0.344)
    d.block("GreyTile", 4.96, 0.041, -0.215, 10.033, 0.28, 3.264)
    for x in [2.601, 6.62]:
        d.block("Glass", x, -0.152, 0.817, 2.766, 0.105, 1.547)
        for j in range(6):
            d.block("IronFence", x - 1.361 + j * 0.544, -0.218, 0.822, 0.052, 0.039, 1.537)
        for z in [0.802, 1.787, 2.387]:
            d.block("IronFence", x, -0.224, z, 2.769, 0.071, 0.064)
        for i in range(16):
            a = i * pi / 16
            b = (i + 1) * pi / 16
            p = [x + 1.39 * cos(a), -0.248, 2.401 + 0.413 * sin(a)]
            q = [x + 1.39 * cos(b), -0.248, 2.401 + 0.413 * sin(b)]
            d.pole("IronFence", *p, *q, 0.031, 5)
            d.face("Glass", [p, q, (q[0], -0.224, 2.4), (p[0], -0.224, 2.4)])
    d.end()
    d = m.build("至美楼 · 圆池与步行小径")
    x, y = -148.26, 104.26
    d.post("Peach", x, y, 0.064, 0.526, 2.87, 24)
    d.post("Eaves", x, y, 0.589, 0.131, 2.925, 24)
    d.post("Garden", x, y, 0.721, 0.029, 2.619, 24)
    tree(d, x, y, 0.711, 7, 2.696, 0.941)
    for i in range(19):
        a = 2 * pi * i / 19
        u = x + 2.284 * cos(a)
        v = y + 2.284 * sin(a)
        shrub(d, u, v, 0.748, 0.5, 0.671 + 0.174 * sin(11 * a), i)
        d.post(
            ["Berry", "StoneWhite", "StarYellow"][i % 3],
            u + 0.297 * cos(a),
            v + 0.297 * sin(a),
            1.164,
            0.173,
            0.144,
            6,
            0.091,
        )
    for x, y in [
        (-135.686, 91.558),
        (-131.36, 93.297),
        (-135.5, 84.676),
        (-119.542, 88.202),
        (-123.44, 94.309),
    ]:
        tree(d, x, y, 0.133, int(abs(x)), 3.285, 0.795)
    d.box("Garden", -134.881, 80.048, 0.082, -117.341, 88.11, 0.144)
    d.wall("PathBrick", -123.17, 78.142, -127.464, 93.714, 0.098, 0.177, 2.002)
    d.wall("StepStone", -126.541, 87.172, -134.739, 88.544, 0.106, 0.178, 1.916)
    for i in range(14):
        shrub(d, -133.916 + i * 0.834, 80.927, 0.142, 0.629, 0.538 + 0.193 * sin(i * 1.442), i)
    d.block("PavilionRoof", -137.276, 81.559, 2.824, 3.339, 1.711, 0.101)
    for i in range(3):
        x = -138.381 + 1.082 * i
        d.block("GreyLeg", x, 81.241, 0.076, 0.702, 0.721, 0.937)
        d.block("DarkFrame", x, 81.24, 1.008, 0.765, 0.789, 0.133)
        d.block(["DeepTeal", "CanopyRed", "Charcoal"][i], x, 81.614, 1.39, 0.661, 0.062, 0.686)
        for j in range(3):
            d.block("StoneWhite", x + 0.351, 81.618, 1.533 + j * 0.086, 0.015, 0.338, 0.036)
    for x in [-138.82, -135.727]:
        d.block("Charcoal", x, 81.972, 0.066, 0.06, 0.066, 2.773)
    for i in range(4):
        streetlamp(d, -135.847 + 8.168 * i, 92.602 + i * 1.215, 0.068, -pi / 2)
    d.end()


def boundary(m):
    # Way 255616043 © OpenStreetMap contributors (ODbL). Follow the base of
    # the supplied wall; keep the real gaps at the east, west and south gates.
    edge = [
        [-178.757, 336.978],
        [-138.791, 353.437],
        [-111.982, 360.316],
        [152.047, -196.138],
        [185.306, -265.794],
        [188.349, -285.757],
        [187.83, -291.529],
        [185.428, -295.812],
        [179.484, -305.102],
        [169.66, -307.136],
        [152.544, -307.733],
        [108.959, -298.984],
        [37.871, -301.345],
        [-0.347, -301.155],
        [-50.607, -302.123],
        [-170.91, -304.296],
        [-193.762, -303.948],
        [-192.361, -146.075],
        [-195.724, 173.714],
        [-197.87, 215.216],
        [-192.526, 240.195],
        [-170.431, 270.007],
        [-167.575, 279.038],
        [-166.958, 288.824],
        [-167.624, 301.631],
        [-170.729, 314.96],
        [-178.757, 336.978],
    ]
    d = m.build("运动区与校园边界 · 铁艺栏杆")
    instances = []
    for i, ((x, y), (X, Y)) in enumerate(zip(edge, edge[1:])):
        if i < 2:
            continue  # Raised retaining walls and railings at the gym.
        L = hypot(X - x, Y - y)
        angle = atan2(Y - y, X - x)
        n = max(1, round(L / 2.852))
        g = d.section(frame(x, y, angle))
        for j in range(n):
            u = L * (j + 0.5) / n
            a, b, _ = g.at.xy(u, -0.244)
            if i == 2 and (b > 287 or 198.19 < b < 211.43):
                continue
            if i == 14 and -114.2 < a < -71.9:
                continue
            if i == 16 and -175 < b < -145:
                continue
            if i > 20 and b > 292:
                continue
            g.block("Eaves", u, -0.241, 0.71, L / n + 0.021, 0.395, 0.216)
            g.block("Eaves", u - L / n * 0.5, -0.246, 0.057, 0.219, 0.448, 2.389)
            g.block("Limestone", u - L / n * 0.5, -0.246, 2.408, 0.277, 0.486, 0.106)
            for h in (1.016, 2.287):
                g.block("IronFence", u, -0.246, h, L / n, 0.09, 0.061)
            instances.append(g.at.turn(u, -0.244, 0, 0.841))
    d.end()
    t = m.build("校园围栏 · 窄栏片")
    for j in range(-7, 8):
        x = j * 0.169
        t.block("IronFence", x, 0, 0.031, 0.029, 0.049, 1.549)
    t.end(instances)


def avenue(m):
    # Only recolour the roof of the waterside pavilion.
    for p in m.primitives[2]["primitives"]:
        if p["material"] == 9:
            p["material"] = m.mat["PavilionRoof"]
    d = m.build("天文台南侧 · 首层柱廊")
    d.box("FloorTile", -109.626, -211.933, 0.083, -106.226, -188.21, 0.298)
    for i in range(3):
        y = -188.239 + i * 0.335
        d.box("StepStone", -109.629, y, 0.003, -106.223, y + 0.336, 0.287 - 0.1 * i)
    for y in (-209.72, -204.93, -188.71):
        for x in [-109.091, -106.628]:
            d.block("Porcelain", x, y, 0.298, 0.361, 0.391, 3.636)
            d.block("GreyTile", x, y, 0.273, 0.462, 0.453, 0.676)
            d.block("Eaves", x, y, 0.917, 0.521, 0.517, 0.093)
            d.block("Eaves", x, y, 3.483, 0.496, 0.524, 0.392)
        d.block("Lamp", -107.901, y, 3.716, 0.491, 0.532, 0.093)
    d.end()
    d = m.build("耕读园东缘 · 消防通道与校道灯旗")
    d.wall("PathBrick", -72.534, -9.543, -72.046, 26.497, 0.084, 0.176, 1.493)
    d.wall("StoneWhite", -71.163, -8.224, -70.615, 26.518, 0.056, 0.063, 0.122)
    d.wall("StoneWhite", -63.956, -8.224, -63.466, 26.518, 0.056, 0.063, 0.122)
    for i in range(5):
        x = -73.365 + i * 0.134
        y = -7.709 + i * 8.344
        streetlamp(d, x, y, 0.083, 0, True)
        for j in range(2):
            d.block("GreyGasket", x + 1.348, y + 4 + j * 0.42, 0.171, 0.526, 0.408, 0.016)
            for k in range(6):
                d.block("Charcoal", x + 1.149 + 0.079 * k, y + 4 + j * 0.42, 0.183, 0.03, 0.307, 0.015)

    # Yellow road marking is horizontal and reads from the south.
    def word(c, x, y):
        from lettering import letter
        from shapely import constrained_delaunay_triangles

        for t in constrained_delaunay_triangles(letter(c)).geoms:
            v = [(x + a * 1.053, y + b * 0.961, 0.068) for a, b in list(t.exterior.coords)[:3]]
            if not t.exterior.is_ccw:
                v.reverse()
            d.face("FlagGold", v)

    for j, words in enumerate(["消防通道", "禁止占用"]):
        for i, c in enumerate(words):
            word(c, -69.622 + 1.392 * i, -7.666 - j * 1.3)
    for y in [-9.294, -6.426]:
        d.block("FlagGold", -67.503, y, 0.06, 5.823, 0.071, 0.013)
    for x in [-70.398, -64.626]:
        d.block("FlagGold", x, -7.86, 0.06, 0.081, 2.877, 0.013)
    for x, y in [(-75.14, -7.17), (-73.334, 26.971), (-177.61, 235.42)]:
        h = 0.112 if y < 100 else 2.654
        d.post("CanopyRed", x, y, h, 0.978, 0.128, 8)
        d.post("BannerRed", x, y, h + 0.981, 0.212, 0.164, 10, 0.075)
        d.pole("CanopyRed", x - 0.294, y, h + 0.712, x + 0.285, y, h + 0.712, 0.116, 8)
        d.post("CanopyRed", x, y, h + 0.19, 0.093, 0.181, 8)
    for i in range(3):
        x = -85.223 - 4.196 * i
        y = -3.234
        d.block("Walnut", x, y, 0.532, 2.291, 0.584, 0.096)
        for s in [-1, 1]:
            d.block("DarkFrame", x + 0.907 * s, y, 0.174, 0.101, 0.541, 0.437)
        for j in range(3):
            d.block("OiledTeak", x, y + 0.308, 0.663 + 0.193 * j, 2.368, 0.082, 0.154)
    for x in [-131.561, -71.28]:
        for i in range(6):
            y = 24.957 + i * 10.29
            streetlamp(d, x, y, 0.088, pi if x < -120 else 0)
    # Lamp heads along the lane to the girls' residence.
    for x in [-130.13, -121.33, -113.482, -104.944]:
        streetlamp(d, x, 72.772, 0.073, pi / 2)
    d.end()


def sports(m):
    d = m.build("艺术体育中心 · 升旗台、校道与运动场")
    for i in [-1, 0, 1]:
        d.block(
            "PeachDeep",
            44,
            -108.01,
            0.027,
            9.378 - abs(i) * 0.372,
            3.118 - 0.405 * (i + 1),
            0.31 + 0.16 * i,
        )
    for i in [-1, 0, 1]:
        g = d.section(frame(44 + 2.788 * i, -108.01, -0.297, 13.879 - abs(i) * 0.896))
        if i:
            g.block("FlagRed", -1.183, 0, -0.842, 2.378, 0.065, 1.55)
        else:
            flag(g, -1.214, 0, -0.84, 2.388)
    for x in [-12.692, -7.929]:
        for i in range(4):
            y = -112.26 - i * 7.365
            if x < -11:
                continue
            d.block("PeachDeep", x, y, 0.083, 1.341, 3.457, 0.456)
            d.block("Path", x, y, 0.527, 1.449, 3.579, 0.11)
            d.block("Garden", x, y, 0.638, 1.31, 3.379, 0.041)
            for j in range(3):
                shrub(d, x, y - 1.137 + j * 1.124, 0.669, 0.655, 0.596, i * 4 + j)
    for i in range(10):
        y = -114.946 - i * 17.466
        streetlamp(d, -17.884, y, 0.06, 0.0)
    # Small raised finish-line stand visible beyond the spectator steps.
    d.block("Limestone", -4.015, -241.996, 0.061, 3.201, 4.388, 0.483)
    for i in range(6):
        d.block("StepStone", -4.417 + i * 0.338, -241.971, 0.53, 0.381, 3.119, 0.228 * (i + 1))
    for j in [-1, 1]:
        d.post("StoneWhite", -2.329, -241.98 + j * 1.892, 0.393, 3.551, 0.074, 6)
        rail(
            d,
            -5.331,
            -241.98 + j * 1.826,
            0.56,
            -2.522,
            -241.98 + j * 1.826,
            1.747,
            0.94,
            1.211,
            0.022,
            "StoneWhite",
        )
    d.block("PavilionRoof", -3.675, -241.996, 3.89, 3.392, 4.263, 0.144)
    # Court lights under the existing suspended fabric.
    for y in [-283.773, -270.322, -259.771]:
        for i in range(5):
            d.block("Lamp", 115.993 + 10.72 * i, y, 8.818, 1.479, 0.331, 0.121)
    d.end()


def aircraft(m):
    # Static exhibition aircraft beside the track, reconstructed by silhouette.
    for n, c in [("Airframe", "c5cbd1"), ("CanopyBlue", "374553"), ("Rivet", "7f929d")]:
        m.material(n, c)
    d = m.build("运动场北侧 · 歼-5 展区", frame(11.4, -114.9, -0.632, 0.294))
    d.block("GreyTile", 0, 0, -0.24, 5.456, 3.37, 0.396)
    d.block("Eaves", 0, 0, 0.119, 5.576, 3.407, 0.163)
    d.block("GreyTile", 0, 0, 0.277, 0.758, 0.652, 1.656)
    # Taper the fuselage and sweep the wings back. The aircraft is an
    # unpowered, stationary outdoor exhibit.
    ring = [
        (-5.221, 0.463, 2.219),
        (-5.177, 0.532, 2.229),
        (-4.169, 0.761, 2.243),
        (-2.904, 0.846, 2.272),
        (-0.109, 0.939, 2.354),
        (1.765, 0.793, 2.361),
        (3.916, 0.716, 2.483),
        (5.262, 0.521, 2.527),
    ]

    def point(p, i):
        x, r, h = p
        a = 2 * pi * i / 16
        return x, r * cos(a), h + r * sin(a)

    for j in range(len(ring) - 1):
        for i in range(16):
            d.face(
                "Airframe" if j else "Rivet",
                [
                    point(ring[j], i),
                    point(ring[j + 1], i),
                    point(ring[j + 1], i + 1),
                    point(ring[j], i + 1),
                ],
            )
    for k in [-1, 0]:
        d.face("CanopyBlue", [point(ring[k], i) for i in range(16)])
    for s in [-1, 1]:
        for poly in [
            [(-2.36, 0.47, 2.283), (1.362, 5.336, 2.09), (2.687, 5.442, 2.082), (1.76, 0.55, 2.302)],
            [(2.955, 0.11, 3.533), (4.613, 2.232, 3.77), (5.24, 2.253, 3.773), (4.374, 0.128, 3.566)],
        ]:
            top = [(x, y * s, h + 0.074) for x, y, h in poly]
            low = [(x, y * s, h - 0.073) for x, y, h in poly]
            d.face("Airframe", top)
            d.face("Airframe", low[::-1])
            for i in range(len(poly)):
                d.face("Rivet", [top[i - 1], top[i], low[i], low[i - 1]])
        d.face(
            "Airframe",
            [
                (2.281, 0.081 * s, 2.793),
                (4.279, 0.088 * s, 5.44),
                (5.062, 0.074 * s, 5.433),
                (4.769, 0.072 * s, 2.701),
            ],
        )
        d.face(
            "BannerRed", [(4.637, 0.112 * s, 4.633), (4.83, 0.112 * s, 4.783), (4.692, 0.112 * s, 4.202)]
        )
        d.face(
            "CanopyBlue",
            [
                (-3.567, 0.115 * s, 2.936),
                (-2.967, 0.337 * s, 3.492),
                (-1.746, 0.323 * s, 3.491),
                (-1.29, 0.211 * s, 3.133),
            ],
        )
    d.block("CanopyBlue", -2.356, 0, 3.362, 1.21, 0.652, 0.148)
    d.end()


def build(m):
    m.material("UniformBlue", "203553")
    palm_gate(m)
    boundary(m)
    avenue(m)
    sports(m)
    aircraft(m)
