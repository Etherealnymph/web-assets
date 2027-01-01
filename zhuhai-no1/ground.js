/* Build the atlas from the same walkable tiles used by the camera.
 * There is no independent polygonal collision model for the minimap.
 */
;((Z, C) => {
  const { cm } = Z
  const { Ground, vec } = C
  class CampusGround extends Ground {
    constructor(f, network, headroom) {
      if (headroom && headroom.length !== Math.ceil((f.w * f.d) / 128))
        throw Error('落点数据不完整')
      super([f.x0, f.z0, f.x0 + f.w / f.res, f.z0 + f.d / f.res], f.res / 4)
      this.free()
      this.grid = f
      this.network = network
      this.headroom = headroom
      this.vals = new Uint8Array(this.w * this.h)
      this.samples = new Int16Array(this.w * this.h)
      this.router = {
        cornerTolerance: 0.002,
        plan: async (a, b, valid = () => true) => {
          await C.pause()
          if (!valid()) return null
          const foot = (p) => ({
            x: p.x,
            z: p.z,
            y: p.y == null ? this.level(p.x, p.z) : p.y - 1.65,
          })
          return network.route(foot(a), foot(b))
        },
        link: (x, z, u, v) =>
          f.clear({ x, z, y: this.level(x, z) }, { x: u, z: v, y: this.level(u, v) }),
      }
      this.pins = new Map()
    }
    rasterise() {
      this.grid.outdoor(this.samples, this.vals)
    }
    level(x, z) {
      const i = this.index(x, z)
      if (i < 0) return 0
      const y = this.samples[i],
        f = this.grid
      const code = f.at(f.X(x), f.Z(z), y, 48)
      return 0.01 * (code ? cm(code) : y)
    }
    trailHeight(x, z, level) {
      // Direction arrows on a terrace must stay on that terrace, including
      // where another path runs below it or the arrow overhangs a tread.
      const f = this.grid
      const code = f.at(f.X(x), f.Z(z), Math.round(level * 100), 46)
      return code ? cm(code) * 0.01 : level
    }
    allows(x, z, r = 0.22) {
      const k = this.index(x, z)
      if (k < 0 || this.vals[k] < 22) return false
      // A thin edging may fall between the centre and the outer clearance
      // ring. A place to step off the ride must also allow the first footstep.
      const f = this.grid,
        radius = Math.max(1, Math.min(5, Math.round(r * f.res))),
        i = f.X(x),
        j = f.Z(z),
        height = Math.round(this.level(x, z) * 100)
      const surface = f.at(i, j, height, 36)
      if (!surface) return false
      for (let distance = 1; distance <= radius; distance++) {
        if (!f.fit(i, j, cm(surface), distance)) return false
      }
      return true
    }
    pinEntrance(p) {
      this.markViewpoint(p.x, p.z)
      this.pins.set(this.index(p.x, p.z), vec(p.x, p.y + 1.65, p.z))
    }
    nearest(x, z, margin = 0.4) {
      const f = this.grid,
        key = this.index(x, z)
      if (key >= 0 && this.pins.has(key)) return this.pins.get(key).clone()
      const main = this.network.main
      let best = null,
        cost = Infinity
      for (
        let radius = 0;
        radius < 240 && radius <= cost + 0.01;
        radius += radius > 10 ? 1.05 : 0.4
      ) {
        const n = Math.max(1, Math.ceil((Math.PI * 2 * radius) / 0.66))
        for (let j = 0; j < n; j++) {
          const a = (Math.PI * 2 * j) / n + radius * 0.37
          const u = x + radius * Math.cos(a),
            v = z + radius * Math.sin(a)
          if (!this.allows(u, v, margin)) continue
          const i = this.index(u, v)
          if (this.headroom?.[i >> 3] & (1 << (i & 7))) continue
          const score =
            radius + (!radius && this.viewpoints?.has(key) ? 0 : this.at(u, v) < 66 ? 2.8 : 0)
          if (score >= cost) continue
          const p = { x: u, y: this.level(u, v), z: v }
          if (this.network.area(p) !== main) continue
          cost = score
          best = vec(u, p.y + 1.65, v)
        }
      }
      if (!best) throw Error('所选位置离可行走范围太远')
      if (this.viewpoints?.has(key)) this.markViewpoint(best.x, best.z)
      if (key >= 0) this.pins.set(key, best)
      return best.clone()
    }
    walk(p, u, v) {
      const foot = { x: p.x, z: p.z, y: p.y - 1.65 }
      this.grid.move(foot, u, v)
      p.set(foot.x, foot.y + 1.65, foot.z)
    }
  }
  Z.CampusGround = CampusGround
})(window.ZhCampus, window.Campus)
