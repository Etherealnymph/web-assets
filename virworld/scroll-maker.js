// Shared modelling tools. Groups are baked into indexed, coloured geometry by
// locality so the entire river does not become a single batch in the frustum.
import * as T from './vendor/three.module.js'
import { patina } from './scroll-finish.js'
import { exposed } from './scroll-climate.js'
const V = T.Vector3
export const TAU = Math.PI * 2
export function randomSource(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
const square = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 10, 8),
  barrel = new T.CylinderGeometry(1, 1, 1, 9),
  slim = new T.CylinderGeometry(0.64, 1, 1, 6),
  roughRock = new T.DodecahedronGeometry(1, 0),
  disc = new T.CylinderGeometry(1, 1, 1, 18)
export const pieces = { square, ball, barrel, slim, roughRock, disc }
export function geo(points, faces, colors, uv) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  if (faces) g.setIndex(faces)
  if (colors) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  g.computeBoundingSphere()
  return g
}
export function meshGrid(nx, nz, sample, reverse = false) {
  const p = [],
    ix = [],
    uv = [],
    colors = []
  for (let i = 0; i <= nz; i++)
    for (let j = 0; j <= nx; j++) {
      const [x, y, z, c] = sample(j / nx, i / nz, j, i)
      p.push(x, y, z)
      uv.push(j / nx, i / nz)
      if (c) colors.push(c.r, c.g, c.b)
      if (i < nz && j < nx) {
        const a = i * (nx + 1) + j,
          b = a + nx + 1
        if (reverse) ix.push(a, a + 1, b, a + 1, b + 1, b)
        else ix.push(a, b, a + 1, b, b + 1, a + 1)
      }
    }
  return geo(p, ix, colors.length ? colors : null, uv)
}
const yAxis = new V(0, 1, 0)
export class Atelier {
  constructor(scene, sky, solids = [], side = 48) {
    this.scene = scene
    this.sky = sky
    this.solids = solids
    this.side = side
    this.batches = new Map()
    this.lamps = []
    this.frame = new T.Matrix4()
    this.roofs = []
    this.animate = []
    this.mat = patina(
      exposed(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), sky.air, 0.84),
      sky,
    )
    this.tint = new T.Color()
    this.scale = new V()
    this.v = new V()
    this.q = new T.Quaternion()
    this.M = new T.Matrix4()
    this.N = new T.Matrix3()
    this.rot = new T.Euler()
    this.lanternMat = new T.MeshStandardMaterial({
      color: '#ffc583',
      emissive: '#ff9b37',
      emissiveIntensity: 0.08,
      vertexColors: true,
    })
    this.lamps.push(this.lanternMat)
  }
  under(x, y, z, angle, fn, scale = 1) {
    const f = this.frame
    this.frame = f.clone().multiply(
      new T.Matrix4()
        .makeRotationY(angle)
        .scale(new V(scale, scale, scale))
        .setPosition(x, y, z),
    )
    fn()
    this.frame = f
  }
  world(x, y, z) {
    return new V(x, y, z).applyMatrix4(this.frame)
  }
  block(x, y, z, w, h, d, angle = 0, type = 'wall') {
    const p = this.world(x, y, z),
      m = this.frame.elements
    const s = Math.abs(m[0] * Math.sin(angle) + m[8] * Math.cos(angle))
    const c = Math.abs(m[0] * Math.cos(angle) - m[8] * Math.sin(angle))
    const obj = {
      x: p.x,
      z: p.z,
      w: w * c + d * s,
      d: d * c + w * s,
      h: p.y + (h * m[5]) / 2,
      type,
    }
    if (type === 'roof') this.roofs.push(obj)
    else this.solids.push(obj)
    return obj
  }
  stamp(g, color, x, y, z, w = 1, h = 1, d = 1, angle = 0, pitch = 0, roll = 0, mat = this.mat) {
    if (!w || !h || !d) return
    const M = this.M,
      N = this.N,
      v = this.v
    const q = angle?.isQuaternion
      ? angle
      : this.q.setFromEuler(this.rot.set(pitch, angle, roll, 'YXZ'))
    M.compose(v.set(x, y, z), q, this.scale.set(w, h, d))
    M.premultiply(this.frame)
    N.getNormalMatrix(M)
    const key =
      mat.id +
      ':' +
      Math.floor((M.elements[12] + this.side * 0.5) / this.side) +
      ':' +
      Math.floor((M.elements[14] + this.side * 0.5) / this.side)
    if (!this.batches.has(key))
      this.batches.set(key, { mat, vertices: [], normals: [], colors: [], faces: [] })
    const { vertices, normals, colors, faces } = this.batches.get(key)
    const col = this.tint.set(color),
      { position, normal, color: shade } = g.attributes
    const i = vertices.length / 3
    for (let j = 0; j < position.count; j++) {
      v.fromBufferAttribute(position, j).applyMatrix4(M)
      vertices.push(v.x, v.y, v.z)
      v.fromBufferAttribute(normal, j).applyMatrix3(N).normalize()
      normals.push(v.x, v.y, v.z)
      if (shade) colors.push(col.r * shade.getX(j), col.g * shade.getY(j), col.b * shade.getZ(j))
      else colors.push(col.r, col.g, col.b)
    }
    if (g.index) {
      const a = g.index.array
      for (let j = 0; j < a.length; j++) faces.push(i + a[j])
    } else for (let j = 0; j < position.count; j++) faces.push(i + j)
  }
  box(...args) {
    this.stamp(square, ...args)
  }
  oval(...args) {
    this.stamp(ball, ...args)
  }
  cylinder(...args) {
    this.stamp(disc, ...args)
  }
  beam(color, a, b, r, shape = barrel, depth = r) {
    const u = new V(...a),
      v = new V(...b)
    const len = u.distanceTo(v)
    if (len < 0.00001) return
    u.lerp(v, 0.5)
    this.q.setFromUnitVectors(yAxis, v.sub(u).normalize())
    this.stamp(shape, color, u.x, u.y, u.z, r, len, depth, this.q)
  }
  rope(color, points, radius, n = 16, segments = 5) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new V(...p)))
    const g = new T.TubeGeometry(curve, n, radius, segments, false)
    this.stamp(g, color, 0, 0, 0)
  }
  sign(title, x, y, z, w, h, rot = 0, background = '#362b20', ink = '#f2cd8e') {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = Math.max(80, Math.floor((512 * h) / w))
    const ctx = c.getContext('2d')
    ctx.fillStyle = background
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.strokeStyle = ink
    ctx.lineWidth = 3
    ctx.strokeRect(8, 8, c.width - 16, c.height - 16)
    ctx.fillStyle = ink
    ctx.font =
      'bold ' + Math.min(c.height * 0.73, 436 / title.length) + 'px STKaiti,KaiTi,SimSun,serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(title, 256, c.height * 0.525, 460)
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const placard = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshLambertMaterial({ map, emissive: '#170d06' }),
    )
    placard.applyMatrix4(
      this.frame.clone().multiply(new T.Matrix4().makeRotationY(rot).setPosition(x, y, z)),
    )
    placard.name = '题字 · ' + title.replace(/\s/g, '')
    this.scene.add(placard)
  }
  done() {
    for (const { vertices, normals, colors, faces, mat } of this.batches.values()) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      g.setIndex(faces)
      g.computeBoundingSphere()
      const m = new T.Mesh(g, mat)
      m.castShadow = m.receiveShadow = true
      this.scene.add(m)
    }
    this.batches.clear()
  }
}
// Colour and orient repeated natural forms without expanding identical triangles.
export function instance(scene, geometry, material, items, shadow = true) {
  if (!items.length) return
  const mesh = new T.InstancedMesh(geometry, material, items.length)
  const transform = new T.Object3D(),
    color = new T.Color()
  for (const [i, row] of items.entries()) {
    const [x, y, z, w, h, d, yaw = 0, pitch = 0, roll = 0, c = 0xffffff] = row
    transform.position.set(x, y, z)
    transform.rotation.set(pitch, yaw, roll, 'YXZ')
    transform.scale.set(w, h, d)
    transform.updateMatrix()
    mesh.setMatrixAt(i, transform.matrix)
    mesh.setColorAt(i, color.set(c))
  }
  mesh.computeBoundingSphere()
  mesh.castShadow = shadow
  mesh.receiveShadow = true
  scene.add(mesh)
  return mesh
}
