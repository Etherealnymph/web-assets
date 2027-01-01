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
    h: [
      [11, '东九楼', 1284, -716, 1.5],
      [29, '东十一教学楼', 1864, -450, 0.19],
      [30, '东校区图书馆', 1845, -465, Math.PI],
      [19, '西一楼', -660.25, -274.9, -0.2596],
    ],
  }
  function rooms(site) {
    return site.rooms || lessons[site.key]
  }
  function nearby(site, p, preferred) {
    const list = rooms(site)
    if (preferred && Math.hypot(preferred[2] - p.x, preferred[3] - p.z) < 25) return preferred
    let place = null,
      min = site.zh ? 28 : site.key === 'h' ? 50 : 24
    for (const r of site.entryOptions || list) {
      const d = Math.hypot(r[2] - p.x, r[3] - p.z)
      if (d < min) {
        if (site.rooms && Campus.doorLocal(r, p.x, p.z)[1] < -0.05) continue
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
 uniform float closed;
 uniform float gallery;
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
 float sun=gallery>10.5?0.:sunlit(N)*ndl;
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
 if(tag==209.||tag==210.){
    vec2 loom=vec2(pt.x+pt.z*.73,pt.y+pt.z*.68)*145.;
    base*=1.+.029*sin(loom.x+.48*sin(loom.y))+.024*cos(loom.y)+.018*sin(pt.z*17.+pt.x*13.);
    if(tag==209.)base*=1.-.066*max(edge(pt.x,.004),edge(pt.z,.004));
 }
 if(tag==216.){
    // The high book walls occupy a large area. A stable spine pattern
    // avoids modelling each individual volume across the two galleries.
    float u = (abs(N.z)>abs(N.x)?pt.x:pt.z)*13.72;
    float row=floor(pt.y/.391);
    float vpos=fract(pt.y/.391+.5);
    float seed=fract(sin(dot(vec2(floor(u),row),vec2(16.421,3.91)))*3238.7);
    float sharp=1.-smoothstep(.38,1.18,fwidth(u));
    float label=1.-smoothstep(.043,.056,abs(vpos-.207));
    vec3 ink=mix(vec3(.72,.63,.54),vec3(.11,.21,.213),seed);
    if(seed<.19) ink=vec3(.39,.161,.102);
    if(seed>.84) ink=vec3(.76,.504,.203);
    ink*=1.-.67*edge(u,.018);
    base=mix(base,mix(ink,vec3(.93,.83,.684),label*.67),sharp*.83);
    base*=.756+.244*smoothstep(.04,.19,vpos);
 }
 if(tag==211.)base*=1.+.063*sin(pt.x*32.+.1*sin(pt.y*4.));
 float cloud=texture2D(ao,(pt.xz+vec2(8.,7.))/vec2(21.,20.)).r;
 if(gallery>10.5) cloud=1.;
 float ambient=.58+.272*lamps+.092*N.y+.037*-N.x;
 ambient+=.054*max(0.,1.-abs(pt.x+6.6)*.23);
 float wall=min(1.,min(abs(pt.x+6.6),min(abs(pt.z+5.9),abs(pt.z-11.6))));
 ambient*=.90+.10*smoothstep(0.,.27,wall+max(0.,pt.y-N.y*pt.y));
 float skyShade=.29*weather.x+.29*lightPhase.x+.87*lightPhase.y;
 ambient*=1.-skyShade*(1.-.63*lamps);
 ambient*=1.-.18*closed*(1.-.54*lamps);
 if(tag==212.)ambient+=.28*lamps;
 vec3 light=base*(vec3(.996,1.,1.019)*ambient+vec3(.53,.43,.25)*sun*(1.-max(skyShade,weather.x)));
 light+=base*lightPhase.x*vec3(.212,.049,-.04)*sun;
 light*=mix(cloud,1.,smoothstep(.05,.8,pt.y));
 if(tag==208.)light*=.97;
 if(tag==202.){
 float glint=pow(clamp(1.-abs(dot(N,v)),0.,1.),3.);
 light+=vec3(.07,.073,.075)*glint;
 }
 if(tag==201.)light=mix(base*.58,vec3(.995,.994,.954),lamps);
 if(tag==207.)light=base*(.35+.23*lamps)+pow(max(0.,dot(v,reflect(-L,N))),17.)*.39;
 if(tag==215.){
    // Broad overhead strips on dark vinyl, fading at grazing angles.
    vec3 r=reflect(-v,N);
    float fres=pow(1.-abs(dot(v,N)),2.);
    vec3 source=normalize(vec3(.25*sin(.46*pt.x),.95,.37));
    float refl=pow(max(0.,dot(r,source)),10.);
    light=base*(.47+(.42+.25*N.y)*lamps+fres*.22)+vec3(.17,.21,.26)*lamps*(refl+.36*fres);
 }
 if(tag==213.)light=base*(.7+.42*lamps);
 if(tag==236.){
    // Offset end joints, warm grain and a soft reflection of the end light.
    float plank=pt.x*5.64;
    float row=floor(plank);
    float board=pt.z*.617+fract(row*.437);
    float seed=fract(sin(row*52.719+floor(board)*134.7)*341.43);
    float grain=sin(47.*plank+1.29*sin(pt.z*2.5+row)) * (1.-smoothstep(.06,.17,fwidth(plank)));
    light*=.895+.17*seed+.062*grain-.22*max(edge(plank,.006),edge(board,.001));
    vec3 r=reflect(-v,N);
    float shine=smoothstep(.26,.96,-r.z)*exp(-r.x*r.x*14.);
    light+=vec3(.23,.25,.31)*shine*(1.-skyShade)*(1.-closed)*(.82+.18*grain);
 }
 if(tag==235.){
    // Translucent ribbed privacy glass on the walls between wings.
    float band=sin(pt.z*105.)*(1.-smoothstep(.008,.028,fwidth(pt.z)));
    vec3 pane=mix(vec3(.50,.6,.57),vec3(.82,.90,.98),smoothstep(1.06,2.81,pt.y));
    light=pane*(.19+.79*(1.-skyShade)+.117*lamps+.045*band)+.068*pow(1.-abs(dot(v,N)),2.);
 }
 if(tag==211.)light+=vec3(.19,.17,.13)*(1.-lightPhase.y);
 if(tag==214.)light=mix(light,vec3(.99,.89,.62),lamps*.92);
 if (tag==219.) {
    // Ribbed acoustic panels, with indirect light at the top of each bay.
    float p=fract(pt.z*.368);
    float wash=(1.-smoothstep(.0,.68,abs(p-.54)))*(1.-smoothstep(.0,4.04,abs(pt.y-8.56)));
    light=base*(vec3(.812,.784,.75)*ambient+vec3(.74,.56,.34)*wash*lamps);
    light*=1.-.22*max(edge(p,.008),edge(pt.y*.842,.013));
 }
 if(gallery<-.5) {
    // Bedroom and corridor use different light wells. The window strip is
    // reflected on the floor, not painted across furniture or the balcony.
    float day=clamp(1.-skyShade,0.,1.);
    float side=abs(pt.x);
    float room=(1.-smoothstep(2.61,2.73,side))*(1.-smoothstep(6.44,6.76,pt.z))*smoothstep(-6.15,-5.91,pt.z);
    float axis=1.-smoothstep(.66,1.82,side);
    float windowLight=day*(1.-.94*closed);
    float end=(1.-smoothstep(-5.82,3.9,pt.z))*windowLight;
    float under=room*smoothstep(1.09,1.8,side)*(1.-smoothstep(1.38,1.96,pt.y))*(1.-smoothstep(.98,2.02,pt.z))*smoothstep(-5.08,-3.28,pt.z);
    float hall=smoothstep(6.64,6.93,pt.z);
    if(tag!=201. && tag!=213. && tag!=235.){
      float school=step(-1.5,gallery);
      vec3 daylight=vec3(.817,.909,1.);
      vec3 warm=vec3(1.,.928,.81);
      float wall=1.-smoothstep(.02,.261,abs(2.607-side));
      float edgeShade=1.-smoothstep(.017,.392,abs(pt.y));
      light*=1.-room*(.176+.106*wall*edgeShade)-.235*under;
      light+=daylight*(.182*base+.062)*end*room*(.61+.39*axis);
      light+=warm*(.058+.125*axis)*lamps*base*room;
      light*=1.-hall*(.119+school*.099);
      light+=daylight*day*.18*hall*max(smoothstep(5.4,11.55,pt.x),1.-smoothstep(-6.51,-1.6,pt.x));
      if(pt.y<.045 && N.y>.94){
        float slot=(1.-smoothstep(.08,.63,abs(side-.789)))*.5+.48*axis;
        float shaft=room*slot*windowLight*(1.-smoothstep(-5.8,1.68,pt.z))*(1.-.42*smoothstep(.72,1.45,side));
        light*=1.-room*.11;
        light+=daylight*(.236+.072*axis)*shaft;
        light+=daylight*.095*day*hall*(1.-smoothstep(.1,1.42,abs(pt.z-9.02)));
      }
      if(tag==210. || tag==211.) light*=.918+.076*max(0.,N.y)+.067*abs(dot(v,N));
      if(tag==203.) light+=warm*.065*pow(max(0.,dot(reflect(-v,N),normalize(vec3(.14,.94,-.26)))),12.)*lamps;
      vec3 high=max(light-.828,vec3(0.));
      light+=high/(1.+4.8*high)-high;
    }
    if(tag==201.)light=mix(base*.49,vec3(1.,.972,.897),lamps);
  } else if (gallery>12.5){
    ${Campus.venueShading || ''}
  } else if (gallery>11.5){
    // Daylight from the eastern glazing on both levels. Floor contact
    // stripes and ceiling wash follow the actual position of the blinds.
    float day=clamp(1.-skyShade,0.,1.);
    float h=mod(pt.y+.16,3.96)-.16;
    vec2 strip=(pt.xz+vec2(8.,36.))/48.;
    strip.x+=step(3.8,pt.y)*.5;
    float footprint=texture2D(ao,strip).r;
    float mid=smoothstep(-27.1,-26.18,pt.z)*(1.-smoothstep(2.,3.34,pt.z));
    float nearPane=1.-smoothstep(-2.36,2.45,pt.x);
    float reflectSky=mid*(.17+.83*nearPane)*day;
    float high=1.-smoothstep(.14,.44,abs(fract((pt.z-2.61)/1.634)-.5));
    float sill=1.-smoothstep(.015,.245,abs(abs(pt.x)-2.34));
    if(tag!=201. && tag!=213. && tag!=235.){
      light*=vec3(.959,.922,.86)+vec3(.124,.177,.226)*reflectSky;
      light+=base*vec3(.20,.169,.112)*lamps*(.41+.59*max(N.y,0.));
      light+=vec3(.058,.071,.089)*reflectSky*(.19+.81*max(-N.x,0.));
      if(N.y>.91&&abs(h)<.07){
        light*=1.-.25*mid*sill;
        light*=1.-.233*mid*(1.-smoothstep(.32,.86,abs(pt.x+1.72)));
        if(tag==236.)light*=.838;
        light+=vec3(.088,.083,.074)*reflectSky*high;
      }
      light*=mix(footprint,1.,smoothstep(.0,.48,abs(h)));
      vec3 peak=max(light-.799,vec3(0.));
      light+=peak/(1.+3.84*peak)-peak;
    }
    if(tag==201.)light=mix(base*.53,vec3(1.,.982,.926),lamps);
 } else if (gallery>10.5) {
    // One long east–west nave, with a roof lantern at each end and
    // a lower ceiling in the middle. Project the real skylight grid
    // onto polished stone and let the walks below the galleries cool.
    float day=clamp(1.-skyShade,0.,1.);
    float x=abs(pt.x);
    float zone=max(smoothstep(-17.3,-14.8,pt.z),1.-smoothstep(-68.,-65.4,pt.z));
    float open=zone*(1.-smoothstep(9.45,11.67,x));
    float endLight=1.-smoothstep(1.,13.8,min(abs(pt.z-11.72),abs(pt.z+94.944)));
    float top=1.-smoothstep(0.,4.,14.12-pt.y);
    vec2 grid=vec2(pt.x-.126*(14.12-pt.y),pt.z+.294*(14.12-pt.y));
    float bars=max(edge(grid.x/3.46,.032),edge((grid.y+.63)/5.4,.043));
    float well=zone*(1.-smoothstep(8.27,10.22,abs(grid.x)));
    float warm=.685+lamps*.105;
    float high=clamp(.48*open+.38*endLight+.15*top+.26*well*(1.-bars),0.,1.);
    float led=1.-smoothstep(.086,1.91,abs(mod(pt.x+2.7,5.4)-2.7));
    float wash=max(.0,1.-abs(mod(pt.z+.63+2.7,5.4)-2.7)*.33);
    if(tag!=201.&&tag!=214.) {
       light*=warm*vec3(.943,.944,.941);
       light+=base*vec3(.218,.19,.161)*lamps*(.48+.17*led+.29*wash);
       light+=base*vec3(.292,.321,.374)*high*day;
    }
    if(tag==230.) {
       // Honed flecked stone at the thresholds, dark inserts in the floor.
       float lines=max(edge(pt.x/1.21,.0021),edge(pt.z/1.21,.0021));
       float vein=sin(dot(pt.xz,vec2(6.27,3.17))+.62*sin(16.43*pt.z+pt.x*.87));
       float dots=sin(259.37*pt.x+2.416*sin(pt.z*127.))*
                  cos(304.25*pt.z+.81*sin(pt.x*79.));
       light*=.955+.03*vein+.095*dots*(1.-smoothstep(.003,.019,length(fwidth(pt.xz))))-.132*lines;
       if(N.y>.8){
         vec3 refl=reflect(-v,N);
         float cap=mix(4.53,14.12,open);
         vec2 hit=pt.xz+refl.xz*max(.17,cap-pt.y)/max(.085,refl.y);
         float beam=max(edge(hit.x/3.46,.039),edge((hit.y+.63)/5.4,.056));
         float panes=(1.-beam)*(1.-smoothstep(8.82,10.1,abs(hit.x)));
         panes*=max(smoothstep(-16.,-13.83,hit.y),1.-smoothstep(-69.,-66.47,hit.y));
         float strip=(1.-smoothstep(.09,.395,abs(mod(hit.x+2.7,5.4)-2.7)))*
           (1.-smoothstep(1.67,2.23,abs(mod(hit.y+.63+2.7,5.4)-2.7)));
         float fres=pow(1.-clamp(abs(dot(v,N)),0.,1.),3.);
         light+=vec3(.143,.167,.177)*day*panes*(.42+.60*fres);
         light+=vec3(.111,.096,.085)*lamps*strip*(.36+.55*fres);
         light+=vec3(.08,.07,.063)*fres;
       }
    }
    if(tag==231.) {
       light=mix(vec3(.066,.098,.149),vec3(.83,.911,.976),day);
       light+=vec3(.087,.079,.055)*lamps;
       light+=vec3(.23,.058,-.024)*lightPhase.x;
    }
    if(tag==232.) {
       float f=pow(1.-abs(dot(v,N)),1.7);
       light=base*(.59+.32*day)+f*vec3(.32,.29,.244);
       light+=vec3(1.,.698,.344)*lamps*(.37+.81*max(.0,dot(v,N)));
       light+=vec3(.98,.964,.853)*pow(max(0.,dot(v,reflect(-L,N))),10.);
    }
    if(tag==233.) {
       float k=(abs(N.x)>.5?pt.z:pt.x);
       float rib=k*127.+sin(pt.y*.92+1.32*k);
       light*=.925+.041*sin(rib)*(1.-smoothstep(.7,3.14,fwidth(rib)))+.052*sin(17.2*k)
         -.137*edge(k/1.35,.005);
       light+=vec3(.087,.055,.035)*lamps*wash;
    }
    if(tag==234.) {
       float d=1.-smoothstep(.0,.68,abs(mod(pt.y,.382)-.327));
       light=base*vec3(.63,.74,.81)+lamps*vec3(.035,.197,.266)*d*d;
       light+=vec3(.127,.169,.195)*pow(1.-abs(dot(v,N)),3.);
    }
    if(tag==216.) light+=base*vec3(.197,.173,.13)*lamps;
    float layer=clamp(floor((pt.y+.13)/4.692),0.,2.);
    float height=pt.y-4.692*layer;
    vec2 uv=vec2((layer+.5)/3.,1.)+(pt.xz-vec2(0.,12.42))*(9.36/1024.);
    float contact=texture2D(ao,uv).r;
    float cov=1.-smoothstep(.01,.49,height);
    light*=1.-.761*(1.-contact)*cov;
    float alcove=1.-smoothstep(10.1,12.45,abs(x-1.46));
    float centre=1.-smoothstep(.0,2.7,min(abs(pt.z+15.89),abs(pt.z+66.74)));
    light*=1.-.162*centre*cov*(1.-smoothstep(4.3,4.6,pt.y));
    light*=.81+.19*alcove;
    float dist=length(pt-cameraPosition);
    vec3 mist=mix(vec3(.055,.06,.092),vec3(.827,.804,.753),.46*lamps+.54*day);
    light=mix(light,mist,.29*smoothstep(17.,110.,dist));
 } else if (gallery>9.5) {
    // Shahe. Slatted ceiling lights on stone, a cooler carpet by the garden.
    float daylight=1.-min(1.,skyShade);
    float sideLight=(1.-smoothstep(-14.62,-5.19,pt.z))*daylight;
    float slat=abs(mod(pt.x+1.692,3.384)-1.692);
    float lamp=1.-smoothstep(.15,2.57,slat);
    if(tag!=201.&&tag!=214.){
      light*=.868+.082*lamps*lamp;
      light+=base*vec3(.25,.294,.347)*sideLight;
      light+=base*vec3(.173,.124,.079)*lamps;
    }
    if(tag==227.) {
      float rib=pt.x*211.+.456*sin(pt.z*12.);
      float band=pt.x*47.+1.737*sin(pt.z*4.+pt.x*11.3);
      float detail=1.-smoothstep(.52,3.14159,fwidth(band));
      float fiber=1.-smoothstep(.52,3.14159,fwidth(rib));
      light*=.864+.09*sin(rib)*fiber+.082*sin(band)*detail+.047*sin(pt.x*9.+pt.z);
    }
    if(tag==228.&&N.y>.8){
      vec3 r=reflect(-v,N);
      vec2 hit=pt.xz+r.xz*3.867/max(.05,r.y);
      float glare=1.-smoothstep(.069,.278,abs(mod(hit.x+1.692,3.384)-1.692));
      glare*=1.-smoothstep(1.063,1.347,abs(mod(hit.y+14.761,4.157)-2.0785));
      float tile=max(edge(pt.x/.841,.002),edge(pt.z/.841,.002));
      float vein=sin(dot(pt.xz,vec2(5.68,2.321))+.79*sin(pt.z*11.483+pt.x*.836));
      light*=.866+.05*vein-.162*tile;
      light+=vec3(.208,.21,.209)*glare*max(.0,r.y)*lamps;
    }
    if(tag==216.)light+=base*vec3(.19,.162,.127)*lamps;
    if(tag==229.) {
      float blur=.044*cos(pt.z*5.05+.81*cos(pt.y*5.37))+.051*sin(pt.z*2.079+1.7*sin(pt.y*3.04));
      vec3 tint=mix(vec3(.735,.811,.699),vec3(.909,.931,.965),smoothstep(1.76,3.54,pt.y+blur*8.));
      light=tint*(.117+.13*lamps+.77*daylight)+.023*lamps;
    }
 } else if (gallery>8.5) {
   // Yuquan stacks. Light from the windows at the end of the aisles,
   // falloff below the mezzanine and a pool under each green desk lamp.
   float daylight = max(0.,1.-skyShade);
   float windowLight=1.-smoothstep(-13.7,-3.,pt.z);
   float shaft=(1.-smoothstep(3.41,4.16,abs(pt.x)))*(1.-smoothstep(5.42,6.23,abs(pt.z)));
   float recede=(1.-smoothstep(3.47,4.13,pt.y))*(1.-shaft);
   vec2 bulb=fract((pt.xz+vec2(0.,11.375))/vec2(3.987,4.04)+.5)-.5;
   float wash=1.-smoothstep(.06,.58,length(bulb));
   if (tag!=201.&&tag!=214.) {
     light*=.873+.075*wash*lamps-.111*recede;
     light+=base*vec3(.23,.268,.298)*windowLight*daylight;
     light+=base*vec3(.175,.128,.074)*lamps*(.7+wash);
     if(tag==203.&&N.y>.75){
       float dx=abs(pt.x-11.162);
       float dz=abs(mod(pt.z+3.66+.36+1.795,3.59)-1.795);
       float pool=1.-smoothstep(.14,1.52,length(vec2(dx,dz)));
       light+=vec3(.32,.24,.12)*pool*lamps;
     }
     if(tag==202.&&N.y>.91)light+=vec3(.068,.064,.054)*wash*lamps;
   }
   if(tag==216.) light*=1.123;
 } else if (gallery>7.5) {
   // Daylight from the tall atrium lantern and the northern reading bay.
   // Keep the outer terrace in open air when the room lights go out.
   float openSky=1.-smoothstep(-20.22,-19.83,pt.z);
   float north=(1.-smoothstep(-19.84,-11.17,pt.z))*smoothstep(3.91,4.41,pt.y);
   float court=(1.-smoothstep(4.28,7.36,abs(pt.x)))*(1.-smoothstep(5.7,8.95,abs(pt.z-.64)));
   float skylight=max(court,north)*(1.-skyShade*.89)*(1.-closed*.58);
   vec3 blue=vec3(.826,.948,1.);
   light*=.81+lamps*.088;
   light+=base*blue*(.12+.061*max(0.,N.y))*skylight;
   if(tag==225.){
     float fold=pt.x*36.+sin(pt.y*.7);
     float band=(1.-smoothstep(.32,1.,fwidth(fold)))*cos(fold*3.14159);
     light=light*(.887+.149*band)+blue*.091*skylight;
   }
   if(tag==226.) light=blue*(1.-.813*skyShade);
   if(tag==202. && N.y>.91){
     vec2 a=abs(mod(pt.xz+vec2(1.5,1.545+18.679),vec2(3.,3.09))-vec2(1.5,1.545));
     float pools=1.-smoothstep(.15,1.48,length(a));
     light+=vec3(.074,.059,.039)*pools*lamps;
     float mull=abs(fract((pt.x+9.436)*.992-pt.z*.31)-.5);
     light+=blue*.164*skylight*north*smoothstep(.03,.152,mull);
     if(pt.y>4.39&&pt.y<4.45){
       float edgeX=abs(mod(pt.x-10.697+1.7735,3.547)-1.7735);
       float shade=(1.-smoothstep(.6,1.622,abs(pt.z+17.508)))*(1.-smoothstep(.94,1.54,edgeX))*smoothstep(-9.286,-8.6,pt.x);
       light*=1.-shade*.32;
     }
   }
   if(tag==207.)light+=vec3(.081,.094,.103)*skylight;
   if(tag==201.)light=mix(blue*.275,vec3(1.,.98,.934),lamps);
   light=mix(light,base*(.89+.13*N.y)*(1.-skyShade*.844)+vec3(.092,.075,.048)*lamps,openSky);
 } else if (gallery>6.5) {
   // The atrium of the Ancient Books Library has a north-facing glazed
   // end. Cast a soft window grid on the wood, tinted by time of day.
   float daylight=(1.-.88*lightPhase.y)*(1.-weather.x*.54);
   float access=pow(1.-smoothstep(-6.4,8.2,pt.z),1.14);
   float wallGlow=1.-smoothstep(.2,2.56,abs(pt.x-4.46));
   float topGlow=.5+.5*cos(3.14159*(pt.z+1.14));
   vec3 warm=vec3(1.,.76,.47)*lamps;
   if(tag==220.) {
     // Alternating orientations of courses on the basketweave brick wall.
     vec2 uv=pt.zy/.413;
     vec2 block=floor(uv);
     if(mod(block.x+block.y,2.)<.5)uv=uv.yx;
     uv.y*=4.;
     float grout=max(edge(uv.x,.009),edge(uv.y,.031));
     float k=fract(sin(dot(floor(uv),vec2(4.157,15.37)))*4363.71);
     light*=.943+.14*k-.32*grout;
   }
   if(tag==221.){
     vec2 uv=pt.xz*vec2(6.51,.616);
     uv.y+=fract(31.421*sin(floor(uv.x)*16.63));
     float planks=fract(sin(dot(floor(uv),vec2(3.97,12.9)))*689.4);
     float grain=pt.x*295.+sin(pt.z*5.4)+sin(pt.x*62.+pt.z*1.155);
     light*=.88+.181*planks+.021*sin(grain)*(1.-smoothstep(.08,3.14,fwidth(grain)));
     light*=1.-.246*max(edge(uv.x,.009),edge(uv.y,.0015));
     vec3 ray=reflect(-v,N);
     vec2 hit=pt.xy+ray.xy*(-6.37-pt.z)/min(-.001,ray.z);
     float glare=(1.-smoothstep(4.88,5.9,abs(hit.x)))*(1.-smoothstep(6.98,8.09,hit.y));
     vec2 frame=fract(hit/vec2(1.8,1.942));
     glare*=smoothstep(.0,.13,min(abs(frame.x-.5),abs(frame.y-.5)));
     light+=vec3(.075,.082,.081)*glare*daylight*max(0.,-ray.z);
   }
   if(tag!=201.&&tag!=214.){
     light*=.855;
     light+=base*warm*(.192+.195*topGlow*wallGlow+.13*max(N.y,0.));
     light+=vec3(.245,.231,.219)*base*access*daylight;
   }
   if(tag==214.)light=mix(light,vec3(1.,.87,.59),lamps*.92);
 } else if (gallery>3.5) {
   // Soft pools of warm light on the carpet and side panels. Recessed
   // ceiling lamps are the same spacing as the strips built in lecture-rooms.js.
   vec2 size=vec2(3.417, gallery>5.5?2.702:3.405);
   vec2 cell=fract(vec2(pt.x,pt.z-11.765)/size+vec2(.5,0.))-.5;
   float wash=1.-smoothstep(.07,.64,length(cell));
   float row=1.-smoothstep(.16,.61,abs(cell.y));
   float stage=1.-smoothstep(.0,6.1,abs(pt.z+(gallery>5.5?6.87:11.7)));
   float side=smoothstep(4.31,8.8,abs(pt.x));
   float trim=smoothstep(.35,2.6,pt.y);
   light*=.849+.071*max(N.y,0.)+.054*trim;
   light+=base*vec3(1.,.874,.706)*lamps*(.13*wash+.086*row*side+.061*stage);
   light+=vec3(.034,.082,.089)*stage*(.42+.58*lamps);
   if(tag==201.)light=mix(base*.39,vec3(1.,.971,.888),lamps);
   if(tag==209.||tag==210.)light*=.96+.065*max(N.y,0.)+.062*abs(N.z);
   if(tag==212.){
     float sky=smoothstep(.44,3.42,pt.y)*(1.-skyShade);
     light+=vec3(.314,.329,.37)*sky;
   }
   if(gallery==5.){
     // A narrow wash under the archive lamps, centred above each case.
     float k=clamp(floor((-pt.z-1.234)/3.59+.5),0.,2.);
     float d=abs(pt.z+1.234+3.59*k);
     float cone=length(vec2((d-.86)*.89,(pt.y-3.26)*.284));
     float warm=(1.-smoothstep(.14,.91,cone))*smoothstep(6.83,8.33,-pt.x);
     light+=base*vec3(.72,.489,.217)*warm*lamps;
     if(tag==202. && N.y>.9){
       float reflections=(1.-smoothstep(.006,.245,abs(d-.86)))*smoothstep(5.36,7.72,-pt.x);
       light+=vec3(.187,.12,.065)*lamps*reflections;
     }
   }
   if(tag==208. && N.y<-.8)light*=.853+.17*wash;
   if(tag==202. && N.y>.89)light+=vec3(.079,.071,.053)*wash*lamps;
   if(tag==203. && side>.72 && pt.y>1.)
      light+=vec3(.072,.044,.017)*row*lamps;
 } else if (gallery>2.5) {
   // At the Basic Library, the circular opening is the main source of
   // daylight. A slatted partition filters a cooler light from the sides.
   float rad=length(pt.xz-vec2(3.47,.25));
   float high=smoothstep(3.92,4.32,pt.y);
   float band=1.-smoothstep(2.39,5.12,rad);
   float fade=1.-max(weather.x*.46,lightPhase.y*.91);
   float soffit=smoothstep(2.08,3.79,rad)*(1.-high);
   vec2 tile=abs(fract(pt.xz/vec2(2.8,3.65))-.5);
   float spot=(1.-smoothstep(.054,.64,length(tile)));
   vec3 ambientFill=vec3(1.,.917,.757)*lamps;
   light*=.859+.042*high-.126*soffit;
   light+=base*ambientFill*(.069+.098*spot+.056*soffit);
   light+=base*vec3(.82,.91,.995)*(.057*high+.142*band)*fade;
   if (tag==202. && N.y>.9) {
     vec3 ref=reflect(-v,N);
     vec2 top=pt.xz+ref.xz*(3.84-mod(pt.y,4.301))/max(.08,ref.y);
     vec2 fl=abs(fract(top/vec2(2.8,3.65))-.5);
     float glow=(1.-smoothstep(.02,.16,fl.x))*(1.-smoothstep(.12,.31,fl.y));
     light+=ambientFill*(.11*glow+.047)*(1.-abs(dot(v,N))*.46);
   }
   if (tag==207.) light+=vec3(.073,.086,.095)*fade;
   if (tag==208. && N.y<-.9) light*=.889;
   if (tag==216.) light*=1.085;
   // Retain contrast on the sunlit plaster at the top and bottom of the spiral.
   vec3 highlight=max(vec3(0.),light-.768);
   light+=highlight/(1.+4.1*highlight)-highlight;
   if (tag==201.) light=mix(light,vec3(.996,.984,.91),lamps*.86);
 } else if (gallery>1.5) {
   // The octagon in the gallery admits a pool of light to the ground floor.
   // Fade under the balcony and along the bases of the four piers.
   if (pt.z> -5.18) {
     vec2 p=abs(pt.xz-vec2(0.,2.703));
     float r=max(max(p.x,p.y),dot(p,vec2(.707107)));
     float shade=smoothstep(2.42,4.92,r)*(1.-smoothstep(3.64,4.54,pt.y));
     vec3 d=vec3(0.,7.34,2.703)-pt;
     float attenuation=1./(1.+.059*dot(d,d));
     float beam=.46+.54*max(0.,dot(N,normalize(d)));
     vec3 brass=vec3(1.,.817,.618)*lamps;
     float pier=length(p-vec2(4.963,4.57));
     float skirt=min(abs(pt.y),abs(pt.y-4.23));
     float recess=max(0.,min(min(7.52-p.x,pt.z+5.01),11.55-pt.z));
     float rim=min(abs(p.x-1.89),abs(p.y-1.89));
     float contact=1.-smoothstep(.03,.73,min(pier-.28,recess)+skirt);
     float cove=(1.-smoothstep(.07,.82,rim))*smoothstep(8.371,8.692,pt.y);
     light*=1.-.32*shade-.247*contact-.115*smoothstep(6.,8.7,pt.y)-.32*cove;
     light+=base*brass*attenuation*beam*(.48-.3*shade);
     if (tag==202. && N.y>.94) {
       float o=1.-smoothstep(1.17,3.57,r);
       float shine=pow(max(0.,dot(reflect(-normalize(d),N),v)),22.);
       light+=brass*(.12*o+.175*shine);
       light*=1.-.29*(1.-smoothstep(.0,.261,abs(r-3.386)))*smoothstep(4.03,4.23,pt.y);
     }
     if(tag==207.) light+=brass*(.019+.09*max(0.,dot(N,v)))*beam;
     if(tag==214.) light=mix(light,vec3(1.,.94,.754),.94*lamps);
     if(tag==201.) light=mix(light,vec3(1.,.977,.942),.98*lamps);
   }
 } else if (gallery>.5) {
   // Warm downlight on the two reading levels, cooler shade beneath
   // the balcony, with soft pools of light around the desk lamps.
   float ax=abs(pt.x);
   float side=smoothstep(6.25,8.1,ax);
   float over=max(side,max(smoothstep(7.45,8.72,pt.z),1.-smoothstep(-23.2,-22.,pt.z)));
   float under=over*(1.-smoothstep(3.49,4.2,pt.y));
   float column=abs(mod(pt.z+26.21,6.068)-3.034);
   float high=min(1.,pt.y*.143);
   float peel=11.71-ax*.384-pt.y;
   float ribbon=abs(mod(pt.z+26.889,1.265)-.6325);
   float glow=(1.-smoothstep(.02,.29,ribbon))*(1.-smoothstep(.08,.32,peel));
   float lit=1.-smoothstep(.17,.75,abs(mod(pt.y-.47,4.017)-2.062));
   vec3 key=vec3(1.,.802,.525)*lamps;
   vec3 diffuse=base*vec3(.83,.845,.862);
   light=mix(light,diffuse,.25*lamps);
   light*=.88+.085*high+.068*abs(N.z)-.265*under;
   light+=key*base*(.095+glow*.378);
   light+=key*vec3(1.,.813,.65)*.45*lit*(1.-smoothstep(.094,.553,column))*
          (1.-smoothstep(.45,.844,abs(ax-4.273)));
   float wallLight=(1.-smoothstep(.04,.52,abs(pt.y-6.886)))*smoothstep(9.,9.68,ax);
   light+=key*.189*wallLight;
   float lantern=max(0.,1.-length(vec3(pt.x*.253,(pt.y-7.641)*.271,(pt.z+24.48)*.251)));
   light+=key*.601*lantern*lantern;
   if(tag==217.){
     float wide=step(ax,2.3);
     float dx=mix(abs(abs(ax-5.854)-.653),abs(ax-1.251),wide);
     float dz=mix(abs(mod(pt.z+7.945,6.068)-3.034),abs(mod(pt.z+24.029,3.931)-1.9655),wide);
     float pool=max(0.,1.-length(vec2(dx,dz))*.965);
     light+=key*pool*pool*.524;
   }
   if(tag==214.)light=mix(base*.41,vec3(1.,.951,.806),lamps);
   if(tag==218.){
     vec2 xy=pt.xz;
     float w=smoothstep(.42,.8,abs(ax-4.273))+.85*smoothstep(.41,.96,column);
     float d=smoothstep(.1,.92,min(abs(ax-7.705),abs(ax-9.66)));
     light*=.43+.57*min(min(w,1.),d);
     float footprint=(1.-smoothstep(1.21,2.2,ax))*(1.-smoothstep(1.08,1.694,abs(mod(xy.y+24.029,3.931)-1.9655)));
     light*=1.-.398*footprint;
     light+=key*.063*(1.-smoothstep(.075,.59,ribbon))*pow(max(0.,1.-abs(dot(v,N))),1.52);
   }
 }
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
          closed: { value: 0 },
          gallery: { value: 0 },
          weather: world.u.weather,
          lightPhase: world.u.lightPhase,
          ao: { value: ao },
          shade: { value: null },
          shadowVP: { value: this.sunVP },
        },
      })
      this.depth = new T.MeshDepthMaterial({ side: T.DoubleSide })
      this.kind = 'classroom'
      this.seats = []
      this.lofts = []
      this.lights = true
      this.targets = []
      this.reading = false
    }
    add(g) {
      const o = new T.Mesh(g, this.mat)
      this.scene.add(o)
      return o
    }
    // Large interiors share the same 1024-square target. Each floor
    // occupies a vertical strip. Blur all contact areas in three passes,
    // avoiding one filtered canvas operation per desk or chair.
    contactMap(floors, density, offsetX, offsetZ, blur) {
      const size = this.contacts.width,
        temp = canvas(size, size)
      const c = temp.getContext('2d'),
        ink = this.ink
      const contact = (f, x, z, w, d, alpha = 0.9) => {
        c.setTransform(
          density,
          0,
          0,
          density,
          offsetX + (size * floors.indexOf(f)) / floors.length,
          offsetZ,
        )
        c.fillStyle = 'rgba(13,7,4,' + alpha + ')'
        c.fillRect(x - 0.5 * w, z - 0.5 * d, w, d)
      }
      const finishContacts = () => {
        ink.save()
        ink.resetTransform()
        for (const [radius, strength] of blur) {
          ink.filter = 'blur(' + radius + 'px)'
          ink.globalAlpha = strength
          ink.drawImage(temp, 0, 0)
        }
        ink.restore()
        this.mat.uniforms.ao.value.needsUpdate = true
      }
      return { contact, finishContacts }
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
    // An atlas, depth map and contact shadows serve the current room only.
    // Release unique geometries and label textures on a change of floor plan.
    resetLayout() {
      const materials = new Set()
      const textures = new Set()
      this.scene.traverse((o) => {
        if (!o.isMesh) return
        if (o.isInstancedMesh) o.dispose()
        o.geometry.dispose()
        if (o.material && o.material !== this.mat) materials.add(o.material)
      })
      for (const m of materials) {
        if (m.map) textures.add(m.map)
        m.dispose()
      }
      for (const map of textures) map.dispose()
      this.scene.clear()
      this.ink.save()
      this.ink.resetTransform()
      this.ink.fillStyle = '#fff'
      this.ink.fillRect(0, 0, 1024, 1024)
      this.ink.restore()
      this.mat.uniforms.ao.value.needsUpdate = true
      this.seats.length = this.lofts.length = 0
      this.targets.length = 0
      this.curtains = []
      this.screen = this.paper = this.texture = this.desktop = null
      this.wing = null
      this.rise = this.levels = null
      this.readers = []
      this.slideStop = this.focus = this.lessonView = null
    }
    prepare() {
      const key = this.site.key
      this.venue = Campus.venues?.[this.place[6]]
      this.classroomSpec = this.boarding || Campus.classrooms?.[this.place[1]]
      const layout =
        { 255607739: 'yqStudy', 196954487: 'media204' }[this.place[6]] ??
        this.librarySpec?.key ??
        this.annex?.title ??
        this.classroomSpec?.key ??
        (this.kind === 'library'
          ? this.place[1]
          : this.kind === 'dorm'
            ? this.residence.layout
            : this.venue
              ? this.venue.key
              : key === 'p'
                ? /北一|北四|东四|西一/.test(this.place[1])
                  ? 'tiered'
                  : /北|和同|海纳|西三|东五/.test(this.place[1])
                    ? 'studio'
                    : 'rows'
                : key === 's' && /第一|第二|第三|第四|教改|逸夫/.test(this.place[1])
                  ? 'rows'
                  : key === 's' && this.place[1] === '医学院楼'
                    ? 'tiered'
                    : key === 'y' && this.place[6] === 28728158
                      ? 'yqGallery'
                      : key === 'y' &&
                          /第六教学大楼|逸夫工商管理楼|数学科学研究中心/.test(this.place[1])
                        ? 'seminar'
                        : key === 'y' && /十一|十二|第九|液压|电机/.test(this.place[1])
                          ? 'studio'
                          : 'standard')
      const portal = this.annex ? null : this.option?.portal
      if (this.layout === layout && this.portal === portal) return
      this.portal = portal
      this.layout = layout
      this.resetLayout()
      this.labels = this.scene
      const B = new Draw(this),
        F = (this.field = new Ground(
          this.librarySpec?.bounds ??
            this.classroomSpec?.bounds ??
            this.venue?.bounds ??
            (this.venue ? [-13, -17, 13, 13] : [-8, this.residence?.balcony ? -9 : -7, 13, 13]),
          16,
        ))
      if (this.librarySpec) this.librarySpec.build(this, B, F)
      else if (this.venue) this.venue.build(this, B, F)
      else if (this.kind === 'library' || (this.kind === 'dorm' && !this.boarding)) {
        Campus.studyInterior(this, B, F)
      } else {
        this.classroom(B, F)
      }
      B.flush()
      B.stamp()
      F.read()
      F.free()
      this.refresh()
    }
    screenFactory() {
      // Chalk drawing and a switchable projection are generated entirely offline.
      this.screen = canvas(1536, 720)
      this.texture = new T.CanvasTexture(this.screen)
      this.texture.colorSpace = T.SRGBColorSpace
      this.texture.anisotropy = 4
      const display = new T.MeshBasicMaterial({ map: this.texture })
      return (x, y, z, w, h, angle) => {
        const mesh = new T.Mesh(new T.PlaneGeometry(w, h), display)
        mesh.position.set(x, y, z)
        mesh.rotation.y = angle
        this.scene.add(mesh)
        mesh.userData.kind = 'screen'
        this.targets.push(mesh)
        return mesh
      }
    }
    classroom(B, F) {
      if (this.classroomSpec?.room) {
        this.classroomSpec.room(this, B, F, this.screenFactory())
        return
      }
      const s = this.site,
        key = s.key,
        zhu = key === 'z',
        east = key === 'h',
        chip = key === 'q' || key === 's',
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
        [
          0,
          6.51,
          this.classroomSpec?.door ??
            (this.layout === 'yqGallery'
              ? '自 习 室'
              : this.layout === 'yqStudy'
                ? '三楼会议室'
                : this.layout === 'media204'
                  ? '204 多媒体'
                  : this.layout === 'seminar'
                    ? '会 议 室'
                    : '教    室'),
        ],
        [8.42, 6.51, this.layout === 'yqStudy' ? '二楼读书角' : east ? '悦读空间' : '阅  览  室'],
        [0, 11.66, '出    口'],
      ]) {
        box(x, 3.29, z, 2.42, 1.05, 0.212, light)
        for (const v of [-1, 1]) {
          box(x + v * 1.09, 1.391, z, 0.092, 2.79, 0.244, walnut, 203)
          box(x, 2.73, z, 0.052, 0.13, 0.262, walnut)
        }
        box(x, 2.76, z, 2.21, 0.094, 0.248, walnut)
        box(x, 3.15, z, 1.31, 0.38, 0.268, accent)
        B.sign(
          x === 0 && z < 10 && this.layout === 'tiered'
            ? '阶 梯 教 室'
            : this.layout === 'studio' && x === 0 && z < 10
              ? '研 讨 教 室'
              : name,
          x,
          3.15,
          z + (z > 10 ? -0.14 : 0.14),
          1.07,
          0.218,
          z > 10 ? PI : 0,
          '#fffde8',
        )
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
      if (this.portal) this.portal.draw(B)
      if (s.rooms && Campus.mountPosters) Campus.mountPosters(this, B)
      else
        for (let j = 0; j < 4; j++) {
          const x = -5.73 + j * 1.14
          box(x, 1.74, 6.635, 1.01, 1.49, 0.078, j === 1 && chip ? 0xf7ce4f : 0xe0e0d5)
          box(x, 2.09, 6.689, 0.802, 0.48, 0.036, [0x577d93, 0xb6653c, 0x828d5a, 0x44788b][j])
          for (let k = 0; k < 6; k++)
            box(x, 1.739 - k * 0.097, 6.692, 0.65 + random() * 0.15, 0.018, 0.033, 0x5f625e)
        }
      if (this.layout !== 'yqGallery') {
        box(1.72, 1.56, 6.68, 0.66, 0.405, 0.144, frame)
        B.sign('开放参观', 1.72, 1.56, 6.759, 0.55, 0.144, 0, '#bcf1ed')
      }
      // Ceiling diffusers, air supply and luminaires.
      for (let i = -3; i <= 3; i++)
        for (let j = 0; j < 7; j++) {
          const x = 2.4 + i * 2.64,
            z = -4.57 + 2.43 * j
          if (this.classroomSpec?.pendants && x < 5.26 && z < 6.4) continue
          box(x, 3.719, z, 1.24, 0.117, 0.545, 0xa6aaa8)
          box(x, 3.648, z, 1.177, 0.043, 0.503, white, 201)
          if ((i % 3 || j % 2) && i !== -2) continue
          box(x, 3.764, z + 1.15, 0.93, 0.075, 0.806, grey)
          for (let t = -3; t <= 3; t++)
            box(x, 3.721, z + 1.15 + t * 0.078, 0.704, 0.022, 0.034, steel)
        }
      const panel = this.screenFactory()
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
      if (this.classroomSpec) {
        this.classroomSpec.build(this, B, F, panel)
      } else {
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
            chip
              ? '求 实 求 真　大 气 大 为'
              : key === 'p' || key === 'y'
                ? '求 是 创 新'
                : '明 德 厚 学　求 是 创 新',
            -0.7,
            3.423,
            -5.64,
            key === 'p' || key === 'y' ? 2.685 : 4.8,
            0.329,
            0,
            '#67513e',
          )
        }
        for (const x of [-5.02, 3.56]) {
          box(x, 2.931, -5.43, 0.347, 0.45, 0.327, steel)
          for (let i = 0; i < 6; i++) box(x, 2.77 + 0.061 * i, -5.262, 0.28, 0.021, 0.015, frame)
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
        if (this.layout === 'yqGallery') {
          // White study carrels. A low partition preserves the screen sightline.
          for (let j = 0; j < 4; j++)
            for (const x of [-4.173, -1.596, 1.699, 3.942]) {
              const z = -1.935 + j * 1.86
              bank(x, z, 1.918, 2, 0xecebe3)
              for (let k = -1; k <= 1; k++) {
                const u = x + k * 0.951
                box(u, 0.652, z, 0.051, 1.26, 0.614, white)
                box(u, 1.231, z, 0.064, 0.122, 0.617, 0x8d8875)
              }
              box(x, 0.946, z - 0.278, 1.916, 0.298, 0.062, white)
              box(x, 1.092, z - 0.267, 1.874, 0.052, 0.063, steel)
            }
        } else if (this.layout === 'seminar' || this.layout === 'yqStudy') {
          // Long light-wood tables and an open centre aisle in teaching hall 6.
          for (const s of [-1, 1]) {
            const x = s * 2.367
            for (let i = 0; i < 5; i++) {
              const z = -1.575 + 1.365 * i
              bank(x, z, 2.947, 3, 0xd7b285)
              box(x, 0.418, z - 0.184, 2.811, 0.684, 0.054, 0xa9805b, 203)
            }
          }
          for (let j = 0; j < 54; j++)
            box(-6.32 + j * 0.251, 3.518, 8.994, 0.137, 0.239, 4.975, 0x645042, 203)
          for (const z of [7.467, 9.319, 10.68])
            box(0.364, 3.379, z, 13.984, 0.066, 0.152, white, 201)
        } else if (this.layout === 'tiered') {
          Campus.tiered(this, B, F)
        } else if (
          (chip && this.layout !== 'rows') ||
          this.layout === 'studio' ||
          this.layout === 'media204'
        ) {
          // Group tables and movable chairs in the Qingshuihe smart classroom.
          for (const x of [-4.19, -1.672, 1.64, 3.817])
            for (const z of [-1.52, 1.44, 4.272]) {
              desk(x, z, 1.575, 1.163, white)
              for (let j of [-1, 1])
                for (let u of [-1, 1]) {
                  chair(
                    x + j * 0.38,
                    z + 0.774 * u,
                    u,
                    this.layout === 'studio' ? (u > 0 ? 0x607e80 : 0xd9a800) : 0xe1e6e5,
                  )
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
        // The aisle turns just inside the door. Preserve the space beside
        // each chair and follow the curve of the reading tables.
        for (const j of [-1, 1]) {
          chair(x, z + 1.01 * j, j, 0xbb9265)
          rect(x, z + 1.01 * j, 0.49, 0.54)
        }
        F.stump(x, z, 0.88)
        this.deskShade(x, z, 1.72, 2.39)
        books(x - 0.42, z - 0.45, 2)
      }
      if (this.layout === 'yqGallery') Campus.yqGallery(B)
      this.mountBooks(B)
      B.sign(
        this.layout === 'yqStudy' ? '周亦卿楼  ·  读书角' : east ? '悦 读 空 间' : '静 心 阅 读',
        8.4,
        3.07,
        -5.86,
        3.3,
        0.365,
        0,
        '#8e5937',
      )
      // Corridor study benches, timber window sills and planters.
      for (let x of [-4.35, 8.45]) {
        if (this.layout === 'yqGallery') {
          const fabric = 0x38424c
          base(x, 10.924, 3.238, 0.936, 0.197, 0.37, fabric)
          box(x, 0.814, 11.272, 3.229, 0.89, 0.241, fabric)
          for (const s of [-1, 1]) box(x + s * 1.544, 0.55, 10.901, 0.216, 0.617, 0.94, fabric)
          for (let j = -1; j <= 1; j++) {
            box(x + j * 0.968, 0.448, 10.82, 0.958, 0.196, 0.717, 0x4c5054, 210)
            box(x + j * 0.968, 0.901, 11.115, 0.943, 0.806, 0.198, 0x464d50, 210)
          }
          continue
        }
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
    }
    mountBooks(
      B,
      positions = [
        [9.876, -3.2],
        [9.876, 0.31],
        [9.876, 3.82],
      ],
    ) {
      const paper = (this.paper = new T.CanvasTexture(canvas(2048, 1280)))
      paper.colorSpace = T.SRGBColorSpace
      paper.anisotropy = 4
      const material = new T.MeshBasicMaterial({ map: paper })
      // Every desk has the same atlas. Two instanced pages cover all desks
      // even in the largest reading rooms. Ray hits retain the seat index.
      // A writing table can face any wall. Keep the seat, book covers
      // and both halves of the readable page in the same local frame.
      this.readers = positions.map(([x, z, level = 0, yaw = 0]) => [
        x - 0.751 * Math.sin(yaw),
        z + 0.751 * Math.cos(yaw),
        yaw,
        level,
      ])
      for (const [x, z, level = 0, yaw = 0] of positions) {
        B.box(x, level + 0.793, z, 0.978, 0.035, 0.659, 0x215851, 203, yaw)
        for (const side of [-1, 1])
          B.box(
            x + 0.239 * side * Math.cos(yaw),
            level + 0.822,
            z + 0.239 * side * Math.sin(yaw),
            0.47,
            0.046,
            0.638,
            0xf4edda,
            0,
            yaw,
          )
      }
      for (const side of [-1, 1]) {
        const geo = new T.PlaneGeometry(0.479, 0.634)
        const uv = geo.getAttribute('uv'),
          v = geo.getAttribute('position')
        for (let i = 0; i < 4; i++) {
          const outer = side * v.getX(i) > 0
          uv.setX(i, 0.5 * (uv.getX(i) + (side > 0 ? 1 : 0)))
          v.setZ(i, outer ? 0.022 : 0.008)
        }
        const sheet = new T.InstancedMesh(geo, material, positions.length)
        const flat = new T.Matrix4().makeRotationX(-PI * 0.5)
        const transform = new T.Matrix4()
        positions.forEach(([x, z, level = 0, yaw = 0], i) => {
          transform.makeRotationY(-yaw).multiply(flat)
          transform.setPosition(
            x + side * 0.239 * Math.cos(yaw),
            level + 0.846,
            z + side * 0.239 * Math.sin(yaw),
          )
          sheet.setMatrixAt(i, transform)
        })
        sheet.instanceMatrix.needsUpdate = true
        sheet.userData.kind = 'guide'
        this.targets.push(sheet)
        this.scene.add(sheet)
      }
    }
    printGuide(page = this.page, paper = this.paper) {
      const s = this.site,
        chapters = s.chapters.concat(s.places || [])
      const [label, t, , , x, z, note] = chapters[page]
      const caption = s.rooms
        ? CampusBuildings.description(
            s,
            s.rooms.find((r) => r[0] === page),
            note,
          )
        : note
      const c = paper.image.getContext('2d')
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
      write((this.active && this.annex?.edition) || '校园漫游   /   沿途地标', 81, 238, 53, green)
      line(82, 295, 926, 295, 4, '#b8c6af')
      c.beginPath()
      for (const spot of s.chapters) c.lineTo(...coords(spot[4], spot[5]))
      c.lineWidth = 16
      c.strokeStyle = '#80a492'
      c.stroke()
      for (const spot of s.chapters) mark(...coords(spot[4], spot[5]), 20, ink)
      for (const spot of s.places || []) mark(...coords(spot[4], spot[5]), 15, green)
      const [a, b] = coords(x, z)
      mark(a, b, 49, '#fff9e8')
      mark(a, b, 36, accent)
      mark(a, b, 14, 'white')
      write('点左页回看上一页', 81, 1205, 53, green)
      write(String(page + 1).padStart(2, '0') + '  /  ' + chapters.length, 1131, 143, 66, accent)
      write(
        page >= s.chapters.length ? '步行地标' : '乘车 ' + TourUI.clock(t),
        1559,
        140,
        52,
        ink,
        408,
      )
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
      paper.needsUpdate = true
    }
    tap(x, y) {
      if (!this.active) return
      const ray = new T.Raycaster()
      ray.setFromCamera(new T.Vector2(x, y), this.cam)
      ray.far = this.venue ? 32 : 13
      // Test the visible surface before range checks. This keeps taps from
      // reaching a screen or chair through a partition or a closed curtain.
      const hit = ray.intersectObjects(
        this.site.rooms ? this.scene.children.filter((m) => m.visible && m.isMesh) : this.targets,
        false,
      )[0]
      if (!hit) return
      if (this.wing) return this.wing.tap(hit)
      if (hit.object.userData.kind === 'exhibit' && hit.distance < 9)
        return hit.object.userData.exhibit
      if (hit.distance < 12.6 && this.lessonView?.pageAt) {
        const slide = this.lessonView.pageAt(hit.point)
        if (Number.isInteger(slide)) return { slide }
      }
      if (hit.distance < 4.6 && this.lessonView?.handsetAt?.(hit.point)) return 'handset'
      if (hit.object.userData.kind === 'answer' && this.pos.z < 6.54) {
        const row = Math.floor((1 - hit.uv.y) * 3)
        return { choice: Campus.clamp(row, 0, 2) }
      }
      if (hit.object.userData.kind === 'desktop' && hit.distance < 2.88) return 'desktop'
      if (hit.object.userData.kind === 'guide' && hit.distance < 3.5) {
        if (this.site.rooms && !this.seated && hit.instanceId !== undefined)
          return this.readers[hit.instanceId]
        return hit.uv.x < 0.5 ? 'previous' : 'page'
      }
      if (hit.object.userData.kind === 'issue' && hit.distance < 8.6) {
        const info = hit.object.userData
        if (info.level === undefined || this.sameFloor([0, 0, 0, info.level])) return info
      }
      if (
        hit.object.userData.kind === 'screen' &&
        (this.venue || (this.pos.x < 5.33 && this.pos.z < 6.54))
      )
        return 'lesson'
      if (!this.site.rooms) return
      const { x: u, y: h, z: v } = hit.point
      if (
        this.residence?.switchTo &&
        hit.distance < 6.4 &&
        Math.abs(u) < 1.17 &&
        h > 2.78 &&
        h < 3.34 &&
        Math.abs(v - 6.79) < 0.12
      )
        return 'floor'
      if (
        this.option &&
        !this.annex &&
        !this.portal &&
        hit.distance < 10 &&
        Math.abs(u + 0.298) < 1.51 &&
        h > 2.78 &&
        h < 3.48 &&
        v < -5.267 &&
        v > -5.68
      )
        return 'floor'
      if (this.portal && hit.distance < 7 && this.portal.hit(u, h, v)) return 'floor'
      if (this.passage && hit.distance < 5 && h < 3.14) {
        const gate = this.gateAt(u, v)
        if (gate) return { gate }
      }
      if (hit.distance < 5 && Math.abs(u) < 1.1 && h < 3.14 + (this.rise?.(u, v) || 0) && v > 11.34)
        return 'exit'
      if (
        this.kind === 'dorm' &&
        hit.distance < 6.8 &&
        Math.abs(u) < 2.62 &&
        h > 0.74 &&
        h < 3.41 &&
        v < -5.4 &&
        v > -6.04
      )
        return 'curtain'
      // The mattress, guard and ladder are batched geometry. Only pick a
      // surface that the ray actually struck in front of the player.
      if (!this.seated && this.kind === 'dorm' && hit.distance < 5.6) {
        const loft = this.lofts.find(({ x, z, deck, ladder }) => {
          const lateral = Math.sign(x) * u
          return (
            (Math.abs(u - x) < 0.646 &&
              Math.abs(v - z) < 1.15 &&
              h >= deck - 0.082 &&
              h <= deck + 0.617) ||
            (lateral > 1.113 &&
              lateral < 1.421 &&
              Math.abs(v - ladder) < 0.201 &&
              h > 0.11 &&
              h < 2.079)
          )
        })
        if (loft) return { loft }
      }
      if (this.seated || hit.distance > 4.65) return
      // Seats are part of the batched furniture. Respect the local floor
      // height of the tier and let the visitor choose a particular chair.
      let d2 = 0.35 * 0.35,
        picked
      for (const group of [this.seats, this.readers])
        for (const pt of group) {
          if (!this.sameFloor(pt)) continue
          const dy = h - (pt[3] || 0),
            dist = (pt[0] - u) ** 2 + (pt[1] - v) ** 2
          if (dy > 0.31 && dy < (this.venue ? 1.17 : 1.11) && dist < d2) {
            picked = pt
            d2 = dist
          }
        }
      return picked
    }
    turnPage(step = 1) {
      const n = this.site.chapters.length + (this.site.places?.length || 0)
      this.page = (this.page + step + n) % n
      this.printGuide()
    }
    redraw(immediate = false) {
      if (this.lessonView) return this.lessonView.swap(this.lesson, immediate)
      if (this.venue) return Campus.hallSlide(this)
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
    get readingRoom() {
      return this.kind === 'library' || Boolean(this.librarySpec)
    }
    get action() {
      if (this.venue) return '切换大屏'
      if (!this.reading && this.classroomSpec) return this.classroomSpec.action
      return this.reading
        ? '翻页'
        : this.readingRoom
          ? '读导览'
          : this.kind === 'dorm'
            ? this.closed
              ? '拉开窗帘'
              : '拉上窗帘'
            : '换板书'
    }
    get title() {
      return this.annex?.title || this.place[1]
    }
    get label() {
      if (this.librarySpec) return this.librarySpec.caption + ' · 示意'
      if (this.layout === 'yqStudy') return '会议室与读书角 · 示意'
      if (this.layout === 'media204') return '204 多媒体教室 · 示意'
      if (this.venue) return this.venue.title + ' · 示意'
      if (this.classroomSpec) return this.classroomSpec.title + ' · 示意'
      return this.kind === 'library'
        ? '图书馆 · 示意'
        : this.kind === 'dorm'
          ? this.residence.label
          : this.layout === 'yqGallery'
            ? '信电展廊 · 示意'
            : this.layout === 'seminar'
              ? '会议室 · 示意'
              : this.layout === 'tiered'
                ? '阶梯教室 · 示意'
                : this.layout === 'studio'
                  ? '研讨教室 · 示意'
                  : '教学空间 · 示意'
    }
    get hint() {
      if (this.librarySpec) return this.librarySpec.hint
      if (this.boarding) return this.boarding.hint
      if (this.dormTour) return '按 V 参观整栋，X 看上铺，E 就座，L 拉窗帘'
      if (this.kind === 'dorm' && this.lofts.length) {
        const prefix = this.residence?.switchTo
          ? '按 V ' + this.residence.switchTo
          : this.residence?.balcony
            ? '窗外是阳台'
            : this.residence?.laundry
              ? '左侧有洗衣房'
              : '右侧有自习区'
        return prefix + '。点护栏或按 X 看上铺，E 就座'
      }
      if (this.residence?.switchTo)
        return '点门牌或按 V ' + this.residence.switchTo + '，E 坐下，L 拉窗帘'
      if (this.portal) return this.portal.hint
      if (this.option) return '点楼层牌或按 V 去' + this.option.title + '，按 E 坐下阅读'
      if (this.layout === 'yqStudy') return '前门是会议室，穿过右侧的门到读书角。两层合并展示'
      if (this.venue) return this.venue.hint
      if (this.classroomSpec) return this.classroomSpec.hint
      if (this.residence?.washroom) {
        const left = this.residence.privateBath
          ? '进门左转到卫浴'
          : '左侧是' + this.residence.washroom
        return (
          left +
          '，右边有自习区。' +
          (this.residence.balcony ? '穿过寝室可到阳台' : '点书桌电脑看地图')
        )
      }
      if (this.kind === 'dorm') return '左侧晾晒间，右侧自习区。书桌电脑可打开地图'
      if (this.kind === 'library') return '沿书架自由参观，坐下可翻阅校园导览'
      if (this.layout === 'yqGallery') return '点展板或按 V 看信电与机械展，前方是自习室'
      return this.site.rooms ? '点左侧展板看地图，前方教室，右侧阅览室' : '前方教室，右侧阅览室'
    }
    curtain(closed) {
      this.closed = closed
      for (const mesh of this.curtains) mesh.visible = closed
      this.refresh()
    }
    get landing() {
      const levels = this.levels
      return levels?.lift?.[levels.upper === this.field ? 0 : 1]
    }
    get canProject() {
      return !!(this.screen && (this.venue || this.lessonView?.projection))
    }
    get switchTo() {
      if (this.wing && !this.canProject) return '楼层图'
      if (this.dormTour) return '逛整栋'
      if (this.landing) return this.landing.label
      if (this.option?.through?.between)
        return this.annex ? '回' + this.place[1].slice(0, 2) : '惟学长廊'
      if (this.lessonView?.answer) return '应答器'
      if (this.venue?.style === 'geology') return '看图解'
      if (this.canProject && Campus.ProjectorView) return '看大屏'
      return (
        this.residence?.switchTo ||
        (this.option ? (this.annex ? this.option.backLabel || '回阅览室' : this.option.title) : '')
      )
    }
    visit(place, alternate = false) {
      this.place = place
      this.option = Campus.readingHalls?.[place[1]]
      this.annex = alternate && this.option ? this.option : null
      this.librarySpec = this.annex ?? Campus.libraries?.[place[1]]
      // Entry options are in the same order as the facade doors. Both
      // directions share one model and the same view of the outdoor court.
      const through = this.librarySpec?.through
      const gates = through?.between
        ? through.between.map((name) => this.site.rooms.find((r) => r[1] === name))
        : through
          ? this.site.entryOptions?.filter((r) => r[1] === place[1])
          : null
      this.passage = gates?.length === 2 ? gates : null
      this.kind = place[5] || 'classroom'
      this.dormTour = this.kind === 'dorm' && Campus.boarding?.[place[1]]
      this.boarding = alternate === 'tour' && this.dormTour
      this.residence =
        this.kind === 'dorm' && !this.boarding
          ? Campus.dormPlan(this.site.key, place, alternate)
          : null
      this.prepare()
      this.active = true
      this.seated = null
      this.onBunk = false
      this.reading = false
      this.lesson = 0
      if (this.screen) this.redraw(true)
      this.curtain(false)
      if (this.desktop) Campus.showDesktop(this)
      this.page = place[0]
      if (this.paper) this.printGuide()
      const back = this.passage?.[1]
      const reverse = back?.[0] === place[0]
      this.heading = reverse ? PI : 0
      this.mat.uniforms.gallery.value = this.venue?.style
        ? this.venue.style === 'geology'
          ? 5
          : this.venue.style === 'vision' || this.place[6] === 255623995
            ? 6
            : 4
        : this.librarySpec?.lighting === 'galleryWalk'
          ? 12
          : this.librarySpec?.lighting === 'central'
            ? 11
            : this.librarySpec?.lighting === 'salon'
              ? 10
              : this.librarySpec?.lighting === 'stacks'
                ? 9
                : this.librarySpec?.lighting === 'atrium'
                  ? 8
                  : this.librarySpec?.lighting === 'bookshop'
                    ? 7
                    : this.librarySpec?.lighting === 'spiral'
                      ? 3
                      : this.classroomSpec?.lighting === 'rotunda'
                        ? 2
                        : this.levels && !this.venue && !this.classroomSpec
                          ? 1
                          : 0
      if (this.venue?.shading) this.mat.uniforms.gallery.value = this.venue.shading
      if (this.kind === 'dorm') this.mat.uniforms.gallery.value = this.site.key === 's' ? -1 : -2
      if (this.levels) this.field = this.levels.entry ?? this.levels.upper
      // At the entrance to a standard classroom the right-hand corridor
      // leads to the reading room. Start clear of the backs of both benches.
      const corridor =
        this.kind === 'classroom' && !this.venue && !this.classroomSpec && !this.librarySpec
      const entry = reverse
        ? this.librarySpec.through.face + 1.471
        : (this.librarySpec?.entry ?? (corridor ? 9.763 : 10.31))
      this.pos = vec(0, 1.61 + (this.rise?.(0, entry) || 0), entry)
      const base = back ?? place
      const angle = base[4],
        mid = vec(base[2], 0, base[3])
      const north = vec(0, 1, 0)
      this.opening = this.frontOpening = null
      if (this.wing) return this.wing.start()
      const win =
        this.librarySpec?.streetWindow ??
        (this.residence && Campus.dormWindow?.(this.site, place, this.residence))
      if (win?.side) {
        // A connecting gallery can have its windows parallel to the path
        // rather than at one of the entrances. Anchor it in the site frame.
        this.skyRotation.setFromAxisAngle(north, win.angle)
        const normal = vec(win.side, 0, 0).applyQuaternion(this.skyRotation)
        const center = vec(win.x, win.level, win.z)
        this.opening = new T.Plane().setFromNormalAndCoplanarPoint(
          normal,
          center.clone().addScaledVector(normal, win.trim),
        )
        this.at = center.add(vec(0, 0, 4).applyQuaternion(this.skyRotation))
      } else if (win) {
        // Map the indoor glass to a bay on the main facade. Keep parallax as
        // the reader moves across the room, even at the top of the steps.
        const facing = angle + (win.turn ?? 0)
        this.skyRotation.setFromAxisAngle(north, PI - facing)
        const normal = vec(-Math.sin(facing), 0, Math.cos(facing))
        const center = mid
          .add(vec(win.offset * Math.cos(angle), win.level, win.offset * Math.sin(angle)))
          .addScaledVector(vec(-Math.sin(angle), 0, Math.cos(angle)), win.depth ?? 0)
        this.opening = new T.Plane().setFromNormalAndCoplanarPoint(
          normal,
          center.clone().addScaledVector(normal, win.trim),
        )
        this.at = center.addScaledVector(normal, win.face - 4)
        // On a through route at full scale both lobbies occupy their real
        // positions. Clip either facade while drawing the campus just once.
        if (this.passage && win.twoSided) {
          const front = this.passage[0],
            n = normal.clone().negate()
          // The Shahe reading garden is five risers below its forecourt.
          // Use the correct sill height even in a shared horizontal room.
          const sill = vec(front[2], win.frontLevel ?? win.level, front[3])
          this.frontOpening = new T.Plane().setFromNormalAndCoplanarPoint(
            n,
            sill.clone().addScaledVector(n, win.frontTrim ?? win.trim),
          )
          this.frontAt = sill.addScaledVector(n, 4 - 11.72)
        }
      } else {
        this.skyRotation.setFromAxisAngle(north, PI / 2 - angle)
        const reach = this.kind === 'dorm' ? 8.7 : 15.5
        this.at = mid.add(
          vec(-reach, this.librarySpec?.altitude ?? 7.55, 0).applyQuaternion(this.skyRotation),
        )
      }
    }
    sameFloor(pt) {
      if (this.wing) return this.wing.select(pt)
      if (!this.levels) return true
      if (this.levels.forHeight) return this.field === this.levels.forHeight(pt[3] || 0)
      // In a raked auditorium both tiers are above zero. Only seat the
      // visitor in the tier reached via the stairs, even with overlapping rows.
      const upper = (pt[3] ?? 0) > (this.levels.threshold ?? 0)
      return (this.field === this.levels.upper) === upper
    }
    nearestLoft() {
      let best = Infinity,
        loft
      for (const candidate of this.lofts) {
        if (
          this.boarding &&
          (candidate.level !== this.wing.level || candidate.room !== this.wing.room?.index)
        )
          continue
        const distance = (candidate.x - this.pos.x) ** 2 + (candidate.z - this.pos.z) ** 2
        if (distance < best) {
          best = distance
          loft = candidate
        }
      }
      return loft
    }
    seat(chosen) {
      if (this.seated) {
        this.pos.copy(this.seated)
        this.seated = null
        this.onBunk = false
        this.reading = false
        return
      }
      if (chosen?.loft && this.lofts.includes(chosen.loft)) {
        const { x, z, deck } = chosen.loft
        this.seated = this.pos.clone()
        this.reading = false
        this.onBunk = true
        if (this.boarding) {
          this.pos.set(x, deck + 0.875, z)
          this.seatYaw = chosen.loft.yaw
          return
        }
        this.pos.set(x * 0.965, deck + 1.091, z + 0.56)
        this.seatYaw = -Math.sign(x) * 1.014
        return
      }
      let best = Infinity,
        target
      this.reading = Array.isArray(chosen)
        ? this.readers.includes(chosen)
        : this.readingRoom ||
          (this.readers.length > 0 && this.pos.x > (this.kind === 'dorm' ? 4.55 : 5.59))
      for (const pt of this.reading ? this.readers : this.seats) {
        if (!this.sameFloor(pt)) continue
        if (chosen === pt) {
          target = pt
          break
        }
        const d = (this.pos.x - pt[0]) ** 2 + (this.pos.z - pt[1]) ** 2
        if (d < best) {
          best = d
          target = pt
        }
      }
      if (!target) {
        this.reading = false
        return
      }
      this.seated = this.pos.clone()
      this.wing?.seat(target)
      this.seatYaw = target[2] || 0
      this.pos.set(target[0], (this.reading ? 1.548 : 1.279) + (target[3] || 0), target[1])
    }
    // Atlas links can open at a photographed desk or landing. Only accept
    // authored, walkable points in this room, with its own floor height.
    frame(name) {
      if (!name) return
      const views = this.librarySpec?.views ?? this.classroomSpec?.views
      const shot =
        views && Object.hasOwn(views, name)
          ? views[name]
          : this.residence && (name === 'desk' || name === 'bunk')
            ? { z: 4.3 }
            : this.residence?.balcony && name === 'balcony'
              ? { z: -5.14 }
              : null
      if (!shot) return
      const field = shot.upper ? this.levels?.upper : this.field
      const { x = 0, z, yaw = 0, pitch = 0 } = shot
      if (!field?.allows(x, z)) return
      this.field = field
      this.pos.set(x, 1.61 + (this.rise?.(x, z) ?? 0), z)
      this.heading = yaw
      return { pitch, hint: shot.hint }
    }
    gateAt(x, z) {
      if (!this.passage || Math.abs(x) >= 1.21) return
      if (this.levels?.entry && this.field !== this.levels.entry) return
      if (z > 11.11) return this.passage[0]
      if (z < this.librarySpec.through.face + 0.624) return this.passage[1]
    }
    move(dx, dz) {
      const p = this.pos
      if (this.seated) this.seat()
      if (this.wing) return this.wing.move(dx, dz)
      this.field.walk(p, dx, dz)
      if (this.levels) this.field = this.levels.at(p, this.field)
      p.y = 1.61 + (this.rise?.(p.x, p.z) || 0)
      if (this.passage) return this.gateAt(p.x, p.z)
      if (this.portal?.cross(p.x, p.z)) return 'floor'
      return (
        p.z > 11.11 &&
        Math.abs(p.x) < 0.92 &&
        (!this.levels?.entry || this.field === this.levels.entry)
      )
    }
    leave() {
      this.wing?.cancel()
      this.active = false
      this.seated = null
      this.reading = false
    }
    paint(pos, q, fov, time) {
      const { gl } = this.world
      this.lessonView?.update?.(this.lights)
      if (this.curtains.length) this.mat.uniforms.closed.value = this.closed ? 1 : 0
      else this.mat.uniforms.closed.value = 0
      if (this.shadowPending && !this.wing) {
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
      const outsideWing = this.wing?.onWalkway?.(pos)

      // These venues are enclosed. Do not draw the entire district
      // underneath an opaque hall when the audience moves or looks around.
      if (
        (this.venue && !this.wing) ||
        this.librarySpec?.enclosed ||
        this.classroomSpec?.enclosed ||
        this.wing?.facesWall(pos, q, fov, this.world.cam.aspect)
      ) {
        gl.info.reset()
        gl.clear()
        this.cam.aspect = this.world.cam.aspect
        this.cam.fov = Campus.clamp(
          (2 * Math.atan(fov / Math.max(1.06, this.cam.aspect)) * 180) / PI,
          19,
          97,
        )
      } else {
        let opening = this.opening
        if (this.frontOpening) {
          const z = vec(0, 0, -1).applyQuaternion(q).z
          if (z > 0.32 || (z >= -0.32 && pos.z > (11.72 + this.librarySpec.through.face) * 0.5))
            opening = this.frontOpening
        }
        const centre = this.frontOpening && opening === this.frontOpening ? this.frontAt : this.at
        const outside = vec(pos.x, pos.y, pos.z - 4)
          .applyQuaternion(this.skyRotation)
          .add(centre)
        // A detached gallery and its stair towers share the outdoor depth buffer.
        this.world.inside = outsideWing ? null : (this.wing?.plan.shellId ?? this.wing?.plan.id)
        this.world.draw(outside, this.out, fov, time, false, opening)
        this.world.inside = null
        this.cam.copy(this.world.cam)
      }
      this.cam.near = 0.055
      this.cam.far = this.wing ? 128 : (this.librarySpec?.far ?? 73)
      this.cam.position.copy(pos)
      this.cam.quaternion.copy(q)
      this.cam.updateProjectionMatrix()
      this.cam.updateMatrixWorld(true)
      this.wing?.update()
      if (outsideWing) return
      this.mat.uniforms.lamps.value = this.lights ? 1 : 0
      gl.clearDepth()
      gl.render(this.scene, this.cam)
    }
  }
  Object.assign(Campus, { Hall, rooms, nearby })
})()
