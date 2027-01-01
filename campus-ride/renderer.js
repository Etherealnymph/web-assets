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
uniform vec4 seasons;
uniform float dawn;
uniform vec4 lampSpace;
uniform sampler2D lampMap;
vec3 airTint(vec3 c,vec3 ray){
 float sunset=lightPhase.x,night=lightPhase.y;
 c=mix(c,vec3(.69,.756,.79),weather.x*.7);
 c=mix(c,vec3(.875,.88,.86),weather.y*.57);
 float hot=pow(max(0.,dot(ray,sun)),4.);
 c=mix(c,mix(vec3(.725,.732,.86),vec3(1.06,.84,.634),hot),dawn*(1.-.56*weather.x));
 c=mix(c,mix(vec3(.905,.54,.478),vec3(1.05,.694,.404),hot),sunset*(1.-.61*weather.x));
 return mix(c,vec3(.102,.161,.264)+hot*vec3(.072,.096,.142),night);
}
// A single atmospheric colour meets the horizon both on geometry and on
// rays below the skyline, even when the drone sees past the terrain mesh.
vec3 horizonAir(vec3 d) {
 vec3 air=mix(vec3(.72,.816,.884),vec3(.99,.912,.77),.83*pow(max(0.,dot(d,sun)),4.5));
 return airTint(air,d);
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
 if(dawn>.001){
  vec3 early=mix(vec3(.98,.786,.704),vec3(.391,.591,.784),smoothstep(.005,.392,h));
  early=mix(early,vec3(.117,.237,.522),smoothstep(.24,1.,h));
  early=mix(early,mix(vec3(.665,.657,.766),vec3(1.07,.786,.64),sat(.58+w-w2*1.18+mu*.42)),cover);
  early+=vec3(1.,.762,.51)*(pow(mu,14.)*.314+pow(mu,1200.)*.39+smoothstep(.9995,.99963,mu));
  c=mix(c,early,dawn*(1.-weather.x*.84));
 }
 if(lightPhase.x>.001){
  vec3 late=mix(vec3(1.,.662,.401),vec3(.492,.35,.542),smoothstep(.0,.42,h));
  late=mix(late,vec3(.137,.176,.364),smoothstep(.17,.86,h));
  late+=pow(mu,6.)*vec3(.327,.168,.091);
  late=mix(late,mix(vec3(.435,.287,.388),vec3(1.11,.63,.366),sat(.72+w-w2*1.19+mu*.35)),cover);
  late+=vec3(1.,.65,.252)*(pow(mu,41.)*.48+pow(mu,2300.)*.4+smoothstep(.99939,.99951,mu));
  c=mix(c,late,lightPhase.x*(1.-weather.x*.81));
 }
 if(lightPhase.y>.001){
  vec3 night=mix(vec3(.131,.202,.335),vec3(.018,.031,.086),min(1.,f*1.13));
  vec2 st=d.xz/(1.+abs(d.y))*240.;
  float flicker=rnd(floor(st));
  float star=(1.-smoothstep(.01,.195,length(fract(st)-.5)))*smoothstep(.971,.999,flicker);
  night+=star*smoothstep(.025,.42,h)*vec3(.69,.76,1.)*(1.-cover);
  night+=vec3(.057,.083,.111)*cover;
  night+=vec3(.501,.701,1.)*(pow(mu,12.)*.14+pow(mu,290.)*.19+1.55*smoothstep(.99961,.99973,mu));
  night=mix(night,vec3(.082,.127,.202)+.054*w,weather.x);
   c=mix(c,night,lightPhase.y);
 }
 vec3 horizon=horizonAir(d)+vec3(1.,.74,.42)*(.048*pow(mu,5.));
 return mix((horizon-.42)*1.042+.42,c,smoothstep(.0,.069,h));
}
`
  const vs = `
 attribute vec4 ink;
 uniform vec4 entrySlide;
 #ifdef BRANCHES
 attribute vec4 tree;
 attribute vec3 span;
 attribute float tone;
 uniform vec4 seasons;
 uniform vec3 sun;
 #endif
 varying vec3 wPos;
 varying vec4 vInk;
 varying vec2 coord;
 uniform float now;
 void main(){
   #ifdef BRANCHES
   vec3 local=position;
   float angle=tree.w;
   float x=cos(angle),z=sin(angle);
   float evergreen=1.-step(.5,abs(ink.a*255.-43.));
   if(uv.x>=0.){
     float scale=1.-smoothstep(.35,.95,seasons.w)*(1.-evergreen);
     local*=scale;
     // Ginkgo crowns flare above the branches, conifers taper upward.
     float vase=1.-step(.4,abs(span.z-2.));
     local.xz*=(1.+vase*(.084+.23*position.y))*(1.-.98*step(2.6,span.z)*max(0.,position.y));
     float offset=tree.w*7.894+position.y*21.+position.z*5.41;
     local.xz+=vec2(sin(offset),cos(offset))*.045*scale;
   }
   local.xz=mat2(x,z,-z,x)*local.xz*span.x;
   local.y*=span.y;
   vec4 w=vec4(local+tree.xyz,1.);
   #else
   vec4 w=modelMatrix*vec4(position,1.);
   #endif
   #ifdef BRANCHES
   float rustle=sin(.84*now+dot(tree.xz,vec2(.34,.29))+local.y*.53);
   w.xz+=vec2(.031,.022)*rustle*clamp(position.y+.58,0.,1.);
   #elif defined(GROVE)
   w.xz+=vec2(.025,.02)*sin(.75*now+position.y*1.2+position.z*.81+position.x*.36)*min(1.,max(0.,position.y)*.1);
   #endif
   wPos=w.xyz;vInk=ink;coord=uv;
   #ifdef BRANCHES
   float sky=clamp(.58+position.y,0.,1.);
   float faceSun=dot(normalize(local+vec3(.001,.06,.001)),sun);
   vInk.rgb*=tone*(.901+.173*sky+.125*faceSun);
   if(uv.x<0.)coord.x=(span.z-uv.x)*.25;
   #endif
   #ifndef GROVE
   float part=ink.a*255.;
   if(part>138.5 && part<142.5 && distance(w.xz,entrySlide.xy)<1.18){
     w.xz+=(part<140.5?-1.:1.)*entrySlide.zw;
     wPos=w.xyz;
   }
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
 float fogDist=dist*(1.-clearView*smoothstep(.01,.79,-ray.y)*.737)*(1.+weather.y*4.4+dawn*.64*(1.-smoothstep(0.,28.,ht)));
 float amount=1.-exp(-pow(fogDist*mist*.00149,1.34)*(1.-.24*smoothstep(0.,90.,ht)));
 c=mix(c,horizonAir(ray),amount);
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
uniform sampler2D canopy,twigs;
#else
uniform sampler2D occlusion;
uniform vec4 aoBounds;
uniform sampler2D lake;
uniform mat4 waterProject;
uniform float paneReflection;
#endif
float line(float x,float k){float f=max(fwidth(x),.00001);return (1.-smoothstep(k,k+f,abs(fract(x+.5)-.5)))*(1.-smoothstep(.2,.68,f));}
float starAt(vec2 p,vec2 center,float r,vec2 aim){
 vec2 d=p-center;
 float a=atan(d.y,d.x)-atan(aim.y,aim.x);
 float b=abs(mod(a+.628318531,1.25663706)-.628318531);
 float dist=length(d)*cos(1.25663706-b)-.309017*r;
 return 1.-smoothstep(-.06,.06,dist);
}
float boxMask(vec2 g,vec2 q,vec2 edge){
 vec2 m=1.-smoothstep(edge-g*.45,edge+g*.55,abs(q));
 return m.x*m.y;
}
void main(){
 if(pass==2 && wPos.y<waterHeight-.012)discard;
 vec3 col=vInk.rgb;
 float tag=floor(vInk.a*255.+.5);
 #ifdef GROVE
 vec4 leaf=texture2D(canopy,coord);
 float bare=tag==43.?0.:seasons.w;
 float branches=0.;
 if(bare>.001) branches=texture2D(twigs,coord).r;
 // Leaf and twig masks affect both colour and the two shadow passes.
 float cutoff=.28+.106*smoothstep(.32,.97,bare);
 if(max(leaf.a*(1.-bare),branches*bare*1.19)<cutoff)discard;
 float luma=clamp(leaf.g/max(.01,leaf.a),.29,1.1);
 float variation=clamp(col.g*.92+col.r*.37,.49,.98);
 vec3 spring=mix(vec3(.296,.586,.216),vec3(.687,.83,.271),variation);
 vec3 summer=mix(vec3(.104,.339,.16),vec3(.358,.641,.175),variation);
 if(tag==45.){
   float scatter=n2(vec2(wPos.y*4.5,wPos.x*3.8-wPos.z*4.3));
   float buds=smoothstep(.46,.75,.68*scatter+.32*n2(wPos.xz*2.14+vec2(wPos.y*1.54,0.))+.271*(luma-.45));
   spring=mix(spring,vec3(1.12,.83,.874),buds);
 }
 if(tag==43.){
   summer=mix(col,vec3(.137,.376,.176),.38);
   spring=mix(col,spring,.26);
 }
 if(tag==44.)spring*=vec3(1.09,1.07,1.18);
 if(tag==46.)spring*=vec3(1.15,.83,.98);
 vec3 winter=tag==43.?col*vec3(.79,.79,1.02):vec3(.32,.258,.201);
 col=(seasons.x*spring+seasons.y*summer+seasons.z*col+seasons.w*winter)*mix(luma,.91,bare);
 col*=.905+.18*n2(wPos.xz*2.8);
 #else
 if(tag==114.&&seasons.w>.5)discard;
 if(tag==115.&&seasons.y<.42)discard;
 if(tag==116.){
   vec2 thread=abs(fract(coord)-.5);
   if(all(greaterThan(thread,vec2(.064)))||min(fwidth(coord).x,fwidth(coord).y)>.93)discard;
 }
 if(tag==137.){
   // Horizontal tube rails. Vertical posts are farther apart.
   float h=abs(fract(coord.y)-.5);
   float v=abs(fract(coord.x)-.5);
   if((h>.075||fwidth(coord.y)>.98)&&(v>.036||fwidth(coord.x)>.81))discard;
 }
 if(tag==138.){
   // Slotted concrete balustrade with painted diagonal fillets.
   vec2 hole=fract(coord)-.5;
   if(fwidth(coord.x)<.87&&abs(hole.x)<.39&&abs(hole.y)<.30&&abs(hole.y-hole.x)>.103)discard;
 }
 if(tag==113.){
   // Forged bars with two horizontal tie rails. Let light and shadows
   // through the openings. Reduce shimmer below one pixel.
   float rail=abs(abs(coord.y-.5)-.39);
   float f=fwidth(coord.x);
   float picket=abs(fract(coord.x)-.5);
   if(rail>.035&& (f>.72||picket>.125))discard;
 }
 #endif
 if(pass==1){gl_FragColor=vec4(1.);return;}
 vec3 eye=cameraPosition-wPos;
 float dist=length(eye);eye=normalize(eye);
 vec3 N=normalize(cross(dFdx(wPos),dFdy(wPos)));
 float ndl=max(0.,dot(N,sun));
 float patches=0.;float glass=0.,metal=0.,occlude=1.,glow=0.,trans=0.,windowLight=0.;
 #ifdef GROVE
 ndl=.522+.075*abs(dot(sun,N));
 trans=.5*(1.-.64*bare);
 N=vec3(0.,1.,0.);
 #else
 vec2 ground=wPos.xz,uv=abs(N.y)>.64?ground:vec2(abs(N.x)>.62?wPos.z:wPos.x,wPos.y);
 float nearFade=1.-smoothstep(28.,160.,dist);
 float grain=texture2D(grit,uv*.30).g-.5;
 patches=n2(uv*.31)-.5;
 if(tag==114.){
   vec2 f=coord-.5;
   if(dist<24.&&dot(f,f)>.001&&abs(N.y)>.51){
     float a=atan(f.y,f.x)*1.59155;
     float vein=1.-smoothstep(.01,.056,abs(fract(a)-.5));
     col+=vec3(.113,.099,.077)*vein*(1.-smoothstep(5.,24.,dist));
   }
   col=mix(col,vec3(.531,.412,.187),seasons.z*.68);
   trans=.18;
 }
 if(tag==115.){trans=.38;ndl=.55+.42*ndl;}
 if((tag>=100.&&tag<111.)||(tag==112.&&abs(N.y)<.25)){
 // Apply window recesses, blinds and stone reveals to blank distant walls too.
 // Those have no supplied UVs, so anchor bays to the dominant horizontal axis.
 bool inherited=tag==112.;
 vec2 bay=inherited?vec2((abs(N.z)>abs(N.x)?wPos.x:wPos.z)*.273,(wPos.y-.06)/3.27):coord;
 vec2 spanAA=max(fwidth(bay),vec2(.00002));
 float style=inherited?100.:tag;
 if(inherited)col=mix(col,vec3(.88,.83,.73),.24);
 vec2 p=fract(bay)-.5;float dorm=step(101.5,style);
 float horizontal=step(103.5,style)*(1.-step(104.5,style));
 float tower=1.-step(.3,abs(style-101.));
 vec2 size=mix(vec2(.335,.326),vec2(.393,.29),dorm);
 size=mix(size,vec2(.244,.37),tower);
 size=mix(size,vec2(.51,.336),horizontal);
 if(style>=105.){
   size=vec2(.303,.282);
   if(style==107.||style==108.){
     // Tall painted panels are aligned to the bays, so the same windows
     // continue across short end walls and individual courtyard wings.
     bool seven=style==108.;
     size=seven?vec2(.247,.266):vec2(.316,.288);
     float panel=boxMask(spanAA,p,vec2(size.x+.016,.53));
     vec3 wash=seven?vec3(.995,.757,.257):vec3(.86,.868,.784);
     if(seven){
       panel*=smoothstep(3.21,3.34,wPos.y);
       float edge=boxMask(spanAA,p,vec2(size.x+.037,.53));
       col=mix(col,vec3(.72,.37,.253),edge*smoothstep(3.21,3.34,wPos.y));
     }
     col=mix(col,wash,panel);
   }
   if((style==105.||style==109.) && dist<120.){
    vec2 clay=uv*(style==109.?vec2(4.65,12.):vec2(3.73,9.18));
    clay.x+=.5*mod(floor(clay.y),2.);
    float mortar=max(line(clay.x,.047),line(clay.y,.064));
    col=mix(col,col*(.92+.13*rnd(floor(clay)))+vec3(.127,.138,.132)*mortar,nearFade);
   }
 }
 float hole=boxMask(spanAA,p,size),inner=boxMask(spanAA,p,size-vec2(.029,.031));
 float shadowBox=boxMask(spanAA,p-vec2(.028,-.06),size-vec2(.049,.067));
 float random=rnd(floor(bay)+floor(vInk.rg*255.+.49)*.81);
 float floorLine=1.-smoothstep(.005,.031,abs(p.y+.395));
 col*=1.-floorLine*(.04+.048*nearFade);
 float stripe=max(line(bay.y,.026),line(bay.y+.082,.011)*.8);
 col*=1.-stripe*.13-max(line(bay.x,.005),line(bay.y*4.,.008))*.042*nearFade;
 col=mix(col,col*.75,hole);
 vec3 pane=mix(vec3(.115,.178,.22),vec3(.283,.401,.479),random);
 pane=mix(pane,vec3(.485,.55,.564),step(.82,random)*.56);
 float innerLines=max(line(bay.x*mix(2.,3.,dorm),.015),line(bay.y-.66,.014));
 if(style==107.)innerLines=max(line(bay.x*3.,.019),line(bay.y-.64,.016));
 pane=mix(pane,style==107.?vec3(.233,.147,.125):vec3(.55,.578,.566),innerLines*.78);
 float trim=boxMask(spanAA,p+vec2(.0,.015),size-vec2(.054,.039));
 // Blinds and the soft shadow of each window reveal break up long elevations.
 float blind=step(.68,random)*(1.-smoothstep(.03,.11,p.y+random*1.7-1.31))*(1.-smoothstep(.08,.25,fwidth(bay.y)));
 pane=mix(pane,vec3(.65,.65,.60)*(1.-.14*line(bay.y*16.,.15)),blind*.39*trim);
 pane*=mix(.55,1.,shadowBox);
 pane+=.048*vec3(.64,.8,1.)*trim*smoothstep(-.2,.31,p.y);
 float sill=boxMask(spanAA,p+vec2(0.,size.y+.024),vec2(size.x+.022,.02));
 col=mix(col,col*.68,sill*.7);
 col=mix(col,vec3(.94,.87,.77),boxMask(spanAA,p+vec2(0.,size.y),vec2(size.x+.018,.012))*.51);
 
 col=mix(col,pane,inner);glass=inner;
 windowLight=inner*(1.-.74*innerLines)*smoothstep(.43,.68,random)*(.64+.36*random)*(.86+.14*p.y);
 float low=step(0.5,style-104.);
 occlude*=.86+.14*smoothstep(.0,6.,wPos.y);
 if(low>.5)col*=.86;
 }else if(tag==121.){
    float frame=max(line(coord.x,.033),line(coord.y,.043));
    col=mix(col*.88+vec3(.034)*rnd(floor(coord)),vec3(.641,.679,.694),frame*.829);
    glass=.73;
 }else if(tag==120.){
    // Curtain walls. Mullions follow the real bay pitch around each bend.
    float slim=max(line(coord.x,.022),line(coord.y,.020));
    float spandrel=1.-smoothstep(.083,.137,abs(fract(coord.y+.5)-.5));
    float shutter=rnd(floor(coord)+floor(vInk.rb*31.));
    col*=.87+.25*shutter+.084*sin(coord.y*3.14159+.31*shutter);
    col=mix(col,vec3(.196,.246,.281),spandrel*.66);
    col=mix(col,vec3(.601,.616,.577),slim*.674);
    glass=(1.-.73*spandrel)*(1.-slim);
    windowLight=smoothstep(.76,.934,shutter)*glass*.89;
 }else if(tag==119.){
    vec2 p=vec2((coord.x-.392)*1.44,coord.y-.5);
    float d=length(p);
    col=mix(vec3(.806,.815,.772),vec3(.275,.321,.316),1.-smoothstep(.362,.395,d));
    col*=.82+.18*line(d*9.5,.12);
    col+=.12*(1.-smoothstep(.42,.44,d))*line(coord.x*19.,.2);
    if(coord.x>.726) col*=.82+.16*line(coord.y*11.,.212);
    metal=.54;
 }else if(tag==117.){
   // Small clipped shrubs use world-space foliage on the sides as well as
   // the top. Coarse patches remain visible after fine leaves fade out.
   vec2 hedge=uv+vec2(wPos.z*.183-wPos.x*.123,0.);
   float mass=.51*n2(hedge*2.4)+.49*n2(hedge*5.9);
   float copper=smoothstep(.015,.167,col.r-col.g);
   float lightness=clamp(max(col.r,col.g)*1.7,.32,1.);
   vec3 spring=mix(vec3(.29,.551,.128),vec3(.553,.354,.176),copper);
   vec3 summer=mix(vec3(.162,.398,.129),vec3(.297,.346,.142),copper);
   vec3 autumn=mix(vec3(.371,.419,.113),vec3(.685,.297,.142),copper);
   vec3 winter=mix(vec3(.17,.291,.175),vec3(.352,.252,.143),copper);
   vec3 tone=spring*seasons.x+summer*seasons.y+autumn*seasons.z+winter*seasons.w;
   col=mix(col,tone,.41+(.26-.20*copper)*(1.-seasons.z))*(.73+lightness*.295);
   // Multi-scale filtered noise keeps the pattern irregular and avoids
   // moiré and bright stippling as the view travels along the hedge.
   float upright=1.-smoothstep(.53,.94,abs(N.y));
   float contrast=max(upright,copper*.91);
   col*=1.+(.24+.39*contrast)*(mass-.5);
   if(dist<46.){
     float frond=n2(mat2(.76,-.65,.65,.76)*hedge*vec2(14.,19.));
     float blade=n2(mat2(.519,.854,-.854,.519)*hedge*vec2(23.,28.));
     float speck=smoothstep(.43,.66,.61*frond+.39*blade)-.5;
     col*=1.+(1.-smoothstep(13.,46.,dist))*((.11+.37*contrast)*speck+.18*grain);
   }
   ndl=.24+.66*ndl;trans=.362;
 }else if(tag==118.){
   col=vec3(.386,.572,.179)*seasons.x+vec3(.21,.476,.142)*seasons.y+vec3(.539,.567,.178)*seasons.z+vec3(.552,.469,.298)*seasons.w;
   ndl=.58;trans=.29;
 }else if(tag==10.||tag==11.||tag==66.||tag==90.||tag==91.){
 float broad=fbm(ground*.09);
 float fleck=n2(ground*3.2);
 col*=.84+.32*broad+.154*(fleck-.5)+.165*grain;
 col=mix(col,col*vec3(1.12,.99,.81),smoothstep(.53,.68,broad));
 if(tag!=66. && col.g>col.r*.96 && col.g>col.b*1.16){
    col*=vec3(1.)+seasons.x*vec3(.141,.175,.042)+seasons.y*vec3(-.158,.023,.15);
    col=mix(col,mix(vec3(.376,.385,.278),vec3(.701,.644,.476),broad)*(.91+.178*fleck),seasons.w*.86);
    if(dawn>.0)col+=.046*dawn*fleck;
 }
 if(tag==66.)col*=.985+.035*sin(ground.x*.8+ground.y*.77);
 if(tag==91.){col*=1.+grain*.17;trans=.17;}
 }else if(tag==12.||tag==13.||tag==92.){
 col*=.99+.095*patches+.125*grain + .088*(n2(uv*7.)-.5)*nearFade;
 }else if(tag==14.||tag==15.||tag==16.||tag==18.||tag==93.){
 vec2 cell=uv*vec2(.91,1.82);
 float grid=max(line(cell.x,.006),line(cell.y,.008));
 col*=(.999+.04*grain+.05*patches+.056*(rnd(floor(cell))-.5)*nearFade)*(1.-.21*grid);
 }else if(tag==144.){
   // Granite panel joints, brass-edged red inlays and a warm coarse grain.
   // Filter the thin double borders in the distance and on a moving camera.
   vec2 a=coord/3.28;
   float major=max(line(a.x,.008),line(a.y,.008));
   float fine=max(line(a.x*4.,.006),line(a.y*4.,.006));
   float side=max(max(line(a.x-.047,.006),line(a.x+.047,.006)),
                  max(line(a.y-.047,.006),line(a.y+.047,.006)));
   vec2 b=abs(fract(a+.5)-.5);
   float mark=max(b.x,b.y),f=max(.001,fwidth(mark));
   col*=1.-.246*major-.32*side-.126*fine+.049*grain+.054*(rnd(floor(a*4.))-.5)*nearFade;
   col=mix(col,vec3(.66,.44,.298),1.-smoothstep(.066,.066+f,mark));
   col=mix(col,vec3(.556,.182,.135),1.-smoothstep(.046,.046+f,mark));
 }else if(tag==145.){
   vec2 brick=coord*vec2(3.6,7.2);
   brick.x+=.5*mod(floor(brick.y),2.);
   float gap=max(line(brick.x,.019),line(brick.y,.039));
   col*=(.949+.135*rnd(floor(brick))+.077*grain)*(1.-.23*gap);
 }else if(tag==129.){
   // Staggered brick for the panels between modelled windows.
   vec2 tile=uv*vec2(3.73,9.18);
   tile.x+=.5*mod(floor(tile.y),2.);
   float mortar=max(line(tile.x,.041),line(tile.y,.056));
   float soft=nearFade*(1.-smoothstep(.31,.94,max(fwidth(tile.y),fwidth(uv.x)*3.73)));
   col=mix(col,col*(.926+.149*rnd(floor(tile)))+vec3(.125,.1,.092)*mortar,soft);
   col*=.957+.065*grain+.103*patches;
 }else if(tag==127.){
 // Glazed roof tiles follow the curved roof surface. Low-pass both
 // directions independently to keep the detail stable on an aerial pass.
 float roll=coord.x;
 float crest=cos(6.283185*roll);
 float fade=1.-smoothstep(.24,.81,fwidth(roll));
 float row=line(coord.y,.026);
 float seam=line(roll-.21,.025);
 col*=1.+.13*grain+.153*patches+fade*(.138*crest+.065*sin(6.283185*roll))-.135*row-.207*seam;
 col+=vec3(.04,.041,.043)*pow(max(crest,0.),5.)*fade*(.46+.54*ndl);
 }else if(tag==132.){
    glass=1.26;
 }else if(tag==131.){
    // Bright silvered glass set into the stone arch in Yuquan.
    glass=1.28;
    col=mix(col,vec3(.431,.596,.596),.18);
 }else if(tag==139.||tag==141.){
 glass=1.12;col=mix(col,vec3(.09,.217,.26),.28);
 }else if(tag==140.||tag==142.){metal=.7;
 }else if(tag==130.){
 // Recessed mirror glazing under the eaves of a tall entrance.
 glass=1.24;col=mix(col,vec3(.09,.217,.26),.33);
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
 else if((tag>=55.&&tag<=58.)||tag==98.||tag==136.||tag==77.){glow=.8;}
 else{
 col*=.994+.047*grain+.035*patches;
 if(tag==4.||tag==1.||tag==99.){float tile=max(line(uv.x*.88,.005),line(uv.y*1.75,.01));col*=1.-.057*tile;}
 if(tag==85.)occlude=.74+.26*smoothstep(0.,2.,wPos.y);
 }
 #endif
 float visibility=lookup(ndl,N);
 #ifdef GROVE
 visibility=.31+.69*visibility;
 #endif
 #ifndef GROVE
 // Small leaf clusters around the canopy shade, with a distance fade to
 // keep paths quiet at speed. Sports surfaces, floors and buildings stay clear.
 if((tag==12.||tag==13.||tag==16.||tag==10.||tag==11.||tag==92.||tag==90.)&&dist<27.&&N.y>.76){
   vec2 tile=wPos.xz*3.35;
   float id=rnd(floor(tile));
   vec2 cp=fract(tile)-.5;
   vec2 axis=vec2(cos(id*111.),sin(id*111.));
   float spread=n2(wPos.xz*.39)+.11*n2(wPos.xz*3.2);
   float density=seasons.z*.42+seasons.x*.123+seasons.w*.068;
   if(id<density*smoothstep(.486,.81,spread)){
     float mask=length(vec2(dot(cp,axis)*1.86,dot(cp,vec2(axis.y,-axis.x))));
     vec3 fallen=mix(vec3(.949,.65,.13),vec3(.59,.239,.072),fract(211.*id));
     fallen=mix(fallen,vec3(1.,.772,.807),seasons.x);
     col=mix(col,fallen,(1.-smoothstep(.108,.19,mask))*(1.-smoothstep(12.,27.,dist))*.88);
   }
 }
 #endif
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
 diffuse=mix(diffuse,vec3(.283,.337,.512)+vec3(.929,.516,.276)*ndl*visibility+.093*N.y,dawn*(1.-.6*clouds));
 diffuse=mix(diffuse,vec3(.205,.192,.263)+vec3(1.03,.421,.159)*ndl*visibility+.071*N.y,late*(1.-.47*clouds));
 diffuse=mix(diffuse,vec3(.056,.084,.15)+vec3(.061,.092,.132)*ndl*visibility,night);
 bool covered=tag==125.||tag==126.||(tag>=133.&&tag<=136.);
 if(snow>0.&&!covered){
  float frost=smoothstep(.18,.78,N.y+.471*patches);
  #ifdef GROVE
   frost=.76*smoothstep(.14,.8,.48+.34*leaf.g+(n2(wPos.xy*.57)-.46)*1.82);
  #endif
  col=mix(col,vec3(.943,.976,.989),frost*snow);
 }
 if(wet>0.&&!covered)col*=1.-.205*wet;
 vec3 reflected=reflect(-eye,N);
 float fresnel=pow(1.-max(0.,dot(eye,N)),4.);
 vec3 c=col*sqrt(max(diffuse,vec3(.04)))*occlude;
 c+=col*trans*(1.-night*.93)*vec3(1.,.88,.62)*(.20+.47*pow(max(0.,dot(-eye,sun)),3.))*(.28+.72*visibility);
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
 if(tag==130.){
   // The facing tree line changes with the camera and the seasons.
   vec3 p=wPos+reflected*(28./max(.42,abs(dot(reflected,N))));
   float lateral=dot(p.xz-vec2(-466.785,422.31),vec2(.428,.904));
   float trees=smoothstep(5.,14.,abs(lateral))*(1.-smoothstep(17.,23.,abs(lateral)));
   float crown=8.65+2.98*(n2(p.xz*.57)-.38)+.82*(n2(p.xy*1.54)-.4);
   vec3 foliage=mix(vec3(.105,.253,.158),vec3(.441,.287,.141),seasons.z);
   env=mix(env,foliage,trees*(1.-smoothstep(crown-1.1,crown+.14,p.y))*(1.-.64*seasons.w)*.82);
   env+=vec3(.039,.131,.21)*(.64+.36*h);
 }
 if(tag==131.){
    // The tall legs reflect the bright patch of sky above the north lawn,
    // with a dark break where another floor crosses the mirrored arch.
    float silver=smoothstep(.47,.71,vInk.g);
    float light=.05+.23*silver;
    env=mix(env,vec3(.851,.922,.839),.31*silver);
    env+=vec3(light*.76,light,light*.85)*smoothstep(.03,.56,reflected.y);
 }
 env+=.07*patches;
 env=airTint(env,reflected);
 c=mix(c,env,sat(glass*((tag==130.?.368:tag==131.?.481:.16)+.31*fresnel+.08*h)+metal*(.06+.33*fresnel)));
 float spec=pow(max(0.,dot(reflected,sun)),60.);
 c+=vec3(1.,.91,.66)*spec*(glass*.64+metal)*visibility;
 }
 #ifndef GROVE
 if(wet>.01&&N.y>.76&&wPos.y<2.7&&tag!=10.&&tag!=11.&&tag!=66.&&tag!=117.&&tag!=118.&&!covered){
  float drops=n2(wPos.xz*3.2+now*.11),pool=smoothstep(.28,.66,patches+.49+.2*drops);
  float shine=pool*(fresnel*.52+.08)+.08;
  c=mix(c,vec3(.509,.598,.69)+.11*drops,shine*wet*(1.-.74*night));
 }
 if(tag==132. && paneReflection>0. && pass==0){
   // Projection onto the glass already accounts for the view direction.
   // Keep a dark blue underlayer and a hint of the interior at night.
   vec4 projected=waterProject*vec4(wPos,1.);
   vec2 st=projected.xy/projected.w*.5+.5;
   vec3 garden=texture2D(lake,clamp(st,.001,.999)).rgb;
   vec2 rim=min(st,1.-st);
   float edge=smoothstep(.001,.026,min(rim.x,rim.y));
   c=mix(c,garden*vec3(.69,.77,.82),edge*paneReflection*(.72+.2*fresnel-.29*night));
 }
 if(night+.32*late>.01){
  if((tag>=30.&&tag<=32.)||tag==95.||tag==76.||tag==130.||tag==132.){
   vec2 span=vec2(abs(N.x)>.66?wPos.z:wPos.x,wPos.y)/vec2(3.6,3.9);
   float light=rnd(floor(span));
   windowLight=step(.67,light)*.74*(1.-.72*line(span.x*3.,.028));
  }
  c=mix(c,vec3(1.02,.783,.386)+.055*patches,windowLight*(night+.32*late));
  /* facadeLighting */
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
 // The white ETFE-like skin diffuses daylight into the whole pavilion.
 // Retain the shadows and the seam pattern, even under overcast skies.
 if(tag==123.) {
   float backlight=gl_FrontFacing?.48:.68;
   float light=1.-weather.x*.166-night*.46-late*.115-.073*dawn;
   c=mix(c,col*vec3(1.,.997,.976)*light,backlight);
 }
 // Backlit barrel skylights and an indoor floor. The roof lets soft
 // light reach the aisle even when the exterior is overcast.
 if(tag==124.) {
   float border=max(line(coord.x,.024),line(coord.y,.026));
   vec3 pane=mix(vec3(.86,.934,.964),vec3(.28,.353,.464),night);
   c=mix(pane,col,.21+border*.72);
 }
 if(tag==125.) {
   vec2 tile=coord*vec2(1.25,1.25);
   float grout=max(line(tile.x,.008),line(tile.y,.008));
   float shaft=abs(fract(coord.x/13.814)-.5);
   float shade=(1.-smoothstep(.054,.25,shaft))*(1.-clouds*.54);
   float braces=1.-.4*line(coord.y/4.08,.031);
   c=mix(c,col*vec3(.977,.89,.765),.254+.378*shade*braces+.132*night);
   c*=1.-.21*grout+.046*patches;
 }
 if(tag==126.) c=mix(c,col*vec3(1.,.928,.829),.3+.257*night);
 #ifndef GROVE
 if(tag==133.) {
   // Dining rooms. Local UVs are in metres. Project the polished floor
   // reflection back to the ceiling in the same frame as the light rails.
   vec2 tile=coord*1.25;
   float grout=max(line(tile.x,.008),line(tile.y,.008));
   float falloff=1.-smoothstep(.7,8.,abs(coord.y));
   float edge=falloff*(1.-clouds*.46)*(1.-night);
   c=mix(c,col*vec3(.997,.958,.88),.447+.19*edge+.164*night);
   c*=.992-.139*grout+.039*patches+.033*rnd(floor(tile));
   vec2 dx=dFdx(wPos.xz),dy=dFdy(wPos.xz);
   float det=dx.x*dy.y-dx.y*dy.x;
   vec2 shift=reflected.xz*(3.43/max(reflected.y,.135));
   vec2 st=vec2(shift.x*dy.y-shift.y*dy.x,dx.x*shift.y-dx.y*shift.x);
   vec2 hit=coord+(dFdx(coord)*st.x+dFdy(coord)*st.y)*sign(det)/max(abs(det),.000001);
   vec2 r=abs(fract((hit+vec2(1.55,3.34))/vec2(3.1,4.48))-.5);
   float glowStrip=(1.-smoothstep(.19,.48,r.x))*(1.-smoothstep(.023,.142,r.y));
   c+=vec3(.106,.097,.072)*glowStrip*(1.-smoothstep(15.,30.,dist))*smoothstep(.08,.33,reflected.y);
 }
 if(tag==134.) {
   // Warm fill below the servery lights on brushed steel and worktops.
   c=mix(c,col*vec3(.985,.963,.914),.384+.205*night);
   c+=vec3(.138,.128,.116)*pow(max(0.,reflected.y),9.);
   c+=vec3(.041,.053,.061)*smoothstep(-.42,.1,reflected.y);
 }
 // A short, tiled corridor is visible through a sliding door. Intersect
 // a single view ray with a 3.2 m wide hall. The floor and ceiling meet
 // the jambs in perspective even from an oblique approach.
 if(tag==143.){
    vec2 start=(coord-.5)*vec2(1.872,1.978);
    // Recover the packed wall angle instead of differentiating world
    // coordinates. A single angular error is magnified down the whole hall.
    float facing=dot(vInk.rg,vec2(256.,1.))*6.28318531/257.;
    vec2 side=vec2(cos(facing),sin(facing));
    vec2 slope=-vec2(dot(eye.xz,side),eye.y)/max(.045,dot(eye.xz,vec2(-side.y,side.x)));
    vec2 contact=(vec2(1.6,.99)-sign(slope)*start)/max(abs(slope),vec2(.0001));
    float d=min(7.06,min(contact.x,contact.y));
    vec2 at=start+d*slope;
    float bay=abs(fract((d+.16)/2.24)-.5);
    float lamp=1.-smoothstep(.01,.5,bay);
    vec3 finish;
    if(d>7.05){
      bool end=abs(at.x)<.76 && at.y<.72;
      finish=end?mix(vec3(.281,.399,.401),vec3(.757,.863,.809),smoothstep(-.6,.91,at.y)):vec3(.663,.62,.489);
      if(end && (abs(at.x)<.04 || abs(at.y-.25)<.035))finish=vec3(.158,.203,.218);
    }else if(contact.x<contact.y){
      bool leaf=bay<.192 && at.y<.692;
      finish=leaf?vec3(.487,.279,.169):at.y<-.19?vec3(.35,.476,.442):vec3(.869,.804,.671);
      if(at.y<-.879)finish=vec3(.216,.208,.178);
      if(leaf && bay<.14 && abs(at.y-.242)<.094)finish=vec3(.84,.794,.633);
      if(!leaf && abs(at.y+.165)<.038)finish=vec3(.267,.295,.227);
    }else if(at.y<0.){
      vec2 tile=abs(fract(vec2(at.x,d)/.72)-.5);
      finish=vec3(.585,.573,.514)*(1.-.217*smoothstep(.473,.495,max(tile.x,tile.y)));
      finish+=.171*lamp*exp(-abs(at.x)*1.92);
    }else{
      finish=vec3(.718,.687,.588);
      if(abs(at.x)<.48 && bay<.068)finish=vec3(1.6,1.49,1.214);
    }
    c=finish*(.679+.139*lamp-.015*d)*vec3(1.,.99,.96-.13*night);
 }
 if(tag==135.) {
   vec2 tile=coord*vec2(3.26,5.);
   c=mix(c,col*vec3(.976,.978,.953),.55+.14*night);
   c*=1.-.136*max(line(tile.x,.014),line(tile.y,.02));
 }
 #endif
 c=mix(c,col,glow);
 gl_FragColor=vec4(finish(c,-eye,dist),1.);
}
`
  // A binary cutout makes a moving camera sample entire rows of cord or
  // miss them at once. Integrate each repeating wire across its projected
  // pixel footprint. A distant court converges to a light, uniform scrim.
  const netFs =
    `
 varying vec3 wPos;
 varying vec4 vInk;
 varying vec2 coord;
 ` +
    terrainNoise +
    lighting +
    `
 vec2 wound(vec2 p, float width){
   return floor(p)*width + min(fract(p),vec2(width));
 }
 void main(){
   vec2 span=max(fwidth(coord),vec2(.0001));
   float width=.061;
   vec2 phase=coord-.5+width*.5;
   vec2 wire=clamp((wound(phase+span*.5,width)-wound(phase-span*.5,width))/span,0.,1.);
   vec3 r=wPos-cameraPosition;
   float d=max(.001,length(r));
   vec3 ink=vInk.rgb*(.96-.59*lightPhase.y-.21*lightPhase.x);
   float cover=1.-(1.-wire.x)*(1.-wire.y);
   gl_FragColor=vec4(finish(ink,r/d,d),cover*(1.-smoothstep(110.,205.,d)));
 }`
  const waterFs =
    `
varying vec3 wPos;
varying vec2 coord;
varying vec4 vInk;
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
 // Sheltered ornamental pools show a still reflection on calm days.
 float court=1.-step(.5,abs(vInk.a*255.-73.));
 float basin=1.-step(.5,abs(vInk.a*255.-71.))+court;
 vec2 delta=(a*.104+b*.082+r*.107)*(1.+weather.z*.86)*mix(1.,.167+.655*weather.z,basin);
 vec3 n=normalize(vec3(delta.x,1.,delta.y));
 float f=pow(1.-abs(dot(n,-v)),3.);
 vec3 R=reflect(v,n);
 vec3 env=sky(R);
 // Outside the reflection crop the low pool sees stone and greenery.
 env=mix(env,vec3(.164,.21,.159)*(1.-lightPhase.y*.84-lightPhase.x*.22),basin*.916-court*.549);
 if(mirrors){
 vec4 proj=waterProject*vec4(wPos,1.);
 vec2 m=proj.xy/proj.w*.5+.5+delta.xy*.27;
 float border=smoothstep(.0,.06,min(min(m.x,m.y),min(1.-m.x,1.-m.y)));
 env=mix(env,texture2D(lake,clamp(m,.001,.999)).rgb,border);
 }
 vec3 col=mix(vec3(.074,.244,.226),vec3(.146,.389,.41),.5+n2(p*.036)*.55);
 col=mix(col,vec3(.11,.172,.091),basin*.91);
 // Reflected sky and ripples still read on the small basins on mobile,
 // where the projected mirror pass may be disabled.
 if(court>.5) col=vInk.rgb*(.79+.289*a.x+.137*b.y+.129*r.x);
 // Shallow swimming pools retain the tint of the tiled floor.
 if(abs(vInk.a*255.-72.)<.5)col=vInk.rgb*(.99+.116*a.x+.084*b.y);
 if(abs(vInk.a*255.-74.)<.5){
   // Underwater tile joints and the eight guides are attached to the two
   // basins. Only the apparent refraction changes as the surface ripples.
   vec2 st=coord+delta*.64;
   vec2 grate=abs(fract(st*4.)-.5);
   float mark=abs(fract(st.x/2.5725)-.5);
   float lane=1.-smoothstep(.034,.047+fwidth(mark),mark);
   float joint=smoothstep(.452,.496,max(grate.x,grate.y))*(1.-smoothstep(14.,47.,d));
   col=vInk.rgb*(.97+.159*a.x+.11*b.y+.133*r.y-.096*joint-.51*lane);
 }
 col*=.54+.46*lookup(.7,vec3(0.,1.,0.));
 col*=1.-lightPhase.y*.77-lightPhase.x*.36-dawn*.19;
 col=mix(col,env,.255+.69*f+.157*basin*(1.-f))+mix(vec3(1.,.86,.52),vec3(.46,.727,.952),lightPhase.y)*pow(max(0.,dot(sun,R)),638.)*1.5*(1.-weather.x);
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
        entrySlide: new T.Vector4(),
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
        twigs: null,
        seasons: this.weather.seasons,
        occlusion: null,
        aoBounds: new T.Vector4(),
        waterProject: new T.Matrix4(),
        lake: null,
        mirrors: false,
        paneReflection: 0,
        detailed: true,
        waterHeight: 0.01,
        clearView: 0,
        mist: site.mist || 1,
      }))
        U[k] = { value }
      U.dawn = this.weather.dawn
      const material = (fragmentShader, defines = {}) =>
        new T.ShaderMaterial({
          uniforms: U,
          defines,
          vertexShader: vs,
          fragmentShader,
          side: T.DoubleSide,
        })
      this.mat = {
        solid: material(fs.replace('/* facadeLighting */', Campus.facadeLighting || '')),
        leaf: material(fs, { GROVE: 1 }),
        branches: material(fs, { GROVE: 1, BRANCHES: 1 }),
        water: material(waterFs),
      }
      if (site.rooms) {
        this.mat.net = Object.assign(material(netFs), {
          transparent: true,
          depthWrite: false,
          forceSinglePass: true,
        })
      }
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
      if (!g.boundingSphere) g.computeBoundingSphere()
      const s = g.boundingSphere
      const o = new T.Mesh(g, this.mat[kind])
      o.userData = { kind, range, group, x: s.center.x, z: s.center.z, r: s.radius }
      if (kind === 'water') this.water.push(o)
      if (group === 'rail') this.rail.push(o)
      this.items.push(o)
      this.scene.add(o)
      return o
    }
    visible(cam, type, limit, track, items = this.items) {
      const p = this.cam.position
      // Keep terrain and city silhouettes. Small courtyard fixtures and
      // individual tree branches need a shorter range through a window.
      const indoors = !!this.inside
      const reach = indoors ? 58 + 94 * this.radius : limit
      for (const m of items) {
        const { kind, group, x, z, r, range } = m.userData
        if (
          (group && group === this.inside) ||
          (group === 'crown' && !this.airborne) ||
          (type === 1 && (kind === 'walker' || kind === 'net')) ||
          (type && kind === 'water') ||
          (!track && group === 'rail')
        ) {
          m.visible = false
          continue
        }
        const a = x - p.x,
          b = z - p.z,
          expand = this.airborne && type === 0 ? 1 + Math.min(0.93, p.y / 380) : 1,
          fine = indoors && (range < 1200 || group || kind !== 'solid'),
          details = indoors && range < 500 ? (range < 160 ? 0.69 : 0.42) : 1,
          d =
            Math.min(
              fine ? Math.min(limit, reach) : limit,
              range * details * (type === 2 ? 0.81 : 1) * this.radius * expand,
            ) + r
        m.visible = a * a + b * b < d * d
        if (m.visible && kind === 'branches') {
          const detail = m.userData.detail
          const gap = Math.max(0, Math.hypot(a, b) - 81)
          const radius = type === 1 ? 0.54 : this.radius * (indoors ? 0.624 : 1)
          m.geometry.setDrawRange(0, detail[gap < 155 * radius ? 2 : gap < 415 * radius ? 1 : 0])
        }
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
        const ink = ob.geometry.attributes.ink?.array ?? ob.userData.fixtures?.ink,
          p = ob.userData.fixtures?.p ?? ob.geometry.attributes.position.array
        if (!ink) continue
        for (let i = 3, j = 0; i < ink.length; i += 4, j += 3) {
          const tag = ink[i]
          // Indoor fluorescent panels contribute to the light map, but a
          // free-standing street-lamp halo at each corner would float below them.
          if (
            tag !== 136 &&
            tag !== 98 &&
            tag !== 55 &&
            tag !== 56 &&
            (tag !== 77 || ink[i - 2] < 156)
          )
            continue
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
          if (tag !== 136) points.push(x, h - 0.125, z)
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
    setWeather(index, daypart, season, immediate = false) {
      this.weather.set(index, immediate, daypart, season)
      // x points east and z south throughout the campus models.
      this.sun.set(
        ...[[0.91, 0.214, 0.236], this.site.sun, [-0.85, 0.218, 0.421], [0.45, 0.39, -0.92]][
          this.weather.daypart
        ],
      )
      this.sun.y *= [0.93, 1.19, 1, 0.72][this.weather.season]
      this.sun.normalize()
      this.refresh()
    }
    // Place the near plane on the window, not on the eye inside the solid
    // exterior model. The eye can turn freely, so the plane is oblique.
    throughWindow(cam, opening) {
      const plane = opening.clone().applyMatrix4(cam.matrixWorldInverse)
      const p = new T.Vector4(...plane.normal.toArray(), plane.constant)
      const corner = new T.Vector4(Math.sign(p.x), Math.sign(p.y), 1, 1).applyMatrix4(
        cam.projectionMatrixInverse,
      )
      const span = p.dot(corner)
      if (span <= 0.001) return
      const m = cam.projectionMatrix.elements
      p.multiplyScalar(2 / span)
      m[2] = p.x
      m[6] = p.y
      m[10] = p.z + 1
      m[14] = p.w
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    }
    draw(pos, q, tanHalfFov, t, track = true, opening = null) {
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
      if (opening) this.throughWindow(cam, opening)
      if (this.wasTrack !== track || this.previousInterior !== this.inside) {
        for (const sheet of this.labels.children) sheet.userData.hideFacade?.(this.inside)
        this.previousInterior = this.inside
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
      // Inside a wing, turning to the board should not rebuild both sun maps.
      const center = pos.clone().addScaledVector(dir, this.inside ? 0 : 26)
      const broad = pos.clone().addScaledVector(dir, this.inside ? 0 : 83)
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
              (r + (this.inside ? 31 : Math.min(175, 92 + Math.max(0, pos.y) * 2))) ** 2 &&
            fr.intersectsObject(w)
          ) {
            water = true
            break
          }
        }
      // The court and lake use the same small render target. At most one
      // reflection pass per frame, only when a mirror is in view.
      const glass = this.glassFront
      let weight = 0
      if (!this.inside && !opening && glass && this.level > 0 && fr.intersectsBox(glass.bounds)) {
        const distance = glass.plane.distanceToPoint(pos)
        if (distance > 0.55) weight = clamp((87 - pos.distanceTo(glass.center)) / 27, 0, 1)
      }
      u.paneReflection.value = weight
      u.mirrors.value = water && !weight
      if (water || weight) {
        const m = this.reflect
        m.copy(cam)
        if (weight) {
          // Overscan by seven percent so the reflected trees reach the
          // viewport edge during lateral movement.
          m.zoom *= 0.93
          m.updateProjectionMatrix()
          const normal = glass.plane.normal
          m.position.addScaledVector(normal, -2 * glass.plane.distanceToPoint(pos))
          m.up.set(0, 1, 0).applyQuaternion(q).reflect(normal)
          m.lookAt(m.position.clone().add(dir.reflect(normal)))
          m.updateMatrixWorld(true)
          this.throughWindow(m, glass.plane)
          u.waterHeight.value = -1
        } else {
          const basin = this.basins?.find((b) => (pos.x - b.x) ** 2 + (pos.z - b.z) ** 2 < b.r ** 2)
          const y = basin?.height ?? this.sea ?? 0.013
          u.waterHeight.value = y
          m.position.y = 2 * y - pos.y
          m.up.set(0, 1, 0).applyQuaternion(q)
          m.up.y *= -1
          dir.y *= -1
          m.lookAt(m.position.clone().add(dir))
          m.updateMatrixWorld(true)
        }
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
      if (this.hills) {
        if (this.hillMesh)
          this.hills.geometry = this.inside ? this.hillMesh.low : this.hillMesh.full
        this.hills.visible = true
      }
      u.pass.value = 0
      sky.position.copy(pos)
      this.visible(cam, 0, 1800, track)
      gl.setRenderTarget(null)
      gl.clear()
      if (this.composeFrame) this.composeFrame(scene, cam)
      else gl.render(scene, cam)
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
  // Imported campuses share the outdoor light, fog and shadow coordinates.
  World.shading = terrainNoise + lighting
  Campus.World = World
})()
