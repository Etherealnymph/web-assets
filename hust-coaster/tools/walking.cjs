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
const scale = 1.6,
  x0 = -640,
  z0 = -1325,
  w = 4096,
  h = 2320,
  sz = w * h
// At the two overpasses by East 9 the public footway is on the lower
// carriageway. Select that actual mesh wherever it is present. The upper deck
// used to overwrite a 16 m drop between two adjacent walk cells.
const belowDeck = new Int16Array(sz)
const mask = new Uint8Array(sz),
  top = new Int16Array(sz),
  solid = new Uint8Array(sz)
top.fill(-32768)
// Clip to a continuous corridor around the recorded journey.
const rt = get('route'),
  cam = new Float32Array(rt.buffer, rt.byteOffset + 12, rt.readUInt32LE(0) * 28)
const keep = new Uint8Array(sz)
for (let i = 0; i < cam.length; i += 28 * 10) {
  const x = (cam[i] - x0) * scale,
    b = (-cam[i + 1] - z0) * scale,
    R = scale * 186
  for (let j = Math.max(0, Math.ceil(b - R)); j <= Math.min(h - 1, Math.floor(b + R)); j++) {
    const r = Math.sqrt(R * R - (j - b) ** 2)
    keep.fill(1, j * w + Math.max(0, Math.floor(x - r)), j * w + Math.min(w, Math.ceil(x + r)))
  }
}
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
      if (hi < -12 || lo > 82) continue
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
      const road = (tag >= 12 && tag <= 19) || [24, 66, 67, 71, 73, 78, 79, 86].includes(tag)
      if (!(water || road || tag === 10 || tag === 11 || tag === 3) || Math.abs(det) < 0.004)
        continue
      if (
        !water &&
        lo > 1.7 &&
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
let count = 0
for (let i = 0; i < sz; i++) {
  if (solid[i]) mask[i] = 3
  if (mask[i] >= 20) count++
  else top[i] = 0
}
const out = Buffer.concat([
  Buffer.from(new Float32Array([x0, z0, x0 + w / scale, z0 + h / scale, scale, w, h, sz]).buffer),
  Buffer.from(mask),
  Buffer.from(top.buffer),
])
const zip = z.gzipSync(out, { level: 9 }).toString('base64')
fs.writeFileSync(
  path.join(dir, 'paths.js'),
  '// © OpenStreetMap contributors · ODbL · see NOTICE.md\nwindow.TourData.paths="' + zip + '";\n',
)
console.log('walkable', count, zip.length)
