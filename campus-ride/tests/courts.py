"""Get off a moving train at Shahe. Walk between the three blue courts.

The probe reads the camera in the axes of the nearest table or court. Only
the on-screen directions, keys, joystick and drone actually move the player.
"""

import argparse
from math import dist
from pathlib import Path

from journey import ARGS, open_scene, sync_playwright
from forecourts import photo
from interiors import hold_until


def check(browser, dest):
    ctx, p, err = open_scene(
        browser,
        "uestc-shahe",
        1060,
        638,
        True,
        "?mode=ride&t=70.55&play=1&time=day&season=summer",
    )
    key = p.keyboard

    def xyz():
        return p.evaluate("trace.p.toArray()")

    def snap(name):
        p.wait_for_timeout(413)
        print(name, xyz(), flush=True)
        photo(p, dest, name)

    def guide(stop):
        key.press("m")
        p.locator("#atlas[open]").wait_for()
        p.locator(f"[data-chapter='{stop}']").tap()
        p.locator("#route").tap()
        p.locator("#stroll:enabled").wait_for()
        print(p.locator("#remaining").inner_text(), flush=True)
        key.press("v")
        key.down("Shift")
        try:
            p.wait_for_function(
                """n=>{
             const t=site.chapters.concat(site.places)[n]
             return document.getElementById('directions').hidden &&
                 trace.mode==='walk' && Math.hypot(t[2]-trace.p.x,t[3]-trace.p.z)<(n>=47?.2:3)
            }""",
                arg=stop,
                timeout=105000,
            )
        finally:
            key.up("Shift")
        p.wait_for_timeout(2102)

    def fly(name):
        start = xyz()
        key.press("u")
        p.wait_for_function("trace.mode==='air'")
        hold_until(p, "e", "trace.p.y>49", timeout=19000)
        key.press("t")
        p.wait_for_timeout(1306)
        snap(name)
        key.press("u")
        p.wait_for_function("trace.mode==='walk'")
        assert dist(start, xyz()) < 0.38

    try:
        p.wait_for_function("trace.mode==='ride' && trace.t>70.73")
        key.press("g")
        p.wait_for_function("trace.mode==='walk'", timeout=35000)
        assert p.locator("#landmark").inner_text() == "网球场"
        snap("stand")
        guide(48)
        snap("tennis")
        key.down("w")
        try:
            p.wait_for_function(
                """()=>{
                const {x,z}=trace.p
                return (x+217.698)*.6545+(z+197.851)*.7561<1
            }""",
                timeout=9300,
            )
            p.wait_for_timeout(338)
        finally:
            key.up("w")
        snap("net")
        x, _, z = xyz()
        assert 0.31 < (x + 217.698) * 0.6545 + (z + 197.851) * 0.7561 < 1.15
        fly("tennis-air")
        guide(47)
        snap("tables")
        left = xyz()
        key.down("w")
        # Front edge of the nearest table. Diagonal movement may slide
        # along the edge, so check in local coordinates as for the net.
        p.wait_for_function(
            """()=>{
            const {x,z}=trace.p
            return (x+106.13)*.94019-(z+111.73)*.3406 > -22.11
        }""",
            timeout=4800,
        )
        p.wait_for_timeout(185)
        key.up("w")
        snap("edge")
        x, _, z = xyz()
        assert -22.28 < (x + 106.13) * 0.94019 - (z + 111.73) * 0.3406 < -21.23, (
            left,
            xyz(),
        )
        guide(49)
        snap("basketball")
        fly("ball-air")
        guide(7)
        snap("back")
        key.press("g")
        p.wait_for_function("trace.mode==='ride'")
        assert not err, err
    except Exception:
        print(err[:3], p.evaluate("[trace.mode,trace.t,trace.p.toArray()]"), flush=True)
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
        check(b, args.photos)
        b.close()
