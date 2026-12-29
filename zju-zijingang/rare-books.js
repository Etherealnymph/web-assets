/* 浙江大学紫金港校区古籍馆。阅览室参考开馆图，书屋参照馆方照片。
 * The shelving, bindings, stands and ceramics are original geometry.
 * Book contents link to the tour. They do not reproduce the collection. */
;(() => {
  const { PI, vec, rng, tint } = Campus
  const brown = 0x704829,
    oak = 0xac7540,
    bamboo = 0xc38b4d,
    dark = 0x322c26,
    gold = 0xb08d54,
    shade = 0x3c3530,
    joinery = 0x563524,
    chestnut = 0x834e34,
    paper = 0xe7d8ad
  const pair = [-1, 1]
  const tea = [0x547065, 0x90a580, 0x94a78d, 0x557d7a, 0x947958]
  const bounds = [-6.47, -7.43, 6.5, 12.42]

  function interior(H, B, F, shop) {
    const books = [],
      random = rng(shop ? 27928 : 12041)
    const w = shop ? 5.58 : 6,
      front = shop ? -6.54 : -5.84,
      end = 11.67,
      high = shop ? 8.47 : 3.982
    const mid = (end + front) / 2,
      len = end - front
    const box = (...args) => B.box(...args)
    const rod = (a, b, r, c, id = 203, n = 7) => B.tube(vec(...a), vec(...b), r, c, id, n)
    const solid = (x, z, dx, dz, ao = 0) => {
      F.rect(x, z, dx, dz, 'building')
      if (ao) H.deskShade(x, z, dx, dz, ao)
    }
    F.rect(0, mid, 2 * w - 0.102, len - 0.09, 'paved')
    box(0, -0.067, mid, 2 * w + 0.4, 0.134, len + 0.2, shop ? 0xb08b67 : 0xc3b9a7, shop ? 221 : 202)
    box(
      0,
      high + 0.08,
      mid,
      2 * w + 0.32,
      0.16,
      len + 0.2,
      shop ? 0x47423e : 0xe3dfd6,
      shop ? 203 : 208,
    )
    for (const t of pair) {
      box(
        (w + 0.078) * t,
        high / 2,
        mid,
        0.16,
        high,
        len + 0.11,
        shop && t === 1 ? 0xae6242 : shop ? 0x4e443b : 0xe7e2d7,
        shop && t === 1 ? 220 : 0,
      )
      box((w - 0.015) * t, 0.108, mid, 0.04, 0.214, len, brown, 203)
      box(t * (w / 2 + 0.615), high / 2, end, w - 1.23, high, 0.246, shop ? 0x47372a : 0xe2e0d6)
      box(t * 1.167, 1.34, end - 0.031, 0.097, 2.69, 0.21, brown, 203)
      box(t * 0.56, 1.27, end - 0.008, 1.052, 2.54, 0.091, 0x395153, 207)
      box(t * 0.103, 1.209, end - 0.157, 0.037, 0.431, 0.068, gold, 207)
    }
    box(0, (2.64 + high) * 0.5, end, 2.644, high - 2.64, 0.26, shop ? dark : 0xdedbd3)
    box(0, 2.717, end - 0.148, 2.65, 0.395, 0.123, 0x244d44)
    B.sign(
      shop ? '返回阅览室    V' : '出口    EXIT',
      0,
      2.713,
      end - 0.215,
      2.17,
      0.262,
      PI,
      '#ffefd2',
      '',
      'sans',
    )
    // Chairs have a curved crest rail and seven slender stiles, as in
    // the library's photographs. The slats face the desk they belong to.
    function chair(x, z, t = 1) {
      solid(x, z, 0.52, 0.512)
      box(x, 0.446, z, 0.526, 0.062, 0.482, oak, 203)
      for (const s of pair) {
        for (const a of pair)
          rod(
            [x + 0.225 * s, 0.002, z + 0.21 * a],
            [x + 0.207 * s, 0.441, z + 0.19 * a],
            0.024,
            oak,
          )
        box(x + s * 0.207, 0.219, z, 0.035, 0.032, 0.411, brown, 203)
      }
      for (let i = -3; i <= 3; i++) {
        const u = i * 0.069
        rod(
          [x + u, 0.464, z + 0.204 * t],
          [x + u * 1.183, 0.903, z + (0.304 - u * u * 1.75) * t],
          0.0137,
          oak,
        )
      }
      for (let i = -4; i < 4; i++) {
        const p = (n) => [x + n * 0.073, 0.913 - 0.0029 * n * n, z + (0.305 - 0.00487 * n * n) * t]
        rod(p(i), p(i + 1), 0.024, bamboo)
      }
      box(x, 0.723, z + 0.258 * t, 0.108, 0.103, 0.024, brown, 203)
      box(x, 0.733, z + (0.258 + 0.017 * t), 0.069, 0.055, 0.013, bamboo, 203)
    }
    function celadon(x, y, z, s, i) {
      const color = tea[i % tea.length]
      B.col(x, z, y, y + 0.032 * s, 0.104 * s, color, 207, 14)
      B.ball(x, y + 0.133 * s, z, 0.154 * s, 0.123 * s, 0.154 * s, color, 207, 12, 7)
      B.col(x, z, y + 0.226 * s, y + 0.302 * s, 0.088 * s, color, 207, 14, 0.067 * s)
      B.col(x, z, y + 0.302 * s, y + 0.328 * s, 0.067 * s, color, 207, 14, 0.095 * s)
      B.col(x, z, y + 0.327 * s, y + 0.332 * s, 0.066 * s, shade, 203, 14)
    }
    function desk(x, z, span, tops = true) {
      solid(x, z, span, 1.3, 0.26)
      box(x, 0.727, z, span, 0.09, 1.302, oak, 203)
      box(x, 0.767, z, span - 0.045, 0.018, 1.277, bamboo, 203)
      for (const t of pair) {
        box(x, 0.641, z + 0.536 * t, span - 0.13, 0.12, 0.055, brown, 203)
        for (const s of pair) {
          const u = x + s * (span / 2 - 0.103)
          B.col(u, z + t * 0.528, 0.002, 0.722, 0.048, brown, 203, 8, 0.055)
          B.col(u, z + t * 0.528, 0.022, 0.106, 0.055, oak, 203, 8)
          chair(x + t * 0.698, z + s * 0.759, s)
        }
      }
      if (tops) for (const t of pair) books.push([x + t * 0.698, z + 0.023])
      // A folding book cradle at the far edge of each table.
      const p = (u) => [x + u, 0.783, z - 0.192]
      const q = (u) => [x + u, 1.151, z - 0.452]
      box(x, 0.802, z - 0.389, 0.754, 0.042, 0.411, brown, 203)
      for (const t of [-1, 0, 1]) {
        const v = t * 0.286
        rod(p(v), q(v), 0.016, joinery)
        if (t) rod(q(v), [x + v, 0.816, z - 0.577], 0.012, brown)
      }
      rod(q(-0.3), q(0.3), 0.017, oak)
      rod(p(-0.326), p(0.326), 0.026, brown)
    }
    function cabinet(x, z, width, n, open = false) {
      const tone = open ? oak : brown
      solid(x, z, width, 0.55, 0.23)
      box(x, 1.378, z - 0.235, width, 2.727, 0.064, open ? 0xd3c6b1 : 0x43301e, 203)
      box(x, 0.338, z, width, 0.662, 0.5, tone, 203)
      box(x, 2.759, z, width + 0.078, 0.103, 0.586, oak, 203)
      box(x, 2.683, z, width, 0.072, 0.54, brown, 203)
      const pitch = width / n
      for (let i = 0; i <= n; i++) {
        const a = x - width / 2 + pitch * i,
          b = a + 0.5 * pitch
        box(a, 1.54, z, 0.052, 2.235, 0.518, oak, 203)
        if (i === n) continue
        box(b, 0.329, z + 0.26, pitch - 0.052, 0.468, 0.044, oak, 203)
        box(b, 0.328, z + 0.292, pitch - 0.112, 0.368, 0.035, 0x80512e, 203)
        box(b, 0.481, z + 0.326, 0.121, 0.032, 0.043, gold, 207)
        const count = open ? 3 : 4
        for (let j = 0; j < count; j++) {
          const y = 0.674 + (1.995 * j) / count
          box(b, y, z, pitch, 0.041, 0.532, oak, 203)
          if (open) {
            box(b, y + 0.07, z + 0.181, pitch - 0.02, 0.1, 0.096, brown, 203)
            for (let k = -3; k <= 3; k++)
              box(b + k * pitch * 0.126, y + 0.09, z + 0.235, 0.034, 0.066, 0.029, bamboo, 203)
            if ((i + j) % 3 === 1) {
              B.col(b, z, y + 0.027, y + 0.164, 0.168, tea[(i + j) % 5], 207, 14, 0.231)
              B.col(b, z, y + 0.165, y + 0.17, 0.201, 0x404f3e, 203, 14)
            } else celadon(b, y + 0.025, z, 1 + random() * 0.49, i + j)
          } else {
            // Folded stacks and indigo cloth cases lie horizontally.
            const qty = 3 + Math.floor(random() * 3)
            for (let k = 0; k < qty; k++) {
              const face = [0x46516b, 0x7a5a43, 0x88704c, 0x635b45][Math.floor(random() * 4)]
              const u = b + (random() - 0.5) * 0.041,
                yy = y + 0.058 + k * 0.08,
                w0 = pitch * (0.68 + 0.138 * random())
              box(u, yy, z, w0, 0.074, 0.413, face, 203)
              box(u, yy, z + 0.209, w0 - 0.043, 0.052, 0.008, tint(paper, 0.89 + 0.099 * random()))
              box(u - w0 * 0.26, yy, z + 0.217, 0.118, 0.058, 0.012, 0xe4d0a6)
            }
          }
        }
        if (!open) {
          for (const u of [-1, 1])
            box(b + u * (pitch / 2 - 0.051), 1.651, z + 0.268, 0.037, 1.993, 0.046, bamboo, 203)
          for (const y of [0.79, 2.517])
            box(b, y, z + 0.268, pitch - 0.053, 0.036, 0.047, bamboo, 203)
          box(b + pitch * 0.308, 1.573, z + 0.31, 0.021, 0.226, 0.036, gold, 207)
        }
      }
    }
    function archive() {
      box(0, high / 2, front, 2 * w, high, 0.163, 0xeeeae0)
      cabinet(-3.771, front + 0.387, 4.071, 5)
      cabinet(3.771, front + 0.387, 4.071, 5)
      cabinet(0, front + 0.387, 3.268, 4, true)
      box(-0.298, 3.132, -5.517, 3.056, 0.592, 0.136, 0x613e27, 203)
      box(-0.298, 3.132, -5.444, 2.918, 0.498, 0.014, 0x815832, 203)
      B.sign('1F   晓 风 书 屋    V', -0.298, 3.132, -5.418, 2.704, 0.265, 0, '#ffefbd')
      for (let i = -1; i <= 1; i++) {
        const x = i * 3.57
        for (let j = 0; j < 5; j++) {
          const z = -3.68 + 3.188 * j
          B.col(x, z, 3.909, 3.977, 0.159, 0x8e8a71, 207, 12)
          B.col(x, z, 3.901, 3.916, 0.126, 0xffedca, 201, 12)
        }
      }
      // Reading desks occupy the two sides of a continuous central aisle.
      for (const t of pair) {
        for (const z of [-2.071, 2.411, 6.893]) desk(t * 2.562, z, 2.721)
        for (let j = 0; j < 8; j++) {
          const z = -4.338 + j * 2.043
          const high = j < 5 ? 2.644 : 1.372
          solid(t * 5.682, z, 0.566, 2.06)
          box(t * 5.759, high / 2, z, 0.464, high, 2.045, brown, 203)
          box(t * 5.723, high + 0.014, z, 0.573, 0.057, 2.048, oak, 203)
          for (let k = 0; k < (j < 5 ? 4 : 2); k++) {
            const y = 0.472 + k * 0.584
            box(t * 5.466, y, z, 0.108, 0.464, 1.948, 0x6c634e, 216)
            box(t * 5.443, y - 0.274, z, 0.165, 0.079, 2.033, oak, 203)
          }
          for (let k = -1; k <= 1; k++)
            box(t * 5.374, high * 0.5, z + k * 0.998, 0.094, high, 0.047, oak, 203)
        }
      }
      // The side tables use a light rack and a pair of bound facsimiles.
      for (const t of pair) {
        const x = t * 3.456,
          z = 10.174
        solid(x, z, 2.195, 0.832, 0.292)
        box(x, 0.466, z, 2.146, 0.931, 0.76, brown, 203)
        box(x, 0.932, z, 2.206, 0.069, 0.846, gold, 207)
        box(x, 0.977, z, 2.082, 0.022, 0.747, 0xba865b, 203)
        for (const s of pair) {
          const u = x + s * 0.433
          box(u, 1.052, z, 0.524, 0.112, 0.616, s > 0 ? 0x3e4c65 : 0x725440, 203)
          box(u, 1.112, z, 0.098, 0.011, 0.444, paper)
          for (let q = -2; q <= 2; q++)
            box(u + 0.196, 1.113, z + 0.122 * q, 0.11, 0.013, 0.014, paper)
        }
      }
    }
    function windowEnd() {
      // Thin glazing bars frame a courtyard. The outdoor renderer remains
      // live in this room, so the trees and sky follow the selected weather.
      const at = (x, y) => box(x, y, front, 0.077, 0.103, 0.106, dark, 207)
      for (let i = -3; i <= 3; i++) {
        const x = i * 1.844
        box(x, high * 0.5, front, 0.058, high, 0.114, dark, 207)
        for (let j = 1; j < 5; j++) at(x, j * 1.708)
      }
      for (let i = 0; i <= 5; i++) box(0, 0.052 + i * 1.708, front, 11.152, 0.057, 0.118, dark, 207)
      box(0, 2.793, front, 11.181, 0.258, 0.191, 0x312e29, 207)
      box(0, 0.24, front, 11.18, 0.471, 0.174, 0x534e45, 203)
      // A low glazed edge and two shallow planters in front of the window.
      for (let j of pair) box(1.103 * j, 1.57, front - 0.013, 0.048, 2.24, 0.084, shade, 207)
      for (let j of pair) {
        const x = j * 3.22
        box(x, 0.265, front + 0.508, 3.009, 0.53, 0.673, brown, 203)
        solid(x, front + 0.508, 3.081, 0.73, 0.241)
        for (let i = 0; i < 72; i++) {
          const u = x + (random() - 0.5) * 2.916,
            z = front + 0.463 + random() * 0.34
          const y = 0.646 + 0.389 * random()
          B.ball(u, y, z, 0.132, 0.18, 0.115, i % 2 ? 0x456338 : 0x688248, 0, 5, 4)
        }
      }
    }
    function shopStairs() {
      const step = 1.292,
        rise = 0.365,
        left = w - 3 * step
      const width = 7.917,
        center = 7.066
      // The side boards follow the stepped area, leaving the central
      // opening and the two aisles between the cushions walkable.
      for (let i = 0; i < 3; i++) {
        const x = left + i * step,
          h = (i + 1) * rise
        box(x + step * 0.5, h * 0.5, center, step, h, width, 0x7b5336, 203)
        box(x + step * 0.5, h - 0.039, center, step + 0.017, 0.079, width + 0.03, 0xa4754b, 203)
        box(x + 0.003, h - 0.097, center, 0.032, 0.043, width, 0xb6945d, 203)
        for (const t of pair) {
          const z = center + t * (width / 2 + 0.05)
          box(x + step * 0.5, h * 0.5 + 0.086, z, step, h + 0.172, 0.107, dark, 203)
          solid(x + step * 0.5, z, step, 0.13)
        }
        for (const z of [3.75, 4.917, 6.063, 8.211, 9.384, 10.491]) {
          const seat = x + 1.021
          B.col(seat, z, h + 0.006, h + 0.037, 0.241, 0xb88446, 203, 22, 0.261)
          B.col(seat, z, h + 0.037, h + 0.077, 0.261, 0xdbc38b, 210, 22, 0.255)
          for (let j = 0; j < 4; j++)
            B.col(
              seat,
              z,
              h + 0.076 + j * 0.002,
              h + 0.079 + j * 0.002,
              0.217 - j * 0.05,
              j % 2 ? 0xe1c995 : 0xcaa768,
              210,
              22,
            )
          if (z !== 4.917 && z !== 9.384) continue
          // Sitting here faces west, towards the central aisle.
          const u = x + 0.309,
            top = h + 0.346
          box(u, top - 0.027, z, 0.698, 0.054, 1.091, joinery, 203)
          for (const a of pair)
            for (const k of pair)
              box(u + a * 0.262, h + 0.153, z + k * 0.428, 0.054, 0.31, 0.054, brown, 203)
          solid(u, z, 0.719, 1.111)
          books.push([u, z, top - 0.775, -PI / 2])
        }
      }
      const height = (x, z) => {
        if (x < left - 0.073 || Math.abs(z - center) > width / 2 + 0.083) return 0
        let dy = 0
        for (let i = 0; i < 3; i++)
          dy += rise * Math.max(0, Math.min(1, (x - left + 0.084 - i * step) / 0.172))
        return dy
      }
      H.rise = height
      F.pathY.push(height)
    }
    function alcoves() {
      // A run of open timber frames on the left, each with a low mat and
      // tea table looking across the room to the book wall.
      for (let j = 0; j < 3; j++) {
        const x = -3.708,
          z = -4.071 + 2.751 * j
        box(x, 0.162, z, 2.92, 0.324, 2.267, joinery, 203)
        box(x, 0.341, z, 2.876, 0.092, 2.21, 0xb9a273, 209)
        solid(x, z, 2.915, 2.27, 0.31)
        for (let t of pair) {
          box(x, 2.733, z + t * 1.084, 2.936, 0.136, 0.117, 0xbf925d, 203)
          box(x + t * 1.414, 2.733, z, 0.112, 0.136, 2.269, oak, 203)
          for (let s of pair) {
            const u = x + 1.412 * t,
              v = z + s * 1.084
            box(u, 1.389, v, 0.111, 2.768, 0.115, 0x926037, 203)
            box(u, 0.244, v, 0.177, 0.49, 0.177, shade, 207)
          }
        }
        box(x + 0.235, 0.753, z, 0.812, 0.072, 1.217, brown, 203)
        for (let s of pair) box(x + 0.235, 0.551, z + 0.45 * s, 0.695, 0.351, 0.083, brown, 203)
        B.col(x - 0.5, z, 0.391, 0.456, 0.291, 0xbd9d68, 209, 20)
        books.push([x + 0.235, z, 0.015, PI / 2])
      }
      const center = -4.809
      // A bar with a recessed illuminated strip, terracotta and celadon.
      box(center, 0.55, 7.774, 1.343, 1.1, 5.468, 0x533420, 203)
      box(center + 0.606, 0.901, 7.774, 0.156, 0.059, 5.432, 0xf1d9a3, 214)
      box(center, 1.118, 7.774, 1.473, 0.108, 5.578, 0x774c31, 203)
      solid(center, 7.774, 1.551, 5.56, 0.38)
      for (let i = 0; i < 4; i++) celadon(-4.68, 1.181, 6.297 + i * 0.467, 0.69 + 0.067 * i, i)
      box(-4.842, 2.735, 7.711, 1.392, 0.186, 5.624, joinery, 203)
      for (let t of pair) box(-4.236, 1.931, 7.711 + t * 2.685, 0.155, 1.64, 0.129, joinery, 203)
      B.sign('晓 风 书 屋', -4.086, 1.686, 7.71, 2.24, 0.324, -PI / 2, '#f3ddad', '#643d24')
      // Dark round-backed chairs at two open reading tables.
      for (const z of [5.997, 9.394]) {
        const x = -2.061
        solid(x, z, 1.32, 0.857, 0.263)
        box(x, 0.741, z, 1.307, 0.068, 0.859, 0x704529, 203)
        for (const a of pair)
          for (const q of pair)
            box(x + 0.555 * a, 0.357, z + 0.335 * q, 0.047, 0.716, 0.047, shade, 207)
        books.push([x, z])
        for (const t of pair) {
          const v = z + 0.764 * t
          solid(x, v, 0.597, 0.59)
          B.col(x, v, 0.401, 0.468, 0.272, dark, 209, 16)
          for (let n = 0; n < 11; n++) {
            const a = (n * PI) / 11,
              k = ((n + 1) * PI) / 11,
              pt = (a, y) => [x + 0.27 * Math.cos(a), y, v + t * 0.277 * Math.sin(a)]
            B.quad(
              pt(a, 0.466),
              pt(k, 0.466),
              pt(k, 0.754 + 0.127 * Math.sin(k)),
              pt(a, 0.754 + 0.127 * Math.sin(a)),
              dark,
              203,
            )
          }
          for (const a of pair)
            for (const q of pair)
              rod(
                [x + a * 0.225, 0, v + 0.201 * q],
                [x + a * 0.154, 0.416, v + 0.135 * q],
                0.019,
                shade,
                207,
              )
        }
      }
    }
    function bookshop() {
      windowEnd()
      shopStairs()
      alcoves()
      // Full-height screens alternate with herringbone brick panels.
      for (let i = 0; i < 5; i++) {
        const z = -5.307 + 2.27 * i
        box(w - 0.086, 5.457, z, 0.157, 5.862, 1.112, 0xc9a476, 203)
        for (const s of pair) box(w - 0.223, 5.493, z + s * 0.593, 0.136, 5.969, 0.098, brown, 203)
        for (let j = 0; j < 10; j++) {
          const y = 3.062 + 0.54 * j
          box(w - 0.191, y, z, 0.117, 0.073, 1.14, chestnut, 203)
          box(w - 0.186, y + 0.252, z + 0.211 * (j % 2 ? 1 : -1), 0.108, 0.47, 0.059, oak, 203)
        }
      }
      for (let y of [2.768, 5.979, 8.23]) box(w - 0.103, y, mid, 0.174, 0.218, len, joinery, 203)
      for (let i = 0; i < 5; i++) {
        const z = -4.736 + 1.673 * i
        solid(w - 0.344, z, 0.705, 1.73)
        box(w - 0.274, 1.41, z, 0.529, 2.817, 1.694, joinery, 203)
        box(w - 0.55, 1.435, z, 0.106, 2.592, 1.57, 0x624c32, 216)
        box(w - 0.333, 2.844, z, 0.713, 0.112, 1.727, brown, 203)
        for (let j = 0; j < 7; j++)
          box(w - 0.405, 0.213 + 0.391 * j, z, 0.585, 0.038, 1.682, chestnut, 203)
      }
      // Book island, small lamps, and staggered overhead beams.
      for (const x of [2.315, 3.672]) {
        const z = -1.348
        solid(x, z, 1.26, 3.84, 0.25)
        box(x, 0.77, z, 1.244, 0.069, 3.793, brown, 203)
        for (const a of pair)
          for (const b of pair) box(x + a * 0.551, 0.389, z + b * 1.742, 0.063, 0.779, 0.071, dark)
        for (let j = 0; j < 6; j++) {
          const b = z - 1.594 + 0.619 * j
          for (let i = 0; i < 2; i++) {
            const u = x + (i ? -0.325 : 0.325)
            const n = 3 + Math.floor(random() * 5),
              c = [0xac5750, 0xd0bb90, 0x405355, 0x7d734b][j % 4]
            for (let h = 0; h < n; h++) {
              const a = 0.836 + 0.074 * h
              box(u, a, b, 0.42, 0.065, 0.508, paper)
              box(u, a + 0.036, b, 0.436, 0.008, 0.514, c)
            }
          }
        }
        B.col(x, z, 0.81, 1.877, 0.028, gold, 207, 8)
        B.col(x, z, 1.731, 2.049, 0.283, 0xe8b46d, 214, 18, 0.149)
      }
      for (let i = 0; i < 7; i++) {
        const x = -5.416 + i * 0.54
        box(x, 3.554 + 0.144 * i, 3.119, 0.309, 0.41, 17.004, 0x4a3b31, 203)
        for (let j = 0; j < 14; j++) {
          const z = -5 + 1.201 * j
          box(x, 3.317 + 0.144 * i, z, 0.344, 0.148, 0.98, 0x463326, 203)
          if (j % 3 === 1)
            B.col(x, z, 3.165 + 0.144 * i, 3.266 + 0.144 * i, 0.059, 0xffdda4, 214, 8)
        }
      }
      for (let i = 0; i < 6; i++) {
        const z = -4.99 + 3.15 * i
        box(0.42, 7.931, z, 9.674, 0.154, 0.15, shade, 207)
        for (const x of [1.337, 3.917]) {
          B.col(x, z, 7.312, 7.946, 0.019, shade, 207, 6)
          B.col(x, z, 7.041, 7.339, 0.104, dark, 207, 8)
          B.col(x, z, 7.031, 7.05, 0.097, 0xf8df9d, 214, 8)
        }
      }
    }
    if (shop) bookshop()
    else archive()
    H.mountBooks(B, books)
  }
  Campus.libraries.古籍图书馆 = {
    key: 'zjuRareReading',
    caption: '古籍馆 · 阅览室',
    bounds,
    enclosed: true,
    pitch: -0.013,
    hint: '从两列木桌之间走近博古架，E 坐下阅读，V 到一楼晓风书屋',
    build: (H, B, F) => interior(H, B, F, false),
  }
  Campus.readingHalls.古籍图书馆 = {
    ...window.CampusBuildings.reading.古籍图书馆,
    key: 'zjuBookshop',
    edition: '晓 风 书 屋    /    校 园 读 本',
    bounds,
    lighting: 'bookshop',
    entry: 10.487,
    pitch: 0.052,
    // West bay, ground floor. The window opens onto the actual south garden.
    streetWindow: { offset: -10.7, level: 0.29, face: -6.54, trim: 0.59 },
    hint: '右侧有三层坐席，可从中间上台阶。点蒲团旁的书阅读，V 回阅览室',
    build: (H, B, F) => interior(H, B, F, true),
  }
})()
