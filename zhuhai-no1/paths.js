/* Shortest routes between adjacent tile regions, then full-resolution paths
 * for each piece. A final visibility test removes the square-cell corners.
 * No scripted teleports or substitutions for failed path segments.
 */
;((Z) => {
  const { cm, REGIONS, WalkNetwork } = Z
  class MinHeap {
    constructor() {
      this.heap = []
    }
    put(o) {
      const a = this.heap
      let i = a.length
      while (i > 0) {
        const p = (i - 1) >> 1
        if (a[p].score <= o.score) break
        a[i] = a[p]
        i = p
      }
      a[i] = o
    }
    pop() {
      const a = this.heap,
        o = a[0],
        last = a.pop()
      if (a.length) {
        let i = 0
        while (i * 2 + 1 < a.length) {
          let j = i * 2 + 1
          if (j + 1 < a.length && a[j + 1].score < a[j].score) j++
          if (last.score <= a[j].score) break
          a[i] = a[j]
          i = j
        }
        a[i] = last
      }
      return o
    }
  }
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z, 1.53 * (a.y - b.y))
  function across(start, end, p, q) {
    const best = new Map(),
      queue = new MinHeap()
    queue.put({ zone: start, point: p, cost: 0, score: distance(p, q), previous: null })
    best.set(start, 0)
    while (queue.heap.length) {
      const curr = queue.pop()
      if (curr.cost > best.get(curr.zone)) continue
      if (curr.zone === end) {
        const result = []
        for (let t = curr; t.edge; t = t.previous) result.push(t.edge)
        return result.reverse()
      }
      for (const e of this.edges.get(curr.zone) || []) {
        const cost = curr.cost + distance(curr.point, e.a) + distance(e.a, e.b)
        if (cost >= (best.get(e.to) ?? Infinity)) continue
        best.set(e.to, cost)
        queue.put({
          zone: e.to,
          point: e.b,
          cost,
          score: cost + distance(e.b, q),
          previous: curr,
          edge: e,
        })
      }
    }
    return null
  }
  function within(net, zone, a, b, out) {
    const f = net.f
    if (f.clear(a, b)) {
      out.push(b)
      return true
    }
    const tileId = Math.floor(zone / REGIONS),
      id = zone % REGIONS,
      tile = net.resolve(tileId),
      s = f.size,
      area = f.area,
      g = tile.grid,
      x0 = (tileId % f.cols) * s,
      z0 = Math.floor(tileId / f.cols) * s
    const seek = (j, y) => {
      for (; j < g.length; j += area)
        if (tile.region[j] === id && Math.abs(cm(g[j]) - y) <= 36) return j
      return -1
    }
    const local = (p) => seek((f.X(p.x) % s) + (f.Z(p.z) % s) * s, Math.round(p.y * 100))
    const first = local(a),
      end = local(b)
    if (first < 0 || end < 0) return false
    const prev = new Int32Array(g.length),
      queue = new Int32Array(g.length)
    let n = 1
    queue[0] = first
    prev[first] = -1
    function add(i, y) {
      const j = seek(i, y)
      if (j >= 0 && !prev[j]) {
        queue[n++] = j
        prev[j] = idx + 1
      }
    }
    let idx = first
    for (let t = 0; t < n && !prev[end]; t++) {
      idx = queue[t]
      const j = idx % area,
        y = cm(g[idx])
      if (j % s) add(j - 1, y)
      if (j % s < s - 1) add(j + 1, y)
      if (j >= s) add(j - s, y)
      if (j < area - s) add(j + s, y)
    }
    if (!prev[end]) return false
    const buf = []
    let dx = 0,
      dz = 0
    for (let j = end; j !== first;) {
      const k = prev[j] - 1
      const u = (j % s) - (k % s),
        v = Math.floor((j % area) / s) - Math.floor((k % area) / s)
      if (u !== dx || v !== dz || cm(g[j]) !== cm(g[k]))
        buf.push(f.coord(x0 + (j % s), z0 + Math.floor((j % area) / s), cm(g[j])))
      dx = u
      dz = v
      j = k
    }
    out.push(f.coord(x0 + (first % s), z0 + Math.floor((first % area) / s), cm(g[first])))
    for (let i = buf.length - 1; i >= 0; i--) out.push(buf[i])
    out.push(b)
    return true
  }
  function simplify(f, raw) {
    const result = [raw[0]]
    for (let i = 0; i + 1 < raw.length;) {
      let found = -1
      // Only skip a waypoint if the exact same walker can follow the chord.
      for (let j = Math.min(i + 46, raw.length - 1); j > i; j--) {
        if (f.clear(raw[i], raw[j])) {
          found = j
          break
        }
      }
      if (found < 0) return null
      if (distance(raw[i], raw[found]) > 0.001) result.push(raw[found])
      i = found
    }
    return result
  }
  function plan(net, a, b, p, q) {
    const f = net.f
    const steps = across.call(net, a, b, p, q)
    if (!steps) return null
    const points = [p]
    for (const step of steps) {
      if (!within(net, step.from, points.at(-1), step.a, points)) return null
      points.push(step.b)
    }
    if (!within(net, b, points.at(-1), q, points)) return null
    return simplify(f, points)
  }
  const length = (line) =>
    line?.reduce((s, v, i) => s + (i ? distance(line[i - 1], v) : 0), 0) ?? Infinity
  WalkNetwork.prototype.route = function (p, q) {
    const f = this.f
    const a = this.locate(p),
      b = this.locate(q)
    if (a < 0 || b < 0) return null
    if (f.clear(p, q)) return [p, q]
    if (a !== b && this.components.get(a) !== this.components.get(b)) return null
    const direct = distance(p, q)
    const line = plan(this, a, b, p, q)
    // A zone can be entered from several sides. The cheapest entry in one
    // direction may be on the wrong side of a wall for the return journey.
    // Recheck every step before using a path in the opposite direction.
    const estimate = length(line)
    if (!line || (direct < 96 && estimate > 1.22 * direct + 1.6)) {
      const other = plan(this, b, a, q, p)?.reverse()
      if (
        other &&
        length(other) + 0.02 < estimate &&
        other.every((t, i) => !i || f.clear(other[i - 1], t))
      )
        return other
    }
    return line
  }
})(window.ZhCampus)
