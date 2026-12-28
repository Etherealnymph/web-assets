const cellSize = 2
const obstacleSize = 8
const cellKey = (x, z) => x * 8192 + z

export function createPedestrianSpace({ ground, solids, limits }) {
  // Boundaries include one empty ring for each walker's neighbour checks.
  const spanX = Math.ceil(limits.x / cellSize) + 2
  const spanZ = Math.ceil(limits.z / cellSize) + 2
  const stride = 2 * spanZ
  const occupants = new Array(2 * spanX * stride).fill(null)
  const obstacles = new Map()
  const keyFor = (x, z) =>
    (Math.floor(x / cellSize) + spanX) * stride + Math.floor(z / cellSize) + spanZ

  for (const solid of solids) {
    const left = Math.floor((solid.x - solid.w * 0.5 - 1) / obstacleSize)
    const right = Math.floor((solid.x + solid.w * 0.5 + 1) / obstacleSize)
    const north = Math.floor((solid.z - solid.d * 0.5 - 1) / obstacleSize)
    const south = Math.floor((solid.z + solid.d * 0.5 + 1) / obstacleSize)
    for (let x = left; x <= right; x++)
      for (let z = north; z <= south; z++) {
        const key = cellKey(x, z)
        if (!obstacles.has(key)) obstacles.set(key, [])
        obstacles.get(key).push(solid)
      }
  }
  function floorFor(x, z, radius) {
    if (Math.abs(x) > limits.x - radius || Math.abs(z) > limits.z - radius) return null
    const y = ground(x, z)
    if (y === null) return null
    const key = cellKey(Math.floor(x / obstacleSize), Math.floor(z / obstacleSize))
    const nearby = obstacles.get(key)
    if (nearby)
      for (const solid of nearby) {
        if (
          y < solid.h &&
          Math.abs(solid.x - x) < solid.w * 0.5 + radius &&
          Math.abs(solid.z - z) < solid.d * 0.5 + radius
        )
          return null
      }
    return y
  }
  function blocked(x, y, z, radius, except) {
    const origin = keyFor(x, z)
    for (let dx = -stride; dx <= stride; dx += stride)
      for (let dz = -1; dz <= 1; dz++) {
        const cell = occupants[origin + dx + dz]
        if (!cell) continue
        for (const person of cell) {
          if (person === except || Math.abs(y - person.y) > 1.6) continue
          const gap = radius + person.radius
          if ((person.x - x) ** 2 + (person.z - z) ** 2 < gap * gap) return true
        }
      }
    return false
  }
  function add(person) {
    const key = keyFor(person.x, person.z)
    const cell = (occupants[key] ??= [])
    if (!cell.includes(person)) cell.push(person)
  }
  function remove(person) {
    const key = keyFor(person.x, person.z)
    const cell = occupants[key]
    if (!cell) return
    const index = cell.indexOf(person)
    if (index < 0) return
    const last = cell.pop()
    if (last !== person) cell[index] = last
  }
  function locate(x, z, radius, except) {
    const y = floorFor(x, z, radius)
    return y !== null && !blocked(x, y, z, radius, except) ? y : null
  }
  function move(person, x, y, z) {
    if (keyFor(x, z) === keyFor(person.x, person.z)) {
      person.x = x
      person.y = y
      person.z = z
      return
    }
    remove(person)
    person.x = x
    person.y = y
    person.z = z
    add(person)
  }
  return { add, remove, locate, move, blocked, floorFor }
}
