"""Exercise Shahe, Zijingang and Yuquan entrances in offline Chromium.

All visits use the map, visible controls and real keyboard / touch events.
Read-only probes observe the selected hall, seat and collision field.
"""

import argparse
from math import dist

from journey import ARGS, FOLDERS, open_scene, sync_playwright

SCENES = FOLDERS[3:]
TYPES = ("classroom", "library", "dorm")
EXPECTED = dict(zip(SCENES, [(15, 1, 14), (29, 5, 52), (21, 1, 28)]))
QUERIES = dict(
    zip(
        SCENES,
        [
            {
                "瀚思楼": 1,
                "图书馆后门": 1,
                "欣苑２栋": 1,
                "室内卫浴": 13,
                "6人间": 13,
                "六人间 独卫": 13,
                "三人间独卫": 0,
                "欣苑二幢三人间": 1,
                "翰海": 1,
                "四楼阅览区": 1,
                "我爱成电": 1,
                "乒乓球场": 1,
                "学术交流中心": 1,
                "医学院楼": 1,
                "信软大厦附楼": 1,
                "玻璃黑板": 1,
                "三系楼": 1,
                "老五系": 1,
                "光电楼": 1,
                "主楼后门": 1,
                "主楼后花园": 1,
                "沙河西门": 1,
                "阳光餐厅": 1,
            },
            {
                "段永平": 4,
                "智慧教室": 2,
                "多屏研讨": 1,
                "围合研讨": 1,
                "方闻": 1,
                "基础馆": 1,
                "蒙民伟楼": 3,
                "海纳苑": 6,
                "成均苑": 3,
                "东方论坛": 1,
                "启真轩": 1,
                "晓风书屋": 1,
                "智云": 1,
                "C100": 1,
                "心理系": 1,
                "旋转楼梯": 1,
                "农医馆露台": 1,
                "玻璃自习室": 1,
                "蓝田３": 1,
                "银泉学园二舍": 1,
                "银泉1号楼": 1,
                "蓝田学园三舍": 1,
                "云峰学园": 10,
                "休闲餐厅": 1,
                "咏曼阁": 1,
                "紫金港剧场": 1,
                "求是讲堂": 1,
                "主馆东门": 1,
                "主馆西门": 1,
                "黑天鹅": 1,
                "蓝色浮桥": 1,
                "铜门楼": 1,
                "惟学长廊": 2,
                "青溪一舍": 1,
                "五人间": 1,
                "五人间 阳台": 1,
                "澄月 单人间": 4,
                "A型": 13,
                "B型": 14,
                "C型": 1,
                "D型": 6,
                "学生文化长廊": 2,
                "李摩西楼": 1,
                "观通堂": 1,
                "单人间": 5,
            },
            {
                "机械学院": 1,
                "八角厅": 1,
                "光电学院": 1,
                "凸透镜": 1,
                "教7-304": 1,
                "教四119": 1,
                "麦思威": 1,
                "应答器": 1,
                "信电学院": 1,
                "第11教": 1,
                "学生32舍": 1,
                "玉泉学生32舍": 1,
                "117演讲厅": 1,
                "永谦小剧场": 1,
                "逸夫工商楼": 1,
                "机械电子学系": 1,
                "报刊阅览室": 1,
                "双人套间": 2,
                "竺可桢国际教育大楼": 1,
                "曹光彪": 3,
                "第四食堂": 1,
                "周亦卿": 1,
                "茶园": 1,
                "外阳台": 11,
                "洗衣房": 14,
                "学生8舍 带阳台": 1,
            },
        ],
    )
)

OBSERVER = """()=>{
    const draw = Campus.Hall.prototype.paint
    Campus.Hall.prototype.paint = function(...args) {
        window.trace.hall = this
        // An enclosed room can skip rendering the exterior scene.
        window.trace.mode = TourUI.main.dataset.mode
        return draw.apply(this, args)
    }
}"""

# Every approach has to work facing the door and in the direction of its normal.
WALK = """()=>{
    const f = trace.ground, places = [...site.chapters, ...site.places]
    return (site.entryOptions || site.rooms).flatMap(r => {
        const [id, name, x, z, theta] = r, [,,u,v] = places[id]
        const start = f.nearest(u,v)
        for(const yaw of [theta, Math.atan2(x-start.x, start.z-z)]) {
            const pt=start.clone(), dx=.154*Math.sin(yaw), dz=-.154*Math.cos(yaw)
            let entered=false
            for(let j=0; j<170; j++){
                f.walk(pt,dx,dz)
                const near=Campus.nearby(site,pt,r)
                if(near && Campus.crossed(near,pt,dx,dz)){
                    entered=near===r
                    break
                }
            }
            if(!entered)return [name]
        }
        return []
    })
}"""

# Flood a 16 cm grid using the same collision margin as a walking player.
# No test moves the game's avatar. At least one route must reach each side
# room and the far end of the main room from the corridor.
REACH = """()=>{
    const H=trace.hall, F=H.field
    if(H.wing){
        const w=H.wing,p=w.plan,failures=[],seen=new Set(),todo=[w.startGate.node]
        for(let i=0;i<todo.length;i++){
            const n=todo[i]
            if(seen.has(n.id))continue
            seen.add(n.id)
            for(const {next} of n.links){
                if(!w.pathFree(n.point,next.point)) failures.push('blocked '+n.id+' to '+next.id)
                else todo.push(next)
            }
        }
        if(seen.size!==w.waypoints.length)failures.push('disconnected gallery')
        for(let k=0;k<p.levels;k++){
            for(const d of w.destinations.filter(t=>t.k===k)){
                if(!seen.has(d.node.id))failures.push(d.name+' unreachable')
                const occupied=p.type==='library'?H.readers.some(a=>Math.abs(a[3]-k*p.pitch)<.01)
                    : H.seats.some(a=>a[4]===d.id&&Math.abs(a[3]-k*p.pitch)<.01)
                if(d.kind==='room'&&!occupied)failures.push(d.name+' no seat')
            }
        }
        return failures
    }
    const seen = new Set(), todo=[[0,64]]
    const goals = H.kind==='dorm' ? {bed:[0,-4], laundry:[-4,2],study:[8,3]}
      : H.layout==='shaheSalon' ? {lounge:[12,-9.87],rear:[0,-13.94],west:[-9,2.96],display:[-4,10.77],reading:[8.64,2.61],study:[17.11,1.88]}
      : H.layout==='yuquanStacks' ? {stair:[-5.48,5.53],aisle:[0,-2],window:[0,-12.8],east:[8.1,4],west:[-10.8,-2.37]}
      : H.layout==='agriAtrium' ? {stair:[6.47,5.43],stacks:[0,-8],hall:[0,1],desk:[-6.88,4.17]}
      : H.layout==='basicHall' ? {stair:[0,1],stacks:[-.6,-10.3],east:[9.4,4.43],study:[-8.4,-4.85],reading:[-8.42,4.8]}
      : H.venue?.style ? {stage:[0,H.venue.style==='vision'||H.place[6]===255623995?-5:-9],left:[-5.9,8.9],right:[5.9,8.9]}
      : H.layout==='economics'? {west:[-6.77,-1.36],reading:[0,-3.98],corner:[4,8.56]}
      : H.layout==='zjuRareReading'? {stacks:[0,-3.45],study:[4.69,8.51]}
      : H.layout==='zjuBookshop'? {glass:[0,-4.69],steps:[4.91,7.18]}
      : H.layout==='octagon'? {stage:[0,-15.2],atrium:[0,2],left:[-6.26,6],right:[6.26,6]}
      : H.layout==='yq304'? {front:[0,-4],rear:[0,4],window:[4.57,1.54]}
      : H.layout==='waterTheatre'? {stage:[0,-15.9],left:[-10.2,-6],right:[10.2,-6]}
      : H.layout==='qiushi'? {stage:[0,-13.5],left:[-8.34,-6],right:[8.34,-6]}
      : H.layout==='auditorium' ? {stage:[0,-12.5],left:[-8.55,-6],right:[8.55,-6]}
      : H.layout==='theatre'? {stage:[0,-12],left:[-6.4,-5],right:[6.4,-5]}
      : H.layout==='science'? {stage:[0,-9.5],left:[-9,-3],right:[9,-3]}
      : H.layout==='forum'? {front:[0,-7],left:[-4.9,-2],right:[4.9,-2]}
      : {main:[0,-2],reading:[9,3]}
    for(let j=0; j<todo.length; j++){
        const [i,k]=todo[j], x=i*.16, z=k*.16
        const id=i+k*256
        if(seen.has(id))continue
        seen.add(id)
        if(!F.allows(x,z))continue
        for(const [key,[u,v]] of Object.entries(goals)){
            if(Math.hypot(u-x,v-z)<1.92)delete goals[key]
        }
        if(!Object.keys(goals).length)break
        todo.push([i+1,k],[i-1,k],[i,k+1],[i,k-1])
    }
    return Object.keys(goals)
}"""


def wait(p, mode):
    p.wait_for_function(
        "mode=>trace.mode===mode && TourUI.main.dataset.mode===mode", arg=mode
    )


def approach(p, room):
    i, name = room[:2]
    p.locator("#map").tap()
    p.locator(f'[data-chapter="{i}"]').tap()
    p.locator("#toWalk").tap()
    wait(p, "walk")
    p.wait_for_function(
        "s=>document.getElementById('enter').innerText.includes(s)", arg=name
    )
    return p.evaluate("trace.p.toArray()")


def enter(p, room, forward=False):
    before = approach(p, room)
    if forward:
        p.keyboard.down("w")
        try:
            wait(p, "inside")
        finally:
            p.keyboard.up("w")
    else:
        p.touchscreen.tap(p.viewport_size["width"] // 2, p.viewport_size["height"] // 2)
        wait(p, "inside")
    assert p.locator("#landmark").text_content() == room[1], room
    assert p.locator("[data-mode=inside]").get_attribute("data-room") == room[5], room
    return before


def check_sample(p, folder):
    query, expected = {
        "uestc-shahe": ("欣苑2幢三人间", "triple"),
        "zju-zijingang": ("澄月5舍 单人间", "single"),
        "zju-yuquan": ("留学生宿舍 单人间", "single"),
    }[folder]
    p.locator("#map").tap()
    p.locator("#place-query").fill(query)
    assert p.locator("[data-chapter]:visible").count() == 1, query
    button = p.locator("#visits button")
    assert ("三人间" if expected == "triple" else "单人间") in button.inner_text()
    button.tap()
    wait(p, "inside")
    room = p.evaluate("trace.hall.residence")
    assert (
        room.get("sample") == expected if expected == "triple" else room.get("single")
    ), room
    p.keyboard.press("i")
    wait(p, "walk")
    print(folder, "map opens the requested sample", query, flush=True)


def check_filter(p, folder):
    loc = p.locator
    loc("#map").tap()
    query = loc("#place-query")
    visible = loc("[data-chapter]:visible")
    for word, n in QUERIES[folder].items():
        query.fill(word)
        assert visible.count() == n, (word, visible.all_text_contents())
    query.fill("没有这栋楼")
    assert loc("#no-results").is_visible() and loc("#selection").is_hidden()
    query.press("Escape")
    assert visible.count() == p.evaluate("site.chapters.length+site.places.length")
    for t, n in zip(TYPES, EXPECTED[folder]):
        loc(f'[data-type="{t}"]').tap()
        assert visible.count() == n, (t, visible.count(), n)
        for key in ["#chapter-list", "#visits button", "#toWalk"]:
            buttons = loc(key).all()
            assert buttons, key
            for button in buttons:
                box = button.bounding_box()
                assert box and box["height"] > 20 and box["x"] >= -1, (key, box)
                assert box["x"] + box["width"] <= p.viewport_size["width"] + 1, box
    p.keyboard.press("m")
    loc("#atlas").wait_for(state="hidden")


def controls(p, room):
    kind = room[5]
    enter(p, room, forward=True)
    loc = p.locator
    check = p.evaluate(REACH)
    assert not check, (room[1], check)
    if kind == "dorm" and p.evaluate("!!trace.hall.boarding"):
        loc("#lesson").tap()
        p.wait_for_function("!trace.hall.wing && trace.hall.lofts.length===4")
        assert not p.evaluate(REACH)
    label = loc("#lamp").text_content()
    loc("#lamp").tap()
    assert loc("#lamp").text_content() != label
    loc("#lamp").tap()
    loc("#seat").tap()
    assert loc("#seat").text_content() == "起身"
    if kind == "library":
        start = p.evaluate("trace.hall.page")
        loc("#lesson").tap()
        assert p.evaluate("trace.hall.page") != (start)
        p.keyboard.press("m")
        loc("#atlas[open]").wait_for()
        idx = loc("[data-chapter][aria-pressed=true]").get_attribute("data-chapter")
        assert int(idx) == p.evaluate("trace.hall.page")
        p.keyboard.press("m")
    elif kind == "dorm":
        loc("#lesson").tap()
        assert p.evaluate("trace.hall.closed && trace.hall.curtains.every(m=>m.visible)")
        loc("#lesson").tap()
        assert not p.evaluate("trace.hall.closed")
    else:
        loc("#lesson").tap()
        assert p.evaluate("trace.hall.lesson===1")
    loc("#seat").tap()
    loc("#switch").tap()
    wait(p, "walk")


def hold_until(p, key, condition, timeout=13000):
    p.keyboard.down(key)
    try:
        p.wait_for_function(condition, timeout=timeout)
    finally:
        p.keyboard.up(key)


def touch_model(p, target):
    # Project from the current unmodified camera and tap the rendered pixel.
    u, v = p.evaluate(
        """xyz=>{
        const v=Campus.vec(...xyz).project(trace.hall.cam)
        return [innerWidth*(v.x+1)*.5,innerHeight*(1-v.y)*.5]
    }""",
        target,
    )
    w, h = p.viewport_size.values()
    assert 0 < u < w and 0 < v < h, (target, u, v, w, h)
    p.touchscreen.tap(u, v)


def check_taps(p, rooms):
    p.set_viewport_size(dict(width=1080, height=698))
    room = next(r for r in rooms if r[5] == "dorm")
    enter(p, room)
    # Walk along the central aisle, then choose a chair by tapping its back.
    hold_until(p, "w", "trace.hall.pos.z<3.35")
    touch_model(p, [0.95, 0.73, 0.112])
    p.wait_for_function("!!trace.hall.seated", timeout=3500)
    assert p.evaluate("trace.hall.pos.x>1 && Math.abs(trace.hall.pos.z-.112)<.02")
    p.wait_for_timeout(220)
    touch_model(p, [2.22, 0.99, 0.048])
    p.locator("#atlas[open]").wait_for(timeout=3500)
    assert p.locator("[data-chapter][aria-pressed=true]").get_attribute(
        "data-chapter"
    ) == str(room[0])
    p.keyboard.press("m")
    p.keyboard.press("e")
    hold_until(p, "w", "trace.hall.pos.z< -1.52")
    touch_model(p, [2.25, 1.98, -5.51])
    p.wait_for_function("trace.hall.closed", timeout=3500)
    touch_model(p, [0, 2.12, -5.51])
    p.wait_for_function("!trace.hall.closed", timeout=3500)
    # Turn around to see and use the exit sign without pressing the exit button.
    hold_until(p, "s", "trace.hall.pos.z>8.64")
    hold_until(
        p,
        "ArrowRight",
        "Campus.vec(0,0,-1).applyQuaternion(trace.hall.cam.quaternion).z>.986",
    )
    p.wait_for_timeout(240)
    touch_model(p, [0.43, 1.58, 11.523])
    wait(p, "walk")
    print(room[1], "precise chair, computer, curtain and exit taps OK", flush=True)


def check_corridor(p, rooms, folder):
    p.set_viewport_size(dict(width=1152, height=710))
    enter(p, next(r for r in rooms if r[5] == "classroom"))

    def panels():
        return p.evaluate("""()=>trace.hall.scene.children
            .filter(o=>o.userData.kind==='exhibit')
            .map(o=>[o.position.toArray(),o.userData.exhibit])""")

    if folder == "zju-yuquan":
        points = panels()
        assert len(points) == 8
        touch_model(p, points[3][0])
        drawer = p.locator("#cabinet[open]")
        drawer.wait_for(timeout=5000)
        knob = drawer.locator("input")
        assert "调幅" in drawer.locator("h3").inner_text()
        titles = set()
        for j in range(12):
            titles.add(drawer.locator("h3").inner_text())
            knob.fill("22")
            reading = drawer.locator("output").inner_text()
            knob.fill("81")
            knob.press("ArrowRight")
            assert knob.input_value() == "82"
            assert drawer.locator("output").inner_text() != reading
            drawer.locator("#next-panel").tap()
        assert len(titles) == 12 and "调幅" in drawer.locator("h3").inner_text()
        assert knob.input_value() == "82"
        for w, h in [(390, 844), (844, 390), (320, 568), (568, 320)]:
            p.set_viewport_size(dict(width=w, height=h))
            drawer.locator("#change-wing").tap()
            assert drawer.evaluate(
                """e=>[e,...e.querySelectorAll('nav,.cap,.cabinet-body')].every(
                a=>a.scrollWidth<=a.clientWidth+1)"""
            ), (w, h)
            knob.fill("71")
            drawer.locator("#prev-panel").tap()
        p.keyboard.press("Escape")
        drawer.wait_for(state="hidden")
        p.set_viewport_size(dict(width=1152, height=710))
        p.locator("#open-gallery").tap()
        drawer.wait_for()
        p.keyboard.press("v")
        drawer.wait_for(state="hidden")
        p.keyboard.press("v")
        drawer.wait_for()
        title = drawer.locator("h3").inner_text()
        p.keyboard.press("ArrowLeft")
        assert drawer.locator("h3").inner_text() != title
        p.keyboard.press("v")
        drawer.wait_for(state="hidden")
        p.keyboard.press("i")
        wait(p, "walk")
        enter(p, next(r for r in rooms if r[1] == "第二教学大楼"))
        print("Yuquan science and historical exhibits, sliders and keyboard OK", flush=True)
    dest, metadata = panels()[-1]
    touch_model(p, dest)
    p.locator("#atlas[open]").wait_for(timeout=5000)
    selected = p.locator("[data-chapter][aria-pressed=true]").get_attribute("data-chapter")
    assert selected == str(metadata["stop"]), (selected, metadata)
    p.keyboard.press("m")
    p.keyboard.press("i")
    wait(p, "walk")
    print(folder, "corridor map OK", flush=True)


def test_lawn(p):
    """The central steps should stop the walker, leaving two open side paths."""
    p.set_viewport_size(dict(width=1100, height=694))
    p.locator("#map").tap()
    p.locator("#place-query").fill("图书馆前草坪")
    p.locator("#toWalk").tap()
    wait(p, "walk")
    local = "Campus.doorLocal([0,'',-60.85,164.49,-1.2125],trace.p.x,trace.p.z)"
    hold_until(p, "w", local + "[1]<2.92")
    p.keyboard.down("w")
    p.wait_for_timeout(650)
    p.keyboard.up("w")
    u, v = p.evaluate(local)
    assert abs(u) < 1 and 1.98 < v < 2.92, (u, v)
    for key, side in [("d", 1), ("a", -1)]:
        hold_until(p, "s", local + "[1]>4.43")
        hold_until(p, key, local + f"[0]*{side}>3.42")
        hold_until(p, "w", local + "[1]<-.54")
        assert p.evaluate(local)[0] * side > 2.49
    print("Yuquan library lawn, pedestal collision and both paths OK", flush=True)


def test_shahe_samples(p, rooms):
    """Switch examples in the actual dorm. The six-bed washroom is entered
    through the bedroom, the other two from the shared corridor."""
    p.set_viewport_size(dict(width=1096, height=680))
    room = next(r for r in rooms if r[1] == "欣苑2幢")
    before = enter(p, room)
    switch = p.locator("#hall-floor")
    assert switch.inner_text() == "看三人间"

    def check(n):
        p.wait_for_function("n=>trace.hall.residence.beds===n", arg=n)
        assert p.evaluate("trace.hall.seats.length") == n
        assert not p.evaluate(REACH)
        corridor, side = p.evaluate(
            "[trace.hall.field.allows(-4,6.61), trace.hall.field.allows(-2.71,5.52)]"
        )
        assert corridor == (n != 6) and side == (n == 6)
        p.keyboard.press("l")
        p.wait_for_function("trace.hall.closed")
        p.keyboard.press("l")
        p.wait_for_function("!trace.hall.closed")

    check(4)
    touch_model(p, [0, 3.054, 6.791])
    check(3)
    hold_until(p, "w", "trace.hall.pos.z<.75")
    p.keyboard.press("e")
    p.wait_for_function("!!trace.hall.seated")
    p.keyboard.press("v")
    check(6)
    assert not p.evaluate("!!trace.hall.seated")
    hold_until(p, "w", "trace.hall.pos.z<5.746")
    hold_until(p, "a", "trace.hall.pos.x< -4.251")
    hold_until(p, "w", "trace.hall.pos.z<1.25")
    for width, height, n in [(320, 568, 4), (844, 390, 3), (390, 844, 6)]:
        p.set_viewport_size(dict(width=width, height=height))
        switch.tap(timeout=4500)
        check(n)
    p.keyboard.press("i")
    wait(p, "walk")
    assert dist(p.evaluate("trace.p.toArray()"), before) < 0.13
    p.set_viewport_size(dict(width=1040, height=621))
    print(
        room[1],
        "3, 4 and 6 beds, shared and in-room washing, signage, touch and return OK",
        flush=True,
    )


def test_residence(p, rooms, cheng):
    """Use actual doors, desks, window controls and map links in the new room types."""
    p.set_viewport_size(dict(width=1170, height=714))
    name = "澄月学园5舍" if cheng else "学生23舍"
    room = next(r for r in rooms if r[1] == name)
    before = enter(p, room)

    def check_room(layout):
        p.wait_for_function("key=>trace.hall.layout===key", arg=layout)
        assert not p.evaluate(REACH), layout
        hold_until(p, "w", "trace.hall.pos.z < -4.22", timeout=22000)
        p.keyboard.press("l")
        p.wait_for_function("trace.hall.closed")
        p.keyboard.press("l")
        p.wait_for_function("!trace.hall.closed")
        p.keyboard.press("e")
        p.wait_for_function("!!trace.hall.seated")
        p.wait_for_timeout(330)
        side = 1 if p.evaluate("trace.hall.pos.x") > 0 else -1
        if cheng:
            touch_model(p, [2.328 * side, 1.004, -3.88])
        else:
            touch_model(p, [1.78 * side, 1.112, -4.713])
        p.locator("#atlas[open]").wait_for(timeout=5000)
        assert p.locator("[data-chapter][aria-pressed=true]").get_attribute(
            "data-chapter"
        ) == str(room[0])
        p.keyboard.press("m")
        p.locator("#atlas").wait_for(state="hidden")

    switch = p.locator("#hall-floor")
    if cheng:
        assert switch.inner_text() == "看单人间"
        touch_model(p, [0, 3.053, 6.793])
        check_room("chengSingle")
        p.keyboard.press("v")
        p.wait_for_function("trace.hall.layout==='chengTwin' && !trace.hall.seated")
        for width, height, label in [(320, 568, "看单人间"), (844, 390, "看双人间")]:
            p.set_viewport_size(dict(width=width, height=height))
            assert switch.inner_text() == label
            switch.tap(timeout=3500)
        p.set_viewport_size(dict(width=1170, height=714))
        check_room("chengTwin")
    else:
        assert not switch.is_visible()
        check_room("suite")
    p.keyboard.press("e")
    hold_until(p, "s", "trace.mode==='walk'", timeout=23000)
    wait(p, "walk")
    assert dist(p.evaluate("trace.p.toArray()"), before) < 0.44
    print(name, "room types, desks, map and original door OK", flush=True)


def test_atrium(p):
    p.set_viewport_size(dict(width=1088, height=681))
    p.locator("#map").tap()
    p.locator("#place-query").fill("一食堂")
    p.locator("#toWalk").tap()
    wait(p, "walk")
    # Approach from the western steps and sit at a table near the middle.
    hold_until(p, "w", "trace.p.x>43.61")
    p.locator("#seat").tap(timeout=2500)
    p.wait_for_selector("[data-reading]")
    p.keyboard.press("l")
    p.keyboard.press("m")
    p.locator("#atlas[open]").wait_for()
    assert "二食堂" in p.locator("#spot").inner_text()
    p.keyboard.press("m")
    p.keyboard.press("e")
    p.wait_for_selector("[data-reading]", state="detached")
    # Continue through the main aisle and turn north to leave by the end door.
    hold_until(p, "w", "trace.p.x>46.94")
    hold_until(p, "a", "trace.p.z< -194", timeout=18000)
    p.keyboard.press("u")
    p.wait_for_function("trace.mode==='air' && trace.p.y>38")
    p.keyboard.press("t")
    p.wait_for_function("Campus.vec(0,0,-1).applyQuaternion(trace.q).y < -.996")
    p.keyboard.press("u")
    wait(p, "walk")
    print("Yuquan open dining hall through walk, seat, book and return OK", flush=True)


def test_auditorium(p):
    p.set_viewport_size(dict(width=1116, height=706))
    place = p.evaluate("site.rooms.find(r=>r[6]===161325273)")
    start = approach(p, place)
    p.touchscreen.tap(558, 353)
    wait(p, "inside")
    assert not p.evaluate(REACH)
    assert p.evaluate("trace.hall.seats.length===428")
    p.keyboard.press("e")
    p.wait_for_function("!!trace.hall.seated")
    p.wait_for_timeout(610)
    touch_model(p, [0, 3.71, -14.953])
    p.wait_for_function("trace.hall.lesson===1", timeout=3500)
    p.keyboard.press("m")
    p.locator("#atlas[open]").wait_for()
    assert p.locator("#spot").inner_text() == "东教文化长廊北口"
    p.keyboard.press("m")
    p.keyboard.press("e")
    hold_until(p, "w", "trace.hall.pos.z<-.53")
    p.keyboard.press("l")
    p.wait_for_timeout(280)
    touch_model(p, [1.098, 1.958, -2.878])
    p.wait_for_function("!!trace.hall.seated", timeout=3000)
    assert p.evaluate("trace.hall.lesson === 2 && Math.abs(trace.hall.pos.z+3.194)<.02")
    p.keyboard.press("k")
    p.keyboard.press("e")
    p.keyboard.press("k")
    hold_until(p, "w", "trace.hall.pos.z< -12.93")
    assert p.evaluate("trace.hall.pos.y>2.1")
    p.keyboard.press("i")
    wait(p, "walk")
    assert dist(p.evaluate("trace.p.toArray()"), start) < 0.05
    enter(p, place, True)
    hold_until(p, "s", "trace.mode==='walk'", timeout=10000)
    print(
        "Zijingang auditorium 428 places, rear seat, screen, stage and return OK",
        flush=True,
    )


def test_reading_room(p, folder, rooms):
    """Go upstairs from the library, read, and return via the correct doorway."""
    title = dict(zip(SCENES, ["四楼阅览区", "观通堂", "报刊阅览室"]))[folder]
    library = next(place for place in rooms if place[5] == "library")
    p.set_viewport_size(dict(width=1050, height=652))
    origin = enter(p, library)
    hold_until(p, "w", "trace.hall.pos.z<2.41")
    touch_model(p, [-0.298, 3.137, -5.384])
    p.wait_for_function("t=>trace.hall?.title===t", arg=title)
    assert p.locator("#landmark").inner_text() == title
    assert p.evaluate("trace.hall.targets.filter(t=>t.userData.kind==='guide').length===2")
    if title == "观通堂":
        # Traverse the right stair, the lower aisle and the opposite stair.
        hold_until(p, "d", "trace.hall.pos.x>5.813")
        hold_until(p, "w", "trace.hall.pos.z<4.16")
        assert 3.34 < p.evaluate("trace.hall.pos.y") < 3.98
        hold_until(p, "w", "trace.hall.pos.z<-.4")
        assert p.evaluate("trace.hall.field===trace.hall.levels.lower")
        hold_until(p, "a", "trace.hall.pos.x<2.81")
        hold_until(p, "w", "trace.hall.pos.z< -10.65")
        p.keyboard.press("e")
        p.wait_for_function("trace.hall.reading && trace.hall.pos.y<1.56")
        p.keyboard.press("l")
        p.keyboard.press("e")
        hold_until(p, "s", "trace.hall.pos.z>-.563")
        hold_until(p, "a", "trace.hall.pos.x< -5.817")
        hold_until(p, "s", "trace.hall.pos.z>9.63")
        assert p.evaluate(
            "trace.hall.field===trace.hall.levels.upper && trace.hall.pos.y>5.7"
        )
        p.keyboard.press("e")
        p.wait_for_function("trace.hall.reading && trace.hall.pos.y>5.6")
    else:
        hold_until(p, "w", "trace.hall.pos.z<2.21")
        if title == "报刊阅览室":
            target = p.evaluate(
                "trace.hall.scene.children.find(o=>o.userData?.issue===31).position.toArray()"
            )
            touch_model(p, target)
            p.wait_for_function("trace.hall.reading && trace.hall.page===31")
            p.keyboard.press("m")
            assert p.locator("#spot").text_content() == "碧玉池"
            p.keyboard.press("m")
        else:
            target = p.evaluate(
                "trace.hall.readers.filter(a=>a[1]<1.7).sort((a,b)=>a[0]**2+a[1]**2-b[0]**2-b[1]**2)[0]"
            )
            touch_model(p, [target[0], 0.861, target[1] - 0.754])
            p.wait_for_function("trace.hall.reading")
            assert (
                dist(target[:2], p.evaluate("[trace.hall.pos.x,trace.hall.pos.z]")) < 0.02
            )
        p.keyboard.press("e")
        hold_until(p, "w", "trace.hall.pos.z< -3.55")
    p.keyboard.press("v")
    p.wait_for_function("!trace.hall.annex && !trace.hall.reading")
    p.locator("#hall-floor").tap()
    p.wait_for_function("!!trace.hall.annex")
    hold_until(p, "s", "!trace.hall.annex")
    assert p.locator("#landmark").inner_text() == library[1]
    p.keyboard.press("i")
    wait(p, "walk")
    assert dist(p.evaluate("trace.p.toArray()"), origin) < 0.05
    for w, h in ((320, 568), (568, 320)):
        p.set_viewport_size(dict(width=w, height=h))
        p.locator("#map").tap()
        p.locator("#place-query").fill(title)
        link = p.locator(f'[data-place="{title}"]')
        key = link.bounding_box()
        assert (
            key
            and key["x"] >= 0
            and key["x"] + key["width"] <= w + 1
            and key["y"] + key["height"] <= h + 1
        ), key
        link.tap()
        wait(p, "inside")
        assert p.locator("#landmark").inner_text() == title
        p.locator("#hall-floor").tap()
        p.wait_for_function("!trace.hall.annex")
        p.locator("#switch").tap()
        wait(p, "walk")
    print(title, "library link, reading, floor change and exit OK", flush=True)


def test_courts(p):
    """Protect the two intersecting garden paths and the open north gallery."""
    blocked = p.evaluate("""()=>{
        const field=trace.ground, blocked=[]
        for(const [x,z,u,v] of [
            [58.19,43.811,58.19,73.48],
            [14.5,73.48,119,73.48],
            [74.36,103.51,74.36,57.34],
            [12.5,57.38,85.91,57.38]
        ]) {
            const steps=Math.ceil(Math.hypot(u-x,v-z)/.135)
            for(let i=0;i<=steps;i++){
                const X=x+(u-x)*i/steps, Z=z+(v-z)*i/steps
                if(!field.allows(X,Z,.542)){blocked.push([X,Z]); break}
            }
        }
        return blocked
    }""")
    assert not blocked, blocked
    p.locator("#map").tap()
    p.locator('[data-chapter="105"]').tap()
    p.locator("#toWalk").tap()
    wait(p, "walk")
    hold_until(p, "w", "trace.p.z>68", 21000)
    assert abs(p.evaluate("trace.p.x") - 58.19) < 0.421
    print(
        "Zijingang academy crossed north portico and checked both courtyard paths",
        flush=True,
    )


def test_library_steps(p, folder, rooms):
    """Check that a pedestrian leaves on the same landing even after changing floors."""
    p.set_viewport_size(dict(width=1024, height=623))
    primary = next(r for r in rooms if r[5] == "library")
    candidates = [primary]
    if folder in ("zju-zijingang", "uestc-shahe"):
        alt = p.evaluate("site.entryOptions.at(-1)")
        assert alt[1] == primary[1] and alt[0] != primary[0]
        # These are entrances to one building, not separate rooms in the filter.
        name = "主图书馆西门" if folder == "zju-zijingang" else "馆后花园"
        assert p.evaluate("[...site.chapters,...site.places][%d][0]" % alt[0]) == name
        start = approach(p, alt)
        for floor in [0, 1]:
            p.locator("#map").tap()
            p.locator(f'[data-chapter="{alt[0]}"]').tap()
            p.locator("#visits button").nth(floor).tap()
            wait(p, "inside")
            assert p.evaluate("trace.hall.place[0]") == alt[0]
            assert bool(p.evaluate("!!trace.hall.annex")) == bool(floor)
            p.keyboard.press("i")
            wait(p, "walk")
            assert dist(start, p.evaluate("trace.p.toArray()")) < 0.05
        print(name, "both library map buttons return to the same side", flush=True)
        if folder == "zju-zijingang":
            candidates.append(alt)
    for r in candidates:
        origin = enter(p, r, forward=True)
        p.keyboard.press("v")
        expect = {
            "zju-zijingang": "观通堂",
            "uestc-shahe": "四楼阅览区",
            "zju-yuquan": "报刊阅览室",
        }[folder]
        p.wait_for_function(
            "s=>document.getElementById('landmark').innerText===s", arg=expect
        )
        p.keyboard.press("i")
        wait(p, "walk")
        p.wait_for_timeout(360)
        x, y, z = p.evaluate("trace.p.toArray()")
        rise = (
            5 if folder == "uestc-shahe" else 4 if folder == "zju-yuquan" else 2
        ) * 0.144
        assert 1.8 < dist([x, z], r[2:4]) < 2.91, (x, y, z, r)
        assert abs(y - origin[1] - rise) < 0.098, (origin, x, y, z, r)
        print(
            r[1],
            r[0],
            "walked in, changed floors and returned",
            round(y - origin[1], 3),
            "m above approach",
            flush=True,
        )


def test_portico(p, rooms):
    p.set_viewport_size(dict(width=1024, height=623))
    main = next(place for place in rooms if place[1] == "沙河主楼")
    origin = approach(p, main)
    hold_until(p, "w", "trace.p.z<207.5")
    assert 0.61 < p.evaluate("trace.p.y") - origin[1] < 0.84
    hold_until(p, "w", "trace.mode==='inside'")
    wait(p, "inside")
    assert p.locator("#landmark").inner_text() == main[1]
    p.keyboard.press("i")
    wait(p, "walk")
    # A walking visitor leaves at the threshold, not the map's distant camera.
    x, y, z = p.evaluate("trace.p.toArray()")
    assert 1.8 < dist([x, z], main[2:4]) < 2.9 and y > 2.35, (x, y, z)
    print("Shahe main portico, step height, doorway and exit OK", flush=True)


def test_response_pad(p):
    seated = p.evaluate("trace.hall.pos.toArray()")
    # Standalone projection, physical radio pad, native button and hotkeys.
    touch_model(p, [1.49, 2.81, -5.626])
    p.wait_for_function("trace.hall.lessonView.chosen===0", timeout=4200)
    assert p.evaluate("!trace.hall.lessonView.correct")
    p.mouse.move(512, 315)
    p.mouse.down()
    p.mouse.move(571, 475, steps=9)
    p.mouse.up()
    p.wait_for_timeout(570)
    touch_model(p, [seated[0] + 0.167, 0.842, seated[2] - 0.634])
    pad = p.locator("#response-pad")
    pad.wait_for(timeout=4500)
    assert "再试" in pad.locator("p").inner_text()
    options = pad.locator('[role="group"] button')
    for i, (w, h, j) in enumerate([(320, 568, 1), (568, 320, 2), (390, 844, 0)]):
        p.set_viewport_size({"width": w, "height": h})
        p.wait_for_timeout(370)
        if i == 1:
            p.keyboard.press("3")
        else:
            options.nth(j).tap()
        assert p.evaluate("trace.hall.lessonView.completed") == i + 1
        assert options.nth(j).get_attribute("aria-pressed") == "true"
        assert pad.locator(".response-body").evaluate("""t=>{
            const r=t.getBoundingClientRect()
            const buttons=[...t.querySelectorAll('button')]
            return t.scrollHeight-t.clientHeight<2 && t.scrollWidth-t.clientWidth<2 &&
            buttons.every(b=>{
                const a=b.getBoundingClientRect()
                return a.top>=r.top && a.bottom<=r.bottom+.5 &&
                   b.contains(document.elementFromPoint(a.x+a.width*.5,a.y+a.height*.5))
            })
        }""")
        if i < 2:
            pad.locator("[data-more]").tap()
    pad.locator("[data-spot]").tap()
    p.locator("#atlas[open]").wait_for()
    assert p.locator("#spot").inner_text() == "玉泉图书馆"
    p.keyboard.press("m")
    assert p.evaluate("trace.hall.pos.toArray()") == seated
    p.locator("#hall-floor").tap()
    pad.wait_for()
    p.keyboard.press("v")
    pad.wait_for(state="hidden")
    p.set_viewport_size({"width": 1064, "height": 648})
    p.keyboard.press("l")
    assert p.evaluate("trace.hall.lesson===0 && trace.hall.lessonView.completed===3")
    p.keyboard.press("r")
    p.wait_for_timeout(650)
    print(
        "YQ 7-304 right projection, desk response pad, three answers, map and return OK",
        flush=True,
    )


def test_teaching_room(p, room):
    name = room[1]
    historic = name == "沙河主楼"
    p.set_viewport_size({"width": 1064, "height": 648})
    before = enter(p, room)
    quiz = name == "第七教学大楼"
    expected = 90 if historic else 30 if quiz else 36
    assert p.evaluate("trace.hall.seats.length") == expected
    assert not p.evaluate(REACH)
    # Each seat must have a clear line of sight to the chosen board.
    blocked = p.evaluate("""()=>{
      const h=trace.hall, ray=new Campus.T.Raycaster()
      const visible=h.scene.children.filter(m=>m.visible&&m.isMesh)
      return h.seats.filter(([x,z,a,y=0])=>{
        const eye=Campus.vec(x,y+1.279,z)
        ray.set(eye,h.focus.clone().sub(eye).normalize())
        const hit=ray.intersectObjects(visible,false)[0]
        return hit?.object.userData.kind!=='screen'
      })
    }""")
    assert not blocked, (name, blocked)
    hold_until(p, "w", "trace.hall.pos.z<4.84")
    if historic:
        assert 2.08 < p.evaluate("trace.hall.pos.y") < 2.29
    p.keyboard.press("e")
    p.wait_for_function("!!trace.hall.seated")
    p.wait_for_timeout(530)
    if quiz:
        test_response_pad(p)
    touch_model(p, p.evaluate("trace.hall.focus.toArray()"))
    p.wait_for_function("trace.hall.lesson===1", timeout=4500)
    if historic:
        for _ in range(4):
            p.keyboard.press("l")
        p.wait_for_function("trace.hall.lesson===2 && !trace.hall.lessonView.moving")
        center = p.evaluate("""()=>trace.hall.targets.filter(m=>m.userData.kind==='screen')
            .map(m=>m.position.x)""")
        assert len(center) == 3 and abs(center[2] + 0.68) < 0.002, center
        assert min(abs(center[i] - center[i - 1]) for i in range(3)) > 3
    elif not quiz:
        for title in ("阳明桥", "启真湖心岛", "启真湖水上码头"):
            p.keyboard.press("m")
            p.locator("#atlas[open]").wait_for()
            assert p.locator("#spot").inner_text() == title
            p.keyboard.press("m")
            p.locator("#lesson").tap()
    p.keyboard.press("e")
    hold_until(p, "w", "trace.hall.pos.z<-2.85", timeout=18000)
    assert abs(p.evaluate("trace.hall.pos.y") - 1.61) < 0.04
    # Physically walk the centre aisle back to the same door.
    p.keyboard.down("s")
    try:
        wait(p, "walk")
    finally:
        p.keyboard.up("s")
    assert dist(p.evaluate("trace.p.toArray()"), before) < 1.45
    print(name, expected, "sightlines, screens, centre aisle and return OK", flush=True)


def test_venue(p, place):
    """Walk onto the stage from the back of the hall, then find the door on foot."""
    seats, target, goal = {
        288874058: (223, "第一教学大楼", -8.9),
        28728155: (218, "第一教学大楼", -11.1),
        187759167: (44, "馆后花园", -7.02),
        529029530: (90, "求是书院铜门楼", -12.51),
        232499325: (1036, "东教文化长廊北口", -14.39),
    }[place[6]]
    p.set_viewport_size(dict(width=1116, height=706))
    start = enter(p, place)
    assert not p.evaluate(REACH)
    assert p.evaluate("trace.hall.seats.length") == seats
    p.keyboard.press("e")
    p.wait_for_function("!!trace.hall.seated")
    p.wait_for_timeout(621)
    touch_model(p, p.evaluate("Object.values(trace.hall.focus)"))
    p.wait_for_function("trace.hall.lesson===1", timeout=3500)
    p.keyboard.press("m")
    p.locator("#atlas[open]").wait_for()
    assert p.locator("#spot").inner_text() == target
    p.keyboard.press("m")
    p.keyboard.press("e")
    if place[6] == 28728155:
        hold_until(p, "d", "trace.hall.pos.x>6.073")
    hold_until(p, "w", "trace.hall.pos.z<-.68", timeout=22300)
    p.keyboard.press("l")
    p.keyboard.press("e")
    p.keyboard.press("k")
    p.wait_for_function("!!trace.hall.seated && trace.hall.lesson===2")
    p.keyboard.press("e")
    p.keyboard.press("k")
    hold_until(p, "w", f"trace.hall.pos.z<{goal}", timeout=21400)
    p.keyboard.press("i")
    wait(p, "walk")
    assert dist(p.evaluate("trace.p.toArray()"), start) < 0.05
    enter(p, place, True)
    hold_until(p, "s", "trace.mode==='walk'", timeout=10000)
    print(place[1], seats, "places, seating, slides, map, stage and return OK", flush=True)


def test_academy(p):
    """Walk from the north side of the bronze gate to the lecture hall."""
    p.set_viewport_size(dict(width=1040, height=665))
    p.locator("#map").tap()
    p.locator("#place-query").fill("铜门楼")
    p.locator("#toWalk").tap()
    wait(p, "walk")
    start = p.evaluate("trace.p.toArray()")
    assert abs(start[0] + 16) < 0.1 and start[2] < -32, start
    p.keyboard.down("Shift")
    try:
        hold_until(p, "w", "trace.p.z>32.63", timeout=43000)
    finally:
        p.keyboard.up("Shift")
    hold_until(p, "w", "trace.p.z>42.63")
    landing = p.evaluate("trace.p.toArray()")
    assert landing[1] > 3.04 and abs(landing[0] + 16) < 0.5, landing
    hold_until(p, "w", "TourUI.main.dataset.mode==='inside'")
    wait(p, "inside")
    assert p.evaluate("trace.hall.layout==='qiushi'")
    hold_until(p, "d", "trace.hall.pos.x>8.33")
    hold_until(p, "w", "trace.hall.pos.z<-.74")
    p.keyboard.press("i")
    wait(p, "walk")
    print("Zijingang copper gate, stone approach and history gallery OK", flush=True)


def test_balcony(p, rooms):
    """Walk up to the second tier, sit and return by the other stairs."""
    p.set_viewport_size(dict(width=1040, height=665))
    room = next(r for r in rooms if r[6] == 232499325)
    enter(p, room)
    assert p.evaluate("""()=>{
        const h=trace.hall
        return h.field===h.levels.lower && h.seats.filter(pt=>h.sameFloor(pt)).length===522
    }""")
    # Verify the central sightline and screen corners in the innermost and
    # outermost seats of every row. Both halves of the auditorium mirror.
    rows, bad, hits = p.evaluate("""()=>{
 const H=trace.hall,{T}=Campus,mesh=H.targets.find(m=>m.userData.kind==='screen'),ray=new T.Raycaster()
 const w=mesh.geometry.parameters.width/2,h=mesh.geometry.parameters.height/2
 H.scene.updateMatrixWorld()
 const visible=H.scene.children.filter(m=>m.isMesh&&m.visible)
 const bad=[],rows=new Map()
 for(const pt of H.seats){
  const k=pt[1]+','+pt[3]
  if(!rows.has(k))rows.set(k,[])
  rows.get(k).push(pt)
 }
 for(let row of rows.values()){
  const pt=[row[0],row[row.length/2-1]]
  for(let [x,z,_,y] of pt)for(const [u,v] of [[.002,.001],[-.99,-.99],[.99,-.99],[-.99,.99],[.99,.99]]){
    const a=new T.Vector3(x,y+1.279,z)
    const b=mesh.position.clone().add(new T.Vector3(w*u,h*v,0))
    ray.set(a,b.sub(a).normalize())
    const hit=ray.intersectObjects(visible,false)[0]
    if(!hit||hit.object!==mesh)bad.push([x,z,u,v,hit?.point.toArray().map(y=>+y.toFixed(3))])
  }
 }
 return [rows.size,bad.length,bad.slice(0,8)]
}""")
    assert rows == 32 and bad == 0, (rows, bad, hits)

    def go(k, c):
        hold_until(p, k, "trace.hall.pos." + c, timeout=26500)

    go("w", "z < -10.65")
    go("d", "x > 11.55")
    go("s", "z > 10.08")
    go("a", "x < .287")
    assert p.evaluate("""()=>{
        const h=trace.hall
        return h.field===h.levels.upper && h.seats.filter(pt=>h.sameFloor(pt)).length===514
    }""")
    p.keyboard.press("e")
    p.wait_for_function("!!trace.hall.seated && trace.hall.pos.y>10")
    p.keyboard.press("e")
    go("w", "z< -3.91")
    p.keyboard.press("e")
    p.wait_for_function("!!trace.hall.seated && trace.hall.pos.y>7 && trace.hall.pos.z<0")
    p.keyboard.press("e")
    go("s", "z>10.09")
    go("a", "x< -11.56")
    go("w", "z< -8.07")
    assert p.evaluate("trace.hall.field===trace.hall.levels.lower && trace.hall.pos.y<2.2")
    p.keyboard.press("i")
    wait(p, "walk")
    print(
        "Zijingang theatre 522 + 514 seats, 32 rows of unobstructed views, both stairs OK",
        flush=True,
    )


def test_spiral(p, rooms):
    """Walk up and down the Basic Library helix without resetting the avatar."""
    room = next(r for r in rooms if r[1] == "基础图书馆")
    old = enter(p, room)
    assert p.evaluate("trace.hall.layout==='basicHall'")
    assert not p.evaluate(REACH)
    height = p.evaluate("trace.hall.pos.y")
    lower_count = p.evaluate("trace.hall.readers.filter(r=>trace.hall.sameFloor(r)).length")
    assert lower_count > 20
    p.keyboard.press("e")
    p.wait_for_function("trace.hall.reading && trace.hall.pos.y<1.6")
    p.keyboard.press("l")
    p.wait_for_function("i=>trace.hall.page===i", arg=room[0] + 1)
    p.keyboard.press("e")

    def go(keys, until):
        for key in keys:
            p.keyboard.down(key)
        try:
            p.wait_for_function("trace.hall.pos." + until, timeout=16000)
        except Exception as err:
            raise AssertionError(
                (keys, until, p.evaluate("trace.hall.pos.toArray()"))
            ) from err
        finally:
            for key in keys:
                p.keyboard.up(key)
        return p.evaluate("trace.hall.pos.y")

    # The first and last turns are tangential. Eight compass headings
    # follow the centre of the curved flight while the camera stays level.
    p.keyboard.down("Shift")
    try:
        up = [
            go(*leg)
            for leg in [
                ("w", "z< -1.05"),
                ("wd", "x>1.92"),
                ("d", "x>4.735"),
                ("ds", "z> -1.08"),
                ("s", "z>1.579"),
                ("sa", "x<4.83"),
                ("a", "x< -1.54"),
            ]
        ]
        assert all(a < b for a, b in zip([height] + up, up)), up
        assert 4.2 < up[-1] - height < 4.4
        assert p.evaluate("trace.hall.field===trace.hall.levels.upper")
        p.locator("#seat").tap()
        p.wait_for_function("trace.hall.reading && trace.hall.pos.y>5.6")
        assert p.evaluate("trace.hall.page") == room[0] + 1
        p.keyboard.press("m")
        p.locator("#atlas[open]").wait_for()
        assert p.locator("[data-chapter][aria-pressed=true]").get_attribute(
            "data-chapter"
        ) == str(room[0] + 1)
        p.keyboard.press("m")
        p.locator("#seat").tap()
        down = [
            go(*leg)
            for leg in [
                ("d", "x>4.658"),
                ("dw", "z<1.71"),
                ("w", "z< -1.05"),
                ("aw", "x<4.84"),
                ("a", "x<2.21"),
                ("as", "z> -1.1"),
                ("s", "z>2.15"),
            ]
        ]
        assert all(a > b for a, b in zip(up[-1:] + down, down)), down
        assert down[-1] == height and p.evaluate(
            "trace.hall.field===trace.hall.levels.entry"
        )
        # Approach the glazed study room from the circulation desk, then
        # leave via the same opening and walk up to the low wooden stools.
        go("a", "x< -4.65")
        go("w", "z< -4.662")
        go("a", "x< -8.433")
        p.keyboard.press("e")
        p.wait_for_function("trace.hall.reading && trace.hall.pos.x< -7")
        p.keyboard.press("e")
        go("d", "x> -5.17")
        go("w", "z< -6.474")
    finally:
        p.keyboard.up("Shift")
    p.keyboard.press("i")
    wait(p, "walk")
    assert dist(p.evaluate("trace.p.toArray()"), old) < 0.05
    print(
        "Basic Library, spiral, two reading decks, glass study, book location OK",
        flush=True,
    )


def test_octagon(p, rooms):
    """Use both stairs, sit on each level and leave through the ground floor."""
    room = next(r for r in rooms if r[1] == "第三教学大楼")
    before = enter(p, room)
    assert not p.evaluate(REACH)
    assert p.evaluate("trace.hall.seats.filter(pt=>trace.hall.sameFloor(pt)).length===24")
    assert p.locator("#lesson").text_content() == "改变物距"

    def go(key, target):
        try:
            hold_until(p, key, "trace.hall.pos." + target, timeout=24000)
        except Exception as error:
            raise AssertionError(
                (key, target, p.evaluate("trace.hall.pos.toArray()"))
            ) from error

    p.keyboard.down("Shift")
    try:
        go("w", "z<5.08")
        p.keyboard.press("e")
        p.wait_for_function("trace.hall.seated && trace.hall.pos.z< -6.15")
        p.keyboard.press("l")
        p.wait_for_function("trace.hall.lesson===1")
        touch_model(p, (0, 2.26, -17.47))
        p.wait_for_function("trace.hall.lesson===2")
        p.locator("#lesson").tap()
        p.wait_for_function("trace.hall.lesson===0")
        p.keyboard.press("e")
        go("w", "z< -14.66")
        go("s", "z>8.94")
        go("d", "x>6.14")
        go("w", "z<1.42")
        assert 4.15 < p.evaluate("trace.hall.pos.y") < 4.82
        go("w", "z< -2.65")
        assert p.evaluate(
            "trace.hall.field===trace.hall.levels.upper && trace.hall.pos.y>5.7"
        )
        # Sample the clear band on both sides in addition to walking it.
        assert p.evaluate("""()=>{
          const f=trace.hall.levels.upper
          for(const side of [-1,1]) for(let x=3.89;x<=4.692;x+=.02)
            for(let z=-2.7;z<8.75;z+=.031) if(!f.allows(x*side,z))return false
          return true
        }""")
        go("a", "x<4.471")
        p.keyboard.press("e")
        assert p.evaluate(
            "trace.hall.seats.filter(pt=>trace.hall.sameFloor(pt)).length===6"
        )
        assert p.evaluate("trace.hall.pos.y>5 && trace.hall.seated && trace.hall.focus.y>6")
        p.keyboard.press("e")
        go("s", "z>8.55")
        go("a", "x< -4.027")
        go("w", "z< -2.79")
        go("a", "x< -6.21")
        go("s", "z>9.17")
        assert p.evaluate(
            "trace.hall.field===trace.hall.levels.lower && trace.hall.pos.y<1.66"
        )
        go("d", "x>-.06")
        hold_until(p, "s", "trace.mode==='walk'")
        wait(p, "walk")
    finally:
        p.keyboard.up("Shift")
    # The return point must be at this doorway, even after changing levels.
    assert dist(before, p.evaluate("trace.p.toArray()")) < 1.3
    print("玉泉三教 two staircases, gallery seats, optics and street exit OK", flush=True)


def test_terrace(p):
    """Check both flights and the landing beside the memorial pools."""
    assert p.evaluate("""()=>{
      const f=trace.ground, c=Math.cos(.318-Math.PI/2), s=Math.sin(.318-Math.PI/2)
      const level=(u,v)=>{
         const x=-118.2+c*u-s*v, z=41.18+s*u+c*v
         if(!f.allows(x,z))throw Error('blocked tread '+u+','+v)
         return f.level(x,z)
      }
      let last=level(.15,-12.62)
      if(last>.2)return false
      for(let i=0;i<=44;i++){
         const h=level(-5.01*i/44,-12.62)
         if(h<last-.02 || h-last>.27)return false
         last=h
      }
      if(last<1.12)return false
      for(let i=0;i<=66;i++){
         const h=level(-5.01,-12.62-8.66*i/66)
         if(h>last+.02 || last-h>.27)return false
         last=h
      }
      return last<.2
    }""")


def test_east_walk(p):
    p.set_viewport_size(dict(width=1088, height=681))
    p.locator("#map").tap()
    p.locator("#place-query").fill("东教文化长廊北口")
    p.locator("#toWalk").tap()
    wait(p, "walk")
    # Walk from the north end and stop to read in the first bay.
    hold_until(p, "w", "trace.p.z>13.47")
    p.locator("#seat").tap(timeout=2500)
    p.wait_for_selector("[data-reading]")
    p.keyboard.press("l")
    p.keyboard.press("m")
    p.locator("#atlas[open]").wait_for()
    p.keyboard.press("m")
    p.keyboard.press("e")
    p.wait_for_selector("[data-reading]", state="detached")
    # Continue under the four classroom bridges to the canal.
    p.keyboard.down("Shift")
    try:
        hold_until(p, "w", "trace.p.z>428", timeout=169000)
    finally:
        p.keyboard.up("Shift")
    p.keyboard.press("u")
    p.wait_for_function("trace.mode==='air' && trace.p.y>38")
    p.keyboard.press("t")
    p.wait_for_function("Campus.vec(0,0,-1).applyQuaternion(trace.q).y < -.996")
    p.keyboard.press("u")
    wait(p, "walk")
    print("Zijingang cultural corridor through walk, seat, book and return OK", flush=True)


def test_pavilion(p):
    # Walk through both physical doors, passing the nets of the eight courts.
    p.set_viewport_size(dict(width=844, height=390))
    p.locator("#map").tap()
    p.locator("#place-query").fill("气膜馆")
    p.locator("#toWalk").tap()
    wait(p, "walk")
    start = p.evaluate("trace.p.toArray()")
    p.keyboard.down("Shift")
    try:
        hold_until(p, "w", "trace.p.z < -486", timeout=43000)
    finally:
        p.keyboard.up("Shift")
    assert dist(p.evaluate("trace.p.toArray()"), start) > 74
    p.keyboard.press("u")
    p.wait_for_function("trace.mode==='air' && trace.p.y>42")
    p.keyboard.press("t")
    p.wait_for_function("Campus.vec(0,0,-1).applyQuaternion(trace.q).y < -.996")
    p.keyboard.press("u")
    wait(p, "walk")
    print(
        "Zijingang tennis pavilion through walk, vertical flight and return OK", flush=True
    )


def visit(browser, folder, exhaustive):
    ctx, p, errors = open_scene(browser, folder, 390, 844, True, "?mode=walk")
    try:
        p.evaluate(OBSERVER)
        walk = p.evaluate(WALK)
        assert not walk, (folder, walk)
        rooms = p.evaluate("site.rooms")
        check_sample(p, folder)
        for i, size in enumerate([(390, 844), (844, 390), (320, 568)]):
            p.set_viewport_size(dict(zip(("width", "height"), size)))
            check_filter(p, folder)
            room = next(r for r in rooms if r[5] == TYPES[i])
            controls(p, room)
            print(
                folder, size, room[1], "search, walk in, seating and return OK", flush=True
            )
        if folder == "uestc-shahe":
            p.locator("#map").tap()
            p.locator('[data-chapter="24"]').tap()  # library garden
            p.locator("#toWalk").tap()
            p.locator("#seat").tap()
            p.wait_for_selector("[data-reading]")
            p.locator("#lesson").tap()
            p.keyboard.press("m")
            p.locator("#atlas[open]").wait_for()
            p.keyboard.press("m")
            p.locator("#seat").tap()
            assert not p.locator("[data-reading]").count()
        p.set_viewport_size({"width": 844, "height": 390})
        check_taps(p, rooms)
        check_corridor(p, rooms, folder)
        test_library_steps(p, folder, rooms)
        if folder == "uestc-shahe":
            test_portico(p, rooms)
            test_shahe_samples(p, rooms)
        if folder == "zju-zijingang":
            test_spiral(p, rooms)
            test_pavilion(p)
            test_auditorium(p)
            test_academy(p)
            test_courts(p)
            test_balcony(p, rooms)
            test_residence(p, rooms, True)
            if exhaustive:
                test_east_walk(p)
        if folder == "zju-yuquan":
            test_atrium(p)
            test_lawn(p)
            test_terrace(p)
            test_octagon(p, rooms)
            test_residence(p, rooms, False)
        for place in rooms:
            if place[1] in ("沙河主楼", "北二教学楼", "北三教学楼", "第七教学大楼"):
                test_teaching_room(p, place)
            if place[6] in (288874058, 28728155, 187759167, 529029530, 232499325):
                test_venue(p, place)
        test_reading_room(p, folder, rooms)
        layouts = set()
        selected = (
            rooms if exhaustive else [next(r for r in rooms if r[5] == k) for k in TYPES]
        )
        for room in selected:
            before = enter(p, room)
            layout = p.evaluate("trace.hall.layout")
            if layout not in layouts:
                failures = p.evaluate(REACH)
                assert not failures, (room[1], layout, failures)
                layouts.add(layout)
            p.keyboard.press("i")
            wait(p, "walk")
            assert dist(p.evaluate("trace.p.toArray()"), before) < 0.05, room
            assert not errors, (room, errors)
        print(
            folder,
            len(rooms),
            "approaches",
            len(selected),
            "tapped entrances",
            len(layouts),
            "floor plans OK",
            flush=True,
        )
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--all-doors", action="store_true")
    parser.add_argument("--campus", choices=SCENES)
    args = parser.parse_args()
    with sync_playwright() as tool:
        b = tool.chromium.launch(channel="chromium", args=ARGS)
        for folder in [args.campus] if args.campus else SCENES:
            visit(b, folder, args.all_doors)
        b.close()
