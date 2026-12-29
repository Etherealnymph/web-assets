/* 成均苑 7 幢。Original study and book corner based on the photographs of
   the School of Economics' ground floor, with approximate dimensions. */
;(() => {
  const { PI, vec, rng, tint } = Campus
  const walnut = 0x673f2c,
    leather = 0x3d3734,
    oak = 0xb98046,
    silver = 0xbdb9ad,
    warm = 0xf9de9a,
    black = 0x302f30,
    paper = 0xede3cd
  const colors = [0x307773, 0x8a4640, 0x284458, 0xa38241, 0x31536a, 0x9c9890]
  const sides = [-1, 1]
  function lounge(H, B, F) {
    const mid = 2.783,
      front = -6.127,
      back = 11.693,
      w = 7.718,
      ceiling = 4.366
    const items = [],
      random = rng(5805)
    const box = (...a) => B.box(...a)
    const solid = (u, v, x, z, d = 0) => {
      F.rect(u, v, x, z, 'building')
      if (d) H.deskShade(u, v, x, z, d)
    }
    const seat = (x, z, dir) => {
      solid(x, z, 0.539, 0.628)
      for (const s of sides) {
        for (const t of sides)
          box(x + 0.237 * t, 0.258, z + s * 0.236, 0.054, 0.522, 0.048, walnut, 203)
        box(x + dir * 0.265, 0.744, z + s * 0.236, 0.043, 0.538, 0.042, walnut, 203)
      }
      box(x, 0.466, z, 0.594, 0.132, 0.566, leather, 209)
      box(x + dir * 0.266, 0.791, z, 0.092, 0.475, 0.532, leather, 209)
      box(x + dir * 0.295, 1.013, z, 0.076, 0.044, 0.545, walnut, 203)
    }
    F.rect(0, mid, 2 * w - 0.093, back - front - 0.04, 'paved')
    box(0, -0.106, mid, 2 * w + 0.27, 0.212, back - front + 0.247, 0xbfb295, 202)
    box(0, ceiling + 0.085, mid, 2 * w + 0.29, 0.161, back - front + 0.26, black, 209)
    for (let j = -32; j <= 32; j++)
      box(j * 0.239, ceiling - 0.048, mid, 0.112, 0.199, back - front, 0x222322, 207)
    for (const s of sides) {
      box(w * s, ceiling / 2, mid, 0.14, ceiling + 0.11, back - front, 0xe4ded1)
      box(s * 6.826, ceiling / 2, front, 1.84, ceiling + 0.08, 0.127, 0x857a69, 203)
      box(s * 4.35, ceiling / 2, back, 6.788, ceiling + 0.08, 0.126, 0xe1d4ba)
      box(s * 0.544, 1.293, back - 0.048, 1.097, 2.586, 0.107, 0x364947, 207)
      box(s * 0.119, 1.137, back - 0.157, 0.043, 0.716, 0.09, silver, 207)
      box(s * (w - 0.057), 0.104, mid, 0.067, 0.218, back - front, leather, 203)
      for (let i = 0; i < 5; i++) {
        const x = s * (2.148 + (i % 2) * 2.516)
        B.col(x, -3.353 + i * 3.659, 4.074, 4.322, 0.103, paper, 201, 12)
        box(x, 4.078, -4.137 + i * 3.659, 1.528, 0.047, 0.323, paper, 201)
      }
    }
    box(0, 3.479, back, 2.216, 1.834, 0.12, 0xe1d4ba)
    box(0, 2.765, back - 0.082, 2.216, 0.301, 0.088, 0x2c504d)
    B.sign('出口    EXIT', 0, 2.767, back - 0.142, 1.86, 0.207, PI, '#fff7d4')
    // The high windows face the west court, down to the ground floor.
    box(0, 0.23, front, 12.127, 0.462, 0.164, 0x5d5246, 207)
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.482
      box(x, 2.184, front, i % 2 ? 0.058 : 0.148, ceiling, 0.161, black, 207)
      if (Math.abs(i) === 2) box(x, 2.184, front + 0.121, 0.453, ceiling, 0.339, 0x8d5544, 220)
    }
    for (const y of [0.445, 1.457, 3.548]) box(0, y, front, 12.273, 0.072, 0.174, black, 207)
    // Striped timber feature wall with a backlit tablet and pottery ledges.
    for (let i = 0; i < 27; i++) {
      const y = 0.081 + i * 0.159
      box(-7.514, y, 0.149, 0.143, 0.151, 11.924, tint(0x746556, 0.72 + 0.61 * random()), 203)
    }
    box(-7.372, 2.354, 0.207, 0.108, 1.716, 3.524, walnut, 203)
    box(-7.31, 2.354, 0.207, 0.056, 1.613, 3.429, 0xecd4a5, 214)
    const left = (s, y, z, w, h, c) => B.sign(s, -7.253, y, z, w, h, -PI / 2, c)
    left('经 世 济 民', 2.357, 0.197, 2.892, 0.721, '#473423')
    left('浙 江 大 学 经 济 学 院', 3.725, 0.174, 6.103, 0.382, '#f3ede4')
    left('SCHOOL OF ECONOMICS', 1.182, 0.147, 3.344, 0.218, '#e6dac1')
    for (const s of sides)
      for (let j = 0; j < 3; j++) {
        const z = 0.16 + s * (3.648 + (j % 2) * 0.801),
          y = 1.048 + j * 0.827
        box(-7.224, y, z, 0.511, 0.091, 2.588, oak, 203)
        box(-7.104, y - 0.057, z, 0.127, 0.031, 2.375, warm, 214)
        for (let n = -1; n <= 1; n++) {
          const a = z + n * 0.636,
            h = y + 0.048,
            r = 0.063 + 0.045 * random()
          const c = [0xa3a694, 0xc18944, 0xd6c6a3][(n + j + 1) % 3]
          B.col(-7.231, a, h, h + 0.191, 0.063, c, 207, 9, r)
          B.col(-7.231, a, h + 0.191, h + 0.267, r, c, 207, 9, 0.047)
          B.col(-7.231, a, h + 0.267, h + 0.307, 0.048, c, 207, 9, 0.054)
        }
      }
    solid(-7.379, 0.22, 0.646, 11.857)
    // Six writing desks face the displayed collection. One book instance
    // per chair can be selected from the aisle or via the keyboard.
    for (let i = 0; i < 3; i++) {
      const x = -5.974 + i * 1.964
      for (const z of [-2.467, 2.396]) {
        solid(x, z, 0.777, 4.045, 0.289)
        box(x, 0.738, z, 0.814, 0.076, 4.043, walnut, 203)
        box(x - 0.334, 0.39, z, 0.084, 0.677, 4.019, walnut, 203)
        for (const t of sides) box(x, 0.358, z + t * 1.979, 0.792, 0.728, 0.071, walnut, 203)
        for (let j = -1; j <= 1; j++) {
          const p = z + j * 1.351
          items.push([x, p, 0, -PI * 0.5])
          seat(x + 0.751, p, 1)
        }
      }
    }
    // A low display strip continues the long wall towards the bookshelves.
    for (let i = 0; i < 4; i++) {
      const z = -4.553 + i * 1.954
      box(7.593, 2.361, z, 0.073, 1.688, 1.267, walnut, 203)
      box(7.542, 2.361, z, 0.024, 1.602, 1.179, paper, 202)
      const color = colors[i % 3]
      box(7.524, 2.546, z, 0.02, 0.08, 0.892, color)
      for (let j = 0; j < 5; j++) {
        const h = 0.162 + 0.458 * random()
        box(
          7.516,
          1.763 + h / 2,
          z - 0.369 + j * 0.184,
          0.022,
          h,
          0.112,
          tint(color, 0.813 + j * 0.081),
        )
      }
      B.sign(['研读', '观察', '比较', '讨论'][i], 7.502, 2.797, z, 0.596, 0.218, PI / 2, '#413830')
      box(7.386, 3.626, z, 0.298, 0.076, 1.169, black, 207)
      box(7.357, 3.584, z, 0.209, 0.021, 1.057, paper, 201)
    }
    // Lit open stacks in the adjoining reading corner.
    for (let i = 0; i < 5; i++) {
      const x = 7.249,
        z = 3.881 + i * 1.481
      solid(x, z, 0.687, 1.481)
      box(x + 0.206, 1.817, z, 0.133, 3.635, 1.476, walnut, 203)
      box(x, 1.821, z - 0.724, 0.567, 3.622, 0.072, oak, 203)
      for (let j = 0; j < 8; j++) {
        const y = 0.157 + 0.46 * j
        box(x, y, z, 0.566, 0.066, 1.48, oak, 203)
        if (j > 0) box(x - 0.217, y - 0.037, z, 0.027, 0.019, 1.319, warm, 214)
        for (let k = 0; k < 13; k++) {
          if (j === 7 || random() < 0.122) continue
          const h = 0.251 + random() * 0.142,
            u = z - 0.637 + k * 0.104
          box(
            x - 0.088,
            y + 0.036 + h / 2,
            u,
            0.291,
            h,
            0.095,
            colors[(i + j + Math.floor(k / 3)) % 6],
            203,
          )
          box(x - 0.236, y + 0.136, u, 0.009, 0.022, 0.084, paper, 207)
        }
      }
    }
    box(7.206, 1.799, 10.621, 0.614, 3.636, 0.085, oak, 203)
    box(7.17, 3.741, 6.873, 0.493, 0.42, 7.513, 0x354747)
    B.sign('读 书 角', 6.903, 3.744, 6.877, 2.149, 0.288, PI / 2, '#f7e6c6')
    const reading = (x, z, t) => {
      solid(x, z, 0.824, 1.552, 0.247)
      box(x, 0.743, z, 0.852, 0.059, 1.563, oak, 203)
      B.col(x, z, 0, 0.719, 0.094, black, 207)
      B.col(x, z, 0.002, 0.056, 0.337, black, 207, 16)
      items.push([x, z, 0, (t * PI) / 2])
      seat(x - 0.751 * t, z, -t)
    }
    reading(2.059, -3.878, 1)
    reading(5.714, -3.878, 1)
    reading(2.395, 1.291, 1)
    reading(5.923, 1.291, 1)
    reading(2.912, 4.862, -1)
    reading(5.997, 8.327, 1)
    for (const [x, z] of [
      [0.241, -5.292],
      [6.933, -4.574],
      [-6.648, 6.313],
      [6.91, 2.523],
    ]) {
      solid(x, z, 0.629, 0.628)
      B.col(x, z, 0.004, 0.584, 0.197, 0xbca989, 202, 12, 0.287)
      for (let j = 0; j < 13; j++) {
        const a = j * 2.401,
          p = vec(x + 0.317 * Math.cos(a), 0.919 + random() * 0.871, z + 0.311 * Math.sin(a))
        B.tube(vec(x, 0.532, z), p, 0.016, 0x525c30, 0, 5)
        B.ball(p.x, p.y, p.z, 0.134, 0.287, 0.112, j % 2 ? 0x566c3b : 0x3c602e, 0, 6, 4)
      }
    }
    H.mountBooks(B, items)
  }
  Campus.libraries.成均苑7幢 = {
    key: 'economics',
    caption: '经济学院 · 一楼研学空间',
    bounds: [-8.1, -6.9, 8.1, 12.23],
    pitch: -0.018,
    streetWindow: {
      offset: -8.996,
      depth: -6.194,
      turn: PI / 2,
      level: 0.177,
      face: -6.127,
      trim: 0.422,
    },
    hint: '左侧长桌朝向展陈墙，右侧是读书角。点击摊开的书入座，按 L 翻页',
    build: lounge,
  }
})()
