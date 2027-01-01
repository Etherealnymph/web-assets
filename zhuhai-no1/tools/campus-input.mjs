/* Read an unmodified Blender campus GLB supplied by the owner of this checkout.
 * No network, Blender installation, executable in the archive or npm packages.
 * Work in the same metre frame as the existing ride, map and walking directory.
 */
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { strict as assert } from 'node:assert'

const A = 0.9999194803045994,
  B = 0.015700194984998642
export const transform = [A, B, 96.63964807345427, -167.53835389658644]

export function matrix(n) {
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1]
  const [l, h, t] = n.scale ?? [1, 1, 1]
  const [a, b, c] = n.translation ?? [0, 0, 0]
  const q = [
    l * (1 - 2 * (y * y + z * z)),
    l * 2 * (x * y + z * w),
    l * 2 * (x * z - y * w),
    h * 2 * (x * y - z * w),
    h * (1 - 2 * (x * x + z * z)),
    h * 2 * (y * z + x * w),
    t * 2 * (x * z + y * w),
    t * 2 * (y * z - x * w),
    t * (1 - 2 * (x * x + y * y)),
    a,
    b,
    c,
  ]
  for (let i = 0; i < 12; i += 3) {
    const u = q[i],
      v = q[i + 2]
    q[i] = A * u - B * v
    q[i + 2] = B * u + A * v
  }
  q[9] += transform[2]
  q[11] += transform[3]
  return q
}

export function apply(q, p, out) {
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i],
      y = p[i + 1],
      z = p[i + 2]
    out[i] = q[0] * x + q[3] * y + q[6] * z + q[9]
    out[i + 1] = q[1] * x + q[4] * y + q[7] * z + q[10]
    out[i + 2] = q[2] * x + q[5] * y + q[8] * z + q[11]
  }
  return out
}
export function readCampus(filename) {
  const src = readFileSync(filename)
  assert(src.toString('ascii', 0, 4) === 'glTF' && src.readUInt32LE(4) === 2, '需要 GLB 2.0 文件')
  assert.equal(src.readUInt32LE(8), src.length, 'GLB 长度不符')
  const end = 20 + src.readUInt32LE(12),
    gltf = JSON.parse(src.toString('utf8', 20, end))
  assert.equal(src.readUInt32LE(end + 4), 0x004e4942)
  const base = src.byteOffset + end + 8
  const { bufferViews, accessors, textures, meshes, nodes, scenes } = gltf
  const img = gltf.images.map((i) => {
    const b = bufferViews[i.bufferView]
    assert(i.mimeType === 'image/png' || i.mimeType === 'image/jpeg' || i.mimeType === 'image/webp')
    return Buffer.from(src.buffer, base + (b.byteOffset ?? 0), b.byteLength)
  })
  const materials = gltf.materials.map((m) => {
    const p = m.pbrMetallicRoughness
    assert(p)
    return {
      name: m.name,
      rgba: p.baseColorFactor ?? [1, 1, 1, 1],
      texture: p.baseColorTexture ? textures[p.baseColorTexture.index].source : -1,
      rough: p.roughnessFactor ?? 1,
      metal: p.metallicFactor ?? 1,
      light: m.emissiveFactor?.map(
        (f) => f * (m.extensions?.KHR_materials_emissive_strength?.emissiveStrength ?? 1),
      ),
      blend: m.alphaMode === 'BLEND' || undefined,
    }
  })
  function typed(i) {
    const a = accessors[i],
      view = bufferViews[a.bufferView],
      L = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type],
      V = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[
        a.componentType
      ]
    assert(
      V && L && !view.byteStride && !a.sparse && !view.buffer,
      '仅支持 Blender 导出的非交错数组',
    )
    return new V(src.buffer, base + (a.byteOffset ?? 0) + (view.byteOffset ?? 0), L * a.count)
  }
  const parts = meshes.map((mesh, id) => ({
    id,
    name: mesh.name,
    nodes: [],
    surfaces: mesh.primitives.map((p) => {
      const { POSITION, NORMAL, TEXCOORD_0 } = p.attributes
      const position = typed(POSITION),
        normal = typed(NORMAL),
        uv = TEXCOORD_0 == null ? null : typed(TEXCOORD_0)
      const index = typed(p.indices)
      assert((p.mode ?? 4) === 4 && normal.length === position.length && index.length % 3 === 0)
      return { position, normal, uv, index, id: p.material, mat: materials[p.material] }
    }),
  }))
  for (const id of scenes[gltf.scene ?? 0].nodes) {
    const n = nodes[id]
    assert(!n.children && !n.matrix && n.mesh != null, '导出时请应用父节点变换')
    parts[n.mesh].nodes.push({ name: n.name, extra: n.extras ?? {}, q: matrix(n) })
  }
  const hash = createHash('sha256').update(src).digest('hex')
  const count = {
    nodes: 0,
    meshes: 0,
    images: img.length,
    materials: materials.length,
    triangles: 0,
    unique: 0,
  }
  for (const p of parts) {
    if (!p.nodes.length) continue
    const tri = p.surfaces.reduce((s, g) => s + g.index.length / 3, 0)
    count.nodes += p.nodes.length
    count.meshes++
    count.triangles += tri * p.nodes.length
    count.unique += tri
  }
  return { parts: parts.filter((p) => p.nodes.length), materials, img, hash, count, transform }
}

export const zip = (bytes) => gzipSync(bytes, { level: 8 }).toString('base64')
export const bytes = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength)
