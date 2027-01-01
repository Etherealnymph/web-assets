/* A region is a contiguous walkable surface within a 6.4 m tile. Links
 * between adjacent tiles are baked once. Detailed cell paths are computed
 * only in tiles on the requested route. All coordinates refer to feet.
 */
;((Z) => {
  const { cm, layer } = Z
  const MAX = 1024
  class WalkNetwork {
    constructor(field) {
      this.f = field
      this.edges = new Map()
      this.components = new Map()
      this.centers = new Map()
    }
    // A 1-cell margin excludes vertical edges, unglazed openings and
    // stairwells. A difference of one stair riser is a legal transition.
    resolve(id) {
      const f = this.f,
        tile = f.data[id]
      if (!tile || tile.region) return tile
      const s = f.size,
        area = f.area
      const grid = f.open(tile),
        n = grid.length,
        x0 = (id % f.cols) * s,
        z0 = Math.floor(id / f.cols) * s
      const a = (tile.region = new Uint16Array(n))
      const queue = new Int32Array(n)
      let total = 0,
        end
      const push = (idx, y) => {
        for (let j = idx % area; j < n; j += area) {
          const v = grid[j]
          if (!v) return
          if (Math.abs(cm(v) - y) > 36) continue
          if (a[j] !== 65535) return
          queue[end++] = j
          a[j] = total
          return
        }
      }
      for (let i = 0; i < n; i++) {
        const code = grid[i]
        if (!code || layer(code) === 7) continue
        if (f.fit(x0 + (i % s), z0 + Math.floor((i % area) / s), cm(code))) a[i] = 65535
      }
      for (let i = 0; i < n; i++) {
        if (a[i] !== 65535) continue
        if (++total >= MAX) throw Error('楼层网格区域过密')
        a[i] = total
        queue[0] = i
        end = 1
        for (let t = 0; t < end; t++) {
          const j = queue[t],
            v = j % area,
            y = cm(grid[j])
          if (v % s) push(v - 1, y)
          if (v % s < s - 1) push(v + 1, y)
          if (v >= s) push(v - s, y)
          if (v < area - s) push(v + s, y)
        }
      }
      tile.total = total
      return tile
    }
    index(x, z, y) {
      const f = this.f,
        s = f.size
      if (x < 0 || z < 0 || x >= f.w || z >= f.d) return -1
      const id = Math.floor(z / s) * f.cols + Math.floor(x / s)
      const tile = this.resolve(id)
      if (tile)
        for (let i = (z % s) * s + (x % s); i < tile.grid.length; i += f.area) {
          const c = tile.grid[i]
          if (!c) break
          if (tile.region[i] && Math.abs(cm(c) - y) <= 36) return id * MAX + tile.region[i]
        }
      return -1
    }
    locate(p) {
      return this.index(this.f.X(p.x), this.f.Z(p.z), Math.round(p.y * 100))
    }
    link(from, to, x, z, y, h) {
      let items = this.edges.get(from)
      if (!items) this.edges.set(from, (items = []))
      const a = this.f.coord(x, z, y)
      const tile = Math.floor(from / MAX),
        dx = Math.floor(to / MAX) - tile
      const b = this.f.coord(
        x + (Math.abs(dx) === 1 ? dx : 0),
        z + (Math.abs(dx) === 1 ? 0 : Math.sign(dx)),
        h,
      )
      items.push({ from, to, a, b })
    }
    read(data) {
      for (let i = 0; i < data.length; i += 4) {
        const from = data[i],
          to = data[i + 1],
          j = data[i + 2],
          v = data[i + 3]
        const x = j & 65535,
          z = j >>> 16,
          y = (v & 65535) - 64,
          h = (v >>> 16) - 64
        this.link(from, to, x, z, y, h)
        this.link(
          to,
          from,
          x + (to - from < MAX * 2 ? 1 : 0),
          z + (to - from < MAX * 2 ? 0 : 1),
          h,
          y,
        )
      }
      let largest = 0
      for (const id of this.edges.keys()) {
        if (this.components.has(id)) continue
        const push = [id]
        this.components.set(id, id)
        for (let j = 0; j < push.length; j++)
          for (const e of this.edges.get(push[j])) {
            if (this.components.has(e.to)) continue
            this.components.set(e.to, id)
            push.push(e.to)
          }
        if (push.length > largest) {
          largest = push.length
          this.main = id
        }
      }
      return this
    }
    area(p) {
      const id = this.locate(p)
      return this.components.get(id) ?? id
    }
  }
  Object.assign(Z, { WalkNetwork, REGIONS: MAX })
})(window.ZhCampus)
