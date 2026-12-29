"""Walk campus forecourts and corridors. Exercise signs, stairs and entrances.

Runs the file:// pages in an offline Chromium context. The observation
probe projects each physical sign to screen pixels. Route selection and
movement are performed only by the visible controls or input devices.
"""

import argparse
from math import dist
from pathlib import Path
from journey import ARGS, open_scene, sync_playwright
from interiors import OBSERVER

BOARDS = [
    (43, [1, 2, 17, 20, 12, 6], [1, 2, 17, 12]),
    (44, [1, 24, 5, 4, 23, 21], [24, 21, 1, 5]),
    (45, [8, 26, 7, 10, 15, 14], [8, 7, 26, 10]),
]
POINT = """([stop,marker,i])=>{
  const [,,px,pz,cx,cz]=site.chapters.concat(site.places)[stop]
  const len=Math.hypot(cx-px,cz-pz),co=(pz-cz)/len,si=(cx-px)/len
  const u=marker?3.34-.87:(565/668-.5)*3.445-.87
  const h=marker?1.463+(.5-(143+91*i)/552)*2.551:1.806+(.5-(86+58*i)/421)*2.171
  const v=Campus.vec(cx+u*co-.13*si,h,cz+u*si+.13*co).project(trace.world.cam)
  return [(v.x+1)*.5*innerWidth,(1-v.y)*.5*innerHeight]
}"""


def photo(page, dest, name):
    if not dest:
        return
    dest.mkdir(exist_ok=True, parents=True)
    page.screenshot(path=str(dest / (name + ".jpg")), quality=91)


def signs(browser, data, output):
    stop, plan, post = data
    ctx, p, errors = open_scene(
        browser, "uestc-shahe", 1320, 788, True, "?mode=walk&stop=" + str(stop)
    )
    try:
        p.wait_for_function("trace.mode==='walk'")
        p.wait_for_timeout(3078)
        sites = p.evaluate("site.chapters.concat(site.places)")
        start = p.evaluate("trace.p.toArray()")
        print("position", stop, start, flush=True)
        widths = (
            [(1320, 788), (390, 844), (568, 320), (320, 568)]
            if stop == 43
            else [(1170, 752), (390, 844)]
        )
        for w, h in widths:
            p.set_viewport_size(dict(width=w, height=h))
            p.wait_for_timeout(360)
            photo(p, output, f"board{stop}-{w}")
            assert dist(start[::2], sites[stop][2:4]) < 0.6
            for k, items in enumerate([plan, post]):
                for i, idx in enumerate(items):
                    x, y = p.evaluate(POINT, [stop, k, i])
                    assert 0 < x < w and 0 < y < h, (w, h, x, y)
                    if w == 1170:
                        p.mouse.click(x, y)
                    else:
                        p.touchscreen.tap(x, y)
                    p.locator("#atlas[open]").wait_for(timeout=3100)
                    assert p.locator("#spot").inner_text() == sites[idx][0], (
                        stop,
                        k,
                        i,
                        p.locator("#spot").inner_text(),
                    )
                    p.keyboard.press("m")
                    p.locator("#atlas[open]").wait_for(state="hidden", timeout=3100)
            print(sites[stop][0], w, "10 targets OK", flush=True)
        p.touchscreen.tap(*p.evaluate(POINT, [stop, 0, 1]))
        p.locator("#route").tap()
        p.locator("#directions:visible").wait_for()
        photo(p, output, f"route{stop}")
        p.locator("#stroll").tap()
        p.wait_for_function(
            "a=>Math.hypot(trace.p.x-a[0],trace.p.z-a[2])>2.3", arg=start, timeout=4600
        )
        assert not errors, errors
    finally:
        ctx.close()


def museum(browser, output):
    ctx, p, errors = open_scene(
        browser, "zju-zijingang", 1180, 743, False, "?mode=air&trail=sky&stop=4"
    )

    def approach(name, until):
        p.keyboard.down("w")
        try:
            p.wait_for_function(until, timeout=14400)
        finally:
            p.keyboard.up("w")
        p.wait_for_timeout(265)
        photo(p, output, name)

    try:
        p.wait_for_function("trace.mode==='air'")
        p.keyboard.press("v")
        photo(p, output, "museum")
        p.keyboard.press("g")
        p.wait_for_function("trace.mode==='walk'")
        base = p.evaluate("trace.p.y")
        photo(p, output, "gallery")
        approach("forecourt", "trace.p.z<600.7")
        approach("lobby", "trace.p.z<591.6")
        assert 0.18 < p.evaluate("trace.p.y") - base < 0.4
        approach("reading", "trace.mode==='inside'")
        assert p.locator("#landmark").inner_text() == "方闻馆"
        p.keyboard.press("i")
        p.wait_for_function("trace.mode==='walk'")
        assert 589 < p.evaluate("trace.p.z") < 593
        forward(p, "trace.mode==='walk' && trace.p.z>599")
        photo(p, output, "museum-return")
        print("Museum, stairs and Fang Wen Library OK")
        assert not errors, errors
    finally:
        ctx.close()


def forward(p, until):
    p.keyboard.down("Shift")
    p.keyboard.down("w")
    try:
        p.wait_for_function(until, timeout=16600)
    finally:
        p.keyboard.up("w")
        p.keyboard.up("Shift")


def on_foot(p, stop):
    p.keyboard.press("m")
    p.locator("#atlas[open]").wait_for()
    p.locator(f"[data-chapter='{stop}']").tap()
    p.locator("#toWalk").tap()
    p.wait_for_function("trace.mode==='walk'&&!document.querySelector('#atlas[open]')")


def south_gate(browser, output):
    ctx, p, errors = open_scene(
        browser,
        "uestc-shahe",
        1220,
        746,
        True,
        "?mode=walk&stop=0&season=autumn&time=night&weather=0",
    )
    try:
        p.wait_for_function(
            "trace.mode==='walk' && trace.p.z>299 && TourUI.state.daypart===3"
        )
        photo(p, output, "gate-night")
        forward(p, "trace.p.z<283.6")
        photo(p, output, "gate-close")
        forward(p, "trace.p.z<262.6")
        assert 97 < p.evaluate("trace.p.x") < 100
        assert p.locator("#landmark").inner_text() == "南门导览图"
        on_foot(p, 42)
        p.wait_for_function("trace.p.z<247")
        photo(p, output, "square-night")
        on_foot(p, 0)
        for i in range(3):
            p.keyboard.press("j")
            p.wait_for_function("i=>TourUI.state.daypart===i", arg=i)
            p.wait_for_timeout(900)
            photo(p, output, "gate-" + str(i))
        print("Shahe crossing, south gate, plaza, four daylight settings OK")
        assert not errors, errors
    finally:
        ctx.close()


def north_walk(browser, output):
    ctx, p, errors = open_scene(
        browser, "uestc-shahe", 1110, 695, True, "?mode=air&trail=sky&stop=46"
    )
    p.evaluate(OBSERVER)
    try:
        p.wait_for_function("trace.mode==='air'")
        photo(p, output, "north-orbit")
        p.keyboard.press("g")
        p.wait_for_function("trace.mode==='walk' && trace.p.x< -205")
        photo(p, output, "north-start")
        forward(p, "trace.p.x> -197")
        p.locator("#seat").tap()
        p.wait_for_selector("[data-reading]")
        photo(p, output, "north-book")
        p.keyboard.press("m")
        p.locator("#atlas[open]").wait_for()
        current = "[data-chapter][aria-pressed=true]"
        assert p.locator(current).get_attribute("data-chapter") == "46"
        p.keyboard.press("m")
        p.keyboard.press("l")
        photo(p, output, "north-page")
        p.keyboard.press("m")
        p.locator("#atlas[open]").wait_for()
        assert p.locator(current).get_attribute("data-chapter") == "47"
        assert p.locator("#spot").inner_text() == "乒乓球场"
        p.keyboard.press("m")
        # Continue past the sports courts before the last page wraps.
        count = p.evaluate("site.chapters.length + site.places.length")
        for _ in range(47, count):
            p.keyboard.press("l")
        p.keyboard.press("m")
        p.locator("#atlas[open]").wait_for()
        assert p.locator(current).get_attribute("data-chapter") == "0"
        p.keyboard.press("m")
        p.keyboard.press("e")
        p.wait_for_selector("[data-reading]", state="detached")
        forward(p, "trace.p.x> -186")
        photo(p, output, "north-middle")
        forward(p, "trace.p.x> -171")
        assert p.evaluate("trace.p.z< -269")
        on_foot(p, 29)
        photo(p, output, "north-door")
        forward(p, "trace.mode==='inside'")
        assert p.locator("#landmark").inner_text() == "北区宿舍12栋"
        photo(p, output, "north-12")
        p.keyboard.press("i")
        p.wait_for_function("trace.mode==='walk'")
        door = p.evaluate("site.rooms.find(r=>r[0]===29).slice(2,4)")
        assert dist(p.evaluate("[trace.p.x,trace.p.z]"), door) < 4
        forward(p, "trace.mode==='walk' && trace.p.z> -269.1")
        photo(p, output, "north-return")
        print("Shahe drone landing, full pergola, reading map and dorm 12 OK")
        assert not errors, errors
    finally:
        ctx.close()


def haina(browser, output):
    """Walk the main lawn from the glass doors through the freestanding arch."""
    ctx, p, errors = open_scene(
        browser, "zju-zijingang", 1144, 680, True, "?mode=air&trail=sky&stop=112&time=day"
    )
    p.evaluate(OBSERVER)
    local = "Campus.doorLocal(site.rooms.find(r=>r[0]===112),trace.p.x,trace.p.z)"

    def go(until, key="w"):
        p.keyboard.down("Shift")
        p.keyboard.down(key)
        try:
            p.wait_for_function(until, timeout=31500)
        finally:
            p.keyboard.up(key)
            p.keyboard.up("Shift")

    def shot(name):
        p.wait_for_timeout(300)
        photo(p, output, "haina-" + name)

    try:
        p.wait_for_function("trace.mode==='air'")
        shot("air")
        p.keyboard.press("g")
        p.wait_for_function("trace.mode==='walk'")
        assert 23.6 < p.evaluate(f"{local}[1]") < 23.8
        assert abs(p.evaluate(f"{local}[0]")) < 0.01
        shot("hall")
        go(f"{local}[1]>52", "s")
        shot("garden")
        go(f"{local}[1]>109", "s")
        assert abs(p.evaluate(f"{local}[0]")) < 2
        shot("gate")
        go(f"{local}[1]<92")
        go(f"{local}[1]<35")
        shot("approach")
        go("trace.mode==='inside'")
        assert p.locator("#landmark").inner_text() == "海纳苑4幢"
        shot("stage")
        p.keyboard.press("i")
        p.wait_for_function("trace.mode==='walk'")
        go(f"{local}[1]>36")
        shot("return")
        go(f"{local}[1]>78")
        shot("out")
        go(f"{local}[1]>102")
        assert abs(p.evaluate(f"{local}[0]")) < 2
        assert not errors, errors
        print("海纳苑 central lawn, three arch crossings, 201 entrance and return OK")
    except Exception:
        print(errors[:2], p.evaluate(f"[trace.mode,trace.p.toArray(),{local}]"))
        shot("failure")
        raise
    finally:
        ctx.close()


def tap_rows(p, marker, targets, label):
    """Project each row from its position on the actual sign, then tap that pixel."""
    p.wait_for_timeout(330)
    places = p.evaluate("site.chapters.concat(site.places)")
    for j, expected in enumerate(targets):
        x, y, depth = p.evaluate(
            """([which,j])=>{
            const a=Math.atan2(-4.88,-11.23)
            const o=Campus.bay({},-1.425,601.46,a)
            const post=[
              [1035.54,-109.128,-2.492],
              [1044.064,-61.172,Math.PI],
              [...o.point(11.15,9.6),a+.525]
            ][which]
            const r=Campus.bay({},...post)
            const pt=Campus.vec(...r.xyz(0,2.355+(which===2?1.106:0)-j*.65,.142)).project(trace.world.cam)
            return [(pt.x+1)*innerWidth*.5,(1-pt.y)*innerHeight*.5,pt.z]
          }""",
            [marker, j],
        )
        assert (
            0 < x < p.viewport_size["width"]
            and 0 < y < p.viewport_size["height"]
            and depth < 1
        ), (label, j, x, y, depth)
        for i in range(2):
            if i:
                p.mouse.click(x, y)
            else:
                p.touchscreen.tap(x, y)
            p.locator("#atlas[open]").wait_for(timeout=4500)
            assert p.locator("#spot").inner_text() == places[expected][0], (label, j)
            p.keyboard.press("m")
            p.locator("#atlas[open]").wait_for(state="hidden", timeout=4500)
    print(label, "touch, click", targets, "OK")


def south_plaza(browser, output):
    """Walk up one side of the raised landing, cross it and descend the other side."""
    ctx, p, errors = open_scene(
        browser, "zju-yuquan", 1120, 680, True, "?mode=walk&stop=74&time=day"
    )
    p.evaluate(OBSERVER)
    coords = "[trace.mode,...trace.p.toArray(), ...Campus.doorLocal([74,null,-1.425,601.46,Math.atan2(-4.88,-11.23)],trace.p.x,trace.p.z)]"

    def snap(name):
        p.wait_for_timeout(235)
        photo(p, output, "plaza-" + name)

    def go(key, test):
        p.keyboard.down(key)
        try:
            p.wait_for_function(
                "()=>{const [m,x,h,z,u,v]=" + coords + ";return " + test + "}",
                timeout=18600,
            )
        finally:
            p.keyboard.up(key)

    try:
        p.wait_for_function("trace.mode==='walk'")
        p.wait_for_timeout(2600)
        snap("front")

        def turn(delta):
            p.mouse.move(195, 404)
            p.mouse.down()
            p.mouse.move(195 + delta, 404, steps=12)
            p.mouse.up()
            p.wait_for_timeout(580)

        for width, height in [(1120, 680), (844, 390), (568, 320), (390, 844)]:
            p.set_viewport_size(dict(width=width, height=height))
            p.wait_for_timeout(420)
            if width == 390:
                turn(88)
            snap("post" + str(width))
            tap_rows(p, 2, [72, 73], "曹光彪 " + str(width))
            if width == 390:
                turn(-88)
        p.set_viewport_size(dict(width=1120, height=680))
        go("w", "v<13.64")
        snap("plaque")
        go("d", "u>5.09")
        go("w", "v<6.67")
        snap("steps")
        go("a", "u<.35")
        snap("platform")
        assert 3.57 < p.evaluate("trace.p.y") < 3.64
        go("a", "u< -5.31")
        go("s", "v>16")
        assert p.evaluate("trace.p.y") < 1.82
        snap("east")
        go("d", "u>-.1")
        go("s", "v>28.45")
        assert abs(p.evaluate(coords)[4]) < 1.32
        snap("return")
        p.keyboard.press("u")
        p.wait_for_function("trace.mode==='air'")
        p.keyboard.down("e")
        p.wait_for_function("trace.p.y>38", timeout=16800)
        p.keyboard.up("e")
        snap("aerial")
        print("曹光彪主楼前庭, both flights and drone OK")
        assert not errors, errors
    except Exception:
        print(errors[:2], p.evaluate(coords))
        snap("failed")
        raise
    finally:
        ctx.close()


def twin_courts(browser, output):
    """Walk the new north passage, cut across to the second court and back."""
    ctx, p, errors = open_scene(
        browser, "zju-zijingang", 1120, 680, True, "?mode=walk&stop=115&time=day"
    )
    p.evaluate(OBSERVER)

    def snap(name):
        p.wait_for_timeout(300)
        print(name, p.evaluate("trace.p.toArray()"))
        photo(p, output, "court-" + name)

    def move(key, condition, fast=False):
        if fast:
            p.keyboard.down("Shift")
        p.keyboard.down(key)
        try:
            p.wait_for_function("trace.mode==='walk'&&" + condition, timeout=37000)
        finally:
            p.keyboard.up(key)
            if fast:
                p.keyboard.up("Shift")

    try:
        p.wait_for_function("trace.mode==='walk'")
        snap("north")
        move("w", "trace.p.z > -120.6")
        snap("north-sign")
        tap_rows(p, 0, [116, 114], "西院")
        move("w", "trace.p.z > -114.1")
        snap("west")
        move("a", "trace.p.x > 1061")
        snap("bridge")
        move("a", "trace.p.x > 1104")
        snap("east")
        move("d", "trace.p.x < 1040.4", True)
        snap("atrium")
        move("w", "trace.p.z > -73.7", True)
        snap("exit-sign")
        tap_rows(p, 1, [114, 101], "南廊")
        move("w", "trace.p.z > -65", True)
        snap("south")
        move("s", "trace.p.z < -144", True)
        snap("return")
        assert abs(p.evaluate("trace.p.x") - 1040.08) < 1.2
        p.keyboard.press("u")
        p.wait_for_function("trace.mode==='air'")
        p.keyboard.down("e")
        p.wait_for_function("trace.p.y>60", timeout=20000)
        p.keyboard.up("e")
        snap("aerial")
        print("蒙民伟楼 north, east, south and drone OK")
        assert not errors, errors
    except Exception:
        print(errors[:2], p.evaluate("[trace.mode,trace.p.toArray()]"))
        snap("failed")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--photos", type=Path)
    parser.add_argument("--stop", type=int, choices=[0, 4, 43, 44, 45, 46, 74, 112, 115])
    a = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        if a.stop is None or a.stop == 0:
            south_gate(b, a.photos)
        if a.stop is None or a.stop == 46:
            north_walk(b, a.photos)
        for board in BOARDS:
            if a.stop is None or a.stop == board[0]:
                signs(b, board, a.photos)
        if a.stop is None or a.stop == 4:
            museum(b, a.photos)
        if a.stop is None or a.stop == 112:
            haina(b, a.photos)
        if a.stop is None or a.stop == 74:
            south_plaza(b, a.photos)
        if a.stop is None or a.stop == 115:
            twin_courts(b, a.photos)
        b.close()
