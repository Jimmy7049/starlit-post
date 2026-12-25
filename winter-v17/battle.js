import {award,skin} from './shop.js'
import {arena,walls,cover,delta,stance,gear,tints} from './arena.js'
const {cos,sin,atan2,hypot,min,max,PI}=Math
const $=s=>document.querySelector(s)
function rect(g,x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function disc(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()}
function text(g,s,x,y,size,c='#fff'){
 g.save();g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px system-ui';g.fillStyle=c;g.fillText(s,x,y);g.restore()
}
function line(g,x,y,u,v,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function board(W,H,duo=false){
 const wide=W>H*1.23,top=wide?102:142,end=wide?28:duo?211:135
 const size=min((W-(wide?270:16))/16,(H-top-end)/14)
 const unit=max(6,size)
 return {unit,left:W/2-unit*8,top:top+(H-top-end-unit*14)/2}
}
function field(g,W,H,s,art){
 const {unit:k,left:x,top:y}=board(W,H,s.duo)
 g.save();g.translate(x,y);g.scale(k,k)
 rect(g,-.12,-.12,16.24,14.24,'#447499',.45)
 const grad=g.createLinearGradient(0,0,6,14);grad.addColorStop(0,'#edffff');grad.addColorStop(1,'#a4d1ee')
 rect(g,0,0,16,14,grad,.38)
 for(let j=0;j<160;j++)disc(g,(j*9.32)%16,(j*3.236)%14,.036,'#ffffffad')
 for(let j=1;j<16;j++){disc(g,j,.12,.047,'#ffae41');disc(g,j,13.88,.047,'#ffae41')}
 g.save();g.globalAlpha=.28;text(g,'✦   S N O W   C L U B   ✦',8,7,.38,'#4281ae');g.restore()
 for(const [u,v,r,h] of cover){
  disc(g,u+.14,v+.18,r,'#2c608840')
  if(h===3)art.pine(g,u,v+.39,r*.92)
  if(h===2){
   rect(g,u-r*.83,v-r,r*1.66,r*1.72,'#894632',.13)
   rect(g,u-r*.7,v-r*.85,r*1.4,r*1.4,'#c27a49',.1)
   for(const a of [-1,1])line(g,u-r*.6,v+a*.57*r-.08,u+r*.6,v-a*.57*r-.08,'#ffe0a3',.13)
   rect(g,u-r*.9,v-r*1.12,r*1.8,.33,'white',.16)
  }
  if(h===1){disc(g,u,v,r,'#87b4d6');disc(g,u,v-.14,r,'#fff');disc(g,u-.31,v+.29,r*.55,'#edfaff')}
 }
 for(const p of s.players){
  if(p.dead){
   if(!p.bot)text(g,'P'+(p.id+1)+' 复活 '+Math.ceil(p.dead),p.x,p.y,.5,'#173d5a')
   continue
  }
  const t=tints[p.id],r=p.bot?.52:.62
  disc(g,p.x,p.y,.61,p.bot?'#24497755':'#267bab97')
  g.save();g.translate(p.x,p.y);g.scale(1,p.pose===2?.41:p.pose===1?.7:1)
  art.penguin(g,0,-.18,r,s.time,!p.bot)
  if(p.flash>0)disc(g,0,0,.64,'#fff9')
  g.restore()
  const name=(p.bot?'AI'+p.id:'P'+(p.id+1))+' · '+p.points+(p.hp===1?' ♥':'')
  const tagY=p.y<1.75?p.y+.94:p.y-1.68,tagX=max(.91,min(15.09,p.x))
  rect(g,tagX-.88,tagY,1.76,.65,t,.23);text(g,name,tagX,tagY+.34,.43,'#102748')
  if(!p.bot){disc(g,p.x+.61*cos(p.a),p.y+.61*sin(p.a),.14,t);text(g,stance[p.pose],p.x,p.y+.81,.46,'#173d5a')}
 }
 for(const q of s.traces){
  const f=min(1,q.age/.18),a=q.x+(q.u-q.x)*f,b=q.y+(q.v-q.y)*f-.45*sin(f*PI)
  line(g,q.x,q.y,a,b,'#ffffffab',.078)
  art.round(g,a,b,.2)
  if(f===1)art.spark(g,a,b,.52,q.hit?'#ffac26':'#fff')
 }
 g.restore()
}
function hands(g,W,H,s){
 const u=min(W/460,H/560),pulse=s.gear===2?max(0,s.me.cool-1.29):max(0,s.me.cool-1.88)
 g.save();g.translate(W*.5,H-((W<H)?157:2));g.scale(u,u)
 const sway=sin(s.me.step*2)
 g.translate(sway*4,Math.abs(sway)*6)
 function mitten(x,y,side){
  rect(g,x-25,y,50,100,'#173252',19);rect(g,x-28,y+19,56,18,'#ffefd2',7)
  rect(g,x-24,y-27,48,53,skin[2],19);disc(g,x+side*21,y-6,12,skin[4]);text(g,skin[5],x,y-4,19)
 }
 if(s.gear===1){mitten(-106,-13,1);mitten(106,-13,-1)}
 else if(s.gear===2){
  const f=pulse/.71
  g.translate(0,-sin(f*PI)*59);g.rotate(-.15*f)
  g.fillStyle='#197aab';g.beginPath();g.moveTo(-92,-95);g.lineTo(92,-95);g.lineTo(70,18);g.lineTo(-70,18);g.fill()
  rect(g,-96,-99,192,21,'#ffc45e',9)
  for(let i=-3;i<=3;i++)disc(g,i*22,-97-17*cos(i*.63),22,i%2?'#ccf6ff':'white')
  text(g,'❄',0,-37,44);mitten(-87,-39,1);mitten(87,-39,-1)
 }else{
  g.translate(43,12+pulse*118);g.rotate(-.34)
  if(s.me.kick>0){
   for(let j=0;j<19;j++){
    const t=(j/19+s.me.kick*4)%1
    disc(g,20+(10+26*t)*sin(j*21)-t*47,-189-135*t,3+(j%5),'#dcfeffbd')
   }
  }
  rect(g,-14,-179,73,156,'#0d4668',16)
  for(let j=0;j<4;j++)rect(g,-17,-172+j*15,78,9,skin[4],4)
  rect(g,-22,-192,88,23,'#ffb541',10)
  rect(g,-34,-110,112,107,skin[2],24)
  rect(g,-24,-108,95,79,'#e5f9ff',16)
  rect(g,-14,-91,74,39,'#142e4b',9);text(g,'❄ '+s.ammo,23,-72,21,'#63f6f0')
  mitten(81,-17,-1);mitten(-39,-57,1)
 }
 g.restore()
}
function maze(g,W,H,s,art){
 s.targets=[]
 const m=s.me,mid=H*.47,F=W*.5/Math.tan((W<H?.64:.83)),eye=[.55,.37,.19][m.pose]
 const floor=g.createLinearGradient(0,0,0,H)
 for(const [t,c] of [[0,'#152039'],[.46,'#517997'],[.47,'#7ea9bf'],[1,'#d8effa']])floor.addColorStop(t,c)
 g.fillStyle=floor;g.fillRect(0,0,W,H)
 for(let j=1;j<14;j++){const y=mid+F*eye/j;line(g,0,y,W,y,'#ffffff40',1)}
 const step=Math.ceil(W/520),depth=[]
 const co=cos(m.a),si=sin(m.a)
 for(let i=0;i<W;i+=step){
  const k=(i-W/2)/F,dx=co-si*k,dy=si+co*k
  let x=Math.floor(m.x),y=Math.floor(m.y),d,side
  const sx=dx<0?-1:1,sy=dy<0?-1:1,ax=1/Math.max(1e-8,Math.abs(dx)),ay=1/Math.max(1e-8,Math.abs(dy))
  let X=Math.abs((sx<0?x:x+1)-m.x)*ax,Y=Math.abs((sy<0?y:y+1)-m.y)*ay
  do{side=X>Y;if(side){d=Y;Y+=ay;y+=sy}else{d=X;X+=ax;x+=sx}}while(walls[y]?.[x]==='.')
  depth.push(d)
  const u=(side?m.x+dx*d:m.y+dy*d)%1,h=F/d,base=mid+h*eye,top=base-h*1.36
  const tint=(x+2*y)%4===1,light=(side?.75:1)/(1+d*.13)
  const slab=(a,b,c)=>{g.fillStyle=c;g.fillRect(i,top+h*a,step,h*b+1)}
  slab(0,1.36,'hsl('+(tint?202:214)+' 43% '+(light*(u<.02?34:62))+'%)')
  slab(0,.055,'#b4e9fb');slab(.06,.027,tint?'#ffd580':'#56fff7')
  slab(.95,.025,'#244967');slab(1.24,.12,'#245272')
  if((u*4)%1<.48)slab(1.25,.04,tint?'#ffd580':'#97fff9')
 }
 const project=(x,y)=>{
  const a=x-m.x,b=y-m.y,d=a*co+b*si,X=W/2+F*(-a*si+b*co)/d
  if(d<.15||X<0||X>=W||depth[Math.floor(X/step)]<d-.025)return
  return [X,mid+eye*F/d,F/d]
 }
 for(const bot of s.players.slice(1).sort((a,b)=>hypot(b.x-m.x,b.y-m.y)-hypot(a.x-m.x,a.y-m.y))){
  if(bot.dead||hypot(bot.x-m.x,bot.y-m.y)<.35)continue
  const p=project(bot.x,bot.y);if(!p)continue
  const [x,y,h]=p,r=h*.359
  s.targets.unshift({bot,x,y:y-r*1.05,r:max(24,1.35*r)})
  const start=Math.max(0,Math.floor((x-r)/step)),end=Math.min(depth.length-1,Math.ceil((x+r)/step))
  g.save();g.beginPath()
  for(let i=start;i<=end;i++)if(depth[i]>=F/h-.03)g.rect(i*step,0,step+.2,H)
  g.clip();art.penguin(g,x,y-r*1.05,r,s.time)
  rect(g,x-r*.85,y-r*.98,r*.93,r*.33,'#177991',r*.09)
  disc(g,x-r*.61,y-r*.82,r*.255,'#ffb647')
  disc(g,x-r*.61,y-r*.82,r*.156,'#114662')
  if(bot.cool<.37&&bot.cool>0)disc(g,x-r*.61,y-r*.82,r*.11,'#edffff')
  if(bot.flash>0)art.spark(g,x,y-r,r,'#ffda66')
  g.restore()
  rect(g,x-34,y-h-10,68,22,tints[bot.id],8);text(g,'AI '+bot.id+' '+(bot.safe>0?'盾':'♥'.repeat(bot.hp)),x,y-h+1,13,'#123')
 }
 for(const q of s.traces){
  if(q.id===0||q.age>.31)continue
  const f=min(1,q.age/.16),p=project(q.x+(q.u-q.x)*f,q.y+(q.v-q.y)*f)
  if(p)art.round(g,p[0],p[1]-p[2]*.51,min(42,p[2]*(q.bucket?.22:.065)))
 }
 if(m.flash>0){g.fillStyle='rgba(210,246,255,'+m.flash+')';g.fillRect(0,0,W,H)}
 if(!m.dead)hands(g,W,H,s)
 for(const a of [-1,1]){line(g,W/2+a*6,mid,W/2+a*17,mid,'#fff',3);line(g,W/2,mid+a*6,W/2,mid+a*17,'#fff',3)}
 disc(g,W/2,mid,2,'#ffc242')
 if(m.cool>0&&!m.dead){
  g.lineWidth=3;g.strokeStyle='#ffc956';g.beginPath();g.arc(W/2,mid,24,-PI/2,PI*(m.cool-.5));g.stroke()
 }
 for(const q of s.traces){
  if(q.id!==0)continue
  const k=min(W/460,H/560),x=W/2+5*k,y=H-(W<H?157:2)-167*k
  const dst=project(q.u,q.v)
  const X=q.screen?.[0]??dst?.[0]??W/2,Y=q.screen?.[1]??mid
  const t=min(1,q.age/.29),px=x+(X-x)*t,py=y+(Y-y)*t
  g.save()
  if(t<1){
   g.shadowColor='#39eaff';g.shadowBlur=18
   line(g,x,y,px,py,'#5ffbff80',12)
   line(g,x,y,px,py,'#f9ffff',4)
   art.round(g,px,py,(q.bucket?33:22)-11*t)
   art.spark(g,x,y,(1-t)*29,'#fff2a6')
  }else{
   const a=(q.age-.29)/.28
   g.globalAlpha=max(0,1-a)
   g.strokeStyle=q.hit?'#ffce5e':'#abfaff';g.lineWidth=4
   g.beginPath();g.arc(X,Y,12+40*a,0,2*PI);g.stroke()
   for(let i=0;i<19;i++){
    const d=(i%5+4)*a*10
    disc(g,X+d*cos(i*2.4),Y+d*sin(i*2.4)+26*a*a,3+i%4,i%3?'white':g.strokeStyle)
   }
   if(q.hit)text(g,'命中！',X,Y-34-30*a,19,'#fff5a3')
  }
  g.restore()
 }
 const r=min(7,W/74,H/74)
 g.save();g.translate(W-17*r-13,72);g.scale(r,r)
 rect(g,-.5,-.5,18,16,'#062442ce',.8)
 walls.forEach((row,j)=>[...row].forEach((t,i)=>{if(t==='#')rect(g,i,j,1,1,'#95c4d5')}))
 for(const b of s.players)if(!b.dead)disc(g,b.x,b.y,b.bot?.32:.48,b.bot?'#ff8772':'#ffe047')
 line(g,m.x,m.y,m.x+co*1.6,m.y+si*1.6,'#ffe047',.32)
 g.restore()
}
export function battle({indoor,canvas,g,art,label,finish,sfx,paused}){
 const container=$('#park'),bar=$('.parkBottom'),keys=new Set(),ctrl=new AbortController()
 const pads=[[0,0],[0,0]],held=[false,false]
 let s,W,H,drag,ended=false
 const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:ctrl.signal})
 container.classList.add('arena');if(indoor)container.classList.add('insideIce')
 function release(){keys.clear();drag=null;held.fill(false);pads.forEach(p=>p.fill(0));bar.querySelectorAll('i').forEach(i=>i.style.transform='')}
 const old=[canvas.onpointerdown,canvas.onpointermove,canvas.onpointerup,canvas.onpointercancel]
 const dispose=()=>{ctrl.abort();container.classList.remove('arena','insideIce');[canvas.onpointerdown,canvas.onpointermove,canvas.onpointerup,canvas.onpointercancel]=old}
 on(window,'blur',release)
 function pose(i,j){const p=s.players[i];p.pose=p.pose===j?0:j;bar.querySelectorAll('[data-player="'+i+'"] [data-pose]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pose===p.pose))}
 function equip(j){s.equip(j);bar.querySelectorAll('[data-gear]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.gear===j))}
 function controls(i){
  return '<section data-player="'+i+'"><div class="pad" aria-label="移动摇杆"><i></i></div><div class="actions">'+(s.duo?'<b>P'+(i+1)+'</b>':'')+'<button data-pose="1">蹲下</button><button data-pose="2">趴下</button><button class="launch">'+(indoor?'喷雪':'投球')+'</button></div></section>'
 }
 function begin(duo){
  s=arena(indoor,duo)
  s.reward=award
  s.sound=(p,hit,bucket)=>{
   if(!p.bot)sfx(indoor?'blast':'throw')
   if(hit)sfx('splash',[0,p.bot?.27:bucket?.8:.61,p.bot?.83:1])
  }
  bar.innerHTML=(indoor?'<div class="gear">'+gear.map((a,i)=>'<button data-gear="'+i+'">'+a+'</button>').join('')+'</div>':'')+controls(0)+(duo?controls(1):'')
  bar.querySelectorAll('section').forEach((el,i)=>{
   const pad=el.querySelector('.pad'),launch=el.querySelector('.launch')
   const touch=e=>{
    const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,n=max(hypot(x,y),b.width*.3)
    pads[i]=[x/n,y/n];pad.firstChild.style.transform='translate('+x/n*25+'px,'+y/n*25+'px)'
   }
   pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);touch(e)}
   pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))touch(e)}
   pad.onlostpointercapture=()=>{pads[i]=[0,0];pad.firstChild.style.transform=''}
   el.querySelectorAll('[data-pose]').forEach(b=>b.onclick=()=>pose(i,+b.dataset.pose))
   launch.onpointerdown=e=>{launch.setPointerCapture(e.pointerId);if(indoor&&s.gear===1){equip(0);return}held[i]=true;if(!paused())s.fire(s.players[i])}
   launch.onlostpointercapture=()=>held[i]=false
   launch.onclick=e=>{if(!e.detail&&!paused()){if(indoor&&s.gear===1)equip(0);else s.fire(s.players[i])}}
  })
  if(indoor){
   bar.querySelectorAll('[data-gear]').forEach(b=>b.onclick=()=>equip(+b.dataset.gear))
   equip(0);s.ttl=0
  }
  release()
 }
 function action(e){
  if(paused()||!s||e.target.type==='range')return
  const code=e.code
  if(!['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','KeyC','KeyZ','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Slash','Period','Comma','Digit1','Digit2','Digit3'].includes(code))return
  e.preventDefault()
  if(e.repeat)return
  keys.add(code)
  if(code==='KeyC'||code==='KeyZ')pose(0,code==='KeyC'?1:2)
  if(code==='Space'){if(indoor&&s.gear===1)equip(0);else s.fire(s.me)}
  if(indoor&&code.startsWith('Digit'))equip(+code.at(-1)-1)
  if(s.duo){
   if(code==='Comma'||code==='Period')pose(1,code==='Comma'?1:2)
   if(code==='Slash')s.fire(s.players[1])
  }
 }
 on(window,'keydown',action);on(window,'keyup',e=>keys.delete(e.code))
 canvas.onpointerdown=e=>{
  if(!s||paused())return
  canvas.setPointerCapture(e.pointerId)
  const b=canvas.getBoundingClientRect(),f=board(b.width,b.height,s.duo)
  if(indoor){
   if(!drag)drag={id:e.pointerId,x:e.clientX,start:e.clientX,y:e.clientY,moved:false,threshold:e.pointerType==='touch'?14:6}
  }else s.fire(s.me,{x:(e.clientX-b.left-f.left)/f.unit,y:(e.clientY-b.top-f.top)/f.unit})
 }
 canvas.onpointermove=e=>{
  if(!indoor||drag?.id!==e.pointerId||paused())return
  if(!drag.moved&&hypot(e.clientX-drag.start,e.clientY-drag.y)<drag.threshold)return
  drag.moved=true
  s.me.a+=(e.clientX-drag.x)*min(.008,3.5/W)
  drag.x=e.clientX
 }
 canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const tap=!drag.moved&&hypot(e.clientX-drag.start,e.clientY-drag.y)<drag.threshold
  drag=null
  if(!tap||paused()||s.me.dead)return
  if(s.me.cool>0){s.tip('冷却中 · '+(Math.ceil(s.me.cool*10)/10).toFixed(1)+' 秒');s.ttl=min(.32,s.me.cool);return}
  if(s.gear===1)equip(0)
  const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
  const target=s.targets?.find(o=>hypot(x-o.x,y-o.y)<o.r)
  const F=W*.5/Math.tan(W<H?.64:.83)
  const angle=target?atan2(target.bot.y-s.me.y,target.bot.x-s.me.x):s.me.a+Math.atan((x-W*.5)/F)
  s.fire(s.me,{angle,screen:target?[target.x,target.y]:[x,y]})
 }
 canvas.onpointercancel=e=>{if(e.pointerId===drag?.id)drag=null}
 bar.innerHTML='<div class="battleMenu"><small>❄　雪 村 竞 技 场　 /　60 秒</small><h2>'+(indoor?'冰墙迷宫':'雪地大混战')+'</h2><p>'+(indoor?'你和 4 只企鹅自由混战 · 击倒对手 ★ +1<br>两次命中出局，2 秒后随机复活，能穿过企鹅<br>W 前进　S 后退　A 左移　D 右移<br>Q / ← 左转　E / → 右转　↑ 前进　↓ 后退<br>点企鹅直接射击，滑动转向 · 冷却 2 秒<br>空格按准星发射，按住喷雪键连续发射<br>1 造雪枪　2 收枪　3 雪桶补雪、泼雪<br>C 蹲下　Z 趴下　拖动画面转向':'6 人自由混战 · 命中两次击倒对手 ★ +1<br>松树能挡球，木箱后蹲下，低雪堆后趴下。<br>P1　W 前进 S 后退 A 左移 D 右移 · 空格投球 · C 蹲 Z 趴<br>P2　方向键移动 · / 投球 · , 蹲 . 趴')+'</p><p>也可使用屏幕摇杆和按钮 · 再按姿势键站起</p><button id="one">'+(indoor?'进入迷宫':'单人挑战')+'</button>'+(indoor?'':'<button id="two">双人同屏</button>')+'</div>'
 $('#one').onclick=()=>begin(false);if($('#two'))$('#two').onclick=()=>begin(true)
 label('','')
 const key=code=>+keys.has(code)
 function paint(dt,w,h){
  W=w;H=h
  if(!s||ended)return
  const count=Math.max(1,Math.ceil(dt/.05));dt/=count
  const m=s.me
  for(let step=0;step<count;step++){
  if(indoor)m.a+=dt*2.45*(key('KeyE')-key('KeyQ')+key('ArrowRight')-key('ArrowLeft'))
  for(let i=0;i<(s.duo?2:1);i++){
   const arrows=i||!indoor&&!s.duo
   const dx=pads[i][0]+(!i?key('KeyD')-key('KeyA'):0)+(arrows?key('ArrowRight')-key('ArrowLeft'):0)
   const dy=pads[i][1]+(!i?key('KeyS')-key('KeyW'):0)+(arrows||indoor?key('ArrowDown')-key('ArrowUp'):0)
   if(indoor)s.move(m,-dy*cos(m.a)-dx*sin(m.a),-dy*sin(m.a)+dx*cos(m.a),dt)
   else s.move(s.players[i],dx,dy,dt)
   if(held[i]||key(i?'Slash':'Space'))s.fire(s.players[i])
  }
  s.update(dt)
  }
  if(indoor){
   maze(g,W,H,s,art)
   if(m.dead){
    rect(g,0,0,W,H,'#061935aa')
    text(g,'被击倒了',W/2,H*.44,26,'#ffdf91')
    text(g,Math.ceil(m.dead)+' 秒后随机复活',W/2,H*.44+34,17)
   }
   const b=bar.querySelector('.launch'),t=m.dead?'复活中':s.gear===1?'取枪':m.cool>0?(Math.ceil(m.cool*10)/10).toFixed(1)+'s':s.gear===2?'泼雪':'喷雪'
   if(b.textContent!==t)b.textContent=t
  }else field(g,W,H,s,art)
  const hits=s.players.reduce((acc,p)=>acc+(p.bot?p.hit:0),0),shots=s.players.reduce((acc,p)=>acc+(p.bot?p.shots:0),0)
  if(indoor)label(Math.ceil(s.time)+'s　'+(m.dead?'出局':m.safe>0?'护盾':'♥'.repeat(m.hp))+'　击倒 '+m.kills,s.ttl>0?s.tip:m.cool>0?'冷却 '+(Math.ceil(m.cool*10)/10).toFixed(1)+' 秒':gear[s.gear]+' · '+stance[m.pose]+' · '+m.points+' 分')
  else label(Math.ceil(s.time)+'s　'+(s.duo?'P1 '+m.points+' · P2 '+s.players[1].points:'命中 '+m.points),s.ttl>0?s.tip:(indoor?gear[s.gear]+' · '+stance[m.pose]+'　':'')+'AI '+(shots?Math.floor(100*hits/shots)+'%':'—'))
  if(s.time<=0){
   ended=true
   const rank=s.players.slice().sort((a,b)=>b.points-a.points)
   const winner=rank[0],name=p=>p.bot?'AI '+p.id:'P'+(p.id+1)
   finish((indoor?'命中 '+m.points+' 次 · 击倒 '+m.kills+' 次':rank[1].points===winner.points?'并列第一！':name(winner)+' 领先！'))
   $('.parkWin canvas').outerHTML='<div class="ranking">'+rank.map(p=>'<div><b>'+name(p)+'</b>　'+p.points+' 分　'+(p.kills+' 击倒　')+p.hit+' / '+p.shots+'　'+(p.shots?Math.floor(p.hit/p.shots*100)+'%':'—')+'</div>').join('')+'</div>'
  }
 }
 return {dispose,paint,release}
}
