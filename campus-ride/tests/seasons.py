"""Drive the climate controls through all 16 season/time combinations."""

import argparse
from pathlib import Path
from journey import ARGS, FOLDERS, open_scene, sync_playwright


def inspect_scene(browser, folder, stop, dest, phone):
    w, h = (390, 844) if phone else (1040, 608)
    ctx, p, errors = open_scene(
        browser, folder, w, h, phone, "?mode=walk&stop=" + str(stop)
    )
    ui = p.locator
    p.wait_for_function("trace.mode==='walk'")
    key = p.keyboard.press
    origin = p.evaluate("trace.p.toArray()")

    def ready(t, s, i):
        p.wait_for_function(
            """([t,s,i])=>{
            let l=trace.world.weather
            return l.phase===1&&l.index===i&&l.season===s&&l.daypart===t
             && l.seasons.toArray()[s]===1 && l.dawn.value===+(t===0)
             && l.tint.x===+(t===2)&& l.tint.y===+(t===3)
        }""",
            arg=[t, s, i],
            timeout=9000,
        )
        assert p.evaluate("trace.world.gl.getContext().getError()===0")
        assert not errors, errors[:3]

    def click(sel):
        if phone:
            ui(sel).tap()
        else:
            ui(sel).click()

    def snap(name):
        if dest:
            p.screenshot(path=str(dest / (folder + "-" + name + ".jpg")), quality=89)

    snap("walk")
    click("#weather")
    snap("menu")
    assert ui(".climate-panel button").count() == 15
    for s in range(4):
        click(f'[data-season="{s}"]')
        for t in range(4):
            click(f'[data-daypart="{t}"]')
            ready(t, s, 0)
            assert ui(f'[data-season="{s}"]').get_attribute("aria-pressed") == "true"
            assert ui(f'[data-daypart="{t}"]').get_attribute("aria-pressed") == "true"
            assert p.evaluate("trace.p.toArray()") == origin
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            if t == 0:
                assert p.evaluate("trace.world.sun.x>0")
            if t == 2:
                assert p.evaluate("trace.world.sun.x<0")
            if dest:
                key("Escape")
                key("z")
                p.wait_for_timeout(180)
                snap(f"{s}-{t}")
                key("z")
                click("#weather")
    click('[data-sky="3"]')
    ready(3, 3, 3)
    snap("night-rain")
    key("j")
    ready(0, 3, 3)
    key("h")
    ready(0, 0, 3)
    key("y")
    ready(0, 0, 4)
    key("y")
    ready(2, 0, 5)
    key("j")
    ready(3, 0, 0)
    p.reload(wait_until="domcontentloaded")
    p.wait_for_selector("[data-ready=true][data-mode=walk]")
    ready(3, 0, 0)
    key("u")
    p.wait_for_selector("[data-mode=air]")
    key("h")
    ready(3, 1, 0)
    key("j")
    ready(0, 1, 0)
    snap("drone")
    if phone:
        for width, height in [(320, 568), (780, 360), (568, 320), (390, 844)]:
            p.set_viewport_size({"width": width, "height": height})
            click("#weather")
            snap(str(width))
            click('[data-season="3"]')
            click('[data-daypart="1"]')
            click('[data-sky="4"]')
            ready(1, 3, 4)
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors, errors[:5]
    print(
        folder,
        "16 combinations, rain, snow, time shortcuts, persistence, drone OK",
        flush=True,
    )
    ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folders", nargs="*")
    parser.add_argument("--out", type=Path)
    parser.add_argument("--phone", action="store_true")
    opt = parser.parse_args()
    if opt.out:
        opt.out.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        for folder in opt.folders or FOLDERS:
            inspect_scene(
                b, folder, [6, 3, 1, 12, 24, 3][FOLDERS.index(folder)], opt.out, opt.phone
            )
        b.close()
