/* Pedestrian-scale detailing of the public-facing elevations. These bays
   face outwards from the footprint in the shared, metre-based local frame. */
;(() => {
  const { bay, edges, tint, vec, rng, TAU, PI } = Campus
  const cream = 0xeee7d6,
    buff = 0xd2c5b2,
    ivory = 0xf2ebd9,
    brick = 0xa4593b,
    graphite = 0x414b4d,
    grey = 0x737981,
    iron = 0x38454b,
    pine = 0x385849,
    brass = 0xba914d,
    white = 0xf2f3e7

  // Keep the covered ways between the teaching wings walkable at ground
  // level. Only the actual posts are barriers, not the projection of the roof.
  function link(ctx, outline, h, id) {
    const { B } = ctx
    const r = outline[0]
    const east = id === 1122111924
    const left = Math.min(...r.filter((v, i) => !(i % 2))),
      right = Math.max(...r.filter((v, i) => !(i % 2)))
    const z0 = Math.min(...r.filter((v, i) => i % 2)),
      z1 = Math.max(...r.filter((v, i) => i % 2))
    const width = right - left,
      d = z1 - z0,
      n = Math.max(2, Math.round(d / 7.4))
    const b = bay(ctx, (left + right) * 0.5, (z0 + z1) * 0.5)
    const roof = Math.min(h, east ? 8.3 : 6.63)
    b.plane(0, 0.142, 0, width + 0.64, d, 0xb9b7a7)
    B.band(outline, roof - 0.44, roof, cream, 1)
    B.poly(outline, roof, 0x797e78, 25)
    B.poly(outline, roof - 0.44, buff, 14)
    for (let j = 0; j < n; j++) {
      b.box(0, roof - 0.48, -d / 2 + (d * (j + 0.5)) / n, 0.56, 0.086, 1.84, 0xffecd2, 98)
    }
    for (let v of [-1, 1]) {
      const x = (width * 0.5 - 0.41) * v
      b.box(x, roof - 0.43, 0, 0.636, 0.521, d, cream)
      b.box(x, roof - 0.08, 0, 1.263, 0.205, d, grey)
      for (let j = 0; j <= n; j++) {
        const z = -d / 2 + 0.38 + ((d - 0.76) * j) / n
        b.box(x, roof * 0.5, z, 0.435, roof, 0.484, ivory)
        b.box(x, 0.38, z, 0.61, 0.76, 0.659, 0x968c81, 14)
        b.fill(x, z, 0.68, 0.684)
      }
    }
    return true
  }

  function orientation(r) {
    let area = 0
    edges(r, (x, z, u, v, l) => (area += (x * v - z * u) * l))
    return area < 0 ? 1 : -1
  }
  function balcony(ctx, b, u, y, reach, w, garden) {
    const { B } = ctx
    b.box(u, y, reach * 0.48, w, 0.205, reach + 0.17, garden ? ivory : 0xdccbb9)
    b.box(u, y + 0.23, reach, w, 0.377, 0.138, garden ? 0xede6d7 : 0xc9b7a1)
    const edge = w * 0.5
    B.quad(
      b.xyz(u - edge, y + 0.29, reach),
      b.xyz(u + edge, y + 0.29, reach),
      b.xyz(u + edge, y + 1.093, reach),
      b.xyz(u - edge, y + 1.093, reach),
      garden ? 0x2a4440 : iron,
      garden ? 137 : 113,
      garden ? 3 : Math.round(w * 5.7),
      garden ? 4 : 1,
    )
    b.box(u, y + 1.084, reach, w, 0.067, 0.075, iron, 26)
    for (let s of [-1, 1])
      b.box(u + s * edge, y + 0.55, reach * 0.5, 0.058, 1.01, reach, tint(cream, 0.885))
  }
  // Keep a block's wall, parapets and entrance in the same family. Material
  // 107 is Yuquan's pale infill, 108 the yellow panels of Hall 7 and 109 the
  // close-set facing tiles of the Zijingang gardens.
  function dormFinish(site, name, id) {
    const shahe = site.key === 's'
    const garden = site.key === 'p' && /^(白沙|碧峰|翠柏|丹阳|蓝田|青溪|紫云)/.test(name)
    const old = site.key === 'y' && /^学生[1-7]舍$/.test(name) ? Number(name[2]) : 0
    const north = shahe && /^北区宿舍1[345]栋$/.test(name)
    const silver = name.startsWith('银泉学园')
    const newer = /欣苑|玉湖|银泉|澄月|留学生/.test(name)
    const red =
      !north &&
      !garden &&
      (silver || (shahe && !newer) || (site.key === 'p' && /澄月|留学生/.test(name)))
    const material = old === 7 ? 108 : old ? 107 : garden ? 109 : red ? 105 : 106
    const color =
      old === 7
        ? 0xf2efe6
        : old === 1
          ? 0xf2baa5
          : old
            ? 0xecc488
            : north
              ? 0xf1d7ad
              : garden
                ? /青溪|紫云|白沙/.test(name)
                  ? 0xe8dfce
                  : 0xd8d3c7
                : red
                  ? [0xb76549, 0xac5b3e, 0xbc7756][id % 3]
                  : site.key === 'y'
                    ? [0xd6b994, 0xd7cab3, 0xba9073, 0xb07352][id % 4]
                    : [0xd6ad87, 0xdacdb6, 0xdfbd99][id % 3]
    return { old, garden, north, newer, silver, red, material, color }
  }

  function residence(ctx, id, a, m, room) {
    const name = room[1],
      balconyType = window.CampusBuildings?.dormPlan(ctx.site.key, room)?.balcony
    const { B, site } = ctx,
      sh = site.key === 's',
      yu = site.key === 'y',
      { old, garden, north, newer, silver, red, material, color } = dormFinish(site, name, id),
      h = m.height,
      floors = m.count,
      rnd = rng(id),
      size = h / floors,
      pitch = sh ? 3.61 : 3.85
    B.layer('solid', 1390)
    B.band(a, -0.08, h, color, material, pitch, floors)
    B.poly(a, h, silver ? 0x505961 : tint(color, 0.65), 25)
    for (const r of a) {
      B.layer('solid', 641)
      B.line(r, 0.444, 0.24, old ? 0xc1c4b8 : 0x999489, 14, true, 0.918)
      B.line(r, h + 0.22, 0.46, cream, 14, true, 0.57)
      B.line(r, h - 0.31, old ? 1.365 : 0.88, old ? 0x70574a : 0xbaa993, 14, true, 0.18)
      if (!old)
        for (let j = 1; j < floors; j += 2)
          B.line(r, size * j, 0.233, tint(color, 0.87), 1, true, 0.133)
      const sign = orientation(r) * (r === a[0] ? 1 : -1)
      edges(r, (x, z, u, v, len) => {
        if (len < 8.16) return
        const b = bay(ctx, x + (u * len) / 2, z + (v * len) / 2, Math.atan2(v * sign, u * sign))
        const n = Math.round(len / pitch),
          w = len / n,
          long = len >= 12.6
        const exposed = v * sign < 0.72 && long
        const gallery =
          exposed &&
          !north &&
          !old &&
          (balconyType ?? (newer || (!red && !yu) || (!sh && u * sign > 0.77)))
        B.layer('solid', 382)
        // Purposefully uneven balcony pattern, window boxes and exposed pipes.
        if (long) {
          b.box((len - 0.71) / 2, 0.5 * h, 0.188, 0.14, h + 0.179, 0.145, 0x8e8279, 26)
          if (newer) b.box(-len * 0.5 + 0.303, h / 2, 0.18, 0.447, h, 0.659, cream)
        }
        if (!exposed) return
        for (let i = 0; i < n; i++) {
          const t = -len / 2 + w * (i + 0.5)
          const [bx, bz] = b.point(t, 0)
          const abovePorch = (bx - room[2]) ** 2 + (bz - room[3]) ** 2 < 11.36
          const has = gallery && (balconyType || (newer ? i % 3 !== 1 : i % 3 === 0))
          if (has && (newer || garden))
            b.box(t - w * 0.38, h / 2 + size * 0.52, 0.34, 0.125, h - size + 0.21, 0.96, cream)
          for (let j = 1; j < floors; j++) {
            const y = j * size
            B.layer('solid', 262)
            if (has)
              balcony(
                ctx,
                b,
                t,
                y + 0.18,
                silver ? 0.936 + 0.249 * ((i + j) % 2) : 1.041,
                w * 0.786,
                garden,
              )
            if (north && u * sign > 0.7) {
              // Slotted rail set above a solid skirt on the sun facade.
              b.box(t, y + 0.335, 0.687, w, 0.643, 0.14, color)
              b.box(t, y + 0.481, 0.34, 0.132, 0.963, 0.676, buff)
              const end = w / 2
              B.quad(
                b.xyz(t - end, y + 0.621, 0.709),
                b.xyz(t + end, y + 0.621, 0.709),
                b.xyz(t + end, y + 0.969, 0.709),
                b.xyz(t - end, y + 0.969, 0.709),
                cream,
                138,
                11,
                1,
              )
              b.box(t, y + 0.981, 0.687, w, 0.088, 0.19, cream)
            } else if (!has && i % 2 === 0 && (j > 1 || !abovePorch)) {
              // Window grilles and an outdoor AC unit with a painted fan.
              b.box(t + w * 0.335, y + 0.44, 0.274, 0.818, 0.642, 0.48, 0xd4cfbf)
              B.quad(
                b.xyz(t + w * 0.335 - 0.365, y + 0.179, 0.522),
                b.xyz(t + w * 0.335 + 0.365, y + 0.179, 0.522),
                b.xyz(t + w * 0.335 + 0.365, y + 0.703, 0.522),
                b.xyz(t + w * 0.335 - 0.365, y + 0.703, 0.522),
                grey,
                119,
              )
              if (sh) {
                b.box(t + w * 0.327, y + 0.108, 0.296, 0.994, 0.089, 0.669, iron, 26)
                b.box(t + w * 0.327, y + 0.792, 0.599, 0.994, 0.052, 0.052, iron, 26)
              }
            }
            if ((has || sh || old) && rnd() < (garden ? 0.29 : 0.147)) {
              const hue = [0x847b7a, 0xf3ead5, 0x517493, 0x9eb0a9, 0x424e5e][Math.floor(rnd() * 5)]
              const d = has ? 1.12 : 0.75
              b.box(t, y + 1.107, d, 0.995, 0.049, 0.036, iron, 26)
              b.box(t - 0.018, y + 0.795, d + 0.034, 0.723, 0.675, 0.038, hue)
              b.box(t - 0.018, y + 0.593, d + 0.064, 0.704, 0.034, 0.021, tint(hue, 0.82))
            }
          }
        }
      })
    }
    B.layer()
    return true
  }

  // The early dorms at Yuquan have two potted cycads right at the steps.
  // Keep them within the footprint reserved for the sides of the entrance.
  function cycad(ctx, b, u, v) {
    const { B } = ctx
    b.box(u, 0.33, v, 0.568, 0.607, 0.56, 0xa6a499, 14)
    b.box(u, 0.623, v, 0.593, 0.105, 0.6, 0xc1bfb0, 14)
    b.col(u, v, 0.61, 0.908, 0.236, 0x754932, 14, 0.269, 10)
    b.col(u, v, 0.91, 1.255, 0.124, 0x624128, 1, 0.075, 7)
    const p = b.xyz(u, 1.207, v)
    for (let k = 0; k < 13; k++) {
      const a = k * 2.399,
        c = Math.cos(a),
        s = Math.sin(a),
        reach = 0.437 + (k % 3) * 0.071,
        lift = 1.336 + 0.168 * (k % 4),
        edge = (r, y, d = 0) => b.xyz(u + r * c - d * s, y, v + r * s + d * c),
        shade = [0x425b26, 0x708639, 0x4d722f][k % 3]
      const left = edge(0.325, lift, -0.076),
        right = edge(0.325, lift, 0.076)
      B.quad(p, left, edge(reach, lift - 0.115), right, shade, 40)
    }
  }

  // Shallow barrel awning over Yuquan Hall 7. Curved bands read in silhouette,
  // while the ribs and the central tie are only drawn at walking distance.
  function archedCanopy(ctx, b) {
    const { B } = ctx
    const curve = (i) => [i * 0.41, 3.09 - 0.0159 * i * i]
    for (let i = -5; i < 5; i++) {
      const [u, y] = curve(i),
        [x, h] = curve(i + 1)
      B.quad(
        b.xyz(u, y, 1.572),
        b.xyz(u, y, 2.97),
        b.xyz(x, h, 2.97),
        b.xyz(x, h, 1.572),
        0xe6dab6,
        1,
      )
      b.rod([u, y, 2.982], [x, h, 2.982], 0.039, 0x75543a, 26, 5)
      if (i % 2) b.rod([u, y - 0.02, 1.584], [u, y - 0.02, 2.984], 0.031, 0x775034, 26, 5)
    }
    b.rod([2.05, 2.69, 1.584], [2.05, 2.69, 2.979], 0.03, 0x775034, 26, 5)
  }

  // One uniform drives both halves in the colour, reflection and shadow
  // passes. There is no per-door mesh, draw call or timer. Only a pedestrian
  // coming up the front steps can activate it.
  function slidingEntrances(ctx, doors) {
    if (!doors.length) return
    const view = ctx.B.view
    const approaches = doors.map((r) => [r[2], r[3], Math.cos(r[4]), Math.sin(r[4])])
    view.animating.push((p, time, track) => {
      const slide = view.u.entrySlide.value
      slide.set(0, 0, 0, 0)
      if (track || view.airborne || p.y > 3.28) return
      for (const [x, z, c, s] of approaches) {
        const dx = p.x - x,
          dz = p.z - z
        if (dx * dx + dz * dz > 34) continue
        const u = Math.abs(dx * c + dz * s),
          v = dz * c - dx * s
        if (u >= 2.11 || v <= 0.43 || v >= 5.24) continue
        const t = Math.min(1, (5.24 - v) / 2.49, (2.11 - u) / 0.74)
        const span = 0.916 * t * t * (3 - 2 * t)
        slide.set(x - 1.11 * s, z + 1.11 * c, span * c, span * s)
        break
      }
    })
  }

  function lobbyDoors(b, B, frame, old, a) {
    const heading = Math.round(((((a / TAU) % 1) + 1) % 1) * 65535) << 8
    // Seen through the opening, the short hall is perspective-correct in
    // the doorway's own frame. The full walkable floor takes over at the sill.
    B.quad(
      b.xyz(-0.936, 0.355, 1.0),
      b.xyz(0.936, 0.355, 1.0),
      b.xyz(0.936, 2.333, 1.0),
      b.xyz(-0.936, 2.333, 1.0),
      heading,
      143,
    )
    const glass = old ? 0x294349 : 0x39616d
    for (const side of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const mid = (0.462 + j * 0.929) * side
        b.box(mid, 2.612, 0.991, 0.909, 0.532, 0.06, 0x486269, 31)
        b.box(side * (j + 1) * 0.929, 1.589, 1.034, 0.059, 2.673, 0.078, frame, 26)
      }
      b.box(1.391 * side, 1.336, 0.993, 0.903, 1.916, 0.064, glass, 130)
      b.box(1.391 * side, 0.377, 1.036, 0.921, 0.213, 0.073, frame, 26)
      b.box(1.391 * side, 1.105, 1.04, 0.923, 0.045, 0.062, frame, 26)
      const pane = side < 0 ? 139 : 141,
        rail = pane + 1,
        u = 0.46 * side
      b.box(u, 1.345, 1.102, 0.872, 1.872, 0.04, glass, pane)
      b.box(u, 0.417, 1.111, 0.918, 0.148, 0.051, frame, rail)
      b.box(u, 1.105, 1.131, 0.898, 0.048, 0.042, frame, rail)
      b.box(u, 2.238, 1.111, 0.916, 0.081, 0.054, frame, rail)
      for (const d of [0.026, 0.891])
        b.box(side * d, 1.321, 1.119, 0.048, 1.889, 0.069, frame, rail)
      b.box(side * 0.137, 1.318, 1.218, 0.046, 0.556, 0.052, 0xedd49e, rail)
      for (const y of [1.056, 1.595])
        b.box(side * 0.137, y, 1.166, 0.045, 0.048, 0.127, 0xe6d0aa, rail)
    }
    for (const y of [2.313, 2.907])
      b.box(0, y, 1.061, 3.726, y === 2.313 ? 0.1 : 0.047, 0.111, frame, 26)
    b.box(0, 2.614, 1.056, 0.063, 0.581, 0.097, frame, 26)
  }

  function noticeCase(b, x) {
    b.box(x, 1.653, 1.156, 0.532, 1.135, 0.069, 0x6b6456, 26)
    b.box(x, 1.653, 1.201, 0.496, 1.08, 0.038, 0x254c46)
    for (let i = 0; i < 4; i++) {
      const u = x - 0.117 + 0.234 * (i % 2),
        y = 1.881 - Math.floor(i / 2) * 0.446
      b.box(u, y, 1.225, 0.209, 0.371, 0.012, [0xe7cda3, 0xe4e1cd, 0xdeb573, 0xe8e4d4][i])
      b.box(u, y + 0.11, 1.238, 0.144, 0.043, 0.009, i % 2 ? 0xa34b31 : 0x526473)
      b.box(u, y - 0.018, 1.238, 0.153, 0.064, 0.01, 0xafa694)
    }
  }

  // All dwellings keep the same walls, two margins and door hit plane. The
  // historic twelve-block arch has its own model and never comes through here.
  function dormPorch(ctx, r, b, w, h) {
    const { B, site } = ctx
    const [index, name, , , a, , id] = r
    const { old, north, garden, color } = dormFinish(site, name, id)
    const east = site.key === 'p',
      seven = old === 7,
      cornice = old === 3 || old === 4,
      shahe = site.key === 's',
      thin = old === 5 || old === 6,
      head = north
        ? 0x8d9289
        : seven
          ? 0xc87144
          : cornice
            ? 0xcbc8aa
            : garden
              ? 0xf2ecdc
              : old
                ? 0xdfc19a
                : east
                  ? 0xdcccb5
                  : shahe
                    ? 0xb7b9ab
                    : 0xc1b6a5,
      edge = north
        ? 0x6b736e
        : seven
          ? 0x914f2f
          : old
            ? 0x6b4937
            : garden
              ? 0xe9dfc9
              : east
                ? 0x72534a
                : shahe
                  ? 0x48606a
                  : 0x45625f,
      frame = old && !seven ? 0x633c2e : garden ? 0xbeb194 : shahe ? 0x818a86 : 0x68716f,
      wall = north || garden ? head : old ? color : 0xe0d9c6,
      depth = garden ? 2.85 : north ? 2.47 : seven ? 1.66 : cornice ? 2.318 : 2.6,
      titleW = Math.min(w - 0.728, name.length * 0.435),
      post = w * 0.5 - 0.289
    B.layer('solid', 500)
    b.fill(0, 0.559, w, 0.964)
    b.box(0, h * 0.489, 0.349, w, h * 0.991, 0.694, wall)
    b.box(0, 1.536, 0.816, 4.05, 2.873, 0.31, 0x293338)
    b.box(0, 0.451, 0.75, w, 0.902, 0.332, old ? 0xbcbcaf : 0x9e9b90, 14)
    for (let s of [-1, 1]) {
      const x = post * s
      b.fill(x, 1.63, 0.578, 1.706)
      if (cornice || seven) {
        // Flanking pots replace full-height piers on the older side entries.
        b.box(x, 1.576, 1.135, 0.573, 3.152, 0.63, wall)
        b.box(x, 0.433, 1.153, 0.594, 0.869, 0.695, 0xb9b6a5, 14)
        b.box(s * 1.971, 1.602, 1.087, 0.259, 3.062, 0.309, seven ? head : 0xddd9ba)
      } else {
        b.box(x, h * 0.502, 1.557, 0.563, h + 0.018, 1.783, wall)
        b.box(x, 0.331, 1.579, 0.593, 0.672, 1.813, garden ? 0xdedacf : 0x8d8c81, 14)
      }
    }
    if (seven) {
      b.box(0, 3.046, 0.951, 4.465, 0.847, 1.277, head)
      b.box(0, 3.501, 0.984, 4.732, 0.132, 1.366, edge)
    } else if (cornice) {
      b.box(0, 3.044, 1.019, 4.25, 0.402, 1.971, head)
      b.box(0, 3.22, 1.033, 4.53, 0.201, 2.281, 0xe1dabe)
      b.box(0, 3.345, 1.071, 4.715, 0.105, 2.502, edge)
    } else {
      const span = w + (north ? 0.192 : thin ? 0.881 : 0.347)
      b.box(0, 3.101, depth * 0.5, span, north ? 0.289 : thin ? 0.294 : 0.353, depth, head)
      b.box(0, 3.307, depth * 0.5, span + 0.175, 0.145, depth + 0.132, edge, north || thin ? 14 : 1)
      if (garden) b.box(0, 3.473, depth * 0.5, span + 0.072, 0.202, depth + 0.051, head)
      if (!north && !garden && !thin) {
        b.box(0, 2.856, depth - 0.327, w - 0.072, 0.168, 0.614, head)
        b.box(0, 3.389, depth - 0.372, w + 0.603, 0.099, 0.97, 0x897865, 26)
      }
    }
    // Put the name at the outer edge; leaving the transom visible helps
    // players judge which pair of handles is within reach.
    const titleY = seven ? 2.427 : cornice || thin ? 2.592 : garden ? 3.1 : north ? 2.733 : 2.765,
      panelZ = seven ? 1.336 : cornice || thin ? 1.541 : garden ? depth + 0.128 : depth + 0.086,
      panelW = garden
        ? titleW + 0.319
        : seven || cornice || thin
          ? 3.603
          : north
            ? 3.564
            : titleW + 0.615,
      board = garden ? 0xc6a46e : north ? 0xf1daaa : seven ? 0x815238 : edge
    b.box(0, titleY, panelZ - 0.085, panelW, 0.556, 0.162, board)
    b.sign(
      name,
      0,
      titleY - 0.018,
      panelZ + 0.025,
      titleW,
      0.479,
      garden ? '#503626' : north ? '#862d1f' : '#fff1cd',
      garden ? '#e6ca95' : north ? '#e8d5aa' : '',
      0,
      old || garden || north ? 'serif' : 'sans',
    )

    B.layer('solid', 247)
    if (seven) archedCanopy(ctx, b)
    lobbyDoors(b, B, frame, old, a)
    for (const s of [-1, 1]) {
      b.box(s * 1.947, 1.373, 1.059, 0.148, 2.553, 0.151, seven ? head : frame)
      if (cornice || seven) cycad(ctx, b, post * s, 2.03)
      if (garden) {
        for (let j = 1; j < 7; j++)
          b.box(post * s, 0.607 + j * 0.358, 2.453, 0.552, 0.014, 0.012, 0xb4ac9e)
        for (let i = 0; i < 2; i++)
          b.col(s * (0.54 + i * 0.993), 2.281, 2.893, 2.943, 0.103, 0xffedc5, 136, 0.103, 8)
        for (const y of [1.114, 2.142]) {
          const x = s * 2.332
          ctx.B.quad(
            b.xyz(x - 0.238, y - 0.389, 1.092),
            b.xyz(x + 0.238, y - 0.389, 1.092),
            b.xyz(x + 0.238, y + 0.389, 1.092),
            b.xyz(x - 0.238, y + 0.389, 1.092),
            0x8ea393,
            121,
            4,
            6,
          )
        }
      } else if (thin && old === 5) {
        for (let j = 0; j < 4; j++)
          b.box(post * s + (j - 1.5) * 0.137, 1.824, 2.501, 0.069, 2.359, 0.157, 0x986247)
        b.box(0.946 * s, 2.95, 2.217, 0.041, 0.051, 1.574, iron, 26)
      } else if (!seven) {
        b.box(
          s * 0.913,
          cornice ? 2.827 : thin || north ? 2.933 : 2.91,
          1.783,
          0.48,
          0.056,
          0.155,
          0xffe7b1,
          136,
        )
      }
    }
    if (!garden) {
      const number = name.match(/\d+(?:、\d+)?/)?.[0]
      if (number) {
        const width = number.length > 2 ? 0.468 : 0.357
        b.box(-2.35, 1.946, 1.103, width + 0.044, 0.264, 0.107, brass, 26)
        b.box(-2.35, 1.946, 1.163, width, 0.226, 0.017, old ? 0x213c69 : edge)
        b.sign(
          number,
          -2.35,
          1.937,
          1.19,
          Math.min(width - 0.021, 0.112 * number.length),
          0.194,
          '#fff7e3',
          '',
          0,
          'sans',
        )
      }
      noticeCase(b, 2.357)
    }
    const steps = cornice ? 4 : 2
    for (let j = 0; j < steps; j++) {
      const lift = ((steps - j) * 0.27) / steps
      b.box(
        0,
        0.106 + lift / 2,
        1.028 + ((j + 0.5) * 1.582) / steps,
        w - 1.27 + j * 0.107,
        lift,
        1.586 / steps,
        0xc3bcb0,
        14,
      )
      b.box(
        0,
        0.11 + lift,
        1.029 + ((j + 1) * 1.582) / steps,
        w - 1.258 + j * 0.107,
        0.018,
        0.056,
        0x8f8a7f,
        14,
      )
    }
    if (index < site.chapters.length)
      ctx.actors.push([...b.point(w * 0.45, 3.78), 0.123, a + 0.27, 0])
    B.layer()
  }

  function vestibule(ctx, r) {
    const { B, site } = ctx
    const [index, name, x, z, a, kind, id, span] = r
    const b = bay(ctx, x, z, a)
    if (kind === 'dorm') return dormPorch(ctx, r, b, Math.min(6.41, span - 1.03), 3.168)
    const historic = site.key === 'y',
      w = Math.min(9.1, span - 1.03),
      h = 3.975,
      lintel = historic ? 0xc4b79f : site.key === 'p' ? 0xe1d8c3 : buff
    const dark = historic ? 0x634538 : site.key === 's' ? 0x365265 : 0x405a50
    const clear = Math.min(w - 1.01, 3.84),
      signWidth = Math.min(w + 0.3, 1.893 + 0.64 * name.length)
    B.layer('solid', 500)
    b.box(0, h * 0.5, 0.328, w, h, 0.63, lintel)
    b.box(0, h * 0.456, 0.71, clear + 0.41, h * 0.922, 0.411, dark)
    b.fill(0, 0.559, w, 0.964)
    if (historic) {
      b.box(0, h + 0.418, 1.221, w + 2.352, 0.358, 3.815, 0x695949, 25)
      b.box(0, h + 0.217, 1.178, w + 2.198, 0.244, 3.529, cream)
      for (let i = -5; i <= 5; i++)
        b.box(i * 0.091 * w, h + 0.036, 2.195, 0.19, 0.204, 0.882, 0x987960)
    } else {
      b.box(0, h + 0.133, 1.36, w + 1.41, 0.352, 3.49, lintel)
      b.box(0, h + 0.388, 1.34, w + 1.55, 0.146, 3.72, dark, 26)
    }
    b.box(0, h - 0.537, 1.731, w + 0.283, 0.812, 0.478, dark)
    b.sign(
      name,
      0,
      h - 0.51,
      1.997,
      Math.min(signWidth - 0.44, name.length * 0.512),
      0.557,
      '#fff2cb',
      '',
      0,
      'serif',
    )
    for (let s of [-1, 1]) {
      const mid = (w * 0.5 - 0.289) * s
      b.box(mid, h * 0.497, 1.369, 0.489, h, 1.94, lintel)
      b.box(mid, 0.555, 1.399, 0.582, 1.073, 1.994, 0x918679, 14)
      b.fill(mid, 1.63, 0.578, 1.706)
      b.box(s * 0.82, h - 0.111, 2.627, 0.826, 0.119, 0.288, 0xffdf8f, 98)
      const leaf = clear * 0.241
      for (let j = 0; j < 2; j++) {
        const u = s * (0.51 + j) * leaf
        b.box(u, 1.494, 0.964, leaf - 0.055, 2.224, 0.071, 0x245061, 31)
        b.box(u, 1.302, 1.024, leaf, 0.063, 0.047, 0xa7a89b, 26)
      }
      b.box(0.138 * s, 1.279, 1.091, 0.063, 0.671, 0.085, 0xd9caac, 26)
      b.box(s * (leaf * 2 + 0.1), 1.342, 1.141, 0.126, 2.468, 0.263, dark)
      const post = Math.max(0.42, (w - clear) * 0.5 - 0.36)
      if (post > 0.87)
        b.box(
          s * (clear / 2 + post * 0.5 + 0.091),
          1.663,
          0.793,
          post - 0.131,
          1.978,
          0.216,
          0x42565c,
          31,
        )
    }
    b.box(0, 0.191, 1.638, w - 0.504, 0.263, 1.42, 0xbeb6ab, 14)
    b.box(0, 0.129, 2.508, w, 0.142, 0.406, 0xadaba1, 14)
    if (index < site.chapters.length) {
      ctx.actors.push([...b.point(w * 0.45, 3.78), 0.123, a + 0.27, 0])
    }
    B.layer()
  }
  function bicycle(B, x, z, a, c) {
    // A compact frame, two narrow ring meshes, spokes, chain, fork, rack and seat.
    const co = Math.cos(a),
      si = Math.sin(a)
    const p = (u, y, v = 0) => vec(x + u * co - v * si, y, z + u * si + v * co)
    const rod = (a, b, r, color = c) => B.tube(a, b, r, color, 26, 4, r, false)
    for (let s of [-1, 1]) {
      const x = s * 0.55,
        h = 0.423
      const point = (i, r) => p(x + Math.cos((TAU * i) / 16) * r, h + Math.sin((TAU * i) / 16) * r)
      for (let i = 0; i < 16; i++) {
        B.quad(
          point(i, 0.33).toArray(),
          point(i + 1, 0.33).toArray(),
          point(i + 1, 0.281).toArray(),
          point(i, 0.281).toArray(),
          0x282829,
          26,
        )
        if (i % 2 === 0) rod(p(x, h), point(i, 0.299), 0.004, grey)
      }
    }
    for (const [u, y, v, t] of [
      [-0.55, 0.423, -0.307, 0.861],
      [-0.55, 0.423, -0.04, 0.423],
      [-0.04, 0.423, -0.313, 0.887],
      [-0.04, 0.423, 0.411, 0.849],
      [0.403, 0.826, -0.269, 0.789],
      [0.55, 0.423, 0.365, 0.949],
    ])
      rod(p(u, y), p(v, t), 0.031)
    rod(p(0.365, 0.94), p(0.321, 1.087), 0.018, grey)
    rod(p(0.318, 1.07, -0.292), p(0.318, 1.07, 0.292), 0.018, iron)
    B.box(...p(-0.31, 0.935).toArray(), 0.264, 0.084, 0.154, 0x392f27, 26, a)
  }

  // Add kerbside furniture only to clear verges. Never repaint a wall, lake
  // or unrelated building as an accessible front path.
  function court(ctx, r) {
    const { B, F, G, site } = ctx
    const [idx, name, x, z, a, kind, id, span] = r,
      b = bay(ctx, x, z, a),
      random = rng(id || idx)
    const stop = site.chapters[idx] || site.places[idx - site.chapters.length]
    const d = Math.hypot(stop[2] - x, stop[3] - z)
    const paving = kind === 'dorm' ? 0xbab1a0 : 0xc7beab
    const width = Math.min(5.9, span - 0.417),
      reach = Math.max(3.8, d + 0.973)
    if (span) {
      // Measure the wings of the path separately. Narrow courtyards often
      // have a return wall on just one side. Stop at the kerb on each strip.
      const n = Math.ceil(width / 0.46),
        strip = width / n
      let start = 0,
        last = 0
      const pave = (end) => {
        const w = (end - start) * strip,
          u = (start + end) * 0.5 * strip - width * 0.5
        if (last > 2.28 && w > 0) {
          b.plane(u, 0.116, last * 0.5, w, last, paving, 16)
          if (start === 0 || end === n) {
            for (let side of [-1, 1]) {
              if (side < 0 ? start === 0 : end === n)
                b.plane(u + side * (w * 0.5 - 0.08), 0.124, last * 0.5, 0.149, last, 0x978d7e, 14)
            }
          }
        }
        start = end
      }
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) * strip - width * 0.5
        let len = 0
        for (let v = 2.31; v < reach; v += 0.23) {
          const i = F.index(...b.point(u, v))
          if (i < 0 || F.vals[i] < 22 || F.vals[i] > 150) break
          if (F.vals[i] === 32 || F.vals[i] === 54) F.vals[i] = 136
          len = v + 0.155
        }
        if (k > 0 && len !== last) pave(k)
        last = len
      }
      pave(n)
    }
    B.layer('solid', 247)
    for (let s of [-1, 1]) {
      let w = span ? span * 0.55 : 10.654
      const gap = Math.max(3.847, Math.min(6.31, d * 0.51))
      const clear = (u, v, r = 1) => F.at(...b.point(u, v)) === 32 && F.allows(...b.point(u, v), r)
      const mark = (u, v, r) => F.stump(...b.point(u, v), r)
      if (clear(w * s, gap, 1.447)) {
        if (s === 1 && kind === 'dorm') {
          const origin = w * s
          // Small shelters accompany the main residential compounds.
          const roof = idx < site.overview || id % 4 === 2
          for (let j = 0; j < 4; j++) {
            let u = origin + (j - 1.5) * 0.779
            if (!clear(u, gap, 1.29)) continue
            if (roof)
              b.box(u, 2.561, gap, 0.78, 0.206, 2.67, tint(0x658581, 0.92 + 0.13 * random()), 95)
            if (j === 0 || j === 3) {
              for (let m of [-1, 1])
                b.col(u, gap + m * 0.742, 0.025, 0.83, 0.032, graphite, 26, 0.032, 5)
              b.rod([u, 0.84, gap - 0.748], [u, 0.84, gap + 0.748], 0.034, graphite)
              if (roof) b.col(u, gap - 0.915, 0, 2.516, 0.064, iron, 26, 0.064, 6)
            }
          }
          B.layer('solid', 108)
          for (let j = 0; j < 4; j++) {
            const u = origin + (j - 1.5) * 0.777
            if (F.at(...b.point(u, gap)) !== 32) continue
            bicycle(
              B,
              ...b.point(u, gap),
              a + PI / 2 + 0.104 * random(),
              [0xd9ac3f, 0x608ea1, 0x787e6b, 0x3c9669][(id + j) % 4],
            )
            mark(u, gap, 0.688)
          }
          B.layer('solid', 247)
        } else {
          const v = gap
          const length = 2.16
          b.box(s * w, 0.306, v, length, 0.481, 0.847, 0xab9d8d, 14)
          b.box(s * w, 0.558, v, length + 0.06, 0.14, 0.934, 0xded2b9)
          b.box(s * w, 0.762, v, length - 0.137, 0.531, 0.813, 0x558046, 117)
          for (let k = -2; k <= 2; k++) {
            B.ball(
              ...b.xyz(s * w + k * 0.369, 1.014 + random() * 0.081, v),
              0.338,
              0.248,
              0.371,
              0x608145,
              117,
              6,
              4,
            )
            mark(s * w + k * 0.424, v, 0.484)
          }
        }
      }
      for (let j = 0; j < 3; j++) {
        let u = (w + 4.51 + 5.87 * j) * s,
          v = gap + 1.4
        if (!clear(u, v, 1.318)) continue
        const pos = b.point(u, v)
        G.add(...pos, 8.9 + random() * 4.5, site.key === 's' ? 2 : yuSpecies(j))
      }
    }
    B.layer()
  }
  const yuSpecies = (i) => [0, 6, 4][i]
  // Use the facade's own frame for taps and walking, rather than a large
  // invisible sphere. In particular, walking along a wall cannot trigger it.
  function doorLocal(r, x, z) {
    const a = r[4],
      c = Math.cos(a),
      s = Math.sin(a)
    return [(x - r[2]) * c + (z - r[3]) * s, (z - r[3]) * c - (x - r[2]) * s]
  }
  function crossed(r, p, dx, dz) {
    const [u, v] = doorLocal(r, p.x, p.z)
    if (v < -0.18 || v > (r[7] ? 2.58 : 2.69) || Math.abs(u) > (r[7] ? 1.32 : 1.84)) return false
    const forward = dx * Math.sin(r[4]) - dz * Math.cos(r[4])
    return forward > Math.hypot(dx, dz) * 0.71 && forward > 1e-5
  }
  function doorHit(r, cam, px, py, field) {
    const { T } = Campus,
      cast = new T.Raycaster()
    cast.setFromCamera(new T.Vector2(px, py), cam)
    const { origin: p, direction: d } = cast.ray
    const [u, v] = doorLocal(r, p.x, p.z),
      a = r[4],
      c = Math.cos(a),
      s = Math.sin(a)
    const forward = d.x * s - d.z * c
    if (forward <= 0.13 || v < 0.34) return false
    const depth = Math.min(v, r[7] ? 1.082 : 0.275)
    const distance = (v - depth) / forward,
      h = p.y + distance * d.y,
      width = r[7] ? (r[5] === 'dorm' ? 2.47 : 3.077) : 4.18
    if (
      distance > 25 ||
      Math.abs(u + distance * (c * d.x + s * d.z)) > width ||
      h < 0.02 ||
      h > (r[7] ? 4.11 : 5.38)
    )
      return false
    for (let t = 0.447; t < distance - 1.34; t += 0.392) {
      if (field.at(p.x + t * d.x, p.z + t * d.z) < 22) return false
    }
    return true
  }
  // Choose one real window bay on the dorm footprint. Score the first
  // 32 metres from both the bedroom and the common room. A courtyard on
  // the entrance side wins a tie, a blank wall two metres away never does.
  function facadeWindow(place, { rings, field, height, count: floors, trees }) {
    const theta = place[4],
      cs = Math.cos(theta),
      sn = Math.sin(theta)
    const floor = Math.max(1, Math.min(floors, 4))
    const level = ((floor - 1) * height) / Math.max(1, floors) + 0.18
    // The tree table is built after the paving. Only test mature crowns
    // within one canopy of the facade, never cut down a tree for a view.
    let minX = Infinity,
      minZ = Infinity,
      maxX = -Infinity,
      maxZ = -Infinity
    for (let j = 0; j < rings[0].length; j += 2) {
      minX = Math.min(minX, rings[0][j])
      minZ = Math.min(minZ, rings[0][j + 1])
      maxX = Math.max(maxX, rings[0][j])
      maxZ = Math.max(maxZ, rings[0][j + 1])
    }
    const crowns = []
    for (let j = 0; j < trees.length; j += 4) {
      const x = trees[j],
        z = trees[j + 1],
        h = trees[j + 2]
      if (h >= level + 0.28 && x > minX - 18 && x < maxX + 18 && z > minZ - 18 && z < maxZ + 18)
        crowns.push([x, z, trees[j + 3], Math.min(1, (h - level) / 2.15)])
    }
    let best = -Infinity,
      facing = { offset: 0 }
    for (const [i, r] of rings.entries()) {
      const sign = orientation(r) * (i === 0 ? 1 : -1)
      edges(r, (x, z, a, b, l) => {
        if (l < 9) return
        const u = a * sign,
          v = b * sign,
          turn = Math.atan2(v, u) - theta
        const count = Math.max(1, Math.round(l / 3.85))
        for (let j = 0; j < count; j++) {
          // Local indoor +x points to the visitor's right as they look out.
          const s = ((j + 0.5) * l) / count,
            left = sign === 1 ? s : l - s
          if (left < Math.min(l * 0.45, 8.15) || l - left < 2.38) continue
          const X = x + a * s,
            Z = z + b * s,
            dx = X - place[2],
            dz = Z - place[3]
          let score = Math.cos(turn) * 6 - Math.min(75, Math.hypot(dx, dz)) * 0.19
          if (l >= 16 && left >= 10) score += 3
          for (const [across, weight] of [
            [0, 1],
            [-7, 0.44],
            [-2, 0.26],
            [2, 0.26],
          ]) {
            let dist = 2
            for (; dist <= 32; dist += 2)
              if (field.at(X + across * u - dist * v, Z + across * v + dist * u) === 3) break
            score += weight * (dist < 6 ? -75 : dist < 12 ? -16 : dist * 0.72)
          }
          for (const [tx, tz, r, w] of crowns) {
            const d = (tz - Z) * u - (tx - X) * v
            if (d <= 0 || d > 16) continue
            const x = (tx - X) * u + (tz - Z) * v
            const close = Math.max(
              0,
              1 - Math.min(Math.abs(x), Math.abs(x + 7) + 1.82) / (r + 1.28),
            )
            score -= close * w * Math.max(0, 16 - d) * 2.87
          }
          if (score > best) {
            best = score
            facing = { turn, offset: dx * cs + dz * sn, depth: dz * cs - dx * sn }
          }
        }
      })
    }
    return { ...facing, floor, level, face: -5.947 }
  }
  function dormWindow(site, r, plan) {
    const wall = site.residenceWindows?.get(r[6])
    if (!wall) return
    if (!wall.bay) wall.bay = facadeWindow(r, wall)
    return { ...wall.bay, trim: plan.balcony ? 2.484 : 1.513 }
  }
  function districtDoors(model, site) {
    if (!site.rooms) return
    const stops = site.chapters.concat(site.places)
    model.entryLanes = [...(model.sightlines || [])]
    for (const [i, , x, z, a, , id, span] of site.rooms) {
      const [, , tx, tz] = stops[i]
      // Reserve the door-to-kerb line before the tree rows, OSM trees and
      // street furniture are seeded. This does not clear any collision cells.
      model.entryLanes.push([
        (x + tx) / 2,
        (z + tz) / 2,
        span ? 7.82 : 10.5,
        Math.hypot(tx - x, tz - z) + 5.68,
        a,
      ])
    }
    model.clear.push(...model.entryLanes)
    site.residenceWindows = new Map()
    const homes = new Map(site.rooms.filter((r) => r[5] === 'dorm').map((r) => [r[6], r])),
      baseBuild = model.build,
      baseDraw = model.drawBlock,
      basePlant = model.plant
    const basePassage = model.passage,
      basePrune = model.prune
    model.prune = (trees) => {
      basePrune?.call(model, trees)
      // Store only the crown extents. Share one compact buffer per campus.
      const tops = []
      for (const { x, z, h, w, type, base } of trees)
        if (h + base >= 7.5) tops.push(x, z, h + base, h * w * (type === 3 ? 0.215 : 0.403))
      const crowns = new Float32Array(tops)
      for (const wall of site.residenceWindows.values()) wall.trees = crowns
    }
    model.passage = (ctx, id, a, h) =>
      basePassage?.(ctx, id, a, h) || (model.links?.has(id) && link(ctx, a, h, id))
    model.drawBlock = (ctx, id, a, m) => {
      if (homes.has(id) && !m.base) {
        site.residenceWindows.set(id, { rings: a, field: ctx.F, height: m.height, count: m.count })
        const detail = model.residences?.[id]
        if (detail) detail.dormitory(ctx, a, m)
        else residence(ctx, id, a, m, homes.get(id))
        model.residenceTop?.(ctx, id, a, m)
        return true
      }
      return baseDraw?.(ctx, id, a, m)
    }
    model.build = (ctx) => {
      baseBuild(ctx)
      const sliding = []
      for (const r of site.rooms)
        if (r[7]) {
          const detail = model.residences?.[r[6]]
          if (detail) detail.doorway(ctx)
          else if (!model.doorway?.(ctx, r)) {
            vestibule(ctx, r)
            if (r[5] === 'dorm') sliding.push(r)
          }
        }
      slidingEntrances(ctx, sliding)
    }
    model.plant = (ctx) => {
      basePlant(ctx)
      for (const r of site.rooms)
        if (!model.residences?.[r[6]] && !model.courts?.has(r[6])) court(ctx, r)
    }
  }
  Object.assign(Campus, {
    districtDoors,
    dormWindow,
    bicycle,
    exteriorSide: orientation,
    doorLocal,
    crossed,
    doorHit,
  })
})()
