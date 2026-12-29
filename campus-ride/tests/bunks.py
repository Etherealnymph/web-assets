"""Walking, changing rooms, desk seats and upper bunk viewpoints.

Run with --views DIR for screenshots. Read-only probes never move the camera.
"""

import argparse
from math import dist
from pathlib import Path

from journey import ARGS, open_scene, sync_playwright
from interiors import OBSERVER, REACH, wait, enter, hold_until, touch_model
from forecourts import photo

CASES = {
    "uestc-shahe": [("欣苑2幢", 4, 4), ("欣苑2幢", 3, 3), ("欣苑2幢", 6, 4)],
    "zju-zijingang": [
        ("丹阳1舍", 4, 2),
        ("紫云1舍", 4, 4),
        ("青溪1、2舍", 5, 5),
        ("蓝田3舍", 4, 4),
    ],
    "zju-yuquan": [("学生7舍", 4, 4), ("学生8舍", 4, 4), ("学生27舍", 3, 1)],
}


# Every desk should see the centre and all four corners of its own
# monitor. Testing from the authored seat catches supports across a screen.
def check_desks(p):
    blocked = p.evaluate("""()=>{
        const h=trace.hall, ray=new Campus.T.Raycaster()
        const visible=h.scene.children.filter(m=>m.isMesh && m.visible)
        const displays=h.targets.filter(t=>t.userData.kind==="desktop")
        const used=new Set(), failures=[]
        for(const [index,[x,z,theta]] of h.seats.entries()){
            const eye=Campus.vec(x,1.279,z)
            const screen=displays.slice().sort((a,b)=>a.position.distanceToSquared(eye)-b.position.distanceToSquared(eye))[0]
            if(!screen || used.has(screen)) {failures.push([index,"no unique screen"]);continue}
            used.add(screen)
            const {width,height}=screen.geometry.parameters
            for(const [u,v] of [[0,0],[-1,-1],[1,-1],[-1,1],[1,1]]){
                const aim=Campus.vec(u*.45*width,v*.45*height,0).applyMatrix4(screen.matrixWorld)
                ray.set(eye,aim.sub(eye).normalize())
                const hit=ray.intersectObjects(visible,false)[0]
                if(hit?.object!==screen)failures.push([index,u,v,hit?.point.toArray()])
            }
        }
        return failures
    }""")
    assert not blocked, blocked


def visit(browser, folder, dest):
    ctx, p, errors = open_scene(
        browser, folder, 960, 540, True, "?mode=walk&time=day&season=summer"
    )
    try:
        p.evaluate(OBSERVER)
        wait(p, "walk")
        dorms = {r[1]: r for r in p.evaluate("site.rooms") if r[5] == "dorm"}
        for name, beds, upper in CASES[folder]:
            r = dorms[name]

            def snap(slot):
                if dest:
                    p.wait_for_timeout(220)
                    photo(p, dest / folder, f"{r[0]}-{beds}-{slot}")

            enter(p, r, forward=True)
            if folder == "uestc-shahe":
                for _ in range(2):
                    if p.evaluate("trace.hall.residence.beds") == beds:
                        break
                    p.locator("#hall-floor").tap()
                    p.wait_for_function("!!trace.hall && trace.hall.active")
                assert p.evaluate("trace.hall.residence.beds") == beds
            snap("hall")
            data = p.evaluate("""()=>{
              const h=trace.hall
              return [h.lofts,h.seats,h.targets.filter(t=>t.userData.kind==='desktop').length]
            }""")
            lofts, seats, screens = data
            assert len(lofts) == upper and len(seats) == screens == beds, (name, data)
            if beds == 6:
                assert all(pt[0] > 0 for pt in seats)
                assert sum(b["x"] < 0 for b in lofts) == 2
            assert not p.evaluate(REACH), name
            hold_until(p, "w", "trace.hall.pos.z<4.33")
            snap("room")
            check_desks(p)
            # Tap the actual strip of the guard in the rendered view.
            left = max((b for b in lofts if b["x"] < 0), key=lambda b: b["z"])
            if left["z"] < -1:
                hold_until(p, "w", "trace.hall.pos.z<1.98")
            origin = p.evaluate("trace.hall.pos.toArray()")
            target = [-1.397, left["deck"] + 0.514, left["z"] - 0.21]
            touch_model(p, target)
            p.wait_for_function("trace.hall.onBunk", timeout=5200)
            assert p.evaluate("trace.hall.pos.y>2.9 && trace.hall.pos.x<0")
            assert p.locator("#seat").inner_text() == "下床"
            snap("loft")
            p.locator("#seat").tap()
            p.wait_for_function("!trace.hall.seated && !trace.hall.onBunk")
            assert dist(p.evaluate("trace.hall.pos.toArray()"), origin) < 0.01
            hold_until(p, "w", "trace.hall.pos.z<1.1")
            p.keyboard.press("e")
            p.wait_for_function("!!trace.hall.seated && !trace.hall.onBunk")
            snap("desk")
            p.keyboard.press("x")
            p.wait_for_function("trace.hall.onBunk")
            p.keyboard.press("l")
            p.wait_for_function("trace.hall.closed")
            p.keyboard.press("k")
            snap("dim")
            p.keyboard.press("l")
            p.keyboard.press("k")
            p.keyboard.press("x")
            p.wait_for_function("!trace.hall.seated && !trace.hall.closed")
            hold_until(p, "w", "trace.hall.pos.z < -4.67")
            snap("window")
            p.keyboard.press("i")
            wait(p, "walk")
            x, _, z = p.evaluate("trace.p.toArray()")
            assert 1.8 < dist([x, z], r[2:4]) < 2.91, (x, z, r[2:4])
            assert not errors, errors[:3]
            print(
                folder,
                name,
                beds,
                "beds",
                upper,
                "upper bunks, touch, keyboard, window and exit OK",
                flush=True,
            )
    except Exception:
        if dest:
            photo(p, dest / folder, "error")
        print(errors[:2], p.evaluate("trace.hall?.pos?.toArray()"), flush=True)
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--views", type=Path)
    a.add_argument("--campus", choices=CASES)
    args = a.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        for folder in [args.campus] if args.campus else CASES:
            visit(b, folder, args.views)
        b.close()
