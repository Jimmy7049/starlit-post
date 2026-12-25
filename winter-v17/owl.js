import {award} from './shop.js'
import {fort,limits,aim,start,gravity} from './blocks.js'
const names=['雪地双塔','九木堡垒','黄金螺旋','方城三重门','蜂巢冰宫','极光星环'],tips=['左右各一块 · 击中即倒','两侧各四块 · 屋顶一块','26 块松木 · 寻找缺口','36 块 · 逐层破门','48 块 · 击穿六角阵','80 块 · 瞄准同一缺口']
const $=s=>document.querySelector(s),{PI,sin,cos,min,max}=Math
function oval(g,x,y,w,h,c){
 g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fill()
}
function box(g,x,y,w,h,c,r=0){
 g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
}
function stroke(g,x,y,X,Y,c,w){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
export function owl(g,x,y,r,t){
 g.save();g.translate(x,y);g.scale(r/40,r/40);g.rotate(.07*sin(t*3))
 for(const s of [-1,1])oval(g,16*s,34,10,6,'#e08736')
 oval(g,0,0,40,39,'#163458');oval(g,0,0,37,36,'#7398bc')
 oval(g,0,13,25,22,'#fef0ce')
 for(const s of [-1,1]){
  oval(g,s*32,13,10,16,'#34517f')
  oval(g,s*15,-4,19,19,'#fffaf1')
  oval(g,s*15,-3,12,12,'#ffd05c');oval(g,s*14,-4,8,9,'#152041');oval(g,s*14-2,-7,3,3,'white')
  stroke(g,s*5,-13,s*26,-20,'#24385e',5)
  oval(g,s*21,10,5,2,'#f59d88')
 }
 g.fillStyle='#e8882f';g.beginPath();g.moveTo(-6,6);g.lineTo(6,6);g.lineTo(0,15);g.fill()
 box(g,-31,18,62,9,'#08807d',4);box(g,12,22,11,18,'#0aa696',4)
 g.rotate(-.13);g.fillStyle='#dc353e';g.beginPath();g.moveTo(-32,-24);g.quadraticCurveTo(0,-86,46,-40);g.quadraticCurveTo(23,-49,32,-24);g.fill()
 stroke(g,-12,-39,2,-46,'#ff8e76',4);box(g,-36,-32,72,13,'#fff3d3',6);oval(g,45,-39,10,10,'white')
 g.restore()
}
function plank(g,b){
 const {w,h,position,angle}=b
 g.save();g.translate(position.x,position.y);g.rotate(angle);if(h>w)g.rotate(PI/2)
 const l=max(w,h),d=min(w,h)
 box(g,-l/2,-d/2,l,d,'#572c28',3)
 box(g,1.5-l/2,1.5-d/2,l-3,d-5,'#c87337',2)
 box(g,2-l/2,2-d/2,l-4,3,'#ffc373',1)
 for(let i=0;i<3;i++){
  const y=d*(i-1)*.18
  g.strokeStyle=i===1?'#f5ac5f':'#9e512b';g.lineWidth=1.3;g.beginPath();g.moveTo(-l*.4,y);g.quadraticCurveTo(0,y+sin(b.idWood+i)*5,l*.38,y);g.stroke()
 }
 for(const s of [-1,1])oval(g,s*l*.36,0,1.7,1.7,'#542835')
 if(b.pin||b.isStatic)oval(g,0,0,3,3,'#fff59d')
 g.restore()
}
function drawFort(g,s,t){
 oval(g,s.cx,481,103,11,'#53779366')
 if(s.lvl===2)oval(g,s.cx,s.cy,48,48,'#ffdf782f')
 g.save()
 if(s.win){
  const f=min(1,(s.jump||0)/.58)
  g.translate(s.cx,s.cy-70*sin(f*PI));g.rotate(f*2*PI);g.translate(-s.cx,-s.cy)
 }
 owl(g,s.cx,s.cy,37,t)
 g.restore()
 for(const b of s.wood)plank(g,b)
}
export function slingshot({canvas,g,label,paused,finish,art,sfx}){
 const bar=$('.parkBottom'),park=$('#park')
 let s,view,pull,lastHit=0,cheer=0,menuTime=0,mode,flight,bonus,stars={}
 try{stars=JSON.parse(localStorage.getItem('owlMedals'))||{}}catch{}
 const old=[canvas.onpointerdown,canvas.onpointermove,canvas.onpointerup,canvas.onpointercancel]
 const dispose=()=>{park.classList.remove('owlPark');[canvas.onpointerdown,canvas.onpointermove,canvas.onpointerup,canvas.onpointercancel]=old}
 park.classList.add('owlPark')
 function select(){
  park.dataset.track='lobby';mode='select';s=null;menuTime=0;bonus=0;label('','')
  bar.innerHTML='<article class="owlMenu"><small>✦　星 星 邮 局　 /　冬 日 挑 战　✦</small><h2>雪鸮的木头城堡</h2><p>雪球碰到戴圣诞帽的雪鸮，就过关啦！</p><div>'+names.map((name,i)=>'<button data-level="'+i+'"><canvas width="310" height="220"></canvas><span><small>0'+(i+1)+'　·　'+limits[i]+' 次投掷</small><b>'+name+'</b><em>'+tips[i]+'</em><strong>'+(stars[i]?'★ 已通过':'去挑战　›')+'</strong></span></button>').join('')+'</div></article>'
  bar.querySelectorAll('button').forEach((b,i)=>{
   const a=b.querySelector('canvas').getContext('2d'),v=fort(i)
   a.translate(155,118);const k=i>=3?.42:i===2?.44:i?.92:1.12;a.scale(k,k);a.translate(-697,i>=2?-252:i===1?-393:-413);drawFort(a,v,.4)
   b.onclick=()=>begin(i)
  })
 }
 function begin(i){
  mode='play';park.dataset.track='sling';pull=null;view=null;lastHit=-1;flight=null;cheer=0
  s=fort(i,event=>{
   if(event!=='wood')sfx(event)
   else if(s.elapsed-lastHit>.11){sfx('wood');lastHit=s.elapsed}
  })
  bar.innerHTML='<button id="levels">选关</button><button id="resetFort">重来</button><button id="buddy">帮我瞄准</button>'
  $('#levels').onclick=select;$('#resetFort').onclick=()=>begin(i)
  $('#buddy').onclick=()=>{if(!paused()&&mode==='play'&&!s.ball){pull=aim(s.cx,s.cy);shoot()}}
 }
 function shoot(){
  if(!pull||!s||mode!=='play')return
  lastHit=-1;s.shoot(pull);pull=null
 }
 function end(){
  mode='done'
  if(s.win){
   award(s.lvl+1)
   const fresh=!stars[s.lvl]
   stars[s.lvl]=true
   try{localStorage.setItem('owlMedals',JSON.stringify(stars))}catch{}
   if(names.every((_,i)=>stars[i])&&(fresh||s.lvl===names.length-1)){
    finish('六座木堡全部通过！')
    $('#againPark').textContent='重新选关'
    return
   }
  }
  bar.innerHTML='<button id="levels">选关</button><button id="resetFort">再试一次</button>'+(s.win?'<button id="buddy">下一关</button>':'')
  $('#levels').onclick=select;$('#resetFort').onclick=()=>begin(s.lvl)
  if(s.win)$('#buddy').onclick=()=>begin(names.map((_,n)=>(s.lvl+n+1)%names.length).find(i=>!stars[i])??(s.lvl+1)%names.length)
 }
 const coords=e=>{const b=canvas.getBoundingClientRect();return [(e.clientX-b.left-view.x)/view.k,(e.clientY-b.top-view.y)/view.k]}
 function drag(e){
  const [x,y]=coords(e),dx=start.x-x,dy=start.y-y
  pull=[max(105,min(940,dx*8)),max(-710,min(250,dy*8))]
 }
 canvas.onpointerdown=e=>{
  if(paused()||mode!=='play'||s.ball||!view||s.win||!s.left||flight!==null)return
  const [x,y]=coords(e)
  if(x>start.x+80){pull=aim(x,y);shoot();return}
  flight=e.pointerId;canvas.setPointerCapture(flight);drag(e)
 }
 canvas.onpointermove=e=>{if(e.pointerId===flight&&!paused())drag(e)}
 canvas.onpointerup=e=>{if(e.pointerId===flight){flight=null;if(!paused())shoot()}}
 const release=()=>{flight=null;pull=null}
 canvas.onpointercancel=release
 function paint(dt,W,H,t){
  if(mode==='select'){
   menuTime+=dt
   if(menuTime>.42&&bonus===0||menuTime>5&&bonus===1){sfx('owl',[bonus?.4:-.4,.58,bonus?.88:1]);bonus++}
   return
  }
  if(mode==='play'){
   s.step(dt)
   if(s.win||!s.left&&!s.ball){

    cheer+=dt;s.jump=cheer
    if(cheer>.68)end()
   }
  }
  const k=min(W/960,(H-135)/525),x=(W-960*k)/2,y=(H-525*k)/2+22
  view={x,y,k}
  const a=s.win?'命中雪鸮！':!s.ball&&!s.left?'次数用完啦':'第 '+(s.lvl+1)+' 关 · '+names[s.lvl]
  label(a,s.win?'已通过　★':s.ball?'飞行中　剩 '+s.left+' 次':s.left?'向左下拉或点目标　·　剩 '+s.left+' / '+limits[s.lvl]+' 次':'试试先打掉侧面的木块')
  g.save();g.translate(x,y);g.scale(k,k);g.lineCap='round'
  const snow=g.createLinearGradient(0,480,0,480+H*.42/k)
  snow.addColorStop(0,'#d9efff');snow.addColorStop(.32,'#91b4da');snow.addColorStop(1,'#294f7f')
  box(g,-x/k,480,W/k,H/k,snow)
  for(let i=0;i<55;i++)oval(g,480+sin(i*133)*W*.52/k,510+(i*137%820),3+i%14,1+i%3,'#efffff55')
  for(let j=0;j<3;j++)oval(g,j%2?860:34,680+j*185,600,65,'#e0f8ff17')
  box(g,-x/k,475,W/k,23,'#fff8ef')
  for(let i=0;i<12;i++)art.pine(g,i*90,472,23+8*sin(i*5))
  drawFort(g,s,t)
  if(s.win)for(let j=0;j<14;j++)art.star(g,s.cx+93*cos(j*2.4+t),s.cy+80*sin(j*2.4+t),6+3*cos(t*7+j))
  for(const b of s.trail)oval(g,b.x,b.y,3,3,'#f8ffff99')
  for(const color of ['#672e26','#c67a3e']){
   const d=color==='#672e26'?24:14
   stroke(g,154,479,154,383,color,d)
   for(const i of [-1,1])stroke(g,154,383,154+i*42,328,color,d)
  }
  if(s.ball)art.round(g,s.ball.position.x,s.ball.position.y,15)
  else if(s.left&&!s.win){
   const px=pull?start.x-pull[0]/8:154,py=pull?start.y-pull[1]/8:340
   for(const i of [-1,1])stroke(g,154+i*42,328,px,py,'#ffcd68',7)
   art.round(g,px,py,17)
   if(pull)for(let j=1;j<42;j++){const u=j*.032;oval(g,start.x+pull[0]*u,start.y+pull[1]*u+gravity*u*(u+1/120)/2,3.3,3.3,'#fffad1')}
  }
  g.restore()
 }
 select()
 return {paint,dispose,release}
}
