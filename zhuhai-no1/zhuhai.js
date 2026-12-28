/* 珠海市第一中学 · 梅华西路校本部。教学区沿中轴排布。
 * 实测依据与艺术处理分列于 SOURCES.md。坐标单位为米。 */
;(() => {
  const {
    vec,
    ring,
    edges,
    TAU,
    PI,
    clamp,
    mix,
    tint,
    hedge,
    hipped,
    clock,
    streetLight,
    bicycle,
    bench,
    grandstand,
    arch,
  } = Campus
  const pink = 0xe9afa1,
    light = 0xf3e9da,
    fawn = 0xe2c5a9,
    pale = 0xedc5aa,
    tile = 0xc5603b,
    stone = 0xbda991,
    glass = 0x355466,
    maroon = 0x844032,
    bronze = 0x465f52
  const rowNames = new Map([
    [258447443, '立德楼 ③'],
    [258447444, '立德楼 ②'],
    [903603127, '立德楼 ①'],
    [903603125, '尚德楼 ③'],
    [903603124, '尚德楼 ②'],
    [903603126, '尚德楼 ①'],
    [903603129, '格致楼 ②'],
    [903603128, '格致楼 ③'],
    [903603131, '格致楼 ①'],
    [903603130, '报告厅'],
  ])
  function entry(ctx) {
    const { B, F, rnd } = ctx
    B.plane(0, 0.123, 138, 99, 18, 0xc7c3b6, 16)
    B.plane(0, 0.121, 90, 41, 82, 0xdacdbf, 16)
    F.rect(0, 141, 106, 26, 'paved')
    F.rect(0, 93, 42, 77, 'paved')
    F.rect(0.5, 161, 33, 24, 'paved')
    for (const d of [-1, 1]) {
      const x = d * 23.28
      B.box(x, 2.11, 133.65, 6.7, 4.2, 5.4, fawn, 1)
      B.box(x, 2.45, 133.65, 6.88, 2.4, 5.69, glass, 95)
      B.box(x, 4.44, 133.65, 7.79, 0.41, 6.23, light, 1)
      for (let a of [-1, 1])
        for (let b of [-1, 1])
          B.box(x + 3.18 * a, 2.18, 133.65 + 2.79 * b, 0.61, 4.38, 0.62, light, 1)
      hipped(B, x, 133.65, 4.72, 8, 6.54, 2.24, tile)
      F.rect(x, 133.65, 7.65, 6.51, 'building')
      B.box(11.6 * d, 0.245, 105, 7, 0.26, 33, 0xbba994, 14)
      hedge(ctx, 11.6 * d, 105, 32.2, 6, 0.7, 0x7f9c32, PI / 2)
      for (let i = 0; i < 13; i++)
        B.box(11.5 * d, 0.175, 130 + i * 0.46, 11.23, 0.024, 0.24, 0xeee9d9)
      for (let i = 0; i < 5; i++)
        streetLight(B, d * 17.53, 118 - i * 20, false, PI * (d < 0 ? 0 : 1), 5.7)
    }
    // Red granite wall, stainless sliding gates and the limestone garden stone.
    B.box(0.4, 1.51, 136.21, 17.8, 2.9, 1.1, 0x9b4b37, 4)
    B.box(0.4, 0.22, 136.21, 18.11, 0.38, 1.37, 0x693426, 4)
    B.box(0.4, 2.98, 136.21, 17.93, 0.16, 1.21, 0x873823, 4)
    B.sign('珠 海 市 第 一 中 学', 0.4, 1.907, 136.816, 17.3, 1.7, 0, '#613520')
    B.sign('珠 海 市 第 一 中 学', 0.4, 1.94, 136.832, 17.24, 1.65, 0, '#ffdd87')
    B.sign(
      'ZHUHAI  NO.1  HIGH  SCHOOL',
      0.4,
      0.784,
      136.827,
      11.85,
      0.482,
      0,
      '#ffe6a9',
      '',
      'sans',
    )
    F.rect(0.4, 136.21, 18.58, 2.2, 'building')
    B.box(0.4, 0.145, 137.19, 27, 0.21, 3, 0x799430, 10)
    F.rect(0.4, 136.62, 27.71, 2.5, 'building')
    for (const d of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        B.ball(
          0.4 + d * (9.92 + j * 1.45),
          0.78,
          136.62,
          0.894,
          0.81,
          0.85,
          [0x678029, 0x7f5340, 0x406230][j],
          91,
          12,
          8,
        )
      for (let i = 0; i < 8; i++) {
        const v = 0.4 + (17.32 + i * 0.31) * d
        B.box(v, 1.1, 134.02, 0.083, 1.91, 0.083, 0x555b5a, 26)
        B.tube(vec(v, 0.27, 134.03), vec(v - 0.31 * d, 1.73, 134.03), 0.046, 0x737879, 26, 6)
        B.tube(vec(v - 0.31 * d, 0.27, 134.03), vec(v, 1.73, 134.03), 0.046, 0x737879, 26, 6)
      }
      F.rect(0.4 + 18.42 * d, 134.02, 2.83, 0.56, 'building')
    }
    B.plane(0.4, 0.172, 90, 12.25, 27, 0x74a042, 10)
    // A rough faceted profile extruded through the middle planting bed.
    const profile = [
      [-3.87, 0.28],
      [-4.29, 1.13],
      [-3.91, 2.66],
      [-2.97, 2.85],
      [-0.61, 3.28],
      [2.53, 3.19],
      [3.93, 2.73],
      [4.41, 1.37],
      [3.34, 1.46],
      [2.47, 1.08],
      [1.84, 0.26],
    ]
    const center = [0.4, 1.8, 93.43]
    const front = profile.map(([x, h]) => [0.4 + x, h, 93.19 + rnd() * 0.193])
    for (let i = 0; i < front.length; i++) {
      const a = front[i],
        b = front[(i + 1) % front.length]
      B.tri(center, a, b, tint(0xd1c3b2, 0.94 + 0.06 * rnd()), 24)
      B.quad(a, b, [b[0], b[1], 91.88], [a[0], a[1], 91.88], 0xbcaea1, 24)
      B.tri([0.4, 1.8, 91.88], [b[0], b[1], 91.88], [a[0], a[1], 91.88], 0xc9bcad, 24)
    }
    for (const [t, x, y] of [
      ['春', 1.94, 1.89],
      ['风', 0.89, 2.32],
      ['化', 0.89, 1.35],
      ['雨', -0.27, 1.8],
      ['百', -1.46, 2.27],
      ['年', -1.46, 1.28],
      ['树', -2.48, 2.12],
      ['人', -2.48, 1.16],
    ]) {
      B.sign(t, 0.4 + x, y, 93.467, 0.92, 1.01, 0, '#b51d22')
    }
    F.rect(0.4, 92.62, 9.18, 2.15, 'building')
    for (let i = 0; i < 80; i++) {
      const x = (rnd() - 0.5) * 8.76,
        z = 93.67 + rnd() * 0.74
      B.ball(x, 0.327, z, 0.164, 0.19, 0.17, i % 2 ? 0x953661 : 0x6d7d22, 91, 6, 4)
    }
    B.layer('solid', 256)
    for (let k = 0; k < 24; k++)
      bicycle(
        B,
        35 + k * 1.2,
        126 + 0.36 * rnd(),
        0.09,
        -1.1 + rnd() * 0.3,
        k % 3 ? 0x50798a : 0xce9c36,
      )
    B.layer()
  }
  // Infill above an open arch. Only the columns and staircase edges obstruct a pedestrian.
  function arc(B, x, z, y, r, t, col, depth, angle = 0) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const p = (u, l, d) => [x + u * c - d * s, l, z + u * s + d * c]
    const archPoint = (i, d) => p(Math.cos((i * PI) / 24) * r, y + Math.sin((i * PI) / 24) * r, d)
    for (let i = 0; i < 24; i++) {
      const [a, b] = [archPoint(i, -depth / 2), archPoint(i + 1, -depth / 2)]
      const [e, f] = [archPoint(i, depth / 2), archPoint(i + 1, depth / 2)]
      const raise = (g) => [g[0], t, g[2]]
      B.quad(a, b, f, e, col, 1)
      B.quad(a, b, raise(b), raise(a), col, 1)
      B.quad(e, f, raise(f), raise(e), col, 1)
    }
  }
  function gate(ctx) {
    const { B, F } = ctx
    // The two vertical inscriptions face the street, with glazing on their outer edges.
    for (const d of [-1, 1]) {
      const x = 0.4 + 10.76 * d
      B.box(x, 9.28, 58, 6.71, 18.56, 14.12, pale, 1)
      B.box(x, 1.84, 58, 7.12, 3.68, 14.4, light, 1)
      B.box(x, 3.75, 58, 7.59, 0.32, 14.8, stone, 24)
      B.box(x, 17.23, 58, 7.04, 0.59, 14.86, light, 1)
      B.box(x, 18.71, 58, 6.98, 2.39, 14.12, light, 1)
      B.box(x, 18.73, 65.18, 5.56, 1.68, 0.3, glass, 95)
      for (let j = -4; j <= 4; j++)
        B.box(x + j * 0.631, 18.73, 65.364, 0.065, 1.74, 0.08, 0x29323d, 26)
      B.box(x, 18.7, 65.4, 5.56, 0.084, 0.093, 0x313b4c, 26)
      B.box(x, 20.13, 58, 9.01, 0.52, 16.6, light, 1)
      hipped(B, x, 58, 20.42, 9.48, 16.87, 1.16, tile)
      for (let i = 0; i < 4; i++) {
        const s = i === 0 ? x : x + 0.37 * d,
          y = i === 0 ? 1.8 : 5.84 + (i - 1) * 4.22,
          w = i === 0 ? 4.07 : 1.09
        for (const u of [-1, 1]) {
          B.box(s, y, 58 + u * 7.21, w, i === 0 ? 2.98 : 3.21, 0.27, glass, 95)
          for (let j = -1; j <= 1; j++)
            B.box(s + (j * w) / 3, y, 58 + u * 7.359, 0.055, 3.19, 0.05, 0x263846, 26)
          B.box(s, y + 0.42, 58 + u * 7.36, w, 0.076, 0.071, 0x243545, 26)
        }
      }
      B.box(x - d * 1.76, 10.33, 65.246, 2.66, 12.87, 0.38, 0xf3c9ac, 1)
      for (let j = 0; j < 4; j++) {
        const character = (d < 0 ? '从善创美' : '乐学求真')[j]
        B.sign(character, x - d * 1.76, 15.02 - j * 3.03, 65.45, 1.69, 1.96, 0, '#6e4730')
        B.sign(character, x - d * 1.76 - 0.031, 15.06 - j * 3.03, 65.49, 1.64, 1.89, 0, '#e4c26b')
      }
      const lattice = x + 4.97 * d
      B.box(lattice, 9.18, 59, 3.35, 15.61, 9.88, 0x62564e, 24)
      for (let i = 0; i < 9; i++)
        B.box(lattice - 1.58 + i * 0.396, 9.05, 64.08, 0.145, 15.89, 0.25, pale, 1)
      for (let i = 0; i < 35; i++)
        B.box(lattice, 1.3 + i * 0.453, 64.07, 3.32, 0.128, 0.24, pale, 1)
      F.rect(x, 58, 6.94, 15.04, 'building')
      F.rect(lattice, 59, 3.35, 10.4, 'building')
    }
    // The low, segmental arch, clerestory and the open pergola over the bridge.
    for (let i = 0; i < 28; i++) {
      const edge = (j, a, up = 0) => {
        const u = j / 14 - 1
        return [0.4 + u * 4.69, 7.21 + 1.35 * (1 - u * u) + up, 60 + a * 3.71]
      }
      const p = edge(i, 1),
        q = edge(i + 1, 1),
        r = edge(i + 1, -1),
        s = edge(i, -1)
      const top = (a) => [a[0], 14.29, a[2]]
      B.quad(p, q, r, s, stone, 24)
      B.quad(p, q, top(q), top(p), light, 1)
      B.quad(r, s, top(s), top(r), light, 1)
      B.tube(vec(...edge(i, 1.034, 0.11)), vec(...edge(i + 1, 1.034, 0.11)), 0.135, fawn, 1, 7)
    }
    for (const d of [-1, 1]) {
      B.box(0.4 + 6.13 * d, 10.18, 60, 2.92, 8.17, 7.41, light, 1)
      B.col(0.4 + 4.89 * d, 63.15, 0, 6.89, 0.32, light, 24, 14)
      F.rect(0.4 + 4.89 * d, 63.15, 0.84, 0.84, 'building')
      for (const x of [2.61, 5.65]) {
        const right = 0.4 + x * d
        B.box(right, 11.79, 63.751, 2.76, 1.13, 0.195, glass, 95)
        for (let j of [-0.25, 0.19])
          B.box(right, 11.79 + j, 63.874, 2.78, 0.065, 0.075, 0xa4a29b, 26)
      }
      for (let i = -2; i <= 2; i++)
        B.box(0.4 + i * 2.93, 15.17, 60 + d * 3.4, 0.29, 2.22, 0.33, light, 1)
      B.box(0.4, 14.31, 60 + d * 3.74, 15.32, 0.53, 0.31, light, 1)
      B.box(0.4, 15.05, 60 + d * 3.74, 15.32, 0.09, 0.1, 0x91887d, 26)
      B.box(0.4, 16.27, 60 + d * 3.76, 15.56, 0.36, 0.81, light, 1)
    }
    for (let j = -3; j <= 3; j++) B.box(0.4 + j * 2.02, 16.34, 60, 0.32, 0.28, 7.55, light, 1)
    B.box(0.4, 14.12, 60, 15.23, 0.43, 7.58, light, 1)
    // Preserve the circular relief at centre without reproducing a school seal.
    for (const [r, z, c] of [
      [0.743, 63.9, 0xb69579],
      [0.67, 63.957, 0xf4eedf],
      [0.404, 64.02, 0xb75c55],
      [0.299, 64.064, 0xf4eedf],
    ]) {
      B.tube(vec(0.4, 11.75, z), vec(0.4, 11.75, z + 0.07), r, c, 1, 28)
    }
    B.col(-10.5, 47.44, 14.11, 22.67, 2.56, light, 24, 25)
    B.ball(-10.5, 22.66, 47.44, 2.65, 2.69, 2.65, 0xe7e1d7, 26, 20, 10)
    B.col(-10.5, 47.44, 22.47, 22.67, 2.81, 0xb3b3aa, 26, 27)
    F.rect(-10.5, 47.44, 5.4, 5.4, 'building')
    for (let i = 0; i < 10; i++) B.plane(0.4, 0.137, 67.2 + i * 0.52, 18.4, 0.17, 0xa99384)
  }
  function school(ctx) {
    const { B, F, db } = ctx
    for (let [id, t, n, h, g, a] of db.blocks) {
      if (!rowNames.has(id)) continue
      const r = a[0],
        xs = r.filter((_, i) => i % 2 === 0),
        zs = r.filter((_, i) => i % 2 === 1)
      const lo = Math.min(...xs),
        hi = Math.max(...xs),
        x = (lo + hi) / 2,
        z = (Math.min(...zs) + Math.max(...zs)) / 2,
        w = hi - lo,
        d = Math.max(...zs) - Math.min(...zs),
        sign = Math.sign(x)
      const hall = id === 903603130,
        levels = hall ? 3 : 4,
        top = levels * 4.03
      F.fill(a, 'building', 0.48)
      B.band(a, -0.15, top, pink, 100, 3.69, levels)
      B.poly(a, top, 0xcf7c5e, 25)
      B.line(r, 0.46, 0.44, 0xae8d7f, 1, true, 0.94)
      B.line(r, top, 0.85, light, 1, true, 0.71)
      const A = id === 903603131 ? -0.28 : 0
      hipped(B, x, z, top + 0.24, w + 1, hall ? d + 1 : 14.97, hall ? 3.9 : 3.21, tile, A)
      const inner = x - sign * w * 0.5
      B.box(inner - sign * 0.16, top / 2, z, 1.64, top, d * 0.62, pale, 1)
      for (let k = 0; k < levels; k++) {
        const y = k * 4.03
        B.box(inner - sign * 1.01, y + 2.28, z, 0.24, 2.42, d * 0.52, glass, 95)
        B.box(inner - sign * 1.24, y + 2.28, z, 0.24, 2.42, 0.23, light, 1)
      }
      B.sign(
        rowNames.get(id),
        inner - sign * 1.224,
        top - 4,
        z,
        d * 0.617,
        1.04,
        (sign * PI) / 2,
        '#aa3a25',
        '#fff2d9',
      )
      if (hall || id === 903603131) continue
      const front = z - d / 2
      for (let k = 0; k <= levels; k++) {
        const y = k * 4.03
        B.box(x, y + 0.08, front - 0.91, w + 0.37, 0.29, 2.9, light, 1)
        if (!k) continue
        B.box(x, y - 3.38, front - 2.27, w, 0.95, 0.26, 0xf3ddcc, 1)
        B.box(x, y - 2.86, front - 2.27, w, 0.09, 0.27, 0x858379, 26)
        B.box(x, y + 0.01, z + d / 2, w, 0.28, 0.61, light, 1)
      }
      for (let i = 0; i <= 10; i++)
        B.box(lo + (i * w) / 10, top / 2, front - 2.21, 0.49, top, 0.55, light, 1)
      B.layer('solid', 255)
      for (let i = 0; i < 6; i++) {
        const cx = x + ((i - 2.5) * w) / 6
        for (let k = 0; k < 4; k++) {
          const y = k * 4.03 + 0.82
          B.box(cx, y, z + d / 2 + 0.33, 1.14, 0.69, 0.46, 0xc4bcad, 1)
          B.tube(
            vec(cx - 0.18, y, z + d / 2 + 0.55),
            vec(cx - 0.18, y, z + d / 2 + 0.61),
            0.218,
            0x817d77,
            26,
            10,
          )
        }
      }
      B.layer()
    }
    // Covered arcades link the academic blocks. Open passages remain walkable.
    for (let s of [-1, 1]) {
      const x = s < 0 ? -11.7 : 18.74
      for (let [start, end] of [
        [-108, -29],
        [15, 52],
      ]) {
        const mid = (start + end) / 2
        for (let k = 1; k <= 4; k++) {
          B.box(x, 4.04 * k, mid, 3.39, 0.31, end - start, light, 1)
          for (let j of [-1, 1])
            if (k < 4)
              B.box(x + 1.61 * j, 4.04 * k + 0.64, mid, 0.19, 0.96, end - start, 0xeeccba, 1)
        }
        for (let j = start; j < end; j += 4.87)
          for (let d of [-1, 1]) {
            B.box(x + d * 1.45, 8.17, j, 0.44, 16.38, 0.39, light, 1)
            F.rect(x + d * 1.45, j, 0.77, 0.77, 'building')
          }
      }
    }
    // North end of the teaching court, with three open arches.
    for (let x of [-11.77, -2.9, 6.0, 14.94]) {
      B.box(x, 6.17, -107, 1.21, 12.34, 4.7, light, 1)
      F.rect(x, -107, 1.77, 5.21, 'building')
    }
    for (let x of [-7.34, 1.55, 10.47]) arc(B, x, -107, 4.33, 3.85, 8.72, light, 4.69)
    for (let k = 0; k < 3; k++) {
      const h = 8.88 + 3.8 * k
      B.box(1.5, h, -107, 28.84, 0.41, 5.2, light, 1)
      if (k < 2) {
        B.box(1.5, h + 0.67, -104.6, 28.84, 1.03, 0.32, pink, 1)
        for (let i = 0; i < 5; i++)
          B.box(-11.8 + 6.82 * i, h + 1.99, -107, 0.53, 3.9, 4.78, pale, 1)
      }
    }
  }
  function square(ctx) {
    const { B, F, rnd } = ctx
    B.plane(3, 0.084, -41, 42, 155, 0xd3c0ad, 18)
    B.plane(0, 0.087, -9, 177, 25, 0xbe9c88, 18)
    F.rect(1, -44, 31, 154, 'paved')
    F.rect(0, -9, 178, 24, 'paved')
    const x = 0,
      z = -9
    B.poly([ring(x, z, 25, 25, 72)], 0.118, 0xc79f87, 18)
    B.poly([ring(x, z, 13.43, 13.43, 72)], 0.154, 0x617931, 10)
    B.line(ring(x, z, 13.26, 13.26, 72), 0.238, 0.44, 0xc2b9a8, 24, true, 0.26)
    B.line(ring(x, z, 12.58, 12.58, 72), 0.505, 1.12, 0x466129, 91, true, 0.86)
    for (let s of [1, -1]) {
      const q = []
      for (let i = 0; i <= 68; i++) {
        const t = (i * PI * 1.1) / 68,
          r = (4.42 + i * 0.102) * s
        q.push(Math.cos(t) * r, z + Math.sin(t) * r)
      }
      B.line(q, 0.495, 1.91, 0x7e9626, 91, false, 0.61)
    }
    B.col(x, z, 0.16, 0.46, 2.73, 0xb4aa96, 24, 42)
    B.col(x, z, 0.43, 0.62, 2.31, 0x987f69, 24, 42)
    F.fill([ring(x, z, 3.14)], 'building')
    // Sculptural silhouette of the bronze hand and ribbed scroll from ground-level photographs.
    const dark = 0x374339,
      patina = 0x5b6759
    const p = (a, b, c = 0) => vec(a, 0.62 + b, z + c)
    const joint = (a, b, r, c = bronze, t = r) => {
      B.tube(p(...a), p(...b), r, c, 26, 12, t)
      const v = p(...b)
      B.ball(v.x, v.y, v.z, t, t, t, c, 26, 10, 6)
    }
    B.tube(p(0.42, 0), p(-0.06, 1.9), 1.02, patina, 26, 24, 0.67)
    joint([-0.06, 1.22], [0.02, 3.23, -0.16], 0.61, dark, 1.02)
    B.ball(0, 3.76, z - 0.26, 1.24, 1.67, 0.71, bronze, 26, 16, 9)
    B.tube(p(-0.61, 1.73, 0.53), p(0.47, 7.97, 0.4), 0.681, dark, 26, 28, 0.83)
    for (let i = 0; i < 14; i++) {
      const a = PI * (0.07 + i / 26),
        l = Math.cos(a),
        v = Math.sin(a)
      B.tube(
        p(-0.61 + 0.694 * l, 1.73, 0.53 + v * 0.687),
        p(0.47 + 0.838 * l, 7.94 + l * 0.28, 0.4 + v * 0.843),
        0.038,
        patina,
        26,
        6,
      )
    }
    const bases = [
      [-1.33, 2.68],
      [-1.16, 3.26],
      [-1.04, 3.88],
      [-0.92, 4.49],
    ]
    for (let j = 0; j < bases.length; j++) {
      const [a, b] = bases[j],
        r = j === 0 ? 0.228 : 0.273
      joint([a + 0.28, b - 0.55, -0.2], [a, b, 0.34], r, bronze)
      joint([a, b, 0.34], [a + 0.25, b + 0.25, 0.93], r, patina)
      joint(
        [a + 0.25, b + 0.25, 0.93],
        [a + 0.84, b + (j === 3 ? 0.32 : -0.12), 1.36],
        r * 0.98,
        bronze,
        r * 0.87,
      )
    }
    joint([0.68, 2.73, -0.18], [1.01, 3.61, 0.16], 0.37, bronze, 0.289)
    joint([1.01, 3.61, 0.16], [0.96, 4.86, 0.11], 0.285, patina, 0.23)
    B.sign('胜券在握', 0, 0.544, z + 2.34, 1.81, 0.32, 0, '#ffe8b2')
    // The curved gallery is carried over the court. The openings stay open.
    const radius = 23.7
    for (let i = 0; i < 21; i++) {
      const a = (-0.74 + i * 0.072) * PI,
        t = PI * 0.072,
        b = a + t,
        u = radius * Math.sin(a),
        v = z - radius * Math.cos(a),
        xx = radius * Math.sin(b),
        zz = z - radius * Math.cos(b)
      const midX = (u + xx) / 2,
        midZ = (v + zz) / 2
      B.box(midX, 5.44, midZ, 5.65, 1.39, 3.42, light, 1, a + t / 2)
      B.box(midX, 6.21, midZ, 5.77, 0.21, 3.82, fawn, 1, a + t / 2)
      B.box(midX, 6.41, midZ, 5.8, 0.19, 3.91, light, 1, a + t / 2)
      for (let side of [-1, 1]) {
        const px = u + Math.sin(a) * side * 1.45,
          pz = v - Math.cos(a) * side * 1.45
        if (
          (Math.abs(px + 7.3) < 2.06 && pz > 0) ||
          (Math.abs(px + 6) < 2.23 && pz < 0) ||
          Math.abs(pz + 9) < 3.31
        )
          continue
        B.box(px, 2.72, pz, 0.75, 5.46, 0.66, pale, 1, a)
        B.box(px, 0.53, pz, 1.12, 0.83, 0.86, stone, 1, a)
        F.rect(px, pz, 0.98, 1.04, 'building')
      }
      if (i >= 6 && i <= 14)
        B.sign(
          '乐学求真从善创美'[i - 6] || ' ',
          midX - Math.sin(a + t * 0.5) * 1.74,
          5.35,
          midZ + Math.cos(a + t * 0.5) * 1.74,
          0.87,
          1.04,
          a + t / 2,
          '#806339',
        )
    }
    for (let d of [-1, 1]) {
      B.plane(2, 0.142, -63, 9.81, 25.48, 0x789043, 10)
      B.plane(1, 0.142, 33, 8.74, 21.3, 0x72903d, 10)
      for (let j = 0; j < 4; j++) {
        const x1 = -69 + j * 14 + (d === 1 ? 104 : 0)
        B.plane(x1, 0.152, -8.9, 10.1, 10.6, 0x8ea047, 10)
        hedge(ctx, x1, -8.9, 10, 2, 0.64, j === 2 ? 0x8d3e39 : 0x567b23)
      }
      B.layer('solid', 220)
      streetLight(B, d * 13.86, -2, true, 0, 4.7)
      streetLight(B, d * 12, -19, true, 0, 4.7)
      B.layer()
    }
  }
  function gardens(ctx) {
    const { B, F, rnd } = ctx
    const pond = ring(-9, -176, 21, 13.5, 46, -0.32)
    for (let i = 0; i < pond.length; i += 2) {
      pond[i] += Math.sin(i * 0.375) * 1.96
      pond[i + 1] += Math.cos(i * 0.51) * 1.42
    }
    B.layer('water')
    B.poly([pond], 0.059, 0x3c6756, 70)
    B.layer()
    F.fill([pond], 'water', 0.2)
    for (let i = 0; i < pond.length; i += 2) {
      B.ball(
        pond[i],
        0.11,
        pond[i + 1],
        1.63,
        0.44 + rnd() * 0.55,
        1.21,
        tint(0x927f65, 0.88 + rnd() * 0.33),
        24,
        7,
        5,
      )
    }
    const x = 9,
      z = -178
    B.box(x, 0.39, z, 8.91, 0.68, 8.27, 0xaaa28e, 24)
    F.rect(x, z, 9.1, 8.44, 'paved')
    F.pathY.push((a, b) => (Math.abs(a - x) < 4.62 && Math.abs(b - z) < 4.32 ? 0.78 : null))
    for (let s of [-1, 1])
      for (let k of [-1, 1]) {
        B.col(x + 3.56 * s, z + 3.34 * k, 0.72, 4.42, 0.215, 0x487370, 26, 10)
        B.col(x + 3.56 * s, z + 3.34 * k, 0.74, 1.16, 0.325, 0xe9dfc9, 24, 10)
        F.rect(x + 3.56 * s, z + 3.34 * k, 0.64, 0.64, 'building')
      }
    B.box(x, 4.44, z, 8.83, 0.49, 8.27, 0x285248, 1)
    hipped(B, x, z, 4.69, 10.55, 9.94, 2.43, 0x345550)
    B.sign('状元亭', x, 4.14, z + 4.31, 2.21, 0.68, 0, '#f7dda0', '#204035')
    for (let s of [-1, 1]) {
      const z1 = z + s * 3.46
      B.box(x, 1.11, z1, 7.2, 0.21, 0.71, 0x5b4836)
      for (let i = 0; i < 19; i++)
        B.box(x - 3.45 + i * 0.39, 1.45, z1, 0.065, 0.71, 0.071, 0x554833)
      B.box(x, 1.82, z1, 7.3, 0.115, 0.11, 0x443f33)
    }
    for (let i = 0; i < 9; i++) {
      const tx = x + 2.61 * Math.cos(i * 0.41),
        tz = z + 4.56 + i * 1.04
      B.col(tx, tz, 0, 0.223, 0.71, 0x918879, 24, 11)
      F.fill([ring(tx, tz, 0.77)], 'paved')
    }
    for (let s of [-1, 1])
      for (let j = 0; j < 4; j++) {
        bench(B, -32.9 + j * 14, -176 + s * 22.86, s < 0 ? 0 : PI)
      }
    B.box(25, 0.73, -151, 4.87, 1.25, 0.51, 0x9c8574, 24)
    B.sign('创 美 园', 25, 0.76, -150.72, 3.48, 0.88, 0, '#fceab9')
    B.box(-47, 1.38, 87, 6.41, 2.5, 1.41, stone, 14)
    B.sign('求真园', -47, 1.5, 87.73, 4.15, 1.31, 0, '#913e24')
    B.box(47, 1.38, 87, 6.41, 2.5, 1.41, stone, 14)
    B.sign('乐学园', 47, 1.5, 87.73, 4.15, 1.31, 0, '#913e24')
  }
  function northern(ctx) {
    const { B, F, db } = ctx
    // The gym and twin Houde blocks are rotated relative to the main axial court.
    for (const [i, t, n, h, g, a] of db.blocks) {
      if (i === 171504787) {
        const r = a[0]
        B.band(a, 0, 14, 0xc9a595, 104, 3.95, 3)
        B.poly(a, 14, light, 26)
        B.line(r, 13.65, 1.68, 0xcba68c, 1, true, 1.83)
        hipped(B, -29, -487, 14.21, 66, 56, 4.98, 0xc5c4bc, -0.38)
        B.sign('体育馆', -19.8, 10.31, -461.26, 8.01, 1.85, -0.38, '#932720', '#e4d6c4')
        F.fill(a, 'building')
      }
      if ([255616033, 255616034, 255616035].includes(i)) {
        B.line(a[0], h + 0.11, 0.63, light, 1, true, 0.82)
      }
    }
    hipped(B, -43, -395, 16.83, 42.6, 19.2, 4.4, tile, -0.38)
    hipped(B, -34, -347, 21, 55, 16.5, 3.65, tile, -0.38)
    hipped(B, 31, -398, 21, 51, 17.12, 4.25, tile, 1.195)
    hipped(B, 15, -418, 21, 34, 17.07, 4.14, tile, -0.38)
    B.sign('图书馆', -41.7, 12.64, -385.12, 6.61, 1.53, -0.38, '#762829', '#fff5d8')
    B.sign('厚德楼 ①', -32, 15.1, -337.45, 8.73, 1.46, -0.38, '#923825', '#fff0d0')
    B.col(5.83, -350.84, 0.05, 0.48, 5.91, 0xbcb6a9, 24, 42)
    B.col(5.83, -350.84, 0.47, 0.53, 5.37, 0x589897, 26, 42)
    for (let i = 0; i < 13; i++) {
      const a = (TAU * i) / 13
      for (let j = 0; j < 8; j++) {
        const P = (q) =>
          vec(
            5.83 + (1 - q) * 4.61 * Math.cos(a),
            0.54 + Math.sin(PI * q) * 2.51,
            -350.84 + (1 - q) * 4.61 * Math.sin(a),
          )
        B.tube(P(j / 8), P((j + 1) / 8), 0.056, 0xb0e6e7, 98, 4)
      }
    }
    F.fill([ring(5.83, -350.84, 5.97)], 'water')
    // Roof planes and projected tower at the theatre and cultural building.
    hipped(B, 137, -81, 12.6, 68, 32, 3.51, tile, 0.025)
    B.sign('敦行楼', 136, 8.9, -64.51, 7.72, 1.8, 0, '#863224', '#f2e5ce')
    Campus.entrance(ctx, 41.1, -121.45, 0.009, '珠海一中博物馆', 13.8, light)
    B.box(117.8, 17.2, -143.5, 33, 2.61, 31, 0xaaa596, 1)
    B.box(108, 18.52, -154, 8.2, 9.65, 8.4, light, 1)
    hipped(B, 108, -154, 23.51, 9.42, 9.51, 2.59, tile)
    Campus.entrance(ctx, 117.5, -121.06, 0.016, '', 20.2, light, 5.28)
    for (let i = -4; i <= 4; i++) {
      const x = 117.5 + i * 4.53
      B.box(x, 8.32, -120.71, 0.67, 16.6, 1.32, 0xf1dcca, 1)
      B.box(x, 16.56, -120.7, 1.06, 0.61, 1.78, light, 1)
    }
    B.box(118, 12, -121, 38, 6.61, 3.51, 0xaf6550)
    B.sign('梦 想 剧 场', 118, 12, -119.21, 12, 2.55, 0, '#fce5bd')
    B.box(70, 14.5, -156.1, 44, 3.02, 1.49, light)
    B.sign('笃行楼', 70, 14.6, -155.29, 7.61, 1.8, 0, '#8b3829')
    for (let j = 0; j < 18; j++) bench(B, -87, -133 - j * 9.84, -PI / 2)
  }

  function field(ctx) {
    const { B, F } = ctx
    grandstand(ctx, 141.5, 33, PI / 2, true)
    // Outdoor aviation exhibit. A swept wing, circular intake and raised canopy
    // identify the aircraft from the track and from the ground path.
    const x = 93,
      z = -46,
      metal = 0xb7bfbd,
      band = 0x919c9f,
      red = 0xae3829
    B.col(x, z, 0, 0.42, 6.9, 0x933e2b, 18, 36)
    B.col(x, z, 0.42, 0.53, 6.74, 0xb25239, 24, 36)
    F.fill([ring(x, z, 6.98)], 'building')
    const p = (a, b, c) => vec(x + a, b, z + c)
    const body = [
      [-5.25, 1.91, 0.477],
      [-4.96, 1.911, 0.54],
      [-3.64, 1.934, 0.71],
      [-2.37, 1.966, 0.77],
      [-0.47, 1.966, 0.82],
      [1.19, 1.961, 0.81],
      [3.46, 1.91, 0.598],
      [4.97, 1.963, 0.531],
    ]
    for (let i = 0; i < body.length - 1; i++) {
      const [a, b, c] = body[i],
        [d, e, f] = body[i + 1]
      B.tube(
        p(0, b, a),
        p(0, e, d),
        c,
        i === 0 ? red : tint(metal, 0.968 + 0.028 * (i % 3)),
        26,
        19,
        f,
      )
      B.tube(p(0, b, a), p(0, b, a + 0.024), c + 0.009, band, 26, 19, c + 0.009)
    }
    for (let k of [-1, 1]) {
      const end = k === 1 ? 4.97 : -5.25
      B.tube(
        p(0, 1.924, end),
        p(0, 1.925, end + k * 0.07),
        k === 1 ? 0.496 : 0.41,
        0x283239,
        26,
        24,
      )
      if (k === -1) B.tube(p(0, 1.516, end - 0.083), p(0, 2.333, end - 0.083), 0.035, metal, 26, 6)
      const foil = (u, v, t, s, h, w, c) => {
        const corners = [p(0, h, u), p(k * w, h - 0.097, v), p(k * w, h - 0.097, t), p(0, h, s)]
        const top = corners.map((pt, i) =>
          pt.clone().add(vec(0, i === 1 || i === 2 ? 0.064 : 0.19, 0)),
        )
        B.quad(...corners.map((o) => o.toArray()), band, 26)
        B.quad(...top.map((o) => o.toArray()), c, 26)
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4
          B.quad(
            corners[i].toArray(),
            top[i].toArray(),
            top[j].toArray(),
            corners[j].toArray(),
            i === 1 ? red : band,
            26,
          )
        }
      }
      foil(-2.13, 1.96, 3.14, 1.34, 1.741, 4.93, metal)
      foil(2.94, 4.68, 5.41, 4.54, 3.19, 1.97, metal)
      for (let i = 0; i < 2; i++) {
        const d = 2.17 + i * 1.06
        B.tube(
          p(d * k, 1.91, -2.13 + d * 0.846),
          p(d * k, 1.88, 1.34 + d * 0.332),
          0.045,
          0x8c9397,
          26,
          4,
        )
      }
      B.tube(p(k * 1.48, 0.856, 0.42), p(k * 0.91, 1.8, 0.55), 0.061, band, 26, 7)
      B.tube(p(k * 1.31, 0.894, 0.42), p(k * 1.62, 0.894, 0.42), 0.362, 0x242b2b, 0, 14)
      B.tube(p(k * 1.307, 0.894, 0.42), p(k * 1.638, 0.894, 0.42), 0.178, 0x838d87, 26, 12)
      B.quad(
        ...[
          [2.42, 1.51],
          [4.53, 4.18],
          [4.49, 4.92],
          [2.21, 4.71],
        ].map(([u, v]) => p(k * 0.08, u, v).toArray()),
        metal,
        26,
      )
      B.tri(
        p(k * 0.087, 4.33, 4.08).toArray(),
        p(k * 0.087, 4.51, 4.93).toArray(),
        p(k * 0.087, 4.29, 4.93).toArray(),
        red,
        26,
      )
      B.tube(p(k * 0.22, 1.89, -3.6), p(k * 0.08, 0.791, -3.35), 0.046, metal, 26, 6)
    }
    B.tube(p(-0.123, 0.797, -3.35), p(0.126, 0.797, -3.35), 0.26, 0x242b2b, 0, 14)
    B.ball(x, 2.48, z - 2.16, 0.524, 0.531, 1.31, 0x405d6b, 95, 16, 9)
    for (const offset of [-0.58, 0.54])
      for (let j = 0; j < 14; j++) {
        const at = (i) =>
          p(Math.cos((PI * i) / 14) * 0.491, 2.49 + 0.5 * Math.sin((PI * i) / 14), -2.16 + offset)
        B.tube(at(j), at(j + 1), 0.026, band, 26, 5)
      }
    B.box(x - 3.54, 0.69, z - 5.21, 2.28, 1.03, 0.22, 0x71675d, 24, 0.63)
    B.sign('歼五战机', x - 3.46, 0.73, z - 5.32, 1.94, 0.48, 0.63 + PI, '#ffedc1')
  }
  function plant(ctx) {
    const { G, rnd } = ctx
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++)
        G.add(
          0.4 + s * (k % 2 ? 5.42 : 5.29),
          86 + k * 5.01,
          1.75 + 0.46 * rnd(),
          11,
          0,
          true,
          true,
        )
      for (let j = 0; j < 7; j++) G.add(s * 16.4, 115 - j * 6.89, 9 + 2 * rnd(), 11, 0, true, true)
      for (let j = 0; j < 5; j++)
        G.add(2 + s * 5.7, -40 - j * 12.76, 10.8 + 3.54 * rnd(), 11, 0, true, true)
      for (let j = 0; j < 10; j++)
        G.add(s * 78.46, 117 - j * 12.63, 8.2 + 5 * rnd(), j % 4 === 1 ? 1 : 10, 0, true)
      for (let i = 0; i < 18; i++)
        G.add(s * 27.64, -4.18 - i * 7.11, 5.81 + rnd() * 4, i % 3 === 0 ? 6 : 0)
      for (let j = 0; j < 14; j++) G.add(s * 16.31 - 12, -200 - j * 8.41, 7 + 5 * rnd(), 10, 0)
      for (let j = 0; j < 26; j++)
        G.add(s * 11.46 - 82, -117 - 11.37 * j, 7.6 + rnd() * 3.41, j % 6 === 0 ? 11 : 0, 0)
    }
    for (let j = 0; j < 16; j++) G.add(204, 126 - j * 11.15, 9 + rnd() * 4, 0)
    for (let j = 0; j < 11; j++) G.add(-26 + 5.91 * j, -194.79, 7.74 + 5.1 * rnd(), 6, 0, true)
  }
  const model = {
    skipGround: new Set([140561500, 180858748]),
    skipBlock: (i) => rowNames.has(i) || i === 171504787,
    open: (x, z) =>
      (Math.abs(x - 2) < 23 && z > -119) ||
      (Math.abs(x) < 34 && z < -150 && z > -200) ||
      (x > 84 && x < 197 && z > -61) ||
      Math.abs(z + 9) < 14 ||
      (x < 10 && x > -30 && z < -203 && z > -344),
    build(ctx) {
      entry(ctx)
      gate(ctx)
      school(ctx)
      square(ctx)
      gardens(ctx)
      northern(ctx)
      field(ctx)
    },
    plant,
    cues: [
      [-1, 0.02, 1.26, 4.11, 0.4, 3.78, 136, 0.68, 1.2],
      [4.1, 6, 7.5, 9.9, 1, 10.55, 62, 0.78, 1.08],
      [11.5, 13.6, 14.5, 16.65, 0, 4, -9, 0.62, 1.07],
      [20.3, 22.9, 24.46, 26.1, 8, 3.52, -177, 0.78, 1.06],
      [28.3, 30.21, 32.1, 34.1, 1, 1, -355, 0.54, 1.04],
      [34.1, 35.6, 36.2, 38, -45, 11, -392, 0.62, 1.06],
      [38.6, 39.71, 40.21, 41.68, -56, 17, -461, 0.51, 1.09],
      [48, 49.91, 51.41, 53.06, -14, 9, -301, 0.59, 1.07],
      [57.1, 59.3, 60.7, 63, 10, 7, -170, 0.74, 1.04],
      [63.1, 66.2, 68, 70.1, 115, 15, -133, 0.72, 1.06],
      [71.1, 72.6, 74.7, 76.3, 141, 2, 54, 0.64, 1.12],
      [81.4, 84.22, 86.1, 89, 93, 3, -46, 0.65, 1.14],
      [94, 97.1, 100.2, 103.9, 0, 9, -1, 0.64, 1.15],
      [105.4, 107.3, 108.5, 110.1, -14, 7, -24, 0.57, 1.1],
      [120.2, 123, 126, 135, 0, 4, -9, 0.75, 1.05],
      [126, 127, 128, 130.1, 0, 4, -9, 0.78, 1.02],
      [132, 135.5, 137, 140, -12, 12, 59, 0.62, 1.08],
    ],
  }
  window.loadCampus = (world, site, report) => Campus.build(world, site, report, model)
})()
