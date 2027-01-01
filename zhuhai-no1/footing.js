/* Shared floor queries for map pins, stair navigation and manual walking.
 * The walk grid contains a stack of actual GLB surfaces at each cell.
 * Codes are centimetres above -0.64 m. The high nibble is the ground type.
 */
;((Z) => {
  const layer = (code) => code >>> 12
  const cm = (code) => (code & 4095) - 64
  const h = (code) => cm(code) * 0.01
  const limit = 36
  class Footing {
    constructor(meta, catalogue, cells) {
      const { x0, z0, cols, rows, res, size } = meta
      Object.assign(this, { x0, z0, cols, rows, res, size, cells })
      this.w = cols * size
      this.d = rows * size
      this.area = size * size
      this.data = new Array(cols * rows)
      for (let j = 0; j < catalogue.length; j += 3) {
        this.data[catalogue[j]] = { count: catalogue[j + 1], offset: catalogue[j + 2], grid: null }
      }
      this.read = 0
      this.hit = null
    }
    static async load(meta, hash) {
      if (meta.hash !== hash) throw Error('建筑和通行数据版本不一致，请刷新后重试')
      const [directory, data] = await Promise.all([Z.expand(meta.catalogue), Z.expand(meta.cells)])
      return new Footing(meta, new Uint32Array(directory), new Uint16Array(data))
    }
    // While assembling the map, release the high-resolution tiles that were
    // decoded for overview only. Walking and the detail viewer page them in.
    outdoor(samples, values) {
      const colors = [0, 32, 136, 170, 80, 3, 3, 8]
      const f = this,
        s = f.size,
        width = f.w / 4
      for (let id = 0; id < f.data.length; id++) {
        const tile = f.data[id]
        if (!tile) continue
        const free = !tile.grid,
          grid = f.open(tile)
        const offset = (id % f.cols) * (s / 4) + Math.floor(id / f.cols) * (s / 4) * width
        for (let z = 2; z < s; z += 4)
          for (let x = 2; x < s; x += 4) {
            let j = z * s + x,
              code = grid[j]
            if (!code) continue
            // The high platform under the northern gym has a second ground
            // surface. Ignore upper floors when finding a place to land.
            const north = f.z0 + (Math.floor(id / f.cols) * s + z) / f.res < -351
            if (north)
              for (j += f.area; j < grid.length; j += f.area) {
                if (!grid[j] || cm(grid[j]) > 676) break
                const type = layer(grid[j])
                if (type < 5) code = grid[j]
              }
            const i = offset + (z >> 2) * width + (x >> 2)
            samples[i] = cm(code)
            values[i] = cm(code) > (north ? 686 : 174) ? 3 : colors[layer(code)]
          }
        if (free) tile.grid = null
      }
    }
    open(tile) {
      if (tile.grid) return tile.grid
      const a = (tile.grid = new Uint16Array(this.area * tile.count))
      let n = 0,
        p = tile.offset
      while (n < a.length) {
        const length = this.cells[p++]
        if (!length) throw Error('楼层索引损坏')
        const end = n + length
        a.fill(this.cells[p++], n, end)
        n = end
      }
      this.read++
      return a
    }
    // x and z are integers here. Start at the bottom, stopping as soon as the
    // next surface is higher than the maximum step a visitor can take.
    at(x, z, y, tolerance = limit) {
      if (x < 0 || z < 0 || x >= this.w || z >= this.d) return 0
      const s = this.size
      const tile = this.data[Math.floor(z / s) * this.cols + Math.floor(x / s)]
      if (!tile) return 0
      const a = tile.grid || this.open(tile)
      let i = (z % s) * s + (x % s)
      for (; i < a.length; i += this.area) {
        const code = a[i]
        if (!code) return 0
        const gap = cm(code) - y
        if (gap > tolerance) return 0
        if (gap >= -tolerance) return layer(code) === 7 ? 0 : code
      }
      return 0
    }
    column(x, z) {
      const a = this.X(x),
        b = this.Z(z),
        s = this.size
      if (a < 0 || b < 0 || a >= this.w || b >= this.d) return []
      const tile = this.data[Math.floor(b / s) * this.cols + Math.floor(a / s)]
      if (!tile) return []
      const out = [],
        grid = this.open(tile)
      for (let i = (b % s) * s + (a % s); i < grid.length; i += this.area)
        if (grid[i]) out.push(grid[i])
      return out
    }
    X(x) {
      return Math.floor((x - this.x0) * this.res)
    }
    Z(z) {
      return Math.floor((z - this.z0) * this.res)
    }
    coord(x, z, y) {
      return { x: this.x0 + (x + 0.5) / this.res, z: this.z0 + (z + 0.5) / this.res, y: y * 0.01 }
    }
    fit(x, z, y, r = 1) {
      if (!r) return true
      const k = r > 1 ? r - 1 : 1
      return !!(
        this.at(x + r, z, y, 48) &&
        this.at(x - r, z, y, 48) &&
        this.at(x, z - r, y, 48) &&
        this.at(x, z + r, y, 48) &&
        this.at(x + k, z + k, y, 48) &&
        this.at(x + k, z - k, y, 48) &&
        this.at(x - k, z + k, y, 48) &&
        this.at(x - k, z - k, y, 48)
      )
    }
    step(x, z, y, r = 1, tol = limit) {
      const i = this.X(x),
        j = this.Z(z),
        c = this.at(i, j, Math.round(y * 100), tol)
      return c && this.fit(i, j, cm(c), r) ? h(c) : NaN
    }
    match(p, r = 1, distance = 1.5, tolerance = 38) {
      const a = this.X(p.x),
        b = this.Z(p.z)
      let best = null,
        score = Infinity
      for (let d = 0; d <= Math.ceil(distance * this.res) && d - 1 <= score; d++) {
        for (let i = -d; i <= d; i++)
          for (let j = -d; j <= d; j++) {
            if (Math.abs(i) < d && Math.abs(j) < d) continue
            const code = this.at(a + i, b + j, p.y * 100, tolerance)
            if (!code || !this.fit(a + i, b + j, cm(code), r)) continue
            const cost = Math.hypot(i, j, (h(code) - p.y) * this.res * 1.22)
            if (cost < score) {
              score = cost
              best = d === 0 ? { x: p.x, z: p.z, y: h(code) } : this.coord(a + i, b + j, cm(code))
            }
          }
      }
      return best
    }
    // Visit every crossed cell in travel order. Fixed-distance samples can
    // miss a corner on one run and hit it on a different frame rate.
    trace(a, b, r = 1) {
      const ax = (a.x - this.x0) * this.res,
        az = (a.z - this.z0) * this.res,
        bx = (b.x - this.x0) * this.res,
        bz = (b.z - this.z0) * this.res
      let x = Math.floor(ax),
        z = Math.floor(az),
        y = Math.round(a.y * 100)
      const X = Math.floor(bx),
        Z = Math.floor(bz),
        u = bx - ax,
        v = bz - az
      const ix = u > 0 ? 1 : -1,
        iz = v > 0 ? 1 : -1,
        dx = 1 / Math.abs(u),
        dz = 1 / Math.abs(v)
      let tx = u ? (x + (u > 0 ? 1 : 0) - ax) / u : Infinity,
        tz = v ? (z + (v > 0 ? 1 : 0) - az) / v : Infinity
      while (x !== X || z !== Z) {
        const t = Math.min(tx, tz)
        if (x !== X && z !== Z && Math.abs(tx - tz) < 1e-8) {
          if (
            !this.at(x + ix, z, y, 36) ||
            !this.at(x, z + iz, y, 36) ||
            !this.fit(x + ix, z, y, r) ||
            !this.fit(x, z + iz, y, r)
          )
            return NaN
          x += ix
          z += iz
          tx += dx
          tz += dz
        } else if (z === Z || (x !== X && tx < tz)) {
          x += ix
          tx += dx
        } else {
          z += iz
          tz += dz
        }
        const c = this.at(x, z, y)
        if (!c || !this.fit(x, z, cm(c), r)) return NaN
        y = cm(c)
        if (b.y !== undefined && Math.abs(y - 100 * (a.y + (b.y - a.y) * t)) > 46) return NaN
      }
      return y * 0.01
    }
    clear(a, b, r = 1) {
      return Math.abs(this.trace(a, b, r) - b.y) < 0.26
    }
    move(p, dx, dz, r = 1) {
      const dest = { x: p.x + dx, z: p.z + dz }
      const arrived = this.trace(p, dest, r)
      if (Number.isFinite(arrived)) {
        p.x = dest.x
        p.z = dest.z
        p.y = arrived
        return p
      }

      const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) * this.res * 1.63))
      const u = dx / n,
        v = dz / n
      const tryStep = (a, b) => {
        const y = this.step(p.x + a, p.z + b, p.y, r)
        if (!Number.isFinite(y)) return false
        p.x += a
        p.z += b
        p.y = y
        return true
      }
      for (let i = 0; i < n; i++) {
        if (tryStep(u, v)) continue
        // Sliding against both axial walls and angled corridors is continuous.
        let ok = false
        for (const [c, s] of [
          [0.866, 0.5],
          [0.5, 0.866],
        ]) {
          for (const dir of [-1, 1]) {
            if (tryStep((u * c - v * s * dir) * c, (v * c + u * s * dir) * c)) {
              ok = true
              break
            }
          }
          if (ok) break
        }
        if (!ok) {
          if (Math.abs(u) > 1e-5 && tryStep(u, 0)) continue
          if (Math.abs(v) > 1e-5 && tryStep(0, v)) continue
          break
        }
      }
      return p
    }
  }
  Object.assign(Z, { Footing, cm, layer, height: h })
})(window.ZhCampus)
