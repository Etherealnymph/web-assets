"""Validate all door, forecourt and orbit links without loading the 3D scenes."""

import argparse
import json
from pathlib import Path
from urllib.parse import parse_qsl, urlsplit, unquote

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SITES = ("uestc-shahe", "zju-zijingang", "zju-yuquan")
FLOORS = {
    "第四教学大楼": "119 自习室",
    "西一教学楼": "惟学长廊",
    "西二教学楼": "惟学长廊南口",
    "沙河图书馆": "四楼阅览区",
    "玉泉图书馆": "报刊阅览室",
    "主图书馆": "观通堂",
    "古籍图书馆": "晓风书屋",
}


def query(href, folder):
    url = urlsplit(href)
    assert url.scheme == "file" and unquote(url.path).endswith("/" + folder + "/index.html")
    return dict(parse_qsl(url.query))


def check(p, root):
    expected = {}
    for campus in SITES:
        raw = (root / campus / "site.js").read_text("utf8").split("=", 1)[1]
        data = json.loads(raw.strip().rstrip(";"))
        for stop, name, *_ in data["rooms"]:
            expected[(campus, name)] = stop
    rows = p.locator("#build-list li").evaluate_all("""lis=>lis.map(li=>{
      const a=cls=>li.querySelector('a.'+cls)?.href
      return [li.querySelector('.entry').firstChild.data, a('entry'), a('foot'), a('fly'), a('extra')]
    })""")
    assert len(rows) == len(expected) == 166
    sides = p.locator("#build-list a.alternate").evaluate_all(
        "els=>els.map(e=>[e.innerText,e.href])"
    )
    assert len(sides) == 3
    for label, href in sides:
        campus, stop = {
            "北门": ("uestc-shahe", 53),
            "后门": ("uestc-shahe", 24),
            "西门": ("zju-zijingang", 104),
        }[label]
        assert query(href, campus) == {"mode": "walk", "stop": str(stop)}
    extra_count = 0
    for name, door, walk, fly, special in rows:
        folder = urlsplit(door).path.split("/")[-2]
        position = str(expected.pop((folder, name)))
        assert query(door, folder) == {"mode": "inside", "room": name}
        assert query(walk, folder) == {"mode": "walk", "stop": position}
        assert query(fly, folder) == {"mode": "air", "stop": position, "orbit": "1"}
        if name in FLOORS:
            assert query(special, folder) == {"mode": "inside", "room": FLOORS[name]}
        elif name in {f"澄月学园{i}舍" for i in range(5, 9)} or (
            folder == "zju-yuquan" and name == "留学生宿舍"
        ):
            assert query(special, folder) == {
                "mode": "inside",
                "room": name,
                "sample": "single",
            }
        else:
            assert special is None
        extra_count += bool(special)
    assert not expected and extra_count == 12
    samples = p.locator("#build-list a.sample").evaluate_all("""els=>els.map(e=>[
      e.closest("li").querySelector(".entry").firstChild.data, e.innerText, e.href])""")
    assert len(samples) == 26 and len(set(row[-1] for row in samples)) == 26
    for name, label, href in samples:
        assert query(href, "uestc-shahe") == {
            "mode": "inside",
            "room": name,
            "sample": {"三人间": "triple", "六人间": "six"}[label],
        }
    assert p.locator("#build-list a").count() == 539


def flights(p, widths, snap):
    p.locator("#flights-tab").click()
    p.wait_for_selector("#flight-cards a.go:visible")
    cards = p.locator("#flight-cards article")
    assert cards.count() == 3
    p.wait_for_selector("#flights[data-previews]")
    assert p.evaluate("""async () => {
          const sheet = new Image()
          sheet.src='flights.webp'
          await sheet.decode()
          const thumb = document.querySelector('#flight-cards .photo')
          return sheet.naturalWidth * 10 * 9 === sheet.naturalHeight * 6 * 16 &&
            getComputedStyle(thumb,'::before').backgroundSize === '600% 1000%'
        }""")
    views = set()
    walk_in = 0
    sources = set()
    timed = 0
    for i, (folder, count) in enumerate(zip(SITES, (14, 22, 24))):
        card = cards.nth(i)
        cited = (ROOT / folder / "SOURCES.md").read_text("utf8")
        urls = card.locator(".source-links a").evaluate_all(
            "as=>as.filter(a=>a.target==='_blank' && a.relList.contains('noopener')).map(a=>a.href)"
        )
        assert (
            len(urls) == 2
            and urls[0].startswith("https://www.bilibili.com/video/")
            and ".edu.cn/" in urls[1]
        ), urls
        values = card.locator("option").evaluate_all("a=>a.map(o=>o.value)")
        assert len(set(values)) == len(values) == count
        assert card.locator("select").get_attribute("aria-label")
        card.locator("button.before").click()
        assert card.locator("select").input_value() == values[-1]
        card.locator("button.after").press("ArrowRight")
        assert card.locator("select").input_value() == values[0]
        card.locator("button.after").click()
        assert card.locator("select").input_value() == values[1]
        box = card.locator(".photo").bounding_box()
        x, y = box["x"] + box["width"] * 0.38, box["y"] + box["height"] * 0.5
        p.mouse.move(x, y)
        p.mouse.down()
        p.mouse.move(x + 72, y, steps=6)
        p.mouse.up()
        assert card.locator("select").input_value() == values[0]
        for stop in values:
            card.locator("select").select_option(stop)
            fly = card.locator("a.go")
            walk = card.locator("a.land")
            assert query(fly.evaluate("e=>e.href"), folder) == {
                "mode": "air",
                "trail": "sky",
                "stop": stop,
            }
            assert query(walk.evaluate("e=>e.href"), folder) == {
                "mode": "walk",
                "stop": stop,
            }
            name = card.locator("option:checked").inner_text().split("　")[1]
            assert card.locator(".photo b").inner_text() == name
            links = card.locator(".source-links a").evaluate_all(
                """items=>items.map(a=>[a.href,a.getAttribute('aria-label'),a.textContent])"""
            )
            assert len(links) == 2 and all(name in row[1] for row in links)
            film, reference = links[0][0], links[1][0]
            assert film.split("?")[0] in cited and reference in cited, (stop, links)
            assert film.startswith("https://www.bilibili.com/video/")
            assert reference.startswith("https://")
            if "?" in film:
                seconds = int(dict(parse_qsl(urlsplit(film).query))["t"])
                assert links[0][2].endswith(f"{seconds // 60}:{seconds % 60:02d}")
                timed += 1
            sources.add(reference)
            frame = card.locator(".photo").evaluate(
                """e=>{const p=getComputedStyle(e,'::before')
                return [p.backgroundPosition, p.backgroundImage.includes('flights.webp')]}"""
            )
            assert frame[1] and frame[0] not in views, (folder, stop, frame)
            views.add(frame[0])
            inside = card.locator(".indoor")
            if inside.is_visible():
                dest = query(inside.evaluate("e=>e.href"), folder)
                assert dest["mode"] == "inside" and dest["room"] in inside.get_attribute(
                    "aria-label"
                )
                walk_in += 1
            else:
                assert not inside.get_attribute("href")
            assert name in fly.get_attribute("aria-label") and name in walk.get_attribute(
                "aria-label"
            )

    def selected():
        return cards.locator("select").evaluate_all("as=>as.map(a=>a.value)")

    assert len(views) == 60 and walk_in == 31, (len(views), walk_in)
    assert len(sources) >= 49 and timed == 11, (len(sources), timed)
    print("Flight previews", len(views), "direct indoor links", walk_in)
    print("References", len(sources), "video time marks", timed)
    chosen = selected()
    assert p.url.endswith("#flights?s=12&p=32&y=24"), p.url
    p.reload()
    p.wait_for_selector("#flight-cards article:nth-child(3) a.go:visible")
    assert selected() == chosen
    p.locator("#photos-tab").click()
    p.wait_for_selector("#views a:visible")
    p.go_back()
    p.wait_for_selector("#flight-cards a.go:visible")
    assert selected() == chosen
    for w, h in widths + [(568, 320), (780, 360), (1024, 768), (1280, 760)]:
        p.set_viewport_size(dict(width=w, height=h))
        p.emulate_media(color_scheme="dark" if w in (390, 1040) else "light")
        snap("air" + str(w))
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), w
        assert all(
            s > 130
            for s in cards.locator(".photo").evaluate_all("a=>a.map(x=>x.clientHeight)")
        )
        bad = p.evaluate(
            """()=>[...document.querySelectorAll('.switch a,#flight-cards a:not([hidden]), #flight-cards button,#flight-cards select')].filter(a=>{
             const box=a.getBoundingClientRect()
             return box.width<43 || box.height<43 || box.left<0 || box.right>innerWidth
        }).map(a=>a.innerText)"""
        )
        assert not bad, (w, bad)
    p.evaluate("location.hash='#flights?s=2&p=999&y=foo'")
    p.wait_for_function("document.querySelector('#flight-cards select').value==='2'")
    assert selected() == ["2", "8", "0"]


def run(browser, root, output):
    errors = []
    url = (root / "campus-ride" / "visits.html").as_uri()
    p = browser.new_page(offline=True, viewport={"width": 1320, "height": 798})
    requested = []
    p.on("request", lambda req: requested.append(req.url))
    p.on("pageerror", lambda problem: errors.append(str(problem)))
    p.on("requestfailed", lambda req: errors.append(req.url))
    p.goto(url)
    assert p.locator("#views a:visible").count() == 54

    def snap(name):
        if output:
            output.mkdir(exist_ok=True, parents=True)
            p.screenshot(path=str(output / (name + ".jpg")), quality=89)

    assert not any(u.endswith("/site.js") for u in requested)
    snap("photos")
    p.select_option("#view", "图书馆")
    assert p.locator("#views a:visible").count() == 12
    snap("library")
    p.select_option("#view", "")
    assert p.evaluate("""async()=>{
          const img=new Image()
          img.src='visits.webp'
          await img.decode()
          const tiles=[...document.querySelectorAll("#views .photo")]
          return img.width*18*9===img.height*3*16 && tiles.every((t,i)=>
              Number(getComputedStyle(t).getPropertyValue('--row'))===Math.floor(i/3)
              && getComputedStyle(t).backgroundSize==='300% 1800%'
              && parseFloat(getComputedStyle(t).getPropertyValue('--x'))===i%3*50)
        }""")
    p.locator("#buildings-tab").click()
    p.wait_for_function("document.getElementById('number').textContent==='166 处'")
    assert [u.split("/")[-2] for u in requested if u.endswith("/site.js")] == list(
        SITES
    ), requested
    check(p, root)
    snap("all")
    for k, counts in [
        ("s", [30, 15, 1, 14]),
        ("p", [86, 29, 5, 52]),
        ("y", [50, 21, 1, 28]),
        ("", [166, 65, 7, 94]),
    ]:
        p.select_option("#school", k)
        for kind, n in zip(["", "classroom", "library", "dorm"], counts):
            p.select_option("#kind", kind)
            assert p.locator("#build-list li:visible").count() == n
            assert p.locator("#number").inner_text() == f"{n} 处"
    p.locator("#clear-buildings").click()
    for q, n in [
        ("瀚思楼", 1),
        ("三系楼", 1),
        ("五系楼", 1),
        ("PN结", 1),
        ("教学组团", 1),
        ("主楼北门", 1),
        ("麦思威", 1),
        ("119自习室", 1),
        ("观通堂", 1),
        ("求知荐读", 1),
        ("紫金港 三楼书库", 1),
        ("主馆中庭", 1),
        ("晓风书屋", 1),
        ("成均苑", 2),
        ("100报告厅", 2),  # Also matches the chemistry hall C100.
        ("东方论坛", 1),
        ("经济学院", 1),
        ("博古架", 1),
        ("紫金港 旋梯", 1),
        ("农医馆露台", 1),
        ("玉泉馆借阅大厅", 1),
        ("两层书库", 1),
        ("独立研修室", 1),
        ("北窗阅览区", 1),
        ("玻璃自习室", 1),
        ("海纳苑", 6),
        ("215报告厅", 1),
        ("新和成化学楼", 1),
        ("海纳苑草坪", 1),
        ("和同苑6幢", 1),
        ("C100", 1),
        ("智云", 1),
        ("地学院", 1),
        ("玉泉 国际教育大楼", 1),
        ("玉泉 单人间", 1),
        ("曹光彪", 2),
        ("周亦卿", 1),
        ("主馆东门", 1),
        ("主馆西门", 1),
        ("图书馆后门", 1),
        ("馆后花园", 1),
        ("玉泉 七教", 1),
        ("玉泉 八角厅", 1),
        ("光学演示", 1),
        ("紫金港剧场", 1),
        ("东六教学楼", 1),
        ("沙河二教", 1),
        ("玉湖5舍", 1),
        ("学生十五舍", 1),
        ("玉泉 ５０１", 1),
        ("紫金港 单人间", 5),
        ("沙河 室内卫浴", 13),
        ("沙河 六人间", 13),
        ("沙河 3人间", 13),
        ("欣苑2幢三人间", 1),
        ("三人间独卫", 0),
        ("带阳台", 32),
        ("玉泉 阳台", 11),
        ("五人间 阳台", 1),
        ("沙河 三人间 室内卫浴", 0),
        ("不存在的建筑", 0),
    ]:
        p.fill("#q", q)
        actual = p.locator("#build-list li:visible")
        assert actual.count() == n, (q, actual.all_text_contents())
        assert p.locator("#busy").is_visible() == (n == 0)
    p.locator("#clear-buildings").click()
    p.select_option("#kind", "dorm")
    assert p.locator("#dorm-tools").is_visible()
    p.select_option("#facility", "shared")
    assert p.locator("#build-list a.sample:visible").count() == 13
    assert p.locator('#build-list a.sample:visible[href*="sample=triple"]').count() == 13
    p.fill("#q", "欣苑2栋 三人间")
    assert p.locator('#build-list li:visible .entry[href*="sample=triple"]').count() == 1
    assert p.locator("#build-list a.sample:visible").count() == 0
    p.select_option("#beds", "4")
    assert p.locator("#build-list li:visible").count() == 0
    p.fill("#q", "")
    assert p.locator("#build-list a.sample:visible").count() == 0
    for beds, facility, expected, sample in [
        ("", "balcony", 32, None),
        ("", "laundry", 14, None),
        ("", "suite", 2, None),
        ("5", "balcony", 1, None),
        ("1", "", 6, "single"),
        ("6", "private", 13, "six"),
        ("3", "private", 0, None),
        ("6", "shared", 0, None),
        ("3", "shared", 16, "triple"),
    ]:
        p.select_option("#beds", beds)
        p.select_option("#facility", facility)
        entries = p.locator("#build-list li:visible .entry")
        assert entries.count() == expected, (beds, facility, entries.all_text_contents())
        if sample:
            links = entries.evaluate_all(
                "as=>as.map(a=>new URL(a.href).searchParams.get('sample'))"
            )
            assert (
                links.count(sample) == {"single": 5, "triple": 13, "six": 13}[sample]
            ), links
    p.reload()
    p.wait_for_selector("#build-list li:visible")
    assert p.input_value("#beds") == "3" and p.input_value("#facility") == "shared"
    assert p.locator("#build-list li:visible").count() == 16
    p.locator("#clear-buildings").click()
    assert p.locator("#dorm-tools").is_hidden()
    p.select_option("#kind", "library")
    snap("libraries")
    p.fill("#q", "观通堂")
    p.wait_for_function("decodeURIComponent(location.hash).includes('q=观通堂')")
    saved = p.evaluate("location.href")
    p.reload()
    p.wait_for_selector("#build-list li:visible")
    assert p.url == saved and p.locator("#build-list li:visible").count() == 1, (
        p.url,
        saved,
        p.input_value("#q"),
        p.locator("#build-list li:visible").count(),
    )
    p.locator("#photos-tab").click()
    p.select_option("#campus", "沙河")
    p.select_option("#view", "宿舍样板间")
    assert p.locator("#views a:visible").count() == 3
    assert p.locator('#views a[href*="view=bunk"]:visible').count() == 1
    p.select_option("#view", "食堂")
    assert p.locator("#views a:visible").count() == 1
    assert "trail=life" in p.locator("#views a:visible").get_attribute("href")
    p.go_back()
    p.wait_for_selector("#build-list li:visible")
    assert p.locator("#build-list li:visible").count() == 1
    assert p.input_value("#q") == "观通堂"
    p.locator("#clear-buildings").click()
    widths = [(320, 568), (390, 844), (680, 930), (844, 390), (1040, 721), (1366, 825)]
    for w, h in widths:
        p.set_viewport_size({"width": w, "height": h})
        p.emulate_media(color_scheme="dark" if w in (390, 1040) else "light")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), w
        bad = p.evaluate(
            """()=>[...document.querySelectorAll('#build-list a, #build-filters select')].filter(a=>{
             const box=a.getBoundingClientRect()
             return box.width<43 || box.height<43 || box.left<0 || box.right>innerWidth
        }).map(a=>a.innerText)"""
        )
        assert not bad, (w, bad[:5])
        p.select_option("#kind", "library")
        snap("lib" + str(w))
        p.fill("#q", "六人间")
        p.select_option("#kind", "dorm")
        snap("dorm" + str(w))
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        p.select_option("#beds", "6")
        p.select_option("#facility", "private")
        assert p.locator("#build-list li:visible .entry[href*='sample=six']").count() == 13
        snap("samples" + str(w))
        p.locator("#clear-buildings").click()
    p.locator("#walks-tab").click()
    p.wait_for_selector("#walk-cards a:visible")
    for i, (folder, stop) in enumerate(zip(SITES, (20, 95, 2))):
        entry = p.locator("#walk-cards a").nth(i)
        assert query(entry.evaluate("e=>e.href"), folder) == {
            "mode": "walk",
            "stop": str(stop),
            "trail": "rooms",
        }
    assert p.locator("#walk-cards li").count() == 14
    p.reload()
    p.wait_for_function("document.querySelectorAll('#walk-cards a').length===3")
    for w, h in widths:
        p.set_viewport_size({"width": w, "height": h})
        p.emulate_media(color_scheme="dark" if w in (390, 1040) else "light")
        snap("walk" + str(w))
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), w
        for node in p.locator(".switch a,#walk-cards a").all():
            bb = node.bounding_box()
            assert (
                bb
                and bb["width"] > 43
                and bb["height"] >= 43
                and bb["x"] + bb["width"] <= w + 0.5
            ), (w, bb)
    p.locator("#open-walk").click()
    p.wait_for_selector("#ground-cards a:visible")
    assert p.url.endswith("#walks?trail=grounds")
    assert not p.locator("#walk-cards").is_visible()
    assert p.locator("#ground-cards li").count() == 14
    for i, (folder, stop) in enumerate(zip(SITES, (48, 117, 8))):
        entry = p.locator("#ground-cards a").nth(i)
        assert query(entry.evaluate("e=>e.href"), folder) == {
            "mode": "walk",
            "stop": str(stop),
            "trail": "grounds",
        }
    circuits = {
        "life": (
            "life-cards",
            ((10, 26, 45, 27, 30), (16, 84, 72, 81, 90), (35, 50, 15, 33, 70, 34)),
        ),
        "courts": (
            "court-cards",
            ((51, 50, 13, 52, 53, 12), (120, 121, 122, 123), (12, 26, 31, 32, 36)),
        ),
        "grounds": (
            "ground-cards",
            ((48, 47, 49, 46, 29), (117, 51, 118, 119), (8, 29, 75, 37, 69)),
        ),
        "rooms": ("walk-cards", ((20, 17, 1, 2, 4), (95, 46, 9, 8), (2, 4, 27, 14, 56))),
    }
    for route, (panel, lists) in circuits.items():
        p.locator(
            {
                "grounds": "#open-walk",
                "courts": "#court-walk",
                "rooms": "#rooms-walk",
                "life": "#life-walk",
            }[route]
        ).click()
        for i, (folder, stops) in enumerate(zip(SITES, lists)):
            card = p.locator(f"#{panel} article").nth(i)
            for j, stop in enumerate(stops):
                button = card.locator("li button").nth(j)
                button.click()
                assert button.get_attribute("aria-pressed") == "true"
                assert card.locator("li button[aria-pressed=true]").count() == 1
                assert button.locator("span").inner_text() in card.locator("a").inner_text()
                assert query(card.locator("a").evaluate("a=>a.href"), folder) == {
                    "mode": "walk",
                    "stop": str(stop),
                    "trail": route,
                }
        p.reload()
        p.wait_for_selector(f"#{panel} a:visible")
        for i, (folder, stops) in enumerate(zip(SITES, lists)):
            card = p.locator(f"#{panel} article").nth(i)
            assert query(card.locator("a").evaluate("a=>a.href"), folder)["stop"] == str(
                stops[-1]
            )
    p.locator("#open-walk").click()
    p.wait_for_selector("#ground-cards a:visible")
    p.reload()
    p.wait_for_selector("#ground-cards a:visible")
    assert p.evaluate("""async()=>{
        const im=new Image()
        im.src="grounds.webp"
        await im.decode()
        return im.naturalWidth*9===im.naturalHeight*3*16
    }""")
    for w, h in widths + [(568, 320), (780, 360)]:
        p.set_viewport_size({"width": w, "height": h})
        snap("grounds" + str(w))
        assert p.evaluate("""()=>{
          const ok=e=>{const r=e.getBoundingClientRect()
            return r.width>=43&&r.height>=43&&r.left>=0&&r.right<=innerWidth+.5}
          return document.documentElement.scrollWidth<=innerWidth+1&&
            [...document.querySelectorAll('#walk-tabs a,#ground-cards a,#ground-cards button')].every(ok)
        }"""), w
    p.locator("#rooms-walk").click()
    p.wait_for_selector("#walk-cards a:visible")
    assert not any(u.endswith("flights.webp") for u in requested)
    flights(p, widths, snap)
    assert any(u.endswith("flights.webp") for u in requested)
    assert p.evaluate("!window.site && !window.Campus && !document.querySelector('canvas')")
    assert not any("/assets/" in u or "three.min.js" in u for u in requested), requested
    assert not errors, errors
    p.close()
    p = browser.new_page(offline=True, java_script_enabled=False)
    p.goto(url)
    assert p.locator("#views a:visible").count() == 54
    assert not p.locator(".switch:visible,.tools:visible").count()
    p.close()
    print(
        "166 buildings, 539 links, 12 walks, 59 origins, 60 air/walk pairs, aliases, 10 layouts, back/reload, gallery fallback OK"
    )


if __name__ == "__main__":
    opt = argparse.ArgumentParser(description=__doc__)
    opt.add_argument("--output", type=Path)
    opt.add_argument("--root", type=Path, default=ROOT)
    a = opt.parse_args()
    with sync_playwright() as tool:
        browser = tool.chromium.launch(channel="chromium")
        run(browser, a.root.resolve(), a.output)
        browser.close()
