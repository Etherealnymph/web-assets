// Timber frames, hung lanterns and interiors are assembled in local coordinates.
// Local +Z is the water-facing entrance. Walkers and rain use the same footprint.
import * as T from './vendor/three.module.js'
import { meshGrid, pieces, TAU, randomSource } from './scroll-maker.js'
import { apothecary, wineRack } from './qingming-shops.js'
import { writingRoom } from './scroll-workshop.js'
const tau = TAU,
  ink = '#332922',
  timber = '#623e2b',
  pine = '#9d7046',
  red = '#9a4029',
  vermilion = '#c74b2e',
  clay = '#394345',
  straw = '#a48150',
  ivory = '#e6cd99',
  brass = '#ddb05a',
  stone = '#817766'
const sq = pieces.square
export function lantern(a, x, y, z, s = 1) {
  a.under(
    x,
    y,
    z,
    0,
    () => {
      a.cylinder(ink, 0, 0.48, 0, 0.016, 0.59, 0.016)
      a.oval('#ffa985', 0, 0, 0, 0.185, 0.246, 0.185, 0, 0, 0, a.lanternMat)
      for (let j = -2; j <= 2; j++)
        a.cylinder(vermilion, 0, 0.069 * j, 0, 0.188 - j * j * 0.007, 0.014, 0.188 - j * j * 0.007)
      for (const b of [-1, 1]) a.cylinder(timber, 0, 0.218 * b, 0, 0.124, 0.043, 0.124)
      a.stamp(pieces.slim, red, 0, -0.339, 0, 0.039, 0.22, 0.039)
    },
    s,
  )
}
function roofShade(a, x, y, z, w, d, h, rural = false, fancy = false) {
  const fall = (u, t) =>
    0.04 +
    h *
      (0.94 * Math.pow(1 - Math.abs(t), 1.62) +
        (rural ? 0.049 : 0.225) * Math.abs(u) ** 4 * Math.abs(t) ** 3)
  const ridge = (u, t) => [
    x + u * w * 0.5 * (0.82 + 0.18 * Math.abs(t)),
    y + fall(u, t),
    z + t * d * 0.5,
  ]
  const tone = rural ? straw : clay
  for (let k = 0; k < 2; k++) {
    const g = meshGrid(28, 14, (s, t) => ridge(2 * s - 1, t - 1 + k))
    a.stamp(g, tone, 0, 0, 0)
    const sign = k ? 1 : -1
    for (let i = -12; i < 12; i++) {
      const u = i / 12,
        v = (i + 1) / 12
      a.beam(tone, ridge(u, sign), ridge(v, sign), 0.081)
      a.beam(
        timber,
        ridge(u, 0.92 * sign).map((q, i) => (i === 1 ? q - 0.18 : q)),
        ridge(v, 0.92 * sign).map((q, i) => (i === 1 ? q - 0.18 : q)),
        0.095,
      )
    }
    if (fancy) {
      for (let k = -3; k <= 3; k++) {
        const p = ridge(k / 4, sign)
        a.beam(brass, p, [p[0], p[1] - 0.15, p[2]], 0.032)
      }
    }
  }
  const n = Math.ceil(w * (fancy ? 2.5 : 1.8))
  for (let j = 0; j <= n; j++) {
    const u = (2 * j) / n - 1
    for (let k = 0; k < 8; k++) {
      const pt = ridge(u, k / 4 - 1),
        other = ridge(u, (k + 1) / 4 - 1)
      a.beam(rural ? '#c09d5c' : '#535d59', pt, other, 0.038, pieces.slim)
    }
  }
  a.box(ink, x, y + h - 0.015, z, w * 0.89, 0.17, 0.26)
  a.box(rural ? straw : '#68736b', x, y + h + 0.055, z, w * 0.9, 0.13, 0.22)
  for (const side of [-1, 1]) {
    const end = x + w * 0.438 * side
    a.beam(clay, [end, y + h, z], [end + 0.22 * side, y + h + 0.22, z], 0.135)
    if (fancy)
      a.beam(
        brass,
        [end + 0.17 * side, y + h + 0.17, z],
        [end + 0.39 * side, y + h + 0.58, z],
        0.108,
        pieces.slim,
      )
  }
}
function railing(a, x1, x2, y, z, n) {
  for (let i = 0; i <= n; i++) {
    const x = T.MathUtils.lerp(x1, x2, i / n)
    a.box(red, x, y + 0.414, z, 0.11, 0.86, 0.11)
    a.box(pine, x, y + 0.91, z, 0.153, 0.126, 0.153)
  }
  a.box(red, (x1 + x2) / 2, y + 0.77, z, x2 - x1, 0.117, 0.14)
  a.box(timber, (x1 + x2) / 2, y + 0.25, z, x2 - x1, 0.11, 0.11)
}
function screen(a, x, z, w, h, paint) {
  a.box(paint, x, h * 0.5 + 0.12, z, w, h, 0.11)
  a.box(timber, x, 1.54, z + 0.057, w * 0.79, 1.35, 0.12)
  a.box(ivory, x, 1.54, z + 0.123, w * 0.72, 1.22, 0.04)
  for (let i = -3; i <= 3; i++)
    a.box(timber, x + i * w * 0.097, 1.54, z + 0.156, 0.044, 1.25, 0.057)
  for (let i = -2; i <= 2; i++)
    a.box(timber, x, 1.54 + i * 0.243, z + 0.164, w * 0.75, 0.038, 0.052)
}
export function studyTable(a, x, z, kind = 'study') {
  const small = kind === 'tea'
  const w = small ? 1.44 : 2.65
  a.box(timber, x, 0.938, z, w, 0.135, 0.99)
  a.box(pine, x, 1.008, z, w - 0.026, 0.035, 0.96)
  for (const side of [-1, 1])
    for (const lip of [-1, 1])
      a.box(timber, x + side * (w * 0.5 - 0.115), 0.538, z + lip * 0.36, 0.105, 0.732, 0.11)
  a.block(x, 0.65, z, w, 1, 0.99)
  if (!small) {
    a.box('#f4dfad', x, 1.043, z + 0.09, 1.56, 0.014, 0.512)
    const r = randomSource(23457)
    a.box('#373533', x + 1.04, 1.067, z + 0.2, 0.32, 0.081, 0.21)
    a.cylinder('#b04531', x - 0.93, 1.102, z + 0.28, 0.078, 0.169, 0.078)
    a.cylinder(pine, x - 0.96, 1.14, z - 0.22, 0.116, 0.251, 0.116)
    for (let i = 0; i < 5; i++)
      a.beam(
        timber,
        [x - 0.96, 1.13, z - 0.22],
        [x - 0.82 - i * 0.066, 1.45 + r() * 0.13, z - 0.22 + r() * 0.12],
        0.016,
      )
    for (let i = 0; i < 4; i++)
      a.box(
        i % 2 ? '#345565' : ivory,
        x + 0.91,
        1.055 + i * 0.052,
        z - 0.24,
        0.44,
        0.05,
        0.31,
        0.047 * i,
      )
  } else {
    for (let i = -1; i <= 1; i++) {
      a.cylinder('#c3d0bb', x + i * 0.38, 1.105, z + 0.2, 0.105, 0.16, 0.105)
      a.cylinder('#925622', x + i * 0.38, 1.186, z + 0.2, 0.088, 0.004, 0.088)
    }
    a.oval('#6a3930', x, 1.164, z - 0.23, 0.22, 0.155, 0.19)
    a.cylinder('#653326', x, 1.311, z - 0.23, 0.135, 0.057, 0.135)
    a.beam('#6a3930', [x + 0.15, 1.13, z - 0.23], [x + 0.35, 1.3, z - 0.23], 0.061, pieces.slim)
    a.rope(
      '#6a3930',
      [
        [x - 0.16, 1.25, z - 0.23],
        [x - 0.31, 1.24, z - 0.23],
        [x - 0.285, 1.13, z - 0.23],
        [x - 0.17, 1.094, z - 0.23],
      ],
      0.025,
      6,
    )
  }
}
function shelf(a, x, z) {
  a.box('#3f281d', x, 1.36, z, 2.8, 2.44, 0.49)
  const rng = randomSource(728)
  for (let j = 0; j < 4; j++) {
    const y = 0.32 + j * 0.57
    a.box(timber, x, y, z + 0.11, 2.98, 0.08, 0.58)
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 3; k++) {
        const c = ['#674a33', '#345764', '#d2b77e', '#9c4641'][Math.floor(rng() * 4)]
        a.box(c, x + (i - 2.5) * 0.44, y + 0.113 + k * 0.13, z + 0.283, 0.39, 0.114, 0.22)
        a.box(ivory, x + (i - 2.5) * 0.44, y + 0.113 + k * 0.13, z + 0.403, 0.323, 0.072, 0.017)
      }
  }
  a.block(x, 1.37, z, 2.85, 2.5, 0.82)
}
// A paper mount for each colophon. Render local transcriptions onto the
// objects so the ink remains legible even when opening the game from disk.
function paper(a, words, by, x, y, z, w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = 420
  canvas.height = 640
  const g = canvas.getContext('2d'),
    rng = randomSource(881)
  g.fillStyle = '#987a49'
  g.fillRect(0, 0, 420, 640)
  g.fillStyle = '#f4e6c5'
  g.fillRect(18, 48, 384, 544)
  for (let j = 0; j < 4900; j++) {
    g.fillStyle = rng() < 0.43 ? '#cfac6c16' : '#83522412'
    g.fillRect(420 * rng(), 640 * rng(), 0.45 + rng() * 4, 0.43 + rng() * 1.74)
  }
  g.strokeStyle = '#9a7b47'
  g.strokeRect(37, 69, 346, 502)
  const glyphs = [...words.replace(/[。 ，、]/g, '')],
    columns = Math.ceil(glyphs.length / 6)
  const rows = Math.ceil(glyphs.length / columns)
  const step = Math.min(102, Math.floor(446 / rows), Math.floor(260 / columns))
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = 'bold ' + step * 0.96 + 'px STKaiti,KaiTi,SimSun,serif'
  g.fillStyle = '#2e2720'
  for (const [j, s] of glyphs.entries()) {
    g.fillText(
      s,
      248 + (Math.floor(j / rows) - (columns - 1) / 2) * -step * 1.21,
      314 + ((j % rows) - (rows - 1) / 2) * step * 1.018 + (rng() - 0.5) * 6,
    )
  }
  const caption = by.split(' · ').at(-1)
  g.font = '33px STKaiti,KaiTi,SimSun,serif'
  for (let j = 0; j < caption.length; j++)
    g.fillText(caption[j], 82, 433 - 39 * (caption.length - 1 - j))
  g.strokeStyle = '#a5341f'
  g.lineWidth = 4
  g.strokeRect(57, 475, 53, 53)
  g.strokeRect(62, 480, 43, 43)
  g.font = 'bold 33px SimSun,serif'
  g.fillStyle = '#a5341f'
  g.fillText('印', 84, 503)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mount = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshLambertMaterial({ map, emissive: '#190f06' }),
  )
  mount.applyMatrix4(a.frame.clone().multiply(new T.Matrix4().makeTranslation(x, y, z)))
  mount.name = '题字 · ' + words
  mount.receiveShadow = true
  a.scene.add(mount)
  for (const k of [-1, 1]) {
    a.cylinder(ink, x, y + k * h * 0.5, z, 0.027, w + 0.126, 0.027, 0, 0, Math.PI / 2)
    for (const s of [-1, 1])
      a.cylinder(
        brass,
        x + s * (w / 2 + 0.06),
        y + k * h * 0.5,
        z,
        0.034,
        0.038,
        0.034,
        0,
        0,
        Math.PI / 2,
      )
  }
}
function inscriptions({ work: a, notes }) {
  for (const n of notes)
    a.under(n.x, 0, n.z, -n.xSide * Math.PI * 0.5, () => {
      a.box(stone, 0, 0.21, 0, 1.284, 0.238, 0.71)
      a.box(timber, 0, 1.06, -0.041, 0.938, 1.58, 0.126)
      a.box(ink, 0, 0.423, 0, 1.14, 0.11, 0.35)
      for (const s of [-1, 1]) {
        a.box(timber, s * 0.497, 1.14, 0, 0.076, 1.62, 0.19)
        a.box(brass, s * 0.497, 1.843, 0, 0.081, 0.064, 0.197)
        a.box(timber, s * 0.497, 0.36, 0.01, 0.18, 0.21, 0.43)
      }
      a.block(0, 1.07, 0, 1.24, 1.78, 0.641)
      a.box(timber, 0, 1.938, 0, 1.21, 0.106, 0.319)
      a.box(ink, 0, 2.022, 0, 1.31, 0.071, 0.406)
      paper(a, n.quote, n.author, 0, 1.183, 0.055, 0.888, 1.337)
    })
}
function registerRoom(profile, id, title, x, z, yaw, w, d, location, look, caption, exit = 0) {
  const pos = (i, k) => ({
    x: x + Math.cos(yaw) * i + Math.sin(yaw) * k,
    z: z + Math.cos(yaw) * k - Math.sin(yaw) * i,
  })
  const inside = pos(...location),
    target = pos(...look),
    door = pos(exit, d * 0.5 + 2.17)
  profile.rooms.push({ id, title, x, z, yaw, w, d, inside, target, door, caption })
}
// A walkable lantern-lit study, riverside shelter, boat-house or a small farm.
function hall(p, id, title, side, z, offset, kind = 'study', w = 9.2, d = 7, h = 3.63) {
  const { work: a, point, keepOut } = p
  const x = point(side, z, offset),
    yaw = -side * Math.PI * 0.5
  const study = kind === 'study',
    open = kind === 'porch',
    rural = kind === 'farm' || p.config.id === 'fuchun'
  const post = rural ? timber : red
  keepOut.push({ x, z, w: d + 3, d: w + 4 })
  a.under(x, 0, z, yaw, () => {
    a.box(stone, 0, 0.045, 0, w + 0.78, 0.34, d + 0.75)
    a.box('#976d4b', 0, 0.202, 0, w + 0.22, 0.102, d + 0.28)
    for (let j = -6; j <= 6; j++) a.box(pine, 0, 0.258, (d * j) / 13, w, 0.018, d / 13 - 0.018)
    a.box(stone, 0, 0.146, d * 0.5 + 0.65, w * 0.51, 0.135, 0.75)
    a.block(0, h, 0, w + 1.32, h * 0.61, d + 1.44, 0, 'roof')
    for (const sign of [-1, 1]) {
      const edge = sign * (d * 0.5 - 0.19)
      for (let i = 0; i <= 3; i++) {
        const px = (i / 3 - 0.5) * (w - 0.34)
        a.cylinder(post, px, h * 0.5 + 0.13, edge, 0.142, h, 0.142)
        a.cylinder(stone, px, 0.345, edge, 0.235, 0.243, 0.235)
        a.cylinder(brass, px, h - 0.57, edge, 0.158, 0.055, 0.158)
        a.box(post, px, h - 0.17, edge, 0.613, 0.213, 0.414)
        a.box(pine, px, h + 0.012, edge, 0.81, 0.112, 0.7)
        a.block(px, h * 0.5, edge, 0.31, h, 0.31)
        for (let j = 0; j < 2; j++)
          a.beam(post, [px, h - 0.69, edge], [px + (j ? 1 : -1) * 0.61, h - 0.13, edge], 0.132, sq)
      }
      a.box(post, 0, h - 0.17, edge, w + 0.22, 0.23, 0.216)
      a.box(brass, 0, h - 0.311, edge, w, 0.052, 0.22)
      a.box(timber, 0, h + 0.085, edge, w + 0.4, 0.175, 0.335)
      a.box(post, sign * w * 0.4, h, 0, 0.24, 0.26, d + 0.52)
      if (!open) {
        a.box('#e0cba2', sign * w * 0.487, h * 0.5 + 0.146, 0, 0.152, h, d - 0.34)
        a.block(sign * w * 0.487, h * 0.5 + 0.146, 0, 0.161, h, d - 0.34)
        if (kind === 'farm') {
          screen(a, sign * w * 0.228, edge, w * 0.37, h, '#cdb88e')
        }
      }
    }
    if (!open) {
      a.box(rural ? '#cdc3a6' : '#e1cda8', 0, h * 0.5 + 0.12, -d * 0.46, w - 0.32, h, 0.134)
      a.block(0, h * 0.5, -d * 0.46, w - 0.32, h, 0.14)
      if (kind === 'farm') {
        a.box(timber, 0, 1.41, d * 0.5 - 0.16, 1.45, 2.44, 0.17)
        a.block(0, h / 2, 0, w * 0.94, h, d * 0.94)
      } else {
        for (const s of [-1, 1]) {
          screen(a, s * w * 0.32, d * 0.5 - 0.27, w * 0.296, h - 0.17, '#dfc492')
          a.block(s * w * 0.32, h * 0.46, d * 0.5 - 0.27, w * 0.296, h, 0.236)
          a.box(timber, s * w * 0.172, 1.48, d * 0.5 - 0.12, 0.142, 2.57, 0.29)
          a.box('#9b6440', s * w * 0.17, 1.46, d * 0.5 - 0.91, 0.102, 2.56, 1.32)
          a.block(s * w * 0.17, 1.46, d * 0.5 - 0.91, 0.102, 2.56, 1.32)
        }
      }
    } else
      for (const s of [-1, 1]) {
        a.box(post, s * w * 0.48, 0.96, 0, 0.11, 0.13, d - 0.5)
        a.block(s * w * 0.48, 0.74, 0, 0.11, 1.5, d - 0.5)
        a.box(pine, s * w * 0.42, 0.62, 0, 0.43, 0.096, d - 0.72)
        a.block(s * w * 0.42, 0.43, 0, 0.43, 0.82, d - 0.72)
        for (let i = -2; i <= 2; i++)
          a.box(timber, s * w * 0.42, 0.39, ((d - 0.91) * i) / 4, 0.19, 0.4, 0.14)
      }
    for (let i = -8; i <= 8; i++) a.box(timber, (i * w) / 17, h + 0.08, 0, 0.094, 0.14, d + 1.09)
    roofShade(a, 0, h + 0.15, 0, w + 1.87, d + 1.94, h * 0.42, rural, !rural)
    if (title) {
      if (open) {
        // The inner face must sit in front of the braces as well as inside
        // the two posts. Size it from both the clear width and sight line.
        const span = Math.min((w - 0.34) / 3 - 0.48, (d * 0.5 + 1.15) * 0.416, 1.96)
        const y = h - 0.658,
          face = d * 0.5 - 0.19,
          height = span * 0.302
        a.box(timber, 0, y, face, span + 0.064, height + 0.055, 0.318)
        for (const k of [-1, 1]) {
          a.box(timber, k * span * 0.372, h - 0.36, face, 0.079, 0.395, 0.098)
          a.sign(title, 0, y, face + k * 0.169, span, height, k < 0 ? Math.PI : 0)
        }
      } else {
        a.box(timber, 0, h - 0.506, d * 0.5 + 0.136, 2.42, 0.756, 0.135)
        a.sign(title, 0, h - 0.505, d * 0.5 + 0.209, 2.36, 0.703)
      }
      for (const s of [-1, 1]) lantern(a, s * w * 0.39, h - 0.82, d * 0.5 + 0.23, 0.95)
    }
    if (study) {
      const side = p.config.id === 'luoshen' ? -1 : 1
      shelf(a, -side * w * 0.28, -d * 0.39)
      const text = {
        jiangshan: ['千里江山', '希孟'],
        fuchun: ['富春山居', '黃公望'],
        luoshen: ['翩若驚鴻', '曹植'],
      }
      paper(a, ...text[p.config.id], side * 0.58, 1.971, -d * 0.46 + 0.13, 1.19, 1.92)
      studyTable(a, side * 0.57, -d * 0.19)
      writingRoom(a, p.config.id, side * 0.57, -d * 0.19, d)
      studyTable(a, side * w * 0.32, 0.47, 'tea')
      for (const s of [-1, 1]) lantern(a, s * w * 0.31, h - 0.85, -d * 0.27, 0.98)
      registerRoom(
        p,
        id,
        title,
        x,
        z,
        yaw,
        w,
        d,
        [-side * 0.11, 1.23],
        [side * 0.51, -1.62],
        '案上有摊开的手卷，按 O 看这一段的原作。',
      )
    } else if (open) {
      registerRoom(
        p,
        id,
        title,
        x,
        z,
        yaw,
        w,
        d,
        [0, -1.42],
        [0, 7],
        '从檐下看水面，画中栈道与两岸在这里交会。',
      )
    }
  })
  return { x, z }
}
function coveredSpan(p) {
  const { center: x, config, work: a } = p
  const z = config.crossing,
    y = 2.28
  a.under(x, y, z, 0, () => {
    for (const t of [-1, 1]) {
      for (const side of [t])
        for (let k = -1; k <= 1; k++) {
          const i = 4.6 * k,
            j = side * 3.22
          a.cylinder(red, i, 1.66, j, 0.151, 3.78, 0.151)
          a.cylinder(stone, i, 0.14, j, 0.216, 0.36, 0.216)
          a.cylinder(brass, i, 0.394, j, 0.179, 0.089, 0.179)
          a.box(red, i, 3.12, j, 0.55, 0.28, 0.53)
          if (k !== 0) a.block(i, 1.47, j, 0.27, 3.4, 0.27)
        }
      a.box(timber, 0, 3.37, t * 3.22, 10.47, 0.31, 0.34)
      a.box(pine, 0, 3.1, t * 3.22, 10.4, 0.148, 0.45)
      a.box(timber, 0, 2.91, t * 3.22, 10.27, 0.144, 0.19)
      for (const s of [-1, 1]) lantern(a, s * 4.28, 2.7, t * 2.92, 1.05)
      a.box(red, t * 4.65, 3.37, 0, 0.27, 0.31, 7.22)
      a.box(timber, t * 4.81, 2.99, 0, 0.17, 0.73, 2.18)
      a.sign('雲水橋', t * 4.917, 2.99, 0, 2.17, 0.72, (t * Math.PI) / 2)
      a.sign('雲水橋', t * 4.55, 2.99, 0, 2.17, 0.72, (-t * Math.PI) / 2)
    }
    roofShade(a, 0, 3.52, 0, 11.78, 8.62, 1.79, false, true)
    a.box(red, 0, 5.12, 0, 5.62, 1.79, 3.75)
    for (const s of [-1, 1])
      for (let j = -2; j <= 2; j++) {
        a.box(ivory, j * 1.032, 5.61, s * 1.88, 0.85, 0.64, 0.055)
        for (let k = -2; k <= 2; k++)
          a.box(timber, j * 1.032 + k * 0.15, 5.61, s * 1.91, 0.051, 0.666, 0.072)
      }
    roofShade(a, 0, 5.99, 0, 7.54, 5.58, 1.44, false, true)
    a.block(0, 3.48, 0, 11.2, 2, 8.54, 0, 'roof')
  })
  for (let i = -6; i <= 6; i++) {
    const dx = i * 4.19
    if (Math.abs(i) <= 1) continue
    const top = 0.12 + (1 - (dx / p.width) ** 2) * 2.1
    for (const s of [-1, 1]) {
      const t = z + s * 3.25
      a.cylinder(timber, x + dx, top * 0.5 - 0.43, t, 0.19, top + 0.85, 0.19)
      a.beam(timber, [x + dx, -0.34, t], [x + dx + 2.03, top - 0.19, t], 0.138, sq)
      a.box(pine, x + dx, top - 0.28, t, 0.61, 0.25, 0.33)
    }
  }
  registerRoom(
    p,
    'bridge',
    '云水桥亭',
    x,
    z,
    -Math.PI / 2,
    6.2,
    9,
    [0, -3.13],
    [0, 13],
    '桥亭上覆重檐，两侧的栏杆顺着桥面渐落。',
  )
}
function watermill(p, z) {
  const side = -1,
    x = p.point(side, z, 0.87),
    a = p.work,
    base = 1.45
  const wheel = new T.Group()
  wheel.position.set(x + 2.37, base, z)
  a.scene.add(wheel)
  const axle = new T.Mesh(
    new T.CylinderGeometry(0.235, 0.235, 5.5, 14),
    new T.MeshLambertMaterial({ color: ink }),
  )
  axle.position.set(x, base, z)
  axle.rotation.z = Math.PI * 0.5
  axle.castShadow = true
  a.scene.add(axle)
  const mat = new T.MeshLambertMaterial({ color: timber })
  for (const sign of [-1, 1]) {
    const rim = new T.Mesh(new T.TorusGeometry(1.91, 0.103, 7, 36), mat)
    rim.position.x = sign * 0.52
    rim.rotation.y = Math.PI * 0.5
    wheel.add(rim)
  }
  const boards = new T.InstancedMesh(new T.BoxGeometry(), mat, 36)
  const tmp = new T.Object3D()
  for (let i = 0; i < 24; i++) {
    tmp.rotation.x = (i * tau) / 24
    tmp.position.set(0, Math.cos(tmp.rotation.x) * 1.93, Math.sin(tmp.rotation.x) * 1.93)
    tmp.scale.set(1.27, 0.35, 0.104)
    tmp.updateMatrix()
    boards.setMatrixAt(i, tmp.matrix)
    boards.setColorAt(i, new T.Color('#fff7d4').multiplyScalar(2.1))
    if (i < 12) {
      tmp.position.set(0, 0, 0)
      tmp.scale.set(0.17, 3.94, 0.1)
      tmp.updateMatrix()
      boards.setMatrixAt(24 + i, tmp.matrix)
      boards.setColorAt(24 + i, new T.Color('#f9ddbd'))
    }
  }
  boards.castShadow = true
  wheel.add(boards)
  a.animate.push((t) => {
    wheel.rotation.x = t * 0.42
  })
  for (const s of [-1, 1]) a.box(timber, x + s, base * 0.46, z, 0.28, base + 0.45, 0.41)
  p.keepOut.push({ x, z, w: 4, d: 6 })
  a.block(x, 1, z, 3.68, 2.5, 4.5)
  // A timber mill bench and two stone courses carry the inboard axle.
  a.box(timber, x - 1.27, 0.69, z, 2.8, 0.23, 2.38)
  a.cylinder(stone, x - 1.39, 0.94, z, 0.96, 0.424, 0.96)
  a.cylinder('#928a79', x - 1.39, 1.25, z, 0.94, 0.18, 0.94)
  a.cylinder(pine, x - 1.39, 1.41, z, 0.411, 0.17, 0.411)
  for (const u of [-1, 1])
    for (const v of [-1, 1]) {
      a.box(timber, x - 1.31 + u * 1.13, 0.35, z + v * 0.93, 0.186, 0.61, 0.185)
    }
  a.block(x - 1.45, 0.85, z, 2.9, 1.5, 2.46)
}
function riverSteps(p) {
  const a = p.work
  for (const { bankX: x, side, z } of p.docks) {
    p.keepOut.push({ x, z, w: 7, d: 8 })
    for (let j = -6; j <= 6; j++)
      a.box(j % 3 ? pine : '#a37b54', x - side * 1.6 + j * 0.523, 0.268, z, 0.512, 0.052, 4.52)
    for (const s of [-1, 1]) {
      a.cylinder(timber, x - side * 4.69, 0.323, z + s * 2, 0.166, 1.56, 0.166)
      a.cylinder(stone, x - side * 4.69, 0.751, z + s * 2, 0.176, 0.133, 0.176)
      if (p.config.id !== 'qingming') {
        a.box(timber, x + side * 1.91, 1.59, z + s * 2.19, 0.196, 3.18, 0.19)
        a.box(pine, x + side * 1.51, 3.12, z + s * 2.19, 1.26, 0.166, 0.16)
        lantern(a, x + side * 1.15, 2.46, z + s * 2.19, 0.89)
        a.block(x + side * 1.91, 1.59, z + s * 2.19, 0.196, 3.18, 0.19)
      }
    }
  }
}
function qingmingMarkets(p) {
  const { work: a, architecture } = p
  for (const lot of architecture.lots) {
    const { x, z, w, h, d, yaw, mode } = lot
    const c = Math.abs(Math.cos(yaw)),
      s = Math.abs(Math.sin(yaw))
    a.roofs.push({ x, z, w: c * w + s * d, d: s * w + c * d, h: h + 0.7, type: 'roof' })
    const inn = mode === 'inn'
    if (!inn && mode !== 'pharmacy') continue
    const solid = a.solids.findIndex(
      (b) =>
        Math.abs(b.x - x) < 0.01 &&
        Math.abs(b.z - z) < 0.01 &&
        Math.abs(h - b.h) < 0.01 &&
        b.w > 3.3,
    )
    if (solid !== -1) a.solids.splice(solid, 1)
    // Keep the centre bay accessible without changing the neighbouring lots.
    a.under(x, 0, z, yaw + Math.PI, () => {
      for (const u of [-1, 1]) {
        a.block(u * w * 0.43, 2, 0, 0.23, 4, d * 0.86)
        a.block(u * w * 0.261, 1, d * 0.41, w * 0.29, 2, 0.84)
        a.block(u * w * 0.145, h * 0.5, d * 0.46, 0.285, h, 0.29)
        a.box(timber, u * w * 0.435, 1.53, -d * 0.025, 0.241, 2.53, d * 0.81)
        lantern(a, u * w * 0.225, h * 0.5, d * 0.375, 1.07)
        lantern(a, u * w * 0.223, h * 0.5, d * -0.154, 1.07)
        if (inn) {
          studyTable(a, u * w * 0.226, 0.61, 'tea')
          for (let j = 0; j < 2; j++) {
            a.cylinder(timber, u * w * 0.226, 0.527, 0.61 + (j ? 1.2 : -1.2), 0.266, 0.528, 0.266)
            a.cylinder(pine, u * w * 0.226, 0.824, 0.61 + (j ? 1.2 : -1.2), 0.34, 0.118, 0.34)
            a.block(u * w * 0.226, 0.5, 0.61 + (j ? 1.2 : -1.2), 0.53, 1, 0.53)
          }
        }
      }
      a.block(0, 1.22, inn ? -d * 0.339 : -d * 0.214, w * 0.88, 2.6, inn ? d * 0.385 : d * 0.5)
      if (inn) wineRack(a, w, d)
      else apothecary(a)
      const signW = inn ? 2.51 : 1.93,
        signH = inn ? 0.641 : 0.514
      const signY = inn ? 3.41 : 3.072,
        signZ = inn ? -d * 0.232 : -d * 0.133
      a.box(timber, 0, signY, signZ - 0.064, signW + 0.071, signH + 0.079, 0.111)
      for (const k of [-1, 1])
        a.box(timber, k * signW * 0.34, signY - 0.39, signZ - 0.068, 0.061, 0.54, 0.083)
      a.sign(inn ? '孫 羊 正 店' : '趙 太 丞 家', 0, signY, signZ, signW, signH)
      registerRoom(
        p,
        mode,
        inn ? '孙羊正店' : '赵太丞家',
        x,
        z,
        yaw + Math.PI,
        w,
        d,
        [0, inn ? 3.48 : 3.26],
        [0, -1],
        inn
          ? '门外扎彩楼，柜前陈酒器。找一找手卷中的门楼与挑旗。'
          : '沿街招牌来自原卷。药柜格数和柜内陈设是为入内参观补绘的。',
      )
    })
  }
  // Warm shop lights run along both walkable main streets.
  let count = 0
  for (const lot of architecture.lots) {
    if (lot.mode !== 'open' || Math.abs(lot.x) > 74 || count++ % 2) continue
    a.under(lot.x, 0, lot.z, lot.yaw, () => {
      const sign = lot.z > 0 ? 1 : -1
      lantern(a, sign * lot.w * 0.34, lot.h * 0.77 - 0.68, -lot.d * 0.46 - 1.69, 0.87)
    })
  }
}
export function buildTown(p) {
  riverSteps(p)
  inscriptions(p)
  if (p.config.id === 'qingming') {
    qingmingMarkets(p)
    return
  }
  const { config, work: a } = p
  if (config.id === 'jiangshan') {
    coveredSpan(p)
    hall(p, 'pavilion', '临江亭', -1, 65, 13, 'porch')
    hall(p, 'gate', '青岚书斋', 1, -69, 16)
    hall(p, 'mill', '水磨坊', -1, -35, 12, 'porch', 8, 6, 3.25)
    watermill(p, -35)
    for (const [side, z, off] of [
      [-1, 76, 27],
      [-1, 63, 29],
      [-1, 52, 21],
      [1, -83, 21],
      [1, -96, 27],
      [1, -107, 16],
      [1, 7, 26],
      [1, -7, 23],
      [1, 20, 20],
    ]) {
      hall(p, null, '', side, z, off, 'farm', 7.49, 5.5, 3.27)
    }
  } else if (config.id === 'fuchun') {
    hall(p, 'hamlet', '富春山居', -1, 85, 14)
    hall(p, 'hills', '江上草亭', 1, -91, 13, 'porch', 6.7, 5.3, 3.1)
    for (const [side, z, off] of [
      [-1, 79, 27],
      [-1, 93, 26],
      [-1, 101, 17],
      [-1, 68, 22],
      [-1, 8, 15],
      [1, -112, 16],
      [1, -123, 26],
      [1, 63, 21],
    ]) {
      hall(p, null, '', side, z, off, 'farm', 6.82, 5.3, 2.81)
    }
    const x = p.point(-1, 76, 19)
    a.under(x, 0, 76, Math.PI * 0.5, () => railing(a, -2.8, 3.4, 0, 0, 8))
  } else {
    hall(p, 'farewell', '洛川水榭', 1, -57, 17, 'porch', 8.8, 6.77, 3.58)
    hall(p, 'poem', '洛水赋馆', -1, 65, 21)
  }
}
