/* Rail and first-person modes share a camera but have independent positions.
 * Leaving the train preserves its exact time, rate and running state. */
;(() => {
  'use strict'
  const ui = window.TourUI
  const { $, main, atlas, dialog, toast, state, report, glyph, clock } = ui
  const view = $('view'),
    site = window.site
  const hud = main.querySelector('.hud'),
    transport = $('time')
  const mobile = matchMedia('(pointer:coarse)')
  let lost = false
  async function init() {
    report('检查图形环境', 0.04)
    if (!window.THREE || !window.Campus || !window.loadCampus)
      throw Error('场景文件不完整，请保留同级的 campus-ride 文件夹。')
    const { T, PI, clamp, vec, mix, World, pause } = Campus
    if (
      !view.getContext('webgl2', {
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
      })
    )
      throw Error('无法启用 WebGL 2。请开启硬件加速，或使用新版浏览器。')
    const world = new World(view, site)
    world.quality(state.quality)
    world.setWeather(state.weather, state.daypart, state.season, true)
    let adaptive = 1,
      perfMs = 0,
      perfN = 0
    function resize() {
      const w = Math.max(2, main.clientWidth),
        h = Math.max(2, main.clientHeight)
      const density = Math.min(
        [1.04, 1.4, 1.7, 2.2][world.level],
        Math.max(1, devicePixelRatio || 1),
      )
      const k =
        Math.min(
          density,
          Math.sqrt([790000, 1830000, 2990000, 4880000][world.level] / (w * h)),
          4096 / Math.max(w, h),
        ) * (state.quality === -1 ? adaptive : 1)
      world.size(Math.round(k * w), Math.round(k * h))
    }
    resize()
    const shaders = world.precompile()
    const { path, field } = await loadCampus(world, site, report)
    report('准备光影与视角', 0.9)
    await pause()
    await shaders
    const chapters = site.chapters,
      places = chapters.concat(site.places || []),
      duration = path.duration
    // Off-track viewpoints are independent destinations. Compute a return
    // station from distance without inserting fake stops into the timetable.
    for (const place of site.places || []) {
      let best = Infinity
      for (const frame of path.frames) {
        const d = (place[2] - frame.p.x) ** 2 + (place[3] - frame.p.z) ** 2
        if (d < best) {
          best = d
          place[1] = frame.t
        }
      }
    }
    $('distance').textContent = (path.length / 1000).toFixed(2) + ' 公里'
    transport.max = Math.ceil(duration * 100) / 100
    const pose = path.get(0),
      offset = new T.Quaternion(),
      euler = new T.Euler(0, 0, 0, 'YXZ')
    const direction = vec(),
      car = new Campus.Carriage(path),
      service = new TourMotion(car, chapters),
      air = new Campus.Flight(world, site)
    air.connect()
    const hall = new Campus.Hall(world, site)
    const access = Campus.school?.access?.(site, field)
    const garden = site.readingGarden ? new Campus.GardenBook(site, world, hall) : null
    let gardenView = null
    let anchor = null,
      skyPitch = -0.59,
      door = null,
      near = null,
      invited = null,
      returnDoor = false,
      pendingDoor = null,
      pendingEntry = null,
      nearbyEntry = null,
      approach = null,
      dismissWalkHint = null,
      seatedView = null
    let time = 0,
      playing = false,
      walking = false,
      started = false,
      position = vec()
    let pitch = 0,
      yaw = 0,
      wantPitch = 0,
      wantYaw = 0,
      zoom = 1,
      wantZoom = 1,
      heading = 0
    let resumeView,
      elapsed = 0,
      walked = 0,
      selected = -1,
      walkView = null,
      dirty = true,
      scrub = false,
      jog = false
    let last = 0,
      lastDraw = 0,
      lastUI = 0,
      clean = false,
      end = false,
      gesture = 0
    const pressed = new Set(),
      pointers = new Map(),
      stick = { id: null, x: 0, y: 0 }
    const line = window.CampusLine
    line.connect(car, () => clean)
    const exhibit = site.key === 'y' && Campus.Cabinet ? new Campus.Cabinet(ui) : null
    const handset = Campus.AnswerPad
      ? new Campus.AnswerPad(ui, hall, lesson, () => map.show())
      : null
    const projection =
      site.rooms && Campus.ProjectorView
        ? new Campus.ProjectorView(ui, hall, lesson, () => map.show())
        : null
    const school = Campus.SchoolGuide
      ? new Campus.SchoolGuide(hall, main, (d) => {
          if (!hall.active || !hall.wing) return
          if (hall.seated) sit()
          clear()
          if (!d) hall.wing.cancel()
          else if (!hall.wing.go(d)) toast('当前位置暂时无法引路，请先走到过道')
          school.refresh(yaw)
          view.focus({ preventScroll: true })
        })
      : null
    access?.connect((entry) => {
      if (entry.walkPoint) {
        const {x,y,z} = entry.walkPoint
        if (!walk(vec(x,y+1.65,z), true)) return
        walkView = entry.walkPoint
        heading = yaw = wantYaw = entry.angle
        pitch = wantPitch = entry.pitch
        transition()
        toast(entry.label)
        return
      }
      if (!entry.street) return visit(entry.place, true, false, null, entry)
      const [x, z] = entry.street.point(0, 1.22)
      walk(vec(x, field.level(x, z) + 1.65, z))
      heading = yaw = wantYaw = entry.street.a
      pitch = wantPitch = -0.073
      toast(
        entry.label +
          ' · ' +
          entry.caption +
          '　·　向前上楼' +
          (entry.place[0] === 28 ? '，在平台向左折返' : ''),
        3400,
      )
    })
    const lock = () =>
      access?.dialog.open ||
      school?.dialog.open ||
      projection?.box.open ||
      handset?.box.open ||
      atlas.open ||
      dialog.open ||
      exhibit?.box.open ||
      line.waiting ||
      document.hidden ||
      lost
    const down = (k) => Number(pressed.has(k))
    function clear() {
      air.stop()
      pressed.clear()
      pointers.clear()
      scrub = false
      stick.x = stick.y = 0
      stick.id = null
      $('pad').firstElementChild.style.transform = ''
      last = 0
      perfMs = perfN = 0
      dirty = true
    }
    function back(instant = false) {
      if (air.active) air.free()
      const look = garden?.active ? garden : hall.active && hall.seated ? seatAim() : null
      const a = look ? look.yaw : heading
      wantPitch = look ? look.pitch : air.active ? -0.59 : 0
      wantYaw = walking
        ? yaw - Math.atan2(Math.sin(yaw - a), Math.cos(yaw - a))
        : yaw - Math.atan2(Math.sin(yaw), Math.cos(yaw))
      wantZoom = 1
      if (instant) {
        yaw = wantYaw
        pitch = wantPitch
        zoom = 1
      }
      dirty = true
    }
    function aim(f) {
      direction.set(0, 0, -1).applyQuaternion(f.q)
      return Math.atan2(direction.x, -direction.z)
    }
    function closest() {
      if (hall.active) return hall.place[0]
      if (air.active && air.subject) return air.subject.index
      if (!walking) {
        let i = chapters.length - 1
        while (i && chapters[i][1] > time) i--
        return i
      }
      let best = Infinity,
        result = 0
      for (let i = 0; i < places.length; i++) {
        const d = Math.hypot(places[i][2] - position.x, places[i][3] - position.z)
        if (d < best) {
          best = d
          result = i
        }
      }
      return result
    }
    function current() {
      if (garden?.active) return { p: position, yaw, index: garden.page }
      if (hall.active)
        return {
          p: position,
          yaw: door.heading,
          index: hall.reading ? hall.page : (hall.slideStop ?? hall.place[0]),
        }
      const f = started ? pose : path.get(0)
      return { p: f.p, yaw: aim(f), index: closest() }
    }
    const drive = Campus.rideControls(
      car,
      () => {
        dirty = true
      },
      cover,
      () => walk(),
    )
    let freeLook = 0,
      arrivalView = null
    const guide = new Campus.WalkGuide(field, site, world, (a) => {
      wantYaw = yaw + Math.atan2(Math.sin(a - yaw), Math.cos(a - yaw))
      wantPitch = -0.126
      dirty = true
    })
    const map = window.campusMap({
      site,
      field,
      path,
      current,
      walk,
      ride,
      launch,
      air,
      visit,
      guide,
      startTrail,
    })
    function go() {
      if (started) return
      started = true
      $('intro').hidden = true
      $('sights').hidden = true
      for (const id of ['camera', 'home']) $(id).hidden = false
      hud.hidden = false
      clear()
      view.focus({ preventScroll: true })
    }
    function cover() {
      if (!started) return
      garden?.close()
      guide.cancel()
      hall.leave()
      main.removeAttribute('data-reading')
      service.reset()
      main.removeAttribute('data-wait')
      world.lapSeconds = 0
      air.leave()
      anchor = door = null
      drive.hide()
      clear()
      cleanMode(false)
      started = false
      walking = false
      time = 0
      playing = false
      yaw = wantYaw = pitch = wantPitch = 0
      zoom = wantZoom = 1
      end = false
      $('ending').hidden = true
      selected = -1
      walked = 0
      resumeView = null
      for (const id of ['camera', 'home']) $(id).hidden = true
      $('sights').hidden = false
      hud.hidden = true
      $('intro').hidden = false
      main.dataset.mode = 'intro'
      needCover = true
      main.removeAttribute('data-preview')
      $('board').focus({ preventScroll: true })
    }
    function transition(keepWalking = false) {
      if (garden?.active) {
        garden.close()
        main.removeAttribute('data-reading')
      }
      gardenView = null
      arrivalView = null
      freeLook = 0
      drive.hide()
      if (!keepWalking) clear()
      else last = 0
      access?.reset()
      if (access) $('stairs').hidden = !walking || air.active || hall.active
      main.dataset.mode = hall.active ? 'inside' : air.active ? 'air' : walking ? 'walk' : 'ride'
      $('flight').hidden = $('return').hidden = $('overlook').hidden = !air.active
      $('launch').hidden = air.active || hall.active
      $('seat').hidden = $('lesson').hidden = $('lamp').hidden = !hall.active
      const floor = $('hall-floor')
      if (floor) {
        floor.hidden = !hall.active || !hall.switchTo
        if (!floor.hidden) {
          floor.textContent = hall.switchTo
          floor.title = floor.textContent + ' (V)'
        }
      }
      if (exhibit) $('open-gallery').hidden = !hall.active || hall.layout !== 'yqGallery'
      if (hall.wing?.plan.direct) $('seat').hidden = $('lesson').hidden = true
      $('seat').textContent = '就座'
      $('lesson').textContent = hall.action
      $('lesson').title = hall.action + ' (L)'
      school?.refresh()
      if (hall.active) main.dataset.room = hall.kind
      else delete main.dataset.room
      $('lamp').textContent = hall.lights ? '关灯' : '开灯'
      $('enter').hidden = true
      near = null
      returnDoor = false
      pendingDoor = pendingEntry = nearbyEntry = approach = null
      $('home').querySelector('small').textContent = hall.active ? hall.label : site.campus
      $('jog').lastChild.textContent = air.active ? '加速' : '快走'
      for (const id of ['play', 'stop', 'rate']) $(id).hidden = walking
      $('jog').hidden = !walking
      $('pad').hidden = !walking || !(site.zh || mobile.matches || main.hasAttribute('data-touch'))
      main.querySelector('.timeline').hidden = walking
      if (hall.active) glyph('switch', 'door', '出楼')
      else if (air.active) glyph('switch', 'walk', '落地')
      else if (walking) glyph('switch', 'ride', '回到列车')
      updateTicket()
      end = false
      $('ending').hidden = true
      selected = -1
      dirty = true
      view.focus({ preventScroll: true })
      update(0)
    }
    function visit(place, fromMap = false, annex = false, view, entry) {
      if (lost) return
      if (fromMap) {
        // The pair of teaching wings in Zhuhai share a chapter but have different doors.
        const entry = places[place[0]].slice()
        if (site.zh && place[0] === 2)
          entry.splice(2, 4, place[2] + (place[2] < 0 ? 6 : -6), place[3], place[2], place[3])
        else if (Math.hypot(entry[2] - place[2], entry[3] - place[3]) > 25) {
          // A large forecourt can put a station beyond its building's door.
          // Map visits return just outside that door and keep the train time.
          const dx = entry[2] - place[2],
            dz = entry[3] - place[3],
            factor = 8 / Math.hypot(dx, dz)
          entry.splice(2, 4, place[2] + dx * factor, place[3] + dz * factor, place[2], place[3])
          entry[7] = Math.min(entry[7] || 2.3, 3.3)
        }
        if (!walk(entry, !!site.directory)) return
      }
      if (!walking || air.active || hall.active) return
      guide.pauseVisit(place)
      if (garden?.active) standOutside()
      // On the doorstep face the forecourt on exit, so that the next
      // forward step does not immediately enter the same building again.
      // A map visit or a distant tap retains the original viewpoint.
      const atDoor =
        site.rooms && !fromMap && Math.hypot(position.x - place[2], position.z - place[3]) < 3.24
      door = atDoor
        ? { heading: place[4] + PI, yaw: place[4] + PI, pitch: -0.047, zoom: 1 }
        : { heading, yaw, pitch, zoom }
      invited = place
      // Keep the atlas sample and its photographed furniture as a direct
      // destination. A physical doorway opens the full residential floor.
      const tour = !fromMap && place[5] === 'dorm' && Campus.boarding?.[place[1]]
      if (entry?.outside) {
        const [x, z] = entry.outside
        position.set(x, field.level(x, z) + 1.65, z)
      }
      if (entry && (!fromMap || entry.outside)) {
        const out = entry.angle + PI
        door = { heading: out, yaw: out, pitch: -0.06, zoom: 1 }
      }
      enterSpace(place, tour || entry?.tour ? 'tour' : annex, view, entry)
    }
    function enterSpace(place, annex = false, view, entry) {
      seatedView = null
      main.removeAttribute('data-reading')
      const approach = yaw,
        tilt = pitch
      hall.visit(place, annex)
      const shot = hall.frame(view)
      yaw = wantYaw = heading = hall.heading
      pitch = wantPitch =
        shot?.pitch ??
        hall.librarySpec?.pitch ??
        hall.venue?.pitch ??
        hall.classroomSpec?.pitch ??
        0.017
      zoom = wantZoom = 1
      if (entry && hall.wing) {
        const { x, z, level = 0 } = entry
        const w = hall.wing
        hall.pos.set(x, entry.eyeY ?? 1.61 + level * w.plan.pitch, z)
        w.update(entry.pin)
        yaw = wantYaw = heading = (entry.yaw ?? approach) - w.plan.origin.a
        pitch = wantPitch = entry.pitch ?? tilt
      }
      if (entry?.gym) {
        hall.pos.set(entry.x, 1.61, entry.z)
        yaw = wantYaw = heading = entry.yaw
        pitch = wantPitch = -0.19
      }
      transition(!!entry?.moving)
      if (view === 'bunk' && hall.kind === 'dorm' && hall.lofts.length) {
        sit({ loft: hall.nearestLoft() })
        toast(hall.title + '　·　点下床、按 X 或向前走，回到床边', 3450)
      } else toast(hall.title + '　·　' + (shot?.hint || hall.hint), 3450)
    }
    function changeFloor() {
      if (!hall.active || !hall.switchTo) return
      if (hall.wing && !hall.canProject) return school.show()
      if (hall.dormTour) return enterSpace(hall.place, 'tour')
      const landing = hall.landing
      if (landing) {
        if (hall.seated) sit()
        hall.pos.set(landing.x, landing.y + 1.61, landing.z)
        hall.field = landing.y ? hall.levels.upper : hall.levels.lower
        yaw = wantYaw = heading = landing.yaw
        pitch = wantPitch = landing.pitch
        zoom = wantZoom = 1
        transition()
        toast(landing.note, 3550)
        return
      }
      if (hall.lessonView?.answer) return handset.show()
      if (hall.canProject && projection) return projection.show()
      enterSpace(hall.place, hall.residence?.next ?? !hall.annex)
    }
    function throughExit(gate) {
      if (gate?.outside) {
        const [x, z] = gate.outside
        position.set(x, gate.eyeY ?? field.level(x, z) + 1.65, z)
        const angle = yaw + hall.wing.plan.origin.a
        door = { heading: angle, yaw: angle, pitch, zoom }
        return leaveHall(true, true)
      }
      const link = gate?.bridge
      if (link) {
        const next = site.rooms.find((r) => r[6] === link.id)
        if (!next) return
        const a = next[4]
        position.copy(field.nearest(next[2] - 3.33 * Math.sin(a), next[3] + 3.33 * Math.cos(a)))
        door = { heading: a + PI, yaw: a + PI, pitch: -0.045, zoom: 1 }
        invited = next
        guide.pauseVisit(next)
        hall.visit(next)
        hall.pos.set(link.u, 1.61 + link.level * hall.wing.plan.pitch, link.v)
        hall.wing.update()
        wantYaw += link.angle
        yaw += link.angle
        heading = wantYaw
        seatedView = null
        transition()
        toast('已到' + link.name + ' · ' + (link.level + 1) + ' 层', 1900)
        return
      }
      const between = hall.annex?.through?.between
      if (gate === 'floor' || (hall.annex && (!between || gate?.[0] === hall.place[0])))
        return changeFloor()
      // Walking through the opposite door continues on its own pavement.
      // The room control and I keep their original return-to-entry behavior.
      if (Array.isArray(gate) && gate[0] !== hall.place[0]) {
        const angle = gate[4]
        // A general map landing prefers marked paths. Preserve the
        // door axis and the height of its steps when the apron is clear.
        const x = gate[2] - 2.527 * Math.sin(angle)
        const z = gate[3] + 2.527 * Math.cos(angle)
        if (field.allows(x, z) && field.escape(x, z)) {
          position.set(x, field.level(x, z) + 1.65, z)
        } else position.copy(field.nearest(x, z))
        door = { heading: angle + PI, yaw: angle + PI, pitch: -0.045, zoom: 1 }
        invited = gate
        guide.pauseVisit(gate)
        // The gallery door is in the other teaching wing. Change the
        // outdoor return address before entering its classroom corridor.
        if (between) return enterSpace(gate)
        leaveHall()
        toast(places[gate[0]][0] + ' · 已穿过' + gate[1])
      } else leaveHall()
    }
    function leaveHall(render = true, keepWalking = false) {
      if (!hall.active) return
      const porch = render && !keepWalking && access?.departure?.(hall)
      if (porch) {
        position.set(porch.x, porch.y + 1.65, porch.z)
        door = { heading: porch.angle, yaw: porch.angle, pitch: -0.065, zoom: 1 }
        invited = hall.place
      }
      hall.leave()
      main.removeAttribute('data-reading')
      seatedView = null
      heading = door.heading
      pitch = wantPitch = door.pitch
      zoom = wantZoom = door.zoom
      yaw = wantYaw = door.yaw
      door = null
      if (!render) return
      transition(keepWalking)
      toast('已回到校园')
    }
    function invite() {
      if (hall.active) {
        leaveHall()
        return
      }
      if (nearbyEntry) return visit(nearbyEntry.place, false, false, null, nearbyEntry)
      if (near) {
        visit(near)
        return
      }
      if (approach) {
        access.lead(guide, position, approach)
        return
      }
      const list = Campus.rooms(site),
        p = pose.p
      const dist = (r) => (r[2] - p.x) ** 2 + (r[3] - p.z) ** 2
      const nearest = list.reduce((a, b) => (dist(a) < dist(b) ? a : b))
      map.show(nearest[0])
    }
    function seatAim() {
      if (hall.reading) return { yaw: hall.seatYaw, pitch: -0.784 }
      if (hall.kind === 'dorm') return { yaw: hall.seatYaw, pitch: hall.onBunk ? -0.467 : -0.25 }
      if (hall.focus) {
        const { x, y, z } = hall.focus
        return {
          yaw: Math.atan2(x - hall.pos.x, hall.pos.z - z),
          pitch: Math.atan2(y - hall.pos.y, Math.hypot(hall.pos.z - z, hall.pos.x - x)),
        }
      }
      return {
        yaw: Math.atan2(-1.41 - hall.pos.x, hall.pos.z + 5.42),
        pitch: hall.layout === 'tiered' ? -0.036 : 0.045,
      }
    }
    function standOutside() {
      if (!garden?.active) return
      garden.close()
      main.removeAttribute('data-reading')
      yaw = wantYaw = gardenView.yaw
      pitch = wantPitch = gardenView.pitch
      zoom = wantZoom = gardenView.zoom
      gardenView = null
      $('seat').textContent = '坐下阅读'
      $('lesson').hidden = true
      $('launch').hidden = false
      $('enter').hidden = !near
      dirty = true
    }
    function sit(chair) {
      if (!hall.active) {
        if (!garden || air.active || !walking) return
        if (garden.active) return standOutside()
        const seat = garden.nearest(position)
        if (!seat) return
        $('notice').hidden = true
        if (!guide.trip?.waiting) guide.cancel()
        arrivalView = null
        gardenView = { yaw, pitch, zoom }
        garden.sit(seat)
        yaw = wantYaw = garden.yaw
        pitch = wantPitch = garden.pitch
        zoom = wantZoom = 1
        $('seat').textContent = '起身'
        $('lesson').textContent = '翻页'
        $('lesson').title = '翻页 (L)'
        $('lesson').hidden = false
        $('launch').hidden = $('enter').hidden = true
        main.setAttribute('data-reading', '')
        dirty = true
        return
      }
      if (!hall.seated) {
        $('notice').hidden = true
        seatedView = { yaw, pitch, zoom }
      }
      if (
        !hall.seated &&
        hall.wing?.stair &&
        Math.abs(hall.pos.y - 1.61 - hall.wing.level * hall.wing.plan.pitch) > 0.12
      ) {
        return toast('请先走完楼梯，再到房间就座')
      }
      if (hall.boarding && !hall.seated && hall.wing.room?.types[hall.wing.level] !== 'bunk') {
        return toast('请先走入寝室，按 V 可选择房间')
      }
      hall.wing?.cancel()
      hall.seat(chair)
      $('seat').textContent = hall.onBunk ? '下床' : hall.seated ? '起身' : '就座'
      $('lesson').textContent = hall.action
      $('lesson').title = hall.action + ' (L)'
      main.toggleAttribute('data-reading', hall.reading)
      if (hall.seated) {
        const look = seatAim()
        wantYaw = yaw = look.yaw
        wantPitch = pitch = look.pitch
        wantZoom = zoom = 1
      } else if (seatedView) {
        wantYaw = yaw = seatedView.yaw
        wantPitch = pitch = seatedView.pitch
        wantZoom = zoom = seatedView.zoom
        seatedView = null
      }
      dirty = true
    }
    function lesson(direction) {
      if (garden?.active) {
        garden.turn()
        dirty = true
        return
      }
      if (!hall.active) return
      if (hall.waypoint) return hall.waypoint()
      if (hall.boarding) return enterSpace(hall.place)
      if (hall.reading) hall.turnPage()
      else if (hall.readingRoom) sit()
      else if (hall.kind === 'dorm') {
        hall.curtain(!hall.closed)
        $('lesson').textContent = hall.action
        $('lesson').title = hall.action + ' (L)'
      } else {
        const count = hall.venue?.pages ?? 3
        hall.lesson = (hall.lesson + (direction === -1 ? count - 1 : 1)) % count
        hall.redraw()
      }
      dirty = true
    }
    function lamp() {
      if (hall.active) {
        hall.lights = !hall.lights
        $('lamp').textContent = hall.lights ? '关灯' : '开灯'
        dirty = true
      }
    }
    function launch(point, index) {
      if (lost) return
      if (garden?.active) standOutside()
      if (hall.active) {
        toast('先出楼，再放飞无人机')
        return
      }
      if (!started && places[index]) time = places[index][1]
      const active = air.active,
        place = point ? field.nearest(point.x, point.z) : started ? pose.p : path.get(time).p
      const angle = started ? aim(pose) : aim(car.pose(time, state.comfort))
      if (!active)
        anchor = { position: position.clone(), heading, yaw, pitch, zoom, jog, elapsed, walking }
      guide.setMoving(false)
      air.launch(place, active ? position.y : site.zh ? 46 : 62)
      if (!active && point) air.home.copy(started ? pose.p : path.get(time).p)
      const framing =
        Number.isInteger(index) && index >= 0 ? air.focusOn(places[index], index) : null
      go()
      walking = true
      position = air.position
      heading = yaw = wantYaw = framing?.yaw ?? angle
      wantPitch = pitch = skyPitch = framing?.pitch ?? -0.59
      wantZoom = zoom = 1
      jog = false
      $('jog').setAttribute('aria-pressed', false)
      transition()
      toast(
        framing
          ? places[index][0] + '　·　点环绕可绕地标飞行'
          : mobile.matches
            ? '左杆平移，右侧升降，拖动看四周'
            : 'WASD 平移　E 升 Q 降　T 俯视　O 环绕　U 返航',
        3350,
      )
    }
    function restore() {
      if (!air.active) return
      air.leave()
      const a = anchor
      position = a.position
      heading = a.heading
      yaw = wantYaw = a.yaw
      pitch = wantPitch = a.pitch
      zoom = wantZoom = a.zoom
      jog = a.jog
      elapsed = a.elapsed
      walking = a.walking
      $('jog').setAttribute('aria-pressed', jog)
      anchor = null
    }
    function restrictAir() {
      if (air.active) {
        restore()
        transition()
        toast('已返航　·　回到出发位置')
      } else launch()
    }
    function cruise(startAt) {
      if (!air.active || !air.tour) return
      const tour = air.tour
      if (Number.isInteger(startAt)) tour.start(yaw, pitch, startAt)
      else tour.toggle(yaw, pitch)
      yaw = wantYaw = tour.yaw
      pitch = wantPitch = tour.pitch
      if (tour.playing) wantZoom = 1
      toast(
        tour.playing
          ? mobile.matches
            ? '沿线巡航　·　拖动接管，点到访去地面'
            : 'V 暂停　·　方向控制接管　·　G 到访当前地标'
          : '已悬停　·　V 继续，U 返航',
        2600,
      )
      dirty = true
    }
    function orbit() {
      if (!air.active) return
      if (air.circle) {
        const subject = air.subject
        air.free()
        air.subject = subject
        toast('已悬停　·　可手动飞行', 1500)
      } else if (air.revolve(yaw, pitch))
        toast(
          mobile.matches
            ? '环绕中　·　推摇杆或拖动画面接管'
            : '环绕中　·　WASD 或拖动接管，Shift 加速',
          1750,
        )
      else toast('靠近飞行边界，向校园内移动后再试')
      dirty = true
    }
    function overlook() {
      if (!air.active) return
      air.free()
      if (wantPitch < -1.51) wantPitch = skyPitch
      else {
        skyPitch = wantPitch
        wantPitch = -1.563
      }
      dirty = true
    }
    // The map and the offline guide take the same route. Starting at an
    // intermediate stop changes the order for this trip only.
    function startTrail(trail, start) {
      if (lost) return false
      if (trail === 'sky') {
        const route = globalThis.CampusFlyover?.itineraries[site.key]
        if (!route) return false
        const id = route.shots.find(([i]) => i === start)?.[0] ?? route.shots[0][0]
        const c = places[id]
        if (!walk(c)) return true
        launch({ x: c[2], z: c[3] }, id)
        air.home.copy(anchor.position)
        cruise(id)
        return true
      }
      const stops = window.CampusBuildings?.walkStops?.(site, trail)
      if (!stops) return false
      const offset = stops.findIndex(({ id }) => id === start)
      if (offset > 0) stops.push(...stops.splice(0, offset))
      if (!walk(stops[0].point)) return true
      guide.beginWalk(stops, () => position, trail)
      toast(
        (stops[0].room ? '点门或按 I 进楼' : '自由参观，按 U 放飞无人机') + '　·　点下一站或按 V',
        4600,
      )
      return true
    }
    function walk(target, entering = false) {
      if (lost) return
      if (garden?.active) standOutside()
      invited = null
      const free = target && Number.isFinite(target.x)
      const ch = Array.isArray(target) ? target : null
      // A direct invitation to a station has no previous train to return to.
      // Once a trip is in progress, keep its actual position during detours.
      if (!started && ch) time = ch[1]
      let p
      try {
        const origin = path.get(time).p
        p = free ? target : ch ? field.nearest(ch[2], ch[3]) : field.nearest(origin.x, origin.z)
      } catch {
        toast('附近没有可走的地面，请打开地图选择一个地标。')
        return
      }
      guide.cancel()
      leaveHall(false)
      service.cancel()
      const touched = air.active,
        facing = yaw
      if (touched) restore()
      if (!walking) {
        resumeView = { yaw, pitch, zoom }
        if (!started) playing = false
      }
      const f = car.pose(time, state.comfort)
      f.q.multiply(offset.setFromEuler(euler.set(pitch, -yaw, 0, 'YXZ')))
      if (ch && site.rooms) invited = site.rooms.find((r) => places[r[0]] === ch) || null
      heading = ch
        ? Math.atan2(ch[4] - p.x, -(ch[5] - p.z))
        : touched
          ? facing
          : walking
            ? yaw
            : aim(f)
      wantPitch = pitch = ch
        ? Math.atan2((ch[7] || 1.95) - p.y, Math.hypot(ch[4] - p.x, ch[5] - p.z))
        : 0
      yaw = wantYaw = heading
      zoom = wantZoom = 1
      position = p.clone()
      go()
      walking = true
      elapsed = Math.max(elapsed, time)
      // A mapped indoor visit saves this point for Exit. Its own transition
      // draws the destination immediately, avoiding a frame at the doorstep.
      if (entering === true) return true
      transition()
      dismissWalkHint = toast(
        touched
          ? '已在附近步行　·　G 回到列车'
          : ch
            ? ch[0] +
              '　·　' +
              (mobile.matches
                ? '左侧摇杆移动，右侧滑动看四周'
                : site.zh
                  ? '摇杆或 WASD 行走，拖动看四周'
                  : 'WASD 行走，拖动看四周')
            : '已下车　·　' + (mobile.matches ? '用左侧摇杆移动' : '按 WASD 移动，Shift 快走'),
        3200,
      )
      return true
    }
    function ride(t, run = false) {
      if (lost) return
      guide.cancel()
      leaveHall(false)
      if (air.active) restore()
      const resume = walking && t === undefined
      if (t !== undefined) {
        service.reset()
        world.lapSeconds = 0
        time = clamp(t, 0, duration)
        playing = run && time < duration
      }
      go()
      walking = false
      if (resume && resumeView) {
        wantYaw = yaw = resumeView.yaw
        wantPitch = pitch = resumeView.pitch
        zoom = wantZoom = resumeView.zoom
      } else {
        yaw = pitch = wantYaw = wantPitch = 0
        zoom = wantZoom = 1
      }
      resumeView = null
      dirty = true
      transition()
      toast(
        resume
          ? '已回到列车　·　' + clock(time) + (playing ? '' : '　已暂停')
          : playing
            ? '已出发'
            : mobile.matches
              ? '已入座　·　点开始发车，点速度调速'
              : '已入座　·　空格发车，+ / − 调速，G 下站下车',
        2550,
      )
    }
    function updateTicket() {
      const requested = !walking && !!service.pending
      main.toggleAttribute('data-wait', requested)
      const b = $('switch')
      b.setAttribute('aria-pressed', requested)
      if (!walking) {
        const label = requested ? '取消下车' : time >= duration ? '下车步行' : '下站下车'
        glyph('switch', requested ? 'close' : 'walk', label)
        b.title = label + ' (G)　·　Shift + G 就地下车'
      } else b.title = hall.active ? '回到楼外 (G)' : air.active ? '落地步行 (G)' : '回到列车 (G)'
      selected = -1
      dirty = true
    }
    function requestStop() {
      if (service.pending) {
        service.cancel()
        updateTicket()
        toast('已取消下车　·　继续行驶', 1400)
        return
      }
      if (time >= duration) {
        walk(chapters[0])
        return
      }
      const stop = service.request(time, !!state.repeat, !playing)
      if (stop.here) {
        walk(chapters[stop.here.index])
        return
      }
      playing = true
      updateTicket()
      toast('将在「' + stop.name + '」停稳后下车　·　再按 G 取消', 2900)
      updateBar()
    }
    function toggle() {
      if (hall.active) {
        leaveHall()
        return
      }
      if (air.active) {
        try {
          if (air.tour?.active && air.subject) walk(places[air.subject.index])
          else walk(field.nearest(position.x, position.z))
        } catch {
          toast('下方没有可用的落脚点，请移动到道路附近')
        }
      } else if (walking) ride()
      else requestStop()
    }
    function playback() {
      if (walking || lost) return
      if (!started) {
        ride(0, true)
        return
      }
      if (time >= duration) {
        service.reset()
        world.lapSeconds = 0
        time = 0
        playing = true
        back(true)
      } else {
        playing = !playing
        if (playing && service.atStation) {
          service.atStation = false
          service.start()
        }
      }
      dirty = true
      updateBar()
      $('notice').hidden = true
    }
    function seek(t) {
      service.cancel()
      service.atStation = false
      time = clamp(t, 0, duration)
      updateTicket()
      if (time >= duration) playing = false
      dirty = true
    }
    function fast() {
      jog = !jog
      $('jog').setAttribute('aria-pressed', jog)
    }
    function cleanMode(value = !clean) {
      drive.hide()
      clean = value
      main.classList.toggle('clean', clean)
      $('show').hidden = !clean
      $('notice').hidden = true
      dirty = true
    }
    function updateBar() {
      const action = time >= duration ? '重开' : playing ? '暂停' : time > 0 ? '继续' : '开始'
      glyph('play', time >= duration ? 'again' : playing ? 'pause' : 'play', action)
      $('play').setAttribute('aria-label', action)
      $('play').setAttribute('aria-pressed', playing)
      $('play').title = $('play').getAttribute('aria-label') + ' (空格)'
      if (!scrub) transport.value = time
      transport.style.setProperty('--done', (100 * time) / duration + '%')
      $('timer').textContent = clock(time) + ' / ' + clock(duration)
      transport.setAttribute('aria-valuetext', clock(time) + '，共 ' + clock(duration))
      if (!walking && time >= duration) {
        if (!end) {
          end = true
          cleanMode(false)
          $('ending').hidden = false
        }
      } else if (end) {
        end = false
        $('ending').hidden = true
      }
    }
    function showInfo(at) {
      const waiting = walking ? null : service.pending
      const next = waiting ? waiting.index : closest()
      if (!walking) {
        const label = waiting
          ? waiting.hold
            ? '已停稳'
            : (waiting.braking ? '制动' : '下车站') + ' · ' + Math.ceil(waiting.ahead) + ' m'
          : (line.label || (state.repeat ? '第 ' + service.lap + ' 圈' : '单圈')) +
            ' · ' +
            (next + 1) +
            ' / ' +
            chapters.length
        if ($('home').querySelector('small').textContent !== label)
          $('home').querySelector('small').textContent = label
      }
      // A named outdoor view can be closer to a different tour stop. Keep
      // its own address while the visitor is looking around at that point.
      if (walkView && (!walking || hall.active || air.active ||
          Math.hypot(position.x - walkView.x, position.z - walkView.z) > 3.5)) {
        walkView = null
        selected = -1
      }
      if (selected !== next) {
        selected = next
        $('landmark').textContent = hall.active ? hall.title : walkView?.label || places[selected][0]
        $('landmark').title = walkView?.label || places[selected][6]
      }
      if (walking && !hall.active && !air.active) {
        if (garden) {
          if (garden.active && (guide.path || guide.busy)) standOutside()
          const seat = garden.active || garden.nearest(position)
          $('seat').hidden = !seat
          if (seat && !garden.active && $('seat').textContent !== '坐下阅读')
            $('seat').textContent = '坐下阅读'
        }
        const destination = guide.follow(position, yaw, freeLook <= 0 && !pointers.size)
        if (destination && freeLook <= 0 && !pointers.size) arrivalView = destination
        if (destination && site.rooms)
          invited = site.rooms.find((r) => places[r[0]] === destination) || null
        const approaching = guide.moving && guide.landmark?.entrance
        const mainDoor = approaching ? null : Campus.nearby(site, position, invited)
        nearbyEntry = approaching ? null : access?.near(position, yaw, mainDoor)
        const suggest = nearbyEntry?.place || mainDoor
        if (suggest !== invited) invited = null
        if (site.directory && suggest !== near && !walkView) {
          // A signed door and the nearest scenic camera might be on
          // opposite wings. Show the wing the visitor can actually enter.
          $('landmark').textContent = suggest ? suggest[1] + '入口' : places[selected][0]
          $('landmark').title = suggest ? '进入' + suggest[1] : places[selected][6]
        }
        const way = !suggest && !guide.path && !guide.busy && !guide.trip
          ? access?.approach?.(selected, position, true) || null
          : null
        if (near !== suggest || approach !== way) {
          near = suggest
          approach = way
          $('enter').hidden = (!near && !way) || !!garden?.active
          if (near) glyph('enter', 'door', '进入' + near[1])
          else if (way) glyph('enter', 'walk', '走到' + (way.place || way.site.place)[1] + '门口')
        }
      }
      if (air.active) {
        const trip = air.tour
        const touring = !!trip?.active
        const cruiseButton = $('cruise')
        if (cruiseButton) {
          cruiseButton.hidden = !trip
          const label = touring ? (trip.playing ? '暂停' : '继续') : '巡航'
          if (cruiseButton.textContent !== label) cruiseButton.textContent = label
          cruiseButton.setAttribute('aria-pressed', touring && trip.playing)
          cruiseButton.title = (touring ? label + '巡航' : '地标巡航') + ' (V)'
          const arrival = touring ? '到访' : '落地'
          if ($('switch').textContent.trim() !== arrival) glyph('switch', 'walk', arrival)
          $('switch').title = touring
            ? '到访' + places[air.subject.index][0] + ' (G)'
            : '落地步行 (G)'
        }
        $('aerial').textContent = touring
          ? (trip.playing ? '巡航' : '悬停') +
            ' ' +
            (air.subject.number + 1) +
            ' / ' +
            trip.points.length +
            '　↑ ' +
            Math.round(position.y) +
            '\u00a0m'
          : '无人机　↑ ' +
            Math.round(position.y) +
            '\u00a0m　距起点 ' +
            Math.round(air.distance) +
            '\u00a0m'
        $('overlook').setAttribute('aria-pressed', wantPitch < -1.51)
        $('orbit').setAttribute('aria-pressed', !!air.circle)
        $('orbit').textContent = air.circle ? '悬停' : '环绕'
      }
      $('stat').textContent = air.active
        ? Math.round(air.v.length() * 3.6) + ' km/h'
        : walking
          ? '已走 ' +
            (walked > 1000 ? (walked / 1000).toFixed(2) + ' km' : Math.floor(walked) + ' m')
          : (playing && !scrub ? Math.round(service.speed * 3.6) : 0) + ' km/h'
      $('stat').classList.toggle(
        'slowing',
        !walking && playing && (service.pending?.braking || (car.assist && car.ratio < 0.98)),
      )
      if (!walking) updateBar()
      if (!hall.active && !clean && state.radar)
        map.radarUpdate(pose.p, aim(pose), walking && !air.active)
      lastUI = at
    }
    function locate(dt) {
      const keysX = down('ArrowRight') - down('ArrowLeft'),
        keysY = down('ArrowUp') - down('ArrowDown')
      if (air.active && (keysX || keysY)) air.free()
      if (walking) wantYaw += keysX * dt * 1.88
      wantPitch = clamp(wantPitch + keysY * dt * 1.45, air.active ? -1.563 : -1.32, 1.32)
      if (!walking && !scrub && playing) {
        const lap = service.lap
        time = service.advance(time, dt, !!state.repeat)
        if (service.lap !== lap) {
          world.lapSeconds = (service.lap - 1) * duration
          if (!service.pending && line.enabled()) {
            line.depart()
          } else if (!clean && !service.pending)
            toast('第 ' + service.lap + ' 圈　·　' + chapters[0][0], 1800)
          dirty = true
        }
        if (time >= duration && !service.pending) {
          time = duration
          playing = false
          dirty = true
        }
      }
      const blend = 1 - Math.exp(-24 * dt)
      yaw = mix(yaw, wantYaw, blend)
      pitch = mix(pitch, wantPitch, blend)
      zoom = mix(zoom, wantZoom, blend)
      if (walking) {
        let x = stick.x + down('KeyD') - down('KeyA'),
          z = stick.y + down('KeyS') - down('KeyW')
        const len = Math.hypot(x, z)
        if (arrivalView) {
          if (
            guide.path ||
            guide.busy ||
            len > 0.06 ||
            keysX ||
            keysY ||
            pointers.size ||
            air.active ||
            hall.active
          ) {
            arrivalView = null
          } else {
            const dx = arrivalView[4] - position.x,
              dz = position.z - arrivalView[5]
            const delta = Math.atan2(dx, dz) - wantYaw
            const arc = Math.atan2(Math.sin(delta), Math.cos(delta))
            const targetPitch = clamp(
              Math.atan2((arrivalView[7] || 1.95) - position.y, Math.hypot(dx, dz)),
              -0.31,
              0.56,
            )
            wantYaw += clamp(arc * (1 - Math.exp(-4 * dt)), -dt * 1.36, dt * 1.36)
            wantPitch = mix(wantPitch, targetPitch, 1 - Math.exp(-3.5 * dt))
            if (Math.abs(arc) + Math.abs(wantPitch - targetPitch) < 0.006) arrivalView = null
          }
        }
        if (hall.active) {
          if (hall.wing?.goal) {
            if (len > 0.06 || keysX || keysY) hall.wing.cancel()
            else {
              const look = hall.wing.guide(dt, yaw)
              const arc = Math.atan2(Math.sin(look.yaw - yaw), Math.cos(look.yaw - yaw))
              // guide() already limits radians per second. Applying the mouse
              // smoothing again makes a turn take longer at high frame rates.
              yaw = wantYaw = yaw + arc
              wantPitch = look.pitch
              if (look.transfer) returnDoor = look.transfer
              if (look.notice) {
                heading = wantYaw
                toast(look.notice, 1800)
              }
            }
          }
          if (len > 0.06) {
            if (hall.seated) sit()
            const step =
                ((jog || down('ShiftLeft') || down('ShiftRight') ? 3.3 : 2.15) * dt) /
                Math.max(len, 1),
              s = Math.sin(yaw),
              c = Math.cos(yaw)
            const dx = (x * c - z * s) * step,
              dz = (x * s + z * c) * step
            returnDoor = access?.exit(hall.wing, dx, dz) || hall.move(dx, dz)
            // Part the curtain before crossing, from either side of the balcony.
            if (
              hall.residence?.balcony &&
              hall.closed &&
              Math.abs(hall.pos.z + 5.51) < 0.57 &&
              Math.abs(hall.pos.x) < 1.134
            )
              lesson()
            if (hall.landing) {
              const floor = $('hall-floor')
              if (floor.textContent !== hall.switchTo) {
                floor.textContent = hall.switchTo
                floor.title = floor.textContent + ' (V)'
              }
            }
            $('seat').textContent = '就座'
          }
        } else if (air.active) {
          air.update(dt, x, z, 0, yaw, jog || down('ShiftLeft') || down('ShiftRight'))
          if (air.tour?.active) {
            yaw = wantYaw = air.tour.yaw
            pitch = wantPitch = air.tour.pitch
          } else if (air.circle) {
            wantYaw = air.circle.angle
            wantPitch = air.circle.pitch
          }
        } else if (len > 0.06) {
          if (dismissWalkHint) {
            dismissWalkHint()
            dismissWalkHint = null
          }
          if (garden?.active) standOutside()
          if (guide.moving) guide.setMoving(false)
          const step =
            ((jog || pressed.has('ShiftLeft') || pressed.has('ShiftRight') ? 8.7 : 3.36) * dt) /
            Math.max(len, 1)
          const u = position.x,
            v = position.z,
            s = Math.sin(yaw),
            c = Math.cos(yaw)
          const dx = (x * c - z * s) * step,
            dz = (x * s + z * c) * step
          const tread = access?.climb(position, dx, dz)
          if (tread && tread !== true) pendingEntry = tread
          if (!tread) field.walk(position, dx, dz)
          if (!tread && site.rooms && z < -0.27) {
            const candidate = Campus.nearby(site, position, invited)
            if (candidate && Campus.crossed(candidate, position, dx, dz)) pendingDoor = candidate
          }
          if (!tread && !pendingDoor && access) pendingEntry = access.cross(u, v, dx, dz)
          walked += Math.hypot(position.x - u, position.z - v)
        } else if (guide.moving) {
          const u = position.x,
            v = position.z
          const angle = guide.advance(
            position,
            (jog || down('ShiftLeft') || down('ShiftRight') ? 8.7 : 3.36) * dt,
            dt,
          )
          walked += Math.hypot(position.x - u, position.z - v)
          if (keysX || keysY || pointers.size) freeLook = 2.5
          if (freeLook > 0) freeLook -= dt
          else if (angle !== null) {
            const arc = Math.atan2(Math.sin(angle - wantYaw), Math.cos(angle - wantYaw))
            wantYaw += clamp(arc * (1 - Math.exp(-4.5 * dt)), -dt * 1.45, dt * 1.45)
            wantPitch = mix(wantPitch, -0.095, 1 - Math.exp(-2.1 * dt))
          }
        }
        pose.p.copy(garden?.active ? garden.eye : hall.active ? hall.pos : position)
        pose.q.setFromEuler(euler.set(pitch, -yaw, 0, 'YXZ'))
        pose.fov = 0.91
        if (hall.reading || garden?.active) {
          // On narrow screens lean over the typeset page. Keep both leaves
          // visible on landscape displays, including ultrawide phones.
          const aspect = view.clientWidth / Math.max(1, view.clientHeight)
          const lean = clamp((0.94 - aspect) / 0.25, 0, 1)
          // Lean towards the text in the local frame of the desk. Leaving
          // part of the left page exposed keeps both tap directions usable.
          const angle = garden?.active ? garden.yaw : hall.seatYaw
          pose.p.x += lean * 0.184 * Math.cos(angle)
          pose.p.z += lean * 0.184 * Math.sin(angle)
          pose.fov =
            ((Math.max(0.75, 0.379 * aspect) * Math.max(1.06, aspect)) / aspect) *
            (1 - 0.435 * lean)
        }
        elapsed += dt
      } else {
        const f = car.pose(time, state.comfort)
        pose.p.copy(f.p)
        pose.speed = f.speed
        pose.fov = f.fov
        pose.q.copy(f.q)
        pose.q.multiply(offset.setFromEuler(euler.set(pitch, -yaw, 0, 'YXZ')))
        elapsed = time
      }
    }
    function draw(photo = false) {
      if (guide.mesh) guide.mesh.visible = !clean && !photo && !air.active
      if (hall.active) {
        hall.paint(pose.p, pose.q, pose.fov / zoom, elapsed)
        if (hall.wing) school.refresh(yaw)
        return
      }
      world.draw(pose.p, pose.q, pose.fov / zoom, elapsed, !walking)
    }
    function update(at) {
      const gap = at - last,
        dt = last ? clamp(gap * 0.001, 0, 0.095) : 0
      last = at
      const active =
        dirty ||
        (hall.active && (hall.lessonView?.moving || hall.wing?.goal)) ||
        air.motion ||
        guide.moving ||
        arrivalView ||
        pressed.size ||
        pointers.size ||
        stick.id !== null ||
        Math.abs(wantYaw - yaw) + Math.abs(wantPitch - pitch) + Math.abs(wantZoom - zoom) >
          0.0003 ||
        (!walking && playing && !scrub)
      if (!active) {
        if (world.weather.active) {
          if (at - lastDraw < 25) return
        } else if (!walking || at - lastDraw < 100) return
      }
      // Standing still lowers the redraw rate. Advance ambient motion by
      // the interval between rendered frames, including the skipped ticks.
      const frameTime = active ? dt : clamp((at - lastDraw) * 0.001, 0, 0.145)
      world.weather.update(frameTime)
      locate(frameTime)
      if (service.landed && !walking) {
        const stop = service.landed
        service.cancel()
        service.atStation = true
        playing = false
        cleanMode(false)
        walk(chapters[stop.index])
        toast('已到「' + stop.name + '」　·　G 回到列车', 3000)
        return
      }
      if (pendingEntry) {
        const target = pendingEntry
        pendingEntry = null
        visit(target.place, false, false, null, { ...target, moving: true })
        return
      }
      if (pendingDoor) {
        const target = pendingDoor
        pendingDoor = null
        visit(target)
        return
      }
      if (returnDoor) {
        throughExit(returnDoor)
        return
      }
      draw()
      lastDraw = at
      if (active && state.quality === -1 && gap > 1 && gap < 150) {
        perfMs += gap
        perfN++
        if (perfMs > 1650 && perfN >= 22) {
          const avg = perfMs / perfN
          perfMs = perfN = 0
          const next = clamp(adaptive + (avg > 31 ? -0.12 : avg < 18 ? 0.045 : 0), 0.56, 1)
          if (next !== adaptive) {
            adaptive = next
            resize()
            dirty = true
            return
          }
        }
      }
      if (at - lastUI > 80 || dirty || at === 0) showInfo(at)
      dirty = false
    }
    // The lightweight poster is immediately visible, including without WebGL.
    // Switching climate previews the actual scene at the same fixed camera.
    let coverTime = 0,
      needCover = true
    const vantage = car.pose(
      { q: 12.05, s: 124.1, y: 0.1, p: 388.7, h: 232, z: 1.33 }[site.key] || 0,
      1,
    )
    function preview(at) {
      const special = state.weather !== 0 || state.season !== (site.zh ? 1 : 2) || state.daypart !== 1
      if (!special && world.weather.phase === 1) {
        main.removeAttribute('data-preview')
        return
      }
      if (!needCover && !world.weather.active) return
      if (!needCover && at - coverTime < (world.weather.phase < 1 ? 30 : 80)) return
      world.weather.update(coverTime ? clamp((at - coverTime) * 0.001, 0, 0.12) : 0.016)
      world.draw(vantage.p, vantage.q, 0.93, 1, !site.sightseeing)
      main.dataset.preview = 'yes'
      needCover = false
      coverTime = at
    }
    function loop(at) {
      if (started && !lock()) update(at)
      else {
        last = 0
        if (!started && !document.hidden && !lost && !line.waiting) preview(at)
      }
      requestAnimationFrame(loop)
    }

    let takingPhoto = false
    function picture() {
      if (lost || !started || takingPhoto) return
      // Render a new frame at the requested size. Do not enlarge the low-resolution
      // live image. Restore the old backing store immediately after the copy.
      const beforeW = world.w,
        beforeH = world.h,
        glass = world.gl.getContext()
      const aspect =
        Math.max(main.clientWidth, main.clientHeight) /
        Math.max(1, Math.min(main.clientWidth, main.clientHeight))
      const limit = Math.min(
        glass.getParameter(glass.MAX_RENDERBUFFER_SIZE),
        world.gl.capabilities.maxTextureSize,
      )
      const pixels = Math.min(state.photo || Infinity, limit, Math.sqrt(8800000 * aspect))
      const k = pixels / Math.max(main.clientWidth, main.clientHeight)
      const w = state.photo ? Math.max(1, Math.round(k * main.clientWidth)) : beforeW
      const h = state.photo ? Math.max(1, Math.round(k * main.clientHeight)) : beforeH
      const short = Math.min(w, h),
        target = Campus.canvas(w, h),
        ctx = target.getContext('2d', { alpha: false })
      const filename =
        site.campus +
        '-' +
        (hall.active ? hall.title : places[closest()][0]) +
        '-' +
        Date.now() +
        '.jpg'
      takingPhoto = true
      try {
        world.size(w, h)
        draw(true)
        if (
          view.width !== w ||
          view.height !== h ||
          glass.isContextLost() ||
          glass.drawingBufferWidth !== w ||
          glass.drawingBufferHeight !== h
        )
          throw Error('size')
        ctx.drawImage(view, 0, 0)
        ctx.font = '500 ' + Math.max(11, short * 0.017) + 'px system-ui'
        ctx.fillStyle = 'white'
        ctx.shadowColor = 'black'
        ctx.shadowBlur = 4
        ctx.shadowOffsetY = 1
        ctx.fillText(
          (site.key === 'h' ? 'WangXizhe-dev · CC BY 4.0  |  ' : '') +
            '© OpenStreetMap contributors · openstreetmap.org/copyright',
          w * 0.018,
          h - short * 0.018,
          w * 0.963,
        )
        target.toBlob(
          (blob) => {
            takingPhoto = false
            target.width = target.height = 1
            if (!blob) {
              toast('当前浏览器无法保存照片')
              return
            }
            const a = document.createElement('a')
            a.download = filename
            a.href = URL.createObjectURL(blob)
            a.click()
            setTimeout(() => URL.revokeObjectURL(a.href), 15000)
            toast('已生成照片　' + w + ' × ' + h)
          },
          'image/jpeg',
          0.953,
        )
      } catch {
        takingPhoto = false
        toast('照片过大，请在设置中选择较低分辨率')
      } finally {
        world.size(beforeW, beforeH)
        dirty = true
        last = 0
      }
    }
    const operations = {
      ...($('hall-floor') ? { 'hall-floor': changeFloor } : {}),
      ...(exhibit ? { 'open-gallery': () => exhibit.show(exhibit.i) } : {}),
      stop: cover,
      enter: invite,
      seat: sit,
      lesson,
      lamp,
      board: () => ride(0),
      startair: () => launch(),
      launch: restrictAir,
      return: restrictAir,
      overlook,
      orbit,
      ...($('cruise') ? { cruise: () => cruise() } : {}),
      startwalk: () => walk(chapters[0]),
      ...($('startplaces') ? { startplaces: () => school?.browse ? school.browse() : map.show(site.rooms[0][0]) } : {}),
      home: cover,
      map: map.show,
      info: map.show,
      camera: picture,
      play: playback,
      rate: drive.open,
      jog: fast,
      reset: () => back(),
      clean: () => cleanMode(),
      show: () => cleanMode(false),
      switch: toggle,
      again: () => ride(0, true),
      explore: () => walk(),
    }
    for (const [id, fn] of Object.entries(operations))
      $(id).onclick = () => {
        fn()
        if (started && !lock()) view.focus({ preventScroll: true })
      }
    for (const [name, t] of chapters) {
      const dot = document.createElement('span')
      dot.title = name + ' · ' + clock(t)
      dot.style.left = (100 * t) / duration + '%'
      $('ticks').append(dot)
    }
    transport.oninput = () => seek(+transport.value)
    transport.onpointerdown = (e) => {
      transport.setPointerCapture(e.pointerId)
      scrub = true
    }
    transport.onlostpointercapture = () => {
      scrub = false
      dirty = true
    }
    transport.onchange = () => {
      dirty = true
    }
    transport.onpointerup = () => {
      scrub = false
      view.focus({ preventScroll: true })
    }
    const pad = $('pad')
    function movePad(e) {
      if (e.pointerId !== stick.id) return
      const r = pad.getBoundingClientRect()
      let x = e.clientX - (r.x + r.width / 2),
        y = e.clientY - (r.y + r.height / 2)
      const m = Math.max(r.width * 0.327, Math.hypot(x, y))
      stick.x = x / m
      stick.y = y / m
      pad.firstElementChild.style.transform =
        'translate(' + stick.x * r.width * 0.315 + 'px,' + stick.y * r.height * 0.315 + 'px)'
    }
    pad.onpointerdown = (e) => {
      if (stick.id !== null || e.button !== 0) return
      if (hall.active && hall.wing?.goal) hall.wing.cancel()
      stick.id = e.pointerId
      pad.setPointerCapture(e.pointerId)
      movePad(e)
    }
    pad.onpointermove = movePad
    pad.onlostpointercapture = (e) => {
      if (e.pointerId === stick.id) {
        stick.x = stick.y = 0
        stick.id = null
        pad.firstElementChild.style.transform = ''
      }
    }
    function difference() {
      const [a, b] = pointers.values()
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    main.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !main.hasAttribute('data-touch')) {
        main.dataset.touch = 'true'
        if (walking) $('pad').hidden = false
      }
    })
    if (site.zh) {
      // A native fling can swallow the next button tap after a fast swipe.
      // Keep short taps on the scene available for doors and signs.
      const drag = (e) => {
        if (!e.cancelable) return
        if (e.currentTarget === pad || [...pointers.values()].some((pt) => pt.move > 5))
          e.preventDefault()
      }
      for (const surface of [view, pad])
        surface.addEventListener('touchmove', drag, { passive: false })
    }
    // Opening a dialog during pointerup can put its buttons under the
    // compatibility click on touch screens. Wait for that click on the canvas.
    let tapModal
    view.onclick = () => {
      const open = tapModal
      tapModal = null
      open?.()
    }
    view.onpointerdown = (e) => {
      tapModal = null
      if (e.button > 0 || !started) return
      view.setPointerCapture(e.pointerId)
      view.focus({ preventScroll: true })
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, move: 0 })
      if (pointers.size === 2) {
        gesture = difference()
        for (const pt of pointers.values()) pt.move = 99
      }
    }
    view.onpointermove = (e) => {
      const pt = pointers.get(e.pointerId)
      if (!pt) return
      const dx = e.clientX - pt.x,
        dy = e.clientY - pt.y
      pt.x = e.clientX
      pt.y = e.clientY
      pt.move += Math.hypot(dx, dy)
      if (pointers.size === 2) {
        const gap = difference()
        if (gesture > 4 && gap > 2) wantZoom = clamp((wantZoom * gap) / gesture, 0.8, 2.5)
        gesture = gap
        return
      }
      if (air.active && (dx || dy)) air.free()
      if (hall.active && pt.move > 5) hall.wing?.cancel()
      if (dx || dy) arrivalView = null
      const k =
        (state.direction * state.sense * 0.01 * 2.32) /
        Math.max(355, Math.min(view.clientHeight, view.clientWidth)) /
        zoom
      wantYaw += dx * k
      wantPitch = clamp(wantPitch - dy * k, air.active ? -1.563 : -1.32, 1.32)
    }
    view.onpointerup = (e) => {
      const pt = pointers.get(e.pointerId)
      if (!pt || pt.move > 5 || !walking || air.active) return
      const r = view.getBoundingClientRect()
      const x = (2 * (e.clientX - r.x)) / r.width - 1,
        y = 1 - (2 * (e.clientY - r.y)) / r.height
      if (garden?.active) {
        garden.tap(x, y)
        dirty = true
        return
      }
      if (!hall.active) {
        const stop = world.readBoard?.(x, y, field)
        if (Number.isInteger(stop)) tapModal = () => map.show(stop)
        else if (nearbyEntry && access.hit(nearbyEntry, world.cam, x, y)) invite()
        else if (site.rooms && near && Campus.doorHit(near, world.cam, x, y, field)) visit(near)
        return
      }
      const what = hall.tap(x, y)
      if (what === 'page' || what === 'previous') {
        hall.turnPage(what === 'page' ? 1 : -1)
        dirty = true
      } else if (Number.isInteger(what?.slide) && projection) {
        hall.lesson = what.slide
        hall.redraw()
        dirty = true
        tapModal = () => projection.show()
      } else if (Number.isInteger(what?.walkLevel))
        school.visit(what.walkLevel, 'stair', what.stair)
      else if (what === 'handset') tapModal = () => handset.show()
      else if (Number.isInteger(what?.choice)) handset.submit(what.choice)
      else if (what === 'lesson' || what === 'curtain') lesson()
      else if (what === 'exit' || what?.gate) throughExit(what?.gate)
      else if (what === 'floor') changeFloor()
      else if (Array.isArray(what) || what?.loft) sit(what)
      else if (Number.isInteger(what?.issue)) {
        hall.page = what.issue
        hall.printGuide()
        if (!hall.seated) sit()
        dirty = true
      } else if (what === 'desktop') tapModal = () => map.show(hall.place[0])
      else if (Number.isInteger(what?.panel)) tapModal = () => exhibit?.show(what.panel)
      else if (Number.isInteger(what?.stop)) tapModal = () => map.show(what.stop)
    }
    view.onlostpointercapture = (e) => pointers.delete(e.pointerId)
    view.ondblclick = () => {
      // A tap on a three-dimensional sign may already have opened the map.
      // A second click must not tilt the walk camera behind that dialog.
      if (!hall.active && !lock()) back()
    }
    view.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        wantZoom = clamp(wantZoom * Math.exp(-e.deltaY * 0.00084), 0.8, 2.5)
      },
      { passive: false },
    )
    main.addEventListener('contextmenu', (e) => {
      if (!e.target.closest('a')) e.preventDefault()
    })
    const actions = {
      Space: playback,
      KeyG: toggle,
      KeyC: () => line.open(),
      KeyY: () => ui.climate.cycle(),
      KeyJ: () => ui.climate.daypart(),
      KeyH: () => ui.climate.season(),
      KeyP: picture,
      KeyR: () => back(),
      KeyZ: () => cleanMode(),
      KeyI: invite,
      KeyL: lesson,
      KeyK: lamp,
      KeyU: restrictAir,
      KeyT: overlook,
      KeyO: orbit,
      KeyM: map.show,
      KeyB: () => $('music').click(),
      KeyF: () => fullscreenSafe(),
      Slash: () => $('options').click(),
      Escape: () => {
        if (clean) cleanMode(false)
        else if (!document.fullscreenElement) $('options').click()
      },
    }
    function fullscreenSafe() {
      if (!$('full').hidden) $('full').click()
    }
    function key(e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
      const k = e.code
      if (!drive.panel.hidden) {
        if (k === 'Escape') {
          e.preventDefault()
          drive.hide()
          return
        }
        if (
          ['SELECT', 'INPUT'].includes(e.target.tagName) &&
          [
            'ArrowLeft',
            'ArrowRight',
            'ArrowUp',
            'ArrowDown',
            'Home',
            'End',
            'PageUp',
            'PageDown',
            'Enter',
          ].includes(k)
        )
          return
        if (['KeyM', 'Slash', 'KeyC'].includes(k)) drive.hide()
      }
      if (k === 'KeyM' && atlas.open) {
        if (!e.repeat) atlas.close()
        return
      }
      if (lock()) return
      if (
        !started &&
        ![
          'KeyM',
          'KeyB',
          'KeyF',
          'Slash',
          'Space',
          'KeyI',
          'KeyU',
          'KeyY',
          'KeyH',
          'KeyJ',
          'KeyC',
        ].includes(k)
      )
        return
      if (e.target === transport && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(k)) return
      if (k === 'Space' && e.target.closest?.('button,select,a')) return
      if (hall.active && hall.lessonView?.answer && /^(Digit|Numpad)[123]$/.test(k)) {
        e.preventDefault()
        if (!e.repeat) handset.submit(Number(k.slice(-1)) - 1)
        return
      }
      if (k === 'KeyV' && air.active && air.tour) {
        e.preventDefault()
        if (!e.repeat) cruise()
        return
      }
      if (hall.active && hall.wing && school.key(k, e.repeat, e.shiftKey)) {
        e.preventDefault()
        return
      }
      if (k === 'KeyV' && !hall.active && main.dataset.mode === 'walk' && !guide.path && !guide.trip && school?.browse) {
        e.preventDefault()
        if (!e.repeat) school.browse()
        return
      }
      if (k === 'KeyV' && hall.active && hall.switchTo) {
        e.preventDefault()
        if (!e.repeat) changeFloor()
        return
      }
      if (k === 'KeyV' && hall.active && hall.layout === 'yqGallery' && exhibit) {
        e.preventDefault()
        if (!e.repeat) exhibit.show(exhibit.i)
        return
      }
      if (
        k === 'KeyV' &&
        walking &&
        !hall.active &&
        !air.active &&
        (guide.path || guide.trip?.waiting)
      ) {
        e.preventDefault()
        if (!e.repeat) {
          if (garden?.active) standOutside()
          $('stroll').click()
        }
        return
      }
      if (air.active && (k === 'KeyE' || k === 'KeyQ')) {
        e.preventDefault()
        if (!e.repeat) air.press(k, k === 'KeyE' ? 1 : -1)
        return
      }
      if (
        (hall.active || (walking && garden && !air.active && garden.nearest(position))) &&
        k === 'KeyE'
      ) {
        e.preventDefault()
        if (!e.repeat) sit()
        return
      }
      if (!walking && started && (k === 'KeyN' || (k === 'KeyG' && e.shiftKey))) {
        e.preventDefault()
        if (!e.repeat) $(k === 'KeyN' ? 'repeat' : 'hop').click()
        return
      }
      if (hall.active && hall.kind === 'dorm' && hall.lofts.length && k === 'KeyX') {
        e.preventDefault()
        if (!e.repeat) {
          if (hall.seated && !hall.onBunk) sit()
          sit({ loft: hall.nearestLoft() })
        }
        return
      }
      if (!walking && started && k === 'KeyX') {
        e.preventDefault()
        if (!e.repeat) cover()
        return
      }
      if (!walking && started && ['Equal', 'Minus', 'NumpadAdd', 'NumpadSubtract'].includes(k)) {
        e.preventDefault()
        drive.adjust(k === 'Equal' || k === 'NumpadAdd' ? 1 : -1)
        return
      }
      if (!walking && started && ['ArrowLeft', 'ArrowRight'].includes(k)) {
        e.preventDefault()
        seek(time + (k === 'ArrowRight' ? 5 : -5))
        return
      }
      if (actions[k]) {
        e.preventDefault()
        if (!e.repeat) actions[k]()
      } else if (
        started &&
        [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'KeyQ',
          'KeyE',
          'ShiftLeft',
          'ShiftRight',
          'ArrowLeft',
          'ArrowRight',
          'ArrowUp',
          'ArrowDown',
        ].includes(k)
      ) {
        e.preventDefault()
        pressed.add(k)
      }
    }
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', (e) => {
      pressed.delete(e.code)
      air.release(e.code)
    })
    window.addEventListener('blur', clear)
    document.addEventListener('visibilitychange', clear)
    for (const d of [atlas, dialog, line.box, exhibit?.box, handset?.box, projection?.box].filter(
      Boolean,
    )) {
      // Native close is dispatched on a later frame and could erase a key
      // already pressed after dismissal. Observe only the actual transition.
      new MutationObserver(clear).observe(d, { attributeFilter: ['open'] })
    }
    new ResizeObserver(() => {
      needCover = true
      resize()
      dirty = true
    }).observe(main)
    main.addEventListener('preference', (e) => {
      needCover = true
      if (['weather', 'daypart', 'season'].includes(e.detail)) {
        world.setWeather(state.weather, state.daypart, state.season)
        if (started) toast(ui.climate.text(), 1500)
      }
      if (e.detail === 'repeat' && service.pending && service.pending.index === 0) {
        service.pending.t = state.repeat ? 0 : duration
      }
      dirty = true
      if (e.detail !== 'quality') return
      world.quality(state.quality)
      adaptive = 1
      resize()
      dirty = true
    })
    view.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      lost = true
      clear()
      toast('图形环境中断，正在尝试恢复…', 15000)
    })
    view.addEventListener('webglcontextrestored', () => {
      hall.refresh()
      world.refresh()
      resize()
      lost = false
      clear()
      toast('画面已恢复')
    })
    world.setWeather(state.weather, state.daypart, state.season, true)
    if (site.directory) world.draw(vantage.p, vantage.q, 0.93, 1, false)
    else draw()
    await pause()
    for (const id of ['board', 'startwalk', 'startair', 'map']) $(id).disabled = false
    $('progress').hidden = true
    if ($('startplaces')) {
      $('startplaces').disabled = false
      report(site.directory
        ? site.directory.sites.size + ' 栋建筑　·　' + site.directory.stairs.length + ' 组楼梯　·　' + new Set(site.directory.spans.map(s => s.index)).size + ' 组连廊'
        : site.rooms.length + ' 个室内入口　·　打开地图选路线')
    } else report((mobile.matches ? '滑动环顾' : '鼠标拖动环顾') + '　·　到站下车，步行看校园')
    main.dataset.ready = 'true'
    const params = new URLSearchParams(location.search)
    const landmark = access?.landmark(params.get('place')) || params.get('place')
    const requested =
      places.find((p) => p[0] === landmark) ||
      places[clamp(parseInt(params.get('stop')) || 0, 0, places.length - 1)]
    const start = params.has('stop') || params.has('place') ? places.indexOf(requested) : -1
    const stair = access && Number(params.get('stair'))
    if (access?.bookmark) {
      window.addEventListener('hashchange', () => {
        if (!lost) access.bookmark(location.hash)
      })
    }
    if (access?.bookmark?.(location.hash)) {
      // The shared address points to an exact room or outdoor view.
    } else if (
      stair &&
      Number.isInteger(stair) &&
      document.querySelector('[data-stair="' + stair + '"]')
    ) {
      if (!access.visitStair?.(stair, Number(params.get('floor'))))
        document.querySelector('[data-stair="' + stair + '"]').click()
    } else if (params.get('mode') === 'walk') {
      const trail = params.get('trail')
      if (!trail || trail === 'sky' || !startTrail(trail, start)) walk(requested)
    } else if (params.get('mode') === 'inside') {
      const places = site.entryOptions || Campus.rooms(site)
      const annex = places.find((r) => Campus.readingHalls?.[r[1]]?.title === params.get('room'))
      const wing =
        school && places.find((r) => Campus.school.schools.get(r[6])?.label === params.get('room'))
      const place =
        annex ||
        access?.room(params.get('room')) ||
        places.find((r) => r[1] === params.get('room')) ||
        (wing && [wing[0], params.get('room'), ...wing.slice(2)]) ||
        // Bookmarks predating the identification of the old fifth department.
        (site.key === 's' &&
          params.get('room') === '教学楼' &&
          places.find((r) => r[6] === 301769848)) ||
        places.find((r) => r[0] === parseInt(params.get('stop'))) ||
        places.find((r) => r[5] === params.get('kind')) ||
        places.find((r) => r[5] === 'classroom') ||
        places[0]
      visit(place, true, place[5] === 'dorm' ? params.get('sample') : !!annex, params.get('view'))
      if (school && hall.wing) school.followBookmark(params.get('to'))
    } else if (params.get('mode') === 'air') {
      if (params.get('trail') !== 'sky' || !startTrail('sky', start)) {
        const c = requested
        launch({ x: c[2], z: c[3] }, places.indexOf(c))
        if (params.get('orbit') === '1') orbit()
      }
    } else if (params.get('mode') === 'ride')
      ride(Number(params.get('t')) || 0, params.get('play') === '1')
    line.arrive()
    requestAnimationFrame(loop)
  }
  init().catch(ui.fail)
})()
