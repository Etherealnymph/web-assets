const strokes = {
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  up: 'M5 15l7-7 7 7',
  down: 'M5 9l7 7 7-7',
  map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15M15 6v15',
  art: 'M4 4h14a2 2 0 012 2v12H6a2 2 0 100 4h14M4 20V6a2 2 0 012-2M8 14l3-4 2 2 2-3 3 5M8 8h.1',
  photo:
    'M3 7h4l2-3h6l2 3h4a1 1 0 011 1v11a1 1 0 01-1 1H3a1 1 0 01-1-1V8a1 1 0 011-1M16 13a4 4 0 11-8 0 4 4 0 018 0',
  sound: 'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q6 7 0 14',
  muted: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6l-6 6',
  settings:
    'M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11M12 6a2 2 0 11-4 0 2 2 0 014 0M17 12a2 2 0 11-4 0 2 2 0 014 0M10 18a2 2 0 11-4 0 2 2 0 014 0',
  walk: 'M15 4a1.8 1.8 0 11-3.6 0A1.8 1.8 0 0115 4M5 13l2-4 5-2 3 4 4 1M12 7l-2 7 5 3 1 5M10 14l-2 4-4 3',
  fly: 'M3 5h6M15 5h6M6 5v4l6 3 6-3V5M3 19h6m6 0h6m-15 0v-4l6-3 6 3v4M10 10h4v4h-4z',
  rail: 'M4 19V7a3 3 0 013-3h10a3 3 0 013 3v12M3 16h18M4 11h16M7 20l3-4m7 4l-3-4M8 13.5h1m6 0h1',
  boat: 'M2 16h20l-4 4H5zM11 16V3l8 10h-8M8 6l-5 7h5',
  eye: 'M1.5 12Q12-5 22.5 12Q12 29 1.5 12M15 12a3 3 0 11-6 0 3 3 0 016 0',
  play: 'M7 4l13 8-13 8z',
  pause: 'M7 4h3v16H7zM14 4h3v16h-3z',
  stop: 'M5 5h14v14H5z',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  loop: 'M3 11V9a4 4 0 014-4h13m-3-3l3 3-3 3M21 13v2a4 4 0 01-4 4H4m3-3l-3 3 3 3',
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  downView: 'M5 5h14v14H5zM2 12h6m8 0h6M12 2v6m0 8v6M12 12h.1',
  rotate: 'M20 6v6h-6M20 12a8 8 0 10-2.3 5.7M12 9l2 3-2 3-2-3z',
  centre: 'M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 11-16 0 8 8 0 0116 0',
  door: 'M2 20h20M5 20V4h11v16M9 20V7l7-3v16M12 13h.3M19 6v14',
  time: 'M21 12a9 9 0 11-18 0 9 9 0 0118 0M12 6v6l4 3',
  window: 'M3 5h18v14H3zM3 9h18m-14 3h4v4H7z',
  expand: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
}
export function icon(name) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    strokes[name] +
    '"/></svg>'
  )
}
const $ = (s) => document.querySelector(s)
const ID = 'virworld-paintings',
  key = ID + '.prefs'
const channel = 'https://etherealnymph.github.io/web-assets/virworld/'
const version = '1.1.0',
  release = { '1.1.0': { date: '2026-12-27' } }
export const settings = {
  definition: matchMedia('(pointer:coarse)').matches ? '0' : '1',
  theme: 'dark',
  font: '16',
  windowSize: '0',
  swipe: '1',
  rails: true,
  loop: true,
  rate: 1,
  weather: 0,
}
try {
  const saved = JSON.parse(localStorage.getItem(key))
  if (saved && typeof saved === 'object')
    for (const k of Object.keys(settings)) {
      if (typeof settings[k] === typeof saved[k]) settings[k] = saved[k]
    }
} catch {}
export function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(settings))
  } catch {}
}
function parse(v) {
  return /^\d+\.\d+\.\d+$/.test(v) ? v.split('.').map(Number) : null
}
async function updates() {
  const b = $('#check'),
    link = $('#download'),
    info = $('#updateStatus')
  const c = new AbortController(),
    timer = setTimeout(() => c.abort(), 6500)
  b.disabled = true
  link.hidden = true
  info.textContent = '正在检查更新…'
  b.textContent = '检查中'
  try {
    const response = await fetch(channel + 'version.json', {
      signal: c.signal,
      cache: 'no-store',
      credentials: 'omit',
    })
    if (!response.ok) throw Error()
    const data = await response.json(),
      remote = parse(data.version),
      here = parse(version)
    const iso = new Date(data.date)
    if (
      data.id !== ID ||
      data.platform !== 'web' ||
      data.channel !== 'stable' ||
      !remote ||
      !here ||
      !/^\d{4}-\d\d-\d\d$/.test(data.date) ||
      Number.isNaN(iso.valueOf()) ||
      iso.toISOString().slice(0, 10) !== data.date
    )
      throw Error()
    const first = remote.findIndex((v, i) => v !== here[i])
    if (first !== -1 && remote[first] > here[first]) {
      info.textContent =
        '发现新版本 ' +
        data.version +
        ' · ' +
        data.date +
        '　' +
        (typeof data.note === 'string' ? data.note : '')
      link.hidden = false
      link.href = channel + 'paintings.html?scroll=' + document.body.dataset.paint
    } else info.textContent = '已是最新版本'
    b.textContent = '检查更新'
  } catch {
    info.textContent = '检查失败，请检查网络或稍后重试。'
    b.textContent = '重试'
  } finally {
    clearTimeout(timer)
    b.disabled = false
  }
}
export function setUpDesk(refresh) {
  for (const el of document.querySelectorAll('[data-ico]'))
    el.insertAdjacentHTML('afterbegin', icon(el.dataset.ico))
  const root = document.documentElement
  const os = matchMedia('(prefers-color-scheme: dark)')
  const apply = () => {
    root.dataset.theme =
      settings.theme === 'auto' ? (os.matches ? 'dark' : 'light') : settings.theme
    root.style.fontSize = settings.font + 'px'
  }
  os.addEventListener('change', apply)
  for (const el of document.querySelectorAll('.pref-grid select')) {
    if (!Array.from(el.options).some((o) => o.value === settings[el.id]))
      settings[el.id] = el.options[0].value
    el.value = settings[el.id]
    el.onchange = () => {
      settings[el.id] = el.value
      persist()
      apply()
      if (el.id === 'definition') refresh()
    }
  }
  apply()
  $('#version').textContent = version
  $('#releaseDate').textContent = release[version]?.date ?? '待确认'
  $('#check').onclick = updates
  $('#openWindow').onclick = () => {
    const w = +settings.windowSize
    window.open(
      location.href,
      '_blank',
      w ? 'noopener,popup,width=' + w + ',height=' + (w === 1920 ? 1080 : w * 0.625) : 'noopener',
    )
  }
  $('#fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await root.requestFullscreen()
      $('#helpDialog').close()
    } catch {
      $('#updateStatus').textContent = '此浏览器未允许全屏。'
    }
  }
  document.addEventListener('fullscreenchange', () => {
    $('#fullscreen').innerHTML = icon('expand') + (document.fullscreenElement ? '退出全屏' : '全屏')
  })
  if (!document.fullscreenEnabled) $('#fullscreen').hidden = true
  const rootLink = $('#galleryRoot')
  if (location.pathname === '/paintings.html') {
    rootLink.href = './index.html'
    rootLink.title = '返回澜港'
    rootLink.setAttribute('aria-label', '返回澜港')
  }
  const sound = $('#sound')
  function audioLabel() {
    sound.querySelector('svg').outerHTML = icon(sound.dataset.sound === 'on' ? 'sound' : 'muted')
    $('#soundSmall').innerHTML =
      icon(sound.dataset.sound === 'on' ? 'sound' : 'muted') +
      (sound.dataset.sound === 'on' ? '关闭环境声' : '开启环境声')
  }
  new MutationObserver(audioLabel).observe(sound, {
    attributes: true,
    attributeFilter: ['data-sound'],
  })
  audioLabel()
  $('#soundSmall').onclick = () => sound.click()
  $('#savePhoto').onclick = () => {
    $('#helpDialog').close()
    $('#photo').click()
  }
  const title = $('#switchScroll')
  const close = () => {
    $('#frame').classList.remove('choose')
    title.setAttribute('aria-expanded', 'false')
  }
  title.onclick = () => {
    const open = $('#frame').classList.toggle('choose')
    title.setAttribute('aria-expanded', String(open))
    if (open) $('#scrolls button[aria-current=true]')?.focus({ preventScroll: true })
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!title.contains(e.target) && !$('#scrolls').contains(e.target)) close()
      if (!$('#tuning').contains(e.target) && !$('#rate').contains(e.target))
        $('#tuning').hidden = true
    },
    true,
  )
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      close()
      $('#tuning').hidden = true
    }
  })
  $('#scrolls').addEventListener('click', close)
}
