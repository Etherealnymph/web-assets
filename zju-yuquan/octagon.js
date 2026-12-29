/* 玉泉三教 · 双层八角门厅
 * The stair runs, adjoining optics classroom and furniture are illustrative.
 * The octagonal opening, pale ornamental balustrade, floral coffers and
 * central lamp follow the public architectural reference in SOURCES.md.
 */
;(() => {
  const { PI, TAU, vec, Ground, ring, clamp } = Campus
  const bounds = [-9.45, -18.82, 9.45, 12.28]
  const deck = 4.23,
    ceiling = 8.671,
    center = 2.703,
    rail = 3.386
  const wall = 0xe3ded4,
    plaster = 0xeee7d9,
    trim = 0xc7baaa,
    dark = 0x452e26
  const stone = 0xb4a58b,
    bronze = 0x98794b,
    jade = 0x9bb6a8,
    glass = 0x525351
  // Leave enough width to turn from the gallery onto a stair with
  // the touch joystick. Keep the outside handrail against the wall.
  const midZ = -5.114,
    outer = 7.65,
    width = 2.06,
    stair = outer - 0.143 - width / 2,
    inner = stair - width / 2
  const top = -1.642,
    foot = 7.109
  const sides = [-1, 1]
  const octagon = (a) => {
    const r = a / Math.cos(PI / 8)
    return ring(0, center, r, r, 8, PI / 8)
  }
  function balustrade(B) {
    const oct = octagon(rail)
    // Octagonal gallery. Each infill is an open-fret panel, so the floor
    // below is visible through the balustrade even from a seated position.
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      const x = oct[2 * i],
        z = oct[2 * i + 1]
      const dx = oct[2 * j] - x,
        dz = oct[2 * j + 1] - z
      const pt = (t, y) => vec(x + t * dx, deck + y, z + t * dz)
      const wire = (s, y, u, h, r = 0.013, col = jade) =>
        B.tube(pt(s, y), pt(u, h), r, col, 0, 5, r, false)
      B.col(x, z, deck, deck + 1.135, 0.076, dark, 203, 9)
      B.col(x, z, deck + 0.949, deck + 1.135, 0.111, bronze, 207, 9)
      B.ball(x, deck + 1.184, z, 0.097, 0.098, 0.097, bronze, 207, 10, 8)
      B.col(x, z, deck, deck + 0.163, 0.116, bronze, 207, 8)
      wire(0, 1.011, 1, 1.011, 0.058, dark)
      wire(0, 0.072, 1, 0.072, 0.033, bronze)
      wire(0, 0.947, 1, 0.947, 0.019, jade)
      for (let k = 0; k < 4; k++) {
        const u = (k + 0.5) / 4
        for (const s of sides) {
          for (const off of [0.087, 0.104]) wire(u + s * off, 0.099, u + s * off, 0.947, 0.015)
          const t = u + s * 0.072
          wire(u, 0.126, t, 0.376)
          wire(t, 0.376, t, 0.734)
          wire(t, 0.734, u, 0.923)
          wire(u, 0.358, u + s * 0.039, 0.517)
          wire(u + s * 0.039, 0.517, u, 0.654)
        }
        B.ball(...pt(u, 0.517).toArray(), 0.051, 0.059, 0.051, bronze, 207, 7, 4)
      }
    }
  }

  function ceilingFlower(B, x, z, scale) {
    // Relief petals on two concentric whorls, modelled from the underside.
    const height = ceiling - 0.089
    const p = (a, r, y) => [
      x + Math.cos(a) * r * scale,
      height - y * scale,
      z + Math.sin(a) * r * scale,
    ]
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4
      for (let k = 0; k < 2; k++) {
        const theta = a + (PI / 8) * k
        const u = k ? 0.59 : 1
        const m = p(theta, 0.47 * u, k ? 0.212 : 0.137)
        for (const side of sides) {
          const q = p(theta + side * 0.343, 0.481 * u, k ? 0.152 : 0.089)
          B.tri(m, q, p(theta, 0.927 * u, 0.104), k ? plaster : 0xdacdbc)
          B.tri(m, q, p(theta, 0.116, 0.207), k ? 0xe4dac9 : 0xcfc2b2)
          B.tube(vec(...q), vec(...p(theta, 0.927 * u, 0.104)), 0.022, plaster, 0, 5)
        }
      }
    }
    B.col(x, z, height - 0.25, height - 0.153, 0.192, plaster, 0, 14, 0.313)
    B.ball(x, height - 0.267, z, 0.121, 0.075, 0.121, bronze, 207, 10, 5)
  }

  function coffers(B) {
    B.box(0, ceiling + 0.11, 3.27, 15.721, 0.219, 16.991, 0xc6b7a5, 0)
    for (const s of sides) {
      const v = 1.89 * s
      for (const y of [ceiling - 0.063, ceiling - 0.159, ceiling - 0.244]) {
        const w = 0.526 - (ceiling - y) * 0.991
        B.box(v, y, 3.248, w, 0.106, 16.719, plaster)
        B.box(0, y, center + v, 15.281, 0.114, w, wall)
      }
      // Narrow plaster returns on the recessed edges of the beams.
      for (const offset of [-0.341, 0.341]) {
        B.box(v + offset, ceiling - 0.063, 3.248, 0.088, 0.123, 16.719, trim)
        B.box(0, ceiling - 0.069, center + v + offset, 15.281, 0.123, 0.088, trim)
      }
      for (const n of sides) ceilingFlower(B, 3.74 * s, center + n * 4.38, 0.95)
      ceilingFlower(B, s * 4.781, center, 0.929)
      ceilingFlower(B, 0, center + 4.681 * s, 0.93)
    }
    B.box(0, ceiling - 0.118, center, 3.419, 0.191, 3.419, 0xfff5de, 201)
    B.col(0, center, ceiling - 1.46, ceiling - 0.126, 0.043, bronze, 207, 14)
    B.col(0, center, ceiling - 1.761, ceiling - 1.243, 0.214, bronze, 207, 16, 0.446)
    B.ball(0, ceiling - 1.513, center, 0.383, 0.216, 0.383, 0xffddb0, 214, 18, 9)
    B.ball(0, ceiling - 1.813, center, 0.157, 0.18, 0.157, bronze, 207, 12, 7)
    for (let i = 0; i < 10; i++) {
      const a = (TAU * i) / 10
      const pos = (r, h) => vec(Math.cos(a) * r, ceiling + h, center + Math.sin(a) * r)
      B.tube(pos(0.147, -1.426), pos(0.793, -1.522), 0.036, bronze, 207, 6)
      B.tube(pos(0.793, -1.522), pos(0.99, -1.262), 0.038, bronze, 207, 6)
      B.col(
        Math.cos(a) * 0.99,
        center + Math.sin(a) * 0.99,
        ceiling - 1.289,
        ceiling - 1.206,
        0.114,
        bronze,
        207,
        9,
        0.169,
      )
      B.ball(...pos(0.99, -1.083).toArray(), 0.131, 0.179, 0.131, 0xffefce, 214, 10, 6)
    }
  }

  function stairs(H, B, lower, upper) {
    const span = foot - top
    const on = (x, z) => Math.abs(Math.abs(x) - stair) < width * 0.5 + 0.052 && z > top && z < foot
    const screen = vec(0, 2.261, -17.497),
      lamp = vec(0, 6.72, center)
    H.focus = screen
    H.levels = {
      entry: lower,
      upper,
      lower,
      at: ({ x, z }, field) => {
        const dest = on(x, z) ? (z > (foot + top) * 0.5 ? lower : upper) : field
        H.focus = dest === upper ? lamp : screen
        return dest
      },
    }
    H.rise = (x, z) =>
      on(x, z) ? deck * clamp((foot - z) / span, 0, 1) : H.field === upper ? deck : 0
    const n = 26,
      d = span / n
    for (const dir of sides) {
      const x = stair * dir
      const beam = (u, h, z) => vec(u, h, z)
      for (let j = 0; j < n; j++) {
        const z = foot - d * (j + 0.5),
          y = ((j + 1) * deck) / n
        B.box(x, y / 2, z, width, y, d + 0.008, stone, 202)
        B.box(x, y - 0.009, z + 0.45 * d, width + 0.009, 0.025, 0.06, 0xdfcfaf)
        if (j % 4 === 0) B.box(x, y - 0.091, z + d * 0.506, 0.347, 0.041, 0.017, 0xffdf97, 214)
      }
      lower.rect(x, top - 0.128, width, 0.322, 'building')
      upper.rect(x, foot + 0.14, width, 0.34, 'building')
      for (const s of sides) {
        const u = x + width * 0.5 * s
        for (const field of [lower, upper])
          field.rect(u, (top + foot) * 0.5, 0.21, span + 0.06, 'building')
        const cap = (t, y) => beam(u, deck * t + y, foot - span * t)
        for (let j = 0; j <= n; j += 2)
          B.tube(cap(j / n, 0.022), cap(j / n, 0.964), 0.036, dark, 203, 6)
        for (const h of [0.16, 0.82, 0.99])
          B.tube(cap(0, h), cap(1, h), h === 0.99 ? 0.058 : 0.036, dark, 203, 6)
      }
      B.box(x, (deck - 0.293) * 0.5, top - 0.193, width, deck - 0.294, 0.291, wall)
      B.box(x, 0.078, top - 0.021, width, 0.166, 0.11, dark, 203)
      B.sign('二 楼 回 廊　↑', x, 3.347, top - 0.016, 1.988, 0.382, 0, '#efe8d7', '#3c493e')
      B.box(x, deck + 0.397, foot + 0.053, width, 0.78, 0.16, 0xdeceb9)
      B.box(x, deck + 0.86, foot + 0.053, width + 0.114, 0.133, 0.257, dark, 203)
      B.sign('一层　↓', x, deck + 0.586, foot - 0.067, 1.256, 0.257, PI, '#473524')
      // Close the upper slot where a climber could step through its side.
      for (const s of [-1, 1]) {
        const u = x + width * 0.5 * s
        B.box(u, deck + 0.513, (top + foot) * 0.5, 0.101, 0.976, span, 0xe0d3c3)
        B.box(u, deck + 1.041, (top + foot) * 0.5, 0.148, 0.092, span, dark, 203)
      }
    }
  }

  function lecture(H, B, F, panel) {
    // Adjoining demonstration room. Three object positions are drawn on the
    // same scale. The image lies at v=f*u/(u-f) and m=-v/u.
    const rear = -17.851,
      w = 13.82
    F.rect(0, (rear + midZ) * 0.5, w, midZ - rear + 0.225, 'paved')
    B.box(0, -0.122, (rear + midZ) * 0.5, w, 0.245, midZ - rear, 0xbba583, 203)
    B.box(0, 4.156, (rear + midZ) * 0.5, w, 0.226, midZ - rear, wall, 208)
    B.box(0, 2.092, rear, w, 4.181, 0.22, 0xc9bdad)
    for (const s of sides) {
      const x = s * w * 0.5
      F.rect(x, (rear + midZ) * 0.5, 0.238, midZ - rear + 0.375, 'building')
      B.box(x, 2.057, (rear + midZ) * 0.5, 0.267, 4.114, midZ - rear, wall)
      B.box(x - s * 0.156, 0.48, (rear + midZ) * 0.5, 0.085, 0.954, midZ - rear, dark, 203)
      for (let j = 0; j < 5; j++) {
        const z = -6.588 - 2.443 * j
        B.box(x - s * 0.144, 2.467, z, 0.123, 2.051, 2.079, dark)
        B.box(x - s * 0.219, 2.481, z, 0.057, 1.927, 1.916, 0xa9b6ae, 211)
        B.box(x - s * 0.27, 2.447, z, 0.084, 1.97, 0.061, trim)
        B.box(x - s * 0.271, 2.927, z, 0.082, 0.077, 2.057, trim)
      }
      for (let i = 0; i < 4; i++)
        B.box(s * 3.236, 4.008, -7.043 - i * 2.933, 2.244, 0.108, 0.378, 0xf4f1d6, 201)
    }
    B.box(0, 2.319, -17.644, 9.231, 3.292, 0.144, 0x31574b)
    B.box(0, 2.27, -17.552, 6.753, 3.199, 0.122, 0x3e3d37)
    panel(0, 2.27, -17.47, 6.628, 3.106, 0)
    B.box(0, 0.598, -17.512, 10.149, 0.11, 0.387, trim, 203)
    const c = H.screen.getContext('2d')
    const write = (s, x, y, sz, colour) => {
      c.font = '600 ' + sz + 'px "Microsoft YaHei",sans-serif'
      c.fillStyle = colour
      c.fillText(s, x, y)
    }
    const line = (colour, width, ...points) => {
      c.beginPath()
      for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
      c.lineWidth = width
      c.strokeStyle = colour
      c.stroke()
    }
    const ink = '#17433f',
      copper = '#a2422a'
    H.lessonView = {
      swap(i) {
        const f = 4,
          u = [12, 8, 6][i],
          v = (f * u) / (u - f)
        const x = 774,
          y = 364,
          h = 92,
          scale = 50
        const from = x - u * scale,
          to = x + v * scale,
          delta = (h * v) / u
        c.fillStyle = '#fffaf0'
        c.fillRect(0, 0, 1536, 720)
        c.fillStyle = ink
        c.fillRect(0, 0, 1536, 114)
        write('凸透镜成像', 58, 78, 61, '#ffedc9')
        write('焦距  4 cm', 1186, 75, 46, '#ffffff')
        c.fillStyle = '#b6dcd7'
        c.beginPath()
        c.ellipse(x, y, 29, 185, 0, 0, TAU)
        c.fill()
        line(ink, 4, 52, y, 1481, y)
        for (let j of [-2, -1, 0, 1, 2]) {
          const xx = x + j * scale * f
          line(ink, 4, xx, y - 12, xx, y + 12)
          write(['2F', 'F', 'O', 'F', '2F'][j + 2], xx - 14, y + 54, 34, ink)
        }
        line('#177c8c', 5, from, y - h, x, y - h, to, y + delta)
        line('#d29127', 5, from, y - h, x, y, to, y + delta)
        line(copper, 9, from, y, from, y - h)
        line(copper, 7, from - 14, y - h + 17, from, y - h, from + 14, y - h + 17)
        line(ink, 9, to, y, to, y + delta)
        line(ink, 7, to - 14, y + delta - 17, to, y + delta, to + 14, y + delta - 17)
        write('物距 ' + u + ' cm', from - 89, y - h - 36, 39, copper)
        write('像距 ' + v + ' cm', Math.min(to - 79, 1279), y + delta + 51, 39, ink)
        c.fillStyle = '#efe6cb'
        c.fillRect(0, 620, 1536, 100)
        write('L  改变物距', 59, 688, 43, ink)
        write(['倒立缩小的实像', '倒立等大的实像', '倒立放大的实像'][i], 590, 688, 47, ink)
        write('0' + (i + 1) + ' / 03', 1281, 685, 40, copper)
        H.texture.needsUpdate = true
      },
    }
    for (const s of sides) {
      for (let row = 0; row < 4; row++) {
        const z = -7.49 - row * 1.906,
          x = s * 3.097
        B.box(x, 0.769, z, 4.19, 0.093, 0.673, 0xb89061, 203)
        B.box(x, 0.568, z - 0.196, 4.02, 0.342, 0.082, 0x815337, 203)
        for (const d of sides) B.box(x + 1.853 * d, 0.352, z, 0.129, 0.711, 0.56, dark)
        F.rect(x, z, 4.19, 0.72, 'building')
        for (let j = -1; j <= 1; j++) {
          const cx = x + j * 1.361
          B.box(cx, 0.43, z + 0.687, 0.723, 0.112, 0.665, 0x6c7667, 210)
          B.box(cx, 0.736, z + 0.992, 0.789, 0.491, 0.117, 0x895739, 203)
          for (const n of sides)
            B.box(cx + 0.298 * n, 0.24, z + 0.698, 0.088, 0.466, 0.531, 0x51443e)
          F.rect(cx, z + 0.698, 0.704, 0.682, 'building')
          H.seats.push([cx, z + 0.661, 0, 0])
        }
      }
    }
    // A demonstration bench alongside the central aisle with lens and screen.
    B.box(-4.57, 0.997, -15.319, 3.245, 0.091, 1.075, 0x604939, 203)
    B.box(-4.57, 0.49, -15.347, 2.923, 0.978, 0.861, 0xa17452, 203)
    B.box(-4.57, 1.073, -15.319, 2.46, 0.043, 0.212, 0x535253)
    for (const [x, w, c] of [
      [-5.59, 0.179, bronze],
      [-4.66, 0.074, 0x65b6c3],
      [-3.43, 0.052, plaster],
    ]) {
      B.col(x, -15.32, 1.083, 1.309, 0.03, dark)
      if (c === plaster) B.box(x, 1.442, -15.319, w, 0.389, 0.485, c)
      else B.ball(x, 1.453, -15.319, w, 0.188, 0.18, c, 207, 15, 11)
    }
    F.rect(-4.57, -15.319, 3.288, 1.11, 'building')
    F.rect(0, rear, w, 0.311, 'building')
  }

  function rotunda(H, B, F, panel) {
    const upper = new Ground(bounds, 16)
    const rear = 11.674,
      span = rear - midZ,
      mid = (rear + midZ) * 0.5
    const slot = octagon(rail)
    const rim = [-inner, midZ, inner, midZ, inner, rear, -inner, rear]
    for (const layer of [F, upper]) layer.rect(0, mid, outer * 2, span, 'paved')
    upper.rect(0, midZ, 3.81, 0.226, 'building')
    upper.fill([slot], 'building', 0.128)
    B.box(0, -0.107, mid, outer * 2, 0.216, span, 0xcbbda6, 202)
    B.poly([octagon(3.081)], 0.013, 0xbba989, 202)
    for (const r of [3.442, 3.124, 2.89, 1.025])
      B.line(octagon(r), 0.019, 0.045, 0x796549, 203, true)
    B.poly([rim, slot], deck, 0xc4b59e, 202)
    B.poly([rim, slot], deck - 0.311, wall)
    B.band([rim, slot], deck - 0.313, deck, 0xcfc6b1)
    B.line(slot, deck - 0.067, 0.059, 0x847758, 207, true, 0.091)
    B.line(slot, deck - 0.276, 0.166, plaster, 0, true, 0.102)
    for (const s of sides) {
      const u = s * (outer + inner) * 0.5
      for (const [a, b] of [
        [midZ, top],
        [foot, rear],
      ])
        B.box(u, deck - 0.164, (a + b) / 2, outer - inner, 0.328, b - a, 0xc5b69f, 202)
    }
    balustrade(B)
    coffers(B)
    lecture(H, B, F, panel)
    stairs(H, B, F, upper)
    const block = (layer, x, z, w, d) => layer.rect(x, z, w, d, 'building')
    const partition = (x, z, w, d) => {
      B.box(x, ceiling / 2, z, w, ceiling, d, wall)
      for (const layer of [F, upper]) block(layer, x, z, w, d)
      for (const y of [0, deck]) {
        B.box(x, y + 0.112, z, w + 0.049, 0.239, d + 0.064, dark, 203)
        B.box(x, y + 0.294, z, w + 0.061, 0.047, d + 0.068, trim)
        B.box(x, y + 3.318, z, w + 0.083, 0.166, d + 0.094, trim)
      }
    }
    for (const s of sides) {
      partition(outer * s, mid, 0.226, span)
      partition((s * (outer + 1.864)) / 2, midZ, outer - 1.864, 0.209)
      B.box(1.943 * s, 1.664, midZ, 0.211, 3.364, 0.406, dark, 203)
      const pane = (x, z, b, a) => {
        B.box(x, b + 1.62, z, 2.853, 2.657, 0.15, 0x533c2b, 203, a)
        const co = Math.cos(a),
          si = Math.sin(a)
        const detail = (u, h, v, w, d, c) =>
          B.box(x + co * u - si * v, b + h, z + si * u + co * v, w, d, 0.074, c, 207, a)
        detail(0, 1.641, 0.094, 2.688, 2.399, glass)
        for (const u of [-0.908, -0.45, 0, 0.45, 0.908]) detail(u, 1.64, 0.156, 0.04, 2.542, dark)
        for (const y of [0.44, 0.933, 2.345, 2.791]) detail(0, y, 0.166, 2.794, 0.036, dark)
      }
      for (const y of [0, deck]) {
        pane(3.78 * s, midZ + 0.125, y, 0)
        for (const z of [-3.38, 9.234]) pane(s * 7.489, z, y, (s * PI) / 2)
        pane(s * 3.131, rear - 0.154, y, PI)
      }
      for (const z of [-1.827, 7.3]) {
        // Four structural columns frame the gallery opening.
        const x = s * (inner - 0.04)
        B.box(x, ceiling * 0.5, z, 0.513, ceiling, 0.502, wall)
        for (const layer of [F, upper]) block(layer, x, z, 0.55, 0.534)
        for (const y of [0, deck]) {
          B.box(x, y + 0.296, z, 0.578, 0.581, 0.59, 0x7a6c5c, 202)
          B.box(x, y + 3.344, z, 0.723, 0.144, 0.718, trim)
          B.box(x, y + 3.526, z, 0.831, 0.223, 0.813, plaster)
        }
      }
    }
    B.box(0, (ceiling + 3.215) * 0.5, midZ, 3.762, ceiling - 3.215, 0.216, wall)
    B.box(0, 3.216, midZ, 4.336, 0.238, 0.56, dark, 203)
    B.box(0, 3.629, midZ + 0.168, 3.174, 0.486, 0.16, 0x2b4b47, 203)
    B.sign('光 学 演 示 教 室', 0, 3.629, midZ + 0.262, 2.243, 0.298, 0, '#f5d39c')
    for (const s of sides) {
      const x = s * 1.773
      B.box(x, 1.53, midZ + 0.806, 0.163, 3.06, 1.631, dark, 203)
      B.box(x - 0.079 * s, 1.832, midZ + 0.838, 0.051, 1.397, 1.277, 0x505350, 207)
      B.col(x - 0.138 * s, midZ + 1.421, 0.953, 1.513, 0.041, bronze, 207)
      block(F, x, midZ + 0.816, 0.257, 1.717)
    }
    partition(0, rear, 15.449, 0.231)
    B.box(0, 1.574, 11.507, 2.851, 3.164, 0.153, dark, 203)
    for (const x of [-0.612, 0.612]) B.box(x, 1.596, 11.401, 1.173, 2.594, 0.08, 0x5b7981, 207)
    B.sign('出　口', 0, 3.009, 11.362, 1.331, 0.268, PI, '#fffbd7', '#32664a')
    for (const z of [midZ + 0.175, rear - 0.169]) {
      const angle = z < 0 ? 0 : PI
      B.sign('浙 江 大 学　·　玉 泉', 0, deck + 2.081, z, 2.52, 0.437, angle, '#554230')
      B.sign('第 三 教 学 大 楼', 0, deck + 1.488, z, 2.067, 0.286, angle, '#735b47')
    }
    for (const z of [midZ + 1.126, rear - 1.16]) {
      const dir = z < 0 ? -1 : 1
      B.box(0, deck + 0.441, z, 3.368, 0.137, 0.684, 0x996840, 203)
      B.box(0, deck + 0.807, z + dir * 0.319, 3.316, 0.597, 0.097, 0x845036, 203)
      for (const s of sides) B.box(s * 1.251, deck + 0.234, z, 0.273, 0.451, 0.54, dark)
      for (let j = -1; j <= 1; j++) H.seats.push([j * 0.937, z, 0, deck])
      block(upper, 0, z, 3.41, 0.737)
    }
    upper.read()
    upper.free()
  }
  Campus.classrooms['第三教学大楼'] = {
    key: 'octagon',
    title: '三教八角厅',
    action: '改变物距',
    bounds,
    enclosed: true,
    lighting: 'rotunda',
    pitch: 0.135,
    hint: '沿两侧楼梯上回廊，或往前进教室。按 E 就座，L 改变物距',
    room: rotunda,
  }
})()
