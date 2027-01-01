/* Offline test for near-camera scenery and discontinuities in orientation.
 * Checks at sub-metre stations as well as the authored keys. */
function clearance(path, world, field = null, checkpoints = []) {
  const { T, vec } = Campus,
    table = new Map(),
    points = []
  const push = (p, t, k) => {
    const a = Math.floor(p.x / 6),
      b = Math.floor(p.z / 6),
      code = (i, j) => i * 10000 + j
    const v = { p, t, k, min: 5 }
    points.push(v)
    for (let i = a - 1; i <= a + 1; i++)
      for (let j = b - 1; j <= b + 1; j++) {
        const n = code(i, j)
        if (!table.has(n)) table.set(n, [])
        table.get(n).push(v)
      }
  }
  const angles = [],
    stuck = []
  function disembark(x, z, time) {
    const p = field.nearest(x, z)
    push(p, time, 'foot')
    let best = 0
    for (let k = 0; k < 16; k++) {
      const q = p.clone()
      field.walk(q, 6 * Math.cos((k * Math.PI) / 8), 6 * Math.sin((k * Math.PI) / 8))
      best = Math.max(best, Math.hypot(q.x - p.x, q.z - p.z))
    }
    if (best < 3.5 || !field.allows(p.x, p.z)) stuck.push([time, best])
  }
  if (field) {
    // Narrow edges beside a stair or a planter can fall between the
    // half-second samples on a high-resolution walking grid.
    const rate = field.headroom && field.grid?.fit ? 10 : 2
    for (let j = 0; j < path.duration * rate; j++) {
      const t = j / rate
      const p = path.get(t).p
      disembark(p.x, p.z, t)
    }
    for (const [, t, x, z] of checkpoints) disembark(x, z, -t)
  }
  for (let i = 0; i < path.frames.length; i++) {
    const a = path.frames[i],
      b = path.frames[i + 1]
    if (!b) break
    const length = a.p.distanceTo(b.p),
      count = Math.ceil(length / 0.6)
    angles.push([a.t, Math.round((a.q.angleTo(b.q) * path.rate * 180) / Math.PI)])
    for (let j = 0; j < count; j++) {
      const u = j / count,
        t = a.t + u / path.rate
      push(a.p.clone().lerp(b.p, u), t, 'eye')
      push(a.track.clone().lerp(b.track, u).addScaledVector(a.up, 0.639), t, 'seat')
    }
  }
  const tri = new T.Triangle(),
    target = vec(),
    box = new T.Box3()
  for (const o of world.items) {
    const { group, kind, instances, tier } = o.userData
    if (kind !== 'solid' && !(instances && !tier && !o.userData.blend)) continue
    // An instanced tree or chair has one local vertex buffer. Test each
    // full-resolution instance in its own world-space transform.
    const matrices = instances ? instances.map(entry=>entry.transform) : [null]
    const { index, attributes } = o.geometry,
      b = attributes.position,
      ink = attributes.ink
    for (const matrix of matrices) {
     for (let i = 0; i < index.count; i += 3) {
      const ids = index.array
      tri.setFromAttributeAndIndices(b, ids[i], ids[i + 1], ids[i + 2])
      if (matrix) {
        tri.a.applyMatrix4(matrix)
        tri.b.applyMatrix4(matrix)
        tri.c.applyMatrix4(matrix)
      }
      box.setFromTriangle
        ? box.setFromTriangle(tri)
        : box.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c)
      const a = box.min,
        h = box.max,
        tag = ink ? ink.array[ids[i] * 4 + 3] : attributes.paint.getX(ids[i])
      for (let x = Math.floor(a.x / 6); x <= Math.floor(h.x / 6); x++)
        for (let z = Math.floor(a.z / 6); z <= Math.floor(h.z / 6); z++) {
          const cell = table.get(x * 10000 + z)
          if (!cell) continue
          for (const obj of cell) {
            if (obj.k === 'foot' && group === 'rail') continue
            const p = obj.p
            if (
              p.x < a.x - 1 ||
              p.x > h.x + 1 ||
              p.y < a.y - 1 ||
              p.y > h.y + 1 ||
              p.z < a.z - 1 ||
              p.z > h.z + 1
            )
              continue
            tri.closestPointToPoint(p, target)
            let d = p.distanceTo(target)
            if (d < obj.min) {
              obj.min = d
              obj.detail = [group || o.name || kind, tag, tri.a.toArray().map((v) => +v.toFixed(2))]
            }
          }
        }
    }
    }
  }
  const critical = points
    .filter((a) => a.min < (a.k === 'eye' ? 0.67 : a.k === 'foot' ? 0.32 : 0.523))
    .sort((a, b) => a.min - b.min)
  const issues = [],
    angular = []
  for (let p of critical)
    if (issues.every((a) => Math.abs(a[0] - p.t) > 0.67))
      issues.push([
        +p.t.toFixed(2),
        p.k,
        +p.min.toFixed(2),
        ...p.detail,
        p.p.toArray().map((a) => +a.toFixed(2)),
      ])
  angles.sort((a, b) => b[1] - a[1])
  for (let [t, value] of angles)
    if (angular.every((a) => Math.abs(a[0] - t) > 1.05) && angular.length < 7)
      angular.push([+t.toFixed(2), value])
  return {
    collisions: issues.slice(0, 8),
    total: issues.length,
    angular,
    landings: points.filter((a) => a.k === 'foot').length,
    stuck: stuck.slice(0, 12),
    nStuck: stuck.length,
  }
}
