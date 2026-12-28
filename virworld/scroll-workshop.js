// Hand-made set dressing at the three writing desks. These are small, original
// studies of each subject. The full museum scans remain in the original viewer.
import * as T from './vendor/three.module.js'
import { randomSource, pieces } from './scroll-maker.js'

const walnut = '#583226',
  chestnut = '#8f562f',
  gold = '#cc9956',
  ebony = '#30231e',
  lacquer = '#8d2922'
const brush = 'STKaiti,KaiTi,SimSun,serif'
const palette = {
  jiangshan: ['#b8b077', '#277569', '#365680', '#94582d', '#447b9e'],
  fuchun: ['#af9570', '#60584c', '#353c3b', '#645445', '#383533'],
  luoshen: ['#d9aa5e', '#9a3a27', '#764234', '#387064', '#573738'],
}

function surface(a, canvas, geometry, x, y, z, angle = 0) {
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const sheet = new T.Mesh(geometry, new T.MeshLambertMaterial({ map, emissive: '#180d03' }))
  sheet.applyMatrix4(
    a.frame.clone().multiply(new T.Matrix4().makeRotationX(angle).setPosition(x, y, z)),
  )
  sheet.receiveShadow = true
  a.scene.add(sheet)
  return sheet
}

function canvas2d(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}

function seal(g, x, y) {
  g.lineWidth = 2
  g.strokeStyle = g.fillStyle = '#9d3827'
  g.strokeRect(x, y, 25, 25)
  g.font = 'bold 21px ' + brush
  g.fillText('印', x + 12, y + 13)
}

function river(g, id, random) {
  const blue = id === 'jiangshan',
    colors = palette[id]
  const points = []
  for (let j = 0; j < 3; j++) {
    const h = blue ? 81 - j * 14 : 49 - j * 9
    const offset = j * 30
    g.beginPath()
    g.moveTo(2, 236 + offset)
    for (let x = -2; x <= 1028; x += 4) {
      const hill = 1 + 0.52 * Math.sin(x * 0.015 + j * 2) + 0.34 * Math.sin(x * 0.033 + j * 0.84)
      const y = 203 + offset - h * hill - 5 * Math.sin(x * 0.09 + j * 0.5) - random() * 7
      points.push([x, y])
      g.lineTo(x, y)
    }
    g.lineTo(1028, 224 + offset)
    const wash = g.createLinearGradient(0, 43 + offset, 0, 222 + offset)
    wash.addColorStop(0, colors[j === 0 ? 1 : 2])
    wash.addColorStop(1, blue ? '#c3b974' : '#c6b899')
    g.globalAlpha = 0.49 + j * 0.16
    g.fillStyle = wash
    g.fill()
    g.lineWidth = 2
    g.strokeStyle = blue ? '#225a59' : '#474337'
    g.stroke()
    g.lineWidth = 0.85
    g.globalAlpha = 0.42
    for (const [x, y] of points) {
      const len = 5 + random() * 38
      g.beginPath()
      g.moveTo(x, y)
      g.quadraticCurveTo(x + 2, y + len * 0.55, x - 9, y + len)
      g.stroke()
    }
    points.length = 0
  }
  g.globalAlpha = 1
  for (let i = 0; i < 97; i++) {
    const x = random() * 1000,
      y = 254 + random() * 70
    g.fillStyle = blue ? '#35746366' : '#413d3061'
    g.fillRect(x, y, 9 + random() * 70, 1)
  }
  for (const [x, y] of [
    [177, 245],
    [237, 229],
    [598, 255],
    [881, 262],
    [952, 258],
  ]) {
    g.fillStyle = '#493927'
    g.fillRect(x, y - 34, 3.3, 42)
    for (let j = 0; j < 36; j++) {
      g.fillStyle = blue ? '#164339bd' : '#302f22c9'
      g.beginPath()
      g.ellipse(
        x + random() * 32 - 16,
        y - 21 - random() * 23,
        3 + random() * 8,
        3 + random() * 6,
        0,
        0,
        Math.PI * 2,
      )
      g.fill()
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = 292 + i * 46,
      y = 231 + random() * 12
    g.fillStyle = '#f3dfbe'
    g.fillRect(x, y, 44, 24)
    g.fillStyle = '#46372c'
    g.fillRect(x + 12, y + 8, 7, 16)
    g.beginPath()
    g.moveTo(x - 8, y + 3)
    g.lineTo(x + 11, y - 11)
    g.lineTo(x + 42, y - 11)
    g.lineTo(x + 53, y + 3)
    g.fill()
  }
  for (const [x, y] of [
    [525, 281],
    [779, 296],
  ]) {
    g.strokeStyle = '#53422d'
    g.lineWidth = 2.7
    g.beginPath()
    g.moveTo(x - 25, y - 4)
    g.quadraticCurveTo(x, y + 6, x + 25, y - 4)
    g.moveTo(x + 8, y)
    g.lineTo(x + 27, y + 7)
    g.stroke()
    g.fillStyle = '#2c2720'
    g.fillRect(x - 4, y - 12, 5, 12)
  }
}

function deskScroll(a, id, x, z) {
  const g = canvas2d(1024, 340),
    rng = randomSource(30232)
  g.fillStyle = '#ebd7ab'
  g.fillRect(0, 0, 1024, 340)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  if (id === 'luoshen') {
    const lines = [
      '洛神賦',
      '其形也',
      '翩若驚鴻',
      '婉若游龍',
      '榮曜秋菊',
      '華茂春松',
      '髣髴兮若',
      '輕雲之蔽月',
      '飄颻兮若',
      '流風之回雪',
    ]
    for (const [i, words] of lines.entries()) {
      const x = 938 - i * 91
      g.fillStyle = i === 0 ? '#78291f' : '#3d3028'
      g.font = 'bold ' + (i === 0 ? 68 : 51) + 'px ' + brush
      for (const [j, c] of [...words].entries()) g.fillText(c, x + rng() * 6, 53 + j * 58)
    }
  } else river(g, id, rng)
  for (let j = 0; j < 2150; j++) {
    g.fillStyle = rng() > 0.29 ? '#774a2118' : '#ffeecb36'
    g.fillRect(rng() * 1024, rng() * 340, rng() * 7, 1.2)
  }
  seal(g, 63, 44)
  seal(g, 63, 77)
  g.fillStyle = '#9e643b'
  for (const edge of [0, 1002]) g.fillRect(edge, 0, 22, 340)
  const sheet = surface(
    a,
    g.canvas,
    new T.PlaneGeometry(1.55, 0.508),
    x,
    1.053,
    z + 0.09,
    -Math.PI / 2,
  )
  sheet.name = '书案 · ' + id
  for (const u of [-1, 1]) {
    a.cylinder('#a96f43', x + u * 0.79, 1.083, z + 0.09, 0.052, 0.572, 0.052, 0, Math.PI / 2)
    a.cylinder('#ebd3a3', x + u * 0.79, 1.083, z + 0.09, 0.055, 0.498, 0.055, 0, Math.PI / 2)
    for (const s of [-1, 1])
      a.cylinder(
        ebony,
        x + u * 0.79,
        1.083,
        z + 0.09 + s * 0.302,
        0.031,
        0.052,
        0.031,
        0,
        Math.PI / 2,
      )
  }
}

function paperWindow(a, id, x, z) {
  const round = id === 'jiangshan',
    ink = id === 'fuchun'
  const g = canvas2d(320, 320)
  const glow = g.createRadialGradient(157, 133, 9, 160, 160, 191)
  glow.addColorStop(0, '#fff1c6')
  glow.addColorStop(1, ink ? '#a8996b' : '#c3975c')
  g.fillStyle = glow
  g.fillRect(0, 0, 320, 320)
  g.strokeStyle = '#70552923'
  g.lineWidth = 1
  for (let i = 0; i < 320; i += 4) {
    g.beginPath()
    g.moveTo(0, i)
    g.lineTo(320, i + 0.5)
    g.stroke()
  }
  const random = randomSource(7834)
  // Shadow of bamboo on the translucent paper.
  for (const start of [17, 83, 301]) {
    const lean = start > 160 ? -1 : 1
    g.lineWidth = 4
    g.strokeStyle = '#31371771'
    for (let j = 0; j < 6; j++) {
      const y = 324 - 58 * j,
        x = start + j * 17 * lean
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + 15 * lean, y - 55)
      g.stroke()
      const sign = j % 2 ? -1 : 1
      for (let k = 1; k <= 5; k++) {
        g.fillStyle = '#36452560'
        g.beginPath()
        g.ellipse(
          x + k * 12 * sign,
          y - k * 4 - random() * 14,
          5,
          14 + random() * 9,
          sign * (0.45 + random() * 0.94),
          0,
          2 * Math.PI,
        )
        g.fill()
      }
    }
  }
  const y = 1.97
  if (ink) {
    surface(a, g.canvas, new T.PlaneGeometry(1.77, 1.81), x, y, z)
    for (const s of [-1, 1]) {
      a.box(walnut, x + s * 0.88, y, z + 0.06, 0.105, 1.95, 0.121)
      a.box(chestnut, x, y + s * 0.89, z + 0.057, 1.98, 0.107, 0.124)
    }
    for (let i = -5; i <= 5; i++) a.box(chestnut, x + 0.154 * i, y, z + 0.037, 0.022, 1.75, 0.04)
    for (let j = -2; j <= 2; j++) a.box(walnut, x, y + 0.335 * j, z + 0.058, 1.75, 0.033, 0.048)
    for (let k = 0; k < 10; k++)
      a.box(k % 2 ? chestnut : gold, x, y + 0.817 - 0.026 * k, z + 0.124, 1.91, 0.022, 0.046)
    for (const s of [-1, 1]) a.box(walnut, x + s * 0.635, y + 0.75, z + 0.158, 0.027, 0.5, 0.024)
    return
  }
  const n = round ? 40 : 8
  surface(a, g.canvas, new T.CircleGeometry(0.918, n), x, y, z)
  for (const [r, s, c] of [
    [0.92, 0.077, round ? walnut : lacquer],
    [0.861, 0.02, gold],
    [0.99, 0.025, chestnut],
  ]) {
    const border = new T.TorusGeometry(r, s, 7, n)
    a.stamp(border, c, x, y, z + 0.039)
    border.dispose()
  }
  for (let j = -3; j <= 3; j++) {
    const v = j * 0.242,
      len = 2 * Math.sqrt(0.86 ** 2 - v * v)
    a.box(walnut, x + v, y, z + 0.034, 0.027, len, 0.044)
    if (!j || Math.abs(j) > 1) a.box(walnut, x, y + v, z + 0.055, len, 0.036, 0.044)
  }
  if (!round)
    for (const s of [-1, 1]) {
      a.box(lacquer, x + s * 0.957, y, z + 0.087, 0.18, 2.04, 0.032)
      a.box(gold, x + s * 0.957, y - 0.96, z + 0.119, 0.193, 0.047, 0.033)
      a.stamp(pieces.slim, lacquer, x + s * 0.957, y - 1.156, z + 0.105, 0.052, 0.242, 0.055)
      a.oval(gold, x + s * 0.957, y - 1.037, z + 0.111, 0.056, 0.056, 0.056)
    }
}
export function writingRoom(a, id, x, z, d) {
  const blue = id === 'jiangshan',
    ink = id === 'fuchun',
    song = id === 'luoshen'
  const s = song ? -1 : 1
  const w = 2.78
  const mat = blue ? '#486d69' : ink ? '#af925a' : '#842f21'
  a.box(mat, x, 0.274, z, w, 0.013, 1.76)
  for (let j = -1; j <= 1; j += 2) {
    a.box(gold, x + j * (w / 2 - 0.07), 0.283, z, 0.027, 0.009, 1.66)
    a.box(gold, x, 0.283, z + j * 0.81, w - 0.12, 0.009, 0.026)
  }
  const back = -d * 0.46 + 0.127,
    wx = 2.735 * s
  paperWindow(a, id, wx, back)
  // Timber panelling below the sill, leaving the central writing visible.
  for (let i = -9; i <= 9; i++)
    a.box(i % 2 ? walnut : chestnut, i * 0.467, 0.525, back - 0.018, 0.447, 0.57, 0.049)
  a.box(walnut, 0, 0.832, back + 0.044, 8.8, 0.076, 0.088)
  a.box(chestnut, 0, 0.887, back + 0.04, 8.78, 0.028, 0.069)
  deskScroll(a, id, x, z)
  const rng = randomSource(848)
  const tint = palette[id]
  for (let i = 0; i < 5; i++) {
    const u = x + (i - 2) * 0.236,
      k = z - 0.297
    a.cylinder(ebony, u, 1.038, k, 0.063, 0.026, 0.063)
    a.cylinder(ink ? '#988469' : '#cdd2ac', u, 1.065, k, 0.09, 0.052, 0.09)
    a.cylinder(tint[i], u, 1.094, k, 0.073, 0.008, 0.073)
    if (blue)
      for (let j = 0; j < 8; j++)
        a.stamp(
          pieces.roughRock,
          tint[i],
          u + rng() * 0.078 - 0.039,
          1.095,
          k + rng() * 0.064 - 0.032,
          0.018,
          0.015 + rng() * 0.02,
          0.018,
        )
  }
  // A brush and a carved rest alongside the rolled paper.
  a.box(ebony, x + 1.06, 1.121, z + 0.194, 0.186, 0.027, 0.045)
  a.cylinder(chestnut, x + 1.063, 1.143, z + 0.099, 0.013, 0.5, 0.013, 0.23, Math.PI / 2)
  a.stamp(
    pieces.slim,
    '#30241d',
    x + 1.127,
    1.143,
    z + 0.37,
    0.017,
    0.094,
    0.017,
    0.23,
    Math.PI / 2,
  )
  // One low stool for the vase. Its legs run to the floor beneath the
  // window. The solid covers only the pedestal, not the player's aisle.
  const v = back + 0.53
  for (const u of [-1, 1])
    for (const t of [-1, 1])
      a.box(walnut, wx + u * 0.255, 0.654, v + t * 0.241, 0.071, 0.827, 0.071)
  a.box(song ? lacquer : walnut, wx, 1.072, v, 0.744, 0.101, 0.654)
  a.box(gold, wx, 1.031, v, 0.759, 0.021, 0.673)
  a.block(wx, 0.676, v, 0.733, 0.93, 0.663)
  const glaze = blue ? '#6299a0' : ink ? '#575440' : '#95ad94'
  a.cylinder(ebony, wx, 1.147, v, 0.15, 0.055, 0.15)
  a.oval(glaze, wx, 1.357, v, 0.213, 0.241, 0.213)
  a.cylinder(glaze, wx, 1.604, v, 0.084, 0.211, 0.084)
  a.cylinder(gold, wx, 1.702, v, 0.103, 0.035, 0.103)
  for (let k = -2; k <= 2; k++) {
    const u = wx + k * 0.156,
      tip = 1.94 + rng() * 0.358,
      l = v + rng() * 0.122 - 0.066
    a.beam(walnut, [wx, 1.697, v], [u, tip, l], 0.012, pieces.slim)
    for (let j = 0; j < 7; j++) {
      const side = j % 2 ? 1 : -1
      a.oval(
        ink ? '#677348' : '#47694c',
        u + side * 0.068,
        tip - j * 0.033,
        l,
        0.078,
        0.022,
        0.032,
        0,
        0.31,
        side * 0.56,
      )
    }
    if (!ink)
      for (let j = 0; j < 5; j++) {
        const a0 = (2 * j * Math.PI) / 5
        a.oval(
          blue ? '#fff0c3' : '#b6433a',
          u + Math.cos(a0) * 0.047,
          tip + Math.sin(a0) * 0.047,
          l + 0.029,
          0.046,
          0.039,
          0.032,
        )
      }
    if (!ink) a.oval(gold, u, tip, l + 0.056, 0.026, 0.026, 0.028)
  }
}
