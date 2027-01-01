/* Inspect a horizontal cut through the same model used for walking.
 * Render off-screen to avoid changing the player's camera, shadows or HUD.
 */
;((Z, C) => {
  const { T, vec } = C
  const frame = document.createElement('canvas')
  function envelope(L, span) {
    let x = Infinity,
      z = Infinity,
      u = -Infinity,
      v = -Infinity
    function take(a, b, w = 0, d = 0) {
      x = Math.min(x, a - w)
      z = Math.min(z, b - d)
      u = Math.max(u, a + w)
      v = Math.max(v, b + d)
    }
    if (span) {
      for (const p of span.lines.flat()) take(p.x, p.z, 2.8, 2.8)
    } else {
      for (const box of L.boxes) {
        if (box.mark?.type === 'bridge') continue
        take(box.x, box.z, box.rx, box.rz)
      }
      for (const t of L.targets) if (t.type !== 'bridge') take(t.x, t.z, 2, 2)
    }
    if (!isFinite(x)) return envelope(L.site.levels[0])
    return [x - 0.42, z - 0.42, u + 0.42, v + 0.42]
  }
  class Section {
    constructor(world, canvas) {
      this.w = world
      this.canvas = canvas
      this.context = canvas.getContext('2d')
      this.angle = 0
      this.zoom = 1
      this.top = false
      this.pins = []
      this.output = new T.WebGLRenderTarget(16, 16, { depthBuffer: true, samples: 2 })
      this.colour = new T.Color()
    }
    centreOnSelection() {
      this.focus = null
    }
    reset() {
      this.zoom = 1
      this.focus = null
    }
    shift(dx, dz) {
      if (!this.focus || !this.view) return
      const { c, s, dy, units, x, z, u, v } = this.view
      const X = dx * units,
        Z = (dz * units) / dy
      this.focus.x = C.clamp(this.focus.x - X * c - Z * s, x, u)
      this.focus.z = C.clamp(this.focus.z + X * s - Z * c, z, v)
    }
    pointAt(x, y, L, book, origin) {
      if (!this.view) return
      const { cam, extent } = this.view,
        r = this.canvas.getBoundingClientRect()
      const a = ((x - r.left) * 2) / r.width - 1,
        b = 1 - ((y - r.top) * 2) / r.height
      const start = vec(a, b, -1).unproject(cam),
        dir = vec(0, 0, -1).applyQuaternion(cam.quaternion)
      if (dir.y > -0.3) return
      const ground = start.addScaledVector(dir, (L.y - start.y) / dir.y)
      if (
        ground.x < extent[0] ||
        ground.x > extent[2] ||
        ground.z < extent[1] ||
        ground.z > extent[3]
      )
        return
      const t = book.grid.match(ground, 1, 0.78, 29)
      if (!t || book.network.area(t) !== book.network.main) return
      // The selected storey can be directly above a courtyard or another wing.
      const zone = book.locate(t, 0.18, L)
      if (!zone || zone.owner !== L || zone.mark?.span) return
      const room = zone.mark?.room
      const yaw =
        origin && Z.dist(origin, t) > 0.3 ? Z.look(origin, t) : (room?.target.yaw ?? this.angle)
      return {
        ...t,
        yaw,
        pitch: -0.137,
        type: 'spot',
        name: room ? room.code + ' 室内选点' : '楼层选点',
        owner: L,
        site: L.site,
        k: L.k,
        available: true,
        room,
      }
    }
    render(L, goal, here, path = null) {
      const span = goal?.span
      const w = this.w,
        gl = w.gl,
        render = this.output,
        U = w.u
      const rect = this.canvas.getBoundingClientRect()
      if (rect.width < 4 || rect.height < 4) return
      const density = Math.min(2, Math.max(1.25, devicePixelRatio)),
        width = Math.floor(rect.width * density),
        height = Math.floor(rect.height * density),
        aspect = width / height
      this.canvas.width = width
      this.canvas.height = height
      render.setSize(width, height)
      const [x, z, u, v] = envelope(L, span)
      const h = L.y
      const centre = vec((x + u) * 0.5, h + 0.5, (z + v) * 0.5)
      if (!this.focus) {
        if (this.zoom > 1 && goal && !span)
          centre.lerp(vec(goal.x, h + 0.5, goal.z), Math.min(0.92, this.zoom - 0.75))
        this.focus = centre.clone()
      } else centre.copy(this.focus)
      const s = Math.sin(this.angle),
        c = Math.cos(this.angle)
      const dy = this.top ? 1 : 0.803,
        ds = this.top ? 0.0004 : 0.596
      const high = Math.min(3.43, L.site.pitch * 0.66)
      const bboxX = (u - x) * Math.abs(c) + (v - z) * Math.abs(s)
      const bboxY = ((v - z) * Math.abs(c) + (u - x) * Math.abs(s)) * dy + high * ds
      const half = (0.587 * Math.max(6, bboxY, bboxX / aspect)) / this.zoom
      const cam = new T.OrthographicCamera(-half * aspect, half * aspect, half, -half, 0.01, 620)
      cam.position.set(centre.x + 240 * ds * s, centre.y + 240 * dy, centre.z + 240 * ds * c)
      cam.lookAt(centre)
      cam.updateMatrixWorld(true)
      this.view = {
        cam,
        c,
        s,
        dy,
        units: (2 * half) / rect.height,
        x,
        z,
        u,
        v,
        extent: [x, z, u, v],
      }
      const project = (p) => {
        const a = vec(p.x, p.y + 0.18, p.z).project(cam)
        return [(width * (1 + a.x)) / 2, (height * (1 - a.y)) / 2]
      }
      const buf = new Uint8Array(width * height * 4)
      const prev = gl.getRenderTarget(),
        alpha = gl.getClearAlpha(),
        sky = w.sky.visible
      gl.getClearColor(this.colour)
      const prevPass = U.pass.value,
        section = w.section
      const altitudes = span?.lines.flat().map((p) => p.y) ?? [h]
      const left = Math.min(...altitudes) - 0.19,
        right = Math.max(...altitudes) + high
      w.section = {
        test(m) {
          const d = m.userData
          if (d.tree || d.tag?.includes('植被') || d.tag?.includes('校园与道路')) return false
          if (
            d.osm &&
            !span &&
            Number(d.osm) !== Number(L.site.osm) &&
            Z.buildings.some((b) => b[2] === Number(d.osm)) &&
            ![940, 901, 902, 2191].includes(L.site.id)
          )
            return false
          return true
        },
        contains(p, r) {
          return (
            p.x >= x - r &&
            p.x <= u + r &&
            p.z >= z - r &&
            p.z <= v + r &&
            p.y >= left - r &&
            p.y <= right + r
          )
        },
      }
      try {
        w.sky.visible = false
        U.pass.value = 0
        U.slab.value = 1
        U.altitude.value.set(left, right)
        U.extent.value.set(x, z, u, v)
        gl.setRenderTarget(render)
        gl.setClearColor(0x000000, 0)
        gl.clear()
        w.visible(cam, 0, 1800, false)
        gl.render(w.scene, cam)
        gl.readRenderTargetPixels(render, 0, 0, width, height, buf)
      } finally {
        gl.setRenderTarget(prev)
        gl.setClearColor(this.colour, alpha)
        w.sky.visible = sky
        w.section = section
        U.slab.value = 0
        U.pass.value = prevPass
        w.visible(w.cam, 0, 1800, false)
      }
      const ctx = this.context
      frame.width = width
      frame.height = height
      frame
        .getContext('2d')
        .putImageData(new ImageData(new Uint8ClampedArray(buf.buffer), width, height), 0, 0)
      ctx.save()
      ctx.translate(0, height)
      ctx.scale(1, -1)
      ctx.shadowColor = '#05252678'
      ctx.shadowBlur = 10 * density
      ctx.shadowOffsetY = 3 * density
      ctx.drawImage(frame, 0, 0)
      ctx.restore()
      if (span || goal?.passage) {
        ctx.strokeStyle = '#ffe092'
        ctx.lineWidth = 3 * density
        ctx.lineJoin = 'round'
        ctx.lineCap = 'round'
        ctx.shadowBlur = 4
        ctx.shadowColor = '#17483f'
        for (const line of span?.lines || [goal.passage]) {
          ctx.beginPath()
          for (const [i, p] of line.entries()) {
            const pos = project(p)
            if (!i) ctx.moveTo(...pos)
            else ctx.lineTo(...pos)
          }
          ctx.stroke()
        }
        ctx.shadowBlur = 0
      }
      if (path?.length && !span) {
        ctx.save()
        ctx.lineJoin = 'round'
        ctx.lineCap = 'round'
        ctx.beginPath()
        // Retain the part of the route on this storey, clipped to its footprint.
        for (let j = 1; j < path.length; j++) {
          const a = path[j - 1],
            b = path[j]
          if (Math.abs(a.y - h) > 1.28 || Math.abs(b.y - h) > 1.28) continue
          if (
            (a.x < x && b.x < x) ||
            (a.x > u && b.x > u) ||
            (a.z < z && b.z < z) ||
            (a.z > v && b.z > v)
          )
            continue
          ctx.moveTo(...project(a))
          ctx.lineTo(...project(b))
        }
        ctx.lineWidth = 4.7 * density
        ctx.strokeStyle = '#143834da'
        ctx.stroke()
        ctx.lineWidth = 2.5 * density
        ctx.strokeStyle = '#ffdf86'
        ctx.stroke()
        ctx.restore()
      }
      this.pins = []
      const marker = (p, color, text, priority) => {
        const [a, b] = project(p)
        if (a < 0 || a > width || b < 0 || b > height) return
        const radius = (priority ? 12.8 : 9) * density
        if (p !== here) this.pins.push({ a, b, point: p, radius })
        ctx.beginPath()
        ctx.arc(a, b, radius, 0, Math.PI * 2)
        ctx.fillStyle = color
        ctx.fill()
        ctx.lineWidth = density * 1.6
        ctx.strokeStyle = '#f8fcf2'
        ctx.stroke()
        if (text) {
          ctx.fillStyle = priority ? '#123e38' : '#ffffff'
          ctx.font = 'bold ' + density * (priority ? 12 : 9.7) + 'px system-ui'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(text, a, b, radius * 1.67)
        }
      }
      if (!span)
        for (const p of L.targets) {
          if (p === goal || !p.available) continue
          if (p.room)
            marker({ ...p, x: p.room.centre.x, z: p.room.centre.z }, '#155f57', p.number, false)
          else if (p.type === 'stair') marker(p, '#7e5134', '梯', false)
          else if (p.type === 'gate') marker(p, '#356188', '门', false)
        }
      if (
        here &&
        Math.abs(here.y - h) < 0.89 &&
        !span &&
        here.x >= x &&
        here.x <= u &&
        here.z >= z &&
        here.z <= v &&
        (!goal || Z.dist(here, goal) > 0.68)
      )
        marker(here, '#bd4634', '我', false)
      if (goal)
        marker(
          goal,
          '#ffdf86',
          goal.number ||
            { stair: '梯', gate: '门', bridge: '廊', passage: '道', spot: '点' }[goal.type] ||
            '去',
          true,
        )
    }
    pick(x, y) {
      const r = this.canvas.getBoundingClientRect()
      const dx = ((x - r.left) / r.width) * this.canvas.width,
        dy = ((y - r.top) / r.height) * this.canvas.height
      let nearest = Infinity,
        chosen
      for (const p of this.pins) {
        const d = Math.hypot(p.a - dx, p.b - dy)
        if (d < p.radius * 1.67 && d <= nearest) {
          nearest = d
          chosen = p.point
        }
      }
      return chosen?.type === 'spot' ? chosen : chosen?.room?.target || chosen
    }
    close() {
      this.view = null
      this.focus = null
      this.output.dispose()
      frame.width = frame.height = 1
    }
  }
  Z.Section = Section
})(window.ZhCampus, window.Campus)
