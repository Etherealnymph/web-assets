"""Continuous trips, manual stops, terminal alignment and approach speeds."""

from journey import FOLDERS, ARGS, open_scene, sync_playwright
import sys
from pathlib import Path


def checks(b, folder, out=None):
    ctx, p, errors = open_scene(b, folder, 1280, 720)
    ev = p.evaluate
    key = p.keyboard.press
    wt = p.wait_for_function
    l = p.locator
    p.set_default_timeout(13500)
    k = ev("site.key")

    def save(label):
        if out:
            p.screenshot(path=str(out / (k + label + ".jpg")), quality=91)

    result = ev("""()=>{
       const path=trace.rail, driver=new Campus.Carriage(path)
       const service=new TourMotion(driver,site.chapters)
       const limit=(ok,...msg)=>{if(!ok)throw new Error(msg.join(' '))}
       const q=path.frames[0],z=path.frames.at(-1)
       limit(path.closed&&q.p.distanceTo(z.p)<.001&&Math.abs(q.speed-z.speed)<.02,'join',q.t,z.t)
       let tests=0,angular=0,worst=0,exitError=0,slow=0,late=0
       for (const v of [1,2,5,55,160]){
         driver.fixed=v>2
         if(driver.fixed)driver.constant=v
         else driver.multiplier=v
         for (const mode of [0,1,2]){
            driver.mode=mode
            driver.assist=true
            const a=driver.pose(0,mode),b=driver.pose(path.duration,mode)
            const seam=a.q.angleTo(b.q)*180/Math.PI
            angular=Math.max(angular,seam)
            limit(seam<.01&&Math.abs(a.fov-b.fov)<.001,'seam',mode,seam)
            service.reset()
            let t=path.duration-.11,last=driver.pose(t,mode),dt=1/60
            for(let j=0;j<170;j++){
               t=service.advance(t,dt,true)
               const pose=driver.pose(t,mode)
               const turn=last.q.angleTo(pose.q)*180/Math.PI/dt
               worst=Math.max(worst,turn)
               limit(turn<65.3,'lap turn',turn,t)
               if(!driver.fixed)limit(pose.p.distanceTo(last.p)<4.5,'leap',t)
               last=pose
            }
            limit(service.lap===2,'laps',service.lap,v,mode)
            // At 1 m from the seam a moving car must skip the departure
            // platform. Switching off laps must never jump to the far stop.
            for(const repeat of [true,false]){
               service.reset()
               let t=service.advance(driver.timeAt(path.length-1.2),.001,true)
               const next=service.request(t,true)
               const id=next.index
               limit(id!==0&&next.ahead>1.8,'reserved a stop inside braking distance',v,mode)
               for(let j=0;j<25000&&!service.landed;j++)t=service.advance(t,.039,repeat)
               const target=repeat?service.stops[id].t:path.duration
               limit(service.landed?.index===(repeat?id:0)&&service.speed===0&&Math.abs(t-target)<.001,'bad late reservation',v,mode,t,target)
               limit(service.lap===(repeat?2:1),'late lap',v,mode)
               late++
            }
            for(let index=0;index<service.stops.length;index++){
              const target=service.stops[index]
              const d=target.d||path.length
              const before=service.stops.at(index-1)
              service.reset()
              let curr=driver.timeAt(d-Math.min((d-before.d)*.7,68))
              const stop=service.request(curr,true,false)
              limit(stop.index===index,'stop mismatch',stop.name,target.name)
              let braking=0,prev=Infinity
              for(let j=0;j<4600&&!service.landed;j++){
                const step=[1/30,1/60,1/87][j%3]
                curr=service.advance(curr,step,true)
                if(stop.braking){
                   limit(service.speed<prev+.045,'surge',prev,service.speed,target.name,v)
                   prev=service.speed
                   if(service.speed>.01)braking++
                }
              }
              limit(service.landed&&service.speed===0,'did not stop',target.name,v)
              const error=Math.abs(driver.distance(curr)-target.d)
              exitError=Math.max(error,exitError)
              limit(error<.001,'stop position',error)
              slow+=braking>7
              tests++
            }
         }
       }
       return{tests,slow,late,angular,worst,exitError}
    }""")
    print(folder, result, flush=True)
    assert result["tests"] == result["slow"] and result["late"]==30
    l("#board").click()
    l("#time").fill(str(round(ev("trace.rail.duration-1.05"), 2)))
    wt("trace.t>trace.rail.duration-1.1")
    key("Space")
    wt("document.querySelector('#home small').textContent.includes('第 2 圈')")
    assert ev('trace.t<2 && document.querySelector("#ending").hidden')
    key("g")
    wt('document.querySelector("[data-wait]")')
    save("ticket")
    key("g")
    wt('!document.querySelector("[data-wait]")')
    l("#time").fill(str(round(ev("site.chapters[2][1]-1.63"), 2)))
    l("#switch").click()
    wt("document.querySelector('#home small').textContent.includes('制动')")
    save("braking")
    wt("document.querySelector('#home small').textContent.includes('停稳')")
    assert l("#stat").text_content() == "0 km/h"
    save("stopped")
    wt("trace.mode==='walk'")
    assert l("#landmark").text_content() == ev("site.chapters[2][0]")
    key("g")
    wt("trace.mode==='ride'")
    assert abs(ev("trace.t-site.chapters[2][1]")) < 0.002
    p.wait_for_timeout(250)
    assert abs(ev("trace.t-site.chapters[2][1]")) < 0.002
    key("Space")
    wt("trace.t>site.chapters[2][1]+.3")
    key("Space")
    l("#rate").click()
    l("#repeat").click()
    assert ev("TourUI.state.repeat===0")
    l("#dismiss-drive").click()
    l("#time").fill(str(round(ev("trace.rail.duration-1.2"), 2)))
    key("Space")
    l("#ending").wait_for()
    assert not errors, errors
    print(
        folder,
        "lap, reversible reservation, gradual brake, arrival, reboard, single lap OK",
        flush=True,
    )
    ctx.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium", args=ARGS)
        for folder in sys.argv[1:] or FOLDERS:
            checks(b, folder)
        b.close()
