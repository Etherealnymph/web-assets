/* 浙江大学紫金港校区农医馆。中庭、阅览区与外立面参考校方实景。
 * Original interpretation. The playable stair and balcony connect selected
 * spaces for the tour, without claiming the building's actual floor plan. */
;(() => {
  const { Ground, PI, T, vec, rng, tint, bay } = Campus
  const bounds = [-14.26, -24.5, 14.26, 12.1]
  const cream = 0xebe7da,
    pine = 0xd6b785,
    walnut = 0x6d402b,
    birch = 0xb37a48,
    truss = 0x435356,
    steel = 0x78898c,
    glass = 0x75a8ab,
    plaster = 0xf8f6ed,
    stone = 0xac9a83,
    dark = 0x333436,
    bronze = 0xac8955
  const deck = 4.417,
    high = deck * 3 + 0.578,
    east = 13.76,
    face = -20.23,
    south = 11.694,
    edge = -23.82,
    rim = 8.733,
    center = (rim - 5.792) * 0.5,
    clear = rim + 5.792,
    ramp = 6.472,
    z0 = 6.215,
    z1 = -2.342,
    sides = [-1, 1]
  function atrium(H, B, lower) {
    const upper = new Ground(bounds, 16)
    const random = rng(448480118),
      books = [],
      panes = []
    const box = (...args) => B.box(...args)
    const label = (text, x, y, z, w, h, a = 0, fg = '#fbf4de', bg = '#35464a') =>
      B.sign(text, x, y, z, w, h, a, fg, bg, 'sans')
    const rod = (a, b, r, col, id = 207, n = 7) => B.tube(vec(...a), vec(...b), r, col, id, n)
    function pane(x, y, z, w, h, a = 0) {
      panes.push(
        new T.Matrix4()
          .makeRotationY(-a)
          .scale(vec(w, h, 1))
          .setPosition(x, y, z),
      )
    }
    const length = south - face
    const mid = (south + face) / 2
    function solid(f, x, z, w, d) {
      f.rect(x, z, w, d, 'building')
      if (f === lower && x - w * 0.5 > -7.75 && z - d * 0.5 > -6.74 && x + w * 0.5 < 12.79)
        H.deskShade(x, z, w, d, 0.263)
    }
    function span(x1, x2, z1, z2, y, col = cream) {
      box((x1 + x2) * 0.5, y - 0.155, (z1 + z2) * 0.5, x2 - x1, 0.31, z2 - z1, col, 202)
    }
    function rail(x, y, z, w, a = 0) {
      const dx = Math.cos(a),
        dz = Math.sin(a),
        n = Math.ceil(w / 1.48)
      box(x, y + 1.103, z, w, 0.075, 0.077, truss, 207, a)
      box(x, y + 0.134, z, w, 0.101, 0.097, steel, 207, a)
      for (let i = 0; i <= n; i++) {
        const u = (i / n - 0.5) * w
        box(x + dx * u, y + 0.556, z + dz * u, 0.052, 1.119, 0.052, steel, 207)
      }
      pane(x, y + 0.598, z, w, 0.899, a)
    }
    function planter(x, z, y, s, f) {
      B.col(x, z, y + 0.011, y + 0.32 * s, 0.14 * s, 0x965036, 203, 12, 0.205 * s)
      B.col(x, z, y + 0.302 * s, y + 0.352 * s, 0.22 * s, 0xb36243, 203, 12)
      if (f) solid(f, x, z, 0.389 * s, 0.389 * s)
      const n = 15
      for (let j = 0; j < n; j++) {
        const a = j * 2.391 + random() * 0.39
        const u = Math.sin(a) * s,
          v = Math.cos(a) * s,
          h = 0.29 + random() * 0.45,
          r = 0.117 + random() * 0.125
        B.quad(
          [x, y + 0.338 * s, z],
          [x + u * r - v * 0.071, y + h * s, z + v * r + u * 0.071],
          [x + u * r * 1.619, y + (h + 0.183) * s, z + v * r * 1.619],
          [x + u * r + v * 0.071, y + h * s, z + v * r - u * 0.071],
          tint(0x527939, 0.593 + random() * 0.685),
          211,
        )
      }
    }
    function atriumWall() {
      const z = -3.86,
        w = 5.34
      box(0, 5.852, z, w, 11.706, 0.59, 0x918a81, 202)
      solid(lower, 0, z, w, 0.6)
      box(0, 5.805, z + 0.313, w - 0.51, 10.964, 0.071, 0x515252, 225)
      for (const s of sides)
        box(s * (w / 2 - 0.102), 5.884, z + 0.275, 0.197, 11.711, 0.251, stone, 202)
      // Rows of floating metal pieces on a ribbed dark backing.
      for (let j = 0; j < 24; j++) {
        for (let i = 0; i < 11; i++) {
          const x = (i - 5) * 0.418 + 0.116 * random()
          const y = 1.07 + j * 0.419 + random() * 0.18
          if (random() > 0.144 + 0.41 * (j / 24) + 0.259 * Math.cos(i * 0.67 - j * 0.157)) continue
          const a = -0.24 + random() * 0.616
          const ink = tint(0x92938d, 0.57 + random() * 0.71)
          box(x, y, z + 0.369, 0.055, 0.064, 0.154, dark, 207)
          box(x, y, z + 0.48, 0.278, 0.272, 0.028, ink, 207, a)
          box(x, y - 0.113, z + 0.493, 0.276, 0.018, 0.051, 0xb3aca0, 207, a)
        }
      }
      box(0, 0.109, z + 0.955, 5.89, 0.218, 0.873, 0x826957, 202)
      solid(lower, 0, z + 0.955, 5.91, 0.88)
      for (let i = -6; i <= 6; i++) planter(0.417 * i, z + 0.971, 0.22, 0.86 + random() * 0.147)
      for (const s of sides) planter(s * 3.235, z + 0.71, 0, 1.724, lower)
    }
    function structure() {
      lower.rect(0, mid, 2 * east - 0.06, length - 0.06, 'paved')
      upper.rect(0, mid, 2 * east - 0.06, length - 0.06, 'paved')
      span(-east, east, face, south, 0, 0xd9d9d2)
      for (const s of sides) {
        box(east * s, high / 2, mid, 0.21, high, length, cream)
        box(east * s, 0.124, mid, 0.244, 0.24, length, walnut, 203)
      }
      box(0, high / 2, south, 2 * east, high, 0.21, plaster)
      box(0, deck * 0.48, face, east * 2, deck, 0.216, cream)
      box(0, (deck * 2 + high) / 2, face, east * 2, high - deck * 2, 0.216, cream)
      for (let j = -2; j <= 2; j++) {
        box(j * 1.18, 1.59, south - 0.134, 1.135, 3.166, 0.091, 0x57818a, 207)
        box(j * 1.18, 2.75, south - 0.197, 1.19, 0.057, 0.051, truss)
      }
      label('出  口', 0, 3.49, south - 0.126, 1.618, 0.411, PI)
      for (const s of sides) {
        box(s * 0.203, 1.23, south - 0.25, 0.052, 0.767, 0.108, bronze, 207)
        for (const z of [-5.638, 0.607, 6.841]) {
          const x = 4.716 * s
          B.col(x, z, 0, high, 0.314, plaster, 0, 20)
          B.col(x, z, 0, 1.042, 0.331, stone, 202, 20)
          solid(lower, x, z, 0.614, 0.614)
        }
      }
      // The two upper galleries ring the open atrium. The stair cut-out
      // at the right is kept empty both in the mesh and on the upper map.
      upper.rect(0, center, 10.21, clear, 'building')
      for (const j of [1, 2]) {
        const y = j * deck
        span(-east, east, face, -5.792, y)
        span(-east, east, rim, south, y)
        span(-east, -5.08, -5.792, rim, y)
        if (j === 1) {
          span(7.747, east, -5.792, rim, y)
          span(5.08, 7.747, -5.792, z1, y)
          span(5.08, 7.747, z0, rim, y)
          rail(7.767, y, (z0 + z1) / 2, z0 - z1, PI * 0.5)
          rail(ramp, y, z0, 2.556)
        } else span(5.08, east, -5.792, rim, y)
        for (const s of sides) {
          rail(5.072 * s, y, center, clear, PI * 0.5)
          box(5.051 * s, y - 0.245, center, 0.185, 0.565, clear + 0.05, plaster)
          box(5.021 * s, y - 0.621, center, 0.137, 0.185, clear + 0.054, 0x6b5a50, 203)
          // Timber infill above the glass-fronted corridor.
          box(s * 9.846, y + 1.85, 0.557, 0.191, 3.695, 12.793, 0x947050, 203)
          box(s * 9.697, y + 1.88, 0.557, 0.176, 2.361, 12.156, 0x455259, 207)
          for (let i = 0; i < 6; i++)
            box(s * 9.595, y + 1.88, -5.533 + i * 2.439, 0.241, 2.51, 0.139, cream)
          if (j === 1) solid(upper, s * 9.734, 0.557, 0.412, 12.86)
        }
        for (const z of [-5.792, rim]) {
          rail(0, y, z, 10.183)
          box(0, y - 0.273, z, 10.528, 0.534, 0.14, plaster)
          box(0, y - 0.62, z, 10.528, 0.18, 0.109, walnut, 203)
          if (j === 1) solid(upper, 0, z, 10.261, 0.167)
        }
      }
      // Diffusing skylight and transverse purlins. The high strip along
      // the north window has no painted sky or fixed campus photograph.
      box(0, high + 0.068, mid, 2 * east, 0.135, length, plaster, 208)
      box(0, high - 0.046, center, 10.667, 0.062, clear + 0.39, 0xbbd4de, 226)
      for (let i = 0; i <= 6; i++)
        box(0, high - 0.138, -5.91 + i * ((clear + 0.24) / 6), 10.856, 0.199, 0.177, truss, 207)
      for (let i = -3; i <= 3; i++)
        box(i * 1.71, high - 0.091, center, 0.073, 0.075, clear + 0.42, steel)
      for (const y of [deck, deck * 2, high]) {
        for (let x = -12; x <= 12; x += 3)
          for (let z = -18.679; z < 11; z += 3.09) {
            if (z > -6.4 && z < rim + 0.32 && Math.abs(x) < 5.4) continue
            if (y === deck && x === 6 && z > -2.55 && z < 6.36) continue
            const h = y === high ? y - 0.024 : y - 0.328
            box(x, h, z, 0.67, 0.036, 0.685, steel)
            box(x, h - 0.031, z, 0.616, 0.032, 0.63, 0xf8ecd4, 201)
          }
      }
      atriumWall()
    }
    function stair() {
      const w = 2.476,
        n = 26,
        dz = (z0 - z1) / n,
        dy = deck / n
      for (let i = 0; i < n; i++) {
        const z = z0 - (i + 0.5) * dz,
          t = (i + 1) * dy
        box(ramp, t - 0.137, z, w, 0.274, dz + 0.002, i % 2 ? 0xcfc9be : 0xd6d0c6, 202)
        box(ramp, t + 0.003, z + dz * 0.381, w, 0.009, 0.038, 0x685f4e)
      }
      for (const s of sides) {
        const x = ramp + s * 1.211
        for (let j = 0; j <= 13; j++) {
          const v = j / 13
          box(x, v * deck + 0.543, z0 + v * (z1 - z0), 0.059, 1.085, 0.068, truss, 207)
        }
        for (const h of [1.118, 0.666, 0.309])
          rod(
            [x, h, z0],
            [x, h + deck, z1],
            h > 1 ? 0.058 : 0.021,
            h > 1 ? walnut : steel,
            h > 1 ? 203 : 207,
          )
        for (const f of [lower, upper]) solid(f, x, (z1 + z0) * 0.5, 0.16, z0 - z1 + 0.05)
      }
      solid(lower, ramp, z1 - 0.084, w + 0.11, 0.16)
      solid(upper, ramp, z0 + 0.084, w + 0.11, 0.16)
      for (const s of sides)
        box(ramp + 0.845 * s, 3.713, z0 + 0.172, 0.032, 0.753, 0.032, steel, 207)
      box(ramp, 3.176, z0 + 0.165, 2.471, 0.487, 0.067, truss)
      label('阅览室   ↑   2F', ramp, 3.176, z0 + 0.21, 2.424, 0.461)
      const slope = (z) => clamp01((z0 - z) / (z0 - z1))
      const on = (x, z) => Math.abs(x - ramp) < w * 0.5 && z > z1 - 0.168 && z < z0 + 0.168
      H.levels = {
        lower,
        upper,
        entry: lower,
        at: ({ x, z }, f) => (on(x, z) ? (slope(z) < 0.5 ? lower : upper) : f),
        lift: [
          {
            label: '回中庭',
            x: 0,
            z: 8.316,
            y: 0,
            yaw: 0,
            pitch: 0.328,
            note: '中庭 · 右侧楼梯通往阅览室',
          },
          {
            label: '去阅览室',
            x: 11.181,
            z: -14.69,
            y: deck,
            yaw: -PI * 0.5,
            pitch: -0.046,
            note: '沿书架走到窗廊尽头，右手边通往露台',
          },
        ],
      }
      H.rise = (x, z) => (on(x, z) ? deck * slope(z) : H.field === upper ? deck : 0)
    }
    function clamp01(t) {
      return Math.min(1, Math.max(0, t))
    }
    function chair(x, z, y, sign, field, patio = false) {
      const col = patio ? 0x543b31 : walnut
      solid(field, x, z, 0.499, 0.514)
      box(x, y + 0.426, z, 0.512, 0.059, 0.506, col, 203)
      for (const side of sides) {
        box(x + 0.217 * side, y + 0.217, z - sign * 0.201, 0.046, 0.434, 0.045, col, 203)
        box(x + 0.217 * side, y + 0.465, z + sign * 0.217, 0.046, 0.925, 0.053, col, 203)
      }
      if (patio) {
        for (let j = 0; j < 7; j++) {
          box(x, y + 0.486 + j * 0.063, z + sign * 0.227, 0.472, 0.054, 0.037, col, 203)
        }
        for (let s of sides) box(x + s * 0.248, y + 0.686, z, 0.053, 0.051, 0.472, col, 203)
      } else {
        box(x, y + 0.794, z + 0.211 * sign, 0.45, 0.197, 0.071, birch, 203)
        box(x, y + 0.898, z + 0.219 * sign, 0.468, 0.049, 0.067, walnut, 203)
        for (let i = -2; i <= 2; i++)
          box(x + i * 0.079, y + 0.627, z + 0.211 * sign, 0.048, 0.29, 0.043, birch, 203)
      }
    }
    function table(x, z, y, f, patio = false) {
      // Facing bays on either side of a long table. The wooden chairs
      // stand clear of the aisle, even beside the sliding balcony door.
      const width = patio ? 1.36 : 2.38
      const oak = patio ? 0x765038 : birch
      box(x, y + 0.742, z, width, 0.07, 1.558, oak, 203)
      box(x, y + 0.652, z, width - 0.06, 0.112, 1.478, walnut, 203)
      solid(f, x, z, width, 1.534)
      for (let s of sides) {
        for (let t of sides)
          box(
            x + s * (width * 0.5 - 0.136),
            y + 0.379,
            z + t * 0.644,
            0.091,
            0.751,
            0.091,
            walnut,
            203,
          )
        const u = x + (patio ? 0 : -s * 0.543)
        books.push([u, z + s * 0.391, y, s === 1 ? 0 : PI])
        chair(u, z + s * 1.142, y, s, f, patio)
        if (!patio) chair(x + s * 0.543, z + s * 1.142, y, s, f)
      }
      if (!patio) {
        box(x, y + 0.819, z, 1.96, 0.082, 0.117, pine, 203)
        box(x, y + 0.923, z, 0.485, 0.243, 0.047, cream)
        for (const s of sides)
          label(
            '请保持安静',
            x,
            y + 0.928,
            z + s * 0.026,
            0.448,
            0.135,
            s > 0 ? 0 : PI,
            '#28433e',
            '#f8f7e6',
          )
      }
    }
    function stacks(x, z, y, field, num) {
      const width = 0.684,
        len = 4.262
      solid(field, x, z, width, len)
      box(x, y + 0.056, z, width, 0.112, len, walnut, 203)
      box(x, y + 1.248, z, width - 0.08, 2.302, len - 0.065, 0xc2ad89, 216)
      for (let j = 0; j < 7; j++)
        box(x, y + 0.134 + j * 0.389, z, width - 0.017, 0.043, len, 0xd2c2ab, 202)
      for (let i = -2; i <= 2; i++)
        box(
          x,
          y + 1.246,
          z + i * (len - 0.037) * 0.25,
          width,
          0.041 + 2.478,
          0.048,
          i === -2 ? birch : walnut,
          203,
        )
      label(num, x, y + 1.83, z - len * 0.5 - 0.008, 0.394, 0.163, PI, '#3a4d49', '#ede5d0')
    }
    function rooms() {
      // Ground floor circulation desk and short reading area.
      for (const z of [4.958, 1.101, -2.756]) {
        table(-8.627, z, 0, lower)
      }
      for (const z of [3.56, -2.51]) stacks(-12.326, z, 0, lower, '参 考')
      box(10.74, 0.552, -4.74, 5.429, 1.086, 1.362, birch, 203)
      box(10.74, 1.108, -4.74, 5.587, 0.079, 1.487, pine, 203)
      solid(lower, 10.74, -4.74, 5.595, 1.502)
      label('图    书    借    还', 10.74, 0.638, -4.041, 2.864, 0.482, 0, '#fff3c4')
      for (const x of [9.536, 11.644]) {
        box(x, 1.383, -4.74, 0.053, 0.462, 0.047, dark)
        box(x, 1.55, -4.74, 0.642, 0.367, 0.065, truss)
      }
      for (let i = -6; i <= 6; i++) {
        const x = i * 1.937
        stacks(x, -11, 0, lower, i < 0 ? 'Q · 生物' : 'S · 农业')
        if (i < 5)
          stacks(x, -11, deck, upper, i < -2 ? 'R · 医学' : i <= 1 ? 'S · 农业' : 'X · 环境')
      }
      for (let x of [-9.8, -5.88, -1.96, 1.96, 5.88, 9.8]) table(x, -17.404, 0, lower)
      // A line of four-place tables along the full-height northern windows.
      for (let i = 0; i < 6; i++) table(10.697 - i * 3.547, -17.508, deck, upper)
      for (const x of [8.598, -11.246]) {
        for (const z of [-6.85, 8.02]) planter(x, z, deck, 1.675, upper)
      }
      for (const s of sides)
        box(10.865 + 1.379 * s, deck + 3.409, -13.072, 0.032, 1.402, 0.032, steel, 207)
      box(10.865, deck + 2.588, -13.152, 3.212, 0.49, 0.07, truss)
      label('北窗阅览区    ←', 10.865, deck + 2.588, -13.106, 3.177, 0.459)
      box(-east + 0.122, deck + 1.778, -15.352, 0.123, 1.847, 4.58, walnut, 203)
      for (const s of sides) {
        box(-east + 0.195, deck + 1.778, -15.352 + s * 1.117, 0.065, 1.676, 2.12, 0x467477, 207)
        for (let i = -1; i <= 1; i++)
          box(
            -east + 0.23,
            deck + 1.771,
            -15.352 + s * 1.117 + i * 0.66,
            0.064,
            1.693,
            0.032,
            cream,
          )
      }
      label('露  台    →', -east + 0.269, deck + 1.863, -15.356, 2.03, 0.504, -PI / 2)
      box(-10.627, deck + 2.76, face + 0.087, 1.706, 0.41, 0.063, truss)
      label('露 台  ↑', -10.627, deck + 2.76, face + 0.132, 1.683, 0.382)
      for (const s of sides)
        box(ramp + 0.864 * s, deck + 3.552, z1 - 0.248, 0.032, 1.055, 0.032, steel, 207)
      box(ramp, deck + 2.868, z1 - 0.171, 2.137, 0.51, 0.062, truss)
      label('↓   中庭', ramp, deck + 2.868, z1 - 0.217, 2.102, 0.487, PI)
    }
    function balcony() {
      // Leave a real opening at the west end. The tour camera continues
      // looking into the same campus through both glass and open air.
      const left = -11.949,
        right = -9.436
      upper.rect(0, (face + edge) / 2, 2 * east - 0.227, face - edge + 0.238, 'paved')
      span(-east, east, edge, face, deck, 0xb5aaa0)
      for (const [a, b] of [
        [-east, left],
        [right, east],
      ]) {
        const w = b - a,
          x = (b + a) / 2
        solid(upper, x, face, w, 0.167)
        box(x, deck + 0.935, face + 0.097, w, 0.057, 0.098, steel, 207)
        for (let i = 0, n = Math.ceil(w / 1.01); i <= n; i++) {
          const u = a + (w * i) / n
          box(u, deck * 1.5, face, 0.071, deck, 0.078, truss, 207)
        }
        pane(x, deck * 1.5, face, w, deck)
      }
      box(0, deck + 2.934, face, 2 * east, 0.091, 0.116, truss)
      box((left + right) / 2, deck + 0.013, face, right - left, 0.021, 0.156, steel, 207)
      rail(0, deck, edge, east * 2)
      solid(upper, 0, edge, 2 * east, 0.126)
      for (const s of sides) {
        rail(east * s, deck, (edge + face) / 2, face - edge, PI / 2)
        solid(upper, east * s, (edge + face) / 2, 0.122, face - edge)
        for (let z of [-23.155, -20.949]) planter(s * 12.915, z, deck, 1.452, upper)
      }
      for (const x of [-7.791, -4.836, 5.758, 8.768]) table(x, (face + edge) / 2, deck, upper, true)
    }
    structure()
    stair()
    rooms()
    balcony()
    const material = new T.MeshBasicMaterial({
      color: glass,
      transparent: true,
      opacity: 0.226,
      depthWrite: false,
      side: T.DoubleSide,
    })
    const panels = new T.InstancedMesh(new T.PlaneGeometry(), material, panes.length)
    panes.forEach((a, i) => panels.setMatrixAt(i, a))
    panels.instanceMatrix.needsUpdate = true
    H.scene.add(panels)
    upper.read()
    upper.free()
    H.mountBooks(B, books)
  }
  Campus.libraries.农医图书馆 = {
    key: 'agriAtrium',
    caption: '农医馆 · 中庭与窗廊',
    bounds,
    pitch: 0.266,
    lighting: 'atrium',
    streetWindow: { offset: 0, level: 0.33, turn: PI, depth: -94.865, face, trim: 4.68 },
    hint: '右侧楼梯上二楼，或按 V 到阅览室。沿窗廊走到尽头可以去露台',
    build: atrium,
  }
})()
