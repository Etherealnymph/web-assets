/* 老和山与西区球场外侧的茶园。地块来自 OSM 1534785957、1536182682。
 * 栽植方向参考俯视影像，垄距、树高、树种和林缘为游览场景估计。
 * The trail and timber lookout inside the wall are part of the game. */
;(() => {
  const { rng, tint, TAU, vec } = Campus
  const fields = [
    [
      0.367,
      [
        [-306.9, 322.1],
        [-365.5, 313.9],
        [-400.3, 391.8],
        [-397.1, 409.0],
        [-356.3, 428.9],
        [-375.9, 478.2],
        [-370.9, 481.3],
        [-353.4, 485.7],
        [-344.6, 484.0],
        [-339.8, 451.8],
        [-319.1, 457.5],
        [-313.3, 444.4],
        [-336.7, 436.6],
        [-320.1, 395.4],
        [-304.7, 400.6],
        [-285.6, 340.6],
      ],
    ],
    [
      0.584,
      [
        [-493.1, 242.0],
        [-515.5, 279.7],
        [-500.8, 289.6],
        [-573.0, 353.3],
        [-543.7, 392.8],
        [-535.2, 393.9],
        [-519.0, 377.4],
        [-498.3, 367.7],
        [-472.9, 353.7],
        [-466.7, 344.1],
        [-482.0, 286.9],
        [-484.3, 273.3],
        [-472.9, 259.7],
        [-464.5, 248.2],
        [-480.5, 238.8],
      ],
    ],
  ]
  // Tree line, from the north road to the saddle southwest of campus.
  // Always clip against the surveyed perimeter, buildings and footpaths.
  const edge = [
    [-786, -470],
    [-543, -597],
    [-381, -654],
    [-265, -742],
    [-204, -789],
    [-117, -789],
    [-49, -744],
    [34, -687],
    [86, -589],
    [14, -491],
    [3, -336],
    [-78, -235],
    [-114, -174],
    [-206, -132],
    [-218, -95],
    [-314, -46],
    [-309, 55],
    [-312, 145],
    [-381, 184],
    [-426, 260],
    [-345, 312],
    [-400, 394],
    [-398, 419],
    [-353, 473],
    [-319, 539],
    [-300, 590],
    [-391, 663],
    [-415, 725],
    [-582, 843],
    [-786, 845],
  ]
  function within(path, x, z) {
    let hit = false
    let prev = path.at(-1)
    for (const cur of path) {
      if (
        cur[1] > z !== prev[1] > z &&
        x < ((prev[0] - cur[0]) * (z - cur[1])) / (prev[1] - cur[1]) + cur[0]
      )
        hit = !hit
      prev = cur
    }
    return hit
  }
  const planted = (x, z) =>
    x < -284 && x > -575 && z > 236 && z < 488 && fields.some(([, line]) => within(line, x, z))
  // A hedge has a narrow crown and sloping shoulders, a little darker
  // beneath the foliage. Sample the real triangle surface at every section.
  const profile = [
    [-0.803, -0.11],
    [-0.668, 0.65],
    [-0.363, 0.917],
    [0.343, 0.917],
    [0.662, 0.643],
    [0.801, -0.11],
  ]
  function rows(ctx, angle, boundary) {
    const { B, world } = ctx
    const c = Math.cos(angle),
      s = Math.sin(angle),
      random = rng(8431)
    const poly = boundary.map(([x, z]) => [x * c + z * s, z * c - x * s])
    const xs = poly.map((p) => p[0]),
      right = Math.max(...xs)
    let row = 0
    for (let u = Math.min(...xs) + 1.42; u < right; u += 2.077, row++) {
      if (row % 14 === 12) continue
      const hits = []
      let a = poly.at(-1)
      for (const b of poly) {
        if (a[0] > u !== b[0] > u) hits.push(a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]))
        a = b
      }
      hits.sort((a, b) => a - b)
      const color = tint(row % 12 < 7 ? 0x537937 : 0x698039, 0.89 + random() * 0.2)
      // Keep rows parallel but bend the crowns together over the slope.
      // Smaller growth variations break up silhouettes beside the deck.
      const section = (v) => {
        const axis = u + 0.245 * Math.sin(v * 0.208 + u * 0.157) + (random() - 0.5) * 0.148
        const rise = 0.86 + random() * 0.194 + 0.071 * Math.sin(v * 0.684 + u * 1.7)
        const width = 0.917 + 0.122 * random()
        return profile.map(([d, h]) => {
          const at = axis + d * width,
            x = c * at - s * v,
            z = s * at + c * v
          const tips = h < 0 ? 0 : (random() - 0.5) * 0.12
          return [x, world.groundReliefAt(x, z) + h * rise + tips, z]
        })
      }
      for (let k = 1; k < hits.length; k += 2) {
        const lo = hits[k - 1] + 1.35,
          hi = hits[k] - 1.35
        if (hi - lo < 1.64) continue
        const fromDeck = Math.hypot(c * u - s * hi + 565, s * u + c * hi - 340)
        const n = Math.ceil((hi - lo) / (fromDeck < 39 ? 0.874 : 2.57))
        let prev
        for (let i = 0; i <= n; i++) {
          const q = section(lo + ((hi - lo) * i) / n)
          if (prev) {
            const m = 0.934 + random() * 0.163
            for (let j = 0; j < 5; j++)
              B.quad(
                prev[j],
                q[j],
                q[j + 1],
                prev[j + 1],
                tint(color, [0.628, 0.958, 1.242, 1.024, 0.628][j] * m),
                117,
              )
          }
          if (!i || i === n) {
            B.quad(q[0], q[1], q[4], q[5], tint(color, 0.69), 117)
            B.quad(q[1], q[2], q[3], q[4], color, 117)
          }
          prev = q
        }
      }
    }
  }

  function rise(world, x, z) {
    if (x >= -416) return 0
    return Math.max(0, world.groundReliefAt(x, z) + 0.185)
  }
  // A virtual timber lookout inside the wall. Its west end meets the
  // uphill path at grade. The hillside drops away beneath the east end.
  function lookout({ B, F, world }) {
    const start = -576.5,
      end = -564.24,
      z = 340,
      half = 2.35
    const level = F.level(start, z) + 0.097
    const boards = 54,
      span = (end - start) / boards
    B.layer('solid', 337)
    const wood = [0x9e6946, 0xb08559, 0xaa7851, 0xb98458, 0xa77651]
    // Blend the first five boards to the surveyed cross-slope so the
    // camera doesn't step up when arriving diagonally from the north.
    const north = 0.08 + rise(world, start, z - half),
      south = 0.08 + rise(world, start, z + half)
    function deckY(x, a) {
      const t = Math.min(1, (x - start) / (5 * span))
      const rim = north + (south - north) * ((a - z + half) / (2 * half))
      return rim + (level - rim) * t
    }
    const endBoard = (x, a) => [x, deckY(x, a), a]
    for (let i = 0; i < boards; i++) {
      const x = start + (i + 0.5) * span
      const material = wood[(i * i + 3 * i + Math.floor(i / 3)) % wood.length]
      if (i >= 5) {
        B.box(x, level - 0.065, z, span - 0.007, 0.13, half * 2 + 0.18, material, 0)
        continue
      }
      const lo = x - span * 0.5,
        hi = lo + span,
        l = z - half - 0.09,
        r = z + half + 0.09
      B.quad(endBoard(lo, l), endBoard(lo, r), endBoard(hi, r), endBoard(hi, l), material)
      for (const edge of [l, r])
        B.quad(
          endBoard(lo, edge),
          endBoard(hi, edge),
          [hi, deckY(hi, edge) - 0.18, edge],
          [lo, deckY(lo, edge) - 0.18, edge],
          0x63492d,
        )
    }
    for (const sign of [-1, 1]) {
      const side = z + sign * half
      B.box((start + end) / 2, level - 0.235, side - sign * 0.17, end - start, 0.28, 0.22, 0x543e2a)
      for (let i = 0; i <= 7; i++) {
        const x = start + (i * (end - start)) / 7
        const low = world.groundReliefAt(x, side)
        B.box(x, (low + level + 1) / 2 - 0.09, side, 0.133, level + 1.18 - low, 0.133, 0x513f30)
        if (i > 1) {
          B.box(x, low + 0.125, side, 0.37, 0.75, 0.37, 0xafa899, 24)
          B.box(x, level - 0.177, side, 0.194, 0.088, 0.194, 0x323c38, 26)
        }
      }
      for (const h of [0.22, 0.414, 0.608, 0.802])
        B.tube(vec(start, level + h, side), vec(end, level + h, side), 0.012, 0x687570, 26, 5)
      B.box((end + start) * 0.5, level + 1.022, side, end - start + 0.192, 0.088, 0.168, 0x815334)
    }
    for (const off of [-1.72, 1.72]) B.box(end, level + 0.5, z + off, 0.08, 1, 0.08, 0x4b544c, 26)
    for (const h of [0.18, 0.382, 0.584, 0.786])
      B.tube(vec(end, level + h, z - half), vec(end, level + h, z + half), 0.011, 0x566460, 26, 5)
    B.box(end, level + 1.021, z, 0.097, 0.065, 2 * half - 0.12, 0x71482d)
    B.box(end, level - 0.214, z, 0.205, 0.277, 2 * half + 0.155, 0x47352b)
    B.layer()
    F.rect((start + end) * 0.5, z, end - start, 2 * half, 'paved')
    for (const side of [z - half, z + half]) F.line([start, side, end, side], 0.86, 'building')
    F.line([end, z - half, end, z + half], 0.57, 'building')
    F.markViewpoint(-565.17, z)
    F.pathY.unshift((x, a) => {
      if (x >= start && x <= end && Math.abs(a - z) <= half) return deckY(x, a)
    })
  }
  function walk(ctx) {
    if (!ctx.world.groundReliefAt) return
    // This is also the ground sampler used by the fence and foot graph.
    // The default level stays in use throughout the built-up campus.
    ctx.F.pathY.unshift((x, z) => {
      if (x >= -416) return
      const h = rise(ctx.world, x, z)
      if (h > 0) return 0.08 + h
    })
    lookout(ctx)
  }
  function ribbon(B, a, b, color, tag) {
    const world = B.view
    if (!world.groundReliefAt || Math.min(a[0][0], a[1][0], b[0][0], b[1][0]) > -416) return false
    // Subdivide both axes of the original mitered road. The cross-slope
    // would otherwise bury the uphill verge of a wide road between bends.
    const length = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2])
    const n = Math.ceil(Math.max(length(a[0], b[0]), length(a[1], b[1])) / 1.27)
    const w = Math.ceil(Math.max(length(a[0], a[1]), length(b[0], b[1])) / 1.06)
    if (!n || !w) return false
    const mix = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1], p[2] + (q[2] - p[2]) * f]
    let prev
    for (let i = 0; i <= n; i++) {
      const l = mix(a[0], b[0], i / n),
        r = mix(a[1], b[1], i / n)
      const pts = []
      for (let j = 0; j <= w; j++) {
        const v = mix(l, r, j / w)
        const dy = rise(world, v[0], v[2])
        v[1] += dy
        if (tag === 15) v[1] -= Math.min(0.063, dy)
        pts.push(v)
        if (i && j) B.quad(prev[j - 1], prev[j], v, pts[j - 1], color, tag)
      }
      prev = pts
    }
    return true
  }

  function grove(ctx, mask) {
    const { world, B, G } = ctx
    if (!world.groundReliefAt) return
    B.layer('solid', 731)
    for (const [angle, outline] of fields) rows(ctx, angle, outline)
    // Remove decorative roadside trees only in the two tea fields. Pruning
    // here leaves the sequence used to plant the rest of the campus intact.
    for (let i = G.trees.length - 1; i >= 0; i--) {
      const { x, z } = G.trees[i]
      if (planted(x, z)) G.trees.splice(i, 1)
      else if (x < -416 && world.groundReliefAt(x, z) > 0)
        G.trees[i].base = world.groundReliefAt(x, z) - 0.38
    }
    // The far forest needs no collision grid. One instanced crown per cell
    // uses the same wind, seasonal colour and screen-distance detail as the avenue.
    const r = rng(47682),
      stride = 10.95
    const colors = [0x446334, 0x396139, 0x406a45, 0x58713c, 0x406653, 0x557a41]
    B.layer('solid', 340)
    for (let row = 0; row < 150; row++)
      for (let col = 0; col < 81; col++) {
        const z = -789 + stride * (row + (r() - 0.5) * 0.63)
        const x = -783 + stride * (col + (row % 2) * 0.5 + (r() - 0.5) * 0.68)
        if (!within(edge, x, z) || planted(x, z) || mask.at(x, z) < 30) continue
        if (
          mask.at(x - 4, z) < 30 ||
          mask.at(x + 4, z) < 30 ||
          mask.at(x, z - 4) < 30 ||
          mask.at(x, z + 4) < 30
        )
          continue
        const y = world.groundReliefAt(x, z)
        const h = 12.27 + r() * 5.18 + 1.81 * Math.sin(x * 0.053 + z * 0.026)
        const w = 12.4 + r() * 5.3
        const color = tint(colors[Math.floor(r() * colors.length)], 0.884 + 0.247 * r())
        const k = r()
        G.distant(
          x,
          y + 0.599 * h,
          z,
          w,
          0.93 * h,
          r() * TAU,
          color,
          k < 0.807 ? 43 : k < 0.974 ? 42 : 45,
          col % 2,
        )
        if (x > -675 && z > -612 && z < 568)
          B.col(x, z, y - 0.53, y + 0.667 * h, 0.213, 0x493c2c, 0, 4, 0.119)
      }
    B.layer()
  }
  Campus.yuquanFoothill = { grove, ribbon, walk }
})()
