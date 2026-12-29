"""Exercise ordered transfers, alighting and cancellation with real UI controls."""

from journey import ARGS, open_scene, sync_playwright


def check(browser):
    ctx, p, errors = open_scene(
        browser,
        "hust-coaster",
        1024,
        680,
        search="?time=dusk&season=winter&weather=3&line=hx",
    )
    ui = p.locator
    key = p.keyboard.press
    wait = p.wait_for_function

    def arrive(folder, expected):
        wait(
            "id=>window.site?.id===id && window.trace?.mode==='ride' && trace.t>0 && !document.querySelector('[data-transfer]')",
            arg=folder,
            timeout=45000,
        )
        assert p.evaluate("CampusLine.next") == expected
        assert p.evaluate(
            "[TourUI.state.daypart,TourUI.state.season,TourUI.state.weather,TourUI.state.curve]"
        ) == [2, 3, 3, 0]
        assert "90 km/h" in ui("#rate").text_content()
        assert "via=" not in p.url and "play=" not in p.url
        assert not errors, errors[:3]
        print("arrived", folder, "next", expected, flush=True)

    def leaving():
        # Receiving the previous transfer must not leave the next one invisible.
        wait("""()=>{const el=document.getElementById('line-transfer')
          return document.querySelector('[data-transfer=leaving]') &&
            getComputedStyle(el).opacity>.9 && getComputedStyle(el).pointerEvents!=='none' &&
            el.querySelector('#stay-here').offsetHeight>0}""")
        return ui("#line-transfer strong").text_content()

    assert not p.evaluate("CampusLine.enabled()")
    ui("#intro-line").click()
    for k in "ypsy":
        ui("[data-campus=" + k + "]").click()
    assert ui(".itinerary").text_content() == "华科主校区 → 紫金港 → 沙河 ↺"
    ui("#save-line").click()
    assert "line=hps" in p.url
    ui("#board").click()
    key("n")
    assert not p.evaluate("CampusLine.enabled()") and "line=" not in p.url
    key("n")
    assert p.evaluate("CampusLine.enabled()") and "line=hps" in p.url
    ui("#rate").click()
    ui("#constant").click()
    ui("#speed").fill("90")
    ui("#assist").click()
    ui("#drive-route").click()
    ui("#next-campus").click()
    assert leaving() == "紫金港"
    arrive("zju-zijingang", "沙河")
    # A requested station stop takes priority over the seam between loops.
    ui("#play").click()
    ui("#time").fill(str(round(p.evaluate("site.duration") - 4.5, 2)))
    ui("#play").click()
    key("g")
    p.wait_for_selector("[data-wait]")
    key("c")
    assert not ui("#next-campus").is_visible()
    key("Escape")
    p.wait_for_selector("[data-mode=walk]")
    assert p.evaluate("site.id==='zju-zijingang' && CampusLine.enabled()")
    print("stopped first at", ui("#landmark").text_content(), flush=True)
    ui("#switch").click()
    key("c")
    ui("#next-campus").click()
    assert leaving() == "沙河"
    arrive("uestc-shahe", "华科主校区")
    key("c")
    ui("#next-campus").click()
    assert leaving() == "华科主校区"
    ui("#stay-here").click()
    assert p.evaluate("!CampusLine.enabled()") and "line=" not in p.url
    p.reload(wait_until="domcontentloaded")
    wait("window.trace?.mode==='ride' && trace.n>1")
    assert p.evaluate("!CampusLine.enabled() && !document.querySelector('[data-transfer]')")
    key("c")
    ui("[data-line=school]").click()
    ui("#next-campus").click()
    assert leaving() == "清水河"
    key("Escape")
    assert p.evaluate("!CampusLine.enabled() && !document.querySelector('[data-transfer]')")
    assert not ui("#settings").is_visible()
    assert not errors, errors[:3]
    print(
        "custom route, station priority, reload, cancel by button and Escape OK", flush=True
    )
    ctx.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        check(b)
        b.close()
