/* Small walkable teaching interiors, modelled in metres.
 * Layouts are illustrative, informed by the photos linked in the campus guides.
 * The view through each window is a live draw of the outdoor campus. */
;(() => {
  const { T, Draw, Ground, canvas, vec, PI, rng } = Campus
  const lessons = {
    q: [
      [3, '品学楼', 128.71, -635, 0],
      [4, '立人楼', 217.3, -459, 0.01],
    ],
    z: [
      [2, '立德楼', -11.4, -65.4, -1.571],
      [2, '尚德楼', 18.7, -64.3, 1.571],
    ],
    h: [[11, '东九楼', 1284, -716, 1.5]],
  }
  function rooms(site) {
    return lessons[site.key]
  }
  function nearby(site, p) {
    const list = rooms(site)
    let place = null,
      min = site.zh ? 28 : site.key === 'h' ? 50 : 40
    for (const r of list) {
      const d = Math.hypot(r[2] - p.x, r[3] - p.z)
      if (d < min) {
        place = r
        min = d
      }
    }
    return place
  }
  const vertex = `
 attribute vec4 ink;
 varying vec3 pt;
 varying vec4 paint;
 varying vec4 ray;
 uniform mat4 shadowVP;
 void main(){
 pt=position;paint=ink;
 ray=shadowVP*vec4(pt,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
 }`
  const fragment = `
 precision highp float;
 varying vec3 pt;
 varying vec4 paint;
 varying vec4 ray;
 uniform sampler2D shade;
 uniform sampler2D ao;
 uniform float lamps;
 uniform vec4 weather;
 uniform vec2 lightPhase;
 float edge(float x,float d){
 float u=max(.0001,fwidth(x));
 return (1.-smoothstep(d,d+u,abs(fract(x+.5)-.5)))*(1.-smoothstep(.18,.5,u));
 }
 float sunlit(vec3 n){
 vec3 p=ray.xyz*.5+.5;
 p.z-=.00032+.00045*(1.-max(0.,dot(n,normalize(vec3(-1.,.6,.39)))));
 float lit=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 float depth=texture2D(shade,p.xy+vec2(float(i),float(j))*.00058).x;
 lit+=step(p.z,depth);
 }
 return lit/9.;
 }
 void main(){
 vec3 N=normalize(cross(dFdx(pt),dFdy(pt)));
 vec3 v=normalize(cameraPosition-pt);
 vec3 L=normalize(vec3(-1.,.61,.39));
 float ndl=max(0.,dot(L,N)),tag=floor(paint.a*255.+.5);
 float sun=sunlit(N)*ndl;
 vec3 base=paint.rgb;
 if(tag==203.){
 float h=(pt.z*3.+pt.y+sin(pt.x*.8)*.023)*132.;
 float grain=sin(h)*(1.-smoothstep(.5,3.14,fwidth(h)));
 base*=1.+.026*grain+.023*sin(27.*(pt.z+sin(pt.x*.76)*.027));
 }
 if(tag==202.||tag==208.){
 vec2 q=pt.xz*(tag==202.?1.42:1.66);
 base*=1.-(tag==202.?.14:.24)*max(edge(q.x,.0017),edge(q.y,.0024));
 }
 float cloud=texture2D(ao,(pt.xz+vec2(8.,7.))/vec2(21.,20.)).r;
 float ambient=.58+.272*lamps+.092*N.y+.037*-N.x;
 ambient+=.054*max(0.,1.-abs(pt.x+6.6)*.23);
 float wall=min(1.,min(abs(pt.x+6.6),min(abs(pt.z+5.9),abs(pt.z-11.6))));
 ambient*=.90+.10*smoothstep(0.,.27,wall+max(0.,pt.y-N.y*pt.y));
 float skyShade=.29*weather.x+.29*lightPhase.x+.87*lightPhase.y;
 ambient*=1.-skyShade*(1.-.63*lamps);
 vec3 light=base*(vec3(.996,1.,1.019)*ambient+vec3(.53,.43,.25)*sun*(1.-max(skyShade,weather.x)));
 light+=base*lightPhase.x*vec3(.212,.049,-.04)*sun;
 light*=mix(cloud,1.,smoothstep(.05,.8,pt.y));
 if(tag==208.)light*=.97;
 if(tag==202.){
 float glint=pow(clamp(1.-abs(dot(N,v)),0.,1.),3.);
 light+=vec3(.07,.073,.075)*glint;
 }
 if(tag==201.)light=mix(base*.58,vec3(.995,.994,.954),lamps);
 if(tag==207.)light=base*.49+pow(max(0.,dot(v,reflect(-L,N))),17.)*.39;
 gl_FragColor=vec4(light,1.);
 }`
  class Hall {
    constructor(world, site) {
      this.site = site
      this.world = world
      this.active = false
      this.scene = new T.Scene()
      this.cam = new T.PerspectiveCamera()
      this.out = new T.Quaternion()
      this.skyRotation = new T.Quaternion()
      this.caster = new T.OrthographicCamera(-17.3, 17.3, 17.3, -17.3, 0.1, 68)
      this.sun = new T.WebGLRenderTarget(2048, 2048, {
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter,
      })
      this.sun.depthTexture = new T.DepthTexture(2048, 2048, T.UnsignedIntType)
      const C = this.caster
      C.position.set(-32, 21.52, 15.48)
      C.lookAt(0, 2, 3)
      C.updateMatrixWorld(true)
      this.sunVP = new T.Matrix4().multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse)
      this.contacts = canvas(1024, 1024)
      this.ink = this.contacts.getContext('2d')
      this.ink.fillStyle = '#fff'
      this.ink.fillRect(0, 0, 1024, 1024)
      this.ink.setTransform(1024 / 21, 0, 0, 1024 / 20, (8 * 1024) / 21, (7 * 1024) / 20)
      const ao = new T.CanvasTexture(this.contacts)
      ao.flipY = false
      ao.generateMipmaps = true
      this.mat = new T.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        side: T.DoubleSide,
        uniforms: {
          lamps: { value: 1 },
          weather: world.u.weather,
          lightPhase: world.u.lightPhase,
          ao: { value: ao },
          shade: { value: null },
          shadowVP: { value: this.sunVP },
        },
      })
      this.depth = new T.MeshDepthMaterial({ side: T.DoubleSide })
      this.built = false
      this.seats = []
      this.lights = true
      this.targets = []
      this.reading = false
    }
    add(g) {
      const o = new T.Mesh(g, this.mat)
      this.scene.add(o)
      return o
    }
    deskShade(x, z, w, d, a = 0.29) {
      const ctx = this.ink
      ctx.save()
      for (const [blur, t] of [
        [0.19, 0.33],
        [0.09, 0.25],
        [0.02, 0.42],
      ]) {
        ctx.fillStyle = 'rgba(0,0,0,' + t * a + ')'
        ctx.filter = 'blur(' + Math.round(blur * 49) + 'px)'
        ctx.fillRect(x - w / 2 - blur, z - d / 2 - blur, w + blur * 2, d + blur * 2)
      }
      ctx.restore()
    }
    prepare() {
      if (this.built) return
      this.built = true
      this.labels = this.scene
      const B = new Draw(this),
        F = (this.field = new Ground([-8, -7, 13, 13], 16))
      const s = this.site,
        key = s.key,
        zhu = key === 'z',
        east = key === 'h',
        chip = key === 'q',
        random = rng(1207)
      const light = 0xece9df,
        grey = 0xacaeaa,
        steel = 0x526169,
        frame = 0x424e54,
        white = 0xf7f5ef,
        cream = 0xf4e4c9,
        wood = zhu ? 0xbc8252 : 0xc59261,
        walnut = 0x84563c,
        accent = zhu ? 0xa54734 : east ? 0x27625b : 0x157887
      const box = (x, y, z, w, h, d, c, tag) => B.box(x, y, z, w, h, d, c, tag)
      const rect = (x, z, w, d) => F.rect(x, z, w, d, 'building')
      const base = (x, z, w, d, y, h, c, tag) => {
        box(x, y, z, w, h, d, c, tag)
        rect(x, z, w, d)
        this.deskShade(x, z, w, d)
      }
      F.rect(2.44, 2.85, 18.17, 17.44, 'paved')
      // Front wall, floor and suspended acoustic ceiling.
      box(2.4, -0.119, 2.85, 18.75, 0.24, 17.95, east ? 0xd8d5cb : 0xd0cdc2, 202)
      box(2.4, 3.88, 2.85, 18.75, 0.15, 17.95, 0xdedcd4, 208)
      box(2.4, 1.9, -6, 18.67, 3.82, 0.21, white)
      box(5.33, 1.9, 0.31, 0.21, 3.8, 12.59, light)
      rect(5.33, 0.31, 0.26, 12.65)
      box(2.44, 0.08, -5.89, 18.16, 0.15, 0.081, steel)
      box(5.33, 0.08, 0.31, 0.32, 0.16, 12.59, steel)
      for (const i of [-1, 1]) {
        const x = i < 0 ? -6.74 : 11.66
        base(x, 2.86, 0.24, 17.62, 0.44, 0.9, light)
        box(x, 3.57, 2.85, 0.22, 0.57, 17.62, light)
        box(x, 0.907, 2.85, 0.43, 0.08, 17.59, chip ? 0xe8e2cd : wood, 203)
        for (let j = 0; j < 11; j++) {
          const z = -5.78 + j * 1.72
          const major = j % 2 === 0
          box(x, 2.15, z, major ? 0.32 : 0.1, 2.48, major ? 0.129 : 0.051, frame)
          if (!major) continue
          box(x, 2.74, z + 1.72, 0.16, 0.061, 3.44, frame)
          for (let n = 0; n < 6; n++) {
            const h = 1.16 + random() * 0.085
            box(
              x - i * (0.22 + 0.065 * Math.sin(n * 2.71)),
              2.45,
              z + n * 0.065,
              0.11,
              2.54,
              0.095,
              n % 2 ? 0x9aabb1 : 0xc5d1d2,
            )
          }
        }
        box(x - i * 0.22, 3.41, 2.85, 0.34, 0.25, 17.6, light)
      }
      // Long corridor with a framed exit, two separate rooms and notice boards.
      const wall = (lo, hi, z) => {
        const w = hi - lo,
          x = (hi + lo) / 2
        base(x, z, w, 0.214, 1.91, 3.83, light)
        box(x, 0.089, z, w, 0.17, 0.258, steel)
      }
      wall(-6.7, -1.13, 6.51)
      wall(1.13, 7.36, 6.51)
      wall(9.48, 11.72, 6.51)
      wall(-6.7, -1.18, 11.66)
      wall(1.18, 11.72, 11.66)
      for (const [x, z, name] of [
        [0, 6.51, '教    室'],
        [8.42, 6.51, east ? '悦读空间' : '阅  览  室'],
        [0, 11.66, '出    口'],
      ]) {
        box(x, 3.29, z, 2.42, 1.05, 0.212, light)
        for (const v of [-1, 1]) {
          box(x + v * 1.09, 1.391, z, 0.092, 2.79, 0.244, walnut, 203)
          box(x, 2.73, z, 0.052, 0.13, 0.262, walnut)
        }
        box(x, 2.76, z, 2.21, 0.094, 0.248, walnut)
        box(x, 3.15, z, 1.31, 0.38, 0.268, accent)
        B.sign(name, x, 3.15, z + (z > 10 ? -0.14 : 0.14), 1.07, 0.218, z > 10 ? PI : 0, '#fffde8')
      }
      // Double exit doors lead back to the exact outdoor entry point.
      for (let d of [-1, 1]) {
        const x = d * 0.54
        box(x, 1.33, 11.637, 1.069, 2.65, 0.134, 0x856952, 203)
        box(x, 1.69, 11.56, 0.79, 0.804, 0.069, 0x698080, 207)
        box(x, 0.34, 11.556, 0.82, 0.415, 0.059, 0xbca385, 203)
        box(d * 0.173, 1.28, 11.49, 0.051, 0.46, 0.095, 0xc7caca)
      }
      B.sign('推门回校园', 0, 2.41, 11.543, 1.41, 0.235, PI, '#fffce9', '#246055')
      for (let i = 0; i < 4; i++) {
        const z = -4.3 + i * 2.856
        box(5.523, 1.7, z, 0.191, 1.452, 1.828, 0x826348, 203)
        box(5.636, 1.7, z, 0.084, 1.312, 1.707, 0xeee3ca)
        for (let k = 0; k < 12; k++) {
          const h = 0.12 + 0.69 * Math.abs(Math.sin(0.44 * k + i * 0.45))
          box(
            5.701,
            1.24 + h / 2,
            z - 0.64 + k * 0.11,
            0.064,
            h,
            0.087,
            [accent, wood, 0x5e8758, 0x616985][i],
          )
        }
      }
      for (let i = 0; i < 8; i++) box(-5.5 + i * 2.22, 1.47, 11.51, 0.03, 2.79, 0.066, 0xc3beb3)
      box(5.04, 1.68, 11.487, 6.4, 1.67, 0.12, east ? 0xaa865c : accent)
      B.sign(s.campus, 5.04, 1.9, 11.413, 4.92, 0.55, PI, '#fff6db')
      B.sign(s.area + '   ·   教学空间', 5.04, 1.23, 11.413, 3.67, 0.325, PI, '#ffffff')
      for (let j = 0; j < 4; j++) {
        const x = -5.73 + j * 1.14
        box(x, 1.74, 6.635, 1.01, 1.49, 0.078, j === 1 && chip ? 0xf7ce4f : 0xe0e0d5)
        box(x, 2.09, 6.689, 0.802, 0.48, 0.036, [0x577d93, 0xb6653c, 0x828d5a, 0x44788b][j])
        for (let k = 0; k < 6; k++)
          box(x, 1.739 - k * 0.097, 6.692, 0.65 + random() * 0.15, 0.018, 0.033, 0x5f625e)
      }
      box(1.72, 1.56, 6.68, 0.66, 0.405, 0.144, frame)
      B.sign('开放参观', 1.72, 1.56, 6.759, 0.55, 0.144, 0, '#bcf1ed')
      // Ceiling diffusers, air supply and luminaires.
      for (let i = -3; i <= 3; i++)
        for (let j = 0; j < 7; j++) {
          const x = 2.4 + i * 2.64,
            z = -4.57 + 2.43 * j
          box(x, 3.719, z, 1.24, 0.117, 0.545, 0xa6aaa8)
          box(x, 3.648, z, 1.177, 0.043, 0.503, white, 201)
          if ((i % 3 || j % 2) && i !== -2) continue
          box(x, 3.764, z + 1.15, 0.93, 0.075, 0.806, grey)
          for (let t = -3; t <= 3; t++)
            box(x, 3.721, z + 1.15 + t * 0.078, 0.704, 0.022, 0.034, steel)
        }
      // Teaching wall, classroom speakers and a presentation screen.
      box(-0.68, 1.81, -5.762, 10.56, 3.58, 0.216, zhu ? 0xf5f4ea : 0xccae8f, 203)
      box(-0.68, 1.763, -5.599, 7.82, 1.933, 0.174, frame)
      box(-0.68, 1.774, -5.484, 7.66, 1.763, 0.112, 0x254943)
      box(-0.68, 0.792, -5.429, 7.83, 0.051, 0.294, grey)
      for (let x of [-4.31, -1.83, 0.54, 2.96]) box(x, 1.784, -5.41, 0.034, 1.774, 0.072, grey)
      if (zhu) {
        B.sign('尊 敬 安 静', -2.77, 3.146, -5.635, 2.97, 0.45, 0, '#a23d2d')
        B.sign('尽 力 进 步', 1.43, 3.146, -5.635, 2.97, 0.45, 0, '#a23d2d')
        // Small classroom flag above the long chalkboard.
        box(-0.68, 3.13, -5.592, 0.94, 0.625, 0.08, 0xcf3330)
        for (const [x, y, r, a] of [
          [-0.992, 3.287, 0.094, 0],
          [-0.835, 3.407, 0.034, 0.35],
          [-0.765, 3.332, 0.034, 1.45],
          [-0.765, 3.233, 0.034, 0.78],
          [-0.835, 3.157, 0.034, -0.31],
        ]) {
          const points = Array.from({ length: 10 }, (_, i) => [
            x + Math.sin((i * PI) / 5 + a) * (i % 2 ? 0.4 : 1) * r,
            y + Math.cos((i * PI) / 5 + a) * (i % 2 ? 0.4 : 1) * r,
            -5.547,
          ])
          for (let i = 0; i < 10; i++)
            B.tri([x, y, -5.547], points[i], points[(i + 1) % 10], 0xffdf58)
        }
      } else {
        box(-0.7, 3.146, -5.512, 4.38, 0.127, 0.172, 0xf4f5f3)
        B.sign(
          chip ? '求 实 求 真　大 气 大 为' : '明 德 厚 学　求 是 创 新',
          -0.7,
          3.423,
          -5.64,
          4.8,
          0.25,
          0,
          '#67513e',
        )
      }
      for (const x of [-5.02, 3.56]) {
        box(x, 2.931, -5.43, 0.347, 0.45, 0.327, steel)
        for (let i = 0; i < 6; i++) box(x, 2.77 + 0.061 * i, -5.262, 0.28, 0.021, 0.015, frame)
      }
      // Chalk drawing and a switchable projection are generated entirely offline.
      this.screen = canvas(1536, 720)
      this.texture = new T.CanvasTexture(this.screen)
      this.texture.colorSpace = T.SRGBColorSpace
      this.texture.anisotropy = 4
      const display = new T.MeshBasicMaterial({ map: this.texture })
      const panel = (x, y, z, w, h, angle) => {
        const mesh = new T.Mesh(new T.PlaneGeometry(w, h), display)
        mesh.position.set(x, y, z)
        mesh.rotation.y = angle
        this.scene.add(mesh)
        mesh.userData.kind = 'screen'
        this.targets.push(mesh)
      }
      panel(-2.293, 1.77, -5.345, 3.82, 1.791, 0)
      for (let i = 0; i < 2; i++) {
        const z = i * 4.1 - 2.54
        if (!zhu) {
          box(5.14, 1.978, z, 0.17, 1.21, 2.3, 0x252922)
          panel(5.04, 1.975, z, 2.16, 1.015, -PI / 2)
        }
      }
      for (const [j, t] of ['y = A sin (ω t + φ)', 'x(t) = v₀t + ½ at²', 'T = 2π / ω'].entries())
        B.sign(t, 1.36, 2.226 - j * 0.49, -5.372, 2.05, 0.23, 0, '#e8f0ce')
      base(-1.35, -3.87, 2.17, 0.865, 0.56, 1.1, chip ? 0xb5bab9 : wood, 203)
      box(-1.35, 1.134, -3.87, 2.31, 0.109, 0.94, chip ? 0xd7dbd9 : walnut, 203)
      box(-1.98, 1.38, -3.74, 0.736, 0.417, 0.079, frame)
      B.tube(vec(-0.71, 1.153, -3.824), vec(-0.764, 1.462, -3.714), 0.014, frame, 0, 6)
      B.ball(-0.764, 1.462, -3.714, 0.038, 0.066, 0.033, frame, 0, 6, 4)
      function chair(x, z, sgn, c) {
        for (let u of [-1, 1])
          for (let v of [-1, 1]) box(x + u * 0.195, 0.22, z + v * 0.182, 0.038, 0.45, 0.036, steel)
        box(x, 0.457, z, 0.49, 0.073, 0.48, c)
        for (let s of [-1, 1])
          box(x + s * 0.194, 0.656, z + 0.208 * sgn, 0.035, 0.395, 0.026, steel)
        box(x, 0.796, z + 0.239 * sgn, 0.465, 0.34, 0.06, c)
        if (chip)
          for (let n = -1; n <= 1; n++)
            box(x + n * 0.104, 0.84, z + 0.273 * sgn, 0.063, 0.032, 0.015, 0x979e9e)
      }
      const desk = (x, z, w, d, c) => {
        for (const u of [-1, 1])
          for (const v of [-1, 1])
            box(x + (w / 2 - 0.062) * u, 0.382, z + (d / 2 - 0.071) * v, 0.043, 0.768, 0.045, steel)
        box(x, 0.772, z, w, 0.059, d, c, 203)
        box(x, 0.65, z - d / 2 + 0.059, w - 0.18, 0.222, 0.044, chip ? grey : wood)
      }
      const books = (x, z, rows) => {
        const cols = [0xc59553, 0xc76443, 0x647770, 0x445974, 0x988567]
        for (let i = 0; i < rows; i++) {
          const shift = random() * 0.061
          box(x + shift, 0.82 + i * 0.047, z, 0.294, 0.047, 0.202, cols[Math.floor(random() * 5)])
          box(x + shift, 0.822 + i * 0.047, z, 0.296, 0.034, 0.199, 0xf8f0d3)
        }
      }
      const bank = (x, z, w, h, c) => {
        desk(x, z, w, 0.568, c)
        const step = w / h
        for (let j = 0; j < h; j++) {
          const u = x - w / 2 + step * (j + 0.5)
          chair(u, z + 0.53, 1, chip ? white : zhu ? 0x9c714e : 0x496b75)
          if (random() < (zhu ? 0.91 : 0.32))
            books(u - 0.122, z, Math.ceil(random() * (zhu ? 4 : 2)))
          if (random() > 0.41) box(u + 0.11, 0.811, z + 0.123, 0.175, 0.014, 0.218, white)
          this.seats.push([u, z + 0.52])
        }
        rect(x, z + 0.245, w + 0.012, 1.052)
        this.deskShade(x, z + 0.21, w, 1.075, 0.41)
      }
      if (chip) {
        // Group tables and movable chairs in the Qingshuihe smart classroom.
        for (const x of [-4.19, -1.672, 1.64, 3.817])
          for (const z of [-1.52, 1.44, 4.272]) {
            desk(x, z, 1.575, 1.163, white)
            for (let j of [-1, 1])
              for (let u of [-1, 1]) {
                chair(x + j * 0.38, z + 0.774 * u, u, 0xe1e6e5)
                if (u === 1) this.seats.push([x + j * 0.38, z + 0.774])
              }
            if (random() > 0.24) books(x - 0.44, z, 2)
            rect(x, z, 1.582, 2.128)
            this.deskShade(x, z, 1.55, 2.13)
          }
      } else if (zhu) {
        for (let k = 0; k < 6; k++)
          for (const x of [-5, -2.87, -1.244, 1.198, 3.48]) {
            const z = -2.12 + 1.285 * k
            bank(x, z, 1.48, 2, 0xd5ad78)
          }
      } else {
        for (let k = 0; k < 6; k++)
          for (let x of [-4.27, -1.53, 1.47, 3.77]) bank(x, -2.05 + 1.27 * k, 1.95, 3, 0xbc9169)
      }
      // A library nook is reachable through the second open doorway.
      for (let j = 0; j < 5; j++) {
        const x = 6.18 + j * 1.05
        base(x, -5.508, 1.06, 0.66, 1.25, 2.52, walnut)
        for (let y = 0.16; y < 2.34; y += 0.417) {
          box(x, y, -5.112, 1.05, 0.047, 0.266, wood, 203)
          for (let i = 0; i < 14; i++) {
            const h = 0.21 + random() * 0.145
            box(
              x - 0.464 + i * 0.066,
              y + h / 2 + 0.024,
              -5.122,
              0.049 + random() * 0.014,
              h,
              0.209,
              [0x736c57, 0x49625f, 0xe0ceac, 0xa75d49, 0x47567d][i % 5],
            )
          }
        }
      }
      for (let i = 0; i < 3; i++) {
        const z = -3.2 + i * 3.51,
          x = 9.876
        B.col(x, z, 0.691, 0.775, 0.876, wood, 203, 28)
        B.col(x, z, 0.04, 0.708, 0.1, steel, 26, 10)
        B.col(x, z, 0.01, 0.06, 0.44, steel, 26, 16)
        for (let j of [-1, 1]) chair(x, z + 1.01 * j, j, 0xbb9265)
        rect(x, z, 1.754, 2.52)
        this.deskShade(x, z, 1.72, 2.39)
        books(x - 0.42, z - 0.45, 2)
      }
      this.mountBooks(B)
      B.sign(east ? '悦 读 空 间' : '静 心 阅 读', 8.4, 3.07, -5.86, 3.3, 0.365, 0, '#8e5937')
      // Corridor study benches, timber window sills and planters.
      for (let x of [-4.35, 8.45]) {
        base(x, 10.924, 3.18, 0.88, 0.208, 0.42, wood, 203)
        box(x, 0.768, 11.264, 3.18, 0.691, 0.124, 0xae7755, 203)
        for (let j = 0; j < 7; j++)
          box(x - 1.34 + j * 0.446, 0.466, 10.879, 0.417, 0.063, 0.781, 0xc19262, 203)
      }
      for (const x of [-5.87, 10.91]) {
        for (const z of [-4.56, 7.408]) {
          B.col(x, z, 0, 0.602, 0.26, 0xa47654, 0, 18, 0.384)
          for (let j = 0; j < 16; j++) {
            const angle = j * 1.384
            const p = vec(
              x + 0.474 * Math.sin(angle),
              0.84 + random() * 0.756,
              z + 0.43 * Math.cos(angle),
            )
            B.tube(vec(x, 0.53, z), p, 0.016, 0x385d33, 0, 4)
            B.ball(p.x, p.y, p.z, 0.125, 0.241, 0.09, j % 2 ? 0x698c49 : 0x3a733c, 0, 5, 4)
          }
          rect(x, z, 0.871, 0.885)
        }
      }
      B.flush()
      B.stamp()
      F.read()
      F.free()
      this.lesson = 0
      this.redraw()
      this.refresh()
    }
    mountBooks(B) {
      const paper = (this.paper = new T.CanvasTexture(canvas(2048, 1280)))
      paper.colorSpace = T.SRGBColorSpace
      paper.anisotropy = 4
      const material = new T.MeshBasicMaterial({ map: paper })
      this.readers = []
      for (let i = 0; i < 3; i++) {
        const x = 9.876,
          z = -3.2 + i * 3.51
        this.readers.push([x, z + 0.751])
        // Covers and edge stacks are solid. The printed pages fold inward
        // at the gutter. The same campus guide is on all three reading desks.
        B.box(x, 0.793, z, 0.978, 0.035, 0.659, 0x215851, 203)
        for (const side of [-1, 1]) {
          B.box(x + 0.239 * side, 0.822, z, 0.47, 0.046, 0.638, 0xf4edda)
          const geo = new T.PlaneGeometry(0.479, 0.634)
          const uv = geo.getAttribute('uv'),
            v = geo.getAttribute('position')
          for (let i = 0; i < 4; i++) {
            const outer = side * v.getX(i) > 0
            uv.setX(i, 0.5 * (uv.getX(i) + (side > 0 ? 1 : 0)))
            v.setZ(i, outer ? 0.022 : 0.008)
          }
          const sheet = new T.Mesh(geo, material)
          sheet.position.set(x + side * 0.239, 0.846, z)
          sheet.rotation.x = -Math.PI * 0.5
          sheet.userData.kind = 'guide'
          this.targets.push(sheet)
          this.scene.add(sheet)
        }
      }
    }
    printGuide() {
      const s = this.site,
        chapters = s.chapters,
        page = this.page
      const [label, t, , , x, z, caption] = chapters[page]
      const c = this.paper.image.getContext('2d')
      const ink = '#163d3b',
        green = '#0d7766',
        accent = '#c75a2b'
      c.fillStyle = '#fff9e8'
      c.fillRect(0, 0, 2048, 1280)
      function write(text, x, y, size, color = ink, max = 845) {
        c.fillStyle = color
        c.font = '600 ' + size + 'px "Microsoft YaHei",system-ui,sans-serif'
        c.fillText(text, x, y, max)
      }
      c.lineCap = 'round'
      c.lineJoin = 'round'
      const line = (a, b, x, z, w, d) => {
        c.beginPath()
        c.moveTo(a, b)
        c.lineTo(x, z)
        c.strokeStyle = d
        c.lineWidth = w
        c.stroke()
      }
      const [left, top, right, bottom] = s.range
      const k = Math.min(681 / (right - left), 718 / (bottom - top))
      const midX = (left + right) * 0.5,
        midZ = (top + bottom) * 0.5
      const coords = (x, z) => [514 + (x - midX) * k, 713 + (z - midZ) * k]
      const mark = (x, y, r, d) => {
        c.fillStyle = d
        c.beginPath()
        c.arc(x, y, r, 0, 2 * PI)
        c.fill()
      }
      write(s.campus, 81, 129, 75)
      write('校园漫游   /   沿途地标', 81, 238, 53, green)
      line(82, 295, 926, 295, 4, '#b8c6af')
      c.beginPath()
      for (const spot of chapters) c.lineTo(...coords(spot[4], spot[5]))
      c.lineWidth = 16
      c.strokeStyle = '#80a492'
      c.stroke()
      for (const spot of chapters) mark(...coords(spot[4], spot[5]), 20, ink)
      const [a, b] = coords(x, z)
      mark(a, b, 49, '#fff9e8')
      mark(a, b, 36, accent)
      mark(a, b, 14, 'white')
      write('点左页回看上一站', 81, 1205, 53, green)
      write(String(page + 1).padStart(2, '0') + '  /  ' + chapters.length, 1131, 143, 66, accent)
      write('乘车 ' + TourUI.clock(t), 1559, 140, 52, ink, 408)
      write(label, 1125, 317, 97, green, 843)
      line(1127, 393, 1960, 393, 5, '#c8c4af')
      const rows = []
      for (const char of caption) {
        if (!rows.length || (rows.at(-1).length >= 11 && !/^[。，！、”]$/.test(char))) rows.push('')
        rows[rows.length - 1] += char
      }
      for (let i = 0; i < rows.length; i++) write(rows[i], 1132, 540 + i * 106, 77, ink)
      write('点右页或按 L 翻页', 1132, 1105, 60, green)
      write('按 M 在地图上查看', 1132, 1191, 57, green)
      const fold = c.createLinearGradient(963, 0, 1085, 0)
      fold.addColorStop(0, '#40290000')
      fold.addColorStop(0.49, '#4029003b')
      fold.addColorStop(0.56, '#40290019')
      fold.addColorStop(1, '#48250000')
      c.fillStyle = fold
      c.fillRect(963, 0, 122, 1280)
      this.paper.needsUpdate = true
    }
    tap(x, y) {
      if (!this.active) return
      const ray = new T.Raycaster()
      ray.setFromCamera(new T.Vector2(x, y), this.cam)
      const hit = ray.intersectObjects(this.targets, false)[0]
      if (!hit || hit.distance > 13) return
      if (hit.object.userData.kind === 'guide' && hit.distance < 3.5)
        return hit.uv.x < 0.5 ? 'previous' : 'page'
      if (hit.object.userData.kind === 'screen' && this.pos.x < 5.33 && this.pos.z < 6.54)
        return 'lesson'
    }
    turnPage(step = 1) {
      const n = this.site.chapters.length
      this.page = (this.page + step + n) % n
      this.printGuide()
    }
    redraw() {
      const c = this.screen.getContext('2d'),
        q = this.lesson,
        board = q === 0
      c.fillStyle = board ? '#23473f' : '#f6fbf6'
      c.fillRect(0, 0, 1536, 720)
      const ink = board ? '#f3efd5' : '#15394c',
        accent = board ? '#fddf88' : '#047870'
      c.fillStyle = ink
      c.font = 'bold 57px "Microsoft YaHei",sans-serif'
      c.fillText(['函数与图像', '采样与重构', '相位与振幅'][q], 94, 119)
      c.font = '41px "Segoe UI",sans-serif'
      c.fillStyle = accent
      c.fillText(['y = sin x', 'fₛ = 8 Hz', '2 sin (x + π/4)'][q], 1080, 114)
      c.strokeStyle = ink
      c.lineWidth = 3
      c.beginPath()
      c.moveTo(88, 403)
      c.lineTo(1453, 403)
      c.moveTo(177, 171)
      c.lineTo(177, 666)
      c.stroke()
      for (let w = 0; w <= (q === 2 ? 1 : 0); w++) {
        c.lineWidth = w ? 8 : 6
        c.strokeStyle = w ? '#e37e3b' : accent
        const y = (i) => 403 - (w ? 207 : 149) * Math.sin((i / 280) * PI + (w ? PI / 4 : 0))
        c.beginPath()
        for (let i = 0; i < 1244; i++) c.lineTo(177 + i, y(i))
        c.stroke()
        if (q === 1)
          for (let i = 0; i < 1244; i += 70) {
            c.beginPath()
            c.moveTo(177 + i, 403)
            c.lineTo(177 + i, y(i))
            c.stroke()
            c.fillStyle = '#bd592e'
            c.beginPath()
            c.arc(177 + i, y(i), 11, 0, 2 * PI)
            c.fill()
          }
      }
      this.texture.needsUpdate = true
    }
    refresh() {
      this.shadowPending = true
    }
    visit(place) {
      this.prepare()
      this.active = true
      this.place = place
      this.seated = null
      this.lesson = 0
      this.redraw()
      this.reading = false
      this.page = place[0]
      this.printGuide()
      this.heading = -0.011
      this.pos = vec(0, 1.61, 10.31)
      const angle = place[4],
        mid = vec(place[2], 0, place[3])
      const north = vec(0, 1, 0)
      this.skyRotation.setFromAxisAngle(north, PI / 2 - angle)
      this.at = mid.add(vec(-15.5, 7.55, 0).applyQuaternion(this.skyRotation))
    }
    seat() {
      if (this.seated) {
        this.pos.copy(this.seated)
        this.seated = null
        this.reading = false
        return
      }
      let best = Infinity,
        target
      this.reading = this.pos.x > 5.59
      for (const pt of this.reading ? this.readers : this.seats) {
        const d = (this.pos.x - pt[0]) ** 2 + (this.pos.z - pt[1]) ** 2
        if (d < best) {
          best = d
          target = pt
        }
      }
      this.seated = this.pos.clone()
      this.pos.set(target[0], this.reading ? 1.548 : 1.279, target[1])
    }
    move(dx, dz) {
      const p = this.pos
      if (this.seated) this.seat()
      const y = p.y
      this.field.walk(p, dx, dz)
      p.y = y
      return p.z > 11.11 && Math.abs(p.x) < 0.92
    }
    leave() {
      this.active = false
      this.seated = null
      this.reading = false
    }
    paint(pos, q, fov, time) {
      const { gl } = this.world
      if (this.shadowPending) {
        const old = this.scene.overrideMaterial
        this.scene.overrideMaterial = this.depth
        gl.setRenderTarget(this.sun)
        gl.clear()
        gl.render(this.scene, this.caster)
        this.scene.overrideMaterial = old
        gl.setRenderTarget(null)
        this.mat.uniforms.shade.value = this.sun.depthTexture
        this.shadowPending = false
      }
      this.out.copy(this.skyRotation).multiply(q)
      const outside = this.at
        .clone()
        .add(vec(pos.x, pos.y, pos.z - 4).applyQuaternion(this.skyRotation))
      this.world.draw(outside, this.out, fov, time, false)
      this.cam.copy(this.world.cam)
      this.cam.near = 0.055
      this.cam.far = 73
      this.cam.position.copy(pos)
      this.cam.quaternion.copy(q)
      this.cam.updateProjectionMatrix()
      this.cam.updateMatrixWorld(true)
      this.mat.uniforms.lamps.value = this.lights ? 1 : 0
      gl.clearDepth()
      gl.render(this.scene, this.cam)
    }
  }
  Object.assign(Campus, { Hall, rooms, nearby })
})()
