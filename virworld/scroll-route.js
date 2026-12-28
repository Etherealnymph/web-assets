// Seven to ten stopping places per circuit. We model a moving, first-person
// viewing rail; it can be hidden for a completely unobstructed handscroll.
import * as T from './vendor/three.module.js'
import { groundAt, riverCenter, riverWidth } from './scroll-world.js'
const clamp = T.MathUtils.clamp,
  pi = Math.PI,
  V = T.Vector3
const loopAt = (v, n) => ((v % n) + n) % n
const banks = (config, s, z, d = 0) => riverCenter(config, z) + s * (riverWidth(config, z) + d)
const place = (config, id, name, side, z, setback, dx = 0, dz = 0, pitch = 0) => {
  const x = banks(config, side, z, setback)
  return { id, name, x, z, y: groundAt(config, x, z) ?? 0.16, pose: [x, z, x + dx, z + dz, pitch] }
}
export function stations(config, world) {
  const from = (id) => world.spots.find((t) => t.id === id)
  const posed = (id, dx, dz, u, v, t = -0.035) => {
    const p = from(id)
    return { ...p, pose: [p.x + dx, p.z + dz, p.x + u, p.z + v, t] }
  }
  const at = (...args) => place(config, ...args)
  const dock = (i, id, name, dx, dz) => {
    const d = world.docks[i]
    return {
      id,
      name,
      x: d.x,
      z: d.z,
      y: 0.16,
      pose: [d.x, d.z, d.x + dx, d.z + dz, config.id === 'luoshen' ? 0.04 : -0.11],
      dock: i,
    }
  }
  if (config.id === 'jiangshan')
    return [
      posed('pavilion', 6.35, 3.45, -4.3, -1, 0.077),
      posed('bridge', -9.22, 0.04, 6, 0.37, 0.062),
      at('mill', '溪口水磨', -1, -30.4, 4.6, 5.5, -4.85, -0.049),
      posed('gate', -4.81, 0.09, 8, -1, 0.098),
      at('peaks', '主峰飞瀑', -1, -62, 19, -64, 6, 0.452),
      at('village', '松下村舍', -1, 41, 4.57, 26, -26, 0.012),
      dock(1, 'end-bank', '烟波野渡', -21, -17),
    ]
  if (config.id === 'fuchun')
    return [
      posed('hamlet', 5.25, 0.22, -5, 0, 0.113),
      dock(0, 'angling', '芦滩垂钓', 24, 3),
      posed('bridge', -3.61, 0, 12, -1, -0.034),
      posed('hills', -5.18, 0.4, 8, 0, 0.084),
      at('narrows', '近水远岫', -1, -121, 3, 31, 31, 0.04),
      at('pines', '夹岸疏林', -1, -41, 1.03, 21, 29, 0.019),
      at('shoal', '浅渚渔筏', 1, 17, 2.23, -9, -1, -0.124),
      at('jetty', '江湾草舍', 1, 83, 3.19, -16, 6, -0.07),
    ]
  if (config.id === 'luoshen')
    return [
      posed('meeting', 0.67, 4.4, 5.1, -3.7, -0.042),
      at('poem', '洛水赋馆', -1, 65, 12, -10, 0, 0.106),
      posed('bridge', 1.72, -1, 4, -6, -0.355),
      at('chariot', '云车远逝', 1, -6, 1.88, -14, -2, 0.183),
      posed('farewell', -3.86, -0.36, -21, 3, 0.092),
      at('isle', '洛川沙洲', 1, -121, 3, -29, 26, -0.04),
      dock(1, 'voyage', '溯流追思', -10, 11),
      at('peach', '春林回望', 1, 63, 4.22, -25, -14, 0.01),
    ]
  // Real commercial signboards have their own entrances. The crowd model
  // still chooses the final unoccupied spot when the passenger alights.
  const bm = world.guide.map((g) => {
    const { id, x, z } = g
    const offsets = {
      fields: [-1, 6, 4, -19, -0.04],
      wharf: [-4, 1, -11.4, -16.25, 0.014],
      bridge: [-4, 1.14, 14, 0, -0.045],
      gatehouse: [0, 24, 0, 0, 0.139],
      inn: [-16.7, 5.49, 0, 0, 0.153],
      pharmacy: [-11, 3.5, 0, 0, 0.135],
    }
    const [du, dv, u, v, pitch] = offsets[id]
    return Object.assign(g, { pose: [x + du, z + dv, x + u, z + v, pitch] })
  })
  return bm.concat([
    at('south-shop', '隔岸市肆', -1, -402, 1.06, 46, -7, 0.018),
    at('bank-walk', '沿河街巷', -1, -177, 4.5, -13, 4, 0.052),
    at('west-bridge', '虹桥西堍', -1, 28, 3, 19, -28, 0.078),
    at('landing', '隔岸观船', -1, 261, 1.26, 52, -17, 0.024),
  ])
}
// X, eye elevation and Z of the intended path. The fourth column identifies
// the corresponding viewpoint on shore. A bank return completes each lap.
const paths = {
  jiangshan: [
    [-7, 17, 86, 0],
    [-10, 9, 53],
    [7, 14, 28],
    [7, 15, 12, 1],
    [1, 8, -12],
    [-18, 10, -32, 2],
    [-11, 20, -51],
    [7, 21, -72, 3],
    [20, 11, -111],
    [-8, 22, -143],
    [-46, 34, -141],
    [-71, 49, -104],
    [-73, 66, -51, 4],
    [-53, 42, 5],
    [-61, 34, 58, 5],
    [-43, 61, 125],
    [-5, 58, 151],
    [37, 39, 134, 6],
    [38, 27, 106],
    [19, 23, 98],
    [3, 22, 107],
    [-7, 19, 101],
  ],
  fuchun: [
    [-8, 12, 95, 0],
    [-3, 7, 71],
    [5, 8, 38, 1],
    [17, 6, 14],
    [4, 11, -12],
    [-9, 10, -25, 2],
    [-18, 8, -51],
    [-13, 19, -76],
    [-8, 17, -96, 3],
    [-22, 8, -122],
    [-45, 13, -143, 4],
    [-73, 26, -132],
    [-80, 37, -78],
    [-53, 22, -31, 5],
    [-46, 24, 17],
    [-14, 32, 35],
    [30, 25, 16, 6],
    [60, 41, -3],
    [72, 48, 21],
    [93, 39, 69, 7],
    [71, 27, 113],
    [25, 22, 145],
    [-28, 30, 138],
    [-41, 28, 116],
  ],
  luoshen: [
    [-9, 8, 110, 0],
    [-1, 6, 83],
    [-2, 14, 64, 1],
    [12, 15, 47],
    [18, 11, 31, 2],
    [15, 11, 9],
    [10, 12, -9, 3],
    [-5, 11, -31],
    [-14, 10, -52, 4],
    [-22, 19, -78],
    [-29, 10, -119],
    [-9, 16, -143, 5],
    [14, 23, -137],
    [28, 17, -98],
    [21, 22, -68, 6],
    [40, 27, -21],
    [57, 37, 32, 7],
    [68, 25, 87],
    [51, 27, 137],
    [22, 19, 151],
    [-15, 15, 144],
  ],
  qingming: [
    [-11, 15, 431, 0],
    [-6, 9, 352],
    [2, 12, 283],
    [17, 13, 217, 1],
    [7, 10, 142],
    [-4, 17, 77],
    [-1, 21, 32],
    [7, 19, 0, 2],
    [12, 11, -55],
    [-5, 8, -133],
    [15, 24, -202],
    [42, 29, -258],
    [48, 30, -286, 3],
    [48, 20, -325],
    [45, 18, -381, 4],
    [56, 14, -427],
    [55, 15, -471, 5],
    [47, 28, -507],
    [2, 47, -516],
    [-43, 61, -481],
    [-69, 52, -406, 6],
    [-89, 44, -310],
    [-68, 49, -229],
    [-43, 39, -177, 7],
    [-36, 38, -138],
    [-57, 29, -29],
    [-45, 24, 65, 8],
    [-56, 38, 172],
    [-79, 44, 295, 9],
    [-64, 27, 408],
    [-47, 20, 476],
    [-4, 18, 492],
  ],
}
function terrainEnvelope(world, config) {
  const entries = new Map(),
    step = 12
  const key = (x, z) => x + z * 2048
  function keep(x, z, w, d, h) {
    for (let i = Math.floor((x - w * 0.5) / step); i <= Math.floor((x + w * 0.5) / step); i++) {
      for (let j = Math.floor((z - d * 0.5) / step); j <= Math.floor((z + d * 0.5) / step); j++) {
        const id = key(i, j)
        if (!entries.has(id)) entries.set(id, [])
        entries.get(id).push({ x, z, w: w * 0.5, d: d * 0.5, h })
      }
    }
  }
  for (const b of [...world.roofs, ...world.solids]) {
    keep(b.x, b.z, b.w + 5, b.d + 5, b.h + (b.type === 'roof' ? 1.2 : 0))
  }
  for (const o of world.waterObjects) keep(o.x, o.z, o.w + 5, o.d + 5, 8.35)
  if (config.id === 'luoshen') keep(10, -8, 17, 17, 8.52)
  return (x, z) => {
    let a = Math.max(world.terrain(x, z), groundAt(config, x, z) ?? 0)
    for (const b of entries.get(key(Math.floor(x / step), Math.floor(z / step))) ?? [])
      if (Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d) a = Math.max(a, b.h)
    if (
      config.id === 'qingming' &&
      Math.abs(x - riverCenter(config, z)) < riverWidth(config, z) + 2
    )
      a = Math.max(a, Math.abs(z) < 10 ? 12.4 : 7.91)
    return a
  }
}
function convolve(a, radius) {
  const n = a.length,
    k = radius * radius
  const result = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    let total = 0
    for (let j = -radius; j <= radius; j++) {
      const w = (1 - (j * j) / k) ** 2
      total += w
      result[i] += w * a[loopAt(i + j, n)]
    }
    result[i] /= total
  }
  return result
}
function indexAt(a, t) {
  let lo = 0,
    hi = a.length - 1
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1
    if (a[mid] > t) hi = mid
    else lo = mid
  }
  return lo
}
function at(a, t, out) {
  if (t <= 0) return 0
  if (t >= a[a.length - 1]) return out[out.length - 1]
  const i = indexAt(a, t)
  return out[i] + ((out[i + 1] - out[i]) * (t - a[i])) / (a[i + 1] - a[i])
}
function makeRoute(config, stops, elevation) {
  const knots = paths[config.id],
    points = knots.map((a) => new V(a[0], a[1], a[2]))
  const path = new T.CatmullRomCurve3(points, true, 'centripetal')
  path.arcLengthDivisions = knots.length * 64
  const n = Math.ceil(path.getLength() / 0.59)
  const nodes = path.getSpacedPoints(n)
  nodes.pop()
  // A periodic filter has no start-up transient at the seam. Compute a
  // conservative clearance envelope first; smoothing cannot cut into a roof.
  const x = convolve(
      nodes.map((v) => v.x),
      14,
    ),
    z = convolve(
      nodes.map((v) => v.z),
      14,
    )
  const lim = nodes.map((v, i) => {
    let roof = 0
    for (const r of [-1, 0, 1])
      for (const s of [-1, 0, 1]) roof = Math.max(roof, elevation(x[i] + 1.05 * r, z[i] + 1.05 * s))
    return Math.max(v.y, roof + 4.5)
  })
  for (let j = 0; j < 2 * n; j++) {
    const a = j % n,
      b = n - 1 - a
    lim[a] = Math.max(lim[a], lim[loopAt(a - 1, n)] - 0.262)
    lim[b] = Math.max(lim[b], lim[(b + 1) % n] - 0.262)
  }
  const y = convolve(lim, 22)
  for (let i = 0; i < n; i++) nodes[i].set(x[i], y[i] + 1.24, z[i])
  const distance = new Float64Array(n + 1),
    seconds = new Float64Array(n + 1)
  for (let i = 1; i <= n; i++) distance[i] = distance[i - 1] + nodes[i - 1].distanceTo(nodes[i % n])
  const length = distance[n]
  const heading = [],
    pitch = []
  const tangent = new V()
  for (let j = 0; j < n; j++) {
    tangent.subVectors(nodes[(j + 11) % n], nodes[loopAt(j - 7, n)]).normalize()
    const a = Math.atan2(-tangent.x, -tangent.z)
    heading[j] = a
    pitch[j] = Math.asin(tangent.y) * 0.82 - 0.104
  }
  const yaw = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
  const rate = new Float64Array(n)
  for (let j = 0; j < n; j++) {
    const before = loopAt(j - 2, n),
      after = (j + 2) % n
    const bend = Math.hypot(yaw(heading[before], heading[after]), pitch[after] - pitch[before])
    const ds = nodes[before].distanceTo(nodes[after])
    rate[j] = Math.max(
      config.id === 'qingming' ? 1 / 15 : 1 / 8.1,
      Math.min(1 / 2.5, bend / Math.max(0.1, ds) / 0.36),
    )
  }
  const cap = convolve(rate, 22)
  for (let i = 1; i <= n; i++)
    seconds[i] =
      seconds[i - 1] + (distance[i] - distance[i - 1]) * Math.max(cap[i - 1], rate[i - 1] * 0.72)
  const duration = seconds[n]
  const driver = {
    path: { duration, length },
    factor: 1,
    distance: (t) => at(seconds, t, distance),
    timeAt: (d) => at(distance, d, seconds),
    step(t, dt) {
      return Math.min(duration, t + dt * this.factor)
    },
    remaining(t) {
      return (duration - t) / this.factor
    },
  }
  const chapters = []
  for (const [i, knot] of knots.entries()) {
    if (knot[3] === undefined) continue
    let best = 0,
      min = Infinity
    for (let j = 0; j < n; j++) {
      const value = points[i].distanceToSquared(nodes[j])
      if (value < min) {
        min = value
        best = j
      }
    }
    const stop = stops[knot[3]]
    stop.t = i === 0 ? 0 : seconds[best]
    chapters.push([stop.name, stop.t])
  }
  const t = () => ({ point: new V(), yaw: 0, pitch: 0 })
  function sample(time, pose = t()) {
    const i = indexAt(seconds, time),
      f = clamp((time - seconds[i]) / (seconds[i + 1] - seconds[i]), 0, 1),
      j = (i + 1) % n
    pose.point.lerpVectors(nodes[i], nodes[j], f)
    pose.yaw = heading[i] + yaw(heading[i], heading[j]) * f
    pose.pitch = pitch[i] + (pitch[j] - pitch[i]) * f
    return pose
  }
  return { driver, sample, chapters, nodes, distance, seconds, length, duration }
}
// Display only the part under and ahead of the carriage. Remote return
// branches disappear into haze, including in the reflected camera.
function railPaint(mat, marker, length, instanced) {
  mat.transparent = true
  mat.forceSinglePass = true
  mat.depthWrite = true
  mat.onBeforeCompile = (s) => {
    s.uniforms.progress = marker
    s.uniforms.total = { value: length }
    s.vertexShader =
      'attribute float travel; varying float dissolve;uniform float progress,total;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float dt=mod(travel-progress+total*1.5,total)-total*.5;
        dissolve=smoothstep(-24.,-12.,dt)*(1.-smoothstep(34.,82.,dt));
      `,
      )
    s.fragmentShader =
      'varying float dissolve;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      if (dissolve<.025)discard;
      diffuseColor.a*=dissolve;
      #include <opaque_fragment>
    `,
      )
  }
  mat.customProgramCacheKey = () => (instanced ? 'tie' : 'rim')
  return mat
}
function buildTrack(route) {
  const { nodes, distance } = route,
    group = new T.Group(),
    n = nodes.length
  const marker = (group.userData.marker = { value: 0 })
  const tangents = [],
    up = new V(0, 1, 0),
    railBed = []
  for (let i = 0; i < n; i++) {
    const front = new V().subVectors(nodes[(i + 2) % n], nodes[loopAt(i - 2, n)]).normalize()
    const right = new V().crossVectors(front, up).normalize()
    const normal = new V().crossVectors(right, front).normalize()
    tangents.push({ front, right, normal })
    railBed.push(nodes[i].clone().addScaledVector(normal, -1.63))
  }
  // Each ring uses eight vertices. Both rails can share their topology,
  // normal, colour and distance buffers, including the seam of the loop.
  const countVertices = n * 8
  const index = new (countVertices > 65535 ? Uint32Array : Uint16Array)(countVertices * 6)
  const travel = new Float32Array(countVertices)
  const left = new Float32Array(countVertices * 3)
  const rightRail = new Float32Array(countVertices * 3)
  const color = new Float32Array(countVertices * 3)
  const normals = new Float32Array(countVertices * 3)
  const ring = Array.from({ length: 8 }, (_, j) => {
    const u = Math.cos(j * pi * 0.25),
      w = Math.sin(j * pi * 0.25)
    const len = Math.hypot(u / 0.069, w / 0.082)
    return {
      dx: u * 0.069,
      dy: w * 0.082,
      nx: u / (0.069 * len),
      ny: w / (0.082 * len),
      lit: w > 0.14,
    }
  })
  for (let i = 0; i < n; i++) {
    const { right, normal } = tangents[i],
      base = railBed[i]
    for (let j = 0; j < 8; j++) {
      const { dx, dy, nx, ny, lit } = ring[j],
        a = i * 8 + j,
        b = i * 8 + ((j + 1) & 7)
      const c = (a + 8) % countVertices,
        d = (b + 8) % countVertices,
        t = a * 3,
        f = a * 6
      const x = base.x + dx * right.x + dy * normal.x
      const y = base.y + dx * right.y + dy * normal.y
      const z = base.z + dx * right.z + dy * normal.z
      left[t] = x - 0.83 * right.x
      left[t + 1] = y - 0.83 * right.y
      left[t + 2] = z - 0.83 * right.z
      rightRail[t] = x + 0.83 * right.x
      rightRail[t + 1] = y + 0.83 * right.y
      rightRail[t + 2] = z + 0.83 * right.z
      normals[t] = nx * right.x + ny * normal.x
      normals[t + 1] = nx * right.y + ny * normal.y
      normals[t + 2] = nx * right.z + ny * normal.z
      color[t] = lit ? 0.99 : 0.19
      color[t + 1] = lit ? 0.66 : 0.098
      color[t + 2] = lit ? 0.24 : 0.038
      travel[a] = distance[i]
      index[f] = a
      index[f + 1] = c
      index[f + 2] = b
      index[f + 3] = c
      index[f + 4] = d
      index[f + 5] = b
    }
  }
  const attributes = {
    normal: new T.BufferAttribute(normals, 3),
    color: new T.BufferAttribute(color, 3),
    travel: new T.BufferAttribute(travel, 1),
  }
  const rim = railPaint(
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.36,
      metalness: 0.28,
      side: T.DoubleSide,
    }),
    marker,
    route.length,
    false,
  )
  const faces = new T.BufferAttribute(index, 1)
  for (const position of [left, rightRail]) {
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.BufferAttribute(position, 3))
    for (const [name, value] of Object.entries(attributes)) geom.setAttribute(name, value)
    geom.setIndex(faces)
    const mesh = new T.Mesh(geom, rim)
    mesh.renderOrder = 64
    group.add(mesh)
  }
  const intervals = new Float32Array(n)
  const ties = new T.InstancedMesh(
    new T.BoxGeometry(2.17, 0.102, 0.232),
    railPaint(new T.MeshLambertMaterial({ color: '#71533c' }), marker, route.length, true),
    n,
  )
  ties.renderOrder = 63
  const m = new T.Matrix4(),
    v = new V(),
    neg = new V()
  let last = -5,
    count = 0
  for (let i = 0; i < n; i++) {
    if (distance[i] - last < 0.96) continue
    const { right, normal, front } = tangents[i]
    m.makeBasis(right, normal, neg.copy(front).negate())
    m.setPosition(v.copy(railBed[i]).addScaledVector(normal, -0.097))
    ties.setMatrixAt(count++, m)
    intervals[count - 1] = distance[i]
    last = distance[i]
  }
  ties.geometry.setAttribute('travel', new T.InstancedBufferAttribute(intervals, 1))
  ties.count = count
  ties.computeBoundingSphere()
  group.add(ties)
  group.visible = false
  return group
}
export class Rail {
  constructor(config, world) {
    this.stops = stations(config, world)
    if (!world.census) world.guide.push(...this.stops)
    this.floor = terrainEnvelope(world, config)
    this.route = makeRoute(config, this.stops, this.floor)
    this.scene = world.scene
    this.motion = new window.TourMotion(this.route.driver, this.route.chapters)
    this.track = null
    this.t = 0
    this.playing = false
    this.repeat = true
    this.rails = true
    this.lookX = 0
    this.lookY = 0
    this.lookDelay = 0
    this.pose = this.route.sample(0)
  }
  show(visible) {
    if (visible && this.rails && !this.track) {
      this.track = buildTrack(this.route)
      this.scene.add(this.track)
    }
    if (this.track) this.track.visible = visible && this.rails
  }
  seek(t) {
    this.motion.cancel()
    this.t = clamp(t, 0, this.route.duration)
    this.lookX = this.lookY = this.lookDelay = 0
    this.pose = this.route.sample(this.t, this.pose)
  }
  play(active) {
    if (active && this.t >= this.route.duration - 0.001) {
      this.reset()
    }
    if (active && !this.playing && !this.motion.pending) this.motion.start()
    this.playing = active
  }
  reset() {
    this.playing = false
    this.motion.reset()
    this.seek(0)
  }
  nextStop() {
    return this.stops.find((s) => s.t > this.t + 0.13) ?? this.stops[0]
  }
  closest() {
    const d = this.route.driver.distance(this.t)
    const gap = (s) =>
      Math.min(
        Math.abs(d - this.route.driver.distance(s.t)),
        this.route.length - Math.abs(d - this.route.driver.distance(s.t)),
      )
    return this.stops.reduce((u, v) => (gap(u) <= gap(v) ? u : v))
  }
  request() {
    if (this.motion.pending) {
      this.motion.cancel()
      return '已取消下车，继续游览'
    }
    const stop = this.motion.request(this.t, this.repeat, !this.playing)
    if (stop.here) return this.stops[stop.here.index]
    this.playing = true
    return '已预约下车 · ' + stop.name
  }
  frame(dt) {
    if (this.playing) {
      this.t = this.motion.advance(this.t, dt, this.repeat)
      if (!this.repeat && this.t >= this.route.duration && !this.motion.pending)
        this.playing = false
    }
    this.route.sample(this.t, this.pose)
    if (this.track) this.track.userData.marker.value = this.route.driver.distance(this.t)
    this.lookDelay -= dt
    if (this.lookDelay <= 0 && this.playing) {
      const k = Math.exp(-dt * 2.66)
      this.lookX *= k
      this.lookY *= k
    }
    if (!this.motion.landed) return null
    const stop = this.stops[this.motion.landed.index]
    this.playing = false
    this.motion.cancel()
    return stop
  }
  turn(dx, dy, flip) {
    this.lookDelay = 2.41
    this.lookX = clamp(this.lookX - flip * dx * 0.0046, -2.39, 2.39)
    this.lookY = clamp(this.lookY - flip * dy * 0.0046, -0.87, 0.89)
  }
}
