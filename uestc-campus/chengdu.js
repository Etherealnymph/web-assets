/* 成都 · 电子科技大学清水河校区。场景以主楼中轴线为基准，正 Z 朝南门。
 * 轮廓和道路取自开放数据，立面尺寸、花木与轨道为创作性近似。见 SOURCES.md。
 */
;(() => {
  const {
    PI,
    TAU,
    vec,
    clamp,
    ring,
    edges,
    tint,
    mix,
    arch,
    hedge,
    streetLight,
    grandstand,
    bicycle,
    bench,
    routeLine,
  } = Campus
  const ivory = 0xe9e2ce,
    stone = 0xd4c9b7,
    old = 0xb9b1a6,
    stair = 0xbdb9b2,
    glass = 0x304654,
    bronze = 0x554a3d
  function south(ctx) {
    const { B, F } = ctx
    F.rect(-3, 336, 68, 37, 'paved')
    B.plane(-3, 0.113, 336, 70, 38, 0xcac7b9, 16)
    for (const side of [-1, 1]) {
      const x = -3.4 + 13.36 * side
      B.box(x, 1.62, 330, 6.1, 3.2, 6.3, 0xbcb6a7, 1)
      B.box(x, 2.12, 330, 6.17, 1.76, 6.46, 0x234455, 95)
      for (let s of [-1, 1])
        for (let j of [-1, 1]) B.box(x + s * 2.89, 1.74, 330 + j * 3.1, 0.51, 3.47, 0.6, ivory, 1)
      B.box(x, 3.44, 330, 7.54, 0.48, 7.88, 0xd2cbb9, 1)
      B.box(x, 3.77, 330, 7.22, 0.21, 7.48, 0x79766f, 24)
      F.rect(x, 330, 6.87, 6.9, 'building')
      const lane = -3.4 + 5.58 * side
      B.box(lane, 0.42, 330, 1.9, 0.73, 7.39, 0xdcc6a0, 1)
      B.box(lane, 1.65, 330, 1.6, 1.9, 2.2, 0x424d59, 95)
      B.box(lane, 2.82, 330, 2.35, 0.36, 2.68, ivory, 1)
      F.rect(lane, 330, 2.5, 7.5, 'building')
    }
    B.layer('solid', 330)
    B.box(-33, 1.339, 335, 24.1, 2.73, 1.1, 0xbca792, 1)
    B.box(-33, 2.723, 335, 24.31, 0.098, 1.18, 0xd6c5b3, 1)
    B.sign('电子科技大学', -33, 1.78, 335.572, 14.66, 1.42, 0, '#483528')
    B.sign('清 水 河 校 区', -25.8, 0.72, 335.574, 4.4, 0.52, 0, '#46332b')
    F.rect(-33, 335, 25, 2, 'building')
    B.box(-33, 0.25, 336.44, 26, 0.47, 2.1, 0xb5aaa0)
    hedge(ctx, -33, 336.4, 25.83, 1.57, 0.64, 0x63882c)
    for (let i = 0; i < 7; i++) B.box(-43 + i * 3.4, 0.88, 336, 0.23, 0.16, 0.18, 0x494a47)
    for (let i = 0; i < 6; i++) B.plane(-3.4, 0.139, 339 + i * 0.58, 8.22, 0.26, 0xeee6cd)
    for (let j = 0; j < 10; j++)
      for (let s of [-1, 1]) {
        const z = 312 - j * 14.3
        B.box(-3 + s * 7.4, 0.31, z, 1.96, 0.47, 2.1, 0xbbb1a2, 1)
        B.ball(-3 + s * 7.4, 1.24, z, 1.3, 1.06, 1.27, j % 2 ? 0x4d7430 : 0x326335, 91, 10, 7)
        if (j % 2 === 1) streetLight(B, -3 + s * 6, z, true, 0)
      }
    B.layer()
  }
  function mainBuilding(ctx) {
    const { B, F, db } = ctx
    B.plane(-2, 0.036, 93, 195, 113, 0xc6c3bc, 16)
    F.rect(-2, 93, 192, 112, 'paved')
    B.plane(100.1, 0.105, 21, 9.7, 60, 0x68635d, 12)
    F.rect(100.1, 21, 9.7, 60, 'road')
    const blocks = db.blocks.filter((a) => a[0] >= 687370085 && a[0] <= 687370093)
    for (const [id, t, n, h, base, poly] of blocks) {
      const center = id === 687370085,
        top = h + (center ? 1.5 : 0.56),
        side = id === 687370086 || id === 687370087
      F.fill(poly, 'building', 0.36)
      B.band(poly, 0, top, center ? 0xe4dbc7 : ivory, center ? 101 : 100, center ? 4.08 : 4.42, n)
      B.poly(poly, top, 0xc3beb6, 24)
      B.layer('solid', 676)
      for (const r of poly) {
        for (let y of [1.1, 4.18, 8.2, top - 4.52, top - 0.24, top + 0.52])
          B.line(
            r,
            y,
            y > top - 1 ? 1.26 : 0.58,
            y === 1.1 ? stone : ivory,
            1,
            true,
            y === 1.1 ? 2.2 : 0.39,
          )
        edges(r, (x, z, a, b, l) => {
          if (l < 12) return
          const m = Math.round(l / (center ? 8.3 : 8.83))
          for (let j = 0; j <= m; j++) {
            let px = x + (a * j * l) / m,
              pz = z + (b * j * l) / m
            if (center && pz > 39) continue
            B.box(px, (top + 3.9) / 2, pz, 1.13, top - 12, 0.96, stone, 1, Math.atan2(b, a))
            B.box(px, top - 4.6, pz, 1.41, 0.54, 1.31, ivory, 1, Math.atan2(b, a))
          }
        })
      }
      B.layer()
    }
    // Lower glazed link floors leave two vehicle-size open passages on axis.
    for (const s of [-1, 1]) {
      const x = s === -1 ? -98.6 : 100.8
      B.box(x, 14.73, 20.3, 11.8, 13.49, 23.08, stone, 1)
      B.box(x, 13.88, 20.3, 12.04, 7.97, 23.35, glass, 95)
      B.box(x, 8.39, 20.3, 12.1, 0.82, 23.9, ivory, 1)
      B.box(x, 21.58, 20.3, 12.08, 0.72, 23.78, ivory, 1)
      for (let d of [-1, 1]) {
        for (let j = -2; j <= 2; j++)
          B.box(x + j * 2.17, 14.7, 20.3 + d * 11.79, 0.42, 12.22, 0.5, ivory, 1)
        for (let j = -2; j <= 2; j++)
          B.box(x + d * 5.07, 4.04, 20.3 + 4.95 * j, 0.81, 8.08, 0.81, 0xd6cfc3, 1)
      }
      if (s > 0)
        for (let j = 0; j < 4; j++) B.box(x, 7.82, 12.5 + 4.95 * j, 1.81, 0.068, 0.24, 0xfff7d3, 98)
    }
    // Stair flight and five arched entry bays. A second, recessed cornice casts the deep top shadow.
    B.box(0, 8.57, 41.13, 51.1, 9.03, 0.81, stone, 1)
    B.box(0, 13.1, 44.26, 52.1, 1.09, 7.22, 0x9f8f7b, 1)
    B.box(0, 13.57, 44.26, 52.51, 0.32, 7.42, ivory, 1)
    for (let i = -2; i <= 2; i++) arch(B, i * 9.37, 41.63, 4.15, 6.76, 7.41, ivory)
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 9.37
      B.col(x, 47.1, 3.75, 12.81, 0.52, 0x887762, 1, 12, 0.47)
      B.col(x, 47.1, 3.95, 4.77, 0.82, ivory, 1)
      B.col(x, 47.1, 12.22, 12.8, 0.71, old, 1)
    }
    B.box(0, 1.99, 44.12, 50.31, 4.03, 7.26, stair, 24)
    for (let j = 0; j < 23; j++)
      B.box(
        0,
        0.09 + (23 - j) * 0.085,
        47.8 + (j + 0.5) * 0.55,
        49 + j * 0.27,
        (23 - j) * 0.17,
        0.59,
        stair,
        14,
      )
    for (let s of [-1, 1])
      for (let i = 0; i < 23; i++)
        B.box(
          s * (24.65 + i * 0.135),
          0.36 + (23 - i) * 0.085,
          47.8 + (i + 0.5) * 0.55,
          0.83,
          (23 - i) * 0.17 + 0.52,
          0.57,
          stone,
          24,
        )
    F.pathY.push((x, z) =>
      Math.abs(x) < 24.5 && z > 40.2 && z < 60.53
        ? 0.14 + clamp((60.5 - z) / 12.7, 0, 1) * 3.94
        : null,
    )
    for (let x = -27; x <= 27; x += 4.5) {
      B.box(x, 21.61, 40.96, 0.71, 15.44, 1.12, ivory, 1)
      B.box(x, 29.64, 40.97, 1.23, 0.46, 1.35, ivory, 1)
    }
    for (let s of [-1, 1]) {
      const x = s * 29.6
      B.box(x, 19.69, 40.84, 6.23, 19.17, 1.4, stone, 1)
      for (let j = -1; j <= 1; j++) {
        B.box(x + j * 1.67, 19.31, 41.55, 0.87, 15.55, 0.14, glass, 95)
        B.box(x + j * 1.67 + 0.71, 19.4, 41.74, 0.63, 16.13, 0.5, ivory, 1)
      }
    }
    B.box(0, 32.3, 40.8, 72.46, 1.6, 1.98, ivory, 1)
    B.box(0, 35.52, 20, 68.1, 2.27, 35.91, 0xb8b09f, 1)
    for (let x = -32; x <= 32; x += 4) B.box(x, 35.87, 38.26, 0.71, 3.21, 0.99, ivory, 1)
    B.box(0, 37.38, 20, 70.96, 1.02, 38.92, ivory, 1)
    B.box(0, 38.17, 20, 70.66, 0.53, 38.39, stone, 24)
    for (let x of [-22, 0, 22]) B.box(x, 39.28, 16, 12.46, 2.24, 10.81, 0xc6c1b2, 24)
    B.layer('solid', 430)
    for (let i = 0; i < 4; i++) {
      B.plane(-2, 0.104, 66 + i * 4.4, 156, 0.22, 0x7e8286)
    }
    for (let j = 0; j < 15; j++) B.plane((j - 7) * 9.4, 0.106, 70, 0.18, 24, 0x8d8f89)
    // Facing garden and the flag platform, based on the boat-shaped paths and trimmed arcs in the aerial photographs.
    B.plane(-2, 0.12, 117.8, 39, 46, 0x7c9d3d, 10)
    for (let s of [-1, 1]) {
      const x = s * 61.4 - 2
      B.plane(x, 0.12, 118, 55.81, 49.87, 0x82a52f, 10)
      for (let j = 0; j < 4; j++) {
        const a = ring(x, 118, 6.5 + j * 5.16, 4 + j * 5.59, 45, 0, 0.25, TAU - 0.25)
        B.line(
          a,
          0.57,
          j % 2 === 0 ? 1.75 : 1.23,
          j === 1 ? 0x9d3435 : j === 3 ? 0x668926 : 0xb8c52b,
          91,
          false,
          0.84,
        )
      }
      for (let j = 0; j < 7; j++) {
        const q = s * (25 + j * 9.5) - 2
        B.ball(q, 1.12, 94, 1.93, 1.22, 1.42, j % 2 ? 0x354c22 : 0x616e2d, 91, 9, 5)
      }
      hedge(ctx, -2 + s * 15, 117, 45, 1.4, 0.62, 0x577d22, PI / 2)
      hedge(ctx, -2 + s * 6.6, 120, 27.9, 0.93, 0.51, 0x94ab27, PI / 2)
    }
    B.box(-2, 0.36, 116, 7, 0.57, 7, 0xcec8bd, 24)
    B.box(-2, 0.74, 116, 4.5, 0.27, 4.5, 0xdcd5c9, 1)
    B.col(-2, 116, 0.6, 25, 0.19, 0xaaaaa3, 97, 12, 0.095)
    F.rect(-2, 116, 4.2, 4.2, 'building')
    for (let j = 0; j < 12; j++) {
      const P = (i, h) => [
        -1.93 + i * 0.43,
        h - 0.39 * Math.sin((i / 12) * PI),
        116 + 0.28 * Math.sin(i * 0.76),
      ]
      B.quad(P(j, 21.2), P(j + 1, 21.2), P(j + 1, 24.44), P(j, 24.44), 0xd12824, 33)
    }
    for (const [a, h, r] of [
      [1.9, 23.52, 0.395],
      [3.28, 24, 0.128],
      [3.79, 23.57, 0.13],
      [3.76, 23.11, 0.13],
      [3.21, 22.68, 0.13],
    ]) {
      const star = []
      for (let k = 0; k < 10; k++) {
        const t = (k * PI) / 5,
          v = k % 2 ? 0.38 * r : r
        star.push([
          -1.9 + a * 0.43 + Math.sin(t) * v,
          h + Math.cos(t) * v,
          116 + 0.28 * Math.sin(a * 0.76) + 0.12,
        ])
      }
      for (let i = 0; i < 10; i++)
        B.tri(
          [-1.9 + a * 0.43, h, 116 + 0.28 * Math.sin(a * 0.76) + 0.12],
          star[i],
          star[(i + 1) % 10],
          0xffca32,
        )
    }
    B.layer()
  }
  function library(ctx) {
    const { B, F, rnd } = ctx
    const x = -146,
      z = -409,
      oct = (r) => ring(x, z, r, r, 8, PI / 8)
    // Long stone terrace. The two side stairs have clipped corners in plan.
    B.block([oct(57.25)], -0.12, 2.6, 0xc3bdae, 16)
    B.block([oct(53)], 2.6, 4.69, 0xb5b6af, 1)
    B.layer('solid', 1180)
    const main = oct(50.68)
    B.band([main], 4.4, 23.31, 0x50666e, 104, 4.82, 4)
    const q = oct(51.69)
    F.fill([q], 'building', 0.18)
    for (let k = 0; k < 5; k++) {
      const h = k * 4.68 + 4.52
      B.band([oct(52.37)], h, h + 0.81, ivory, 1)
      B.poly([oct(52.4), oct(50.38)], h + 0.81, stone, 1)
    }
    edges(q, (a, b, u, v, l, idx) => {
      const angle = Math.atan2(v, u)
      // Off-axis wings have paired vertical sun shades at every bay.
      for (let i = 0; i <= 12; i++) {
        const d = (l * i) / 12,
          px = a + u * d,
          pz = b + v * d
        if (idx % 2 === 1 && Math.abs(d - l / 2) < 9.35) continue
        B.box(px, 13.91, pz, i % 3 === 0 ? 0.86 : 0.52, 18.59, 2.74, ivory, 1, angle)
        B.box(px, 4.63, pz, 1.1, 0.99, 2.85, old, 1, angle)
      }
      if (idx % 2 === 1) {
        const px = a + u * l * 0.5,
          pz = b + v * l * 0.5
        B.box(px, 15.86, pz, 17.86, 24, 5.86, 0xe0d9c8, 1, angle)
        for (let s of [-1, 1])
          for (let j = -3; j <= 3; j++)
            B.box(
              px + u * j * 1.72 + v * s * 2.96,
              15.73,
              pz + v * j * 1.72 - u * s * 2.96,
              1.25,
              19.5,
              0.22,
              glass,
              95,
              angle,
            )
        B.box(px, 28.19, pz, 19.91, 0.76, 7.21, ivory, 1, angle)
      }
    })
    // Folded white octagon and glazed skylight.
    function slope(ro, ri, h0, h1, c, id) {
      const r = oct(ro),
        w = oct(ri)
      for (let i = 0; i < 8; i++) {
        const j = 2 * i,
          k = (j + 2) % 16
        const p = (a, h, i) => [a[i], h, a[i + 1]]
        B.quad(p(r, h0, j), p(r, h0, k), p(w, h1, k), p(w, h1, j), c, id)
        for (let m = 0; m < 7; m++) {
          const s = m / 7,
            point = (v, h) => vec(mix(v[j], v[k], s), h + 0.073, mix(v[j + 1], v[k + 1], s))
          B.tube(point(r, h0), point(w, h1), m === 0 ? 0.19 : 0.064, ivory, 1, 6)
        }
      }
    }
    B.poly([oct(55)], 24.19, ivory, 24)
    B.band([oct(55)], 23.34, 24.21, ivory, 1)
    slope(55, 26, 24.23, 30.4, 0xd3d0c3, 24)
    B.band([oct(26)], 30.4, 30.9, 0x9ba5a8, 26)
    slope(26, 8, 31, 35, 0x6390a1, 95)
    B.poly([oct(8)], 35, ivory)
    for (let j = 0; j <= 4; j++)
      B.line(oct(26 - 4.5 * j), 31 + j + 0.06, 0.19, ivory, 1, true, 0.19)
    // East face towards Time Square.
    for (let j = 0; j < 28; j++) {
      const w = 38.4 + j * 0.751,
        h = (28 - j) * 0.17
      B.box(-96.27 + j * 0.827, h * 0.5 + 0.107, z, 0.86, h, w, stair, 14)
      for (let s of [-1, 1]) {
        const dz = s * (w * 0.5 + 1)
        B.box(-96.27 + j * 0.827, h * 0.5 + 0.39, z + dz, 0.88, h + 0.66, 2.1, stone, 1)
      }
    }
    F.pathY.push((a, b) =>
      a > -98 && a < -73 && Math.abs(b - z) < 29
        ? 0.13 + 4.73 * clamp((-73 - a) / 23.1, 0, 1)
        : null,
    )
    B.box(-93.38, 12.29, z, 4.18, 1.06, 20.81, ivory, 1)
    B.box(-93.39, 13.33, z, 4.2, 1.25, 19.76, 0x4d4e4c)
    B.sign('图 书 馆', -91.25, 13.34, z, 5.24, 1.11, -PI / 2, '#f1d59b')
    for (let j = -3; j <= 3; j++) {
      B.box(-94.17, 7.31, z + j * 2.39, 1.2, 5.15, 2.32, 0x365260, 95)
      B.box(-93.54, 7.5, z + j * 2.39, 0.22, 5.01, 0.094, 0xd4cec3, 26)
    }
    for (let s of [-1, 1]) {
      B.plane(-88, 0.15, z + s * 39, 24, 8, 0x658337, 10)
      for (let j = 0; j < 18; j++)
        B.box(
          -95.85 + j * 0.98,
          1.48 - j * 0.072,
          z + s * (35 + j * 0.31),
          1.04,
          2.93 - j * 0.145,
          9.22,
          0x779f31,
          91,
        )
      B.box(-80, 0.17, z + s * 49.4, 17, 0.38, 1.62, 0x934d3d, 91)
    }
    const X = -4.8,
      Z = -407.46
    B.poly([ring(X, Z, 31.47, 31.47, 76)], 0.126, 0xc9c4ba, 16)
    for (let j = 0; j < 6; j++)
      B.line(
        ring(X, Z, 4.2 + j * 4.77, 4.2 + j * 4.77, 84),
        0.157,
        j % 2 ? 0.53 : 1.2,
        j === 5 ? 0x9d7960 : 0x949694,
        0,
        true,
      )
    for (let j = 0; j < 36; j++) {
      const a = (j * PI) / 18,
        r = 22.7
      B.plane(
        X + r * Math.cos(a),
        0.17,
        Z + r * Math.sin(a),
        j % 3 === 0 ? 10 : 7,
        0.22,
        0x979187,
        0,
        a,
      )
    }
    B.col(X, Z, 0.16, 0.42, 3.8, 0x7b817c, 24, 32)
    F.fill([ring(X, Z, 29)], 'paved')
    B.plane(-52, 0.112, -407.3, 47, 18.33, 0xc9c7bd, 16)
    B.plane(47, 0.116, -407.3, 49, 14.16, 0xd3ccbc, 16)
    for (let s of [-1, 1]) {
      B.plane(-46, 0.086, -407.3 + s * 37, 56, 36, 0x90a843, 10)
      for (let i = 0; i < 5; i++) bench(B, -29 - i * 7.3, -407.3 + s * 11, s > 0 ? PI : 0)
    }
    B.layer('solid', 305)
    for (let i = 0; i < 14; i++)
      bicycle(
        B,
        -233 + i * 1.12,
        -453,
        0.046,
        1.56 + (rnd() - 0.5) * 0.22,
        i % 2 ? 0xa99a43 : 0x4997a6,
      )
    B.layer()
  }
  function museum(ctx) {
    const { B, F } = ctx,
      x = -206.3,
      z = -332.2
    const base = (r) => ring(x, z, r, r * 0.956, 32)
    B.block([base(31.03)], -0.36, 1.17, 0xb3a893, 24)
    B.block([base(25.62)], 1.16, 8.98, glass, 95)
    B.block([base(27.3)], 5.2, 5.86, stone, 1)
    for (let i = 0; i < 32; i++) {
      const a = (i * PI) / 16
      B.col(x + 27.41 * Math.cos(a), z + 26.18 * Math.sin(a), 1.17, 9.36, 0.468, ivory, 1, 8, 0.37)
    }
    B.block([base(29.32)], 9.23, 10.32, ivory, 1)
    B.block([base(26.46)], 10.3, 11.5, 0xd0d1cf, 24)
    B.ball(x, 11.44, z, 19.68, 2.33, 19.13, 0xf3efdb, 26, 32, 8)
    B.box(x + 28.27, 8.59, z, 1.41, 1.27, 16.96, 0xc9c1aa, 1)
    B.sign('电子科技博物馆', x + 29, 8.56, z, 12.1, 1.27, -PI / 2, '#4a4541')
    F.fill([base(26.17)], 'building')
    F.pathY.push((a, b) =>
      Math.abs(b - z) < 7 && a > x + 28.2 && a < x + 32.71
        ? 0.12 + 1.06 * clamp((32.53 - a + x) / 2.55, 0, 1)
        : Math.hypot(a - x, (b - z) / 0.956) < 31.3
          ? 1.18
          : null,
    )
    F.line([x + 27.52, z - 5, x + 27.52, z + 5], 0.38, 'building')
    for (let i = 0; i < 32; i++)
      F.rect(
        x + 27.41 * Math.cos((i * PI) / 16),
        z + 26.18 * Math.sin((i * PI) / 16),
        1.11,
        1.11,
        'building',
      )
    for (let i = 0; i < 6; i++)
      B.box(x + 30 + i * 0.41, (6 - i) * 0.088 + 0.12, z, 0.5, (6 - i) * 0.181, 14, stone, 1)
  }
  function sports(ctx) {
    const { B, F, db } = ctx
    grandstand(ctx, 510, 6, PI / 4)
    for (const [id, t, n, h, base, a] of db.blocks) {
      if (id === 601600526) {
        B.poly(a, 0.102, 0xc9c3b9, 16)
        F.fill(a, 'paved')
      }
    }
    // Circular gym, projecting drum, glazed ribbon windows and tapered roof seams.
    const x = 245,
      z = 181,
      R = 56
    F.fill([ring(x, z, 59.27)], 'building')
    B.col(x, z, 0.05, 2.6, R + 3, old, 16, 72)
    B.col(x, z, 2.6, 19, R - 4.4, 0x325269, 95, 72, R - 0.3)
    B.col(x, z, 18.8, 20.6, R + 0.53, 0x949692, 26, 72, R + 2.9)
    B.col(x, z, 20.5, 21.28, R + 3, 0xe5e8db, 26, 72, R + 2.7)
    B.ball(x, 20.9, z, 58.7, 7.98, 58.7, 0xb7bfc1, 26, 64, 16)
    B.col(x, z, 28.65, 29.3, 6.99, 0xc6ccc9, 26, 40)
    for (let i = 0; i < 84; i++) {
      const a = (i * TAU) / 84,
        l = Math.cos(a),
        d = Math.sin(a),
        p = (r, h) => vec(x + r * l, h, z + r * d)
      B.tube(p(51.31, 2.47), p(55.96, 19), i % 4 === 0 ? 0.64 : 0.14, ivory, 26, 6)
      B.tube(p(58.6, 21.14), p(43.92, 26.37), 0.135, ivory, 26, 5)
      B.tube(p(43.92, 26.37), p(23.62, 28.37), 0.135, ivory, 26, 5)
    }
    for (let i = 0; i < 3; i++)
      B.col(x, z, 4.3 + i * 5, 4.79 + i * 5, 52.6 + i * 1.16, ivory, 26, 72)
    B.box(299, 6.48, 181, 9.42, 1.17, 32, ivory, 1)
    B.sign('体育馆', 304, 6.44, 181, 5.94, 1.24, -PI / 2, '#383d44')
    const pp = (r) => ring(340, 88, r * 1.088, r * 0.852, 56, -0.79)
    B.block([pp(45.6)], 0.1, 12.2, 0x51707d, 95)
    B.block([pp(47.1)], 12, 13.88, 0xe6e7df, 24)
    F.fill([pp(46)], 'building')
    for (let j = 0; j < 12; j++) {
      const e = (j / 12) * PI * 0.5,
        f = ((j + 1) / 12) * PI * 0.5
      const a = pp(47.1 * Math.cos(e)),
        b = pp(47.1 * Math.cos(f)),
        h = 13.82 + Math.sin(e) * 10,
        k = 13.82 + Math.sin(f) * 10
      for (let i = 0; i < a.length; i += 2) {
        const m = (i + 2) % a.length
        B.quad(
          [a[i], h, a[i + 1]],
          [a[m], h, a[m + 1]],
          [b[m], k, b[m + 1]],
          [b[i], k, b[i + 1]],
          i % 14 === 0 ? 0xbcc4c6 : 0xe0e3de,
          26,
        )
      }
    }
    B.line(pp(45.56), 5.87, 0.38, ivory, 1, true, 0.88)
    B.line(pp(46.1), 8.41, 0.49, ivory, 1, true, 0.36)
  }

  function detail(ctx) {
    const { B, F, db, rnd } = ctx
    // Paired avenues and the lower pedestrian path on the east shore.
    B.layer('solid', 430)
    for (let i = 0; i < 24; i++) {
      const z = -104 - 18.5 * i,
        x = 98.41 + z * 0.0025
      for (let a of [-1, 1]) {
        streetLight(B, x + 5.77 * a, z, true, 0)
        if (i % 3 === 1) bench(B, x + 9.1 * a, z + 4, (a * PI) / 2)
      }
    }
    B.layer('solid', 168)
    for (let i = 0; i < 6900; i++) {
      const z = -96 - 447 * rnd(),
        x = 98.41 + z * 0.0025 + (rnd() > 0.5 ? 1 : -1) * (3.3 + 6.8 * rnd())
      if (Math.abs(z + 408) < 9) continue
      const c = [0xe6b143, 0x996329, 0xf9ca32, 0xa46f1f, 0xe7aa31][i % 5]
      const w = 0.033 + rnd() * 0.13
      B.tri([x - w, 0.125, z], [x + w, 0.13, z + w * 0.5], [x, 0.151, z + w], c)
    }
    for (let i = 0; i < 14; i++)
      bicycle(B, -63 + i * 1.22, 81, 0.085, -1.26 + 0.49 * rnd(), i % 3 === 0 ? 0xffbd27 : 0x398bb4)
    B.layer()
    // The teaching courtyard blocks flank the lake.
    Campus.entrance(ctx, 217.3, -459.54, 0.01, '立人楼', 16, ivory)
    Campus.entrance(ctx, 128.71, -635.88, 0, '品学楼', 13.35, ivory)
    F.rect(217.3, -448.8, 19.3, 15.37, 'paved')
    B.plane(217.3, 0.127, -447.1, 19.3, 15.37, 0xc7c4b9, 16, 0.01)
    for (const [x, z, w, h] of [
      [128.68, -635.89, 15.6, 16.2],
      [217.33, -459.56, 16, 16.6],
    ]) {
      for (const d of [-1, 1])
        for (let i = 0; i < 3; i++) {
          B.box(x + d * (w / 2 - 0.24 - 0.72 * i), h * 0.5, z + 0.32, 0.29, h, 0.58, 0xf1e8d9, 1)
        }
      B.box(x, h + 0.22, z + 0.27, w + 0.71, 0.71, 1.51, ivory, 1)
    }
    for (let i = 0; i < 7; i++) {
      B.box(250, 0.17 + i * 0.118, -411 - i * 0.81, 91, 0.29 + i * 0.236, 0.95, stair, 14, -0.315)
    }
    for (let i = 0; i < 25; i++) {
      const x = 303.5 - i * 4.04,
        z = -428.1 + i * 1.32
      B.col(x, z, 1.31, 2.46, 0.076, 0x65523a, 23, 6)
      if (i > 0) {
        for (let h of [1.76, 2.42])
          B.tube(vec(x, z * 0 + h, z), vec(x + 4.04, h, z - 1.32), 0.061, 0x6c5640, 23, 7)
      }
    }
    for (let j = 0; j < 5; j++)
      ctx.actors.push([237 + j * 3.4, -394 + (j % 2) * 3.8, 0.03, rnd() * TAU, 2])
    for (let i = 0; i < 6; i++)
      ctx.actors.push([-263 - i * 2.4, -294 + 3.5 * (i % 3), 0.03, rnd() * TAU, 2])
    for (let i = 0; i < 6; i++) {
      const x = -29.2 + i * 10.9
      for (let k = 0; k < 5; k++) {
        const angle = (TAU * k) / 5
        for (let j = 0; j < 10; j++) {
          const p = (t) =>
            vec(
              x + t * Math.cos(angle) * 2.7,
              0.09 + Math.sin(PI * t) * (i === 2 || i === 3 ? 4.9 : 2.69),
              -54 + t * Math.sin(angle) * 2.9,
            )
          B.tube(p(j / 10), p((j + 1) / 10), 0.075, 0xd1e4df, 98, 4)
        }
      }
    }
    for (let i = 0; i < 15; i++) {
      const x = -90 + 190 * rnd(),
        z = 145 + 14 * rnd()
      if (Math.abs(x) < 10) continue
      ctx.actors.push([x, z, 0.115, rnd() * TAU, 0])
    }
  }
  function plant(ctx) {
    const { G, rnd, B } = ctx
    for (let j = 0; j < 56; j++) {
      const z = -95.21 - j * 8.11,
        x = 98.41 + z * 0.0025
      if (Math.abs(z + 407) < 9 || Math.abs(z + 338) < 5) continue
      for (let s of [-1, 1]) {
        G.add(
          x + s * (6.43 + 0.25 * rnd()),
          z,
          12.81 + 4.42 * rnd(),
          rnd() < 0.18 ? 8 : 2,
          0,
          true,
          true,
        )
        G.add(x + s * 15.01, z - 1.6, 10 + 5 * rnd(), j % 5 ? 2 : 0, 0, true, true)
        if (j < 37) G.add(x + s * 23.5, z, 9 + 8 * rnd(), j % 4 === 2 ? 4 : 2, 0, true, false)
      }
    }
    for (let s of [-1, 1]) {
      for (let j = 0; j < 18; j++) {
        const z = 171 + j * 8.48
        G.add(-3 + s * 11.81, z, 11.6 + rnd() * 3.73, j % 5 ? 0 : 1, 0, true)
        G.add(-3 + s * 27, z, 10 + rnd() * 6, j % 6 === 2 ? 4 : 2, 0, true)
      }
      for (let j = 0; j < 15; j++)
        G.add(s * (53 + j * 8.65), 68.13, 5 + 3.1 * rnd(), j % 3 === 0 ? 4 : 0, 0, true)
      for (let j = 0; j < 10; j++) G.add(s * (27 + j * 13.42), -88.04, 8 + 5 * rnd(), 2, 0, true)
      for (let j = 0; j < 21; j++)
        if ((j < 8 || j > 10) && s === 1)
          G.add(153 + j * 7, -448, 6 + 5 * rnd(), j % 2 ? 2 : 3, 0, true)
      for (let j = 0; j < 21; j++)
        G.add(-165 - j * 7.01, -204 + s * 36.1, 6 + 5 * rnd(), j % 2 ? 2 : 3)
    }
    for (let j = 0; j < 29; j++)
      for (let s of [-1, 1]) G.add(-99 + s * 7.7, -95 - j * 8.32, 9 + 6 * rnd(), j % 5 ? 2 : 8)
  }
  const model = {
    cues: [
      [-1, -0.1, 1.4, 4.45, -25, 2.7, 334, 0.64, 1.16],
      [8, 11.5, 15.2, 19.5, 0, 15.2, 40, 0.85, 1.04],
      [28.8, 31.8, 34.12, 37.3, -141, 16, -410, 0.78, 1.035],
      [39.4, 42, 44, 47, 192, 15, -659, 0.65, 1.11],
      [46, 48.75, 49.4, 52.2, 263, 12, -470, 0.46, 1.09],
      [52, 54.4, 56.4, 59.6, 447, 22, -257, 0.62, 1.06],
      [60.9, 62.5, 64.3, 66.3, 553, 4, 43, 0.74, 1.14],
      [70.5, 73.5, 77.1, 81.3, 273, 17, 143, 0.6, 1.14],
      [81, 85, 91.5, 94.5, 5, 18, 15, 0.79, 1.055],
      [97, 100, 104, 106, -233, 11, -291, 0.6, 1.07],
      [104.6, 107.7, 110, 113, -199, 7.5, -338, 0.72, 1.11],
      [113, 116.9, 120, 123.8, -124, 17, -406, 0.77, 1.14],
      [130.8, 134.8, 138.6, 141, -118, 14, -412, 0.58, 1.073],
      [137.5, 142, 144, 148, -106, 13.1, -409, 0.91, 1.22],
      [159, 162, 164, 167, 113, 6, -969, 0.6, 1.08],
      [173.6, 177, 180, 183, 311, 8, -1108, 0.68, 1.06],
      [194, 197, 201, 204, -173, 8, -1080, 0.75, 1.06],
      [211, 215, 219, 223, -444, 11, -1238, 0.71, 1.12],
      [228, 230, 233, 236, -469, 10, -994, 0.71, 1.05],
      [243, 247, 249, 252, -337, 5, -479, 0.57, 1.12],
      [265, 268, 272, 275, -402, 10, 31, 0.61, 1.03],
      [281, 284, 287, 289, -413, 8, 158, 0.72, 1.15],
      [289, 292, 294, 296, -342, 13, 280, 0.6, 1.06],
    ],
    skipGround: new Set([808264789, 596913739]),
    drawBlock: Campus.buildDistrictBlock,
    prune: Campus.trimSouthGarden,
    skipBlock: (i) =>
      i === 618752446 ||
      i === 687370083 ||
      (i >= 687370085 && i <= 687370093) ||
      i === 843471834 ||
      i === 843471835 ||
      (i >= 806848391 && i <= 806848402) ||
      [217855275, 217855276, 217855279, 601600526, 8407525].includes(i),
    open: (x, z) =>
      (x > -158 && x < 135 && z > -493 && z < -339) ||
      (Math.abs(x) < 99 && z > 43 && z < 159) ||
      (Math.abs(x - 97) < 19 && z < 0 && z > -539) ||
      (Math.abs(x + 3) < 15 && z >= 160) ||
      (Math.abs(x) < 94 && z > -88 && z < 32) ||
      (Math.abs(x - 218) < 14 && z >= -460 && z < -426),
    build(ctx) {
      south(ctx)
      mainBuilding(ctx)
      library(ctx)
      museum(ctx)
      sports(ctx)
      detail(ctx)
      Campus.districts(ctx)
    },
    plant,
  }
  window.loadCampus = (world, site, report) => Campus.build(world, site, report, model)
})()
