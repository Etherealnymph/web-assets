// Angles for the original/scene comparison. Coordinates are offsets from
// a station unless an absolute anchor is supplied. Avoid the fronts of the
// piers, roof undersides and near passers-by, even on a portrait display.
const views = {
  jiangshan: {
    gate: [-37, 7, 18, 10, 9, -3, 51],
    pavilion: [23, 7, 13, -5, 3, -4, 46],
    bridge: [-21, 14, 49, 2, 5, 0, 49],
    mill: [19, 4, 10, -6, 2.42, -4, 37],
    peaks: [44, 42, 29, -49, 49, 7, 58],
    village: [31, 8, 3, -9, 4, 19, 49],
    'end-bank': [-19, 3, -16, 5, 2, 8, 47],
  },
  fuchun: {
    hamlet: [25, 5.42, 11, -4, 3, 0, 40],
    hills: [-27, 6.8, 19, 8, 7, -3, 52],
    angling: [-12, 2.46, -10, 0, 1.29, 0, 39],
    bridge: [-24, 7, 49, 1, 4.4, 2, 46, 0, 8],
    pines: [17, 3.9, -13, -4, 3.6, 3, 47],
    shoal: [-10, 2.4, 7, 0, 1.14, 0, 41],
    jetty: [-17, 3.43, -19, 4, 2.14, 3, 41],
    narrows: [21, 4.2, 36, 0, 7, 1, 48],
  },
  luoshen: {
    meeting: [0.67, 2.24, 4.4, 5.1, 1.4, -3.7, 52],
    poem: [-4.51, 1.56, 2.18, 0, 1.1, 0, 39],
    bridge: [-5.7, 1.69, 4, 0.1, 1.2, 0, 46, 17, 25],
    chariot: [-17, 4.4, 11, 0, 4.22, 2, 36, 10, -9],
    farewell: [-23, 6.13, 15, -1, 3.62, 1, 43, 9, -55],
    voyage: [-10, 4.4, -19, 2, 3.77, 0, 47, 9, -55],
    isle: [-28, 3.8, 4, 7, 2, -11, 46],
    peach: [-12, 2.9, 9, 6, 2.6, -6, 40],
  },
  qingming: {
    fields: [23, 6.4, 37, 1, 3, -9, 43],
    wharf: [-29, 8, 24, -10, 1.74, -8, 48],
    bridge: [-40, 17, 36, 1, 5.87, 0, 46],
    gatehouse: [-7, 6, 44, 0, 5.64, -1, 42],
    inn: [-16.25, 3.4, 5, 0, 2.78, 0, 45],
    pharmacy: [-15.4, 3, 3, 0, 2.76, 0, 41],
    market: [-6.74, 6.42, 19, 0, 3.12, -21, 47],
  },
}
export function studyCamera(config, world, rail, notes, cam, id) {
  const anchor =
    id ||
    { jiangshan: 'bridge', fuchun: 'bridge', luoshen: 'meeting', qingming: 'bridge' }[config.id]
  const spot = rail.stops.find((s) => s.id === anchor) ?? world.spots.find((s) => s.id === anchor)
  const note = notes.find((n) => n.original === anchor)
  let position = views[config.id][anchor]
  if (note) position = [-note.xSide * 2.12, 1.51, 0.51, 0, 1.13, 0, 54, note.x, note.z]
  if (!position) return { label: config.name }
  let [dx, h, dz, u, y, v, fov, x = spot?.x, z = spot?.z] = position
  if (config.id === 'fuchun' && ['angling', 'shoal'].includes(id)) {
    const boat = world.waterObjects.find((o) => Math.abs(o.z - (id === 'angling' ? 39 : 16)) < 0.1)
    x = boat.x
    z = boat.z
  }
  if (config.id === 'luoshen' && id === 'poem') {
    const dancer = world.waterObjects.find((o) => o.z === 98)
    x = dancer.x
    z = dancer.z
  }
  cam.position.set(x + dx, h, z + dz)
  cam.near = 0.11
  cam.fov = Math.min(
    82,
    (Math.atan(Math.tan((fov * Math.PI) / 360) * Math.max(1, 1.54 / cam.aspect)) * 360) / Math.PI,
  )
  cam.lookAt(x + u, y, z + v)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  const label = note?.label ?? spot?.name ?? config.name
  return { label, destination: spot ?? (note && { ...note, name: label }) }
}
