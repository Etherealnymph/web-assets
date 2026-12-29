/* 成都 · 沙河。主楼沿一条偏东的中轴，欣苑在街对面。 */
;(() => {
  const { bay, PI, facade, stadium, tint } = Campus
  const ash = 0xe6dfcd,
    cream = 0xf8f3de,
    base = 0xaca793,
    teal = 0x235359
  // Low masses of flowers framing the campus photo spots, leaving the doors clear.
  function flowers(ctx, b, u, v, w, color) {
    b.hedge(u, v, w, 1.266, 0.31, 0x527431)
    for (let j = 0; j < Math.ceil(w * 7); j++) {
      const x = u + (ctx.rnd() - 0.5) * (w - 0.11),
        z = v + (ctx.rnd() - 0.5) * 1.21
      const y = 0.673 + ctx.rnd() * 0.195
      ctx.B.ball(
        ...b.xyz(x, y, z),
        0.214,
        0.128,
        0.197,
        tint(color, 0.83 + 0.27 * ctx.rnd()),
        1,
        5,
        3,
      )
    }
  }
  // The return edge of each cornice, rather than every window, carries
  // a warm strip. The wash on the masonry is evaluated in facade coordinates
  // only for this campus. No extra shadow pass or per-window lights.
  Campus.facadeLighting = `
  if (wPos.y < 25.7 && wPos.x > -43. && wPos.x < 197. && wPos.z > 145. && wPos.z < 298.) {
    float h=wPos.y;
    vec2 axis=vec2(.944738,-.327824);
    vec2 normal=vec2(-axis.y,axis.x);
    vec2 mainOffset=wPos.xz-vec2(75.,202.);
    float u=abs(dot(mainOffset,axis));
    float v=dot(mainOffset,normal);
    float on=night+.31*late;
    float faces=.36+.64*clamp(dot(N.xz,normal),0.,1.);
    vec3 amber=vec3(1.,.676,.296);
    vec3 white=vec3(.836,.872,.82);
    float stone=(1.-glass)*(1.-.72*metal);
    if (u<91.7 && v> -2.27 && v<7.5 && h>.26 && h<23.81) {
      float wing=step(30.33,u);
      float portico=1.-step(17.29,u);
      float width=mix(4.074,4.286,portico);
      float phase=mix(17.63,0.,portico);
      float offset=abs(mod(u-phase+.5*width,width)-width*.5);
      float top=mix(23.43,18.05,wing);
      float bottom=mix(5.22,7.04,portico);
      float a=clamp((h-bottom)/(top-bottom),0.,1.);
      float highlight=1.-smoothstep(.26,1.65-.59*a,offset);
      float wash=(.087+.311*highlight+.267*highlight*pow(a,4.))*(1.-wing*.25);
      float under=1.-smoothstep(.0,2.74,abs(h-top));
      float sill=1.-smoothstep(0.,1.01,abs(h-bottom));
      float pool=.34*(1.-smoothstep(.06,1.46,offset))*(1.-smoothstep(.49,3.67,abs(h-4.835)));
      vec3 light=white*wash*smoothstep(bottom-.3,bottom+.46,h);
      light+=amber*(.36*under+.385*sill+pool+.136*(1.-a));
      if(v>3. && u<20.8) light=amber*(.31+.367*sill);
      c+=on*stone*col*light*faces;
    }
    vec2 gateOffset=wPos.xz-vec2(103.,276.);
    float gateX=dot(gateOffset,axis), gateZ=dot(gateOffset,normal);
    if(gateZ> -7.1 && gateZ<7.6 && abs(gateX)<29.8 && h<7.3) {
      // Graze the gate piers from above. The low name wall has five
      // warm uplights and a narrow shadow line along its coping.
      float cone=abs(mod(gateX+21.63+1.417,2.834)-1.417);
      float pool=1.-smoothstep(.13,.41+h*.56,cone);
      float edge=1.-smoothstep(.0,1.43,abs(h-6.5));
      float wall=step(.57,gateZ)*step(gateX,-14.41)*step(h,3.47);
      float sandstone=mix(.042+.24*edge,.092+.4*pool,wall);
      c+=amber*on*stone*col*sandstone*smoothstep(.06,.56,h);
    }
    if(tag==128.) c=mix(c,vec3(1.16,.859,.41),on);
  }`
  const strip = 128
  function threshold(b) {
    // A pair of retracted folding gates leaves a clear centre aisle.
    const silver = 0xb0aca1
    for (const s of [-1, 1]) {
      const x = s * 7.95
      b.box(s * 11, 6.594, 2.744, 7.42, 0.098, 0.109, cream, strip)
      for (const u of [8, 14]) {
        b.box(s * u, 6.64, 0.918, 1.273, 0.087, 4.221, cream, strip)
        b.box(s * u, 6.661, 3.076, 1.332, 0.099, 0.093, cream, strip)
      }
      b.box(s * 15.4, 4.16, 1.294, 8.316, 0.103, 0.097, cream, strip)
      const offset = (u) => s * (6.149 + u * 0.202)
      for (let i = 0; i < 6; i++) {
        const a = offset(i),
          q = offset(i + 1)
        b.box(a, 0.933, 0.317, 0.056, 1.594, 0.278, silver, 26)
        b.box(a, 0.974, 0.508, 0.033, 1.493, 0.035, cream, 26)
        for (let j = 0; j < 3; j++) {
          const y = 0.224 + 0.451 * j
          b.rod([a, y, 0.486], [q, y + 0.454, 0.486], 0.024, silver, 26, 5)
          b.rod([a, y + 0.453, 0.442], [q, y, 0.442], 0.024, silver, 26, 5)
        }
      }
      b.box(s * 6.044, 0.932, 0.389, 0.299, 1.608, 0.453, 0x484945, 26)
      b.box(s * 6.044, 1.527, 0.628, 0.226, 0.126, 0.036, 0xf49234, 98)
      b.fill(s * 6.677, 0.392, 1.456, 0.477, 'building', 0.055)
      b.box(x, 4.342, 1.229, 1.18, 0.204, 3.109, ash)
      b.box(s * 11.02, 6.799, 0.912, 6.724, 0.163, 3.69, ash)
      b.box(s * 11.02, 6.844, 2.799, 6.841, 0.079, 0.117, cream, strip)
    }
    for (let j = -2; j <= 2; j++) {
      const x = -21.63 + j * 2.834
      b.box(x, 0.422, 3.225, 0.362, 0.18, 0.259, 0x555048, 26)
      b.box(x, 0.513, 3.225, 0.332, 0.022, 0.207, cream, strip)
    }
    b.box(-21.63, 3.444, 2.024, 14.554, 0.143, 1.723, cream)
    // Stone balls, the existing hatched box and the pedestrian stripes
    // carry separate heights to keep the shallow view free of flicker.
    for (let i = -10; i <= 10; i++) b.plane(i * 1.26, 0.154, 8.831, 0.544, 3.47, 0xede3cd, 16)
  }

  function gate(ctx) {
    const { B } = ctx,
      b = bay(ctx, 103, 276, -0.334)
    b.plaza(0, -2, 58, 21, 0xbab4a5)
    threshold(b)
    // Cross-hatched zone between the two gate piers.
    for (const q of [-1, 1]) {
      b.plane(q * 7.14, 0.129, 1.85, 0.155, 9.98, 0xf1bf38)
      b.plane(0, 0.133, 1.85 + q * 4.91, 14.43, 0.154, 0xf1bf38)
      for (let k = -4; k <= 4; k++) {
        const u = k * 2.534,
          lo = Math.max(-7.11, u - 4.91),
          hi = Math.min(7.11, u + 4.91)
        const x = (lo + hi) * 0.5
        b.plane(
          x,
          0.126 + 0.003 * q,
          1.85 + q * (x - u),
          (hi - lo) * 1.414,
          0.122,
          0xf1bf38,
          16,
          (q * PI) / 4,
        )
      }
    }
    const stone = 0xd4cdbb
    for (let s of [-1, 1]) {
      b.block(s * 15.4, -2.9, 6.7, 6.2, 0, 3.9, ash, 104, 1, 1.9)
      b.box(s * 15.4, 4.01, -2.8, 8.24, 0.38, 8.2, cream)
      for (let j of [-1, 1]) {
        const x = s * (11 + 3 * j)
        b.box(x, 3.21, 0.86, 1.1, 6.5, 3.72, ash)
        b.fill(x, 0.86, 1.15, 3.75)
        b.box(x, 6.49, 1.06, 1.29, 0.3, 4.24, cream)
        b.box(x, 0.43, 0.86, 1.25, 0.9, 3.78, base)
      }
      b.box(s * 11, 6.29, 0.85, 7.22, 0.79, 3.71, ash)
      b.box(s * 11, 5.87, 1, 5.37, 0.103, 0.36, 0xffefd2, 98)
      b.lamp(s * 23, -2)
      b.lamp(s * 6, -16)
      for (let t = 0; t < 6; t++) {
        let u = s * (5.6 + t * 1.75)
        B.ball(...b.xyz(u, 0.54, 6.6), 0.34, 0.35, 0.34, 0xaaa695, 14, 10, 6)
        b.col(u, 6.6, 0, 0.25, 0.34, base)
        b.fill(u, 6.6, 0.55, 0.55)
      }
    }
    b.box(-21.63, 1.73, 2, 14.4, 3.4, 1.59, stone)
    b.box(-21.63, 0.3, 2, 15.61, 0.63, 2.36, base)
    b.fill(-21.63, 2, 14.6, 1.78)
    b.sign('电子科技大学', -21.63, 2.07, 2.82, 11.84, 1.79, '#242622')
    b.sign(
      'UNIVERSITY OF ELECTRONIC SCIENCE AND TECHNOLOGY OF CHINA',
      -21.63,
      0.893,
      2.814,
      11.69,
      0.357,
      '#454033',
      '',
      0,
      'sans',
    )
    b.way(22.3, 3.64, '沙河校区', '南 门', 4.82)
    for (let s of [-1, 1]) {
      b.hedge(s * 20, -18, 14, 3.5, 0.77)
      b.hedge(s * 18, -41, 13.6, 3.2, 0.94, 0x829044)
      for (let v of [-29, -51]) b.seat(s * 16, v, (s * PI) / 2)
    }
  }
  function frontSteps({ B, F }, b) {
    const stone = 0xd3c4a5,
      oak = 0x5c3624,
      ochre = 0x987958,
      dark = 0x28292d
    const course = 0.112,
      pitch = 0.447,
      start = 6.59,
      steps = 6,
      top = steps * course + 0.119
    b.box(0, top * 0.5, 3.24, 40.284, top, 6.72, 0xb5a08b, 14)
    for (let i = 0; i < steps; i++) {
      const v = start + (i + 0.5) * pitch,
        h = top - (i + 1) * course,
        span = 40.286 + i * 0.31
      b.box(0, h * 0.5, v, span, h, pitch + 0.003, 0xb9967e, 14)
      b.box(0, h - 0.022, v + 0.22, span, 0.047, 0.068, 0xd1b59a, 14)
    }
    // Follow the tread envelope continuously, independently of the frame rate.
    const co = Math.cos(0.334),
      sn = Math.sin(0.334)
    F.pathY.push((x, z) => {
      if (Math.abs(x - 75) > 25 || Math.abs(z - 202) > 17) return null
      const u = (x - 75) * co - (z - 202) * sn,
        v = (x - 75) * sn + (z - 202) * co
      if (v < 0 || v > start + steps * pitch + 0.22) return null
      const slope = Math.max(0, (v - start + 0.172) / pitch)
      const edge = Math.min(
        1,
        Math.max(0, (20.47 + Math.min(5, slope) * 0.154 - Math.abs(u)) / 0.83),
      )
      return edge > 0 ? 0.08 + edge * Math.max(0, top - 0.08 - course * slope) : null
    })
    b.box(0, 3.08, 0.676, 35.471, 4.826, 0.234, 0x95866f, 14)
    b.box(0, 1.11, 0.819, 35.53, 1.308, 0.158, 0x56564d, 14)
    // The wide, shallow arch over the middle door spans the axial aisle.
    b.box(0, 2.44, 0.902, 5.903, 3.592, 0.226, dark, 31)
    for (let i = 0; i < 14; i++) {
      const p = (j, r) =>
        b.xyz(
          (2.94 + r) * Math.cos((PI * j) / 14),
          4.203 + (0.736 + r) * Math.sin((PI * j) / 14),
          1.033,
        )
      B.tri(b.xyz(0, 4.183, 1.029), p(i, 0), p(i + 1, 0), dark, 31)
      B.quad(p(i, 0), p(i, 0.197), p(i + 1, 0.197), p(i + 1, 0), stone, 14)
    }
    for (let i = 0; i < 6; i++) {
      const u = (i - 2.5) * 0.943
      b.box(u, 2.469, 1.082, 0.931, 3.356, 0.105, oak, 14)
      b.box(u, 2.978, 1.15, 0.759, 2.128, 0.055, 0x31454e, 31)
      b.box(u, 1.421, 1.143, 0.707, 0.747, 0.051, 0x452f26, 14)
      b.box(u, 2.294, 1.201, 0.78, 0.074, 0.084, ochre)
      b.box(u + (i % 2 ? -0.308 : 0.308), 1.912, 1.254, 0.039, 0.614, 0.084, 0xd8b677, 26)
    }
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const u = sign * (6.49 + 4.297 * j)
        b.archway(u, 1.026, 0.788, 2.348, 4.176, oak, 0x352b24)
        b.box(u, 2.309, 1.197, 2.226, 3.014, 0.114, oak, 14)
        for (let k = 0; k < 3; k++)
          for (const t of [-1, 1])
            b.box(u + 0.517 * t, 1.443 + 0.893 * k, 1.268, 0.844, 0.624, 0.047, 0x392d2b, 31)
      }
      for (const d of [3.115, 9.36, 17.261, 18.448]) {
        const u = d * sign,
          v = 5.782
        b.fill(u, v, 0.936, 0.992)
        b.box(u, 0.954, v, 1.036, 0.351, 1.136, base, 14)
        b.col(u, v, 1.056, 1.334, 0.539, stone, 14, 0.384)
        b.col(u, v, 1.293, 4.886, 0.376, stone, 14, 0.323, 12)
        b.col(u, v, 4.831, 5.132, 0.333, stone, 14, 0.517)
        b.box(u, 5.159, v, 1.159, 0.212, 1.218, 0xd7ccaf, 14)
      }
      for (const v of [1.733, 3.411]) b.col(sign * 18.448, v, top, 5.237, 0.363, stone, 14, 0.328)
      b.fill(18.448 * sign, 2.547, 0.729, 2.171)
    }
    b.box(0, 5.293, 3.448, 40.129, 0.187, 6.975, 0xb69d7a, 14)
    b.box(0, 5.541, 3.461, 40.805, 0.328, 7.293, 0x927b64, 14)
    b.box(0, 6.263, 3.541, 40.412, 1.198, 7.019, stone, 14)
    b.box(0, 6.871, 3.471, 40.89, 0.136, 7.404, 0xb5a78b, 14)
    b.box(0, 7.003, 3.495, 41.201, 0.147, 7.719, stone, 14)
    for (let j = -2; j <= 2; j++) {
      b.box(j * 6.41, 5.131, 3.863, 1.292, 0.121, 0.462, 0xffe8ba, 98)
      b.box(j * 6.41, 5.128, 4.131, 1.39, 0.122, 0.106, 0x746047, 14)
    }
  }
  function mainPhoto(ctx, b) {
    // A freestanding installation faces the arrival plaza, behind the door approach.
    const v = 36.047
    b.box(0, 0.244, v, 7.225, 0.273, 0.794, 0x193568, 26)
    b.fill(0, v, 7.312, 0.862)
    b.sign('电子科技大学', 0, 0.244, v + 0.426, 2.415, 0.168, '#e2eaf3')
    for (const [j, ch] of Array.from('我爱成电').entries()) {
      const u = (j - 1.5) * 1.536
      b.box(u, 0.881, v, 0.127, 0.945, 0.159, 0x484f5d, 26)
      b.sign(ch, u + 0.033, 0.89, v + 0.151, 1.451, 1.228, '#142e60', '', 0, 'sans')
      b.sign(ch, u, 0.939, v + 0.194, 1.451, 1.228, j === 1 ? '#f28726' : '#224990', '', 0, 'sans')
    }
    for (const s of [-1, 1]) {
      flowers(ctx, b, s * 20.619, 10.074, 5.439, 0xd6492d)
      b.hedge(s * 24.74, 7.221, 4.509, 2.196, 0.676)
    }
  }
  function main(ctx) {
    const { B, F } = ctx,
      b = bay(ctx, 75, 202, -0.334)
    b.plaza(0, 17, 78, 33, 0xc9c2ae)
    b.block(0, -10, 60.6, 20, 0, 22.95, ash, 101, 5, 3.98)
    b.block(0, -25, 22, 12, 0, 9.45, ash, 100, 2)
    b.cornice(0, 22.93, -10, 60.7, 20)
    b.box(0, 24.25, -10, 27, 1.43, 15.7, ash)
    b.cornice(0, 24.97, -10, 26.98, 15.7)
    // The recessed middle of the facade is eight bays wide. The first
    // storey sits under a much deeper stone canopy than the two flanking wings.
    const pale = 0xf1ede0,
      relief = 0xd9d0bb,
      glass = 0x3c545d,
      sill = 0xc8c0aa
    b.box(0, 11.55, 0.196, 60.56, 22.982, 0.521, pale)
    b.box(0, 12.8, 0.462, 34.42, 20.326, 0.145, 0xe0d9c9)
    for (const s of [-1, 1]) {
      b.box(23.733 * s, 11.56, 0.791, 13.192, 22.89, 1.12, pale)
      b.fill(23.733 * s, 0.773, 13.185, 1.144)
      b.box(23.74 * s, 2.47, 1.382, 13.191, 4.96, 0.191, relief, 14)
      for (const [y, h, v] of [
        [0.41, 0.71, 1.53],
        [4.97, 0.37, 1.51],
        [5.21, 0.164, 1.641],
      ])
        b.box(23.79 * s, y, v, 13.168, h, 0.464, sill)
      for (let k = 0; k < 3; k++) {
        const u = s * (19.69 + k * 4.074)
        for (let f = 0; f < 5; f++) {
          if (!f && !k) continue
          const y = 1.374 + f * 4.572
          b.panes(u, 1.522, y, 1.842, 2.374, 3, 3, glass, cream)
          b.box(u, y - 0.14, 1.679, 2.296, 0.232, 0.647, sill)
          if (!f) continue
          b.box(u, y + 2.505, 1.683, 2.293, 0.304, 0.651, sill)
          for (const t of [-1, 1])
            b.box(u + t * 0.746, y - 0.436, 1.666, 0.231, 0.353, 0.23, relief)
        }
      }
    }
    for (let j = 0; j < 8; j++) {
      const u = (j - 3.5) * 4.286
      for (let f = 0; f < 3; f++) {
        const y = 5.957 + f * 4.433
        b.panes(u, 0.637, y, 1.689, 2.364, 3, 3, glass, pale)
        b.box(u, y - 0.102, 0.79, 1.957, 0.2, 0.422, sill)
        b.box(u, y + 3.113, 0.644, 0.807, 0.287, 0.275, relief, 14)
        for (const s of [-1, 1]) b.box(u + s * 0.286, y + 3.353, 0.712, 0.165, 0.354, 0.156, relief)
      }
      b.archway(u, 0.607, 19.249, 1.721, 2.84, cream, 0x405661)
      b.box(u, 19.126, 0.758, 1.995, 0.179, 0.372, relief)
    }
    for (let j = -3; j <= 3; j++) {
      const u = j * 4.286
      b.col(u, 1.356, 6.778, 21.869, 0.663, relief, 14, 0.561, 14)
      for (let k = -3; k <= 3; k++) {
        const a = k * 0.354
        b.rod(
          [u + Math.sin(a) * 0.653, 6.883, 1.356 + Math.cos(a) * 0.653],
          [u + Math.sin(a) * 0.558, 21.845, 1.356 + Math.cos(a) * 0.558],
          0.047,
          pale,
          14,
          5,
        )
      }
      b.col(u, 1.356, 21.685, 22.159, 0.581, pale, 14, 0.79)
      b.box(u, 22.29, 1.347, 1.804, 0.275, 1.869, sill)
      b.box(u, 22.553, 1.299, 1.922, 0.252, 2.053, relief)
      for (const s of [-1, 1])
        b.rod([u + s * 0.652, 22.141, 1.591], [u + s * 0.652, 22.141, 2.197], 0.267, cream, 14, 10)
    }
    b.box(0, 22.86, 1.076, 60.864, 0.49, 2.79, pale)
    b.box(0, 23.26, 1.076, 61.343, 0.303, 3.176, sill)
    b.box(0, 23.577, 1.076, 61.841, 0.337, 3.628, pale)
    b.box(0, 23.726, 2.918, 61.769, 0.132, 0.126, cream, strip)
    b.box(0, 6.972, 7.38, 41.224, 0.149, 0.134, cream, strip)
    for (let s of [-1, 1]) {
      b.box(23.714 * s, 5.252, 1.9, 13.135, 0.106, 0.085, cream, strip)
      b.box(61.281 * s, 18.14, -1.12, 61.694, 0.123, 0.162, cream, strip)
      b.box(61.284 * s, 4.854, -0.592, 62.496, 0.103, 0.099, cream, strip)
    }
    frontSteps(ctx, b)
    mainPhoto(ctx, b)
    for (let u of [-31, 31]) {
      b.hedge(u, 21, 5, 2.2, 0.81)
      b.seat(u, 18)
    }
    for (let s of [-1, 1]) {
      b.block(s * 61.75, -9, 62.5, 14.8, 0, 17.84, ash, 100, 4, 3.85)
      b.cornice(s * 61.75, 17.84, -9, 62.5, 14.8)
      b.block(s * 99, -36.8, 16.8, 83, 0, 17.84, ash, 100, 4, 3.7)
      b.cornice(s * 99, 17.84, -36.8, 16.8, 83)
      for (let z of [-73.7, 1]) {
        b.block(s * 104, z, 28, 13.8, 0, 18.84, ash, 100, 4, 3.6)
        b.cornice(s * 104, 18.83, z, 28, 13.8)
        b.doors(s * 104, z + 7.12, '', 7.2, ash, 4.3)
      }
      for (let y of [0.71, 4.35, 8.86, 13.36]) {
        b.box(s * 61.75, y, -1.42, 62.5, 0.26, 0.71, cream)
        b.box(s * 88.8, y, -40.69, 0.37, 0.21, 52, cream)
      }
      // Limestone surrounds and split lights continue into both lower side wings.
      B.layer('solid', 452)
      b.box(s * 61.5, 9.025, -1.442, 62.48, 17.83, 0.428, 0xece5d5)
      for (let i = 0; i < 15; i++) {
        const ux = s * (32.519 + i * 4.07)
        for (let j = 0; j < 4; j++) {
          const y = 1.497 + 4.198 * j
          b.panes(ux, -1.157, y, 1.927, 2.315, 3, 2, glass, pale)
          b.box(ux, y - 0.13, -1.106, 2.269, 0.211, 0.639, relief)
          if (j > 0) b.box(ux, y + 2.444, -1.126, 2.289, 0.205, 0.589, sill)
        }
      }
      for (let k = 0; k < 14; k++)
        b.box(s * (34.542 + 4.07 * k), 11.298, -1.134, 0.46, 13.125, 0.408, pale)
      b.box(s * 61.41, 4.562, -1.063, 62.485, 0.33, 0.72, sill)
      b.box(s * 61.41, 4.843, -0.985, 62.596, 0.224, 0.711, pale)
      for (let k = 0; k <= 15; k++) {
        b.box(s * (30.486 + 4.064 * k), 18.912, -1.964, 0.553, 0.829, 0.573, pale)
        for (let j = 1; j < 5 && k < 15; j++)
          b.col(
            s * (30.486 + 4.064 * k + 0.816 * j),
            -1.964,
            18.457,
            19.257,
            0.113,
            pale,
            1,
            0.09,
            6,
          )
      }
      b.box(s * 61.044, 19.323, -1.963, 61.883, 0.167, 0.729, sill)
      B.layer()
      b.hedge(34 * s, 8.33, 11, 2.07, 0.72, 0x517639)
      b.lamp(26.5 * s, 13, 5.3)
    }
    Campus.shaheTwins.garden(ctx, b)
  }
  function readingCourt(ctx, b) {
    const { B, site } = ctx
    const timber = 0x855737,
      grey = 0x998f7e,
      bronze = 0x425656
    // The first-floor reading room looks into the garden, inside the U.
    const back = bay(ctx, ...b.point(0, -27.64), PI - 1.907)
    back.panes(0, 0, 0.52, 41.8, 3.51, 18, 1, 0x37595b, 0x83877a)
    back.box(0, 4.53, 0.71, 43, 0.413, 2.348, ash)
    for (let j = -4; j < 5; j++) {
      if (!j) continue
      let u = j * 5.04
      back.col(u, 1.56, 0, 4.39, 0.185, cream)
      back.fill(u, 1.56, 0.414, 0.414)
      back.box(u, 4.28, 0.699, 0.748, 0.104, 0.263, 0xffebc7, 98)
    }
    b.plane(0, 0.125, -29.72, 46.9, 3.87, 0xc9bfae)
    b.plane(0, 0.132, -39.27, 4.76, 15.28, 0xc1b6a1)
    b.plane(0, 0.134, -47.88, 46.96, 2.17, 0xc8b8a3)
    b.fill(0, -39.27, 4.76, 15.28, 'paved')
    // Leave the central walk, both side aisles and a view out to the west.
    const seats = []
    for (let s of [-1, 1]) {
      const u = s * 11.73,
        v = -39.24
      b.plane(u, 0.127, v, 18.93, 3.27, 0xcbbfaa)
      b.plane(u, 0.131, v, 12.26, 9.16, 0xcca57d, 23)
      b.fill(u, v, 12.26, 9.16, 'paved')
      b.plane(s * 21.98, 0.129, v, 2.49, 15.89, 0xc3b8a2)
      for (let j of [-1, 1]) {
        b.hedge(u + j * 3.317, v + 6.212, 5.43, 1.589, 0.51, 0x507534)
        b.hedge(u + j * 3.23, v - 5.979, 5.37, 1.564, 0.437, 0x527641)
        const x = u + j * 3.266
        for (let t of [-1, 1]) b.seat(x, v + t * 1.267, t > 0 ? PI : 0)
        b.box(x, 0.851, v, 2.534, 0.115, 0.997, 0xa66e45, 23)
        b.fill(x, v, 2.54, 0.989)
        for (let t of [-1, 1]) {
          b.box(x + t * 0.946, 0.439, v, 0.168, 0.858, 0.803, bronze, 26)
          b.box(x + t * 0.126, 0.931, v, 0.245, 0.04, 0.328, cream, 1, 0.05)
          for (let k = 0; k < 8; k++)
            b.box(
              x + t * 0.126,
              0.954,
              v - 0.106 + 0.029 * k,
              0.183,
              0.004,
              0.008,
              0x8a7c68,
              1,
              0.05,
            )
        }
        b.col(x + 0.862, v - 0.177, 0.903, 1.189, 0.068, 0x5d8e91, 26, 0.062, 9)
        b.col(x + 0.862, v - 0.177, 1.19, 1.223, 0.069, 0xd2d0bf, 26)
        const p = b.point(x, v + (s === 1 ? -1.247 : 1.247))
        seats.push([...p, ...b.point(x, v)])
      }
      b.lamp(s * 4.57, -31.61, 3.82)
      b.lamp(s * 19.46, -46.33, 3.82)
      // The shaded tables are tucked against the sides of the court.
      for (let t of [-1, 1]) {
        const z = v + t * 3.061
        b.box(u, 3.474, z, 12.274, 0.278, 0.238, timber, 23)
        for (const q of [-5.11, 0, 5.11]) {
          b.box(u + q, 1.73, z, 0.225, 3.47, 0.235, 0x75513c, 23)
          b.box(u + q, 0.34, z, 0.346, 0.57, 0.346, grey, 14)
          b.fill(u + q, z, 0.36, 0.36)
          for (const f of [-1, 1])
            b.rod([u + q, 2.53, z], [u + q + 0.754 * f, 3.44, z], 0.079, timber, 23, 5)
        }
      }
      for (let j = -12; j <= 12; j++)
        b.box(u + j * 0.491, 3.686, v, 0.155, 0.258, 7.697, 0xa7714a, 23)
      for (let j = -6; j <= 6; j++) {
        B.ball(
          ...b.xyz(u + 0.94 * j, 3.938, v + Math.sin(j) * 0.528 + 2.99),
          1.39,
          0.358,
          1.213,
          0x688346,
          91,
          7,
          4,
        )
      }
    }
    site.readingGarden = {
      seats,
      station: site.chapters.length + site.places.findIndex((p) => p[0] === '馆后花园'),
    }
    back.doors(0, 0.196, '图书馆　后门', 6.491, ash, 3.117)
    const rear = site.rooms.find((r) => r[1] === '沙河图书馆').slice()
    rear[0] = site.readingGarden.station
    rear.splice(2, 3, ...back.point(0, 0.196), PI - 1.907)
    site.entryOptions = site.entryOptions.concat([rear])
    back.way(3.598, 14.94, '户外阅览区', '沙河图书馆', 3.054)
    back.sign('户外阅览区', 3.598, 2.328, 14.832, 2.27, 0.398, '#fff4d9', '', PI)
    back.sign('沙河图书馆', 3.598, 1.891, 14.832, 1.483, 0.241, '#fff4d9', '', PI)
    // A natural stone in the planting next to the curtain wall.
    b.hedge(-13.01, 9.68, 6.64, 2.889, 0.346, 0x496537)
    B.ball(...b.xyz(-12.243, 1.047, 10.274), 1.554, 1.391, 0.922, 0x817f70, 14, 7, 5)
    B.ball(...b.xyz(-13.381, 0.844, 10.154), 1.351, 0.937, 0.711, 0x928d7a, 14, 7, 5)
    for (const [i, char] of Array.from('瀚思楼').entries())
      b.sign(
        char,
        -12.192 + 0.097 * i,
        1.865 - 0.423 * i,
        11.158 - Math.max(0, 1 - i) * 0.098,
        0.403,
        0.437,
        '#762f1b',
      )
  }
  function library(ctx) {
    const b = bay(ctx, -99, 223, -1.907)
    b.plaza(0, 13, 48, 26)
    b.block(0, -15, 52, 25, 0, 17.8, 0xe8ddca, 104, 4, 3.1)
    // The three parts of the blue curtain wall are angled toward the entrance.
    const wall = [
      [-18.23, -2.17],
      [-6.07, -1.42],
      [6.07, -1.42],
      [18.23, -2.17],
    ]
    for (let i = 1; i < wall.length; i++) {
      const [x, z] = wall[i - 1],
        [u, v] = wall[i]
      ctx.B.quad(
        b.xyz(x, 0.58, z),
        b.xyz(u, 0.58, v),
        b.xyz(u, 16.883, v),
        b.xyz(x, 16.883, z),
        0x64b4c7,
        120,
        8,
        8,
      )
      for (let j = 0; j < 2; j++) {
        const X = x + ((u - x) * j) / 2,
          Z = z + ((v - z) * j) / 2
        b.box(X, 8.655, Z + 0.097, 0.197, 16.715, 0.28, 0xabb9b9, 26)
      }
      b.rod([x, 16.978, z], [u, 16.978, v], 0.163, cream, 26)
    }
    // Pairs of open awning windows interrupt the folded glass face.
    for (let i = 1; i < wall.length; i++) {
      const [u, v] = wall[i - 1],
        [u1, v1] = wall[i],
        f = (t) => v + (v1 - v) * t
      for (const j of [1, 4])
        for (const y of [10.211, 14.219]) {
          if (i === 2 && j === 1 && y < 11) continue
          const t0 = (j + 0.29) / 6,
            t1 = t0 + 0.096
          const a = u + (u1 - u) * t0,
            d = u + (u1 - u) * t1
          ctx.B.quad(
            b.xyz(a, y - 0.706, f(t0) + 0.481),
            b.xyz(d, y - 0.706, f(t1) + 0.481),
            b.xyz(d, y, f(t1) + 0.116),
            b.xyz(a, y, f(t0) + 0.116),
            0x3f565b,
            31,
          )
          b.rod([a, y - 0.709, f(t0) + 0.481], [d, y - 0.709, f(t1) + 0.481], 0.032, 0x2a353b)
        }
    }
    b.doors(0, -1.16, '', 26.84, 0xc0cacb, 4.421, {
      depth: 3.421,
      width: 32.1,
      steps: 5,
      stone: 0x9e7061,
      edge: 0xc8977a,
      frame: 0xb7c1c1,
      glass: 0x739399,
      door: 0x253137,
    })
    for (let j = -3.5; j <= 3.5; j++) {
      const x = j * 3.27
      b.box(x, 2.585, 1.035, 0.592, 3.628, 0.863, 0xc4c6c2, 26)
      b.box(x, 0.988, 1.035, 0.629, 0.391, 0.894, 0x736862, 14)
      for (let y of [1.612, 2.442, 3.272, 4.102])
        b.box(x, y, 1.035, 0.607, 0.026, 0.884, 0x666962, 26)
      b.fill(x, 1.035, 0.613, 0.885)
    }
    b.box(0, 4.471, 0.617, 34.619, 0.37, 4.115, 0xb6b4ac, 26)
    for (let j = -5; j <= 5; j++) b.box(j * 3.062, 4.267, 1.857, 0.671, 0.055, 0.251, 0xffe6ae, 98)
    b.box(0, 4.964, 2.674, 34.692, 1.389, 0.238, 0xe4e1db, 26)
    for (let i = -10; i <= 10; i++) b.box(i * 1.625, 4.964, 2.796, 0.019, 1.36, 0.017, 0x989691, 26)
    b.box(0, 5.676, 2.653, 34.739, 0.096, 0.372, 0xc8cccc, 26)
    for (const [name, x, y, w, h] of [
      ['图 书 馆', -2.719, 8.368, 8.742, 1.889],
      ['L I B R A R Y', 5.323, 7.965, 6.353, 0.918],
    ]) {
      b.sign(name, x + 0.057, y - 0.071, -1.014, w, h, '#715527', '', 0, 'sans')
      b.sign(name, x, y, -0.967, w, h, '#ffd263', '', 0, 'sans')
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        for (let offset of [0, 0.63]) {
          b.plane(side * (1.667 + j * 5.215 + offset), 0.131, 15.343, 0.219, 21.886, 0x6c6b61, 14)
        }
      for (const u of [4.27, 9.048, 13.691]) {
        const x = u * side,
          z = 1.487
        b.col(x, z, 0.798, 1.193, 0.236, 0x594237, 14, 0.323)
        b.col(x, z, 1.178, 1.24, 0.353, 0x86644b, 14)
        b.fill(x, z, 0.564, 0.564)
        for (let i = 0; i < 8; i++) {
          const a = 2.399 * i,
            ux = x + Math.sin(a) * 0.379,
            vz = z + Math.cos(a) * 0.309,
            y = 1.714 + 0.31 * Math.cos(i * 2.4)
          b.rod([x, 1.217, z], [ux, y, vz], 0.017, 0x5d7032, 91)
          ctx.B.ball(
            ...b.xyz(ux, y, vz),
            0.223,
            0.178,
            0.206,
            tint(0x597c3c, 0.86 + i * 0.054),
            91,
            6,
            3,
          )
        }
      }
    }
    for (let s of [-1, 1]) {
      b.block(31 * s, -20, 14.86, 55, 0, 18.25, ash, 104, 4, 2.89)
      b.block(22.25 * s, 1, 8.18, 10.6, 0, 18.24, ash, 104, 4, 2.75)
      b.cornice(31 * s, 18.2, -20, 14.86, 55)
      b.cornice(22.25 * s, 18.2, 1, 8.18, 10.6)
      flowers(ctx, b, 8.893 * s, 7.754, 9.997, 0xffc520)
      b.lamp(19 * s, 16)
      b.seat(s * 16, 11)
    }
    readingCourt(ctx, b)
    b.box(-27, 9.13, 7.7, 7.1, 18.33, 0.83, ash)
    for (let [j, char] of Array.from('图书馆').entries())
      b.sign(char, -27, 15.11 - j * 3.46, 8.15, 2.51, 2.67, '#c09531')
  }
  function campusHalls(ctx) {
    const { B } = ctx
    B.layer('solid', 820)
    const med = bay(ctx, 213.99, 19.195, -0.336)
    // The south face follows the long leg of the L, with a shorter wing
    // at the turning. Keep the service yard behind this block intact.
    med.plaza(0, 6.729, 21.261, 12.911, 0xbcb7af, 3.07)
    med.panes(0, 0.242, 0.39, 7.666, 24.14, 4, 6, 0x426578)
    for (let q of [-1, 1]) {
      med.box(q * 4.232, 12.566, 0.402, 0.882, 24.722, 1.518, cream)
      med.fill(q * 4.232, 0.486, 0.912, 1.364)
      med.box(q * 12.731, 8.029, 0.478, 0.872, 16.199, 1.288, ash)
      med.fill(q * 12.731, 0.48, 0.92, 1.349)
      for (let i = 1; i < 6; i++) {
        med.box(q * 12.679, i * 4.151, 0.258, 16.73, 0.252, 0.928, 0xb5ae9e)
        for (const u of [7.631, 17.95]) {
          const y = i * 4.15 + 0.784
          med.box(q * u, y, 0.323, 1.075, 0.809, 0.702, cream)
          med.box(q * u, y, 0.691, 0.844, 0.604, 0.086, 0x84959b, 26)
          for (let k = -1; k <= 1; k++)
            med.box(q * u, y + 0.162 * k, 0.739, 0.82, 0.041, 0.054, 0xe4e8df, 26)
        }
      }
      flowers(ctx, med, 8.935 * q, 5.977, 3.873, q < 0 ? 0xf2be6c : 0xe7aeaa)
      med.seat(8.826 * q, 7.407)
    }
    med.box(0, 25.573, -7.815, 8.129, 1.777, 11.007, 0xd8d1c2)
    med.box(0, 26.508, -7.815, 8.711, 0.193, 11.463, cream)
    med.box(0, 24.985, 0.18, 45.48, 0.657, 1.043, ash)
    med.doors(0, 0.667, '医 学 院', 10.275, 0xe5decf, 4.217)
    med.box(0, 3.306, 1.014, 6.446, 0.739, 0.167, 0x0d625a)
    med.sign('电子科技大学', 0, 3.284, 1.127, 3.078, 0.431, '#fff1c6')
    med.way(-8.816, 10.021, '医学院楼', '教学区  ·  沙河校区')
    const hall = bay(ctx, 231.395, 190.835, 2.819)
    hall.plaza(0, 6.098, 16.833, 11.398, 0xc4bbaf, 3.014)
    hall.panes(0, 0.511, 0.877, 14.213, 11.436, 7, 3, 0x354c53, 0xf0edde)
    for (const s of [-1, 1]) {
      hall.box(s * 7.587, 6.253, 0.91, 1.202, 12.49, 1.819, ash)
      hall.fill(s * 7.587, 0.91, 1.231, 1.873)
      hall.col(s * 4.837, 3.342, 0.459, 4.371, 0.289, cream)
      hall.fill(s * 4.837, 3.342, 0.594, 0.594)
      flowers(ctx, hall, 6.637 * s, 5.862, 3.026, 0xce6f41)
    }
    hall.doors(0, 1.21, '学术报告厅', 9.832, cream, 4.33)
    hall.box(0, 12.672, -8.382, 21.521, 0.443, 19.064, 0x5c6061, 25)
    for (let i = 0; i < 5; i++) hall.box(-13.11 - 8.47 * i, 12.836, 5.745, 0.263, 0.688, 1.542, ash)
    const forum = bay(ctx, 261.745, 175.095, 2.807)
    forum.panes(0, 0.282, 0.489, 39.78, 11.693, 15, 3, 0x52686d, 0xdcd6c6)
    for (let j = -3; j <= 3; j++) {
      forum.box(5.972 * j, 6.346, 0.638, 0.434, 12.393, 0.896, cream)
      forum.fill(5.972 * j, 0.679, 0.541, 1.04)
    }
    forum.box(0, 12.392, 0.561, 42.139, 0.747, 1.873, cream)
    for (let s of [-1, 1])
      forum.box(12.12 * s, 12.989, -18.159, 15.482, 0.944, 25.212, 0x535451, 25)
    B.layer()
  }

  function east(ctx) {
    const { B } = ctx
    const b = bay(ctx, 53, -42, -0.334)
    b.block(-12, -4, 36, 16, 0, 38, 0xcfc6aa, 101, 10, 3.3)
    b.block(-25, 8, 14, 28, 0, 17.2, ash, 104, 4)
    b.block(17, 2, 36, 13, 0, 42.8, 0xdad3bc, 104, 11)
    b.panes(5, 9, 0.46, 7.3, 41.8, 4, 11, 0x284d5a)
    b.box(5, 44.4, 3, 9.5, 3.22, 14.3, ash)
    b.col(5, 3, 45, 52.5, 0.27, 0x8f8b80, 26, 0.115)
    b.doors(4, 9.6, '电子通信大楼', 11.8)
    const i = bay(ctx, 174, -67, -0.334)
    i.panes(2, 10.32, 0.41, 6.54, 15.92, 4, 4, 0x24424b)
    i.doors(0, 10.61, '信息与软件工程学院', 15.62)
    for (let j = -4; j <= 4; j++)
      for (let k = 1; k <= 3; k++)
        if (j) {
          i.box(j * 6.71, k * 4.1 + 0.35, 9.32, 1.23, 0.81, 0.71, 0xd2d2c8)
          i.box(j * 6.71, k * 4.1 + 0.35, 9.69, 0.61, 0.54, 0.08, 0x8d8d84, 26)
        }
    // Keep the surveyed open courtyard. Only the south-west bay curves.
    const balcony = [
      [222.45, 147.28],
      [223.34, 147.72],
      [225.78, 149.73],
      [227.31, 150.61],
      [231.66, 151.83],
      [232.53, 152.25],
    ]
    for (let j = 1; j < balcony.length; j++) {
      const [x, z] = balcony[j - 1],
        [u, v] = balcony[j]
      const pane = (X, y, Z) => [X - 0.528, y, Z + 0.785]
      B.quad(
        pane(x, 0.42, z),
        pane(u, 0.42, v),
        pane(u, 24.55, v),
        pane(x, 24.55, z),
        0x588f9d,
        120,
        Math.ceil(Math.hypot(u - x, v - z) / 1.7),
        6,
      )
      B.col(x - 0.59, z + 0.83, 0, 25.06, 0.146, cream, 26)
    }
    const roof = bay(ctx, 236, 135, -0.332)
    for (const [x, z, n] of [
      [-15, -1, 4],
      [3, 17, 4],
      [26, 9, 5],
    ]) {
      for (let j = 0; j < n; j++) {
        roof.box(x - 4.51 + j * 2.72, 25.427, z, 2.271, 1.186, 3.994, 0xabafac, 26)
        for (let k of [-1, 1])
          roof.col(x - 4.51 + j * 2.72, z + 0.93 * k, 26.04, 26.189, 0.76, 0x464d4c, 26, 0.753, 9)
      }
    }
    const second = bay(ctx, 207.71, 141.98, 1.246)
    second.doors(0, 0, '第二教学楼', 9.1)
    second.plane(0, 0.144, 6.388, 8.04, 12.54, 0xc5bcab)
    i.plane(0, 0.142, 17.54, 8.954, 12.861, 0xc6b9a5)

    bay(ctx, 309, 110, 1.237).way(0, 3.6, '逸夫楼', '学术报告厅  →')
    bay(ctx, -387, 167, 2.65).way(0, -1.6, '欣 苑', '学生生活区')
    Campus.sideGate(ctx, 22.811, -228.656, 0.55, '东门', 11.816, 0.937)
    Campus.sideGate(ctx, 225.529, 232.327, 2.806, '南二门', 11.293, 0.987)
    Campus.bridgeEdges(ctx, [558240058])
    const ramp = bay(ctx, 22.811, -228.656, 0.55)
    ramp.plane(0, 0.137, 6.012, 7.682, 13.774, 0x6a6863, 12)
    ramp.lamp(5.89, 6.179, 5.127)
    const south = bay(ctx, 225.529, 232.327, 2.806)
    for (let j = -4; j <= 4; j++) south.plane(j * 0.728, 0.164, 8.71, 0.364, 1.986, cream)
    stadium(ctx, -199, -69, 0.017, 42.8, 83)
  }
  function sportsHall(ctx) {
    const { B } = ctx,
      b = bay(ctx, -259.7, 65.8, -0.744)
    const metal = 0x818985,
      stucco = 0xd5c4b5
    b.box(0, 6.911, 0, 48.62, 13.88, 62.2, stucco, 14)
    b.fill(0, 0, 48.62, 62.2)
    b.box(0, 10.43, 0, 49.1, 4.72, 62.53, 0xb6b2a1, 14)
    b.box(0, 14.32, 0, 50.12, 1.901, 63.63, ash, 14)
    b.box(0, 15.27, 0, 46.96, 0.21, 60.97, metal, 25)
    for (const q of [-1, 1]) {
      const x = q * 24.469
      b.box(x, 5.74, 0, 0.65, 3.347, 59.02, 0x415258, 31)
      b.box(x, 10.138, 0, 0.474, 1.177, 55.462, 0x293e46, 31)
      for (let j = -6; j <= 6; j++) {
        const z = j * 4.725
        b.box(x, 0.72, z, 0.89, 1.426, 4.748, 0x978371, 14)
        b.box(x, 6.841, z, 0.83, 13.337, 0.51, cream, 14)
        b.box(x, 5.76, z + 2.3, 0.775, 3.37, 0.18, ash, 26)
      }
      for (const z of [-10.86, 10.86]) {
        // Paired fabric canopies over the lateral entrances.
        const start = b.xyz(x, 4.651, z - 4.15),
          end = b.xyz(x, 4.651, z + 4.15)
        const tip = b.xyz(x + q * 6.511, 6.306, z)
        const edge = b.xyz(x + q * 4.93, 3.887, z)
        B.tri(start, tip, edge, cream, 26)
        B.tri(end, edge, tip, 0xfffef4, 26)
        B.tri(start, end, edge, ash, 26)
        b.col(x + q * 6.511, z, 0, 6.373, 0.122, metal, 26, 0.061, 8)
        b.fill(x + q * 6.511, z, 0.292, 0.292)
        b.box(x, 1.889, z, 0.887, 3.796, 5.989, teal, 31)
      }
    }
    // The five-by-four grid is visible in overhead imagery of the roof.
    for (let j = -2; j <= 2; j++)
      for (let i = 0; i < 4; i++) {
        const u = (i - 1.5) * 7.045,
          v = j * 7.095
        b.box(u, 15.606, v, 5.723, 0.493, 5.554, 0x656c65, 26)
        b.roof(u, v, 15.863, 5.61, 5.456, 1.43, 0xa5a99a)
      }
    b.plaza(0, 37.216, 43.7, 12.36)
    b.panes(0, 31.24, 0.29, 36.45, 7.07, 22, 2, 0x344b54, 0xbfb69d)
    for (let i = -4; i <= 4; i++) b.col(i * 4.544, 32.095, 0.15, 7.399, 0.276, cream, 14)
    b.box(0, 7.593, 32.031, 39.12, 0.619, 3.786, ash)
    b.sign('体 育 馆', 0, 10.29, 31.392, 6.32, 1.498, '#41372c')
    for (let j = -8; j <= 8; j++) b.box(j * 2.44, 13.329, 31.456, 2.171, 0.594, 0.224, 0x555a56, 26)
    for (const q of [-1, 1]) {
      b.hedge(q * 17, 36.883, 7.161, 2.12, 0.676)
      b.lamp(q * 18.14, 41.777, 6.18)
    }
    b.stairs(0, 33.6, 21.2, 5)
  }

  // Four open canopies are tagged as building=roof. Preserve the space
  // beneath them and set the columns just in from each surveyed edge.
  function supports({ B, F, db }) {
    for (const [id, kind, , h, , rings] of db.blocks) {
      if (kind !== 'roof' || ![852040270, 780960512, 852040275, 692205985].includes(id)) continue
      const [x, z] = Campus.footprint(rings[0])
      B.layer('solid', 371)
      Campus.edges(rings[0], (a, b, c, s, l, i) => {
        if (id === 692205985 && i % 4 !== 0 && i !== 13) return
        const n = Math.ceil(l / 6.75)
        for (let j = 0; j < n; j++) {
          const u = a + (c * l * j) / n,
            v = b + (s * l * j) / n
          const m = u + (x - u) * 0.076,
            k = v + (z - v) * 0.076
          B.col(m, k, -0.08, h - 0.232, 0.126, 0xa6b2ac, 26, 8)
          B.col(m, k, -0.02, 0.42, 0.174, 0x7b847e, 24, 8)
          B.col(m, k, h - 0.592, h - 0.244, 0.144, 0xd5dcd2, 24, 8, 0.293)
          F.stump(m, k, 0.243)
        }
      })
    }
    B.layer()
  }

  function smallPitches(ctx) {
    const a = -0.327,
      courts = bay(ctx, -161.97, 52.217, a)
    for (let i = 0; i < 4; i++) {
      const [x, z] = courts.point((i - 1.5) * 20.32, 0)
      Campus.football(ctx, x, z, a, 17.13, 38.17, true)
    }
    // Low mesh divides the parallel pitches, with a gap at each end.
    for (let i = -2; i <= 2; i++) {
      const u = i * 20.32
      for (let j = -2; j <= 2; j++) {
        const v = 9.92 * j
        courts.col(u, v, 0, 4.77, 0.068, teal, 26)
        if (Math.abs(j) === 2 && i % 2 === 0) courts.lamp(u, v + Math.sign(j), 7.26)
      }
      ctx.B.quad(
        courts.xyz(u, 0.24, -19.84),
        courts.xyz(u, 0.24, 19.84),
        courts.xyz(u, 4.64, 19.84),
        courts.xyz(u, 4.64, -19.84),
        0x426861,
        116,
        166,
        25,
      )
      courts.fill(u, 0, 0.34, 39.68, 'building', 0.44)
    }
    courts.plane(0, 0.149, -22.99, 81.449, 2.774, 0x477ca7, 33)
    for (const [x, z] of [
      [-173.6, -180.5],
      [-154.3, -163.9],
    ])
      Campus.football(ctx, x, z, 0.748, 16.901, 29.27, true)
  }

  function grandstand(ctx) {
    const { B } = ctx
    const b = bay(ctx, -264.187, -61.093, -PI * 0.5 + 0.008)
    const gray = 0xc5c7b9,
      blue = 0x7298ab
    // The middle bay extends over the seats, with two lower side roofs.
    function barrel(a, u, w, d, base, rise, color) {
      const p = (s, t) => a.xyz(u + s * w * 0.5, base + rise * (1 - t * t), t * d * 0.5)
      for (let j = 0; j < 10; j++) {
        const t = (j - 5) * 0.2,
          q = t + 0.2
        B.quad(p(-1, t), p(-1, q), p(1, q), p(1, t), tint(color, 1 - (j % 2) * 0.025), 26, 1, 1)
        for (let s of [-1, 1]) {
          B.tri(p(s, t), p(s, q), a.xyz(u + s * w * 0.5, base, 0), gray, 26)
        }
      }
      a.box(u, base - 0.197, 0, w, 0.398, d, gray, 26)
      const intervals = Math.round(w / 3.65)
      for (let j = 0; j <= intervals; j++) {
        const x = u + (j / intervals - 0.5) * w
        for (let k = -3; k < 3; k++) {
          const point = (t) => [x, base + 0.065 + rise * (1 - (t * t) / 9), (t * d) / 6]
          a.rod(point(k), point(k + 1), 0.072, gray, 26, 4)
        }
      }
    }
    barrel(b, 0, 39.62, 24.711, 11.177, 2.295, blue)
    for (const s of [-1, 1]) barrel(b, s * 36.34, 33.182, 18.277, 9.395, 1.24, 0xd2d8d5)
    b.fill(0, 0, 104.47, 16.61)
    b.box(0, 3.09, -6.688, 103, 6.32, 3.353, 0xb9ad98, 14)
    for (let j = 0; j < 10; j++) {
      const v = 7.72 - 1.36 * j
      b.box(0, 0.297 + 0.311 * j, v, 103.98, 0.711 + 0.622 * j, 1.377, 0xc3bfb5, 14)
      for (let q = -4; q <= 4; q++) {
        b.box(
          q * 11.461,
          0.937 + 0.618 * j,
          v,
          10.25,
          0.489,
          0.624,
          Math.abs(q) < 2 ? 0x5585a2 : j % 3 === 0 ? 0xdcd8c9 : 0x79a8b5,
          26,
        )
      }
    }
    for (let j = -6; j <= 6; j++) {
      const h = Math.abs(j) < 3 ? 11.075 : 9.287,
        x = j * 8.287
      b.box(x, h / 2, -6.868, 0.75, h, 0.64, cream, 14)
      b.rod([x, 6.15, -6.87], [x, h - 0.173, 6.853], 0.147, cream)
      b.rod([x, h - 0.183, -7.7], [x, h - 0.183, 8.67], 0.111, cream)
    }
    b.box(0, 10.436, 12.197, 39.72, 0.95, 0.293, 0x416371, 26)
    b.sign('电 子 科 技 大 学', 0, 10.439, 12.372, 11.96, 0.914, '#ffffff')
    const hall = bay(ctx, -286.866, -68.118, -PI * 0.5 + 0.0164)
    barrel(hall, 0, 61.37, 18.332, 9.094, 1.787, 0xe4d5ba)
  }

  function poolDeck(ctx) {
    const { B } = ctx
    // The two rectangular outlines in the north-west corner are open-air
    // swimming pools. Leave the service road on their south side walkable.
    const b = bay(ctx, -284.35, -140.54, -0.669)
    b.plaza(-0.25, -0.67, 58.68, 33.8, 0xddcfb7, 2.62)
    b.plaza(-48.13, 7.21, 37.22, 22.152, 0xccc5b2, 2.62)
    for (const [x, z, L, W, lanes] of [
      [0, 0, 50, 22, 8],
      [-48.13, 7.21, 28.4, 14.21, 0],
    ]) {
      B.layer('water')
      B.poly([b.rect(x, z, L, W)], 0.174, lanes ? 0x38aec4 : 0x52867a, 72)
      B.layer()
      b.fill(x, z, L, W, 'water', 0.45)
      for (const s of [-1, 1]) {
        for (const [dist, width, height, color] of [
          [0.12, 0.31, 0.193, cream],
          [0.348, 0.152, 0.163, 0x708785],
          [0.58, 0.288, 0.172, ash],
        ]) {
          b.box(x, height, z + s * (W / 2 + dist), L + dist * 2 + width, 0.075, width, color, 14)
          b.box(x + s * (L / 2 + dist), height, z, width, 0.075, W + dist * 2, color, 14)
        }
        for (const u of [-1, 1]) {
          const t = z + s * (W / 2 + 0.372),
            end = x + u * (L / 2 - 2.71)
          for (const a of [-0.33, 0.33]) {
            const p = end + a
            b.rod([p, 0.11, t], [p, 0.834, t], 0.047, 0xdbded6)
            b.rod([p, 0.834, t], [p, 0.884, t - s * 0.486], 0.047, 0xdbded6)
            b.rod([p, 0.884, t - s * 0.486], [p, 0.118, t - s * 0.663], 0.047, 0xdbded6)
          }
          b.rod(
            [end - 0.33, 0.421, t - s * 0.588],
            [end + 0.33, 0.421, t - s * 0.588],
            0.045,
            cream,
          )
        }
      }
      if (!lanes) continue
      const stripe = W / lanes
      for (let j = 1; j < lanes; j++) {
        const v = z - W / 2 + stripe * j
        for (let k = 0; k < 10; k++) {
          const u = x - L / 2 + k * 5
          const color = k === 0 || k === 9 ? 0xbf3d36 : j >= 3 && j <= 5 ? 0xf1b93e : 0x19709e
          b.rod([u, 0.197, v], [u + 4.466, 0.197, v], 0.052, color, 1, 5)
          b.rod([u + 4.466, 0.197, v], [u + 5, 0.197, v], 0.055, cream, 1, 5)
        }
      }
      for (let j = 0; j < lanes; j++) {
        const v = z - W / 2 + stripe * (j + 0.5)
        for (const s of [-1, 1]) {
          const u = x + s * (L / 2 + 0.413)
          b.box(u, 0.397, v, 0.497, 0.424, 0.469, cream, 14)
          b.box(u, 0.614, v, 0.851, 0.098, 0.733, 0x307799, 33)
          b.fill(u, v, 0.661, 0.66)
        }
      }
    }
    b.block(1, -25.75, 35.87, 10.72, 0, 5.38, 0xc2bba6, 104, 1)
    b.panes(1, -20.14, 0.43, 30.99, 3.3, 19, 1)
    b.box(1, 3.99, -19.312, 37.3, 0.33, 3.03, ash)
    b.roof(1, -25.75, 5.457, 36.93, 11.74, 1.13, 0x898576)
    b.sign('游 泳 池', 1, 4.74, -20.239, 4.997, 0.995, '#1b4053')
    for (let j = -3; j <= 3; j++) b.col(1 + j * 5.74, -18.493, 0.091, 3.97, 0.145, cream)
    for (const q of [-1, 1]) {
      b.lamp(q * 27.72, -14.34, 8.15)
      b.lamp(q * 27.72, 14.34, 8.15)
      b.seat(q * 15.25, -15.51)
    }
  }

  function refectories(ctx) {
    // Two long dining fronts facing the promenade. The west dining room has
    // a roof lantern and paired stairs wrapping the upper-floor landing.
    for (const east of [false, true]) {
      const b = east ? bay(ctx, 64.24, -149.73, -0.3205) : bay(ctx, -17.515, -124.16, -0.335)
      const w = east ? 57.831 : 56.015
      b.plaza(0, 7.58, w + 1.298, 15.11, 0xc9c3b7, 3.52)
      if (!east)
        for (const side of [-1, 1])
          b.panes(23.403 * side, 0.381, 0.54, 9.19, 3.148, 6, 1, 0x425864, 0xb7c6c5)
      for (let y of east ? [0.54, 4.499] : [4.499])
        b.panes(0, 0.381, y, w, 3.148, 34, 1, east ? 0x384e53 : 0x425864, 0xb7c6c5)
      b.box(0, 4.069, 1.17, w + 1.101, 0.75, 2.211, east ? 0xe5d4a0 : cream, 14)
      b.box(0, 8.122, 0.974, w + 0.835, 0.779, 2.35, cream, 14)
      for (let j = -7; j <= 7; j++) {
        if (!east && j === 0) continue
        b.col(j * 3.959, 1.795, 0, 3.919, 0.159, cream, 26)
        b.fill(j * 3.959, 1.795, 0.427, 0.427)
        b.box(j * 3.959, 3.63, 1.042, 0.98, 0.085, 0.352, 0xffedc0, 98)
      }
      if (east) {
        b.doors(0, 1.12, '万 友 餐 厅', 11.4, 0xe2d7b2, 3.67)
        b.box(0, 8.836, -26, 26.36, 1.244, 11.71, 0xa4ac9e, 26)
        b.roof(0, -26, 9.403, 27.64, 12.46, 1.575, 0xe1e3de)
        b.sign('风 华 餐 厅', 0, 7.224, 1.994, 6.8, 1.016, '#ffe3a3', '#9a472f')
        for (let s of [-1, 1]) {
          b.seat(s * 13.6, 8.24, PI)
          b.lamp(s * 20.56, 11.78)
        }
      } else {
        b.sign('美 食 城', 14.62, 4.081, 2.325, 4.717, 0.788, '#992e26')
        for (let j = -1; j <= 1; j++) {
          b.box(7.489 + 4.638 * j, 8.896, -13.494, 3.656, 1.176, 11.693, 0x4c7266, 26)
          b.roof(7.489 + 4.638 * j, -13.494, 9.5, 3.69, 11.905, 0.744, 0x829f91)
        }
        for (const s of [-1, 1]) {
          b.hedge(9.226 * s, 9.791, 7.78, 2.773, 0.471, 0x557c39)
          b.seat(9.266 * s, 12.058)
          const x = s * 18.875
          // Flared handrails on the curving stair.
          const pos = (k, r) => [
            x + s * (r * Math.cos(k * 0.066) - 6.64),
            0.215 + k * 0.186,
            9.947 - r * Math.sin(k * 0.066),
          ]
          for (let k = 0; k <= 21; k++) {
            const [u, y, v] = pos(k, 6.64)
            b.box(u, y * 0.5, v, 2.98, y, 0.64, 0xb0ada3, 14, -s * k * 0.066)
            b.box(u, y + 0.058, v, 3.05, 0.103, 0.594, cream, 14, -s * k * 0.066)
            b.fill(
              u,
              v,
              Math.max(0.55, 2.855 * Math.cos(k * 0.066)),
              Math.max(0.49, 2.784 * Math.sin(k * 0.066)),
            )
            for (const r of [5.258, 8.016]) {
              const [a, h, d] = pos(k, r)
              b.col(a, d, h, h + 1.09, 0.053, cream)
              if (k === 21) continue
              const [t, H, q] = pos(k + 1, r)
              b.rod([a, h + 1.07, d], [t, H + 1.07, q], 0.091, cream)
              b.rod([a, h + 0.534, d], [t, H + 0.534, q], 0.062, cream)
            }
          }
          b.box(s * 12.394, 4.081, 2.448, 5.964, 0.394, 4.828, cream)
        }
        b.box(23.068, 3.071, 12.648, 6.388, 3.68, 0.413, 0x2f3736, 26)
        b.box(23.068, 3.072, 12.885, 6.063, 3.341, 0.106, 0x19426b, 33)
        b.sign('阳光广场', 23.068, 3.454, 12.954, 4.505, 1.031, '#ffe4a0', '', 0, 'sans')
        b.sign(
          '电子科技大学  ·  沙河',
          23.068,
          2.327,
          12.957,
          3.788,
          0.419,
          '#e1eff2',
          '',
          0,
          'sans',
        )
        for (const u of [21.334, 24.802]) b.col(u, 12.56, 0, 1.39, 0.149, teal)
        b.fill(23.068, 12.61, 6.39, 0.521)
      }
    }
  }

  function plant(ctx) {
    Campus.shaheNorth.trees(ctx)
    Campus.shaheTwins.trees(ctx, bay(ctx, 75, 202, -0.334))
    const b = bay(ctx, 75, 202, -0.334)
    for (let s of [-1, 1]) {
      for (let v of [8, 19, 30, 42, 53, 65])
        b.trees(s * (v < 31 ? 41 : 10), v, s * 100, v, 8.1, 11.3, v === 8 ? 3 : 2, 4.5)
      b.trees(s * 8.3, 23, s * 8.3, 64, 8, 10, 2)
      b.trees(s * 81, -21, s * 81, -104, 13, 8.4, 8)
    }
    const river = bay(ctx, 0, 0)
    for (const [x, z, a, v] of [
      [-110, -284, 15, -251],
      [48, -241, 128, -205],
      [-106, -319, 23, -288],
      [65, -270, 143, -229],
    ])
      river.trees(x, z, a, v, 8.61, 12.17, 5, 3.723)
    const l = bay(ctx, -99, 223, -1.907)
    for (let s of [-1, 1]) {
      l.trees(15 * s, 16, 16 * s, 21, 8, 12, 3)
      for (const [u, v, type, h] of [
        [15.72, 9.04, 3, 13.4],
        [5.281, -34.81, 2, 9.15],
        [4.73, -43.867, 0, 10.81],
        [19.82, -34.08, 6, 8.72],
        [18.9, -44.03, 0, 11.18],
      ]) {
        ctx.G.add(...l.point(s * u, v), h, type, 0, true)
      }
    }
  }
  Campus.compose({
    courts: Campus.shaheTwins.courts,
    doorway: Campus.shaheTwins.doorway,
    residences: { [Campus.shaheNorth.id]: Campus.shaheNorth },
    skip: [
      842355642, 558240049, 852040273, 478544386, 692205980, 780896386, 780960508, 780960509,
      780960510, 852040274, 852040279, 701271504, 701271505,
    ],
    // The two pools use detailed water meshes. Clear scrub across their entrance steps.
    skipGround: [285549788, 842355651, 842355656, 842355657, ...Campus.shaheCourts.grounds],
    sightlines: [
      [-191.761, -263.221, 40.8, 4.021, -0.316],
      [88.26, 240.24, 30.57, 24, -0.334],
      [231.385, 184.358, 18.718, 25.78, -0.32],
      [215.55, 25.23, 23, 17.851, -0.336],
      [15, -219, 22, 41, 0.591],
      [222.944, 224.718, 23, 31, -0.332],
      [-172, 81, 13.6, 26, 0.54],
      [-231.16, 96.94, 14.71, 26, -0.744],
      [67.7, -139.37, 14, 27, -0.3205],
      [-16.21, -112.42, 17.334, 29, -0.335],
      [-269.73, -141.68, 12, 31, -0.106],
    ],
    fence: [0xab8f75, 0xf5ecd6, 0x414d52],
    clear: [
      [-268.54, 132.33, 38, 27, -0.338],
      [-184.522, -257.17, 43.06, 35.147, -0.316],
      [103, 286, 77, 49, -0.334],
      [75, 177, 162, 224, -0.334],
      [-202, -71, 153, 178, 0.017],
      [-15.04, -116.89, 57.2, 13.08, -0.335],
      [66.59, -142.66, 58.89, 13.08, -0.3205],
      [-284.35, -140.54, 60, 38, -0.669],
      [-317.6, -105, 36, 19.36, -0.669],
      [-78, 222, 47, 52, -0.334],
      [-136, 236, 47, 22, -1.907],
      [-259.7, 65.8, 54, 66, -0.744],
      [-161.97, 52.217, 83.2, 43.7, -0.327],
      [245, 149, 60, 55],
      [167, -66, 71, 54],
    ],
    build(ctx) {
      gate(ctx)
      Campus.shaheTwins.gate(ctx)
      main(ctx)
      library(ctx)
      Campus.shaheNorth.garden(ctx)
      east(ctx)
      campusHalls(ctx)
      sportsHall(ctx)
      supports(ctx)
      smallPitches(ctx)
      Campus.shaheCourts.build(ctx)
      grandstand(ctx)
      poolDeck(ctx)
      refectories(ctx)
      Campus.shaheSigns(ctx)
      Campus.dining.build(ctx)
    },
    drawBlock(ctx, id, a, m) {
      if (id === 187759173) return Campus.dining.shell(ctx, a, m.count, m.height)
      if (Campus.shaheTwins.block(ctx, id, a)) return true
      if (!m.central || m.house || m.height < 6) return false
      return facade(
        ctx,
        id,
        a,
        m.height,
        m.count,
        [0xe4decf, 0xe0d2b9, 0xe9dbbd, 0xcbba9e][id % 4],
        m.height > 30 ? 104 : 100,
      )
    },
    plant,
  })
})()
