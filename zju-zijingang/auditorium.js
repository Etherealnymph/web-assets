/* 紫金港的三个场馆只在进门时建模。咏曼阁容量按后勤资料设为 428 人。
 * 两侧木墙、灯带和台口参照场馆照片。具体排布及尺寸为游览示意。 */
;(() => {
  const { PI, clamp, tint, projector } = Campus
  const cream = 0xdad5c3,
    steel = 0x363e41,
    brass = 0xc99347,
    ivory = 0xeee8d9,
    timber = 0xb18151,
    ink = 0x131d26,
    velour = 0x262c39,
    rust = 0x881d27,
    carpet = 0x515969

  function auditorium(H, B, F) {
    const step = 0.123,
      pitch = 1,
      start = -10.694,
      rows = 20,
      high = step * rows
    const box = (...args) => B.box(...args)
    const obstacle = (x, z, w, d) => F.rect(x, z, w, d, 'building')
    const sides = [-1, 1]
    H.readers = []
    F.rect(0, -1.92, 19.1, 27.15, 'paved')
    // Short risers either side of a full width aisle at the entrance.
    // The smooth eye path is tangent to the tops of the individual treads.
    H.rise = (_, z) =>
      Math.max(
        clamp((z - start) / pitch + 0.5, 0, rows) * step,
        clamp((-z - 11.62) / 0.991, 0, 1) * 0.54,
      )
    box(0, -0.116, -1.99, 19.638, 0.231, 27.58, carpet, 209)
    box(0, high * 0.5, 10.624, 19.4, high, 2.64, carpet, 209)
    box(0, 8.941, -1.98, 19.84, 0.245, 28.003, 0xaaa6a2)
    box(0, 4.5, -15.66, 19.91, 9, 0.43, timber, 203)
    box(0, 5.381, 11.876, 19.768, 6.42, 0.364, 0xa3805c, 203)
    for (let i = -5; i <= 5; i++) box(1.732 * i, 5.541, 11.672, 0.072, 6.096, 0.093, cream)
    for (let j = 0; j < 4; j++) box(0, high + 0.78 + 1.433 * j, 11.653, 19.781, 0.053, 0.09, cream)
    function doorway(x, y, z, a) {
      const b = Campus.bay({ B }, x, z, a)
      b.box(0, y + 1.423, 0, 2.621, 2.957, 0.157, 0x573926, 203)
      for (const s of sides) {
        b.box(0.601 * s, y + 1.36, 0.104, 1.143, 2.718, 0.089, 0x946338, 203)
        b.box(s * 0.158, y + 1.208, 0.174, 0.05, 0.524, 0.065, brass)
        b.box(s * 0.611, y + 0.131, 0.163, 1.17, 0.261, 0.038, 0x503224)
      }
      b.box(0, y + 3.156, 0, 0.983, 0.35, 0.101, 0x236552)
      b.sign('出 口', 0, y + 3.156, 0.069, 0.704, 0.22, '#cdffdf', '', 0, 'sans')
    }
    doorway(0, high, 11.51, PI)
    for (const s of sides) {
      box(s * 9.814, 4.41, -1.883, 0.328, 8.83, 27.75, cream)
      for (let j = 0; j < 10; j++) {
        const z = 10.171 - j * 2.717,
          base = H.rise(0, z)
        box(s * 9.558, 4.372, z, 0.184, 8.881, 2.649, tint(timber, 1 + 0.05 * (j % 3)), 203)
        for (let t = 1; t < 7; t++) box(s * 9.457, 1.246 * t, z, 0.056, 0.058, 2.717, ivory)
        box(s * 9.421, base + 0.232, z, 0.163, 0.626, 2.723, velour)
        box(s * 9.271, base + 0.45, z, 0.111, 0.091, 1.037, 0xe6c993, 214)
        if (j % 3 === 1) box(s * 9.318, 4.482, z, 0.564, 8.959, 0.581, ivory)
      }
      for (const z of [7.48, -0.699, -10.031]) doorway(s * 9.166, H.rise(0, z), z, s * PI * 0.5)
      for (let j = 0; j < 7; j++) {
        const y = 8.326 - j * 0.181,
          z = 10.122 - j * 3.785
        box(4.772 * s, y, z, 9.716, 0.147, 3.656, 0xd1cfc7)
        box(4.762 * s, y + 0.172, z - 1.791, 9.775, 0.411, 0.091, 0xdfddd2)
        for (let i = 0; i < 3; i++) {
          const x = s * (1.644 + i * 2.926)
          box(x, y - 0.147, z, 0.593, 0.146, 1.967, 0x8f8d86)
          box(x, y - 0.226, z, 0.47, 0.091, 1.878, ivory, 201)
          box(x + 0.956 * s, y - 0.099, z - 1.01, 0.432, 0.193, 0.469, 0x35383a)
        }
        box(9.338 * s, y - 0.178, z, 0.116, 0.234, 3.36, 0xffc56a, 214)
      }
    }
    function backrest(x, y, z) {
      // Six small bent strips make the padded top readable both close up
      // and from the last row. The shell and the seat share one draw batch.
      const point = (u, h, d) => [x + u, y + h, z + d]
      const contour = [
        [-0.271, 1.041],
        [-0.245, 1.097],
        [-0.184, 1.139],
        [0, 1.148],
        [0.184, 1.139],
        [0.245, 1.097],
        [0.271, 1.041],
      ]
      box(x, y + 0.701, z + 0.24, 0.542, 0.693, 0.139, 0x233245, 215)
      box(x, y + 0.783, z + 0.147, 0.461, 0.587, 0.105, 0x253648, 210)
      box(x, y + 0.694, z + 0.316, 0.488, 0.561, 0.026, 0x1d2937, 215)
      for (let k = 1; k < contour.length; k++) {
        const [u, h] = contour[k - 1],
          [v, l] = contour[k]
        B.quad(
          point(u, h, 0.193),
          point(v, l, 0.193),
          point(v, l, 0.31),
          point(u, h, 0.31),
          0x4f6476,
          215,
        )
        B.quad(
          point(u, h, 0.31),
          point(v, l, 0.31),
          point(v, l - 0.026, 0.331),
          point(u, h - 0.026, 0.331),
          0x506577,
          215,
        )
        B.quad(
          point(u, h - 0.026, 0.331),
          point(v, l - 0.026, 0.331),
          point(v, 1.001, 0.31),
          point(u, 1.001, 0.31),
          0x28394c,
          215,
        )
        B.quad(
          point(u, h, 0.193),
          point(v, l, 0.193),
          point(v, 1.013, 0.161),
          point(u, 1.013, 0.161),
          0x2a384b,
          210,
        )
      }
    }
    // Two banks of 11 seats. The last two rows leave extra space by
    // the back entrance. Each upholstered shell can be picked individually.
    for (let j = 0; j < rows; j++) {
      const z = start + (j + 0.5) * pitch,
        y = (j + 1) * step,
        count = j < 18 ? 11 : 8
      box(0, 0.5 * y, z, 19.291, y, pitch + 0.006, carpet, 209)
      box(0, y + 0.01, z - 0.449, 1.587, 0.021, 0.034, 0xc29b66)
      for (const s of sides) {
        const spacing = 0.648,
          end = 7.902,
          cx = s * (end - count * spacing * 0.5)
        obstacle(cx, z, count * spacing, 0.75)
        box(cx, y + 0.082, z + 0.047, count * spacing, 0.146, 0.562, 0x242b35)
        box(cx, y + 0.014, z + 0.057, count * spacing + 0.131, 0.022, 0.81, 0x353c48, 209)
        box(cx, y + 0.309, z + 0.046, count * spacing, 0.079, 0.117, 0x151718)
        for (let i = 0; i < count; i++) {
          const x = (end - (i + 0.5) * spacing) * s
          H.seats.push([x, z, 0, y])
          box(x, y + 0.291, z + 0.051, 0.128, 0.475, 0.319, steel)
          box(x, y + 0.474, z - 0.067, 0.52, 0.161, 0.492, 0x283442, 210)
          backrest(x, y, z)
          box(x + s * 0.292, y + 0.505, z - 0.009, 0.072, 0.34, 0.403, ink)
          box(x + s * 0.292, y + 0.705, z - 0.009, 0.086, 0.072, 0.505, 0x414b5b, 215)
        }
        const edge = s * (end - count * spacing)
        box(edge, y + 0.446, z - 0.009, 0.073, 0.529, 0.391, steel)
        box(edge, y + 0.724, z - 0.009, 0.096, 0.056, 0.455, ink)
        box(edge - s * 0.037, y + 0.394, z, 0.021, 0.078, 0.14, brass, 214)
        box(8.536 * s, y + 0.01, z - 0.456, 1.192, 0.017, 0.028, 0xc29b66)
      }
    }
    // Stage, side curtains, signing table, lectern, speaker stacks and fly bar.
    for (let i = 0; i < 4; i++) {
      const h = 0.135 * (i + 1)
      box(0, h * 0.5, -11.814 - i * 0.264, 19.291, h, 0.267, 0x8d532e, 203)
      box(0, h, -11.71 - i * 0.264, 19.29, 0.023, 0.045, brass)
    }
    box(0, 0.267, -14.171, 19.29, 0.539, 3.046, 0x854433, 203)
    box(0, 3.753, -15.37, 16.322, 6.491, 0.332, 0xf4e1be)
    for (const s of sides) {
      for (let j = 0; j < 12; j++)
        box(
          s * (6.742 + j * 0.205),
          3.536,
          -14.719 + (j % 2) * 0.132,
          0.249,
          6.343,
          0.982,
          j % 2 ? ink : 0x252831,
          210,
        )
      obstacle(s * 7.846, -14.73, 2.502, 1.137)
      for (let j = 0; j < 5; j++) {
        box(s * 7.274, 5.257 - j * 0.438, -13.191, 0.765, 0.406, 0.649, steel)
        box(s * 7.274, 5.257 - j * 0.438, -12.856, 0.717, 0.364, 0.024, 0x101517)
      }
      for (let j = -2; j <= 2; j++) {
        box(s * 5.862, 3.423 + j * 0.21, -15.146, 0.483, 0.07, 0.09, 0x956f3b)
      }
    }
    box(0, 6.717, -12.14, 18.187, 0.152, 0.341, ink)
    for (let j = -6; j <= 6; j++) {
      box(j * 1.352, 6.36, -12.14, 0.287, 0.612, 0.388, steel)
      box(j * 1.352, 6.048, -12.14, 0.218, 0.027, 0.281, ivory, 214)
    }
    box(0, 0.957, -13.92, 3.877, 0.82, 0.876, rust, 210)
    box(0, 1.368, -13.92, 3.941, 0.037, 0.924, 0xbb3b39, 210)
    obstacle(0, -13.92, 3.934, 0.96)
    for (const x of [-1.205, 0, 1.205]) {
      box(x, 1.46, -14.587, 0.644, 0.812, 0.166, 0x50362b)
      box(x, 1.437, -13.615, 0.351, 0.124, 0.076, 0xf3dcc6)
      box(x + 0.26, 1.526, -13.962, 0.027, 0.309, 0.047, steel)
    }
    box(-4.233, 1.139, -13.251, 1.163, 1.215, 0.743, 0x673820, 203)
    box(-4.233, 1.736, -13.251, 1.331, 0.128, 0.841, timber, 203)
    obstacle(-4.233, -13.251, 1.347, 0.851)
    box(0, 3.808, -15.083, 10.602, 5.039, 0.241, ink)
    projector(H, 0, 3.808, -14.953, 10.339)
  }

  // 紫金港剧场。总数和上下层分配据校方场馆介绍，座次、剖面及通道作游览示意。
  function waterTheatre(H, B, lower) {
    const upper = new Campus.Ground(H.venue.bounds, 16)
    const box = (...args) => B.box(...args)
    const block = (f, x, z, w, d) => f.rect(x, z, w, d, 'building')
    const sides = [-1, 1],
      dark = 0x30232a,
      wall = 0xa96d3d,
      floor = 0x5f4540
    const stageFront = -11.411,
      rear = 11.679,
      lip = -4.777,
      edge = 10.844
    const tiers = [
      { field: lower, base: 0, step: 0.118, start: -9.87, pitch: 1.044 },
      { field: upper, base: 6.366, step: 0.236, start: -3.656, pitch: 0.75 },
    ]
    const elevation = (tier, z) =>
      tier.base + tier.step * clamp((z - tier.start) / tier.pitch + 0.5, 0, 16)
    const start = -6.56,
      end = 9.617
    const bottom = elevation(tiers[0], start),
      high = elevation(tiers[1], end)
    const stairs = (x, z) => Math.abs(x) > edge && z >= start && z <= end
    H.levels = {
      lower,
      upper,
      entry: lower,
      threshold: 4,
      at: ({ x, z }, previous) =>
        stairs(x, z) ? (z > (start + end) / 2 ? upper : lower) : previous,
    }
    H.rise = (x, z) =>
      stairs(x, z)
        ? bottom + ((high - bottom) * (z - start)) / (end - start)
        : H.field === upper
          ? elevation(tiers[1], z)
          : Math.max(elevation(tiers[0], z), 0.692 * clamp((stageFront - z) / 1.247, 0, 1))
    // The two walking masks overlap only on the stairs. Exits in the
    // rear wall serve both levels. No jump or teleport is required.
    lower.rect(0, -4.017, 25.117, 31.393, 'paved')
    upper.rect(0, (lip + rear) / 2, edge * 2, rear - lip, 'paved')
    upper.rect(0, (rear + end) / 2, 25.117, rear - end, 'paved')
    block(upper, 0, lip, edge * 2, 0.149)
    box(0, -0.112, -4.173, 25.43, 0.224, 32.131, floor, 209)
    box(0, 7.377, -20.297, 25.631, 14.839, 0.432, dark)
    box(0, 7.371, 11.896, 25.632, 14.826, 0.373, wall, 203)
    box(0, 14.82, -4.261, 25.68, 0.295, 32.179, cream)
    for (const s of sides) {
      box(s * 12.733, 7.388, -4.163, 0.337, 14.824, 32.22, wall, 219)
      for (let i = -1; i < 9; i++) {
        const z = -11.568 + i * 2.714
        box(12.507 * s, 7.393, z, 0.121, 14.764, 0.096, 0x774524, 203)
        box(s * 12.351, 9.264, z - 1.35, 0.456, 0.241, 2.576, 0x773d1e, 203)
        box(s * 12.235, 9.144, z - 1.35, 0.185, 0.024, 2.457, 0xffd29c, 214)
      }
      for (let j = 0; j < 6; j++) {
        const z = -11.11 + j * 3.052
        box(s * 11.42, 8.183 + 0.742 * j, z, 1.974, 0.221, 1.829, 0x8c5336, 203)
        box(s * 10.468, 8.515 + 0.742 * j, z, 0.127, 0.808, 1.897, wall, 203)
        box(s * 10.431, 8.916 + 0.742 * j, z, 0.203, 0.083, 1.925, brass)
      }
    }
    // Suspended acoustic clouds with a line of recessed lights in each rib.
    for (let j = -1; j < 9; j++) {
      const z = -12.129 + j * 2.744,
        y = 12.638 + j * 0.191
      box(0, y, z, 24.987, 0.343, 2.521, 0xe5ddcf)
      box(0, y - 0.118, z - 1.19, 24.877, 0.327, 0.203, 0xbbad96)
      for (let i = -4; i <= 4; i++) {
        B.col(i * 2.663, z, y - 0.239, y - 0.16, 0.294, 0x544d44, 207, 14)
        B.col(i * 2.663, z, y - 0.264, y - 0.229, 0.21, 0xffeed2, 201, 14)
      }
    }
    // 4 short rows, 11 full rows and a shorter last row on each level.
    for (const [level, t] of tiers.entries()) {
      const last = t.start + 16 * t.pitch,
        back = elevation(t, last),
        front = level ? lip : stageFront
      const z0 = (last + rear) / 2
      if (level) {
        box(0, t.base - 0.228, (rear + front) / 2, edge * 2, 0.455, rear - front, 0xe3daca)
        box(0, t.base + 0.148, lip, edge * 2, 0.994, 0.174, 0xc8925a, 203)
        box(0, t.base + 0.708, lip, edge * 2, 0.129, 0.177, 0x5a3c28, 203)
        for (let i = -9; i <= 9; i++) {
          box(i * 1.131, t.base + 0.107, lip - 0.097, 0.044, 0.91, 0.046, 0x79472b, 203)
          for (let j = 0; j < 5; j++)
            B.col(
              i * 1.131,
              lip + 1.272 + j * 3.603,
              t.base - 0.49,
              t.base - 0.451,
              0.088,
              0xffeec6,
              214,
              8,
            )
        }
      }
      box(
        0,
        (t.base + back) / 2,
        z0,
        level ? edge * 2 : 25.235,
        back - t.base,
        rear - last + 0.001,
        floor,
        209,
      )
      if (level) box(0, back - 0.185, (rear + end) * 0.5, 25.227, 0.357, rear - end, floor, 209)
      const pitch = 0.523,
        outer = 9.683
      for (let j = 0; j < 16; j++) {
        const z = t.start + (j + 0.5) * t.pitch,
          y = t.base + (j + 1) * t.step
        const n = j < 4 ? (level ? 14 : 15) : j < 15 ? 17 : 14
        box(
          0,
          (t.base + y) / 2,
          z,
          level ? edge * 2 : 25.199,
          y - t.base,
          t.pitch + 0.002,
          floor,
          209,
        )
        box(0, y + 0.009, z - t.pitch * 0.47, 1.431, 0.024, 0.046, 0xa28060, 203)
        for (const s of sides) {
          const center = s * (outer - n * pitch * 0.5)
          const stripe = z - 0.459 * t.pitch
          box(s * 10.253, y + 0.004, stripe, 1.051, 0.027, 0.043, 0xb09769, 203)
          block(t.field, center, z, n * pitch, 0.659)
          box(center, y + 0.025, z, n * pitch, 0.047, 0.595, 0x35262a, 209)
          box(center, y + 0.218, z + 0.043, n * pitch, 0.166, 0.198, steel)
          for (let k = 0; k < n; k++) {
            const x = s * (outer - (k + 0.5) * pitch),
              red = (j + k) % 3 ? 0xad2839 : 0xb42a3b
            H.seats.push([x, z, 0, y])
            box(x, y + 0.396, z - 0.088, 0.461, 0.158, 0.454, 0x9c2332, 210)
            box(x, y + 0.738, z + 0.197, 0.459, 0.618, 0.137, red, 210)
            box(x, y + 1.049, z + 0.196, 0.398, 0.049, 0.127, red, 210)
            box(x, y + 0.698, z + 0.286, 0.391, 0.512, 0.052, 0x76202b, 210)
            box(x + s * 0.242, y + 0.465, z - 0.012, 0.054, 0.426, 0.413, 0x4b2720, 203)
            box(x + s * 0.242, y + 0.671, z - 0.033, 0.054, 0.051, 0.445, 0x96542e, 203)
          }
          const x = s * (outer - n * pitch)
          box(x, y + 0.491, z, 0.069, 0.396, 0.46, 0x6b3424, 203)
          box(x - s * 0.045, y + 0.336, z - 0.15, 0.022, 0.071, 0.105, 0xffd8a0, 214)
        }
      }
      box(0, back + 1.477, 11.581, 3.07, 3.023, 0.129, 0x58301e, 203)
      for (const s of sides) {
        box(s * 0.672, back + 1.411, 11.479, 1.289, 2.783, 0.112, 0x835535, 203)
        box(s * 0.134, back + 1.297, 11.378, 0.066, 0.65, 0.096, brass)
      }
      B.sign('出 口', 0, back + 3.26, 11.43, 1.087, 0.361, PI, '#eaffec', '#1d624a')
    }
    for (const s of sides) {
      const x = 11.702 * s
      upper.rect(x, (start + end) * 0.5, 1.773, end - start + 0.128, 'paved')
      block(lower, x, end + 0.751, 1.861, 1.603)
      block(upper, x, start - 0.184, 1.864, 0.382)
      for (const f of [lower, upper]) block(f, edge * s, (start + end) * 0.5, 0.134, end - start)
      // The stringer screens the under-stair space. Amber nosings also
      // indicate the change in elevation when the house lights are off.
      const steps = 52,
        pitch = (end - start) / steps
      for (let i = 0; i < steps; i++) {
        const z = start + (i + 0.5) * pitch,
          h = bottom + ((i + 1) * (high - bottom)) / steps
        box(x, h * 0.5, z, 1.734, h, pitch + 0.002, 0x9e5d39, 203)
        box(x, h - 0.019, z - pitch * 0.455, 1.71, 0.047, 0.047, 0xd3a462)
        if (i % 3 === 0) {
          box(s * edge, h + 0.509, z, 0.062, 1.043, 0.057, 0x553423, 203)
          box(s * 12.452, h + 0.303, z, 0.085, 0.093, 0.17, 0xffc471, 214)
        }
      }
      const bay = Campus.bay({ B }, 0, 0)
      for (const u of [edge, 12.424])
        bay.rod([u * s, bottom + 1.112, start], [u * s, high + 1.112, end], 0.065, 0x74402b, 203, 8)
      // Separate the raked balcony from the stair opening.
      for (let i = 0; i < 18; i++) {
        const z = lip + 0.364 + i * 0.796,
          y = elevation(tiers[1], z)
        box(s * edge, y + 0.46, z, 0.153, 0.921, 0.801, 0xb2794c, 203)
        box(s * edge, y + 0.93, z, 0.17, 0.08, 0.813, 0x5f3827, 203)
      }
      B.sign('楼 座  ↑', x, bottom + 2.464, start + 0.29, 1.343, 0.416, PI, '#ffdf9e', '#31201e')
      box(x, bottom + 2.489, start + 0.306, 1.679, 0.488, 0.041, 0x30241e)
      box(s * 10.927, 1.418, -11.652, 2.39, 0.508, 0.141, 0x593623, 203)
      B.sign(
        s > 0 ? '楼座  →' : '←  楼座',
        s * 10.927,
        1.418,
        -11.567,
        2.163,
        0.423,
        0,
        '#ffd48b',
        '#452923',
      )
      block(lower, s * 10.927, -11.621, 2.362, 0.19)
      for (const u of [10.038, 11.844]) box(s * u, 0.908, -11.615, 0.052, 0.671, 0.065, steel)
    }
    // The stage and apron can be crossed on foot. The screen is a live
    // guide. The curtain wings, side screens and speakers flank the opening.
    for (let i = 0; i < 5; i++) {
      const h = (0.692 * (i + 1)) / 5
      box(0, h * 0.5, stageFront - 0.127 - i * 0.25, 25.19, h, 0.252, 0x9a5332, 203)
    }
    box(0, 0.346, -16.461, 25.19, 0.692, 7.614, 0x995538, 203)
    box(0, 11.86, -17.213, 25.064, 5.701, 0.372, wall, 203)
    box(0, 8.971, -17.294, 25.014, 0.197, 0.582, 0x673527, 203)
    box(0, 4.844, -19.99, 18.073, 8.338, 0.219, 0x18171f)
    for (const s of sides) {
      box(s * 10.861, 4.771, -17.212, 3.477, 8.282, 0.516, wall, 203)
      block(lower, s * 10.861, -17.212, 3.477, 0.611)
      for (let j = 0; j < 8; j++) {
        const color = j % 2 ? 0x68202d : rust
        B.col(s * (7.916 + j * 0.184), -17.611, 0.688, 9.083, 0.151, color, 210, 7)
      }
      block(lower, s * 8.531, -17.597, 1.676, 0.344)
      for (let j = 0; j < 6; j++) {
        box(s * 9.286, 7.277 - j * 0.373, -16.607, 0.517, 0.361, 0.828, 0x1a1c1f)
        box(s * 9.286, 7.277 - j * 0.373, -16.171, 0.477, 0.328, 0.046, 0x343333)
      }
      for (const x of [9.753, 12.051])
        for (let j = 0; j < 4; j++)
          box(x * s, 1.678 + j * 2.032, -16.877, 0.152, 1.387, 0.119, 0xfbe6b2, 214)
    }
    for (let j = -6; j <= 6; j++) {
      box(j * 1.217, 8.723, -17.22, 0.453, 0.38, 0.633, ink)
      box(j * 1.217, 8.62, -16.869, 0.279, 0.173, 0.117, 0xffc686, 214)
    }
    projector(H, 0, 5.039, -19.733, 11.377)
    for (const s of sides) projector(H, s * 10.867, 4.716, -16.889, 2.039)
    upper.read()
    upper.free()
  }
  // 求是大讲堂。主讲席、校史陈列与侧廊是可游览的教学示意空间。
  function qiushi(H, B, F) {
    const umber = 0x5a3024,
      red = 0x873f27,
      wood = 0x975b33,
      green = 0x25433a
    const b = Campus.bay({ B }, 0, 0)
    const box = (...v) => B.box(...v)
    const block = (x, z, w, d) => F.rect(x, z, w, d, 'building')
    const sides = [-1, 1]
    const back = 11.602,
      front = -15.481
    F.rect(0, (front + back) * 0.5, 21.133, back - front, 'paved')
    H.rise = (_, z) => 0.541 * clamp((-z - 10.369) / 1.327, 0, 1)
    box(0, -0.113, -1.957, 21.637, 0.226, 27.745, 0xac9c81, 202)
    box(0, 0.007, -0.26, 2.044, 0.014, 20.215, 0x7c3529, 209)
    for (const s of sides) box(s * 0.913, 0.018, -0.263, 0.047, 0.009, 20.206, brass)
    box(0, 5.362, back + 0.143, 21.772, 10.787, 0.28, 0xeee0c6)
    box(0, 5.361, front - 0.141, 21.718, 10.82, 0.292, red, 203)
    for (let i = -18; i <= 18; i++)
      box(i * 0.573, 4.748, front + 0.056, 0.094, 9.48, 0.157, 0x743421, 203)
    for (const s of sides) {
      box(10.739 * s, 4.832, -1.971, 0.267, 9.68, 27.711, 0xeeeadc)
      box(s * 10.567, 0.393, -1.971, 0.155, 0.786, 27.36, 0x79614b, 203)
      B.quad(
        [0, 10.711, front - 0.038],
        [0, 10.711, back + 0.041],
        [s * 10.788, 6.674, back + 0.041],
        [s * 10.788, 6.674, front - 0.038],
        0x63331f,
        203,
      )
      for (let j = 0; j < 19; j++) {
        const x = (j + 0.5) * 0.553
        box(s * x, 10.716 - 0.376 * x, -1.966, 0.13, 0.186, 27.537, red, 203)
      }
      for (let j = 0; j <= 5; j++) {
        const z = -13.911 + j * 4.621
        B.col(s * 7.187, z, 0, 0.341, 0.522, 0x74675b, 202, 16)
        B.col(s * 7.187, z, 0.341, 7.762, 0.348, red, 203, 16, 0.318)
        block(7.187 * s, z, 0.835, 0.831)
        for (let k = 0; k < 4; k++) {
          box(
            s * 7.187,
            6.604 + k * 0.276,
            z,
            0.719 + 0.317 * k,
            0.218,
            0.704 + 0.221 * k,
            umber,
            203,
          )
          box(s * 7.187, 6.722 + k * 0.276, z, 0.77 + 0.317 * k, 0.071, 0.741 + 0.221 * k, 0xc78647)
        }
        b.rod([s * 7.187, 6.221, z], [s * 5.743, 7.512, z], 0.121, wood, 203, 8)
        b.rod([s * 10.507, 6.473, z], [0, 10.472, z], 0.195, umber, 203, 8)
        if (s === 1) box(0, 7.644, z, 15.51, 0.394, 0.548, red, 203)
        if (j === 0) box(7.187 * s, 7.416, -1.98, 0.334, 0.375, 27.36, umber, 203)
        if (j === 0) continue
        const cx = s * 4.328,
          cz = z - 2.316
        B.col(cx, cz, 6.442, 8.977, 0.022, brass, 207, 6)
        B.col(cx, cz, 5.577, 6.441, 0.282, 0xffda93, 214, 8, 0.348)
        for (const y of [5.547, 6.461]) B.col(cx, cz, y - 0.046, y + 0.058, 0.392, umber, 203, 8)
        for (let k = 0; k < 8; k++) {
          const a = (k * PI) / 4
          b.rod(
            [cx + 0.284 * Math.cos(a), 5.594, cz + 0.284 * Math.sin(a)],
            [cx + 0.351 * Math.cos(a), 6.398, cz + 0.351 * Math.sin(a)],
            0.015,
            umber,
            203,
            5,
          )
        }
      }
    }
    // Stationary display models at visitor height. The dates describe
    // real campus milestones. The display cases are illustrative.
    const panels = [
      ['1897', '求是书院', '近代新式学堂', '浙江大学的前身'],
      ['2017', '铜门楼', '面北「求是书院」', '面南「求是创新」'],
      ['2023', '主图书馆', '六楼观通堂', '双层回廊与书墙'],
    ]
    for (const s of sides) {
      for (let j = 0; j < 5; j++) {
        const z = 6.882 - j * 4.621,
          side = Campus.bay({ B }, s * 10.49, z, s * PI * 0.5)
        side.box(0, 3.423, 0, 4.59, 5.587, 0.12, umber, 203)
        if (j % 2) {
          side.box(0, 3.26, 0.098, 4.221, 4.907, 0.114, 0xe0c499, 213)
          for (let k = -7; k <= 7; k++)
            side.box(k * 0.276, 3.248, 0.181, 0.051, 4.964, 0.05, red, 203)
          for (let k = -2; k <= 2; k++)
            side.box(0, 3.236 + k * 0.91, 0.211, 4.391, 0.065, 0.072, red, 203)
          continue
        }
        const i = (s > 0 ? j : 4 - j) / 2
        const [year, title, line, sub] = panels[i]
        side.box(0, 2.66, 0.144, 3.441, 4.298, 0.138, 0xdac895, 203)
        side.box(0, 2.735, 0.247, 3.322, 4.029, 0.089, green)
        side.sign(year, 0, 3.826, 0.301, 1.936, 0.668, '#f4c36c')
        side.sign(title, 0, 3.097, 0.301, 2.361, 0.49, '#fff1d5')
        side.sign(line, 0, 2.522, 0.301, 2.311, 0.281, '#f2e5bd')
        side.sign(sub, 0, 2.124, 0.301, 2.298, 0.278, '#f2e5bd')
        side.box(0, 0.493, 0.897, 3.139, 0.963, 1.031, 0x70442e, 203)
        side.box(0, 1.012, 0.897, 3.263, 0.126, 1.126, 0xb78751, 203)
        side.box(0, 1.081, 0.89, 2.897, 0.058, 0.872, 0xdbcba7)
        block(s * 9.617, z, 1.227, 3.211)
        for (let k = -2; k <= 2; k++) {
          const u = k * 0.416
          const h = i === 1 ? 0.219 + (0.439 - 0.142 * Math.abs(k)) : i === 2 ? 0.465 : 0.279
          if (i !== 1 || k !== 0)
            side.box(
              u,
              1.113 + h * 0.5,
              0.885,
              i === 1 ? 0.078 : 0.391,
              h,
              i === 1 ? 0.09 : 0.538,
              i === 2 ? ivory : wood,
              203,
            )
          side.box(u, 1.146 + h, 0.889, 0.523, 0.078, 0.683, 0x4a4037, 203)
          if (i !== 1)
            for (let l = -1; l <= 1; l++)
              side.box(u + l * 0.105, 1.223, 0.616, 0.035, 0.203, 0.033, umber)
        }
      }
      // Five-seat desks on each side of a wide central aisle.
      for (let j = 0; j < 9; j++) {
        const z = 7.371 - j * 1.879
        block(s * 3.627, z - 0.125, 4.769, 1.418)
        box(s * 3.627, 0.783, z - 0.518, 4.807, 0.087, 0.537, 0x9d663b, 203)
        box(s * 3.627, 0.528, z - 0.66, 4.685, 0.437, 0.057, 0x623820, 203)
        box(s * 3.627, 0.017, z - 0.043, 4.713, 0.023, 1.273, 0x796658, 209)
        for (let k = 0; k < 5; k++) {
          const x = s * (1.739 + 0.944 * k)
          H.seats.push([x, z + 0.147, 0, 0])
          box(x, 0.435, z + 0.125, 0.569, 0.092, 0.552, 0x924125, 203)
          box(x, 0.501, z + 0.112, 0.536, 0.064, 0.462, 0x713934, 210)
          for (const u of [-0.242, 0.242]) {
            box(x + u, 0.215, z - 0.111, 0.055, 0.436, 0.062, umber, 203)
            box(x + u, 0.525, z + 0.371, 0.055, 1.04, 0.06, umber, 203)
          }
          box(x, 0.921, z + 0.384, 0.574, 0.159, 0.08, wood, 203)
          box(x, 0.68, z + 0.384, 0.142, 0.379, 0.053, wood, 203)
          box(x - 0.277, 0.391, z - 0.534, 0.063, 0.763, 0.373, umber, 203)
          if ((j + k) % 3 === 0) {
            box(x, 0.854, z - 0.519, 0.379, 0.058, 0.287, 0xd5c79f)
            box(x, 0.891, z - 0.517, 0.388, 0.019, 0.299, j % 2 ? green : 0x852920, 203)
            box(x - 0.133, 0.907, z - 0.514, 0.044, 0.006, 0.29, brass)
          }
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const h = (0.541 * (i + 1)) / 4
      box(0, h / 2, -10.536 - i * 0.331, 21.276, h, 0.332, wood, 203)
      box(0, h - 0.021, -10.377 - i * 0.331, 21.309, 0.046, 0.041, brass)
    }
    box(0, 0.269, -13.621, 21.25, 0.536, 3.869, 0x9f5a31, 203)
    box(0, 3.447, front + 0.28, 10.27, 4.975, 0.216, umber, 203)
    box(0, 6.491, front + 0.331, 6.082, 0.974, 0.133, green)
    B.sign('求 是 大 讲 堂', 0, 6.487, front + 0.424, 5.547, 0.836, 0, '#ffd084')
    projector(H, 0, 3.447, front + 0.423, 9.861)
    block(-6.247, -12.735, 1.262, 0.864)
    box(-6.247, 1.142, -12.735, 1.171, 1.262, 0.753, umber, 203)
    box(-6.247, 1.748, -12.735, 1.331, 0.113, 0.874, wood, 203)
    b.rod([-6.556, 1.773, -12.465], [-6.516, 2.291, -12.722], 0.023, ink)
    for (let i = -8; i <= 8; i++) {
      if (Math.abs(i) < 2) continue
      box(i * 1.094, 3.137, 11.519, 1.058, 6.37, 0.161, umber, 203)
      box(i * 1.094, 3.181, 11.389, 0.933, 3.778, 0.134, 0xceab76, 213)
      for (let k = -2; k <= 2; k++)
        box(i * 1.094 + k * 0.173, 3.18, 11.295, 0.04, 3.806, 0.07, red, 203)
    }
    box(0, 3.119, 11.553, 3.361, 6.471, 0.135, umber, 203)
    for (const s of sides) box(s * 0.646, 1.437, 11.449, 1.274, 2.887, 0.074, wood, 203)
    for (const s of sides) box(s * 0.241, 1.352, 11.391, 0.073, 0.653, 0.117, brass)
    B.sign('出 口', 0, 3.273, 11.113, 1.039, 0.397, PI, '#fff2cf', '#285343')
  }

  function academySlide(c, n, ink, yellow, paper) {
    const line = (x, y, w, h, t = ink) => {
      c.fillStyle = t
      c.fillRect(x, y, w, h)
    }
    const roof = (x, y, w, h) => {
      c.beginPath()
      c.moveTo(x - w, y - 12)
      c.quadraticCurveTo(x - w * 0.65, y, x - w * 0.48, y - h)
      c.lineTo(x + w * 0.48, y - h)
      c.quadraticCurveTo(x + w * 0.65, y, x + w, y - 12)
      c.lineTo(x + w * 0.91, y + 11)
      c.lineTo(x - w * 0.91, y + 11)
      c.fillStyle = ink
      c.fill()
      line(x - w * 0.64, y - h - 4, w * 1.28, 9)
    }
    const x = 1165
    line(909, 498, 488, 94)
    if (n === 1) {
      for (const s of [-1, 1]) {
        line(x + 153 * s - 13, 367, 26, 132)
        line(x + 66 * s - 16, 246, 32, 262)
      }
      line(987, 366, 345, 37)
      line(1092, 254, 144, 112)
      roof(x - 124, 365, 91, 36)
      roof(x + 124, 365, 91, 36)
      roof(x, 302, 151, 53)
      roof(x, 226, 109, 62)
      line(1107, 245, 116, 26, yellow)
      for (let i = 0; i < 4; i++) line(1118 + i * 26, 250, 14, 15, ink)
    } else {
      for (const s of [-1, 1]) {
        line(x + s * 153 - 54, 368, 108, 126)
        roof(x + s * 148, 360, 95, 53)
      }
      line(1033, 298, 264, 196)
      roof(x, 288, 194, 72)
      roof(x, 344, 174, 58)
      line(1110, 339, 110, 24, yellow)
      for (let j = -5; j <= 5; j++) line(x + j * 22 - 6, 382, 12, 89, n ? yellow : paper)
      for (let j = 0; j < 4; j++) line(1026 - j * 16, 481 + j * 11, 278 + j * 32, 6, paper)
    }
  }
  const historySlides = [
    ['求是书院', '1897　·　杭州', '在大讲堂两边的廊下看校史与展台。', 8, '#50272b', '#8c382a'],
    [
      '铜门楼',
      '北面求是书院　·　南面求是创新',
      '穿过四柱三间的铜门楼，沿中轴走向讲堂。',
      103,
      '#16403e',
      '#206851',
    ],
    [
      '主图书馆',
      '六楼　·　观通堂',
      '走上二层回廊，在书页形的天花下选一本书。',
      9,
      '#163447',
      '#236375',
    ],
  ]
  Campus.venues = {
    529029530: {
      key: 'qiushi',
      build: qiushi,
      title: '讲堂与校史廊',
      hint: '两侧看校史展台，入座后按 L 换页、M 选地点',
      slides: historySlides,
      illustrate: academySlide,
    },
    232499325: {
      key: 'waterTheatre',
      bounds: [-13, -21, 13, 13],
      build: waterTheatre,
      title: '紫金港剧场',
      hint: '前排两侧可上楼。入座看导览，按 M 选地点',
      slides: [
        [
          '启真湖畔',
          '紫金港剧场　·　湖上小岛',
          '池座和楼座共 1036 席，剧场靠近月牙楼。',
          24,
          '#6c213c',
          '#8a442d',
        ],
        [
          '东教长廊',
          '东一教学楼　·　东四教学楼',
          '跟着波浪形屋面，在玻璃房小坐。',
          101,
          '#17455a',
          '#216764',
        ],
        [
          '西区学园',
          '银泉学园　·　段永平教学楼',
          '从银泉向东，去看灰瓦红砖的北教学区。',
          11,
          '#312b54',
          '#81363a',
        ],
      ],
    },
    161325273: {
      key: 'auditorium',
      build: auditorium,
      title: '报告厅',
      hint: '选座后看大屏导览，按 M 可查看对应地点',
    },
  }
})()
