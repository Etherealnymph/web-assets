/* Zijingang central library. Door axes and the distance between them are
 * shared with the outdoor model. The two courts and the offset stairs
 * connect illustrative bays based on the university's opening photos. */
;(() => {
  'use strict'
  const { PI, T, Ground, canvas, vec, tint, rng, clamp } = Campus
  const east = 11.72,
    west = east - 106.664,
    side = 15.66,
    half = 10.38
  const a = -15.89,
    b = -66.74,
    gallery = -39.34,
    ceiling = 14.12,
    rise = 4.692
  const bounds = [-side - 0.62, west - 0.67, side + 0.62, east + 0.68]
  const ivory = 0xebe4d7,
    apricot = 0xc69e81,
    honey = 0xc58e63,
    chestnut = 0x854b30,
    earth = 0x472e24,
    paper = 0xfaf3e7,
    stone = 0x948379,
    floor = 0xbbaea3,
    tile = 0x6f5549,
    bronze = 0xa38154,
    frame = 0x494341,
    steel = 0x363137,
    linen = 0xdad8cf,
    jade = 0x26595f,
    dull = 0x3a4d50,
    light = 0xfff2d7
  const sides = [-1, 1]

  function main(H, B, lower) {
    const random = rng(20231118)
    const upper = new Ground(bounds, 16),
      stacks = new Ground(bounds, 16)
    const floors = [lower, upper, stacks],
      books = [],
      panes = [],
      ramps = []
    const box = (...args) => B.box(...args)
    const label = (txt, x, y, z, w, h, angle = 0, c = '#fff0cf', bg = '', font = 'sans') =>
      B.sign(txt, x, y, z, w, h, angle, c, bg, font)
    const wire = (p, q, r, col = steel, id = 0, n = 6) =>
      B.tube(vec(...p), vec(...q), r, col, id, n, r, false)
    function span(x1, x2, z1, z2, y, h, c, id = 0) {
      box((x1 + x2) / 2, y, (z1 + z2) / 2, x2 - x1, h, z2 - z1, c, id)
    }
    function fill(f, x1, x2, z1, z2, kind = 'paved') {
      f.rect((x1 + x2) / 2, (z1 + z2) / 2, x2 - x1, z2 - z1, kind)
    }
    // The regular small classroom contact atlas covers only 21 × 20 m.
    // Reuse its storage as three 341 px strips, one for each active floor.
    // Blend the diffuse and contact components once, when the hall opens.
    const { contact, finishContacts } = H.contactMap(floors, 9.36, 1024 / 6, 1024 - 12.42 * 9.36, [
      [7, 0.59],
      [2, 0.46],
      [0.52, 0.24],
    ])
    function block(f, x, z, w, d) {
      f.rect(x, z, w, d, 'building')
      contact(f, x, z, w, d)
    }
    function pane(x, y, z, w, h, angle = 0) {
      panes.push(
        new T.Matrix4()
          .makeRotationY(-angle)
          .scale(vec(w, h, 1))
          .setPosition(x, y, z),
      )
    }
    function deck(f, x1, x2, z1, z2, tint = ivory, id = 230) {
      const y = floors.indexOf(f) * rise
      fill(f, x1, x2, z1, z2)
      span(x1, x2, z1, z2, y - 0.156, 0.312, tint, id)
      if (y) span(x1, x2, z1, z2, y - 0.337, 0.056, linen)
    }
    function fence(f, x1, z1, x2, z2, wood = false) {
      const x = (x1 + x2) / 2,
        z = (z1 + z2) / 2,
        y = floors.indexOf(f) * rise
      const w = Math.hypot(x2 - x1, z2 - z1),
        dir = Math.atan2(z2 - z1, x2 - x1)
      block(f, x, z, Math.abs(x2 - x1) + 0.134, Math.abs(z2 - z1) + 0.134)
      if (wood) box(x, y + 0.493, z, w, 0.986, 0.163, apricot, 233, dir)
      else {
        pane(x, y + 0.521, z, w, 0.938, dir)
        const n = Math.ceil(w / 1.54)
        for (let k = 0; k <= n; k++)
          box(
            x1 + (k * (x2 - x1)) / n,
            y + 0.508,
            z1 + (k * (z2 - z1)) / n,
            0.046,
            1.022,
            0.046,
            frame,
            207,
          )
      }
      box(x, y + 0.058, z, w, 0.119, 0.174, honey, 203, dir)
      box(x, y + 1.054, z, w, 0.083, 0.158, wood ? chestnut : frame, 203, dir)
      box(x, y - 0.178, z, w + 0.041, 0.337, 0.149, honey, 203, dir)
    }
    function pot(x, y, z, s, red = false, f = null) {
      if (f) block(f, x, z, 0.54 * s, 0.54 * s)
      B.col(x, z, y, y + 0.401 * s, 0.147 * s, ivory, 202, 8, 0.221 * s)
      B.col(x, z, y + 0.394 * s, y + 0.424 * s, 0.223 * s, earth, 0, 8)
      for (let i = 0; i < 10; i++) {
        const t = 2.4 * i,
          dx = 0.37 * Math.cos(t) * s,
          dz = 0.37 * Math.sin(t) * s
        const tip = vec(x + dx, y + (0.498 + random() * 0.39) * s, z + dz)
        const mid = vec(x + 0.62 * dx, y + (0.744 + random() * 0.196) * s, z + 0.62 * dz)
        const c = tint(i % 3 ? 0x427248 : 0x769646, 0.74 + random() * 0.54)
        B.tube(vec(x, y + 0.405 * s, z), mid, 0.021 * s, c, 0, 4, 0.077 * s, false)
        B.tube(mid, tip, 0.076 * s, c, 0, 4, 0.003, false)
        if (red && i % 3 === 0)
          B.ball(mid.x, mid.y + 0.03, mid.z, 0.069 * s, 0.04 * s, 0.062 * s, 0xb23b2f, 0, 5, 3)
      }
    }
    function lamps(x, z, y, top, n, r = 1.7) {
      for (let j = 0; j < n; j++) {
        const t = j * 2.401,
          arm = (0.45 + random() * 0.65) * r
        const u = x + Math.cos(t) * arm,
          v = z + Math.sin(t) * arm
        const h = y + (top - y - 0.612) * (0.18 + (0.74 * (j + 0.5)) / n)
        const d = 0.139 + random() * 0.124
        wire([u, h, v], [u, top, v], 0.009, bronze)
        B.col(u, v, h + d * 0.79, h + d + 0.07, d * 0.29, bronze, 207, 8)
        B.ball(u, h, v, d, d, d, 0xda9856, 232, 13, 8)
        B.ball(
          u - d * 0.68,
          h + d * 0.344,
          v + d * 0.64,
          d * 0.262,
          d * 0.271,
          d * 0.234,
          light,
          214,
          6,
          4,
        )
      }
    }

    // The panelled wells around the stair flights work as guard rails.
    // Walkable collision layers overlap only within their paired flights.
    function stairs(f, x, foot, top, w, grand = false) {
      const i = floors.indexOf(f),
        higher = floors[i + 1],
        base = i * rise
      const s = Math.sign(top - foot),
        depth = Math.abs(top - foot)
      const n = 30,
        gap = 1.67,
        tread = (depth - gap) / n,
        run = (tread * n) / 2
      const along = (l) => foot + l * s
      const flight = {
        x,
        w,
        foot,
        top,
        s,
        base,
        f,
        higher,
        t: (z) => {
          const d = clamp((z - foot) * s, 0, depth)
          return (Math.min(d, run) + Math.max(0, d - run - gap)) / (depth - gap)
        },
      }
      ramps.push(flight)
      // The lower plane meets the foot, the next storey meets the top.
      // Re-use the same side walls on both floors during a crossing.
      for (const p of [f, higher]) {
        fill(p, x - w / 2, x + w / 2, Math.min(foot, top), Math.max(foot, top))
        for (const side of sides)
          block(p, x + (side * w) / 2, (foot + top) / 2, 0.176, depth + 0.075)
      }
      block(f, x, top + 0.134 * s, w, 0.339)
      block(higher, x, foot - 0.111 * s, w, 0.259)
      const step = rise / n
      const slab = (start, d, h, col) => {
        const z = along(start + d / 2)
        box(x, base + h / 2, z, w, h, d + 0.009, col, 230)
        box(x, base + h - 0.018, z - s * (d / 2 - 0.027), w, 0.036, 0.064, 0xead9bc)
      }
      for (let j = 0; j < n; j++) {
        const l = j * tread + (j >= n / 2 ? gap : 0)
        slab(l, tread, (j + 1) * step, stone)
        if (j === n / 2 - 1) slab(l + tread, gap, rise / 2, stone)
        if (grand && j % 4 === 2)
          pot(x + 0.197, (j + 1) * step, along(l + tread * 0.5), 0.948, j % 8 === 2)
      }
      for (const side of sides) {
        const u = x + (side * w) / 2
        // The oak parapet follows two unbroken rakes with a level
        // section in between. Only the stone treads have a sawtooth.
        for (const [p, h] of [
          [0, 0],
          [depth, rise],
        ]) {
          const v = along(p)
          B.quad(
            [u - 0.094, base, v],
            [u + 0.094, base, v],
            [u + 0.094, base + h + 1.113, v],
            [u - 0.094, base + h + 1.113, v],
            apricot,
            233,
          )
        }
        for (const [p, q, h, k] of [
          [0, run, 0, rise / 2],
          [run, run + gap, rise / 2, rise / 2],
          [run + gap, depth, rise / 2, rise],
        ]) {
          const l = along(p),
            r = along(q)
          const near = (d, y) => [u + d * 0.094, base + y, l]
          const far = (d, y) => [u + d * 0.094, base + y, r]
          for (const d of sides)
            B.quad(near(d, 0), far(d, 0), far(d, k + 1.113), near(d, h + 1.113), apricot, 233)
          B.quad(
            near(-1, h + 1.113),
            near(1, h + 1.113),
            far(1, k + 1.113),
            far(-1, k + 1.113),
            honey,
            203,
          )
          wire(
            [u, base + h + 1.108, along(p)],
            [u, base + k + 1.108, along(q)],
            0.091,
            grand ? honey : chestnut,
            203,
            5,
          )
          wire(
            [u - side * 0.112, base + h + 0.953, along(p)],
            [u - side * 0.112, base + k + 0.953, along(q)],
            0.039,
            light,
            214,
          )
          if (grand) wire([x, h + 1.025, along(p)], [x, k + 1.025, along(q)], 0.047, steel)
        }
      }
      if (grand) {
        block(f, x, (foot + top) / 2, 0.128, depth)
        block(higher, x, (foot + top) / 2, 0.128, depth)
        for (let j = 0; j <= n; j += 3) {
          const z = along(tread * j + (j >= n / 2 ? gap : 0))
          B.col(x, z, j * step, j * step + 1.026, 0.033, steel, 0, 6)
        }
      }
      box(x, base + rise * 0.498, top + 0.135 * s, w, rise * 0.996, 0.277, honey, 233)
      const angle = s < 0 ? PI : 0
      label(
        i === 0 ? '1F   借还大厅   ↓' : '2F   求知荐读区   ↓',
        x,
        base + rise - 0.758,
        top + 0.289 * s,
        2.629,
        0.386,
        angle,
        '#52341f',
      )
    }
    function connect() {
      const at = ({ x, z }) =>
        ramps.find(
          (r) =>
            Math.abs(x - r.x) < r.w / 2 + 0.05 && (z - r.foot) * r.s > 0 && (r.top - z) * r.s > 0,
        )
      H.levels = {
        lower,
        upper,
        stacks,
        entry: lower,
        forHeight: (y) => floors[Math.round(y / rise)],
        at(p, f) {
          const r = at(p)
          return r && (r.f === f || r.higher === f) ? (r.t(p.z) < 0.5 ? r.f : r.higher) : f
        },
      }
      H.rise = (x, z) => {
        const r = at({ x, z })
        return r && (H.field === r.f || H.field === r.higher)
          ? r.base + rise * r.t(z)
          : rise * floors.indexOf(H.field)
      }
    }

    function structure() {
      deck(lower, -side, side, west, east, floor)
      for (const [f, z1, z2] of [
        [upper, b, a],
        [stacks, -61.61, gallery],
      ]) {
        const y = f === upper ? rise : 2 * rise
        deck(f, -side, side, z1, z2, f === upper ? 0xc7b5a4 : 0x646361)
        // Side balconies also make it possible to walk past the stairwells.
        for (const s of sides) {
          const e = half * s,
            x = ((half + side) * s) / 2
          for (const [m, n] of [
            [west + 4.8, z1],
            [z2, east - 4.8],
          ]) {
            deck(f, Math.min(s * side, e), Math.max(s * side, e), m, n)
            fence(f, e, m, e, n)
            fence(f, e, n === z1 ? m : n, s * side, n === z1 ? m : n)
            box(x, y - 0.376, (m + n) / 2, side - half, 0.04, n - m, linen)
            for (let j = m + 2.1; j < n - 1; j += 4.05)
              box(x, y - 0.436, j, 3.85, 0.077, 0.144, light, 201)
          }
        }
      }
      // Overlooks at the top of each flight. Glass infill along the open
      // sides and light timber on the landing facing the entrance.
      fence(upper, -half, a, 4.39, a, true)
      fence(upper, 9.93, a, half, a, true)
      fence(upper, -half, b, -9.51, b, true)
      fence(upper, -5.29, b, half, b, true)
      fence(stacks, -half, gallery, -9.52, gallery)
      fence(stacks, -5.48, gallery, half, gallery)
      fence(stacks, -half, -61.61, half, -61.61)
      for (const s of sides) {
        const x = s * side
        box(x, ceiling / 2, (east + west) / 2, 0.248, ceiling, east - west, ivory)
        for (let i = 0; i < 3; i++) {
          const y = i * rise
          for (let j = 0; j < 19; j++) {
            const z = -89.73 + 5.4 * j
            box(x - 0.159 * s, y + 2.17, z, 0.16, 4.34, 5.31, apricot, 233)
            box(x - 0.263 * s, y + 2.125, z, 0.091, 3.69, 3.143, dull)
            for (const a of sides) {
              box(
                x - 0.336 * s,
                y + 2.123,
                z + a * 0.749,
                0.081,
                3.491,
                1.399,
                i ? 0xb0b9b5 : 0x869a9b,
                207,
              )
              box(x - 0.409 * s, y + 3.51, z + a * 0.749, 0.047, 0.751, 1.38, linen)
            }
            box(x - 0.39 * s, y + 3.078, z, 0.074, 0.067, 3.084, frame)
            box(x - 0.345 * s, y + 0.18, z, 0.161, 0.287, 5.39, tile)
          }
        }
        box(s * 3.63, 0.004, (east + west) / 2, 0.264, 0.012, east - west, 0x705141, 230)
        box(s * 3.907, 0.004, (east + west) / 2, 0.053, 0.012, east - west, 0x795d42, 230)
        for (let j = 0; j < 19; j++) {
          const z = -92.43 + j * 5.4
          const u = (half + 0.301) * s
          box(u, ceiling / 2, z, 0.613, ceiling, 0.668, apricot, 233)
          for (const f of floors) {
            const y = floors.indexOf(f) * rise
            block(f, u, z, 0.771, 0.809)
            box(u, y + 0.121, z, 0.746, 0.242, 0.77, tile, 230)
            box(u, y + 3.772, z, 0.923, 0.391, 1.144, honey, 203)
            box(u, y + 4.05, z, 1.156, 0.226, 1.602, apricot, 233)
          }
        }
      }
      // Glazed short ends. The 1F centre lines correspond to the two
      // exterior portals. Keep the view across the lawn open from inside.
      for (const [z, s, n] of [
        [east, -1, '东'],
        [west, 1, '西'],
      ]) {
        const dir = s === 1 ? 0 : PI
        for (const q of sides) {
          box((q * (side + 6.1)) / 2, ceiling / 2, z, side - 6.1, ceiling, 0.258, apricot, 233)
          box(6.213 * q, 2.129, z + s * 0.164, 0.468, 4.255, 0.627, tile, 233)
          for (const x of [1.293, 2.815, 4.343, 5.828]) {
            box(x * q, 1.96, z, 0.092, 3.94, 0.197, frame, 207)
            if (x < 5) {
              box((x + 0.767) * q, 1.101, z + s * 0.07, 1.429, 0.111, 0.041, ivory)
              box((x + 0.767) * q, 0.09, z, 1.494, 0.201, 0.201, tile)
            }
          }
          box(1.452 * q, 1.206, z + s * 0.155, 0.039, 0.821, 0.039, bronze, 207)
        }
        pane(0, 1.967, z, 12.13, 3.931)
        box(0, 3.091, z, 12.3, 0.092, 0.198, frame)
        box(0, 3.594, z + s * 0.142, 4.027, 0.716, 0.194, earth, 203)
        label(n + ' 门    ·    出 口  ↑', 0, 3.596, z + s * 0.26, 3.506, 0.474, dir)
        box(0, 9.007, z, 12.229, 10.222, 0.297, ivory)
        for (let i = 0; i < 15; i++) {
          box((i - 7) * 0.735, 8.159, z + s * 0.205, 0.64, 6.783, 0.118, 0x819da1, 207)
          box((i - 7) * 0.735, 8.17, z + s * 0.271, 0.034, 6.86, 0.084, frame, 207)
        }
        const name = '浙 江 大 学    ·    图 书 馆 主 馆'
        label(name, 0, 12.777, z + s * 0.212, 9.638, 0.761, dir, '#69492e', '', 'serif')
        for (const q of sides) {
          pot(q * 5.264, 0, z + s * 1.263, 1.936, true, lower)
          for (let j = 0; j < 3; j++) {
            const u = (1.444 + j * 1.644) * q,
              v = z + 5.18 * s
            box(u, 0.534, v, 0.292, 1.068, 1.395, dull, 207)
            block(lower, u, v, 0.323, 1.408)
            box(u, 0.972, v, 0.306, 0.114, 1.431, 0xbfb7a6, 207)
            box(u, 1.047, v, 0.225, 0.039, 1.212, 0x69dedb, 213)
            box(u, 1.218, v - 0.356 * s, 0.064, 0.314, 0.061, frame)
            box(u, 1.389, v - 0.357 * s, 0.267, 0.373, 0.093, dull)
            box(u, 1.389, v - 0.357 * s, 0.221, 0.324, 0.103, 0x84c8d3, 213)
          }
        }
      }
      // Roof lights, stepped pilasters and a row of warm spotlights.
      box(0, ceiling + 0.123, (east + west) / 2, 2 * side + 0.4, 0.247, east - west + 0.34, ivory)
      for (let j = 0; j < 19; j++) {
        const z = -89.73 + j * 5.4
        for (let k = -1; k <= 1; k++) {
          const u = 5.952 * k
          box(u, ceiling - 0.085, z, 5.773, 0.153, 5.001, linen)
          box(u, ceiling - 0.189, z, 5.478, 0.09, 4.627, 0xcadceb, 231)
          box(u, ceiling - 0.238, z, 5.635, 0.104, 0.113, ivory)
        }
        box(0, ceiling - 0.365, z - 2.695, 21.16, 0.648, 0.443, honey, 203)
        for (let k = -3; k <= 3; k++) {
          const u = k * 2.954
          for (const q of sides) {
            B.col(u + 0.198 * q, z - 2.692, ceiling - 0.719, ceiling - 0.688, 0.074, light, 214, 6)
          }
        }
      }
      // A readable, unbroken route below both floors follows the floor inlay.
      for (const [y, start, end] of [
        [rise, b, a],
        [2 * rise, -61.61, gallery],
      ]) {
        for (let z = start + 2.377; z < end - 0.3; z += 5.4) {
          box(0, y - 0.422, z, 31, 0.184, 0.162, 0xb4a799)
          for (let k = -2; k <= 2; k++) {
            box(k * 5.4, y - 0.488, z, 4.188, 0.122, 0.203, ivory)
            box(k * 5.4, y - 0.563, z, 3.922, 0.034, 0.157, light, 201)
          }
        }
      }
      stairs(lower, 7.16, -3.108, a, 5.54, true)
      stairs(lower, -7.4, -79.65, b, 4.22)
      stairs(upper, -7.5, -26.55, gallery, 4.04)
      lamps(2.11, -75.364, 2.284, ceiling, 12, 3.89)
      lamps(-2.369, -32.961, rise + 1.788, ceiling, 9, 2.374)
      connect()
    }

    function table(f, x, z, small = false) {
      const y = rise * floors.indexOf(f),
        w = small ? 1.54 : 2.844
      box(x, y + 0.733, z, w, 0.082, 1.681, 0xd5b595, 203)
      block(f, x, z, w, 1.644)
      for (const s of sides) {
        const a = x + s * (w * 0.5 - 0.086)
        box(a, y + 0.358, z, 0.103, 0.716, 1.572, ivory)
        box(a, y + 1.176, z, 0.076, 0.881, 0.104, linen)
        box(a - s * 0.117, y + 0.843, z, 0.174, 0.136, 0.113, frame)
        box(a - s * 0.117, y + 0.843, z, 0.141, 0.091, 0.121, 0x7bb3bd, 213)
        for (const u of small ? [x] : [x - 0.664, x + 0.664]) {
          const v = z + s * 1.207
          books.push([u, z + 0.456 * s, y, s === 1 ? 0 : PI])
          for (const j of sides) {
            box(u + j * 0.225, y + 0.224, v, 0.059, 0.433, 0.405, chestnut, 203)
            box(u + j * 0.223, y + 0.574, v + s * 0.261, 0.048, 0.879, 0.057, earth, 203)
          }
          box(u, y + 0.436, v, 0.552, 0.128, 0.548, 0xad8b6e, 210)
          box(u, y + 0.797, v + s * 0.264, 0.551, 0.408, 0.113, 0xbba78d, 210)
          block(f, u, v, 0.555, 0.52)
        }
      }
      box(x, y + 1.594, z, w - 0.058, 0.124, 0.167, ivory)
      box(x, y + 1.525, z, w - 0.287, 0.024, 0.149, light, 201)
      box(x, y + 0.787, z, w - 0.341, 0.024, 0.121, 0xb9b5ac)
    }
    function bookcase(f, x, z, len, idx) {
      const y = floors.indexOf(f) * rise
      block(f, x, z, 0.794, len + 0.08)
      // White powder-coated shelves, raised end panels and labelled spines.
      box(x, y + 0.11, z, 0.72, 0.208, len, earth)
      box(x, y + 1.271, z, 0.054, 2.325, len, ivory)
      for (const s of sides) {
        const u = z + (len / 2 - 0.054) * s
        box(x, y + 1.228, u, 0.812, 2.443, 0.11, chestnut, 233)
        box(x, y + 1.767, u + s * 0.067, 0.641, 1.115, 0.051, honey, 233)
        box(x, y + 0.653, u + s * 0.067, 0.634, 0.866, 0.052, honey, 233)
        box(x, y + 2.43, u + 0.012 * s, 0.915, 0.079, 0.174, chestnut, 203)
        label(
          '中 文    ' + idx,
          x,
          y + 1.814,
          u + s * 0.109,
          0.498,
          0.144,
          s === 1 ? 0 : PI,
          '#71422c',
          '#faf1db',
        )
      }
      for (let j = 0; j < 6; j++) {
        const h = y + 0.191 + 0.391 * j
        box(x, h, z, 0.732, 0.052, len - 0.2, ivory)
        for (const q of sides) {
          const c = tint(q === 1 ? 0x8b6142 : 0x6b5445, 0.848 + random() * 0.344)
          box(x + 0.19 * q, h + 0.188, z, 0.309, 0.318, len - 0.296, c, 216)
        }
      }
      for (let u = z - len / 2 + 0.924; u < z + len / 2 - 0.12; u += 0.954)
        box(x, y + 1.221, u, 0.741, 2.398, 0.039, linen)
      box(x, y + 2.412, z, 0.853, 0.113, len - 0.08, honey, 203)
    }
    function terminal(x, z, text) {
      const top = 2.212
      box(x, top / 2, z, 1.218, top, 0.713, dull)
      box(x, 1.11, z + 0.348, 1.116, 2.185, 0.131, 0x305575)
      box(x, 1.398, z + 0.429, 0.807, 0.697, 0.066, frame)
      box(x, 1.398, z + 0.475, 0.716, 0.612, 0.041, 0x6daec3, 213)
      label(text, x, 1.936, z + 0.428, 0.908, 0.177)
      label('自 助 服 务', x, 1.458, z + 0.501, 0.59, 0.109, 0, '#f1f3ef')
      for (let j = 0; j < 3; j++)
        box(x, 1.319 - 0.053 * j, z + 0.505, 0.379 - 0.06 * j, 0.016, 0.015, paper, 201)
      box(x, 0.894, z + 0.437, 0.96, 0.126, 0.138, steel)
      box(x, 0.879, z + 0.559, 0.993, 0.061, 0.341, bronze, 207)
      block(lower, x, z, 1.267, 1.003)
    }
    function lockers(x, z) {
      // The kiosks show the layout of the equipment. Only the illustrated
      // campus books are interactive. There are no accounts or real loans.
      terminal(x - 3.437, z, '24h   还书机')
      terminal(x + 0.445, z, '预 约 取 书')
      for (const d of [-1.489, 2.399]) {
        const u = x + d
        box(u, 1.081, z, 2.647, 2.169, 0.761, frame)
        box(u, 1.084, z + 0.389, 2.59, 2.018, 0.069, 0x346076, 234)
        for (let i = -6; i <= 6; i++)
          box(u + 0.21 * i, 1.085, z + 0.434, 0.018, 2.081, 0.044, 0x799ba4, 207)
        for (let i = 0; i <= 5; i++) {
          const y = 0.081 + 0.407 * i
          box(u, y, z + 0.43, 2.618, 0.048, 0.127, dull, 207)
          if (i) {
            box(u, y - 0.043, z + 0.427, 2.589, 0.017, 0.039, 0x93d1db, 213)
            for (let j = -6; j < 6; j++)
              box(u + (j + 0.5) * 0.21, y - 0.072, z + 0.434, 0.103, 0.031, 0.03, 0x638799)
          }
        }
        block(lower, u, z, 2.677, 0.942)
      }
    }
    function desk(x, z) {
      box(x, 0.441, z, 5.883, 0.884, 1.072, honey, 233)
      box(x, 0.924, z, 6.015, 0.108, 1.165, ivory, 230)
      box(x, 0.154, z + 0.566, 5.816, 0.045, 0.053, light, 214)
      box(x, 0.633, z + 0.544, 4.571, 0.434, 0.038, chestnut, 203)
      label('图  书  借  还    /    咨  询', x, 0.639, z + 0.577, 3.644, 0.349)
      block(lower, x, z, 6.022, 1.171)
      for (const d of sides) {
        const u = x + d * 1.447
        box(u, 1.011, z, 0.309, 0.056, 0.287, steel, 207)
        box(u, 1.168, z, 0.071, 0.319, 0.086, steel)
        box(u, 1.352, z, 0.649, 0.397, 0.06, steel)
        box(u, 1.352, z + 0.036, 0.583, 0.326, 0.021, 0x5b939f, 213)
        box(u, 1.351, z - 0.037, 0.101, 0.055, 0.017, bronze)
      }
    }
    // Each displayed volume opens the corresponding, fully readable
    // two-page campus guide. The three drawings share a restrained palette.
    function selections(f, x, z, topics, exhibit = false) {
      const y = rise * floors.indexOf(f),
        w = exhibit ? 7.78 : 4.446,
        h = exhibit ? 3.789 : 2.231
      box(x, y + h / 2, z, w, h, 0.283, exhibit ? 0x812432 : honey, exhibit ? 0 : 203)
      box(x, y + 0.377, z + 0.169, w, 0.752, 0.698, exhibit ? 0x6e1922 : chestnut, 203)
      box(x, y + 0.78, z + 0.174, w + 0.053, 0.058, 0.728, bronze, 207)
      block(f, x, z + 0.161, w, 0.782)
      const title =
        f === stacks ? '人 文 社 科' : exhibit ? '启 真 湖 畔    /    沿 途 三 景' : '求 知 荐 读'
      label(
        title,
        x,
        y + h - 0.321,
        z + 0.161,
        exhibit ? 5.338 : 2.876,
        exhibit ? 0.457 : 0.366,
        0,
        '#ffe5a6',
        '',
        'serif',
      )
      label('点 封 面    ·    看 校 园 导 览', x, y + 0.42, z + 0.546, 2.79, 0.261)
      for (const [i, [stop, title, color]] of topics.entries()) {
        const u = x + (i - 1) * (exhibit ? 2.214 : 1.196)
        const page = canvas(254, 338),
          c = page.getContext('2d')
        c.fillStyle = color
        c.fillRect(0, 0, 254, 338)
        c.strokeStyle = '#ebd296'
        c.lineWidth = 1.58
        c.strokeRect(13, 13, 228, 312)
        c.font = 'bold 29px serif'
        c.fillStyle = '#fff0d4'
        c.fillText(title, 27, 67, 201)
        c.font = '15px sans-serif'
        c.fillText('紫金港     /     ' + String(stop).padStart(2, '0'), 27, 98)
        c.save()
        c.beginPath()
        c.rect(14, 112, 226, 211)
        c.clip()
        c.fillStyle = '#eed7a7'
        c.beginPath()
        c.arc(169 - i * 36, 166, 31, 0, 2 * PI)
        c.fill()
        c.lineWidth = 1.61
        for (let j = 0; j < 12; j++) {
          c.beginPath()
          for (let k = 0; k <= 72; k++) {
            const a = k / 72
            const h =
              10.9 * Math.sin(10.82 * a + i + 0.22 * j) + 18.6 * Math.cos(a * 4.86 + i + 0.07 * j)
            c.lineTo(k * 3.6, 234 + 8 * j + h)
          }
          c.stroke()
        }
        c.restore()
        const map = new T.CanvasTexture(page)
        map.colorSpace = T.SRGBColorSpace
        const w = exhibit ? 1.426 : 0.659,
          h = (w * 338) / 254
        const book = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
        box(
          u,
          y + 0.854 + h * 0.5,
          z + 0.268,
          w + 0.037,
          h + 0.047,
          0.127,
          exhibit ? 0x682624 : earth,
        )
        book.position.set(u, y + 0.854 + h * 0.5, z + 0.339)
        book.userData = { kind: 'issue', issue: stop, level: y }
        H.scene.add(book)
        if (exhibit) {
          B.col(u, z + 0.643, y, y + 0.101, 0.167, steel, 0, 9)
          B.col(u, z + 0.655, y + 0.099, y + 0.131, 0.142, 0xffd5a1, 214, 9)
        }
      }
    }

    function way(txt, x, y, z, w, angle = 0, h = 0.417, color = jade) {
      box(x, y, z, w + 0.254, h + 0.165, 0.122, color, 203, angle)
      label(txt, x - 0.079 * Math.sin(angle), y, z + 0.079 * Math.cos(angle), w, h, angle)
    }
    function hall() {
      way('6F    观 通 堂   ↗', -0.298, 3.137, -5.469, 2.961)
      for (const s of sides)
        wire(
          [-0.298 + s * 1.226, 3.364, -5.469],
          [-0.298 + s * 1.226, ceiling, -5.469],
          0.018,
          bronze,
        )
      label('东  门     ↑', -0.298, 3.137, -5.55, 1.649, 0.441, PI)
      lockers(-7.713, -0.468)
      desk(-7.433, -5.927)
      table(lower, -12.843, 3.424)
      table(lower, 12.846, 3.424)
      for (const x of [-12.97, 12.97]) {
        for (const z of [-3.928, -10.629, -18.581]) table(lower, x, z, true)
      }
      selections(
        lower,
        -5.954,
        -16.283,
        [
          [106, '水上码头', '#125961'],
          [107, '阳明桥', '#993c35'],
          [108, '湖心岛', '#44503d'],
        ],
        true,
      )
      // Garnet benches on the inner flank of the stone stair.
      for (const z of [-6.418, -10.435, -14.44]) {
        box(3.655, 0.392, z, 0.658, 0.118, 2.502, 0x87372f, 209)
        block(lower, 3.683, z, 0.707, 2.532)
        for (const d of sides) box(3.655, 0.181, z + d * 1.011, 0.543, 0.362, 0.109, frame, 207)
      }
      way('2F    求 知 荐 读   ↑', 7.156, 3.488, -3.043, 3.237, 0, 0.471, chestnut)
      for (const x of [5.78, 8.532]) wire([x, 3.739, -3.043], [x, ceiling, -3.043], 0.019, bronze)
      way('西  门　↑', 1.504, 3.21, a + 0.082, 2.211)
      way('东  门　↑', 0.451, 3.396, b - 0.082, 2.211, PI)
      for (const z of [a, b]) {
        for (const x of z === a ? [0.61, 2.38] : [-0.447, 1.35])
          box(x, 3.792, z, 0.041, 1.162, 0.042, frame)
        way(
          '一层    ·    借还大厅',
          z === a ? -6.135 : 5.786,
          4.351,
          z + (z === a ? 0.155 : -0.155),
          3.781,
          z === a ? 0 : PI,
          0.328,
          earth,
        )
      }
      for (const x of [-7.237, 7.237])
        for (const z of [-21.783, -61.848]) pot(x, 0, z, 2.116, false, lower)
      // Glazed group-study bays beside the spine. An open gap opposite
      // each end panel leads to the illuminated four-seat reading table.
      for (const s of sides) {
        const dir = (s * PI) / 2
        const x = s * 5.481
        for (let j = 0; j < 4; j++) {
          const z = -27.351 - j * 8.55
          const theme = j % 2 ? 0xba8c2b : 0x267583
          const name = j % 2 ? '灵 感   EXPLORE' : '阅 读    READ'
          box(x, 1.414, z, 0.072, 1.012, 4.472, theme)
          box(x, 2.857, z, 0.115, 0.114, 4.51, frame)
          box(x, 0.09, z, 0.142, 0.148, 4.57, frame)
          pane(x, 1.453, z, 4.502, 2.819, dir)
          label(name, x - s * 0.048, 1.453, z, 2.481, 0.342, dir)
          for (const u of sides) {
            box(x, 1.458, z + u * 2.218, 0.123, 2.918, 0.093, frame, 207)
            box(s * 9.78, 1.446, z + u * 3.94, 7.842, 2.892, 0.128, 0xc99467, 233)
            block(lower, s * 9.78, z + u * 3.94, 7.884, 0.154)
          }
          block(lower, x, z, 0.136, 4.557)
          table(lower, s * 9.367, z)
          pot(13.973 * s, 0, z + 1.82, 1.471, j % 2, lower)
        }
      }
      desk(7.566, -68.318)
      way('2F    阅 览 平 台    ↑', -7.386, 3.075, -79.673, 3.071, PI, 0.448, chestnut)
      for (const x of [-8.68, -6.1]) wire([x, 3.33, -79.673], [x, ceiling, -79.673], 0.022, bronze)
      for (const x of [-12.851, 12.851])
        for (const z of [-69.817, -76.248, -82.337, -87.572]) table(lower, x, z)
      lockers(8.656, -85.418)
      way('东  门    ↑', 0.551, 3.559, -82.431, 2.471, PI)
      for (const u of [-0.427, 1.53]) wire([u, 3.73, -82.431], [u, ceiling, -82.431], 0.016, bronze)
    }
    function terrace() {
      selections(upper, 6.191, -24.447, [
        [8, '求是大讲堂', '#884133'],
        [9, '图书馆主馆', '#1b4d5a'],
        [51, '古籍馆', '#655235'],
      ])
      for (const x of [-2.824, 12.893]) {
        table(upper, x, -22.203)
        pot(x, rise, -16.941, 1.433, true, upper)
      }
      way('3F   人 文 社 科    ↑', -7.494, rise + 3.286, -26.466, 3.224, 0, 0.474, chestnut)
      for (const x of [-8.907, -6.113])
        wire([x, rise + 3.547, -26.466], [x, ceiling, -26.466], 0.016, bronze)
      for (const s of sides) {
        for (const z of [2.634, -4.917, -11.419, -32.486, -72.554, -79.561])
          table(upper, 12.993 * s, z, true)
        for (const z of [-46.526, -53.317]) {
          for (const x of [4.954, 9.587, 13.459]) table(upper, s * x, z)
        }
        for (const z of [-38.661, -58.86]) pot(s * 12.713, rise, z, 2.061, false, upper)
      }
      for (const z of [-31.263, -37.682]) for (const x of [4.723, 8.734]) table(upper, x, z)
      for (const x of [-12.516, 5.375, 10.679]) table(upper, x, -62.819)
      way('1F   西门  ↘', -3.874, rise + 1.642, b + 0.146, 2.133, 0, 0.362)
      way('1F   东门  ↙', 2.803, rise + 1.641, a - 0.144, 2.115, PI, 0.364)
      for (const [u, v] of [
        [-3.874, b],
        [2.803, a],
      ])
        for (const q of sides) box(u + q * 0.828, rise + 1.355, v, 0.032, 0.657, 0.043, bronze)
    }
    function bookRoom() {
      selections(stacks, 5.583, -44.256, [
        [109, '地球科学', '#305570'],
        [117, '人文南院', '#8c5536'],
        [3, '海纳苑', '#245740'],
      ])
      for (const s of sides) {
        for (let j = 0; j < 5; j++)
          bookcase(stacks, (2.17 + j * 2.637) * s, -49.517, 6.177, 31 + j + (s > 0 ? 5 : 0))
        for (const z of [-56.281, -59.98])
          for (const x of [4.262, 8.849, 13.213]) table(stacks, x * s, z)
        for (const z of [1.34, -12.44, -22.541, -34.473, -70.593, -81.56])
          table(stacks, s * 12.914, z, true)
        for (const z of [-6.521, -28.28, -74.559, -86.547])
          pot(12.722 * s, rise * 2, z, 1.851, false, stacks)
      }
      label(
        '三 楼   ·   人 文 社 科',
        0,
        rise * 2 - 0.207,
        gallery + 0.11,
        3.38,
        0.277,
        0,
        '#553423',
      )
    }
    structure()
    hall()
    terrace()
    bookRoom()
    for (const f of [upper, stacks]) {
      f.read()
      f.free()
    }
    finishContacts()
    H.mountBooks(B, books)
    const mat = new T.MeshBasicMaterial({
      color: 0x90b6bf,
      transparent: true,
      opacity: 0.167,
      depthWrite: false,
      side: T.DoubleSide,
    })
    const panels = new T.InstancedMesh(new T.PlaneGeometry(), mat, panes.length)
    panes.forEach((m, i) => panels.setMatrixAt(i, m))
    panels.instanceMatrix.needsUpdate = true
    H.scene.add(panels)
  }
  Campus.libraries = {
    ...Campus.libraries,
    主图书馆: {
      key: 'zjuCentral',
      caption: '主馆 · 借还大厅与中庭',
      bounds,
      pitch: 0.114,
      far: 139,
      lighting: 'central',
      through: { face: west },
      streetWindow: { offset: 0, level: 0.427, face: west, trim: 1.097, twoSided: true },
      hint: '顺中轴穿过东西门。登石阶到荐读区，沿木梯上三楼，按 V 去观通堂',
      build: main,
    },
  }
})()
