/* Shared by the game map and the offline building list.
 * This file has no rendering, DOM or WebGL dependency. */
;(() => {
  const types = { all: '全部', classroom: '教学楼', library: '图书馆', dorm: '宿舍' }
  const digits = '零一二三四五六七八九'
  const normalized = (s) =>
    s
      .toLowerCase()
      .normalize('NFKC')
      .replace(/([一二三四五六七八九]?)十([一二三四五六七八九]?)/g, (_, t, u) =>
        String((t ? digits.indexOf(t) : 1) * 10 + digits.indexOf(u)),
      )
      .replace(/[一二三四五六七八九]/g, (k) => String(digits.indexOf(k)))
      .replace(/大楼/g, '楼')
      .replace(/教学/g, '教')
      .replace(/翰海/, '瀚海')
      .replace(/学园(?=\d)/g, '')
      .replace(/([0-9])(?:号?[栋幢楼舍]|号宿舍)/g, '$1楼')
      .replace(/图书馆基础馆/, '基础馆')
      .replace(/海纳园/, '海纳苑')
      .replace(/和同楼/, '和同苑')
      .replace(/[ ·、，,]/g, '')
  // Descriptions are shared by the atlas, hall cards and directory.
  // The keys refer to mapped buildings, not to the order of the rail stops.
  const learning = {
    543809187: ['微电子教室', '电子楼 三系楼 老三系 微电子与固体电子学院 PN结 半导体'],
    301769848: ['光学教室', '教学组团 五系楼 老五系 光电信息学院 色散 棱镜'],

    703251437: ['100 报告厅', '成均苑四幢 文学院 人文学院 人文社科组团 100报告厅 东方论坛 语境'],
    703251442: ['研学空间', '成均苑七幢 经济学院 一楼研学空间 启真轩 诚勤斋 研习室'],
    703251460: ['地学院展厅', '地学院 地球科学学院 院史展厅 地学 岩石 地层 石英'],
    703251458: ['210 报告厅', '数学科学学院 数学系 210报告厅 几何'],
    703251463: ['537 教室', '心理与行为科学系 心理系 心理学 537教室 视错觉'],
    703251462: ['201 厅', '理学部 201厅 理学部报告厅 石拱门 半圆玻璃拱门 海纳苑草坪'],
    1122290580: ['C100 报告厅', '之江新材料报告厅 新和成化学楼 化学系 C100'],
    703251461: ['215 报告厅', '海纳苑8幢 物理学院 215报告厅 理学部组团 物理 天文 星光'],
    1410577278: ['123 报告厅', '和同苑6幢 123报告厅 高分子科学与工程系 高分子楼'],
    255623995: ['智云实验室', '智云实验室 图书信息中心 数字图像 拼接屏'],
    255607739: ['读书角', '周亦卿科技大楼 二楼读书角 三楼会议室 悦空间'],
    196957747: ['502 报告厅', '曹光彪高科技大楼东楼 计算机学院报告厅 502报告厅 像素'],
    196954487: ['204 教室', '曹光彪高科技大楼西楼 204多媒体教室'],
  }
  // A door can have more than one sample. A switch stays linked to the
  // same courtyard and never changes the room ID or the outdoor return point.
  const shaheOptions = {
    quad: { beds: 4, name: '四人间', next: 'triple' },
    triple: { beds: 3, name: '三人间', next: 'six' },
    six: { beds: 6, name: '六人间', next: 'quad' },
  }
  // The undergraduate guide groups several pairs of halls under one
  // entrance. Model the published configurations, never real room numbers.
  function collegeWing(name, variant) {
    const group = /^(丹阳|紫云[345]|碧峰[345]|白沙[12])/.test(name)
      ? 'A'
      : /^(青溪3|白沙[34]|翠柏|紫云[12]|碧峰[12]|玉湖)/.test(name)
        ? 'B'
        : name === '青溪1、2舍'
          ? 'C'
          : name.startsWith('蓝田')
            ? 'D'
            : ''
    if (!group) return
    const capacity = group === 'C' ? 5 : 4,
      balcony = group !== 'A',
      privateBath = group === 'A' || group === 'B',
      washroom = privateBath ? '独立卫浴' : '公共卫浴',
      title = group + ' 型' + (capacity === 5 ? '五人间' : '四人间')
    return {
      layout: 'college' + group + '-' + variant,
      group,
      capacity,
      balcony,
      privateBath,
      washroom,
      title,
      label: title + ' · ' + washroom + '示意',
      keywords: [
        title,
        group + '类',
        capacity + '人间',
        washroom,
        balcony ? '上床下桌 带阳台 晾衣架' : '上下铺 连体书桌 无阳台',
        privateBath ? '独卫 室内卫浴 独立卫生间' : '公卫 楼层卫浴 公共卫生间',
      ].join(' '),
    }
  }
  // Yuquan's renovated floors are not uniform. Each route presents one
  // illustrative example and does not describe present-day occupancy.
  function yuquanWing(name, variant) {
    const no = Number(/^学生(\d+)/.exec(name)?.[1])
    if (!no) return
    const shared = no <= 7 || (no >= 11 && no <= 15)
    const double = no >= 20 && no <= 22
    const bunk = no >= 27 && no <= 29
    const suite = no === 9 || no === 10
    const capacity = no === 10 || double ? 2 : no === 9 || bunk ? 3 : 4
    const privateBath = !shared && !double && !bunk && !suite
    const balcony = !shared && !double
    const type = shared ? 'old' : suite ? 'suite' : bunk ? 'bunk' : double ? 'double' : 'court'
    const washroom = privateBath ? '独立卫浴' : suite ? '套内共用卫浴' : '公共卫浴'
    const title = (suite ? '套内' : '') + ['', '', '双', '三', '四'][capacity] + '人间'
    const laundry = shared || double
    return {
      layout: 'yuquan-' + type + capacity + '-' + variant,
      capacity,
      balcony,
      privateBath,
      washroom,
      title,
      traditional: shared,
      laundry,
      sharedSuite: suite,
      bunk,
      label: title + ' · ' + washroom + '示意',
      keywords: [
        title,
        capacity + '人间',
        washroom,
        balcony ? '带阳台 外阳台 晾衣架' : '无阳台',
        bunk ? '上下铺 连体书桌' : '上床下桌',
        privateBath
          ? '独卫 室内卫浴 独立卫生间'
          : suite
            ? '套内卫浴 套间'
            : '公卫 楼层卫浴 公共卫生间',
        laundry ? '洗衣房 洗衣机' : '',
        shared ? '木地板 蓝窗帘' : '',
      ].join(' '),
    }
  }
  function dormPlan(key, place, alternate = false) {
    const name = place[1]
    const variant = (place[6] || place[0]) % 3
    if (key === 'z') {
      // A public sample based on historical campus reports, not a room inventory.
      const balcony = /至美|至善/.test(name)
      return {
        layout: 'meihua' + (balcony ? 'Balcony' : 'Window') + variant,
        capacity: 8,
        title: '八人间',
        label: '八人间 · 示意',
        washroom: '室内卫浴',
        privateBath: true,
        balcony,
        bunk: true,
        keywords: '八人间 上下铺 卫浴 学生宿舍',
      }
    }
    if (key === 's' && /^(欣苑|北区宿舍)/.test(name)) {
      const sample = alternate === 'triple' || alternate === 'six' ? alternate : 'quad'
      const { beds, name: title, next } = shaheOptions[sample]
      const washroom = beds === 6 ? '室内卫浴' : '楼层卫浴'
      return {
        layout: 'shahe' + beds + '-' + variant,
        beds,
        sample,
        next,
        title,
        washroom,
        label: title + ' · ' + washroom + '示意',
        switchTo: '看' + shaheOptions[next].name,
        keywords: '三人间 四人间 六人间 楼层卫浴 室内卫浴 上床下桌',
      }
    }
    if (key === 'p') {
      const wing = collegeWing(name, variant)
      if (wing) return wing
    }
    if (key === 'p' && /^澄月学园[5-8]舍$/.test(name)) {
      const single = alternate === 'single' || alternate === true
      return {
        layout: single ? 'chengSingle' : 'chengTwin',
        single,
        next: single ? 'twin' : 'single',
        label: single ? '单人样板间' : '双人样板间',
        switchTo: single ? '看双人间' : '看单人间',
        keywords: '澄月 单人间 双人间 国际学生公寓',
      }
    }
    if (key === 'y' && name === '留学生宿舍') {
      const single = alternate === 'single' || alternate === true
      return {
        layout: single ? 'iecSingle' : 'iecTwin',
        single,
        next: single ? 'twin' : 'single',
        title: single ? '单人间' : '双人间',
        label: single ? '国际教育大楼 · 单人间示意' : '留学生楼 · 双人间示意',
        switchTo: single ? '看双人间' : '看单人间',
        keywords: '竺可桢国际教育大楼 竺可桢楼 国际教育学院 国际学生公寓 老留学生楼 单人间 双人间',
      }
    }
    if (key === 'y' && /^学生2[34]舍$/.test(name)) {
      return { layout: 'suite', label: '双人套间 · 示意', keywords: '双人套间 国际学生公寓' }
    }
    if (key === 'y') {
      const wing = yuquanWing(name, variant)
      if (wing) return wing
    }
    if (name === '银泉学园2舍')
      return { layout: 'single', label: '单人样板间', single: true, keywords: '单人间' }
    if (/留学生|银泉学园/.test(name))
      return { layout: 'twin', label: '双人样板间', keywords: '双人间' }
    return {
      layout: 'loft' + variant,
      label: '宿舍样板间',
      keywords: '四人间 上床下桌',
    }
  }
  // Match a whole sample at a time. In particular, Shahe's three-bed
  // example and the six-bed private bathroom are in different rooms.
  const amenities = {
    带阳台: 'balcony',
    外阳台: 'balcony',
    阳台: 'balcony',
    洗衣房: 'laundry',
    洗衣区: 'laundry',
    室内卫浴: 'private',
    独立卫浴: 'private',
    独卫: 'private',
    独立卫生间: 'private',
    公共卫浴: 'shared',
    楼层卫浴: 'shared',
    公卫: 'shared',
    公共卫生间: 'shared',
    套内共用卫浴: 'suite',
  }
  const sampleTerm = new RegExp('([单双1-8])人(?:间|寝)|' + Object.keys(amenities).join('|'), 'g')
  function sampleQuery(q, beds = 0, feature = '') {
    const counts = new Set(beds ? [beds] : [])
    const required = new Set(feature ? [feature] : [])
    const terms = []
    for (const piece of q.trim().split(/[，,\s]+/)) {
      const word = normalized(piece).replace(sampleTerm, (term, n, pos, str) => {
        if (n) {
          if (pos && /\d/.test(str[pos - 1])) return term
          counts.add(n === '单' ? 1 : n === '双' ? 2 : Number(n))
        } else {
          if (pos && /[无没]/.test(str[pos - 1])) return term
          required.add(amenities[term])
        }
        return '|'
      })
      terms.push(...word.split('|').filter(Boolean))
    }
    return {
      terms,
      active: !!(counts.size || required.size),
      feature: feature || [...required][0] || '',
      matches({ capacity, features }) {
        return (
          (!counts.size || (counts.size === 1 && counts.has(capacity))) &&
          [...required].every((f) => features.includes(f))
        )
      },
    }
  }
  function samples(key, room) {
    if (room?.[5] !== 'dorm') return []
    const main = dormPlan(key, room)
    const choices = main.beds ? ['', 'triple', 'six'] : main.switchTo ? ['', 'single'] : ['']
    return choices.map((variant) => {
      const plan = variant ? dormPlan(key, room, variant) : main
      const capacity =
        plan.beds ?? plan.capacity ?? (plan.single ? 1 : plan.layout.startsWith('loft') ? 4 : 2)
      const features = []
      if (plan.balcony) features.push('balcony')
      if (plan.laundry) features.push('laundry')
      if (plan.sharedSuite) features.push('suite')
      else if (plan.beds || plan.capacity)
        features.push((plan.beds ? plan.beds === 6 : plan.privateBath) ? 'private' : 'shared')
      const label = plan.title || ['', '单', '双', '三', '四', '五', '六'][capacity] + '人间'
      return { variant, capacity, features, label, plan }
    })
  }
  // Use the same room information in the folded guide, the M map and
  // the directory. Keep authored station captions on the unfiltered map.
  function description(site, room, fallback, buildingOnly = false) {
    if (room?.[5] !== 'dorm') return fallback
    if (!buildingOnly && !fallback.startsWith('参观宿舍样板间')) return fallback
    const plan = dormPlan(site.key, room)
    if (site.key === 'z')
      return '八人间示意，沿中间过道走到' + (plan.balcony ? '阳台' : '窗边') + '。按 X 看上铺，按 E 在书桌旁坐下。'
    if (plan.beds) return '欣苑和北区均有三、四、六人样板间。按 V 可切换房型，六人间设室内卫浴。'
    if (plan.switchTo)
      return plan.layout.startsWith('iec')
        ? '先看留学生楼双人样板间，按 V 切换到竺可桢国际教育大楼单人间。'
        : '澄月国际学生公寓。按 V 在双人和单人样板间之间切换。'
    if (plan.layout === 'suite')
      return '双人套间示意。可以穿过公共起居空间，走进卧室，在书桌旁坐下。'
    if (plan.capacity) {
      const note = plan.balcony
        ? '从书桌之间走到阳台，看楼下的校园。'
        : plan.laundry
          ? '楼层设有公共洗衣房，窗边可以看校景。'
          : '上下铺与连排书桌分居两侧，窗边可以看校景。'
      return plan.title + '示意，' + plan.washroom + '。' + note
    }
    return (
      (plan.layout.startsWith('loft') ? '四人样板间' : plan.label) +
      '。在书桌旁按 E 坐下，按 L 开合窗帘。'
    )
  }

  const reading = {
    第四教学大楼: {
      title: '119 自习室',
      caption: '教四一楼',
      level: '1F',
      keywords: '教四 四教 教四119 教四自习室 119自习室 麦思威教四店 麦思威咖啡吧 咖啡馆',
    },
    西一教学楼: {
      title: '惟学长廊',
      caption: '西一至西二',
      level: '2F',
      keywords: '惟学长廊 惟学北口 西教连廊 二三楼 自习吧桌 西教充电',
    },
    西二教学楼: {
      title: '惟学长廊南口',
      caption: '西二至西一',
      level: '2F',
      keywords: '惟学长廊 惟学南口 西教连廊 二三楼 自习吧桌 西教充电',
    },
    古籍图书馆: {
      title: '晓风书屋',
      level: '1F',
      caption: '古籍馆一楼',
      keywords: '晓风书屋 晓风书店 古籍馆一楼 古籍阅览室 博古架 蒲团',
    },
    沙河图书馆: {
      title: '四楼阅览区',
      caption: '沙河图书馆四楼',
      doors: ['前门', '后门', '馆后花园'],
      keywords:
        '四楼阅览区 四楼开放阅览区 开放式阅览区 四楼自习室 一楼独立研修室 窗边休闲阅览区 穿馆 馆后花园通道',
      level: '4F',
    },
    玉泉图书馆: {
      title: '报刊阅览室',
      caption: '玉泉馆五楼',
      keywords:
        '报刊阅览室 期刊 501 现刊 过刊 玉泉馆五楼 200 流通借阅大厅 两层书库 双层书库 书库上层 玉泉馆借阅大厅',
      level: '5F',
    },
    主图书馆: {
      title: '观通堂',
      level: '6F',
      caption: '主馆六楼',
      doors: ['东门', '西门', '主图书馆西门'],
      keywords:
        '观通堂 主馆六楼 书墙 双层回廊 主馆中庭 借还大厅 求知荐读区 二楼荐读 三楼书库 人文社科 宽石阶 取书柜',
    },
  }

  // Gaps between numbers matter for paired halls, e.g. 玉湖4、5舍.
  function otherNames(r) {
    if (!r) return ''
    const name = r[1]
    const pair = /^([^0-9]+)([0-9]+)、([0-9]+)舍$/.exec(name)
    if (pair) {
      const [, group, a, b] = pair
      return [a, b]
        .map((number) => group + number + '舍' + (group === '学生' ? ' 宿舍' + number : ''))
        .join('|')
    }
    if (name === '东六、东七教学楼') return '东六教学楼|东七教学楼'
    if (/^第.+教学大?楼$/.test(name)) return name.slice(1)
    return ''
  }

  function keywords(site, name, r) {
    return normalized(
      [
        name,
        r?.[1] || '',
        otherNames(r),
        site.aliases?.[name] || '',
        types[r?.[5]] || '',
        learning[r?.[6]]?.join(' ') || '',
        reading[r?.[1]]?.keywords || '',
        name === '沙河东门' ? '东北门 东校门' : '',
        name === '北区文化长廊' ? '旧十一栋 原11栋 北区花径 木廊' : '',
        name === '主楼广场' ? '我爱成电 主楼门廊' : '',
        name === '沙河西门' ? '西校门 西门岗亭' : '',
        name === '主楼北门' ? '主楼后门 老主楼北侧' : '',
        name === '主楼后花园' ? '主楼草坪 银杏草坪 圆形步道' : '',
        name === '南二门' ? '南2门' : '',
        name === '学术报告厅' ? '学术交流中心 会议室' : '',
        r?.[1] === '沙河主楼' ? '坡地教室 玻璃黑板 老教室 90座' : '',
        r?.[1] === '北二教学楼' ? '多屏教室 多屏研讨 智慧教室 移动屏' : '',
        r?.[1] === '北三教学楼' ? '围合教室 围合研讨 智慧教室 U形桌' : '',
        r?.[6] === 232499325 ? '紫金港剧场 紫金小剧场 紫金港小剧场 楼座 池座' : '',
        r?.[6] === 529029530 ? '求是讲堂 学术讲堂' : '',
        name === '学科交叉创新大楼' ? '八角楼 交叉大楼 中心湖西岸 北院' : '',
        name === '重大前沿研究大楼'
          ? '前沿研究楼 未来技术交叉研究中心 电镜中心 中心湖西岸 西院'
          : '',
        name === '前沿研究大楼东院' ? '重大前沿研究大楼东院 中心湖西岸 天目路' : '',
        name === '中心湖西岸折廊' ? '重大前沿研究大楼折廊 曲廊 中心湖东院' : '',
        name === '古籍馆南院' ? '成均苑 月洞门 亭子 古籍馆庭院 玻璃幕墙' : '',
        name === '曹光彪主楼前庭' ? '曹光彪高科技大楼 主楼门廊 铭牌' : '',
        name === '蒙民伟楼内院' ? '圆厅 西院 北连廊 图书信息C楼' : '',
        name === '蒙民伟楼东院' ? '玻璃连廊 东院 图书信息C楼' : '',
        name === '启真湖心岛' ? '黑天鹅 天鹅棚 绿头鸭 观鸟 湖心岛' : '',
        name === '启真湖水上码头' ? '蓝色浮桥 皮划艇 藕舫路 水上运动' : '',
        name === '求是书院铜门楼' ? '求是创新 北广场 牌楼' : '',
        r?.[6] === 28728155 ? '永谦小剧场 小剧场 舞台' : '',
        r?.[6] === 288874058 ? '科学馆 117演讲厅 科学馆117 逸夫科学馆' : '',
        r?.[6] === 529020717 ? '逸夫工商楼 101会议室' : '',
        r?.[6] === 1052939640 ? '机械电子学系 液压楼' : '',
        name.startsWith('东教文化长廊') ? '东教学区长廊 学生文化长廊 东教连廊 波浪长廊 玻璃房' : '',
        name === '校友活动中心' && site.key === 'p' ? '李摩西楼' : '',
        name === '学生大食堂' && site.key === 'p' ? '学生食堂 大食堂 休闲餐厅 一楼西侧' : '',
        name === '美食广场' && site.key === 's' ? '阳光广场 阳光餐厅 沙河二食堂 美食城' : '',
        name === '四食堂' && site.key === 'y' ? '第四食堂 玉泉四食堂 一楼餐厅' : '',
        /^北[一二三四]教学楼$/.test(r?.[1]) ? '段永平教学楼 北教学楼 北教学区' : '',
        r?.[5] === 'dorm' ? '寝室 生活区 ' + (dormPlan(site.key, r).keywords || '') : '',
        /^紫云|^碧峰/.test(r?.[1]) ? '云峰学园' : '',
        /^丹阳|^青溪/.test(r?.[1]) ? '丹青学园' : '',
        /^学生\d/.test(r?.[1]) ? '玉泉' + r[1] + '|' + r[1].replace('学生', '宿舍') : '',
        r?.[1] === '第一教学大楼' && site.key === 'y'
          ? '信息与电子工程学院 信电学院 信电展廊 机械工程学院 机械学院 一教'
          : '',
        r?.[1] === '第二教学大楼' && site.key === 'y' ? '电气工程学院 电气学院 二教' : '',
        r?.[1] === '第三教学大楼' && site.key === 'y'
          ? '光电科学与工程学院 光电学院 三教 教三 八角厅 回廊 凸透镜 光学演示教室'
          : '',
        r?.[1] === '第七教学大楼' ? '教7-304 教7304 七教304 应答器 交互教室 智慧教室' : '',
        r?.[1] === '主图书馆' ? '主馆东门 主图书馆东门 东门草坪 铜鼎' : '',
        r?.[1] === '农医图书馆' ? '农医馆 北窗阅览区 窗廊 中庭 露台 农医馆露台' : '',
        r?.[1] === '基础图书馆' ? '基础馆 旋转楼梯 环形楼梯 旋梯 阅览厅 玻璃自习室' : '',
        name === '主图书馆西门' ? '主馆西门' : '',
        r?.[1] === '沙河图书馆' ? '瀚思楼' : '',
        name === '西迁之路石雕' ? '西迁碑 西迁之路纪念碑' : '',
        name === '馆后花园' ? '图书馆后门 沙河图书馆后门 户外阅览区' : '',
        r?.[1] === '方闻馆' ? '艺术与考古博物馆 方闻图书馆' : '',
        r?.[5] === 'library' ? r[1].replace('图书馆', '馆') : '',
      ].join('|'),
    )
  }
  // Each stop reuses the entrance and forecourt from the campus data.
  // Regular map and ride launches leave the guided walks off.
  const walkTitles = {
    life: { z: '宿舍楼和两座饭堂', s: '阳光广场与北区', p: '学园里的四种寝室', y: '两座食堂与学生宿舍' },
    courts: { z: '三拱门与高三藤廊', s: '西门与老系楼', p: '中心湖西岸', y: '教四与碧玉池' },
    rooms: { z: '从教室到梦想剧场', s: '从讲堂去欣苑', p: '从银泉到求是', y: '从一教到北区' },
    grounds: { z: '从梅华西路走向白桥', s: '从球场到木廊', p: '月洞门里的书香', y: '沿山路看茶园' },
  }
  const loops = {
    z: [
      [38, '到一层坐下看黑板'],
      [39, '穿过教学区外廊'],
      [41, '去横廊另一端'],
      [31, '进馆看校园变迁'],
      [33, '在游泳馆旁看教学区'],
      [8, '挑一张座位看大屏'],
    ],
    s: [
      [20, '坐下切换投影'],
      [17, '进教室看板书'],
      [1, '穿过主楼门廊'],
      [2, '上四楼看书'],
      [4, '参观四人间'],
    ],
    p: [
      [95, '参观单人间'],
      [46, '走进阶梯教室'],
      [9, '上六楼观通堂'],
      [8, '走上讲台'],
    ],
    y: [
      [2, '动手调信号'],
      [4, '翻阅校园报刊'],
      [27, '登上教学楼台阶'],
      [14, '去小剧场选座'],
      [56, '参观双人套间'],
    ],
  }
  // Mixed walks stop at both buildings and outdoor viewpoints. Each
  // position is reused from the map so directions, walking and flying agree.
  const grounds = {
    z: [
      [0, '站在校名墙前'],
      [1, '走到双塔与题字石之间'],
      [30, '抬头找天文台'],
      [12, '看回廊与雕塑'],
      [2, '沿棕榈大道向北'],
      [35, '到池畔看状元亭'],
      [36, '走向白桥南端'],
      [20, '穿过小桥看生活区'],
    ],
    s: [
      [48, '绕到分隔网另一边'],
      [47, '穿行于球台之间'],
      [49, '从空中看球场'],
      [46, '在木廊里读书'],
      [29, '进宿舍看样板间'],
    ],
    p: [
      [117, '穿过月洞门和亭子'],
      [51, '进馆再去晓风书屋'],
      [118, '坐下看语境小课'],
      [119, '去窗边读书'],
    ],
    y: [
      [8, '从球场望向山麓'],
      [29, '沿山径向西走'],
      [75, '起飞俯瞰茶垄'],
      [37, '进八教看教室'],
      [69, '在研讨桌边落座'],
    ],
  }
  const courts = {
    z: [
      [4, '从泉边看拱门'],
      [14, '走上入口台阶'],
      [15, '看桃色外廊'],
      [5, '上石阶进图书馆'],
      [17, '沿藤架穿庭院'],
      [16, '进教室看看'],
      [18, '参观球馆与看台'],
    ],
    s: [
      [51, '从西门看体育馆'],
      [50, '进老三系楼看 PN 结'],
      [13, '在五系楼看分光'],
      [52, '走过圆形铺地'],
      [53, '从北门进主楼'],
      [12, '看银杏林和草坪'],
    ],
    p: [
      [120, '从天桥下走进北院'],
      [121, '从西院看玻璃连桥'],
      [122, '走进灰瓦门廊'],
      [123, '沿折廊眺望东院'],
    ],
    y: [
      [12, '进教四看 119 室'],
      [26, '到八角厅上楼'],
      [31, '走到池塘边'],
      [32, '从草坪看图书馆'],
      [36, '在六教坐一会'],
    ],
  }
  const life = {
    z: [
      [48, '去窗边看耕读园'],
      [49, '试一试上铺视角'],
      [47, '走过球场边'],
      [27, '进一饭找张长桌'],
      [50, '从入口看中庭'],
      [28, '到尔雅堂看外梯'],
      [25, '看看宿舍阳台'],
      [26, '去圆形花坛旁'],
    ],
    s: [
      [10, '穿过阳光餐厅'],
      [26, '看万友餐厅外廊'],
      [45, '在东门读导览图'],
      [27, '进寝室看上铺'],
      [30, '按 V 比较三种床位'],
    ],
    p: [
      [16, '去西侧休闲餐厅'],
      [84, '看 C 型五人间'],
      [72, '看 A 型上下铺'],
      [81, '看 D 型四人间'],
      [90, '到 B 型房间的阳台'],
    ],
    y: [
      [35, '在木桌旁读书'],
      [50, '看公用洗衣区'],
      [15, '走到阳台看校园'],
      [33, '走进三拱顶大厅'],
      [70, '在石雕前停一停'],
      [34, '沿食堂外廊走'],
    ],
  }
  function walkStops(site, trail = 'rooms') {
    const places = site.chapters.concat(site.places || [])
    const route = { grounds, rooms: loops, courts, life }[trail]?.[site.key]
    const stops = route?.map(([id, hint]) => {
      const room = site.rooms?.find((r) => r[0] === id)
      const point = places[id]
      if (!point || (!room && trail === 'rooms')) return null
      return { id, room, point, name: site.zh ? point[0] : room?.[1] ?? point[0], hint }
    })
    return stops?.every(Boolean) ? stops : null
  }
  window.CampusBuildings = {
    types,
    normalized,
    keywords,
    dormPlan,
    sampleQuery,
    samples,
    description,
    reading,
    walkStops,
    walkTitles,
    learning,
  }
})()
