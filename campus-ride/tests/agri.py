"""Walk the stair, stacks, upper window bay and terrace at Zijingang.
Only keyboard or touch events move the visitor. A second path tests V.
"""

from pathlib import Path
import argparse
from journey import ARGS, open_scene, sync_playwright
from interiors import OBSERVER, REACH, hold_until, wait
from forecourts import photo, on_foot
from rare import flip


def check(browser, photos):
    ctx, p, errors = open_scene(
        browser,
        "zju-zijingang",
        1088,
        669,
        True,
        "?mode=walk&stop=50&time=day&season=summer",
    )
    p.evaluate(OBSERVER)
    k, l = p.keyboard, p.locator

    def watch():
        return p.evaluate(
            "()=>[trace.mode,trace.hall?.layout,trace.hall?.pos?.toArray(),trace.hall?.switchTo,trace.hall?.readers?.length]"
        )

    def snap(name, t=418):
        p.wait_for_timeout(t)
        print(name, watch(), flush=True)
        photo(p, photos, name)

    def go(button, condition):
        hold_until(p, button, "trace.hall.pos." + condition, timeout=16500)

    try:
        wait(p, "walk")
        snap("front", 1482)
        hold_until(p, "w", "trace.mode==='inside'")
        wait(p, "inside")
        snap("atrium", 3684)
        assert p.evaluate("trace.hall.layout==='agriAtrium'")
        assert not p.evaluate(REACH), p.evaluate(REACH)
        assert l("#hall-floor").inner_text() == "去阅览室"
        k.press("e")
        flip(p)
        k.press("e")
        go("d", "x>6.382")
        snap("base")
        go("w", "z<2.702")
        snap("climbing")
        go("w", "z< -7.48")
        snap("landing")
        assert p.evaluate(
            "trace.hall.pos.y>5.9&&trace.hall.field===trace.hall.levels.upper"
        )
        assert l("#hall-floor").inner_text() == "回中庭"
        go("d", "x>10.12")
        go("w", "z< -14.62")
        snap("window")
        go("a", "x< -10.56")
        go("w", "z< -22.14")
        snap("deck")
        for i in range(4):
            k.press("j")
            snap("terrace" + str(i), 1488)
        k.down("w")
        p.wait_for_timeout(1265)
        k.up("w")
        assert p.evaluate("trace.hall.pos.z< -22.4 && trace.hall.pos.z> -23.82")
        k.press("e")
        flip(p)
        snap("sky-book")
        k.press("e")
        go("s", "z> -14.885")
        go("d", "x>10.118")
        go("s", "z> -7.756")
        go("a", "x<6.55")
        go("s", "z>9.12")
        snap("down")
        assert p.evaluate(
            "trace.hall.pos.y<1.62&&trace.hall.field===trace.hall.levels.lower"
        )
        go("a", "x<.18")
        k.press("v")
        snap("tables", 1666)
        assert l("#hall-floor").inner_text() == "回中庭"
        for w, h in [(320, 568), (568, 320), (1088, 669)]:
            p.set_viewport_size(dict(width=w, height=h))
            snap("desk" + str(w))
            l("#seat").tap()
            flip(p)
            snap("spread" + str(w))
            l("#seat").tap()
            l("#hall-floor").tap()
            assert l("#hall-floor").inner_text() == "去阅览室"
            l("#hall-floor").tap()
            assert l("#hall-floor").inner_text() == "回中庭"
        go("w", "x< -10.576")
        k.press("v")
        hold_until(p, "s", "trace.mode==='walk'")
        wait(p, "walk")
        on_foot(p, 50)
        k.press("u")
        wait(p, "air")
        hold_until(p, "e", "trace.p.y>71")
        snap("south", 1280)
        hold_until(p, "w", "trace.p.z<729")
        k.press("t")
        snap("roof", 1753)
        k.press("u")
        wait(p, "walk")
        assert not errors, errors
        print(
            "Atrium, stair up and down, open stacks, terrace rail, both floors, page taps, three layouts, exit and roof OK"
        )
    except Exception:
        print(watch(), errors[:4], flush=True)
        photo(p, photos, "failed")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--photos", type=Path)
    opts = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        check(b, opts.photos)
        b.close()
