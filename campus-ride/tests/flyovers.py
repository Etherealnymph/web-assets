"""Exercise real flyovers with keyboard and touch in offline Chromium.

Use --full for a continuous circuit of every campus. Measurements only observe
the flight controller and the real camera published by the shared test probe.
"""

import argparse
from math import dist
from pathlib import Path

from journey import ARGS, FOLDERS, open_scene, sync_playwright

# The university directory has its own texture. The school has a separate
# itinerary stored next to its scene and can be exercised with --campus.
CAMPUSES = FOLDERS[3:]
ORIGINS = dict(zip(CAMPUSES, (17, 106, 27)))
ORIGINS["zhuhai-no1"] = 14
A = "trace.world.flight"
SURVEY = """()=>{
 const trace=window.trace,a=trace.world.flight,t=a.tour
 const watch=trace.survey={frames:0,turn:0,speed:0,climb:0,margin:1e4,roll:0,bounds:0,stops:[],length:0}
 let last=null
 const draw=trace.world.draw.bind(trace.world)
 trace.world.draw=(p,q,fov,sec,ride)=>{
  if(t.playing && t.active && trace.mode==='air'){
    const [l,n,r,b]=a.bounds
    watch.frames++
    if(p.x<l-1e-4 || p.x>r+1e-4 || p.z<n-1e-4 || p.z>b+1e-4) watch.bounds++
    const dt=last?t.clock-last.clock:0
    if(dt>.00001){
      const d=last.p.distanceTo(p)
      watch.length+=d
      watch.speed=Math.max(watch.speed,d/dt)
      watch.climb=Math.max(watch.climb,Math.abs(last.p.y-p.y)/dt)
      watch.turn=Math.max(watch.turn,last.q.angleTo(q)*180/Math.PI/dt)
    }
    last={clock:t.clock,p:p.clone(),q:q.clone()}
    watch.margin=Math.min(watch.margin,p.y-a.floor(p.x,p.z))
    watch.roll=Math.max(watch.roll,Math.abs(Campus.vec(1,0,0).applyQuaternion(q).y))
    if(t.pass && watch.stops.at(-1)!==t.shot.index)watch.stops.push(t.shot.index)
  }
  return draw(p,q,fov,sec,ride)
 }
}"""


def photo(page, folder, output, name):
    if output:
        dest = output / folder
        dest.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(dest / (name + ".jpg")), quality=92)


def controls(browser, folder, output):
    """Start at a non-default point. Every change of mode comes from a user action."""
    stop = ORIGINS[folder]
    ctx, p, errors = open_scene(
        browser, folder, 980, 630, True, "?mode=air&trail=sky&stop=" + str(stop)
    )
    try:
        p.wait_for_function(A + ".tour?.playing")
        assert p.evaluate(A + ".tour.shot.index") == stop
        home = p.evaluate(A + ".home.toArray()")
        p.locator("#cruise").tap()
        p.wait_for_function(A + ".tour.active&&!" + A + ".tour.playing")
        at = p.evaluate("trace.p.toArray()")
        for w, h in [(320, 568), (568, 320), (780, 360), (390, 844), (1024, 640)]:
            p.set_viewport_size(dict(width=w, height=h))
            p.wait_for_function("()=>trace.mode==='air'")
            p.wait_for_timeout(265)
            bad = p.evaluate(
                """()=>[...document.querySelectorAll('#cruise,#switch,#ascend,#descend,#orbit')].filter(el=>{
                const r=el.getBoundingClientRect()
                return r.width<41 || r.height<41 || !el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
            }).map(t=>t.id)"""
            )
            assert not bad, (w, h, bad)
            assert dist(at, p.evaluate("trace.p.toArray()")) < 0.002
            photo(p, folder, output, "hover" + str(w))
        p.keyboard.press("m")
        p.locator("#atlas[open]").wait_for(timeout=4500)
        photo(p, folder, output, "map")
        p.keyboard.press("m")
        p.keyboard.press("v")
        p.wait_for_function(A + ".tour.playing")
        p.keyboard.down("w")
        p.wait_for_function("!" + A + ".tour.active")
        p.wait_for_timeout(418)
        p.keyboard.up("w")
        assert dist(at, p.evaluate("trace.p.toArray()")) > 1
        p.locator("#cruise").tap()
        p.wait_for_function(A + ".tour.playing")
        assert p.evaluate(A + ".tour.shot.index") == stop
        p.locator("#switch").tap()
        p.wait_for_function("trace.mode==='walk'")
        landed = p.evaluate("trace.p.toArray()")
        assert dist(landed, home) < 0.3, (landed, home)
        p.wait_for_timeout(388)
        photo(p, folder, output, "visit")
        p.keyboard.press("u")
        p.wait_for_function("trace.mode==='air'")
        p.keyboard.press("v")
        p.wait_for_function(A + ".tour.playing")
        p.keyboard.press("u")
        p.wait_for_function("trace.mode==='walk'")
        assert dist(p.evaluate("trace.p.toArray()"), home) < 0.3
        print(
            folder, "controls, hover, manual control, map, visit and return OK", flush=True
        )
        assert not errors, errors
    finally:
        ctx.close()


def circuit(browser, folder, output, camera=None):
    w, h = (960, 540) if camera else (1032, 645)
    ctx, p, errors = open_scene(browser, folder, w, h, False, "?mode=air&trail=sky")
    try:
        p.wait_for_function(A + ".tour?.playing")
        stops = p.evaluate(A + ".tour.points.map(s=>s.index)")
        p.evaluate(SURVEY)
        p.keyboard.down("Shift")
        for i, stop in enumerate(stops):
            p.wait_for_function(
                "id=>{const t=trace.world.flight.tour;return t.pass&&t.shot.index===id&&t.at>.75}",
                arg=stop,
                timeout=95000,
            )
            p.wait_for_function(
                "id=>document.getElementById('landmark').textContent===[...site.chapters,...site.places][id][0]",
                arg=stop,
                timeout=4800,
            )
            print(
                folder,
                i + 1,
                p.locator("#landmark").inner_text(),
                p.locator("#aerial").inner_text(),
                flush=True,
            )
            assert not errors, errors
            if camera:
                # The game's own photo key renders an unoccluded 16:9 frame
                # at print resolution, including the map attribution.
                dest = camera / folder
                dest.mkdir(exist_ok=True, parents=True)
                # Pause before writing to disk. A slow download must not skip
                # the stop that the next check is waiting for.
                p.keyboard.press("v")
                p.wait_for_function("!" + A + ".tour.playing")
                with p.expect_download(timeout=45000) as shot:
                    p.keyboard.press("p")
                image = shot.value
                image.save_as(dest / f"{stop}.jpg")
                image.delete()
                p.keyboard.press("v")
                p.wait_for_function(A + ".tour.playing")
            photo(p, folder, output, str(stop))
        p.wait_for_function(
            A
            + ".tour.pass&&"
            + A
            + ".tour.first==="
            + A
            + ".tour.shot.number&&"
            + A
            + ".tour.laps===1",
            timeout=105000,
        )
        p.keyboard.up("Shift")
        p.keyboard.press("v")
        p.wait_for_function("!" + A + ".tour.playing")
        r = p.evaluate("trace.survey")
        seconds = p.evaluate(A + ".tour.clock")
        print(folder, "loop", round(seconds, 2), "s", r, flush=True)
        assert r["stops"] == stops + stops[:1]
        assert r["frames"] > len(stops) * 35
        assert r["bounds"] == 0 and r["margin"] >= -1e-5
        assert r["roll"] < 1e-5 and r["turn"] < 30
        assert r["speed"] < 57 and r["climb"] < 26
        p.keyboard.press("u")
        p.wait_for_function("trace.mode==='walk'")
        assert (
            dist(p.evaluate("trace.p.toArray()"), p.evaluate(A + ".home.toArray()")) < 0.1
        )
        assert not errors, errors
        return stops
    except Exception:
        print(
            "Last stop",
            p.evaluate(
                "[trace.mode, trace.survey?.stops, trace.world.flight.tour?.laps, trace.world.flight.tour?.at]"
            ),
            errors[:2],
            flush=True,
        )
        raise
    finally:
        ctx.close()


def pack(camera, order, target):
    """Build the lazy-loaded preview texture in the same order as visits.js."""
    from PIL import Image, ImageOps

    columns, w, h = 6, 384, 216
    paths = [
        camera / folder / f"{stop}.jpg" for folder in CAMPUSES for stop in order[folder]
    ]
    if not paths or len(paths) != len(set(paths)):
        raise ValueError("Missing or repeated camera stops")
    sheet = Image.new("RGB", (columns * w, (len(paths) + columns - 1) // columns * h))
    for i, path in enumerate(paths):
        with Image.open(path) as frame:
            tile = ImageOps.fit(frame, (w, h), Image.Resampling.LANCZOS)
            sheet.paste(tile, (i % columns * w, i // columns * h))
    sheet.save(target, "WEBP", quality=70, method=6)
    print(len(paths), "air views", sheet.size, target.stat().st_size, "bytes", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--campus", choices=ORIGINS)
    parser.add_argument("--photos", type=Path)
    parser.add_argument("--full", action="store_true")
    parser.add_argument("--camera", type=Path, help="save full-loop photos taken with P")
    parser.add_argument(
        "--atlas", type=Path, help="pack all camera stops into a WebP sheet"
    )
    opt = parser.parse_args()
    if opt.atlas and (not opt.camera or opt.campus or opt.atlas.suffix.lower() != ".webp"):
        parser.error("--atlas FILE.webp requires --camera DIR without --campus")
    order = {}
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        for campus in [opt.campus] if opt.campus else CAMPUSES:
            if opt.full or opt.camera:
                order[campus] = circuit(b, campus, opt.photos, opt.camera)
            else:
                controls(b, campus, opt.photos)
        b.close()
    if opt.atlas:
        pack(opt.camera, order, opt.atlas)
