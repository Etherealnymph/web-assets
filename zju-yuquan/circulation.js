/* 玉泉分馆 200 流通借阅大厅。馆方列出两层书库和 501 报刊阅览室。
 * The central void, stairs and desks are arranged for the virtual visit.
 * The two stack levels are connected on foot, without changing scenes. */
;(() => {
  const { T, PI, Ground, vec, canvas, tint, rng } = Campus
  const bounds = [-14.89, -14.39, 14.89, 12.12]
  const side = 14.17,
    face = -13.73,
    south = 11.712,
    deck = 3.91,
    top = 2 * deck
  const ramp = -5.484,
    start = 5.474,
    end = -1.582,
    stairWidth = 2.28
  const walnut = 0x70482e,
    oak = 0xb58251,
    pine = 0xd8b989,
    dark = 0x45382d,
    bronze = 0xb28c59,
    ink = 0x273f40,
    green = 0x25605a,
    tile = 0xddd8c8,
    ivory = 0xf3eedf,
    steel = 0x747d78,
    strip = 0xfff9e6
  const signs = [-1, 1]
  const opening = -3.041
  function hall(H, B, lower) {
    const upper = new Ground(bounds, 16),
      random = rng(200501),
      books = []
    const box = (...args) => B.box(...args)
    const rod = (a, b, r, c, id = 207) => B.tube(vec(...a), vec(...b), r, c, id, 8)
    function label(text, x, y, z, w, h, a = 0, fg = '#fff6da', bg = '', font = 'sans') {
      B.sign(text, x, y, z, w, h, a, fg, bg, font)
    }
    function block(field, x, z, w, d) {
      field.rect(x, z, w, d, 'building')
    }
    function tileFloor(x1, x2, z1, z2, y) {
      box((x1 + x2) / 2, y - 0.124, (z1 + z2) / 2, x2 - x1, 0.248, z2 - z1, tile, 202)
    }
    function rail(x, z, w, vertical = false) {
      const n = Math.ceil(w / 1.325)
      const bar = (s, y, a, h, d, c, id = 207) =>
        box(
          x + (vertical ? 0 : s),
          deck + y,
          z + (vertical ? s : 0),
          vertical ? d : a,
          h,
          vertical ? a : d,
          c,
          id,
        )
      for (let i = 0; i <= n * 8; i++) {
        const post = i % 8 === 0,
          b = post ? 0.066 : 0.023
        bar((i * w) / (n * 8) - w / 2, 0.502, b, post ? 1.03 : 0.819, b, post ? ink : steel)
      }
      bar(0, 1.08, w + 0.087, 0.09, 0.124, walnut, 203)
      bar(0, 0.938, w, 0.046, 0.062, bronze)
      bar(0, 0.118, w, 0.048, 0.062, ink)
      bar(0, -0.087, w, 0.287, 0.181, walnut, 203)
      bar(0, -0.237, w, 0.042, 0.193, bronze)
      block(upper, x, z, vertical ? 0.143 : w, vertical ? w : 0.143)
    }
    function stair() {
      const n = 23,
        stride = (start - end) / n
      for (let i = 0; i < n; i++) {
        const z = start - (i + 0.5) * stride,
          h = (deck * (i + 1)) / n
        box(ramp, h - 0.117, z, stairWidth, 0.234, stride + 0.002, i % 2 ? tile : 0xd2c8b7, 202)
        box(ramp, h + 0.005, z + 0.129, stairWidth, 0.012, 0.048, walnut)
        box(ramp, h + 0.005, z + 0.064, stairWidth, 0.011, 0.013, bronze)
      }
      for (const s of signs) {
        const x = ramp + s * stairWidth * 0.5
        for (let j = 0; j < 24; j++) {
          const y = (j * deck) / n,
            z = start - j * stride
          box(x, y + 0.526, z, 0.053, 1.053, 0.052, ink, 207)
        }
        for (const y of [0.16, 0.481, 0.832, 1.086]) {
          const cap = y > 1
          rod(
            [x, y, start],
            [x, y + deck, end],
            cap ? 0.064 : 0.021,
            cap ? walnut : bronze,
            cap ? 203 : 207,
          )
        }
        for (const f of [lower, upper]) block(f, x, (start + end) / 2, 0.145, start - end + 0.05)
      }
      block(lower, ramp, end - 0.061, stairWidth + 0.105, 0.136)
      rail(ramp + stairWidth / 2, (end + opening) / 2, end - opening, true)
      rail(ramp - stairWidth / 2, (start + end) / 2, start - end, true)
      rail(ramp, start, stairWidth)
      const d = stairWidth + 0.197
      box(ramp, deck - 0.349, start + 0.006, d, 0.559, 0.117, green)
      label('书库上层   ↑', ramp, deck - 0.338, start + 0.072, d - 0.084, 0.426)
      box(ramp, deck - 0.103, start + 0.005, d, 0.075, 0.14, bronze)
      const k = (z) => Math.min(1, Math.max(0, (start - z) / (start - end)))
      const on = (x, z) =>
        Math.abs(x - ramp) < stairWidth / 2 && z >= end - 0.154 && z <= start + 0.154
      H.levels = {
        entry: lower,
        lower,
        upper,
        at: ({ x, z }, field) => (on(x, z) ? (k(z) > 0.5 ? upper : lower) : field),
      }
      H.rise = (x, z) => (on(x, z) ? deck * k(z) : H.field === upper ? deck : 0)
    }
    function frame() {
      // Each gallery has its own collision grid. The main aisle continues
      // behind the central sign on both sides, to the windows on the lawn.
      const width = 2 * side,
        length = south - face,
        mid = (south + face) / 2
      for (const f of [lower, upper]) f.rect(0, mid, width - 0.147, length - 0.164, 'paved')
      tileFloor(-side, side, face, south, 0)
      const gap = 3.496,
        edge = 5.474
      const left = ramp - stairWidth / 2,
        right = ramp + stairWidth / 2
      tileFloor(-side, side, face, opening, deck)
      tileFloor(-side, side, edge, south, deck)
      tileFloor(gap, side, opening, edge, deck)
      tileFloor(-side, left, opening, edge, deck)
      tileFloor(left, right, opening, end, deck)
      tileFloor(right, -gap, opening, edge, deck)
      block(upper, 0, (opening + edge) / 2, 2 * gap, edge - opening)
      for (const x of [-gap, gap]) rail(x, (opening + edge) / 2, edge - opening, true)
      for (const z of [opening, edge]) rail(0, z, gap * 2)
      block(upper, (right - gap) / 2, (end + start) / 2, -gap - right, start - end)
      for (const x of [-gap, gap]) {
        for (const z of [opening, edge]) {
          box(x, top * 0.5, z, 0.455, top, 0.503, ivory)
          for (const y of [0, deck]) {
            box(x, y + 0.546, z, 0.492, 1.092, 0.54, 0x856056, 202)
            box(x, y + 1.107, z, 0.514, 0.062, 0.559, bronze, 207)
            box(x, y + deck - 0.413, z, 0.724, 0.292, 0.829, pine, 203)
          }
          for (const f of [lower, upper]) block(f, x, z, 0.531, 0.579)
        }
      }
      box(0, top + 0.077, mid, width, 0.154, length, ivory, 208)
      box(0, top / 2, south, width, top, 0.193, ivory)
      for (const s of signs) {
        box(side * s, top / 2, mid, 0.213, top, length, ivory)
        for (const y of [0, deck]) {
          box(side * s, y + 0.49, mid, 0.252, 0.98, length, pine, 203)
          box(side * s, y + 1.005, mid, 0.284, 0.088, length, walnut)
          box(side * s, y + deck - 0.303, mid, 0.576, 0.314, length, ivory)
        }
      }
      // A real-time view over the forecourt through both levels.
      for (const y of [0, deck]) {
        box(0, y + 0.391, face, width, 0.782, 0.223, ivory)
        box(0, y + 0.813, face, width, 0.062, 0.48, oak, 203)
        box(0, y + 3.62, face, width, 0.58, 0.266, ivory)
        box(0, y + 2.706, face, width, 0.074, 0.189, dark)
        // Keep the view along Qiushi Road clear between two mullions.
        for (let i = -8; i <= 9; i++) {
          const x = ((i - 0.5) * (side - 0.05)) / 8.5
          box(x, y + 2.063, face, i % 2 ? 0.069 : 0.19, 2.761, 0.163, dark)
          if (i % 2 === 0) box(x, y + 2.05, face + 0.093, 0.105, 2.664, 0.046, oak, 203)
        }
      }
      for (let j = 0; j < 5; j++) {
        const x = (j - 2) * 1.18
        box(x, 1.601, south - 0.124, 1.17, 3.211, 0.117, walnut, 203)
        box(x, 1.683, south - 0.196, 1.016, 2.802, 0.05, 0x587176, 207)
        box(x, 2.559, south - 0.252, 1.083, 0.144, 0.099, pine, 203)
      }
      for (const s of signs) box(0.376 * s, 1.234, south - 0.264, 0.054, 0.741, 0.077, bronze, 207)
      label('出   口', 0, 3.386, south - 0.167, 1.702, 0.338, PI, '#f9efd2', '#255b50')
      for (const y of [deck, top]) {
        for (let i = -3; i <= 3; i++)
          for (let j = 0; j < 6; j++) {
            const x = i * 3.987,
              z = -11.375 + j * 4.04
            if (y === deck && Math.abs(z) < 5.61 && i >= -1 && i <= 0) continue
            const h = y - 0.572
            for (const a of [-0.671, 0.671])
              box(x + a, y - 0.39, z, 0.024, 0.417, 0.029, steel, 207)
            box(x, h, z, 1.948, 0.135, 0.389, steel)
            box(x, h - 0.077, z, 1.853, 0.041, 0.335, strip, 201)
          }
      }
      stair()
    }
    function stacks(x, z, w, level, code, short = false) {
      const f = level ? upper : lower,
        rows = short ? 3 : 6
      const h = rows * 0.391 + 0.181,
        n = Math.round(w / 1.143),
        d = 0.617
      block(f, x, z, w + 0.043, d + 0.043)
      if (!level) H.deskShade(x, z, w, d)
      // The spine shader follows the 391 mm rhythm on *both* levels.
      // Recess each bay separately so bindings have a real parallax edge.
      box(x, level + 0.064, z, w, 0.127, d, ink)
      box(x, level + h - 0.032, z, w + 0.073, 0.071, d + 0.038, oak, 203)
      for (let i = 0; i <= n; i++) {
        const u = x + w * (i / n - 0.5)
        box(
          u,
          level + h * 0.5,
          z,
          0.046,
          h,
          d,
          i === 0 || i === n ? walnut : steel,
          i % 2 ? 207 : 203,
        )
        if (i === n) continue
        box(u + (w / n) * 0.5, level + h * 0.5, z, w / n - 0.037, h - 0.127, 0.188, 0x473734)
      }
      for (let j = 0; j < rows; j++) {
        const y = level + j * 0.391 + 0.154
        box(x, y, z, w, 0.034, d, pine, 203)
        for (let i = 0; i < n; i++) {
          const u = x + w * ((i + 0.5) / n - 0.5)
          const l = w / n - 0.065,
            depth = 0.341 + 0.205 * random()
          const gap = random() > 0.87 ? 0.193 : 0,
            ht = 0.322 - 0.043 * random()
          box(u - gap * 0.5, y + ht * 0.5 + 0.018, z, l - gap, ht, depth, 0x966d47, 216)
          for (const a of signs) {
            const c = [0x52645b, 0x9e6749, 0x8a3835, 0xb69a61][(j + Math.floor(4 * random())) % 4]
            box(
              u + (0.07 - random() * 0.41),
              y + 0.175,
              z + depth * 0.5 * a,
              0.076,
              0.317,
              0.022,
              c,
            )
          }
        }
      }
      if (code)
        for (const a of signs) {
          const h1 = level + h - 0.365
          box(x, h1, z + a * 0.341, 1.35, 0.402, 0.059, green)
          label(code, x, h1, z + a * 0.379, 1.21, 0.306, a > 0 ? 0 : PI)
        }
    }
    function readingDesk(x, z, y) {
      const f = y ? upper : lower
      const w = 3.475
      box(x, y + 0.746, z, w, 0.057, 1.016, pine, 203)
      box(x, y + 0.696, z, w - 0.112, 0.056, 0.91, walnut, 203)
      block(f, x, z, w, 1.026)
      if (!y) H.deskShade(x, z, w, 1.031)
      for (const a of signs)
        for (const b of signs) {
          box(x + a * 1.564, y + 0.35, z + b * 0.365, 0.075, 0.703, 0.087, ink)
          box(x + a * 1.564, y + 0.067, z + b * 0.365, 0.096, 0.13, 0.108, bronze, 207)
        }
      // Green metal reading shades light the page, leaving both halves clear.
      for (const u of z < -12 ? [x - 1.412, x + 1.412] : [x]) {
        const w = z < -12 ? 0.532 : 0.796
        box(u, y + 0.798, z - 0.318, 0.336, 0.04, 0.212, ink)
        B.col(u, z - 0.346, y + 0.807, y + 1.307, 0.023, bronze, 207, 9)
        box(u, y + 1.273, z - 0.361, w, 0.089, 0.174, green)
        box(u, y + 1.22, z - 0.362, w + 0.07, 0.059, 0.247, ink)
        box(u, y + 1.179, z - 0.36, w - 0.013, 0.034, 0.177, strip, 214)
      }
      for (const s of signs) {
        const u = x + s * 0.85,
          v = z + 0.811
        books.push([u, z + 0.06, y])
        block(f, u, v, 0.521, 0.522)
        box(u, y + 0.443, v, 0.544, 0.058, 0.501, oak, 203)
        box(u, y + 0.834, v + 0.214, 0.558, 0.357, 0.064, oak, 203)
        box(u, y + 0.841, v + 0.17, 0.454, 0.243, 0.04, green, 210)
        for (const a of signs)
          for (const b of signs) {
            const h = b > 0 ? 1.032 : 0.443
            box(u + 0.203 * a, y + h * 0.5, v + 0.196 * b, 0.043, h, 0.046, walnut)
          }
        if (!y) H.deskShade(u, v, 0.565, 0.541)
      }
    }
    function display(x, z, y, topics) {
      const w = 2.879
      box(x, y + 0.473, z, w, 0.946, 0.61, oak, 203)
      box(x, y + 0.967, z, w + 0.07, 0.083, 0.723, walnut, 203)
      block(y ? upper : lower, x, z, w, 0.727)
      box(x, y + 1.457, z - 0.225, w, 0.957, 0.087, pine, 203)
      box(x, y + 1.995, z - 0.222, w, 0.267, 0.093, green)
      label('点封面  ·  读校园导览', x, y + 1.994, z - 0.166, w - 0.148, 0.206)
      for (const [j, [stop, title, color]] of topics.entries()) {
        const u = x + (j - 1) * 0.804
        const page = canvas(248, 348),
          ctx = page.getContext('2d')
        ctx.fillStyle = color
        ctx.fillRect(0, 0, 248, 348)
        ctx.fillStyle = '#fff2cc'
        ctx.fillRect(11, 0, 3, 348)
        ctx.font = '19px sans-serif'
        ctx.fillText('玉泉漫游', 32, 44)
        ctx.font = 'bold 33px serif'
        ctx.fillText(title, 32, 99, 207)
        ctx.strokeStyle = '#e4cd8d'
        ctx.lineWidth = 2
        for (let i = 0; i < 12; i++) {
          ctx.beginPath()
          for (let j = 0; j <= 48; j++) {
            const a = j / 48
            ctx.lineTo(
              13 + 235 * a,
              205 +
                10.8 * i +
                34 * Math.sin(a * 5 + 0.47 * i + stop * 0.4) -
                22 * Math.sin(6.75 * a + i * 0.06),
            )
          }
          ctx.stroke()
        }
        ctx.font = '18px sans-serif'
        ctx.fillText('浙大   /   ' + String(stop).padStart(2, '0'), 32, 151)
        const map = new T.CanvasTexture(page)
        map.colorSpace = T.SRGBColorSpace
        const cover = new T.Mesh(
          new T.PlaneGeometry(0.558, 0.783),
          new T.MeshBasicMaterial({ map }),
        )
        box(u, y + 1.419, z - 0.079, 0.56, 0.785, 0.088, walnut)
        cover.position.set(u, y + 1.419, z - 0.028)
        cover.userData = { kind: 'issue', issue: stop }
        H.scene.add(cover)
      }
      box(x, y + 1.048, z + 0.038, w, 0.073, 0.064, bronze)
      for (let j = -6; j <= 6; j++)
        box(x + j * 0.208, y + 0.469, z + 0.316, 0.04, 0.843, 0.037, walnut)
    }
    function service() {
      const x = -5.495,
        z = 8.793,
        w = 4.234
      box(x, 0.499, z, w, 0.998, 1.187, oak, 203)
      box(x, 1.037, z, w + 0.154, 0.077, 1.32, tile, 202)
      for (let i = -17; i <= 17; i++)
        box(x + 0.116 * i, 0.494, z + 0.602, 0.034, 0.905, 0.061, walnut)
      box(x, 0.657, z + 0.659, 2.62, 0.417, 0.056, green)
      label('借   还   服   务', x, 0.657, z + 0.698, 2.354, 0.328)
      block(lower, x, z, w + 0.159, 1.326)
      H.deskShade(x, z, w, 1.261)
      for (const a of signs) {
        const u = x + a * 1.091
        box(u, 1.45, z, 0.651, 0.387, 0.078, ink)
        box(u, 1.202, z, 0.119, 0.265, 0.077, steel)
        box(u, 1.093, z, 0.515, 0.03, 0.258, steel)
      }
      for (let i = 0; i < 4; i++) {
        const u = x - 0.04 + i * 0.035,
          h = 1.098 + i * 0.047
        box(u, h, z, 0.396, 0.047, 0.319, i % 2 ? green : bronze)
        box(u, h, z + 0.138, 0.371, 0.033, 0.052, ivory)
      }
      // The floor sign is also the accessible V shortcut to room 501.
      box(0, 1.813, -5.69, 5.548, 3.619, 0.216, walnut, 203)
      block(lower, 0, -5.69, 5.548, 0.244)
      for (let i = -21; i <= 21; i++) box(i * 0.124, 1.861, -5.56, 0.041, 3.511, 0.054, oak, 203)
      box(0, 2.231, -5.462, 5.419, 0.858, 0.163, green)
      label('流 通 借 阅 大 厅', 0, 2.227, -5.364, 4.982, 0.639, 0, '#ffedad', '', 'serif')
      label('200  ·  玉 泉 图 书 馆', 0, 1.248, -5.489, 3.595, 0.447)
      box(-0.298, 3.137, -5.469, 3.017, 0.58, 0.133, ivory)
      label('5F     报刊阅览室   →', -0.298, 3.137, -5.39, 2.941, 0.469, 0, '#18443f')
      // Small subject directories on the two bookcases beside the stairs.
      display(4.995, 6.161, 0, [
        [31, '碧玉池', '#426e63'],
        [5, '费巩亭', '#8b4d38'],
        [75, '茶园', '#446447'],
      ])
      display(0, -6.627, deck, [
        [26, '八角厅', '#7d4539'],
        [71, '周亦卿楼', '#35666d'],
        [70, '西迁之路', '#644f3a'],
      ])
    }
    frame()
    service()
    const codes = [
      ['A — C', 'D — F', 'G — I', 'J — K'],
      ['N — P', 'Q — S', 'T — U', 'V — Z'],
    ]
    for (const [j, y] of [0, deck].entries()) {
      for (const [i, x] of [-10.791, -5.035, 5.035, 10.791].entries()) {
        const w = Math.abs(x) > 8 ? 4.112 : 3.255
        for (const [k, z] of [-6.825, -9.174, -11.279].entries()) {
          stacks(x, z, w, y, k === 0 ? codes[j][i] : '')
        }
      }
      for (const z of [-3.72, -1.084, 1.557, 4.219]) stacks(-10.866, z, 4.021, y, '')
      for (const z of [-3.461, -0.276, 2.908]) stacks(5.54, z, 2.591, y, '', true)
      for (const z of [-3.66, -0.069, 3.542, 7.763]) readingDesk(11.162, z, y)
      readingDesk(0, -8.76, y)
      readingDesk(0, -13.066, y)
      if (y) {
        for (const x of [-10.854, -5.281, 0.017, 5.207]) readingDesk(x, 8.123, y)
        for (const x of [-10.791, -5.035, 5.035, 10.791]) {
          for (const a of signs) box(x + a * 0.747, top - 0.241, -6.87, 0.029, 0.482, 0.032, steel)
          box(x, y + 3.298, -6.87, 2.024, 0.383, 0.059, green)
          label('书 库 上 层', x, y + 3.298, -6.834, 1.962, 0.306, 0, '#ffedcd')
        }
      } else {
        readingDesk(-10.984, 8.114, y)
        for (const s of signs) {
          const x = s * 1.91
          B.col(x, -4.629, 0, 0.577, 0.304, 0xa5876d, 202, 12, 0.409)
          B.col(x, -4.629, 0.557, 0.607, 0.382, dark)
          lower.stump(x, -4.629, 0.432)
          for (let i = 0; i < 11; i++) {
            const a = i * 2.399,
              u = x + 0.39 * Math.cos(a),
              v = -4.629 + 0.39 * Math.sin(a)
            const h = 0.893 + random() * 0.517
            B.tube(
              vec(x, 0.58, -4.629),
              vec(u, h, v),
              0.073,
              tint(0x577346, 0.8 + random() * 0.36),
              0,
              5,
              0.012,
            )
          }
        }
      }
    }
    upper.read()
    upper.free()
    H.mountBooks(B, books)
  }
  Campus.libraries = {
    ...Campus.libraries,
    玉泉图书馆: {
      key: 'yuquanStacks',
      caption: '玉泉馆 · 200 流通借阅大厅',
      pitch: 0.071,
      lighting: 'stacks',
      bounds,
      streetWindow: { offset: 0, level: 4.94, face, trim: 5.124 },
      hint: '左侧楼梯通书库上层。点封面或按 E 阅读，按 V 去 501 报刊室',
      build: hall,
    },
  }
})()
