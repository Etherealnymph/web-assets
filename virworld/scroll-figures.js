// Continuous folded cloth and small portrait details for the foreground groups.
// The scale is 1.74 m to the crown. These are merged into the same local
// Atelier batches as the boat, street or shore on which each person stands.
import * as T from './vendor/three.module.js'
import { TAU, geo, meshGrid, pieces } from './scroll-maker.js'
const ink = '#2b211e',
  dye = '#422e27',
  hair = '#281e20',
  rim = '#c89a54',
  pale = '#ffe4ac',
  vermilion = '#ab4230',
  moss = '#4b5c4d',
  celadon = '#738779',
  wine = '#6a3529',
  offWhite = '#f7ddad'
const C = T.Color,
  V = T.Vector3,
  { slim } = pieces
const ovoid = new T.SphereGeometry(1, 8, 6)
const clamp = (t) => Math.min(1, Math.max(0, t))
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const mix = (x, y, a) => x + (y - x) * a
const tint = (color, m) => new C(color).multiplyScalar(m)
const bead = (a, c, ...args) => a.stamp(ovoid, c, ...args)

// Wrap a stack of cross sections. Sharing the first column across the seam
// keeps the highlights continuous around a turned cheek, sleeve, or hem.
function surface(a, n, rows, at, flip = false) {
  const pos = [],
    rgb = [],
    ix = []
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const k = j * n + i,
        h = j * n + ((i + 1) % n)
      const [x, y, z, c] = at((i * TAU) / n, j, i)
      pos.push(x, y, z)
      rgb.push(c.r, c.g, c.b)
      if (j) flip ? ix.push(k - n, k, h - n, h - n, k, h) : ix.push(k - n, h - n, k, h - n, h, k)
    }
  a.stamp(geo(pos, ix, rgb), 0xffffff, 0, 0, 0)
}
function lathe(a, rows, c, n = 16, ox = 0, oz = 0) {
  surface(a, n, rows.length, (t, i) => {
    const [y, w, d, u = 0, v = 0, color = c] = rows[i]
    return [ox + u + w * Math.sin(t), y, oz + v + d * Math.cos(t), new C(color)]
  })
}
function cord(a, c, points, r = 0.004, n = 9, taper = 0.01) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new V(...p)))
  const g = new T.TubeGeometry(curve, n, r, 5, false),
    pos = g.attributes.position
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      scale = mix(taper, 1, Math.min(1, u * 6, (1 - u) * 5))
    if (scale >= 1) continue
    const p = curve.getPointAt(u)
    for (let j = i * 6; j < i * 6 + 6; j++)
      pos.setXYZ(
        j,
        mix(p.x, pos.getX(j), scale),
        mix(p.y, pos.getY(j), scale),
        mix(p.z, pos.getZ(j), scale),
      )
  }
  a.stamp(g, c, 0, 0, 0)
}
const cheek = [
  [0, 0.023, 0.022, 0.037],
  [0.011, 0.045, 0.043, 0.032],
  [0.027, 0.062, 0.06, 0.022],
  [0.052, 0.078, 0.079, 0.014],
  [0.067, 0.084, 0.085, 0.01],
  [0.076, 0.087, 0.09, 0.007],
  [0.082, 0.089, 0.092, 0.006],
  [0.09, 0.091, 0.095, 0.004],
  [0.106, 0.093, 0.099, 0.001],
  [0.126, 0.094, 0.097, 0.001],
  [0.143, 0.096, 0.097, 0.002],
  [0.17, 0.097, 0.102, 0.003],
  [0.202, 0.085, 0.087, 0],
  [0.228, 0.062, 0.066, -0.006],
  [0.245, 0.03, 0.041, -0.009],
  [0.25, 0.002, 0.002, -0.01],
]
function profile(rows, h) {
  if (h >= rows.at(-1)[0]) return rows.at(-1)
  const hi = Math.max(
      1,
      rows.findIndex((r) => r[0] >= h),
    ),
    a = rows[hi - 1],
    b = rows[hi]
  return a.map((v, i) => mix(v, b[i], clamp((h - a[0]) / (b[0] - a[0]))))
}
function faceZ(x, h) {
  const [, w, d, z] = profile(cheek, h)
  return z + d * Math.sqrt(1 - Math.min(0.999, (x / w) ** 2))
}
function face(a, lady, skin, special, prince, fisher) {
  const n = special ? 48 : lady || prince ? 32 : 22
  surface(a, n, cheek.length, (t, i) => {
    t -= 0.52 * Math.sin(t)
    const [h, w, d, z] = cheek[i],
      x = w * Math.sin(t),
      cp = Math.cos(t)
    const silhouette =
      clamp(1 - Math.abs(h - 0.086) / 0.043) *
      clamp(1 - Math.abs(Math.abs(x) - 0.054) / 0.048) *
      clamp(cp)
    const c = new C(skin).lerp(new C('#da8368'), silhouette * (lady ? 0.52 : 0.33))
    const nose =
      cp > 0
        ? Math.exp((-x * x) / 0.00014) * smooth((h - 0.068) / 0.014) * smooth((0.138 - h) / 0.06)
        : 0
    const light = clamp((h - 0.002) * 10)
    return [
      x,
      h,
      z + cp * d + nose * 0.019,
      c.multiplyScalar(0.79 + 0.21 * light - 0.07 * silhouette),
    ]
  })
  a.stamp(
    meshGrid(12, 4, (u, v, i, j) => {
      const x = 0.045 * (u - 0.5),
        q = Math.sin(u * Math.PI)
      const y = 0.046 + q * ((v - 0.54) * 0.01 + 0.0013 * Math.cos(6 * Math.PI * u))
      const col = j === 2 ? '#913831' : lady ? '#b3493a' : '#9d5248'
      return [x, y, faceZ(x, y) + 0.001 + 0.002 * q * Math.sin(v * Math.PI), new C(col)]
    }),
    0xffffff,
    0,
    0,
    0,
  )
  for (const s of [-1, 1]) {
    bead(a, skin, s * 0.09, 0.093, -0.014, 0.014, 0.036, 0.021)
    const stroke = (col, ox, h, w, bend, r, slant, depth = 0.002) => {
      const line = []
      for (let j = 0; j <= 5; j++) {
        const u = j / 5,
          x = s * (ox + w * u),
          y = h + bend * Math.sin(u * Math.PI) + slant * u
        line.push([x, y, faceZ(x, y) + depth])
      }
      cord(a, col, line, r, 7)
    }
    stroke(lady ? dye : ink, 0.014, 0.141, 0.06, 0.0065, lady ? 0.0034 : 0.0058, 0.01)
    stroke(dye, 0.02, 0.105, 0.043, 0.0047, 0.0028, 0.005, 0.0037)
    stroke('#9c5a46', 0.021, 0.104, 0.04, -0.0028, 0.0013, 0.004)
    const x = s * 0.04
    bead(a, '#321e1c', x, 0.106, faceZ(x, 0.106) + 0.003, 0.0067, 0.0053, 0.0036, s * 0.35)
    if (special)
      bead(a, '#ffeeca', x - 0.0018, 0.108, faceZ(x, 0.106) + 0.006, 0.0015, 0.0015, 0.0015)
    if (lady) {
      a.beam(rim, [s * 0.098, 0.077, -0.004], [s * 0.104, 0.029, -0.004], 0.0024)
      bead(a, rim, s * 0.102, 0.061, -0.004, 0.0055, 0.0055, 0.0055)
      bead(a, pale, s * 0.104, 0.022, -0.004, 0.008, 0.012, 0.008)
    } else if (!fisher) {
      cord(
        a,
        dye,
        [
          [s * 0.001, 0.065, 0.101],
          [s * 0.021, 0.059, 0.098],
          [s * 0.036, 0.042, 0.082],
          [s * 0.04, 0.022, 0.057],
        ],
        0.006,
        7,
      )
      for (let i = 0; i < 3; i++) {
        const spread = (i - 1) * 0.011
        cord(
          a,
          hair,
          [
            [s * 0.015 + spread, 0.028, 0.079],
            [s * 0.022 + spread, 0.001, 0.076],
            [s * 0.019 + spread, -0.048, 0.086],
            [s * 0.006 + spread, -(prince ? 0.136 : 0.1), 0.094],
          ],
          0.011,
          7,
          0.25,
        )
      }
    }
  }
  headdress(a, lady, special, prince, fisher)
}
function headdress(a, lady, special, prince, fisher) {
  // The hairline rises at the temples and descends to the nape.
  surface(a, 24, 7, (t, j) => {
    const front = smooth((Math.cos(t) + 0.24) / 1.08),
      u = j / 6,
      hem = 0.048 + 0.151 * front - 0.012 * Math.exp(-14 * Math.sin(t) ** 2),
      angle = Math.asin(clamp((hem - 0.032) / 0.233) * 2 - 1),
      b = mix(angle, Math.PI * 0.5, u)
    const r = Math.cos(b) * (0.998 + 0.012 * Math.sin(12 * t))
    return [
      0.108 * r * Math.sin(t),
      0.149 + 0.117 * Math.sin(b),
      -0.009 + 0.119 * r * Math.cos(t),
      tint(hair, 0.96 + Math.sin(12 * t) * 0.14),
    ]
  })
  for (const s of [-1, 1]) {
    cord(
      a,
      hair,
      [
        [s * 0.021, 0.233, 0.046],
        [s * 0.082, 0.197, 0.045],
        [s * 0.097, 0.145, 0.004],
        [s * 0.083, 0.08, -0.059],
        [s * 0.075, 0.037, -0.059],
      ],
      0.016,
      10,
      0.56,
    )
    if (lady)
      cord(
        a,
        hair,
        [
          [s * 0.088, 0.135, 0.021],
          [s * 0.092, 0.092, 0.038],
          [s * 0.086, 0.071, 0.017],
        ],
        0.004,
        5,
      )
  }
  bead(a, hair, 0, 0.143, -0.084, 0.094, 0.103, 0.077)
  if (fisher) {
    lathe(
      a,
      [
        [0.169, 0.37, 0.37],
        [0.18, 0.365, 0.365, 0, 0, '#694532'],
        [0.183, 0.35, 0.35],
        [0.318, 0.032, 0.032],
        [0.33, 0.015, 0.015],
      ],
      '#ba8745',
      24,
    )
    for (let i = 0; i < 10; i++)
      a.beam(
        '#986636',
        [0, 0.325, 0],
        [0.36 * Math.sin((i * TAU) / 10), 0.18, 0.36 * Math.cos((i * TAU) / 10)],
        0.0045,
      )
    for (const s of [-1, 1])
      cord(
        a,
        '#875f3d',
        [
          [s * 0.162, 0.215, 0.012],
          [s * 0.078, 0.046, 0.008],
          [0, -0.02, 0.058],
        ],
        0.003,
        5,
        0.85,
      )
  } else if (lady) {
    const h = special ? 0.195 : 0.095
    for (const s of [-1, 1]) {
      cord(
        a,
        hair,
        [
          [s * 0.044, 0.237, -0.041],
          [s * 0.087, 0.251 + h * 0.67, -0.073],
          [s * 0.064, 0.247 + h, -0.089],
          [s * 0.014, 0.238 + h * 0.88, -0.094],
          [-s * 0.008, 0.22, -0.083],
        ],
        special ? 0.014 : 0.02,
        15,
        0.87,
      )
    }
    bead(a, hair, 0, 0.244, -0.056, 0.066, 0.036, 0.056)
    a.cylinder(vermilion, 0, 0.259, -0.059, 0.071, 0.015, 0.055)
    a.beam(rim, [-0.124, 0.24, -0.048], [0.132, 0.282, -0.062], 0.004)
    for (let j = 0; j < 6; j++) {
      const t = (TAU * j) / 6
      bead(
        a,
        j === 0 ? pale : '#b5492c',
        0.083 + 0.019 * Math.sin(t),
        0.264 + 0.019 * Math.cos(t),
        -0.029,
        0.012,
        0.013,
        0.008,
      )
    }
    bead(a, '#ffd873', 0.084, 0.265, -0.02, 0.012, 0.012, 0.011)
  } else {
    lathe(
      a,
      [
        [0.187, 0.105, 0.106],
        [0.205, 0.107, 0.108],
        [0.219, 0.104, 0.105],
        [0.225, 0.09, 0.103],
        [0.341, 0.074, 0.082],
        [0.355, 0.005, 0.004],
      ],
      prince ? '#986333' : '#382d29',
      12,
    )
    for (let j = 0; j < (prince ? 10 : 5); j++) {
      const t = (j / (prince ? 9 : 4) - 0.5) * 2.27
      a.beam(
        prince ? rim : '#564239',
        [0.103 * Math.sin(t), 0.216, 0.108 * Math.cos(t)],
        [0.078 * Math.sin(t), 0.341, 0.084 * Math.cos(t)],
        prince ? 0.006 : 0.004,
      )
    }
    a.box(vermilion, 0, 0.215, 0.108, 0.037, 0.025, 0.012)
    bead(a, rim, 0, 0.22, 0.119, 0.009, 0.009, 0.005)
    for (const s of [-1, 1]) {
      a.stamp(
        meshGrid(3, 7, (u, v) => [
          s * (0.106 - 0.028 * v + 0.012 * Math.sin(7 * v + u)),
          0.213 - 0.31 * v,
          -0.015 - 0.09 * u - 0.078 * v + 0.024 * Math.sin(6 * v),
        ]),
        hair,
        0,
        0,
        0,
      )
    }
  }
}
const torso = [
  [0.016, 0.293, 0.265, -0.073],
  [0.029, 0.301, 0.266, -0.069],
  [0.048, 0.301, 0.264, -0.069],
  [0.065, 0.3, 0.264, -0.066],
  [0.16, 0.284, 0.245, -0.056],
  [0.31, 0.252, 0.21, -0.041],
  [0.45, 0.225, 0.191, -0.028],
  [0.64, 0.197, 0.162, -0.016],
  [0.8, 0.173, 0.131, -0.011],
  [0.93, 0.148, 0.113, 0],
  [1.023, 0.137, 0.1, 0.002],
  [1.076, 0.142, 0.106, 0.006],
  [1.136, 0.151, 0.123, 0.013],
  [1.226, 0.177, 0.143, 0.018],
  [1.311, 0.186, 0.14, 0.012],
  [1.35, 0.193, 0.113, 0.006],
  [1.383, 0.166, 0.092, 0.004],
  [1.407, 0.09, 0.07, 0.002],
  [1.421, 0.066, 0.052, 0],
]
function robe(a, colour, lady, special, prince, fisher) {
  const edge = lady || prince ? moss : '#4b392e'
  const dim = lady ? 1 : 1.146,
    wind = special ? 1 : lady ? 0.44 : 0
  function seam(y, t, off = 0) {
    const [, rx, rz, z] = profile(torso, y)
    const k = smooth(1 - y / 1.084),
      l = Math.sin(t),
      m = Math.cos(t),
      r =
        1 +
        (0.015 + 0.099 * k) * Math.sin(t * 11 + y * 1.65 + 0.45 * Math.sin(6 * t)) +
        (0.01 + 0.013 * k) * Math.cos(t * 18 + 4 * y)
    const v = y + k * (0.011 * (1 + Math.sin(8 * t)) + 0.13 * wind * (1 - m) * 0.5)
    const x = (rx * r * dim + off) * l + 0.202 * k * wind + 0.03 * wind * y
    return [x, v, z + (rz * r * dim + off) * m - wind * k * 0.401 * (1 - m) ** 2 * 0.5, r]
  }
  surface(a, special ? 56 : lady || prince ? 44 : 32, torso.length, (t, j) => {
    const [x, y, z, r] = seam(torso[j][0], t)
    return [
      x,
      y,
      z,
      tint(
        j < 2 ? edge : j < 4 ? rim : colour,
        Math.max(0.5, 0.925 + (r - 1) * 2.45 - 0.064 * Math.cos(7 * t + y)),
      ),
    ]
  })
  for (const s of [-1, 1]) {
    if (!special)
      bead(a, '#52372d', s * 0.091, 0.034, 0.038 + s * 0.048, 0.063, 0.039, 0.135, s * 0.085)
  }
  // The short red panel, double neckline and trailing knots overlap the base
  // layer. Follow the same surface instead of putting a flat bib in front.
  if (!fisher) {
    const panel = meshGrid(
      24,
      13,
      (u, v, i, j) => {
        const t = (u - 0.5) * (lady ? 2.66 : 1.47),
          h = (lady ? 0.655 : 0.335) + v * (lady ? 0.435 : 0.786) + 0.085 * (1 - v) * u
        const [x, y, z, r] = seam(h, t, 0.007)
        const c = i === 0 || i === 24 || j === 0 ? wine : lady || prince ? vermilion : '#87543b'
        return [x, y, z, tint(c, 0.85 + 1.43 * (r - 1))]
      },
      true,
    )
    a.stamp(panel, 0xffffff, 0, 0, 0)
  }
  for (const s of [1, -1]) {
    a.stamp(
      meshGrid(6, 18, (u, v, i) => {
        const t = s * (1.22 - 1.93 * v + (u - 0.5) * 0.548),
          h = 1.415 - 0.345 * v + 0.024 * (u - 0.5)
        const [x, y, z] = seam(Math.min(1.42, h), t, s > 0 ? 0.007 : 0.016)
        return [x, y, z, new C(i === 0 ? rim : i === 1 ? offWhite : i === 6 ? wine : edge)]
      }),
      0xffffff,
      0,
      0,
      0,
    )
  }
  surface(a, 28, 6, (t, j) => {
    const h = 1.019 + j * 0.015 + 0.02 * Math.sin(t - 0.7)
    const [x, y, z] = seam(h, t, 0.016)
    return [x, y, z, new C(!j || j === 5 ? rim : lady ? wine : '#67402d')]
  })
  if (!fisher) {
    for (const s of [-1, 1]) {
      cord(
        a,
        rim,
        [
          [0.024, 1.069, 0.155],
          [0.073 * s, 1.108, 0.169],
          [0.112 * s, 1.054, 0.167],
          [0.023, 1.036, 0.159],
        ],
        0.009,
        9,
        0.8,
      )
      const knots = []
      for (let j = 0; j <= 12; j++)
        knots.push(
          seam(
            1.045 - j * (lady ? 0.046 : 0.056),
            s * (0.022 + 0.028 * j) + Math.sin(j * 0.58) * 0.137,
            0.024,
          ).slice(0, 3),
        )
      cord(a, lady ? pale : rim, knots, 0.008, 17, 0.52)
      const [x, y, z] = knots.at(-1)
      if (special || prince) {
        bead(a, moss, x, y, z, 0.019, 0.026, 0.015)
        a.beam(rim, [x, y, z], [x + 0.011, y - 0.076, z + 0.015], 0.007, slim)
      }
    }
    bead(a, special ? celadon : rim, 0.026, 1.052, 0.169, 0.025, 0.022, 0.017)
  }
}
function sleeve(a, s, colour, lady, special, fisher) {
  const fan = special && s > 0,
    open = lady && !fan && s < 0
  const wrist = fan
    ? [0.166, 1.244, 0.292]
    : open
      ? [-0.479, 1.012, 0.078]
      : fisher
        ? [s * 0.058, 1.051 + s * 0.036, 0.297]
        : [s * 0.076, 1.152 + 0.018 * s, 0.31]
  const elbow = [s * (open ? 0.328 : 0.258), open ? 1.097 : 1.113, 0.053]
  const start = [s * 0.114, 1.304, 0.003]
  const path = new T.CatmullRomCurve3([start, elbow, wrist].map((p) => new V(...p)))
  // Vertical cross sections sag below the forearm. Extend the cuff as
  // a separate folded-back lip, closing it inside a darker silk lining.
  const along = [
    0, 0.1, 0.2, 0.35, 0.45, 0.53, 0.639, 0.745, 0.826, 0.9, 0.934, 0.957, 0.995, 1, 0.99, 0.94,
    0.91, 0.867,
  ]
  const hues = [
    colour,
    colour,
    colour,
    colour,
    colour,
    colour,
    colour,
    colour,
    colour,
    colour,
    moss,
    rim,
    moss,
    moss,
    wine,
    '#592e25',
    '#372321',
    '#321f1d',
  ]
  const frames = along.map((u, j) => {
    const center = path.getPoint(u)
    center.y += 0.037 * Math.sin(Math.min(1, u / 0.31) * Math.PI)
    const yaw = s * (open ? 1.48 : mix(1.37, fan ? -0.316 : -0.68, smooth((u - 0.15) * 1.35)))
    const depth =
      (0.182 + (lady ? 0.262 : 0.162) * Math.sin(u * Math.PI * 0.78) ** 1.5) * (0.8 + 0.2 * u)
    const size = j < 14 ? (j === 0 ? 0.59 : j === 1 ? 0.88 : 1) : [0.91, 0.84, 0.56, 0.1][j - 14]
    return { center, yaw, u, size, depth }
  })
  surface(a, lady ? 20 : 14, frames.length, (t, j) => {
    const { center, yaw, u, size, depth } = frames[j]
    const r = 0.083 + 0.021 * Math.sin(u * Math.PI)
    const fold = 1 + 0.045 * Math.cos(6 * t + 3 * u) + 0.043 * Math.sin(8 * t - 5 * u)
    const d = r * fold * Math.cos(t) * size,
      k = (1 - Math.sin(t)) * 0.5
    const below = k * (depth + 0.11) * size
    const shade = clamp(0.847 + 0.155 * (1 - k) + 1.32 * (fold - 1) - 0.36 * Math.max(0, k - 0.73))
    return [
      center.x + d * Math.cos(yaw) - s * 0.018 * k,
      center.y + 0.094 * size - below * fold,
      center.z - d * Math.sin(yaw) - k * 0.029,
      tint(hues[j], shade),
    ]
  })
  const [x, y, z] = wrist
  const direction = open ? -1 : fan ? 0.31 : -s * 0.62
  const dz = open ? 0.39 : fan ? 0.94 : 0.77,
    dy = open ? -0.236 : fan ? 0.12 : fisher ? 0 : 0.069
  const pt = (l, spread = 0, rise = 0) => [
    x + direction * l + spread * dz,
    y + dy * l + rise,
    z + dz * l - spread * direction,
  ]
  const angle = Math.atan2(direction, dz)
  const skin = lady ? '#f5cda5' : '#c79167'
  bead(a, skin, ...pt(0.033), 0.034, 0.021, 0.057, angle, -dy)
  if (fan || fisher) {
    for (let k = 0; k < 4; k++)
      cord(
        a,
        skin,
        [
          pt(0.064, (k - 1.5) * 0.015),
          pt(0.085, (k - 1.5) * 0.015, 0.005),
          pt(0.088, (k - 1.5) * 0.015, -0.018),
          pt(0.073, (k - 1.5) * 0.015, -0.033),
        ],
        0.008,
        5,
        0.7,
      )
    bead(a, skin, ...pt(0.065, -0.015, 0.016), 0.025, 0.011, 0.013, angle + 0.376)
  } else if (open) {
    for (let k = 0; k < 4; k++)
      cord(
        a,
        skin,
        [
          pt(0.051, (k - 1.5) * 0.014),
          pt(0.085, (k - 1.5) * 0.016, -0.007),
          pt(0.127 - 0.009 * Math.abs(k - 1), (k - 1.5) * 0.02, -0.017 - 0.006 * k),
        ],
        0.0076,
        5,
        0.45,
      )
    bead(a, skin, ...pt(0.048, 0.031, 0.003), 0.01, 0.011, 0.027, angle + 0.64)
  } else bead(a, skin, ...pt(0.073), 0.034, 0.024, 0.038, angle, 0.12)
}
function plumage(a) {
  const stem = [0.438, 1.515, 0.35],
    disc = '#938350'
  a.beam('#644630', [0.007, 1.057, 0.365], stem, 0.011)
  a.beam(rim, [0.27, 1.337, 0.361], stem, 0.013)
  for (const s of [-1, 1]) {
    const sand = s === 1 ? '#a44a32' : '#c88f4f'
    const theta = s > 0 ? 0.465 : 0.972
    const feather = meshGrid(9, 20, (u, t, i, j) => {
      const d = 0.049 + 0.387 * t,
        w = (u - 0.5) * 0.121 * Math.sin(Math.PI * t) ** 0.762
      const y = d * Math.cos(theta) + w * Math.sin(theta),
        x = d * Math.sin(theta) - w * Math.cos(theta)
      const c = i === 4 ? rim : j % 3 === 0 ? tint(sand, 0.82) : new C(sand)
      return [
        stem[0] + x,
        stem[1] + y,
        stem[2] - 0.027 - 0.093 * t + 0.022 * Math.sin(u * Math.PI),
        c,
      ]
    })
    a.stamp(feather, 0xffffff, 0, 0, 0)
  }
  bead(a, wine, ...stem, 0.115, 0.114, 0.016)
  for (const [i, c] of [rim, disc, '#615737', rim].entries()) {
    const r = [0.11, 0.098, 0.039, 0.019][i]
    bead(a, c, stem[0], stem[1], stem[2] + 0.008 * i + 0.012, r, r, 0.009)
  }
  for (let i = 0; i < 6; i++) {
    const u = (TAU * i) / 6
    bead(
      a,
      '#c5a964',
      stem[0] + 0.072 * Math.sin(u),
      stem[1] + 0.072 * Math.cos(u),
      0.379,
      0.012,
      0.02,
      0.005,
      0,
      0,
      -u,
    )
  }
}
// Sweep several narrow, double-edged ribbons. Adjacent strips share a breeze
// but retain their individual twist and phase. No new buffer per frame.
function shawl(a, travelling) {
  const n = 40,
    m = 6
  const strips = [
    ['#a6402a', -0.21, 1.109, 0.6, 0.06, 1.95],
    ['#c19459', -0.34, 1.139, -0.27, 0.102, 2.51],
    ['#b08045', 0.174, 1.245, -0.35, 0.128, 2.37],
    ['#758269', 0.18, 1.214, -0.21, 0.052, 2.61],
    [offWhite, 0.095, 0.963, -0.61, 0.088, 2.92],
    ['#b84931', 0.11, 0.935, -0.57, 0.044, 2.5],
  ]
  const positions = [],
    colors = [],
    faces = [],
    inputs = []
  for (let j = 0; j < strips.length; j++) {
    const [c, x, y, dy, thickness, len] = strips[j],
      side = x < 0 ? -1 : 1
    const start = positions.length / 3
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        u = 1 - Math.cos(t * Math.PI * 0.5),
        twist = 0.328 * Math.sin(8 * t + j * 0.49) + t * 0.12
      const span = thickness * (1.14 - 0.12 * t) * (1 - 0.752 * smooth((t - 0.839) * 6.2))
      const h =
        y +
        dy * t -
        0.21 * Math.sin(Math.PI * t) +
        (0.148 + 0.035 * (j % 3)) * Math.sin(t * 7.64 + j * 0.38) * Math.sin(Math.PI * t)
      for (let k = 0; k <= m; k++) {
        const q = (k / m - 0.5) * span
        positions.push(
          x + side * (0.213 * Math.sin(t * 3.7) + u * 0.38) + 0.7 * u * 0.76 + q * Math.sin(twist),
          h + q * Math.cos(twist) + 0.286 * u,
          0.065 - len * t * (travelling ? 0.742 : 1) + q * 0.28,
        )
        const col = tint(
          k === 0 || k === m ? wine : k === 1 ? rim : c,
          0.93 + 0.103 * Math.sin((k * Math.PI) / m),
        )
        colors.push(col.r, col.g, col.b)
        inputs.push(t, j)
        if (k < m && i < n) {
          const l = start + i * (m + 1) + k
          faces.push(l, l + 1, l + m + 1, l + m + 1, l + 1, l + m + 2)
        }
      }
    }
  }
  const g = geo(positions, faces, colors),
    mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  g.boundingSphere.radius += 0.295
  const mesh = new T.Mesh(g, mat)
  mesh.applyMatrix4(a.frame)
  mesh.castShadow = true
  a.scene.add(mesh)
  const pos = g.attributes.position,
    original = pos.array.slice()
  let last = -1
  a.animate.push((t) => {
    if (t - last < 0.029 && t > last) return
    last = t
    for (let i = 0; i < pos.count; i += m + 1) {
      const u = inputs[2 * i],
        phase = inputs[2 * i + 1],
        dy = u * 0.137 * Math.sin(u * 7.94 - 1.83 * t + phase * 0.428),
        dx = u * 0.108 * Math.cos(5 * u + t * 0.997 + phase * 0.275)
      for (let k = i; k <= i + m; k++) pos.setXY(k, original[k * 3] + dx, original[k * 3 + 1] + dy)
    }
    pos.needsUpdate = true
    g.computeVertexNormals()
  })
}
export function person(a, x, y, z, yaw, colour, pose = 'scholar', height = 1) {
  const special = pose === 'goddess' || pose === 'passenger',
    lady = special || pose === 'attendant',
    fisher = pose === 'fisher',
    prince = pose === 'prince'
  const skin = lady ? '#f5cda5' : '#d8a37a'
  const coat = prince ? '#b55e43' : special ? offWhite : colour
  a.under(
    x,
    y,
    z,
    yaw,
    () => {
      robe(a, coat, lady, special, prince, fisher)
      for (const s of [-1, 1]) sleeve(a, s, coat, lady, special, fisher)
      if (special) {
        plumage(a)
        if (pose === 'goddess') shawl(a, height < 1.12)
      }
      const dx = special ? 0.041 : 0
      lathe(
        a,
        [
          [1.395, 0.079, 0.061, dx, 0.002, moss],
          [1.41, 0.077, 0.062, dx, 0.002, moss],
          [1.421, 0.071, 0.059, dx, 0.002, pale],
          [1.426, 0.069, 0.058, dx, 0.003, pale],
          [1.427, 0.064, 0.058, dx, 0.006],
          [1.472, 0.049, 0.051, dx, 0.005],
          [1.516, 0.047, 0.045, dx, 0.015],
          [1.561, 0.051, 0.036, dx, 0.018],
        ],
        skin,
        18,
      )
      const frame = a.frame
      const turn = special
        ? 0.29
        : fisher
          ? -0.26
          : prince
            ? 0.175
            : Math.sin(x * 43 + z * 0.593) * 0.21
      const head = new T.Matrix4().makeRotationFromEuler(
        new T.Euler(special ? 0.131 : 0.079, turn, special ? -0.105 : turn * 0.08, 'YXZ'),
      )
      head.setPosition(special ? 0.045 : 0, 1.487, 0.021)
      a.frame = frame.clone().multiply(head)
      face(a, lady, skin, special, prince, fisher)
      a.frame = frame
      if (fisher) {
        a.beam('#6f4b2d', [0.08, 0.995, 0.266], [-0.777, 2.54, 1.345], 0.014, slim)
        cord(
          a,
          '#d8ca97',
          [
            [-0.777, 2.54, 1.345],
            [-1.039, 1.04, 1.599],
            [-1.182, -0.326, 1.764],
          ],
          0.002,
          6,
          0.987,
        )
      }
    },
    height,
  )
}
