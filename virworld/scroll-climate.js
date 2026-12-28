// 朝夕与江水。所有颜色在场景线性空间合成，倒影只绘一次色调映射前的场景。
import * as T from './vendor/three.module.js'

const V = T.Vector3,
  C = T.Color,
  DAY = 0,
  EVENING = 1,
  MOON = 2
const flat = () => [0, 0, 0, 0, 0, 0]
const hue = {
  jiangshan: ['#dfdbb3', '#3585ad', '#9fdbcf', '#1d7c78'],
  fuchun: ['#dddece', '#5e8395', '#d7e1de', '#597b75'],
  luoshen: ['#f3d2ab', '#628fac', '#ffd4b0', '#417e73'],
  qingming: ['#e3d8bb', '#5482a5', '#f8e1bc', '#5b7861'],
}
// A small deterministic, tileable lookup for rocks, grass, wind and cloud cover.
export function makeNoise() {
  const data = new Uint8Array(256 * 256 * 4)
  let s = 80651
  for (let i = 0; i < data.length; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    data[i] = s >>> 24
  }
  const map = new T.DataTexture(data, 256, 256)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}
const skyFrag = `
  varying vec3 ray;
  uniform vec3 horizon,zenith,glow,source;
  uniform vec4 air;
  uniform vec2 phase;
  uniform sampler2D grain;
  uniform float seconds;
  float n(vec2 uv){return texture2D(grain,uv/256.).g;}
  void main(){
    vec3 d=normalize(ray);
    float y=max(0.,d.y), height=pow(y,.52);
    vec3 c=mix(horizon,zenith,clamp(height*1.55,0.,1.));
    float a=clamp(dot(d,source),0.,1.);
    float night=phase.y, sunset=phase.x;
    vec3 sun=mix(vec3(1.0,.78,.49),vec3(1.,.36,.08),sunset);
    sun=mix(sun,vec3(.47,.72,1.),night);
    c+=sun*(.15+.28*sunset)*pow(a,12.)*(1.-.73*night);
    if(d.y>0.0){
      vec2 q=d.xz/(.034+d.y);
      vec2 stars=floor(q*235.);
      vec2 r=fract(q*235.)-.5;
      float st=smoothstep(.983,.997,n(stars+.5))*(1.-smoothstep(.035,.21,length(r)));
      c+=st*night*vec3(.86,.94,1.22)*smoothstep(.18,.52,y);
      float radius=mix(.99972,.99958,night);
      c+=sun*(14.*smoothstep(radius-.000065,radius,a)+1.07*pow(a,115.)+.41*pow(a,630.))*(1.-.92*air.x);
      q=vec2(q.x*.67,q.y)*2.9+vec2(seconds*.022,-seconds*.006);
      float field=n(q)*.48+n(q*2.04+14.7)*.255+n(q*4.31+70.)*.15+n(q*9.03)*.075+n(q*19.9)*.04;
      float shade=smoothstep(.457-air.x*.18,.71-air.x*.19,field);
      vec3 bright=mix(vec3(1.35,1.26,1.13),glow,shade*.5+sunset*.46);
      bright=mix(bright,vec3(.034,.049,.095),night);
      c=mix(c,bright*(1.-air.x*.72)*(.90+.19*a),smoothstep(.02,.14,y)*shade*(.84-.54*night));
    }
    c=mix(c,horizon,air.y*.42);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

const waterFrag = `
  varying vec3 wp;
  varying vec2 riverUV;
  uniform float seconds,density,reflection,bridge,speed;
  uniform vec4 launch;
  #ifdef ODE
    uniform vec2 ripples[4];
  #endif
  uniform vec3 horizon,source,ink,solar;
  uniform vec4 air;
  uniform vec2 phase;
  uniform mat4 toMirror;
  uniform sampler2D grain,waves,glass;
  void main(){
    vec2 p=wp.xz;
    vec3 view=cameraPosition-wp;
    float dist=length(view);
    vec3 dir=normalize(view);
    float t=seconds;
    vec2 lane=p*vec2(.032,.052)+vec2(.0008,-.011)*t;
    vec2 wave=texture2D(waves,lane).rg-.5;
    vec2 ripple=texture2D(waves,lane*3.8+.11*wave+vec2(.018,.038)*t).gr-.5;
    vec2 wind=texture2D(grain,p*.00091+vec2(.00029,-.00039)*t).rg-.5;
    // Short capillary waves break the reflected edges with world-space
    // detail. The normal map's mip chain filters them at grazing angles.
    vec2 micro=texture2D(waves,p*vec2(.288,.39)+vec2(.029,-.043)*t+.058*ripple).gr-.5;
    wave+=ripple*.63+wind*.22+micro*.8;
    float foam=0.;
    #ifdef ODE
      for(int i=0;i<4;i++){
        vec2 dr=p-ripples[i];
        if(dot(dr,dr)<6.25){
          float radius=length(dr*vec2(.93,1.04))+.126*micro.x;
          float falloff=(1.-smoothstep(.48,2.27,radius))*smoothstep(.04,.34,radius);
          float arc=cos(12.*radius-3.33*t+float(i)*1.75);
          wave+=dr*(arc*.137*falloff);
          foam+=smoothstep(.76,1.,arc)*falloff*max(0.,.56+.54*wind.y);
        }
      }
    #endif
    if(abs(speed)>.012){
      // Local wet edges and a V-shaped train behind the stern. Reverse
      // travel reverses the wave pattern, not just the texture scroll.
      vec2 offset=p-launch.xy;
      float along=dot(offset,launch.zw)*sign(speed);
      if(along>-2.3 && along<13.){
        float across=dot(offset,vec2(launch.w,-launch.z));
        float depth=along+2.2,trail=abs(across)-.064-min(depth,2.4)*.308-max(depth-2.4,0.)*.289;
        float k=abs(speed)*(1.-smoothstep(1.4,13.,along))*smoothstep(.09,.74,depth);
        vec2 grainPos=vec2(across*.16,along*.086-t*.13);
        vec2 eddy=texture2D(waves,grainPos+.058*micro).gb-.5;
        float curl=sin(trail*15.+depth*1.68-4.2*t+10.*eddy.x);
        float front=1.-smoothstep(.035,.61+.058*depth,abs(trail+.118*curl+.82*micro.y+.451*eddy.y));
        wave+=vec2(sign(across)*front,curl)*k*(front*.261);
        float lace=smoothstep(-.067,.12,micro.r-.26*micro.g+.79*eddy.x+.447*eddy.y+.041*curl);
        foam+=k*front*(.11+.4*lace)*(1.-smoothstep(3.,11.,along));
      }
    }
    float raining=air.z;
    if(raining>.01){
      vec2 at=p*2.;
      vec2 n=texture2D(grain,(floor(at)+.5)/256.).gb;
      vec2 d=fract(at)-.22-n*.56;
      float r=length(d),age=fract(t*1.65+n.x*19.);
      wave+=d*(sin(62.*(r-age*.34))*raining*(1.-smoothstep(.02,.29,abs(r-age*.34))))*(1.-age);
    }
    float flake=1.-smoothstep(95.,335.,dist);
    wave*=.26+.74*flake;
    vec3 norm=normalize(vec3(wave.x*.26,1.,wave.y*.37));
    vec3 r=reflect(-dir,norm);
    float glitter=pow(max(0.,dot(r,source)),265.)*1.85+pow(max(0.,dot(r,source)),50.)*.24;
    float fresnel=pow(1.-max(0.,dir.y),3.);
    vec4 clip=toMirror*vec4(wp,1.);
    vec2 uv=clip.xy/max(.0001,clip.w)*.5+.5;
    uv+=wave*vec2(.015,.062)*(.24+smoothstep(.7,18.,dist)*.76);
    vec3 refl=texture2D(glass,clamp(uv,.001,.999)).rgb;
    vec2 edge=min(uv,1.-uv);
    float vis=reflection*smoothstep(0.,.025,min(edge.x,edge.y));
    refl=mix(horizon*(.46+.31*r.y),refl,vis);
    float margin=riverUV.y-abs(riverUV.x)+wave.x*.31;
    float shore=1.-smoothstep(-.1,2.95,margin);
    float shade=(1.-smoothstep(2.8,5.25,abs(p.y-bridge+wave.x*.6)))*.38+shore*.35;
    vec3 base=ink*(.83+wave.x*.36+wave.y*.25+wind.y*.16)*(1.-shade);
    vec3 c=mix(base,refl,clamp(.21+.55*fresnel+.20*wave.y+.07*air.z,.12,.84));
    c*=1.-shore*.32;
    c=mix(c,vec3(.95,.911,.762),clamp(foam*(1.-phase.y*.79)*.615,0.,.8));
    float line=(1.-smoothstep(.0,.14,abs(margin-.22)))*smoothstep(.08,.42,.22+ripple.x+wind.y);
    c+=vec3(.056,.062,.048)*line*(1.-phase.y);
    c+=vec3(.033,.037,.039)*smoothstep(.029,.15,micro.y+.42*wave.x)*flake*(1.-phase.y)*(1.-.6*shore);
    c+=glitter*solar*(1.-shade)*(1.-air.x*.87);
    c+=vec3(.22,.24,.26)*smoothstep(.52,.8,wave.y)*(1.-phase.y)*flake;
    c=mix(c,horizon,1.-exp(-dist*dist*density*density));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

// Rain darkens the earth, snow settles on up-facing parts of opaque roofs and stone.
export function exposed(material, air, cover = 1) {
  if (material.userData.scrollWeather) return material
  material.userData.scrollWeather = true
  const source = material.onBeforeCompile
  const id = material.customProgramCacheKey()
  material.onBeforeCompile = function (shader, gl) {
    source.call(this, shader, gl)
    shader.uniforms.scrollSky = air
    shader.fragmentShader =
      'uniform vec4 scrollSky;\n' +
      shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
      #include <normal_fragment_maps>
      vec3 faceDir=inverseTransformDirection(normal,viewMatrix);
      float frost=smoothstep(.37,.94,faceDir.y)*scrollSky.w;
      diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.29*scrollSky.z),vec3(.79,.85,.9),frost*${(+cover).toFixed(2)});
    `,
      )
  }
  material.customProgramCacheKey = () => id + ' exposed ' + cover
  return material
}
export function makeClimate(scene, config, sun, hemi, accents, waves, waterGeo, reaches) {
  const bian = config.id === 'qingming'
  const [mist, blue, tint, river] = hue[config.id].map((x) => new C(x))
  const grain = makeNoise()
  const target = new T.WebGLRenderTarget(8, 8, { depthBuffer: true, stencilBuffer: false })
  const mirror = new T.PerspectiveCamera()
  const skyU = {
    horizon: { value: mist.clone() },
    zenith: { value: blue.clone() },
    glow: { value: tint },
    source: { value: new V(-0.54, 0.54, -0.71).normalize() },
    air: { value: new T.Vector4() },
    phase: { value: new T.Vector2() },
    seconds: { value: 0 },
    grain: { value: grain },
  }
  const wu = {
    ...skyU,
    density: { value: 0 },
    reflection: { value: 0 },
    toMirror: { value: new T.Matrix4() },
    glass: { value: target.texture },
    waves: { value: waves },
    ink: { value: river.clone() },
    solar: { value: new C() },
    bridge: { value: config.crossing },
    ripples: { value: [] },
    speed: { value: 0 },
    launch: { value: new T.Vector4() },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(1, 36, 18),
    new T.ShaderMaterial({
      uniforms: skyU,
      side: T.BackSide,
      depthWrite: false,
      depthTest: false,
      vertexShader: `varying vec3 ray; void main(){
      ray=position;
      vec4 pos=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      gl_Position=pos.xyww;
    }`,
      fragmentShader: skyFrag,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = -100
  scene.add(sky)
  const water = new T.Mesh(
    waterGeo,
    new T.ShaderMaterial({
      uniforms: wu,
      defines: config.id === 'luoshen' ? { ODE: 1 } : {},
      vertexShader: `
    varying vec3 wp;
    varying vec2 riverUV;
    void main(){
      riverUV=uv;
      wp=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`,
      fragmentShader: waterFrag,
    }),
  )
  water.rotation.x = -Math.PI * 0.5
  water.position.y = -0.43
  water.renderOrder = 2
  scene.add(water)
  const fill = new C(),
    warm = new C('#ffdb94')
  const anchor = new V(9000, 0, 9000)
  if (!bian) {
    sun.shadow.mapSize.set(1536, 1536)
    Object.assign(sun.shadow.camera, {
      near: 2,
      far: 388,
      left: -68,
      right: 68,
      top: 68,
      bottom: -68,
    })
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.bias = -0.00035
    sun.shadow.normalBias = 0.082
    sun.shadow.radius = 2
    sun.shadow.intensity = 0.84
    sun.shadow.autoUpdate = false
  }
  scene.add(sun.target)
  let period = DAY,
    weather = flat(),
    iteration = 0,
    visibility = 1,
    quality = 1
  const proxy = new V(),
    ahead = new V(),
    direction = new V(),
    oldDir = new V(),
    previousEye = new V()
  const viewBounds = new T.Frustum(),
    projection = new T.Matrix4()
  let reflectedAt = -100,
    lightVersion = 0,
    lastLight = -1
  function visibleReach(camera) {
    viewBounds.setFromProjectionMatrix(
      projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    for (const box of reaches) if (viewBounds.intersectsBox(box)) return true
    return false
  }
  function secondsSinceMirror() {
    return Math.abs(skyU.seconds.value - reflectedAt)
  }
  function light(index, air = flat()) {
    lightVersion += period === index ? 1 : 8
    period = index
    weather = air
    const [cloud, fog, rain, snow, dusk, night] = air
    const warmHour = Math.max(dusk, index === EVENING ? 1 : 0)
    const moon = Math.max(night, index === MOON ? 1 : 0)
    skyU.phase.value.set(warmHour, moon)
    skyU.air.value.set(cloud, fog, rain, snow)
    skyU.horizon.value
      .copy(mist)
      .lerp(fill.set('#bed0d5'), cloud)
      .lerp(fill.set('#e5e7df'), fog * 0.6)
      .lerp(fill.set('#ffae75'), warmHour)
      .lerp(fill.set('#445675'), moon)
    skyU.zenith.value
      .copy(blue)
      .lerp(fill.set('#8596a4'), cloud)
      .lerp(fill.set('#f6b69c'), warmHour * 0.62)
      .lerp(fill.set('#0a193b'), moon)
    const source = skyU.source.value
    source.set(-0.57, 0.6 - 0.43 * warmHour, -0.74).normalize()
    scene.fog.color.copy(skyU.horizon.value)
    scene.background.copy(scene.fog.color)
    wu.ink.value.copy(river).multiplyScalar(1 - 0.24 * cloud - 0.22 * warmHour - 0.78 * moon)
    wu.solar.value
      .set('#ffefd4')
      .lerp(warm, warmHour)
      .lerp(fill.set('#9cbae7'), moon)
      .multiplyScalar(1 - 0.75 * moon)
    hemi.color.set('#e9f6fa').lerp(fill.set('#ffdeb6'), warmHour).lerp(fill.set('#bdd5ff'), moon)
    hemi.groundColor.set('#746347').lerp(fill.set('#716e6b'), snow).lerp(fill.set('#544c52'), moon)
    hemi.intensity = (bian ? 1.31 : 1.46) * (1 - 0.66 * moon + 0.12 * cloud)
    sun.color.copy(wu.solar.value)
    sun.intensity = (bian ? 2.05 : 2.56) * (1 - 0.79 * cloud - 0.3 * warmHour) * (1 - 0.15 * moon)
    for (const item of accents)
      item.emissiveIntensity = 0.08 + warmHour * 0.54 + moon * 1.72 + cloud * 0.15
  }
  function atmosphere(time, camera) {
    const y = camera?.position.y ?? 20
    const k = T.MathUtils.smoothstep(y, 10, 224)
    const [cloud, fog, rain, snow] = weather
    const density = bian ? 0.00395 - 0.00287 * k : 0.00335 - 0.0014 * k
    scene.fog.density =
      density + (fog * 0.012 + cloud * 0.0015 + rain * 0.002 + snow * 0.002) * (1 - 0.62 * k)
    wu.density.value = scene.fog.density
    skyU.seconds.value = time
  }
  function setShadows(gl, y) {
    const shadows = quality > 0 && !bian && y < 130
    const previous = sun.castShadow
    sun.castShadow = shadows
    if (gl.shadowMap.enabled !== shadows) {
      gl.shadowMap.enabled = shadows
      gl.shadowMap.type = T.PCFShadowMap
    }
    return previous !== shadows
  }
  function render(gl, camera, realtime = true) {
    const y = camera.position.y
    const changed = setShadows(gl, y),
      dir = skyU.source.value
    camera.getWorldDirection(direction)
    proxy.copy(camera.position).addScaledVector(direction, 22)
    proxy.y = T.MathUtils.clamp(proxy.y, 2, 45)
    if (
      changed ||
      anchor.distanceToSquared(proxy) > 17 * 17 ||
      oldDir.distanceToSquared(dir) > 0.002
    ) {
      oldDir.copy(dir)
      anchor.copy(proxy)
      sun.target.position.copy(anchor)
      sun.position.copy(anchor).addScaledVector(dir, 173)
      sun.shadow.needsUpdate = true
    }
    const compact = quality === 0
    // Low-resolution mirrors share a wider view. The shader reprojects the
    // cached surface using the pose at capture, with fresh ripples every frame.
    const canReflect =
      y < (compact ? 78 : 145) &&
      y > water.position.y + 0.05 &&
      direction.y < 0.54 &&
      ((!compact && !bian) || visibleReach(camera))
    if (canReflect) {
      const wide = Math.min(1.99, Math.max(0.5, camera.aspect))
      const limit = compact ? (realtime ? 272 : 416) : quality === 2 ? 704 : 416
      const width = Math.floor(limit * Math.min(1, wide)),
        height = Math.ceil(width / wide)
      const must =
        !wu.reflection.value ||
        !realtime ||
        quality === 2 ||
        target.width !== width ||
        target.height !== height ||
        (compact
          ? secondsSinceMirror() > (bian ? 0.265 : 0.205) ||
            previousEye.distanceToSquared(camera.position) > 1.2 ||
            ahead.dot(direction) < 0.991 ||
            Math.abs(lastLight - lightVersion) > 6
          : iteration++ % (bian ? 3 : 2) === 0 ||
            previousEye.distanceToSquared(camera.position) > 4 ||
            ahead.dot(direction) < 0.997)
      if (must) {
        reflectedAt = skyU.seconds.value
        lastLight = lightVersion
        target.setSize(width, height)
        previousEye.copy(camera.position)
        ahead.copy(direction)
        mirror.copy(camera, false)
        if (compact) {
          mirror.zoom /= 1.18
          mirror.updateProjectionMatrix()
        }
        mirror.position.y = 2 * water.position.y - y
        direction.y = -direction.y
        mirror.up.set(0, -1, 0)
        mirror.lookAt(proxy.copy(mirror.position).add(direction))
        mirror.updateMatrixWorld()
        wu.toMirror.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
        const old = gl.getRenderTarget(),
          shadowsEnabled = gl.shadowMap.autoUpdate
        const refresh = sun.shadow.needsUpdate
        // Keep the water out of its own render target. The reflected eye is
        // below both banks. Their double-sided bottom faces must be clipped.
        oblique(mirror, water.position.y)
        water.visible = false
        gl.shadowMap.autoUpdate = false
        sun.shadow.needsUpdate = false
        gl.setRenderTarget(target)
        gl.render(scene, mirror)
        gl.setRenderTarget(old)
        water.visible = true
        gl.shadowMap.autoUpdate = shadowsEnabled
        sun.shadow.needsUpdate = refresh
      }
    }
    wu.reflection.value = canReflect ? 1 : 0
    gl.render(scene, camera)
  }
  light(0)
  return {
    light,
    skyU,
    render,
    setShadows,
    ripples: wu.ripples.value,
    wake(boat, speed) {
      const a = boat.rotation.y
      wu.launch.value.set(boat.position.x, boat.position.z, Math.sin(a), Math.cos(a))
      wu.speed.value = Math.tanh(speed * 0.46)
    },
    prepareMirror(gl, eye) {
      gl.setRenderTarget(target)
      void gl.compileAsync(scene, eye)
    },
    atmosphere,
    setQuality: (n) => (quality = n),
    dispose() {
      target.dispose()
      sun.shadow.dispose()
      grain.dispose()
      waves.dispose()
    },
  }
}
const plane = new T.Plane(),
  clip = new T.Vector4(),
  q = new T.Vector4()
// Move the reflected camera's near plane to the river surface (Lengyel).
function oblique(cam, y) {
  plane.normal.set(0, 1, 0)
  plane.constant = -y + 0.035
  plane.applyMatrix4(cam.matrixWorldInverse)
  clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
  const e = cam.projectionMatrix.elements
  q.set(
    (Math.sign(clip.x) + e[8]) / e[0],
    (Math.sign(clip.y) + e[9]) / e[5],
    -1,
    (1 + e[10]) / e[14],
  )
  clip.multiplyScalar(2 / clip.dot(q))
  e[2] = clip.x
  e[6] = clip.y
  e[10] = clip.z + 1
  e[14] = clip.w
}
