/* Validate the packed surfaces using the actual in-game pathfinder and
 * walker. No browser, game state, custom resident test mesh or web requests.
 * node tests/traverse.cjs [--all] [--data=...] [--report=...]
 */
const { readFileSync, writeFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { gunzipSync } = require('node:zlib')
const option = (name) =>
  process.argv
    .find((s) => s.startsWith('--' + name + '='))
    ?.split('=')
    .slice(1)
    .join('=')
const root = resolve(__dirname, '..'),
  data = option('data') || resolve(root, 'assets')
global.window = global
for (const k of ['outline', 'footing', 'network', 'paths', 'directory', 'passages'])
  require(resolve(root, k + '.js'))
const raw = readFileSync(resolve(data, 'walking.js'), 'utf8')
const source = JSON.parse(raw.slice(raw.indexOf('=', raw.indexOf('window.')) + 1))
const start = performance.now()
const unpack = (key, Type) => {
  const b = gunzipSync(Buffer.from(source[key], 'base64'))
  return new Type(b.buffer, b.byteOffset, b.byteLength / Type.BYTES_PER_ELEMENT)
}
const Z = ZhCampus
const f = new Z.Footing(source, unpack('catalogue', Uint32Array), unpack('cells', Uint16Array))
const graph = new Z.WalkNetwork(f).read(unpack('links', Uint32Array))
const m = new Z.Directory(f, graph, true)
const gate = f.match({ x: 0, z: 109, y: 0.08 }, 1, 4)
const info = (p) => p && [p.x, p.y, p.z].map((n) => +n.toFixed(3))
module.exports = { Z, f, m, graph, gate, info, root, hash: source.hash }

if (require.main === module) {
  const all = process.argv.includes('--all'),
    detail = process.argv.includes('--verbose')
  const summary = {},
    faults = [],
    checks = []
  let steps = 0,
    metres = 0
  function record(type, ref, issue, details) {
    const group = (summary[type] ??= { checked: 0, failed: 0 })
    group.checked++
    if (issue) {
      group.failed++
      faults.push({ type, ref, issue, details })
    }
    checks.push({ type, ref, issue, details })
  }
  function walk(a, b, limit = Infinity, level) {
    if (!a || !b || a.available === false || b.available === false) return 'missing'
    if (graph.area(a) !== graph.main || graph.area(b) !== graph.main) return 'isolated'
    const path = graph.route(a, b)
    if (!path) return 'no route'
    let distance = 0
    const v = { x: a.x, y: a.y, z: a.z }
    for (const p of path.slice(1)) {
      const len = Z.dist(v, p)
      distance += len
      if (!f.clear(v, p)) return 'blocked'
      if (level != null && Math.abs(p.y - level) > 0.68) return 'changes floor'
      f.move(v, p.x - v.x, p.z - v.z)
      if (Z.dist(v, p) > 0.012) return 'missed segment'
      steps++
      metres += len
    }
    if (Z.dist(b, v) > 0.015) return 'missed goal'
    if (distance > limit) return 'detour ' + distance.toFixed(1) + ' m'
    return null
  }
  const inside = (p) => p.available && p.area === graph.main
  record('origin', '南门', !gate || graph.area(gate) !== graph.main ? 'gate' : null, info(gate))
  for (const L of m.areas.values()) {
    const found = L.targets.filter(inside)
    record('level', L.key, !found.length ? 'missing' : null, [
      L.site.name,
      L.k,
      found.length,
      L.targets.length,
    ])
  }
  for (const t of m.targets) {
    const reason = !t.available ? 'missing' : t.area !== graph.main ? 'isolated' : null
    record('pin', t.key + ' ' + t.name, reason, [info(t.observed), info(t)])
  }
  for (const gate of m.gates) {
    const p = m.doorstep(gate)
    const err = !p ? 'missing outside position' : walk(p, gate, 18) || walk(gate, p, 18)
    record('threshold', gate.key, err, [info(gate), info(p)])
  }
  for (const r of m.rooms) {
    const id = r.L.key + '-' + r.code
    const a = f.match(r.entry, 1, 0.38, 29),
      t = r.target
    const err =
      a && Z.dist(r.entry, a) > 0.45
        ? 'door displaced'
        : walk(a, t, 6, r.L.y) || walk(t, a, 6, r.L.y)
    record('room', id, err, [info(r.entry), info(t), info(a)])
    if (all) record('fromGate', id, walk(gate, a), info(a))
  }
  const stairs = [...new Set(m.targets.filter((t) => t.step).map((t) => t.step))]
  for (const stair of stairs) {
    const same = stair.first === stair.last
    if (stair.targets.length !== (same ? 2 : stair.last - stair.first + 1))
      throw Error('缺少楼梯口 ' + stair.index)
    for (const t of stair.targets) {
      // Straight ahead should bring a first-person visitor onto the flight
      // going up. At the final level the only available flight goes down.
      const sign = t === stair.targets.at(-1) ? -1 : 1
      const id = stair.first === stair.last ? (sign > 0 ? 'lower' : 'upper') : t.k
      const p = { x: t.x, y: t.y, z: t.z }
      let climb = 0
      for (let j = 0; j < 135; j++) {
        const d = { x: p.x + 0.05 * Math.sin(t.yaw), z: p.z - 0.05 * Math.cos(t.yaw) }
        const y = f.trace(p, d)
        if (!isFinite(y)) break
        p.x = d.x
        p.z = d.z
        p.y = y
        climb = (y - t.y) * sign
        if (climb >= 0.48) break
      }
      record('approach', stair.index + '/' + id, climb < 0.48 ? 'cannot approach on foot' : null, [
        info(t),
        info(p),
      ])
    }
    for (let j = 0; j + 1 < stair.targets.length; j++) {
      const a = stair.targets[j],
        b = stair.targets[j + 1],
        k = a.k
      for (const [first, last, dir] of [
        [a, b, 'up'],
        [b, a, 'down'],
      ]) {
        const limit = stair.form === '看台' ? 42 : Math.max(25, (stair.run || 5) * 2 + 16)
        const error = walk(first, last, limit)
        record('flight', stair.index + '/' + k + ' ' + dir, error, [
          stair.site.name,
          info(first),
          info(last),
        ])
      }
    }
  }
  function line(type, id, list, maxGap = 1.45, level) {
    const points = []
    let err = null
    for (const p of list) {
      const q = f.match(p, 1, maxGap, 47)
      if (!q || Z.dist(q, p) > maxGap) {
        err = 'missing'
        break
      }
      if (graph.area(q) !== graph.main) {
        err = 'isolated'
        break
      }
      if (points.length) {
        const a = points.at(-1)
        const limit = 1.5 * Z.dist(a, q) + 4.5
        err = walk(a, q, limit, level) || walk(q, a, limit, level)
        if (err) break
      }
      points.push(q)
    }
    record(type, id, err, [list.map(info), points.map(info)])
  }
  // Walk the published axes and the additional interior passages.
  // Raked seating and stage entrances change height on the same storey.
  for (const L of m.areas.values()) {
    const level = [68, 901, 902, 2191].includes(L.site.id) ? undefined : L.y
    for (const { kind, code, points, gap } of Z.passages(L)) {
      const key = L.key + '/' + code
      line(kind, key, points, gap, level)
      const mark = m.pin(key)
      if (
        !mark?.available ||
        !mark.other?.available ||
        !mark.passage?.length ||
        mark.other.other !== mark
      )
        throw Error('incomplete passage ' + key)
    }
  }
  for (const b of m.spans) {
    for (const [i, chain] of b.lines.entries())
      line('bridge', b.index + '/' + b.k + '/' + i + ' ' + b.name, chain, 1.6)
  }
  // Project the road axes and the two stair flights by the gym into
  // the same metre frame as the campus. No graph shortcuts at a bend.
  const north = require('../tools/revision/slopes.json')
  const checksAtGym = [
    ...north,
    [
      [4.15, 68.11, 2.95],
      [4.15, 69.29, 2.95],
      [4.15, 71.916, 4.045],
      [0.74, 88.201, 4.045],
      [0.74, 93.972, 6.615],
      [1, 99.37, 6.61],
      [1, 113.62, 6.61],
    ],
    [
      [6, 68.14, 2.95],
      [10.34, 69.16, 2.95],
      [13.01, 69.3, 3.02],
      [18.76, 69.35, 3.02],
      [27, 69.35, 3.02],
    ],
    [
      [11.449, 76.12, 4.05],
      [12.202, 76.12, 3.86],
      [13.18, 76.12, 3.33],
      [14.09, 76.12, 3.02],
    ],
  ]
  for (const [i, pts] of checksAtGym.entries()) {
    let prev
    for (const [j, [x, y, h]] of pts.entries()) {
      const a = 0.40279094904,
        X = -94 + x * Math.cos(a) - y * Math.sin(a),
        Y = 182 + x * Math.sin(a) + y * Math.cos(a)
      const c = {
        x: X * 0.9999194803 + Y * 0.015700195 + 96.639648,
        z: X * 0.015700195 - Y * 0.9999194803 - 167.538354,
        y: h,
      }
      const p = f.match(c, 1, 0.04, 34)
      const error = !p
        ? 'missing'
        : graph.area(p) !== graph.main
          ? 'isolated'
          : prev && (!f.clear(prev, p) || !f.clear(p, prev))
            ? 'blocked'
            : null
      record(i < north.length ? 'road' : 'platform', i + '/' + j, error, [info(c), info(p)])
      prev = p
    }
  }
  const result = {
    hash: source.hash,
    summary,
    steps,
    metres: Math.round(metres),
    ms: Math.round(performance.now() - start),
  }
  console.log(JSON.stringify(result, null, 1))
  if (option('report'))
    writeFileSync(option('report'), JSON.stringify({ ...result, faults, checks }, null, 1))
  for (const q of faults.slice(0, detail ? Infinity : 8)) console.log(q.type, q.ref, q.issue)
  if (faults.length) process.exitCode = 1
}
