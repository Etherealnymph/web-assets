"""Report hall entrance courts and interior corridors in the supplied building frame."""

from building import frame, pi, cos, sin
from joinery import lights, planter, roof
from lettering import glyph

hall_frame = frame(-124.889748, -196.288345, 0.00751, 0.410)
# X points to audience right. The public stage view centres the middle seats.
stage_frame = hall_frame.turn(0, -1.619, -pi / 2)
rear = -11.605
upper = 2.08
half = 7.644


def arch(g, left, right, width, top, centre, north=False):
    # A pair of open doors, a two-part transom and the fixed sidelights.
    e = "Charcoal"
    a, c = width / 2, centre / 2
    head = 0.665 * top
    for l, r in ((left, -a), (a, right)):
        g.box("Peach", l, -0.12, 0, r, 0.12, 4.488)
        g.box("GreyTile", l, -0.14, 0.002, r, 0.122, 0.227)
    g.box("Peach", -a, -0.127, top, a, 0.133, 4.493)
    for h in (head, (top + head) / 2, top):
        g.block(e, 0, -0.044, h - 0.025, width, 0.126, 0.06)
    g.block("ClearPane", 0, -0.051, head, width, 0.012, top - head)
    g.block(e, 0, -0.048, head, 0.053, 0.106, top - head)
    for i in (-1, 1):
        n = 3 if north else 1
        for j in range(n + 1):
            u = (c + j * (a - c) / n) * i
            g.block(e, u, -0.042, 0, 0.06, 0.136, top)
        u = i * (a + c) / 2
        for h in (0.01, head * 0.33, head * 0.66):
            g.block(e, u, -0.046, h, a - c, 0.133, 0.048)
        g.block("ClearPane", u, -0.047, 0.02, a - c, 0.012, head)
        if north:
            g.block("Tap", i * (c + 0.529), -0.114, 1.159, 1.036, 0.023, 0.098)
            for h in (0.947, 1.026):
                g.block("PearlGrey", i * (c + 0.531), -0.114, h, 1.036, 0.021, 0.019)
        f = g.section(frame(i * (c - 0.04), -0.033, pi / 2))
        for s in [0.0, -c]:
            f.block(e, s, 0, 0.023, 0.049, 0.066, head - 0.03)
        for h in [0.023, head - 0.057]:
            f.block(e, -0.5 * c, 0, h, c, 0.063, 0.056)
        f.block("ClearPane", -0.5 * c, 0, 0.05, c - 0.024, 0.011, head - 0.107)
        for j in (-1, 1):
            f.post("Silver" if north else "BrassHandle", -c + 0.092, 0.082 * j, 0.798, 0.74, 0.022)
            for h in (0.838, 1.495):
                f.pole("Brushed", -c + 0.092, 0, h, -c + 0.092, 0.082 * j, h, 0.016, 6)
        if north:
            for h, col, size in (
                (1.159, "Tap", 0.092),
                (1.026, "PearlGrey", 0.017),
                (0.947, "PearlGrey", 0.017),
            ):
                f.block(col, -0.5 * c, 0, h, c - 0.044, 0.023, size)


def forecourt(g):
    # Hexagonal pavers laid into a mortar bed, with a flush slot drain.
    g.box("Grout", -5.56, -15.4, -0.403, 5.56, -2.66, -0.324)
    radius = 0.139
    stride = radius * 3**0.5
    for j in range(60):
        y = -2.872 - 1.5 * radius * j
        for k in range(-22, 23):
            x = (k + (j % 2) * 0.5) * stride
            mat = (
                "SandPaver"
                if j % 4 == 1 and (k + j // 4 * 2) % 4 == 1
                else ("BrickPaver" if (k * 3 + j * 5) % 7 else "DarkPaver")
            )
            g.face(
                mat,
                [
                    (x + 0.1355 * cos((i + 0.5) * pi / 3), y + 0.1355 * sin((i + 0.5) * pi / 3), -0.318)
                    for i in range(6)
                ],
            )
    for i in (-1, 1):
        g.block("Sill", 5.603 * i, -9.09, -0.394, 0.155, 12.657, 0.125)
        g.box("Garden", 5.678 * i, -14.98, -0.408, 12.61 * i, -0.26, -0.331)
    g.block("Charcoal", 0, -5.148, -0.317, 11.026, 0.206, 0.016)
    for i in range(-52, 53):
        g.block("GreyLeg", i * 0.105, -5.148, -0.301, 0.026, 0.21, 0.008)
    for j in range(3):
        g.box("StepStone", -5.423, -2.076 - j * 0.35, -0.386, 5.423, 0.051, -0.108 * j)
    for i in (-1, 1):
        g.block("Limestone", i * 5.532, -1.374, -0.348, 0.245, 2.756, 0.518)
        planter(g, i * 4.316, -1.076, 0, 1.08)
    # The lattice occupies only the west return seen to the right of the door.
    for j in range(10):
        g.block("Porcelain", 4.40 + j * 0.582, -0.183, 0.072, 0.131, 0.138, 3.91)
    for j in range(8):
        g.block("Porcelain", 7.019, -0.191, 0.058 + j * 0.545, 5.362, 0.157, 0.112)
    g.box("Porcelain", -14.922, -0.453, 3.995, 13.89, -0.114, 5.57)
    g.box("Sill", -14.96, -0.627, 5.553, 13.92, -0.117, 5.651)
    for j in range(5):
        g.post("RoomStrip", (j - 2) * 2.007, -0.324, 3.942, 0.06, 0.091)
    for i, c in enumerate("报告厅"):
        glyph(g, c, "BrassRelief", (i - 1) * 1.594, -0.513, 4.368, 1.009, 0.889, 0.064)


def east_side(d):
    g = d.section(frame(14.434, 0, pi / 2))
    arch(g, -9.435, 9.442, 2.953, 3.499, 1.891)
    g.box("FloorTile", -9.361, -4.181, -0.386, 9.515, 0, 0.001, 3.6)
    for i in range(1, 4):
        g.box("StepStone", -4.562, -4.174 - i * 0.318, -0.386, 4.562, -4.154, -i * 0.086)
    for side in (-1, 1):
        for u in (2.201, 6.812):
            v = u * side
            g.block("Porcelain", v, -1.46, -0.003, 0.493, 0.507, 3.925)
            g.block("GreyTile", v, -1.46, -0.018, 0.67, 0.705, 0.485)
            g.block("Eaves", v, -1.46, 0.451, 0.689, 0.731, 0.075)
            g.block("Sill", v, -1.46, 0.534, 0.566, 0.597, 0.048)
            g.block("Eaves", v, -1.46, 3.623, 0.726, 0.747, 0.183)
        g.block("Porcelain", side * 4.498, -1.46, 0, 4.02, 0.728, 0.421)
        g.block("Garden", side * 4.498, -1.46, 0.413, 3.963, 0.649, 0.038)
        for j in range(10):
            x = side * (2.80 + j * 0.378)
            for k in range(6):
                ang = 2 * pi * k / 6 + 1.578 * j
                h = 0.968 + 0.387 * cos(j + 0.79 * k)
                u = x + 0.217 * cos(ang)
                v = -1.47 + 0.207 * sin(ang)
                g.pole("Hedge", x, -1.46, 0.435, u, v, h, 0.026, 5, True, 0.016)
                g.pole(
                    "LeafLight" if (k + j) % 2 else "Hedge",
                    u,
                    v,
                    h - 0.137,
                    x + 0.45 * cos(ang),
                    v + 0.167 * sin(ang),
                    h + 0.516,
                    0.11,
                    5,
                    True,
                    0.016,
                )
        g.block("Window", side * 4.916, -0.143, 1.32, 3.29, 0.093, 1.308)
        for j in range(-3, 4):
            g.block("Charcoal", side * 4.916 + 0.519 * j, -0.198, 1.318, 0.037, 0.05, 1.314)
        # A waiting chair on each side, against the wall inside the foyer.
        for j in (2.077, 2.815):
            x = side * j
            g.block("OakPanel", x, 0.478, 0.454, 0.576, 0.472, 0.10)
            g.block("OakPanel", x, 0.242, 0.488, 0.584, 0.076, 0.523)
            g.block("BenchBack", x, 0.24, 0.994, 0.616, 0.079, 0.056)
            for s in (-1, 1):
                g.block("Walnut", x + s * 0.254, 0.275, 0, 0.039, 0.039, 0.483)
                g.block("Walnut", x + s * 0.254, 0.687, 0, 0.039, 0.039, 0.483)
                g.block("OakPanel", x + s * 0.263, 0.48, 0.61, 0.064, 0.477, 0.084)
    g.box("Porcelain", -9.65, -4.162, 3.631, 9.65, 0.144, 3.743)
    g.box("Sill", -9.573, -2.51, 3.759, 9.57, -2.277, 3.923)


def foyer(g):
    # Inside face of the north gallery. Abstract sun and open-book relief.
    g.block("BronzeBoard", 0, 3.321, 0.443, 6.441, 0.069, 2.888)
    f = g.section(frame(0, 3.269, 0, 2.069))

    def disc(x, z, r):
        f.face(
            "AgedGold", [(x + r * cos(j * pi / 18), -0.006, z + r * sin(j * pi / 18)) for j in range(36)]
        )

    disc(0, 0, 0.503)
    for i in range(36):
        a = pi * i / 18
        r = min(2.891, 1.114 / (abs(sin(a)) + 0.002))
        f.pole("AgedGold", 0.544 * cos(a), 0, 0.544 * sin(a), r * cos(a), 0, r * sin(a), 0.011, 5)
    for s in (-1, 1):
        for j in range(3):
            x = (0.861 + 0.712 * j) * s
            z = 0.18 - j * 0.21
            disc(x, z, 0.141)
            f.face(
                "AgedGold",
                [
                    (x - 0.176, -0.019, -0.724),
                    (x - 0.139, -0.019, z - 0.164),
                    (x + 0.14, -0.019, z - 0.164),
                    (x + 0.179, -0.019, -0.724),
                ],
            )
        for j in (0, 1):
            h = -1.13 - j * 0.186
            f.face(
                "AgedGold",
                [
                    (0, -0.052, h),
                    (s * 2.699, -0.052, h + 0.401),
                    (s * 2.65, -0.052, h + 0.507),
                    (s * 1.21, -0.052, h + 0.465),
                    (0, -0.052, h + 0.127),
                ],
            )
    g.block("Garnet", 2.201, 2.858, 0, 1.541, 0.593, 0.717)
    g.block("Berry", 2.201, 2.858, 0.71, 1.594, 0.607, 0.052)
    for i in range(12):
        g.block("DrapeRed", 1.521 + i * 0.126, 2.552, 0, 0.06, 0.036, 0.725)


def rear_gallery(d):
    # The two upper exits lead to one transverse gallery. Its only flight
    # turns along the north wall and comes down immediately west of the glass.
    d.box("AuditoriumCarpet", -11.015, -14.451, 0, 7.773, rear, upper)
    d.box("Porcelain", -11.112, -14.548, 4.825, 7.841, rear, 5.026)
    d.box("Porcelain", -11.142, -14.331, 4.576, -7.577, -6.111, 4.896)
    d.box("CoolWhite", 7.602, -14.412, upper, 7.79, rear, 4.996)
    start = -5.566
    length = start - rear
    n = 14
    for i in range(n):
        y = start - i * length / n
        z = (i + 1) * upper / n
        d.box("StepStone", -11.022, y - length / n - 0.001, 0, -7.736, y, z)
        d.block("GreyLeg", -9.379, y - 0.039, z, 3.241, 0.072, 0.006)
    for x in (-10.867, -7.912):
        for i in range(6):
            d.post("GreyLeg", x, start - i * length / 5, upper * i / 5 - 0.027, 1.081, 0.031)
        d.pole("GreyLeg", x, start, 0.992, x, rear, upper + 0.992, 0.045)
    for i in range(5):
        d.block("RoomStrip", i * 3.726 - 8.06, -12.533, 4.786, 0.412, 0.547, 0.048)


def shell(m):
    for k, c in [
        ("Grout", "573a30"),
        ("BrickPaver", "995043"),
        ("DarkPaver", "873e36"),
        ("SandPaver", "cd934c"),
        ("BrassRelief", "ac7b32"),
        ("BronzeBoard", "201d1b"),
        ("AgedGold", "514632"),
        ("AuditoriumCarpet", "70695f"),
    ]:
        m.material(k, c)
    d = m.build("报告厅 · 门厅与东廊", hall_frame, 903603130)
    b = d.box
    b("FloorTile", -14.68, -9.56, -0.363, 14.421, 9.56, 0, 3.9)
    b("GreyTile", -14.72, -9.57, 0, 14.49, -9.33, 0.534)
    b("Peach", -14.68, -9.55, 0.53, 14.491, -9.35, 4.78)
    b("Peach", -14.66, -9.42, 0, -14.445, 9.53, 4.78)
    b("Chalk", rear, 6.051, 4.737, 14.52, 9.528, 4.91)
    b("Chalk", 11.938, -9.53, 4.737, 14.52, 6.013, 4.91)
    lights(d, -11.542, 11.574, 6.91, 9.088, 4.736, 7, 1)
    lights(d, 12.349, 14.12, -9.05, 9.06, 4.736, 1, 6)
    for y in (-9.49, 9.49):
        d.wall("Porcelain", -14.67, y, 14.522, y, 4.50, 10.523, 0.286)
        d.wall("Eaves", -14.74, y, 14.579, y, 4.43, 4.553, 0.509)
    for x in (-14.59, 14.445):
        d.wall("Porcelain", x, -9.46, x, 9.46, 4.5, 10.523, 0.286)
        d.wall("Eaves", x, -9.68, x, 9.68, 4.426, 4.571, 0.514)
    b("Chalk", -14.559, -9.434, 8.64, 14.57, 9.444, 8.852)
    roof(d, -14.68, -9.56, 14.593, 9.56, 10.59, 2.76)
    north = d.section(frame(-0.654, 9.51, pi))
    arch(north, -15.212, 14.016, 8.644, 3.937, 2.372, True)
    forecourt(north)
    foyer(north)
    east_side(d)
    d.end()
    gallery = m.build("报告厅 · 北门直梯与后排横廊", stage_frame, 903603130)
    rear_gallery(gallery)
    gallery.end()
