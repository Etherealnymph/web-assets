/* The directory attaches names and bookmarks to the visible geometry.
 * These rectangles label the visitor's surroundings. Only the surfaces in
 * walking.js, never the directory, decide where it is possible to walk.
 */
;((Z) => {
  const { cos, sin, abs, hypot } = Math
  const roomNames = {
    studio: '空室',
    office: '办公室',
    classroom: '教室',
    dorm: '寝室',
    lab: 'ID 机房',
    youth: '校团委办公室',
    lecture: '阶梯教室',
    storage: '储物隔间',
    pantry: '茶水间',
  }
  const dist = (p, q) => hypot(p.x - q.x, p.z - q.z, p.y - q.y)
  const look = (a, b) => Math.atan2(b.x - a.x, a.z - b.z)
  function bounds(x, z, w, d, angle) {
    const u = cos(angle),
      v = sin(angle),
      a = w / 2,
      b = d / 2
    return {
      x,
      z,
      w,
      d,
      angle,
      u,
      v,
      rx: abs(u * a) + abs(v * b),
      rz: abs(v * a) + abs(u * b),
      inside(p, pad = 0) {
        const dx = p.x - x,
          dz = p.z - z
        return abs(u * dx + v * dz) <= a + pad && abs(u * dz - v * dx) <= b + pad
      },
    }
  }
  class Directory {
    constructor(grid, network, audit = false) {
      this.grid = grid
      this.network = network
      this.sites = new Map()
      this.areas = new Map()
      this.zones = new Map()
      this.byKey = new Map()
      this.rooms = []
      this.targets = []
      this.stairs = []
      this.spans = []
      this.gates = []
      for (const [id, name, osm, kind, pitch, floors] of Z.buildings) {
        const s = {
          id,
          name,
          osm,
          kind,
          pitch,
          n: floors.length,
          base: floors[0],
          levels: [],
          stairs: [],
          entrances: [],
          floor(k) {
            return this.levels[k - 1]
          },
        }
        this.sites.set(id, s)
        for (const [i, y] of floors.entries()) {
          const k = i + 1,
            key = id + '/' + k
          const L = { site: s, k, key, y, targets: [], rooms: [], stairs: [], spans: [], boxes: [] }
          s.levels.push(L)
          this.areas.set(key, L)
        }
      }
      for (const [id, x, z, w, d, a, levels] of Z.bounds) {
        const site = this.site(id)
        for (const L of site.levels)
          if (levels & (1 << (L.k - 1))) this.zone(L, bounds(x, z, w, d, a))
      }
      for (const [id, k, code, role, u, v, x, z, w, d, a, X, W, yaw] of Z.rooms) {
        const L = this.floor(id, k),
          y = L.y
        const r = {
          L,
          code,
          role,
          entry: { x: u, z: v, y },
          centre: { x, z, y },
          box: bounds(x, z, w, d, a),
          seats: [],
        }
        const label =
          id === 29 && code % 100 === 6 && role === 'classroom'
            ? '体育馆侧端头教室'
            : roomNames[role]
        const t = this.target(L, 'room', code + ' ' + label, X, W, y, yaw, -0.088)
        r.target = t
        t.room = r
        t.number = code
        this.rooms.push(r)
        L.rooms.push(r)
        this.zone(L, r.box, t)
      }
      for (const [index, id, title, x, z, a, first, last, run, risers, form] of Z.staircases) {
        const s = this.site(id)
        const stair = {
          index,
          site: s,
          title,
          first,
          last,
          form,
          risers,
          targets: [],
          x,
          z,
          angle: a,
          run,
        }
        this.stairs.push(stair)
        s.stairs.push(stair)
      }
      for (const [index, name, k, ids, coords] of Z.bridges) {
        const lines = coords.map((line) => line.map(([x, z, y]) => ({ x, z, y })))
        const span = { index, name, k, ids, lines }
        this.spans.push(span)
        for (const id of ids) this.floor(id, k).spans.push(span)
      }
      for (const [id, k, type, name, x, z, y, yaw, pitch, index, doorYaw] of Z.places) {
        const L = this.floor(id, k),
          p = this.target(L, type, name, x, z, y, yaw, pitch)
        const s = L.site
        if (type === 'stair') {
          p.index = index
          let g = s.stairs.find((t) => t.index === index)
          if (!g) {
            g = { site: s, title: name, index, targets: [], first: k, last: k }
            s.stairs.push(g)
          }
          g.targets.push(p)
          g.last = Math.max(g.last, k)
          p.step = g
          L.stairs.push(p)
          this.zone(L, bounds(x, z, 3.85, 4.41, yaw), p, y)
        } else if (type === 'gate') {
          p.doorYaw = doorYaw ?? yaw
          s.entrances.push(p)
          this.gates.push(p)
          this.zone(L, bounds(x, z, 2.3, 2.5, p.doorYaw), p, y)
        } else if (type === 'bridge') {
          const span = this.spans.find((t) => t.index === index && t.k === k)
          p.span = span
          span.mark = p
          for (const line of span.lines)
            for (let i = 1; i < line.length; i++) {
              const a = line[i - 1],
                b = line[i],
                l = dist(a, b)
              this.zone(
                L,
                bounds((a.x + b.x) / 2, (a.z + b.z) / 2, 3, l + 0.2, look(a, b)),
                p,
                (a.y + b.y) / 2,
              )
            }
        } else this.zone(L, bounds(x, z, 2.4, 2.4, yaw), p, y)
      }
      this.reconcile(audit)
      // Entries are stored in ascent order. A raised gallery has two
      // landings within one floor and must not become an outdoor shortcut.
      for (const g of this.stairs) {
        g.targets.sort((a, b) => a.k - b.k || a.observed.y - b.observed.y)
        if (g.first === g.last) g.targets[0].owner.gallery = g
      }
      // Short secondary entrances often open directly onto the last stair.
      // Keep them separate from room and staircase numbering.
      this.doors = []
      for (const wing of this.sites.values()) {
        const points = wing.entrances.slice()
        for (const t of wing.floor(1).stairs) {
          if (t.step.first === t.step.last) continue
          if (t.available && points.every((u) => dist(t, u) > 1.2)) points.push(t)
        }
        this.doors.push(...points)
        wing.doors = points
      }
    }
    site(id) {
      return this.sites.get(id)
    }
    floor(id, k) {
      return this.site(id).floor(k)
    }
    passages(L) {
      if (!L) return []
      // Compute only the selected storey, on demand, to keep startup light.
      return (L.passages ??= Z.passages(L).map((item) => Z.viewpoint(this, L, item)))
    }
    pin(key) {
      const found = this.byKey.get(key)
      if (found) return found
      const L = this.areas.get(key.slice(0, key.lastIndexOf('/')))
      return this.passages(L).find((t) => t.key === key)
    }
    target(L, type, name, x, z, y, yaw, pitch) {
      const t = {
        owner: L,
        site: L.site,
        k: L.k,
        type,
        name,
        x,
        y,
        z,
        yaw,
        pitch,
        key: L.key + '/' + L.targets.length,
      }
      this.targets.push(t)
      L.targets.push(t)
      this.byKey.set(t.key, t)
      return t
    }
    reconcile(audit = false) {
      for (const t of this.targets) {
        const p = this.grid.match(
          t,
          1,
          t.room ? 0.93 : 2.3,
          0.01 + 100 * (t.type === 'space' ? 0.86 : 0.41),
        )
        t.observed = { x: t.x, y: t.y, z: t.z }
        if (p) Object.assign(t, p)
        t.available = !!p
        if (audit) t.area = p ? this.network.area(t) : -1
      }
    }
    outside(wing, feet) {
      const options = wing.doors.slice().sort((a, b) => dist(a, feet) - dist(b, feet))
      for (const gate of options) {
        const p = this.doorstep(gate)
        if (!p) continue
        // An interior staircase on the far side of a wall is not an entrance.
        if (gate.type !== 'gate' && (dist(p, gate) > 6 || !this.grid.clear(p, gate))) continue
        return { ...p, gate }
      }
      return null
    }
    // Exiting from the HUD should land beside the signed entrance. A map
    // landmark can describe a whole courtyard, far from the door itself.
    doorstep(t) {
      if (!t?.available) return null
      if (t.apron !== undefined) return t.apron
      const f = this.grid,
        candidates = [],
        bearing = t.doorYaw ?? t.yaw
      for (let r = 1.85; r <= 22; r += 0.46) {
        const count = Math.ceil((2 * Math.PI * r) / 0.43)
        for (let j = 0; j < count; j++) {
          const angle = bearing + Math.PI + (j * 2 * Math.PI) / count
          const x = t.x + r * Math.sin(angle),
            z = t.z - r * Math.cos(angle)
          const a = f.X(x),
            b = f.Z(z)
          for (const code of f.column(x, z)) {
            const kind = Z.layer(code),
              y = Z.height(code)
            if (kind > 4 || abs(y - t.y) > 1.64 || !f.fit(a, b, Z.cm(code), 2)) continue
            const p = { x, z, y }
            if (this.locate(p, 0.34)) continue
            const cost = r + (kind === 1 ? 2.6 : 0) + 0.52 * (1 + cos(angle - bearing))
            if (f.clear(t, p) && f.clear(p, t) && this.network.area(p) === this.network.main) {
              const q = { ...p, angle: look(t, p) }
              if (kind !== 1) return (t.apron = q)
            }
            candidates.push({ p, cost })
          }
        }
        if (r > 7 && candidates.length > 80) break
      }
      // Bent lobbies must reach the apron through the opening, not a wall.
      candidates.sort((a, b) => a.cost - b.cost)
      let best = Infinity,
        chosen = null
      const sectors = new Set()
      for (const { p, cost } of candidates) {
        if (cost > best) break
        const k = Math.floor(look(t, p) * 5)
        if (sectors.has(k) || this.network.area(p) !== this.network.main) continue
        sectors.add(k)
        const path = this.network.route(t, p)
        if (!path) continue
        const length = path.reduce((s, v, i) => (i ? s + dist(v, path[i - 1]) : 0), 0)
        const score = length + cost - dist(p, t)
        if (score < best && path.every((v) => abs(v.y - t.y) < 1.8)) {
          best = score
          chosen = { ...p, angle: look(path.at(-2) || t, p) }
        }
      }
      return (t.apron = chosen)
    }
    zone(L, b, mark = null, y = L.y) {
      L.boxes.push(b)
      b.owner = L
      b.mark = mark
      b.y = y
      const l = Math.floor((b.x - b.rx - 0.4) / 8),
        r = Math.floor((b.x + b.rx + 0.4) / 8),
        n = Math.floor((b.z - b.rz - 0.4) / 8),
        s = Math.floor((b.z + b.rz + 0.4) / 8)
      for (let i = l; i <= r; i++)
        for (let j = n; j <= s; j++) {
          const key = j * 1000 + i
          if (!this.zones.has(key)) this.zones.set(key, [])
          this.zones.get(key).push(b)
        }
    }
    locate(p, margin = 0, prior = null) {
      const bins = this.zones.get(Math.floor(p.z / 8) * 1000 + Math.floor(p.x / 8)) || []
      let winner = null,
        cost = Infinity
      for (const b of bins) {
        const dy = abs(p.y - b.y),
          m = b.mark
        const stair = m?.type === 'stair'
        const id = b.owner.site.id
        // The theater has a raked floor, a separate rear landing and an
        // overhanging balcony. Resolve heights before applying label priority.
        const stepped =
          m?.room?.role === 'lecture'
            ? 1.06
            : id === 2191 && b.owner.k <= 2
              ? 2.51
              : id === 68 || id === 901 || id === 902
                ? 3.9
                : 0
        if (
          dy > (stepped || (stair ? 0.55 : m?.type === 'bridge' ? 0.53 : 0.42)) ||
          !b.inside(p, margin)
        )
          continue
        const score =
          dy +
          (m?.room ? -4 : m?.type === 'bridge' ? -0.31 : m ? -0.25 : 0.04) +
          (prior === b.owner ? -0.1 : 0)
        if (score < cost) {
          winner = b
          cost = score
        }
      }
      return winner
    }
  }
  Object.assign(Z, { Directory, dist, look, rectangle: bounds })
})(window.ZhCampus)
