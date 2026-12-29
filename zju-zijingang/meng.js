/* 紫金港图书信息 C 楼与圆厅。主楼、两条高架连廊和两个露天内院
 * 各有独立的落地轮廓。南廊与内院门洞下可步行。见 SOURCES.md。 */
;(() => {
  const { bay, ring, PI, TAU } = Campus
  const id = 255623995
  const limestone = 0xd3c7b9,
    pale = 0xe3dcd0,
    joint = 0xafa598,
    bronze = 0x635f55,
    zinc = 0x777976,
    steel = 0x718080,
    shadow = 0x3d494a

  function drum(ctx) {
    const { B, F } = ctx
    const b = bay(ctx, 1006.77, -131.24),
      radius = 28.23,
      n = 56
    const ground = ring(1006.77, -131.24, radius, 28.347, n)
    F.fill([ground], 'building', 0.363)
    B.layer('solid', 1420)
    B.band([ground], -0.16, 4.96, 0x47636b, 120, 2.95, 1)
    B.band([ground], 4.95, 13.742, limestone, 99)
    B.poly([ground], 13.714, 0xdbd9c9, 25)
    B.line(ground, 4.934, 0.714, 0x766a60, 26, true, 0.382)
    B.line(ground, 13.712, 0.914, pale, 14, true, 0.41)
    for (let i = 0; i < n; i++) {
      const t = (i * TAU) / n,
        co = Math.cos(t),
        si = Math.sin(t)
      if (si > 0 && co > -0.2 && si > 0.288) continue
      const r = radius + 0.08
      b.box(r * co, 2.43, r * si, 0.237, 4.92, 0.277, bronze, 26, t)
      if (i % 2 === 0) {
        b.box(r * co, 9.3, r * si, 0.264, 8.37, 0.184, pale, 14, t)
        b.box(r * co, 14.45, r * si, 0.19, 1.338, 0.174, steel, 26, t)
      }
    }
    for (let i = 0; i < 3; i++) {
      const r = radius - 1.41 * i
      B.line(ring(1006.77, -131.24, r, r, n), 15.15, 0.183, 0xd1d2c5, 26, true, 0.204)
    }
    B.layer('solid', 633)
    for (let k = 0; k < n; k++) {
      const a = (k * TAU) / n
      b.box(
        (radius - 1.45) * Math.cos(a),
        15.17,
        (radius - 1.45) * Math.sin(a),
        3.106,
        0.153,
        0.116,
        0x9d9f97,
        26,
        a,
      )
    }
    for (let y of [5.81, 10.9, 13.18]) B.line(ground, y, 0.439, 0x938979, 14, true, 0.124)
    B.layer()
  }
  // Closed upper walk on narrow supports. A passage below it is never
  // represented by a solid rectangle in the navigation mask.
  function bridge(ctx, x, z, w, d, base, top, glazed) {
    const { B } = ctx,
      b = bay(ctx, x, z)
    const shape = [b.rect(0, 0, w, d)]
    B.layer('solid', 1120)
    B.poly(shape, base, joint, 14)
    B.band(shape, base, top, 0x476169, 120, 1.802, Math.round((top - base) / 4.65))
    B.line(shape[0], base + 0.028, 0.549, pale, 1, true, 0.508)
    B.line(shape[0], top - 0.055, 0.613, limestone, 14, true, 0.428)
    B.poly(shape, top, glazed ? 0x6c8485 : 0xb6b4aa, glazed ? 31 : 25)
    const nx = Math.max(2, Math.round(w / 2.84)),
      nz = Math.max(2, Math.round(d / 2.89))
    if (glazed) {
      for (let j = 0; j <= nx; j++)
        b.box(w * (j / nx - 0.5), top + 0.126, 0, 0.166, 0.177, d + 0.27, 0xc0bfb5, 26)
      for (let k = 0; k <= nz; k++)
        b.box(0, top + 0.09, d * (k / nz - 0.5), w + 0.3, 0.125, 0.147, pale, 26)
    }
    for (const s of [-1, 1]) {
      const p = s * (w / 2 - 1.13)
      for (const t of [-1, 1]) {
        const q = t * (d / 2 - 1.17)
        b.box(p, base / 2, q, 0.533, base, 0.641, limestone)
        b.box(p, 0.47, q, 0.682, 0.951, 0.735, joint, 14)
        b.fill(p, q, 0.717, 0.786)
        b.box(p * 0.79, base - 0.034, q * 0.617, 1.59, 0.081, 0.426, 0xffe1ab, 98)
      }
    }
    B.layer()
  }
  function square(ctx) {
    const { B } = ctx,
      b = bay(ctx, 0, 0)
    function wing(l, t, r, d, h, n, c = limestone) {
      const x = (l + r) / 2,
        z = (t + d) / 2,
        w = r - l,
        depth = d - t
      const a = [b.rect(x, z, w, depth)]
      B.layer('solid', 1325)
      B.band(a, -0.12, h, c, 104, 3.52, n)
      B.poly(a, h, 0x69685f, 25)
      B.line(a[0], h + 0.021, 0.45, pale, 14, true, 0.463)
      B.line(a[0], 0.477, 0.33, 0xa09988, 14, true, 0.933)
      b.fill(x, z, w, depth, 'building', 0.324)
      B.layer('solid', 619)
      for (let j = 1; j < n; j++) B.line(a[0], (h * j) / n, 0.516, pale, 14, true, 0.323)
      const horiz = w > depth,
        len = horiz ? w : depth
      const count = Math.max(2, Math.round(len / 7.6))
      for (const s of [-1, 1])
        for (let i = 0; i <= count; i++) {
          const u = len * (i / count - 0.5)
          b.box(
            x + (horiz ? u : (s * w) / 2),
            h / 2,
            z + (horiz ? (s * depth) / 2 : u),
            0.648,
            h,
            0.641,
            pale,
            14,
          )
        }
    }
    // Follow the stepped service roof. East and west are separated by
    // two gardens with a shorter, covered link across the middle.
    wing(1049.31, -152.73, 1120.81, -127.72, 19.82, 5)
    wing(1109.44, -127.82, 1120.78, -100.058, 19.51, 5)
    wing(1049.56, -100.076, 1120.88, -84.343, 14.27, 4, 0xcfbda7)
    wing(1049.44, -84.431, 1109.24, -76.632, 11.04, 3)
    wing(1001.001, -130.55, 1019.351, -77.45, 16.84, 4, 0xccc0ad)
    wing(994.561, -77.57, 1025.57, -62.37, 8.348, 2)
    wing(1025.47, -76.414, 1032.742, -68.85, 7.712, 2)
    bridge(ctx, 1036.96, -132.544, 27.02, 7.739, 5.623, 10.858, false)
    bridge(ctx, 1034.42, -84.319, 30.5, 15.528, 5.36, 12.82, true)
    bridge(ctx, 1061.54, -113.869, 9.466, 27.851, 5.347, 16.679, true)
    B.layer('solid', 918)
    // North edge of the building has a projecting open rectangular frame.
    for (let i = 0; i <= 9; i++) {
      const u = 1050.18 + i * 7.782
      b.box(u, 10.19, -153.638, 0.796, 20.436, 0.734, pale)
      b.fill(u, -153.625, 0.832, 0.806)
      b.box(u, 20.176, -149.358, 0.409, 0.328, 8.745, joint, 26)
    }
    b.box(1085.079, 20.123, -153.692, 70.97, 0.734, 0.746, limestone)
    b.box(1085.078, 20.212, -148.985, 70.202, 0.514, 0.521, pale)
    // Narrow skylight to the west and the banks of roof fans on the lower
    // terrace are particularly legible looking down from the ride.
    b.box(1005.607, 17.08, -99.176, 4.43, 0.578, 53.63, 0x657675, 31)
    for (const s of [-1, 1])
      b.box(1005.607 + s * 2.217, 17.38, -99.176, 0.117, 0.226, 54.073, pale, 26)
    for (let k = 0; k <= 12; k++)
      b.box(1005.607, 17.353, -125.77 + k * 4.43, 4.633, 0.179, 0.143, pale, 26)
    for (let i = 0; i < 5; i++) {
      const x = 1056.33 + i * 11.1
      b.box(x, 15.13, -95.309, 9.668, 1.638, 6.09, 0xb0b3ab, 26)
      for (let s of [-1, 1]) {
        b.col(x + s * 2.31, -95.309, 15.921, 16.169, 2.035, shadow, 26, 2.135, 14)
        b.col(x + s * 2.31, -95.309, 16.17, 16.204, 0.573, zinc, 26)
        B.line(ring(x + s * 2.31, -95.309, 2.14, 2.14, 16), 16.217, 0.173, pale, 26, true, 0.136)
        for (let j = 0; j < 4; j++)
          b.box(x + s * 2.31, 16.215, -95.309, 4.143, 0.077, 0.146, 0x989b91, 26, (PI * j) / 4)
      }
    }
    b.box(1080.05, 14.767, -88.486, 54.212, 0.951, 2.882, 0x939a95, 26)
    B.layer()
  }
  // East and west light wells share a cross-path under the high corridor.
  // The north service road already ends at the first short link.
  function gardens(ctx) {
    const { B, F } = ctx,
      b = bay(ctx, 0, 0)
    B.layer('solid', 576)
    const path = (x, z, w, d) => {
      b.plane(x, 0.126, z, w, d, 0xc8b8a4, 16)
      b.fill(x, z, w, d, 'paved', 0)
    }
    path(1040.08, -102.29, 5.089, 76.432)
    for (const s of [-1, 1])
      b.plane(1040.08 + s * 2.355, 0.139, -102.29, 0.211, 76.45, 0x8d7f71, 14)
    path(1069.4, -113.811, 75.24, 4.91)
    path(1106.01, -113.8, 3.212, 22.123)
    path(1077.366, -124.26, 60.86, 3.014)
    path(1078.4, -103.516, 58.894, 3.316)
    path(1048.51, -113.33, 3.274, 23.311)
    b.plane(1069.4, 0.143, -113.811, 75.24, 4.91, 0xcabb9f, 16)
    for (const s of [-1, 1])
      b.plane(1069.4, 0.147, -113.811 + s * 2.298, 75.24, 0.193, 0x7e7062, 14)
    for (let i = 0; i < 18; i++)
      b.plane(1033.66 + i * 4.163, 0.149, -113.81, 0.073, 4.93, 0x968b77, 14)
    for (const z of [-119.372, -108.464]) {
      for (const x of [1075.33, 1096.85]) {
        b.hedge(x, z, 8.15, 2.34, 0.63, 0x547637)
        b.seat(x, z + (z < -114 ? 1.995 : -1.995), z < -114 ? 0 : PI)
      }
    }
    for (const z of [-104.46, -121.398]) {
      b.lamp(1044.26, z, 3.51)
      b.lamp(1103.081, z, 3.54)
    }
    b.hedge(1029.54, -99.754, 8.16, 2.49, 0.78, 0x637441)
    b.seat(1034.184, -105.26, -PI / 2)
    b.hedge(1047.449, -95.314, 2.013, 4.16, 0.67)
    Campus.signposts(ctx, [
      [
        1035.54,
        -109.128,
        -2.492,
        [
          [116, '东院 · 玻璃连廊', -PI / 2],
          [114, '南廊出 · 智云实验室', 0.476],
        ],
      ],
      [
        1044.064,
        -61.172,
        PI,
        [
          [114, '蒙民伟楼 · 西门', PI / 2],
          [101, '东教文化长廊', 0.516],
        ],
      ],
    ])
    F.markViewpoint(1103.38, -113.81)
    F.markViewpoint(1040.08, -145.44)
    B.layer()
  }
  function plant(ctx) {
    for (const [x, z, h, k] of [
      [1031, -105.75, 8.026, 3],
      [1045.093, -109.726, 6.437, 0],
      [1044.995, -118.216, 7.626, 1],
      [1084.62, -119.74, 7.81, 3],
      [1087.71, -107.71, 6.767, 0],
      [1069.52, -120.62, 5.725, 1],
      [1102.522, -108.97, 6.912, 3],
      [1030.329, -96.63, 6.91, 6],
    ])
      ctx.G.add(x, z, h, k)
  }
  function passage(ctx, block) {
    if (block !== id) return false
    gardens(ctx)
    drum(ctx)
    square(ctx)
    return true
  }
  function doorway(ctx, r) {
    if (r[6] !== id) return false
    const { B } = ctx
    const b = bay(ctx, r[2], r[3], r[4])
    B.layer('solid', 664)
    b.doors(0, 0.594, '', 8.424, pale, 4.885, {
      steps: 5,
      width: 11.21,
      depth: 2.429,
      glass: 0x445c62,
      stone: 0xb3a697,
    })
    b.panes(0, 0.273, 5.487, 8.853, 8.109, 6, 6, 0x3c565e, steel)
    for (const s of [-1, 1]) {
      b.box(s * 4.867, 9.645, 0.119, 0.706, 12.506, 0.457, limestone, 14)
      b.box(s * 5.43, 2.514, 2.652, 0.46, 5.012, 0.54, zinc, 26)
      b.fill(s * 5.43, 2.652, 0.484, 0.592)
    }
    b.box(0, 4.803, 3.253, 11.842, 0.383, 4.617, bronze, 26)
    b.box(0, 5.433, 5.357, 11.797, 1.422, 0.363, 0x72513d, 26)
    b.sign('蒙 民 伟 楼', 0, 5.439, 5.573, 4.868, 1.037, '#fee6b6')
    b.sign('图书信息 C 楼', 3.76, 5.351, 5.571, 2.123, 0.399, '#f3e7d7', '', 0, 'sans-serif')
    for (let i = -4; i <= 4; i++) b.box(i * 1.227, 4.581, 3.302, 0.087, 0.12, 4.372, joint, 26)
    B.layer()
    return true
  }
  Campus.mengHall = { passage, doorway, plant }
})()
