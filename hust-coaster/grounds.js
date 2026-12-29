/* Walkable HUST districts beyond the aerial route. Metres, +Y up.
 * Base buildings and tree positions adapted from WangXizhe-dev (CC BY 4.0).
 * Public landscape lines © OpenStreetMap contributors, see SOURCES.md. */
;(() => {
  const { vec, rng } = Campus
  function forecourt(x, z) {
    // Rotated athletic grounds south of the lake. Keep tree roots and
    // overhanging crowns off the games pitches and the white dome.
    if (z > -1303 && z < -1056 && x > 1410 && x < 1576) {
      const u = (x - 1494.5) * 0.99 + (z + 1163.8) * 0.142
      const v = (z + 1163.8) * 0.99 - (x - 1494.5) * 0.142
      if ((u > -66 && u < 56 && v > -130 && v < -81) || (u > -64 && u < 49 && v > -82 && v < 82))
        return true
    }
    return (
      (x > 1509 && x < 1569 && z > -1290 && z < -1243) ||
      (x > 1213 && x < 1265 && z > -1975 && z < -1506) ||
      (x > 1208 && x < 1315 && z > -2144 && z <= -1975) ||
      (x > 2037.56 && x < 2070 && z > -927.2 && z < -853.5) ||
      (Math.abs((x + 662.85) * 0.9665 - (z + 284.58) * 0.2567) < 7.36 && z > -289 && z < -253) ||
      (x > 1821 && x < 1896 && z > -484 && z < -438) ||
      (x > 1932 && x < 1967 && z > -776 && z < -737) ||
      (x > 1480 && x < 1510 && z < -1290) ||
      (x > -1068 && x < -940 && z > -306 && z < -293)
    )
  }
  function skin(path) {
    const detail = new Set()
    for (let i = 0; i < path.frames.length; i += 6) {
      const p = path.frames[i].p
      for (let a = -6; a <= 6; a++)
        for (let b = -6; b <= 6; b++)
          if (a * a + b * b <= 36)
            detail.add((Math.floor(p.x / 36) + a) * 1024 + Math.floor(p.z / 36) + b)
    }
    return (p, col, idx) => {
      // The source uses 66 for clipped hedges, while the shared renderer
      // assigns 66 to artificial grass. Give the source planting a leaf shader.
      for (let j = 3; j < col.length; j += 4) if (col[j] === 66) col[j] = 117
      // Preserve windows already present as geometry. Add a facade material
      // only to tall, blank masonry planes outside the original detailed area.
      for (let i = 0; i < idx.length; i += 3) {
        const m = idx[i] * 4 + 3
        if (col[m] !== 1 && col[m] !== 4 && col[m] !== 25 && col[m] !== 76 && col[m] !== 112)
          continue
        const a = idx[i] * 3,
          b = idx[i + 1] * 3,
          c = idx[i + 2] * 3
        const bottom = Math.min(p[a + 1], p[b + 1], p[c + 1])
        const height = Math.max(p[a + 1], p[b + 1], p[c + 1]) - bottom
        // The tiny individual grass blades on the East 9 stair lawn share
        // a general masonry tag. Relight them without changing the floor.
        if (
          col[m] === 1 &&
          height > 0.025 &&
          height < 0.098 &&
          p[a] > 1265 &&
          p[a] < 1320 &&
          p[a + 2] > -790 &&
          p[a + 2] < -640 &&
          col[m - 2] > 2.1 * col[m - 1] &&
          col[m - 2] > col[m - 3]
        ) {
          for (let j = 0; j < 3; j++) col[4 * idx[i + j] + 3] = 118
        }
        if (height < 3 || bottom > 40) continue
        if (height < 9 && detail.has(Math.floor(p[a] / 36) * 1024 + Math.floor(p[a + 2] / 36)))
          continue
        if (
          Math.abs((p[a] - p[b]) * (p[c + 2] - p[b + 2]) - (p[c] - p[b]) * (p[a + 2] - p[b + 2])) >
          0.6
        )
          continue
        for (let j = 0; j < 3; j++) col[4 * idx[i + j] + 3] = 112
      }
    }
  }

  function centralStone(B) {
    // Only a few rings survived the source mesh's small-triangle cutoff on
    // the central plinth. Continue the static silhouette with simple facets.
    // No portrait or animated character is used on this monument.
    const marble = 0xecebe6,
      recess = 0xdbdcd7
    B.layer('solid', 892)
    const loft = (sections, n, color) => {
      let prior
      for (const [x, y, z, w, d] of sections) {
        const points = []
        for (let i = 0; i < n; i++) {
          const angle = ((i + 0.5) * Math.PI * 2) / n
          points.push([x + w * Math.cos(angle), y, z + d * Math.sin(angle)])
        }
        if (prior)
          for (let i = 0; i < n; i++) {
            const j = (i + 1) % n
            B.quad(prior[i], prior[j], points[j], points[i], color, 1)
          }
        prior = points
      }
    }
    loft(
      [
        [0.12, 14.4, -122.33, 0.277, 0.285],
        [0.12, 14.55, -122.273, 0.353, 0.396],
        [0.12, 14.69, -122.253, 0.436, 0.451],
        [0.12, 14.91, -122.287, 0.473, 0.513],
        [0.12, 15.18, -122.318, 0.475, 0.522],
        [0.12, 15.34, -122.341, 0.407, 0.456],
        [0.12, 15.46, -122.36, 0.253, 0.327],
        [0.12, 15.5, -122.36, 0.006, 0.006],
      ],
      14,
      marble,
    )
    const A = vec(-0.69, 13.744, -122.276),
      elbow = vec(-1.304, 14.087, -121.536),
      cuff = vec(-1.329, 14.767, -120.557)
    B.tube(A, elbow, 0.435, marble, 1, 12, 0.36)
    B.tube(elbow, cuff, 0.357, marble, 1, 12, 0.288)
    loft(
      [
        [-1.304, 13.749, -121.536, 0.01, 0.05],
        [-1.304, 13.821, -121.536, 0.244, 0.235],
        [-1.304, 14.077, -121.536, 0.36, 0.363],
        [-1.304, 14.289, -121.536, 0.265, 0.258],
        [-1.304, 14.426, -121.536, 0.01, 0.05],
      ],
      12,
      marble,
    )
    const v = cuff.clone().sub(elbow).normalize()
    B.tube(cuff, cuff.clone().addScaledVector(v, 0.074), 0.289, recess, 1, 12, 0.29)
    loft(
      [
        [-1.33, 14.673, -120.61, 0.15, 0.122],
        [-1.33, 14.836, -120.42, 0.174, 0.126],
        [-1.33, 15.043, -120.222, 0.207, 0.147],
        [-1.343, 15.301, -120.154, 0.201, 0.103],
        [-1.349, 15.501, -120.148, 0.157, 0.082],
        [-1.336, 15.594, -120.157, 0.017, 0.02],
      ],
      10,
      marble,
    )
    B.tube(vec(-1.23, 14.954, -120.221), vec(-1.061, 15.201, -120.158), 0.087, marble, 1, 7, 0.067)
    B.layer()
  }

  function east(B, F, db) {
    // OSM way 98867853 was tagged amenity=library rather than building.
    const footprint = db.shapes[0].slice(0, -2)
    B.layer('solid', 875)
    B.band([footprint], -0.58, 0.79, 0x7e7168, 1)
    B.band([footprint], 0.79, 17.6, 0xe3d8bd, 100, 3.51, 5)
    B.band([footprint], 17.6, 18.23, 0xb1aa97, 24)
    B.poly([footprint], 18.24, 0x545554, 25)
    const east = -Math.PI / 2 + 0.019
    function block(x, y, z, w, h, d, col, id = 1) {
      B.box(x, y, z, w, h, d, col, id, east)
    }
    // The east-facing porch, higher reading block, roof lantern and paired
    // lawn courts are kept separate so they read from the air and on foot.
    block(1780, 19, -462, 38, 1.46, 36, 0x767373, 25)
    block(1808, 19.02, -462, 20, 1.54, 10, 0x707474, 1)
    block(1808, 20.18, -462, 16, 0.97, 9, 0x7299a7, 31)
    for (let i = -4; i <= 4; i++)
      block(1808, 20.74, -462 + i * 1.95, 0.095, 0.13, 9.24, 0xdedccd, 26)
    block(1785, 20.01, -476, 4, 1.25, 7, 0x969088, 24)
    for (let i = -2; i <= 2; i++) block(1772, 20.05, -462 + i * 4, 1.65, 0.85, 1.61, 0xbec3bd, 25)
    B.layer('solid', 540)
    block(1822.96, 6.89, -461.1, 15, 13.29, 0.87, 0xc1b697)
    block(1823.7, 8.77, -461.1, 10, 8, 0.79, 0x42596a, 31)
    block(1823.9, 2.12, -461.1, 11.9, 4, 0.53, 0x253537, 31)
    for (let k = -3; k <= 3; k++) {
      if (Math.abs(k) < 3) block(1824.21, 6.62, -461.1 + 1.87 * k, 0.123, 13, 0.14, 0xe0dccb, 26)
      block(1826.81, 4.96, -461.1 + k * 2.5, 0.11, 0.19, 5.64, 0xb7b19d, 26)
    }
    block(1826.1, 4.71, -461.1, 16, 0.32, 6.91, 0x445053, 26)
    block(1826.1, 4.84, -461.1, 16, 0.13, 6.91, 0xf1e5ce, 24)
    for (const sign of [-1, 1]) {
      for (const span of [5.9, 6.87]) {
        block(1828.26, 2.3, -461.1 + sign * span, 0.42, 4.6, 0.42, 0xf3eddd)
        F.stump(1828.26, -461.1 + sign * span, 0.42)
      }
      block(1824, 8.6, -461.1 + sign * 5.9, 1.14, 9.87, 1.05, 0xe0d8c4)
    }
    block(1829.66, 4.29, -461.1, 14.6, 1.21, 0.27, 0x414949)
    B.sign('东 校 区 图 书 馆', 1829.87, 4.28, -461.1, 9.4, 0.91, east, '#f6dc9f')
    block(1831, 0.07, -461.1, 15, 0.18, 13.56, 0xd6c5af, 15)
    for (let k = 0; k <= 7; k++)
      block(1834 - k * 0.56, 0.17 + k * 0.038, -461.1, 14, 0.049, 0.57, 0xebd9c5, 24)
    for (const sign of [-1, 1]) {
      B.plane(1868, 0.095, -460 + sign * 11, 51, 17.25, 0x87a35a, 90)
      B.plane(1868, 0.12, -460 + sign * 21.2, 55, 2.8, 0xe1d4c1, 15)
      B.plane(1868, 0.105, -460, 51, 4.58, 0xe5d7c4, 15)
    }
    // South forecourt of East 11 with covered entrances.
    for (let j = -3; j <= 3; j++) {
      const x = 1877 + j * 11
      B.box(x, 16.8, -491.97, 1.22, 33.3, 0.63, 0xd6c1ac, 1)
      if (Math.abs(j) < 3) {
        B.box(x, 2.45, -491.59, 1.7, 4.7, 0.54, 0x4b5c64, 31)
        B.box(x, 5.05, -490.31, 6.1, 0.35, 4.2, 0xf8ebcf, 24)
      }
    }
    for (let j = 1; j <= 9; j++) B.box(1881, 3.32 * j, -492.01, 82.8, 0.21, 0.34, 0xe2d9c9, 26)
    B.sign('东 十 一 楼', 1877, 5.71, -491.42, 8, 1.28, 0, '#862316', '#eee8d9')
    Campus.hall(B, F)
    // Long roof at 944515195, absent from the low-detail north mesh.
    const north = db.shapes[1].slice(0, -2)
    B.band([north], -0.5, 13.1, 0xdac8a7, 100, 3.6, 4)
    B.band([north], 13.1, 13.67, 0xf2e2cb, 24)
    B.poly([north], 13.68, 0x796e69, 25)
    B.layer()
  }
  function surface(B, F, db) {
    B.layer('solid', 537)
    for (const [width, r] of db.trails) {
      for (let i = 2; i < r.length; i += 2) {
        const dx = r[i] - r[i - 2],
          dz = r[i + 1] - r[i - 1],
          len = Math.hypot(dx, dz)
        if (len < 0.07) continue
        const n = Math.ceil(len / 1.28),
          w = (width * 0.48) / len
        const point = (s, sign) => {
          const x = r[i - 2] + s * dx + dz * sign * w,
            z = r[i - 1] + s * dz - dx * sign * w
          return [x, F.level(x, z) + 0.092, z]
        }
        let a = point(0, -1),
          b = point(0, 1)
        for (let j = 1; j <= n; j++) {
          const c = point(j / n, 1),
            d = point(j / n, -1)
          const x = (a[0] + c[0]) * 0.5,
            z = (a[2] + c[2]) * 0.5,
            tag = F.at(x, z)
          if (tag === 136 && Math.abs(d[1] - b[1]) < 1.32 && Math.abs(a[1] - c[1]) < 1.32) {
            B.quad(
              a,
              b,
              c,
              d,
              width > 5 ? 0x88888a : z < -1190 ? 0xc6a880 : 0xd7c8b3,
              width > 5 ? 12 : 14,
            )
            if (z < -1180 && j % 2 === 0 && Math.abs(b[1] - c[1]) > 0.16) {
              B.quad(
                a,
                b,
                [b[0] + (dx * 0.05) / n, b[1] + 0.007, b[2] + (dz * 0.05) / n],
                [a[0] + (dx * 0.05) / n, a[1] + 0.007, a[2] + (dz * 0.05) / n],
                0x9a856e,
                26,
              )
            }
          }
          a = d
          b = c
        }
      }
    }
    B.layer()
  }
  function streetlight(B, F, x, z, dx, dz) {
    if (!F.allows(x, z, 0.37) || F.at(x, z) === 136 || F.at(x, z) === 8) return
    const y = F.level(x, z),
      pole = 0x506467
    const at = (d, h) => vec(x + d * dx, y + h, z + d * dz)
    F.stump(x, z, 0.24)
    B.layer('solid', 362)
    B.col(x, z, y - 0.09, y + 0.69, 0.156, 0x404e54, 26, 7, 0.108)
    B.col(x, z, y + 0.63, y + 6.6, 0.098, pole, 26, 6, 0.063)
    let a = at(0, 6.55)
    for (const [u, h] of [
      [0.18, 6.94],
      [0.56, 7.15],
      [1.47, 7.29],
      [2.66, 7.36],
    ]) {
      const b = at(u, h)
      B.tube(a, b, 0.055, pole, 26, 5, 0.049, false)
      a = b
    }
    const r = Math.atan2(dz, dx)
    B.box(x + dx * 2.29, y + 7.36, z + dz * 2.29, 1.05, 0.149, 0.32, pole, 26, r)
    B.box(x + dx * 2.39, y + 7.27, z + dz * 2.39, 0.8, 0.096, 0.244, 0xffedc3, 98, r)
  }
  function avenues(B, F, grove, db, actors) {
    const rnd = rng(6226)
    for (const [name, line] of db.avenues) {
      let run = 0,
        lamp = 16,
        at = 6
      for (let i = 2; i < line.length; i += 2) {
        const dx = line[i] - line[i - 2],
          dz = line[i + 1] - line[i - 1],
          len = Math.hypot(dx, dz)
        if (!len) continue
        const u = dx / len,
          v = dz / len,
          side = name === '喻园大道' ? 8.7 : 5.54
        for (; at < run + len; at += 8.2) {
          const x = line[i - 2] + u * (at - run),
            z = line[i - 1] + v * (at - run)
          if (grove.proximity(x, z)[0] < 111 || F.at(x, z) < 20) continue
          if (at > lamp) {
            const s = (Math.floor(lamp / 36) % 2 === 0 ? -1 : 1) * (side - 0.5)
            streetlight(B, F, x - v * s, z + u * s, Math.sign(s) * v, -Math.sign(s) * u)
            lamp = at + 29
          }
          if (rnd() < 0.33 && F.at(x, z) > 100 && F.allows(x, z, 0.52))
            actors.push([x, z, F.level(x, z) + 0.01, Math.atan2(dz, dx), 0])
          for (const d of [-side, side]) {
            const q = x - v * d,
              b = z + u * d
            if (
              forecourt(q, b) ||
              !F.allows(q, b, 0.65) ||
              F.at(q, b) === 136 ||
              F.at(q, b) === 155
            )
              continue
            const key = Math.round(q / 3) * 10000 + Math.round(b / 3)
            if (grove.occupied.has(key)) continue
            const h = 14 + rnd() * 6
            grove.add(q, b, h, rnd() < 0.26 ? 4 : rnd() < 0.46 ? 2 : 5, F.level(q, b) - 0.1, true)
            grove.trees[grove.trees.length - 1].avenue = true
          }
        }
        run += len
      }
    }
    B.layer()
  }
  function court(B, F) {
    // OSM 1023639994. Two goal frames and a marked running oval.
    const angle = -0.256,
      x = -708.2,
      z = -451.14
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const p = (a, b, y) => [x + a * c - b * s, y, z + a * s + b * c]
    B.layer('solid', 366)
    for (const sign of [-1, 1]) {
      const y = 52 * sign
      for (const d of [-3.65, 3.65]) {
        B.tube(vec(...p(d, y, 0.12)), vec(...p(d, y, 2.57)), 0.059, 0xffffff, 26, 6)
        B.tube(vec(...p(d, y, 2.55)), vec(...p(d, y + sign * 1.6, 0.13)), 0.035, 0xdeddd4, 26, 6)
      }
      B.tube(vec(...p(-3.67, y, 2.57)), vec(...p(3.67, y, 2.57)), 0.06, 0xffffff, 26, 6)
      for (let i = -22; i <= 22; i++)
        B.quad(
          p(i * 0.16 - 0.007, y, 2.54),
          p(i * 0.16 + 0.007, y, 2.54),
          p(i * 0.16 + 0.007, y + sign * 1.5, 0.13),
          p(i * 0.16 - 0.007, y + sign * 1.5, 0.13),
          0xdddcd5,
          26,
        )
    }
    for (let k = 0; k < 9; k++) {
      const r = 36.65 + 1.19 * k
      for (const dir of [-1, 1]) {
        B.quad(
          p(r * dir, -42, 0.174),
          p(r * dir, 42, 0.174),
          p((r + 0.074) * dir, 42, 0.174),
          p((r + 0.074) * dir, -42, 0.174),
          0xf4e7d9,
          73,
        )
        const tip = (a, r) => p(r * Math.cos(a), dir * (42 + r * Math.sin(a)), 0.175)
        for (let j = 0; j < 60; j++) {
          let a = (j * Math.PI) / 60,
            b = a + Math.PI / 60
          B.quad(tip(a, r), tip(b, r), tip(b, r + 0.074), tip(a, r + 0.074), 0xf2e7dd, 73)
        }
      }
    }
    B.layer()
  }
  // The head of the north-south esplanade and the western teaching wing
  // are both well away from the original rail. Keep their approaches open.
  function square(B, F) {
    const x = 2053.86,
      z = -878.17,
      white = 0xf6f1dc,
      limestone = 0xdaccba,
      rose = 0xd09a7c
    const point = (u, v) => [x + u, z + v]
    const disc = (r, top, color, id = 14) => B.poly([Campus.ring(x, z, r, r, 96)], top, color, id)
    B.layer('solid', 460)
    B.plane(x, 0.064, z - 8.7, 29.3, 60.1, limestone, 14)
    B.plane(x, 0.083, z + 14.9, 15.3, 15.9, rose, 14)
    B.plane(x, 0.086, z - 10, 27, 28, 0xe2c5ad, 14)
    B.poly([Campus.ring(x, z - 4.5, 14.6, 16.93, 96)], 0.101, 0xe7c6ab, 14)
    disc(8.8, 0.112, rose)
    disc(8.42, 0.117, 0xffe1bf)
    disc(8.13, 0.123, 0xca9677)
    disc(5.1, 0.129, 0xe3b89c)
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        c = Math.cos(a),
        s = Math.sin(a)
      B.plane(x + 6.66 * c, 0.137, z + 6.66 * s, 2.9, 0.061, 0xffd9b4, 14, a)
    }
    B.layer('solid', 302)
    // Curved open pergola, based on the colonnade and trellis of the north walk.
    const arc = (a, r, y) => [x + r * Math.sin(a), y, z - 8.2 - r * Math.cos(a)]
    function chord(a, b, r, y, w, d, col) {
      const [m, , n] = arc(a, r, y),
        [j, , k] = arc(b, r, y)
      B.box(
        (m + j) * 0.5,
        y,
        (n + k) * 0.5,
        Math.hypot(j - m, k - n) + 0.064,
        w,
        d,
        col,
        1,
        Math.atan2(k - n, j - m),
      )
    }
    for (let n = -5; n <= 5; n++) {
      const a = 0.123 * n
      for (const r of [17.65, 20.25]) {
        const [u, , v] = arc(a, r, 0)
        B.col(u, v, 0.025, 4.83, 0.257, white, 1, 10, 0.219)
        B.col(u, v, 0.091, 0.56, 0.324, limestone, 1, 10)
        B.col(u, v, 4.42, 4.84, 0.33, white, 1, 10, 0.371)
        F.stump(u, v, 0.46)
        if (n < 5) chord(a, a + 0.123, r, 4.89, 0.33, 0.26, white)
        if (n % 2 === 0 && r < 19) B.box(...arc(a, r, 4.22), 0.34, 0.12, 0.61, 0xffdfa1, 98, a)
      }
      for (let j = 0; j < (n === 5 ? 1 : 4); j++) {
        const b = a + (j * 0.123) / 4
        B.box(...arc(b, 19, 5.132), 0.195, 0.234, 3.87, white, 1, b)
      }
    }
    for (let k = 0; k < 4; k++)
      B.box(x, 0.13 + k * 0.056, z - 29.77 - k * 0.57, 18, 0.13, 0.59, limestone, 14)
    // The approach is framed by planted arcs and paired coloured light columns.
    const palette = [0xd35848, 0xe7ac45, 0x55b292, 0x5296bc, 0x8468b3]
    for (const d of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const [m, n] = point(d * 13.61, 3.56 - 4.94 * i)
        B.col(m, n, 0.064, 0.42, 0.439, 0x554d45, 1, 10)
        B.col(m, n, 0.42, 3.9, 0.24, 0xe1daca, 26, 12)
        for (let k = 0; k < 3; k++)
          B.col(m, n, 0.64 + k * 1.04, 1.54 + k * 1.04, 0.251, palette[(k + i) % 5], 98, 12)
        B.col(m, n, 3.9, 4.22, 0.296, white, 98, 12)
        F.stump(m, n, 0.51)
      }
      for (let i = 0; i < 21; i++) {
        const a = 0.527 + i * 0.042
        const [m, n] = point(d * Math.sin(a) * 13.18, Math.cos(a) * 13.18)
        B.ball(m, 0.46, n, 0.72, 0.59, 0.75, i % 4 ? 0x568044 : 0x6a8334, 43, 7, 4)
        B.box(m, 0.194, n, 1.86, 0.26, 0.62, limestone, 14, -d * a + Math.PI / 2)
        F.stump(m, n, 0.55)
      }
      // Benches either side of the central opening to the pergola.
      for (let i = 0; i < 2; i++) {
        const [m, n] = point(d * (4.2 + 4.2 * i), -18.9)
        B.box(m, 0.424, n, 3.56, 0.27, 0.79, 0x9d7761, 25)
        for (const gap of [-1.3, 1.3]) B.box(m + gap, 0.24, n, 0.29, 0.36, 0.64, 0x625c56, 1)
        for (let t = -1.45; t <= 1.5; t += 0.54) F.stump(m + t, n, 0.375)
      }
    }
    // A non-figurative bronze mass-energy study marks the black granite plinth.
    B.col(x, z, 0.103, 0.206, 2.59, 0xc3b4a2, 14, 42)
    B.col(x, z, 0.206, 0.324, 2.26, 0xe5dbc6, 14, 42)
    B.box(x, 1.34, z, 2.66, 2.06, 2.15, 0x302e2a, 26)
    B.box(x, 2.38, z, 2.83, 0.13, 2.31, 0x504c46, 26)
    B.sign('韵 苑 落 成 记', x, 1.91, z + 1.096, 1.81, 0.29, 0, '#ffe8bf')
    B.sign('E = mc²', x, 1.18, z + 1.096, 1.98, 0.56, 0, '#f8edce')
    B.col(x, z, 2.42, 3.25, 0.53, 0x4e4336, 26, 24, 0.267)
    B.ball(x, 3.83, z, 0.739, 0.739, 0.739, 0xab7845, 97, 32, 20)
    B.col(x, z, 2.94, 3.02, 0.391, 0xffd592, 98, 24)
    for (let j = 0; j < 3; j++) {
      const b = (j * Math.PI) / 3 + 0.25
      function curve(a) {
        const u = 2.01 * Math.cos(a),
          v = 0.9 * Math.sin(a)
        return vec(
          x + u * Math.cos(b) - v * Math.sin(b),
          3.83 + u * Math.sin(b) + v * Math.cos(b),
          z + 0.625 * Math.sin(a),
        )
      }
      for (let i = 0; i < 40; i++)
        B.tube(
          curve((i * Math.PI) / 20),
          curve(((i + 1) * Math.PI) / 20),
          0.084,
          0x725e49,
          97,
          7,
          0.084,
          false,
        )
    }
    F.stump(x, z, 1.6)
    B.layer()
  }
  // OSM way 103495754, aligned with the long south facade of West Building 1.
  function west(B, F) {
    const a = -0.2596,
      c = Math.cos(a),
      s = Math.sin(a),
      x = -662.85,
      z = -284.58
    const p = (u, y, v) => [x + c * u - s * v, y, z + s * u + c * v]
    const box = (u, y, v, w, h, d, col, material = 1) =>
      B.box(...p(u, y, v), w, h, d, col, material, a)
    const ivory = 0xede2cb,
      frame = 0xb5ad96,
      brown = 0x76513a,
      iron = 0x394953
    B.layer('solid', 418)
    // Maintain the footprint and roof parapet while adding recessed bays.
    for (const side of [-1, 1]) {
      const lo = side < 0 ? -28.44 : 4.49,
        hi = side < 0 ? -4.49 : 28.44
      B.quad(
        p(lo, 0.43, 0.143),
        p(hi, 0.43, 0.143),
        p(hi, 19.98, 0.143),
        p(lo, 19.98, 0.143),
        0xe4d5b8,
        100,
        7,
        6,
      )
      for (let k = 0; k <= 6; k++)
        box(16.45 * side, 0.42 + k * 3.25, 0.231, 24.15, 0.141, 0.41, frame)
      for (let k = 0; k <= 7; k++) {
        const u = 4.46 + 3.416 * k
        box(side * u, 10.1, 0.28, 0.42, 19.7, 0.492, ivory)
        box(side * u, 0.85, 0.31, 0.51, 1.62, 0.56, frame)
      }
      for (let j = 1; j <= 5; j++) {
        for (let i of [1, 5]) {
          const u = side * (i * 3.416 + 4.95)
          box(u, j * 3.25 + 1.32, 0.43, 0.893, 0.636, 0.585, 0xeeeae2, 26)
          for (let k = 0; k < 5; k++)
            box(u, j * 3.25 + 1.164 + k * 0.082, 0.738, 0.731, 0.025, 0.041, 0x686a67, 26)
        }
      }
      box(16.43 * side, 0.32, 0.114, 24, 0.43, 0.59, 0x887a6c, 25)
      for (let d of [3.71, 4.57]) {
        box(d * side, 9.96, 0.69, 0.52, 20, 1.46, ivory)
        box(d * side, 1.49, 2.72, 0.46, 3.12, 0.47, ivory)
        const [m, , n] = p(d * side, 0, 2.72)
        F.stump(m, n, 0.46)
      }
    }
    box(0, 10.25, 0.48, 8.97, 20.64, 1.34, 0xcfb68e)
    box(0, 12.17, 1.18, 6.65, 13.21, 0.31, 0x35434a, 31)
    for (let k = -3; k <= 3; k++) box(k * 1.06, 12.24, 1.447, 0.153, 13.61, 0.419, ivory)
    for (let k = 0; k < 5; k++) box(0, 5.53 + k * 3.29, 1.38, 6.93, 0.25, 0.238, frame)
    box(0, 20.31, 0.753, 10.31, 0.54, 2.57, ivory)
    box(0, 1.75, 1.16, 6.47, 3.08, 0.38, iron, 31)
    for (let i = -4; i <= 4; i++) box(i * 0.793, 1.77, 1.393, 0.086, 3.11, 0.079, brown, 26)
    box(0, 2.76, 1.421, 6.45, 0.118, 0.112, ivory)
    box(0, 3.34, 2.02, 10.76, 0.42, 4.21, ivory)
    for (let i = -1; i <= 1; i++) box(3 * i, 3.1, 2.74, 0.87, 0.064, 0.24, 0xffefb6, 98)
    box(0, 3.62, 2.02, 10.98, 0.17, 4.37, frame)
    box(0, 4.43, 1.29, 5.09, 1.12, 0.171, 0x764032)
    B.sign('西  一  楼', ...p(0, 4.43, 1.42), 3.12, 0.88, a, '#ffe0a8')
    B.plane(...p(0, 0.117, 8.41), 8.57, 12.74, 0xd4c7b4, 14, a)
    for (let k = 0; k < 5; k++)
      box(0, 0.139 + k * 0.053, 4.66 - k * 0.487, 7.46, 0.113, 0.489, 0xc2b5a1)
    B.layer()
  }
  function wayfinding(B, F) {
    for (const [title, x, z, angle] of [
      ['西操场', -651, -454, 0.95],
      ['紫菘路', -638, -664, 0],
      ['喻园大道', -488, -887, 0],
      ['喻家山', 310, -1424, 0],
      ['喻家山南路', 762, -1237, 0.1],
      ['喻家湖', 1504, -1300, 0.18],
      ['韵苑体育馆', 1945, -776, -Math.PI * 1.5],
      ['东十一教学楼', 1878, -486, 0],
      ['启明路', 1743, -134, -Math.PI / 2],
      ['东校区图书馆', 1830, -447, -Math.PI / 2],
      ['爱因斯坦广场', 2063, -860, 0],
      ['紫菘公寓', -1143, -179, -0.21],
    ]) {
      if (F.at(x, z) < 20 || !F.allows(x, z)) continue
      const y = F.level(x, z),
        w = title.length * 0.284 + 0.62
      F.stump(x, z, 0.28)
      B.layer('solid', 204)
      B.col(x, z, y - 0.1, y + 2.58, 0.063, 0x35453f, 26, 7)
      B.box(x, y + 2.22, z, w, 0.59, 0.122, 0x224642, 26, angle)
      const dx = Math.sin(angle) * 0.069,
        dz = Math.cos(angle) * 0.069
      for (const t of [-1, 1])
        B.sign(
          title,
          x - t * dx,
          y + 2.22,
          z + t * dz,
          w - 0.34,
          0.305,
          angle + (t === -1 ? Math.PI : 0),
          '#fff4dd',
          '',
          'sans-serif',
        )
    }
    B.stamp()
    B.flush()
  }
  async function districts(B, F, grove, db, land) {
    const actors = []
    Campus.enclosure(B, F, db.walls)
    B.flush()
    await Campus.pause()
    east(B, F, db)
    centralStone(B)
    surface(B, F, db)
    court(B, F)
    square(B, F)
    west(B, F)
    Campus.residences(B, F, db)
    Campus.sports(B, F, db)
    avenues(B, F, grove, db, actors)
    wayfinding(B, F)
    const trees = new Int16Array(await Campus.decode(db.canopy))
    db.canopy = ''
    for (let i = 0; i < trees.length; i += 4) {
      const x = trees[i] / 10,
        z = trees[i + 1] / 10,
        h = trees[i + 2] / 10
      if (forecourt(x, z) || F.at(x, z) !== 32 || !F.allows(x, z, 0.86)) continue
      const y = F.level(x, z)
      if (y < -0.4 || Math.abs(y - F.level(x + 1, z)) > 1.42) continue
      const kind = trees[i + 3]
      grove.add(x, z, h, [0, 2, 8, 3, 1, 0, 4, 6, 5, 7][kind] || 0, y - 0.16)
    }
    Campus.outer(B, F, grove, db, land)
    await Campus.pause()
    Campus.forest(B, F, grove, db)
    return actors
  }
  Object.assign(Campus, { districtsHust: districts, skinHust: skin, forecourtHust: forecourt })
})()
