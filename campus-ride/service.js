/* Frame-independent operation of a closed tour. The driver handles the
 * nonuniform relationship between route time and distance. This layer only
 * chooses a station, limits speed for the approach and handles lap changes. */
;(() => {
  class TourMotion {
    constructor(driver, chapters) {
      this.driver = driver
      this.path = driver.path
      this.stops = chapters.map(([name, t], index) => ({ index, name, t, d: driver.distance(t) }))
      this.reset()
    }
    reset() {
      this.lap = 1
      this.atStation = false
      this.speed = 0
      this.departure = 0
      this.pending = null
      this.landed = null
    }
    start() {
      this.speed = 0
      this.departure = 1.25
    }
    cancel() {
      // Ease back into line speed if a passenger changes their mind.
      if (this.pending?.braking) this.departure = 1.15 * (1 - this.pending.scale)
      this.landed = null
      this.pending = null
    }
    request(t, loop = true, parked = false) {
      const { driver, path, stops } = this
      const d = driver.distance(t)
      const interval = Math.min(0.15, Math.max(0, path.duration - t))
      const v = this.speed || (interval > 1e-6 ? (driver.distance(t + interval) - d) / interval : 0)
      // If already inside a station, let a waiting passenger step onto it.
      if (parked) {
        const here = stops.find(
          (s) => Math.abs(s.d - d) < 1.6 || (s.index === 0 && path.length - d < 1.6),
        )
        if (here) return { here }
      }
      // The seam is just another platform. If the car cannot brake there,
      // reserve the first reachable stop in the next lap, even if the gap
      // to the first station is itself shorter than the stopping distance.
      const minimum = Math.max(1.8, v * 0.61)
      let stop = stops.find((s) => s.d - d >= minimum)
      if (!stop && loop) stop = stops.find((s) => path.length - d + s.d >= minimum)
      if (!stop) stop = stops[0]
      let ahead = stop.d - d
      if (ahead <= 0) ahead += path.length
      if (!loop && stop.d <= d) stop = { ...stops[0], d: path.length, t: path.duration }
      this.pending = { ...stop, ahead, braking: false, scale: 1, max: Infinity, hold: 0 }
      if (parked) this.start()
      return this.pending
    }
    advance(t, dt, loop) {
      if (dt <= 0) return t
      const { driver, path, pending: stop } = this
      if (stop?.hold) {
        stop.hold -= dt
        if (stop.hold <= 0) {
          this.landed = stop
          this.pending = null
        }
        return t
      }
      // Split the time step at the lap boundary. In particular, a target
      // speed must not lose the unspent fraction of the final frame.
      let travel = dt
      if (this.departure > 0) {
        const a = this.departure
        this.departure = Math.max(0, a - dt)
        travel -= (a * a - this.departure * this.departure) / 2.5
      }
      const d = driver.distance(t)
      // A passenger can switch to single-lap operation after reserving a
      // platform beyond the finish. Never teleport from the end to its time.
      if (stop && !loop && stop.d < d - 0.001) {
        Object.assign(stop, this.stops[0], {
          d: path.length,
          t: path.duration,
          ahead: path.length - d,
        })
      }
      let next = driver.step(t, travel)
      let distance = driver.distance(Math.min(path.duration, next)) - d
      if (next >= path.duration && loop) {
        const spare = Math.max(0, travel - driver.remaining(t))
        next = driver.step(0, spare)
        distance = path.length - d + driver.distance(next)
      }
      if (stop) {
        const normal = distance / dt
        // Solve the last part using s = vt - 1/2 at². The cap never
        // increases on approach, even when the underlying track descends.
        if (!stop.braking && stop.ahead <= Math.max(0.22, normal * 1.8)) {
          stop.braking = true
          stop.max = normal
        }
        if (stop.braking) {
          const v = Math.min(stop.max, normal)
          const a = (v * v) / (2 * Math.max(0.00001, stop.ahead))
          const end = Math.max(0, v - a * dt)
          distance = end === 0 ? stop.ahead : Math.min(stop.ahead, 0.5 * (v + end) * dt)
          stop.max = end
          stop.scale = normal ? end / normal : 0
          const nextD = d + distance
          next = driver.timeAt(nextD >= path.length && loop ? nextD - path.length : nextD)
        }
        stop.ahead = Math.max(0, stop.ahead - distance)
        if (stop.ahead < 0.012 || (!loop && next >= path.duration)) {
          next = stop.t
          stop.hold = 0.55
          stop.ahead = 0
          stop.braking = true
        }
      }
      this.speed = stop?.hold ? 0 : Math.max(0, distance / dt)
      if (next < t - 1e-5) this.lap++
      return Math.min(path.duration, next)
    }
  }
  window.TourMotion = TourMotion
})()
