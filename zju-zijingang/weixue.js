/* 惟学长廊 · west teaching area, Zhejiang University.
   The eastern bridge span uses OSM way 306107355. The lounges, the two
   stairs and the links into the teaching wings are interpretive, not a
   measured plan. Both approaches share one continuous 3D space. */
;(() => {
  const { Ground, PI, vec, tint, rng, bay } = Campus
  const ends = ['西一教学楼', '西二教学楼']
  const stone = 0xe8e1ce,
    white = 0xf8f5eb,
    oak = 0xd4a267,
    maple = 0xe5bd8c,
    clay = 0xa36746,
    bronze = 0x805944,
    ink = 0x344340,
    ink2 = 0x516562,
    leaf = 0x8d9e49,
    moss = 0x556d43,
    sand = 0xdfca9f,
    steel = 0x657473,
    blue = 0x276578,
    caramel = 0xb87144,
    plaster = 0xefe9da,
    shadow = 0x433d34,
    angles = [-1, 1]
  const first = 4.54,
    rise = 3.96,
    turn = -0.01306,
    n = 2.64,
    s = -26.802,
    front = 11.72,
    back = s - 9.08,
    left = -6.92,
    right = 10.472
  const bounds = [left - 0.8, back - 0.9, right + 0.9, front + 0.8]
  const shared = {
    x: 518.314,
    z: 59.4,
    angle: PI - turn,
    level: first,
    side: -1,
    trim: 2.834,
  }
  function weixueBridge(ctx, id) {
    if (id !== 306107355) return false
    const { B } = ctx,
      len = n - s,
      b = bay(ctx, 518.472, 71.481, turn)
    const d = len / 18
    B.layer('solid', 650)
    // Glazed study rooms above a public covered path and planted courts.
    b.plane(0, 0.134, 0, 5.562, len + 0.09, 0xbeb5a0)
    for (const a of angles) {
      // Five equal spans keep a clear transverse route through the middle.
      for (let j = 0; j <= 5; j++) {
        const z = ((j - 2.5) * (len - 0.95)) / 5
        b.box(a * 2.005, first / 2, z, 0.391, first, 0.441, stone)
        b.box(a * 2.005, 0.524, z, 0.49, 1.05, 0.571, 0x9a9786, 25)
        b.fill(a * 2.005, z, 0.559, 0.636)
      }
      for (const y of [first, first + rise]) {
        b.box(a * 2.25, y + 1.789, 0, 0.209, 3.541, len, 0x59808a, 31)
        b.box(a * 2.34, y + 0.261, 0, 0.147, 0.56, len, 0x526163, 26)
        for (let j = 0; j <= 18; j++) {
          const z = -len / 2 + d * j
          b.box(
            a * 2.402,
            y + 1.723,
            z,
            j % 3 ? 0.098 : 0.172,
            3.697,
            j % 3 ? 0.073 : 0.191,
            ink,
            26,
          )
          if (j === 18) break
          const lit = (j + (y > first ? 2 : 0)) % 4 === 1
          b.box(
            a * 2.377,
            y + 3.047,
            z + d * 0.5,
            0.083,
            0.058,
            1.492,
            lit ? 0xffdaa0 : 0xe4e3cd,
            lit ? 98 : 26,
          )
          if (lit) {
            b.box(a * 2.428, y + 0.52, z + d * 0.5, 0.19, 0.31, 1.237, 0x8c7561)
            for (let q = -1; q <= 1; q++) {
              const p = b.xyz(a * 2.456, y + 0.813, z + d * 0.5 + q * 0.31)
              B.ball(...p, 0.28, 0.234, 0.248, q ? moss : leaf, 3, 7, 4)
            }
          }
        }
        b.box(a * 2.419, y + 2.742, 0, 0.119, 0.076, len, ink, 26)
        b.box(a * 2.405, y + 0.987, 0, 0.095, 0.065, len, ink, 26)
      }
      b.sign(
        '惟 学 长 廊',
        a * 2.569,
        first + rise - 0.193,
        0,
        2.31,
        0.32,
        '#fdedc2',
        '#245c60',
        (-a * PI) / 2,
      )
      b.box(a * 2.165, first - 0.433, 0, 0.654, 0.288, len, stone)
    }
    for (let i = 0; i < 3; i++) {
      b.box(0, first + i * rise - 0.173, 0, 5.104, 0.346, len + 0.184, stone)
      b.box(0, first + i * rise - 0.028, 0, 5.228, 0.076, len + 0.198, steel, 26)
    }
    for (let j = 0; j <= 5; j++) {
      const z = ((j - 2.5) * (len - 0.95)) / 5
      if (j < 5) b.box(0, first - 0.412, z + (len - 0.95) / 10, 0.24, 0.079, 1.515, 0xffeed2, 98)
      b.box(0, first - 0.343, z, 3.944, 0.345, 0.241, stone)
    }
    return true
  }

  // This side door is on the right of the foyer, before the reading room.
  const portal = Campus.sideRoom('惟学长廊', '2 F   惟 学 长 廊')
  function gallery(H, B, lower) {
    const upper = new Ground(bounds, 16),
      books = [],
      rand = rng(20211210),
      stepCount = 22
    const k = 1024 / 48
    const { contact, finishContacts } = H.contactMap([lower, upper], k, 8 * k, 36 * k, [
      [7.4, 0.61],
      [2.77, 0.47],
      [0.83, 0.27],
    ])
    const box = (...args) => B.box(...args),
      wire = (a, b, r = 0.024, c = ink, k = 0) =>
        B.tube(vec(...a), vec(...b), r, c, k, 7, r, false),
      txt = (title, x, y, z, w, h, a = 0, color = '#224c46', bg = '') =>
        B.sign(title, x, y, z, w, h, a, color, bg, 'sans')
    const span = (x1, x2, z1, z2, y, h, c, id = 0) =>
      box((x1 + x2) / 2, y, (z1 + z2) / 2, x2 - x1, h, z2 - z1, c, id)
    function fill(f, x1, x2, z1, z2, tag = 'building') {
      f.rect((x1 + x2) / 2, (z1 + z2) / 2, x2 - x1, z2 - z1, tag)
    }
    function plant(x, y, z, k = 1, f = null) {
      B.col(x, z, y, y + 0.423 * k, 0.177 * k, maple, 203, 12, 0.236 * k)
      B.col(x, z, y + 0.405 * k, y + 0.452 * k, 0.249 * k, white, 0, 12)
      B.col(x, z, y + 0.452 * k, y + 0.468 * k, 0.219 * k, shadow, 0, 12)
      for (let j = 0; j < 11; j++) {
        const a = j * 2.397,
          h = 0.611 + 0.646 * rand(),
          r = 0.164 + rand() * 0.167
        const p = [x + Math.sin(a) * r * k, y + h * k, z + Math.cos(a) * r * k]
        wire([x, y + 0.426 * k, z], p, 0.009 * k, moss)
        B.ball(...p, 0.089 * k, 0.203 * k, 0.091 * k, [leaf, 0x547339, 0x3b674c][j % 3], 0, 6, 4)
      }
      if (f) f.rect(x, z, 0.486 * k, 0.486 * k, 'building')
      if (f) contact(f, x, z, 0.506 * k, 0.506 * k)
    }
    function shelf(f, y, z, q) {
      const x = -4.535
      f.rect(x, z, 4.438, 0.545, 'building')
      contact(f, x, z, 4.477, 0.611)
      box(x, y + 1.432, z + 0.19 * q, 4.388, 2.847, 0.081, bronze, 203)
      for (let j = 0; j <= 5; j++) box(x, y + 0.118 + j * 0.538, z, 4.473, 0.057, 0.491, oak, 203)
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 4; j++) {
          const X = x + (j - 1.5) * 1.091,
            Y = y + 0.141 + 0.538 * i
          box(X - 0.544, Y + 0.236, z, 0.054, 0.533, 0.463, oak, 203)
          if ((i + j) % 4 === 1 || (i === 2 && j === 1)) {
            box(X, Y + 0.246, z - 0.214 * q, 1.009, 0.472, 0.069, white)
            box(X + 0.362, Y + 0.249, z - 0.258 * q, 0.114, 0.026, 0.035, steel)
          } else if ((i * 2 + j) % 3 === 1) {
            for (let k = 0; k < 6; k++) {
              const h = 0.19 + rand() * 0.192
              box(
                X - 0.33 + k * 0.079,
                Y + h * 0.5,
                z - 0.071 * q,
                0.069,
                h,
                0.256,
                [clay, blue, white, sand, ink2][(k + j) % 5],
              )
            }
          }
        }
      }
      box(x + 2.176, y + 1.462, z, 0.051, 2.728, 0.479, oak, 203)
    }
    function socket(x, y, z, q, a = 0) {
      const b = bay({ B }, x, z, a)
      b.box(0, y, 0, 0.062, 0.152, 0.389, white)
      for (const k of [-1, 0, 1]) {
        const Z = 0.115 * k
        for (const i of angles) {
          b.box(q * 0.033, y + 0.034, Z + i * 0.021, 0.014, 0.028, 0.008, ink)
          b.box(q * 0.033, y - 0.032, Z + i * 0.02, 0.014, 0.027, 0.01, ink)
        }
        b.box(q * 0.033, y - 0.009, Z, 0.016, 0.012, 0.009, ink)
      }
    }
    function chair(f, x, y, z, a, c = ink2, soft = false) {
      const b = bay({ B }, x, z, a)
      if (!soft) {
        for (const q of angles)
          for (const t of angles) b.box(q * 0.203, y + 0.229, t * 0.188, 0.043, 0.428, 0.044, ink)
        b.box(0, y + 0.46, 0, 0.493, 0.092, 0.489, c, 210)
        for (const q of angles) b.box(q * 0.207, y + 0.676, 0.213, 0.034, 0.481, 0.047, ink)
        b.box(0, y + 0.866, 0.221, 0.503, 0.281, 0.067, c, 210)
      }
      f.rect(x, z, 0.584, 0.565, 'building')
      contact(f, x, z, 0.557, 0.546, 0.564)
    }
    function reader(f, x, y, z, a, c, soft = false) {
      const cx = x - 0.751 * Math.sin(a),
        cz = z + 0.751 * Math.cos(a)
      books.push([x, z, y, a])
      chair(f, cx, y, cz, a, c, soft)
    }
    function curved(f, y, z, q) {
      const x = -4.212
      B.col(x, z, y + 0.014, y + 0.097, 0.447, shadow, 0, 20)
      B.col(x, z, y + 0.019, y + 0.746, 0.139, steel, 0, 14)
      B.col(x, z, y + 0.711, y + 0.772, 1.026, white, 0, 42)
      f.rect(x, z, 1.893, 1.893, 'building')
      contact(f, x, z, 1.55, 1.55, 0.394)
      contact(f, x, z, 0.709, 0.709, 0.89)
      const base = q === 1 ? 0 : PI
      for (let i = -8; i <= 8; i++) {
        const a = base + i * 0.181
        const b = bay({ B }, x, z, a)
        b.box(0, y + 0.204, 1.411, 0.328, 0.397, 0.663, maple, 203)
        b.box(0, y + 0.443, 1.409, 0.319, 0.124, 0.646, leaf, 210)
        b.box(0, y + 0.853, 1.749, 0.341, 0.891, 0.151, moss, 210)
        b.box(0, y + 1.288, 1.748, 0.342, 0.058, 0.152, leaf, 210)
        const [u, v] = b.point(0, 1.483)
        f.rect(u, v, 0.62, 0.64, 'building')
        contact(f, u, v, 0.472, 0.728, 0.8)
      }
      for (const a of [base - 1.138, base, base + 1.138]) {
        const ux = -Math.sin(a),
          uz = Math.cos(a)
        reader(f, x + ux * 0.664, y, z + uz * 0.664, a, leaf, true)
      }
      reader(f, x, y, z - q * 0.67, base + PI, ink)
      B.col(x, z, y + 0.771, y + 0.82, 0.226, clay, 0, 12)
      B.col(x, z, y + 0.82, y + 0.986, 0.074, white)
    }
    function table(f, y, x, z) {
      // Back-to-back tables under a single light with a power rail.
      const b = bay({ B }, x, z, PI / 2)
      b.box(0, y + 0.729, 0, 1.928, 0.089, 3.377, maple, 203)
      for (const a of angles) {
        for (const t of angles)
          b.box(0.786 * t, y + 0.346, a * 1.549, 0.114, 0.696, 0.107, oak, 203)
        for (let j = -1; j <= 1; j++) {
          const X = x + j * 1.088
          reader(f, X, y, z + 0.494 * a, a > 0 ? 0 : PI, ink2)
          socket(X, y + 0.995, z + a * 0.055, a, PI / 2)
        }
        b.box(0, y + 1.417, a * 1.596, 0.064, 1.327, 0.064, ink)
      }
      b.box(0, y + 0.938, 0, 0.074, 0.322, 3.247, ink)
      b.box(0, y + 2.025, 0, 0.173, 0.077, 3.309, ink)
      b.box(0, y + 1.969, 0, 0.118, 0.039, 3.184, white, 201)
      f.rect(x, z, 3.452, 2.539, 'building')
      contact(f, x, z, 3.355, 1.946, 0.64)
    }
    function windows(f, y) {
      const half = (s + n) * 0.5,
        span = n - s
      box(-2.363, y + 0.123, half, 0.17, 0.248, span, ink2)
      box(-2.356, y + 3.479, half, 0.187, 0.452, span, plaster)
      for (let j = 0; j <= 18; j++) {
        const z = n - (j * span) / 18
        box(-2.361, y + 1.844, z, j % 3 ? 0.102 : 0.163, 3.61, j % 3 ? 0.068 : 0.147, ink)
      }
      for (let t of [0.334, 1.042, 2.736, 3.289]) box(-2.356, y + t, half, 0.123, 0.068, span, ink)
      for (let j = 0; j < 6; j++) {
        const z = n - ((j + 0.5) * span) / 6
        box(-1.889, y + 0.736, z, 0.785, 0.077, 3.784, maple, 203)
        box(-2.21, y + 0.931, z, 0.121, 0.312, 3.67, white)
        f.rect(-1.7, z, 1.353, 3.793, 'building')
        contact(f, -1.917, z, 0.741, 3.837, 0.68)
        for (const t of angles) box(-1.928, y + 0.372, z + t * 1.74, 0.716, 0.712, 0.084, ink2)
        for (let i = -1; i <= 1; i++) {
          const Z = z + 1.207 * i
          reader(f, -1.801, y, Z, -PI / 2, leaf)
          socket(-2.147, y + 0.948, Z, 1)
          if (i !== 1) {
            box(-1.828, y + 1.033, Z + 0.603, 0.83, 0.601, 0.042, 0xa6bcb8, 207)
            box(-1.829, y + 0.785, Z + 0.604, 0.842, 0.062, 0.06, ink2)
          }
        }
        if (j < 5) plant(-1.856, y, z - span / 12, 0.982, f)
      }
    }

    // Original illustrated placards on the two culture walls. The same
    // stop number links a placard, a page in the book and its walking map.
    function culture(y, index, z) {
      const { T } = Campus
      const [stop, caption, category] = [
        [101, '玻璃顶下的校园步道', '东教漫步'],
        [23, '走到看台的最高一排', '水上剧场'],
        [106, '沿蓝色浮桥走向水面', '启真湖畔'],
        [108, '隔着树影寻找黑天鹅', '湖心小岛'],
        [107, '从桥上望向两侧水岸', '阳明桥'],
        [109, '在展厅认识岩石和地层', '海纳苑'],
        [4, '在博物馆里读一本书', '艺术考古'],
        [103, '穿过校门后的层层廊架', '求是书院'],
        [9, '从石阶拾级而上', '图书馆'],
        [117, '绕过月洞门，走进书屋', '古籍南院'],
      ][index]
      const panel = Campus.canvas(576, 284),
        g = panel.getContext('2d')
      const dark = ['#285553', '#914835', '#275869', '#544464', '#3f5746'][index % 5]
      const cream = '#fff6e5',
        accent = ['#e3bd83', '#ffda90', '#89d4c5', '#dbc9bc', '#b4cca4'][index % 5]
      g.fillStyle = dark
      g.fillRect(0, 0, 576, 284)
      g.fillStyle = accent
      g.font = 'bold 20px "Microsoft YaHei", sans-serif'
      g.fillText('紫金港   /   ' + String(index + 1).padStart(2, '0'), 32, 44)
      g.fillStyle = cream
      g.font = 'bold 43px "Microsoft YaHei", sans-serif'
      g.fillText(category, 30, 119)
      g.font = '22px "Microsoft YaHei", sans-serif'
      g.fillText(caption, 32, 162, 272)
      g.font = '17px "Microsoft YaHei", sans-serif'
      g.fillText('轻触展板　坐下翻阅导览', 32, 244)
      g.strokeStyle = accent
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(32, 199)
      g.lineTo(248, 199)
      g.stroke()
      const arc = (x, z, r, c) => {
        g.beginPath()
        g.arc(x, z, r, 0, 2 * PI)
        g.fillStyle = c
        g.fill()
      }
      // The medallion marks the actual stop on the campus rail, not a
      // photograph of a student's transcript, notebook or personal data.
      const t = H.site,
        pt = t.chapters.concat(t.places)[stop]
      const coords = ([, , , , x, z]) => [442 + x * 0.095, 153 + z * 0.089]
      arc(442, 146, 116, cream)
      g.save()
      g.clip()
      g.beginPath()
      for (const o of t.chapters) g.lineTo(...coords(o))
      g.closePath()
      g.strokeStyle = dark
      g.lineWidth = 4
      g.stroke()
      for (const o of t.chapters) arc(...coords(o), 3.2, dark)
      const [x, u] = coords(pt)
      arc(x, u, 16, dark)
      arc(x, u, 11, accent)
      arc(x, u, 4, cream)
      g.restore()
      const texture = new T.CanvasTexture(panel)
      texture.colorSpace = T.SRGBColorSpace
      texture.anisotropy = 4
      const face = new T.Mesh(
        new T.PlaneGeometry(3.176, 1.566),
        new T.MeshBasicMaterial({ map: texture }),
      )
      face.rotation.y = -PI / 2
      face.position.set(2.171, y + 1.806, z)
      face.userData = { kind: 'issue', issue: stop, level: y }
      H.scene.add(face)
      box(2.246, y + 1.804, z, 0.14, 1.683, 3.296, oak, 203)
      box(2.184, y + 2.768, z, 0.248, 0.061, 3.482, bronze)
      box(2.126, y + 2.734, z, 0.127, 0.036, 3.37, white, 201)
      box(1.997, y + 0.236, z, 0.67, 0.447, 2.947, oak, 203)
      box(1.982, y + 0.487, z, 0.69, 0.1, 2.949, index % 2 ? moss : leaf, 210)
    }
    function bridge(f, y) {
      const half = 0.5 * (n + s),
        span = n - s
      f.rect(0, half, 4.698, span + 0.246, 'paved')
      box(0, y - 0.106, half, 4.91, 0.212, span, maple, 236)
      box(0, y + rise - 0.226, half, 4.898, 0.081, span, stone, 208)
      box(2.406, y + 1.85, half, 0.177, 3.726, span, plaster)
      box(2.291, y + 0.081, half, 0.111, 0.162, span, bronze)
      for (let j = 0; j < 5; j++) {
        const z = n - ((j + 0.5) * span) / 5
        culture(y, (y ? 5 : 0) + j, z)
        f.rect(1.975, z, 0.739, 3.01, 'building')
        contact(f, 1.984, z, 0.766, 3.015)
        if (j < 4) {
          const Z = z - span / 10
          plant(1.816, y, Z, 1.086, f)
          for (let k = -5; k <= 5; k++)
            box(2.269, y + 1.852, Z + k * 0.137, 0.095, 3.676, 0.081, oak, 203)
        }
      }
      windows(f, y)
      for (let j = 0; j < 12; j++) {
        const z = n - ((j + 0.5) * span) / 12
        box(-1.095, y + 3.661, z, 0.46, 0.063, 2.384, white, 201)
        box(1.467, y + 3.656, z, 0.182, 0.082, 2.394, white, 201)
        if (j % 2 === 0) box(0, y + 3.488, z + span / 24, 4.652, 0.332, 0.162, white)
      }
    }
    const foot = 2.063,
      top = 8.494,
      stairWidth = 2.206
    const ramps = [8.771, back + 2.949]
    function rail(x1, z1, y1, x2, z2, y2) {
      const count = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 0.663)
      for (let j = 0; j <= count; j++) {
        const t = j / count,
          x = x1 + t * (x2 - x1),
          z = z1 + t * (z2 - z1),
          y = y1 + (y2 - y1) * t
        box(x, y + 0.486, z, 0.043, 1.021, 0.04, steel)
      }
      for (const y of [0.232, 0.678, 1.015])
        wire([x1, y1 + y, z1], [x2, y2 + y, z2], y > 1 ? 0.043 : 0.018, y > 1 ? bronze : ink2)
    }
    function steps(z) {
      const run = (top - foot) / stepCount
      for (let j = 0; j < stepCount; j++) {
        const x = foot + run * (j + 0.5),
          y = (rise * (j + 1)) / stepCount
        box(x, y * 0.5, z, run + 0.003, y, stairWidth, stone)
        box(x, y - 0.035, z, run + 0.016, 0.071, stairWidth + 0.016, oak, 203)
        box(
          x - run * 0.472,
          y - 0.043,
          z,
          0.025,
          0.042,
          stairWidth - 0.072,
          j % 4 === 0 ? white : ink2,
          j % 4 === 0 ? 213 : 0,
        )
      }
      for (const a of angles) {
        const v = z + stairWidth * 0.5 * a
        rail(foot, v, 0.061, top, v, rise + 0.042)
        rail(foot, v, rise, top, v, rise)
      }
      rail(foot, z - stairWidth / 2, rise, foot, z + stairWidth / 2, rise)
      // Stay on the stairs until reaching the opposite landing. Only the
      // rails block each level, so the same flight works in both directions.
      lower.rect((right + top) * 0.5, z, right - top + 0.109, stairWidth, 'building')
      box((right + top) / 2, 1.926, z, right - top, 3.87, stairWidth, plaster)
      for (const [x, y, label] of [
        [foot + 0.02, 3.202, '上 楼   /   3 F'],
        [top + 0.104, rise + 3.076, '下 楼   /   2 F'],
      ]) {
        const a = x < 5 ? PI / 2 : -PI / 2
        box(x, y, z, 0.097, 0.431, 2.016, moss)
        txt(label, x + (x < 5 ? -0.053 : 0.053), y, z, 1.743, 0.266, a, '#ffffff')
      }
      box(right - 0.14, rise + 1.56, z, 0.09, 1.95, 1.291, oak, 203)
      txt('3', right - 0.194, rise + 1.703, z, 0.631, 1.131, PI / 2)
      txt('惟 学 长 廊', right - 0.196, rise + 0.936, z, 0.992, 0.187, PI / 2)
    }

    function landing(f, y, q) {
      const edge = q === 1 ? n : s,
        end = q === 1 ? front : back
      const start = Math.min(edge, end),
        stop = Math.max(edge, end)
      const stair = ramps[q === 1 ? 0 : 1],
        lo = stair - stairWidth / 2,
        hi = stair + stairWidth / 2
      function deck(l, r, a, b) {
        span(l, r, a, b, y - 0.106, 0.212, maple, 236)
        if (y) span(l, r, a, b, y - 0.231, 0.078, stone, 208)
      }
      fill(f, left, right, start - 0.048, stop + 0.048, 'paved')
      if (y) {
        deck(left, foot, start, stop)
        deck(foot, top, start, lo)
        deck(foot, top, hi, stop)
        deck(top, right, start, stop)
        span(left, right, start, stop, 2 * rise - 0.246, 0.244, stone, 208)
      } else deck(left, right, start, stop)

      // Only the ground-facing classrooms have side doors. The floor
      // above them has a continuous balustrade and its own landings.
      for (const X of [left, right]) {
        box(X, y + 1.876, (start + stop) / 2, 0.184, 3.792, stop - start, plaster)
        box(
          X + (X < 0 ? 0.092 : -0.092),
          y + 0.071,
          (start + stop) / 2,
          0.116,
          0.142,
          stop - start,
          bronze,
        )
        f.rect(X, (start + stop) * 0.5, 0.196, stop - start, 'building')
        contact(f, X, (start + stop) * 0.5, 0.336, stop - start)
      }
      for (const [l, r] of [
        [left, -2.416],
        [2.416, right],
      ]) {
        box((l + r) / 2, y + 1.901, edge, r - l, 3.806, 0.181, plaster)
        f.rect((l + r) / 2, edge, r - l, 0.212, 'building')
        contact(f, (l + r) / 2, edge, r - l, 0.329)
      }
      box(0, y + 3.305, edge, 4.84, 0.863, 0.185, oak, 203)
      for (const a of angles) {
        box(a * 2.377, y + 1.443, edge, 0.171, 2.882, 0.264, bronze, 203)
        box(0, y + 3.27, edge + a * 0.116, 3.536, 0.612, 0.067, blue)
        const label = (y ? '3 F' : '2 F') + '   惟 学 长 廊'
        txt(label, 0, y + 3.279, edge + a * 0.154, 2.947, 0.36, a === 1 ? 0 : PI, '#fff5df')
      }
      box((left + right) / 2, y + 1.888, end, right - left, 3.784, 0.176, plaster)
      f.rect((left + right) * 0.5, end, right - left, 0.19, 'building')
      contact(f, (left + right) * 0.5, end, right - left, 0.295)
      const name = q === 1 ? '西 一 教 学 楼' : '西 二 教 学 楼'
      if (!y) {
        for (const a of angles) {
          box(a * 0.592, 1.367, end - q * 0.132, 1.13, 2.736, 0.097, clay, 203)
          box(a * 0.596, 1.592, end - q * 0.198, 0.904, 1.518, 0.065, 0x5d7069, 207)
          box(a * 0.143, 1.295, end - q * 0.263, 0.049, 0.627, 0.091, steel)
        }
      } else {
        for (let j = -7; j <= 7; j++)
          box(j * 0.167, y + 1.715, end - q * 0.133, 0.11, 3.44, 0.115, oak, 203)
        txt(
          '请从楼梯下至二楼',
          0,
          y + 1.784,
          end - q * 0.228,
          2.282,
          0.367,
          q === 1 ? PI : 0,
          '#fff5dc',
          '#4c6143',
        )
      }
      box(0, y + 3.053, end - q * 0.192, 3.379, 0.512, 0.148, blue)
      txt(name, 0, y + 3.064, end - q * 0.272, 2.64, 0.305, q === 1 ? PI : 0, '#fff5df')
      shelf(f, y, end - q * 0.417, q)
      curved(f, y, edge + q * 4.33, q)
      table(f, y, 6.203, edge + q * 1.929)
      // Keep the cross-aisle between the shared table and stairs open.
      const z = edge + q * 1.844
      box(3.157, y + 0.568, z, 0.689, 1.116, 2.97, oak, 203)
      box(3.157, y + 1.168, z, 0.752, 0.299, 3.032, maple, 203)
      for (let j = -2; j <= 2; j++) plant(3.157, y + 1.299, z + j * 0.57, 0.554)
      f.rect(3.157, z, 0.776, 3.092, 'building')
      contact(f, 3.157, z, 0.748, 3.125)
      plant(-6.129, y, edge + q * 0.961, 1.442, f)
      plant(9.834, y, edge + q * 1.128, 1.215, f)
      // Full-height patterned glass at the inner face of the two lounges.
      for (let i = 0; i < 4; i++) {
        const Z = edge + q * (1.546 + 1.966 * i)
        box(left + 0.134, y + 1.869, Z, 0.059, 3.515, 1.94, 0xa5c2bb, 235)
        box(left + 0.191, y + 1.873, Z + q * 0.959, 0.108, 3.561, 0.081, ink2)
        box(left + 0.173, y + 2.85, Z, 0.098, 0.058, 1.959, ink2)
      }
      for (const X of [-5.236, -1.094, 1.316, 4.175, 7.82]) {
        const cut = X > foot && !y
        const a = cut ? edge + q * 0.082 : start + 0.456,
          b = cut ? edge + q * 4.632 : stop - 0.456
        box(X, y + 3.618, (a + b) / 2, 0.397, 0.058, Math.abs(b - a), white, 201)
      }
      if (!y) steps(stair)
    }

    for (const [f, y] of [
      [lower, 0],
      [upper, rise],
    ]) {
      bridge(f, y)
      for (const q of angles) landing(f, y, q)
    }
    // Draw the rails on the walk masks after finishing both decks.
    for (const z of ramps) {
      for (const f of [lower, upper]) {
        for (const a of angles)
          f.rect((foot + top) / 2, z + (a * stairWidth) / 2, top - foot + 0.084, 0.126, 'building')
      }
      upper.rect(foot, z, 0.164, stairWidth, 'building')
      contact(lower, (right + foot) * 0.5, z, right - foot, stairWidth)
      for (const side of angles)
        contact(upper, (top + foot) * 0.5, z + (side * stairWidth) / 2, top - foot, 0.181)
    }
    const flight = (x, z) => x > foot && x < top && ramps.some((c) => Math.abs(z - c) < 1.157)
    H.levels = {
      lower,
      upper,
      entry: lower,
      threshold: rise * 0.5,
      at(p, field) {
        if (ramps.some((z) => Math.abs(p.z - z) < stairWidth / 2)) {
          if (p.x >= top - 0.789) return upper
          if (p.x <= foot + 0.789) return lower
        }
        return field
      },
    }
    H.rise = (x, z) =>
      flight(x, z)
        ? rise * Campus.clamp((x - foot) / (top - foot), 0, 1)
        : H.field === upper
          ? rise
          : 0
    upper.read()
    upper.free()
    finishContacts()
    H.mountBooks(B, books)
  }

  Campus.weixueBridge = weixueBridge
  for (const title of ends)
    Campus.readingHalls[title] = {
      ...window.CampusBuildings.reading[title],
      key: 'weixue',
      views: {
        upper: { z: -1.74, upper: true, hint: '三楼惟学长廊，沿文化墙前行。下楼可进西一或西二' },
      },
      bounds,
      lighting: 'galleryWalk',
      through: { between: ends, face: back },
      streetWindow: shared,
      portal,
      edition: '惟学长廊   /   窗边的校园',
      hint:
        '直走通往' + (title === ends[0] ? '西二' : '西一') + '，楼梯通三楼。点文化墙或按 E 阅读',
      build: gallery,
    }
})()
