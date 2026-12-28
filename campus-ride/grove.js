/* Branch and leaf atlases are painted locally from a deterministic seed.
 * Trunks, branches, palms and crown lobes all have real spatial depth. */
;(() => {
  const { T, vec, rng, canvas, clamp, PI, TAU, mix, tint, ring, edges } = Campus
  function crowns() {
    const img = canvas(2048, 1024),
      ctx = img.getContext('2d'),
      rnd = rng(58743)
    for (let type = 0; type < 8; type++) {
      ctx.save()
      ctx.translate((type % 4) * 512, Math.floor(type / 4) * 512)
      ctx.beginPath()
      ctx.rect(4, 4, 504, 504)
      ctx.clip()
      function cluster(x, y, s, base) {
        for (let j = 0; j < 3; j++) {
          let angle = rnd() * TAU,
            px = x + Math.cos(angle) * s * 0.52,
            py = y + Math.sin(angle) * s * 0.52
          let L = clamp(base + rnd() * 47 - 26, 72, 255) | 0
          ctx.fillStyle = 'rgb(' + L + ',' + L + ',' + L + ')'
          ctx.beginPath()
          for (let k = 0; k < 29; k++) {
            const a = rnd() * TAU,
              r = s * Math.sqrt(rnd()) * 0.93
            const X = px + Math.cos(a) * r,
              Y = py + Math.sin(a) * r,
              H = (0.021 + 0.119 * rnd()) * s
            ctx.moveTo(X + H, Y)
            ctx.ellipse(X, Y, H, H * (0.25 + rnd() * 0.59), a, 0, TAU)
          }
          ctx.fill()
        }
      }
      const conifer = type === 3,
        vase = type === 2,
        leaf = type >= 4
      const all = []
      if (!leaf) {
        for (let j = 0; j < 94; j++) {
          const t = (j + 0.2) / 94,
            ang = j * 2.39,
            spread = conifer ? 0.91 - t * 0.8 : vase ? 0.65 + 0.29 * t : 1.01
          const rx = Math.sqrt(Math.max(0.04, 1 - (2 * t - 1) ** 2)),
            x = 256 + Math.cos(ang) * spread * (conifer ? 209 : 177 * rx) * (0.75 + 0.3 * rnd()),
            y = 442 - t * 380
          ctx.strokeStyle = '#403931'
          ctx.lineWidth = 4 * (1 - t) + 0.7
          ctx.beginPath()
          ctx.moveTo(259, 505 - 396 * t)
          ctx.quadraticCurveTo(x * 0.5 + 128, y + 56, x, y)
          ctx.stroke()
          all.push([x, y, conifer ? 25 : 34 + 7 * rnd(), 135 + 54 * t + 46 * Math.sin(ang)])
        }
      } else {
        for (let j = 0; j < 63; j++) {
          const a = j * 2.39,
            r = Math.sqrt(rnd()) * 168
          all.push([
            256 + Math.cos(a) * r,
            251 + Math.sin(a) * r,
            (33 + 13 * rnd()) * (type === 7 ? 0.76 : 1),
            135 + rnd() * 103 - 44 * Math.sin(a),
          ])
        }
      }
      all.sort((a, b) => a[3] - b[3])
      for (const [x, y, s, l] of all)
        for (let k = 0; k < 3; k++)
          cluster(x + (rnd() - 0.5) * s, y + (rnd() - 0.5) * s, s, l + rnd() * 41)
      ctx.restore()
    }
    const atlas = new T.CanvasTexture(img)
    atlas.minFilter = T.LinearMipmapLinearFilter
    atlas.magFilter = T.LinearFilter
    atlas.premultiplyAlpha = true
    atlas.anisotropy = 4
    return atlas
  }
  // Distance to a wall or tree canopy, sampled at ground level. The larger
  // textured shadows still come from the sun. This atlas provides contact in shade.
  function bakeGround(view, field, trees) {
    const k = Math.min(
      field.k,
      Math.min(view.gl.capabilities.maxTextureSize, 1840) /
        Math.max(field.w / field.k, field.h / field.k),
    )
    const w = Math.round((field.w / field.k) * k),
      h = Math.round((field.h / field.k) * k)
    const values = new Uint8Array(w * h),
      mask = field.vals
    const below = 36 / k,
      diagonal = below * 1.414
    for (let j = 1; j < h - 1; j++) {
      const b = Math.floor(((j + 0.5) * field.h) / h) * field.w
      for (let i = 1, n = j * w + 1; i < w - 1; i++, n++) {
        const v = mask[b + Math.floor(((i + 0.5) * field.w) / w)]
        values[n] =
          v === 3
            ? 211
            : Math.max(
                0,
                Math.max(values[n - 1], values[n - w]) - below,
                Math.max(values[n - w - 1], values[n - w + 1]) - diagonal,
              )
      }
    }
    for (let j = h - 2; j > 0; j--)
      for (let n = j * w + w - 2; n > j * w; n--) {
        const a = Math.max(
          values[n],
          Math.max(values[n + 1], values[n + w]) - below,
          Math.max(values[n + w + 1], values[n + w - 1]) - diagonal,
        )
        values[n] = a
      }
    for (const t of trees) {
      const X = (t.x - field.x) * k,
        Y = (t.z - field.z) * k,
        r = clamp(t.h * 0.419, 0.68, 10) * k
      const mn = Math.max(0, Math.floor(X - r)),
        mx = Math.min(w - 1, Math.ceil(X + r))
      for (let y = Math.max(0, Math.floor(Y - r)); y <= Math.min(h - 1, Y + r); y++) {
        const v = ((y + 0.5 - Y) / r) ** 2
        for (let x = mn; x <= mx; x++) {
          const d = v + ((x + 0.5 - X) / r) ** 2
          if (d >= 1) continue
          const n = y * w + x
          values[n] = Math.min(245, values[n] + (1 - d) ** 2 * (75 + 117 * Math.max(0, 1 - d * 12)))
        }
      }
    }
    const tex = new T.DataTexture(values, w, h, T.RedFormat, T.UnsignedByteType)
    tex.generateMipmaps = true
    tex.minFilter = T.LinearMipmapLinearFilter
    tex.magFilter = T.LinearFilter
    tex.needsUpdate = true
    view.u.occlusion.value = tex
    view.u.aoBounds.value.set(field.x, field.z, field.k / field.w, field.k / field.h)
  }
  class Grove {
    constructor(B, path, field, site) {
      this.B = B
      this.field = field
      this.site = site
      this.rnd = rng(93772)
      this.idx = new Map()
      this.trees = []
      this.occupied = new Set()
      const step = Math.max(1, Math.round(path.rate / 18))
      for (let i = 0; i < path.frames.length; i += step) {
        const v = path.frames[i].track,
          k = this.bin(v.x, v.z)
        if (!this.idx.has(k)) this.idx.set(k, [])
        this.idx.get(k).push(v)
      }
    }
    bin(x, z) {
      return Math.floor(x / 40) * 1000 + Math.floor(z / 40)
    }
    proximity(x, z) {
      const k = this.bin(x, z)
      let dist = Infinity,
        clearance = Infinity
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          const pts = this.idx.get(k + i * 1000 + j)
          if (!pts) continue
          for (const q of pts) {
            const ds = (q.x - x) ** 2 + (q.z - z) ** 2
            if (ds < dist) dist = ds
            if (ds < 95) clearance = Math.min(clearance, q.y + Math.sqrt(ds) * 1.5)
          }
        }
      return [Math.sqrt(dist), clearance]
    }
    add(x, z, h, type = 0, y = 0, allow = false, force = false) {
      const k = Math.round(x / 3) * 10000 + Math.round(z / 3),
        f = this.field,
        random = this.rnd
      if (!allow && (this.occupied.has(k) || f.at(x, z) < 20 || f.at(x, z) >= 70)) return
      const [dist, margin] = this.proximity(x, z)
      if (!force && dist < 2.55 && margin < h + 4) return
      let w = 1
      if (!force && dist < 9 && margin < h + 1.8) {
        if (dist < 3.6) return
        w = Math.min(0.94, (dist - 1.7) / (0.4 * h))
        if (w < 0.46) return
      }
      const rich = dist < 31 || force || (this.site.zh && dist < 54)
      this.occupied.add(k)
      this.trees.push({ x, z, h, type, base: y, rich, dist, w, yaw: random() * TAU })
      if (h > 1.6) f.stump(x, z, clamp(h * 0.018 + 0.415, 0.47, 0.91))
    }
    leaf(x, y, z, width, h, angle, tilt, c, i, range, group = 0) {
      const b = this.B.layer('leaf', range, group),
        a = b.tile(x, z),
        n = a.v.length / 3
      const l = Math.cos(angle),
        s = Math.sin(angle),
        r = Math.sin(tilt) * h * 0.5,
        t = Math.cos(tilt) * h * 0.5
      for (let k = 0; k < 4; k++) {
        const u = k === 1 || k === 2 ? 1 : 0,
          v = k > 1 ? 1 : 0,
          f = 2 * v - 1,
          p = (u - 0.5) * width
        b.pt(
          a,
          x + p * l - f * s * r,
          y + f * t,
          z + p * s + f * l * r,
          c,
          42,
          ((i % 4) + 0.012 + u * 0.976) / 4,
          1 - (Math.floor(i / 4) + 0.99 - 0.98 * v) / 2,
        )
      }
      a.ix.push(n, n + 1, n + 2, n, n + 2, n + 3)
    }
    palm(t) {
      const B = this.B,
        { x, z, h, base, rich, yaw } = t
      B.layer('solid', 420)
      B.col(x, z, base, base + h * 0.81, 0.23, 0x736452, 0, 9, 0.16)
      for (let k = 1; k < 17; k++)
        B.col(
          x,
          z,
          base + h * k * 0.045,
          base + h * k * 0.045 + 0.038,
          0.232 - 0.003 * k,
          0x554c38,
          0,
          8,
        )
      const leaves = rich ? 14 : 10
      for (let k = 0; k < leaves; k++) {
        const a = yaw + 2.399 * k,
          span = h * (0.28 + 0.06 * Math.cos(k * 2.4)),
          xv = Math.cos(a),
          zv = Math.sin(a),
          tall = (0.12 + (0.12 * k) / leaves) * h
        let last = vec(x, base + h * 0.78, z)
        for (let j = 1; j <= 6; j++) {
          const u = j / 6,
            L = span * u,
            p = vec(
              x + xv * L,
              base +
                h * 0.78 +
                tall * (1 - (2 * u - 1) ** 2) * 0.69 +
                h * (k / leaves - 0.6) * u * 0.24,
              z + zv * L,
            )
          const w = (0.1 + 0.58 * Math.sin(u * PI)) * (1 - 0.68 * u)
          const c = tint(0x4b843d, 0.84 + (0.45 * k) / leaves)
          B.tube(last, p, 0.066 * (1 - 0.79 * u), c, 43, 4, 0.047 * (1 - 0.79 * u))
          for (let f of [-1, 1]) {
            const s = last.clone().lerp(p, 0.6),
              o = vec(p.x + zv * w * f, p.y - w * 0.71, p.z - xv * w * f)
            B.tri(last.toArray(), p.toArray(), o.toArray(), c, 43)
            if (rich) {
              for (let j = 0; j < 4; j++) {
                const q = last.clone().lerp(p, j / 4),
                  a = q
                    .clone()
                    .add(
                      vec(zv * w * f * 1.56 + xv * 0.34, -w * 1.65, -xv * w * f * 1.56 + zv * 0.34),
                    )
                B.tri(
                  q.toArray(),
                  q.clone().lerp(p, 0.23).toArray(),
                  a.toArray(),
                  tint(c, 0.88 + 0.25 * this.rnd()),
                  43,
                )
              }
            }
          }
          last = p
        }
      }
    }
    draw() {
      const B = this.B,
        rnd = this.rnd
      B.view.u.canopy.value = crowns()
      bakeGround(B.view, this.field, this.trees)
      const colors = [
        0x528032, 0x86a443, 0xfac02a, 0x37654a, 0xbf5824, 0x798c37, 0x598755, 0x618c3a, 0xda9624,
        0x9da346, 0x267d50,
      ]
      for (const t of this.trees) {
        const { x, z, h, type, base: y, rich, dist, w, yaw } = t
        if (type === 11) {
          this.palm(t)
          continue
        }
        const gold = type === 2 || type === 8,
          thin = type === 3,
          small = h < 2.3
        const c = tint(colors[type % colors.length], 0.91 + rnd() * 0.25)
        const bark = tint(gold ? 0x544334 : 0x574c3c, 0.72 + 0.52 * rnd())
        const mid = y + h * (small ? 0.48 : thin ? 0.54 : 0.66),
          width = h * (small ? 1.3 : thin ? 0.43 : gold ? 0.68 : 0.83) * w * (0.89 + rnd() * 0.19),
          height = h * (small ? 0.97 : thin ? 0.9 : gold ? 0.79 : 0.74)
        if (!small) {
          B.layer('solid', rich ? 470 : 342)
          const r = clamp(h * 0.016, 0.08, 0.43)
          const white =
            this.site.id !== 'hust-coaster' && h > 6 && dist < 66 ? Math.min(1.27, h * 0.18) : 0
          if (white) B.col(x, z, y, y + white, r * 1.23, 0xf2f1de, 1, rich ? 9 : 5, r * 0.97)
          B.col(x, z, y + white, y + h * 0.74, r, bark, 0, rich ? 8 : 4, r * 0.24)
          if (rich)
            for (let k = 0; k < 6; k++) {
              const a = k * 2.39 + yaw,
                rad = width * (0.16 + 0.12 * rnd())
              B.tube(
                vec(x, y + h * (0.31 + 0.062 * k), z),
                vec(x + Math.cos(a) * rad, y + h * (0.53 + 0.068 * k), z + Math.sin(a) * rad),
                r * 0.55,
                bark,
                0,
                5,
                0.046,
              )
            }
        }
        const kind = gold ? 2 : thin ? 3 : type % 2
        const far = small ? 160 : dist > 48 ? 661 : 845
        for (let j = 0; j < (rich ? 3 : 2); j++)
          this.leaf(x, mid, z, width, height, yaw + (j * PI) / (rich ? 3 : 2), 0, c, kind, far)
        if (!small && dist < 95)
          this.leaf(
            x,
            mid + h * 0.09,
            z,
            width * 0.78,
            width * 0.78,
            yaw + 0.57,
            PI / 2,
            tint(c, 1.08),
            4 + (type % 4),
            300,
          )
        // Vertical silhouettes disappear when looking straight down. Extra tilted
        // crown clusters are enabled only for the drone and reuse the foliage atlas.
        if (!small) {
          const size = width * (thin ? 0.72 : 0.86)
          this.leaf(
            x,
            mid + h * 0.163,
            z,
            size,
            size * 0.94,
            yaw,
            PI * 0.427,
            tint(c, 1.045),
            4 + (type % 4),
            523,
            'crown',
          )
          if (!thin)
            this.leaf(
              x + 0.14 * width * Math.sin(yaw),
              mid + h * 0.026,
              z + 0.14 * width * Math.cos(yaw),
              size * 0.82,
              size * 0.86,
              yaw + 1.23,
              PI * 0.592,
              tint(c, 0.91),
              4 + ((type + 2) % 4),
              523,
              'crown',
            )
        }
        if (rich) {
          const n = small ? 3 : 15
          for (let j = 0; j < n; j++) {
            const a = yaw + 2.399 * j,
              r = width * (0.22 + 0.12 * rnd()) * (1 - (j / n) * 0.33)
            const size = width * (0.32 + 0.26 * rnd()),
              q = mid + height * (j / n - 0.43) * 0.65
            this.leaf(
              x + Math.cos(a) * r,
              q,
              z + Math.sin(a) * r,
              size,
              size * (0.73 + rnd() * 0.51),
              a + PI / 2,
              (rnd() - 0.43) * 1.87,
              tint(c, 0.84 + (0.32 * j) / n),
              4 + (j % 4),
              176,
            )
          }
        }
      }
      B.flush()
    }
  }
  Campus.Grove = Grove
})()
