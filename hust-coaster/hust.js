/* Web adaptation of WangXizhe-dev's HUST Campus Coaster. See NOTICE.md. */
window.loadCampus = async (world, site, report) => {
  const { T, Path, Ground, Grove, Draw, decode, rails, life, pause } = Campus
  const B = new Draw(world)
  const data = window.TourData
  report('读取原作轨迹', 0.1)
  const [a, g] = await Promise.all([decode(data.route), decode(data.paths)])
  const [n, m, l] = new Uint32Array(a, 0, 3)
  const path = new Path(new Float32Array(a, 12, 28 * n), true)
  const flora = new Float32Array(a, 12 + 28 * n * 4, m * 7),
    actor = new Float32Array(a, 12 + 28 * n * 4 + m * 7 * 4, l * 5)
  const [x, z, r, b, scale, w, h, total] = new Float32Array(g, 0, 8)
  const field = Object.create(Ground.prototype)
  Object.assign(field, {
    x,
    z,
    k: scale,
    w,
    h,
    circles: new Set(),
    vals: new Uint8Array(g, 32, total),
    heights: new Int16Array(g, 32 + total, total),
  })
  const grove = new Grove(B, path, field, site)
  report('铺设喻园路与湖岸', 0.22)
  await pause()
  const geo = await decode(data.campus)
  data.campus = data.paths = data.route = ''
  const skin = Campus.skinHust(path),
    omit = Campus.homesFilter(data.grounds)
  const land = Campus.readLand(g, field)
  unpackHust(geo, (pos, ink, ix, water) => {
    if (!water) {
      omit(pos, ink, ix)
      skin(pos, ink, ix)
    }
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.BufferAttribute(pos, 3))
    geom.setAttribute('ink', new T.BufferAttribute(ink, 4, true))
    geom.setIndex(new T.BufferAttribute(ix, 1))
    const size = ix.length
    world.add(
      geom,
      water ? 'water' : 'solid',
      water ? 1450 : ink[3] === 10 ? 1650 : size > 19000 ? 560 : size > 4900 ? 708 : 1036,
    )
  })
  world.sea = -0.28
  Campus.southWalkway(B, field)
  B.plane(550, -6.3, -950, 7600, 6700, 0x749055, 10)
  B.flush()
  report('布置树木和行人', 0.5)
  await pause()
  for (let k = 0; k < flora.length; k += 7) {
    const [x, z, y, h, kind, w] = flora.subarray(k, k + 6)
    if (h < 0.35 || h > 39) continue
    const t =
      h < 2
        ? 0
        : kind === 1
          ? 2
          : kind === 2
            ? 8
            : kind === 3
              ? h > 10
                ? 2
                : 0
              : [1, 2, 4, 0, 3, 5, 3, 4, 6, 1][kind] || 0
    if (
      Campus.forecourtHust(x, -z) ||
      field.at(x, -z) === 136 ||
      field.at(x, -z) === 3 ||
      field.at(x, -z) === 155
    )
      continue
    grove.add(x, -z, h, t, y, true, false)
  }
  report('铺设喻家山步道与东西区街景', 0.61)
  const people = await Campus.districtsHust(B, field, grove, data.grounds, land)
  grove.draw()
  const actors = people,
    seen = new Set()
  for (let k = 0; k < actor.length; k += 5) {
    const [x, z, y, angle, kind] = actor.subarray(k, k + 5)
    if ((kind === 2 && y > 0.4) || (kind === 0 && y > 1.5)) continue
    const alt = field.level(x, -z)
    if (kind === 0) {
      const key = Math.round(x / 3) * 2400 + Math.round(z / 3)
      if (
        !field.allows(x, -z, 0.42) ||
        seen.has(key) ||
        field.at(x, -z) < 80 ||
        Math.abs(alt) > 0.67 ||
        (Math.abs(x) < 9 && z < 5)
      )
        continue
      seen.add(key)
    }
    actors.push([x, -z, kind === 0 ? alt + 0.02 : y, -angle, kind])
  }
  life(B, actors, field, grove)
  report('连接双轨与支撑', 0.79)
  await pause()
  rails(B, path, field, site)
  return { path, field, trees: grove.trees.length }
}
