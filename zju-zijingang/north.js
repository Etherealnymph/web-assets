/* 北二与北三。依据校方公布的段永平教学楼照片分别展示多屏小组和
 * 围合研讨两种布局。楼号与具体教室的对应、座位和水岸主题课为游览示意。 */
;(() => {
  const { PI, vec } = Campus
  const ink = 0x29363b,
    white = 0xf8f6ef,
    aluminum = 0xaeb5b7,
    rubber = 0x3b4042,
    honey = 0xd89942,
    sky = 0x377897,
    birch = 0xd6b07c
  // The panels share a single two-page canvas. One half presents the prompt.
  // The other half is an illustrated hint leading to the corresponding map card.
  function screens(H, B, F, panel, group) {
    const surface = H.screen
    surface.width = 2048
    surface.height = 576
    const c = surface.getContext('2d')
    const face = (x, y, z, w, side, rotation = 0) => {
      const mesh = panel(x, y, z, w, (w * 9) / 16, rotation)
      const uv = mesh.geometry.getAttribute('uv')
      for (let n = 0; n < uv.count; n++) uv.setX(n, (uv.getX(n) + side) / 2)
      return mesh
    }
    const topics = [
      ['启真湖水上码头', '站上浮台，朝水面望去。', '哪条浮道通往阳明桥？'],
      ['阳明桥', '沿着桥面走一段。', '哪一侧能看到水上小剧场？'],
      ['启真湖心岛', '靠近岸边的红顶小屋。', '水鸟在哪里低头觅食？'],
    ]
    const list = H.site.chapters.concat(H.site.places)
    function text(t, x, y, size, color = '#f1f4f4') {
      c.fillStyle = color
      c.font = '600 ' + size + 'px "Microsoft YaHei",sans-serif'
      c.fillText(t, x, y)
    }
    const shape = (points, fill) => {
      c.beginPath()
      for (const [i, [x, y]] of points.entries()) i ? c.lineTo(x, y) : c.moveTo(x, y)
      c.closePath()
      c.fillStyle = fill
      c.fill()
    }
    const ellipse = (x, y, w, h, color, tilt = 0) => {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, y, w, h, tilt, 0, 2 * PI)
      c.fill()
    }
    const picture = (which) => {
      const teal = '#225854',
        sea = '#2e9cba',
        yellow = '#ffcb60',
        cream = '#fff7db',
        dark = '#153549'
      c.fillStyle = '#a1d4e9'
      c.fillRect(0, 0, 1024, 576)
      ellipse(802, 125, 73, 73, cream)
      for (let i = 0; i < 9; i++) ellipse(142 * i, 344, 182, 89 + 38 * Math.cos(i * 7.8), '#70afa1')
      for (let i = 0; i < 31; i++) ellipse(34 * i, 334, 29, 62 + 22 * Math.cos(i * 7.84), teal)
      c.fillStyle = sea
      c.fillRect(0, 327, 1024, 250)
      for (let i = 0; i < 31; i++)
        ellipse((i * 179) % 1024, 334 + ((i * 23) % 241), 45 + 11 * Math.cos(i), 3, '#65b8c8')
      if (which === 0) {
        shape(
          [
            [0, 303],
            [447, 303],
            [596, 365],
            [0, 365],
          ],
          '#956346',
        )
        for (let i = 0; i < 4; i++) {
          const x = i * 125 + 89
          c.fillStyle = '#78523e'
          c.fillRect(x, 356, 29, 76)
        }
        for (const [x, y, col] of [
          [421, 442, yellow],
          [615, 504, '#d95842'],
          [714, 383, cream],
        ]) {
          ellipse(x, y, 220, 24, dark)
          ellipse(x, y - 7, 222, 22, col)
          ellipse(x, y - 10, 49, 14, dark)
          c.save()
          c.translate(x - 78, y - 14)
          c.rotate(-0.62)
          c.fillStyle = cream
          c.fillRect(-83, -5, 166, 10)
          for (const q of [-1, 1]) ellipse(q * 83, 0, 30, 13, cream)
          c.restore()
        }
      } else if (which === 1) {
        ellipse(484, 254, 199, 126, '#7f958d', 0.12)
        ellipse(484, 254, 168, 94, dark, 0.12)
        c.fillStyle = cream
        for (let i = 0; i < 9; i++) c.fillRect(295 + i * 46, 221, 13, 99)
        for (let i = 0; i < 25; i++) c.fillRect(42 * i, 245 - 27 * Math.sin((i * PI) / 24), 9, 89)
        for (const y of [247, 311, 338]) {
          c.beginPath()
          c.moveTo(0, y)
          c.quadraticCurveTo(512, y - 54, 1024, y)
          c.lineWidth = y === 247 ? 13 : 29
          c.strokeStyle = y === 338 ? dark : cream
          c.stroke()
        }
        for (let i = 1; i <= 3; i++) c.fillRect(295 * i - 11, 316, 32, 90)
      } else {
        c.fillStyle = '#714431'
        for (let i = 0; i < 4; i++) c.fillRect(518 + 116 * i, 190, 15, 182)
        c.fillRect(462, 356, 477, 31)
        shape(
          [
            [440, 202],
            [695, 86],
            [966, 202],
          ],
          '#bd5132',
        )
        c.lineCap = 'round'
        c.beginPath()
        c.moveTo(297, 410)
        c.bezierCurveTo(367, 388, 245, 222, 382, 220)
        c.strokeStyle = dark
        c.lineWidth = 33
        c.stroke()
        ellipse(266, 427, 130, 51, dark, 0.075)
        ellipse(237, 407, 91, 46, '#24465a', 0.2)
        ellipse(384, 220, 26, 23, dark)
        ellipse(390, 214, 5, 5, cream)
        shape(
          [
            [403, 215],
            [443, 238],
            [399, 232],
          ],
          '#db6942',
        )
      }
    }
    H.lessonView = {
      swap(page) {
        const [name, line, question] = topics[page]
        const stop = list.findIndex((spot) => spot[0] === name)
        H.slideStop = stop < 0 ? H.place[0] : stop
        const wash = c.createLinearGradient(0, 0, 1000, 576)
        wash.addColorStop(0, '#063974')
        wash.addColorStop(1, '#0a779a')
        c.fillStyle = wash
        c.fillRect(0, 0, 1024, 576)
        text('紫金港    /    水岸观察      0' + (page + 1), 59, 80, 42, '#a9e4ea')
        text(name, 56, 214, 88)
        text(line, 61, 318, 49)
        text(question, 61, 390, 49)
        text('按 M 去地图查看地点', 61, 507, 43, '#ffcd79')
        c.save()
        c.beginPath()
        c.rect(1024, 0, 1024, 576)
        c.clip()
        c.translate(1024, 0)
        picture(page)
        c.restore()
        H.texture.needsUpdate = true
      },
    }
    B.box(-0.67, 1.993, -5.817, 10.824, 2.415, 0.122, group ? white : ink)
    const left = group ? -2.703 : -1.003
    face(left, 1.98, -5.632, 3.748, 0)
    H.focus = vec(left + 0.26, 1.98, -5.632)
    for (const x of group ? [left, 1.351] : [left]) {
      B.box(x, 1.98, -5.708, 3.872, 2.226, 0.117, ink)
      B.box(x, 3.113, -5.713, 0.32, 0.096, 0.12, ink)
      B.ball(x, 3.124, -5.631, 0.045, 0.044, 0.032, 0x487096)
      if (x !== left) face(x, 1.98, -5.632, 3.748, 1)
    }
    if (!group) {
      B.box(left, 3.15, -5.637, 4.247, 0.123, 0.207, white)
      B.box(left, 0.848, -5.606, 4.162, 0.075, 0.128, aluminum)
    }
    B.box(-0.69, 3.493, -5.708, 1.836, 0.373, 0.128, 0x18242a)
    B.sign('水 岸 观 察 课', -0.69, 3.501, -5.629, 1.532, 0.223, 0, '#ffbd87')
    for (const [x, z, side] of group
      ? [
          [-5.985, -2.766, 1],
          [-5.985, 1.106, 0],
          [4.58, 2.811, 1],
        ]
      : [[4.58, -0.717, 1]]) {
      const a = x > 0 ? -1 : 1
      B.box(x, 1.637, z, 0.095, 1.086, 1.842, ink)
      face(x + 0.054 * a, 1.637, z, 1.761, side, (a * PI) / 2)
      B.box(x, 0.14, z, 0.647, 0.054, 1.143, aluminum)
      for (const q of [-1, 1]) {
        B.box(x - a * 0.067, 0.931, z + q * 0.423, 0.066, 1.565, 0.067, aluminum)
        for (const d of [-1, 1])
          B.ball(x + d * 0.258, 0.058, z + q * 0.49, 0.047, 0.054, 0.056, rubber)
      }
      F.rect(x, z, 0.69, 1.892, 'building')
      H.deskShade(x, z, 0.684, 1.16)
    }
  }

  function workshop(H, B, F, panel) {
    const group = H.layout === 'multiDisplay'
    screens(H, B, F, panel, group)
    B.box(-0.695, 0.012, 0.226, 11.756, 0.018, 12.24, group ? 0xc2cedb : 0xb2c9d6, 202)
    const top = group ? birch : 0xe6c495
    const desk = (x, z, w, d) => {
      B.box(x, 0.748, z, w, 0.074, d, top, 203)
      for (const i of [-1, 1]) {
        const u = x + (w / 2 - 0.116) * i
        B.box(u, 0.39, z, 0.079, 0.666, 0.158, aluminum)
        B.box(u, 0.109, z, 0.073, 0.061, d - 0.088, aluminum)
        for (const j of [-1, 1])
          B.ball(u, 0.056, z + (d / 2 - 0.127) * j, 0.039, 0.042, 0.049, rubber)
      }
      B.box(x, 0.626, z, w - 0.109, 0.11, 0.074, white)
      B.box(x, 0.79, z, 0.302, 0.014, 0.148, 0x73787d)
      for (const s of [-1, 1]) B.box(x + s * 0.077, 0.801, z, 0.135, 0.014, 0.128, 0xa5aaaa)
    }
    function seat(x, z, q, rx, color) {
      // +q in the z axis or +rx in the x axis points out from the table.
      const backX = x + rx * 0.223,
        backZ = z + q * 0.223
      B.col(x, z, 0.106, 0.469, 0.048, aluminum)
      for (let j = 0; j < 5; j++) {
        const a = j * PI * 0.4,
          u = x + 0.259 * Math.sin(a),
          v = z + 0.259 * Math.cos(a)
        B.tube(vec(x, 0.143, z), vec(u, 0.092, v), 0.024, aluminum)
        B.ball(u, 0.059, v, 0.034, 0.043, 0.034, rubber)
      }
      B.box(x, 0.469, z, 0.491, 0.105, 0.474, color, 210)
      const bar = (y, off, w, h, t, c) =>
        B.box(backX + off * q, y, backZ + off * rx, q ? w : t, h, q ? t : w, c)
      for (const k of [-1, 1]) bar(0.66, k * 0.192, 0.044, 0.372, 0.056, white)
      bar(0.827, 0, 0.462, 0.326, 0.076, color)
      bar(0.982, 0, 0.478, 0.042, 0.087, white)
      if (group)
        for (const s of [-1, 1]) {
          B.box(x + s * 0.249, 0.54, z, 0.038, 0.242, 0.045, white)
          B.box(x + s * 0.249, 0.666, z, 0.042, 0.041, 0.379, white)
        }
      H.seats.push([x, z, 0, 0.02])
    }
    const block = (x, z, w, d) => {
      F.rect(x, z, w, d, 'building')
      H.deskShade(x, z, w, d, 0.268)
    }
    if (group) {
      // Six tables with six wheeled seats, a clear centre line to the
      // front and an aisle between the two banks of rolling displays.
      for (const x of [-2.811, 2.21]) {
        for (const z of [-2.393, 0.632, 3.695]) {
          desk(x, z, 2.737, 1.224)
          for (const q of [-1, 1])
            for (const u of [-0.816, 0, 0.816]) seat(x + u, z + q * 0.896, q, 0, 0x60676b)
          block(x, z, 2.785, 2.363)
        }
      }
    } else {
      // Split both returns so a visitor can enter along the centre,
      // walk between the rings, or approach from the sides.
      for (const s of [-1, 1]) {
        const ext = s < 0 ? -4.241 : 3.523
        for (const z of [-2.369, 0.091, 2.551]) {
          desk(ext, z, 0.653, 2.459)
          for (const v of [-0.773, 0, 0.773]) seat(ext + s * 0.584, z + v, 0, s, honey)
        }
        block(ext + s * 0.26, 0.091, 1.287, 7.377)
        const l = s < 0 ? -4.573 : 0.922,
          r = s < 0 ? -0.922 : 3.84,
          mid = (l + r) / 2
        desk(mid, 4.12, r - l, 0.662)
        for (let j = 0; j < 4; j++) seat(l + ((r - l) * (j + 0.5)) / 4, 4.75, 1, 0, honey)
        block(mid, 4.42, r - l, 1.324)
        const x = s < 0 ? -1.937 : 1.449
        for (const z of [-1.38, 0.59]) {
          desk(x, z, 0.654, 1.965)
          for (const v of [-0.486, 0.486]) seat(x + s * 0.593, z + v, 0, s, sky)
        }
        block(x + s * 0.245, -0.392, 1.28, 3.959)
        const tail = s < 0 ? -1.553 : 1.25
        desk(tail, 1.913, s < 0 ? 1.468 : 1.083, 0.654)
        seat(tail, 2.491, 1, 0, sky)
        block(tail, 2.188, s < 0 ? 1.504 : 1.099, 1.262)
      }
    }
    // Small console beside the front wall. The centre aisle leads to
    // open floor rather than into the console.
    B.box(3.746, 0.466, -4.529, 1.317, 0.927, 0.674, white)
    B.box(3.746, 0.966, -4.529, 1.537, 0.093, 0.807, top, 203)
    B.box(3.465, 1.222, -4.481, 0.617, 0.348, 0.082, ink)
    B.box(3.465, 1.152, -4.516, 0.067, 0.299, 0.076, ink)
    B.tube(vec(4.113, 1, -4.484), vec(4.181, 1.371, -4.512), 0.011, ink)
    B.ball(4.181, 1.381, -4.512, 0.026, 0.051, 0.03, ink)
    block(3.746, -4.529, 1.538, 0.816)
  }
  const info = {
    build: workshop,
    hint: '按 L 或点屏幕看下一处水岸，按 M 在地图中找到它',
    action: '切换课件',
  }
  Campus.classrooms = {
    北二教学楼: { ...info, key: 'multiDisplay', door: '多 屏 教 室', title: '多屏研讨室' },
    北三教学楼: { ...info, key: 'horseshoe', door: '研 讨 教 室', title: '围合研讨室' },
  }
})()
