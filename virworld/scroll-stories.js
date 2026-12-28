// Small groups of travellers, fishing boats and the continuous narrative of the
// Ode. Faces, ornaments, fabrics, curved hulls and spars are all 3D geometry.
import * as T from './vendor/three.module.js'
import { Atelier, pieces, randomSource, meshGrid, TAU } from './scroll-maker.js'
import { lantern } from './scroll-town.js'
import { person } from './scroll-figures.js'
const hair = '#241e20',
  silk = '#f6dca8',
  red = '#a8372a',
  gold = '#deb159',
  jade = '#387067',
  green = '#697448',
  blue = '#365265',
  timber = '#633b27',
  pine = '#a57143'
const { square, slim } = pieces
const parasol = new T.ConeGeometry(1, 0.48, 16)
function umbrella(a, x, z, y = 2.42, c = red) {
  a.cylinder(timber, x, y * 0.5, z, 0.029, y, 0.029)
  a.stamp(parasol, c, x, y, z, 1.186, 1, 1.186)
  for (let j = 0; j < 16; j++) {
    const angle = (j * TAU) / 16,
      u = x + 1.17 * Math.cos(angle),
      v = z + 1.17 * Math.sin(angle)
    a.beam(gold, [x, y + 0.25, z], [u, y - 0.23, v], 0.013)
    a.beam(silk, [u, y - 0.24, v], [u, y - 0.415, v], 0.017, slim)
  }
  a.cylinder(gold, x, y + 0.27, z, 0.055, 0.18, 0.055)
}
function hull(a, w, d, h, accent) {
  const f = (u, t) => {
    const r = Math.pow(Math.abs(t), 3.37)
    return [u * w * 0.5 * (1 - 0.83 * r), h * (0.02 + 0.61 * r), d * 0.5 * t]
  }
  a.stamp(
    meshGrid(6, 31, (u, v) => f(u * 2 - 1, v * 2 - 1)),
    pine,
    0,
    0.016,
    0,
  )
  for (const s of [-1, 1]) {
    const skin = meshGrid(30, 5, (u, v) => {
      const t = u * 2 - 1,
        p = f(s, t)
      return [p[0] * (1 - v ** 2 * 0.49), p[1] - h * v, p[2] * (1 - 0.128 * v)]
    })
    a.stamp(skin, timber, 0, 0, 0)
    for (let i = 0; i < 20; i++) {
      const u = i / 10 - 1,
        start = f(s, u),
        end = f(s, u + 0.1)
      a.beam(accent, start, end, w * 0.043, square, 0.181 * h)
      if (i % 2 === 0)
        a.beam(
          timber,
          start,
          [start[0] * 0.81, start[1] - h * 0.61, start[2] * 0.93],
          0.093 * h,
          square,
        )
    }
    a.box(accent, 0, h * 0.34, s * d * 0.5, w * 0.19, 0.71 * h, 0.144)
  }
  for (let j = -6; j <= 6; j++)
    a.box(
      '#744427',
      0,
      h * (0.032 + 0.61 * Math.abs(j * 0.09) ** 3.37) + 0.016,
      d * j * 0.045,
      w * (0.94 - j * j * 0.003),
      0.02,
      0.036,
    )
}
function floating(p, x, z, bearing, w, d, h, build) {
  const group = new T.Group()
  group.position.set(x, h, z)
  group.rotation.y = bearing
  const a = new Atelier(group, p.work.sky)
  build(a)
  a.done()
  p.work.scene.add(group)
  p.work.lamps.push(...a.lamps)
  p.work.animate.push(...a.animate, (t) => {
    group.position.y = h + 0.043 * Math.sin(1.25 * t + x)
    group.rotation.z = 0.015 * Math.cos(1.31 * t + z)
  })
  p.waterObjects.push({ x, z, w, d, bearing })
}
function skiff(p, side, z, offset, sail = false) {
  const x = p.point(side, z, -offset),
    bearing = side * 0.218
  floating(p, x, z, bearing, 1.93, 8.2, 0.092, (a) => {
    hull(a, 1.84, 8.2, 0.89, timber)
    if (sail) {
      a.cylinder(timber, 0, 3.21, -0.76, 0.083, 6.72, 0.083)
      const cloth = meshGrid(18, 16, (u, v) => [
        u * 2.94 - 1.38,
        0.92 + v * 5.08,
        -0.68 + 0.47 * Math.sin(Math.PI * u) * Math.sin(v * 2.6 + 0.15),
      ])
      a.stamp(cloth, '#dec8a0', 0, 0, 0)
      for (let i = 0; i < 6; i++) a.box(pine, 0, 0.92 + i * 1.016, -0.688, 3.17, 0.05, 0.055)
      a.beam(inkColour, [0, 6.51, -0.76], [0, 0.52, 3.74], 0.018)
    } else {
      a.stamp(
        meshGrid(18, 5, (u, v) => [
          0.807 * Math.cos(u * Math.PI),
          0.22 + 1.123 * Math.sin(u * Math.PI),
          v * 3.3 - 2.14,
        ]),
        '#946c42',
        0,
        0,
        0,
      )
      for (const at of [-2.1, -1.1, 0, 1.15])
        a.rope(
          timber,
          [
            [-0.818, 0.134, at],
            [-0.655, 0.93, at],
            [0, 1.38, at],
            [0.655, 0.93, at],
            [0.818, 0.134, at],
          ],
          0.052,
          14,
        )
    }
    person(a, 0, 0.074, 2.34, 0.27, blue, 'fisher', 0.96)
    a.beam(pine, [-0.85, 0.126, 3.3], [1.97, 1.47, 0.59], 0.061)
  })
}
const inkColour = '#483729'
// Pavilion boat. Ground the canopies in ribs, a timber ridge and two hinged
// lattice panels rather than painting a flat sail across each end of the deck.
function ship(p) {
  const x = p.point(1, -55, -12.4)
  floating(p, x, -55, -0.23, 5.4, 17.8, 0.59, (a) => {
    hull(a, 5.4, 17.8, 1.75, red)
    const rose = '#a1492e',
      umber = '#513023',
      gilt = '#d19754',
      sky = '#566e62',
      linen = '#dbb16d'
    a.box('#b47b4e', 0, 1.28, 0, 4.22, 2.456, 9.78)
    a.box(timber, 0, 2.58, 0, 4.96, 0.301, 10.14)
    a.box(pine, 0, 2.756, 0, 4.73, 0.088, 10.03)
    const arch = (u, t) => [
      2.599 * u,
      5.361 + 0.997 * (1 - Math.abs(u)) - 0.211 * Math.cos(1.31 * u) + 0.33 * t * t,
      5.363 * t,
    ]
    const roof = meshGrid(32, 36, (u, v, i, j) => {
      let c =
        j % 12 === 0 || i === 16
          ? gilt
          : j % 12 === 1
            ? '#815235'
            : Math.sin(37 * u) > 0
              ? '#9f6139'
              : '#a7693d'
      return [...arch(u * 2 - 1, v * 2 - 1), new T.Color(c)]
    })
    a.stamp(roof, 0xffffff, 0, 0, 0)
    const spine = []
    for (let j = 0; j < 9; j++) spine.push(arch(0, j / 4 - 1))
    a.rope(umber, spine, 0.091, 18)
    for (const s of [-1, 1]) {
      const eaves = []
      for (let i = 0; i < 9; i++) eaves.push(arch(s, i / 4 - 1))
      a.rope(rose, eaves, 0.072, 17)
      // Cabin casements and split bamboo blinds.
      for (let i = -3; i <= 3; i++) {
        const z = i * 1.551
        a.box(timber, s * 2.153, 1.28, z, 0.163, 2.367, 0.145)
        a.box(gilt, s * 2.19, 2.295, z, 0.201, 0.087, 0.232)
        a.box(rose, s * 2.197, 0.214, z, 0.214, 0.194, 0.172)
        if (i === 3) break
        const mid = z + 0.776
        a.box(hair, s * 2.113, 1.359, mid, 0.061, 0.937, 1.209)
        a.box(pine, s * 2.173, 0.862, mid, 0.214, 0.089, 1.29)
        for (const side of [-1, 1]) {
          a.box(gilt, s * 2.162, 1.376, mid + side * 0.587, 0.069, 1.022, 0.046)
          a.box(sky, s * 2.152, 1.322, mid + side * 0.259, 0.076, 0.785, 0.437)
        }
        for (let j = -2; j <= 2; j++)
          a.box(umber, s * 2.187, 1.35, mid + 0.205 * j, 0.038, 0.887, 0.03)
        for (let j = 0; j < 3; j++)
          a.box(timber, s * 2.194, 1.095 + j * 0.217, mid, 0.045, 0.033, 1.158)
        for (let j = 0; j < 3; j++)
          a.box(linen, s * 2.217, 1.792 - 0.061 * j, mid, 0.052, 0.043, 1.257)
        a.box(rose, s * 2.138, 0.501, mid, 0.086, 0.453, 1.234)
        a.box(gilt, s * 2.197, 0.505, mid, 0.026, 0.234, 0.234, 0, Math.PI / 4)
        // Scalloped paint along the waterline follows the narrowing hull.
        const scallop = meshGrid(10, 3, (u, v) => {
          const k = mid + 1.477 * (u - 0.5),
            fall = Math.pow(Math.abs(k / 8.9), 3.37)
          const drop = (0.09 + 0.34 * Math.sin(u * Math.PI)) * v
          return [s * (2.726 * (1 - 0.83 * fall) - 0.119 * drop), -0.016 + 0.984 * fall - drop, k]
        })
        a.stamp(scallop, linen, 0, 0, 0)
      }
      for (const y of [0.818, 1.96, 2.214, 2.442])
        a.box(y < 2 ? timber : rose, s * 2.172, y, 0, 0.141, 0.077, 9.79)
      for (let j = -5; j <= 5; j++) {
        const z = j * 0.975
        a.box(red, s * 2.285, 3.209, z, 0.092, 0.978, 0.092)
        a.box(gilt, s * 2.285, 3.736, z, 0.116, 0.095, 0.116)
        if (j % 2 === 0 || j === -5 || j === 5) {
          a.box(rose, s * 1.99, 4.171, z, 0.134, 2.847, 0.148)
          a.box(gilt, s * 1.99, 5.215, z, 0.206, 0.102, 0.212)
          a.beam(timber, [s * 1.99, 4.913, z], [s * 1.454, 5.64, z], 0.064, square)
        }
      }
      for (const y of [2.753, 2.938, 3.177, 3.659]) {
        a.box(y === 3.177 || y === 2.753 ? gilt : red, s * 2.278, y, 0, 0.124, 0.079, 10.079)
        a.box(rose, 0, y, s * 4.868, 4.626, 0.082, 0.093)
      }
      for (let j = 0; j < 4; j++) {
        const drape = meshGrid(27, 5, (u, v) => {
          const t = (j + u) / 2 - 1
          const folds = Math.cos(12 * Math.PI * u)
          const c = new T.Color('#7c402d').multiplyScalar(1.264 + folds * 0.291)
          return [
            s * (2.56 + 0.053 * folds - 0.117 * v),
            arch(s, t)[1] - 0.074 - v * (0.469 - 0.162 * Math.sin(Math.PI * u)),
            5.322 * t,
            c,
          ]
        })
        a.stamp(drape, 0xffffff, 0, 0, 0)
      }
      for (let j = 0; j <= 6; j++) a.box(rose, (j - 3) * 0.679, 3.202, s * 4.884, 0.085, 0.89, 0.1)
      a.rope(umber, [arch(-1, s), arch(-0.34, s), arch(0, s), arch(0.34, s), arch(1, s)], 0.062, 14)
      for (const b of [-1, 1]) {
        a.box(timber, b * 1.466, 1.227, s * 4.927, 0.113, 2.48, 0.095)
        a.box(umber, b * 0.651, 1.366, s * 4.925, 1.178, 1.92, 0.087)
        a.box(sky, b * 0.651, 1.362, s * 4.986, 1.039, 1.742, 0.078)
        for (let m = -2; m <= 2; m++)
          a.box(umber, b * 0.651 + m * 0.211, 1.566, s * 5.027, 0.043, 1.14, 0.042)
        for (let m = 0; m < 5; m++)
          a.box(pine, b * 0.651, 1.069 + m * 0.257, s * 5.053, 1.097, 0.041, 0.045)
        a.box(rose, b * 0.651, 0.719, s * 5.038, 1.067, 0.512, 0.044)
        a.box(gilt, b * 0.098, 1.29, s * 5.095, 0.05, 0.191, 0.066)
        a.beam(timber, [b * 1.718, 1.925, s * 4.953], [b * 2.157, 4.331, s * 8.13], 0.066, square)
        lantern(a, b * 1.864, 4.78, s * 4.177, 1.212)
      }
      // The bent screens at bow and stern have a raised central spine.
      function screen(u, v) {
        return [
          u * (1.729 + v * 0.467),
          2.12 + v * 2.203 + (1 - Math.abs(u)) * 0.467 - 0.25 * Math.sin(v * Math.PI),
          s * (5.06 + v * 3.143),
        ]
      }
      a.stamp(
        meshGrid(24, 14, (u, v, i, j) => [
          ...screen(u * 2 - 1, v),
          new T.Color(s === 1 ? linen : '#996342'),
        ]),
        0xffffff,
        0,
        0,
        0,
      )
      for (let i = 0; i <= (s === 1 ? 4 : 14); i++) {
        const t = (2 * i) / (s === 1 ? 4 : 14) - 1
        const sticks = []
        for (let j = 0; j <= 5; j++) sticks.push(screen(t, j / 5))
        a.rope(i % 2 ? pine : timber, sticks, 0.043, 9, 4)
      }
      for (let i = 0; i <= (s === 1 ? 7 : 2); i++) {
        const k = i / (s === 1 ? 7 : 2)
        for (const b of [-1, 1])
          a.beam(
            timber,
            screen(b, k),
            screen(-0.092 * b, k),
            i === 0 || k === 1 ? 0.063 : 0.03,
            square,
          )
      }
      for (const q of [-1, 1]) {
        const u = screen(q, 1),
          v = screen(0, 1)
        a.beam(timber, u, [-q * 0.239, v[1] + 0.05, v[2]], 0.097, square)
      }
      a.box(rose, 0, 1.069, s * 8.81, 1.201, 0.176, 0.274)
    }
    person(a, -1.639, 2.805, 1.04, -1.644, silk, 'passenger', 1.063)
    person(a, -1.718, 2.805, -0.043, -1.452, '#c3825b', 'attendant', 0.994)
    person(a, -1.558, 2.805, -1.465, -1.247, green, 'attendant', 0.973)
    person(a, 0.827, 2.805, -1.625, -0.57, red)
  })
  p.work.roofs.push({ x, z: -55, w: 7.9, d: 19, h: 8.01, type: 'vessel' })
}
// Six harnessed, antlered figures draw the covered car. A tapered series of
// ellipses gives each neck a curved ridge, a dark back and a pale underside.
function dragon(a, s, k) {
  const c = ['#a44731', '#667253', '#ad5237'][k],
    crest = '#a43b27',
    straw = '#d49851'
  const phase = 1.43 * k + s * 0.53
  const at = (t) => {
    const u = t * t * (3 - 2 * t)
    return [
      s * (0.29 + k * 0.24 + u * (0.21 + k * 0.491) + 0.103 * Math.sin(7 * t + phase)),
      -0.041 +
        0.324 * Math.sin(2.64 * Math.PI * t + phase) * Math.sin(Math.PI * t) +
        (1.22 - 0.313 * k) * t * t +
        0.097 * s,
      1.29 + t * (5.83 - 0.235 * k + s * 0.125),
    ]
  }
  const skin = meshGrid(
    14,
    42,
    (u, t, i, j) => {
      const [x, y, z] = at(t),
        theta = TAU * u
      const r =
        (0.111 + 0.069 * Math.sin(t * Math.PI) ** 2 + 0.026 * Math.cos(2 * t * Math.PI)) *
        (0.7 + 0.3 * Math.sin(t * Math.PI))
      const tint = new T.Color(
        i === 0 || i === 14
          ? straw
          : i < 4 || i > 10
            ? c
            : i === 4 || i === 10
              ? '#684234'
              : '#e9b768',
      )
      tint.multiplyScalar(j % 2 ? 0.88 : 1)
      return [x + Math.sin(theta) * r, y + Math.cos(theta) * r * 1.19, z, tint]
    },
    true,
  )
  a.stamp(skin, 0xffffff, 0, 0, 0)
  const thick = at(0.48),
    snout = at(1)
  a.rope(
    gold,
    [
      [s * 0.62, 0.53, 0.781],
      [s * (0.713 + 0.36 * k), 0.372, 2.289],
      [thick[0], thick[1] + 0.18, thick[2]],
      [snout[0], snout[1] - 0.14, snout[2]],
    ],
    0.012,
    20,
  )
  for (let i = 0; i < 9; i++) {
    const [x, y, z] = at(0.27 + i * 0.081)
    a.beam(crest, [x, y + 0.104, z], [x, y + 0.316, z - 0.158], 0.055, slim, 0.024)
  }
  a.under(...snout, s * 0.182, () => {
    a.oval(c, 0, 0, 0, 0.16, 0.183, 0.284)
    a.oval('#b18c57', 0, 0.039, 0.209, 0.117, 0.104, 0.218)
    a.oval('#cfaf77', 0, 0.061, 0.37, 0.129, 0.066, 0.081)
    a.oval('#492521', 0, -0.031, 0.26, 0.096, 0.025, 0.149)
    a.oval('#dab671', 0, -0.067, 0.22, 0.104, 0.033, 0.184)
    for (const j of [-1, 1]) {
      a.oval('#fae6ae', 0.125 * j, 0.064, 0.097, 0.039, 0.046, 0.074)
      a.oval(inkColour, 0.152 * j, 0.061, 0.112, 0.026, 0.037, 0.037)
      a.oval('#67361f', 0.078 * j, 0.104, 0.38, 0.022, 0.016, 0.023)
      a.beam(crest, [0.112 * j, 0.098, 0.219], [0.18 * j, 0.168, -0.221], 0.04, slim)
      a.rope(
        straw,
        [
          [0.08 * j, 0.137, 0],
          [0.132 * j, 0.21, -0.14],
          [0.19 * j, 0.316, -0.305],
          [0.273 * j, 0.38, -0.494],
        ],
        0.022,
        11,
      )
      a.beam(gold, [0.148 * j, 0.24, -0.209], [0.215 * j, 0.433, -0.247], 0.019, slim)
      a.rope(
        '#ab7141',
        [
          [j * 0.097, 0.018, 0.35],
          [j * 0.211, -0.084, 0.268],
          [j * 0.262, -0.161, 0.078],
          [j * 0.335, -0.129, -0.117],
        ],
        0.009,
        12,
      )
      a.beam('#e1c188', [j * 0.082, -0.026, 0.31], [j * 0.091, -0.108, 0.34], 0.014, slim)
      for (let i = 0; i < 4; i++)
        a.beam(
          i % 2 ? crest : gold,
          [0.122 * j, 0.052 - 0.06 * i, -0.025],
          [j * 0.161, 0.109 - 0.043 * i, -0.39 - 0.03 * i],
          0.047,
          slim,
        )
    }
  })
}
function standard(a, s) {
  // Shallow, arched standards with vermilion borders and loose tail strips.
  a.beam(timber, [s * 0.683, 0.173, -0.924], [s * 1.398, 2.96, -3.815], 0.032)
  a.oval(gold, s * 1.4, 2.97, -3.82, 0.084, 0.115, 0.084)
  a.stamp(
    meshGrid(8, 24, (u, t, i, j) => {
      const h = 1.935 + 1.003 * t - (1 - u) * 1.007
      return [
        s * (0.925 + t * 0.44 + 0.083 * Math.sin(4.85 * t + u)),
        h,
        -2.83 - t * 0.99 + (1 - u) * 0.02 + 0.037 * Math.sin(6.84 * t + u),
        new T.Color(
          i === 7 || i === 1 ? red : i === 0 || i === 8 || j % 4 === 0 ? pine : '#edb257',
        ),
      ]
    }),
    0xffffff,
    0,
    0,
    0,
  )
  for (let j = 0; j < 3; j++) {
    const c = j === 1 ? red : gold
    a.stamp(
      meshGrid(3, 22, (u, t) => [
        s * (1.38 + t * 0.429 + 0.081 * Math.cos(t * 8 + j)),
        2.23 +
          j * 0.302 +
          0.207 * (u - 0.5) * (1 - 0.866 * t) +
          0.215 * Math.sin(6.2 * t + j * 0.5) +
          0.19 * t,
        -3.81 - 1.93 * t,
      ]),
      c,
      0,
      0,
      0,
    )
  }
}
function cloudChariot(p) {
  const x = p.point(1, -9, -11)
  const car = new T.Group()
  p.work.scene.add(car)
  car.position.set(x, 3.95, -9)
  car.rotation.y = 0.117
  const a = new Atelier(car, p.work.sky)
  a.box(timber, 0, -0.046, 0, 2.133, 0.212, 3.283)
  a.box(red, 0, 0.08, 0, 2.168, 0.072, 3.357)
  a.box(gold, 0, -0.111, 0, 2.161, 0.063, 3.32)
  for (const s of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      a.box(red, s * 1.037, 0.32, i * 0.518, 0.081, 0.488, 0.054)
      if (i === 3) continue
      a.box('#924831', s * 1.034, 0.285, (i + 0.5) * 0.518, 0.059, 0.317, 0.494)
      a.box(gold, s * 1.073, 0.29, (i + 0.5) * 0.518, 0.018, 0.137, 0.137, 0, Math.PI / 4)
    }
    a.box(gold, s * 1.049, 0.128, 0, 0.092, 0.042, 3.253)
    a.box('#b63828', s * 1.045, 0.522, 0, 0.131, 0.089, 3.246)
    a.box(red, 0, 0.28, s * 1.543, 2.045, 0.324, 0.1)
    a.box(gold, 0, 0.465, s * 1.547, 2.134, 0.049, 0.15)
    a.beam('#772817', [s * 1.008, 0.407, 0.341], [s * 0.918, 0.454, 2.156], 0.061)
    a.beam(pine, [s * 0.67, 0.208, -0.773], [s * 0.67, 2.721, -0.773], 0.039)
    standard(a, s)
    for (let j = 0; j < 3; j++) dragon(a, s, j)
  }
  person(a, -0.348, 0.115, -0.14, -0.891, silk, 'goddess', 1)
  person(a, 0.37, 0.117, 0.623, -0.362, '#d39e70', 'attendant', 0.938)
  // Domed canopy, two crossed bands, radial ribs, hanging fringe and finial.
  const cap = meshGrid(48, 11, (u, v, i, j) => {
    const t = u * TAU,
      r = 1.403 * v
    const col =
      i % 6 === 0 ? '#81412b' : j < 2 ? red : j > 9 ? '#476653' : j === 9 ? gold : '#e2aa57'
    return [r * Math.cos(t), 2.873 - 0.351 * v * v, -0.188 + r * Math.sin(t), new T.Color(col)]
  })
  a.stamp(cap, 0xffffff, 0, 0, 0)
  for (let i = 0; i < 48; i++) {
    const t = (i * TAU) / 48,
      rx = 1.36 * Math.sin(t),
      rz = 1.36 * Math.cos(t) - 0.188
    a.beam(
      i % 4 ? gold : red,
      [rx, 2.542, rz],
      [rx, 2.351 - 0.058 * Math.cos(8 * t), rz],
      0.019,
      slim,
    )
  }
  const capPin = [0, 3.051, -0.188]
  a.cylinder(red, ...capPin, 0.029, 0.402, 0.029)
  a.cylinder('#ce8041', 0, 3.15, -0.188, 0.254, 0.083, 0.254)
  a.cylinder(gold, 0, 3.212, -0.188, 0.036, 0.14, 0.255)
  a.oval(red, 0, 3.301, -0.188, 0.055, 0.064, 0.055)
  a.done()
  p.work.animate.push(...a.animate, (t) => {
    car.position.y = 3.82 + 0.236 * Math.sin(t * 0.69)
    car.position.x = x + 0.416 * Math.cos(t * 0.452)
    car.rotation.z = 0.027 * Math.sin(0.68 * t)
    car.rotation.x = 0.022 * Math.cos(0.417 * t)
  })
}
// Keep the body just above the wave crest. The moving ribbon shares this
// transform. The reflected image is distorted by the same wake as the shore.
function waterFigure(p, x, z, turn, coat, leading) {
  const root = new T.Group()
  p.work.scene.add(root)
  const workshop = new Atelier(root, p.work.sky)
  person(workshop, 0, 0, 0, 0, coat, leading ? 'goddess' : 'attendant', leading ? 1.26 : 1)
  workshop.done()
  p.ripples.push(new T.Vector2(x, z))
  p.work.animate.push(...workshop.animate, (t) => {
    const phase = x + z * 0.145 + t * 0.821
    root.position.set(
      x + 0.043 * Math.sin(phase),
      -0.235 + 0.066 * Math.cos(phase),
      z + 0.067 * Math.cos(phase * 0.76),
    )
    root.rotation.set(
      0.023 * Math.sin(phase),
      turn + 0.083 * Math.sin(phase * 0.586),
      0.024 * Math.cos(phase),
    )
  })
}
function pilgrims(p) {
  const { spots, config, work: a, point } = p
  const l = spots[0],
    middle = spots[1],
    r = spots[2]
  const portrait = (x, z, angle, tone, pose, size = 1) => {
    person(a, x, 0.186, z, angle, tone, pose, size)
    a.block(x, 1, z, 0.52, 1.88, 0.47)
    p.keepOut.push({ x, z, w: 1.21, d: 1.21 })
  }
  if (config.id === 'luoshen') {
    for (let i = 0; i < 7; i++) {
      const x = l.x - 1.29 - (i % 3) * 0.89,
        z = l.z - 2.68 - Math.floor(i / 3) * 0.96
      portrait(
        x,
        z,
        1.3,
        ['#a4583d', '#767964', '#cfaa78', '#955d44', '#604f49', '#7e7965', '#dbc39b'][i],
        'scholar',
        0.969 + (i % 3) * 0.043,
      )
    }
    umbrella(a, l.x - 2.147, l.z - 3.07, 2.78, '#96562f')
    portrait(l.x + 0.14, l.z - 2.66, 1.27, red, 'prince', 1.135)
    for (const [x, z, turn] of [
      [point(-1, 98, -3.6), 98, -1.46],
      [middle.x + 3.87, 25, -0.95],
    ]) {
      waterFigure(p, x, z, turn, silk, true)
      p.waterObjects.push({ x, z, w: 1.1, d: 1.1, bearing: 0 })
    }
    for (const s of [-1, 1]) {
      const x = middle.x + 3.31 + s * 2.83,
        z = 22.47
      waterFigure(p, x, z, -0.34, s < 0 ? red : jade, false)
      p.waterObjects.push({ x, z, w: 0.86, d: 0.89, bearing: 0 })
    }
    for (let i = 0; i < 3; i++)
      portrait(r.x + 1.96 - i * 1.14, r.z + 2.54, -1.54, [red, green, blue][i], 'scholar')
    ship(p)
    cloudChariot(p)
  } else if (config.id === 'jiangshan') {
    portrait(l.x, l.z - 4.47, 1.38, silk, 'scholar')
    portrait(l.x - 1.31, l.z - 5.32, 0.84, blue, 'scholar')
    portrait(point(-1, -39, 1.64), -39, 0.63, green, 'fisher')
    portrait(point(1, -78, 7), -78, -1.45, red, 'scholar')
    skiff(p, -1, 53, 9)
    skiff(p, 1, 68, 15, true)
    skiff(p, -1, -86, 14, true)
    skiff(p, 1, -135, 9)
    skiff(p, -1, 126, 10, true)
  } else if (config.id === 'fuchun') {
    portrait(l.x - 0.56, l.z - 5.86, 1.46, blue, 'scholar')
    portrait(point(1, -95, 2.1), -95, -1.165, green, 'fisher')
    skiff(p, -1, 39, 19)
    skiff(p, 1, -54, 13)
    skiff(p, -1, -96, 17)
    skiff(p, 1, 89, 8)
    const x = point(1, 16, -6.17)
    for (let i = 0; i < 14; i++) {
      const len = 5.87 + (i % 4) * 0.15
      a.cylinder(pine, x + (i - 6.5) * 0.172, -0.342, 16, 0.087, len, 0.087, 0, Math.PI / 2)
    }
    for (const dz of [-1.74, 1.74]) a.box(timber, x, -0.231, 16 + dz, 2.48, 0.081, 0.168)
    person(a, x, -0.212, 16, -1.41, '#8f623e', 'fisher', 1)
    p.waterObjects.push({ x, z: 16, w: 2.61, d: 6.51, bearing: 0 })
  }
}
function flight(p) {
  const group = new T.Group(),
    m = new T.MeshLambertMaterial({ color: '#e2ded5', side: T.DoubleSide })
  const m2 = new T.MeshLambertMaterial({ color: '#212122', side: T.DoubleSide })
  const rng = randomSource(811)
  const wingGeo = meshGrid(4, 2, (u, v) => [
    u * 0.71,
    0.13 * Math.sin(Math.PI * u),
    u * 0.53 + (0.081 + 0.34 * Math.sin(u * Math.PI)) * (v - 0.42),
  ])
  const birds = []
  for (let i = 0; i < 18; i++) {
    const b = new T.Group(),
      wings = []
    const [x, y, z] = [rng() * 18 - 9, rng() * 5, rng() * 15 - 7]
    b.position.set(x, y, z)
    const body = new T.Mesh(new T.SphereGeometry(0.084, 8, 6), i % 3 ? m : m2)
    body.scale.z = 3.42
    b.add(body)
    for (let k = 0; k < 2; k++) {
      const u = new T.Mesh(wingGeo, i % 3 ? m : m2)
      u.scale.x = k ? 1 : -1
      wings.push(u)
      b.add(u)
    }
    group.add(b)
    birds.push({ wings, body: b, t: i * 0.83, y })
  }
  p.work.scene.add(group)
  p.work.animate.push((t) => {
    group.position.set(
      Math.cos(0.056 * t) * 23,
      14.1 + 2.88 * Math.cos(t * 0.127),
      118 * Math.sin(0.056 * t),
    )
    group.rotation.y = Math.atan2(Math.sin(0.056 * t) * 23, -118 * Math.cos(0.056 * t))
    for (const item of birds) {
      item.body.position.y = item.y + 0.644 * Math.sin(t * 1.47 + item.t)
      const slope = 0.19 + 0.536 * Math.sin(5.36 * t + item.t)
      item.wings[0].rotation.z = -slope
      item.wings[1].rotation.z = slope
    }
  })
}
export function addScenes(p) {
  if (p.config.id !== 'qingming') {
    pilgrims(p)
    flight(p)
  }
}
