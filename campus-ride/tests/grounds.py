"""Walk the featured outdoor circuits with keyboard, touch and drone returns.

Use --camera only to regenerate small previews from the game's P key.
No time or movement overrides. The test observes the current camera,
the on-screen odometer and the stop printed on the directions panel.
"""

import argparse
from math import dist
from pathlib import Path
from interiors import SCENES, OBSERVER, wait, hold_until
from forecourts import photo
from journey import ARGS, open_scene, sync_playwright

ITS = {
    "uestc-shahe": [48, 47, 49, 46, 29],
    "zju-zijingang": [117, 51, 118, 119],
    "zju-yuquan": [8, 29, 75, 37, 69],
}


LIFE = {
    "uestc-shahe": [10, 26, 45, 27, 30],
    "zju-zijingang": [16, 84, 72, 81, 90],
    "zju-yuquan": [35, 50, 15, 33, 70, 34],
}

COURTS = {
    "uestc-shahe": [51, 50, 13, 52, 53, 12],
    "zju-zijingang": [120, 121, 122, 123],
    "zju-yuquan": [12, 26, 31, 32, 36],
}


def outing(browser, folder, photos=None, camera=None, trail="grounds"):
    stops = {"grounds": ITS, "courts": COURTS, "life": LIFE}[trail][folder]
    ctx, p, err = open_scene(
        browser,
        folder,
        960,
        540,
        True,
        f"?mode=walk&stop={stops[0]}&trail={trail}&time=day&season=summer",
    )
    p.evaluate(OBSERVER)
    loc, k = p.locator, p.keyboard

    def pose():
        return p.evaluate("trace.p.toArray()")

    def shot(key):
        if not camera:
            return
        camera.mkdir(exist_ok=True, parents=True)
        with p.expect_download(timeout=45000) as fresh:
            k.press("p")
        fresh.value.save_as(camera / f"{folder}-{key}.jpg")
        fresh.value.delete()

    def fly(n):
        pos = pose()
        k.press("u")
        wait(p, "air")
        hold_until(p, "e", f"trace.p.y>{pos[1]+17}", timeout=22000)
        p.wait_for_timeout(900)
        shot(str(n) + "-drone")
        photo(p, photos, f"{folder}-{n}-air")
        k.press("u")
        wait(p, "walk")
        assert dist(pos, pose()) < 0.21, (pos, pose())

    try:
        wait(p, "walk")
        place = p.evaluate("site.chapters.concat(site.places)")
        route = p.evaluate("t=>CampusBuildings.walkStops(site,t)", trail)
        assert [point["id"] for point in route] == stops
        if trail == "grounds" or folder != "zju-zijingang":
            assert any(point.get("room") for point in route)
        start = pose()
        loc("#jog").tap()
        for i, stop in enumerate(stops):
            p.wait_for_timeout(1575)
            name = route[i]["name"]
            here = pose()
            assert loc("#destination").text_content() == name, (
                name,
                loc("#destination").text_content(),
            )
            assert loc("#remaining").inner_text().startswith(f"{i+1}/{len(stops)}")
            assert loc("#stroll").inner_text() == (
                "回起点" if i + 1 == len(stops) else "下一站"
            )
            assert dist((here[0], here[2]), place[stop][2:4]) < 3.8, (here, stop)
            print(folder, stop, name, here, loc("#stat").inner_text(), flush=True)
            if stop in [48, 47, 46, 117, 51, 75, 8]:
                shot(stop)
            if i < 2:
                p.set_viewport_size(
                    dict(width=390, height=844) if i == 0 else dict(width=844, height=390)
                )
                for tag in ["#turn", "#stroll", "#cancel"]:
                    assert loc(tag).evaluate("""el=>{
                    const r=el.getBoundingClientRect()
                    return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&
                         el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
                    }"""), (tag, stop)
                photo(p, photos, f"{folder}-{stop}-touch")
                p.set_viewport_size(dict(width=960, height=540))
                p.wait_for_timeout(507)
            photo(p, photos, f"{folder}-{stop}")
            if trail == "life" and i == 0:
                # Walk to a table by the main aisle. Leave from here instead
                # of putting the camera back on the road before navigation.
                hold_until(p, "w", "!document.getElementById('seat').hidden", 40000)
                p.wait_for_timeout(210)
                photo(p, photos, folder + "-table")
                k.press("e")
                p.wait_for_function("TourUI.main.hasAttribute('data-reading')")
                k.press("l")
                k.press("e")
                p.wait_for_function("!TourUI.main.hasAttribute('data-reading')")
                assert loc("#destination").inner_text() == name
            if stop in (47, 117, 75, 52, 123, 31) or (trail == "life" and i == 1):
                fly(stop)
            if stop == 46:
                hold_until(p, "w", "trace.p.x> -197", timeout=14000)
                loc("#seat").tap()
                p.wait_for_selector("[data-reading]")
                assert not loc("#directions").is_visible()
                k.press("l")
                k.press("e")
                p.wait_for_selector("[data-reading]", state="detached")
                loc("#directions").wait_for()
            if folder == "uestc-shahe" and stop == 53:
                loc("#enter").tap()
                wait(p, "inside")
                assert p.evaluate("trace.hall.place[0]===53")
                k.press("i")
                wait(p, "walk")
            if route[i].get("room"):
                assert name in loc("#enter").inner_text(), (name, pose())
                if i % 2:
                    loc("#enter").tap()
                else:
                    k.press("i")
                wait(p, "inside")
                assert loc("#landmark").text_content() == name
                if folder == "zju-yuquan" and stop == 12:
                    k.press("v")
                    p.wait_for_function("trace.hall.layout==='yuquan119'")
                if trail == "life" and p.evaluate("trace.hall.lofts.length"):
                    k.press("x")
                    p.wait_for_function("trace.hall.onBunk")
                    photo(p, photos, folder + f"-bed{stop}")
                    k.press("x")
                    p.wait_for_function("!trace.hall.seated")
                if stop == 51:
                    k.press("v")
                    p.wait_for_function("trace.hall.layout==='zjuBookshop'")
                loc("#seat").tap()
                p.wait_for_function("!!trace.hall.seated")
                k.press("e")
                k.press("i")
                wait(p, "walk")
                assert dist(here, pose()) < 0.15
            assert not err, err
            assert loc("#stroll").is_enabled() and loc("#directions").is_visible()
            if i % 2:
                k.press("v")
            else:
                loc("#stroll").tap()
            loc("#stroll[aria-pressed=true]").wait_for(timeout=28000)
            if i == 0:
                p.wait_for_timeout(740)
                k.press("v")
                loc("#stroll[aria-pressed=false]").wait_for()
                k.press("v")
                loc("#stroll[aria-pressed=true]").wait_for()
            if i + 1 < len(stops):
                p.wait_for_function(
                    "['下一站','回起点'].includes(document.getElementById('stroll').innerText)",
                    timeout=290000,
                )
            else:
                loc("#directions").wait_for(state="hidden", timeout=290000)
                assert dist(start, pose()) < 3.5, (start, pose())
        print(folder, "closed walk", loc("#stat").inner_text(), pose(), flush=True)
        assert not err, err
    except Exception:
        print(folder, pose(), loc("#directions").inner_text(), err[:3], flush=True)
        photo(p, photos, folder + "-failed")
        raise
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--campus", choices=SCENES)
    parser.add_argument("--photos", type=Path)
    parser.add_argument("--camera", type=Path)
    parser.add_argument("--trail", choices=("grounds", "courts", "life"), default="grounds")
    opt = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        for scene in [opt.campus] if opt.campus else SCENES:
            outing(b, scene, opt.photos, opt.camera, opt.trail)
        b.close()
