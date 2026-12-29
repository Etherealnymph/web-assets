/* 农医馆外观。轮廓参考两块 OSM 建筑及俯视影像，遮阳片和门廊参考校方实拍。
 * The eastern overhang has a walkable ground level and visible columns.
 * Rebuild only the two mapped volumes and preserve their walk boundaries. */
;(() => {
  const { PI, bay } = Campus
  const steel = 0x78898c,
    cream = 0xebe7da,
    bronze = 0xac8955,
    truss = 0x435356,
    stone = 0xac9a83,
    sides = [-1, 1]
  const id = 448480118,
    spine = (ctx) => bay(ctx, 745.68, 769.48, -0.0167)
  const slate = 0x343f4a,
    edgeColor = 0x4b5361,
    mullion = 0x27363e
  function block(ctx, number, a) {
    if (number !== id && number !== 448480119) return false
    const { B } = ctx
    const b = spine(ctx)
    B.layer('solid', 1170)
    if (number !== id) {
      // The low, angled volume under the western cross-wing has its own roof.
      B.band(a, -0.152, 3.43, 0x454c48, 120, 1.32, 1)
      B.poly(a, 3.451, slate, 25)
      B.line(a[0], 3.566, 0.293, steel, 26, true, 0.373)
      for (let j = 0; j < 10; j++)
        b.box(-35.7 + j * 1.005, 3.737, -21.517, 15.56, 0.21, 0.174, steel, 26, -0.802)
      B.layer()
      return true
    }
    const top = 15.976
    B.band(a, -0.131, top, 0x34414d, 120, 1.052, 4)
    B.poly(a, top, 0x635e57, 25)
    B.line(a[0], top + 0.153, 1.228, slate, 14, true, 0.527)
    B.line(a[0], 0.32, 0.326, 0x54544f, 14, true, 0.631)
    // The overhanging end of the long east wing in the overhead view.
    // Continue the mapped facade to the column line, short of the driveway.
    const extra = [b.rect(43.123, -39.225, 13.292, 20.139)]
    B.band(extra, 4.079, top, 0x37444b, 120, 1.052, 3)
    B.poly(extra, top, 0x645f58, 25)
    b.box(43.122, 4.058, -39.234, 13.33, 0.437, 20.442, cream, 14)
    b.box(43.296, top + 0.14, -39.22, 13.438, 0.49, 21.283, slate, 14)
    b.fill(43.125, -39.231, 13.167, 20.355, 'paved', 0)
    b.plane(43.125, 0.131, -39.231, 13.387, 20.498, 0xbfb9af, 14)
    for (const x of [39.075, 47.462])
      for (const z of [-30.069, -39.22, -48.334]) {
        b.col(x, z, 0, 4.163, 0.297, cream, 14)
        b.fill(x, z, 0.773, 0.777)
      }
    // Inset courts and the rectangular skylight on the crossing.
    b.box(0, top + 0.318, -41.71, 42.264, 0.61, 14.326, edgeColor, 25)
    for (const s of sides) {
      b.box(s * 15.1, top + 0.632, -41.71, 11.376, 0.092, 13.221, 0x403f39, 14)
      b.box(s * 9.751, top + 0.873, -41.699, 0.35, 0.673, 13.387, stone, 14)
      b.box(s * 15.174, top + 0.905, -48.399, 10.756, 0.724, 0.308, stone, 14)
      b.box(s * 15.174, top + 0.905, -35.036, 10.756, 0.724, 0.308, stone, 14)
      for (let n = 0; n < 5; n++)
        b.box(s * 16, top + 0.762, -36.779 - n * 2.004, 6.34, 0.298, 0.58, steel, 26)
    }
    b.box(0, top + 0.829, -41.712, 18.157, 0.494, 13.449, 0x65818a, 31)
    for (let i = -8; i <= 8; i++)
      b.box(1.108 * i, top + 1.136, -41.71, 0.081, 0.125, 13.313, edgeColor, 26)
    for (let i = -3; i <= 3; i++)
      b.box(0, top + 1.199, -41.71 + 2.171 * i, 18.134, 0.127, 0.121, steel, 26)
    // Pale ends to the four wings, dark sunshades over the vertical glass.
    B.layer('solid', 657)
    for (const [x, z, w, d] of [
      [0, -94.611, 29.28, 2.45],
      [0, -0.653, 29.28, 2.45],
      [-48.08, -44.03, 2.488, 28.638],
      [49.15, -39.23, 2.481, 19.671],
    ])
      b.box(x, top + 0.616, z, w, 0.361, d, 0xb5b5a9, 14)
    for (const s of sides) {
      for (let i = 0; i < 5; i++) {
        const u = s * (1.825 + i * 1.251)
        b.box(u, top + 0.676, -23.244, 0.944, 1.237, 8.123, 0x979489, 14)
        for (let j = 0; j < 3; j++)
          b.col(u, -20.658 - j * 2.583, top + 1.294, top + 1.404, 0.402, slate, 26)
      }
      b.box(s * 5.238, top + 0.506, -65.657, 4.53, 0.998, 3.816, edgeColor, 14)
    }
    function screen(x, z, length, angle, open = false) {
      const [cx, cz] = b.point(x, z)
      const g = bay(ctx, cx, cz, -0.0167 + angle)
      const bays = Math.round(length / 5.05)
      for (let i = 0; i <= bays; i++) {
        const u = (i / bays - 0.5) * length
        if (open && Math.abs(u) < 3.9) continue
        g.col(u, 0.326, 0.061, top, 0.223, 0xb7bab3, 14)
        g.fill(u, 0.32, 0.46, 0.441)
      }
      for (let j = 1; j <= 3; j++) g.box(0, j * 3.991, 0.112, length, 0.404, 0.25, slate, 14)
      const n = bays * 5
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) / n - 0.5) * length
        if (open && Math.abs(x) < 4.069) continue
        g.box(x, 9.988, 0.271, 0.143, 11.815, 0.592, mullion, 26, 0.116)
      }
    }
    screen(0, 0, 30.42, 0, true)
    screen(0, -94.863, 30.349, PI)
    screen(-31.96, -29.112, 33.035, 0)
    screen(-31.96, -58.982, 33.085, PI)
    screen(-48.676, -44.03, 29.501, PI / 2)
    screen(-15.327, -76.925, 35.839, PI / 2)
    screen(-15.327, -14.551, 28.697, PI / 2)
    screen(15.323, -14.549, 28.706, -PI / 2)
    screen(15.329, -72.08, 45.377, -PI / 2)
    screen(25.896, -49.416, 20.974, PI)
    screen(25.896, -29.095, 20.974, 0)
    screen(49.81, -39.223, 19.963, -PI / 2)
    // Terrace glazing on the northern, park-facing edge.
    b.box(0, 4.482, -96.638, 29.24, 0.382, 3.956, edgeColor, 14)
    for (let i = -9; i <= 9; i++) b.box(i * 1.597, 5.195, -98.521, 0.061, 1.153, 0.088, steel, 26)
    b.box(0, 5.762, -98.524, 29.184, 0.084, 0.104, truss, 26)
    for (let s of sides) b.box(14.567 * s, 5.762, -96.723, 0.099, 0.073, 3.682, truss, 26)
    B.layer()
    return true
  }
  function doorway(ctx, r) {
    if (r[6] !== id) return false
    const b = spine(ctx)
    ctx.B.layer('solid', 410)
    b.box(0, 2.187, 0.223, 9.272, 4.348, 0.302, slate)
    b.box(0, 4.175, 1.358, 10.529, 0.278, 2.954, edgeColor, 26)
    b.box(0, 3.689, 0.507, 8.777, 0.818, 0.308, slate, 26)
    b.sign('浙江大学图书馆   农医馆', 0, 3.697, 0.682, 6.687, 0.567, '#ffe3aa')
    for (const s of sides) {
      b.col(s * 4.755, 2.387, 0, 4.07, 0.187, 0xc1c4ba, 14)
      b.fill(s * 4.755, 2.387, 0.449, 0.449)
      for (let j = 0; j < 3; j++) {
        const u = s * (0.696 + j * 1.381)
        b.box(u, 1.704, 0.559, 1.331, 3.023, 0.265, 0x45606b, 31)
        b.box(u, 2.655, 0.714, 1.343, 0.076, 0.065, truss, 26)
        b.box(u, 0.312, 0.714, 1.343, 0.139, 0.072, steel, 26)
        b.box(u, 1.446, 0.717, 1.343, 0.037, 0.074, 0xc4b989, 26)
      }
      b.box(0.142 * s, 1.353, 0.797, 0.061, 0.854, 0.131, bronze, 26)
    }
    b.plane(0, 0.143, 1.454, 9.093, 2.771, 0xb7afa2, 14)
    b.plane(0, 0.156, 1.691, 5.18, 1.251, 0x393e42, 14)
    ctx.B.layer()
    return true
  }
  Campus.agriculture = { block, doorway }
})()
