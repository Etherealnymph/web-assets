/* A compact walk grid keeps camera movement independent of the draw rate.
 * Water, buildings, tree trunks and open space are separate from the track.
 */
;(() => {
  const { canvas, clamp, vec, ring, edges, TAU, mix } = Campus
  const land = {
    blocked: '#000',
    lawn: '#202020',
    scrub: '#363636',
    paved: '#888888',
    road: '#aaaaaa',
    water: '#080808',
    building: '#030303',
    track: '#505050',
  }
  class Ground {
    constructor(bounds, scale = 2) {
      const [x, z, r, b] = bounds
      this.x = x
      this.z = z
      this.w = Math.ceil((r - x) * scale)
      this.h = Math.ceil((b - z) * scale)
      this.k = scale
      this.buff = canvas(this.w, this.h)
      this.ctx = this.buff.getContext('2d', { willReadFrequently: true, alpha: false })
      this.ctx.setTransform(scale, 0, 0, scale, -x * scale, -z * scale)
      this.ctx.lineCap = 'round'
      this.ctx.lineJoin = 'round'
      this.circles = new Set()
      this.pathY = []
    }
    fill(points, type, pad = 0) {
      const c = this.ctx
      c.beginPath()
      for (const r of points) {
        if (r.length < 6) continue
        c.moveTo(r[0], r[1])
        for (let j = 2; j < r.length; j += 2) c.lineTo(r[j], r[j + 1])
        c.closePath()
      }
      c.fillStyle = land[type]
      c.fill('evenodd')
      if (pad) {
        c.strokeStyle = land[type]
        c.lineWidth = pad * 2
        c.stroke()
      }
    }
    line(r, w, type) {
      const c = this.ctx
      c.beginPath()
      c.moveTo(r[0], r[1])
      for (let j = 2; j < r.length; j += 2) c.lineTo(r[j], r[j + 1])
      c.lineWidth = w
      c.strokeStyle = land[type]
      c.stroke()
    }
    rect(x, z, w, h, type) {
      const c = this.ctx
      c.fillStyle = land[type]
      c.fillRect(x - w / 2, z - h / 2, w, h)
    }
    read() {
      const pixels = this.ctx.getImageData(0, 0, this.w, this.h).data,
        vals = (this.vals = new Uint8Array(this.w * this.h))
      for (let i = 0; i < vals.length; i++) vals[i] = pixels[i * 4]
      return vals
    }
    free() {
      this.buff.width = 1
      this.buff.height = 1
      this.buff = this.ctx = null
    }
    index(x, z) {
      // Stabilise exact raster boundaries when a walk segment has been split into many frames.
      const a = Math.floor((x - this.x) * this.k + 1e-8),
        b = Math.floor((z - this.z) * this.k + 1e-8)
      return a >= 0 && b >= 0 && a < this.w && b < this.h ? b * this.w + a : -1
    }
    at(x, z) {
      return this.vals[this.index(x, z)] || 0
    }
    stump(x, z, r = 0.36) {
      const k = this.k,
        t = Math.ceil(k * r)
      for (let i = -t; i <= t; i++)
        for (let j = -t; j <= t; j++)
          if (i * i + j * j <= (r * k + 0.35) ** 2) {
            const h = this.index(x + i / k, z + j / k)
            if (h >= 0) this.circles.add(h)
          }
    }
    freeAt(x, z) {
      const n = this.index(x, z)
      return n >= 0 && this.vals[n] >= 22 && !this.circles.has(n)
    }
    allows(x, z, r = 0.32) {
      return (
        this.freeAt(x, z) &&
        this.freeAt(x + r, z) &&
        this.freeAt(x - r, z) &&
        this.freeAt(x, z + r) &&
        this.freeAt(x, z - r)
      )
    }
    level(x, z) {
      const i = this.index(x, z)
      if (this.heights) return i >= 0 ? this.heights[i] * 0.0625 : 0
      for (const fn of this.pathY) {
        const y = fn(x, z)
        if (y != null) return y
      }
      return 0.08
    }
    escape(x, z, r = 5) {
      // A valid place to stand also needs an exit, e.g. the end of a short bridge.
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * i) / 6,
          dx = Math.cos(a),
          dz = Math.sin(a)
        let y = this.level(x, z),
          clear = true
        for (let d = 0.35; d <= r; d += 0.35) {
          const u = x + d * dx,
            v = z + d * dz,
            g = this.level(u, v)
          if (!this.allows(u, v, 0.41) || Math.abs(g - y) > 0.49) {
            clear = false
            break
          }
          y = g
        }
        if (clear) return true
      }
      return false
    }
    markViewpoint(x, z) {
      // A lawn can be a better viewing position than a nearby path.
      // Older packed maps restore the grid without calling the constructor.
      if (!this.viewpoints) this.viewpoints = new Set()
      this.viewpoints.add(this.index(x, z))
    }
    nearest(x, z, margin = 0.62) {
      let best = null,
        cost = Infinity
      // Favour the nearest path over unpaved ground. Never put a walker on a roof or in a lake.
      for (let radius = 0; radius < 420 && radius < cost; radius += radius > 30 ? 1.3 : 0.8) {
        const n = Math.max(1, Math.ceil(radius * 5.4))
        for (let j = 0; j < n; j++) {
          const a = TAU * (j / n + 0.118 * radius),
            p = x + radius * Math.cos(a),
            q = z + radius * Math.sin(a)
          if (!this.allows(p, q, margin) || !this.allows(p, q)) continue
          if (this.landingBlocks) {
            // A roof, fenced courtyard or isolated bridge can have ample
            // flat ground but no walkable exit onto the rest of campus.
            const i = this.index(p, q)
            if (this.landingBlocks[i >> 3] & (1 << (i & 7))) continue
          }
          const marked = radius === 0 && this.viewpoints?.has(this.index(p, q))
          const score = radius + (!marked && this.at(p, q) < 85 ? 8 : 0)
          if (score < cost && this.escape(p, q)) {
            cost = score
            best = vec(p, this.level(p, q) + 1.65, q)
          }
        }
      }
      if (best == null) throw Error('该处未找到可走的地面')
      return best
    }
    walk(pos, dx, dz) {
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18))
      for (let i = 0; i < n; i++) {
        let x = pos.x,
          z = pos.z
        const y = this.level(x, z)
        const ok = (u, v) => this.allows(u, v) && Math.abs(this.level(u, v) - y) < 0.57
        if (ok(x + dx / n, z + dz / n)) {
          x += dx / n
          z += dz / n
        } else if (ok(x + dx / n, z)) x += dx / n
        else if (ok(x, z + dz / n)) z += dz / n
        pos.set(x, this.level(x, z) + 1.65, z)
      }
    }
  }
  function rails(B, path, field, site, mounts = null) {
    const steel = 0xd4dbdc,
      spine = site.spine || 0xc34926,
      line = site.rail || 0x225467,
      grey = 0x657685
    // Twin continuous steel running surfaces, cross ties and a tubular underslung spine.
    const step = mounts?.step ?? 0.94,
      gauge = 0.66
    let prev = null,
      support = 3.3,
      tie = 0
    for (let i = 0; i * step < path.length + step; i++) {
      const d = i * step
      const cur = path.rail(Math.min(path.length, d))
      const centers = [
        [-gauge, 0, 0.079, steel, 97],
        [gauge, 0, 0.079, steel, 97],
        [0, -0.52, 0.205, spine, 26],
      ]
      B.layer('solid', 600, 'rail')
      if (prev) {
        for (const [off, h, r, c, id] of centers)
          B.tube(
            prev.at(off, h, -0.022),
            cur.at(off, h, 0.022),
            r,
            c,
            id,
            r < 0.1 ? 9 : 7,
            r,
            false,
          )
      }
      prev = cur
      if (d >= tie) {
        tie += 1.65
        B.layer('solid', 320, 'rail')
        B.tube(cur.at(-gauge - 0.08, -0.106), cur.at(gauge + 0.08, -0.106), 0.063, line, 26, 5)
        for (const sign of [-1, 1]) {
          B.tube(cur.at(sign * 0.04, -0.49), cur.at(sign * gauge, -0.116), 0.072, spine, 26, 5)
          B.tube(cur.at(sign * gauge, -0.107), cur.at(sign * gauge, 0.003), 0.072, grey, 26, 6)
        }
      }
      if (mounts ? mounts.anchors[i] === undefined : d < support) continue
      const j = cur.at(0, -0.58)
      let ground
      if (mounts) {
        // Imported campuses can supply attachments surveyed against the
        // whole 3D model, including structures above public footpaths.
        ground = mounts.anchors[i] - 0.22
      } else {
        const base = field.level(j.x, j.z)
        const flag = field.at(j.x, j.z)
        // Do not put a column through the lower carriageway or the roof of a landmark.
        if (
          path.frames.some(
            (f) => f.track.y < j.y - 2.65 && (f.track.x - j.x) ** 2 + (f.track.z - j.z) ** 2 < 6.4,
          )
        )
          continue
        // Keep a clear pedestrian approach to every interactive entrance.
        if (site.entryLane?.(j.x, j.z)) continue
        if (flag > 0 && flag < 7 && d - support < 29) continue
        if (flag > 150 && j.y > 5 && d - support < 6.5) continue
        ground = flag < 15 ? Math.min(-0.62, base - 1) : base - 0.22
        support = d + clamp(8 + (j.y - ground) * 1.3, 9.7, 40)
      }
      if (j.y < ground + 0.23) continue
      const r = clamp(0.16 + (j.y - ground) * 0.013, 0.16, 0.54)
      B.layer('solid', 740, 'rail')
      B.tube(
        j,
        vec(j.x, ground, j.z),
        r,
        site.id === 'hust-coaster' ? line : 0x597477,
        26,
        9,
        r * 1.26,
      )
      B.col(j.x, j.z, ground, ground + 0.59, r * 2.1, 0xaeaaa0, 24, 10)
      B.col(j.x, j.z, j.y - 0.19, j.y + 0.08, r * (mounts ? 1.09 : 1.45), spine, 26, 10)
      if (j.y - ground > 7) {
        for (const k of [-1, 1]) {
          const b = mounts
            ? path.rail((d + k * 2.3 + path.length) % path.length).at(0, -0.53)
            : cur.at(0, -0.53, k * 2.3)
          B.tube(vec(j.x, j.y - 2.35, j.z), b, 0.122, line, 26, 7)
        }
      }
    }
    B.flush()
  }
  Object.assign(Campus, { Ground, rails })
})()
