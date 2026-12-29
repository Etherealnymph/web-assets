/* 玉泉校区会场。以校方会务照片为参考。过道、分排和
 * 门位适合第一人称游览，不对应场馆的实际分区。 */
;(() => {
  const { PI, TAU, bay, vec, ring, clamp, tint, projector } = Campus
  const light = 0xf3e7cd,
    grey = 0x929492,
    dark = 0x312523,
    tile = 0x4e362e,
    black = 0x161c23,
    oak = 0x8c5f40,
    red = 0xb02a3c,
    metal = 0x4c4a44,
    gold = 0xbb9859,
    sides = [-1, 1]
  // Both spaces use the same rear exit and a ceiling with a separate
  // reveal. Each space has its own raked floor, aisles and screen layout.
  function shell(H, B, F, width, front, top, height, wall, floor, wood) {
    H.readers = []
    const length = front + 11.65,
      mid = (11.65 - front) * 0.5
    F.rect(0, mid, 2 * width, length, 'paved')
    const wallAt = (x, z, a, w) => {
      const f = bay({ B }, x, z, a)
      f.box(0, top * 0.5, -0.131, w + 0.325, top + 0.187, 0.267, wall)
      f.box(0, height + 0.457, 0.041, w + 0.171, 2 * height + 0.911, 0.102, wood, 203)
      f.box(0, height * 2 + 0.947, 0.113, w, 0.061, 0.068, gold, 207)
      return f
    }
    const door = (f, x, y, caption) => {
      f.box(x, y + 1.521, 0.145, 2.162, 3.052, 0.188, dark, 203)
      for (const s of sides) {
        f.box(x + 0.5 * s, y + 1.481, 0.274, 0.963, 2.961, 0.119, 0x4e3021, 203)
        f.box(x + 0.146 * s, y + 1.396, 0.356, 0.045, 0.567, 0.079, gold, 207)
      }
      f.box(x, y + 3.316, 0.198, 0.927, 0.311, 0.088, 0x225c49)
      if (caption) f.sign(caption, x, y + 3.322, 0.26, 0.696, 0.207, '#d7f6cb', '', 0, 'sans')
    }
    const back = wallAt(0, 11.662, PI, width * 2)
    door(back, 0, height, '出口')
    wallAt(0, -front, 0, 2 * width)
    for (const s of sides) {
      const f = wallAt(width * s, mid, (PI / 2) * s, length)
      for (const z of [-front + 4.822, front * 0.351, 8.107]) {
        door(f, (z - mid) * s, H.rise(0, z), '')
      }
    }
    B.box(0, -0.126, mid, 2 * width + 0.428, 0.252, length + 0.731, floor, 209)
    B.box(0, top, mid, 2 * width + 0.513, 0.26, length + 0.528, 0xb5afa5)
  }

  function badge(B, x, y, z, w, h, caption) {
    B.box(x, y, z, w, h, 0.117, 0x5f412d, 203)
    B.sign(caption, x, y, z + 0.068, w * 0.89, h * 0.634, 0, '#ffefc0', '', 'sans')
  }

  function science(H, B, F) {
    const w = 9.846,
      front = 11.081,
      top = 7.94,
      step = 0.052,
      rows = 12,
      pitch = 1.214,
      start = -6.432,
      end = start + rows * pitch,
      rise = step * rows
    H.rise = (_, z) =>
      Math.max(
        0.372 * clamp((-z - 7.631) / 0.756, 0, 1),
        step * clamp((z - start) / pitch + 0.5, 0, rows),
      )
    shell(H, B, F, w, front, top, rise, 0xf0e1bd, 0x723831, 0x492723)
    const cream = 0xeadbbc
    for (const q of sides) {
      for (let j = 0; j < 19; j++) {
        const z = -10.61 + j * 1.207
        B.box(w * q, 4.927, z, 0.055, 5.645, 0.043, 0xc3b698)
        for (let k = 0; k < 3; k++)
          B.box(w * q, 2.742 + k * 1.488, z, 0.102, 0.872, 0.677, 0xe5d8bd)
      }
      B.box(9.365 * q, 5.211, -5.991, 0.49, 1.01, 0.358, black)
      B.box(3.673 * q, 5.166, -10.661, 0.304, 0.96, 0.373, black)
    }
    // White curved acoustic soffit and perimeter wash lights.
    const p = (i, a, h) => [
      a * 9.285 * Math.cos((i * TAU) / 64),
      h,
      0.277 + a * 10.665 * Math.sin((i * TAU) / 64),
    ]
    for (let i = 0; i < 64; i++) {
      const group = (r, h) => [p(i, r, h), p(i + 1, r, h)]
      B.quad(...group(1.01, 6.984), ...group(1.64, 6.984).reverse(), cream)
      B.quad(...group(1.01, 6.984), ...group(1.01, 7.742).reverse(), 0x71665b)
      if (i % 2 === 0) {
        const [x, , z] = p(i, 1.023, 6.899)
        B.col(x, z, 6.82, 6.935, 0.123, light, 214, 12)
      }
    }
    for (let j = -4; j <= 4; j++) {
      const n = Math.floor(4.335 * Math.sqrt(1 - (j / 4.78) ** 2))
      B.box(0, 7.839, 0.277 + j * 2.21, 17.591, 0.061, 0.032, grey)
      for (let i = -n; i <= n; i++) {
        B.col(i * 1.806, 0.277 + j * 2.173, 7.759, 7.883, 0.148, metal, 207, 10)
        B.col(i * 1.806, 0.277 + j * 2.173, 7.718, 7.765, 0.114, light, 201, 10)
      }
    }
    // Ten seats on one side of the aisle and nine on the other, shortening
    // the last two banks next to the exit. 10 × 19 + 17 + 16 = 223.
    B.box(0, rise * 0.5, (11.75 + end) * 0.5, w * 2, rise, 11.75 - end, 0x753a2d, 209)
    for (let j = 0; j < rows; j++) {
      const z = start + (j + 0.5) * pitch,
        h = (j + 1) * step
      B.box(0, h * 0.5, z, w * 2, h, pitch + 0.004, 0x70322b, 209)
      for (const s of sides) {
        const count = (s === 1 ? 10 : 9) - (j >= 10 ? 1 : 0) - (s === 1 && j === 11 ? 1 : 0)
        const tw = 0.752,
          len = count * tw,
          u = s * (0.832 + len * 0.5)
        F.rect(u, z, len, 1.048, 'building')
        B.box(u, h + 0.763, z - 0.308, len, 0.083, 0.493, 0x402e29, 203)
        B.box(u, h + 0.547, z - 0.526, len, 0.399, 0.093, 0x463632, 203)
        for (let m = 0; m < count; m++) {
          const x = s * (0.832 + tw * (m + 0.5))
          B.box(x, h + 0.363, z - 0.294, 0.112, 0.728, 0.345, 0x33282a)
          B.box(x, h + 0.272, z + 0.226, 0.181, 0.46, 0.25, metal)
          B.box(x, h + 0.471, z + 0.17, 0.596, 0.154, 0.454, 0xc3bdac, 210)
          B.box(x, h + 0.69, z + 0.376, 0.622, 0.532, 0.144, 0xd7d4c7, 210)
          B.box(x, h + 0.976, z + 0.374, 0.531, 0.108, 0.137, 0xeeeae1, 210)
          B.box(x, h + 0.926, z + 0.458, 0.082, 0.067, 0.043, 0x422e27)
          B.box(x + 0.329 * s, h + 0.664, z + 0.18, 0.058, 0.056, 0.44, 0x302327)
          H.seats.push([x, z + 0.155, 0, h])
        }
      }
    }
    B.box(0, 0.186, -9.679, 19.627, 0.372, 2.867, 0xb5895f, 203)
    for (let j = 0; j < 3; j++)
      B.box(0, 0.062 * (j + 1), -7.769 - j * 0.25, 19.62, 0.124 * (j + 1), 0.254, 0xcc9e71, 203)
    B.box(0, 3.429, -10.807, 9.477, 5.964, 0.53, 0xe0cbab)
    B.box(0, 3.193, -10.477, 8.339, 3.992, 0.183, 0x4c3d34)
    projector(H, 0, 3.198, -10.371, 8.006)
    const desk = bay({ B, F }, -5.069, -8.991, 0.186)
    desk.box(0, 0.958, 0, 0.943, 1.167, 0.679, dark, 203)
    desk.box(0, 1.596, 0, 1.169, 0.12, 0.862, oak, 203)
    desk.fill(0, 0, 1.138, 0.817)
    desk.rod([0, 1.596, 0], [0, 1.981, -0.155], 0.018, metal)
    badge(B, 0, 5.897, -10.464, 6.593, 0.603, '邵逸夫科学馆　·　演讲厅')
  }

  function theatre(H, B, F) {
    const width = 11.396,
      start = -8.193,
      step = 0.183,
      pitch = 1.555,
      rows = 10,
      rise = step * rows,
      end = start + rows * pitch
    H.rise = (x, z) =>
      Math.max(
        step * clamp((z - start) / pitch + 0.5, 0, rows) + 0.752 * clamp((z - 7.997) / 1.387, 0, 1),
        0.816 * clamp((-z - 9.014) / 1.194, 0, 1),
      )
    shell(H, B, F, width, 14.68, 10.428, rise, 0xcb8c70, 0x716e62, 0x845338)
    B.box(0, rise * 0.5, (11.72 + end) * 0.5, width * 2, rise, 11.72 - end, 0x77736a, 209)
    // A half landing at the back lets a standing visitor see the aisles.
    for (let i = 1; i <= 5; i++) {
      const z = 7.982 + i * 0.277
      B.box(
        0,
        rise + 0.0752 * i,
        (11.604 + z) * 0.5,
        2 * width,
        0.1504 * i,
        11.604 - z,
        0x77736a,
        209,
      )
      B.box(0, rise + 0.1504 * i + 0.01, z + 0.03, 2 * width, 0.016, 0.067, gold, 207)
    }
    for (let i = 0; i < rows; i++) {
      const h = (i + 1) * step,
        z = start + (i + 0.5) * pitch
      B.box(0, h * 0.5, z, 2 * width, h, pitch + 0.008, 0x797369, 209)
      for (const s of sides) {
        B.box(s * 6.447, h + 0.007, z - 0.706, 1.444, 0.024, 0.053, 0xf2cb71, 214)
        B.box(s * 6.447, h - 0.074, z - 0.779, 0.52, 0.09, 0.024, gold, 214)
      }
      function seat(x, z, yaw) {
        const chair = bay({ B, F }, x, z, yaw)
        // Two warm red pads and a hardwood rail on either side of each seat.
        chair.box(0, h + 0.222, 0, 0.156, 0.446, 0.206, metal, 207)
        chair.box(0, h + 0.441, -0.042, 0.553, 0.084, 0.49, oak, 203)
        chair.box(0, h + 0.521, -0.05, 0.547, 0.11, 0.479, 0xc32738, 210)
        chair.box(0, h + 0.773, 0.227, 0.584, 0.592, 0.126, 0x8e2023, 210)
        chair.box(0, h + 0.832, 0.173, 0.513, 0.569, 0.183, red, 210)
        chair.box(0, h + 1.115, 0.208, 0.433, 0.069, 0.111, 0xce3443, 210)
        for (const s of sides) {
          chair.box(s * 0.31, h + 0.461, 0.026, 0.05, 0.551, 0.263, oak, 203)
          chair.box(s * 0.31, h + 0.761, 0.03, 0.067, 0.087, 0.493, 0xd39a5a, 203)
        }
        H.seats.push([x, z, 0, h])
      }
      // The two straight aisles give a continuous path from the back door
      // to both sets of stage steps. The outer banks face the centre screen.
      const n = i < 2 ? 13 : 15
      for (let j = 0; j < n; j++) {
        const x = 0.714 * (j - (n - 1) * 0.5)
        seat(x, z + 0.114 - 0.0112 * x * x, -x * 0.022)
      }
      F.rect(0, z, n * 0.714, 1.064, 'building')
      if (i < 2) {
        B.box(0, h + 0.784, z - 0.396, n * 0.714, 0.078, 0.41, 0x6f3930, 203)
        B.box(0, h + 0.517, z - 0.59, n * 0.714, 0.471, 0.07, 0x845146, 203)
        for (let j = -3; j <= 3; j++)
          B.box(j * 1.454, h + 0.372, z - 0.41, 0.111, 0.74, 0.254, metal)
      }
      if (i < 9)
        for (const s of sides) {
          for (let j = 0; j < 4; j++)
            seat(s * (7.946 + 0.668 * j), z - 0.189 * (j - 1.5), -s * 0.29)
          F.rect(s * 8.931, z, 2.965, 1.161, 'building')
        }
    }
    const wood = 0x8d5641
    for (const s of sides) {
      for (let i = 0; i < 105; i++) {
        const z = -13.927 + i * 0.241
        B.box(s * 11.27, 3.175, z, 0.073, 5.831, 0.093, wood, 203)
      }
      B.box(s * 11.147, 6.138, -1.32, 0.29, 0.298, 24.91, oak)
      B.box(s * 11.037, 6.293, -1.32, 0.18, 0.076, 24.91, light, 214)
      for (let k = 0; k < 5; k++) {
        B.box(s * 5.708, 9.775 - 0.08 * k, -12.73 + k * 4.781, 11.413, 0.217, 4.511, 0xb88874)
        for (let j = 1; j <= 5; j++)
          B.col(
            s * j * 1.915,
            -12.71 + k * 4.781,
            9.583 - 0.08 * k,
            9.697 - 0.08 * k,
            0.134,
            light,
            201,
            10,
          )
      }
      for (let j = 0; j < 9; j++)
        B.box(
          s * (5.549 + j * 0.229),
          4.897,
          -12.126 + 0.079 * (j % 2),
          0.271,
          8.661,
          0.692,
          j % 2 ? 0x38202d : 0x462233,
          210,
        )
      const side = bay({ B }, s * 8.789, -11.989, s * PI * 0.151)
      side.box(0, 4.651, 0, 4.782, 8.841, 0.34, 0xb7755b)
      side.box(0, 4.411, 0.243, 4.263, 2.296, 0.181, black)
      for (let j = 0; j < 4; j++)
        B.box(s * (1.051 + j * 1.432), 0.943, -10.313, 0.821, 0.258, 0.539, black)
      for (let k = 0; k < 4; k++)
        B.box(
          s * 6.83,
          step * 0.56 * (k + 1),
          -9.146 - 0.303 * k,
          2.315,
          0.205 * (k + 1),
          0.307,
          wood,
          203,
        )
    }
    // The centre of the stage is raised. The end steps are the two
    // accessible ways up, with a clear path behind the front monitors.
    F.rect(0, -9.82, 10.788, 0.58, 'building')
    for (let s of sides) F.rect(9.601 * s, -9.82, 3.828, 0.58, 'building')
    B.box(0, 0.409, -12.327, 19.939, 0.819, 4.527, wood, 203)
    B.box(0, 0.842, -12.327, 19.964, 0.038, 4.529, 0xad6f4e, 203)
    B.box(0, 4.611, -14.393, 13.528, 8.592, 0.357, 0x422031)
    B.box(0, 4.153, -14.1, 10.918, 5.297, 0.294, black)
    projector(H, 0, 4.141, -13.916, 10.673)
    for (const s of sides) {
      const side = bay({ B }, s * 8.789, -11.989, s * PI * 0.151)
      const [x, z] = side.point(0, 0.379)
      projector(H, x, 4.411, z, 4.056, -s * PI * 0.151)
    }
    badge(B, 0, 7.561, -13.858, 7.397, 0.623, '永谦学生活动中心　·　小剧场')
  }

  Campus.venues = {
    288874058: {
      key: 'science',
      pitch: -0.06,
      build: science,
      title: '演讲厅',
      hint: '沿中央过道走向讲台，或选择白色座椅就座',
    },
    28728155: {
      key: 'theatre',
      pitch: -0.125,
      build: theatre,
      title: '小剧场',
      hint: '从两侧走道上台，点座椅就座，点任一大屏换页',
    },
  }
})()
