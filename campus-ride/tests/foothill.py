"""Ride to Yuquan's western pitches, walk the boundary and climb the tea trail.

No GPS writes. The observer records the real walking camera and samples
its separation from the same elevation surface the drone sees.
"""

import argparse
from math import dist
from pathlib import Path
from journey import ARGS, open_scene, sync_playwright
from forecourts import photo
from interiors import hold_until

MONITOR = """()=>{
 const survey=trace.climb={clearance:1e4,highest:0,metres:0,frames:0,step:0}
 let last=null
 const sample=()=>{
   if(trace.mode==='walk'){
     const pt=trace.p, y=trace.world.groundReliefAt(pt.x,pt.z)
     survey.clearance=Math.min(survey.clearance,pt.y-y)
     survey.highest=Math.max(survey.highest,pt.y)
     survey.frames++
     if(last) {
       survey.step=Math.max(survey.step,Math.abs(last.y-pt.y))
       survey.metres+=last.distanceTo(pt)
     }
     last=pt.clone()
   } else last=null
   requestAnimationFrame(sample)
 }
 sample()
}"""


def climb(browser, output):
    ctx, p, errors = open_scene(
        browser,
        "zju-yuquan",
        1120,
        668,
        True,
        "?mode=ride&t=67.9&play=1&season=spring&time=day",
    )
    key = p.keyboard

    def snap(s):
        p.wait_for_timeout(340)
        photo(p, output, s)

    def guide(stop):
        key.press("m")
        p.locator("#atlas[open]").wait_for()
        p.locator(f"[data-chapter='{stop}']").tap()
        p.locator("#route").tap()
        p.locator("#stroll:enabled").wait_for()
        print(
            "walk to",
            p.locator("#destination").inner_text(),
            p.locator("#remaining").inner_text(),
            flush=True,
        )
        key.press("v")
        p.locator("#stroll[aria-pressed=true]").wait_for()
        # Opening and closing the map releases held keys.
        key.up("Shift")
        key.down("Shift")

    def arrived(stop):
        p.wait_for_function(
            """n=>{
            const t=[...site.chapters,...site.places][n]
            return trace.mode==='walk' && document.querySelector('#directions').hidden &&
             Math.hypot(trace.p.x-t[2],trace.p.z-t[3])<3.21
        }""",
            arg=stop,
            timeout=165000,
        )

    def pos():
        return p.evaluate("trace.p.toArray()")

    def drone(name, height):
        start = pos()
        key.press("u")
        p.wait_for_function("trace.mode==='air'")
        hold_until(p, "e", f"trace.p.y>{height}", timeout=23400)
        snap(name)
        key.press("u")
        p.wait_for_function("trace.mode==='walk'")
        p.wait_for_timeout(590)
        assert dist(start, pos()) < 0.43, (start, pos())

    try:
        p.wait_for_function("trace.mode==='ride'&&trace.t>68.18")
        key.press("g")
        p.wait_for_function("trace.mode==='walk'", timeout=42000)
        # Once off the train the animation clock advances separately.
        assert p.locator("#landmark").inner_text() == "西区球场"
        assert (
            abs(
                p.evaluate(
                    "Number(document.getElementById('time').value)-site.chapters[8][1]"
                )
            )
            < 0.061
        )
        assert dist([pos()[0], pos()[2]], [-228, 398]) < 0.3
        p.evaluate(MONITOR)
        snap("pitches")
        key.down("Shift")
        hold_until(p, "w", "(trace.p.x+236.7)*.93269+(trace.p.z-373.4)*.36068 < -15.3")
        snap("fence")
        hold_until(p, "d", "(trace.p.z-373.4)*.93269-(trace.p.x+236.7)*.36068 < -16.2")
        snap("touchline")
        assert p.evaluate("trace.climb.metres>64")
        drone("pitch-air", 98)
        guide(29)
        arrived(29)
        snap("west-gate")
        guide(75)
        p.wait_for_function("trace.p.x< -460", timeout=134000)
        snap("uphill")
        p.wait_for_function("trace.p.y>15", timeout=58000)
        snap("rising")
        p.wait_for_function("trace.p.x< -557", timeout=60000)
        snap("upper")
        arrived(75)
        key.up("Shift")
        p.wait_for_timeout(3210)
        snap("lookout")
        data = p.evaluate("trace.climb")
        print("climb", data, flush=True)
        assert (
            data["clearance"] > 1.48 and data["highest"] > 31 and data["metres"] > 498
        ), data
        assert data["step"] < 0.26, data
        assert dist([pos()[0], pos()[2]], [-565.17, 340]) < 0.17, pos()
        # Walk up to the timber railing. A second input can't move us
        # through it or send us down to the lower hillside.
        key.down("w")
        p.wait_for_timeout(770)
        key.up("w")
        assert -565.2 < pos()[0] < -564.34 and pos()[1] > 31, pos()
        snap("railing")
        drone("lookout-air", 101)
        key.down("Shift")
        guide(29)
        p.wait_for_function("trace.p.x> -537", timeout=55000)
        snap("downhill")
        arrived(29)
        key.up("Shift")
        print("round trip", p.evaluate("trace.climb"), flush=True)
        assert p.evaluate(
            "trace.climb.clearance>1.48 && trace.climb.metres>975 && trace.climb.step<.26"
        )
        key.press("g")
        p.wait_for_function("trace.mode==='ride'")
        assert not errors, errors
    except Exception:
        print(
            errors[:2],
            p.evaluate("[trace.mode,trace.t,trace.p.toArray(),trace.climb]"),
            flush=True,
        )
        snap("failure")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--photos", type=Path)
    args = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        climb(b, args.photos)
        b.close()
