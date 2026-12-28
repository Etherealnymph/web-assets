/* Foot directions. This is a virtual walk grid, not a geographical routing
 * service. Search is incremental, has no network use and never moves the player. */
;(() => {
  const { vec } = Campus
  const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
  class Queue {
    constructor() {
      this.ids = []
      this.values = []
    }
    push(id, key) {
      const k = this.ids,
        v = this.values
      let n = v.length
      while (n) {
        const p = (n - 1) >> 1
        if (v[p] <= key) break
        k[n] = k[p]
        v[n] = v[p]
        n = p
      }
      k[n] = id
      v[n] = key
    }
    shift() {
      const k = this.ids,
        v = this.values,
        first = k[0],
        last = k.pop(),
        key = v.pop()
      if (v.length) {
        let j = 0
        while (2 * j + 1 < v.length) {
          let child = 2 * j + 1
          if (child + 1 < v.length && v[child + 1] < v[child]) child++
          if (v[child] >= key) break
          v[j] = v[child]
          k[j] = k[child]
          j = child
        }
        v[j] = key
        k[j] = last
      }
      return first
    }
  }
  class FootGraph {
    constructor(field, step) {
      const f = (this.f = field)
      this.s = step
      this.w = Math.ceil(f.w / f.k / step)
      this.h = Math.ceil(f.h / f.k / step)
      const N = this.w * this.h
      this.allowed = new Uint8Array(N)
      this.edges = new Uint8Array(N)
      this.mask = new Uint8Array(N)
      this.from = new Int32Array(N)
      this.cost = new Float32Array(N)
      this.closed = new Uint8Array(N)
      this.offsets = [1, this.w + 1, this.w, this.w - 1, -1, -1 - this.w, -this.w, -this.w + 1]
    }
    label(i) {
      let ok = this.allowed[i]
      if (ok) return ok
      const x = this.x(i),
        z = this.z(i)
      ok = !this.f.allows(x, z, 0.35) ? 1 : this.f.at(x, z) > 82 ? 2 : 3
      this.allowed[i] = ok
      return ok
    }
    x(i) {
      return this.f.x + ((i % this.w) + 0.5) * this.s
    }
    z(i) {
      return this.f.z + (Math.floor(i / this.w) + 0.5) * this.s
    }
    at(i) {
      return { x: this.x(i), z: this.z(i) }
    }
    link(x, z, u, v) {
      const f = this.f,
        dist = Math.hypot(x - u, z - v),
        steps = Math.max(1, Math.ceil(dist / 0.16))
      let y = f.level(x, z)
      for (let i = 1; i <= steps; i++) {
        const a = x + ((u - x) * i) / steps,
          b = z + ((v - z) * i) / steps
        if (!f.allows(a, b, 0.33)) return false
        const h = f.level(a, b)
        if (Math.abs(h - y) > 0.49) return false
        y = h
      }
      return true
    }
    connect(p) {
      let best = Infinity,
        index = -1
      const x = Math.floor((p.x - this.f.x) / this.s),
        z = Math.floor((p.z - this.f.z) / this.s)
      for (let r = 0; r <= 5 && r < best / this.s + 1; r++) {
        for (let u = -r; u <= r; u++)
          for (let v = -r; v <= r; v++) {
            if (
              Math.max(Math.abs(u), Math.abs(v)) !== r ||
              x + u < 0 ||
              x + u >= this.w ||
              z + v < 0 ||
              z + v >= this.h
            )
              continue
            const i = x + u + (z + v) * this.w,
              point = this.at(i),
              d = gap(p, point)
            if (d >= best || this.label(i) < 2 || !this.link(p.x, p.z, point.x, point.z)) continue
            best = d
            index = i
          }
      }
      return index
    }
    edge(i, j, d) {
      const m = 1 << d
      if (this.mask[i] & m) return !!(this.edges[i] & m)
      const rev = 1 << (d + 4) % 8
      this.mask[i] |= m
      this.mask[j] |= rev
      const x = this.x(i),
        z = this.z(i),
        u = this.x(j),
        v = this.z(j)
      if (!this.link(x, z, u, v)) return false
      this.edges[i] |= m
      this.edges[j] |= rev
      return true
    }
    simplify(points) {
      const result = [points[0]]
      for (let i = 0; i < points.length - 1; ) {
        const a = points[i],
          stop = Math.min(points.length - 1, i + 8)
        let j = stop
        for (; j > i + 1; j--) {
          const b = points[j]
          if (this.link(a.x, a.z, b.x, b.z)) break
        }
        result.push(points[j])
        i = j
      }
      for (let j = result.length - 1; j >= 0; j--)
        result[j].left =
          j === result.length - 1 ? 0 : gap(result[j], result[j + 1]) + result[j + 1].left
      return result
    }
    async plan(a, b, valid = () => true) {
      const start = this.connect(a),
        goal = this.connect(b)
      if (start < 0 || goal < 0) return null
      const { w, cost, from, closed } = this
      const q = new Queue()
      cost.fill(Infinity)
      closed.fill(0)
      cost[start] = 0
      from[start] = -1
      q.push(start, 0)
      let loops = 0,
        cut = performance.now() + 9
      const gx = goal % w,
        gz = Math.floor(goal / w)
      while (q.ids.length) {
        const i = q.shift()
        if (closed[i]) continue
        if (i === goal) {
          const path = [{ x: b.x, z: b.z }]
          for (let id = goal; id >= 0; id = from[id]) path.push(this.at(id))
          path.push({ x: a.x, z: a.z })
          return this.simplify(path.reverse())
        }
        closed[i] = 1
        for (let d = 0; d < 8; d++) {
          const j = i + this.offsets[d]
          if (j < 0 || j >= this.allowed.length || closed[j] || Math.abs((i % w) - (j % w)) > 1)
            continue
          const tag = this.label(j)
          if (tag === 1) continue
          const g = cost[i] + (tag === 2 ? 1 : 1.38) * (d % 2 ? Math.SQRT2 : 1)
          if (cost[j] <= g + 0.00001 || !this.edge(i, j, d)) continue
          cost[j] = g
          from[j] = i
          const x = Math.abs((j % w) - gx),
            z = Math.abs(Math.floor(j / w) - gz)
          const estimate = Math.max(x, z) + 0.4142 * Math.min(x, z)
          q.push(j, g + 1.345 * estimate)
        }
        if ((++loops & 127) === 0 && performance.now() >= cut) {
          await new Promise((done) => setTimeout(done, 0))
          if (!valid()) return null
          cut = performance.now() + 9
        }
      }
      return null
    }
  }
  class WalkGuide {
    constructor(field, site, world, turn) {
      this.f = field
      this.site = site
      this.world = world
      this.token = 0
      this.path = null
      this.busy = false
      const { $, icon } = TourUI
      const panel = (this.panel = document.createElement('div'))
      panel.id = 'directions'
      panel.className = 'glass'
      panel.hidden = true
      panel.innerHTML =
        '<button id="turn" title="面向下一处路标">' +
        icon('guide') +
        '<span><b id="destination"></b><small id="remaining"></small></span></button><button id="cancel" aria-label="取消步行指引">' +
        icon('close') +
        '</button>'
      $('app').querySelector('.hud').append(panel)
      this.compass = $('turn').querySelector('svg')
      $('cancel').onclick = () => this.cancel()
      $('turn').onclick = () => {
        if (this.path && !this.busy) turn(this.angle)
      }
    }
    clearTrail() {
      if (!this.mesh) return
      this.world.labels.remove(this.mesh)
      this.mesh.geometry.dispose()
      this.mesh.material.dispose()
      this.mesh = null
    }
    cancel() {
      this.token++
      this.clearTrail()
      this.panel.hidden = true
      this.path = null
      this.busy = false
      this.line = null
      this.goal = null
    }
    makeTrail() {
      const pts = this.path,
        segments = [],
        indices = [],
        starts = []
      this.line = new Path2D()
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1],
          b = pts[i],
          len = gap(a, b)
        starts.push(indices.length)
        this.line.moveTo(a.x, a.z)
        this.line.lineTo(b.x, b.z)
        if (len < 0.7) continue
        const dx = (b.x - a.x) / len,
          dz = (b.z - a.z) / len
        const n = Math.max(1, Math.round(len / 2.85))
        for (let j = 0; j < n; j++) {
          const s = (len * (0.5 + j)) / n,
            x = a.x + dx * s,
            z = a.z + dz * s
          const index = segments.length / 3
          for (const [along, side] of [
            [0.42, 0],
            [-0.13, -0.34],
            [-0.33, -0.34],
            [0.15, 0],
            [-0.33, 0.34],
            [-0.13, 0.34],
          ]) {
            const u = x + along * dx - side * dz,
              v = z + along * dz + side * dx
            segments.push(u, this.f.level(u, v) + 0.18, v)
          }
          for (const k of [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]) indices.push(index + k)
        }
      }
      this.starts = starts
      const T = Campus.T,
        g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(segments, 3))
      g.setIndex(indices)
      const mat = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        vertexShader:
          'varying float separation;void main(){separation=length(cameraPosition-position);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying float separation;void main(){gl_FragColor=vec4(.96,.92,.32,.94*(1.-smoothstep(20.,39.,separation)));}',
      })
      this.mesh = new T.Mesh(g, mat)
      this.mesh.name = 'walk-guidance'
      this.mesh.frustumCulled = false
      this.world.labels.add(this.mesh)
    }
    async start(a, b, label) {
      const { $, toast } = TourUI
      this.cancel()
      if (gap(a, b) < 3) {
        toast('已在' + label + '附近')
        return
      }
      this.panel.hidden = false
      this.busy = true
      this.goal = b
      this.label = label
      $('destination').textContent = label
      $('remaining').textContent = '寻找步行路线…'
      const id = this.token
      this.graph ??= new FootGraph(this.f, this.site.zh ? 1.2 : 1.85)
      const result = await this.graph.plan(a, b, () => this.token === id)
      if (id !== this.token) return
      this.busy = false
      if (!result) {
        this.cancel()
        toast('没有找到连续的步道，可在地图中选择“在此步行”。', 4200)
        return
      }
      this.path = result
      this.next = 1
      this.makeTrail()
      this.follow(a, 0)
    }
    follow(p, yaw) {
      if (!this.path) return
      const { $, toast } = TourUI
      if (gap(this.goal, p) < 2.8) {
        toast('到达　' + this.label)
        this.cancel()
        return
      }
      const route = this.path,
        n = route.length
      // Advance when near a turn. Walkers may cut across lawns or turn back.
      while (
        this.next + 1 < n &&
        gap(route[this.next], p) < 1.57 &&
        this.graph.link(p.x, p.z, route[this.next + 1].x, route[this.next + 1].z)
      )
        this.next++
      let best = Infinity,
        win = this.next
      for (let j = 1; j < n; j++) {
        const a = route[j - 1],
          b = route[j],
          dx = b.x - a.x,
          dz = b.z - a.z
        const t = Campus.clamp(
          ((p.x - a.x) * dx + (p.z - a.z) * dz) / Math.max(0.01, dx * dx + dz * dz),
          0,
          1,
        )
        const error = Math.hypot(a.x + t * dx - p.x, a.z + t * dz - p.z)
        if (error < best) {
          best = error
          win = j
        }
      }
      if (best > 5.5 || Math.abs(win - this.next) > 1) {
        this.start(p.clone(), this.goal, this.label)
        return
      }
      const q = route[this.next]
      this.angle = Math.atan2(q.x - p.x, p.z - q.z)
      this.compass.style.transform = 'rotate(' + (this.angle - yaw) + 'rad)'
      $('remaining').textContent = '还需 ' + Math.ceil(q.left + gap(q, p)) + ' m'
      const start = this.starts[this.next - 1]
      this.mesh.geometry.setDrawRange(start, this.mesh.geometry.index.count - start)
    }
    draw(ctx, scale) {
      if (!this.line || !this.path) return
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      ctx.strokeStyle = '#0b5e4f'
      ctx.lineWidth = 5.3 / scale
      ctx.stroke(this.line)
      ctx.strokeStyle = '#90ffd3'
      ctx.lineWidth = 2.9 / scale
      ctx.stroke(this.line)
    }
  }
  Object.assign(Campus, { FootGraph, WalkGuide })
})()
