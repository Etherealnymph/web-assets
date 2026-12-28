"""Offline weather integration test with persistence and indoor/exterior views."""

from pathlib import Path
from journey import open_scene, ARGS, FOLDERS, sync_playwright
import sys, argparse


def check(browser, folder, w, h, out):
    ctx, p, errors = open_scene(browser, folder, w, h, w < 900, "?mode=ride&t=8")
    p.set_default_timeout(8000)
    l = p.locator
    key = p.keyboard.press
    tag = p.evaluate("site.key") + str(w)

    def wait(i):
        p.wait_for_function(
            "trace.world.weather.index===" + str(i) + "&&trace.world.weather.phase===1"
        )
        assert p.evaluate("trace.world.gl.getContext().getError()===0")

    def save(i):
        p.wait_for_timeout(135)
        if out:
            p.screenshot(path=str(out / (tag + "wx" + str(i) + ".jpg")), quality=91)

    p.wait_for_timeout(280)
    start = p.evaluate("trace.q.toArray()")
    l("#weather").click()
    save("panel")
    for i in range(1, 7):
        if i != 1:
            l("#weather").click()
        l(f'[data-sky="{i}"]').click()
        wait(i)
        if i in [3, 4]:
            assert p.evaluate("!!trace.world.weather.particles")
        save(i)
        assert p.evaluate("trace.t") == 8
        assert start == p.evaluate("trace.q.toArray()")
    print(
        tag,
        "weather, pauses and particles OK, light sources",
        p.evaluate("trace.world.halo.geometry.attributes.position.count"),
        flush=True,
    )
    p.reload()
    p.wait_for_selector("[data-mode=ride]")
    wait(6)
    p.wait_for_timeout(220)
    key("Shift+g")
    p.wait_for_selector("[data-mode=walk]")
    save("walk")
    key("u")
    p.wait_for_selector("[data-mode=air]")
    key("y")
    wait(0)
    key("u")
    l("#map").click()
    hit = p.locator("#chapter-list button:has(.indoor-tag)").first
    hit.click()
    l("#visits button").first.click()
    p.wait_for_selector("[data-mode=inside]")
    key("e")
    key("k")
    l("#options").click()
    l("[data-pref=weather]").select_option("6")
    key("Escape")
    wait(6)
    save("room")
    key("k")
    save("lights")
    assert not errors, errors[:4]
    ctx.close()


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--out", type=Path)
    a.add_argument("scenes", nargs="*")
    o = a.parse_args()
    if o.out:
        o.out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        for name in o.scenes or FOLDERS:
            check(b, name, 1250, 714, o.out)
        if not o.scenes:
            check(b, FOLDERS[1], 320, 568, o.out)
            check(b, FOLDERS[0], 780, 360, o.out)
        b.close()
