"""The L-shaped classroom wings, swimming hall, clinic and ground-floor arcade."""

from building import *
from joinery import *
from south import controls

pitch = 3.98
H = pitch - 0.21
upper = [i * pitch for i in range(4)]


def classroom_wings(m):
    # The pool has two clear storeys. Above it the two galleries border
    # an open roof terrace, reached through four doorways at 3F.
    for label, origin, width, depth, count in [
        ("南", frame(-43.5, -1.51, 0, 4.24), 9.02, 10.39, 5),
        ("西", frame(-48.6, 30.8, -pi / 2, 4.24), 29.3 / 3, 8.4, 3),
    ]:
        W = width
        D = depth
        L = count * W
        d = m.build("笃行楼 · " + label + "翼教室", origin)
        d.box("FloorTile", 0, -D, -0.211, L, 3.1, 0.001)
        for i in range(count):
            f = d.section(frame(W * (i + 0.5)))
            a = W / 2 - 1.01
            facade(f, -0.5 * W, 0.5 * W, 0, H, [(-a, 1.48), (a, 1.48)], True, 1, "Peach")
            for j in (-1, 1):
                w = W * 0.369
                centre = j * W / 4
                if label == "南" and i == count - 1 and j == 1:
                    w = 2.02
                    centre = 1.37
                u = centre - w / 2
                v = centre + w / 2
                f.box("Peach", min(0, j * W / 2), -D - 0.11, 0, u, -D + 0.11, H)
                f.box("Peach", v, -D - 0.11, 0, max(0, j * W / 2), -D + 0.11, H)
                f.box("Peach", u, -D - 0.11, 0, v, -D + 0.11, 0.961)
                f.box("Peach", u, -D - 0.11, 2.84, v, -D + 0.11, H)
                window(f, u, v, -D, 0.961, 2.84, 4)
                f.block("Eaves", centre, -D - 0.162, 0.844, w + 0.123, 0.14, 0.102)
                if i % 2 == 0:
                    f.block("WarmWhite", centre, -D - 0.212, 3.052, 1.06, 0.37, 0.476)
                    for q in (-1, 1):
                        f.block("GreyGasket", centre + 0.39 * q, -D - 0.202, 2.828, 0.048, 0.212, 0.221)
            controls(f, -a, 0.15, H)
            f.block("Chalk", 0, 1.533, H - 0.231, W, 0.229, 0.223)
            f.block("Lamp", 0, 1.568, H - 0.27, 0.822, 0.178, 0.038)
            f.reuse(97, 0.072, -D / 2, 0, levels=upper)
            f.reuse(99, -a, -D / 2, 0, levels=upper)
            first = 1.945 if label == "南" else 2.318
            for j in range(4):
                f.reuse(100 + (j + i) % 2, -a + first - 0.197 + j * 1.59, -D / 2, 0, levels=upper)
        for i in range(count + 1):
            d.wall("Chalk", W * i, -D, W * i, 0.016, 0, H, 0.177)
            d.wall("Skirting", W * i, -D, W * i, 0.01, 0.002, 0.118, 0.204)
        d.box("CoolWhite", 0, -D, H - 0.022, L, 3.1, H + 0.02)
        if label == "南":
            d.block("Porcelain", L, 1.54, 0, 0.211, 3.095, H)
            d.block("Door", L - 0.127, 1.53, 0, 0.064, 1.38, 2.401)
        else:
            d.block("Porcelain", 0, 1.524, 0, 0.194, 3.196, H)
        d.block("Eaves", L * 0.5, -D - 0.094, H - 0.104, L + 0.144, 0.334, 0.221)
        d.end(upper)
        for k in (2, 3, 4, 5):
            d = m.build("笃行楼 · " + str(k) + "层" + label + "廊", origin.turn(z=(k - 2) * pitch))
            if k <= 3:
                doors = () if k == 2 else (11.0, 41.03) if label == "南" else (6.5, 21.16)
                facade(d, 0, L, 3.095, H, [(x, 2.64) for x in doors], True, -1, "Peach")
            else:
                d.box("Peach", 0, 2.931, 0, L, 3.154, 0.71)
                rail(d, 0, 3.041, 0.711, L, 3.041, 0.711, 0.428, 1.233)
                for i in range(count * 2 + 1):
                    d.block("Peach", W * i * 0.5, 3.033, 0, 0.338, 0.316, H)
            d.end()
    # A single corner slab links the wings, the roof stair and the lightwell.
    d = m.build("笃行楼 · 楼梯厅与转角", frame(z=4.24))
    d.box("FloorTile", -57, -11.9, -0.21, -43.5, -5.96, 0.0)
    d.box("FloorTile", -57, -5.96, -0.21, -53.25, -1.51, 0)
    d.box("FloorTile", -57, -1.51, -0.21, -43.5, 1.591, 0.0)
    d.wall("Peach", -57, -11.9, -43.5, -11.9, 0, H, 0.212)
    g = d.section(frame(-57, -11.9, pi / 2))
    facade(g, 0, 13.44, 0, H, (), True, 1, "Peach")
    for i in (2.31, 8.1, 12.243):
        g.block("WarmWhite", i, 0.192, 3.126, 0.833, 0.382, 0.441)
    d.wall("Chalk", -53.263, -5.924, -53.263, -11.826, 0.02, H, 0.195)
    d.box("Porcelain", -45.55, 1.407, 0, -43.53, 1.585, H)
    d.box("Peach", -48.54, 1.394, 2.942, -45.51, 1.608, H)
    d.end(upper)
    d = m.build("笃行楼 · 屋面步道", frame(z=20.16))
    b = d.box
    b("Pave2", -57, -11.9, -0.211, 1.622, -5.961, 0.0)
    b("Pave2", -57, -5.96, -0.211, -53.25, -1.51, 0.0)
    b("Pave2", -43.51, -5.96, -0.211, 1.622, -1.51, 0.0)
    b("Pave2", -57, -1.51, -0.211, 1.622, 1.534, 0.0)
    b("Pave2", -57, 1.534, -0.211, -45.542, 30.8, 0.0)
    for x, y, X, Y in [
        (-57, -7.294, -57, -11.91),
        (-57, -11.91, 1.596, -11.91),
        (1.596, -11.91, 1.596, 1.532),
        (1.6, 1.53, -45.54, 1.53),
        (-45.54, 1.53, -45.54, 30.799),
        (-45.54, 30.799, -57, 30.799),
        (-57, 30.799, -57, -0.068),
    ]:
        d.wall("Porcelain", x, y, X, Y, 0.012, 0.781, 0.228)
        d.wall("Eaves", x, y, X, Y, 0.778, 0.884, 0.306)
        rail(d, x, y, 0.871, X, Y, 0.871, 0.276)
    b("Peach", -57, -5.94, 0, -53.07, -5.771, 3.288)
    b("Peach", -57, -5.94, 0, -56.8, -1.49, 3.288)
    b("Porcelain", -57.38, -6.175, 3.259, -47.27, -1.227, 3.507)
    b("Roof", -57.424, -6.251, 3.502, -47.228, -1.155, 3.603)
    d.end()


def tower(m):
    # Reuse the lightwell from the provided model, including the plants and slats.
    m.trim(115, frame(), lambda k, x, y, z, l, h: (k in (28, 56, 8, 24, 2)) | (x > -43.45))
    o = frame(-54.24, -3.73, pi / 2, 0.26)
    d = m.build("笃行楼 · 半层窗折返梯", o)
    dogleg(d, pitch, 2.029, 0.99, 3.77, 5.51, 6.59, 11)
    d.box("FloorTile", -2.048, -0.99, -0.179, 2.032, 0.141, 0.005)
    # Continuous jambs. The lightwell is visible at every landing.
    for s in (-1, 1):
        d.block("Chalk", 2.126 * s, -3.825, 0, 0.189, 5.702, pitch)
        d.block("Skirting", 2.018 * s, -3.797, 0.01, 0.041, 5.636, 0.105)
        d.block("Porcelain", s * 2.115, -0.977, -0.2, 0.276, 0.285, pitch)
    d.block("Chalk", 0, -6.587, pitch / 2 - 0.266, 4.222, 0.174, 1.053)
    d.block("Frame", 0, -6.572, pitch / 2 + 0.806, 3.831, 0.099, 0.081)
    d.block("Lamp", 0, -5.49, pitch / 2 - 0.264, 0.705, 0.187, 0.061)
    d.block("CoolWhite", 0, 0.236, pitch - 0.255, 3.995, 0.886, 0.052)
    for x in [-1.879, -0.959, 0, 0.968, 1.876]:
        d.block("Frame", x, -6.589, pitch / 2 + 0.838, 0.044, 0.096, 2.93)
    d.block("ClearPane", 0, -6.59, pitch / 2 + 0.862, 3.805, 0.009, 2.818)
    d.block("SignRed", -1.916, -0.821, 1.09, 0.384, 0.097, 0.555)
    d.end([i * pitch for i in range(5)])
    f = m.build("笃行楼 · 楼顶梯口", o.turn(z=pitch * 5))
    for s in [-1, 1]:
        f.block("Peach", s * 2.131, -3.833, 0, 0.186, 5.724, 3.278)
        f.block("Porcelain", s * 2.136, -0.970, 0, 0.256, 0.254, 3.276)
    f.block("Porcelain", 0, -6.583, 0, 4.325, 0.18, 3.314)
    f.box("FloorTile", -2.04, -0.99, -0.183, 2.034, 0, 0.006)
    f.end()


def pool(m):
    d = m.build("笃行楼 · 游泳馆与屋顶平台", frame(z=0.26))
    b = d.box
    b("Pool", -43.117, 6.167, -0.046, 7.336, 26.67, 0.006)
    for i in range(9):
        y = 6.171 + i * 2.56
        if i in (0, 8):
            b("CoolWhite", -43.161, y - 0.09, 0.01, 7.398, y + 0.087, 0.08)
        else:
            for j in range(34):
                x = -43.04 + j * 1.48
                d.pole(
                    (
                        ("ColdWater", "StopYellow", "Berry", "ColdWater")[i % 4]
                        if 3 < j < 30
                        else "RedCover"
                    ),
                    x,
                    y,
                    0.044,
                    x + 1.481,
                    y,
                    0.044,
                    0.055,
                    5,
                )
        if i == 8:
            break
        for edge in [-43.777, 7.997]:
            d.block("CoolWhite", edge, y + 1.28, 0.011, 0.593, 0.55, 0.424)
            d.block("ColdWater", edge, y + 1.28, 0.432, 0.649, 0.609, 0.081)
        d.block("Marine", -17.971, y + 1.28, 0.008, 46.1, 0.058, 0.002)
    for x in (-39.674, 2.137):
        for y in [6.136, 26.663]:
            for s in (-1, 1):
                a = 1 if y > 20 else -1
                d.post("Silver", x + s * 0.361, y + 0.469 * a, 0.012, 0.786, 0.036)
                d.pole(
                    "Silver",
                    x + s * 0.361,
                    y + 0.47 * a,
                    0.802,
                    x + s * 0.361,
                    y - 0.24 * a,
                    0.758,
                    0.035,
                )
                d.post("Silver", x + s * 0.361, y - 0.242 * a, 0.013, 0.758, 0.036)
    for x in (-45.5, 9.534):
        for i in range(7):
            y = 1.601 + i * 4.856
            d.block("Porcelain", x, y, 0, 0.376, 0.451, 7.83)
    for i in range(9):
        x = -45.355 + i * 6.855
        for y in (1.68, 30.65):
            d.block("Porcelain", x, y, 0, 0.389, 0.315, 7.827)
        for h in (6.678, 7.584):
            d.block("GreyLeg", x, 16.151, h, 0.162, 29.16, 0.112)
        for j in range(12):
            d.pole("PearlGrey", x, 1.634 + j * 2.418, 6.733, x, 2.85 + j * 2.418, 7.589, 0.054, 5)
            d.pole("PearlGrey", x, 2.85 + j * 2.418, 7.589, x, 4.052 + j * 2.418, 6.733, 0.054, 5)
        for j in range(5):
            d.block("RoomStrip", x, 4.42 + j * 5.8, 6.542, 1.823, 0.281, 0.115)
    b("CoolWhite", -45.55, 1.594, 7.71, 9.976, 30.798, 7.902)
    b("DeckTile", -45.55, 1.594, 7.899, 9.976, 30.798, 7.96)
    for i in range(13):
        b("GreyReveal", -45.473 + 4.44 * i, 1.667, 7.961, -45.298 + 4.44 * i, 30.665, 7.966)
    for i in range(7):
        b("GreyReveal", -45.441, 1.939 + i * 4.686, 7.96, 9.88, 2.168 + i * 4.686, 7.965)
    for f, width in [
        (d.section(frame(-45.5, 30.77)), 55.37),
        (d.section(frame(9.92, 30.77, -pi / 2)), 29.088),
    ]:
        n = int(width / 4.423)
        for j in range(n):
            x = width * j / n
            X = width * (j + 1) / n
            f.box("Porcelain", x, 0, 0, X, 0.195, 0.793)
            f.box("Porcelain", x, 0, 7.18, X, 0.196, 7.97)
            f.block("Porcelain", x, 0.046, 0.79, 0.361, 0.368, 6.479)
            window(f, x + 0.179, X - 0.171, 0.064, 0.778, 7.212, 5, -1)
            f.block("Frame", (x + X) / 2, 0.043, 3.938, X - x, 0.146, 0.083)
        f.box("Porcelain", 0, -0.16, 7.945, width, 0.177, 8.903)
        f.box("Eaves", 0, -0.187, 8.902, width, 0.207, 9.042)
    # The daylight pavilion is a shallow bow facing the terrace.
    for j in range(10):
        x = -34.05 + j * 3.722
        X = x + 3.722
        y = 27.968 - 0.65 * sin(pi * j / 10)
        Y = 27.968 - 0.65 * sin(pi * (j + 1) / 10)
        f = d.section(frame(x, y, atan2(Y - y, X - x), 7.96))
        f.box("Porcelain", 0, 0, 0, 3.757, 0.244, 1.152)
        f.box("Porcelain", 0, 0, 3.696, 3.755, 0.287, 3.963)
        f.block("Porcelain", 0, 0.095, 0, 0.246, 0.243, 3.982)
        window(f, 0.146, 3.589, 0.103, 1.142, 3.686, 4)
        f.box("Porcelain", -0.105, -0.16, 3.931, 3.818, 3.947, 4.109)
        f.box("BlueRoof", -0.072, 0.295, 4.114, 3.811, 3.832, 4.268)
    b("Garnet", -31.85, 27.009, 8.13, 1.12, 27.113, 8.928)
    plaque(
        d,
        -15.38,
        26.99,
        8.239,
        30.559,
        0.568,
        "我难人难，我不畏难    我易人易，我不大意    坚定自信，我必成功",
        "#ffdd97",
        "#a91f1d",
    )
    d.end()


def bookcase(d, x, y):
    f = d.section(frame(x, y))
    f.block("PearlGrey", 0, 0, 0, 2.258, 0.536, 2.072)
    f.block("Charcoal", 0, -0.287, 0.076, 2.122, 0.034, 1.891)
    f.block("CoolWhite", 0, -0.31, 0.083, 0.611, 0.078, 1.896)
    for s in (-1, 1):
        for i in range(4):
            z = 0.136 + i * 0.448
            f.block("PearlGrey", 0.684 * s, -0.336, z, 0.716, 0.12, 0.041)
            for j in range(9):
                h = 0.29 + 0.092 * sin(i * 1.117 + j * 1.356) ** 2
                c = (
                    "CreamCloth",
                    "RoseTile",
                    "DeskSide",
                    "PaleMint",
                    "Marine",
                    "Porcelain",
                    "OiledTeak",
                    "ColdWater",
                )[(j + i * 5 + s) % 8]
                u = s * 0.685 + (j - 4) * 0.074
                f.block(c, u, -0.339, z + 0.041, 0.066, 0.109, h)
                f.block("SignPaper", u, -0.398, z + 0.08, 0.058, 0.015, 0.051)
        f.block("ClearPane", 0.681 * s, -0.426, 0.119, 0.736, 0.012, 1.783)
        f.pole("Silver", 0, -0.081, 2.049, s * 0.217, -0.199, 2.382, 0.023)
        f.pole("Silver", s * 0.217, -0.199, 2.382, s * 0.784, -0.243, 2.382, 0.022)
        f.block("DeepTeal", s * 0.734, -0.252, 2.235, 0.161, 0.173, 0.148)
    f.block("Key", 0, -0.378, 1.18, 0.557, 0.063, 0.75)
    f.block("GlassEdge", 0, -0.415, 1.255, 0.449, 0.014, 0.593)
    for j in range(3):
        f.block("SignPaper", 0, -0.427, 1.305 + j * 0.186, 0.363, 0.013, 0.123)
    f.block("Formica", 0, -0.371, 0.148, 0.524, 0.052, 0.738)
    f.block("Charcoal", 0, -0.397, 0.631, 0.349, 0.031, 0.048)
    plaque(f, 0, -0.321, 2.041, 0.787, 0.158, "自助借阅", "#ffffff", "#37879d")
    f.block("Garnet", 0, 0.436, 2.53, 1.606, 0.096, 0.687)
    for s in (-1, 1):
        f.block("SignPaper", s * 0.384, 0.37, 2.588, 0.705, 0.033, 0.58)
        for j in range(4):
            f.block("GreyGasket", s * 0.382, 0.346, 2.629 + j * 0.126, 0.55, 0.023, 0.018)


def atlas(d, x, y, width, world):
    """Physical coastlines only, without political boundaries. Public-domain NE 110m."""
    from PIL import Image, ImageDraw
    import io

    paths = json.loads(Path(__file__).with_name("coast.json").read_text())
    im = Image.new("RGB", (450, 267), "#ece3d4")
    draw = ImageDraw.Draw(im)

    def project(p, q):
        if not world:
            return (213 + 4.734 * (p - 102), 143 - 4.269 * (q - 34))
        return (225 + 1.096 * p * cos(q * 0.009), 137 - 1.379 * q)

    if world:
        draw.ellipse((25, 18, 425, 254), fill="#8abfd4")
    else:
        draw.rectangle((13, 13, 437, 254), fill="#88bcd4")
    for p in paths:
        coords = [project(a, b) for a, b in p]
        draw.polygon(coords, fill="#c6c999", outline="#6eaa9b")
    for lat in range(-75, 79, 15):
        start = project(-180, lat)
        end = project(180, lat)
        draw.line([start, end], fill="#aac4bf")
    for lon in range(-165, 180, 15):
        draw.line([project(lon, j) for j in range(-78, 84, 3)], fill="#aaa58d")
    if not world:
        for a, b in [(113.56, 22.27), (104.06, 30.65), (116.4, 39.9), (121.5, 31.24), (120.13, 30.25)]:
            u, v = project(a, b)
            draw.ellipse((u - 2, v - 2, u + 2, v + 2), fill="#bc4b3f")
    draw.rectangle((0, 0, 449, 266), outline="#eeece3", width=12)
    stream = io.BytesIO()
    im.save(stream, format="PNG", optimize=True)
    name = "World" if world else "Asia"
    d.model.material(name, "ffffff", tex=stream.getvalue())
    f = d.section(frame(x, y))
    f.block("Walnut", 0, 0.04, 0.902, width + 0.097, 0.081, 1.851)
    w = width / 2
    f.face(
        name,
        [(-w, -0.013, 0.961), (w, -0.013, 0.961), (w, -0.013, 2.687), (-w, -0.013, 2.687)],
        [(0, 1), (1, 1), (1, 0), (0, 0)],
    )
    plaque(f, 0, -0.041, 2.779, 1.255, 0.258, "放眼世界" if world else "心怀祖国", "#c09755", "#e7e0ce")
    f.block("Walnut", 0, -0.385, 0.331, width, 0.459, 0.264)
    for u in (-w + 0.31, w - 0.31):
        f.block("DeskSide", u, -0.379, 0, 0.274, 0.305, 0.356)
    f.post("SlateWall", w + 0.375, -0.423, 0.01, 0.442, 0.148, 8, 0.106)


def clinic(d):
    f = d.section(frame(z=0.26))
    b = f.box
    b("FloorTile", -43.492, -11.9, -0.224, 1.59, -1.51, 0.006)
    # Two doors open on the pool-side arcade.
    facade(f, -43.56, 1.59, -1.56, H, [(-37.6, 2.142), (-18.82, 2.179), (-3.9, 2.201)], True, 1, "Chalk")
    facade(f, -43.55, 1.6, -11.831, H, (), True, -1, "GreyTile")
    for x in (-43.5, 1.58):
        f.block("Chalk", x, -6.718, 0, 0.182, 10.29, H)
    for i in range(12):
        u = -43.48 + i * 4.087
        f.block("Chalk", u, -6.67, H - 0.298, 0.26, 10.31, 0.298)
    lights(f, -43.52, 1.51, -11.81, -1.58, H, 13, 3)
    for i, (x, y, name) in enumerate(
        [(-21.3, -5.149, "接 诊"), (-27.64, -4.79, "诊 室"), (-33.6, -5.37, "观 察")]
    ):
        g = f.section(frame(x, y, pi / 2))
        g.block("PaleMint", 0, 0, 0.037, 2.941, 0.803, 1.024)
        g.block("TimberLight", 0, 0, 1.061, 3.047, 0.943, 0.094)
        for z in (0.084, 0.827):
            g.block("DeepTeal", 0, -0.421, z, 2.86, 0.046, 0.111)
        g.block("CoolWhite", 0, -0.427, 0.248, 2.763, 0.013, 0.384)
        g.block("DeepTeal", 0, -0.447, 0.181, 0.112, 0.042, 0.503)
        g.block("DeepTeal", 0, -0.451, 0.357, 0.377, 0.042, 0.134)
        g.block("Key", 0, 0, 1.156, 0.227, 0.148, 0.225)
        g.block("Key", 0, 0.003, 1.32, 0.601, 0.041, 0.388)
        g.block("SignPaper", 0, -0.023, 1.347, 0.556, 0.015, 0.338)
        for k in range(3):
            g.block(
                "SignPaper" if k != 1 else "BlueTrim",
                0.863,
                0.038,
                1.153 + 0.047 * k,
                0.318,
                0.263,
                0.043,
            )
        for pos in (-0.499, 0.5):
            g.post("Charcoal", pos, 0.09, 3.045, H - 3.045, 0.016)
        g.block("DeepTeal", 0, 0.09, 2.685, 1.319, 0.051, 0.436)
        plaque(g, 0, 0.055, 2.753, 0.72, 0.319, name, "#ffffff", "#156260")
        for u, v in ((0.11, 0.968), (0.387, -1.263)):
            g.post("Key", u, v, 0.03, 0.44, 0.051)
            g.block("Marine", u, v, 0.464, 0.529, 0.473, 0.079)
            g.block("Marine", u, v + 0.19, 0.509, 0.531, 0.075, 0.403)
        planter(g, 1.659, 0.683, 0, 0.635)
    for k in range(4):
        u = -40.505 + k * 3.759
        f.block("CoolWhite", u, -9.58, 0.483, 1.6, 2.159, 0.183)
        f.block("WarmWhite", u, -10.17, 0.681, 1.124, 0.504, 0.134)
        f.block("PaleMint", u, -9.191, 0.667, 1.602, 1.15, 0.080)
        for j in range(12):
            f.block(
                "PaleMint" if j % 2 else "PaleBlue",
                u + (j - 5.5) * 0.177,
                -8.246,
                0.59,
                0.177,
                0.036,
                1.629,
            )
        for s in (-1, 1):
            for h in (-1, 1):
                f.post("Aluminium", u + s * 0.704, -9.656 + h * 0.851, 0, 0.591, 0.04)
            f.post("Aluminium", u + s * 1.069, -8.253, 0, 2.246, 0.038)
    b("Porcelain", -11.97, -11.88, 0, -11.797, -6.177, H)
    b("PaleMint", -11.795, -11.81, 0, -11.458, -6.193, 1.322)
    for j in range(7):
        b("CoolWhite", -10.619 + j * 1.713, -11.8, 0, -8.966 + j * 1.713, -11.076, 1.15)
        f.block("GreyLeg", -9.842 + j * 1.713, -11.026, 0.816, 0.663, 0.072, 0.037)
    b("Chalk", -11.794, -6.237, 0, -7.846, -6.107, H)


def lobby(m):
    d = m.build("笃行楼 · 底层柱廊、阅读角与校医室")
    clinic(d)
    f = d.section(frame(z=0.26))
    b = f.box
    b("FloorTile", -57, -12, -0.201, -43.5, 1.639, 0)
    b("FloorTile", -43.5, -1.5, -0.233, 1.585, 1.622, 0)
    b("FloorTile", -45.51, 1.622, -0.232, 10, 30.793, 0)
    b("GreyTile", -57, 1.631, -0.239, -45.507, 30.801, 0, 2.4)
    b("GreyTile", -57, -12, 0.0, -47.458, -8.782, H)
    for j in range(5):
        h = 0.007 - 0.047 * j
        b("StepStone", -45.626, -12.287 - 0.37 * j, -0.23, -40.614, -11.895, h)
    b("GreyTile", -47.65, -11.99, 0, -45.541, -11.754, H)
    b("GreyTile", -45.518, -11.99, 2.864, -43.466, -11.809, H)
    b("Eaves", -45.832, -13.398, 2.83, -43.139, -11.795, 2.979)
    b("CoolWhite", -57, -11.96, H - 0.106, -43.511, -7.012, H)
    for a in [-56.56, -49.687]:
        for i in range(7):
            y = -6.734 + i * 6.178
            f.block("Porcelain", a, y, 0.0, 0.562, 0.554, H)
            f.block("GreyTile", a, y, 0.006, 0.759, 0.737, 0.827)
            f.block("CoolWhite", a, y, 0.816, 0.804, 0.793, 0.091)
            f.block("Porcelain", a, y, H - 0.405, 0.872, 0.803, 0.398)
    # First floor path continues behind the book machines and out to the cafeteria.
    for y in (5.987, 11.979, 18.127, 24.257, 30.393):
        f.block("Chalk", -51.247, y, H - 0.262, 11.242, 0.358, 0.231)
        for x in (-54.55, -51.008, -47.201):
            f.post("Lamp", x, y - 0.34, H - 0.134, 0.129, 0.122, 12)
    b("Porcelain", -49.857, 6.007, 0, -49.62, 19.998, H)
    b("Porcelain", -54.844, 19.911, 0, -48.611, 20.107, H)
    b("Porcelain", -56.858, 3.146, 0, -49.742, 3.307, H)
    bookcase(f, -53.56, 19.575)
    bookcase(f, -51.068, 19.575)
    f.block("Marine", -49.455, 19.56, 0, 0.682, 0.669, 2.38)
    for i in range(3):
        f.block("SignPaper", -49.462, 19.21, 1.69 - i * 0.145, 0.447, 0.012, 0.024)
    g = f.section(frame(-49.938, 0, -pi / 2))
    atlas(g, -14.88, 0, 3.845, False)
    atlas(g, -10.218, 0, 3.798, True)
    for i in range(2):
        f.block("Formica", -53.928 - i * 1.194, 3.379, 0, 1.07, 0.126, 2.41)
        f.block("SignPaper", -53.928 - i * 1.194, 3.458, 1.65, 0.523, 0.026, 0.261)
        f.block("Garnet", -53.928 - i * 1.194, 3.48, 1.712, 0.145, 0.031, 0.147)
    b("Key", -53.133, 3.309, 0, -50.643, 3.392, 2.475)
    facade(f, -45.33, 9.956, 1.602, H, [(-40.41, 2.383), (-9.69, 2.35)], True, -1, "Peach")
    facade(
        f.section(frame(-45.519, 30.776, -pi / 2)),
        0,
        29.154,
        0.011,
        H,
        [(3.289, 2.488), (17.446, 2.196)],
        True,
        -1,
        "Peach",
    )
    for u in [(-45.562, 30.717, 0, 55.421), (9.956, 30.703, -pi / 2, 29.107)]:
        x, y, a, L = u
        g = f.section(frame(x, y, a))
        facade(g, 0, L, 0, H, (), True, 1, "Porcelain")
    d.end()


def build(m):
    m.material("WarmWhite", "eeeadd")
    m.material("DeckTile", "d3b598")
    m.material("PaleBlue", "b8dce7")
    m.remove(28, 30, 113)
    m.trim(27, frame(), lambda k, x, y, z, l, h: x < 0)
    classroom_wings(m)
    tower(m)
    pool(m)
    lobby(m)
