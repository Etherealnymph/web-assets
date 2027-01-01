"""Walk both edges of the pool and circle the commemorative planting.

All movement, drone ascent and return are performed with the keyboard.
Map coordinates are only used for observations.
"""
from math import dist
import argparse
from pathlib import Path
from journey import ARGS,open_scene,sync_playwright
from interiors import wait,hold_until,OBSERVER
from forecourts import photo

SCENES={"uestc-shahe":(54,"北区小花园",[-208.76,-276.6,-.316]),"zju-yuquan":(76,"玉泉游泳池",[420.43,107.34,.401])}

def walk(browser,folder,dest,weather):
    stop,name,pose=SCENES[folder]
    x,z,a=pose
    ctx,p,errors=open_scene(browser,folder,1192,708,True,f"?mode=walk&stop={stop}&{weather}")
    loc=f"Campus.doorLocal([0,0,{x},{z},{a}],trace.p.x,trace.p.z)"
    def snap(where):
        p.wait_for_timeout(327)
        print(folder,where,p.evaluate(loc),round(p.evaluate("trace.p.y"),1),flush=True)
        photo(p,dest,folder+"-"+where)
        assert not errors,errors[:3]
    def move(key,cond,run=False,timeout=16000):
        if run: p.keyboard.down("Shift")
        try:
            hold_until(p,key,loc+cond,timeout)
        finally:
            if run:p.keyboard.up("Shift")
    def fly(label,h):
        before=p.evaluate("trace.p.toArray()")
        p.keyboard.press("u")
        wait(p,"air")
        hold_until(p,"e",f"trace.p.y>{h}")
        snap(label+"-air")
        p.keyboard.press("t")
        p.wait_for_timeout(682)
        snap(label+"-roof")
        p.keyboard.press("u")
        wait(p,"walk")
        assert dist(p.evaluate("trace.p.toArray()"),before)<.07
    try:
        p.evaluate(OBSERVER)
        wait(p,"walk")
        assert p.locator("#landmark").text_content()==name
        print("weather",p.locator("#weather").get_attribute("aria-label"),flush=True)
        p.wait_for_timeout(875)
        snap("first")
        if stop==76:
            assert not p.evaluate("trace.ground.allows(420.43,107.34,.3)")
            assert not p.evaluate("trace.ground.allows(436.02,70.51,.3)")
            fly("south",46)
            p.keyboard.down("w")
            try:
                p.wait_for_timeout(1696)
                assert 24.6<p.evaluate(loc)[1]<25.63,p.evaluate(loc)
            finally:p.keyboard.up("w")
            snap("edge")
            move("s","[1]>27.52")
            move("d","[0]>12.09")
            move("w","[1]<-3.43",True)
            snap("east")
            move("w","[1]<-27.72",True)
            snap("under")
            move("w","[1]<-60.21",True)
            move("w","[1]<-61.54")
            snap("north")
            move("a","[0]<-14.72",True)
            snap("lane")
            move("s","[1]>-21.94",True)
            snap("west")
            move("s","[1]>27.42",True)
            move("d","[0]>-.28",True)
            snap("back")
            assert dist(p.evaluate(loc),[0,27.51])<1.82
        else:
            fly("lawn",31)
            move("w","[1]>26.87")
            snap("rocks")
            # Keep a clear aisle between the sign and the rock in both directions.
            assert abs(p.evaluate(loc)[0]-15.48)<.22,p.evaluate(loc)
            move("d","[0]<12.05")
            move("w","[1]>34.04")
            snap("south")
            move("a","[0]>18.88")
            move("s","[1]<26.64")
            move("d","[0]<15.56")
            assert abs(p.evaluate(loc)[0]-15.48)<.45,p.evaluate(loc)
            move("s","[1]<22.42")
            snap("back")
            assert dist(p.evaluate(loc),[15.48,22.23])<1.13
        assert not errors,errors
    except Exception:
        print("failure",errors[:2],p.evaluate(loc),flush=True)
        photo(p,dest,folder+"-failed")
        raise
    finally:ctx.close()

if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument('--campus',choices=SCENES)
    ap.add_argument('--photos',type=Path)
    ap.add_argument('--weather',default="time=day&season=summer")
    opt=ap.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel="chromium",args=ARGS)
        for folder in ([opt.campus] if opt.campus else SCENES):
            walk(browser,folder,opt.photos,opt.weather)
        browser.close()
