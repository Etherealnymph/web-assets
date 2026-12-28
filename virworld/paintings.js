import { studyCamera } from './scroll-studies.js'
import { finishScene } from './scroll-finish.js'
import { Rail } from './scroll-route.js'
import { RiverView } from './scroll-boat.js'
import { settings, icon, persist, setUpDesk } from './scroll-desk.js'
import * as T from './vendor/three.module.js'
import { createScrollAudio } from './scroll-audio.js'
import { readJournal, saveJournal } from './journal.js'
import { compareWith, openOriginal } from './original-scroll.js'
import { notesByRiver } from './scroll-notes.js'
import { qingmingSource } from './qingming-layout.js'
import {
  bridgeY,
  boundsFor,
  buildScroll,
  groundAt,
  riverCenter,
  riverWidth,
  scrolls,
} from './scroll-world.js'

const $ = (selector) => document.querySelector(selector)
const riverView = new RiverView()
function updateHelm() {
  const btn = $('#boatView')
  btn.hidden = mode !== 'boat'
  btn.setAttribute('aria-pressed', String(riverView.follow))
  btn.title = riverView.follow ? '回到船上 (C)' : '从船尾跟随 (C)'
  showText('#boatView span', riverView.follow ? '船上' : '跟船')
}
function changeHelm() {
  if (mode !== 'boat') return
  riverView.follow = !riverView.follow
  riverView.reset()
  updateHelm()
  notify(riverView.follow ? '跟船视角 · 过桥前自动拉近' : '已回到船上 · 拖动环顾，L 回正')
}
const sound = createScrollAudio($('#sound'))
const clamp = T.MathUtils.clamp
const canvasMap = $('#map'),
  atlas = canvasMap.getContext('2d')
const renderer = new T.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.06
const composite = finishScene(renderer)
const canvas = renderer.domElement
$('#viewport').append(canvas)
const camera = new T.PerspectiveCamera(45, 1, 0.12, 1150)
const player = new T.Vector3(),
  focus = new T.Vector3(),
  eye = new T.Vector3(),
  aim = new T.Vector3()
const cursor = new T.Vector3(),
  direction = new T.Vector3(),
  input = new T.Vector3()
const stride = new T.Vector3()
const keys = new Set(),
  touches = new Map()
const touchMode = matchMedia('(pointer: coarse)'),
  reduced = matchMedia('(prefers-reduced-motion: reduce)')
const lightNames = ['日光', '暮色', '月夜']
let config,
  world,
  foundNotes,
  mode = 'orbit',
  entered = false,
  selected = null,
  action = null
let angle = 0.65,
  tilt = 0.32,
  zoom = 290,
  yaw = 0,
  pitch = -0.15,
  boatYaw = 0,
  boatVelocity = 0,
  moored = 0,
  lighting = 0
let cinematic = false,
  snap = true,
  last = 0,
  clock = 0,
  hudAt = 0,
  timer

// Route, weather and drone all remain local to a single open handscroll.
let rail,
  airborne = null,
  airMode = 'free',
  airPivot = null,
  airAngle = 0,
  airRadius = 25,
  airHeight = 20
let inside = null,
  hiddenMini = true,
  previewRoute = false
const frame = $('#frame')
const weather = new TourWeather.Weather(T, settings.weather)
const sky = TourWeather.picker($('#weather'), weather.index, (i) => setWeather(i), frame)
const showText = (id, value) => {
  const e = $(id)
  const msg = String(value)
  if (e.textContent !== msg) e.textContent = msg
}
function setWeather(index, instant = false) {
  weather.set(index, instant)
  sky.apply(weather.index)
  settings.weather = weather.index
  lighting = index === 5 ? 1 : index === 6 ? 2 : 0
  if (world) world.light(lighting, weather.value)
  showText('#time span', lightNames[lighting])
  if (!instant) {
    persist()
    notify(TourWeather.names[weather.index])
  }
}
function quality() {
  const tier = Number(settings.definition)
  renderer.setPixelRatio(Math.min(devicePixelRatio, [1, 1.4, 2][tier]))
  world?.quality(tier)
  resize()
}
function flightReset() {
  airMode = 'free'
  airPivot = null
  $('#topView').setAttribute('aria-pressed', 'false')
  $('#orbitAir').setAttribute('aria-pressed', 'false')
}
function beginFlight() {
  if (mode === 'fly') return
  airborne = {
    mode,
    player: player.clone(),
    yaw,
    pitch,
    entered,
    playing: rail.playing,
    boatYaw,
    boatVelocity,
    angle,
    tilt,
    zoom,
    focus: focus.clone(),
  }
  if (mode === 'ride') {
    rail.play(false)
    rail.show(false)
  }
  if (mode === 'orbit') {
    const origin = selected ?? focus
    const bounds = boundsFor(config),
      d = clamp(zoom * 0.23, 15, 54)
    const x = clamp(origin.x + Math.sin(angle) * d, 2 - bounds.x, bounds.x - 2)
    const z = clamp(origin.z + Math.cos(angle) * d, 2 - bounds.z, bounds.z - 2)
    player.set(x, Math.max((origin.y ?? 0) + d * 0.54, 19, rail.floor(x, z) + 9), z)
    yaw = Math.atan2(x - origin.x, z - origin.z)
  } else {
    if (mode === 'boat') yaw = boatYaw
    player.y = Math.max(14, player.y + 9, rail.floor(player.x, player.z) + 7)
  }
  pitch = -0.375
  entered = true
  mode = 'fly'
  snap = true
  stride.setScalar(0)
  flightReset()
  interfaceMode()
  void sound.arm()
}
function recall() {
  if (mode !== 'fly') {
    beginFlight()
    return
  }
  if (!airborne) {
    switchMode('walk')
    return
  }
  const previous = airborne
  airborne = null
  flightReset()
  mode = previous.mode
  player.copy(previous.player)
  yaw = previous.yaw
  pitch = previous.pitch
  entered = previous.entered
  boatYaw = previous.boatYaw
  boatVelocity = previous.boatVelocity
  angle = previous.angle
  tilt = previous.tilt
  zoom = previous.zoom
  focus.copy(previous.focus)
  if (mode === 'ride') {
    rail.show(true)
    rail.play(previous.playing)
  }
  stride.setScalar(0)
  snap = true
  interfaceMode()
  notify('已返回放飞点')
}
function modeAir(next) {
  if (mode !== 'fly') beginFlight()
  const active = airMode === next
  flightReset()
  if (active) {
    pitch = -0.28
    return
  }
  airMode = next
  if (next === 'top') {
    pitch = -Math.PI * 0.5 + 0.0001
    $('#topView').setAttribute('aria-pressed', 'true')
  }
  if (next === 'orbit') {
    $('#orbitAir').setAttribute('aria-pressed', 'true')
    const pivot =
      selected ?? rail.stops.reduce((a, b) => (distance(a.x, a.z) < distance(b.x, b.z) ? a : b))
    airPivot = pivot
    const x = pivot.x,
      z = pivot.z
    airAngle = Math.atan2(player.x - x, player.z - z)
    airRadius = clamp(distance(x, z), 18, 42)
    airHeight = Math.max(15, Math.min(58, player.y - (pivot.y ?? 0)))
    // Plan a constant clear orbit once, so passing a tree never jerks the camera upward.
    for (let i = 0; i < 96; i++) {
      const t = (i * Math.PI) / 48
      airHeight = Math.max(
        airHeight,
        rail.floor(x + Math.sin(t) * airRadius, z + Math.cos(t) * airRadius) + 6,
      )
    }
    notify('环绕 · ' + pivot.name + '　移动可退出')
  }
}
function flyStep(dt, right, up, fast) {
  const climb = Number(keys.has('Space') || keys.has('KeyE')) - Number(keys.has('KeyQ'))
  if ((right || up || climb) && airMode === 'orbit') flightReset()
  if (airMode === 'orbit') {
    airAngle += dt * 0.18
    const { x, z, y } = airPivot
    const px = x + Math.sin(airAngle) * airRadius,
      pz = z + Math.cos(airAngle) * airRadius
    const k = 1 - Math.exp(-dt * 2.05)
    player.x += (px - player.x) * k
    player.z += (pz - player.z) * k
    player.y += (airHeight - player.y) * k
    player.y = Math.max(player.y, rail.floor(player.x, player.z) + 2.48)
    const target = Math.atan2(player.x - x, player.z - z),
      turn = target - yaw
    yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-5 * dt))
    pitch += (Math.atan2((y ?? 0) + 1.41 - player.y, distance(x, z)) - pitch) * k
    return
  }
  const speed = fast ? 39 : 17
  input.set(
    Math.cos(yaw) * right - Math.sin(yaw) * up,
    climb * 0.76,
    -Math.sin(yaw) * right - Math.cos(yaw) * up,
  )
  if (input.length() > 1) input.normalize()
  stride.lerp(input.multiplyScalar(speed), 1 - Math.exp(-dt * 8))
  const limits = boundsFor(config)
  const x = clamp(player.x + stride.x * dt, 2 - limits.x, limits.x - 2),
    z = clamp(player.z + stride.z * dt, 2 - limits.z, limits.z - 2)
  let guard = 4.34
  // Look ahead along the velocity vector and approach a crest well before
  // the aircraft reaches it. Crossing a wall is safe even at boost speed.
  for (let j = 0; j < 15; j++) {
    const lag = j * 0.12
    guard = Math.max(guard, rail.floor(x + stride.x * lag, z + stride.z * lag) + 3.18 - lag * 4.6)
  }
  const next = player.y + stride.y * dt
  if (rail.floor(x, z) > player.y + dt * 22 - 2.4) {
    player.y = Math.min(260, Math.max(next, player.y + dt * 22))
    return
  }
  player.set(x, clamp(next, Math.min(guard, player.y + dt * 21), 260), z)
}
function pointCamera(tx, tz, v = -0.049) {
  yaw = Math.atan2(player.x - tx, player.z - tz)
  pitch = v
  snap = true
}
function standAt(x, z, range = 13) {
  if (placeNear(x, z)) return true
  for (let r = 4; r < range; r += 0.58)
    for (let j = 0; j < 32; j++) {
      const a = (Math.PI * j) / 16,
        px = x + r * Math.cos(a),
        pz = z + r * Math.sin(a)
      const y = groundAt(config, px, pz)
      if (canWalk(px, pz, y)) {
        player.set(px, y, pz)
        return true
      }
    }
  return false
}
function enterRoom(room) {
  if (mode === 'boat') {
    notify('请先在渡口登岸')
    return
  }
  const current = roomAtFoot()
  room = current ?? room ?? nearestRoom()
  if (!room) return
  if (mode !== 'walk') switchMode('walk')
  const at = current ? room.door : room.inside
  const aim = current ? room.inside : room.target
  if (!standAt(at.x, at.z, 5)) {
    notify('门口暂时有人，请稍候')
    return
  }
  const roomPitch = { bridge: 0, inn: 0.044, pharmacy: 0.055 }[room.id] ?? -0.12
  pointCamera(aim.x, aim.z, current ? 0.085 : roomPitch)
  inside = current ? null : room
  stride.setScalar(0)
  notify(current ? '回到室外' : room.title + ' · ' + room.caption)
  interfaceMode()
}
function roomAtFoot() {
  if (mode !== 'walk') return null
  return (
    world.rooms.find((b) => {
      const c = Math.cos(b.yaw),
        s = Math.sin(b.yaw),
        dx = player.x - b.x,
        dz = player.z - b.z
      return Math.abs(dx * c - dz * s) < b.w * 0.5 && Math.abs(dx * s + dz * c) < b.d * 0.5
    }) ?? null
  )
}
function nearestRoom() {
  return world.rooms.reduce(
    (a, b) => (!a || distance(b.door.x, b.door.z) < distance(a.door.x, a.door.z) ? b : a),
    null,
  )
}
function roomStatus() {
  $('#door').hidden = mode !== 'walk' || !world.rooms.length
  if ($('#door').hidden) return
  inside = roomAtFoot()
  const nearby = inside ?? nearestRoom()
  const dist = distance(nearby.door.x, nearby.door.z)
  showText(
    '#door span',
    inside ? '离开' + inside.title : dist < 10 ? '进入' + nearby.title : '入内参观',
  )
  $('#door').title = (inside ? '离开' : '进入') + nearby.title + ' (I)'
}
function pairedScene(id, personal = false) {
  const photoCamera = camera.clone(),
    study = $('#study')
  const ratio = clamp(study.clientWidth / Math.max(86, study.clientHeight - 42), 1.14, 2.06)
  const display = renderer.getSize(new T.Vector2())
  // A personal comparison keeps the exact framing of the current view,
  // including narrow mobile fields of view. Limit both axes before export.
  const aspect = personal ? camera.aspect : ratio
  const width = Math.max(
    1,
    Math.min(Math.floor(1240 * aspect), 1190, Math.max(680, Math.round(study.clientWidth * 1.42))),
  )
  const height = Math.max(1, Math.round(width / aspect))
  photoCamera.aspect = width / height
  photoCamera.updateProjectionMatrix()
  const view = personal
    ? {
        label: {
          orbit: '俯瞰',
          ride: '云轨',
          fly: '无人机',
          walk: '步行',
          boat: riverView.follow ? '跟船' : '泛舟',
        }[mode],
      }
    : studyCamera(config, world, rail, foundNotes, photoCamera, id)
  const track = rail.track?.visible,
    marker = world.marker.visible
  if (!personal) rail.show(false)
  world.marker.visible = false
  try {
    // Reframe for the actual side-by-side pane. A portrait phone can now
    // show a landscape view without cropping out the architecture.
    renderer.setSize(width, height, false)
    world.animate(
      clock,
      reduced.matches,
      personal && mode === 'boat' ? player : null,
      photoCamera.position,
      personal && mode === 'walk' ? player : null,
      photoCamera,
      personal ? boatVelocity : 0,
    )
    composite(world, photoCamera, +settings.definition, false)
    weather.draw(renderer, photoCamera, settings.definition === '0', roofs())
    return {
      url: canvas.toDataURL('image/jpeg', 0.94),
      label: view.label,
      visit: view.destination && mode !== 'boat' ? () => visitSpot(view.destination) : null,
    }
  } finally {
    renderer.setSize(display.x, display.y, false)
    if (track) rail.show(true)
    world.marker.visible = marker
  }
}
compareWith(pairedScene)
function original() {
  const spot =
    mode === 'ride'
      ? rail.closest()
      : (inside ??
        selected ??
        (mode === 'walk' || mode === 'fly' || mode === 'boat'
          ? rail.stops.reduce((a, b) => (distance(a.x, a.z) < distance(b.x, b.z) ? a : b))
          : null))
  keys.clear()
  openOriginal(config.id, spot?.id)
}

function beginRide(play = true) {
  if (mode === 'fly' && airborne?.mode === 'boat') moor(moored)
  if (mode === 'boat') {
    notify('请先驶回渡口，再按 E 上岸。')
    return
  }
  airborne = null
  inside = null
  mode = 'ride'
  entered = true
  stride.setScalar(0)
  rail.show(true)
  rail.play(play)
  snap = true
  if (rail.playing) void sound.arm()
  rideStep(0)
  interfaceMode()
  rideStatus()
}
function rideStep(dt) {
  const stop = rail.frame(dt),
    pos = rail.pose
  player.copy(pos.point)
  player.y -= 1.65
  yaw = pos.yaw + rail.lookX
  pitch = clamp(pos.pitch + rail.lookY, -1.34, 1.3)
  if (stop) {
    disembark(stop)
    notify('抵达' + stop.name + ' · 已停稳下车')
  }
}
function shoreView(stop) {
  const [x, z, tx, tz, p] = stop.pose
  if (!standAt(x, z) && !standAt(stop.x, stop.z)) return false
  if (stop.id === 'meeting' && innerWidth < innerHeight * 0.87) {
    const dancer = world.waterObjects.find((b) => b.z === 98)
    if (dancer) {
      pointCamera(dancer.x, dancer.z, -0.035)
      return true
    }
  }
  pointCamera(tx, tz, p)
  return true
}
function disembark(stop) {
  rail.play(false)
  rail.show(false)
  rail.motion.cancel()
  mode = 'walk'
  entered = true
  stride.setScalar(0)
  airborne = null
  if (stop) {
    shoreView(stop)
    if (stop.dock !== undefined) moor(stop.dock)
  } else {
    if (!standAt(player.x, player.z, 94)) {
      const near = rail.closest()
      standAt(near.pose[0], near.pose[1])
    }
    pitch = -0.06
  }
  interfaceMode()
}
function alight(now = false) {
  if (mode !== 'ride') {
    if (mode === 'fly') {
      switchMode('walk')
      return
    }
    beginRide()
    return
  }
  if (now) {
    disembark()
    notify('已在附近安全落地')
    return
  }
  const result = rail.request()
  if (typeof result === 'string') notify(result)
  else disembark(result)
  rideStatus()
}
function setSpeed(value, save = true) {
  const factor = clamp(Number(value) || 1, 0.25, 2)
  rail.route.driver.factor = factor
  $('#speed').value = String(Math.round(factor * 100))
  const label = String(+factor.toFixed(2)) + '×'
  showText('#factor', label)
  showText('#rate', label)
  if (save) {
    settings.rate = factor
    persist()
  }
}
function setLoop(next, save = true) {
  const pending = rail.motion.pending
  if (pending && pending.index === 0) {
    pending.t = next ? 0 : rail.route.duration
    pending.d = next ? 0 : rail.route.length
  }
  rail.repeat = next
  $('#repeat').setAttribute('aria-pressed', String(next))
  showText('#repeat span', next ? '循环' : '单圈')
  if (save) {
    settings.loop = next
    persist()
    notify(next ? '循环乘坐' : '单圈停靠')
  }
}
function showTrack(next, save = true) {
  rail.rails = next
  $('#showRails').setAttribute('aria-pressed', String(next))
  showText('#showRails', next ? '隐藏轨道' : '显示轨道')
  if (save) {
    settings.rails = next
    persist()
    rail.show(mode === 'ride')
  }
}
function togglePlay() {
  if (mode !== 'ride') {
    beginRide()
    return
  }
  rail.play(!rail.playing)
  if (rail.playing) void sound.arm()
  rideStatus()
}
function rideStatus() {
  const motion = rail.motion,
    stop = motion.pending,
    done = rail.t >= rail.route.duration - 0.001 && !rail.repeat && !stop
  const where = stop ?? rail.nextStop(),
    b = $('#go')
  const way = rail.route.driver,
    d = way.distance(rail.t)
  const left = stop
    ? stop.ahead
    : (way.distance(where.t) - d + rail.route.length) % rail.route.length
  const info = done
    ? '已完成本圈'
    : stop
      ? stop.hold
        ? '已停稳'
        : stop.braking
          ? '缓停'
          : '已预约'
      : '下一站'
  const prefix = info + ' · ' + (done ? rail.stops[0].name : where.name)
  showText('#stationName', prefix + (done ? '' : '　' + Math.round(left) + ' m'))
  showText('#lap', '第 ' + motion.lap + ' 圈')
  showText('#pace', Math.round(rail.playing ? motion.speed * 3.6 : 0) + ' km/h')
  if (b.dataset.state !== String(rail.playing)) {
    b.dataset.state = String(rail.playing)
    b.innerHTML = icon(rail.playing ? 'pause' : 'play')
    b.title = (rail.playing ? '暂停' : '开始') + ' (空格)'
    b.setAttribute('aria-label', b.title)
  }
  $('#controls').classList.toggle('stopping', !!stop)
  showText('#alight span', stop ? '取消' : '下车')
  $('#alight').title = stop ? '取消预约 (G)' : '预约下一站下车 (G)'
  if (!$('#track').matches(':active'))
    $('#track').value = String(Math.round((rail.t * 1000) / rail.route.duration))
  $('#track').style.setProperty('--done', (rail.t * 100) / rail.route.duration + '%')
}
function setLine() {
  rail = new Rail(config, world)
  setSpeed(settings.rate, false)
  setLoop(settings.loop, false)
  showTrack(settings.rails, false)
  const pins = $('#pins')
  pins.replaceChildren()
  const all = $('#lineLinks')
  all.replaceChildren()
  showText('#lineSummary', '云轨全线 · ' + rail.stops.length + ' 站　选站乘车')
  for (const [i, s] of rail.stops.entries()) {
    const start = document.createElement('button')
    start.textContent = String(i + 1).padStart(2, '0') + ' ' + s.name
    start.onclick = () => {
      $('#landmarkDialog').close()
      if (mode === 'boat') {
        moor(moored)
        mode = 'walk'
      }
      rail.seek(s.t)
      beginRide(true)
    }
    all.append(start)
    const pin = document.createElement('i')
    pin.style.left = (100 * s.t) / rail.route.duration + '%'
    pin.title = s.name
    pins.append(pin)
  }
  const minute = Math.floor(rail.route.duration / 60),
    second = Math.floor(rail.route.duration % 60)
  showText(
    '#routeSpec',
    rail.stops.length +
      ' 站　·　' +
      Math.round(rail.route.length) +
      ' 米　·　原速约 ' +
      minute +
      ' 分 ' +
      second +
      ' 秒',
  )
}
function closeRide() {
  flightReset()
  cinematic = false
  frame.hidden = false
  rail.reset()
  rail.show(false)
  sky.hide()
  airborne = null
  mode = 'orbit'
  entered = false
  moored = 0
  inside = null
  selected = null
  world.marker.visible = false
  stride.setScalar(0)
  keys.clear()
  snap = true
  $('#toast').hidden = true
  startOnFoot()
  moor(0)
  cover()
  interfaceMode()
}
function resetLook() {
  if (mode === 'boat') {
    riverView.reset()
    return
  }
  if (mode === 'ride') {
    rail.lookX = rail.lookY = rail.lookDelay = 0
    return
  }
  flightReset()
  pitch = mode === 'fly' ? -0.31 : -0.05
}
function moor(index) {
  moored = index
  const dock = world.docks[index]
  world.boat.position.set(dock.boatX, -0.34, dock.z)
  world.boat.rotation.set(0, 0, 0)
  if (world.rig) world.rig.rotation.x = 0
}
function hopOn() {
  if (mode === 'boat') return
  const index =
    distance(world.docks[0].x, world.docks[0].z) <= distance(world.docks[1].x, world.docks[1].z)
      ? 0
      : 1
  if (mode !== 'walk') switchMode('walk')
  const d = world.docks[index]
  moor(index)
  if (distance(d.x, d.z) < 5.7) {
    launch()
    return
  }
  if (standAt(d.x, d.z)) {
    pointCamera(d.boatX, d.z, -0.18)
    notify('已到渡口 · 按 E 或点「泛舟入江」登船')
  } else notify('渡口有人，请稍候')
}
function initActions() {
  $('#go').onclick = togglePlay
  $('#startRide').onclick = () => beginRide(true)
  $('#alight').onclick = () => alight()
  $('#immediate').onclick = () => alight(true)
  $('#decel').onclick = () => setSpeed(rail.route.driver.factor - 0.25)
  $('#accel').onclick = () => setSpeed(rail.route.driver.factor + 0.25)
  $('#rate').onclick = () => {
    $('#tuning').hidden = !$('#tuning').hidden
  }
  $('#speed').oninput = (e) => setSpeed(e.target.value / 100)
  $('#regular').onclick = () => setSpeed(1)
  $('#repeat').onclick = () => setLoop(!rail.repeat)
  $('#showRails').onclick = () => showTrack(!rail.rails)
  $('#track').oninput = (e) => {
    rail.seek((rail.route.duration * Number(e.target.value)) / 1000)
    rideStatus()
  }
  $('#closeRide').onclick = closeRide
  $('#returnTitle').onclick = () => {
    $('#helpDialog').close()
    closeRide()
  }
  $('#topView').onclick = () => modeAir('top')
  $('#orbitAir').onclick = () => modeAir('orbit')
  $('#recall').onclick = recall
  $('#flyRail').onclick = beginFlight
  $('#viewReset').onclick = resetLook
  $('#boatView').onclick = changeHelm
  $('#door').onclick = () => enterRoom()
  $('#guide').onclick = openSearch
  $('#original').onclick = original
  canvas.ondblclick = () => {
    if (cinematic) {
      cinematic = false
      frame.hidden = false
    }
  }
  for (const type of ['contextmenu', 'selectstart', 'dragstart'])
    frame.addEventListener(type, (e) => e.preventDefault())
  addEventListener('blur', () => {
    keys.clear()
    touches.clear()
    last = 0
  })
  document.addEventListener('visibilitychange', () => {
    last = 0
    keys.clear()
    touches.clear()
  })
  setUpDesk(quality)
  if (hiddenMini) $('#mapToggle').click()
}
function loadMode(qsi = new URLSearchParams(location.search)) {
  const entry = qsi.get('mode'),
    stop = rail.stops[clamp((+qsi.get('stop') || 1) - 1, 0, rail.stops.length - 1) | 0]
  if (/^[0-6]$/.test(qsi.get('weather'))) setWeather(+qsi.get('weather'), true)
  if (entry === 'ride') {
    rail.seek(qsi.has('t') ? +qsi.get('t') || 0 : stop.t)
    beginRide(qsi.get('play') === '1')
  } else if (['walk', 'inside', 'air', 'fly', 'boat'].includes(entry)) {
    rail.seek(stop.t)
    disembark(stop)
    if (entry === 'inside' && !roomAtFoot()) enterRoom(world.rooms.find((r) => r.id === stop.id))
    if (entry === 'fly' || entry === 'air') {
      beginFlight()
      if (qsi.get('orbit') === '1') modeAir('orbit')
    }
    if (entry === 'boat') {
      hopOn()
      if (mode === 'walk') launch()
    }
  }
}

function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.fov = camera.aspect < 0.89 ? 68 : mode === 'orbit' ? 46 : mode === 'ride' ? 65 : 66
  camera.updateProjectionMatrix()
  const scale = renderer.getPixelRatio()
  if (
    canvas.width !== Math.floor(innerWidth * scale) ||
    canvas.height !== Math.floor(innerHeight * scale)
  )
    renderer.setSize(innerWidth, innerHeight)
}
addEventListener('resize', resize)
resize()

function progress() {
  const value = readJournal().scrolls
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
}
function stamps() {
  const value = progress()[config.id]
  return new Set(Array.isArray(value) ? value : [])
}
function journal() {
  const marked = stamps(),
    count = world.spots.filter((spot) => marked.has(spot.id)).length
  const complete = count === world.spots.length
  const total = scrolls.reduce((sum, scroll) => {
    const list = progress()[scroll.id]
    return (
      sum + (Array.isArray(list) ? scroll.points.filter(([id]) => list.includes(id)).length : 0)
    )
  }, 0)
  $('#stamps').textContent = total + ' / 12'
  $('#journalTitle').textContent = config.name + ' · ' + count + ' / ' + world.spots.length
  $('#journalText').textContent = complete
    ? '此卷已集齐。可从卷签去往其他画境。'
    : '沿岸寻找地标，靠近后按 E 收录印记。'
  $('#nextSpot').hidden = complete
}
function mark(spot) {
  const collected = stamps()
  collected.add(spot.id)
  saveJournal({ scrolls: { ...progress(), [config.id]: [...collected] } })
  if (selected === spot || selected?.id === spot.id || selected?.name === spot.name) {
    selected = null
    world.marker.visible = false
  }
  journal()
  notify('已收录 · ' + spot.name)
}
function notify(message) {
  clearTimeout(timer)
  const toast = $('#toast')
  toast.textContent = message
  toast.hidden = false
  timer = setTimeout(() => (toast.hidden = true), 2800)
}
function selectScroll(id, updateUrl) {
  const next = scrolls.find((scroll) => scroll.id === id) ?? scrolls[0]
  if (next === config) return
  keys.clear()
  touches.clear()
  stride.setScalar(0)
  if (world) {
    world.dispose()
    weather.dispose()
  }
  config = next
  foundNotes = notesByRiver(config, riverCenter, riverWidth)
  world = buildScroll(config, foundNotes)
  selected = null
  action = null
  snap = true
  entered = false
  mode = 'orbit'
  moored = 0
  airborne = null
  airPivot = null
  inside = null
  lighting = 0
  sky.hide()
  flightReset()
  setLine()
  quality()
  cover()
  document.body.dataset.paint = config.id
  setWeather(weather.index, true)
  // Build both rails before the first journey. Three's precompiler visits
  // hidden meshes too, so these never appear in a walking or cover view.
  rail.show(true)
  rail.show(false)
  previewRoute = true
  composite.prepare(world, camera, +settings.definition)
  sound.prepare()
  last = 0
  displayTitle(updateUrl)
}
function cover() {
  const viewpoints = {
    jiangshan: [0.13, 0.22, 126, 2, 14, -17],
    fuchun: [-0.27, 0.17, 141, -4, 6, -2],
    luoshen: [-0.45, 0.17, 61, 5, 4, -42],
    qingming: [-0.71, 0.415, 75, 4, 3, 1],
  }
  const [azimuth, elevation, radius, centerX, centerY, centerZ] = viewpoints[config.id]
  angle = azimuth
  tilt = elevation
  zoom = radius
  yaw = 0
  pitch = -0.15
  boatYaw = 0
  boatVelocity = 0
  riverView.follow = false
  riverView.reset()
  focus.set(centerX, centerY, centerZ)
}
function displayTitle(updateUrl) {
  const dock = world.docks[0]
  startOnFoot()
  world.boat.position.set(dock.boatX, -0.34, dock.z)
  world.boat.rotation.y = 0
  document.title = config.name + ' · Virworld'
  $('#medium').textContent = config.medium
  $('#scrollTitle').textContent = config.name
  $('#scrollText').textContent = config.text
  $('#time span').textContent = lightNames[lighting]
  $('#mapTitle').textContent = config.name
  const census = $('#census')
  census.hidden = !world.census
  $('#panorama').hidden = $('#densityPanel').hidden = !world.census
  document.body.classList.toggle('bian', !!world.census)
  const lengthLabel = $('#mapScale')
  lengthLabel.hidden = !world.buildingCount
  if (world.census) {
    showPopulation(true)
    census.href = qingmingSource
    lengthLabel.textContent = world.buildingCount + ' 处建筑 · ' + world.treeCount + ' 株树'
  }
  for (const button of $('#scrolls').children)
    button.setAttribute('aria-current', String(button.dataset.scroll === config.id))
  $('#toast').hidden = true
  if (updateUrl) {
    const url = new URL(location.href)
    url.searchParams.set('scroll', config.id)
    for (const key of ['mode', 'stop', 't', 'orbit', 'play']) url.searchParams.delete(key)
    try {
      history.pushState(null, '', url)
    } catch {
      location.hash = 'scroll=' + config.id
    }
  }
  journal()
  interfaceMode()
}
function showPopulation(expanded) {
  const label = world.census.people + ' 人 · ' + world.census.boats + ' 艘船'
  $('#census').textContent = label
  $('#census').title = '查看故宫出版社的统计口径，繁市模式含补绘人物'
  $('#population').textContent = (expanded ? '繁市推演' : '出版物统计口径') + ' · ' + label
  $('#districtHelp').textContent =
    '沿河街区长 1.09 公里，含 ' +
    world.buildingCount +
    ' 处建筑（其中 ' +
    world.shops +
    ' 处店面）和 ' +
    world.treeCount +
    ' 株树。各段按当前位置统计，含推演。'
  $('#densityToggle').textContent = expanded ? '切至 814 人' : '切回繁市'
  $('#densityToggle').setAttribute('aria-pressed', String(expanded))
}
$('#densityToggle').onclick = () => {
  showPopulation(world.toggleCrowd(mode === 'walk' ? player : null))
  search()
}
$('#panorama').onclick = () => {
  angle = -1.36
  tilt = 0.81
  zoom = 780
  focus.set(12, 8, -24)
  snap = true
}
function startOnFoot() {
  const first = rail?.stops[0]
  if (first?.pose && shoreView(first)) return
  const field = world.guide[0]
  const dock = world.docks[0]
  if (field) {
    placeNear(field.x - 2.8, field.z + 6.8)
    yaw = -0.32
  } else placeNear(dock.x - 1.4, dock.z + 6.5)
}
function switchMode(next) {
  if (next === 'fly') {
    beginFlight()
    return
  }
  if (next === 'ride') {
    beginRide()
    return
  }
  if (next === 'boat') {
    hopOn()
    return
  }
  if (mode === 'ride') {
    if (next === 'walk') {
      disembark()
      return
    }
    rail.play(false)
    rail.show(false)
  }
  if (mode === 'fly') {
    if (airborne?.mode === 'boat') moor(moored)
    airborne = null
    flightReset()
  }
  if (mode === 'boat') {
    notify('请先驶回码头，再按 E 上岸。')
    return
  }
  if (mode === next) return
  if (next === 'walk') {
    if (!entered) {
      startOnFoot()
    } else {
      const floor = groundAt(config, player.x, player.z)
      if (!canWalk(player.x, player.z, floor)) {
        let landing = null
        for (let distance = 3; distance <= 92 && !landing; distance += 3) {
          for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2,
              x = player.x + Math.cos(a) * distance,
              z = player.z + Math.sin(a) * distance
            const y = groundAt(config, x, z)
            if (canWalk(x, z, y)) {
              landing = { x, y, z }
              break
            }
          }
        }
        if (landing) player.set(landing.x, landing.y, landing.z)
        else placeNear(world.docks[0].x, world.docks[0].z)
      } else player.y = floor
    }
    entered = true
  }
  if (next === 'orbit') {
    focus.set(player.x, Math.max(12, player.y), player.z)
    zoom = 142
  }
  mode = next
  snap = true
  stride.setScalar(0)
  if (mode !== 'orbit') void sound.arm()
  interfaceMode()
}
function interfaceMode() {
  $('#intro').hidden = entered
  $('#touch').hidden = !touchMode.matches || !['walk', 'fly', 'boat'].includes(mode)
  frame.dataset.view = mode
  frame.classList.toggle('home', !entered)
  $('#controls').hidden = mode !== 'ride'
  $('#air').hidden = mode !== 'fly'
  $('#tuning').hidden = true
  $('#viewReset').hidden = !['ride', 'fly', 'walk', 'boat'].includes(mode)
  updateHelm()
  $('#flyRail').hidden = mode !== 'ride'
  showText('#brand', entered ? config.name : '画境漫游')
  const focus = document.activeElement
  if (focus?.closest('[hidden]')) focus.blur()
  roomStatus()
  resize()
  $('#hint').textContent = {
    orbit: '拖动旋转 · 滚轮缩放',
    walk: 'WASD 移动 · E 互动 · I 入内 · G 登车',
    ride: 'G 下一站下车 · 空格 暂停',
    fly: 'E / Q 升降 · U 返航 · G 降落',
    boat: 'W / S 划船 · A / D 转向 · 拖动环顾 · C 跟船 · E 上岸',
  }[mode]
  for (const button of document.querySelectorAll('button[data-mode]')) {
    const active = button.dataset.mode === mode
    button.classList.toggle('active', active)
    button.setAttribute('aria-pressed', String(active))
  }
}
function distance(x, z) {
  return Math.hypot(player.x - x, player.z - z)
}
function launch() {
  if (mode === 'boat') return
  const dock = world.docks[moored]
  if (mode !== 'walk' || distance(dock.x, dock.z) > 5.7) {
    const spot = { ...dock, name: '渡口', y: 0.16 }
    locate(spot)
    return
  }
  player.set(dock.boatX, -0.18, dock.z)
  mode = 'boat'
  boatYaw = dock.side === -1 ? -Math.PI / 2 : Math.PI / 2
  boatVelocity = 0
  riverView.reset()
  riverView.blend = 0
  snap = true
  interfaceMode()
}
function land(index) {
  const dock = world.docks[index]
  if (!placeNear(dock.x, dock.z)) {
    notify('岸边有人，请稍候靠岸。')
    return
  }
  world.boat.position.set(dock.boatX, -0.34, dock.z)
  world.boat.rotation.set(0, 0, 0)
  if (world.rig) world.rig.rotation.x = 0
  moored = index
  yaw = dock.side === -1 ? Math.PI / 2 : -Math.PI / 2
  pitch = -0.083
  mode = 'walk'
  snap = true
  interfaceMode()
}
function locate(spot) {
  selected = spot
  world.marker.visible = true
  world.marker.position.set(spot.x, spot.y + 0.04, spot.z)
  notify('已标记 · ' + spot.name)
}
function readNote(note) {
  $('#noteTitle').textContent = note.label
  const facsimile = note.facsimile ?? note.original
  $('#noteAuthor').textContent = note.author + (facsimile ? ' · 手书及释文' : ' · 宋体释文')
  const art = $('#noteArt'),
    img = $('#noteImage')
  art.hidden = !facsimile
  if (facsimile) {
    img.src = './art/notes/' + facsimile + '.webp'
    img.alt = note.author + '题跋手迹'
    $('#noteImageSource').href = note.imageSource ?? note.source
  }
  $('#noteQuote').textContent = note.quote
  $('#noteContext').textContent = note.context
  $('#noteSource').href = note.source
  const original = $('#noteOriginal')
  original.hidden = !note.original
  original.onclick = () => {
    $('#noteDialog').close()
    openOriginal(config.id, note.original)
  }
  openDialog($('#noteDialog'))
}
function interactions() {
  if (mode === 'walk') {
    const spot = world.spots.find((point) => distance(point.x, point.z) < 4.7)
    if (spot && !stamps().has(spot.id)) return ['收录' + spot.name, () => mark(spot)]
    const note = foundNotes.find((entry) => distance(entry.x, entry.z) < 3.6)
    if (note) return ['拾起题跋', () => readNote(note)]
    const dock = world.docks[moored]
    if (distance(dock.x, dock.z) < 5.7) return ['泛舟入江', launch]
    if (inside) return ['对照原卷', original]
  }
  if (mode === 'boat') {
    const index = world.docks.findIndex((dock) => distance(dock.boatX, dock.z) < 7.5)
    if (index >= 0) return ['登岸', () => land(index)]
  }
  return null
}
function inBounds(x, z) {
  const bounds = boundsFor(config)
  return Math.abs(x) < bounds.x - 1 && Math.abs(z) < bounds.z - 1
}
function placeNear(x, z) {
  for (let i = 0; i < 68; i++) {
    const radius = Math.ceil(i / 8) * 0.46,
      angle = i * Math.PI * 0.25
    const px = x + Math.cos(angle) * radius,
      pz = z + Math.sin(angle) * radius
    const y = groundAt(config, px, pz)
    if (!canWalk(px, pz, y)) continue
    player.set(px, y, pz)
    return true
  }
  return false
}
function canWalk(x, z, y) {
  if (y === null || !inBounds(x, z)) return false
  if (bridgeY(config, x, z) !== null) {
    if (Math.abs(z - config.crossing) > (config.id === 'luoshen' ? 1.26 : 3.08)) return false
  } else {
    const offset = Math.abs(x - riverCenter(config, z)) - riverWidth(config, z)
    if (offset < 0.27) return false
    // Check a foot-sized patch so slow walkers cannot climb a cliff by
    // taking tiny frame steps. Do not apply this to the stepped bridges.
    if (offset > 34 && config.id !== 'qingming') {
      const h = world.terrain
      if (Math.hypot(h(x - 0.33, z) - h(x + 0.33, z), h(x, z - 0.33) - h(x, z + 0.33)) > 0.58)
        return false
    }
  }
  return (
    !world.solids.some(
      (s) => Math.abs(s.x - x) < s.w / 2 + 0.25 && Math.abs(s.z - z) < s.d / 2 + 0.25 && y < s.h,
    ) && !world.pedestrianBlocked(x, y, z, 0.32)
  )
}
function move(dt) {
  if (mode === 'ride') {
    rideStep(dt)
    return
  }
  const up =
    Number(keys.has('KeyW') || keys.has('ArrowUp')) -
    Number(keys.has('KeyS') || keys.has('ArrowDown'))
  const right =
    Number(keys.has('KeyD') || keys.has('ArrowRight')) -
    Number(keys.has('KeyA') || keys.has('ArrowLeft'))
  const fast = keys.has('ShiftLeft') || keys.has('ShiftRight')
  if (mode === 'boat') {
    const bian = config.id === 'qingming'
    const pace = bian ? (fast ? 3.15 : 2.15) : fast ? 12 : 8
    const turn = boatYaw - right * (0.62 + Math.abs(boatVelocity) * 0.12) * dt
    if (bian) {
      const drag = 0.36 * boatVelocity + 0.21 * boatVelocity * Math.abs(boatVelocity)
      boatVelocity = clamp(
        boatVelocity + (up * (fast ? 2.97 : 1.63) - drag) * dt,
        -pace * 0.61,
        pace,
      )
    } else
      boatVelocity = clamp(
        (boatVelocity + up * pace * 1.6 * dt) * Math.exp(-(up === 0 ? 2.4 : 1.25) * dt),
        -pace,
        pace,
      )
    const drift = bian
      ? 0.34 *
        (1 -
          T.MathUtils.smoothstep(
            Math.abs(player.x - riverCenter(config, player.z)) / riverWidth(config, player.z),
            0.51,
            0.94,
          ))
      : 0
    const x = player.x - Math.sin(turn) * boatVelocity * dt,
      z = player.z + (drift - Math.cos(turn) * boatVelocity) * dt
    function clearHull(x, z, a) {
      for (const l of [-2.15, -1, 0, 1, 2.15]) {
        const xx = x + l * Math.sin(a),
          zz = z + l * Math.cos(a)
        if (
          !inBounds(xx, zz) ||
          Math.abs(xx - riverCenter(config, zz)) >= riverWidth(config, zz) - 1.09 ||
          world.boatBlocked(xx, zz)
        )
          return false
        const deck = bridgeY(config, xx, zz)
        if (deck !== null && deck < (bian ? 3.92 : 2.03)) return false
      }
      return true
    }
    if (clearHull(x, z, turn)) {
      player.set(x, -0.18, z)
      boatYaw = turn
    } else {
      if (clearHull(player.x, player.z, turn)) boatYaw = turn
      boatVelocity = 0
    }
    if (world.rig)
      world.rig.rotation.x =
        -1.42 * (1 - T.MathUtils.smoothstep(Math.abs(player.z - config.crossing), 7, 13))
    world.boat.position.set(
      player.x,
      -0.34 + (reduced.matches ? 0 : Math.sin(clock * 2.6) * 0.032),
      player.z,
    )
    world.boat.rotation.set(0, boatYaw, reduced.matches ? 0 : Math.sin(clock * 1.8) * 0.018)
  } else if (mode === 'walk' || mode === 'fly') {
    if (mode === 'fly') {
      flyStep(dt, right, up, fast)
      return
    }
    const speed = config.id === 'qingming' ? (fast ? 5.4 : 2.16) : fast ? 8.7 : 4.05
    input
      .set(
        Math.cos(yaw) * right - Math.sin(yaw) * up,
        0,
        -Math.sin(yaw) * right - Math.cos(yaw) * up,
      )
      .normalize()
      .multiplyScalar(speed * dt)
    if (dt > 0) {
      stride.lerp(input.multiplyScalar(1 / dt), 1 - Math.exp(-dt * (up || right ? 8 : 13)))
      if (stride.lengthSq() < 1e-5) stride.setScalar(0)
      input.copy(stride).multiplyScalar(dt)
    }
    {
      const n = Math.max(1, Math.ceil(input.length() / 0.2))
      for (let i = 0; i < n; i++) {
        const px = player.x + input.x / n,
          pz = player.z + input.z / n
        const first = groundAt(config, px, player.z)
        if (Math.abs(first - player.y) < 0.49 && canWalk(px, player.z, first)) {
          player.x = px
          player.y = first
        }
        const second = groundAt(config, player.x, pz)
        if (Math.abs(second - player.y) < 0.49 && canWalk(player.x, pz, second)) {
          player.z = pz
          player.y = second
        }
      }
    }
  }
}
function view(dt) {
  const near =
    mode === 'orbit'
      ? Math.max(1, zoom * 0.018)
      : mode === 'fly'
        ? Math.max(0.12, player.y * 0.021)
        : 0.12
  if (Math.abs(camera.near - near) > 0.1) {
    camera.near = near
    camera.updateProjectionMatrix()
  }
  if (mode === 'orbit') {
    eye
      .set(
        Math.sin(angle) * Math.cos(tilt) * zoom,
        Math.sin(tilt) * zoom,
        Math.cos(angle) * Math.cos(tilt) * zoom,
      )
      .add(focus)
    aim.copy(focus)
  } else if (mode === 'boat') {
    riverView.aim(
      eye,
      aim,
      player,
      boatYaw,
      reduced.matches ? 0 : clock,
      dt,
      config,
      world,
      riverCenter,
      riverWidth,
    )
  } else {
    direction.set(-Math.sin(yaw), 0, -Math.cos(yaw))
    eye.copy(player)
    eye.y += 1.65
    aim.copy(eye).addScaledVector(direction, Math.cos(pitch) * 12)
    aim.y += Math.sin(pitch) * 12
  }
  camera.position.lerp(eye, snap || mode !== 'orbit' ? 1 : 1 - Math.exp(-12 * dt))
  camera.lookAt(aim)
  camera.updateMatrixWorld()
  snap = false
}

function toMap(x, z) {
  return config.id === 'qingming'
    ? [canvasMap.width * (0.5 + z / 1140), canvasMap.height * (0.5 - x / 390)]
    : [canvasMap.width * (0.5 + x / 400), canvasMap.height * (0.5 + z / 355)]
}
const baseMap = document.createElement('canvas')
baseMap.width = canvasMap.width
baseMap.height = canvasMap.height
let mapKey
function drawStreets(atlas) {
  atlas.fillStyle = config.ground
  atlas.fillRect(0, 0, 500, 320)
  atlas.beginPath()
  const span = boundsFor(config).z + 14
  for (const side of [-1, 1])
    for (let i = 0; i <= 145; i++) {
      const z = side * span * (1 - (i * 2) / 145),
        x = riverCenter(config, z) + riverWidth(config, z) * side
      atlas.lineTo(...toMap(x, z))
    }
  atlas.closePath()
  atlas.fillStyle = config.water
  atlas.fill()
  if (!world.census) {
    for (let j = 0; j < 320; j += 5)
      for (let i = 0; i < 500; i += 5) {
        const y = world.terrain(400 * (i / 500 - 0.5), 355 * (j / 320 - 0.5))
        if (y > 1) {
          atlas.fillStyle = y > 52 ? '#e7d2a573' : y > 18 ? '#3158508a' : '#1d433545'
          atlas.fillRect(i, j, 5, 5)
        }
      }
    for (const b of world.roofs)
      if (b.type === 'roof') {
        const left = toMap(b.x - b.w * 0.5, b.z - b.d * 0.5)
        atlas.fillStyle = '#684430'
        atlas.fillRect(left[0], left[1], b.w * 1.25, b.d * 0.91)
      }
  }
  if (config.id === 'qingming') {
    atlas.fillStyle = '#665741aa'
    for (const footprint of world.solids) {
      const a = toMap(footprint.x - footprint.w / 2, footprint.z - footprint.d / 2)
      const b = toMap(footprint.x + footprint.w / 2, footprint.z + footprint.d / 2)
      atlas.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1])
    }
  }
  const z = config.crossing,
    x = riverCenter(config, z),
    w = riverWidth(config, z) + 4
  atlas.beginPath()
  atlas.moveTo(...toMap(x - w, z))
  atlas.lineTo(...toMap(x + w, z))
  atlas.strokeStyle = '#694d37'
  atlas.lineWidth = 6
  atlas.stroke()
  atlas.beginPath()
  for (let i = 0; i < rail.route.nodes.length; i += 6) {
    const pt = rail.route.nodes[i]
    atlas.lineTo(...toMap(pt.x, pt.z))
  }
  atlas.closePath()
  atlas.strokeStyle = '#3f191768'
  atlas.lineWidth = 6
  atlas.stroke()
  atlas.strokeStyle = '#fed89a'
  atlas.lineWidth = 2.8
  atlas.stroke()
}
function mapDraw() {
  if (!entered || $('#mapBody').hidden) return
  if (mapKey !== config.id) {
    drawStreets(baseMap.getContext('2d'))
    mapKey = config.id
  }
  atlas.drawImage(baseMap, 0, 0)
  const marked = stamps()
  for (const spot of [...rail.stops, ...world.spots, ...world.docks]) {
    atlas.beginPath()
    atlas.arc(...toMap(spot.x, spot.z), spot.id ? 6 : 4, 0, Math.PI * 2)
    atlas.fillStyle =
      spot === selected
        ? '#ffc46d'
        : spot.id
          ? marked.has(spot.id)
            ? '#bdf2bb'
            : '#ffebad'
          : '#eed8b3'
    atlas.fill()
    atlas.lineWidth = 2
    atlas.strokeStyle = '#584333'
    atlas.stroke()
  }
  if (mode !== 'orbit') {
    atlas.save()
    atlas.translate(...toMap(player.x, player.z))
    atlas.rotate(-(mode === 'boat' ? boatYaw : yaw) - (config.id === 'qingming' ? Math.PI / 2 : 0))
    atlas.beginPath()
    atlas.moveTo(0, -11)
    atlas.lineTo(-7, 7)
    atlas.lineTo(7, 7)
    atlas.closePath()
    atlas.fillStyle = '#faf8e5'
    atlas.fill()
    atlas.lineWidth = 2
    atlas.strokeStyle = '#28312d'
    atlas.stroke()
    atlas.restore()
  }
  $('#district').textContent = {
    orbit: '画境俯瞰',
    walk: '岸上漫游',
    fly: '无人机',
    ride: '云轨环游',
    boat: '江上行舟',
  }[mode]
  $('#alt').textContent =
    '海拔 ' + Math.max(0, Math.round(mode === 'orbit' ? camera.position.y : player.y)) + ' m'
}
function updateMarker() {
  const label = $('#target')
  label.hidden = true
  if (!selected) return
  cursor.set(selected.x, selected.y + 2.3, selected.z)
  camera.getWorldDirection(direction)
  if (direction.dot(input.copy(cursor).sub(camera.position)) <= 0) return
  cursor.project(camera)
  if (Math.abs(cursor.x) > 0.91 || Math.abs(cursor.y) > 0.9 || cursor.z > 1) return
  label.hidden = false
  label.style.left = (cursor.x * 0.5 + 0.5) * innerWidth + 'px'
  label.style.top = (-cursor.y * 0.5 + 0.5) * innerHeight + 'px'
  label.textContent =
    selected.name +
    (mode === 'orbit' ? '' : ' · ' + Math.round(distance(selected.x, selected.z)) + ' 米')
}
function fitSpot(spot) {
  entered = true
  if (mode === 'boat') {
    notify('请先驶回码头，再按 E 上岸。')
    return
  }
  switchMode('orbit')
  focus.set(spot.x, 6, spot.z)
  zoom = 65
  tilt = 0.53
  angle = 0.24
  snap = true
  interfaceMode()
}
function visitSpot(spot) {
  stride.setScalar(0)
  if (mode === 'boat') {
    notify('请先驶回码头，再按 E 上岸。')
    return
  }
  switchMode('walk')
  if (spot.quote) {
    standAt(spot.x - spot.xSide * 1.82, spot.z)
    pointCamera(spot.x, spot.z, -0.32)
    notify('题跋 · ' + spot.author + '　按 E 阅读')
    return
  }
  const target = spot.pose ? spot : rail.stops.find((o) => o.id === spot.id || o.name === spot.name)
  if (target?.pose) {
    disembark(target)
    rail.seek(target.t)
    inside = null
    notify('到访 · ' + spot.name)
    return
  }
  const storefront = spot.id === 'inn' || spot.id === 'pharmacy'
  const views =
    spot.id === 'gatehouse'
      ? [
          [0, 22],
          [2, 21],
          [-1, 19],
          [0, 0],
        ]
      : storefront
        ? [
            [-13, 4],
            [-12, 3],
            [-10, 3.8],
            [-8, 3],
            [-7, 0],
            [-4, 0],
          ]
        : [
            [0, 0],
            [-4, 0],
            [0, 4],
            [4, 0],
            [0, -4],
            [-6, 3],
            [6, 3],
          ]
  for (const [dx, dz] of views) {
    const x = spot.x + dx,
      z = spot.z + dz,
      y = groundAt(config, x, z)
    if (!canWalk(x, z, y)) continue
    player.set(x, y, z)
    break
  }
  yaw = storefront
    ? -1.26
    : spot.id === 'wharf'
      ? Math.PI * 0.5
      : spot.id === 'bridge'
        ? -1.57
        : spot.id === 'fields'
          ? -0.28
          : 0
  pitch = spot.id === 'gatehouse' ? 0.205 : storefront ? 0.16 : -0.08
  snap = true
}
function search() {
  const list = $('#landmarkList'),
    term = $('#search').value.trim()
  const counts = world.districtCounts()
  list.replaceChildren()
  const POIs = [
    ...rail.stops,
    ...world.spots.filter(
      (spot) => !rail.stops.some((s) => s.id === spot.id || s.name === spot.name),
    ),
  ]
  if (term) for (const note of foundNotes) POIs.push({ ...note, name: note.label, y: 1.07 })
  for (const spot of POIs) {
    const room = world.rooms.find((item) => item.id === spot.id)
    if (
      term &&
      ![spot.name, room?.title, spot.author, spot.quote].some((name) => name?.includes(term))
    )
      continue
    const row = document.createElement('div')
    row.className = 'landmark'
    const title = document.createElement('div')
    title.textContent = spot.name
    row.append(title)
    const stats = counts[world.guide.indexOf(spot)]
    if (stats) {
      const note = document.createElement('small')
      note.textContent =
        stats.people + ' 人 · ' + stats.buildings + ' 处建筑 · ' + stats.trees + ' 株树'
      title.append(note)
    }
    const actions = [
      ['到访', visitSpot],
      ['标记', locate],
    ]
    if (spot.quote) actions.push(['读题跋', readNote])
    else actions.push(['原卷', (point) => openOriginal(config.id, point.id)])
    if (spot.pose)
      actions.push([
        '乘车',
        (point) => {
          if (mode === 'boat') (moor(moored), (mode = 'walk'))
          rail.seek(point.t)
          beginRide()
        },
      ])
    if (room) {
      if (room.title !== spot.name) {
        const label = document.createElement('small')
        label.textContent = room.title
        title.append(label)
      }
      actions.push([
        '入内',
        () => {
          visitSpot(spot)
          if (roomAtFoot() !== room) enterRoom(room)
        },
      ])
    }
    if (!spot.quote) actions.push(['俯瞰', fitSpot])
    for (const [label, select] of actions) {
      const button = document.createElement('button')
      button.textContent = label
      button.onclick = () => {
        $('#landmarkDialog').close()
        select(spot)
      }
      row.append(button)
    }
    list.append(row)
  }
  if (!list.children.length) list.textContent = '未找到画境地标。'
}
function openDialog(dialog) {
  if (document.querySelector('dialog[open]')) return
  keys.clear()
  dialog.showModal()
}
function openSearch() {
  $('#search').value = ''
  search()
  openDialog($('#landmarkDialog'))
  $('#search').focus()
}
function light() {
  const next = (lighting + 1) % lightNames.length
  if (weather.index === 5 || weather.index === 6 || weather.index === 0) {
    setWeather([0, 5, 6][next])
    return
  }
  lighting = next
  world.light(lighting, weather.value)
  showText('#time span', lightNames[lighting])
}
function photo() {
  renderScene(false)
  renderer.domElement.toBlob((blob) => {
    if (!blob) {
      notify('明信片保存失败')
      return
    }
    const url = URL.createObjectURL(blob),
      link = document.createElement('a')
    link.href = url
    link.download = config.name + '-' + Date.now() + '.png'
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
    notify('已保存画境明信片')
  }, 'image/png')
}
for (const scroll of scrolls) {
  const button = document.createElement('button')
  button.dataset.scroll = scroll.id
  const photo = {
    jiangshan: ['jiangshan', 0.73],
    fuchun: ['fuchun-main', 0.768],
    luoshen: ['luoshen', 0.803],
    qingming: ['qingming', 0.512],
  }[scroll.id]
  const chip = document.createElement('i'),
    label = document.createElement('span')
  chip.style.backgroundImage = 'url(./art/' + photo[0] + '/overview.webp)'
  chip.style.backgroundPosition = photo[1] * 100 + '% center'
  label.textContent = scroll.name
  button.append(chip, label)
  button.addEventListener('click', () => selectScroll(scroll.id, true))
  $('#scrolls').append(button)
}
function urlWorld() {
  return new URLSearchParams(location.search).get('scroll')
}
addEventListener('popstate', () => {
  for (const panel of document.querySelectorAll('dialog[open]')) panel.close()
  selectScroll(urlWorld(), false)
  loadMode(new URLSearchParams(location.search))
})
$('#start').onclick = () => switchMode('walk')
$('#time').onclick = light
$('#photo').onclick = photo
$('#search').oninput = search
$('#help').onclick = () => openDialog($('#helpDialog'))
$('#atlasOpen').onclick = openSearch
$('#action').onclick = () => action?.[1]()
$('#nextSpot').onclick = () => {
  const spot = world.spots.find((p) => !stamps().has(p.id))
  if (!spot) return
  $('#landmarkDialog').close()
  if (!entered) switchMode('walk')
  locate(spot)
}
$('#mapToggle').onclick = () => {
  const body = $('#mapBody')
  body.hidden = !body.hidden
  $('#mapToggle').textContent = body.hidden ? '+' : '−'
  $('#mapToggle').setAttribute('aria-expanded', String(!body.hidden))
}
for (const button of document.querySelectorAll('[data-close]'))
  button.onclick = () => button.closest('dialog').close()
for (const button of document.querySelectorAll('[data-mode]'))
  button.onclick = () => switchMode(button.dataset.mode)
canvasMap.addEventListener('click', (event) => {
  const rect = canvasMap.getBoundingClientRect(),
    x = ((event.clientX - rect.left) * 500) / rect.width,
    z = ((event.clientY - rect.top) * 320) / rect.height
  const spot = [...rail.stops, ...world.spots].find((point) => {
    const [px, pz] = toMap(point.x, point.z)
    return Math.hypot(px - x, pz - z) < 23
  })
  if (spot) locate(spot)
  else openSearch()
})
let keyboardChoice = false
addEventListener(
  'pointerdown',
  () => {
    keyboardChoice = false
  },
  true,
)
const movement = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'KeyQ',
  'Space',
  'ShiftLeft',
  'ShiftRight',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
])
addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]'))
    return
  if (
    event.target.tagName === 'INPUT' &&
    event.target.type === 'range' &&
    event.code.startsWith('Arrow')
  )
    return
  if (event.code === 'Tab') keyboardChoice = true
  else if (event.code === 'Space' && keyboardChoice && event.target.tagName === 'BUTTON') return
  else if (!event.code.startsWith('Shift')) keyboardChoice = false
  if (event.code === 'Space' && (mode === 'ride' || !entered)) {
    event.preventDefault()
    if (!event.repeat) togglePlay()
    return
  }
  if (mode === 'fly' && event.code === 'KeyE') {
    event.preventDefault()
    keys.add('KeyE')
    return
  }
  if (movement.has(event.code)) {
    event.preventDefault()
    keys.add(event.code)
    return
  }
  if (event.repeat) return
  switch (event.code) {
    case 'KeyE':
      interactions()?.[1]()
      break
    case 'KeyG':
      alight(event.shiftKey)
      break
    case 'KeyY':
      sky.cycle()
      break
    case 'KeyU':
      recall()
      break
    case 'KeyR':
      modeAir('orbit')
      break
    case 'KeyJ':
      modeAir('top')
      break
    case 'KeyC':
      changeHelm()
      break
    case 'KeyL':
      resetLook()
      break
    case 'KeyI':
      enterRoom()
      break
    case 'KeyN':
      setLoop(!rail.repeat)
      break
    case 'KeyX':
      closeRide()
      break
    case 'Equal':
    case 'NumpadAdd':
      setSpeed(rail.route.driver.factor + 0.25)
      break
    case 'Minus':
    case 'NumpadSubtract':
      setSpeed(rail.route.driver.factor - 0.25)
      break
    case 'KeyV':
      switchMode(mode === 'fly' ? 'walk' : 'fly')
      break
    case 'KeyF':
      event.preventDefault()
      openSearch()
      break
    case 'KeyP':
      photo()
      break
    case 'KeyO':
      $('#original').click()
      break
    case 'KeyT':
      light()
      break
    case 'KeyM':
      sound.toggle()
      break
    case 'KeyH':
      cinematic = !cinematic
      $('#frame').hidden = cinematic
      break
    case 'Slash':
      openDialog($('#helpDialog'))
      break
    case 'Enter':
      if (!entered && event.target.tagName !== 'BUTTON') switchMode('walk')
      break
  }
})
addEventListener('keyup', (event) => keys.delete(event.code))
addEventListener('blur', () => keys.clear())
for (const button of document.querySelectorAll('[data-key]')) {
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault()
    button.setPointerCapture(event.pointerId)
    keys.add(button.dataset.key)
  })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    button.addEventListener(type, () => keys.delete(button.dataset.key))
}
canvas.addEventListener('contextmenu', (event) => event.preventDefault())
canvas.addEventListener('pointerdown', (event) => {
  canvas.setPointerCapture(event.pointerId)
  touches.set(event.pointerId, { x: event.clientX, y: event.clientY })
})
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
  canvas.addEventListener(type, (event) => touches.delete(event.pointerId))
canvas.addEventListener('pointermove', (event) => {
  const point = touches.get(event.pointerId)
  if (!point) return
  const x = event.clientX,
    y = event.clientY
  if (touches.size === 2 && mode === 'orbit') {
    const other = [...touches.values()].find((p) => p !== point)
    const old = Math.hypot(other.x - point.x, other.y - point.y),
      next = Math.hypot(other.x - x, other.y - y)
    zoom = clamp(zoom * Math.exp((old - next) * 0.008), 26, 790)
  } else if (touches.size === 1) {
    const dx = x - point.x,
      dy = y - point.y
    if (mode === 'orbit') {
      angle -= dx * 0.0055
      tilt = clamp(tilt + dy * 0.004, 0.08, 1.38)
    } else if (mode === 'ride') rail.turn(dx, dy, +settings.swipe)
    else if (mode === 'boat')
      riverView.turn(dx, dy, Number(settings.swipe) * (touchMode.matches ? 0.0057 : 0.0044))
    else {
      if (mode === 'fly' && airMode !== 'free') flightReset()
      const factor = Number(settings.swipe) * (touchMode.matches ? 0.0057 : 0.0044)
      yaw -= dx * factor
      pitch = clamp(pitch - dy * factor, mode === 'fly' ? -1.55 : -1.21, 1.24)
    }
  }
  point.x = x
  point.y = y
})
canvas.addEventListener(
  'wheel',
  (event) => {
    if (mode !== 'orbit') return
    event.preventDefault()
    zoom = clamp(zoom * Math.exp(event.deltaY * 0.0012), 26, 790)
  },
  { passive: false },
)

function roofs() {
  if (world.cover) return world.cover
  const { x, z } = boundsFor(config),
    w = x * 3,
    h = z * 3,
    k = 1.5,
    pixels = new Uint8Array(w * h)
  for (const b of world.roofs) {
    if (b.type === 'tree') continue
    const left = Math.max(0, Math.floor(k * (x + b.x - b.w / 2))),
      right = Math.min(w, Math.ceil(k * (x + b.x + b.w / 2)))
    const start = Math.max(0, Math.floor(k * (z + b.z - b.d / 2))),
      end = Math.min(h, Math.ceil(k * (z + b.z + b.d / 2)))
    for (let j = start; j < end; j++)
      for (let i = left; i < right; i++)
        pixels[j * w + i] = Math.max(pixels[j * w + i], Math.ceil(b.h))
  }
  return (world.cover = { pixels, w, h, bounds: [-x, -z, 1 / (2 * x), 1 / (2 * z)] })
}
function renderScene(live = true) {
  composite(world, camera, +settings.definition, live)
  weather.draw(
    renderer,
    camera,
    +settings.definition === 0,
    weather.cloud.z + weather.cloud.w > 0.001 ? roofs() : null,
  )
}
// Populate view-dependent crowd buffers and shadow variants before a
// visitor leaves the title. A second render in this frame replaces the
// preview, so it never changes the presented camera or simulation clock.
function previewFirstStation() {
  previewRoute = false
  if (mode !== 'orbit' || !rail.rails) return
  const eye = camera.clone()
  const pose = rail.pose
  eye.fov = eye.aspect < 0.89 ? 68 : 65
  eye.position.copy(pose.point)
  eye.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ')
  eye.updateProjectionMatrix()
  eye.updateMatrixWorld()
  rail.show(true)
  world.animate(clock, reduced.matches, null, eye.position, null, eye)
  composite(world, eye, +settings.definition, false)
  rail.show(false)
}
function draw(timestamp) {
  if (document.hidden || document.querySelector('dialog[open]')) {
    sound.quiet(true)
    last = 0
    requestAnimationFrame(draw)
    return
  }
  if (previewRoute) previewFirstStation()
  const dt = last ? Math.min((timestamp - last) / 1000, 0.14) : 0
  if (weather.phase < 1) {
    weather.update(dt)
    world.light(lighting, weather.value)
  } else weather.update(dt)
  last = timestamp
  const steps = Math.max(1, Math.ceil(dt / 0.08))
  for (let step = 0; step < steps; step++) {
    clock += dt / steps
    move(dt / steps)
  }
  view(dt)
  world.animate(
    clock,
    reduced.matches,
    mode === 'boat' ? player : null,
    camera.position,
    mode === 'walk' ? player : null,
    camera,
    boatVelocity,
    Number(keys.has('KeyD') || keys.has('ArrowRight')) -
      Number(keys.has('KeyA') || keys.has('ArrowLeft')),
  )
  if (timestamp >= hudAt) {
    hudAt = timestamp + 85
    if (mode === 'ride') rideStatus()
    roomStatus()
    action = interactions()
    const actionButton = $('#action')
    actionButton.hidden = !action
    if (action) actionButton.textContent = 'E  ·  ' + action[0]
    mapDraw()
    updateMarker()
    sound.quiet(false)
    const listener = mode === 'orbit' ? camera.position : player
    sound.update({
      id: config.id,
      x: listener.x,
      y: listener.y,
      z: listener.z,
      heading: mode === 'orbit' ? angle : mode === 'boat' ? boatYaw + riverView.pan : yaw,
      waterX: riverCenter(config, listener.z),
      riverWidth: riverWidth(config, listener.z),
      vendors: world.vendors,
      boat: mode === 'boat',
      night: lighting === 2,
    })
  }
  renderScene()
  requestAnimationFrame(draw)
}
initActions()
selectScroll(urlWorld(), false)
loadMode()
requestAnimationFrame((stamp) => {
  draw(stamp)
  last = 0
  frame.inert = false
  $('#unroll').remove()
})
