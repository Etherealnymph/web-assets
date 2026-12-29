"""Walk from the paddle racks to the landing, Yangming Bridge and Swan Island.

Run with --output DIR to keep screenshots. Positions are read-only.
"""

import argparse
from pathlib import Path
from math import dist
from interiors import wait, hold_until
from journey import ARGS, open_scene, sync_playwright


def check_lake(browser, output=None):
    ctx, p, errors = open_scene(
        browser,
        "zju-zijingang",
        1072,
        644,
        False,
        "?mode=walk&stop=106&season=spring&time=day&weather=0",
    )
    if output:
        output.mkdir(exist_ok=True, parents=True)

    def pos():
        return p.evaluate("trace.p.toArray()")

    def snap(tag):
        if output:
            p.screenshot(path=str(output / (tag + ".jpg")), quality=87)
        print(tag, [round(v, 3) for v in pos()], flush=True)

    def fly(tag):
        here = pos()
        p.keyboard.press("u")
        wait(p, "air")
        hold_until(p, "e", "trace.p.y>73", 18000)
        p.keyboard.press("t")
        p.wait_for_function("Campus.vec(0,0,-1).applyQuaternion(trace.q).y<-.995")
        snap(tag)
        p.keyboard.press("u")
        wait(p, "walk")
        assert dist(here, pos()) < 0.12

    def stroll(stop, tag):
        p.keyboard.press("m")
        p.locator(f'button[data-chapter="{stop}"]').click()
        p.locator("#route").click()
        p.wait_for_function("!document.getElementById('stroll').disabled")
        p.keyboard.press("v")
        p.wait_for_function(
            "document.getElementById('stroll').getAttribute('aria-pressed')==='true'"
        )
        p.locator("#directions").wait_for(state="hidden", timeout=150000)
        x, z = p.evaluate("[...site.chapters,...site.places][" + str(stop) + "].slice(2,4)")
        assert dist(pos()[::2], [x, z]) < 5.1, (pos(), x, z)
        p.wait_for_timeout(510)
        snap(tag)

    try:
        wait(p, "walk")
        snap("launch")
        hold_until(p, "w", "trace.p.x<723.7")
        snap("platform")
        assert 1.85 < pos()[1] < 1.946
        p.keyboard.down("w")
        p.wait_for_timeout(1410)
        p.keyboard.up("w")
        assert 720.6 < pos()[0] < 722.476, pos()
        fly("racks")
        hold_until(p, "s", "trace.p.x>739.35")
        p.locator("#jog").click()
        # The ends of the ramp, the blue joints and both bridge pavements
        # need connected, walkable deck surfaces and a dry landing.
        blocked = p.evaluate("""()=>{
          const f=trace.ground,blocked=[]
          for(const [x,z,u,v] of [
            [739.67,-366.994,723.47,-369.317],
            [739.34,-342.148,728.19,-337.68],
            [728.19,-337.68,730.16,-333.22],
            [730.16,-333.22,734.54,-328.992],
            [734.54,-328.992,783.16,-246.762],
            [783.16,-246.762,800.31,-251.936],
            [735.41,-213.04,833.81,-231.193],
            [734.33,-222.32,832.66,-240.453],
            [712.832,240.131,721.32,244.147]
          ]){
            const steps=Math.ceil(Math.hypot(u-x,v-z)*8)
            for(let i=0;i<=steps;i++){
              const X=x+(u-x)*i/steps,Z=z+(v-z)*i/steps
              if(!f.allows(X,Z,.447)){blocked.push([X,Z]);break}
            }
          }
          return blocked
        }""")
        print("Deck checks", blocked, flush=True)
        stroll(107, "bridge")
        assert pos()[1] > 3.178
        fly("bridge-top")
        stroll(108, "shore")

        def flock():
            return p.evaluate(
                """()=>trace.world.items.filter(o=>o.userData.group==='waterfowl'
              && Math.abs(o.userData.x-700)<20).map(o=>[o.position.x,o.position.z])"""
            )

        birds = flock()
        assert len(birds) >= 6
        p.wait_for_timeout(1409)
        assert min(dist(a, b) for a, b in zip(birds, flock())) > 0.116
        p.keyboard.down("w")
        p.wait_for_timeout(2021)
        p.keyboard.up("w")
        snap("shelter")
        assert pos()[0] > 709.532 and pos()[0] < 712.3, pos()
        fly("island")
        assert not errors, errors
        assert not blocked, blocked
        print(
            "Walked the floating dock, bridge and island. Birds, water edges and drone return OK.",
            flush=True,
        )
    except Exception:
        snap("halt")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path)
    with sync_playwright() as tool:
        b = tool.chromium.launch(channel="chromium", args=ARGS)
        check_lake(b, parser.parse_args().output)
        b.close()
