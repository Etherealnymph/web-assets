"""Travel a whole six-campus line in Chromium. No clock or pose overrides.
Pass --full to ride every track from start to finish instead of using the
on-screen progress bar to test only the final part of each segment.
"""

import argparse
import time
from journey import open_scene, sync_playwright, ARGS

ORDER = [
    "uestc-campus",
    "uestc-shahe",
    "hust-coaster",
    "zju-zijingang",
    "zju-yuquan",
    "zhuhai-no1",
]


def travel(browser, full, speed, phone):
    ctx, p, errors = open_scene(
        browser,
        ORDER[0],
        *((390, 844, True) if phone else (1056, 646, False)),
        search="?time=dawn&season=spring"
    )
    ui = p.locator
    ui("#intro-line").click()
    ui("[data-line=all]").click()
    assert ui(".station-grid [aria-pressed=true]").count() == 6
    ui("#save-line").click()
    ui("#board").click()
    ui("#rate").click()
    ui("#speed").fill(str(speed))
    ui("#dismiss-drive").click()
    p.keyboard.press("Space")
    first = time.monotonic()
    for k, folder in enumerate(ORDER):
        print(
            time.strftime("%H:%M:%S"), folder, "boarded", p.evaluate("trace.t"), flush=True
        )
        assert p.evaluate("site.id") == folder
        assert p.evaluate("[trace.world.weather.daypart,trace.world.weather.season]") == [
            0,
            0,
        ]
        assert p.evaluate("document.querySelector('#speed').value") == str(speed)
        duration = p.evaluate("site.duration")
        if not full:
            ui("#time").fill(str(round(duration - 3.5, 2)))
        p.evaluate("trace.measure=true")
        p.wait_for_selector(
            "[data-transfer=leaving]",
            timeout=int(1350 * duration * 100 / speed + 60000) if full else 22000,
        )
        report = p.evaluate("""()=>{
          const f=trace.steps.sort((a,b)=>a-b), n=f.length
          return {frames:n,stops:trace.chapter.size,total:site.chapters.length,back:trace.backwards,turns:trace.turns,
             lean:trace.lean, fps:Math.round(1000*n/(trace.last.now-trace.first)),p95:Math.round(f[Math.floor(.95*n)]),gl:trace.world.gl.getContext().getError()}
        }""")
        print(time.strftime("%H:%M:%S"), folder, report, flush=True)
        assert (
            report["gl"] == 0
            and report["back"] <= 1
            and report["turns"] == 0
            and report["lean"] < 0.0001
        )
        if full:
            assert report["total"] == report["stops"]
        dest = ORDER[(k + 1) % len(ORDER)]
        p.wait_for_function(
            "id=>window.site?.id===id && window.trace?.mode==='ride' && trace.t>0 && !document.querySelector('[data-transfer]')",
            arg=dest,
            timeout=40000,
        )
        assert not errors, errors[:3]
    print(
        "Returned to",
        p.evaluate("site.id"),
        "after",
        round(time.monotonic() - first, 2),
        "seconds",
        flush=True,
    )
    p.keyboard.press("c")
    ui("[data-line=local]").click()
    ui("#save-line").click()
    assert p.evaluate("!CampusLine.enabled() && TourUI.state.repeat===1")
    ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--full", action="store_true")
    parser.add_argument("--phone", action="store_true")
    parser.add_argument("--speed", type=int, choices=[100, 150, 200], default=100)
    args = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        travel(b, args.full, args.speed, args.phone)
        b.close()
