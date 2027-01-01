/* Build the clickable floor inventory from a full, passing traversal report.
 * node tests/report.cjs <travel.json> [--write]
 * With no --write, the checked in copy must match exactly.
 */
const assert = require('node:assert/strict')
const { readFileSync, writeFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { Z, m, root, hash } = require('./traverse.cjs')
const audit = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const { aisles, lanes } = Z.axes
const rows = audit.checks
assert.equal(hash, Z.revision)
assert.equal(audit.hash, hash)
assert.deepEqual(audit.faults, [])
const report = new Map()
const sum = (type) => audit.summary[type].checked
for (const { type, ref, issue } of rows) {
  assert(!issue, ref + ' ' + issue)
  const set = report.get(type) || new Set()
  assert(!set.has(ref), 'duplicate ' + ref)
  set.add(ref)
  report.set(type, set)
}
for (const [type, set] of report) assert.equal(set.size, sum(type))
const checked = (type, ref) => assert(report.get(type)?.has(ref), type + ' ' + ref)
assert.equal(sum('pin'), m.targets.length)
assert.equal(sum('level'), m.areas.size)
assert.equal(sum('room'), m.rooms.length)
assert.equal(sum('fromGate'), m.rooms.length)
const sections = [
  ['南教学区', [65, 41, 40, 64, 62, 63, 69, 67, 66, 901, 902, 68, 940]],
  ['北教学区和运动场', [27, 29, 28, 17]],
  ['东侧场馆', [38, 219, 2191, 36]],
  ['生活区', [206, 207, 208, 209, 32, 31, 35, 3467367]],
]
const ids = sections.flatMap((s) => s[1])
assert.equal(new Set(ids).size, m.sites.size)
const link = (label, href) => '[' + label + '](index.html' + href + ')'
const pin = (t, label = t.name) => link(label, '#pin=' + t.key)
const num = (v) => String(v).padStart(2, '0')
const mark = (n, s) => s + num(n)
const asText = (list) => (list.length ? list.join(' ') : '—')
const content = [],
  add = (...lines) => content.push(...lines)
const unique = (n) => new Set(n).size
const extra = m.rooms.filter((t) => t.role === 'studio').length
add(
  '# 珠海一中逐层核查和直达入口',
  '',
  '点房号进房间，点梯号到该层楼梯口，点廊号看连接处。**点过道名**可以站在通道一端，按 **N** 或点「走过道」到另一端，再按一次沿原通道返回。用 **WASD** 或摇杆接管。按 **V** 或点「楼层图」选其他路线。导览编号只在本项目中使用。',
  '',
  '从 ' +
    link('厚德楼②阶梯教室', '#hd2Lecture') +
    '、' +
    link('立德楼连廊转角', '#lideCorner') +
    '、' +
    link('报告厅观众席', '#hallSeats') +
    ' 或 ' +
    link('至贤楼门楼阳台', '#xianDeck') +
    ' 开始，也可以回到 [游览说明](README_cn.md)。',
  '',
  '## 对照范围',
  '',
  '- 按 ' +
    m.sites.size +
    ' 栋楼、' +
    sum('level') +
    ' 个可选楼层统计，包括屋面、看台和塔楼。至美楼⑤、⑥共用楼体。公共区域也有独立落点。',
  '- [公开房间目录](https://github.com/revalue-o/zh1z-campus/blob/main/src/rooms.json)有 ' +
    (m.rooms.length - extra) +
    ' 条记录。另有 ' +
    extra +
    ' 个艺体楼原包空室标作「空」。这些空室没有公开房号依据，单独统计。',
  '- [公开路径](https://github.com/revalue-o/zh1z-campus/blob/main/src/routes.json)覆盖 01–47 号梯。48–52 号按本地模型补记。共测试 ' +
    sum('approach') +
    ' 个楼梯口、' +
    sum('flight') / 2 +
    ' 对相邻梯口，上下行分开走。52 号是报告厅北门通往后排横廊的直梯，上下口属于同一楼层。',
  '- 「外」对应 ' +
    aisles.length +
    ' 条走廊轴线，「内」对应 ' +
    lanes.length +
    ' 条宿舍内廊线，编号按 [passages.js](passages.js) 的行序从 01 起算。按实际楼层展开后分别测试 ' +
    sum('gallery') +
    ' 和 ' +
    sum('lane') +
    ' 段。连廊单列，跨楼的相同廊号只计一次。',
  '- 有名称的通道另按模型实测 ' +
    sum('interior') +
    ' 段，包括艺体楼的中央走廊、笃行楼的两翼和转角、图书馆、食堂、体育馆和剧场等。这些路线与报告厅的过道未计入公开轴线数。「—」表示没有单列的路线或地点，仍可在可走地面自由移动。',
  '- 本地通行检查覆盖 ' +
    sum('threshold') +
    ' 个门口、' +
    sum('pin').toLocaleString('en-US') +
    ' 个常规落点、' +
    (sum('interior') + sum('auditorium') + sum('gallery') + sum('lane')) +
    ' 个过道入口和南门到全部 ' +
    sum('fromGate') +
    ' 间房的门前路径。走廊和连廊按采样点顺序正反向走，房间由门口进去再退出。',
  '- 报告厅另有 ' +
    sum('auditorium') +
    ' 条双向检查路线，覆盖两侧过道、北门直梯和后廊、东门、台前横廊及主席台。',
  '- 以上是目录、抽样坐标和通行性检查。原包和在线版有版本差异，墙面、家具、标识等细节仍可能不同，详见 [来源与限制](SOURCES.md)。',
)
const anchors = new Set(),
  floorCount = new Set()
for (const [section, sites] of sections) {
  add(
    '',
    '## ' + section,
    '',
    '| 楼栋 · 层 | 房间与公共区域 | 楼梯口 | 过道 | 跨楼连廊 |',
    '| --- | --- | --- | --- | --- |',
  )
  for (const id of sites) {
    const site = m.site(id)
    for (const L of site.levels) {
      assert(!floorCount.has(L.key))
      floorCount.add(L.key)
      checked('level', L.key)
      const dest = [],
        stairs = [],
        walks = []
      for (const t of L.targets) {
        assert(t.available)
        checked('pin', t.key + ' ' + t.name)
        anchors.add(t.key)
        if (t.type === 'stair') {
          const same = t.step.first === t.step.last
          const first = t.step.targets[0] === t
          checked('approach', t.index + '/' + (same ? (first ? 'lower' : 'upper') : t.k))
          stairs.push(pin(t, num(t.index) + (same ? (first ? ' 下口' : ' 上口') : '')))
        } else if (t.room) {
          checked('room', L.key + '-' + t.number)
          checked('fromGate', L.key + '-' + t.number)
          const suffix =
            {
              lecture: '阶',
              office: '办',
              youth: '团',
              lab: '机',
              storage: '储',
              pantry: '茶',
              studio: '空',
            }[t.room.role] || ''
          dest.push(pin(t, String(t.number) + suffix))
        } else if (t.type !== 'bridge') {
          if (t.type === 'gate') checked('threshold', t.key)
          dest.push(pin(t))
        }
      }
      for (const { code, kind } of Z.passages(L)) {
        const t = m.pin(L.key + '/' + code)
        assert(t?.available)
        checked(kind, t.key)
        walks.push(pin(t, t.name.replace('廊 ', '')))
      }
      const bridges = L.spans.map((s) => pin(s.mark, mark(s.index + 1, '廊')))
      const start = L.targets.find((t) => t.type === 'space' || t.type === 'tower') || L.targets[0]
      add(
        '| ' +
          pin(start, site.name + ' · ' + L.k + ' 层') +
          ' | ' +
          [dest, stairs, walks, bridges].map(asText).join(' | ') +
          ' |',
      )
    }
  }
}
assert.equal(anchors.size, m.targets.length)
assert.equal(floorCount.size, m.areas.size)
add(
  '',
  '## 楼梯逐组走查',
  '',
  '点楼层号到相应梯口。每个梯口从落脚点向前走上首段台阶，顶层向下走。相邻楼层按两个方向各走一次。',
  '',
  '| 编号 | 所在楼栋 | 位置 | 可走楼层 | 上下行合计 |',
  '| --- | --- | --- | --- | --- |',
)
for (const s of m.stairs) {
  const links = []
  const same = s.first === s.last
  assert.equal(s.targets.length, same ? 2 : s.last - s.first + 1)
  for (const [j, t] of s.targets.entries()) {
    assert.equal(t.k, same ? s.first : s.first + j)
    links.push(pin(t, same ? (j === 0 ? '门厅下口' : '后廊上口') : t.k + ' 层'))
    if (j + 1 < s.targets.length)
      for (const dir of ['up', 'down']) checked('flight', s.index + '/' + t.k + ' ' + dir)
  }
  add(
    '| ' +
      num(s.index) +
      ' | ' +
      s.site.name +
      ' | ' +
      s.title +
      ' | ' +
      links.join(' ') +
      ' | ' +
      2 * (s.targets.length - 1) +
      ' |',
  )
}
add(
  '',
  '## 连廊逐层走查',
  '',
  unique(m.spans.map((s) => s.index)) +
    ' 组连廊分布在 ' +
    m.spans.length +
    ' 个楼层位置。表中共 ' +
    sum('bridge') +
    ' 条折线，每条往返检查。环廊和分叉处会有多条折线。',
  '',
  '| 编号 | 连廊 | 楼层 | 相连楼栋 | 折线 |',
  '| --- | --- | --- | --- | --- |',
)
for (const span of m.spans) {
  const { index, name, k, ids, lines, mark: t } = span
  for (const i of lines.keys()) checked('bridge', index + '/' + k + '/' + i + ' ' + name)
  add(
    '| ' +
      mark(index + 1, '廊') +
      ' | ' +
      pin(t, name) +
      ' | ' +
      k +
      ' | ' +
      ids.map((id) => m.site(id).name).join('、') +
      ' | ' +
      lines.length +
      ' |',
  )
}
add(
  '',
  '## 复核',
  '',
  '另查过北区道路 ' +
    sum('road') +
    ' 个采样点和体育馆台地 ' +
    sum('platform') +
    ' 个采样点。模型摘要为 `' +
    hash +
    '`。',
  '',
  '本页由 [report.cjs](tests/report.cjs) 读取完整通行记录生成。[重跑方法](tools/README_cn.md)包含独立的坐标对照、逐帧引路、楼层剖面与第一人称浏览器检查。',
  '',
)
const output = content.join('\n')
const file = resolve(root, 'FLOORS.md')
if (process.argv.includes('--write')) writeFileSync(file, output)
else assert(readFileSync(file, 'utf8').replace(/\r\n/g, '\n') === output, 'FLOORS.md 已过期')
console.log(
  'verified',
  floorCount.size,
  'levels',
  anchors.size,
  'pins',
  m.stairs.length,
  'stairs',
  m.spans.length,
  'bridge levels',
)
