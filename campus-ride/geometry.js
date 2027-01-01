/* Shared geometry in metres. XZ is ground, +Y is up. No external resources. */
window.Campus = (() => {
  'use strict'
  const T = THREE,
    V = T.Vector3,
    PI = Math.PI,
    TAU = 2 * PI
  const clamp = (a, b, c) => Math.max(b, Math.min(a, c)),
    mix = (a, b, t) => a + (b - a) * t
  const vec = (x = 0, y = 0, z = 0) => new V(x, y, z)
  const rng =
    (seed = 37) =>
    () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const tint = (c, f) =>
    (clamp((c >> 16) * f, 0, 255) << 16) |
    (clamp(((c >> 8) & 255) * f, 0, 255) << 8) |
    clamp((c & 255) * f, 0, 255)
  const pause = () => new Promise((r) => setTimeout(r, 0))
  const canvas = (w, h = w) => {
    const e = document.createElement('canvas')
    e.width = w
    e.height = h
    return e
  }
  const pairs = (a) => {
    const list = []
    for (let i = 0; i < a.length; i += 2) list.push([a[i], a[i + 1]])
    return list
  }
  function ring(x, z, rx, rz = rx, n = 42, ang = 0, lo = 0, hi = TAU) {
    const p = [],
      co = Math.cos(ang),
      si = Math.sin(ang)
    for (let i = 0; i < n; i++) {
      const a = mix(lo, hi, i / n),
        u = rx * Math.cos(a),
        v = rz * Math.sin(a)
      p.push(x + co * u - si * v, z + si * u + co * v)
    }
    return p
  }
  function edges(r, fn, closed = true) {
    for (let i = 0; i < r.length - (closed ? 0 : 2); i += 2) {
      const j = (i + 2) % r.length,
        x = r[i],
        z = r[i + 1],
        dx = r[j] - x,
        dz = r[j + 1] - z,
        len = Math.hypot(dx, dz)
      if (len > 0.001) fn(x, z, dx / len, dz / len, len, i / 2)
    }
  }
  async function decode(str) {
    if (!window.DecompressionStream) throw Error('需要支持 gzip 解压的新版浏览器')
    const raw = atob(str),
      bin = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) bin[i] = raw.charCodeAt(i)
    return new Response(
      new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip')),
    ).arrayBuffer()
  }
  class Path {
    constructor(data, hust = false) {
      const v = (k) =>
        hust ? vec(data[k], data[k + 2], -data[k + 1]) : vec(data[k], data[k + 1], data[k + 2])
      this.frames = []
      const mat = new T.Matrix4()
      for (let i = 0; i < data.length; i += 28) {
        const q = new T.Quaternion()
          .setFromRotationMatrix(mat.makeBasis(v(i + 3), v(i + 9), v(i + 6).negate()))
          .normalize()
        this.frames.push({
          p: v(i),
          q,
          fov: data[i + 12],
          t: data[i + 13],
          speed: data[i + 14],
          dist: data[i + 15],
          track: v(i + 16),
          r: v(i + 19),
          f: v(i + 22),
          up: v(i + 25),
        })
      }
      const last = this.frames.at(-1)
      this.closed = last.track.distanceTo(this.frames[0].track) < 0.001
      this.duration = last.t
      this.length = last.dist
      this.rate = (this.frames.length - 1) / last.t
    }
    compose(cues) {
      // A head turn follows a landmark while the chassis continues along the rail.
      const mat = new T.Matrix4(),
        up = vec(0, 1)
      for (const frame of this.frames) {
        const smooth = (t) => {
          t = clamp(t, 0, 1)
          return t * t * (3 - 2 * t)
        }
        for (const [start, peak, hold, end, x, y, z, strength, zoom = 1] of cues) {
          const t = frame.t
          if (t <= start || t >= end) continue
          const a = smooth((t - start) / (peak - start)) * smooth((end - t) / (end - hold))
          const target = vec(x, y, z),
            view = new T.Quaternion().setFromRotationMatrix(mat.lookAt(frame.p, target, up))
          const delta = frame.q.angleTo(view)
          // Let go of a target before it passes directly behind or below the passenger.
          const gate = 1 - smooth((delta - 1.06) / 1.33)
          frame.q.slerp(view, a * strength * gate)
          frame.fov *= mix(1, zoom, a)
        }
      }
      // Successive quaternion averages remove high angular acceleration at cue boundaries.
      const samples = this.frames
      for (const stride of [1, 2, 4, 4]) {
        const poses = samples.map((p) => p.q.clone())
        for (let i = 1; i < samples.length - 1; i++) {
          const left = poses[Math.max(0, i - stride)],
            right = poses[Math.min(poses.length - 1, i + stride)]
          samples[i].q.slerp(left.clone().slerp(right, 0.5), 0.56)
        }
      }
      const maxStep = ((PI / 180) * 58) / this.rate
      for (let j = 1; j < samples.length; j++) {
        const prev = samples[j - 1].q,
          next = samples[j].q
        if (prev.angleTo(next) > maxStep) samples[j].q = prev.clone().rotateTowards(next, maxStep)
      }
      for (const stride of [3, 4]) {
        const poses = samples.map((p) => p.q.clone())
        for (let i = 1; i < samples.length - 1; i++) {
          const first = poses[Math.max(0, i - stride)],
            last = poses[Math.min(poses.length - 1, i + stride)]
          samples[i].q.slerp(first.clone().slerp(last, 0.5), 0.55)
        }
      }
      // Authored cues can span the south gate. Blend the final approach
      // back to the exact first-frame orientation, even in cinema mode.
      if (this.closed) {
        const base = samples[0]
        const n = Math.round(this.rate * 2.8)
        for (let j = 0; j <= n; j++) {
          const a = 1 - j / n,
            s = a * a * (3 - 2 * a),
            pose = samples[samples.length - 1 - j]
          pose.q.slerp(base.q, s)
          pose.fov = mix(pose.fov, base.fov, s)
        }
      }
      return this
    }
    get(t) {
      const r = clamp(t * this.rate, 0, this.frames.length - 1),
        k = Math.min(this.frames.length - 2, Math.floor(r)),
        u = r - k,
        a = this.frames[k],
        b = this.frames[k + 1]
      return {
        p: a.p.clone().lerp(b.p, u),
        q: a.q.clone().slerp(b.q, u),
        speed: mix(a.speed, b.speed, u),
        dist: mix(a.dist, b.dist, u),
        fov: mix(a.fov, b.fov, u),
      }
    }
    rail(d) {
      let a = 0,
        b = this.frames.length - 1
      while (b - a > 1) {
        const m = (a + b) >> 1
        if (this.frames[m].dist <= d) a = m
        else b = m
      }
      const l = this.frames[a],
        r = this.frames[b],
        t = clamp((d - l.dist) / Math.max(0.0001, r.dist - l.dist), 0, 1)
      const p = l.track.clone().lerp(r.track, t),
        f = l.f.clone().lerp(r.f, t).normalize(),
        x = l.r.clone().lerp(r.r, t).normalize(),
        y = l.up.clone().lerp(r.up, t).normalize()
      return {
        p,
        f,
        x,
        y,
        at: (u, h, k = 0) =>
          p.clone().addScaledVector(x, u).addScaledVector(y, h).addScaledVector(f, k),
      }
    }
  }
  // Geometry is grouped by surface, range and tile for cheap frustum rejection.
  // ink = sRGB + surface id. uv carries local, consistently scaled detail.
  class Draw {
    constructor(view) {
      this.view = view
      this.parts = new Map()
      this.kind = 'solid'
      this.range = 1600
      this.group = 0
      this.signs = []
    }
    // Hide a building's simplified outside shell when looking out from its interior.
    building(id = 0) {
      this.facade = id
      this.layer()
    }
    layer(name = 'solid', range = 1600, group = this.facade || 0) {
      this.kind = name
      this.range = range
      this.group = group
      return this
    }
    tile(x, z, kind = this.kind) {
      const size = this.range <= 350 ? 78 : 142,
        k =
          kind +
          ':' +
          this.range +
          ':' +
          this.group +
          ':' +
          Math.floor(x / size) +
          ':' +
          Math.floor(z / size)
      let b = this.parts.get(k)
      if (!b) {
        b = { v: [], a: [], uv: [], ix: [], kind, range: this.range, group: this.group }
        this.parts.set(k, b)
      }
      return b
    }
    pt(b, x, y, z, c, id, u = 0, v = 0) {
      b.v.push(x, y, z)
      b.a.push((c >> 16) & 255, (c >> 8) & 255, c & 255, id)
      b.uv.push(u, v)
    }
    // Corners proceed around the perimeter. Both windings are supported.
    quad(a, b, c, d, col, id = 0, u = 1, v = 1) {
      const net = id === 116 && this.kind === 'solid' && this.view.mat?.net
      const m = this.tile(a[0], a[2], net ? 'net' : this.kind),
        n = m.v.length / 3
      this.pt(m, ...a, col, id, 0, 0)
      this.pt(m, ...b, col, id, u, 0)
      this.pt(m, ...c, col, id, u, v)
      this.pt(m, ...d, col, id, 0, v)
      m.ix.push(n, n + 1, n + 2, n, n + 2, n + 3)
    }
    tri(a, b, c, col, id = 0) {
      const m = this.tile(a[0], a[2]),
        n = m.v.length / 3
      this.pt(m, ...a, col, id)
      this.pt(m, ...b, col, id)
      this.pt(m, ...c, col, id)
      m.ix.push(n, n + 1, n + 2)
    }
    plane(x, y, z, w, d, col, id = 0, a = 0) {
      const p = (Math.cos(a) * w) / 2,
        q = (Math.sin(a) * w) / 2,
        i = (-Math.sin(a) * d) / 2,
        j = (Math.cos(a) * d) / 2
      this.quad(
        [x - p - i, y, z - q - j],
        [x + p - i, y, z + q - j],
        [x + p + i, y, z + q + j],
        [x - p + i, y, z - q + j],
        col,
        id,
        w,
        d,
      )
    }
    box(x, y, z, w, h, d, col, id = 0, a = 0) {
      const m = this.tile(x, z),
        n = m.v.length / 3,
        p = (Math.cos(a) * w) / 2,
        q = (Math.sin(a) * w) / 2,
        i = (-Math.sin(a) * d) / 2,
        j = (Math.cos(a) * d) / 2
      for (let k = 0; k < 2; k++) {
        const l = y + (k - 0.5) * h
        this.pt(m, x - p - i, l, z - q - j, col, id)
        this.pt(m, x + p - i, l, z + q - j, col, id)
        this.pt(m, x + p + i, l, z + q + j, col, id)
        this.pt(m, x - p + i, l, z - q + j, col, id)
      }
      m.ix.push(n, n + 1, n + 2, n, n + 2, n + 3, n + 4, n + 5, n + 6, n + 4, n + 6, n + 7)
      for (let k = 0; k < 4; k++) {
        const l = n + k,
          t = n + ((k + 1) % 4)
        m.ix.push(l, t, t + 4, l, t + 4, l + 4)
      }
    }
    tube(A, B, r, c, id = 0, N = 7, end = r, caps = true) {
      const m = this.tile(A.x, A.z),
        n = m.v.length / 3,
        F = B.clone().sub(A).normalize(),
        X = vec()
          .crossVectors(F, Math.abs(F.y) > 0.94 ? vec(1) : vec(0, 1))
          .normalize(),
        Y = vec().crossVectors(X, F)
      for (let k = 0; k < N; k++) {
        const a = (k * TAU) / N,
          u = Math.cos(a),
          v = Math.sin(a),
          x = X.x * u + Y.x * v,
          y = X.y * u + Y.y * v,
          z = X.z * u + Y.z * v
        this.pt(m, A.x + r * x, A.y + r * y, A.z + r * z, c, id, u, v)
        this.pt(m, B.x + end * x, B.y + end * y, B.z + end * z, c, id, u, v)
        const i = n + k * 2,
          j = n + ((k + 1) % N) * 2
        m.ix.push(i, j, i + 1, i + 1, j, j + 1)
        if (caps && k > 0 && k < N - 1) m.ix.push(n, i, j, n + 1, i + 1, j + 1)
      }
    }
    col(x, z, b, t, r, c, id = 0, N = 12, end = r) {
      this.tube(vec(x, b, z), vec(x, t, z), r, c, id, N, end)
    }
    ball(x, y, z, rx, ry, rz, c, id = 0, n = 8, h = 5) {
      const m = this.tile(x, z),
        k = m.v.length / 3
      for (let i = 0; i <= h; i++) {
        const a = (i * PI) / h,
          q = Math.sin(a),
          t = Math.cos(a)
        for (let j = 0; j < n; j++) {
          const u = (TAU * j) / n
          this.pt(m, x + q * Math.cos(u) * rx, y + t * ry, z + q * Math.sin(u) * rz, c, id)
          if (i > 0) {
            const p = k + i * n + j,
              r = k + i * n + ((j + 1) % n)
            m.ix.push(p, r, r - n, p, r - n, p - n)
          }
        }
      }
    }
    poly(rings, y, c, id = 0) {
      const p = rings.map((a) => pairs(a).map(([x, z]) => new T.Vector2(x, z)))
      const triangles = T.ShapeUtils.triangulateShape(p[0], p.slice(1))
      const m = this.tile(rings[0][0], rings[0][1]),
        n = m.v.length / 3
      for (const r of p) for (const v of r) this.pt(m, v.x, y, v.y, c, id, v.x, v.y)
      for (const [a, b, d] of triangles) m.ix.push(n + a, n + b, n + d)
    }
    band(rings, base, top, c, id = 0, width = 4, floors = 1) {
      for (const r of rings)
        edges(r, (x, z, a, b, l) => {
          const p = x + a * l,
            q = z + b * l
          this.quad(
            [x, base, z],
            [p, base, q],
            [p, top, q],
            [x, top, z],
            c,
            id,
            Math.max(1, Math.round(l / width)),
            floors,
          )
        })
    }
    block(rings, base, top, c, id = 0, roof = c) {
      this.band(rings, base, top, c, id)
      this.poly(rings, top, roof, id)
    }
    line(r, y, w, c, id = 0, closed = false, h = 0) {
      edges(
        r,
        (x, z, a, b, l) => {
          if (h)
            this.box(x + a * l * 0.5, y, z + b * l * 0.5, l + 0.02, h, w, c, id, Math.atan2(b, a))
          else this.plane(x + a * l * 0.5, y, z + b * l * 0.5, l + 0.03, w, c, id, Math.atan2(b, a))
        },
        closed,
      )
    }
    sign(text, x, y, z, w, h, angle = 0, color = '#876538', bg = '', face = 'serif') {
      this.signs.push({ text, x, y, z, w, h, angle, color, bg, face, facade: this.facade })
    }
    stamp() {
      // Thin building numbers only need two characters. A separate narrow
      // cell avoids allocating a full 512-pixel strip for each small plaque.
      const regular = [],
        small = []
      for (const s of this.signs) {
        const bucket = s.w <= 0.52 && s.text.length <= 3 ? small : regular
        bucket.push(s)
      }
      this.signs = []
      this.labelSheets(regular, 512)
      this.labelSheets(small, 128)
    }
    labelSheets(labels, cell) {
      // Each texture owns its own canvas. The final sheet only needs its
      // occupied rows, rounded up to a power of two for mipmaps.
      const cols = 2048 / cell
      for (let start = 0; start < labels.length; start += cols * 32) {
        const batch = labels.slice(start, start + cols * 32),
          w = cell * Math.min(cols, 2 ** Math.ceil(Math.log2(batch.length))),
          h = 64 * 2 ** Math.ceil(Math.log2(Math.ceil(batch.length / cols))),
          atlas = canvas(w, h),
          ctx = atlas.getContext('2d'),
          m = { v: [], uv: [], ix: [] }
        for (let i = 0; i < batch.length; i++) {
          const s = batch[i],
            col = i % cols,
            row = Math.floor(i / cols)
          ctx.save()
          ctx.translate(col * cell + 4, row * 64 + 2)
          if (s.bg) {
            ctx.fillStyle = s.bg
            ctx.fillRect(0, 0, cell - 8, 60)
          }
          ctx.font =
            'bold 49px ' +
            (s.face === 'serif'
              ? '"STKaiti","KaiTi","SimSun",serif'
              : '"Microsoft YaHei",sans-serif')
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillStyle = s.color
          ctx.translate((cell - 8) * 0.5, 31)
          ctx.scale(((cell - 8) * 0.935) / Math.max(1, ctx.measureText(s.text).width), 1)
          ctx.fillText(s.text, 0, 0)
          ctx.restore()
          const n = m.v.length / 3
          for (let j = 0; j < 4; j++) {
            const u = j === 1 || j === 2 ? 1 : 0,
              v = j > 1 ? 1 : 0,
              l = (u - 0.5) * s.w
            m.v.push(
              s.x + Math.cos(s.angle) * l,
              s.y + (v - 0.5) * s.h,
              s.z + Math.sin(s.angle) * l,
            )
            m.uv.push((col * cell + 5 + (cell - 10) * u) / w, 1 - (row * 64 + 3 + 58 * (1 - v)) / h)
          }
          m.ix.push(n, n + 1, n + 2, n, n + 2, n + 3)
        }
        const tex = new T.CanvasTexture(atlas)
        tex.colorSpace = T.SRGBColorSpace
        tex.anisotropy = 4
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(m.v, 3))
        g.setAttribute('uv', new T.Float32BufferAttribute(m.uv, 2))
        g.setIndex(m.ix)
        const o = new T.Mesh(
          g,
          new T.MeshBasicMaterial({
            map: tex,
            side: this.view.site?.zh ? T.FrontSide : T.DoubleSide,
            transparent: true,
            alphaTest: 0.18,
            depthWrite: false,
          }),
        )
        // Keep a single draw call per atlas. On entry, remove the six indices
        // of each exterior sign that belongs to the hidden shell.
        if (batch.some((s) => s.facade)) {
          const owners = batch.map((s) => s.facade)
          const indices = g.index.array.slice()
          o.userData.hideFacade = (id) => {
            const active = g.index.array
            let count = 0
            for (let i = 0; i < owners.length; i++) {
              if (id && owners[i] === id) continue
              active.set(indices.subarray(6 * i, 6 * i + 6), count)
              count += 6
            }
            g.setDrawRange(0, count)
            g.index.needsUpdate = true
          }
        }
        this.view.labels.add(o)
      }
    }
    flush() {
      for (const b of this.parts.values()) {
        if (!b.ix.length) continue
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(b.v, 3))
        g.setAttribute('ink', new T.Uint8BufferAttribute(b.a, 4, true))
        g.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2))
        g.setIndex(b.ix)
        this.view.add(g, b.kind, b.range, b.group)
        b.v = b.a = b.uv = b.ix = null
      }
      this.parts.clear()
      this.layer()
    }
  }
  return {
    T,
    V,
    PI,
    TAU,
    clamp,
    mix,
    vec,
    rng,
    tint,
    pause,
    canvas,
    pairs,
    ring,
    edges,
    decode,
    Path,
    Draw,
  }
})()
