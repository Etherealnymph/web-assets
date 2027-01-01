/* Selectable circuits on the existing campus plan. No extra WebGL scene.
 * Footpaths come from the same collision grid as the player. Flight points
 * come from the two camera positions on either side of each landmark. */
;(() => {
  const kinds = {
    grounds: '沿途风景',
    courts: '庭院漫步',
    rooms: '楼内参观',
    life: '校园生活',
    sky: '空中巡航',
  }

  function install({ site, guide, current, startTrail, draw, fit, focus, field, air }) {
    const { $, icon, atlas } = TourUI
    const flyer = CampusFlyover.itineraries[site.key]
    const places = site.chapters.concat(site.places)
    const choices = new Map()
    const side = atlas.querySelector('.side')
    const input = $('place-query')
    const open = document.createElement('button')
    open.id = 'map-trails'
    open.setAttribute('aria-controls', 'trips')
    open.setAttribute('aria-expanded', 'false')
    open.innerHTML = icon('guide') + '游览路线'
    input.before(open)
    const panel = document.createElement('section')
    panel.id = 'trips'
    panel.hidden = true
    panel.setAttribute('aria-label', '游览路线')
    panel.innerHTML =
      '<nav aria-label="游览方式">' +
      Object.entries(kinds)
        .map(
          ([id, name]) =>
            '<button data-trail="' + id + '" aria-pressed="false">' + name + '</button>',
        )
        .join('') +
      '</nav><header><strong id="trail-name"></strong><small id="trail-info" aria-live="polite"></small></header>' +
      '<div id="stops-list" aria-label="选择起点"></div>' +
      '<div class="depart"><div id="trail-origin"></div><button id="set-out" class="primary"></button></div>'
    side.after(panel)
    const buttons = [...panel.querySelectorAll('[data-trail]')]
    const list = $('stops-list')
    const active = () => !panel.hidden && atlas.open
    let route,
      start,
      request = 0,
      lastKind = 'grounds'
    let label = null

    function itinerary(kind) {
      if (choices.has(kind)) return choices.get(kind)
      const sky = kind === 'sky'
      const shots = sky && CampusFlyover.route(site, undefined, air.bounds)
      const stops = sky
        ? shots.map(({ index: id, name, before, after }) => ({
            id,
            name,
            point: places[id],
            before,
            after,
          }))
        : CampusBuildings.walkStops(site, kind)
      const title = sky
        ? flyer.name.split(' · ').at(-1)
        : CampusBuildings.walkTitles[kind][site.key]
      const data = { kind, title, sky, stops }
      if (sky) {
        const points = shots.flatMap(({ before, after }) => [before, after])
        points.push(points[0])
        record(data, [points])
      }
      choices.set(kind, data)
      return data
    }
    function record(data, legs) {
      let total = 0
      const line = new Path2D()
      const bounds = []
      for (const points of legs) {
        if (!points) continue
        line.moveTo(points[0].x, points[0].z)
        for (let i = 1; i < points.length; i++) {
          const p = points[i],
            prev = points[i - 1]
          line.lineTo(p.x, p.z)
          total += Math.hypot(p.x - prev.x, p.z - prev.z)
          bounds.push(p)
        }
      }
      data.line = line
      data.bounds = bounds
      data.length = legs.every(Boolean) ? total : 0
    }
    function metrics() {
      const { stops, length, sky } = route
      $('trail-info').textContent =
        stops.length +
        ' 站' +
        (length > 0
          ? ' · 约 ' + (length / 1000).toFixed(2) + ' km'
          : length === 0
            ? ''
            : ' · 正在寻路')
      $('trail-info').title = sky ? '航线在地图上的水平距离' : '按各站之间的步行路线估算'
    }
    // Cancel suspended previews before the live navigator starts a new leg.
    // Reuse its grid only while idle, keeping memory bounded on phones.
    async function preview(data, token) {
      const valid = () => active() && token === request
      const nextFrame = () => new Promise(requestAnimationFrame)
      await nextFrame()
      while (valid() && guide.busy) await nextFrame()
      if (!valid()) return
      const graph = (guide.graph ??= new Campus.FootGraph(field, 1.85))
      const targets = data.stops.map(({ point }) => field.nearest(point[2], point[3]))
      const legs = []
      for (let i = 0; i < targets.length; i++) {
        const leg = await graph.plan(targets[i], targets[(i + 1) % targets.length], valid)
        if (!valid()) return
        legs.push(leg)
      }
      record(data, legs)
      metrics()
      draw()
    }
    function choose(index, pan = false) {
      start = route.stops[index]
      for (const [i, el] of [...list.children].entries()) {
        el.setAttribute('aria-pressed', i === index)
        if (i === index) el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }
      const { sky, stops } = route
      const next = stops[(index + 1) % stops.length]
      $('trail-origin').textContent = start.name + ' → ' + next.name
      $('set-out').innerHTML = icon(sky ? 'drone' : 'walk') + (sky ? '从这里起飞' : '从这里步行')
      $('set-out').setAttribute('aria-label', (sky ? '从这里起飞，' : '从这里步行，') + start.name)
      if (pan) focus(start.point[2], start.point[3])
      draw()
    }
    function reset() {
      const points = route.stops.map(({ point }) => ({ x: point[2], z: point[3] }))
      fit(points.concat(route.bounds || []))
    }
    function show(kind) {
      const token = ++request
      lastKind = kind
      route = itinerary(kind)
      const { stops, title, sky } = route
      buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.trail === kind))
      $('trail-name').textContent = title
      metrics()
      list.replaceChildren()
      for (const [i, { name, hint, id }] of stops.entries()) {
        const row = document.createElement('button')
        row.dataset.origin = id
        const number = document.createElement('span')
        number.textContent = String(i + 1).padStart(2, '0')
        const b = document.createElement('b')
        b.textContent = name
        row.append(number, b)
        if (!sky) {
          const small = document.createElement('small')
          small.textContent = hint
          row.append(small)
        }
        row.onclick = () => choose(i, true)
        list.append(row)
      }
      const origin = current().index
      reset()
      choose(
        Math.max(
          0,
          stops.findIndex((s) => s.id === origin),
        ),
      )
      if (!route.line) preview(route, token)
    }
    function toggle(on) {
      request++
      input.hidden = side.hidden = on
      panel.hidden = !on
      open.setAttribute('aria-expanded', on)
      open.innerHTML = icon(on ? 'map' : 'guide') + (on ? '查找地点' : '游览路线')
      atlas.classList.toggle('show-trips', on)
      if (on) {
        label = $('map-title').textContent
        $('map-title').textContent = '选择起点'
        const kind = air.tour?.active ? 'sky' : guide.trip ? guide.trip.kind : lastKind
        show(kind || lastKind)
      } else {
        if (label) $('map-title').textContent = label
        route = start = null
        if (atlas.open) fit(null)
      }
    }
    for (const b of buttons) b.onclick = () => show(b.dataset.trail)
    open.onclick = () => toggle(!active())
    atlas.addEventListener('close', () => {
      if (!atlas.open && !panel.hidden) toggle(false)
    })
    $('set-out').onclick = () => {
      const { kind } = route
      const { id } = start
      request++
      atlas.close()
      startTrail(kind, id)
    }
    function paint(ctx, scale) {
      if (!route.line) return
      ctx.save()
      ctx.lineCap = ctx.lineJoin = 'round'
      ctx.lineWidth = 6.2 / scale
      ctx.strokeStyle = route.sky ? '#193951' : '#164d40'
      ctx.stroke(route.line)
      ctx.lineWidth = 3.2 / scale
      ctx.strokeStyle = route.sky ? '#70e5ff' : '#75ffcd'
      if (route.sky) ctx.setLineDash([8 / scale, 4 / scale])
      ctx.stroke(route.line)
      ctx.restore()
    }
    return {
      active,
      reset,
      paint,
      get index() {
        return start.id
      },
      order(id) {
        return route.stops.findIndex((s) => s.id === id)
      },
      point(id) {
        return route.stops[this.order(id)]?.point
      },
      pick(id) {
        const i = this.order(id)
        if (i >= 0) choose(i)
      },
    }
  }
  Campus.installTrails = install
})()
