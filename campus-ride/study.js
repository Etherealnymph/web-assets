/* Full-scale illustrative rooms. Geometry uses the same collision map, window
   view, local shadow camera and lighting as the teaching halls. No room plans
   or identifying details of real residents are represented here. */
;(() => {
  const { PI, TAU, vec, Draw, rng, tint } = Campus
  const porcelain = 0xf4f0e7,
    paper = 0xf7eed5,
    stone = 0xadafa9,
    brass = 0xc6a467,
    steel = 0x5d6b70,
    ink = 0x293941,
    timber = 0xbf8e61,
    oak = 0xd0a475,
    walnut = 0x835438,
    teal = 0x38696d,
    glass = 0x698891,
    amber = 0xe2b053
  const binding = [
    0x784230, 0xc69044, 0x465e6c, 0x78a19c, 0x664a46, 0xdaece8, 0xf0dea3, 0x72848d, 0x714535,
    0xb7603c, 0x324f54, 0xb89962,
  ]

  // The computer screen is a live link to the campus map. One texture is
  // shared by the desks and repainted for each residence, even on cache hits.
  function monitor(H, x, y, z, angle = 0, w = 0.438, h = 0.274) {
    const { T } = Campus
    if (!H.desktop) {
      const texture = new T.CanvasTexture(Campus.canvas(704, 440))
      texture.colorSpace = T.SRGBColorSpace
      texture.anisotropy = 4
      H.desktop = new T.MeshBasicMaterial({ map: texture })
    }
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), H.desktop)
    panel.position.set(x, y, z)
    panel.rotation.y = angle
    panel.userData.kind = 'desktop'
    H.targets.push(panel)
    H.scene.add(panel)
  }
  function showDesktop(H) {
    const screen = H.desktop.map,
      c = screen.image.getContext('2d')
    const grad = c.createLinearGradient(0, 0, 684, 440)
    grad.addColorStop(0, '#102f3b')
    grad.addColorStop(1, '#165453')
    c.fillStyle = grad
    c.fillRect(0, 0, 704, 440)
    const text = (v, x, y, size, color, max = 590) => {
      c.fillStyle = color
      c.font = '600 ' + size + 'px "Microsoft YaHei",sans-serif'
      c.fillText(v, x, y, max)
    }
    text(H.site.campus + '　/　校园地图', 33, 60, 30, '#dceee6')
    text(H.place[1], 34, 171, 48, '#f3df9e', 292)
    text('学生生活区', 36, 224, 28, '#c7e5df')
    c.fillStyle = '#d6e8d9'
    c.fillRect(34, 307, 273, 84)
    text('查看地图　→', 53, 361, 34, '#163338')
    const [a, b, e, f] = H.site.range,
      scale = Math.min(283 / (e - a), 287 / (f - b))
    const xy = (x, z) => [515 + (x - (a + e) / 2) * scale, 232 + (z - (b + f) / 2) * scale]
    c.beginPath()
    for (const r of H.site.chapters) c.lineTo(...xy(r[2], r[3]))
    c.closePath()
    c.lineWidth = 4
    c.lineJoin = 'round'
    c.strokeStyle = '#89cbac'
    c.stroke()
    c.fillStyle = '#ecedcf'
    for (let r of H.site.chapters) {
      const [u, v] = xy(r[2], r[3])
      c.fillRect(u - 4.5, v - 4.5, 9, 9)
    }
    const [x, z] = xy(H.place[2], H.place[3])
    for (const [r, color] of [
      [16, '#fff7d4'],
      [10, '#ec8051'],
    ]) {
      c.fillStyle = color
      c.beginPath()
      c.arc(x, z, r, 0, TAU)
      c.fill()
    }
    screen.needsUpdate = true
  }
  function yqGallery(B) {
    const box = (...args) => B.box(...args)
    const label = (text, x, y, z, w, h, color = '#f9eee3') =>
      B.sign(text, x, y, z, w, h, 0, color, '', 'sans')
    const green = 0x265551,
      porcelain = 0xeae3cc
    // Mechanical engineering history wall with inset coffer panels. Exhibit
    // titles are thematic, never copies of the photographed institutional posters.
    for (let s of [-1, 1]) {
      const x = s < 0 ? -3.928 : 4.204,
        w = s < 0 ? 5.42 : 6.04
      box(x, 1.89, 6.654, w, 3.61, 0.107, s < 0 ? 0x254d62 : green)
      label(
        s < 0 ? '信电展廊　·　信号与系统' : '回望 2016　·　机械工程展',
        x,
        3.129,
        6.722,
        3.902,
        0.342,
        '#f5d889',
      )
    }
    for (let i = -2; i <= 3; i++) {
      const x = 1.332 + i * 3.063
      for (let j = 0; j < 2; j++) {
        const z = 7.86 + j * 2.414
        box(x, 3.534, z, 3.034, 0.101, 2.376, 0x7da79f)
        for (const q of [-1, 1]) {
          box(x + q * 1.424, 3.442, z, 0.257, 0.236, 2.426, 0xf2eedf)
          box(x, 3.439, z + q * 1.128, 3.059, 0.242, 0.224, 0xf5efdb)
        }
        for (let k = 0; k < 6; k++) {
          const a = (k * TAU) / 6
          box(
            x + 0.35 * Math.cos(a),
            3.46,
            z + 0.35 * Math.sin(a),
            0.196,
            0.033,
            0.21,
            porcelain,
            0,
            a,
          )
        }
        B.col(x, z, 3.396, 3.482, 0.254, 0xffefcd, 201, 16)
      }
    }
  }
  const { dormPlan } = window.CampusBuildings
  function studyInterior(H, B, F) {
    const key = H.site.key,
      shahe = key === 's',
      yuquan = key === 'y',
      dorm = H.kind === 'dorm',
      layout = H.layout,
      volume = H.place[1],
      old = volume.includes('古籍'),
      fine = volume.includes('方闻'),
      reading = volume.includes('基础'),
      medical = volume.includes('农医'),
      meihua = key === 'z',
      main = !dorm && !old && !fine && !medical && !reading && !shahe && !yuquan && !meihua,
      single = !!H.residence?.single,
      shaheBeds = H.residence?.beds,
      six = shaheBeds === 6,
      apartment = H.residence?.group,
      balcony = H.residence?.balcony,
      internal = six || H.residence?.privateBath,
      capacity = shaheBeds ?? H.residence?.capacity,
      traditional = H.residence?.traditional,
      bunks = apartment === 'A' || H.residence?.bunk,
      cheng = layout === 'chengTwin' || layout === 'chengSingle',
      suite = layout === 'suite',
      twin = cheng || suite || layout === 'twin' || layout === 'iecTwin' || single,
      mode = +layout.slice(-1) || 0,
      random = rng((shahe ? 310 : yuquan ? 426 : 831) + mode),
      warm = shahe || old || fine || yuquan || meihua,
      frame = old ? 0x58382c : shahe ? 0x56483f : yuquan ? 0x635f4d : 0x3a5054,
      plank = old ? 0x875636 : shahe ? 0x996445 : yuquan ? 0xa2704b : 0xcfa478,
      accent = old
        ? 0x743b30
        : yuquan
          ? 0x23544e
          : shahe
            ? 0x305775
            : medical
              ? 0x387566
              : fine
                ? 0x885138
                : 0x365f72,
      accentCSS = '#' + accent.toString(16).padStart(6, '0')
    const box = (...a) => B.box(...a),
      rect = (x, z, w, d) => F.rect(x, z, w, d, 'building'),
      solid = (x, y, z, w, h, d, c, id = 0) => {
        box(x, y, z, w, h, d, c, id)
        rect(x, z, w, d)
        H.deskShade(x, z, w, d)
      },
      rod = (x, y, z, u, v, w, r, c, id = 0, n = 6) =>
        B.tube(vec(x, y, z), vec(u, v, w), r, c, id, n),
      sign = (label, x, y, z, w, h, col = '#f9f3d9', ang = 0, bg = '') =>
        B.sign(label, x, y, z, w, h, ang, col, bg, 'sans'),
      chip = (x, y, z, w, h, text, c = accent) => {
        box(x, y, z, w, h, 0.104, c)
        sign(text, x, y, z + 0.055, Math.min(w * 0.9, text.length * h * 0.54), h * 0.67)
      }
    function foliage(x, z, scale = 0.82, y = 0) {
      const h = 0.393 * scale
      B.col(x, z, y, y + h, 0.175 * scale, 0xb19b83, 0, 16, 0.246 * scale)
      B.col(x, z, y + h - 0.04, y + h + 0.018, 0.253 * scale, 0xeee2cb, 0, 16)
      B.col(x, z, y + h + 0.018, y + h + 0.024, 0.224 * scale, 0x584332, 0, 16)
      for (let j = 0; j < 13; j++) {
        const a = j * 2.4,
          r = scale * (0.06 + random() * 0.29)
        const p = vec(
          x + Math.cos(a) * r,
          y + h + (random() * 0.55 + 0.15) * scale,
          z + Math.sin(a) * r,
        )
        rod(x, y + h, z, p.x, p.y, p.z, 0.012 * scale, 0x42532d, 0, 4)
        B.ball(
          p.x,
          p.y,
          p.z,
          0.095 * scale,
          0.196 * scale,
          0.104 * scale,
          j % 2 ? 0x719758 : 0x4a733c,
          0,
          6,
          4,
        )
      }
      if (!y) {
        F.stump(x, z, scale * 0.31)
        H.deskShade(x, z, 0.42 * scale, 0.42 * scale)
      }
    }
    function pendant(x, z, y, r = 0.3) {
      if (fine) {
        // Suspended, timber-framed luminous boxes in the Fangwen reading hall.
        for (let s of [-1, 1])
          for (let t of [-1, 1])
            rod(
              x + s * 0.576,
              3.718,
              z + t * 0.394,
              x + s * 0.576,
              3.153,
              z + t * 0.394,
              0.011,
              walnut,
            )
        box(x, 2.951, z, 1.412, 0.383, 0.978, 0xffeed1, 201)
        for (let q of [-1, 1]) {
          for (let t of [-1, 1]) {
            box(x + q * 0.707, 2.952, z + t * 0.492, 0.032, 0.404, 0.033, walnut, 203)
            box(x, 2.948 + t * 0.195, z + q * 0.49, 1.462, 0.026, 0.036, walnut, 203)
            box(x + q * 0.707, 2.948 + t * 0.195, z, 0.032, 0.026, 1.044, walnut, 203)
          }
          box(x + q * 0.232, 2.748, z, 0.018, 0.019, 0.966, walnut)
        }
        box(x, 2.747, z, 1.426, 0.017, 0.019, walnut)
        return
      }
      rod(x, 3.76, z, x, y + 0.08, z, 0.014, steel)
      B.col(x, z, y - 0.006, y + 0.202, r, porcelain, 0, 18, 0.55 * r)
      B.col(x, z, y - 0.023, y, r * 0.95, 0xffe7af, 214, 18)
      B.col(x, z, y + 0.18, y + 0.27, 0.063, brass, 0, 9)
    }
    function chair(x, z, c = teal, s = 1, soft = false) {
      const w = soft ? 0.69 : 0.48
      for (const j of [-1, 1]) {
        for (const k of [-1, 1])
          rod(
            x + j * w * 0.44,
            0.017,
            z + k * 0.21,
            x + j * w * 0.35,
            0.42,
            z + k * 0.16,
            0.025,
            warm ? walnut : steel,
            0,
            5,
          )
        box(x + j * w * 0.381, 0.634, z + 0.206 * s, 0.036, 0.43, 0.044, frame)
        if (soft) box(x + j * w * 0.478, 0.554, z, 0.11, 0.334, 0.51, c, 210)
      }
      box(x, 0.438, z, w, soft ? 0.16 : 0.086, soft ? 0.58 : 0.472, c, 210)
      box(x, 0.797, z + 0.226 * s, w, soft ? 0.672 : 0.342, soft ? 0.119 : 0.065, c, 210)
      if (soft) box(x, 0.92, z + 0.162 * s, w - 0.09, 0.31, 0.074, tint(c, 1.09), 210)
    }
    function books(x, y, z, n, turned = false) {
      for (let i = 0; i < n; i++) {
        const a = 0.15 * random() - 0.075
        box(
          x,
          0.026 + y + i * 0.054,
          z,
          turned ? 0.214 : 0.297,
          0.049,
          turned ? 0.282 : 0.21,
          binding[(i * 3 + Math.floor(random() * 10)) % 12],
          0,
          a,
        )
        box(
          x,
          0.026 + y + i * 0.054,
          z,
          turned ? 0.218 : 0.303,
          0.031,
          turned ? 0.26 : 0.194,
          paper,
          0,
          a,
        )
      }
    }
    function readingTable(x, z, booth = false, style = 0) {
      const w = booth ? 1.61 : 2.55,
        d = booth ? 0.97 : 1.25,
        color = booth ? 0x668785 : yuquan ? 0x8d6041 : shahe ? 0x396962 : 0x7f6657
      for (const u of [-1, 1]) {
        if (booth) {
          box(x + u * w * 0.5, 0.73, z, 0.073, 1.43, d + 0.17, 0xbdc9c2, 210)
          box(x + u * w * 0.5, 0.59, z, 0.067, 1.06, d + 0.21, 0x668580, 210)
        } else {
          for (const v of [-1, 1])
            box(
              x + u * (w * 0.5 - 0.14),
              0.39,
              z + v * (d * 0.5 - 0.1),
              0.073,
              0.77,
              0.077,
              warm ? walnut : steel,
            )
          box(x + u * (w * 0.5 - 0.14), 0.091, z, 0.08, 0.08, d - 0.13, warm ? walnut : steel)
        }
      }
      box(x, 0.734, z, w, 0.08, d, old ? plank : oak, 203)
      if (booth) {
        box(x, 0.893, z - 0.48, w, 1.109, 0.081, 0x98afad, 210)
        box(x, 1.38, z - 0.4, w - 0.02, 0.056, 0.149, plank, 203)
        box(x, 1.332, z - 0.378, w - 0.31, 0.025, 0.058, porcelain, 201)
      } else {
        for (const u of [-1, 1]) {
          box(x + 0.925 * u, 1.03, z - 0.395, 0.028, 0.54, 0.036, frame)
          box(x + 0.925 * u, 0.78, z - 0.395, 0.175, 0.028, 0.139, steel)
        }
        box(x, 1.32, z - 0.395, 2.116, 0.093, 0.147, frame)
        box(x, 1.267, z - 0.393, 2.084, 0.027, 0.126, porcelain, 214)
        books(x - 0.94, 0.78, z + 0.19, style ? 4 : 2)
        if (style) foliage(x + 1.025, z + 0.156, 0.39, 0.781)
        else {
          B.col(x + 0.96, z + 0.15, 0.779, 1.061, 0.047, accent, 0, 10)
          B.col(x + 0.96, z + 0.15, 1.06, 1.08, 0.05, stone, 0, 10)
        }
      }
      chair(x, z + 0.921, color, 1, style === 1)
      rect(x, z, w + 0.05, d + 0.03)
      rect(x, z + 0.92, 0.57, 0.52)
      H.deskShade(x, z + 0.168, w, d + 0.54, 0.38)
      tables.push([x, z])
    }
    function shelf(x, z, w, rows = 5, sgn = 1, warmLight = false) {
      const h = 0.26 + rows * 0.381,
        bays = Math.round(w / 1.13),
        bay = w / bays,
        back = old ? 0x64402d : shahe ? 0x8b5c40 : 0x735840
      box(x, h * 0.5, z - 0.184 * sgn, w, h, 0.082, back, 203)
      box(x, h - 0.03, z, w + 0.049, 0.1, 0.472, plank, 203)
      box(x, 0.062, z, w, 0.124, 0.431, plank, 203)
      for (let j = 0; j <= bays; j++)
        box(x - w / 2 + bay * j, h * 0.5, z, 0.045, h, 0.442, plank, 203)
      rect(x, z, w, 0.48)
      H.deskShade(x, z, w, 0.473)
      for (let j = 0; j < rows; j++) {
        const y = 0.156 + j * 0.381
        box(x, y, z, w, 0.043, 0.447, plank, 203)
        if (warmLight) box(x, y + 0.34, z + 0.179 * sgn, w - 0.08, 0.022, 0.055, brass, 214)
        for (let k = 0; k < bays; k++) {
          const left = x - w * 0.5 + k * bay + 0.028
          let filled = 0.012
          const family = Math.floor(random() * binding.length)
          while (filled < bay - 0.17) {
            const width = old ? 0.131 : 0.046 + random() * 0.058,
              ht = old ? 0.251 : 0.202 + 0.12 * random(),
              u = left + filled + width * 0.5,
              colour = old
                ? [0x3e5062, 0x354556, 0x979375][k % 3]
                : binding[random() < 0.55 ? family : Math.floor(random() * binding.length)]
            const depth = 0.227 + random() * 0.041
            box(u, y + 0.022 + 0.5 * ht, z + 0.046 * sgn, width, ht, depth, colour, 212)
            if (random() > 0.19 || old)
              box(
                u,
                old ? y + 0.18 : y + 0.074,
                z + (0.052 + depth * 0.5) * sgn,
                width * 0.73,
                old ? 0.112 : 0.034,
                0.012,
                paper,
              )
            if (random() > 0.66)
              box(
                u,
                y + ht - 0.033,
                z + (0.054 + depth * 0.5) * sgn,
                width * 0.79,
                0.009,
                0.008,
                brass,
              )
            filled += width + 0.005
          }
        }
      }
    }
    function carpet(x, z, w, d, c) {
      box(x, 0.006, z, w, 0.008, d, c, 209)
      for (let i of [-1, 1])
        box(x + i * (w / 2 - 0.14), 0.013, z, 0.044, 0.005, d - 0.05, tint(c, 1.36), 210)
    }
    function bench(x, z, w, color = plank) {
      solid(x, 0.245, z, w, 0.492, 0.71, color, 210)
      box(x, 0.698, z + 0.28, w, 0.491, 0.164, color, 210)
      for (let j of [-1, 1]) box(x + j * (w / 2 - 0.08), 0.506, z, 0.142, 0.31, 0.75, color, 210)
      for (let j = 0; j < 3; j++)
        box(
          x + ((j - 1) * (w - 0.28)) / 3,
          0.493,
          z - 0.048,
          (w - 0.34) / 3,
          0.113,
          0.547,
          tint(color, 1.09),
          210,
        )
    }
    const tables = []
    F.rect(2.43, 2.85, 18.23, 17.44, 'paved')
    if (balcony) F.rect(0, -7, 5.271, 2.68, 'paved')
    const wall = (l, r, z, col = porcelain, h = 3.81) => {
      solid((l + r) / 2, h * 0.5, z, r - l, h, 0.18, col)
      box((l + r) / 2, 0.077, z, r - l, 0.154, 0.216, frame)
    }
    const plankTop =
      (!dorm && (shahe || main || old)) || layout === 'loft2' || layout === 'shahe4-2'
    box(
      2.43,
      -0.096,
      2.85,
      18.73,
      0.19,
      17.94,
      old ? 0xac8668 : yuquan ? 0xd8d2c6 : dorm ? 0xd4caba : 0xc9c4b7,
      202,
    )
    box(2.43, 3.88, 2.85, 18.73, 0.16, 17.94, plankTop ? 0x483f3a : 0xefefe7, 208)
    if (fine) {
      for (let i = -6.082; i < 6.147; i += 1.118) {
        box(i, 3.743, 0.126, 1.1, 0.091, 12.107, 0xc78e54, 203)
        if (i < -5.2 || i > 5.43) box(i, 3.211, 0.126, 1.106, 1.034, 12.127, 0xb07c45, 203)
      }
    }
    if (plankTop) {
      for (let i = -6.68; i < 11.68; i += 0.214) box(i, 3.718, 2.85, 0.096, 0.17, 17.65, plank, 203)
    }
    for (let i = -2; i <= 3; i++)
      for (let j = -2; j <= 3; j++) {
        const x = 1.18 + i * 3.12,
          z = 2.296 + j * 2.88
        if (shaheBeds && z > 6.61) continue
        if (cheng && Math.abs(x) < 2.4 && z < 6.6) continue
        if (traditional && Math.abs(x) < 2.4 && z < 6.6) continue
        if ((dorm && j % 2) || (fine && x < 6 && z < 6.2)) continue
        box(x, 3.645, z, 0.276, 0.112, 1.78, steel)
        box(x, 3.581, z, 0.233, 0.027, 1.74, porcelain, 201)
      }
    if (cheng)
      for (let z of [-3.51, 1.87]) {
        box(0, 3.738, z, 0.214, 0.133, 1.915, steel)
        box(0, 3.648, z, 0.173, 0.062, 1.873, porcelain, 201)
      }
    wall(-6.73, -1.116, 11.67)
    wall(1.116, 11.7, 11.67)
    for (let s of [-1, 1]) {
      box(s * 1.071, 1.38, 11.563, 0.123, 2.74, 0.267, plank, 203)
      box(s * 0.51, 1.33, 11.62, 1.007, 2.639, 0.189, plank, 203)
      box(s * 0.51, 1.604, 11.506, 0.848, 0.98, 0.055, glass, 207)
      box(s * 0.15, 1.13, 11.43, 0.058, 0.493, 0.124, brass)
    }
    box(0, 3.184, 11.658, 2.28, 1.29, 0.215, porcelain)
    sign('出 口    /    回 到 校 园', 0, 2.949, 11.533, 1.8, 0.209, '#fcf2d9', PI, '#265c4a')
    sign(H.site.campus, 4.79, 2.02, 11.53, 3.076, 0.404, accentCSS, PI)
    sign(
      H.site.area + '  ·  ' + (dorm ? '学生生活空间' : '阅览空间'),
      4.79,
      1.437,
      11.53,
      3.76,
      0.334,
      accentCSS,
      PI,
    )
    for (const x of [-6.725, 11.642]) {
      if (dorm) box(x, 2.114, 2.845, 0.039, 2.616, 17.627, 0xd1e3eb, 235)
      solid(x, 0.412, 2.841, 0.238, 0.824, 17.7, porcelain)
      box(x, 0.849, 2.85, 0.434, 0.089, 17.6, plank, 203)
      box(x, 3.604, 2.85, 0.254, 0.436, 17.6, porcelain)
      for (let j = 0; j <= 12; j++)
        box(x, 2.119, -5.886 + j * 1.451, 0.146, 2.621, j % 3 ? 0.062 : 0.232, frame)
      for (let y of [1.02, 2.935, 3.312]) box(x, y, 2.84, 0.152, 0.067, 17.57, frame)
    }
    // The lounge can be reached directly through the corridor on the right.
    bench(-4.21, 10.991, 3.068, accent)
    bench(8.87, 10.992, 2.891, warm ? 0x9b6c55 : 0x547174)
    foliage(-6.005, 10.809, 1.37)
    foliage(10.996, 10.871, 1.13)
    function dormRoom() {
      if (shaheBeds) {
        // Exposed conduit, small circular fixtures and a dark plinth in
        // the shared corridor. Keep the side doors and signage clear.
        box(2.439, 0.003, 9.137, 18.21, 0.012, 4.793, 0x807975)
        for (const [lo, hi, z] of [
          [-6.56, -4.86, 6.752],
          [-3.12, -1.301, 6.752],
          [1.303, 6.515, 6.752],
          [9.25, 11.47, 6.752],
          [-6.55, -1.132, 11.535],
          [1.14, 11.47, 11.535],
        ]) {
          box((lo + hi) / 2, 0.113, z, hi - lo, 0.222, 0.075, 0x74392b, 203)
        }
        const wire = 0xdbdad4
        for (const z of [7.033, 11.178]) {
          rod(-6.564, 3.58, z, 11.473, 3.58, z, 0.0245, wire)
          for (const x of [-5.04, -1.562, 1.546, 6.167, 9.556]) {
            const a = z < 8 ? 6.793 : 11.47
            rod(x, 3.58, z, x, 3.373, a, 0.028, wire)
            rod(x, 3.373, a, x, 2.328, a, 0.028, wire)
            box(x, 2.333, a, 0.146, 0.192, 0.11, 0xf0e7d8)
            box(x, 3.59, z, 0.065, 0.079, 0.068, steel)
          }
        }
        for (const x of [-4.39, -0.173, 4.198, 8.74]) {
          rod(x, 3.58, 7.024, x, 3.58, 11.157, 0.023, wire)
          rod(x, 3.703, 9.12, x, 3.463, 9.12, 0.073, frame)
          B.col(x, 9.12, 3.442, 3.523, 0.315, steel, 0, 20)
          B.ball(x, 3.45, 9.12, 0.28, 0.127, 0.28, porcelain, 201, 16, 6)
        }
      }
      const duvet = cheng
          ? [0xc0cdc7, 0xe0ded0, 0xd8dfdf, 0xe0ceb8]
          : suite
            ? [0xa6b7b8, 0xbfd2c9, 0xc9d4d8, 0xb1ada2]
            : [0x86a6b2, 0x718a77, 0x6c7c9b, 0xbd8971],
        curtain =
          apartment === 'A'
            ? 0x907953
            : traditional
              ? 0x4672ac
              : yuquan && !twin
                ? 0x44648e
                : cheng
                  ? 0xb49e84
                  : yuquan && twin
                    ? 0xbdab87
                    : [0x68819a, 0x498083, 0x887365][mode],
        wallPaint = cheng
          ? 0xf0f0ec
          : suite
            ? 0xf3eedf
            : twin
              ? 0xead8c4
              : shahe
                ? 0xdae6df
                : yuquan
                  ? 0xe5e2cf
                  : 0xe3eafa,
        table = apartment
          ? 0xd5b581
          : cheng
            ? 0xbc8a58
            : twin
              ? 0xb28051
              : yuquan
                ? traditional
                  ? 0x956342
                  : 0xb98852
                : mode === 1
                  ? 0xd4b07b
                  : 0xc49c72
      if (apartment === 'A') {
        box(0, 0.006, 0.357, 5.238, 0.014, 12.291, 0x8f8881)
      }
      if (traditional) {
        // Long boards, a strip light on the axis and one tall end window.
        box(0, 0.006, 0.357, 5.238, 0.014, 12.291, 0x9c5835, 236)
        for (const z of [-2.916, 1.35]) {
          box(0, 3.689, z, 0.344, 0.13, 1.987, steel)
          for (const s of [-1, 1])
            rod(0.079 * s, 3.588, z - 0.913, 0.079 * s, 3.588, z + 0.913, 0.043, porcelain, 201, 10)
        }
      }
      // Chengyue rooms have desks facing the side walls, with upper
      // cabinets, low storage and a clear continuous aisle to the sash.
      function sideDesk(q, z = -3.88) {
        const x = q * 2.19
        solid(x, 0.774, z, 0.813, 0.071, 2.06, table, 203)
        for (const k of [-1, 1]) {
          box(x, 0.365, z + k * 0.971, 0.748, 0.739, 0.054, table, 203)
          box(q * 2.347, 2.056, z + 0.922 * k, 0.456, 0.988, 0.043, table, 203)
          box(q * 2.347, 2.052 + 0.47 * k, z, 0.456, 0.049, 1.879, table, 203)
        }
        box(q * 2.335, 2.056, z - 0.486, 0.431, 0.065, 0.856, table, 203)
        box(q * 2.527, 2.067, z, 0.044, 0.857, 1.812, 0x996844, 203)
        box(q * 2.347, 2.054, z - 0.028, 0.452, 0.898, 0.041, table, 203)
        if (apartment === 'A') {
          // A full row of open pigeonholes above the linked desks.
          box(q * 2.345, 2.056, z + 0.446, 0.448, 0.041, 0.91, table, 203)
          box(q * 2.342, 2.052, z + 0.43, 0.427, 0.931, 0.031, table, 203)
          for (let r = 0; r < 2; r++) {
            const p = z + 0.676
            box(q * 2.371, 1.697 + 0.46 * r, p, 0.253, 0.177, 0.316, r ? 0x839692 : 0xdeb375, 210)
            box(q * 2.234, 1.708 + 0.46 * r, p, 0.029, 0.066, 0.098, 0xffefd9)
          }
        } else {
          box(q * 2.089, 2.057, z + 0.435, 0.055, 0.871, 0.877, oak, 203)
          box(q * 2.049, 2.013, z + 0.107, 0.042, 0.139, 0.029, steel)
        }
        box(q * 2.317, 1.545, z, 0.191, 0.029, 1.736, paper, 201)
        for (let j = 0; j < 7; j++) {
          const y = 0.187 + random() * 0.093
          box(q * 2.292, 1.609 + y / 2, z - 0.811 + j * 0.077, 0.17, y, 0.068, binding[j])
        }
        books(q * 2.286, 2.09, z - 0.343, 3, true)
        // The desk light, laptop and pinboard stay clear of the chair view.
        box(q * 2.564, 1.185, z, 0.051, 0.651, 1.823, 0xcbb180, 203)
        for (let j of [-1, 1]) {
          box(q * 2.53, 1.252, z + 0.532 * j, 0.012, 0.273, 0.207, j > 0 ? 0xf5f1d7 : 0xffdf8e)
          box(q * 2.516, 1.371, z + 0.532 * j, 0.024, 0.021, 0.021, accent)
          for (let l = 0; l < 5; l++)
            box(q * 2.515, 1.31 - l * 0.032, z + 0.535 * j, 0.013, 0.007, 0.146, 0x99947c)
        }
        box(x, 0.825, z, 0.361, 0.032, 0.502, steel)
        box(q * 2.35, 1, z, 0.036, 0.333, 0.508, ink)
        monitor(H, q * 2.328, 1.004, z, (-q * PI) / 2, 0.475, 0.292)
        for (let j = -5; j <= 5; j++)
          for (let l = 0; l < 4; l++)
            box(q * (2.159 + l * 0.039), 0.846, z + j * 0.039, 0.032, 0.011, 0.033, ink)
        box(q * 2.064, 0.844, z, 0.083, 0.009, 0.156, stone)
        books(q * 2.043, 0.813, z + 0.674, 3, true)
        B.col(q * 2.206, z - 0.737, 0.81, 0.852, 0.106, brass)
        rod(q * 2.206, 0.85, z - 0.737, q * 2.206, 1.204, z - 0.737, 0.016, brass)
        B.col(q * 2.206, z - 0.737, 1.185, 1.321, 0.122, porcelain, 201, 14, 0.06)
        box(q * 2.175, 0.374, z + 0.675, 0.763, 0.721, 0.459, table, 203)
        for (let j = 0; j < 3; j++) {
          box(q * 1.784, 0.161 + 0.22 * j, z + 0.675, 0.052, 0.207, 0.439, oak, 203)
          box(q * 1.742, 0.203 + 0.22 * j, z + 0.675, 0.044, 0.027, 0.124, brass)
        }
        // Bentwood chair facing the monitor.
        const u = q * 1.397
        box(u, 0.464, z, 0.478, 0.063, 0.504, walnut, 203)
        for (let s of [-1, 1]) {
          for (let k of [-1, 1])
            box(
              u + q * s * 0.211,
              s < 0 ? 0.472 : 0.227,
              z + 0.213 * k,
              0.041,
              s < 0 ? 0.927 : 0.454,
              0.042,
              walnut,
              203,
            )
          box(u - q * 0.211, 0.768 + s * 0.087, z, 0.043, 0.088, 0.451, walnut, 203)
        }
        rect(u, z, 0.508, 0.544)
        H.seats.push([u, z, (q * PI) / 2])
      }
      function railShelf(q) {
        const y = 1.987,
          z = -1.388
        // Shallow cabinets leave the bedside path and sash unobstructed.
        box(q * 2.409, y, z, 0.416, 0.074, 1.624, plank, 203)
        box(q * 2.409, y + 0.462, z, 0.415, 0.054, 1.627, plank, 203)
        for (let k of [-1, 0, 1])
          box(q * 2.409, y + 0.241, z + k * 0.791, 0.415, 0.467, 0.038, table, 203)
        for (let j = 0; j < 7; j++) {
          const h = 0.195 + random() * 0.095
          box(
            q * 2.35,
            y + 0.037 + h / 2,
            z + 0.127 + j * 0.079,
            0.186,
            h,
            0.069,
            binding[(j + 3) % 12],
          )
        }
        books(q * 2.326, y + 0.037, z - 0.39, 3, true)
        box(q * 2.353, y - 0.052, z, 0.172, 0.035, 1.418, porcelain, 201)
        box(q * 2.591, 1.334, z - 0.462, 0.064, 0.128, 0.208, porcelain)
        for (let j of [-1, 1])
          box(q * 2.553, 1.341, z - 0.462 + j * 0.049, 0.019, 0.081, 0.054, stone)
        foliage(q * 2.359, z + 0.472, 0.391, y + 0.49)
      }
      function anteRoom() {
        // A small, open sitting room for the two-bed suite samples. Keep the
        // central path as wide as the bedroom entrance.
        for (const s of [-1, 1]) {
          solid(s * 1.886, 1.904, 1.146, 1.471, 3.809, 0.143, 0xf3eddf)
          box(s * 1.125, 1.38, 1.146, 0.087, 2.776, 0.216, walnut, 203)
          box(s * 1.89, 0.086, 1.146, 1.482, 0.171, 0.19, walnut, 203)
        }
        box(0, 3.25, 1.146, 2.39, 1.122, 0.148, 0xf4eddd)
        box(0, 2.719, 1.146, 2.354, 0.095, 0.223, walnut, 203)
        for (const x of [-1.963, 1.963]) {
          solid(x, 1.219, 1.482, 1.258, 2.437, 0.534, walnut, 203)
          for (const j of [-1, 1]) {
            box(x + j * 0.304, 1.178, 1.761, 0.59, 2.061, 0.057, plank, 203)
            box(x + j * 0.076, 1.141, 1.816, 0.041, 0.232, 0.068, brass)
          }
        }
        solid(-2.14, 0.249, 3.442, 0.798, 0.488, 2.153, 0x6f8479, 210)
        box(-2.463, 0.754, 3.442, 0.195, 0.712, 2.159, 0x596e68, 210)
        for (const j of [-1, 1]) {
          box(-2.068, 0.779, 3.442 + j * 1.023, 0.771, 0.578, 0.137, 0x61756c, 210)
          box(-2.098, 0.545, 3.442 + j * 0.47, 0.742, 0.154, 0.916, 0x82978a, 210)
          box(
            -2.294,
            0.852,
            3.442 + j * 0.549,
            0.157,
            0.479,
            0.434,
            j > 0 ? 0xccc1a8 : 0xcba56e,
            210,
          )
        }
        solid(2.32, 0.408, 3.547, 0.561, 0.814, 2.126, walnut, 203)
        box(2.31, 0.827, 3.547, 0.622, 0.072, 2.171, plank, 203)
        foliage(2.341, 4.177, 0.592, 0.861)
        books(2.343, 0.869, 3.02, 4, true)
        // A framed print of the campus ridge, drawn with layered geometry.
        box(2.561, 1.879, 3.565, 0.084, 1.062, 1.754, walnut, 203)
        box(2.51, 1.879, 3.565, 0.044, 0.964, 1.643, 0xeee7d4)
        box(2.478, 1.879, 3.565, 0.029, 0.796, 1.475, 0xbcd3d0)
        rod(2.443, 2.083, 3.215, 2.463, 2.083, 3.215, 0.114, 0xc76b42, 0, 18)
        for (let j = 0; j < 3; j++) {
          let a = 2.45 - 0.02 * j
          for (let i = 0; i < 26; i++) {
            const z = 2.83 + i * 0.056,
              h =
                0.411 - 0.107 * j + 0.083 * Math.sin(6 * z + j) + 0.047 * Math.cos(14 * z + 0.7 * j)
            box(a, 1.492 + h / 2, z + 0.03, 0.019, h, 0.0563, [0x719287, 0x466e69, 0x2a4d46][j])
          }
        }
      }
      wall(-6.73, -4.841, 6.61)
      wall(-3.12, -1.246, 6.61)
      wall(1.246, 6.52, 6.61)
      wall(9.25, 11.7, 6.61)
      for (const s of [-1, 1]) {
        if (internal && s < 0) {
          solid(-2.708, 1.909, -0.708, 0.168, 3.822, 10.591, wallPaint)
          box(-2.709, 0.06, -0.708, 0.211, 0.132, 10.59, frame)
          box(-2.708, 3.255, 5.511, 0.17, 1.136, 2.253, wallPaint)
        } else {
          solid(s * 2.708, 1.909, 0.337, 0.168, 3.822, 12.68, wallPaint)
          box(s * 2.709, 0.06, 0.344, 0.211, 0.132, 12.5, frame)
        }
        box(s * 1.236, 1.39, 6.631, 0.148, 2.784, 0.307, frame)
        box(7.884 + s * 1.341, 1.39, 6.631, 0.11, 2.784, 0.289, teal)
      }
      for (let x of [0, 7.882]) {
        box(x, 3.223, 6.64, 2.797, 1.202, 0.205, porcelain)
        box(x, 2.676, 6.671, 2.814, 0.125, 0.265, x ? teal : frame)
        chip(
          x,
          3.057,
          6.791,
          1.97,
          0.418,
          x
            ? '公 共 自 习 区'
            : H.residence?.title && !H.residence.switchTo
              ? H.residence.title
              : shaheBeds || layout.startsWith('iec')
                ? H.residence.title + '  ·  ' + H.residence.switchTo
                : cheng
                  ? single
                    ? '单人间  ·  换双人间'
                    : '双人间  ·  换单人间'
                  : suite
                    ? '双 人 套 间'
                    : single
                      ? '单 人 样 板 间'
                      : twin
                        ? '双 人 样 板 间'
                        : '宿 舍 样 板 间',
        )
      }
      // Swing the door away from the private washroom entrance.
      const hinge = internal ? 1 : -1
      box(hinge * 1.189, 1.247, 5.98, 0.087, 2.46, 1.17, plank, 203)
      box(hinge * 1.121, 1.135, 5.527, 0.105, 0.074, 0.247, brass)
      rect(hinge * 1.189, 5.98, 0.122, 1.17)
      wall(-6.73, -2.71, -5.966)
      wall(2.71, 3.692, -5.966)
      wall(10.391, 11.72, -5.966)
      solid(7.04, 0.552, -5.966, 6.75, 1.104, 0.177, porcelain)
      box(7.04, 1.098, -5.859, 6.798, 0.061, 0.347, plank, 203)
      box(7.04, 3.455, -5.966, 6.75, 0.719, 0.188, porcelain)
      for (let n = -3; n <= 3; n++) box(7.04 + n * 1.112, 2.084, -5.961, 0.082, 2.132, 0.151, frame)
      for (const h of [1.164, 2.661, 3.079]) box(7.04, h, -5.961, 6.682, 0.081, 0.151, frame)
      // A sash window at the far end looks onto this campus at the selected
      // time of day. The drawn curtains are separate meshes for shadow updates.
      function bedroomWindow() {
        if (!balcony) {
          solid(0, 0.45, -5.947, 5.45, 0.9, 0.154, porcelain)
          box(0, 0.904, -5.856, 5.392, 0.094, 0.332, plank, 203)
          // A clear central bay gives a standing visitor an unobstructed view.
          for (const s of [-1, 1])
            for (const j of traditional ? [0.036, 1.415] : [0.704, 1.655, 2.537])
              box(s * j, 2.1, -5.953, 0.073, 2.353, 0.144, frame)
          for (const h of [1, 2.643, 3.17]) box(0, h, -5.953, 5.276, 0.075, 0.17, frame)
          if (traditional)
            for (const s of [-1, 1]) {
              box(s * 2.037, 2.043, -5.965, 1.302, 2.306, 0.216, wallPaint)
              box(s * 1.433, 2.048, -5.933, 0.107, 2.31, 0.229, 0x245249)
            }
        } else {
          // Sliding doors are parked to the sides, leaving a level threshold.
          // A return wall separates neighbouring balconies on both sides.
          box(0, -0.108, -7.219, 5.54, 0.214, 2.42, 0xbbb8ab, 202)
          box(0, 3.616, -7.214, 5.549, 0.177, 2.642, porcelain)
          box(0, 0.009, -5.954, 5.45, 0.023, 0.205, steel)
          box(0, 2.742, -5.973, 5.45, 0.109, 0.208, frame)
          box(0, 3.19, -5.973, 5.45, 0.08, 0.202, frame)
          solid(0, 0.187, -8.241, 5.3, 0.374, 0.166, 0xcbb9a7)
          box(0, 0.381, -8.234, 5.33, 0.064, 0.219, 0xebe2d4)
          for (let i = -16; i <= 16; i++)
            box(i * 0.154, 0.766, -8.248, i % 8 === 0 ? 0.061 : 0.025, 0.776, 0.057, ink)
          for (const h of [0.461, 1.082]) box(0, h, -8.242, 5.322, 0.054, 0.067, ink)
          box(0, 1.146, -8.24, 5.328, 0.062, 0.098, steel)
          for (const sign of [-1, 1]) {
            const x = sign * 2.627
            solid(x, 1.794, -7.085, 0.197, 3.604, 2.501, 0xdcd7ca)
            box(sign * 2.502, 0.906, -8.129, 0.14, 1.813, 0.187, stone)
            solid(sign * 1.819, 0.287, -5.964, 1.563, 0.574, 0.19, wallPaint)
            for (const y of [0.61, 2.672]) box(sign * 1.818, y, -5.893, 1.59, 0.078, 0.147, frame)
            for (const u of [1.018, 1.796, 2.538])
              box(sign * u, 1.646, -5.929, 0.073, 3.228, 0.206, frame)
            for (const y of [1.043, 1.389]) box(sign * 1.086, y, -5.794, 0.076, 0.037, 0.185, steel)
            box(sign * 1.086, 1.218, -5.718, 0.051, 0.398, 0.054, steel)
            box(sign * 1.764, 0.599, -5.743, 1.557, 0.059, 0.289, plank, 203)
          }
          solid(-2.224, 0.359, -7.174, 0.544, 0.694, 1.678, teal, 203)
          box(-2.206, 0.745, -7.169, 0.661, 0.093, 1.728, oak, 203)
          for (let i = -1; i <= 1; i++)
            foliage(-2.165, -7.218 + i * 0.541, [0.84, 0.55, 0.723][i + 1], 0.792)
          // Drying rail with clamps, hemmed towels and two spare hangers.
          const x = 1.949
          for (const z of [-6.354, -7.954]) rod(x, 2.398, z, x, 3.527, z, 0.024, steel)
          rod(x, 2.381, -6.226, x, 2.381, -8.061, 0.034, steel)
          for (let j = 0; j < 2; j++) {
            const z = -7.716 + j * 0.56,
              length = j ? 0.715 : 1.028
            box(x, 2.379 - length * 0.5, z, 0.058, length, 0.499, duvet[j], 210)
            for (const s of [-1, 1]) {
              box(x, 2.463, z + s * 0.181, 0.068, 0.174, 0.048, s < 0 ? brass : teal)
              box(x, 2.463 - length + s * 0.023, z, 0.068, 0.021, 0.495, porcelain)
            }
          }
          for (const z of [-6.647, -6.481]) {
            rod(x, 2.398, z, x, 2.192, z, 0.012, steel)
            for (const s of [-1, 1]) rod(x, 2.192, z, x + s * 0.225, 2.077, z, 0.013, plank)
            rod(x - 0.225, 2.077, z, x + 0.225, 2.077, z, 0.013, plank)
          }
          // A low slatted linen basket keeps the walking line clear.
          solid(1.939, 0.283, -7.614, 0.647, 0.564, 0.616, tint(teal, 1.21))
          for (let j = 0; j < 5; j++)
            box(1.939, 0.127 + j * 0.106, -7.614, 0.658, 0.04, 0.639, 0x94b1a5)
          box(1.939, 0.576, -7.614, 0.689, 0.053, 0.681, porcelain)
        }
      }
      bedroomWindow()
      box(0, 3.492, -5.92, 5.393, 0.638, 0.207, porcelain)
      box(0, 3.36, -5.532, 5.318, 0.16, 0.18, walnut, 203)
      const blind = new Draw({
        add(g) {
          H.curtains.push(H.add(g))
        },
      })
      for (const s of [-1, 1])
        for (let j = 0; j < (traditional ? 21 : 32); j++) {
          const fixed = j < (traditional ? 5 : 7),
            slat = fixed ? B : blind
          slat.box(
            s * ((traditional ? 1.622 : 2.516) - j * 0.08),
            balcony ? 1.689 : 2.021,
            -5.51 + 0.041 * Math.sin(j * 2.08),
            0.097,
            balcony ? 3.314 : 2.65,
            0.09,
            tint(curtain, 0.88 + 0.11 * Math.cos(2.08 * j)),
            211,
          )
        }
      blind.flush()
      function bedding(x, deck, z, color) {
        box(x, deck + 0.118, z, 1.158, 0.157, 2.175, porcelain, 210)
        box(x, deck + 0.235, z + 0.253, 1.14, 0.126, 1.566, color, 210)
        for (let n = -4; n <= 4; n++)
          box(x, deck + 0.301, z + 0.183 + n * 0.147, 1.132, 0.013, 0.014, tint(color, 1.17), 210)
        box(x, deck + 0.306, z - 0.413, 1.137, 0.069, 0.162, tint(color, 1.22), 210)
        B.ball(x, deck + 0.248, z - 0.836, 0.49, 0.118, 0.218, paper, 210, 14, 6)
      }
      // The A layout has a pale timber grid of open cubbies above a
      // continuous writing surface. A bottle dispenser stands at the end.
      function dispenser() {
        const x = 2.117,
          z = -5.223,
          body = 0xe9e6de
        solid(x, 0.522, z, 0.446, 1.034, 0.427, body)
        box(x - 0.229, 0.67, z, 0.036, 0.428, 0.356, 0x27343e)
        box(x - 0.282, 0.482, z, 0.115, 0.036, 0.352, steel)
        for (const s of [-1, 1]) {
          box(x - 0.257, 0.793, z + s * 0.074, 0.062, 0.077, 0.067, s < 0 ? 0xbc5041 : 0x458eab)
          B.col(x - 0.267, z + s * 0.074, 0.701, 0.77, 0.021, porcelain, 0, 8)
        }
        B.col(x, z, 1.035, 1.113, 0.086, 0x6c8593, 0, 14)
        B.col(x, z, 1.113, 1.204, 0.082, 0x98bfcc, 0, 16, 0.177)
        B.col(x, z, 1.204, 1.536, 0.176, 0x8fbad0, 0, 18)
        for (const y of [1.216, 1.465, 1.509]) B.col(x, z, y, y + 0.026, 0.183, 0xabcddb, 0, 18)
        B.col(x, z, 1.306, 1.37, 0.178, paper, 0, 18)
        box(x - 0.178, 1.336, z, 0.012, 0.034, 0.118, teal)
      }
      function lockerFace(q, z) {
        // Punched vents, a recessed name card and two brass hinges. The
        // blank cards describe the furniture, never actual residents.
        for (const k of [-1, 1]) {
          const pos = z + k * 0.234
          if (yuquan || shahe) {
            for (let r = 0; r < 4; r++)
              box(q * 1.843, 1.519 - r * 0.041, pos, 0.018, 0.015, 0.269, 0x76573c)
            box(q * 1.833, 1.209, pos, 0.024, 0.118, 0.208, brass)
            box(q * 1.817, 1.21, pos, 0.012, 0.074, 0.169, 0xf4eed8)
          }
          if (yuquan) {
            for (const y of [0.273, 1.578])
              box(q * 1.835, y, z + k * 0.438, 0.035, 0.111, 0.033, 0x724426)
            box(q * 1.834, 1.886, pos, 0.031, 0.037, 0.458, 0x64381d)
          }
          if (apartment) {
            box(q * 1.831, 1.672, pos, 0.033, 0.043, 0.191, walnut)
            for (const y of [0.173, 1.719])
              box(q * 1.83, y, z + k * 0.437, 0.023, 0.047, 0.043, steel)
          }
        }
      }
      function loftTrim(q, z, r, deck, color, openEnd) {
        const end = -openEnd
        const paint = apartment ? 0x293842 : yuquan ? 0x849298 : 0x5a6d72
        // A cross rail and a tied-back short curtain over the head end
        // leave the ladder and the sightline from the pillow free.
        if (apartment || (yuquan && !traditional)) {
          for (const s of [-1, 1])
            rod(q * 1.415, deck + 0.48, z + s * 1.084, q * 1.415, 3.39, z + s * 1.084, 0.019, paint)
          rod(q * 1.415, 3.39, z - 1.1, q * 1.415, 3.39, z + 1.1, 0.023, paint)
          const cloth = yuquan
            ? 0x486f9c
            : apartment === 'A'
              ? 0xeee6d6
              : [0x6f8791, 0x709a98, 0xbca682][(mode + r) % 3]
          const l = yuquan ? 0.425 : 0.294
          for (let i = 0; i < 9; i++) {
            const edge = z + end * (1.015 - (l * i) / 9)
            const x = q * (1.369 + 0.023 * Math.sin(i * 2.89))
            box(
              x,
              2.823,
              edge,
              0.046,
              1.069 + 0.029 * Math.cos(i * 1.4),
              l * 0.136,
              tint(cloth, 0.84 + 0.122 * Math.cos(i * 2.91)),
              211,
            )
            if (i % 2 === 0) box(q * 1.408, 3.363, edge, 0.055, 0.092, 0.022, 0xb2a584)
          }
          box(q * 1.331, 2.72, z + end * (1.024 - l * 0.45), 0.074, 0.063, l * 1.124, 0xe7d5b6, 210)
        } else {
          box(q * 1.415, deck + 0.322, z + end * 0.593, 0.069, 0.272, 0.705, tint(steel, 1.264))
          box(q * 1.375, deck + 0.328, z + end * 0.592, 0.025, 0.127, 0.273, 0xe1ded6)
          for (let i = -1; i <= 1; i++)
            box(q * 1.348, deck + 0.324, z + end * 0.591 + i * 0.06, 0.013, 0.059, 0.014, steel)
        }
        // A shallow night shelf and a small reading lamp above the pillow.
        const p = z + end * 0.739
        box(q * 2.511, 2.625, p, 0.207, 0.042, 0.577, plank, 203)
        box(q * 2.414, 2.682, p, 0.034, 0.099, 0.576, paint)
        for (let j = 0; j < 3; j++)
          box(q * 2.506, 2.674 + j * 0.047, p, 0.131, 0.041, 0.243, binding[(j + r) % 10], 210)
        box(q * 2.569, 3.021, p, 0.091, 0.115, 0.492, paint)
        box(q * 2.522, 2.98, p, 0.075, 0.039, 0.436, 0xffedce, 201)
        box(q * 2.577, 2.835, p + end * 0.18, 0.039, 0.119, 0.126, porcelain)
        // Thin contrasting hem on the folded duvet.
        for (let i = -1; i <= 1; i++)
          box(
            q * 1.976,
            deck + 0.325,
            z + 0.823 + 0.045 * i,
            1.121,
            0.013,
            0.019,
            tint(color, 1.46),
            210,
          )
      }
      function loftDesk(q, z, r) {
        const honey = apartment ? 0xd9b775 : table
        box(q * 2.565, 1.196, z - 0.088, 0.067, 0.774, 1.463, tint(honey, 0.84), 203)
        box(q * 2.418, 1.828, z - 0.038, 0.287, 0.071, 1.74, frame, 203)
        box(q * 2.235, 1.788, z - 0.242, 0.088, 0.035, 0.735, paper, 201)
        if (apartment) {
          box(q * 2.363, 0.353, z + 0.744, 0.425, 0.694, 0.373, honey, 203)
          for (let j = 0; j < 3; j++) {
            box(q * 2.134, 0.132 + 0.215 * j, z + 0.744, 0.049, 0.196, 0.33, honey, 203)
            box(q * 2.093, 0.164 + 0.215 * j, z + 0.744, 0.043, 0.019, 0.129, steel)
          }
          for (let i = 0; i < 2; i++) {
            const c = i === 0 ? 0xf8edd7 : 0x856945
            box(q * 2.352, 1.421 + 0.129 * i, z + 0.802, 0.222, 0.122, 0.318, c, 210)
            box(q * 2.233, 1.425 + 0.129 * i, z + 0.801, 0.028, 0.039, 0.114, i ? paper : brass)
          }
          if ((r + mode) % 2 === 1) {
            const u = q * 2.333,
              p = z - 0.689
            B.col(u, p, 0.791, 0.816, 0.096, paper, 0, 14)
            rod(u, 0.814, p, u, 1.016, p, 0.012, paper)
            B.ball(u, 1.067, p, 0.036, 0.142, 0.138, paper, 0, 18, 8)
            B.ball(u - q * 0.023, 1.069, p, 0.024, 0.119, 0.113, 0x869196, 215, 18, 8)
          }
        } else if (yuquan) {
          // Blue fabric pocket, notebooks, slotted grilles, floor-level rail.
          box(q * 1.641, 0.568, z - 0.878, 0.044, 0.214, 0.248, 0x375775, 210)
          box(q * 1.64, 0.7, z - 0.878, 0.032, 0.108, 0.179, 0xf6dfac)
          for (let j = 0; j < 3; j++)
            box(q * 1.637, 0.327 + j * 0.038, z - 0.877, 0.036, 0.017, 0.208, 0x946b48)
          rod(q * 1.769, 0.117, z - 0.802, q * 1.769, 0.117, z + 0.763, 0.026, steel)
        } else {
          box(q * 2.521, 1.302, z - 0.61, 0.067, 0.641, 0.553, 0x907153, 203)
          for (let j = -1; j <= 1; j++) {
            const p = z - 0.62 + j * 0.147
            box(
              q * 2.479,
              1.316 + j * 0.067,
              p,
              0.024,
              0.235,
              0.131,
              [0xfbe2a9, 0xe5e2d3, 0xc4d4de][j + 1],
            )
            box(q * 2.46, 1.421 + j * 0.067, p, 0.034, 0.021, 0.021, accent)
          }
        }
      }
      // Two pairs of bunks on the left, two lofts above the shared
      // study bench on the right. The six stools all face their own screen.
      function sharedBench() {
        const z0 = -1.185,
          w = 0.708
        solid(2.036, 0.751, z0, 1.071, 0.075, 5.139, 0xc9935f, 203)
        box(1.501, 0.695, z0, 0.047, 0.133, 5.123, 0x754530, 203)
        // A common steel span keeps the middle monitors clear of uprights.
        box(1.437, 1.816, z0, 0.115, 0.104, 5.194, steel)
        box(1.437, 0.911, z0, 0.087, 1.816, 0.082, steel)
        box(2.569, 1.264, z0, 0.057, 0.951, 5.111, 0xe3d0ad, 203)
        box(2.365, 1.358, z0, 0.401, 0.062, 5.059, plank, 203)
        box(2.354, 1.712, z0, 0.421, 0.057, 5.058, plank, 203)
        for (const s of [-1, 1]) {
          box(2.079, 0.367, z0 + s * 2.519, 0.952, 0.731, 0.069, walnut, 203)
          box(1.793, 1.867, z0 + s * 1.224, 1.06, 0.067, 2.48, plank, 203)
        }
        for (let i = 0; i < 6; i++) {
          const z = z0 + (i - 2.5) * w,
            col = binding[(i + mode + 3) % binding.length]
          if (i % 2 === 0) box(2.176, 0.365, z - w / 2, 0.784, 0.729, 0.041, table, 203)
          box(2.364, 1.525, z + w / 2, 0.39, 0.36, 0.026, plank, 203)
          box(2.303, 1.319, z, 0.067, 0.026, 0.586, 0xfcf6de, 201)
          for (let j = 0; j < 5 + (i % 3); j++) {
            const h = 0.143 + random() * 0.112
            box(
              2.321,
              1.39 + h / 2,
              z - 0.283 + 0.059 * j,
              0.19,
              h,
              0.05,
              binding[(j + i * 2) % binding.length],
            )
          }
          // Broad writing pad and compact display leave room at the end
          // for the next station. Use the same live map as the other halls.
          box(1.906, 0.796, z, 0.524, 0.012, 0.634, tint(col, 0.74), 210)
          box(2.299, 0.902, z, 0.055, 0.222, 0.072, ink)
          box(2.274, 0.812, z, 0.185, 0.027, 0.22, ink)
          box(2.268, 1.087, z, 0.067, 0.309, 0.476, ink)
          monitor(H, 2.231, 1.088, z, -PI / 2, 0.443, 0.27)
          box(1.875, 0.823, z - 0.045, 0.152, 0.033, 0.406, ink)
          for (let j = 0; j < 4; j++)
            box(1.823 + j * 0.034, 0.844, z - 0.045, 0.021, 0.009, 0.376, stone)
          B.ball(1.841, 0.837, z + 0.233, 0.063, 0.037, 0.041, steel)
          if (i % 2) B.col(2.25, z - 0.293, 0.791, 0.914, 0.047, 0xf5dcac, 0, 10)
          else box(2.134, 0.828, z + 0.281, 0.164, 0.076, 0.075, col)
          // A small drawer below the lip and a round lock.
          box(1.732, 0.641, z, 0.396, 0.121, w - 0.033, table, 203)
          box(1.511, 0.638, z, 0.063, 0.041, 0.177, brass)
          box(1.119, 0.449, z, 0.437, 0.078, 0.425, plank, 203)
          for (const a of [-1, 1])
            for (const b of [-1, 1])
              box(1.123 + a * 0.166, 0.224, z + 0.169 * b, 0.041, 0.422, 0.04, steel)
          rect(1.123, z, 0.459, 0.474)
          H.deskShade(1.119, z, 0.431, 0.445, 0.42)
          H.seats.push([1.119, z, PI / 2])
        }
      }
      // Upper berths are separate viewpoints. Guard rails and ladders
      // share the same coordinates as their touch targets.
      function climbingRail(q, z, end = 1) {
        H.lofts.push({ x: 1.976 * q, z, deck: 1.93, ladder: z + end * 0.858 })
        const paint = apartment ? 0x2e393c : yuquan ? 0xb2bcc0 : 0x455965
        for (const u of [-1, 1])
          rod(
            q * 1.179,
            0.036,
            z + end * 0.858 + u * 0.163,
            q * 1.397,
            1.976,
            z + end * 0.858 + u * 0.163,
            0.026,
            paint,
          )
        for (let j = 0; j < 7; j++)
          box(q * (1.2 + j * 0.029), 0.193 + j * 0.268, z + end * 0.858, 0.067, 0.04, 0.345, paint)
      }
      if (suite) anteRoom()
      if (twin) {
        // Plants by the window, a cord and a lintel trim hiding the blind rail.
        box(0, 3.451, -5.58, 5.253, 0.135, 0.28, cheng ? porcelain : plank, 203)
        for (const q of [-1, 1]) {
          box(q * 2.103, 1.182, -5.37, 0.516, 0.093, 0.143, tint(curtain, 1.31), 210)
          rod(q * 1.911, 3.28, -5.422, q * 1.911, 1.536, -5.419, 0.012, brass)
          box(q * 1.911, 1.515, -5.42, 0.042, 0.104, 0.041, brass)
          box(q * 1.397, 0.976, -5.769, 0.633, 0.078, 0.382, table, 203)
          foliage(q * 1.397, -5.747, 0.486, 1.014)
        }
        if (cheng) {
          box(2.413, 2.963, -3.815, 0.358, 0.442, 1.342, porcelain)
          box(2.21, 2.822, -3.815, 0.065, 0.086, 1.194, ink)
          box(2.168, 2.813, -3.815, 0.032, 0.033, 1.19, stone)
          box(2.227, 2.974, -3.366, 0.033, 0.043, 0.092, teal, 213)
        }
      }
      for (const q of [-1, 1]) {
        // A connected row of desks faces the bunks on the opposite wall.
        if (bunks && q > 0 && capacity !== 8) {
          if (apartment === 'A') dispenser()
          const run = capacity * 2.064
          for (let j = 0; j < capacity; j++)
            sideDesk(q, -0.866 + (j - (capacity - 1) * 0.5) * 2.064)
          box(2.214, 0.752, -0.866, 0.886, 0.066, run + 0.022, plank, 203)
          box(2.388, 2.571, -0.866, 0.458, 0.074, run + 0.011, plank, 203)
          if (capacity === 3) {
            solid(2.188, 1.184, 3.227, 0.827, 2.37, 1.516, table, 203)
            for (const k of [-1, 1]) {
              box(1.747, 1.213, 3.227 + 0.359 * k, 0.062, 2.208, 0.696, oak, 203)
              box(1.692, 1.203, 3.227 + 0.093 * k, 0.051, 0.172, 0.043, teal)
            }
          }
          continue
        }
        // Twin and loft arrangements share a window desk and a book cabinet.
        const x = 1.976 * q,
          chairX = 1.153 * q
        if (single && q < 0) {
          if (cheng) sideDesk(q)
          // The one-person variant gives the second berth to a reading nook.
          solid(-2.347, 1.24, -0.523, 0.534, 2.48, 2.365, table, 203)
          for (let j = 0; j < 6; j++) {
            const y = 0.21 + j * 0.394
            box(-2.257, y, -0.523, 0.534, 0.044, 2.387, plank, 203)
            for (let n = 0; n < 10; n++) {
              const z = 0.527 - 0.097 * n,
                h = 0.202 + random() * 0.123
              box(-1.991, y + 0.019 + h / 2, z, 0.203, h, 0.083, binding[(n + j * 4) % 12])
            }
            books(-2.015, y + 0.022, -1.066, 2 + (j % 3), true)
          }
          if (!cheng) foliage(-2.008, -2.429, 0.96)
          // Upholstered wall seat and small side table.
          solid(-2.161, 0.258, 1.953, 0.815, 0.494, 1.862, 0x6d8b83, 210)
          box(-2.495, 0.876, 1.953, 0.243, 0.929, 1.862, 0x486d67, 210)
          for (const s of [-1, 1]) {
            box(-2.103, 0.541, 1.953 + s * 0.448, 0.751, 0.178, 0.867, 0x91a9a2, 210)
            box(-2.283, 0.771, 1.953 + s * 0.767, 0.569, 0.717, 0.194, 0x486d67, 210)
          }
          B.col(-1.57, 3.178, 0.004, 0.538, 0.061, frame, 0, 10)
          B.col(-1.57, 3.178, 0.537, 0.581, 0.425, plank, 203, 24)
          rect(-1.57, 3.178, 0.755, 0.755)
          books(-1.577, 0.581, 3.178, 2)
          foliage(-1.337, 3.149, 0.431, 0.581)
          continue
        }
        const three = apartment === 'C' && q > 0
        const shared = six && q > 0
        if (shared) sharedBench()
        const oneLoft = !bunks && (capacity === 2 || (capacity === 3 && q < 0))
        const berths = twin
          ? [-1.164]
          : three
            ? [-4.331, -1.564, 1.203]
            : oneLoft
              ? [-2.66]
              : [-2.66, 0.29]
        if (oneLoft) {
          solid(q * 2.208, 0.46, 0.204, 0.768, 0.914, 1.945, table, 203)
          for (const z of [-0.45, 0.203, 0.856]) {
            box(q * 1.801, 0.457, z, 0.077, 0.842, 0.619, tint(table, 1.077), 203)
            box(q * 1.741, 0.744, z, 0.066, 0.043, 0.252, steel)
          }
          foliage(q * 2.1, -0.251, 0.624, 0.934)
          books(q * 2.085, 0.914, 0.632, 3)
          box(q * 2.589, 1.679, 0.207, 0.057, 0.992, 1.357, 0xcebd96, 210)
          for (let j = 0; j < 3; j++)
            box(
              q * 2.543,
              1.624 + 0.065 * (j % 2),
              -0.208 + j * 0.418,
              0.017,
              0.472,
              0.364,
              [paper, 0xd4e6da, 0xe2b796][j],
              210,
            )
        }
        for (const [j, z] of berths.entries()) {
          const r = q === 1 ? j + 1 : j + 2,
            color = duvet[(mode + r) % 4],
            lowBed = twin || (bunks && capacity === 3 && j === 1),
            deck = lowBed ? 0.51 : 1.93
          solid(x, deck, z, 1.242, 0.146, twin ? 2.36 : 2.252, frame)
          for (const u of [-1, 1])
            for (const v of [-1, 1]) {
              if (!shared || u > 0 || v === (j ? 1 : -1))
                box(
                  x + u * 0.563,
                  deck * 0.5 + 0.096,
                  z + v * 1.081,
                  0.069,
                  deck + 0.34,
                  0.072,
                  steel,
                )
              if (!lowBed)
                box(x + u * 0.563, deck + 0.203, z + v * 1.081, 0.071, 0.674, 0.065, steel)
            }
          bedding(x, deck, z, color)
          if (lowBed) {
            if (!cheng) railShelf(q)
            else {
              box(q * 2.594, 1.497, z - 0.634, 0.051, 0.127, 0.298, porcelain)
              for (let j of [-1, 1])
                box(q * 2.56, 1.5, z - 0.634 + j * 0.059, 0.018, 0.076, 0.063, stone)
            }
            for (const k of [-1, 1]) {
              box(x - q * 0.614, 0.246, z + k * 0.536, 0.036, 0.312, 1.032, tint(table, 1.07), 203)
              box(x - q * 0.642, 0.284, z + k * 0.536, 0.044, 0.034, 0.233, brass)
            }
            box(
              x,
              deck + 0.329,
              z + 0.782,
              1.147,
              0.059,
              0.461,
              cheng ? 0xe9e9dd : tint(color, 0.82),
              210,
            )
            for (let j of [-1, 1])
              box(
                x,
                deck + 0.362,
                z + 0.778 + j * 0.133,
                1.146,
                0.012,
                0.022,
                tint(color, cheng ? 0.89 : 1.19),
                210,
              )
            box(x, deck + 0.25, z - 1.17, 1.222, 0.765, 0.076, plank, 203)
            box(x, 0.233, z, 1.223, 0.393, 2.243, table, 203)
            continue
          }
          const openEnd = shared && !j ? -1 : 1
          loftTrim(q, z, r, deck, color, openEnd)
          const rail = apartment ? 0x2e393c : yuquan ? 0xb2bcc0 : 0x455965
          for (let k of [-1, 1]) box(x, deck + 0.49, z + k * 1.075, 1.194, 0.043, 0.052, rail)
          box(q * 1.397, deck + 0.514, z - openEnd * 0.21, 0.063, 0.066, 1.73, rail)
          for (let k = -3; k <= 3; k++)
            box(q * 1.397, deck + 0.323, z - 0.229 * openEnd + 0.239 * k, 0.039, 0.36, 0.029, rail)
          if (shared) {
            climbingRail(q, z, openEnd)
            rect(q * 1.249, z + openEnd * 0.858, 0.31, 0.425)
            continue
          }
          if (bunks || (six && q < 0)) {
            const lower = duvet[(mode + r + 2) % 4]
            box(x, 0.384, z, 1.231, 0.121, 2.211, frame)
            bedding(x, 0.384, z, lower)
            box(x, 0.791, z - 1.073, 1.167, 0.582, 0.061, plank, 203)
            box(x, 0.19, z, 0.92, 0.312, 2.051, tint(table, 0.813), 203)
            for (let i of [-1, 1]) {
              box(x - q * 0.466, 0.209, z + i * 0.496, 0.05, 0.257, 0.962, plank, 203)
              box(x - q * 0.51, 0.25, z + i * 0.496, 0.041, 0.042, 0.197, brass)
            }
            for (let k = 0; k < 6; k++)
              box(
                q * (1.447 - 0.014 * Math.sin(k * 1.48)),
                1.246,
                z - 0.972 + k * 0.063,
                0.066,
                1.148,
                0.066,
                tint(lower, 0.88 + 0.154 * Math.cos(k * 2)),
                211,
              )
            box(q * 1.452, 1.205, z - 0.826, 0.094, 0.068, 0.389, 0xe6d7bb, 210)
            box(q * 2.563, 1.353, z - 0.087, 0.092, 0.063, 1.016, paper, 201)
            climbingRail(q, z)
            rect(q * 1.262, z + 0.855, 0.264, 0.42)
            continue
          }
          // Integrated desk, small open shelf and an angled ladder.
          loftDesk(q, z, r)
          box(q * 2.098, 0.762, z - 0.047, 0.961, 0.064, 1.835, table, 203)
          box(q * 2.428, 1.34, z + 0.35, 0.31, 0.059, 1.316, table, 203)
          box(q * 2.432, 1.67, z + 0.35, 0.303, 0.046, 1.316, table, 203)
          for (let j = 0; j < 10; j++) {
            let h = 0.184 + 0.089 * random()
            box(
              q * 2.358,
              1.369 + h / 2,
              z - 0.129 + j * 0.074,
              0.157,
              h,
              0.063,
              binding[(j + r) % 12],
            )
          }
          box(q * 2.137, 0.351, z - 0.85, 0.871, 0.675, 0.334, table, 203)
          box(q * 1.667, 0.473, z - 0.849, 0.049, 0.053, 0.183, steel)
          // Laptop on a stand with a dark bezel, keyboard, stylus and mug.
          box(q * 2.078, 0.817, z - 0.242, 0.304, 0.042, 0.479, steel)
          box(q * 2.246, 0.99, z - 0.242, 0.046, 0.325, 0.483, ink)
          monitor(H, q * 2.22, 0.99, z - 0.242, (-q * PI) / 2)
          for (let i = 0; i < 5; i++) {
            for (let j = -6; j <= 6; j++) {
              box(q * (2.025 + i * 0.039), 0.841, z - 0.242 + j * 0.031, 0.031, 0.008, 0.026, ink)
            }
          }
          box(q * 1.973, 0.841, z - 0.244, 0.064, 0.004, 0.14, 0x87969c)
          box(q * 1.919, 0.831, z - 0.241, 0.009, 0.005, 0.048, 0x67b7a2, 213)
          B.col(q * 1.883, z + 0.269, 0.794, 0.924, 0.06, porcelain, 0, 12)
          books(q * 1.958, 0.793, z + 0.554, 2, true)
          climbingRail(q, z)
          box(chairX, 0.456, z - 0.178, 0.434, 0.066, 0.407, plank, 203)
          for (let u of [-1, 1])
            for (let v of [-1, 1])
              box(chairX + u * 0.159, 0.226, z - 0.178 + v * 0.153, 0.039, 0.427, 0.039, steel)
          box(q * 0.951, 0.684, z - 0.178, 0.048, 0.414, 0.398, plank, 203)
          rect(q * 1.122, z + 0.014, 0.561, 1.862)
          H.seats.push([q * 1.203, z - 0.178, (q * PI) / 2])
        }
        // Four bunk pairs share two study desks just inside the entrance.
        if (capacity === 8) sideDesk(q, 2.795)
        else if (!suite)
          for (let j = 0; j < 2; j++) {
            const z = (three ? 2.984 : 2.212) + j * 1.009
            solid(q * 2.244, 1.207, z, 0.693, 2.414, 0.993, table, 203)
            if (!twin) lockerFace(q, z)
            for (let h of [0.914, 2.117])
              for (let m of [-1, 1]) {
                box(
                  q * 1.875,
                  h,
                  z + m * 0.238,
                  0.052,
                  h > 2 ? 0.466 : 1.677,
                  0.46,
                  tint(table, m > 0 ? 1.03 : 1.09),
                  203,
                )
                box(q * 1.835, h, z + m * 0.069, 0.049, 0.134, 0.033, steel)
              }
            if (j === 0)
              box(q * 2.21, 2.55, z, 0.519, 0.27, 0.782, mode ? accent : tint(table, 0.72), 210)
          }
        if (!cheng && q > 0 && capacity !== 8) {
          box(q * 2.549, 2.688, three ? 3.02 : 2.166, 0.101, 0.48, 1.086, porcelain)
          for (let i = 0; i < 5; i++)
            box(q * 2.491, 2.541 + i * 0.04, three ? 3.02 : 2.166, 0.043, 0.021, 0.912, stone)
        }
        if (cheng) {
          if (!single) sideDesk(q)
          else {
            box(q * 2.575, 1.946, -3.678, 0.095, 0.793, 1.072, plank, 203)
            box(q * 2.516, 1.946, -3.678, 0.05, 0.706, 0.997, 0xc6b18c, 210)
            for (let j = 0; j < 3; j++) {
              box(
                q * 2.481,
                1.981 - 0.047 * (j % 2),
                -3.975 + 0.295 * j,
                0.026,
                0.309,
                0.222,
                [0xf8efd9, 0xd6e8de, 0xf3dbaf][j],
              )
              box(q * 2.44, 2.111 - 0.047 * (j % 2), -3.975 + 0.295 * j, 0.027, 0.026, 0.024, teal)
            }
          }
        } else if (twin) {
          solid(q * 1.724, 0.77, -4.491, 1.623, 0.1, 0.758, table, 203)
          for (let u of [-1, 1])
            box(q * 1.724 + 0.702 * u, 0.367, -4.49, 0.084, 0.733, 0.702, plank, 203)
          chair(1.724 * q, -3.729, accent)
          books(q * 1.399, 0.819, -4.521, 3)
          box(q * 1.78, 1.112, -4.74, 0.533, 0.327, 0.044, frame)
          monitor(H, q * 1.78, 1.112, -4.713, 0, 0.49, 0.285)
          box(q * 1.78, 0.914, -4.755, 0.083, 0.228, 0.041, frame)
          box(q * 1.78, 0.831, -4.731, 0.282, 0.033, 0.146, frame)
          box(q * 1.78, 0.834, -4.32, 0.47, 0.025, 0.149, ink)
          for (let v = -5; v <= 5; v++)
            for (let n = 0; n < 3; n++)
              box(q * 1.78 + v * 0.041, 0.85, -4.362 + n * 0.043, 0.032, 0.011, 0.034, 0x87949a)
          box(q * 1.78, 0.85, -4.254, 0.195, 0.012, 0.023, 0x8e979c)
          B.col(q * 2.284, -4.55, 0.82, 0.855, 0.079, brass, 0, 12)
          rod(q * 2.284, 0.855, -4.55, q * 2.284, 1.231, -4.55, 0.021, brass)
          B.col(q * 2.284, -4.55, 1.185, 1.315, 0.121, paper, 201, 16, 0.075)
          H.seats.push([1.724 * q, -3.79, 0])
        }
      }
      carpet(0, 3.7, 2.38, 1.372, duvet[mode])
      // Open kitchenette-like water point, storage and notices in the corridor.
      {
        const x = -5.668
        solid(x, 0.938, 6.953, 1.095, 1.87, 0.545, 0x91a8ae)
        for (let r = 0; r < 4; r++)
          for (let j of [-1, 1]) {
            box(
              x + j * 0.266,
              0.249 + r * 0.459,
              7.242,
              0.514,
              0.429,
              0.052,
              r % 2 ? 0xd4dfdf : 0xc7d4d5,
            )
            box(x + j * 0.266 + 0.131, 0.281 + r * 0.459, 7.28, 0.104, 0.086, 0.029, frame)
          }
      }
      chip(-5.651, 2.203, 6.877, 1.469, 0.361, '共享收纳')
      box(4.034, 1.782, 6.771, 3.309, 1.606, 0.111, oak, 203)
      for (let i = 0; i < 4; i++) {
        box(2.846 + 0.783 * i, 1.719, 6.836, 0.666, 1.145, 0.044, porcelain)
        box(2.846 + 0.783 * i, 2.032, 6.868, 0.57, 0.381, 0.035, [accent, 0xc45a36, teal, amber][i])
        for (let j = 0; j < 7; j++)
          box(
            2.79 + 0.783 * i,
            1.746 - 0.074 * j,
            6.867,
            0.448 - random() * 0.12,
            0.019,
            0.027,
            steel,
          )
      }
      chip(4.038, 2.858, 6.78, 2.153, 0.374, '生 活 公 告')
      // Common room to the right, kept separate from the model bedroom.
      shelf(7.04, -5.631, 6.552, 2)
      sign('楼 层 自 习 区', 7.04, 3.456, -5.815, 2.347, 0.356, accentCSS)
      for (let j = 0; j < 2; j++) {
        readingTable(7.92, -1.915 + 3.94 * j, false, 1)
        pendant(7.92, -1.915 + 3.94 * j, 2.588)
      }
      bench(4.719, 5.792, 2.788, teal)
      foliage(10.779, -4.621, 1.45)
      foliage(10.811, 5.077, 1.22)
      foliage(3.793, 4.583, 1.19)
      // Shared facilities are reached from the corridor. The private
      // washroom opens only into the bedroom.
      function washroom() {
        const label = H.residence.washroom
        if (internal) {
          wall(-4.851, -3.112, 6.61, wallPaint)
          chip(-3.997, 2.078, 6.782, 1.61, 0.395, '房 内 卫 浴')
          for (const z of [4.626, 6.432]) box(-2.707, 1.362, z, 0.263, 2.664, 0.139, teal)
          box(-2.707, 2.658, 5.53, 0.246, 0.143, 1.928, teal)
          sign('卫 浴', -2.537, 3.068, 5.55, 0.981, 0.334, accentCSS, PI / 2)
        } else {
          chip(
            -3.992,
            2.937,
            6.771,
            1.618,
            0.411,
            H.residence.laundry
              ? '卫 浴 · 洗 衣'
              : H.residence.sharedSuite
                ? '套 内 卫 浴'
                : '楼 层 卫 浴',
          )
          for (const x of [-4.79, -3.164]) box(x, 1.384, 6.577, 0.086, 2.784, 0.326, teal)
          box(-3.98, 3.294, 6.601, 1.797, 1.049, 0.22, wallPaint)
        }
        box(-4.726, 0.013, 0.326, 3.82, 0.026, 12.35, 0xb4d4d2, 202)
        // A bank of sinks with individual taps and mirrors. The privacy
        // screen between shower cubicles and the window is opaque.
        const n = internal ? 2 : 3
        if (H.residence.laundry) {
          // Side-by-side front-loading machines beside the washbasins.
          for (let i = 0; i < 2; i++) {
            const z = 3.128 + i * 1.09
            solid(-5.971, 0.569, z, 0.914, 1.079, 1.024, 0xeaedeb)
            rod(-5.537, 0.483, z, -5.427, 0.483, z, 0.341, steel, 26, 22)
            rod(-5.429, 0.483, z, -5.409, 0.483, z, 0.277, ink, 207, 22)
            rod(-5.41, 0.483, z, -5.386, 0.483, z, 0.196, 0x486877, 207, 22)
            box(-5.494, 0.956, z + 0.134, 0.064, 0.139, 0.611, ink)
            box(-5.457, 0.964, z + 0.277, 0.045, 0.06, 0.124, 0x69bbae, 213)
            rod(-5.514, 0.956, z - 0.314, -5.441, 0.956, z - 0.314, 0.08, steel, 0, 12)
            box(-5.946, 1.145, z, 1.007, 0.066, 1.059, 0xaba999)
            B.col(-5.82, z + 0.217, 1.18, 1.471, 0.116, i ? teal : 0xae5432, 0, 9)
            B.col(-5.82, z + 0.217, 1.465, 1.536, 0.066, paper)
          }
          sign('公 共 洗 衣 区', -6.38, 2.25, 3.672, 1.65, 0.286, accentCSS, PI / 2)
          B.col(-5.743, 5.307, 0.028, 0.447, 0.257, 0x8db3be, 0, 16, 0.338)
          B.col(-5.743, 5.307, 0.441, 0.455, 0.29, ink, 0, 16)
          rect(-5.743, 5.307, 0.643, 0.64)
        }
        box(-6.514, 1.495, 0.352, 0.137, 2.93, 12.343, 0xc1d8d3)
        box(-6.444, 2.846, 0.352, 0.191, 0.094, 12.341, 0x467a87)
        solid(-6.065, 0.448, 0.666, 0.79, 0.833, n * 1.069 + 0.147, 0x57858a, 203)
        box(-6.047, 0.879, 0.666, 0.875, 0.087, n * 1.069 + 0.179, porcelain)
        for (let i = 0; i < n; i++) {
          const z = 0.666 + 1.065 * (i - (n - 1) / 2)
          B.ball(-6.052, 0.92, z, 0.333, 0.049, 0.405, 0xeff9f7, 202, 16, 5)
          B.ball(-6.027, 0.948, z, 0.263, 0.039, 0.32, 0xb0c8c9, 207, 16, 5)
          B.col(-6.051, z, 0.979, 0.99, 0.042, steel, 0, 12)
          B.col(-6.33, z, 0.918, 1.223, 0.026, steel, 0, 10)
          rod(-6.33, 1.197, z, -6.104, 1.197, z, 0.027, steel)
          B.col(-6.101, z, 1.145, 1.197, 0.028, steel, 0, 8)
          box(-6.347, 1.934, z, 0.052, 1.069, 0.928, steel, 207)
          box(-6.291, 1.934, z, 0.042, 0.996, 0.861, 0x8eadb4, 207)
          box(-6.204, 2.54, z, 0.113, 0.045, 0.784, 0xe5fff6, 201)
          box(-5.638, 0.442, z, 0.073, 0.664, 0.969, tint(teal, 1.18), 203)
          box(-5.587, 0.696, z, 0.033, 0.034, 0.213, steel)
          if (i === 0 || !internal) {
            B.col(-6.21, z + 0.417, 0.926, 1.134, 0.069, i ? 0xaf9161 : 0x487b9b, 0, 10)
            B.col(-6.21, z + 0.417, 1.126, 1.172, 0.042, porcelain, 0, 8)
          }
        }
        for (let j = 0; j < 2; j++) {
          const x = -5.474 + 1.687 * j
          solid(x, 1.102, -2.948, 1.553, 2.113, 0.093, j ? 0x5e959b : 0x7aa7a4, 203)
          box(x, 1.17, -2.877, 0.347, 0.293, 0.045, porcelain)
          sign(j ? '卫 生 间' : '淋 浴', x, 1.192, -2.848, 0.304, 0.089, accentCSS)
          box(x + 0.574, 0.924, -2.85, 0.068, 0.264, 0.066, steel)
          box(x + 0.512, 1.01, -2.829, 0.239, 0.046, 0.056, steel)
          box(x, 2.824, -2.927, 1.588, 0.062, 0.126, steel)
          for (let z = 0; z < 4; z++)
            box(x, 2.32 + z * 0.106, -2.923, 1.549, 0.072, 0.096, 0xc0d7d5)
        }
        for (let x of [-6.277, -4.635, -2.986])
          solid(x, 1.194, -4.354, 0.099, 2.367, 2.905, porcelain)
        solid(-4.649, 1.165, -4.393, 3.365, 2.326, 2.767, 0xd2e4e0)
        chip(-4.652, 3.222, -2.843, 2.547, 0.342, label + '  ·  示意')
        // Towels and hooks kept clear of the cross passage.
        for (let i = 0; i < 3; i++) {
          const z = 0.433 + 1.086 * i
          rod(-2.896, 1.697, z - 0.396, -2.896, 1.697, z + 0.396, 0.032, steel)
          box(-2.949, 1.354, z, 0.086, 0.737, 0.577, duvet[i], 210)
          box(-2.949, 1.086, z, 0.103, 0.045, 0.582, porcelain)
        }
      }
      if (H.residence?.washroom) {
        washroom()
        return
      }
      // An open side door leads past the lockers to the laundry room.
      wall(-6.77, -4.858, 5.51)
      wall(-3.129, -2.72, 5.51)
      chip(-3.991, 2.938, 6.771, 1.67, 0.417, '晾 晒 间')
      for (const x of [-4.79, -3.164]) {
        box(x, 1.384, 6.577, 0.086, 2.784, 0.326, teal)
        box(x, 1.385, 5.526, 0.085, 2.774, 0.212, teal)
      }
      box(-3.98, 3.294, 6.601, 1.797, 1.049, 0.22, wallPaint)
      box(-3.98, 3.282, 5.516, 1.79, 1.065, 0.22, wallPaint)
      box(-4.725, 0.012, 0.59, 3.87, 0.024, 11.01, 0xb1c2ba, 202)
      for (let k = 0; k < 2; k++) {
        const x = -5.568 + k * 1.455
        solid(x, 0.527, -5.239, 1.251, 1.022, 1.072, porcelain)
        rod(x, 0.482, -4.711, x, 0.482, -4.621, 0.363, steel, 26, 22)
        rod(x, 0.482, -4.607, x, 0.482, -4.58, 0.264, glass, 207, 22)
        box(x - 0.247, 0.916, -4.702, 0.481, 0.094, 0.053, ink)
        box(x + 0.414, 0.92, -4.701, 0.164, 0.056, 0.044, teal, 213)
        box(x, 1.105, -5.226, 1.27, 0.11, 1.165, oak, 203)
        B.col(x + 0.324, -5.03, 1.17, 1.43, 0.095, 0x688c91, 0, 10)
        B.col(x + 0.324, -5.03, 1.43, 1.471, 0.046, steel, 0, 8)
      }
      sign('公 共 洗 衣 区', -4.721, 2.878, -5.832, 2.732, 0.328, accentCSS)
      for (let n = 0; n < 2; n++)
        box(-5.836, 0.672 + n * 0.187, 2.948, 0.95, 0.185, 0.731, n ? 0xbb8b58 : 0x648480, 210)
      solid(-5.836, 0.266, 2.948, 0.968, 0.538, 0.747, plank, 203)
      for (let q of [-1, 1])
        rod(-4.691 + 1.42 * q, 3.758, -1.85, -4.691 + 1.42 * q, 2.358, -1.85, 0.016, steel)
      rect(-5.052, -1.854, 2.372, 0.222)
      for (let j = 0; j < 4; j++) {
        box(-5.842 + j * 0.523, 1.627, -1.862, 0.46, 0.975, 0.136, duvet[j], 210)
        rod(-5.842 + j * 0.523, 2.08, -1.849, -5.842 + j * 0.523, 2.34, -1.849, 0.022, steel)
      }
      rod(-6.664, 2.36, -1.85, -2.77, 2.36, -1.85, 0.021, steel)
      foliage(-5.43, 1.612, 1.423)
    }
    function library() {
      if (fine) {
        for (let z of [-2.896, 0.927, 4.481]) pendant(-0.312, z, 2.864)
        for (let u of [-1, 1]) {
          for (let j = 0; j < 8; j++) {
            const x = (u < 0 ? -4.076 : 3.58) + (j - 3.5) * 0.537
            box(x, 1.296, -5.213, 0.032, 2.517, 0.071, walnut, 203)
            box(x + 0.059, 1.333, -5.159, 0.029, 0.319, 0.036, brass, 26)
          }
        }
      }
      const label = old
        ? '古籍影印本'
        : fine
          ? '艺术与考古'
          : medical
            ? '农业与医学'
            : reading
              ? '语言与建筑'
              : shahe
                ? '电子与信息'
                : yuquan
                  ? '理工科参考书'
                  : meihua
                    ? '中学文学与科学'
                    : '人文与社会科学'
      const right = main
        ? '单人研习区'
        : shahe
          ? '独立研修区'
          : fine
            ? '图像资料区'
            : yuquan
              ? '参考书阅览区'
              : '临窗阅览区'
      wall(-6.7, 11.74, -5.98, warm ? 0xdad3bf : porcelain)
      if (shahe) carpet(2.38, 2.825, 18.106, 17.369, 0x66798d)
      else if (main || old || fine)
        carpet(-0.25, 1.66, 3.379, 14.211, old ? 0x914736 : main ? 0x985648 : 0x506974)
      // The central sightline remains unobstructed from the front doors.
      for (const s of [-1, 1]) {
        let x = s < 0 ? -4.108 : 3.523
        shelf(x, -5.462, 4.37, 6, 1, true)
        chip(x, 2.967, -5.722, 2.67, 0.411, s < 0 ? label : '校园文献')
        for (let j = 0; j < 3; j++) {
          let z = -3.065 + j * 3.537
          readingTable(x, z, false, (j + 2) % 2)
          if (shahe || fine || old) pendant(x, z + 0.166, 2.379)
        }
        if (warm) {
          for (let j = 0; j < 7; j++) {
            box(x - 2.16 + j * 0.72, 3.42, -5.735, 0.689, 0.361, 0.142, plank, 203)
          }
        }
      }
      // A wall graphic and a long view to the circulation counter.
      box(-0.298, 1.893, -5.701, 3.185, 3.471, 0.18, plank, 203)
      for (let k = -8; k <= 8; k++)
        box(-0.298 + k * 0.177, 1.889, -5.565, 0.074, 3.49, 0.109, tint(plank, 0.78), 203)
      chip(-0.298, 2.307, -5.451, 2.942, 0.749, volume, accent)
      sign(H.site.campus, -0.298, 1.544, -5.466, 1.788, 0.283)
      if (H.option)
        chip(
          -0.298,
          3.137,
          -5.451,
          2.942,
          0.523,
          H.option.level + '　' + H.option.title + ' →',
          0x794c2c,
        )
      foliage(-1.284, -4.728, 1.14)
      foliage(0.746, -4.692, 1.18)
      // The service desk and the open stacks have an aisle on both sides.
      for (let z of [6.23, 8.279]) {
        shelf(-4.023, z, 3.622, 4, 1, shahe)
        if (main || yuquan || reading || meihua) shelf(-4.023, z - 0.443, 3.622, 4, -1)
      }
      chip(-4.037, 2.082, 8.323, 2.476, 0.387, label)
      solid(3.997, 0.499, 8.019, 3.811, 0.979, 0.996, plank, 203)
      for (let i = -13; i <= 13; i++)
        box(3.997 + i * 0.131, 0.456, 8.532, 0.06, 0.86, 0.062, tint(plank, 1.15), 203)
      box(3.997, 1.045, 8.019, 4.025, 0.135, 1.119, stone)
      box(3.476, 1.435, 8.062, 0.663, 0.428, 0.091, ink)
      box(3.476, 1.208, 8.062, 0.102, 0.245, 0.109, steel)
      box(3.476, 1.115, 8.062, 0.346, 0.013, 0.226, steel)
      chip(3.997, 0.604, 8.609, 1.85, 0.337, '借 阅 服 务')
      books(4.613, 1.117, 8.172, 3)
      foliage(5.497, 8.244, 0.61, 1.109)
      foliage(1.445, 8.12, 1.12)
      // A separate series of carrels on the right is visible from the aisle.
      for (let z of [-5.377, -1.517, 2.26, 6.07]) {
        solid(6.38, 1.896, z, 0.309, 3.812, 0.398, plank, 203)
        for (let a of [-1, 1]) box(6.38 + a * 0.188, 1.879, z, 0.044, 3.73, 0.388, frame)
        box(6.373, 3.408, z + 0.094, 0.513, 0.296, 0.613, stone)
      }
      box(6.381, 3.442, 0.303, 0.389, 0.428, 11.79, tint(plank, 1.07), 203)
      box(8.864, 3.371, 6.074, 5.344, 0.525, 0.329, plank, 203)
      chip(8.914, 3.18, 6.331, 2.67, 0.46, right)
      shelf(9.043, -5.557, 4.384, 5, 1, true)
      for (let i = 0; i < 3; i++) {
        const z = -3.304 + 3.466 * i
        if (shahe || main) {
          box(9.573, 1.217, z - 0.786, 3.736, 2.431, 0.081, 0xbacacb, 210)
          for (let x of [7.725, 11.396]) box(x, 1.45, z - 0.789, 0.061, 2.91, 0.098, frame)
          box(9.545, 2.892, z - 0.789, 3.71, 0.052, 0.082, frame)
          rect(9.573, z - 0.786, 3.736, 0.12)
        }
        readingTable(9.741, z, shahe || main || medical, i % 2)
        if (shahe) {
          chair(7.476, z + 0.44, i === 1 ? 0xaa8050 : teal, 1, true)
          rect(7.476, z + 0.44, 0.69, 0.521)
          pendant(7.476, z + 0.03, 2.28)
        }
      }
      if (old || fine) {
        // Shallow display cases with thread-bound facsimiles and a brass rail.
        for (let j = 0; j < 3; j++) {
          const z = -3.196 + 3.482 * j
          solid(7.094, 0.485, z, 0.761, 0.968, 1.614, walnut, 203)
          box(7.094, 1.004, z, 0.796, 0.091, 1.65, brass)
          for (let s of [-1, 1]) {
            box(7.094, 1.081, z + s * 0.381, 0.423, 0.065, 0.534, 0x354657)
            box(7.151, 1.116, z + s * 0.381, 0.168, 0.01, 0.381, paper)
            for (let n = 0; n < 7; n++)
              box(6.963, 1.123, z + s * 0.381 + (n - 3) * 0.075, 0.158, 0.011, 0.009, stone)
          }
        }
      }
      if (reading) {
        const x = 9.483,
          z = 8.663
        B.col(x, z, 0.01, 0.281, 0.691, plank, 203, 28, 0.756)
        B.col(x, z, 0.282, 0.366, 0.762, oak, 203, 28)
        F.stump(x, z, 0.77)
        foliage(x, z, 0.968, 0.37)
        for (let a of [0, 1.81, 3.5, 4.7]) {
          let u = x + 1.147 * Math.cos(a),
            v = z + 1.093 * Math.sin(a)
          B.col(u, v, 0.017, 0.391, 0.314, timber, 203, 18, 0.293)
          F.stump(u, v, 0.317)
        }
      }
      if (shahe) {
        for (let j of [-1, 1]) {
          const x = j === -1 ? -5.96 : 10.92
          for (let z of [-3.144, 1.142, 5.25]) foliage(x, z, 0.618, 0.91)
        }
      } else for (let x of [-5.85, 5.55, 10.896]) foliage(x, 5.627, 1.03)
    }
    if (dorm) dormRoom()
    else library()
    H.mountBooks(B, tables)
  }
  function tiered(H, B, F) {
    // Low risers, paired desks, a narrow centre ramp and two clear side aisles.
    const start = -2.481,
      pitch = 1.268,
      dy = 0.147
    for (let j = 0; j < 6; j++) {
      const z = start + (j + 0.5) * pitch,
        y = (j + 1) * dy
      B.box(-0.655, y / 2, z, 11.863, y, pitch + 0.003, 0xcabca2, 202)
      B.box(-0.655, y + 0.014, z - pitch / 2 + 0.057, 11.827, 0.024, 0.07, 0xe2be73)
      for (const x of [-3.336, 2.289]) {
        const w = 4.382
        B.box(x, y + 0.746, z - 0.266, w, 0.064, 0.52, oak, 203)
        B.box(x, y + 0.526, z - 0.48, w, 0.342, 0.056, timber, 203)
        for (let n = -2; n <= 2; n++) {
          let u = x + n * 0.829
          B.box(u, y + 0.373, z - 0.254, 0.078, 0.744, 0.182, steel)
          B.box(u, y + 0.211, z + 0.244, 0.126, 0.422, 0.19, steel)
          B.box(u, y + 0.453, z + 0.242, 0.606, 0.128, 0.492, 0x357664, 210)
          B.box(u, y + 0.748, z + 0.451, 0.617, 0.571, 0.087, 0x226251, 210)
          H.seats.push([u, z + 0.234, 0, y])
        }
        F.rect(x, z, w, 1.012, 'building')
        H.deskShade(x, z, w, 0.973)
      }
    }
    // Six short steps rise towards the back door. A walker's eye height
    // follows them in either direction, including entry from the corridor.
    for (let j = 0; j < 6; j++)
      B.box(
        -0.659,
        (6 - j) * dy * 0.5,
        5.198 + j * 0.219,
        11.861,
        (6 - j) * dy,
        0.225,
        0xcabca2,
        202,
      )
    H.rise = (x, z) =>
      x < 5.226 && z < 6.51
        ? Math.min(
            Campus.clamp((z - start) / pitch, 0, 6),
            Campus.clamp((6.51 - z) / 0.219, 0, 6),
          ) * dy
        : 0
  }
  // A single reusable page is placed on the chosen outdoor table. The
  // camera changes seats without moving the walk or drone return anchor.
  class GardenBook {
    constructor(site, world, hall) {
      this.site = site
      this.world = world
      this.hall = hall
      this.seats = site.readingGarden.seats
      this.page = site.readingGarden.station
      this.active = false
      this.eye = vec()
    }
    nearest(pos) {
      let best = null,
        min = this.site.readingGarden.radius ?? 10.47
      for (const seat of this.seats) {
        const d = Math.hypot(seat[0] - pos.x, seat[1] - pos.z)
        if (d < min && d < (seat[5] ?? Infinity)) {
          min = d
          best = seat
        }
      }
      return best
    }
    sit(seat) {
      const { T } = Campus
      if (!this.book) {
        this.paper = new T.CanvasTexture(Campus.canvas(2048, 1280))
        this.paper.colorSpace = T.SRGBColorSpace
        this.paper.anisotropy = 4
        this.book = new T.Mesh(
          new T.PlaneGeometry(0.962, 0.601),
          new T.MeshBasicMaterial({ map: this.paper }),
        )
      }
      const [x, z, u, v, place = this.site.readingGarden.station] = seat
      if (this.station !== place) {
        this.page = place
        this.station = place
      }
      this.active = true
      this.book.position.set(u, this.site.readingGarden.height ?? 0.961, v)
      this.yaw = Math.atan2(u - x, z - v)
      this.pitch = -0.741
      this.eye.set(u - 0.745 * Math.sin(this.yaw), 1.639, v + 0.745 * Math.cos(this.yaw))
      this.book.rotation.set(-PI / 2, -this.yaw, 0, 'YXZ')
      this.hall.printGuide(this.page, this.paper)
      this.world.scene.add(this.book)
    }
    close() {
      if (this.active) this.world.scene.remove(this.book)
      this.active = false
    }
    turn(step = 1) {
      const n = this.site.chapters.length + this.site.places.length
      this.page = (this.page + step + n) % n
      this.hall.printGuide(this.page, this.paper)
    }
    tap(x, y) {
      const { T } = Campus,
        cast = new T.Raycaster()
      cast.setFromCamera(new T.Vector2(x, y), this.world.cam)
      const hit = cast.intersectObject(this.book, false)[0]
      if (hit) this.turn(hit.uv.x < 0.5 ? -1 : 1)
    }
  }
  // A right turn off the classroom corridor. The physical doorway, sign
  // and hit targets occupy the same bay in all buildings with a side room.
  Campus.sideRoom = (title, plate, blue = 0x276578) => ({
    hint: '沿走廊右转，走到尽头或按 V 去' + title,
    draw(B) {
      const z = 9.152
      B.box(2.274, 2.219, 6.661, 1.967, 0.443, 0.097, blue)
      B.sign(title + '   →', 2.274, 2.219, 6.717, 1.672, 0.263, 0, '#fff6da', '', 'sans')
      B.box(11.096, 1.839, z, 0.324, 3.674, 2.714, 0xefe9da)
      B.box(10.91, 1.356, z, 0.097, 2.727, 2.288, 0x516562, 207)
      for (const q of [-1, 1]) {
        B.box(10.881, 1.37, z + 1.127 * q, 0.203, 2.751, 0.146, 0x805944, 203)
        B.box(10.843, 1.476, z + 0.555 * q, 0.043, 2.191, 0.873, 0x91b3ab, 235)
        B.box(10.746, 1.201, z + 0.128 * q, 0.094, 0.781, 0.053, 0x657473)
        for (const y of [0.82, 2.07]) B.box(10.786, y, z + q * 0.562, 0.092, 0.074, 1.123, 0x516562)
      }
      B.box(10.855, 2.926, z, 0.079, 0.425, 2.224, blue)
      B.sign(plate, 10.81, 2.927, z, 1.939, 0.251, PI / 2, '#fff6da', '', 'sans')
    },
    hit: (x, y, z) =>
      (x > 10.69 && Math.abs(z - 9.152) < 1.215 && y < 3.18) ||
      (Math.abs(x - 2.274) < 1.01 && Math.abs(y - 2.204) < 0.34 && Math.abs(z - 6.716) < 0.12),
    cross: (x, z) => x > 10.448 && z > 8.048 && z < 10.209,
  })
  Object.assign(Campus, { studyInterior, tiered, GardenBook, showDesktop, yqGallery, dormPlan })
})()
