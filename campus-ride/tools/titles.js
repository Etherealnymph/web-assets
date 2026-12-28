/* A continuous camera take. Titles are composited after the WebGL render,
 * so the mobile controls, map and playback bar never appear on film. */
window.prepareFilm = async ({ width, height, quality }) => {
  const board = Campus.canvas(width, height),
    target = Campus.canvas(width, height)
  const ctx = target.getContext('2d', { alpha: false })
  const world = new Campus.World(board, site)
  world.quality(quality)
  world.size(width, height)
  const { path } = await loadCampus(world, site, () => {})
  const duration = path.duration
  const smooth = (t) => {
    t = Campus.clamp(t, 0, 1)
    return t * t * (3 - 2 * t)
  }
  function caption(t) {
    const start = t < 4.76,
      ending = t > duration - 6
    const ch = site.chapters.findLastIndex((c) => t >= c[1])
    const point = site.chapters[ch]
    const delta = t - point[1]
    const a = start
      ? smooth((t - 0.21) / 0.68) * smooth((4.61 - t) / 0.74)
      : ending
        ? smooth((t - duration + 6) / 1.2)
        : ch
          ? smooth(delta / 0.5) * smooth((3.58 - delta) / 0.78)
          : 0
    if (!a) return false
    ctx.drawImage(board, 0, 0)
    ctx.save()
    ctx.scale(width / 1920, height / 1080)
    ctx.globalAlpha = a
    const gradient = ctx.createLinearGradient(0, 1080, 0, ending || start ? 694 : 801)
    gradient.addColorStop(0, 'rgba(5,23,27,.81)')
    gradient.addColorStop(1, 'rgba(8,26,31,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 1920, 1080)
    ctx.translate(98, 982 + (1 - a) * 11)
    ctx.shadowBlur = 6
    ctx.shadowColor = 'rgba(6,21,29,.48)'
    const ink = '#fff9eb',
      accent = '#ffe0a1'
    const text = (s, x, y, size, color = ink, serif = false, weight = 600) => {
      ctx.fillStyle = color
      ctx.font =
        weight +
        ' ' +
        size +
        'px ' +
        (serif
          ? '"STSong","SimSun","Songti SC",serif'
          : '"Microsoft YaHei","PingFang SC",system-ui,sans-serif')
      ctx.fillText(s, x, y)
    }
    if (start) {
      text(
        '校园漫游   /   ' + site.number + '      ' + site.city + '  ·  ' + site.area,
        1,
        -108,
        28,
        accent,
      )
      text(site.title, 0, -14, 84, ink, true)
      text(site.campus, 1, 36, 31)
    } else if (ending) {
      text(site.campus + '  ·  ' + site.area, 0, -88, 46, ink, true)
      text(
        '虚拟过山车     /     网页场景与路线   Etherealnymph          原创配乐   Autumn Line',
        1,
        -26,
        26,
      )
      text(
        '© OpenStreetMap contributors    ·    openstreetmap.org/copyright        /        Mapzen  ·  SRTM data courtesy of the U.S. Geological Survey',
        1,
        23,
        22,
        ink,
        false,
        400,
      )
    } else {
      ctx.fillStyle = accent
      ctx.fillRect(0, -48, 6, 59)
      text(String(ch + 1).padStart(2, '0'), 28, 0, 37, accent)
      text(point[0], 97, 0, 46, ink, true)
    }
    ctx.restore()
    return true
  }
  function frame(t) {
    const f = path.get(t)
    world.draw(f.p, f.q, f.fov, t)
    const out = caption(t) ? target : board
    return out.toDataURL('image/jpeg', quality < 2 ? 0.93 : 0.975).split(',')[1]
  }
  window.batchFilm = ([i, count, fps, offset]) =>
    Array.from({ length: count }, (_, j) => frame(offset + (i + j) / fps))
  return duration
}
