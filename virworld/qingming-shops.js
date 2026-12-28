// Invented interior furnishings for the two walk-in shops. The timber fronts
// are batched in shop space; one small atlas holds all of the drawer lettering.
import * as T from './vendor/three.module.js'
import { geo, pieces, randomSource } from './scroll-maker.js'

const dark = '#46291b',
  wood = '#74432b',
  light = '#ab7045',
  brass = '#cc9c51',
  cord = '#dbbe7e'

function labelledFaces(a, cols, rows, width, height, name) {
  const canvas = document.createElement('canvas')
  canvas.width = width * cols
  canvas.height = height * rows
  const ctx = canvas.getContext('2d'),
    vertices = [],
    uvs = [],
    triangles = []
  function face(i, x, y, z, w, h, paint) {
    const col = i % cols,
      row = Math.floor(i / cols),
      n = vertices.length / 3
    ctx.save()
    ctx.translate(col * width, row * height)
    ctx.beginPath()
    ctx.rect(0, 0, width, height)
    ctx.clip()
    paint(ctx)
    ctx.restore()
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      vertices.push(x + (u - 0.5) * w, y + (v - 0.5) * h, z)
      uvs.push(
        (col * width + 2 + u * (width - 4)) / canvas.width,
        1 - (row * height + 2 + (1 - v) * (height - 4)) / canvas.height,
      )
    }
    triangles.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  function finish() {
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const panel = new T.Mesh(
      geo(vertices, triangles, null, uvs),
      new T.MeshLambertMaterial({ map, emissive: '#160b04' }),
    )
    panel.applyMatrix4(a.frame)
    panel.name = name
    a.scene.add(panel)
  }
  return { face, finish }
}

const herbs = [
  '白芍',
  '桂枝',
  '陳皮',
  '茯苓',
  '甘草',
  '當歸',
  '薄荷',
  '厚朴',
  '白朮',
  '人參',
  '木香',
  '菊花',
  '半夏',
  '紫蘇',
  '黃連',
  '山藥',
  '葛根',
  '桔梗',
  '杏仁',
  '黃芩',
  '川芎',
  '枸杞',
  '白芷',
  '細辛',
  '生薑',
  '麥冬',
  '丁香',
  '山楂',
]
function drawerFace(ctx, text, random) {
  const wood = ctx.createLinearGradient(0, 0, 0, 96)
  wood.addColorStop(0, '#63341d')
  wood.addColorStop(0.14, '#aa6134')
  wood.addColorStop(0.64, '#95522d')
  wood.addColorStop(1, '#6d3723')
  ctx.fillStyle = wood
  ctx.fillRect(0, 0, 288, 96)
  for (let n = 0; n < 53; n++) {
    const y = random() * 96
    ctx.strokeStyle = n % 4 ? '#4a1f133a' : '#ffde9933'
    ctx.lineWidth = 0.55 + random() * 0.87
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(82, y + random() * 11 - 6, 159, y - random() * 10 + 4, 288, y + random() * 5)
    ctx.stroke()
  }
  ctx.lineWidth = 2
  ctx.strokeStyle = '#49291c'
  ctx.strokeRect(7, 7, 274, 82)
  ctx.strokeStyle = '#dda867'
  ctx.strokeRect(10, 10, 268, 76)
  ctx.translate(95, 48)
  ctx.rotate((random() - 0.5) * 0.035)
  ctx.fillStyle = '#4b291d'
  ctx.fillRect(-64, -32, 130, 68)
  ctx.fillStyle = '#eed397'
  ctx.fillRect(-64, -33, 128, 66)
  ctx.strokeStyle = '#ad6334'
  ctx.lineWidth = 1.3
  ctx.strokeRect(-60, -29, 120, 58)
  ctx.fillStyle = '#291c13'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 46px STKaiti,KaiTi,SimSun,serif'
  ctx.fillText(text, -4, 2, 96)
  ctx.fillStyle = '#ae3921'
  ctx.fillRect(45, 9, 10, 12)
  ctx.fillStyle = '#ffdb9d'
  ctx.fillRect(49, 10, 2, 10)
  ctx.fillRect(46, 14, 8, 2)
}
export function apothecary(a) {
  const labels = labelledFaces(a, 7, 4, 288, 96, '趙太丞家 · 二十八格藥籤')
  const ring = new T.TorusGeometry(0.054, 0.008, 5, 15)
  const random = randomSource(993)
  a.box(dark, 0, 1.34, -0.791, 8.11, 2.14, 0.54)
  a.box(wood, 0, 0.51, -0.505, 8, 0.456, 0.13)
  for (const y of [0.33, 0.766, 2.41]) a.box(light, 0, y, -0.704, 8.27, 0.083, 0.68)
  a.box(dark, 0, 2.49, -0.735, 8.46, 0.102, 0.79)
  for (let col = -3; col <= 3; col++) {
    const x = 1.14 * col
    a.box(dark, x, 0.54, -0.43, 0.984, 0.295, 0.03)
    a.box(wood, x, 0.54, -0.406, 0.932, 0.242, 0.02)
    for (let row = 0; row < 4; row++) {
      const i = row * 7 + col + 3,
        y = 0.984 + row * 0.4
      a.box(wood, x, y, -0.565, 1.092, 0.355, 0.186)
      labels.face(i, x, y, -0.467, 1.088, 0.352, (ctx) => drawerFace(ctx, herbs[i], random))
      const knob = x + 0.296
      a.stamp(
        pieces.barrel,
        '#673d21',
        knob,
        y + 0.017,
        -0.458,
        0.079,
        0.019,
        0.079,
        0,
        Math.PI / 2,
      )
      a.stamp(pieces.disc, brass, knob, y + 0.017, -0.441, 0.062, 0.023, 0.062, 0, Math.PI / 2)
      a.stamp(
        pieces.barrel,
        '#6f411d',
        knob,
        y + 0.017,
        -0.421,
        0.023,
        0.046,
        0.023,
        0,
        Math.PI / 2,
      )
      a.stamp(ring, brass, knob, y - 0.032, -0.405)
    }
  }
  for (let k = -3.5; k <= 3.5; k++) a.box(light, 1.14 * k, 1.571, -0.508, 0.039, 1.61, 0.107)
  for (let j = 0; j < 3; j++) a.box(wood, 0, 1.185 + j * 0.4, -0.502, 8.06, 0.037, 0.088)
  labels.finish()
  ring.dispose()
}

function lathe(profile) {
  return new T.LatheGeometry(
    profile.map(([x, y]) => new T.Vector2(x, y)),
    14,
  )
}
export function wineRack(a, w, d) {
  const span = w * 0.718,
    back = -d * 0.255
  a.box(dark, 0, 1.58, back, span, 2.64, 0.093)
  for (let i = -9; i <= 9; i++)
    a.box(
      i % 2 ? '#653e2c' : '#73452c',
      (i * span) / 19,
      1.615,
      back + 0.061,
      span / 19 - 0.011,
      2.68,
      0.062,
    )
  for (let i = -2; i <= 2; i++) {
    const u = (i * span) / 4
    for (const f of [0.092, 0.716]) a.box(dark, u, 1.62, back + f, 0.091, 2.72, 0.089)
    a.box(wood, u, 1.615, back + 0.38, 0.069, 2.65, 0.68)
  }
  const colors = ['#869183', '#623828', '#454640', '#a66c38', '#bdac83', '#693a28']
  const jar = lathe([
    [0, 0],
    [0.123, 0],
    [0.135, 0.024],
    [0.147, 0.098],
    [0.177, 0.254],
    [0.176, 0.315],
    [0.157, 0.358],
    [0.091, 0.392],
    [0.09, 0.418],
    [0.104, 0.424],
    [0.104, 0.438],
    [0.072, 0.44],
    [0, 0.44],
  ])
  const wrap = lathe([
    [0, 0.01],
    [0.091, 0.01],
    [0.124, -0.028],
    [0.105, 0.016],
    [0.08, 0.038],
    [0, 0.038],
  ])
  const tie = new T.TorusGeometry(0.103, 0.007, 4, 14)
  const rng = randomSource(21428)
  for (let n = 0; n < 4; n++) {
    const y = 0.45 + n * 0.78
    a.box(wood, 0, y, back + 0.386, span + 0.26, 0.086, 0.766)
    a.box(light, 0, y + 0.028, back + 0.776, span + 0.253, 0.043, 0.039)
    a.box(dark, 0, y - 0.038, back + 0.736, span + 0.24, 0.051, 0.079)
    if (n === 3) break
    for (let k = 0; k < 12; k++) {
      const x = ((k - 5.5) * span) / 12,
        f = back + 0.443 + (rng() - 0.5) * 0.11
      const h = 0.81 + rng() * 0.418,
        r = 0.92 + rng() * 0.35,
        color = colors[(n * 5 + k * 7) % colors.length]
      a.under(x, y + 0.046, f, 0, () => {
        a.stamp(jar, color, 0, 0, 0, r, h, r)
        a.stamp(wrap, (n + k) % 4 ? '#9b3721' : '#cc9953', 0, 0.439 * h, 0, r, 1, r)
        a.stamp(tie, cord, 0, 0.417 * h, 0, r, 1, r, 0, Math.PI / 2)
        a.stamp(pieces.slim, cord, 0.025, 0.387 * h, 0.106 * r, 0.009, 0.083, 0.009, 0, -0.21, 0.48)
        a.stamp(
          pieces.slim,
          cord,
          -0.015,
          0.39 * h,
          0.106 * r,
          0.008,
          0.067,
          0.008,
          0,
          -0.28,
          -0.31,
        )
        a.stamp(pieces.disc, '#39251b', 0, 0.003, 0, r * 0.145, 0.009, r * 0.145)
        if ((k + n) % 3) {
          a.box('#9e3722', 0, 0.242 * h, 0.177 * r, 0.145, 0.145, 0.007, 0, 0, Math.PI * 0.25)
          a.box('#dfb86d', 0, 0.245 * h, 0.182 * r, 0.085, 0.085, 0.005, 0, 0, Math.PI * 0.25)
          a.box('#802a17', 0, 0.245 * h, 0.186 * r, 0.057, 0.057, 0.005, 0, 0, Math.PI * 0.25)
        }
      })
    }
  }
  jar.dispose()
  wrap.dispose()
  tie.dispose()
}
