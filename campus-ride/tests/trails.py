"""Exercise route previews, arbitrary origins and train return on each campus."""

import argparse
from pathlib import Path
from math import dist
from journey import ARGS, open_scene, sync_playwright
from forecourts import photo
from interiors import SCENES, OBSERVER, wait

TOURS = (*SCENES, "zhuhai-no1")

SIZES = [(1200, 754), (320, 568), (390, 844), (568, 320), (844, 390), (768, 610)]
CONTROLS = """()=>{
  const visible = ['#map-trails','#atlas .close','#set-out','[data-trail]','#stops-list [aria-pressed=true]']
  const d=document.getElementById('atlas')
  const a=d.getBoundingClientRect()
  return Array.from(d.querySelectorAll(visible.join(','))).flatMap(b=>{
    const r=b.getBoundingClientRect()
    const q=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
    const close=b.classList.contains('close')
    if(!b.contains(q)||r.left<a.left-1||r.right>a.right+1||r.height<(close?34:43)||
      r.width<(close?34:43)||r.bottom>a.bottom+1||r.y<a.y-1)
    return [[b.innerText||b.className,r.x,r.y,r.width,r.height,q?.id]]
    return []
  })
}"""
# Observe the labels the user sees, including offsets applied to clusters.
# Use real screen taps below so overlays, hit radius and DPI are exercised.
CAPTURE_PINS = """()=>{
 const ctx = document.getElementById('plan').getContext('2d')
 const text = ctx.fillText, labels = new Map()
 ctx.fillText = function(value,x,y,...args){
    if(typeof value === 'number') labels.set(value,[x,y])
    return text.call(this,value,x,y,...args)
 }
 window.readPins = ()=>{
    ctx.fillText=text
    const c=ctx.canvas,r=c.getBoundingClientRect()
    return Array.from(labels,([i,[u,v]])=>{
        const x=r.x+u,y=r.y+v
        const obstruction = [[0,0],[-10,0],[10,0],[0,-10],[0,10]]
         .map(([a,b])=>document.elementFromPoint(x+a,y+b))
         .find(el=>el!==c)
        return [i,x,y,obstruction?.outerHTML?.slice(0,40)||'']
    })
 }
}"""


def run(browser, folder, photos):
    ctx, p, errors = open_scene(browser, folder, 1200, 754, True, "?mode=ride&t=24")
    p.evaluate(OBSERVER)
    k, loc = p.keyboard, p.locator
    name = folder.split("-")[-1]

    def snap(title):
        photo(p, photos, name + "-" + title)

    def on_map():
        k.press("m")
        loc("#atlas[open]").wait_for()
        loc("#map-trails").tap()
        loc("#trips").wait_for()

    def choose(kind):
        loc(f'[data-trail="{kind}"]').tap()
        p.wait_for_function(
            "document.getElementById('trail-info').innerText.includes('km')", timeout=30000
        )
        rows = loc("[data-origin]")
        expected = p.evaluate(
            """kind=>kind==='sky'?CampusFlyover.itineraries[site.key].shots.map(r=>r[0]):
        CampusBuildings.walkStops(site,kind).map(s=>s.id)""",
            kind,
        )
        assert rows.evaluate_all("rows=>rows.map(el=>+el.dataset.origin)") == expected
        print(folder, kind, loc("#trail-info").inner_text(), flush=True)

    def at(n):
        row = loc("[data-origin]").nth(n)
        row.tap()
        assert row.get_attribute("aria-pressed") == "true"
        return int(row.get_attribute("data-origin"))

    def door(stop):
        return p.evaluate("id=>site.chapters.concat(site.places)[id][0]", stop)

    try:
        wait(p, "ride")
        original = p.evaluate("trace.t")
        k.press("m")
        loc("#atlas[open]").wait_for()
        loc("#place-query").fill("图书馆")
        label = loc("#spot").inner_text()
        loc("#map-trails").tap()
        # Rapid changes cancel a suspended walking preview before a new plan.
        for kind in ("rooms", "life", "sky", "courts", "grounds"):
            loc(f'[data-trail="{kind}"]').tap()
        for i, (w, h) in enumerate(SIZES):
            p.set_viewport_size({"width": w, "height": h})
            choose(("grounds", "rooms", "sky", "courts", "life")[i % 5])
            at(-1)
            p.evaluate(CAPTURE_PINS)
            loc("#fit").tap()
            p.wait_for_timeout(310)
            snap(str(w))
            assert not (bad := p.evaluate(CONTROLS)), (w, h, bad)
            assert p.evaluate("document.getElementById('plan').clientHeight>125")
            pins = p.evaluate("window.readPins()")
            assert len(pins) == loc("[data-origin]").count(), (w, h, len(pins))
            for index, x, y, cover in sorted(pins):
                assert not cover, (w, h, index, x, y, cover)
                p.touchscreen.tap(x + 2, y - 2)
                assert (
                    loc("[data-origin]").nth(index - 1).get_attribute("aria-pressed")
                    == "true"
                ), (w, h, index, x, y)
            assert not errors, errors
        loc("#map-trails").tap()
        assert (
            loc("#place-query").input_value() == "图书馆"
            and loc("#spot").inner_text() == label
        )
        loc("#map-trails").tap()
        choose("rooms")
        stop = at(1)
        loc("#set-out").tap()
        wait(p, "walk")
        assert loc("#destination").text_content() == door(stop)
        k.press("i")
        wait(p, "inside")
        k.press("i")
        wait(p, "walk")
        assert loc("#remaining").inner_text().startswith("1/")
        on_map()
        choose("life")
        stop = at(0)
        loc("#set-out").tap()
        wait(p, "walk")
        assert loc("#destination").inner_text() == door(stop)
        on_map()
        choose("grounds")
        stop = at(2)
        loc("#set-out").tap()
        wait(p, "walk")
        assert loc("#destination").text_content() == door(stop)
        loc("#stroll").tap()
        loc("#stroll[aria-pressed=true]").wait_for()
        p.wait_for_timeout(1400)
        loc("#stroll").tap()
        loc("#stroll[aria-pressed=false]").wait_for()
        on_map()
        choose("sky")
        stop = at(-1)
        loc("#set-out").tap()
        wait(p, "air")
        p.wait_for_function("trace.world.flight.tour?.playing")
        assert p.evaluate("trace.world.flight.subject.index") == stop
        k.press("u")
        wait(p, "walk")
        a, b = p.evaluate(
            """id=>{const q=site.chapters.concat(site.places)[id]
           return [trace.p.toArray(),trace.ground.nearest(q[2],q[3]).toArray()]}""",
            stop,
        )
        assert dist(a, b) < 0.23, (a, b)
        k.press("g")
        wait(p, "ride")
        assert abs(original - p.evaluate("trace.t")) < 0.06
        assert not errors, errors
        print(
            folder,
            "map layouts, search, 4 origins, walk, enter, fly, return OK",
            flush=True,
        )
    except Exception:
        print(folder, errors, loc("#atlas").inner_text()[-310:], flush=True)
        snap("failed")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--campus", choices=TOURS)
    parser.add_argument("--photos", type=Path)
    opts = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        for folder in [opts.campus] if opts.campus else TOURS:
            run(b, folder, opts.photos)
        b.close()
