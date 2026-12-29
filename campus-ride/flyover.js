/* Curated virtual drone itineraries. Each shot uses a walking destination,
 * view bearing in degrees, horizontal range, altitude and optional focus.
 * Shared with the offline guide. No images, network or WebGL needed here. */
;(() => {
  const itineraries = {
    s: {
      name: '沙河 · 银杏与红跑道',
      brief: '从主楼广场起飞，越过馆后花园，在北区转向银杏林。',
      shots: [
        [1, 8, 108, 82, [76, 11, 190]],
        [0, 17, 49, 31, [103, 4, 276]],
        [2, -44, 94, 85, [-116, 12, 226]],
        [24, 37, 38, 35, [-131, 4, 246]],
        [4, -39, 121, 108, [-431, 12, 151]],
        [5, 1, 106, 103, [-259, 10, 66]],
        [25, 21, 89, 86],
        [6, 37, 125, 125, [-199, 2, -69]],
        [46, 7, 39, 46, [-190, 2, -262]],
        [8, 12, 83, 76, [-162, 11, -300]],
        [26, 62, 82, 77, [56, 8, -171]],
        [15, 5, 86, 83, [174, 11, -67]],
        [17, 21, 94, 92, [236, 14, 133]],
        [12, -21, 79, 82],
      ],
    },
    p: {
      name: '紫金港 · 双湖巡航',
      brief: '从海纳苑草坪飞向西区艺博馆，绕过北教学区，到启真湖找码头与水鸟。',
      shots: [
        [8, 176, 122, 109],
        [9, 119, 118, 96],
        [112, 65, 116, 43, [-477, 5, 427]],
        [109, 65, 66, 46, [-528, 8, 492]],
        [4, -30, 142, 86, [-799, 11, 546]],
        [5, 7, 128, 130, [-838, 10, 431]],
        [11, -21, 153, 154, [-682, 12, -282]],
        [13, 7, 129, 147, [-274, 14, -273]],
        [34, 45, 108, 126],
        [36, 62, 145, 143],
        [19, 109, 117, 138],
        [106, 146, 70, 76],
        [107, 180, 92, 92],
        [23, 223, 110, 91],
        [49, 310, 145, 41, [820, 26, -107]],
        [114, 257, 116, 104, [1036, 14, -109]],
        [115, 166, 49, 65, [1043, 5, -98]],
        [101, 173, 97, 79, [916, 5, 95]],
        [108, 157, 68, 72],
        [102, 11, 103, 91, [916, 5, 330]],
        [26, 343, 109, 99, [842, 12, 487]],
        [32, 186, 141, 138],
      ],
    },
    y: {
      name: '玉泉 · 山麓与老楼',
      brief: '从碧玉池看老楼屋顶，沿山麓飞到曹光彪东楼和周亦卿楼，再往北看学生生活区。',
      shots: [
        [0, -70, 102, 87],
        [2, -33, 105, 84, [207, 11, 207]],
        [26, -24, 91, 75, [118, 18, 158]],
        [13, -28, 89, 72, [-15, 11, 112]],
        [31, -51, 65, 65],
        [4, -60, 97, 85, [-142, 12, 133]],
        [5, -56, 24, 30],
        [27, 2, 94, 89, [-139, 12, 11]],
        [6, 31, 136, 126],
        [8, -64, 146, 128, [-300, 7, 367]],
        [9, 18, 115, 103, [-168, 9, 399]],
        [72, -34, 94, 88, [70, 13, 597]],
        [74, -156.5, 56, 33],
        [71, -58, 91, 82, [19, 11, 431]],
        [36, 38, 86, 78, [-63, 12, 238]],
        [12, 5, 94, 87, [25, 17, 286]],
        [25, -23, 97, 86, [170, 14, 311]],
        [14, -19, 107, 99, [176, 9, -115]],
        [33, 6, 104, 91],
        [70, -73, 19, 28, [245.3, 1.6, -209.3]],
        [17, 102, 118, 98, [288, 10, -457]],
        [18, 143, 90, 71, [373, 9, -233]],
        [23, 222, 120, 121],
        [24, 291, 108, 98, [320, 12, 229]],
      ],
    },
  }
  const rad = Math.PI / 180
  const delta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
  const lerp = (a, b, t) => a + (b - a) * t
  const clip = (v, lo, hi) => Math.max(lo, Math.min(v, hi))
  const span = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
  const ease = (t) => t * t * (3 - 2 * t)
  const target = (place, extra) => extra || place[8] || [place[4], place[7] || 3.5, place[5]]
  // Use two camera positions per landmark. The short arc reveals depth without
  // a fixed spinning camera. The next leg can start on either side of north.
  function frame(p, angle, range, height, bounds, floor) {
    const [l, n, r, b] = bounds
    const x = clip(p.x - Math.sin(angle) * range, l + 4, r - 4)
    const z = clip(p.z + Math.cos(angle) * range, n + 4, b - 4)
    const y = Math.max(height, floor(x, z) + 9)
    return {
      x,
      y,
      z,
      yaw: Math.atan2(p.x - x, z - p.z),
      pitch: Math.atan2(p.y - y, Math.hypot(x - p.x, z - p.z)),
    }
  }
  function route(site, floor = () => 0, bounds = site.range) {
    const data = itineraries[site.key]
    if (!data) return []
    const places = site.chapters.concat(site.places || [])
    return data.shots.map(([index, degrees, range, height, extra], number) => {
      const place = places[index]
      const [x, y, z] = target(place, extra)
      const center = { x, y, z }
      const angle = degrees * rad
      const before = frame(center, angle - 0.186, range * 1.035, height + 2, bounds, floor)
      const after = frame(center, angle + 0.186, range * 0.962, height - 2, bounds, floor)
      return { index, number, center, before, after, name: place[0] }
    })
  }
  // While flying between locations, measure the entire roof profile. Blend
  // the necessary climb back into the approach so a tower cannot kick the
  // camera vertically. The normal manual-flight floor remains the lower limit.
  function leg(a, b, floor) {
    const distance = Math.hypot(b.x - a.x, b.z - a.z)
    const count = Math.max(3, Math.ceil(distance / 2.3))
    const path = new Float32Array(count + 1),
      drop = (distance / count) * 0.32
    const rise = Math.min(31, distance * 0.065)
    for (let i = 0; i <= count; i++) {
      const t = i / count
      const sky = lerp(a.y, b.y, t) + rise * Math.sin(Math.PI * t)
      const low = floor(lerp(a.x, b.x, t), lerp(a.z, b.z, t)) + 6
      path[i] = Math.max(low, sky)
    }
    for (let i = count - 1; i > 0; i--) path[i] = Math.max(path[i], path[i + 1] - drop)
    for (let i = 1; i < count; i++) path[i] = Math.max(path[i], path[i - 1] - drop)
    return path
  }
  class Tour {
    constructor(site, aircraft) {
      this.info = itineraries[site.key]
      this.air = aircraft
      this.floor = (x, z) => aircraft.floor(x, z)
      this.points = route(site, this.floor, aircraft.bounds)
      this.active = this.playing = false
      this.clock = 0
    }
    nearest(origin = this.air.position) {
      const result = this.points.reduce((best, p) =>
        span(p.before, origin) < span(best.before, origin) ? p : best,
      )
      return result.number
    }
    start(yaw, pitch, stop) {
      const air = this.air
      const direct = Number.isInteger(stop)
      const i = direct ? this.points.findIndex((p) => p.index === stop) : this.nearest()
      const shot = this.points[Math.max(0, i)]
      air.free()
      air.stop()
      this.active = this.playing = air.motion = true
      this.laps = 0
      this.clock = 0
      this.first = shot.number
      if (direct) {
        air.position.set(shot.before.x, shot.before.y, shot.before.z)
        yaw = shot.before.yaw
        pitch = shot.before.pitch
      }
      this.yaw = yaw
      this.pitch = pitch
      this.plan(shot, direct)
      this.update(0, false)
    }
    toggle(yaw, pitch) {
      if (!this.active) this.start(yaw, pitch)
      else {
        this.playing = !this.playing
        this.air.motion = this.playing
        this.air.stop()
      }
    }
    stop() {
      if (!this.active) return
      this.active = this.playing = false
      this.air.v.set(0, 0, 0)
      this.heights = null
    }
    plan(shot, pass) {
      const air = this.air
      const { x, y, z } = air.position
      const a = (this.from = { x, y, z, yaw: this.yaw, pitch: this.pitch })
      const b = (this.to = pass ? shot.after : shot.before)
      this.shot = shot
      this.pass = pass
      this.at = 0
      this.heights = leg(a, b, this.floor)
      this.turn = delta(a.yaw, b.yaw)
      this.seconds = pass
        ? 4.8
        : Math.max(
            3.3,
            (span(a, b) * 1.5) / 49,
            (Math.abs(this.turn) * 1.5) / 0.39,
            (Math.abs(a.pitch - b.pitch) * 1.5) / 0.24,
            (Math.abs(y - b.y) * 1.5) / 20,
          )
      // A low manual hover can start next to a tall building. Rise in place
      // before following the profile, preserving the starting eye exactly.
      this.lift = Math.max(0, this.heights[0] - y, this.heights[1] - y - 2)
      this.wait = this.lift > 0.05 ? (this.lift * 1.5) / 18 : 0
      this.heights[0] = y + this.lift
      this.heights[this.heights.length - 1] = b.y
      if (this.heights.length > 2 && this.heights.at(-2) > b.y + 2) {
        this.down = this.heights.at(-2) - b.y
        this.heights[this.heights.length - 1] = b.y + this.down
      } else this.down = 0
      this.total = this.seconds + this.wait + (this.down * 1.5) / 18
      if (pass || !air.subject) air.subject = shot
    }
    update(dt, fast) {
      const air = this.air,
        p = air.position,
        v = air.v
      if (!this.playing) {
        v.set(0, 0, 0)
        air.motion = false
        return
      }
      const move = dt * (fast ? 1.75 : 1)
      this.at = Math.min(this.total, this.at + move)
      this.clock += move
      const a = this.from,
        b = this.to
      const k = ease(clip((this.at - this.wait) / this.seconds, 0, 1))
      const x = lerp(a.x, b.x, k),
        z = lerp(a.z, b.z, k)
      const top = this.heights.length - 1,
        u = k * top,
        j = Math.min(Math.floor(u), top - 1)
      let height = lerp(this.heights[j], this.heights[j + 1], u - j)
      if (this.at < this.wait) height = a.y + this.lift * ease(this.at / this.wait)
      if (this.down && this.at > this.wait + this.seconds)
        height = b.y + this.down * ease((this.total - this.at) / ((this.down * 1.5) / 18))
      air.hover = this.floor(x, z)
      const y = Math.max(air.hover, height)
      if (dt > 0) v.set((x - p.x) / dt, 0, (z - p.z) / dt)
      p.set(x, y, z)
      air.target = y
      air.distance = Math.hypot(air.home.x - x, air.home.z - z)
      this.yaw = a.yaw + this.turn * k
      this.pitch = lerp(a.pitch, b.pitch, k)
      if (k > 0.5) air.subject = this.shot
      if (this.at >= this.total) {
        const i = (this.shot.number + 1) % this.points.length
        if (this.pass && i === this.first) this.laps++
        if (this.pass) this.plan(this.points[i], false)
        else this.plan(this.shot, true)
      }
    }
    draw(ctx, scale) {
      if (!this.active) return
      ctx.save()
      ctx.beginPath()
      for (const p of this.points) {
        ctx.lineTo(p.before.x, p.before.z)
        ctx.lineTo(p.after.x, p.after.z)
      }
      ctx.closePath()
      ctx.lineWidth = 4.6 / scale
      ctx.strokeStyle = '#213f53'
      ctx.stroke()
      ctx.lineWidth = 2.6 / scale
      ctx.strokeStyle = '#5ce9ff'
      ctx.setLineDash([8 / scale, 4 / scale])
      ctx.stroke()
      ctx.restore()
    }
  }
  globalThis.CampusFlyover = { itineraries, route, Tour }
})()
