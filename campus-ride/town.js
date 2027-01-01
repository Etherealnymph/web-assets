/* Shared map interpreter. The two campuses supply independent GIS plans,
 * planting schemes, landmark geometry and track/camera keys. */
;(() => {
  const {
    T,
    vec,
    rng,
    ring,
    TAU,
    PI,
    clamp,
    mix,
    edges,
    tint,
    Draw,
    Path,
    Grove,
    Ground,
    decode,
    life,
    rails,
    pause,
  } = Campus
  function footprint(a) {
    let x = 0,
      z = 0,
      n = a.length / 2
    for (let i = 0; i < a.length; i += 2) {
      x += a[i]
      z += a[i + 1]
    }
    return [x / n, z / n]
  }
  function routeLine(B, a, w, y, color, tag, surface) {
    // Use a continuous mitered ribbon, with joins clamped at sharp corners.
    let prev
    for (let i = 0; i < a.length; i += 2) {
      const j = Math.max(0, i - 2),
        k = Math.min(i + 2, a.length - 2),
        x = a[i],
        z = a[i + 1]
      const a0 = Math.atan2(z - a[j + 1], x - a[j]),
        a1 = Math.atan2(a[k + 1] - z, a[k] - x)
      const t0 = i === 0 ? a1 : a0,
        t1 = i === a.length - 2 ? a0 : a1
      let diff = t1 - t0
      if (diff > PI) diff -= TAU
      else if (diff < -PI) diff += TAU
      const v = t0 + diff * 0.5,
        f = (w * 0.5) / Math.max(0.54, Math.cos(diff * 0.5))
      const s = -Math.sin(v) * f,
        c = Math.cos(v) * f,
        p = [
          [x - s, y, z - c],
          [x + s, y, z + c],
        ]
      if (prev && !surface?.(B, prev, p, color, tag))
        B.quad(prev[0], prev[1], p[1], p[0], color, tag)
      prev = p
    }
  }
  function lanes(B, r, width, edge = true) {
    edges(
      r,
      (x, z, a, b, l) => {
        const angle = Math.atan2(b, a)
        for (let u = 1; u < l - 2; u += 6)
          B.plane(x + a * (u + 1), 0.106, z + b * (u + 1), 2.82, 0.128, 0xe8e4d3, 0, angle)
        if (edge)
          for (let s of [-1, 1])
            B.plane(
              x + (a * l) / 2 - b * s * (width / 2 - 0.32),
              0.107,
              z + (b * l) / 2 + a * s * (width / 2 - 0.32),
              l,
              0.111,
              0xf4edd5,
              0,
              angle,
            )
      },
      false,
    )
  }
  function court(B, F, a, type, id, zh) {
    const r = a[0]
    let length = 0,
      angle = 0
    edges(r, (x, z, u, v, d) => {
      if (d > length) {
        length = d
        angle = Math.atan2(v, u)
      }
    })
    const [x, z] = footprint(r),
      basket = type === 'basketball',
      tennis = type === 'tennis'
    const w = tennis ? 10.97 : basket ? 14.8 : 21,
      l = tennis ? 23.7 : basket ? 27.6 : 32
    const c = tennis ? 0x497894 : basket ? 0x427b77 : 0x70a450
    B.poly(a, 0.142, basket ? 0xab5a47 : tennis ? 0x52886e : c, type === 'soccer' ? 66 : 33)
    if (!tennis && !basket) return
    B.plane(x, 0.154, z, l, w, c, 33, angle)
    const mark = 0xf5e9d6
    const patch = (dx, dz, v, b, col = mark) =>
      B.plane(
        x + Math.cos(angle) * dx - Math.sin(angle) * dz,
        0.171,
        z + Math.cos(angle) * dz + Math.sin(angle) * dx,
        v,
        b,
        col,
        0,
        angle,
      )
    for (let t of [-1, 1]) {
      patch((t * l) / 2, 0, 0.095, w)
      patch(0, (t * w) / 2, l, 0.095)
      if (tennis) {
        patch(0, t * (w / 2 - 1.32), l, 0.075)
        patch(6.41 * t, 0, 0.075, 8.21)
      } else {
        patch((l / 2 - 2.82) * t, 0, 5.64, 4.63, 0xb5624e)
        const u = x + Math.cos(angle) * t * (l * 0.5 + 0.41),
          v = z + Math.sin(angle) * t * (l * 0.5 + 0.41)
        F.stump(u, v, 0.49)
        B.col(u, v, 0, 3.39, 0.098, 0x295456, 26, 6)
        B.box(
          u - t * Math.cos(angle),
          3.42,
          v - t * Math.sin(angle),
          0.11,
          1.1,
          1.86,
          0xe7eee7,
          24,
          angle,
        )
      }
    }
    patch(0, 0, 0.088, w)
    if (tennis) patch(0, 0, 12.82, 0.068)
    else B.line(ring(x, z, 1.78, 1.78, 19), 0.181, 0.094, mark, 0, true)
  }
  function streetLight(B, x, z, double = true, angle = 0, h = 6.4) {
    const base = Math.max(0, B.view.groundReliefAt?.(x, z) ?? 0)
    const c = double ? 0xf7f5e7 : 0x494948
    B.col(x, z, base + 0.08, base + h * 0.87, 0.104, c, 26, 7, 0.065)
    B.col(x, z, base + 0.02, base + 0.49, 0.185, c, 26, 8, 0.128)
    for (const s of double ? [-1, 1] : [1]) {
      let p = vec(x, base + h * 0.825, z)
      for (let i = 1; i <= 6; i++) {
        const a = (PI * 0.5 * i) / 6,
          d = s * 1.13 * (1 - Math.cos(a))
        const q = vec(
          x + d * Math.cos(angle),
          base + h * 0.825 + Math.sin(a) * 1.17,
          z + d * Math.sin(angle),
        )
        B.tube(p, q, 0.064, c, 26, 6, 0.047, false)
        p = q
      }
      B.box(p.x, p.y, p.z, 0.72, 0.103, 0.25, c, 26, angle)
      B.box(p.x, p.y - 0.055, p.z, 0.57, 0.06, 0.19, 0xfff4cb, 98, angle)
    }
  }
  function landscape(ctx) {
    const { B, db, F, S, site, rnd, zh } = ctx
    // Lower land avoids any coplanar interference with the water surface.
    B.plane(0, -0.185, 0, 5200, 5200, zh ? 0x5e8652 : 0x89985d, 10)
    for (const parcel of db.parcels || [db.campus]) {
      B.poly(parcel, -0.097, site.lawn ?? (zh ? 0x7ea14e : 0x94ac58), 10)
      F.fill(parcel, 'lawn')
    }
    const allow = (id) => !S.skipGround?.has(id)
    const colors = {
      wood: 0x50723f,
      forest: 0x617d3c,
      scrub: 0x668638,
      grass: zh ? 0x79a242 : 0x90a848,
      meadow: 0x9dae67,
      grassland: 0x9ca656,
    }
    for (let [i, t, a] of db.grounds) {
      if (!allow(i)) continue
      if (colors[t]) {
        B.poly(a, -0.057 + (i % 13) * 0.0024, tint(colors[t], 0.97 + rnd() * 0.09), 10)
        if (t === 'scrub') (B.band(a, -0.14, 0.54, colors[t], 91), B.poly(a, 0.54, colors[t], 91))
      }
      if (t === 'water') {
        B.layer('water')
        B.poly(a, 0.009, 0x4f9492, 70)
        B.layer()
        for (const r of a) B.line(r, 0.059, 0.53, 0xb3ac94, 14, true, 0.28)
        F.fill(a, 'water', 0.7)
      }
      if (t === 'swimming') {
        B.poly(a, 0.045, 0x439fa9, 33)
        F.fill(a, 'water')
      }
      if (t === 'surround') {
        B.poly(a, -0.125, 0x9b9a80, 11)
      }
      if (t === 'parking' || t === 'plaza') {
        B.poly(
          a,
          t === 'parking' ? 0.016 : 0.068,
          t === 'parking' ? 0x929080 : 0xcbc9b9,
          t === 'parking' ? 13 : 16,
        )
        F.fill(a, 'paved')
      }
      if (['basketball', 'tennis', 'soccer', 'badminton', 'volleyball'].includes(t)) {
        court(B, F, a, t, i, zh)
        F.fill(a, 'paved', 1)
      }
    }
    const roadColor = zh ? 0x686660 : 0x605d57
    for (const [i, t, w, bridge, a] of db.roads)
      if (t === 'canal') {
        B.layer('water')
        routeLine(B, a, w, 0.012, 0x41857b, 70)
        B.layer()
        F.line(a, w + 0.7, 'water')
      }
    const big = site.zh ? 15 : 13
    const sorted = db.roads.slice().sort((a, b) => a[3] - b[3] || a[2] - b[2])
    for (const [i, t, w, bridge, a] of sorted) {
      if (t === 'canal' || !allow(i)) continue
      const walking = ['path', 'footway', 'steps', 'pedestrian', 'cycleway'].includes(t),
        car = t === 'residential' || w >= 8
      const y = (walking ? 0.048 : car ? 0.091 : 0.073) + (i % 8) * 0.0008 + (bridge ? 0.048 : 0)
      const curb = (!walking && w > 4) || (bridge && w > 1)
      if (curb) routeLine(B, a, w + (walking ? 0.4 : 1.73), y - 0.015, 0xb4b2a4, 15, S.roadSurface)
      routeLine(
        B,
        a,
        w,
        y,
        walking ? (t === 'path' ? 0xbcab91 : 0xcac6b8) : car ? roadColor : 0x85817a,
        walking ? 16 : 12,
        S.roadSurface,
      )
      F.line(a, w + (walking ? 0.6 : 1), walking ? 'paved' : 'road')
      if (w >= big || ['primary', 'secondary', 'motorway'].includes(t)) lanes(B, a, w)
      if (bridge) {
        edges(
          a,
          (x, z, ax, az, l) => {
            if (l < 3 || l > 95) return
            for (let s of [-1, 1]) {
              const r = (e, b) =>
                vec(x + ax * e - az * s * (w / 2 + 0.11), b, z + az * e + ax * s * (w / 2 + 0.11))
              for (let i = 0; i <= l; i += 2.3)
                B.tube(r(i, y), r(i, y + 1.07), 0.081, 0xbeb8a5, 24, 6)
              for (let b of [0.49, 1.04]) B.tube(r(0, b + y), r(l, b + y), 0.074, 0x9a8c73, 26, 6)
            }
          },
          false,
        )
      }
    }
  }
  function generic(ctx) {
    const { B, db, F, S, zh, rnd } = ctx
    for (const [i, t, floors, h, base, a] of db.blocks) {
      if (S.skipBlock(i)) continue
      if (db.parcels && t === 'roof') {
        B.band(a, Math.max(h - 0.34, base), h, 0xddd8cb, 24)
        B.poly(a, h, 0xd7d2c4, 24)
        B.poly(a, Math.max(h - 0.34, base), 0xc8c5ba, 24)
        continue
      }
      const [x, z] = footprint(a[0]),
        central = db.parcels
          ? x > ctx.site.range[0] &&
            x < ctx.site.range[2] &&
            z > ctx.site.range[1] &&
            z < ctx.site.range[3]
          : zh
            ? x > -110 && x < 273 && z < 140 && z > -535
            : x > -625 && x < 511 && z > -1391 && z < 306
      const house = t === 'residential' || t === 'apartments' || t === 'dormitory'
      // In the surrounding districts keep surveyed heights when present. Residential
      // shells with missing levels use a neighbourhood estimate, never a survey claim.
      const alt = rng(i)
      const legacy = zh && t === 'residential' && floors === 10
      const tower = legacy && ((x > 242 && z < 85 && z > -415) || (x < -114 && z < -304))
      const count = !legacy
        ? floors
        : tower
          ? 13 + Math.floor(alt() * 9)
          : 5 + Math.floor(alt() * 3)
      const height = legacy ? count * 3.15 : h
      let c = house ? (zh ? 0xdbc9a8 : 0xdbc5ad) : zh ? 0xe0ab91 : 0xe2dbcb
      if (i === 987943106) c = 0x91aabd
      if (house && !central) c = [0xcfc3ad, 0xbeb9ae, 0xc5ac97, 0xb7b5ae, 0xc2b6a3, 0xd9c7b1][i % 6]
      c = tint(c, 0.855 + 0.184 * rnd())
      const type = house ? 102 : central ? 100 : 103
      if (S.passage?.(ctx, i, a, height)) continue
      if (base < 1.8) F.fill(a, 'building', 0.37)
      if (S.drawBlock?.(ctx, i, a, { height, base, count, house, central, c, type })) continue
      B.layer('solid', central ? 1170 : 1540)
      B.band(
        a,
        base - 0.17,
        height,
        c,
        type,
        house ? 3.45 : 4.1,
        Math.max(1, Math.round(((height - base) / height) * count)),
      )
      if (base > 1) B.poly(a, base - 0.16, 0x969188, 24)
      B.poly(a, height, tint(c, 0.78), 25)
      const trim = central ? 0xf0eade : 0xded7c3
      if (house && height > 5.4) {
        B.layer('solid', 655)
        const r = a[0]
        B.line(r, height + 0.23, 0.48, tint(c, 0.93), 1, true, 0.68)
        for (let j = 2; j < count; j += tower ? 3 : 2)
          B.line(r, height * (1 - j / count), 0.56, tint(c, 0.84), 24, true, 0.22)
        if (!tower && r.length === 8 && i % 4 === 0) {
          const a = Math.atan2(r[3] - r[1], r[2] - r[0]),
            w = Math.hypot(r[2] - r[0], r[3] - r[1]),
            d = Math.hypot(r[6] - r[0], r[7] - r[1])
          Campus.hipped(
            B,
            x,
            z,
            height + 0.19,
            Math.max(w, d) + 0.6,
            Math.min(w, d) + 0.63,
            1.87,
            0xa6674e,
            w > d ? a : a + PI * 0.5,
          )
        } else {
          B.box(x, height + 0.88, z, 4.7, 1.77, 3.68, tint(c, 0.956), 1)
          if (tower) B.box(x, height + 2.14, z, 2.83, 1.86, 2.15, tint(c, 0.83), 24)
        }
        if (count > 8)
          edges(r, (px, pz, ax, az, len) => {
            if (len < 6) return
            const a = Math.atan2(az, ax)
            for (let d = 0.77; d < len; d += 8.9)
              B.box(
                px + ax * d,
                height * 0.5,
                pz + az * d,
                0.81,
                height + 0.52,
                0.81,
                tint(c, 1.07),
                1,
                a,
              )
          })
      }
      if (!central || height < 4) continue
      B.layer('solid', 485)
      for (const r of a)
        if (r.length < 250) {
          B.line(r, height, 0.46, trim, 1, true, 0.67)
          if (!base) B.line(r, 0.53, 0.147, 0xa7a79e, 1, true, 1.14)
          if (floors >= 4) B.line(r, height - height / floors - 0.095, 0.32, trim, 1, true, 0.23)
        }
      if (!house && a.length === 1 && a[0].length <= 10 && floors >= 4)
        B.box(x, height + 1, z, 4.6, 2.1, 5.2, trim, 1)
    }
    B.layer()
  }
  // Extend streets beyond the campus boundary without inventing a street grid.
  // The exclusion mask clips the verges to the mapped road, lake and building outlines.
  function verges(ctx) {
    const { B, db, F, G, zh } = ctx
    const rand = rng(4109)
    const mask = new Ground(
      ctx.site.backdrop || (zh ? [-755, -1002, 861, 659] : [-1130, -1710, 1270, 770]),
      0.65,
    )
    mask.rect(0, 0, 4800, 4800, 'lawn')
    for (const parcel of db.parcels || [db.campus]) mask.fill(parcel, 'blocked', 1.15)
    for (const [id, tag, rings] of db.grounds) {
      if (
        [
          'water',
          'parking',
          'swimming',
          'plaza',
          'running',
          'soccer',
          'basketball',
          'tennis',
          'volleyball',
          'badminton',
        ].includes(tag)
      )
        mask.fill(rings, 'blocked', 1.84)
    }
    for (const [id, t, n, h, g, rings] of db.blocks) mask.fill(rings, 'blocked', 2.45)
    for (const [i, t, w, bridge, r] of db.roads) mask.line(r, w + 0.61, 'blocked')
    mask.read()
    mask.free()
    const at = (x, z, h, t) => {
      if (
        mask.at(x, z) < 30 ||
        (db.parcels && (F.at(x, z) >= 70 || ctx.S.open(x, z))) ||
        (F.at(x, z) > 0 && F.at(x, z) < 20) ||
        (zh && Math.abs(x) < 28 && z > 116 && z < 180) ||
        (!db.parcels && !zh && x > -65 && x < 49 && z > 302 && z < 395)
      )
        return
      const base = ctx.world.groundReliefAt?.(x, z) ?? -0.16
      G.add(x, z, h, t, base > 0.03 ? base - 0.34 : base, true)
    }
    for (const [id, typ, w, bridge, r] of db.roads) {
      if (bridge || w < 4.5 || typ === 'canal') continue
      edges(
        r,
        (x, z, u, v, length) => {
          for (let k = 2 + rand() * 4; k < length; k += 7 + rand() * 3)
            for (let sign of [-1, 1]) {
              const m = (w / 2 + 1.5 + rand() * 0.95) * sign
              const a = x + u * k - v * m,
                b = z + v * k + u * m
              at(a, b, 5.8 + rand() * 6, zh ? (rand() > 0.58 ? 10 : 1) : rand() > 0.86 ? 2 : 5)
            }
        },
        false,
      )
    }
    // Outlying groves and planted verges fade behind the nearest urban blocks.
    for (let j = 0; j < (zh ? 5100 : 6700); j++) {
      const x = mask.x + (rand() * mask.w) / mask.k,
        z = mask.z + (rand() * mask.h) / mask.k
      if (!db.parcels && !zh && x > 800 && z < -210) continue
      if (zh && x > 115 && z < -265) {
        for (let i = 0; i < 2; i++)
          at(x + rand() * 10, z + rand() * 10, 6.5 + rand() * 8, [1, 3, 0, 10][j % 4])
      }
      at(x, z, 5.5 + rand() * 8, zh ? [0, 1, 6, 10][j % 4] : [0, 1, 6, 8][j % 4])
    }
    ctx.S.outerGroves?.(ctx, mask)
  }
  function plant(ctx) {
    const { B, db, F, S, zh, rnd, G } = ctx
    const canopy = (x, z, h, type) => {
      if (db.parcels && (F.at(x, z) !== 32 || S.open(x, z))) return
      G.add(x, z, h, type, 0, !db.parcels)
    }
    for (const [x, z] of db.trees) canopy(x, z, 7 + 5 * rnd(), rnd() < 0.32 ? 2 : 0)
    for (const a of db.rows) {
      if (!db.parcels && !zh && a[0] > 72 && a[0] < 131 && a[1] > -596) continue
      edges(
        a,
        (x, z, u, v, l) => {
          for (let j = 0; j < l - 1; j += 8.2)
            canopy(x + u * j, z + v * j, 8 + rnd() * 5, zh ? 0 : 2)
        },
        false,
      )
    }
    S.plant(ctx)
    S.alongRoads?.(ctx)
    // Densities are illustrative, but the sampled wood and lawn boundaries
    // and the places where planting stops come from the plan.
    for (const [i, t, all] of db.grounds) {
      if (!['wood', 'forest', 'scrub', 'meadow', 'grass', 'grassland'].includes(t)) continue
      const p = all[0],
        xs = p.filter((v, j) => !(j % 2)),
        zs = p.filter((v, j) => j % 2)
      const x1 = Math.min(...xs),
        x2 = Math.max(...xs),
        z1 = Math.min(...zs),
        z2 = Math.max(...zs)
      const dense = ['forest', 'wood'].includes(t),
        bush = t === 'scrub'
      let n = Math.min(1450, ((x2 - x1) * (z2 - z1)) / (dense ? 42 : bush ? 9 : 260))
      for (let k = 0; k < n; k++) {
        const x = mix(x1, x2, rnd()),
          z = mix(z1, z2, rnd())
        if (F.at(x, z) !== 32 || S.open(x, z)) continue
        let hit = false
        edges(p, (a, b, u, v, l) => {
          if (b > z !== b + l * v > z && x < a + (u * (z - b)) / v) hit = !hit
        })
        if (!hit) continue
        G.add(
          x,
          z,
          bush ? 0.8 + 1.4 * rnd() : 6 + rnd() * 10,
          zh ? [1, 0, 6, 10][k % 4] : [0, 3, 1, 0, 4, 6, 5, 9, 0][k % 9],
        )
      }
    }
    const envelope = db.parcels
      ? ctx.site.range
      : zh
        ? [-96, -508, 244, 132]
        : [-578, -1390, 850, 308]
    for (let j = 0; j < (ctx.site.plants ?? (zh ? 1690 : 14200)); j++) {
      const [a, b, c, d] = envelope,
        x = mix(a, c, rnd()),
        z = mix(b, d, rnd())
      if (F.at(x, z) !== 32 || S.open(x, z)) continue
      const h = zh ? 5 + rnd() * 8 : 6 + rnd() * 11
      if (
        !F.allows(x, z, 2.25) ||
        F.at(x + 2, z) >= 70 ||
        F.at(x - 2, z) >= 70 ||
        F.at(x, z + 2) >= 70 ||
        F.at(x, z - 2) >= 70
      )
        continue
      G.add(x, z, h, zh ? [6, 0, 10, 1][j % 4] : [3, 0, 0, 1, 5, 6, 9][j % 7])
    }
    verges(ctx)
    S.prune?.(G.trees)
    G.draw()
  }
  function pedestrians(ctx) {
    const { F, B, db, S, zh, rnd, G } = ctx,
      actors = []
    for (const [id, t, w, br, a] of db.roads) {
      if (!['footway', 'path', 'pedestrian', 'residential', 'service'].includes(t)) continue
      edges(
        a,
        (x, z, u, v, l) => {
          for (let k = 1 + rnd() * 16; k < l; k += zh ? 10 + rnd() * 25 : 16 + rnd() * 38) {
            const y = (rnd() > 0.5 ? -1 : 1) * w * 0.34,
              p = x + u * k - y * v,
              q = z + v * k + y * u
            if (!F.allows(p, q, 0.61) || F.at(p, q) < 100) continue
            const [d, h] = G.proximity(p, q)
            if ((d < 2.7 && h < 8) || d > 65) continue
            const angle = Math.atan2(v, u) + (rnd() < 0.5 ? PI : 0)
            actors.push([p, q, F.level(p, q), angle, 0])
          }
        },
        false,
      )
    }
    life(B, actors.concat(ctx.actors), F, G)
  }
  // An imported school mesh owns its own floors, doors and vegetation.
  // Draw just the clipped exterior with an independent planting mask.
  function surroundings(world, site, path, db) {
    const B = new Draw(world)
    const F = new Ground(site.backdrop || [-755, -1002, 861, 659], 0.65)
    const G = new Grove(B, path, F, site)
    const ctx = {
      world, site, path, db, B, F, G, zh: site.zh,
      S: { skipBlock: () => false }, rnd: rng(87694),
    }
    if (!world.hills) Campus.relief(world)
    landscape(ctx)
    generic(ctx)
    B.flush()
    F.read()
    F.free()
    verges(ctx)
    G.draw()
    return G.trees.length
  }
  async function build(world, site, report, S) {
    const db = window.CampusPlan,
      B = new Draw(world),
      zh = site.zh
    report('读取校园轮廓', 0.1)
    const path = new Path(new Float32Array(await decode(window.TourData.ride))).compose(
      S.cues || [],
    )
    const F = new Ground(
      site.bounds || (zh ? [-150, -560, 315, 200] : [-700, -1460, 1000, 425]),
      site.scale ?? (zh ? 4 : 2),
    )
    const G = new Grove(B, path, F, site)
    const ctx = { B, F, G, path, world, site, db, S, zh, rnd: rng(87694), actors: [] }
    report('铺设道路与水岸', 0.22)
    await pause()
    Campus.relief(world)
    landscape(ctx)
    generic(ctx)
    B.flush()
    report('搭建校园地标', 0.4)
    await pause()
    S.build(ctx)
    if (db.walls) Campus.enclosure(B, F, db.walls, S.fence)
    else Campus.perimeter(ctx)
    B.flush()
    B.stamp()
    F.read()
    F.free()
    report('种植林荫道', 0.54)
    await pause()
    plant(ctx)
    pedestrians(ctx)
    report('铺设轨道', 0.79)
    await pause()
    rails(B, path, F, site)
    return { path, field: F, trees: G.trees.length, db }
  }
  Object.assign(Campus, { build, surroundings, routeLine, streetLight, footprint, lanes })
})()
