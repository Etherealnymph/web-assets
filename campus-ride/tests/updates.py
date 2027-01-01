"""Exercise update notices without making any internet requests."""

import json
from journey import ARGS, FOLDERS, ROOT, open_scene, sync_playwright


def check(browser, folder):
    ctx, p, errors = open_scene(browser, folder, 900, 700)
    meta = json.loads((ROOT / folder / "version.json").read_text(encoding="utf-8"))
    release = p.evaluate("edition")
    assert release["id"] == folder and meta["id"] == folder
    assert meta["version"] == release["version"]
    assert release["releases"][meta["version"]] == {
        "date": meta["date"],
        "note": meta["note"],
    }
    assert (
        release["updateBase"]
        == "https://etherealnymph.github.io/web-assets/" + folder + "/"
    )
    assert p.evaluate("site.date===edition.releases[edition.version].date")
    p.locator("#options").click()
    click = p.locator("[data-update]")
    outcome = p.locator("[data-result]")
    click.click()
    assert "离线" in outcome.inner_text()
    major, minor, _ = map(int, meta["version"].split("."))
    newer = f"{major}.{max(minor + 1, 10)}.0"
    mode = "older"
    pending = []

    def mock(route):
        assert route.request.url == release["updateBase"] + "version.json"
        if mode == "timeout":
            pending.append(route)
            return
        obj = dict(meta)
        if mode == "broken":
            obj["id"] = "foreign-scene"
        elif mode == "older":
            obj["version"] = "0.99.99"
        elif mode == "new":
            obj["version"] = newer
        route.fulfill(json=obj, headers={"Access-Control-Allow-Origin": "*"})

    ctx.route("**/*", mock)
    ctx.set_offline(False)
    for mode, label in [
        ("older", "已是最新版本"),
        ("same", "已是最新版本"),
        ("broken", "检查失败"),
        ("timeout", "检查超时"),
        ("new", f"可更新至 {newer}"),
    ]:
        click.click()
        assert p.locator("[data-update]").count() == 1
        p.wait_for_function(
            "!document.querySelector('[data-update]').disabled", timeout=11500
        )
        assert label in outcome.text_content(), (mode, outcome.text_content())
        if mode in ["broken", "timeout"]:
            assert click.text_content() == "重试"
        if mode == "timeout":
            # Release the intentionally stalled browser route as well as the
            # application-side fetch so the router is empty before teardown.
            assert len(pending) == 1
            pending.pop().abort("timedout")
        if mode != "new":
            assert not outcome.locator("a").count()
    assert (
        outcome.locator("a").get_attribute("href") == release["updateBase"] + "index.html"
    )
    assert not errors, errors[:3]
    print(
        folder,
        meta["version"],
        "offline, same, older, wrong ID, timeout and retry OK",
        flush=True,
    )
    ctx.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium", args=ARGS)
        for folder in FOLDERS:
            check(browser, folder)
        browser.close()
