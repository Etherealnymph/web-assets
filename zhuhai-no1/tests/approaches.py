"""Use the game's controls to walk the front arch and the sports hall.
Run from the project root with python -B zhuhai-no1/tests/approaches.py.
"""

import sys
from pathlib import Path
from argparse import ArgumentParser

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "campus-ride/tests"))
from journey import ARGS, open_scene, sync_playwright


def check(browser, touch):
    w, h = (390, 844) if touch else (1280, 800)
    ctx, page, errors = open_scene(browser, "zhuhai-no1", w, h, touch)
    wait = page.wait_for_function

    def click(selector):
        button = page.locator(selector)
        if touch:
            button.tap()
        else:
            button.click()

    def check_mode(mode):
        wait("m => trace.mode === m && TourUI.main.dataset.mode === m", arg=mode)
        count = page.evaluate("trace.world.rail.filter(m=>m.visible).length")
        assert (count > 0) == (mode == "ride"), (mode, count)
        assert page.evaluate("trace.world.hills.visible && trace.world.gl.getContext().getError() === 0")
        assert not errors, errors[:3]

    def go(name):
        click("#map")
        i = page.evaluate("name=>site.chapters.concat(site.places).findIndex(s=>s[0]===name)", name)
        assert i >= 0, name
        click(f'[data-chapter="{i}"]')
        click("#toWalk")
        check_mode("walk")

    def hold(key, until):
        page.keyboard.down("Shift")
        page.keyboard.down(key)
        try:
            wait(until, timeout=17500)
        finally:
            page.keyboard.up(key)
            page.keyboard.up("Shift")

    def guided(name, dest=None, via_map=False):
        if via_map:
            if touch:
                click("#map")
            else:
                page.keyboard.press("m")
            page.locator("#place-query").fill(name)
            link = page.locator("[data-approach]")
            selected = link.get_attribute("data-approach")
            assert selected == dest if dest else selected in ("格致楼①", "格致楼②"), selected
            dest = selected
            click("[data-approach]")
            check_mode("walk")
        else:
            go(name)
            wait("document.getElementById('enter').textContent.startsWith('走到')")
            click("#enter")
        wait("document.getElementById('stroll').getAttribute('aria-pressed')==='true'")
        assert page.evaluate(r"/还需 \d+ m/.test(document.getElementById('remaining').textContent)")
        page.keyboard.down("Shift")
        try:
            wait("""name=>document.getElementById('stroll').getAttribute('aria-pressed')==='false'
                 && !document.getElementById('enter').hidden
                 && document.getElementById('enter').textContent==='进入'+name""",
                 arg=dest, timeout=40000)
        finally:
            page.keyboard.up("Shift")
        check_mode("walk")
        # No I shortcut. Continue forward into the opening as soon as the
        # guide releases the controls. Aiming at a closed side panel fails.
        if touch:
            rect = page.locator("#pad").bounding_box()
            point = {"x": rect["x"] + rect["width"] * .5, "y": rect["y"] + rect["height"] * .14}
            cdp = ctx.new_cdp_session(page)
            try:
                cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [point]})
                wait("trace.mode==='inside'", timeout=9000)
            finally:
                cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
                cdp.detach()
        else:
            hold("w", "trace.mode==='inside'")
        check_mode("inside")
        wait("name=>document.getElementById('landmark').textContent.includes(name)", arg=dest)
        if dest == "体育馆":
            hold("s", "trace.mode==='walk' && trace.p.z > -447")
        else:
            click("#switch")
        check_mode("walk")

    try:
        assert page.evaluate("""ZhDistrict.blocks.length===341 && ZhDistrict.roads.length>0 &&
            trace.world.rail.length>0 && !!TourData.hills &&
            Object.keys(TourData.supports.anchors).length>0 && site.directory.gates.length===36""")
        # Replay each actual approach in short steps, including the turn
        # around the wall at the second dining hall's side staircase.
        failures = page.evaluate("""()=>{
            const m=site.directory, failed=[]
            for(const t of m.gates){
              const p=m.doorstep(t), here={...p}
              const path=p && m.network.route(p,t)
              if(!path){failed.push(t.key);continue}
              for(const q of path.slice(1)){
                const n=Math.ceil(ZhCampus.dist(here,q)/.042)
                const dx=(q.x-here.x)/n, dz=(q.z-here.z)/n
                for(let i=0;i<n;i++)m.grid.move(here,dx,dz)
                if(ZhCampus.dist(here,q)>.02 || Math.abs(here.y-q.y)>.25){
                  failed.push([t.key,t.site.name,here,q.x,q.y,q.z])
                  break
                }
              }
            }
            return failed
        }""")
        assert not failures, failures
        click("#board")
        check_mode("ride")
        click("#play")
        wait("trace.t>.4")
        click("#play")
        page.keyboard.press("Shift+g")
        check_mode("walk")
        go("南门")
        hold("w", "trace.p.z<54")
        assert 2.29 < page.evaluate("trace.p.y") < 2.4
        hold("w", "trace.p.z<39")
        hold("s", "trace.p.z>68")
        go("南门")
        guided("主楼", via_map=True)
        go("体育馆南平台")
        assert 8.18 < page.evaluate("trace.p.y") < 8.4
        hold("w", "trace.mode==='inside' && trace.p.z < -455.5")
        check_mode("inside")
        hold("s", "trace.mode==='walk' && trace.p.z > -440")
        go("厚德楼与图书馆")
        guided("体育馆", "体育馆", True)
        for name in ["格致楼①", "格致楼②"]:
            guided(name, name)
        click("#launch")
        check_mode("air")
        click("#return")
        check_mode("walk")
        click("#switch")
        check_mode("ride")
        print(f"{w}×{h} · 36 entrances, arch, stairs, thresholds, rail visibility OK", flush=True)
    finally:
        ctx.close()


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--touch", action="store_true")
    args = cli.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium", args=ARGS)
        check(browser, args.touch)
        browser.close()
