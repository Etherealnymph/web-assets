"""Walk the optional building circuits, with real keys, taps and route finding."""

import argparse
from math import dist
from pathlib import Path

from interiors import OBSERVER, SCENES, wait
from journey import ARGS, sync_playwright, open_scene

FIRST = (20, 95, 2)


def circuit(browser, folder, output=None):
    first = FIRST[SCENES.index(folder)]
    ctx, page, errors = open_scene(
        browser, folder, 390, 844, True, f"?mode=walk&stop={first}&trail=rooms"
    )

    def snap(name):
        if output:
            output.mkdir(exist_ok=True, parents=True)
            page.screenshot(path=str(output / (folder + "-" + name + ".jpg")), quality=86)

    def pose():
        return page.evaluate("trace.p.toArray()")

    try:
        page.evaluate(OBSERVER)
        wait(page, "walk")
        loc, key = page.locator, page.keyboard.press
        stops = page.evaluate("CampusBuildings.walkStops(site).map(t=>t.room)")
        assert stops[0][0] == first
        assert {r[5] for r in stops} == {"classroom", "library", "dorm"}
        start = pose()
        loc("#jog").tap()
        for i, room in enumerate(stops):
            label = room[1]
            assert loc("#destination").text_content() == label
            assert loc("#remaining").inner_text().startswith(f"{i+1}/{len(stops)}")
            assert label in loc("#enter").inner_text(), (room, pose())
            assert loc("#stroll").inner_text() == (
                "回起点" if i == len(stops) - 1 else "下一站"
            )
            assert loc("#stroll").is_enabled()
            assert not errors, errors
            if i == 0:
                for width, height in [
                    (320, 568),
                    (844, 390),
                    (1050, 658),
                    (1366, 768),
                    (390, 844),
                ]:
                    page.set_viewport_size({"width": width, "height": height})
                    snap(str(width))
                    for tag in ["#stroll", "#turn", "#cancel", "#enter"]:
                        a = loc(tag).bounding_box()
                        assert a and a["x"] >= 0 and a["x"] + a["width"] <= width + 1, (
                            tag,
                            a,
                        )
                        assert loc(tag).evaluate("""el=>{
                          const r=el.getBoundingClientRect()
                          return el.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5))
                        }"""), (tag, width, a)
            else:
                page.set_viewport_size(
                    {"width": 844, "height": 390}
                    if i % 2 == 1
                    else {"width": 390, "height": 844}
                )
            before = pose()
            snap("door" + str(i))
            if i % 2:
                key("i")
            else:
                loc("#enter").tap()
            wait(page, "inside")
            assert loc("#landmark").text_content() == label
            assert not loc("#directions").is_visible()
            if room[5] == "library":
                key("v")
                page.wait_for_function("!!trace.hall.annex")
            key("i")
            wait(page, "walk")
            assert dist(before, pose()) < 0.08
            assert label == loc("#destination").text_content()
            assert loc("#stroll").is_enabled()
            if i == 0:
                key("u")
                wait(page, "air")
                key("u")
                wait(page, "walk")
                assert dist(before, pose()) < 0.08
                assert loc("#stroll").inner_text() == "下一站"
            print(
                folder,
                i + 1,
                label,
                loc("#stat").inner_text(),
                "door, interior and exit OK",
                flush=True,
            )
            if i % 2:
                key("v")
            else:
                loc("#stroll").tap()
            loc("#stroll[aria-pressed=true]").wait_for()
            if i == 0:
                page.wait_for_timeout(470)
                page.keyboard.down("d")
                page.wait_for_timeout(224)
                page.keyboard.up("d")
                loc("#stroll[aria-pressed=false]").wait_for()
                key("v")
                loc("#stroll[aria-pressed=true]").wait_for()
                snap("follow")
            if i + 1 < len(stops):
                page.wait_for_function(
                    "['下一站','回起点'].includes(document.getElementById('stroll').innerText)",
                    timeout=220000,
                )
                assert dist(before, pose()) > 10
            else:
                loc("#directions").wait_for(state="hidden", timeout=230000)
                assert dist(start, pose()) < 3.5, (start, pose())
        print(folder, "loop complete", loc("#stat").inner_text(), flush=True)
        assert not errors, errors
    except Exception:
        print(folder, pose(), page.locator("#directions").inner_text(), errors, flush=True)
        snap("error")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--campus", choices=SCENES)
    parser.add_argument("--output", type=Path)
    opt = parser.parse_args()
    with sync_playwright() as tool:
        b = tool.chromium.launch(channel="chromium", args=ARGS)
        for scene in [opt.campus] if opt.campus else SCENES:
            circuit(b, scene, opt.output)
        b.close()
