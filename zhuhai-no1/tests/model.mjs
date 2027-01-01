/* Compare parsed source data with the browser decoder. This accepts
 * different triangle ordering at each LOD but checks winding, material,
 * multiplicity, UVs used by the shader, texture bytes and instance placement.
 * node tests/model.mjs path/to/campus.glb [directory-of-packed-assets]
 */
import { strict as assert } from 'node:assert'
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { readCampus } from '../tools/campus-input.mjs'

const input = process.argv[2]
assert(input, '请提供原始校园 GLB 文件')
const dir = process.argv[3] || fileURLToPath(new URL('../assets', import.meta.url))
function read(name) {
  const src = readFileSync(resolve(dir, name + '.js'), 'utf8')
  return JSON.parse(src.slice(src.indexOf('=', src.indexOf('window.')) + 1))
}
globalThis.window = globalThis
globalThis.Campus = {}
globalThis.ZhCampus = {}
await import('../scene.js')
const source = readCampus(input)
const mesh = read('campus'),
  images = read('finishes')
assert.equal(mesh.hash, source.hash, 'GLB 摘要')
assert.equal(read('walking').hash, source.hash, '通行数据版本')
assert.deepEqual(mesh.count, source.count)
assert.deepEqual(mesh.materials, JSON.parse(JSON.stringify(source.materials)))
assert.equal(images.length, source.img.length)
for (let i = 0; i < images.length; i++)
  assert(Buffer.from(images[i], 'base64').equals(source.img[i]), '原始贴图 ' + i)

let total = 0,
  vertices = 0,
  primitives = 0,
  instances = 0,
  maximum = 0,
  normalError = 0
let block = -1,
  raw = null
const groups = new Map(source.parts.map((p) => [p.id, p]))
const matched = new Set()
for (const g of mesh.groups) {
  const p = groups.get(g.id)
  assert(p && p.name === g.name, '网格名称 ' + g.id)
  const key = g.id + '/' + !!g.blend
  assert(!matched.has(key), '重复渲染组 ' + key)
  matched.add(key)
  assert.equal(p.nodes.length, g.nodes.length, p.name)
  if (!g.blend || !p.surfaces.some((s) => !s.mat.blend)) instances += p.nodes.length
  for (let i = 0; i < p.nodes.length; i++) {
    const actual = g.nodes[i],
      expected = p.nodes[i].q
    assert.equal(actual.length, expected.length)
    for (let j = 0; j < expected.length; j++) {
      const error = Math.abs(expected[j] - actual[j])
      maximum = Math.max(maximum, error)
      assert(error < 1e-6, '实例变换偏差 ' + p.nodes[i].name)
    }
  }
  if (block !== g.block) {
    block = g.block
    raw = gunzipSync(Buffer.from(mesh.blocks[block], 'base64'))
  }
  const { pos, norm, paint, uv, ix } = ZhCampus.decodeSurface(raw, g)
  const size = ix.length / 3
  // Form a linked list of triangle ids for each first vertex. Matching
  // and removing one entry for each face detects duplicates and omissions.
  const head = new Int32Array(g.v).fill(-1),
    next = new Int32Array(size)
  for (let j = 0; j < size; j++) {
    const a = ix[3 * j]
    assert(a < g.v)
    next[j] = head[a]
    head[a] = j
  }
  let base = 0,
    consumed = 0
  for (const s of p.surfaces) {
    if (!!s.mat.blend !== !!g.blend) continue
    const n = s.position.length / 3
    primitives++
    vertices += n
    for (let j = 0; j < n; j++) {
      assert.equal(paint[base + j], s.id)
      for (let d = 0; d < 3; d++) {
        const a = (base + j) * 3 + d,
          b = j * 3 + d
        if (pos[a] !== s.position[b]) assert.fail('顶点坐标不一致 ' + g.name + ' ' + j)
        normalError = Math.max(normalError, Math.abs(norm[a] / 32767 - s.normal[b]))
      }
      if (s.uv && s.mat.texture >= 0) {
        assert.equal(uv[2 * (base + j)], s.uv[2 * j])
        assert.equal(uv[2 * (base + j) + 1], s.uv[2 * j + 1])
      }
    }
    for (let j = 0; j < s.index.length; j += 3) {
      const a = base + s.index[j],
        b = base + s.index[j + 1],
        c = base + s.index[j + 2]
      let k = head[a],
        last = -1
      while (k !== -1 && (ix[3 * k + 1] !== b || ix[3 * k + 2] !== c)) {
        last = k
        k = next[k]
      }
      if (k === -1) assert.fail('三角面缺失或绕序不一致 ' + g.name + ' ' + s.mat.name + ' ' + j / 3)
      if (last < 0) head[a] = next[k]
      else next[last] = next[k]
      consumed++
    }
    base += n
  }
  assert.equal(base, g.v)
  assert.equal(consumed, size)
  assert.deepEqual(
    [...g.lod].sort((a, b) => a - b),
    g.lod,
  )
  total += size * g.nodes.length
}
assert.equal(instances, source.count.nodes)
assert.equal(total, source.count.triangles)
assert.equal(
  primitives,
  source.parts.reduce((n, p) => n + p.surfaces.length, 0),
)
assert(normalError < 0.00002)
console.log(
  JSON.stringify(
    {
      sha256: mesh.hash,
      ...mesh.count,
      primitives,
      vertices,
      groups: mesh.groups.length,
      maxTransformDelta: maximum,
      maxNormalDelta: normalError,
    },
    null,
    2,
  ),
)
