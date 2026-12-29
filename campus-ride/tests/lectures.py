"""Enter the new teaching spaces and verify the live projector from the seats.

Exercise real input in the offline file pages. Geometric tests only observe
meshes, sight lines and the collision grids. Nothing writes the visitor pose.
"""

import argparse
from math import dist
from pathlib import Path
from journey import ARGS, open_scene, sync_playwright
from interiors import OBSERVER, approach, wait, hold_until, touch_model, enter, REACH

SITES = {
    "uestc-shahe": {"学术报告厅": 44},
    "zju-zijingang": {
        "海纳苑": 120,
        "海纳苑1幢": 24,
        "海纳苑2幢": 120,
        "海纳苑3幢": 30,
        "海纳苑4幢": 96,
        "海纳苑5幢": 120,
        "蒙民伟楼": 30,
        "和同苑": 120,
        "成均苑4幢": 120,
    },
    "zju-yuquan": {"曹光彪东楼": 120},
}
SIZES = [(320, 568), (390, 844), (568, 320), (844, 390), (1280, 768)]
SIGHT = """()=>{
 const h=trace.hall, ray=new Campus.T.Raycaster(), target=Campus.vec(...Object.values(h.focus))
 const objs=h.scene.children.filter(m=>m.visible&&m.isMesh)
 const screen=objs.find(s=>s.userData.kind==='screen')
 let blocked=[],row={},failed={}
 const {width:w,height:d}=screen.geometry.parameters
 const pts=[[0,0],[-.32,.32],[.31,.32],[-.31,-.28],[.32,-.28]]
 for(let [x,z,a,y=0] of h.seats){
    const eye=Campus.vec(x,y+1.279,z)
    for(let [i,[u,v]] of pts.entries()){
      const aim=target.clone()
      aim.x+=w*u;aim.y+=d*v
      ray.set(eye,aim.sub(eye).normalize())
      const hit=ray.intersectObjects(objs,false)[0]
      if(hit?.object.userData.kind!=='screen'){
        blocked.push([i,+x.toFixed(2),+z.toFixed(2),hit?.point.toArray().map(v=>+v.toFixed(2))])
        failed[i]=(failed[i]||0)+1
      }
    }
 }
 return [h.seats.length,blocked.length,failed,blocked.slice(0,2)]
}"""
FITS = """()=>{
 const q=s=>document.querySelector('#projection '+s)
 const d=document.querySelector('#projection')
 const rect=d.getBoundingClientRect()
 const bad=[]
 for(const e of d.querySelectorAll('button')){
  const r=e.getBoundingClientRect()
  if(r.x<0||r.y<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.width<43.99||r.height<43.99)bad.push([e.textContent,r.toJSON()])
 }
 const pane=q('.full-slide')
 if(rect.x<0||rect.y<0||rect.right>innerWidth+.5||rect.bottom>innerHeight+.5||
   pane.clientHeight<111||pane.scrollWidth>pane.clientWidth+2||d.scrollHeight>d.clientHeight+2)
   bad.push(['dialog',rect.toJSON(),pane.clientHeight,d.scrollHeight,d.clientHeight])
 if(q('canvas')!==trace.hall.screen||q('p').textContent!==trace.hall.slideText)bad.push('stale page')
 return bad
}"""


def photo(p, dest, label):
    if not dest:
        return
    dest.mkdir(exist_ok=True, parents=True)
    p.screenshot(path=str(dest / (label + ".jpg")), quality=92)


def projection(p, folder, room, check_all, photos):
    seat = p.evaluate("trace.hall.pos.toArray()")
    p.keyboard.press("v")
    box = p.locator("#projection[open]")
    box.wait_for(timeout=4400)
    assert p.evaluate("trace.hall.seated!==null")
    start = box.locator("p").inner_text()
    assert start
    for w, h in SIZES if check_all else SIZES[-1:]:
        p.set_viewport_size(dict(width=w, height=h))
        p.wait_for_timeout(110)
        bad = p.evaluate(FITS)
        assert not bad, (room[1], w, h, bad)
        if check_all:
            photo(p, photos, f"{folder}-{w}")
            box.locator("[data-focus]").tap()
            p.wait_for_function(
                "document.querySelector('#projection .full-slide').scrollWidth>document.querySelector('#projection .full-slide').clientWidth"
            )
            assert p.evaluate(
                "document.querySelector('#projection [data-focus]').getBoundingClientRect().bottom<=innerHeight+1"
            )
            box.locator("[data-focus]").tap()
        box.locator("canvas" if w == 320 else "[data-next]").tap()
        assert box.locator("p").inner_text() != start
        p.keyboard.press("ArrowLeft")
        assert box.locator("p").inner_text() == start
    p.keyboard.press("l")
    p.keyboard.press("ArrowRight")
    assert p.evaluate("trace.hall.lesson===2")
    box.locator("[data-prev]").tap()
    assert p.evaluate("trace.hall.lesson===1")
    photo(p, photos, f"{folder}-{room[0]}-slide")
    target = p.evaluate("trace.hall.slideStop??trace.hall.place[0]")
    if room[1] == "海纳苑4幢":
        assert target == 110
    box.locator("[data-map]").tap()
    p.wait_for_selector("#atlas[open]")
    assert p.locator("[data-chapter][aria-pressed=true]").get_attribute(
        "data-chapter"
    ) == str(target)
    p.keyboard.press("m")
    p.locator("#hall-floor").tap()
    box.wait_for(timeout=3600)
    p.keyboard.press("v")
    p.wait_for_selector("#projection[open]", state="detached")
    assert p.evaluate("trace.hall.seated!==null && trace.hall.lesson===1")
    assert dist(seat, p.evaluate("trace.hall.pos.toArray()")) < 0.002


def enter_walking(p, room, photos, folder):
    p.set_viewport_size(dict(width=1068, height=668))
    approach(p, room)
    photo(p, photos, f"{folder}-{room[0]}-front")
    p.keyboard.down("Shift")
    try:
        hold_until(p, "w", "trace.mode==='inside'", timeout=17000)
    finally:
        p.keyboard.up("Shift")
    wait(p, "inside")
    assert p.locator("#landmark").inner_text() == room[1]
    photo(p, photos, f"{folder}-{room[0]}-in")


def return_to_path(p, room):
    p.keyboard.press("i")
    wait(p, "walk")
    x, _, z = p.evaluate("trace.p.toArray()")
    assert dist((x, z), room[2:4]) < 3.15, (room[1], x, z)
    # The visitor must face away from the door and be free to walk forward.
    hold_until(
        p,
        "w",
        f"Math.hypot(trace.p.x-({x}),trace.p.z-({z}))>3 && trace.mode==='walk'",
        timeout=6600,
    )
    assert p.evaluate("([x,z])=>Math.hypot(trace.p.x-x,trace.p.z-z)>4.7", room[2:4])


def modes(p, rooms, folder, photos):
    for n in ("周亦卿楼", "曹光彪西楼", "留学生宿舍"):
        room = next(r for r in rooms if r[1] == n)
        enter_walking(p, room, photos, folder)
        assert not p.evaluate(REACH)
        if n == "留学生宿舍":
            p.keyboard.press("v")
            p.wait_for_function("trace.hall.layout==='iecSingle'")
            p.keyboard.press("e")
            p.keyboard.press("l")
            assert p.evaluate("trace.hall.seated!==null && trace.hall.closed")
            photo(p, photos, "international")
            p.locator("#hall-floor").tap()
            p.wait_for_function("trace.hall.layout==='iecTwin' && !trace.hall.closed")
        elif n == "周亦卿楼":
            hold_until(p, "d", "trace.hall.pos.x>8.241")
            hold_until(p, "w", "trace.hall.pos.z<4.648")
            p.keyboard.press("e")
            p.wait_for_function("trace.hall.reading")
            p.keyboard.press("l")
            assert p.evaluate("trace.hall.page===72")
            photo(p, photos, "reading")
        else:
            p.keyboard.press("e")
            p.keyboard.press("l")
            assert p.evaluate("trace.hall.seated!==null && trace.hall.lesson===1")
        return_to_path(p, room)
        print(n, "approach, room, interaction and departure OK", flush=True)


def geology_walk(p, photos):
    """Inspect both sides of the aisle with real drags and tap each exhibit."""
    p.set_viewport_size(dict(width=1180, height=680))
    hold_until(p, "w", "trace.hall.pos.z < -4.77", timeout=18000)
    p.wait_for_timeout(366)
    print("geology aisle", p.evaluate("trace.hall.pos.toArray()"), flush=True)

    def turn(direction):
        # Default sensitivity, an unzoomed quarter turn at this resolution.
        p.mouse.move(590, 317)
        p.mouse.down()
        p.mouse.move(590 + direction * 460.41, 317, steps=18)
        p.mouse.up()
        p.wait_for_timeout(480)

    labels = ["层理", "褶皱", "石英", "孤峰", "鞍部", "河谷", "1936", "2015", "2022"]
    modal = p.locator("#projection[open]")

    def open_item(x, y, n):
        sx, sy, depth = p.evaluate(
            """xyz=>{
          const h=trace.hall,v=Campus.vec(...xyz).project(h.cam)
          return [(1+v.x)*innerWidth*.5,(1-v.y)*innerHeight*.5,v.z]
        }""",
            [x, y, -1.234 - 3.59 * (n % 3)],
        )
        assert 0 < sx < 1180 and 0 < sy < 680 and depth < 1, (n, sx, sy, depth)
        p.touchscreen.tap(sx, sy)
        modal.wait_for(timeout=4800)
        assert modal.locator("p").inner_text().startswith(labels[n]), (
            n,
            modal.locator("p").inner_text(),
        )
        assert modal.locator(".cap small").inner_text() == f"{n+1} / 9"
        assert p.evaluate("trace.hall.lesson") == n
        photo(p, photos, f"exhibit-{n}")
        if n == 8:
            for w, h in SIZES:
                p.set_viewport_size(dict(width=w, height=h))
                p.wait_for_timeout(152)
                bad = p.evaluate(FITS)
                assert not bad, (w, h, bad)
                p.keyboard.press("ArrowRight")
                assert modal.locator("p").inner_text().startswith(labels[0])
                p.keyboard.press("ArrowLeft")
                assert modal.locator("p").inner_text().startswith(labels[8])
            p.set_viewport_size(dict(width=1180, height=680))
        p.keyboard.press("v")
        modal.wait_for(state="detached")
        print("geoscience", n, labels[n], flush=True)

    turn(-1)
    photo(p, photos, "exhibit-archive")
    for j in [1, 0, 2]:
        open_item(-4.36, 0.615, j)
    open_item(-4.736, 1.406, 1)
    for j in [6, 7, 8]:
        open_item(-8.197, 3.46, j)
    turn(1)
    turn(1)
    photo(p, photos, "exhibit-land")
    for j in [4, 3, 5]:
        open_item(4.29, 0.829, j)
    open_item(5.36, 1.803, 3)
    turn(-1)
    print("9 exhibits and slide wrap at 5 sizes OK", flush=True)


def exercise(b, folder, photos, selected):
    ctx, p, errors = open_scene(b, folder, 1080, 675, True, "?mode=walk")
    try:
        p.evaluate(OBSERVER)
        rooms = p.evaluate("site.rooms")
        first = True
        for name, expected in SITES[folder].items():
            room = next(r for r in rooms if r[1] == name)
            if selected is not None and selected != room[0]:
                continue
            enter_walking(p, room, photos, folder)
            n = p.evaluate("trace.hall.seats.length")
            assert n == expected, (name, n)
            if folder != "uestc-shahe":
                result = p.evaluate(SIGHT)
                assert not result[1], (name, result)
            p.keyboard.press("e")
            p.wait_for_function("trace.hall.seated!==null")
            p.wait_for_timeout(351)
            projection(p, folder, room, first, photos)
            first = False
            p.keyboard.press("e")
            p.keyboard.down("Shift")
            try:
                hold_until(p, "w", "trace.hall.pos.z < -4.26", timeout=19000)
            finally:
                p.keyboard.up("Shift")
            p.keyboard.press("l")
            assert p.evaluate("trace.hall.lesson===2")
            photo(p, photos, f"{folder}-{room[0]}-board")
            if room[6] == 703251460:
                geology_walk(p, photos)
            return_to_path(p, room)
            assert not errors, errors
            print(name, n, "seats, navigation, slides and exit OK", flush=True)
        if folder == "zju-yuquan" and selected is None:
            modes(p, rooms, folder, photos)
        assert not errors, errors
    except Exception:
        print(
            errors[:2],
            p.evaluate(
                "[trace.mode, trace.p?.toArray(),trace.hall?.pos?.toArray(),trace.hall?.layout]"
            ),
        )
        photo(p, photos, "failure")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--campus", choices=SITES)
    args.add_argument("--stop", type=int)
    args.add_argument("--photos", type=Path)
    a = args.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium", args=ARGS)
        for f in [a.campus] if a.campus else SITES:
            exercise(browser, f, a.photos, a.stop)
        browser.close()
