/* 沙河主楼北侧。按两座凹形楼各自的轮廓排窗，门轴沿用步行地图。 */
;(() => {
  const { bay, PI, edges, ring } = Campus
  const west = 543809187,
    east = 301769848,
    chalk = 0xf4e7ce,
    granite = 0xada797,
    iron = 0x405354
  const courts = new Set([west, east])
  function block(ctx, id, rings) {
    if (!courts.has(id)) return false
    const { B } = ctx,
      face = rings[0],
      step = 3.53,
      floor = 4.21,
      top = 4 * floor,
      buff = id === west ? 0xe7c8b0 : 0xeacdb5
    B.band(rings, 0, top, buff, 100, step, 4)
    B.poly(rings, top, 0x787470, 25)
    B.line(face, 0.36, 0.29, granite, 14, true, 0.72)
    B.line(face, top + 0.23, 0.24, chalk, 1, true, 0.73)
    B.line(face, top - 0.072, 0.73, chalk, 1, true, 0.214)
    B.layer('solid', 590)
    B.line(face, top - 0.332, 0.58, 0x997d69, 1, true, 0.081)
    B.line(face, 8.447, 0.43, chalk, 1, true, 0.155)
    // The mapped outer ring runs to the right along the principal front.
    // Align projecting sills, cruciforms and joints with its shader windows.
    edges(face, (x, z, dx, dz, len) => {
      if (len < 6.3) return
      const b = bay(ctx, x, z, Math.atan2(dz, dx)),
        count = Math.round(len / step),
        pitch = len / count
      for (const u of [0.136, len - 0.136]) {
        b.box(u, top * 0.5, 0.036, 0.255, top, 0.202, chalk)
        if (len > 18)
          b.col(
            u + (u > 1.2 ? -0.316 : 0.316),
            0.152,
            0.352,
            top - 0.217,
            0.053,
            0x847973,
            26,
            0.053,
            6,
          )
      }
      if (len > 17)
        for (let j = 0; j < Math.floor(count / 3); j++) {
          const u = (1.5 + j * 3) * pitch
          b.box(u, top + 0.181, -1.062, 0.723, 0.431, 0.604, granite, 14)
          b.box(u, top + 0.518, -1.062, 0.872, 0.081, 0.759, chalk, 14)
          b.col(u, -1.062, top + 0.298, top + 0.502, 0.194, iron)
        }
      if (dx < 0.75 && Math.abs(dz) < 0.78) return
      B.layer('solid', 238)
      for (let j = 0; j < count; j++) {
        const u = (j + 0.5) * pitch
        for (let k = 0; k < 4; k++) {
          const y = k * floor,
            w = pitch * 0.671
          b.box(u, y + 0.714, 0.077, w + 0.18, 0.115, 0.279, chalk)
          b.box(u, y + 3.51, 0.058, w + 0.156, 0.094, 0.164, chalk)
          b.box(u, y + 2.102, 0.048, 0.058, 2.694, 0.081, 0xd0caba, 26)
          b.box(u, y + 2.774, 0.051, w, 0.064, 0.102, 0xd0caba, 26)
        }
      }
      B.layer('solid', 590)
    })
    B.layer()
    return true
  }
  function globe(ctx, b, u, v) {
    const { B } = ctx
    b.fill(u, v, 0.438, 0.438)
    b.col(u, v, 0.051, 0.78, 0.205, iron, 26, 0.157)
    b.col(u, v, 0.74, 3.587, 0.092, iron, 26, 0.068)
    for (let i = 0; i < 5; i++) {
      const a = i * PI * 0.5,
        x = u + (i === 4 ? 0 : 0.482 * Math.cos(a)),
        z = v + (i === 4 ? 0 : 0.482 * Math.sin(a))
      const y = i === 4 ? 4.273 : 3.85
      if (i < 4) b.rod([u, 3.263, v], [x, y - 0.248, z], 0.043, iron)
      b.col(x, z, y - 0.371, y - 0.151, 0.064, iron, 26, 0.112)
      B.ball(...b.xyz(x, y, z), 0.208, 0.226, 0.208, 0xfff6d8, 98, 8, 5)
    }
  }
  function doorway(ctx, r) {
    if (!courts.has(r[6])) return false
    const { B } = ctx,
      b = bay(ctx, ...r.slice(2, 5)),
      s = r[6] === west ? 1 : -1
    const wood = 0x73543f,
      green = 0x264f4c
    b.fill(0, 7, 7.2, 14, 'paved', 0)
    b.plane(0, 0.115, 7, 7.2, 14, 0xc6bdb0, 16)
    b.box(0, 2.01, 0.141, 9.72, 4.08, 0.407, 0xe3c2a4)
    b.doors(0, 0.46, '', 6.67, granite, 3.63, {
      depth: 2.285,
      steps: 4,
      width: 8.62,
      frame: wood,
      glass: 0x52676a,
      door: 0x273e43,
    })
    for (const t of [-1, 1]) {
      b.box(t * 3.671, 2, 0.86, 0.554, 4.08, 1.067, chalk)
      b.box(t * 3.671, 0.621, 0.88, 0.651, 1.257, 1.153, granite, 14)
      b.box(t * 3.671, 3.867, 1.043, 0.71, 0.338, 1.503, granite, 14)
      b.box(t * 2.193, 3.779, 1.84, 0.9, 0.065, 0.272, 0xffedbd, 98)
      b.hedge(t * 9.98, 2.18, 8.22, 1.426, 0.675)
      b.seat(t * 7.16, 3.626)
    }
    b.box(0, 4.094, 1.809, 8.737, 0.455, 3.22, granite, 14)
    b.box(0, 4.317, 1.788, 8.996, 0.119, 3.477, chalk)
    b.box(0, 4.066, 3.462, 3.472, 0.771, 0.162, green, 26)
    b.sign(r[1], 0, 4.075, 3.565, 1.944, 0.579, '#fff2c7')
    // Cast stone date panel, two stepped borders rather than a floating sign.
    const u = 3.548 * s
    for (const [i, w, h, color] of [
      [0, 2.21, 1.072, granite],
      [1, 2.073, 0.941, chalk],
      [2, 1.946, 0.815, 0xd3bf9e],
    ]) {
      b.box(u, 8.447, 0.157 + i * 0.092, w, h, 0.176, color, 14)
    }
    b.sign('一九六五年', u, 8.448, 0.449, 1.71, 0.365, '#704e3d')
    b.sign(
      s === 1 ? '三系楼' : '五系楼',
      s * 3.676,
      2.364,
      1.411,
      0.389,
      0.181,
      '#352719',
      '#d9bb7f',
    )
    B.layer('solid', 300)
    globe(ctx, b, -5.178, 4.841)
    globe(ctx, b, 5.178, 4.841)
    B.layer()
    return true
  }

  function backDoors(ctx, b) {
    const a = PI - 0.334
    const rear = bay(ctx, ...b.point(1.18, -31), a)
    rear.doors(0, 0.23, '', 7.533, chalk, 4.519, {
      depth: 2.066,
      width: 8.42,
      steps: 4,
      frame: iron,
      glass: 0x59756e,
    })
    for (const side of [-1, 1]) {
      rear.box(4.12 * side, 2.39, 0.513, 0.674, 4.78, 1.241, chalk)
      rear.box(4.12 * side, 0.472, 0.532, 0.776, 0.943, 1.323, granite, 14)
      rear.col(3.492 * side, 2.29, 0.11, 4.288, 0.227, chalk, 14, 0.196, 14)
      rear.fill(3.492 * side, 2.29, 0.449, 0.449)
      rear.box(3.492 * side, 0.497, 2.29, 0.617, 0.993, 0.64, granite, 14)
      rear.box(3.492 * side, 4.193, 2.29, 0.637, 0.184, 0.638, granite, 14)
      rear.hedge(7.21 * side, 2.266, 4.321, 1.854, 0.621)
      rear.box(2.124 * side, 4.236, 1.76, 1.067, 0.09, 0.363, 0xffefce, 98)
    }
    rear.box(0, 4.505, 1.739, 9.576, 0.483, 3.63, chalk)
    rear.box(0, 4.796, 1.751, 9.913, 0.184, 3.83, granite, 14)
    rear.box(0, 4.534, 3.596, 3.765, 0.653, 0.18, iron)
    rear.sign('主楼　北门', 0, 4.538, 3.711, 2.389, 0.447, '#fff1c5')
    rear.box(0, 9.476, 0.234, 22.126, 0.172, 0.57, chalk)
    rear.box(0, 9.218, 0.192, 22.006, 0.133, 0.503, granite, 14)
    const { site } = ctx
    const door = site.rooms.find((r) => r[1] === '沙河主楼').slice()
    door[0] = site.chapters.length + site.places.findIndex((p) => p[0] === '主楼北门')
    door.splice(2, 3, ...rear.point(0, 0.23), a)
    site.entryOptions = site.rooms.concat([door])
  }
  function garden(ctx, b) {
    backDoors(ctx, b)
    // Keep the centre of OSM plaza 558240052 on the approach to the main
    // stairwell. Draw the inlays flush so the whole circle can be crossed.
    const { B, F } = ctx,
      u = 1.18,
      v = -76,
      at = b.point(u, v)
    const circle = (r) => ring(...at, r, r, 56)
    F.fill([circle(8.711)], 'paved', 0)
    b.plane(u, 0.119, -72.5, 6.52, 78.6, 0xd8cab2, 16)
    for (const s of [-1, 1]) b.plane(u + s * 3.102, 0.127, -72.5, 0.148, 78.61, 0x9f9286, 14)
    B.poly([circle(8.711)], 0.134, 0xdccdb8, 16)
    for (const r of [8.553, 5.72, 3.012]) {
      B.poly([circle(r), circle(r - 0.137)], 0.148, 0x9c8970, 14)
    }
    for (let j = 0; j < 24; j++) {
      const a = (j * PI) / 12
      b.plane(
        u + 7.102 * Math.cos(a),
        0.153,
        v + 7.102 * Math.sin(a),
        2.755,
        0.046,
        0xae9b82,
        14,
        a,
      )
    }
    const side = bay(ctx, ...b.point(u, v), -0.334)
    for (const s of [-1, 1]) {
      for (const end of [-1, 1]) {
        const bench = bay(
          ctx,
          ...side.point(s * 8.266, end * 7.33),
          -0.334 + Math.atan2(s * 8.266, -end * 7.33),
        )
        bench.plane(0, 0.118, 0, 4.778, 1.549, 0xbab3a3, 14)
        bench.seat(0, -0.125)
        globe(ctx, bench, 1.92, -0.012)
      }
      for (let j = 0; j < 4; j++) {
        const x = s * 55.964,
          z = -98.92 + 20.02 * j
        b.seat(x, z, s * PI * 0.5)
        b.lamp(x, z - 3.18, 4.26)
      }
    }
    bay(ctx, ...b.point(-55.61, -46.82), -1.913).way(0, 0, '银杏林', '主楼北侧')
  }
  function trees(ctx, b) {
    for (const s of [-1, 1]) {
      for (const [u, h] of [
        [53.9, 11],
        [66, 13],
        [76, 14.2],
        [85, 12.4],
      ]) {
        b.trees(s * u, -30, s * u, -105.5, 8.42, h, 2, 4.2)
      }
      b.trees(s * 12.874, -106.4, s * 53.72, -106.4, 8.55, 10.1, 2)
      b.trees(s * 14.95, -28.42, s * 50.53, -28.42, 8.82, 9.41, 2)
      for (const [u, v, h] of [
        [11.08, -83.85, 12.45],
        [10.91, -68.63, 10.2],
      ]) {
        const [x, z] = b.point(1.18 + s * u, v)
        ctx.G.add(x, z, h + (s > 0 ? 1.6 : 0), s > 0 ? 2 : 0, 0, true)
      }
    }
  }
  // Between the two actual perimeter ends on the ring road. The folded gate
  // and the guardhouse stand outside the through lane, on the stadium side.
  function gate(ctx) {
    const b = bay(ctx, -268.54, 132.33, PI * 0.5 - 0.338),
      { B } = ctx
    const stone = 0xc8baaa,
      fascia = 0x6e5342,
      glass = 0x466064
    B.layer('solid', 550)
    for (const s of [-1, 1]) {
      const u = s * 5.832
      b.box(u, 1.59, 0.17, 1.06, 3.18, 1.331, stone, 14)
      b.box(u, 0.264, 0.17, 1.247, 0.528, 1.541, granite, 14)
      b.box(u, 3.151, 0.17, 1.313, 0.172, 1.59, fascia)
      b.box(u, 3.302, 0.17, 1.386, 0.132, 1.685, chalk)
      b.box(u, 2.874, 0.858, 0.665, 0.139, 0.071, 0xffefd0, 98)
      b.fill(u, 0.17, 1.116, 1.35)
      b.sign(s === -1 ? '电子科技大学' : '沙河校区', u, 2.128, 0.867, 0.941, 0.221, '#443734')
      b.box(u, 1.744, 0.855, 0.732, 0.463, 0.042, iron)
      b.sign('西 门', u, 1.741, 0.899, 0.568, 0.274, '#f4e8c9')
      b.sign('西 门', u, 1.947, -0.513, 0.747, 0.347, '#412b23', '', PI)
      for (let j = 0; j < 5; j++) {
        const at = s * (4.224 + 0.246 * j)
        b.box(at, 0.741, 0.118, 0.065, 1.311, 0.371, iron, 26)
        b.box(at, 1.397, 0.118, 0.089, 0.062, 0.394, stone, 26)
        if (j)
          for (const t of [-1, 1])
            b.rod([at, 0.177, 0.329], [at - t * 0.175, 1.166, 0.329], 0.022, granite)
      }
      b.fill(s * 4.74, 0.141, 1.097, 0.438)
      b.box(s * 4.215, 1.131, 0.342, 0.12, 0.16, 0.08, 0xb33923)
    }
    const watch = bay(ctx, ...b.point(-1.249, -3.424), PI * 0.5 - 0.338)
    watch.block(-8.667, -2.126, 6.278, 7.45, 0, 3.65, stone, 104, 1, 1.838)
    watch.box(-8.667, 3.741, -1.978, 6.975, 0.359, 8.381, granite, 14)
    watch.box(-8.667, 3.586, -1.978, 7.056, 0.129, 8.569, chalk)
    watch.box(-8.667, 1.951, 1.612, 5.544, 2.232, 0.142, glass, 31)
    watch.panes(-8.667, 1.717, 0.963, 5.469, 1.976, 5, 2, glass, iron)
    watch.box(-8.667, 0.918, 1.742, 5.741, 0.166, 0.614, chalk)
    watch.box(-8.667, 3.223, 1.678, 6.148, 0.42, 0.387, iron)
    watch.sign('电子科技大学　沙河校区', -8.667, 3.227, 1.898, 3.79, 0.306, '#fdf4d8')
    watch.box(-8.667, 0.448, 1.74, 6.208, 0.8, 0.263, stone, 14)
    watch.hedge(-8.767, 2.906, 4.859, 1.145, 0.519)
    b.hedge(7.498, -1.129, 2.1, 3.723, 0.615)
    for (const s of [-1, 1]) globe(ctx, b, 5.702 * s, -10.375)
    B.layer()
  }
  Campus.shaheTwins = { block, courts, doorway, garden, trees, gate }
})()
