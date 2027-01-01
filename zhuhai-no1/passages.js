/* Shared centre lines for floor plans, first-person viewpoints and the
 * bidirectional checks. Public axes use local metre coordinates. Extra
 * paths join known landings and entrances on the supplied model.
 */
;((Z) => {
  // prettier-ignore
  const axes = {
    "aisles": [
      [40,-15.60119,-101.73593,-3.13818,2.09,2.86],
      [40,-50.72213,-101.85565,-3.13818,4.62,2.86],
      [40,-56.58235,-101.87563,-3.13818,7.42,2.86],
      [40,-32.54664,-101.79369,-3.13818,31.86965,2.86],
      [41,-16.32812,-65.75256,-3.14919,2.09,2.86],
      [41,-12.60672,-87.39009,1.5865,4.62,3.08],
      [41,-51.06691,-65.48871,-3.14919,4.62,2.86],
      [41,-56.92699,-65.44421,-3.14919,7.42,2.86],
      [41,-33.08251,-65.62531,-3.14919,31.48831,2.86],
      [65,-17.60446,-39.38757,-0.00759,2.09,2.86],
      [65,-13.1523,-52.64289,1.5865,4.62,3.08],
      [65,-52.34323,-39.12373,-0.00759,4.62,2.86],
      [65,-58.20331,-39.07922,-0.00759,7.42,2.86],
      [65,-34.35884,-39.26032,-0.00759,31.48829,2.86],
      [63,24.64158,-99.70982,-3.12774,4.62,2.86],
      [63,69.32124,-99.09096,-3.12774,4.62,2.86],
      [63,75.18093,-99.0098,-3.12774,7.42,2.86],
      [63,46.98141,-99.40039,-3.12774,40.20204,2.86],
      [62,25.55345,-63.62057,-3.14919,4.58,2.86],
      [62,19.56813,-86.08477,-1.5551,4.62,3.08],
      [62,54.42314,-63.83984,-3.14919,4.62,2.86],
      [62,60.28322,-63.88434,-3.14919,7.42,2.86],
      [62,39.9883,-63.7302,-3.14919,24.38928,2.86],
      [64,26.56426,-35.77537,-0.00759,4.58,2.86],
      [64,19.01595,-50.9176,-1.5551,4.62,3.08],
      [64,55.43297,-35.99463,-0.00759,4.62,2.86],
      [64,61.29305,-36.03914,-0.00759,7.42,2.86],
      [64,40.99861,-35.885,-0.00759,24.38831,2.86],
      [66,23.36662,20.36165,-3.13221,4.62,2.86],
      [66,52.23119,20.63259,-3.13221,4.62,2.86],
      [66,58.09118,20.68759,-3.13221,7.42,2.86],
      [66,37.79891,20.49712,-3.13221,24.38461,2.86],
      [67,24.36367,49.61566,-0.00374,4.62,2.86],
      [67,53.22839,49.5076,-0.00374,4.62,2.86],
      [67,59.0886,49.48566,-0.00374,7.42,2.86],
      [67,38.79603,49.56163,-0.00374,24.38368,2.86],
      [69,-46.65388,54.93151,-0.33547,8.68,2.86],
      [69,-58.41982,59.03362,-0.33547,7.42,2.86],
      [69,-52.8768,57.10109,-0.33547,4.62,2.86],
      [69,-32.70064,52.27657,-0.07911,14.06,2.86],
      [69,-23.44927,51.54318,-0.07911,4.62,2.86],
      [38,40.96998,-124.32273,-3.10886,4.62,2.86],
      [3467367,38.7788,-297.58938,-0.42572,4.62,2.86],
      [28,-35.96518,-392.67031,1.18371,4.62,2.86],
      [31,81.21588,-268.97919,-3.1049,4.62,2.68],
      [31,55.71197,-269.9155,-3.1049,4.62,2.68],
      [31,61.64823,-269.69757,-3.1049,7.42,2.68],
      [32,-21.52814,-299.83387,-3.5711,4.62,2.68],
      [32,-55.73263,-284.1674,-3.5711,4.62,2.68],
      [32,-50.33192,-286.64105,-3.5711,7.42,2.68],
      [206,-18.88062,-229.226,-3.12694,4.62,2.68],
      [206,-43.51168,-212.34438,0.01465,4.62,2.68],
      [206,-40.49555,-220.92147,-4.69773,7.42,2.68],
      [207,-67.38944,-208.99226,-1.5641,4.62,2.68],
      [207,-69.90614,-233.39071,1.5775,4.62,2.68],
      [207,-68.53831,-237.53182,-3.13489,7.42,2.68],
      [207,-55.62657,-213.78376,-3.13489,4.62,2.68],
      [208,24.43899,-275.26413,-3.12791,4.62,2.68],
      [208,-0.17574,-258.3587,0.01369,4.62,2.68],
      [208,2.8321,-266.9387,-4.6987,7.42,2.68],
      [209,-47.86209,-184.57514,-3.13725,4.62,2.68],
      [209,-72.31782,-167.4405,0.00435,4.62,2.68],
      [209,-69.39027,-176.04823,-4.70804,7.42,2.68],
      [27,-36.07032,-353.64137,-0.38709,40,3.36],
      [27,-15.48421,-362.03347,-0.38709,4.62,3.36],
      [27,-56.66569,-345.2455,-0.38709,4.62,3.36],
      [27,-62.08309,-343.03705,-0.38709,7.42,3.36],
      [29,32.19772,-381.81698,-0.38709,30.6,3.04],
      [29,14.44533,-374.58007,-0.38709,4.62,3.04],
      [29,28.82024,-393.86386,-1.95789,18.54,3.23],
      [29,23.94656,-405.81918,-1.95789,7.42,3.23],
      [29,7.66938,-406.93767,-3.52868,13.76,3.39],
      [29,16.11496,-410.38058,-3.52868,4.62,3.39],
      [29,25.87553,-414.35956,-3.52868,16.6,3.39],
      [219,42.34545,-164.66023,-1.5551,4.62,2.86],
      [2191,99.08856,-147.69662,-1.5551,4.62,2.86]
    ],
    "lanes": [
      [31,0,[[53.774,-268.64569],[83.03554,-267.57143]]],
      [32,0,[[-56.89301,-282.16198],[-19.26989,-299.39427]]],
      [32,1,[[-56.89301,-282.16198],[-63.64844,-279.06783],[-63.9016,-262.9445],[-40.51111,-262.57724]]],
      [206,0,[[-16.81039,-227.85546],[-45.40854,-228.27457]]],
      [206,1,[[-17.02375,-213.2964],[-45.6219,-213.71551]]],
      [206,2,[[-39.26231,-213.62231],[-39.04895,-228.18137]]],
      [206,3,[[-23.15336,-213.38623],[-23.09826,-217.14598]]],
      [206,4,[[-23.09826,-217.14598],[-22.93999,-227.94529]]],
      [207,0,[[-68.74528,-206.64119],[-68.54728,-236.19179]]],
      [207,1,[[-68.70582,-212.53131],[-55.63555,-212.44374]]],
      [208,0,[[26.51054,-273.89559],[-2.088,-274.28704]]],
      [208,1,[[26.31126,-259.33633],[-2.28729,-259.72778]]],
      [208,2,[[4.07239,-259.64073],[4.27167,-274.19999]]],
      [208,3,[[20.18157,-259.42023],[20.23303,-263.18004]]],
      [208,4,[[20.23303,-263.18004],[20.38085,-273.97949]]],
      [209,0,[[-45.77785,-183.22601],[-74.3788,-183.35029]]],
      [209,1,[[-45.84111,-168.66553],[-74.44207,-168.78981]]],
      [209,2,[[-68.08186,-168.76217],[-68.01859,-183.32265]]],
      [209,3,[[-51.97132,-168.69216],[-51.95498,-172.45229]]],
      [209,4,[[-51.95498,-172.45229],[-51.90805,-183.25265]]]
    ]
  }
  function passages(L) {
    const {
      site: { id },
      y,
      k,
      targets: t,
    } = L
    const out = []
    const number = (i) => String(i + 1).padStart(2, '0')
    const at = (x, z, h = y) => ({ x, z, y: h })
    const mid = (a, b) => at((a.x + b.x) / 2, (a.z + b.z) / 2, (a.y + b.y) / 2)
    const extra = (code, name, ...path) => {
      const points = path.map((p) => (typeof p === 'number' ? t[p].observed : at(p.x, p.z, p.y)))
      out.push({
        code,
        name,
        points,
        gap: id === 68 ? 0.38 : 0.4,
        kind: id === 68 ? 'auditorium' : 'interior',
      })
    }
    for (const [i, [building, x, z, a, w, d]] of axes.aisles.entries()) {
      if (
        building !== id ||
        (id === 62 && Math.abs(d - 3.08) > 0.01 && k > 4) ||
        (id === 69 && w === 7.42 && k > 2) ||
        (id === 29 && w === 16.6 && k === 5)
      )
        continue
      const cs = Math.cos(a),
        sn = Math.sin(a)
      const half = Math.max(0.12, w * 0.5 - 0.64)
      const points = [-half, 0, half].map((v) =>
        at(x + v * cs + d * sn * 0.5, z + v * sn - d * cs * 0.5),
      )
      out.push({
        code: 'g' + number(i),
        name: '外廊 ' + number(i),
        kind: 'gallery',
        gap: Math.min(1.8, d * 0.67),
        points,
      })
    }
    for (const [n, [building, i, chain]] of axes.lanes.entries()) {
      if (building !== id) continue
      // The decks over these entrances are open voids on upper storeys.
      if ([206, 208, 209].includes(id) && i >= 3 && k > 3) continue
      const points = chain.map(([x, z]) => at(x, z))
      if (id === 207 && i === 0) {
        const [a, b] = points,
          shift = 0.29 / Z.dist(a, b)
        a.x += (b.x - a.x) * shift
        a.z += (b.z - a.z) * shift
      }
      out.push({
        code: 'd' + number(n),
        name: '内廊 ' + number(n),
        kind: 'lane',
        gap: 1.55,
        points,
      })
    }
    if (id === 68) {
      extra('a1', '北门直梯', 0, 4, 5, 6, 7)
      extra('a2', '北侧过道', 6, 2, 8)
      extra('a3', '南侧过道', 7, 9)
      extra('a4', '东门绕行', 8, 1, 9)
      extra('a5', '台前横廊', 8, 9)
      extra('a6', '主席台两侧', 8, 3, 9)
    }
    if (id === 36) {
      const [n, s] = L.stairs
      const lobby = mid(n, s)
      extra('c1', '西侧梯厅', n, lobby, s)
      if (k >= 2 && k <= 6) {
        // Match opposite door pairs, then turn into the end room.
        const doors = L.rooms.map((r) => r.entry)
        const centre = doors.slice(0, 7).map((a, i) => mid(a, doors[i + 7]))
        extra('c2', '中央走廊', lobby, ...centre, at(169.16, -80.0), doors[14])
      } else if (k === 1) {
        extra('c2', '训练厅通道', 0, 4, 5)
        extra('c3', '运动场侧门通道', 5, 3, 6)
      } else {
        extra('c2', '球馆南侧通道', s, 2, at(161, -69.55, 23.21))
      }
    }
    if (id === 219) {
      if (k === 1) {
        extra('c1', '借阅区柱廊', 0, 3, 5, 6)
        extra('c2', '校医室通道', 1, 0, at(46.35, -168.35), at(59.85, -168.25), 4)
      } else if (k <= 5) {
        const doors = L.rooms.map((r) => r.entry)
        const corner = at(49.64, -168.06)
        extra('c1', '南翼走廊', corner, ...doors.slice(0, 5).map((e) => at(e.x + 0.03, e.z - 1.27)))
        extra(
          'c2',
          '西翼走廊',
          corner,
          ...doors
            .slice(5)
            .reverse()
            .map((e) => at(e.x + 1.26, e.z + 0.02)),
        )
        extra('c3', '梯厅转角', corner, at(41.2, -168.1), 8)
      }
    }
    if (id === 28) {
      const i = k === 1 ? 2 : 1
      extra('c1', '借阅台通道', 0, i, i + 2)
      extra('c2', '书架间通道', i + 2, i + 1)
    }
    if (id === 35 || id === 3467367) {
      const i = k === 1 ? 2 : 1
      extra('c1', '就餐区通道', 0, i, i + 1)
      if (id === 3467367 && k === 2) extra('c2', '露天阳台外廊', 0, 3, 4)
    }
    if (id === 17) {
      if (k === 1) {
        extra('c1', '看台下通道', 0, 4, 5)
        extra('c2', '场边到舞台', 1, 2, 3)
      } else extra('c1', '看台上层', 0, 1)
    }
    if (id === 901 || id === 902) {
      extra('c1', '台前过道', 0, 2, 1)
      extra('c2', '阶梯席过道', 2, 3)
    }
    if (id === 940 && k === 7) extra('c1', '观景窗内廊', 0, 1)
    if (id === 38 && k === 1) extra('c1', '展厅入口', 0, 2)
    if (id === 2191) {
      if (k === 1) {
        extra('c1', '前厅通道', 1, 2, 0)
        extra('c2', '池座过道', 3, 6, 7)
        extra('c3', '后厅横廊', 8, 7, 9)
      } else if (k === 2) {
        extra('c1', '楼座过道', 2, 3, 1)
      }
    }
    return out
  }
  // Store the turn-by-turn path, not just its endpoints. A shortcut through
  // the courtyard would lose the inside corner of an L-shaped corridor.
  function trace(book, points) {
    const route = [points[0]]
    for (const next of points.slice(1)) {
      const part = book.network.route(route.at(-1), next)
      if (!part) return null
      route.push(...part.slice(1))
    }
    return route
  }
  // These axes face the end wall, a column or the outside apron when
  // followed in survey order. Enter from the other side to see the rooms.
  const reverseViews = new Set([
    'g02',
    'g03',
    'g05',
    'g07',
    'g08',
    'g10',
    'g24',
    'g27',
    'g35',
    'g44',
    'g46',
    'g49',
    'g65',
    'g76',
    'd03',
    '38/1/g42',
    '35/1/c1',
    '36/1/c2',
    '36/1/c3',
    '219/1/c1',
    '219/1/c2',
    '2191/1/c3',
  ])
  function viewpoint(book, L, item) {
    const { points, code, name, gap } = item
    const key = L.key + '/' + code
    const base = { key, owner: L, site: L.site, k: L.k, name, type: 'passage', available: false }
    const stops = points.map((p) => book.grid.match(p, 1, gap, 47))
    if (
      stops.some(
        (p, i) => !p || Z.dist(p, points[i]) > gap || book.network.area(p) !== book.network.main,
      )
    )
      return base
    const fwd = trace(book, stops)
    const back = trace(book, stops.slice().reverse())
    if (!fwd || !back) return base
    const end = (path) => {
      const first = path[0]
      const facing = path.find((p) => Z.dist(p, first) > 1.35) || path.at(-1)
      const length = path.slice(1).reduce((d, p, i) => d + Z.dist(path[i], p), 0)
      return {
        ...base,
        ...first,
        pitch: -0.073,
        yaw: Z.look(first, facing),
        passage: path,
        length,
        available: true,
      }
    }
    const stairLanding = code === 'g75' && L.k < L.site.n
    const reverse = stairLanding || reverseViews.has(code) || reverseViews.has(key)
    let front = end(reverse ? back : fwd),
      other = end(reverse ? fwd : back)
    // At a bridge landing the two buildings can share part of the walk.
    if (book.locate(front, 0.02, L)?.owner !== L && book.locate(other, 0.02, L)?.owner === L)
      [front, other] = [other, front]
    // Across these short landings the stairs are at right angles to
    // the route. Include the rail and steps as well as the end of the hall.
    if ((code === 'g42' && L.k > 1) || stairLanding) {
      const stair = L.stairs[0]
      const turn = stair.yaw - front.yaw
      front.yaw += 0.41 * Math.atan2(Math.sin(turn), Math.cos(turn))
      front.pitch = -0.12
    }
    front.other = other
    other.other = front
    other.returning = true
    return front
  }
  Object.assign(Z, { axes, passages, viewpoint })
})(window.ZhCampus)
