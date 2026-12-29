/* Local projection screens. Each slide opens the corresponding campus
 * destination in the atlas. All panels in one room share one texture. */
;(() => {
  const { T, PI, canvas } = Campus
  function projector(H, x, y, z, w, angle = 0) {
    if (!H.screen) {
      H.focus = { x, y, z }
      H.screen = canvas(1536, 720)
      H.texture = new T.CanvasTexture(H.screen)
      H.texture.colorSpace = T.SRGBColorSpace
      H.texture.anisotropy = 4
    }
    const panel = new T.Mesh(
      new T.PlaneGeometry(w, (w * 720) / 1536),
      new T.MeshBasicMaterial({ map: H.texture }),
    )
    panel.position.set(x, y, z)
    panel.rotation.y = angle
    panel.userData.kind = 'screen'
    H.scene.add(panel)
    H.targets.push(panel)
  }
  const sets = {
    s: [
      [
        '满城金黄',
        '沙河主楼　·　银杏林',
        '穿过主楼背后的树阵，走向中央的雕塑。',
        12,
        '#58402a',
        '#927430',
      ],
      [
        '书香沙河',
        '沙河图书馆　·　馆后花园',
        '从馆后门去花园，在廊架下坐下翻一页书。',
        24,
        '#154554',
        '#426753',
      ],
      [
        '西操场',
        '体育馆　·　游泳池',
        '绕过弧顶看台，到跑道西北角看露天泳池。',
        25,
        '#293f6d',
        '#176c75',
      ],
    ],
    y: [
      [
        '求是路上',
        '图书馆　·　碧玉池',
        '沿求是路向西，去图书馆前看喷泉与倒影。',
        31,
        '#214755',
        '#116963',
      ],
      [
        '红墙旧事',
        '第一教学大楼　·　信电展廊',
        '穿过门廊看展板，再试试调节采样频率。',
        2,
        '#532c29',
        '#863e31',
      ],
      [
        '山麓之南',
        '西侧山径　·　西区球场',
        '从树荫下向山脚走，沿校道抵达西区球场。',
        8,
        '#2e4353',
        '#316756',
      ],
    ],
    p: [
      [
        '启真湖畔',
        '水上小剧场　·　湖上小岛',
        '从荷塘边看椭圆形屋顶与水中的斜柱。',
        24,
        '#14485a',
        '#167575',
      ],
      [
        '东教长廊',
        '东一教学楼　·　东四教学楼',
        '沿着金色引导线，穿过连接四栋楼的波浪廊。',
        101,
        '#3e3152',
        '#80424a',
      ],
      [
        '西区学园',
        '银泉学园　·　段永平教学楼',
        '从银泉学园向东走，找一找连廊上的灰瓦。',
        11,
        '#233862',
        '#136586',
      ],
    ],
  }

  function illustration(c, key, n, ink, yellow, paper) {
    const rect = (x, y, w, h, col) => {
      c.fillStyle = col
      c.fillRect(x, y, w, h)
    }
    const oval = (x, y, w, h, col) => {
      c.beginPath()
      c.ellipse(x, y, w, h, 0, 0, 2 * PI)
      c.fillStyle = col
      c.fill()
    }
    if (key === 'y' && n === 0) {
      rect(961, 323, 406, 143, ink)
      for (let i = 0; i < 12; i++) rect(968 + 33 * i, 338, 22, 96, '#cc9661')
      rect(934, 459, 481, 128, ink)
      oval(1165, 484, 199, 24, '#60b2aa')
      rect(1153, 324, 24, 158, paper)
      for (let t = 0; t < 4; t++) oval(1165, 352 + t * 38, 24 + t * 19, 12, paper)
      for (let i = -3; i < 4; i++) {
        c.beginPath()
        c.moveTo(1165, 337)
        c.quadraticCurveTo(1165 + i * 19, 184, 1165 + 46 * i, 471)
        c.lineWidth = 5
        c.strokeStyle = '#dceee5'
        c.stroke()
      }
    } else if (key === 's' && n === 0) {
      rect(911, 463, 520, 133, ink)
      for (let s of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const x = 1165 + s * (39 + j * 56)
          rect(x - 7, 338 - j * 46, 14, 141 + 53 * j, ink)
          for (let t = -1; t <= 1; t++)
            oval(
              x + t * (14 + 7 * j),
              359 - j * 47 + Math.abs(t) * 17,
              22 + j * 9,
              48 + j * 12,
              t ? '#ecac3a' : '#ffd354',
            )
        }
      oval(1165, 518, 93, 11, yellow)
      oval(1165, 554, 172, 14, '#bf7524')
    } else if (n === 1) {
      rect(977, 317, 377, 246, ink)
      rect(954, 302, 425, 22, ink)
      if (key === 'y') {
        c.beginPath()
        c.moveTo(946, 305)
        c.lineTo(1055, 243)
        c.lineTo(1273, 243)
        c.lineTo(1381, 305)
        c.fill()
      }
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 3; j++)
          rect(991 + i * 36, 343 + j * 49, 25, 37, key === 's' ? '#73b1b2' : yellow)
      rect(1102, 429, 124, 145, ink)
      rect(1088, 411, 151, 21, paper)
      rect(1127, 447, 68, 60, yellow)
      rect(923, 504, 502, 104, ink)
    } else {
      rect(890, 322, 519, 266, ink)
      if (key === 's') {
        for (let j = 0; j < 7; j++) {
          c.beginPath()
          c.moveTo(928, 353 + j * 34)
          for (let i = 0; i < 12; i++)
            c.quadraticCurveTo(947 + i * 40, 325 + j * 34, 966 + i * 40, 353 + j * 34)
          c.strokeStyle = j % 2 ? yellow : paper
          c.lineWidth = 5
          c.stroke()
        }
      } else {
        c.strokeStyle = paper
        c.lineWidth = 8
        c.strokeRect(1000, 321, 330, 185)
        rect(1163, 321, 5, 185, paper)
        c.beginPath()
        c.arc(1165, 413, 47, 0, 2 * PI)
        c.stroke()
      }
    }
  }
  function hallSlide(H) {
    const c = H.screen.getContext('2d'),
      n = H.lesson,
      [title, route, hint, stop, a, b] = (H.venue.slides ?? sets[H.site.key])[n]
    H.slideStop = stop
    H.slideText = [title, route, hint].join('　')
    const gradient = c.createLinearGradient(0, 44, 1421, 691)
    gradient.addColorStop(0, a)
    gradient.addColorStop(1, b)
    c.fillStyle = gradient
    c.fillRect(0, 0, 1536, 720)
    const yellow = '#ffd28c',
      paper = '#fffced'
    c.save()
    c.beginPath()
    c.arc(1165, 341, 237, 0, 2 * PI)
    c.clip()
    const bg = c.createLinearGradient(0, 94, 0, 584)
    bg.addColorStop(0, '#fff3c8')
    bg.addColorStop(0.62, '#dfa36c')
    bg.addColorStop(1, '#356974')
    c.fillStyle = bg
    c.fillRect(900, 78, 517, 511)
    c.fillStyle = paper
    c.beginPath()
    c.arc(1229, 247, 63, 0, 2 * PI)
    c.fill()
    for (let i = 0; i < 2; i++) {
      c.beginPath()
      for (let j = 880; j < 1452; j += 2)
        c.lineTo(j, 334 + Math.cos(j / 79 + i) * 38 + Math.sin(j / 43) * 12 + 36 * i)
      c.lineTo(1466, 530)
      c.lineTo(871, 530)
      c.fillStyle = i ? '#518385' : '#87ab97'
      c.fill()
    }
    c.fillStyle = a
    if (H.venue.illustrate) H.venue.illustrate(c, n, a, yellow, paper)
    else if (H.site.key !== 'p') illustration(c, H.site.key, n, a, yellow, paper)
    else if (n === 0) {
      c.fillRect(925, 424, 484, 170)
      c.fillRect(931, 363, 322, 44)
      for (let i = 0; i < 6; i++) {
        c.save()
        c.translate(1153 + i * 38, 331)
        c.rotate(i * 0.117 - 0.361)
        c.fillRect(-5, 0, 10, 126)
        c.restore()
      }
      c.beginPath()
      c.ellipse(1236, 323, 157, 54, -0.092, 0, PI * 2)
      c.fill()
      c.strokeStyle = paper
      c.lineWidth = 7
      c.stroke()
      c.fillStyle = yellow
      for (let i = 0; i < 12; i++)
        c.fillRect(1057 + Math.sin(i * 1.332) * 71, 443 + i * 9, 137 + Math.cos(i) * 67, 4)
    } else if (n === 1) {
      c.fillRect(913, 457, 505, 151)
      for (let t = -1; t <= 1; t += 2)
        for (let j = 0; j < 7; j++) {
          const x = 1167 + t * (j + 1) * 38
          c.fillRect(x, 322 - 34 * Math.sin(j * 1.657), 13, 186)
        }
      for (let j = 923; j < 1417; j++) c.fillRect(j, 299 + 32 * Math.sin((j - 1036) / 50), 2, 22)
      c.fillRect(925, 377, 485, 23)
      c.strokeStyle = yellow
      c.lineWidth = 7
      for (let t of [-1, 1]) {
        c.beginPath()
        c.moveTo(1167 + 19 * t, 456)
        c.lineTo(1167 + 111 * t, 590)
        c.stroke()
      }
    } else {
      for (let j = 0; j < 3; j++) {
        const x = 907 + j * 182,
          y = 367 - 46 * (j % 2)
        c.fillRect(x + 16, y, 149, 261)
        c.beginPath()
        c.moveTo(x - 5, y + 5)
        c.lineTo(x + 37, y - 48)
        c.lineTo(x + 141, y - 48)
        c.lineTo(x + 188, y + 5)
        c.fill()
        c.fillStyle = yellow
        for (let k = 0; k < 4; k++)
          for (let i = 0; i < 3; i++) c.fillRect(x + 31 + 32 * k, y + 24 + 51 * i, 16, 28)
        c.fillStyle = a
      }
    }
    c.restore()
    const label = (str, x, y, size, col = paper, w = 1380) => {
      c.fillStyle = col
      c.font = 'bold ' + size + 'px "Microsoft YaHei",sans-serif'
      c.fillText(str, x, y, w)
    }
    label(H.site.area.replace('校区', '') + '  /  校园漫游', 97, 112, 47, yellow)
    label(title, 90, 292, 113)
    label(route, 95, 394, 54)
    label(hint, 97, 490, 36, '#e6f1ec', 791)
    c.fillStyle = yellow
    c.fillRect(96, 570, 710, 4)
    label('L   换页       M   在地图中查看', 97, 652, 39, yellow)
    label('0' + (n + 1) + '   /   03', 1152, 654, 47)
    H.texture.needsUpdate = true
  }
  // Reuse the live projector canvas. No extra images, textures or WebGL
  // context are needed, and the visitor never leaves the selected seat.
  class ProjectorView {
    constructor(ui, hall, turn, locate) {
      const dlg = (this.box = document.createElement('dialog'))
      dlg.id = 'projection'
      dlg.setAttribute('aria-labelledby', 'projection-title')
      dlg.innerHTML = `
        <div class="cap"><h2 id="projection-title"></h2><small></small>${ui.closeButton}</div>
        <div class="full-slide" tabindex="0" aria-label="教学投影"></div>
        <p aria-live="polite" aria-atomic="true"></p>
        <div class="board-actions">
          <button data-prev title="上一页 (←)">上一页</button>
          <button data-focus aria-pressed="false">放大</button>
          <button data-map title="查看地图 (M)">地图</button>
          <button data-next title="下一页 (L / →)">下一页</button>
        </div>`
      this.hall = hall
      ui.main.append(dlg)
      const q = (s) => dlg.querySelector(s)
      this.heading = q('h2')
      this.count = q('small')
      this.board = q('.full-slide')
      this.words = q('p')
      this.focusButton = q('[data-focus]')
      this.mapButton = q('[data-map]')
      const page = (dir) => {
        turn(dir)
        this.render()
      }
      const map = () => {
        dlg.close()
        locate()
      }
      q('[data-close]').onclick = () => dlg.close()
      q('[data-prev]').onclick = () => page(-1)
      q('[data-next]').onclick = () => page(1)
      this.board.onclick = (e) => {
        if (e.target === hall.screen && !dlg.hasAttribute('data-zoom')) page(1)
      }
      this.focusButton.onclick = () => this.zoom(!dlg.hasAttribute('data-zoom'))
      this.mapButton.onclick = map
      dlg.addEventListener('keydown', (e) => {
        e.stopPropagation()
        if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
        if (e.code === 'KeyV') dlg.close()
        else if (e.code === 'KeyM') map()
        else if (e.code === 'KeyL' || e.code === 'ArrowRight') page(1)
        else if (e.code === 'ArrowLeft') page(-1)
        else return
        e.preventDefault()
      })
      dlg.addEventListener('click', (e) => {
        if (e.target !== dlg) return
        const bounds = dlg.getBoundingClientRect()
        if (
          e.clientX < bounds.left ||
          e.clientX > bounds.right ||
          e.clientY < bounds.top ||
          e.clientY > bounds.bottom
        )
          dlg.close()
      })
      dlg.addEventListener('close', () => {
        if (!dlg.open) this.board.replaceChildren()
      })
    }
    zoom(enabled) {
      this.box.toggleAttribute('data-zoom', enabled)
      this.focusButton.setAttribute('aria-pressed', String(enabled))
      this.focusButton.textContent = enabled ? '还原' : '放大'
      this.board.scrollTo(0, 0)
    }
    render() {
      const h = this.hall
      this.heading.textContent = h.place[1]
      this.count.textContent = h.lesson + 1 + ' / ' + (h.venue?.pages ?? 3)
      this.words.textContent = h.slideText
      this.board.setAttribute('aria-label', h.slideText)
      this.mapButton.title =
        h.slideStop == null ? '在地图上查看教室 (M)' : '在地图上查看本页地点 (M)'
    }
    show() {
      if (!this.hall.canProject) return
      this.board.replaceChildren(this.hall.screen)
      this.zoom(false)
      this.render()
      if (!this.box.open) this.box.showModal()
    }
  }
  Object.assign(Campus, { projector, hallSlide, ProjectorView })
})()
