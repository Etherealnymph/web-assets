"""Walk through the two libraries that have a door at either end."""

import argparse
from pathlib import Path
from math import dist
from journey import ARGS, open_scene, sync_playwright
from interiors import OBSERVER, REACH, hold_until, wait, touch_model
from forecourts import photo
from rare import flip


def visit(browser, photos, folder):
    main = folder == "zju-zijingang"
    if photos:
        photos = photos / folder
    ctx, p, errors = open_scene(
        browser,
        folder,
        1116,
        676,
        True,
        f"?mode=walk&stop={9 if main else 2}&time=day&season=autumn",
    )
    p.evaluate(OBSERVER)
    k, l = p.keyboard, p.locator

    def snap(name, t=410):
        p.wait_for_timeout(t)
        print(
            name,
            p.evaluate(
                "[trace.mode,trace.hall?.layout,trace.hall.active?trace.hall.pos.toArray():trace.p.toArray(),trace.hall?.readers?.length]"
            ),
            flush=True,
        )
        photo(p, photos, name)

    def go(key, condition):
        hold_until(p, key, "trace.hall.pos." + condition, timeout=43000 if main else 16200)

    def gate(n):
        a, b, v = p.evaluate(
            """n=>{
          const doors=trace.hall.passage
          const gate=doors[n]
          const point=trace.p
          const vector=Campus.vec(0,0,-1).applyQuaternion(trace.q)
          return [...Campus.doorLocal(gate,point.x,point.z),vector.z*Math.cos(gate[4])-vector.x*Math.sin(gate[4])]
        }""",
            n,
        )
        print("door", n, a, b, v, flush=True)
        if b > 3.37:
            print(
                p.evaluate(
                    """n=>{
            const r=trace.hall.passage[n],f=trace.ground
            return [2.01,2.25,2.527,2.81,3.05,3.37,3.7,4.0].map(d=>{
              const x=r[2]-d*Math.sin(r[4]),z=r[3]+d*Math.cos(r[4])
              return [d,f.at(x,z),f.allows(x,z),f.escape(x,z)]})
            }""",
                    n,
                ),
                flush=True,
            )
        assert abs(a) < 0.23 and 1.89 < b < 3.37 and v > 0.935, (a, b, v)

    def east(name):
        hold_until(
            p,
            "ArrowRight",
            "Campus.vec(0,0,-1).applyQuaternion(trace.hall.cam.quaternion).x>.968",
        )
        snap(name, 564)
        k.press("r")
        p.wait_for_function(
            "Campus.vec(0,0,-1).applyQuaternion(trace.hall.cam.quaternion).z< -.99997"
        )

    def enter():
        hold_until(p, "w", "trace.mode==='inside'", timeout=15000)
        wait(p, "inside")

    def cover(n):
        xyz = p.evaluate(
            "n=>trace.hall.scene.children.find(o=>o.userData.issue===n).position.toArray()",
            n,
        )
        touch_model(p, xyz)
        p.wait_for_function(
            "n=>trace.hall.reading && trace.hall.page===n", arg=n, timeout=4900
        )
        assert p.evaluate("trace.hall.sameFloor([0,0,0,trace.hall.pos.y-1.548])")
        flip(p)
        if n in (9, 107, 117):
            snap("guide" + str(n))
            k.press("m")
            l("#atlas[open]").wait_for()
            assert l("[data-chapter][aria-pressed=true]").get_attribute(
                "data-chapter"
            ) == str(n)
            k.press("m")
        l("#seat").tap()
        p.wait_for_function("!trace.hall.seated")
        p.wait_for_timeout(515)

    def cross():
        hold_until(p, "w", "trace.mode==='walk'", timeout=24500)
        wait(p, "walk")

    def turn_back():
        hold_until(
            p,
            "ArrowRight",
            """(()=>{
          const f=Campus.vec(0,0,-1).applyQuaternion(trace.q),a=site.entryOptions.at(-1)[4]
          return f.z*Math.cos(a)-f.x*Math.sin(a)< -.973
        })()""",
        )
        p.wait_for_timeout(525)

    def main_hall():
        assert p.evaluate("trace.hall.layout==='zjuCentral'")
        assert p.evaluate("""()=>{
          const H=trace.hall, f=H.field, gates=H.passage
          const span=Math.hypot(gates[0][2]-gates[1][2],gates[0][3]-gates[1][3])
          if(Math.abs(span-(11.72-H.librarySpec.through.face))>.02)return false
          if(H.readers.length!==264 || H.scene.children.filter(m=>m.userData.kind==='issue').length!==9)return false
          for(let z=10.71;z> -94.426;z-=.072)if(!f.allows(0,z,.446))return false
          return H.levels.entry===f
        }""")
        # Guide sign at eye level below the suspended lights.
        go("w", "z<2.33")
        touch_model(p, [-0.298, 3.137, -5.395])
        p.wait_for_function("trace.hall.title==='观通堂'", timeout=5500)
        l("#hall-floor").tap()
        p.wait_for_function("trace.hall.layout==='zjuCentral'")
        go("w", "z< -11.136")
        go("a", "x< -5.909")
        snap("exhibit")
        for n in [106, 107, 108]:
            cover(n)
        go("d", "x>-.132")
        go("s", "z>.784")
        go("d", "x>5.81")
        snap("stairs")
        go("w", "z< -9.37")
        assert 3.91 < p.evaluate("trace.hall.pos.y") < 4.41
        snap("midway")
        go("w", "z< -18.657")
        assert p.evaluate("trace.hall.field===trace.hall.levels.upper")
        snap("books")
        for n in [8, 9, 51]:
            cover(n)
        go("a", "x< -7.323")
        snap("second")
        go("w", "z< -33.27")
        assert 8.3 < p.evaluate("trace.hall.pos.y") < 9.01
        go("w", "z< -41.161")
        assert p.evaluate("trace.hall.field===trace.hall.levels.stacks")
        go("d", "x>5.453")
        snap("third")
        for n in [109, 117, 3]:
            cover(n)
        go("a", "x<.111")
        snap("spines")
        go("w", "z< -53.707")
        snap("study")
        for w, h in [(320, 568), (568, 320), (1116, 676)]:
            p.set_viewport_size(dict(width=w, height=h))
            l("#seat").tap()
            flip(p)
            assert p.evaluate("trace.hall.pos.y>10.7 && trace.hall.seated")
            snap("read" + str(w))
            l("#seat").tap()
            p.wait_for_function("!trace.hall.seated")
        go("s", "z> -41.245")
        go("a", "x< -7.369")
        go("s", "z> -18.944")
        assert p.evaluate("trace.hall.field===trace.hall.levels.upper")
        go("d", "x>-.093")
        k.down("Shift")
        try:
            go("w", "z< -63.284")
        finally:
            k.up("Shift")
        go("a", "x< -7.221")
        snap("weststair")
        go("w", "z< -81.918")
        assert p.evaluate("trace.hall.field===trace.hall.levels.lower")
        go("d", "x>-.083")
        snap("west")
        cross()
        gate(1)
        snap("forecourt")
        k.press("u")
        wait(p, "air")
        snap("drone")
        k.press("u")
        wait(p, "walk")
        gate(1)
        turn_back()
        enter()
        snap("reverse", 3691)
        assert p.evaluate("trace.hall.place[0]===104 && trace.hall.pos.z< -93.33")
        k.down("Shift")
        try:
            go("w", "z> -61")
            snap("lounge")
            go("w", "z> -36")
            snap("glass")
            go("w", "z> -8.57")
            snap("axis")
            go("w", "z>6.85")
        finally:
            k.up("Shift")
        snap("lawn")
        cross()
        gate(0)
        snap("east")
        assert not errors, errors[:4]
        print(
            "Zijingang east to west over three storeys, nine guide covers, sixth-floor shortcut, aerial return and west-to-east walk OK",
            flush=True,
        )

    try:
        wait(p, "walk")
        enter()
        snap("entrance", 3633)
        if main:
            main_hall()
            return
        assert not (miss := p.evaluate(REACH)), miss
        go("w", "z<9.084")
        go("d", "x>8.057")
        go("w", "z<5.02")
        east("cubicles")
        go("d", "x>16.577")
        snap("desk")
        k.press("e")
        flip(p)
        assert p.evaluate("trace.hall.pos.x>17")
        k.press("e")
        # Return through the opening between the display counter and the front wall.
        go("a", "x<8.115")
        go("w", "z<3.309")
        go("a", "x<.042")
        go("w", "z<2.336")
        snap("stacks")
        touch_model(p, [-0.298, 3.137, -5.403])
        p.wait_for_function("trace.hall.title==='四楼阅览区'", timeout=3500)
        k.press("v")
        p.wait_for_function("trace.hall.layout==='shaheSalon'")
        go("w", "z< -9.76")
        snap("garden")
        east("windows")
        go("d", "x>3.357")
        k.press("e")
        flip(p)
        snap("reading")
        assert p.evaluate("Math.abs(trace.hall.seatYaw)>1.56")
        k.press("e")
        for w, h in [(320, 568), (568, 320), (1116, 676)]:
            p.set_viewport_size(dict(width=w, height=h))
            l("#seat").tap()
            flip(p)
            snap("open" + str(w))
            l("#seat").tap()
        go("a", "x<.196")
        # Touch resizing can delay a key-up event on software renderers.
        # Re-align on the visible centre of the door before walking through.
        for _ in range(3):
            x = p.evaluate("trace.hall.pos.x")
            if abs(x) < 0.565:
                break
            if x < 0:
                go("d", "x>-.196")
            else:
                go("a", "x<.196")
        snap("aligned")
        hold_until(p, "w", "trace.mode==='walk'")
        wait(p, "walk")
        snap("back")
        gate(1)
        k.press("u")
        wait(p, "air")
        k.press("u")
        wait(p, "walk")
        gate(1)
        # The garden landing faces the garden. The same control re-enters
        # by that door. The original heading must survive a floor change.
        before = p.evaluate("trace.p.toArray()")
        k.press("i")
        wait(p, "inside")
        snap("rear")
        assert p.evaluate("trace.hall.place[0]===24 && trace.hall.pos.z< -12.8")
        k.press("v")
        p.wait_for_function("!!trace.hall.annex")
        k.press("i")
        wait(p, "walk")
        assert dist(before, p.evaluate("trace.p.toArray()")) < 0.08
        turn_back()
        enter()
        snap("reverse", 3654)
        assert p.evaluate("trace.hall.place[0]===24")
        go("w", "z>5.146")
        snap("door")
        hold_until(p, "w", "trace.mode==='walk'")
        wait(p, "walk")
        snap("front")
        gate(0)
        assert not errors, errors[:4]
        print(
            "Shahe window seats, carrel, fourth floor, garden, drone, both crossings, side returns OK",
            flush=True,
        )
    except Exception:
        print(str(errors)[:330], flush=True)
        snap("failed")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--photos", type=Path)
    sites = ["uestc-shahe", "zju-zijingang"]
    cli.add_argument("--campus", choices=sites)
    args = cli.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        for site in [args.campus] if args.campus else sites:
            visit(b, args.photos, site)
        b.close()
