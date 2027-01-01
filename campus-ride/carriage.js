/* The live driver's view uses the tangent of the rail, independent of the
 * authored head turns and zoom used by the film. No elapsed-frame integration. */
;(() => {
  const { T, clamp, PI, mix } = Campus
  function smooth(samples, rate, sigma, cyclic = false) {
    const out = new Float64Array(samples.length),
      r = Math.ceil(3 * sigma * rate)
    const w = Array.from({ length: r + 1 }, (_, i) => Math.exp(-0.5 * (i / (sigma * rate)) ** 2))
    for (let i = 0; i < out.length; i++) {
      let x = 0,
        k = 0
      for (let j = -r; j <= r; j++) {
        const m = w[Math.abs(j)]
        const n = samples.length - 1,
          u = i + j,
          turn = cyclic ? Math.floor(u / n) : 0
        x += (samples[clamp(u - turn * n, 0, n)] + turn * (samples[n] - samples[0])) * m
        k += m
      }
      out[i] = x / k
    }
    return out
  }
  // Smooth an optional campus-facing view separately. Switching to forward
  // view must never inherit a deliberate pan from a sightseeing sequence.
  function orientation(path, key) {
    const { frames, rate } = path
    let last = 0
    const angles = frames.map(({ [key]: f }, i) => {
      let a = Math.atan2(f.x, -f.z)
      if (i) a = last + Math.atan2(Math.sin(a - last), Math.cos(a - last))
      return (last = a)
    })
    const inc = frames.map(({ [key]: f }) =>
      Math.atan2(f.y, Math.hypot(f.x, f.z)),
    )
    const slope = smooth(inc, rate, 0.21, path.closed)
    // Limit the turn in both directions before averaging. A single forward
    // pass lags by a visible angle in a hairpin and keeps turning after the exit.
    const yaw = smooth(angles, rate, 0.32, path.closed)
    const limit = (62 * PI) / (180 * rate),
      reverse = yaw.slice()
    for (let i = 1; i < yaw.length; i++) {
      const j = yaw.length - 1 - i
      yaw[i] = clamp(yaw[i], yaw[i - 1] - limit, yaw[i - 1] + limit)
      reverse[j] = clamp(reverse[j], reverse[j + 1] - limit, reverse[j + 1] + limit)
    }
    const headings = smooth(
      yaw.map((v, i) => (v + reverse[i]) * 0.5),
      rate,
      0.131,
      path.closed,
    )
    return { yaw: headings, slope }
  }
  class Carriage {
    constructor(path) {
      this.path = path
      this.multiplier = 1
      this.constant = 50
      this.fixed = false
      this.assist = false
      this.mode = 1
      this.ratio = 1
      Object.assign(this, orientation(path, 'f'))
      this.tour = path.frames[0].sight ? orientation(path, 'sight') : null
      this.euler = new T.Euler(0, 0, 0, 'YXZ')
    }
    distance(t) {
      const { frames, rate } = this.path
      const v = clamp(t * rate, 0, frames.length - 1),
        i = Math.min(Math.floor(v), frames.length - 2)
      return mix(frames[i].dist, frames[i + 1].dist, v - i)
    }
    remaining(t) {
      const a = this.assist ? this.timings(this.mode) : null
      const { duration, length, rate } = this.path
      if (!a)
        return this.fixed
          ? ((length - this.distance(t)) * 3.6) / this.constant
          : (duration - t) / this.multiplier
      const v = clamp(t * rate, 0, a.length - 1),
        i = Math.min(Math.floor(v), a.length - 2)
      return a[a.length - 1] - mix(a[i], a[i + 1], v - i)
    }
    timeAt(d) {
      const f = this.path.frames
      if (d >= this.path.length) return this.path.duration
      if (d <= 0) return 0
      let a = 0,
        b = f.length - 1
      while (b - a > 1) {
        const mid = (a + b) >> 1
        if (f[mid].dist < d) a = mid
        else b = mid
      }
      const s = clamp((d - f[a].dist) / Math.max(0.000001, f[b].dist - f[a].dist), 0, 1)
      return (a + s) / this.path.rate
    }
    timings(mode) {
      // Convert distance and heading samples to one time axis. Extending ride time
      // before a high-curvature part keeps the eyes and the track synchronized.
      const { frames: f, rate } = this.path,
        n = f.length - 1
      const key = (this.fixed ? 'kmh' + this.constant : 'x' + this.multiplier) + '/' + mode
      if (this.timingKey === key) return this.times
      this.timingKey = key
      const { yaw, slope } = mode === 3 && this.tour ? this.tour : this
      const limit = (65 * PI) / 180
      const base = new Float64Array(n),
        minimum = new Float64Array(n),
        factor = new Float64Array(n)
      let slow = false
      for (let i = 0; i < n; i++) {
        const a = f[i],
          b = f[i + 1]
        const turn =
          mode === 0
            ? a.q.angleTo(b.q)
            : Math.hypot(
                yaw[i + 1] - yaw[i],
                (slope[i + 1] - slope[i]) * (mode === 2 ? 1 : 0.825),
              )
        const step = this.fixed
          ? (Math.max(0, b.dist - a.dist) * 3.6) / this.constant
          : 1 / (rate * this.multiplier)
        const needed = turn / limit
        base[i] = step
        minimum[i] = needed
        const fraction = needed > step && step > 0 ? step / needed : 1
        factor[i] = fraction * fraction
        if (needed > step + 1e-7) slow = true
      }
      if (!slow) {
        this.times = null
        return null
      }
      // Work in squared speed, looking both forward (braking) and back
      // (re-acceleration). The envelope is independent of screen frame rate.
      for (let i = n - 2; i >= 0; i--)
        factor[i] = Math.min(factor[i], factor[i + 1] + 0.47 * (base[i] + base[i + 1]))
      for (let i = 1; i < n; i++)
        factor[i] = Math.min(factor[i], factor[i - 1] + 0.34 * (base[i] + base[i - 1]))
      this.times = new Float64Array(n + 1)
      for (let i = 0; i < n; i++) {
        const seconds = Math.max(minimum[i], base[i] / Math.sqrt(Math.max(1e-11, factor[i])))
        this.times[i + 1] = this.times[i] + seconds
      }
      return this.times
    }
    step(t, dt) {
      if (!dt) return t
      this.ratio = 1
      const { rate, frames: f, duration } = this.path
      const k = clamp(t * rate, 0, f.length - 1),
        i = Math.min(Math.floor(k), f.length - 2)
      const times = this.assist ? this.timings(this.mode) : null
      if (!times) {
        if (!this.fixed) return t + dt * this.multiplier
        return this.timeAt(mix(f[i].dist, f[i + 1].dist, k - i) + (dt * this.constant) / 3.6)
      }
      const target = mix(times[i], times[i + 1], k - i) + dt
      let a = i,
        b = times.length - 1
      if (target >= times[b]) return duration
      while (b - a > 1) {
        const mid = (a + b) >> 1
        if (times[mid] <= target) a = mid
        else b = mid
      }
      const u = (target - times[a]) / (times[b] - times[a])
      const used = this.fixed
        ? ((mix(f[a].dist, f[b].dist, u) - mix(f[i].dist, f[i + 1].dist, k - i)) * 3.6) /
          this.constant
        : ((a + u) / rate - t) / this.multiplier
      this.ratio = clamp(used / dt, 0, 1)
      return (a + u) / rate
    }
    kph(speed) {
      const raw = this.fixed ? this.constant : speed * 3.6 * this.multiplier
      return Math.round(raw * this.ratio)
    }
    pose(t, mode) {
      const f = this.path.get(t)
      if (mode === 0) return f
      const k = clamp(t * this.path.rate, 0, this.yaw.length - 1)
      const i = Math.min(Math.floor(k), this.yaw.length - 2)
      const at = (a) => mix(a[i], a[i + 1], k - i)
      const { yaw, slope } = mode === 3 && this.tour ? this.tour : this
      const pitch = at(slope)
      const lean = mode === 2 ? pitch : pitch * 0.825
      f.q.setFromEuler(this.euler.set(lean, -at(yaw), 0, 'YXZ'))
      f.fov = 0.925
      return f
    }
  }
  function rideControls(car, draw, stop, stepOff) {
    const { $, main, icon, state, toast } = TourUI
    const panel = document.createElement('section')
    panel.id = 'drive'
    panel.className = 'glass'
    panel.hidden = true
    panel.setAttribute('aria-label', '控制过山车')
    panel.innerHTML =
      '<div class="drive-line"><b>行驶速度</b><button id="drive-route" aria-label="选择过山车线路" aria-haspopup="dialog"></button><button id="dismiss-drive" aria-label="收起速度设置">' +
      icon('close') +
      '</button></div>' +
      '<div class="drive-switch"><button id="natural">随坡变速</button><button id="constant">固定时速</button></div>' +
      '<div class="drive-adjust"><button id="slower" aria-label="减速">−</button><label><b id="speed-text"></b><input type="range" id="speed" aria-label="速度"></label><button id="faster" aria-label="加速">＋</button></div>' +
      '<label class="drive-line">乘车视角<select id="camera-mode" aria-label="选择乘车视角"></select></label>' +
      '<div class="drive-switch service-row"><button id="repeat" title="切换单圈或循环 (N)">循环行驶</button><button id="hop" title="停下并就地步行 (Shift + G)">就地下车</button></div>' +
      '<div class="drive-line"><button id="assist" aria-label="弯道缓速" title="进弯前减速，出弯后恢复。关闭后严格按设定行驶。">弯道缓速</button><button id="park">' +
      icon('stop') +
      '结束乘车</button></div>'
    main.append(panel)
    const speed = $('speed'),
      button = $('rate'),
      camera = $('camera-mode')
    button.setAttribute('aria-controls', panel.id)
    button.setAttribute('aria-expanded', false)
    button.setAttribute('aria-label', '行驶速度与视角')
    button.title = '行驶速度、视角与结束乘车'
    const pref = $('settings').querySelector('[data-pref="comfort"]')
    const limitPref = $('settings').querySelector('[data-pref="curve"]')
    const repeatPref = $('settings').querySelector('[data-pref="repeat"]')
    $('repeat').onclick = () => {
      repeatPref.value = state.repeat ? 0 : 1
      repeatPref.dispatchEvent(new Event('input', { bubbles: true }))
      toast(
        state.repeat
          ? CampusLine.enabled()
            ? '跨校区循环　·　下一校区 ' + CampusLine.next
            : '循环行驶　·　到起点后继续下一圈'
          : '单圈行驶　·　回到起点后停车',
        1600,
      )
    }
    $('hop').onclick = () => {
      hide()
      stepOff()
    }
    $('assist').onclick = () => {
      limitPref.value = state.curve ? 0 : 1
      limitPref.dispatchEvent(new Event('input', { bubbles: true }))
      toast(state.curve ? '进弯前减速，出弯后恢复' : '按设定行驶　·　高速过弯可能转头较快', 2100)
    }
    camera.innerHTML = pref.innerHTML
    camera.oninput = () => {
      pref.value = camera.value
      pref.dispatchEvent(new Event('input', { bubbles: true }))
    }
    function refresh() {
      speed.min = car.fixed ? 5 : 25
      speed.max = car.fixed ? 160 : 200
      speed.step = 5
      speed.value = car.fixed ? car.constant : Math.round(car.multiplier * 100)
      const s = car.fixed ? car.constant + ' km/h' : car.multiplier + '×'
      button.textContent = car.fixed ? car.constant + ' km/h' : '速度 ' + s
      $('speed-text').textContent = s
      speed.setAttribute('aria-valuetext', s)
      $('natural').setAttribute('aria-pressed', !car.fixed)
      $('constant').setAttribute('aria-pressed', car.fixed)
      $('slower').disabled = +speed.value <= +speed.min
      $('faster').disabled = +speed.value >= +speed.max
      camera.value = state.comfort
      car.mode = state.comfort
      car.assist = !!state.curve
      $('repeat').setAttribute('aria-pressed', !!state.repeat)
      $('repeat').textContent = state.repeat ? '循环行驶' : '单圈行驶'
      $('assist').setAttribute('aria-pressed', car.assist)
      $('assist').textContent = '弯道缓速 ' + (car.assist ? '开' : '关')
      $('constant').textContent = car.assist ? '目标时速' : '固定时速'
    }
    function set(v) {
      if (car.fixed) car.constant = clamp(v, 5, 160)
      else car.multiplier = clamp(Math.round(v), 25, 200) / 100
      refresh()
      draw()
    }
    function adjust(d) {
      set(Number(speed.value) + d * (car.fixed ? 5 : 10))
      if (panel.hidden) toast('行驶速度　' + $('speed-text').textContent, 900)
    }
    function hide() {
      if (panel.hidden) return
      panel.hidden = true
      button.setAttribute('aria-expanded', false)
      $('view').focus({ preventScroll: true })
    }
    function open() {
      if (!panel.hidden) {
        hide()
        return
      }
      refresh()
      panel.hidden = false
      button.setAttribute('aria-expanded', true)
    }
    $('park').onclick = () => {
      hide()
      stop()
    }
    $('dismiss-drive').onclick = hide
    $('slower').onclick = () => adjust(-1)
    $('faster').onclick = () => adjust(1)
    $('natural').onclick = () => {
      car.fixed = false
      refresh()
      draw()
    }
    $('constant').onclick = () => {
      car.fixed = true
      refresh()
      draw()
    }
    speed.oninput = () => set(+speed.value)
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (!panel.contains(e.target) && !button.contains(e.target)) hide()
      },
      true,
    )
    main.addEventListener('preference', refresh)
    refresh()
    return { adjust, open, hide, panel }
  }
  Object.assign(Campus, { Carriage, rideControls })
})()
