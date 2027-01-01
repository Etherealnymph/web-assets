"""Check actual first-person hashes, desk seats, door lists, and touch controls offline."""

from pathlib import Path
from argparse import ArgumentParser
import base64
from views import ARGS, open_scene, sync_playwright

POSITIONS = """async ({names,save})=>{
 const {world}=trace, m=site.directory, next=()=>new Promise(r=>requestAnimationFrame(r))
 const records=[]
 for (const name of names) {
    const p=ZhCampus.camera(m,name), [title,x,z,y]=ZhCampus.views[name]
    if(!p || m.network.area(p)!==m.network.main){
      records.push({name,issue:'no connected point'});continue
    }
    const expected=p.owner?'inside':'walk'
    const eye=p.owner?1.61:1.65
    let wait=0,error='no draw',image
    location.hash=name
    for(;wait<24;wait++) {
       await next()
       if(trace.mode!==expected||!trace.p)continue
       const pos=trace.p
       if(Math.hypot(pos.x-p.x,pos.y-p.y-eye,pos.z-p.z)>.094){error='position';continue}
       const v=world.cam.getWorldDirection(new Campus.T.Vector3())
       if(v.dot(new Campus.T.Vector3(Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch)))<.998){
          error='look direction';continue
       }
       error=''
       if(save){
         world.draw(pos,trace.q,trace.fov,trace.t,false)
         image=world.gl.domElement.toDataURL('image/jpeg',.9).split(',')[1]
       }
       break
    }
    const shift=Math.hypot(p.x-x,p.y-y,p.z-z)
    if(shift>.29)error='too far from reference'
    records.push({name,issue:error,title,mode:expected,shift,image})
 }
 return records
}"""

SEATS = """()=>{
 const counts={},issues=[],m=site.directory
 for(const {L,role,seats,code} of m.rooms){
   const id=L.site.id
   const expected=role==='lecture'?84:role==='office'?(id===69?12:id===27?24:16):
    role==='dorm'?4:role==='classroom'?(id===219?16:id===29&&code%100===6?24:id===27||id===29?18:12):
    role==='lab'?5:role==='youth'?4:0
   if (seats.length!==expected||seats.some(s=>!Number.isFinite(s.yaw)||s.loft!==(role==='dorm')))issues.push([id,code,seats.length,expected])
   counts[role]=(counts[role]||0)+seats.length
 }
 for (const [k,n] of [['68/1',260],['2191/1',646],['2191/2',228],['901/1',207],['902/1',207]]){
    const v=m.areas.get(k).seats?.length
    if(v!==n)issues.push([k,n,v])
    counts[k]=v
 }
 return {counts,issues}
}"""


def camera_test(browser, folder):
    ctx, page, errors = open_scene(
        browser, "zhuhai-no1", 932, 556, search="#walk=hd2Lecture"
    )
    try:
        page.wait_for_function("trace.mode==='inside'")
        assert page.evaluate(
            "ZhCampus.camera(site.directory,'#hallSouth').id==='hallNorth'"
        )
        seats = page.evaluate(SEATS)
        assert not seats["issues"], seats["issues"][:8]
        print("Seats", seats["counts"], flush=True)
        names = page.evaluate("Object.keys(ZhCampus.views)")
        records = []
        if folder:
            folder.mkdir(parents=True, exist_ok=True)
        for i in range(0, len(names), 12):
            group = page.evaluate(
                POSITIONS, {"names": names[i : i + 12], "save": bool(folder)}
            )
            for p in group:
                image = p.pop("image", None)
                if folder and image:
                    (folder / (p["name"] + ".jpg")).write_bytes(base64.b64decode(image))
            records.extend(group)
        failures = [p for p in records if p["issue"]]
        assert not failures, failures[:10]
        assert not errors, errors[:3]
        assert len(records) == 151
        print(
            "Bookmarks",
            len(records),
            "max snap (m)",
            round(max(r["shift"] for r in records), 4),
            flush=True,
        )
    finally:
        ctx.close()


def controls(browser, w, h, touch, folder):
    ctx, p, errors = open_scene(browser, "zhuhai-no1", w, h, touch)
    p.set_default_timeout(6500)

    def press(s):
        target = p.locator("#" + s)
        if touch:
            target.tap()
        else:
            target.click()

    def photo(name):
        if folder:
            folder.mkdir(parents=True, exist_ok=True)
            p.screenshot(path=folder / f"{name}-{w}.jpg", quality=91)

    def limits():
        return p.locator("#stair-guide").evaluate("""node=>{
         const b=node.getBoundingClientRect()
         return {overflow:node.scrollWidth-node.clientWidth,edges:Math.min(b.left,b.top,innerWidth-b.right,innerHeight-b.bottom)}
        }""")

    try:
        press("startplaces")
        press("fl-stairs")
        assert p.locator("#stairs-list button:visible").count() == 52
        assert p.locator("#view-list button:visible").count() == 0
        photo("stairs")
        assert limits()["overflow"] <= 1 and limits()["edges"] >= -1, limits()
        query = p.locator("#start-filter")
        query.fill("没有这个地方")
        assert p.is_visible("#empty-starts")
        query.fill("笃行楼")
        assert p.locator("#stairs-list button:visible").count() >= 1
        press("list-views")
        assert p.locator("#view-list button:visible").count() == p.evaluate(
            "Object.keys(ZhCampus.views).length"
        )
        assert p.locator("#stairs-list button:visible").count() == 0
        photo("views")
        assert limits()["overflow"] <= 1 and limits()["edges"] >= -1, limits()
        query.fill("#walk=hd2Lecture")
        assert p.locator("#view-list button:visible").count() == 1
        if touch:
            p.locator('[data-camera="hd2Lecture"]').tap()
        else:
            query.press("Enter")
        p.wait_for_function(
            "trace.mode==='inside' && !document.querySelector('#stair-guide').open"
        )
        assert p.evaluate(
            "()=>{const t=ZhCampus.camera(site.directory,'hd2Lecture');return Math.hypot(trace.p.x-t.x,trace.p.z-t.z)<.1}"
        )
        photo("lecture")
        press("hall-floor")
        p.select_option("#fl-building", "68")
        p.locator('#fl-rooms [data-key="68/1/2"]').click()
        press("fl-direct")
        p.wait_for_function(
            "()=>{const u=site.directory.byKey.get('68/1/2');return trace.mode==='inside'&&Math.hypot(trace.p.x-u.x,trace.p.z-u.z)<.1}"
        )
        photo("seats")
        if w in (1440, 390):

            def arrive(key):
                p.wait_for_function(
                    """k=>{
                    const t=site.directory.byKey.get(k),v=trace.p
                    return trace.mode==='inside' && v && Math.hypot(v.x-t.x,v.z-t.z,v.y-1.61-t.y)<.125
                        && document.querySelector('#stop-floor').hidden
                }""",
                    arg=key,
                    timeout=17000,
                )

            # The northern gallery is raised, but both ends belong to 1F.
            p.evaluate("location.hash='pin=68/1/4'")
            arrive("68/1/4")
            assert p.is_disabled("#down-floor") and p.is_enabled("#up-floor")
            if touch:
                press("up-floor")
            else:
                p.keyboard.press("PageUp")
            arrive("68/1/5")
            photo("gallery")
            assert p.is_enabled("#down-floor") and p.is_disabled("#up-floor")
            press("down-floor")
            arrive("68/1/4")
            p.evaluate("location.hash='hallEast'")
            p.wait_for_function("""()=>trace.mode==='walk' &&
                document.querySelector('#landmark').textContent==='报告厅 · 东门'""")
            if not touch:
                for stair in (49, 50):
                    keys = p.evaluate(
                        """n=>site.directory.stairs.find(s=>s.index===n).targets.map(t=>t.key)""",
                        stair,
                    )
                    assert len(keys) == 7
                    p.evaluate("k=>location.hash='pin='+k", keys[0])
                    arrive(keys[0])
                    p.keyboard.press("PageUp")
                    arrive(keys[1])
                    p.keyboard.press("PageDown")
                    arrive(keys[0])
            print("Gallery and stair controls OK", w, flush=True)
        # Even the smallest layout must show the last floor and all actions.
        p.evaluate("location.hash='pin=36/5/c2'")
        p.wait_for_function("""()=>trace.mode==='inside'
            && document.querySelector('#landmark').textContent.includes('中央走廊')
            && !document.querySelector('#walk-passage').hidden""")
        press("hall-floor")
        assert p.locator("#fl-select [data-level]").count() == 7
        assert (
            p.locator("#fl-rooms [aria-pressed=true]").get_attribute("data-key")
            == "36/5/c2"
        )
        assert p.locator("#fl-go").inner_text() == "走过道"
        for selector in ("#fl-destination", "#fl-select", "#school-map"):
            dims = p.locator(selector).evaluate("e=>[e.scrollWidth,e.clientWidth]")
            assert dims[0] <= dims[1] + 1, (w, selector, dims)
        photo("corridor-map")
        press("fl-close")
        if w in (1440, 390):
            p.evaluate("location.hash='pin=219/3/c3'")
            p.wait_for_function(
                "document.querySelector('#landmark').textContent.includes('梯厅转角')"
            )
            photo("turn")
            if touch:
                press("walk-passage")
            else:
                p.keyboard.press("n")
            p.wait_for_function(
                "document.querySelector('#walk-passage').textContent==='走回去'",
                timeout=14500,
            )
            press("hall-floor")
            assert p.locator("#fl-go").inner_text() == "走回去"
            press("fl-go")
            p.wait_for_function(
                """()=>{const e=document.querySelector('#walk-passage')
                return !e.hidden && e.textContent==='走过道'}""",
                timeout=14500,
            )
            assert p.evaluate("""()=>{const t=site.directory.pin('219/3/c3')
                return Math.hypot(t.x-trace.p.x,t.z-trace.p.z)<.1}""")
            print("Corridor controls OK", w, flush=True)
        assert not errors, errors[:3]
        print("Picker OK", w, h, touch, flush=True)
    except Exception:
        photo("issue")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--photos", type=Path)
    cli.add_argument("--only", choices=["camera", "controls"])
    args = cli.parse_args()
    with sync_playwright() as api:
        b = api.chromium.launch(channel="chromium", args=ARGS)
        try:
            if args.only != "controls":
                camera_test(b, args.photos)
            if args.only != "camera":
                for w, h, touch in [
                    (1440, 860, False),
                    (390, 844, True),
                    (844, 390, True),
                    (320, 640, True),
                ]:
                    controls(b, w, h, touch, args.photos)
        finally:
            b.close()
