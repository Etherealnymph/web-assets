/* Metric boundaries from the campus plans. Wall panels and piers are an
 * interpretation. Keep the observed gateways, road crossings and main courts open. */
;(() => {
  const gates = {
    q: [
      [-623, -750, 9],
      [-633, -348, 11],
      [-618, -1036, 7],
      [-603, -1164, 8],
      [-641, 81, 7],
      [-437, 309, 10],
      [412, 260, 9],
      [811, -461, 8],
      [-637, -206, 6],
      [-606, -1351, 4],
    ],
    z: [
      [0.4, 134, 26.9],
      [-97, -200, 5.6],
      [65, -365, 15],
      [266, 140, 6],
      [275, 105, 16],
    ],
  }
  function panel(ctx, x, z, u, v) {
    const { B, F, zh } = ctx
    const len = Math.hypot(u - x, v - z),
      a = Math.atan2(v - z, u - x)
    if (len < 0.035) return
    const mx = (x + u) * 0.5,
      mz = (z + v) * 0.5
    const foot = zh ? 0xb8a796 : 0xa69e91,
      cap = zh ? 0xffecd4 : 0xdfd9c8,
      post = zh ? 0xe9b194 : 0xbeb4a5,
      iron = zh ? 0x364a47 : 0x43504d
    const n = Math.max(1, Math.round(len / (zh ? 3.08 : 3.76)))
    const dx = (u - x) / n,
      dz = (v - z) / n
    // Standing surfaces use the same breakpoints as the visible masonry.
    if (F.ctx) F.line([x, z, u, v], 0.76, 'building')
    // The antialiased map line can leave two half-filled cells when a fence
    // follows a grid line. Stamp an independent, solid walking barrier as well.
    const samples = Math.ceil(len * F.k * 2.3)
    for (let i = 0; i <= samples; i++) {
      const t = i / samples
      F.stump(x + t * (u - x), z + t * (v - z), 0.34)
    }
    B.layer('solid', 610)
    B.box(mx, 0.22, mz, len + 0.022, 0.76, 0.42, foot, 1, a)
    B.box(mx, 0.626, mz, len + 0.026, 0.095, 0.49, cap, 24, a)
    B.box(mx, 1.837, mz, len + 0.015, 0.094, 0.129, iron, 26, a)
    B.box(mx, 0.799, mz, len + 0.017, 0.068, 0.106, iron, 26, a)
    for (let i = 0; i < n; i++) {
      const px = x + dx * i,
        pz = z + dz * i
      B.layer('solid', 475)
      B.box(px, 1.127, pz, 0.39, 2.27, 0.47, post, 1, a)
      B.box(px, 2.272, pz, 0.489, 0.128, 0.55, cap, 24, a)
      B.layer('solid', 169)
      B.box(px, 2.115, pz, 0.418, 0.096, 0.502, cap, 24, a)
      const slots = Math.ceil(len / (n * 0.197))
      for (let j = 1; j < slots; j++) {
        const height = 2.049 + (j % 2) * 0.056
        const X = x + dx * (i + j / slots),
          Z = z + dz * (i + j / slots)
        // Two crossed strips keep the bars solid when viewed from a grazing angle.
        for (const b of [a, a + Math.PI * 0.5]) {
          const h = 0.024 * Math.cos(b),
            k = 0.024 * Math.sin(b)
          B.quad(
            [X - h, 0.649, Z - k],
            [X + h, 0.649, Z + k],
            [X + h, height, Z + k],
            [X - h, height, Z - k],
            iron,
            26,
          )
        }
      }
    }
    B.layer()
  }
  function perimeter(ctx) {
    const { db, zh } = ctx,
      r = db.campus[0]
    const pts = []
    for (let i = 0; i < r.length; i += 2) {
      const x = r[i],
        z = r[i + 1]
      if (!zh && z > 304 && x > -104 && x < 95) continue
      pts.push([x, z])
      if (!zh && x >= -106 && x <= -104 && z > 330) pts.push([-19.78, 331], [13, 331])
    }
    const gap = gates[zh ? 'z' : 'q']
    for (let i = 0; i < pts.length; i++) {
      const [x, z] = pts[i],
        [u, v] = pts[(i + 1) % pts.length]
      if (!zh && z === 331 && v === 331) continue
      const dx = u - x,
        dz = v - z,
        len = Math.hypot(dx, dz)
      if (len < 0.05) continue
      let intervals = [[0, len]]
      for (const [p, q, radius] of gap) {
        const t = ((p - x) * dx + (q - z) * dz) / len,
          side = ((p - x) * dz - (q - z) * dx) / len
        if (Math.abs(side) >= radius) continue
        const w = Math.sqrt(radius * radius - side * side)
        intervals = intervals
          .flatMap(([lo, hi]) => [
            [lo, Math.min(hi, t - w)],
            [Math.max(lo, t + w), hi],
          ])
          .filter(([lo, hi]) => hi > lo + 0.06)
      }
      for (const [lo, hi] of intervals) {
        const parts = Math.ceil((hi - lo) / 48)
        for (let k = 0; k < parts; k++) {
          const a = (lo + ((hi - lo) * k) / parts) / len,
            b = (lo + ((hi - lo) * (k + 1)) / parts) / len
          panel(ctx, x + dx * a, z + dz * a, x + dx * b, z + dz * b)
        }
      }
    }
  }
  function southWalkway(B, F) {
    // Reinstate fine bars culled by mesh simplification at the edge of HUST's
    // south approach. Follow the upstream street.cpp spans and keep the road open.
    for (const [a, b] of [
      [-413, -281],
      [-276, -171],
      [-168, -39],
      [39, 78],
      [97, 229],
      [253, 321],
    ]) {
      const at = (x) => 17.07 - Math.min(0, x + 245) * 0.227
      for (let x = a; x < b; x += 3.89) {
        const u = Math.min(b, x + 3.89)
        if (u - x < 0.19) continue
        const z = at(x),
          v = at(u),
          angle = Math.atan2(v - z, u - x)
        if (F.index(x, z) < 0) continue
        for (let j = 0; j <= 18; j++) {
          const px = x + ((u - x) * j) / 18,
            pz = z + ((v - z) * j) / 18
          if (F.at(px, pz) > 0) {
            F.stump(px, pz, 0.45)
          }
          if (j === 0 || j === 18) continue
          B.layer('solid', 155)
          B.box(px, 1.259, pz, 0.044, 1.37, 0.052, 0x383e42, 26, angle)
        }
      }
    }
    B.layer()
  }
  Object.assign(Campus, { perimeter, southWalkway })
})()
