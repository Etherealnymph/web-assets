/* Elements shared by the two site-specific reconstructions. */
;(() => {
  const { T, PI, TAU, clamp, mix, vec, rng, ring, tint, edges } = Campus
  // Preserve the angular size and parallax of the real ridgeline. Only its depth
  // buffer projection is compressed beyond the farthest local buildings.
  function relief(world) {
    const mesh = window.TourData.hills
    if (!mesh) return
    const { x, z, level, rot, offset } = mesh,
      cos = Math.cos((rot * PI) / 180),
      sin = Math.sin((rot * PI) / 180)
    const p = [],
      ix = [],
      cols = x.length
    for (let j = 0; j < z.length; j++)
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i,
          u = x[i] - offset[0],
          v = z[j] - offset[1]
        // Radar returns in the city include roofs and treetops. Hold the
        // coarse terrain below the fine outdoor model all the way to its edge.
        const east = u * cos + v * sin,
          south = v * cos - u * sin
        const ext = world.site?.horizon
        const edge = ext
          ? Math.max(ext[0] - east, east - ext[2], ext[1] - south, south - ext[3])
          : world.site?.zh
            ? Math.max(-east - 475, east - 515, -south - 660, south - 360)
            : Math.max(-east - 1330, east - 1480, -south - 1890, south - 960)
        const skirt = clamp(edge / (ext?.[4] ?? (world.site?.zh ? 250 : 440)), 0, 1)
        p.push(east, mix(-6, level[k], skirt * skirt * (3 - 2 * skirt)), south)
        if (i && j) ix.push(k - cols - 1, k - 1, k, k, k - cols, k - cols - 1)
      }
    // Interpolate the actual two triangles of each DEM cell. The west edge
    // of Yuquan is both visible and reachable by drone, unlike the skyline.
    if (world.site?.key === 'y' && world.site.horizon) {
      const ext = world.site.horizon
      const cell = (axis, q) => {
        let lo = 0,
          hi = axis.length - 1
        while (hi - lo > 1) {
          const mid = (lo + hi) >>> 1
          if (q < axis[mid]) hi = mid
          else lo = mid
        }
        return lo
      }
      world.groundReliefAt = (east, south) => {
        const u = east * cos - south * sin + offset[0],
          v = east * sin + south * cos + offset[1]
        if (east > ext[0] + 40 && east < ext[2] - 40 && south > ext[1] + 40 && south < ext[3] - 40)
          return -0.185
        const i = cell(x, u),
          j = cell(z, v),
          n = (j * cols + i) * 3 + 1
        const a = clamp((u - x[i]) / (x[i + 1] - x[i]), 0, 1),
          b = clamp((v - z[j]) / (z[j + 1] - z[j]), 0, 1)
        return Math.max(
          -0.185,
          (1 - Math.max(a, b)) * p[n] +
            Math.min(a, b) * p[n + cols * 3 + 3] +
            (a < b ? (b - a) * p[n + cols * 3] : (a - b) * p[n + 3]),
        )
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setIndex(ix)
    g.computeVertexNormals()
    const material = new T.ShaderMaterial({
      uniforms: {
        sun: world.u.sun,
        grit: world.u.grit,
        weather: world.u.weather,
        lightPhase: world.u.lightPhase,
        seasons: world.u.seasons,
        dawn: world.u.dawn,
      },
      side: T.DoubleSide,
      vertexShader: `
 varying vec3 land;varying vec3 n;
 void main(){
 land=position;n=normal;
 vec3 ray=position-cameraPosition;
 float d=length(ray);
 float metric=1350.+(1.-exp(-max(0.,d-1350.)/4000.))*750.;
 vec3 eye=mat3(viewMatrix)*ray*min(1.,metric/max(1.,d));
 gl_Position=projectionMatrix*vec4(eye,1.);
 }`,
      fragmentShader: `
 uniform vec3 sun;
 uniform sampler2D grit;
 uniform vec4 weather;uniform vec2 lightPhase;uniform vec4 seasons;uniform float dawn;
 varying vec3 land;varying vec3 n;
 void main(){
 vec3 ray=land-cameraPosition;
 float dist=length(ray);
 float n1=texture2D(grit,land.xz*.000086).r;
 float n2=texture2D(grit,land.xz*.00081).r;
 vec3 woods=mix(vec3(.12,.26,.24),vec3(.375,.47,.31),n1*.54+n2*.24);
 woods*=vec3(1.)+seasons.x*vec3(.21,.23,.06)+seasons.y*vec3(-.11,.067,-.089)+seasons.w*vec3(.52,.082,.214);
 vec3 col=woods*(.73+max(dot(sun,normalize(n)),0.)*.44);
 col=mix(col,vec3(.52,.63,.72),smoothstep(420.,2400.,land.y));
 float a=pow(max(0.,dot(normalize(ray),sun)),4.);
 float distanceFog=1.-exp(-pow(dist*.0004,.86));
 vec3 sky=mix(vec3(.802,.864,.913),vec3(.994,.92,.805),.82*a);
 col=mix(col,mix(vec3(.464,.654,.789),sky,.84),mix(.22,.927,distanceFog));
 // A low mountainside under the drone is still foreground. Apply the
 // pale horizon only beyond the nearby forest, never to the foot of a hill.
 float local=1.-smoothstep(345.,1340.,dist);
 float canopy=texture2D(grit,land.xz*.0066).r;
 vec3 edgeColor=mix(vec3(.49,.56,.31),woods,smoothstep(-1.,12.,land.y));
 edgeColor*=.86+.18*canopy+.18*max(0.,dot(sun,normalize(n)));
 col=mix(col,edgeColor,local*.88);
 float ridge=max(local,smoothstep(.003,.038,(land.y-14.)/max(100.,dist)));
 vec3 horizon=mix(vec3(.733,.82,.884),vec3(.995,.918,.793),.76*a);
 col=mix(col,horizon,(1.-ridge)*.936);
 col=mix(col,sky,smoothstep(2400.,64000.,dist)*.39);
 col=mix(col,vec3(.701,.761,.803),weather.x*.62);
 col=mix(col,vec3(.845,.855,.85),weather.y);
 col=mix(col,mix(vec3(.648,.682,.81),vec3(.999,.803,.638),a),dawn*.72);
 col=mix(col,mix(vec3(.384,.293,.388),vec3(1.,.643,.478),.53+a*.28),lightPhase.x*(1.-.74*weather.x));
 col=mix(col,vec3(.075,.126,.204),lightPhase.y);
 gl_FragColor=vec4(col,1.);
 }`,
    })
    const hills = new T.Mesh(g, material)
    hills.renderOrder = -97
    hills.frustumCulled = false
    if (world.site?.zh) {
      // From the campus windows the ridgeline is distant. Reuse the exact
      // positions and normals, keeping the original edge samples and full
      // resolution outdoors. Only the short second index buffer is new.
      const coarse = []
      for (let j = 0; j < z.length - 1; j += 2) {
        const a = j * cols,
          b = Math.min(j + 2, z.length - 1) * cols
        for (let i = 0; i < cols - 1; i += 2) {
          const k = Math.min(cols - 1, i + 2)
          coarse.push(a + i, b + i, b + k, b + k, a + k, a + i)
        }
      }
      const low = new T.BufferGeometry()
      low.setAttribute('position', g.attributes.position)
      low.setAttribute('normal', g.attributes.normal)
      low.setIndex(coarse)
      world.hillMesh = { low, full: g }
    }
    world.hills = hills
    world.scene.add(hills)
  }
  // Local orientation follows the mapped wall tangent. The signs are wayfinding
  // aids. Glass, reveals, stair heights and the smaller doors are approximations.
  function entrance(ctx, x, z, angle, name, width = 14, stone = 0xd9cebd, high = 4.7) {
    const { B, F } = ctx,
      u = Math.cos(angle),
      v = Math.sin(angle)
    const P = (a, b) => [x + u * a - v * b, z + v * a + u * b]
    const box = (a, b, h, w, d, m, col, tag = 1) => {
      const [px, pz] = P(a, b)
      B.box(px, h, pz, w, m, d, col, tag, angle)
    }
    B.layer('solid', 470)
    const land = width * 0.47
    box(0, 0.38, high / 2, width, 1, high, 0x9f978b)
    for (let j = -3; j <= 3; j++) {
      const a = j * width * 0.116
      box(a, 0.913, 2.07, width * 0.113, 0.128, 3.48, 0x344d5e, 95)
      box(a + width * 0.056, 1.039, 2.01, 0.085, 0.135, 3.7, 0xbec2be, 26)
      box(a, 1.041, 3.12, width * 0.116, 0.136, 0.117, 0xe3e0d7, 26)
      box(a, 1.065, 1.47, 0.036, 0.09, 0.688, 0xe0d4be, 26)
    }
    box(0, 2.16, high - 0.25, width + 1.1, 4.83, 0.69, stone)
    box(0, 2.16, high + 0.576, width + 0.38, 4.29, 1.31, 0x847263)
    box(0, 2.24, high + 1.3, width + 0.58, 4.53, 0.157, 0xe9e7da)
    const [sx, sz] = P(0, 4.351)
    B.sign(
      name,
      sx,
      high + 0.57,
      sz,
      Math.min(width * 0.84, name.length * 1.13),
      1.08,
      angle,
      '#fae1ac',
    )
    F.line([...P(-width / 2, 0.55), ...P(width / 2, 0.55)], 1.14, 'building')
    for (let i of [-3, -2, 2, 3]) {
      const a = (i * land) / 3
      const [x, z] = P(a, 3.59)
      B.col(x, z, 0.18, high - 0.23, 0.23, 0xf0e4d2, 1, 9)
      F.rect(x, z, 0.62, 0.62, 'building')
    }
    for (let j = 0; j < 3; j++)
      box(
        0,
        3.21 + j * 0.32,
        0.19 + (3 - j) * 0.048,
        width + 1 + j * 0.44,
        4.35 + j * 0.63,
        0.101 * (3 - j),
        0xbeb5a8,
        24,
      )
    F.pathY.push((a, b) => {
      const f = (a - x) * u + (b - z) * v,
        d = (b - z) * u - (a - x) * v
      return Math.abs(f) <= width / 2 + 0.4 && d > 0.42 && d < 6.77
        ? 0.17 + 0.33 * clamp((6.61 - d) / 1.41, 0, 1)
        : null
    })
    B.layer()
  }
  function grandstand(ctx, x, z, angle, school = false) {
    const { B, F } = ctx,
      c = Math.cos(angle),
      s = Math.sin(angle)
    const xy = (l, d) => [x + c * l - s * d, z + c * d + s * l]
    const deck = (l, d, h, w, b, col, mat = 0) => {
      const [u, v] = xy(l, d)
      B.plane(u, h, v, w, b, col, mat, angle)
    }
    const oval = (a, b, r, k = 0) => ring(...xy(a, b), r, r, 64, k)
    const track = (r) => {
      const p = []
      for (let i = 0; i <= 32; i++)
        p.push(...xy(41.7 + r * Math.sin((i * PI) / 32), r * Math.cos((i * PI) / 32)))
      for (let i = 0; i <= 32; i++)
        p.push(...xy(-41.7 - r * Math.sin((i * PI) / 32), -r * Math.cos((i * PI) / 32)))
      return p
    }
    B.layer()
    B.poly([track(48.8)], 0.131, 0xac4c36, 0)
    B.poly([track(38.5)], 0.144, 0x548743, 66)
    F.fill([track(49.7)], 'paved')
    for (let j = 0; j <= 8; j++) B.line(track(38.7 + j * 1.21), 0.166, 0.098, 0xf4d5b8, 0, true)
    const w = school ? 102 : 105,
      h = 68
    for (let i = 0; i < 16; i++)
      deck(((i - 7.5) * w) / 16, 0, 0.165, w / 16, 68, i % 2 ? 0x62964b : 0x5b8f47, 66)
    const mark = 0xf5f0dc
    const chalk = (x, z, a, b) => deck(x, z, 0.203, a, b, mark)
    for (const d of [-1, 1]) {
      chalk((d * w) / 2, 0, 0.145, h)
      chalk(0, (d * h) / 2, w, 0.145)
      for (const [r, g] of [
        [16.5, 40],
        [5.5, 18.32],
      ]) {
        chalk(d * (w / 2 - r), 0, 0.14, g)
        for (const k of [-1, 1]) chalk(d * (w / 2 - r / 2), (k * g) / 2, r, 0.142)
      }
      const at = (a, b, h) => {
        let [u, v] = xy(d * (w / 2 + a), b)
        return vec(u, h + 0.18, v)
      }
      for (const k of [-1, 1]) {
        for (const [dx, y] of [
          [0, 2.44],
          [1.76, 1.59],
        ])
          B.tube(at(dx, k * 3.66, 0), at(dx, k * 3.66, y), 0.07, mark)
        B.tube(at(0, k * 3.66, 2.44), at(1.76, k * 3.66, 1.59), 0.06, mark)
      }
      B.tube(at(0, 3.66, 2.44), at(0, -3.66, 2.44), 0.074, mark)
      for (let k = -3.6; k < 3.7; k += 0.29)
        B.tube(at(1.76, k, 0), at(1.76, k, 1.59), 0.018, mark, 0, 3)
      for (let k = 0.12; k < 1.6; k += 0.25)
        B.tube(at(1.76, -3.66, k), at(1.76, 3.66, k), 0.018, mark, 0, 3)
      for (let k = 0; k < 8; k++) chalk(d * 40, 39.2 + k * 1.21, 0.16, 1)
    }
    chalk(0, 0, 0.14, h)
    B.line(oval(0, 0, 9.15), 0.21, 0.151, mark, 0, true)
    B.poly([oval(0, 0, 0.31)], 0.215, mark)
    const amber = school ? 0xb85d45 : 0xd99668
    for (let j = 0; j < 4; j++) {
      const [u, v] = xy((j % 2 ? 1 : -1) * 61, j < 2 ? -51 : 51)
      B.col(u, v, 0, 24, 0.33, 0xb8b7a9, 26, 9, 0.145)
      F.rect(u, v, 1, 1, 'building')
      for (let k = 0; k < 2; k++)
        for (let m = -2; m <= 2; m++) {
          B.box(
            u + m * c * 0.85,
            24 + k * 0.85,
            v + m * s * 0.85,
            0.75,
            0.67,
            0.36,
            0x636968,
            26,
            angle,
          )
          B.box(
            u + m * c * 0.85 + (j < 2 ? -s : s) * 0.21,
            24 + k * 0.85,
            v + m * s * 0.85 + (j < 2 ? c : -c) * 0.21,
            0.7,
            0.59,
            0.055,
            0xfff4d7,
            98,
            angle,
          )
        }
    }
    // Light, oval cantilever, rising toward the bleachers on the southwest side.
    if (!school) {
      let last = null
      for (let i = 0; i <= 108; i++) {
        const a = mix(-1.24, 1.26, i / 108),
          f = Math.cos(a * 1.15),
          p = Math.sin(a),
          q = Math.cos(a)
        const point = (r, y) => {
          let [u, v] = xy(103 * p, (r + 4 * p * p) * q)
          return vec(u, y, v)
        }
        const inP = point(74 - 26 * f, 7.1 + 14 * f),
          out = point(85 + 13 * f, 3.2 + 12 * f)
        const mid = point(79 - 7 * f, 6.7 + 13.8 * f)
        const side = point(85 + 13 * f, 0.1)
        if (last) {
          for (let j = 0; j < 2; j++)
            B.quad(
              last[j].toArray(),
              [inP, mid][j].toArray(),
              [mid, out][j].toArray(),
              last[j + 1].toArray(),
              i % 6 ? 0xd4d7d3 : 0xc7cbc9,
              26,
            )
          B.quad(
            last[2].toArray(),
            out.toArray(),
            side.toArray(),
            last[3].toArray(),
            0x69777a,
            104,
            2,
            2,
          )
        }
        B.tube(inP, mid, 0.075, 0xb1baba, 26, 4)
        B.tube(mid, out, 0.075, 0xb1baba, 26, 4)
        if (i % 5 === 0) {
          B.tube(side, out, 0.54, 0xe7ded2, 1, 8)
          B.tube(side, inP, 0.26, 0x96a09e, 26, 6)
        }
        last = [inP, mid, out, side]
      }
    }
    const n = school ? 9 : 23
    B.layer('solid', 560)
    for (let i = 0; i < n; i++) {
      const [u, v] = xy(0, 51 + i * (school ? 0.54 : 0.84)),
        alt = 0.5 + i * (school ? 0.21 : 0.44)
      B.box(
        u,
        alt / 2,
        v,
        school ? 104 : 115,
        alt,
        school ? 0.57 : 0.87,
        i % 4 === 0 ? 0xcec9b9 : i % 2 ? amber : 0xab5b47,
        24,
        angle,
      )
    }
    const [sx, sz] = xy(0, school ? 54 : 62)
    if (school) {
      B.box(sx, 1, sz, 106, 2, 6.68, 0xc68068, 24, angle)
      B.box(sx, 4, sz, 108, 0.26, 8.1, 0xd6c8b3, 26, angle)
      for (let i = -48; i <= 48; i += 8) {
        const [a, b] = xy(i, 57)
        B.col(a, b, 0.1, 4.2, 0.14, 0xf5f1e8)
      }
    }
    const p = []
    for (const [i, j] of [
      [-56, 51],
      [56, 51],
      [56, school ? 58 : 76],
      [-56, school ? 58 : 76],
    ])
      p.push(...xy(i, j))
    F.fill([p], 'building')
    B.layer()
  }
  function clock(B, x, y, z, r, angle = 0) {
    const a = Math.cos(angle),
      b = Math.sin(angle)
    const p = (i, j, d) => vec(x + a * i - b * d, y + j, z + b * i + a * d)
    B.tube(p(0, 0, -0.05), p(0, 0, 0.1), r, 0x514b43, 26, 32)
    B.tube(p(0, 0, 0.1), p(0, 0, 0.12), r * 0.905, 0xefe9d6, 0, 32)
    for (let k = 0; k < 12; k++) {
      const i = Math.sin((k * PI) / 6) * r,
        j = Math.cos((k * PI) / 6) * r
      B.tube(p(i * 0.7, j * 0.7, 0.15), p(i * 0.84, j * 0.84, 0.15), r * 0.027, 0x303537, 0, 5)
    }
    B.tube(p(0, 0, 0.18), p(0.61 * r, 0.35 * r, 0.18), r * 0.027, 0x1e2f30)
    B.tube(p(0, 0, 0.2), p(-0.45 * r, 0.21 * r, 0.2), r * 0.04, 0x1e2f30)
  }
  function bench(B, x, z, a = 0) {
    const pt = (l, d, y) =>
      vec(x + l * Math.cos(a) - d * Math.sin(a), y, z + l * Math.sin(a) + d * Math.cos(a))
    for (let k of [-0.78, 0.78]) {
      for (let d of [-0.22, 0.22]) B.tube(pt(k, d, 0.07), pt(k, d, 0.55), 0.045, 0x494546)
      B.tube(pt(k, -0.23, 0.46), pt(k, -0.32, 0.94), 0.042, 0x494546)
    }
    for (let k = -2; k <= 2; k++) {
      const p = pt(0, 0.116 * k, 0.55)
      B.box(p.x, 0.55, p.z, 1.94, 0.077, 0.108, 0xa36341, 23, a)
    }
    for (let h of [0.74, 0.91]) {
      const p = pt(0, -0.3, h)
      B.box(p.x, h, p.z, 1.94, 0.128, 0.07, 0x965438, 23, a)
    }
  }
  function arch(B, x, z, b, w, h, col, pane = 0x354246, angle = 0) {
    const co = Math.cos(angle),
      si = Math.sin(angle)
    const xy = (d, t, u = 0) => [x + d * co - u * si, t, z + d * si + u * co]
    const base = b + h - w / 2
    B.quad(xy(-w / 2, b), xy(w / 2, b), xy(w / 2, base), xy(-w / 2, base), pane, 95)
    for (let j = 0; j < 14; j++) {
      const p = (k, q, s) => xy(Math.cos((k * PI) / 14) * q, base + Math.sin((k * PI) / 14) * q, s)
      B.tri(xy(0, base), p(j, w / 2, 0), p(j + 1, w / 2, 0), pane, 95)
      B.quad(
        p(j, w / 2, 0.06),
        p(j, w / 2 + 0.26, 0.06),
        p(j + 1, w / 2 + 0.26, 0.06),
        p(j + 1, w / 2, 0.06),
        col,
        1,
      )
      if (j % 2 === 0)
        B.tube(vec(...xy(0, base, 0.12)), vec(...p(j, w / 2, 0.12)), 0.053, col, 1, 5)
    }
    for (let j = -2; j <= 2; j++)
      B.tube(
        vec(...xy((j * w) / 5, b, 0.09)),
        vec(...xy((j * w) / 5, base, 0.09)),
        0.062,
        col,
        1,
        5,
      )
    for (let j of [base, b + 1.77])
      B.tube(vec(...xy(-w / 2, j, 0.09)), vec(...xy(w / 2, j, 0.09)), 0.075, col, 1, 6)
  }
  function hipped(B, x, z, y, w, d, h, col = 0xb45137, a = 0) {
    const p = (u, l, t) => [
      x + u * Math.cos(a) - l * Math.sin(a),
      t,
      z + u * Math.sin(a) + l * Math.cos(a),
    ]
    const r = Math.max(0, w / 2 - d * 0.33)
    for (const k of [-1, 1]) {
      B.quad(
        p(-w / 2, (k * d) / 2, y),
        p(w / 2, (k * d) / 2, y),
        p(r, 0, y + h),
        p(-r, 0, y + h),
        k < 0 ? tint(col, 0.94) : col,
        94,
      )
      B.tri(p((k * w) / 2, -d / 2, y), p((k * w) / 2, d / 2, y), p(k * r, 0, y + h), col, 94)
      for (let j of [-1, 1])
        B.tube(
          vec(...p((k * w) / 2, (j * d) / 2, y + 0.04)),
          vec(...p(k * r, 0, y + h + 0.08)),
          0.105,
          tint(col, 1.08),
          25,
        )
    }
    if (r > 0) B.tube(vec(...p(-r, 0, y + h + 0.05)), vec(...p(r, 0, y + h + 0.05)), 0.13, col, 25)
  }
  function hedge(ctx, x, z, w, d, h, c, a = 0, detail = 1) {
    const { B, rnd } = ctx,
      r = Math.min(0.55, w * 0.48, d * 0.49)
    B.box(x, h / 2 + 0.06, z, w, h, d, c, 91, a)
    if (detail) {
      const n = Math.min(35, Math.round(w / 0.82))
      for (let i = 0; i < n; i++) {
        const f = w * ((i + 0.5) / n - 0.5),
          s = (rnd() - 0.5) * d * 0.62
        B.ball(
          x + Math.cos(a) * f - Math.sin(a) * s,
          h + 0.048,
          z + Math.sin(a) * f + Math.cos(a) * s,
          r * 0.94,
          0.08 + rnd() * 0.16,
          r,
          tint(c, 0.87 + rnd() * 0.28),
          91,
          6,
          4,
        )
      }
    }
  }
  Object.assign(Campus, { relief, entrance, grandstand, clock, bench, arch, hipped, hedge })
})()
