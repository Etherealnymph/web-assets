// Small, depth-aware contact shadows for timber joints, figures and eaves.
// A single full-screen pass keeps the mist, water and sky in the same linear
// colour space right up to display conversion. The low tier skips this pass.
import * as T from './vendor/three.module.js'
const finish = `
  uniform sampler2D frame,depthMap;
  uniform vec2 pixel,projection;
  uniform float znear,zfar;
  uniform int quality;
  varying vec2 vUv;
  float readDepth(vec2 xy) {
    float d=texture2D(depthMap,xy).x;
    return znear*zfar/(zfar-d*(zfar-znear));
  }
  vec3 viewPoint(vec2 uv){
    float z=readDepth(uv);
    return vec3((uv*2.-1.)*projection,-1.)*z;
  }
  float occlusion(vec3 pt,vec2 pos){
    // Reject cross-edge gradients before computing the tangent plane.
    vec3 east=viewPoint(pos+vec2(pixel.x,0.))-pt;
    vec3 west=pt-viewPoint(pos-vec2(pixel.x,0.));
    vec3 north=viewPoint(pos+vec2(0.,pixel.y))-pt;
    vec3 south=pt-viewPoint(pos-vec2(0.,pixel.y));
    vec3 dx=abs(east.z)<abs(west.z)?east:west;
    vec3 dy=abs(north.z)<abs(south.z)?north:south;
    vec3 normal=normalize(cross(dx,dy));
    float radius=clamp(.44-.035*pt.z,.48,3.9);
    vec2 range=min(vec2(.056),vec2(radius)/(-pt.z*2.*projection));
    float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0671,.005837))));
    float phi=6.283185*seed;
    vec2 dir=vec2(cos(phi),sin(phi));
    float occ=0.,samples=quality>1?16.:10.;
    for(int j=0;j<16;j++){
      if(float(j)>=samples)break;
      float progress=(float(j)+.32+seed*.5)/samples;
      vec2 uv=pos+dir*max(pixel*1.26,range*progress*progress);
      vec3 diff=viewPoint(uv)-pt;
      float dist=length(diff);
      float c=dot(normal,diff)/(dist+.0001)-.105;
      float smoothness=1.-smoothstep(.03*radius,radius,dist);
      occ+=max(0.,c)*smoothness;
      dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
    }
    return min(.535,occ*(2.43/samples))*(1.-smoothstep(48.,124.,-pt.z));
  }
  void main(){
    vec3 sampleRGB=texture2D(frame,vUv).rgb;
    vec3 here=viewPoint(vUv);
    float ao=0.;
    if(here.z>-124.)ao=occlusion(here,vUv);
    vec3 c=sampleRGB*(1.-ao);
    vec2 coords=vUv*(1.-vUv.yx);
    c*=.945+.082*smoothstep(.0,.052,coords.x*coords.y);
    c+=vec3(.00032,.00062,.00083)*(1.-smoothstep(.0,.07,dot(c,vec3(.25,.70,.05))));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
// Extend the daylight grade onto the original timber and masonry meshes.
export function patina(material, sky) {
  const old = material.onBeforeCompile,
    id = material.customProgramCacheKey()
  material.onBeforeCompile = function (s, gl) {
    old.call(this, s, gl)
    s.uniforms.timberNoise = sky.grain
    s.vertexShader =
      'varying vec3 timberPos;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
      #ifdef USE_INSTANCING
        timberPos=(instanceMatrix*vec4(transformed,1.)).xyz;
      #else
        timberPos=transformed;
      #endif
      #include <project_vertex>
    `,
      )
    s.fragmentShader =
      'varying vec3 timberPos;uniform sampler2D timberNoise;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 p=timberPos;
      vec2 q=vec2(p.x+p.z*.8,p.y-.42*p.z);
      vec4 detail=texture2D(timberNoise,q*.037);
      vec4 dust=texture2D(timberNoise,q*.28);
      float patina=.93+.095*detail.r+.091*dust.a;
      float ring=sin((p.y+p.z*.142)*239.+4.*detail.g);
      patina+=(ring*.047)*smoothstep(.0,.54,diffuseColor.r)*clamp(1.-.16*length(cameraPosition-timberPos),0.,1.);
      diffuseColor.rgb*=patina;
    `,
      )
  }
  material.customProgramCacheKey = () => id + ' woodwash'
  return material
}
export function finishScene(gl) {
  let surface, full, object, camera
  function activate() {
    const depth = new T.DepthTexture(4, 4, T.UnsignedIntType)
    surface = new T.WebGLRenderTarget(4, 4, {
      type: T.HalfFloatType,
      depthTexture: depth,
      stencilBuffer: false,
      samples: Math.min(4, gl.capabilities.maxSamples),
    })
    full = new T.Scene()
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    object = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms: {
          frame: { value: surface.texture },
          depthMap: { value: surface.depthTexture },
          pixel: { value: new T.Vector2() },
          projection: { value: new T.Vector2() },
          znear: { value: 0 },
          zfar: { value: 1 },
          quality: { value: 1 },
        },
        vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
        fragmentShader: finish,
        depthTest: false,
        depthWrite: false,
      }),
    )
    object.frustumCulled = false
    full.add(object)
  }
  function off() {
    if (!surface) return
    surface.dispose()
    object.geometry.dispose()
    object.material.dispose()
    surface = object = full = camera = null
  }

  function canFinish(tier) {
    return (
      tier > 0 &&
      gl.domElement.width * gl.domElement.height <= 3300000 &&
      gl.extensions.has('EXT_color_buffer_float')
    )
  }
  function composite(world, eye, tier, live) {
    const w = gl.domElement.width,
      h = gl.domElement.height
    if (!canFinish(tier)) {
      off()
      world.render(gl, eye, live)
      return
    }
    if (!surface) activate()
    surface.setSize(w, h)
    const u = object.material.uniforms
    u.znear.value = eye.near
    u.zfar.value = eye.far
    u.pixel.value.set(1 / w, 1 / h)
    u.projection.value.set(
      1 / eye.projectionMatrix.elements[0],
      1 / eye.projectionMatrix.elements[5],
    )
    u.quality.value = tier
    const old = gl.getRenderTarget(),
      auto = gl.info.autoReset
    gl.info.autoReset = false
    gl.info.reset()
    gl.setRenderTarget(surface)
    world.render(gl, eye, live)
    gl.setRenderTarget(old)
    gl.render(full, camera)
    gl.info.autoReset = auto
  }
  // Precompile even the switchbacks and buildings that begin outside the
  // cover camera. Match the render target and shadow variant of a normal ride.
  composite.prepare = (world, eye, tier) => {
    if (!gl.compileAsync) return
    const old = gl.getRenderTarget()
    try {
      world.setShadows(gl, 0)
      if (canFinish(tier)) {
        if (!surface) activate()
        void gl.compileAsync(full, camera)
        gl.setRenderTarget(surface)
      } else {
        world.prepareMirror(gl, eye)
        gl.setRenderTarget(old)
      }
      void gl.compileAsync(world.scene, eye)
    } finally {
      gl.setRenderTarget(old)
    }
  }
  return composite
}
