/* 北区十二栋与文化长廊。The red-brick elevation, inscribed boulder,
 * clipped hedges and open trellis follow the campus renovation photographs.
 * The paths and reading positions are laid out for the game. */
;(() => {
  const { bay, PI, TAU, rng, tint } = Campus
  const row = 846885133
  const brick = 0x9e5944,
    bond = 0x8a4736,
    stone = 0xc7bdad,
    slate = 0x474743
  const frame = (ctx) => bay(ctx, -208.76, -276.6, -0.316)
  // Keep the OSM footprint and all four residential floors. The street
  // elevation has exposed AC lines, barred lower windows and a small arch.
  function dormitory(ctx, a, m) {
    const { B } = ctx,
      b = frame(ctx),
      h = m.height,
      pitch = h / 4
    B.layer('solid', 1360)
    B.band(a, -0.11, h, brick, 105, 3.56, 4)
    B.poly(a, h, 0x6e5650, 25)
    B.line(a[0], h + 0.123, 0.478, 0x844d39, 14, true, 0.388)
    B.line(a[0], h - 0.137, 0.854, 0x70463a, 25, true, 0.215)
    b.box(0, h * 0.5, 0.083, 54.212, h, 0.232, brick, 129)
    b.box(0, 0.411, 0.244, 54.37, 0.667, 0.195, 0x867063, 14)
    for (const x of [-26.963, -11.417, 11.417, 26.963])
      b.box(x, h * 0.5, 0.271, 0.568, h, 0.379, 0x9c5140, 129)
    for (const j of [1, 3]) b.box(0, pitch * j + 0.029, 0.305, 54.23, 0.383, 0.348, bond, 129)
    B.layer('solid', 382)
    const rand = rng(121956)
    for (let col = -7; col <= 7; col++) {
      const x = col * 3.557
      if (col !== 0 && col % 2 === 0) {
        b.box(x + 1.694, h * 0.48, 0.454, 0.066, h * 0.956, 0.074, stone, 26)
        b.box(x + 1.807, h * 0.483, 0.438, 0.047, h * 0.958, 0.064, 0x9d9079, 26)
      }
      for (let j = 0; j < 4; j++) {
        if (!j && !col) continue
        const base = pitch * j + 0.953,
          wh = Math.min(1.964, pitch - 0.962)
        b.panes(x, 0.319, base, 1.796, wh, 2, 1, rand() < 0.34 ? 0x778781 : 0x344752, stone)
        b.box(x, base + wh * 0.739, 0.519, 1.892, 0.074, 0.088, stone, 26)
        b.box(x, base - 0.114, 0.415, 2.144, 0.14, 0.554, 0xa66650, 129)
        if (j > 0 && (col || j > 1)) {
          const u = x + (col % 2 === 0 ? 1.298 : -1.298),
            y = base - 0.274
          b.box(u, y, 0.625, 0.738, 0.535, 0.479, 0xaba49a, 26)
          B.quad(
            b.xyz(u - 0.346, y - 0.24, 0.87),
            b.xyz(u + 0.346, y - 0.24, 0.87),
            b.xyz(u + 0.346, y + 0.24, 0.87),
            b.xyz(u - 0.346, y + 0.24, 0.87),
            0xd1d1c1,
            119,
          )
        }
        if (j === 0 || (j === 3 && col % 3 === 0)) {
          const width = j ? 1.828 : 0.359,
            z = j ? 1.3 : 0.651
          for (const end of [-1, 1])
            b.box(
              x + end * 0.936,
              base + 0.41,
              0.482 + width * 0.226,
              0.041,
              0.943,
              width * 0.468,
              slate,
              26,
            )
          for (let k = -6; k <= 6; k++)
            b.box(x + k * 0.147, base + 0.41, z, 0.024, 0.948, 0.024, slate, 26)
          for (let k of [-0.07, 0.786, 0.889]) b.box(x, base + k, z, 1.901, 0.043, 0.052, slate, 26)
        }
      }
    }
    B.layer()
  }
  function doorway(ctx) {
    const b = frame(ctx),
      { B } = ctx
    B.layer('solid', 386)
    b.box(0, 1.936, 0.376, 3.462, 3.911, 0.551, 0xb9674b, 129)
    b.box(0, 3.921, 0.518, 3.783, 0.19, 0.813, bond, 129)
    b.archway(0, 0.652, 0.168, 2.354, 3.038, 0x694637, 0x21332f)
    b.box(0, 1.043, 0.812, 2.354, 1.882, 0.181, 0x344a46, 31)
    for (let a of [-1, 1]) {
      b.box(a * 0.546, 0.54, 0.935, 1.026, 0.932, 0.068, 0x61463b, 14)
      b.box(a * 0.085, 1.29, 0.963, 0.042, 0.447, 0.056, 0xeac282, 26)
    }
    b.box(0, 3.488, 0.718, 1.169, 0.556, 0.208, 0xd2b692)
    b.sign('12', 0, 3.492, 0.838, 0.724, 0.483, '#6f4127', '', 0, 'sans')
    b.fill(0, 0.44, 3.513, 0.901)
    for (const [x, w] of [
      [-14.56, 23.114],
      [14.93, 23.29],
    ]) {
      b.hedge(x, 1.992, w, 1.176, 1.081, 0x43612f)
      b.fill(x, 1.992, w, 1.196)
    }
    b.plane(0, 0.123, 5.873, 5.598, 10.825, 0xa59d8c, 16)
    b.plane(0, 0.121, 4.304, 53.96, 2.204, 0xb2a897, 16)
    const boulder = (cx, cz) => {
      // The actual inscription is too small to identify in the photograph.
      B.ball(...b.xyz(cx, 0.769, cz), 1.858, 1.186, 0.894, 0xd5cbbb, 14, 10, 7)
      B.ball(...b.xyz(cx - 0.793, 0.527, cz + 0.177), 1.397, 0.829, 0.735, 0xdcd2bf, 14, 9, 6)
      b.fill(cx - 0.182, cz, 3.796, 1.778)
      for (let j = -4; j <= 4; j++)
        for (let i = 0; i < (j > -3 ? 5 : 3); i++)
          b.box(
            cx + 0.133 * j,
            1.447 - i * 0.118,
            cz + 0.831 + 0.067 * Math.cos(0.438 * j),
            0.062,
            0.065,
            0.032,
            0x97544a,
            14,
          )
    }
    boulder(8.364, 2.862)
    B.layer()
  }
  const pergola = 18,
    stations = [6.49, 18.49, 30.49]
  // This is an interpretation of the ring of dressed stone in the dorm
  // archive. The original garden's position is unknown. Leave the modern
  // reading gallery, its tree trunks and the path around the lawn clear.
  function archiveGarden(ctx, b) {
    const { B, F } = ctx,
      x = 15.48,
      z = 30.76
    const random = rng(31863)
    const at = (a, r, y) => b.xyz(x + r * Math.cos(a), y, z + r * Math.sin(a))
    const bank = []
    B.layer('solid', 378)
    for (let j = 0; j < 44; j++) {
      const a = (j * TAU) / 44
      bank.push(...b.point(x + 2.52 * Math.cos(a), z + 2.52 * Math.sin(a)))
    }
    F.fill([bank], 'building', 0.01)
    b.col(x, z, 0.064, 0.245, 2.532, 0x9b9784, 14, 2.51, 44)
    b.col(x, z, 0.239, 0.695, 2.423, 0xc2b89e, 14, 2.437, 44)
    b.col(x, z, 0.674, 0.798, 2.507, 0xeee0bf, 14, 2.518, 44)
    b.col(x, z, 0.789, 0.816, 2.249, 0x665840, 1, 2.249, 44)
    // Inset diamonds in the low retaining wall.
    B.layer('solid', 108)
    for (let j = 0; j < 44; j++) {
      const a = ((j + 0.5) * TAU) / 44
      B.quad(
        at(a - 0.047, 2.449, 0.458),
        at(a, 2.443, 0.285),
        at(a + 0.047, 2.449, 0.458),
        at(a, 2.448, 0.627),
        0x90846c,
        14,
      )
    }
    B.layer('solid', 247)
    function stoneFin(dx, dz, h, r, lean) {
      const c = 0x9a865f,
        n = 10
      const ridge = Array.from({ length: n }, () => 0.72 + 0.466 * random())
      let prev
      for (const [v, w] of [
        [0, 1],
        [0.18, 0.883],
        [0.46, 0.623],
        [0.64, 0.872],
        [0.91, 0.592],
        [1, 0.156],
      ]) {
        const row = ridge.map((f, j) => {
          const a = (j * TAU) / n + v * 0.346,
            rad = r * w * f * (0.815 + 0.41 * random())
          return b.xyz(
            x + dx + v * lean + rad * Math.cos(a),
            0.765 + h * v * (0.956 + 0.071 * random()),
            z + dz + 0.783 * rad * Math.sin(a),
          )
        })
        if (prev)
          for (let j = 0; j < n; j++) {
            const k = (j + 1) % n
            B.quad(prev[j], prev[k], row[k], row[j], tint(c, 0.731 + random() * 0.423), 14)
          }
        prev = row
      }
      for (let j = 1; j < n - 1; j++) B.tri(prev[0], prev[j], prev[j + 1], 0xc9b999, 14)
    }
    stoneFin(-0.312, 0.21, 2.612, 0.672, -0.304)
    stoneFin(0.338, 0.082, 2.413, 0.466, -0.605)
    stoneFin(0.933, 0.323, 1.414, 0.439, 0.094)
    stoneFin(-0.831, -0.274, 1.194, 0.383, 0.167)
    stoneFin(0.189, -0.497, 0.894, 0.339, 0.125)
    B.layer('solid', 146)
    for (let j = 0; j < 32; j++) {
      const a = (TAU * j) / 32,
        r = 1.654 + 0.217 * random()
      const y = 0.893 + 0.123 * random()
      B.ball(
        ...at(a, r, y),
        0.46,
        0.169 + 0.197 * random(),
        0.435,
        tint(0x5a773c, 0.823 + 0.307 * random()),
        117,
        6,
        4,
      )
      if (j % 3 === 2) continue
      for (let l = 0; l < 4; l++)
        B.ball(
          ...at(a + random() * 0.21, r + random() * 0.236, y + 0.21 + random() * 0.137),
          0.106,
          0.085,
          0.108,
          l === 0 ? 0xffedd6 : j % 2 ? 0xe58072 : 0xe18b98,
          114,
          5,
          3,
        )
    }
    B.layer()
  }

  function garden(ctx) {
    const { B, F, site } = ctx,
      b = frame(ctx)
    // Align assisted arrivals with the centre aisle. From the outer
    // verge, walking straight ahead instead meets the bench by the post.
    const entrance = site.places.find(([name]) => name === '北区文化长廊')
    F.markViewpoint(entrance[2], entrance[3])
    const leaf = 0x48753b,
      wood = 0xcda455,
      light = 0xe6bd68
    const ring = (u, v, w, d, n = 58) =>
      Array.from({ length: n }, (_, i) =>
        b.point(u + w * Math.cos((i * TAU) / n), v + d * Math.sin((i * TAU) / n)),
      ).flat()
    const path = ring(17.003, 30.468, 19.347, 9.439),
      lawn = ring(17.003, 30.468, 16.437, 6.926)
    B.poly([path, lawn], 0.141, 0xc8a898, 16)
    F.fill([path, lawn], 'paved', 0)
    B.poly([lawn], 0.105, 0x819059, 10)
    archiveGarden(ctx, b)
    B.line(path, 0.147, 0.087, 0xe5cdab, 14, true, 0.062)
    B.line(lawn, 0.149, 0.112, 0xc0b196, 14, true, 0.079)
    b.plane(17.318, 0.144, pergola, 33.464, 3.632, 0xb5a491, 16)
    b.fill(17.318, pergola, 33.46, 3.62, 'paved', 0)
    for (const u of [1.28, 33.43]) b.plane(u, 0.131, 22.23, 2.966, 8.824, 0xc8a898, 16)
    b.plane(0.22, 0.119, 16.69, 2.537, 11.563, 0xc8a898, 16)
    // An open aisle continues through every bay, with seats between posts.
    B.layer('solid', 483)
    for (const s of [-1, 1]) {
      const z = pergola + s * 1.449
      b.box(17.489, 3.333, z, 32.772, 0.271, 0.218, wood, 14)
      b.box(17.489, 3.537, z, 33.177, 0.112, 0.262, light)
      for (let j = 0; j <= 8; j++) {
        const x = 1.489 + j * 4
        b.box(x, 1.762, z, 0.181, 3.127, 0.18, wood)
        b.box(x, 0.375, z, 0.429, 0.507, 0.417, 0xbfb29f, 14)
        b.fill(x, z, 0.406, 0.373, 'building', 0.044)
        b.box(x, 3.054, z, 0.645, 0.198, 0.253, light)
        if (j === 8 || j % 3 === 2) continue
        b.box(x + 2, 0.602, z, 3.699, 0.122, 0.458, wood)
        for (let d = 0; d < 2; d++)
          b.box(x + 2, 1.107 + d * 0.178, z + s * 0.219, 3.795, 0.111, 0.099, light)
        b.fill(x + 2, z, 3.754, 0.485, 'building', 0.033)
      }
    }
    for (let i = 0; i < 55; i++) {
      b.box(1.277 + 0.597 * i, 3.477, pergola, 0.169, 0.211, 3.866, i % 3 === 0 ? wood : light)
      if (i % 8 === 0) b.box(1.277 + 0.597 * i, 3.288, pergola, 0.088, 0.076, 0.983, 0xfff9d8, 98)
    }
    // Mount each plaque on an opaque board. Seen from inside the aisle,
    // the reverse face points to the adjoining pedestrian path.
    for (const [x, d, label] of [
      [1.21, -1, '十二栋'],
      [33.748, 1, '环形花径'],
    ]) {
      b.box(x, 2.951, pergola, 0.119, 0.59, 2.513, 0x86653b, 14)
      b.sign(
        '文 化 长 廊',
        x + d * 0.072,
        2.951,
        pergola,
        2.416,
        0.493,
        '#423016',
        '#ede5c1',
        (-d * PI) / 2,
      )
      b.sign(label, x - d * 0.072, 2.951, pergola, 2.409, 0.483, '#ffeabc', '#574225', (d * PI) / 2)
    }
    for (const x of stations) {
      const z = pergola + 1.449
      b.box(x, 0.873, z - 0.671, 1.345, 0.11, 0.645, 0xbd8448, 14)
      b.box(x, 0.512, z - 0.638, 0.119, 0.738, 0.241, 0x986338, 26)
      b.fill(x, z - 0.654, 1.34, 0.623, 'building', 0.02)
      site.readingGarden.seats.push([...b.point(x, z), ...b.point(x, z - 0.671), 46, 5.873])
    }
    B.layer('solid', 297)
    // Round clipped shrubs, low planting and a few young trees inside the loop.
    const rand = rng(29378)
    for (let i = 0; i < 30; i++) {
      // The northern shrub used to sit on the direct line from the stop to the rock.
      // Keep its visible leaves and collision footprint on the west shoulder together.
      const theta = ((i === 22 ? 21.2 : i) / 30) * TAU,
        x = 17 + 15.141 * Math.cos(theta),
        z = 30.5 + 5.847 * Math.sin(theta)
      if (i % 3 !== 1 && i % 5 !== 0) continue
      const r = 0.498 + 0.312 * rand()
      b.col(x, z, 0.087, 0.781, 0.063, 0x736450, 14)
      B.ball(
        ...b.xyz(x, 0.916, z),
        r * 1.14,
        r * 0.864,
        r,
        tint(leaf, 0.628 + 0.39 * rand()),
        117,
        8,
        6,
      )
      b.fill(x, z, r * 1.27, r * 1.27, 'building', 0)
    }
    B.layer()
  }
  function trees(ctx) {
    const b = frame(ctx)
    for (const [u, v, h, type] of [
      [-12, 12, 13, 4],
      [-7, 34, 12, 4],
      [38, 25, 13, 4],
      [24, 43, 12, 5],
      [31, 6, 16, 4],
      [-15, 6, 14, 4],
      [11, 29, 6, 0],
      [20, 31, 6, 0],
      [24, 29, 7, 2],
      [8, 32, 7, 2],
    ]) {
      ctx.G.add(...b.point(u, v), h, type, 0, true)
    }
  }
  Campus.shaheNorth = { id: row, dormitory, doorway, garden, trees }
})()
