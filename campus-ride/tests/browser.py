"""Offline browser checks for controls, orientation, restoration, rooms and touch."""

import json
import math
import time
import argparse
from playwright.sync_api import sync_playwright
from journey import ARGS, FOLDERS, open_scene


def check(browser, folder):
    ctx, p, errors = open_scene(browser, folder)
    p.set_default_timeout(8000)
    key = p.keyboard.press
    wait = p.wait_for_function
    loc = p.locator

    def click(target):
        loc("#" + target).click()

    def mode(expected):
        p.wait_for_selector("[data-mode=" + expected + "]")
        assert p.evaluate("TourUI.main.dataset.mode") == expected

    def value():
        return float(loc("#time").input_value())

    def pos():
        return p.evaluate("trace.p.toArray()")

    def hold(k, ms):
        p.keyboard.down(k)
        p.wait_for_timeout(ms)
        p.keyboard.up(k)

    def silent(ms=270):
        before = value()
        p.wait_for_timeout(ms)
        assert value() == before, (before, value())

    def shot():
        with p.expect_download() as saved:
            key("p")
        d = saved.value
        data = d.path().read_bytes()
        assert (
            d.suggested_filename.endswith(".jpg")
            and data.startswith(b"\xff\xd8")
            and len(data) > 8000
        )
        d.delete()

    # True current values through the UI. Check the setting's effect on the rendered camera.
    assert p.evaluate("TourUI.state.comfort===(site.sightseeing?3:1)")
    click("board")
    mode("ride")
    silent()
    key("Space")
    wait("trace.t>.32")
    key("Space")
    silent()
    click("rate")
    assert loc("#assist").get_attribute("aria-pressed") == "true"
    click("assist")
    assert p.evaluate("TourUI.state.curve===0")
    click("constant")
    click("faster")
    assert loc("#speed").input_value() == "55"
    slider = loc("#speed")
    slider.focus()
    key("ArrowRight")
    assert slider.input_value() == "60"
    slider.fill("90")
    click("dismiss-drive")
    key("Minus")
    assert "85 km/h" in loc("#rate").text_content()
    key("Equal")
    assert "90 km/h" in loc("#rate").text_content()
    click("play")
    wait("document.querySelector('#stat').textContent==='90 km/h'")
    click("map")
    silent()
    key("m")
    wait("!TourUI.atlas.open")
    p.wait_for_timeout(280)
    click("play")
    silent()
    loc("#time").fill("37.25")
    wait("Math.abs(trace.t-37.25)<.001")
    click("launch")
    mode("air")
    # The gym overflight can be higher than the ordinary launch pad.
    # Verify the actual launch rule, including 12 m of climb above clearance.
    wait("""()=>{
      const air=trace.world.flight,base=air.home
      const height=Math.max(site.zh?46:62,base.y+14,air.floor(base.x,base.z)+12)
      return Math.abs(air.target-height)<.02 && Math.abs(trace.p.y-height)<.15
    }""")
    key("u")
    mode("ride")
    silent()
    assert abs(value() - 37.25) < 0.001
    key("ArrowRight")
    wait("Math.abs(trace.t-42.25)<.001")
    click("rate")
    click("assist")
    click("natural")
    slider.fill("145")
    loc("#camera-mode").select_option("0")
    assert p.evaluate("TourUI.state.comfort===0")
    if p.evaluate("!!site.sightseeing"):
        loc("#camera-mode").select_option("3")
        assert p.evaluate("TourUI.state.comfort===3")
    loc("#camera-mode").select_option("1")
    assert p.evaluate("TourUI.state.comfort===1")
    click("dismiss-drive")
    assert loc("#rate").text_content().endswith("1.45×")
    p.mouse.move(620, 404)
    p.mouse.down()
    p.mouse.move(782, 461, steps=9)
    p.mouse.up()
    p.wait_for_timeout(360)
    rotated = p.evaluate(
        "trace.q.angleTo(new Campus.Carriage(trace.rail).pose(trace.t,1).q)"
    )
    assert rotated > 0.23
    key("r")
    wait("trace.q.angleTo(new Campus.Carriage(trace.rail).pose(trace.t,1).q)<.001")
    key("Shift+g")
    mode("walk")
    assert p.evaluate("trace.ground.allows(trace.p.x,trace.p.z)")
    key("g")
    mode("ride")
    silent()
    assert abs(value() - 42.25) < 0.001
    key("Space")
    wait("trace.t>42.67")
    key("Shift+g")
    mode("walk")
    t = value()
    silent()
    key("g")
    mode("ride")
    wait(f"trace.t>{t+.27}")
    click("stop")
    mode("intro")

    click("startwalk")
    mode("walk")
    key("m")
    click("plus")
    click("minus")
    click("locate")
    click("fit")
    rect = loc("#plan").bounding_box()
    p.mouse.move(rect["x"] + rect["width"] * 0.5, rect["y"] + rect["height"] * 0.5)
    p.mouse.down()
    p.mouse.move(
        rect["x"] + rect["width"] * 0.7, rect["y"] + rect["height"] * 0.35, steps=10
    )
    p.mouse.up()
    loc('[data-chapter="1"]').click()
    click("route")
    wait('document.querySelector("#remaining").textContent.includes("m")')
    click("turn")
    p.wait_for_timeout(370)
    walk0 = pos()
    hold("w", 850)
    assert math.dist(pos(), walk0) > 1.7
    key("z")
    wait("!trace.world.labels.getObjectByName('walk-guidance').visible")
    shot()
    key("z")
    wait("trace.world.labels.getObjectByName('walk-guidance').visible")
    click("cancel")
    wait("!trace.world.labels.getObjectByName('walk-guidance')")
    # Change position in the air, then restore the exact ground location.
    start = pos()
    key("u")
    mode("air")
    wait("Math.abs(trace.p.y-(site.zh?46:62))<.08")
    y = pos()[1]
    key("e")
    wait(f"trace.p.y>{y+3}")
    assert pos()[1] - y < 5.1
    y = pos()[1]
    hold("e", 750)
    assert 7 < pos()[1] - y < 22, (y, pos())
    y = pos()[1]
    p.wait_for_timeout(330)
    assert abs(pos()[1] - y) < 0.22
    hold("q", 380)
    assert pos()[1] < y - 2
    key("t")
    wait("Campus.vec(0,0,-1).applyQuaternion(trace.q).y<-.999")
    key("t")
    wait("Campus.vec(0,0,-1).applyQuaternion(trace.q).y>-.9")
    hold("d", 640)
    assert math.dist(start[::2], pos()[::2]) > 4
    click("map")
    loc('[data-chapter="6"]').click()
    click("toAir")
    wait("document.querySelector('#aerial').textContent.length>5")
    assert math.dist(pos()[::2], start[::2]) > 26
    assert (
        p.evaluate(
            "parseInt(document.getElementById('aerial').textContent.split('距起点 ')[1])"
        )
        > 26
    )
    assert loc("#landmark").text_content() == p.evaluate("site.chapters[6][0]")
    key("o")
    wait("document.querySelector('#orbit').getAttribute('aria-pressed')==='true'")
    orbit0 = pos()
    p.wait_for_timeout(1000)
    assert math.dist(orbit0, pos()) > 2.8
    assert p.evaluate("""()=>{
 const c=site.chapters[6]
 const a=Campus.vec(c[4],c[7]||3.5,c[5]).sub(trace.p).normalize()
 return a.dot(Campus.vec(0,0,-1).applyQuaternion(trace.q))>.994
 }""")
    hold("a", 250)
    wait("document.querySelector('#orbit').getAttribute('aria-pressed')==='false'")
    click("return")
    mode("walk")
    assert math.dist(start, pos()) < 0.01
    click("launch")
    mode("air")
    hold("a", 480)
    click("switch")
    mode("walk")
    assert p.evaluate("trace.ground.allows(trace.p.x,trace.p.z)")

    # Validate each door by name, including both buildings at Zhuhai chapter three.
    places = p.evaluate("Campus.rooms(site).map(a=>a.slice(0,2))")
    for i, (ch, name) in enumerate(places):
        click("map")
        loc(f'[data-chapter="{ch}"]').click()
        loc(f'[data-place="{name}"]').click()
        mode("inside")
        if loc("#fl-go").count():
            # Single mesh: entrance, physical walk outside, re-entry and
            # check the nearest accessible seat on this particular floor.
            target = p.evaluate("""label => {
                const place = site.rooms.find(r => r[1] === label)
                const t = site.directory.entrances.get(place)
                const seats = t.owner.rooms.filter(r => r.seats.some(p =>
                   Math.hypot(p.x-r.target.x,p.z-r.target.z)<4.72))
                seats.sort((a,b)=>ZhCampus.dist(a.target,t)-ZhCampus.dist(b.target,t))
                return { label: t.name, k: t.k, xyz:[t.x,t.y+1.61,t.z],
                         seat: seats[0]?.target.key }
            }""", name)
            title = f"{name} · {target['k']} 层 · {target['label']}"
            wait("label=>document.querySelector('#landmark').textContent === label", arg=title)
            wait("xyz=>trace.p.distanceTo(Campus.vec(...xyz))<.28", arg=target["xyz"])
            key("v")
            click("fl-exit")
            wait("TourUI.main.dataset.mode==='walk'", timeout=17000)
            wait("label=>!document.querySelector('#enter').hidden && "
                 "document.querySelector('#enter').textContent.includes(label)", arg=name)
            key("i")
            mode("inside")
            if target.get("seat"):
                key("v")
                loc(f'#fl-rooms [data-key="{target["seat"]}"]').click()
                click("fl-direct")
                loc("#seat").wait_for(state="visible")
                key("e")
                wait("['起身','下床'].includes(document.querySelector('#seat').textContent)")
                key("e")
                wait("['就座','上床'].includes(document.querySelector('#seat').textContent)")
            key("k")
            shot()
            key("k")
            key("i")
            mode("walk")
            print("  visit", name, "OK", flush=True)
            continue
        assert loc("#landmark").text_content() == name
        # In a building with a floor plan, the entrance can face the
        # first flight. Walk to a real seat on the ground floor.
        if p.locator("#floor-walk").is_visible():
            key("Shift+v")
            loc("#fl-rooms button").first.click()
            loc("#stop-floor").wait_for(state="visible")
            loc("#stop-floor").wait_for(state="hidden", timeout=74000)
        else:
            hold("w", 1900)
        key("e")
        assert loc("#seat").text_content() == "起身"
        key("l")
        key("k")
        shot()
        key("k")
        key("e")
        assert loc("#seat").text_content() == "就座"
        key("i")
        mode("walk")
        assert loc("#enter").is_visible() and name in loc("#enter").text_content(), (
            name,
            loc("#enter").text_content(),
            pos(),
        )
        key("i")
        mode("inside")
        if p.locator("#floor-walk").is_visible():
            key("Shift+v")
            loc("#fl-ends button").filter(has_text="首层出口").click()
            loc("#stop-floor").wait_for(state="hidden", timeout=49000)
            p.keyboard.down("w")
            try:
                wait("TourUI.main.dataset.mode==='walk'", timeout=13500)
            finally:
                p.keyboard.up("w")
        else:
            hold("s", 710)
        mode("walk")
        print("  visit", name, "OK", flush=True)

    click("switch")
    mode("ride")
    click("rate")
    click("park")
    mode("intro")
    click("startair")
    mode("air")
    click("return")
    mode("ride")
    key("b")
    wait("!document.getElementById('track').paused")
    key("b")
    click("options")

    def choose(pref, v):
        loc(f'[data-pref="{pref}"]').select_option(str(v))

    for q in [0, 1, 2, 3, -1]:
        choose("quality", q)
        p.wait_for_function("trace.world.q===" + str(q))
    choose("theme", "light")
    assert p.evaluate("document.documentElement.dataset.theme==='light'")
    choose("theme", "system")
    p.emulate_media(color_scheme="dark")
    wait("document.documentElement.dataset.theme==='dark'")
    p.emulate_media(color_scheme="light")
    wait("document.documentElement.dataset.theme==='light'")
    choose("size", 18)
    choose("width", 1080)
    choose("direction", -1)
    loc("[data-pref=volume]").fill("25")
    assert p.evaluate(
        "TourUI.state.volume===25 && TourUI.state.size===18 && document.getElementById('track').volume===.25"
    )
    loc("[data-update]").click()
    wait('document.querySelector("[data-result]").textContent.includes("离线")')
    # Never contact the remote site. Provide a local stub for the version manifest.
    ctx.set_offline(False)

    major, minor, _ = map(int, p.evaluate("edition.version").split("."))
    def mock(route):
        route.fulfill(
            status=200,
            json=dict(
                id=folder,
                channel="stable",
                platform="web",
                version=f"{major}.{max(minor + 1, 10)}.0",
                date="2026-12-27",
                note="Test",
            ),
            headers={"Access-Control-Allow-Origin": "*"},
        )

    ctx.route("**/*", mock)
    loc("[data-update]").click()
    p.wait_for_selector("[data-result] a")
    assert (
        loc("[data-result] a").get_attribute("href").endswith("/" + folder + "/index.html")
    )
    ctx.set_offline(True)
    ctx.unroute("**/*", mock)
    key("Escape")
    p.reload(wait_until="domcontentloaded")
    p.wait_for_selector("[data-ready=true]", timeout=30000)
    assert p.evaluate(
        "TourUI.state.width===1080 && TourUI.state.direction===-1 && TourUI.state.volume===25"
    )
    click("board")
    supported = p.evaluate("""()=>{
 let gl=trace.world.gl.getContext()
 window.ext=gl.getExtension("WEBGL_lose_context")
 if(!ext)return false
 ext.loseContext();return true
 }""")
    if supported:
        wait("document.querySelector('#notice').textContent.includes('中断')")
        p.wait_for_timeout(400)
        p.evaluate("ext.restoreContext()")
        wait(
            "document.querySelector('#notice').textContent.includes('恢复')&&!trace.world.gl.getContext().isContextLost()"
        )
        click("play")
        wait("trace.t>.25")
        click("play")
        shot()
    key("x")
    mode("intro")
    assert not errors, errors[:3]
    print(folder, "controls, map, settings, photos and GPU recovery OK", flush=True)
    ctx.close()


def mobile(browser, folder):
    ctx, p, errors = open_scene(browser, folder, 390, 844, True)
    p.set_default_timeout(10000)
    assert p.evaluate("trace.world.level===0")
    dev = ctx.new_cdp_session(p)
    loc = p.locator

    def go(id):
        loc("#" + id).tap()

    def centre(id, y=0.5):
        r = loc("#" + id).bounding_box()
        return {"x": r["x"] + r["width"] * 0.5, "y": r["y"] + r["height"] * y}

    def touches(kind, *points):
        dev.send(
            "Input.dispatchTouchEvent",
            dict(
                type="touch" + kind,
                touchPoints=[dict(pt, id=i + 1) for i, pt in enumerate(points)],
            ),
        )

    def hold(id, ms, y=0.5):
        touches("Start", centre(id, y))
        p.wait_for_timeout(ms)
        touches("End")

    def mode(expected):
        p.wait_for_selector("[data-mode=" + expected + "]")

    def pos():
        return p.evaluate("trace.p.toArray()")

    for w, h in ((390, 844), (780, 360), (320, 568), (568, 320)):
        p.set_viewport_size({"width": w, "height": h})
        p.wait_for_timeout(250)
        go("board")
        mode("ride")
        go("rate")
        go("constant")
        go("faster")
        go("dismiss-drive")
        go("play")
        p.wait_for_function("trace.t>.125")
        go("play")
        go("rate")
        go("hop")
        mode("walk")
        go("map")
        loc('[data-chapter="1"]').tap()
        go("route")
        p.wait_for_function(
            'document.querySelector("#remaining").textContent.includes("m")'
        )
        go("turn")
        p.wait_for_timeout(550)
        a = pos()
        hold("pad", 760, 0.18)
        assert math.dist(a, pos()) > 1, (w, a, pos())
        go("cancel")
        go("launch")
        mode("air")
        p.wait_for_function("trace.p.y>=(site.zh?45.7:61.7)")
        y = pos()[1]
        go("ascend")
        p.wait_for_function(f"trace.p.y>{y+2.4}")
        y = pos()[1]
        hold("descend", 435)
        assert pos()[1] < y - 3.5
        go("orbit")
        p.wait_for_timeout(550)
        assert loc("#orbit").get_attribute("aria-pressed") == "true"
        go("overlook")
        p.wait_for_timeout(330)
        assert loc("#orbit").get_attribute("aria-pressed") == "false"
        old = pos()
        stick = centre("pad", 0.14)
        touches("Start", stick)
        touches("Start", stick, centre("ascend"))
        p.wait_for_timeout(630)
        touches("End")
        assert math.dist(pos()[::2], old[::2]) > 3.5 and pos()[1] - old[1] > 4
        p.wait_for_timeout(300)
        # Pinch the camera with two real touch pointers, then recenter.
        a = {"x": w * 0.45, "y": h * 0.5}
        b = {"x": w * 0.55, "y": h * 0.5}
        touches("Start", a, b)
        for i in range(1, 8):
            touches("Move", dict(a, x=a["x"] - i * 4), dict(b, x=b["x"] + i * 4))
        touches("End")
        p.wait_for_function("trace.fov<.78")
        go("reset")
        p.wait_for_function("trace.fov>.87")
        go("return")
        mode("walk")
        go("map")
        destination, name = p.evaluate("Campus.rooms(site)[0].slice(0, 2)")
        loc(f'[data-chapter="{destination}"]').tap()
        loc(f'#visits button[data-place="{name}"]').tap()
        mode("inside")
        if loc("#fl-direct").count():
            go("hall-floor")
            loc("#fl-rooms button[data-kind=room]").first.tap()
            go("fl-direct")
        go("seat")
        go("lamp")
        go("lesson")
        if loc("#fl-direct").count():
            go("stop-floor")
            go("lamp")
        else:
            go("lamp")
            go("seat")
        go("switch")
        mode("walk")
        go("switch")
        mode("ride")
        go("stop")
        mode("intro")
        print(folder, w, h, "touch OK", flush=True)
    assert not errors, errors[:4]
    ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folders", nargs="*")
    parser.add_argument("--touch-only", action="store_true")
    parser.add_argument("--desktop-only", action="store_true")
    opt = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        if not opt.touch_only:
            for entry in opt.folders or FOLDERS:
                check(b, entry)
        if not opt.desktop_only:
            for entry in opt.folders or ["zhuhai-no1"]:
                mobile(b, entry)
        b.close()
