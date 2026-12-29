/* 浙江大学 · 沿途可参观的十处教室、讲堂和地学展室。
 * 依据公开场地名称、实景中的墙面、座椅、大屏和照明设计。
 * 讲义、模型和座位排布为本地互动示意，不代表实际教学或陈列。 */
;(() => {
  const { PI, clamp, vec, tint, rng } = Campus
  const steel = 0x48474a,
    charcoal = 0x2d3030,
    trim = 0xb59a69,
    plank = 0x9e653e,
    lightWood = 0xd8b47d,
    beige = 0xeadcc2,
    linen = 0xf2ecdf,
    pearl = 0xf9f6e4
  const sides = [-1, 1]
  const projects = {
    703251437: ['成均苑 · 100 报告厅', 'context', 0x8f4834, 0xb5947f, 0x315567],
    703251461: ['物理学院 · 215 报告厅', 'transit', 0xb77946, 0xe5e2d4, 0x464951],
    703251460: ['地球科学学院 · 院史展厅', 'geology', 0x465047, 0xccbca6, 0x62685d],
    703251458: ['数学科学学院 · 210 报告厅', 'geometry', 0x554d43, 0xd7c3a1, 0x436475],
    703251463: ['心理系 · 537 教室', 'vision', 0x355a52, 0xe3e0d1, 0x607f75],
    703251462: ['理学部 · 201 厅', 'scienceTour', 0x824934, 0xc39872, 0x65788a],
    1122290580: ['之江新材料报告厅 · C100', 'matter', 0xb97640, 0xe6cda1, 0x9e755a],
    255623995: ['智云实验室', 'pixels', 0x343c41, 0xcac7ba, 0xb7803c],
    1410577278: ['高分子楼 · 123 报告厅', 'polymer', 0x55575b, 0xe1d8c9, 0x467578],
    196957747: ['计算机学院 · 502 报告厅', 'pixels', 0x754938, 0xebd4b2, 0x59698c],
  }
  const notes = {
    context: [
      ['一个字', '只看这个字，', '你会怎么读？'],
      ['书还在', '这里说的是书仍在原处。', '“还”是副词，读 hái。'],
      ['来还书', '这里说的是把书归还。', '“还”是动词，读 huán。'],
    ],
    transit: [
      ['凌星之前', '恒星表面亮度设为均匀，', '无遮挡时记为 100%。'],
      ['行星经过', '行星半径是恒星的 1/10，', '完全进入时遮住 1% 的光。'],
      ['半径加倍', '行星半径变成恒星的 1/5，', '遮挡面积就变成原先的 4 倍。'],
    ],
    geology: [
      ['层理', '颗粒沉积成层，', '层面记录沉积的先后。'],
      ['褶皱', '受挤压的岩层', '有时会弯曲成波状。'],
      ['石英', '常见晶形有六方柱，', '晶面在顶端相交。'],
      ...(Campus.earthGallery?.captions || []),
    ],
    geometry: [
      ['一次旋转', '把三角形绕圆心旋转 60°，', '比较两条边。'],
      ['三次旋转', '每次转过相同角度，', '三次恰好是半圈。'],
      ['回到起点', '旋转六次，', '图形与原来的位置重合。'],
    ],
    vision: [
      ['哪条更长', '先看两组箭头，', '比较蓝色线段的长度。'],
      ['固定端点', '对齐虚线', '穿过两条线段的端点。'],
      ['去掉箭头', '两条线等长。', '周围的形状会影响判断。'],
    ],
    pixels: [
      ['8 × 8', '用 64 个像素', '拼出山峰和湖水。'],
      ['24 × 24', '沿斜坡观察', '阶梯形的轮廓。'],
      ['96 × 96', '同样的画幅，', '采样点变密，轮廓更平滑。'],
    ],
    matter: [
      ['晶格', '规则重复的点阵', '可以描述晶体的周期性。'],
      ['空位', '点阵中有一个位置', '缺少原子。'],
      ['间隙', '额外的原子占据了', '点阵之间的空隙。'],
    ],
    polymer: [
      ['单链', '许多重复单元首尾相连，', '形成长链。'],
      ['支链', '主链上还可以', '连接较短的分支。'],
      ['交联', '不同链之间的连接', '能构成网络。'],
    ],
  }
  const tour = [
    ['海纳苑一幢', '地学展厅', '跟随展台，从层理走到石英晶体。', 109, '#224e4b', '#25354e'],
    ['海纳苑二幢', '数学报告厅', '观察六次旋转怎样拼成一圈。', 110, '#2f365c', '#166368'],
    ['海纳苑三幢', '心理系教室', '改变箭头方向，比较线段的长度。', 111, '#5b3031', '#654225'],
  ]
  const blue = '#1b6685',
    pine = '#1e594f',
    gold = '#d28937',
    ink = '#133646',
    pale = '#cee2dc'
  function draw(c, type, n) {
    const line = (pts, color = ink, lw = 8) => {
      c.beginPath()
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
      c.strokeStyle = color
      c.lineWidth = lw
      c.stroke()
    }
    const disk = (x, y, r, color) => {
      c.fillStyle = color
      c.beginPath()
      c.arc(x, y, r, 0, 2 * PI)
      c.fill()
    }
    const poly = (pts, color) => {
      c.fillStyle = color
      c.beginPath()
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
      c.closePath()
      c.fill()
    }
    c.save()
    c.translate(1079, 354)
    c.lineJoin = 'round'
    c.lineCap = 'round'
    if (type === 'context') {
      // A single character changes sound and meaning with its neighbours.
      // First remove the context, then add the two readings in turn.
      const clause = ['还', '书还在', '来还书'][n]
      for (let j = 0; j < clause.length; j++) {
        const x = (j - (clause.length - 1) / 2) * 165
        const mark = clause[j] === '还'
        c.fillStyle = mark ? pine : pale
        c.fillRect(x - 76, -79, 152, 158)
        c.fillStyle = mark ? '#fff5dd' : ink
        c.textAlign = 'center'
        c.font = 'bold 104px "KaiTi",serif'
        c.fillText(clause[j], x, 36)
      }
      c.font = 'bold 49px "Microsoft YaHei",sans-serif'
      c.fillStyle = pine
      c.fillText(['hái   /   huán', 'hái', 'huán'][n], 0, -130)
      const a = n === 2 ? 0 : -9
      for (let j = 0; j < 3; j++) {
        const x = (n === 2 ? 24 : -27) + j * 5
        c.fillStyle = [pine, '#c88437', '#e3b366'][j]
        c.fillRect(x - 80, 176 - j * 16, 155, 12)
      }
      poly(
        [
          [-86 + a, 124],
          [-15 + a, 131],
          [1 + a, 143],
          [21 + a, 127],
          [91 + a, 122],
          [76 + a, 171],
          [a, 184],
          [-73 + a, 166],
        ],
        '#fbf8e7',
      )
      line(
        [
          [-86 + a, 124],
          [-15 + a, 131],
          [1 + a, 143],
          [21 + a, 127],
          [91 + a, 122],
          [76 + a, 171],
          [a, 184],
          [-73 + a, 166],
          [-86 + a, 124],
        ],
        ink,
        5,
      )
      line(
        [
          [a + 1, 143],
          [a, 181],
        ],
        pine,
        4,
      )
      if (n === 2) {
        line(
          [
            [102, 176],
            [156, 176],
            [156, 91],
            [108, 91],
          ],
          pine,
          7,
        )
        line(
          [
            [128, 76],
            [108, 91],
            [128, 106],
          ],
          pine,
          7,
        )
      } else if (n === 1) {
        disk(132, 144, 47, pine)
        disk(132, 144, 39, '#fbf8e7')
        line(
          [
            [132, 117],
            [132, 144],
            [154, 156],
          ],
          ink,
          6,
        )
      }
    } else if (type === 'transit') {
      // A uniformly bright disc makes the fractional depth (Rp/Rs)^2.
      const radius = n === 2 ? 32 : 16,
        fraction = n === 0 ? 0 : (radius / 160) ** 2
      const center = n === 0 ? -215 : 0
      disk(0, -70, 172, '#fbe3ae')
      disk(0, -70, 160, '#f8b841')
      disk(center, -70, radius, '#153447')
      c.setLineDash([7, 13])
      line(
        [
          [-241, -70],
          [241, -70],
        ],
        ink,
        2,
      )
      c.setLineDash([])
      line(
        [
          [-232, 168],
          [232, 168],
        ],
        pale,
        29,
      )
      line(
        [
          [-232, 168],
          [232 - 464 * fraction, 168],
        ],
        pine,
        29,
      )
      c.fillStyle = ink
      c.textAlign = 'center'
      c.font = 'bold 42px "Microsoft YaHei",sans-serif'
      c.fillText('相对亮度   ' + Math.round(100 * (1 - fraction)) + '%', 0, 245)
    } else if (type === 'vision') {
      for (const s of sides) {
        const y = 105 * s
        line(
          [
            [-224, y],
            [224, y],
          ],
          blue,
          13,
        )
        if (n < 2)
          for (const t of sides) {
            const u = t * (224 + 83 * s)
            line(
              [
                [u, y - 64],
                [224 * t, y],
                [u, y + 64],
              ],
              gold,
              11,
            )
          }
      }
      if (n)
        for (const t of sides) {
          c.setLineDash([12, 14])
          line(
            [
              [224 * t, -211],
              [224 * t, 211],
            ],
            pine,
            6,
          )
          for (const s of sides) disk(224 * t, 105 * s, 11, ink)
        }
    } else if (type === 'pixels') {
      const res = [8, 24, 96][n],
        d = 452 / res
      for (let j = 0; j < res; j++)
        for (let i = 0; i < res; i++) {
          const u = (i + 0.5) / res,
            v = (j + 0.5) / res
          let col = v < 0.614 ? '#bddfe6' : '#5099a6'
          if (Math.hypot(u - 0.719, v - 0.203) < 0.127) col = '#efac42'
          if (v > 0.19 + 0.9 * Math.abs(u - 0.36) && v < 0.625)
            col = v < 0.296 ? '#fff8e3' : '#496e77'
          if (v > 0.33 + Math.abs(u - 0.759) * 0.554 && v < 0.645) col = '#235956'
          if (
            v > 0.659 &&
            Math.abs(u - 0.719) < 0.107 * (1.168 - v) * 2.5 &&
            Math.sin(v * 72 + u * 5) > 0.18
          )
            col = '#e5bf79'
          c.fillStyle = col
          c.fillRect(i * d - 226, j * d - 226, d + 0.56, d + 0.56)
        }
      if (n < 2) {
        c.strokeStyle = 'rgba(30,68,84,.283)'
        c.lineWidth = n ? 1.3 : 2.1
        for (let i = 0; i <= res; i++) {
          const p = i * d - 226
          c.beginPath()
          c.moveTo(p, -226)
          c.lineTo(p, 226)
          c.moveTo(-226, p)
          c.lineTo(226, p)
          c.stroke()
        }
      }
    } else if (type === 'geometry') {
      disk(0, 0, 218, pale)
      disk(0, 0, 212, '#fcfaf3')
      for (let i = 0; i < 6; i++) {
        const t = [
          [0, 0],
          [0, -201],
          [174, -100.5],
          [0, 0],
        ]
        if (i <= [1, 3, 5][n]) {
          poly(t, i % 2 ? blue : gold)
          line(t, '#fcfaf3', 7)
        }
        disk(0, -213, 7, ink)
        c.rotate(PI / 3)
      }
      disk(0, 0, 14, ink)
    } else if (type === 'matter') {
      for (let j = -2; j <= 2; j++)
        for (let i = -3; i <= 3; i++) {
          if (n === 1 && i === 0 && j === 0) {
            disk(0, 0, 27, gold)
            disk(0, 0, 21, '#fcfaf3')
            continue
          }
          disk(i * 84, j * 84, 24, blue)
          disk(i * 84 - 7, j * 84 - 8, 9, '#8ad6dc')
        }
      if (n === 2) disk(42, 42, 21, gold)
    } else if (type === 'polymer') {
      for (let r = 0; r < (n === 2 ? 3 : 1); r++) {
        const pts = Array.from({ length: 15 }, (_, i) => [
          -283 + 40 * i,
          (n === 2 ? r - 1 : 0) * 144 + Math.sin(i * 0.772) * 31,
        ])
        const branch = [pts[6], [-67, -85], [-53, -135], [-12, -162]]
        if (n === 1) {
          line(branch, ink, 9)
          for (const pt of branch) disk(...pt, 17, gold)
        }
        if (n === 2 && r < 2) {
          const [x, y] = pts[r ? 4 : 10]
          line(
            [
              [x, y],
              [x, y + 144],
            ],
            gold,
            13,
          )
        }
        line(pts, ink)
        for (const pt of pts) disk(...pt, 17, blue)
      }
    } else if (type === 'geology' && n >= 3) {
      Campus.earthGallery.diagram(c, n)
    } else if (type === 'geology') {
      if (n < 2) {
        for (let j = 0; j < 6; j++) {
          const row = Array.from({ length: 43 }, (_, i) => [
            -276 + i * 13.2,
            (j - 2.5) * 52 + (n ? Math.cos(i * 0.189) * 57 : 0),
          ])
          line(row, [ink, blue, gold, pine, '#b15a40', '#dda363'][j], 45)
        }
      } else {
        const p = [
          [0, -224],
          [-148, -99],
          [-148, 162],
          [0, 225],
          [148, 162],
          [148, -99],
        ]
        poly(p, blue)
        poly(
          [
            [0, -224],
            [0, -39],
            [148, -99],
          ],
          '#a4d2d4',
        )
        poly(
          [
            [0, -224],
            [0, -39],
            [-148, -99],
          ],
          '#ddeeea',
        )
        poly(
          [
            [0, -39],
            [-148, -99],
            [-148, 162],
            [0, 225],
          ],
          '#61a1a4',
        )
        line([...p, p[0]], pine, 6)
      }
    }
    c.restore()
  }
  function screen(H, mode) {
    if (mode === 'scienceTour') return
    const ctx = H.screen.getContext('2d')
    H.lessonView = {
      pageAt: mode === 'geology' ? Campus.earthGallery.pageAt : null,
      swap(n) {
        const [label, first, second] = notes[mode][n]
        H.slideText = label + '　' + first + second
        const word = (s, x, y, size, col, width = 1324) => {
          ctx.font = 'bold ' + size + 'px "Microsoft YaHei",sans-serif'
          ctx.fillStyle = col
          ctx.fillText(s, x, y, width)
        }
        const gradient = ctx.createLinearGradient(0, 0, 1440, 720)
        gradient.addColorStop(0, '#ecf4ee')
        gradient.addColorStop(1, '#fff8ec')
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, 1536, 720)
        ctx.fillStyle = pine
        ctx.fillRect(0, 0, 23, 720)
        word(H.venue.title, 85, 109, 44, pine, 694)
        word(label, 82, 305, 107, ink, 615)
        ctx.fillStyle = gold
        ctx.fillRect(87, 354, 137, 8)
        word(first, 85, 446, 43, ink, 607)
        word(second, 85, 508, 43, ink, 607)
        draw(ctx, mode, n)
        word('点击大屏或按 L 换页', 85, 659, 35, pine)
        word(
          String(n + 1).padStart(2, '0') +
            '    /    ' +
            String(notes[mode].length).padStart(2, '0'),
          1250,
          656,
          39,
          pine,
        )
        H.texture.needsUpdate = true
      },
    }
  }
  function room(H, B, F) {
    const {
      style: mode,
      colours: [wood, walls, chair],
    } = H.venue
    const geology = mode === 'geology',
      physics = mode === 'transit',
      forum = mode === 'context',
      lab = H.place[6] === 255623995,
      small = lab || mode === 'vision',
      rows = small ? 5 : geology ? 4 : mode === 'scienceTour' ? 8 : 10,
      front = small ? -7.15 : -12.07,
      top = small ? 4.36 : geology ? 6.38 : 7.42,
      w = small ? 6.91 : geology ? 8.76 : 9.686,
      rear = 11.765,
      span = rear - front,
      mid = (rear + front) * 0.5,
      terrace = !small && !geology,
      step = terrace ? 0.139 : 0,
      row = small ? -2.49 : geology ? 2.026 : -6.335,
      spacing = small ? 2.027 : 1.488,
      stage = front + 3.561,
      start = row - 0.54
    const box = (...args) => B.box(...args)
    const rect = (x, z, w, d) => F.rect(x, z, w, d, 'building')
    const height = (z) =>
      terrace
        ? Math.max(
            0.399 * clamp((stage - z + 0.743) / 0.816, 0, 1),
            step * clamp((z - start) / spacing + 0.5, 0, rows),
          )
        : 0
    H.rise = (_, z) => height(z)
    F.rect(0, mid, w * 2, span, 'paved')
    box(
      0,
      -0.151,
      mid,
      w * 2 + 0.3,
      0.302,
      span,
      small ? 0x999b94 : geology ? 0xc7bba8 : 0x8a644a,
      small ? 209 : geology ? 202 : 203,
    )
    box(0, top + 0.078, mid, 2 * w + 0.3, 0.158, span, 0xe6e6dd, 208)
    box(0, top * 0.5, front - 0.06, 2 * w + 0.3, top + 0.35, 0.182, wood, 203)
    const floor = step * rows
    if (forum) {
      // Flat timber proscenium, paired loudspeakers and staggered light
      // troughs as seen from the blue seats of Chengjun 4, hall 100.
      for (const t of sides) {
        box(5.856 * t, 5.518, front + 0.241, 0.388, 0.882, 0.263, charcoal, 207)
        box(5.856 * t, 5.47, front + 0.396, 0.332, 0.71, 0.06, steel, 209)
        for (let i = 0; i < 3; i++) {
          const x = t * (1.118 + 2.626 * i)
          box(x, top - 0.389, mid, 0.367, 0.434, span - 0.074, linen)
          box(x - t * 0.173, top - 0.301, mid, 0.143, 0.086, span - 0.073, pearl, 201)
        }
        for (let i = -2; i <= 2; i++) {
          const z = mid + i * 4.326 + 0.617
          box(t * (w - 0.389), 4.38, z, 0.119, 1.47, 1.288, wood, 203)
          box(t * (w - 0.457), 4.38, z, 0.018, 1.381, 1.213, pearl)
          box(t * (w - 0.488), 4.376, z, 0.023, 0.992, 0.953, 0x485459, 209)
          B.sign(
            ['诗', '史', '文', '艺', '哲'][i + 2],
            t * (w - 0.518),
            4.381,
            z,
            0.692,
            0.719,
            t * PI * 0.5,
            '#f5ead9',
          )
        }
      }
    }
    if (physics) {
      // White gridded ceiling, stage drapes and cream blinds as seen at 215.
      for (const s of sides) {
        for (let i = 0; i < 26; i++) {
          const x = s * (5.335 + i * 0.163)
          box(
            x,
            3.456,
            front + 0.214 + (i % 2) * 0.086,
            0.169,
            6.119,
            0.126,
            i % 2 ? 0x721d27 : 0x8d2830,
            210,
          )
        }
        for (let j = 0; j < 3; j++)
          box(s * (1.722 + j * 3.417), top - 0.136, mid, 0.21, 0.276, span, linen)
      }
    }
    if (terrace) {
      box(0, 0.199, front + 1.791, w * 2, 0.4, 3.581, tint(wood, 1.16), 203)
      for (let k = 0; k < 3; k++) {
        const y = 0.133 * (k + 1),
          z = stage + 0.659 - k * 0.286
        box(0, y * 0.5, z, 2 * w - 0.019, y, 0.294, wood, 203)
        box(0, y + 0.003, z + 0.123, 2 * w - 0.027, 0.014, 0.043, trim, 207)
      }
      for (let i = 0; i < rows; i++) {
        const y = step * (i + 1),
          z = start + i * spacing,
          end = i === rows - 1 ? rear : z + spacing
        box(0, y * 0.5, (end + z) / 2, w * 2, y, end - z, 0x8f745a, 209)
        box(0, y - 0.026, z - 0.009, w * 2, 0.047, 0.055, 0x574e40, 203)
        for (const t of [-0.84, -0.102, 0.102, 0.84])
          box(t * w, y - 0.074, z - 0.034, 0.218, 0.042, 0.028, pearl, 214)
      }
    }
    // The only exit spans the entrance. Walking back through it returns
    // to the same doorsill and the same campus, even after a lecture.
    for (const side of sides) {
      box(side * w, top / 2, mid, 0.215, top + 0.14, span, walls)
      box(side * (w + 1.136) * 0.5, top * 0.5, rear, w - 1.136, top + 0.18, 0.164, walls)
      box(side * (w - 0.169), floor + 0.159, mid, 0.151, 0.318, span, wood)
      box(side * 0.556, 1.32 + floor, rear - 0.017, 1.11, 2.645, 0.112, wood, 203)
      box(side * 0.566, 1.67 + floor, rear - 0.094, 0.822, 1.459, 0.073, 0x90aeab, 212)
      box(side * 0.115, 1.071 + floor, rear - 0.164, 0.046, 0.68, 0.045, 0xc3b78c, 207)
      for (const h of [2.59, top - 0.369])
        box(side * (w - 0.17), h, mid, 0.229, 0.13, span, wood, 203)
    }
    box(0, (top + floor + 2.59) * 0.5, rear, 2.418, top - floor - 2.54, 0.18, linen)
    box(0, floor + 2.793, rear - 0.116, 1.675, 0.347, 0.142, 0x214e43)
    B.sign('出口  EXIT', 0, floor + 2.804, rear - 0.196, 1.293, 0.244, PI, '#edf8dd', '', 'sans')
    for (let i = 0; i < 7; i++) {
      const z = front + ((i + 0.5) * span) / 7,
        depth = span / 7
      for (const s of sides) {
        const x = w * s,
          inside = x - 0.15 * s
        if (physics) {
          const y = height(z)
          box(inside, 2.756 + y, z, 0.093, 3.593, depth - 0.263, 0xa9c5cd, 212)
          for (const t of sides) {
            box(x - s * 0.217, 2.77 + y, z + t * 0.681, 0.083, 3.634, 0.093, steel)
            for (let k = 0; k < 6; k++)
              box(
                x - s * (0.272 + 0.047 * (k % 2)),
                2.762 + y,
                z + t * (depth * 0.5 - 0.12 - 0.118 * k),
                0.138,
                4.19,
                0.124,
                k % 2 ? 0xd1cbba : 0xe9e3d0,
                210,
              )
          }
          box(x - s * 0.22, 3.343 + y, z, 0.101, 0.074, depth, steel)
          box(x - s * 0.234, 0.866 + y, z, 0.313, 0.153, depth, linen)
          box(x - s * 0.213, 4.84 + y, z, 0.287, 0.133, depth, beige)
        } else if (s === 1 && (small || geology)) {
          // Inner blinds and mullions catch the light at the side of the lab.
          box(inside, 2.031, z, 0.099, 2.68, depth - 0.322, 0x8fb6bd, 212)
          for (const t of [-0.486, 0, 0.486])
            box(x - s * 0.22, 2.037, z + t * (depth - 0.319), 0.079, 2.829, 0.071, steel)
          for (let j = 0; j < 11; j++)
            box(x - s * 0.265, 3.471 - j * 0.075, z, 0.145, 0.031, depth - 0.301, linen)
          box(x - s * 0.198, 0.662, z, 0.481, 0.098, depth - 0.111, linen)
        } else {
          const y = height(z),
            h = top - y
          box(
            inside,
            y + h * 0.49,
            z,
            0.131,
            h * 0.927,
            depth - 0.077,
            tint(walls, i % 2 ? 0.937 : 1.027),
            small ? 0 : 211,
          )
          box(x - s * 0.233, y + 1.135, z, 0.073, 1.984, depth - 0.069, wood, 203)
          box(x - s * 0.283, y + 2.161, z, 0.085, 0.072, depth - 0.073, trim, 207)
          if (i % 2 === 0) {
            box(x - s * 0.281, y + 2.898, z, 0.086, 0.665, 0.317, steel, 207)
            box(x - s * 0.337, y + 2.924, z, 0.034, 0.501, 0.238, pearl, 214)
          }
        }
      }
      const n = small ? 3 : 5,
        depthRun = span / 7
      for (let j = 0; j < n; j++) {
        const x = (j - (n - 1) * 0.5) * 3.417
        if (forum) {
          for (const s of sides)
            B.col(x + s * 0.193, z, top - 0.124, top - 0.043, 0.114, pearl, 201, 10)
          continue
        }
        if (physics) {
          B.col(x, z, top - 0.087, top - 0.024, 0.116, pearl, 201, 10)
          box(x, top - 0.077, z + 1.584, 2.834, 0.122, 0.16, pearl, 201)
          continue
        }
        box(x, top - 0.059, z, 1.849, 0.113, 1.531, geology ? 0x42434a : 0xc8c7ba)
        for (const s of sides) {
          if (terrace || lab) box(x, top - 0.131, z + s * 0.684, 1.737, 0.045, 0.065, pearl, 201)
          box(x + s * 0.865, top - 0.126, z, 0.062, 0.051, 1.402, pearl, 201)
        }
      }
      if (!small) box(0, top - 0.144, z + depthRun * 0.49, w * 2, 0.291, 0.211, beige)
    }
    // A freestanding floor-to-ceiling LED wall. The lab's mullions split a
    // single shared texture into panels, like those visible in the ITC photos.
    const width = small ? 6.026 : geology ? 7.838 : 8.217,
      sy = small ? 2.059 : geology ? 3.428 : 3.719,
      sz = front + 0.514
    box(0, sy, sz - 0.216, width + 0.467, width * 0.47 + 0.459, 0.324, charcoal, 207)
    Campus.projector(H, 0, sy, sz, width)
    // Aim within a panel, clear of the lab's central mullion and the
    // diagonal triangle seam of the display, including on narrow screens.
    H.focus = vec(0.064, sy + 0.081, sz)
    screen(H, mode)
    for (const s of sides) {
      box(s * (width * 0.5 + 0.131), sy, sz - 0.025, 0.102, width * 0.47 + 0.242, 0.098, trim, 207)
      const x = s * (width * 0.5 + 0.988)
      box(x, sy, sz - 0.182, 0.405, 0.95, 0.412, charcoal, 209)
      for (let i = 0; i < 12; i++)
        box(x, sy - 0.393 + i * 0.073, sz + 0.031, 0.366, 0.012, 0.033, 0x777579)
    }
    if (lab) {
      for (const t of [-0.25, 0, 0.25])
        box(t * width, sy, sz + 0.006, 0.009, width * 0.469, 0.009, steel)
      box(0, sy, sz + 0.006, width, 0.009, 0.009, steel)
    }
    const labelY = small ? 3.998 : geology ? 5.809 : 6.539
    const signW = small ? 5.446 : 8.156
    box(0, labelY, front + 0.173, signW + 0.381, 0.639, 0.195, 0x353f3e)
    B.sign(
      H.venue.title,
      0,
      labelY,
      front + 0.296,
      signW,
      small ? 0.419 : 0.462,
      0,
      '#ffebc3',
      '',
      'sans',
    )
    const random = rng(H.place[6])
    if (geology) {
      exhibition(B, F)
    } else {
      const x = small ? -4.073 : -5.008,
        z = front + 1.672,
        y = height(z)
      rect(x, z, 1.289, 0.767)
      box(x, y + 0.564, z, 1.167, 1.126, 0.73, tint(wood, 0.87), 203)
      box(x, y + 1.144, z, 1.298, 0.088, 0.818, wood, 203)
      if (physics) {
        box(x, y + 0.921, z + 0.364, 1.205, 0.285, 0.068, 0x683927, 203)
        B.sign('浙江大学  物理学院', x, y + 0.943, z + 0.403, 0.959, 0.12, 0, '#fff9da')
      }
      if (forum) {
        B.sign('100', x, y + 0.723, z + 0.391, 0.412, 0.19, 0, '#f1d89b')
        // Placed off-axis, clear of the aisle to the portable whiteboard.
        const q = 3.29
        rect(q, z, 2.99, 0.824)
        box(q, y + 0.733, z, 2.931, 0.096, 0.812, wood, 203)
        box(q, y + 0.386, z + 0.293, 2.779, 0.706, 0.144, 0x733528, 203)
        for (const t of sides) box(q + t * 1.392, y + 0.359, z, 0.077, 0.72, 0.771, wood, 203)
        box(q, y + 0.807, z, 0.69, 0.026, 0.435, steel, 207)
        box(q, y + 0.982, z + 0.134, 0.664, 0.381, 0.032, charcoal, 207)
        B.tube(
          vec(q + 0.485, y + 0.778, z + 0.026),
          vec(q + 0.463, y + 1.146, z - 0.202),
          0.016,
          charcoal,
        )
      }
      box(x, y + 1.318, z, 0.098, 0.319, 0.111, charcoal)
      box(x, y + 1.457, z, 0.576, 0.32, 0.047, steel, 207)
      B.tube(
        vec(x + 0.294, y + 1.135, z + 0.24),
        vec(x + 0.294, y + 1.522, z - 0.017),
        0.015,
        charcoal,
      )
      B.ball(x + 0.294, y + 1.54, z - 0.017, 0.035, 0.041, 0.047, charcoal)
    }
    for (let i = 0; i < rows; i++) {
      const z = row + i * spacing,
        y = terrace ? step * (i + 1) : 0
      for (const side of sides) {
        if (geology) {
          const x = side * 2.894
          rect(x, z, 3.31, 0.516)
          box(x, 0.452, z, 3.306, 0.084, 0.513, plank, 203)
          for (const s of sides) box(x + 1.425 * s, 0.207, z, 0.127, 0.416, 0.378, steel, 207)
          for (let j = -1; j <= 1; j++) H.seats.push([x + j * 1.045, z, 0, 0])
          continue
        }
        const n = small ? 3 : 6,
          pitch = small ? 1.315 : 1.042,
          seat = 1.787
        const wide = n * pitch - 0.112,
          centre = side * (seat + pitch * (n - 1) * 0.5)
        if (!lab) {
          box(centre, y + 0.75, z, wide, 0.081, 0.447, physics ? linen : wood, physics ? 0 : 203)
          box(
            centre,
            y + 0.462,
            z - 0.151,
            wide - 0.044,
            0.463,
            0.062,
            physics ? 0xe0b15e : tint(wood, 0.83),
            203,
          )
          if (physics) {
            for (let j = -2; j <= 2; j++)
              box(centre + j * pitch, y + 0.461, z - 0.157, 0.051, 0.471, 0.088, 0xddd8cd, 207)
          }
          rect(centre, z, wide, 0.462)
          for (const sign of sides)
            box(centre + sign * (wide * 0.5 - 0.09), y + 0.37, z, 0.075, 0.738, 0.335, steel, 207)
          if (forum && i === 0) {
            box(centre, y + 0.482, z - 0.202, wide, 0.597, 0.105, 0xd4a77a, 203)
            for (const t of sides)
              box(centre + t * 0.996, y + 0.816, z, 0.471, 0.063, 0.278, 0x413d38)
          }
          if (i % 3 === 1) box(centre, y + 0.801, z, 0.33, 0.023, 0.229, linen)
        }
        for (let j = 0; j < n; j++) {
          const x = side * (seat + j * pitch),
            q = z + 0.681 + (lab ? random() * 0.14 : 0)
          const c = tint(chair, 0.924 + random() * 0.163)
          H.seats.push([x, q, 0, y])
          rect(x, q, 0.716, 0.657)
          for (const sign of sides) {
            box(x + sign * 0.344, y + 0.536, q, 0.047, 0.263, 0.511, wood, 203)
            box(x + sign * 0.342, y + 0.683, q, 0.062, 0.063, 0.558, wood, 203)
            if (small)
              for (const t of sides)
                box(x + 0.285 * sign, 0.226, q + t * 0.253, 0.057, 0.462, 0.057, wood, 203)
          }
          if (!small) {
            box(x, y + 0.234, q, 0.128, 0.424, 0.162, steel, 207)
            box(x, y + 0.026, q, 0.512, 0.052, 0.33, charcoal)
          }
          box(x, y + 0.454, q, 0.656, 0.111, 0.551, c, 209)
          box(x, y + 0.719, q + 0.271, 0.663, 0.537, 0.102, c, 209)
          box(
            x,
            y + 0.731,
            q + 0.345,
            0.658,
            0.476,
            0.073,
            lab ? plank : tint(c, 0.761),
            lab ? 203 : 209,
          )
          if (lab) box(x, y + 0.987, q + 0.319, 0.749, 0.053, 0.132, wood, 203)
        }
      }
    }
  }
  // Three original teaching models. The collection and the arrangement
  // illustrate the subjects and do not purport to inventory the real exhibit.
  function exhibition(B, F) {
    const colors = [0xb6733c, 0xdeae6f, 0x985339, 0x756047, 0xd6c6a0, 0x704f46]
    function stone(x, z, k) {
      const h = 0.989
      F.rect(x, z, 2.222, 1.747, 'building')
      B.box(x, 0.47, z, 2.219, 0.932, 1.743, 0x334847, 207)
      B.box(x, 0.925, z, 2.248, 0.13, 1.78, beige, 202)
      B.box(x, 0.818, z, 2.239, 0.046, 1.758, 0xf0d195, 214)
      B.box(x, 0.582, z + 0.887, 1.779, 0.322, 0.058, 0x303a38)
      const side = Campus.bay({ B }, x, z, -PI / 2)
      side.box(0, 0.574, 1.114, 1.446, 0.387, 0.057, 0x2e4947, 207)
      side.sign(
        '0' + (k + 1) + '   ' + notes.geology[k][0],
        0,
        0.58,
        1.149,
        1.094,
        0.207,
        '#ffe4b0',
        '',
        0,
        'sans',
      )
      B.sign(
        ['01   沉积层理', '02   褶皱构造', '03   石英晶形'][k],
        x,
        0.583,
        z + 0.922,
        1.536,
        0.194,
        0,
        '#fff4c8',
        '',
        'sans',
      )
      if (k < 2) {
        const pt = (j, i, s) => [
          x + s * 0.764,
          i < 0 ? h : h + 0.115 + 0.124 * i + (k ? 0.129 * (1 - Math.cos((j * PI) / 5)) : 0),
          z + 0.743 - j * 0.0743,
        ]
        for (let i = -1; i < 6; i++) {
          const hue = i < 0 ? 0x665044 : colors[i]
          for (let j = 0; j < 20; j++) {
            for (const s of sides)
              B.quad(pt(j, i, s), pt(j + 1, i, s), pt(j + 1, i + 1, s), pt(j, i + 1, s), hue)
            if (i === 5)
              B.quad(
                pt(j, i + 1, -1),
                pt(j + 1, i + 1, -1),
                pt(j + 1, i + 1, 1),
                pt(j, i + 1, 1),
                hue,
              )
          }
          for (const j of [0, 20])
            B.quad(pt(j, i, 1), pt(j, i, -1), pt(j, i + 1, -1), pt(j, i + 1, 1), hue)
        }
      } else {
        B.col(x, z, h, h + 0.097, 0.722, 0x7e7a6c, 202, 13, 0.64)
        for (let j = 0; j < 7; j++) {
          const a = (j * PI) / 3,
            offset = j ? 0.39 : 0,
            y = j ? 1.62 + 0.16 * Math.cos(j * 2.49) : 2.154
          const point = (u, r, t) => [
            x + Math.sin(a) * (offset + t) + Math.sin(u) * r,
            y,
            z + Math.cos(a) * (offset + t) + Math.cos(u) * r,
          ]
          const top = point(0, 0, j ? 0.181 : 0.016)
          top[1] += 0.384
          for (let n = 0; n < 6; n++) {
            const p = point((n * PI) / 3, 0.187, j ? 0.131 : 0),
              q = point(((n + 1) * PI) / 3, 0.187, j ? 0.131 : 0)
            const c = tint(0x98ccc6, n % 3 === 0 ? 1.084 : n % 3 === 1 ? 0.963 : 0.751)
            const bottom = (v) => [
              v[0] - (j ? 0.131 * Math.sin(a) : 0),
              h + 0.086,
              v[2] - (j ? 0.131 * Math.cos(a) : 0),
            ]
            B.quad(bottom(p), bottom(q), q, p, c)
            B.tri(p, q, top, tint(c, 1.149))
          }
        }
      }
    }
    for (let j = 0; j < 3; j++) {
      stone(-5.49, -1.234 - 3.59 * j, j)
      Campus.earthGallery.relief(B, F, j)
      Campus.earthGallery.archive(B, F, j)
    }
  }
  for (const [id, [title, style, ...colours]] of Object.entries(projects)) {
    Campus.venues[id] = {
      key: 'lecture-' + id,
      style,
      title,
      colours,
      build: room,
      pitch: -0.019,
      pages: notes[style]?.length ?? 3,
      hint:
        style === 'geology'
          ? '点展柜、岩石或沙盘看图解，按 L 翻页'
          : style === 'scienceTour'
            ? '按 E 选座，按 L 翻页，按 M 查看屏幕上的地点'
            : '按 E 就座，点击屏幕或按 L 切换演示',
      slides: style === 'scienceTour' ? tour : undefined,
    }
  }
})()
