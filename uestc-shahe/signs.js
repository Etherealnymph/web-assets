/* 电子科大沙河校区 · 步行导视
 * One locally drawn atlas for the 3 site plans and 6 fingerposts.
 * Road positions, arrows, map dots and hit targets share the same stop data.
 * Locations and type sizes are adapted for the game. */
;(() => {
  const { T, canvas, bay } = Campus
  const navy = 0x1e4d80,
    amber = 0xe99532,
    gold = 0xf1b746
  const ink = '#133864',
    paper = '#fbfbf0',
    orange = '#fcaf3e'
  const plans = [
    [103, 276, -0.334, 14.7, -15.29, 0, [1, 2, 17, 20, 12, 6]],
    [-99, 223, -1.907, 15.11, 17.61, 2, [1, 24, 5, 4, 23, 21]],
    [22.811, -228.656, 0.55, 9.11, 10.51, 9, [8, 26, 7, 10, 15, 14]],
  ]
  const posts = [
    [103, 276, -0.334, 18.04, -15.29, 0, [1, 2, 17, 12]],
    [-99, 223, -1.907, 18.45, 17.61, 2, [24, 21, 1, 5]],
    [22.811, -228.656, 0.55, 12.45, 10.51, 9, [8, 7, 26, 10]],
    [75, 202, -0.334, -15.638, 18.329, 1, [2, 21, 20, 0]],
    [-31, -117, -0.334, 0, 4.31, 10, [26, 7, 6, 11]],
    [225.529, 232.327, 2.806, -6.45, 13.19, 19, [17, 20, 18, 1]],
  ]
  function label(c, text, x, y, size, color, width, align = 'center', bold = true) {
    c.font = (bold ? 'bold ' : '') + size + 'px "Microsoft YaHei",sans-serif'
    c.fillStyle = color
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillText(text, x, y, width)
  }
  function dot(c, x, y, r, color) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
  }
  // Names and a game-oriented north-up plan. No remote tiles or photos.
  function paperMap(c, ctx, board) {
    const { db } = ctx
    const project = (x, z) => [240 + 0.46 * (x + 65), 228 + 0.46 * z]
    const path = (r) => {
      c.beginPath()
      for (let j = 0; j < r.length; j += 2) c.lineTo(...project(r[j], r[j + 1]))
    }
    const fill = (p, color) => {
      path(p[0])
      c.fillStyle = color
      c.fill()
    }
    c.fillStyle = paper
    c.fillRect(0, 0, 668, 421)
    c.fillStyle = ink
    c.fillRect(0, 0, 668, 51)
    c.fillStyle = orange
    c.fillRect(0, 49, 668, 5)
    label(c, '电子科技大学  ·  沙河校区', 21, 27, 27, paper, 320, 'left')
    label(c, '点选地标查看路线', 644, 28, 20, orange, 204, 'right')
    c.save()
    c.beginPath()
    c.rect(4, 56, 478, 359)
    c.clip()
    c.fillStyle = '#e7e5d7'
    c.fillRect(4, 56, 478, 359)
    for (const p of db.parcels || [db.campus]) fill(p, '#b9ccab')
    for (const [, kind, p] of db.grounds) {
      if (kind === 'water') fill(p, '#5c99ba')
      else if (kind === 'pitch' || kind === 'track') fill(p, '#ca8671')
    }
    for (const [, tag, w, , r] of db.roads) {
      path(r)
      c.strokeStyle = tag === 'canal' ? '#589bb7' : '#fffaf0'
      c.lineWidth = Math.max(0.65, w * 0.46)
      c.stroke()
    }
    for (const [, , , , , p] of db.blocks) fill(p, '#988876')
    // The track is the easy-to-follow reference line while on foot.
    c.beginPath()
    for (let j = 0; j < ctx.path.frames.length; j += 4) {
      const { x, z } = ctx.path.frames[j].p
      c.lineTo(...project(x, z))
    }
    c.closePath()
    c.lineWidth = 1.65
    c.strokeStyle = '#146072'
    c.stroke()
    c.restore()
    label(c, '北', 449, 87, 18, ink, 26)
    label(c, '↑', 449, 112, 27, ink, 34)
    board.dots = []
    const offsets =
      board.stop === 0
        ? { 1: [-10, -11], 17: [-10, -11], 20: [12, 6] }
        : board.stop === 2
          ? { 24: [-12, 5], 21: [7, 7] }
          : {}
    board.rows.forEach(({ walk, name, id }, j) => {
      const [tx, ty] = project(...walk),
        [dx, dy] = offsets[id] || [0, 0]
      const x = tx + dx,
        y = ty + dy
      if (dx || dy) {
        c.strokeStyle = ink
        c.lineWidth = 2.3
        c.beginPath()
        c.moveTo(tx, ty)
        c.lineTo(x, y)
        c.stroke()
      }
      board.dots.push([x, y])
      dot(c, x, y, 15.5, paper)
      dot(c, x, y, 13, ink)
      label(c, String(j + 1), x, y + 1, 17, paper, 17)
      const yy = 86 + 58 * j
      c.fillStyle = j % 2 ? '#e8efef' : '#f4f6ec'
      c.fillRect(486, yy - 27, 178, 54)
      dot(c, 505, yy, 12, ink)
      label(c, String(j + 1), 505, yy + 1, 16, paper, 18)
      label(c, name, 526, yy, 21, ink, 131, 'left')
    })
    const [x, y] = project(board.x, board.z)
    dot(c, x, y, 11, paper)
    dot(c, x, y, 8, '#c53921')
    const a = x < 332 ? Math.max(5, x + 13) : x - 95
    const labelY = y - (board.stop === 2 ? 17 : 0)
    c.fillStyle = paper
    c.fillRect(a, labelY - 12, 82, 24)
    label(c, '您在这里', a + 41, labelY + 1, 17, '#a4361e', 77)
  }
  function marker(c, board) {
    c.fillStyle = '#185186'
    c.fillRect(0, 0, 244, 552)
    c.fillStyle = '#eb8734'
    c.fillRect(0, 0, 244, 90)
    label(c, '电子科技大学', 122, 37, 29, ink, 207)
    label(c, 'UESTC    ·    SHAHE', 122, 68, 16, ink, 184)
    board.rows.forEach(({ walk, name }, i) => {
      const dx = walk[0] - board.x,
        dz = walk[1] - board.z
      const co = Math.cos(board.a),
        si = Math.sin(board.a)
      const direction = Math.round((Math.atan2(dx * co + dz * si, dx * si - dz * co) * 4) / Math.PI)
      const glyph = '↑↗→↘↓↙←↖'[(direction + 8) % 8]
      const y = 143 + 91 * i
      label(c, glyph, 28, y, 37, orange, 38)
      label(c, name, 55, y, 31, paper, 172, 'left')
      c.fillStyle = '#91bccd'
      c.fillRect(18, y + 43, 209, 2)
    })
    label(c, '点楼名查路线', 121, 506, 22, '#ffdb97', 190)
  }

  function stand(ctx, b, isMap) {
    if (isMap) {
      for (const s of [-1, 1]) {
        b.box(s * 1.918, 1.556, 0, 0.182, 3.105, 0.314, navy, 26)
        b.box(s * 1.918, 0.207, 0, 0.366, 0.398, 0.58, 0x969592, 14)
        for (const h of [1.973, 2.726]) b.box(s * 1.918, h, 0, 0.201, 0.046, 0.335, amber)
      }
      b.box(0, 1.803, 0, 3.686, 2.427, 0.216, navy, 26)
      b.box(0, 1.805, 0.111, 3.532, 2.246, 0.058, amber, 26)
      b.fill(0, 0, 4.028, 0.396)
    } else {
      b.box(0, 1.356, 0, 1.252, 2.662, 0.205, navy, 26)
      b.box(0.053, 2.588, -0.055, 1.179, 0.558, 0.179, amber, 26)
      b.box(0, 0.098, 0.005, 1.365, 0.174, 0.49, 0x737675, 14)
      b.fill(0, 0, 1.292, 0.276)
    }
  }
  function leaves(ctx) {
    // Fan-shaped lawn notices sit on the edge of the planting, facing paths.
    for (const [base, pts] of [
      [
        [103, 276, -0.334],
        [
          [22.467, -14.9],
          [-17, -14.9],
          [19, -38.52],
          [-19, -38.52],
        ],
      ],
      [
        [75, 202, -0.334],
        [
          [34, 10.11],
          [-34, 10.11],
        ],
      ],
      [
        [-99, 223, -1.907],
        [
          [26.4, 19.7],
          [-25.8, 16.75],
        ],
      ],
    ]) {
      const f = bay(ctx, ...base)
      for (const [x, z] of pts) {
        const b = bay(ctx, ...f.point(x, z), base[2])
        let old
        const tip = b.xyz(0, 0.38, 0.017)
        b.box(0, 0.263, 0, 0.059, 0.475, 0.073, 0xa2753a, 14)
        for (let j = 0; j <= 16; j++) {
          const a = (j / 16) * Math.PI
          const point = b.xyz(
            0.63 * Math.cos(a),
            0.481 + 0.493 * Math.sin(a) - 0.083 * (j === 8),
            0.02,
          )
          if (old) ctx.B.tri(tip, old, point, gold, 14)
          old = point
        }
        b.sign('爱 护 草 坪', 0, 0.665, 0.041, 0.671, 0.142, '#383d49', '', 0, 'sans')
      }
    }
  }
  Campus.shaheSigns = (ctx) => {
    const { B, site, world } = ctx,
      places = site.chapters.concat(site.places)
    const surface = canvas(2048, 1024),
      c = surface.getContext('2d')
    const boards = [],
      v = [],
      uv = [],
      ix = []
    B.layer('solid', 630)
    function install(row, i, isMap) {
      const [baseX, baseZ, a, u, d, stop, ids] = row
      const [x, z] = bay(ctx, baseX, baseZ, a).point(u, d)
      const b = bay(ctx, x, z, a)
      const rows = ids.map((id) => ({ id, name: places[id][0], walk: places[id].slice(2, 4) }))
      const [ox, oy, w, h, width, height, y, f] = isMap
        ? [4 + 680 * i, 4, 668, 421, 3.445, 2.171, 1.806, 0.152]
        : [4 + 252 * i, 448, 244, 552, 1.189, 2.551, 1.463, 0.117]
      const sign = { x, z, a, rows, isMap, ox, oy, w, h, stop }
      boards.push(sign)
      stand(ctx, b, isMap)
      c.save()
      c.translate(ox, oy)
      c.beginPath()
      c.rect(0, 0, w, h)
      c.clip()
      if (isMap) paperMap(c, ctx, sign)
      else marker(c, sign)
      c.restore()
      const n = v.length / 3
      for (const [s, t] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        v.push(...b.xyz((s - 0.5) * width, y + (t - 0.5) * height, f))
        uv.push((ox + s * w) / surface.width, 1 - (oy + (1 - t) * h) / surface.height)
      }
      ix.push(n, n + 1, n + 2, n, n + 2, n + 3)
    }
    plans.forEach((r, i) => install(r, i, true))
    posts.forEach((r, i) => install(r, i, false))
    B.layer('solid', 162)
    leaves(ctx)
    B.layer()
    const atlas = new T.CanvasTexture(surface)
    atlas.colorSpace = T.SRGBColorSpace
    atlas.anisotropy = 4
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(ix)
    const face = new T.Mesh(g, new T.MeshBasicMaterial({ map: atlas }))
    world.labels.add(face)
    const cast = new T.Raycaster()
    cast.far = 23
    // Raycast only on deliberate clicks. A sign seen through a wall
    // must never steal a tap meant for the building in front of it.
    world.readBoard = (x, y, field) => {
      cast.setFromCamera(new T.Vector2(x, y), world.cam)
      const hit = cast.intersectObject(face, false)[0]
      if (!hit) return null
      const { origin: p, direction: d } = cast.ray
      for (let i = 0.41; i < hit.distance - 1.2; i += 0.448) {
        const cell = field.at(p.x + i * d.x, p.z + i * d.z)
        if (cell < 7 || (cell > 12 && cell < 22)) return null
      }
      const s = boards[Math.floor(hit.faceIndex / 2)]
      const u = hit.uv.x * surface.width - s.ox
      const v = (1 - hit.uv.y) * surface.height - s.oy
      if (!s.isMap) return s.rows[Math.floor((v - 97) / 91)]?.id ?? s.stop
      if (u > 481) return s.rows[Math.floor((v - 57) / 58)]?.id ?? s.stop
      let best = 25,
        id = s.stop
      s.dots.forEach(([sx, sy], j) => {
        const q = Math.hypot(sx - u, sy - v)
        if (q < best) {
          best = q
          id = s.rows[j].id
        }
      })
      return id
    }
  }
})()
