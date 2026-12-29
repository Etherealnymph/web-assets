"""Check each indoor camera in the album, including its return to the street."""

import argparse
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from journey import ARGS, open_scene, sync_playwright
from interiors import OBSERVER, wait


def verify(browser, folder, query, dest):
    args = parse_qs(query)
    ctx, p, errors = open_scene(browser, folder, 1280, 720, True, "?" + query)
    name = args["room"][0]
    view = args.get("view", [""])[0]
    p.evaluate(OBSERVER)
    try:
        wait(p, "inside")
        p.wait_for_function("!!trace.hall")
        assert p.locator("#landmark").inner_text() == name
        x, y, z = p.evaluate("trace.hall.pos.toArray()")
        print(folder, name, view, (x, y, z), flush=True)
        if view == "bunk":
            assert p.evaluate(
                "trace.hall.onBunk && trace.hall.field.allows(trace.hall.seated.x, trace.hall.seated.z)"
            )
            assert y > 2.9 and p.locator("#seat").inner_text() == "下床"
        else:
            assert p.evaluate("trace.hall.field.allows(trace.hall.pos.x,trace.hall.pos.z)")
        if view == "upper":
            assert y > 5 and z < 0
        elif view == "cafe":
            assert x > 7 and 2 < z < 5
        elif view == "study":
            assert 4 < z < 6 and abs(x) < 0.01
        elif view == "board":
            assert z < 2 and p.evaluate("trace.hall.lessonView.projection")
        elif view == "desk":
            assert 4 < z < 5
        elif view == "balcony":
            assert z < -4.7
        p.wait_for_timeout(1242)
        if dest:
            dest.mkdir(exist_ok=True, parents=True)
            with p.expect_download(timeout=50000) as d:
                p.keyboard.press("p")
            image = d.value
            image.save_as(dest / (folder + "-" + (view or "entry") + ".jpg"))
            image.delete()
        if view == "bunk":
            p.locator("#seat").tap()
            p.wait_for_function("!trace.hall.seated && !trace.hall.onBunk")
            assert abs(p.evaluate("trace.hall.pos.z") - 4.3) < 0.05
        p.keyboard.press("i")
        wait(p, "walk")
        assert not errors, errors[:2]
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--views", type=Path)
    opts = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        page = b.new_page(offline=True)
        page.goto((Path(__file__).resolve().parent.parent / "visits.html").as_uri())
        links = page.locator(
            '#views a[data-view="宿舍样板间"],#views a[href*="view="]'
        ).evaluate_all("els=>els.map(a=>a.href)")
        page.close()
        shots = [urlsplit(u) for u in links]
        assert len(shots) == 13
        for shot in shots:
            verify(b, shot.path.split("/")[-2], shot.query, opts.views)
        # Pre-rename Shahe bookmarks still open at the optics lecture.
        ctx, p, errors = open_scene(
            b, "uestc-shahe", 718, 403, True, "?mode=inside&room=教学楼"
        )
        wait(p, "inside")
        assert p.locator("#landmark").inner_text() == "光电楼" and not errors, errors
        ctx.close()
        b.close()
