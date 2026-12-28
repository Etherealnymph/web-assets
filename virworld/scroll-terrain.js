import * as T from './vendor/three.module.js'
import { exposed } from './scroll-climate.js'
import { instance, randomSource, meshGrid, TAU, pieces } from './scroll-maker.js'

const smooth = (a, b, v) => T.MathUtils.smoothstep(v, a, b)
const C = T.Color
// The near ridges and the softer third plane have different silhouettes in
// each handscroll. Coordinates are set back from the bank, in scene metres.
const spurs = {
  jiangshan: [
    [-1, 91, 116, 43, 51, 45],
    [-1, 64, 69, 28, 35, 31],
    [-1, 142, 52, 105, 50, 51],
    [-1, 102, -13, 70, 39, 45],
    [-1, 83, -56, 112, 41, 37],
    [-1, 120, -93, 133, 48, 51],
    [-1, 72, -131, 60, 43, 30],
    [1, 92, 97, 68, 42, 57],
    [1, 76, 28, 40, 38, 43],
    [1, 133, 8, 102, 48, 54],
    [1, 96, -72, 70, 40, 32],
    [1, 68, -128, 39, 32, 41],
    [1, 111, -163, 106, 56, 32],
  ],
  fuchun: [
    [-1, 81, 90, 47, 58, 53],
    [-1, 118, 58, 40, 59, 53],
    [-1, 85, -50, 27, 51, 68],
    [-1, 76, -104, 63, 40, 34],
    [-1, 136, -141, 65, 60, 56],
    [1, 77, 142, 20, 61, 42],
    [1, 136, 90, 41, 50, 86],
    [1, 75, 39, 26, 57, 62],
    [1, 88, -19, 43, 54, 46],
    [1, 117, -80, 30, 49, 54],
    [1, 107, -153, 26, 65, 48],
  ],
  luoshen: [
    [-1, 79, 129, 22, 41, 37],
    [-1, 98, 52, 42, 36, 49],
    [-1, 62, 38, 22, 31, 30],
    [-1, 103, -38, 25, 62, 65],
    [-1, 60, -122, 34, 41, 39],
    [1, 65, 76, 32, 29, 35],
    [1, 126, 33, 40, 54, 47],
    [1, 73, -31, 19, 38, 47],
    [1, 106, -96, 54, 41, 33],
    [1, 82, -152, 33, 42, 49],
  ],
}
const palette = {
  jiangshan: ['#b4ac66', '#587e54', '#3b947f', '#28699a', '#29579b', '#41644d'],
  fuchun: ['#bcb392', '#788363', '#879782', '#747f76', '#58655c', '#344b41'],
  luoshen: ['#b9a86b', '#74844d', '#63967c', '#457869', '#49596c', '#53613b'],
}
const field = new Float32Array(256 * 256)
const fill = randomSource(1016)
for (let i = 0; i < field.length; i++) field[i] = fill() * 2 - 1
function lerp(a, b, p) {
  return a + (b - a) * p
}
function n2(x, z) {
  const a = Math.floor(x),
    b = Math.floor(z)
  let k = x - a,
    l = z - b
  k = k * k * (3 - 2 * k)
  l = l * l * (3 - 2 * l)
  const p = a & 255,
    q = (a + 1) & 255,
    r = (b & 255) * 256,
    s = ((b + 1) & 255) * 256
  return lerp(lerp(field[r + p], field[r + q], k), lerp(field[s + p], field[s + q], k), l)
}
function fieldFor(config) {
  const ranges = spurs[config.id],
    mount = config.mountain
  function level(side, d, z) {
    if (d < -1) return -0.76
    if (d < 36 && Math.abs(z) < 178)
      return (
        0.115 -
        0.68 * (1 - smooth(-1, 0.72, d)) +
        0.19 * n2(d * 0.23, z * 0.14) * smooth(7, 26, d) * 0.58
      )
    const x = d * side,
      dx = x + n2(x * 0.038, z * 0.024) * 3.25,
      dz = z + n2(x * 0.025, z * 0.033) * 3.1
    const distance = Math.max(d + 28, Math.abs(z)),
      mask = smooth(35, 71, d)
    const outside = smooth(168, 237, Math.abs(z))
    let p = 0
    if (d < 238)
      for (const [sign, bank, t, h, rx, rz] of ranges) {
        if (sign !== side || Math.abs(z - t) > rz * 1.5) continue
        const ex = (dx - sign * bank) / rx,
          ez = (dz - t) / rz
        const r = Math.sqrt(ex * ex + ez * ez)
        if (r > 1.36) continue
        const ridge = 1 - smooth(0.01, 1.36, r)
        const top = h * Math.pow(ridge, 1.5)
        p = Math.max(p, top) + 0.19 * Math.min(p, top)
      }
    const backdrop = outside * Math.max(0.12, smooth(0, 92, d))
    const first = n2(dx * 0.026, dz * 0.021)
    const cut = 1 - Math.abs(n2(dx * 0.09 + 0.6, dz * 0.078 - 0.4))
    const rock = n2(dx * 0.16, dz * 0.11)
    p = p * (0.85 + 0.19 * first + 0.19 * cut + 0.046 * rock)
    const near = (p + Math.max(0, (first + cut * 1.1 + rock * 0.09) * 5.2) * mount) * mask
    const far = smooth(145, 211, d)
    const wave = 0.63 + 0.43 * n2(x * 0.007, z * 0.008) + 0.26 * first + 0.24 * cut + 0.12 * rock
    const ridge = (21 + 54 * mount) * wave * (0.48 + 0.52 * smooth(210, 325, distance))
    const tail = Math.max(backdrop, far) * Math.max(0, ridge)
    return Math.max(near, tail) + 0.14 + 0.43 * n2(dx * 0.35, dz * 0.21) * mask
  }
  return level
}
function stoneMaterial(sky, config) {
  const mat = exposed(
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    sky.air,
    0.88,
  )
  const original = mat.onBeforeCompile
  const ink = config.id === 'fuchun'
  mat.onBeforeCompile = (s, g) => {
    original.call(mat, s, g)
    s.uniforms.paperNoise = sky.grain
    s.vertexShader =
      'varying vec4 ravine;attribute float bankDist;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nravine=vec4(position,bankDist);',
      )
    s.fragmentShader =
      'varying vec4 ravine;uniform sampler2D paperNoise;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 pos=ravine.xyz;
      vec2 q=pos.xz+pos.y*vec2(.27,.46);
      vec4 broad=texture2D(paperNoise,q*.00053);
      vec4 grain=texture2D(paperNoise,q*.007+(broad.rg-.5)*.003);
      vec4 clump=texture2D(paperNoise,q*.046);
      vec4 grit=texture2D(paperNoise,q*.35);
      float hills=smoothstep(.65,5.,pos.y);
      float p=abs(ravine.w-5.15+sin(pos.z*.49)*.18+(grain.b-.5)*.86);
      float trail=1.-smoothstep(1.18,2.22,p+clump.a*.21);
      float strand=1.-smoothstep(.6,2.5,ravine.w+grain.a*.41);
      vec3 earth=mix(vec3(.42,.305,.16),vec3(.57,.46,.28),grain.g);
      vec3 turf=diffuseColor.rgb*(.66+.42*broad.g+.31*grain.r);
      diffuseColor.rgb=mix(turf,earth,max(strand,trail)*(1.-hills));
      float soil=clump.b*.23+grit.a*.26-.237;
      diffuseColor.rgb*=1.+soil*(1.-hills)*1.38;
      vec2 cliff=vec2((pos.x-pos.z*.63)*.61,pos.y*.108)+broad.zw*1.6;
      vec4 crack=texture2D(paperNoise,(cliff+grain.xy*.27)*.012);
      float lines=(crack.b-.49)*.31+.16*(grain.r-.5)+.12*(clump.a-.52);
      float veins=smoothstep(.70,.94,crack.g+.12*broad.b)*${ink ? '.67' : '.32'};
      diffuseColor.rgb*=1.+hills*(lines-veins);
      diffuseColor.rgb*=1.-.31*(1.-smoothstep(.03,1.8,ravine.w));
    `,
      )
  }
  mat.customProgramCacheKey = () => (ink ? 'ink banks' : 'blue banks')
  return mat
}
// Sample the very same triangles for walkers, drone clearance and planting.
// A shared cross section means the dry sand covers both sides up to the water.
export function buildTerrain(scene, config, sky, bank) {
  const colors = palette[config.id].map((c) => new C(c))
  const level = fieldFor(config),
    mat = stoneMaterial(sky, config)
  const distances = [
    -1.1, -0.23, 0.47, 1, 1.9, 2.7, 3.8, 4.6, 5.4, 6.3, 7.5, 9.2, 11.6, 14.5, 18, 23, 28, 32,
  ]
  for (let d = 35; d <= 184; d += 1.95) distances.push(d)
  for (let d = 187; d <= 610; d += 5.8) distances.push(d)
  const zs = []
  for (let z = -610; z < -196; z += 6) zs.push(z)
  for (let z = -196; z <= 196; z += 1.75) zs.push(z)
  for (let z = 202; z <= 615; z += 6) zs.push(z)
  const cols = distances.length,
    rows = zs.length
  const buffers = [],
    xs = []
  for (const side of [-1, 1]) {
    const shore = Float32Array.from(zs, (z) => bank(side, z, 0))
    const heights = new Float32Array(cols * rows)
    const geo = meshGrid(
      cols - 1,
      rows - 1,
      (_, __, i, j) => {
        const z = zs[j],
          d = distances[i],
          x = shore[j] + side * d
        const h = (heights[j * cols + i] = level(side, d, z))
        const stamp = n2(x * 0.056, z * 0.05),
          tone = n2(x * 0.47, z * 0.17)
        const shade = 0.98 + 0.21 * stamp + 0.077 * tone
        const v = h / config.mountain
        const c = colors[0]
          .clone()
          .lerp(colors[1], smooth(1, 13, d) * 0.59 + 0.19 * stamp)
          .lerp(colors[2], smooth(1, 21, v + stamp * 8))
          .lerp(colors[3], smooth(16, 49, v + tone * 7))
          .lerp(colors[4], smooth(47, 77, v + stamp * 11))
        if (config.id === 'fuchun')
          c.lerp(colors[5], smooth(0.45, 0.93, stamp + tone * 0.45) * 0.53)
        c.multiplyScalar(shade)
        return [x, h, z, c]
      },
      side < 0,
    )
    const edge = new Float32Array(rows * cols)
    for (let j = 0; j < rows; j++) edge.set(distances, j * cols)
    geo.setAttribute('bankDist', new T.BufferAttribute(edge, 1))
    const tile = new T.Mesh(geo, mat)
    tile.receiveShadow = true
    scene.add(tile)
    buffers.push(heights)
    xs.push(shore)
  }
  function bin(a, v) {
    let lo = 0,
      hi = a.length - 1
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (a[mid] <= v) lo = mid
      else hi = mid
    }
    return lo
  }
  function height(x, z) {
    const j = bin(zs, z),
      v = (z - zs[j]) / (zs[j + 1] - zs[j])
    const left = lerp(xs[0][j], xs[0][j + 1], v),
      right = lerp(xs[1][j], xs[1][j + 1], v)
    if (x > left && x < right) return -0.43
    const d = Math.max(left - x, x - right)
    const i = bin(distances, d),
      u = (d - distances[i]) / (distances[i + 1] - distances[i]),
      k = j * cols + i
    const a = buffers[x <= left ? 0 : 1]
    return u + v <= 1
      ? a[k] * (1 - u - v) + a[k + 1] * u + a[k + cols] * v
      : a[k + 1] * (1 - v) + a[k + cols] * (1 - u) + a[k + cols + 1] * (u + v - 1)
  }
  return height
}
// Alpha-tested clumps grow along actual branches. Each blade, pine and
// drooping willow is drawn just once into a tiny repeatable texture atlas.
function sprig(kind) {
  const canvas = document.createElement('canvas')
  const size = kind === 'treeline' ? 384 : 256
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d'),
    r = randomSource(574 + 13 * kind.length)
  g.scale(size / 256, size / 256)
  function line(ax, ay, bx, by, cx, cy, w, color) {
    g.strokeStyle = color
    g.lineWidth = w
    g.beginPath()
    g.moveTo(ax, ay)
    g.quadraticCurveTo(bx, by, cx, cy)
    g.stroke()
  }
  function leaf(x, y, l, w, rotation, color) {
    g.fillStyle = color
    g.beginPath()
    g.ellipse(x, y, l, w, rotation, 0, TAU)
    g.fill()
  }
  const pick = (a) => a[(r() * a.length) | 0]
  if (kind === 'grass' || kind === 'reed' || kind === 'bloom') {
    for (let i = 0; i < 76; i++) {
      const x = 62 + r() * 132,
        y = 255,
        x1 = x + (r() - 0.5) * 124
      const h = (1 - Math.abs(128 - x) / 115) * (48 + r() * 181),
        wide = 2 + r() * 5
      const col = pick(['#afad59', '#d5c674', '#7f8944', '#99ac55', '#738048', '#c4b965'])
      if (kind === 'reed' && i % 7 === 0) {
        line(x, y, x, 150, x1, 245 - h, 2, '#907740')
        leaf(x1, 236 - h, 15, 3, 1.54 - (x1 - x) * 0.005, '#946543')
      } else {
        g.beginPath()
        g.moveTo(x, y)
        g.quadraticCurveTo(x, 246 - h, x1, 250 - h)
        g.quadraticCurveTo(x + wide, 252 - h, x + wide, y)
        g.fillStyle = col
        g.fill()
        if (kind === 'bloom' && i % 5 === 0)
          leaf(x1, 249 - h, r() * 5 + 6, 5, 0.1, i % 3 ? '#fff7cc' : '#e5ac4a')
      }
    }
  } else if (kind === 'willow') {
    for (let i = 0; i < 27; i++) {
      const x = 118 + (r() - 0.5) * 163,
        dx = (r() - 0.5) * 39,
        h = 88 + r() * 163,
        shift = r() * 7
      line(126, 5, x, 6, x + dx, h, 1.85, '#615b2c')
      for (let j = 0; j < 43; j++) {
        const u = j / 43
        const y = 6 + (h - 6) * u * u
        leaf(
          126 * (1 - u) ** 2 +
            x * 2 * u * (1 - u) +
            (x + dx) * u * u +
            Math.sin(shift + u * 47) * 5,
          y,
          8 + r() * 5,
          1.4 + r() * 2,
          1.4 + (r() - 0.5) * 1.3,
          pick(['#71883e', '#91a451', '#59682f', '#adbd62', '#b1a14a']),
        )
      }
    }
  } else {
    const whole = kind === 'treeline'
    if (whole) line(127, 256, 134, 161, 125, 12, 6, '#52402f')
    for (let k = 0; k < (whole ? 46 : 25); k++) {
      const a = k * 2.4,
        dist = 0.22 + r() * 0.71,
        y = whole ? 18 + r() * 174 : 121 + Math.sin(a) * dist * 97
      const x = 128 + Math.cos(a) * dist * (whole ? 35 + y * 0.36 : 97)
      const startY = whole ? y + 26 : 191
      line(128, startY, 105 + x * 0.2, y + 31, x, y, whole ? 3 : 2.1, '#53472e')
      for (let i = 0; i < (whole ? 55 : 93); i++) {
        const ang = r() * TAU,
          radius = Math.sqrt(r()) * (whole ? 26 : 33)
        const px = x + Math.cos(ang) * radius,
          py = y + Math.sin(ang) * radius * 0.61
        leaf(
          px,
          py,
          r() * 4 + 3,
          r() * 3 + 1.5,
          r() * 3.15,
          kind === 'peach'
            ? pick(['#fcbda3', '#b45755', '#f59d91', '#ffedd4', '#eb8186'])
            : py < y
              ? pick(['#8a9f50', '#a2b752', '#697f46', '#548058', '#65773d'])
              : pick(['#465f3b', '#354f30', '#5d703b', '#6b7b39', '#3d6240']),
        )
      }
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 2
  return map
}
function foliageMaterial(sky, name) {
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide, map: sprig(name), alphaTest: 0.36 })
  m.onBeforeCompile = (s) => {
    s.uniforms.windTime = sky.seconds
    s.uniforms.moisture = sky.air
    s.vertexShader =
      'uniform float windTime;uniform vec4 moisture;varying float onTip;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 root=instanceMatrix[3].xyz;
      onTip=${name === 'willow' ? '1.-uv.y' : 'uv.y'};
      float sway=sin(.8*root.x+.65*root.z+windTime*1.43)*.78+sin(root.z*4.+2.2*windTime)*.22;
      transformed.x+=sway*onTip*onTip*(.047+moisture.z*.047);
    `,
      )
    s.fragmentShader =
      'uniform vec4 moisture;varying float onTip;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      diffuseColor.rgb*=.78+.44*onTip;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.82,.87),moisture.w*smoothstep(.35,.93,onTip));
    `,
        )
        .replace(
          '#include <opaque_fragment>',
          'outgoingLight+=diffuseColor.rgb*.12;\n#include <opaque_fragment>',
        )
  }
  m.customProgramCacheKey = () => 'shrub' + name
  m.alphaToCoverage = true
  return m
}
export function plant(scene, config, sky, bank, height, work, forbidden) {
  const bian = config.id === 'qingming',
    ink = config.id === 'fuchun',
    poem = config.id === 'luoshen'
  const random = randomSource(26199 + config.id.length),
    r = random
  const groups = new Map(),
    stones = [],
    trunks = []
  const burl = '#453c2b',
    twig = '#5a4832'
  const solid = (x, z, rad) =>
    forbidden.some((b) => Math.abs(x - b.x) < b.w / 2 + rad && Math.abs(z - b.z) < b.d / 2 + rad)
  function add(kind, ...p) {
    if (!groups.has(kind)) groups.set(kind, [])
    groups.get(kind).push(p)
  }
  const bark = new T.CylinderGeometry(0.63, 1, 1, 6),
    up = new T.Vector3(0, 1, 0)
  const v = new T.Vector3(),
    q = new T.Quaternion(),
    e = new T.Euler(0, 0, 0, 'YXZ')
  function stick(a, b, radius, color) {
    const len = v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).length()
    q.setFromUnitVectors(up, v.normalize())
    e.setFromQuaternion(q)
    trunks.push([
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      radius,
      len,
      radius,
      e.y,
      e.x,
      e.z,
      color,
    ])
  }
  function pine(x, z, k, kind) {
    const y = height(x, z),
      bias = r() * TAU,
      willow = kind === 'willow'
    const stem = (yaw, dist, h) => [
      x + Math.cos(yaw) * dist * k,
      y + h * k,
      z + Math.sin(yaw) * dist * k,
    ]
    const foot = [x, y - 0.15, z],
      mid = stem(bias, 0.32, 1.84),
      neck = stem(bias + 0.47, 0.63, 3.12),
      top = stem(bias, 0.4, 4.38)
    stick(foot, mid, 0.176 * k, burl)
    stick(mid, neck, 0.112 * k, burl)
    stick(neck, top, 0.078 * k, twig)
    for (let j = 0; j < 4; j++) {
      stick(stem(bias, 0.07, 0.48), stem(bias + j * 1.62, 0.42, 0.01), 0.07 * k, burl)
    }
    for (let j = 0; j < 9; j++) {
      const a = bias + j * 2.39,
        rad = 1.86 - j * 0.105
      const elbow = stem(a, rad * 0.63, 2.14 + j * 0.23 + r() * 0.2),
        tip = stem(a, rad, 2.83 + j * 0.23)
      stick(j < 4 ? mid : neck, elbow, 0.069 * k, burl)
      stick(elbow, tip, 0.039 * k, twig)
      stick(elbow, stem(a + 0.51, rad * 0.92, 2.79 + j * 0.23), 0.022 * k, twig)
      const col = new C(ink ? '#a4b2bd' : poem ? '#ffe6c5' : '#bedde0').multiplyScalar(
        0.79 + r() * 0.55,
      )
      for (let u = 0; u < 2; u++)
        add(
          willow ? 'pine' : kind,
          ...tip,
          k * (1.76 + r() * 0.81),
          k * (willow ? 1.12 : 0.92),
          1,
          a + u * 1.67,
          0.22 + r() * 0.93,
          (r() - 0.5) * 0.47,
          col,
        )
      if (willow) {
        for (let u = 0; u < 2; u++) {
          const tx = tip[0] + Math.cos(a + u) * k * 0.32,
            tz = tip[2] + Math.sin(a + u) * k * 0.32
          const length = (1.45 + r() * 1.22) * k
          add(
            'willow',
            tx,
            tip[1] - length * 0.37,
            tz,
            k * 1.67,
            length,
            1,
            a + u * 1.43,
            0.12,
            0.05,
            col,
          )
        }
      }
    }
    work.solids.push({ x, z, w: 0.45 * k, d: 0.45 * k, h: y + 3.3 * k, type: 'tree' })
    const after = work.roofs
    after.push({ x, z, w: 3.6 * k, d: 3.6 * k, h: y + 4.96 * k, type: 'tree' })
  }
  if (!bian) {
    for (let i = 0; i < 2380; i++) {
      const z = r() * 583 - 291,
        side = i % 2 ? 1 : -1,
        off = 36 + Math.pow(r(), 1.48) * 199
      const x = bank(side, z, off),
        y = height(x, z)
      const ridge = y / config.mountain
      if (
        ridge > 55 ||
        r() < smooth(12, 66, ridge) ||
        n2(x * 0.049, z * 0.049) < -0.35 ||
        solid(x, z, 1)
      )
        continue
      const k = (0.42 + r() * 0.87) * (1.19 - 0.008 * ridge)
      const col = new C(ink ? '#a4b0bc' : '#bbdbcb').multiplyScalar(0.68 + 0.53 * r())
      const a = r() * TAU
      for (let j = 0; j < 2; j++)
        add(
          'treeline',
          x,
          y + 2.17 * k - 0.19,
          z,
          4.65 * k,
          5.19 * k,
          1,
          a + (j * Math.PI) / 2,
          0,
          0,
          col,
        )
    }
    for (let i = 0; i < 218; i++) {
      const z = (r() - 0.5) * 356,
        side = i % 2 ? 1 : -1
      const off = i < 46 ? 2.07 : 8 + r() * 38,
        x = bank(side, z, off)
      if (Math.abs(z - config.crossing) < 7 || solid(x, z, 1.85) || (Math.abs(z - 102) < 7 && poem))
        continue
      const k = (ink ? 0.76 : 0.67) + r() * 1.12
      pine(
        x,
        z,
        k,
        poem
          ? r() < 0.63
            ? 'willow'
            : r() < 0.62
              ? 'peach'
              : 'pine'
          : off < 3 && r() < 0.35
            ? 'willow'
            : 'pine',
      )
      forbidden.push({ x, z, w: 2.18 * k, d: 2.18 * k })
    }
  }
  const edge = bian ? 545 : 189
  for (let side of [-1, 1])
    for (let z = -edge; z <= edge; z += bian ? 0.69 : 0.24) {
      if (Math.abs(z - config.crossing) < 4.15) continue
      let off = -0.37 + r() * 2.35
      if (bian && Math.abs(z) < 335 && r() < 0.84) continue
      const x = bank(side, z, off),
        y = height(x, z)
      if (solid(x, z, 0.18)) continue
      if ((!bian || z > 335) && r() < 0.46) {
        const radius = 0.09 + r() ** 3 * 1.18
        const c = new C(ink ? '#948771' : '#908957').multiplyScalar(0.63 + r() * 0.71)
        stones.push([
          x,
          Math.max(-0.44, y - 0.09),
          z,
          radius,
          0.58 * radius,
          radius * 1.24,
          r() * TAU,
          r() * 0.46,
          0.17,
          c,
        ])
      }
      if (n2(x * 0.057, z * 0.15) < -0.21 || off < 0) continue
      const k = 0.42 + r() * 0.96
      for (let j = 0; j < 2; j++)
        add(
          'reed',
          x,
          y + 0.47 * k - 0.08,
          z,
          1.56 * k,
          k,
          1,
          z + j * 1.47,
          0,
          0.1 * r(),
          ink ? '#adbbbd' : '#d6d9ae',
        )
    }
  if (!bian)
    for (let i = 0; i < 5650; i++) {
      const z = r() * 372 - 186,
        side = i % 2 ? 1 : -1,
        off = 1.8 + Math.pow(r(), 1.75) * 60
      if (
        Math.abs(off - 5) < 1.9 ||
        Math.abs(z - config.crossing) < 4.4 ||
        n2(off * 0.2, z * 0.16) < -0.37
      )
        continue
      const x = bank(side, z, off)
      if (solid(x, z, 0.08)) continue
      const y = height(x, z),
        k = 0.17 + r() ** 2 * 0.66
      const hue = new C(ink ? '#bdc8c2' : '#e6d595').multiplyScalar(0.56 + r() * 0.61)
      add(i % 8 ? 'grass' : 'bloom', x, y + 0.4 * k - 0.016, z, k * 1.98, k, 1, z + off, 0, 0, hue)
    }
  const plane = new T.PlaneGeometry(1, 1)
  for (const [name, set] of groups)
    instance(
      scene,
      plane,
      foliageMaterial(sky, name),
      set,
      !['grass', 'bloom', 'reed', 'treeline'].includes(name),
    )
  const mat = exposed(new T.MeshLambertMaterial(), sky.air)
  instance(scene, bark, mat, trunks)
  instance(scene, pieces.roughRock.clone(), mat, stones)
}

// Follow the actual profile of the high spur behind the watermill. A raised
// sill prevents the water ribbon from intersecting a bulge in the cliffs.
export function waterfall(p) {
  const { work, point, terrain, keepOut } = p
  const sky = work.sky,
    scene = work.scene
  const rng = randomSource(7305)
  const z0 = -56.4
  const center = (i, s = 0) => {
    const u = i / 152,
      d = 27 + u * 51.9
    const z = z0 + 2.1 * Math.sin(u * 8.6) + 0.73 * Math.sin(17.4 * u) + s
    return [point(-1, z, d), z]
  }
  const levels = []
  for (let i = 0; i <= 152; i++) {
    let y = 0
    const [x, z] = center(i)
    for (let k = -6; k <= 6; k++) y = Math.max(y, terrain(x, z + k * 0.32))
    levels.push(Math.max((levels[i - 1] || 0) + 0.007, y + 0.269))
    keepOut.push({ x, z, w: 4.52, d: 5.73 })
  }
  for (let i = 151; i >= 0; i--) levels[i] = Math.max(levels[i], levels[i + 1] - 2.41)
  // Overlapping strands split at two shelves. Texture motion applies in
  // arc length so that the fall does not slow down across the steep face.
  const arc = [0]
  for (let i = 1; i < levels.length; i++)
    arc.push(arc[i - 1] + Math.hypot(0.34, levels[i] - levels[i - 1]))
  const stream = new T.ShaderMaterial({
    uniforms: { time: sky.seconds, textureData: sky.grain, phase: sky.phase, rain: sky.air },
    vertexShader: `
      varying vec2 st;
      varying float along;
      void main(){
        st=uv;along=position.y+uv.y*28.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 st;
      varying float along;
      uniform float time;
      uniform sampler2D textureData;
      uniform vec2 phase;
      uniform vec4 rain;
      void main(){
        float t=time*(1.+rain.z*.57);
        float u=st.x-.5;
        float v=st.y;
        vec2 coord=vec2(u+.067*sin(v*12.4)+.017*sin(v*69.+t*.6),along);
        float thick=texture2D(textureData,coord*vec2(.027,.0015)+vec2(0.,t*.019)).g;
        float lace=texture2D(textureData,coord*vec2(.153,.0036)+vec2(.006,t*.043)).r;
        float wisp=texture2D(textureData,coord*vec2(.36,.007)+vec2(.001,t*.078)).b;
        float eddy=texture2D(textureData,coord*vec2(.087,.018)+vec2(.004,t*.112)).g;
        float breakUp=mix(lace,wisp,.39)*.55+.35*thick+.1*eddy;
        float division=abs(coord.x-.036-.087*sin(v*17.24));
        float split=1.-smoothstep(.008,.113,division+abs(v-.47)*.322);
        float edge=abs(u)*2.+.49*(thick-.54)+.2*(wisp-.5);
        float fringe=(1.-smoothstep(.44,1.,edge))*(1.-split*.88);
        float surge=smoothstep(.09,.97,breakUp-.2*abs(u));
        float foam=smoothstep(.17,.78,surge+.24*eddy);
        vec3 c=mix(vec3(.066,.254,.27),vec3(.95,1.,1.1),foam);
        c*=1.-.78*phase.y-.23*phase.x;
        float opacity=fringe*(.055+surge*.98)*smoothstep(.017,.072,v)*smoothstep(0.,.049,1.-v);
        gl_FragColor=vec4(c,opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    forceSinglePass: true,
  })
  const channel = (i, s) => {
    const [x, z] = center(i)
    const v = i / 152
    const width =
      2.05 + Math.cos(7.4 * v) * 0.69 + 0.19 * Math.sin(47 * v) + 0.31 * Math.cos(25 * v)
    const offset = s * width + 0.59 * Math.sin(15 * v) + 0.21 * Math.sin(35 * v)
    return [x + 0.17 + width * 0.12 * (1 - s * s), levels[i] + 0.08, z + offset]
  }
  const mesh = meshGrid(14, 152, (u, v, j, i) => channel(i, 2 * u - 1))
  for (let i = 0; i <= 152; i++)
    for (let j = 0; j <= 14; j++) mesh.attributes.uv.setY(i * 15 + j, arc[i] / arc[152])
  const strip = new T.Mesh(mesh, stream)
  strip.renderOrder = 4
  scene.add(strip)
  // Irregular outcrops define the watercourse and break the skyline.
  for (let i = 17; i < 149; i += 3) {
    for (const side of [-1, 1]) {
      if (rng() > 0.72) continue
      const [px, , pz] = channel(i, side * (0.61 + rng() * 0.86))
      const y = terrain(px, pz),
        h = 0.51 + rng() * 1.95
      const colour = new C('#3a6060')
        .lerp(new C('#717452'), Math.max(0, 1 - y * 0.013))
        .multiplyScalar(0.66 + 0.57 * rng())
      work.stamp(
        pieces.roughRock,
        colour,
        px,
        y - 0.19,
        pz,
        h * 0.66,
        h,
        h * 0.719,
        rng() * TAU,
        rng() * 0.37,
        rng() * 0.33,
      )
      if (y < 6) work.solids.push({ x: px, z: pz, w: h * 1.17, d: h * 1.17, h: y + h })
    }
  }
  const [x, z] = center(9)
  const pool = meshGrid(36, 33, (u, v) => {
    const a = TAU * u,
      r = v * (1 + 0.073 * Math.cos(5 * a) + 0.044 * Math.sin(7 * a))
    const xx = x - 1.35 + Math.cos(a) * r * 7.32,
      zz = z + Math.sin(a) * r * 5.38
    return [
      xx,
      0.377 + 0.027 * Math.cos(16 * r),
      zz,
      new C('#376d66').lerp(new C('#adcfb4'), r ** 3 * 0.82),
    ]
  })
  scene.add(
    new T.Mesh(
      pool,
      new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide, shininess: 80 }),
    ),
  )
  for (let i = 0; i < 64; i++) {
    const a = rng() * TAU,
      r = 1 + (0.18 * rng() - 0.1)
    const xx = x - 1.38 + Math.cos(a) * 7.25 * r,
      zz = z + Math.sin(a) * 5.32 * r
    const w = 0.37 + rng() ** 2 * 1.42
    work.stamp(
      pieces.roughRock,
      new C('#68775c').multiplyScalar(0.68 + rng() * 0.74),
      xx,
      terrain(xx, zz) + 0.098,
      zz,
      w,
      w * 0.72,
      w * 0.81,
      a,
    )
  }
  work.solids.push({ x: x - 1.38, z, w: 12.51, h: 0.87, d: 9.755 })
  // Analytic ballistic arcs with soft circular edges. Each droplet has
  // an individual birth time, direction and size; no square point sprites.
  const mist = new T.BufferGeometry(),
    origin = [],
    sources = []
  for (let i = 0; i < 427; i++) {
    const fine = i < 364
    const v = rng() * TAU,
      d = 0.48 + rng() * 1.58
    origin.push(x - 1.65 + (rng() - 0.5) * 2.11, 0.451, z + (rng() - 0.5) * 2.72)
    sources.push(
      Math.cos(v) * d,
      0.36 + rng() ** 1.7 * 1.52,
      Math.sin(v) * d,
      (fine ? 0 : 1) + rng() * 0.9999,
    )
  }
  mist.setAttribute('position', new T.Float32BufferAttribute(origin, 3))
  mist.setAttribute('arc', new T.Float32BufferAttribute(sources, 4))
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time: sky.seconds, phase: sky.phase },
    vertexShader: `
      attribute vec4 arc;
      uniform float time;
      varying float alpha;
      void main(){
        float haze=step(1.,arc.w);
        float t=fract(arc.w+time*mix(1.32,.49,haze));
        vec3 p=position+vec3(arc.x*t,arc.y*3.3*t*(1.-t*.96),arc.z*t);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(mix(17.,368.,haze)/max(-mv.z,.3),1.,125.);
        alpha=sin(t*3.14159)*mix(.89,.238,haze);
      }`,
    fragmentShader: `
      varying float alpha;
      uniform vec2 phase;
      void main(){
        float soft=1.-smoothstep(0.,.50,length(gl_PointCoord-.50));
        gl_FragColor=vec4(vec3(.62,.86,.89)*(1.-phase.x*.22-phase.y*.75),soft*alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const spray = new T.Points(mist, material)
  spray.renderOrder = 5
  scene.add(spray)
}
