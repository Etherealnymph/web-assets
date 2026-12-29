/* An independent virtual camera. Its floor is rasterised from the actual roofs,
 * treetops are cleared by the base height, and launching never changes ride time. */
;(() => {
  const { clamp, vec, mix } = Campus
  const flightBoxes = {
    q: [-663, -1440, 961, 417],
    z: [-131, -548, 296, 194],
  }
  class Flight {
    constructor(world, site) {
      this.bounds = site.airspace || flightBoxes[site.key] || site.range
      this.world = world
      this.site = site
      world.flight = this
      this.v = vec()
      this.target = 56
      this.hover = 0
      this.up = new Map()
      this.rail = false
      this.home = vec()
      this.active = false
      this.motion = false
      this.samples = null
      this.distance = 0
      this.max = site.zh ? 335 : 510
    }
    prepare() {
      if (this.samples) return
      const [l, n, r, b] = this.bounds
      const d = 2.5,
        w = Math.ceil((r - l) / d) + 3,
        h = Math.ceil((b - n) / d) + 3
      const samples = (this.samples = new Float32Array(w * h))
      this.w = w
      this.h = h
      this.d = d
      // Project roof triangles into a coarse height field once, on demand. The
      // original HUST meshes share the same metre coordinate system as our renderer.
      for (const ob of this.world.items) {
        const { kind, group } = ob.userData
        if (kind !== 'solid' || group === 'rail') continue
        const g = ob.geometry,
          sph = g.boundingSphere
        if (sph.center.y + sph.radius < 10) continue
        const ix = g.index.array,
          pos = g.attributes.position.array
        for (let k = 0; k < ix.length; k += 3) {
          const a = ix[k] * 3,
            m = ix[k + 1] * 3,
            c = ix[k + 2] * 3
          const top = Math.max(pos[a + 1], pos[m + 1], pos[c + 1])
          if (top < 5 || top > 335) continue
          const ax = (pos[a] - l) / d + 1,
            bx = (pos[m] - l) / d + 1,
            cx = (pos[c] - l) / d + 1
          const az = (pos[a + 2] - n) / d + 1,
            bz = (pos[m + 2] - n) / d + 1,
            cz = (pos[c + 2] - n) / d + 1
          const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))),
            x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx)))
          const z0 = Math.max(0, Math.floor(Math.min(az, bz, cz))),
            z1 = Math.min(h - 1, Math.ceil(Math.max(az, bz, cz)))
          if (x0 > x1 || z0 > z1) continue
          const value = Math.ceil(top + 4.8),
            ux = bx - ax,
            uz = bz - az,
            vx = cx - ax,
            vz = cz - az,
            det = ux * vz - uz * vx
          const test = (x1 - x0) * (z1 - z0) > 32 && Math.abs(det) > 0.1
          for (let z = z0; z <= z1; z++)
            for (let x = x0, j = z * w + x; x <= x1; x++, j++) {
              if (samples[j] >= value) continue
              if (test) {
                const i = ((x - ax) * vz - (z - az) * vx) / det,
                  o = ((z - az) * ux - (x - ax) * uz) / det
                if (i < -0.12 || o < -0.12 || i + o > 1.12) continue
              }
              samples[j] = value
            }
        }
      }
      this.roofs = {
        pixels: Uint8Array.from(samples, (s) => Math.max(0, Math.min(255, s - 5))),
        w,
        h,
        bounds: [l - 1.5 * d, n - 1.5 * d, 1 / (w * d), 1 / (h * d)],
      }
      // A roof cannot enter the flight envelope in a single frame. Extend a
      // conservative ramp in both axes, then interpolate between adjacent
      // samples. This also covers pans, turning around a corner and circling.
      const drop = d * 0.76
      for (let z = 0; z < h; z++) {
        for (let x = 1, i = z * w + 1; x < w; x++, i++)
          samples[i] = Math.max(samples[i], samples[i - 1] - drop)
        for (let x = w - 2, i = z * w + x; x >= 0; x--, i--)
          samples[i] = Math.max(samples[i], samples[i + 1] - drop)
      }
      for (let i = w; i < samples.length; i++)
        samples[i] = Math.max(samples[i], samples[i - w] - drop)
      for (let i = samples.length - w - 1; i >= 0; i--)
        samples[i] = Math.max(samples[i], samples[i + w] - drop)
    }
    floor(x, z) {
      const cx = clamp((x - this.bounds[0]) / this.d + 1, 1, this.w - 2.001)
      const cz = clamp((z - this.bounds[1]) / this.d + 1, 1, this.h - 2.001)
      const ix = Math.floor(cx),
        iz = Math.floor(cz)
      const p = this.samples,
        n = iz * this.w + ix,
        s = n + this.w
      const a = mix(p[n], p[n + 1], cx - ix),
        b = mix(p[s], p[s + 1], cx - ix)
      const land = this.world.groundReliefAt?.(x, z) ?? 0
      return Math.max(16, land + 16, mix(a, b, cz - iz) + 1.25)
    }
    launch(origin, alt) {
      this.prepare()
      const routes = globalThis.CampusFlyover
      if (!this.tour && routes?.itineraries[this.site.key])
        this.tour = new routes.Tour(this.site, this)
      this.free()
      if (!this.active) this.home.copy(origin)
      this.active = true
      this.world.airborne = true
      const [l, n, r, b] = this.bounds
      this.stop()
      const x = clamp(origin.x, l, r),
        z = clamp(origin.z, n, b)
      this.position = vec(x, Math.max(this.floor(x, z), origin.y + 2), z)
      this.target = clamp(Math.max(alt || 58, this.position.y + 12), 16, this.max)
      this.motion = true
    }
    focusOn(chapter, index) {
      // Aim from the side of the chapter's walking viewpoint. The sight stays
      // centred even when the selected walk position is a long way from it.
      const p = this.position,
        [l, n, r, b] = this.bounds
      // An off-axis door can sit tens of metres away from the centre
      // of a large hall. Frame the roof on a flight, the door on foot.
      const [x, y, z] = chapter[8] ?? [chapter[4], chapter[7] || 3.5, chapter[5]]
      const dx = chapter[2] - x,
        dz = chapter[3] - z
      const d = Math.max(1, Math.hypot(dx, dz))
      const center = vec(x, y, z)
      const size = this.max < 400 ? clamp(d, 38, 74) : clamp(d, 74, 137)
      p.x = clamp(center.x + (dx / d) * size, l + 4, r - 4)
      p.z = clamp(center.z + (dz / d) * size, n + 4, b - 4)
      const distance = Math.hypot(center.x - p.x, center.z - p.z)
      p.y = this.target = Math.max(
        this.floor(p.x, p.z) + 6,
        this.max < 400 ? 45 : 62,
        distance * 0.61 + center.y,
      )
      const yaw = Math.atan2(center.x - p.x, p.z - center.z)
      this.subject = { center, index }
      return { yaw, pitch: clamp(Math.atan2(center.y - p.y, distance), -1.53, -0.03) }
    }
    free() {
      this.tour?.stop()
      if (this.circle) this.v.set(0, 0, 0)
      this.circle = null
      this.subject = null
    }
    revolve(yaw, pitch) {
      if (!this.active) return false
      const [l, n, r, b] = this.bounds,
        p = this.position
      if (this.tour?.active) {
        const point = this.tour.pass ? this.subject : null
        this.free()
        this.subject = point
      }
      let center = this.subject?.center
      if (!center) {
        // If no chapter is selected, frame the point below the centre of the
        // view. Limit the radius to a complete circle inside the virtual campus.
        const x = Math.sin(yaw),
          z = -Math.cos(yaw)
        const max = Math.min(
          (r - p.x) / Math.max(0.001, 1 + x),
          (p.x - l) / Math.max(0.001, 1 - x),
          (b - p.z) / Math.max(0.001, 1 + z),
          (p.z - n) / Math.max(0.001, 1 - z),
        )
        if (max < 6) return false
        const distance = Math.min(
          max,
          clamp((p.y - 4) / Math.tan(clamp(-pitch, 0.14, 1.41)), 23, 170),
        )
        center = vec(p.x + x * distance, 4, p.z + z * distance)
      }
      const radius = Math.hypot(center.x - p.x, p.z - center.z)
      if (radius < 3) return false
      this.stop()
      const a = Math.atan2(center.x - p.x, p.z - center.z)
      this.circle = {
        center,
        radius,
        angle: yaw + Math.atan2(Math.sin(a - yaw), Math.cos(a - yaw)),
        ramp: 0,
      }
      this.motion = true
      return true
    }
    follow(dt, fast) {
      const c = this.circle,
        p = this.position,
        v = this.v
      const { center, radius } = c
      c.ramp = Math.min(1, c.ramp + dt * 1.8)
      const speed = (fast ? 2 : 1) * Math.min(0.175, 18 / radius) * c.ramp
      c.angle += speed * dt
      // Near an edge circle, preserve the look-at point and narrow the orbit
      // on that side instead of allowing the virtual aircraft to leave the map.
      const x = -Math.sin(c.angle),
        z = Math.cos(c.angle),
        [l, n, r, b] = this.bounds
      const span = Math.min(
        radius,
        x > 0 ? (r - center.x) / x : (l - center.x) / x,
        z > 0 ? (b - center.z) / z : (n - center.z) / z,
      )
      const u = center.x + x * span,
        w = center.z + z * span
      if (dt > 0.00001) v.set((u - p.x) / dt, 0, (w - p.z) / dt)
      p.x = u
      p.z = w
      c.pitch = clamp(Math.atan2(center.y - p.y, span), -1.54, 0.22)
    }
    stop() {
      if (this.lifting && this.position) this.target = this.position.y
      this.v.set(0, 0, 0)
      this.up.clear()
      this.lifting = false
    }
    press(id, val) {
      if (!this.active || this.up.has(id)) return
      if (this.tour?.active) this.free()
      this.up.set(id, { val, from: this.position.y })
      this.motion = true
    }
    release(id, cancel = false) {
      const action = this.up.get(id)
      if (!action) return
      this.up.delete(id)
      if (!this.active || this.up.size) return
      this.lifting = false
      // A tap is a small, predictable height step. Holding a key lets the
      // pilot travel continuously and brake at the current height on release.
      const { from, val } = action,
        h = this.position.y
      this.target = clamp(!cancel && (h - from) * val < 3.5 ? from + val * 3.5 : h, 16, this.max)
      this.motion = true
    }
    leave() {
      this.free()
      this.world.airborne = false
      this.active = false
      this.motion = false
      this.stop()
    }
    update(dt, x, z, y, angle, fast) {
      if (Math.hypot(x, z) > 0.04 || (this.tour?.active && y)) this.free()
      if (this.tour?.active) return this.tour.update(dt, fast)
      const s = Math.sin(angle),
        c = Math.cos(angle)
      const d = (fast ? 53 : 18) / Math.max(1, Math.hypot(x, z))
      this.v.x = mix(this.v.x, (x * c - z * s) * d, 1 - Math.exp(-9 * dt))
      this.v.z = mix(this.v.z, (x * s + z * c) * d, 1 - Math.exp(-9 * dt))
      for (const up of this.up.values()) y += up.val
      const [l, n, r, b] = this.bounds,
        p = this.position,
        v = this.v
      const lift = clamp(y, -1, 1)
      if (lift) this.target = clamp(p.y + (lift * (fast ? 54 : 23)) / 3.25, 16, this.max)
      if (!lift && this.lifting) this.target = clamp(p.y, 16, this.max)
      this.lifting = lift !== 0
      if (this.circle) this.follow(dt, fast)
      else {
        if (p.x + v.x * dt < l || p.x + v.x * dt > r) v.x = 0
        if (p.z + v.z * dt < n || p.z + v.z * dt > b) v.z = 0
        p.x = clamp(p.x + v.x * dt, l, r)
        p.z = clamp(p.z + v.z * dt, n, b)
      }
      this.hover = this.floor(p.x, p.z)
      let floor = this.hover
      // A short look-ahead turns a sudden correction at a parapet into a smooth climb.
      for (let i = 1; i <= 12; i++) {
        const t = i * 0.105
        floor = Math.max(floor, this.floor(p.x + v.x * t, p.z + v.z * t) - 13 * t * t)
      }
      if (!lift || lift > 0) this.target = Math.max(this.target, floor)
      p.y = Math.max(this.hover, mix(p.y, Math.max(this.target, floor), 1 - Math.exp(-3.25 * dt)))
      this.distance = Math.hypot(this.home.x - p.x, this.home.z - p.z)
      this.motion =
        !!this.circle ||
        !!this.up.size ||
        Math.abs(Math.max(this.target, this.hover) - p.y) > 0.04 ||
        this.v.lengthSq() > 0.0002
    }
    connect() {
      for (const [id, val] of [
        ['ascend', 1],
        ['descend', -1],
      ]) {
        const b = document.getElementById(id)
        b.onpointerdown = (e) => {
          if (!e.button) {
            b.setPointerCapture(e.pointerId)
            this.press(e.pointerId, val)
          }
        }
        b.onpointerup = (e) => this.release(e.pointerId)
        b.onlostpointercapture = b.onpointercancel = (e) => this.release(e.pointerId, true)
        b.onclick = (e) => {
          if (!e.detail) {
            if (this.tour?.active) this.free()
            this.target = clamp(this.position.y + 3.5 * val, 16, this.max)
            this.motion = true
          }
        }
      }
    }
  }
  Campus.Flight = Flight
})()
