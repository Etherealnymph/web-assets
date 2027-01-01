/* node tools/pack.mjs /path/to/campus.glb [--out=/path/to/assets]
 * Positions and UVs stay Float32. Preserve vertex splits, handedness,
 * local axes and instances. A single material lookup replaces thousands
 * of WebGL switches. Blocks are JS so the tour also opens over file://.
 */
import { readCampus, zip, bytes } from './campus-input.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'
const source = process.argv[2]
assert(source, '缺少 campus.glb 路径')
const dir = resolve(
  process.argv.find((x) => x.startsWith('--out='))?.slice(6) ??
    fileURLToPath(new URL('../assets/', import.meta.url)),
)
mkdirSync(dir, { recursive: true })
const { hash, count, parts, materials, img, transform } = readCampus(source)
console.log('校园', hash, count)
const write = (name, s) => {
  const t =
    '/* 珠海一中 · ' +
    hash.slice(0, 12) +
    ' · © OpenStreetMap contributors (ODbL) · SOURCES.md */\n' +
    s +
    '\n'
  writeFileSync(resolve(dir, name + '.js'), t)
  console.log(name, (Buffer.byteLength(t) / 1048576).toFixed(2) + ' MiB')
}
const scene = { hash, count, materials, transform, groups: [], blocks: [] }
const buffers = []
let length = 0
function emit() {
  if (length > 0) {
    scene.blocks.push(zip(Buffer.concat(buffers, length)))
    length = 0
    buffers.length = 0
  }
}
// Store like-bytes together. Long shared rows compress particularly well
// on a building where hundreds of edges use the same floor elevation.
function append(a, arity) {
  const v = bytes(a),
    stride = arity * a.BYTES_PER_ELEMENT
  const shuffle = Buffer.allocUnsafe(v.length)
  let k = 0
  for (let j = 0; j < stride; j++) for (let i = j; i < v.length; i += stride) shuffle[k++] = v[i]
  buffers.push(shuffle)
  length += v.length
}
function add(p, surfaces, blend) {
  let v = 0,
    t = 0,
    h = 0
  const spans = []
  for (const s of surfaces) {
    const size = s.position.length / 3
    v += size
    t += s.index.length
    const texture = !!s.uv && s.mat.texture >= 0
    if (texture) h += size
    spans.push([s.id, size, +texture])
  }
  if (!v) return
  if (length > 3600000) emit()
  const pos = new Float32Array(v * 3),
    norm = new Int16Array(v * 3),
    uv = new Float32Array(h * 2),
    Index = v < 65536 ? Uint16Array : Uint32Array
  const lists = [[], [], [], []]
  let a = 0,
    b = 0
  for (const s of surfaces) {
    pos.set(s.position, 3 * a)
    for (let j = 0; j < s.normal.length; j++)
      norm[3 * a + j] = Math.round(Math.max(-1, Math.min(1, s.normal[j])) * 32767)
    if (s.uv && s.mat.texture >= 0) {
      uv.set(s.uv, b)
      b += s.uv.length
    }
    const ix = s.index
    // Nested detail ranges. Every face, including lettering, is present
    // at walking distance. At a distance keep large faces and silhouettes.
    for (let j = 0; j < ix.length; j += 3) {
      const i = (ix[j] + a) * 3,
        u = (ix[j + 1] + a) * 3,
        w = (ix[j + 2] + a) * 3
      const x = pos[u] - pos[i],
        y = pos[u + 1] - pos[i + 1],
        z = pos[u + 2] - pos[i + 2],
        X = pos[w] - pos[i],
        Y = pos[w + 1] - pos[i + 1],
        Z = pos[w + 2] - pos[i + 2]
      const area = (y * Z - z * Y) ** 2 + (z * X - x * Z) ** 2 + (x * Y - y * X) ** 2
      const level = area > 0.014 ? 0 : area > 0.00025 ? 1 : area > 0.000002 ? 2 : 3
      lists[level].push(ix[j] + a, ix[j + 1] + a, ix[j + 2] + a)
    }
    a += s.position.length / 3
  }
  const indices = new Index(t)
  let k = 0,
    prior = 0
  const lod = []
  for (const arr of lists) {
    for (const j of arr) {
      indices[k++] = j - prior
      prior = j
    }
    lod.push(k)
  }
  const nodes = p.nodes.map((n) => n.q.map((f) => +f.toPrecision(9)))
  const extra = p.nodes[0].extra
  const group = {
    id: p.id,
    name: p.name,
    category: extra.layer,
    osm: extra.osm,
    blend: blend || undefined,
    v,
    h,
    lod,
    spans,
    nodes,
    block: scene.blocks.length,
    offset: length,
  }
  scene.groups.push(group)
  append(pos, 3)
  append(norm, 3)
  append(uv, 2)
  append(indices, 1)
}
for (const p of parts) {
  for (const blend of [false, true])
    add(
      p,
      p.surfaces.filter((s) => !!s.mat.blend === blend),
      blend,
    )
}
emit()
assert.equal(
  scene.groups.reduce((s, g) => s + (g.lod[3] * g.nodes.length) / 3, 0),
  count.triangles,
)
write('campus', 'window.ZhScene=' + JSON.stringify(scene))
write('finishes', 'window.ZhImages=' + JSON.stringify(img.map((b) => b.toString('base64'))))
if (!process.argv.includes('--visual-only')) {
  const { bake } = await import('./ground.mjs')
  const { connect, landingMask } = await import('./links.mjs')
  const data = bake(parts, hash)
  data.links = connect(data)
  data.headroom = await landingMask(data, parts)
  write('walking', 'window.ZhWalking=' + JSON.stringify(data))
}
