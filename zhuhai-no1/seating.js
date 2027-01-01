/* Measure the horizontal seat pads, dining benches and mattresses from
 * the delivered mesh. Desk backs and tabletops give the direction of view.
 */
;((Z, C) => {
  const { T } = C
  function collect(world, g, geometry, matrix) {
    const materials = window.ZhScene.materials
    if (
      !g.spans.some(([id]) =>
        /^(TaskFabric|DeskMaple|Mattress|Bench|Upholstery|OiledTeak|PlumSeat|HallSeat)$/.test(
          materials[id].name,
        ),
      )
    )
      return
    const pos = geometry.attributes.position.array,
      paint = geometry.attributes.paint.array,
      ix = geometry.index.array
    const places = [],
      tables = [],
      a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3()
    const samples = (world.seatSamples ??= [])
    for (let j = 0; j < ix.length; j += 3) {
      const mat = materials[paint[ix[j]]].name
      if (
        !/^(TaskFabric|DeskMaple|Mattress|Bench|Upholstery|OiledTeak|PlumSeat|HallSeat|WritingDesk|Elm)$/.test(
          mat,
        )
      )
        continue
      a.fromArray(pos, ix[j] * 3)
      b.fromArray(pos, ix[j + 1] * 3)
      c.fromArray(pos, ix[j + 2] * 3)
      if (Math.abs(a.y - b.y) + Math.abs(a.y - c.y) > 0.02) continue
      const area = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z)
      if (area < 0.082) continue
      const table = mat === 'Elm' || mat === 'WritingDesk' || (mat === 'DeskMaple' && area > 0.234)
      const list = table ? tables : places
      if (
        !table &&
        (mat === 'OiledTeak' || mat === 'PlumSeat' || mat === 'HallSeat') &&
        area < 0.134
      )
        continue
      // The two triangular halves of a rotated rectangular pad share its
      // diagonal. The centre of each triangle's AABB splits it into two seats.
      const ab = a.distanceToSquared(b),
        ac = a.distanceToSquared(c),
        bc = b.distanceToSquared(c)
      const mid = (
        ab >= ac && ab >= bc ? a.clone().add(b) : ac >= bc ? a.clone().add(c) : b.clone().add(c)
      ).multiplyScalar(0.5)
      if (list.some((p) => p.point.distanceToSquared(mid) < 0.01)) continue
      list.push({ kind: mat, point: mid })
    }
    for (const item of places) {
      let desk = null,
        d = Infinity
      for (const v of tables) {
        const v2 = item.point.distanceToSquared(v.point)
        if (v2 < d) {
          desk = v.point
          d = v2
        }
      }
      for (const node of g.nodes) {
        const p = item.point.clone(),
          q = desk?.clone()
        if (g.nodes.length > 1) {
          const transform = matrix(node)
          p.applyMatrix4(transform)
          q?.applyMatrix4(transform)
        }
        const seat = { x: p.x, z: p.z, y: p.y, kind: item.kind, loft: item.kind === 'Mattress' }
        if (q) seat.yaw = Z.look(p, q)
        samples.push(seat)
      }
    }
  }
  function match(world, atlas) {
    for (const seat of world.seatSamples || []) {
      const p = { x: seat.x, y: seat.y - (seat.loft ? 1.76 : 0.47), z: seat.z }
      const b = atlas.locate(p, 0.045)
      if (!b) continue
      const room = b.mark?.room
      if (seat.loft && !room) continue
      if (seat.yaw == null) {
        const id = b.owner.site.id
        if (id === 68) seat.yaw = Math.PI * 0.5 + 0.00819
        else if (id === 2191) seat.yaw = -Math.PI + 0.0157
        else if (id === 901 || id === 902) seat.yaw = -Math.PI * 0.5 + 0.0157
        else seat.yaw = room ? Z.look(p, room.centre) : 0
      }
      if (room) room.seats.push(seat)
      const seats = (b.owner.seats ??= [])
      seats.push(seat)
    }
    world.seatSamples = null
  }
  Object.assign(Z, { sampleSeats: collect, assignSeats: match })
})(window.ZhCampus, window.Campus)
