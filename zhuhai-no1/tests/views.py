"""Offline visual checks for the school, exercising each level and destination.
Use --photos <temporary folder> for contact sheets. No captures are kept by default.
"""

import argparse
import base64
from io import BytesIO
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "campus-ride/tests"))
from journey import ARGS, open_scene, sync_playwright

MEASURE = """()=>{
 const world=trace.world
 const draw=world.draw.bind(world)
 const frame=document.createElement('canvas')
 frame.width=342;frame.height=206
 const g=frame.getContext('2d',{willReadFrequently:true})
 function capture(canvas,plan=false){
   g.clearRect(0,0,frame.width,frame.height)
   if(plan){
     g.fillStyle='#173f40'
     g.fillRect(0,0,342,206)
   }
   const s=Math.min(342/canvas.width,206/canvas.height)
   const w=canvas.width*s,h=canvas.height*s
   g.drawImage(canvas,(342-w)/2,(206-h)/2,w,h)
   const pixels=g.getImageData(0,0,342,206).data
   let l=0,r=0,n=0,solid=0
   const tones=new Set()
   for(let j=0;j<pixels.length;j+=52){
     const b=pixels[j]*.26+pixels[j+1]*.62+pixels[j+2]*.12
     tones.add(Math.round(b))
     l+=b;r+=b*b;n++
     if(b>77&&pixels[j+3])solid++
   }
   return {tones:tones.size,light:solid,sd:Math.sqrt(Math.max(0,r/n-(l/n)**2)),
    visible:world.items.filter(o=>o.visible).length,image:trace.save?frame.toDataURL('image/jpeg',.89):null}
 }
 world.draw=function(...args){
   const result=draw(...args)
   if(trace.take&&trace.mode==='inside'&&trace.p.distanceTo(trace.hall.pos)<.04){trace.lastShot=capture(world.gl.domElement);trace.take=false}
   return result
 }
 const show=ZhCampus.Section.prototype.render
 ZhCampus.Section.prototype.render=function(...args){
   const val=show.apply(this,args)
   trace.section=this;trace.floorResult=capture(this.canvas,true)
   return val
 }
 const paint=Campus.Hall.prototype.paint
 Campus.Hall.prototype.paint=function(...args){
   trace.hall=this
   return paint.apply(this,args)
 }
}"""

CAPTURE = """async keys=>{
 const book=site.directory
 const next=()=>new Promise(r=>requestAnimationFrame(r))
 const out=[]
 for(const key of keys){
   const t=book.pin(key)
   if(!t.available){out.push({key,issue:'no position'});continue}
   const pin='#pin='+key
   if(location.hash===pin)book.open(t)
   else {
     location.hash=pin
     for(let f=0;trace.hall?.here!==t&&f<24;f++)await next()
   }
   if(trace.hall?.here!==t){out.push({key,issue:'bad floor link'});continue}
   trace.take=true
   for(let f=0;trace.take&&f<24;f++)await next()
   if(trace.take){out.push({key,issue:'no draw'});continue}
   const h=trace.hall,shot=trace.lastShot
   const delta=ZhCampus.dist(h.feet,t)
   const zone=book.locate(h.feet,.02,t.owner)
   let issue=''
   if(!h.active||h.here!==t||h.L!==t.owner||delta>.02)issue='wrong room'
   else if(shot.tones<15||shot.sd<3||!shot.visible)issue='blank'
   out.push({...shot,key,issue,name:t.name,building:t.site.id,k:t.k,number:t.index,kind:t.type,
     matched:zone?.owner===t.owner,nearby:zone?.mark?.key})
 }
 return out
}"""

LEVELS = """async keys=>{
 const book=site.directory,select=document.querySelector('#fl-building')
 const out=[],next=()=>new Promise(r=>requestAnimationFrame(r))
 for(const key of keys){
   const level=book.areas.get(key)
   select.value=String(level.site.id)
   if(!select.value){out.push({key,issue:'missing building'});continue}
   select.dispatchEvent(new Event('change'))
   const button=document.querySelector('#fl-select [data-level="'+(level.k-1)+'"]')
   if(!button){out.push({key,issue:'missing level'});continue}
   trace.floorResult=null
   button.click()
   for(let f=0;!trace.floorResult&&f<20;f++)await next()
   const shot=trace.floorResult
   if(!shot){out.push({key,issue:'no section'});continue}
   const missed=[...level.targets,...book.passages(level)].filter(t=>!document.querySelector('#fl-rooms [data-key="'+t.key+'"]:enabled'))
   const issue=missed.length?'missing pins':(shot.light<20||shot.sd<4)?'empty section':''
   out.push({...shot,key,issue,kind:'floor',building:level.site.id,k:level.k,name:level.site.name})
 }
 return out
}"""


def sheets(rows, save_to):
    from PIL import Image, ImageDraw, ImageFont

    save_to.mkdir(parents=True, exist_ok=True)
    font_name = Path("C:/Windows/Fonts/msyh.ttc")
    font = (
        ImageFont.truetype(str(font_name), 14)
        if font_name.exists()
        else ImageFont.load_default()
    )
    for kind in sorted({r["kind"] for r in rows if r.get("image")}):
        subset = [r for r in rows if r.get("image") and r["kind"] == kind]
        if kind == "stair":
            subset.sort(key=lambda r: (r["number"] or 1000, r["k"]))
        for start in range(0, len(subset), 16):
            board = Image.new("RGB", (4 * 342, 4 * 230), "#173734")
            draw = ImageDraw.Draw(board)
            for i, row in enumerate(subset[start : start + 16]):
                x, y = i % 4 * 342, i // 4 * 230
                board.paste(
                    Image.open(BytesIO(base64.b64decode(row["image"].split(",")[1]))),
                    (x, y),
                )
                label = (
                    str(row.get("number") or "")
                    + "   "
                    + row["key"]
                    + "   "
                    + row["name"]
                )
                draw.text((x + 4, y + 207), label, font=font, fill="#faf9e7")
            board.save(save_to / f"{kind}-{start//16:02}.jpg", quality=88)


def check_views(browser, photos=None, plans_only=False):
    ctx, page, errors = open_scene(browser, "zhuhai-no1", 998, 600)
    results = []
    try:
        page.evaluate(MEASURE)
        page.evaluate("(value)=>trace.save=value", bool(photos))
        page.locator("#startplaces").click()
        for mode, script in [
            ("areas", LEVELS),
            ("byKey", CAPTURE),
            ("passages", CAPTURE),
        ]:
            if mode == "byKey":
                if plans_only:
                    break
                page.locator("#fl-close").click()
            if mode == "passages":
                ids = page.evaluate(
                    "()=>[...site.directory.areas.values()].flatMap(L=>site.directory.passages(L).map(t=>t.key))"
                )
            else:
                ids = page.evaluate("(name)=>[...site.directory[name].keys()]", mode)
            for i in range(0, len(ids), 22):
                results.extend(page.evaluate(script, ids[i : i + 22]))
            print(mode, len(ids), "captured", flush=True)
        if photos:
            sheets(results, photos)
        failures = [(r["key"], r["issue"]) for r in results if r["issue"]]
        print("Review", len(failures), "errors", len(errors), flush=True)
        assert not errors, errors[:4]
        assert not failures, failures[:15]
        return results
    finally:
        ctx.close()


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--photos", type=Path)
    cli.add_argument("--plans-only", action="store_true")
    opt = cli.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium", args=ARGS)
        try:
            check_views(browser, opt.photos, opt.plans_only)
        finally:
            browser.close()
