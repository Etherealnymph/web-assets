/* Compute a compact outdoor walk grid from the derivative meshes.
 * Converts metric elevation and projected walls, not a navigational survey.
 * Run with Node from anywhere, after building the browser geometry.
 */
const fs = require('node:fs'),
  path = require('node:path'),
  z = require('node:zlib')
const dir = path.join(__dirname, '../assets')
const unpack = require('../mesh.js')
const get = (s) =>
  z.gunzipSync(
    Buffer.from(
      fs.readFileSync(path.join(dir, 'hust-' + s + '.js'), 'utf8').split('"')[1],
      'base64',
    ),
  )
const u = get('campus'),
  buf = u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength)
const db = JSON.parse(
  fs.readFileSync(path.join(dir, 'hust-grounds.js'), 'utf8').split('grounds=')[1].split(';')[0],
)
const scale = 1.6,
  [x0, z0, x2, z2] = db.limits,
  w = Math.round((x2 - x0) * scale),
  h = Math.round((z2 - z0) * scale),
  sz = w * h
// A separate, coarse terrain sampler for out-of-bounds scenery. This never
// makes the skyline a valid pedestrian or drone landing surface.
const extra = { x: -1640, z: -2610, k: 1 / 6, w: 810, h: 476 }
const bank = new Int16Array(extra.w * extra.h)
bank.fill(-1)
function projectElevation(a, b, c, d, e, f, g, h, i) {
  const k = extra.k
  a = (a - extra.x) * k
  c = (c - extra.z) * k
  d = (d - extra.x) * k
  f = (f - extra.z) * k
  g = (g - extra.x) * k
  i = (i - extra.z) * k
  const det = (d - a) * (i - c) - (g - a) * (f - c)
  if (Math.abs(det) < 0.00001) return
  const x0 = Math.max(0, Math.ceil(Math.min(a, d, g))),
    x1 = Math.min(extra.w - 1, Math.max(a, d, g))
  const z0 = Math.max(0, Math.ceil(Math.min(c, f, i))),
    z1 = Math.min(extra.h - 1, Math.max(c, f, i))
  for (let z = z0; z <= z1; z++)
    for (let x = x0; x <= x1; x++) {
      const u = ((x - a) * (i - c) - (z - c) * (g - a)) / det,
        v = ((z - c) * (d - a) - (x - a) * (f - c)) / det
      if (u >= -0.0002 && v >= -0.0002 && u + v <= 1.0002) {
        const n = z * extra.w + x
        bank[n] = Math.max(bank[n], Math.round((b + (e - b) * u + (h - b) * v) * 16))
      }
    }
}
// At the two overpasses by East 9 the public footway is on the lower
// carriageway. Select that actual mesh wherever it is present. The upper deck
// used to overwrite a 16 m drop between two adjacent walk cells.
const belowDeck = new Int16Array(sz)
const mask = new Uint8Array(sz),
  top = new Int16Array(sz),
  solid = new Uint8Array(sz)
top.fill(-32768)
// Half-open scanline spans are identical for the walk layer, the map and
// collisions. A collar outside campus gates lets visitors approach from outside.
function raster(rings, write) {
  const lines = new Map()
  for (const r of rings)
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const x = (r[i] - x0) * scale,
        y = (r[i + 1] - z0) * scale
      const u = (r[j] - x0) * scale,
        v = (r[j + 1] - z0) * scale
      for (
        let k = Math.max(0, Math.ceil(Math.min(y, v) - 0.5));
        k < h && k + 0.5 < Math.max(y, v);
        k++
      ) {
        if (!lines.has(k)) lines.set(k, [])
        lines
          .get(k)
          .push(Math.max(0, Math.min(w, Math.ceil(x + ((k + 0.5 - y) * (u - x)) / (v - y) - 0.5))))
      }
    }
  for (const [k, edges] of lines) {
    edges.sort((a, b) => a - b)
    for (let i = 1; i < edges.length; i += 2) write(k * w + edges[i - 1], k * w + edges[i])
  }
}
const keep = new Uint8Array(sz)
for (const poly of db.land) raster(poly, (a, b) => keep.fill(1, a, b))
function pass(walls) {
  unpack(buf, (p, a, ix, water) => {
    for (let k = 0; k < ix.length; k += 3) {
      const ia = ix[k] * 3,
        ib = ix[k + 1] * 3,
        ic = ix[k + 2] * 3,
        tag = a[ix[k] * 4 + 3]
      const ax = (p[ia] - x0) * scale,
        az = (p[ia + 2] - z0) * scale,
        ay = p[ia + 1]
      const bx = (p[ib] - x0) * scale,
        bz = (p[ib + 2] - z0) * scale,
        by = p[ib + 1]
      const cx = (p[ic] - x0) * scale,
        cz = (p[ic + 2] - z0) * scale,
        cy = p[ic + 1]
      const hi = Math.max(ay, by, cy),
        lo = Math.min(ay, by, cy)
      if (hi < -12 || lo > 130) continue
      const ux = bx - ax,
        uz = bz - az,
        vx = cx - ax,
        vz = cz - az,
        det = ux * vz - uz * vx
      if (walls) {
        if (water || tag === 10 || tag === 11 || tag === 60 || tag === 61 || tag === 88) continue
        // Block the projection of roofs as well as facades. The main terrain continues
        // unbroken beneath buildings, so a plain nearest-cell search can land indoors.
        if (lo > 3.25 && Math.abs(det) > scale * scale * 1.8 && hi - lo < 3.8) {
          const left = Math.max(0, Math.floor(Math.min(ax, bx, cx))),
            right = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx)))
          const low = Math.max(0, Math.floor(Math.min(az, bz, cz))),
            high = Math.min(h - 1, Math.ceil(Math.max(az, bz, cz)))
          for (let y = low; y <= high; y++)
            for (let x = left, j = y * w + x; x <= right; x++, j++) {
              if (!mask[j] || mask[j] >= 100 || lo < top[j] / 16 + 2.95) continue
              const i = ((x + 0.5 - ax) * vz - (y + 0.5 - az) * vx) / det,
                b = ((y + 0.5 - az) * ux - (x + 0.5 - ax) * uz) / det
              if (i >= -1e-4 && b >= -1e-4 && i + b <= 1.0001) solid[j] = 1
            }
        }
        if (hi - lo < 0.75) continue
        if (
          Math.abs(det) >
          Math.max(Math.abs(ux), Math.abs(vx), Math.abs(uz), Math.abs(vz)) * (hi - lo) * 0.34
        )
          continue
        const edge = (x1, y1, x2, y2) => {
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x2, y1 - y2) * 1.2))
          for (let l = 0; l <= n; l++) {
            const x = Math.floor(x1 + ((x2 - x1) * l) / n),
              y = Math.floor(y1 + ((y2 - y1) * l) / n),
              j = y * w + x
            if (x < 0 || x >= w || y < 0 || y >= h || !mask[j]) continue
            const g = top[j] / 16
            if (lo < g + 1.49 && hi > g + 0.64) solid[j] = 1
          }
        }
        edge(ax, az, bx, bz)
        edge(bx, bz, cx, cz)
        edge(cx, cz, ax, az)
        continue
      }
      if (tag === 10)
        projectElevation(p[ia], ay, p[ia + 2], p[ib], by, p[ib + 2], p[ic], cy, p[ic + 2])
      // East 9 has a 2.26 m plinth. The stone stair treads, ramp and upper
      // square are actual walking surfaces, unlike the overhead links. Without
      // the upper faces the navigator sees the underside of a closed box.
      const terrace =
        (tag === 17 || tag === 18 || tag === 92 || tag === 66) &&
        p[ia] >= 1132 &&
        p[ia] <= 1310 &&
        p[ia + 2] > -820 &&
        p[ia + 2] < -643 &&
        hi >= 0.06 &&
        hi <= 2.31 &&
        Math.abs(det) > 0.08
      const road =
        terrace || (tag >= 12 && tag <= 19) || [24, 66, 67, 71, 73, 78, 79, 86].includes(tag)
      if (!(water || road || tag === 10 || tag === 11 || tag === 3) || Math.abs(det) < 0.004)
        continue
      if (
        !water &&
        lo > 1.7 &&
        !terrace &&
        tag !== 10 &&
        tag !== 11 &&
        tag !== 12 &&
        tag !== 13 &&
        tag !== 14 &&
        tag !== 79
      )
        continue
      const minX = Math.max(0, Math.floor(Math.min(ax, bx, cx))),
        maxX = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx)))
      const minZ = Math.max(0, Math.floor(Math.min(az, bz, cz))),
        maxZ = Math.min(h - 1, Math.ceil(Math.max(az, bz, cz)))
      for (let y = minZ; y <= maxZ; y++)
        for (let x = minX, j = y * w + x; x <= maxX; x++, j++) {
          if (!keep[j]) continue
          const i = ((x + 0.5 - ax) * vz - (y + 0.5 - az) * vx) / det,
            b = ((y + 0.5 - az) * ux - (x + 0.5 - ax) * uz) / det
          if (i < -0.0001 || b < -0.0001 || i + b > 1.0001) continue
          const g = Math.round((ay + i * (by - ay) + b * (cy - ay)) * 16)
          if (
            road &&
            g < -4 * 16 &&
            x > (1113 - x0) * scale &&
            x < (1184 - x0) * scale &&
            y > (-884 - z0) * scale &&
            y < (-855 - z0) * scale
          ) {
            if (!belowDeck[j] || g > belowDeck[j]) belowDeck[j] = g
          }
          if (g >= top[j] || (water && top[j] < 2 && mask[j] < 100)) {
            mask[j] = water ? 8 : road ? 151 : 32
            top[j] = g
          }
        }
    }
  })
}
pass(false)
for (let j = 0; j < sz; j++)
  if (belowDeck[j]) {
    mask[j] = 151
    top[j] = belowDeck[j]
  }
pass(true)
// The east library is an amenity outline and was absent from the building layer.
for (const r of [...db.shapes, ...db.homes.map((a) => a[2]), ...db.lots.map((a) => a[2])])
  raster([r], (a, b) => solid.fill(1, a, b))
// An athletic surface is still a walkable area. Trees may never grow on it.
for (const r of db.pitches)
  raster([r], (a, b) => {
    for (let i = a; i < b; i++) if (mask[i] >= 22) mask[i] = 155
  })
// The original camera sequence never visited the ridge or west campus. Drape
// the public trails on the same triangle heights as the player's footsteps.
for (const [width, r] of db.trails) {
  for (let i = 2; i < r.length; i += 2) {
    const x = (r[i - 2] - x0) * scale,
      y = (r[i - 1] - z0) * scale
    const dx = (r[i] - r[i - 2]) * scale,
      dy = (r[i + 1] - r[i - 1]) * scale
    const count = Math.ceil(Math.hypot(dx, dy) * 1.5),
      radius = (width * scale) / 2
    for (let j = 0; j <= count; j++) {
      const cx = x + (dx * j) / count,
        cy = y + (dy * j) / count
      for (let a = Math.floor(cx - radius); a <= cx + radius; a++)
        for (let b = Math.floor(cy - radius); b <= cy + radius; b++) {
          const t = b * w + a
          if (
            mask[t] === 32 &&
            !solid[t] &&
            (a + 0.5 - cx) ** 2 + (b + 0.5 - cy) ** 2 <= radius ** 2
          )
            mask[t] = 136
        }
    }
  }
}
let count = 0
for (let i = 0; i < sz; i++) {
  if (solid[i] && keep[i]) mask[i] = 3
  if (mask[i] >= 20) count++
  if (!mask[i] || top[i] === -32768) top[i] = 0
}
// Some meshes contain internal floors, sealed service wells or the underside
// of decks. Do not drop anyone there. This mask applies to initial placement
// only. It never blocks the walker or modifies the original ground geometry.
function enclosedLandings() {
  const linked = new Uint8Array(sz)
  const queue = new Int32Array(count)
  const steps = [1, -1, w, -w]
  let read = 0,
    write = 0
  const start = Math.floor((7 - x0) * scale) + w * Math.floor((-62 - z0) * scale)
  if (mask[start] < 22) throw Error('South axis seed is outside the walk layer')
  queue[write++] = start
  linked[start] = 1
  while (read < write) {
    const a = queue[read++]
    for (const step of steps) {
      const b = a + step
      if (b < 0 || b >= sz || linked[b] || mask[b] < 22 || Math.abs(top[b] - top[a]) > 8) continue
      if ((step === 1 && b % w === 0) || (step === -1 && a % w === 0)) continue
      linked[b] = 1
      queue[write++] = b
    }
  }
  if (write < count * 0.94) throw Error('Too few places connected to the south axis')
  const excluded = Buffer.alloc(Math.ceil(sz / 8))
  for (let i = 0; i < sz; i++) if (mask[i] >= 22 && !linked[i]) excluded[i >> 3] |= 1 << (i & 7)
  console.log('public terrain', write, 'enclosed', count - write)
  return excluded
}
const out = Buffer.concat([
  Buffer.from(new Float32Array([x0, z0, x0 + w / scale, z0 + h / scale, scale, w, h, sz]).buffer),
  Buffer.from(mask),
  Buffer.from(top.buffer),
  Buffer.from(new Float32Array([extra.x, extra.z, extra.k, extra.w, extra.h]).buffer),
  Buffer.from(bank.buffer),
  enclosedLandings(),
])
const zip = z.gzipSync(out, { level: 9 }).toString('base64')
fs.writeFileSync(
  path.join(dir, 'paths.js'),
  '// © OpenStreetMap contributors · ODbL · see NOTICE.md\nwindow.TourData.paths="' + zip + '";\n',
)
console.log('walkable', count, zip.length)
