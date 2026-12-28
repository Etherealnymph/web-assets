// Deterministic geometry and input checks. The hooks below are appended only
// by a loopback request interceptor. Production code has no test entry points.
const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright-core')
const root = path.resolve(__dirname, '..')
const pages = ['jiangshan', 'fuchun', 'luoshen', 'qingming']

function inspect() {
  const route = rail.route,
    driver = route.driver,
    stops = rail.stops
  const check = (yes, why) => {
    if (!yes) throw Error(config.id + ' ' + why)
  }
  const first = route.sample(0),
    end = route.sample(route.duration)
  check(
    first.point.distanceTo(end.point) < 1e-7 &&
      Math.abs(first.yaw - end.yaw) < 1e-7 &&
      Math.abs(first.pitch - end.pitch) < 1e-7,
    'lap seam',
  )
  let peak = 0,
    minimum = 1e6,
    trials = 0,
    worst = 0
  for (let j = 0; j < route.nodes.length; j++) {
    const pt = route.nodes[j],
      a = route.sample(route.seconds[j]),
      b = route.sample(route.seconds[j + 1])
    const r = b.yaw - a.yaw,
      dt = route.seconds[j + 1] - route.seconds[j]
    const rate =
      (Math.hypot(Math.atan2(Math.sin(r), Math.cos(r)), a.pitch - b.pitch) * 180) / Math.PI / dt
    peak = Math.max(peak, rate)
    for (const dx of [-1.01, 0, 1.01])
      for (const dz of [-1.01, 0, 1.01])
        minimum = Math.min(minimum, pt.y - rail.floor(pt.x + dx, pt.z + dz))
  }
  check(peak < 33 && minimum > 3.5, 'unsafe turn or clearance')
  let late = 0
  for (const speed of [0.25, 0.75, 1, 1.5, 2])
    for (const repeat of [true, false]) {
      driver.factor = speed
      const run = new window.TourMotion(driver, route.chapters)
      let pos = run.advance(driver.timeAt(route.length - 1.2), 0.001, true)
      const next = run.request(pos, true).index
      check(next > 0, 'forced a stop at the lap seam')
      for (let j = 0; j < 25000 && !run.landed; j++) pos = run.advance(pos, 0.027, repeat)
      const at = repeat ? stops[next].t : route.duration
      check(
        run.landed?.index === (repeat ? next : 0) &&
          Math.abs(at - pos) < 0.001 &&
          run.speed === 0 &&
          run.lap === (repeat ? 2 : 1),
        'failed late request',
      )
      late++
    }
  driver.factor = 1
  for (const [k, s] of stops.entries()) {
    const interval = (stops[k + 1]?.t ?? route.duration) - s.t
    check(interval > 1 && interval < 33, 'bad station spacing: ' + s.name)
    worst = Math.max(interval, worst)
    for (const speed of [0.25, 0.75, 1, 1.5, 2])
      for (const loop of [true, false]) {
        driver.factor = speed
        const run = new window.TourMotion(driver, route.chapters)
        let t = s.t + 0.21,
          previous = Infinity,
          braking = 0
        run.request(t, loop)
        for (let n = 0; n < 50000; n++) {
          const dt = n % 2 ? 0.053 : 0.026
          t = run.advance(t, dt, loop)
          if (run.landed) break
          if (run.pending.braking) {
            check(run.speed <= previous + 0.0001, 'speed rose during braking')
            previous = run.speed
            braking += dt
          }
        }
        const target = (k + 1) % stops.length
        const time = target === 0 && !loop ? route.duration : stops[target].t
        check(
          run.landed?.index === target &&
            run.speed === 0 &&
            previous === 0 &&
            braking > 1 &&
            Math.abs(t - time) < 1e-5,
          'failed stop: ' + s.id + ' ' + speed + ' ' + loop,
        )
        trials++
      }
    driver.factor = 1
    disembark(s)
    check(
      canWalk(player.x, player.z, player.y) && distance(s.pose[0], s.pose[1]) < 4.8,
      'bad landing: ' + s.name,
    )
    const start = player.clone()
    const y = yaw,
      p = pitch
    beginFlight()
    modeAir('orbit')
    for (let j = 0; j < 450; j++) {
      flyStep(0.08, 0, 0, false)
      check(player.y > rail.floor(player.x, player.z) + 1.8, 'blocked drone path: ' + s.name)
    }
    recall()
    check(
      mode === 'walk' && player.distanceTo(start) < 1e-6 && yaw === y && pitch === p,
      'drone recall',
    )
  }
  let framed = 0
  for (const room of world.rooms) {
    disembark(stops[0])
    if (roomAtFoot()) standAt(world.docks[0].x, world.docks[0].z)
    enterRoom(room)
    check(roomAtFoot() === room, 'entry: ' + room.title)
    view(0)
    // Survey the visible inward plaque or the hanging scroll in each room.
    // The artist's outer sign may have identical text and face the other way.
    const caption =
      {
        inn: '孫羊正店',
        pharmacy: '趙太丞家',
        bridge: '雲水橋',
        gate: '千里江山',
        hamlet: '富春山居',
        poem: '翩若驚鴻',
      }[room.id] ?? room.title
    const sign = world.scene.children.find((node) => {
      if (node.name !== '题字 · ' + caption) return false
      node.updateWorldMatrix(true, false)
      const towards = new T.Vector3().subVectors(node.position, camera.position)
      return (
        towards.dot(camera.getWorldDirection(new T.Vector3())) > 0 &&
        towards.dot(node.getWorldDirection(new T.Vector3())) < 0
      )
    })
    check(sign, 'missing interior plaque: ' + room.title)
    const { width: plateW, height: plateH } = sign.geometry.parameters
    for (const [w, h] of [
      [320, 872],
      [390, 844],
      [740, 360],
      [1440, 900],
    ]) {
      const eye = camera.clone()
      eye.aspect = w / h
      eye.fov = eye.aspect < 0.89 ? 68 : 66
      eye.updateProjectionMatrix()
      eye.updateMatrixWorld()
      for (const x of [-1, 1])
        for (const y of [-1, 1]) {
          const p = new T.Vector3(x * plateW * 0.5, y * plateH * 0.5, 0)
            .applyMatrix4(sign.matrixWorld)
            .project(eye)
          check(
            Math.abs(p.x) < 0.982 && Math.abs(p.y) < 0.982 && p.z > 0 && p.z < 1,
            'clipped ' + room.title + ' @ ' + w + 'px ' + p.toArray(),
          )
        }
      framed++
    }
    const solids = world.scene.children.filter(
      (m) => m.isMesh && m.visible && !m.isInstancedMesh && m !== sign && !m.material.transparent,
    )
    for (const x of [-0.411, -0.165, 0, 0.165, 0.411]) {
      const ray = new T.Vector3(x * plateW, 0, 0)
        .applyMatrix4(sign.matrixWorld)
        .sub(camera.position)
      const cast = new T.Raycaster(
        camera.position,
        ray.clone().normalize(),
        0.125,
        ray.length() - 0.015,
      )
      const hit = cast.intersectObjects(solids, false)[0]
      check(
        !hit,
        'blocked lettering: ' +
          room.title +
          ' at ' +
          x +
          ' by ' +
          (hit?.object.name || hit?.object.type),
      )
    }
    enterRoom(room)
    check(!roomAtFoot(), 'exit: ' + room.title)
    const dx = room.inside.x - room.door.x,
      dz = room.inside.z - room.door.z
    for (let z = 0; z <= 40; z++) {
      const x = room.door.x + (dx * z) / 40,
        v = room.door.z + (dz * z) / 40,
        y = groundAt(config, x, v)
      check(canWalk(x, v, y), 'blocked door: ' + room.title)
    }
  }
  for (const spot of [...world.spots, ...foundNotes]) {
    check(
      standAt(spot.x, spot.z) && distance(spot.x, spot.z) < 3.6,
      'unreachable source or stamp: ' + (spot.name || spot.label),
    )
  }
  for (let n = 0; n < world.docks.length; n++) {
    const d = world.docks[n]
    moor(n)
    check(standAt(d.x, d.z), 'blocked dock')
    launch()
    check(mode === 'boat', 'launch failed')
    const heading = boatYaw
    riverView.turn(154, 62, 0.005)
    view(0.016)
    check(heading === boatYaw && Math.abs(riverView.pan) > 0.6, 'panning changed the helm')
    resetLook()
    check(!riverView.pan && !riverView.tilt, 'failed to look ahead')
    riverView.follow = true
    for (let j = 0; j < 60; j++) view(1 / 60)
    check(riverView.blend > 0.8, 'dock posts obstructing chase camera')
    riverView.follow = false
    const start = player.clone()
    keys.add('KeyW')
    for (let i = 0; i < 16; i++) move(0.04)
    keys.clear()
    check(player.distanceTo(start) > 0.06, 'moored boat cannot move')
    // A real steering lane through each span, one side of the central piles,
    // measured at the highest selectable rowing speed.
    if (n === 0) {
      const z = config.crossing
      const x = riverCenter(config, z) + (config.id === 'qingming' ? 0 : -3.3)
      player.set(x, -0.18, z + 17)
      boatVelocity = boatYaw = 0
      riverView.follow = true
      riverView.blend = 1
      keys.add('KeyW')
      keys.add('ShiftLeft')
      let under = 0
      for (let j = 0; j < 1100 && player.z > z - 15; j++) {
        move(1 / 60)
        view(1 / 60)
        const eye = camera.position,
          deck = bridgeY(config, eye.x, eye.z)
        if (deck != null) {
          under++
          check(eye.y + 0.23 < deck, 'chase camera crossed the bridge deck')
        }
      }
      keys.clear()
      check(under > 5 && player.z <= z - 15, 'blocked navigation channel')
      riverView.follow = false
      riverView.blend = 0
      player.copy(start)
      boatVelocity = 0
    }
    land(n)
    check(mode === 'walk', 'unable to moor')
  }
  closeRide()
  return {
    id: config.id,
    stops: stops.length,
    rooms: world.rooms.length,
    framed,
    trials,
    late,
    maximumGap: +worst.toFixed(2),
    length: +route.length.toFixed(1),
    duration: +route.duration.toFixed(2),
    minimum: +minimum.toFixed(2),
    peak: +peak.toFixed(2),
  }
}
function controls() {
  window.startMetrics = () => {
    const t = (window.trip = { dt: [], stops: new Set(), backwards: 0, maxTurn: 0, slow: [] })
    function observe(stamp) {
      if (mode === 'ride' && rail.playing) {
        if (t.last) {
          const dt = stamp - t.last
          if (dt > 0) {
            if (dt > 50) t.slow.push([t.dt.length, +rail.t.toFixed(3), +dt.toFixed(2)])
            t.dt.push(dt)
            t.maxTurn = Math.max(
              t.maxTurn,
              (camera.quaternion.angleTo(t.q) * 180000) / Math.PI / dt,
            )
            if (t.prev > rail.t && rail.motion.lap === 1) t.backwards++
          }
        } else t.start = stamp
        t.prev = rail.t
        t.last = stamp
        t.q = camera.quaternion.clone()
        t.stops.add(rail.closest().id)
        if (rail.motion.lap === 2 && rail.t > 0.32) {
          t.done = true
          t.end = stamp
          return
        }
      }
      requestAnimationFrame(observe)
    }
    requestAnimationFrame(observe)
  }
  window.inspect = inspect
  window.current = () => ({
    mode,
    weather: weather.index,
    playing: rail.playing,
    t: rail.t,
    length: rail.route.duration,
    lap: rail.motion.lap,
    speed: rail.motion.speed,
    repeat: rail.repeat,
    rate: rail.route.driver.factor,
    stop: rail.motion.pending?.index,
    room: roomAtFoot()?.id ?? null,
    airMode,
    entered,
    identity: config.id,
    boat: { heading: boatYaw, pan: riverView.pan, chase: riverView.follow },
  })
  window.toFirst = () => {
    rail.seek(rail.stops[1].t - 3.8)
    rail.motion.departure = 0
  }
  window.toEnd = () => {
    rail.seek(rail.route.duration - 0.28)
    rail.motion.departure = 0
  }
  window.startWalk = (index) => {
    const room = world.rooms.filter((b) => b.id !== 'bridge')[index]
    if (!room) return false
    if (mode !== 'walk') switchMode('walk')
    const { door, inside, id } = room
    standAt(door.x, door.z)
    pointCamera(inside.x, inside.z)
    return id
  }
}
async function interact(p, id, base) {
  await p.goto(base + 'paintings.html?scroll=' + id, { waitUntil: 'domcontentloaded' })
  await p.waitForFunction(() => !!window.inspect)
  const data = await p.evaluate(() => inspect())
  console.log(data)
  assert.equal(data.stops, [7, 8, 8, 10][pages.indexOf(id)])
  const state = () => p.evaluate(() => current())
  const press = (k) => p.keyboard.press(k)
  await p.click('#startRide')
  await p.waitForFunction(() => current().speed > 1)
  await press('Space')
  assert.equal((await state()).playing, false)
  await press('=')
  assert.equal((await state()).rate, 1.25)
  await press('-')
  assert.equal((await state()).rate, 1)
  await press('n')
  assert.equal((await state()).repeat, false)
  await press('n')
  await p.click('#go')
  await p.evaluate(() => toFirst())
  await press('g')
  assert.equal((await state()).stop, 1)
  await press('g')
  assert.equal((await state()).stop, undefined)
  await p.evaluate(() => toFirst())
  await p.click('#alight')
  await p.waitForFunction(() => current().mode === 'walk', null, { timeout: 20000 })
  await press('u')
  await press('j')
  assert.equal((await state()).airMode, 'top')
  await press('r')
  assert.equal((await state()).airMode, 'orbit')
  await press('u')
  assert.equal((await state()).mode, 'walk')
  await press('g')
  await p.evaluate(() => toEnd())
  await p.waitForFunction(() => current().lap === 2)
  await press('u')
  assert.equal((await state()).mode, 'fly')
  await press('u')
  assert.equal((await state()).mode, 'ride')
  await press('n')
  await p.evaluate(() => toEnd())
  await p.waitForFunction(() => !current().playing)
  const end = await state()
  assert.equal(end.t, end.length)
  await press('n')
  await press('Space')
  await press('Shift+g')
  assert.equal((await state()).mode, 'walk')
  for (let i = 0; ; i++) {
    const room = await p.evaluate((i) => startWalk(i), i)
    if (!room) break
    await p.keyboard.down('w')
    try {
      await p.waitForFunction((id) => current().room === id, room, { timeout: 6400 })
    } finally {
      await p.keyboard.up('w')
    }
    await press('i')
    assert.equal((await state()).room, null)
  }
  await p.click('[data-mode="boat"]')
  if ((await state()).mode !== 'boat') await press('e')
  const onWater = await state()
  assert.equal(onWater.mode, 'boat')
  await p.mouse.move(390, 368)
  await p.mouse.down()
  await p.mouse.move(742, 422, { steps: 6 })
  await p.mouse.up()
  const turn = await state()
  assert.equal(turn.boat.heading, onWater.boat.heading)
  assert.ok(Math.abs(turn.boat.pan) > 0.45)
  await press('o')
  await p.click('#artCompare')
  await p.click('#studyView')
  await p.waitForFunction(() => document.getElementById('studyText').textContent.includes('泛舟'))
  await p.click('#artClose')
  assert.equal((await state()).boat.pan, turn.boat.pan)
  await p.click('#viewReset')
  assert.equal((await state()).boat.pan, 0)
  await press('c')
  assert((await state()).boat.chase)
  await press('u')
  await press('u')
  assert.equal((await state()).mode, 'boat')
  await p.click('#boatView')
  assert.equal((await state()).boat.chase, false)
  await press('e')
  assert.equal((await state()).mode, 'walk')
  await press('o')
  await p.click('#artCompare')
  await p.waitForFunction(() => document.querySelector('#studyPhoto').naturalWidth > 100)
  await p.click('#artClose')
  for (let j = 1; j <= 7; j++) {
    await press('y')
    assert.equal((await state()).weather, j % 7)
    await p.waitForTimeout(j === 3 || j === 4 ? 750 : 80)
  }
  await press('x')
  assert.equal((await state()).entered, false)
}

async function gallery(browser, base) {
  const url = pathToFileURL(path.join(root, 'paintings.html')).href
  const errors = []
  const city = await browser.newPage({ offline: true })
  city.on('pageerror', (e) => errors.push(e.message))
  await city.goto(pathToFileURL(path.join(root, 'index.html')).href)
  await city.click('#start')
  await city.waitForSelector('#start', { state: 'hidden' })
  await city.close()
  for (const small of [false, true]) {
    const p = await browser.newPage({
      viewport: small ? { width: 390, height: 844 } : { width: 1280, height: 720 },
      isMobile: small,
      hasTouch: small,
      offline: true,
    })
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text().slice(0, 150))
    })
    const click = (sel) => (small ? p.tap(sel) : p.click(sel))
    await p.goto(url + '?scroll=jiangshan&mode=ride&play=1')
    await p.waitForSelector('#go')
    for (const id of pages) {
      if (id !== pages[0]) {
        await click('#switchScroll')
        await click('#scrolls [data-scroll="' + id + '"]')
        await p.waitForFunction((id) => document.body.dataset.paint === id, id)
        await click('#startRide')
      }
      await p.waitForFunction(() => document.getElementById('track').value > 1)
      await click('#original')
      const t = await p.inputValue('#track')
      await click('#artCompare')
      await p.waitForFunction(() => document.getElementById('studyPhoto').naturalWidth > 100)
      const ownFrame = () =>
        p.waitForFunction(() => {
          const frame = document.querySelector('#studyPhoto')
          return (
            frame.naturalWidth > 100 &&
            Math.abs(frame.naturalWidth / frame.naturalHeight - innerWidth / innerHeight) < 0.01
          )
        })
      await click('#studyView')
      await ownFrame()
      assert.equal(await p.isVisible('#studyVisit'), false)
      if (small && id === 'luoshen') {
        await p.setViewportSize({ width: 844, height: 390 })
        await ownFrame()
        await p.setViewportSize({ width: 390, height: 844 })
        await ownFrame()
      }
      await click('#artSections button:nth-child(2)')
      await ownFrame()
      assert.match(await p.textContent('#studyText'), /我的视角.*云轨/)
      await click('#studyView')
      assert.match(await p.textContent('#studyText'), /画意重构/)
      await click('#artPlus')
      await p.waitForFunction(
        () => document.querySelector('#artSheet img[data-tile]')?.naturalWidth > 0,
      )
      await p.waitForFunction(() => document.getElementById('studyPhoto').naturalWidth > 100)
      assert.equal(await p.isVisible('#artError'), false)
      assert(
        await p.evaluate(() => {
          const boxes = ['#artViewport', '#studyPhoto', '#artClose'].map((s) =>
            document.querySelector(s).getBoundingClientRect(),
          )
          return boxes.every(
            (r) =>
              r.width > 25 &&
              r.height > 25 &&
              r.left >= -1 &&
              r.right <= innerWidth + 1 &&
              r.top >= -1 &&
              r.bottom <= innerHeight + 1,
          )
        }),
        'comparison layout ' + id + ' on ' + (small ? 'mobile' : 'desktop'),
      )
      assert.equal(await p.inputValue('#track'), t)
      if (process.env.SCENIC_CAPTURES)
        await p.screenshot({
          path: path.join(process.env.SCENIC_CAPTURES, id + (small ? 'Phone' : 'Desktop') + '.jpg'),
          quality: 92,
        })
      if (id === 'fuchun') {
        await click('#studyVisit')
        await p.waitForFunction(() => document.getElementById('frame').dataset.view === 'walk')
      } else await click('#artClose')
    }
    await p.close()
    console.log('Offline gallery passed', small ? 'mobile' : 'desktop')
  }
  assert.deepEqual(errors, [])
  const p = await browser.newPage({ viewport: { width: 1264, height: 788 }, colorScheme: 'light' })
  const release = require('../version.json')
  let info = release
  await p.route('**/version.json', (r) =>
    r.fulfill({ json: info, headers: { 'Access-Control-Allow-Origin': '*' } }),
  )
  await p.goto(base + 'paintings.html')
  await p.waitForFunction(() => document.body.dataset.paint)
  await p.click('#help')
  assert.equal(await p.textContent('#version'), release.version)
  assert.equal(await p.textContent('#releaseDate'), release.date)
  for (const [data, description, hasLink] of [
    [release, '已是最新版本', false],
    [{ ...release, version: '1.10.0' }, '发现新版本', true],
    [{ ...release, date: '2026-02-29' }, '检查失败', false],
    [{}, '检查失败', false],
    [release, '已是最新版本', false],
  ]) {
    info = data
    await p.click('#check')
    await p.waitForFunction(
      (s) => document.querySelector('#updateStatus').textContent.includes(s),
      description,
    )
    assert.equal(await p.isVisible('#download'), hasLink)
  }
  for (const [id, value] of Object.entries({
    font: '18',
    theme: 'auto',
    windowSize: '1280',
    swipe: '-1',
    definition: '0',
  }))
    await p.selectOption('#' + id, value)
  await p.reload()
  await p.waitForFunction(() => document.body.dataset.paint)
  await p.click('#help')
  assert.equal(await p.inputValue('#font'), '18')
  assert.equal(await p.inputValue('#windowSize'), '1280')
  assert.equal(await p.getAttribute('html', 'data-theme'), 'light')
  await p.emulateMedia({ colorScheme: 'dark' })
  await p.waitForFunction(() => document.documentElement.dataset.theme === 'dark')
  assert.equal(await p.inputValue('#swipe'), '-1')
  assert.equal(await p.inputValue('#definition'), '0')
  await p.close()
  console.log('Settings and release handling passed')
}
async function fullTrip(p, id, base) {
  await p.goto(base + 'paintings.html?scroll=' + id)
  await p.waitForFunction(() => !!window.inspect)
  await p.evaluate(() => window.startMetrics())
  await p.click('#startRide')
  await p.waitForFunction(() => window.trip?.done, null, { timeout: 520000 })
  const result = await p.evaluate(() => {
    const t = window.trip
    const dt = t.dt.sort((a, b) => a - b)
    return {
      id: document.body.dataset.paint,
      seconds: +((t.end - t.start) / 1000).toFixed(3),
      frames: dt.length,
      slowerThan50ms: t.slow.slice(0, 10),
      fps: +((1000 * dt.length) / (t.end - t.start)).toFixed(2),
      p95: +dt[Math.floor(0.95 * dt.length)].toFixed(2),
      max: +dt.at(-1).toFixed(2),
      peak: +t.maxTurn.toFixed(2),
      backwards: t.backwards,
      stops: t.stops.size,
      lap: current().lap,
    }
  })
  console.log(result)
  assert.equal(result.lap, 2)
  assert.equal(result.backwards, 0)
  assert.equal(result.stops, [7, 8, 8, 10][pages.indexOf(id)])
  assert(result.peak < 35)
}

async function main() {
  const server = spawn(process.execPath, ['serve.mjs', '0'], { cwd: root, windowsHide: true })
  let browser
  try {
    const [out] = await once(server.stdout, 'data')
    const base = out.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser = await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || 'chromium',
      args: [
        '--enable-gpu',
        '--ignore-gpu-blocklist',
        '--disable-renderer-backgrounding',
        '--disable-background-timer-throttling',
      ],
    })
    const scenes = process.argv.slice(2)
    for (const id of pages) {
      if (
        scenes.length &&
        !scenes.includes(id) &&
        !(scenes.length === 1 && scenes.includes('long'))
      )
        continue
      const p = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
      })
      const errors = []
      p.on('pageerror', (e) => {
        console.error(e)
        errors.push(e.message)
      })
      p.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text().slice(0, 200))
      })
      await p.route('**/paintings.js', async (route) => {
        const response = await route.fetch()
        await route.fulfill({
          response,
          body:
            (await response.text()) +
            '\n' +
            inspect.toString() +
            '\n(' +
            controls.toString() +
            ')()\n',
        })
      })
      if (scenes.includes('long')) await fullTrip(p, id, base)
      else await interact(p, id, base)
      assert.deepEqual(errors, [])
      await p.close()
    }
    if (!scenes.length || scenes.includes('desk')) await gallery(browser, base)
  } finally {
    server.kill()
    await browser?.close()
  }
}
main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
