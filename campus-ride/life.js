/* Stylised figures at room scale. Each instance is built around the hip axis. */
;(() => {
  const { vec, TAU, PI, rng, clamp } = Campus

  // Joint ids live in the first UV component. Positive is the right side.
  // The same pose is used for the direct view, the lake and the light-space pass.
  const studentVS = `
attribute vec4 ink;
attribute vec4 foot;
attribute vec4 gait;
attribute vec3 jersey;
varying vec3 wPos;
varying vec4 vInk;
varying vec2 coord;
uniform float now;
mat2 rotate(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
 vec3 p=position;
 float limb=abs(uv.x),side=sign(uv.x);
 float stride=gait.y,weight=gait.z;
 float lift=max(0.,-sin(stride)*side)*weight;
 float swing=side*cos(stride)*weight;
 float stepAngle=swing*.34+.085*weight;
 float knee=.07+lift*.61;
 float nod=.022*weight*cos(stride*2.)+.003*sin(now*1.45+foot.x);
 if(limb>.5&&limb<2.5){
  if(limb>1.5)p.xy=rotate(-knee)*(p.xy-vec2(.025,.486))+vec2(.025,.486);
  p.xy=rotate(stepAngle)*(p.xy-vec2(0.,.897))+vec2(0.,.897);
 }else if(limb>2.5&&limb<4.5){
  if(limb>3.5)p.xy=rotate(.25-.06*swing)*(p.xy-vec2(-.07,1.117))+vec2(-.07,1.117);
  p.xy=rotate(-swing*.4)*(p.xy-vec2(.0,1.36))+vec2(.0,1.36);
 }else if(limb>4.5){
  p.xz=rotate(.23*sin(.67*now+foot.z))*p.xz;
 }
 if(limb>5.5&&gait.w<.52)p=vec3(.01,1.64,0.);
 if(limb>6.5&&gait.w>.3)p=vec3(.01,1.62,0.);
 if(limb<.5||limb>=2.5){
  p.xz=rotate(-.098*sin(stride)*weight)*p.xz;
 }
 p.y+=nod*min(p.y*1.3,1.)-.027*weight;
 p.xz=rotate(foot.w)*p.xz;
 p=p*gait.x+foot.xyz;
 wPos=p;
 vInk=ink;
 float group=floor(ink.a*255.+.5);
 if(group==171.)vInk.rgb*=jersey;
 if(group==172.)vInk.rgb*=.82+gait.w*.32;
 if(group==173.)vInk.rgb*=.7+.98*gait.w;
 coord=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
  function modelOfWalker(view) {
    const B = new Campus.Draw(view)
    let joint = 0
    B.pt = function (b, x, y, z, c, tag) {
      Campus.Draw.prototype.pt.call(this, b, x, y, z, c, tag, joint, 0)
    }
    const part = { v: [], a: [], ix: [], uv: [] }
    B.tile = () => part
    const tube = (a, b, r, c, t = 0, u = r, n = 7) =>
      B.tube(vec(a[0], a[2], a[1]), vec(b[0], b[2], b[1]), r, c, t, n, u)
    const ink = 0x272324,
      denim = 0x364155,
      face = 0xecbb94,
      shoe = 0xf0ecdf,
      fabric = 0xf7f6f2
    for (const d of [-1, 1]) {
      const z = d * 0.098
      joint = d
      tube([0, z, 0.907], [0.025, z, 0.49], 0.107, denim, 173, 0.078)
      joint = d * 2
      tube([0.025, z, 0.53], [-0.002, z, 0.092], 0.083, denim, 173, 0.06)
      tube([0, z, 0.159], [0, z, 0.083], 0.058, 0x4c5257)
      B.ball(0.038, 0.069, z, 0.138, 0.059, 0.067, shoe, 0, 8, 5)
      B.box(0.039, 0.031, z, 0.239, 0.032, 0.116, 0x9c9e98)
      B.box(0.079, 0.112, z, 0.096, 0.011, 0.069, 0xd2cfc4)
      joint = d * 3
      tube([0, d * 0.183, 1.348], [-0.07, d * 0.242, 1.085], 0.081, fabric, 171, 0.061)
      B.ball(0, 1.341, d * 0.179, 0.092, 0.085, 0.079, fabric, 171, 8, 4)
      joint = d * 4
      tube([-0.07, d * 0.242, 1.13], [-0.005, d * 0.251, 0.89], 0.065, fabric, 171, 0.046)
      tube([-0.024, d * 0.251, 0.959], [-0.009, d * 0.251, 0.912], 0.051, 0xdddccc)
      B.ball(0, 0.858, d * 0.251, 0.044, 0.083, 0.039, face, 172, 6, 5)
    }
    joint = 0
    // Tailored shoulders, collar, hem, backpack and shoulder straps.
    B.ball(0, 1.165, 0, 0.155, 0.306, 0.223, fabric, 171, 10, 8)
    tube([0.0, 0, 0.877], [0.018, 0, 1.24], 0.171, fabric, 171, 0.17, 10)
    tube([0, 0, 0.84], [0, 0, 0.913], 0.185, 0xd4d7db, 171, 0.184, 10)
    B.box(-0.177, 1.147, 0, 0.133, 0.403, 0.31, 0x344152)
    B.ball(-0.182, 1.326, 0, 0.079, 0.083, 0.156, 0x394557)
    B.box(-0.25, 1.072, 0, 0.075, 0.187, 0.263, 0x506076)
    B.box(-0.29, 1.103, 0, 0.014, 0.012, 0.249, 0xa2afb1)
    B.box(-0.25, 1.285, 0, 0.019, 0.03, 0.094, 0xa68655)
    for (const d of [-1, 1]) {
      tube([-0.16, 0.122 * d, 1.332], [0.055, 0.136 * d, 1.415], 0.021, 0x303c4b)
      tube([0.055, 0.136 * d, 1.415], [0.127, 0.135 * d, 1.206], 0.021, 0x303c4b)
      tube([0.127, 0.135 * d, 1.206], [-0.128, 0.148 * d, 1.01], 0.018, 0x303c4b)
    }
    tube([0.01, 0, 1.37], [0.024, 0, 1.515], 0.067, face, 172, 0.059)
    tube([0, 0, 1.384], [0, 0, 1.435], 0.124, 0xf6f4e7, 0, 0.089)
    joint = 5
    B.ball(0.032, 1.586, 0, 0.111, 0.143, 0.112, face, 172, 12, 9)
    B.ball(-0.002, 1.659, 0, 0.134, 0.123, 0.132, ink, 0, 10, 8)
    B.ball(-0.053, 1.583, 0, 0.064, 0.102, 0.114, ink, 0, 9, 6)
    B.ball(0.14, 1.555, 0, 0.014, 0.016, 0.012, face, 172, 6, 4)
    for (const d of [-1, 1]) {
      B.ball(0.016, 1.552, d * 0.109, 0.018, 0.035, 0.018, face, 172, 6, 5)
      B.ball(0.131, 1.58, d * 0.043, 0.008, 0.008, 0.011, 0x31211d, 0, 6, 4)
      tube([0.133, 0.063 * d, 1.601], [0.136, 0.029 * d, 1.604], 0.0035, ink)
      tube([0.101, 0.068 * d, 1.654], [0.079, 0.095 * d, 1.595], 0.021, ink, 0, 0.008)
    }
    B.ball(0.126, 1.51, 0, 0.005, 0.005, 0.018, 0x9d6456, 0, 6, 4)
    joint = 6
    B.ball(-0.11, 1.662, 0, 0.067, 0.066, 0.066, ink)
    tube([-0.099, 0, 1.66], [-0.165, 0, 1.409], 0.058, ink, 0, 0.039)
    joint = 7
    for (let d of [-1, 1]) {
      let last
      for (let i = 0; i <= 9; i++) {
        const a = (TAU * i) / 9,
          n = [0.142, d * 0.047 + Math.cos(a) * 0.034, 1.581 + Math.sin(a) * 0.026]
        if (last) tube(last, n, 0.003, ink, 0, 0.003, 4)
        last = n
      }
    }
    tube([0.142, -0.012, 1.581], [0.142, 0.012, 1.581], 0.003, ink)
    return part
  }

  function studentMaterial(view) {
    const { T } = Campus
    return new T.ShaderMaterial({
      uniforms: view.u,
      defines: { STUDENT: 1 },
      vertexShader: studentVS,
      fragmentShader: view.mat.solid.fragmentShader,
      side: T.DoubleSide,
    })
  }
  function students(view, walkers, field, grove, palette) {
    if (!walkers.length) return
    const { T } = Campus,
      rnd = rng(6657),
      part = modelOfWalker(view)
    const g = new T.InstancedBufferGeometry()
    g.setIndex(part.ix)
    g.setAttribute('position', new T.Float32BufferAttribute(part.v, 3))
    g.setAttribute('ink', new T.Uint8BufferAttribute(part.a, 4, true))
    g.setAttribute('uv', new T.Float32BufferAttribute(part.uv, 2))
    const routes = [],
      attr = (key, n) => {
        const a = new T.InstancedBufferAttribute(new Float32Array(walkers.length * n), n)
        a.setUsage(T.DynamicDrawUsage)
        g.setAttribute(key, a)
        return a
      }
    const foot = attr('foot', 4),
      gait = attr('gait', 4),
      jersey = attr('jersey', 3)
    const ok = (x, z, y) => {
      if (
        !field.allows(x, z, 0.51) ||
        field.at(x, z) < 87 ||
        Math.abs(field.level(x, z) - y) > 0.16
      )
        return false
      const [d, span] = grove.proximity(x, z)
      return d > 2.25 || span > 4.2
    }
    for (const [x, z, y, a] of walkers) {
      if (!ok(x, z, y)) continue
      const dx = Math.cos(a),
        dz = Math.sin(a),
        cap = 6 + 14 * rnd()
      function side(d) {
        let h = 0
        while (h < cap && ok(x + dx * d * (h + 0.57), z + dz * d * (h + 0.57), y)) h += 0.57
        return h
      }
      const low = -side(-1),
        high = side(1),
        length = high - low
      const tone = palette[Math.floor(rnd() * palette.length)]
      routes.push({
        x,
        z,
        y,
        a,
        dx,
        dz,
        low,
        high,
        length,
        pace: 1.03 + rnd() * 0.42,
        height: 0.916 + rnd() * 0.149,
        style: rnd(),
        phase: rnd(),
        color: [(tone >> 16) / 255, ((tone >> 8) & 255) / 255, (tone & 255) / 255],
      })
    }
    view.mat.walker ??= studentMaterial(view)
    const o = view.add(g, 'walker', 200, 0)
    o.frustumCulled = false
    o.userData.r = 4000
    view.pedestrians = o
    // The same instance buffer feeds the sun pass. A wide margin around
    // the indoor view retains nearby students casting shadows into frame.
    const viewMatrix = new T.Matrix4()
    const cone = new T.Frustum()
    const actor = new T.Sphere(vec(0, 0, 0), 5.42)
    view.animating.push((pos, sec, track) => {
      let n = 0
      const interior = !!view.inside
      const radius = (interior ? [56, 81, 105, 131] : [65, 98, 136, 169])[view.level]
      if (interior) {
        viewMatrix.multiplyMatrices(view.cam.projectionMatrix, view.cam.matrixWorldInverse)
        cone.setFromProjectionMatrix(viewMatrix)
      }
      for (const r of routes) {
        const { x, z, y, a, dx, dz, low, high, length, pace, height, style, phase, color } = r
        const ds = (x - pos.x) ** 2 + (z - pos.z) ** 2
        if (ds > (radius + Math.max(high, -low)) ** 2) continue
        let vx = x,
          vz = z,
          heading = a,
          theta = phase * TAU,
          weight = 0
        if (length > 4.2 && phase > 0.13) {
          // A half turn has its own time interval, so no character slides backwards.
          const half = length / pace + 0.92,
            loop = (sec + phase * 2 * half) % (2 * half),
            sign = loop < half ? 1 : -1
          const age = loop % half,
            turn = clamp((age - length / pace) / 0.92, 0, 1)
          const d = sign > 0 ? Math.min(high, low + age * pace) : Math.max(low, high - age * pace)
          vx += dx * d
          vz += dz * d
          heading += PI * ((1 - sign) * 0.5 + turn * turn * (3 - 2 * turn))
          theta = age * pace * 4.82 + phase * TAU
          weight = Math.min(1, age * 3, clamp((length / pace - age + 0.18) * 4, 0, 1))
        }
        // Walk around a visitor instead of passing through the first-person
        // camera. Retain the side for this encounter, even at a crossing.
        if (!track && !view.airborne && Math.abs(pos.y - y) < 2.47) {
          const px = pos.x - vx,
            pz = pos.z - vz,
            dist2 = px * px + pz * pz
          if (dist2 < 10.24) {
            const cross = pz * dx - px * dz
            if (!r.detour) r.detour = cross < 0 ? 1 : -1
            const t = clamp((3.2 - Math.sqrt(dist2)) / 2.25, 0, 1)
            const lateral =
              clamp(1.144 + r.detour * cross, 0, 1.38) * r.detour * t * t * (3 - 2 * t)
            const x1 = vx - dz * lateral,
              z1 = vz + dx * lateral
            if (field.allows(x1, z1, 0.46) && Math.abs(field.level(x1, z1) - y) < 0.182) {
              vx = x1
              vz = z1
            }
            if ((vx - pos.x) ** 2 + (vz - pos.z) ** 2 < 0.36) continue
          } else r.detour = 0
        } else r.detour = 0
        if (interior) {
          actor.center.set(vx, y + 0.923, vz)
          if (!cone.intersectsSphere(actor)) continue
        }
        const ground = field.level(vx, vz)
        foot.setXYZW(n, vx, ground, vz, heading)
        gait.setXYZW(n, height, theta, weight, style)
        jersey.setXYZ(n, ...color)
        n++
      }
      g.instanceCount = n
      foot.needsUpdate = gait.needsUpdate = jersey.needsUpdate = true
    })
  }
  function life(B, actors, field, grove) {
    const walkers = []
    const rnd = rng(942)
    const palette = [
      0x6b3e35, 0x3e5f75, 0x899a97, 0xa35948, 0xdcd5b1, 0xb7a49b, 0x245075, 0xc69148, 0x345346,
      0x374567, 0xeee8da, 0x6085ad,
    ]
    const used = new Set()
    for (let [x, z, y, angle, kind] of actors) {
      if (!isFinite(y) || y > 5) continue
      const code = Math.round(x * 1.5) * 15000 + Math.round(z * 1.5)
      if (used.has(code)) continue
      used.add(code)
      const co = Math.cos(angle),
        si = Math.sin(angle),
        q = (a, b, h) => vec(x + co * a - si * b, y + h, z + si * a + co * b)
      const tone = palette[Math.floor(rnd() * palette.length)]
      if (kind === 1) {
        B.layer('solid', 262)
        const c = rnd() < 0.6 ? 0xece9e0 : 0x335567
        B.box(x, y + 0.62, z, 4.06, 0.6, 1.74, c, 26, angle)
        B.box(x, y + 0.29, z, 3.72, 0.18, 1.58, 0x202530, 36, angle)
        B.box(x, y + 1.12, z, 2.55, 0.59, 1.59, 0x334455, 32, angle)
        B.box(x, y + 1.45, z, 2.34, 0.085, 1.57, c, 26, angle)
        for (let d of [-1, 1])
          for (let k of [-1, 1]) {
            B.tube(
              q(1.24 * d, 0.65 * k, 0.325),
              q(1.24 * d, 0.901 * k, 0.325),
              0.329,
              0x1e2023,
              0,
              10,
            )
            B.tube(
              q(1.24 * d, 0.901 * k, 0.325),
              q(1.24 * d, 0.917 * k, 0.325),
              0.19,
              0xc1c3c1,
              26,
              9,
            )
            const at = q(2.04 * d, 0.6 * k, 0.712)
            B.box(at.x, at.y, at.z, 0.06, 0.14, 0.31, d === 1 ? 0xf3f2db : 0xae4130, 0, angle)
          }
        continue
      }
      if (kind === 2) {
        B.layer('solid', 110)
        const c = rnd() < 0.71 ? 0x25272a : 0xfffdf3
        B.ball(x, y + 0.115, z, 0.32, 0.201, 0.246, c, 0, 9, 6)
        let last = q(0.19, 0, 0.14)
        for (const [u, h] of [
          [0.32, 0.25],
          [0.33, 0.42],
          [0.3, 0.56],
          [0.33, 0.64],
          [0.41, 0.64],
          [0.53, 0.59],
        ]) {
          const a = q(u, 0, h)
          B.tube(
            last,
            a,
            h === 0.59 ? 0.033 : 0.045,
            h === 0.59 ? 0xe45d3c : c,
            0,
            7,
            h === 0.59 ? 0.016 : 0.048,
          )
          last = a
        }
        const a = q(0.384, 0, 0.635)
        B.ball(a.x, a.y, a.z, 0.073, 0.073, 0.073, c, 0, 6, 4)
        continue
      }
      walkers.push([x, z, y, angle])
    }
    B.flush()
    students(B.view, walkers, field, grove, palette)
  }
  function bicycle(B, x, z, y, angle, c) {
    const p = (a, b, h) =>
      vec(
        x + Math.cos(angle) * a - Math.sin(angle) * b,
        y + h,
        z + Math.sin(angle) * a + Math.cos(angle) * b,
      )
    for (let d of [-0.56, 0.56]) {
      let last = p(d + 0.315, 0, 0.33)
      for (let i = 1; i <= 12; i++) {
        const a = (i * PI) / 6,
          q = p(d + Math.cos(a) * 0.315, 0, 0.33 + Math.sin(a) * 0.315)
        B.tube(last, q, 0.023, 0x313333, 0, 4, 0.023, false)
        if (i % 3 === 0) B.tube(q, p(d, 0, 0.33), 0.008, 0xc4c6c8, 0, 3)
        last = q
      }
    }
    const bar = (a, h, b, g, t = c, w = 0.031) => B.tube(p(a, 0, h), p(b, 0, g), w, t, 26, 4)
    bar(-0.56, 0.33, 0, 0.31)
    bar(-0.56, 0.33, -0.19, 0.84)
    bar(-0.19, 0.84, 0, 0.31)
    bar(0.44, 0.78, 0, 0.31)
    bar(0.44, 0.78, -0.19, 0.79)
    bar(0.56, 0.33, 0.36, 1.09, 0x39414a)
    bar(-0.29, 0.84, -0.09, 0.84, 0x1b2023, 0.055)
    B.tube(p(0.36, -0.26, 1.08), p(0.36, 0.26, 1.08), 0.029, 0x333338, 0, 6)
  }
  Object.assign(Campus, { life, bicycle, studentMaterial })
})()
