/* The gallery works with JS disabled. The door list loads only the three
 * small station files on demand and works directly from a file:// page. */
;(() => {
  const $ = (id) => document.getElementById(id)
  const { normalized, keywords, dormPlan, reading, learning, samples, sampleQuery } =
    window.CampusBuildings
  const filters = [$('campus'), $('view')]
  const cards = document.querySelectorAll('#views a')
  const sites = ['uestc-shahe', 'zju-zijingang', 'zju-yuquan']
  const search = [$('q'), $('school'), $('kind'), $('beds'), $('facility')]
  const groups = []
  let directory,
    missing = [],
    current = ''

  function photos() {
    let matched = 0
    for (const card of cards) {
      card.hidden = filters.some((f) => f.value && f.value !== card.dataset[f.id])
      if (!card.hidden) matched++
    }
    $('found').textContent = matched + ' 处'
  }
  function loadSite(folder) {
    // Every map exports window.site. Finish reading one before the next.
    return new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = '../' + folder + '/site.js'
      const finish = () => {
        const data = window.site
        delete window.site
        script.remove()
        resolve(data?.id === folder && data?.rooms?.length ? data : null)
      }
      script.onload = script.onerror = finish
      document.head.append(script)
    })
  }
  function el(tag, txt, cls) {
    const item = document.createElement(tag)
    if (txt) item.textContent = txt
    if (cls) item.className = cls
    return item
  }
  function link(base, query, text, cls, description) {
    const a = el('a', text, cls)
    a.href = base + new URLSearchParams(query)
    a.setAttribute('aria-label', description)
    return a
  }
  const labels = {
    448480118: '中庭与窗廊',
    232499325: '紫金港剧场',
    529029530: '讲堂与校史廊',
    28728155: '永谦小剧场',
    288874058: '117 演讲厅',
    28728158: '信电与机械展廊',
    161325273: '临水报告厅',
    187759167: '学术交流中心',
  }
  function roomChoice(site, room, main, tag, li) {
    const extra = [...li.querySelectorAll('.sample,.extra')]
    const links = [main, ...extra]
    const items = samples(site.key, room).map((sample, i) => ({
      ...sample,
      href: links[i].href,
      label: i ? sample.label : tag,
    }))
    const display = main.querySelector('small')
    const title = main.getAttribute('aria-label')
    let selected
    return (request) => {
      const matching = items.filter(request.matches)
      const hit = matching[0]
      if (!hit) return false
      const { active, feature } = request
      const key = active ? matching.map((x) => x.variant).join(',') + '|' + feature : ''
      if (selected !== key) {
        selected = key
        main.href = hit.href
        display.textContent =
          hit.label + (feature === 'balcony' ? ' · 阳台' : feature === 'laundry' ? ' · 洗衣房' : '')
        main.setAttribute(
          'aria-label',
          active ? site.area + ' ' + room[1] + '，进入' + display.textContent : title,
        )
        // Keep a second valid option, e.g. triple and quad with shared facilities.
        extra.forEach((link, i) => {
          link.hidden = !matching.slice(1).includes(items[i + 1])
        })
      }
      return true
    }
  }
  function listing(site, room) {
    const [stop, name, , , , kind, id] = room
    const place = site.chapters[stop] || site.places[stop - site.chapters.length]
    const annex = reading[name]
    const sample = kind === 'dorm' ? dormPlan(site.key, room) : null
    const tag =
      sample?.title ??
      (sample
        ? sample.switchTo
          ? '双人间'
          : sample.layout.startsWith('loft')
            ? '四人间'
            : sample.label.replace(' · 示意', '').replace('样板间', '间')
        : annex
          ? kind === 'classroom'
            ? name === '西一教学楼'
              ? '阶梯教室'
              : '教学空间'
            : name === '沙河图书馆'
              ? '花园阅览区'
              : name === '玉泉图书馆'
                ? '两层书库'
                : name === '主图书馆'
                  ? '三层中庭'
                  : '阅览区'
          : kind === 'library'
            ? name === '基础图书馆'
              ? '旋梯阅览厅'
              : labels[id] || '图书馆'
            : labels[id] || learning[id]?.[0] || '教学空间')
    const li = el('li'),
      base = '../' + site.id + '/index.html?',
      locationName = site.area + ' ' + name
    const main = link(
      base,
      { mode: 'inside', room: name },
      name,
      'entry',
      locationName + '，进入' + tag,
    )
    if (sample) main.title = CampusBuildings.description(site, room, place[6], true)
    main.append(el('small', tag))
    li.append(main)
    if (annex) {
      li.append(
        link(
          base,
          { mode: 'inside', room: annex.title },
          annex.level + '\n' + annex.title,
          'extra',
          locationName + '，进入' + annex.caption + annex.title,
        ),
      )
    } else if (sample?.beds) {
      for (const kind of ['triple', 'six']) {
        const plan = dormPlan(site.key, room, kind)
        li.append(
          link(
            base,
            { mode: 'inside', room: name, sample: kind },
            plan.title,
            'sample',
            locationName + '，进入' + plan.title + '，' + plan.washroom,
          ),
        )
      }
    } else if (sample?.switchTo) {
      li.append(
        link(
          base,
          { mode: 'inside', room: name, sample: 'single' },
          '单人间',
          'extra',
          locationName + '，进入单人间',
        ),
      )
    }
    const [front = '门前', rear, rearName] =
      annex?.doors || (name === '沙河主楼' ? ['南侧', '北门', '主楼北门'] : [])
    const walk = link(
      base,
      { mode: 'walk', stop },
      front,
      'foot',
      locationName + '，' + front + '步行',
    )
    const other = rear ? site.places.findIndex(([title]) => title === rearName) : -1
    const aliases = []
    li.append(walk)
    if (other >= 0) {
      const second = site.chapters.length + other
      li.append(
        link(
          base,
          { mode: 'walk', stop: second },
          rear,
          'foot alternate',
          locationName + '，从' + rear + '一侧步行',
        ),
      )
      aliases.push(rearName, name + rear)
      if (kind === 'library') aliases.push(name.replace('图书馆', '馆') + rear, '图书馆' + rear)
      if (name === '沙河主楼') aliases.push('主楼后花园', '主楼后门')
    }
    const air = link(
      base,
      { mode: 'air', stop, orbit: 1 },
      '环绕',
      'fly',
      locationName + '，无人机环绕',
    )
    li.append(air)
    const locality =
      (site.key === 's' ? '成电 电子科大 uestc ' : '浙大 zju ') +
      site.campus +
      ' ' +
      site.city +
      ' ' +
      site.area +
      ' ' +
      site.en
    const words = [
      normalized(locality),
      keywords(site, place[0], room),
      normalized(tag),
      ...aliases.map(normalized),
    ].join('|')
    const choose = sample ? roomChoice(site, room, main, tag, li) : null
    return { li, kind, words, choose, prefix: site.area.replace('校区', '') }
  }
  // Columns and rows match the camera atlases. These lengths come from
  // walking the entire loop with the game's odometer, including the return.
  const covers = {
    s: ['沙河', '0%', 1, '1.53', '0.47', '0.87', '0.53'],
    p: ['紫金港', '50%', 4, '1.65', '0.30', '0.40', '0.90'],
    y: ['玉泉', '100%', 1, '2.26', '1.18', '0.53', '0.81'],
  }
  const walkTabs = {
    rooms: [
      'rooms-walk',
      'walk-cards',
      '点站名选起点。到楼前点门进去，出来后点“下一站”，最后可走回起点。',
    ],
    grounds: [
      'open-walk',
      'ground-cards',
      '点站名选起点，沿球场、庭院或山路走一圈。途中可随时停步、放飞无人机。',
    ],
    life: [
      'life-walk',
      'life-cards',
      '食堂可以直接走进去，靠近桌上的书按 E 坐下。到宿舍按 I 进楼，点床梯或按 X 看上铺。点站名可以换起点。',
    ],
    courts: [
      'court-walk',
      'court-cards',
      '穿过老系楼前的银杏林，绕中心湖西岸探访新院落，或从教四出发去碧玉池。点站名可以换起点。',
    ],
  }
  const walks = Object.fromEntries(Object.keys(walkTabs).map((k) => [k, []]))
  const walkChoice = (params) =>
    Object.hasOwn(walkTabs, params.get('trail')) ? params.get('trail') : 'rooms'
  function walkHash(trail) {
    const params = new URLSearchParams()
    if (trail !== 'rooms') params.set('trail', trail)
    for (const route of walks[trail]) {
      if (route.chosen !== 0) params.set(route.key, route.points[route.chosen].id)
    }
    return '#walks' + (params.size ? '?' + params : '')
  }
  function addWalk(data, folder, trail) {
    const points = window.CampusBuildings.walkStops(data, trail)
    if (!points) return
    const [tab, group] = walkTabs[trail]
    const [campus, x, row, rooms, grounds, courts, life] = covers[data.key]
    const name = campus + ' · ' + window.CampusBuildings.walkTitles[trail][data.key]
    const distance = { grounds, rooms, courts, life }[trail]
    const card = el('article')
    const pic = el('span', null, 'photo')
    pic.style.setProperty('--x', x)
    pic.style.setProperty('--row', { life: 17, courts: 12, grounds: 0 }[trail] ?? row)
    pic.setAttribute('aria-hidden', 'true')
    const site = el(
      'small',
      data.campus +
        '　/　' +
        points.length +
        ' 站' +
        (distance ? ' · 约 ' + distance + ' 公里' : ''),
    )
    const title = el('h2', name)
    const list = el('ol')
    list.setAttribute('aria-label', name + '，选择起点')
    const stops = points.map(({ name: stopName, hint }, i) => {
      const row = el('li')
      const button = el('button')
      button.type = 'button'
      button.append(el('span', stopName), el('small', hint))
      button.onclick = () => {
        select(i)
        const hash = walkHash(trail)
        try {
          history.replaceState(null, '', hash)
        } catch {}
        $(tab).setAttribute('href', hash)
        $('walks-tab').setAttribute('href', hash)
      }
      row.append(button)
      list.append(row)
      return button
    })
    const start = link(
      '../' + folder + '/index.html?',
      { mode: 'walk', stop: points[0].id, trail },
      '开始步行',
      'go',
      '开始步行，' + name,
    )
    start.insertAdjacentHTML('beforeend', '<svg aria-hidden="true"><use href="#arrow"/></svg>')
    const route = { key: data.key, points, chosen: 0, read }
    function select(i) {
      route.chosen = i
      const { id, name: origin } = points[i]
      stops.forEach((btn, j) => btn.setAttribute('aria-pressed', i === j))
      start.href =
        '../' + folder + '/index.html?' + new URLSearchParams({ mode: 'walk', stop: id, trail })
      start.firstChild.nodeValue = '从' + origin + '出发'
      start.setAttribute('aria-label', name + '，从' + origin + '出发')
    }
    function read(params) {
      select(
        Math.max(
          0,
          points.findIndex((p) => String(p.id) === params.get(data.key)),
        ),
      )
    }
    walks[trail].push(route)
    const query = new URLSearchParams(location.hash.split('?')[1])
    if (current === 'walks' && trail === walkChoice(query)) read(query)
    else select(0)
    card.append(pic, site, title, list, start)
    $(group).append(card)
  }
  // One public source for each stop. Optional seconds point to a
  // matching shot within the campus film or a site-specific clip.
  const films = { s: 'BV1uFJtzdEPy', p: 'BV1KPGG6GEnF', y: 'BV1hr396PEtC' }
  const comparisons = {
    s: {
      0: ['门廊夜景', 'https://news.uestc.edu.cn/info/1008/42992.htm'],
      1: ['主楼沿革', 'https://news.uestc.edu.cn/info/1087/29398.htm'],
      2: ['图书馆实拍', 'https://news.uestc.edu.cn/info/1013/8058.htm', 13],
      4: ['公寓照片', 'https://news.uestc.edu.cn/info/1003/3340.htm'],
      5: ['场馆沿革', 'https://news.uestc.edu.cn/info/1087/29388.htm'],
      6: ['西操场', 'https://news.uestc.edu.cn/info/1087/29388.htm', 54],
      8: ['宿舍改造', 'https://news.uestc.edu.cn/info/1059/23328.htm'],
      12: ['校园秋色', 'https://www.xiaohongshu.com/explore/69202c92000000001e029c0f', 69],
      15: ['外墙修缮', 'https://news.uestc.edu.cn/info/1008/42992.htm', 39],
      17: ['二教位置', 'https://yz.uestc.edu.cn/info/1082/4024.htm'],
      24: ['馆后花园', 'https://news.uestc.edu.cn/info/1013/8058.htm'],
      25: ['泳池修缮', 'https://news.uestc.edu.cn/info/1162/42072.htm'],
      26: ['食堂今昔', 'https://news.uestc.edu.cn/info/1087/29375.htm'],
      46: ['长廊实景', 'https://news.uestc.edu.cn/info/1059/23328.htm'],
    },
    p: {
      4: ['建筑图集', 'https://www.gluckmantang.com/projects/zumaa/'],
      5: ['西区生活区', 'https://www.zju.edu.cn/2017/1128/c33481a702734/pagem.htm'],
      8: ['讲堂正面', 'https://www.zju.edu.cn/2021/0805/c55912a2413998/page.htm', 29],
      9: ['图书馆外观', 'https://www.zju.edu.cn/2023/1121/c32859a2829170/page.htm', 29],
      11: ['学园规划', 'https://www.zju.edu.cn/2017/1128/c33481a702734/pagem.htm'],
      13: ['北区教室', 'https://www.zju.edu.cn/2022/0922/c32859a2634702/pagem.htm'],
      19: ['游泳场馆', 'https://tyys.zju.edu.cn/redir.php?catalog_id=172636'],
      23: ['剧场内景', 'https://www.zju.edu.cn/2021/0606/c33482a2718432/pagem.htm', 20],
      26: ['校友楼', 'https://zulg.zju.edu.cn/guide/conference.htm'],
      32: ['西区地标', 'https://www.zju.edu.cn/2017/0521/c32862a510453/pagem.htm'],
      34: ['网球场馆', 'https://tyys.zju.edu.cn/redir.php?catalog_id=172636'],
      36: ['田径场', 'https://tyys.zju.edu.cn/redir.php?catalog_id=172636'],
      49: ['馆内实景', 'https://libweb.zju.edu.cn/zgxq/list.htm'],
      101: ['玻璃房', 'https://www.zju.edu.cn/2021/0115/c56163a2244294/pagem.htm'],
      102: [
        '长廊记事',
        'https://zdjy.zju.edu.cn/review/toReview?dbID=23&dbName=ZHEJIANGDAXUEBAO&sysID=8638',
      ],
      106: ['浮桥搭建', 'https://www.zju.edu.cn/2023/0324/c75118a2732446/pagem.htm'],
      107: ['湖上运动', 'https://www.peopleapp.com/rmharticle/30048221924'],
      108: ['天鹅棚', 'https://zulg.zju.edu.cn/info/1021/3898.htm'],
      109: ['院史展厅', 'https://www.zju.edu.cn/2022/1118/c73420a2680906/pagem.htm'],
      112: [
        '西区实景',
        'https://www.zju.edu.cn/2022/0922/c41532a2634541/page.htm',
        22,
        'BV1Mo4y1G7yc',
      ],
      114: ['智云实验室', 'https://itc.zju.edu.cn/2022/1011/c49384a2645042/page.htm'],
      115: ['建筑位置', 'https://www.zjuers.com/welcome/life/campus/'],
    },
    y: {
      0: ['正门照片', 'https://atc.zju.edu.cn/upload/tinsfile/1758597777jbeqw.pdf'],
      2: ['一教改造', 'https://zulg.zju.edu.cn/info/3701/93797.htm'],
      4: ['校园中轴', 'https://www.zjucce.zju.edu.cn/zh-cn/yuquanxiaoqu.html', 5],
      5: ['费巩亭', 'https://www.hangchow.org/index.php/base/news_show/cid/7805'],
      6: ['山麓远景', 'https://www.zjucce.zju.edu.cn/zh-cn/yuquanxiaoqu.html', 5],
      8: ['山边茶园', 'https://www.openstreetmap.org/way/1534785957'],
      9: [
        '会场实景',
        'https://zulg.zju.edu.cn/__local/1/00/0C/08A429EDDF2791F4C6BCA2009D5_5293453D_78F18.png',
      ],
      12: ['教学楼群', 'https://www.zju.edu.cn/2016/1209/c32811a1515597/pagem.htm'],
      13: ['文物建筑', 'https://www.zju.edu.cn/2016/1209/c32811a1515597/pagem.htm'],
      14: ['永谦中心', 'https://zulg.zju.edu.cn/info/1021/93617.htm'],
      17: ['学生公寓', 'https://iczu.zju.edu.cn/admissions/2026/1104/c94156a3224883/page.htm'],
      18: ['怡膳堂', 'https://bbs.co188.com/thread-10488132-1-1.html'],
      23: ['体育场馆', 'https://tyys.zju.edu.cn/redir.php?catalog_id=172636', 29],
      24: ['十一教位置', 'https://atc.zju.edu.cn/upload/tinsfile/1758597777jbeqw.pdf'],
      25: ['校园建筑史', 'https://www.zju.edu.cn/2022/0408/c66108a2514991/pagem.htm'],
      26: ['八角厅', 'https://k.sina.cn/article_7517400647_1c0126e4705902x9wm.html'],
      27: ['七教内景', 'https://itc.zju.edu.cn/12051/list.htm'],
      31: ['喷泉实景', 'https://www.zjucce.zju.edu.cn/res/cb3d130c26b44e77af0c643bb63e562c.jpg'],
      33: ['食堂改造', 'https://www.archina.com/index.php?a=show&g=works&id=160458&m=index'],
      36: ['六教改造', 'https://zulg.zju.edu.cn/info/1021/83777.htm'],
      70: ['石雕故事', 'https://www.zju.edu.cn/2016/1209/c32811a1515602/pagem.htm'],
      71: ['悦空间', 'https://libweb.zju.edu.cn/56617/list.htm'],
      72: ['大楼沿革', 'https://www.zju.edu.cn/2021/0319/c56948a2269541/pagem.htm'],
      74: ['大楼正面', 'https://www.sohu.com/a/425621392_99906726'],
    },
  }
  const flights = []
  const routes = window.CampusFlyover?.itineraries || {}
  const columns = 6
  const rows = Math.ceil(Object.values(routes).reduce((n, r) => n + r.shots.length, 0) / columns)
  // Keep the photo gallery and the directory cheap to open, including
  // on file://. Decode the air views only if a visitor opens this tab.
  let frames
  function loadPreviews() {
    if (frames) return
    frames = new Image()
    frames.onload = () => {
      // Keep the static photo if the browser has an older sheet cached.
      if (frames.naturalWidth * 9 * rows === frames.naturalHeight * 16 * columns)
        $('flights').setAttribute('data-previews', '')
    }
    frames.src = 'flights.webp'
  }
  function stepper(photo, menu, area) {
    const change = (dir) => {
      const n = menu.options.length
      menu.selectedIndex = (menu.selectedIndex + dir + n) % n
      menu.dispatchEvent(new Event('change'))
    }
    for (const dir of [-1, 1]) {
      const arrow = el('button', null, dir === 1 ? 'after' : 'before')
      arrow.type = 'button'
      arrow.setAttribute('aria-label', area + (dir === 1 ? '，下一个起飞点' : '，上一个起飞点'))
      arrow.innerHTML =
        '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"><path d="m9 5 7 7-7 7"/></svg>'
      arrow.onclick = () => change(dir)
      arrow.onkeydown = (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
        e.preventDefault()
        change(e.key === 'ArrowRight' ? 1 : -1)
      }
      photo.append(arrow)
    }
    let start
    photo.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return
      start = e
      photo.setPointerCapture(e.pointerId)
    })
    photo.addEventListener('pointercancel', () => {
      start = null
    })
    photo.addEventListener('pointerup', (e) => {
      if (start?.pointerId !== e.pointerId) return
      const dx = e.clientX - start.clientX,
        dy = e.clientY - start.clientY
      start = null
      if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.45) change(dx < 0 ? 1 : -1)
    })
  }
  function addFlight(data, folder) {
    const tour = routes[data.key]
    if (!tour) return
    const spots = data.chapters.concat(data.places)
    const card = el('article')
    const photo = el('span', null, 'photo')
    photo.style.setProperty('--x', covers[data.key][1])
    photo.style.setProperty('--row', 0)
    const now = el('small')
    now.setAttribute('aria-live', 'polite')
    now.setAttribute('aria-atomic', 'true')
    photo.append(now)
    // Offsets come from route lengths, even if a particular site's file is missing.
    photo.style.setProperty('--atlas-size', columns * 100 + '% ' + rows * 100 + '%')
    const offset = ['s', 'p', 'y']
      .slice(0, ['s', 'p', 'y'].indexOf(data.key))
      .reduce((n, k) => n + routes[k].shots.length, 0)
    const h = el('h2', tour.name)
    const desc = el('p', tour.brief)
    const label = el('label', '起飞点')
    const menu = el('select')
    menu.setAttribute('aria-label', data.area + '起飞点')
    for (const [i, [index]] of tour.shots.entries()) {
      const option = el('option', String(i + 1).padStart(2, '0') + '　' + spots[index][0])
      option.value = String(index)
      menu.append(option)
    }
    label.append(menu)
    stepper(photo, menu, data.area)
    const row = el('div', null, 'fly-actions')
    const fly = el('a', '开始巡航', 'go')
    fly.insertAdjacentHTML('beforeend', '<svg aria-hidden="true"><use href="#arrow"/></svg>')
    const walk = el('a', '在此步行', 'land')
    const door = el('a', '进楼', 'indoor')
    row.append(fly, walk, door)
    const compare = el('div', '实景对照', 'source-links')
    for (let i = 0; i < 2; i++) {
      const a = el('a')
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
      compare.append(a)
    }
    card.append(photo, h, desc, label, row, compare)
    $('flight-cards').append(card)
    const references = compare.querySelectorAll('a')
    function point() {
      const stop = menu.value
      const place = spots[Number(stop)]
      desc.textContent = menu.selectedIndex ? place[6] : tour.brief
      const [sourceName, url, t, clip] = comparisons[data.key][stop]
      const film = clip || films[data.key]
      const at = t ? '?t=' + t : ''
      const caption = clip ? '海纳苑实拍' : '校方航拍'
      const time = t ? ' ' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') : ''
      for (const [a, topic, target] of [
        [references[0], caption + time, 'https://www.bilibili.com/video/' + film + '/' + at],
        [references[1], sourceName, url],
      ]) {
        a.href = target
        a.textContent = topic
        a.setAttribute('aria-label', data.area + ' · ' + place[0] + ' · ' + topic + '（联网打开）')
      }
      const base = '../' + folder + '/index.html?'
      fly.href = base + 'mode=air&trail=sky&stop=' + stop
      walk.href = base + 'mode=walk&stop=' + stop
      const idx = offset + menu.selectedIndex
      photo.style.setProperty('--column', ((idx % columns) * 100) / (columns - 1) + '%')
      photo.style.setProperty(
        '--line-y',
        (Math.floor(idx / columns) * 100) / Math.max(1, rows - 1) + '%',
      )
      const position = String(menu.selectedIndex + 1).padStart(2, '0') + ' / ' + tour.shots.length
      now.replaceChildren(el('b', place[0]), el('span', position))
      const room = data.rooms.find((r) => r[0] === Number(stop))
      door.hidden = !room
      if (room) {
        door.href = base + new URLSearchParams({ mode: 'inside', room: room[1] })
        door.setAttribute('aria-label', '进入' + room[1])
        door.title = room[1]
      } else {
        door.removeAttribute('href')
        door.removeAttribute('aria-label')
        door.removeAttribute('title')
      }
      fly.setAttribute('aria-label', '从' + place[0] + '开始巡航')
      walk.setAttribute('aria-label', place[0] + '，在此步行')
    }
    function read() {
      const id = new URLSearchParams(location.hash.split('?')[1]).get(data.key)
      if (id !== null) menu.value = id
      if (menu.selectedIndex < 0 || id === null) menu.selectedIndex = 0
      point()
    }
    flights.push({ key: data.key, menu, read })
    menu.onchange = () => {
      point()
      const q = new URLSearchParams()
      for (const f of flights) if (f.menu.selectedIndex > 0) q.set(f.key, f.menu.value)
      const hash = '#flights' + (q.size ? '?' + q : '')
      try {
        history.replaceState(null, '', hash)
      } catch {}
      $('flights-tab').setAttribute('href', hash)
    }
    read()
  }
  async function build() {
    const content = document.createDocumentFragment()
    const collator = new Intl.Collator('zh-CN', { numeric: true })
    const rank = { classroom: 0, library: 1, dorm: 2 }
    for (const folder of sites) {
      const data = await loadSite(folder)
      if (!data) {
        missing.push(folder)
        continue
      }
      for (const trail of Object.keys(walkTabs)) addWalk(data, folder, trail)
      addFlight(data, folder)
      const panel = el('section')
      const title = el('h3', data.campus + ' · ' + data.area)
      const info = el('small')
      title.append(info)
      const list = el('ul')
      const entries = data.rooms
        .slice()
        .sort((a, b) => rank[a[5]] - rank[b[5]] || collator.compare(a[1], b[1]))
        .map((r) => listing(data, r))
      list.append(...entries.map((r) => r.li))
      panel.append(title, list)
      content.append(panel)
      groups.push({ key: data.key, panel, info, entries })
    }
    buildings()
    $('build-list').append(content)
    $('flight-loading').hidden = flights.length === sites.length
    $('flight-loading').textContent = '有航线未载入，请检查校区目录及 flyover.js。'
    const status = $('walk-loading')
    status.hidden = Object.values(walks).every((routes) => routes.length === sites.length)
    status.textContent = '有校区路线未载入，请确认相邻校区文件夹可用。'
  }
  function buildings() {
    if (!groups.length && !missing.length) return
    let total = 0
    const school = $('school').value,
      kind = $('kind').value,
      dorms = kind === 'dorm'
    $('dorm-tools').hidden = !dorms
    const beds = dorms ? Number($('beds').value) : 0,
      facility = dorms ? $('facility').value : ''
    const request = sampleQuery($('q').value, beds, facility)
    const { terms } = request
    for (const group of groups) {
      let visible = 0
      for (const r of group.entries) {
        r.li.hidden =
          (school && group.key !== school) ||
          (kind && kind !== r.kind) ||
          (r.choose ? !r.choose(request) : request.active) ||
          !terms.every(
            (t) =>
              r.words.includes(t) ||
              (t.startsWith(r.prefix) && r.words.includes(t.slice(r.prefix.length))),
          )
        if (!r.li.hidden) visible++
      }
      group.info.textContent = visible + ' 处'
      group.panel.hidden = visible === 0
      total += visible
    }
    $('build-list').classList.toggle(
      'compact',
      total <= 15 && groups.filter((g) => !g.panel.hidden).length > 1,
    )
    $('number').textContent = total + ' 处'
    $('busy').hidden = total > 0 && !missing.length
    $('busy').textContent = missing.length
      ? '部分校区目录未能加载。请检查相邻校区文件夹后刷新页面。'
      : '没有匹配的楼栋。试试“观通堂”“七教”或“单人间”。'
  }
  function apply(tab) {
    if (tab === 'buildings' || tab === 'walks' || tab === 'flights') {
      if (!directory) directory = build()
      buildings()
    } else photos()
  }
  function update() {
    const params = new URLSearchParams()
    if (current === 'buildings' && $('kind').value !== 'dorm') {
      $('beds').value = ''
      $('facility').value = ''
    }
    for (const item of current === 'buildings' ? search : filters) {
      if (item.value) params.set(item.id, item.value)
    }
    const hash = '#' + current + (params.size ? '?' + params : '')
    if (location.hash !== hash) {
      try {
        history.replaceState(null, '', hash)
      } catch {
        /* Embedded previews can disable history writes. */
      }
    }
    $(current + '-tab').setAttribute('href', hash)
    apply(current)
  }
  function show() {
    const [tab, query] = location.hash.slice(1).split('?')
    const list = tab === 'buildings'
    const walking = tab === 'walks'
    const flying = tab === 'flights'
    current = list || walking || flying ? tab : 'photos'
    const params = new URLSearchParams(query)
    for (const input of walking || flying ? [] : list ? search : filters) {
      input.value = (params.get(input.id) || '').slice(0, 72)
      if (input.selectedIndex === -1) input.selectedIndex = 0
    }
    $(current + '-tab').setAttribute('aria-current', 'page')
    $(current + '-tab').setAttribute('href', location.hash || '#photos')
    for (const item of ['photos', 'buildings', 'walks', 'flights'])
      if (item !== current) $(item + '-tab').removeAttribute('aria-current')
    $('walks').hidden = !walking
    if (walking) {
      const choice = walkChoice(params)
      for (const [kind, [tab, group, intro]] of Object.entries(walkTabs)) {
        $(group).hidden = kind !== choice
        if (kind === choice) {
          $(tab).setAttribute('aria-current', 'page')
          $(tab).setAttribute('href', location.hash)
          $('walk-intro').textContent = intro
          for (const route of walks[choice]) route.read(params)
        } else $(tab).removeAttribute('aria-current')
      }
    }
    $('flights').hidden = !flying
    if (flying) {
      loadPreviews()
      for (const f of flights) f.read()
    }
    $('directory').hidden = !list
    document.querySelector('.tools').hidden = $('views').hidden = list || walking || flying
    document.querySelector('header p').textContent = flying
      ? '从空中看校园，沿途随时落地步行。'
      : walking
        ? '选一条校园环线，在喜欢的地方停下来。'
        : list
          ? '按楼名搜索，可直接进入教室、图书馆或宿舍。'
          : '点图进楼，或从附近开始步行、航拍。'
    const title = $(current + '-tab').textContent.trim()
    document.querySelector('h1 small').textContent = title
    document.title = '校园漫游 · ' + title
    apply(current)
  }
  $('clear-buildings').addEventListener('click', () => {
    for (const input of search) input.value = ''
    update()
  })
  for (const item of [...filters, ...search])
    item.addEventListener(item.type === 'search' ? 'input' : 'change', update)
  window.addEventListener('hashchange', show)
  window.addEventListener('pageshow', show)
  document.querySelector('.switch').hidden = false
  show()
})()
