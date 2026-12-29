/* 玉泉校区。求是路与山林前的主楼构成斜向中轴。 */
;(() => {
  const { PI, TAU, bay, facade, stadium, hardcourt, ring, vec, edges, tint, rng } = Campus
  const stone = 0xcdc1a9,
    cream = 0xf1eada,
    brick = 0xa65946,
    roof = 0x474644
  const east = -1.2125
  // Outdoor pool beside Residence 7. The mapped rectangle is the open
  // basin. The length of the adjoining shaded pool is estimated from the
  // campus photographs. Keep the service lane and Small Bridge Gate clear.
  function outdoorPools(ctx) {
    const { B } = ctx,
      b = bay(ctx, 420.43, 107.34, 0.401)
    const sand = 0xe2cfaa,
      rail = 0xb7c5c2,
      width = 20.58
    B.layer('solid', 806)
    b.plaza(1.46, -22.4, 27.68, 107.66, 0xd7c6a5, 3.72)
    // A two-storey ochre block closes the far end of the pool axis.
    b.block(0.666, -69.18, 23.932, 11.491, 0, 7.63, 0xd9af78, 100, 2, 4.24, 0x77716a)
    b.box(0.666, 3.831, -63.28, 24.06, 7.638, 0.446, 0xe1b77e)
    for (let j = 0; j < 5; j++) {
      b.box(j * 4.117 - 7.42, 3.875, -63.001, 0.233, 7.529, 0.384, 0xd1a36e)
      for (let f = 0; f < 2; f++)
        b.panes(
          j * 4.117 - 5.366,
          -62.959,
          1.962 + 3.58 * f,
          2.794,
          1.159,
          2,
          1,
          0x304953,
          0xa78867,
        )
    }
    b.panes(-9.332, -62.963, 0.126, 3.127, 2.912, 3, 1, 0x485859, 0xe3cd9d)
    b.panes(-9.332, -62.963, 4.502, 3.135, 2.287, 4, 1)
    b.box(0.666, 7.674, -69.18, 24.332, 0.176, 12.211, 0x807665, 14)
    b.sign('玉泉游泳池', 0.46, 4.203, -62.948, 3.75, 0.748, '#744323')
    b.sign('玉泉游泳池', 0.671, 4.272, -75.13, 4.724, 0.863, '#7b3a1b', '', PI)
    // A continuous walkway runs down each long side. The water masks
    // are painted after the paving, so the navigator routes round them.
    for (const [start, end] of [
      [-24.6, 24.6],
      [-57.43, -25.02],
    ]) {
      const depth = end - start,
        z = (start + end) / 2
      B.layer('water')
      B.quad(
        b.xyz(-width / 2, 0.163, start),
        b.xyz(width / 2, 0.163, start),
        b.xyz(width / 2, 0.163, end),
        b.xyz(-width / 2, 0.163, end),
        0x339aba,
        74,
        width,
        depth,
      )
      B.layer('solid', 690)
      b.fill(0, z, width, depth, 'water', 0.188)
      for (const s of [-1, 1]) {
        b.box(s * 10.45, 0.203, z, 0.308, 0.198, depth + 0.009, sand, 14)
        b.box(s * 10.73, 0.129, z, 0.189, 0.029, depth, 0x635a4c, 26)
        b.box(s * 10.303, 0.189, z, 0.038, 0.092, depth, 0x448fb7, 33)
        const t = s < 0 ? start : end
        b.box(0, 0.239, t + s * 0.092, width + 0.473, 0.248, 0.209, sand, 14)
        b.box(0, 0.183, t - s * 0.031, width, 0.082, 0.071, 0x399bc5, 33)
        // Stainless pool ladders sit against the coping, outside the lanes.
        for (const d of [-0.346, 0.346]) {
          const v = t - s * 3.45 + d
          b.rod([s * 10.66, 0.18, v], [s * 10.66, 0.874, v], 0.038, rail)
          b.rod([s * 10.66, 0.874, v], [s * 10.45, 1.008, v], 0.038, rail)
          b.rod([s * 10.45, 1.008, v], [s * 10.139, 0.962, v], 0.038, rail)
          b.rod([s * 10.139, 0.962, v], [s * 10.018, 0.771, v], 0.038, rail)
          b.rod([s * 10.018, 0.773, v], [s * 10.018, 0.067, v], 0.038, rail)
        }
        b.rod(
          [s * 10.016, 0.362, t - s * 3.45 - 0.346],
          [s * 10.016, 0.362, t - s * 3.45 + 0.346],
          0.061,
          rail,
        )
      }
      B.layer('solid', 267)
      // Repeating white floats at the two ends, with blue/yellow centres.
      for (let j = 1; j < 8; j++) {
        const x = -width / 2 + (width * j) / 8
        const count = Math.round(depth / 2.67)
        for (let i = 0; i < count; i++) {
          const d = depth / count,
            from = start + i * d
          b.rod(
            [x, 0.183, from],
            [x, 0.183, from + d - 0.225],
            0.047,
            i < 2 || i >= count - 2 ? 0xcd4635 : j % 2 ? 0x28649e : 0xf2ca43,
            26,
            5,
          )
          b.rod([x, 0.186, from + d - 0.225], [x, 0.186, from + d], 0.052, 0xf4ebd3, 26, 5)
        }
      }
    }

    for (let j = 0; j < 8; j++) {
      const u = -width * 0.5 + (width * (j + 0.5)) / 8
      b.box(u, 0.427, -57.967, 0.384, 0.538, 0.437, cream, 14)
      b.box(u, 0.728, -57.931, 0.658, 0.093, 0.716, 0x337da7, 33)
      b.box(u, 0.617, -57.648, 0.533, 0.171, 0.084, cream, 14)
      b.sign(String(j + 1), u, 0.606, -57.584, 0.131, 0.156, '#1a324d', '', 0, 'sans')
      b.fill(u, -57.914, 0.533, 0.68)
    }
    // The arched tension roof crosses the water. Each open-web truss
    // has two chord lines and alternating diagonal braces.
    const roofAt = (u, v, d = 0) => [u, 6.024 - 0.0231 * u * u + d, v]
    B.layer('solid', 716)
    for (let j = 0; j <= 5; j++) {
      const v = -58.973 + j * 6.835
      for (const s of [-1, 1]) {
        b.col(s * 11.06, v, 0.116, 3.595, 0.149, cream, 26, 0.163, 8)
        b.fill(s * 11.06, v, 0.306, 0.306)
      }
      for (let i = -8; i < 8; i++) {
        const x = i * 1.426,
          to = x + 1.426
        if (j < 5)
          B.quad(
            b.xyz(...roofAt(x, v, 0.388)),
            b.xyz(...roofAt(to, v, 0.388)),
            b.xyz(...roofAt(to, v + 6.835, 0.388)),
            b.xyz(...roofAt(x, v + 6.835, 0.388)),
            j % 2 ? 0xf0debe : 0xe7d2aa,
            123,
          )
        for (const h of [0.316, -0.224])
          b.rod(roofAt(x, v, h), roofAt(to, v, h), 0.062, rail, 26, 6)
        b.rod(
          roofAt(x, v, i % 2 ? 0.311 : -0.228),
          roofAt(to, v, i % 2 ? -0.228 : 0.311),
          0.037,
          cream,
          26,
          5,
        )
      }
    }
    for (const x of [-11.388, -5.704, 0, 5.704, 11.388])
      b.rod(roofAt(x, -59.07, 0.363), roofAt(x, -24.688, 0.363), 0.087, cream, 26, 6)
    // A clipped hedge and mesh screen on the dormitory side. Keep a
    // pedestrian entrance at the junction with the cross street.
    for (const [a, z] of [
      [-61, -24.318],
      [-19.54, 12.17],
    ]) {
      const length = z - a,
        n = Math.ceil(length / 3.14)
      b.box(-12.241, 0.417, (a + z) / 2, 0.566, 0.694, length, 0x58733b, 117)
      b.fill(-12.241, (a + z) / 2, 0.568, length)
      B.quad(
        b.xyz(-12.219, 0.591, a),
        b.xyz(-12.219, 0.591, z),
        b.xyz(-12.219, 2.139, z),
        b.xyz(-12.219, 2.139, a),
        0x9fa9a3,
        116,
        length * 9,
        14,
      )
      b.rod([-12.217, 2.139, a], [-12.217, 2.139, z], 0.038, rail)
      for (let i = 0; i <= n; i++)
        b.col(-12.218, a + (length * i) / n, 0.1, 2.167, 0.052, rail, 26, 0.052, 6)
    }
    for (const z of [-14.43, 4.714, 24.961]) {
      b.col(13.5, z, 0.11, 7.79, 0.104, rail, 26, 0.071, 8)
      b.fill(13.5, z, 0.231, 0.231)
      for (const j of [-1, 1]) {
        b.box(13.446, 7.649, z + j * 0.385, 0.315, 0.584, 0.621, 0x4c5659, 26)
        b.box(13.267, 7.644, z + j * 0.385, 0.064, 0.493, 0.573, 0xfaf1cf, 136)
      }
    }
    B.layer()
  }

  function gate(ctx) {
    const { B, F } = ctx
    const b = bay(ctx, 360, 320, east)
    b.plaza(0, 8.6, 51, 13.5, 0xbfb8a6)
    for (let t of [-1, 1]) {
      const u = t * 10.11
      b.box(u, 5.08, 0, 4.14, 10.16, 7.16, stone, 99)
      b.fill(u, 0, 4.21, 7.18)
      b.box(u, 0.66, 0, 4.41, 1.36, 7.42, 0x958977, 14)
      b.box(u, 10.18, 0, 4.21, 0.34, 7.39, cream)
      b.box(u, 8.22, 3.78, 0.93, 1.69, 0.48, 0xa4967e, 14)
      b.box(u, 8.23, 4.07, 0.68, 1.45, 0.19, 0xf8e4bd, 98)
      b.box(u, 2.63, 3.68, 1.06, 0.6, 0.14, 0x383f41, 26)
      if (t === -1) b.sign('38', u, 2.64, 3.77, 0.82, 0.48, '#f8f4df')
      b.box(t * 4.06, 3.52, 0, 0.73, 7.04, 4.11, cream, 1)
      b.fill(t * 4.06, 0, 0.73, 4.13)
      b.box(t * 4.06, 0.41, 0, 1.06, 0.84, 4.2, 0x918b79)
      b.box(t * 15.6, 5.05, -1, 7.2, 0.89, 5.36, stone, 99)
      b.box(t * 19.22, 2.6, -1, 1.19, 5.47, 5.49, stone, 99)
      b.fill(t * 19.22, -1, 1.2, 5.49)
      b.block(t * 14.24, -2, 3.51, 6.07, 0, 3.77, stone, 104, 1, 1.31)
      b.hedge(t * 14.6, 5.42, 5.7, 1.84, 0.84)
      b.lamp(t * 20, 7.72)
      for (let k = 0; k < 7; k++) {
        const v = -2.16 - k * 0.67
        b.rod(
          [t * 7.44, 0.27, v],
          [t * 7.44, 2.23 + 0.25 * Math.sin((k * PI) / 6), v],
          0.067,
          0x48514d,
        )
      }
      b.box(t * 7.44, 0.48, -4, 0.17, 0.15, 4.61, 0x4f5754, 26)
      b.box(t * 7.44, 2.06, -4, 0.17, 0.15, 4.61, 0x4f5754, 26)
      b.fill(t * 7.44, -4, 0.17, 4.61)
    }
    b.box(0, 8.36, 0, 16.48, 2.75, 6.69, stone, 99)
    b.box(0, 6.87, 0, 16.38, 0.34, 6.78, cream)
    b.box(0, 9.74, 0, 16.64, 0.26, 6.81, cream)
    for (let i = -3; i <= 3; i++)
      for (let t of [-1, 1]) b.col(i * 2.14, t * 1.78, 6.64, 6.82, 0.43, 0xffedca, 98)
    for (let j = 0; j < 4; j++) {
      const u = (j - 1.5) * 3.5
      b.box(u, 8.41, 3.41, 2.13, 2.02, 0.163, 0xbdaf99, 14)
      b.sign('浙江大学'[j], u, 8.42, 3.55, 1.88, 1.86, '#4c4435')
    }
    b.sign('浙 江 大 学', 0, 8.43, -3.37, 11, 1.85, '#4d422e', '', PI)
    Campus.sideGate(ctx, 264.54, -595.44, 0.47, '北门', 11.697, 0.912)
    Campus.sideGate(ctx, 530.73, -115.34, 1.921, '新桥门', 12.692, 0.955)
    Campus.sideGate(ctx, 470.29, 39.12, 1.973, '小桥门', 8.417, 0.838)
    Campus.sideGate(ctx, -141.71, 569.62, -2.812, '南门', 12.464, 0.902)
    Campus.sideGate(ctx, -268.44, 301.81, -1.216, '西门', 9.592, 0.896)
    Campus.bridgeEdges(ctx, [529027092, 555367373])
    const south = bay(ctx, -141.71, 569.62, -2.812)
    south.plane(0, 0.124, 6.737, 9.296, 16.608, 0x6e6b68, 12)
    for (let j = -4; j <= 4; j++) south.plane(j * 0.724, 0.172, 9.42, 0.358, 2.017, cream)
  }
  function library(ctx) {
    const b = bay(ctx, -139, 134, -1.236)
    // Two recessed light courts sit behind the long front block.
    b.fill(0, -6, 118, 44)
    b.block(0, 9.48, 118, 13.04, 0, 23.3, 0xd6cbbb, 104, 5, 4.51)
    b.block(0, -22.14, 118, 11.71, 0, 22.8, 0xcfc6bb, 104, 5, 4.51)
    for (const q of [-1, 1]) {
      b.block(q * 53.046, -6.49, 11.91, 20.16, 0, 23.3, 0xd6cbbb, 104, 5, 4.51)
      b.plane(q * 35, -0.003, -6.33, 23.004, 18.416, 0x758456, 10)
      b.box(q * 36, 23.436, 9.48, 45.74, 0.31, 14.74, 0x645e59, 25)
    }
    b.block(0, -0.71, 47.832, 58.74, 0, 23.42, cream, 100, 5, 4)
    b.cornice(0, 23.27, 9.481, 118.3, 13.68, cream)
    b.cornice(0, 23.46, 11.859, 48.3, 33.72, cream)
    b.box(0, 25.46, 15.215, 37.25, 4.958, 28.57, 0xe9e1d4)
    b.box(0, 28.26, 11.903, 27.23, 4.972, 28.65, 0xd5cdbf)
    b.cornice(0, 31.054, 13.756, 27.33, 32.26, cream)
    b.roof(0, 13.756, 31.75, 28.71, 33.034, 3.21, 0xae6045)
    b.panes(0, 29, 0.71, 42.5, 22.23, 48, 6, 0x58676a, 0x445657)
    for (let j = -6; j <= 6; j++) b.box(3.51 * j, 11.97, 29.58, 0.313, 22.61, 0.766, cream)
    for (let j = 0; j < 5; j++) {
      b.box(0, 4.42 + 3.692 * j, 29.38, 43.3, 1.123, 0.436, 0xb46c54, 99)
      b.box(0, 5.056 + 3.692 * j, 29.41, 43.31, 0.153, 0.647, cream)
    }
    // A stepped inset of blue tiles below the shallow red roof.
    b.box(0, 24.06, 29.719, 48.37, 1.977, 2.303, cream)
    b.box(0, 27.348, 28.668, 36.845, 4.696, 2.332, 0xeee9db)
    for (const [y, w, h, n, m] of [
      [25.786, 26.261, 1.472, 24, 2],
      [26.902, 17.524, 0.771, 16, 1],
      [27.677, 8.756, 0.781, 8, 1],
      [28.886, 1.097, 1.671, 1, 2],
      [30.455, 27.507, 1.61, 26, 2],
    ]) {
      const z = y > 30 ? 30.062 : 29.881
      if (y > 30) b.box(0, y, 28.064, w, h, 3.89, 0xacc9cf)
      ctx.B.quad(
        b.xyz(-w / 2, y - h / 2, z),
        b.xyz(w / 2, y - h / 2, z),
        b.xyz(w / 2, y + h / 2, z),
        b.xyz(-w / 2, y + h / 2, z),
        0xbfdae0,
        121,
        n,
        m,
      )
    }
    b.plaza(0, 39, 21.16, 13.41)
    // Projecting reading gallery. The three individual plaques face the lawn.
    b.box(0, 4.731, 31.734, 39.11, 0.671, 6.069, 0xd0c9b6)
    b.box(0, 5.291, 31.728, 38.816, 0.609, 6.013, cream)
    b.box(0, 6.622, 31.656, 38.613, 2.725, 5.382, 0x586568, 31)
    b.panes(0, 34.478, 5.576, 38.472, 2.748, 40, 2, 0x55666a, 0x33474d)
    for (let i = -10; i <= 10; i++) {
      const x = i * 1.9236
      b.box(x, 6.674, 34.767, 0.243, 4.174, 0.453, cream)
      if (i % 2 === 0) b.box(x, 4.373, 33.482, 0.693, 0.097, 0.329, 0xffedbd, 98)
    }
    b.box(0, 8.586, 31.927, 39.017, 0.837, 6.41, cream)
    b.box(0, 9.048, 31.893, 39.063, 0.127, 6.52, 0x716757, 26)
    for (const [i, name] of Array.from('图书馆').entries()) {
      const x = (i - 1) * 3.794
      b.box(x, 8.823, 35.275, 1.361, 1.404, 0.241, 0x252b2c, 26)
      b.sign(name, x, 8.82, 35.413, 1.218, 1.298, '#eec66f')
    }
    b.doors(0, 30.55, '', 19.722, stone, 4.461, {
      steps: 4,
      width: 19.746,
      depth: 3.994,
      stone: 0x8f8070,
      frame: 0x775e4a,
      dark: 0x3b3027,
    })
    for (const s of [-1, 1]) {
      for (const x of [4.937, 9.842, 14.723, 18.62]) {
        b.box(s * x, 2.202, 32.947, 0.693, 4.41, 0.811, 0xac9375, 14)
        b.box(s * x, 2.201, 33.357, 0.069, 4.368, 0.033, 0x665344, 26)
        b.fill(s * x, 32.947, 0.741, 0.832)
      }
      b.box(s * 14.962, 2.16, 30.277, 10.2, 4.401, 0.619, 0x475657, 31)
      b.fill(s * 14.962, 30.277, 10.211, 0.619)
    }
    for (let s of [-1, 1]) {
      b.box(s * 39.72, 13.38, 16.12, 27.54, 0.85, 0.97, cream)
      b.box(s * 39.72, 22.13, 16.12, 27.54, 1.43, 0.98, cream)
      b.box(s * 44.31, 25.42, -8.12, 15.45, 3.43, 9.7, stone)
      b.lamp(s * 11.91, 42.6)
      b.seat(s * 7.26, 43.5)
      b.hedge(s * 9, 37.18, 3.18, 2.12)
    }

    b.way(8, 50, '玉泉图书馆', '求是路')
    // The long white frame, red spandrels and stepped crown can be seen
    // from the opposite shore of the pond.
    for (let q of [-1, 1]) {
      b.box(q * 23.31, 12.12, 28.74, 2.765, 24.36, 3.076, 0xeee9de)
      b.box(q * 21.849, 12.256, 29.928, 0.37, 24.131, 0.566, cream)
    }

    for (let q of [-1, 1]) {
      for (let j = 0; j < 4; j++)
        b.box(q * (11.1 + 2.633 * j), 22.627, 29.568, 0.19, 1.491, 0.41, cream)
    }
  }
  function jadePool(ctx) {
    const { F, B } = ctx,
      b = bay(ctx, 4.1, 187.5, east)
    ctx.world.basins = [{ x: 4.1, z: 187.5, height: 0.145, r: 21 }]
    const water = ring(4.1, 187.5, 8.905, 8.905, 64)
    // Lift the water surface clear of the intersection paving. The bowl is
    // surrounded by a true obstacle so visitors can walk around its rim.
    B.layer('water')
    B.poly([water], 0.145, 0x427a76, 71)
    B.layer('solid', 629)
    F.fill([water], 'water', 0.7)
    for (const [r, y, w, h, color] of [
      [8.985, 0.286, 0.576, 0.573, 0x9d998c],
      [9.016, 0.551, 0.752, 0.167, 0xb2a692],
      [9, 0.68, 0.797, 0.134, 0xcbbda6],
    ]) {
      B.line(ring(4.1, 187.5, r, r, 64), y, w, color, 14, true, h)
    }
    const dark = 0x71695c,
      light = 0xbcb7a2
    const bowl = (u, v, y, r) => {
      // A rounded lotus bowl. Mouldings share vertices along the fluted skirt.
      let previous
      const main = u === 0 && v === 0,
        count = main ? 64 : 24
      for (const [h, radius, flute, col] of [
        [0, 0.24, 0, dark],
        [0.092, 0.52, 0.031, 0x918a7c],
        [0.186, 0.753, 0.087, 0x9b9281],
        [0.308, 0.91, 0.073, 0xb7ae9b],
        [0.428, 0.969, 0.015, light],
        [0.446, 0.985, 0, 0x968e81],
        [0.486, 1, 0, light],
        [0.515, 0.973, 0, 0xc5bda9],
      ]) {
        const row = []
        for (let j = 0; j < count; j++) {
          const a = (TAU * j) / count,
            f = r * (radius + flute * Math.cos((a * count) / 4))
          row.push(b.xyz(u + f * Math.cos(a), y + h * r, v + f * Math.sin(a)))
        }
        if (previous)
          for (let j = 0; j < count; j++) {
            const q = (j + 1) % count
            B.quad(previous[q], previous[j], row[j], row[q], col, 14)
          }
        previous = row
      }
      b.col(u, v, y + r * 0.512, y + r * 0.523, r * 0.963, 0x74776b, 26, r * 0.961, main ? 42 : 24)
    }
    for (const [lo, hi, bottom, top, color] of [
      [0.02, 0.329, 1.521, 1.531, 0x736c5f],
      [0.328, 0.401, 1.557, 1.571, 0x9d9a87],
      [0.399, 0.494, 1.521, 1.421, 0xb1a791],
      [0.49, 0.574, 1.36, 1.29, 0x928d80],
      [0.569, 1.33, 1.181, 0.797, 0x9e998a],
      [1.31, 1.58, 0.792, 0.727, 0xb0a795],
      [1.53, 2.89, 0.327, 0.151, dark],
    ])
      b.col(0, 0, lo, hi, bottom, color, 14, top, 32)
    // Sculpted scrolls surrounding the pedestal, with a rolled rim on each side.
    B.layer('solid', 162)
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4,
        c = Math.cos(a),
        s = Math.sin(a)
      const radial = (r, h, width) => [r * c - s * width, h, r * s + c * width]
      for (const side of [-1, 1]) {
        let previous = null
        for (const [r, h, w] of [
          [1.044, 0.469, 0.185],
          [1.269, 0.55, 0.216],
          [1.397, 0.747, 0.202],
          [1.418, 0.973, 0.177],
          [1.369, 1.186, 0.159],
          [1.252, 1.333, 0.14],
          [1.093, 1.416, 0.144],
          [0.966, 1.423, 0.153],
          [0.863, 1.36, 0.162],
          [0.832, 1.267, 0.169],
          [0.882, 1.187, 0.166],
          [0.954, 1.153, 0.174],
          [1.014, 1.201, 0.179],
          [1.011, 1.264, 0.179],
        ]) {
          let tip = radial(r, h, side * w),
            mid = radial(r + 0.074, h, 0),
            base = radial(r - 0.211, h, side * w * 1.033)
          if (previous) {
            B.quad(
              b.xyz(...previous.mid),
              b.xyz(...mid),
              b.xyz(...tip),
              b.xyz(...previous.tip),
              light,
              14,
            )
            B.quad(
              b.xyz(...previous.tip),
              b.xyz(...tip),
              b.xyz(...base),
              b.xyz(...previous.base),
              0xaba392,
              14,
            )
            b.rod(previous.tip, tip, 0.036, 0xc9bfa7, 14, 5)
          }
          previous = { mid, tip, base }
        }
      }
    }
    B.layer('solid', 640)
    bowl(0, 0, 1.471, 1.561)
    bowl(0, 0, 2.403, 0.973)
    b.col(0, 0, 2.884, 3.09, 0.149, dark, 14, 0.115, 16)
    B.ball(...b.xyz(0, 3.163, 0), 0.204, 0.209, 0.204, light, 14, 18, 10)
    const flowers = [0xf0d491, 0xb13936, 0xd79356, 0xf8f5cf, 0xe9bb42]
    B.layer('solid', 212)
    for (let k = 0; k < 6; k++) {
      const a = (k * TAU) / 6,
        u = 9.02 * Math.cos(a),
        v = 9.02 * Math.sin(a)
      b.box(u, 0.869, v, 0.67, 0.669, 0.664, stone, 14)
      b.col(u, v, 1.16, 1.505, 0.322, stone, 14, 0.222)
      bowl(u, v, 1.42, 0.748)
      b.col(u, v, 1.814, 1.926, 0.674, 0x597137, 91, 0.504)
      for (let j = 0; j < 13; j++) {
        const a = j * 2.39,
          r = 0.54 * Math.sqrt(j / 13)
        B.ball(
          ...b.xyz(u + Math.sin(a) * r, 1.951 - r * 0.173, v + Math.cos(a) * r),
          0.126,
          0.125,
          0.128,
          flowers[(j + k) % 5],
          1,
          5,
          3,
        )
      }
    }
    B.layer()
    for (let side of [-1, 1]) {
      b.hedge(7.761 * side, -17.198, 5.711, 2.866, 0.583, 0x537838)
      for (let k = -1; k <= 1; k++)
        B.ball(
          ...b.xyz((7.6 + k * 1.83) * side, 1.14, -17.621),
          1.521,
          0.64,
          1.132,
          0x608541,
          91,
          11,
          6,
        )
    }
    b.way(8.314, 8.424, '碧玉池', '求是南路  ·  求是北路')
  }
  // Static, simplified bronze on the library lawn. The surrounding paths
  // keep the transverse sightline between the two library ponds.
  function libraryLawn(ctx) {
    const { B } = ctx,
      b = bay(ctx, -60.85, 164.49, east)
    b.plane(0, 0.169, 1.86, 13.972, 10.631, 0xbeb3a0)
    b.fill(0, 1.86, 13.972, 10.631, 'paved')
    // The portrait, coat, cane and stone base form a single stationary monument.
    const bronze = 0x725c41,
      patina = 0x60533e,
      edge = 0x967852,
      marble = 0x494a43
    const bulge = (x, y, z, w, h, d, col = bronze) =>
      B.ball(...b.xyz(x, y, z), w, h, d, col, 26, 10, 7)
    const tube = (a, c, r, hue = bronze, r2 = r, n = 10) => b.rod(a, c, r, hue, 26, n, r2)
    const patch = (a, c, d, color) => B.tri(b.xyz(...a), b.xyz(...c), b.xyz(...d), color, 26)
    // The base and the front steps are obstacles. Retain a passage between
    // their ends and the border planting on either side.
    b.box(0, 0.241, 0, 4.984, 0.217, 4.147, 0xb19a84, 14)
    b.box(0, 0.382, 0, 4.68, 0.179, 3.795, 0x8e8576, 14)
    b.box(0, 0.646, 0, 4.137, 0.497, 3.329, marble, 14)
    b.box(0, 0.906, 0, 4.161, 0.074, 3.353, 0x626156, 26)
    b.fill(0, 0, 5.003, 4.173)
    b.sign('竺 可 桢', 0, 0.723, 1.679, 0.832, 0.174, '#f0cc92')
    b.sign('1890 — 1974', 0, 0.539, 1.679, 0.659, 0.095, '#e6bd82', '', 0, 'sans')
    // Elliptical sections retain the broad shoulders and taper of the suit.
    const sections = [
      [2.153, 0.336, 0.247],
      [2.429, 0.321, 0.251],
      [2.81, 0.286, 0.192],
      [3.135, 0.362, 0.221],
      [3.324, 0.414, 0.213],
      [3.401, 0.323, 0.179],
      [3.457, 0.196, 0.152],
    ]
    function ringPoint([y, r, d], j) {
      return b.xyz(r * Math.sin((j * TAU) / 16), y, d * Math.cos((j * TAU) / 16) + 0.002)
    }
    for (let j = 0; j < 16; j++)
      for (let i = 1; i < sections.length; i++) {
        B.quad(
          ringPoint(sections[i - 1], j),
          ringPoint(sections[i], j),
          ringPoint(sections[i], j + 1),
          ringPoint(sections[i - 1], j + 1),
          j % 4 ? bronze : 0x69553c,
          26,
        )
      }
    for (const s of [-1, 1]) {
      const x = 0.159 * s,
        v = s === 1 ? 0.052 : -0.045
      tube([x, 1.039, v], [x, 1.72, v - 0.014], 0.127, patina, 0.137)
      tube([x, 1.685, v - 0.014], [s * 0.155, 2.325, 0], 0.141, bronze, 0.172)
      bulge(x, 1.009, v + 0.074, 0.129, 0.089, 0.241, patina)
      tube([x, 1.104, v + 0.124], [x, 1.701, v + 0.131], 0.013, edge)
      tube([0.349 * s, 3.285, 0], [s * 0.447, 2.809, -0.036], 0.131, bronze, 0.119)
      bulge(0.335 * s, 3.26, 0.016, 0.148, 0.135, 0.158)
      patch([0, 2.891, 0.228], [0.156 * s, 3.412, 0.133], [0.254 * s, 3.203, 0.185], edge)
      patch([0, 2.888, 0.232], [0.254 * s, 3.203, 0.185], [0.175 * s, 3.224, 0.251], patina)
      tube([s * 0.22, 2.396, 0.189], [s * 0.104, 2.364, 0.25], 0.023, patina)
    }
    tube([0, 2.172, 0.248], [0, 2.797, 0.213], 0.008, patina)
    for (let y of [2.564, 2.78]) bulge(0.039, y, 0.238, 0.024, 0.024, 0.016, edge)
    tube([0, 3.237, 0.214], [0, 3.441, 0.181], 0.053, patina, 0.034)
    tube([0, 3.349, 0], [0, 3.601, 0.033], 0.117, bronze)
    bulge(0, 3.702, 0.043, 0.162, 0.216, 0.19)
    bulge(0, 3.798, 0.004, 0.169, 0.126, 0.185, patina)
    bulge(0, 3.698, 0.225, 0.029, 0.044, 0.044, edge)
    for (const s of [-1, 1]) bulge(s * 0.153, 3.712, 0.051, 0.033, 0.057, 0.039, bronze)
    tube([-0.447, 2.831, -0.034], [-0.461, 2.412, 0.181], 0.113, bronze, 0.079)
    bulge(-0.463, 2.34, 0.204, 0.088, 0.112, 0.108, edge)
    tube([-0.486, 2.315, 0.227], [-0.529, 0.954, 0.41], 0.026, patina, 0.021)
    tube([-0.561, 2.346, 0.232], [-0.406, 2.346, 0.173], 0.033, bronze)
    tube([0.451, 2.817, -0.034], [0.265, 2.737, 0.255], 0.116, bronze, 0.094)
    bulge(0.175, 2.748, 0.269, 0.139, 0.063, 0.091, edge)
    bulge(0.476, 2.725, 0.034, 0.173, 0.135, 0.237, patina)
    for (let j = 0; j < 4; j++) {
      const x = 0.357 + j * 0.069
      tube(
        [x, 2.743, 0.146],
        [x + 0.052, 1.921 + 0.047 * j, 0.145 - 0.031 * j],
        0.068,
        j % 2 ? patina : bronze,
        0.074,
      )
    }
    // The shrubs are clipped individually, with a low flower bed around the sides.
    const scatter = rng(529)
    for (const s of [-1, 1]) {
      b.hedge(s * 5.672, -0.49, 2.091, 6.03, 0.386, 0x718044)
      b.hedge(s * 5.668, 3.644, 2.237, 1.28, 0.27, 0x743746)
      for (let j = 0; j < 46; j++)
        B.ball(
          ...b.xyz(s * (4.62 + 2 * scatter()), 0.61 + 0.19 * scatter(), 3.019 + 1.227 * scatter()),
          0.171,
          0.1,
          0.19,
          j % 2 ? 0x87394c : 0xac4451,
          91,
          5,
          3,
        )
    }
    b.fill(0, -2.915, 7.947, 1.225)
    for (let i = -3; i <= 3; i++) {
      const x = i * 1.129,
        h = 2.658 + 0.17 * scatter()
      b.box(x, h * 0.5, -2.967, 1.016, h, 1.043, 0x456636, 91)
      for (let j = 0; j < 16; j++) {
        const y = 0.592 + scatter() * (h - 0.68)
        B.ball(
          ...b.xyz(x + 0.58 * (scatter() - 0.5), y, -2.844 + 0.33 * (scatter() - 0.5)),
          0.38,
          0.563,
          0.437,
          tint(0x54763c, 0.82 + 0.246 * scatter()),
          91,
          6,
          4,
        )
      }
      B.ball(...b.xyz(x, h - 0.034, -2.951), 0.558, 0.286, 0.551, 0x55773f, 91, 7, 4)
    }
  }

  function axis(ctx) {
    const { B, F } = ctx,
      b = bay(ctx, 0, 187, 0.359)
    for (let t of [-1, 1]) {
      b.plane(112, 0.156, 16.9 * t, 398, 2.14, 0xc4b399, 16)
      b.fill(112, 16.9 * t, 398, 2.8, 'paved')
      for (let j = 0; j < 10; j++) {
        const x = j * 39 - 59
        b.lamp(x, 19.56 * t, 6.38)
        if (j % 2) b.seat(x + 11, 18.48 * t)
      }
    }
    // Keep the sightline from the main gate open across both long greens.
    for (let [u, w] of [
      [-47, 49],
      [67, 81],
      [171, 33],
      [263, 58],
    ]) {
      b.plane(u, 0.126, 0, w, 22, 0x88ad53, 10)
      b.fill(u, 0, w, 21.81, 'lawn')
      for (let t of [-1, 1]) {
        b.plane(u, 0.178, t * 11.13, w + 0.39, 0.29, 0xb0a999, 14)
        b.plane(u + t * (w / 2 + 0.13), 0.179, 0, 0.34, 22.26, 0xb0a999, 14)
      }
    }
    jadePool(ctx)
    libraryLawn(ctx)
    feiCourt(ctx)
  }
  // Memorial court outside the seventh teaching building. The two pools
  // are staggered and share the edge of the central crossing, not one lake.
  function feiCourt(ctx) {
    const { B, F } = ctx
    const x = -118.2,
      z = 41.18,
      yaw = 0.318 - PI * 0.5
    const p = bay(ctx, x, z, yaw),
      stone = 0x9b968a,
      pale = 0xcac4b6,
      dark = 0x736f67,
      cap = 0xb5ae9d
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    ctx.world.basins.push({ x, z, r: 24, height: 0.157 })
    B.layer('solid', 510)
    p.plane(0.268, 0.139, 0.628, 24.784, 26.338, 0xb9a9a1, 16)
    p.fill(0.268, 0.628, 24.784, 26.338, 'paved', 0)
    // Match the apron to the street angle without covering its through lane.
    const apron = [-12.12, 12.63].flatMap((u) =>
      u < 0
        ? [...p.point(u, 13.639), ...p.point(u, 16.149 + 0.062 * u)]
        : [...p.point(u, 16.149 + 0.062 * u), ...p.point(u, 13.639)],
    )
    B.poly([apron], 0.128, 0xbdaea0, 16)
    F.fill([apron], 'paved', 0)
    for (let u of [-4.124, 2.211]) {
      const length = 2.358 + 0.062 * u
      p.plane(u, 0.154, 13.782 + length * 0.5, 0.143, length, cap, 14)
    }
    function water(u, v, w, d) {
      B.layer('water')
      B.poly([p.rect(u, v, w, d)], 0.157, 0x456b63, 73)
      B.layer('solid', 510)
      p.fill(u, v, w, d, 'water', 0.13)
    }
    // Leave the full width of the approach in front and behind the columns.
    water(6.876, 4.938, 6.196, 13.715)
    water(2.415, 7.846, 2.754, 7.943)
    water(-6.876, -3.814, 6.196, 13.967)
    water(-2.415, -7.285, 2.754, 7.033)
    function rail(x, z, length, turn = false) {
      const a = turn ? PI * 0.5 : 0
      p.box(x, 0.531, z, length + 0.138, 0.169, 0.434, pale, 14, a)
      p.box(x, 0.426, z, length + 0.092, 0.073, 0.351, cap, 14, a)
      p.fill(x, z, turn ? 0.432 : length, turn ? length : 0.432, 'building', 0.065)
      const m = Math.ceil(length / 1.643)
      for (let i = 0; i <= m; i++) {
        const d = (i / m - 0.5) * length
        p.box(x + (turn ? 0 : d), 0.248, z + (turn ? d : 0), 0.32, 0.419, 0.311, stone, 14)
      }
    }
    for (const [u, v, len, vertical] of [
      [9.979, 4.962, 13.778, true],
      [5.555, 11.831, 8.873],
      [1.054, 7.86, 7.946, true],
      [6.946, -1.941, 6.159],
      [-9.979, -3.807, 14.031, true],
      [-5.555, -10.81, 8.878],
      [-1.054, -7.278, 7.074, true],
      [-6.953, 3.203, 6.174],
      [3.868, 0.955, 5.817, true],
      [-3.868, -0.242, 6.975, true],
      [2.46, 3.897, 2.747],
      [-2.46, -3.793, 2.747],
    ])
      rail(u, v, len, vertical)
    p.box(0, 0.11, 0.035, 7.774, 0.235, 7.748, 0xbda99d, 16)
    p.fill(0, 0.035, 7.412, 7.193, 'paved', 0)
    for (let k of [-1, 1]) {
      p.plane(-1.532 * k, 0.171, k * 8.373, 4.647, 9.365, 0xc9b7ac, 16)
      p.plane(-1.552 * k, 0.188, k * 3.823, 4.811, 0.402, 0xd7c8bc, 14)
      p.plane(-1.413 * k, 0.229, k * 3.663, 4.696, 0.18, cap, 14)
    }
    // The path on the library side of the two pools passes over a short
    // terrace in front of building 7. The two flights share a level landing.
    const step = 0.126,
      pitch = 0.434,
      n = 8,
      landing = 0.147 + n * step,
      turn = -3.58,
      half = 1.428,
      u0 = turn - half,
      v0 = -12.62,
      run = n * pitch,
      back = -17.53
    function stem(u, v, w, d, h) {
      p.box(u, h * 0.5, v, w, h, d, 0xa6a199, 14)
      p.box(u, h + 0.266, v, w + 0.009, 0.571, d + 0.009, 0xb8b2a8, 14)
      p.box(u, h + 0.587, v, w + 0.057, 0.086, d + 0.061, 0xd7cfc0, 14)
      p.fill(u, v, w, d, 'building', 0.016)
    }
    p.box(
      u0,
      landing / 2,
      (back + v0 + half) / 2,
      half * 2,
      landing,
      v0 + half - back,
      0xb6aea4,
      14,
    )
    p.fill(u0, (back + v0 + half) / 2, half * 2, v0 + half - back, 'paved', 0)
    p.fill(u0, back - run * 0.5, half * 2, run, 'paved', 0)
    p.fill(turn + run * 0.5, v0, run, half * 2, 'paved', 0)
    for (let j = 0; j < n; j++) {
      const a = pitch * (j + 0.5),
        h = landing - step * j
      p.box(turn + a, h / 2, v0, pitch, h, half * 2, 0xafa99e, 14)
      p.box(turn + a, h - 0.016, v0, pitch + 0.021, 0.042, half * 2, 0xded6c5, 14)
      p.box(u0, h / 2, back - a, half * 2, h, pitch, 0xafa99e, 14)
      p.box(u0, h - 0.016, back - a, half * 2, 0.042, pitch + 0.021, 0xded6c5, 14)
      for (let k of [-1, 1]) {
        stem(turn + a, v0 + k * half, pitch, 0.194, h)
        stem(u0 + k * half, back - a, 0.194, pitch, h)
      }
    }
    stem(u0 - half, (back + v0 + half) * 0.5, 0.194, v0 + half - back, landing)
    stem(turn, (back + v0 - half) * 0.5, 0.194, v0 - half - back, landing)
    stem(u0, v0 + half, half * 2, 0.194, landing)
    F.pathY.push((a, b) => {
      const u = (a - x) * c + (b - z) * s,
        v = (b - z) * c - (a - x) * s
      const stair = (d) => landing - step * Math.floor(d / pitch)
      if (Math.abs(u - u0) <= half) {
        if (v >= back && v <= v0 + half) return landing
        if (v < back && v > back - run) return stair(back - v)
      }
      if (Math.abs(v - v0) <= half && u >= turn && u <= turn + run) return stair(u - turn)
      if (Math.abs(u) > 12.431 || Math.abs(v) > 13.557) return
      return Math.abs(u) < 3.9 && Math.abs(v) < 3.93 ? 0.226 : 0.145
    })
    // Granite posts pass through a hollow perimeter canopy and carry the
    // smaller upper slab. A recessed circle can be seen from underneath.
    for (let side of [-1, 1]) {
      for (let end of [-1, 1]) {
        const u = side * 2.39,
          v = end * 2.39
        for (let j = 0; j < 11; j++) {
          p.box(u, 0.47 + j * 0.506, v, 0.548, 0.509, 0.548, j % 3 ? 0xa9a497 : 0xb0aa9c, 14)
          p.box(u, 0.709 + j * 0.506, v, 0.553, 0.009, 0.553, dark, 26)
        }
        p.fill(u, v, 0.558, 0.558, 'building', 0.084)
      }
      // The long members project beyond the stone columns.
      for (const a of [0, PI * 0.5]) {
        const u = a ? side * 2.39 : 0,
          v = a ? 0 : side * 2.39
        p.box(u, 3.914, v, 7.995, 0.498, 0.564, stone, 14, a)
        p.box(u, 4.189, v, 8.062, 0.068, 0.716, dark, 14, a)
        p.box(u, 5.212, v, 5.042, 0.453, 0.446, cap, 14, a)
        p.box(u, 4.037, v, a ? 7.901 : 7.966, a ? 0.151 : 0.163, 1.471, cap, 14, a)
      }
      p.box(0, 4.208, side * 3.084, 8, 0.214, 1.825, stone, 14)
      p.box(side * 3.084, 4.208, 0, 1.825, 0.214, 4.348, stone, 14)
      p.box(0, 4.279, side * 3.933, 7.957, 0.103, 0.15, dark, 14)
      p.box(side * 3.933, 4.279, 0, 0.149, 0.102, 7.662, dark, 14)
      p.box(side * 2.133, 5.374, 0, 0.319, 0.275, 4.211, 0xb8b2a4, 14)
      p.box(0, 5.374, side * 2.133, 4.01, 0.275, 0.319, 0xb8b2a4, 14)
    }
    p.box(0, 5.606, 0, 5.09, 0.287, 5.09, 0xaca599, 14)
    p.box(0, 5.767, 0, 5.191, 0.101, 5.191, stone, 25)
    p.box(0, 5.452, 0, 3.937, 0.109, 3.937, 0xede0bb, 14)
    p.col(0, 0, 5.32, 5.413, 1.399, 0xbca983, 14, 1.405, 48)
    p.col(0, 0, 5.29, 5.324, 1.24, 0xf5e5c6, 14, 1.25, 48)
    p.box(0, 4.717, 2.413, 2.34, 0.656, 0.164, 0x43362b, 26)
    p.sign('费 巩 亭', 0, 4.713, 2.516, 1.844, 0.491, '#efe5c6')
    for (const side of [-1, 1]) {
      const u = side * 2.39
      p.box(u, 2.141, 2.701, 0.504, 2.748, 0.06, 0xb69b6b, 26)
      p.box(u, 2.141, 2.739, 0.456, 2.679, 0.036, 0xeee9dc, 26)
      const verse = side < 0 ? '风范沐桃李浩气长存' : '肝胆照日月奇冤难雪'
      for (let i = 0; i < verse.length; i++)
        p.sign(verse[i], u, 3.237 - 0.271 * i, 2.766, 0.236, 0.255, '#2b2b2b')
      for (let a of [-1, 1])
        for (let b of [-1, 1]) {
          const corner = (du, dy) => p.xyz(u + a * (0.222 - du), 2.141 + b * (1.334 - dy), 2.769)
          B.tri(corner(0, 0), corner(0.099, 0), corner(0, 0.095), 0xb99e65, 26)
        }
    }
    // A still bronze silhouette and an inscribed dark granite pedestal.
    // The front and back of the monument are both accessible.
    p.box(0, 0.287, -0.463, 1.801, 0.143, 1.379, 0x41403c, 26)
    p.fill(0, -0.463, 1.8, 1.407)
    function section(u, v, y, w, d) {
      return [
        [-w, d],
        [w, d],
        [w, -d],
        [-w, -d],
      ].map(([i, j]) => p.xyz(i + u, y, j + v))
    }
    const lower = section(0, -0.463, 0.346, 0.833, 0.634),
      upper = section(0, -0.463, 1.425, 0.711, 0.496)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      B.quad(lower[i], lower[j], upper[j], upper[i], 0x242528, 26)
    }
    p.box(0, 1.431, -0.463, 1.442, 0.048, 1.023, 0x393d38, 26)
    p.sign('费　巩', 0, 1.044, 0.104, 0.685, 0.217, '#eac57d')
    p.sign('1905  —  1945', 0, 0.808, 0.129, 0.641, 0.088, '#e0c787', '', 0, 'sans')
    p.sign('费巩纪念碑', 0, 1.073, -1.036, 0.816, 0.161, '#dfc899', '', PI)
    const bronze = 0x594a35,
      deep = 0x423b2d,
      highlight = 0x826840
    const bulge = (u, y, v, w, h, d, color) =>
      B.ball(...p.xyz(u, y, v - 0.46), w, h, d, color, 26, 13, 9)
    const sectionAt = ([y, w, d], i) =>
      p.xyz(w * Math.cos((i * PI) / 9), y, -0.46 + d * Math.sin((i * PI) / 9))
    const torso = [
      [1.441, 0.33, 0.202],
      [1.675, 0.418, 0.243],
      [1.736, 0.539, 0.206],
      [1.86, 0.424, 0.178],
      [1.948, 0.197, 0.162],
      [2.031, 0.18, 0.155],
    ]
    for (let i = 1; i < torso.length; i++)
      for (let j = 0; j < 18; j++) {
        B.quad(
          sectionAt(torso[i - 1], j),
          sectionAt(torso[i], j),
          sectionAt(torso[i], j + 1),
          sectionAt(torso[i - 1], j + 1),
          j % 5 ? bronze : 0x614f33,
          26,
        )
      }
    p.col(0, -0.461, 1.964, 2.114, 0.117, deep, 26, 0.154, 15)
    bulge(0, 2.207, 0.002, 0.177, 0.225, 0.195, bronze)
    bulge(0, 2.311, -0.011, 0.178, 0.133, 0.184, deep)
    bulge(0, 2.132, 0.078, 0.128, 0.116, 0.118, bronze)
    bulge(0, 2.167, 0.191, 0.028, 0.047, 0.028, highlight)
    for (let side of [-1, 1]) {
      bulge(side * 0.173, 2.169, 0.002, 0.028, 0.049, 0.038, bronze)
      bulge(side * 0.072, 2.231, 0.17, 0.051, 0.012, 0.013, deep)
      p.rod([0, 1.921, -0.291], [side * 0.141, 2.009, -0.354], 0.014, highlight)
      for (let j = 0; j < 3; j++)
        p.rod(
          [side * (0.301 + j * 0.048), 1.712, -0.304],
          [side * (0.253 + j * 0.046), 1.886 - 0.015 * j, -0.355],
          0.011,
          j === 1 ? deep : highlight,
        )
    }
    for (let y of [1.588, 1.774, 1.895])
      p.rod([-0.071, y, -0.233], [0.048, y, -0.216], 0.011, highlight)
    B.layer()
  }
  // The orange roof and the deep upper gallery face the athletics track.
  // Its western service wing sits a full storey lower than the main span.
  function shawArena(ctx) {
    const a = bay(ctx, 151.9, -30.74, -1.205)
    const { B } = ctx,
      white = 0xe1d8c7,
      wall = 0xb29e89,
      glass = 0x343c41
    a.plaza(0, 34.4, 35.8, 16.9, 0xc1b7a6)
    a.block(0, -10, 45.4, 34.6, 0, 12.19, 0xb4a791, 101, 2, 5.87, 0xbbab96)
    a.box(0, 15.13, -11, 32.63, 3.046, 23.17, 0xc1b7a9, 14)
    a.roof(0, -11, 16.6, 34.56, 24.85, 1.914, 0xc9b391)
    a.box(0, 2.72, 15.17, 44.78, 5.52, 19.98, white, 14)
    a.fill(0, 15.17, 44.78, 19.98)
    a.panes(0, 25.37, 0.35, 30.12, 4.17, 16, 1, glass, 0x9c927f)
    for (let k = -4; k <= 4; k++) a.col(k * 5.243, 27.056, 0.24, 6.28, 0.312, white, 14, 0.312, 8)
    a.box(0, 5.83, 14.04, 46.35, 1.86, 28.71, 0x756b5f, 14)
    // Deep horizontal slot and projecting stone fascia.
    a.box(0, 10.837, 13.84, 45.88, 8.98, 27.496, white, 14)
    a.box(0, 12.451, 27.648, 38.61, 2.009, 0.471, glass, 31)
    for (let i = -7; i <= 7; i++) a.box(i * 2.69, 12.28, 27.921, 0.113, 1.797, 0.156, 0x948979, 26)
    a.box(0, 14.702, 28.442, 38.76, 3.91, 2.744, wall, 14)
    a.box(0, 16.624, 28.54, 38.9, 0.244, 2.92, 0x9a9082, 26)
    a.box(0, 4.338, 27.453, 10.221, 1.389, 0.211, 0x553d32, 26)
    a.sign('邵 逸 夫 体 育 馆', 0, 4.338, 27.573, 9.544, 1.137, '#fbe7c6')
    for (const v of [0.23, 27.644])
      B.tri(a.xyz(-22, 15.37, v), a.xyz(0, 18.778, v), a.xyz(22, 15.37, v), 0xbe653e, 14)
    for (const q of [-1, 1]) {
      B.quad(
        a.xyz(0, 18.78, -0.11),
        a.xyz(q * 23.39, 15.37, -0.11),
        a.xyz(q * 23.39, 15.37, 27.906),
        a.xyz(0, 18.78, 27.906),
        0xc9794f,
        25,
      )
      for (let k = 0; k < 15; k++)
        a.rod([0, 18.81, k * 1.983], [q * 23.4, 15.41, k * 1.983], 0.043, 0x9f5738, 26, 4)
      for (const y of [6.735, 7.293, 15.198])
        a.box(q * 22.64, y, 0.409, 1.146, 0.469, 54.86, 0x9a8e82, 26)
      for (let i = 0; i < 14; i++) {
        const h = 2.566 - i * 0.171
        a.box(q * 8.855, h * 0.5, 27.801 + i * 0.423, 0.578, h, 0.463, stone, 14)
      }
      a.rod([q * 8.861, 2.667, 27.68], [q * 8.861, 0.432, 33.482], 0.119, 0xc6c0b9, 26, 6)
      a.hedge(q * 17.318, 31.72, 7.912, 1.668, 0.676)
      a.lamp(q * 13.72, 36.381)
    }
    a.stairs(0, 27.59, 14.982, 14, 0.408, 0.113)
    a.box(0, 0.8, 26.482, 16.882, 1.604, 2.354, 0xac9c8a, 14)
  }

  function playingFields(ctx) {
    const { football } = Campus
    // The four short pitches run across the slope. The long pitch next to
    // Xinqiao Gate and the tennis courts on the other side face the same way.
    const west = bay(ctx, -236.7, 373.4, 0.369)
    for (let t of [-1.5, -0.5, 0.5, 1.5])
      football(ctx, ...west.point(0, 23.82 * t), PI * 0.5 + 0.369, 20.21, 34.82, true)
    for (let q of [-1, 1]) for (let k of [-1, 0, 1]) west.lamp(q * 20.2, k * 44.2, 8.752)
    football(ctx, 494.5, -196.8, 0.346, 63.5, 89.9)
    const eastCourt = bay(ctx, 494.5, -196.8, 0.346)
    for (let q of [-1, 1]) for (let k of [-1, 0, 1]) eastCourt.lamp(q * 34.27, k * 42.6, 10.21)
    hardcourt(ctx, 390.08, -283.48, 0.339, 3, 1, true)
    hardcourt(ctx, 530.25, -264.74, 0.349, 4, 1, true)
    // Fabric shelter over the two eastern courts.
    for (let j of [0, 1]) {
      const b = bay(ctx, 530.25, -264.74, 0.349),
        u = j * 18 + 9
      for (let m = 0; m < 12; m++) {
        let p = (i, s) =>
          b.xyz(
            u + 9.125 * Math.cos((i * PI) / 12),
            6.856 + 3.78 * Math.sin((i * PI) / 12),
            s * 16.002,
          )
        ctx.B.quad(p(m, -1), p(m + 1, -1), p(m + 1, 1), p(m, 1), m % 3 ? 0xe5dfcb : 0xdddbc9, 26)
      }
      for (const sign of [-1, 1])
        for (const k of [-1, 0, 1]) {
          const x = u + sign * 8.91,
            z = k * 15.93
          b.col(x, z, 0.12, 6.858, 0.087, 0x727975, 26)
          b.fill(x, z, 0.177, 0.177, 'building', 0.01)
        }
    }
  }
  // First canteen. Model the hall in outdoor coordinates so the west
  // colonnade, both end doors and the dining tables form one walkable area.
  function firstCanteen(ctx) {
    const { B, site } = ctx,
      b = bay(ctx, 47.14, -170.06, -1.25)
    const metal = 0xa9aead,
      white = 0xf2f1e8,
      oak = 0xc68f52,
      ink = 0x365052
    b.plaza(0, -6.54, 47.93, 40.54, 0xc7c7bc, 3.86)
    for (let q of [-1, 1]) {
      b.hedge(q * 13.738, -21.867, 8.21, 2.707, 0.464, 0x456737)
      b.seat(q * 13.705, -19.27, PI)
      b.lamp(q * 18.842, -19.87, 5.327)
    }
    b.plane(0, 0.13, -0.15, 41.75, 24, 0xded9ca, 14)
    b.plane(0, 0.153, -0.323, 41.442, 23.285, 0xd8d2c9, 125)
    // Three arched bays with long skylights, seen from the main avenue.
    for (let s = -1; s <= 1; s++) {
      const u = s * 13.814
      const point = (i, v) => b.xyz(u + 6.907 * i, 6.136 + 1.988 * (1 - i * i), v)
      for (let j = -6; j < 6; j++) {
        const l = j / 6,
          r = (j + 1) / 6,
          glass = j === -1 || j === 0
        B.quad(
          point(l, -12.77),
          point(l, 12.46),
          point(r, 12.46),
          point(r, -12.77),
          glass ? 0x91abbd : white,
          glass ? 124 : 126,
          12,
          1,
        )
        for (const v of [-12.769, 12.459]) {
          B.tri(point(l, v), point(r, v), b.xyz(u, 6.127, v), white, 26)
        }
        for (let k = -3; k <= 3; k++) {
          const v = k * 4.08
          const y = (i) => [u + i * 6.906, 6.062 + 1.986 * (1 - i * i), v]
          b.rod(y(l), y(r), 0.081, white, 26, 5)
        }
      }
      for (const side of [-1, 1]) {
        b.box(u + side * 1.161, 8.143, -0.13, 0.107, 0.143, 25.438, metal, 26)
        b.box(u + side * 4.344, 6.563, -0.2, 0.155, 0.269, 23.616, white)
        b.box(u + side * 4.344, 6.407, -0.2, 0.128, 0.05, 23.59, 0xffefd1, 98)
      }
    }
    for (let s of [-1, 1]) {
      b.box(0, 5.622, s * 12.317, 42.94, 1.136, 1.071, white)
      b.box(s * 20.91, 5.622, 0, 1.65, 1.148, 26.307, white)
      b.box(0, 6.101, s * 12.836, 43.587, 0.237, 0.356, metal)
      b.box(s * 21.437, 6.112, 0, 0.944, 0.237, 26.41, metal)
      for (let i = -5; i <= 5; i++) {
        const u = 3.73 * i
        if (i !== 0 || s > 0) {
          b.box(u, 2.72, s * 11.432, 0.114, 5.154, 0.279, ink, 26)
          b.fill(u, s * 11.432, 0.13, 0.29)
        }
      }
      // Keep the central span completely open under the transom.
      for (let j of [-1, 1]) {
        const x = j * 11.34,
          z = s * 11.44
        b.box(x, 0.39, z, 18.02, 0.53, 0.232, cream)
        b.fill(x, z, 18.12, 0.29)
        for (let t = -4; t <= 4; t++) {
          const X = x + t * 2.012
          if (t % 3 === 0) b.box(X, 2.686, z, 0.282, 4.771, 0.374, 0x987753)
          b.box(X, 4.199, z, 2.02, 1.739, 0.12, 0x658281, 31)
        }
        const v = j * 6.86
        b.box(s * 20.153, 2.698, v, 0.399, 5.632, 9.313, cream)
        b.fill(s * 20.153, v, 0.457, 9.331)
        b.box(s * 20.28, 2.654, v, 0.288, 3.71, 8.4, 0x5a7575, 31)
        for (let k = -2; k <= 2; k++)
          b.box(s * 20.439, 2.659, v + k * 1.968, 0.126, 3.738, 0.116, white)
      }
      b.box(s * 20.142, 4.203, 0, 0.408, 1.711, 5.554, 0x435753, 31)
      b.lamp(s * 21.969, -14.435, 5.14)
    }
    b.box(0, 4.228, -11.503, 4.71, 1.765, 0.228, 0x445353, 31)
    b.sign('第 一 食 堂', 0, 5.582, -12.902, 6.415, 0.927, '#513e2e', '', PI)
    b.sign('第 一 食 堂', -21.808, 5.586, 0, 6.777, 0.908, '#735638', '', PI * 0.5)
    // Serving side with lit menu headers, trays and shaded pickup counter.
    b.box(0, 2.652, 10.158, 37.61, 5.32, 3.171, 0xba9768, 23)
    b.fill(0, 9.457, 37.88, 5.375)
    b.box(0, 0.539, 7.945, 37.774, 0.953, 1.589, 0x7c7167)
    b.box(0, 1.067, 7.672, 37.872, 0.125, 1.46, cream)
    b.box(0, 3.43, 7.891, 37.923, 0.311, 1.655, oak, 23)
    const serving = ['时令小炒', '面点', '自选餐', '家常菜', '风味小吃', '汤羹', '饮品']
    for (let j = -3; j <= 3; j++) {
      const u = j * 5.26
      b.box(u, 2.407, 8.472, 4.925, 2.551, 0.365, 0x494842, 26)
      b.box(u, 2.806, 7.447, 4.982, 0.971, 0.206, 0x3c6357)
      b.sign(serving[j + 3], u, 2.82, 7.307, 2.173, 0.478, '#fff3d5', '', PI)
      for (let t = -3; t <= 3; t++) {
        b.box(u + t * 0.584, 1.175, 7.703, 0.527, 0.102, 0.56, metal, 26)
        b.box(
          u + t * 0.584,
          1.23,
          7.703,
          0.454,
          0.028,
          0.454,
          [0xb4793e, 0x678448, 0x9c5833][(j + t + 6) % 3],
        )
      }
      b.box(u, 3.262, 7.147, 3.513, 0.079, 0.117, 0xffedc4, 98)
    }
    const seats = []
    B.layer('solid', 293)
    for (let s of [-1, 1])
      for (let j = 1; j <= 4; j++) {
        const x = j * 4.057 * s
        for (let z of [-7.729, -3.418, 3.056]) {
          b.box(x, 0.911, z, 2.287, 0.085, 0.951, 0xdfac76, 126)
          b.fill(x, z, 2.337, 2.433)
          for (const q of [-1, 1]) {
            b.box(x + q * 0.948, 0.534, z, 0.081, 0.693, 0.686, ink, 26)
            for (const t of [-1, 1]) {
              const u = x + t * 0.567,
                v = z + q * 0.842
              b.box(u, 0.354, v, 0.079, 0.448, 0.072, ink, 26)
              b.box(u, 0.178, v, 0.391, 0.052, 0.375, ink, 26)
              b.box(u, 0.571, v, 0.495, 0.077, 0.462, oak, 23)
              b.box(u, 0.781, v + q * 0.223, 0.502, 0.401, 0.067, 0xdfb380, 23)
            }
          }
          if (z === -3.418) {
            seats.push([...b.point(x - 0.558, z + 0.842), ...b.point(x - 0.558, z)])
            b.box(x - 0.558, 0.961, z, 0.766, 0.011, 0.503, 0xf2e3c6, 126)
            b.box(x - 0.567, 0.971, z, 0.374, 0.012, 0.476, 0x8d6845, 23)
          } else {
            b.box(x, 0.998, z, 0.195, 0.094, 0.132, cream)
            b.col(x + 0.365, z, 0.951, 1.161, 0.083, 0x547d78, 26)
          }
        }
      }
    B.layer()
    site.readingGarden = {
      seats,
      radius: 4.883,
      height: 1.004,
      station: site.chapters.length + site.places.findIndex((v) => v[0] === '一食堂'),
    }
  }

  function diningStreet(ctx) {
    const { B } = ctx
    const old = bay(ctx, 304.49, -238.26, 0.292),
      dining = bay(ctx, 373.02, -232.51, 0.336)
    // The brick gabled roof of the old second canteen faces a later,
    // two-storey dining hall with a daylight clerestory.
    old.block(0, 0, 54.44, 17.427, 0, 6.742, 0xb17158, 105, 1, 3.337)
    for (const s of [-1, 1]) {
      const pt = (u, z) => old.xyz(u, 7.039 + 3.746 * (1 - Math.abs(z) / 9.527), z)
      B.quad(
        pt(-27.866, 0),
        pt(27.866, 0),
        pt(27.866, 9.527 * s),
        pt(-27.866, 9.527 * s),
        0x565556,
        25,
      )
      B.tri(pt(27.304 * s, -9.527), pt(27.304 * s, 9.527), pt(27.304 * s, 0), 0xae7763, 14)
      old.box(0, 6.938, s * 9.338, 55.837, 0.488, 0.44, cream)
      for (let j = 0; j < 5; j++)
        old.box(s * 27.356, 8.242, j * 0.587 - 1.174, 0.147, 0.986, 0.318, 0x574439, 26)
    }
    old.box(0, 10.826, 0, 55.334, 0.263, 0.296, 0x555354, 26)
    old.plaza(0, 15.72, 34.32, 13.421, 0xccc4b6)
    old.doors(0, 9.015, '第 二 食 堂', 8.899, cream, 3.754)
    bay(ctx, ...old.point(27.52, 0), 0.292 - PI / 2).doors(0, 0, '二 食 堂', 7.239, cream, 3.695)
    dining.block(0, 0, 55.469, 41.682, 0, 8.912, 0xd7d1c4, 104, 2, 3.854)
    dining.box(0, 9.132, 0, 56.822, 0.543, 43.064, cream)
    dining.block(0.451, 7.94, 51.979, 23.083, 9.325, 12.277, 0x9b9588, 101, 1, 2.651)
    dining.panes(0.451, 19.59, 9.597, 51.815, 2.398, 31, 1, 0x799096, 0xb9b3a8)
    dining.roof(0.451, 7.94, 12.513, 53.91, 24.691, 4.741, 0x4c4844)
    for (let j = -3; j <= 3; j++) {
      const x = j * 6.495
      dining.box(x, 9.81, -13.45, 4.75, 1.07, 6.531, 0xb9b9ad, 26)
      for (const t of [-1, 1]) dining.col(x, -13.45 + t * 1.47, 10.346, 10.497, 1.115, 0x696e6d, 26)
    }
    for (const q of [-1, 1]) {
      const [x, z] = dining.point(0, q * 20.934)
      const b = bay(ctx, x, z, q > 0 ? 0.336 : 0.336 + PI)
      b.panes(0, 0.096, 0.399, 52.79, 7.683, 29, 3, 0x566e72, 0xbab6a8)
      for (let j = -6; j <= 6; j++) {
        b.box(j * 4.12, 4.236, 0.436, 0.289, 8.461, 0.826, 0xd7d5ce, 14)
        if (j % 2 === 0) b.box(j * 4.12, 3.98, 0.654, 3.934, 0.241, 0.812, 0xada38d)
      }
      b.plaza(0, 4.346, 25.88, 8.29)
      b.doors(0, 0.654, '怡 膳 堂', 10.541, cream, 3.938)
      for (let j of [-1, 1]) b.lamp(j * 14.54, 4.331, 5.198)
    }
    const fourth = bay(ctx, 331.94, -339.55, 0.321)
    fourth.roof(0, 8.929, 13.112, 50.744, 43.615, 4.723, 0x514c4a)
    fourth.plaza(0, 36.551, 32.16, 11.225)
    for (let j = -2; j <= 2; j++)
      fourth.box(j * 8.62, 13.86, -20.716, 6.394, 2.92, 8.204, 0xb5b3a7, 26)
  }

  function studentCenter(ctx) {
    const { B, F } = ctx,
      b = bay(ctx, 181, -112, 0.303)
    const white = 0xf1efde,
      gray = 0x827e74,
      sand = 0xd7c6b3,
      coral = 0xb47254
    // A recessed quarter-circle connects the rotated theatre with the
    // circular east hall. The paved arc and colonnade are open for walking.
    b.plaza(13, 26, 56.37, 33.44, 0xc9bcab, 4.176)
    for (const [r, h, color] of [
      [17.11, 0.119, 0xb2a692],
      [16.32, 0.124, 0xd0c4b1],
      [12.572, 0.127, 0xae9a85],
      [12.21, 0.131, 0xc9b59e],
    ]) {
      B.poly([ring(...b.point(13.97, 29.616), r, r, 44)], h, color, 14)
    }
    for (let j = 0; j < 18; j++) {
      const a = (TAU * j) / 18
      b.rod(
        [14 + 12.43 * Math.cos(a), 0.135, 29.616 + 12.43 * Math.sin(a)],
        [14 + 16.191 * Math.cos(a), 0.135, 29.616 + 16.191 * Math.sin(a)],
        0.042,
        0xa5917d,
        14,
        4,
      )
    }
    b.block(-31.01, 9.46, 30.278, 50.28, 0, 10.13, sand, 104, 2, 3.89)
    b.block(-15, -16.9, 30.04, 27.46, 0, 12.08, sand, 104, 3)
    b.block(10.411, -19.08, 27.64, 24.78, 0, 11.924, sand, 104, 3)
    // White barrel roof over the raked theatre.
    const t = bay(ctx, 157.48, -127.1, 0.967)
    t.block(0, 0, 45.35, 25.69, 0, 16.687, 0xd9cbbb, 104, 4, 4.4)
    const vertex = (u, c) => t.xyz(u, 17.224 + 3.728 * (1 - c * c), 13.641 * c)
    for (let k = -8; k < 8; k++) {
      const s = k / 8,
        e = (k + 1) / 8
      B.quad(
        vertex(-23.797, s),
        vertex(-23.797, e),
        vertex(23.797, e),
        vertex(23.797, s),
        k % 2 ? white : 0xf4f4ee,
        26,
      )
      for (let q of [-23.797, 23.797])
        B.tri(vertex(q, s), vertex(q, e), t.xyz(q, 16.641, 0), cream, 1)
      for (let u of [-23.78, -11.887, 0, 11.887, 23.78]) {
        t.rod(
          [u, 17.253 + 3.728 * (1 - s * s), 13.641 * s],
          [u, 17.253 + 3.728 * (1 - e * e), 13.641 * e],
          0.092,
          0xb7c1bd,
        )
      }
    }
    t.box(0, 16.963, 0, 47.68, 0.611, 27.547, 0xe7e2d4)
    for (const s of [-1, 1]) t.box(0, 17.24, s * 13.597, 47.66, 0.332, 0.428, gray, 26)
    const [x, z] = b.point(33.27, -8.635),
      disc = ring(x, z, 17.329, 17.329, 44)
    B.band([disc], -0.09, 10.363, 0xc9bca5, 104, 3.667, 2)
    B.line(disc, 10.422, 0.988, cream, 1, true, 0.421)
    F.fill([disc], 'building', 0.383)
    const dome = (r) => 10.365 + (1 - r * r) * 3.976
    for (let j = 0; j < 8; j++) {
      const u = 1 - j / 8,
        v = u - 0.125
      B.col(
        x,
        z,
        dome(u),
        dome(v),
        u * 18.237,
        j < 2 ? cream : coral,
        26,
        44,
        Math.max(0.011, v * 18.237),
      )
    }
    for (let j = 0; j < 28; j++) {
      const u = Math.cos((j * TAU) / 28),
        v = Math.sin((j * TAU) / 28)
      B.col(x + u * 17.479, z + v * 17.479, 0, 10.527, 0.206, white, 14, 7)
      for (let k = 0; k < 4; k++) {
        const p = (a) => vec(x + u * 18.237 * a, dome(a) + 0.079, z + v * 18.237 * a)
        B.tube(p(1 - k * 0.112), p(0.888 - k * 0.112), 0.084, cream, 26, 5)
      }
    }
    const arc = (j, r, h = 0) =>
      b.xyz(14 + r * Math.cos(PI + (j * PI) / 24), h, 30 + r * Math.sin(PI + (j * PI) / 24))
    for (let j = 0; j < 12; j++) {
      const a = (r, h) => arc(j, r, h),
        c = (r, h) => arc(j + 1, r, h)
      B.tri(a(26.263, 9.656), c(26.263, 9.656), b.xyz(-10.064, 9.656, -8.125), 0xafa08c, 25)
      B.quad(a(20.28, 0.121), c(20.28, 0.121), c(26.46, 0.121), a(26.46, 0.121), stone, 14)
      B.quad(
        a(26.199, 0.097),
        a(26.199, 9.657),
        c(26.199, 9.657),
        c(26.199, 0.097),
        0x557480,
        120,
        2,
        3,
      )
      B.quad(a(20.62, 5.961), c(20.62, 5.961), c(27.259, 5.961), a(27.259, 5.961), cream, 1)
      B.quad(a(20.29, 6.01), c(20.29, 6.01), c(20.29, 6.961), a(20.29, 6.961), white, 1)
      B.quad(a(20.237, 6.971), c(20.237, 6.971), c(27.664, 6.971), a(27.664, 6.971), sand, 14)
      for (let y of [7.328, 7.764, 8.06])
        B.tube(vec(...a(20.697, y)), vec(...c(20.697, y)), 0.056, white, 26, 5)
      const [l, , n] = arc(j, 20.697)
      B.col(l, n, 6.977, 8.13, 0.06, white, 26, 6)
      if (j % 2 === 0) {
        const [r, , s] = arc(j, 22.396)
        B.col(r, s, 0.036, 6.053, 0.274, sand, 1, 10)
        F.fill(
          [
            [
              r - 0.292,
              s - 0.292,
              r + 0.292,
              s - 0.292,
              r + 0.292,
              s + 0.292,
              r - 0.292,
              s + 0.292,
            ],
          ],
          'building',
        )
      }
      const [p, , q] = arc(j + 0.5, 21.44)
      B.col(p, q, 5.866, 5.983, 0.221, 0xffe1ac, 98, 9)
      const [u, , v] = a(26.27),
        [X, , Z] = c(26.27)
      F.fill([[u, v, X, Z, ...b.point(-9, -5)]], 'building', 0.212)
    }
    // Letters follow the canopy rather than floating on the plaza.
    for (const [j, ch] of Array.from('永谦学生活动中心').entries()) {
      const step = 6 + (j - 3.5) * 0.549,
        [u, , v] = arc(step, 20.127)
      B.sign(ch, u, 6.494, v, 1.152, 1.061, 0.303 - PI / 2 + (step * PI) / 24, '#753b2f')
    }
    const entry = bay(ctx, 176.39, -103.786, -0.3515)
    entry.panes(0, 0.394, 0.316, 5.45, 3.386, 4, 1, 0x314649, 0xdfd6c8)
    entry.box(0, 4.04, 0.481, 5.761, 0.818, 0.341, 0x744d3e)
    entry.sign('小 剧 场', 0, 4.052, 0.681, 2.813, 0.532, '#ffedc5')
    for (const s of [-1, 1]) entry.box(0.124 * s, 1.67, 0.664, 0.048, 0.646, 0.089, 0xe0c98a, 26)
    b.lamp(-9.917, 38.998)
    b.lamp(33.439, 17.48)
    b.seat(34.856, 28.246, PI * 0.5)
    b.seat(34.856, 34.614, PI * 0.5)
  }

  function scienceHall(ctx, a) {
    const { B } = ctx,
      b = bay(ctx, -134.84, 406.36, -1.223)
    // The east stairs meet the avenue. On the other side of the building
    // a dark roof wraps the planted light well and opens towards the hall.
    B.layer('solid', 980)
    const core = b.rect(1.522, -32.215, 23.938, 28.375),
      h = 15.6
    const all = [a[0], core]
    B.band(all, -0.162, h, 0xe1d2b8, 104, 3.692, 4)
    B.poly(all, h, 0x565651, 25)
    B.poly([core], 0.135, 0x43533b, 10)
    B.line(core, h + 0.202, 0.448, stone, 14, true, 0.54)
    B.line(a[0], h + 0.22, 0.522, cream, 14, true, 0.611)
    for (const y of [0.297, 4.419, 11.584, 14.788]) B.line(a[0], y, 0.572, stone, 14, true, 0.351)
    for (let k = 0; k < 7; k++) {
      const [x, z] = b.point(
        1.182 + Math.cos(k * 3.45) * 6.676,
        -31.998 + Math.sin(k * 2.157) * 10.164,
      )
      B.col(x, z, 0, 4.816 + k * 0.81, 0.219, 0x4a3922, 23)
      B.ball(x, 5.118 + k * 0.81, z, 2.71, 3.677, 2.823, 0x4b6631, 6, 8, 6)
    }
    b.box(-25.321, 16.035, -48.032, 18.362, 1.192, 22.53, 0xaaa899, 25, 0.422)
    b.box(-25.321, 16.791, -48.032, 17.749, 0.346, 21.94, 0xcbbeab, 14, 0.422)
    b.box(9.084, 15.946, -7.172, 35.335, 0.651, 13.986, 0xd7c8b5, 25)
    b.box(6.813, 9.755, 0.316, 32.476, 12.473, 0.975, 0xd2c6ac, 14)
    b.panes(6.548, 0.919, 0.366, 31.37, 12.543, 14, 3, 0x324751, 0xe9dfcb)
    for (let j = -2; j <= 5; j++) {
      const x = j * 4.144
      if (j) {
        b.box(x, 7.745, 1.109, 0.875, 15.613, 1.89, cream)
        b.fill(x, 1.108, 0.873, 1.91)
      }
    }
    b.box(6.541, 14.432, 1.211, 33.817, 2.486, 2.323, stone, 14)
    b.box(6.548, 15.78, 1.292, 34.548, 0.52, 3.347, cream)
    b.plaza(0, 7.457, 19.386, 10.403, 0xc1b6a3, 3.083)
    b.doors(0, 1.574, '邵 逸 夫 科 学 馆', 11.417, cream, 4.386)
    b.box(0, 3.726, 2.072, 6.746, 0.944, 0.121, 0x714832)
    b.sign('117 演讲厅', 0, 3.735, 2.167, 3.756, 0.625, '#ffe4ad')
    for (const s of [-1, 1]) {
      b.hedge(s * 8.777, 7.386, 1.974, 5.102, 0.746, 0x3d663b)
      b.seat(s * 7.019, 7.45, s * PI * 0.5)
    }
    B.layer()
    return true
  }

  // East end of the median between student residences 3 and 4. The
  // commemorative relief is an original evocation of the westward journey.
  function westward(ctx) {
    const { B } = ctx,
      g = bay(ctx, 245.283, -209.333, -1.2414)
    const random = rng(193709)
    B.layer('solid', 366)
    g.fill(0, -22.41, 10.7, 45.187, 'lawn', 0)
    g.plane(0, 0.115, -22.41, 10.7, 45.187, 0x7d9748, 10)
    g.plane(0, 0.126, 1.109, 9.971, 2.941, 0xb7ac9a, 16)
    g.fill(0, 2.893, 10.291, 3.04, 'paved', 0)
    for (let i = -19; i <= 19; i++) g.plane(i * 0.25, 0.134, 1.881, 0.021, 1.331, 0x958e83, 14)
    const granite = 0xada494,
      mid = 0xb6ae9e,
      shade = 0x887e70,
      light = 0xd1c8b9
    const relief = (x, y, z, w, h, d, col) => B.ball(...g.xyz(x, y, z), w, h, d, col, 14, 9, 7)
    // A low hedge follows the two curved returns. The stone above the plinth
    // has a slight bow, split into ashlar panels with a vertical joint.
    g.hedge(0, -1.94, 10.267, 4.037, 2.106, 0x294c2d)
    for (let j = -6; j <= 6; j++) {
      B.ball(
        ...g.xyz(0.747 * j, 2.212, -1.35),
        1.211,
        0.57 + 0.475 * Math.cos(j * 0.42),
        1.035,
        tint(0x345836, 0.79 + random() * 0.27),
        91,
        10,
        6,
      )
    }
    g.box(0, 0.207, 0.174, 9.591, 0.252, 1.973, 0x97907e, 14)
    g.fill(0, -0.895, 9.574, 4.169, 'building', 0.11)
    for (let j = -4; j <= 4; j++) {
      const x = 1.02 * j,
        s = Math.abs(j)
      const v = 0.424 - 0.0164 * x * x
      g.box(x, 1.213, v, 1.023, 1.913, 0.768, tint(granite, 1 + random() * 0.074), 14, -x * 0.0328)
      g.box(x, 2.174, v, 1.024, 0.044, 0.771, mid, 14, -x * 0.0328)
      if (s > 2) g.box(x, 1.046, -0.283, 1.05, 1.759, 0.721, granite, 14)
    }
    const at = (x, y, depth = 0) => [x, y, 0.848 - 0.0164 * x * x + depth]
    function line(points, col, weight = 0.034, depth = 0.024) {
      for (let i = 1; i < points.length; i++)
        g.rod(at(...points[i - 1], depth), at(...points[i], depth), weight, col, 14, 7)
    }
    // Shallow mountain ridges, a river and a procession carrying trunks.
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const v = 1.926 - 0.137 * j
        line(
          [
            [s * 0.443, v - 0.153],
            [s * 1.172, v - 0.19],
            [s * 1.979, v - 0.1],
            [s * 2.743, v + 0.119],
            [s * 3.751, v - 0.132],
            [s * 4.44, v + 0.022],
          ],
          mid,
          0.037,
          -0.029,
        )
      }
    }
    for (let j = 0; j < 4; j++) {
      const river = Array.from({ length: 37 }, (_, i) => {
        const u = (i - 18) * 0.247
        return [
          u,
          0.409 + 0.063 * j + 0.047 * Math.sin(5.12 * u + j * 0.577) + 0.034 * Math.cos(8.26 * u),
        ]
      })
      line(river, j % 2 ? mid : light, 0.027, -0.012)
    }
    function traveler(x, y, k, dir, pack) {
      const place = (u, v) => [x + u * k * dir, y + k * v]
      const blob = (u, v, w, h, s, col) =>
        relief(...at(...place(u, v), s), k * w, k * h, k * w * 0.741, col)
      const robe = tint(mid, 0.95 + random() * 0.11)
      blob(0, 0.646, 0.182, 0.369, 0.107, robe)
      blob(0.042, 1.099, 0.114, 0.152, 0.141, light)
      blob(0.017, 1.189, 0.119, 0.069, 0.152, shade)
      for (const s of [-1, 1]) {
        line(
          [
            place(0.061 * s, 0.439),
            place(0.125 * s + 0.063, 0.218),
            place(s * 0.189, 0.032),
            place(s * 0.192 + 0.113, 0.029),
          ],
          robe,
          0.061 * k,
          0.068,
        )
        line(
          [place(-0.026 * s, 0.852), place(0.151 * s, 0.691), place(0.234 * s + 0.094, 0.579)],
          light,
          0.051 * k,
          0.15,
        )
      }
      if (pack) {
        const [u, v] = place(-0.18, 0.772)
        g.box(...at(u, v, 0.053), 0.245 * k, 0.394 * k, 0.141 * k, shade, 14)
        g.box(...at(u, v, 0.099), 0.204 * k, 0.332 * k, 0.133 * k, mid, 14)
      } else {
        const [u, v] = place(0.223, 0.444)
        g.box(...at(u, v, 0.128), 0.26 * k, 0.311 * k, 0.114 * k, light, 14)
        g.box(...at(u, v, 0.19), 0.18 * k, 0.237 * k, 0.035 * k, mid, 14)
      }
    }
    for (const [x, y, k, s, p] of [
      [-3.576, 0.729, 0.711, 1, 1],
      [-2.954, 0.795, 0.852, 1, 0],
      [-2.271, 0.692, 0.737, 1, 1],
      [-1.482, 0.672, 0.656, 1, 0],
      [-0.794, 0.68, 0.77, 1, 1],
      [-0.051, 0.731, 1.08, 1, 1],
      [0.652, 0.672, 0.959, -1, 0],
      [1.353, 0.744, 0.72, 1, 1],
      [2.026, 0.655, 0.798, 1, 0],
    ])
      traveler(x, y, k, s, p)
    for (let j = 0; j < 5; j++) {
      const x = 2.81 + j * 0.342
      line(
        [
          [x, 0.65],
          [x, 1.292],
        ],
        mid,
        0.046,
        0.087,
      )
    }
    for (const y of [1.363, 1.462])
      line(
        [
          [2.5, y + 0.179],
          [2.803, y + 0.017],
          [3.415, y - 0.056],
          [4.053, y + 0.027],
          [4.405, y + 0.169],
        ],
        light,
        0.039,
        0.123,
      )
    line(
      [
        [2.703, 0.756],
        [3.389, 0.823],
        [4.274, 0.719],
      ],
      mid,
      0.064,
      0.146,
    )
    for (const s of [-1, 1])
      for (let j = 0; j < 16; j++) {
        const u = (2.72 + random() * 1.927) * s
        B.ball(
          ...g.xyz(u, 0.264, 1.24 + random() * 0.269),
          0.187,
          0.173 + random() * 0.105,
          0.324,
          tint(0x485e2c, 0.82 + random() * 0.427),
          91,
          7,
          4,
        )
      }
    // Keep the label inside the planting strip and below the figures.
    g.box(-3.62, 0.613, 1.895, 0.108, 1.024, 0.114, 0x4c5047, 26)
    g.box(-3.62, 0.943, 1.893, 1.281, 0.482, 0.076, 0x314a43, 26)
    g.sign('西迁之路石雕', -3.62, 1.015, 1.937, 1.076, 0.185, '#eadcb9')
    g.sign('学生三舍 · 四舍', -3.62, 0.827, 1.937, 0.877, 0.097, '#faf1dd')
    g.fill(-3.62, 1.896, 1.148, 0.26, 'building', 0)
    for (let j = 0; j < 75; j++) {
      const x = (random() - 0.5) * 10.42
      const y = 2.568 + 0.686 * Math.cos(x * 0.553) + random() * 0.236
      B.ball(
        ...g.xyz(x, y, -1.545 + random() * 0.478),
        0.483,
        0.524,
        0.916,
        tint(0x365535, 0.74 + random() * 0.547),
        91,
        7,
        5,
      )
    }
    B.layer()
  }

  function activities(ctx) {
    studentCenter(ctx)
    firstCanteen(ctx)
    diningStreet(ctx)
    stadium(ctx, 260, 76, 0.365, 44.55, 88, -55)
    hardcourt(ctx, 148, 58, 0.365, 3, 3)
    hardcourt(ctx, 335, -116, 0.066, 1, 2)
    hardcourt(ctx, 114, -254, 0.34, 2, 1)
    shawArena(ctx)
    playingFields(ctx)
    // The teaching entrances follow the oriented building outlines in route.json.
    for (let [x, z, a, label] of [
      [-263, 83, 0.39, '求是山麓'],
      [-174, 443, 0.36, '邵逸夫科学馆'],
      [31, 184, 0.36, '求是路'],
      [305, -271, 0.36, '学生食堂'],
      [309, 139, 0.36, '田径场'],
      [183, -55, 0.36, '邵逸夫体育馆'],
    ])
      bay(ctx, x, z, a).way(5, 6, label)
  }
  const classics = new Set([
    28728158, 28728172, 288873565, 288873566, 288873567, 288873568, 28728165,
  ])
  // The two old schools face one another. Their asymmetric returns are
  // retained, including the two projections at the front of the second hall.
  function oldHalls(ctx, id, a, m) {
    const { B, site } = ctx,
      first = id === 28728158,
      h = m.height,
      room = site.rooms.find((s) => s[6] === id),
      b = bay(ctx, room[2], room[3], room[4]),
      rnd = rng(id),
      white = 0xe2d9c6,
      side = Campus.exteriorSide(a[0])
    B.layer('solid', 1344)
    B.band(a, -0.18, h, first ? 0xb77457 : 0xb88973, 105, 3.34, 4)
    B.poly(a, h, 0x868277, 25)
    B.line(a[0], 0.386, 0.551, 0x85796b, 14, true, 0.87)
    B.line(a[0], h - 0.64, 0.791, white, 14, true, 0.48)
    B.line(a[0], h - 0.179, 1.392, stone, 14, true, 0.288)
    B.line(a[0], h + 0.116, 1.647, cream, 14, true, 0.24)
    Campus.roofHistory.ridge(ctx, b, h, first)
    B.layer('solid', 750)
    edges(a[0], (x, z, u, v, len) => {
      if (len < 3.07) return
      const face = bay(ctx, x + u * len * 0.5, z + v * len * 0.5, Math.atan2(v * side, u * side))
      const n = Math.max(1, Math.round(len / 3.34))
      for (let i = 0; i <= n; i++) {
        const t = (len - 0.41) * (i / n - 0.5)
        const q = face.point(t, 0.47)
        if (Math.hypot(q[0] - room[2], q[1] - room[3]) < 6.3) continue
        if (i === 0 || i === n || i % 2 === 0) {
          face.box(t, h * 0.492, 0.165, 0.744, h - 0.438, 0.77, white)
          face.box(t, 0.998, 0.204, 0.919, 1.84, 0.986, 0xa69c8c)
          face.box(t, 2.047, 0.233, 1.044, 0.227, 1.04, stone)
          face.box(t, h - 0.967, 0.365, 1.174, 0.31, 0.912, cream)
          face.box(t, h - 0.715, 0.441, 1.413, 0.135, 1.31, stone)
        }
        if (i === n || i % 4 === 0) continue
        // Irregular Virginia creeper around the reveals, with exposed glass.
        if (rnd() < (first ? 0.33 : 0.19)) {
          let reach = 2.06 + rnd() * 10.31
          for (let y = 0.45; y < reach; y += 0.92) {
            let center = t + Math.sin(y * 0.84) * 0.55
            const x = face.xyz(center, y, 0.67)
            B.ball(
              ...x,
              0.44 + rnd() * 0.83,
              0.96,
              0.25 + rnd() * 0.14,
              tint(0x46652b, 0.74 + rnd() * 0.44),
              117,
              7,
              4,
            )
            if (rnd() < 0.37) {
              B.ball(...face.xyz(center + 0.81, y, 0.645), 1.016, 0.46, 0.347, 0x5d7a37, 117, 7, 4)
            }
          }
        }
      }
    })
    // The central stairwell sits directly under the raised main roof.
    for (let s of [-1, 1]) {
      b.box(s * 7.49, h / 2, 0.646, 2.083, h, 1.83, white)
      b.box(s * 7.47, 0.861, 0.711, 2.312, 1.748, 2.043, 0xaa9d8d, 14)
      b.fill(s * 7.47, 0.67, 2.344, 2.04)
      b.box(s * 5.34, 10.157, 0.51, 0.615, 12.81, 1.11, cream)
      b.box(s * 2.58, 10.157, 0.516, 0.707, 12.671, 1.212, cream)
    }
    b.box(0, 14.887, 0.835, 10.18, 1.519, 1.042, 0xdbd2bf)
    b.sign(
      first ? '第 一 教 学 大 楼' : '第 二 教 学 大 楼',
      0,
      14.918,
      1.391,
      8.17,
      1.02,
      '#5e3c27',
    )
    B.layer()
    return true
  }
  // Divide L, U and comb-shaped residences into roof spans. Coordinates are
  // local to the oriented footprint, not to streets or the flight camera.
  const wings = {
    28537705: [
      276.8,
      -113,
      -1.513,
      [
        [0, 21.8, 92, 14.8],
        [-36.6, 0, 18.6, 58],
        [37.5, 1.6, 17.1, 55],
      ],
    ],
    28664319: [
      392.8,
      -15.7,
      0.344,
      [
        [0, -4.5, 90.4, 20.8],
        [11, 7.5, 67, 14.7],
      ],
    ],
    28664322: [
      376.7,
      78.6,
      -1.211,
      [
        [-56, -1.4, 15.6, 61.2],
        [55.6, 0, 16, 63.8],
        [-8.5, 7.1, 82, 16.3],
        [-41, 18.6, 16, 22],
        [39.2, 17.3, 16, 23],
      ],
    ],
    28664323: [
      94.4,
      -190.7,
      -1.274,
      [
        [0, 9.2, 57.4, 16.3],
        [20.8, 0.3, 16.1, 33.4],
      ],
    ],
    28664324: [
      192.5,
      -171.2,
      0.335,
      [
        [0, 3.7, 69.3, 17.3],
        [-26.6, 0, 15.3, 24],
        [26.6, 0.1, 16.4, 23],
      ],
    ],
    28907112: [
      422.9,
      -101.2,
      0.355,
      [
        [0, -7.2, 83.4, 13.93],
        [-22, 3.4, 12.3, 21.4],
        [23, 3.3, 12.3, 21.6],
      ],
    ],
    28907118: [
      223.6,
      -268,
      0.305,
      [
        [0, -3.4, 68.25, 17.5],
        [-25.6, -0.4, 16.8, 23],
        [26.7, 0, 15.1, 23.7],
      ],
    ],
    28907125: [
      139.7,
      -312.9,
      -1.272,
      [
        [0, 9.47, 57.3, 17.04],
        [-21, -0.2, 15.9, 35.6],
      ],
    ],
    252081317: [
      114.3,
      -428.2,
      0.341,
      [
        [0, -21.38, 72.4, 21.3],
        [6, 15.9, 57.4, 13.1],
        [30.32, -0.5, 6.09, 41.6],
        [0, 26.52, 38.7, 10.34],
      ],
    ],
    252087759: [
      56.3,
      -270.2,
      -1.247,
      [
        [0, 16.9, 94.8, 10.1],
        [37.6, -2.83, 19.1, 38.2],
        [-35.6, -1.66, 22.7, 39.1],
        [1.28, -1.34, 19.85, 40.9],
      ],
    ],
    255607731: [
      121.6,
      -368.8,
      0.275,
      [
        [-16.8, 3.69, 34.1, 18.4],
        [16.14, -2.75, 35.93, 20.1],
      ],
    ],
  }
  function residenceTop(ctx, id, a, m) {
    if (id === 52160154) return
    const ring = a[0],
      high = m.height > 25
    let x, z, t, parts
    if (wings[id]) [x, z, t, parts] = wings[id]
    else {
      // Fit the short, rectangular rows directly from the longest edge.
      let len = -1
      edges(ring, (x, z, u, v, d) => {
        if (d > len) {
          len = d
          t = Math.atan2(v, u)
        }
      })
      const c = Math.cos(t),
        s = Math.sin(t)
      const U = [],
        V = []
      for (let j = 0; j < ring.length; j += 2) {
        U.push(ring[j] * c + ring[j + 1] * s)
        V.push(-ring[j] * s + ring[j + 1] * c)
      }
      const u = (Math.min(...U) + Math.max(...U)) * 0.5,
        v = (Math.min(...V) + Math.max(...V)) * 0.5
      x = u * c - v * s
      z = u * s + v * c
      parts = [[0, 0, Math.max(...U) - Math.min(...U), Math.max(...V) - Math.min(...V)]]
    }
    const y = m.height,
      shade = [0x605b54, 0x65564c, 0x746a61, 0x635c56][id % 4]
    const b = bay(ctx, x, z, t)
    ctx.B.layer('solid', 892)
    if (high) {
      // Lift core and service area remain below the tower parapets in plan.
      const core = bay(ctx, ...b.point(5, 0), t)
      core.box(0, y + 1.725, 0, 8.935, 3.45, 5.216, 0xdbc7ae)
      core.box(0, y + 3.49, 0, 9.648, 0.318, 5.754, 0x85837b, 14)
      for (const q of [-1, 1]) core.box(q * 6.42, y + 0.64, 0, 2.342, 1.428, 4.85, 0x929087, 26)
    } else
      for (let j = 0; j < parts.length; j++) {
        const [u, v, w, d] = parts[j],
          f = bay(ctx, ...b.point(u, v), t + (w < d ? PI * 0.5 : 0))
        const span = Math.max(w, d),
          width = Math.min(w, d)
        const top = y + 0.586 + j * 0.046
        f.box(0, y + 0.239, 0, span + 0.997, top - y + 0.153, width + 1.073, 0xb3a895, 14)
        f.roof(0, 0, top + 0.078, span + 1.267, width + 1.314, Math.min(2.81, width * 0.123), shade)
        if (width > 12 && span >= 30) {
          for (let q of [-1, 1])
            f.box(q * (span * 0.5 - 4.37), top + 0.768, 0, 1.467, 1.52, 1.4, 0x857b6f, 14)
        }
      }
    ctx.B.layer()
  }
  function seventh(ctx, a, m) {
    // Different from the older red teaching buildings. The court-facing
    // side has pale concrete fins, a recessed band of glazing and a return.
    const { B } = ctx,
      h = m.height
    facade(ctx, 288874057, a, h, m.count, 0xb7ae9e, 104, 4.037)
    B.layer('solid', 660)
    const screen = bay(ctx, -133.52, 19.74, Math.atan2(10.51, 37.13))
    screen.panes(20.514, 0.487, 1.876, 22.14, 4.384, 15, 1, 0x44515a, 0x5a5a53)
    screen.box(20.515, 0.984, 0.535, 22.881, 1.969, 1.326, 0xa89a88, 14)
    screen.box(20.515, 6.527, 1.154, 23.076, 0.57, 2.592, 0x9a9186, 14)
    for (let j = 0; j <= 14; j++) {
      const u = 9.456 + j * 1.58
      screen.box(u, 4.028, 1.385, 0.28, 4.601, 1.692, 0xd0cabb, 14)
      screen.box(u, 1.92, 1.44, 0.376, 0.237, 1.97, 0xdcd6c7, 14)
    }
    screen.box(20.515, 1.795, 1.367, 22.721, 0.173, 2.127, 0xc8c3b7, 14)
    screen.fill(20.516, 1.14, 22.902, 2.51)
    const g = bay(ctx, -139.31, 36.69, -1.242)
    g.box(8.976, 3.458, 0.548, 16.59, 0.477, 1.951, 0x979485, 14)
    g.panes(8.939, 0.55, 3.757, 15.129, 3.063, 8, 1, 0x4c595e, 0xb7afa2)
    g.box(8.976, 6.961, 0.572, 16.886, 0.51, 1.779, 0xbcb4a7, 14)
    g.box(14.648, h * 0.5, 1.014, 3.447, h + 0.582, 2.53, 0xa19688, 14)
    g.fill(14.648, 1.014, 3.447, 2.585)
    for (let j = 0; j < m.count; j++) {
      g.panes(14.648, 2.304, 0.645 + (j * h) / m.count, 1.944, 2.358, 2, 1, 0x4d595c, 0x827a70)
    }
    // Low planting along the retaining curb beyond the right-hand pool.
    const leaves = rng(7114),
      border = bay(ctx, -118.2, 41.18, 0.318 - PI * 0.5)
    for (let [u, v, w, d] of [
      [13.482, 2.19, 1.176, 19.603],
      [5.769, -17.133, 12.47, 1.88],
    ]) {
      border.box(u, 0.323, v, w, 0.623, d, 0xa49e8b, 14)
      border.box(u, 0.684, v, w + 0.113, 0.112, d + 0.11, 0xd7cebc, 14)
      border.box(u, 1.024, v, w, 0.59, d, 0x703c38, 91)
      border.fill(u, v, w, d)
      for (let j = 0; j < 98; j++)
        B.ball(
          ...border.xyz(
            u + (leaves() - 0.5) * w * 0.942,
            1.165 + leaves() * 0.158,
            v + (leaves() - 0.5) * d * 0.981,
          ),
          0.369,
          0.264,
          0.337,
          tint(0x763d38, 0.76 + 0.44 * leaves()),
          91,
          6,
          4,
        )
    }
    B.layer()
    return true
  }
  function oldSchool(ctx, id, a, m) {
    if (id === 196956259) return Campus.dining.shell(ctx, a, m.count, m.height)
    if (Campus.southCourt.wings(ctx, id, a, m)) return true
    if (id === 288874057) return seventh(ctx, a, m)
    if (id === 288874058) return scienceHall(ctx, a)
    if (id === 28728158 || id === 28728172) return oldHalls(ctx, id, a, m)
    if (m.base || !m.central || m.height < 4.9 || m.house) return false
    const historic = classics.has(id)
    facade(
      ctx,
      id,
      a,
      m.height,
      m.count,
      historic ? 0xca8e7a : [0xceb398, 0xc9bfaf, 0xa16150, 0xc7997e][id % 4],
      historic ? 100 : 102,
      3.36,
    )
    if (historic) {
      Campus.roofHistory.wingRoof(ctx, id, m.height)
      const { B } = ctx,
        h = m.height
      B.layer('solid', 610)
      edges(a[0], (x, z, u, v, len) => {
        if (len < 9) return
        let n = Math.ceil(len / 7.4),
          f = bay(ctx, x, z, Math.atan2(v, u))
        f.box(len / 2, h + 0.15, 0, len + 0.38, 0.87, 1.32, cream)
        f.box(len / 2, h - 1.04, 0, len + 0.48, 0.49, 0.93, cream)
        for (let i = 0; i <= n; i++) {
          f.box((i * len) / n, h / 2, 0, 0.76, h, 0.96, cream)
          f.box((i * len) / n, 1, 0, 0.93, 2.07, 1.19, 0xafa998)
        }
      })
      B.layer()
    }
    return true
  }
  function plant(ctx) {
    const { G, F, rnd } = ctx,
      b = bay(ctx, 0, 187, 0.359)
    for (let s of [-1, 1]) {
      b.trees(-81, s * 13.54, 328, s * 13.54, 9.53, 11, 0, 4.6)
      b.trees(-71, s * 27.9, 351, s * 27.9, 8.3, 12, 6, 5.3)
      b.trees(-60, s * 38.36, 298, s * 38.36, 9.97, 9, 2, 4)
      b.trees(-54, s * 51.5, 322, s * 51.5, 12.93, 12.8, 0, 3.8)
    }
    const stream = bay(ctx, 0, 0)
    for (const [a, b, c, d] of [
      [556, -191, 536, -138],
      [515, -78, 476, 20],
      [457, 66, 422, 168],
      [579, -191, 555, -132],
      [538, -79, 496, 32],
      [483, 62, 442, 162],
    ])
      stream.trees(a, b, c, d, 6.625, 10.88, 5, 4.026)
    // The trees outside the perimeter use the same triangle heights as
    // the western ridge, so the canopy rises continuously behind the wall.
    const relief = ctx.world.groundReliefAt
    if (relief) {
      const random = rng(701057)
      for (let i = 0; i < 5300; i++) {
        const x = -810 + random() * 430,
          z = -747 + random() * 1582,
          y = relief(x, z)
        if (
          y <= 0.56 ||
          random() * 2.01 >
            1.33 + 0.348 * Math.sin(x * 0.026 + z * 0.065) + 0.187 * Math.sin(z * 0.131)
        )
          continue
        const h = 8.9 + random() * 6.23
        if (F.at(x, z) !== 0 && (F.at(x, z) !== 32 || !F.allows(x, z, 1.56))) continue
        G.add(x, z, h, [6, 3, 5, 1, 6, 0, 8][i % 7], y - 0.453, true)
      }
    }
    // Thick evergreens along the wooded foothill, respecting the trails.
    for (let i = 0; i < 4100; i++) {
      const x = -575 + rnd() * 675,
        z = -559 + 892 * rnd()
      if (x > -251 - 0.498 * z || F.at(x, z) !== 32 || !F.allows(x, z, 1)) continue
      G.add(x, z, 9 + rnd() * 12, [0, 3, 6, 5, 1, 0][i % 6])
    }
  }
  Campus.compose({
    skip: [
      253573020, 28907119, 196957135, 28728154, 529027093, 255607738, 28728155, 1393249571,
      555050871,
    ],
    skipGround: [340279991],
    fence: [0xa16955, 0xd3c5b2, 0x425155],
    sightlines: [
      [4.274, 588.345, 20.95, 31.72, -2.73166],
      [15.19, 550.72, 12.11, 46.12, 0.395],
      [251.52, -207.21, 15.1, 23.473, -1.2414],
      [-126.35, 409.44, 21.719, 18, -1.223],
      [262, -585.85, 21, 32, 0.46],
      [519, -119, 21, 36, 1.91],
      [459.91, 34.18, 14.7, 34, 1.974],
      [-137.39, 560.34, 26, 34, 0.334],
      [-257.5, 305.75, 16, 32, -1.215],
      [189, -16.43, 12, 26, -1.205],
      [181, -83, 22, 42, 0.303],
      [37.82, -173.14, 13, 35, 0.32079],
      [45.965, -170.21, 54, 31, -1.25],
      [382, -257.9, 13, 23, 0.336],
      [303, -222.5, 12, 22, 0.292],
      [321.12, -304.47, 12, 19, 0.321],
    ],
    clear: [
      [431.293, 86.05, 29.93, 110.36, 0.401],
      [119, 232, 526, 66, 0.359],
      [255, 81, 131, 197, 0.365],
      [163, -59, 68, 51, 0.356],
      [181, -112, 106, 72, 0.303],
      [47.14, -170.05, 47.2, 32, -1.25],
      [155, -27, 67, 52, 0.365],
      [491, -196, 73, 102, 0.346],
      [530.25, -264.74, 74, 34, 0.349],
      [-236.7, 373.4, 42, 99, 0.369],
      [-116.97, 41.54, 27, 31, -1.2528],
      [148, 57, 61, 99, 0.365],
      [383, 333, 86, 45, 0.36],
    ],
    build(ctx) {
      gate(ctx)
      library(ctx)
      axis(ctx)
      activities(ctx)
      westward(ctx)
      outdoorPools(ctx)
      Campus.southCourt.oval(ctx)
      Campus.yuquanFoothill.walk(ctx)
      Campus.dining.build(ctx)
    },
    outerGroves: Campus.yuquanFoothill.grove,
    roadSurface: Campus.yuquanFoothill.ribbon,
    doorway: (ctx, r) => Campus.roofHistory.portico(ctx, r) || Campus.southCourt.door(ctx, r),
    drawBlock: oldSchool,
    residenceTop,
    plant,
  })
})()
