/* Qizhen Lake. Local metres run east (+x) and south (+z). The boat dock is
 * north of Yangming Bridge. The bird shelter is beside the island to the south. */
;(() => {
  const { bay, Draw, vec, tint, PI, TAU } = Campus
  const stone = 0xcfc7b3,
    edge = 0x898477,
    inox = 0x8a9394,
    wood = 0x855036
  function span(ctx, x, z, u, v) {
    const g = bay(ctx, (x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x))
    const run = Math.hypot(u - x, v - z)
    return [g, run]
  }
  // Use the measured centre line and both approaches. The arch height
  // is illustrative. Pedestrians, the player and the painted deck share it.
  function bridge(ctx) {
    const { B, F } = ctx
    const x = 784.705,
      z = -226.87,
      a = -0.182
    const g = bay(ctx, x, z, a)
    const level = (u) => 0.172 + 1.762 * Math.cos((u * PI) / 103.2) ** 2
    const skirt = (u) => -0.054 + 1.328 * Math.sqrt(Math.max(0, 1 - (u / 15.12) ** 2))
    const top = (u, v, h = 0) => g.xyz(u, level(u) + h, v)
    const apron = (u, v) => g.xyz(u, skirt(u), v)
    // Close the narrow seam between the two mapped water polygons under the arch.
    B.layer('water')
    g.plane(0, 0.012, 0, 28.38, 27.3, 0x4f9492, 70)
    B.layer('solid', 590)
    g.fill(0, 0, 28.36, 26.62, 'water', 0)
    g.fill(0, 0, 104, 13.676, 'paved', 0)
    F.pathY.push((px, pz) => {
      const dx = px - x,
        dz = pz - z
      if (Math.abs(dx) > 54 || Math.abs(dz) > 19) return
      const u = 0.98348 * dx - 0.181 * dz,
        v = 0.181 * dx + 0.98348 * dz
      if (Math.abs(u) <= 51.61 && Math.abs(v) < 6.927) return level(u)
    })
    for (let i = 0; i < 48; i++) {
      const u = (i - 24) * 2.15,
        v = u + 2.15
      const strip = (l, r, h, col, mat) =>
        B.quad(top(u, l, h), top(v, l, h), top(v, r, h), top(u, r, h), col, mat)
      strip(-4.06, 4.06, 0, 0x85817b, 12)
      if (i % 2 === 0) strip(-0.063, 0.063, 0.013, 0xf1dfb4, 14)
      for (const s of [-1, 1]) {
        const b = 6.646 * s
        strip(s * 4.06, s * 6.65, 0.029, 0xc5bda8, 16)
        strip(s * 3.84, s * 3.929, 0.016, 0xe9e8d4, 14)
        strip(s * 4.066, s * 4.373, 0.062, stone, 14)
        B.quad(
          top(u, b, 0.055),
          top(v, b, 0.055),
          apron(v, b),
          apron(u, b),
          i % 2 ? 0xbdb8ae : 0xc5c1b8,
          14,
        )
        if (s > 0 && Math.abs(u) < 17)
          B.quad(apron(u, -b), apron(u, b), apron(v, b), apron(v, -b), 0x67665f, 14)
        const w = 6.412 * s
        for (const y of [0.233, 0.979]) {
          g.rod([u, level(u) + y, w], [v, level(v) + y, w], y > 0.7 ? 0.092 : 0.074, stone, 14, 8)
        }
        for (let j = 0; j <= 4; j++) {
          const k = u + 0.43 * j
          const y = level(k)
          if (j === 0) {
            g.box(k, y + 0.512, w, 0.231, 1.082, 0.256, stone, 14)
            g.box(k, y + 1.077, w, 0.296, 0.128, 0.307, edge, 14)
          } else g.box(k, y + 0.571, w, 0.081, 0.836, 0.093, 0x7c7770, 26)
        }
      }
    }
    for (const s of [-1, 1]) {
      g.fill(0, 6.479 * s, 99.48, 0.368, 'building', 0.032)
      for (const k of [-44.21, 44.21]) {
        const h = level(k)
        g.box(k, h + 0.642, 6.346 * s, 3.872, 1.236, 0.436, stone, 14)
        g.box(k, h + 1.286, 6.346 * s, 4, 0.151, 0.51, edge, 14)
        g.sign('阳 明 桥', k, h + 0.737, 6.105 * s, 2.511, 0.641, '#80342b', '', s > 0 ? PI : 0)
        g.sign('阳 明 桥', k, h + 0.737, 6.577 * s, 2.511, 0.641, '#80342b', '', s < 0 ? PI : 0)
      }
    }
    B.layer()
  }
  function canoe(b, x, z, h, color) {
    // Tapered hull, recessed cockpit and coaming.
    const sections = [
      [-2.312, 0.036, 0.062],
      [-1.73, 0.196, -0.014],
      [-0.79, 0.286, -0.039],
      [0.44, 0.32, -0.042],
      [1.456, 0.209, -0.006],
      [2.282, 0.026, 0.127],
    ]
    for (let j = 1; j < sections.length; j++) {
      const [u, m, a] = sections[j - 1],
        [v, n, d] = sections[j]
      const place = (i, y, w) => b.xyz(x + i, h + y, z + w)
      const bottom = tint(color, 0.63)
      for (const s of [-1, 1]) {
        const p = place(u, a, m * s),
          q = place(v, d, n * s)
        b.surface(
          p,
          q,
          place(v, d - 0.142, n * s * 0.856),
          place(u, a - 0.142, m * s * 0.856),
          color,
        )
        b.surface(
          place(u, a - 0.141, m * s * 0.856),
          place(v, d - 0.141, n * s * 0.856),
          place(v, d - 0.243, 0),
          place(u, a - 0.243, 0),
          bottom,
        )
        b.surface(p, q, place(v, d + 0.078, 0), place(u, a + 0.078, 0), tint(color, 1.04))
      }
    }
    b.oval(x, h + 0.062, z, 0.529, 0.078, 0.225, 0x282e31)
    b.oval(x, h + 0.095, z, 0.417, 0.058, 0.167, 0x141b1f)
    b.box(x - 0.391, h + 0.136, z, 0.11, 0.148, 0.367, 0x333638)
  }
  function equipment(ctx) {
    const { B } = ctx
    const palette = [0xe87d30, 0xfbce54, 0x259eb6, 0xe34f36, 0x5ac483, 0xe5dbc4]
    B.layer('solid', 288)
    // The club stores the boats under a row of light arched canopies.
    for (let row = 0; row < 3; row++) {
      const g = bay(ctx, 742.62 + 0.75 * row, -359.97 + row * 6.25, 1.45)
      g.oval = (u, y, v, rx, ry, rz, c) => B.ball(...g.xyz(u, y, v), rz, ry, rx, c, 0, 9, 4)
      g.surface = (...args) => B.quad(...args)
      g.fill(0, 0, 5.617, 2.611)
      for (const u of [-2.77, -1.515, 1.515, 2.77]) {
        g.col(u, 0, 0, 2.739, 0.089, inox, 26)
        for (const y of [0.324, 0.957, 1.59, 2.223]) {
          g.box(u, y, 0, 0.094, 0.129, 2.347, inox, 26)
        }
      }
      for (const side of [-1, 1])
        for (let i = 0; i < 3; i++) {
          canoe(
            g,
            0,
            0.743 * side,
            0.641 + i * 0.633,
            palette[(i * 2 + row + (side < 0 ? 1 : 0)) % palette.length],
          )
        }
      for (let i = 0; i < 6; i++) {
        const v = -1.76 + (3.52 * i) / 6,
          w = v + 3.52 / 6
        const y = (q) => 2.835 - 0.138 * q * q
        B.quad(
          g.xyz(-3.075, y(v), v),
          g.xyz(3.075, y(v), v),
          g.xyz(3.075, y(w), w),
          g.xyz(-3.075, y(w), w),
          0x56849a,
          26,
        )
        for (const u of [-2.771, 2.771]) g.rod([u, y(v), v], [u, y(w), w], 0.057, inox)
      }
    }
    const rack = bay(ctx, 747.822, -354.181, 1.452)
    for (const u of [-1.587, 1.587]) {
      rack.box(u, 0.88, 0, 0.115, 1.65, 0.118, 0x275e8f)
      rack.box(u, 0.198, 0, 0.154, 0.142, 0.846, 0x275e8f)
    }
    for (const y of [0.379, 1.572]) rack.box(0, y, 0, 3.35, 0.141, 0.141, 0x275e8f)
    for (let i = 0; i < 11; i++) {
      const u = (i - 5) * 0.259
      rack.rod([u, 0.201, 0.271], [u, 2.284, 0.035], 0.028, 0x303a41)
      rack.box(u, 0.541, 0.224, 0.197, 0.561, 0.059, i % 2 ? 0xe3ab2e : 0xec6341)
      rack.box(u, 2.261, 0.051, 0.162, 0.066, 0.071, 0x283d42)
    }
    rack.fill(0, 0, 3.431, 0.83)
    B.layer()
  }
  function boatLanding(ctx) {
    const { B, F } = ctx
    const plaza = bay(ctx, 743.902, -353.791, -0.146)
    plaza.fill(0, 0, 16.512, 41.281, 'paved', 0)
    plaza.plane(0, 0.114, 0, 16.512, 41.281, 0xa19b8b, 16)
    // A path along the rack fronts, and an approach from the pool side.
    const arcade = [739.4, -372.28, 744.5, -333.54]
    Campus.routeLine(B, arcade, 3.1, 0.136, 0x97705a, 16)
    F.line(arcade, 3.1, 'paved')
    const path = [744.14, -371.5, 757.7, -382.65, 774.43, -386.63]
    Campus.routeLine(B, path, 3.6, 0.077, 0xbdb497, 16)
    F.line(path, 3.78, 'paved')
    equipment(ctx)
    plaza.way(3.27, -17.41, '水上码头', '启真湖', 2.761)
    plaza.way(5.48, 17.864, '阳明桥', '水上码头', 2.871)
    // Two perpendicular floating platforms and slatted ramps.
    B.layer('solid', 388)
    const heights = []
    function pad(x, z, a, width, depth, h) {
      const g = bay(ctx, x, z, a)
      g.fill(0, 0, width, depth, 'paved', 0)
      heights.push([x, z, Math.cos(a), Math.sin(a), width / 2, depth / 2, h])
      return g
    }
    for (const [x, z, a] of [
      [723.47, -369.317, 0.142],
      [728.19, -337.68, -0.381],
    ]) {
      const g = pad(x, z, a, 4.735, 11.517, 0.252)
      g.box(0, 0.065, 0, 4.736, 0.348, 11.518, 0x4a5962, 26)
      for (let i = -14; i <= 14; i++)
        g.box(0, 0.226, 0.398 * i, 4.638, 0.05, 0.374, i % 3 === 0 ? 0xa6957c : 0xb2a289, 14)
      for (const s of [-1, 1]) {
        g.box(s * 2.301, 0.242, 0, 0.099, 0.067, 11.403, 0xdcded8, 26)
        for (const k of [-5.479, 5.479]) g.col(s * 2.094, k, 0.223, 0.334, 0.071, 0x525955, 26)
      }
      const [u, v] = g.point(7.336, 0),
        r = pad(u, v, a, 10.728, 2.865, 0.194)
      r.box(0, 0.117, 0, 10.739, 0.151, 2.865, 0x976845, 14)
      for (let i = -21; i <= 21; i++) r.plane(0.248 * i, 0.203, 0, 0.184, 2.794, 0xc29c7c, 26)
      for (const s of [-1, 1]) {
        for (let i = -2; i <= 2; i++) r.col(i * 2.386, 1.352 * s, 0.141, 0.992, 0.038, inox, 26)
        r.box(0, 1.033, 1.352 * s, 10.118, 0.063, 0.071, inox, 26)
        r.fill(0, 1.352 * s, 9.962, 0.136, 'building', 0.02)
      }
    }
    // The long run of blue plastic cubes hugs the north bank. Retain a
    // navigable strip, including the turn at the second launch platform.
    const run = (x, z, u, v, width, top) => {
      const length = Math.hypot(u - x, v - z) + 0.258
      const angle = Math.atan2(v - z, u - x)
      const g = pad((x + u) / 2, (z + v) / 2, angle, length, width, top)
      g.box(0, top - 0.172, 0, length, 0.338, width, 0x285d87)
      const cols = Math.ceil(length / 0.574)
      const step = length / cols
      for (let i = 0; i < cols; i++) {
        const a = (i + 0.5 - cols * 0.5) * step
        g.plane(a, top, 0, step - 0.021, width - 0.054, i % 6 ? 0x2585c0 : 0x2d92c7, 26)
        if (i % 6 === 1)
          for (const s of [-1, 1])
            g.col(a, s * (width / 2 - 0.259), top, top + 0.012, 0.069, 0x225b81, 26, 0.056, 6)
      }
      for (let i = -2; i <= 2; i++)
        g.plane(0, top + 0.007, (i * width) / 6, length, 0.017, 0x246495, 26)
    }
    run(730, -333.51, 734.53, -328.9, 3.518, 0.234)
    run(734.32, -329.55, 783.29, -246.54, 3.275, 0.217)
    run(782.69, -247.292, 797.88, -251.413, 2.894, 0.244)
    const out = [796.41, -251.062, 803.01, -252.36, 828.36, -258.07]
    F.line(out, 3.12, 'paved')
    Campus.routeLine(B, out, 3.105, 0.101, 0xbeb39f, 16)
    F.pathY.push((x, z) => {
      if (x < 716 || x > 801 || z < -377 || z > -242) return
      for (const [u, v, c, s, w, d, h] of heights) {
        const dx = x - u,
          dz = z - v
        if (Math.abs(dx * c + dz * s) <= w + 0.127 && Math.abs(dz * c - dx * s) <= d + 0.127)
          return h
      }
    })
    B.layer()
  }
  function shelter(ctx) {
    const { B, F } = ctx
    const b = bay(ctx, 695.03, 245.16, 0.139)
    B.layer('solid', 340)
    // Boardwalk is strictly for the birds. There is a separate visitor
    // viewpoint on the island, reached from the mapped diagonal footpath.
    b.box(0, 0.081, 0, 6.783, 0.23, 7.828, 0x483d33)
    for (let i = -15; i <= 15; i++)
      b.box(i * 0.218, 0.217, 0, 0.21, 0.049, 7.804, i % 2 ? 0x987562 : 0xa9856e)
    for (const s of [-1, 1]) {
      for (const k of [-2.764, 2.764]) {
        b.col(k, 3.332 * s, -0.062, 1.03, 0.087, 0x453c39, 26)
        b.col(k, 1.069 * s, 0.213, 1.647, 0.087, 0x593d30)
      }
      b.box(0, 1.575, s * 1.089, 5.826, 0.143, 0.162, 0x6c3f2a)
      const u = (x, v) => b.xyz(x, 2.373 - Math.abs(v) * 0.55, v)
      B.quad(u(-3.081, 0), u(3.081, 0), u(3.081, s * 1.53), u(-3.081, s * 1.53), 0xa3462d)
      for (let j = -19; j <= 19; j++) {
        B.tube(vec(...u(0.159 * j, 0)), vec(...u(0.159 * j, s * 1.541)), 0.038, 0xb55b38, 14, 5)
      }
    }
    b.rod([-3.157, 2.364, 0], [3.157, 2.364, 0], 0.085, 0x873e29, 14)
    b.col(1.14, 2.426, 0.223, 0.419, 0.276, 0x8a744f, 14, 0.334)
    const fence = [704.472, 216.46, 676.236, 215.71, 674.71, 254.34, 702.667, 254.93]
    for (let j = 0; j < 6; j += 2) {
      const [g, len] = span(ctx, ...fence.slice(j, j + 4))
      const count = Math.ceil(len / 6)
      for (let i = 0; i <= count; i++)
        g.col(len * (i / count - 0.5), 0, -0.1, 0.714, 0.03, 0x61635c, 26)
      for (const y of [0.162, 0.407, 0.665]) g.box(0, y, 0, len, 0.011, 0.015, 0x666d66, 26)
    }
    const path = [721.32, 244.147, 716.666, 241.33, 711.893, 240.481]
    Campus.routeLine(B, path, 2.589, 0.109, 0xb9aa8a, 16)
    F.line(path, 2.776, 'paved')
    const edge = bay(ctx, 712.41, 240.151, -0.046)
    edge.plaza(0, 0, 3.292, 7.188, 0xaa9275)
    edge.way(1.09, -3.599, '湖心岛', '天鹅棚', 2.68)
    B.layer()
  }
  // Build one shared body and neck per species. The single-tile local
  // meshes use the campus lighting, shadow and water reflection passes.
  function birdGeometry(species) {
    function part(draw) {
      let geometry
      const builder = new Draw({
        add(g) {
          geometry = g
        },
      })
      const tile = builder.tile(0, 0)
      builder.tile = () => tile
      draw(builder)
      builder.flush()
      return geometry
    }
    const swan = species === 'swan',
      duck = species === 'mallard'
    const feathers = swan ? 0x242630 : duck ? 0x917859 : 0xeee8d8
    const plume = swan ? 0x424551 : duck ? 0x76654c : 0xfffbef
    const beak = swan ? 0xdb403a : duck ? 0xe8ba44 : 0xe78c2f
    const body = part((b) => {
      b.ball(-0.256, 0.104, 0, 0.509, 0.249, 0.263, feathers, 0, 14, 9)
      b.ball(-0.006, 0.108, 0, 0.212, 0.195, 0.203, duck ? 0x783e26 : feathers, 0, 10, 6)
      for (const s of [-1, 1]) {
        b.ball(-0.346, 0.163, s * 0.154, 0.393, 0.154, 0.133, plume, 0, 11, 6)
        b.ball(-0.446, 0.266, s * 0.112, 0.265, 0.092, 0.117, feathers, 0, 10, 5)
        for (let i = 0; i < 5; i++) {
          const y = 0.221 + i * 0.018
          b.tube(
            vec(-0.354, y, s * (0.26 - i * 0.028)),
            vec(-0.777 + i * 0.037, y + 0.061 + i * 0.005, s * 0.102),
            0.052,
            i === 0 && duck ? 0x4c5d81 : tint(plume, 0.81 + i * 0.056),
            0,
            6,
            0.011,
          )
        }
      }
      b.tube(vec(-0.585, 0.168, 0), vec(-0.818, 0.324, 0), 0.143, plume, 0, 8, 0.013)
    })
    const head = part((b) => {
      const line = swan
        ? [
            [0.01, 0.176, 0.142],
            [0.147, 0.264, 0.089],
            [0.234, 0.414, 0.066],
            [0.218, 0.551, 0.061],
            [0.151, 0.69, 0.055],
            [0.091, 0.807, 0.049],
            [0.138, 0.901, 0.051],
            [0.205, 0.941, 0.058],
          ]
        : duck
          ? [
              [0, 0.169, 0.16],
              [0.08, 0.252, 0.128],
              [0.123, 0.362, 0.114],
              [0.138, 0.458, 0.118],
            ]
          : [
              [0, 0.175, 0.147],
              [0.111, 0.293, 0.093],
              [0.132, 0.454, 0.081],
              [0.097, 0.593, 0.074],
              [0.113, 0.724, 0.071],
              [0.164, 0.787, 0.073],
            ]
      const neck = duck ? 0x146556 : feathers
      for (let i = 1; i < line.length; i++) {
        const [u, h, r] = line[i - 1],
          [x, y, s] = line[i]
        const color = duck && i === 1 ? 0xede7d1 : neck
        b.tube(vec(u, h, 0), vec(x, y, 0), r, color, 0, 9, s, false)
        b.ball(x, y, 0, s, s, s, neck, 0, 9, 5)
      }
      const [x, y] = line.at(-1),
        k = swan ? 1 : duck ? 1.45 : 1.2
      b.ball(x + 0.033, y, 0, 0.111 * k, 0.088 * k, 0.077 * k, neck, 0, 12, 7)
      for (const s of [-1, 1]) {
        b.ball(
          x + 0.077 * k,
          y + 0.016 * k,
          s * 0.066 * k,
          0.016 * k,
          0.016 * k,
          0.012 * k,
          swan ? 0xb04f39 : 0x987443,
          0,
          8,
          5,
        )
        b.ball(
          x + 0.078 * k,
          y + 0.016 * k,
          s * 0.072 * k,
          0.009 * k,
          0.011 * k,
          0.008 * k,
          0x130f0d,
          0,
          6,
          5,
        )
        b.ball(
          x + 0.08 * k,
          y + 0.02 * k,
          s * 0.078 * k,
          0.003 * k,
          0.003 * k,
          0.003 * k,
          0xf9f3df,
          0,
          4,
          3,
        )
      }
      b.tube(
        vec(x + 0.109 * k, y - 0.011 * k, 0),
        vec(x + 0.231 * k, y - 0.061 * k, 0),
        0.042 * k,
        beak,
        0,
        9,
        0.027 * k,
      )
      b.ball(x + 0.212 * k, y - 0.056 * k, 0, 0.052 * k, 0.027 * k, 0.039 * k, beak, 0, 9, 5)
      if (swan)
        b.tube(
          vec(x + 0.208, y - 0.051, 0),
          vec(x + 0.226, y - 0.055, 0),
          0.035,
          0xffdfc8,
          0,
          10,
          0.034,
        )
    })
    return [body, head]
  }
  function flock({ world }) {
    const meshes = new Map(),
      birds = []
    // Each ellipse stays inside its pool and clear of the shelter.
    const swim = (species, x, z, rx, rz, period, phase, size) => {
      if (!meshes.has(species)) meshes.set(species, birdGeometry(species))
      const pair = meshes.get(species).map((geometry) => {
        const item = world.add(geometry, 'solid', 171, 'waterfowl')
        Object.assign(item.userData, { x, z, r: rx + rz + 2 })
        item.scale.setScalar(size)
        item.rotation.order = 'YXZ'
        return item
      })
      birds.push({ x, z, rx, rz, rate: TAU / period, phase, size, pair })
    }
    swim('swan', 700.951, 234.102, 4.051, 3.983, 58, 0.367, 1.115)
    swim('swan', 700.951, 234.102, 4.051, 3.983, 58, 1.083, 1.032)
    swim('swan', 686.991, 238.71, 3.12, 11.217, 89, 2.572, 1.085)
    swim('swan', 702.775, 246.844, 2.43, 3.572, 42, 0.439, 1.024)
    swim('mallard', 702.421, 241.364, 2.06, 1.636, 32, 2.378, 0.63)
    swim('mallard', 702.421, 241.364, 2.06, 1.636, 32, 3.558, 0.57)
    swim('goose', 649.222, 220.49, 5.341, 8.339, 88, 0.749, 0.891)
    swim('goose', 649.222, 220.49, 5.341, 8.339, 88, 1.016, 0.869)
    swim('mallard', 768.317, 69.108, 6.14, 6.222, 97, 2.064, 0.578)
    swim('mallard', 768.317, 69.108, 6.14, 6.222, 97, 2.247, 0.594)
    world.animating.push((p, t) => {
      if (Math.abs(p.z - 161) > 353 || Math.abs(p.x - 706) > 326) return
      for (const { x, z, rx, rz, rate, phase, size, pair } of birds) {
        if ((x - p.x) ** 2 + (z - p.z) ** 2 > 251 ** 2) continue
        const a = t * rate + phase,
          u = Math.cos(a),
          v = Math.sin(a)
        const yaw = -Math.atan2(rz * u, -rx * v)
        const bob = 0.013 * Math.sin(2.419 * t + phase * 9)
        const [body, head] = pair
        body.position.set(x + rx * u, 0.017 + bob, z + rz * v)
        body.rotation.set(
          0.035 * Math.sin(1.39 * t + phase),
          yaw,
          0.025 * Math.cos(2.12 * t + phase),
        )
        // Fold down at the base of the neck to dabble, then look up.
        const dip = Math.max(0, Math.sin(0.517 * t + phase * 11)) ** 10
        head.position.copy(body.position)
        head.position.y += 0.092 * size * dip
        head.rotation.set(
          0,
          yaw + 0.196 * Math.cos(0.956 * t + phase * 6),
          -0.059 + 0.084 * Math.sin(t * 1.476 + phase) - 1.246 * dip,
        )
      }
    })
  }
  Campus.qizhenLake = (ctx) => {
    bridge(ctx)
    boatLanding(ctx)
    shelter(ctx)
    flock(ctx)
  }
})()
