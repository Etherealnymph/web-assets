/* Colour-managed, purpose-built outdoor renderer. All material colours in this
 * shader are display RGB. Sun response is evaluated in approximate linear light. */
;(() => {
  const { T, vec, clamp, rng, canvas } = Campus
  const terrainNoise = `
uniform sampler2D grit;
uniform vec3 sun;
uniform float now;
uniform vec4 weather;
uniform vec2 lightPhase;
uniform vec4 lampSpace;
uniform sampler2D lampMap;
vec3 airTint(vec3 c,vec3 ray){
 float sunset=lightPhase.x,night=lightPhase.y;
 c=mix(c,vec3(.69,.756,.79),weather.x*.7);
 c=mix(c,vec3(.875,.88,.86),weather.y*.57);
 float hot=pow(max(0.,dot(ray,sun)),4.);
 c=mix(c,mix(vec3(.905,.54,.478),vec3(1.05,.694,.404),hot),sunset);
 return mix(c,vec3(.102,.161,.264)+hot*vec3(.072,.096,.142),night);
}
float sat(float x){return clamp(x,0.,1.);}
float rnd(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z);}
float n2(vec2 p){return texture2D(grit,p/256.).r;}
float fbm(vec2 p){
 vec2 q=mat2(.8,.6,-.6,.8)*p;
 return n2(p)*.46+n2(q*2.35)*.26+n2(p*5.1)*.17+n2(q*11.2)*.08+n2(p*24.)*.03;
}
vec3 sky(vec3 d){
 float h=max(d.y,.0),f=pow(h,.43);
 vec3 c=mix(vec3(.99,.943,.84),vec3(.376,.637,.897),sat(f*1.57));
 c=mix(c,vec3(.106,.35,.638),smoothstep(.23,1.,h)*.88);
 float mu=max(0.,dot(sun,d));
 vec2 q=(d.xz*1.32)/(.018+h)+vec2(-.006*now,1.);
 float w=fbm(q*1.1),w2=fbm(q*1.1+sun.xz*.18);
 float cover=smoothstep(.475,.688,w)*smoothstep(.008,.14,h);
 vec3 cloud=mix(vec3(.986,.979,.94),vec3(.673,.779,.87),sat((w2-w)*3.+(w-.56)*1.8));
 c=mix(c,cloud,cover*.92);
 float glow=pow(mu,11.)*.103+pow(mu,115.)*.22+pow(mu,1600.)*.42+smoothstep(.99978,.99985,mu);
 c+=vec3(1.,.76,.43)*glow;
 if(weather.x>.001||weather.y>.001){
  float bank=smoothstep(.365,.602,w+w2*.136);
  vec3 overcast=mix(vec3(.61,.69,.773),vec3(.33,.436,.54),f);
  overcast+=vec3(.19,.148,.114)*bank-.144*(w2-w);
  c=mix(c,overcast,weather.x);
  c=mix(c,vec3(.853,.861,.861),weather.y*(1.-.53*h));
 }
 if(lightPhase.x>.001){
  vec3 late=mix(vec3(1.,.662,.401),vec3(.492,.35,.542),smoothstep(.0,.42,h));
  late=mix(late,vec3(.137,.176,.364),smoothstep(.17,.86,h));
  late+=pow(mu,6.)*vec3(.327,.168,.091);
  late=mix(late,mix(vec3(.435,.287,.388),vec3(1.11,.63,.366),sat(.72+w-w2*1.19+mu*.35)),cover);
  late+=vec3(1.,.65,.252)*(pow(mu,41.)*.48+pow(mu,2300.)*.4+smoothstep(.99939,.99951,mu));
  c=mix(c,late,lightPhase.x);
 }
 if(lightPhase.y>.001){
  vec3 night=mix(vec3(.131,.202,.335),vec3(.018,.031,.086),min(1.,f*1.13));
  vec2 st=d.xz/(1.+abs(d.y))*240.;
  float flicker=rnd(floor(st));
  float star=(1.-smoothstep(.01,.195,length(fract(st)-.5)))*smoothstep(.971,.999,flicker);
  night+=star*smoothstep(.025,.42,h)*vec3(.69,.76,1.)*(1.-cover);
  night+=vec3(.057,.083,.111)*cover;
  night+=vec3(.501,.701,1.)*(pow(mu,12.)*.14+pow(mu,290.)*.19+1.55*smoothstep(.99961,.99973,mu));
  c=mix(c,night,lightPhase.y);
 }
 return c;
}
`
  const vs = `
 attribute vec4 ink;
 varying vec3 wPos;
 varying vec4 vInk;
 varying vec2 coord;
 uniform float now;
 void main(){
   vec4 w=modelMatrix*vec4(position,1.);
   #ifdef GROVE
   w.xz+=vec2(.025,.02)*sin(.75*now+position.y*1.2+position.z*.81+position.x*.36)*min(1.,max(0.,position.y)*.1);
   #endif
   wPos=w.xyz;vInk=ink;coord=uv;
   #ifndef GROVE
   if(abs(ink.a*255.-54.)<.45){
    // Restore the web material on the upstream south gate's flag mesh.
    float u=clamp((w.x-.091)/3.76,0.,1.), v=(24.343-w.y-.24*u)/2.6;
    coord=vec2(u*30.,v*20.);
    w.z+=u*(.22*sin(8.*u-2.6*now+v*.5)+.1*sin(14.*u-3.3*now+v*1.4));
    wPos=w.xyz;
   }
   #endif
   gl_Position=projectionMatrix*viewMatrix*w;
 }`
  const lighting = `
uniform mat4 closeSun,wideSun;
uniform sampler2D shadeA,shadeB,shadePeople;
uniform bool people;
uniform vec2 texel;
uniform bool detailed;
uniform int pass;
uniform float mist;uniform float waterHeight;uniform float clearView;
float shadow(sampler2D s,vec3 q,float stepSize,float bias){
 // A tent-filtered percentage-closer test. The sampling pattern follows the texel grid.
 vec2 i=floor(q.xy/stepSize-.5),f=fract(q.xy/stepSize-.5);
 float h=q.z-bias;
 vec2 p=(i+.5)*stepSize;
 float a=step(h,texture2D(s,p).r),b=step(h,texture2D(s,p+vec2(stepSize,0.)).r);
 float c=step(h,texture2D(s,p+vec2(0.,stepSize)).r),d=step(h,texture2D(s,p+vec2(stepSize)).r);
 return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}
float lookup(float ndl,vec3 n){
 vec3 s=(closeSun*vec4(wPos+n*.058,1.)).xyz*.5+.5;
 float e=max(abs(s.x-.5),abs(s.y-.5)),a=1.;
 if(e<.5){
 float b=.00009+.00025*(1.-ndl);
 a=shadow(shadeA,s,texel.x,b);
 if(detailed){
 float k=texel.x*.8;
 a=(a*1.6+shadow(shadeA,s+vec3(k,0.,0.),texel.x,b)+shadow(shadeA,s+vec3(-k,0.,0.),texel.x,b)+shadow(shadeA,s+vec3(0.,k,0.),texel.x,b)+shadow(shadeA,s+vec3(0.,-k,0.),texel.x,b))/5.6;
 }}
 #ifndef STUDENT
 if(people&&wPos.y<3.25)a=min(a,shadow(shadePeople,s,.0009765625,.00004));
 #endif
 if(e<=.428)return a;
 vec3 p=(wideSun*vec4(wPos+n*.22,1.)).xyz*.5+.5;
 float j=max(abs(p.x-.5),abs(p.y-.5)),z=1.;
 if(j<.5)z=mix(shadow(shadeB,p,texel.y,.00033+.00075*(1.-ndl)),1.,smoothstep(.42,.5,j));
 return mix(a,z,smoothstep(.428,.495,e));
}
vec3 finish(vec3 c, vec3 ray, float dist){
 float ht=max(0.,wPos.y);
 // Aerial views pass through a shallower column of near-ground haze.
 float fogDist=dist*(1.-clearView*smoothstep(.01,.79,-ray.y)*.737)*(1.+weather.y*4.4);
 float amount=1.-exp(-pow(fogDist*mist*.00149,1.34)*(1.-.24*smoothstep(0.,90.,ht)));
 vec3 air=mix(vec3(.72,.816,.884),vec3(.99,.912,.77),.83*pow(max(0.,dot(ray,sun)),4.5));
 c=mix(c,airTint(air,ray),amount);
 c+=vec3(1.,.74,.42)*(.048*pow(max(0.,dot(ray,sun)),5.0));
 float dither=(rnd(gl_FragCoord.xy)-.5)*.005;
 return clamp((c-.42)*1.042+.42+dither,.0,1.);
}
`
  const fs =
    `
varying vec3 wPos;
varying vec4 vInk;
varying vec2 coord;
` +
    terrainNoise +
    lighting +
    `
#ifdef GROVE
uniform sampler2D canopy;
#else
uniform sampler2D occlusion;
uniform vec4 aoBounds;
#endif
float line(float x,float k){float f=max(fwidth(x),.00001);return (1.-smoothstep(k,k+f,abs(fract(x+.5)-.5)))*(1.-smoothstep(.2,.68,f));}
float starAt(vec2 p,vec2 center,float r,vec2 aim){
 vec2 d=p-center;
 float a=atan(d.y,d.x)-atan(aim.y,aim.x);
 float b=abs(mod(a+.628318531,1.25663706)-.628318531);
 float dist=length(d)*cos(1.25663706-b)-.309017*r;
 return 1.-smoothstep(-.06,.06,dist);
}
float boxMask(vec2 q,vec2 edge){
 vec2 g=max(fwidth(coord),vec2(.00002));
 vec2 m=1.-smoothstep(edge-g*.45,edge+g*.55,abs(q));
 return m.x*m.y;
}
void main(){
 if(pass==2 && wPos.y<waterHeight-.012)discard;
 vec3 col=vInk.rgb;
 #ifdef GROVE
 vec4 leaf=texture2D(canopy,coord);
 if(leaf.a<.325)discard;
 col*=leaf.rgb/max(.01,leaf.a);
 col*=.9+.17*n2(wPos.xz*2.8);
 #endif
 if(pass==1){gl_FragColor=vec4(1.);return;}
 float tag=floor(vInk.a*255.+.5);
 vec3 eye=cameraPosition-wPos;
 float dist=length(eye);eye=normalize(eye);
 vec3 N=normalize(cross(dFdx(wPos),dFdy(wPos)));
 float ndl=max(0.,dot(N,sun));
 float patches=0.;float glass=0.,metal=0.,occlude=1.,glow=0.,trans=0.,windowLight=0.;
 #ifdef GROVE
 ndl=.47+.19*abs(dot(sun,N));
 trans=.58;
 N=vec3(0.,1.,0.);
 #else
 vec2 ground=wPos.xz,uv=abs(N.y)>.64?ground:vec2(abs(N.x)>.62?wPos.z:wPos.x,wPos.y);
 float nearFade=1.-smoothstep(28.,160.,dist);
 float grain=texture2D(grit,uv*.30).g-.5;
 patches=n2(uv*.31)-.5;
 if(tag>=100.&&tag<111.){
 // Facades. The geometry supplies physical bay and floor counts, including recessed offices and dormitories.
 vec2 p=fract(coord)-.5;float dorm=step(101.5,tag);
 float horizontal=step(103.5,tag);
 float tower=1.-step(.3,abs(tag-101.));
 vec2 size=mix(vec2(.335,.326),vec2(.393,.29),dorm);
 size=mix(size,vec2(.244,.37),tower);
 size=mix(size,vec2(.51,.336),horizontal);
 float hole=boxMask(p,size),inner=boxMask(p,size-vec2(.029,.031));
 float shadowBox=boxMask(p-vec2(.028,-.06),size-vec2(.049,.067));
 float random=rnd(floor(coord)+floor(vInk.rg*255.+.49)*.81);
 float floorLine=1.-smoothstep(.005,.031,abs(p.y+.395));
 col*=1.-floorLine*(.04+.048*nearFade);
 float stripe=max(line(coord.y,.026),line(coord.y+.082,.011)*.8);
 col*=1.-stripe*.13-max(line(coord.x,.005),line(coord.y*4.,.008))*.042*nearFade;
 col=mix(col,col*.75,hole);
 vec3 pane=mix(vec3(.115,.178,.22),vec3(.283,.401,.479),random);
 pane=mix(pane,vec3(.485,.55,.564),step(.82,random)*.56);
 float innerLines=max(line(coord.x*mix(2.,3.,dorm),.015),line(coord.y-.66,.014));
 pane=mix(pane,vec3(.55,.578,.566),innerLines*.78);
 float trim=boxMask(p+vec2(.0,.015),size-vec2(.054,.039));
 // Blinds and the soft shadow of each window reveal break up long elevations.
 float blind=step(.68,random)*(1.-smoothstep(.03,.11,p.y+random*1.7-1.31))*(1.-smoothstep(.08,.25,fwidth(coord.y)));
 pane=mix(pane,vec3(.65,.65,.60)*(1.-.14*line(coord.y*16.,.15)),blind*.39*trim);
 pane*=mix(.55,1.,shadowBox);
 pane+=.048*vec3(.64,.8,1.)*trim*smoothstep(-.2,.31,p.y);
 float sill=boxMask(p+vec2(0.,size.y+.024),vec2(size.x+.022,.02));
 col=mix(col,col*.68,sill*.7);
 col=mix(col,vec3(.94,.87,.77),boxMask(p+vec2(0.,size.y),vec2(size.x+.018,.012))*.51);
 
 col=mix(col,pane,inner);glass=inner;
 windowLight=inner*(1.-.74*innerLines)*smoothstep(.43,.68,random)*(.64+.36*random)*(.86+.14*p.y);
 float low=step(0.5,tag-104.);
 occlude*=.86+.14*smoothstep(.0,6.,wPos.y);
 if(low>.5)col*=.86;
 }else if(tag==10.||tag==11.||tag==66.||tag==90.||tag==91.){
 float broad=fbm(ground*.09);
 float fleck=n2(ground*3.2);
 col*=.84+.32*broad+.154*(fleck-.5)+.165*grain;
 col=mix(col,col*vec3(1.12,.99,.81),smoothstep(.53,.68,broad));
 if(tag==66.)col*=.985+.035*sin(ground.x*.8+ground.y*.77);
 if(tag==91.){col*=1.+grain*.17;trans=.17;}
 }else if(tag==12.||tag==13.||tag==92.){
 col*=.99+.095*patches+.125*grain + .088*(n2(uv*7.)-.5)*nearFade;
 }else if(tag==14.||tag==15.||tag==16.||tag==18.||tag==93.){
 vec2 cell=uv*vec2(.91,1.82);
 float grid=max(line(cell.x,.006),line(cell.y,.008));
 col*=(.999+.04*grain+.05*patches+.056*(rnd(floor(cell))-.5)*nearFade)*(1.-.21*grid);
 }else if(tag==25.||tag==94.){
 col*=1.+.045*grain+.05*patches-.09*line(uv.x*4.2,.052)-.08*line(uv.y*3.,.032);
 }else if((tag>=30.&&tag<=32.)||tag==76.||tag==87.||tag==95.){
 glass=1.;col=mix(col,vec3(.158,.265,.329),.35);
 }else if(tag==26.||tag==27.||tag==96.||tag==97.){metal=tag==97.?1.:.7;}
 else if(tag>=40.&&tag<=49.){trans=.3;col*=1.+grain*.105+patches*.14;}
 else if(tag==54.){
 float stars=starAt(coord,vec2(5.,5.),3.,vec2(0.,-1.));
 stars+=starAt(coord,vec2(10.,2.),1.,vec2(-5.,3.));
 stars+=starAt(coord,vec2(12.,4.),1.,vec2(-7.,1.));
 stars+=starAt(coord,vec2(12.,7.),1.,vec2(-7.,-2.));
 stars+=starAt(coord,vec2(10.,9.),1.,vec2(-5.,-4.));
 col=mix(vec3(.89,.085,.075),vec3(1.,.88,.13),sat(stars));trans=.47;
 }
 else if((tag>=55.&&tag<=58.)||tag==98.||tag==77.){glow=.8;}
 else{
 col*=.994+.047*grain+.035*patches;
 if(tag==4.||tag==1.||tag==99.){float tile=max(line(uv.x*.88,.005),line(uv.y*1.75,.01));col*=1.-.057*tile;}
 if(tag==85.)occlude=.74+.26*smoothstep(0.,2.,wPos.y);
 }
 #endif
 float visibility=lookup(ndl,N);
 #ifndef GROVE
 if(wPos.y<3.2){
 vec2 ao=(wPos.xz-aoBounds.xy)*aoBounds.zw;
 float a=texture2D(occlusion,ao).r;
 occlude*=(1.-a*(.22+.178*abs(N.y))*(1.-smoothstep(.08,3.2,wPos.y)));
 }
 #endif
 vec3 diffuse=vec3(.26,.323,.416)+vec3(.17,.15,.11)*max(0.,N.y);
 diffuse+=vec3(.827,.713,.532)*ndl*visibility;
 float clouds=weather.x,wet=weather.z,snow=weather.w,late=lightPhase.x,night=lightPhase.y;
 diffuse=mix(diffuse,vec3(.48,.566,.647)+.098*N.y+.095*ndl,clouds*.89);
 diffuse=mix(diffuse,vec3(.205,.192,.263)+vec3(1.03,.421,.159)*ndl*visibility+.071*N.y,late);
 diffuse=mix(diffuse,vec3(.056,.084,.15)+vec3(.061,.092,.132)*ndl*visibility,night);
 if(snow>0.){
  float frost=smoothstep(.18,.78,N.y+.471*patches);
  #ifdef GROVE
   frost=.76*smoothstep(.14,.8,.48+.34*leaf.g+(n2(wPos.xy*.57)-.46)*1.82);
  #endif
  col=mix(col,vec3(.943,.976,.989),frost*snow);
 }
 if(wet>0.)col*=1.-.205*wet;
 vec3 reflected=reflect(-eye,N);
 float fresnel=pow(1.-max(0.,dot(eye,N)),4.);
 vec3 c=col*sqrt(max(diffuse,vec3(.04)))*occlude;
 c+=col*trans*vec3(1.,.88,.62)*(.20+.47*pow(max(0.,dot(-eye,sun)),3.))*(.28+.72*visibility);
 if(glass+metal>.01){
 float h=smoothstep(-.12,.4,reflected.y);
 vec3 env=mix(vec3(.208,.248,.225),vec3(.693,.823,.918),h);
 if(glass>.3&&detailed&&dist<138.){
 vec2 dir=reflected.xz;
 vec2 idx=dir/(abs(reflected.y)+.197)+wPos.xz*.024;
 env+=.135*(fbm(idx*2.)-.5);
 float treeline=.043+.16*(fbm(vec2(idx.x*4.+idx.y*2.,.21))-.36);
 env=mix(env,vec3(.17,.243,.137)*(1.+.29*patches),(1.-smoothstep(treeline-.09,treeline+.02,reflected.y))*.51);
 }
 env+=.07*patches;
 c=mix(c,env,sat(glass*(.16+.31*fresnel+.08*h)+metal*(.06+.33*fresnel)));
 float spec=pow(max(0.,dot(reflected,sun)),60.);
 c+=vec3(1.,.91,.66)*spec*(glass*.64+metal)*visibility;
 }
 #ifndef GROVE
 if(wet>.01&&N.y>.76&&wPos.y<2.7&&tag!=10.&&tag!=11.&&tag!=66.){
  float drops=n2(wPos.xz*3.2+now*.11),pool=smoothstep(.28,.66,patches+.49+.2*drops);
  float shine=pool*(fresnel*.52+.08)+.08;
  c=mix(c,vec3(.509,.598,.69)+.11*drops,shine*wet);
 }
 if(night+.32*late>.01){
  if((tag>=30.&&tag<=32.)||tag==95.||tag==76.){
   vec2 span=vec2(abs(N.x)>.66?wPos.z:wPos.x,wPos.y)/vec2(3.6,3.9);
   float light=rnd(floor(span));
   windowLight=step(.67,light)*.74*(1.-.72*line(span.x*3.,.028));
  }
  c=mix(c,vec3(1.02,.783,.386)+.055*patches,windowLight*(night+.32*late));
  if(wPos.y<1.4&&N.y>.57 && (tag==12.||tag==13.||tag==14.||tag==16.||tag==92.)){
   c+=vec3(.034,.044,.056)*night;
  }
 }
 #endif
 if(night>.001&&wPos.y<12.){
  vec2 onMap=(wPos.xz-lampSpace.xy)*lampSpace.zw;
  float bulb=texture2D(lampMap,onMap).r;
  c+=col*bulb*night*vec3(.805,.541,.242)*(.84+.16*N.y)*(1.-smoothstep(4.,12.,wPos.y));
 }
 c=mix(c,col,glow);
 gl_FragColor=vec4(finish(c,-eye,dist),1.);
}
`
  const waterFs =
    `
varying vec3 wPos;
uniform sampler2D lake;
uniform mat4 waterProject;
uniform bool mirrors;
` +
    terrainNoise +
    lighting +
    `
void main(){
 vec2 p=wPos.xz;
 vec3 v=wPos-cameraPosition;
 float d=length(v);v/=d;
 vec2 a=texture2D(grit,p*vec2(.073,.194)+vec2(.005,-.018)*now).rg-.5;
 vec2 b=texture2D(grit,p*vec2(.021,.056)+vec2(-.004,.012)*now).gb-.5;
 vec2 r=texture2D(grit,p*vec2(.008,.013)+vec2(.003,.004)*now).rg-.5;
 vec2 delta=(a*.104+b*.082+r*.107)*(1.+weather.z*.86);
 vec3 n=normalize(vec3(delta.x,1.,delta.y));
 float f=pow(1.-abs(dot(n,-v)),3.);
 vec3 R=reflect(v,n);
 vec3 env=sky(R);
 if(mirrors){
 vec4 proj=waterProject*vec4(wPos,1.);
 vec2 m=proj.xy/proj.w*.5+.5+delta.xy*.27;
 float border=smoothstep(.0,.06,min(min(m.x,m.y),min(1.-m.x,1.-m.y)));
 env=mix(env,texture2D(lake,clamp(m,.001,.999)).rgb,border);
 }
 vec3 col=mix(vec3(.074,.244,.226),vec3(.146,.389,.41),.5+n2(p*.036)*.55);
 col*=.54+.46*lookup(.7,vec3(0.,1.,0.));
 col*=1.-lightPhase.y*.77-lightPhase.x*.36;
 col=mix(col,env,.255+.69*f)+mix(vec3(1.,.86,.52),vec3(.46,.727,.952),lightPhase.y)*pow(max(0.,dot(sun,R)),638.)*1.5*(1.-weather.x);
 gl_FragColor=vec4(finish(col,v,d),1.);
}
`
  const skyFs =
    `varying vec3 dir;` +
    terrainNoise +
    `
 void main(){
 vec3 v=normalize(dir);gl_FragColor=vec4(sky(v),1.);
 }`
  class World {
    constructor(el, site) {
      this.site = site
      const gl = (this.gl = new T.WebGLRenderer({
        canvas: el,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
        preserveDrawingBuffer: false,
      }))
      gl.autoClear = false
      gl.setClearColor(0x9ad1fc)
      this.scene = new T.Scene()
      this.labels = new T.Scene()
      this.cam = new T.PerspectiveCamera(58, 1, 0.14, 2460)
      this.reflect = new T.PerspectiveCamera()
      this.items = []
      this.water = []
      this.rail = []
      this.moving = []
      this.animating = []
      this.sun = vec(...site.sun).normalize()
      this.weather = new TourWeather.Weather(T, window.TourUI?.state.weather || 0)
      const rnd = rng(727),
        noise = new T.DataTexture(
          Uint8Array.from({ length: 256 * 256 * 4 }, () => rnd() * 256),
          256,
          256,
        )
      noise.wrapT = noise.wrapS = T.RepeatWrapping
      noise.generateMipmaps = true
      noise.minFilter = T.LinearMipmapLinearFilter
      noise.magFilter = T.LinearFilter
      noise.needsUpdate = true
      const U = (this.u = {})
      for (const [k, value] of Object.entries({
        sun: this.sun,
        weather: this.weather.cloud,
        lightPhase: this.weather.tint,
        lampMap: null,
        lampSpace: new T.Vector4(),
        grit: noise,
        now: 0,
        pass: 0,
        texel: new T.Vector2(),
        people: false,
        shadePeople: null,
        shadeA: null,
        shadeB: null,
        wideSun: new T.Matrix4(),
        closeSun: new T.Matrix4(),
        canopy: null,
        occlusion: null,
        aoBounds: new T.Vector4(),
        waterProject: new T.Matrix4(),
        lake: null,
        mirrors: false,
        detailed: true,
        waterHeight: 0.01,
        clearView: 0,
        mist: site.mist || 1,
      }))
        U[k] = { value }
      const material = (fragmentShader, defines = {}) =>
        new T.ShaderMaterial({
          uniforms: U,
          defines,
          vertexShader: vs,
          fragmentShader,
          side: T.DoubleSide,
        })
      this.mat = { solid: material(fs), leaf: material(fs, { GROVE: 1 }), water: material(waterFs) }
      this.mat.leaf.alphaToCoverage = false
      this.sky = new T.Mesh(
        new T.SphereGeometry(1540, 24, 14),
        new T.ShaderMaterial({
          side: T.BackSide,
          uniforms: U,
          depthWrite: false,
          vertexShader:
            'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: skyFs,
        }),
      )
      this.sky.frustumCulled = false
      this.sky.renderOrder = -100
      this.scene.add(this.sky)
      this.gl.info.autoReset = false
      this.movingMap = new T.WebGLRenderTarget(1024, 1024, {
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter,
      })
      this.movingMap.depthTexture = new T.DepthTexture(1024, 1024, T.UnsignedIntType)
      this.w = this.h = 1
      this.quality(-1)
    }
    async precompile() {
      // Compile screen and offscreen shader variants while the CPU builds the
      // campus. The preview geometry is never drawn or added to the live scene.
      const { gl, cam } = this
      if (!gl.compileAsync || !gl.extensions.has('KHR_parallel_shader_compile')) return
      const scene = new T.Scene(),
        target = new T.WebGLRenderTarget(2, 2)
      const sample = new T.BoxGeometry(1, 1, 1)
      const saved = gl.getRenderTarget()
      try {
        sample.setAttribute(
          'ink',
          new T.Uint8BufferAttribute(new Uint8Array(sample.attributes.position.count * 4), 4, true),
        )
        this.mat.walker ??= Campus.studentMaterial(this)
        for (const mat of Object.values(this.mat)) scene.add(new T.Mesh(sample, mat))
        scene.add(new T.Mesh(this.sky.geometry, this.sky.material))
        const screen = gl.compileAsync(scene, cam)
        gl.setRenderTarget(target)
        const offscreen = gl.compileAsync(scene, cam)
        gl.setRenderTarget(saved)
        await Promise.all([screen, offscreen])
      } catch {
        // Normal first draw still compiles any missing variants on other drivers.
        if (gl.getRenderTarget() === target) gl.setRenderTarget(saved)
      } finally {
        target.dispose()
        sample.dispose()
        scene.clear()
      }
    }
    quality(q) {
      if (this.q === q) return
      this.q = q
      // Touch-enabled laptops can report 10 points with a mouse as the primary pointer.
      const isPhone =
        matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820
      const level = (this.level = q === -1 ? (isPhone ? 0 : 1) : q)
      this.u.detailed.value = level > 1
      this.radius = [0.56, 0.84, 1, 1.18][level]
      this.sunMaps?.forEach((o) => o.target.dispose())
      this.sunMaps = []
      for (let i = 0; i < 2; i++) {
        const size = Math.min(
          this.gl.capabilities.maxTextureSize,
          (i ? [1024, 1536, 2048, 3072] : [1024, 1536, 2048, 3072])[level],
        )
        const target = new T.WebGLRenderTarget(size, size, {
          minFilter: T.NearestFilter,
          magFilter: T.NearestFilter,
        })
        target.depthTexture = new T.DepthTexture(size, size, T.UnsignedIntType)
        const w = i ? 310 : 61
        const cam = new T.OrthographicCamera(-w, w, w, -w, 3, 1350)
        this.sunMaps.push({
          target,
          cam,
          side: w,
          size,
          center: vec(99999, 0, 0),
          matrix: i ? this.u.wideSun : this.u.closeSun,
        })
      }
      this.u.texel.value.set(...this.sunMaps.map((s) => 1 / s.size))
      this.lake?.dispose()
      this.lake = new T.WebGLRenderTarget(
        [320, 480, 784, 1056][level],
        [180, 270, 441, 594][level],
        { depthBuffer: true },
      )
      this.u.lake.value = this.lake.texture
      this.refresh()
    }
    refresh() {
      this.sunMaps.forEach((s) => (s.center.x = 99999))
      this.prev = null
    }
    size(w, h) {
      if (w === this.w && h === this.h) return
      this.w = w
      this.h = h
      this.gl.setSize(w, h, false)
      this.cam.aspect = w / h
      this.lake.setSize(this.lake.width, Math.min(1080, Math.round((this.lake.width * h) / w)))
      this.refresh()
    }
    add(g, kind = 'solid', range = 1450, group = 0) {
      g.computeBoundingSphere()
      const s = g.boundingSphere
      const o = new T.Mesh(g, this.mat[kind])
      o.userData = { kind, range, group, x: s.center.x, z: s.center.z, r: s.radius }
      if (kind === 'water') this.water.push(o)
      if (group === 'rail') this.rail.push(o)
      this.items.push(o)
      this.scene.add(o)
      return o
    }
    visible(cam, type, limit, track) {
      const p = this.cam.position
      for (const m of this.items) {
        const { kind, group, x, z, r, range } = m.userData
        if (
          (group === 'crown' && !this.airborne) ||
          (type === 1 && kind === 'walker') ||
          (type && kind === 'water') ||
          (!track && group === 'rail')
        ) {
          m.visible = false
          continue
        }
        const a = x - p.x,
          b = z - p.z,
          expand = this.airborne && type === 0 ? 1 + Math.min(0.93, p.y / 380) : 1,
          d = Math.min(limit, range * (type === 2 ? 0.81 : 1) * this.radius * expand) + r
        m.visible = a * a + b * b < d * d
      }
    }
    shadowPass(i, focus, track) {
      const { target, cam, side, size, center, matrix } = this.sunMaps[i]
      const move = i === 0 ? 9 : 109
      if (center.distanceToSquared(focus) < move * move) return
      // Snap in light space. Slow movement never crawls through shadow texels.
      center.copy(focus)
      cam.position.copy(this.sun).multiplyScalar(630)
      cam.lookAt(0, 0, 0)
      cam.updateMatrixWorld(true)
      const a = vec().setFromMatrixColumn(cam.matrixWorld, 0),
        b = vec().setFromMatrixColumn(cam.matrixWorld, 1)
      const step = (side * 2) / size
      for (const v of [a, b]) {
        const w = center.dot(v)
        center.addScaledVector(v, Math.round(w / step) * step - w)
      }
      cam.position.add(center)
      cam.updateMatrixWorld(true)
      matrix.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
      this.sky.visible = false
      this.u.pass.value = 1
      this.visible(cam, 1, i ? 600 : 265, track)
      this.gl.setRenderTarget(target)
      this.gl.clear()
      this.gl.render(this.scene, cam)
    }
    // Reuse the coordinates of lit fixtures in the source mesh. The bake
    // lives in a single small texture, even with hundreds of street lamps.
    lamps() {
      if (this.lanterns) return
      const [l, n, r, b] = this.site.range
      const k = Math.min(1.65, 1632 / Math.max(r - l, b - n))
      const plane = canvas(Math.ceil((r - l) * k), Math.ceil((b - n) * k))
      const c = plane.getContext('2d')
      c.fillStyle = 'black'
      c.fillRect(0, 0, plane.width, plane.height)
      const points = [],
        seen = new Set()
      for (const ob of this.items) {
        if (ob.userData.kind !== 'solid' || ob.userData.group === 'rail') continue
        const ink = ob.geometry.attributes.ink.array,
          p = ob.geometry.attributes.position.array
        for (let i = 3, j = 0; i < ink.length; i += 4, j += 3) {
          const tag = ink[i]
          if (tag !== 98 && tag !== 55 && tag !== 56 && (tag !== 77 || ink[i - 2] < 156)) continue
          const x = p[j],
            h = p[j + 1],
            z = p[j + 2]
          if (h < 2.6 || h > 14 || x <= l || x >= r || z <= n || z >= b) continue
          const id = Math.round(x * 0.6) * 1e5 + Math.round(z * 0.6)
          if (seen.has(id)) continue
          seen.add(id)
          const a = (x - l) * k,
            v = (z - n) * k,
            d = Math.max(5.5, h * 1.86) * k
          const lamp = c.createRadialGradient(a, v, 0, a, v, d)
          lamp.addColorStop(0, '#ffffffe3')
          lamp.addColorStop(0.42, '#ffffff7b')
          lamp.addColorStop(1, '#ffffff00')
          c.fillStyle = lamp
          c.fillRect(a - d, v - d, 2 * d, 2 * d)
          points.push(x, h - 0.125, z)
        }
      }
      const map = new T.CanvasTexture(plane)
      map.flipY = false
      this.u.lampMap.value = map
      this.u.lampSpace.value.set(l, n, k / plane.width, k / plane.height)
      this.lanterns = new T.Scene()
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
      this.halo = new T.Points(
        g,
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          uniforms: { level: this.u.lightPhase, size: { value: 1 } },
          vertexShader: `uniform float size; varying float fade;
          void main(){vec4 p=viewMatrix*vec4(position,1.);
            fade=1.-smoothstep(100.,310.,length(p.xyz));
            gl_Position=projectionMatrix*p;
            gl_PointSize=clamp(1.6*size*projectionMatrix[1][1]/max(2.,-p.z),1.4,214.);}`,
          fragmentShader: `uniform vec2 level;varying float fade;
          void main(){float d=length(gl_PointCoord-.5)*2.;
           gl_FragColor=vec4(1.,.741,.38,level.y*fade*(.27*exp(-4.*d)+.81*exp(-22.*d)));}`,
        }),
      )
      this.lanterns.add(this.halo)
    }
    setWeather(index) {
      this.weather.set(index)
      this.sun
        .set(
          ...(index === 5
            ? [0.85, 0.218, -0.621]
            : index === 6
              ? [0.45, 0.39, -0.92]
              : this.site.sun),
        )
        .normalize()
      this.refresh()
    }
    draw(pos, q, tanHalfFov, t, track = true) {
      const { gl, cam, scene, u, sky } = this
      if (this.weather.tint.y > 0.001) this.lamps()
      gl.info.reset()
      cam.position.copy(pos)
      cam.quaternion.copy(q)
      cam.fov = clamp(
        (2 * Math.atan(tanHalfFov / Math.max(1.06, cam.aspect)) * 180) / Math.PI,
        19,
        97,
      )
      cam.updateProjectionMatrix()
      cam.updateMatrixWorld(true)
      if (this.wasTrack !== track) {
        this.wasTrack = track
        this.refresh()
      }
      t += this.lapSeconds || 0
      for (const fn of this.animating) fn(pos, t, track)
      u.now.value = t
      if (this.hills) this.hills.visible = false
      u.shadeA.value = null
      u.shadeB.value = null
      u.shadePeople.value = null
      u.people.value = false
      const dir = cam.getWorldDirection(vec())
      const center = pos.clone().addScaledVector(dir, 26)
      const broad = pos.clone().addScaledVector(dir, 83)
      u.clearView.value = this.airborne ? clamp(0.55 + (pos.y - 26) * 0.0039, 0, 1) : 0
      if (this.airborne) {
        // Point the cascade at the ground visible through the viewfinder, instead
        // of tracking an empty patch of sky alongside a high-flying camera.
        const reach = Math.max(0, pos.y - 9) / Math.max(0.18, -dir.y)
        center.copy(pos).addScaledVector(dir, Math.min(reach, 240))
        broad.copy(pos).addScaledVector(dir, Math.min(reach, 366))
        center.y = Math.min(pos.y, 10)
        broad.y = 10
      }
      this.shadowPass(1, broad, track)
      this.shadowPass(0, center, track)
      if (
        this.pedestrians &&
        this.pedestrians.geometry.instanceCount > 0 &&
        this.level > 0 &&
        pos.y < 62
      ) {
        this.pedestrians.visible = true
        u.pass.value = 1
        gl.setRenderTarget(this.movingMap)
        gl.clear()
        gl.render(this.pedestrians, this.sunMaps[0].cam)
        u.shadePeople.value = this.movingMap.depthTexture
        u.people.value = true
      }
      u.shadeA.value = this.sunMaps[0].target.depthTexture
      u.shadeB.value = this.sunMaps[1].target.depthTexture
      sky.visible = true
      const fr = new T.Frustum().setFromProjectionMatrix(
        new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
      )
      let water = false
      if (this.level > 0 && pos.y < 100)
        for (const w of this.water) {
          const { x, z, r } = w.userData
          if (
            (pos.x - x) ** 2 + (pos.z - z) ** 2 <
              (r + Math.min(175, 92 + Math.max(0, pos.y) * 2)) ** 2 &&
            fr.intersectsObject(w)
          ) {
            water = true
            break
          }
        }
      u.mirrors.value = water
      if (water) {
        const m = this.reflect
        m.copy(cam)
        const y = this.sea ?? 0.013
        u.waterHeight.value = y
        m.position.y = 2 * y - pos.y
        m.up.set(0, 1, 0).applyQuaternion(q)
        m.up.y *= -1
        dir.y *= -1
        m.lookAt(m.position.clone().add(dir))
        m.updateMatrixWorld(true)
        u.waterProject.value.multiplyMatrices(m.projectionMatrix, m.matrixWorldInverse)
        u.pass.value = 2
        u.lake.value = null
        sky.position.copy(m.position)
        this.visible(m, 2, 490, track)
        gl.setRenderTarget(this.lake)
        gl.clear()
        gl.render(scene, m)
        u.lake.value = this.lake.texture
      }
      if (this.hills) this.hills.visible = true
      u.pass.value = 0
      sky.position.copy(pos)
      this.visible(cam, 0, 1800, track)
      gl.setRenderTarget(null)
      gl.clear()
      gl.render(scene, cam)
      if (this.labels.children.length) gl.render(this.labels, cam)
      if (this.weather.tint.y > 0.001 && this.lanterns) {
        this.halo.material.uniforms.size.value = this.h
        gl.render(this.lanterns, cam)
      }
      if (this.weather.cloud.z + this.weather.cloud.w > 0.01) {
        this.flight?.prepare()
        this.weather.draw(gl, cam, this.level < 1, this.flight?.roofs)
      }
    }
  }
  Campus.World = World
})()
