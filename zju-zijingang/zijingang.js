/* 杭州 · 紫金港。地标的局部坐标按测绘轮廓设置。 */
;(() => {
  const { bay, PI, TAU, ring, vec, facade, tint, stadium, hardcourt, edges, rng } = Campus
  const brick = 0x9e503c,
    white = 0xe9e6d6,
    limestone = 0xd8d0bb,
    wood = 0x603329,
    roof = 0x49474a,
    glass = 0x476876
  function portal(ctx) {
    const { B } = ctx,
      b = bay(ctx, 190.6, 814, -0.0023)
    b.plaza(0, 8, 74, 20, 0xd3c9b0)
    for (const [u, w, base, high] of [
      [0, 14, 5.22, 15.16],
      [-15.48, 10.14, 4.84, 12.83],
      [15.48, 10.14, 4.84, 12.83],
      [-27, 6.2, 3.84, 9.22],
      [27, 6.2, 3.84, 9.22],
    ]) {
      const r = w * 0.5,
        o = (i, y, d = 4, offset = 0) =>
          b.xyz(
            u + Math.cos((PI * i) / 22) * (r + offset),
            y ?? base + Math.sin((PI * i) / 22) * (r + offset),
            d,
          )
      for (let i = 0; i < 22; i++) {
        B.quad(o(i, null, -4), o(i + 1, null, -4), o(i + 1), o(i), limestone, 1)
        for (let s of [1, -1]) {
          B.quad(
            o(i, null, 4 * s),
            o(i + 1, null, 4 * s),
            o(i + 1, high, 4 * s),
            o(i, high, 4 * s),
            brick,
            99,
          )
          B.quad(
            o(i, null, 4.08 * s),
            o(i + 1, null, 4.08 * s),
            o(i + 1, null, 4.08 * s, 0.56),
            o(i, null, 4.08 * s, 0.56),
            i % 2 ? white : limestone,
            14,
          )
        }
      }
      for (let s of [-1, 1]) {
        b.box(u + s * (r + 0.79), high / 2, 0, 1.59, high, 8.02, brick, 99)
        b.fill(u + s * (r + 0.79), 0, 1.6, 8)
        b.box(u + s * (r + 0.8), base / 2, 0, 1.73, base, 8.23, limestone)
        b.box(u + s * (r + 0.82), base, 0, 2.05, 0.35, 8.52, white)
        b.box(u + s * (r + 0.86), 0.62, 0, 1.89, 1.26, 8.37, 0xb4a999)
        for (let t of [-1, 1])
          b.box(u + s * (r + 0.81), high * 0.5, t * 4.21, 1.09, high, 0.59, white)
        b.box(
          u + s * w * 0.3,
          base + Math.sqrt(r * r - w * w * 0.09) - 0.125,
          0,
          0.55,
          0.16,
          3.2,
          0xffedc5,
          98,
        )
      }
      b.cornice(u, high, 0, w + 3.36, 8.21, limestone)
    }
    for (let s of [1, -1]) {
      for (let j of [8.66, 22.13]) {
        let h = j > 10 ? 12.83 : 15.23
        b.box(s * j, h * 0.51, 0, 1.57, h, 7.96, brick, 99)
        b.fill(s * j, 0, 1.57, 7.96)
      }
      b.block(s * 37.84, 0, 12.4, 8, 0, 6.6, brick, 101, 2, 3.35)
      b.cornice(s * 37.84, 6.61, 0, 12.6, 8.2)
      b.lamp(21 * s, 9.6)
      b.hedge(s * 27.16, 11, 12, 2.4)
      b.box(0, 13.82, s * 4.16, 12.22, 2.26, 0.26, limestone)
      b.sign('浙 江 大 学', 0, 13.88, s * 4.325, 8.74, 2.04, '#272620', '', s < 0 ? PI : 0)
    }
    const east = bay(ctx, 1149, -241, -PI / 2)
    for (let s of [-1, 1]) {
      east.block(17 * s, 0, 7, 8, 0, 4.4, limestone, 104, 1, 1.9)
      east.box(17 * s, 4.55, 0, 10.1, 0.44, 10.1, white)
      east.box(23.86 * s, 3.92, 0, 1.35, 7.84, 3.11, 0x888e8e)
      east.fill(23.86 * s, 0, 1.35, 3.09)
    }
    east.box(-30.74, 1.55, 0, 17.9, 3.1, 2.66, 0x686866)
    east.fill(-30.74, 0, 17.9, 2.66)
    east.sign('浙 江 大 学', -30.74, 1.97, 1.354, 10.76, 1.96, '#ebdebe')
    east.sign('ZHEJIANG UNIVERSITY', -30.74, 0.66, 1.356, 10.76, 0.54, '#e4dcc9')
    east.way(19, 7.73, '紫金港校区', '东大门')
    east.sign('浙 江 大 学', -30.74, 1.97, -1.354, 10.76, 1.96, '#ebdebe', '', PI)
    east.sign('紫 金 港 校 区　东 大 门', -30.74, 0.71, -1.356, 8.991, 0.832, '#e4dcc9', '', PI)
    east.box(0, 4.667, -0.318, 33.474, 0.212, 5.456, 0x656e72, 26)
    east.box(0, 4.378, -3.083, 13.844, 1.194, 0.169, 0x475965, 26)
    east.sign('紫 金 港 校 区　东 大 门', 0, 4.381, -3.194, 8.689, 0.874, '#eee6d6', '', PI)
  }
  // Curved eaves, gabled ends and a narrow ridge. All four slopes are built in 3D.
  function tiles(ctx, x, z, base, w, d, height, a = 0, col = roof) {
    const b = bay(ctx, x, z, a),
      { B } = ctx
    // Hip-and-gable roof. Above the break the slope ends vertically,
    // below it the side apron widens and curls up to the four corners.
    const widthAt = (t) => w * 0.5 - d * 0.22 * (1 - Math.max(0.5, t))
    const lift = (r, t) => Math.pow(Math.abs(r), 7) * t ** 2 * 0.95
    for (let side of [-1, 1]) {
      const at = (r, t) =>
        b.xyz(r * widthAt(t), base + height * (1 - t) ** 1.48 + lift(r, t), t * side * d * 0.5)
      for (let i = 0; i < 24; i++)
        for (let j = 0; j < 6; j++) {
          let l = i / 12 - 1,
            r = l + 1 / 12,
            u = j / 6,
            v = (j + 1) / 6
          const p = at(l, u),
            q = at(r, u),
            s = at(l, v),
            t = at(r, v)
          B.quad(p, q, t, s, tint(col, 0.9 + j * 0.026), 94)
          B.tube(vec(...p), vec(...s), 0.062, 0x605f60, 25, 5)
          if (j === 5) B.tube(vec(...s), vec(...t), 0.196, 0x3f3938, 25, 6)
          if (!i || i === 23)
            B.tube(vec(...at(i ? 1 : -1, u)), vec(...at(i ? 1 : -1, v)), 0.21, 0x585452, 25, 7)
        }
      const ridge = side * widthAt(0)
      const skirt = (t) =>
        b.xyz(side * widthAt(t), base + height * (1 - t) ** 1.48 + lift(1, t), side * t * d * 0.5)
      const eave = (t) =>
        b.xyz(side * widthAt(t), base + height * (1 - t) ** 1.48 + lift(1, t), -side * t * d * 0.5)
      for (let k = 0; k < 6; k++) {
        const t = k / 6,
          f = (k + 1) / 6
        if (k < 3) {
          const foot = skirt(0.5)[1],
            center = b.xyz(ridge, foot, 0)
          B.tri(skirt(t), skirt(f), center, 0xe6dfcf, 1)
          B.tri(center, eave(f), eave(t), 0xe6dfcf, 1)
          if (!k) {
            B.tube(vec(...skirt(0.5)), vec(...eave(0.5)), 0.166, 0x4b3e38, 26, 5)
            b.rod(
              [ridge + side * 0.108, base + height - 0.17, 0],
              [ridge + side * 0.108, base + height * 0.681, 0],
              0.11,
              0x4d3830,
              26,
            )
          }
        } else B.quad(skirt(t), skirt(f), eave(f), eave(t), tint(col, 0.91 + 0.02 * k), 94)
        const end = (z) =>
          b.xyz(w * 0.5 * side, base + 0.95 * z ** 2 + 0.17 * (1 - z * z), z * d * 0.5)
        for (let j = 0; j < 2; j++) {
          const u = -1 + k / 3 + j / 6,
            v = u + 1 / 6
          b.rod(
            [w * 0.5 * side, base + 0.95 * u * u + 0.17 * (1 - u * u), u * d * 0.5],
            [w * 0.5 * side, base + 0.95 * v * v + 0.17 * (1 - v * v), v * d * 0.5],
            0.19,
            0x3f3938,
            25,
          )
          B.quad(
            end(u),
            end(v),
            b.xyz(w * 0.5 * side, base - 0.21, v * d * 0.5),
            b.xyz(w * 0.5 * side, base - 0.21, u * d * 0.5),
            0x59382b,
            25,
          )
        }
      }
      b.box(side * (w * 0.5 - 0.95), base + 0.38, 0, 1.91, 0.76, d * 0.93, col, 25)
      b.rod(
        [ridge, base + height, 0],
        [ridge + side * 1.23, base + height + 0.66, 0],
        0.26,
        col,
        25,
      )
    }
    b.rod([-widthAt(0), base + height, 0], [widthAt(0), base + height, 0], 0.31, col, 25, 9)
  }
  // Northern axis from the academy gate to the timber doors. The copper
  // gate has four piers, two low side roofs and three central tiers.
  function academy(ctx) {
    const { B, F } = ctx
    const gate = bay(ctx, -16, -22),
      bronze = 0x60412c,
      brass = 0xb48b52
    const walk = bay(ctx, -16, 0)
    walk.plaza(0, -21, 23.5, 19, 0xc6bba8, 2.43)
    // Cover the bookmarked vantage point. Otherwise the footpath resolver
    // chooses one side of the plaza and a straight walk misses the hall.
    walk.fill(0, -35.201, 7.164, 9.408, 'paved', 0)
    walk.plane(0, 0.125, -35.201, 7.164, 9.408, 0xbab19f)
    for (const s of [-1, 1]) walk.plane(s * 3.385, 0.133, -35.201, 0.194, 9.408, 0x796d60)
    walk.fill(0, 3.4, 10.9, 29.86, 'paved', 0)
    walk.plane(0, 0.129, 3.4, 10.9, 29.86, 0xbeb2a2)
    for (const s of [-1, 1]) {
      walk.plane(s * 4.73, 0.138, 3.4, 0.28, 29.86, 0x68635d)
      walk.hedge(s * 6.49, -2.4, 1.46, 11.84, 0.67, 0x627d40)
      walk.hedge(s * 6.49, 11.22, 1.46, 10.43, 0.67, 0x627d40)
      for (const k of [-7.6, 2, 12.18]) walk.lamp(s * 6.49, k, 4.024)
      for (const pier of [1.91, 4.344]) {
        const u = pier * s,
          h = pier < 3 ? 7.69 : 4.986
        gate.box(u, 0.348, 0, 0.876, 0.676, 1.435, 0x887560, 14)
        gate.fill(u, 0, 0.859, 1.423)
        gate.box(u, h / 2, 0, 0.522, h, 0.677, bronze)
        for (const y of [0.679, 0.895, 3.59, h - 0.17])
          gate.box(u, y, 0, 0.643, 0.132, 0.858, 0x805b37, 26)
        for (const t of [-1, 1]) {
          gate.rod([u, 0.55, t * 0.668], [u, 1.41, t * 0.29], 0.149, bronze)
          gate.rod([u, 0.96, t * 0.348], [u, 3.42, t * 0.348], 0.026, brass)
        }
      }
      gate.box(3.12 * s, 3.851, 0, 2.308, 0.786, 0.457, bronze)
      for (let i = -2; i <= 2; i++)
        gate.box(3.125 * s + i * 0.368, 3.85, 0, 0.101, 0.707, 0.536, 0x795436)
    }
    // Small upward-curled ridges and carved brackets are proportioned to
    // the gate itself, rather than using the heavy roof of the main hall.
    const top = (x, y, w, d, h) => {
      const arch = (u, t) => [
        x + u * (w - 0.95 + 0.95 * t) * 0.5,
        y + h * (1 - t) ** 1.41 + 0.377 * t * t * u ** 6,
        d * t * 0.5,
      ]
      gate.box(x, y - 0.17, 0, w - 0.54, 0.21, d - 0.66, bronze)
      for (const t of [-1, 1]) {
        const a = (u, f) => {
          const v = arch(u, f)
          v[2] *= t
          return v
        }
        const count = Math.ceil(w / 0.213)
        for (let j = 0; j < count; j++) {
          const u = (2 * j) / count - 1,
            v = (2 * (j + 1)) / count - 1
          for (let i = 0; i < 3; i++) {
            const lo = i / 3,
              hi = (i + 1) / 3
            const start = a(u, lo),
              end = a(u, hi)
            B.quad(
              gate.xyz(...start),
              gate.xyz(...end),
              gate.xyz(...a(v, hi)),
              gate.xyz(...a(v, lo)),
              0x3f3027,
              26,
            )
            gate.rod(start, end, 0.043, 0x715035, 26, 5)
          }
          gate.rod(a(u, 1), a(v, 1), 0.076, 0x875f40)
          if (j % 3 === 1)
            gate.box(
              x + u * (w - 0.75) * 0.5,
              y - 0.353,
              t * (d * 0.5 - 0.546),
              0.19,
              0.239,
              0.724,
              0x775031,
            )
        }
        gate.rod(
          [x + t * (w * 0.5 - 0.488), y + h, 0],
          [x + t * (w * 0.5 - 0.303), y + h + 0.362, 0],
          0.117,
          bronze,
        )
      }
      gate.rod([x - w * 0.5 + 0.44, y + h, 0], [x + w * 0.5 - 0.44, y + h, 0], 0.116, bronze)
    }
    for (const s of [-1, 1]) top(s * 3.38, 4.86, 3.874, 2.51, 0.866)
    gate.box(0, 5.976, 0, 4.25, 3.431, 0.565, bronze)
    for (let i = -4; i <= 4; i++) {
      gate.rod([i * 0.385 - 0.179, 4.991, 0], [i * 0.385, 4.537, 0], 0.045, 0x845938, 26)
      gate.rod([i * 0.385, 4.537, 0], [i * 0.385 + 0.179, 4.991, 0], 0.045, 0x845938, 26)
    }
    for (const y of [4.258, 5.353, 5.582, 7.05, 7.56])
      gate.box(0, y, 0, 4.19, 0.147, 0.791, 0x805c3f)
    top(0, 6.229, 7.36, 3.24, 0.985)
    top(0, 8.144, 5.34, 3.39, 1.141)
    for (const s of [-1, 1]) {
      gate.box(0, 7.121, s * 0.655, 3.17, 0.914, 0.162, 0xb08247)
      gate.box(0, 7.121, s * 0.748, 3.094, 0.829, 0.043, 0x472e23)
      gate.sign(
        s < 0 ? '求 是 书 院' : '求 是 创 新',
        0,
        7.129,
        s * 0.781,
        2.86,
        0.762,
        '#ffce70',
        '',
        s < 0 ? PI : 0,
      )
    }
    const f = bay(ctx, -16, 47.48, PI)
    const red = 0x83402b,
      timber = 0x683020,
      cream = 0xddd9ce
    // Northern stone approach in two flights. No columns on the centreline.
    f.plaza(0, 15.371, 51.2, 29.566, 0xbdb5a5, 4.48)
    f.block(0, -7.1, 46.67, 13.76, 0, 10.86, 0xc7bba7, 1, 1)
    f.box(0, 0.962, 1.66, 37.21, 1.923, 5.49, 0xaba396, 14)
    f.box(0, 1.878, 1.61, 37.338, 0.164, 5.707, cream, 14)
    const run = 0.396,
      step = 0.143,
      first = 4.459,
      second = first + 6 * run + 1.626
    for (let k = 0; k < 2; k++) {
      const start = k ? second : first
      for (let i = 0; i < 6; i++) {
        const h = 1.96 - step * (i + 1 + 6 * k),
          v = start + run * (i + 0.5),
          w = (k ? 33 : 22.625) + i * 0.053
        f.box(0, h * 0.5, v, w, h, run + 0.007, 0xb6ada1, 14)
        f.box(0, h - 0.021, v + run * 0.447, w + 0.02, 0.051, 0.066, cream, 14)
        for (const s of [-1, 1]) {
          f.box((k ? 16.172 : 11.054) * s, h + 0.04, v, 0.594, 0.134, run + 0.038, cream, 14)
          if (k) f.box(s * 13.89, h + 0.012, v, 1.542, 0.038, run, 0xc7bca8, 14)
        }
      }
    }
    f.box(0, 0.551, first + 6 * run + 0.814, 33, 1.102, 1.632, 0xbbb4a7, 14)
    F.pathY.push((x, z) => {
      const u = Math.abs(x + 16),
        v = 47.48 - z
      if (v < -0.12 || u > 18.68 || v > second + 6 * run + 0.44) return
      const level =
        1.96 -
        step *
          (Math.max(0, Math.min(6, (v - first) / run + 0.55)) +
            Math.max(0, Math.min(6.81, (v - second) / run + 0.55)))
      const width = v < first ? 18.64 : v < first + 6 * run ? 11.32 : 16.55
      if (u > width) return
      return level
    })
    // Raise the side plinths, fix the edges in the walk mask and leave the
    // whole of the centre aisle available, including the top landing.
    for (const s of [-1, 1]) {
      f.box(20.572 * s, 3.993, -0.124, 5.72, 7.892, 0.762, 0xd5caba, 14)
      f.box(20.572 * s, 7.971, 0, 5.903, 0.327, 1.312, 0x7a6757, 14)
      for (const q of [0, 1]) {
        const x = s * (11.147 + q * 6.746)
        f.fill(x, 2.524, 0.356, 4.287)
        for (let m = 0; m < 4; m++) {
          const v = 0.678 + m * 1.266
          f.box(x, 2.536, v, 0.295, 1.239, 0.321, cream, 14)
          f.box(x, 3.142, v, 0.337, 0.134, 0.351, cream, 14)
        }
        for (const y of [2.24, 2.878]) f.box(x, y, 2.55, 0.175, 0.206, 3.892, cream, 14)
      }
      f.fill(s * 14.616, 4.459, 6.963, 0.269)
      f.fill(s * 11.131, 5.66, 0.246, 2.4)
      f.fill(s * 16.441, 7.64, 0.301, 1.683)
      f.fill(s * 18.464, 2.249, 0.366, 4.481)
      for (const y of [2.214, 2.89]) f.box(s * 14.524, y, 4.445, 6.704, 0.21, 0.227, cream, 14)
      for (let i = 1; i <= 4; i++)
        f.box(s * (11.147 + i * 1.348), 2.474, 4.447, 0.212, 1.157, 0.214, cream, 14)
      f.rod([s * 11.116, 2.192, 4.414], [s * 11.116, 1.247, 6.993], 0.138, cream, 14, 7)
      f.seat(s * 20.7, 16.632, PI)
      f.lamp(s * 22.4, 12.739, 4.92)
      f.hedge(s * 21.658, 21.121, 6.59, 1.38, 0.71, 0x687a3a)
    }
    f.fill(0, 0.061, 34.2, 0.397)
    f.box(0, 5.278, 0, 35.16, 6.772, 0.292, 0x4d271f)
    for (let k = -14; k <= 14; k++) {
      const x = k * 1.178
      f.box(x, 4.864, 0.174, 1.118, 5.59, 0.109, 0x774028)
      f.box(x, 5.153, 0.232, 0.988, 3.495, 0.043, 0x968981, 31)
      f.box(x, 2.727, 0.242, 0.865, 0.988, 0.089, timber, 26)
      for (const s of [-1, 1]) {
        f.box(x + s * 0.339, 5.16, 0.284, 0.044, 3.608, 0.044, timber)
        f.box(x + s * 0.169, 5.16, 0.287, 0.041, 2.326, 0.044, timber)
      }
      for (const y of [3.79, 4.04, 6.241, 6.5]) f.box(x, y, 0.288, 0.944, 0.058, 0.061, red)
      if (Math.abs(k) < 2) f.box(x + 0.42, 3.542, 0.337, 0.071, 0.701, 0.093, brass, 26)
    }
    f.box(0, 7.28, 0.217, 34.72, 0.29, 0.43, timber)
    for (let i = -2.5; i <= 2.5; i++) {
      const u = i * 6.16
      f.col(u, 2.792, 1.95, 9.01, 0.354, red, 1, 0.316, 16)
      f.col(u, 2.792, 1.952, 2.387, 0.479, 0xa69b8c, 14, 0.432)
      f.fill(u, 2.792, 0.755, 0.755)
      for (let j = 0; j < 4; j++)
        f.box(u, 8.154 + j * 0.251, 2.792, 0.956 + j * 0.466, 0.232, 0.943 + 0.256 * j, timber)
      for (const s of [-1, 1]) f.rod([u, 7.68, 2.79], [u + 1.42 * s, 8.754, 2.79], 0.161, red)
    }
    f.box(0, 8.566, 2.817, 34.624, 0.614, 0.84, red)
    f.box(0, 9.283, 2.355, 36.382, 0.624, 6.125, timber)
    for (let i = -39; i <= 39; i++) f.box(i * 0.459, 9.068, 3.731, 0.173, 0.177, 4.424, 0x93503d)
    f.box(0, 8.507, 3.422, 8.285, 1.97, 0.26, 0x281e1e)
    f.sign('求 是 大 讲 堂', 0, 8.532, 3.581, 7.666, 1.577, '#ffce7c')
    tiles(ctx, -16, 54.17, 9.66, 38.72, 26.14, 5.398)
  }
  // Low halls and open galleries at the east of the main lecture hall.
  // Groups 703249690–698 in the ground plan form two courts. A generic
  // five-storey extrusion would also seal all the covered walks.
  function academyCourts(ctx) {
    const { B } = ctx,
      b = bay(ctx, 0, 0),
      red = 0x733b2d,
      light = 0xefe3ca,
      gray = 0x564f4d
    B.layer('solid', 690)
    const court = (x, z, w, d) => {
      b.fill(x, z, w, d, 'lawn', 0)
      b.plane(x, 0.108, z, w, d, 0x80994c, 10)
    }
    court(31.894, 72.28, 43.83, 30.17)
    court(80.348, 73.56, 47.741, 31.08)
    const path = (x, z, w, d, height = 0.138) => {
      b.fill(x, z, w, d, 'paved', 0)
      b.plane(x, height, z, w, d, 0xb3ab9d, 16)
      const vertical = d > w
      for (const s of [-1, 1])
        b.plane(
          x + (vertical ? s * (w / 2 - 0.183) : 0),
          height + 0.009,
          z + (vertical ? 0 : s * (d / 2 - 0.183)),
          vertical ? 0.17 : w,
          vertical ? d : 0.17,
          0x78695c,
          14,
        )
    }
    path(58.18, 55.364, 6.747, 35.876)
    path(63.7, 73.48, 115.4, 4.683, 0.153)
    path(36.43, 71.46, 3.26, 50.566, 0.141)
    path(74.359, 75.31, 4.48, 56.183)
    // Timber columns, a grey stone shoe, a head block and a bracket.
    const post = (b, x, z, h, r = 0.18) => {
      b.col(x, z, 0.18, h, r, red, 1, r * 0.91)
      b.col(x, z, 0.08, 0.649, r * 1.526, 0x90897e, 14, r * 1.34, 8)
      b.box(x, h - 0.21, z, r * 2.941, 0.322, r * 2.927, 0x643327)
      b.box(x, h - 0.038, z, r * 4.641, 0.156, r * 3.146, 0x93513b)
      b.fill(x, z, r * 2.927, r * 2.927)
    }
    // A crossing is kept on the clear centre line between adjacent pairs.
    const walk = (x, z, width, depth, a = 0, clearance = 0) => {
      const level = 3.667,
        g = bay(ctx, x, z, a)
      g.fill(0, 0, width, depth, 'paved', 0)
      g.plane(0, 0.178, 0, width, depth, 0x9e9382, 16)
      // At each crossing leave one wider, centred bay. With an even
      // number of bays a post would be planted at the path's midpoint.
      const n = clearance
        ? 1 + 2 * Math.floor((width - 1.061) / 9.06)
        : Math.round((width - 1.061) / 4.53)
      for (const s of [-1, 1]) {
        const z = s * (depth * 0.5 - 0.439)
        for (let i = 0; i <= n; i++) {
          const u = (width - 0.874) * (i / n - 0.5)
          post(g, Math.sign(u) * Math.max(clearance, Math.abs(u)), z, level)
        }
        g.box(0, level + 0.042, z, width, 0.342, 0.349, 0x733826)
        g.box(0, level - 0.264, z, width, 0.103, 0.194, 0xb3784c)
        g.box(0, level + 0.371, z + s * 0.717, width + 0.514, 0.244, 0.464, 0x46423e, 25)
      }
      for (let j = -1; j <= 1; j++)
        g.box(0, level + 0.338, j * 0.771, width + 0.089, 0.287, 0.614, 0x573027)
      g.box(0, level + 0.513, 0, width + 0.551, 0.169, depth + 0.748, 0x463631)
      g.roof(0, 0, level + 0.542, width + 0.937, depth + 1.18, 1.5, 0x504f50)
      g.box(0, level + 2.05, 0, Math.max(width - depth + 0.29, 1.623), 0.224, 0.254, 0x343031, 25)
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5 - n * 0.5) * (width - 0.874)) / n
        g.col(u, 0, level - 0.227, level + 0.21, 0.032, 0x5f4133, 26)
        g.box(u, level - 0.475, 0, 0.359, 0.51, 0.367, 0xefbc77, 98)
        for (const y of [level - 0.743, level - 0.203])
          g.box(u, y, 0, 0.437, 0.097, 0.436, 0x583525)
      }
    }
    walk(31.346, 57.394, 41.713, 4.636)
    walk(75.918, 57.349, 23.808, 4.537, 0, 3.981)
    walk(17.394, 83.311, 14.763, 5.383)
    walk(24.351, 86.11, 10.869, 4.711, PI / 2)
    walk(36.502, 89.392, 23.175, 4.466)
    walk(74.512, 89.233, 11.183, 5.294, 0, 3.085)
    walk(97.011, 74.901, 13.892, 5.503, PI / 2, 4.193)
    // North entrance pavilion and the smaller two courts both have open
    // centre bays, leaving a continuous path from the library to the lawn.
    const gate = bay(ctx, 58.216, 56.187)
    gate.fill(0, 0, 12.219, 9.813, 'paved', 0)
    gate.plane(0, 0.191, 0, 12.31, 9.883, 0xb6ae9d, 16)
    for (const s of [-1, 1]) {
      for (const x of [-5.455, -3.122, 3.122, 5.455]) post(gate, x, s * 4.136, 4.591, 0.235)
      gate.box(0, 4.639, s * 4.136, 12.189, 0.584, 0.51, red)
      gate.box(0, 4.339, s * 4.165, 12.237, 0.083, 0.54, 0xba9060)
      gate.box(0, 5.168, s * 5.319, 14.278, 0.223, 0.369, 0x403636, 25)
    }
    gate.box(0, 5.074, 0, 13.377, 0.397, 10.706, 0x59372d)
    tiles(ctx, 58.216, 56.187, 5.318, 15.257, 12.241, 2.912)
    const hall = (x, z, w, d, h, rotated = false) => {
      b.fill(x, z, w + 0.479, d + 0.907)
      b.box(x, h / 2, z, w, h, d, light)
      b.box(x, 0.455, z, w + 0.218, 0.875, d + 0.214, 0x9e9383, 14)
      b.box(x, h - 0.557, z, w + 0.413, 0.674, d + 0.367, red)
      b.box(x, h - 0.125, z, w + 1.641, 0.249, d + 1.641, 0x573527)
      for (const s of [-1, 1]) {
        const panel = bay(ctx, x, z + (s * d) / 2, s === 1 ? 0 : PI)
        const len = w - 3.3,
          n = 2 * Math.round(len / 4.684)
        panel.box(0, 2.506, 0.024, len, 3.57, 0.215, 0x41433e, 31)
        for (let i = 0; i <= n; i++) {
          const u = len * (i / n - 0.5)
          panel.box(u, 2.657, 0.218, 0.204, 4.551, 0.284, red)
          if (i < n) {
            const span = len / n,
              mid = u + span / 2
            for (const q of [-1, 0, 1])
              panel.box(mid + q * span * 0.223, 2.837, 0.193, 0.052, 2.713, 0.094, 0x9b6648)
            panel.box(mid, 1.073, 0.277, span - 0.119, 1.098, 0.147, 0x86513c)
          }
          if (i % 2 === 0) post(panel, u, 0.969, h - 0.287, 0.247)
        }
        for (const y of [1.627, 3.374, 3.79, 4.184]) panel.box(0, y, 0.244, len, 0.101, 0.143, red)
        panel.box(0, h - 0.501, 0.999, w + 0.362, 0.468, 0.338, red)
        for (const u of [-w * 0.5, w * 0.5])
          panel.box(u, 2.766, 0.039, 0.463, 5.349, 0.353, 0x683423)
      }
      tiles(
        ctx,
        x,
        z,
        h,
        Math.max(w, d) + 4.161,
        Math.min(w, d) + 3.911,
        Math.min(5.861, h * 0.665),
        rotated ? PI / 2 : 0,
      )
    }
    hall(58.492, 87.828, 21.475, 22.58, 7.86, true)
    hall(100.595, 59.356, 26.312, 17.472, 7.267)
    hall(99.19, 90.158, 38.639, 17.29, 7.673)
    b.box(101.136, 2.944, 100.74, 11.528, 5.952, 4.476, light)
    b.fill(101.136, 100.74, 11.518, 4.483)
    b.roof(101.136, 100.137, 5.923, 13.628, 8.535, 2.762, gray)
    for (const [x, z, w, d] of [
      [21.517, 65.783, 12.91, 7.115],
      [44.375, 65.362, 8.472, 5.962],
      [16.232, 78.137, 6.7, 2.541],
      [80.787, 65.691, 6.538, 5.414],
      [88.384, 78.267, 6.484, 2.417],
    ]) {
      b.hedge(x, z, w, d, 0.182, 0x496737)
      b.col(x, z, 0.326, 4.936, 0.173, 0x654734, 91, 0.081)
      for (let j = 0; j < 5; j++) {
        const a = j * 2.399
        B.ball(
          x + Math.cos(a) * 1.149,
          4.347 + j * 0.396,
          z + Math.sin(a) * 0.951,
          1.677,
          1.31,
          1.464,
          tint(0x577443, 0.783 + j * 0.103),
          91,
          8,
          5,
        )
      }
      for (let j = 0; j < 3; j++)
        B.ball(
          x + w * 0.252 - 0.532 * j,
          0.967,
          z + 0.269 * j,
          0.626,
          1.188 - j * 0.291,
          0.568,
          0x8a8574,
          14,
          6,
          4,
        )
    }
    b.seat(29.021, 66.144)
    b.seat(78.541, 69.68)
    b.way(51.819, 46.664, '求是大讲堂', '东侧庭院', 3.062)
  }
  function lecture(ctx) {
    academy(ctx)
    const b = bay(ctx, -16, 78)
    b.plaza(0, 40, 58, 17, 0xb5aa96)
    b.block(0, 0, 51, 34, 0, 12.62, wood, 101, 2, 3.7, 0x605951)
    b.block(0, 21, 39, 19, 0, 9.1, 0x764333, 101, 2, 2.95)
    b.box(0, 0.53, 31, 43, 1.06, 8, 0xb2ab9d, 14)
    b.stairs(0, 34.99, 28, 7, 0.44, 0.179)
    b.panes(0, 30.7, 0.94, 36, 6.12, 24, 2, 0x322524, 0x764e33)
    for (let i = -4.5; i <= 4.5; i++) {
      b.col(i * 3.74, 33.6, 0.76, 8.46, 0.39, wood)
      b.col(i * 3.74, 33.6, 0.84, 1.41, 0.58, 0xb5ac9b)
      b.box(i * 3.74, 7.84, 33.72, 1.63, 1.14, 1.08, 0x623b2a)
      b.box(i * 3.74, 8.32, 33.66, 2.17, 0.44, 1.84, 0x7c4b36)
      b.fill(i * 3.74, 33.6, 0.8, 0.81)
    }
    b.box(0, 8.78, 31.73, 41.9, 0.95, 7.02, wood)
    // The south terrace looks out over the lake. Keep the central bay clear.
    ctx.F.pathY.push((x, z) => {
      const v = z - 78
      if (v < 30.7 || v > 38.18 || Math.abs(x + 16) > (v < 35 ? 21.51 : 14.08)) return
      return Math.max(0.08, 1.06 - Math.max(0, v - 35) * 0.334)
    })
    tiles(ctx, -16, 78, 12.5, 59, 41, 10)
    tiles(ctx, -16, 99, 9.06, 46, 32, 7.34)
    for (let side of [-1, 1]) {
      b.block(27 * side, 6, 8.7, 19, 0, 5.6, 0xa4856c, 101, 1, 2.6)
      tiles(ctx, -16 + 27 * side, 84, 5.54, 21.2, 12.4, 3.6, PI / 2)
      b.lamp(24 * side, 37)
      b.seat(20 * side, 40)
      b.hedge(23 * side, 45, 5, 1.2)
    }
    b.block(-38, -7, 13, 20, 0, 5.47, 0xc7bca8, 101, 1)
    tiles(ctx, -54, 71, 5.47, 23.9, 16, 4, PI / 2)
  }
  // Engaged stone fins stand in front of the dark glass ribbons. Use the
  // local street axes on all four elevations, including the two entrances.
  function libraryWindows(b, u, v, base, width, height, n, thick = 0.857) {
    const top = base + height,
      center = base + height / 2
    const pitch = width / n
    b.box(u, center, v, width, height, 0.252, 0x2a3840, 31)
    b.box(u, base, v + 0.361, width + 0.25, 0.234, 0.97, 0x778082, 26)
    b.box(u, top, v + 0.332, width + 0.2, 0.273, 1.03, white)
    for (let i = 0; i < n; i++) {
      const pos = u - width / 2 + i * pitch
      if (i > 0) b.box(pos, center, v + 0.448, thick, height + 0.279, 1.144, white)
      // A second, finer division in the ground floor window reveals.
      if (pitch > 2.65)
        b.box(pos + pitch / 2, center, v + 0.223, 0.071, height, 0.183, 0x53535a, 26)
    }
    const rows = Math.max(2, Math.round(height / 4.327))
    for (let row = 1; row < rows; row++) {
      const y = base + (height * row) / rows
      b.box(u, y, v + 0.176, width, 0.949, 0.113, 0x48545c, 26)
      b.box(u, y - 0.506, v + 0.186, width, 0.087, 0.146, 0x252e38, 26)
    }
  }
  function librarySeal(b, u, y, v, size, ink) {
    // Deep square recess with a small, red, seal-style inscription.
    for (const [shift, w, color] of [
      [0, 1, 0x7a7c78],
      [0.121, 0.949, 0xd2ccc0],
      [0.247, 0.787, 0xa59f92],
      [0.342, 0.714, 0xe7e2d4],
    ]) {
      b.box(u, y, v + shift, size * w, size * w, 0.167, color)
    }
    if (!ink) return
    b.box(u, y, v + 0.434, size * 0.483, size * 0.483, 0.111, 0x782f26)
    for (const [i, letter] of Array.from('浙江大学').entries()) {
      b.sign(
        letter,
        u + (i < 2 ? 1 : -1) * size * 0.112,
        y + (i % 2 ? -1 : 1) * size * 0.111,
        v + 0.507,
        size * 0.186,
        size * 0.194,
        '#efdabe',
      )
    }
  }

  function libraryHall(ctx) {
    const { site, B } = ctx,
      l = bay(ctx, 58, -37)
    B.layer('solid', 1190)
    l.block(0, 0, 106, 99, 0, 9.86, 0xe4dfd3, 101, 2)
    l.box(0, 9.74, 0, 108.2, 0.877, 101.15, white)
    l.box(0, 10.257, 0, 108.33, 0.165, 101.29, 0x7c7d79, 26)
    l.box(0, 0.472, 0, 106.529, 0.978, 99.73, 0x5e605c, 14)
    l.box(0, 10.36, 0, 49.938, 0.167, 33.1, 0x919b9b, 25)
    for (let i = -6; i <= 6; i++) {
      l.box(i * 3.31, 10.763, 0, 3.255, 0.819, 21.37, 0x5a7882, 31)
      l.box(i * 3.31, 11.197, 0, 0.122, 0.212, 21.47, 0xa1998a, 26)
    }
    for (let side of [-1, 1]) {
      const z = -37 + side * 29.335,
        wall = bay(ctx, 58, -37, side < 0 ? PI : 0)
      // A pair of tall east-west stacks sit on either side of a light well.
      wall.box(0, 19.478, 29.335, 62.76, 18.313, 28.86, white)
      wall.box(0, 11.272, 29.335, 62.924, 1.823, 29.24, 0x334650, 31)
      wall.box(0, 12.237, 29.335, 63.38, 0.437, 30.15, white)
      wall.box(0, 28.846, 29.335, 64.21, 1.201, 30.22, 0x424344, 26)
      wall.box(0, 29.444, 29.335, 66.15, 0.629, 32.38, 0x545254, 26)
      tiles(ctx, 58, z, 29.77, 71.18, 35.37, 7.09, 0, 0x52565a)
      for (const s of [-1, 1]) {
        libraryWindows(wall, s * 17.591, 43.884, 13.45, 21.803, 13.792, 10, 0.877)
        libraryWindows(wall, s * 37.963, 43.287, 11.026, 10.893, 11.12, 8, 0.724)
        libraryWindows(wall, s * 38.314, 49.762, 1.071, 20.182, 8.023, 7, 1.01)
        wall.box(s * 27.497, 5.179, 50.49, 1.157, 8.392, 1.937, white)
        wall.box(s * 50.021, 5.099, 50.096, 4.375, 9.503, 1.228, white)
      }
      wall.box(0, 20.217, 43.826, 2.643, 15.395, 0.246, 0xd3cfc3)
      librarySeal(wall, 0, 20.487, 44.028, 8.559, side > 0)
      wall.box(0, 5.432, 49.82, 55.709, 8.523, 0.593, white)
      wall.box(0, 4.089, 50.191, 24.764, 6.37, 0.225, 0x6d6b65)
      wall.box(0, 3.736, 50.372, 23.562, 5.736, 0.304, 0x403d39)
      wall.panes(0, 50.687, 0.344, 16.129, 4.773, 12, 2, 0x17262f, 0x515453)
      wall.box(0, 5.304, 51.469, 22.68, 0.289, 2.444, 0x574d45, 26)
      wall.box(0, 7.881, 50.857, 40.229, 1.559, 1.382, white)
      for (const s of [-1, 1]) {
        wall.box(19.304 * s, 4.327, 50.901, 14.23, 7.821, 1.491, white)
        wall.box(11.996 * s, 3.536, 50.574, 0.941, 6.443, 1.194, 0xcfcabe)
        wall.fill(19.312 * s, 50.759, 14.93, 1.76)
      }
      wall.fill(0, 50.454, 52.223, 1.314)
    }
    // The station looks towards the south facade on the ride. Pedestrian
    // arrivals use the east door and can also walk in from the west.
    l.plaza(0, 57.87, 50.906, 12.213, 0xb9b7ae)
    const main = site.rooms.find((r) => r[1] === '主图书馆')
    const west = main.slice()
    west[0] = site.chapters.length + site.places.findIndex((p) => p[0] === '主图书馆西门')
    west.splice(2, 3, 4.668, -37, PI / 2)
    site.entryOptions = site.rooms.concat([west])
    for (const door of [main, west]) {
      const sign = door === main ? 1 : -1
      const g = bay(ctx, 58, -37, door[4])
      g.box(0, 16.626, 38, 27.291, 12.838, 19.448, 0xdbd8d0)
      g.roof(0, 38, 23.078, 31.944, 24.428, 3.448, 0x555357)
      libraryWindows(g, 0, 47.83, 11.345, 19.693, 10.972, 10, 0.633)
      g.box(0, 16.943, 48.641, 8.835, 11.872, 0.787, white)
      librarySeal(g, 0, 16.638, 49.155, 4.963, sign > 0)
      for (const s of [-1, 1]) {
        g.box(s * 27.274, 16.653, 39.303, 31.814, 12.875, 16.407, white)
        g.box(s * 27.274, 23.138, 39.11, 32.326, 0.575, 17.571, 0x4a4542, 26)
        libraryWindows(g, s * 27.146, 47.63, 11.026, 23.294, 11.12, 16, 0.693)
        g.roof(s * 27.274, 39.123, 23.355, 37.24, 22.496, 3.673, 0x555457)
        g.box(s * 27.274, 23.659, 50.321, 37.286, 0.405, 0.493, 0x454545, 25)
        libraryWindows(g, s * 28.259, 53.131, 0.853, 26.572, 8.431, 10, 0.774)
        g.box(s * 45.571, 5.012, 53.615, 7.238, 9.472, 1.205, white)
        g.fill(s * 45.571, 53.591, 7.288, 1.319)
      }
      libraryPortal(ctx, door, sign)
    }
  }
  function libraryPortal(ctx, door, side) {
    const b = bay(ctx, door[2], door[3], door[4])
    const east = side === 1
    if (east) {
      b.plaza(0, 7.997, 42.891, 15.992, 0xc0bcae, 2.899)
      b.fill(0, 33.931, 34.735, 35.911, 'lawn', 0)
      b.plane(0, 0.144, 33.931, 34.735, 35.911, 0x7d9f49, 10)
      for (const s of [-1, 1]) {
        const x = s * 8.276
        b.fill(x, 34.209, 4.389, 36.678, 'paved', 0)
        b.plane(x, 0.169, 34.209, 4.389, 36.678, 0xd1ccc1, 16)
        for (const i of [-1, 1]) b.plane(x + i * 1.683, 0.185, 34.209, 0.126, 36.682, 0x77736a, 14)
        b.hedge(s * 12.808, 30.391, 0.641, 22.216, 0.203, 0x436436)
        for (let j = 0; j < 4; j++) b.lamp(s * 17.638, 16.821 + j * 10, 4.433)
        b.seat(s * 13.89, 12.367)
      }
      b.plane(0, 0.186, 28.631, 16.386, 2.346, 0xd1ccc1, 16)
      b.fill(0, 28.631, 16.386, 2.346, 'paved', 0)
      b.plane(0, 0.186, 50.936, 16.386, 2.35, 0xd1ccc1, 16)
      b.fill(0, 50.936, 16.386, 2.35, 'paved', 0)
      libraryBronze(ctx, b, 34.582)
    } else b.plaza(0, 4.179, 29.126, 8.342, 0xbfbeb8, 2.873)
    // The portal narrows in three stages towards the dark lobby.
    b.doors(0, 0, '', 13.172, white, 6.769, {
      depth: 4.364,
      steps: 2,
      width: 13.89,
      stone: 0xadaba3,
      frame: 0x635848,
      glass: 0x293439,
      door: 0x273339,
    })
    for (const s of [-1, 1]) {
      b.box(s * 11.183, 4.978, 1.837, 7.69, 9.567, 4.474, white)
      b.box(s * 10.947, 0.552, 2.16, 7.715, 0.861, 3.946, 0x485457, 14)
      b.box(s * 7.055, 3.873, 1.32, 0.722, 7.612, 3.226, 0xbab9b2)
      b.box(s * 6.609, 3.632, 0.506, 0.413, 7.187, 1.315, 0x8a877e)
      b.fill(s * 11.037, 1.913, 7.915, 4.251)
      b.fill(s * 6.884, 1.045, 0.816, 2.634)
      b.box(s * 4.326, 6.793, 2.681, 1.616, 0.113, 0.412, 0xffe8ba, 98)
    }
    b.box(0, 7.526, 1.729, 14.656, 1.239, 2.382, 0xb1ada6)
    b.box(0, 8.708, 1.636, 30.377, 2.391, 4.925, white)
    b.box(0, 9.978, 1.613, 30.726, 0.269, 5.044, 0xb4b4ab)
    b.box(0, 5.493, 0.802, 13.153, 2.641, 1.329, 0x222a29, 26)
    b.box(0, 4.167, 1.471, 13.264, 0.265, 0.49, 0x6b5847, 26)
    b.sign((east ? '东' : '西') + ' 门', -7.986, 2.757, 4.109, 0.871, 0.439, '#544534')
  }
  function libraryBronze(ctx, b, v) {
    // Three feet, two upright handles and a flared lip on the east lawn.
    const bronze = 0x35453e,
      rim = 0x565742
    b.fill(0, v, 3.21, 3.191)
    b.box(0, 0.267, v, 3.25, 0.351, 3.25, 0x4b4944, 14)
    b.box(0, 0.672, v, 2.683, 0.492, 2.681, 0x313135, 14)
    b.box(0, 0.912, v, 2.754, 0.146, 2.719, 0x4b4540, 14)
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3 + PI
      b.rod(
        [0.937 * Math.sin(a), 0.976, v + 0.937 * Math.cos(a)],
        [0.679 * Math.sin(a), 2.218, v + 0.679 * Math.cos(a)],
        0.143,
        bronze,
        26,
        9,
        0.233,
      )
    }
    for (const [a, d, r, t, c] of [
      [1.603, 1.863, 0.437, 1.004, bronze],
      [1.862, 2.246, 1.001, 1.246, bronze],
      [2.242, 2.779, 1.243, 1.149, bronze],
      [2.775, 2.951, 1.158, 1.204, rim],
      [2.943, 3.121, 1.287, 1.277, bronze],
    ])
      b.col(0, v, a, d, r, c, 26, t, 32)
    for (let i = 0; i < 24; i++) {
      const a = (i * TAU) / 24
      b.box(1.213 * Math.sin(a), 2.531, v + 1.213 * Math.cos(a), 0.046, 0.477, 0.084, rim, 26, -a)
      ctx.B.ball(
        ...b.xyz(1.19 * Math.sin(a), 2.857, v + 1.19 * Math.cos(a)),
        0.055,
        0.053,
        0.057,
        0x897548,
        26,
        5,
        3,
      )
    }
    for (const s of [-1, 1]) {
      for (const i of [-1, 1])
        b.box(s * 1.001, 3.416, v + 0.259 * i, 0.137, 0.723, 0.107, bronze, 26)
      b.box(s * 1.001, 3.744, v, 0.149, 0.127, 0.634, bronze, 26)
    }
  }
  // East sports district. Ground footprints are kept distinct from the roof
  // shapes so that the open concourse between the three venues stays walkable.
  function natatorium(ctx, outline) {
    const { B, F } = ctx,
      r = outline[0]
    B.band(outline, -0.15, 10.82, 0xa8c3c2, 104, 3.24, 2)
    B.poly(outline, 11.21, 0xaeb4b0, 26)
    B.line(r, 11.26, 1.33, white, 26, true, 1.114)
    B.line(r, 1.176, 1.04, 0x948b82, 14, true, 2.331)
    F.fill(outline, 'building', 0.19)
    const b = bay(ctx, 873.12, -562.32, -0.674)
    // Roof collectors in two unequal banks following the central service walk.
    for (const [first, last, z0, z1] of [
      [-24, 35, -22, -5],
      [-2, 47, 5, 17],
      [14, 41, 18, 25],
    ]) {
      for (let u = first; u < last; u += 3.23) {
        for (let v = z0; v < z1; v += 2.318) {
          b.box(u, 11.477, v, 3.127, 0.454, 2.21, 0x495963, 26)
          b.box(u, 11.712, v, 3.017, 0.047, 2.128, 0x435668, 31)
        }
      }
    }
    b.box(4, 11.328, 0, 98, 0.161, 1.213, 0xcfcfc0, 14)
    const entry = bay(ctx, 882, -540.854, -0.041)
    entry.plaza(0, 14.17, 34.41, 16.21, 0xcfbfa6)
    entry.panes(0, 1.33, 0.441, 25.1, 7.67, 17, 2, 0x365661, 0x97a8ac)
    entry.doors(0, 2.53, '游 泳 馆', 18.37, limestone, 5.178)
    for (const side of [-1, 1]) {
      entry.lamp(12.89 * side, 12.1, 7.21)
      entry.seat(13.429 * side, 9.037)
    }
    const plaza = ring(877, -495.5, 25.24, 21.38, 56)
    F.fill([plaza], 'paved')
    B.poly([plaza], 0.132, 0xd2c4aa, 16)
    for (const r of [3.68, 12.372, 17.267, 20.712]) {
      B.line(ring(877, -495.5, r, r * 0.894, 68), 0.156, 0.27, 0xb39b83, 14, true, 0.026)
    }
    const court = bay(ctx, 877, -495.5, -0.157)
    for (const side of [-1, 1]) {
      court.seat(side * 21, 5.14, (side * PI) / 2)
      court.seat(side * 21, -5.14, (side * PI) / 2)
      court.lamp(side * 22, 0, 6.07)
    }
    for (let j = 0; j < 40; j++) {
      const x = 877 + Math.sin((TAU * j) / 40) * 14,
        z = -495.5 + Math.cos((TAU * j) / 40) * 10.35
      if (j % 20 < 2) continue
      B.col(x, z, 0.127, 0.614, 0.178, 0x969185, 14, 10)
    }
    return true
  }

  function trainingHall(ctx) {
    const { B } = ctx,
      b = bay(ctx, 991.69, -583.84, -0.169)
    const w = 87.91,
      d = 111.1,
      half = w / 2
    b.block(0, 0, w, d, 0, 11.428, 0x839599, 104, 3, 2.826, 0x596867)
    b.plaza(0, 62.04, 56.02, 11.46)
    b.panes(0, 55.96, 0.416, 81.94, 10.775, 41, 2, 0x29424d, 0x9daeb0)
    b.doors(0, 56.23, '篮球训练馆', 18.983, 0xd1cfbd, 5.03)
    const span = 16.37
    for (let i = -3; i <= 3; i++) {
      const z = span * i
      // Seven barrel vaults and the external V braces of the warm-up hall.
      for (let j = 0; j < 14; j++) {
        const edge = (k, side) =>
          b.xyz(
            side * (half + 2.831),
            11.843 + 3.386 * Math.sin((k * PI) / 14),
            z + span * (k / 14 - 0.5),
          )
        B.quad(
          edge(j, -1),
          edge(j, 1),
          edge(j + 1, 1),
          edge(j + 1, -1),
          j % 7 ? 0xe5e3d6 : 0xc5d4d1,
          26,
        )
        for (const q of [-1, 1])
          B.tri(edge(j, q), edge(j + 1, q), b.xyz((half + 2.83) * q, 11.48, z), 0xbec7c6, 26)
      }
      for (let q of [-1, 1]) {
        const u = q * (half + 1.926)
        b.box(u, 6, z, 0.534, 11.998, 0.633, 0x788991, 26)
        for (let m of [-1, 1])
          b.rod([u, 1.4, z], [u, 11.77, z + m * span * 0.49], 0.637, 0xe8e9dd, 26, 6, 0.59)
        b.fill(u, z, 0.876, 0.89)
      }
    }
  }

  function allWeatherField(ctx) {
    const { B } = ctx,
      b = bay(ctx, 1065.2, -407.95, -0.171)
    b.block(0, 0, 120, 38, 0.01, 8.61, 0xaf9e86, 104, 2, 5, 0x6f6d67)
    const w = 13.98
    for (let k = -4; k <= 4; k++) {
      const x = w * k
      for (let j = 0; j < 10; j++) {
        const p = (n, t) =>
          b.xyz(
            x + w * (n * 0.1 - 0.5),
            8.78 + 3.438 * Math.sin(n * PI * 0.1),
            t * (20.38 + 2.349 * Math.sin(n * PI * 0.1)),
          )
        B.quad(p(j, -1), p(j + 1, -1), p(j + 1, 1), p(j, 1), j % 5 ? 0xe9e3ce : 0xe0dece, 26)
        for (let q of [-1, 1]) B.tri(p(j, q), p(j + 1, q), b.xyz(x, 8.28, 19.574 * q), 0xb9b8a9, 26)
      }
      b.col(x - 6.957, 19.327, 0.07, 8.77, 0.191, 0xb9b8aa, 26)
    }
    b.doors(0, 19.28, '风 雨 操 场', 11.68, limestone, 3.965)
  }

  function roofEye(ctx) {
    const { B } = ctx,
      a = bay(ctx, 911, -385, -0.183)
    const panel = (x, z) => {
      const y = 17.5 + 13.64 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / (62 * 62)))
      return a.xyz(x, y + 0.563, z)
    }
    for (let j = 0; j < 32; j++) {
      const at = (i, q) => panel(49 * (i / 16 - 1), q * 17.963 * (1 - (i / 16 - 1) ** 2))
      for (const q of [-1, 1]) {
        B.quad(at(j, 0), at(j, q), at(j + 1, q), at(j + 1, 0), j % 3 ? 0xd0d8cc : 0xc8cdc5, 26)
        B.tube(vec(...at(j, q)), vec(...at(j + 1, q)), 0.248, 0x858e89, 26, 6)
      }
    }
    for (const t of [-1, 1])
      for (const q of [-1, 1]) {
        const foot = [t * 54.1, 0.21, q * 53.62],
          top = [t * 61.37, 30.86, q * 60.7]
        a.rod(foot, top, 0.547, white, 26, 10, 0.238)
        a.fill(foot[0], foot[2], 1.22, 1.22)
        for (let j = -1; j < 2; j++) {
          const theta = PI * 0.25 + j * 0.269
          a.rod(
            top,
            [61.903 * t * Math.cos(theta), 17.75, 61.903 * q * Math.sin(theta)],
            0.072,
            0xc8cac3,
            26,
            5,
          )
        }
      }
  }

  // The membrane hall is part of the outdoor mesh. Both ends of the
  // centre aisle are open, and the eight nets have their own collision bars.
  function tennisPavilion(ctx) {
    const { B } = ctx,
      b = bay(ctx, 171, -451, -0.16)
    const w = 40.05,
      d = 32.258,
      base = 4.78,
      sail = 0xebe9dd,
      band = 0x344e79
    hardcourt(ctx, 171, -451, -0.16, 4, 2, true)
    b.plane(0, 0.158, 0, w * 2, d * 2, 0x446995, 33)
    b.fill(0, 0, w * 2, d * 2, 'paved', 0)
    for (const q of [-1, 1]) {
      b.box(q * w, base / 2, 0, 0.24, base, 2 * d, sail, 123)
      b.box(q * w, 1.469, 0, 0.37, 2.95, 2 * d, band, 26)
      b.fill(q * w, 0, 0.27, d * 2)
      for (let side of [-1, 1]) {
        const u = side * (w * 0.5 + 1.143)
        b.box(u, base / 2, q * d, w - 2.25, base, 0.33, sail, 123)
        b.box(u, 1.483, q * d, w - 2.25, 2.965, 0.405, band, 26)
        b.fill(u, q * d, w - 2.25, 0.392)
        b.box(side * 2.278, 1.611, q * d, 0.247, 3.236, 0.597, 0x82919c, 26)
      }
      b.box(0, 3.984, q * d, 7.584, 1.614, 0.698, band)
      b.box(0, 3.761, q * (d + 3.074), 6.82, 1.091, 0.166, band, 26)
      b.sign(
        '网 球 气 膜 馆',
        0,
        3.761,
        q * (d + 3.17),
        4.924,
        0.712,
        '#f5f8ef',
        '',
        q > 0 ? 0 : PI,
      )
      b.sign(
        q > 0 ? '南门　/　出 口' : '北门　/　出 口',
        0,
        3.892,
        q * (d - 0.371),
        4.128,
        0.693,
        '#f5f8ef',
        '',
        q > 0 ? PI : 0,
      )
      b.box(0, 3.173, q * (d + 1.41), 6.77, 0.245, 3.323, sail, 26)
      b.plane(0, 0.162, q * (d + 2.763), 6.945, 5.761, 0xcdc4af, 16)
      for (const u of [-27, -9, 9, 27]) {
        b.fill(u, q * 16, 14.7, 0.12, 'building', 0.14)
        b.box(u, 3.72, q * (d - 0.255), 2.53, 0.85, 0.135, band)
        b.sign(
          '0' + ((q < 0 ? 1 : 5) + (u + 27) / 18),
          u,
          3.736,
          q * (d - 0.339),
          0.874,
          0.689,
          '#f7f8f6',
          '',
          q < 0 ? 0 : PI,
        )
      }
      for (let j = -4; j < 5; j++) {
        b.box(w * q, 3.807, j * 7.01, 0.448, 0.387, 3.664, 0xfffcea, 98)
      }
    }
    const at = (i, j) => {
      const u = (i * PI) / 32,
        v = (j * PI) / 32
      return b.xyz(
        w * Math.cos(u),
        base + 13.94 * Math.pow(Math.max(0, Math.sin(u) * Math.sin(v)), 0.896),
        d * Math.cos(v),
      )
    }
    B.layer('solid', 1400)
    for (let j = 0; j < 32; j++)
      for (let i = 0; i < 32; i++) {
        const tint =
          j === 15 || j === 16 ? 0xfcfced : [0xe6e4d8, 0xf6f3e7, 0xf0eede, 0xeeeade][i % 4]
        B.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), tint, 123)
        if (i % 4 === 0 && i) B.tube(vec(...at(i, j)), vec(...at(i, j + 1)), 0.069, 0xc7c8bd, 26, 5)
      }
    for (const m of [-1, 1]) {
      b.box(m * 35.76, 1.89, 0, 0.396, 1.279, 1.125, 0xeeeeea, 14)
      b.box(m * 35.76, 1.893, 0, 0.48, 1.064, 0.912, 0x276353, 98)
      for (let j = -2; j <= 2; j++) {
        b.box(m * 37.832, 0.544, j * 7.651, 1.22, 0.921, 4.093, 0x25467b, 26)
        b.box(m * 37.832, 1.08, j * 7.651, 1.332, 0.153, 4.094, sail, 26)
        b.fill(m * 37.832, j * 7.651, 1.081, 4.088)
      }
    }
    B.layer()
  }

  // Three OSM footprints between the two tracks are seating, not offices.
  // A ridged fabric roof spans the central two-sided bank. The north and
  // south bleachers only face the east field and are open to the sky.
  function trackStand(ctx) {
    const { B } = ctx,
      b = bay(ctx, 263.79, -277.37, -0.171)
    const bank = (origin, side, z, blocks, n, pitch) => {
      const span = blocks * pitch,
        step = 0.877,
        rise = 0.366
      b.fill(origin + side * n * step * 0.5, z, n * step, span)
      B.layer('solid', 900)
      for (let i = 0; i < n; i++) {
        const u = origin + side * step * (n - i - 0.5),
          y = 0.156 + (i + 1) * rise
        b.box(u, y * 0.5, z, step + 0.016, y, span, 0xc0bfaf, 14)
        B.layer('solid', 445)
        for (let j = 0; j < blocks; j++) {
          const row = z + pitch * (j + 0.5 - blocks * 0.5),
            color = [0x5880ad, 0x659dbb, 0x84aa84, 0x609dbb][j % 4]
          b.box(u, y + 0.091, row, 0.472, 0.16, pitch - 1.126, color, 26)
          b.box(u - side * 0.219, y + 0.268, row, 0.093, 0.257, pitch - 1.144, color, 26)
        }
        B.layer('solid', 900)
      }
      for (let j = 0; j <= blocks; j++)
        for (let q of [-1, 1]) {
          const v = z + q * span * 0.5
          if (j === 0)
            b.rod([origin, 0.68 + n * rise, v], [origin + side * step * n, 1, v], 0.048, 0x51595b)
          const u = origin + (side * step * n * j) / blocks
          b.box(
            u,
            (0.746 + (n - (n * j) / blocks) * rise) * 0.5,
            v,
            0.079,
            1 + (n - (n * j) / blocks) * rise,
            0.077,
            0x51595b,
            26,
          )
        }
    }
    for (let m of [-1, 1]) {
      bank(1.61, m, 0, 5, 12, 6.705)
      bank(4.129, 1, m * 42.18, 6, 10, 6.413)
    }
    B.layer('solid', 1410)
    b.box(1.61, 2.43, 0, 0.417, 4.96, 33.55, 0x929690, 14)
    for (let j = -2; j <= 2; j++) {
      const v = 6.404 * j
      b.col(1.612, v, 4.44, 10.803, 0.139, 0xd2d3cd, 26)
      for (let q of [-1, 1]) {
        b.rod([1.612, 7.193, v], [1.612 + q * 11.609, 9.618, v], 0.109, 0x989b9a)
        b.rod([1.612, 10.736, v], [1.612 + q * 13.34, 9.976, v], 0.085, white)
      }
    }
    // Joined saddle panels, each with a pale return lip and tension cables.
    const skin = (i, j) => {
      const u = i / 12,
        v = j / 40
      return b.xyz(
        1.61 + (u - 0.5) * 30.43,
        9.953 + 0.577 * Math.cos(TAU * u) + 0.852 * Math.cos(TAU * v * 5) + 0.93 * Math.sin(PI * u),
        (v - 0.5) * (30.64 + 4.26 * Math.sin(PI * u) ** 2),
      )
    }
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 40; j++) {
        B.quad(skin(i, j), skin(i + 1, j), skin(i + 1, j + 1), skin(i, j + 1), 0xf1f0e5, 123)
        if (j % 8 === 0) B.tube(vec(...skin(i, j)), vec(...skin(i + 1, j)), 0.068, 0xd2cfbf, 26, 6)
      }
    for (let q of [-1, 1]) {
      b.box(1.61 + q * 14.97, 9.603, 0, 0.29, 0.828, 30.93, 0xd8d9ce, 26)
      b.sign('浙 江 大 学', 1.61 + q * 15.135, 9.61, 0, 6.357, 0.661, '#164568', '', (-q * PI) / 2)
    }
    B.layer()
  }

  function sportsGrounds(ctx) {
    trackStand(ctx)
    const { football } = Campus
    const silver = bay(ctx, -338.2, -514.9, -0.449)
    for (let q of [-1, 1]) {
      football(ctx, ...silver.point(q * 36.972, 0), -0.449, 67.3, 100.1)
      for (let t of [-1, 0, 1]) silver.lamp(q * 72.86, t * 49.6, 11.17)
    }
    silver.way(-12.486, 54.458, '银泉足球场', '东场  ·  西场')
    stadium(ctx, 332.8, -286.1, -0.175, 45, 88, 0)
    const five = bay(ctx, 1073.2, -587.7, -0.166)
    // Four parallel mini-pitches and a fifth one across their north end.
    for (const side of [-1, 1])
      for (const row of [0, 1]) {
        football(ctx, ...five.point(side * 12.27, -10.97 + row * 40.87), -0.166, 21.06, 36.69, true)
      }
    football(ctx, ...five.point(-0.49, -44.224), PI / 2 - 0.166, 18.52, 38.92, true)
    for (const side of [-1, 1])
      for (const row of [-1, 0, 1]) five.lamp(side * 25.828, row * 46.81, 8.076)
    five.way(-18.41, 54.082, '五人制足球场', '东区运动场')
    // The climbing wall south of the tennis dome is open to the track.
    const w = bay(ctx, 175.1, -384.68, -0.124)
    w.plaza(0, 3.7, 48.6, 15.2, 0x7b95a1)
    const colors = [0x486179, 0x296592, 0xe0d1b5, 0xd1c1a0, 0x896947, 0xc5c6be]
    const random = rng(94016)
    for (let k = 0; k < 6; k++) {
      const u = 6.3 * (k - 2.5),
        top = k === 2 || k === 3 ? 14.228 : 11.561
      const lip = k === 1 || k === 4 ? 3.49 : 1.587
      const face = (q, y) => w.xyz(u + q * 3.15, y, (lip * Math.max(0, y - 4)) / (top - 4))
      ctx.B.quad(face(-1, 0.275), face(1, 0.275), face(1, 4), face(-1, 4), colors[k], 14)
      ctx.B.quad(face(-1, 4), face(1, 4), face(1, top), face(-1, top), colors[k], 14)
      for (const q of [-1, 1]) {
        w.rod([u + q * 3.15, 0, -0.315], [u + q * 3.15, top, lip], 0.076, 0x4c5355)
        ctx.B.tri(face(q, top), face(q, 4), w.xyz(u + q * 3.15, top, -0.331), 0x805047, 14)
      }
      for (let j = 0; j < 42; j++) {
        const y = 1 + (top - 1.32) * random()
        w.box(
          u + 5.41 * (random() - 0.5),
          y,
          0.126 + (lip * Math.max(0, y - 4)) / (top - 4),
          0.271,
          0.147,
          0.3,
          [0xc5594e, 0xe2b84e, 0x683f51, 0xe4decc][j % 4],
        )
      }
      w.fill(u, 0.283, 6.3, 1.286)
      w.box(u, top + 0.196, 1, 6.37, 0.345, 6.732, 0x878378, 26)
    }
  }

  function arena(ctx) {
    const { B, F } = ctx
    {
      const x = 911,
        z = -385,
        r = 62,
        h = 17.5
      const rim = ring(x, z, r, r, 72)
      B.band([rim], -0.14, h, white, 104, 5.2, 4)
      F.fill([rim], 'building')
      B.line(rim, h - 0.25, 1.72, 0xc8cec9, 26, true, 1.81)
      const p = (i, j) =>
        vec(
          x + r * Math.cos((i * TAU) / 72) * Math.cos((j * PI) / 22),
          h + r * 0.22 * Math.sin((j * PI) / 22),
          z + r * Math.sin((i * TAU) / 72) * Math.cos((j * PI) / 22),
        )
      for (let i = 0; i < 72; i++)
        for (let j = 0; j < 11; j++) {
          const q = p(i, j),
            v = p(i, j + 1)
          B.quad(
            q.toArray(),
            p(i + 1, j).toArray(),
            p(i + 1, j + 1).toArray(),
            v.toArray(),
            i % 2 ? 0xe6e6de : 0xd6dcd9,
            26,
          )
          if (i % 4 === 0) B.tube(q, v, 0.142, 0x8c9a9b, 26)
        }
      const b = bay(ctx, x, z)
      b.plaza(0, r + 9, 66, 18)
      b.doors(0, r + 0.3, '浙江大学体育馆', 23)
      roofEye(ctx)
      for (let s of [-1, 1]) {
        b.lamp(19 * s, r + 5, 7)
        b.lamp(45 * s, r - 13, 7)
      }
    }
    stadium(ctx, 197, -262, -0.16, 45, 88, 0)
    hardcourt(ctx, 284, -455, -0.16, 6, 3)
    trainingHall(ctx)
    allWeatherField(ctx)
    tennisPavilion(ctx)
    sportsGrounds(ctx)
    hardcourt(ctx, 364, -102, 0, 4, 2, true)
    hardcourt(ctx, 284, -84, 0, 3, 1, true)
  }
  // The two crescent plots share a road. Keep its surface and the mapped
  // shoreline visible through the openings in the paving.
  function waterfront(ctx) {
    const { B, F } = ctx
    const paving = [
      506, -186, 722, -224, 727, -206, 696, -201, 698, -197, 718, -198, 717, -186, 713, -175, 709,
      -165, 698, -154, 690, -147, 679, -142, 669, -139, 664, -160, 659, -159, 659, -129, 661, -129,
      661, -122, 664, -122, 664, -115, 668, -115, 668, -89, 652, -74, 653, -66, 650, -59, 645, -54,
      637, -52, 632, -54, 622, -46, 615, -54, 612, -60, 595, -62, 553, -85, 535, -103, 515, -133,
      505, -159,
    ]
    B.poly([paving], 0.026, 0xbfb9a9, 16)
    // Low stone wall and lights along the edge of the south belvedere. The
    // centre is deliberately open to foot traffic and the boarding position.
    const curb = [
      663, -116, 666, -114, 666, -90, 651, -75, 652, -67, 650, -60, 644, -55, 637, -54, 632, -56,
      622, -48, 616, -55, 612, -62, 594, -64,
    ]
    B.line(curb, 0.214, 0.54, limestone, 14, false, 0.418)
    for (const y of [0.55, 1.01]) B.line(curb, y, 0.067, 0x4d595a, 26, false, 0.074)
    edges(
      curb,
      (x, z, u, v, d) => {
        for (let k = 0; k < d; k += 2.14)
          B.col(x + k * u, z + k * v, 0.38, 1.03, 0.058, roof, 26, 6)
      },
      false,
    )
    F.line(curb, 0.79, 'building')
    const round = bay(ctx, 633, -71, -0.795)
    for (let i = 0; i < 20; i++) {
      const ang = PI * (0.5 + i / 20),
        theta = ang + PI * 0.05
      const pt = (a, r) => round.xyz(Math.cos(a) * r, 0.102, Math.sin(a) * r)
      B.tri(pt(ang, 0), pt(ang, 18.92), pt(theta, 18.92), i % 2 ? 0xddd2bc : 0xcac0ac, 16)
    }
    round.col(0, 0, 0.025, 0.13, 5.2, 0xc7b198, 16, 5.2, 32)
    for (let i = 0; i < 3; i++)
      B.line(
        ring(633, -71, 6.1 + i * 4.76, 6.1 + i * 4.76, 48, -0.795, PI * 0.5, PI * 1.52),
        0.116,
        0.17,
        white,
        14,
        false,
        0.038,
      )
    const edge = bay(ctx, 656, -105, -1.52)
    for (let s of [-1, 1]) {
      edge.seat(s * 6, 4)
      edge.lamp(12 * s, 5)
      edge.hedge(6.3 * s, 5.7, 9.7, 0.96, 0.84, 0x668445)
    }
    // Stepped half-round planting beds facing the Moon building and a glazed
    // footbridge above the east-west street.
    const steps = bay(ctx, 650, -203, -0.168)
    for (let s of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const arc = ring(
          650,
          -203,
          12 + k * 3.8,
          16 + k * 4.21,
          40,
          -0.168,
          s > 0 ? 0.33 : PI + 0.39,
          s > 0 ? PI - 0.23 : TAU - 0.26,
        )
        B.line(arc, 0.158, 1.08, k % 2 ? 0xb59976 : 0xe0cfb0, 16, false, 0.26)
      }
      steps.hedge(s * 38.52, -21.46, 20, 5, 0.65, 0x677d3b)
      steps.seat(s * 37, -16.04)
    }
    for (let n = 0; n < 7; n++) steps.plane(n * 1.19 - 3.5, 0.169, 0, 0.62, 9.5, white, 14)
    const link = bay(ctx, 595, -207, -0.16)
    link.box(0, 5.12, 0, 5.6, 0.54, 69, limestone, 14)
    link.box(0, 8.12, 0, 5.82, 0.52, 69, 0x78a2a4, 104)
    for (let i = -10; i <= 10; i++) {
      link.box(0, 8.46, i * 3.21, 5.84, 0.14, 0.18, white, 26)
      for (let j of [-1, 1]) link.box(j * 2.67, 6.64, i * 3.21, 0.185, 2.81, 0.23, white, 26)
    }
    for (let j of [-1, 1]) link.box(j * 2.64, 5.78, 0, 0.15, 0.72, 68, 0x41616a, 104)
    for (let v of [-24, -4, 24]) {
      link.col(0, v, 0, 4.95, 0.72, 0xd7cab2)
      link.fill(0, v, 1.5, 1.5)
    }
  }
  function theatre(ctx) {
    waterfront(ctx)
    const { B, F } = ctx,
      x = 599,
      z = -140
    const disc = (w, d) => ring(x, z, w, d, 72, 0.069)
    F.fill([disc(34, 22)], 'building')
    B.band([disc(35.7, 24.45)], -0.19, 1.93, 0x767365, 14)
    B.poly([disc(35.7, 24.45)], 1.93, 0x908c82, 14)
    B.band([disc(31.8, 21.97)], 1.91, 9.27, 0x9c7556, 104, 3.71, 2)
    B.band([disc(34.4, 23.7)], 8.7, 10.63, white, 1)
    B.poly([disc(34.44, 23.81)], 10.65, 0x484748, 25)
    B.line(disc(34.47, 23.86), 10.69, 0.46, 0xb6b7a6, 26, true, 0.38)
    // The pale metal shell has narrow standing seams and a recessed strip
    // of glass on the west side. Use the same points for both roof surfaces.
    const rim = bay(ctx, x, z, 0.069)
    const roofSample = (i, j) => {
      const u = i / 32 - 1,
        v = j / 12 - 1,
        span = Math.sqrt(Math.max(0, 1 - u * u))
      return [u * 34.14, 10.739 + 2.23 * span * span * (1 - v * v), 23.511 * span * v]
    }
    for (let i = 0; i < 64; i++) {
      for (let j = 0; j < 24; j++) {
        const a = roofSample(i, j),
          b = roofSample(i + 1, j),
          c = roofSample(i + 1, j + 1),
          d = roofSample(i, j + 1)
        const pane = i < 13 || (i < 57 && (j < 2 || j >= 22))
        B.quad(
          rim.xyz(...a),
          rim.xyz(...b),
          rim.xyz(...c),
          rim.xyz(...d),
          pane ? 0x678188 : 0xcfcac0,
          pane ? 31 : 26,
        )
        if (i && i % 2 === 0) rim.rod(a, d, pane ? 0.116 : 0.052, pane ? white : 0xaba89f, 26, 5)
        if (pane) rim.rod(a, b, 0.093, white, 26, 5)
      }
    }
    const point = (a, w, d, h) => vec(...rim.xyz(Math.cos(a) * w, h, Math.sin(a) * d))
    for (let t = 0; t < 24; t++) {
      const a = (t * TAU) / 24
      if (t !== 1 && t !== 2) {
        B.tube(
          point(a, 34.54, 23.83, 1.94),
          point(a, 32.07, 21.482, 9.47),
          0.606,
          white,
          1,
          7,
          0.506,
        )
        B.tube(point(a, 35.21, 24.23, 1.934), point(a, 35.21, 24.23, 3.06), 0.069, roof, 26)
      }
    }
    B.line(
      ring(x, z, 35.21, 24.23, 72, 0.069, 0.591, TAU + 0.252),
      3.06,
      0.096,
      roof,
      26,
      false,
      0.112,
    )
    const door = bay(ctx, 631.37, -128.34, -0.9585)
    // The two outer supports leave an uninterrupted line from the promenade.
    door.fill(0, -0.716, 10.381, 1.439)
    door.box(0, 2.12, -0.796, 10.381, 4.291, 1.602, 0x4b4440)
    door.panes(0, 0.027, 0.115, 9.991, 3.938, 8, 1, 0x415761, 0xb2a588)
    for (const s of [-1, 1]) {
      door.box(s * 5.19, 2.146, -0.172, 0.432, 4.311, 2.937, white)
      door.fill(s * 5.19, -0.172, 0.488, 2.961)
      door.box(0.234 * s, 1.517, 0.301, 0.094, 0.946, 0.081, 0xd4c4a3, 26)
      door.rod([s * 5.036, 0.116, 3.575], [s * 5.743, 4.32, 2.871], 0.198, white, 14, 7)
      door.fill(5.043 * s, 3.443, 0.42, 0.532)
    }
    door.box(0, 4.36, 1.152, 12.962, 0.361, 6.161, white)
    door.box(0, 4.675, 4.137, 12.97, 0.923, 0.312, 0x463c34)
    door.sign('紫 金 港 剧 场', 0, 4.673, 4.325, 6.198, 0.801, '#ffe7b5')
    for (let i = -4; i <= 4; i++)
      door.box(i * 1.154, 4.146, 2.35, 0.488, 0.071, 0.143, 0xffedc1, 26)
    const a = bay(ctx, 649, -249, -0.169)
    a.plaza(1, 20, 171, 35, 0xb6b39e)
    a.panes(0, 2, 1.1, 176, 17.71, 55, 5, 0x386671, 0x809496)
    for (let j = -14; j <= 14; j++) a.box(j * 6.32, 10.57, 2.53, 1.23, 21.21, 2.12, white)
    a.box(0, 20.68, 2.28, 187, 1.27, 6.62, 0xf6f4e8)
    a.doors(0, 3.11, '月 牙 楼', 22.62)
    for (let j of [-1, 1]) {
      a.box(j * 55.13, 23, -10, 30.07, 4.09, 18.31, 0xd9d7ce)
      for (let k = 0; k < 8; k++)
        a.box(j * 55.15, 25.05, -17.31 + k * 2.06, 28, 0.39, 1.28, 0x858e8b, 26)
      for (let k = 1; k <= 4; k++) a.lamp(19 * k * j, 16)
      a.hedge(j * 42, 23, 35, 5.1, 0.65, 0x768e36)
      a.seat(j * 24, 19.1)
    }
    bay(ctx, 566, -190, -0.16).way(0, 0, '小剧场', '启真湖畔')
  }
  function lotus(ctx) {
    const { B, F, G } = ctx,
      random = rng(524)
    function pad(x, z, y, r, angle, col) {
      const tile = B.tile(x, z),
        start = tile.v.length / 3
      const curl = 0.14 + 0.19 * random(),
        tilt = 0.25 * (random() - 0.5)
      B.pt(tile, x, y, z, tint(col, 0.78), 114, 0.5, 0.5)
      for (let i = 0; i <= 10; i++) {
        const theta = i * 0.608 + angle,
          u = Math.cos(theta),
          v = Math.sin(theta)
        const edge = r * (0.86 + 0.18 * random())
        B.pt(
          tile,
          x + u * edge,
          y + edge * (curl + tilt * u + 0.059 * (i % 2)),
          z + v * edge,
          tint(col, 1.02 + 0.12 * (i % 2)),
          114,
          u * 0.5 + 0.5,
          v * 0.5 + 0.5,
        )
        if (i > 0) tile.ix.push(start, start + i, start + i + 1)
      }
    }
    function blossom(x, z, y) {
      const angle = TAU * random(),
        r = 0.093 + 0.081 * random(),
        open = random()
      B.col(x, z, -0.03, y, 0.012, 0x577333, 115, 4)
      const tile = B.tile(x, z)
      const light = random() < 0.16
      B.col(x, z, y, y + r * 0.34, r * 0.23, 0xffc748, 115, 6)
      for (let i = 0; i < 11; i++) {
        const start = tile.v.length / 3,
          a = angle + 2.4 * i
        const length = r * (1.09 - i * 0.049) * (0.49 + 0.71 * open)
        const spread = r * (0.41 - i * 0.009)
        const rise = r * (1 - 0.69 * open + i * 0.045)
        const u = Math.cos(a),
          v = Math.sin(a)
        const point = (d, w, h, c) =>
          B.pt(tile, x + d * u - w * v, y + h, z + d * v + w * u, c, 115)
        point(r * 0.11, 0, 0, 0xffc2c5)
        point(length * 0.51, -spread, rise * 0.45, light ? 0xfffaf1 : 0xf383a5)
        point(length * 0.39, 0, rise * 0.28, 0xffe3dd)
        point(length * 0.51, spread, rise * 0.45, light ? 0xfffef5 : 0xffa1b3)
        point(length, 0, rise, light ? 0xffedef : 0xe65285)
        tile.ix.push(
          start,
          start + 1,
          start + 2,
          start,
          start + 2,
          start + 3,
          start + 2,
          start + 1,
          start + 4,
          start + 2,
          start + 4,
          start + 3,
        )
      }
    }
    // Clear channels between groups of raised, uneven leaves.
    B.layer('solid', 267)
    for (let [x, z, w, d] of [
      [616, -84, 82, 49],
      [694, -97, 65, 88],
      [750, 115, 102, 71],
      [774, 56, 58, 101],
      [714, 362, 56, 140],
      [75, 256, 48, 96],
      [-162, 184, 77, 42],
    ]) {
      for (let j = 0; j < Math.round(w * d * 0.8); j++) {
        const u = x + (random() - 0.5) * w,
          v = z + (random() - 0.5) * d
        if (F.at(u, v) !== 8 || G.proximity(u, v)[0] < 4) continue
        if (Math.hypot(u - 768.317, v - 69.108) < 8.18) continue
        const density =
          Math.sin(u * 0.19 + Math.cos(v * 0.34)) * Math.cos(v * 0.25) +
          0.51 * Math.sin(v * 0.67 + u * 0.52)
        if (density < -0.43 && random() < 0.85) continue
        const r = 0.17 + random() * 0.38,
          h = 0.028 + 0.385 * random() ** 2
        const col = tint(random() < 0.5 ? 0x397141 : 0x64903c, 0.82 + random() * 0.39)
        pad(u, v, h, r, random() * TAU, col)
        if (h > 0.13) B.col(u, v, -0.045, h, 0.013, 0x486334, 114, 3)
        if (random() < 0.054) blossom(u + 0.14, v - 0.11, h + 0.31 + random() * 0.47)
      }
    }
    B.layer()
  }
  function shore(ctx) {
    const { db, F, G, rnd, B } = ctx
    for (const [i, t, v] of db.grounds)
      if (t === 'water' && [7927357, 9772852, 643001090, 288875626].includes(i)) {
        for (let r of v)
          edges(r, (x, z, u, w, l) => {
            if (l < 4) return
            for (let j = 3; j < l; j += 10.2 + rnd() * 5)
              for (let s of [-1, 1]) {
                let a = x + u * j - w * s * 3,
                  b = z + w * j + u * s * 3
                if (
                  (a > 616 && a < 674 && b > -161 && b < -97) ||
                  (a > 760 && a < 806 && Math.abs(b - 77) < 13)
                )
                  continue
                if (F.at(a, b) !== 32 || !F.allows(a, b)) continue
                G.add(a, b, 7 + rnd() * 6, rnd() < 0.52 ? 0 : 6)
                G.add(a + 0.8, b - 0.9, 0.7 + rnd(), 6)
              }
          })
      }
    lotus(ctx)
    const gate = bay(ctx, 190, 814)
    for (let s of [-1, 1]) gate.trees(s * 29, -24, s * 29, -169, 9, 10.8, 0)
    for (let j of [1, -1]) bay(ctx, 1128, -241, -0.17).trees(0, 14 * j, -199, 14 * j, 8.8, 10, 1)
    bay(ctx, 48, 26).trees(-109, 11, -55, 11, 10, 11.6, 3)
    for (let x of [456, 604]) bay(ctx, x, 230).trees(0, -31, 0, 356, 10, 12, 2)
    for (let x of [-847, -732, -481, -304]) bay(ctx, x, 192).trees(0, 39, 0, 274, 12.8, 9, 0)
  }
  // The curved office tower and the L-shaped Basic Library are separate
  // mapped solids. Their common datum is the deep colonnade beside Qizhen Lake.
  function lakesideTower(ctx, a, m) {
    const { B } = ctx,
      r = a[0],
      h = m.height,
      heel = h - 6.06,
      cap = 0x495352
    const sign = Campus.exteriorSide(r)
    B.layer('solid', 1610)
    B.band(a, -0.08, heel, 0x496476, 120, 1.675, 16)
    B.poly(a, heel, cap, 26)
    B.line(r, heel - 0.13, 0.686, cap, 26, true, 0.43)
    B.line(r, h - 1.44, 1.13, cap, 26, true, 0.72)
    B.line(r, h - 1.072, 1.58, 0x93866f, 26, true, 0.113)
    const core = ring(797, -88, 12.53, 12.7, 28)
    B.poly([core], h - 1.43, 0x4f565a, 25)
    for (let j = 0; j < 14; j++) {
      const p = core.slice(j * 4, j * 4 + 2)
      B.tube(vec(p[0], h - 1.43, p[1]), vec(797, h + 0.044, -88), 0.113, cap, 26)
    }
    // Keep the crown genuinely open so the sky shows through at eye level.
    edges(r, (x, z, u, v, len, j) => {
      if (len < 1.48) return
      const b = bay(ctx, x + (u * len) / 2, z + (v * len) / 2, Math.atan2(v * sign, u * sign))
      const spine = Math.abs(u) < 0.06 || Math.abs(v) < 0.032
      if (spine) {
        b.box(0, (h - 1.33) * 0.5, 0.215, len + 0.38, h - 1.33, 0.627, 0x3d4e59, 120)
        B.quad(
          b.xyz(-len * 0.5, 0, 0.57),
          b.xyz(len * 0.5, 0, 0.57),
          b.xyz(len * 0.5, h - 1.46, 0.57),
          b.xyz(-len * 0.5, h - 1.46, 0.57),
          0x475868,
          120,
          Math.round(len / 1.04),
          18,
        )
      }
      const count = Math.max(1, Math.round(len / 5.1))
      for (let t = 0; t < count; t++) {
        const u = len * (t / count - 0.5)
        b.box(u, heel + 2.28, 0.201, 0.547, 4.96, 0.54, cap, 26)
        if ((j + t) % 2 === 0) b.rod([u, heel, 0], [u + len / count, heel + 4.587, 0], 0.112, cap)
        b.box(u, heel * 0.5, 0.288, 0.126, heel, 0.353, spine ? 0x7f8276 : 0x89928f, 26)
      }
    })
    B.layer('solid', 958)
    for (let j = 1; j < 16; j++) {
      B.line(
        r,
        (heel * j) / 16,
        0.396,
        j % 3 === 0 ? 0x90958d : 0x405560,
        26,
        true,
        j % 3 === 0 ? 0.181 : 0.092,
      )
    }
    B.layer()
    return true
  }
  function basicLibrary(ctx, a, m) {
    const { B } = ctx,
      r = a[0],
      h = m.height,
      side = Campus.exteriorSide(r)
    B.layer('solid', 1460)
    B.band(a, -0.11, h, 0x41616a, 120, 1.99, 4)
    B.poly(a, h, 0x817e75, 25)
    for (let i = 0; i < 3; i++) {
      B.line(r, h + i * 0.31, 4.61 + i * 0.72, [0x423d36, 0x8d7a61, 0x5b594c][i], 26, true, 0.36)
    }
    edges(r, (x, z, u, v, len) => {
      if (len < 4) return
      const angle = Math.atan2(side * v, side * u),
        b = bay(ctx, x + (u * len) / 2, z + (v * len) / 2, angle),
        n = Math.max(1, Math.round(len / 7.79))
      const door = ctx.site.rooms.find((t) => t[6] === 237812466)
      for (let j = 0; j < n; j++) {
        const t = len * ((j + 0.24) / n - 0.5),
          q = b.point(t, 1.07)
        if (Math.hypot(q[0] - door[2], q[1] - door[3]) < 5.348) continue
        b.box(t, h * 0.5, 1.3, 0.91, h, 1.166, 0xd4bd94)
        b.box(t, 1.062, 1.32, 1.194, 2.125, 1.411, 0xbab097, 14)
        b.box(t, h - 0.794, 1.234, 1.088, 1.531, 1.45, limestone)
        b.fill(t, 1.338, 1.18, 1.43)
        for (let k = 1; k <= 3; k++) b.box(t, (h * k) / 4, 0.45, 0.41, 0.377, 1.98, 0x474c4a, 26)
      }
      for (let k = 1; k <= 3; k++) b.box(0, (h * k) / 4, 0.24, len, 0.216, 0.593, 0x958872, 26)
    })
    const entrance = bay(ctx, 884.22, -123.86, -1.5898)
    entrance.box(0, 9.38, 1.814, 21.13, 1.961, 1.094, 0xcbb592)
    entrance.sign('浙 江 大 学 图 书 馆　基 础 馆', 0, 9.48, 2.394, 15.465, 1.446, '#383425')
    B.layer()
    return true
  }
  // Align the four U-shaped classroom buildings to their surveyed edges.
  // The south pair have a lower eaves line. Central loggias stay open below.
  const northAngle = -0.437
  function northCourt(ctx) {
    const { B, F } = ctx,
      b = bay(ctx, -256.7, -279.6, northAngle)
    b.plane(0, 0.139, -1, 20.46, 160.32, 0xc9bdac)
    b.plane(0, 0.142, 1.13, 178.83, 9.02, 0xccc5b4)
    b.fill(0, -1, 20.46, 159.11, 'paved', 0)
    b.fill(0, 1.13, 178.81, 8.98, 'paved', 0)
    for (const k of [-1, 1]) {
      b.plane(9.3 * k, 0.151, -1, 0.191, 159.41, 0x876e56, 14)
      b.plane(0, 0.155, 1.13 + k * 3.881, 178.91, 0.267, 0x95866b, 14)
      for (const v of [24, 45, 65]) {
        b.hedge(0, v * k, 1.581, 13.844, 0.416, 0x507134)
        for (let q of [-1, 1]) {
          b.hedge(q * 2.235, v * k, 1.153, 11.654, 0.375)
          b.seat(q * 4.792, v * k, (q * PI) / 2)
          b.lamp(q * 8.556, k * (v + 5.452), 4.15)
        }
      }
    }
    const center = b.point(0, 0.42)
    B.poly([ring(...center, 9.441)], 0.161, 0x998575, 14)
    B.poly([ring(...center, 8.899)], 0.169, 0xd7cbb9, 14)
    b.col(0, 0.42, 0, 0.629, 6.528, 0xa99378, 14, 6.561, 44)
    b.col(0, 0.42, 0.551, 0.733, 6.694, limestone, 14, 6.72, 44)
    b.col(0, 0.42, 0.703, 0.984, 6.314, 0x557838, 91, 6.196, 44)
    F.fill([ring(...center, 6.65)], 'building')
    B.layer('solid', 555)
    for (let j = 0; j < 40; j++) {
      const a = (j * TAU) / 40
      B.ball(
        ...b.xyz(5.75 * Math.cos(a), 1.015, 0.42 + 5.75 * Math.sin(a)),
        0.795,
        0.43,
        0.815,
        j % 4 ? 0x556f2f : 0x7e412e,
        117,
        7,
        4,
      )
    }
    for (let j = 0; j < 5; j++) {
      const a = (TAU * j) / 5
      b.col(
        2.3 * Math.cos(a),
        0.42 + 2.3 * Math.sin(a),
        0.901,
        1.31,
        1.293,
        0x7b953c,
        91,
        1.032,
        12,
      )
    }
    B.layer()
    for (let k of [-1, 1]) {
      const labels = k > 0 ? ['北一教学楼', '北二教学楼'] : ['北三教学楼', '北四教学楼']
      const p = bay(ctx, ...b.point(k * 6.21, k * 72.669), northAngle + (k < 0 ? PI : 0))
      p.way(0, 0, '段永平教学楼', '← ' + labels[0] + '　' + labels[1] + ' →', 4.634)
    }
  }
  function northPlant(ctx) {
    const b = bay(ctx, -256.7, -279.6, northAngle)
    for (const k of [-1, 1]) {
      for (let q of [24, 45, 65]) {
        for (let j of [-1, 1]) ctx.G.add(...b.point(0, k * (q + j * 3.862)), 6.455, 0, 0.214, true)
      }
    }
    ctx.G.add(...b.point(0, 0.42), 8.36, 0, 0.946, true)
    for (const [left, right, spine, z] of Object.values(northPlans)) {
      const n = left < 0 ? -1 : 1,
        u = n < 0 ? right : left
      const x = (spine + u + n * 4.03) * 0.5
      for (let i of [-1, 1]) {
        const [p, q] = b.point(x + i * 17.57, z + i * 5.69)
        if (ctx.F.at(p, q) === 32) ctx.G.add(p, q, 9.684, i > 0 ? 0 : 2)
      }
    }
  }
  const northPlans = {
    1112645053: [-91, -13, -67, -30, -60, -18.45, 21, 23],
    1112645054: [11, 93, 70, -30, -68, -19, 16, 23],
    1112645055: [-96, -12, -72, 40, 19, 62.61, 20, 22.67],
    1112645056: [17, 99, 68, 39, 17.7, 61, 20.7, 22.67],
  }
  function lectureWing(ctx, id, a) {
    const { B } = ctx,
      [left, right, spine, center, lo, hi, d0, d1] = northPlans[id],
      b = bay(ctx, -256.7, -279.6, northAngle),
      n = left < 0 ? -1 : 1,
      south = center > 0,
      w = right - left,
      u = left + w / 2,
      count = south ? 3 : 4,
      h = count * 4.291
    B.layer('solid', 1292)
    B.band(a, -0.072, 4.2, 0xcabca8, 104, 3.82, 1)
    B.band(a, 4.18, h, 0xaf5237, 101, 3.26, count - 1)
    B.poly(a, h, 0x7e7263, 25)
    const r = a[0],
      outside = Campus.exteriorSide(r)
    B.line(r, 4.18, 1.526, 0xc9b7a0, 14, true, 0.594)
    B.line(r, h + 0.092, 1.539, 0xebdcc0, 14, true, 0.741)
    B.line(r, h + 0.53, 2.019, 0x9c8c75, 14, true, 0.178)
    for (let [v, d] of [
      [lo, d0],
      [hi, d1],
    ]) {
      const high = 3.585
      b.roof(u, v, h + 0.671, w + 0.587, d + 0.28, high, 0x565655)
      if ((v === lo) === south) {
        // South-facing photovoltaic arrays on the inner classroom wings.
        const x0 = u - w * 0.335,
          x1 = u + w * 0.335
        const coord = (x, f) => b.xyz(x, h + high + 0.891 - high * f, v + f * (d + 0.28) * 0.5)
        B.quad(
          coord(x0, 0.111),
          coord(x1, 0.111),
          coord(x1, 0.852),
          coord(x0, 0.852),
          0x38618a,
          121,
          33,
          5,
        )
      }
    }
    const edge = n < 0 ? left : right,
      mid = (spine + edge) * 0.5
    bay(ctx, ...b.point(mid, (lo + hi) / 2), northAngle + PI / 2).roof(
      0,
      0,
      h + 0.613,
      hi - lo + 2,
      Math.abs(edge - spine),
      3.563,
      0x575450,
    )
    const door = ctx.site.rooms.find((r) => r[6] === id)
    const front = bay(ctx, door[2], door[3], door[4])
    front.box(0, h - 0.96, 0.89, 12.623, 2.173, 2.188, limestone)
    front.box(0, h + 0.322, 0.9, 13.28, 0.398, 2.673, white)
    front.box(0, h - 1.008, 2.084, 8.03, 1.487, 0.145, 0x914530)
    front.sign('浙江大学　' + door[1], 0, h - 0.983, 2.171, 7.387, 0.912, '#fff6d8')
    for (let q of [-1, 1]) {
      front.box(q * 5.775, h * 0.5, 0.916, 0.887, h, 1.983, limestone)
      front.fill(q * 5.775, 0.929, 0.953, 2.061)
    }
    B.layer('solid', 588)
    edges(r, (x, z, i, j, l) => {
      if (l < 11) return
      const face = bay(ctx, x + i * l * 0.5, z + j * l * 0.5, Math.atan2(j * outside, i * outside))
      const n = Math.max(3, Math.round(l / 3.26))
      for (let k = 0; k <= n; k++) {
        const t = (k / n - 0.5) * (l - 0.47)
        face.box(t, (h + 4.19) * 0.5, 0.329, k % 4 === 0 ? 1.15 : 0.555, h - 4.3, 0.79, 0xaf5136)
        if (k % 2) continue
        const p = face.point(t, 0.521)
        if (Math.hypot(p[0] - door[2], p[1] - door[3]) < 5.88) continue
        face.box(t, 2.11, 0.37, 0.61, 4.22, 0.794, 0xd0c4b0)
        face.fill(t, 0.404, 0.643, 0.87)
      }
    })
    // A glazed, elevated link closes each court above the pedestrian level.
    const linkX = (n < 0 ? right : left) + 4.03 * n
    const passage = bay(ctx, ...b.point(linkX, center), northAngle + PI / 2)
    // A walk under the gallery leads to a quiet courtyard. Keep the route
    // and the roof projection clear of street trees.
    const distance = Math.abs(spine - linkX)
    const cx = (spine + linkX) * 0.5
    b.plane(cx, 0.139, center, distance, 3.202, 0xc6bcac)
    for (let j of [-1, 1]) {
      const dx = cx + j * distance * 0.236
      b.plane(dx, 0.136, center, 2.31, 17.678, 0xc6bcac)
      b.hedge(cx, center + j * 6.92, 12.347, 1.079, 0.39)
      b.seat(cx + 3.03 * j, center + 4.986 * j, j > 0 ? PI : 0)
      b.lamp(dx - 1.951 * j, center - 3.972 * j, 3.855)
    }
    const length = hi - lo + 1.622
    passage.block(0, 0, length, 5.608, 4.37, 8.719, 0xd8b490, 104, 1, 2.13, 0x786d5d)
    passage.roof(0, 0, 8.91, length + 1, 7.207, 1.347, 0x555657)
    for (let t of [-0.239, 0, 0.239]) {
      for (let q of [-1, 1]) {
        passage.box(t * length, 2.22, q * 2.079, 0.383, 4.488, 0.366, 0xbb9a73)
        passage.fill(t * length, q * 2.079, 0.414, 0.411)
      }
    }
    B.layer()
    return true
  }
  // Yinquan. The facade lines, two northern towers, bridge and T-shaped
  // pedestrian street share the plan's local grid in tools/map.json.
  function silverStreet(ctx) {
    const { B } = ctx,
      a = -0.446,
      b = bay(ctx, -461.4, -353.4, a)
    const brickRed = 0xb36143,
      stone = 0xe3d8c4,
      shutter = 0x515b62
    // Between the dormitory courts. Paving stops at the colonnades.
    b.plaza(-44.6, -49.81, 197.2, 15.72, 0xcac0ae, 6.1)
    b.plane(-46.25, 0.137, -49.63, 13.88, 209.3, 0xd6cbb7)
    for (const side of [-1, 1]) {
      b.plane(-46.25 + side * 5.68, 0.155, -49.63, 0.284, 209.3, 0x877f6c)
      b.plane(-47.3, 0.151, -49.81 + side * 3.99, 186.8, 0.36, 0x827d76)
    }
    const tile = ring(...b.point(-46.25, -49.81), 5.125, 5.125, 54)
    B.poly([tile], 0.177, 0xb6a38d, 16)
    B.line(tile, 0.184, 0.394, 0xf0e1c0, 14, true, 0.015)
    B.line(ring(...b.point(-46.25, -49.81), 3.4, 3.4, 54), 0.186, 0.181, 0x645952, 14, true, 0.019)
    // Sheltering eaves and tapering stone piers run along the south bank.
    for (let mid of [-94.56, 0]) {
      const p = bay(ctx, ...b.point(mid, -41.49), a + PI)
      p.box(0, 3.617, 1.444, 75.76, 0.264, 3.526, 0xb05840)
      p.box(0, 3.383, 2.361, 75.74, 0.217, 1.437, shutter, 26)
      p.panes(0, 0.123, 0.243, 75.2, 3.191, 38, 1, glass, 0x55534e)
      for (let j = -6; j <= 6; j++) {
        const x = j * 5.91
        p.rod([x, 0.1, 2.647], [x + 0.456, 3.323, 2.647], 0.244, stone, 14, 6, 0.346)
        p.fill(x + 0.217, 2.623, 0.907, 0.689)
        p.box(x, 3.245, 1.789, 1.55, 0.079, 0.18, 0xffedcd, 98)
      }
    }
    for (let [x, z, q] of [
      [-119, -55, 0],
      [-66, -55, 0],
      [-20, -55, 0],
      [27, -55, 0],
      [-140, -44, PI],
      [-77, -44, PI],
      [13, -44, PI],
    ]) {
      b.seat(x, z, q)
      b.hedge(x, z + (q ? 1 : -1) * 0.871, 4.57, 0.79, 0.61)
      b.lamp(x + 2.873, z)
    }
    // Glazed upper links between the dorm wings. Leave clear space below.
    for (const [x, z, y, w] of [
      [-6.71, 0, 5.22, 58.17],
      [-80.4, 0, 5.22, 46.82],
      [-90.75, -86, 4.46, 44.73],
      [0.01, -86, 4.46, 46.06],
    ]) {
      if (z === 0) {
        const end = x + (x < -40 ? 1 : -1) * (w * 0.5 - 1.6)
        // Glazed returns at the open ends join the elevated passage to the north wing.
        const landing = x < -40 ? -11.46 : -14.58
        b.box(end, y + 1.472, landing / 2, 4.156, 3.31, -landing, 0x6d8d91, 31)
        b.box(end, y + 3.137, landing / 2, 4.278, 0.331, -landing, shutter, 26)
      }
      for (const offset of [-1, 1]) {
        const u = x + offset * (w * 0.5 - 2.214)
        for (const pos of [-1, 1]) {
          b.col(u, z + 1.657 * pos, 0, y, 0.198, stone, 14)
          b.fill(u, z + 1.657 * pos, 0.455, 0.455)
        }
      }
      b.box(x, y, z, w, 0.35, 4.2, 0x9f694e)
      b.box(x, y + 1.556, z, w, 2.76, 3.95, 0x63838b, 31)
      for (const side of [-1, 1])
        for (let j = 0; j <= 18; j++)
          b.box(x + w * (j / 18 - 0.5), y + 1.663, z + 1.983 * side, 0.123, 3.132, 0.097, stone, 26)
      b.box(x, y + 3.129, z, w, 0.35, 4.216, 0x555855, 26)
    }
    // Benches along the pocket gardens. Keep a walking corridor to the doors.
    for (let [u, v] of [
      [-2, -16],
      [-4, 17],
      [-86, 18],
      [-94, -19],
      [-2, -104],
      [-94, -107],
    ]) {
      b.hedge(u, v, 11.32, 3.117, 0.691, 0x496633)
      b.seat(u + 2.24, v + 2.292)
      b.seat(u - 2.24, v + 2.292)
    }
    // The canteen is three storeys high with long strips of glass under
    // brick screens, a glass corner and two banks of rooftop collectors.
    const dining = bay(ctx, ...b.point(120.36, 39.165), a)
    dining.plaza(0, 7.512, 65.6, 14.19, 0xcac3b7)
    dining.panes(0, 0.215, 0.083, 79.58, 3.883, 45, 1, 0x457176, shutter)
    dining.panes(0, 0.171, 4.215, 79.83, 7.879, 42, 2, 0x527481, 0x835a49)
    for (let t of [-1, 1]) {
      for (let i = 0; i < 26; i++)
        dining.box(t * (7 + i * 1.262), 8.155, 0.66, 0.583, 8.23, 1.094, brickRed, 1)
      for (let z of [-35.41, -12.12]) {
        b.box(120.21 + t * 18, 12.864, 39.165 + z, 31.64, 0.471, 18.55, 0x48545d, 26)
        for (let i = -4; i <= 4; i++)
          b.box(120.21 + t * 18 + i * 3.492, 13.156, 39.165 + z, 3.327, 0.141, 18.101, 0x263e4d, 31)
      }
    }
    dining.doors(0, 0.82, '银 泉 餐 厅', 13.08, stone)
    dining.way(13.692, 6.145, '银泉学园', '← 学生服务中心', 4.437)
    const office = bay(ctx, ...b.point(58.05, -121.52), a + PI / 2)
    office.panes(0, 0.156, 0.147, 45.31, 3.815, 23, 1)
    office.doors(-2, 0.313, '学生服务中心', 12.1, stone, 3.924)
    for (let j = -8; j <= 8; j++)
      office.box(j * 2.635, 10.264, 0.381, 0.542, 12.058, 0.855, 0xbb6144)
    const lounge = bay(ctx, ...b.point(71.3, -81.117), a + PI / 2)
    lounge.panes(0, 0.196, 0.234, 33.677, 3.774, 17, 1)
    lounge.box(0, 4.331, 1.497, 34.252, 0.342, 3.632, stone)
    for (let j = -3; j <= 3; j++) lounge.col(j * 5.249, 2.712, 0, 4.435, 0.215, stone, 14)
    b.way(-138.711, -55.72, '银泉学园', '← 河桥　　学生街 →', 4.441)
    b.way(22.445, -44.92, '银泉学园', '← 宿舍　　餐厅 →', 4.152)
  }
  function silverPlant(ctx) {
    const b = bay(ctx, -461.4, -353.4, -0.446)
    for (const [x, z] of [
      [-16, -19],
      [10, -17],
      [-18, 22],
      [6, 15],
      [-116, 17],
      [-77, 18],
      [-106, -20],
      [-90, -16],
      [-141, -85],
      [-146, -68],
      [-162, -38],
      [-164, -17],
      [-132, -119],
    ]) {
      if (ctx.F.at(...b.point(x, z)) === 32) ctx.G.add(...b.point(x, z), 7.938, 3)
    }
    b.trees(59, -92, 59, -31, 9.21, 8.92, 0)
    b.trees(72, -35, 72, 39, 8.74, 9.137, 0)
  }

  // The upper floors bridge the cultural walk, but only the ground wings
  // generated from the footprints can block a person on the pavement.
  function eastBlock(ctx, id, outline, height) {
    const { B, F } = ctx,
      wings = ctx.db.wings?.[id]
    if (!wings) return false
    const tone = id === 161393066 ? 0xd7d1bd : id === 161325385 ? 0xe6decd : 0xe0e1d7
    const sill = 0xb8bcb2,
      hall = 9.828
    B.layer('solid', 1410)
    B.band(outline, hall, height, tone, 104, 3.485, height > 15 ? 2 : 1)
    B.poly(outline, hall, white, 14)
    B.poly(outline, height, 0x989c97, 25)
    for (let loop of outline) {
      B.line(loop, height - 0.117, 0.844, white, 1, true, 0.751)
      B.line(loop, hall, 0.748, sill, 14, true, 0.277)
      if (height > 15) B.line(loop, (hall + height) * 0.5, 0.726, white, 14, true, 0.403)
    }
    for (const shape of wings) {
      F.fill(shape, 'building', 0.37)
      B.band(shape, -0.175, hall, tone, 104, 3.49, 2)
      B.layer('solid', 525)
      for (const line of shape) {
        B.line(line, 4.92, 0.917, white, 14, true, 0.527)
        B.line(line, 0.31, 0.537, sill, 14, true, 0.689)
        edges(line, (x, z, u, v, l) => {
          if (l < 14) return
          const f = bay(ctx, x, z, Math.atan2(v, u)),
            n = Math.round(l / 7.149)
          for (let j = 0; j < n; j++)
            f.box(((j + 0.5) * l) / n, hall * 0.5, 0, 0.339, hall, 0.832, white)
          f.box(l * 0.5, 8.871, 0, l, 0.166, 1.561, 0xc2c7c5, 26)
        })
      }
    }
    B.layer()
    return true
  }

  function watersideHall(ctx, shape) {
    const { B } = ctx
    const metal = 0xadbabb,
      ivory = 0xece7d6,
      rim = 0xa5a091
    B.layer('solid', 1320)
    B.band(shape, -0.15, 0.72, rim, 14)
    B.band(shape, 0.72, 5.92, 0x415a63, 31)
    B.band(shape, 5.92, 7.034, metal, 26)
    B.poly(shape, 7.034, 0x889493, 25)
    for (const r of shape) {
      for (const y of [0.717, 3.915, 6.36, 7.12]) B.line(r, y, 0.459, ivory, 1, true, 0.213)
      edges(r, (x, z, u, v, len) => {
        const f = bay(ctx, x, z, Math.atan2(v, u)),
          n = Math.ceil(len / 2.54)
        for (let j = 0; j < n; j++) f.box((j * len) / n, 3.331, 0, 0.154, 5.488, 0.472, ivory)
      })
    }
    // Tilted oval recessed into a pale metal surround. Sweep a separate
    // skirt into the wider roof that joins East 1 above the shoreline.
    const b = bay(ctx, 817.67, 100.132, -0.622)
    const n = 64,
      curve = (i, rise, rx, rz, skew = 0) => {
        const a = (i * TAU) / n
        return b.xyz(rx * Math.cos(a), rise + 0.347 * Math.cos(a), rz * Math.sin(a) + skew)
      }
    const shell = (i, j) =>
      curve(
        i,
        ...[
          [7.624, 25.207, 20.07, -1.408],
          [9.742, 23.1, 15.117, -0.447],
          [10.27, 22.443, 12.878],
          [10.304, 21.849, 12.435],
          [9.854, 21.757, 12.379],
        ][j],
      )
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 4; j++)
        B.quad(
          shell(i, j),
          shell(i + 1, j),
          shell(i + 1, j + 1),
          shell(i, j + 1),
          [metal, 0xbac6c6, ivory, 0x717979][j],
          26,
        )
      const lower = (j) => curve(j, 6.355, 25.207, 20.07, -1.408)
      B.quad(lower(i), lower(i + 1), shell(i + 1, 0), shell(i, 0), 0xddddcc, 26)
      B.tri(b.xyz(0, 6.36, 0), lower(i), lower(i + 1), 0xbfc2bd, 14)
      B.tri(b.xyz(0, 9.969, 0), shell(i, 4), shell(i + 1, 4), 0x465153, 25)
      B.tube(vec(...shell(i, 2)), vec(...shell(i + 1, 2)), 0.152, ivory, 26, 6)
      if (i % 2 === 0) B.tube(vec(...shell(i, 0)), vec(...shell(i, 2)), 0.046, 0xe3e0cd, 26, 4)
    }
    for (let j = -9; j <= 9; j++) {
      const u = j * 2.117,
        wide = 12.3 * Math.sqrt(1 - (u / 21.757) ** 2)
      b.box(u, 10.021 + (0.347 * u) / 21.757, 0, 0.092, 0.103, wide * 2, 0x555e60, 26)
    }
    const f = bay(ctx, 840.39, 102.12, -1.4627)
    f.plaza(0, 10.551, 11.51, 19.11, 0xc6c7bb, 2.8)
    f.doors(0, 0.447, '临水报告厅', 8.36, ivory, 4.177)
    f.box(0, 3.526, 0.862, 7.265, 0.824, 0.176, 0x314c56)
    f.sign('咏　曼　阁', 0, 3.521, 1.008, 2.961, 0.542, '#fbe5ad')
    f.way(-6.874, 10.151, '东一教学楼', '启真湖　→')
    f.seat(6.51, 6.251)
    B.layer()
    return true
  }

  function lectureSpine(ctx) {
    const { B, site } = ctx,
      b = bay(ctx, 915.82, 0),
      ivory = 0xf5eddb,
      jade = 0x407770,
      steel = 0x637372
    // Clear width is maintained across the two older links and all four
    // ground-floor openings. The canal lies to the south of the apron.
    b.plaza(0, 206.967, 17.342, 451.52, 0xc9beae, 3.93)
    b.plane(0, 0.129, 211, 5.012, 448.07, 0x8d9088, 14)
    for (const s of [-1, 1]) b.plane(2.34 * s, 0.145, 211, 0.158, 448.06, 0xf2c652)
    const span = 431.31,
      start = -4.05,
      n = 52,
      d = span / n
    const roof = (x, z) =>
      b.xyz(x, 8.666 + 0.842 * Math.cos(((z + 1) * TAU) / 39.24) - 0.0042 * x * x, z)
    const point = (x, z) => vec(...roof(x, z))
    b.box(0, 4.442, start + span * 0.5, 12.56, 0.411, span, 0xc0bbb0, 14)
    for (const q of [-1, 1]) {
      b.box(6.261 * q, 4.471, start + span * 0.5, 0.276, 0.614, span, white)
      for (const h of [4.97, 5.337, 5.692])
        b.box(6.261 * q, h, start + span * 0.5, 0.061, 0.071, span, steel, 26)
    }
    for (let j = 0; j < n * 2; j++) {
      const a = start + j * d * 0.5,
        e = a + d * 0.5
      for (const side of [-1, 1]) {
        const x = side * 7.591
        B.quad(roof(0, a), roof(x, a), roof(x, e), roof(0, e), j % 2 ? 0xcddbd6 : 0xd8e0df, 26)
        B.tube(point(x, a), point(x, e), 0.224, ivory, 26, 6)
        B.tube(point(0.79 * side, a), point(0.79 * side, e), 0.061, steel, 26, 4)
        b.box(side * 6.242, 5.127, a, 0.082, 1.198, 0.085, steel, 26)
      }
      B.tube(point(-7.28, a), point(7.28, a), 0.129, steel, 26, 5)
    }
    for (let j = 0; j <= n; j++) {
      const z = start + j * d
      for (const s of [-1, 1]) {
        const x = s * 5.65
        b.box(x, 2.181, z, 0.418, 4.381, 0.47, ivory)
        b.box(x, 0.487, z, 0.533, 0.879, 0.548, 0x8c8a81, 14)
        b.fill(x, z, 0.575, 0.581)
        b.rod([x, 4.562, z], [x, roof(x, z)[1], z], 0.129, steel)
        b.rod([x, 6.844, z], [x * 0.87, roof(0.87 * x, z)[1], z], 0.112, ivory)
        b.rod([x, 3.052, z], [x * 0.76, 4.188, z], 0.111, ivory)
      }
      b.box(0, 4.199, z, 8.584, 0.17, 0.249, 0xc3bcab, 26)
      b.box(0, 4.073, z, 2.791, 0.091, 0.167, 0xffeed2, 98)
    }
    // The glass bays alternate between the sides of the central walk.
    // Categories come from the university's account of the 2021 walk.
    const labels = [
      '阅读角',
      '创意工坊',
      '公益空间',
      '光影展',
      '咖啡吧',
      '面包房',
      '科技体验',
      '交流空间',
      '茶饮',
      '艺术工坊',
    ]
    const seats = []
    B.layer('solid', 327)
    for (const [i, z] of [
      14, 32, 48, 65, 89, 103, 121, 142, 161, 185, 201, 223, 243, 264, 282, 311, 326, 355, 380, 407,
    ].entries()) {
      const q = i % 2 ? -1 : 1,
        tone = [0x386360, 0x8d5436, 0x395c74, 0x885554][i % 4]
      const f = bay(ctx, 915.82 + q * 8.427, z, q * PI * 0.5)
      f.box(0, 1.992, 0, 7.75, 3.787, 0.252, tone)
      f.box(0, 3.929, 1.168, 7.838, 0.126, 2.833, white)
      f.box(0, 3.396, 2.494, 7.594, 0.739, 0.228, tone)
      f.sign(labels[i % 10], 0, 3.38, 2.632, 2.996, 0.54, '#fff2cb', '', 0, 'sans')
      for (let t of [-1, 1]) {
        f.box(t * 3.767, 1.691, 1.219, 0.125, 3.214, 2.528, 0x427178, 31)
        f.box(t * 2.329, 0.634, 2.223, 2.813, 1.175, 0.488, 0xcfa475, 23)
        f.box(t * 2.329, 1.251, 2.223, 2.912, 0.104, 0.708, ivory)
        f.box(t * 3.694, 1.601, 2.498, 0.142, 3.223, 0.113, steel, 26)
        f.box(t * 1.309, 2.973, 1.936, 1.787, 0.071, 0.139, 0xffe2a2, 98)
      }
      f.fill(0, 1.11, 7.742, 2.524)
      for (let k = 0; k < 2; k++) {
        const y = 1.301 + 0.701 * k
        f.box(0, y, 0.431, 6.721, 0.077, 0.494, ivory)
        for (let m = -4; m <= 4; m++) {
          const h = 0.194 + 0.153 * Math.sin(i + m * 1.368)
          f.box(
            m * 0.667,
            y + h * 0.5 + 0.044,
            0.433,
            0.424,
            h,
            0.308,
            [0xc4a15c, 0xc18056, 0xe4dcb2, 0x899f9b][(i + m + 4) % 4],
          )
        }
      }
      if (i % 5 === 0) {
        const x = -q * 4.178
        b.box(x, 0.905, z, 0.896, 0.093, 2.476, 0xb28251, 23)
        for (let s of [-1, 1]) {
          b.box(x, 0.513, z + 0.842 * s, 0.579, 0.711, 0.128, steel, 26)
          b.box(x + q * 0.933, 0.523, z + 0.46 * s, 0.464, 0.173, 0.594, 0xb87946, 23)
          b.col(x + q * 0.933, z + 0.46 * s, 0.154, 0.483, 0.082, steel, 26)
          b.box(x, 0.959, z + 0.46 * s, 0.479, 0.029, 0.48, ivory)
          seats.push([...b.point(x + q * 0.933, z + 0.46 * s), ...b.point(x, z + 0.46 * s)])
        }
        b.fill(x + q * 0.381, z, 1.548, 2.459)
      }
    }
    B.layer()
    site.readingGarden = {
      seats,
      radius: 3.7,
      height: 1.016,
      station: site.chapters.length + site.places.findIndex((p) => p[0] === '东教文化长廊北口'),
    }
    for (const [z, title] of [
      [4, '东一'],
      [107, '东二'],
      [242, '东三'],
      [403, '东四'],
    ]) {
      b.box(0, 3.66, z, 5.839, 0.821, 0.178, jade)
      for (const s of [-1, 1])
        b.sign(
          title + '　·　学生文化长廊',
          0,
          3.677,
          z + 0.126 * s,
          4.936,
          0.474,
          '#fff2d3',
          '',
          s === 1 ? 0 : PI,
          'sans',
        )
    }
    for (let j = 0; j < 5; j++) b.lamp((j % 2 ? -1 : 1) * 7.274, 66.237 + j * 79.624, 3.81)
  }
  function studentCanteen(ctx, a) {
    const { B } = ctx,
      b = bay(ctx, 478.75, -553.28, -0.1577)
    const ivory = 0xefead9,
      green = 0x639e9a,
      slate = 0x536269
    Campus.dining.shell(ctx, a, 3, 12.45)
    B.layer('solid', 1320)
    // Main doors sit on the 111 m frontage. The covered pedestrian area is
    // kept free of posts in the centre and aligned to the same garden axis.
    b.panes(0, 0.407, 4.282, 109.973, 3.494, 54, 1, 0x425d61, 0x8b958b)
    b.panes(-48.984, 0.407, 0.28, 12.03, 3.594, 6, 1, 0x425d61, 0x8b958b)
    b.panes(30.57, 0.407, 0.28, 48.86, 3.594, 24, 1, 0x425d61, 0x8b958b)
    b.plaza(0, 8.95, 110.872, 16.19, 0xccbfac, 4.18)
    const profile = (v) => 6.231 + 0.927 * Math.sin((PI * (v + 0.25)) / 9.122)
    for (let j = 0; j < 8; j++) {
      const v = j * 1.129 - 0.174,
        r = v + 1.129
      B.quad(
        b.xyz(-55.643, profile(v), v),
        b.xyz(55.643, profile(v), v),
        b.xyz(55.643, profile(r), r),
        b.xyz(-55.643, profile(r), r),
        tint(green, 1 - 0.051 * (j % 2)),
        31,
      )
      b.box(0, profile(v), v, 111.758, 0.136, 0.149, ivory, 26)
    }
    for (let j = -9; j <= 9; j++) {
      const x = j * 6.138
      for (let k = 0; k < 4; k++) {
        const v = k * 2.258 - 0.174,
          r = v + 2.258
        b.rod([x, profile(v) + 0.103, v], [x, profile(r) + 0.103, r], 0.107, ivory)
      }
      if (j >= -6 && j <= 0 && j % 2 === 0) continue
      b.col(x, 7.379, 0.179, profile(7.379), 0.255, ivory, 26)
      b.col(x, 7.379, 0.086, 0.936, 0.369, 0x877f73, 14)
      b.fill(x, 7.379, 0.736, 0.749)
      for (const q of [-1, 1]) b.rod([x, 4.257, 7.379], [x + q * 1.839, 5.965, 7.379], 0.105, ivory)
      b.box(x, 4.039, 0.964, 0.644, 8.099, 0.936, ivory)
      b.fill(x, 0.964, 0.644, 0.936)
      b.box(x - 3.016, 6.314, 4.563, 2.877, 0.113, 0.414, 0xffeecc, 98)
    }
    for (let k = -4; k <= 4; k++) {
      if (k >= -3 && k <= 0) continue
      const x = k * 12.276
      b.box(x, 2.124, 0.975, 5.197, 3.984, 0.19, 0x204551, 31)
      for (let j = -2; j <= 2; j++) {
        b.box(x + j * 1.289, 2.129, 1.094, 0.114, 4.09, 0.116, 0xa8b7b3, 26)
        b.box(x + j * 1.289 + 0.178, 1.384, 1.153, 0.081, 0.552, 0.096, 0xadc7c1, 26)
      }
      b.box(x, 3.464, 1.094, 5.271, 0.087, 0.237, ivory, 26)
      b.fill(x, 0.875, 5.493, 1.371)
      b.stairs(x, 1.02, 6.263, 3)
    }
    b.box(0, 6.194, 8.707, 111.883, 0.677, 0.521, ivory)
    b.box(0, 5.91, 8.786, 111.919, 0.173, 0.592, slate, 26)
    b.box(0, 6.823, 8.94, 19.84, 2.347, 0.817, 0x315d54)
    b.box(0, 8.061, 8.921, 20.128, 0.182, 1.126, 0xc5984f, 26)
    b.sign('学 生 大 食 堂', 0, 6.84, 9.402, 12.558, 1.738, '#ffe6a6')
    for (let s of [-1, 1]) {
      b.way(s * 36.853, 15.862, '学生大食堂', s < 0 ? '休闲餐厅' : '紫金港校区', 3.984)
      b.seat(s * 32.578, 14.479)
      b.seat(s * 41.661, 14.479)
    }
    // Roof collectors in four banks, the western service bay and the
    // square glazed rooflight over the east half of the dining hall.
    B.layer('solid', 739)
    b.box(-49.948, 12.553, -43.133, 42.755, 0.467, 57.449, 0x666d70, 25)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 12; j++) {
        const u = -68.261 + j * 3.246,
          v = -18.935 - 12.164 * i
        b.box(u, 13.216, v, 3.227, 0.422, 8.468, 0xc2c6c1, 26)
        b.box(u, 13.491, v, 3.036, 0.224, 8.278, 0x556873, 31)
        for (let k = -1; k <= 1; k++)
          b.box(u, 13.642, v + k * 2.058, 3.094, 0.082, 0.11, 0xaababc, 26)
      }
    b.box(-8.851, 12.713, -36.63, 25.443, 0.64, 33.59, 0x444e47, 25)
    b.box(23.494, 13.137, -30.158, 30.077, 1.537, 41.493, 0x7d837f, 25)
    const apex = b.xyz(24, 17.378, -29.872)
    const corners = [
      [-7, -7],
      [-7, 7],
      [7, 7],
      [7, -7],
    ].map(([x, z]) => b.xyz(24 + x, 13.968, -29.872 + z))
    for (let j = 0; j < 4; j++) {
      B.tri(apex, corners[j], corners[(j + 1) % 4], j % 2 ? 0x69a5ab : 0x599794, 31)
      B.tube(vec(...apex), vec(...corners[j]), 0.166, ivory, 26, 6)
    }
    B.layer()
    return true
  }

  function alumniCentre(ctx, a) {
    const { B } = ctx,
      b = bay(ctx, 826.41, 498.48),
      stone = 0xd2c1ac,
      metal = 0x616961
    // The narrower wing by the sports lawn and the rectangular main hall
    // share a plinth between two channels. Keep both waterways intact.
    B.layer('solid', 1200)
    B.band(a, -0.093, 13.647, stone, 104, 4.821, 3)
    B.poly(a, 13.647, 0xa6a29a, 25)
    for (const y of [0.716, 4.47, 8.947, 13.633]) B.line(a[0], y, 1.158, white, 1, true, 0.497)
    b.box(35.442, 13.78, -11.391, 26.457, 0.558, 10.784, 0x556956, 25)
    for (let q of [-1, 1])
      b.box(35.442, 14.069, -11.391 + q * 5.422, 26.772, 0.519, 0.511, 0xbebaab, 14)
    b.panes(0, 0.516, 0.346, 20.199, 12.492, 8, 3, 0x48565b, white)
    b.panes(35.448, 0.553, 0.574, 44.763, 12.468, 21, 3, 0x47616a, 0x978d79)
    b.plaza(0, 22.256, 15.363, 42.435, 0xc8bca5, 3.674)
    b.plane(0, 0.143, 22.506, 8.701, 42.46, 0xbbb3a9, 14)
    for (let s of [-1, 1]) {
      b.box(s * 8.921, 6.977, 1.391, 1.498, 13.568, 3.111, white)
      b.fill(s * 8.921, 1.391, 1.498, 3.111)
      b.box(s * 7.523, 0.366, 12.692, 0.572, 0.541, 19.479, 0x909081, 14)
      b.fill(s * 7.523, 12.692, 0.597, 19.479)
      b.plane(s * 4.318, 0.147, 22.749, 0.151, 42.139, 0x726b60, 14)
      for (const z of [6.242, 13.923, 21.461]) {
        b.box(s * 7.523, 0.777, z, 0.736, 0.421, 0.737, stone)
        b.box(s * 7.523, 1.177, z, 0.48, 0.433, 0.487, 0xffebb3, 98)
      }
      b.seat(s * 6.443, 34.593, s * PI * 0.5)
      b.lamp(s * 6.869, 39.106, 4.665)
    }
    b.doors(0, 0.877, '浙江大学校友活动中心', 11.271, white, 4.58)
    b.box(0, 9.845, 1.596, 11.193, 2.283, 0.636, 0x745744)
    b.sign('李 摩 西 楼', 0, 9.867, 1.984, 8.937, 1.594, '#ffe9b0')
    for (let j = 0; j <= 9; j++)
      b.box(14.532 + j * 4.678, 6.847, 1.086, 0.463, 13.319, 1.973, white)
    b.fill(35.476, 1.134, 43.207, 1.84)
    B.layer()
    return true
  }

  function west(ctx) {
    Campus.artMuseum(ctx)
    const m = bay(ctx, -21, 632)
    m.way(35, -9, '文科组团', '澄月园区  →')

    for (const [x, z, a, label] of [
      [-707, -275, 2.69, '银泉学园'],
      [124, -676, -0.168, '蓝田学园'],
      [-834, 390, -0.01, '玉湖学园'],
      [792, 68, -1.5, '启真湖'],
      [69, 137, 0, '中心湖'],
      [171, -213, -0.16, '西田径场'],
    ]) {
      const b = bay(ctx, x, z, a)
      b.way(3, 4, label)
      b.seat(-4, 4)
    }
    // Blue cycle path, zebra crossings and yellow centre dashes near the lakeside road.
    const v = [214, 793, 215, 718, 193, 630, 157, 502, 137, 362, 131, 271, 129, 140]
    Campus.routeLine(ctx.B, v, 3.53, 0.119, 0x5298b8, 13)
    ctx.F.line(v, 3.72, 'paved')
    for (let j = -6; j <= 6; j++) bay(ctx, 192, 679).plane(j * 1.45, 0.16, 0, 0.54, 4.31, white, 14)
  }
  const classic = new Set([
    161325315, 161325385, 161393058, 161393066, 232500019, 232500959, 411343683,
  ])
  Campus.compose({
    skip: [
      703249690, 703249691, 703249692, 703249693, 703249694, 703249695, 703249696, 703249697,
      703249698, 1122111924, 306107369, 529029530, 1208408934, 519369434, 161417065, 322445520,
      161417081, 252088095, 232499325, 478006669, 255623996, 478006668,
    ],
    // The surveyed outer areas below already contain individually mapped
    // pitches. Avoid drawing a second set of hoops through our stands.
    skipGround: [
      817997264, 817997265, 817997266, 817997267, 817997268, 817997269, 817997270, 817997271,
      817997272, 817997273, 817997274, 817997275, 817997276, 817997277, 817997278, 817997279,
      817997280,
    ],
    fence: [0x9f604b, 0xe7decd, 0x364e57],
    sightlines: [
      [-36.12, 595.051, 5.337, 60.342, 0.009],
      [1040.08, -113, 9.8, 108, 0],
      [1071, -113.81, 84, 7.25, 0],
      // Keep the three portals and the view from the central gate to
      // the glass arch free. Trees either side are planted in haina.js.
      [-513.91, 444.6, 24.86, 107.4, 1.1287],
      [-554.46, 463.81, 56.41, 19.7, 1.1287],
      [742.91, -353.65, 24.41, 53.241, -0.146],
      [764.58, -382.79, 31.321, 6.451, -0.298],
      [784.705, -226.87, 108.216, 15.849, -0.182],
      [802.819, -250.961, 38.195, 6.35, -0.197],
      [713.789, 241.79, 16.463, 9.124, 0.25],
      [60.61, 73.371, 120.47, 9.619, 0],
      [58.19, 57.715, 12.52, 36.818, 0],
      [74.29, 78.11, 11.34, 55.393, 0],
      [143.431, -37, 72.818, 34.627, 0],
      [-5.523, -37, 20.143, 11.876, 0],
      [58, 22, 39.82, 15.86, 0],
      [-16, -1, 17.2, 86, 0],
      [-16, -37, 11.3, 24, 0],
      [-16, 28, 51.6, 31, 0],
      [826.41, 521.81, 21.137, 47.681, 0],
      [471.13, -537.397, 134.19, 37.135, -0.1577],
      [915.82, 207.6, 19.92, 453.6, 0],
      [833.11, 119.63, 53.511, 10.25, -0.511],
      [856.76, 100, 17, 41, 0.011],
      [176, -373, 47, 27, -0.124],
      [265, -276, 28, 125, -0.171],
      [1070, -369, 18, 27, -0.168],
      [-522.45, -379.08, 209, 16, -0.446],
      [-467.72, -350.38, 65, 9, -0.446],
      [-532.67, -319.32, 57, 9, -0.446],
      [-580.6, -391.73, 49, 9, -0.446],
      [-498.5, -430.99, 50, 9, -0.446],
      [-330, -358, 14, 31, -0.446],
      [-382.2, 76, 9.3, 165],
      [-376, 101.5, 96, 7.21],
      [-329.7, 132, 5.44, 93],
      [-291, 101.5, 44.53, 4.49],
    ],
    clear: [
      [518.47, 71.48, 10.625, 33.6, -0.01306],
      [-36.308, 578.149, 50.144, 91.39, 0.009],
      [1065, -110.6, 98.02, 85.181],
      [64.427, 75.29, 109.648, 49.717, 0],
      [197, -259, 120, 190, -0.16],
      [332.8, -286.1, 111, 190, -0.175],
      [171, -451, 84, 66, -0.16],
      [1073.2, -587.7, 53, 110, -0.166],
      [-338.2, -514.9, 152, 112, -0.449],
      [296, -450, 140, 111, -0.16],
      [991, -584, 96, 118, -0.17],
      [191, 805, 97, 113],
      [-16, -20, 30, 22],
      [-18, 89, 76, 89],
      [696, 129, 133, 438],
      [666, 539, 244, 138],
      [646, -219, 158, 58, -0.17],
      [908, -370, 148, 164],
      [896, -527, 114, 142],
      [180, 563, 54, 260, -0.19],
      [410, -457, 141, 122],
      [612, -150, 215, 186],
      [910, 50, 194, 68],
      [-256.7, -279.6, 208, 174, northAngle],
      [892, -124, 18, 19.2],
      [-797, 602, 96, 30],
      [-374, 65, 190, 204],
      [-322, 163, 32, 26],
      [-740, 569, 31, 33],
    ],
    build(ctx) {
      portal(ctx)
      lecture(ctx)
      academyCourts(ctx)
      libraryHall(ctx)
      theatre(ctx)
      arena(ctx)
      west(ctx)
      lectureSpine(ctx)
      silverStreet(ctx)
      northCourt(ctx)
      Campus.qizhenLake(ctx)
      Campus.haina.court(ctx)
      Campus.research.court(ctx)
      Campus.humanities.court(ctx)
      Campus.dining.build(ctx)
    },
    plant(ctx) {
      shore(ctx)
      northPlant(ctx)
      silverPlant(ctx)
      Campus.artGarden(ctx)
      Campus.haina.garden(ctx)
      Campus.research.garden(ctx)
      Campus.mengHall.plant(ctx)
      Campus.humanities.plant(ctx)
    },
    doorway: (ctx, r) =>
      Campus.agriculture.doorway(ctx, r) ||
      Campus.humanities.wingDoor(ctx, r) ||
      Campus.haina.facultyDoor(ctx, r) ||
      Campus.mengHall.doorway(ctx, r),
    courts: new Set([703251462]),
    passage: (ctx, id, a, h) =>
      id === 1462552361 ||
      Campus.weixueBridge(ctx, id) ||
      Campus.mengHall.passage(ctx, id) ||
      eastBlock(ctx, id, a, h),
    links: new Set([
      306107353, 306107354, 306107356, 306107357, 306107358, 306107359, 306107349, 306107350,
      306107365, 306107366, 306107372, 306107373, 306107375, 306107376, 306107906,
    ]),
    drawBlock(ctx, id, a, m) {
      if (Campus.research.wing(ctx, id, a, m)) return true
      if (Campus.agriculture.block(ctx, id, a)) return true
      if (Campus.haina.wing(ctx, id, a, m)) return true
      if (Campus.humanities.building(ctx, id, a, m)) return true
      if (id === 322644189) return true // The mapped hull stays solid. See museum.js.
      if (id === 20577586 || id === 1112646412)
        return facade(ctx, id, a, m.height, m.count, 0xad573e, 101, 3.02)
      if (id === 161322492) return studentCanteen(ctx, a)
      if (id === 411343689) return alumniCentre(ctx, a)
      if (id === 161325273) return watersideHall(ctx, a)
      if (id === 519369449) return natatorium(ctx, a)
      if (northPlans[id]) return lectureWing(ctx, id, a)
      if (id === 161324040) return lakesideTower(ctx, a, m)
      if (id === 237812466) return basicLibrary(ctx, a, m)
      if (id === 237808500) {
        const { B } = ctx
        // The west arm is a low, stepped gallery below the oval roof.
        B.band(a, -0.12, 5.18, white, 104, 3.18, 1)
        B.poly(a, 5.21, 0xb1a899, 25)
        B.line(a[0], 5.44, 0.47, limestone, 14, true, 0.55)
        for (let i = 0; i < 5; i++) {
          const row = ring(607, -177, 71 - i * 1.86, 76 - i * 1.93, 38, 0.08, 1.59, 2.99)
          B.line(row, 5.9 + i * 0.17, 1.77, i % 2 ? 0xbaaa98 : 0xd6c8af, 16, false, 1.49)
        }
        return true
      }
      if (m.house || !m.central || m.base || m.height < 7) return false
      const [x, z] = Campus.footprint(a[0])
      if (classic.has(id)) return facade(ctx, id, a, m.height, m.count, white, 104, 3.1)
      if (x < -270 || z > 480 || z < -545)
        return facade(
          ctx,
          id,
          a,
          m.height,
          m.count,
          [0xad6046, 0xb66d51, 0xcca07f, 0xc4a387, 0x9a5345][id % 5],
          id % 2 ? 100 : 102,
        )
      return facade(ctx, id, a, m.height, m.count, id % 2 ? 0xc9c5b8 : 0xcfcfc6, 104)
    },
  })
})()
