"""Fly campus circuits with the keyboard and optionally capture every leg."""

import argparse, time, math
from journey import ARGS, open_scene, sync_playwright
from pathlib import Path

SURVEYS = {
    "uestc-shahe": [
        (128, 336, "south", 82, 177),
        (-25, 300, "library", -110, 220),
        (-312, 242, "xinyuan", -438, 160),
        (-348, 58, "gym", -200, 30),
        (-290, -47, "west", -174, -93),
        (-324, -205, "swimming", -282, -133),
        (-191, -354, "north", -88, -279),
        (-5, -322, "courts", -143, -181),
        (121, -309, "east-gate", 23, -229),
        (111, -107, "wanyou", 59, -167),
        (18, -84, "canteen", -34, -146),
        (-151, -61, "science", -36, 2),
        (320, -126, "east", 186, -57),
        (330, 78, "medicine", 208, 10),
        (353, 198, "yifu", 265, 114),
        (304, 305, "south-gate", 233, 202),
        (125, 230, "second", 218, 138),
        (-57, 97, "grove", 74, 142),
        (97, 144, "home", 72, 226),
    ],
    "zju-zijingang": [
        (100, 890, "south", 45, 570),
        (-964, 690, "museum", -804, 519),
        (-1073, 368, "yuhu", -844, 344),
        (-622, 269, "bridge", -762, 202),
        (-683, 21, "hetong", -564, -25),
        (-1021, -469, "yinquan", -763, -372),
        (-679, -463, "student-street", -522, -385),
        (-405, -281, "silver-courts", -529, -386),
        (-453, -631, "west", -296, -343),
        (-99, -418, "north", -221, -290),
        (-22, -834, "lantian", 184, -729),
        (537, -834, "ziju", 465, -657),
        (99, -352, "membrane", 171, -447),
        (279, -199, "twin-tracks", 338, -282),
        (331, -427, "canteen", 465, -608),
        (947, -670, "east", 756, -732),
        (1105, -476, "pitches", 1067, -585),
        (1056, -373, "pool", 904, -512),
        (674, -289, "pontoons", 733, -355),
        (791, -153, "yangming", 783, -227),
        (1129, -95, "gate", 1050, -234),
        (884, 117, "east1", 974, 46),
        (726, 213, "linshui", 818, 100),
        (947, 337, "canopy", 916, 206),
        (467, -163, "hall", 612, -122),
        (667, -72, "waterfront-theatre", 599, -140),
        (602, 133, "lake", 712, 33),
        (634, 194, "swan-house", 696, 244),
        (997, 484, "east4", 870, 364),
        (789, 601, "alumni", 826, 488),
        (377, 389, "west4", 529, 271),
        (243, -87, "main-east", 108, -37),
        (55, 201, "main", 61, -35),
        (23, 158, "courts", 67, 71),
        (-193, 112, "pond", -24, 79),
        (-33, -127, "academy", -16, 28),
        (-16, 493, "home", 100, 562),
    ],
    "zju-yuquan": [
        (451, 363, "east", 263, 219),
        (118, 402, "teaching", 170, 295),
        (-92, 601, "south", 72, 499),
        (-186, 688, "southgate", -148, 538),
        (-5, 489, "science", -147, 394),
        (-370, 379, "west", -199, 335),
        (-384, 208, "westgate", -251, 305),
        (-453, 51, "ridge", -226, 149),
        (-188, -113, "seventh", -153, 11),
        (54, 165, "library", -112, 143),
        (117, 61, "lawn", 43, 201),
        (336, -143, "relief", 245, -209),
        (256, -207, "center", 166, -102),
        (-46, -115, "atrium", 47, -170),
        (-45, -375, "north", 53, -250),
        (342, -690, "northgate", 261, -573),
        (167, -613, "dorm", 247, -479),
        (453, -533, "international", 331, -432),
        (522, -261, "canteen", 389, -255),
        (594, -38, "newbridge", 514, -124),
        (523, 82, "bridge", 442, 10),
        (344, 188, "stadium", 237, 88),
        (218, 143, "home", 188, 259),
    ],
}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("dest", type=Path, nargs="?")
parser.add_argument("--campus", choices=["hust-coaster", *SURVEYS], default="hust-coaster")
args = parser.parse_args()
dest = args.dest
if dest:
    dest.mkdir(exist_ok=True, parents=True)


def where():
    return p.evaluate(
        """()=>{const u=Campus.vec(0,0,-1).applyQuaternion(trace.q);return [...trace.p.toArray(),Math.atan2(u.x,-u.z),Math.asin(u.y)]}"""
    )


def snap(name):
    if dest:
        p.screenshot(path=str(dest / (name + ".jpg")), type="jpeg", quality=91)
    print(name, [round(a, 2) for a in where()], flush=True)


def aim(x, z):
    a, _, c, _, _ = where()
    for i in range(5):
        current = where()[3]
        delta = math.atan2(x - a, c - z) - current
        change = math.atan2(math.sin(delta), math.cos(delta))
        if abs(change) < 0.025:
            break
        key = "ArrowRight" if change > 0 else "ArrowLeft"
        p.keyboard.down(key)
        p.wait_for_timeout(1000 * abs(change) / 1.88)
        p.keyboard.up(key)
        p.wait_for_timeout(160)


def frame_landmark(x, z):
    aim(x, z)
    a, h, c, _, _ = where()
    # The old fixed inclination looked past nearby roofs on short legs.
    goal = -math.atan2(max(h - 6, 1), max(math.hypot(x - a, z - c), 12))
    for _ in range(4):
        turn = goal - where()[4]
        if abs(turn) < 0.042:
            break
        key = "ArrowUp" if turn > 0 else "ArrowDown"
        p.keyboard.down(key)
        p.wait_for_timeout(1000 * abs(turn) / 1.45)
        p.keyboard.up(key)
        p.wait_for_timeout(225)


def fly(x, z, title):
    start = time.monotonic()
    a, b, c, _, _ = where()
    while math.hypot(a - x, c - z) > 18:
        aim(x, z)
        meters = math.hypot(a - x, c - z)
        sec = max(0.1, min(6.2, (meters - 3) / 53))
        p.keyboard.down("w")
        p.wait_for_timeout(1000 * sec)
        p.keyboard.up("w")
        p.wait_for_timeout(246)
        a, b, c, _, _ = where()
        if time.monotonic() - start > 115:
            raise Exception((title, where()))
    snap(title)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium", args=ARGS)
        ctx, p, errors = open_scene(browser, args.campus, 1024, 600)
        p.locator("#board").click()
        p.keyboard.press("Space")
        p.wait_for_timeout(1200)
        p.keyboard.press("g")
        p.wait_for_selector("[data-mode=walk]", timeout=35000)
        p.keyboard.down("w")
        p.wait_for_timeout(1900)
        p.keyboard.up("w")
        snap("foot")
        origin = where()[:3]
        p.keyboard.press("u")
        p.wait_for_selector("[data-mode=air]")
        p.keyboard.down("e")
        p.wait_for_timeout(3650)
        p.keyboard.up("e")
        p.keyboard.down("Shift")
        views = {
            "westwall": (-968, -321),
            "woods": (-610, -1042),
            "foothills": (-353, -1120),
            "ridge": (423, -1157),
            "lake": (1436, -1360),
            "overpass": (1242, -1756),
            "waterside": (1539, -1215),
            "gym": (1980, -779),
            "eastwall": (1965, -750),
            "eastlib": (1828, -461),
            "home": (0, -359),
        }
        legs = [
            (-1, -345, "axis"),
            (-442, -494, "west"),
            (-898, -481, "zisong"),
            (-1161, -404, "westwall"),
            (-952, -939, "woods"),
            (-247, -1319, "foothills"),
            (333, -1490, "ridge"),
            (1221, -1385, "lake"),
            (1152, -1538, "overpass"),
            (1560, -1390, "waterside"),
            (1560, -1174, "shore"),
            (1887, -800, "gym"),
            (2154, -564, "eastwall"),
            (1903, -396, "eastlib"),
            (1291, -710, "east9"),
            (543, -424, "stadium"),
            (72, -194, "home"),
        ]
        overhead = {"lake", "shore", "westwall", "eastwall", "eastlib"}
        if args.campus in SURVEYS:
            survey = SURVEYS[args.campus]
            legs = [(x, z, name) for x, z, name, _, _ in survey]
            views = {name: (a, b) for x, z, name, a, b in survey}
            overhead = {leg[2] for leg in survey[1::3]}
        for x, z, name in legs:
            fly(x, z, name)
            if name in views:
                frame_landmark(*views[name])
                p.wait_for_timeout(600)
                snap(name + "-in")
            assert p.evaluate("trace.mode==='air'")
            assert not errors, errors[:4]
            if name in overhead:
                p.keyboard.press("t")
                p.wait_for_timeout(800)
                snap(name + "-down")
                p.keyboard.press("t")
                p.wait_for_timeout(800)
        p.keyboard.up("Shift")
        p.keyboard.press("u")
        p.wait_for_selector("[data-mode=walk]")
        snap("landed")
        assert not errors, errors
        assert math.dist(origin, where()[:3]) < 0.5
        browser.close()
