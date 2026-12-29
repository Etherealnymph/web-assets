"""Use real controls to cross the three ground-floor canteens.
Run from a station with the network disabled. The probes only read the scene.
"""

import argparse
from pathlib import Path
from math import dist

from journey import ARGS, open_scene, sync_playwright
from interiors import hold_until, wait
from forecourts import photo

CASES = {
    "uestc-shahe": (10, -17.515, -124.16, -0.335, 9.8975, 3),
    "zju-zijingang": (16, 478.75, -553.28, -0.1577, 12.276, 4),
    "zju-yuquan": (35, 322.181, -310.2, 0.3366, 12, 3),
}

# Read the walk mask down every doorway and all the way to the staff counter.
AISLES = """([x,z,angle,step,count])=>{
    const f=trace.ground,c=Math.cos(angle),s=Math.sin(angle)
    const blocked=[]
    const move=(u,v)=>Campus.vec(x+c*u-s*v,1.73,z+s*u+c*v)
    for(let i=0;i<count;i++){
        const u=(i-(count===4?3:1))*step
        for (const offset of [-.68,0,.68]){
            const p=move(u+offset,2.4)
            // Check alignment before contact. Once a walker reaches a wall,
            // sliding along it should be allowed, walking through it should not.
            for(let j=0;j<162;j++)f.walk(p,s*.137,-c*.137)
            const [a,b]=Campus.doorLocal([0,"",x,z,angle],p.x,p.z)
            if(Math.abs(a-u-offset)>.3||b> -19.5)blocked.push([u,offset,a,b])
            for(let j=0;j<41;j++)f.walk(p,s*.137,-c*.137)
            const [end,v]=Campus.doorLocal([0,"",x,z,angle],p.x,p.z)
            if(v> -19.8||v< -21.35)blocked.push(["counter",u,offset,end,v])
        }
    }
    return blocked
}"""


def visit(browser, folder, dest, weather, camera):
    place, x, z, angle, step, count = CASES[folder]
    ctx, p, errors = open_scene(
        browser, folder, 1152, 648, True, f"?mode=walk&stop={place}&{weather}"
    )
    local = f"Campus.doorLocal([0,'',{x},{z},{angle}],trace.p.x,trace.p.z)"

    def look(yaw, pitch):
        # Aim by dragging on the scene, then drag back to restore the heading.
        scale = p.evaluate("648/(TourUI.state.direction*TourUI.state.sense*.0232)")
        p.mouse.move(576, 324)
        p.mouse.down()
        p.mouse.move(576 + round(scale * yaw), 324 - round(scale * pitch), steps=4)
        p.mouse.up()
        p.wait_for_timeout(830)

    def shot(tag, yaw=0, pitch=0):
        if not camera:
            return
        if yaw or pitch:
            look(yaw, pitch)
        camera.mkdir(exist_ok=True, parents=True)
        with p.expect_download(timeout=45000) as d:
            p.keyboard.press("p")
        d.value.save_as(camera / f"{folder}-{tag}.jpg")
        d.value.delete()
        if yaw or pitch:
            look(-yaw, -pitch)

    def snap(tag):
        if dest:
            p.wait_for_timeout(260)
            photo(p, dest / folder, tag)

    try:
        wait(p, "walk")
        p.wait_for_timeout(850)
        assert not (bad := p.evaluate(AISLES, [x, z, angle, step, count])), bad
        snap("front")
        print(folder, "start", p.evaluate(local), flush=True)
        p.keyboard.down("Shift")
        try:
            hold_until(p, "w", local + "[1]<3.31", 33000)
        finally:
            p.keyboard.up("Shift")
        snap("door")
        hold_until(p, "w", local + "[1]<-6.53")
        p.wait_for_function("!document.getElementById('seat').hidden")
        snap("inside")
        shot("inside", -0.598, -0.179)
        before = p.evaluate(local)
        assert abs(before[0]) < 1.6, before
        p.keyboard.press("e")
        p.wait_for_function("TourUI.main.hasAttribute('data-reading')")
        assert p.locator("#seat").inner_text() == "起身"
        snap("book")
        p.keyboard.press("l")
        snap("turned")
        p.locator("#seat").tap()
        p.wait_for_function("!TourUI.main.hasAttribute('data-reading')")
        p.wait_for_timeout(310)
        assert dist(before, p.evaluate(local)) < 0.01
        hold_until(p, "w", local + "[1]<-18.78", 23000)
        snap("food")
        shot("menu", -0.283, -0.309)
        hold_until(p, "s", local + "[1]>-10.43")
        snap("aisle")
        shot("aisle", -1.023, -0.224)
        # Walk at right angles across a full row of dining tables.
        hold_until(p, "a", local + f"[0]<-{step-.31}", 25000)
        snap("west")
        shot("west", -1.815, -0.202)
        hold_until(p, "s", local + "[1]>1.047", 22000)
        snap("exit")
        after = p.evaluate(local)
        assert abs(after[0] + step) < 1.49, after
        p.keyboard.press("u")
        wait(p, "air")
        hold_until(p, "e", "trace.p.y>70")
        p.keyboard.press("t")
        p.wait_for_timeout(620)
        snap("roof")
        p.keyboard.press("u")
        wait(p, "walk")
        assert dist(p.evaluate(local), after) < 0.02
        assert not errors, errors[:3]
        print(
            folder,
            place,
            count,
            "bays, entrance, seats, counter, side exit and return OK",
            after,
            flush=True,
        )
    except Exception:
        snap("error")
        print(folder, "local", p.evaluate(local), errors[:3], flush=True)
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--views", type=Path)
    parser.add_argument("--camera", type=Path)
    parser.add_argument("--campus", choices=CASES)
    parser.add_argument("--weather", default="time=day&season=summer")
    args = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        for f in [args.campus] if args.campus else CASES:
            visit(b, f, args.views, args.weather, args.camera)
        b.close()
