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
    world.setWeather(state.weather)
    world.weather.set(state.weather, true)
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
      duration = path.duration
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
    let anchor = null,
      skyPitch = -0.59,
      door = null,
      near = null,
      returnDoor = false,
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
    const lock = () => atlas.open || dialog.open || document.hidden || lost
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
      const look = hall.active && hall.seated ? seatAim() : null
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
      for (let i = 0; i < chapters.length; i++) {
        const d = Math.hypot(chapters[i][2] - position.x, chapters[i][3] - position.z)
        if (d < best) {
          best = d
          result = i
        }
      }
      return result
    }
    function current() {
      if (hall.active)
        return { p: position, yaw: door.heading, index: hall.reading ? hall.page : hall.place[0] }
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
      $('board').focus({ preventScroll: true })
    }
    function transition() {
      drive.hide()
      clear()
      main.dataset.mode = hall.active ? 'inside' : air.active ? 'air' : walking ? 'walk' : 'ride'
      $('flight').hidden = $('return').hidden = $('overlook').hidden = !air.active
      $('launch').hidden = air.active || hall.active
      $('seat').hidden = $('lesson').hidden = $('lamp').hidden = !hall.active
      $('seat').textContent = '就座'
      $('lesson').textContent = '换板书'
      $('lamp').textContent = hall.lights ? '关灯' : '开灯'
      $('enter').hidden = true
      near = null
      returnDoor = false
      $('home').querySelector('small').textContent = hall.active ? '教学空间 · 示意' : site.campus
      $('jog').lastChild.textContent = air.active ? '加速' : '快走'
      for (const id of ['play', 'stop', 'rate']) $(id).hidden = walking
      $('jog').hidden = !walking
      $('pad').hidden = !walking || !(mobile.matches || main.hasAttribute('data-touch'))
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
    function visit(place, fromMap = false) {
      if (lost) return
      if (fromMap) {
        // The pair of teaching wings in Zhuhai share a chapter but have different doors.
        const entry = chapters[place[0]].slice()
        if (site.zh)
          entry.splice(2, 4, place[2] + (place[2] < 0 ? 6 : -6), place[3], place[2], place[3])
        walk(entry)
      }
      if (!walking || air.active || hall.active) return
      guide.cancel()
      door = { heading, yaw, pitch, zoom }
      hall.visit(place)
      yaw = wantYaw = heading = 0
      pitch = wantPitch = 0.017
      zoom = wantZoom = 1
      transition()
      toast(place[1] + '　·　示意空间，前方教室，右侧阅览室', 3200)
    }
    function leaveHall(render = true) {
      if (!hall.active) return
      hall.leave()
      main.removeAttribute('data-reading')
      seatedView = null
      heading = door.heading
      pitch = wantPitch = door.pitch
      zoom = wantZoom = door.zoom
      yaw = wantYaw = door.yaw
      door = null
      if (!render) return
      transition()
      toast('已回到校园')
    }
    function invite() {
      if (hall.active) {
        leaveHall()
        return
      }
      if (near) {
        visit(near)
        return
      }
      const list = Campus.rooms(site),
        p = pose.p
      const dist = (r) => (r[2] - p.x) ** 2 + (r[3] - p.z) ** 2
      const nearest = list.reduce((a, b) => (dist(a) < dist(b) ? a : b))
      map.show(nearest[0])
    }
    function seatAim() {
      return hall.reading
        ? { yaw: 0, pitch: -0.784 }
        : { yaw: Math.atan2(-1.41 - hall.pos.x, hall.pos.z + 5.42), pitch: 0.045 }
    }
    function sit() {
      if (!hall.active) return
      if (!hall.seated) seatedView = { yaw, pitch, zoom }
      hall.seat()
      $('seat').textContent = hall.seated ? '起身' : '就座'
      $('lesson').textContent = hall.reading ? '翻页' : '换板书'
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
    function lesson() {
      if (!hall.active) return
      if (hall.reading) hall.turnPage()
      else {
        hall.lesson = (hall.lesson + 1) % 3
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
      if (hall.active) {
        toast('先出楼，再放飞无人机')
        return
      }
      if (!started && chapters[index]) time = chapters[index][1]
      const active = air.active,
        place = point ? field.nearest(point.x, point.z) : started ? pose.p : path.get(time).p
      const angle = started ? aim(pose) : aim(car.pose(time, state.comfort))
      if (!active)
        anchor = { position: position.clone(), heading, yaw, pitch, zoom, jog, elapsed, walking }
      air.launch(place, active ? position.y : site.zh ? 46 : 62)
      if (!active && point) air.home.copy(started ? pose.p : path.get(time).p)
      const framing =
        Number.isInteger(index) && index >= 0 ? air.focusOn(chapters[index], index) : null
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
          ? chapters[index][0] + '　·　点环绕可绕地标飞行'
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
    function walk(target) {
      if (lost) return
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
      transition()
      toast(
        touched
          ? '已在附近步行　·　G 回到列车'
          : ch
            ? ch[0] +
              '　·　' +
              (mobile.matches ? '左侧摇杆移动，右侧滑动看四周' : 'WASD 行走，拖动看四周')
            : '已下车　·　' + (mobile.matches ? '用左侧摇杆移动' : '按 WASD 移动，Shift 快走'),
        3200,
      )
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
      } else b.title = hall.active ? '离开教学楼 (G)' : air.active ? '落地步行 (G)' : '回到列车 (G)'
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
          walk(field.nearest(position.x, position.z))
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
          : (state.repeat ? '第 ' + service.lap + ' 圈' : '单圈') +
            ' · ' +
            (next + 1) +
            ' / ' +
            chapters.length
        if ($('home').querySelector('small').textContent !== label)
          $('home').querySelector('small').textContent = label
      }
      if (selected !== next) {
        selected = next
        $('landmark').textContent = hall.active ? hall.place[1] : chapters[selected][0]
        $('landmark').title = chapters[selected][6]
      }
      if (walking && !hall.active && !air.active) {
        guide.follow(position, yaw)
        const suggest = Campus.nearby(site, position)
        if (near !== suggest) {
          near = suggest
          $('enter').hidden = !near
          if (near) glyph('enter', 'door', '进入' + near[1])
        }
      }
      if (air.active) {
        $('aerial').textContent =
          '无人机　↑ ' +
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
          if (!clean && !service.pending)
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
        if (hall.active) {
          if (len > 0.06) {
            if (hall.seated) sit()
            const step =
                ((jog || down('ShiftLeft') || down('ShiftRight') ? 3.3 : 2.15) * dt) /
                Math.max(len, 1),
              s = Math.sin(yaw),
              c = Math.cos(yaw)
            returnDoor = hall.move((x * c - z * s) * step, (x * s + z * c) * step)
            $('seat').textContent = '就座'
          }
        } else if (air.active) {
          air.update(dt, x, z, 0, yaw, jog || down('ShiftLeft') || down('ShiftRight'))
          if (air.circle) {
            wantYaw = air.circle.angle
            wantPitch = air.circle.pitch
          }
        } else if (len > 0.06) {
          const step =
            ((jog || pressed.has('ShiftLeft') || pressed.has('ShiftRight') ? 8.7 : 3.36) * dt) /
            Math.max(len, 1)
          const u = position.x,
            v = position.z,
            s = Math.sin(yaw),
            c = Math.cos(yaw)
          field.walk(position, (x * c - z * s) * step, (x * s + z * c) * step)
          walked += Math.hypot(position.x - u, position.z - v)
        }
        pose.p.copy(hall.active ? hall.pos : position)
        pose.q.setFromEuler(euler.set(pitch, -yaw, 0, 'YXZ'))
        pose.fov = 0.91
        if (hall.reading) {
          // On narrow screens lean over the typeset page. Keep both leaves
          // visible on landscape displays, including ultrawide phones.
          const aspect = view.clientWidth / Math.max(1, view.clientHeight)
          const lean = clamp((0.94 - aspect) / 0.25, 0, 1)
          pose.p.x += lean * 0.235
          pose.fov =
            ((Math.max(0.75, 0.379 * aspect) * Math.max(1.06, aspect)) / aspect) * (1 - 0.49 * lean)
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
        air.motion ||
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
      world.weather.update(active ? dt : clamp((at - lastDraw) * 0.001, 0, 0.13))
      locate(dt)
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
      if (returnDoor) {
        leaveHall()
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
    function loop(at) {
      if (started && !lock()) update(at)
      else last = 0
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
        (hall.active ? hall.place[1] : chapters[closest()][0]) +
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
      startwalk: () => walk(chapters[0]),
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
      if (stick.id !== null) return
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
    view.onpointerdown = (e) => {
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
      const k =
        (state.direction * state.sense * 0.01 * 2.32) /
        Math.max(355, Math.min(view.clientHeight, view.clientWidth)) /
        zoom
      wantYaw += dx * k
      wantPitch = clamp(wantPitch - dy * k, air.active ? -1.563 : -1.32, 1.32)
    }
    view.onpointerup = (e) => {
      const pt = pointers.get(e.pointerId)
      if (!pt || pt.move > 5 || !hall.active) return
      const r = view.getBoundingClientRect()
      const what = hall.tap(
        (2 * (e.clientX - r.x)) / r.width - 1,
        1 - (2 * (e.clientY - r.y)) / r.height,
      )
      if (what === 'page' || what === 'previous') {
        hall.turnPage(what === 'page' ? 1 : -1)
        dirty = true
      } else if (what === 'lesson') lesson()
    }
    view.onlostpointercapture = (e) => pointers.delete(e.pointerId)
    view.ondblclick = () => {
      if (!hall.active) back()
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
      KeyY: () => ui.climate.cycle(),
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
        if (['KeyM', 'Slash'].includes(k)) drive.hide()
      }
      if (k === 'KeyM' && atlas.open) {
        if (!e.repeat) atlas.close()
        return
      }
      if (lock()) return
      if (
        !started &&
        !['KeyM', 'KeyB', 'KeyF', 'Slash', 'Space', 'KeyI', 'KeyU', 'KeyY'].includes(k)
      )
        return
      if (e.target === transport && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(k)) return
      if (k === 'Space' && e.target.closest?.('button,select,a')) return
      if (air.active && (k === 'KeyE' || k === 'KeyQ')) {
        e.preventDefault()
        if (!e.repeat) air.press(k, k === 'KeyE' ? 1 : -1)
        return
      }
      if (hall.active && k === 'KeyE') {
        e.preventDefault()
        if (!e.repeat) sit()
        return
      }
      if (!walking && started && (k === 'KeyN' || (k === 'KeyG' && e.shiftKey))) {
        e.preventDefault()
        if (!e.repeat) $(k === 'KeyN' ? 'repeat' : 'hop').click()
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
    for (const d of [atlas, dialog]) {
      d.addEventListener('close', clear)
      new MutationObserver(clear).observe(d, { attributeFilter: ['open'] })
    }
    new ResizeObserver(() => {
      resize()
      dirty = true
    }).observe(main)
    main.addEventListener('preference', (e) => {
      if (e.detail === 'weather') {
        world.setWeather(state.weather)
        if (started) toast(TourWeather.names[state.weather] + '　·　Y 切换天气', 1200)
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
    draw()
    await pause()
    for (const id of ['board', 'startwalk', 'startair', 'map']) $(id).disabled = false
    $('progress').hidden = true
    report((mobile.matches ? '滑动环顾' : '鼠标拖动环顾') + '　·　到站下车，步行看校园')
    main.dataset.ready = 'true'
    const params = new URLSearchParams(location.search)
    if (params.get('mode') === 'walk')
      walk(chapters[clamp(parseInt(params.get('stop')) || 0, 0, chapters.length - 1)])
    else if (params.get('mode') === 'inside') {
      const places = Campus.rooms(site)
      visit(
        places.find((r) => r[1] === params.get('room') || r[0] === parseInt(params.get('stop'))) ||
          places[0],
        true,
      )
    } else if (params.get('mode') === 'air') {
      const c = chapters[clamp(parseInt(params.get('stop')) || 0, 0, chapters.length - 1)]
      launch({ x: c[2], z: c[3] }, chapters.indexOf(c))
      if (params.get('orbit') === '1') orbit()
    } else if (params.get('mode') === 'ride')
      ride(Number(params.get('t')) || 0, params.get('play') === '1')
    requestAnimationFrame(loop)
  }
  init().catch(ui.fail)
})()
