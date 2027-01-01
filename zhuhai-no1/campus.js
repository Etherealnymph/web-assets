/* One surveyed campus in all modes. The surrounding district and the
 * ride-only track are separate from the indoor scene and its walk grid.
 */
;((Z, C) => {
  const cues = [
    [-1, 0.02, 1.48, 3.31, 1, 9.65, 62, 0.64, 1.1],
    [7.51, 9.6, 10.5, 12.65, 0, 4, -9, 0.62, 1.07],
    [16.8, 19.5, 21.1, 22.8, 8, 3.52, -177, 0.78, 1.06],
    [25.5, 27.41, 29.3, 31.3, 1, 1, -355, 0.54, 1.04],
    [31.3, 32.8, 33.4, 35.2, -36, 11, -392, 0.62, 1.06],
    [34.8, 35.71, 36.3, 37.75, -35, 17, -464, 0.51, 1.09],
    [44, 45.91, 47.41, 49.06, -14, 9, -301, 0.59, 1.07],
    [53.6, 55.8, 57.2, 59.5, 10, 7, -170, 0.74, 1.04],
    [59.9, 63, 64.8, 66.9, 115, 15, -133, 0.72, 1.06],
    [68.1, 69.6, 71.7, 73.3, 141, 2, 54, 0.64, 1.12],
    [78.9, 81.62, 84, 86.3, 106, 3, -52, 0.72, 1.14],
    [92.5, 95.6, 98.7, 102.4, 0, 9, 21, 0.64, 1.15],
    [104, 106, 107.2, 108.8, -14, 7, -24, 0.57, 1.1],
    [119.8, 122.6, 125.6, 131, 0, 4, -9, 0.75, 1.05],
    [131.5, 134, 136, 139.4, -12, 12, 59, 0.62, 1.08],
    [140.2, 143, 145, 148.8, 0, 10, 59, 0.61, 1.065],
  ]
  // Give the turns a modest inward glance, without turning away from the
  // rails. Match angle and angular velocity across the circuit seam.
  const inward = [
    [0, -7], [4, 0], [34, 0], [38, -17], [47, -9], [54, 0],
    [60, -7], [63, 0], [66, 12], [73, 0], [76, -13], [79, 0],
    [84, -8], [88, 0], [96, 16], [102, 11], [108, 0], [128, 0],
    [138, -15], [145, -11], [149.041667, -7], [159, -7],
  ]
  function sightLines(path) {
    const smooth = (u) => u * u * (3 - 2 * u),
      rad = Math.PI / 180
    const up = C.vec(0, 1, 0),
      right = C.vec(1, 0, 0),
      turn = new C.T.Quaternion()
    let j = 0
    for (const frame of path.frames) {
      const { p, t, f, q } = frame
      while (t > inward[j + 1][0]) j++
      const [a, left] = inward[j],
        [b, rightward] = inward[j + 1]
      const pan = rad * C.mix(left, rightward, smooth((t - a) / (b - a)))
      const high = smooth(C.clamp((p.y - 8) / 24, 0, 1))
      const angle = Math.atan2(f.y, Math.hypot(f.x, f.z))
      // Keep the crest in the upper third on a climb. A fixed downward
      // gaze at altitude would hide the horizon behind the next sleeper.
      const pitch = angle - high * C.clamp(0.34 + angle, 0, 0.277)
      const aim = Math.atan2(f.x, -f.z) + pan
      frame.sight = C.vec(
        Math.cos(pitch) * Math.sin(aim),
        Math.sin(pitch),
        -Math.cos(pitch) * Math.cos(aim),
      )
      q.premultiply(turn.setFromAxisAngle(up, -pan)).multiply(
        turn.setFromAxisAngle(right, pitch - angle),
      )
    }
    return path.compose(cues)
  }
  function connect(site, m) {
    const entrances = new Map()
    for (const r of site.rooms) {
      const s = [...m.sites.values()].find((b) => b.osm === r[6])
      if (!s) throw Error('找不到楼栋 ' + r[1])
      if (!s.place) s.place = r
      let t = s.entrances[0]
      if (s.id === 32) {
        // Both arms share a storey plan. Entrances ⑤ and ⑥ sit on
        // different sides of the courtyard, over 40 m apart.
        t = s.entrances.find((p) => p.name.startsWith(r[1].endsWith('⑤') ? '南翼' : '北翼')) || t
      }
      if (t) t.place = r
      if (t?.available) r.splice(2, 3, t.x, t.z, t.doorYaw ?? t.yaw)
      entrances.set(r, t)
      C.school.schools.set(s.osm, { label: s.name, site: s })
    }
    m.entrances = entrances
    const wings = m.site(32)
    if (wings?.entrances.length === 2) {
      const [north, south] = wings.entrances
      wings.placeFor = (p) => (p.z > -271 ? south.place : north.place)
    }
    Object.defineProperty(site, 'directory', { value: m, configurable: true })
  }
  window.loadCampus = async (world, site, report) => {
    if (!window.ZhScene || !window.ZhWalking || !window.ZhImages || !window.ZhDistrict || !window.TourData.hills)
      throw Error('请将校园数据文件与网页保存在同一目录')
    if (Z.revision && Z.revision !== window.ZhScene.hash)
      throw Error('楼层目录和校园模型版本不同，请刷新或检查本地文件')
    report('读取楼层、通道与贴图', 0.09)
    const pathJob = C.decode(window.TourData.ride)
    const data = window.ZhWalking
    const footing = Z.Footing.load(data, window.ZhScene.hash)
    const links = Z.expand(data.links)
    const headroom = data.headroom && Z.expand(data.headroom)
    await Z.loadScene(world, report)
    const grid = await footing,
      network = new Z.WalkNetwork(grid).read(new Uint32Array(await links))
    window.ZhWalking = null
    report('连接楼层和步行地图', 0.68)
    await C.pause()
    const field = new Z.CampusGround(
      grid,
      network,
      headroom ? new Uint8Array(await headroom) : null,
    )
    field.rasterise()
    const m = new Z.Directory(grid, network)
    m.field = field
    Z.assignSeats(world, m)
    world.directory = m
    connect(site, m)
    const db = { campus: site.campus, source: world.revision }
    const path = sightLines(new C.Path(new Float32Array(await pathJob)))
    for (const [, , x, z] of site.chapters.concat(site.places)) field.markViewpoint(x, z)
    report('还原校外街区和凤凰山', 0.76)
    await C.pause()
    const outerTrees = C.surroundings(world, site, path, window.ZhDistrict)
    report('沿线铺设双轨和支架', 0.84)
    await C.pause()
    const mounts = window.TourData.supports
    if (!mounts || mounts.hash !== world.revision || mounts.length !== path.length)
      throw Error('轨道和支架数据版本不同，请刷新或检查本地文件')
    C.rails(new C.Draw(world), path, field, site, mounts)
    Z.visibility(world)
    const trees = window.ZhScene.groups
      .filter((g) => /植被/.test(g.category) && !g.blend)
      .reduce((n, g) => n + g.nodes.length, 0)
    return { path, field, db, trees: trees + outerTrees }
  }
})(window.ZhCampus, window.Campus)
