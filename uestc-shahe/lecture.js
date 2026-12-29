/* 沙河主楼早期大教室的参观示意。校史记载有 90 座、斜坡地面和活动玻璃黑板。
 * 坡度、桌椅、黑板滑轨及板书内容是按游戏视野设计的。 */
;(() => {
  const { PI, vec, clamp } = Campus
  const wood = 0x98613b,
    oak = 0x805235,
    edge = 0x593926,
    brass = 0xba975a,
    iron = 0x414a44
  const center = -0.68
  function chalk(ctx, index) {
    const deep = ctx.createLinearGradient(0, 0, 864, 500)
    deep.addColorStop(0, '#274840')
    deep.addColorStop(0.42, '#1c3935')
    deep.addColorStop(0.77, '#24443e')
    deep.addColorStop(1, '#2d4a43')
    ctx.fillStyle = deep
    ctx.fillRect(0, 0, 1152, 540)
    const pale = '#f9f1d2',
      yellow = '#ffe192',
      blue = '#8fdddc'
    const path = (line, c, w = 5) => {
      ctx.strokeStyle = c
      ctx.lineWidth = w
      ctx.beginPath()
      for (const [j, [x, y]] of line.entries()) j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
      ctx.stroke()
    }
    const text = (s, x, y, size, c = pale) => {
      ctx.font = '600 ' + size + 'px KaiTi,"STKaiti",serif'
      ctx.fillStyle = c
      ctx.fillText(s, x, y)
    }
    ctx.strokeStyle = '#644632'
    ctx.lineWidth = 33
    ctx.strokeRect(0, 0, 1152, 540)
    ctx.lineWidth = 3
    ctx.strokeStyle = '#daa968'
    ctx.strokeRect(12, 12, 1128, 516)
    ctx.lineCap = 'round'
    for (let j = 0; j < 19; j++) {
      const x = 59 + 57 * j
      path(
        [
          [x, 149],
          [x, 414],
        ],
        '#d3fbed1a',
        2,
      )
    }
    for (let j = -3; j <= 3; j++)
      path(
        [
          [59, 281 + j * 42],
          [1085, 281 + j * 42],
        ],
        '#d3fbed1a',
        2,
      )
    path(
      [
        [51, 281],
        [1098, 281],
        [1082, 272],
      ],
      '#fffbd699',
      3,
    )
    path(
      [
        [59, 415],
        [59, 142],
        [48, 159],
      ],
      '#fffbd699',
      3,
    )
    text(['一　低频信号', '二　载波', '三　调幅波'][index], 61, 102, 63, yellow)
    text(['m = sin Ωt', 'c = sin ωt', 's = ( 1 + μm ) c'][index], 662, 98, 52)
    const curve = (fn, col, weight) => {
      const line = []
      for (let i = 0; i <= 1024; i++) {
        const t = (i * PI) / 256
        line.push([i + 59, 281 - fn(t)])
      }
      path(line, col, weight)
    }
    if (index === 2) {
      for (const d of [-1, 1]) curve((t) => d * (78 + 42 * Math.sin(t)), blue, 4)
    }
    curve(
      (t) =>
        index === 0
          ? 103 * Math.sin(t)
          : index === 1
            ? 96 * Math.sin(9 * t)
            : (78 + 42 * Math.sin(t)) * Math.sin(9 * t),
      index === 0 ? blue : pale,
      5,
    )
    text(
      ['信号周期　T = 2π / Ω', '载波频率　f = ω / 2π', '包络随信号起伏　0 < μ < 1'][index],
      60,
      488,
      47,
    )
    for (const x of [29, 1123])
      path(
        [
          [x, 220],
          [x, 322],
        ],
        '#c8c4a1',
        9,
      )
  }
  // Each plate has its own track and a third of one texture. Retarget from the
  // current position on a second press, including mid-slide, without a jump.
  function boards(H, B, panel) {
    const surface = H.screen
    surface.width = 1152
    surface.height = 1620
    const ctx = surface.getContext('2d')
    const pitch = 3.49
    const plates = [0, 1, 2].map((i) => {
      ctx.save()
      ctx.translate(0, 540 * i)
      chalk(ctx, i)
      ctx.restore()
      const face = panel(center, 1.92, -5.567 - i * 0.063, 3.452, 1.652, 0)
      const uv = face.geometry.getAttribute('uv')
      for (let n = 0; n < uv.count; n++) uv.setY(n, (uv.getY(n) + 2 - i) / 3)
      return face
    })
    H.texture.needsUpdate = true
    const start = [],
      end = []
    let begin = 0
    H.lessonView = {
      moving: false,
      swap(page, immediate) {
        begin = performance.now()
        plates.forEach((p, i) => {
          start[i] = p.position.x
          end[i] = center + (((i - page + 4) % 3) - 1) * pitch
          if (immediate) p.position.x = end[i]
        })
        this.moving = !immediate
      },
      update(lights) {
        plates[0].material.color.setScalar(lights ? 1 : 0.6)
        if (!this.moving) return
        const k = clamp((performance.now() - begin) / 680, 0, 1)
        const ease = k * k * (3 - 2 * k)
        plates.forEach((p, i) => {
          p.position.x = start[i] + (end[i] - start[i]) * ease
        })
        this.moving = k < 1
      },
    }
    H.focus = vec(center, 1.92, -5.6)
    B.box(center, 1.91, -5.827, 10.693, 2.003, 0.112, edge, 203)
    for (const y of [1.022, 2.825]) {
      B.box(center, y, -5.628, 10.639, 0.107, 0.376, wood, 203)
      B.box(center, y + 0.009, -5.426, 10.553, 0.021, 0.026, brass)
    }
    for (const side of [-1, 1]) {
      B.box(center + side * 5.306, 1.92, -5.64, 0.097, 1.909, 0.322, oak, 203)
      for (let j = 0; j < 3; j++) {
        B.box(
          center + side * (2 + j * 0.24),
          1.119,
          -5.44,
          0.148,
          0.031,
          0.048,
          j ? 0xf4ecd9 : 0xfad78b,
        )
      }
    }
    B.box(center, 3.28, -5.818, 3.32, 0.556, 0.083, oak, 203)
    B.sign('无 线 电 技 术', center, 3.295, -5.758, 2.77, 0.373, 0, '#f7dfad')
  }

  function lecture(H, B, F, panel) {
    boards(H, B, panel)
    // Globe lamps, varnished lower wall, coat rails and a small lecturer's stand.
    for (const x of [-4.296, center, 2.946])
      for (const z of [-3.28, 0.15, 3.682]) {
        if (z < 0 && x === center) continue
        B.col(x, z, 3.743, 3.821, 0.122, iron)
        B.col(x, z, 3.345, 3.753, 0.018, iron)
        B.col(x, z, 3.297, 3.39, 0.079, brass, 0, 12, 0.05)
        B.ball(x, 3.134, z, 0.191, 0.199, 0.191, 0xfce9c0, 214, 13, 9)
      }
    for (let i = 0; i < 23; i++) {
      const z = -5.56 + i * 0.518
      B.box(5.165, 0.88, z, 0.081, 1.755, 0.513, i % 2 ? oak : wood, 203)
    }
    B.box(5.103, 1.768, 0.26, 0.118, 0.074, 12.09, edge, 203)
    B.box(5.113, 2.606, 0.178, 0.184, 0.245, 5.102, wood, 203)
    for (let i = -3; i <= 3; i++) B.col(4.996, 0.178 + i * 0.723, 2.54, 2.674, 0.054, brass)
    const x = -4.512,
      z = -4.203
    B.box(x, 0.576, z, 1.886, 1.051, 0.82, wood, 203)
    B.box(x, 1.128, z, 2.039, 0.102, 0.986, oak, 203)
    B.box(x, 0.096, z, 2.009, 0.158, 0.932, edge, 203)
    B.box(x, 0.632, z + 0.41, 1.583, 0.643, 0.043, oak, 203)
    B.sign('成 都 电 讯 工 程 学 院', x, 0.632, z + 0.439, 1.39, 0.197, 0, '#f1d69f')
    F.rect(x, z, 2.04, 0.992, 'building')
    H.deskShade(x, z, 2, 1)
    B.tube(vec(x - 0.442, 1.18, z - 0.123), vec(x - 0.368, 1.521, z - 0.25), 0.014, iron)
    B.ball(x - 0.368, 1.529, z - 0.25, 0.059, 0.074, 0.051, edge)
    for (let j = 0; j < 3; j++)
      B.box(x + 0.48, 1.203 + j * 0.056, z, 0.407, 0.056, 0.281, [edge, 0x657568, 0xa88c58][j])
    // Rows rise smoothly from the front. Four shallow access steps join the
    // back edge to the level corridor, with the camera following both ways.
    const start = -2.53,
      back = 4.912,
      height = 0.632,
      step = 0.336
    const slope = (z) => 0.013 + height * clamp((z - start) / (back - start), 0, 1)
    const top = slope(back)
    const strip = (l, r, lift, c, id) => {
      B.quad(
        [l, slope(start) + lift, start],
        [l, top + lift, back],
        [r, top + lift, back],
        [r, slope(start) + lift, start],
        c,
        id,
      )
    }
    strip(-6.607, 5.211, 0, 0xd1be9d, 202)
    for (const x of [-5.84, -0.932, 0.59, 4.62]) strip(x, x + 0.036, 0.004, 0x765940, 203)
    B.box(center, 0.009, start, 11.803, 0.016, 0.064, oak)
    for (let n = 0; n < 4; n++) {
      const h = top * (1 - n * 0.25),
        at = back + n * step
      B.box(center, h / 2, at + step * 0.5, 11.799, h, step, 0xba9a76, 203)
      B.box(center, h + 0.006, at + step - 0.04, 11.799, 0.011, 0.061, 0xebd197)
    }
    H.rise = (x, z) =>
      x <= 5.216 && z >= start
        ? Math.min(slope(z), top * clamp((back + 4.5 * step - z) / (4 * step), 0, 1))
        : 0
    for (let j = 0; j < 6; j++) {
      const row = start + 0.633 + j * 1.196
      for (const [a, length, n] of [
        [-5.754, 4.752, 8],
        [0.693, 3.816, 7],
      ]) {
        const xx = a + length * 0.5,
          y = slope(row),
          rear = row + 0.27,
          sy = slope(rear)
        B.box(xx, y + 0.746, row - 0.286, length, 0.067, 0.497, wood, 203)
        B.box(xx, y + 0.634, row - 0.499, length, 0.267, 0.043, oak, 203)
        B.box(xx, y + 0.547, row - 0.239, length, 0.042, 0.413, oak, 203)
        B.box(xx, sy + 0.432, rear, length - 0.048, 0.065, 0.333, wood, 203)
        for (const lift of [0.662, 0.805])
          B.box(xx, sy + lift, rear + 0.196, length, 0.126, 0.059, wood, 203)
        for (let i = 0; i <= n; i++) {
          const u = a + 0.06 + ((length - 0.12) * i) / n
          if (i % 2 === 0 || i === n) {
            B.box(u, y + 0.302, row - 0.335, 0.057, 0.752, 0.092, iron)
            B.box(u, sy + 0.397, rear + 0.161, 0.044, 0.904, 0.065, iron)
            B.box(u, y + 0.116, row, 0.059, 0.08, 0.802, iron)
          }
          if (i === n) continue
          const seat = a + (length * (i + 0.5)) / n
          H.seats.push([seat, rear, 0, sy])
          if ((j * 3 + i) % 7 === 0) {
            B.box(seat, y + 0.788, row - 0.31, 0.287, 0.023, 0.218, 0x34464a)
            B.box(seat, y + 0.801, row - 0.31, 0.241, 0.013, 0.197, 0xe2d5b4)
          }
        }
        F.rect(xx, row, length, 1.076, 'building')
        H.deskShade(xx, row, length, 1, 0.31)
      }
    }
  }
  Campus.classrooms = {
    沙河主楼: {
      key: 'shaheLecture',
      door: '老 教 室',
      title: '90 座老教室',
      action: '滑动黑板',
      pendants: true,
      hint: '前方是早期坡地教室，E 入座，点黑板或按 L 滑动板书',
      build: lecture,
    },
  }
})()
