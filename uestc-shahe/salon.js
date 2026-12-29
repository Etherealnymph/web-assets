/* First-floor reading room, Shahe. The carpet, carrels, slatted ceiling,
 * illuminated shelves and window seating follow UESTC's renovation photos.
 * Door locations use the outdoor model. Interior dimensions are illustrative. */
;(() => {
  const { T, PI, vec, tint, rng } = Campus
  const walnut = 0x754427,
    elm = 0xa77143,
    oak = 0xbf9263,
    ivory = 0xe9e7df,
    white = 0xf6f5ef,
    slate = 0x262d2f,
    bronze = 0xa47d51,
    metal = 0x8e8f84,
    green = 0x255554,
    strip = 0xfff4d2,
    cloth = 0x315b86,
    carpet = 0x6c7f98,
    stone = 0x897668
  const wings = [0x396761, 0xc59153, 0x235076, 0x30696d, 0xab773e]
  const face = -14.61,
    south = 11.72,
    side = 19.79,
    ht = 4.13,
    mid = (south + face) / 2,
    length = south - face,
    bounds = [-20.45, face - 0.745, 20.45, 12.47]
  const signs = [-1, 1]
  function salon(H, B, F) {
    const books = [],
      panes = [],
      random = rng(8058)
    const box = (...a) => B.box(...a)
    function pole(a, b, r, c = metal, tag = 207) {
      B.tube(vec(...a), vec(...b), r, c, tag, 7)
    }
    function label(text, x, y, z, w, h, angle = 0, fg = '#fff4dc', bg = '', font = 'sans') {
      B.sign(text, x, y, z, w, h, angle, fg, bg, font)
    }
    function block(x, z, w, d) {
      F.rect(x, z, w, d, 'building')
      H.deskShade(x, z, w, d)
    }
    function span(x1, x2, z1, z2, y, h, c, t = 0) {
      box((x1 + x2) * 0.5, y, (z1 + z2) * 0.5, x2 - x1, h, z2 - z1, c, t)
    }
    function glass(x, y, z, w, h, a = 0) {
      panes.push(
        new T.Matrix4()
          .makeRotationY(-a)
          .scale(vec(w, h, 1))
          .setPosition(x, y, z),
      )
    }
    function windows() {
      box(0, 3.86, face, side * 2, 0.581, 0.237, ivory)
      for (const s of signs) {
        const n = 7,
          w = (side - 1.223) / n
        for (let i = 0; i < n; i++) {
          const x = s * (1.223 + (i + 0.5) * w)
          const u = s * (1.223 + i * w)
          box(u, 1.86, face, 0.085, 3.69, 0.153, slate)
          box(x, 3.021, face, w, 0.078, 0.134, slate)
          box(x, 0.192, face, w, 0.159, 0.223, slate)
          box(x, 0.091, face, w, 0.181, 0.248, walnut, 203)
          glass(x, 1.934, face, w, 3.528)
          if (i % 2 === 1) {
            box(u, ht / 2, face + 0.217, 0.391, ht, 0.474, walnut, 203)
            box(u, 0.184, face + 0.217, 0.433, 0.369, 0.512, slate)
            block(u, face + 0.217, 0.429, 0.512)
          }
          if (i === 1 || i === 4) {
            box(x + w * 0.206, 1.59, face, 0.046, 2.831, 0.051, slate)
            box(x + w * 0.333, 1.21, face, w * 0.31, 0.047, 0.061, slate)
          }
        }
        // Sliding glass panels leave a walkable opening to the garden.
        box(1.279 * s, 1.677, face + 0.127, 0.102, 3.341, 0.136, slate)
        box(s * 1.37, 1.46, face + 0.222, 0.041, 0.814, 0.045, metal, 207)
        box(s * 2.229, 1.255, face + 0.163, 1.819, 0.113, 0.016, 0xe8e7dd)
      }
      box(0, 0.012, face + 0.129, 2.58, 0.034, 0.314, metal, 207)
      box(0, 3.197, face + 0.159, 3.658, 0.551, 0.274, green)
      label('馆后花园    ↑', 0, 3.192, face + 0.312, 3.167, 0.417)
      // The open centre bay looks between the columns onto the front steps.
      glass(0, 1.636, south - 0.077, 4.932, 3.272, PI)
      for (const s of signs) {
        for (const u of [1.218, 2.437])
          box(u * s, 1.632, south - 0.12, 0.077, 3.264, 0.128, slate, 207)
        box(1.827 * s, 1.059, south - 0.182, 1.171, 0.108, 0.046, 0xdcddd7)
        box(1.827 * s, 0.095, south - 0.122, 1.241, 0.159, 0.131, slate)
      }
      box(0, 2.732, south - 0.126, 4.992, 0.081, 0.122, slate, 207)
      box(0, 3.213, south - 0.126, 4.992, 0.117, 0.123, slate, 207)
      for (const s of signs) box(1.292 * s, 1.248, south - 0.246, 0.041, 0.891, 0.046, bronze, 207)
      label('前 门   ·   出 口', 0, 3.549, south - 0.188, 2.715, 0.446, PI, '#fff1d5', '#285650')
    }
    function shell() {
      F.rect(0, mid, 2 * side - 0.089, length - 0.12, 'paved')
      span(-side, side, face, south, -0.12, 0.237, stone, 228)
      span(-side, side, face, -6.047, 0.003, 0.012, carpet, 227)
      span(-side, side, -6.029, -5.907, 0.004, 0.013, slate, 207)
      span(6.841, side, -5.887, south, 0.003, 0.012, carpet, 227)
      span(-side, side, face, south, ht + 0.108, 0.216, 0x282721)
      for (const s of signs)
        box((s * (side + 2.44)) / 2, ht * 0.5, south, side - 2.44, ht, 0.206, ivory)
      box(0, (ht + 3.266) / 2, south, 4.892, ht - 3.266, 0.206, ivory)
      for (const s of signs) {
        box(s * side, ht * 0.5, mid, 0.218, ht, length, ivory)
        box(s * side, 0.084, mid, 0.273, 0.173, length, slate)
        for (let j = 0; j < 6; j++) {
          const x = s * (3.132 + (j + 0.5) * 2.74)
          box(x, ht * 0.478, south - 0.124, 2.717, ht * 0.957, 0.123, elm, 203)
          box(x - 1.336 * s, ht * 0.48, south - 0.261, 0.117, ht * 0.96, 0.186, walnut, 203)
        }
      }
      // Long parallel wooden baffles, interrupted by white recessed strips.
      for (let i = -104; i <= 104; i++) {
        const x = i * 0.188
        box(x, ht - 0.089, mid, 0.066, 0.174, length, i % 3 === 0 ? 0x96633a : elm, 203)
      }
      for (let i = -5; i <= 5; i++) {
        const x = i * 3.384
        for (let j = 0; j < 6; j++) {
          const z = -12.682 + 4.157 * j
          box(x, 3.923, z, 0.221, 0.102, 2.493, slate)
          box(x, 3.858, z, 0.183, 0.046, 2.392, white, 201)
        }
      }
      for (const x of [-13.12, -5.107, 5.107, 13.12])
        for (const z of [-9.485, 1.947, 8.688]) {
          box(x, 3.849, z, 0.982, 0.14, 0.978, white)
          box(x, 3.759, z, 0.861, 0.047, 0.868, slate)
          box(x, 3.725, z, 0.714, 0.047, 0.713, ivory)
          for (let i = -4; i <= 4; i++) box(x + i * 0.071, 3.693, z, 0.022, 0.015, 0.55, 0x8c9490)
        }
      for (const s of signs) {
        // Align the mid-column with the study partition, clear of the cross aisle.
        for (const z of [-5.461, 1.063, 7.529]) {
          const x = s * 6.642
          box(x, 1.985, z, 0.411, 3.97, 0.49, walnut, 203)
          block(x, z, 0.431, 0.497)
          box(x, 0.176, z, 0.447, 0.342, 0.533, slate)
        }
        pole([s * 1.42, 3.97, -5.493], [s * 1.42, 3.313, -5.493], 0.018, slate)
      }
      box(-0.298, 3.141, -5.493, 3.218, 0.603, 0.138, walnut, 203)
      label('4F    四楼阅览区   →', -0.298, 3.139, -5.411, 2.979, 0.489)
      box(-0.298, 3.141, -5.572, 3.24, 0.617, 0.038, green)
      label('沙河图书馆   ·   前门   ↑', -0.298, 3.141, -5.607, 2.934, 0.434, PI)
      windows()
    }
    function shade(x, z, s) {
      // A bent metal stem reaches from the base beside the chair to
      // the cone-shaped shade above the reading table.
      const base = z + s * 1.037
      B.col(x, base, 0.009, 0.058, 0.231, metal, 207, 12)
      F.stump(x, base, 0.129)
      pole([x, 0.042, base], [x, 1.706, base], 0.019)
      let p = [x, 1.706, base]
      for (let i = 1; i <= 14; i++) {
        const a = (i * 2.036) / 14
        const q = [x, 1.706 + 0.712 * Math.sin(a), base - s * 0.672 * (1 - Math.cos(a))]
        pole(p, q, 0.021)
        p = q
      }
      pole(p, [x, 2.204, p[2]], 0.02)
      B.col(x, p[2], 1.922, 2.252, 0.281, ivory, 214, 20, 0.171)
      B.col(x, p[2], 1.911, 1.933, 0.288, white, 201, 20, 0.285)
    }
    function chair(x, z, s, c) {
      for (const a of signs)
        for (const b of signs) {
          pole(
            [x + a * 0.304, 0.013, z + b * 0.312],
            [x + a * 0.236, 0.393, z + b * 0.251],
            0.036,
            oak,
            203,
          )
        }
      box(x, 0.353, z, 0.685, 0.133, 0.729, c, 210)
      B.ball(x, 0.437, z, 0.387, 0.092, 0.388, tint(c, 1.052), 210, 10, 5)
      // Tapered wing back and piping, with a shallow upholstered headrest.
      const u = x + s * 0.331
      const rim = (x1, h1, w1, x2, h2, w2, c) => {
        const p = [x1, h1, z - w1],
          q = [x1, h1, z + w1],
          r = [x2, h2, z + w2],
          t = [x2, h2, z - w2]
        B.quad(p, q, r, t, c, 210)
        B.quad(q, p, t, r, c, 210)
      }
      rim(u, 0.351, 0.305, u + s * 0.103, 1.183, 0.383, c)
      B.ball(u - s * 0.034, 0.745, z, 0.135, 0.394, 0.341, c, 210, 11, 7)
      B.ball(u + s * 0.053, 1.104, z, 0.125, 0.177, 0.393, tint(c, 1.05), 210, 12, 6)
      for (const a of signs) {
        const v = z + a * 0.341
        B.ball(x, 0.577, v, 0.349, 0.128, 0.069, c, 210, 10, 5)
        B.ball(x, 0.486, v, 0.314, 0.133, 0.055, c, 210, 10, 5)
        B.ball(u - s * 0.004, 0.963, v, 0.164, 0.29, 0.071, c, 210, 9, 6)
        pole(
          [u + s * 0.018, 0.409, v],
          [u + s * 0.112, 1.171, z + a * 0.386],
          0.009,
          tint(c, 1.167),
          210,
        )
      }
      block(x, z, 0.869, 0.844)
    }
    function nook(x, z, i, j) {
      B.col(x, z, 0.016, 0.067, 0.347, metal, 207, 16)
      B.col(x, z, 0.043, 0.746, 0.054, metal, 207, 9)
      B.col(x, z, 0.704, 0.739, 0.734, oak, 203, 24)
      B.col(x, z, 0.735, 0.772, 0.736, ivory, 0, 24)
      F.stump(x, z, 0.674)
      H.deskShade(x, z, 1.482, 1.441)
      for (const s of signs) {
        chair(x + s * 1.136, z, s, wings[(j * 2 + i + (s > 0 ? 0 : 2)) % wings.length])
        books.push([x + s * 0.385, z, 0, (-s * PI) / 2])
      }
      shade(x, z, j % 2 === 0 ? -1 : 1)
    }
    function bookwall(x, z, w) {
      const count = Math.round(w / 1.212)
      box(x, 1.819, z, w, 3.638, 0.468, walnut, 203)
      block(x, z + 0.146, w, 0.864)
      for (let i = 0; i <= count; i++) {
        const u = x + w * (i / count - 0.5)
        box(u, 1.816, z + 0.265, i % 3 ? 0.059 : 0.216, 3.63, 0.586, i % 3 ? elm : walnut, 203)
      }
      for (let j = 0; j < 8; j++) {
        const y = 0.135 + 0.391 * j
        box(x, y, z + 0.336, w, 0.069, 0.494, elm, 203)
        box(x, y + 0.329, z + 0.486, w, 0.024, 0.035, strip, 214)
        for (let i = 0; i < count; i++) {
          const u = x + w * ((i + 0.5) / count - 0.5)
          const wide = w / count - 0.198
          const h = 0.219 + random() * 0.085
          box(u, y + 0.033 + h / 2, z + 0.346, wide, h, 0.263, 0x9d8464, 216)
          if (random() > 0.37) {
            box(u + wide * 0.242, y + 0.184, z + 0.487, 0.059, 0.303, 0.081, 0xf6e7b6)
            box(u + wide * 0.242, y + 0.102, z + 0.531, 0.054, 0.022, 0.014, green)
          }
        }
      }
      box(x, 3.349, z + 0.295, w, 0.41, 0.46, elm, 203)
    }
    function table(x, z, n = 2) {
      const width = n * 1.366 + 0.134
      box(x, 0.741, z, width, 0.063, 1.087, elm, 203)
      box(x, 0.682, z, width - 0.096, 0.054, 0.932, slate)
      for (const s of signs)
        for (const a of signs)
          box(x + s * (width / 2 - 0.123), 0.344, z + a * 0.44, 0.061, 0.692, 0.061, slate, 207)
      block(x, z, width, 1.054)
      for (let j = 0; j < n; j++) {
        const u = x + (j + 0.5 - n * 0.5) * 1.366
        books.push([u, z + 0.048, 0])
        const v = z + 0.799
        box(u, 0.431, v, 0.489, 0.061, 0.466, walnut, 203)
        box(u, 0.816, v + 0.207, 0.504, 0.243, 0.057, elm, 203)
        for (const s of signs) {
          box(u + 0.197 * s, 0.421, v + 0.172, 0.041, 0.842, 0.054, walnut, 203)
          box(u + 0.197 * s, 0.214, v - 0.161, 0.043, 0.428, 0.047, walnut, 203)
        }
        block(u, v, 0.523, 0.49)
        box(u, 0.783, z - 0.422, 0.408, 0.019, 0.122, slate)
        for (let i = -1; i <= 1; i++) {
          box(u + i * 0.124, 0.797, z - 0.422, 0.103, 0.014, 0.093, ivory)
          for (const s of signs)
            box(u + i * 0.124 + 0.022 * s, 0.806, z - 0.421, 0.012, 0.006, 0.045, slate)
        }
      }
    }
    function carrels() {
      for (let i = 0; i < 4; i++) {
        const z = -3.238 + 3.902 * i,
          x = 15.972
        table(17.906, z - 0.519, 1)
        // Diffuse clerestory glazing above the frosted carrel partitions.
        box(side - 0.148, 2.781, z, 0.062, 1.999, 3.547, 0xdbe6e0, 229)
        for (const h of [1.794, 3.181, 3.796])
          box(side - 0.187, h, z, 0.127, 0.059, 3.628, metal, 207)
        for (let j = -2; j <= 2; j++)
          box(side - 0.181, 2.79, z + 0.892 * j, 0.083, 2.047, 0.047, metal, 207)
        box(side - 0.229, 1.775, z, 0.274, 0.086, 3.664, ivory)
        shade(18.971, z - 0.603, 1)
        for (const v of [z - 1.826, z + 1.826]) {
          box(17.846, 1.33, v, 3.864, 2.66, 0.052, 0x9eada9, 207)
          box(17.861, 2.701, v, 3.907, 0.082, 0.086, slate)
          block(17.846, v, 3.85, 0.092)
        }
        for (const v of [z - 1.826, z - 0.603, z + 1.826]) {
          box(x, 1.333, v, 0.067, 2.666, 0.077, slate)
        }
        // A clear opening remains between the glass door leaf and its jamb.
        glass(x, 1.347, z - 1.202, 1.183, 2.566, PI / 2)
        box(x, 2.706, z, 0.059, 0.068, 3.723, slate)
        box(x, 0.062, z - 1.197, 0.086, 0.081, 1.285, slate)
        block(x, z - 1.197, 0.117, 1.285)
        const a = -0.644,
          u = x - 0.319,
          v = z + 1.362
        glass(u, 1.324, v, 1.149, 2.522, a + PI / 2)
        for (const y of [0.08, 2.583]) box(u, y, v, 1.154, 0.057, 0.052, slate, 207, a + PI / 2)
        for (const s of signs) {
          const px = u + s * 0.336,
            pz = v + s * 0.454
          box(px, 1.341, pz, 0.061, 2.596, 0.071, slate)
          F.stump(px, pz, 0.112)
        }
        F.stump(u, v, 0.232)
        box(x - 0.067, 1.53, z - 0.894, 0.092, 0.413, 0.293, slate)
        label('0' + (i + 1), x - 0.118, 1.53, z - 0.894, 0.236, 0.264, PI / 2, '#e2eddd')
        box(17.914, 1.671, z - 1.764, 2.61, 0.957, 0.027, 0xeff2e6)
        label('独 立 研 修 室', 17.914, 1.674, z - 1.743, 1.911, 0.296, 0, '#376465')
      }
    }
    function clothTable(x, z) {
      box(x, 0.457, z, 3.644, 0.873, 1.411, cloth, 210)
      box(x, 0.872, z, 3.715, 0.067, 1.482, cloth, 210)
      box(x, 0.266, z + 0.712, 3.65, 0.032, 0.034, white)
      block(x, z, 3.728, 1.501)
      const palette = [0x375b4f, 0x283e5d, 0x963c34, 0xda9362, 0xe7e5d8, 0xb8c1b4]
      for (let i = 0; i < 9; i++) {
        const u = x + (i - 4) * 0.391
        const h = 0.305 + 0.146 * random()
        box(u, 0.907 + h * 0.5, z - 0.326, 0.34, h, 0.061, palette[i % 6])
        box(u, 1.072, z - 0.289, 0.261, 0.108, 0.015, ivory)
        const n = (i % 3) + 2
        for (let j = 0; j < n; j++) {
          const v = u + 0.054 * (random() - 0.5)
          box(v, 0.926 + j * 0.048, z + 0.229, 0.347, 0.047, 0.465, palette[(j + i) % 6], 203)
          box(v, 0.926 + j * 0.048, z + 0.39, 0.331, 0.034, 0.152, ivory)
        }
      }
      label('新  书  展  示', x, 0.579, z + 0.73, 1.739, 0.294)
    }
    shell()
    // Oak and marble reading gallery to the left, blue-carpeted study
    // rooms to the right. Keep the open aisle between the two entrances.
    for (const a of signs) {
      const x = 10.924 * a
      span(a > 0 ? 2.339 : -side, a > 0 ? side : -2.339, -5.711, -5.533, 1.998, 3.994, elm, 203)
      block(x, -5.617, 17.12, 0.172)
      for (let i = 0; i < 8; i++) {
        const u = a * (2.428 + i * 2.388)
        box(u, 2.007, -5.831, 0.158, 3.977, 0.314, walnut, 203)
        box(u, 2.023, -5.461, 0.149, 3.949, 0.214, walnut, 203)
      }
      for (let i = 0; i < 4; i++) {
        nook(a * (3.939 + i * 4.414), -12.204, i, a === 1 ? 0 : 2)
        nook(a * (3.939 + i * 4.414), -7.442, i + 1, a === 1 ? 1 : 3)
      }
    }
    bookwall(-10.886, -5.082, 14.846)
    bookwall(4.474, -5.007, 3.61)
    for (let j = 0; j < 4; j++) {
      for (const x of [-16.881, -11.534]) table(x, -2.787 + j * 3.655)
      table(11.365, -3.185 + j * 3.311)
    }
    for (const z of [-2.537, 1.391, 5.306]) table(-4.158, z)
    clothTable(-4.262, 8.788)
    carrels()
    const post = (x, z, w, d) => {
      box(x, 2.016, z, w, 4.038, d, elm, 203)
      block(x, z, w, d)
    }
    post(6.642, -2.204, 0.281, 6.748)
    post(6.642, 6.201, 0.281, 2.662)
    box(6.642, 3.427, 3.034, 0.331, 1.16, 3.852, walnut, 203)
    label('阅览区', 6.466, 3.19, 3.04, 1.917, 0.427, PI / 2)
    label('独 立 研 修 室    →', 11.647, 2.814, -5.39, 4.174, 0.548)
    // Brass lettering and a return counter do not obstruct the east aisle.
    const x = 4.508,
      z = 5.796
    box(x, 0.524, z, 3.72, 1.031, 1.11, elm, 203)
    box(x, 1.062, z, 3.85, 0.065, 1.246, stone)
    for (let i = -12; i <= 12; i++)
      box(x + 0.137 * i, 0.501, z + 0.562, 0.062, 0.953, 0.038, walnut, 203)
    block(x, z, 3.854, 1.251)
    label('借 阅 服 务', x, 0.689, z + 0.615, 2.155, 0.408)
    for (const s of signs) {
      const u = x + s * 0.947
      box(u, 1.421, z, 0.613, 0.39, 0.099, slate)
      box(u, 1.172, z, 0.13, 0.202, 0.064, metal)
      box(u, 1.108, z, 0.39, 0.026, 0.263, metal)
    }
    const cover = new T.MeshBasicMaterial({
      color: 0x97b3ae,
      transparent: true,
      opacity: 0.193,
      depthWrite: false,
      side: T.DoubleSide,
    })
    const sheets = new T.InstancedMesh(new T.PlaneGeometry(), cover, panes.length)
    panes.forEach((m, i) => sheets.setMatrixAt(i, m))
    sheets.instanceMatrix.needsUpdate = true
    H.scene.add(sheets)
    H.mountBooks(B, books)
  }
  Campus.libraries = {
    ...Campus.libraries,
    沙河图书馆: {
      key: 'shaheSalon',
      bounds,
      pitch: -0.018,
      caption: '沙河图书馆 · 一楼',
      through: { face },
      streetWindow: {
        offset: 0,
        level: 0.142,
        face,
        trim: 0.764,
        twoSided: true,
        frontLevel: 0.862,
        frontTrim: 0.918,
      },
      lighting: 'salon',
      hint: '沿中间过道可走到另一侧。点书坐下，按 V 去四楼',
      build: salon,
    },
  }
})()
