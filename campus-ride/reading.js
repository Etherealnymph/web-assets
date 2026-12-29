/* 沙河图书馆四楼与玉泉馆报刊阅览室。前者按校方四楼实拍设置格栅、
 * 黑椅与白桌，后者按馆方服务目录设置纸质期刊展示，刊物是原创校园导览。
 */
;(() => {
  const { T, PI, canvas, vec, rng } = Campus
  const frame = 0x3c4a50,
    ivory = 0xf4f2e6,
    slate = 0x454f52,
    wood = 0xaa7957,
    oak = 0x915c40,
    paper = 0xf5eee0,
    ink = 0x233139,
    brass = 0xb69a54
  const sides = [-1, 1]
  function annex(H, B, F) {
    const sh = H.site.key === 's',
      mid = 2.45,
      front = -5.89,
      back = 11.79,
      accent = sh ? 0x276783 : 0x245948,
      black = 0x26323b,
      white = 0xe1e5df,
      tall = sh ? 3.86 : 4.212,
      random = rng(sh ? 734 : 135)
    const box = (...a) => B.box(...a),
      stool = (x, z, w, d) => F.rect(x, z, w, d, 'building')
    const name = (text, x, y, z, w, h, angle = 0, col = '#fcf4dc', bg = '') =>
      B.sign(text, x, y, z, w, h, angle, col, bg, 'sans')
    const books = []
    F.rect(mid, 2.951, 18.213, 17.513, 'paved')
    box(mid, -0.108, 2.947, 18.612, 0.216, 17.934, sh ? 0xccc9be : 0xb1a18b, 202)
    box(mid, tall + 0.084, 2.947, 18.613, 0.178, 17.953, sh ? 0x4f4644 : ivory, 208)
    if (sh) {
      for (let j = 0; j < 79; j++)
        box(-6.79 + j * 0.235, tall - 0.091, 2.947, 0.124, 0.198, 17.83, 0xb7824e, 203)
    } else {
      for (let k = 0; k < 4; k++) {
        box(mid, tall - 0.128, -5.654 + 5.562 * k, 18.324, 0.316, 0.448, ivory)
        for (let s of sides) {
          const x = s * 8.761 + mid,
            z = -5.654 + 5.562 * k
          box(x, tall * 0.5, z, 0.521, tall, 0.592, 0xdfd9c9)
          box(x, 0.582, z, 0.541, 1.164, 0.637, oak, 203)
          stool(x, z, 0.525, 0.641)
        }
      }
    }
    for (let i = -2; i <= 3; i++)
      for (let j = 0; j < 6; j++) {
        const x = 1.113 + 2.966 * i,
          z = -4.102 + 2.77 * j
        if (!sh) {
          for (let s of sides) box(x + 0.611 * s, tall - 0.351, z, 0.017, 0.711, 0.024, slate)
          box(x, tall - 0.716, z, 1.715, 0.12, 0.244, slate)
          box(x, tall - 0.786, z, 1.676, 0.036, 0.217, ivory, 201)
        } else {
          box(x, tall - 0.197, z, 0.179, 0.13, 1.889, 0xbabcb5)
          box(x, tall - 0.274, z, 0.15, 0.031, 1.849, ivory, 201)
          if (i % 2 === 0 && j % 2 === 1) {
            box(x + 1.461, tall - 0.15, z + 0.204, 0.934, 0.224, 0.944, white)
            box(x + 1.461, tall - 0.264, z + 0.204, 0.612, 0.052, 0.633, frame)
            for (let m = -3; m <= 3; m++)
              box(x + 1.461 + m * 0.073, tall - 0.309, z + 0.204, 0.037, 0.055, 0.622, 0x909797)
          }
        }
      }
    const left = -6.682,
      right = 11.601
    function windows(x) {
      const sill = sh ? 0.662 : 0.922
      box(x, sill / 2, 2.898, 0.239, sill, 17.711, ivory)
      box(x, sill, 2.898, 0.492, 0.076, 17.824, sh ? white : wood, 203)
      box(x, tall - 0.23, 2.898, 0.342, 0.46, 17.731, ivory)
      for (let j = 0; j <= 14; j++) {
        const z = -5.829 + j * 1.251
        box(x, tall * 0.5, z, 0.236, tall, j % 2 ? 0.079 : 0.202, sh ? white : frame)
        if (!sh && j % 4 === 1) {
          for (let k = -2; k <= 2; k++)
            box(
              x + 0.067 * (k % 2) + 0.138,
              2.347,
              z + 0.086 * k,
              0.162,
              2.67,
              0.128,
              k % 2 ? 0xd8ceb9 : 0xbcb19d,
              210,
            )
        }
      }
      for (const y of [sill + 0.141, tall - 1.151, tall - 0.551])
        box(x, y, 2.924, 0.217, 0.069, 17.691, sh ? 0xe2e4e3 : frame)
      stool(x, 2.898, 0.277, 17.823)
    }
    windows(left)
    if (sh) windows(right)
    else {
      box(right, tall * 0.5, 2.898, 0.239, tall, 17.878, 0xe6dac2)
      box(right - 0.19, 0.531, 2.898, 0.223, 1.052, 17.717, oak, 203)
      stool(right - 0.088, 2.898, 0.354, 17.859)
    }
    // Interior return door stays on the same axis as the main reading room.
    box(mid, tall * 0.5, back, 18.582, tall, 0.211, ivory)
    box(mid, tall * 0.5, front, 18.582, tall, 0.209, sh ? ivory : 0xeee4d2)
    box(mid, 0.14, front + 0.126, 18.287, 0.268, 0.118, slate)
    for (const s of sides) {
      box(s * 0.534, 1.366, back - 0.187, 1.047, 2.729, 0.215, sh ? slate : oak, 203)
      box(s * 0.53, 1.64, back - 0.316, 0.806, 1.42, 0.061, 0x7d9194, 207)
      box(s * 0.11, 1.146, back - 0.371, 0.041, 0.483, 0.084, brass)
    }
    name('回到阅览室', 0, 3.087, back - 0.144, 1.693, 0.299, PI, '#fdedca', '#214f42')
    function leaf(x, z, scale) {
      const h = scale * 0.483
      B.col(x, z, 0, h, h * 0.46, sh ? 0xd1d2cf : 0x775745, 0, 12, h * 0.617)
      B.col(x, z, h - 0.061, h + 0.018, h * 0.637, ivory, 0, 12)
      for (let j = 0; j < 13; j++) {
        const a = 2.41 * j,
          u = x + scale * 0.229 * Math.sin(a),
          v = z + scale * 0.231 * Math.cos(a),
          y = h + 0.341 * scale + 0.293 * scale * random()
        B.tube(vec(x, h, z), vec(u, y, v), 0.014, 0x395536, 0, 5)
        B.ball(
          u,
          y,
          v,
          0.135 * scale,
          0.246 * scale,
          0.106 * scale,
          j % 2 ? 0x446044 : 0x628550,
          0,
          5,
          4,
        )
      }
      F.stump(x, z, 0.342 * scale)
      H.deskShade(x, z, 0.622, 0.648)
    }
    function chair(x, z, s) {
      const shade = sh ? black : oak
      for (const u of sides) {
        for (const v of sides) box(x + 0.214 * u, 0.243, z + 0.208 * v, 0.038, 0.496, 0.043, shade)
        box(x + 0.224 * u, 0.592, z + 0.207 * s, 0.047, 0.439, 0.052, shade)
      }
      box(x, 0.48, z, 0.536, 0.069, 0.517, sh ? 0x33383d : 0x526156, 209)
      box(x, 0.818, z + 0.236 * s, 0.528, 0.33, 0.076, shade, sh ? 0 : 203)
      if (sh) box(x, 0.84, z + 0.292 * s, 0.403, 0.212, 0.038, 0x3d4449, 210)
      else
        for (let i = -1; i <= 1; i++)
          box(x + 0.13 * i, 0.614, z + 0.229 * s, 0.025, 0.265, 0.031, oak, 203)
      stool(x, z, 0.546, 0.529)
    }
    function desk(x, z, n, divided = false) {
      const bay = sh ? 1.181 : 1.363,
        w = n * bay + 0.244,
        d = divided ? 1.513 : 0.956
      const board = sh ? ivory : wood,
        leg = sh ? frame : oak
      box(x, 0.735, z, w, 0.079, d, board, sh ? 0 : 203)
      box(x, 0.654, z, w - 0.076, 0.111, d - 0.135, leg, 203)
      for (const u of sides) {
        const v = x + (w * 0.5 - 0.094) * u
        for (const s of sides) box(v, 0.322, z + (d * 0.5 - 0.125) * s, 0.066, 0.688, 0.084, leg)
        box(v, 0.079, z, 0.063, 0.068, d - 0.118, leg)
      }
      stool(x, z, w, d)
      H.deskShade(x, z, w, d + 0.299)
      if (divided) {
        box(x, 1.087, z - 0.04, w, 0.606, 0.047, sh ? 0xd9e1e2 : 0x638077, 210)
        box(x, 1.39, z - 0.04, w + 0.012, 0.035, 0.092, sh ? white : wood)
        for (let j = 0; j <= n; j++) {
          const u = x + bay * (j - n * 0.5)
          if (sh && j > 0 && j < n) box(u, 1.082, z, 0.041, 0.616, d - 0.031, white)
          else box(u, 1.05, z - 0.04, 0.053, 0.597, 0.095, leg)
        }
      }
      for (let j = 0; j < n; j++) {
        const u = x + bay * (j - (n - 1) * 0.5),
          v = z + (divided ? 0.367 : 0.005)
        books.push([u, v])
        chair(u, v + 0.75, 1)
        if (divided) {
          chair(u, z - 1.126, -1)
          for (let k = 0; k < (j % 3) + 1; k++) {
            box(u + 0.23, 0.797 + 0.04 * k, z - 0.439, 0.285, 0.035, 0.245, paper)
            box(u + 0.23, 0.818 + 0.04 * k, z - 0.439, 0.297, 0.009, 0.253, k ? 0x975a34 : 0x4a6968)
          }
          box(u, 1.135, z - 0.008, 0.294, 0.09, 0.041, 0x687d77)
          if (sh)
            for (let s of sides) box(u + s * 0.069, 1.137, z + 0.017, 0.072, 0.043, 0.011, white)
        }
      }
    }
    if (sh) {
      // Slatted oak ceiling, dark chairs and shared study desks. Square
      // columns divide the rows of desks from the long window carrels.
      for (let z of [-3.315, -0.044, 3.226, 6.492]) {
        for (let x of [-3.483, 3.423]) desk(x, z, 4)
      }
      for (let z of [-3.044, 1.193, 5.915]) {
        desk(9.258, z, 3, true)
        box(6.811, 1.852, z, 0.672, 3.719, 0.726, ivory)
        box(6.811, 0.145, z, 0.731, 0.28, 0.789, slate)
        stool(6.811, z, 0.739, 0.793)
      }
      box(0, 1.97, front + 0.123, 5.181, 3.782, 0.122, 0xf0efe9)
      for (let j = -1; j <= 1; j++) {
        box(2.373 + j * 6.536, tall - 0.259, front + 0.287, 4.683, 0.298, 0.34, 0xc9cbc7)
        box(2.383 + j * 6.536, tall - 0.391, front + 0.467, 4.459, 0.111, 0.066, 0x838d8e)
        if (j !== 1) continue
        box(2.383 + j * 6.536, 1.432, front + 0.195, 4.17, 2.355, 0.109, 0xe4eff0, 207)
        for (let k = -4; k <= 4; k++)
          box(2.383 + j * 6.536 + k * 0.497, 1.432, front + 0.289, 0.035, 2.496, 0.073, white)
      }
      box(0, 2.419, front + 0.394, 3.814, 0.728, 0.073, 0xf5f6f1)
      name('四楼开放阅览区', 0, 2.471, front + 0.445, 3.288, 0.455, 0, '#325162')
      name('沙河图书馆', 0, 1.952, front + 0.299, 1.704, 0.241, 0, '#345768')
      for (const x of [-6.047, 6.676]) leaf(x, 8.986, 0.967)
    } else {
      for (const x of [-3.74, 3.743]) {
        for (const z of [-1.834, 2.377, 6.775]) desk(x, z, 3, true)
      }
      periodicals(H, B, F, front)
      for (const z of [-1.56, 3.219, 7.378]) {
        const x = 9.121
        box(x, 0.998, z, 0.89, 1.996, 2.686, oak, 203)
        stool(x, z, 0.926, 2.731)
        for (const side of sides) {
          const b = Campus.bay({ B }, x, z, side * PI * 0.5)
          for (let j = 0; j < 4; j++) {
            b.box(0, 0.315 + j * 0.426, 0.429, 2.456, 0.394, 0.095, 0x93774f, 216)
            b.box(0, 0.505 + j * 0.426, 0.484, 2.535, 0.059, 0.116, wood, 203)
          }
          for (let i = -1; i <= 1; i++)
            b.box(i * 1.249, 1.042, 0.48, 0.056, 1.826, 0.087, wood, 203)
          b.sign('过刊合订本', 0, 1.854, 0.547, 1.436, 0.209, '#ebdfa8', '#255347')
        }
      }
      leaf(-5.624, 9.887, 1.16)
      leaf(5.192, 10.422, 1.09)
    }
    H.mountBooks(B, books)
  }

  // Each front cover opens a separate spread in the virtual campus guide.
  // These are tour illustrations, independent of the library's real holdings.
  function periodicals(H, B, F, front) {
    const desk = front + 0.578
    const topics = [
      [4, '馆藏', '#865533'],
      [31, '碧玉池', '#246458'],
      [2, '信电', '#25455c'],
      [14, '剧场', '#a24936'],
      [6, '山麓', '#4c6343'],
      [1, '求是路', '#816236'],
      [22, '运动', '#295d67'],
      [9, '科学馆', '#385475'],
    ]
    B.box(1.347, 1.163, desk, 13.682, 2.329, 0.693, oak, 203)
    F.rect(1.347, desk, 13.775, 0.929, 'building')
    B.box(1.347, 2.293, desk, 13.915, 0.172, 0.848, wood, 203)
    for (let k = 0; k < 3; k++) {
      const y = 0.202 + k * 0.395
      B.box(1.347, y + 0.18, desk + 0.371, 13.491, 0.355, 0.207, 0x947354, 216)
      B.box(1.347, y, desk + 0.357, 13.68, 0.057, 0.381, wood, 203)
    }
    const atlas = canvas(1536, 512),
      c = atlas.getContext('2d')
    const tex = new T.CanvasTexture(atlas)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    const mat = new T.MeshBasicMaterial({ map: tex })
    for (const [j, [issue, title, colour]] of topics.entries()) {
      const x = (j - 3.5) * 1.486 + 1.347
      B.box(x - 0.743, 1.227, desk + 0.456, 0.069, 2.127, 0.135, wood, 203)
      B.box(x, 1.84, desk + 0.364, 1.402, 0.941, 0.062, 0x664d37, 203)
      B.box(x, 1.401, desk + 0.47, 1.393, 0.046, 0.172, 0xcdad71)
      const off = j * 192
      c.fillStyle = colour
      c.fillRect(off, 0, 192, 510)
      c.fillStyle = '#f2e7ca'
      c.font = 'bold 19px "Microsoft YaHei",sans-serif'
      c.fillText('玉泉漫游', off + 14, 33)
      c.font = 'bold 39px serif'
      c.fillText(title, off + 14, 87, 166)
      c.strokeStyle = '#cda96f'
      c.lineWidth = 1.8
      for (let d = 0; d < 10; d++) {
        c.beginPath()
        c.ellipse(off + 95, 171, 14 + d * 6.88, 17 + d * 4.665, j * 0.328, 0, PI * 2)
        c.stroke()
      }
      c.font = '18px sans-serif'
      c.fillText('第 0' + (j + 1) + ' 辑', off + 14, 254)
      c.fillRect(off + 110, 239, 61, 18)
      const geo = new T.PlaneGeometry(0.531, 0.769),
        uv = geo.attributes.uv
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, (off + 1 + uv.getX(i) * 190) / 1536, 1 - ((1 - uv.getY(i)) * 272) / 512)
      const panel = new T.Mesh(geo, mat)
      panel.position.set(x, 1.841, desk + 0.499)
      panel.userData = { kind: 'issue', issue }
      H.scene.add(panel)
    }
    B.sign('报 刊 阅 览 室', 1.347, 3.153, front + 0.254, 4.831, 0.627, 0, '#215247')
    B.sign('点选封面  ·  读玉泉校园导览', 1.347, 2.614, front + 0.241, 3.895, 0.237, 0, '#714624')
  }
  Campus.readingHalls = {
    沙河图书馆: {
      ...window.CampusBuildings.reading.沙河图书馆,
      pitch: -0.034,
      altitude: 12.39,
      hint: '沿中间过道到窗边，点书阅读，V 回到一楼',
      build: annex,
    },
    玉泉图书馆: {
      ...window.CampusBuildings.reading.玉泉图书馆,
      pitch: -0.047,
      altitude: 16.74,
      edition: '玉泉漫游   /   校园特刊',
      hint: '走到报刊架前点封面阅读，按 M 定位，V 返回',
      build: annex,
    },
  }
})()
