"""Render the opening view and eight actual interior bookmarks with Chromium."""

import argparse
import base64
from pathlib import Path
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parent / "campus-ride/tests"))
from journey import ARGS, open_scene, sync_playwright

RENDER = """()=>{
  const v=trace.world, C=Campus, m=site.directory
  const cam=v.cam.clone(),canvas=v.gl.domElement
  function capture(p,q,fov){
    v.refresh()
    // Fill both near/far cascades before the offline read.
    for(let i=0;i<2;i++)v.draw(p,q,fov,1,false)
  }
  v.quality(3)
  v.size(1920,1080)
  const view=new C.Carriage(trace.rail).pose(1.33,3)
  capture(view.p,view.q,.93)
  const cover=canvas.toDataURL('image/jpeg',.867)
  const tile=document.createElement('canvas')
  tile.width=432;tile.height=243
  const tileContext=tile.getContext('2d')
  tileContext.imageSmoothingQuality='high'
  tileContext.drawImage(canvas,0,0,tile.width,tile.height)
  const thumbnail=tile.toDataURL('image/webp',.86)
  const visits=[
   m.stairs.find(s=>s.index===2).targets[0],
   m.floor(65,2).rooms[0].target,
   m.spans.find(s=>s.name.includes('双塔')).mark,
   m.floor(206,2).rooms[0].target,
   m.spans.find(s=>s.name.includes('图书馆')&&s.k===2).mark,
   m.floor(28,1).targets.find(t=>t.name.includes('阅览席')),
   {...ZhCampus.camera(m,'hd2Lecture'),caption:'厚德楼②　3 层　·　阶梯教室'},
   {...ZhCampus.camera(m,'hallSeats'),caption:'报告厅　·　观众席'}
  ]
  const sheet=document.createElement('canvas')
  const u=720,h=405,band=54,gap=8
  sheet.width=2*u+gap;sheet.height=4*(h+band)+gap*3
  const g=sheet.getContext('2d')
  g.fillStyle='#0e2927'
  g.fillRect(0,0,sheet.width,sheet.height)
  v.size(u*2,h*2)
  for(const [i,t] of visits.entries()){
   if(!t?.available&&!t?.id)throw Error('Missing view '+i)
   const x=(u+gap)*(i%2),y=(h+band+gap)*Math.floor(i/2)
   const p=C.vec(t.x,t.y+1.61,t.z)
   cam.position.copy(p)
   cam.lookAt(C.vec(t.x+Math.sin(t.yaw),p.y+Math.tan(t.pitch),t.z-Math.cos(t.yaw)))
   capture(p,cam.quaternion,1.13)
   g.imageSmoothingQuality='high'
   g.drawImage(canvas,x,y,u,h)
   g.font='600 21px Microsoft YaHei, sans-serif'
   g.fillStyle='#dbbd78'
   g.fillText('0'+(i+1),x+18,y+h+34)
   g.font='500 21px Microsoft YaHei, sans-serif'
   g.fillStyle='#f1f7f1'
   const name=t.caption||(t.span?t.name:t.site.name+'　'+t.k+' 层　·　'+t.name+(t.step?'楼梯':''))
   g.fillText(name,x+64,y+h+34)
  }
  return {cover,thumbnail,visit:sheet.toDataURL('image/jpeg',.872)}
}"""

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=root / "assets")
    parser.add_argument("--tile", type=Path, help="Optional 432×243 cover for the local portal (.webp)")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium", args=ARGS)
        ctx, p, errors = open_scene(browser, "zhuhai-no1", 1280, 720)
        images = p.evaluate(RENDER)
        assert not errors, errors
        args.out.mkdir(exist_ok=True, parents=True)
        tile = base64.b64decode(images.pop("thumbnail").split(",")[1])
        if args.tile:
            assert tile[8:12] == b"WEBP" and args.tile.suffix == ".webp"
            args.tile.write_bytes(tile)
            print("tile", len(tile))
        for name, content in images.items():
            data = base64.b64decode(content.split(",")[1])
            assert len(data) > 24000 and data.startswith(b"\xff\xd8")
            (args.out / (name + ".jpg")).write_bytes(data)
            print(name, len(data))
        browser.close()
