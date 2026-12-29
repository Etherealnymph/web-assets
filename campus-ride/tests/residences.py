"""First-person checks of the layout, the curtain and the view from the balcony.

Use the map to walk to a door, cross it using W and return to that door.
Run with --views DIR for screenshots of each stop. No test sets the avatar pose.
"""

from pathlib import Path
import argparse
from math import dist
from journey import ARGS, open_scene, sync_playwright
from interiors import OBSERVER, wait, enter, hold_until, REACH
from forecourts import photo
from rare import flip

CASES = {
    "zju-zijingang": [
        ("丹阳1舍", "A", 4, False, True),
        ("紫云1舍", "B", 4, True, True),
        ("青溪1、2舍", "C", 5, True, False),
        ("蓝田3舍", "D", 4, True, False),
    ],
    "zju-yuquan": [
        ("学生7舍", None, 4, False, False),
        ("学生8舍", None, 4, True, True),
        ("学生9舍", None, 3, True, False),
        ("学生10舍", None, 2, True, False),
        ("学生22舍", None, 2, False, False),
        ("学生27舍", None, 3, True, False),
    ],
}
ALL = ["uestc-shahe", "zju-zijingang", "zju-yuquan"]


def visit(browser, folder, dest, each):
    ctx, p, errors = open_scene(
        browser, folder, 1006, 614, True, "?mode=walk&time=day&season=summer"
    )
    p.evaluate(OBSERVER)
    # Record the motion actually sent to the colour and shadow passes.
    p.evaluate("""()=>{
        trace.world.animating.push(()=>{
            const r=trace.porch
            if(!r || TourUI.main.dataset.mode!=='walk')return
            const u=trace.world.u.entrySlide.value
            const open=Math.hypot(u.z,u.w)
            if(open>0){
                const [x,z]=r.at
                if(Math.hypot(x-u.x,z-u.y)>1.16)return
                r.max=Math.max(r.max,open)
                r.offAxis=Math.max(r.offAxis,Math.abs(u.z*Math.sin(r.a)-u.w*Math.cos(r.a)))
                if(!document.getElementById('notice').hidden)r.hint=true
            }
        })
    }""")
    loc = p.locator
    try:
        wait(p, "walk")
        rooms = p.evaluate("site.rooms.filter(r=>r[5]==='dorm')")
        cases = {row[0]: row[1:] for row in CASES.get(folder, [])}
        assert not p.evaluate("""()=>site.rooms.filter(r=>r[5]==='dorm').flatMap(r=>{
            const win=Campus.dormWindow(site,r,Campus.dormPlan(site.key,r))
            if(!win||!Number.isFinite(win.level)||win.floor<1||!Number.isFinite(win.turn))return [r[1]]
            return []
        })""")
        for room in rooms:
            i, name = room[:2]
            if name not in cases and not each:
                continue

            def snap(tag):
                if dest:
                    p.wait_for_timeout(163)
                    photo(p, dest / folder, f"{i}-{tag}")

            p.evaluate(
                "r=>{trace.porch={at:r.slice(2,4),a:r[4],max:0,offAxis:0,hint:false}}", room
            )
            enter(p, room, forward=True)
            measured = p.evaluate(
                "()=>{const data=trace.porch;trace.porch=null;return data}"
            )
            if room[6] == 846885133:  # Shahe Hall 12 retains its masonry arch.
                assert measured["max"] == 0, (name, measured)
            else:
                assert 0.70 < measured["max"] <= 0.917, (name, measured)
                assert measured["offAxis"] < 0.001, (name, measured)
                assert not measured["hint"], (name, measured)
            p.wait_for_function("i=>trace.hall.place[0]===i", arg=i)
            assert p.evaluate("!!trace.hall.opening")
            if folder == "zju-yuquan" and i in (42, 43, 46):
                count, level = p.evaluate(
                    """i=>{
                        const r=site.rooms.find(r=>r[0]===i)
                        return [site.residenceWindows.get(r[6]).count,
                            Campus.dormWindow(site,r,trace.hall.residence).floor]
                    }""",
                    arg=i,
                )
                assert count == level == (4 if i == 46 else 3), (name, count, level)
            assert not p.evaluate(REACH), name
            plan, n, screens = p.evaluate("""()=>{
                const h=trace.hall
                return [h.residence,h.seats.length,h.targets.filter(t=>t.userData.kind==='desktop').length]
            }""")
            detail = name in cases
            if detail:
                group, capacity, balcony, private = cases[name]
                assert (
                    plan.get("group"),
                    plan.get("capacity"),
                    plan.get("balcony"),
                    plan.get("privateBath"),
                ) == cases[name], (name, plan)
                assert n == screens == capacity, (name, n, screens)
                assert p.evaluate("trace.hall.field.allows(-4,6.61)") != private
                assert p.evaluate("trace.hall.field.allows(-2.71,5.52)") == private
                if group == "A":
                    assert p.evaluate("trace.hall.seats.every(s=>s[0]>0)")
                elif capacity >= 4:
                    assert p.evaluate("trace.hall.seats.some(s=>s[0]<0)")
                snap("hall")
            balcony = plan.get("balcony", False)
            if detail:
                hold_until(p, "w", "trace.hall.pos.z<4.34")
                snap("room")
                hold_until(p, "w", "trace.hall.pos.z<.87")
                p.keyboard.press("e")
                p.wait_for_function("trace.hall.seated && !trace.hall.reading")
                p.wait_for_timeout(470)
                snap("desk")
                p.keyboard.press("e")
                p.wait_for_function("!trace.hall.seated")
                p.keyboard.press("m")
                loc("#atlas[open]").wait_for()
                p.keyboard.press("m")
                loc("#atlas").wait_for(state="hidden")
            p.keyboard.down("Shift")
            try:
                hold_until(p, "w", "trace.hall.pos.z < -4.344", timeout=29000)
            finally:
                p.keyboard.up("Shift")
            snap("view")
            if detail:
                p.keyboard.press("l")
                p.wait_for_function("trace.hall.closed")
                snap("blind")
            if balcony:
                hold_until(p, "w", "trace.hall.pos.z < -7.578")
                assert p.evaluate(
                    "!trace.hall.closed && !trace.hall.field.allows(0,-8.213) && !trace.hall.field.allows(-2.62,-7)"
                )
                snap("balcony")
                if detail:
                    loc("#lesson").tap()
                    p.wait_for_function("trace.hall.closed")
                    hold_until(p, "s", "trace.hall.pos.z > -4.857")
                    assert p.evaluate("!trace.hall.closed")
            else:
                assert not p.evaluate("trace.hall.field.allows(0,-6.042)")
                if detail:
                    loc("#lesson").tap()
                    p.wait_for_function("!trace.hall.closed")
            if detail:
                p.keyboard.down("Shift")
                try:
                    hold_until(p, "s", "trace.hall.pos.z>8.368", timeout=20000)
                    hold_until(p, "d", "trace.hall.pos.x>7.589", timeout=15000)
                finally:
                    p.keyboard.up("Shift")
                hold_until(p, "w", "trace.hall.pos.z<4.581")
                snap("study")
                p.keyboard.press("e")
                flip(p)
                p.keyboard.press("e")
                p.wait_for_function("!trace.hall.seated")
            p.keyboard.press("i")
            wait(p, "walk")
            x, y, z = p.evaluate("trace.p.toArray()")
            assert 1.8 < dist([x, z], room[2:4]) < 2.91, (name, x, y, z, room[2:4])
            assert not errors, errors[:3]
            print(
                folder,
                i,
                name,
                plan["layout"],
                n,
                "desks, balcony" if balcony else "desks, window",
                "OK",
                flush=True,
            )
    except Exception:
        print(
            errors[:3],
            p.evaluate("[trace.hall?.layout,trace.hall?.pos.toArray(),trace.mode]"),
            flush=True,
        )
        if dest:
            photo(p, dest / folder, "failed")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--views", type=Path)
    parser.add_argument("--campus", choices=ALL)
    parser.add_argument(
        "--each", action="store_true", help="Walk through every mapped dorm"
    )
    opt = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        for folder in ([opt.campus] if opt.campus else ALL if opt.each else CASES):
            visit(b, folder, opt.views, opt.each)
        b.close()
