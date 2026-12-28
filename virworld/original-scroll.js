import { images } from './art/images.js';
import { qingmingSections } from './qingming-layout.js';

const $=selector=>document.querySelector(selector);
const dialog=$('#originalDialog'),viewport=$('#artViewport'),stage=$('#artStage'),sheet=$('#artSheet');
const position=$('#artPosition'),error=$('#artError');
const TILE_WIDTH=2048, padding=22, pointers=new Map();
let artwork, image, scale=1, renderId=0;
let preview=null,matchPoint=null,compare=false,personal=false;
const myView=$('#studyView');
myView.onclick=()=>{personal=!personal;updatePair();};
const compareButton=$('#artCompare');
export function compareWith(callback){preview=callback;}
function updatePair(){
  $('#study').hidden=!compare;
  compareButton.setAttribute('aria-pressed',String(compare));
  compareButton.textContent=compare?'只看原卷':'同屏对照';
  if(!compare||!preview)return;
  myView.querySelector('span').textContent=personal?'导览视角':'我的视角';
  myView.title=personal?'切回画中地标的导览视角':'使用打开原卷前的取景';
  myView.setAttribute('aria-pressed',String(personal));
  const frame=preview(matchPoint,personal);
  $('#studyPhoto').src=frame.url;
  $('#studyText').textContent=(personal?'我的视角':'画意重构')+' · '+frame.label;
  $('#studyPhoto').alt=personal?'打开原卷前的三维游览画面':'画中位置的三维导览画面';
  const visit=$('#studyVisit');visit.hidden=!frame.visit;
  visit.onclick=frame.visit?()=>{dialog.close();frame.visit();}:null;
}
compareButton.onclick=()=>{
  const mid=(viewport.scrollLeft+viewport.clientWidth*.5-sheet.offsetLeft)/(image.width*scale);
  compare=!compare;updatePair();
  scale=minScale()*1.17;
  updateSize();centerAt(mid);viewport.focus({preventScroll:true});
};
const definitions={
  jiangshan:{ title:'千里江山图',credit:'北宋 · 王希孟 · 故宫博物院藏', editions:['jiangshan'],
    sections:[['东段青峰',.873,'gate'],['山脚聚落',.764,'pavilion'],['长桥',.721,'bridge'],['屋舍临溪',.674,'mill'],['中段主峰',.398,'peaks'],['山脚村落',.337,'village'],['卷尾水岸',.14,'end-bank'],['蔡京题跋',.041,'cai'],['溥光题跋',.019,'puguang']] },
  fuchun:{ title:'富春山居图',credit:'元 · 黄公望 · 分藏浙江省博物馆与台北故宫博物院', editions:['fuchun-remain','fuchun-main'],
    sections:[['剩山与坡岸',.16,'hills','fuchun-remain'],['山间村舍',.78,'hamlet','fuchun-main'],['江边渔舟',.703,'angling','fuchun-main'],['缓坡疏林',.671,'bridge','fuchun-main'],['夹岸疏林',.662,'pines','fuchun-main'],['浅渚',.559,'shoal','fuchun-main'],['江湾',.515,'jetty','fuchun-main'],['近水远山',.46,'narrows','fuchun-main'],['黄公望自题',.351,'huang','fuchun-main'],['沈周题跋',.300,'shen-original','fuchun-main']] },
  luoshen:{ title:'洛神赋图',credit:'传东晋顾恺之 · 故宫博物院藏宋摹本', editions:['luoshen'],
    sections:[['洛水初逢',.803,'meeting'],['水畔相望',.657,'poem'],['洛神凌波',.744,'bridge'],['云车',.538,'chariot'],['洛水楼船',.476,'farewell'],['水边回望',.448,'isle'],['追思',.434,'voyage'],['岸上林木',.601,'peach'],['乾隆引首',.956,'qianlong']] },
  qingming:{ title:'清明上河图',credit:'北宋 · 张择端 · 故宫博物院藏', editions:['qingming'],
    sections:[...qingmingSections.map(section=>[section.name,section.u,section.id]),['城内街市',.085,'market']] },
};
const names={'fuchun-remain':'剩山图','fuchun-main':'无用师卷'};

function maxX(){return Math.max(0,stage.offsetWidth-viewport.clientWidth);}
function maxY(){return Math.max(0,stage.offsetHeight-viewport.clientHeight);}
function minScale(){return Math.min(.95,Math.max(.025,(viewport.clientHeight-2*padding)/image.height));}
function widthScale(){return Math.max(.002,(viewport.clientWidth-2*padding)/image.width);}
function maximumScale(){return Math.min(1.28,Math.max(1.04,viewport.clientHeight/image.height));}
function clamp(number,min,max){return Math.max(min,Math.min(max,number));}
function updateSize(){
  const width=image.width*scale,height=image.height*scale;
  sheet.style.width=width+'px';sheet.style.height=height+'px';
  stage.style.width=Math.max(viewport.clientWidth,width+2*padding)+'px';
  stage.style.height=Math.max(viewport.clientHeight,height+2*padding)+'px';
}
function render(){
  if(!dialog.open||!image) return;
  const overview=sheet.querySelector('.art-overview');
  overview.hidden=scale*image.width>viewport.clientWidth*1.5;
  const tiles=new Map([...sheet.querySelectorAll('[data-tile]')].map(el=>[Number(el.dataset.tile),el]));
  if(!overview.hidden){
    for(const element of tiles.values()) element.remove();
    position.value='0';
    return;
  }
  const margin=Math.min(1200,viewport.clientWidth*.9);
  const left=(viewport.scrollLeft-sheet.offsetLeft-margin)/scale;
  const right=(viewport.scrollLeft+viewport.clientWidth-sheet.offsetLeft+margin)/scale;
  const first=Math.max(0,Math.floor(left/TILE_WIDTH)), last=Math.min(image.tiles-1,Math.floor(right/TILE_WIDTH));
  for(const [index,element] of tiles){if(index<first||index>last) element.remove();}
  for(let index=first;index<=last;index++){
    if(tiles.has(index)) continue;
    const tile=document.createElement('img'),x=index*TILE_WIDTH;
    tile.alt='';tile.draggable=false;tile.dataset.tile=index;
    tile.style.left=100*x/image.width+'%';
    tile.style.width=100*Math.min(TILE_WIDTH,image.width-x)/image.width+'%';
    tile.src='./art/'+image.id+'/'+index+'.webp';
    tile.addEventListener('error',()=>error.hidden=false,{once:true});
    sheet.append(tile);
  }
  position.value=String(Math.round((1-viewport.scrollLeft/(maxX()||1))*1000));
}
function queueRender(){
  cancelAnimationFrame(renderId);renderId=requestAnimationFrame(render);
}
function centerAt(fraction){
  viewport.scrollLeft=clamp(sheet.offsetLeft+image.width*scale*fraction-viewport.clientWidth*.5,0,maxX());
  viewport.scrollTop=maxY()*(matchPoint==='bridge'?.91:.60);
  render();
}
function showEdition(id,fraction=1,detail=false){
  const data=images[id];
  error.hidden=Boolean(data);sheet.replaceChildren();
  if(!data){image=null;return;}
  image={...data,id};
  $('#artSource').href=data.source;
  sheet.setAttribute('role','img');
  sheet.setAttribute('aria-label',artwork.title+'手卷');
  const overview=document.createElement('img');
  overview.className='art-overview';overview.alt='';overview.hidden=true;
  overview.draggable=false;overview.src='./art/'+image.id+'/overview.webp';
  sheet.append(overview);
  for(const button of $('#artEditions').children) button.setAttribute('aria-pressed',String(button.dataset.edition===id));
  scale=detail?Math.min(1,minScale()*1.29):minScale();
  updateSize();centerAt(fraction);queueRender();
}
export function openOriginal(worldId,spotId){
  artwork=definitions[worldId];
  if(!artwork||dialog.open) return;
  $('#originalTitle').textContent=artwork.title;
  $('#originalCredit').textContent=artwork.credit;
  $('#artEditions').replaceChildren();$('#artSections').replaceChildren();
  if(artwork.editions.length>1) for(const id of artwork.editions){
    const button=document.createElement('button');button.textContent=names[id];button.dataset.edition=id;
    button.onclick=()=>{matchPoint=null;updatePair();showEdition(id);};
    $('#artEditions').append(button);
  }
  const jump=section=>{
    matchPoint=section[2];updatePair();
    for(const [index,el] of [...$('#artSections').children].entries())
      el.setAttribute('aria-pressed',String(artwork.sections[index]===section));
    showEdition(section[3]??artwork.editions[0],section[1],true);
  };
  for(const section of artwork.sections){
    const button=document.createElement('button');button.textContent=section[0];
    button.onclick=()=>jump(section);
    $('#artSections').append(button);
  }
  dialog.showModal();
  matchPoint=null;compare=false;personal=false;updatePair();
  const alias={gate:'gatehouse','south-shop':'inn','bank-walk':'gatehouse','west-bridge':'bridge',landing:'wharf'};
  const anchor=worldId==='qingming'?alias[spotId]??spotId:spotId;
  const spot=artwork.sections.find(section=>anchor&&section[2]===anchor);
  if(spot) jump(spot);
  else jump(artwork.sections[0]);
  viewport.focus({preventScroll:true});
}
function zoom(scaleNext,x=viewport.clientWidth*.5,y=viewport.clientHeight*.5){
  if(!image) return;
  const u=(viewport.scrollLeft+x-sheet.offsetLeft)/scale,v=(viewport.scrollTop+y-sheet.offsetTop)/scale;
  scale=clamp(scaleNext,Math.min(minScale(),widthScale()),maximumScale());
  updateSize();
  viewport.scrollLeft=sheet.offsetLeft+u*scale-x;
  viewport.scrollTop=sheet.offsetTop+v*scale-y;
  queueRender();
}
$('#artFit').onclick=()=>image&&zoom(minScale());
$('#artWhole').onclick=()=>image&&zoom(widthScale());
$('#artPlus').onclick=()=>zoom(scale*1.22);
$('#artMinus').onclick=()=>zoom(scale/1.22);
$('#artClose').onclick=()=>dialog.close();
position.addEventListener('input',()=>{viewport.scrollLeft=maxX()*(1-Number(position.value)/1000);render();});
viewport.addEventListener('scroll',queueRender,{passive:true});
viewport.addEventListener('wheel',event=>{
  event.preventDefault();
  if(event.ctrlKey||event.metaKey){
    const rect=viewport.getBoundingClientRect();
    zoom(scale*Math.exp(-.0035*event.deltaY),event.clientX-rect.left,event.clientY-rect.top);
  } else {
    viewport.scrollLeft+=event.deltaX||event.deltaY;
  }
},{passive:false});
viewport.addEventListener('dblclick',event=>{
  const rect=viewport.getBoundingClientRect();
  zoom(Math.max(scale*1.3,minScale()),event.clientX-rect.left,event.clientY-rect.top);
});
viewport.addEventListener('pointerdown',event=>{
  viewport.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  viewport.classList.add('dragging');
});
viewport.addEventListener('pointermove',event=>{
  const point=pointers.get(event.pointerId);
  if(!point) return;
  const x=event.clientX,y=event.clientY;
  if(pointers.size===2){
    const other=[...pointers.values()].find(p=>p!==point), rect=viewport.getBoundingClientRect();
    const previous=Math.hypot(point.x-other.x,point.y-other.y), next=Math.hypot(x-other.x,y-other.y);
    if(previous>4) zoom(scale*next/previous,(x+other.x)/2-rect.left,(y+other.y)/2-rect.top);
  } else if(pointers.size===1) {
    viewport.scrollLeft+=point.x-x;viewport.scrollTop+=point.y-y;
  }
  point.x=x;point.y=y;
});
for(const type of ['pointerup','pointercancel','lostpointercapture']) viewport.addEventListener(type,event=>{
  pointers.delete(event.pointerId);
  if(!pointers.size) viewport.classList.remove('dragging');
});
viewport.addEventListener('keydown',event=>{
  const offset={ArrowLeft:-110,KeyA:-110,ArrowRight:110,KeyD:110,PageDown:-viewport.clientWidth*.82,PageUp:viewport.clientWidth*.82};
  if(event.code in offset){event.preventDefault();viewport.scrollLeft+=offset[event.code];}
  if(event.key==='+'||event.key==='='){event.preventDefault();zoom(scale*1.22);}
  if(event.key==='-'){event.preventDefault();zoom(scale/1.22);}
});
let refreshTimer;
addEventListener('resize',()=>{
 if(!dialog.open||!image)return;
 zoom(scale);
 clearTimeout(refreshTimer);
 if(compare)refreshTimer=setTimeout(()=>{if(dialog.open&&compare)updatePair();},130);
});
dialog.addEventListener('close',()=>{
  pointers.clear();viewport.classList.remove('dragging');$('#studyPhoto').removeAttribute('src');
  $('#studyVisit').onclick=null;
  $('#study').hidden=true;compare=false;personal=false;clearTimeout(refreshTimer);
});
