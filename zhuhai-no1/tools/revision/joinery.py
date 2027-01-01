from building import frame, pi, cos, sin, hypot


def colour(m):
    for name, c in [
        ("WritingDesk", "d5a06b"),
        ("HallSeat", "a6222a"),
        ("PlumSeat", "694451"),
        ("Walnut", "8a5034"),
        ("BenchBack", "784022"),
        ("OiledTeak", "a86332"),
        ("FrontApron", "e5b477"),
        ("GreyGasket", "35444d"),
        ("Spruce", "297362"),
        ("CurtainFold", "428c7e"),
        ("CurtainShadow", "255446"),
        ("Formica", "e4c396"),
        ("DeskSide", "996943"),
        ("GreyLeg", "a4a5a3"),
        ("Felt", "124143"),
        ("PaleMint", "9dc8be"),
        ("GlassEdge", "588586"),
        ("CoolWhite", "f5f5ec"),
        ("GreyReveal", "aba394"),
        ("Key", "2c3633"),
        ("Tap", "3a88c2"),
        ("ColdWater", "1688b9"),
        ("PearlGrey", "c7d5d7"),
        ("Spot", "20252b"),
        ("Charcoal", "191d21"),
        ("SlateWall", "3c3735"),
        ("CreamCloth", "eee5ce"),
        ("Carpet", "ab2332"),
        ("Garnet", "961c27"),
        ("Berry", "b42024"),
        ("RedCover", "e63324"),
        ("BrassHandle", "cea356"),
        ("TimberLight", "d59856"),
        ("TimberEdge", "c38645"),
    ]:
        m.material(name, c)
    m.material("HallLED", "ed503b", light=[0.52, 0.09, 0.04])


def window(d, x, X, y, z=0.95, top=2.84, count=4, outer=-1, blind=False):
    # Clear lower sash, a split light and a fixed transom.
    b = d.box
    v = (X - x) / count
    t = top - 0.45
    b("Sill", x - 0.05, y - 0.21, z - 0.072, X + 0.05, y + 0.21, z)
    for h in (z, t, top):
        b("Aluminium", x, y - 0.063, h - 0.025, X, y + 0.063, h + 0.025)
    for k in range(count + 1):
        a = x + v * k
        d.block("Aluminium", a, y, z, 0.054, 0.112, top - z)
        if k < count:
            b(
                "Frost" if blind else "ClearPane",
                a + 0.028,
                y - 0.008,
                z + 0.019,
                a + v - 0.028,
                y + 0.008,
                top - 0.025,
            )
            if k % 2 == 0:
                for h in (z + 0.03, t - 0.06):
                    b("OpenSash", a + 0.026, y - 0.073, h, a + v - 0.02, y + 0.073, h + 0.034)
                d.block("OpenSash", a + v - 0.046, y, z + 0.035, 0.036, 0.145, t - z - 0.064)
                d.block("GreyGasket", a + v - 0.078, y - outer * 0.092, z + 0.5, 0.04, 0.034, 0.16)
    b("Eaves", x - 0.13, y - 0.126, top + 0.03, X + 0.13, y + 0.126, top + 0.102)


def plaster(d, x, X, y, H=3.61, width=0.2, wall="Chalk", tile=True):
    b = d.box
    b(wall, x, y - width / 2, 0, X, y + width / 2, H)
    if tile:
        b("Dado", x, y - width / 2 - 0.011, 0.02, X, y + width / 2 + 0.011, 1.1)
        b("Sill", x, y - width / 2 - 0.019, 1.085, X, y + width / 2 + 0.019, 1.125)
        b("Skirting", x, y - width / 2 - 0.024, 0.002, X, y + width / 2 + 0.024, 0.118)


def doorway(d, c, y, w=1.48, H=3.61, side=1, door=1, gloss=False, narrow=False):
    b = d.box
    x = c - w / 2
    X = c + w / 2
    e = "GreyGasket" if gloss else "DoorEdge"
    leaf = "DoorWood" if narrow else "Walnut" if gloss else "Door"
    if narrow:
        e = leaf
    b("Chalk", x, y - 0.105, 2.8, X, y + 0.105, H)
    for f in (x, X):
        b(e, f - 0.05, y - 0.123, 0.0, f + 0.05, y + 0.123, 2.82)
    for h in (2.25, 2.775):
        b(e, x, y - 0.119, h, X, y + 0.119, h + 0.063)
    b(e, c - 0.026, y - 0.049, 2.28, c + 0.026, y + 0.049, 2.8)
    b("ClearPane", x, y - 0.009, 2.29, X, y + 0.009, 2.756)
    if not door:
        return
    for direction in ([-1, 1] if door == 2 else [1]):
        k = x + 0.064 if direction == 1 else X - 0.064
        t = w * 0.5 - 0.055 if door == 2 else min(1.04, w - 0.14)
        f = d.section(frame(k, y, side * 1.548 if direction == 1 else pi - side * 1.548))
        f.box(leaf, 0, -0.036, 0.033, t, 0.036, 2.24)
        for j in (-1, 1):
            if narrow:
                f.block("Charcoal", 0.346, j * 0.039, 1.125, 0.136, 0.012, 0.896)
                f.block("Frost", 0.346, j * 0.051, 1.151, 0.092, 0.013, 0.835)
                f.post("Brushed", t - 0.146, j * 0.103, 0.813, 0.556, 0.028)
                for h in (0.855, 1.327):
                    f.pole("Brushed", t - 0.146, j * 0.023, h, t - 0.146, j * 0.102, h, 0.021)
                continue
            f.block("DoorEdge", t / 2, 0.044 * j, 0.18, t - 0.17, 0.018, 0.76)
            f.block("Frost" if gloss else "Dado", t / 2, 0.046 * j, 1.29, t - 0.23, 0.019, 0.76)
            f.pole("BrassHandle", t - 0.13, j * 0.044, 1.06, t - 0.13, j * 0.113, 1.06, 0.033)
            f.pole("BrassHandle", t - 0.13, j * 0.113, 1.06, t - 0.26, j * 0.113, 1.06, 0.021)
    # Red room label and a white number strip over the leaf.
    d.block("SignRed", c, y - side * 0.124, 2.96, 0.56, 0.043, 0.215)
    for k in (-1, 0, 1):
        d.block("SignPaper", c + k * 0.11, y - side * 0.149, 3.021, 0.061, 0.013, 0.081)


def facade(
    d,
    x,
    X,
    y,
    H,
    doors=(),
    window_line=True,
    outer=1,
    material="Peach",
    door_side=-1,
    pair=False,
    blind=False,
    narrow=False,
):
    b = d.box

    def span(a, A):
        if A - a < 0.03:
            return
        if not window_line or A - a < 1.76:
            plaster(d, a, A, y, H, 0.2, material)
            return
        n = max(1, int((A - a) / 3.5 + 0.5))
        for i in range(n):
            l = a + i * (A - a) / n
            r = a + (i + 1) * (A - a) / n
            edge = 0.22 if (r - l) > 2.2 else 0.16
            base = 0.92 if outer == -1 else 1.15
            for j, k in ((l, l + edge), (r - edge, r)):
                plaster(d, j, k, y, H, 0.2, material)
            b(material, l + edge, y - 0.101, 0, r - edge, y + 0.101, base - 0.01)
            b("Chalk", l + edge, y - 0.102, 2.84, r - edge, y + 0.102, H)
            b("Skirting", l + edge, y - 0.117, 0.005, r - edge, y + 0.117, 0.117)
            window(
                d,
                l + edge,
                r - edge,
                y,
                base,
                2.84,
                max(2, round((r - l - edge * 2) / 0.86)),
                outer,
                blind,
            )
            b("Porcelain", l - 0.067, y - 0.123, 0, l + 0.067, y + 0.123, H)

    a = x
    for door in sorted(doors):
        c, w = door if type(door) in (tuple, list) else (door, 1.54)
        span(a, c - w / 2)
        doorway(d, c, y, w, H, door_side, 2 if pair else 1, pair, narrow)
        a = c + w / 2
    span(a, X)
    b("Eaves", x, y - 0.151, H - 0.148, X, y + 0.151, H - 0.04)


def lights(d, x, X, y, Y, H=3.61, cols=3, rows=3, grid=False):
    b = d.box
    if grid:
        step = 1.2
        for i in range(1, int((X - x) / step) + 1):
            j = x + i * step
            b("PearlGrey", j - 0.01, y, H - 0.024, j + 0.01, Y, H - 0.009)
        for i in range(1, int((Y - y) / step) + 1):
            j = y + i * step
            b("PearlGrey", x, j - 0.01, H - 0.024, X, j + 0.01, H - 0.009)
    for col in range(cols):
        for row in range(rows):
            u = x + (col + 0.5) * (X - x) / cols
            v = y + (row + 0.5) * (Y - y) / rows
            w = 0.675 if grid else 1.24
            r = 0.68 if grid else 0.248
            d.block("Aluminium", u, v, H - 0.102, w, r, 0.088)
            d.block("RoomStrip", u, v, H - 0.135, w - 0.056, r - 0.06, 0.036)
            if grid and col % 2:
                d.block("GreyLeg", u - 1.05, v, H - 0.093, 0.37, 0.37, 0.083)
                for i in range(-3, 4):
                    d.block("GreyGasket", u - 1.05, v + i * 0.046, H - 0.101, 0.292, 0.015, 0.018)


def rail(d, x, y, z, X, Y, Z, H=1.05, stride=1.24, r=0.04, metal="Silver", cap=None):
    n = max(1, round(hypot(X - x, Y - y) / stride))
    for i in range(n + 1):
        f = i / n
        d.post(metal, x + f * (X - x), y + f * (Y - y), z + f * (Z - z) - 0.05, H + 0.05, r, 7)
    for h in (H, 0.66 * H, 0.32 * H):
        d.pole(
            cap if cap and h == H else metal, x, y, z + h, X, Y, Z + h, r * 1.16 if h == H else r * 0.55, 8
        )


def drapes(d, x, X, y, z, top):
    d.pole("Aluminium", x, y, top, X, y, top, 0.035, 8)
    n = max(1, round((X - x) / 0.105))
    for i in range(n):
        a = x + (X - x) * i / n
        b = x + (X - x) * (i + 1) / n
        p = y + 0.067 * (1 if i % 2 == 0 else -1)
        q = y * 2 - p
        d.face(
            "CurtainFold" if i % 2 else "Spruce",
            [(a, p, z), (b, q, z), (b, q, top - 0.015), (a, p, top - 0.015)],
        )
    d.wall("CurtainShadow", x, y, X, y, top - 0.09, top - 0.01, 0.166)


def flag(d, x, y, z, w=1):
    d.block("FlagRed", x, y, z, w, 0.028, w * 2 / 3)
    for a, b, r in (
        (0.167, 0.50, 0.093),
        (0.333, 0.596, 0.033),
        (0.4, 0.535, 0.033),
        (0.4, 0.435, 0.033),
        (0.333, 0.367, 0.033),
    ):
        xx = x + w * (a - 0.5)
        zz = z + w * b
        for j in (-1, 1):
            for i in range(5):
                t = (2 * i / 5 - 0.5) * pi

                def corner(s):
                    return (xx + w * r * cos(s), y + j * 0.018, zz - w * r * sin(s))

                d.face("StarYellow", [corner(t), corner(t + 4 * pi / 5), corner(t + 6 * pi / 5)])


def slate(d, x, y, z=1.03, w=5.66, h=1.59, digital=True):
    # Wall behind teacher is to the north of the audience.
    b = d.box
    d.block("OakPanel", x, y, z - 0.17, w + 0.48, 0.08, h + 0.34)
    d.block("Aluminium", x, y - 0.052, z, w + 0.075, 0.065, h + 0.08)
    d.block("ChalkGreen", x, y - 0.099, z + 0.035, w - 0.03, 0.035, h - 0.026)
    if digital:
        d.block("GreyGasket", x - w * 0.247, y - 0.14, z + 0.026, w * 0.495, 0.073, h - 0.015)
        d.block("ScreenOff", x - w * 0.247, y - 0.184, z + 0.082, w * 0.495 - 0.106, 0.025, h - 0.127)
        d.block("Tap", x - 0.14, y - 0.2, z + 0.042, 0.026, 0.013, 0.013)
    b("Silver", x - w * 0.5 - 0.072, y - 0.215, z - 0.033, x + w * 0.5 + 0.072, y - 0.01, z + 0.038)
    b("Felt", x + 0.63, y - 0.205, z + 0.04, x + 0.88, y - 0.092, z + 0.104)
    for i in range(3):
        d.pole(
            "ChalkDust",
            x + 0.19 + i * 0.134,
            y - 0.144,
            z + 0.055,
            x + 0.277 + i * 0.134,
            y - 0.14,
            z + 0.055,
            0.012,
            5,
        )
    A = (x + w * 0.09, y - 0.126, z + h * 0.22)
    B = (x + w * 0.236, y - 0.126, z + h * 0.758)
    C = (x + w * 0.39, y - 0.126, z + h * 0.22)
    for a, b in [(A, B), (B, C), (C, A), (B, (B[0], B[1], A[2]))]:
        d.pole("ChalkDust", *a, *b, 0.009, 6)
    flag(d, x, y - 0.1, z + h + 0.214, 0.94)


def lectern(d, x, y, z=0, w=1.5):
    d.block("GreyGasket", x, y, z, w * 0.797, 0.641, 0.089)
    d.block("GreyLeg", x, y, z + 0.068, w * 0.67, 0.521, 0.637)
    d.block("CoolWhite", x, y, z + 0.647, w, 0.697, 0.448)
    d.block("Dado", x, y - 0.352, z + 0.731, w - 0.193, 0.016, 0.281)
    d.block("DeskMaple", x, y, z + 1.086, w + 0.046, 0.746, 0.052)
    d.post("PanelTeal", x - 0.491, y + 0.021, z + 1.138, 0.139, 0.041, 9)
    d.post("PearlGrey", x - 0.491, y + 0.021, z + 1.275, 0.041, 0.031)
    d.block("SignPaper", x - 0.022, y - 0.086, z + 1.139, 0.36, 0.261, 0.008)


def wood_row(d, x, y, z, n, pitch=0.633, bench="OiledTeak", back="BenchBack"):
    for i in range(n):
        a = x + (i - (n - 1) / 2) * pitch
        for side in (-1, 1):
            u = a + side * (pitch * 0.5 - 0.048)
            d.block("GreyLeg", u, y, z, 0.057, 0.563, 0.048)
            d.block("GreyLeg", u, y - 0.064, z + 0.01, 0.056, 0.063, 0.725)
            d.block("GreyLeg", u, y + 0.244, z + 0.01, 0.049, 0.053, 0.744)
            d.block("DeskSteel", u, y - 0.235, z + 0.417, 0.043, 0.051, 0.486)
        w = pitch - 0.026
        d.block(bench, a, y, z + 0.435, w, 0.38, 0.058)
        d.block(back, a, y - 0.224, z + 0.606, w, 0.067, 0.32)
        d.block("Walnut", a, y - 0.222, z + 0.905, w + 0.008, 0.074, 0.037)
        d.block("WritingDesk", a, y + 0.363, z + 0.743, pitch - 0.004, 0.338, 0.045)
        d.block("TimberEdge", a, y + 0.36, z + 0.706, w, 0.332, 0.042)
        d.block("GreyLeg", a, y + 0.489, z + 0.574, w, 0.031, 0.122)


def dogleg(d, height, W, lip, run, turn, back, count, up=-1, guard=True, cap="Silver"):
    # Looking down negative Y, the first flight is at X<0 by default.
    half = height * 0.5
    dx = run / count
    rise = half / count
    d.box("Terrazzo", -W, -back, half - 0.213, W, -lip - run, half)
    d.box("FloorTile", -W, -back, half - 0.03, W, -lip - run, half + 0.003)
    for lane in (0, 1):
        sign = up if lane == 0 else -up
        for i in range(count):
            y = -lip - i * dx
            z = rise * (i + 1) if lane == 0 else height - i * rise
            d.box("Terrazzo", sign * 0.031, y - dx, z - rise - 0.153, sign * W, y, z)
            a = y if lane == 0 else y - dx
            d.box("Nosing", sign * 0.046, a - 0.023, z - 0.015, sign * (W - 0.026), a + 0.023, z + 0.004)
        x = sign * 0.094
        a = 0 if lane == 0 else height
        rail(d, x, -lip + 0.012, a, x, -lip - run, half, 0.971, 1, 0.036, cap=cap)
        rail(d, x, -lip - run, half, x, -lip - run - 0.359, half, 0.971, 0.42, 0.036, cap=cap)
        if guard:
            u = sign * (W - 0.11)
            d.pole("Silver", u, -lip, a + 0.885, u, -lip - run, half + 0.885, 0.042)
            for j in [0, 0.33, 0.66, 1]:
                h = a + 0.885 + (half - a) * j
                d.pole("Silver", u, -lip - run * j, h, sign * W, -lip - run * j, h - 0.083, 0.025)
    d.pole(cap, -0.094, -lip - run - 0.357, half + 0.965, 0.094, -lip - run - 0.357, half + 0.965, 0.04)


def plaque(d, x, y, z, w, h, text, ink="#ffe9be", bg="#203532", font="simhei.ttf", lit=False):
    """Small labels rendered by the installed Chinese typeface at build time."""
    from pathlib import Path
    import io
    from PIL import Image, ImageDraw, ImageFont

    key = ("LitScreen" if lit else "Panel") + "_" + text + "_" + bg + "_" + ink
    if key not in d.model.mat:
        import os

        family = os.getenv("CAMPUS_FONT", str(Path(os.getenv("WINDIR", "C:/Windows")) / "Fonts" / font))
        f = ImageFont.truetype(family, 72)
        xx, yy, X, Y = f.getbbox(text)
        pad = max(5, round((Y - yy) * 0.14))
        img = Image.new("RGB", (X - xx + 2 * pad, Y - yy + 2 * pad), bg)
        ImageDraw.Draw(img).text((pad - xx, pad - yy), text, fill=ink, font=f)
        stream = io.BytesIO()
        img.resize((min(384, img.width), min(168, img.height)), Image.Resampling.LANCZOS).save(
            stream, format="PNG", optimize=True
        )
        d.model.material(key, "ffffff", tex=stream.getvalue())
    d.face(
        key,
        [(x - 0.5 * w, y, z), (x + 0.5 * w, y, z), (x + 0.5 * w, y, z + h), (x - 0.5 * w, y, z + h)],
        [(0, 1), (1, 1), (1, 0), (0, 0)],
    )


def portico(d, c, y, z, width=3.5, height=3.46, middle=1.85, depth=0.07):
    # Glazed surround with two leaves opened out. Viewed looking toward +Y.
    x = c - width / 2
    X = c + width / 2
    e = "Charcoal"
    top = height * 0.712
    for u in [x, c - middle * 0.5, c + middle * 0.5, X]:
        d.block(e, u, y, z, 0.063, 0.114, height)
    for h in [top, top + (height - top) * 0.5, height]:
        d.block(e, c, y, z + h, width, 0.112, 0.057)
    n = round(width / 0.94)
    for j in range(1, n):
        d.block(e, x + width * j / n, y, z + top, 0.045, 0.097, height - top)
    d.box("ClearPane", x, y - 0.023, z + top, X, y + 0.023, z + height)
    g = 0.5 * (width - middle)
    for i in (-1, 1):
        u = c + i * (middle + g) * 0.5
        for h in [0, 0.73, top - 0.056]:
            d.block(e, u, y, z + h, g, 0.119, 0.052)
        d.block("ClearPane", u, y, z, g - 0.036, 0.018, top)
        f = d.section(frame(c + i * (middle / 2 - 0.052), y, pi / 2))
        for s in [0, -middle * 0.49]:
            f.block(e, s, 0, z, 0.05, 0.075, top)
        for h in [0.019, top - 0.067]:
            f.block(e, -middle * 0.245, 0, z + h, middle * 0.49, 0.085, 0.052)
        f.block("ClearPane", -middle * 0.25, 0, z + 0.053, middle * 0.45, 0.019, top - 0.124)
        f.post("BrassHandle", -middle * 0.414, 0.082 * i, z + 0.72, 0.72, 0.02)


def planter(d, x, y, z, scale=1):
    d.post("GreyGasket", x, y, z, 0.666 * scale, 0.367 * scale, 12, 0.521 * scale)
    d.post("Clay", x, y, z + 0.653 * scale, 0.016 * scale, 0.498 * scale, 12)
    for j in range(7):
        a = j * pi / 3
        off = 0 if j == 6 else 0.262 * scale
        u = x + off * cos(a)
        v = y + off * sin(a)
        h = z + (0.64 if j < 6 else 0.78) * scale
        d.post("Hedge" if j % 3 else "Hedge2", u, v, h, 0.275 * scale, 0.278 * scale, 7, 0.298 * scale)
        d.post(
            "Hedge2" if j % 3 else "Hedge",
            u,
            v,
            h + 0.273 * scale,
            0.245 * scale,
            0.298 * scale,
            7,
            0.114 * scale,
        )


def roof(d, x, y, X, Y, z, rise=1.36):
    # Hipped roof with a short ridge on the longer dimension.
    a = x - 0.44
    b = X + 0.44
    e = y - 0.44
    f = Y + 0.44
    r = 0.47 * min(b - a, f - e)
    d.box("Eaves", a, e, z - 0.194, b, f, z)
    v = [(a, e, z), (b, e, z), (b, f, z), (a, f, z)]
    if b - a > f - e:
        p = (a + r, 0.5 * (e + f), z + rise)
        q = (b - r, 0.5 * (e + f), z + rise)
        corners = [p, q, q, p]
    else:
        p = ((a + b) / 2, e + r, z + rise)
        q = ((a + b) / 2, f - r, z + rise)
        corners = [p, p, q, q]
    for i in range(4):
        t = [v[i - 1], v[i], corners[i]]
        if corners[i - 1] != corners[i]:
            t.append(corners[i - 1])
        d.face("Roof", t, repeat=2.61)
        d.pole("Ridge", *v[i], *corners[i], 0.064, 6)
    d.pole("Ridge", *p, *q, 0.095, 7)


def turn_window(m, o, back, step, n, name, mid, outer=0):
    """Fit windows at landings, including courts behind recessed stairs."""
    depth = outer or back
    for i in range(n - 1):
        z = step * (i + 0.5)
        for k in mid:
            m.opening(k, o, (-1.838, -depth - 0.582, z + 0.704), (1.838, -back + 0.362, z + 2.797))
        if depth > back + 0.37:
            m.opening(mid[0], o, (-1.776, -depth + 0.123, z - 0.221), (1.776, -back - 0.01, z + 3.176))
    d = m.build(name + " · 半层采光窗", o)
    z = step * 0.5
    window(d, -1.833, 1.833, -back + 0.02, z + 0.708, z + 2.784, 5, -1)
    if depth > back + 0.37:
        for i in (-1, 1):
            d.wall("Chalk", 1.854 * i, -depth, 1.854 * i, -back, z + 0.546, z + 2.929, 0.157)
        d.box("Porcelain", -1.854, -depth, z + 0.569, 1.854, -back, z + 0.697)
        d.box("Porcelain", -1.854, -depth, z + 2.791, 1.854, -back, z + 2.933)
    d.end([step * i for i in range(n - 1)])
