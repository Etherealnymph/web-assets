/* 海纳苑 · 轴线西端石拱门，东侧理学部大楼，以及两侧的院楼。
   Footprints come from the campus plan. Roof divisions and planting are
   interpreted from the University photographs and ground views in SOURCES.md. */
;(() => {
  const { PI, bay, edges, tint, hipped } = Campus
  const sides = [-1, 1],
    brick = 0xb45c42,
    warm = 0xca7351,
    oxblood = 0x813b2a,
    slate = 0x494b4e,
    chalk = 0xe7d7b8,
    iron = 0x373839,
    pane = 0x2d525f
  const hallId = 703251462
  // Local coordinates on the rotated block plan. Split out courtyard
  // cut-outs instead of covering the entire bounding box with a flat roof.
  const blocks = {
    703251460: [
      '地球科学学院',
      1,
      0xb26047,
      [
        [-10.6, 76.1, 63.4, 20.7],
        [-10.5, 129.3, 64.5, 19.2],
        [-22.1, 102.6, 47.4, 19.8, 1],
      ],
    ],
    703251458: ['数学科学学院', 2, 0xb2654d, [[69.3, 165.6, 62.3, 20.7]]],
    703251459: ['', 0, 0xae5743, [[70.3, 145, 40.5, 20.3]]],
    703251463: [
      '心理与行为科学系',
      3,
      0xbe6a50,
      [
        [74, 107, 58.7, 21.5],
        [93.1, 84, 45, 20.6, 1],
      ],
    ],
    1122290580: [
      '新和成化学楼',
      5,
      0xb55e48,
      [
        [77, -39.9, 57.8, 19.6],
        [96, -17.2, 46.3, 20, 1],
      ],
    ],
    1122290581: ['', 6, 0xab5844, [[77.8, -79.1, 60.8, 23.3]]],
    703251464: ['', 7, 0xad5946, [[79.3, -121, 61.5, 26.6]]],
    703251461: [
      '物理学院',
      8,
      0xb85d42,
      [
        [-4.4, -53.3, 74, 19.7],
        [-9.4, -1.2, 58.8, 16.3],
        [10, -22.6, 49.4, 19.6, 1],
        [-21.3, -24.7, 47.5, 19.8, 1],
      ],
    ],
  }
  const origin = (ctx) => bay(ctx, -530, 410, -0.449)
  const hall = (ctx) => {
    const r = ctx.site.rooms.find((t) => t[6] === hallId)
    return bay(ctx, r[2], r[3], r[4])
  }

  // A semicircular opening in a solid spandrel. Its soffit has actual
  // depth so the gate reads correctly when walking right underneath.
  function arc(B, b, u, v, spring, r, yTop, depth, wall, trim, glazed = false, steps = 18) {
    const point = (i, radius, z) =>
      b.xyz(
        u + Math.cos((i * PI) / steps) * radius,
        spring + Math.sin((i * PI) / steps) * radius,
        v + z,
      )
    const shadow = tint(wall, 0.71)
    for (let j = 0; j < steps; j++) {
      const cap = (k, z) => b.xyz(u + Math.cos((k * PI) / steps) * r, yTop, v + z)
      const at = (k, z) => point(k, r, z)
      B.quad(at(j, 0), at(j + 1, 0), at(j + 1, depth), at(j, depth), shadow, 129)
      if (glazed) B.tri(b.xyz(u, spring, v + 0.017), at(j, 0.017), at(j + 1, 0.017), pane, 130)
      for (const s of glazed ? [1] : sides) {
        const k = s === 1 ? depth : 0
        B.quad(at(j, k), cap(j, k), cap(j + 1, k), at(j + 1, k), wall, 129)
        const p = (i, delta, h) => point(i, r + delta, k + s * h)
        B.quad(
          p(j, 0, 0.058),
          p(j, 0.306, 0.058),
          p(j + 1, 0.306, 0.058),
          p(j + 1, 0, 0.058),
          tint(trim, j % 2 === 0 ? 0.95 : 1.04),
          129,
        )
        B.quad(
          p(j, 0.306, 0.058),
          p(j, 0.364, 0.093),
          p(j + 1, 0.364, 0.093),
          p(j + 1, 0.306, 0.058),
          shadow,
        )
      }
    }
    if (!glazed) return
    b.box(u, spring / 2, v + 0.006, 2 * r, spring, 0.023, pane, 130)
    // Glazing bars follow the arch instead of protruding above it.
    const cols = Math.ceil(r / 1.241)
    for (let i = 1 - cols; i < cols; i++) {
      const dx = (i * r) / cols,
        high = spring + Math.sqrt(r * r - dx * dx)
      b.box(u + dx, high / 2, v + 0.09, 0.059, high, 0.118, iron, 26)
    }
    for (let h = 1.034; h < spring + r; h += 1.595) {
      const half = Math.sqrt(r * r - Math.max(0, h - spring) ** 2)
      b.box(u, h, v + 0.081, half * 2, 0.06, 0.101, iron, 26)
    }
  }
  function doors(b, caption, number, col = iron) {
    b.box(0, 1.535, 0.773, 5.946, 3.055, 0.562, col)
    b.fill(0, 0.537, 5.941, 0.958)
    for (let i = -3; i < 3; i++) {
      const x = (i + 0.5) * 0.939
      b.box(x, 1.451, 1.059, 0.887, 2.352, 0.074, 0x366271, 31)
      b.box(x, 1.061, 1.105, 0.936, 0.074, 0.041, 0xc99d6a, 26)
      b.box(x, 2.655, 1.108, 0.9, 0.054, 0.05, 0xdebf83)
    }
    for (const s of sides) {
      b.box(0.102 * s, 1.392, 1.164, 0.048, 0.691, 0.081, 0xe2d8b4, 26)
      b.box(s * 2.611, 2.985, 1.252, 0.436, 0.072, 0.263, 0xffd898, 98)
    }
    b.box(0, 3.314, 1.173, 6.64, 0.729, 0.288, col)
    b.sign(caption, 0, 3.32, 1.337, Math.min(caption.length * 0.51, 5.956), 0.467, '#ffeac5')
    b.box(0, 3.713, 1.121, 6.9, 0.099, 0.806, 0xca945c, 26)
    b.box(0, 0.178, 1.339, 6.933, 0.203, 1.953, 0xd1c5b2, 14)
    b.box(0, 0.122, 2.463, 7.333, 0.105, 0.364, 0xbcae9f, 14)
    const x = number === 4 ? 3.968 : 4.207,
      v = number === 4 ? 1.258 : 2.202
    b.box(x, 1.855, v, 0.762, 1.309, 0.151, col, 26)
    b.sign('海纳苑', x, 2.202, v + 0.089, 0.604, 0.18, '#f7e3c0', '', 0, 'sans')
    b.sign(
      String(number).padStart(2, '0'),
      x,
      1.758,
      v + 0.089,
      0.54,
      0.47,
      '#fff4d7',
      '',
      0,
      'sans',
    )
  }
  function facultyDoor(ctx, r) {
    const item = blocks[r[6]]
    if (!item && r[6] !== hallId) return false
    if (r[6] === hallId) return true
    const { B } = ctx,
      b = bay(ctx, r[2], r[3], r[4]),
      [title, n, c] = item
    const classic = n === 1 || n === 8,
      dark = n === 3 || n === 2 ? 0x313f45 : 0x523933,
      wall = classic ? chalk : c,
      thick = classic ? 0.956 : 0.787
    B.layer('solid', 525)
    b.box(0, 2.61, 0.319, 9.116, 5.217, 0.567, 0x364d54, 31)
    for (const s of sides) {
      const x = 4.207 * s
      b.box(x, 2.685, 1.063, thick, 5.37, 2.154, wall, classic ? 14 : 129)
      b.box(x, 0.439, 1.106, thick + 0.119, 0.853, 2.221, 0xa09583, 14)
      b.fill(x, 1.081, thick + 0.115, 2.2)
      b.box(x, 4.923, 1.286, thick + 0.197, 0.224, 2.602, classic ? 0xe4d7c0 : oxblood)
      b.box(s * 3.498, 2.27, 0.674, 0.083, 4.4, 0.129, dark)
      b.box(s * 3.357, 2.498, 1.357, 0.094, 0.952, 0.111, 0xffe1a4, 98)
    }
    if (n === 3 || n === 5) {
      b.box(0, 4.766, 1.486, 9.894, 0.207, 3.676, dark, 26)
      b.box(0, 4.942, 1.496, 9.768, 0.115, 3.527, 0x527177, 31)
      for (let i = -4; i <= 4; i++) b.box(i * 1.1, 5.034, 1.555, 0.054, 0.133, 3.344, iron, 26)
      for (const s of sides)
        b.rod([s * 3.167, 5.023, 3.043], [s * 3.167, 6.233, 0.217], 0.041, iron, 26)
    } else {
      b.box(0, 5.053, 1.057, 9.591, 0.787, 2.554, wall, classic ? 14 : 129)
      b.box(0, 5.501, 1.142, 9.826, 0.168, 2.742, dark, 26)
      for (let i = -5; i <= 5; i++) b.box(i * 0.78, 4.595, 1.558, 0.16, 0.14, 1.52, wall)
    }
    b.box(0, 4.239, 1.18, 6, 0.539, 0.165, dark)
    b.sign('海纳苑 ' + n + ' 幢', 0, 4.247, 1.276, 2.435, 0.336, '#efe4c4', '', 0, 'sans')
    doors(b, title, n, dark)
    B.layer()
    return true
  }
  function auditorium(ctx, a) {
    const { B } = ctx,
      b = hall(ctx)
    const point = (x, y, v) => b.xyz(x, y, v)
    const length = 47.44
    B.layer('solid', 1525)
    // The low gabled assembly hall closes the long axis of the lawn.
    B.band(a, -0.16, 7.573, brick, 129)
    B.poly(a, 7.572, brick)
    b.box(0, 9.086, -23.706, 20.994, 3.359, 47.482, brick, 129)
    for (const s of sides) {
      const x = s * 10.53,
        end = s * 17.84
      B.quad(
        point(x, 7.391, 0.22),
        point(end, 7.391, 0.22),
        point(end, 7.71, 0.22),
        point(x, 10.294, 0.22),
        brick,
        129,
      )
      B.quad(
        point(x, 10.901, 0.541),
        point(0, 14.827, 0.541),
        point(0, 14.827, -length - 0.31),
        point(x, 10.901, -length - 0.31),
        slate,
        94,
      )
      B.quad(
        point(x, 10.435, 0.584),
        point(end, 7.873, 0.584),
        point(end, 7.873, -length - 0.47),
        point(x, 10.435, -length - 0.47),
        slate,
        94,
      )
      for (const v of [0.519, -length - 0.282]) {
        b.rod([0, 14.835, v], [x, 10.882, v], 0.121, slate)
        b.rod([x, 10.472, v], [end, 7.904, v], 0.108, slate)
        for (let i = 0; i < 27; i++) {
          const u = (i + 0.5) * 0.65,
            level = u > 10.5 ? 10.427 - (u - 10.5) * 0.349 : 14.731 - u * 0.371
          b.box(u * s, level - 0.191, v, 0.192, 0.268, 0.279, iron)
        }
      }
      b.box(end, 7.676, -23.671, 0.426, 0.442, length + 1.224, slate)
      b.box(x, 10.723, -23.681, 0.312, 0.379, length + 1.052, slate)
      // Recessed clerestory and vertical brickwork on both side walls.
      const wing = bay(ctx, ...b.point(end, -23.717), 1.1287 - (s * PI) / 2)
      for (let i = -5; i <= 5; i++) {
        const u = i * 4.122
        wing.box(u, 3.686, 0.121, 2.928, 5.404, 0.204, pane, 31)
        wing.box(u, 3.68, 0.287, 0.116, 5.586, 0.184, iron)
        wing.box(u, 4.88, 0.289, 3.019, 0.136, 0.187, iron)
        wing.box(u + 1.96, 3.791, 0.151, 0.562, 7.544, 0.577, warm, 129)
        wing.box(u, 0.955, 0.291, 3.08, 0.145, 0.395, 0xbab19d, 14)
      }
    }
    for (const v of [0.134, -length - 0.14])
      B.tri(point(-10.72, 10.696, v), point(0, 14.833, v), point(10.72, 10.696, v), brick, 129)
    b.box(0, 14.864, -23.65, 0.276, 0.23, length + 1.233, slate)
    b.box(0, 11.84, 0.211, 0.896, 1.837, 0.206, oxblood, 129)
    b.box(0, 11.88, 0.324, 0.277, 1.649, 0.093, 0x452e2c)
    arc(B, b, 0, 0.205, 1.578, 7.69, 10.701, 0.453, brick, oxblood, true, 36)
    for (const s of sides) {
      b.box(s * 7.971, 0.8, 0.538, 0.589, 1.612, 0.383, brick, 129)
      for (const x of [10.38, 15.98]) b.box(s * x, 0.931, 0.544, 0.382, 1.859, 0.375, brick, 129)
      for (let i = 1; i <= 2; i++) {
        b.box(
          s * (i === 1 ? 9.244 : 16.869),
          3.79,
          0.357,
          i === 1 ? 2.654 : 1.969,
          7.667,
          0.597,
          brick,
          129,
        )
        b.box(
          s * (i === 1 ? 9.244 : 16.869),
          0.531,
          0.382,
          i === 1 ? 2.654 : 1.969,
          1.023,
          0.713,
          0xb59d86,
          14,
        )
      }
      b.box(s * 9.161, 9.175, 0.355, 2.802, 3.097, 0.602, brick, 129)
      arc(B, b, s * 13.182, 0.205, 1.77, 2.626, 7.581, 0.451, brick, 0x96503b, true, 15)
      b.box(s * 13.182, 5.384, 0.73, 2.936, 0.762, 0.189, iron)
      b.sign(
        s === 1 ? '理学部大楼' : '海纳苑  4 幢',
        s * 13.182,
        5.383,
        0.856,
        2.409,
        0.413,
        '#f7dc99',
      )
      b.fill(s * 12.728, 0.355, 10.071, 0.764)
    }
    // Step bands stay below the normal eye line and stop short of the
    // public path. The central sill is shared with the indoor hand-off.
    for (let j = 0; j < 3; j++)
      b.box(0, 0.12 + 0.044 * j, 3.379 - j * 0.437, 14.157 - j * 0.259, 0.153, 0.457, 0xc6bca7, 14)
    doors(b, '理 学 部 大 楼', 4, 0x413b34)
    B.layer()
    return true
  }

  // The base of the other wings is broken up by alternating segmental
  // windows. Low-detail brick and glazing remain visible from the track.
  function wing(ctx, id, a, m) {
    if (id === hallId) return auditorium(ctx, a)
    const data = blocks[id]
    if (!data) return false
    const { B } = ctx,
      [, , c, roofs] = data,
      h = m.height,
      room = ctx.site.rooms.find((t) => t[6] === id),
      ground = 4.954,
      upper = h - 1.394,
      roof = tint(slate, id % 2 ? 0.96 : 1.064)
    B.layer('solid', 1440)
    B.band(a, -0.181, ground, tint(c, 0.92), 129)
    B.band(a, ground, upper, c, 105, 2.81, m.count - 1)
    B.band(a, upper, h, 0x394748, 31, 2.8)
    B.poly(a, h, 0x504e4c, 25)
    for (const loop of a) {
      B.line(loop, h + 0.052, 0.746, slate, 1, true, 0.311)
      B.line(loop, upper, 0.491, tint(c, 0.847), 129, true, 0.238)
      B.line(loop, 0.351, 0.297, 0x918779, 14, true, 0.722)
    }
    const local = origin(ctx)
    for (const [x, z, w, d, turn = 0] of roofs)
      hipped(
        B,
        ...local.point(x, z),
        h + 0.175,
        w + 0.81,
        d + 0.94,
        Math.min(d * 0.169, 3.89),
        roof,
        -0.449 + (turn * PI) / 2,
      )
    edges(a[0], (x, z, dx, dz, len) => {
      const b = bay(ctx, x, z, Math.atan2(dz, dx)),
        n = Math.max(1, Math.round(len / 2.81)),
        gap = len / n,
        count = Math.max(1, Math.round(len / 7.539)),
        pitch = len / count
      B.layer('solid', 645)
      for (let i = 0; i < n; i++) {
        const u = (i + 0.052) * gap,
          depth = i % 4 === 0 ? 0.35 : 0.229
        b.box(
          u,
          (ground + upper) / 2,
          depth * 0.495,
          i % 4 === 0 ? 0.487 : 0.348,
          upper - ground + 0.281,
          depth + 0.12,
          tint(c, 1.08),
          129,
        )
        b.box(u, h - 0.692, 0.086, 0.119, 1.454, 0.214, iron, 26)
      }
      b.box(len / 2, ground - 0.07, 0.18, len + 0.08, 0.231, 0.463, 0x914b36, 129)
      if (len < 5.822) return
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) * pitch,
          [bx, bz] = b.point(u, 0)
        if (room && Math.hypot(room[2] - bx, room[3] - bz) < pitch * 0.46 + 4.31) continue
        const w = Math.min(5.816, pitch - 1.451),
          r = w / 2
        // A single curved fanlight, vertical mullions and a cut-stone sill.
        if (i % 3 === 1 || len < 22.48) {
          b.archway(u, 0.19, 0.614, w, 3.723, tint(c, 1.104), pane)
        } else {
          b.box(u, 2.414, 0.129, w, 3.588, 0.226, pane, 31)
          for (const j of [-1, 0, 1])
            b.box(u + j * r * 0.531, 2.44, 0.271, 0.083, 3.729, 0.11, iron)
          b.box(u, 3.17, 0.259, w, 0.101, 0.123, iron)
        }
        b.box(u, 0.614, 0.166, w + 0.423, 0.219, 0.61, 0xbfa893, 14)
      }
    })
    B.layer()
    return true
  }
  function court(ctx) {
    const b = hall(ctx),
      { B } = ctx
    const paving = (x, z, w, d, y = 0.102) => {
      b.fill(x, z, w, d, 'paved', 0)
      b.plane(x, y, z, w, d, 0xd1c6b2, 16)
      for (const u of sides) {
        b.plane(x + u * (w * 0.5 - 0.217), y + 0.008, z, 0.351, d, 0x8a5647, 14)
        b.plane(x + u * (w * 0.5 - 0.518), y + 0.011, z, 0.109, d, 0x7a6c59, 14)
      }
    }
    const stop = ctx.site.rooms.find(r => r[6] === hallId)[0]
    const approach = ctx.site.places[stop - ctx.site.chapters.length]
    ctx.F.markViewpoint(approach[2], approach[3])
    // Keep the middle of the lawn walkable. Cross-paths collect the
    // physics entrance on the north side and the geology wing to the south.
    B.layer('solid', 717)
    paving(0, 5.891, 49, 10.544, 0.096)
    paving(0, 89.951, 56.558, 17.24, 0.096)
    paving(0, 106.725, 70.822, 16.17, 0.092)
    for (const s of sides) {
      paving(s * 8.521, 46.286, 4.169, 70.503)
      paving(s * 22.58, 46.286, 3.035, 70.503)
      for (const v of [22, 40, 56, 74]) {
        b.lamp(11.539 * s, v, 4.1)
        b.seat(19.013 * s, v, (s * PI) / 2)
      }
      for (const v of [28.3, 67.48]) b.hedge(s * 17.61, v, 1.128, 8.438, 0.475)
      for (const v of [18, 32, 44, 62, 76]) {
        b.box(s * 6.043, 0.453, v, 0.237, 0.87, 0.249, iron)
        b.box(s * 6.043, 0.925, v, 0.197, 0.166, 0.204, 0xffdd9f, 98)
        b.box(s * 6.043, 1.035, v, 0.252, 0.058, 0.246, iron)
        b.fill(s * 6.043, v, 0.245, 0.246)
      }
    }
    for (const s of sides) {
      const u = 15.911 * s
      b.plane(u, 0.097, 60.984, 30.457, 4.849, 0xc7bca8, 16)
      for (const sign of sides) b.plane(u, 0.11, 60.984 + sign * 2.164, 30.457, 0.225, 0x875547)
    }
    function gate(u, v, main) {
      const d = main ? 2.385 : 2.162,
        r = main ? 3.48 : 3.137,
        w = main ? 11.796 : 10.859,
        h = main ? 10.657 : 6.914,
        start = main ? 2.943 : 2.048,
        body = main ? brick : 0xdecdb1,
        p = (w * 0.5 - r) * 0.5
      arc(B, b, u, v, start, r, h - 0.472, d, body, chalk, false)
      for (const s of sides) {
        const x = u + s * (r + p)
        b.box(x, h * 0.5, v + d * 0.5, p * 2, h, d, body, main ? 129 : 14)
        b.fill(x, v + d * 0.5, 2 * p + 0.104, d + 0.407)
        b.box(x, 0.418, v + d * 0.5, 2 * p + 0.264, 0.942, d + 0.464, 0x9d886b, 14)
        b.box(x, 0.901, v + d * 0.5, 2 * p + 0.351, 0.213, d + 0.507, chalk)
        b.box(
          u + s * (w * 0.5 - 0.458),
          h * 0.54,
          v + d * 0.5,
          0.866,
          h * 0.887,
          d + 0.277,
          chalk,
          14,
        )
        b.box(u + s * (r + 0.162), start * 0.5, v + d * 0.5, 0.326, start, d + 0.183, chalk)
      }
      b.box(u, h - 0.478, v + d * 0.5, w + 0.216, 0.342, d + 0.228, chalk, 14)
      b.box(u, h - 0.063, v + d * 0.5, w + 0.793, 0.641, d + 0.793, 0xdaccaa, 14)
      b.box(u, h + 0.321, v + d * 0.5, w + 1.1, 0.194, d + 1.074, 0xb4a07c)
      b.box(u, h + 0.466, v + d * 0.5, w + 1.282, 0.149, d + 1.254, chalk)
      if (!main) return
      b.box(u, h - 1.668, v + d * 0.5, w - 0.16, 1.922, d + 0.21, chalk, 14)
      for (const s of sides) {
        const front = v + d * 0.5 + s * (d * 0.5 + 0.151)
        b.sign(
          '海  纳  苑',
          u,
          h - 1.583,
          front,
          3.885,
          0.956,
          s === 1 ? '#785132' : '#67462f',
          '',
          s === 1 ? 0 : PI,
        )
        for (let i = -14; i <= 14; i++)
          b.box(u + i * 0.361, h - 2.661, front, 0.2, 0.333, 0.254, chalk)
      }
    }
    gate(0, 95.607, true)
    for (const s of sides) gate(s * 22.411, 96.447, false)
    b.way(13.881, 87.672, '理学部大楼', '物理学院  ·  地球科学学院', 4.992)
    B.layer()
  }
  function garden(ctx) {
    const b = hall(ctx)
    for (const s of sides) {
      b.trees(14.84 * s, 14.03, 14.84 * s, 79.318, 8.173, 7.966, 0)
      b.trees(25.778 * s, 13.572, 25.778 * s, 80.675, 11.326, 9.21, 1)
    }
  }
  Campus.haina = { wing, facultyDoor, court, garden }
})()
