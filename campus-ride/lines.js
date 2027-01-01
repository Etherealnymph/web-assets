/* Campus loops. The code of a line is an ordered set of known site keys.
 * Changing campus navigates to a sibling file. Only one WebGL scene, one
 * pathfinding field and one music player stay resident on small devices. */
window.CampusLine = (() => {
  const { $, main, icon, closeButton, state, toast, dialog } = TourUI
  const stops = {
    q: ['uestc-campus', '成都', '电子科技大学', '清水河'],
    s: ['uestc-shahe', '成都', '电子科技大学', '沙河'],
    h: ['hust-coaster', '武汉', '华中科技大学', '华科主校区'],
    p: ['zju-zijingang', '杭州', '浙江大学', '紫金港'],
    y: ['zju-yuquan', '杭州', '浙江大学', '玉泉'],
    z: ['zhuhai-no1', '珠海', '珠海市第一中学', '珠海一中'],
  }
  const here = site.key,
    all = Object.keys(stops).join(''),
    duo = all
      .split('')
      .filter((k) => stops[k][2] === stops[here][2])
      .join('')
  const params = new URLSearchParams(location.search)
  function ordered(s) {
    const i = s.indexOf(here)
    return s.slice(i) + s.slice(0, i)
  }
  function parse(s) {
    if (s === 'school') s = duo
    if (s === 'all') s = all
    if (!s || !s.includes(here) || s.length > 6 || [...s].some((k) => !all.includes(k))) return here
    return ordered([...new Set(s)].join(''))
  }
  const pref = site.id + '.campusLine'
  let line = here
  try {
    line = parse(localStorage.getItem(pref))
  } catch {}
  if (params.has('line')) line = parse(params.get('line'))
  const previous = params.get('via')
  const incoming =
    line.length > 1 && previous === line[line.length - 1] && params.get('mode') === 'ride'
  const wait = 3000
  let draft = line,
    transfer = false,
    leaveTimer = 0,
    statusObserver
  // Keep deep links in sync after alighting, changing lines or cancelling a transfer.
  function shareLine(arrived = false) {
    try {
      const url = new URL(location.href)
      if (arrived) url.search = new URLSearchParams({ mode: 'ride' })
      if (enabled()) url.searchParams.set('line', line)
      else url.searchParams.delete('line')
      if (url.href !== location.href) history.replaceState(history.state, '', url)
    } catch {}
  }
  const glyph =
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 5h9.5a4 4 0 0 1 0 8h-9a3 3 0 1 0 0 6H17M7 5a2.3 2.3 0 1 0-4.6 0A2.3 2.3 0 0 0 7 5zm14.6 14a2.3 2.3 0 1 0-4.6 0 2.3 2.3 0 0 0 4.6 0z"/></svg>'
  const box = document.createElement('dialog')
  box.id = 'line-picker'
  box.setAttribute('aria-labelledby', 'line-title')
  box.innerHTML =
    '<div class="cap"><h2 id="line-title">过山车线路</h2>' +
    closeButton +
    '</div>' +
    '<div class="scroll"><div class="presets"><button data-line="local">本校区</button>' +
    (duo.length > 1 ? '<button data-line="school">同校双区</button>' : '') +
    '<button data-line="all">全部六区</button></div>' +
    '<div class="itinerary" role="status"></div>' +
    '<div class="station-grid"></div>' +
    '<p>按顺序点选，再点移除。每区一圈，虚拟换乘。预约下车优先。</p></div>' +
    '<div class="line-actions"><button id="next-campus">立即换乘</button><button id="save-line" class="primary">使用线路</button></div>'
  document.body.append(box)
  const grid = box.querySelector('.station-grid')
  const panels = [...all].map((k) => {
    const b = document.createElement('button')
    const [folder, city, school, area] = stops[k]
    b.dataset.campus = k
    b.title = city + ' · ' + school + ' · ' + area
    b.disabled = k === here
    b.innerHTML =
      '<img alt="" loading="lazy" src="../' +
      folder +
      '/assets/cover.jpg"/><span><small>' +
      (school.startsWith(city) ? school : city + ' · ' + school) +
      '</small><b>' +
      area +
      '</b></span><i></i>'
    const cover = b.querySelector('img')
    cover.onerror = () => {
      cover.hidden = true
    }
    b.onclick = () => {
      draft = draft.includes(k) ? draft.replace(k, '') : draft + k
      display()
    }
    grid.append(b)
    return b
  })
  const schedule = (s) =>
    [...s].map((k) => stops[k][3]).join(' → ') + (s.length > 1 ? ' ↺' : ' · 本校区循环')
  const presets = { local: here, school: ordered(duo), all: ordered(all) }
  for (const b of box.querySelectorAll('[data-line]'))
    b.onclick = () => {
      draft = presets[b.dataset.line]
      display()
    }
  const next = $('next-campus')
  function display() {
    for (const b of box.querySelectorAll('[data-line]'))
      b.setAttribute('aria-pressed', draft === presets[b.dataset.line])
    for (const b of panels) {
      const i = draft.indexOf(b.dataset.campus)
      b.setAttribute('aria-pressed', i >= 0)
      b.querySelector('i').textContent = i < 0 ? '+' : i + 1
    }
    box.querySelector('.itinerary').textContent = schedule(draft)
    next.hidden = draft.length < 2 || main.hasAttribute('data-wait')
    if (!next.hidden) next.textContent = '先去' + stops[draft[1]][3]
    $('save-line').textContent = draft.length > 1 ? '跨校区循环' : '本校区循环'
  }
  box.querySelector('[data-close]').onclick = () => box.close()
  box.addEventListener('click', (e) => {
    if (e.target !== box) return
    const r = box.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      box.close()
  })
  box.addEventListener('close', () => {
    if (main.dataset.mode !== 'intro') $('view').focus({ preventScroll: true })
  })
  const launch = document.createElement('button')
  launch.className = 'ghost'
  launch.id = 'intro-line'
  launch.setAttribute('aria-haspopup', 'dialog')
  const starts = main.querySelector('.starts')
  starts.insertBefore(launch, starts.querySelector('.film, #startplaces'))
  const entry = document.createElement('button')
  entry.id = 'setting-line'
  entry.setAttribute('aria-haspopup', 'dialog')
  dialog.querySelector('.preferences').before(entry)
  function open() {
    TourUI.climate.hide()
    draft = line
    display()
    box.showModal()
    box.querySelector('.scroll').scrollTop = 0
  }
  entry.onclick = launch.onclick = open
  const enabled = () => !!state.repeat && line.length > 1
  const title = () =>
    !state.repeat ? '单圈停车' : line.length === 1 ? '本校区循环' : line.length + ' 区循环'
  function refresh() {
    const info = schedule(line)
    launch.innerHTML = glyph + (enabled() ? line.length + ' 区循环' : '选择线路')
    launch.title = info + ' (C)'
    entry.innerHTML =
      glyph +
      '<span>过山车线路<small>' +
      title() +
      (line.length > 1 ? ' · ' + info : '') +
      '</small></span>' +
      icon('go')
    const drive = $('drive-route')
    if (drive) {
      drive.innerHTML = glyph + title()
      drive.title = '设置过山车线路 (C)　' + info
      drive.onclick = () => {
        $('dismiss-drive').click()
        open()
      }
    }
  }
  function commit() {
    line = draft
    try {
      localStorage.setItem(pref, line)
    } catch {}
    if (!state.repeat) {
      const repeat = dialog.querySelector('[data-pref="repeat"]')
      repeat.value = 1
      repeat.dispatchEvent(new Event('input', { bubbles: true }))
    }
    shareLine()
    refresh()
    box.close()
    if (dialog.open) dialog.close()
    toast(schedule(line), 2800)
  }
  $('save-line').onclick = commit
  next.onclick = () => {
    commit()
    depart()
  }
  main.addEventListener('preference', (event) => {
    if (event.detail === 'repeat') shareLine()
    refresh()
  })
  refresh()

  const card = document.createElement('section')
  card.id = 'line-transfer'
  card.hidden = true
  card.setAttribute('aria-label', '校区换乘')
  card.innerHTML =
    '<div><small></small><strong></strong><p></p><span class="departure"><i></i></span><button id="stay-here">留在本校区</button></div>'
  main.append(card)
  const stay = $('stay-here')
  stay.title = '取消换乘，改为本校区循环 (Esc)'
  card.style.setProperty('--transfer-time', wait + 'ms')
  window.addEventListener('keydown', (event) => {
    if (transfer && event.key === 'Escape' && !event.repeat) {
      event.preventDefault()
      stay.click()
    }
  })
  function present(from, to) {
    const [folder, city, school, area] = stops[to]
    card.classList.remove('open-sky')
    card.style.backgroundImage =
      'linear-gradient(0deg,#071f25e9,#0c2e34ac 44%,#071f2524 98%),url("../' +
      folder +
      '/assets/cover.jpg")'
    card.querySelector('small').textContent = stops[from][3] + '　→　' + city + ' · ' + school
    card.querySelector('strong').textContent = area
    card.querySelector('p').textContent = '跨校区循环 · 虚拟换乘'
    stay.hidden = to === here
    card.hidden = false
  }
  let driver, restoreClean
  const number = (key, min, max, fallback) => {
    const x = Number(params.get(key))
    return Number.isFinite(x) && params.has(key) && x >= min && x <= max ? x : fallback
  }
  function connect(car, clean) {
    driver = car
    restoreClean = clean
    if (incoming) {
      driver.fixed = params.get('fixed') === '1'
      driver.multiplier = number('pace', 0.25, 2, 1)
      driver.constant = number('kmh', 5, 160, 50)
    }
  }
  function depart() {
    if (!enabled() || transfer || main.hasAttribute('data-wait')) return
    transfer = true
    const destination = line[1]
    present(here, destination)
    main.dataset.transfer = 'leaving'
    stay.focus({ preventScroll: true })
    leaveTimer = setTimeout(() => {
      const url = new URL('../' + stops[destination][0] + '/index.html', location.href)
      const args = {
        mode: 'ride',
        play: 1,
        line,
        via: here,
        weather: state.weather,
        season: state.season,
        time: state.daypart,
        comfort: state.comfort,
        quality: state.quality,
        curve: state.curve,
        radar: state.radar,
        fixed: +!!driver?.fixed,
        pace: driver?.multiplier ?? 1,
        kmh: driver?.constant ?? 50,
        clean: +!!restoreClean?.(),
        music: $('music').getAttribute('aria-pressed') === 'true' ? 1 : 0,
        volume: state.volume,
      }
      url.search = new URLSearchParams(args)
      location.replace(url.href)
    }, wait)
  }
  stay.onclick = () => {
    clearTimeout(leaveTimer)
    transfer = false
    delete main.dataset.transfer
    card.hidden = true
    draft = here
    commit()
    if (main.dataset.mode !== 'intro') $('view').focus({ preventScroll: true })
  }
  if (incoming) {
    main.dataset.transfer = 'arriving'
    present(previous, here)
    const status = $('status')
    const update = () => {
      card.querySelector('p').textContent = status.textContent
      if (!$('retry').hidden) {
        card.hidden = true
        delete main.dataset.transfer
      }
    }
    statusObserver = new MutationObserver(update)
    statusObserver.observe(status, { childList: true, subtree: true })
  }
  function arrive() {
    refresh()
    if (!incoming) return
    statusObserver?.disconnect()
    if (params.get('music') === '1') TourUI.music(true)
    if (params.get('clean') === '1') $('clean').click()
    toast(stops[here][3] + '　·　下一校区 ' + stops[line[1]][3], 3400)
    card.classList.add('open-sky')
    setTimeout(() => {
      if (main.dataset.transfer !== 'arriving') return
      delete main.dataset.transfer
      card.hidden = true
    }, 760)
    // A reload after arrival should not trigger another transfer overlay.
    shareLine(true)
  }
  return {
    open,
    enabled,
    depart,
    connect,
    arrive,
    box,
    get waiting() {
      return transfer || box.open
    },
    get label() {
      return enabled() ? stops[here][3] : ''
    },
    get next() {
      return enabled() ? stops[line[1]][3] : ''
    },
  }
})()
