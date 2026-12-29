/* 曹光彪高科技大楼。三幢楼保留原轮廓，在主楼凹角补出挑门厅。
 * 从门厅看向草坪为 +v。两边楼梯可以绕开中央铭牌登上平台。 */
;(() => {
  const { bay, ring, edges, PI } = Campus
  const main = 30411677
  const east = 196957747
  const west = 196954487
  const ivory = 0xe2e3da,
    trim = 0xc3c5bd,
    steel = 0x626965
  const angle = Math.atan2(-4.88, -11.23)

  // The glass runs continuously up two straight legs and round the head
  // of the arch. The wall inside the U remains stone.
  function windowArch(B, b) {
    const sill = 4.91,
      head = 13.86,
      inner = 1.32,
      outer = 2.87
    const pane = (x, y) => b.xyz(x, y, 0.534)
    for (const s of [-1, 1]) {
      for (let k = 0; k < 10; k++) {
        const y = sill + ((head - sill) * k) / 10
        const top = sill + ((head - sill) * (k + 1)) / 10
        B.quad(
          pane(s * inner, y + 0.013),
          pane(s * outer, y + 0.013),
          pane(s * outer, top - 0.013),
          pane(s * inner, top - 0.013),
          k % 4 === 1 ? 0x55685d : 0xb5d0bf,
          131,
        )
      }
      for (const r of [inner, outer])
        b.box(s * r, (sill + head) * 0.5, 0.554, 0.056, head - sill, 0.05, steel, 26)
    }
    const p = (r, a) => pane(r * Math.cos(a), head + r * Math.sin(a))
    for (let k = 0; k < 16; k++) {
      const a = (k * PI) / 16,
        z = ((k + 1) * PI) / 16
      B.quad(
        p(inner, a + 0.005),
        p(outer, a + 0.005),
        p(outer, z - 0.005),
        p(inner, z - 0.005),
        0x304654,
        131,
      )
    }
  }
  // The upper lantern is open on its underside. Use a tapered
  // brow rather than covering the whole entry with a ceiling slab.
  function portico(B, b) {
    const cap = [
      [-8.3, -0.31],
      [-5.52, 5.39],
      [5.52, 5.39],
      [8.3, -0.31],
    ]
    for (let k = 0; k < 3; k++) {
      const [l, z] = cap[k],
        [r, d] = cap[k + 1]
      const wall = bay(
        { B },
        ...b.point((l + r) / 2, (z + d) / 2),
        angle + Math.atan2(d - z, r - l),
      )
      const len = Math.hypot(d - z, r - l)
      wall.box(0, 19.956, 0, len + 0.087, 3.872, 0.469, 0xcfcac1, 99)
      wall.box(0, 18.02, 0, len + 0.175, 0.197, 0.682, steel, 26)
      wall.box(0, 21.844, 0, len + 0.141, 0.162, 0.661, 0x93958a, 26)
      for (let j = 1; j < 8; j++)
        wall.box(0, 18.01 + 0.477 * j, 0.233, len, 0.025, 0.033, 0x8c8b82, 26)
      for (let j = -4; j <= 4; j++)
        wall.box(j * len * 0.108, 19.904, 0.238, 0.037, 3.81, 0.028, 0x969992, 26)
    }
    for (const s of [-1, 1]) {
      b.box(s * 5.61, 10.33, 4.79, 1.05, 16.85, 1.12, 0xd9d3c7, 99)
      b.fill(s * 5.61, 4.79, 1.124, 1.138)
      b.box(s * 5.61, 2.75, 4.79, 1.19, 1.652, 1.27, 0x805f51, 14)
      for (let i = 0; i < 9; i++)
        b.box(s * 5.61, 3.563 + i * 1.784, 4.79, 1.087, 0.049, 1.159, 0x918777, 26)
      b.rod([s * 5.41, 21.79, 5.27], [0, 23.08, 5.27], 0.163, 0x8b8980, 26, 6)
    }
    for (let i = -3; i <= 3; i++) b.box(1.55 * i, 18.36, 2.632, 0.191, 0.512, 5.322, trim)
    for (let j = 0; j < 4; j++) b.box(0, 18.23, 0.49 + j * 1.51, 11.33, 0.24, 0.213, ivory)
    // The top ribs recede from the triangular street gable to the roof.
    for (let j = 0; j < 4; j++) {
      const v = 4.81 - j * 2.724
      for (const s of [-1, 1]) b.rod([s * 5.447, 21.809, v], [0, 23.051, v], 0.113, 0x938d81)
    }
    for (let i = -3; i <= 3; i++)
      b.box(i * 1.794, 23.052 - 0.409 * Math.abs(i), 0.475, 0.15, 0.135, 9.562, 0xc9c8c2, 26)
    b.box(0, 20, 5.188, 0.225, 6.082, 0.253, steel, 26)
    for (let j = 0; j < 5; j++) b.box(0, 21.831, 1.12 * j, 10.87, 0.179, 0.109, steel, 26)
    for (let s of [-1, 1]) b.box(s * 4.704, 17.987, 3.254, 0.854, 0.096, 0.524, 0xffdfa2, 98)
  }
  function entrance(ctx) {
    const { B, F } = ctx
    const b = bay(ctx, -1.425, 601.46, angle)
    B.layer('solid', 728)
    // Keep the stair surface continuous underfoot, even around the plaque.
    // At its upper end both flights meet on a free landing under the portico.
    b.plaza(0, 7.69, 20.45, 15.1, 0xbab1a1, 2.56)
    const top = b.forecourt(0, 0.32, 17.95, {
      depth: 6.44,
      steps: 13,
      stone: 0xb7a994,
      edge: 0x847763,
    })
    b.box(0, 10.21, 0.08, 12.22, 20.51, 0.563, 0x875f4e, 99)
    b.box(0, 11.71, 0.363, 9.31, 14.13, 0.21, 0xa07b63, 99)
    b.fill(0, 0.411, 12.03, 0.23)
    windowArch(B, b)
    for (const s of [-1, 1]) {
      b.panes(5.441 * s, 0.372, 4.6, 1.197, 13.828, 1, 6, 0x354651, 0x484b4c)
      b.panes(s * 4.23, 0.46, top, 2.067, 2.482, 2, 1, 0x2a3f46, 0xbeb297)
      b.box(s * 4.24, top + 1.04, 0.73, 0.511, 0.059, 0.079, 0xb9b199, 26)
      b.box(s * 4.24, top + 1.04, 0.755, 0.076, 0.621, 0.067, 0xcbc6b6, 26)
    }
    portico(B, b)
    const basalt = 0x775e50
    b.box(0, 1.063, 8.595, 6.8, 2.07, 4.37, basalt, 14)
    b.box(0, 1.992, 8.365, 7.239, 0.32, 4.902, 0x543c34, 14)
    b.fill(0, 8.475, 7.26, 4.869)
    for (let i = 0; i < 4; i++) {
      const y = 2.06 - 0.46 * i
      const w = 7.202 + 0.574 * i
      const v = 10.83 + 0.421 * i
      b.box(0, y - 0.235, v, w, 0.471, 0.498, 0x826f64, 14)
      const n = 9 + i
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5)
        const c = [0xb2a495, 0xa69a8e, 0xbeb4a0, 0xb7a996, 0xafa492][(i * 7 + j * 3) % 5]
        b.box(x, y - 0.236, v + 0.245, w / n - 0.011, 0.438, 0.098, c, 14)
      }
      b.box(0, y - 0.023, v + 0.062, w + 0.089, 0.082, 0.53, 0xc5b8a5, 14)
    }
    b.fill(0, 11.484, 8.689, 1.879)
    b.box(0, 2.796, 9.56, 6.144, 1.571, 0.73, 0x6e3127, 99)
    b.box(0, 2.79, 9.96, 5.974, 1.414, 0.087, 0x632c23, 26)
    b.sign('曹光彪高科技大楼', 0, 2.819, 10.044, 5.32, 0.683, '#f7d08a')
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const v = 5.747 + 1.221 * i,
          h = top + 0.43 - Math.max(0, i - 1) * 0.385
        const u = s * 8.528
        b.box(u, h * 0.5, v, 0.847, h, 1.258, 0x9d8c7d, 14)
        b.box(u, h - 0.038, v, 0.901, 0.134, 1.261, 0x695346, 14)
        if (i % 2 === 0 || i === 5) {
          b.col(u, v, h, h + 0.295, 0.107, 0x53473e, 26)
          B.ball(...b.xyz(u, h + 0.452, v), 0.217, 0.217, 0.217, 0xffecd0, 98, 10, 7)
        }
      }
      b.fill(s * 8.528, 8.78, 0.928, 7.41)
    }
    B.layer()
    Campus.signposts(
      ctx,
      [
        [
          ...b.point(11.15, 9.6),
          angle + 0.525,
          [
            [72, '东楼 · 502 报告厅', -PI / 2],
            [73, '西楼 · 204 教室', PI / 2],
          ],
        ],
      ],
      1.106,
    )
    F.markViewpoint(9.973, 575.23)
  }

  function wings(ctx, id, a, m) {
    if (id !== main && id !== east && id !== west) return false
    const { B } = ctx,
      h = m.height
    B.layer('solid', 1450)
    B.band(a, -0.12, h, ivory, 102, 3.27, 5)
    B.poly(a, h, 0x615e5c, 25)
    B.line(a[0], h + 0.098, 0.451, trim, 1, true, 0.529)
    B.line(a[0], 0.374, 0.366, 0x9e978b, 14, true, 0.818)
    edges(a[0], (x, z, u, v, len, j) => {
      if (len < 7.4 || (id === main && j === 17)) return
      const face = bay(ctx, x, z, Math.atan2(v, u))
      const count = Math.max(1, Math.round(len / 6.53))
      const dx = len / count
      const inside = id === main && (j === 15 || j === 19)
      B.layer('solid', 677)
      face.box(len / 2, h - 0.51, 0.097, len, 0.246, 0.409, 0xa4a6a1)
      for (let i = 0; i <= count; i++) {
        const at = i * dx
        face.box(at, h / 2, 0.098, 0.399, h, 0.352, ivory)
        if (i === count) continue
        for (let k = 1; k < 5; k++) {
          const y = (k * h) / 5
          const mid = at + dx / 2
          face.box(mid, y + 0.34, 0.113, dx * 0.701, 0.967, 0.353, 0xc7cac4)
          if (!inside && (i + j + k) % 5 !== 1) continue
          const outer = at + dx * 0.138
          if (inside) {
            face.box(mid, y + 0.807, 0.278, dx * 0.744, 0.098, 0.247, trim)
            face.box(outer, y + 0.05, 0.128, dx * 0.238, 0.458, 0.071, steel, 26)
          }
          if ((i * 3 + k + j) % 4 === 0) continue
          B.layer('solid', 208)
          face.box(outer, y + 1.385, 0.175, 0.96, 0.647, 0.524, 0xd5d3c4, 26)
          const p = (u, v) => face.xyz(outer + u, y + 1.385 + v, 0.453)
          B.quad(
            p(-0.468, -0.309),
            p(0.468, -0.309),
            p(0.468, 0.309),
            p(-0.468, 0.309),
            0xd6d0c0,
            119,
          )
          face.box(outer, y + 1.014, 0.227, 1.017, 0.087, 0.61, steel, 26)
          B.layer('solid', 677)
        }
      }
    })
    if (id === main) {
      for (const [x, z, u, length] of [
        [-25.238, 588.448, 1.1519, 29.31],
        [23.716, 609.232, -0.409, 33.21],
        [49.535, 605.106, 0.335, 18.32],
        [-41.223, 569.791, 0.4, 15.926],
      ]) {
        const top = bay(ctx, x, z, u)
        top.box(0, h + 0.16, 0, length, 0.32, 0.426, 0x877e71, 26)
        for (const s of [-1, 1]) {
          top.box(0, h + 0.129, s * 5.55, length, 0.234, 0.269, 0x918879, 26)
          for (let i = -2; i <= 2; i++)
            top.box(length * i * 0.194, h + 0.067, s * 2.774, 0.09, 0.109, 5.549, 0x7b7670, 26)
        }
      }
      entrance(ctx)
    }
    B.layer()
    return true
  }
  function door(ctx, r) {
    if (r[6] !== east && r[6] !== west) return false
    const b = bay(ctx, r[2], r[3], r[4])
    ctx.B.layer('solid', 455)
    b.doors(0, 0.642, r[1], 7.21, ivory, 3.513, {
      width: 9.542,
      depth: 1.994,
      steps: 4,
      stone: 0xbdb9ab,
    })
    ctx.B.layer()
    return true
  }
  function oval(ctx) {
    // The existing footpaths converge here. Join their inner edges to
    // make the pale round paving visible between the four lawns.
    const { B, F } = ctx
    const disk = ring(19.96, 535.32, 4.914, 5.098, 40, 0.386)
    B.layer('solid', 698)
    B.poly([disk], 0.128, 0xcbbb9f, 16)
    B.line(disk, 0.145, 0.193, 0x97826c, 14, true)
    B.line(ring(19.96, 535.32, 4.486, 4.694, 40, 0.386), 0.145, 0.109, 0xdcd0b6, 14, true)
    B.poly([ring(19.96, 535.32, 1.163, 1.163, 22)], 0.149, 0x8b7054, 14)
    B.line(ring(19.96, 535.32, 1.266, 1.266, 22), 0.154, 0.119, 0xaf9b76, 14, true)
    F.fill([disk], 'paved')
    // A fan of pavers at the entrance end of the path.
    const apron = ring(8.317, 564.84, 4.65, 3.92, 34, 0.398)
    B.poly([apron], 0.143, 0xcbb49c, 16)
    B.line(apron, 0.154, 0.219, 0x99836a, 14, true)
    F.fill([apron], 'paved')
    const walk = bay(ctx, 14.29, 550.22, 0.406)
    for (const s of [-1, 1]) {
      walk.plane(1.38 * s, 0.138, 0, 0.134, 22.89, 0xb29e80, 14)
      for (const v of [-9.49, 9.49]) walk.lamp(s * 3.167, v, 3.472)
    }
    B.layer()
  }
  Campus.southCourt = { wings, door, oval }
})()
