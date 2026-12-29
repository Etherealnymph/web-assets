/* 玉泉文物教学建筑群。Local coordinates follow the entrance to each block.
 * The campus history identifies the gabled hips and doves on nos. 1 and 2,
 * and the different four-way crowns on nos. 3 and 4. See SOURCES.md. */
;(() => {
  const { PI, bay, vec, tint } = Campus
  const tile = 0x454341,
    edge = 0x63605b,
    soffit = 0x46342a,
    stone = 0xd6cfc0,
    bronze = 0x9e7542
  function ornament(B, b, u, v, y, k, turn, raised) {
    const co = Math.cos(turn),
      si = Math.sin(turn)
    const p = (x, h, z = 0) =>
      b.xyz(u + (x * co - z * si) * k, y + h * k, v + (x * si + z * co) * k)
    const white = 0xe2ded1
    B.ball(...p(0, 0.341), k * 0.393, k * 0.242, k * 0.239, white, 1, 8, 5)
    B.ball(...p(0.327, 0.547), k * 0.148, k * 0.154, k * 0.147, white, 1, 7, 4)
    B.tri(p(0.371, 0.603), p(0.537, 0.523), p(0.391, 0.491), bronze)
    for (const s of [-1, 1]) {
      const wing = raised
        ? [
            [-0.334, 0.235],
            [-0.46, 0.47],
            [-0.52, 0.807],
            [-0.401, 1.088],
            [-0.176, 1.248],
            [0.05, 1.204],
            [-0.017, 0.892],
            [0.069, 0.68],
            [0.169, 0.483],
          ]
        : [
            [-0.568, 0.508],
            [-0.209, 0.516],
            [0.135, 0.469],
            [0.172, 0.303],
            [-0.334, 0.23],
          ]
      const root = p(-0.123, 0.422, s * 0.205)
      for (let j = 1; j < wing.length; j++) {
        const [x, h] = wing[j - 1],
          [a, q] = wing[j]
        B.tri(root, p(x, h, s * 0.148), p(a, q, s * 0.148), j % 2 ? 0xd0cdc3 : white)
      }
      if (k > 1) {
        B.ball(...p(0.368, 0.592, s * 0.136), 0.038, 0.048, 0.031, 0x9a4234, 26, 6, 4)
        for (let j = 1; j < 6; j++) {
          const f = j / 5
          const left = vec(...p(-0.49 + 0.54 * f, 1.16 - 0.486 * (1 - f) ** 2, s * 0.162))
          B.tube(vec(...root), left, k * 0.014, 0xc0bfb5, 14, 4, 0.018, false)
        }
      }
    }
  }
  // Supported hip and gable. The two eaves share their curved corners with
  // the end skirts. Above the return, the gable ends are vertical.
  function ridge(ctx, b, h, first) {
    const B = ctx.B,
      mid = first ? -11.67 : -10.53,
      span = first ? 28.442 : 27.73
    const half = first ? 13.389 : 12.078,
      L = span - 4.293
    B.layer('solid', 1388)
    const course = (x, z) => {
      const end = Math.abs(x) - L
      const q = Math.min(
        1,
        Math.max(Math.abs(z) / half, end > 0 ? 0.537 + (0.463 * end) / (span - L) : 0),
      )
      return (
        h +
        0.846 +
        7.073 * (1 - q) ** 1.387 +
        1.027 * Math.max(0, end / (span - L)) ** 2 * Math.min(1, (Math.abs(z) / half) ** 2)
      )
    }
    const at = (x, z, dy = 0) => b.xyz(x, course(x, z) + dy, mid + z)
    const rod = (p, q, r, col = edge, n = 6) =>
      B.tube(vec(...p), vec(...q), r, col, 25, n, r, false)
    b.box(0, h + 0.474, mid, span * 2 - 0.93, 0.647, half * 2 - 1.35, soffit, 14)
    // Long faces, eave returns and grey ceramic ridge tiles.
    for (const sign of [-1, 1]) {
      const ends = [-span, -L - 2.467, -L - 1.143, -L, L, L + 1.143, L + 2.467, span]
      for (let i = 0; i < 7; i++) {
        const a = ends[i],
          c = ends[i + 1],
          z = half * sign
        rod(at(a, z), at(c, z), 0.198)
        B.quad(at(a, z), at(c, z), at(c, z, -0.55), at(a, z, -0.55), soffit, 14)
      }
      const breaks = [0, 0.134, 0.263, 0.402, 0.537, 0.614, 0.73, 0.86, 1]
      function run(t) {
        const ext = Math.max(0, (t - 0.537) / 0.463)
        return [-1, -0.6, -0.3, 0]
          .map((u) => -L + u * ext * (span - L))
          .concat([L, L + 0.3 * ext * (span - L), L + 0.6 * ext * (span - L), L + ext * (span - L)])
      }
      for (let i = 0; i < breaks.length - 1; i++) {
        const t = breaks[i],
          n = breaks[i + 1]
        const a = run(t),
          e = run(n)
        for (let j = 0; j < 7; j++) {
          if (n <= 0.537 && j !== 3) continue
          const p = at(a[j], sign * t * half),
            q = at(a[j + 1], sign * t * half)
          const r = at(e[j + 1], sign * n * half),
            s = at(e[j], sign * n * half)
          if (a[j] === a[j + 1]) B.tri(p, r, s, tile, 94)
          else if (j === 3) {
            // Count complete tile courses on each curve segment so the roll
            // joints meet at a common phase. The shader filters distant rows.
            B.quad(
              p,
              q,
              r,
              s,
              tint(tile, sign < 0 ? 0.96 : 1.02),
              127,
              first ? 111 : 108,
              Math.max(2, Math.round((n - t) * half * 3.45)),
            )
          } else B.quad(p, q, r, s, tint(tile, sign < 0 ? 0.96 : 1.02), 94)
        }
      }
    }
    for (const s of [-1, 1]) {
      const x = s * L
      B.tri(at(x, 0, -0.021), at(x, 0.537 * half, -0.03), at(x, -0.537 * half, -0.03), 0x845d35, 14)
      for (const dir of [-1, 1]) {
        let prev = at(x, 0, 0.091)
        for (const t of [0.127, 0.257, 0.39, 0.537, 0.668, 0.843, 1]) {
          const end = t > 0.537 ? x + (s * (span - L) * (t - 0.537)) / 0.463 : x
          const loc = at(end, dir * half * t, 0.127)
          rod(prev, loc, 0.16)
          prev = loc
        }
      }
      // The end apron joins the two hip lines.
      for (const z of [-1, -2 / 3, -1 / 3, 0, 1 / 3, 2 / 3]) {
        const r = z + 1 / 3
        let lastA = at(x + s * 0.0001, half * 0.537 * z),
          lastB = at(x + s * 0.0001, half * 0.537 * r)
        for (const d of [0.025, 0.25, 0.457, 0.712, 1]) {
          const left = at(x + s * d * (span - L), half * (0.537 + 0.463 * d) * z)
          const right = at(x + s * d * (span - L), half * (0.537 + 0.463 * d) * r)
          B.quad(lastA, lastB, right, left, tile, 94)
          if (d === 1) rod(left, right, 0.173)
          lastA = left
          lastB = right
        }
      }
      for (const side of [-1, 1]) {
        const a = s > 0 ? PI : 0
        const f = (d, j, k, raised) => {
          const u = x + s * d * (span - L),
            v = side * half * (0.537 + 0.463 * d)
          ornament(B, b, u, v + mid, course(u, v) + 0.186, k, a + j, raised)
        }
        f(0.975, 0.24 * side, 1.04, true)
        B.layer('solid', 259)
        for (let j = 0; j < 6; j++)
          f(0.092 + j * 0.139, side * (j % 2 ? 0.318 : -0.151), 0.468, j % 3 === 0)
        B.layer('solid', 1388)
      }
      ornament(B, b, x, mid, course(x, 0) + 0.141, 1.557, s > 0 ? PI : 0, true)
    }
    rod(at(-L, 0, 0.095), at(L, 0, 0.095), 0.228)
    B.layer('solid', 224)
    // Model the edges of the ridge caps at close range.
    for (let i = -36; i <= 36; i++) {
      const x = (i * L) / 37
      rod(at(x - 0.029, 0, 0.094), at(x + 0.029, 0, 0.094), 0.252, 0x787774, 9)
    }
    B.layer('solid', 410)
    for (const side of [-1, 1]) {
      for (let i = -27; i <= 27; i++) {
        b.box(i * 0.952, h + 0.197, mid + side * (half - 0.625), 0.267, 0.468, 1.3, 0x755744, 14)
      }
      for (let i = -11; i <= 11; i++)
        b.box(i * 0.419, h + 0.022, mid + side * (half - 0.232), 0.249, 0.297, 0.885, 0xba9365, 14)
    }
    B.layer()
  }

  // Rectangles follow the returns of each numbered building. The foreground
  // towers of the third and fourth hall rise above the lower wings.
  const layouts = {
    288873565: [
      [-43.71, -13.07, 70.32, 20.92],
      [-67.41, -37.22, 46.4, 22.52, PI / 2],
      [-32.42, -55.19, 92.18, 18.4],
    ],
    288873566: [
      [42.89, -33.261, 67.334, 21.875],
      [68.028, -24.48, 19.912, 13.15],
    ],
    288873567: [
      [-11.51, -34.22, 61.472, 15.88, PI / 2],
      [0.18, -8.883, 40.34, 17.952],
    ],
    288873568: [
      [0.036, -8.593, 44.211, 17.206],
      [11.915, -36.645, 44.621, 19.965, PI / 2],
      [13.632, -47.963, 33.32, 23.561, PI / 2],
    ],
  }
  function lantern(ctx, b, h, deep, angle) {
    const { B } = ctx
    // Four shallow curved slopes, lifted at the corners. The top is a
    // single finial, unlike the horizontal ridges of nos. 1 and 2.
    const r = 11.348,
      y = h + 4.022,
      z = -10.318
    b.box(0, h + 1.667, z, 20.311, 4.099, 20.651, 0xdbcdb7, 14)
    if (deep) {
      b.box(0, h + 0.629, -24.57, 19.83, 2.227, 9.152, stone, 14)
      b.box(0, h + 1.872, -24.71, 20.321, 0.361, 9.569, edge, 25)
    }
    for (let j = 0; j < 4; j++) {
      const f = bay(ctx, ...b.point(0, z), angle + (j * PI) / 2)
      f.panes(0, 10.372, h + 0.631, 13.647, 2.258, 10, 1, 0x465053, 0x817c71)
      for (const u of [-7.419, -4.24, 0, 4.24, 7.419])
        f.box(u, h + 1.88, 10.54, 0.451, 3.115, 0.549, edge, 14)
      f.box(0, y - 0.43, 10.528, 21.549, 0.289, 0.63, 0xcebea0)
      f.box(0, y - 0.054, 10.69, 22.21, 0.31, 0.838, soffit)
      const point = (u, t, k = 0) =>
        f.xyz(u * r * t, y + 4.73 * (1 - t) ** 1.356 + 0.739 * (Math.abs(u) * t) ** 4 + k, t * r)
      for (let k = -5; k < 5; k++) {
        const a = k / 5,
          q = (k + 1) / 5
        for (let row = 0; row < 7; row++) {
          const t = row / 7,
            n = (row + 1) / 7
          if (row) B.quad(point(a, t), point(q, t), point(q, n), point(a, n), tile, 94)
          else B.tri(point(0, 0), point(a, n), point(q, n), tile, 94)
          if (k === -5)
            B.tube(vec(...point(a, t, 0.05)), vec(...point(a, n, 0.05)), 0.123, edge, 25, 6)
        }
        B.tube(vec(...point(a, 1)), vec(...point(q, 1)), 0.155, edge, 25, 6)
        B.quad(point(a, 1), point(q, 1), point(q, 1, -0.375), point(a, 1, -0.375), soffit)
      }
    }
    b.col(0, z, y + 4.538, y + 5.97, 0.164, bronze, 26, 0.054)
    B.ball(...b.xyz(0, y + 5.123, z), 0.378, 0.303, 0.378, edge)
    B.ball(...b.xyz(0, y + 5.842, z), 0.142, 0.231, 0.142, bronze)
  }
  function wingRoof(ctx, id, h) {
    const plan = layouts[id]
    if (!plan) return
    const room = ctx.site.rooms.find((r) => r[6] === id)
    const b = bay(ctx, room[2], room[3], room[4])
    const { B } = ctx
    B.layer('solid', 1321)
    for (let i = 0; i < plan.length; i++) {
      const [u, v, w, d, a = 0] = plan[i]
      const f = bay(ctx, ...b.point(u, v), room[4] + a)
      const top = h + 0.613 + 0.059 * i
      f.box(0, top - 0.306, 0, w + 0.987, 0.73, d + 0.913, 0xbeb9aa, 14)
      f.roof(0, 0, top + 0.098, w + 1.471, d + 1.429, Math.min(2.1, d * 0.086), 0x605b52)
    }
    if (id === 288873565 || id === 288873566) {
      lantern(ctx, b, h, id === 288873565, room[4])
      B.layer('solid', 530)
      for (const s of [-1, 1]) {
        const x = s * 8.372
        b.box(x, h * 0.491, 0.33, 3.304, h - 0.543, 0.783, 0xd8d5cb, 14)
        b.fill(x, 0.26, 3.41, 0.862)
        for (let i = 0; i < 4; i++) {
          const y = ((i + 0.516) * h) / 4
          b.box(x, y, 0.776, 0.864, 1.264, 0.138, darkGrille, 26)
          for (let q = 0; q < 4; q++) {
            const a = (q * PI) / 4
            b.rod(
              [x - 0.444 * Math.cos(a), y - 0.444 * Math.sin(a), 0.881],
              [x + 0.444 * Math.cos(a), y + 0.444 * Math.sin(a), 0.881],
              0.035,
              stone,
            )
          }
        }
        for (const a of [2.127, 6.396])
          b.box(a * s, (h + 4.359) / 2, 0.367, 0.684, h - 4.099, 1.036, 0xad6043, 14)
        for (let j = 0; j < 3; j++) {
          const y = 5.016 + (h / 4) * j
          b.box(4.047 * s, y, 0.738, 0.896, 0.584, 0.541, 0xb8b6ab, 26)
          b.box(4.047 * s, y, 1.027, 0.642, 0.424, 0.052, 0x7b8786, 26)
          for (let k = -1; k <= 1; k++)
            b.box(4.047 * s, y + k * 0.119, 1.07, 0.707, 0.029, 0.069, stone)
        }
      }
      for (let i = -13; i <= 13; i++)
        b.box(i * 0.711, h - 0.183, 0.677, 0.286, 0.437, 1.246, soffit, 14)
      b.box(0, h + 0.248, 0.927, 21.834, 0.427, 1.801, edge, 14)
    }
    B.layer()
  }
  const darkGrille = 0x304b4b
  // 教四南面。檐口下方是灰色圆柱，顶层栏板由一圈圈镂空八边形拼成。
  function portico(ctx, r) {
    if (r[6] !== 288873566) return false
    const { B } = ctx,
      b = bay(ctx, ...r.slice(2, 5))
    const ash = 0xbbb9b1,
      pale = 0xe2dfd5,
      trim = 0x908e86
    B.layer('solid', 582)
    b.fill(0, 7.2, 8.38, 13.147, 'paved', 0)
    b.plane(0, 0.121, 7.2, 8.38, 13.147, 0xc8bfae, 16)
    b.box(0, 2.046, 0.356, 13.792, 4.091, 0.783, ash, 14)
    b.doors(0, 0.813, '', 7.041, ash, 3.881, {
      width: 10.76,
      depth: 3.024,
      steps: 4,
      door: 0x294345,
      glass: 0x426568,
      frame: 0x6a726f,
    })
    for (const s of [-1, 1]) {
      b.panes(5.042 * s, 0.852, 1.2, 2.264, 2.441, 3, 2, 0x4d6567, trim)
      for (const col of [2.063, 5.87]) {
        const x = col * s
        b.fill(x, 3.225, 0.786, 0.786)
        b.col(x, 3.225, 0.078, 0.954, 0.477, trim, 14, 0.477, 16)
        b.col(x, 3.225, 0.89, 3.77, 0.364, ash, 14, 0.352, 16)
        b.col(x, 3.225, 3.701, 3.917, 0.384, pale, 14, 0.438, 16)
        b.box(x, 3.967, 3.225, 0.908, 0.139, 0.926, ash, 14)
      }
      b.hedge(s * 8.06, 3.111, 3.657, 1.971, 0.72, 0x356441)
      b.box(5.85 * s, 2.038, 3.603, 0.51, 0.912, 0.083, 0x364e4d)
      b.sign(s < 0 ? '教四' : '1 F', 5.85 * s, 2.241, 3.659, 0.396, 0.214, '#fff4ca')
      b.sign(s < 0 ? '119' : '自习室', 5.85 * s, 1.916, 3.658, 0.396, 0.172, '#ffeec3')
    }
    b.box(0, 4.276, 2.224, 13.61, 0.552, 4.253, ash, 14)
    b.box(0, 4.046, 2.438, 13.737, 0.131, 4.146, pale)
    b.box(0, 4.581, 2.362, 13.982, 0.161, 4.412, pale)
    for (let j = -5; j <= 5; j++) {
      b.box(j * 1.162, 4.315, 4.391, 1.125, 0.364, 0.086, trim)
      b.box(j * 1.162, 4.323, 4.441, 1.041, 0.291, 0.042, ash)
    }
    b.box(0, 4.277, 4.453, 4.677, 0.626, 0.135, 0x454d4d)
    b.sign('第四教学大楼', 0, 4.288, 4.541, 3.852, 0.465, '#f9ecd1')
    b.box(0, 5.436, 4.254, 13.685, 0.146, 0.439, ash, 14)
    for (const s of [-1, 1]) {
      b.box(s * 6.638, 5.093, 4.251, 0.264, 0.886, 0.342, ash, 14)
      b.box(s * 6.638, 5.436, 2.427, 0.406, 0.159, 3.717, ash, 14)
      b.box(s * 6.638, 5.053, 2.344, 0.187, 0.713, 3.176, ash, 14)
      b.box(s * 3.601, 3.967, 2.064, 1.513, 0.075, 0.48, 0xffedcc, 98)
    }
    B.layer('solid', 255)
    for (let i = -8; i <= 8; i++) {
      const u = i * 0.755
      for (let k = 0; k < 8; k++) {
        const p = (n, r, v) => {
          const t = ((n + 0.5) * PI) / 4
          return b.xyz(u + Math.cos(t) * r, 5.029 + Math.sin(t) * r, v)
        }
        for (const v of [4.379, 4.146]) {
          B.quad(p(k, 0.392, v), p(k + 1, 0.392, v), p(k + 1, 0.254, v), p(k, 0.254, v), pale, 14)
        }
        B.quad(
          p(k, 0.254, 4.379),
          p(k + 1, 0.254, 4.379),
          p(k + 1, 0.254, 4.146),
          p(k, 0.254, 4.146),
          trim,
          14,
        )
      }
      if (i < 8) b.box(u + 0.377, 5.029, 4.247, 0.09, 0.74, 0.207, ash, 14)
    }
    B.layer()
    return true
  }
  Campus.roofHistory = { ridge, wingRoof, portico }
})()
