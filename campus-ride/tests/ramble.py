"""Full on-foot circuit using real clicks and frames. No time scaling or pose writes."""

import time, math, argparse
from pathlib import Path
from journey import ARGS, open_scene, sync_playwright

OPT = argparse.ArgumentParser(description=__doc__)
# fmt: off
ITINERARIES = {
    "uestc-shahe": [
        21, 2, 24, 3, 4, 37, 34, 5, 22, 6, 25, 7, 29, 8, 30, 9,
        26, 10, 11, 23, 14, 15, 41, 16, 40, 18, 17, 20, 19, 13, 12, 0,
        42, 1,
    ],
    "zju-zijingang": [
        2, 51, 3, 4, 5, 33, 6, 7, 103, 104, 8, 105, 9, 10, 11, 95, 97, 99, 98,
        96, 28, 12, 48, 13, 46, 14, 35, 34, 15, 16, 36, 17, 18, 19, 37,
        38, 39, 20, 21, 31, 22, 49, 101, 102, 100, 23, 43, 24, 25, 30, 26,
        50, 27, 0, 1,
    ],
    "zju-yuquan": [
        2, 25, 66, 26, 3, 31, 32, 4, 5, 27, 6, 7, 29, 69, 8, 68,
        9, 67, 10, 11, 12, 13, 28, 14, 33, 15, 16, 17, 35, 34, 18, 30,
        19, 20, 21, 22, 23, 24, 0, 1,
    ],
}
# fmt: on
OPT.add_argument(
    "folder", nargs="?", default="hust-coaster", choices=["hust-coaster", *ITINERARIES]
)
OPT.add_argument("--output", type=Path)
OPT.add_argument(
    "--stops",
    type=int,
    nargs="+",
    default=None,
)
HUST = [
    19,
    17,
    18,
    20,
    21,
    22,
    23,
    24,
    25,
    26,
    28,
    27,
    29,
    30,
    31,
    9,
    8,
    7,
    6,
    4,
    3,
    1,
]


def progress(p):
    return p.evaluate(
        """[trace.p.x,trace.p.y,trace.p.z,document.querySelector('#stat').textContent,document.querySelector('#landmark').textContent,document.querySelector('#remaining').textContent,TourUI.main.dataset.mode,measure.max,measure.distance]"""
    )


def record(p, i):
    if opt.output:
        p.screenshot(path=str(opt.output / (str(i) + ".jpg")), type="jpeg", quality=86)


def circuit(b):
    ctx, p, errors = open_scene(b, opt.folder, 1024, 650)
    p.locator("#board").click()
    p.keyboard.press("Space")
    p.wait_for_timeout(1250)
    p.keyboard.press("g")
    p.wait_for_selector("[data-mode=walk]", timeout=35000)
    p.evaluate("""()=>{const a=window.measure={distance:0,max:0,n:0}
 const observe=()=>{
   const q=trace.p
   if(trace.mode==='walk'&&q){
    if(a.prev){const d=Math.hypot(q.x-a.prev.x,q.z-a.prev.z);a.distance+=d;a.max=Math.max(a.max,d);a.n++}
    a.prev=q.clone()
   }else a.prev=null
   requestAnimationFrame(observe)
 };observe()}""")
    record(p, "arrival")
    print("Alighted", opt.folder, progress(p), flush=True)
    p.keyboard.down("w")
    p.wait_for_timeout(2900)
    p.keyboard.up("w")
    p.keyboard.down("a")
    p.wait_for_timeout(960)
    p.keyboard.up("a")
    record(p, "depart")
    print("Depart", progress(p), flush=True)
    p.locator("#jog").click()
    assert p.locator("#jog").get_attribute("aria-pressed") == "true"
    for index in opt.stops:
        p.keyboard.press("m")
        link = p.locator('button[data-chapter="' + str(index) + '"]')
        link.click()
        title = p.locator("#spot").text_content()
        p.locator("#route").click()
        p.wait_for_function("!document.getElementById('stroll').disabled", timeout=45000)
        print("Guidance", index, title, progress(p), flush=True)
        if index == opt.stops[0]:
            p.locator("#stroll").click()
            p.wait_for_timeout(1400)
            p.keyboard.down("w")
            p.wait_for_timeout(240)
            p.keyboard.up("w")
            assert p.locator("#stroll").get_attribute("aria-pressed") == "false"
        p.keyboard.press("v")
        p.wait_for_function(
            "document.getElementById('stroll').getAttribute('aria-pressed')==='true'"
        )
        start = time.monotonic()
        prev = progress(p)
        lastMove = start
        seen = 0
        while p.locator("#directions").is_visible():
            p.wait_for_timeout(1150)
            now = time.monotonic()
            row = progress(p)
            if math.dist(prev[:3], row[:3]) > 1:
                lastMove = now
            if now - lastMove > 14:
                record(p, "stuck")
                raise AssertionError(("stalled", title, row, errors[:3]))
            assert row[7] < 1.1, ("jump", row)
            assert not errors, errors[:3]
            if now - start > 25 * (seen + 1):
                seen += 1
                record(p, str(index) + "-mid" + str(seen))
                print("mid", index, row, flush=True)
            prev = row
        data = progress(p)
        p.wait_for_function(
            """idx=>{
     const s=site.chapters.concat(site.places||[])[idx]
     const view=Campus.vec(0,0,-1).applyQuaternion(trace.q)
     const target=Math.atan2(s[4]-trace.p.x, trace.p.z-s[5])
     return Math.cos(target-Math.atan2(view.x,-view.z))>.996
  }""",
            arg=index,
            timeout=5600,
        )
        record(p, index)
        target = p.evaluate(
            "[...site.chapters,...(site.places||[])].map(c=>[c[2],c[3]])["
            + str(index)
            + "]"
        )
        print("Reached", title, data, round(time.monotonic() - start, 2), flush=True)
        assert math.dist([data[0], data[2]], target) < 28, (title, data, target)
    print(
        "Walking circuit",
        p.evaluate("[measure.distance,measure.max,measure.n]"),
        flush=True,
    )
    origin = progress(p)[:3]
    p.keyboard.press("u")
    p.wait_for_selector("[data-mode=air]")
    p.keyboard.down("e")
    p.wait_for_timeout(4200)
    p.keyboard.up("e")
    p.keyboard.down("w")
    p.keyboard.down("Shift")
    p.wait_for_timeout(7800)
    p.keyboard.up("w")
    p.keyboard.up("Shift")
    record(p, "drone")
    print("Drone", progress(p), flush=True)
    assert progress(p)[1] > 80 and math.dist(progress(p)[:3], origin) > 160
    p.keyboard.press("t")
    p.wait_for_timeout(1100)
    record(p, "nadir")
    p.keyboard.press("u")
    p.wait_for_selector("[data-mode=walk]")
    p.wait_for_timeout(500)
    assert math.dist(progress(p)[:3], origin) < 0.5
    assert not errors, errors[:3]
    print("Returned", progress(p), flush=True)
    ctx.close()


if __name__ == "__main__":
    opt = OPT.parse_args()
    if not opt.stops:
        opt.stops = ITINERARIES.get(opt.folder, HUST)
    if opt.output:
        opt.output.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        circuit(b)
        b.close()
