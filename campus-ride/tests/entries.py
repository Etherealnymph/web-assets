"""Visit real file links and inspect exported JPEG headers. No network or user data."""

from pathlib import Path
from struct import unpack
import argparse
from playwright.sync_api import sync_playwright
from journey import ARGS, FOLDERS, open_scene


def jpeg_shape(file):
    data = file.read_bytes()
    assert data.startswith(b"\xff\xd8") and data.endswith(b"\xff\xd9")
    i = 2
    while i + 9 < len(data):
        assert data[i] == 255
        if data[i + 1] in (192, 193, 194):
            h, w = unpack(">HH", data[i + 5 : i + 9])
            return w, h
        i += 2 + unpack(">H", data[i + 2 : i + 4])[0]
    raise ValueError("missing JPEG dimensions")


def exercise(b, folder, index, out):
    key, stop, room, landing = [
        ("q", 12, "立人楼", 4),
        ("z", 1, "尚德楼", 2),
        ("h", 6, "东九楼", 11),
        ("s", 2, "沙河图书馆", 2),
        ("p", 23, "西四教学楼", 25),
        ("y", 4, "玉泉图书馆", 4),
    ][index]
    r = "?mode=air&stop=" + str(stop) + "&orbit=1"
    ctx, p, errors = open_scene(b, folder, 1440, 810, False, r)
    assert p.evaluate(
        "trace.world.level===1"
    ), "a touch-capable laptop used mobile defaults"
    root = p.url.split("?")[0]
    ui = p.locator
    p.wait_for_function(
        "document.querySelector('#orbit').getAttribute('aria-pressed')==='true'"
    )
    assert p.evaluate(
        "document.querySelector('#landmark').textContent===site.chapters["
        + str(stop)
        + "][0]"
    )

    def visit(query, expected):
        p.goto(root + query, wait_until="domcontentloaded")
        p.wait_for_selector("[data-ready=true][data-mode=" + expected + "]")

    def save(suffix, shape):
        first = p.evaluate("[trace.world.w,trace.world.h]")
        with p.expect_download(timeout=14000) as req:
            p.keyboard.press("p")
        file = req.value
        actual = jpeg_shape(file.path())
        expected = shape or tuple(first)
        print(suffix, "size", actual, "live", first, flush=True)
        assert actual == expected, (actual, expected)
        assert first == p.evaluate("[trace.world.w,trace.world.h]")
        if out:
            file.save_as(out / (key + suffix + ".jpg"))
        file.delete()
        assert not p.evaluate("trace.world.gl.getContext().isContextLost()")

    def size(width):
        ui("#options").click()
        ui("[data-pref=photo]").select_option(str(width))
        p.keyboard.press("Escape")

    save("orbit", (1920, 1080))
    p.keyboard.press("o")
    size(3840)
    p.keyboard.press("t")
    p.wait_for_function("Campus.vec(0,0,-1).applyQuaternion(trace.q).y<-.999")
    save("aerial", (3840, 2160))
    size(0)
    save("native", None)
    p.keyboard.press("u")
    p.wait_for_selector("[data-ready=true][data-mode=ride]")
    assert p.evaluate("i=>trace.t===site.chapters[i][1]", stop)
    size(1920)
    visit("?mode=inside&room=" + room, "inside")
    label = ui("#landmark").text_content()
    if key=="z":
        assert label.startswith("尚德楼② · 1 层")
    else:
        assert label==room
    # Leave the desk, cross the corridor and sit in the adjoining reading room.
    p.evaluate("""() => {
        const paint=Campus.Hall.prototype.paint
        Campus.Hall.prototype.paint=function(...args){
            trace.hall=this
            return paint.apply(this,args)
        }
    }""")
    if key == "z":
        p.wait_for_function("trace.hall?.L?.site.name==='尚德楼②' && trace.hall.L.k===1")
        ui("#hall-floor").click()
        ui('#fl-rooms button[data-kind="room"]').first.click()
        ui("#fl-go").click()
        p.wait_for_function("!!trace.hall.goal")
        p.wait_for_function("!trace.hall.goal&&!!trace.hall.room", timeout=69000)
        origin = p.evaluate("trace.hall.pos.toArray()")
        ui("#seat").click()
        p.wait_for_function("trace.hall.seated")
        save("seated", (1920, 1080))
        ui("#seat").click()
        p.wait_for_function("!trace.hall.seated")
        assert p.evaluate("trace.hall.pos.toArray()") == origin
        p.keyboard.press("i")
        p.wait_for_selector("[data-mode=walk]")
        p.keyboard.press("g")
        p.wait_for_selector("[data-mode=ride]")
        assert p.evaluate("i=>trace.t===site.chapters[i][1]", landing)
        p.keyboard.press("m")
        ui('[data-chapter="5"]').click()
        ui('[data-place="图书馆"]').click()
        p.wait_for_function("trace.hall.L?.site.name==='图书馆'")
        ui("#hall-floor").click()
        ui("#fl-rooms button").filter(has_text="阅览席").click()
        ui("#fl-go").click()
        p.wait_for_function("!!trace.hall.goal")
        p.wait_for_function("!trace.hall.goal && trace.hall.here?.name==='阅览席'", timeout=69000)
        assert p.evaluate("trace.hall.place[0]===5")
        save("library", (1920,1080))
    else:
        ui("#seat").click()
        p.wait_for_function("trace.hall?.seated")
        origin = p.evaluate("trace.hall.seated.toArray()")
        save("seated", (1920, 1080))
        ui("#seat").click()
        # The classroom corridor starts closer to the reading room than a
        # library does. Standing up must restore the actual entrance position.
        p.wait_for_function("!trace.hall.seated")
        assert p.evaluate("trace.hall.pos.toArray()") == origin
        assert abs(origin[0]) < 0.1 and 9.12 < origin[2] < 11.11, origin

        def walk_to(key, condition):
            p.keyboard.down(key)
            try:
                p.wait_for_function(condition, timeout=9000)
            finally:
                p.keyboard.up(key)

        walk_to("w", "trace.hall.pos.z<9.12")
        # Aim through the clear part of the aisle, allowing a few frames for
        # key-up on a loaded renderer. Check the actual position before entry.
        walk_to("d", "trace.hall.pos.x>8.07")
        side = p.evaluate("trace.hall.pos.toArray()")
        assert 7.75 < side[0] < 9.1 and side[2] > 6.92, side
        walk_to("w", "trace.hall.pos.z<4.56")
        rest = p.evaluate("trace.hall.pos.toArray()")
        p.keyboard.press("e")
        p.wait_for_selector("[data-reading]")
        page = p.evaluate("trace.hall.page")
        p.keyboard.press("l")
        assert p.evaluate("trace.hall.page") == (page + 1) % p.evaluate(
            "site.chapters.length+(site.places?.length||0)"
        )
        p.mouse.click(563, 386)
        assert p.evaluate("trace.hall.page") == page
        p.mouse.click(903, 387)
        assert p.evaluate("trace.hall.page") == (page + 1) % p.evaluate(
            "site.chapters.length+(site.places?.length||0)"
        )
        p.keyboard.press("m")
        assert ui("#spot").text_content() == p.evaluate(
            "site.chapters.concat(site.places||[])[trace.hall.page][0]"
        )
        p.keyboard.press("Escape")
        ui("#seat").click()
        assert not p.evaluate("trace.hall.seated || trace.hall.reading")
        assert p.evaluate("trace.hall.pos.toArray()") == rest
    p.keyboard.press("i")
    p.wait_for_selector("[data-mode=walk]")
    p.keyboard.press("g")
    p.wait_for_selector("[data-mode=ride]")
    assert p.evaluate("i=>trace.t===site.chapters[i][1]", landing)
    visit("?mode=walk&stop=" + str(stop) + "&weather=5", "walk")
    assert p.evaluate("TourUI.state.weather===5")
    p.keyboard.press("g")
    p.wait_for_selector("[data-mode=ride]")
    assert p.evaluate("i=>trace.t===site.chapters[i][1]", stop)
    visit("?mode=walk&stop=0", "walk")
    assert p.evaluate("trace.ground.allows(trace.p.x,trace.p.z)")
    save("gate", (1920, 1080))
    visit("?mode=ride&t=36", "ride")
    assert p.evaluate("trace.t===36")
    p.wait_for_timeout(240)
    assert p.evaluate("trace.t===36")
    save("live", (1920, 1080))
    visit("?mode=ride&t=36&play=1", "ride")
    p.wait_for_function("trace.t>36.6")
    assert not errors, errors[:4]
    print(
        folder,
        "links, orbit, photo sizes, classroom, library, walk and both ride starts passed",
        flush=True,
    )
    ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--photos", type=Path, help="Optional folder for local QA snapshots."
    )
    args = parser.parse_args()
    if args.photos:
        args.photos.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        for j, campus in enumerate(FOLDERS):
            exercise(b, campus, j, args.photos)
        b.close()
