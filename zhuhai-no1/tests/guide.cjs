/* Replay stairs and corridor routes at different frame rates with the interactive visitor. */
const { Z, m, root, graph, info } = require('./traverse.cjs')
const { resolve } = require('node:path')
const { Vector3 } = require('../../campus-ride/three.min.js')
global.Campus = {
  vec: (...a) => new Vector3(...a),
  clamp: (n, a, b) => Math.min(b, Math.max(a, n)),
}
require(resolve(root, 'visitor.js'))
const h = new Campus.Hall({ u: {} }, { directory: m })
let n = 0,
  samples = 0,
  runs = 0,
  skipped = 0
const failed = []
const gates = new Set(m.stairs)
for (const t of m.targets) if (t.step) gates.add(t.step)
const both = process.argv.includes('--both')
const clocks = [1 / 60, 0.095, 1 / 144]
const good = (t) => t && t.available && graph.area(t) === graph.main
if (process.argv.includes('--passages')) {
  for (const L of m.areas.values()) {
    for (const t of m.passages(L)) gates.add({ index: t.key, targets: [t, t.other] })
  }
}
for (const stair of gates) {
  for (let j = 0; j + 1 < stair.targets.length; j++) {
    const p = stair.targets[j],
      q = stair.targets[j + 1],
      k = p.k
    for (const [from, to] of both
      ? [
          [p, q],
          [q, p],
        ]
      : [[p, q]]) {
      n++
      if (!good(from) || !good(to)) {
        skipped++
        continue
      }
      for (const dt of clocks) {
        h.jump(from)
        let yaw = from.yaw,
          notice = '',
          previous = from,
          cur = from
        if (!h.go(to)) {
          failed.push([stair.index, k, 'unreachable'])
          break
        }
        if (from.passage && h.goal.path !== from.passage) throw Error('missed turn ' + from.key)
        let steps = 0
        while (h.goal && steps++ * dt < 50) {
          const result = h.guide(dt, yaw)
          cur = h.feet
          samples++
          if (!Number.isFinite(result.yaw + result.pitch + cur.y)) throw Error('invalid pose')
          if (Math.hypot(cur.x - previous.x, cur.z - previous.z) > dt * 3.1 + 0.005)
            throw Error('teleport')
          yaw = result.yaw
          notice = result.notice || ''
          previous = cur
        }
        if (h.goal || Z.dist(cur, to) > 0.025 || h.L !== to.owner || h.here !== to) {
          failed.push([stair.index, from.k, dt, notice, info(cur), info(to)])
          break
        }
        runs++
      }
    }
  }
}
console.log({ n, runs, samples, skipped, failed: failed.length }, failed.slice(0, 6))
if (skipped + failed.length) process.exitCode = 1
