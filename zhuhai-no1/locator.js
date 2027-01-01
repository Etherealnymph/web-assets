/* Accessible storey viewer. The two actions are deliberately separate:
 * a continuous walk from the current spot, or a direct change of viewpoint.
 */
;((Z, C) => {
  const { dist } = Z
  const $ = (id) => document.getElementById(id)
  const names = {
    room: '室内',
    stair: '楼梯',
    bridge: '连廊',
    passage: '过道',
    wash: '盥洗',
    gate: '入口',
    tower: '塔楼',
    space: '参观',
  }
  const sortGroups = ['room', 'space', 'tower', 'stair', 'bridge', 'gate', 'wash', 'passage']
  function btn(label, click) {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = label
    b.onclick = click
    return b
  }
  class SchoolGuide {
    constructor(hall, main, lead) {
      this.hall = hall
      this.main = main
      this.lead = lead
      this.book = hall.book
      const dialog = (this.dialog = $('school-map'))
      const select = $('fl-building')
      this.section = new Z.Section(hall.world, $('fl-canvas'))
      const groups = [
        ['教学区', [65, 41, 40, 64, 62, 63, 69, 67, 66, 901, 902, 940]],
        ['北区', [27, 29, 28, 17]],
        ['场馆', [68, 38, 219, 2191, 36]],
        ['宿舍与饭堂', [209, 206, 208, 207, 32, 31, -1, 35, 3467367]],
      ]
      for (const [name, ids] of groups) {
        const opt = document.createElement('optgroup')
        opt.label = name
        for (const id of ids) {
          const site = this.book.site(id)
          if (!site) continue
          opt.append(new Option(site.name, String(id)))
        }
        if (opt.children.length) select.append(opt)
      }
      select.onchange = () => this.switch(this.book.floor(+select.value, 1))
      $('fl-close').onclick = () => dialog.close()
      $('fl-exit').onclick = () => this.exitWalk()
      $('fl-go').onclick = () => {
        const t = this.selected
        if (!t?.available) return
        dialog.close()
        this.lead(this.onPassage(t) ? t.other : t)
      }
      $('fl-direct').onclick = () => {
        const t = this.selected
        if (!t?.available) return
        dialog.close()
        this.book.open(t)
      }
      $('fl-stairs').onclick = () => {
        dialog.close()
        $('stairs').click()
      }
      $('fl-turn').onclick = () => {
        this.section.angle += Math.PI / 2
        this.render()
      }
      $('fl-top').onclick = () => {
        this.section.top = !this.section.top
        $('fl-top').textContent = this.section.top ? '斜视' : '俯视'
        this.render()
      }
      const surface = $('fl-canvas')
      const zoom = (k, anchor = true) => {
        if (!this.section.zoom) return
        if (anchor) this.section.centreOnSelection()
        this.section.zoom = C.clamp(this.section.zoom * k, 1, 3.45)
        this.render()
      }
      $('fl-zoom').onclick = () => zoom(1.45)
      $('fl-out').onclick = () => zoom(1 / 1.45)
      $('fl-canvas').addEventListener(
        'wheel',
        (e) => {
          e.preventDefault()
          zoom(e.deltaY > 0 ? 0.87 : 1.15)
        },
        { passive: false },
      )
      const pointers = new Map()
      let dragged = false
      const span = () => {
        const [a, b] = [...pointers.values()]
        return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
      }
      surface.onpointerdown = (e) => {
        if (e.button !== 0) return
        surface.setPointerCapture(e.pointerId)
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, u: e.clientX, v: e.clientY })
        dragged = pointers.size > 1
        surface.classList.add('holding')
      }
      surface.onpointermove = (e) => {
        const p = pointers.get(e.pointerId)
        if (!p) return
        const multi = pointers.size === 2
        const distance = multi ? span() : 1,
          dx = e.clientX - p.x,
          dy = e.clientY - p.y
        p.x = e.clientX
        p.y = e.clientY
        if (!dragged && Math.hypot(p.x - p.u, p.y - p.v) > 4) dragged = true
        if (!dragged) return
        if (multi) zoom(span() / distance, false)
        else if (pointers.size === 1) {
          this.section.shift(dx, dy)
          this.render()
        }
      }
      surface.onlostpointercapture =
        surface.onpointercancel =
        surface.onpointerup =
          (e) => {
            const p = pointers.get(e.pointerId)
            if (!p) return
            pointers.delete(e.pointerId)
            if (!pointers.size) surface.classList.remove('holding')
            if (dragged || e.type !== 'pointerup') return
            const o = hall.active ? hall.feet : null
            const pin = this.section.pick(e.clientX, e.clientY)
            const t = pin || this.section.pointAt(e.clientX, e.clientY, this.L, this.book, o)
            if (t) this.select(t, true)
          }
      surface.ondblclick = () => {
        this.section.reset()
        this.render()
      }
      dialog.addEventListener('close', () => {
        pointers.clear()
        surface.classList.remove('holding')
      })
      this.resize = new ResizeObserver(() => {
        if (dialog.open) this.render()
      })
      this.resize.observe($('fl-canvas'))
      dialog.addEventListener('close', () => this.section.close())
      dialog.addEventListener('keydown', (e) => {
        if (e.code === 'KeyV') {
          e.preventDefault()
          dialog.close()
        }
        if (e.code === 'PageUp' || e.code === 'PageDown') {
          e.preventDefault()
          const next = this.L.site.floor(this.L.k + (e.code === 'PageUp' ? 1 : -1))
          if (next) this.switch(next)
        }
      })
      $('up-floor').onclick = () => this.change(1)
      $('down-floor').onclick = () => this.change(-1)
      $('walk-passage').onclick = () => {
        if (!hall.goal && hall.here?.other) this.lead(hall.here.other)
      }
      $('stop-floor').onclick = () => this.lead(null)
      hall.waypoint = () => {
        const target = hall.nearest(hall.L.stairs.length ? hall.L.stairs : hall.L.site.entrances)
        if (target) this.lead(target)
        else this.show()
      }
    }
    browse() {
      this.show()
    }
    exitWalk() {
      const t = this.hall.exitTarget()
      if (!t) return TourUI.toast('此处未标注可用的出口')
      this.dialog.close()
      this.lead(t)
    }
    show() {
      const hall = this.hall
      const L = hall.active ? hall.L : this.L || this.book.floor(65, 1)
      if (!this.dialog.open) this.dialog.showModal()
      this.switch(L, hall.active ? hall.goal?.target || hall.here : null)
    }
    switch(L, p = null) {
      this.L = L
      $('fl-building').value = L.site.id
      this.section.reset()
      const floors = $('fl-select')
      floors.replaceChildren()
      for (const other of L.site.levels) {
        const b = btn(other.k + ' 层', () => this.switch(other))
        b.setAttribute('aria-pressed', other === L)
        b.dataset.level = other.k - 1
        if (this.hall.L === other) b.classList.add('you')
        floors.append(b)
      }
      $('fl-exit').hidden = !this.hall.active || this.hall.L.site !== L.site
      floors
        .querySelector('[aria-pressed=true]')
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      const list = $('fl-rooms')
      list.replaceChildren()
      this.buttons = new Map()
      const walks = this.book.passages(L).map((t) => (p?.returning && p.other === t ? p : t))
      const targets = [...new Set([...L.targets, ...L.spans.map((s) => s.mark), ...walks])]
      targets.sort((a, b) => sortGroups.indexOf(a.type) - sortGroups.indexOf(b.type))
      for (const t of targets) {
        const b = btn('', () => this.select(t))
        const title = document.createElement('b'),
          small = document.createElement('small')
        title.textContent = t.name
        small.textContent =
          t.type === 'stair' && t.index > 0 && t.index <= this.book.stairs.length
            ? '梯 ' + String(t.index).padStart(2, '0')
            : names[t.type]
        if (t.passage) small.textContent = Math.max(1, Math.round(t.length)) + ' m'
        b.disabled = !t.available
        b.dataset.kind = t.type
        b.dataset.key = t.key
        if (t.number) b.dataset.room = t.number
        b.append(title, small)
        this.buttons.set(t, b)
        list.append(b)
      }
      const selected = targets.includes(p) && p?.available ? p : targets.find((t) => t.available)
      this.select(selected, true)
      if (!targets.length) list.textContent = '本层没有单独标注的参观点'
    }
    onPassage(t) {
      return (
        !!t?.other && this.hall.here === t && !this.hall.seated && dist(this.hall.feet, t) < 0.04
      )
    }
    select(t, reveal = false) {
      const previous = this.selected
      this.selected = t
      if (previous?.span !== t?.span || t?.type !== 'spot') this.section.centreOnSelection()
      for (const [p, b] of this.buttons) b.setAttribute('aria-pressed', p === t)
      if (reveal) this.buttons.get(t)?.scrollIntoView({ block: 'nearest' })
      $('fl-name').textContent = t?.name || '楼层剖面'
      const span = t?.span
      const walkable = this.hall.active && t?.available
      this.route = null
      if (walkable) {
        const entry = this.hall.seated ? this.hall.standing : this.hall.pos
        const feet = { x: entry.x, y: entry.y - 1.61, z: entry.z }
        this.route = this.onPassage(t) ? [] : this.book.network.route(feet, t)
      }
      $('fl-go').disabled = !this.route
      $('fl-go').textContent = this.onPassage(t)
        ? t.returning
          ? '走回去'
          : '走过道'
        : this.route
          ? '步行前往'
          : '未连通'
      $('fl-go').hidden = !walkable
      $('fl-direct').disabled = !t?.available
      $('fl-direct').classList.toggle('primary', !walkable)
      $('fl-detail').textContent = span
        ? span.ids.map((id) => this.book.site(id).name).join('、')
        : t?.step
          ? t.step.first === t.step.last
            ? t.step.form + '　·　' + t.step.risers + ' 级台阶'
            : t.step.first + ' 层至 ' + t.step.last + ' 层　' + (t.step.form || '')
          : t?.type === 'room'
            ? '室号为导览编号　·　' + this.L.rooms.length + ' 间'
            : this.L.site.name + '　·　' + this.L.k + ' 层'
      if (t?.passage)
        $('fl-detail').textContent = this.onPassage(t)
          ? '沿金线走到另一端'
          : '到达后按 N 或点「走过道」'
      if (this.route) {
        const meters = this.route.reduce((d, p, i, src) => (i ? d + dist(src[i - 1], p) : 0), 0)
        if (meters > 1)
          $('fl-detail').textContent =
            '步行 ' + Math.round(meters) + ' 米　·　' + $('fl-detail').textContent
      }
      this.render()
    }
    render() {
      if (!this.dialog.open || this.pending) return
      this.pending = requestAnimationFrame(() => {
        this.pending = null
        if (!this.dialog.open || !this.L) return
        const h = this.hall
        this.section.render(this.L, this.selected, h.active ? h.feet : null, this.route)
        $('fl-out').disabled = this.section.zoom <= 1.001
        $('fl-zoom').disabled = this.section.zoom >= 3.44
      })
    }
    change(delta) {
      const h = this.hall
      const next = h.step(delta)
      if (next) this.lead(next)
      else {
        const level = h.L.site.floor(h.L.k + delta)
        if (level) {
          this.show()
          this.switch(level)
        } else TourUI.toast(delta > 0 ? '已经在最高层' : '已经在第一层')
      }
    }
    key(k, repeat, shift) {
      const actions = {
        PageUp: () => this.change(1),
        PageDown: () => this.change(-1),
        KeyV: () => this.show(),
        Escape: () => this.lead(null),
      }
      if (k === 'KeyN' && !this.hall.goal && this.hall.here?.other)
        actions.KeyN = () => this.lead(this.hall.here.other)
      if (shift && k === 'KeyI') actions.KeyI = () => this.exitWalk()
      if (!actions[k] || (k === 'Escape' && !this.hall.goal)) return false
      if (!repeat) actions[k]()
      return true
    }
    visit(level, kind, index) {
      const p = this.hall.L.site.floor(level + 1)?.stairs.find((t) => t.index === index)
      if (p) this.lead(p)
    }
    followBookmark(to) {
      const params = new URLSearchParams(location.search)
      const s = this.hall.L.site,
        at = params.get('at')
      const k = Number(params.get('floor'))
      const list = (k && s.floor(k) ? [s.floor(k)] : s.levels).flatMap((l) => l.targets)
      if (!at && !to && !k) return
      const name = at || to
      const p =
        list.find(
          (t) => name && (t.key === name || String(t.number) === name || t.name === name),
        ) ||
        list.find((t) => name && t.name.includes(name)) ||
        list.find((t) => !name && t.available)
      if (!p?.available) return TourUI.toast('未找到这个参观点，请从楼层图选择。')
      if (to && !at) this.lead(p)
      else this.book.open(p)
    }
    refresh() {
      const h = this.hall
      $('floor-walk').hidden = !h.active
      if (!h.active) return
      const gallery = h.L.gallery?.targets
      $('up-floor').disabled = gallery ? dist(h.feet, gallery[1]) < 0.2 : h.L.k >= h.L.site.n
      $('down-floor').disabled = gallery ? dist(h.feet, gallery[0]) < 0.2 : h.L.k <= 1
      const passage = $('walk-passage')
      passage.hidden = !!h.goal || h.seated || !h.here?.other
      if (!passage.hidden) {
        const text = h.here.returning ? '走回去' : '走过道'
        if (passage.textContent !== text) passage.textContent = text
      }
      $('stop-floor').hidden = !h.goal
      if (h.goal) {
        const label = '停止 · ' + h.goal.target.name
        if ($('stop-floor').textContent !== label) $('stop-floor').textContent = label
      }
      const seat = h.seated || h.seats.some((p) => Math.hypot(p.x - h.pos.x, p.z - h.pos.z) < 4.8)
      $('seat').hidden = !seat
      const caption = h.onBunk ? '下床' : h.seated ? '起身' : h.lofts.length ? '上床' : '就座'
      if ($('seat').textContent !== caption) $('seat').textContent = caption
      h.action = h.L.stairs.length ? '到楼梯口' : '到门口'
      if ($('lesson').textContent !== h.action) {
        $('lesson').textContent = h.action
        $('lesson').title = h.action + ' (L)'
      }
      const captionNode = $('landmark'),
        title = h.title
      if (captionNode.title !== title || !captionNode.firstElementChild) {
        const line = document.createElement('span')
        const top = h.label + ' · ' + h.L.k + ' 层'
        const split = title.startsWith(top + ' · ') ? top : h.label
        line.textContent = split
        line.className = 'indoor-address'
        const detail = document.createElement('span')
        detail.className = 'indoor-room'
        detail.textContent = title.slice(split.length + 3)
        captionNode.title = title
        captionNode.replaceChildren(line, document.createTextNode(' · '), detail)
      }
      if ($('home').querySelector('small').textContent !== h.label)
        $('home').querySelector('small').textContent = h.label
      if (this.main.dataset.room !== h.kind) this.main.dataset.room = h.kind
    }
  }
  C.SchoolGuide = SchoolGuide
})(window.ZhCampus, window.Campus)
