/* Compare public room and route metadata with the shipped catalogue.
 * node tests/survey.cjs /path/to/rooms.json /path/to/routes.json
 * No site code or reference model is executed or downloaded.
 */
const { readFileSync } = require('node:fs')
const { strict: assert } = require('node:assert')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')

async function main() {
  const [, , roomFile, routeFile] = process.argv
  assert(roomFile && routeFile, '需要 rooms.json 和 routes.json 两个公开坐标文件')
  const read = (f) => JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, ''))
  const rooms = read(roomFile),
    routes = read(routeFile)
  global.window = global
  require('../outline.js')
  require('../passages.js')
  const D = ZhCampus,
    T = D.axes
  const {
    transform: [a, b, x0, z0],
  } = await import(pathToFileURL(resolve(__dirname, '../tools/campus-input.mjs')))
  const azimuth = Math.atan2(b, a)
  const xy = ([x, y]) => [a * x + b * y + x0, b * x - a * y + z0]
  const gap = ([x, y], [u, v]) => Math.hypot(x - u, y - v)
  const maxima = {},
    counts = {}
  function check(category, v, tolerance, detail) {
    maxima[category] = Math.max(maxima[category] || 0, v)
    counts[category] = (counts[category] || 0) + 1
    assert(v <= tolerance, category + ' ' + detail + ' ' + v)
  }
  function take(set, index, candidates, where, label) {
    const items = candidates.filter((u) => !set.has(u) && where(u))
    assert(items.length === 1, label + ' ' + index + ' 找到 ' + items.length + ' 项')
    set.add(items[0])
    return items[0]
  }
  const used = new Set(),
    studios = D.rooms.filter((t) => t[3] === 'studio')
  for (const [i, r] of rooms.entries()) {
    const c = xy(r.centre),
      e = xy(r.entry)
    const t = take(
      used,
      i,
      D.rooms,
      (q) => q[0] === r.block && q[1] === r.floor && gap(c, q.slice(6)) < 0.025,
      '房间',
    )
    const label = r.wing + ' ' + t[2]
    const building = D.buildings.find((q) => q[0] === r.block)
    check('centre', gap(c, t.slice(6)), 0.011, label)
    check('entry', gap(e, t.slice(4)), 0.011, label)
    check('height', Math.abs(r.centre[2] - building[5][r.floor - 1]), 0.011, label)
    // The tea pantry uses a perpendicular room axis. Match oriented rectangles.
    const y = Math.abs(t[8] - r.width) > 0.002
    check('rectangle', gap(t.slice(8), y ? [r.depth, r.width] : [r.width, r.depth]), 0.003, label)
    check(
      'axisSine',
      Math.abs(Math.sin(t[10] + r.a - azimuth + (y ? Math.PI / 2 : 0))),
      0.0001,
      label,
    )
    assert(
      (r.dorm ? 'dorm' : r.kind) === t[3] ||
        (r.block === 64 && ['lab', 'youth'].includes(t[3]) && r.kind === 'office'),
      label,
    )
  }
  assert.equal(used.size, 549)
  assert.equal(used.size + studios.length, D.rooms.length)
  assert(studios.every((u) => u[0] === 36 && 2 <= u[1] && u[1] <= 6))
  const stairs = new Set()
  for (const [i, c] of routes.cores.entries()) {
    const point = xy([c.x, c.y])
    const t = take(
      stairs,
      i,
      D.staircases,
      (t) => t[1] === c.k && gap(point, t.slice(3)) < 0.02,
      '楼梯',
    )
    check('stairAxis', gap(point, t.slice(3)), 0.002, t[0])
    assert.deepEqual([t[6], t[7], t[9]], [c.deck ? 3 : 1, c.n, c.risers], c.name + ' ' + t[0])
    check('run', Math.abs(t[8] - c.run), 0.002, t[0])
    const levels = D.buildings.find((b) => b[0] === t[1])[5]
    for (let j = t[6] - 1; j < t[7]; j++) {
      check('landing', Math.abs(levels[j] - c.z - j * c.step), 0.015, t[0] + ' / ' + (j + 1))
    }
  }
  assert.equal(stairs.size, 47)
  const spans = new Set()
  for (const [index, b] of routes.walkways.entries()) {
    for (const level of b.levels) {
      const t = take(spans, index, D.bridges, (r) => r[0] === index && r[2] === level, '连廊')
      assert.equal(t[4].length, b.chains.length)
      for (const [j, line] of b.chains.entries()) {
        assert.equal(line.length, t[4][j].length)
        for (const [k, id] of line.entries())
          check(
            'walkway',
            gap(xy(b.points[id]), t[4][j][k]),
            0.002,
            b.name + ' ' + level + '/' + j + '/' + k,
          )
      }
    }
  }
  assert.equal(spans.size, D.bridges.length)
  const aisles = new Set()
  for (const [i, [id, x, y, angle, w, d]] of routes.aisles.entries()) {
    const c = xy([x, y])
    const t = take(
      aisles,
      i,
      T.aisles,
      (t) => t[0] === id && gap(c, t.slice(1)) < 0.004 && gap(t.slice(4), [w, d]) < 0.004,
      '外廊',
    )
    check('aisle', gap(c, t.slice(1)), 0.002, id)
    check('aisleSize', gap([w, d], t.slice(4)), 0.002, id)
    check('aisleSine', Math.abs(Math.sin(t[3] + angle - azimuth)), 0.0001, id)
  }
  assert.equal(aisles.size, T.aisles.length)
  const lanes = new Set()
  for (const [key, group] of Object.entries(routes.lanes))
    for (const [i, line] of group.entries()) {
      const t = take(lanes, i, T.lanes, (r) => r[0] === Number(key) && r[1] === i, '内廊')
      assert.equal(t[2].length, line.length)
      for (const [j, p] of line.entries()) check('lane', gap(xy(p), t[2][j]), 0.002, key)
    }
  assert.equal(lanes.size, T.lanes.length)
  const rounded = Object.fromEntries(Object.entries(maxima).map(([k, v]) => [k, +v.toFixed(6)]))
  console.log('records', counts, 'max numerical differences (m or sine)', rounded)
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
