/* Campus-specific directory and building thresholds. The shared viewer
 * handles keyboard, touch, focus, map controls and flight transitions.
 */
;((Z, C) => {
  const { abs, hypot } = Math
  const normalize = (s) =>
    (s || '')
      .normalize('NFKC')
      .replace(/[· \t]/g, '')
      .toLowerCase()
  const routes = {
    grounds: ['南门、双塔与耕读园', [0, 1, 54, 30, 12, 37, 3, 36, 5, 6]],
    courts: ['厚德楼与图书馆外廊', [4, 14, 60, 17, 5, 64, 61, 18, 19]],
    rooms: ['从教学楼到梦想剧场', [38, 2, 41, 31, 33, 8, 32, 42, 45]],
    life: ['宿舍区、饭堂与球场', [20, 21, 47, 27, 29, 28, 25, 26, 24, 23]],
  }
  // A camera marker can face a solid wall. Keep it as a scenic stop and
  // give the visitor a second destination on the public side of a doorway.
  function doorView(book, t, spot) {
    const porch = book.doorstep(t)
    if (!porch) return null
    book.field.pinEntrance(porch)
    const target = [spot[0], spot[1], porch.x, porch.z, t.x, t.z, spot[6], t.y + 1.56]
    target.entrance = t
    return target
  }
  window.CampusBuildings = {
    walkTitles: Object.fromEntries(
      Object.entries(routes).map(([key, [name]]) => [key, { z: name }]),
    ),
    walkStops(site, key = 'rooms') {
      const stops = site.chapters.concat(site.places)
      return routes[key]?.[1].map((id) => {
        const spot = stops[id],
          room = site.rooms.find((r) => r[0] === id)
        let point = spot
        if (room && site.directory) {
          const m = site.directory,
            t = m.entrances.get(room)
          point = doorView(m, t, spot) || spot
        }
        return { id, point, name: point[0], room, hint: point[6] }
      })
    },
    samples: () => [],
    description: (_s, _r, caption) => caption,
    keywords(site, name, room) {
      return normalize(
        [name, site.aliases[name], room?.[1], room && site.roomTypes[room[5]]].join(' '),
      )
    },
    sampleQuery: (q) => ({
      active: false,
      terms: q.trim().split(/\s+/).filter(Boolean).map(normalize),
    }),
  }
  C.rooms = (site) => site.rooms
  C.nearby = (site, p, preferred) => {
    let best = null,
      cost = 12
    for (const r of site.rooms) {
      const d = hypot(p.x - r[2], p.z - r[3]) * (r === preferred ? 0.65 : 1)
      if (d >= cost) continue
      const t = site.directory?.entrances.get(r)
      if (t) {
        if (abs(p.y - 1.65 - t.y) > 1.72) continue
        // Preserve access at bent lobbies. In every other case require a
        // clear path to the actual sill, including through courtyards.
        const onPorch = t.apron && hypot(p.x - t.apron.x, p.z - t.apron.z) < 1.1
        if (!onPorch && !site.directory.grid.clear({ x: p.x, z: p.z, y: p.y - 1.65 }, t)) continue
      }
      best = r
      cost = d
    }
    return best
  }
  C.crossed = () => false
  function hit(p, cam, x, y) {
    const v = C.vec(p.x, p.y + 1.3, p.z).project(cam)
    return v.z < 1 && v.z > 0 && abs(v.x - x) * cam.aspect < 0.27 && abs(v.y - y) < 0.36
  }
  C.doorHit = (r, cam, x, y) => hit({ x: r[2], y: cam.position.y - 1.65, z: r[3] }, cam, x, y)
  function entry(t) {
    return {
      place: t.site.placeFor?.(t) ?? t.site.place,
      x: t.x,
      z: t.z,
      eyeY: t.y + 1.61,
      pin: t,
      label: t.site.name + ' · ' + t.name,
      level: t.k - 1,
      yaw: t.yaw,
      pitch: t.pitch,
      angle: t.yaw,
    }
  }
  function access(site, field) {
    const book = site.directory
    const doors = book.doors
    const views = site.chapters.concat(site.places)
    const routesToDoors = views.map(([name], i) => {
      const rooms = site.rooms.filter((r) => r[0] === i)
      if (rooms.length) return rooms.map((r) => book.entrances.get(r)).filter((t) => t?.available)
      if (name.startsWith('体育馆')) return book.site(17).entrances
      if (name === '格致楼西侧') return book.site(69).entrances
      if (name === '格致楼' || name === '格致楼双塔')
        return [book.site(67).entrances[0], book.site(69).entrances[0]]
      return []
    })
    function approach(i, p, local = false) {
      const choices = routesToDoors[i]
      if (!choices?.length) return null
      const spot = views[i]
      if (local && hypot(p.x - spot[2], p.z - spot[3]) > 26) return null
      let door = null, cost = Infinity
      for (const t of choices) {
        const d = hypot(p.x - t.x, p.z - t.z)
        if (t.available && d < cost) {
          door = t
          cost = d
        }
      }
      return door
    }
    function lead(guide, p, door) {
      const room = door.place || door.site.place
      const target = doorView(book, door, views[room[0]])
      if (!target) return TourUI.toast('这处门口没有合适的落脚点，请在地图中选择其他入口。')
      const end = field.nearest(target[2], target[3])
      guide.cancel()
      return guide.start(p.clone(), end, room[1] + '入口', true, target)
    }
    book.approach = approach
    book.lead = lead
    const $ = (id) => document.getElementById(id)
    const dialog = $('stair-guide'),
      list = $('stairs-list')
    let visit
    function open(t) {
      if (!t?.available) {
        TourUI.toast('这一处没有可用的落脚点')
        return
      }
      if (dialog.open) dialog.close()
      visit(entry(t))
    }
    book.open = open
    function bookmark(hash) {
      const pin = /^#pin=(\d+\/\d+\/[gdca]?\d+)$/.exec(hash)
      if (pin) {
        const t = book.pin(pin[1])
        if (!t?.available) return false
        open(t)
        return true
      }
      const p = Z.camera(book, hash)
      if (!p) return false
      if (dialog.open) dialog.close()
      if (p.owner && p.owner.site.place) {
        const t = {
          ...p.mark,
          ...p,
          available: true,
          name: p.label,
          site: p.owner.site,
          k: p.owner.k,
        }
        visit({ ...entry(t), label: p.label })
      } else visit({ walkPoint: p, label: p.label, angle: p.yaw, pitch: p.pitch })
      return true
    }

    function connect(fn) {
      visit = fn
      for (const g of book.stairs) {
        const b = document.createElement('button')
        b.dataset.stair = g.index
        const s = g.targets.find((t) => t.available)
        b.disabled = !s
        const id = String(g.index).padStart(2, '0')
        b.innerHTML =
          '<strong>' +
          id +
          '　' +
          g.site.name +
          '</strong><span>' +
          g.title +
          ' · ' +
          (g.first === g.last ? g.form : g.first + '–' + g.last + ' 层') +
          '</span>'
        b.onclick = () => open(s)
        list.append(b)
      }
      const spots = $('view-list'),
        search = $('start-filter')
      const stairTab = $('list-stairs'),
        viewTab = $('list-views')
      const views = Object.entries(Z.views)
      const first = [
        'hd2Lecture',
        'hallStage',
        'gymTrack',
        'loveZHYZ',
        'artsHall',
        'exhibit',
        'girlsCourt',
        'lectureBridge',
        'palmTop',
        'lideCorner',
        'dreamStage',
        'tennisGate',
      ]
      const rank = (k) => (first.includes(k) ? first.indexOf(k) : first.length)
      for (const [key, [title]] of views.sort(([a], [b]) => rank(a) - rank(b))) {
        const b = document.createElement('button')
        b.dataset.camera = key
        const [building, ...name] = title.split(' · ')
        const main = document.createElement('strong'),
          sub = document.createElement('span')
        main.textContent = name.join(' · ') || title
        sub.textContent = name.length ? building : '校园漫步'
        b.append(main, sub)
        b.onclick = () => {
          if (!bookmark(key)) TourUI.toast('这里暂时无法落脚，请换一个起点')
        }
        spots.append(b)
      }
      stairTab.textContent = '楼梯口 ' + list.childElementCount
      viewTab.textContent = '校园视角 ' + spots.childElementCount
      function filter() {
        const token = normalize(search.value).replace(/^#(?:walk=)?/, '')
        let total = 0
        for (const table of [list, spots]) {
          if (table.hidden) continue
          for (const node of table.children) {
            const label = node.textContent + (node.dataset.camera || '')
            node.hidden = !!token && !normalize(label).includes(token)
            if (!node.hidden) total++
          }
        }
        $('empty-starts').hidden = total > 0
        dialog.scrollTop = 0
      }
      const switchTab = (views) => {
        list.hidden = views
        spots.hidden = !views
        stairTab.setAttribute('aria-pressed', String(!views))
        viewTab.setAttribute('aria-pressed', String(views))
        $('stair-title').textContent = views ? '选择校园视角' : '选择楼梯口'
        search.placeholder = views ? '搜索楼名、地点或 #视角名' : '搜索楼名、编号或楼梯'
        search.value = ''
        filter()
      }
      stairTab.onclick = () => switchTab(false)
      viewTab.onclick = () => switchTab(true)
      search.addEventListener('input', filter)
      search.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          const visible = (list.hidden ? spots : list).querySelector(
            'button:not([hidden]):not([disabled])',
          )
          if (visible) {
            e.preventDefault()
            visible.click()
          }
        }
      })
      $('stairs').onclick = () => {
        switchTab(false)
        dialog.showModal()
        dialog.scrollTop = 0
      }
      $('stairs-close').onclick = () => dialog.close()
      dialog.addEventListener('click', (e) => {
        if (e.target !== dialog) return
        const r = dialog.getBoundingClientRect()
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          dialog.close()
      })
    }
    const aliases = {
      懿范堂: '一饭堂',
      尔雅堂: '二饭堂',
      珠海一中博物馆: '博物馆',
      梅华西路正门: '南门',
      至美楼: '至美楼⑤',
      立德楼: '立德楼②',
      尚德楼: '尚德楼②',
      格致楼: '格致楼①',
      主楼: '格致楼②',
      天文台: '钟楼与天文台',
      钟楼: '钟楼与天文台',
      雁德楼与教师公寓2: '雁德楼',
    }
    return {
      dialog,
      connect,
      bookmark,
      approach,
      lead,
      reset() {},
      exit() {
        return null
      },
      cross() {
        return null
      },
      visitStair(index, floor) {
        const group = book.stairs.find((t) => t.index === index)
        if (!group) return false
        const start = group.targets.find((t) => t.available && t.k === floor)
        open(start || group.targets.find((t) => t.available))
        return true
      },
      departure(hall) {
        return book.outside(hall.L.site, hall.feet)
      },
      landmark: (name) => aliases[name] || name,
      room: (name) => site.rooms.find((r) => normalize(r[1]) === normalize(aliases[name] || name)),
      hit,
      near(p, yaw) {
        let best = null,
          cost = 7.6
        for (const t of doors) {
          if (!t.available || abs(t.y + 1.65 - p.y) > 1.72) continue
          const d = hypot(t.x - p.x, t.z - p.z)
          const k = d + 2 * (1 - Math.cos(Z.look(p, t) - yaw))
          if (k < cost && book.grid.clear({ x: p.x, z: p.z, y: p.y - 1.65 }, t)) {
            best = t
            cost = k
          }
        }
        return best ? entry(best) : null
      },
      climb(pos, dx, dz) {
        const x = pos.x,
          z = pos.z
        field.walk(pos, dx, dz)
        const p = { x: pos.x, y: pos.y - 1.65, z: pos.z }
        const zone = book.locate(p, -0.06)
        if (!zone || !zone.owner.site.place) return true
        if (p.y < zone.owner.y - 0.27) return true
        return {
          place: zone.owner.site.placeFor?.(p) ?? zone.owner.site.place,
          x: p.x,
          z: p.z,
          eyeY: p.y + 1.61,
          angle: Math.atan2(dx, -dz),
          moving: true,
          level: zone.owner.k - 1,
          outside: [x, z],
        }
      },
    }
  }
  C.school = { schools: new Map(), access }
})(window.ZhCampus, window.Campus)
