/* 紫金港西区 · 浙江大学艺术与考古博物馆
 * The mapped footprint determines the outer boundary. Heights and setbacks
 * approximate the public architectural photographs listed in SOURCES.md.
 * Local +z faces the pedestrian plaza. The origin is the Fang Wen entrance. */
;(() => {
  const { bay, PI } = Campus
  const wall = 0xc8c6bd,
    silver = 0xdad9d4,
    cap = 0xb6b4ab,
    fin = 0x777a79
  const glass = 0x486471,
    dark = 0x424c4e,
    pale = 0xe1dfd7
  const colours = [0xd8d6ce, 0xe7e4db, 0xeae5dc, 0xb2b2af, 0xdbdbd7, 0xede8df]
  const origin = [-797, 588.05, -0.002]
  // One strip per exposed accent tile. Most of the cladding stays a single
  // surface. The fine red and pearl weave is culled at the far range.
  function weave(ctx, x, z, w, y, h, a = 0, red = true) {
    const { B } = ctx
    const b = bay(ctx, ...origin)
    const face = bay(ctx, ...b.point(x, z), origin[2] + a)
    const nx = Math.max(1, Math.round(w / 3.02)),
      ny = Math.max(1, Math.round(h / 1.09))
    const dx = w / nx,
      dy = h / ny
    B.layer('solid', 360)
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const at = i * dx - w / 2 + 0.043
        const l = y + j * dy + dy * ((i + j) % 2 ? 0.12 : 0.54)
        const tone =
          red && ((j < ny * 0.39 && i % 3 !== 0) || (j >= ny - 2 && i % 4 === 2))
            ? 0x924940
            : colours[(i * 7 + j * 11) % 6]
        const quad = (u, v) => face.xyz(at + u, l + v, 0.069)
        const width = dx - 0.09,
          height = dy * 0.23
        B.quad(quad(0, 0), quad(width, 0), quad(width, height), quad(0, height), tone, 1)
      }
    }
    B.layer()
  }
  function halls(ctx, b) {
    const { B } = ctx
    function wing(x1, z1, x2, z2, h, c = wall, mat = 14, n = 1) {
      const w = x2 - x1,
        d = z2 - z1,
        x = x1 + w / 2,
        z = z1 + d / 2
      const r = b.rect(x, z, w, d)
      B.band([r], -0.1, h, c, mat, mat === 120 ? 1.76 : 3, n)
      B.poly([r], h, cap, 25)
      B.line(r, h + 0.157, 0.225, silver, 14, true, 0.425)
    }
    // Tall academic wing, projecting sun screen, north-facing work rooms.
    wing(-69.7, -84.6, -43.6, -59.7, 21.96)
    wing(-43.59, -84.64, 77.76, -65.95, 22.13)
    wing(-41.9, -66, 63.27, -55.59, 12.346)
    wing(-69.78, -84.83, 77.82, -84.56, 21.89, 0xadb6b8, 104, 4)
    for (const [x, v, w] of [
      [-56.75, -59.63, 26],
      [-15, -65.83, 56.5],
      [60, -65.83, 35.27],
    ]) {
      weave(ctx, x, v, w, 12.54, 9.47)
      for (let k = 0; k < Math.floor(w / 9.4); k++) {
        const u = x - w / 2 + 5 + k * 9.4
        b.panes(u, v + 0.155, 16.55, 7.64, 2.33, 5, 1, glass, fin)
      }
    }
    weave(ctx, 77.83, -75.25, 18.41, 0, 21.83, -PI / 2, false)
    b.box(28.124, 17.37, -63.2, 28.288, 9.817, 5.877, dark, 31)
    b.box(28.124, 22.343, -63.2, 28.615, 0.214, 6.116, silver)
    for (let i = 0; i < 50; i++)
      b.box(14.076 + i * 0.573, 17.412, -60.103, 0.088, 9.89, 0.55, fin, 26)
    for (const y of [12.69, 16.75, 20.89, 22.091])
      b.box(28.124, y, -60.013, 28.56, 0.148, 0.535, cap, 26)
    // The long bar, two recessed garden notches, west and east galleries.
    wing(-72.46, -28.377, -43.186, -9.537, 10.32, 0xc7c5bd)
    wing(-72.69, -57.397, -43.13, -34.962, 11.66)
    wing(-43.17, -57.337, -35.919, -21.251, 8.683, glass, 120, 2)
    wing(40.892, -56.204, 72.354, -35.87, 11.79, 0xd3d0c8)
    wing(-35.91, -55.616, 41.53, -9.876, 12.225)
    weave(ctx, -57.85, -9.49, 29.21, 0, 10.27)
    weave(ctx, -57.86, -34.928, 29.36, 0, 11.5)
    weave(ctx, 57.14, -35.828, 30.28, 0.4, 11.29)
    weave(ctx, 72.427, -46.023, 20.116, 0.2, 11.46, -PI / 2)
    weave(ctx, 2.798, -9.836, 77.3, 1.441, 10.65, 0, false)
    weave(ctx, 41.574, -22.77, 25.779, 1.602, 10.54, -PI / 2, false)
    // Raised gallery clerestory. Leave shallow wells between the skylights.
    const rim = b.rect(1.984, -32.28, 65.84, 34.094)
    B.band([rim], 12.18, 15.91, 0x7b8889, 121, 1.592, 1)
    B.poly([rim], 15.941, 0xdfdfda, 25)
    B.line(rim, 16.03, 0.204, silver, 26, true, 0.214)
    for (const [x, w] of [
      [-19.36, 15.523],
      [1.72, 18.95],
      [23.34, 15.88],
    ]) {
      b.box(x, 16.02, -32.12, w, 0.28, 24.88, fin, 26)
      b.box(x, 16.216, -32.12, w - 0.515, 0.23, 24.36, 0x9db6bf, 31)
      for (let j = 0; j <= 8; j++)
        b.box(x, 16.392, -44.36 + j * 3.06, w - 0.29, 0.149, 0.197, silver, 26)
      for (const dir of [-1, 0, 1])
        b.box(x + (dir * (w - 0.418)) / 2, 16.45, -32.13, 0.115, 0.132, 24.49, pale, 26)
    }
    for (const x of [-24, -4, 16, 32])
      for (let j = 0; j < 12; j++)
        b.box(x, 12.511 + j * 0.284, -14.959, 5.05, 0.136, 0.41, silver, 26)
  }

  function lobby(ctx, b) {
    const { B } = ctx
    const r = b.rect(0, -5.237, 64.1, 9.707)
    B.band([r], -0.05, 9.84, glass, 120, 1.779, 2)
    B.poly([r], 9.858, 0xc8c6bc, 25)
    B.line(r, 10.037, 0.205, silver, 14, true, 0.36)
    for (let j = 0; j < 37; j++) b.box((j - 18) * 1.78, 4.989, -0.236, 0.101, 9.943, 0.295, fin, 26)
    for (let i = 0; i < 20; i++) {
      const h = 5.112 + i * 0.241
      b.box(0, h, -0.081, 64.646, 0.109, 0.36, cap, 26)
      for (const s of [-1, 1]) b.box(s * 32.226, h, -5.126, 0.346, 0.112, 9.813, cap, 26)
    }
    // The game link uses the real south forecourt. Keep the central bay
    // and the path to the existing two-storey library portal unobstructed.
    b.plaza(0, 14.78, 93.51, 29.25, 0xc6c5be, 4.48)
    b.doors(0, 0, '', 11.643, pale, 4.54, {
      depth: 4.27,
      steps: 2,
      width: 15.08,
      frame: fin,
      stone: 0xaaa99f,
      glass: 0x809290,
    })
    b.box(0, 4.882, 3.631, 19.831, 0.522, 8.163, pale, 14)
    b.box(0, 5.174, 3.631, 20.028, 0.113, 8.351, cap, 26)
    for (let j = 0; j < 19; j++) b.box(0, 4.602, 0.562 + j * 0.379, 19.765, 0.112, 0.191, fin, 26)
    for (const d of [-1, 1]) {
      b.box(d * 6.926, 2.449, 1.847, 1.596, 4.831, 4.238, 0xd6d4cb, 14)
      b.fill(d * 6.926, 1.847, 1.6, 4.22)
      for (let j = 0; j < 5; j++)
        b.box(d * (0.947 + j * 1.807), 4.509, 6.42, 0.741, 0.081, 0.29, 0xfff1c9, 98)
    }
    b.box(0, 4.073, 0.415, 6.245, 0.705, 0.225, 0x424744, 26)
    b.sign('二 层　方 闻 馆', 0, 4.07, 0.556, 3.928, 0.521, '#fff2c3')
    b.sign('浙江大学艺术与考古博物馆', 0, 4.89, 7.75, 7.243, 0.435, '#23333a')
    b.way(-10.72, 6.917, '方闻馆', '艺博馆  ·  二层', 3.884)
    for (const dir of [-1, 1]) {
      const x = dir * 23.08
      const r = b.rect(x, 2.68, 16.81, 4.966)
      B.layer('water')
      B.poly([r], 0.178, 0x346561, 70)
      B.layer()
      B.line(r, 0.185, 0.241, 0x888982, 14, true, 0.289)
      b.fill(x, 2.68, 16.81, 4.974, 'water')
      const bx = dir * 36.31
      b.hedge(bx, 1.46, 5.264, 4.877, 0.61)
      b.seat(bx, 6.217)
      for (let j = 0; j < 3; j++) b.lamp((16.77 + 11.67 * j) * dir, 15.511, 4.163)
    }
  }

  const trees = []
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) trees.push([s * (12.341 + i * 7.3), 21.7, 5.27 + (i % 3) * 0.466])
  for (const z of [-27.78, -10.34]) for (const x of [47.318, 56.71, 65.23]) trees.push([x, z, 7.45])
  function courts(ctx, b) {
    const { B } = ctx
    // The row of trees and the sunken bicycle court are on either side
    // of the through lane. Preserve the public approach to the south doors.
    b.plaza(56.636, -19.759, 28.856, 30.14, 0xd0cec6, 4.15)
    for (const [x, z, w, d, h] of [
      [51.877, -4.591, 19.345, 0.451, 2.41],
      [70.975, -20.18, 0.389, 30.785, 2.73],
      [45.829, -18.51, 7.134, 0.463, 2.24],
    ]) {
      b.box(x, h * 0.5, z, w, h, d, 0xd8d7ce, 14)
      b.box(x, h + 0.056, z, w + 0.074, 0.128, d + 0.094, pale, 14)
      b.fill(x, z, w, d)
    }
    for (let i = 0; i < 7; i++) {
      const x = 51.351 + i * 0.934
      for (const dx of [-0.268, 0.268]) b.box(x + dx, 0.5, -19.097, 0.055, 0.81, 0.063, fin, 26)
      b.box(x, 0.914, -19.097, 0.586, 0.064, 0.055, fin, 26)
      if (i === 3 || i === 6) continue
      B.layer('solid', 147)
      Campus.bicycle(
        B,
        ...b.point(x, -19.69),
        0.109,
        -1.48 + (i % 3) * 0.087,
        [0xbd532f, 0x42626c, 0xd7ac4d][i % 3],
      )
    }
    B.layer()
    b.fill(54.124, -19.751, 6.254, 1.79)
    for (const [u, v] of trees) {
      b.plane(u, 0.137, v, 1.779, 1.786, 0x646359, 14)
      b.plane(u, 0.145, v, 1.354, 1.334, 0x574834, 10)
    }
  }
  Campus.artGarden = (ctx) => {
    const b = bay(ctx, ...origin)
    for (const [u, v, h] of trees) {
      const [x, z] = b.point(u, v)
      if (ctx.F.at(x, z) < 70) ctx.G.add(x, z, h, 0, 0.146)
    }
  }
  Campus.artMuseum = (ctx) => {
    const b = bay(ctx, ...origin)
    ctx.B.layer()
    halls(ctx, b)
    lobby(ctx, b)
    courts(ctx, b)
    ctx.B.layer()
    return true
  }
})()
