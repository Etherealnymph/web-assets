/* 教 7-304 的活动教学示意。双投影、平板、应答器参考浙大教学环境资料。
 * 所有答题及课件都在本机运行，进门重新开始，未接入学校的教学系统。 */
;(() => {
  const { vec, PI } = Campus
  const aluminum = 0xaeb7be,
    white = 0xf9f8f4,
    steel = 0x6a7584,
    pale = 0xdadddf,
    gray = 0xa6aeba,
    light = 0xf2f0e9,
    ink = 0x2d363d,
    blue = 0x426988,
    charcoal = 0x293038,
    trim = 0x56626b
  const cards = [
    {
      title: '七教前的两池之间',
      ask: '沿着两池之间的石径，会经过哪里？',
      lines: ['沿着两池之间的石径，', '会经过哪里？'],
      options: ['碧玉池', '费巩亭', '玉泉图书馆'],
      answer: 1,
      stop: '费巩亭',
      hint: '留意方形的亭顶和柱联。',
      note: '费巩亭位于七教前的两池之间，亭旁有纪念像。',
    },
    {
      title: '西迁之路',
      ask: '去哪里看西迁之路石雕？',
      lines: ['去哪里看', '西迁之路石雕？'],
      options: ['七教前的水池旁', '图书馆前的大草坪', '学生三舍与四舍之间'],
      answer: 2,
      stop: '西迁之路石雕',
      hint: '向北走，进入学生生活区。',
      note: '沿三舍与四舍之间的道路走，石面上能看到翻山远行的队伍。',
    },
    {
      title: '理工科阅览区',
      ask: '走进玉泉图书馆，五楼可以看哪类读物？',
      lines: ['走进玉泉图书馆，', '五楼可以看哪类读物？'],
      options: ['报纸和期刊', '线装古籍', '美术图录'],
      answer: 0,
      stop: '玉泉图书馆',
      hint: '找一找 501 室的阅览架。',
      note: '五楼 501 是报刊阅览室。在游戏里进馆后按 V 就能到达。',
    },
  ]
  // Both projections, the teacher's monitor and the handheld controls reflect
  // one lesson state. Advancing never overwrites answers to earlier questions.
  function exercise(H, B, F, panel) {
    const stopNames = H.site.chapters.concat(H.site.places).map((x) => x[0])
    const surface = H.screen
    surface.width = 2048
    surface.height = 696
    const c = surface.getContext('2d')
    const paint = (v, x, y, size, color = '#173e56', limit = 904) => {
      c.fillStyle = color
      c.font = '600 ' + size + 'px "Microsoft YaHei",sans-serif'
      c.fillText(v, x, y, limit)
    }
    const changes = [null, null, null]
    const activity = {
      get current() {
        return cards[H.lesson]
      },
      get chosen() {
        return changes[H.lesson]
      },
      get correct() {
        return this.chosen === this.current.answer
      },
      get completed() {
        return changes.filter((n, i) => n === cards[i].answer).length
      },
      get message() {
        return this.correct
          ? (this.completed === 3 ? '三题全对。' : '答对了。') + this.current.note
          : this.chosen === null
            ? '选一个答案，或按数字键 1、2、3。'
            : '再试一次。' + this.current.hint
      },
      swap(i, reset) {
        if (reset) changes.fill(null)
        this.render()
      },
      answer(choice) {
        if (!this.correct) changes[H.lesson] = choice
        this.render()
        return this.correct
      },
      render() {
        const card = this.current,
          ok = this.correct,
          pick = this.chosen
        const stop = stopNames.indexOf(card.stop)
        H.slideStop = stop < 0 ? H.place[0] : stop
        c.fillStyle = '#f6f7f5'
        c.fillRect(0, 0, 2048, 696)
        c.fillStyle = '#145777'
        c.fillRect(0, 0, 1024, 123)
        paint('玉泉随堂问答    /    0' + (H.lesson + 1), 54, 84, 62, '#fff')
        paint(card.lines[0], 51, 278, 76)
        paint(card.lines[1], 51, 382, 76)
        paint(
          ok ? '答对了   ·   M 看地点' : pick === null ? '按 V 打开应答器' : '再试一次',
          57,
          537,
          66,
          ok ? '#067564' : pick === null ? '#1c6e95' : '#973a24',
        )
        paint('完成 ' + this.completed + ' / 3      L  下一题', 57, 635, 51, '#485c6f')
        for (let i = 0; i < 3; i++) {
          const y = 232 * i,
            active = pick === i
          const col = active ? (ok ? '#076957' : '#a03c25') : '#e3eef6'
          c.fillStyle = col
          c.fillRect(1024, y + 6, 1024, 218)
          c.fillStyle = active ? '#f2f5ef' : '#185577'
          c.beginPath()
          c.arc(1131, y + 114, 62, 0, PI * 2)
          c.fill()
          paint(String(i + 1), 1110, y + 139, 69, active ? col : '#fff')
          paint(card.options[i], 1231, y + 143, 77, active ? 'white' : '#173e56', 792)
        }
        H.texture.needsUpdate = true
      },
    }
    H.lessonView = activity
    const display = (x, y, z, w, h, side, angle = 0) => {
      const screen = panel(x, y, z, w, h, angle)
      const uv = screen.geometry.getAttribute('uv')
      for (let n = 0; n < uv.count; n++) uv.setX(n, (uv.getX(n) + side) / 2)
      if (side) screen.userData.kind = 'answer'
    }
    B.box(0, 2.131, -5.844, 9.851, 2.257, 0.129, 0x9d8661, 203)
    B.box(0, 2.132, -5.766, 9.72, 2.093, 0.06, 0x2b4a40)
    B.box(0, 1.047, -5.672, 9.851, 0.094, 0.293, gray)
    H.focus = vec(-0.64, 2.113, -5.593)
    for (const sign of [-1, 1]) {
      const x = 1.49 * sign
      B.box(x, 2.126, -5.697, 2.977, 2.082, 0.101, trim)
      display(x, 2.126, -5.626, 2.862, 1.944, sign > 0 ? 1 : 0)
      B.col(x, -4.859, 3.496, 3.827, 0.042, steel)
      B.box(x, 3.497, -4.859, 0.515, 0.201, 0.358, light)
      B.box(x, 3.41, -4.859, 0.437, 0.06, 0.321, gray)
      B.box(x, 3.494, -5.039, 0.195, 0.122, 0.037, 0x4b5966)
      for (let i = 0; i < 4; i++) B.box(x, 3.448 + i * 0.031, -4.673, 0.315, 0.01, 0.009, steel)
      B.box(sign * 4.748, 3.433, -5.469, 0.583, 0.346, 0.451, charcoal)
      for (let k = 0; k < 6; k++)
        B.box(sign * 4.748, 3.33 + k * 0.041, -5.23, 0.522, 0.012, 0.022, ink)
    }
    // A portable teacher's display next to the blackboard.
    B.box(4.232, 1.833, -4.54, 1.824, 1.203, 0.134, ink)
    display(4.232, 1.833, -4.456, 1.71, 1.118, 1)
    for (const side of [-1, 1]) {
      B.box(4.232 + side * 0.471, 0.689, -4.552, 0.043, 1.279, 0.051, trim)
      B.box(4.232 + side * 0.471, 0.105, -4.552, 0.076, 0.088, 0.775, trim)
      for (const j of [-1, 1])
        B.ball(4.232 + side * 0.471, 0.052, -4.552 + j * 0.345, 0.046, 0.051, 0.049, charcoal)
    }
    F.rect(4.232, -4.558, 1.842, 0.84, 'building')
    B.box(-2.532, 0.568, -4.317, 2.413, 1.103, 1.013, pale)
    B.box(-2.532, 1.121, -4.317, 2.485, 0.069, 1.1, light)
    B.box(-2.532, 0.343, -3.802, 2.378, 0.445, 0.05, blue)
    B.box(-2.62, 1.295, -4.23, 0.588, 0.328, 0.055, ink)
    B.tube(vec(-1.795, 1.153, -4.31), vec(-1.85, 1.461, -4.39), 0.016, ink)
    B.ball(-1.85, 1.472, -4.39, 0.034, 0.064, 0.034, ink)
    F.rect(-2.532, -4.317, 2.512, 1.193, 'building')
    H.deskShade(-2.532, -4.317, 2.48, 1.11)
  }

  function room(H, B, F, panel) {
    F.rect(0, 2.798, 10.644, 17.418, 'paved')
    const wall = (x, z, w, d, h = 3.81) => {
      B.box(x, h / 2, z, w, h, d, light)
      F.rect(x, z, w, d, 'building')
      B.box(x, 0.084, z, w + 0.026, 0.167, d + 0.038, trim)
      if (h > 2.77) B.box(x, 2.545, z, w + 0.015, 0.137, d + 0.015, gray)
    }
    B.box(0, -0.112, 2.804, 10.796, 0.226, 17.834, 0x6b8fa5, 202)
    B.box(0, 0.011, 9.033, 10.6, 0.014, 5.009, 0xd6d4ce, 202)
    B.box(0, 3.895, 2.805, 10.8, 0.189, 17.84, 0xe6e8e5, 208)
    wall(0, -6, 10.814, 0.208)
    wall(-5.36, 2.806, 0.222, 17.789)
    wall(5.36, -4.345, 0.222, 3.292)
    wall(5.36, 6.128, 0.222, 1.536)
    wall(5.36, 11.336, 0.222, 0.588)
    // The classroom windows are on the right when looking at the projection.
    for (const [a, b, n] of [
      [-2.7, 5.36, 3],
      [6.896, 11.043, 2],
    ]) {
      const len = b - a,
        m = (a + b) / 2
      wall(5.36, m, 0.222, len, 0.881)
      B.box(5.35, 0.896, m, 0.422, 0.076, len, gray)
      B.box(5.36, 3.384, m, 0.222, 0.889, len, light)
      B.box(5.19, 3.02, m, 0.324, 0.137, len, gray)
      B.box(5.34, 2.488, m, 0.072, 0.079, len, white)
      for (let j = 0; j <= n * 2; j++)
        B.box(5.293, 1.908, a + (j * len) / (2 * n), 0.142, 2.116, j % 2 ? 0.047 : 0.113, aluminum)
      for (let j = 0; j <= n; j++) {
        const z = a + (j * len) / n
        for (let k = 0; k < 6; k++)
          B.box(
            5.075 + Math.cos(k * 2) * 0.047,
            1.864,
            z + (k - 2.5) * 0.068,
            0.087,
            2.222,
            0.078,
            k % 2 ? 0x9b8889 : 0xb7aaa9,
          )
      }
    }
    for (const x of [-3.212, 3.212]) {
      for (const z of [6.51, 11.62]) wall(x, z, 4.265, 0.218)
    }
    for (const z of [6.51, 11.62]) {
      B.box(0, 3.273, z, 2.306, 1.088, 0.205, light)
      for (const s of [-1, 1]) B.box(s * 1.062, 1.372, z, 0.092, 2.776, 0.269, trim)
      B.box(0, 2.725, z, 2.21, 0.122, 0.269, trim)
    }
    B.box(0, 3.191, 6.635, 2.072, 0.544, 0.128, blue)
    B.sign('教 7 - 304', 0, 3.18, 6.712, 1.608, 0.382, 0, '#ffffff')
    B.box(0, 1.34, 11.615, 2.108, 2.689, 0.146, 0x875d43, 203)
    for (const s of [-1, 1]) {
      B.box(0.546 * s, 1.732, 11.538, 0.668, 0.832, 0.045, 0x517675, 207)
      B.box(0.141 * s, 1.132, 11.471, 0.061, 0.468, 0.081, aluminum)
    }
    B.sign('推门回校园', 0, 2.437, 11.511, 1.496, 0.298, PI, '#ffffff', '#164e48')
    B.sign('玉 泉 校 区', 2.915, 2.051, 6.636, 2.095, 0.407, 0, '#165f73')
    B.sign('第七教学大楼', 2.915, 1.488, 6.636, 1.954, 0.282, 0, '#23586b')
    for (const [i, str] of ['E   到座位就座', 'V   打开应答器', 'L   切换题目'].entries())
      B.sign(str, -2.822, 2.203 - i * 0.494, 6.639, 2.399, 0.301, 0, '#20566d')
    for (const x of [-3.411, 0, 3.411]) {
      for (let j = 0; j <= 5; j++) {
        const z = -4.488 + j * 2.843
        B.box(x, 3.762, z, 1.248, 0.08, 0.628, aluminum)
        for (const s of [-1, 0, 1]) B.box(x, 3.713, z + 0.191 * s, 1.176, 0.051, 0.148, white, 201)
      }
    }
    for (const z of [-5.18, -1.867, 1.55, 4.977, 9.116])
      B.box(0, 3.707, z, 10.525, 0.191, 0.203, light)
    B.box(-4.21, 3.241, 5.984, 0.41, 0.167, 0.306, trim)
    B.ball(-4.21, 3.106, 5.949, 0.126, 0.154, 0.125, ink)
    B.sign('课 堂 应 答', -5.21, 1.992, -3.16, 2.936, 0.394, PI / 2, '#164e5c')
    exercise(H, B, F, panel)
    const remotes = []
    // Low dark mesh backs keep the paired screens clear from the back row.
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const z = -2.025 + 1.574 * j,
          xc = 2.301 * side
        B.box(xc, 0.744, z, 3.067, 0.076, 0.69, 0xe2cca0, 203)
        B.box(xc, 0.565, z - 0.227, 2.946, 0.276, 0.047, pale)
        for (const v of [-1, 1]) {
          B.box(xc + 1.382 * v, 0.391, z, 0.096, 0.733, 0.151, aluminum)
          B.box(xc + 1.382 * v, 0.053, z, 0.112, 0.083, 0.638, steel)
        }
        for (const i of [-1, 0, 1]) {
          const x = xc + i * 0.968,
            sz = z + 0.694
          B.col(x, sz, 0.121, 0.456, 0.043, steel)
          B.box(x, 0.457, sz, 0.504, 0.103, 0.483, ink, 210)
          for (let k = 0; k < 5; k++) {
            const a = k * 0.4 * PI,
              dx = x + 0.241 * Math.sin(a),
              dz = sz + 0.241 * Math.cos(a)
            B.tube(vec(x, 0.119, sz), vec(dx, 0.087, dz), 0.023, trim)
            B.ball(dx, 0.041, dz, 0.044, 0.045, 0.042, charcoal)
          }
          for (const q of [-1, 1])
            B.box(x + q * 0.223, 0.751, sz + 0.223, 0.036, 0.478, 0.046, charcoal)
          for (let k = 0; k < 9; k++)
            B.box(x, 0.625 + 0.041 * k, sz + 0.229, 0.468, 0.032, 0.047, ink, 210)
          H.seats.push([x, sz, 0, 0])
          B.box(x + 0.167, 0.803, z + 0.036, 0.28, 0.045, 0.163, charcoal)
          for (let k = -1; k <= 1; k++)
            B.box(
              x + 0.167 + k * 0.084,
              0.832,
              z + 0.065,
              0.067,
              0.017,
              0.061,
              [0xe6a653, 0x54acb5, 0x78a85d][k + 1],
            )
          B.box(x + 0.167, 0.829, z - 0.002, 0.199, 0.011, 0.035, 0xb6d0c5)
          remotes.push([x + 0.167, 0.853, z + 0.032])
          if ((i + j + side) % 3 === 0) {
            B.box(x - 0.198, 0.798, z - 0.062, 0.338, 0.031, 0.233, white)
            B.box(x - 0.221, 0.821, z - 0.093, 0.207, 0.012, 0.012, trim, 0, -0.19)
          } else if ((i + j) % 3 === 1) {
            B.col(x - 0.207, z - 0.148, 0.787, 0.988, 0.036, 0xbad3db)
            B.col(x - 0.207, z - 0.148, 0.978, 1.033, 0.025, 0xb43e35)
          }
        }
        F.rect(xc, z + 0.306, 3.078, 1.345, 'building')
        H.deskShade(xc, z + 0.273, 3.045, 1.205)
      }
    }

    // Match only visible desk surfaces. A tap on the back of a chair
    // underneath a response unit must not reach through the tabletop.
    H.lessonView.handsetAt = ({ x, y, z }) =>
      y > 0.766 &&
      y < 0.862 &&
      remotes.some(([u, , v]) => Math.abs(x - u) < 0.172 && Math.abs(z - v) < 0.129)
  }
  class AnswerPad {
    constructor(ui, hall, advance, map) {
      this.hall = hall
      this.ui = ui
      const dlg = (this.box = document.createElement('dialog'))
      dlg.id = 'response-pad'
      dlg.setAttribute('aria-labelledby', 'response-title')
      dlg.innerHTML = `
       <div class="cap"><h2 id="response-title">课堂应答器</h2><small></small>${ui.closeButton}</div>
       <div class="response-body">
         <h3></h3>
         <div role="group" aria-label="选择答案">${[1, 2, 3].map((i) => '<button type="button" aria-pressed="false"><kbd>' + i + '</kbd><span></span></button>').join('')}</div>
         <p role="status"></p>
         <div class="response-actions"><button data-spot>去地图看看</button><button data-more>下一题</button></div>
       </div>`
      ui.main.append(dlg)
      const q = (s) => dlg.querySelector(s)
      this.prompt = q('h3')
      this.counter = q('small')
      this.status = q('p')
      this.choices = [...dlg.querySelectorAll('[role="group"] button')]
      this.choices.forEach((b, i) => (b.onclick = () => this.submit(i)))
      this.more = q('[data-more]')
      const next = () => {
        advance()
        this.render()
        this.choices[this.hall.lessonView.chosen ?? 0].focus({ preventScroll: true })
      }
      const locate = () => {
        dlg.close()
        map()
      }
      this.more.onclick = next
      q('[data-close]').onclick = () => dlg.close()
      q('[data-spot]').onclick = locate
      dlg.addEventListener('keydown', (e) => {
        e.stopPropagation()
        if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
        const k = e.code
        if (/^(Digit|Numpad)[123]$/.test(k)) this.submit(Number(k.slice(-1)) - 1)
        else if (k === 'KeyL') next()
        else if (k === 'KeyV') dlg.close()
        else if (k === 'KeyM') locate()
      })
      dlg.addEventListener('click', (e) => {
        if (e.target !== dlg) return
        const r = dlg.getBoundingClientRect()
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          dlg.close()
      })
    }
    show() {
      this.render()
      if (!this.box.open) this.box.showModal()
    }
    submit(i) {
      const view = this.hall.lessonView
      if (!view?.answer) return
      view.answer(i)
      if (this.box.open) {
        this.render()
        this.choices[view.chosen].focus({ preventScroll: true })
      } else this.ui.toast(view.message, 3300)
    }
    render() {
      const h = this.hall,
        v = h.lessonView
      this.prompt.textContent = v.current.ask
      this.counter.textContent = '第 ' + (h.lesson + 1) + ' / 3 题'
      this.status.textContent = v.message
      this.more.textContent = h.lesson === 2 ? '回第一题' : '下一题'
      this.box.dataset.feedback = v.correct ? 'yes' : 'no'
      this.choices.forEach((b, i) => {
        b.querySelector('span').textContent = v.current.options[i]
        b.setAttribute('aria-pressed', String(i === v.chosen))
        b.setAttribute('aria-disabled', String(v.correct))
      })
    }
  }
  Campus.AnswerPad = AnswerPad
  Campus.classrooms = {
    第七教学大楼: {
      key: 'yq304',
      title: '七教 304',
      door: '教 7-304',
      action: '下一题',
      hint: '点桌面应答器或按 V，按 1 至 3 作答，按 M 找地点',
      room,
    },
  }
})()
