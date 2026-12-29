/* 地球科学学院院史展厅。年表见学院公开资料。
 * 讲解模型采用同一组高度样本绘制三维沙盘和屏幕上的俯视图。 */
;(() => {
  const { PI, clamp, tint, bay } = Campus
  const captions = [
    ['孤峰', '从低处到山顶，', '等高线一圈圈向内收。'],
    ['鞍部', '两峰之间的低处，', '沿另一方向却高于两侧。'],
    ['河谷', '谷底的蓝线沿低处延伸，', '越往下游，地势越低。'],
    ['1936 年', '竺可桢提议设史地学系，', '校务会议于 5 月通过。'],
    ['2015 年', '浙大决定将地球科学系', '改设为地球科学学院。'],
    ['2022 年', '学院迁入海纳苑 1 幢，', '10 月，院史展厅启用。'],
  ]
  const headings = ['史地学系', '地球科学学院', '海纳苑新馆']
  const dates = ['1936', '2015', '2022']
  const colors = [0x44758b, 0x4e9998, 0x629e72, 0x98ac6a, 0xc0a066, 0xb87c52, 0x996244, 0xe6d4a5]
  function sample(k, x, z) {
    if (k === 0) return 0.071 + 0.929 * Math.exp(-2.996 * (x * x * 1.24 + z * z))
    // Put the two peaks across the viewer's line of sight from the central aisle.
    if (k === 1) return 0.059 + 0.89 * Math.exp(-2.94 * (x * x + 2.36 * (Math.abs(z) - 0.5) ** 2))
    const run = Math.abs(x - 0.199 * Math.sin(z * 2.89))
    const stream = 0.082 - 0.038 * z
    return stream + clamp((run - 0.074) * 9, 0, 1) * (0.08 + 0.647 * run - 0.056 * z)
  }
  // Interpolate the crossings of each elevation on the same triangles for
  // the relief and the projector. Filling the bands separately keeps the
  // silhouettes smooth and avoids hidden faces between adjacent blocks.
  function bands(k, fill, sides) {
    function split(points, level) {
      const below = [],
        above = []
      let a = points[points.length - 1]
      for (const b of points) {
        if (a[2] < level !== b[2] < level) {
          const t = (level - a[2]) / (b[2] - a[2])
          const cut = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), level]
          below.push(cut)
          above.push(cut)
        }
        ;(b[2] < level ? below : above).push(b)
        a = b
      }
      return [below, above]
    }
    function paint(points) {
      const lo = Math.min(...points.map((p) => p[2]))
      let i = Math.min(7, Math.floor(lo * 8))
      while (i < 7 && points.some((p) => p[2] >= (i + 1) / 8)) {
        const [below, above] = split(points, (i + 1) / 8)
        if (below.length >= 3) fill(below, i)
        points = above
        i++
      }
      if (points.length >= 3) fill(points, i)
    }
    const nx = 24,
      nz = 16
    const surface = Array.from({ length: nz + 1 }, (_, j) =>
      Array.from({ length: nx + 1 }, (_, i) => {
        const x = (i * 2) / nx - 1,
          z = (j * 2) / nz - 1
        return [x, z, sample(k, x, z)]
      }),
    )
    function edge(a, b) {
      paint([a, b, [b[0], b[1], 0], [a[0], a[1], 0]])
    }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const a = surface[j][i],
          b = surface[j][i + 1],
          d = surface[j + 1][i],
          e = surface[j + 1][i + 1]
        paint([a, d, e])
        paint([a, e, b])
        if (!sides) continue
        if (!j) edge(a, b)
        if (!i) edge(d, a)
        if (i === nx - 1) edge(b, e)
        if (j === nz - 1) edge(e, d)
      }
  }
  function diagram(c, index) {
    if (index < 6) {
      const k = index - 3
      const swatch = (col) => '#' + col.toString(16).padStart(6, '0')
      const paths = colors.map(() => new Path2D())
      bands(
        k,
        (points, i) => {
          const path = paths[i]
          for (const [n, [x, z]] of points.entries())
            path[n ? 'lineTo' : 'moveTo'](270 * x, 149 * z - 31)
          path.closePath()
        },
        false,
      )
      paths.forEach((path, i) => {
        c.strokeStyle = c.fillStyle = swatch(colors[i])
        c.lineWidth = 1.4
        c.stroke(path)
        c.fill(path)
      })
      // Mark each summit once. The river valley has no summit in the sample.
      for (const z of k === 0 ? [0] : k === 1 ? [-0.5, 0.5] : []) {
        c.beginPath()
        c.arc(0, z * 149 - 31, 6, 0, 2 * PI)
        c.fillStyle = '#4e3225'
        c.fill()
      }
      colors.forEach((col, i) => {
        c.fillStyle = swatch(col)
        c.fillRect(-174 + i * 44, 165, 44, 22)
      })
      c.font = 'bold 30px "Microsoft YaHei",sans-serif'
      c.fillStyle = '#284c45'
      c.fillText('低', -222, 187)
      c.fillText('高', 194, 187)
    } else {
      const focus = index - 6
      c.fillStyle = '#a69c70'
      c.fillRect(-229, -157, 5, 324)
      for (let i = 0; i < 3; i++) {
        const y = (i - 1) * 158
        const active = i === focus
        c.fillStyle = active ? '#cd8639' : '#718984'
        c.beginPath()
        c.arc(-226, y, active ? 19 : 10, 0, 2 * PI)
        c.fill()
        c.fillStyle = active ? '#184a43' : '#59766f'
        c.font = 'bold ' + (active ? 64 : 48) + 'px Georgia,serif'
        c.fillText(dates[i], -179, y + 18)
        c.font = 'bold ' + (active ? 39 : 32) + 'px "Microsoft YaHei",sans-serif'
        c.fillText(headings[i], -12, y + 12, 296)
      }
    }
  }
  const line = (j) => -1.234 - 3.59 * j
  // The six islands and the three wall cases each have a separate diagram.
  // Called only for the nearest physical surface returned by the indoor ray.
  function pageAt(p) {
    const n = Math.round((-p.z - 1.234) / 3.59)
    if (n < 0 || n > 2 || p.y < 0.115) return
    const z = Math.abs(p.z - line(n))
    if (Math.abs(p.x + 5.49) <= 1.17 && z <= 0.951 && p.y < 2.65) return n
    if (Math.abs(p.x - 5.49) <= 1.28 && z <= 0.769 && p.y < 2.39) return n + 3
    if (p.x < -7.68 && z < 1.693 && p.y < 3.585 && p.z > -10.128) return n + 6
  }
  function relief(B, F, n) {
    const z = line(n)
    const b = bay({ B }, 5.49, z)
    F.rect(5.49, z, 2.497, 1.461, 'building')
    b.box(0, 0.653, 0, 2.416, 1.306, 1.448, 0x674330, 203)
    b.box(0, 1.327, 0, 2.45, 0.112, 1.482, 0xc5b588, 207)
    b.box(0, 0.209, 0, 2.443, 0.083, 1.479, 0x946e41, 207)
    bands(
      n,
      (points, i) => {
        const verts = points.map(([x, v, h]) => [5.49 + x * 1.12, 1.384 + h * 0.713, z + v * 0.666])
        for (let j = 1; j + 1 < verts.length; j++)
          B.tri(verts[0], verts[j], verts[j + 1], colors[i])
      },
      true,
    )
    for (const sign of [b, bay({ B }, 5.49, z, PI / 2)]) {
      const d = sign === b ? 0.737 : 1.224
      sign.box(0, 0.845, d, 1.411, 0.368, 0.051, 0x284641, 207)
      sign.sign(
        '0' + (4 + n) + '   ' + captions[n][0],
        0,
        0.846,
        d + 0.03,
        1.097,
        0.202,
        '#ffe3ac',
        '',
        0,
        'sans',
      )
    }
  }
  function archive(B, F, n) {
    const z = line(n),
      wall = bay({ B }, -8.458, z, -PI / 2)
    const walnut = 0x865238,
      gold = 0xc3a467,
      walnutDark = 0x543428,
      ivory = 0xe6d5ad
    F.rect(-8.261, z, 1.073, 3.58, 'building')
    wall.box(0, 2.208, 0.007, 3.59, 4.42, 0.194, walnut, 203)
    wall.box(0, 0.164, 0.14, 3.586, 0.319, 0.204, walnutDark, 203)
    for (const s of [-1, 1]) {
      wall.box(s * 1.677, 2.218, 0.147, 0.232, 4.427, 0.298, walnutDark, 203)
      wall.box(s * 1.553, 2.211, 0.284, 0.031, 4.38, 0.034, gold, 207)
    }
    wall.box(0, 2.016, 0.146, 2.765, 1.973, 0.179, 0xc6b189, 203)
    wall.box(0, 2.044, 0.234, 2.566, 1.819, 0.065, 0xf5ebd2, 213)
    wall.box(0, 3.46, 0.168, 2.688, 0.532, 0.208, walnutDark, 203)
    wall.sign(
      dates[n] + '   ' + headings[n],
      0,
      3.466,
      0.296,
      2.103,
      0.278,
      '#ffdfaa',
      '',
      0,
      'sans',
    )
    for (const s of [-1, 1]) {
      wall.box(s * 1.332, 2, 0.458, 0.118, 2, 0.443, gold, 207)
      wall.box(0, 2.004 + s * 0.955, 0.456, 2.754, 0.126, 0.456, gold, 207)
    }
    wall.box(0, 2.854, 0.492, 2.352, 0.044, 0.19, 0xfae09a, 214)
    wall.box(0, 1.234, 0.472, 2.557, 0.281, 0.356, 0x947456, 203)
    wall.sign('点按查看院史', 0, 1.227, 0.656, 1.361, 0.174, '#ffefd4', '', 0, 'sans')
    // Original timeline panels, book spines and archive folders.
    wall.box(-0.483, 2.13, 0.285, 1.385, 1.219, 0.064, 0xe9dfc3, 203)
    const s = captions[3 + n]
    for (let i = 0; i < 2; i++)
      wall.sign(s[i + 1], -0.479, 2.353 - 0.193 * i, 0.327, 1.244, 0.127, '#46362b', '', 0, 'sans')
    wall.box(-0.474, 2.552, 0.328, 1.179, 0.031, 0.034, 0x9a4c2c, 207)
    for (let i = 0; i < 4; i++)
      wall.box(
        -0.517,
        1.958 - i * 0.083,
        0.329,
        i === 3 ? 0.506 : 1.115,
        0.012,
        0.02,
        tint(0x927451, 1 + i * 0.055),
        203,
      )
    const colors = [0x324d44, 0xa5693d, 0xab4237, 0x334951, 0x796046]
    for (let i = 0; i < 6; i++) {
      const u = 0.417 + i * 0.127,
        h = 0.428 + 0.052 * ((n + i) % 3)
      wall.box(u, 1.384 + h / 2, 0.486, 0.116, h, 0.241, colors[(n + i) % 5], 203)
      wall.box(u, 1.368 + h * 0.782, 0.612, 0.084, 0.028, 0.016, ivory)
    }
    wall.box(0.721, 2.362, 0.316, 0.913, 0.661, 0.087, 0x825b37, 203)
    wall.box(0.721, 2.364, 0.367, 0.824, 0.586, 0.014, 0x35564b)
    wall.sign(dates[n], 0.721, 2.391, 0.379, 0.695, 0.253, '#fff0bb')
    wall.box(0, 4.399, 0.475, 3.59, 0.223, 0.958, walnutDark, 203)
    wall.box(0, 4.717, 0.66, 3.594, 0.134, 0.147, 0x313433, 207)
    for (const u of [-0.86, 0.86]) {
      wall.col(u, 0.66, 4.436, 4.715, 0.103, 0x313333, 207, 0.081)
      wall.col(u, 0.66, 4.418, 4.445, 0.079, 0xffe5b2, 214)
      wall.box(u, 4.252, 0.52, 0.171, 0.079, 0.173, 0xffe5b2, 214)
    }
  }
  Campus.earthGallery = { captions, diagram, pageAt, relief, archive }
})()
