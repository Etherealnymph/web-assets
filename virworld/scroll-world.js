import { makeClimate, exposed } from './scroll-climate.js'
import { buildTerrain, plant, waterfall } from './scroll-terrain.js'
import { addScenes } from './scroll-stories.js'
import { makeLaunch, jetty } from './scroll-boat.js'
import { buildTown } from './scroll-town.js'
import { Atelier } from './scroll-maker.js'
import * as T from './vendor/three.module.js'
import { createMarketLife } from './scroll-life.js'
import { buildQingmingArchitecture } from './qingming-architecture.js'
import {
  flowZ,
  qingmingBounds,
  qingmingChannel,
  qingmingScale,
  qingmingSections,
} from './qingming-layout.js'

import { bankSurface, streetRenderer } from './qingming-render.js'
import { waterMaps } from './vendor/wander-water.js'

export const scrolls = [
  {
    id: 'jiangshan',
    name: '千里江山图',
    medium: '北宋 · 王希孟　绢本设色',
    text: '过临江小亭，循水磨声走上云水桥。',
    ground: '#879063',
    paper: '#dcc497',
    water: '#6f9389',
    rock: ['#28608c', '#458783', '#a79c62'],
    leaves: '#426649',
    roof: '#43565a',
    wall: '#bc8855',
    accent: '#d2a76a',
    mountain: 1.6,
    bend: 12,
    crossing: 12,
    docks: [-25, 110],
    points: [
      ['pavilion', '临江亭', -1, 66],
      ['bridge', '云水桥亭', 0, 12],
      ['gate', '青岚书斋', 1, -68],
    ],
  },
  {
    id: 'fuchun',
    name: '富春山居图',
    medium: '元 · 黄公望　无用师卷与剩山图',
    text: '从浅滩泛舟，看疏林、远山和几间江畔人家。',
    ground: '#b1a486',
    paper: '#e4d6b7',
    water: '#b3b1a1',
    rock: ['#46514a', '#768075', '#a29c84'],
    leaves: '#555f50',
    roof: '#535751',
    wall: '#ac9b79',
    accent: '#a37c5e',
    mountain: 0.74,
    bend: 24,
    crossing: -25,
    docks: [36, -105],
    points: [
      ['hamlet', '富春山居', -1, 85],
      ['bridge', '疏林小桥', 0, -25],
      ['hills', '江上草亭', 1, -91],
    ],
  },
  {
    id: 'luoshen',
    name: '洛神赋图',
    medium: '传顾恺之 · 宋摹本',
    text: '沿洛水寻访初逢、凌波与送别三处水岸。',
    ground: '#b09269',
    paper: '#e4c5a0',
    water: '#949e79',
    rock: ['#686c57', '#96916c', '#b99b71'],
    leaves: '#737747',
    roof: '#8e4d49',
    wall: '#bc7762',
    accent: '#dd9a6e',
    mountain: 0.51,
    bend: 17,
    crossing: 31,
    docks: [87, -66],
    points: [
      ['meeting', '洛水初逢', -1, 102],
      ['bridge', '洛水凌波', 0, 31],
      ['farewell', '洛川送别', 1, -57],
    ],
  },
  {
    id: 'qingming',
    name: '清明上河图',
    medium: '北宋 · 张择端　汴京市井',
    text: '经过商铺和船埠，从虹桥走进汴河两岸的街市。',
    ground: '#b6a281',
    paper: '#ebd5b4',
    water: '#899d87',
    rock: ['#858169', '#a39a76', '#b1a57f'],
    leaves: '#737b4d',
    roof: '#605c59',
    wall: '#ae875f',
    accent: '#b25941',
    mountain: 0.15,
    bend: 11,
    crossing: 0,
    docks: [-36, 106],
    points: [
      ['market', '城内街市', 1, -120],
      ['bridge', '虹桥', 0, 0],
      ['gate', '城门楼', 1, -88],
    ],
  },
]

const terrainRegistry = new WeakMap()
const scrollBounds = { x: 178, z: 165 }
export const boundsFor = (config) => (config.id === 'qingming' ? qingmingBounds : scrollBounds)
export const riverCenter = (config, z) =>
  config.id === 'qingming'
    ? qingmingChannel(z).center
    : Math.sin((z + 18) / 63) * config.bend + Math.sin(z / 34) * 2.8
export function riverWidth(config, z) {
  if (config.id === 'qingming') return qingmingChannel(z).width
  const reach = (start, width) => Math.exp(-(((z - start) / width) ** 2))
  if (config.id === 'fuchun')
    return 23 + 21 * reach(55, 57) + 15 * reach(-127, 51) + 2.2 * Math.sin(z / 22)
  if (config.id === 'luoshen')
    return 18 + 8 * reach(97, 35) + 10 * reach(-48, 38) + 1.87 * Math.sin(z / 12)
  return 24 + 8 * reach(101, 62) + 11 * reach(-101, 46) + 3.14 * Math.cos(z / 23)
}
export const bridgeY = (config, x, z) => {
  if (Math.abs(z - config.crossing) > (config.id === 'luoshen' ? 1.45 : 3.8)) return null
  const dx = Math.abs(x - riverCenter(config, config.crossing))
  const span = riverWidth(config, config.crossing) + 5
  if (dx > span) return null
  return 0.18 + Math.max(0, 1 - (dx / span) ** 2) * (config.id === 'qingming' ? 6.3 : 2.1)
}
export function groundAt(config, x, z) {
  const deck = bridgeY(config, x, z)
  if (deck !== null) return deck
  // The level towpaths on the Bian River share a single section per query.
  // No height sampler is registered for this painting.
  if (config.id === 'qingming') {
    const reach = qingmingChannel(z)
    return Math.abs(x - reach.center) < reach.width ? null : 0.16
  }
  if (Math.abs(x - riverCenter(config, z)) < riverWidth(config, z)) return null
  const sample = terrainRegistry.get(config)
  return sample ? Math.max(0.16, sample(x, z) + 0.045) : 0.16
}
const box = new T.BoxGeometry()

const foliage = new T.SphereGeometry(1, 18, 12)

const bar = new T.CylinderGeometry(0.72, 1, 1, 9)

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
function roofShape(columns = 24, rows = 30) {
  const vertices = [],
    indices = [],
    uv = []

  for (let row = 0; row <= rows; row++) {
    const t = (row / rows) * 2 - 1
    for (let column = 0; column <= columns; column++) {
      const u = (column / columns) * 2 - 1
      const edge = Math.abs(u) ** 6
      const pitch = 0.36 * (1 - Math.abs(t)) ** 1.45
      const upturned = 0.098 * edge * Math.abs(t) ** 4
      const tile = 0.009 * Math.cos(u * Math.PI * 13) * (Math.abs(t) > 0.07 ? 1 : 0)
      vertices.push(
        u * (0.49 + 0.072 * Math.abs(t) ** 1.5),
        pitch + upturned + tile,
        t * (0.49 + 0.048 * edge),
      )
      uv.push(column / columns, row / rows)
      if (row < rows && column < columns) {
        const i = row * (columns + 1) + column
        indices.push(i, i + columns + 1, i + 1, i + 1, i + columns + 1, i + columns + 2)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
const roof = roofShape()

export function buildScroll(config, notes) {
  const bian = config.id === 'qingming',
    limits = boundsFor(config)
  const scene = new T.Scene()
  scene.background = new T.Color(config.paper)
  scene.fog = new T.FogExp2(config.paper, bian ? 0.00105 : 0.00245)

  const mats = []
  const mat = (color, extra = {}) => {
    const material = new T.MeshStandardMaterial({ color, roughness: 0.94, ...extra })
    mats.push(material)
    return material
  }
  const batch = new Map(),
    solids = [],
    vendors = []
  let architecture = null
  const dust = new T.Object3D()
  function part(material, geometry, x, y, z, w, h, d, yaw = 0, tip = 0, range = 0) {
    if (!batch.has(material)) batch.set(material, new Map())
    const group = batch.get(material)
    if (!group.has(geometry)) group.set(geometry, [])
    group.get(geometry).push([x, y, z, w, h, d, yaw, tip, 0, range])
  }

  const beam = mat('#513f31'),
    plank = mat('#90704a'),
    gold = mat(config.accent, { emissive: '#e9a250', emissiveIntensity: 0.04 })
  const paleStone = mat(config.rock[2])
  function branch(material, from, to, radius) {
    const a = new T.Vector3(...from),
      b = new T.Vector3(...to)
    const direction = b.clone().sub(a)
    const rotation = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), direction.clone().normalize()),
    )
    if (!batch.has(material)) batch.set(material, new Map())
    const group = batch.get(material)
    if (!group.has(bar)) group.set(bar, [])
    const midpoint = a.lerp(b, 0.5)
    group
      .get(bar)
      .push([
        midpoint.x,
        midpoint.y,
        midpoint.z,
        radius,
        direction.length(),
        radius,
        rotation.y,
        rotation.z,
        rotation.x,
      ])
  }
  const hemi = new T.HemisphereLight('#fff4d9', '#706f61', 2.25)
  const sun = new T.DirectionalLight('#ffedc6', 2.8)
  sun.position.set(-135, 145, 54)
  scene.add(hemi, sun)
  const point = (side, z, offset = 11) =>
    riverCenter(config, z) + side * (riverWidth(config, z) + offset)
  const banks = []
  let riverDirt = null
  if (bian) {
    const dirt = document.createElement('canvas')
    dirt.width = dirt.height = 512
    const context = dirt.getContext('2d')
    context.fillStyle = '#b5ae98'
    context.fillRect(0, 0, 512, 512)
    const noise = randomSource(624)
    for (let i = 0; i < 49000; i++) {
      context.fillStyle = noise() < 0.5 ? '#57473530' : '#fcf5dc35'
      context.fillRect(noise() * 512, noise() * 512, 1 + noise() * 4, 1 + noise() * 2)
    }
    riverDirt = new T.CanvasTexture(dirt)
    riverDirt.wrapS = riverDirt.wrapT = T.RepeatWrapping
    riverDirt.colorSpace = T.SRGBColorSpace
    riverDirt.anisotropy = 2
  }
  const sections = bian ? 560 : 220,
    span = bian ? 1380 : 1100
  function bank(side) {
    const points = [],
      indices = [],
      uv = [],
      aerial = []
    const divisions = sections,
      interval = span / divisions
    for (let i = 0; i <= divisions; i++) {
      const z = -span / 2 + i * interval
      const margin = riverCenter(config, z) + side * riverWidth(config, z)
      points.push(margin, 0.11, z, side * 550, -0.03, z)
      if (bian) {
        uv.push(margin / 6, z / 6, (side * 550) / 6, z / 6)
        aerial.push(0.5 + margin / 360, 0.5 - z / 1120, 0.5 + (side * 550) / 360, 0.5 - z / 1120)
      }
      if (i < divisions) {
        const j = i * 2
        indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2)
      }
    }
    const ground = new T.BufferGeometry()
    ground.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    ground.setIndex(indices)
    ground.computeVertexNormals()
    const groundMat = new T.MeshLambertMaterial()
    groundMat.side = T.DoubleSide
    mats.push(groundMat)
    if (bian) {
      ground.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      ground.setAttribute('uv1', new T.Float32BufferAttribute(aerial, 2))
      groundMat.color.set('#ffffff')
      groundMat.map = riverDirt
      banks.push(groundMat)
    }
    const land = new T.Mesh(ground, groundMat)
    land.renderOrder = bian ? 1 : 0
    scene.add(land)
    if (bian) {
      const edge = []
      for (let i = 0; i <= divisions; i++) {
        const x = points[i * 6],
          z = points[i * 6 + 2]
        edge.push(x, 0.11, z, x - side * 0.33, -0.6, z)
      }
      const edgeGeo = new T.BufferGeometry()
      edgeGeo.setAttribute('position', new T.Float32BufferAttribute(edge, 3))
      edgeGeo.setIndex(indices)
      edgeGeo.computeVertexNormals()
      scene.add(new T.Mesh(edgeGeo, mat('#76613e', { side: T.DoubleSide })))
    }
  }
  if (bian) {
    bank(-1)
    bank(1)
  }
  const maps = waterMaps()
  maps.roughTex.dispose()
  // Match each strip to the exact two bank vertices used by the terrain.
  // Interpolating centre offset and half width keeps the contact shadow
  // attached to winding shores. One small box per reach is enough to
  // skip a mirror pass when the river lies outside the camera view.
  const waterGeo = new T.PlaneGeometry(1, span, 1, sections)
  const { position: coords, uv: across } = waterGeo.attributes
  const reaches = []
  let reach = new T.Box3()
  for (let i = 0; i <= sections; i++) {
    const k = 2 * i,
      z = -coords.getY(k),
      cx = riverCenter(config, z),
      w = riverWidth(config, z) + 0.066
    coords.setX(k, cx - w)
    coords.setX(k + 1, cx + w)
    across.setXY(k, -w, w)
    across.setXY(k + 1, w, w)
    const a = new T.Vector3(cx - w, -0.57, z),
      b = new T.Vector3(cx + w, -0.29, z)
    reach.expandByPoint(a).expandByPoint(b)
    if (i && (i % 6 === 0 || i === sections)) {
      reaches.push(reach.expandByScalar(0.55))
      reach = new T.Box3(a, b)
    }
  }
  const lamps = [gold]
  const climate = makeClimate(scene, config, sun, hemi, lamps, maps.normTex, waterGeo, reaches)
  const terrain = bian ? () => 0.11 : buildTerrain(scene, config, climate.skyU, point)
  if (!bian) terrainRegistry.set(config, terrain)
  const work = new Atelier(scene, climate.skyU, solids)
  const keepOut = notes.map((n) => ({ x: n.x, z: n.z, w: 3, d: 3 }))
  const spots = config.points.map(([id, name, side, originalZ]) => {
    const z = bian ? flowZ(originalZ) : originalZ
    const offset = bian ? (id === 'gate' ? 24 : id === 'market' ? 29 : 9) : 9
    const x = side === 0 ? riverCenter(config, z) : point(side, z, offset)
    return { id, name, x, z, y: groundAt(config, x, z) ?? 0.16 }
  })
  const guide = bian
    ? qingmingSections.map((section) => {
        const x = section.side
          ? point(section.side, section.z, section.offset)
          : riverCenter(config, section.z)
        return { ...section, x, y: groundAt(config, x, section.z) ?? 0.16 }
      })
    : []
  const center = riverCenter(config, config.crossing),
    width = riverWidth(config, config.crossing) + 5
  let decking = plank
  {
    const grain = document.createElement('canvas')
    grain.width = 128
    grain.height = 512
    const g = grain.getContext('2d'),
      random = randomSource(714)
    g.fillStyle = '#987551'
    g.fillRect(0, 0, 128, 512)
    for (let i = 0; i < 1190; i++) {
      const x = random() * 128,
        y = random() * 512
      g.strokeStyle = i % 2 ? '#eed6a526' : '#301e152a'
      g.beginPath()
      g.moveTo(x, y)
      g.quadraticCurveTo(x + random() * 4 - 2, y + 24, x, y + 55 * random())
      g.stroke()
    }
    g.fillStyle = '#493621'
    g.fillRect(0, 0, 2, 512)
    g.fillRect(126, 0, 2, 512)
    for (const x of [14, 112])
      for (const y of [17, 495]) {
        g.beginPath()
        g.ellipse(x, y, 3, 1.4, 0, 0, 2 * Math.PI)
        g.fill()
      }
    const map = new T.CanvasTexture(grain)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 2
    decking = mat('#f1e6d6', { map })
  }
  for (let x = center - width; x <= center + width; x += 0.69) {
    const y = bridgeY(config, x, config.crossing)
    const slope = Math.atan((-2 * (x - center) * (bian ? 6.3 : 2.1)) / width ** 2)
    if (config.id === 'luoshen') {
      part(
        paleStone,
        foliage,
        x,
        y - 0.117,
        config.crossing,
        0.63,
        0.131,
        1.45,
        Math.sin(x) * 0.094,
      )
      for (const s of [-1, 1])
        part(
          gold,
          foliage,
          x,
          y - 0.125,
          config.crossing + s * 1.3,
          0.489,
          0.128,
          0.15,
          0.15 * Math.sin(x),
        )
      continue
    }
    part(decking, box, x, y - 0.11, config.crossing, bian ? 0.696 : 0.71, 0.21, 7.5, 0, slope)
    if (Math.round((x - center + width) / 0.69) % 3 === 0)
      for (const z of [-3.5, 3.5]) {
        part(beam, box, x, y + 0.52, config.crossing + z, 0.14, 1.28, 0.14)
        part(
          plank,
          box,
          x,
          y + 0.97,
          config.crossing + z,
          2.18,
          0.16,
          0.18,
          0,
          Math.atan(((-2 * (x - center)) / width ** 2) * (config.id === 'qingming' ? 6.3 : 2.1)),
        )
      }
  }
  const piers = bian || config.id === 'luoshen' ? [] : [-0.63, 0, 0.63]
  for (const offset of piers)
    for (const z of [-2.8, 2.8]) {
      const x = center + width * offset
      const top = bridgeY(config, x, config.crossing) - 0.16
      part(beam, box, x, (top - 1) / 2, config.crossing + z, 0.62, top + 1, 0.6)
      work.roofs.push({ x, z: config.crossing + z, w: 0.62, d: 0.6, h: top, type: 'pier' })
    }

  if (config.id === 'qingming') {
    for (const z of [-3.45, -2.65, -1.6, 1.6, 2.65, 3.45]) {
      for (let i = 0; i < 34; i++) {
        const x1 = center - width + (i * width * 2) / 34,
          x2 = Math.min(center + width, x1 + (width * 2) / 34)
        const arch = (x) => 0.08 + Math.max(0, 1 - ((x - center) / width) ** 2) * 6.3
        branch(
          beam,
          [x1, arch(x1) - 0.68, config.crossing + z],
          [x2, arch(x2) - 0.68, config.crossing + z],
          0.23,
        )
        if (i % 2 === 0 && Math.abs(z) > 2)
          branch(
            plank,
            [x1, arch(x1) - 0.82, config.crossing + z],
            [x2, arch(x2), config.crossing + z],
            0.104,
          )
      }
    }
  }

  if (bian) {
    architecture = buildQingmingArchitecture({
      scene,
      bank: point,
      part,
      branch,
      mat,
      roof,
      solids,
      vendors,
      center,
      width,
      deck: (x) => bridgeY(config, x, 0),
    })
    const aerial = bankSurface(
      point,
      architecture.lots,
      architecture.trees,
      solids,
      randomSource(89),
    )
    aerial.channel = 1
    architecture.signMaps.push(aerial)
    for (const material of banks) {
      material.map = aerial
      material.onBeforeCompile = (shader) => {
        shader.uniforms.grit = { value: riverDirt }
        shader.vertexShader =
          'varying vec2 vGround;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n vGround=uv;',
          )
        shader.fragmentShader =
          'uniform sampler2D grit; varying vec2 vGround;\n' +
          shader.fragmentShader.replace(
            '#include <map_fragment>',
            '#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.28,.15),smoothstep(168.,225.,abs(vGround.x*6.)));diffuseColor.rgb *= .44+texture2D(grit,vGround).rgb*1.15;',
          )
      }
    }
    for (const material of banks) exposed(material, climate.skyU.air)
  }

  const docks = config.docks.map((originalZ, i) => {
    const z = bian ? flowZ(originalZ) : originalZ
    const side = i === 0 ? -1 : 1,
      bankX = point(side, z, 0)
    const x = bankX + side * 2
    jetty(work, bankX - side * 1.6, z)
    return { x, z, side, bankX, boatX: bankX - side * 8.6 }
  })
  const rooms = [],
    waterObjects = []
  const profile = {
    config,
    work,
    ripples: climate.ripples,
    waterObjects,
    point,
    spots,
    guide,
    notes,
    docks,
    terrain,
    rooms,
    keepOut,
    architecture,
    center,
    width,
  }
  for (const loc of [...spots, ...docks]) keepOut.push({ x: loc.x, z: loc.z, w: 6, d: 7 })
  // Add the narrative structures before distributing vegetation.
  buildTown(profile)
  addScenes(profile)
  if (config.id === 'jiangshan') waterfall(profile)
  work.done()
  lamps.push(...work.lamps)
  plant(scene, config, climate.skyU, point, terrain, work, keepOut)

  const refresh = bian
    ? streetRenderer(scene, batch, roof, roofShape, architecture.trees, climate.skyU)
    : null
  if (!bian)
    for (const [material, group] of batch)
      for (const [geometry, items] of group) {
        const mesh = new T.InstancedMesh(geometry, material, items.length)
        for (const [i, [x, y, z, w, h, d, a, b, lean = 0]] of items.entries()) {
          dust.position.set(x, y, z)
          dust.rotation.set(lean, a, b)
          dust.scale.set(w, h, d)
          dust.updateMatrix()
          mesh.setMatrixAt(i, dust.matrix)
        }
        mesh.castShadow = mesh.receiveShadow = true
        mesh.computeBoundingSphere()
        scene.add(mesh)
      }

  const { boat, rig, stroke } = makeLaunch(scene, config, climate.skyU)
  const life = vendors.length
    ? createMarketLife({
        scene,
        vendors,
        solids,
        rooms,
        lots: architecture.lots,
        crossing: config.crossing,
        limits,
        waterway: (z) => riverCenter(config, z),
        width: (z) => riverWidth(config, z),
        ground: (x, z) => groundAt(config, x, z),
      })
    : null
  const marker = new T.Mesh(
    new T.RingGeometry(0.82, 1.09, 36),
    new T.MeshBasicMaterial({ color: '#ffdfa1', side: T.DoubleSide }),
  )
  marker.rotation.x = -Math.PI / 2
  marker.visible = false
  scene.add(marker)
  function dispose() {
    if (terrainRegistry.get(config) === terrain) terrainRegistry.delete(config)
    climate.dispose()
    const shared = new Set([box, foliage, roof, bar])
    const geometry = new Set(),
      materials = new Set(mats)
    scene.traverse((node) => {
      if (node.geometry && !shared.has(node.geometry)) geometry.add(node.geometry)
      if (node.material) {
        materials.add(node.material)
        if (node.material.map) node.material.map.dispose()
      }
      if (node.isInstancedMesh) node.dispose()
    })
    for (const value of geometry) value.dispose()
    for (const value of materials) value.dispose()
    for (const texture of architecture?.signMaps ?? []) texture.dispose()
    riverDirt?.dispose()
    scene.clear()
  }
  function animate(
    time,
    reduced = false,
    playerBoat = null,
    viewer = null,
    playerFoot = null,
    camera = null,
    speed = 0,
    helm = 0,
  ) {
    const frustum = refresh && camera ? refresh(camera) : null
    climate.atmosphere(reduced ? 0 : time, camera)
    stroke(playerBoat && !reduced ? time : 0, speed, helm)
    climate.wake(boat, playerBoat && !reduced ? speed : 0)
    for (const update of work.animate) update(reduced ? 0 : time)
    life?.update(time, playerBoat, reduced, viewer, playerFoot, frustum)
  }
  return {
    scene,
    spots,
    guide,
    docks,
    boat,
    rig,
    marker,
    solids,
    vendors,
    rooms,
    waterObjects,
    terrain,
    roofs: work.roofs,
    light: climate.light,
    setShadows: climate.setShadows,
    prepareMirror: climate.prepareMirror,
    render: climate.render,
    quality: climate.setQuality,
    dispose,
    animate,
    census: life?.counts ?? null,
    buildingCount: architecture?.buildingCount ?? null,
    treeCount: architecture?.trees.length,
    shops: architecture?.lots.filter((b) =>
      ['open', 'inn', 'pharmacy', 'shopfront'].includes(b.mode),
    ).length,
    toggleCrowd: life?.toggleCrowd,
    districtCounts: () =>
      !life
        ? []
        : guide.map((g, i) => {
            const within = (p) =>
              (i === 0 || p.z < (guide[i - 1].z + g.z) / 2) &&
              (i === guide.length - 1 || p.z >= (g.z + guide[i + 1].z) / 2)
            return {
              people: life.locations().filter(within).length,
              buildings: architecture.lots.filter(within).length,
              trees: architecture.trees.filter(within).length,
            }
          }),
    boatBlocked: (x, z, forView = false) => {
      // A seated eye and the raised chase eye are above the short dock posts.
      if (
        !forView &&
        docks.some((d) => Math.abs(z - d.z) < 3.3 && Math.abs(x - d.bankX + d.side * 1.6) < 4.48)
      )
        return true
      if (
        Math.abs(Math.abs(z - config.crossing) - 2.8) < 1.35 &&
        piers.some((k) => Math.abs(x - center - width * k) < 1.34)
      )
        return true
      if (
        waterObjects.some((b) => {
          const dx = x - b.x,
            dz = z - b.z,
            cs = Math.cos(b.bearing),
            sn = Math.sin(b.bearing)
          return (
            Math.abs(cs * dx - sn * dz) < b.w * 0.5 + 1.1 &&
            Math.abs(sn * dx + cs * dz) < b.d * 0.5 + 1.1
          )
        })
      )
        return true
      if (
        config.id === 'jiangshan' &&
        Math.abs(z - config.crossing) < 4 &&
        Math.abs(x - center) > 5 &&
        Math.abs(((Math.abs(x - center) / 4.19) % 1) - 0.5) > 0.24 &&
        Math.abs(Math.abs(z - config.crossing) - 3.25) < 1.27
      )
        return true
      return life?.occupied(x, z) ?? false
    },
    pedestrianBlocked: (x, y, z, radius) => life?.pedestrianBlocked(x, y, z, radius) ?? false,
  }
}
