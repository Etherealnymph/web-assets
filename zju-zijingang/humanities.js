/* 成均苑中庭。Red-brick screens, a south-facing three-storey library and
   the open garden pavilion. Coordinates come from the campus OSM plan.
   The roof sections, trellis and planting are photographic approximations. */
;(() => {
  const { PI, bay, tint, rng } = Campus
  const rose = 0xb8593f,
    russet = 0x934a34,
    plum = 0x743824,
    bronze = 0x493a32,
    iron = 0x34373b,
    pewter = 0x595958,
    tile = 0x525560,
    slate = 0x3d4249,
    pale = 0xd7d3c7,
    wood = 0x673c2b,
    stone = 0x847c70,
    green = 0x4d7128,
    sides = [-1, 1],
    library = 703251441
  function front(ctx) {
    const r = ctx.site.rooms.find((v) => v[6] === library)
    return bay(ctx, r[2], r[3], r[4])
  }
  // Folded metal eaves. Use world-space seams on the rakes and a pitched
  // section over a high ribbon of clerestory glass.
  function roof(ctx, b) {
    const { B } = ctx
    const span = 25.093,
      depth = 28.408,
      mid = -25.964
    const eave = (u, v, y) => b.xyz(u, y, mid + v)
    for (const s of sides) {
      const row = (z, y, w, t = 1) => eave(t * w, y, z * s)
      for (const [z, y, u, d, h, r] of [
        [depth + 2.73, 12.218, span, depth - 4.932, 15.37, 20.084],
        [depth - 4.932, 17.097, 21.03, depth - 13.73, 21.31, 20.797],
      ]) {
        B.quad(
          row(z, y, u, -1),
          row(z, y, u),
          row(d, h, r),
          row(d, h, r, -1),
          tile,
          127,
          Math.round(u * 5.51),
          23,
        )
        B.quad(
          row(z, y - 0.376, u, -1),
          row(z, y - 0.376, u),
          row(d, h - 0.376, r),
          row(d, h - 0.376, r, -1),
          slate,
          26,
        )
        b.box(0, y - 0.187, mid + z * s, u * 2 + 0.33, 0.421, 0.257, slate, 26)
        for (const t of sides) {
          const a = [t * (u - 0.11), y + 0.071, mid + z * s],
            c = [t * (r - 0.11), h + 0.071, mid + d * s]
          b.rod(a, c, 0.127, pewter, 26, 6)
          B.quad(
            row(z, y, u, t),
            row(d, h, r, t),
            row(d, h - 0.379, r, t),
            row(z, y - 0.379, u, t),
            slate,
            26,
          )
        }
      }
      B.quad(
        eave(s * span, 12.218, -depth - 2.73),
        eave(s * span, 12.218, depth + 2.73),
        eave(s * 20.084, 15.37, depth - 4.932),
        eave(s * 20.084, 15.37, -depth + 4.932),
        tile,
        127,
        149,
        15,
      )
      b.box(s * span, 12.021, mid, 0.212, 0.437, depth * 2 + 5.51, slate, 26)
      B.quad(
        eave(s * 20.894, 16.956, -23.506),
        eave(s * 20.894, 16.956, 23.506),
        eave(s * 20.894, 21.32, 14.591),
        eave(s * 20.894, 21.32, -14.591),
        slate,
        26,
      )
      b.box(s * 20.885, 21.334, mid, 0.302, 0.471, 29.6, pewter, 26)
      for (const v of sides) {
        b.rod(
          [s * 20.868, 17.223, mid + 23.61 * v],
          [s * 20.886, 21.478, mid + 14.611 * v],
          0.176,
          pewter,
          26,
        )
      }
      // The deep soffit over the glazed front is visible from inside.
      b.box(0, 11.708, mid + 29.137 * s, 50.146, 0.372, 4.029, 0x464443, 26)
      b.box(0, 15.98, mid + 22.891 * s, 39.89, 2.19, 0.19, 0x48616f, 31)
      for (let i = -12; i <= 12; i++)
        b.box(i * 1.662, 15.994, mid + 23.046 * s, 0.085, 2.063, 0.174, iron, 26)
    }
    b.box(0, 13.045, mid, 45.56, 3.215, 54.391, slate, 25)
    b.box(0, 15.918, mid, 39.719, 2.965, 45.345, 0x586877, 31)
    b.box(0, 18.97, mid, 41.47, 4.621, 29.149, slate, 25)
    b.box(0, 21.356, mid, 41.91, 0.24, 29.453, tile, 25)
  }
  function hall(ctx, a) {
    const { B } = ctx,
      b = front(ctx)
    B.layer('solid', 1064)
    B.band(a, -0.087, 11.859, rose, 129)
    B.poly(a, 11.827, slate, 25)
    for (const s of sides) {
      b.box(s * 21.116, 5.919, 1.85, 3.311, 11.91, 3.713, rose, 129)
      b.box(s * 21.116, 0.48, 1.872, 3.396, 0.92, 3.831, stone, 14)
      b.fill(s * 21.116, 1.851, 3.32, 3.724)
      b.box(s * 22.771, 5.841, -25.72, 0.178, 11.56, 42.63, 0x425d6b, 130)
      for (let i = -11; i <= 11; i++)
        b.box(s * 22.89, 5.824, -25.72 + i * 1.924, 0.129, 11.43, 0.083, iron, 26)
      for (let j = 0; j <= 5; j++)
        b.box(s * 22.93, 0.481 + j * 2.179, -25.72, 0.147, 0.078, 42.67, iron, 26)
      b.box(s * 21.174, 6.052, -51.62, 3.32, 11.93, 1.26, rose, 129)
    }
    // South curtain wall. The panels at its western end correspond to the
    // bookshop's real-time window. Leave a central pair of operable doors.
    const { T, vec } = Campus
    const center = vec(...b.xyz(0, 5.841, 0.163)),
      normal = vec(-Math.sin(0.009), 0, Math.cos(0.009))
    ctx.world.glassFront = {
      center,
      plane: new T.Plane().setFromNormalAndCoplanarPoint(normal, center),
      bounds: new T.Box3().setFromCenterAndSize(center, vec(39.23, 11.7, 0.61)),
    }
    for (const v of [0.071, -52.179]) {
      const dir = v > 0 ? 1 : -1
      const n = 20,
        pitch = 39 / n
      b.box(0, 5.831, v, 39.027, 11.703, 0.135, 0x537181, v > 0 ? 132 : 131)
      for (let i = -n / 2; i <= n / 2; i++)
        b.box(i * pitch, 5.859, v + dir * 0.104, 0.059, 11.724, 0.133, iron, 26)
      for (let i = 0; i <= 5; i++)
        b.box(0, 0.24 + i * 2.245, v + dir * 0.123, 39.03, 0.061, 0.131, iron, 26)
      b.box(0, 0.143, v + dir * 0.14, 39.09, 0.274, 0.146, stone, 14)
    }
    roof(ctx, b)
    B.layer('solid', 334)
    const base = b.forecourt(0, 0.1, 10.2, { steps: 2, depth: 1.838, stone: 0x999693, edge: pale })
    for (const s of sides) {
      b.box(s * 4.593, 2.083, 0.492, 0.413, 3.549, 0.731, bronze, 26)
      b.box(s * 3.303, 1.867, 0.362, 2.162, 3.028, 0.079, 0x294248, 130)
      const u = s * 1.052
      b.box(u, 1.829, 0.744, 2.067, 2.97, 0.147, 0x25434b, 31)
      for (const t of sides) {
        b.box(u + t * 1.007, 1.791, 0.862, 0.089, 2.844, 0.127, bronze, 26)
        b.box(u, 1.819 + t * 1.391, 0.861, 2.088, 0.097, 0.113, bronze, 26)
        b.box(s * 0.231, 1.586 + t * 0.545, 0.942, 0.042, 0.04, 0.243, 0xc4a36a, 26)
      }
      b.col(s * 0.231, 1.073, 1.014, 2.157, 0.029, 0xbe9757, 26)
      b.box(u, base + 0.992, 0.869, 1.971, 0.069, 0.028, 0xccceba, 26)
      b.fill(3.397 * s, 0.302, 2.795, 0.71)
      b.box(s * 3.364, 3.128, 1.597, 0.906, 0.059, 0.167, 0xffe2a1, 55)
    }
    b.box(0, 3.578, 1.032, 9.722, 0.798, 1.683, 0x382f29, 26)
    b.sign('古 籍 馆', 0, 3.574, 1.892, 2.718, 0.545, '#fadc9a')
    b.box(0, 3.985, 1.06, 9.88, 0.079, 1.79, bronze, 26)
    b.box(-4.61, 1.915, 0.87, 0.714, 0.346, 0.064, 0xc69d5c, 26)
    b.sign('古籍馆', -4.61, 1.914, 0.917, 0.561, 0.19, '#301c14')
    return true
  }
  // A six-sided pavilion, open north-south, at the mapped gazebo. Timber
  // benches occupy just the four side bays. The raised floor is walkable.
  function pavilion(ctx) {
    const { F, B } = ctx
    const cx = -36.01,
      cz = 571.72,
      b = bay(ctx, cx, cz, 0.009),
      base = 0.539
    const spoke = (i, r, y) => [r * Math.cos((i * PI) / 3), y, r * Math.sin((i * PI) / 3)]
    B.layer('solid', 515)
    const rb = 3.487
    b.col(0, 0, 0.067, 0.212, 3.882, stone, 14, 3.882, 6)
    b.col(0, 0, 0.212, 0.366, 3.613, 0xb3aaa3, 14, 3.613, 6)
    b.col(0, 0, 0.366, base, rb, 0xc9c1af, 14, rb, 6)
    F.pathY.push((x, z) => {
      const r = Math.hypot(x - cx, z - cz)
      if (r > 3.841) return
      return Math.min(base, 0.103 + Math.max(0, 3.91 - r) * 0.49)
    })
    const radial = (i, t, u) => {
      const a = spoke(i, 4.414, 0),
        c = spoke(i + 1, 4.414, 0),
        r = 1 - u
      const up = Math.pow(2 * t - 1, 4) * 0.739 * Math.pow(r, 2.4)
      return [
        r * (a[0] + (c[0] - a[0]) * t),
        4.274 + 2.219 * u * u + up,
        r * (a[2] + (c[2] - a[2]) * t),
      ]
    }
    for (let i = 0; i < 6; i++) {
      const [u, , v] = spoke(i, 2.847, 0)
      b.col(u, v, base, 3.908, 0.188, wood, 26, 0.143)
      b.col(u, v, base, 0.782, 0.247, stone, 14, 0.222)
      b.col(u, v, 3.378, 3.487, 0.212, plum)
      b.fill(u, v, 0.386, 0.386)
      const bar = (y, r, col) => b.rod(spoke(i, 2.847, y), spoke(i + 1, 2.847, y), r, col, 26, 8)
      bar(3.62, 0.118, wood)
      bar(3.801, 0.152, wood)
      const angle = ((i + 2) * PI) / 3
      b.box(u, 3.844, v, 0.554, 0.178, 1.721, bronze, 26, angle - PI / 6)
      b.rod(spoke(i, 1.116, 5.641), [u, 3.7, v], 0.117, wood, 26)
      for (let t = 0; t < 7; t++) {
        const k = t / 7,
          pt = (s, q) => b.xyz(...radial(i, s, q))
        for (let j = 0; j < 6; j++) {
          const l = j / 6,
            h = (j + 1) / 6
          B.quad(pt(k, l), pt(k + 1 / 7, l), pt(k + 1 / 7, h), pt(k, h), tile, 127, 6, 3)
          if (!t) b.rod(radial(i, 0, l), radial(i, 0, h), 0.131, slate, 26)
        }
        b.rod(radial(i, k, 0), radial(i, k + 1 / 7, 0), 0.113, pewter, 26)
        b.rod(radial(i, k, 0.056), [0, 5.673, 0], 0.058, bronze, 26, 5)
      }
      b.rod(radial(i, 0, 0.085), spoke(i, 4.63, 5.41), 0.137, slate, 26, 8, 0.076)
      if (i % 3 === 1) continue
      const [a, , d] = spoke(i + 0.5, 2.347, 0)
      const side = bay(ctx, ...b.point(a, d), angle + 0.009)
      side.box(0, 0.94, 0, 2.55, 0.11, 0.51, wood, 26)
      side.fill(0, 0, 2.558, 0.517)
      for (const s of sides) side.box(0.97 * s, 0.717, 0, 0.163, 0.357, 0.41, bronze, 26)
      bar(1.431, 0.061, wood)
      bar(1.183, 0.036, wood)
      for (let j = -6; j <= 6; j++)
        side.box(0.192 * j, 1.202, -0.122, 0.043, 0.446, 0.051, wood, 26)
    }
    b.col(0, 0, 6.219, 6.947, 0.287, slate, 26, 0.119)
    B.ball(cx, 6.97, cz, 0.147, 0.164, 0.147, pewter, 26)
  }

  // The centre gap stays open at ground level, like the keyhole silhouette
  // of the photographed screen. Both the brickwork and the guide avoid it.
  function moon(ctx, b) {
    const { B } = ctx,
      v = 29.384,
      center = 2.652,
      r = 2.103
    B.layer('solid', 498)
    const radius = (y) => Math.sqrt(Math.max(0, r * r - (y - center) ** 2))
    for (const s of sides) {
      const x = s * 11.82
      const curve = (y) => (y < 0.922 ? 1.203 : y > 4.34 ? 1.265 : radius(y))
      b.fill(x, v, 19.264, 0.59)
      for (let i = 0; i < 32; i++) {
        const y = 0.124 + (5.334 * i) / 32,
          top = y + 0.168,
          x0 = curve(y),
          x1 = curve(top),
          a = 5.081
        for (const f of sides) {
          const z = v + f * 0.191
          B.quad(
            b.xyz(s * x0, y, z),
            b.xyz(s * a, y, z),
            b.xyz(s * a, top, z),
            b.xyz(s * x1, top, z),
            rose,
            129,
          )
          b.rod([s * x0, y, z], [s * x1, top, z], 0.09, stone, 14)
        }
        B.quad(
          b.xyz(s * x0, y, v - 0.19),
          b.xyz(s * x0, y, v + 0.19),
          b.xyz(s * x1, top, v + 0.19),
          b.xyz(s * x1, top, v - 0.19),
          stone,
          14,
        )
      }
      // Decorative ventilation bricks alternate by course. Model open
      // slots rather than drawing black rectangles into a wall.
      for (let j = 0; j < 4; j++) {
        const u = s * (6.581 + j * 3.736),
          high = j < 1 ? 5.46 : 4.574
        const w = j ? 2.953 : 2.49,
          rows = j === 0 ? 14 : 12
        b.box(u, 0.362, v, w, 0.54, 0.504, russet, 129)
        b.box(u, high, v, w + 0.079, 0.115, 0.67, stone, 14)
        for (let i = 0; i < rows; i++) {
          const h = (high - 0.596) / rows,
            y = 0.578 + (i + 0.5) * h
          b.box(u, y - 0.127, v, w, 0.129, 0.393, rose, 129)
          for (let q = -2; q <= 2; q++) {
            const dx = (q + (i % 2 ? 0.233 : -0.233)) * w * 0.189
            b.box(
              u + dx,
              y + 0.061,
              v,
              0.241,
              h - 0.119,
              0.377,
              i % 2 ? rose : russet,
              129,
              0.401 * s,
            )
          }
        }
        for (const t of sides) b.box(u + t * w * 0.5, high * 0.5, v, 0.162, high, 0.46, russet, 129)
        b.box(s * (8.211 + j * 3.727), high * 0.5, v, 0.13, high - 0.063, 0.26, iron, 26)
      }
      b.box(3.141 * s, 5.484, v, 4, 0.103, 0.598, stone, 14)
      b.box(11.871 * s, 0.245, v, 21.209, 0.316, 0.863, rose, 129)
      b.fill(1.844 * s, v, 0.981, 0.586)
      // Vertical reveals on the larger solid brick panels.
      for (let j = -3; j <= 3; j++)
        for (const t of sides)
          b.box(s * (3.618 + j * 0.377), 2.911, v + 0.21 * t, 0.103, 4.746, 0.052, russet, 129)
      for (const u of [5.152, 8.34, 12.13, 15.87, 19.31, 22.331])
        b.box(s * u, 2.311, v, 0.28, 4.42, 0.477, iron, 26)
      b.box(s * 20.908, 1.983, v, 3.148, 3.827, 0.431, rose, 129)
    }
  }
  function court(ctx) {
    const b = front(ctx),
      { B, F } = ctx,
      rand = rng(87184)
    const view = ctx.site.places.find((p) => p[0] === '古籍馆南院')
    F.markViewpoint(view[2], view[3])
    const lane = (u, v, w, d, c, y = 0.126) => {
      b.fill(u, v, w, d, 'paved', 0)
      b.plane(u, y, v, w, d, c, 16)
    }
    B.layer('solid', 703)
    lane(0, 47.47, 44.121, 35.793, 0xaea598)
    lane(0, 71.31, 50.48, 11.911, 0xb7afa5, 0.128)
    lane(0, 55.42, 5.437, 51.891, 0x965743, 0.142)
    for (const s of sides) {
      b.plane(2.847 * s, 0.148, 54.61, 0.175, 49.885, pale, 14)
      b.plane(8.73 * s, 0.136, 47.577, 0.152, 35.711, stone, 14)
      b.plane(19.39 * s, 0.138, 47.577, 0.152, 35.711, stone, 14)
      for (const u of [5.941, 12.133])
        for (const v of [39.4, 52.2]) {
          const x = u * s
          b.box(x, 0.369, v, 2.854, 0.574, 10.475, rose, 129)
          b.box(x, 0.682, v, 2.973, 0.132, 10.618, pale, 14)
          b.box(x, 0.777, v, 2.399, 0.077, 9.98, green, 117)
          b.fill(x, v, 2.912, 10.484)
        }
      for (let i = 0; i < 7; i++) {
        const x = 18.27 * s,
          z = 31.039 + i * 4.331
        b.box(x, 1.647, z, 1.719, 3.374, 0.377, russet, 129)
        b.fill(x, z, 1.719, 0.377)
        b.box(x, 3.581, z, 2.809, 0.361, 0.398, rose, 129)
        b.box(x, 3.869, z, 2.83, 0.203, 0.514, pewter, 26)
      }
      for (const t of sides)
        b.box(18.27 * s + t * 0.797, 3.698, 44.032, 0.155, 0.244, 26.483, iron, 26)
      for (const z of [32.9, 45.75, 59.528]) b.seat(14.511 * s, z, (-s * PI) / 2)
      b.lamp(3.816 * s, 62.114, 4.161)
    }
    // White gravel curves around the pavilion with two parallel paths to
    // the brick courts. Keep the visual and the walkable surfaces together.
    const garden = [
      [-5.5, 0.012],
      [-8.75, 4.78],
      [-10.65, 9.746],
      [-9.455, 13.41],
      [-6.305, 18.714],
      [-5.756, 23.88],
      [-7.922, 28.023],
      [-6.474, 30.447],
      [6.493, 30.287],
      [8.339, 28.462],
      [6.52, 22.13],
      [7.17, 18.33],
      [10.724, 13.581],
      [10.345, 9.716],
      [8.932, 4.901],
      [5.5, 0.012],
    ]
    const strip = [garden.flatMap(([u, v]) => b.point(u, v))]
    F.fill(strip, 'paved', 0)
    B.poly(strip, 0.134, 0xddd9c9, 12)
    for (const s of sides) {
      lane(14.834 * s, 13.06, 21.36, 1.968, 0xa49884, 0.15)
      lane(19.46 * s, 27.41, 12.53, 2.036, 0x8d8679, 0.154)
      for (let j = 0; j < 10; j++) {
        const u = (4.93 + j * 0.815) * s,
          v = 23.981 + Math.sin((j * PI) / 10) * 1.27
        b.box(
          u,
          0.144,
          v,
          0.63,
          0.134,
          0.604,
          tint(stone, rand() * 0.26 + 0.93),
          14,
          (rand() - 0.5) * 0.25,
        )
      }
      for (const [u, v] of [
        [16.271, 5.36],
        [13.698, 8.82],
        [15.53, 15.71],
        [13.991, 19.46],
        [18.572, 21.94],
        [10.56, 21.841],
        [15.124, 24.02],
        [8.677, 16.726],
      ]) {
        for (let j = 0; j < 5; j++) {
          const x = u * s + rand() * 2.11 - 1,
            z = v + rand() * 1.533 - 0.75
          const h = 0.226 + rand() * 0.341
          B.ball(
            ...b.xyz(x, 0.216, z),
            0.57 + h,
            h,
            0.481 + h,
            rand() < 0.33 ? 0x914029 : green,
            117,
            8,
            5,
          )
        }
      }
      for (const [u, v, w] of [
        [10.486, 9.839, 0.951],
        [11.25, 10.53, 0.518],
        [6.599, 21.742, 0.724],
        [8.133, 27.212, 0.464],
      ]) {
        B.ball(...b.xyz(u * s, 0.113, v), w, w * 0.728, w * 0.855, 0x887967, 14, 6, 4)
        b.fill(u * s, v, 1.372 * w, 1.172 * w)
      }
      b.seat(13.312 * s, 14.49)
      b.seat(13.312 * s, 6.71)
    }
    moon(ctx, b)
    pavilion(ctx)
  }
  function plant(ctx) {
    const b = front(ctx)
    const tree = (u, v, h, t, y = 0) => ctx.G.add(...b.point(u, v), h, t, y, true)
    for (const s of sides) {
      for (const u of [5.941, 12.133])
        for (const v of [39.4, 52.2])
          for (const f of [-2.934, 0, 2.934]) tree(u * s, v + f, 6.822 + (f + 3) * 0.122, 0, 0.77)
      for (const [u, v, h, t] of [
        [12.647, 5.121, 5.05, 6],
        [16.581, 10.54, 5.994, 0],
        [11.665, 15.651, 5.423, 6],
        [9.763, 20.17, 4.887, 8],
        [5.871, 25.741, 5.216, 0],
        [15.486, 22.333, 6.391, 0],
        [20.543, 16.43, 6.49, 5],
        [20.608, 27.13, 6.993, 6],
      ])
        tree(u * s, v, h, t)
      const x = s === 1 ? 6.34 : -82.68,
        z = s === 1 ? 547.96 : 549.097
      for (const t of sides)
        for (const d of [1.689, 6.523, 11.386]) {
          ctx.G.add(x + 5.981 * t, z + d, 4.801 + d * 0.109, 6, 0, true)
        }
    }
  }
  // Opposite end elevations of the academy courts. Archival photos show a
  // light curtain wall with chevrons against the brick returns on each side.
  function gable(ctx, s) {
    const { B } = ctx,
      east = s === 1,
      b = bay(ctx, east ? 6.329 : -82.681, east ? 547.961 : 549.102, east ? -0.012 : 0.013)
    const length = east ? 21.57 : 19.45,
      half = east ? 9.426 : 8.483,
      h = east ? 31.96 : 29.718
    B.layer('solid', 932)
    b.block(0, -length / 2, half * 2, length, 4.47, h, rose, 105, 6, 2.892, pewter)
    b.box(0, 4.296, -length / 2, half * 2 + 0.27, 0.366, length + 0.261, plum, 26)
    // Leave the mapped east-west and north-south footways open below.
    for (const t of sides) {
      for (const d of [-0.832, -length * 0.485, -length + 2.771]) {
        const u = t * (half - 0.916)
        b.box(u, 2.256, d, 0.989, 4.528, 1.021, russet, 129)
        b.fill(u, d, 1.01, 1.024)
      }
      const span = half + 0.883
      const v = (u, y, d) => b.xyz(t * u, y, d)
      B.quad(
        v(span, h + 0.21, 0.97),
        v(span, h + 0.21, -length - 0.5),
        v(0, h + 4.813, -length - 0.5),
        v(0, h + 4.813, 0.97),
        tile,
        127,
        92,
        25,
      )
      b.rod([t * span, h + 0.21, 0.968], [0, h + 4.873, 0.968], 0.205, slate, 26)
      b.rod([t * span, h + 0.21, -length - 0.5], [0, h + 4.873, -length - 0.5], 0.199, slate, 26)
      B.tri(v(0, h + 4.76, 0.039), v(half, h, 0.039), v(0, h, 0.039), 0x73838c, 131)
      B.tri(v(0, h + 4.76, -length), v(half, h, -length), v(0, h, -length), rose, 129)
      b.box(t * half, h / 2 + 2.211, 0.391, 0.382, h - 4.13, 0.786, slate, 26)
      for (let j = 0; j < 7; j++) {
        const y = 4.612 + j * 4.24
        b.rod([t * half, y, 0.461], [0, y + 4.653, 0.461], 0.193, iron, 26, 5)
        b.rod([t * half, y + 0.624, 0.475], [0, y + 5.277, 0.475], 0.089, slate, 26, 5)
      }
    }
    b.box(0, (h + 4.474) / 2, 0.123, half * 2, h - 4.431, 0.214, 0x637c8c, 131)
    for (let j = -7; j <= 7; j++) {
      const y = h + 4.27 - 0.571 * Math.abs(j)
      b.box((j * half) / 7, (y + 4.56) / 2, 0.292, 0.091, y - 4.54, 0.146, iron, 26)
    }
  }
  const wings = {
    703251437: [
      [33.21, 514.31, 76.1, 24.51, -0.012],
      [55.011, 498.495, 30.905, 10.372, -0.012],
    ],
    703251442: [
      [-99.76, 506.56, 53.27, 23.274, 0.013],
      [-82.59, 523.62, 18.103, 13.541, 0.013],
    ],
    703251439: [[60.61, 561.924, 31.44, 26.722, -0.007]],
    703251440: [[39.651, 595.444, 46.914, 21.073, 0.002]],
    703251443: [
      [-146.816, 545.323, 54.57, 21.338, 0.012],
      [-156.23, 566.822, 25.074, 18.58, PI / 2 + 0.012],
    ],
    703251444: [
      [-116.963, 597.436, 61.391, 20.99, 0.003],
      [-134.934, 581.735, 24.61, 13.281, 0.003],
    ],
    703251445: [[-135.081, 568.993, 24.89, 13.341]],
    703251446: [[-132.84, 512.723, 36.26, 15.521, PI / 2 + 0.013]],
    703251447: [
      [-216.796, 553.51, 87.72, 21.402, PI / 2 + 0.006],
      [-196.433, 522.17, 24.196, 22.79],
      [-196.522, 586.572, 22.061, 21.96],
    ],
    19301440: [
      [112.143, 555.91, 86.86, 18.95, PI / 2 - 0.006],
      [92.768, 523.423, 22.99, 21.72],
      [91.87, 587.62, 24.198, 23.69],
    ],
  }
  function building(ctx, id, a, m) {
    if (id === library) return hall(ctx, a)
    const plans = wings[id]
    if (!plans) return false
    const { B } = ctx,
      h = m.height
    B.layer('solid', 1235)
    B.band(a, -0.084, h - 1.647, id % 2 ? rose : 0xc36947, 105, 3.167, m.count)
    B.band(a, h - 1.647, h, 0x516775, 31)
    B.poly(a, h, pewter, 25)
    B.line(a[0], 0.446, 0.235, stone, 14, true, 0.937)
    B.line(a[0], h - 1.67, 0.417, russet, 129, true, 0.314)
    B.line(a[0], h + 0.128, 0.495, slate, 26, true, 0.284)
    for (const [x, z, w, d, angle = 0] of plans)
      Campus.hipped(B, x, z, h + 0.164, w, d, Math.min(4.4, 0.157 * d), slate, angle)
    if (id === 703251437 || id === 703251442) gable(ctx, id === 703251437 ? 1 : -1)
    return true
  }
  function wingDoor(ctx, r) {
    if (r[6] === library) return true
    if (r[6] !== 703251437 && r[6] !== 703251442) return false
    const { B, F } = ctx,
      b = bay(ctx, r[2], r[3], r[4])
    const east = r[6] === 703251437,
      len = east ? 21.352 : 19.058
    const label = east ? '100 报告厅' : '研学空间'
    const arrival = ctx.site.places[r[0] - ctx.site.chapters.length]
    F.markViewpoint(arrival[2], arrival[3])
    B.layer('solid', 606)
    b.plane(0, 0.132, len * 0.512, 13.928, len * 1.024, 0xb1a79c)
    for (const s of sides) {
      const u = 5.467 * s
      // Short wing walls and free-standing piers. The covered east-west
      // crossing under each end wall stays clear of both columns and doors.
      for (const [d, w] of [
        [3.831, 5.81],
        [len - 3.965, 4.195],
      ]) {
        b.box(u, 2.177, d, 1.013, 4.268, w, rose, 129)
        b.box(u, 0.409, d, 1.094, 0.671, w + 0.14, stone, 14)
        b.fill(u, d, 1.077, w + 0.08)
        b.box(u, 3.938, d, 1.243, 0.411, w + 0.186, plum, 129)
      }
      b.box(s * 6.24, 2.065, len - 0.846, 4.517, 4.26, 1.15, rose, 129)
      b.box(s * 6.238, 0.508, len - 0.811, 4.579, 0.811, 1.244, stone, 14)
      b.fill(s * 6.24, len - 0.81, 4.62, 1.28)
      b.box(s * 4.228, 2.197, 0.571, 1.216, 4.322, 1.204, rose, 129)
      b.fill(s * 4.228, 0.563, 1.234, 1.182)
      for (let i = 0; i < 4; i++) {
        const v = 3.156 + i * 4.858
        b.box(2.85 * s, 4.067, v, 1.407, 0.06, 0.219, 0xffe8c7, 55)
        b.plane(3.264 * s, 0.148, v, 0.139, 4.625, 0x857566, 14)
      }
      b.box(s * 3.417, 2.026, len - 0.372, 0.521, 4.271, 0.646, iron, 26)
      b.fill(s * 3.417, len - 0.372, 0.525, 0.65)
      b.rod([4.595 * s, 3.556, len + 0.19], [0, 5.29, len + 0.19], 0.173, iron, 26, 7)
      B.quad(
        b.xyz(0, 5.236, len - 0.07),
        b.xyz(s * 4.388, 3.608, len - 0.07),
        b.xyz(s * 4.388, 3.608, len + 1.738),
        b.xyz(0, 5.236, len + 1.738),
        slate,
        127,
        10,
        16,
      )
      b.rod([4.4 * s, 3.611, len + 1.72], [0, 5.285, len + 1.72], 0.147, iron, 26)
    }
    b.doors(0, 0.266, '', 7.019, pewter, 3.72, { steps: 1, depth: 1.83, frame: bronze })
    b.box(0, 3.521, 0.874, 7.65, 0.694, 0.466, bronze, 26)
    b.sign(label, 0, 3.507, 1.132, 2.617, 0.504, '#fff0c7')
    b.box(0, 3.553, len + 0.061, 7.233, 0.74, 0.657, iron, 26)
    b.sign(r[1], 0, 3.511, len + 0.406, 3.38, 0.52, '#f5deac')
    B.tri(
      b.xyz(-3.977, 3.811, len + 0.081),
      b.xyz(3.977, 3.811, len + 0.081),
      b.xyz(0, 5.277, len + 0.081),
      russet,
      129,
    )
    // A paved route to the library garden and the screened courts on either
    // side. The threshold is set back under the printed glass gable.
    b.plane(0, 0.141, len + 8.557, 6.64, 17.139, 0xaa9988, 16)
    b.fill(0, len + 8.557, 6.64, 17.135, 'paved', 0)
    b.plane(-8.812 * (east ? 1 : -1), 0.162, len + 15.858, 23.75, 3.425, 0xb6a88f, 14)
    b.fill(-8.812 * (east ? 1 : -1), len + 15.858, 23.75, 3.425, 'paved', 0)
    for (const t of sides) {
      for (let j = 0; j < 4; j++) {
        const u = 8.884 * t,
          v = len + 2.167 + 3.05 * j
        b.box(u, 1.71, v, 3.229, 3.3, 0.348, rose, 129)
        b.fill(u, v, 3.237, 0.367)
        b.box(u, 3.448, v, 3.319, 0.165, 0.412, stone, 14)
        if (j < 3) b.box(u - 1.122 * t, 2.997, v + 1.54, 0.177, 0.279, 3.173, iron, 26)
      }
      b.hedge(4.55 * t, len + 6.533, 1.057, 10.678, 0.616)
    }
    return true
  }
  Campus.humanities = { building, court, plant, wingDoor }
})()
