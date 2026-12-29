/* 紫金港主馆 · 观通堂
 * 参考馆方的六楼照片，入口视线沿屋脊望向南端的吊灯。
 * 长宽、楼梯及书桌布置按游戏尺度推演。两层各有独立的通行网格。
 */
;(() => {
  const { PI, T, Ground, clamp, rng, tint } = Campus
  const maple = 0xe5c190,
    oak = 0xaf7a4d,
    walnut = 0x69452c,
    ink = 0x332721,
    bronze = 0xb68a51,
    copper = 0x967047,
    ivory = 0xffeccc,
    slate = 0x686358,
    cream = 0xd9b98c,
    book = 0x454b43,
    paper = 0xf5edd6,
    rail = 0x624a35
  const sides = [-1, 1]
  const deck = 4.115,
    end = -26.44,
    rear = 11.84,
    start = 0.137,
    landing = 8.01
  const width = 10.413,
    edge = 7.19,
    stairX = 5.878,
    stairWidth = 2.014
  const bounds = [-11.2, -27.2, 11.2, 12.44]
  function guantong(H, B, upper) {
    const lower = new Ground(bounds, 16),
      random = rng(1221)
    const box = (...a) => B.box(...a),
      col = (...a) => B.col(...a)
    const block = (field, x, z, w, d) => field.rect(x, z, w, d, 'building')
    const books = []
    const deckSection = (x, z, w, d) => {
      box(x, deck - 0.243, z, w, 0.486, d, 0x9c8b73, 202)
      upper.rect(x, z, w, d, 'paved')
    }
    lower.rect(0, (rear + end) / 2, width * 2, rear - end, 'paved')
    box(0, -0.111, (rear + end) / 2, width * 2, 0.222, rear - end, slate, 218)
    const back = -22.734
    deckSection(0, (rear + landing) / 2, width * 2, rear - landing)
    deckSection(0, (back + end) / 2, width * 2, back - end)
    for (const s of sides)
      deckSection(s * (width + edge) * 0.5, (back + landing) / 2, width - edge, landing - back)
    // Both grids include the staircase. Change level only on the middle
    // tread and reverse that change on the way up. Railings protect the edges.
    const onStairs = (x, z) =>
      Math.abs(Math.abs(x) - stairX) <= stairWidth * 0.5 + 0.03 && z >= start && z <= landing
    H.levels = {
      lower,
      upper,
      at: ({ x, z }, layer) => {
        if (!onStairs(x, z)) return layer
        return z > (start + landing) / 2 ? upper : lower
      },
    }
    H.rise = (x, z) =>
      onStairs(x, z) ? (deck * (z - start)) / (landing - start) : H.field === upper ? deck : 0
    const stairs = 26,
      step = (landing - start) / stairs
    for (const s of sides) {
      const x = stairX * s
      upper.rect(x, (start + landing) / 2, stairWidth, landing - start + 0.084, 'paved')
      for (let n = 0; n < stairs; n++) {
        const h = (deck * (n + 1)) / stairs,
          z = start + (n + 0.5) * step
        box(x, h * 0.5, z, stairWidth, h, step + 0.001, 0x978373, 203)
        box(x, h - 0.024, z, stairWidth + 0.055, 0.046, step + 0.009, 0xceac7b, 203)
        box(
          x,
          h - 0.069,
          z - step * 0.5 - 0.004,
          stairWidth - 0.13,
          0.025,
          0.022,
          ivory,
          n % 3 ? 0 : 214,
        )
      }
      for (const dir of sides) {
        const u = x + dir * stairWidth * 0.5
        for (const f of [upper, lower])
          block(f, u, (start + landing) / 2, 0.173, landing - start + 0.11)
        for (let j = 0; j <= stairs; j += 2) {
          const z = start + step * j,
            h = (deck * j) / stairs
          box(u, h + 0.512, z, 0.061, 1.026, 0.078, rail, 203)
        }
        for (const t of [1.007, 0.37])
          B.tube(
            Campus.vec(u, t, start),
            Campus.vec(u, deck + t, landing),
            t === 0.37 ? 0.025 : 0.063,
            bronze,
            0,
            8,
          )
      }
      block(lower, x, landing - 0.03, stairWidth, 0.145)
      for (const x of [3.72, 8.175]) {
        const sign = Campus.bay({ B }, s * x, 8.235, 0)
        sign.box(0, deck + 0.864, 0, 1.669, 0.374, 0.059, 0x51351e)
        sign.sign(
          x < 4 === s < 0 ? '← 阅览区' : '阅览区 →',
          0,
          deck + 0.864,
          0.036,
          1.451,
          0.225,
          '#fff3c1',
        )
      }
    }
    // Transparent infill between brass stanchions, with a stone fascia under it.
    const glass = new T.MeshBasicMaterial({
      color: 0x9db7af,
      transparent: true,
      opacity: 0.218,
      depthWrite: false,
      side: T.DoubleSide,
    })
    function railRun(x, z, w, d) {
      const along = w > d,
        len = Math.max(w, d),
        n = Math.ceil(len / 1.637)
      const strip = (y, r, h, c) => box(x, y, z, along ? w : r, h, along ? r : d, c)
      strip(deck - 0.201, 0.232, 0.849, 0xbaab94)
      strip(deck + 0.198, 0.228, 0.087, bronze)
      strip(deck + 0.997, 0.087, 0.116, rail)
      strip(deck + 1.058, 0.081, 0.037, bronze)
      const pane = new T.Mesh(new T.PlaneGeometry(len, 0.789), glass)
      pane.rotation.y = along ? 0 : PI / 2
      pane.position.set(x, deck + 0.584, z)
      H.scene.add(pane)
      for (let k = 0; k <= n; k++)
        box(
          x + (along ? w * (k / n - 0.5) : 0),
          deck + 0.6,
          z + (!along ? d * (k / n - 0.5) : 0),
          0.039,
          0.829,
          0.039,
          bronze,
        )
      block(upper, x, z, w || 0.142, d || 0.142)
    }
    railRun(0, landing + 0.112, 2 * stairX - stairWidth, 0)
    railRun(0, back - 0.112, edge * 2, 0)
    for (const s of sides) {
      railRun(s * (edge + 0.082), (landing + back) / 2, 0, landing - back + 0.104)
      railRun(s * (edge - 0.112), landing + 0.093, 0.325, 0)
    }
    // Oak panelled ends and the stacked gables of the open-book ceiling.
    const ridge = 11.71,
      pitch = 0.384,
      roofAt = (x) => ridge - Math.abs(x) * pitch
    for (const z of [end, rear]) {
      box(0, 3.991, z, width * 2, 0.02 + 7.99, 0.262, maple, 203)
      B.tri([-width, 7.81, z], [0, ridge + 0.057, z], [width, 7.81, z], maple, 203)
      for (let j = -17; j < 18; j++)
        box(j * 0.594, 4.087, z + (z < 0 ? 0.143 : -0.143), 0.036, 7.978, 0.046, oak)
    }
    for (const s of sides) {
      box(s * width, 3.908, (end + rear) / 2, 0.268, 7.986, rear - end, maple, 203)
      const p = (x, z, h) => [x * s, roofAt(x) + h, z]
      B.quad(
        p(0, end - 0.07, 0),
        p(width + 0.11, end - 0.07, 0),
        p(width + 0.11, rear + 0.07, 0),
        p(0, rear + 0.07, 0),
        0xc39d6b,
        203,
      )
      for (let j = 0; j <= 30; j++) {
        const z = end + 0.183 + 1.265 * j
        const line = (y, w, m, c, id) =>
          B.quad(
            p(0.148, z - w / 2, y),
            p(m, z - w / 2, y),
            p(m, z + w / 2, y),
            p(0.148, z + w / 2, y),
            c,
            id,
          )
        line(-0.057, 0.239, 10.411, 0xab855f, 203)
        line(-0.086, 0.066, 10.011, 0xffe3ac, 214)
        line(-0.033, 0.024, 10.302, 0x9f7c54, 0)
        if (!(j % 3)) B.ball(s * 3.812, roofAt(3.812) - 0.202, z, 0.117, 0.075, 0.137, ivory, 214)
      }
      for (let k = 1; k <= 9; k++) {
        const x = k * 1.065
        box(x * s, roofAt(x) - 0.013, (end + rear) / 2, 0.025, 0.036, rear - end, 0x9e886f)
      }
    }
    box(0, ridge - 0.233, (end + rear) / 2, 0.46, 0.546, rear - end, oak, 203)
    for (let k = 0; k <= 5; k++) {
      const z = -23.176 + 6.068 * k
      for (const s of sides) {
        const x = s * 4.273,
          y = roofAt(x)
        box(x, y / 2, z, 0.933, y, 0.843, maple, 203)
        box(x, 0.13, z, 0.974, 0.264, 0.881, slate)
        for (const dir of sides) {
          box(x + dir * 0.341, y * 0.5, z, 0.028, y, 0.859, walnut)
          box(x, y * 0.5, z + dir * 0.334, 0.951, y, 0.034, oak)
        }
        for (const f of [lower, upper]) block(f, x, z, 1.016, 0.974)
        for (const h of [2.575, 6.592]) {
          box(x - s * 0.514, h, z, 0.182, 0.743, 0.176, ink)
          for (const u of sides)
            box(x - s * 0.518, h + u * 0.371, z, 0.164, 0.032, 0.172, 0xffdda3, 214)
        }
        const beam = Campus.vec
        B.tube(beam(0, ridge - 0.221, z), beam(x, y - 0.31, z), 0.257, cream, 203, 4)
      }
    }
    // Long banks of shelves use one shaded face per shelf, with the spines
    // drawn in the hall material. This avoids thousands of small book meshes.
    function cases(x, z, y, len, rows, a = 0, dark = false) {
      const bay = Campus.bay({ B }, x, z, a),
        c = dark ? walnut : oak,
        r = 0.391,
        h = rows * r + 0.218,
        n = Math.ceil(len / 1.084),
        f = y > 0 ? upper : lower
      const d = 0.457
      bay.box(0, y + h * 0.5, 0, len, h, d, ink, 203)
      bay.box(0, y + 0.077, 0.038, len + 0.084, 0.158, d + 0.153, c, 203)
      bay.box(0, y + h - 0.049, 0.043, len + 0.084, 0.124, d + 0.173, c, 203)
      for (let k = 0; k <= n; k++) {
        const u = -len / 2 + (k * len) / n
        bay.box(u, y + h * 0.5, 0.052, 0.062, h, d + 0.149, c, 203)
        if (!k || k === n) bay.box(u, y + h * 0.46, 0.357, 0.065, 0.269, 0.032, bronze)
      }
      for (let i = 0; i < rows; i++) {
        const base = y + 0.169 + i * r
        bay.box(0, base, 0.042, len, 0.044, d + 0.138, c, 203)
        bay.box(0, base + 0.157, 0.254, len - 0.061, 0.274, 0.038, dark ? 0x635242 : 0x977453, 216)
        if (!dark) bay.box(0, base + 0.353, 0.312, len - 0.068, 0.023, 0.051, ivory, 214)
      }
      if (Math.abs(Math.sin(a)) > 0.5) block(f, x, z, 0.679, len + 0.067)
      else block(f, x, z, len + 0.067, 0.679)
    }
    for (const s of sides) {
      const x = 9.908 * s
      cases(x, -7.09, deck, 33.838, 7, s * PI * 0.5)
      cases(x, -7.09, 0, 33.838, 6, s * PI * 0.5, true)
      for (let z of [-18.948, -12.307, -5.497, 2.36, 7.882]) {
        const len = z === 7.882 ? 3.148 : 4.586
        cases(7.612 * s, z, 0, len, 6, s * PI * 0.5, true)
        cases(7.937 * s, z, 0, len, 6, -s * PI * 0.5, true)
      }
      for (let x of [3.676, 7.548]) cases(s * x, rear - 0.542, deck, 3.43, 6, PI)
      cases(s * 5.5, end + 0.501, 0, 8.447, 6, 0, true)
      for (let h of [0, deck]) {
        box(0, h + 1.618, rear - 0.162, 3.22, 3.364, 0.27, walnut, 203)
        box(0.667 * s, h + 1.321, rear - 0.359, 1.302, 2.635, 0.186, oak, 203)
        box(0.666 * s, h + 1.659, rear - 0.462, 0.958, 1.499, 0.067, 0x483d2f, 207)
        box(0.183 * s, h + 1.167, rear - 0.552, 0.06, 0.424, 0.076, bronze)
        if (s < 0) {
          box(0, h + 2.969, rear - 0.34, 1.896, 0.436, 0.188, 0x354b43)
          B.sign('回阅览室', 0, h + 2.977, rear - 0.442, 1.372, 0.268, PI, '#ffefc1')
        }
      }
    }
    cases(0, end + 0.563, deck, 17.954, 8)
    cases(0, end + 0.563, deck + 3.341, 9.863, 3)
    cases(0, end + 0.563, deck + 4.739, 5.872, 2)
    // Suspended porcelain and brass leaves follow an elongated oval of light.
    const cx = -24.38
    for (let j = 0; j < 88; j++) {
      const t = j * 2.399964,
        r = Math.sqrt((j + 0.4) / 88)
      const x = 2.103 * r * Math.cos(t),
        z = cx + 0.771 * r * Math.sin(t)
      const y = 5.969 + 1.162 * r + random() * 2.402
      const h = 0.166 + 0.204 * random()
      col(x, z, y, roofAt(x), 0.007, copper, 0, 4)
      col(x, z, y - h, y, 0.027, random() < 0.37 ? ivory : bronze, j % 4 ? 214 : 213, 5, 0.098)
      col(x, z, y, y + h * 0.46, 0.098, ivory, 214, 5, 0.031)
    }
    box(0, 2.06, end + 0.256, 2.956, 3.844, 0.131, 0x754926, 203)
    B.sign('观 通 堂', 0, 2.388, end + 0.348, 2.563, 0.576, 0, '#f6dfac')
    B.sign('浙江大学图书馆', 0, 1.746, end + 0.348, 1.802, 0.251, 0, '#f6dfac')
    // Fluted brass reading lamps are grouped in twos on the walnut tables.
    function lamp(x, y, z) {
      col(x, z, y, y + 0.043, 0.123, copper, 0, 14, 0.108)
      col(x, z, y + 0.042, y + 0.417, 0.016, bronze, 0, 7)
      col(x, z, y + 0.413, y + 0.612, 0.232, 0xffe8bb, 214, 14, 0.105)
      col(x, z, y + 0.403, y + 0.419, 0.238, bronze, 0, 14, 0.235)
      col(x, z, y + 0.607, y + 0.626, 0.108, bronze, 0, 14, 0.109)
    }
    function desk(x, z, w, y = 0) {
      const f = y === 0 ? lower : upper
      const deep = y === 0 ? 1.626 : 0.884,
        off = y === 0 ? 0.393 : 0,
        ht = y + 0.734
      box(x, ht, z, w, 0.078, deep, 0x8b5939, 217)
      box(x, ht - 0.098, z, w - 0.158, 0.14, deep - 0.142, walnut, 203)
      block(f, x, z, w + 0.026, deep + 0.019)
      for (const u of sides)
        for (const v of sides) {
          box(
            x + u * (w * 0.5 - 0.116),
            y + 0.363,
            z + v * (deep * 0.5 - 0.101),
            0.108,
            0.712,
            0.12,
            walnut,
            203,
          )
        }
      for (const s of sides) {
        lamp(x + (w * 0.5 - 0.286) * s, y + 0.774, z - 0.061)
        if (off === 0 && s < 0) continue
        const n = w > 2.5 ? 3 : 1
        for (let i = 0; i < n; i++) {
          const p = x + (i - (n - 1) * 0.5) * 0.871,
            q = z + s * (off + 0.751)
          block(f, p, q, 0.506, 0.526)
          for (let u of sides)
            for (let t of sides)
              box(p + 0.217 * u, y + 0.226, q + t * 0.214, 0.049, 0.469, 0.049, walnut)
          box(p, y + 0.45, q, 0.519, 0.088, 0.511, 0x96745b, 209)
          box(p, y + 0.697, q + s * 0.236, 0.503, 0.478, 0.049, walnut, 203)
          box(p, y + 0.744, q + s * 0.236, 0.428, 0.312, 0.066, 0x63513f, 209)
          if (i === (n - 1) * 0.5 && s > 0) continue
          const sheets = 1 + Math.floor(random() * 4)
          for (let m = 0; m < sheets; m++) {
            const x = p + 0.115 * random(),
              r = z + off * s + 0.132 * (random() - 0.5)
            box(x, y + 0.793 + 0.041 * m, r, 0.276, 0.032, 0.237, paper)
            box(
              x,
              y + 0.812 + 0.041 * m,
              r,
              0.285,
              0.013,
              0.238,
              [book, 0xc1954d, 0x853d23, 0x84745f][m],
            )
          }
        }
      }
      books.push([x, z + off, y])
    }
    for (let z of [5.913, 1.94, -2.591, -6.395, -10.328, -14.257, -18.206, -22.064])
      desk(0, z, 3.074)
    for (const s of sides) {
      for (let z of [-4.91, -10.98, -17.012]) desk(s * 5.854, z, 1.872)
      desk(s * 8.61, 9.637, 1.673, deck)
      desk(s * 6.076, -24.698, 1.673, deck)
    }
    lower.read()
    lower.free()
    H.mountBooks(B, books)
  }
  Campus.readingHalls = {
    主图书馆: {
      ...window.CampusBuildings.reading.主图书馆,
      hint: '左右两侧可下楼，E 就近阅读，V 返回阅览室',
      bounds,
      entry: 8.754,
      pitch: -0.071,
      enclosed: true,
      build: guantong,
    },
  }
})()
