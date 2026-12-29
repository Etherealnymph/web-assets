/* Ground-floor dining rooms. The local +Z axis faces the forecourt. Keep
   the roof and upper storeys over the uncut footprint, including the
   rear kitchen. The cutout, doors and walk mask use the same dimensions. */
;(() => {
  const { bay } = Campus
  const depth = 24.7,
    ceiling = 4.04
  const cream = 0xf0ece0,
    steel = 0xb4bcb8,
    iron = 0x414746,
    glaze = 0x547574
  const specs = {
    s: {
      // The two turning staircases land outside these three doorways.
      base: [-17.515, -124.16, -0.335],
      edge: 7,
      width: 37.6,
      center: 0,
      doors: [-9.8975, 0, 9.8975],
      step: 9.8975,
      wall: 0xe5d8bf,
      head: '阳 光 餐 厅',
      station: '美食广场',
      stalls: ['时蔬', '小炒', '盖饭', '家常菜', '面食', '汤羹'],
    },
    p: {
      // The west side of the long south frontage, below the ridged canopy.
      base: [478.75, -553.28, -0.1577],
      edge: 2,
      width: 49.104,
      center: -18.414,
      doors: [-36.828, -24.552, -12.276, 0],
      step: 12.276,
      wall: 0xdccba8,
      head: '休 闲 餐 厅',
      station: '学生大食堂',
      stalls: ['点心', '蒸味', '小炒', '自选餐', '面档', '风味餐', '饮品', '打包处'],
    },
    y: {
      base: [322.181, -310.2, 0.3366],
      edge: 3,
      width: 43.2,
      center: 0,
      doors: [-12, 0, 12],
      step: 12,
      wall: 0xceb398,
      head: '第 四 食 堂',
      station: '四食堂',
      stalls: ['生煎', '水饺', '花式面点', '自选餐', '蝴蝶面', '小炒', '汤羹'],
    },
  }

  function shell(ctx, rings, spec, floors, height) {
    const { B } = ctx,
      { base, edge, width, center, wall } = spec
    const b = bay(ctx, ...base),
      left = center - width / 2,
      right = center + width / 2
    const lower = rings[0].slice()
    lower.splice(
      2 * edge + 2,
      0,
      ...b.point(left, 0),
      ...b.point(left, -depth),
      ...b.point(right, -depth),
      ...b.point(right, 0),
    )
    B.layer('solid', 1420)
    B.band([lower, ...rings.slice(1)], -0.2, ceiling, wall, 100, 3.8, 1)
    B.band(rings, ceiling, height, wall, spec === specs.p ? 104 : 100, 3.984, floors - 1)
    B.poly(rings, ceiling, cream, 126)
    B.poly(rings, height, 0x858984, 25)
    for (let j = 1; j <= floors; j++) {
      B.line(
        rings[0],
        (height * j) / floors + (j === floors ? 0.1 : 0),
        0.8,
        j === 2 && spec === specs.y ? 0xd0bfa7 : cream,
        14,
        true,
        0.39,
      )
    }
    B.layer()
    return true
  }

  // Low sills and transoms leave a real view back to the square. The open
  // door leaves slide behind the adjacent panels, clear of the centreline.
  function front(b, spec) {
    const { center, width, doors, head } = spec
    const s = spec === specs.s,
      p = spec === specs.p,
      y = spec === specs.y
    const mullion = s ? steel : p ? 0x637875 : 0x4e524e
    const window = (a, c) => {
      const mid = (a + c) * 0.5,
        w = c - a,
        n = Math.ceil(w / 1.41)
      b.box(mid, 0.428, 0.087, w, 0.708, 0.31, cream, 126)
      b.box(mid, 0.793, 0.089, w, 0.071, 0.418, mullion, 26)
      b.box(mid, 3.473, 0.096, w, 1.004, 0.178, glaze, 134)
      for (const h of [2.566, 2.995, 3.742]) b.box(mid, h, 0.102, w, 0.066, 0.239, mullion, 26)
      for (let j = 0; j <= n; j++)
        b.box(a + (j * w) / n, 2.245, 0.101, 0.079, 3.417, 0.24, mullion, 26)
      b.fill(mid, 0.09, w, 0.372)
    }
    let last = center - width / 2
    for (const u of doors) {
      window(last, u - 1.808)
      last = u + 1.808
      b.box(u, 3.487, 0.176, 3.752, 1.101, 0.221, glaze, 134)
      b.box(u, 2.965, 0.255, 3.836, 0.22, 0.471, mullion, 26)
      b.box(u, 0.148, 0.255, 3.611, 0.055, 0.63, steel, 26)
      for (const q of [-1, 1]) {
        b.box(u + q * 1.823, 1.561, 0.25, 0.157, 2.972, 0.468, mullion, 26)
        b.box(u + q * 1.975, 1.53, 0.523, 0.039, 0.69, 0.057, steel, 26)
        for (const h of [1.207, 1.853])
          b.box(u + q * 1.911, h, 0.521, 0.176, 0.045, 0.048, steel, 26)
        b.box(u + q * 0.864, 3.463, 0.289, 0.074, 1.028, 0.122, mullion, 26)
      }
      b.box(u, 2.768, -0.108, 0.754, 0.245, 0.11, 0x17634a, 126)
      b.sign('安全出口', u, 2.774, -0.17, 0.599, 0.152, '#edfff8', '', Math.PI, 'sans')
    }
    window(last, center + width / 2)
    if (y) {
      b.box(0, 3.699, 1.806, 13.98, 0.328, 4.296, cream)
      b.box(0, 4.309, 3.811, 13.945, 1.187, 0.45, 0x70402e)
      b.box(0, 4.946, 3.806, 14.306, 0.136, 0.596, cream)
      for (const q of [-1, 1]) {
        b.box(q * 5.919, 1.917, 3.037, 0.643, 3.737, 0.644, cream)
        b.fill(q * 5.919, 3.037, 0.643, 0.644)
        b.box(q * 5.919, 0.469, 3.037, 0.707, 0.873, 0.704, iron)
      }
    }
    const h = s ? 4.07 : p ? 3.483 : 4.29,
      z = s ? 2.376 : p ? 1.463 : 4.075,
      x = p ? -24.552 : 0
    if (!y) b.box(x, h, z - 0.179, 8.947, 1.109, 0.292, p ? 0x275347 : 0x913d27)
    b.sign(head, x, h, z, 5.795, 0.899, '#fff1ca')
  }

  // One indexed floor, with contact shading around the actual seat islands.
  // This keeps the grout continuous and avoids multiple coplanar decals.
  function tiledFloor(B, b, spec, islands) {
    const { center, width, doors, step } = spec
    const left = center - width * 0.5,
      w = width + 0.026,
      d = depth + 0.626
    const cols = Math.ceil(w / 0.306),
      rows = Math.ceil(d / 0.306)
    const slab = B.tile(...b.point(center, -depth * 0.5))
    const occ = Array.from({ length: rows + 1 }, () => new Float32Array(cols + 1))
    function shade(cx, cz, sx, sz, blur, gain) {
      const lx = Math.max(0, Math.floor(((cx - left - sx - blur) * cols) / w))
      const rx = Math.min(cols, Math.ceil(((cx - left + sx + blur) * cols) / w))
      const lz = Math.max(0, Math.floor(((cz + depth - sz - blur) * rows) / d))
      const rz = Math.min(rows, Math.ceil(((cz + depth + sz + blur) * rows) / d))
      for (let j = lz; j <= rz; j++) {
        const z = Math.max(0, Math.abs(-depth + (j * d) / rows - cz) - sz)
        for (let i = lx; i <= rx; i++) {
          const x = Math.max(0, Math.abs(left + (i * w) / cols - cx) - sx)
          const f = Math.min(1, Math.sqrt(x * x + z * z) / blur)
          occ[j][i] += gain * (1 - f * f * (3 - 2 * f))
        }
      }
    }
    for (const [x, z] of islands) {
      shade(x, z, 0.659, 0.552, 1.014, 0.265)
      for (const q of [-1, 1]) {
        shade(x + q * 0.87, z, 0.084, 0.252, 0.314, 0.2)
        shade(x, z + q * 0.825, 0.731, 0.126, 0.375, 0.081)
      }
    }
    for (const door of doors.slice(1))
      for (const z of [-5.69, -14.52]) shade(door - step * 0.5, z, 0.352, 0.352, 0.78, 0.329)
    for (const q of [-1, 1]) shade(center + q * width * 0.5, -12, 0.17, 13, 0.834, 0.351)
    shade(center, -22.5, width * 0.5, 1.136, 0.792, 0.297)
    shade(center, 0.09, width * 0.5, 0.119, 0.375, 0.112)
    const col = spec === specs.p ? 0xdeddd2 : 0xe5ddcd
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const x = left + (i * w) / cols,
          z = -depth + (j * d) / rows
        const id = slab.v.length / 3
        B.pt(
          slab,
          ...b.xyz(x, 0.151, z),
          Campus.tint(col, 1 - Math.min(0.562, occ[j][i])),
          133,
          x,
          z,
        )
        if (i && j) {
          const prev = id - cols - 1
          slab.ix.push(prev - 1, prev, id, prev - 1, id, id - 1)
        }
      }
    }
  }

  function shelf(B, b, u, i, span) {
    // Glazed tile returns and open work shelves. A strip of sky and a
    // dark reveal behind the bins give depth even from across the room.
    const a = u - span * 0.5 + 0.214,
      c = u + span * 0.5 - 0.214
    B.quad(
      b.xyz(a, 0.899, -23.041),
      b.xyz(c, 0.899, -23.041),
      b.xyz(c, 2.739, -23.041),
      b.xyz(a, 2.739, -23.041),
      0xa7aea0,
      135,
      c - a,
      1.84,
    )
    b.box(u, 1.147, -22.866, span - 0.387, 0.223, 0.39, 0x737c78, 134)
    b.box(u, 1.86, -22.856, span - 0.37, 0.054, 0.431, steel, 134)
    for (let q of [-1, 1]) {
      b.box(u + q * 1.313, 1.914, -22.846, 0.056, 1.463, 0.346, steel, 134)
      b.box(u + q * 2.169, 1.887, -22.842, 0.758, 1.188, 0.382, 0x9caca7, 134)
      for (let j of [-1, 1]) {
        b.box(u + q * 2.169 + j * 0.174, 1.884, -22.632, 0.323, 1.148, 0.046, 0xb6bbb3, 134)
        b.box(u + q * 2.169 + j * 0.064, 1.868, -22.598, 0.026, 0.187, 0.048, iron, 134)
      }
    }
    for (let j = -2; j <= 2; j++) {
      const x = u + j * 0.456
      const base = 1.906
      b.box(x, base + 0.094, -22.829, 0.344, 0.211, 0.376, steel, 134)
      b.box(x, base + 0.216, -22.829, 0.371, 0.042, 0.389, j % 2 ? 0xcfd9cf : 0x6b8278, 134)
      if (j % 2 === i % 2) {
        b.col(x, -22.831, 1.251, 1.527, 0.174, steel, 134, 0.202, 8)
        b.col(x, -22.831, 1.527, 1.585, 0.212, 0xe1ded1, 134, 0.088, 8)
        b.col(x, -22.831, 1.578, 1.63, 0.047, iron, 126, 0.052, 6)
      } else {
        for (let n = 0; n < 4; n++)
          b.box(x, 1.283 + 0.056 * n, -22.846, 0.402, 0.041, 0.332, 0xe5e8de, 134)
      }
    }
  }

  function pan(b, x, j, i, name, rnd) {
    const dumplings = /点心|水饺|面点|生煎|蒸味/.test(name)
    const palette = [
      [0xbd6c39, 0xa8502d, 0xdb8c43, 0xebb865],
      [0x7b943b, 0xabc556, 0xd9d570, 0x4d893e],
      [0xe7ac43, 0xefcb6d, 0xd75532, 0xcf9b48],
      [0x90412a, 0xbc683b, 0xd8a464, 0x728841],
      [0x86a43d, 0x568242, 0xabbd55, 0xb2cd79],
      [0xe6c78e, 0xf0d7b2, 0xf4d498, 0xefdeb4],
    ][dumplings ? 5 : (i + j) % 5]
    b.box(x, 1.142, -21.888, 0.562, 0.118, 0.567, steel, 134)
    b.box(x, 1.198, -21.888, 0.583, 0.034, 0.588, 0xdbdfd8, 134)
    b.box(x, 1.216, -21.888, 0.511, 0.034, 0.504, 0x66594a, 134)
    b.box(x, 1.235, -21.888, 0.482, 0.022, 0.466, palette[0], 126)
    if (!/汤|饮品/.test(name)) {
      for (let a = -1; a <= 1; a++)
        for (let k = -1; k <= 1; k++) {
          const X = x + a * 0.155 + 0.027 * (rnd() - 0.5),
            z = -21.889 + k * 0.156 + 0.022 * (rnd() - 0.5)
          const c = palette[Math.floor(rnd() * palette.length)]
          if (dumplings) b.col(X, z, 1.239, 1.332 + rnd() * 0.029, 0.079, c, 126, 0.035, 6)
          else
            b.box(
              X,
              1.255 + rnd() * 0.023,
              z,
              0.138,
              0.059 + rnd() * 0.058,
              0.119,
              c,
              126,
              rnd() * 1.57,
            )
        }
    }
    if (j % 2 === 0) {
      b.col(x, -21.88, 1.286, 1.338, 0.037, steel, 134, 0.068, 7)
      b.rod([x, 1.302, -21.909], [x + 0.223, 1.5, -22.14], 0.014, cream, 134)
    }
  }
  function serving(B, b, spec) {
    const rnd = Campus.rng(248)
    const { center, width, stalls } = spec
    const s = spec === specs.s,
      p = spec === specs.p,
      y = spec === specs.y
    const w = width - 1.3,
      step = w / stalls.length
    b.box(center, 1.981, -23.904, width, 3.813, 1.607, 0xe4d9c7, 126)
    b.box(center, 0.55, -22.238, w + 0.24, 0.936, 1.771, y ? 0xe1e0dc : 0xb3b5af, 126)
    b.box(center, 1.039, -22.147, w + 0.337, 0.091, 1.888, 0xeae8d8, 126)
    b.box(center, 1.09, -21.218, w + 0.364, 0.094, 0.121, steel, 134)
    b.box(center, 0.239, -21.347, w + 0.198, 0.229, 0.085, iron, 134)
    b.box(center, 3.355, -22.018, w + 0.473, 1.207, 2.136, s ? 0xd28948 : cream, 126)
    b.fill(center, -23.135, width, 3.889)
    for (const [i, name] of stalls.entries()) {
      const u = center + (i + 0.5 - stalls.length * 0.5) * step
      const color = s ? [0xb24227, 0x207868, 0xa76831, 0xb2432a][i % 4] : p ? 0x325b63 : 0x222927
      shelf(B, b, u, i, step)
      b.box(u, 2.828, -21.434, step - 0.22, 0.967, 1.075, color, 126)
      b.box(u, 2.793, -20.857, step - 0.394, 0.744, 0.037, y ? 0x101415 : color, 126)
      b.sign(name, u, 2.797, -20.817, 0.53 * name.length, 0.526, '#fff0cc', '', 0, 'sans')
      for (const q of [-1, 1]) {
        b.box(u + q * step * 0.407, 2.779, -20.82, 0.134, 0.389, 0.03, y ? 0xefd692 : cream, 136)
        b.box(u + q * (step * 0.5 - 0.239), 1.834, -21.918, 0.127, 1.645, 0.127, steel, 134)
      }
      b.box(u, 2.304, -21.72, step - 0.62, 0.046, 0.369, 0xfff4d9, 136)
      b.box(u, 1.676, -21.743, step - 0.44, 0.054, 0.465, steel, 134)
      // Warming pans, stacks of bowls and the pay terminal.
      for (let j = 0; j < 6; j++) {
        const x = u + (j - 2.5) * 0.621 - 0.437
        pan(b, x, j, i, name, rnd)
      }
      for (let j = 0; j < 2; j++) {
        let x = u + 1.775 + j * 0.292
        for (let k = 0; k < (s ? 5 : 3); k++)
          b.col(
            x,
            -21.792,
            1.086 + k * 0.049,
            1.191 + k * 0.049,
            0.068,
            s ? 0xade0c5 : cream,
            126,
            0.121,
            8,
          )
      }
      b.box(u - 2.183, 1.213, -21.413, 0.283, 0.267, 0.138, iron, 134)
      b.box(u - 2.183, 1.251, -21.339, 0.239, 0.128, 0.021, 0x298683, 136)
      for (let j = 0; j < 3; j++)
        b.box(
          u - 2.19 - j * 0.011,
          1.285 - 0.031 * j,
          -21.326,
          0.16 - 0.031 * j,
          0.011,
          0.009,
          cream,
          136,
        )
      b.box(u - 2.183, 0.798, -21.313, 0.048, 0.87, 0.045, steel, 134)
      b.box(u - 2.183, 1.161, -21.29, 0.243, 0.045, 0.269, 0x222d2d, 134)
      for (let k = -2; k <= 2; k++) {
        const x = u + k * 1.105
        b.box(x, 0.63, -21.333, 1.082, 0.601, 0.099, y ? 0xddd9cd : 0xb9bcb0, 134)
        b.box(x, 0.63, -21.277, 1.021, 0.552, 0.04, y ? 0xe1ddcf : 0xc5c9bf, 134)
      }
    }
  }
  function ceilingGrid(b, spec) {
    const { center, width, doors, step } = spec
    const s = spec === specs.s,
      p = spec === specs.p,
      y = spec === specs.y
    b.box(
      center,
      3.972,
      -12.205,
      width + 0.18,
      0.112,
      24.891,
      y ? 0x414644 : s ? 0xb0aca3 : 0xd7d6cf,
      126,
    )
    for (let i = 0; i <= Math.floor(width / 1.18); i++) {
      const u = center - width * 0.5 + 0.292 + i * 1.18
      b.box(u, 3.887, -12.23, 0.082, 0.115, 24.819, y ? iron : cream, 126)
      if (p)
        for (const off of [0.388, 0.778])
          b.box(u + off, 3.922, -12.23, 0.041, 0.09, 24.817, cream, 126)
    }
    if (s)
      for (let j = 0; j < 20; j++)
        b.box(center, 3.882, -0.42 - j * 1.196, width, 0.097, 0.086, cream, 126)
    for (const v of [-0.54, -5.695, -10.141, -14.523, -19.219]) {
      b.box(center, 3.722, v, width, 0.336, y ? 0.575 : 0.272, s ? 0xefc177 : cream, 126)
      for (const x of doors) {
        b.box(x, 3.525, v, 2.032, 0.079, 0.28, 0xfff7da, 136)
      }
    }
    for (let i = 0; i < doors.length - 1; i++) {
      const x = doors[i] + step * 0.5
      b.box(x, 3.691, -12.245, 0.648, 0.463, 24.617, s ? 0xeaa24f : cream, 126)
      for (const v of [-5.69, -14.52]) {
        b.box(x, 1.966, v, 0.681, 3.747, 0.675, s ? 0xd7803b : cream, 126)
        b.box(x, 0.379, v, 0.748, 0.512, 0.746, s ? 0xa65931 : p ? 0x8d9187 : 0x92857b, 126)
        b.box(x, 3.49, v, 1.071, 0.247, 1.028, s ? 0xe9ae60 : cream, 126)
        if (p) {
          b.box(x, 1.697, v, 0.723, 1.837, 0.714, 0x91a0a3, 134)
          for (const h of [0.792, 2.628]) b.box(x, h, v, 0.748, 0.068, 0.751, steel, 134)
        }
        // Diagonal corners need an extra half-cell on the ground mask.
        b.fill(x, v, 0.748, 0.751, 'building', 0.373)
      }
      for (const v of [-3.274, -9.956, -16.642]) {
        b.box(x + 0.919, 3.798, v, 1.122, 0.153, 1.096, cream, 126)
        b.box(x + 0.919, 3.707, v, 0.82, 0.076, 0.814, steel, 134)
        for (let j = -4; j <= 4; j++)
          b.box(x + 0.919, 3.66, v + j * 0.074, 0.789, 0.054, 0.033, iron, 134)
      }
    }
  }

  // An original timeline built for the tour. Dates come from the Shahe
  // dining history in SOURCES.md. The panels do not reproduce real tickets.
  function timeline(b, x, sign) {
    const rot = (sign * Math.PI) / 2
    const facts =
      sign === -1
        ? [
            [1956, '草棚里的第一餐', '八人围坐一张圆桌'],
            [1959, '凭票打饭', '饭菜票启用'],
            [1982, '面包房开张', '校园里飘起麦香'],
            [1987, '新食堂开门', '第一学生食堂落成'],
          ]
        : [
            [1996, '学生二食堂', '新楼投入使用'],
            [1997, '磁卡替代纸票', '取餐时开始刷卡'],
            [2004, '阳光餐厅', '获评省级示范食堂'],
            [2007, '跨校区开餐', '清水河校区开学'],
          ]
    const inward = (d) => x - sign * d
    b.box(inward(0.165), 1.941, -10.79, 0.084, 2.914, 20.1, 0xb08a62, 126)
    for (let i = 0; i < 68; i++)
      b.box(inward(0.221), 1.976, -0.985 - i * 0.292, 0.071, 3.03, 0.119, 0xc69e77, 126)
    for (const [i, [year, label, note]] of facts.entries()) {
      const v = -10.79 + (i - 1.5) * 4.806 * sign
      const box = (u, h, w, d, c, off = 0.299) =>
        b.box(inward(off), h, v + sign * u, 0.049, d, w, c, 126)
      const title = (s, u, h, w, d, ink, off = 0.366) =>
        b.sign(s, inward(off), h, v + sign * u, w, d, ink, '', rot, 'sans')
      const navy = 0x24595a,
        ox = 0x9c4e2f,
        tone = i % 2 ? ox : navy
      box(0, 1.942, 4.478, 2.338, 0x634e3c, 0.266)
      box(0, 1.947, 4.387, 2.229, 0xf7eacc, 0.298)
      box(-1.243, 1.947, 1.725, 2.166, tone, 0.329)
      title(String(year), 0.899, 2.58, 1.298, 0.446, '#9a4328')
      title(label, 0.899, 1.946, label.length * 0.263, 0.333, '#27424a')
      title(note, 0.899, 1.469, note.length * 0.217, 0.266, '#785d44')
      box(0.892, 2.243, 1.755, 0.025, 0xb4905d, 0.339)
      if (year === 1959 || year === 1997) {
        const card = year === 1997
        box(-1.243, 1.973, 1.394, 0.913, card ? 0xddc07f : 0xf1d4aa, 0.367)
        box(-1.243, 2.239, 1.331, 0.114, card ? 0x34332f : ox, 0.399)
        title(card ? '餐  卡' : '饭菜票', -1.243, 1.933, 0.943, 0.304, '#462d22', 0.41)
        for (let j = -4; j <= 4; j++) box(-1.243 + 0.127 * j, 1.661, 0.079, 0.022, tone, 0.397)
      } else if (year === 1956 || year === 1982) {
        for (let j = 0; j < 3; j++) {
          const u = -1.619 + j * 0.37
          b.rod(
            [inward(0.375), 2.445, v + sign * u],
            [inward(0.375), 2.658, v + sign * (u + 0.1)],
            0.026,
            cream,
            126,
          )
        }
        for (let j = 0; j < 8; j++)
          box(-1.243, 1.561 + j * 0.097, 0.658 + 0.081 * j, 0.101, cream, 0.374)
        box(-1.243, 1.466, 1.198, 0.058, 0xe2bf86, 0.371)
      } else {
        box(-1.243, 1.839, 1.219, 0.802, cream, 0.369)
        box(-1.243, 2.283, 1.417, 0.093, 0xeaca83, 0.371)
        box(-1.243, 1.421, 1.412, 0.07, 0xeaca83, 0.371)
        for (let j = -2; j <= 2; j++)
          for (const h of [1.721, 2.025]) box(-1.243 + j * 0.215, h, 0.126, 0.191, tone, 0.403)
      }
      b.box(inward(0.342), 3.27, v, 0.528, 0.098, 4.351, 0x75553e, 126)
      b.box(inward(0.479), 3.213, v, 0.142, 0.029, 3.6, 0xffecbc, 136)
    }
    b.fill(inward(0.244), -10.79, 0.432, 20.34)
  }

  function side(b, spec, sign) {
    const p = spec === specs.p,
      y = spec === specs.y
    const x = spec.center + sign * (spec.width / 2 - 0.128)
    b.box(x, 2.071, -12.361, 0.314, 4.12, 24.81, y ? 0xdec9aa : cream, 126)
    b.fill(x, -12.36, 0.326, 24.78)
    b.box(x - sign * 0.141, 0.406, -12.36, 0.102, 0.51, 24.792, iron)
    if (y) {
      // Wood screens along one wall, with a dark backing behind openwork.
      b.box(x - sign * 0.149, 2.169, -10.691, 0.126, 2.839, 18.829, 0x74563f, 126)
      for (let j = 0; j <= 66; j++)
        b.box(x - sign * 0.214, 2.163, -1.297 - j * 0.284, 0.089, 2.895, 0.145, 0xe6cb9d, 126)
      for (let j = 0; j <= 10; j++)
        b.box(x - sign * 0.221, 0.742 + j * 0.28, -10.691, 0.103, 0.117, 18.846, 0xe6cb9d, 126)
    }
    if (spec === specs.s) return timeline(b, x, sign)
    if (!p) return
    // Suspended black monitors just off the main aisles in the photo.
    for (const z of [-4.42, -15.198]) {
      const t = x - sign * 1.275
      b.box(t, 2.736, z, 2.153, 1.162, 0.163, 0x181f21, 126)
      b.box(t, 2.741, z + 0.091, 2.044, 1.066, 0.021, 0x153840, 126)
      b.box(t, 2.739, z + 0.11, 1.941, 0.041, 0.011, 0xbfa365, 136)
      b.sign('休闲餐厅', t, 2.937, z + 0.127, 1.11, 0.291, '#ffefcd', '', 0, 'sans')
      b.sign(
        sign < 0 ? '餐后请回收餐具' : '请按需取餐',
        t,
        2.507,
        z + 0.126,
        1.35,
        0.209,
        '#e3f7ee',
        '',
        0,
        'sans',
      )
      for (const q of [-1, 1]) b.box(t + q * 0.52, 3.562, z, 0.083, 0.821, 0.083, iron, 134)
    }
    const u = x - sign * 1.191
    if (sign === -1) {
      b.box(u, 0.643, -10.158, 1.831, 1.078, 5.296, steel, 134)
      b.fill(u, -10.158, 1.873, 5.337)
      for (let j = 0; j < 3; j++) {
        const v = -11.93 + j * 1.745
        b.box(u, 1.204, v, 1.34, 0.044, 1.249, iron, 134)
        for (let k = 0; k < 6; k++) b.box(u, 1.257 + k * 0.058, v, 0.759, 0.045, 0.626, steel, 134)
      }
    } else {
      for (const i of [-1, 0, 1]) {
        const v = -10.033 + 1.458 * i
        b.box(u, 1.246, v, 1.549, 2.307, 1.349, i ? 0xac382f : 0x3f9767, 126)
        b.box(u - 0.79, 1.374, v, 0.089, 1.72, 1.107, iron, 134)
        for (let j = 0; j < 4; j++) {
          b.box(u - 0.861, 0.59 + j * 0.426, v, 0.089, 0.047, 1.074, cream, 136)
          for (let m = -2; m <= 2; m++)
            b.col(
              u - 0.867,
              v + m * 0.186,
              0.612 + j * 0.426,
              0.938 + j * 0.426,
              0.074,
              [0xbcd7c9, 0xeb983d, 0xdb5545, 0x56aed3][(j + m + 2) % 4],
              126,
              0.055,
              6,
            )
        }
        b.fill(u, v, 1.725, 1.372)
      }
    }
    const v = -7.162,
      t = u - sign * 1.2
    b.box(t, 2.829, v, 3.823, 0.72, 0.18, 0x2b739a, 126)
    b.box(t, 2.829, v + 0.108, 3.679, 0.61, 0.06, cream, 136)
    b.sign(
      sign < 0 ? '餐具回收处' : '打包处',
      t,
      2.816,
      v + 0.157,
      sign < 0 ? 2.16 : 1.296,
      0.446,
      '#283945',
      '',
      0,
      'sans',
    )
    for (const q of [-1, 1])
      b.rod([t + q * 1.247, 3.154, v], [t + q * 1.247, 3.91, v], 0.018, steel)
  }

  function table(b, spec, u, v, top, read) {
    const y = spec === specs.y,
      p = spec === specs.p
    const oak = 0xd7a563,
      seat = p ? 0xf4b921 : y ? 0xc9945b : 0xe4ac50
    const metal = p ? 0x95a2a7 : iron,
      surface = y ? oak : p ? 0xf4f1e7 : 0xdfd8c9
    b.fill(u, v, 2.234, p ? 2.113 : 2.289)
    b.box(u, top - 0.036, v, 2.198, 0.073, 1.009, surface, 126)
    b.box(u, top - 0.098, v, 2.157, 0.071, 0.971, y ? 0xb57f4a : metal, 126)
    for (const q of [-1, 1]) {
      const x = u + q * 0.882
      b.box(x, (top + 0.044) * 0.5, v, 0.082, top - 0.253, 0.631, y ? 0xae763b : metal, 126)
      if (!y) {
        b.box(x, 0.247, v, 0.077, 0.083, 1.807, metal, 134)
        b.box(x, 0.191, v, 0.282, 0.052, 0.708, metal, 134)
      }
      const z = v + q * 0.835
      if (p) {
        b.box(u, 0.617, z, 2.132, 0.094, 0.421, seat, 126)
        b.box(u, 0.552, z, 1.974, 0.068, 0.069, metal, 134)
        for (const t of [-1, 1])
          b.rod([u + t * 0.886, 0.267, z - q * 0.232], [u + t * 0.864, 0.58, z], 0.044, metal, 134)
      } else {
        for (const t of [-1, 1]) {
          const a = u + t * 0.574
          b.box(a, 0.595, z, 0.499, 0.074, 0.446, seat, 126)
          if (y) {
            for (const k of [-1, 1]) {
              b.box(a + k * 0.201, 0.383, z - q * 0.163, 0.052, 0.463, 0.052, oak, 126)
              b.box(a + k * 0.201, 0.575, z + q * 0.191, 0.05, 0.839, 0.046, oak, 126)
            }
            b.box(a, 0.938, z + q * 0.194, 0.488, 0.2, 0.065, seat, 126)
            b.box(a, 0.779, z + q * 0.192, 0.482, 0.043, 0.054, oak, 126)
          } else {
            b.box(a, 0.419, z, 0.065, 0.339, 0.069, metal, 134)
            b.box(a + t * 0.146, 0.264, z, 0.367, 0.058, 0.088, metal, 134)
            b.box(a, 0.757, z + q * 0.191, 0.056, 0.339, 0.064, metal, 134)
            b.box(a, 0.939, z + q * 0.211, 0.472, 0.262, 0.076, seat, 126)
          }
        }
      }
    }
    if (y) {
      // A paired drop of black pendants over each table.
      b.box(u, 3.808, v, 1.384, 0.081, 0.07, iron, 126)
      for (const q of [-1, 1]) {
        const x = u + q * 0.511
        b.rod([x, 2.627, v], [x, 3.807, v], 0.012, 0x252728, 134, 4)
        b.col(x, v, 2.463, 2.706, 0.118, 0x272728, 126, 0.056, 8)
        b.col(x, v, 2.448, 2.474, 0.106, 0xffedc6, 136, 0.104, 8)
      }
    } else {
      b.box(u, 3.646, v, 2.136, 0.131, 0.327, steel, 134)
      for (const q of [-1, 1]) {
        b.box(u, 3.574, v + 0.089 * q, 2.012, 0.036, 0.081, 0xfff9e4, 136)
        b.box(u + q * 0.848, 3.773, v, 0.033, 0.263, 0.033, steel, 134)
      }
    }
    b.box(
      u + (read ? -0.686 : 0),
      top + 0.054,
      v,
      0.236,
      0.112,
      0.166,
      y ? 0x45735a : 0x719295,
      126,
    )
    b.box(u + (read ? -0.686 : 0), top + 0.128, v, 0.137, 0.045, 0.021, cream, 126)
    if (read) {
      b.box(u + 0.482, top + 0.014, v, 0.812, 0.034, 0.483, 0xa36f44, 126)
      b.box(u + 0.482, top + 0.033, v, 0.785, 0.025, 0.47, 0xf8ecd2, 126)
      b.box(u + 0.293, top + 0.049, v, 0.384, 0.009, 0.471, 0x446458, 126)
    }
  }
  function build(ctx) {
    const { B, site } = ctx
    const spec = specs[site.key]
    const { base, center, width, doors, step, station } = spec,
      b = bay(ctx, ...base)
    const place = site.chapters.concat(site.places).findIndex((row) => row[0] === station)
    const { seats, height = 0.961 } = site.readingGarden

    // The generic town pass already stamped the complete building. Clear
    // only this room, then mark walls, piers and furniture individually.
    b.fill(center, -depth * 0.5 + 0.408, width, depth + 1.046, 'paved', 0)
    B.layer('solid', 615)
    const islands = []
    front(b, spec)
    B.layer('solid', 232)
    ceilingGrid(b, spec)
    for (const sign of [-1, 1]) side(b, spec, sign)
    serving(B, b, spec)
    B.layer('solid', 161)
    for (const [i, door] of doors.entries()) {
      const gap = step < 10 ? 3.114 : 3.342
      for (const q of [-1, 1]) {
        const x = door + q * gap
        for (const [j, z] of [-3.423, -7.696, -12.587, -16.745].entries()) {
          // Clear space for the tray return and vending machines.
          if (
            site.key === 'p' &&
            (j === 1 || j === 2) &&
            ((i === 0 && q === -1) || (i === doors.length - 1 && q === 1))
          )
            continue
          const read = j === 1 || j === 2
          islands.push([x, z])
          table(b, spec, x, z, height - 0.078, read)
          if (read) {
            seats.push([...b.point(x + 0.482, z + 0.837), ...b.point(x + 0.482, z), place, 3.69])
          }
        }
      }
    }
    tiledFloor(B, b, spec, islands)
    B.layer()
  }

  Campus.dining = {
    shell(ctx, rings, floors, height) {
      return shell(ctx, rings, specs[ctx.site.key], floors, height)
    },
    build,
  }
})()
