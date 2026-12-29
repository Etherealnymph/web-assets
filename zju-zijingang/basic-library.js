/* 浙江大学基础图书馆。参考馆方公布的环形楼梯、阅览廊、书墙与木墩。
 * 两层连接方式和尺寸是游览示意。弧形梯两端与各自的楼面平接。
 */
;(() => {
  const { PI, T, Ground, vec, rng, tint } = Campus
  const deck = 4.301,
    ceiling = 8.18
  const west = -10.76,
    east = 12.5,
    north = -12.42,
    south = 11.82
  const bounds = [west - 0.7, north - 0.7, east + 0.7, south + 0.72]
  const opening = [west, north, east, north, east, south, west, south]
  const plaster = 0xf3eee6,
    limestone = 0xe5d6b9,
    steel = 0x4e4d4c,
    aluminium = 0xb4b6af,
    ink = 0x332a28,
    oak = 0xb57942,
    honey = 0xd49957,
    dark = 0x543725,
    glass = 0xa7c6be,
    milk = 0xfff9d5
  const cx = 3.47,
    cz = 0.25,
    ri = 2.166,
    ro = 4.774,
    turn = PI * 1.5
  const sides = [-1, 1]
  const polar = (a, r) => [cx - Math.cos(a) * r, cz - Math.sin(a) * r]
  const point = (a, r, y) => {
    const [x, z] = polar(a, r)
    return [x, y, z]
  }
  const walkRadius = (x, z) => Math.hypot(x - cx, z - cz)
  function flight(H, B, lower, upper) {
    const steps = 32
    const arc = (r, span = turn, offset = 0, n = steps) =>
      Array.from({ length: n + 1 }, (_, i) => polar(offset + (span * i) / n, r)).flat()
    // Leave the southwest sector intact as a landing, with a continuous
    // quarter-circle guard around the open well. Only the stair links floors.
    const cut = [...arc(ro), ...arc(ri, PI * 0.5, turn, 11)]
    const soffit = deck - 0.326
    B.poly([opening, cut], deck, limestone, 202)
    B.poly([opening, cut], soffit, plaster, 208)
    B.band([cut], soffit, deck, plaster)
    B.band([cut], deck - 0.066, deck + 0.007, steel, 207)
    upper.fill([arc(ri, 2 * PI, 0, 48)], 'building')
    for (const F of [lower, upper]) {
      F.line(arc(ri), 0.166, 'building')
      F.line(arc(ro), 0.159, 'building')
    }
    lower.line([...polar(turn, ri), ...polar(turn, ro)], 0.193, 'building')
    upper.line([...polar(0, ri), ...polar(0, ro)], 0.19, 'building')
    const progress = (x, z) => {
      const radius = walkRadius(x, z)
      if (radius < ri || radius > ro) return -1
      let a = Math.atan2(cz - z, cx - x)
      if (a < 0) a += PI * 2
      return a <= turn ? a / turn : -1
    }
    H.levels = {
      lower,
      upper,
      entry: lower,
      at: ({ x, z }, field) => {
        const t = progress(x, z)
        return t < 0 ? field : t >= 0.5 ? upper : lower
      },
    }
    H.rise = (x, z) => {
      const t = progress(x, z)
      return t < 0 ? (H.field === upper ? deck : 0) : deck * t
    }
    function trim(a, b, y, h, r, base = false) {
      const section = (u, v, w, c = plaster, tag = 0) =>
        B.quad(
          point(a, r, y + u),
          point(b, r, h + u),
          point(b, r, h + v),
          point(a, r, y + v),
          c,
          tag,
          w,
          1,
        )
      const rail = (rise, thick, colour) =>
        B.tube(vec(...point(a, r, y + rise)), vec(...point(b, r, h + rise)), thick, colour, 207, 7)
      if (base) {
        section(-0.37, 0.092, 0.56)
        section(0.092, 0.137, 0.56, dark, 203)
      } else {
        section(0, 0.112, 0.36)
      }
      for (let i = 0; i < 4; i++) rail(0.225 + i * 0.183, 0.0138, steel)
      rail(0.978, 0.051, steel)
      rail(1.022, 0.024, aluminium)
    }
    function post(a, r, y) {
      const [x, z] = polar(a, r)
      B.col(x, z, y + 0.056, y + 0.958, 0.034, steel, 207, 8)
      B.col(x, z, y + 0.119, y + 0.152, 0.087, steel, 207, 8)
    }
    for (let i = 0; i < steps; i++) {
      const a = (turn * i) / steps,
        b = (turn * (i + 1)) / steps
      const y = (deck * i) / steps,
        h = (deck * (i + 1)) / steps
      const tread = [...polar(a, ri), ...polar(a, ro), ...polar(b, ro), ...polar(b, ri)]
      B.poly([tread], h, i % 2 ? 0xe3d5c1 : 0xe1d3bf, 202)
      B.quad(point(a, ri, y), point(a, ro, y), point(a, ro, h), point(a, ri, h), 0xb49d83)
      B.quad(
        point(a, ri, y - 0.345),
        point(a, ro, y - 0.345),
        point(b, ro, h - 0.345),
        point(b, ri, h - 0.345),
        plaster,
      )
      // Narrow anti-slip insert and a recessed tread lamp every fourth riser.
      B.quad(
        point(a + 0.008, ri + 0.08, h + 0.002),
        point(a + 0.008, ro - 0.08, h + 0.002),
        point(a + 0.018, ro - 0.08, h + 0.002),
        point(a + 0.018, ri + 0.08, h + 0.002),
        0x766956,
      )
      if (i % 4 === 1)
        B.quad(
          point(a - 0.002, ro - 0.55, y + 0.034),
          point(a - 0.002, ro - 0.19, y + 0.034),
          point(a - 0.002, ro - 0.19, y + 0.088),
          point(a - 0.002, ro - 0.55, y + 0.088),
          milk,
          214,
        )
      for (const r of [ri, ro]) {
        trim(a, b, y, h, r, true)
        if (i % 2 === 0) post(a, r, y)
      }
      // A second rail on the edge of the gallery prevents crossing the
      // stair void from the upper stacks. It meets the rising rail at the top.
      trim(a, b, deck, deck, ro + 0.094)
      if (i % 2 === 0) post(a, ro + 0.094, deck)
    }
    for (const r of [ri, ro]) post(turn, r, deck)
    for (let i = 0; i < 12; i++) {
      const a = turn + (PI * i) / 24
      trim(a, a + PI / 24, deck, deck, ri)
      if (i % 2 === 1) post(a, ri, deck)
    }
    // Close the stair-head at ground level and protect the upper opening.
    const left = cx - ro,
      right = cx - ri
    B.box((left + right) / 2, deck + 0.554, cz, right - left, 0.985, 0.078, plaster)
    B.box((left + right) / 2, deck + 1.039, cz, right - left + 0.08, 0.075, 0.126, steel, 207)
    B.box(cx, soffit * 0.5, cz + cx, 0.155, soffit, ro - ri, plaster)
    B.box(cx - 0.089, 1.91, cz + cx, 0.045, 1.316, 1.55, oak, 203)
    B.box(cx - 0.127, 1.92, cz + cx, 0.063, 1.156, 1.41, 0x27535b)
    for (const [i, line] of ['基础图书馆', '← 上楼阅览', '借阅服务台'].entries())
      B.sign(
        line,
        cx - 0.164,
        2.264 - i * 0.338,
        cz + cx,
        1.193,
        0.206,
        PI / 2,
        '#ffebbb',
        '',
        'sans',
      )
    // Ring of recessed downlights, visible from the foot of the stairs.
    B.col(cx, cz, ceiling - 0.134, ceiling - 0.017, ri + 0.19, 0xb5aa97, 0, 48)
    B.col(cx, cz, ceiling - 0.168, ceiling - 0.111, ri + 0.137, 0xf1e8d6, 208, 48)
    for (let i = 0; i < 12; i++) {
      const [x, z] = polar((i * PI) / 6, 1.704)
      B.col(x, z, ceiling - 0.186, ceiling - 0.152, 0.093, ink, 0, 12)
      B.col(x, z, ceiling - 0.197, ceiling - 0.178, 0.063, milk, 201, 12)
    }
  }
  function library(H, B, lower) {
    const upper = new Ground(bounds, 16)
    const random = rng(237812466)
    const bookSpots = []
    const box = (...args) => B.box(...args)
    const block = (F, x, z, w, d) => {
      F.rect(x, z, w, d, 'building')
      if (F === lower && x - w / 2 > -8 && z - d / 2 > -7 && d < 3) H.deskShade(x, z, w, d, 0.23)
    }
    for (const floor of [lower, upper]) floor.fill([opening], 'paved')
    B.poly([opening], 0, limestone, 202)
    B.poly([opening], ceiling, plaster, 208)
    B.band([opening], -0.04, ceiling + 0.07, plaster)
    flight(H, B, lower, upper)

    // Recessed fittings stay aligned on both levels. No fittings span the void.
    for (const z of [-9.125, -5.475, -1.825, 1.825, 5.475, 9.125]) {
      for (let i = -4; i <= 3; i++) {
        const x = (i + 0.5) * 2.8
        for (const top of [deck - 0.326, ceiling]) {
          if (walkRadius(x, z) < (top === ceiling ? 3.04 : 5.74)) continue
          box(x, top - 0.026, z, 0.446, 0.052, 1.374, aluminium)
          for (const s of sides) box(x + s * 0.106, top - 0.067, z, 0.087, 0.04, 1.287, milk, 201)
        }
      }
    }
    // Interior windows are a single instanced draw. Gaps between the
    // wooden stiles at z=±4.8 are actual doorways into the reading rooms.
    const windows = []
    function pane(x, y, z, height, len) {
      windows.push(
        new T.Matrix4()
          .makeRotationY(PI * 0.5)
          .scale(vec(len, height, 1))
          .setPosition(x, y, z),
      )
    }
    function partitions(x, y, F) {
      const cuts = [
        [-11.96, -5.86],
        [-3.84, 3.79],
        [5.86, 11.52],
      ]
      for (const [left, right] of cuts) {
        const z = (left + right) / 2,
          span = right - left
        block(F, x, z, 0.156, span)
        const n = Math.ceil(span / 1.439)
        box(x, y + 0.103, z, 0.157, 0.206, span, oak, 203)
        box(x, y + 2.901, z, 0.204, 0.395, span, honey, 203)
        for (let i = 0; i <= n; i++) {
          const v = left + (span * i) / n
          box(x, y + 1.52, v, 0.149, 3.029, 0.078, aluminium, 207)
          if (i < n) pane(x, y + 1.454, v + span / (2 * n), 2.485, span / n)
        }
        for (const s of sides) {
          box(x + 0.012 * s, y + 0.934, z, 0.023, 0.123, span, glass)
          box(x + 0.012 * s, y + 0.821, z, 0.017, 0.023, span, aluminium)
        }
      }
      for (const z of [-4.85, 4.825]) {
        for (const s of sides) {
          box(x, y + 1.344, z + 1.016 * s, 0.307, 2.688, 0.13, honey, 203)
          box(x + 0.13, y + 1.229, z + 1.014 * s, 0.092, 0.52, 0.064, aluminium, 207)
        }
        box(x, y + 2.84, z, 0.33, 0.515, 2.11, oak, 203)
        for (const s of sides) {
          box(x + 0.184 * s, y + 2.833, z, 0.069, 0.262, 1.549, 0x41544e)
          B.sign(
            z < 0 ? '自习阅览室' : '静音研修室',
            x + 0.221 * s,
            y + 2.833,
            z,
            1.398,
            0.218,
            (-s * PI) / 2,
            '#fff4d3',
            '',
            'sans',
          )
        }
      }
      box(x, y + 3.524, -0.183, 0.327, 0.891, 23.722, plaster)
    }
    function stacks(x, y, z, len, F) {
      const n = Math.ceil(len / 1.08)
      const h = 2.526,
        board = 0x392c2a
      block(F, x, z, len + 0.054, 0.537)
      box(x, y + 1.235, z, len, 2.48, 0.354, ink)
      for (let j = 0; j < 6; j++) {
        const base = y + 0.159 + j * 0.391
        box(x, base, z, len, 0.044, 0.536, board, 203)
        box(x, base + 0.172, z, len - 0.044, 0.274, 0.416, 0x806d5d, 216)
        for (const s of sides) box(x, base - 0.009, z + s * 0.268, len, 0.023, 0.019, aluminium)
      }
      for (let i = 0; i <= n; i++) {
        const u = x + len * (i / n - 0.5)
        box(u, y + h / 2, z, 0.057, h, 0.558, board, 203)
        if (i < n) box(u + len / (2 * n), y + 2.348, z + 0.278, 0.209, 0.071, 0.018, 0xede7d7)
      }
      box(x, y + h - 0.054, z, len + 0.055, 0.108, 0.587, board, 203)
      box(x, y + 0.069, z, len + 0.01, 0.138, 0.574, board, 203)
    }
    function leaves(x, y, z, s) {
      B.col(x, z, y, y + 0.309 * s, 0.139 * s, 0x9b5140, 0, 12, 0.195 * s)
      B.col(x, z, y + 0.276 * s, y + 0.326 * s, 0.214 * s, 0xad6542, 203, 12)
      B.col(x, z, y + 0.325 * s, y + 0.34 * s, 0.179 * s, ink)
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4,
          h = (0.538 + random() * 0.359) * s
        const dir = vec(Math.cos(a), 0, Math.sin(a))
        const leaf = (r, dy, u = 0) => [
          x + s * (r * dir.x - u * dir.z),
          y + h + s * dy,
          z + s * (r * dir.z + u * dir.x),
        ]
        B.tube(vec(x, y + 0.326 * s, z), vec(...leaf(0.103, 0)), s * 0.008, 0x527842, 0, 4)
        const hue = tint(0x508642, 0.79 + 0.44 * random())
        for (const side of sides)
          B.quad(
            leaf(0.103, 0),
            leaf(0.26, 0.075, side * 0.079),
            leaf(0.425, -0.042),
            leaf(0.267, 0.106),
            hue,
          )
      }
    }
    function drums(x, y, z, F) {
      const drum = (u, v, r, h) => {
        const n = 7
        const radius = (t) => r * (0.806 + 0.194 * Math.sin(PI * t))
        for (let j = 0; j < n; j++) {
          const t = j / n,
            q = (j + 1) / n
          B.col(u, v, y + t * h, y + q * h, radius(t), j % 2 ? oak : honey, 203, 22, radius(q))
        }
        B.col(u, v, y + h, y + h + 0.014, r * 0.766, oak, 203, 22)
        block(F, u, v, r * 1.82, r * 1.82)
      }
      drum(x, z, 0.697, 0.73)
      for (let i = 0; i < 5; i++)
        drum(
          x + Math.sin((2 * PI * i) / 5) * 1.044,
          z + Math.cos((2 * PI * i) / 5) * 1.044,
          0.291,
          0.395,
        )
      leaves(x, y + 0.747, z, 0.824)
    }
    function desk(x, y, z, n, F) {
      const width = 1.49 * n + 0.147,
        ht = y + 0.738
      block(F, x, z, width, 0.917)
      box(x, ht, z, width, 0.076, 0.917, honey, 203)
      box(x, ht - 0.097, z, width - 0.114, 0.142, 0.783, oak, 203)
      for (const s of sides) {
        const u = x + s * (width / 2 - 0.139)
        box(u, y + 0.344, z, 0.069, 0.687, 0.757, oak, 203)
        box(u, ht + 0.054, z - 0.186, 0.112, 0.044, 0.293, steel, 207)
        box(u, ht + 0.315, z - 0.228, 0.036, 0.564, 0.045, steel, 207)
        box(u, ht + 0.609, z - 0.097, 0.143, 0.05, 0.402, steel, 207)
        box(u, ht + 0.575, z - 0.091, 0.091, 0.017, 0.335, milk, 214)
      }
      for (let i = 0; i < n; i++) {
        const u = x + 1.49 * (i - (n - 1) * 0.5),
          v = z + 0.751
        bookSpots.push([u, z, y])
        block(F, u, v, 0.514, 0.522)
        for (const s of sides) {
          box(u + 0.22 * s, y + 0.211, v - 0.217, 0.051, 0.44, 0.051, oak, 203)
          box(u + 0.22 * s, y + 0.429, v + 0.215, 0.05, 0.858, 0.057, oak, 203)
        }
        box(u, y + 0.437, v, 0.508, 0.056, 0.48, honey, 203)
        for (let j = 0; j < 4; j++)
          box(u, y + 0.558 + j * 0.093, v + 0.219, 0.495, 0.062, 0.033, honey, 203)
      }
    }
    for (const [F, y] of [
      [lower, 0],
      [upper, deck],
    ]) {
      partitions(-6.28, y, F)
      for (const z of [-10.42, -7.14, -2.71, 0.477, 3.12, 6.856, 9.818]) desk(-8.573, y, z, 2, F)
      for (const x of [-3.33, 2.33, 8.48]) stacks(x, y, -11.921, 5.084, F)
      for (const x of [1.517, 7.667]) stacks(x, y, -8.949, 4.884, F)
      for (const z of [-6.153, -1.703, 2.762, 7.484]) {
        desk(10.424, y, z, 2, F)
        const x = east - 0.076
        box(x, y + 1.913, z, 0.055, 2.952, 4.36, 0xaccacb, 212)
        for (let j = -1; j <= 1; j++)
          box(x - 0.073, y + 1.917, z + j * 1.434, 0.089, 3.14, 0.068, aluminium)
        for (const h of [0.44, 2.64, 3.395]) box(x - 0.058, y + h, z, 0.143, 0.075, 4.48, aluminium)
        for (let j = 0; j < 9; j++)
          box(x - 0.113, y + 3.341 - 0.081 * j, z, 0.11, 0.04, 4.364, plaster)
      }
      for (const x of [-5.942, 8.498])
        for (const z of [-7.462, 7.18]) {
          block(F, x, z, 0.48, 0.479)
          box(x, y + 1.988, z, 0.48, 3.996, 0.48, 0xc5c1b8, 207)
          box(x, y + 0.153, z, 0.519, 0.306, 0.512, steel, 207)
        }
      for (const [x, z] of [
        [-5.885, -9.784],
        [8.32, -6.817],
        [7.823, 10.439],
        [-5.364, 10.187],
      ]) {
        leaves(x, y, z, 1.739)
        block(F, x, z, 0.526, 0.526)
      }
      drums(-3.53, y, -8.631, F)
      // A contrast strip on the baseboard frames each level.
      B.band(
        [
          [
            west + 0.107,
            north + 0.107,
            east - 0.107,
            north + 0.107,
            east - 0.107,
            south - 0.107,
            west + 0.107,
            south - 0.107,
          ],
        ],
        y,
        y + 0.155,
        0xa3967e,
      )
      for (let i = 0; i < 6; i++)
        box(west + 0.087, y + 2.55, -10.42 + i * 3.924, 0.202, 0.44, 2.083, oak, 203)
    }

    // Service counter and self-check terminal.
    const u = -3.785,
      z = 3.361
    block(lower, u, z, 3.176, 1.216)
    box(u, 0.452, z, 3.167, 0.904, 1.198, honey, 203)
    box(u, 0.171, z, 3.173, 0.342, 1.211, dark, 203)
    box(u, 0.938, z, 3.298, 0.11, 1.277, plaster)
    box(u, 0.872, z + 0.61, 3.193, 0.053, 0.052, milk, 214)
    for (const x of [-4.589, -3.027]) {
      box(x, 1.133, z, 0.087, 0.284, 0.078, steel)
      box(x, 1.338, z, 0.648, 0.404, 0.048, ink)
      box(x, 1.338, z + 0.025, 0.61, 0.364, 0.013, 0x76a5a4, 212)
      box(x, 1.006, z + 0.337, 0.489, 0.033, 0.147, steel, 207)
    }
    box(u, 2.917, z, 3.21, 0.376, 0.075, 0x375b5d)
    for (const s of sides) B.col(u + s * 1.292, z, 3.079, 3.983, 0.012, steel, 207)
    B.sign('借 阅 服 务  ·  1F', u, 2.919, z + 0.041, 2.712, 0.282, 0, '#fff6d7', '', 'sans')
    B.sign('上楼请走旋梯  →', u, 2.917, z - 0.041, 2.718, 0.282, PI, '#fff6d7', '', 'sans')
    for (const z of [-0.104, 2.739, 7.523]) desk(-3.695, deck, z, 2, upper)
    // A single study carrel leaves a through aisle beside both glazed doors.
    for (const F of [lower, upper]) desk(-3.134, F === lower ? 0 : deck, -3.18, 1, F)
    desk(-3.714, 0, 7.523, 2, lower)
    for (const y of [0, deck]) desk(4.662, y, 8.796, 3, y === 0 ? lower : upper)
    // The ground floor opens directly into the gate. The upper wall is glazed.
    for (const s of sides) {
      box(1.496 * s, 1.443, south - 0.131, 0.167, 2.893, 0.252, aluminium, 207)
      box(1.316 * s, 1.442, south - 0.179, 0.237, 2.811, 0.061, glass, 212)
    }
    box(0, 1.366, south - 0.034, 2.682, 2.72, 0.047, 0xacc7c7, 212)
    box(0, 2.874, south - 0.135, 3.18, 0.337, 0.203, 0x325952)
    B.sign('出口    EXIT', 0, 2.882, south - 0.241, 1.711, 0.259, PI, '#fff7de', '', 'sans')
    box(0, 5.894, south - 0.189, 4.064, 2.592, 0.166, 0x6b4d36, 203)
    box(0, 5.894, south - 0.307, 3.81, 2.354, 0.102, 0xf9edd1)
    B.sign('浙 江 大 学', 0, 6.381, south - 0.374, 2.441, 0.539, PI, '#334a48')
    B.sign('图 书 馆   ·   基 础 馆', 0, 5.648, south - 0.374, 2.878, 0.346, PI, '#92643c')
    leaves(5.81, 0, 4.213, 1.462)
    block(lower, 5.81, 4.213, 0.447, 0.447)

    const divider = new T.InstancedMesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({
        color: glass,
        transparent: true,
        opacity: 0.226,
        depthWrite: false,
        side: T.DoubleSide,
      }),
      windows.length,
    )
    windows.forEach((m, i) => divider.setMatrixAt(i, m))
    divider.instanceMatrix.needsUpdate = true
    H.scene.add(divider)
    upper.read()
    upper.free()
    H.mountBooks(B, bookSpots)
  }
  Campus.libraries = {
    ...Campus.libraries,
    基础图书馆: {
      key: 'basicHall',
      bounds,
      enclosed: true,
      lighting: 'spiral',
      pitch: 0.034,
      caption: '基础馆 · 旋梯阅览厅',
      hint: '正前方沿旋梯上楼，左侧玻璃门内可自习。E 坐下，L 翻页',
      build: library,
    },
  }
})()
