"""Exercise a complete interactive ride on real animation frames in Chromium.
The offline observer records camera poses without altering app time or input.
Run from any directory with Python, Playwright and Chromium installed.
"""

import argparse
import json
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
FOLDERS = [
    "uestc-campus",
    "zhuhai-no1",
    "hust-coaster",
    "uestc-shahe",
    "zju-zijingang",
    "zju-yuquan",
]
ARGS = [
    "--enable-gpu",
    "--ignore-gpu-blocklist",
    "--disable-renderer-backgrounding",
    "--disable-background-timer-throttling",
]
PROBE = """
{
 const trace=window.trace={n:0,mode:'intro',measure:false,steps:[],peak:0,turns:0,last:null,
  lean:0,stats:[],wmin:100000,wmax:0,chapter:new Set(),backwards:0,fovMin:100,fovMax:0}
 Object.defineProperty(window,'loadCampus',{configurable:true,set(build){
 Object.defineProperty(window,'loadCampus',{configurable:true,value:async function(world,site,report){
 trace.world=world
 const r=await build(world,site,report)
 trace.ground=r.field
 trace.rail=r.path
 const draw=world.draw.bind(world)
 world.draw=(p,q,fov,t,track,...rest)=>{
 const mode=TourUI.main.dataset.mode
 trace.mode=mode
 trace.p=p.clone();trace.q=q.clone();trace.fov=fov;trace.n++;trace.t=t
 if(trace.measure && mode==='ride'){
 const now=performance.now(),last=trace.last
 if(last){
 const gap=now-last.now,dt=t-last.t
 if(dt<0)trace.backwards++
 if(dt>0){
 const turn=last.q.angleTo(q)*180/Math.PI/dt
 trace.peak=Math.max(trace.peak,turn)
 if(turn>68)trace.turns++
 }
 trace.steps.push(gap)
 }else trace.first=now
 trace.last={now,t,q:q.clone()}
 trace.fovMin=Math.min(trace.fovMin,fov)
 trace.fovMax=Math.max(trace.fovMax,fov)
 trace.wmin=Math.min(trace.wmin,world.w)
 trace.wmax=Math.max(trace.wmax,world.w)
 trace.lean=Math.max(trace.lean,Math.abs(Campus.vec(1,0,0).applyQuaternion(q).y))
 trace.chapter.add(document.getElementById('landmark').textContent)
 }
 return draw(p,q,fov,t,track,...rest)
 }
 return r
 }})
 }})
}
"""


def open_scene(browser, folder, width=1440, height=900, touch=False, search=""):
    ctx = browser.new_context(
        viewport={"width": width, "height": height},
        is_mobile=touch,
        has_touch=touch,
        offline=True,
    )
    p = ctx.new_page()
    p.add_init_script(PROBE)
    p.set_default_timeout(30000)
    errors = []
    p.on("pageerror", lambda e: errors.append(e.stack[:300]))
    p.on("console", lambda m: errors.append(m.text[:300]) if m.type == "error" else None)
    start = time.perf_counter()
    p.goto((ROOT / folder / "index.html").as_uri() + search, wait_until="domcontentloaded")
    p.wait_for_selector("[data-ready=true], #retry:visible")
    assert not p.locator("#retry").is_visible(), (
        errors,
        p.locator("#status").text_content(),
    )
    print(
        folder,
        width,
        height,
        "ready s",
        round(time.perf_counter() - start, 2),
        flush=True,
    )
    return ctx, p, errors


def full(browser, folder, multiple):
    ctx, p, errors = open_scene(browser, folder)
    p.locator("#board").click()
    p.wait_for_timeout(250)
    assert p.evaluate('trace.t===0 && trace.mode==="ride"')
    if multiple != 1:
        p.locator("#rate").click()
        p.locator("#speed").fill(str(round(100 * multiple)))
        p.locator("#dismiss-drive").click()
    assert p.evaluate("TourUI.state.repeat===1")
    p.keyboard.press("n")
    assert p.evaluate("TourUI.state.repeat===0")
    p.evaluate("trace.measure=true")
    p.keyboard.press("Space")
    limit = p.evaluate("site.duration") * 1250 / multiple + 90000
    p.wait_for_selector("#ending:visible", timeout=limit)
    info = p.evaluate("""() => {
 const s=trace
 const frames=s.steps.sort((a,b)=>a-b),n=frames.length
 const fps=1000*n/(s.last.now-s.first)
 const f=v=>+v.toFixed(3)
 return {t:f(s.t),duration:s.rail.duration,rendered:n,seconds:f((s.last.now-s.first)/1000),
  fps:f(fps),p95ms:f(frames[Math.floor(n*.95)]),p99ms:f(frames[Math.floor(n*.99)]),
  maxMs:f(frames[n-1]),hitches:frames.filter(v=>v>100).length,
  chapters:s.chapter.size,unexpectedTurns:s.turns,peakDps:f(s.peak),lean:s.lean,
  backwards:s.backwards,horizontalFovRange:f(s.fovMax-s.fovMin),pixels:[s.wmin,s.wmax]}
 }""")
    print(folder, json.dumps(info), flush=True)
    p.evaluate("trace.measure=false")
    assert not errors, errors[:4]
    assert info["t"] == round(info["duration"], 3) and info["chapters"] == p.evaluate(
        "site.chapters.length"
    )
    assert not info["backwards"] and not info["unexpectedTurns"] and info["lean"] < 0.0001
    assert info["horizontalFovRange"] == 0
    p.locator("#explore").click()
    p.wait_for_selector("[data-mode=walk]")
    p.keyboard.press("g")
    p.wait_for_selector("#ending:visible")
    p.locator("#again").click()
    p.wait_for_function("trace.t>0 && trace.t<2")
    p.keyboard.press("x")
    p.wait_for_selector("[data-mode=intro]")
    assert not errors, errors[:4]
    ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folders", nargs="*")
    parser.add_argument("--speed", type=float, choices=[1, 1.5, 2], default=1)
    opt = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        for entry in opt.folders or FOLDERS:
            full(b, entry, opt.speed)
        b.close()
