"""Take the stairs in the Yuquan stacks and visit the periodicals room.
All movement uses on-screen controls or the keyboard. Run offline.
"""

import argparse
from pathlib import Path
from math import dist
from journey import ARGS, open_scene, sync_playwright
from interiors import OBSERVER, REACH, hold_until, wait, touch_model
from forecourts import photo
from rare import flip


def tour(browser, photos):
    ctx, p, errors = open_scene(
        browser, "zju-yuquan", 1140, 693, True, "?mode=walk&stop=4&season=spring&time=day"
    )
    p.evaluate(OBSERVER)
    k, l = p.keyboard, p.locator

    def snap(name, ms=410):
        p.wait_for_timeout(ms)
        print(
            name,
            p.evaluate(
                "[trace.mode,trace.hall?.layout,trace.hall?.pos?.toArray(),trace.hall?.readers?.length]"
            ),
            flush=True,
        )
        photo(p, photos, name)

    def go(key, cond):
        hold_until(p, key, "trace.hall.pos." + cond, timeout=12000)

    def cover(index):
        point = p.evaluate(
            "i=>trace.hall.scene.children.find(o=>o.userData.issue===i).position.toArray()",
            index,
        )
        touch_model(p, point)
        p.wait_for_function(
            "i=>trace.hall.reading && trace.hall.page===i", arg=index, timeout=3200
        )
        assert p.evaluate("trace.hall.sameFloor([0,0,0,trace.hall.pos.y-1.548])")
        flip(p)
        snap("cover" + str(index))
        l("#seat").tap()
        p.wait_for_function("!trace.hall.seated")
        p.wait_for_timeout(600)

    try:
        wait(p, "walk")
        snap("forecourt", 1400)
        hold_until(p, "w", "trace.mode==='inside'", timeout=21500)
        wait(p, "inside")
        snap("entrance", 3550)
        assert p.evaluate("trace.hall.layout==='yuquanStacks'")
        assert not (miss := p.evaluate(REACH)), miss
        go("d", "x>4.849")
        snap("lower")
        cover(31)
        go("a", "x<0.041")
        go("w", "z<6.532")
        go("a", "x< -5.404")
        snap("stairs")
        go("w", "z<2.232")
        snap("mid")
        assert 3.091 < p.evaluate("trace.hall.pos.y") < 3.924
        go("w", "z< -4.097")
        assert p.evaluate(
            "trace.hall.pos.y>5.48 && trace.hall.field===trace.hall.levels.upper"
        )
        snap("upper")
        go("d", "x>-.07")
        go("w", "z< -4.483")
        snap("display")
        cover(26)
        # Aisle runs between the inner shelves and the two study tables.
        go("d", "x>2.439")
        go("w", "z< -11.045")
        go("a", "x<.037")
        snap("lawn")
        for w, h in [(320, 568), (568, 320), (1140, 693)]:
            p.set_viewport_size(dict(width=w, height=h))
            l("#seat").tap()
            flip(p)
            assert p.evaluate("trace.hall.pos.y>5.3 && trace.hall.pos.z< -12")
            snap("book" + str(w))
            l("#seat").tap()
        k.press("k")
        snap("lights")
        k.press("k")
        go("d", "x>2.417")
        go("s", "z> -4.275")
        go("a", "x< -5.381")
        go("s", "z>6.29")
        assert p.evaluate(
            "trace.hall.pos.y<1.62 && trace.hall.field===trace.hall.levels.lower"
        )
        go("d", "x>-.071")
        go("w", "z<2.195")
        snap("service")
        touch_model(p, [-0.298, 3.137, -5.38])
        p.wait_for_function("trace.hall.title==='报刊阅览室'", timeout=4000)
        snap("periodicals")
        k.press("v")
        p.wait_for_function("trace.hall.layout==='yuquanStacks'")
        hold_until(p, "s", "trace.mode==='walk'")
        wait(p, "walk")
        before = p.evaluate("trace.p.toArray()")
        k.press("u")
        wait(p, "air")
        k.press("u")
        wait(p, "walk")
        assert dist(before, p.evaluate("trace.p.toArray()")) < 0.09
        assert not errors, errors[:3]
        print(
            "200 entrance, both stacks and stair directions, 2 display shelves, window desk, 501, drone and return OK",
            flush=True,
        )
    except Exception:
        snap("failed")
        print(str(errors)[:240], flush=True)
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--photos", type=Path)
    opts = cli.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        tour(b, opts.photos)
        b.close()
