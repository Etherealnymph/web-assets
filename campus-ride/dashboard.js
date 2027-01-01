/* Light shell. It stays usable while geometry is unpacked, or if WebGL is missing. */
window.TourUI = (() => {
  'use strict'
  const site = window.site,
    app = window.edition
  const $ = (id) => document.getElementById(id),
    root = document.documentElement,
    main = $('app')
  const marks = {
    stop: 'M5 5h14v14H5z',
    drone:
      'M5 6l14 12M5 18 19 6M9 5a4 3 0 1 1-8 0 4 3 0 1 1 8 0ZM23 5a4 3 0 1 1-8 0 4 3 0 1 1 8 0ZM9 19a4 3 0 1 1-8 0 4 3 0 1 1 8 0ZM23 19a4 3 0 1 1-8 0 4 3 0 1 1 8 0Z',
    door: 'M3 21V3h13v18M11 3v18M8 12v.5M15 12h7m-3-3 3 3-3 3',
    guide: 'M4 21 12 3l8 18-8-5z',
    up: 'M12 20V4M5 11l7-7 7 7',
    down: 'M12 4v16m-7-7 7 7 7-7',
    back: 'M19 12H5m7-7-7 7 7 7',
    play: 'M6.5 4v16l13-8z',
    pause: 'M8 5v14m8-14v14',
    map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
    ride: 'M2 17c4 0 5-12 10-12s4 12 10 12M2 20c6 0 7-11 10-11s2 11 10 11M7 14v6m10-6v6',
    walk: 'M13.6 6a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 1 0 0 3.8ZM6 13l1-3.2L12 8l3 4 4 1.2m-7-5.1-2 6.2 5 2.5 1.4 4.5m-7.1-5.6L8 19l-3 2',
    movie: 'M2 6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM10 9l5 3-5 3z',
    open: 'M14 3h7v7m0-7L9 15M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5',
    muted: 'M4 4l16 16M11 5l2-1v3M8 8H4v8h4l5 4v-7m4-6q3 3 1.5 7',
    sound: 'M13 4 8 8H4v8h4l5 4ZM16 8q4 4 0 8m3-11q6 7 0 14',
    full: 'M3 9V3h6m6 0h6v6m0 6v6h-6M3 15v6h6',
    shrink: 'M3 9h6V3m6 0v6h6m0 6h-6v6M9 21v-6H3',
    camera: 'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    settings:
      'M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9M10 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0M12 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    focus: 'M12 2v5m0 10v5M2 12h5m10 0h5m-2 0a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
    clean: 'M2 11s3-6 10-6 10 6 10 6-3 7-10 7S2 11 2 11ZM15 11.5a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    fast: 'M4 6l6 6-6 6M13 6l6 6-6 6',
    again: 'M4 5v6h6M4.1 11a8 8 0 1 1 2 7.4',
    close: 'M5 5l14 14M5 19 19 5',
    go: 'M5 12h14m-7-7 7 7-7 7',
    pin: 'M12 22c-4-5-7-8-7-13a7 7 0 0 1 14 0c0 5-3 8-7 13ZM14 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  }
  const icon = (k) =>
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + marks[k] + '"/></svg>'
  const glyph = (id, k, label = '') => {
    const e = $(id)
    if (e.dataset.icon === k && e.textContent === label && e.firstElementChild) return
    e.innerHTML = icon(k) + label
    e.dataset.icon = k
  }
  for (const e of document.querySelectorAll('[data-icon]'))
    e.insertAdjacentHTML('afterbegin', icon(e.dataset.icon))
  const clock = (t) =>
    [Math.floor(t / 60), Math.floor(t % 60)].map((n) => String(n).padStart(2, '0')).join(':')
  $('duration').textContent = clock(site.duration)
  $('distance').textContent = site.chapters.length + (site.places?.length || 0) + ' 处地标'
  const state = {
    theme: 'dark',
    size: 16,
    width: 0,
    quality: -1,
    sense: 100,
    direction: site.zh ? -1 : 1,
    volume: 52,
    comfort: site.sightseeing ? 3 : 1,
    radar: 1,
    curve: 1,
    repeat: 1,
    weather: 0,
    daypart: 1,
    season: site.zh ? 1 : 2,
    photo: 1920,
  }
  const key = site.id + '.preferences'
  const system = matchMedia('(prefers-color-scheme: light)')
  const times = ['清晨', '白天', '黄昏', '夜晚'],
    seasons = ['春季', '夏季', '秋季', '冬季']
  const timeKeys = ['dawn', 'day', 'dusk', 'night'],
    seasonKeys = ['spring', 'summer', 'autumn', 'winter']
  const fields = [
    ['daypart', '时段', times.map((s, i) => [i, s])],
    ['season', '季节', seasons.map((s, i) => [i, s])],
    ['weather', '天气', TourWeather.names.map((name, i) => [i, name])],
    [
      'quality',
      '画质',
      [
        [-1, '自动'],
        [0, '流畅'],
        [1, '均衡'],
        [2, '精细'],
        [3, '超清'],
      ],
    ],
    [
      'photo',
      '照片分辨率',
      [
        [0, '当前画面'],
        [1920, '高清 · 长边 1920'],
        [3840, '超清 · 长边至多 3840'],
      ],
    ],
    [
      'sense',
      '转头灵敏度',
      [
        [60, '舒缓'],
        [100, '标准'],
        [145, '快速'],
      ],
    ],
    [
      'direction',
      '滑动方向',
      [
        [1, '向右滑向右看'],
        [-1, site.zh ? '画面跟随拖动' : '拖动画面'],
      ],
    ],
    [
      'comfort',
      '乘车视角',
      [
        ...(site.sightseeing ? [[3, '平稳导览']] : []),
        [1, '稳定前视'],
        [2, '随坡俯仰'],
        [0, '电影运镜'],
      ],
    ],
    [
      'repeat',
      '行驶方式',
      [
        [1, '循环行驶'],
        [0, '单圈停车'],
      ],
    ],
    [
      'curve',
      '弯道缓速',
      [
        [1, '提前减速'],
        [0, '不减速'],
      ],
    ],
    [
      'radar',
      '小地图',
      [
        [1, '显示'],
        [0, '隐藏'],
      ],
    ],
    [
      'theme',
      '主题',
      [
        ['dark', '夜间'],
        ['light', '日间'],
        ['system', '跟随系统'],
      ],
    ],
    [
      'size',
      '字体大小',
      [
        [14, '小'],
        [16, '标准'],
        [18, '大'],
        [20, '特大'],
      ],
    ],
    [
      'width',
      '默认窗口大小',
      [
        [0, '铺满窗口'],
        [1920, '1920 像素宽'],
        [1440, '1440 像素宽'],
        [1080, '1080 像素宽'],
      ],
    ],
  ]
  try {
    const saved = JSON.parse(localStorage.getItem(key)) || {}
    // Older saves included the old default even when only the volume changed.
    if (site.zh) {
      if (!saved.dragRevision) delete saved.direction
      state.dragRevision = 1
    }
    for (const [k, , opts] of fields) if (opts.some((o) => o[0] === saved[k])) state[k] = saved[k]
    if (saved.cameraRevision !== 2) state.comfort = site.sightseeing ? 3 : 1
    state.cameraRevision = 2
    if (Number.isInteger(saved.volume)) state.volume = Math.max(0, Math.min(100, saved.volume))
  } catch {}
  const query = new URLSearchParams(location.search)
  if (query.has('via') && query.has('line')) {
    for (const [k, , opts] of fields)
      if (
        ['comfort', 'quality', 'curve', 'radar'].includes(k) &&
        query.has(k) &&
        opts.some(([n]) => n === Number(query.get(k)))
      )
        state[k] = Number(query.get(k))
    if (query.has('volume') && /^\d{1,3}$/.test(query.get('volume')))
      state.volume = Math.min(100, Number(query.get('volume')))
  }
  if (query.has('line')) state.repeat = 1
  const initialWeather = query.get('weather')
  const weatherKey = ['clear', 'cloudy', 'fog', 'rain', 'snow', 'sunset', 'starry'].indexOf(
    initialWeather,
  )
  if (weatherKey >= 0) state.weather = weatherKey
  else if (/^[0-6]$/.test(initialWeather)) state.weather = Number(initialWeather)
  const presetTime = () => (state.weather === 5 ? 2 : 3)
  if (state.weather >= 5) state.daypart = presetTime()
  for (const [key, name, options] of [
    ['daypart', 'time', timeKeys],
    ['season', 'season', seasonKeys],
  ]) {
    const token = query.get(name)
    const index = options.indexOf(token)
    if (index >= 0) state[key] = index
    if (/^[0-3]$/.test(token)) state[key] = Number(token)
  }
  if (state.weather >= 5 && state.daypart !== presetTime()) state.weather = 0
  const track = $('track'),
    dialog = $('settings'),
    atlas = $('atlas')
  function apply() {
    root.dataset.theme =
      state.theme === 'system' ? (system.matches ? 'light' : 'dark') : state.theme
    root.style.fontSize = state.size + 'px'
    root.style.setProperty('--window', state.width ? state.width + 'px' : '100%')
    main.dataset.radar = state.radar
    track.volume = state.volume * 0.01
  }
  apply()
  system.addEventListener?.('change', apply)
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {}
  }
  let timeout
  function toast(message, ms = 2850) {
    const e = $('notice')
    e.textContent = message
    e.hidden = false
    clearTimeout(timeout)
    const id = (timeout = setTimeout(() => (e.hidden = true), ms))
    // A walk hint can be dismissed as soon as the visitor moves, without
    // taking down a newer weather, navigation or accessibility message.
    return () => {
      if (id !== timeout) return
      clearTimeout(id)
      e.hidden = true
    }
  }
  let requested = false
  function music(on = !requested) {
    requested = on
    const e = $('music')
    glyph('music', on ? 'sound' : 'muted')
    e.title = (on ? '关闭' : '开启') + '配乐 (B)'
    e.setAttribute('aria-label', e.title)
    e.setAttribute('aria-pressed', on)
    if ($('sound-option')) {
      $('sound-option').textContent = on ? '关闭配乐' : '开启配乐'
      $('sound-option').setAttribute('aria-pressed', on)
    }
    if (on && !document.hidden) {
      track.play().catch((err) => {
        if (err.name !== 'AbortError') {
          music(false)
          toast(
            err.name === 'NotAllowedError'
              ? '浏览器已暂停配乐，按 B 继续。'
              : '音频无法播放，请检查本地配乐文件。',
          )
        }
      })
    } else track.pause()
  }
  $('music').onclick = () => music()
  document.addEventListener('visibilitychange', () => music(requested))
  const fullscreen = $('full')
  fullscreen.hidden = !document.fullscreenEnabled
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      toast('当前窗口无法全屏')
    }
  }
  document.addEventListener('fullscreenchange', () => {
    const on = !!document.fullscreenElement
    glyph('full', on ? 'shrink' : 'full')
    fullscreen.title = (on ? '退出' : '') + '全屏 (F)'
    fullscreen.setAttribute('aria-label', fullscreen.title)
  })
  let checking
  const versionParts = (v) =>
    typeof v === 'string' && /^\d{1,6}\.\d{1,6}(?:\.\d{1,6})?$/.test(v)
      ? v.split('.').map(Number)
      : null
  function newer(a, b) {
    for (let i = 0; i < 3; i++) {
      const delta = (a[i] || 0) - (b[i] || 0)
      if (delta) return delta > 0
    }
    return false
  }
  async function checkUpdate(button) {
    if (checking) return
    const status = dialog.querySelector('[data-result]'),
      source = app.updateBase
    status.replaceChildren()
    if (!source) {
      status.textContent = '尚未配置更新源。'
      return
    }
    const abort = (checking = new AbortController())
    button.disabled = true
    button.textContent = '检查中…'
    status.textContent = '正在读取网页稳定版信息…'
    const timeout = setTimeout(() => abort.abort(), 7000)
    try {
      if (!navigator.onLine) throw Error('offline')
      const response = await fetch(source + 'version.json', {
        cache: 'no-store',
        credentials: 'omit',
        signal: abort.signal,
      })
      if (!response.ok) throw Error('http')
      const info = await response.json(),
        local = versionParts(app.version),
        remote = versionParts(info.version)
      if (
        info.id !== app.id ||
        info.platform !== 'web' ||
        info.channel !== 'stable' ||
        !remote ||
        !local ||
        !/^\d{4}-\d{2}-\d{2}$/.test(info.date) ||
        new Date(info.date).toISOString().slice(0, 10) !== info.date
      )
        throw Error('version')
      if (!newer(remote, local)) {
        status.textContent = '已是最新版本'
        return
      }
      status.textContent =
        '可更新至 ' +
        info.version +
        ' · ' +
        info.date +
        (typeof info.note === 'string' && info.note ? '　' + info.note.slice(0, 320) : '')
      const link = document.createElement('a')
      link.textContent = '前往更新 ↗'
      link.href = source + 'index.html'
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      status.append(link)
    } catch {
      status.textContent = !navigator.onLine
        ? '当前离线，连接网络后可重试。'
        : abort.signal.aborted
          ? '检查超时，请重试。'
          : '检查失败。请确认网络或稍后重试。'
      button.textContent = '重试'
    } finally {
      if (button.disabled && button.textContent !== '重试') button.textContent = '检查更新'
      button.disabled = false
      clearTimeout(timeout)
      if (checking === abort) checking = null
    }
  }
  dialog.addEventListener('close', () => {
    checking?.abort()
    checking = null
  })

  const closeButton =
    '<button class="close" data-close aria-label="关闭">' + icon('close') + '</button>'
  for (const box of [atlas, dialog]) {
    box.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) box.close()
      else if (e.target === box) {
        const r = box.getBoundingClientRect()
        if (e.clientX < r.x || e.clientX > r.right || e.clientY < r.y || e.clientY > r.bottom)
          box.close()
      }
    })
    box.addEventListener('close', () => {
      if (main.dataset.mode !== 'intro') $('view').focus({ preventScroll: true })
    })
  }
  const release = app.releases[app.version]
  dialog.innerHTML =
    '<div class="cap"><h2 id="settings-title">游览设置</h2>' +
    closeButton +
    '</div>' +
    '<div class="scroll"><div class="preferences">' +
    fields
      .map(
        ([k, label, opts]) =>
          '<label>' +
          label +
          '<select data-pref="' +
          k +
          '">' +
          opts
            .map(
              ([n, text]) =>
                '<option value="' +
                n +
                '"' +
                (n === state[k] ? ' selected' : '') +
                '>' +
                text +
                '</option>',
            )
            .join('') +
          '</select></label>',
      )
      .join('') +
    '<button id="sound-option" aria-pressed="false">开启配乐</button><label>配乐音量<input data-pref="volume" type="range" min="0" max="100" value="' +
    state.volume +
    '"></label></div>' +
    '<section class="help"><h3>怎么逛校园</h3>' +
    '<p>上车后点“开始”或按空格发车。再按一次暂停，点“结束”或方形停止键回到封面。点速度选择随坡变速或目标时速，按 + 或 − 调整。弯道缓速会在急转前减速，出弯后恢复。关闭后可严格定速。方向键左右跳五秒，X 结束乘车。</p><p>点天气图标组合时段、季节和天气。按 J 换时段、H 换季节、Y 换天气。晚霞和星夜会同时调整时段。默认稳定前视。拖动环顾，双指或滚轮变焦。按 C 选择单校区或跨校区线路。跨区时，每校区跑一圈后自动换乘。按 N 切换单圈停车和循环行驶。按 G 预约下一站，列车会逐渐减速，停稳后自动下车。再按 G 可取消。Shift + G 就地下车。步行时按 G 回到列车。</p>' +
    '<p>步行用 WASD 或左下摇杆，按住 Shift 加速。方向键转头，R 回正，M 选地标或地图上的任意地点。步行时选“指路”，沿地面箭头行走。点方向提示可面向下一处路标。按 V 或点“沿路走”可跟随路线，手动移动随时接管。</p>' +
    (site.rooms
      ? (site.key === 'z'
          ? '<p><b>游览路线</b>　按 M 打开地图。点“游览路线”选择四条步行路线或空中巡航。点站名换起点，沿途按 V 去下一站。搜“高三”“一饭”“二饭”可直达教学区和饭堂。</p>'
          : '<p><b>步行路线</b>　M 打开地图，点“游览路线”，选“校园生活”能从食堂逛到宿舍。点站名换起点，到站后按 V 去下一站。食堂直接走进去，靠近有书的餐桌按 E 坐下。</p>') +
        '<p><b>室内参观</b>　在地图筛选教学楼、图书馆或宿舍。走向正门、点门或按 I 进入。走回门口、点出口或按 I、G 出楼。点椅子可选座，E 就座或起身，K 开关灯。点床梯、护栏或按 X 看上铺，点“下床”或移动回到床边。</p>' +
        (site.zh ? '<p><b>楼层图</b>　封面点“选楼参观”，在楼内按 V。选择房间或连廊后可以直接前往，也可以从当前位置步行。按 Page Up 或 Page Down 沿楼梯上下楼，按 L 到最近的梯口或门口。按 Esc 或手动移动停止引路。</p>' : '<p><b>看书与上课</b>　L 在教室换板书，在馆内翻书，在寝室开合窗帘。点左、右页也能翻阅，按 M 查看书页里的地点。点走廊导览板可在地图定位。有“看大屏”的讲堂按 V 放大，左右方向键翻页，再按 V 收起。</p>') +
        '<p>' +
        ({
          z: '在步行模式点“选楼梯”可直达各楼梯口。剖面图与第一人称使用同一份校园模型，编号仅供游览。',
          s: '阳光餐厅的两面墙讲述成电食堂变迁。欣苑和北区宿舍可点门牌或按 V 比较三、四、六人间。主楼和图书馆的南北门都能进出。',
          p: '学生大食堂的休闲餐厅在一层西侧。青溪、丹阳、蓝田和紫云可看四种寝室。澄月学园 5 至 8 舍点门牌或按 V 切换单、双人间。',
          y: '一食堂和四食堂都能步行进入。一教可点展板看机械演示，三教沿楼梯上回廊，往前走进光学演示教室。留学生宿舍可按 V 切换单、双人间。',
        }[site.key] || '') +
        (site.zh ? '</p>' : '室内参照公开资料搭建，宿舍为样板间。</p>')
      : '<p>地图里带门图标的教学楼可参观。靠近教学楼按 I 进出，E 坐下或起身，L 换板书，K 控制灯光。右侧阅览室可以坐下看导览册，点左页回看，点右页或按 L 翻页，M 在地图上查看该页地标。室内为参考实拍绘制的示意空间。</p>') +
    '<p>U 放飞无人机或返航。WASD 或左摇杆平移，E 上升，Q 下降。轻点微调，长按连续升降，按住 Shift 加速。T 俯视，G 就近落地。地图选点后点无人机图标，镜头会对准地标。O 开关环绕，平移或转头可随时接管。</p>' +
    (document.getElementById('cruise')
      ? '<p>无人机升空后点“巡航”或按 V，沿地图上的蓝色虚线自动飞行。再按 V 在空中暂停或继续，按 G 到访当前标注的地标，U 回到原位。</p>'
      : '') +
    '<p>P 保存风景照（不含操作面板及指路箭头）　Z 隐藏界面　B 配乐　F 全屏　? 帮助</p></section>' +
    '<section class="version"><h3>' +
    app.title +
    '</h3><p>版本号 ' +
    app.version +
    '　更新日期 ' +
    (release?.date || '待确认') +
    '</p>' +
    '<div class="links"><button data-update>检查更新</button><a target="_blank" rel="noopener noreferrer" href="https://etherealnymph.github.io/web-projects/index.html">作者 Etherealnymph ' +
    icon('open') +
    '</a></div>' +
    '<div data-result role="status"></div><p>' +
    release.note +
    '</p></section>' +
    '<section class="source"><h3>关于场景</h3><p>' +
    (site.key === 'h'
      ? '根据 <a href="https://github.com/WangXizhe-dev/HUST-Campus-Coaster" target="_blank" rel="noopener noreferrer">WangXizhe-dev 原作</a>适配。三维模型与轨迹按 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> 使用，网页简化网格并重新实现材质和步行系统。可在主校区自由步行，沿山径、校园路、湖岸和新增围墙探索。<a href="NOTICE.md" target="_blank" rel="noopener">地形与授权</a> · <a href="HUST-source.zip" download>原作源码与布局</a>'
      : '参照校园导览图、卫星影像、公开实拍和地图数据搭建。建筑高度及植被为估计，过山车为虚构设施。<a href="SOURCES.md" target="_blank" rel="noopener">实景依据与差异</a>') +
    '</p><p>仅供虚拟游览。地图 © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap 贡献者</a> · ODbL　' +
    (site.key === 'h'
      ? '<a href="NOTICE.md" target="_blank" rel="noopener">Copernicus DEM</a>'
      : '<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener noreferrer">Mapzen · SRTM / USGS</a>') +
    '　<a href="../campus-ride/THREE-LICENSE.txt" target="_blank" rel="noopener">Three.js</a></p></section></div>'
  $('sound-option').onclick = () => music()
  const climate = TourWeather.picker(
    $('weather'),
    state.weather,
    (index) => {
      const select = dialog.querySelector('[data-pref="weather"]')
      select.value = index
      select.dispatchEvent(new Event('input', { bubbles: true }))
    },
    main,
  )
  // Keep all climate controls in one place. Changing a season leaves
  // the popover open so that a second choice can follow immediately.
  const panel = climate.panel
  panel.classList.add('climate-panel')
  panel.setAttribute('aria-label', '时段、季节和天气')
  const sky = document.createElement('div')
  sky.className = 'sky-row'
  sky.append(...Array.from(panel.children))
  const choose = (key, i) => {
    const input = dialog.querySelector('[data-pref="' + key + '"]')
    input.value = i
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }
  const header = (name, hotkey) => {
    const h = document.createElement('h3')
    h.innerHTML = name + '<kbd>' + hotkey + '</kbd>'
    panel.append(h)
  }
  for (const [key, title, letter, labels] of [
    ['daypart', '时段', 'J', times],
    ['season', '季节', 'H', seasons],
  ]) {
    header(title, letter)
    const group = document.createElement('div')
    group.className = 'climate-row'
    group.setAttribute('role', 'group')
    group.setAttribute('aria-label', title)
    labels.forEach((label, i) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.dataset[key] = i
      b.onclick = () => {
        choose(key, i)
        b.blur()
      }
      group.append(b)
    })
    panel.append(group)
    climate[key] = () => {
      climate.hide()
      choose(key, (state[key] + 1) % 4)
    }
  }
  header('天气', 'Y')
  panel.append(sky)
  climate.text = () =>
    seasons[state.season] + ' · ' + times[state.daypart] + ' · ' + TourWeather.names[state.weather]
  function updateClimate() {
    climate.apply(state.weather)
    const label = '时段 J · 季节 H · 天气 Y　' + climate.text()
    $('weather').title = label
    $('weather').setAttribute('aria-label', label)
    for (const key of ['daypart', 'season', 'weather']) {
      dialog.querySelector('[data-pref="' + key + '"]').value = state[key]
      panel
        .querySelectorAll('[data-' + key + ']')
        .forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset[key]) === state[key]))
    }
  }
  updateClimate()
  const input = dialog.querySelector('[data-update]')
  input.onclick = () => checkUpdate(input)
  dialog.addEventListener('input', (e) => {
    const k = e.target.dataset.pref
    if (!k) return
    state[k] = k === 'theme' ? e.target.value : Number(e.target.value)
    if (k === 'weather' && state.weather >= 5) state.daypart = presetTime()
    if (k === 'daypart' && state.weather >= 5 && state.daypart !== presetTime()) state.weather = 0
    if (['daypart', 'season', 'weather'].includes(k)) updateClimate()
    apply()
    save()
    main.dispatchEvent(new CustomEvent('preference', { detail: k }))
  })
  $('options').onclick = () => {
    if (!atlas.open) {
      dialog.showModal()
      dialog.querySelector('.scroll').scrollTop = 0
    }
  }
  $('retry').onclick = () => location.reload()
  function report(label, percent) {
    $('status').textContent = label
    if (percent >= 0) $('progress').value = percent
  }
  function fail(err) {
    console.error(err)
    report(err.message || '场景加载中断。请使用支持 WebGL 2 的浏览器。')
    $('progress').hidden = true
    $('retry').hidden = false
  }
  return {
    $,
    root,
    main,
    icon,
    glyph,
    clock,
    dialog,
    atlas,
    toast,
    state,
    report,
    fail,
    closeButton,
    climate,
    music,
  }
})()
