"""Walk both ways between West 1 and West 2 in the offline game.
Neither the avatar nor its camera is positioned using internal state.
"""

import argparse
from math import dist
from pathlib import Path
from journey import ARGS, open_scene, sync_playwright
from interiors import OBSERVER, wait, hold_until, touch_model
from forecourts import photo, on_foot
from rare import flip


def cross(b, dest):
    ctx, p, errors = open_scene(
        b, "zju-zijingang", 1120, 668, True, "?mode=walk&stop=43&time=day&season=spring"
    )
    p.evaluate(OBSERVER)
    k = p.keyboard

    def snap(tag):
        if dest:
            p.wait_for_timeout(275)
            photo(p, dest, tag)

    def at(key, goal, tag=None):
        hold_until(p, key, goal, timeout=32000)
        if tag:
            snap(tag)

    def stage(i):
        p.wait_for_function("i=>trace.hall.place[0]===i && !trace.hall.annex", arg=i)
        assert p.evaluate("trace.hall.layout") == ("tiered" if i == 43 else "rows")

    def panel(x, y, z, n):
        touch_model(p, [x, y, z])
        p.wait_for_function(
            "n=>trace.hall.reading && trace.hall.page===n", arg=n, timeout=4200
        )
        flip(p)
        k.press("m")
        p.locator("#atlas[open]").wait_for()
        assert p.locator("[data-chapter][aria-pressed=true]").get_attribute(
            "data-chapter"
        ) == str(n)
        k.press("m")
        p.locator("#atlas").wait_for(state="hidden")
        k.press("e")
        p.wait_for_function("!trace.hall.seated")

    def bridge():
        p.wait_for_function("trace.hall.layout==='weixue'", timeout=5600)
        assert p.evaluate("""()=>{
          const h=trace.hall
          return h.readers.length===76 && h.readers.filter(p=>p[3]===3.96).length===38 &&
            h.scene.children.filter(t=>t.userData.kind==='issue').length===10 &&
            h.levels.entry===h.field && h.passage[0][0]===43 && h.passage[1][0]===44
        }""")

    def outside(i):
        k.press("i")
        wait(p, "walk")
        p.wait_for_timeout(285)
        x, y, z = p.evaluate("trace.p.toArray()")
        target = p.evaluate("i=>site.rooms.find(r=>r[0]===i).slice(2,4)", i)
        assert abs(dist([x, z], target) - 2.527) < 0.092, ([x, z], target)

    try:
        wait(p, "walk")
        # Check the same span from the ground and over the roof.
        k.down("Shift")
        try:
            at("a", "trace.p.z>70.411", "court")
        finally:
            k.up("Shift")
        start = p.evaluate("trace.p.toArray()")
        k.press("u")
        wait(p, "air")
        at("e", "trace.p.y>22.193", "facade")
        at("w", "trace.p.x<538", "over")
        k.press("t")
        snap("sky")
        k.press("u")
        wait(p, "walk")
        assert dist(start, p.evaluate("trace.p.toArray()")) < 0.45
        at("w", "trace.p.x<524.837", "near")
        at("w", "trace.p.x<513", "through")
        on_foot(p, 43)
        k.press("i")
        wait(p, "inside")
        stage(43)
        snap("lobby")
        touch_model(p, [1.832, 2.219, 6.718])
        bridge()
        snap("entry")
        # Take the stairs across both landings. Hold no keys while
        # switching to a book or map, then continue where we left off.
        at("w", "trace.hall.pos.z<8.946")
        at("d", "trace.hall.pos.x>9.136", "up")
        assert p.evaluate(
            "trace.hall.levels.upper===trace.hall.field && Math.abs(trace.hall.pos.y-5.57)<.01"
        )
        at("w", "trace.hall.pos.z<6.897", "landing")
        at("a", "trace.hall.pos.x<.165", "top")
        at("w", "trace.hall.pos.z< -1.736", "bridge")
        panel(2.171, 3.96 + 1.806, 2.64 - 29.442 * 0.3, 4)
        snap("return")
        k.press("e")
        p.wait_for_function("trace.hall.reading")
        snap("reading")
        flip(p)
        k.press("e")
        k.down("Shift")
        try:
            at("w", "trace.hall.pos.z< -30.852", "other")
        finally:
            k.up("Shift")
        at("d", "trace.hall.pos.x>9.135")
        at("w", "trace.hall.pos.z< -32.798")
        at("a", "trace.hall.pos.x<.184", "down")
        assert p.evaluate(
            "trace.hall.levels.lower===trace.hall.field && Math.abs(trace.hall.pos.y-1.61)<.01"
        )
        at("w", "trace.hall.place[0]===44 && !trace.hall.annex")
        stage(44)
        outside(44)
        snap("west2")
        print(
            "West 1 to West 2, signs, 44 steps, upper wall, interactive page and exit OK",
            flush=True,
        )

        # The walk-in entrance at the right-hand end of the classroom lobby.
        k.press("i")
        wait(p, "inside")
        stage(44)
        k.press("v")
        bridge()
        assert p.evaluate("trace.hall.pos.z< -33 && trace.hall.heading>3")
        p.locator("#hall-floor").tap()
        stage(44)
        at("d", "trace.hall.layout==='weixue'", "south")
        bridge()
        p.set_viewport_size(dict(width=844, height=390))
        p.wait_for_timeout(296)
        at("w", "trace.hall.pos.z> -30.618", "reverse")
        # First 2F display seen when coming from West 2.
        panel(2.171, 1.806, 2.64 - 29.442 * 0.9, 107)
        p.set_viewport_size(dict(width=390, height=844))
        p.wait_for_timeout(312)
        k.down("Shift")
        try:
            at("w", "trace.hall.place[0]===43 && !trace.hall.annex", "north")
        finally:
            k.up("Shift")
        stage(43)
        outside(43)
        snap("west1")
        for title, stop in [("惟学长廊", 43), ("惟学长廊南口", 44)]:
            k.press("m")
            p.locator('[data-chapter="%d"]' % stop).tap()
            button = p.locator("#visits button").nth(1)
            assert title in button.inner_text()
            button.tap()
            wait(p, "inside")
            bridge()
            assert p.evaluate("trace.hall.place[0]") == stop
            p.locator("#switch").tap()
            wait(p, "walk")
        assert not errors, errors[:3]
        print(
            "West 2 to West 1, corridor, reverse wall, 2F, map and touch entries OK",
            flush=True,
        )
    except Exception:
        print(
            errors[:3],
            p.evaluate(
                "[trace.hall?.layout,trace.hall?.pos.toArray(),trace.mode, trace.hall?.page]"
            ),
            flush=True,
        )
        snap("failed")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--views", type=Path)
    opt = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        cross(b, opt.views)
        b.close()
