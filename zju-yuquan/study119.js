/* 玉泉教四一层 · 119 自习室与麦思威。南侧采光、楼层与用途有依据，
   两室距离、家具与店内布置均作示意，只保留面向访客的空间。 */
;(() => {
  const { PI, bay } = Campus
  const chalk = 0xf6f4ea,
    stone = 0xd3cfc1,
    ash = 0xb4afa3,
    frame = 0x596261,
    spruce = 0x205851,
    pine = 0x468175,
    oak = 0xd9b181,
    wood = 0x8e5d40,
    brass = 0xbe944d,
    steel = 0x6e7e7d,
    iron = 0x353e42,
    linen = 0xe7dbc5
  const sides = [-1, 1]
  function room(H, B, F) {
    const box = (...args) => B.box(...args)
    const block = (x, z, w, d, a = 0.36) => {
      F.rect(x, z, w, d, 'building')
      H.deskShade(x, z, w, d, a)
    }
    const sign = (s, x, y, z, w, h, ink = '#fff5d1', a = 0, bg = '') =>
      B.sign(s, x, y, z, w, h, a, ink, bg, 'sans')
    const books = []
    function chair(x, z, yaw = 0, soft = false) {
      const b = bay({ B }, x, z, yaw)
      for (const t of sides) {
        b.box(0.208 * t, 0.434, 0.189, 0.046, 0.856, 0.046, soft ? wood : frame)
        b.box(0.208 * t, 0.214, -0.186, 0.046, 0.43, 0.046, soft ? wood : frame)
        b.box(0.214 * t, 0.381, 0, 0.062, 0.103, 0.478, soft ? wood : frame)
        if (soft) b.box(0.279 * t, 0.585, 0, 0.077, 0.25, 0.523, wood, 203)
      }
      b.box(0, 0.45, 0, 0.528, 0.093, 0.492, soft ? 0x9c6346 : pine, 210)
      b.box(0, 0.816, 0.213, 0.53, 0.31, 0.061, soft ? 0xb37646 : oak, soft ? 210 : 203)
      b.box(0, 0.716, 0.248, 0.529, 0.044, 0.043, soft ? wood : frame)
      block(x, z, 0.567, 0.55, 0.277)
    }
    function book(x, z, a = 0, soft = false) {
      books.push([x, z, 0, a])
      chair(x - 0.751 * Math.sin(a), z + 0.751 * Math.cos(a), a, soft)
    }
    function leafy(x, z, y, size) {
      B.col(x, z, y, y + 0.364 * size, 0.163 * size, chalk, 0, 11, 0.217 * size)
      B.col(x, z, y + 0.364 * size, y + 0.375 * size, 0.195 * size, wood, 0, 11)
      for (let j = 0; j < 11; j++) {
        const a = 2.41 * j,
          c = Math.cos(a) * size,
          s = Math.sin(a) * size
        const top = y + 0.396 * size + (0.242 + j * 0.031) * size
        const d = (j % 3) * 0.091 + 0.042
        B.ball(
          x + c * d,
          top,
          z + s * d,
          0.113 * size,
          0.274 * size,
          0.111 * size,
          [0x467249, 0x789759, 0x517348][j % 3],
          210,
          6,
          4,
        )
      }
    }
    // A continuous stone corridor with two doors, aligned with the teaching
    // entrance. Walking back through the near threshold returns to that hall.
    F.rect(2.439, 2.889, 18.352, 17.633, 'paved')
    box(2.45, -0.117, 2.897, 18.592, 0.231, 17.861, 0xd8d5cf, 202)
    box(2.45, 4.11, 2.897, 18.62, 0.233, 17.941, chalk, 208)
    for (const x of [-6.751, 11.662]) {
      box(x, 2.02, 2.873, 0.176, 4.051, 17.831, chalk)
      box(x, 0.092, 2.873, 0.215, 0.174, 17.833, ash)
    }
    box(2.445, 2.015, 11.761, 18.563, 4.03, 0.149, chalk)
    box(2.445, 0.101, 11.648, 18.558, 0.198, 0.122, frame)
    for (const s of sides) {
      box(s * 0.583, 1.397, 11.611, 1.147, 2.797, 0.148, wood, 203)
      box(s * 0.583, 1.774, 11.507, 0.829, 1.193, 0.106, 0x54716b, 207)
      box(s * 0.189, 1.238, 11.413, 0.061, 0.493, 0.101, brass)
    }
    box(0, 2.953, 11.566, 2.411, 0.43, 0.241, spruce)
    sign('回教室', 0, 2.953, 11.433, 1.367, 0.282, '#f6edcf', PI)
    for (const [a, b] of [
      [-6.774, -1.352],
      [1.352, 6.981],
      [9.667, 11.637],
    ]) {
      const x = (b + a) / 2,
        w = b - a
      box(x, 2.013, 6.62, w, 4.026, 0.2, chalk)
      box(x, 0.583, 6.61, w, 1.163, 0.243, stone, 14)
      box(x, 1.174, 6.61, w, 0.082, 0.274, ash)
      box(x, 0.124, 6.61, w, 0.246, 0.268, frame)
      block(x, 6.612, w, 0.214)
    }
    for (const [x, title, col] of [
      [0, '119   自习室', spruce],
      [8.327, '麦思威   教四店', wood],
    ]) {
      box(x, 3.385, 6.616, 2.761, 1.229, 0.21, chalk)
      box(x, 3.153, 6.71, 2.61, 0.556, 0.128, col)
      box(x, 2.681, 6.611, 2.771, 0.158, 0.321, wood, 203)
      sign(title, x, 3.152, 6.791, 1.919, 0.311)
      for (const s of sides) {
        box(x + 1.284 * s, 1.37, 6.616, 0.152, 2.737, 0.321, wood, 203)
        box(x + 1.221 * s, 1.311, 6.587, 0.029, 2.641, 0.238, brass)
      }
      sign('教 四   ·   走 廊', x, 3.173, 6.491, 1.953, 0.317, '#245951', PI)
    }
    for (const z of [7.121, 10.966]) box(2.426, 0.003, z, 18.316, 0.011, 0.227, 0x797a73)
    for (const z of [7.382, 10.697]) box(2.426, 0.003, z, 18.316, 0.015, 0.061, brass)
    for (const x of [-5.44, 3.252, 10.969]) {
      B.col(x, 10.471, 0.04, 3.841, 0.228, stone, 14, 20)
      for (const y of [0.211, 3.802]) B.col(x, 10.471, y - 0.155, y + 0.153, 0.288, ash, 14, 20)
      block(x, 10.471, 0.471, 0.47)
    }
    for (const x of [-3.551, 7.743]) {
      box(x, 0.436, 11.098, 2.523, 0.105, 0.558, wood, 203)
      box(x, 0.841, 11.374, 2.523, 0.335, 0.079, oak, 203)
      for (const s of sides) box(x + s * 0.961, 0.226, 11.084, 0.095, 0.408, 0.447, frame)
      block(x, 11.131, 2.553, 0.638)
    }
    // Two banks of tall windows share the actual south-facing campus view.
    box(2.452, 0.377, -5.883, 18.498, 0.751, 0.254, chalk)
    box(2.452, 0.78, -5.821, 18.49, 0.089, 0.43, stone, 14)
    box(2.452, 3.753, -5.876, 18.492, 0.535, 0.273, chalk)
    for (let i = 0; i <= 15; i++) {
      const x = -6.623 + 1.211 * i
      box(x, 2.152, -5.909, 0.059, 2.734, 0.129, frame)
      if (i % 3 === 0) {
        box(x, 2.015, -5.877, 0.248, 4.023, 0.36, stone)
        for (let k = -2; k <= 2; k++)
          box(
            x + 0.086 * k,
            2.088,
            -5.518 + 0.062 * (k % 2),
            0.129,
            2.994,
            0.136,
            k % 2 ? 0x769e95 : 0x527d7b,
            210,
          )
      } else {
        box(x, 1.409, -5.804, 0.058, 0.405, 0.08, steel)
      }
    }
    for (const y of [0.871, 2.586, 3.458]) box(2.471, y, -5.865, 18.297, 0.063, 0.137, frame)
    for (let j = 0; j < 5; j++) {
      const x = -4.802 + 3.632 * j
      box(x, 3.609, -5.57, 3.698, 0.144, 0.361, ash)
      box(x, 3.396, -5.446, 3.542, 0.292, 0.065, j % 2 ? pine : spruce, 210)
    }
    // Six shared desks and individual places at the windows. Reserve both
    // the central aisle and the passage into the coffee shop.
    for (const z of [-2.316, 0.561, 3.572]) {
      for (const x of [-3.209, 2.523]) {
        const n = x < 0 ? 4 : 3,
          w = n * 1.088 + 0.095
        box(x, 0.731, z, w, 0.081, 0.835, oak, 203)
        box(x, 0.602, z - 0.351, w - 0.104, 0.176, 0.076, 0x616461)
        block(x, z, w, 0.832, 0.358)
        for (const s of sides)
          box(x + s * (w / 2 - 0.178), 0.356, z, 0.075, 0.732, 0.711, stone, 14)
        for (let i = 0; i < n; i++) {
          const u = x + (i - (n - 1) / 2) * 1.088
          book(u, z)
          box(u, 0.572, z - 0.406, 0.249, 0.114, 0.034, stone)
          for (const t of [-1, 0, 1])
            box(u + 0.062 * t, 0.564, z - 0.43, 0.031, 0.022, 0.037, frame)
        }
      }
    }
    for (let i = 0; i < 2; i++) {
      const x = i ? 2.491 : -3.482
      box(x, 0.732, -4.87, 3.813, 0.081, 0.825, oak, 203)
      block(x, -4.87, 3.813, 0.85)
      for (const t of sides) box(x + t * 1.681, 0.362, -4.862, 0.079, 0.726, 0.694, frame)
      for (let j = -1; j <= 1; j++) book(x + 1.146 * j, -4.87)
    }
    // Warm timber lining and framed panels on the quiet side of the partition.
    for (const [a, b] of [
      [-5.861, 1.012],
      [3.386, 6.574],
    ]) {
      const z = (a + b) / 2,
        w = b - a
      box(5.061, 2.04, z, 0.197, 4.071, w, linen)
      block(5.061, z, 0.229, w)
      for (const y of [0.129, 1.034, 3.343]) box(5.074, y, z, 0.287, 0.137, w, wood, 203)
      box(5.166, 1.718, z, 0.069, 3.424, w, 0x956348, 203)
    }
    box(5.056, 3.437, 2.183, 0.224, 1.127, 2.418, linen)
    box(5.044, 3.079, 2.183, 0.357, 0.463, 2.384, wood)
    sign('麦 思 威', 4.846, 3.07, 2.183, 1.711, 0.283, '#fff1c0', PI / 2)
    sign('自 习 室', 5.244, 3.07, 2.183, 1.66, 0.273, '#fff1c0', -PI / 2)
    for (const z of [1.036, 3.36]) box(5.052, 1.439, z, 0.317, 2.901, 0.091, wood, 203)

    function cup(x, y, z, color = chalk, r = 0.069) {
      B.col(x, z, y, y + 0.019, r * 1.369, color, 0, 12)
      B.col(x, z, y + 0.016, y + 0.151, r * 0.686, color, 0, 12, r)
      B.col(x, z, y + 0.15, y + 0.157, r * 0.89, 0x5b341d, 0, 12)
      for (let i = 0; i < 7; i++) {
        const q = (i * PI) / 6
        B.ball(
          x + r * (0.89 + 0.48 * Math.sin(q)),
          y + 0.09 + 0.037 * Math.cos(q),
          z,
          0.012,
          0.013,
          0.013,
          color,
          0,
          4,
          3,
        )
      }
    }
    function light(x, z, y) {
      B.col(x, z, y, 4, 0.016, iron, 0, 6)
      B.col(x, z, y - 0.317, y, 0.272, 0xd6a869, 203, 14, 0.078)
      B.col(x, z, y - 0.331, y - 0.309, 0.228, chalk, 201, 14)
    }
    // A glazed service area. The counter ends before the service return,
    // with open space to the reading seats on the opposite wall.
    box(8.38, 0.003, 0.314, 6.417, 0.013, 12.481, 0xb68255, 203)
    box(7.912, 0.511, -1.17, 5.437, 1.004, 1.097, spruce)
    box(7.912, 0.098, -1.151, 5.471, 0.18, 1.074, iron)
    for (let i = 0; i < 52; i++)
      box(5.27 + i * 0.103, 0.524, -0.619, 0.045, 0.723, 0.046, 0x437064, 203)
    box(7.91, 0.988, -1.161, 5.599, 0.101, 1.18, linen, 14)
    box(7.91, 0.861, -0.596, 5.537, 0.036, 0.099, brass)
    sign('麦 思 威', 7.89, 0.513, -0.582, 1.589, 0.249)
    block(7.912, -1.17, 5.527, 1.146)
    box(8.306, 3.646, -1.15, 6.466, 0.459, 1.417, wood, 203)
    box(8.298, 3.603, -0.388, 6.548, 0.091, 0.175, brass)
    sign('麦思威   ·   教四店', 8.306, 3.671, -0.427, 3.279, 0.327)
    for (let j = 0; j < 4; j++) light(5.974 + j * 1.461, -1.169, 2.937)
    // Two group espresso machine, steam arms, a hopper and cup stacks.
    box(7.4, 1.091, -1.135, 1.239, 0.089, 0.623, frame, 26)
    box(7.4, 1.339, -1.354, 1.223, 0.455, 0.187, iron)
    box(7.4, 1.607, -1.156, 1.317, 0.264, 0.544, steel, 26)
    box(7.4, 1.646, -0.877, 1.205, 0.071, 0.018, iron, 26)
    for (const x of [7.137, 7.662]) {
      B.col(x, -1.097, 1.383, 1.491, 0.092, iron, 26)
      B.col(x, -1.097, 1.345, 1.431, 0.037, steel, 26)
      box(x + 0.143, 1.397, -1.034, 0.237, 0.042, 0.052, iron)
      cup(x, 1.142, -1.083, chalk)
      for (let i = 0; i < 3; i++)
        box(x - 0.076 + i * 0.076, 1.643, -0.867, 0.036, 0.033, 0.031, i ? chalk : 0x79d493, 201)
    }
    for (let i = 0; i < 4; i++)
      B.col(6.99 + 0.267 * i, -1.166, 1.749, 1.849, 0.085, chalk, 0, 10, 0.063)
    for (const x of [6.855, 7.962])
      B.tube(Campus.vec(x, 1.494, -1.211), Campus.vec(x + 0.091, 1.213, -0.926), 0.018, steel, 26)
    box(8.498, 1.239, -1.28, 0.359, 0.418, 0.423, iron)
    B.col(8.49, -1.28, 1.439, 1.787, 0.076, 0x6f4a36, 203, 12, 0.172)
    B.col(8.49, -1.28, 1.79, 1.821, 0.179, iron, 26)
    box(9.966, 1.312, -1.049, 0.578, 0.348, 0.072, frame)
    box(9.966, 1.31, -1.004, 0.519, 0.306, 0.071, 0x173531)
    sign('教四店', 9.97, 1.341, -0.96, 0.39, 0.119)
    box(9.966, 1.123, -1.114, 0.08, 0.21, 0.081, steel)
    leafy(5.664, -1.129, 1.041, 0.692)
    for (const x of [10.011, 10.998]) {
      for (const z of [4.035, 5.626]) {
        cup(x, 0.77, z, z > 5 ? chalk : 0xc77752)
      }
    }
    box(10.516, 0.736, 3.067, 1.044, 0.069, 5.93, oak, 203)
    box(11.341, 0.728, 3.067, 0.606, 0.082, 5.93, wood, 203)
    block(10.791, 3.067, 1.548, 5.956)
    for (const z of [0.945, 2.961, 5.031]) {
      book(10.517, z, PI / 2, true)
      light(10.843, z, 2.629)
    }
    for (const z of [0.324, 2.044, 4.033, 5.821]) {
      box(10.832, 0.387, z, 1.431, 0.747, 0.075, wood, 203)
    }
    for (const z of [0.958, 2.938, 4.948]) {
      box(11.493, 1.992, z, 0.115, 1.339, 1.126, wood, 203)
      box(11.41, 1.99, z, 0.063, 1.234, 1.027, linen)
      const b = bay({ B }, 11.348, z, -PI / 2)
      b.box(0, 1.652, 0, 0.758, 0.327, 0.061, spruce)
      for (let j = 0; j < 5; j++) b.box(0.142 * (j - 2), 1.862, 0.068, 0.064, 0.46, 0.046, linen)
      b.roof(0, 2.056, 0.07, 0.951, 0.16, 0.156, 0x695646)
      b.sign(
        ['教 一', '教 三', '教 四'][Math.round((z - 0.92) * 0.5)],
        0,
        2.42,
        0.091,
        0.611,
        0.16,
        '#654e3d',
      )
    }
    // The cupboards fit along the back wall. The
    // attendant's side of the counter is fitted with cabinetry, not a route.
    box(8.41, 1.777, -4.281, 5.544, 3.57, 0.176, wood, 203)
    for (const y of [1.21, 1.737, 2.251]) {
      box(8.38, y, -4.028, 5.442, 0.066, 0.497, oak, 203)
      for (let j = 0; j < 17; j++) {
        if ((j + Math.round(y * 5)) % 5 === 1) continue
        const x = 6.112 + j * 0.282
        if (j % 3 === 0) cup(x, y + 0.036, -4.021, chalk)
        else {
          B.col(x, -4.012, y + 0.034, y + 0.339, 0.079, j % 2 ? iron : linen, 0, 9)
          B.col(x, -4.012, y + 0.338, y + 0.364, 0.08, brass, 26, 9)
        }
      }
    }
    box(8.349, 0.477, -4.331, 6.221, 0.947, 0.961, spruce)
    box(8.349, 0.964, -4.208, 6.269, 0.102, 1.209, stone)
    block(8.35, -4.269, 6.254, 1.258)
    box(5.066, 1.963, 5.051, 0.381, 3.823, 0.418, ash)
    box(8.383, 0.474, -1.93, 6.479, 0.857, 0.087, wood, 203)
    block(8.38, -2.81, 6.429, 2.236)
    sign('玉泉   ／   教四', 8.394, 2.941, -4.137, 2.357, 0.317)
    for (const [x, z] of [
      [-5.938, 7.532],
      [5.852, 7.583],
      [10.998, 7.547],
      [-5.9, 5.633],
    ]) {
      leafy(x, z, 0.005, 1.39)
      block(x, z, 0.563, 0.557)
    }
    for (let i = 0; i < 5; i++) {
      const z = -4.032 + 3.212 * i
      for (let j = 0; j < (i === 4 ? 6 : 4); j++) {
        const x = -5.419 + 3.021 * j
        box(x, 3.853, z, 1.867, 0.119, 0.226, ash)
        box(x, 3.782, z, 1.755, 0.031, 0.177, chalk, 201)
      }
    }
    for (const x of [-5.431, -2.13, 1.471, 4.331, 8.124, 10.631])
      box(x, 3.891, 2.911, 0.31, 0.277, 17.47, chalk)
    H.mountBooks(B, books)
  }
  Campus.readingHalls.第四教学大楼 = {
    ...window.CampusBuildings.reading.第四教学大楼,
    key: 'yuquan119',
    backLabel: '回教室',
    views: {
      study: { z: 5.167, pitch: 0.033, hint: '穿过两排书桌走向南窗，右手边的门通往咖啡吧' },
      cafe: {
        x: 8.324,
        z: 3.363,
        pitch: 0.009,
        hint: '麦思威教四店。右侧按 E 坐下阅读，左转通往 119 自习室',
      },
    },
    caption: '119 自习室与咖啡吧',
    portal: Campus.sideRoom('119 自习室', '1 F   自习室 · 咖啡吧', spruce),
    streetWindow: { face: -5.916, level: 0.701, depth: 0.018, trim: 1.211, offset: 1.599 },
    edition: '玉泉教四   /   窗边读本',
    pitch: 0.086,
    entry: 10.83,
    hint: '前面是 119 自习室，右手是麦思威。E 坐下读书，V 回教室',
    build: room,
  }
})()
