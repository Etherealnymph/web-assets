/* Campus maps in the teaching corridors and the science exhibitions in Yuquan.
 * A shared texture atlas is built only on entering an eligible teaching hall.
 * The paper drawings are original illustrations, not reproductions of displays.
 */
;(() => {
  const { T, PI, TAU, canvas } = Campus
  const colors = ['#20655d', '#385e7a', '#945a36', '#833f47']
  const trails = {
    z: [0, 5, 35, 8],
    s: [24, 21, 12, 5],
    p: [24, 4, 34, 11],
    y: [31, 4, 6, 22],
  }
  const features = [
    [
      '机械原理',
      '外啮合齿轮',
      '转动主动轮',
      '左轮有 24 齿，右轮有 16 齿。转过相同的齿数，小轮的转角更大，转向相反。',
    ],
    [
      '工程制图',
      '从图纸读尺寸',
      '移动孔心',
      '尺寸线的箭头指向两个孔的中心线。拖动右孔，观察孔距与轮廓长度怎样一起变化。',
    ],
    [
      '金属工艺',
      '板材折弯',
      '折弯角度',
      '直板被夹紧，一端绕圆角弯起。图中标的是从平直位置弯过的角度，已忽略厚度变化和回弹。',
    ],
    [
      '机械设计',
      '曲柄滑块',
      '转动曲柄',
      '曲柄上的销轴做圆周运动，连杆把运动传给滑块。滑块沿导轨往返，一圈中有两次换向。',
    ],
    [
      '精密测量',
      '游标读数',
      '滑动游标',
      '下方游标的十格正好对齐主尺的九格。先读游标零线左侧的整数刻度，再看哪条游标线与主尺对齐。',
    ],
    [
      '传动系统',
      '带轮传动',
      '转动小带轮',
      '开口传动的两只带轮同向转动。假设皮带不打滑，带速一致，半径较大的带轮转速较慢。',
    ],
    [
      '流体动力',
      '管道截面',
      '调节出口直径',
      '稳态下，不可压缩流体通过这段管道的体积流量不变。圆管的出口越窄，平均流速越大。',
    ],
    [
      '智能制造',
      '平面机械臂',
      '摆动第一个关节',
      '转动底座，第二个关节也随之移动。末端的位置由两段臂长和两个关节角共同决定。',
    ],
    [
      '模拟电路',
      '电容充电',
      '选择时间常数',
      '电阻与电容串联，输入从 0 跳到 1 V。经过一个时间常数，电容电压达到终值的约 63%。把时间常数调大，曲线上升会慢一些。',
    ],
    [
      '信号采样',
      '采样与混叠',
      '改变输入频率',
      '每秒采样 8000 次，圆点是采样值。输入超过 4 kHz 时，一条更低频的波也能经过所有采样点，这就是混叠。',
    ],
    [
      '数字电路',
      '量化台阶',
      '调整量化位数',
      '把 0 到 1 V 均分成若干区间，每个区间用中心电压表示。每多一位，区间数翻倍。观察台阶与原波形的距离。',
    ],
    [
      '无线通信',
      '调幅信号',
      '改变调制度',
      '用低频信号改变载波的振幅。红线是包络，蓝线是调幅波。调制度到 100% 时，包络最低点刚好落在零线上。',
    ],
  ]
  const ink = '#173f43',
    accent = '#b3482b',
    pale = '#e3e9da',
    cream = '#fff8e4',
    ochre = '#e2ae53'
  function type(c, s, x, y, h, color = ink, align = 'left', max = 785) {
    c.font = '600 ' + h + 'px "Microsoft YaHei",system-ui,sans-serif'
    c.textAlign = align
    c.fillStyle = color
    c.fillText(s, x, y, max)
  }
  // All diagrams share an 800 by 404 drawing space. The same function draws
  // the thumbnail and a high-resolution, adjustable view with a live reading.
  function diagram(c, i, p) {
    c.save()
    c.fillStyle = '#f4f0df'
    c.fillRect(0, 0, 800, 404)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    function path(vertices, w = 4, color = ink, fill) {
      c.beginPath()
      for (const v of vertices) c.lineTo(...v)
      if (fill) {
        c.closePath()
        c.fillStyle = fill
        c.fill()
      }
      c.strokeStyle = color
      c.lineWidth = w
      c.stroke()
    }
    const line = (a, b, x, y, w = 4, color = ink) =>
      path(
        [
          [a, b],
          [x, y],
        ],
        w,
        color,
      )
    const disk = (x, y, r, col, edge = ink, w = 4) => {
      c.beginPath()
      c.arc(x, y, r, 0, TAU)
      c.fillStyle = col
      c.fill()
      c.strokeStyle = edge
      c.lineWidth = w
      c.stroke()
    }
    const label = (s, x, y, h = 24, col = ink) => type(c, s, x, y, h, col, 'center')
    const arrow = (x, y, z, t, col = accent) => {
      const a = Math.atan2(t - y, z - x)
      line(x, y, z, t, 5, col)
      for (let f of [-0.59, 0.59])
        line(z, t, z - 17 * Math.cos(a + f), t - 17 * Math.sin(a + f), 5, col)
    }
    const rotate = (x, y, t, fn) => {
      c.save()
      c.translate(x, y)
      c.rotate(t)
      fn()
      c.restore()
    }
    const phi = p * TAU,
      deg = Math.round(360 * p)
    for (let x = 0; x < 800; x += 32) line(x, 0, x, 404, 1, '#e1e2d2')
    for (let y = 0; y < 404; y += 32) line(0, y, 800, y, 1, '#e1e2d2')
    let read = ''
    if (i >= 8) {
      // Four interactive signal sketches. Time is in milliseconds, frequency
      // in kHz. The sampled and aliased curves share the same phase at t=0.
      const X = (t) => 66 + t * 694,
        Y = (v) => 205 - v * 127
      const curve = (fn, color = ink, w = 4, n = 560) => {
        path(
          Array.from({ length: n + 1 }, (_, j) => [X(j / n), Y(fn(j / n))]),
          w,
          color,
        )
      }
      const axis = (x, y) => {
        line(66, 47, 66, 338, 3)
        line(66, 205, 761, 205, 2)
        label(x, 699, 381, 23)
        label(y, 40, 51, 20)
      }
      if (i === 8) {
        const tau = 0.2 + p * 2.3,
          y = (t) => 1 - Math.exp(-t / tau)
        const yv = (v) => 318 - 245 * v
        axis('5 ms', '1 V')
        line(66, 318, 761, 318, 2)
        line(66, 73, 761, 73, 3, '#97a199')
        const x = X(tau / 5),
          h = yv(y(tau))
        path(
          [
            [66, h],
            [x, h],
            [x, 318],
          ],
          3,
          accent,
        )
        path(
          Array.from({ length: 241 }, (_, j) => [X(j / 240), yv(y(j / 48))]),
          5,
        )
        disk(x, h, 7, ochre)
        label('0.632 V', x + 59, h + 32, 23, accent)
        label('τ', x, 351, 27, accent)
        read = 'τ = ' + tau.toFixed(2) + ' ms　5 ms 时 ' + y(5).toFixed(3) + ' V'
      } else if (i === 9) {
        axis('2 ms', 'V')
        const f = 0.5 + 7 * p,
          alias = Math.min(f, 8 - f)
        curve((t) => 0.91 * Math.cos(TAU * 2 * t * f), ink, 4)
        if (f > 4) curve((t) => 0.91 * Math.cos(TAU * 2 * t * alias), accent, 4)
        for (let j = 0; j <= 16; j++) {
          const x = X(j / 16),
            h = Y(0.91 * Math.cos((TAU * f * j) / 8))
          line(x, 205, x, h, 2, '#9b825f')
          disk(x, h, 6, ochre, ink, 2)
        }
        label('采样率 8 kHz', 397, 45, 25)
        read =
          '输入 ' +
          f.toFixed(2) +
          ' kHz　' +
          (f > 4
            ? '混叠为 ' + alias.toFixed(2) + ' kHz'
            : f === 4
              ? '临界频率'
              : '低于采样率的一半')
      } else if (i === 10) {
        const bits = 1 + Math.round(p * 7),
          count = 2 ** bits,
          signal = (t) => 0.495 + 0.478 * Math.sin(TAU * 1.5 * t - 0.55)
        axis('时间', '1 V')
        line(66, 332, 760, 332, 2)
        curve((t) => 2 * signal(t) - 1, '#58908b', 5)
        const points = []
        let last = null
        for (let j = 0; j <= 1600; j++) {
          const y = Y(((Math.floor(signal(j / 1600) * count) + 0.5) * 2) / count - 1)
          if (last !== null && y !== last) points.push([X(j / 1600), last])
          points.push([X(j / 1600), y])
          last = y
        }
        path(points, 3, accent)
        read = bits + ' 位　' + count + ' 级　步长 ' + (1000 / count).toFixed(2) + ' mV'
      } else {
        axis('时间', 'V')
        const env = (t) => (1 + p * Math.cos(2 * TAU * t)) * 0.5
        curve((t) => env(t) * Math.sin(TAU * 31 * t), '#265c86', 3, 920)
        curve((t) => env(t), accent, 4)
        curve((t) => -env(t), accent, 4)
        read = '调制度 ' + Math.round(p * 100) + '%　最低包络 ' + ((1 - p) * 0.5).toFixed(3) + ' V'
      }
    } else if (i === 0) {
      const wheel = (x, r, n, t, col) => {
        rotate(x, 193, t, () => {
          const pts = []
          for (let k = 0; k < n; k++)
            for (let [offset, d] of [
              [-0.5, -10],
              [-0.33, -10],
              [-0.17, 9],
              [0.17, 9],
              [0.33, -10],
            ]) {
              const a = ((k + offset) * TAU) / n
              pts.push([(r + d) * Math.cos(a), (r + d) * Math.sin(a)])
            }
          path(pts, 4, ink, col)
          disk(0, 0, r - 25, cream)
          for (let j = 0; j < 6; j++) {
            const a = (TAU * j) / 6
            line(0, 0, Math.cos(a) * (r - 25), Math.sin(a) * (r - 25), 15, col)
          }
          disk(0, 0, 17, ink)
          disk(r - 24, 0, 9, accent, cream, 3)
        })
      }
      wheel(288, 138, 24, phi, '#6aa39a')
      wheel(518, 92, 16, -1.5 * phi + PI / 16, ochre)
      label('24 齿', 288, 385)
      label('16 齿', 518, 385)
      read = '左轮 ' + deg + '°　右轮 ' + Math.round(540 * p) + '°'
    } else if (i === 1) {
      const x = 415 + 216 * p
      c.beginPath()
      c.arc(171, 194, 83, PI / 2, PI * 1.5)
      c.arc(x, 194, 83, -PI / 2, PI / 2)
      c.closePath()
      c.fillStyle = '#bad3c6'
      c.fill()
      c.strokeStyle = ink
      c.lineWidth = 5
      c.stroke()
      c.setLineDash([26, 7, 5, 7])
      line(48, 194, x + 123, 194, 2, ink)
      c.setLineDash([])
      for (const h of [171, x]) {
        disk(h, 194, 38, cream)
        c.setLineDash([27, 7, 4, 7])
        line(h, 54, h, 279, 2, ink)
        line(h - 51, 194, h + 51, 194, 2, ink)
        c.setLineDash([])
        line(h, 285, h, 362, 2, ink)
      }
      arrow(171, 338, x, 338)
      arrow(x, 338, 171, 338)
      const v = ((x - 171) / 4).toFixed(1)
      label(v + ' mm', (x + 171) / 2, 322, 26, accent)
      path(
        [
          [x + 27, 169],
          [x + 92, 83],
          [x + 132, 83],
        ],
        3,
      )
      label('⌀19', x + 103, 65)
      read = '孔心距 ' + v + ' mm'
    } else if (i === 2) {
      const angle = PI * 0.5 * p
      for (let side of [-1, 1]) {
        const y = 258 + side * 39
        path(
          [
            [104, y - 23],
            [353, y - 23],
            [353, y + 23],
            [104, y + 23],
          ],
          3,
          ink,
          '#8daaa0',
        )
        for (let j = 0; j < 9; j++) line(110 + 28 * j, y + 17, 132 + 28 * j, y - 17, 2, ink)
      }
      const strip = [[82, 258]]
      for (let j = 0; j <= 24; j++)
        strip.push([379 + 52 * Math.sin((j * angle) / 24), 206 + 52 * Math.cos((j * angle) / 24)])
      strip.push([
        379 + 52 * Math.sin(angle) + (254 - angle * 52) * Math.cos(angle),
        206 + 52 * Math.cos(angle) - (254 - angle * 52) * Math.sin(angle),
      ])
      path(strip, 25, ink)
      path(strip, 17, ochre)
      disk(379, 206, 33, '#bdcabe')
      c.setLineDash([8, 9])
      line(444, 258, 710, 258, 3, ink)
      c.setLineDash([])
      arrow(378, 78, 378, 156)
      read = '折弯 ' + Math.round(p * 90) + '°'
    } else if (i === 3) {
      const x = 206 + 108 * Math.cos(phi),
        y = 202 + 108 * Math.sin(phi)
      const end = x + Math.sqrt(324 ** 2 - (y - 202) ** 2)
      for (const h of [139, 265]) line(349, h, 723, h, 15, '#537979')
      disk(206, 202, 114, pale)
      line(206, 202, x, y, 27, ink)
      line(206, 202, x, y, 17, ochre)
      path(
        [
          [end - 59, 150],
          [end + 59, 150],
          [end + 59, 254],
          [end - 59, 254],
        ],
        5,
        ink,
        '#89ada5',
      )
      line(x, y, end, 202, 24, ink)
      line(x, y, end, 202, 13, cream)
      for (const v of [
        [x, y],
        [end, 202],
        [206, 202],
      ])
        disk(...v, 15, accent)
      arrow(422, 331, 638, 331)
      arrow(638, 331, 422, 331)
      read = '曲柄 ' + deg + '°　行程位置 ' + Math.round((100 * (end - 422)) / 216) + '%'
    } else if (i === 4) {
      const n = Math.round(p * 40) + 10,
        v = n % 10,
        u = 89 + n * 4.2
      path(
        [
          [44, 75],
          [759, 75],
          [759, 194],
          [44, 194],
        ],
        4,
        ink,
        '#c2dacd',
      )
      path(
        [
          [u - 29, 200],
          [u + 407, 200],
          [u + 407, 321],
          [u - 29, 321],
        ],
        4,
        ink,
        '#eac994',
      )
      for (let j = 0; j < 16; j++) {
        const col = j === Math.floor(n / 10) + v ? accent : ink
        line(89 + j * 42, 151, 89 + j * 42, 193, 4, col)
        label(String(j), 89 + j * 42, 130, 22, col)
      }
      for (let j = 0; j <= 10; j++) {
        const col = j === v ? accent : ink
        line(u + j * 37.8, 201, u + j * 37.8, 248, 4, col)
        label(String(j), u + j * 37.8, 283, 22, col)
      }
      arrow(u, 376, u, 336)
      read = '主尺 ' + Math.floor(n / 10) + ' mm　合计 ' + (n / 10).toFixed(1) + ' mm'
    } else if (i === 5) {
      const a = Math.asin(45 / 360),
        t = -PI / 2 - a
      for (const s of [-1, 1])
        line(
          219 + Math.cos(t) * 90,
          202 + s * Math.sin(t) * 90,
          579 + Math.cos(t) * 135,
          202 + s * Math.sin(t) * 135,
          10,
          ink,
        )
      for (const [x, r] of [
        [219, 90],
        [579, 135],
      ]) {
        disk(x, 202, r, pale, ink, 11)
        rotate(x, 202, (phi * 90) / r, () => {
          for (let j = 0; j < 6; j++) {
            const b = (j * PI) / 3
            line(0, 0, Math.cos(b) * (r - 14), Math.sin(b) * (r - 14), 17, '#85a8a1')
          }
          disk(r - 24, 0, 10, accent)
          disk(0, 0, 21, ochre)
        })
      }
      read = '小轮 ' + deg + '°　大轮 ' + Math.round(240 * p) + '°'
    } else if (i === 6) {
      const r = 57 + 57 * p
      path(
        [
          [53, 88],
          [270, 88],
          [500, 202 - r],
          [746, 202 - r],
          [746, 202 + r],
          [500, 202 + r],
          [270, 316],
          [53, 316],
        ],
        4,
        ink,
        '#c6e1df',
      )
      for (let j = -2; j <= 2; j++)
        path(
          [
            [60, 202 + 43 * j],
            [267, 202 + 43 * j],
            [501, 202 + r * j * 0.375],
            [740, 202 + r * j * 0.375],
          ],
          2,
          '#58908a',
        )
      arrow(109, 202, 151, 202)
      arrow(526, 202, 526 + 42 * (114 / r) ** 2, 202)
      label('入口', 147, 56)
      label('出口', 614, 56)
      read = '出口平均流速为入口的 ' + ((114 / r) ** 2).toFixed(2) + ' 倍'
    } else {
      const a = -2.76 + 1.61 * p,
        b = a + 1.32
      const x = 413 + 173 * Math.cos(a),
        y = 326 + 173 * Math.sin(a)
      const u = x + 147 * Math.cos(b),
        v = y + 147 * Math.sin(b)
      path(
        [
          [316, 372],
          [341, 329],
          [485, 329],
          [516, 372],
        ],
        4,
        ink,
        '#739c99',
      )
      for (let [i, j, k, l] of [
        [413, 326, x, y],
        [x, y, u, v],
      ]) {
        line(i, j, k, l, 50, ink)
        line(i, j, k, l, 40, ochre)
      }
      rotate(u, v, b, () => {
        line(0, 0, 36, 0, 19, ink)
        for (let q of [-1, 1])
          path(
            [
              [27, 0],
              [37, q * 29],
              [64, q * 29],
              [73, q * 16],
            ],
            9,
            ink,
          )
      })
      for (const joint of [
        [413, 326],
        [x, y],
        [u, v],
      ]) {
        disk(...joint, 25, cream)
        disk(...joint, 10, ink)
      }
      read = '基座转角 ' + Math.round((p * 1.61 * 180) / PI) + '°'
    }
    c.restore()
    return read
  }
  // A crop of the current model rather than a stock campus map. The same
  // destination ID is passed to the full walk/drone map when the poster is hit.
  function neighborhood(c, dest) {
    const [, , a, b] = dest,
      map = window.CampusPlan
    c.save()
    c.beginPath()
    c.rect(0, 0, 800, 404)
    c.clip()
    c.fillStyle = '#c1d3b7'
    c.fillRect(0, 0, 800, 404)
    c.translate(400, 202)
    c.scale(1.95, 1.95)
    c.translate(-a, -b)
    function nearby(r) {
      for (let i = 0; i < r.length; i += 2)
        if (Math.abs(r[i] - a) < 310 && Math.abs(r[i + 1] - b) < 210) return true
      return false
    }
    function shape(rings, col, w = 0) {
      if (!nearby(rings[0])) return
      c.beginPath()
      for (const r of rings) {
        c.moveTo(r[0], r[1])
        for (let k = 2; k < r.length; k += 2) c.lineTo(r[k], r[k + 1])
      }
      if (w) {
        c.lineWidth = w
        c.strokeStyle = col
        c.stroke()
      } else {
        c.fillStyle = col
        c.fill('evenodd')
      }
    }
    for (const [, kind, r] of map.grounds) if (kind === 'water') shape(r, '#80bfc8')
    for (const [, , w, , r] of map.roads) shape([r], cream, w)
    for (const [, , , , , r] of map.blocks) shape(r, '#ae8265')
    c.restore()
    c.beginPath()
    c.arc(400, 202, 19, 0, TAU)
    c.fillStyle = accent
    c.fill()
    c.strokeStyle = cream
    c.lineWidth = 7
    c.stroke()
    c.fillStyle = ink
    c.fillRect(701, 21, 65, 65)
    type(c, '北', 734, 69, 37, cream, 'center')
  }
  function printPoster(c, i, place, school) {
    const lesson = !place,
      tone = colors[i % 4]
    const [category, title] = lesson ? features[i] : [school, place[0]]
    c.fillStyle = '#f7f1dc'
    c.fillRect(0, 0, 400, 608)
    c.fillStyle = tone
    c.fillRect(0, 0, 400, 98)
    type(c, category, 24, 65, 39, cream, 'left', 270)
    type(c, String(i + 1).padStart(2, '0'), 372, 65, 33, '#ecdeb3', 'right')
    type(c, title, 26, 185, 48, ink, 'left', 355)
    c.save()
    c.translate(18, 229)
    c.scale(0.455, 0.455)
    if (lesson) diagram(c, i, 0.35)
    else neighborhood(c, place)
    c.restore()
    c.strokeStyle = tone
    c.lineWidth = 2
    c.strokeRect(18, 229, 364, 184)
    type(c, lesson ? features[i][2] : '从这里认识校园', 25, 483, 31, tone)
    c.fillStyle = tone
    c.fillRect(0, 525, 400, 83)
    type(
      c,
      lesson ? '点开展板  ·  动手试试' : '点开展板  ·  地图定位',
      200,
      578,
      29,
      cream,
      'center',
    )
  }
  function mountPosters(H, B) {
    const special = H.layout === 'yqGallery'
    const names = H.site.chapters.concat(H.site.places)
    const paper = canvas(400 * 4, 608 * (special ? 2 : 1)),
      ctx = paper.getContext('2d')
    const map = new T.CanvasTexture(paper)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const material = new T.MeshBasicMaterial({ map })
    const stops = trails[H.site.key]
    for (let i = 0; i < (special ? 8 : 4); i++) {
      // The signal panels reflect the 2025 use of the building. The right
      // wall recalls its earlier mechanical engineering exhibits.
      const col = i % 4,
        row = Math.floor(i / 4),
        page = special ? [8, 9, 10, 11, 0, 3, 4, 7][i] : i
      const center = row ? 4.204 : -3.928,
        width = row ? 6.04 : 5.42
      const x = special ? center + (col - 1.5) * width * 0.231 : -5.73 + i * 1.174,
        y = special ? 1.725 : 1.846,
        z = special ? 6.818 : 6.732
      const w = special ? width * 0.195 : 1.024,
        h = special ? 1.774 : 1.573
      B.box(x, y, z - 0.064, w + 0.115, h + 0.13, 0.108, special ? 0x8a4938 : 0x665046, 203)
      ctx.save()
      ctx.translate(col * 400, row * 608)
      printPoster(ctx, page, special ? null : names[stops[i]], H.site.area)
      ctx.restore()
      const geo = new T.PlaneGeometry(w, h)
      const uv = geo.getAttribute('uv')
      for (let v = 0; v < uv.count; v++) {
        // One-pixel gutters prevent an adjacent colour bleeding into the title.
        uv.setXY(
          v,
          (col + 0.0025 + uv.getX(v) * 0.995) / 4,
          (uv.getY(v) * 0.996 + 0.002 + (special ? 1 - row : 0)) / (special ? 2 : 1),
        )
      }
      const pane = new T.Mesh(geo, material)
      pane.userData.kind = 'exhibit'
      pane.userData.exhibit = special ? { panel: page } : { stop: stops[i] }
      pane.position.set(x, y, z)
      H.scene.add(pane)
    }
  }
  // A native modal holds focus. Opening it does not move the walk camera.
  class Cabinet {
    constructor(ui) {
      const dlg = (this.box = document.createElement('dialog'))
      dlg.id = 'cabinet'
      dlg.setAttribute('aria-labelledby', 'cabinet-title')
      dlg.innerHTML = `
        <div class="cap">
          <h2 id="cabinet-title">一教展廊</h2>
          <small id="cabinet-index"></small>
          ${ui.closeButton}
        </div>
        <div class="cabinet-body">
          <div class="drawing"><canvas width="1200" height="606" role="img"></canvas></div>
          <div class="argument">
            <h3 aria-live="polite"></h3>
            <p id="cabinet-copy"></p>
            <label for="cabinet-control"></label>
            <input type="range" id="cabinet-control" aria-describedby="cabinet-copy" min="0" max="100" step="1" value="35">
            <output for="cabinet-control"></output>
          </div>
        </div>
        <nav aria-label="浏览一教展板">
          <button id="prev-panel" title="上一张（←）">上一张</button>
          <button id="change-wing">机械展</button>
          <button id="next-panel" title="下一张（→）">下一张</button>
        </nav>`
      ui.main.append(dlg)
      const pick = (s) => dlg.querySelector(s)
      this.screen = pick('canvas')
      this.slider = pick('input')
      this.output = pick('output')
      this.name = pick('h3')
      this.label = pick('label')
      this.count = pick('#cabinet-index')
      this.caption = pick('p')
      this.title = pick('#cabinet-title')
      this.change = pick('#change-wing')
      this.i = 8
      this.change.onclick = () => this.show(this.i < 8 ? 8 : 0)
      this.settings = new Array(features.length).fill(35)
      this.slider.addEventListener('input', () => this.paint())
      pick('[data-close]').onclick = () => dlg.close()
      pick('#prev-panel').onclick = () => this.show(this.i - 1)
      pick('#next-panel').onclick = () => this.show(this.i + 1)
      dlg.addEventListener('click', (e) => {
        if (e.target !== dlg) return
        const r = dlg.getBoundingClientRect()
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          dlg.close()
      })
      dlg.addEventListener('keydown', (e) => {
        e.stopPropagation()
        if (e.target === this.slider && e.key !== 'Escape') return
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          this.show(this.i + (e.key === 'ArrowRight' ? 1 : -1))
        }
        if (e.code === 'KeyV' && !e.repeat) dlg.close()
      })
    }
    paint() {
      const p = Number(this.slider.value)
      this.settings[this.i] = p
      const c = this.screen.getContext('2d')
      c.setTransform(1.5, 0, 0, 1.5, 0, 0)
      const reading = diagram(c, this.i, p / 100)
      this.output.value = reading
      this.slider.setAttribute('aria-valuetext', reading)
    }
    show(i) {
      this.i = (i + features.length) % features.length
      const [theme, title, adjust, copy] = features[this.i]
      const signals = this.i >= 8
      this.title.textContent = signals ? '信电展廊' : '机械回顾展'
      this.change.textContent = signals ? '机械展' : '信电展'
      this.count.textContent = theme + '　' + (this.i + 1) + ' / ' + features.length
      this.name.textContent = title
      this.caption.textContent = copy
      this.label.textContent = adjust
      this.screen.setAttribute('aria-label', title + '示意图')
      this.slider.value = this.settings[this.i]
      this.paint()
      if (!this.box.open) this.box.showModal()
      this.box.querySelector('.cabinet-body').scrollTop = 0
    }
  }
  Object.assign(Campus, { mountPosters, Cabinet })
})()
