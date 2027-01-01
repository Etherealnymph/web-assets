/* Flood neighbouring cells with exactly the same rules as the client.
 * Regions are deterministic and are regenerated on demand by the viewer.
 */
import { gunzipSync } from 'node:zlib'
import { bytes, zip } from './campus-input.mjs'
globalThis.window = globalThis
globalThis.ZhCampus = {}
await import('../footing.js')
await import('../network.js')
const { Footing, WalkNetwork, cm, REGIONS } = ZhCampus
function unzip(s, C) {
  const q = gunzipSync(Buffer.from(s, 'base64'))
  return new C(q.buffer, q.byteOffset, q.length / C.BYTES_PER_ELEMENT)
}
function read(meta) {
  return new Footing(meta, unzip(meta.catalogue, Uint32Array), unzip(meta.cells, Uint16Array))
}
export function connect(meta) {
  const f = read(meta)
  const net = new WalkNetwork(f),
    s = f.size
  const data = []
  function splice(id, step) {
    const a = net.resolve(id + step)
    if (!a) return
    const b = net.resolve(id)
    const x0 = (id % f.cols) * s,
      z0 = Math.floor(id / f.cols) * s
    const tracks = []
    const isX = step === 1
    for (let k = 0; k < s; k++) {
      const j = isX ? s * k : k
      for (let i = j + (isX ? s - 1 : f.area - s); i < b.grid.length; i += f.area) {
        if (!b.region[i]) continue
        const y = cm(b.grid[i])
        for (let t = j; t < a.grid.length; t += f.area) {
          if (!a.region[t]) continue
          const h = cm(a.grid[t])
          if (Math.abs(y - h) > 36) continue
          const from = id * REGIONS + b.region[i],
            to = (id + step) * REGIONS + a.region[t]
          let run = tracks.find((p) => p.from === from && p.to === to && p.k === k - 1)
          if (!run) {
            run = { from, to, points: [] }
            tracks.push(run)
          }
          run.k = k
          run.points.push([x0 + (i % s), z0 + Math.floor((i % f.area) / s), y, h])
        }
      }
    }
    for (const { from, to, points } of tracks) {
      const [x, z, y, h] = points[Math.floor(points.length / 2)]
      data.push(from, to, x + (z << 16), 64 + y + ((64 + h) << 16))
    }
  }
  for (let j = 0; j < f.data.length; j++) {
    if (!f.data[j]) continue
    if (j % f.cols < f.cols - 1) splice(j, 1)
    splice(j, f.cols)
    const old = f.data[j - f.cols - 2]
    if (old) {
      old.grid = null
      old.region = null
    }
  }
  console.log('区域通道', data.length / 4)
  return zip(bytes(Uint32Array.from(data)))
}

// Keep walkable surfaces under trees. Exclude locations that would put the
// camera inside a leaf, fence, railing or retaining wall when leaving a ride.
// Each bit describes one 40 cm map cell, never a forced spawn coordinate.
export async function landingMask(meta, parts) {
  const { apply } = await import('./campus-input.mjs')
  const { default: T } = await import('../../campus-ride/three.min.js')
  const mesh = read(meta),
    width = mesh.w / 4,
    height = mesh.d / 4,
    scale = mesh.res / 4
  const values = new Uint8Array(width * height),
    y = new Int16Array(values.length)
  mesh.outdoor(y, values)
  const blocked = new Uint8Array(Math.ceil(values.length / 8))
  const tri = new T.Triangle(),
    temp = new T.Vector3(),
    centre = new T.Vector3()
  const a = tri.a,
    b = tri.b,
    c = tri.c
  const radius = 0.38 + Math.SQRT1_2 / scale
  let n = 0
  for (const part of parts)
    for (const node of part.nodes)
      for (const surf of part.surfaces) {
        if (surf.mat.blend) continue
        const p = apply(node.q, surf.position, new Float32Array(surf.position.length))
        const ix = surf.index
        for (let j = 0; j < ix.length; j += 3) {
          a.fromArray(p, ix[j] * 3)
          b.fromArray(p, ix[j + 1] * 3)
          c.fromArray(p, ix[j + 2] * 3)
          const lo = Math.min(a.y, b.y, c.y) - radius,
            hi = Math.max(a.y, b.y, c.y) + radius
          if (lo > 8.54 || hi < 1.54) continue
          const l = Math.max(0, Math.floor((Math.min(a.x, b.x, c.x) - radius - mesh.x0) * scale))
          const r = Math.min(
            width - 1,
            Math.floor((Math.max(a.x, b.x, c.x) + radius - mesh.x0) * scale),
          )
          const u = Math.max(0, Math.floor((Math.min(a.z, b.z, c.z) - radius - mesh.z0) * scale))
          const d = Math.min(
            height - 1,
            Math.floor((Math.max(a.z, b.z, c.z) + radius - mesh.z0) * scale),
          )
          for (let k = u; k <= d; k++)
            for (let h = l; h <= r; h++) {
              const i = k * width + h,
                bit = 1 << (i & 7)
              if (values[i] < 22 || blocked[i >> 3] & bit) continue
              const eye = y[i] * 0.01 + 1.65
              if (eye < lo || eye > hi) continue
              centre.set(mesh.x0 + (h + 0.5) / scale, eye, mesh.z0 + (k + 0.5) / scale)
              if (tri.closestPointToPoint(centre, temp).distanceToSquared(centre) > radius * radius)
                continue
              blocked[i >> 3] |= bit
              n++
            }
        }
      }
  console.log('避开遮挡的地图格', n)
  return zip(bytes(blocked))
}
