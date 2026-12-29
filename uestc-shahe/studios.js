/* Two small demonstration studios. Their layouts and demonstrations are
   interpretations, independent of the departments' present room assignments. */
;(() => {
  const { vec, PI } = Campus
  const paper = '#f9f2da',
    amber = '#ffc77d',
    aqua = '#82e0d5'
  const junction = [
    '热平衡时，漂移电流与扩散电流相互抵消。耗尽区内留下带电的固定离子。',
    '正向偏置时，P 侧电势较高，势垒降低，耗尽层变窄，多数载流子更容易越过结区。',
    '反向偏置时，N 侧电势较高，耗尽层变宽。击穿前仍有微小的反向电流。',
  ]
  const dispersion = [
    '白光通过玻璃棱镜后分开。图中放大了各种颜色的偏折差异。',
    '入射角和棱镜不变，单独观察红光。红光在这块玻璃中的折射率较小，偏折较小。',
    '换成蓝紫光，折射率更大。比较右侧虚线和光斑，蓝紫光偏向棱镜底边更多。',
  ]
  function lab(H, B, F, panel) {
    const optics = H.place[6] === 301769848
    const wood = optics ? 0xcda87b : 0xbe855c,
      teal = optics ? 0x245770 : 0x20574d,
      metal = 0x445458
    const white = 0xe8e7db
    const center = -0.641,
      z = -5.616
    B.box(center, 1.89, -5.801, 11.426, 3.76, 0.193, 0xe6ded1)
    B.box(center, 2.071, z - 0.072, 6.296, 3.04, 0.116, metal)
    B.box(center, 0.528, z, 6.42, 0.056, 0.183, white)
    const screen = panel(center, 2.071, z, 6.104, 2.861, 0)
    for (const s of [-1, 1]) {
      const x = center + s * 4.312
      B.box(x, 1.98, z - 0.102, 2.284, 2.77, 0.165, teal)
      B.box(x, 0.561, z + 0.018, 2.39, 0.096, 0.248, wood, 203)
      const label = optics ? (s < 0 ? '入 射' : '出 射') : s < 0 ? 'P　型' : 'N　型'
      B.sign(label, x, 2.782, z, 0.994, 0.345, 0, '#f9ebc9')
      const lines = optics
        ? s < 0
          ? ['n₁ sin θ₁', '= n₂ sin θ₂']
          : ['δ = i + e − A', 'A = 60°']
        : s < 0
          ? ['空穴  h⁺', '受主  A⁻']
          : ['电子  e⁻', '施主  D⁺']
      lines.forEach((txt, j) => B.sign(txt, x, 2.12 - 0.504 * j, z, 1.672, 0.289, 0, '#d8eee2'))
      B.box(x, 0.451, -4.644, 2.891, 0.91, 0.891, white)
      B.box(x, 0.922, -4.644, 2.974, 0.064, 0.967, wood, 203)
      F.rect(x, -4.644, 2.937, 0.943, 'building')
      H.deskShade(x, -4.644, 2.932, 0.957)
      for (const dx of [-0.927, 0, 0.927]) {
        B.box(x + dx, 0.452, -4.172, 0.912, 0.732, 0.051, teal)
        B.box(x + dx, 0.732, -4.128, 0.269, 0.036, 0.073, white)
      }
    }
    if (optics) {
      // Scale model on the left and an optical rail with an aperture and
      // five coloured filters on the right.
      const l = center - 4.312,
        r = center + 4.312
      for (const x of [l, r]) B.box(x, 1.031, -4.67, 2.471, 0.117, 0.396, metal, 26)
      const prism = [
        [-0.34, 1.115],
        [0, 1.714],
        [0.34, 1.115],
      ]
      const v = (i, z) => [l + prism[i][0], prism[i][1], z]
      for (const t of [-4.839, -4.541]) B.tri(v(0, t), v(1, t), v(2, t), 0x89c1c6, 31)
      for (let i = 0; i < 3; i++) {
        const k = (i + 1) % 3
        B.quad(v(i, -4.84), v(i, -4.54), v(k, -4.54), v(k, -4.84), 0x618692, 31)
      }
      B.tube(vec(l - 1.157, 1.262, -4.67), vec(l - 0.151, 1.385, -4.67), 0.016, 0xfdf2cc, 98, 6)
      const colors = [0xe66156, 0xf9ad4f, 0x72c17d, 0x6ea6da, 0x9994ea]
      colors.forEach((color, i) => {
        const x = r - 0.872 + 0.434 * i
        B.col(x, -4.68, 1.064, 1.372, 0.027, metal, 26, 6)
        B.box(x, 1.433, -4.68, 0.3, 0.326, 0.069, metal)
        B.box(x, 1.433, -4.637, 0.237, 0.264, 0.057, color, 31)
        B.tube(
          vec(l + 0.19, 1.388, -4.67),
          vec(l + 1.131, 1.326 - 0.056 * i, -4.67),
          0.011,
          color,
          98,
          6,
        )
      })
    } else {
      // Tetrahedral lattice kits and matching pairs of terminal sockets.
      for (const s of [-1, 1]) {
        const x = center + s * 4.312
        for (let i = -1; i < 2; i++) {
          const u = x + i * 0.649
          B.box(u, 0.984, -4.662, 0.573, 0.068, 0.637, 0x365656)
          for (let n = 0; n < 4; n++) {
            const dx = (n % 2 ? 1 : -1) * 0.155,
              dz = (n < 2 ? 1 : -1) * 0.154
            const tip = vec(u + dx, 1.347 + Math.sign(dx * dz) * 0.146, -4.671 + dz)
            B.tube(vec(u, 1.347, -4.671), tip, 0.016, metal, 26, 5)
            B.ball(tip.x, tip.y, tip.z, 0.066, 0.066, 0.066, 0xb1b6bb, 26, 7, 4)
          }
          B.col(u, -4.671, 1.005, 1.314, 0.024, metal, 26, 6)
          B.ball(
            u,
            1.347,
            -4.671,
            0.105,
            0.105,
            0.105,
            i ? white : s > 0 ? 0x518cad : 0xc07750,
            1,
            9,
            6,
          )
        }
      }
    }
    // Separate centre aisle, eight work surfaces with three seats each.
    for (let row = 0; row < 4; row++)
      for (let side of [-1, 1]) {
        const x = 2.864 * side,
          y = -1.863 + row * 1.893,
          width = 3.578
        B.box(x, 0.773, y, width, 0.081, 0.775, wood, 203)
        B.box(x, 0.642, y - 0.325, width - 0.112, 0.196, 0.066, teal)
        F.rect(x, y + 0.236, width, 1.264, 'building')
        H.deskShade(x, y + 0.184, width, 1.373, 0.478)
        for (const j of [-1, 1]) {
          B.box(x + 1.593 * j, 0.377, y, 0.083, 0.724, 0.657, metal)
          B.box(x + 1.571 * j, 0.124, y, 0.183, 0.126, 0.716, teal)
        }
        for (let j = -1; j <= 1; j++) {
          const u = x + j * 1.087
          B.box(u, 0.459, y + 0.581, 0.5, 0.073, 0.449, teal)
          for (const j of [-1, 1]) {
            B.box(u + 0.184 * j, 0.389, y + 0.769, 0.041, 0.762, 0.043, metal)
            B.box(u + 0.184 * j, 0.216, y + 0.392, 0.041, 0.444, 0.043, metal)
          }
          B.box(u, 0.802, y + 0.793, 0.496, 0.251, 0.071, wood, 203)
          B.box(u, 0.698, y + 0.763, 0.498, 0.056, 0.067, metal)
          H.seats.push([u, y + 0.612])
          if ((j + row) % 3 === 1) {
            B.box(u, 0.827, y, 0.361, 0.033, 0.261, teal)
            B.box(u, 0.847, y, 0.341, 0.022, 0.244, 0xf5f1dc)
          }
        }
        const u = x - 0.665
        B.box(u, 0.926, y - 0.155, 0.541, 0.257, 0.36, white)
        B.box(u - 0.08, 0.924, y + 0.033, 0.273, 0.177, 0.05, 0x264b48)
        for (let i = 0; i < 4; i++)
          B.box(
            u - 0.178 + i * 0.061,
            0.919 + 0.042 * Math.sin(i * PI * 0.67),
            y + 0.064,
            0.066,
            0.019,
            0.012,
            0x85ccc0,
            98,
          )
        for (const a of [0.116, 0.202]) B.box(u + a, 0.904, y + 0.058, 0.052, 0.064, 0.045, metal)
      }
    H.focus = vec(center, 2.071, z)
    H.lessonView = {
      projection: true,
      swap(page) {
        H.slideText = (optics ? dispersion : junction)[page]
        drawing(H.screen.getContext('2d'), optics, page)
        H.texture.needsUpdate = true
      },
      update(lights) {
        screen.material.color.setScalar(lights ? 1 : 0.855)
      },
    }
  }

  function drawing(c, optics, q) {
    const line = (color, width, ...points) => {
      c.strokeStyle = color
      c.lineWidth = width
      c.beginPath()
      for (const p of points) c.lineTo(...p)
      c.stroke()
    }
    const label = (x, y, txt, size, color = paper, align = 'center') => {
      c.font = '600 ' + size + 'px "Microsoft YaHei",sans-serif'
      c.textAlign = align
      c.fillStyle = color
      c.fillText(txt, x, y)
    }
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    c.save()
    rect(0, 0, 1536, 720, optics ? '#152942' : '#123d3b')
    c.lineCap = 'round'
    label(70, 97, optics ? '棱镜与色散' : 'PN 结与偏置', 65, paper, 'left')
    const options = optics ? ['白光', '红光', '蓝紫光'] : ['热平衡', '正向', '反向']
    for (let i = 0; i < 3; i++) {
      const x = 898 + 205 * i
      if (i === q) rect(x - 87, 31, 174, 88, optics ? '#3e5771' : '#25605c')
      label(x, 91, options[i], 46, i === q ? amber : '#b7c9cb')
    }
    line('#9abfbf77', 3, [68, 150], [1468, 150])
    if (optics) {
      const k = PI / 180,
        t = Math.tan(60 * k),
        apex = [742, 191]
      const a = [551, 522],
        b = [933, 522],
        hit = [643, 191 + 99 * t]
      c.fillStyle = '#264969'
      c.beginPath()
      c.moveTo(...a)
      c.lineTo(...apex)
      c.lineTo(...b)
      c.fill()
      line('#c1dcee', 5, a, apex, b, a)
      label(742, 279, '60°', 36, aqua)
      line('#c1dcee', 2, [592, 498], [895, 498])
      const rays = ['#ff695e', '#ffab61', '#ffd364', '#87dd83', '#61d7e7', '#8eb7ff', '#b7a1ff']
      // Snell construction on an equilateral prism. Exaggerate the relative
      // dispersion for legibility. Angles below use the screen y convention.
      const colors = q === 1 ? [0] : q === 2 ? [6] : rays.map((_, i) => i)
      const source = q ? rays[colors[0]] : paper
      rect(116, 450, 109, 58, '#6e97a2')
      rect(218, 450, 26, 59, source)
      line(source, 12, [216, hit[1] + 427 * Math.tan(15 * k)], hit)
      label(193, 412, options[q], 46, source)
      label(433, 355, 'i = 45°', 35)
      for (const i of [0, 1, 2, 3, 4, 5, 6]) {
        const n = 1.487 + 0.009 * i,
          r = Math.asin(Math.sin(45 * k) / n)
        const slope = Math.tan(30 * k - r)
        const x = (hit[1] - 191 - hit[0] * slope + 742 * t) / (t - slope)
        const y = 191 + (x - 742) * t
        const out = Math.asin(n * Math.sin(60 * k - r)) - 30 * k
        const active = colors.includes(i)
        if (active) {
          line(rays[i], q ? 9 : 3, hit, [x, y])
          line(rays[i], q ? 11 : 6, [x, y], [1340, y + Math.tan(out) * (1340 - x)])
        } else if (i === 6 || i === 0) {
          c.setLineDash([14, 12])
          line('#abc4da99', 3, [x, y], [1340, y + Math.tan(out) * (1340 - x)])
          c.setLineDash([])
        }
      }
      label(1120, 267, '白光经过棱镜', 42)
      label(1120, 337, ['颜色分开', '红光偏折较小', '蓝紫光偏折较大'][q], 45, q ? source : aqua)
      label(78, 655, '折射光路示意', 41, '#b2ccd9', 'left')
      label(78, 573, 'n₁ sin θ₁ = n₂ sin θ₂', 41, aqua, 'left')
    } else {
      const d = [134, 67, 228][q],
        a = 768 - d,
        b = 768 + d
      rect(189, 251, 579, 263, '#664941')
      rect(768, 251, 579, 263, '#1b5263')
      rect(a, 251, 2 * d, 263, '#0b2d32')
      for (let x of [a, b]) {
        line(aqua, 3, [x, 234], [x, 539])
      }
      label(340, 222, 'P   空穴', 44, amber)
      label(1196, 222, 'N   电子', 44, aqua)
      for (let i = 0; i < 3; i++) {
        const y = 302 + i * 83
        for (let s of [-1, 1]) {
          for (let j = 0; j < 4; j++) {
            const x = 768 + s * (d + 64 + ((463 - d) * j) / 3)
            c.strokeStyle = s > 0 ? aqua : amber
            c.lineWidth = 6
            c.beginPath()
            c.arc(x, y, 24, 0, PI * 2)
            c.stroke()
            label(x, y + 12, s > 0 ? '−' : '+', 37, s > 0 ? aqua : amber)
          }
          for (let j = 0; j < Math.round(d / 59); j++)
            label(
              768 + (s * (j + 0.5) * d) / Math.round(d / 59),
              y + 12,
              s > 0 ? '+' : '−',
              38,
              '#c9d9ce',
            )
        }
      }
      if (q) {
        for (let s of [-1, 1]) {
          const x = 768 + s * 658
          label(x, 401, (q === 1) === (s === -1) ? '+' : '−', 76, paper)
          line(paper, 4, [x - s * 38, 381], [x - s * 77, 381])
        }
      }
      label(768, 220, '耗尽区', 39)
      label(
        768,
        622,
        ['扩散电流和漂移电流相抵', '势垒降低，耗尽层变窄', '势垒升高，耗尽层变宽'][q],
        58,
        amber,
      )
    }
    c.restore()
  }
  Object.assign(Campus.classrooms, {
    微固楼: {
      key: 'shaheJunction',
      views: { board: { z: 1.71, pitch: 0.051 } },
      door: '微电子教室',
      title: 'PN 结演示',
      action: '切换偏置',
      hint: '沿过道按 E 就座，L 切换偏置，V 放大演示',
      build: lab,
    },
    光电楼: {
      key: 'shaheOptics',
      door: '光学教室',
      title: '棱镜演示',
      action: '切换光源',
      hint: '沿过道按 E 就座，L 切换光源，V 放大演示',
      build: lab,
    },
  })
})()
