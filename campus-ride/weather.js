/* Weather shared by the campus and scroll scenes. All particles are seeded
 * in world space. They respect the depth buffer and move with the wind, not
 * with the viewer's head. The optional roof atlas shields covered walkways. */
;(() => {
  const names = ['晴朗', '多云', '晨雾', '小雨', '飘雪', '晚霞', '星夜']
  // cloud, extra extinction, rain, snow, dusk, night
  const values = [
    [0, 0, 0, 0, 0, 0],
    [0.71, 0.17, 0, 0, 0, 0],
    [0.42, 1, 0, 0, 0, 0],
    [1, 0.54, 1, 0, 0, 0],
    [0.91, 0.48, 0, 1, 0, 0],
    [0, 0.07, 0, 0, 1, 0],
    [0, 0, 0, 0, 0, 1],
  ]
  const symbols = [
    'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19',
    'M6 19a4.5 4.5 0 0 1-.4-9A6.7 6.7 0 0 1 18.7 11a4 4 0 0 1-.5 8H6Z',
    'M3 9h13m-7 4h12m-17 4h10m1-12h5m-3 12h4M3 13h2',
    'M5 14a4 4 0 0 1 .7-7.9 6.5 6.5 0 0 1 12 .8A3.9 3.9 0 0 1 19 14M9 13l-2 5m6-5-3 8m7-8-2 5',
    'M12 2v20M3.4 7l17.2 10m0-10L3.4 17M9.5 4 12 6.4 14.5 4m-5 16 2.5-2.4 2.5 2.4M4 10.5 7 9 6.8 6m12.9 7.6-3 1.4.2 3m.1-12-.2 3 3 1.5M7 18v-3l-3-1.5',
    'M2 16h20M7 16a5 5 0 0 1 10 0M4 20h16M12 4v3M3.5 8 6 10.5M20.5 8 18 10.5',
    'M20.5 15.2A9 9 0 0 1 9.1 3.8a9 9 0 1 0 11.4 11.4ZM18 2v6m-3-3h6',
  ]
  function icon(i) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + symbols[i] + '"/></svg>'
  }
  function particleField(T) {
    let seed = 97421
    const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296
    const geo = new T.InstancedBufferGeometry()
    geo.setAttribute(
      'position',
      new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3),
    )
    geo.setIndex([0, 1, 2, 0, 2, 3])
    geo.setAttribute(
      'seed',
      new T.InstancedBufferAttribute(Float32Array.from({ length: 4 * 5400 }, rand), 4),
    )
    geo.instanceCount = 5400
    const u = {
      weather: { value: new T.Vector4() },
      time: { value: 0 },
      roofMap: { value: null },
      bounds: { value: new T.Vector4() },
      level: { value: 1 },
    }
    const material = new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: T.DoubleSide,
      vertexShader: `
      uniform vec4 weather,bounds;
      uniform float time,level;
      attribute vec4 seed;
      uniform sampler2D roofMap;
      varying vec2 xy;
      varying float alpha;
      void main(){
        float snow=weather.w;
        float h=mix(1.,.061,snow);
        float span=34.;
        float t=time*(.83+.36*seed.w);
        vec3 p=seed.xyz*span+vec3(t*mix(2.81,.94,snow)+snow*.78*sin(t*1.4+seed.x*198.),-t*18.*h,t*.57+snow*.7*sin(t+seed.z*93.));
        p=mod(p-cameraPosition+span*.5,span)-span*.5;
        float d=length(p);
        alpha=(.25+.53*seed.w)*smoothstep(.6,2.3,d)*(1.-smoothstep(11.,16.8,d));
        vec3 pt=p+cameraPosition;
        if(bounds.z>0.){
          vec2 at=(pt.xz-bounds.xy)*bounds.zw;
          if(min(at.x,at.y)>0.&&max(at.x,at.y)<1.){
            float roof=texture2D(roofMap,at).r*255.;
            if(roof>1.)alpha*=smoothstep(roof-.25,roof+1.,pt.y);
          }
        }
        alpha*= (weather.z*.67+snow)*level;
        vec4 eye=viewMatrix*vec4(pt,1.);
        vec2 dir=(mat3(viewMatrix)*vec3(-.156,1.,-.031)).xy;
        dir=normalize(dir+vec2(.001,0.));
        vec2 across=vec2(-dir.y,dir.x);
        float width=mix(.012,.042,snow)*(.79+seed.w*.45);
        float height=mix(.219,.044,snow)*(.68+seed.w*.6);
        eye.xy+=dir*position.y*height+across*position.x*width;
        xy=position.xy;
        gl_Position=projectionMatrix*eye;
      }`,
      fragmentShader: `
      varying vec2 xy;
      varying float alpha;
      uniform vec4 weather;
      void main(){
        float a=alpha*(1.-smoothstep(.19,1.,length(xy)));
        gl_FragColor=vec4(mix(vec3(.75,.85,.96),vec3(.995),weather.w),a);
      }`,
    })
    material.forceSinglePass = true
    const mesh = new T.Mesh(geo, material)
    mesh.frustumCulled = false
    mesh.renderOrder = 100
    return mesh
  }
  class Weather {
    constructor(T, initial = 0) {
      this.T = T
      this.cloud = new T.Vector4()
      this.tint = new T.Vector2()
      this.seasons = new T.Vector4(0, 0, 1, 0)
      this.dawn = { value: 0 }
      this.elapsed = 0
      this.scene = new T.Scene()
      this.set(initial, true)
    }
    set(i, immediate = false, daypart, season = 2) {
      i = +i
      if (!Number.isInteger(i) || !values[i]) i = 0
      this.index = i
      // Keep the seven original presets usable by the paintings. Campus
      // rides can also mix precipitation, time of day and foliage.
      this.daypart = daypart ?? (i === 5 ? 2 : i === 6 ? 3 : 1)
      this.season = season
      this.target = [
        ...values[i].slice(0, 4),
        +(this.daypart === 2),
        +(this.daypart === 3),
        +(this.daypart === 0),
        ...[0, 1, 2, 3].map((n) => +(season === n)),
      ]
      this.from = this.value?.slice() || this.target
      this.phase = immediate ? 1 : 0
      this.update(0)
    }
    update(dt) {
      this.elapsed += dt
      this.phase = Math.min(1, this.phase + dt * 1.65)
      const v = this.phase,
        x = v * v * (3 - 2 * v)
      if (v < 1 || this.value !== this.target) {
        const a = (this.value =
          v >= 1 ? this.target : this.from.map((q, i) => q + (this.target[i] - q) * x))
        this.cloud.set(a[0], a[1], a[2], a[3])
        this.tint.set(a[4], a[5])
        this.dawn.value = a[6]
        this.seasons.set(a[7], a[8], a[9], a[10])
      }
    }
    get active() {
      return this.phase < 1 || this.index === 3 || this.index === 4
    }
    draw(gl, camera, low = false, roofs = null) {
      if (this.cloud.z + this.cloud.w < 0.001) return
      if (!this.particles) {
        this.particles = particleField(this.T)
        this.scene.add(this.particles)
      }
      const field = this.particles
      field.geometry.instanceCount = low ? 2300 : 5400
      const u = field.material.uniforms
      if (roofs && !u.roofMap.value) {
        const map = new this.T.DataTexture(roofs.pixels, roofs.w, roofs.h, this.T.RedFormat)
        map.needsUpdate = true
        u.roofMap.value = map
        u.bounds.value.set(...roofs.bounds)
      }
      u.weather.value.copy(this.cloud)
      u.time.value = this.elapsed
      u.level.value = low ? 1.38 : 1
      const old = gl.autoClear
      gl.autoClear = false
      gl.render(this.scene, camera)
      gl.autoClear = old
    }
    dispose() {
      const obj = this.particles
      if (!obj) return
      obj.material.uniforms.roofMap.value?.dispose()
      obj.geometry.dispose()
      obj.material.dispose()
      this.scene.remove(obj)
      this.particles = null
    }
  }
  function picker(button, initial, change, host = document.body, count = names.length) {
    const panel = document.createElement('section')
    panel.className = 'weather-picker'
    panel.id = button.id + '-choices'
    panel.setAttribute('aria-label', '选择天气')
    panel.hidden = true
    panel.innerHTML = names
      .slice(0, count)
      .map(
        (name, i) =>
          '<button type="button" data-sky="' +
          i +
          '">' +
          icon(i) +
          '<span>' +
          name +
          '</span></button>',
      )
      .join('')
    host.append(panel)
    let index
    const buttons = Array.from(panel.children)
    const hide = () => {
      panel.hidden = true
      button.setAttribute('aria-expanded', false)
    }
    const apply = (i) => {
      index = i
      button.innerHTML = icon(i) + '<span>' + names[i] + '</span>'
      button.title = '切换天气 (Y)　·　' + names[i]
      button.setAttribute('aria-label', '切换天气，当前' + names[i])
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', j === i))
    }
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          hide()
          change(i)
          button.blur()
          b.blur()
        }),
    )
    apply(initial)
    button.setAttribute('aria-controls', panel.id)
    button.onclick = () => {
      if (!panel.hidden) {
        hide()
        return
      }
      panel.hidden = false
      button.setAttribute('aria-expanded', true)
      const bound = host.getBoundingClientRect(),
        at = button.getBoundingClientRect()
      const w = panel.offsetWidth,
        h = panel.offsetHeight
      const y = at.bottom - bound.top + 8
      panel.style.top = Math.max(6, Math.min(y, bound.height - h - 7)) + 'px'
      panel.style.left =
        Math.max(7, Math.min(at.right - bound.left - w * 0.7, bound.width - w - 7)) + 'px'
    }
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (!panel.hidden && !button.contains(e.target) && !panel.contains(e.target)) hide()
      },
      true,
    )
    document.addEventListener(
      'keydown',
      (e) => {
        if (!panel.hidden && e.key === 'Escape') {
          hide()
          e.preventDefault()
          e.stopImmediatePropagation()
          button.focus()
        } else if (!panel.hidden && !['Tab', 'Enter', 'Shift', ' '].includes(e.key)) hide()
      },
      true,
    )
    window.addEventListener('resize', hide)
    return {
      panel,
      apply,
      hide,
      cycle: () => {
        hide()
        change((index + 1) % count)
      },
    }
  }
  window.TourWeather = { Weather, names, values, icon, picker }
})()
