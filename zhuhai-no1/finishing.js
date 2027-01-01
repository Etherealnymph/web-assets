/* Materials for the supplied campus. glTF baseColorFactors are linear.
 * Colour images are sampled in their original top-down UV orientation.
 * The sky, sunlight, two shadow maps and precipitation follow the existing tour.
 */
;((Z, C) => {
  const { T, World } = C
  // A cold specular edge on the polished running surfaces makes the
  // guideway legible at night without placing lights in the school.
  C.facadeLighting = `
    if(tag==97.)c+=night*vec3(.168,.224,.263)*(.41+.59*max(0.,N.y))*
      (1.-smoothstep(30.,170.,dist));
  `
  async function decodeImage(base64) {
    const bytes = Uint8Array.fromBase64
      ? Uint8Array.fromBase64(base64)
      : Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
    return createImageBitmap(new Blob([bytes]), { colorSpaceConversion: 'none' })
  }
  async function surfaces(raw) {
    const n = 384,
      data = new Uint8Array(n * n * 4 * raw.length)
    const c = C.canvas(n, n).getContext('2d', { willReadFrequently: true })
    c.imageSmoothingQuality = 'high'
    for (let i = 0; i < raw.length; i += 5) {
      const batch = await Promise.all(raw.slice(i, i + 5).map(decodeImage))
      for (let j = 0; j < batch.length; j++) {
        const bitmap = batch[j]
        c.clearRect(0, 0, n, n)
        c.drawImage(bitmap, 0, 0, n, n)
        data.set(c.getImageData(0, 0, n, n).data, (i + j) * n * n * 4)
        bitmap.close()
      }
    }
    c.canvas.width = 1
    const tex = new T.DataArrayTexture(data, n, n, raw.length)
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.generateMipmaps = true
    tex.minFilter = T.LinearMipmapLinearFilter
    tex.magFilter = T.LinearFilter
    tex.anisotropy = 4
    tex.needsUpdate = true
    return tex
  }
  function palette(materials) {
    const data = new Float32Array(materials.length * 12)
    for (let i = 0; i < materials.length; i++) {
      const m = materials[i],
        p = i * 12
      let type = 0
      if (/Leaf|Foliage|Tree|Hedge|Grass|Garden|Fern|Lawn|Shrub/.test(m.name)) type = 1
      if (/Pane|Glass|Window|Sash|Frost/.test(m.name)) type = 2
      if (/Pond|Lake/.test(m.name)) type = 3
      if (/Lamp|RoomStrip|LightPanel|LitScreen|LED/.test(m.name)) type = 4
      if (
        /Terrazzo|FloorTile|Chalk|Ceiling|Cement|HallTile|Office|Paper|WallBoard|Dado/.test(m.name)
      )
        type = 5
      if (m.name === 'Links' || m.name === 'Nylon') type = m.name === 'Links' ? 6 : 7
      data.set(m.rgba, p)
      data.set([m.texture, m.rough, m.metal, type], p + 4)
      data.set(m.light || [0, 0, 0], p + 8)
    }
    const t = new T.DataTexture(data, 3, materials.length, T.RGBAFormat, T.FloatType)
    t.needsUpdate = true
    return t
  }
  const vertex = `
    attribute float paint;
    varying vec3 wPos;
    varying vec3 N;
    varying vec2 coord;
    flat varying float idx;
    void main() {
      mat4 obj=modelMatrix;
      #ifdef USE_INSTANCING
        obj=obj*instanceMatrix;
      #endif
      vec4 p=obj*vec4(position,1.);
      vec3 n=normal;
      #ifdef USE_INSTANCING
        n/=max(vec3(.0001),vec3(dot(obj[0].xyz,obj[0].xyz),dot(obj[1].xyz,obj[1].xyz),dot(obj[2].xyz,obj[2].xyz)));
      #endif
      N=normalize(mat3(obj)*n);
      wPos=p.xyz; coord=uv; idx=paint;
      gl_Position=projectionMatrix*viewMatrix*p;
    }
  `
  const fragment =
    `
    precision highp sampler2DArray;
    uniform sampler2DArray swatches;
    uniform sampler2D palette;
    uniform float lights;
    uniform float slab;
    uniform vec2 altitude;
    uniform vec4 extent;
    varying vec3 wPos;
    varying vec3 N;
    varying vec2 coord;
    flat varying float idx;
  ` +
    World.shading +
    `
    void main() {
      if(pass==1){gl_FragColor=vec4(1.);return;}
      if(slab>.5 && (wPos.y<altitude.x||wPos.y>altitude.y||wPos.x<extent.x||wPos.z<extent.y||wPos.x>extent.z||wPos.z>extent.w)) discard;
      vec3 delta=wPos-cameraPosition;
      float dist=max(.01,length(delta));
      vec3 ray=delta/dist;
      vec3 n=normalize(N);
      if(dot(n,ray)>.0)n=-n;
      int id=int(idx+.5);
      vec4 base=texelFetch(palette,ivec2(0,id),0);
      vec4 flags=texelFetch(palette,ivec2(1,id),0);
      vec3 glow=texelFetch(palette,ivec2(2,id),0).rgb;
      float type=flags.w;
      vec3 col=sqrt(max(base.rgb,vec3(0.)));
      vec2 dx=dFdx(coord),dy=dFdy(coord);
      if(flags.x>=0.){
        vec3 imprint=textureGrad(swatches,vec3(coord,flags.x),dx,dy).rgb;
        col*=imprint;
      }
      // Wire spacing in metres. Integrating across a full pixel keeps the mesh
      // stable as the camera moves along the chain-link fence.
      if(type>5.5){
        vec2 grid=vec2(dot(wPos.xz,vec2(n.z,-n.x)),wPos.y);
        if(type==6.)grid=vec2(grid.x+grid.y,grid.x-grid.y)/.139;
        else grid/= .052;
        vec2 step=max(fwidth(grid),vec2(.0001));
        float wire=type==6.?.027:.037;
        vec2 nearWire=abs(fract(grid+.5)-.5);
        vec2 a=clamp((wire+.5*step-nearWire)/step,0.,1.);
        a=min(a,vec2(2.*wire)/step);
        a=mix(a,vec2(2.*wire),smoothstep(vec2(.32),vec2(1.05),step));
        base.a=(1.-(1.-a.x)*(1.-a.y))*.93;
        if(base.a<.008)discard;
      }
      float night=lightPhase.y;
      float gold=lightPhase.x;
      float up=max(0.,n.y);
      if(type==1.){
        if(slab>.5)discard;
        float k=sin(wPos.x*.67+wPos.y*.19+sin(wPos.z*.56))*.5+.5;
        col*=vec3(1.)+seasons.x*vec3(.075,.124,.016);
        col=mix(col,col*vec3(1.83,.94,.68)+vec3(.12,.016,0.),seasons.z*(.33+.56*k));
        col=mix(col,vec3(dot(col,vec3(.3,.54,.16)))*vec3(1.12,1.1,.92),seasons.w*.63);
      }
      float ndl=max(0.,dot(n,sun));
      float shade=lookup(ndl,n);
      vec3 reflection=reflect(ray,n);
      vec3 bounce=mix(vec3(.46,.398,.345),vec3(.59,.654,.732),n.y*.5+.5);
      bounce+=.039*dot(n,vec3(-.59,.17,.65));
      if(type==5.) bounce+=vec3(.067,.067,.055)*lights;
      vec3 ambient=mix(bounce,vec3(.129,.179,.294),night);
      ambient+=gold*vec3(.023,-.052,-.105);
      vec3 direct=mix(vec3(1.,.948,.837),vec3(1.13,.58,.31),gold+.62*dawn);
      float strength=(1.-.79*weather.x-.12*weather.y)*(1.-.91*night);
      vec3 diffuse=ambient+shade*ndl*direct*.671*strength;
      float sheen=pow(max(0.,dot(sun,reflection)),mix(112.,8.,flags.y));
      float wet=weather.z*up;
      float spec=(.053+.17*wet+.28*flags.z)*sheen*shade*strength;
      if(type==2. || type==3.){
        float grazing=1.-abs(dot(ray,n));
        float fresnel=.085+.45*grazing*grazing;
        vec3 air=horizonAir(reflection);
        if(type==3.){
          float waves=sin(wPos.x*12.+wPos.z*3.+now*1.8)*sin(wPos.z*18.-now*.93);
          fresnel+=.124+.064*waves;
          spec+=.026*waves;
        }
        col=mix(col,air,fresnel);
        if(type==2. && base.a>.9)col=mix(col,vec3(1.29,1.02,.64),night*.44*lights);
      }
      vec3 lit=col*sqrt(max(vec3(.043),diffuse))+spec;
      if(night>0. && lampSpace.z>0.){
        vec2 uv=(wPos.xz-lampSpace.xy)*lampSpace.zw;
        float lamp=texture2D(lampMap,uv).r;
        lit+=night*lamp*vec3(.46,.343,.183)*max(.15,up)*lights;
      }
      lit+=min(vec3(.87),glow*(.24+.47*night))*lights;
      float snow=weather.w*max(0.,up-.09)*(.27+.61*shade);
      lit=mix(lit,vec3(.905,.942,.982)*sqrt(max(vec3(.12),diffuse)),snow);
      if(slab>.5)lit=col*(.81+up*.245+.074*ndl);
      else lit=finish(lit,ray,dist);
      gl_FragColor=vec4(lit,base.a);
    }
  `
  function prepare(world, scene) {
    if (world.campusMaterials) return world.campusMaterials
    const u = Object.assign(world.u, {
      palette: { value: palette(scene.materials) },
      swatches: { value: null },
      lights: { value: 1 },
      slab: { value: 0 },
      extent: { value: new T.Vector4() },
      altitude: { value: new T.Vector2(-50, 80) },
    })
    const make = (blend) =>
      new T.ShaderMaterial({
        uniforms: u,
        side: T.DoubleSide,
        transparent: blend,
        depthWrite: !blend,
        forceSinglePass: true,
        vertexShader: vertex,
        fragmentShader: fragment,
      })
    world.campusMaterials = [make(false), make(true)]
    return world.campusMaterials
  }
  Z.finishes = async (world, scene, images) => {
    const mats = prepare(world, scene)
    world.u.swatches.value = await surfaces(images)
    return mats
  }
  // Short-range contact shadows resolve the feet of desks, steps and railings.
  // Reconstruct the visible surfaces from depth instead of changing the mesh.
  const contactShader = `
    uniform sampler2D viewColour;
    uniform highp sampler2D depthMap;
    uniform vec4 cameraData;
    uniform vec2 pixel;
    uniform float strength;
    varying vec2 vUv;

    vec3 viewPoint(vec2 q) {
      float s=texture2D(depthMap,q).r;
      float z=cameraData.x/(1.-s*cameraData.y);
      return vec3((q*2.-1.)*cameraData.zw,-1.)*z;
    }
    float cover(vec3 v,vec3 norm,float radius){
      float length2=max(.0000001,dot(v,v));
      float rise=dot(v,norm);
      return max(0.,(rise-.0017)*inversesqrt(length2)-.042)
        *max(0.,1.-length2/(radius*radius));
    }
    void main(){
      vec4 surface=texture2D(viewColour,vUv);
      gl_FragDepth=texture2D(depthMap,vUv).r;
      vec3 centre=viewPoint(vUv);
      float d=-centre.z;
      if(d>46.){gl_FragColor=surface;return;}
      // Use the closer neighbour on each axis so a distant wall cannot
      // tilt the normal on the edge of a desk, banister or window frame.
      vec3 left=centre-viewPoint(vUv-vec2(pixel.x,0.));
      vec3 right=viewPoint(vUv+vec2(pixel.x,0.))-centre;
      vec3 bottom=centre-viewPoint(vUv-vec2(0.,pixel.y));
      vec3 top=viewPoint(vUv+vec2(0.,pixel.y))-centre;
      vec3 normal=normalize(cross(abs(left.z)<abs(right.z)?left:right,
          abs(top.z)<abs(bottom.z)?top:bottom));
      float radius=clamp(.31+.024*d,.32,.82);
      float width=clamp(radius/(2.*d*cameraData.w*pixel.y),4.,82.);
      vec2 dir=vec2(.853,.522);
      float sum=0.;
      // Opposing taps have no time-dependent jitter when the camera turns.
      for(int i=0;i<10;i++){
        float ring=(float(i)+.84)*.1;
        vec2 offset=floor(dir*(1.16+ring*ring*width)+.5)*pixel;
        sum+=cover(viewPoint(vUv+offset)-centre,normal,radius);
        sum+=cover(viewPoint(vUv-offset)-centre,normal,radius);
        dir=mat2(.362374,.932033,-.932033,.362374)*dir;
      }
      float shade=min(.39,sum*.074)*strength*(1.-smoothstep(18.,46.,d));
      surface.rgb*=1.-shade*vec3(.98,1.,1.02);
      gl_FragColor=surface;
    }
  `
  function createContactShadows(world) {
    const { gl, w, h } = world
    const target = new T.WebGLRenderTarget(w, h, {
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter,
      depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType),
      samples: Math.min(4, gl.capabilities.maxSamples),
    })
    const u = {
      viewColour: { value: target.texture },
      depthMap: { value: target.depthTexture },
      pixel: { value: new T.Vector2() },
      cameraData: { value: new T.Vector4() },
      strength: { value: 1 },
    }
    const material = new T.ShaderMaterial({
      uniforms: u,
      depthWrite: true,
      depthTest: true,
      depthFunc: T.AlwaysDepth,
      vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: contactShader,
    })
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
    quad.frustumCulled = false
    return { quad, target, u }
  }
  function composeFrame(scene, cam) {
    const { gl, level, w, h } = this
    // The shader fades with view depth. Keep one pipeline across the
    // roofline so a climb does not force a second full scene upload.
    if (level === 0 || !gl.capabilities.isWebGL2 || w * h > 6400000) {
      if (this.contact && level === 0) {
        const { quad, target } = this.contact
        target.dispose()
        quad.geometry.dispose()
        quad.material.dispose()
        this.contact = null
      }
      gl.render(scene, cam)
      return
    }
    const { target, quad, u } = (this.contact ??= createContactShadows(this))
    if (target.width !== w || target.height !== h) target.setSize(w, h)
    u.pixel.value.set(1 / w, 1 / h)
    const proj = cam.projectionMatrix.elements
    u.cameraData.value.set(cam.near, 1 - cam.near / cam.far, 1 / proj[0], 1 / proj[5])
    gl.setRenderTarget(target)
    gl.clear()
    gl.render(scene, cam)
    gl.setRenderTarget(null)
    gl.render(quad, cam)
  }
  // Warm the active scene and shadow targets during decompression.
  C.World = class ModelView extends World {
    composeFrame(scene, cam) {
      composeFrame.call(this, scene, cam)
    }
    async precompile() {
      const { gl, cam } = this
      if (!gl.compileAsync || !window.ZhScene || !gl.extensions.has('KHR_parallel_shader_compile'))
        return
      const mats = prepare(this, window.ZhScene)
      if (this.level > 0) this.contact = createContactShadows(this)
      if (!this.hills) C.relief(this)
      const tmp = new T.Scene(),
        g = new T.BoxGeometry(0.2, 0.2, 0.2)
      const instance = new T.InstancedMesh(g, mats[0], 1)
      const target = new T.WebGLRenderTarget(2, 2)
      const prior = gl.getRenderTarget()
      try {
        const attr = new T.BufferAttribute(new Uint16Array(g.attributes.position.count), 1)
        g.setAttribute('paint', attr)
        tmp.add(
          new T.Mesh(this.sky.geometry, this.sky.material),
          new T.Mesh(g, mats[0]),
          new T.Mesh(g, mats[1]),
          instance,
          new T.Mesh(g, this.mat.solid),
          new T.Mesh(g, this.mat.branches),
          new T.Mesh(g, this.mat.water),
        )
        if (this.hills) tmp.add(new T.Mesh(this.hills.geometry, this.hills.material))
        const screen = gl.compileAsync(this.contact ? this.contact.quad : tmp, cam)
        gl.setRenderTarget(target)
        const offscreen = gl.compileAsync(tmp, cam)
        gl.setRenderTarget(prior)
        await Promise.all([screen, offscreen])
      } catch (error) {
        // A normal first draw falls back to compiling any outstanding variants.
        console.warn('材质预热未完成', error)
      } finally {
        if (gl.getRenderTarget() === target) gl.setRenderTarget(prior)
        target.dispose()
        instance.dispose()
        g.dispose()
        tmp.clear()
      }
    }
  }
})(window.ZhCampus, window.Campus)
