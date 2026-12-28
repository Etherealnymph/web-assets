// The visitor's vessel. Model in metres with the bow facing -Z, using the
// same hull footprint as the dock, pier and through-bridge collision checks.
import * as T from './vendor/three.module.js'
import { Atelier, meshGrid, pieces, TAU } from './scroll-maker.js'
const wood = '#774629',
  gunwale = '#482e21',
  brass = '#c4985b',
  cord = '#c09865'
const { square, barrel } = pieces
// One dock module for all eight landings. Board joints, piles and cordage
// share the mapped 6.9 m by 4.5 m deck used for landing and boat clearance.
export function jetty(a, x, z) {
  a.under(x, 0, z, 0, () => {
    for (let i = -10; i <= 10; i++) {
      a.box(
        ['#a9794d', '#98683b', '#ae8055', '#ab7947'][(i + 12) % 4],
        i * 0.328,
        0.184,
        0,
        0.32,
        0.127,
        4.485,
      )
      for (const s of [-1, 1]) a.cylinder(gunwale, i * 0.328, 0.249, s * 1.798, 0.017, 0.006, 0.017)
    }
    for (const s of [-1, 1]) {
      a.box(wood, 0, 0.034, s * 1.781, 6.919, 0.193, 0.204)
      for (const k of [-1, 0, 1]) {
        const u = s * 3.11,
          v = 2.053 * k
        a.cylinder(gunwale, u, -0.113, v, 0.128, k ? 2.061 : 1.125, 0.13)
        if (!k) continue
        a.cylinder(wood, u, 0.924, v, 0.129, 0.02, 0.129)
        a.cylinder('#a67848', u, 0.939, v, 0.091, 0.004, 0.089)
        for (let j = 0; j < 4; j++) a.cylinder(cord, u, 0.597 + j * 0.033, v, 0.142, 0.031, 0.142)
        a.beam(gunwale, [s * 1.96, 0.025, v], [u, -0.732, v], 0.066, square)
      }
      a.rope(
        cord,
        [
          [-3.11, 0.643, s * 2.053],
          [-1.33, 0.462, s * 2.053],
          [1.543, 0.471, s * 2.053],
          [3.11, 0.643, s * 2.053],
        ],
        0.018,
        19,
      )
    }
  })
}

function hull(a, edge) {
  const beam = (t) => 0.798 * (1 - 0.76 * Math.abs(t) ** 3)
  const rise = (t) => 0.207 + 0.296 * Math.abs(t) ** 3 - 0.042 * t
  for (const side of [-1, 1]) {
    // Overlapping strakes curl into each stem. Darken the lowest strake.
    for (let j = 0; j < 5; j++) {
      a.stamp(
        meshGrid(27, 3, (u, v) => {
          const t = 2 * u - 1,
            k = (j + v) / 5
          return [
            side * beam(t) * (0.614 + 0.39 * Math.sin(1.49 * k) + 0.013 * v),
            rise(t) - (0.633 + 0.847 * (rise(t) - 0.21)) * (1 - k),
            t * (1.93 + 0.248 * k),
          ]
        }),
        [gunwale, '#573623', '#79462a', '#9d683a', wood][j],
        0,
        0,
        0,
      )
    }
    for (let i = -12; i < 12; i++) {
      const t = i / 12,
        b = (i + 1) / 12
      for (const [dy, color, r] of [
        [0.023, edge, 0.055],
        [-0.053, brass, 0.017],
      ]) {
        a.beam(
          color,
          [side * beam(t), rise(t) + dy, t * 2.18],
          [side * beam(b), rise(b) + dy, b * 2.18],
          r,
          square,
          r * 1.2,
        )
      }
    }
    a.box(wood, 0, 0.006, side * 2.115, 0.36, 0.869, 0.093, 0, side * 0.291)
    a.box(edge, 0, 0.401, side * 2.165, 0.35, 0.228, 0.1)
    a.box(brass, 0, 0.526, side * 2.165, 0.386, 0.04, 0.11)
  }
  for (let i = -10; i <= 10; i++) {
    const t = i / 10
    a.box(
      ['#935633', '#aa7344', '#9c6337', '#99613c'][(i + 12) % 4],
      0,
      0.032 + 0.341 * Math.abs(t) ** 3,
      i * 0.2,
      1.914 * beam(t * 0.94),
      0.089,
      0.199,
      0,
      -t * Math.abs(t) * 0.427,
    )
  }
  for (const z of [-1.24, 0.143, 1.026]) {
    a.box('#a7683a', 0, 0.224, z, 1.52 * beam(z / 2.18) + 0.244, 0.103, 0.235)
    for (const s of [-1, 1]) a.box(gunwale, 0.396 * s, 0.137, z, 0.13, 0.201, 0.109)
  }
  for (const side of [-1, 1]) {
    a.cylinder(wood, 0.679 * side, 0.343, -0.934, 0.043, 0.315, 0.043)
    a.cylinder(brass, 0.679 * side, 0.511, -0.934, 0.048, 0.044, 0.048)
    a.beam(gunwale, [0.597 * side, 0.43, -0.934], [0.76 * side, 0.43, -0.934], 0.028)
    for (let i = 0; i < 3; i++)
      a.cylinder(cord, 0.679 * side, 0.337 + i * 0.029, -0.934, 0.057, 0.027, 0.058)
    a.rope(
      cord,
      [
        [0.679 * side, 0.383, -0.934],
        [0.484 * side, 0.26, -1.577],
        [0, 0.483, -2.136],
      ],
      0.014,
    )
  }
  for (let j = 0; j < 4; j++) {
    const rope = []
    for (let i = 0; i <= 19; i++) {
      const t = (i / 19) * TAU
      rope.push([Math.sin(t) * (0.164 - 0.02 * j), 0.22 + 0.024 * j, Math.cos(t) * 0.159 - 1.597])
    }
    a.rope(cord, rope, 0.014, 21)
  }
  a.box(edge, 0, 0.455, -2.19, 0.34, 0.113, 0.21)
}
function sail(a, edge) {
  a.cylinder(wood, 0, 1.165, 0, 0.049, 2.33, 0.048)
  for (let i = 0; i <= 5; i++) {
    const t = i / 5
    a.beam(
      wood,
      [-0.09, 0.506 + t * 1.56, 0.024],
      [0.943 - 0.31 * t, 0.61 + t * 1.531, 0.099 - 0.04 * t],
      0.022,
    )
  }
  a.stamp(
    meshGrid(13, 23, (u, t, i, j) => {
      const x = 0.011 + u * (0.913 - 0.31 * t)
      const hue = i < 1 || i > 12 || j === 0 || j === 23 ? '#a47441' : '#f5dba6'
      return [
        x,
        0.517 + t * 1.559 + u * 0.098,
        0.055 +
          u * (0.048 - 0.043 * t) -
          0.161 * Math.sin(Math.PI * u) * (0.9 + 0.13 * Math.sin(t * 31.4)),
        new T.Color(hue),
      ]
    }),
    0xffffff,
    0,
    0,
    0,
  )
  a.rope(
    cord,
    [
      [0, 2.23, 0],
      [0.67, 2.132, 0.067],
      [0.95, 0.602, 0.077],
      [0, 0.08, 0],
    ],
    0.009,
    15,
  )
  a.stamp(
    meshGrid(2, 14, (u, v) => [
      -v * 0.691,
      2.3 + (u - 1) * 0.176 * (1 - v),
      Math.sin(v * 9) * 0.092,
    ]),
    edge,
    0,
    0,
    0,
  )
}
function oar(a) {
  a.beam('#82512c', [-0.46, 0, 0], [1.12, 0, 0], 0.033, barrel)
  a.beam(gunwale, [-0.481, 0, 0], [-0.303, 0, 0], 0.037, barrel)
  a.stamp(
    meshGrid(5, 14, (u, v) => [
      0.873 + v * 0.561,
      0.034 * Math.sin(u * Math.PI),
      (u - 0.5) * (0.055 + 0.211 * Math.sin(v * 2.77) ** 0.58),
    ]),
    '#8f582f',
    0,
    0,
    0,
  )
  for (let j = 0; j < 5; j++) {
    const x = j * 0.021
    a.beam(cord, [x - 0.047, 0, 0], [x - 0.026, 0, 0], 0.044)
  }
}
export function makeLaunch(scene, config, sky) {
  const boat = new T.Group()
  scene.add(boat)
  const edge = { luoshen: '#ac4931', jiangshan: '#395751', fuchun: '#63402b', qingming: '#963b24' }[
    config.id
  ]
  const a = new Atelier(boat, sky)
  hull(a, edge)
  a.done()
  let rig = null
  if (config.id === 'qingming' || config.id === 'luoshen') {
    rig = new T.Group()
    rig.position.set(-0.458, 0.111, 1.499)
    const cloth = new Atelier(rig, sky)
    sail(cloth, edge)
    cloth.done()
    boat.add(rig)
  }
  const pair = []
  for (const side of [-1, 1]) {
    const pivot = new T.Group()
    const arm = new Atelier(pivot, sky)
    oar(arm)
    arm.done()
    pivot.position.set(side * 0.758, 0.261, -0.323)
    pivot.rotation.order = 'YXZ'
    boat.add(pivot)
    pair.push({ side, pivot })
  }
  let phase = 0,
    last = 0,
    drive = 0
  const stroke = (time, speed, turn) => {
    const dt = Math.min(0.066, Math.max(0, time - last))
    last = time
    const level = Math.min(1, Math.abs(speed) * 0.46 + Math.abs(turn) * 0.54)
    drive += (level - drive) * (1 - Math.exp(-8 * dt))
    phase += dt * (2.894 + Math.min(1.91, Math.abs(speed) * 0.456))
    if (!time) {
      drive = 0
      phase = 0
    }
    for (const { side, pivot } of pair) {
      const rest = -1.278 * (1 - drive)
      // Blades drive aft on the wet half of a stroke, then recover in air.
      const push = Math.max(-1, Math.min(1, speed * 0.79 + side * turn))
      const power = drive * (0.66 + 0.34 * Math.abs(push))
      pivot.rotation.y =
        (side < 0 ? Math.PI : 0) + side * (rest - 0.794 * Math.sin(phase) * power * push)
      pivot.rotation.z = -0.149 - 0.206 * Math.cos(phase) * power
    }
  }
  stroke(0, 0, 0)
  return { boat, rig, stroke }
}

export class RiverView {
  constructor() {
    this.follow = false
    this.reset()
    this.blend = 0
  }
  reset() {
    this.pan = 0
    this.tilt = 0
  }
  turn(dx, dy, sensitivity) {
    this.pan -= dx * sensitivity
    this.tilt = T.MathUtils.clamp(this.tilt - dy * sensitivity, -1.063, 0.902)
  }
  aim(eye, target, player, yaw, time, dt, config, world, centre, width) {
    const h = yaw + this.pan,
      s = Math.sin(h),
      c = Math.cos(h)
    // A drag changes the gaze, never the heading used by the physics.
    const seat = 1.312 + 0.032 * Math.sin(time * 2.6)
    const elevation = T.MathUtils.clamp(0.36 - this.tilt, 0.126, 1.304)
    const radius = 7.63 * Math.cos(elevation)
    let space = this.follow ? 1 : 0
    if (space) {
      const bridge = Math.abs(player.z - config.crossing)
      space = T.MathUtils.smoothstep(bridge, 6.35, 14.5)
      for (let i = 1; i <= 10 * space; i++) {
        const x = player.x + s * radius * i * 0.1,
          z = player.z + c * radius * i * 0.1
        if (
          Math.abs(x - centre(config, z)) > width(config, z) - 0.8 ||
          world.boatBlocked(x, z, true)
        ) {
          space = Math.max(0, (i - 2) * 0.1)
          break
        }
      }
    }
    // Ease back down to a seated view before the bridge fills the frame.
    this.blend += (space - this.blend) * (1 - Math.exp(-dt * 8.24))
    if (Math.abs(this.blend - space) < 0.001) this.blend = space
    const f = this.blend,
      dist = radius * f
    const clearSail = world.rig
      ? Math.sin(Math.PI * Math.min(1, f * 2.018)) *
        (1 - T.MathUtils.smoothstep(0.08, 0.45, Math.abs(world.rig.rotation.x))) *
        0.93
      : 0
    const y = seat + (Math.sin(elevation) * 7.63 + 0.615 - seat) * f + clearSail
    eye.set(player.x + s * dist, y, player.z + c * dist)
    const viewPitch = T.MathUtils.lerp(this.tilt - 0.214, -elevation, f) - clearSail * 0.18
    target.set(
      eye.x - s * Math.cos(viewPitch),
      eye.y + Math.sin(viewPitch),
      eye.z - c * Math.cos(viewPitch),
    )
  }
}
