// Qingshuihe. Geometry follows the rings in assets/plan.js. See SOURCES.md for
// observed elevations and the details interpreted for the walking tour.
;(() => {
  const { edges, tint, bicycle, hedge, rng } = Campus
  const limestone = 0xebe7db,
    blue = 0x224761,
    grout = 0xbbb9b2

  // Columns and spandrels are dimensioned in metres along an OSM wall.
  // The exterior of the clockwise ring is +depth. Keep the backs and
  // openings on this same basis, including the rotated dormitory buildings.
  function wall(B, ring, index) {
    const k = index * 2,
      x = ring[k],
      z = ring[k + 1]
    const du = ring[(k + 2) % ring.length] - x,
      dv = ring[(k + 3) % ring.length] - z
    const length = Math.hypot(du, dv),
      angle = Math.atan2(dv, du),
      a = du / length,
      b = dv / length
    const point = (s, d = 0) => [x + a * s - b * d, z + b * s + a * d]
    function panel(u, y, d, w, h, thickness, ink, id = 1) {
      const [x, z] = point(u, d)
      B.box(x, y, z, w, h, thickness, ink, id, angle)
    }
    function label(text, u, y, d, w, h, color, bg = '') {
      const [x, z] = point(u, d)
      B.sign(text, x, y, z, w, h, angle, color, bg, 'sans')
    }
    function strip(u, y, w, h, count, ink = limestone, tag = 104, offset = 0, floors = 1) {
      const [x, z] = point(u - w * 0.5, offset),
        [xx, zz] = point(u + w * 0.5, offset)
      B.quad([x, y, z], [xx, y, zz], [xx, y + h, zz], [x, y + h, z], ink, tag, count, floors)
    }
    return { point, length, angle, panel, label, strip }
  }

  // Front elevation of the Glasgow College wing. The official 2024 cover
  // shows a low strip between the ground floor and three tall window rows.
  function glasgow({ B }, rings) {
    const perimeter = rings[0],
      front = 5
    const H = 23.6
    const face = wall(B, perimeter, front),
      { length: L, strip, panel, label } = face
    B.layer('solid', 1160)
    edges(perimeter, (x, z, a, b, length, idx) => {
      if (idx !== front)
        wall(B, perimeter, idx).strip(
          0.5 * length,
          -0.17,
          length,
          H + 0.17,
          Math.max(1, Math.round(length / 2.22)),
          limestone,
          101,
          0,
          5,
        )
    })
    B.poly(rings, H, 0xb7b7aa, 25)
    B.line(perimeter, H + 0.06, 0.45, limestone, 1, true, 0.54)
    B.layer('solid', 630)
    // Recessed tinted panes and real light stone reveals, rather than flat decals.
    const wide = 5,
      cols = 43,
      w = (L - wide - 1.13) / cols
    panel(L * 0.5, H * 0.5 - 0.1, -0.29, L, H + 0.27, 0.52, limestone)
    const grid = (x0, x1, base, height, cols) => {
      strip((x0 + x1) * 0.5, base, x1 - x0, height, cols, 0xbec7cc, 104, 0.04)
      panel((x0 + x1) * 0.5, base + 0.075, 0.083, x1 - x0, 0.15, 0.23, grout)
    }
    grid(wide, L - 1.1, 0.36, 5.02, 21)
    grid(wide, L - 1.1, 5.56, 2.34, 39)
    for (let i = 0; i <= 21; i++) {
      const x = wide + ((L - 1.1 - wide) * i) / 21
      panel(x, 2.82, 0.17, 0.7, 5.35, 0.5, limestone)
    }
    for (let row = 0; row < 3; row++) {
      const y = 8.02 + 4.03 * row
      const spans = [
        [22, 30],
        [2, 10],
        [14, 22],
      ][row]
      grid(wide, L - 1.12, y, 4.06, cols)
      const [l, r] = spans
      panel(wide + (l + r) * w * 0.5, y + 1.968, 0.152, (r - l) * w - 0.46, 2.53, 0.22, blue, 97)
      for (let i = l; i < r; i++) {
        const x = wide + (i + 0.5) * w
        panel(
          x,
          y + 1.981,
          0.284,
          w - 0.085,
          2.35,
          0.073,
          tint(0x1a5673, 0.88 + 0.05 * (i % 5)),
          97,
        )
        panel(x, y + 2.66, 0.331, w - 0.046, 0.064, 0.083, 0x112d40, 97)
        panel(x, y + 1.98, 0.332, 0.05, 2.38, 0.06, 0x173947, 97)
      }
      for (let col = 0; col <= cols; col++)
        if (col <= l || col >= r)
          panel(wide + col * w, y + 2, 0.193, w * 0.405, 4.16, 0.57, limestone)
      panel(L * 0.5, y + 0.24, 0.222, L, 0.55, 0.54, limestone)
      panel(L * 0.5, y + 3.87, 0.233, L, 0.36, 0.55, limestone)
    }
    panel(L * 0.5, 5.51, 0.24, L, 0.63, 0.5, limestone)
    panel(L * 0.5, 7.91, 0.23, L, 0.57, 0.56, limestone)
    panel(L * 0.5, 21.74, 0.211, L, 3.78, 0.55, limestone)
    panel(wide * 0.5, 10, 0.17, wide, 20.12, 0.6, limestone)
    panel(L - 0.55, 10, 0.17, 1.1, 20.12, 0.6, limestone)
    panel(L * 0.5, 0.23, 0.27, L, 0.47, 0.55, 0xbab2a5)
    label('Glasgow College, UESTC', 11.08, 21.84, 0.566, 12.92, 1.21, '#074778')
    Array.from('格拉斯哥学院').forEach((s, i) =>
      label(s, 2.48, 19.41 - i * 1.48, 0.583, 1.33, 1.54, '#104780'),
    )
    B.layer('solid', 240)
    for (let i = 0; i < cols; i++) {
      for (let y of [8.91, 12.94, 16.97]) {
        const u = wide + (i + 0.5) * w
        panel(u, y, 0.24, w * 0.57, 0.51, 0.23, 0x57636b, 97)
        for (let k = -1; k <= 1; k++) panel(u, y + k * 0.14, 0.36, w * 0.56, 0.033, 0.06, grout, 97)
      }
    }
    return true
  }

  // Entrances are exterior landmarks. Neither the student residences nor
  // these public building fronts expose a fictitious walk-through interior.
  function portico(B, face, s, name, width, ink, bg, compact = false) {
    const { panel, label } = face,
      h = compact ? 2.82 : 3.32
    const glass = 0x23414f,
      w = width
    B.layer('solid', 455)
    panel(s, h * 0.49, 0.125, w * 0.88, h + 0.13, 0.34, glass, 97)
    panel(s, h * 0.89, 0.368, w * 0.86, 0.11, 0.085, 0x98a0a3, 97)
    const doors = compact ? 4 : 6
    for (let i = 0; i <= doors; i++) {
      const x = s + w * 0.87 * (i / doors - 0.5)
      panel(x, h * 0.45, 0.32, 0.067, h * 0.88, 0.12, 0xbab9ad, 97)
      if (i > 0 && i < doors && i % 2 === 1)
        for (const k of [-1, 1]) panel(x + k * 0.148, 1.32, 0.4, 0.043, 0.65, 0.086, 0xcfcab7, 97)
    }
    for (let side of [-1, 1]) panel(s + side * (0.45 * w), h * 0.5, 0.18, 0.5, h, 0.62, 0x948779, 1)
    panel(s, h + 0.16, 0.86, w + 0.45, 0.264, 2.24, 0x7c8484, 24)
    panel(s, h + 0.5, 1.903, w + 0.56, 0.79, 0.18, ink, 24)
    if (name)
      label(name, s, h + 0.52, 2.054, Math.min(w - 0.12, name.length * 0.625 + 0.2), 0.75, bg)
    for (let i = -1; i <= 1; i++)
      panel(s + 0.32 * w * i, h + 0.005, 0.95, 0.67, 0.06, 0.25, 0xffdf97, 55)
    panel(s, 0.095, 1.15, w + 0.46, 0.16, 2.72, 0xbfb6a7, 16)
  }

  function walkGarden(ctx, face, s, length, depth, red = true) {
    const { B } = ctx,
      { point, angle } = face
    const mix = { B, rnd: rng(Math.round(s * 1039)) }
    const [px, pz] = point(s, depth)
    B.layer('solid', 335)
    B.plane(px, 0.126, pz, length, 2.56, red ? 0xb27765 : 0xb8b2a6, 16, angle)
    const [ax, az] = point(s, depth * 0.5)
    B.plane(ax, 0.132, az, 4.04, depth, 0xb6aaa0, 16, angle)
    for (const sign of [-1, 1]) {
      const w = length * 0.5 - 2.5
      const [bx, bz] = point(s + sign * (w * 0.5 + 2.5), depth - 1.94)
      hedge(mix, bx, bz, w, 1.04, 0.56, sign === 1 ? 0x759039 : 0x617930, angle)
      face.panel(s + sign * (w * 0.5 + 2.5), 0.135, depth - 1.39, w, 0.19, 0.14, 0x9d928a)
    }
    B.layer('solid', 130)
    if (red)
      for (let i = 0; i < 5; i++) {
        const [x, z] = point(s + 3.12 + i * 0.89, depth + 1.76)
        bicycle(
          B,
          x,
          z,
          0.102,
          angle - 1.15 + 0.38 * mix.rnd(),
          [0x418394, 0xe6a23b, 0x488798, 0x6996bb, 0x354f51][i],
        )
      }
  }

  // Cream infill, darker vertical stair bays, vent grilles and entrance
  // canopies distinguish the northern courtyards from teaching buildings.
  function residence(ctx, block, index, u, name) {
    const { B } = ctx,
      [id, , levels, h, , rings] = block
    const ring = rings[0]
    const entry = wall(B, ring, index),
      random = rng(id)
    // Put piers and service screens only on walls large enough for a run of rooms.
    edges(ring, (_x, _z, _a, _b, L, j) => {
      if (L < 17.6) return
      const { panel } = wall(B, ring, j)
      const n = Math.max(1, Math.round(L / 3.45)),
        w = L / n
      B.layer('solid', 405)
      for (let i = 1; i < n; i++) {
        const bay = i % 5 === 2 && i < n - 1
        const where = i * w
        if (bay) {
          panel(where, h * 0.51, 0.129, 1.29, h - 0.16, 0.316, 0xbb9183, 1)
          for (let k = 1; k < levels; k++) {
            const y = ((k + 0.515) * h) / levels
            panel(where, y, 0.32, 0.878, 1.96, 0.18, 0x575a56, 97)
            B.layer('solid', 132)
            for (let row = 0; row < 9; row++)
              panel(where, y + (row - 4) * 0.194, 0.44, 0.88, 0.104, 0.073, 0xb7aca3, 97)
            B.layer('solid', 405)
          }
        } else {
          panel(where, h * 0.5, 0.11, 0.34, h - 0.1, 0.33, 0xeedcc7, 1)
          if (L > 22)
            for (let k = 1; k < levels; k++) {
              if (random() < 0.25) continue
              const y = ((k + 0.32) * h) / levels
              panel(where, y, 0.34, 0.675, 0.528, 0.48, 0xc6c4b9, 24)
              panel(where, y, 0.601, 0.433, 0.398, 0.045, 0x6b787a, 97)
            }
        }
      }
    })
    const s = u * entry.length
    portico(B, entry, s, name, 5.62, 0x744538, '#ffe8bd', true)
    if (entry.length > 17) walkGarden(ctx, entry, s, Math.min(20, entry.length * 0.84), 4.78)
    else {
      const [x, z] = entry.point(s, 2.93)
      B.plane(x, 0.125, z, 5.4, 5.88, 0xb97767, 16, entry.angle)
    }
  }

  // The three signs on the south side of the canteen share one canopy.
  function dining(ctx, ring) {
    const { B } = ctx
    const face = wall(B, ring, 7)
    const { panel, length: L, point } = face
    B.layer('solid', 625)
    panel(L * 0.5, 12.17, 0.065, L, 0.99, 0.51, 0xaf6753)
    panel(L * 0.5, 8.26, 0.16, L, 0.81, 0.54, 0xaf6753)
    panel(L * 0.5, 4.57, 0.69, L, 0.43, 2.87, 0x995c4e)
    for (const [i, s] of ['银桦餐厅', '紫荆餐厅', '芙蓉餐厅'].entries()) {
      const u = (L * (i + 0.5)) / 3
      portico(B, face, u, s, 10.5, 0xe1dace, '#896022')
      for (const sign of [-1, 1]) {
        const [x, z] = point(u + sign * 5.47, 2.15)
        B.ball(x, 3.13, z, 0.316, 0.262, 0.316, 0xc33e27, 0, 10, 5)
        B.col(x, z, 2.475, 2.93, 0.039, 0xeeab3a)
      }
    }
  }
  function districts(ctx) {
    const { B, db } = ctx,
      blocks = new Map(db.blocks.map((b) => [b[0], b]))
    for (const [id, index, u, caption] of [
      [217855248, 2, 0.5, '博翰苑 4 栋'],
      [217855290, 0, 0.42, '硕丰苑 14 栋'],
      [217855218, 1, 0.53, '学知苑 1 栋'],
      [741650450, 5, 0.39, '硕丰苑 26 栋'],
    ])
      if (blocks.get(id)?.[5]?.[0]?.length > index * 2 + 1)
        residence(ctx, blocks.get(id), index, u, caption)
    if (blocks.get(950008615)?.[5]?.[0]?.length >= 16) dining(ctx, blocks.get(950008615)[5][0])
    for (const [id, idx, u, caption, w, color] of [
      [574644721, 2, 0.42, '思学苑', 12, 0x984c3d],
      [795677483, 19, 0.535, '三号科研实验楼', 12, 0x3f505f],
      [828726392, 2, 0.5, '科创餐厅', 10.4, 0x92573d],
      [779496164, 2, 0.52, '自动化工程学院', 13, 0x384f62],
      [217855263, 1, 0.485, '成电会堂', 15.72, 0x944e33],
    ]) {
      if (!(blocks.get(id)?.[5]?.[0]?.length > idx * 2 + 1)) continue
      const [, , count, h, , rings] = blocks.get(id)
      const f = wall(B, rings[0], idx),
        { length: L, panel } = f
      const s = L * u
      B.layer('solid', 495)
      const cap = id === 217855263
      panel(L * 0.5, h - 0.177, 0.21, L + 0.48, 0.67, 0.83, cap ? 0xaa694f : 0xe8e5dc)
      if (cap) {
        for (let i = -4; i <= 4; i++) {
          const x = s + i * 3.48
          panel(x, h * 0.51, 0.428, 0.65, h + 0.07, 1.05, limestone)
        }
        panel(s, h - 0.97, 0.803, 24.95, 2.35, 0.81, 0xdfd5c3)
        f.label(caption, s, h - 0.97, 1.268, 7.12, 1.754, '#9b3026')
      }
      if (id === 779496164 || id === 795677483) {
        for (let i = -1; i <= 1; i += 2) {
          const x = s + i * (w * 0.5 + 0.87)
          panel(x, h * 0.49, 0.32, 1.56, h, 0.86, limestone)
          panel(x, h * 0.52, 0.84, 0.35, h * 0.88, 0.22, grout)
        }
        f.strip(s, 4.28, w + 0.41, h - 4.79, 8, 0xbac6cc, 104, 0.265, Math.max(1, count - 1))
        for (let i = -3; i <= 3; i++)
          panel(s + (i * w) / 8, h * 0.5 + 1.66, 0.393, 0.119, h - 3.77, 0.3, 0xafc0cb, 97)
      }
      if (id === 828726392) {
        for (let j = 1; j < 3; j++) {
          panel(L * 0.5, (h * j) / 3, 0.18, L + 0.19, 0.47, 0.74, 0x925a48)
          panel(L * 0.5, (h * j) / 3 + 0.21, 0.4, L + 0.32, 0.13, 0.87, 0xcbb9a2)
        }
        for (let i = -2; i <= 2; i++)
          panel(s + (i * L) / 5, h * 0.66, 0.23, 0.43, h * 0.67, 0.7, limestone)
      }
      portico(B, f, s, cap ? '' : caption, w, color, '#fff0c3')
      walkGarden(ctx, f, s, Math.min(L * 0.8, cap ? 29 : 23), 6.09, id === 574644721)
    }
    // Join entrance paving to the nearest surveyed road edge. These short
    // connectors are interpreted landscaping. Keep the shared road graph
    // intact, including the towpath behind the canteen.
    const paths = [
      [3.7, 0xbd7867, [294, -981.96, 287.5, -983.7]],
      [3.9, 0xc78d7a, [153.8, -1273.74, 158.3, -1268.62]],
      [3.8, 0xb67767, [-174.75, -1077, -171.25, -1083.7, -168.53, -1088.5]],
      [
        3.2,
        0xb67966,
        [-417.6, -1242.14, -413.24, -1243.15, -403.5, -1240, -398.4, -1239, -386.6, -1242.5],
      ],
      [4.6, 0xbbb5a2, [-476.65, -210.14, -476.7, -206.53]],
      [3.64, 0xc0ad94, [-406.6, 139.82, -406.77, 132.1, -410.4, 128.43, -423.9, 126.33]],
      [4.25, 0xb6b1a4, [-333.2, 259.38, -332.36, 250.1, -328.73, 244.28]],
      [6.18, 0xbab18e, [-442.5, -1004.8, -436.95, -1006.32, -416.65, -1011.41]],
    ]
    B.layer('solid', 485)
    for (const [w, c, coords] of paths) {
      Campus.routeLine(B, coords, w + 0.45, 0.108, 0x887d72, 15)
      Campus.routeLine(B, coords, w, 0.118, c, 16)
    }
    B.layer('solid', 164)
    for (const [x, z, a] of [
      [-404, -1237.5, -0.1],
      [-398, -1236.8, 0.1],
      [-404, -1242.85, 3.21],
      [-406, 128.8, 0.27],
      [-423.4, -1006.4, -0.21],
      [-428.6, -1005, -0.21],
    ]) {
      Campus.bench(B, x, z, a)
    }
    B.layer()
  }

  function buildDistrictBlock(ctx, id, rings) {
    if (id === 779496166 && rings[0].length === 20 && rings[0][12] - rings[0][10] > 85)
      return glasgow(ctx, rings)
    // A smaller outline overlaps the same south and east elevations of
    // Sixue. Only the continuous outer building should occupy those faces.
    return id === 950008594
  }
  // The trees facing the canal in the college photograph are well below
  // the roof line. Keep their trunks, positions and collision radii.
  function trimSouthGarden(trees) {
    for (const tree of trees) {
      if (tree.x > -431 && tree.x < -337 && tree.z > 46 && tree.z < 72) {
        tree.h = Math.min(tree.h, 6.1 + 1.7 * (1 + Math.sin(tree.x)))
        tree.w *= 0.79
      }
    }
  }
  Object.assign(Campus, { districts, buildDistrictBlock, trimSouthGarden })
})()
