/* 中心湖西岸 · 2026 年交付的两个科研组团
   The footprints, ridge elevations and new footpaths live in tools/map.json.
   The main passages below stay clear at walking height. See SOURCES.md. */
;(() => {
  const { bay, PI, edges, ring, vec } = Campus
  const sides = [-1, 1]
  const stone = 0xe2dfd5,
    cool = 0xc6c5c2,
    slate = 0x424956,
    reveal = 0x4e514f,
    bronze = 0x8f5536,
    mullion = 0x655141,
    glass = 0x375660,
    ash = 0x96908b

  // A broad metal-clad eave, dark standing seams and, on the high wings,
  // a recessed roof lantern. Use one plane per pitch, with filtered ribs.
  function roof(ctx, b, w, d, y, rise, lantern) {
    const W = w / 2 + 1.32,
      D = d / 2 + 1.52
    const top = lantern ? d * 0.152 : 0.081
    b.box(0, y - 0.22, 0, 2 * W, 0.413, 2 * D, slate, 25)
    b.box(0, y - 0.1, 0, 2 * W + 0.17, 0.167, 2 * D + 0.17, cool, 26)
    for (const s of sides) {
      ctx.B.quad(
        b.xyz(-W, y, s * D),
        b.xyz(W, y, s * D),
        b.xyz(W, y + rise, s * top),
        b.xyz(-W, y + rise, s * top),
        slate,
        127,
        w * 2.65,
        d * 1.51,
      )
      const x = s * (W - 0.42)
      const a = b.xyz(x, y, -D + 0.31),
        e = b.xyz(x, y, D - 0.31)
      ctx.B.quad(a, e, b.xyz(x, y + rise, top), b.xyz(x, y + rise, -top), reveal, 25)
      for (const v of sides) b.rod([s * W, y, v * D], [s * W, y + rise, v * top], 0.119, ash, 26, 5)
    }
    b.box(
      0,
      y + rise,
      0,
      W * 2 + 0.233,
      0.265,
      2 * top + 0.122,
      lantern ? glass : slate,
      lantern ? 132 : 25,
    )
    if (!lantern) return
    const n = Math.ceil(w / 2.4)
    for (let i = 0; i <= n; i++)
      b.box((i / n - 0.5) * 2 * W, y + rise + 0.146, 0, 0.116, 0.128, 2 * top + 0.234, cool, 26)
    for (const s of sides) b.box(0, y + rise + 0.14, s * top, W * 2 + 0.354, 0.172, 0.29, cool, 26)
  }

  function octagon(ctx, a, h) {
    const { B } = ctx
    const x = -361,
      z = 15.5,
      eave = h - 4.94
    const slab = (k) => a[0].map((v, i) => (i % 2 ? z : x) + (v - (i % 2 ? z : x)) * k)
    B.band(a, -0.1, eave, stone, 100, 3.65, 4)
    B.line(a[0], 0.49, 0.67, ash, 14, true, 0.89)
    for (const y of [6.06, 10.98, 15.9, eave - 0.93]) B.line(a[0], y, 0.692, cool, 14, true, 0.53)
    B.block([slab(1.116)], eave - 0.578, eave, slate, 25)
    B.line(slab(1.122), eave - 0.19, 0.21, stone, 26, true, 0.18)
    const top = slab(0.444)
    B.block([top], h - 0.234, h, glass, 132)
    B.line(top, h + 0.012, 0.346, ash, 26, true, 0.274)
    edges(a[0], (u, v, c, s, len) => {
      const corners = (k, j) => [x + (u - x + c * len * j) * k, z + (v - z + s * len * j) * k]
      const at = (k, yt, j) => {
        const [xx, zz] = corners(k, j)
        return [xx, yt, zz]
      }
      const start = at(1.116, eave, 0),
        end = at(0.444, h, 0)
      B.quad(start, at(1.116, eave, 1), at(0.444, h, 1), end, slate, 127, 32, 16)
      B.tube(vec(...start), vec(...end), 0.148, cool, 26, 6)
      B.tube(vec(...end), vec(x, h + 0.044, z), 0.095, ash, 26, 5)
      B.box(u, eave / 2, v, 1.18, eave, 0.934, stone, 14, Math.atan2(s, c))
      for (let i = 1; i < 3; i++) {
        const [xx, zz] = corners(1.012, i / 3)
        B.box(xx, eave / 2, zz, 0.353, eave - 0.3, 0.537, bronze, 26, Math.atan2(s, c))
      }
    })
  }

  function wing(ctx, id, a, model) {
    if (id < 1930000011 || id > 1930000036) return false
    const h = model.height,
      n = model.count,
      { B } = ctx
    if (id === 1930000014) {
      octagon(ctx, a, h)
      return true
    }
    const [x1, z1, , , x2, z2] = a[0],
      dx = x2 - x1,
      dz = z2 - z1,
      w = Math.max(dx, dz),
      d = Math.min(dx, dz)
    const b = bay(ctx, (x1 + x2) / 2, (z1 + z2) / 2, dx > dz ? 0 : PI / 2)
    const tall = id < 1930000031,
      rise = tall ? Math.min(4.97, d * 0.222) : d * 0.186,
      eave = h - rise,
      north = id < 1930000020
    const base = n === 4 ? 5.96 : 4.04,
      body = eave - 0.61
    B.band(a, -0.08, base, 0x897e73, 104, 2.21, 1)
    B.band(a, base, body, tall ? 0xdad9d2 : 0xddd8cc, 100, 3.36, n - 1)
    B.band(a, body, eave, slate, 25)
    B.line(a[0], 0.31, 0.44, ash, 14, true, 0.54)
    for (let i = 0; i < n; i++) {
      const y = base + (i / (n - 1)) * (body - base)
      B.line(
        a[0],
        y - 0.134,
        i === 0 ? 1.14 : 0.58,
        i === 0 ? cool : stone,
        14,
        true,
        i === 0 ? 0.71 : 0.371,
      )
    }
    roof(ctx, b, w, d, eave, rise, tall)
    B.layer('solid', 342)
    for (const s of sides) {
      const bays = Math.round(w / 3.36),
        z = s * (d / 2 + 0.17)
      for (let j = 0; j <= bays; j++) {
        const u = w * (j / bays - 0.5),
          edge = j === 0 || j === bays
        if (j % 2 === 0 || edge) {
          b.box(u, body / 2, z, edge ? 0.92 : 0.54, body, 0.72, stone, 14)
          b.box(u, base / 2, z + s * 0.04, edge ? 0.96 : 0.62, base - 0.19, 0.84, cool, 14)
        } else {
          b.box(u, (body + base) / 2, z, 0.264, body - base, 0.36, north ? bronze : reveal, 26)
        }
      }
      const gable = dx < dz && id === 1930000034
      b.box(s * (w / 2 + 0.052), (base + body) / 2, 0, 0.284, body - base, d * 0.607, glass, 130)
      for (let j = -4; j <= 4; j++) {
        b.box(
          s * (w / 2 + 0.299),
          (base + body) / 2,
          j * d * 0.076,
          0.461,
          body - base + 0.424,
          0.17,
          north || gable ? bronze : mullion,
          26,
        )
      }
      for (let side of sides)
        b.box(s * (w / 2 + 0.151), body / 2, side * d * 0.357, 0.47, body, d * 0.102, stone, 14)
    }
    B.layer()
    return true
  }

  // A triangular glazed end at each opening. The ridge runs along
  // the walk, perpendicular to the joint between the upper galleries.
  function bridgeRoof(B, b, w, d, top) {
    const r = w / 2,
      base = top + 0.107,
      tip = base + Math.min(3.21, w * 0.276)
    for (const s of sides) {
      const v = s * (d / 2 + 0.086),
        apex = b.xyz(0, tip, v)
      B.tri(b.xyz(-r, base, v), b.xyz(r, base, v), apex, glass, 130)
      for (let i = -3; i <= 3; i++) {
        const u = r * i * 0.25,
          h = (tip - base) * (1 - Math.abs(i) * 0.25)
        b.box(u, base + h / 2, v + 0.117 * s, 0.176, h, 0.18, bronze, 26)
      }
      for (let k of sides)
        b.rod([0, tip, v + 0.25 * s], [k * r, base, v + 0.25 * s], 0.177, mullion, 26, 5)
      const outer = r + 0.396,
        low = base - ((tip - base) * 0.396) / r,
        span = d / 2 + 1.19
      B.quad(
        b.xyz(outer * s, low, -span),
        b.xyz(outer * s, low, span),
        b.xyz(0, tip, span),
        b.xyz(0, tip, -span),
        slate,
        127,
        span * 5,
        outer * 3,
      )
      b.rod([0, tip, s * span], [-outer, low, s * span], 0.123, cool, 26, 6)
      b.rod([0, tip, s * span], [outer, low, s * span], 0.123, cool, 26, 6)
      b.box(outer * s, low, 0, 0.234, 0.239, span * 2, slate, 25)
    }
    b.box(0, tip, 0, 0.29, 0.276, d + 2.58, slate, 25)
  }
  // Only the upper floors meet. The arcade underneath is a live path.
  function bridge(ctx, x, z, angle, w, depth, y, top, gable) {
    const b = bay(ctx, x, z, angle)
    b.box(0, (top + y) / 2, 0, w, top - y, depth, glass, 130)
    for (let t of [y, top]) b.box(0, t, 0, w + 0.27, 0.51, depth + 0.83, slate, 25)
    const floors = Math.max(1, Math.round((top - y) / 4.6)),
      cols = Math.ceil(w / 1.34)
    for (const s of sides) {
      const v = s * (depth / 2 + 0.119)
      for (let j = 0; j <= cols; j++)
        b.box((j / cols - 0.5) * w, (y + top) / 2, v, 0.104, top - y, 0.233, mullion, 26)
      for (let i = 1; i <= floors; i++) {
        const h = y + (i / floors) * (top - y)
        if (i < floors) b.box(0, h, v, w, 0.375, 0.291, ash, 26)
        b.box(0, h - 0.76, v, w, 0.088, 0.24, stone, 26)
      }
      b.box(0, y - 0.204, s * (depth / 2 - 0.277), w, 0.13, 0.192, bronze, 26)
      for (let j = -1; j <= 1; j++) {
        b.box(j * w * 0.31, y - 0.274, s * depth * 0.273, 1.2, 0.071, 0.192, 0xffe4a0, 95)
      }
    }
    if (gable) bridgeRoof(ctx.B, b, w, depth, top)
    else {
      b.box(0, top + 0.36, 0, w + 0.29, 0.242, depth + 0.944, stone, 14)
      for (const s of sides) b.box(0, top + 0.55, (s * depth) / 2, w, 0.256, 0.269, reveal, 26)
    }
  }

  function entrance(ctx, x, z, a, name, w, depth = 3.63) {
    const b = bay(ctx, x, z, a)
    b.panes(0, 0.16, 0, w - 1, 4.5, Math.round(w / 1.59), 1, glass, mullion)
    b.box(0, 4.52, depth * 0.5, w + 0.494, 0.506, depth + 0.66, slate, 25)
    b.box(0, 4.829, depth * 0.5, w + 0.63, 0.254, depth + 0.771, cool, 14)
    b.box(0, 4.233, depth + 0.166, w, 0.739, 0.227, 0x504b44, 26)
    b.sign(name, 0, 4.26, depth + 0.316, Math.min(w - 0.96, 0.61 * name.length), 0.538, '#ffeece')
    for (const s of sides) {
      const u = s * (w / 2 - 0.542)
      b.box(u, 2.128, depth - 0.537, 0.638, 4.29, 0.647, stone, 14)
      b.box(u, 0.51, depth - 0.537, 0.766, 0.92, 0.779, ash, 14)
      b.fill(u, depth - 0.537, 0.74, 0.74)
      b.box(s * 0.34, 1.285, 0.527, 0.061, 0.651, 0.133, 0xe9cf88, 26)
      b.box(s * 1.93, 4.24, depth / 2, 2.17, 0.086, 0.261, 0xffdf9e, 95)
    }
  }

  function passage(ctx, points) {
    const b = bay(ctx, 0, 0)
    for (let i = 0; i < points.length; i++) {
      const [x, z] = points[i]
      if (i > 0) {
        const [u, v] = points[i - 1]
        const w = Math.hypot(u - x, v - z),
          a = Math.atan2(v - z, u - x)
        const p = bay(ctx, (x + u) * 0.5, (z + v) * 0.5, a)
        p.box(0, 3.741 + i * 0.006, 0, w + 3.47, 0.305, 3.654, cool, 14)
        p.box(0, 3.935 + i * 0.006, 0, w + 3.43, 0.128, 3.562, slate, 25)
        p.plane(0, 0.112 + i * 0.003, 0, w + 3.344, 3.458, 0xbab2a6, 16)
        p.fill(0, 0, w + 3.312, 3.405, 'paved', 0)
        for (const s of sides) {
          p.box(0, 3.52, s * 1.324, w + 0.149, 0.192, 0.192, mullion, 26)
          if (w < 9.25) continue
          p.box(0, 1.814, s * 1.334, 0.228, 3.56, 0.23, reveal, 26)
        }
      }
    }
    for (let i = 0; i < points.length; i++) {
      const [x, z] = points[i]
      for (const s of sides) {
        const u = x + 1.28 * s,
          v = z - 1.28 * s
        b.box(u, 1.803, v, 0.239, 3.606, 0.239, reveal, 26)
        b.fill(u, v, 0.33, 0.33)
      }
      if (i === 0) continue
      const [u, v] = points[i - 1],
        w = Math.hypot(u - x, v - z)
      if (w > 9.25)
        for (const s of sides)
          b.fill(
            (x + u) / 2 - (s * 1.334 * (v - z)) / w,
            (z + v) / 2 + (s * 1.334 * (u - x)) / w,
            0.32,
            0.32,
          )
    }
  }

  const treePits = [
    [-347, 85],
    [-346, 123],
    [-313, 83],
    [-312.8, 122],
    [-348.3, 94.7],
    [-348.3, 108.3],
    [-311.2, 94.7],
    [-311.2, 108.3],
  ]
  function lawns(ctx) {
    const { B, F } = ctx,
      b = bay(ctx, 0, 0)
    // The four lobes of the quadrangle leave a broad cross-shaped walk.
    const x = -329.7,
      z = 101.5
    for (const i of sides)
      for (const j of sides) {
        const arc = [x + i * 3.15, z + j * 3.18, x + i * 12.81, z + j * 3.18]
        for (let a = 0; a <= 8; a++) {
          const t = (a * PI) / 16
          arc.push(x + i * (6.69 + 6.12 * Math.cos(t)), z + j * (13.8 + 6.12 * Math.sin(t)))
        }
        arc.push(x + i * 3.15, z + j * 19.92)
        B.poly([arc], 0.153, 0x779548, 10)
        B.line(arc, 0.122, 0.188, cool, 14, true, 0.227)
        F.fill([arc], 'lawn', 0)
      }
    // The new compound sits on an older OSM construction polygon.
    // Cut tree pits into the plaza before the ground grid is finalised.
    for (const [x, z] of treePits) {
      const pit = ring(x, z, 1.97, 1.97, 24)
      B.poly([pit], 0.161, 0x6a533d, 12)
      B.line(pit, 0.202, 0.241, cool, 14, true, 0.263)
      F.fill([pit], 'lawn', 0)
      for (let j = 0; j < 10; j++) {
        const t = 0.62832 * j
        B.ball(
          x + Math.cos(t) * 1.21,
          0.37,
          z + Math.sin(t) * 1.21,
          0.607,
          0.283,
          0.627,
          j % 3 ? 0x506934 : 0x687f43,
          91,
          6,
          4,
        )
      }
    }
    for (const s of sides) {
      b.hedge(x + s * 14.49, 130.24, 10.91, 1.47, 0.451)
      b.hedge(x + s * 15.18, 78.26, 9.69, 1.74, 0.631)
      b.hedge(-382.2 + s * 6.357, 5.56, 1.186, 5.27, 0.383)
      b.lamp(x + s * 10.933, 162.707, 4.25)
    }
    const side = ring(x, z, 2.45, 2.45, 36)
    B.block([side], 0.092, 0.35, 0xb1ab9c, 14)
    B.block([ring(x, z, 2.07, 2.07, 36)], 0.34, 0.403, 0x577e7a, 132)
    B.line(side, 0.422, 0.322, stone, 14, true, 0.25)
    F.fill([side], 'building', 0.12)
    for (const [r, y, col] of [
      [0.85, 0.572, cool],
      [0.64, 0.71, stone],
      [0.424, 0.878, ash],
    ])
      b.col(x, z, 0.395, y, r, col, 14)
    B.ball(x, 0.971, z, 0.38, 0.38, 0.38, 0x9f7c4d, 26, 12, 8)
    for (const sign of sides) {
      b.seat(-346.9, z + sign * 9, -PI / 2)
      b.seat(-313.183, z + sign * 9, PI / 2)
    }
  }
  function court(ctx) {
    const { B } = ctx,
      b = bay(ctx, 0, 0)
    B.layer('solid', 596)
    b.plaza(-329.7, 104.1, 45.52, 55.27, 0xc8c3b9, 6.21)
    b.plaza(-329.7, 166.04, 16.8, 24.73, 0xbeb9a7, 5.23)
    b.plane(-329.7, 0.129, 142.37, 6.64, 24.2, 0xc0b9a7, 16)
    b.fill(-329.7, 142.37, 6.64, 24.2, 'paved', 0)
    b.plane(-271.64, 0.113, 106, 4.53, 12.2, 0xbfb6a9, 16)
    b.fill(-271.64, 106, 4.53, 12.2, 'paved', 0)
    b.plane(-361.6, 0.13, 101.5, 18.043, 10.9, 0xbfb6a9, 16)
    b.fill(-361.6, 101.5, 18.043, 10.9, 'paved', 0)
    b.plaza(-383, 99, 12.379, 119, 0xbebdb6, 5.86)
    b.plaza(-408.72, 101.5, 43.18, 17, 0xc2bfb6, 6.91)
    b.plane(-382.2, 0.137, 15.5, 10.7, 38.5, 0xb7b4ac, 16)
    b.fill(-382.2, 15.5, 10.7, 38.5, 'paved', 0)
    for (const s of sides) {
      b.plane(-383 + s * 4.293, 0.135, 99, 0.41, 119, ash, 14)
      for (let j = -2; j <= 2; j++) {
        const z = 101.5 + j * 21.33
        if (!j) continue
        b.lamp(-383 + s * 5.52, z, 4.46)
        b.seat(-383 + s * 5.21, z + 3.35, (s * PI) / 2)
      }
      b.hedge(-410, 101.5 + s * 11.3, 18, 1.7, 0.42, 0x567338)
      b.hedge(-382.2 + s * 5.54, 29.69, 2.66, 5.112, 0.53)
    }
    bridge(ctx, -382.2, 15.5, 0, 15.75, 8.69, 5.312, 19.99, false)
    bridge(ctx, -361.6, 101.5, PI / 2, 13.086, 13.38, 5.517, 10.911, true)
    bridge(ctx, -329.7, 144, 0, 8.337, 9.794, 4.921, 9.461, true)
    bridge(ctx, -444, 74.5, PI / 2, 7.2, 8.42, 4.881, 9.671, false)
    bridge(ctx, -444, 125, PI / 2, 10.2, 8.42, 4.881, 9.671, false)
    entrance(ctx, -419.7, 24, 0, '学科交叉创新大楼', 15.52)
    entrance(ctx, -361, 28.9, 0, '学科交叉创新大楼', 10.97, 2.414)
    entrance(ctx, -431, 101.5, -PI / 2, '未来技术交叉研究中心', 15.3, 5.354)
    entrance(ctx, -329, 76, 0, '重大前沿研究大楼', 14.97)
    entrance(ctx, -393.9, 139, -PI / 2, '电镜中心', 10.9, 2.6)
    b.box(-399.71, 3.051, 139, 11.57, 6.071, 19.142, 0xc3bfb5, 100)
    b.fill(-399.71, 139, 11.57, 19.142)
    b.box(-399.71, 6.28, 139, 12.06, 0.365, 19.89, stone, 14)
    lawns(ctx)
    passage(ctx, [
      [-295, 99.4],
      [-295, 110.3],
      [-302.5, 110.3],
      [-302.5, 119],
      [-309.7, 119],
      [-309.7, 127.73],
      [-317.39, 127.73],
      [-317.39, 136.84],
    ])
    const a = bay(ctx, -391.7, 47.74)
    a.way(0, 0, '学科交叉创新大楼', '北侧连桥  ↑', 5.01)
    bay(ctx, -379.727, 94.7, -PI / 2).way(0, 0, '重大前沿研究大楼', '东院  ·  中心湖', 5.236)
    bay(ctx, -324.84, 156.1).way(0, 0, '前沿研究大楼东院', '中心湖  →', 4.8)
    B.layer()
  }
  function garden(ctx) {
    const b = bay(ctx, 0, 0)
    b.trees(-466, -15, -466, 159, 8.83, 9.3, 0)
    b.trees(-391.99, 53, -391.99, 91, 9.34, 7.42, 3)
    b.trees(-392.29, 114, -392.29, 149, 8.83, 6.67, 3)
    b.trees(-431.36, 159, -402, 159, 9.33, 7.41, 0)
    b.trees(-373.39, 61.34, -373.39, 92, 9.88, 6.57, 3)
    b.trees(-373.39, 109.872, -373.39, 138, 9.3, 6.47, 3)
    b.trees(-401.93, -13, -401.93, -8, 5.3, 5.63, 4)
    b.trees(-407, 1.44, -424, 1.44, 8.89, 6.23, 0)
    b.trees(-338, 32, -305, 32, 7.51, 8.16, 0)
    b.trees(-290, 118.35, -290, 143, 7.63, 7.42, 3)
    b.trees(-299, 41, -298, 58, 8.16, 6.51, 0)
    for (const [x, z] of treePits) ctx.G.add(x, z, 6.777 + ctx.rnd() * 1.8, 0)
    for (const [x, z] of [
      [-398.6, 91],
      [-399.6, 112],
      [-306.8, 111.5],
      [-299, 125],
      [-305.5, 133],
      [-299.5, 5],
      [-307, 152],
    ]) {
      if (ctx.F.at(x, z) === 32 || ctx.F.at(x, z) === 54)
        ctx.G.add(x, z, 6.211 + ctx.rnd() * 1.427, 3)
    }
  }
  Campus.research = { wing, court, garden }
})()
