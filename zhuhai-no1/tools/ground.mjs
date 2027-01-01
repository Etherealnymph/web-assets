/* Voxelise the actual GLB, including overlapping floors, archways and stairs.
 * Positions are sampled every 10 cm on the horizontal plane, and stored to
 * one centimetre vertically. Wall edges receive a conservative second pass.
 * A tile is independent of the rest of the mesh, keeping build memory bounded.
 */
import { apply, bytes, zip } from './campus-input.mjs'
const res = 10,
  size = 64,
  x0 = -154,
  z0 = -560,
  cols = Math.ceil((474 * res) / size),
  rows = Math.ceil((764 * res) / size),
  area = size * size
const limit = 4000
const turf = 1,
  path = 2,
  road = 3,
  field = 4,
  wing = 5,
  roof = 6,
  wet = 7,
  obstacle = 8
function kind(part, s) {
  const name = s.mat.name
  if (/Foliage|Leaf|Petal|Blossom|Flower|Fern|TreeShade|Shadow|LightRay/.test(name)) return 0
  if (/^(Pond|Pool|Lake)$/.test(name)) return wet
  // Both flights and their full landings sit above older paving. Mark the
  // Court finish and the Sill tread noses as outdoor surfaces too, so the
  // overview and disembarkation use the terrace, not the road underneath.
  if (/展翼平台和双段石阶/.test(part.name) && /^(Court|Sill)$/.test(name)) return path
  if (/Roof|Canopy|Ridge/.test(name)) return roof
  if (/Grass|Garden|Lawn/.test(name)) return turf
  if (/^(Racetrack|Tennis|BrickCourt|Track|Play|Turf|CourtBlue|VolleyOrange|FreeZone)$/.test(name))
    return field
  if (/^(Asphalt|Street|Road)$/.test(name)) return road
  if (/^(Plinth|Path|Pave2?|WestPaver|StepStone|Limestone|BayGrey|BayLine)$/.test(name)) return path
  if (/教室和办公室|饭堂长桌|寝室床柜|植被|树木示意/.test(part.nodes[0].extra.layer))
    return obstacle
  if (
    /铺地|广场|道路|车位|校园基座|花坛|球场|绿带|林荫|门前大阶梯|坡道|桥面|人行|转盘|花池|跑道|球门/.test(
      part.name,
    )
  )
    return path
  return wing
}
// Store each transformed triangle once and append only its id to intersecting tiles.
function partition(parts) {
  const tiles = Array.from({ length: cols * rows }, () => [])
  const buckets = []
  let used = 0
  for (const p of parts) {
    if (/瓶装水 · 样本/.test(p.name)) continue
    for (const s of p.surfaces) {
      const type = kind(p, s)
      if (!type) continue
      const ix = s.index
      for (const item of p.nodes) {
        const v = apply(item.q, s.position, new Float32Array(s.position.length))
        for (let j = 0; j < v.length; j += 3) {
          v[j] = (v[j] - x0) * res - 0.5
          v[j + 1] *= 100
          v[j + 2] = (v[j + 2] - z0) * res - 0.5
        }
        for (let j = 0; j < ix.length; j += 3) {
          const a = ix[j] * 3,
            b = ix[j + 1] * 3,
            c = ix[j + 2] * 3
          const x = v[a],
            y = v[a + 1],
            z = v[a + 2],
            X = v[b],
            Y = v[b + 1],
            Z = v[b + 2],
            u = v[c],
            h = v[c + 1],
            w = v[c + 2]
          const bot = Math.min(y, Y, h),
            top = Math.max(y, Y, h)
          if (top < -16 || bot > limit) continue
          const det = (X - x) * (w - z) - (Z - z) * (u - x)
          const dx = (Y - y) * (w - z) - (h - y) * (Z - z),
            dz = (X - x) * (h - y) - (u - x) * (Y - y)
          const steep = det * det * 83 < dx * dx + dz * dz || Math.abs(det) < 0.0001
          if (top - bot < 0.03 && Math.abs(det) < 0.006) continue
          const pad = steep ? 0.59 : 0
          const l = Math.max(0, Math.floor((Math.min(x, X, u) - pad) / size)),
            r = Math.min(cols - 1, Math.floor((Math.max(x, X, u) + pad) / size)),
            n = Math.max(0, Math.floor((Math.min(z, Z, w) - pad) / size)),
            s = Math.min(rows - 1, Math.floor((Math.max(z, Z, w) + pad) / size))
          if (l > r || n > s) continue
          const base = used >>> 14,
            k = (used & 16383) * 10
          const block = (buckets[base] ??= new Float32Array(16384 * 10))
          block[k] = x
          block[k + 1] = y
          block[k + 2] = z
          block[k + 3] = X
          block[k + 4] = Y
          block[k + 5] = Z
          block[k + 6] = u
          block[k + 7] = h
          block[k + 8] = w
          block[k + 9] = steep ? -obstacle : det < 0 ? type : obstacle
          for (let J = n; J <= s; J++) for (let I = l; I <= r; I++) tiles[J * cols + I].push(used)
          used++
        }
      }
    }
  }
  return { tiles, buckets, used }
}
function columnBuffer() {
  const head = new Int32Array(area)
  let loc = new Int32Array(area * 72),
    at = 0
  function reset() {
    head.fill(0)
    at = 0
  }
  // Each linked record keeps low, high and surface class.
  function add(i, a, b, flag) {
    if (b < -16 || a > limit) return
    a = Math.floor(a + 0.5)
    b = Math.floor(b + 0.5)
    if (at + 8 >= loc.length) {
      const prior = loc
      loc = new Int32Array(loc.length * 2)
      loc.set(prior)
    }
    const q = (at += 4)
    loc[q] = head[i]
    loc[q + 1] = a
    loc[q + 2] = b
    loc[q + 3] = flag
    head[i] = q
  }
  function flat(a, ay, b, c, cy, d, e, ey, f, kind) {
    const det = (c - a) * (f - b) - (d - b) * (e - a)
    const dx = ((cy - ay) * (f - b) - (ey - ay) * (d - b)) / det
    const dz = ((c - a) * (ey - ay) - (e - a) * (cy - ay)) / det
    const l = Math.max(0, Math.ceil(Math.min(a, c, e) - 0.0005)),
      r = Math.min(size - 1, Math.floor(Math.max(a, c, e) + 0.0005)),
      n = Math.max(0, Math.ceil(Math.min(b, d, f) - 0.0005)),
      s = Math.min(size - 1, Math.floor(Math.max(b, d, f) + 0.0005))
    if (l > r || n > s) return
    const sign = det < 0 ? -1 : 1
    for (let z = n; z <= s; z++) {
      for (let x = l; x <= r; x++) {
        if (
          ((c - a) * (z - b) - (d - b) * (x - a)) * sign < -0.001 ||
          ((e - c) * (z - d) - (f - d) * (x - c)) * sign < -0.001 ||
          ((a - e) * (z - f) - (b - f) * (x - e)) * sign < -0.001
        )
          continue
        const y = ay + (x - a) * dx + (z - b) * dz
        add(z * size + x, y, y, kind)
      }
    }
  }
  function edge(ax, az, bx, bz, low, high) {
    const dx = bx - ax,
      dz = bz - az
    const h = Math.max(Math.abs(dx), Math.abs(dz))
    let start = 0,
      end = 1
    if (Math.abs(dx) > 0.0001) {
      const u = (-0.52 - ax) / dx,
        v = (size - 0.48 - ax) / dx
      start = Math.max(start, Math.min(u, v))
      end = Math.min(end, Math.max(u, v))
    }
    if (Math.abs(dz) > 0.0001) {
      const u = (-0.52 - az) / dz,
        v = (size - 0.48 - az) / dz
      start = Math.max(start, Math.min(u, v))
      end = Math.min(end, Math.max(u, v))
    }
    if (start > end) return
    const count = Math.ceil(h * (end - start) * 2.2) || 1
    let prev = -1
    for (let j = 0; j <= count; j++) {
      const t = start + ((end - start) * j) / count,
        x = Math.round(ax + dx * t),
        z = Math.round(az + dz * t)
      if (x < 0 || x >= size || z < 0 || z >= size) continue
      const i = z * size + x
      if (prev !== i) add(i, low, high, obstacle)
      prev = i
    }
  }
  function raster(v, k, x, z) {
    const a = v[k] - x,
      ay = v[k + 1],
      b = v[k + 2] - z,
      c = v[k + 3] - x,
      cy = v[k + 4],
      d = v[k + 5] - z,
      e = v[k + 6] - x,
      ey = v[k + 7],
      f = v[k + 8] - z,
      type = v[k + 9]
    if (type > 0) return flat(a, ay, b, c, cy, d, e, ey, f, type)
    const low = Math.min(ay, cy, ey),
      high = Math.max(ay, cy, ey)
    edge(a, b, c, d, low, high)
    edge(c, d, e, f, low, high)
    edge(e, f, a, b, low, high)
    const det = (c - a) * (f - b) - (d - b) * (e - a)
    if (Math.abs(det) > 0.05) flat(a, ay, b, c, cy, d, e, ey, f, obstacle)
  }
  return {
    raster,
    reset,
    head,
    get data() {
      return loc
    },
  }
}

// One column can correspond to a path below a crossing, its deck above, and
// several further storeys. Never collapse these to a single top height.
function collect(tile, layers) {
  const v = tile.data,
    head = tile.head
  let height = 0
  const sorted = new Uint16Array(24)
  for (let i = 0; i < area; i++) {
    let n = 0
    walk: for (let st = head[i]; st; st = v[st]) {
      const f = v[st + 3],
        h = v[st + 2]
      if (f === obstacle || h < -9 || h >= limit) continue
      // The stone apron can be 32 cm below the entrance, both on the main
      // paths and on the raised northern terrace. Interior steps stay lower.
      const rise = h < 15 || f <= field ? 36 : 28
      for (let j = head[i]; j; j = v[j]) {
        const y = v[j + 2]
        if (y < h) continue
        if (v[j + 1] < h + 174 && y > h + rise) continue walk
        if (y > h && y <= h + rise && v[j + 3] !== obstacle) continue walk
        if (v[j + 3] === wet && f !== wet && y === h) continue walk
      }
      let a = 0
      const z = h + 64,
        code = z | (f << 12)
      while (a < n && (sorted[a] & 4095) < z) a++
      if (a < n && (sorted[a] & 4095) === z) {
        sorted[a] = Math.max(sorted[a], code)
        continue
      }
      for (let j = n; j > a; j--) sorted[j] = sorted[j - 1]
      sorted[a] = code
      n++
    }
    for (let j = 0; j < n; j++) {
      const layer = (layers[j] ??= new Uint16Array(area))
      if (j >= height) {
        layer.fill(0)
        height = j + 1
      }
      layer[i] = sorted[j]
    }
  }
  return height
}
export function bake(parts, hash) {
  const { tiles, buckets, used } = partition(parts)
  console.log('碰撞面', used)
  const columns = columnBuffer(),
    layers = [],
    pieces = [],
    directory = []
  const counts = Array(8).fill(0)
  let p = 0
  // Long constant runs are common on the sports field and in classrooms.
  // Store each tile as count/height pairs so only nearby tiles need decoding.
  for (let id = 0; id < tiles.length; id++) {
    const tris = tiles[id]
    if (!tris.length) continue
    const x = (id % cols) * size,
      z = Math.floor(id / cols) * size
    columns.reset()
    for (const q of tris) columns.raster(buckets[q >>> 14], (q & 16383) * 10, x, z)
    const n = collect(columns, layers)
    if (!n) continue
    directory.push(id, n, p)
    let last = -1,
      run = 0
    const values = []
    for (let j = 0; j < n; j++) {
      const a = layers[j]
      for (let i = 0; i < area; i++) {
        const code = a[i]
        counts[code >> 12]++
        if (code === last && run < 65535) run++
        else {
          if (run) values.push(run, last)
          last = code
          run = 1
        }
      }
    }
    values.push(run, last)
    pieces.push(bytes(Uint16Array.from(values)))
    p += values.length
  }
  console.log(
    '面积 (m²)',
    counts.map((c) => Math.round(c / (res * res))),
  )
  return {
    hash,
    x0,
    z0,
    cols,
    rows,
    size,
    res,
    catalogue: zip(bytes(Uint32Array.from(directory))),
    cells: zip(Buffer.concat(pieces)),
  }
}
