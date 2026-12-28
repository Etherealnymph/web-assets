/* A plan and a moving compass from the same topography used for walking. */
window.campusMap = ({ site, field, path, current, walk, ride, launch, air, visit, guide }) => {
  const { canvas, clamp, TAU } = Campus
  const { $, icon, clock, atlas, closeButton } = TourUI
  const [left, north, right, south] = site.range,
    chapters = site.chapters
  let centerX, centerZ, scale, zoom, selected, point, base, chosen, mode
  let width,
    height,
    prev,
    points = []
  const route = new Path2D()
  for (let i = 0; i < path.frames.length; i += 4) {
    const p = path.frames[i].p
    route.lineTo(p.x, p.z)
  }
  const radar = $('radar'),
    mini = radar.getContext('2d')
  function landscape() {
    if (base) return
    const factor = Math.min(field.k, 2336 / Math.max(field.w / field.k, field.h / field.k))
    base = canvas(
      Math.round((field.w / field.k) * factor),
      Math.round((field.h / field.k) * factor),
    )
    const ctx = base.getContext('2d'),
      w = base.width,
      h = base.height,
      img = ctx.createImageData(w, h)
    const water = [88, 158, 180],
      grass = [112, 156, 119],
      scrub = [83, 137, 102],
      off = [39, 65, 68],
      house = [232, 210, 176],
      footway = [215, 217, 192],
      road = [251, 243, 221],
      lane = [188, 137, 113]
    const row = new Uint32Array(img.data.buffer)
    const colors = Array.from({ length: 256 }, (_, v) => {
      const [r, g, b] =
        v === 0
          ? off
          : v > 6 && v < 13
            ? water
            : v < 22
              ? house
              : v < 49
                ? grass
                : v < 64
                  ? scrub
                  : v < 99
                    ? lane
                    : v < 165
                      ? footway
                      : road
      return (255 << 24) + (b << 16) + (g << 8) + r
    })
    for (let j = 0; j < h; j++) {
      const offset = Math.floor(((j + 0.5) * field.h) / h) * field.w
      for (let i = 0; i < w; i++)
        row[j * w + i] = colors[field.vals[offset + Math.floor(((i + 0.5) * field.w) / w)]]
    }
    ctx.putImageData(img, 0, 0)
  }
  function terrain(ctx, x, z, w, h, s, dx = 1) {
    landscape()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = '#274144'
    ctx.fillRect(0, 0, w * dx, h * dx)
    ctx.setTransform(s * dx, 0, 0, s * dx, (w * 0.5 - x * s) * dx, (h * 0.5 - z * s) * dx)
    ctx.drawImage(base, field.x, field.z, field.w / field.k, field.h / field.k)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#61412dbb'
    ctx.lineWidth = 4.8 / s
    ctx.stroke(route)
    ctx.strokeStyle = '#ffe1a1'
    ctx.lineWidth = 2.4 / s
    ctx.stroke(route)
    guide.draw(ctx, s)
    ctx.setTransform(dx, 0, 0, dx, 0, 0)
  }
  function marker(ctx, x, z, yaw, r) {
    ctx.save()
    ctx.translate(x, z)
    ctx.rotate(yaw)
    ctx.beginPath()
    ctx.arc(0, 0, r * 3.8, -Math.PI * 0.692, -Math.PI * 0.308)
    ctx.lineTo(0, 0)
    ctx.fillStyle = '#2b5ccc66'
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(0, -r * 1.55)
    ctx.lineTo(-r, r)
    ctx.lineTo(0, r * 0.66)
    ctx.lineTo(r, r)
    ctx.closePath()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2.7
    ctx.fillStyle = '#143d9e'
    ctx.stroke()
    ctx.fill()
    ctx.restore()
  }
  function radarUpdate(p, yaw, walking) {
    if (radar.offsetWidth === 0) return
    const now = performance.now()
    if (prev && now - prev < 107) return
    prev = now
    const k = walking ? 1.67 : site.zh ? 0.92 : 0.46
    terrain(mini, p.x, p.z, 128, 128, k, 2)
    marker(mini, 64, 64, yaw, 8.9)
    mini.beginPath()
    mini.arc(64, 64, 62, 0, TAU)
    mini.strokeStyle = '#ffffff44'
    mini.lineWidth = 2
    mini.stroke()
  }
  const rooms = Campus.rooms(site)
  const roomAt = (i) => rooms.find((r) => r[0] === i)
  const mm = icon('walk'),
    tt = icon('ride')
  atlas.innerHTML =
    '<div class="cap"><h2 id="map-title">校园地图</h2><small>' +
    site.campus +
    '</small>' +
    closeButton +
    '</div>' +
    '<div class="mapbody"><div class="chart"><canvas id="plan" tabindex="0" aria-label="校园游览图，拖动平移，滚轮缩放，也可以在地标列表选点"></canvas>' +
    '<div id="zoom"><button id="plus" aria-label="放大地图">＋</button><button id="minus" aria-label="缩小地图">−</button><button id="fit" aria-label="查看全图">' +
    icon('focus') +
    '</button></div>' +
    '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" class="credit">© OpenStreetMap 贡献者</a>' +
    '<button id="locate" title="定位至当前位置">' +
    icon('pin') +
    ' 当前位置</button></div>' +
    '<div class="side"><div id="chapter-list" aria-label="游览地标">' +
    chapters
      .map(
        ([name, t], i) =>
          '<button data-chapter="' +
          i +
          '"><span>' +
          String(i + 1).padStart(2, '0') +
          '</span><b>' +
          name +
          '</b>' +
          (roomAt(i)
            ? '<span class="indoor-tag" title="可进入教学楼">' + icon('door') + '</span>'
            : '') +
          '<time>' +
          clock(t) +
          '</time></button>',
      )
      .join('') +
    '</div><div id="selection"><b id="spot"></b><p id="desc"></p><nav id="visits" aria-label="进入教学楼" hidden></nav><div><button class="primary" id="toWalk">' +
    mm +
    '在此步行</button><button id="toAir" title="从所选地标上空查看" hidden>空中查看</button><button id="route" title="从当前位置步行前往" hidden>' +
    icon('guide') +
    '指路</button><button id="toRide">' +
    tt +
    '从这里乘车</button></div></div></div></div>'
  const plan = $('plan'),
    c = plan.getContext('2d')
  function reset() {
    centerX = (left + right) / 2
    centerZ = (north + south) / 2
    zoom = 1
  }
  function constrain() {
    const rx = width / (2 * scale),
      rz = height / (2 * scale)
    centerX = clamp(
      centerX,
      field.x + Math.min(rx * 0.33, 50),
      field.x + field.w / field.k - Math.min(rx * 0.33, 50),
    )
    centerZ = clamp(
      centerZ,
      field.z + Math.min(rz * 0.33, 50),
      field.z + field.h / field.k - Math.min(rz * 0.33, 50),
    )
  }
  function coords(x, z) {
    return [(x - centerX) * scale + width / 2, (z - centerZ) * scale + height / 2]
  }
  function draw() {
    if (!atlas.open) return
    width = plan.clientWidth
    height = plan.clientHeight
    if (!width || !height) return
    const px = Math.min(devicePixelRatio || 1, 2)
    if (plan.width !== Math.round(width * px) || plan.height !== Math.round(height * px)) {
      plan.width = Math.round(width * px)
      plan.height = Math.round(height * px)
    }
    scale = Math.min((width - 44) / (right - left), (height - 44) / (south - north)) * zoom
    constrain()
    terrain(c, centerX, centerZ, width, height, scale, px)
    const data = current()
    const dots = []
    // Move captions away from one another without moving the actual walking targets.
    const rad = height < 320 ? 10 : 12
    for (let i = 0; i < chapters.length; i++) {
      const [, t, x, z] = chapters[i],
        a = coords(x, z),
        p = path.get(t).p,
        b = coords(p.x, p.z)
      let u = a[0],
        v = a[1]
      if (selected === i) {
        c.beginPath()
        c.moveTo(...a)
        c.lineTo(...b)
        c.strokeStyle = '#7e341c'
        c.lineWidth = 1.7
        c.setLineDash([4, 3])
        c.stroke()
        c.setLineDash([])
        c.beginPath()
        c.arc(...b, 5, 0, TAU)
        c.fillStyle = '#f18c3f'
        c.fill()
        c.strokeStyle = 'white'
        c.stroke()
      }
      for (
        let j = 0;
        j < 144 && dots.some(([x, y]) => (x - u) ** 2 + (y - v) ** 2 < (2 * rad + 2) ** 2);
        j++
      ) {
        const r = 3 * Math.sqrt(j) * 1.87
        u = a[0] + Math.cos(j * 2.4) * r
        v = a[1] + Math.sin(j * 2.4) * r
      }
      dots.push([u, v, i])
      c.strokeStyle = '#313d40'
      c.lineWidth = 1
      c.beginPath()
      c.moveTo(...a)
      c.lineTo(u, v)
      c.stroke()
    }
    points = dots
    const [x, y] = coords(data.p.x, data.p.z)
    for (const [u, v, i] of dots) {
      const on = i === selected
      c.beginPath()
      c.arc(u, v, rad, 0, TAU)
      c.fillStyle = on ? '#ffe49b' : '#19383d'
      c.fill()
      c.lineWidth = on ? 2.5 : 1.45
      c.strokeStyle = on ? '#692d15' : 'white'
      c.stroke()
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'bold ' + (height < 320 ? '11' : '12') + 'px system-ui'
      c.fillStyle = on ? '#28200b' : 'white'
      c.fillText(i + 1, u, v)
    }
    if (point && selected === -1) {
      const [a, b] = coords(point.x, point.z)
      c.strokeStyle = '#173043'
      c.lineWidth = 4
      c.beginPath()
      c.arc(a, b, 9, 0, TAU)
      c.stroke()
      c.strokeStyle = '#ffda55'
      c.lineWidth = 2
      c.stroke()
    }
    if (dots.some(([a, b]) => (x - a) ** 2 + (y - b) ** 2 < 420)) {
      c.beginPath()
      c.arc(x, y, rad + 4, 0, TAU)
      c.strokeStyle = '#1846b7'
      c.lineWidth = 2.5
      c.stroke()
    } else marker(c, x, y, data.yaw, 8)
  }
  function select(i, p = null, focus = false) {
    selected = i
    point = p
    const ch = chapters[i]
    for (const el of atlas.querySelectorAll('[data-chapter]')) {
      const active = Number(el.dataset.chapter) === i
      el.setAttribute('aria-pressed', active)
      if (active && !focus) el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    if (ch) {
      $('spot').textContent = ch[0]
      $('desc').textContent = ch[6]
      chosen = ch[1]
      if (focus && zoom > 1.05) {
        centerX = ch[2]
        centerZ = ch[3]
      }
    } else {
      let best = Infinity
      for (const frame of path.frames) {
        const ds = (p.x - frame.p.x) ** 2 + (p.z - frame.p.z) ** 2
        if (ds < best) {
          best = ds
          chosen = frame.t
        }
      }
      $('spot').textContent = '自选落脚点'
      $('desc').textContent =
        '已选就近的可行走地面。最近的轨道在 ' +
        clock(chosen) +
        '，相距约 ' +
        Math.round(Math.sqrt(best)) +
        ' 米。'
    }
    const openings = $('visits')
    openings.replaceChildren()
    for (const room of rooms.filter((r) => r[0] === i)) {
      const b = document.createElement('button')
      b.innerHTML = icon('door') + '进入' + room[1]
      b.dataset.place = room[1]
      b.onclick = () => {
        atlas.close()
        visit(room, true)
      }
      openings.append(b)
    }
    openings.hidden = !openings.children.length
    $('toAir').hidden = TourUI.main.dataset.mode === 'inside'
    $('toAir').innerHTML = air.active ? '空中查看' : icon('drone') + '<span>空中</span>'
    $('toAir').setAttribute('aria-label', '空中查看')
    $('toRide').hidden = air.active
    const onFoot = TourUI.main.dataset.mode === 'walk'
    $('route').hidden = !onFoot
    $('toRide').innerHTML = tt + (onFoot ? '乘车' : ch ? '从这里乘车' : '就近乘车')
    draw()
  }
  $('chapter-list').onclick = (e) => {
    const b = e.target.closest('button')
    if (b) select(+b.dataset.chapter, null, true)
  }
  $('route').onclick = () => {
    const c = chapters[selected],
      p = c ? field.nearest(c[2], c[3]) : point
    atlas.close()
    TourUI.$('notice').hidden = true
    guide.start(current().p.clone(), p, c ? c[0] : '选定位置')
  }
  $('toWalk').onclick = () => {
    atlas.close()
    walk(selected >= 0 ? chapters[selected] : point)
  }
  $('toAir').onclick = () => {
    const c = chapters[selected]
    atlas.close()
    launch(c ? { x: c[2], z: c[3] } : point, selected)
  }
  $('toRide').onclick = () => {
    atlas.close()
    ride(chosen)
  }
  $('fit').onclick = () => {
    reset()
    draw()
  }
  $('locate').onclick = () => {
    const p = current().p
    centerX = p.x
    centerZ = p.z
    zoom = Math.max(zoom, site.zh ? 2.4 : 3.6)
    draw()
  }
  function magnify(f, x = width * 0.5, y = height * 0.5) {
    const next = clamp(zoom * f, 0.95, 12)
    centerX += ((x - width * 0.5) * (1 - zoom / next)) / scale
    centerZ += ((y - height * 0.5) * (1 - zoom / next)) / scale
    zoom = next
    draw()
  }
  $('plus').onclick = () => magnify(1.55)
  $('minus').onclick = () => magnify(1 / 1.55)
  plan.onwheel = (e) => {
    e.preventDefault()
    magnify(Math.exp(-e.deltaY * 0.0016), e.offsetX, e.offsetY)
  }
  const pointers = new Map()
  const spacing = () => {
    const [a, b] = pointers.values()
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  plan.onpointerdown = (e) => {
    if (e.button !== 0) return
    plan.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.offsetX, y: e.offsetY })
    if (pointers.size === 1) mode = { x: e.offsetX, y: e.offsetY, drag: false }
    else mode.drag = true
  }
  plan.onpointermove = (e) => {
    const a = pointers.get(e.pointerId)
    if (!a) return
    const x = e.offsetX,
      y = e.offsetY,
      dx = x - a.x,
      dy = y - a.y
    const last = pointers.size === 2 ? spacing() : 0
    if (Math.hypot(mode.x - x, mode.y - y) > 5) mode.drag = true
    a.x = x
    a.y = y
    if (last > 2) {
      const [u, v] = pointers.values()
      magnify(spacing() / last, (u.x + v.x) / 2, (u.y + v.y) / 2)
      return
    }
    if (mode.drag && pointers.size === 1) {
      centerX -= dx / scale
      centerZ -= dy / scale
      draw()
    }
  }
  plan.onpointerup = (e) => {
    const a = pointers.get(e.pointerId)
    pointers.delete(e.pointerId)
    if (mode?.drag || !a) return
    let hit = -1,
      d = 20
    for (const [x, y, i] of points) {
      const dist = Math.hypot(x - a.x, y - a.y)
      if (dist < d) {
        hit = i
        d = dist
      }
    }
    if (hit >= 0) {
      select(hit)
      return
    }
    const x = centerX + (a.x - width / 2) / scale,
      z = centerZ + (a.y - height / 2) / scale
    if (field.index(x, z) < 0 || !field.at(x, z)) {
      $('desc').textContent = '这里在游览范围外，请在有道路或绿地的区域选点。'
      return
    }
    try {
      select(-1, field.nearest(x, z))
    } catch {
      $('desc').textContent = '附近没有可行走的路面，请换一个位置。'
    }
  }
  plan.onlostpointercapture = (e) => pointers.delete(e.pointerId)
  new ResizeObserver(() => {
    if (atlas.open) draw()
  }).observe(plan)
  function show(idx) {
    if (atlas.open) {
      atlas.close()
      return
    }
    reset()
    atlas.showModal()
    const info = current()
    select(Number.isInteger(idx) ? idx : info.index)
    draw()
  }
  return { show, radarUpdate }
}
