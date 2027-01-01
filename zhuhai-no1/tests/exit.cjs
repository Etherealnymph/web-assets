/* Check both sides of every ground floor entry, plus the actual "walk out"
 * action on every storey. Use --all to play from every bookmark instead. */
const { Z, m, root, graph, info } = require('./traverse.cjs')
const { resolve } = require('node:path')
const { Vector3 } = require('../../campus-ride/three.min.js')
global.Campus = {
  vec: (...a) => new Vector3(...a),
  clamp: (n, a, b) => Math.min(b, Math.max(a, n)),
}
require(resolve(root, 'visitor.js'))
const h = new Campus.Hall({ u: {} }, { directory: m })
const failed = []
const marks = new Set(m.gates)
for (const L of m.areas.values()) {
  if (process.argv.includes('--all')) for (const t of [...L.targets, ...m.passages(L)]) marks.add(t)
  else if (L.targets.length) marks.add(L.targets.at(-1))
  else failed.push([L.key, 'no destination'])
}
const exits = new Set()
let count = 0,
  longest = 0,
  samples = 0
for (const mark of marks) {
  h.jump(mark)
  const t = h.exitTarget()
  if (!t || !h.go(t)) {
    failed.push([mark.key, 'no exit'])
    continue
  }
  let yaw = mark.yaw,
    p = h.feet,
    gate = false,
    end,
    step = 0
  const dt = 0.079
  while (h.goal && step++ * dt < 280) {
    if (Z.dist(p, t.via) < 0.26) gate = true
    const look = h.guide(dt, yaw)
    yaw = look.yaw
    const q = h.feet
    if (
      !Number.isFinite(yaw + q.x + q.y + q.z) ||
      Math.hypot(p.x - q.x, p.z - q.z) > dt * 3.1 + 0.005
    )
      throw Error('broken movement')
    p = q
    samples++
    if (look.transfer) end = look.transfer
  }
  if (!end || !gate || Z.dist(p, t) > 0.05 || graph.area(t) !== graph.main || m.locate(p, 0.3)) {
    failed.push([mark.key, 'through', t.via.key, gate, end?.outside, info(p), info(t)])
  } else {
    count++
    exits.add(t.via.key)
    longest = Math.max(longest, step * dt)
  }
}
console.log(
  { destinations: marks.size, count, exits: exits.size, longest, samples, failed: failed.length },
  failed.slice(0, 10),
)
if (failed.length) process.exitCode = 1
