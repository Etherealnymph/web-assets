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
    clear(x, z) {
      // A larger cross is not a superset on fine grids. The 38 cm guide
      // probe can reach the cell beyond a post hit by a 32 cm walking step.
      const f = this.f
      return f.allows(x, z, 0.38) && (f.k * 0.38 <= 1 || f.allows(x, z))
    }
    label(i) {
      let ok = this.allowed[i]
      if (ok) return ok
      const x = this.x(i),
        z = this.z(i)
      ok = !this.clear(x, z) ? 1 : this.f.at(x, z) > 82 ? 2 : 3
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
        steps = Math.max(1, Math.ceil(dist / 0.105))
      let y = f.level(x, z)
      for (let i = 1; i <= steps; i++) {
        const a = x + ((u - x) * i) / steps,
          b = z + ((v - z) * i) / steps
        if (!this.clear(a, b)) return false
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
      const rev = 1 << ((d + 4) % 8)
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
      for (let i = 0; i < points.length - 1;) {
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
      this.graph = field.router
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
        '<span><b id="destination"></b><small id="remaining"></small></span></button><button id="stroll" title="沿指引步行 (V)，方向键或摇杆可接管" disabled aria-pressed="false">沿路走</button><button id="cancel" aria-label="取消步行指引">' +
        icon('close') +
        '</button>'
      $('app').querySelector('.hud').append(panel)
      this.compass = $('turn').querySelector('svg')
      $('cancel').onclick = () => this.cancel()
      this.navTitle = $('turn').title
      this.strollTitle = $('stroll').title
      $('stroll').onclick = () =>
        this.trip?.waiting ? this.nextDoor() : this.setMoving(!this.moving)
      $('turn').onclick = () => {
        if ((this.path || this.trip?.waiting) && !this.busy) turn(this.angle)
      }
    }
    beginWalk(stops, position, kind) {
      this.cancel()
      this.trip = { stops, index: 0, position, waiting: true, kind }
      this.atDoor()
    }
    // On a featured walk each approach is a real pause, including after
    // reading or taking a drone up. Another leg needs a new tap or V.
    atDoor() {
      const trip = this.trip
      this.cancel(true)
      const { stops, index } = trip
      if (index === stops.length) {
        this.cancel()
        TourUI.toast('回到' + stops[0].name + '　·　步行一圈完成')
        return
      }
      const { room, name, hint } = stops[index],
        { $ } = TourUI
      trip.waiting = true
      this.panel.hidden = false
      $('destination').textContent = name
      $('remaining').textContent = index + 1 + '/' + stops.length + ' · ' + hint
      $('turn').title = '面向' + name + (room ? '。点门或按 I 进楼' : '。' + hint)
      const next = stops[(index + 1) % stops.length]
      $('stroll').title = '沿路走到' + next.name + ' (V)'
      this.setMoving(false)
    }
    nextDoor() {
      const trip = this.trip
      if (!trip?.waiting || this.busy) return
      const { stops, position } = trip
      trip.waiting = false
      const stop = stops[++trip.index % stops.length]
      const [, , x, z] = stop.point
      this.start(position().clone(), this.f.nearest(x, z), stop.name, true, stop.point)
    }
    pauseVisit(place) {
      if (!this.trip) return this.cancel()
      const { index, stops, waiting } = this.trip
      if (!waiting && stops[index % stops.length].id === place[0]) this.atDoor()
      else if (waiting && stops[index + 1]?.id === place[0]) {
        // Entering the next building on foot counts even if the visitor
        // never switched on automatic walking at the preceding viewpoint.
        this.trip.index++
        this.atDoor()
      } else this.setMoving(false)
    }
    setMoving(enable) {
      this.moving = !!(enable && this.path && !this.busy)
      const b = TourUI.$('stroll')
      b.setAttribute('aria-pressed', this.moving)
      const pause = this.trip?.waiting
      b.textContent = pause
        ? this.trip.index === this.trip.stops.length - 1
          ? '回起点'
          : '下一站'
        : this.moving
          ? '停步'
          : '沿路走'
      b.disabled = !this.path && !pause
      this.stuck = 0
    }
    // Use the same collision checks and gait as a player. Looking around
    // temporarily frees the camera. Keyboard or joystick movement takes over.
    advance(p, stride, dt) {
      if (!this.moving || !this.path || !stride) return null
      const route = this.path
      const door = this.landmark?.entrance
      if (door && gap(p, this.goal) < 0.13) return Math.atan2(door.x - p.x, p.z - door.z)
      let q = route[this.next],
        dist = gap(p, q)
      while (dist < (this.graph.cornerTolerance ?? 0.12) && this.next + 1 < route.length) {
        q = route[++this.next]
        dist = gap(p, q)
      }
      const x = p.x,
        z = p.z
      const k = Math.min(1, stride / Math.max(0.001, dist))
      this.f.walk(p, (q.x - x) * k, (q.z - z) * k)
      const moved = Math.hypot(x - p.x, z - p.z)
      this.stuck = moved < stride * 0.12 ? this.stuck + dt : 0
      if (this.stuck > 0.47) {
        this.start(p.clone(), this.goal, this.label, true)
        return null
      }
      if (door && q.left + dist < 2.45) return Math.atan2(door.x - p.x, p.z - door.z)
      let look = q
      if (dist < 3.7 && this.next + 1 < route.length) {
        const after = route[this.next + 1],
          l = gap(q, after)
        const s = Math.min(1, (3.7 - dist) / Math.max(0.01, l))
        look = { x: q.x + s * (after.x - q.x), z: q.z + s * (after.z - q.z) }
      }
      return Math.atan2(look.x - x, z - look.z)
    }
    clearTrail() {
      if (!this.mesh) return
      this.world.labels.remove(this.mesh)
      this.mesh.geometry.dispose()
      this.mesh.material.dispose()
      this.mesh = null
    }
    cancel(keepTrip = false) {
      if (this.trip) {
        TourUI.$('turn').title = this.navTitle
        TourUI.$('stroll').title = this.strollTitle
        if (!keepTrip) this.trip = null
      }
      this.token++
      this.clearTrail()
      this.panel.hidden = true
      this.path = null
      this.busy = false
      this.setMoving(false)
      this.line = null
      this.goal = null
      this.landmark = null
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
            const h = this.f.trailHeight
              ? this.f.trailHeight(u, v, a.y + (b.y - a.y) * Campus.clamp((s + along) / len, 0, 1))
              : this.f.level(u, v)
            segments.push(u, h + 0.18, v)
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
    async start(a, b, label, resume = false, landmark = this.landmark) {
      const { $, toast } = TourUI
      this.cancel(true)
      // A marked camera position can be close to an obstruction. Stopping
      // several metres early leaves a railing or tree in front of the view.
      this.viewpoint = this.f.viewpoints?.has(this.f.index(b.x, b.z))
      if (gap(a, b) < (this.viewpoint ? 0.75 : 3)) {
        if (this.trip) return this.atDoor()
        toast('已在' + label + '附近')
        return
      }
      this.panel.hidden = false
      this.busy = true
      this.goal = b
      this.label = label
      this.landmark = landmark
      $('destination').textContent = label
      $('remaining').textContent = '寻找步行路线…'
      const id = this.token
      this.graph ??= new FootGraph(this.f, this.site.zh ? 1.2 : 1.85)
      const result = await this.graph.plan(a, b, () => this.token === id)
      if (id !== this.token) return
      this.busy = false
      if (!result) {
        if (this.trip) {
          this.trip.index--
          this.atDoor()
          toast('没找到连续步道，试试换个位置再出发。', 4200)
          return
        }
        this.cancel()
        toast('没有找到连续的步道，可在地图中选择“在此步行”。', 4200)
        return
      }
      // Measure routes from both the outdoor graph and multi-level meshes.
      // Work on the route's own points, never the graph's shared waypoints.
      this.path = result.map(({ x, y, z }) => ({ x, y, z, left: 0 }))
      for (let j = this.path.length - 2; j >= 0; j--) {
        const a = this.path[j], b = this.path[j + 1]
        a.left = gap(a, b) + b.left
      }
      this.next = 1
      this.makeTrail()
      this.setMoving(resume)
      this.follow(a, 0)
    }
    follow(p, yaw, steer = true) {
      if (this.trip?.waiting) {
        const { stops, index } = this.trip,
          { point } = stops[index]
        this.angle = Math.atan2(point[4] - p.x, p.z - point[5])
        this.compass.style.transform = 'rotate(' + (this.angle - yaw) + 'rad)'
        return
      }
      if (!this.path) return
      const { $, toast } = TourUI
      const radius = this.viewpoint ? (this.moving ? 0.13 : 0.75) : 2.8
      if (gap(this.goal, p) < radius) {
        // On the last turn, finish facing the door before announcing arrival.
        // Looking around or moving by hand always takes precedence.
        const door = this.landmark?.entrance
        if (door && this.moving && steer) {
          const angle = Math.atan2(door.x - p.x, p.z - door.z)
          if (Math.cos(angle - yaw) < 0.9996) return
        }
        // Manual walkers keep their view. Only assisted walks finish facing
        // the landmark, and always yield to input.
        const destination = this.moving ? this.landmark : null
        if (this.trip) {
          const { index, stops } = this.trip
          if (index < stops.length)
            toast(
              '到达' +
                this.label +
                '　·　' +
                (stops[index].room ? '点门或按 I 进楼' : stops[index].hint),
            )
          this.atDoor()
        } else {
          toast('到达　' + this.label)
          this.cancel()
        }
        return destination
      }
      const route = this.path,
        n = route.length
      // Advance when near a turn. Walkers may cut across lawns or turn back.
      while (
        !this.moving &&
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
      if (!this.moving && (best > 5.5 || Math.abs(win - this.next) > 1)) {
        this.start(p.clone(), this.goal, this.label)
        return
      }
      const q = route[this.next]
      this.angle = Math.atan2(q.x - p.x, p.z - q.z)
      this.compass.style.transform = 'rotate(' + (this.angle - yaw) + 'rad)'
      const progress = this.trip
        ? this.trip.index === this.trip.stops.length
          ? '回程 · '
          : this.trip.index + 1 + '/' + this.trip.stops.length + ' · '
        : '还需 '
      $('remaining').textContent = progress + Math.ceil(q.left + gap(q, p)) + ' m'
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
