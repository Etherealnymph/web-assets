"""Visit the three courtyard routes on foot, take off, and try their rooms.
All interaction uses public controls. Optional JPEGs go only to --views.
"""

import argparse
import math
from pathlib import Path

from interiors import SCENES, OBSERVER, WALK, REACH, hold_until, wait, touch_model
from forecourts import photo, on_foot
from journey import ARGS, open_scene, sync_playwright


def visit(b, folder, out):
    dest = out / folder if out else None
    stop, season = dict(zip(SCENES, [(51, "autumn"), (120, "summer"), (12, "spring")]))[
        folder
    ]
    ctx, p, errors = open_scene(
        b, folder, 1116, 650, True, f"?mode=walk&stop={stop}&time=day&season={season}"
    )
    k = p.keyboard

    def pose():
        return p.evaluate("trace.p.toArray()")

    def snap(tag):
        p.wait_for_timeout(478)
        photo(p, dest, tag)
        print(tag, [round(x, 2) for x in pose()], flush=True)

    def at(key, goal, tag, t=16800):
        hold_until(p, key, goal, timeout=t)
        snap(tag)

    def fly(tag, h):
        start = pose()
        k.press("u")
        wait(p, "air")
        at("e", f"trace.p.y>{h}", tag + "-view")
        k.press("t")
        p.wait_for_timeout(541)
        snap(tag + "-over")
        k.press("u")
        wait(p, "walk")
        assert math.dist(pose(), start) < 0.48

    def walk(goal, tag, key="w"):
        k.down("Shift")
        try:
            at(key, goal, tag, 24300)
        finally:
            k.up("Shift")

    def shahe():
        snap("gate")
        walk("trace.p.x>-250.3", "past")
        fly("west", 56)
        on_foot(p, 12)
        snap("trees")
        walk("trace.p.z<146.21", "avenue")
        on_foot(p, 52)
        snap("axis")
        fly("circle", 54)
        walk("trace.p.z>123.42", "medallion")
        walk("trace.p.z>155.74", "lawn")
        walk("trace.mode==='inside'", "main")
        wait(p, "inside")
        assert p.evaluate("trace.hall.place[0]===53")
        k.press("i")
        wait(p, "walk")
        assert not p.evaluate(WALK)
        for stop in [50, 13]:
            on_foot(p, stop)
            snap("f" + str(stop))
            fly("d" + str(stop), 46)
            walk("trace.mode==='inside'", "room" + str(stop))
            wait(p, "inside")
            assert not p.evaluate(REACH)
            assert p.evaluate("trace.hall.seats.length===24")
            hold_until(p, "w", "trace.hall.pos.z<1.18")
            k.press("e")
            p.wait_for_function("!!trace.hall.seated")
            snap("view" + str(stop))
            touch_model(p, p.evaluate("trace.hall.focus.toArray()"))
            p.wait_for_function("trace.hall.lesson===1")
            k.press("v")
            p.locator("#projection[open]").wait_for(timeout=6000)
            for i in [1, 2, 0]:
                p.wait_for_function("i=>trace.hall.lesson===i", arg=i)
                snap("board" + str(stop) + str(i))
                k.press("ArrowRight")
            k.press("v")
            p.locator("#projection[open]").wait_for(state="hidden")
            k.press("i")
            wait(p, "walk")

    def west():
        snap("north")
        fly("north", 67.6)
        walk("trace.p.z<23.77", "bridge")
        walk("trace.p.z< -3.75", "arch")
        walk("trace.p.x< -416.31", "ucourt", "a")
        on_foot(p, 121)
        snap("west")
        fly("west", 57)
        walk("trace.p.x> -382.31", "walk")
        walk("trace.p.x> -363.87", "pass")
        walk("trace.p.x> -343.62", "lawn")
        fly("court", 56.2)
        on_foot(p, 122)
        snap("south")
        walk("trace.p.z<142", "open")
        walk("trace.p.z<115", "centre")
        walk("trace.p.x> -321.9", "skirt", "d")
        walk("trace.p.z<91.7", "beyond")
        on_foot(p, 123)
        snap("east")
        k.press("m")
        p.locator("[data-chapter='123']").tap()
        p.locator("#toAir").tap()
        wait(p, "air")
        p.wait_for_timeout(1800)
        snap("matching")
        k.press("u")
        wait(p, "walk")
        on_foot(p, 123)
        walk("trace.p.x< -312.6", "to-center")

    def yuquan():
        snap("front")
        fly("roof", 48)
        walk("trace.mode==='inside'", "door")
        wait(p, "inside")
        hold_until(p, "d", "!!trace.hall.annex")
        assert p.evaluate("trace.hall.layout==='yuquan119'&&trace.hall.readers.length===30")
        snap("entry")
        for w, h in ((390, 844), (844, 390), (568, 320), (1116, 650)):
            p.set_viewport_size(dict(width=w, height=h))
            snap("sign-" + str(w))
            assert p.locator("#hall-floor").is_visible()
            assert p.evaluate("""()=>{
              const labels=Array.from(document.querySelectorAll('#beyond button,.tools button,.hud button'))
                .map(b=>b.getBoundingClientRect()).filter(r=>r.width&&r.height)
              for(let i=-4;i<=4;i++)for(const y of [3.055,3.152,3.249]){
                const a=Campus.vec(i*.211,y,6.791).project(trace.hall.cam)
                if(Math.max(Math.abs(a.x),Math.abs(a.y))>=1)return false
                const x=(a.x+1)*innerWidth/2, z=(1-a.y)*innerHeight/2
                if(labels.some(r=>x>=r.left&&x<=r.right&&z>=r.top&&z<=r.bottom))return false
              }
              return true
            }"""), (w, h)

        def into(key, until, name):
            hold_until(p, key, "trace.hall.pos." + until)
            snap(name)
            print("indoor", p.evaluate("trace.hall.pos.toArray()"), flush=True)

        into("w", "z<5.79", "study")
        into("w", "z<1.923", "room")
        into("w", "z< -3.84", "windows")
        k.press("e")
        p.wait_for_function("trace.hall.reading")
        k.press("l")
        p.wait_for_function("trace.hall.page===13")
        snap("paper")
        k.press("e")
        into("s", "z>2.271", "back")
        into("d", "x>8.012", "coffee")
        into("w", "z<.704", "counter")
        k.press("e")
        p.wait_for_function("trace.hall.reading")
        assert p.evaluate("trace.hall.pos.x>9.5")
        snap("bar")
        k.press("e")
        into("s", "z>9.07", "hall")
        into("a", "x<.21", "backhall")
        hold_until(p, "s", "!trace.hall.annex")
        k.press("v")
        p.wait_for_function("!!trace.hall.annex")
        k.press("i")
        wait(p, "walk")

    try:
        wait(p, "walk")
        p.evaluate(OBSERVER)
        p.wait_for_timeout(1243)
        (shahe, west, yuquan)[SCENES.index(folder)]()
        assert not errors, errors[:3]
        print(
            folder,
            (
                "foot, air and interior checks OK"
                if folder != SCENES[1]
                else "west lake walks and drone OK"
            ),
            flush=True,
        )
    except Exception:
        print(errors[:4], p.evaluate("trace.hall?.pos.toArray()"), flush=True)
        snap("failed")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--campus", choices=SCENES)
    parser.add_argument("--views", type=Path)
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium", args=ARGS)
        for folder in [args.campus] if args.campus else SCENES:
            visit(browser, folder, args.views)
        browser.close()
