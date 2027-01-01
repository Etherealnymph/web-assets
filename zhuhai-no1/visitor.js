/* All entrances keep a world-space camera. Crossing the threshold changes the
 * controls and the label, never the scene, the direction or the walking mesh.
 */
;((Z, C) => {
  const { dist, look } = Z,
    { clamp, vec, T } = C
  const eye = 1.61
  const notify = (message) => window.TourUI?.toast(message, 2300)
  class Visitor {
    constructor(world, site) {
      this.world = world
      this.site = site
      this.book = site.directory
      this.grid = this.book.grid
      this.network = this.book.network
      this.pos = vec()
      this.active = false
      this.seated = false
      this.lights = true
      this.action = '到楼梯口'
      this.lesson = 0
      this.switchTo = '楼层图'
      this.plan = { origin: { a: 0 }, pitch: 3.75 }
      this.lofts = []
    }
    get feet() {
      // The chair itself may block walking. Always plan from the point at
      // which the visitor would put their feet back on the floor.
      const p = this.seated ? this.standing : this.pos
      return { x: p.x, z: p.z, y: p.y - eye }
    }
    get hint() {
      const touch =
        window.matchMedia?.('(pointer: coarse)').matches ||
        document.getElementById('app')?.hasAttribute('data-touch')
      if (touch)
        return this.L?.gallery || this.L?.site.n > 1
          ? '点「楼层图」找房间，点「上楼」「下楼」走楼梯'
          : '点「楼层图」选地点，拖动屏幕环顾'
      return this.L?.gallery || this.L?.site.n > 1
        ? 'V 查看楼层　·　Page Up / Page Down 沿楼梯行走'
        : 'V 查看平面图　·　I 出楼'
    }
    get title() {
      if (!this.L) return this.place?.[1] || ''
      const head = this.label + ' · ' + this.L.k + ' 层'
      const point = this.here?.name
      if (!point || point === this.label) return head
      const suffix = point.startsWith(this.label + ' · ')
        ? point.slice(this.label.length + 3)
        : point
      return head + ' · ' + suffix
    }
    get label() {
      return this.place?.[1] || this.L?.site.name || this.site.campus
    }
    setLevel(L) {
      this.L = L
      this.level = L.k - 1
      this.place = L.site.place
      this.kind = L.site.kind
      this.plan.pitch = L.site.pitch
    }
    visit(place) {
      this.leave()
      this.active = true
      this.wing = this
      const start = this.book.entrances.get(place)
      const building = start?.site || [...this.book.sites.values()].find((b) => b.osm === place[6])
      const t = start?.available
        ? start
        : building?.levels.flatMap((l) => l.targets).find((t) => t.available)
      if (!t) throw Error('此处尚无可用的入口')
      this.jump(t)
    }
    frame(view) {
      if (view === 'bunk' || view === 'classroom') {
        const r = this.L.site.levels
          .flatMap((l) => l.rooms)
          .find((r) => r.target.available && r.seats.length)
        if (r) this.jump(r.target)
      }
      return { pitch: this.pitch }
    }
    jump(t) {
      this.cancel()
      this.setLevel(t.owner)
      this.pos.set(t.x, t.y + eye, t.z)
      this.pitch = t.pitch
      this.heading = t.yaw
      this.update(t)
    }
    refresh() {
      this.world.refresh()
      this.smoothing = false
    }
    leave() {
      this.wing = null
      this.L = null
      this.room = null
      this.here = null
      this.active = false
      this.goal = null
      this.seated = false
      this.onBunk = false
      this.smoothing = false
      this.focus = null
      this.lofts = []
      if (this.world.u.lights) this.world.u.lights.value = 1
    }
    update(at = null) {
      const p = this.feet
      const zone = this.book.locate(p, 0.02, this.L)
      const L = at?.owner || zone?.owner
      if (L && L !== this.L) this.setLevel(L)
      this.place = this.L.site.placeFor?.(p) ?? this.L.site.place
      this.here = at || zone?.mark || null
      this.room = this.here?.room || null
      this.stair = this.here?.type === 'stair' && Math.abs(p.y - this.L.y) > 0.12
      this.seats =
        this.room?.seats ??
        (this.kind === 'hall' || this.L.site.id === 901 || this.L.site.id === 902
          ? this.L?.seats
          : []) ??
        []
      this.lofts = this.seats.filter((s) => s.loft)
      return zone
    }
    move(dx, dz) {
      const p = this.feet
      this.grid.move(p, dx, dz)
      this.pos.set(p.x, p.y + eye, p.z)
      const zone = this.update()
      if (
        !zone &&
        !this.book.locate(p, 0.3, this.L) &&
        Math.abs(this.book.field.level(p.x, p.z) - p.y) < 0.175 &&
        this.book.field.at(p.x, p.z) >= 22
      ) {
        return { outside: [p.x, p.z], eyeY: p.y + 1.65 }
      }
    }
    cancel() {
      this.goal = null
    }
    go(target) {
      if (!target?.available) return false
      // Only follow a passage when starting at its end. Choosing it on a
      // floor plan from elsewhere still walks the player to the entry.
      const walkThrough = this.here?.other === target && dist(this.feet, this.here) < 0.04
      const path = walkThrough
        ? this.here.passage
        : this.network.route(this.feet, target.via || target)
      if (!path) return false
      if (target.via) {
        const apron = this.network.route(target.via, target)
        if (!apron) return false
        path.push(...apron.slice(1))
      }
      this.goal = { target, path, i: 1 }
      return true
    }
    exitTarget() {
      const p = this.book.outside(this.L.site, this.feet)
      if (!p) return null
      return {
        ...p,
        name: '步行出楼',
        type: 'exit',
        yaw: p.angle,
        pitch: -0.085,
        via: p.gate,
        available: true,
      }
    }
    nearest(destinations) {
      const p = this.feet
      const options = destinations
        .filter((t) => t.available)
        .sort((a, b) => dist(p, a) - dist(p, b))
      let best = Infinity,
        choice
      for (const t of options) {
        if (dist(p, t) > best) break
        const path = this.network.route(p, t)
        if (!path) continue
        let length = 0
        for (let i = 1; i < path.length; i++) length += dist(path[i - 1], path[i])
        if (length < best) {
          best = length
          choice = t
        }
      }
      return choice
    }
    step(delta) {
      const L = this.L,
        level = L.k + delta
      if (L.gallery) return L.gallery.targets[delta > 0 ? 1 : 0]
      if (level < 1 || level > L.site.n) return null
      const options = L.stairs.map((t) => t.step.targets.find((q) => q.k === level)).filter(Boolean)
      const next = L.site.floor(level)
      if (!options.length) options.push(...next.stairs)
      const via = this.nearest(options)
      if (via) return via
      // The top storey of a wing may be reached solely by a bridge.
      const byBridge = this.nearest(next.spans.map((span) => span.mark).filter(Boolean))
      return (
        byBridge ||
        this.nearest(next.targets.filter((t) => !t.room)) ||
        this.nearest(next.rooms.map((r) => r.target))
      )
    }
    guide(dt, yaw) {
      const { target, path } = this.goal
      let i = this.goal.i,
        p = this.feet,
        remaining = dt * 3.08
      while (i < path.length && remaining > 0) {
        const q = path[i]
        const len = Math.hypot(p.x - q.x, p.z - q.z)
        if (len <= remaining + 0.00001) {
          if (!this.grid.clear(p, q)) {
            this.cancel()
            return { yaw, pitch: -0.12, notice: '前方通道受阻，请从楼层图重新选择路线' }
          }
          p = { x: q.x, y: q.y, z: q.z }
          remaining -= len
          i++
        } else {
          const ratio = remaining / len
          const a = p.x + (q.x - p.x) * ratio,
            b = p.z + (q.z - p.z) * ratio
          const y = this.grid.trace(p, { x: a, z: b })
          if (!isFinite(y)) {
            this.cancel()
            return { yaw, pitch: -0.12, notice: '前方没有可站立的地面' }
          }
          p = { x: a, z: b, y }
          remaining = 0
        }
      }
      this.pos.set(p.x, p.y + eye, p.z)
      this.update()
      this.goal.i = i
      const done = i === path.length
      let aim = target.yaw,
        tilt = target.pitch
      if (!done) {
        const q = path[i],
          r = path[i + 1] || q
        const length = dist(q, p),
          t = clamp((1.66 - length) / Math.max(0.001, dist(q, r)), 0, 1)
        const focus = {
          x: q.x + (r.x - q.x) * t,
          z: q.z + (r.z - q.z) * t,
          y: q.y + (r.y - q.y) * t,
        }
        aim = look(p, focus)
        const rise = (focus.y - p.y) / Math.max(1, dist(p, focus))
        tilt = clamp(-0.12 + rise * 0.56, -0.52, 0.14)
      }
      const arc = Math.atan2(Math.sin(aim - yaw), Math.cos(aim - yaw))
      const result = {
        yaw: yaw + clamp(arc * (1 - Math.exp(-8 * dt)), -2.93 * dt, 2.93 * dt),
        pitch: tilt,
      }
      if (done && Math.abs(arc) < 0.048) {
        this.cancel()
        if (target.type === 'exit') {
          result.transfer = { outside: [p.x, p.z], eyeY: p.y + 1.65 }
        } else {
          this.update(target)
          result.notice = '到达 ' + this.title
        }
      }
      return result
    }
    closestSeat(loft = false) {
      let near,
        minimum = Infinity
      for (const t of this.seats)
        if (!!t.loft === loft) {
          const d = Math.hypot(
            t.x - this.pos.x,
            t.z - this.pos.z,
            (t.y - this.pos.y + (loft ? -0.15 : 1.14)) * 0.65,
          )
          if (d < minimum) {
            minimum = d
            near = t
          }
        }
      return near
    }
    nearestLoft() {
      return this.closestSeat(true)
    }
    seat(chair) {
      if (this.seated) {
        this.pos.copy(this.standing)
        this.seated = false
        this.onBunk = false
        this.focus = null
        this.smoothing = false
        this.update()
        return
      }
      const seat = chair?.loft || chair?.[0] || this.closestSeat() || this.nearestLoft()
      if (!seat || Math.hypot(seat.x - this.pos.x, seat.z - this.pos.z) > 4.8) {
        notify('靠近座位或床边再试')
        return
      }
      this.standing = this.pos.clone()
      this.seated = true
      this.onBunk = seat.loft
      this.pos.set(seat.x, seat.y + (seat.loft ? 0.75 : 0.82), seat.z)
      this.seatYaw = seat.yaw
      this.focus = vec(
        seat.x + Math.sin(seat.yaw) * 3,
        this.pos.y - 0.42,
        seat.z - Math.cos(seat.yaw) * 3,
      )
      this.smoothing = false
    }
    tap(x, y) {
      const cam = this.world.cam
      let nearest = null,
        score = 0.19
      for (const s of this.seats) {
        const p = vec(s.x, s.y + 0.06, s.z).project(cam)
        if (p.z > 1 || p.z < -1) continue
        const d = Math.hypot((p.x - x) * cam.aspect, p.y - y)
        if (d < score) {
          nearest = s
          score = d
        }
      }
      if (nearest) return nearest.loft ? { loft: nearest } : [nearest]
    }
    paint(p, q, fov, time) {
      const u = this.world.u
      u.lights.value = this.lights ? 1 : 0
      if (!this.smoothing || Math.abs(p.y - this.lastHeight) > 0.68) this.lastHeight = p.y
      const now = performance.now(),
        dt = clamp((now - (this.lastAt ?? now)) * 0.001, 0, 0.1)
      this.lastHeight += (p.y - this.lastHeight) * (1 - Math.exp(-12.4 * dt))
      this.lastAt = now
      this.smoothing = true
      this.world.draw(vec(p.x, this.lastHeight, p.z), q, fov, time, false)
    }
  }
  C.Hall = Visitor
})(window.ZhCampus, window.Campus)
