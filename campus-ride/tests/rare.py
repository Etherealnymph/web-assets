"""Visit the Ancient Books Library and the three tiers of its bookshop."""

import argparse
from math import dist
from pathlib import Path

from journey import ARGS, open_scene, sync_playwright
from interiors import OBSERVER, hold_until, touch_model, REACH
from forecourts import photo


def rare(b, folder):
    c, p, err = open_scene(
        b, "zju-zijingang", 1104, 668, True, "?mode=walk&stop=51&time=day&season=summer"
    )
    p.evaluate(OBSERVER)
    k = p.keyboard

    def shot(name):
        p.wait_for_timeout(433)
        print(
            name,
            p.evaluate(
                "[trace.mode,trace.hall?.layout,trace.hall?.pos?.toArray(),trace.hall?.readers.length]"
            ),
            flush=True,
        )
        photo(p, folder, name)

    def seat(name, angle):
        k.press("e")
        p.wait_for_function("trace.hall.reading")
        shot(name)
        assert abs(p.evaluate("trace.hall.seatYaw") - angle) < 0.01
        p.wait_for_function(
            """()=>{
          const h=trace.hall
          const book=Campus.vec(h.pos.x+.751*Math.sin(h.seatYaw),h.pos.y-.687,h.pos.z-.751*Math.cos(h.seatYaw))
          const q=book.project(h.cam)
          return Math.abs(q.x)<.15&&Math.abs(q.y)<.21
        }""",
            timeout=5100,
        )
        page = p.evaluate("trace.hall.page")
        k.press("l")
        p.wait_for_function("n=>trace.hall.page!==n", arg=page)
        k.press("e")
        p.wait_for_function("!trace.hall.reading")

    try:
        p.wait_for_function("trace.mode==='walk'")
        front = p.evaluate("trace.p.toArray()")
        shot("door")
        hold_until(p, "w", "trace.hall?.layout==='zjuRareReading'")
        shot("reading")
        assert p.evaluate("trace.hall.readers.length===12")
        hold_until(p, "w", "trace.hall.pos.z<1.53")
        shot("cabinet")
        touch_model(p, [-0.298, 3.13, -5.418])
        p.wait_for_function("trace.hall.annex?.title==='晓风书屋'", timeout=7800)
        shot("store")
        assert p.evaluate("trace.hall.readers.length===11")
        hold_until(p, "w", "trace.hall.pos.z<7.25")
        shot("steps")
        hold_until(p, "d", "trace.hall.pos.x>4.94")
        assert p.evaluate("trace.hall.pos.y>2.63")
        shot("upper")
        seat("mat", -1.57079633)
        shot("stand")
        k.press("v")
        p.wait_for_function("trace.hall.layout==='zjuRareReading'")
        seat("desk", 0)
        k.press("v")
        p.wait_for_function("trace.hall.layout==='zjuBookshop'")
        hold_until(p, "w", "trace.hall.pos.z<1.82")
        shot("aisle")
        hold_until(p, "a", "trace.hall.pos.x< -1.654")
        seat("west", 1.57079633)
        k.press("v")
        p.wait_for_function("!trace.hall.annex")
        k.press("i")
        p.wait_for_function("trace.mode==='walk'")
        shot("return")
        assert not err, err
        print("outside", front, p.evaluate("trace.p.toArray()"))
    except Exception:
        print(err[:3], flush=True)
        shot("failure")
        raise
    finally:
        c.close()


def south_walk(b, folder):
    c, p, err = open_scene(
        b, "zju-zijingang", 1080, 658, True, "?mode=walk&stop=117&time=day&season=summer"
    )
    p.evaluate(OBSERVER)
    k = p.keyboard

    def pos():
        return p.evaluate("trace.p.toArray()")

    def view(name, delay=573):
        p.wait_for_timeout(delay)
        print(name, pos(), flush=True)
        photo(p, folder, name)

    def drone():
        pt = pos()
        k.press("u")
        p.wait_for_function("trace.mode==='air'")
        hold_until(p, "e", "trace.p.y>43", timeout=27600)
        view("roof")
        k.press("t")
        view("garden", 1530)
        k.press("u")
        p.wait_for_function("trace.mode==='walk'")
        assert dist(pt, pos()) < 0.37

    try:
        p.wait_for_function("trace.mode==='walk'")
        view("avenue")
        drone()
        k.down("Shift")
        for z, name in [
            (596, "trees"),
            (586, "moon"),
            (578, "gazebo"),
            (572.3, "rails"),
            (564, "white"),
        ]:
            hold_until(p, "w", f"trace.p.z<{z}", timeout=22700)
            view(name)
            if name == "rails":
                assert pos()[1] > 1.92, pos()
        k.up("Shift")
        hold_until(p, "w", "trace.hall?.layout==='zjuRareReading'", timeout=20500)
        view("center")
        k.press("v")
        p.wait_for_function("trace.hall.layout==='zjuBookshop'")
        view("spring")
        for i in range(4):
            k.press("j")
            view("window" + str(i), 1330)
        k.press("i")
        p.wait_for_function("trace.mode==='walk'")
        view("doorback")
        assert not err, err
    except Exception:
        print(err[:3], flush=True)
        view("failed")
        raise
    finally:
        c.close()


def flip(p):
    p.wait_for_function(
        """()=>{
      const h=trace.hall
      if(!h.reading)return false
      // A narrow camera intentionally centres the typeset right leaf.
      // Check the printed area using the book's own orientation.
      const u=Math.max(0,Math.min(1,(.94-innerWidth/innerHeight)/.25))*.224
      const c=Math.cos(h.seatYaw),s=Math.sin(h.seatYaw)
      const x=Campus.vec(h.pos.x+.751*s+u*c,h.pos.y-.687,h.pos.z-.751*c+u*s).project(h.cam)
      return Math.abs(x.x)<.13&&Math.abs(x.y)<.16
    }""",
        timeout=9000,
    )
    old = p.evaluate("trace.hall.page")
    for dx in [0.169, -0.108]:
        pt = p.evaluate(
            """a=>{
          const h=trace.hall,t=h.seatYaw
          return [h.pos.x+.751*Math.sin(t)+a*Math.cos(t), h.pos.y-.683,
                  h.pos.z-.751*Math.cos(t)+a*Math.sin(t)]
        }""",
            dx,
        )
        touch_model(p, pt)
        p.wait_for_function(
            """([n,k])=>trace.hall.page===(n+k)%site.chapters.concat(site.places).length""",
            arg=[old, int(dx > 0)],
            timeout=5300,
        )


def economics(b, folder):
    c, p, err = open_scene(
        b, "zju-zijingang", 1096, 681, True, "?mode=walk&stop=119&season=autumn&time=day"
    )
    p.evaluate(OBSERVER)
    k = p.keyboard

    def shot(name):
        p.wait_for_timeout(617)
        print(
            name,
            p.evaluate("[trace.mode,trace.hall?.pos?.toArray(),trace.hall?.seatYaw]"),
            flush=True,
        )
        photo(p, folder, name)

    try:
        p.wait_for_function("trace.mode==='walk'")
        shot("westhall")
        k.down("Shift")
        try:
            hold_until(p, "w", "trace.hall?.layout==='economics'", timeout=23400)
        finally:
            k.up("Shift")
        shot("lounge")
        assert not p.evaluate(REACH), p.evaluate(REACH)
        assert p.evaluate("trace.hall.readers.length===24")
        hold_until(p, "w", "trace.hall.pos.z<6.988")
        hold_until(p, "d", "trace.hall.pos.x>2.661")
        shot("corner")
        p.locator("#seat").tap()
        flip(p)
        shot("read")
        p.locator("#seat").tap()
        hold_until(p, "a", "trace.hall.pos.x<.281")
        hold_until(p, "w", "trace.hall.pos.z<1.476")
        shot("window")
        p.locator("#lesson").tap()
        flip(p)
        p.locator("#seat").tap()
        k.press("i")
        p.wait_for_function("trace.mode==='walk'")
        shot("outside")
        assert not err, err
    except Exception:
        print(err[:3], flush=True)
        shot("failed")
        raise
    finally:
        c.close()


def responsive(b, folder):
    """Launch directly into the side room, read both ways, and leave."""
    c, p, errors = open_scene(
        b,
        "zju-zijingang",
        390,
        844,
        True,
        "?mode=inside&room=晓风书屋&time=day&season=autumn",
    )
    p.evaluate(OBSERVER)
    loc = p.locator
    try:
        p.wait_for_function("trace.hall?.layout==='zjuBookshop'")
        assert not p.evaluate(REACH), p.evaluate(REACH)
        for w, h in [(390, 844), (320, 568), (568, 320), (844, 390), (1120, 655)]:
            p.set_viewport_size({"width": w, "height": h})
            p.wait_for_timeout(353)
            photo(p, folder, f"bookshop-{w}")
            for tag in ["#seat", "#lesson", "#hall-floor", "#lamp", "#switch"]:
                assert loc(tag).evaluate("""el=>{
                    const r=el.getBoundingClientRect()
                    return r.width>=34 && r.height>=32 && r.left>=-1 && r.right<=innerWidth+1 &&
                      el.contains(document.elementFromPoint(r.x+.5*r.width,r.y+.5*r.height))
                }"""), (w, tag, loc(tag).bounding_box())
            loc("#seat").tap()
            flip(p)
            photo(p, folder, f"book-{w}")
            loc("#seat").tap()
            prev = loc("#lamp").inner_text()
            loc("#lamp").tap()
            assert loc("#lamp").inner_text() != prev
            loc("#lamp").tap()
        loc("#hall-floor").tap()
        p.wait_for_function("trace.hall.layout==='zjuRareReading'")
        assert loc("#landmark").inner_text() == "古籍图书馆"
        assert not p.evaluate(REACH), p.evaluate(REACH)
        loc("#switch").tap()
        p.wait_for_function("trace.mode==='walk'")
        p.wait_for_function("trace.p.z>552 && trace.p.z<567")
        loc("#switch").tap()
        p.wait_for_function("trace.mode==='ride'")
        assert not errors, errors
        print(
            "Xiaofeng launch, 5 sizes, touch both pages, lamps, exit via south door OK",
            flush=True,
        )
    except Exception:
        print(
            errors[:3],
            p.evaluate("[trace.mode,trace.hall?.layout,trace.hall?.pos.toArray()]"),
        )
        photo(p, folder, "mobile-failed")
        raise
    finally:
        c.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--photos", type=Path)
    parser.add_argument("--stop", type=int, choices=(51, 117, 119))
    parser.add_argument("--responsive", action="store_true")
    opts = parser.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        if not opts.responsive:
            for number, go in [(119, economics), (117, south_walk), (51, rare)]:
                if opts.stop in (number, None):
                    go(b, opts.photos)
        if opts.responsive or opts.stop is None:
            responsive(b, opts.photos)
        b.close()
