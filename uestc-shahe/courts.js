/* 沙河西操场。按测绘球场位置定位。硬地颜色、遮阳棚与球台样式参考校方照片。
 * The tables show the 18 additions in the campus report. Their arrangement
 * and the gates between the courts are approximations for the walking tour. */
;(() => {
  const { bay, ring, PI, tint } = Campus
  const lines = 0xf2f3e4
  const steel = 0x235156
  const side = 0x4179a9
  const tennis = [-217.698, -197.851, -0.7135],
    ball = [-106.13, -111.73, -0.3476]
  // These courts replace only the corresponding imported paint patches.
  const grounds = [
    695763865, 695763866, 695763867, 695763868, 665501082, 665501083, 665501084, 665501085,
    665501086, 665501087, 665501088, 665501089, 665501090, 665501091,
  ]
  const south = [
    [-18.9, 63.7],
    [0.1, 64.1],
    [19, 64.5],
    [-37.8, 63.5],
    [-19, 31.9],
    [0.1, 32.3],
    [19, 32.5],
    [-19.3, -0.1],
    [0, 0],
    [19.1, 0.2],
  ]
  function mesh({ B, F }, p, ax, az, bx, bz, high, paint = steel, screen = false) {
    const len = Math.hypot(bx - ax, bz - az)
    const n = Math.ceil(len / 4.75)
    const color = screen ? 0xf2f1e8 : paint
    B.layer('solid', 211)
    const bar = (y) => p.rod([ax, y, az], [bx, y, bz], 0.037, color)
    bar(high)
    bar(0.34)
    const foot = screen ? high - 0.54 : 0.305
    B.quad(
      p.xyz(ax, foot, az),
      p.xyz(bx, foot, bz),
      p.xyz(bx, high, bz),
      p.xyz(ax, high, az),
      paint,
      116,
      Math.round(len * 6.21),
      Math.round((high - foot) * 6.21),
    )
    if (screen) {
      B.quad(
        p.xyz(ax, 0.345, az),
        p.xyz(bx, 0.345, bz),
        p.xyz(bx, high - 0.53, bz),
        p.xyz(ax, high - 0.53, az),
        0x374848,
        0,
      )
      bar(high - 0.53)
    }
    for (let i = 0; i <= n; i++) {
      const u = ax + ((bx - ax) * i) / n,
        v = az + ((bz - az) * i) / n
      p.col(u, v, 0.085, high + 0.037, 0.052, color, 26, 0.052, 6)
    }
    F.line([...p.point(ax, az), ...p.point(bx, bz)], 0.853, 'building')
    B.layer()
  }
  function sunshade(B, p, u, v) {
    B.layer('solid', 168)
    const blue = 0x3684ad
    const point = (i, k) =>
      p.xyz(u + Math.sin(k * 0.314) * 1.112, 2.061 + Math.cos(k * 0.314) * 0.546, v + i * 2.92)
    for (let j = -5; j < 5; j++)
      B.quad(
        point(-1, j),
        point(1, j),
        point(1, j + 1),
        point(-1, j + 1),
        tint(blue, 1 - 0.023 * (j % 2)),
        26,
      )
    for (const s of [-1, 1]) {
      for (const t of [-1, 1])
        p.col(u + s * 1.101, v + t * 2.82, 0.13, 2.08, 0.043, steel, 26, 0.043, 6)
      p.box(u + s * 1.1, 2.062, v, 0.094, 0.14, 5.863, blue, 26)
      for (let j = -5; j < 5; j++) {
        const a = (k) => [
          u + Math.sin(k * 0.314) * 1.112,
          2.059 + Math.cos(k * 0.314) * 0.546,
          v + s * 2.925,
        ]
        p.rod(a(j), a(j + 1), 0.038, 0x8abcc8, 26, 5)
      }
      p.box(u + s * 0.24, 0.586, v, 0.395, 0.082, 4.889, 0xd2d7ce, 26)
      for (let j = -1; j <= 1; j++)
        p.box(u + s * 0.24, 0.35, v + j * 2.03, 0.19, 0.43, 0.092, steel, 26)
    }
    p.box(u, 0.822, v, 0.128, 0.47, 4.88, steel, 26)
    p.fill(u, v, 0.962, 4.96)
    for (const t of [-1, 1]) p.fill(u, v + t * 2.815, 2.167, 0.13)
    B.layer()
  }
  function tennisRow(ctx) {
    const { B } = ctx,
      p = bay(ctx, ...tennis)
    p.plane(-8.4, 0.135, 0, 73.82, 35.5, 0x4987bb, 33)
    p.fill(-8.4, 0, 73.82, 35.5, 'paved')
    for (const u of [18.8, 0, -18.3, -36]) {
      p.plane(u, 0.146, 0, 10.97, 23.77, 0x344f7c, 33)
      p.plane(u, 0.163, 0, 0.078, 12.81, lines, 0)
      for (const t of [-1, 1]) {
        for (const x of [4.115, 5.485]) p.plane(u + t * x, 0.166, 0, 0.085, 23.83, lines, 0)
        p.plane(u, 0.17, t * 11.885, 11.055, 0.094, lines, 0)
        p.plane(u, 0.168, t * 6.4, 8.28, 0.085, lines, 0)
        p.plane(u, 0.172, t * 11.742, 0.085, 0.212, lines, 0)
        p.col(u + t * 6.392, 0, 0.125, 1.226, 0.047, steel, 26, 0.045, 7)
        const x = u + t * 6.392
        B.quad(
          p.xyz(u, 0.162, 0),
          p.xyz(x, 0.162, 0),
          p.xyz(x, 1.2, 0),
          p.xyz(u, 1.054, 0),
          0x182d34,
          116,
          84,
          13,
        )
        p.rod([u, 1.06, 0], [x, 1.21, 0], 0.026, lines, 0)
      }
      p.box(u, 0.61, 0, 0.064, 0.92, 0.041, lines, 0)
      p.fill(u, 0, 12.81, 0.246, 'building', 0.255)
    }
    mesh(ctx, p, -45.18, -17.54, 28.37, -17.54, 3.94)
    for (const u of [-45.18, 28.37]) {
      mesh(ctx, p, u, -17.54, u, -2, 3.94)
      mesh(ctx, p, u, 2, u, 17.54, 3.94)
    }
    for (const u of [-36, -18.3, 0, 18.8]) mesh(ctx, p, u - 7.24, 17.54, u + 7.24, 17.54, 3.87)
    for (const u of [-27.04, -9.16, 9.3]) {
      for (const sign of [-1, 1]) mesh(ctx, p, u, sign * 6.1, u, sign * 13.8, 2.81)
      sunshade(B, p, u, 0)
    }
    // Side entrances take the walker round the central nets.
    for (let u of [-44.98, -9.16, 28.19]) for (const v of [-11.81, 11.81]) p.lamp(u, v, 6.95)
  }
  function rim(B, p, x, z, t) {
    const post = z + 14.49 * t,
      board = z + 12.73 * t,
      center = z + 12.245 * t
    p.box(x, 1.726, post, 0.189, 3.16, 0.238, 0x155260, 26)
    p.box(x, 3.346, z + t * 13.645, 0.206, 0.174, 1.9, 0x226670, 26)
    p.rod([x, 2.3, post], [x, 3.35, board], 0.062, steel)
    p.fill(x, post, 0.425, 0.401)
    p.box(x, 3.65, board, 1.8, 1.05, 0.106, 0xd9e9e4, 24)
    p.box(x, 3.65, board - 0.059 * t, 1.72, 0.972, 0.019, 0x7d9eaa, 26)
    for (const s of [-1, 1]) {
      p.box(x + 0.313 * s, 3.438, board - 0.091 * t, 0.038, 0.451, 0.02, lines, 0)
      p.box(x, 3.438 + 0.218 * s, board - 0.091 * t, 0.656, 0.032, 0.02, lines, 0)
    }
    p.box(x, 3.171, board - 0.165 * t, 0.145, 0.063, 0.248, 0xb54427, 26)
    B.line(ring(...p.point(x, center), 0.243, 0.243, 14), 3.194, 0.042, 0xd9532f, 26, true, 0.037)
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5
      const pt = (a, y, r) => [x + Math.cos(a) * r, y, center + Math.sin(a) * r]
      p.rod(pt(a, 3.19, 0.229), pt(a + 0.33, 2.805, 0.133), 0.008, lines, 0, 4)
    }
  }
  function basketball(ctx, p) {
    const { B } = ctx
    p.plane(0, 0.124, 32, 57.95, 96.09, 0x587c9f, 33)
    p.fill(0, 32, 57.95, 96.09, 'paved')
    p.plane(-38.1, 0.124, 63.7, 19.06, 31.55, 0x587c9f, 33)
    p.fill(-38.1, 63.7, 19.06, 31.55, 'paved')
    for (const [x, z] of south) {
      p.plane(x, 0.137, z, 15.01, 28.08, 0x304c6b, 33)
      p.plane(x, 0.157, z, 15.02, 0.086, lines, 0)
      B.line(ring(...p.point(x, z), 1.808, 1.808, 22), 0.162, 0.086, lines, 0, true)
      for (const t of [-1, 1]) {
        p.plane(x + t * 7.5, 0.151, z, 0.085, 28, lines, 0)
        p.plane(x, 0.159, z + t * 14, 15, 0.095, lines, 0)
        p.plane(x, 0.141, z + 11.115 * t, 4.88, 5.78, side, 33)
        p.plane(x, 0.152, z + 8.22 * t, 4.88, 0.085, lines, 0)
        for (const s of [-1, 1]) {
          p.plane(x + 2.44 * s, 0.153, z + 11.115 * t, 0.085, 5.78, lines, 0)
          p.plane(x + 6.608 * s, 0.153, z + 12.41 * t, 0.085, 3.18, lines, 0)
        }
        B.line(ring(...p.point(x, z + 8.22 * t), 1.8, 1.8, 22), 0.162, 0.089, lines, 0, true)
        const arc = []
        for (let i = -13; i <= 13; i++) {
          const a = (1.367 * i) / 13
          arc.push(...p.point(x + Math.sin(a) * 6.75, z + t * (12.23 - Math.cos(a) * 6.75)))
        }
        B.line(arc, 0.159, 0.085, lines, 0)
        B.layer('solid', 207)
        rim(B, p, x, z, t)
        B.layer()
      }
    }
  }
  function table(B, p, u, v) {
    const legs = 0xa13428,
      white = 0xe4f1f3
    p.box(u, 0.875, v, 2.74, 0.05, 1.525, 0x28578d, 26)
    p.plane(u, 0.902, v, 2.711, 0.012, white, 0)
    for (const s of [-1, 1]) {
      p.plane(u, 0.903, v + s * 0.749, 2.73, 0.018, white, 0)
      p.plane(u + s * 1.355, 0.903, v, 0.019, 1.512, white, 0)
      p.box(u, 0.832, v + s * 0.716, 2.702, 0.046, 0.039, 0x224e70, 26)
      p.box(u, 0.985, v + s * 0.816, 0.04, 0.191, 0.037, legs, 26)
      p.rod([u + s * 0.88, 0.242, v - 0.604], [u + s * 0.88, 0.242, v + 0.604], 0.023, legs)
      for (const t of [-1, 1]) {
        const edge = v + 0.586 * t
        const arch = [
          [1.206, 0.134],
          [0.93, 0.53],
          [0.53, 0.762],
          [0, 0.833],
        ]
        for (let i = 1; i < arch.length; i++) {
          const pt = ([dx, y]) => [u + s * dx, y, edge]
          p.rod(pt(arch[i - 1]), pt(arch[i]), 0.024, legs, 26, 5)
        }
        p.rod([u + s * 0.641, 0.724, edge], [u + s * 0.293, 0.398, edge], 0.019, legs, 26, 5)
      }
      p.box(u, 0.414, v + s * 0.586, 0.68, 0.039, 0.04, legs)
    }
    p.box(u, 0.981, v, 0.016, 0.152, 1.608, 0x9d3640, 26)
    p.box(u, 1.063, v, 0.023, 0.009, 1.603, 0xe18a85, 26)
    p.fill(u, v, 2.763, 1.548, 'building', 0.041)
  }
  function ping(ctx, p) {
    const { B, F } = ctx
    const edges = [
      [-28.95, -15.9],
      [-19, -37.6],
      [-6.315, -33.2],
      [4.4, -31.3],
      [7.58, -45.72],
      [26.71, -24.68],
      [28.82, -15.9],
    ]
    const outline = [edges.flatMap((q) => p.point(...q))]
    B.poly(outline, 0.14, 0x4686bd, 33)
    F.fill(outline, 'paved')
    // Keep the connections to the running track, the north walk and the
    // east road clear. The freestanding northern screens are in two pieces.
    mesh(ctx, p, -27.89, -18.2, -19, -37.6, 2.725, 0x8a9a9a, true)
    mesh(ctx, p, -19, -37.6, -15.32, -36.32, 2.725, 0x8a9a9a, true)
    mesh(ctx, p, -11.21, -34.88, 4.4, -31.3, 2.725, 0x8a9a9a, true)
    mesh(ctx, p, 4.4, -31.3, 7.58, -45.72, 2.725, 0x8a9a9a, true)
    mesh(ctx, p, 7.58, -45.72, 23, -28.82, 2.725, 0x8a9a9a, true)
    mesh(ctx, p, 25.58, -25.98, 28.6, -16, 2.725, 0x8a9a9a, true)
    B.layer('solid', 121)
    for (let i = -3; i <= 3; i++) table(B, p, i * 6.63, -20.98)
    for (let i = -3; i <= 3; i++) table(B, p, i * 6.63, -26.63)
    for (const [x, z] of [
      [-16.8, -32.65],
      [-10.39, -31.335],
      [9.32, -36.52],
      [14.36, -31.56],
    ])
      table(B, p, x, z)
    B.layer()
  }
  function build(ctx) {
    const p = bay(ctx, ...ball)
    tennisRow(ctx)
    basketball(ctx, p)
    ping(ctx, p)
    for (const [name, , x, z] of ctx.site.places) {
      if (['乒乓球场', '网球场边线', '室外篮球场'].includes(name)) ctx.F.markViewpoint(x, z)
    }
  }
  Campus.shaheCourts = { grounds, build }
})()
