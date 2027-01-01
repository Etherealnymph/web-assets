"""Measured office grids. One shared workstation and wall cabinet for each row.
Coordinates are the centres of rooms.json blocks in their local room frame.
"""

from building import frame, Path, json, pi, cos, sin


def finishes(m):
    for k, v in [
        ("Cubicle", "d5d5cf"),
        ("PanelLip", "eeede4"),
        ("Slot", "888e8d"),
        ("BodyGrey", "b5b9b8"),
        ("Swivel", "202634"),
        ("MeshBlue", "324254"),
        ("Cork", "d4bf99"),
        ("Manila", "e9dec3"),
        ("FaceRed", "922523"),
        ("TealGlass", "365859"),
        ("Watermark", "7eb2b4"),
    ]:
        m.material(k, v)


def chair(t):
    # Facing local +Y. Separate seat top for click-to-sit.
    t.post("Swivel", 0, 0, 0.094, 0.314, 0.049)
    t.post("Silver", 0, 0, 0.239, 0.197, 0.032)
    for j in range(5):
        a = 0.17 + j * 2 * pi / 5
        u = 0.263 * cos(a)
        v = 0.263 * sin(a)
        t.pole("Spot", 0, 0, 0.139, u, v, 0.082, 0.023, 5)
        t.block("Swivel", u, v, 0.018, 0.049, 0.069, 0.069)
    t.block("Swivel", 0, 0, 0.387, 0.453, 0.397, 0.064)
    t.block("TaskFabric", 0, 0.004, 0.437, 0.471, 0.416, 0.055)
    t.block("Swivel", 0, -0.194, 0.431, 0.079, 0.066, 0.298)
    t.block("Swivel", 0, -0.232, 0.599, 0.457, 0.049, 0.489)
    t.block("MeshBlue", 0, -0.231, 0.636, 0.408, 0.056, 0.419)
    for j in (-1, 1):
        t.block("Charcoal", j * 0.245, -0.041, 0.423, 0.031, 0.045, 0.233)
        t.block("Swivel", j * 0.245, -0.041, 0.644, 0.064, 0.241, 0.039)
        t.block("GreyGasket", j * 0.068, -0.245, 1.054, 0.021, 0.02, 0.128)
    t.block("Swivel", 0, -0.231, 1.137, 0.283, 0.092, 0.135)
    t.block("MeshBlue", 0, -0.189, 1.148, 0.236, 0.028, 0.115)


def desk(d):
    # 1.414 x 1.253 m. Keep the wheelchair-width centre aisle free.
    d.block("Cubicle", 0, 0.598, 0.047, 1.414, 0.052, 1.293)
    d.block("PanelLip", 0, 0.599, 1.338, 1.416, 0.069, 0.029)
    for s in (-1, 1):
        u = s * 0.689
        d.block("Cubicle", u, 0.028, 0.052, 0.033, 1.137, 1.274)
        d.block("PanelLip", u, 0.028, 1.325, 0.039, 1.153, 0.028)
        d.block("PanelLip", u, -0.538, 0.047, 0.041, 0.034, 1.293)
        d.block("PanelLip", u, 0.561, 0.047, 0.036, 0.044, 1.298)
        for j in range(2):
            for k in range(4):
                d.block("Slot", u, 0.358 - 0.084 * k, 1.084 + j * 0.078, 0.037, 0.033, 0.017)
    d.block("BodyGrey", 0, 0.236, 0.707, 1.346, 0.633, 0.043)
    d.block("DeskMaple", 0, 0.23, 0.741, 1.343, 0.645, 0.035)
    d.block("PanelLip", 0, -0.091, 0.719, 1.348, 0.031, 0.053)
    d.block("Cubicle", -0.48, 0.252, 0.054, 0.337, 0.588, 0.674)
    for i in range(3):
        d.block("PanelLip", -0.48, -0.051, 0.077 + 0.208 * i, 0.321, 0.035, 0.196)
        d.block("Slot", -0.48, -0.074, 0.211 + 0.208 * i, 0.117, 0.022, 0.021)
    d.block("Key", -0.056, 0.33, 0.778, 0.249, 0.171, 0.025)
    d.block("Swivel", -0.056, 0.349, 0.789, 0.046, 0.041, 0.238)
    d.block("Charcoal", -0.056, 0.289, 0.925, 0.546, 0.055, 0.333)
    d.block("ScreenOff", -0.056, 0.258, 0.948, 0.516, 0.013, 0.291)
    d.block("Key", -0.062, 0.06, 0.778, 0.414, 0.151, 0.022)
    d.block("GreyGasket", 0.222, 0.057, 0.778, 0.053, 0.083, 0.033)
    for j in range(4):
        d.block(
            ["BookBlue", "BookJade", "BookOrange", "SignPaper"][j],
            0.323 + j * 0.059,
            0.435,
            0.778,
            0.055,
            0.226,
            0.276 + 0.029 * sin(j * 7),
        )
        d.block("PaperWhite", 0.323 + j * 0.059, 0.318, 0.823, 0.044, 0.009, 0.089)
    for j in range(4):
        d.block(
            "SignPaper" if j % 2 == 0 else "Manila",
            0.465 - j * 0.011,
            0.094 + j * 0.007,
            0.778 + 0.036 * j,
            0.271,
            0.202,
            0.035,
        )
    for x, y, s in ((-0.527, 0.551, 0.145), (0.491, 0.548, 0.092)):
        d.block("SignPaper", x, y, 1.086, 0.161, 0.012, s)
        d.block("BlueTrim", x, y - 0.012, 1.082 + s, 0.058, 0.015, 0.016)
    # Burgundy name plate with gold bars, no personal names.
    for s in [-1, 1]:
        d.block("FaceRed", 0.684 * s, -0.334, 1.059, 0.055, 0.34, 0.191)
        for j in range(3):
            d.block(
                "BrassHandle", 0.684 * s, -0.334, 1.101 + 0.047 * j, 0.062, 0.155 + 0.071 * cos(j), 0.015
            )
    chair(d.section(frame(0.01, -0.304)))


def cupboard(d):
    d.block("Cork", 0, 0.625, 1.326, 1.428, 0.027, 1.157)
    for j in (-1, 0, 1):
        d.block("Manila", j * 0.695, 0.476, 1.332, 0.028, 0.348, 1.128)
    for i in range(4):
        d.block("Manila", 0, 0.47, 1.319 + i * 0.379, 1.419, 0.355, 0.036)
        if i == 3:
            break
        for j in range(18):
            h = 1.358 + i * 0.379
            x = (j - 8.5) * 0.073 + (0.023 if j >= 9 else -0.023)
            if j in (3, 13) and i != 2:
                continue
            col = (
                "SignPaper",
                "FaceRed",
                "BookJade",
                "BookBlue",
                "BlueTrim",
                "PaperWhite",
                "BookOrange",
                "Dado",
            )[(i * 3 + j // 2 + j // 5) % 8]
            d.block(col, x, 0.471, h, 0.068, 0.252, 0.276 + 0.038 * sin(i + j * 0.9))
            d.block("PaperWhite", x, 0.338, h + 0.07, 0.051, 0.011, 0.072)


def build(m):
    finishes(m)
    records = json.loads(Path(__file__).with_name("offices.json").read_text("utf-8"))
    m.remove(98)
    places = []
    outer = []
    for wing, level, x, y, z, a, w, xs, ys in records:
        r = frame(x, y, a, z)
        for i, u in enumerate(xs):
            for v in ys:
                p = r.turn(u, v, pi / 2 if i in (0, 2) else -pi / 2)
                places.append(p)
                if i in (0, 3):
                    outer.append(p)
    assert len(places) == 392
    d = m.build("立德 · 厚德 · 格致 / 办公桌椅和屏风")
    desk(d)
    d.end(places)
    d = m.build("办公室 / 靠墙资料柜")
    cupboard(d)
    d.end(outer)
