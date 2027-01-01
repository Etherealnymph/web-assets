/* Decode the campus in small, independent gzip blocks. The game never needs
 * the archive or a local web server. World coordinates are shared by walking,
 * aerial views, the level viewer and shadows.
 */
;((Z, C) => {
  const { T, vec } = C
  Z.expand = async (str) => {
    if (!Uint8Array.fromBase64) return C.decode(str)
    const blob = new Blob([Uint8Array.fromBase64(str)])
    return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  }
  const matrix = ([a, b, c, d, e, f, g, h, i, x, y, z]) =>
    new T.Matrix4().set(a, d, g, x, b, e, h, y, c, f, i, z, 0, 0, 0, 1)
  function decodeSurface(data, g) {
    let offset = g.offset
    function pull(Type, length, k) {
      const v = new Type(length * k)
      const dest = new Uint8Array(v.buffer)
      const width = k * Type.BYTES_PER_ELEMENT
      for (let i = 0; i < width; i++)
        for (let j = i; j < dest.length; j += width) dest[j] = data[offset++]
      return v
    }
    const pos = pull(Float32Array, g.v, 3),
      norm = pull(Int16Array, g.v, 3),
      tex = pull(Float32Array, g.h, 2)
    const ix = pull(g.v < 65536 ? Uint16Array : Uint32Array, g.lod[3], 1)
    for (let j = 1; j < ix.length; j++) ix[j] += ix[j - 1]
    const paint = new Uint16Array(g.v),
      uv = new Float32Array(g.v * 2)
    let base = 0,
      start = 0
    for (const [id, size, hasTexture] of g.spans) {
      paint.fill(id, base, base + size)
      if (hasTexture) {
        uv.set(tex.subarray(start, start + size * 2), base * 2)
        start += size * 2
      }
      base += size
    }
    if (offset > data.length || base !== g.v) throw Error('场景数据不完整 · ' + g.name)
    return { pos, norm, paint, uv, ix }
  }
  Z.decodeSurface = decodeSurface
  function geometry(data, g) {
    const { pos, norm, paint, uv, ix } = decodeSurface(data, g)
    const mesh = new T.BufferGeometry()
    for (const [name, attr, n, normalized] of [
      ['position', pos, 3],
      ['normal', norm, 3, true],
      ['paint', paint, 1],
      ['uv', uv, 2],
    ])
      mesh.setAttribute(name, new T.BufferAttribute(attr, n, normalized))
    mesh.setIndex(new T.BufferAttribute(ix, 1))
    if (g.nodes.length === 1) mesh.applyMatrix4(matrix(g.nodes[0]))
    mesh.computeBoundingBox()
    mesh.computeBoundingSphere()
    return mesh
  }
  function install(world, source, g, materials) {
    const material = materials[+!!g.blend],
      geom = geometry(source, g)
    Z.sampleSeats?.(world, g, geom, matrix)
    const tree = /植被|树木示意/.test(g.category) || /树冠样本|棕榈样本/.test(g.name)
    const fine = /教室和办公室|饭堂长桌|寝室床柜|疯狂水世界/.test(g.category)
    const label = g.name
    const make = (mesh, info) => {
      mesh.name = label
      const sphere = geom.boundingSphere
      mesh.userData = {
        kind: g.blend ? 'sheet' : info.instances ? 'scatter' : 'solid',
        entry: g.id,
        tag: g.category,
        osm: g.osm,
        blend: !!g.blend,
        x: sphere.center.x,
        z: sphere.center.z,
        r: sphere.radius,
        lod: g.lod,
        range: 1600,
        tree,
        fine,
        ...info,
      }
      mesh.matrixAutoUpdate = false
      world.items.push(mesh)
      world.scene.add(mesh)
      return mesh
    }
    if (g.nodes.length === 1) {
      const obj = make(new T.Mesh(geom, material), {})
      const lights = [],
        ink = []
      let j = 0
      for (const [index, n] of g.spans) {
        if (/^(Lamp|RoomStrip|StreetLight)$/.test(window.ZhScene.materials[index].name)) {
          const p = geom.attributes.position.array
          for (let i = j * 3; i < 3 * (j + n); i += 3) {
            lights.push(p[i], p[i + 1], p[i + 2])
            ink.push(0, 0, 0, window.ZhScene.materials[index].name === 'Lamp' ? 55 : 136)
          }
        }
        j += n
      }
      if (lights.length) obj.userData.fixtures = { ink, p: lights }
    } else {
      const instances = g.nodes.map((q) => {
        const transform = matrix(q)
        const sphere = geom.boundingSphere.clone().applyMatrix4(transform)
        return { sphere, transform }
      })
      for (let tier = 0; tier < (tree ? 3 : 1); tier++) {
        // Instance bins share vertex and index buffers, but each has its own draw range.
        const shell = new T.BufferGeometry()
        for (const [key, attr] of Object.entries(geom.attributes)) shell.setAttribute(key, attr)
        shell.setIndex(geom.index)
        shell.boundingSphere = geom.boundingSphere
        shell.boundingBox = geom.boundingBox
        const m = make(new T.InstancedMesh(shell, material, instances.length), { instances, tier })
        m.frustumCulled = false
        m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      }
    }
  }
  Z.visibility = (world) => {
    // The supplied mesh uses per-instance LODs. Street blocks and the
    // vehicle guideway use the shared renderer's range and mode filters.
    const campus = world.items.filter((m) => m.userData.lod)
    const other = world.items.filter((m) => !m.userData.lod)
    const show = world.visible.bind(world)
    const clip = new T.Frustum(),
      matrix = new T.Matrix4()
    world.visible = (cam, type, limit, track) => {
      clip.setFromProjectionMatrix(
        matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
      )
      const eye = world.cam.position,
        section = world.section
      const full = world.level === 3
      const quality = [0.72, 1, 1.25, 1.68][world.level]
      const shadow = type === 1,
        farShadow = shadow && limit > 300
      if (section) {
        for (const m of other) m.visible = false
      } else show(cam, type, limit, track, other)
      if (world.hills) world.hills.visible = !section && type === 0
      for (const m of campus) {
        const d = m.userData,
          geom = m.geometry
        m.visible = false
        if (shadow && d.blend) continue
        if (section && (!section.test(m) || d.tree)) continue
        const { instances, lod, tree, fine } = d
        if (instances) {
          if (shadow && !tree) continue
          let n = 0
          for (const e of instances) {
            const s = e.sphere
            if (!clip.intersectsSphere(s)) continue
            const dist = (s.center.distanceTo(eye) - s.radius) / quality
            if (!section && dist > (tree ? 800 : fine ? 72 : 147)) continue
            if (section && !section.contains(s.center, s.radius)) continue
            if (tree) {
              const tier = farShadow ? 2 : dist < 41 && !shadow ? 0 : dist < 103 ? 1 : 2
              if (d.tier !== tier) continue
            }
            m.setMatrixAt(n++, e.transform)
          }
          if (!n) continue
          m.count = n
          m.instanceMatrix.needsUpdate = true
          const count = tree ? [lod[3], lod[1], lod[0]][d.tier] : lod[3]
          geom.setDrawRange(0, count || lod[2] || lod[3])
        } else {
          if (!clip.intersectsSphere(geom.boundingSphere)) continue
          const dist = geom.boundingBox.distanceToPoint(eye) / quality
          const detail = section
            ? 3
            : farShadow
              ? 0
              : shadow
                ? 1
                : dist < 69 || full
                  ? 3
                  : dist < 132
                    ? 2
                    : dist < 248
                      ? 1
                      : 0
          geom.setDrawRange(0, lod[detail])
          if (!lod[detail]) continue
        }
        m.visible = true
      }
    }
  }
  Z.loadScene = async (world, report) => {
    const scene = window.ZhScene
    const mat = await Z.finishes(world, scene, window.ZhImages)
    window.ZhImages = null
    for (let i = 0; i < scene.blocks.length; i++) {
      const raw = new Uint8Array(await Z.expand(scene.blocks[i]))
      scene.blocks[i] = null
      for (const g of scene.groups) if (g.block === i) install(world, raw, g, mat)
      report('还原校园建筑与室内陈设', 0.19 + (0.45 * (i + 1)) / scene.blocks.length)
      if (i % 2 === 1) await C.pause()
    }
    world.cam.near = 0.066
    world.cam.far = 2300
    world.revision = scene.hash
    world.campusStatistics = scene.count
  }
})(window.ZhCampus, window.Campus)
