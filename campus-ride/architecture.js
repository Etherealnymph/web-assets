/* Metre-based details shared by Shahe, Zijingang and Yuquan.
   The local z axis of a bay points toward the street. Walls and pedestrian
   obstacles are stamped in exactly the same local frame as the visible mesh. */
;(() => {
  const { PI, TAU, vec, edges, ring, tint, arch, bench, streetLight, hipped, rng } = Campus
  const alabaster = 0xf1ecda,
    glass = 0x345159,
    trim = 0xddd6be,
    slate = 0x474c49
  function bay(ctx, x, z, angle = 0) {
    const { B, F } = ctx,
      c = Math.cos(angle),
      s = Math.sin(angle)
    const point = (u, v) => [x + c * u - s * v, z + s * u + c * v]
    const xyz = (u, y, v) => {
      const [a, b] = point(u, v)
      return [a, y, b]
    }
    function rect(u, v, w, d) {
      return [-1, 1].flatMap((t) => [
        ...point(u + (t * w) / 2, v - (d * t) / 2),
        ...point(u + (t * w) / 2, v + (d * t) / 2),
      ])
    }
    const box = (u, y, v, w, h, d, col, id = 1, a = 0) =>
      B.box(...xyz(u, y, v), w, h, d, col, id, angle + a)
    const plane = (u, y, v, w, d, col, id = 16, a = 0) =>
      B.plane(...xyz(u, y, v), w, d, col, id, angle + a)
    const sign = (label, u, y, v, w, h, ink = '#473929', bg = '', a = 0, face = 'serif') =>
      B.sign(label, ...xyz(u, y, v), w, h, angle + a, ink, bg, face)
    const col = (u, v, base, top, r, color, id = 1, end = r, n = 12) =>
      B.col(...point(u, v), base, top, r, color, id, n, end)
    const rod = (a, b, r, color, id = 26, n = 6, end = r) =>
      B.tube(vec(...xyz(...a)), vec(...xyz(...b)), r, color, id, n, end)
    const fill = (u, v, w, d, tag = 'building', pad = 0.16) => F.fill([rect(u, v, w, d)], tag, pad)
    const archway = (u, v, y, w, h, color = alabaster, pane = glass) =>
      arch(B, ...point(u, v), y, w, h, color, pane, angle)
    function block(u, v, w, d, b, h, color, type = 100, floors = 4, bay = 3.7, roof = 0x86847c) {
      const r = [rect(u, v, w, d)]
      B.band(r, b - 0.12, h, color, type, bay, floors)
      B.poly(r, h, roof, 25)
      if (b <= 1.6) F.fill(r, 'building', 0.27)
      else B.poly(r, b - 0.12, tint(color, 0.89), 1)
      B.line(r[0], h + 0.12, 0.43, tint(color, 1.08), 1, true, 0.41)
      if (b <= 0.15) B.line(r[0], 0.39, 0.28, 0x87837a, 14, true, 0.81)
    }
    function panes(u, v, y, w, h, n, m, color = glass, frame = trim) {
      if (y < 1.8 && h + y > 0.5) fill(u, v, w + 0.34, 0.71)
      box(u, y + h * 0.5, v, w, h, 0.21, color, 31)
      for (let i = 0; i <= n; i++)
        box(u + w * (i / n - 0.5), y + h * 0.5, v + 0.171, 0.092, h + 0.08, 0.16, frame, 26)
      for (let j = 0; j <= m; j++) {
        box(u, y + (h * j) / m, v + 0.14, w + 0.17, 0.12, 0.18, frame, 26)
        if (h / m > 2.7 && j) box(u, y + (h * j) / m - 0.69, v + 0.14, w, 0.07, 0.09, frame, 26)
      }
    }
    function stairs(u, v, w, n = 5, pitch = 0.39, height = 0.123) {
      for (let i = 0; i < n; i++) {
        const h = (n - i) * height
        box(
          u,
          h * 0.5,
          v + (i + 0.5) * pitch,
          w + i * 0.19,
          h,
          pitch + 0.006,
          i % 2 ? 0xc1b6a1 : 0xd4c9b9,
          14,
        )
      }
    }
    function roof(u, v, y, w, d, h, color = slate) {
      hipped(B, ...point(u, v), y, w, d, h, color, angle)
    }
    function cornice(u, y, v, w, d, color = alabaster) {
      for (const [offset, slope, tone, h] of [
        [0, 1, 0.91, 0.4],
        [0.31, 1.26, 0.79, 0.19],
        [0.57, 1.65, 1.03, 0.32],
      ])
        box(u, y + offset, v, w + slope, h, d + slope, tint(color, tone))
    }
    function trees(u1, v1, u2, v2, step, h, type, variation = 2.6) {
      const n = Math.max(1, Math.round(Math.hypot(u1 - u2, v1 - v2) / step))
      for (let i = 0; i <= n; i++) {
        const [a, b] = point(u1 + ((u2 - u1) * i) / n, v1 + ((v2 - v1) * i) / n)
        if (ctx.F.at(a, b) !== 32 && ctx.F.at(a, b) !== 54) continue
        const j = ctx.G.trees.length
        ctx.G.add(a, b, h + ctx.rnd() * variation, type)
        if (ctx.G.trees[j]) ctx.G.trees[j].avenue = true
      }
    }
    function lamp(u, v, h = 5.3) {
      const [a, b] = point(u, v)
      streetLight(B, a, b, false, angle - PI / 2, h)
      if (F.ctx) fill(u, v, 0.42, 0.42)
      else F.stump(a, b, 0.58)
    }
    function plaza(u, v, w, d, color = 0xc5bead, stride = 4.25) {
      fill(u, v, w, d, 'paved', 0)
      plane(u, 0.105, v, w, d, color)
      for (let i = -w / 2 + 1; i < w / 2; i += stride)
        plane(u + i, 0.109, v, 0.108, d, tint(color, 0.68))
      for (let j = -d / 2 + 0.9; j < d / 2; j += stride)
        plane(u, 0.112, v + j, w, 0.107, tint(color, 0.75))
    }
    // A level landing behind broad steps. Walkers follow the slope through the
    // tread edges, with a short return at the sides for diagonal approaches.
    function forecourt(u, v, w, { depth = 3.22, steps = 5, stone = 0xbbb4a9, edge = 0xd7d0c2 }) {
      const [x0, z0] = point(u, v),
        pitch = 0.413,
        rise = 0.144
      const y = 0.08 + rise * steps
      box(u, y / 2, v + depth / 2, w, y, depth + 0.035, stone, 14)
      for (let i = 0; i < steps; i++) {
        const top = y - rise * i
        const line = v + depth + pitch * (i + 1)
        box(u, top / 2, line - pitch / 2, w + i * 0.135, top, pitch + 0.007, stone, 14)
        box(u, top - 0.021, line - 0.017, w + i * 0.135 + 0.026, 0.046, 0.073, edge, 14)
      }
      F.pathY.push((x, z) => {
        const dx = x - x0,
          dz = z - z0,
          d = dz * c - dx * s
        if (d < -0.3 || d > depth + pitch * steps + 0.21) return
        const side = w / 2 - Math.abs(dx * c + dz * s)
        if (side < -0.32) return
        const slope = 1 - Math.max(0, d - depth - 0.19) / (pitch * steps)
        return 0.08 + (y - 0.08) * Math.max(0, Math.min(1, slope, (side + 0.32) / 0.82))
      })
      return y
    }
    function doors(u, v, label, w = 12.8, color = trim, h = 4.2, porch) {
      const sill = porch ? forecourt(u, v, porch.width || w + 1.87, porch) : 0.492
      if (!porch) stairs(u, v + 0.23, w + 1.73, 4)
      // The odd central bay always straddles the actual walkthrough line.
      const n = Math.max(3, 1 + 2 * Math.round((w / 2.87 - 1) * 0.5))
      const pitch = w / n,
        top = Math.min(h - 0.393, sill + 2.51)
      const steel = porch?.frame ?? 0x989c96,
        iron = porch?.dark ?? 0x394447
      const pale = porch?.glass ?? 0x567076,
        sheen = 0xe1d8bb
      fill(u, v, w + 0.34, 0.71)
      box(u, (h + sill) * 0.5, v, w, h - sill, 0.174, pale, 31)
      box(u, top, v + 0.183, w, 0.119, 0.184, steel, 26)
      box(u, sill + 0.052, v + 0.174, w, 0.113, 0.226, steel, 26)
      box(u, h - 0.16, v + 0.2, w, 0.102, 0.138, iron, 26)
      if (h - top > 1.64) box(u, (h + top) * 0.5, v + 0.163, w, 0.064, 0.083, steel, 26)
      for (let i = 0; i <= n; i++) {
        const x = u - w * 0.5 + i * pitch
        box(x, (h + sill) * 0.5, v + 0.19, 0.093, h - sill, 0.204, steel, 26)
        if (i === n) break
        const mid = x + pitch * 0.5,
          dh = top - sill
        if (Math.abs(mid - u) > pitch * 1.02 || (n === 3 && i !== 1)) {
          box(mid, (h + sill) * 0.5, v + 0.143, 0.051, h - sill, 0.076, steel, 26)
          box(mid, sill + 1.13, v + 0.108, pitch - 0.09, 0.098, 0.026, 0x91a69e, 26)
          continue
        }
        box(mid, sill + dh * 0.5, v + 0.106, pitch - 0.103, dh, 0.093, porch?.door ?? 0x26363c, 31)
        box(mid, sill + dh * 0.5, v + 0.188, 0.082, dh, 0.156, iron, 26)
        box(mid, sill + 0.156, v + 0.17, pitch - 0.091, 0.168, 0.081, iron, 26)
        box(mid, sill + 1.114, v + 0.17, pitch - 0.111, 0.076, 0.034, 0x8daba9, 26)
        for (const side of [-1, 1]) {
          const at = mid + side * 0.174
          box(at, sill + 1.166, v + 0.344, 0.047, 1.054, 0.049, sheen, 26)
          for (const y of [0.781, 1.543])
            box(at, sill + y, v + 0.266, 0.052, 0.047, 0.176, sheen, 26)
          box(
            mid + side * (pitch * 0.5 - 0.229),
            top - 0.134,
            v + 0.207,
            0.317,
            0.088,
            0.119,
            steel,
            26,
          )
        }
      }
      if (porch) return
      for (const m of [-1, 1]) {
        box(u + m * (w / 2 + 0.42), h * 0.5, v + 0.9, 0.65, h, 1.92, color)
        box(u + m * (w / 2 + 0.42), 0.45, v + 0.9, 0.84, 0.96, 2.24, slate)
        fill(u + m * (w / 2 + 0.42), v + 0.9, 0.69, 1.95)
        box(u + m * w * 0.24, h - 0.12, v + 1.3, 1.48, 0.081, 0.44, 0xffedbc, 98)
      }
      box(u, h + 0.11, v + 1.01, w + 2.76, 0.45, 3.04, color)
      box(u, h + 0.44, v + 1.21, w + 2.84, 0.17, 3.27, 0x83796b, 26)
      if (label) {
        box(u, h + 0.92, v + 2.84, w + 0.91, 1.32, 0.28, color)
        sign(
          label,
          u,
          h + 0.92,
          v + 3.014,
          Math.min(w - 0.41, label.length * 1.16),
          1.03,
          '#213e54',
        )
      }
    }
    function hedge(u, v, w, d, height = 0.63, color = 0x416a30) {
      box(u, 0.21, v, w + 0.27, 0.42, d + 0.27, 0x9f927e, 14)
      box(u, height / 2 + 0.29, v, w, height, d, color, 91)
      fill(u, v, w + 0.25, d + 0.25)
      const n = Math.min(48, Math.ceil(w * d * 1.2))
      for (let i = 0; i < n; i++) {
        const cx = u + (ctx.rnd() - 0.5) * w,
          cz = v + (ctx.rnd() - 0.5) * d
        B.ball(
          ...xyz(cx, 0.3 + height, cz),
          0.34,
          0.17,
          0.37,
          tint(color, 0.98 + 0.3 * ctx.rnd()),
          91,
          5,
          3,
        )
      }
    }
    function seat(u, v, rot = 0) {
      bench(B, ...point(u, v), angle + rot)
      if (F.ctx) {
        const c = Math.abs(Math.cos(rot)),
          s = Math.abs(Math.sin(rot))
        fill(u, v, 2.2 * c + 0.63 * s, 2.2 * s + 0.63 * c)
      } else F.stump(...point(u, v), 0.82)
    }
    function way(u, v, label, memo = '', width = 3.55) {
      const ink = 0x2d514f
      for (const side of [-1, 1])
        box(u + side * (width / 2 - 0.24), 1.21, v, 0.106, 2.42, 0.106, slate, 26)
      box(u, 2.16, v, width, 1.08, 0.18, ink, 26)
      box(u, 2.72, v, width + 0.13, 0.074, 0.25, 0xb38c49, 26)
      sign(
        label,
        u,
        2.32,
        v + 0.104,
        Math.min(width - 0.35, label.length * 0.4),
        0.455,
        '#fff4d9',
        '',
        0,
        'sans',
      )
      sign(
        memo || window.site.area,
        u,
        1.91,
        v + 0.103,
        Math.min(width * 0.8, (memo || window.site.area).length * 0.28),
        0.222,
        '#b4d6c7',
      )
      fill(u, v, width, 0.39)
    }
    return {
      point,
      xyz,
      rect,
      box,
      plane,
      sign,
      col,
      rod,
      fill,
      archway,
      block,
      panes,
      stairs,
      roof,
      cornice,
      trees,
      lamp,
      plaza,
      forecourt,
      doors,
      hedge,
      seat,
      way,
    }
  }
  // Physical two-row directional signs. The same local coordinates are
  // used for the labels and the click test. No per-frame picking is needed.
  function signposts(ctx, items, lift = 0) {
    const { B, world } = ctx
    const cast = new Campus.T.Raycaster()
    const half = 1.78,
      top = 2.355 + lift,
      gap = 0.65,
      depth = 0.142
    const panels = items.map(([x, z, a, rows]) => {
      const b = bay(ctx, x, z, a)
      const blue = 0x15464a,
        gold = 0xe9c785
      B.layer('solid', 368)
      for (const u of [-1.516, 1.516]) {
        b.box(u, 1.312 + lift / 2, -0.086, 0.125, 2.634 + lift, 0.127, 0x374949, 26)
        b.box(u, 0.182, -0.086, 0.25, 0.34, 0.284, 0x827e70, 14)
      }
      b.box(0, 2.706 + lift, 0, 3.641, 0.079, 0.28, gold, 26)
      b.fill(0, 0, 3.568, 0.329)
      rows.forEach(([, text, dir], i) => {
        const h = top - i * gap
        b.box(0, h, 0, half * 2, 0.629, 0.245, blue, 26)
        b.sign(
          text,
          0,
          h,
          depth,
          Math.min(2.35, text.length * 0.319),
          0.414,
          '#fffaea',
          '',
          0,
          'sans',
        )
        const x = dir < 0 ? -1.413 : 1.413
        const vec = (u, v) => [
          x + u * Math.cos(dir) + v * Math.sin(dir),
          h - u * Math.sin(dir) + v * Math.cos(dir),
          depth + 0.01,
        ]
        for (const s of [-1, 1]) b.rod(vec(s * 0.114, -0.032), vec(0, 0.092), 0.025, gold, 98)
        b.rod(vec(0, -0.144), vec(0, 0.104), 0.026, gold, 98)
      })
      b.box(0, 1.18 + lift, -0.036, 2.082, 0.299, 0.13, 0x2b3a37, 26)
      b.sign('点击地名看地图', 0, 1.18 + lift, 0.051, 1.59, 0.254, '#f6d594', '', 0, 'sans')
      B.layer()
      return { x, z, c: Math.cos(a), s: Math.sin(a), rows }
    })
    const previous = world.readBoard
    world.readBoard = (u, v, field) => {
      cast.setFromCamera(new Campus.T.Vector2(u, v), world.cam)
      const { origin: p, direction: d } = cast.ray
      let stop = null,
        best = 24
      for (const { x, z, c, s, rows } of panels) {
        const f = d.x * s - d.z * c
        if (f < 0.118) continue
        const dx = p.x - x,
          dz = p.z - z,
          t = (dz * c - dx * s - depth) / f
        if (t < 0.01 || t >= best) continue
        const side = (dx + t * d.x) * c + (dz + t * d.z) * s
        if (Math.abs(side) > half + 0.03) continue
        const i = Math.round((top - p.y - t * d.y) / gap)
        if (!rows[i]) continue
        let clear = true
        for (let k = 0.38; k < t - 1.14; k += 0.28) {
          const land = field.at(p.x + d.x * k, p.z + d.z * k)
          if (land < 7 || (land > 12 && land < 22)) {
            clear = false
            break
          }
        }
        if (clear) {
          best = t
          stop = rows[i][0]
        }
      }
      return stop ?? previous?.(u, v, field)
    }
  }

  // The gate's local positive z points into campus, so the name must
  // also be readable by a walker coming from the opposite side.
  function sideGate(ctx, x, z, a, name, w = 11.36, scale = 1) {
    const b = bay(ctx, x, z, a),
      { B, site } = ctx
    const sh = site.key === 's',
      stone = sh ? 0xe2d5bf : 0xd2c6ad,
      dark = 0x424e4e,
      band = 0x958878,
      paint = sh ? 0x234b79 : 0x174944,
      edge = w * 0.5,
      h = scale * 3.722
    B.layer('solid', 490)
    for (const s of [-1, 1]) {
      const u = edge * s
      b.box(u, h * 0.5, 0, 1.37, h, 1.397, stone, 14)
      b.box(u, 0.337, 0, 1.547, 0.572, 1.61, band, 14)
      b.box(u, h - 0.182, 0, 1.567, 0.273, 1.568, band, 14)
      b.box(u, h + 0.041, 0, 1.861, 0.207, 1.881, stone)
      b.fill(u, 0, 1.536, 1.602)
      for (let i = 1; i < 7; i++) b.box(u, 0.134 + (h * i) / 7, 0, 1.388, 0.029, 1.41, 0xb2a694)
      b.col(u, 0, h + 0.146, h + 0.37, 0.29, dark, 26)
      for (let k = -3; k < 4; k++) {
        const r = (t) => Math.max(0.024, 0.346 * Math.cos((t * PI) / 7))
        b.col(
          u,
          0,
          h + 0.414 + (k + 3) * 0.089,
          h + 0.414 + (k + 4) * 0.089,
          r(k - 0.5),
          0xfff4d5,
          98,
          r(k + 0.5),
          12,
        )
      }
      b.box(u, 2.142, 0.777, 0.823, 2.227, 0.152, paint)
      b.box(u, 2.142, -0.777, 0.823, 2.227, 0.152, paint)
      for (const [i, ch] of Array.from(name).entries()) {
        const size = name.length === 3 ? 0.559 : 0.648
        const y = 2.144 - (i - (name.length - 1) * 0.5) * size
        for (const face of [-1, 1])
          b.sign(ch, u, y, face * 0.883, size * 0.85, size * 0.87, '#ffebbf', '', face > 0 ? 0 : PI)
      }
      // A short folded section of rail leaves both the traffic lane and
      // a person-sized space to the side of the gate clear.
      const len = Math.min(1.639, w * 0.117),
        c = u - s * (0.758 + len * 0.5)
      b.box(c, 0.378, 0, len, 0.115, 0.429, dark, 26)
      b.box(c, 1.377, 0, len, 0.141, 0.331, dark, 26)
      b.fill(c, 0, len, 0.569)
      for (let j = 0; j < 5; j++) {
        const v = c + len * (j / 5 - 0.5)
        for (const t of [-1, 1])
          b.rod([v, 0.327, 0.121 * t], [v + len / 5, 1.38, -0.121 * t], 0.047, 0x8d9999)
      }
      const side = u + 2.682 * s
      b.box(side, 1.26, 0, 4.099, 2.361, 1.073, stone, 14)
      b.box(side, 0.354, 0, 4.162, 0.52, 1.272, band)
      b.box(side, 2.483, 0, 4.264, 0.177, 1.237, band)
      for (const t of [-1, 1]) {
        b.sign(site.campus, side, 1.701, 0.575 * t, 3.237, 0.597, '#313e45', '', t > 0 ? 0 : PI)
        b.sign(
          site.area,
          side,
          1.036,
          0.581 * t,
          1.49,
          0.351,
          '#675442',
          '',
          t > 0 ? 0 : PI,
          'sans',
        )
      }
      b.fill(side, 0, 4.123, 1.301)
      if (w > 9.25) {
        b.plane(s * 2.39, 0.166, 4.66, 0.124, 7.226, 0xf0ead3)
        const off = 2.78 * s
        for (let i = 0; i < 3; i++) b.plane(off, 0.169, 3.64 + 1.47 * i, 0.343, 0.719, 0xefe6ce, 14)
      }
    }
    b.plane(0, 0.166, 2.762, w - 3.987, 0.266, 0xffedb1)
    for (let k = -1; k <= 1; k++) b.plane(0, 0.167, 5.329 + k * 1.793, 0.128, 0.945, 0xffe7b2)
    B.layer()
  }

  // Re-use the very same centre line and width as the bridge deck. The
  // handrails in town.js continue through these piers on the exact axis.
  function bridgeEdges(ctx, ids) {
    const { B } = ctx
    B.layer('solid', 442)
    for (const [id, , w, bridge, a] of ctx.db.roads) {
      if (!bridge || !ids.includes(id)) continue
      edges(
        a,
        (x, z, u, v, l) => {
          const b = bay(ctx, x, z, Math.atan2(v, u)),
            n = Math.max(2, Math.round(l / 3.075)),
            side = w * 0.5 + 0.11
          for (const s of [-1, 1]) {
            const z = s * side
            b.box(l * 0.5, 0.214, z, l, 0.337, 0.262, 0xb8b4a5, 14)
            b.box(l * 0.5, 1.213, z, l, 0.116, 0.183, 0xd9d4c2, 14)
            b.fill(l * 0.5, z, l, 0.192, 'building', 0.038)
            for (let i = 0; i <= n; i++) {
              const t = (l * i) / n
              const end = i === 0 || i === n
              const thick = end ? 0.385 : 0.254
              b.box(t, 0.694, z, thick, 1.267, thick, 0xd9d4c7, 14)
              b.box(t, 1.337, z, thick + 0.084, 0.131, thick + 0.084, 0xf1e9d6)
              if (end) b.box(t, 1.497, z, 0.264, 0.213, 0.265, 0xffe7bb, 98)
              if (i === n) continue
              for (let k = 0; k < 3; k++) {
                const u = t + (l / n) * (0.25 + 0.25 * k)
                b.box(u, 0.768, z, 0.063, 0.757, 0.053, 0x475451, 26)
              }
            }
          }
          if (w > 6) {
            for (let i = 0; i < n; i++)
              b.plane(((i + 0.5) * l) / n, 0.161, 0, 1.742, 0.093, 0xffd889)
          }
        },
        false,
      )
    }
    B.layer()
  }

  // Full-sized and five-a-side grounds use different markings. Only the track
  // variant gets a spectator stand. Net detail is drawn in the surface shader.
  function football(ctx, x, z, angle, w, d, small = false) {
    const { B } = ctx,
      b = bay(ctx, x, z, angle),
      white = 0xfff4dc
    const half = d / 2,
      post = small ? 1.55 : 3.66,
      depth = small ? 1.16 : 1.92,
      top = small ? 2.18 : 2.65
    b.fill(0, 0, w, d, 'paved', 0)
    const marks = (u, v, l, h) => b.plane(u, 0.222, v, l, h, white)
    const touch = small ? 0.092 : 0.135,
      bands = small ? 10 : 16
    for (let j = 0; j < bands; j++) {
      b.plane(
        0,
        0.192,
        ((j + 0.5) * d) / bands - half,
        w,
        d / bands,
        j % 2 ? 0x4a8842 : 0x609340,
        66,
      )
    }
    marks(0, 0, w, touch)
    const arc = (points) =>
      B.line(
        points.flatMap(([u, v]) => b.point(u, v)),
        0.225,
        touch,
        white,
      )
    const radius = small ? 3 : 9.15
    B.line(ring(x, z, radius, radius, small ? 30 : 48), 0.225, touch, white, 0, true)
    marks(0, 0, 0.25, 0.25)
    for (const side of [-1, 1]) {
      const end = side * half,
        back = side * (half + depth)
      marks((side * w) / 2, 0, touch, d)
      marks(0, end, w, touch)
      marks(0, end - side * (small ? 6 : 11), 0.246, 0.246)
      if (small) {
        marks(0, end - side * 6, 2 * post, touch)
        for (const q of [-1, 1])
          arc(
            Array.from({ length: 13 }, (_, i) => {
              const a = (i * PI) / 24
              return [q * (post + 6 * Math.cos(a)), end - side * 6 * Math.sin(a)]
            }),
          )
      } else {
        for (let [l, c] of [
          [5.5, 18.31],
          [16.5, 40.31],
        ]) {
          marks(0, end - side * l, c, touch)
          for (const q of [-1, 1]) marks((q * c) / 2, end - (side * l) / 2, touch, l)
        }
        const span = Math.acos(5.5 / 9.15)
        arc(
          Array.from({ length: 17 }, (_, i) => {
            const a = span * (i / 8 - 1)
            return [9.15 * Math.sin(a), end - side * (11 + 9.15 * Math.cos(a))]
          }),
        )
      }
      for (let q of [-1, 1]) {
        const u = q * post
        b.box(u, (top + 0.18) * 0.5, end, 0.11, top - 0.18, 0.115, white, 26)
        b.rod([u, top, end], [u, 0.2, back], 0.05, white, 26, 6)
        b.box(u, 0.245, (back + end) / 2, 0.068, 0.071, depth, white, 26)
        B.quad(
          b.xyz(u, 0.2, back),
          b.xyz(u, 0.2, end),
          b.xyz(u, top, end),
          b.xyz(u, top, end),
          white,
          116,
          Math.round(depth * 8),
          16,
        )
        b.fill(u, end, 0.16, 0.16, 'building', 0.06)
      }
      b.box(0, top, end, post * 2 + 0.11, 0.11, 0.12, white, 26)
      B.quad(
        b.xyz(-post, 0.2, back),
        b.xyz(post, 0.2, back),
        b.xyz(post, top, end),
        b.xyz(-post, top, end),
        0xdbe8cb,
        116,
        Math.round(post * 16),
        18,
      )
    }
  }
  function stadium(ctx, x, z, angle, r = 42, span = 83, stands = 0) {
    const { B, F } = ctx,
      b = bay(ctx, x, z, angle),
      red = 0xba4b3e,
      white = 0xfff4da
    function outline(radius) {
      const p = []
      for (let j = 0; j < 2; j++) {
        for (let i = 0; i <= 32; i++) {
          const a = (j + i / 32) * PI
          p.push(...b.point(Math.cos(a) * radius, (j ? -0.5 : 0.5) * span + Math.sin(a) * radius))
        }
      }
      return p
    }
    F.fill([outline(r + 1.8)], 'paved')
    B.poly([outline(r + 0.6)], 0.162, red, 33)
    B.poly([outline(r - 8.4)], 0.176, 0x5f8e47, 66)
    for (let i = 0; i <= 7; i++) B.line(outline(r - i * 1.18), 0.199, 0.081, white, 0, true)
    for (const side of [-1, 1]) {
      b.plane(side * (r - 4), 0.207, span * side * 0.39, 8.13, 0.106, white)
      for (let i = 0; i < 7; i++)
        b.plane(
          side * (r - 0.56 - i * 1.18),
          0.209,
          side * (span * 0.43 - i * 1.4),
          1.02,
          0.102,
          white,
        )
      for (const k of [-1, 1]) {
        let u = (r + 5) * side,
          v = (span * 0.58 + 4) * k
        b.col(u, v, 0.15, 15, 0.18, 0x6a7676, 26, 0.1, 7)
        b.box(u, 15, v, 3.27, 1.22, 0.31, 0x6e7474, 26)
        for (let j = -2; j <= 2; j++)
          for (let m of [-0.27, 0.27])
            b.box(u + j * 0.61, 15 + m, v - k * 0.19, 0.51, 0.46, 0.106, 0xfff0d2, 98)
        b.fill(u, v, 0.53, 0.53)
      }
    }
    football(ctx, x, z, angle, Math.min(63, 2 * r - 22), Math.min(101, span + 18))
    if (stands) {
      let s = Math.sign(stands),
        mid = Math.abs(stands)
      const a = bay(ctx, ...b.point(s * mid, 0), angle + (s * PI) / 2)
      const n = 9
      a.fill(0, 0, 71, 13)
      for (let i = 0; i < n; i++) {
        a.box(0, 0.32 + i * 0.32, 6 - i * 1.35, 71, 0.74 + 0.64 * i, 1.37, 0xbab5ab, 14)
        for (let j = -2; j <= 2; j++)
          a.box(
            j * 13.78,
            1.02 + i * 0.64,
            6 - i * 1.35,
            12,
            0.53,
            0.7,
            (j + i) % 3 ? 0x7c9fa2 : 0xe1e1da,
            26,
          )
      }
      for (let i = -3; i <= 3; i++) {
        a.box(i * 11.2, 5, -6, 0.43, 10.5, 0.63, alabaster)
        a.rod([i * 11.2, 6, -5.9], [i * 11.2, 10, 5], 0.12, alabaster)
      }
      a.box(0, 10.37, -0.4, 73, 0.45, 14.9, 0xd1d2c5, 26)
      a.box(0, 9.91, 6.9, 73, 0.83, 0.33, 0x485c5c, 26)
      a.sign(window.site.campus, 0, 9.91, 7.09, 10.4, 0.76, '#fff8ea')
    }
  }
  function hardcourt(ctx, x, z, angle, cols, rows, tennis = false) {
    const b = bay(ctx, x, z, angle),
      white = 0xffffff
    const w = cols * 18,
      d = rows * 32
    b.plane(0, 0.176, 0, w, d, tennis ? 0x548476 : 0xab5348, 33)
    b.fill(0, 0, w, d, 'paved')
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const u = (i + 0.5) * 18 - w / 2,
          v = (j + 0.5) * 32 - d / 2
        b.plane(u, 0.188, v, 14.8, 27.47, tennis ? 0x3c7194 : 0x396e8b, 33)
        for (let t of [-1, 1]) {
          b.plane(u + 7.38 * t, 0.2, v, 0.086, 27.5, white)
          b.plane(u, 0.2, v + 13.72 * t, 14.8, 0.09, white)
          if (tennis) {
            b.plane(u + 5.6 * t, 0.2, v, 0.084, 27.5, white)
            b.plane(u, 0.2, v + t * 6.8, 11.2, 0.073, white)
            b.col(u + t * 7.36, v, 0.19, 1.31, 0.072, slate, 26)
            if (t === 1) {
              ctx.B.quad(
                b.xyz(u - 7.35, 0.21, v),
                b.xyz(u + 7.35, 0.21, v),
                b.xyz(u + 7.35, 1.2, v),
                b.xyz(u - 7.35, 1.2, v),
                0x3e5052,
                116,
                116,
                10,
              )
              b.box(u, 1.23, v, 14.73, 0.072, 0.053, white, 26)
            }
          } else {
            b.plane(u, 0.203, v + t * 10.94, 4.76, 5.54, 0xac665a, 33)
            b.fill(u, v + t * 14.43, 0.46, 0.46)
            b.col(u, v + t * 14.43, 0.12, 3.56, 0.088, slate, 26)
            b.box(u, 3.51, v + t * 12.5, 1.83, 1.04, 0.13, 0xfff6e5, 14)
            b.box(u, 3.32, v + t * 13.55, 0.11, 0.11, 2, slate, 26)
            ctx.B.line(
              ring(...b.point(u, v + t * 12.2), 0.274, 0.274, 12),
              3.15,
              0.054,
              0xf07f3a,
              26,
              true,
              0.058,
            )
          }
        }
        b.plane(u, 0.204, v, 14.8, 0.097, white)
        if (!tennis) ctx.B.line(ring(...b.point(u, v), 1.8, 1.8, 24), 0.208, 0.094, white, 0, true)
      }
  }
  function roadDetails(ctx) {
    const { B, F, G, db, site, S } = ctx,
      seed = rng(1703),
      hot = new Set()
    const [l, n, r, b] = site.range
    const occupied = (x, z) => Math.floor(x / 18) * 8192 + Math.floor(z / 18)
    B.layer('solid', 335)
    for (const [id, kind, w, crossing, v] of db.roads) {
      if (kind === 'canal' || w < 3.2 || crossing || w > 20) continue
      edges(
        v,
        (x, z, u, t, len) => {
          const a = Math.atan2(t, u)
          for (let i = 6 + seed() * 5; i < len - 1; i += 8 + seed() * 2)
            for (const side of [-1, 1]) {
              const d = side * (w * 0.5 + 1.94 + seed() * 0.8)
              const p = x + u * i - t * d,
                q = z + t * i + u * d
              if (
                p < l ||
                p > r ||
                q < n ||
                q > b ||
                F.at(p, q) !== 32 ||
                !F.allows(p, q, 1.07) ||
                S.open(p, q)
              )
                continue
              const key = occupied(p, q),
                [dist, head] = G.proximity(p, q)
              if (!hot.has(key) && side === 1 && head > 8 && seed() > 0.25) {
                streetLight(B, p, q, false, a - PI / 2, 6.45)
                F.stump(p, q, 0.61)
                hot.add(key)
              } else if (dist < 36 && i > 14 && side === -1 && seed() < 0.097) {
                bench(B, p, q, a)
                F.stump(p, q, 1.1)
              } else {
                const j = G.trees.length
                G.add(
                  p,
                  q,
                  9.2 + 5 * seed(),
                  site.key === 's' && seed() > 0.5 ? 2 : seed() < 0.76 ? 0 : 6,
                )
                if (G.trees[j]) G.trees[j].avenue = true
              }
            }
        },
        false,
      )
    }
    B.layer()
  }
  function facade(ctx, id, out, h, n, color, type = 100, bays = 3.71) {
    const { B } = ctx
    B.layer('solid', 1480)
    B.band(out, -0.21, h, color, type, bays, n)
    B.poly(out, h, tint(color, 0.64), 25)
    for (let loop of out) {
      B.line(loop, h - 0.04, 0.68, 0xe3dfd3, 1, true, 0.74)
      B.line(loop, 0.42, 0.25, 0x969187, 14, true, 0.87)
      if (loop.length < 160) {
        B.layer('solid', 585)
        for (let j = 1; j < n; j++)
          B.line(loop, (h * j) / n, 0.52, j % 2 ? 0xccbfaa : 0xded5c7, 1, true, 0.233)
      }
    }
    B.layer()
    return true
  }
  // A bounding-box reject avoids repeated trigonometry for every tree.
  function plantReserves(rows) {
    const boxes = rows.map(([x, z, w, h, a = 0]) => {
      const c = Math.cos(a),
        s = Math.sin(a)
      return {
        x,
        z,
        u: w * 0.5,
        v: h * 0.5,
        c,
        s,
        rx: (Math.abs(c) * w + Math.abs(s) * h) * 0.5,
        rz: (Math.abs(c) * h + Math.abs(s) * w) * 0.5,
      }
    })
    return (x, z) => {
      for (const b of boxes) {
        const i = x - b.x,
          j = z - b.z
        if (Math.abs(i) > b.rx || Math.abs(j) > b.rz) continue
        if (Math.abs(b.c * i + b.s * j) < b.u && Math.abs(b.c * j - b.s * i) < b.v) return true
      }
      return false
    }
  }
  function compose(model) {
    const skip = new Set(model.skip || [])
    Campus.districtDoors?.(model, window.site)
    model.skipBlock = (id) => skip.has(id)
    model.skipGround = new Set(model.skipGround || [])
    model.open = plantReserves(model.clear || [])
    if (model.entryLanes) window.site.entryLane = plantReserves(model.entryLanes)
    model.alongRoads = roadDetails
    model.cues = window.site.cues
    window.loadCampus = (world, site, report) => Campus.build(world, site, report, model)
  }
  Object.assign(Campus, {
    bay,
    signposts,
    stadium,
    football,
    hardcourt,
    facade,
    compose,
    sideGate,
    bridgeEdges,
  })
})()
