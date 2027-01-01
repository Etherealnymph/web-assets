/* Site supports on surveyed surfaces below the ride. A pedestrian grid
 * alone can't tell us about tree crowns or parapets. Test the whole shaft,
 * including its radius, against the same triangles the rider sees.
 * node tools/supports.mjs campus.glb [ride.js] [supports.js]
 */
import { readCampus, apply } from './campus-input.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import T from '../../campus-ride/three.min.js'
globalThis.window = globalThis
globalThis.THREE = T
await import('../../campus-ride/geometry.js')
await import('../outline.js')
const { parts, hash } = readCampus(process.argv[2])
const src = readFileSync(process.argv[3] || new URL('../assets/ride.js', import.meta.url), 'utf8')
const raw = gunzipSync(Buffer.from(src.split('"')[1], 'base64'))
const path = new Campus.Path(new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4))
const slots = []
const bins = new Map()
const gates = ZhCampus.places.filter((p) => p[2] === 'gate')
const key = (x, z) => Math.floor(x / 3) + 1024 * Math.floor(z / 3)
const step = 0.94
for (let n = 0; n * step < path.length; n++) {
  const d = n * step, j = path.rail(d).at(0, -0.58)
  const { x, z, y } = j
  if (gates.some((t) => (t[4] - x) ** 2 + (t[5] - z) ** 2 < 16)) continue
  if (path.frames.some(({track: f}) => f.y < y - 2.65 && (f.x - x) ** 2 + (f.z - z) ** 2 < 7)) continue
  const radius = Math.min(0.54, 0.16 + 0.013 * Math.max(0, y)) * 1.75 + 0.21
  const p = { x, z, y, n, d, r2: radius ** 2, top: -Infinity, high: -Infinity }
  slots.push(p)
  const k = key(x,z)
  if (!bins.has(k)) bins.set(k, [])
  bins.get(k).push(p)
}
function distance2(p, a, b) {
  const u = b.x - a.x, v = b.z - a.z
  const t = Campus.clamp(((p.x - a.x) * u + (p.z - a.z) * v) / (u * u + v * v || 1), 0, 1)
  return (p.x - a.x - t * u) ** 2 + (p.z - a.z - t * v) ** 2
}
const a = new T.Vector3(), b = a.clone(), c = a.clone()
function test(p, low, high, det, name) {
  if (low > p.y + 0.32 || high < p.top) return
  if (Math.abs(det) > 1e-8) {
    const u = ((p.x - a.x) * (c.z - a.z) - (p.z - a.z) * (c.x - a.x)) / det
    const v = ((b.x - a.x) * (p.z - a.z) - (b.z - a.z) * (p.x - a.x)) / det
    if (u >= 0 && v >= 0 && u + v <= 1) {
      const y = a.y + (b.y - a.y) * u + (c.y - a.y) * v
      if (y > p.top) {
        p.top = y
        p.name = name
        p.flat = high - low < 0.055
      }
      p.high = Math.max(p.high, high)
      return
    }
  }
  if (distance2(p, a, b) < p.r2 || distance2(p, b, c) < p.r2 || distance2(p, c, a) < p.r2)
    p.high = Math.max(p.high, high)
}
for (const group of parts)
  for (const node of group.nodes)
    for (const part of group.surfaces) {
      const v = apply(node.q, part.position, new Float32Array(part.position.length))
      const ix = part.index
      for (let i = 0; i < ix.length; i += 3) {
        a.fromArray(v, 3 * ix[i])
        b.fromArray(v, 3 * ix[i + 1])
        c.fromArray(v, 3 * ix[i + 2])
        const high = Math.max(a.y,b.y,c.y), low = Math.min(a.y,b.y,c.y)
        if (high < -0.1) continue
        const x = Math.floor((Math.min(a.x,b.x,c.x)-1.2)/3)
        const z = Math.floor((Math.min(a.z,b.z,c.z)-1.2)/3)
        const X = Math.floor((Math.max(a.x,b.x,c.x)+1.2)/3)
        const Z = Math.floor((Math.max(a.z,b.z,c.z)+1.2)/3)
        const det = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)
        for (let j = z; j <= Z; j++)
          for (let k = x; k <= X; k++) {
            const bin = bins.get(k + j * 1024)
            if (bin) for (const p of bin) test(p, low, high, det, part.mat.name)
          }
      }
    }

const available = slots.filter((p) => p.flat && p.top >= -0.08 && p.high <= p.top + 0.21 &&
  p.top < p.y - 0.32 && !/Leaf|Hedge|Flower|Foliage|Bark|Window|Water|Pond|Tree|Rail|Lake|Pool|Glass/.test(p.name))
// Minimise changes in span without forcing a post through a tree just to
// meet the nominal spacing. The same optimisation spans the loop seam.
const first = available[0]
const end = { ...first, d: first.d + path.length }
first.cost = 0
available.push(end)
for (let i = 1; i < available.length; i++) {
  const p = available[i]
  p.cost = Infinity
  const spacing = Campus.clamp(8 + (p.y - p.top) * 1.2, 10, 32)
  for (let j = i - 1; j >= 0; j--) {
    const q = available[j], d = p.d - q.d
    if (d < 6) continue
    if (d > 50 && p.prev) break
    const c = q.cost + ((d - spacing) / spacing) ** 2 * 13 + 1 + (p.top > 8 ? 2 : 0)
    if (c < p.cost) {
      p.cost = c
      p.prev = q
    }
  }
}
const anchors = {}, spans = []
const types = {}
for (let p = end; p.prev; p = p.prev) {
  const q = p.prev
  anchors[q.n] = +q.top.toFixed(3)
  spans.push([Math.round(q.d), +(p.d - q.d).toFixed(2)])
  types[q.name] = (types[q.name] || 0) + 1
}
console.log({ candidates: available.length-1, posts: spans.length, types,
  spans: spans.sort((a,b)=>b[1]-a[1]).slice(0,7) })
if (!Number.isFinite(end.cost)) throw Error('No valid supports')
const data = {hash, length:path.length, step, anchors}
writeFileSync(process.argv[4] || new URL('../assets/supports.js', import.meta.url),
  '// Mounted track supports, indexed by track segment in travel order.\nwindow.TourData.supports='+JSON.stringify(data)+';\n')
