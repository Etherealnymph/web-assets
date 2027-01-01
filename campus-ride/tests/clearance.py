"""Offline exercise of the same geometry, landing solver and driver as the web app."""

import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

LIB = Path(__file__).resolve().parents[1]
ROOT = LIB.parent
sys.path.insert(0, str(LIB / "tools"))
from render import load


def check(browser, site, work):
    p = browser.new_page(offline=True, viewport={"width": 960, "height": 540})
    errors = []
    p.on("pageerror", lambda e: errors.append(e))
    p.on("console", lambda m: errors.append(m.text[:200]) if m.type == "error" else None)
    p.goto(load(ROOT / site, work))
    p.add_script_tag(path=str(LIB / "tests" / "clearance.js"))
    p.evaluate("""async()=>{
 window.world=new Campus.World(Campus.canvas(800,450),site)
 world.quality(1);world.size(800,450)
 window.walls=[]
 const fence=Campus.perimeter,guard=Campus.southWalkway,outer=Campus.enclosure
 Campus.enclosure=(B,F,lines,colors)=>{
   for(const [,points] of lines)for(let j=2;j<points.length;j+=2)walls.push(points.slice(j-2,j+2))
   outer(B,F,lines,colors)
 }
 Campus.perimeter=ctx=>{
 const field=ctx.F,raw=field.line
 field.line=function(a,...args){walls.push(a.slice());return raw.call(field,a,...args)}
 try{fence(ctx)}finally{field.line=raw}
 }
 Campus.southWalkway=(B,F)=>{
 const original=F.stump
 F.stump=function(x,z,...args){
 walls.push([x,z,x,z])
 return original.call(F,x,z,...args)
 }
 try{guard(B,F)}finally{F.stump=original}
 }
 window.loaded=await loadCampus(world,site,()=>{})
 window.rail=loaded.path;window.ground=loaded.field
 window.driver=new Campus.Carriage(rail)
 // A prefabricated fence panel is instanced in the imported model. Sample
 // along each actual rail, avoiding the open doorways between runs.
 for(const o of world.items) {
    if(o.name!=='校园围栏 · 窄栏片')continue
    const box=o.geometry.boundingBox
    for(const {transform} of o.userData.instances) {
      const a=Campus.vec(box.min.x,0,0).applyMatrix4(transform)
      const b=Campus.vec(box.max.x,0,0).applyMatrix4(transform)
      walls.push([a.x,a.z,b.x,b.z])
    }
 }
 }""")
    info = p.evaluate("""() => {
 let worst=0,lean=0,peak=0,reverse=0,drift=0,last=null,tilt=0
 for(const f of rail.frames){
 const pose=driver.pose(f.t,1), q=pose.q
 const forward=Campus.vec(0,0,-1).applyQuaternion(q)
 const right=Campus.vec(1,0,0).applyQuaternion(q)
 lean=Math.max(lean,Math.abs(right.y))
 tilt=Math.max(tilt, Math.abs(forward.y))
 worst=Math.max(worst,Math.acos(Math.min(1,forward.dot(f.f.clone().normalize())))*180/Math.PI)
 if(last){
 peak=Math.max(peak,q.angleTo(last.q)*rail.rate*180/Math.PI)
 if(f.dist<last.dist)reverse++
 }
 last=pose
 }
 driver.fixed=true
 for(const v of [5,36,50,90,160]){
 driver.constant=v
 for(let t=0;t<rail.duration;t+=.221){
 const d=rail.get(t).dist,target=Math.min(rail.length,d+v/3.6*.5)
 const then=driver.step(t,.5)
 drift=Math.max(drift,Math.abs(target-rail.get(then).dist))
 }
 }
 driver.assist=true
 let curvePeak=0
 for(const view of driver.tour?[0,1,2,3]:[0,1,2]){
 if(rail.closed&&driver.pose(0,view).q.angleTo(driver.pose(rail.duration,view).q)>.001)
    throw Error('Frame mismatch at end of loop, mode '+view)
 driver.mode=view
 for(const k of [1,2,50,160]){
 driver.fixed=k>2
 if(driver.fixed)driver.constant=k;else driver.multiplier=k
 let prev=driver.pose(0,view),sec=0,dt=1/45
 while (sec<rail.duration){
 const next=driver.step(sec,dt)
 if(!(next>sec))throw Error("ride stopped")
 const curr=driver.pose(next,view)
 const rate=curr.q.angleTo(prev.q)/dt*180/Math.PI
 curvePeak=Math.max(curvePeak,rate)
 if(rate>65.2)throw Error('Rate '+rate+' at '+sec+' in view '+view+' for '+k)
 sec=next;prev=curr
 }
 }
 }
 return {dist:rail.length,duration:rail.duration,steadyPeak:peak,curvePeak,tilt,lean,maxDeflection:worst,reverse,drift}
 }""")
    print(site, {k: round(v, 6) for k, v in info.items()}, flush=True)
    geo = p.evaluate("clearance(rail,world,ground,site.chapters.concat(site.places||[]))")
    print(
        "landings",
        geo["landings"],
        "collisions",
        geo["collisions"],
        "stuck",
        geo["stuck"],
        flush=True,
    )
    walls = p.evaluate("""()=>{
 let samples=0,metres=0,passed=0,through=0,tested=0,examples=[]
 function test(x,z,u,v){
 const d=Math.hypot(u-x,v-z),count=Math.max(1,Math.ceil(d/.3)),dx=(u-x)/(d||1),dz=d?(v-z)/d:0
 metres+=d
 for(let i=0;i<count;i++){
 const a=x+(u-x)*(i+.5)/count,b=z+(v-z)*(i+.5)/count
 samples++
 if(ground.allows(a,b)){
 passed++
 if(examples.length<4)examples.push([a,b])
 }
 const nx=d?dz:0,nz=d?-dx:1
 for (const side of [-1,1]){
 const c=a+nx*1.25*side,e=b+nz*1.25*side
 if(!ground.allows(c,e))continue
 const p=Campus.vec(c,ground.level(c,e)+1.65,e)
 ground.walk(p,-nx*side*2.5,-nz*side*2.5)
 tested++
 if(((p.x-a)*nx+(p.z-b)*nz)*side<-.05)through++
 }
 }
 }
 for(let s of walls)test(...s)
 return {...(metres?{metres:Math.round(metres)}:{posts:walls.length}),samples,passed,through,tested,examples}
 }""")
    print("wall checks", walls, flush=True)
    assert walls["samples"] > 100 and walls["tested"] > 100
    assert not walls["passed"] and not walls["through"]
    if site == "hust-coaster":
        stairs = p.evaluate("""()=>{
          const c=site.chapters[11], p=ground.nearest(c[2],c[3]), q=p.clone()
          const dx=c[4]-p.x,dz=c[5]-p.z,d=Math.hypot(dx,dz)
          for(let j=0;j<450;j++)ground.walk(p,.1*dx/d,.1*dz/d)
          const from=ground.nearest(1254,-730)
          return [!!ground.landingBlocks,q.distanceTo(p),p.y,from.y]
        }""")
        # Cross the final riser from East Lake to East 9's open upper court.
        print("East 9 terrace", stairs, flush=True)
        assert stairs[0] and stairs[1] > 44 and min(stairs[2:]) > 3.78
    paths = p.evaluate("""async () => {
 const graph=ground.router||new Campus.FootGraph(ground,site.zh?1.2:1.85)
 const visits=site.chapters.concat(site.places||[])
 const list=visits.map(a=>ground.nearest(a[2],a[3]))
 const out=[]
 for(let j=0;j<list.length;j++){
 const a=list[j],b=list[(j+1)%list.length]
 const route=await graph.plan(a,b)
 if (!route) throw Error('No walking route from '+visits[j][0])
 let p=a.clone(),distance=0
 for (const to of route.slice(1)) {
 const clear=ground.router?ground.grid.clear({x:p.x,z:p.z,y:p.y-1.65},to):graph.link(p.x,p.z,to.x,to.z)
 if(!clear) throw Error('Wall on path from '+j+' at '+p.x+','+p.z+' to '+to.x+','+to.z)
 const dx=to.x-p.x,dz=to.z-p.z, n=Math.ceil(Math.hypot(dx,dz)/.16)
 distance+=Math.hypot(dx,dz)
 for(let i=0;i<n;i++)ground.walk(p,dx/n,dz/n)
 if(ground.router&&Math.abs(p.y-to.y-1.65)>.26)throw Error('Floor mismatch on '+j)
 if(Math.hypot(p.x-to.x,p.z-to.z)>.32)throw Error('Walker stopped on '+j+' at '+p.x+','+p.z+' before '+to.x+','+to.z)
 }
 out.push(Math.round(distance))
 }
 return out
 }""")
    print("walkway distances (m)", paths, flush=True)
    assert (
        len(paths) == p.evaluate("site.chapters.length+(site.places||[]).length")
        and min(paths) > 1
    )
    flight = p.evaluate("""() => {
 const air=new Campus.Flight(world,site)
 air.prepare()
 let bad=0
 let highest=0
 for(const ch of site.chapters){
 const home=ground.nearest(ch[2],ch[3])
 air.launch(home,64)
 for(let i=0;i<280;i++){
 if(i===60)air.press(1,-1)
 air.update(.05,0,-1,0,2*Math.sin(i*.02),true)
 if(i===174)air.release(1)
 const v=air.position
 if(!Number.isFinite(v.y)||v.y<air.floor(v.x,v.z)||v.y>air.max)bad++
 highest=Math.max(highest,v.y)
 }
 air.leave()
 }
 let circles=0,peak=0
 for(let i=0;i<site.chapters.length;i++){
 const ch=site.chapters[i],pt=ground.nearest(ch[2],ch[3])
 air.launch(pt)
 const focus=air.focusOn(ch,i)
 if(!air.revolve(focus.yaw,focus.pitch))throw Error('cannot orbit '+ch[0])
 const [l,n,r,b]=air.bounds
 let last=air.position.clone()
 for(let j=0;j<1175;j++){
 air.update(.05,0,0,0,air.circle.angle,false)
 const p=air.position
 if(p.x<l-.01||p.x>r+.01||p.z<n-.01||p.z>b+.01||p.y<air.floor(p.x,p.z)||!Number.isFinite(p.y))throw Error('orbit overrun '+ch[0])
 peak=Math.max(peak,last.distanceTo(p)*20)
 last.copy(p)
 }
 circles++;air.leave()
 }
 return {bad,highest,circles,peak}
 }""")
    print("aerial clearance", flight, flush=True)
    assert flight["bad"] == 0
    p.close()
    assert not errors, errors[:4]
    assert not geo["total"] and not geo["nStuck"]
    assert info["maxDeflection"] < 13, "the camera left the tangent of the track"
    assert info["steadyPeak"] < 68 and info["lean"] < 0.0001 and info["tilt"] < 0.7
    assert not info["reverse"] and info["drift"] < 0.02


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        b = pw.chromium.launch(
            channel="chromium", args=["--enable-gpu", "--ignore-gpu-blocklist"]
        )
        for entry in sys.argv[1:] or [
            "uestc-campus",
            "zhuhai-no1",
            "hust-coaster",
            "uestc-shahe",
            "zju-zijingang",
            "zju-yuquan",
        ]:
            check(b, entry, Path(tmp))
        b.close()
