import {award,skin,balance} from './shop.js'
import {slingshot,owl} from './owl.js'
import {battle} from './battle.js'
import {routes,coasterMotion,heightAt} from './rails.js';
import {sky,friend,spark,wash,dot,shape} from './courier.js'
const {sin,cos,PI,hypot,exp}=Math,clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const games=[
 ['雪地大混战','6 人混战 · 可双人同屏','战'],
 ['森林捉迷藏','看看哪里露出了一双眼睛','藏'],
 ['雪鸮弹弓','六座木堡 · 圣诞帽挑战','弹'],
 ['彩虹滑梯','左右滑动，接住沿途的星星','滑'],
 ['极光过山车','垂降 · 倒挂回环 · 翻滚','飞'],['雪枪 CS','第一视角 · 冰墙迷宫','雪']]
const $=s=>document.querySelector(s)
const colors=['#ff886f','#75ebc9','#ffce65','#65dcff','#d3aaff','#77edff']
function oval(g,x,y,w,h,c){
 g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fill()
}
function box(g,x,y,w,h,r,c){
 g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
}
function penguin(g,x,y,r,t,dress=false){
 g.save();g.translate(x,y);g.scale(r/50,r/50);g.rotate(.07*sin(3*t))
 oval(g,0,0,43,53,'#142443');oval(g,0,11,34,36,'#e6faff')
 for(let s of [-1,1]){
  oval(g,s*13,-9,18,21,'white');dot(g,s*13,-10,5,'#102342');dot(g,s*13+1,-11,1.6,'white')
  oval(g,s*23,1,6,4,'#ffa18e');oval(g,s*19,48,14,6,'#ffbb50')
 }
 shape(g,'M-9 0Q0 -9 9 0L0 8Z',null,'#f59522')
 box(g,-41,13,82,12,6,dress?skin[2]:'#eb4546');box(g,14,15,15,28,4,dress?skin[3]:'#b83241')
 shape(g,'M-38 -30Q-14 -85 29 -62L44 -29Z',null,dress?skin[2]:'#e34e46')
 box(g,-42,-39,85,13,6,'#fff7de');dot(g,30,-63,12,'white');spark(g,-5,-47,8,'#ffe785');g.restore()
}
function pine(g,x,y,r){
 g.save();g.translate(x,y);g.scale(r/50,r/50)
 box(g,-6,-36,12,36,2,'#473a51')
 for(let j=0;j<3;j++){
  g.save();g.translate(0,-10-j*27);g.scale(1-.18*j,1)
  shape(g,'M0 -65L49 1Q4 15 -49 1Z',null,'#18516a')
  shape(g,'M0 -67L45 -5Q25 -2 15 -10 Q-5 4 -18 -9 Q-32 -3 -45 -5Z',null,'#deefff');g.restore()
 }
 g.restore()
}
function cabin(g,x,y,r){
 g.save();g.translate(x,y);g.scale(r/50,r/50)
 box(g,-42,-60,84,60,3,'#773d32');for(let i=0;i<6;i++)box(g,-43,-58+i*10,86,4,2,'#9f5942')
 shape(g,'M-53 -52L0 -94L53 -52Z',null,'#573044')
 shape(g,'M-53 -52L0 -94L53 -52','#ecf8ff',null,11)
 for(let p of [-24,24]){box(g,p-9,-40,18,23,2,'#ffe087');wash(g,p,-29,36,'#ffac5077')}
 box(g,-9,-35,18,35,2,'#351f2e');dot(g,0,-63,6,'#ffd073');g.restore()
}
function round(g,x,y,r){
 wash(g,x,y,r*1.6,'#ccfaff55');dot(g,x,y,r,'#a1d9fb');dot(g,x,y-r*.12,r*.88,'#f4fcff')
}
function star(g,x,y,r){wash(g,x,y,r*2.6,'#ffba399a');spark(g,x,y,r*1.2,'#ffcc45');spark(g,x,y,r*.7,'#ffffdf')}
export function arc(x,y,vx,vy,a,t){return [x+vx*t,y+vy*t+a*t*t*.5]}
export function park(show,sfx,view,travel){
 let medals=[],pet=[{c:0,p:[[0,-.5],[.49,.3],[-.49,.3],[0,-.5]]}]
 try{medals=JSON.parse(localStorage.getItem('park.medals'))||[];pet=JSON.parse(localStorage.getItem('star.courier.1'))?.pet||pet}catch{}
 let g,c,W,H,U,bg,frame,kind=-1,last=0,time=0,run=false,score=0,paused=false,slow=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 let match
 function leaveBattle(){match?.dispose();match=null}
 let tap,move,lift,paint,help,control,particles=[],drag=null
 function open(game){
  show('<section id="park"><canvas id="slope"></canvas><div id="parkUI"></div></section>',false,()=>{leaveBattle();cancelAnimationFrame(frame);removeEventListener('resize',resize);removeEventListener('keydown',keys)})
  c=$('#slope');g=c.getContext('2d')
  resize();addEventListener('resize',resize);addEventListener('keydown',keys)
  function at(e,f){if(run&&!paused){const b=c.getBoundingClientRect();f?.(e.clientX-b.left,e.clientY-b.top)}}
  c.onpointerdown=e=>{if(drag!==null)return;drag=e.pointerId;c.setPointerCapture(drag);at(e,tap)}
  c.onpointermove=e=>{if(drag===e.pointerId)at(e,move)}
  c.onpointerup=e=>{if(drag===e.pointerId){at(e,lift);drag=null}}
  c.onpointercancel=()=>drag=null
  if(game===3||game===4)start(game);else menu();last=performance.now();frame=requestAnimationFrame(loop)
 }
 function resize(){
  W=c.clientWidth;H=c.clientHeight;U=Math.min(W,H,800);let d=Math.min(devicePixelRatio,1.65,2100/Math.max(W,H))
  c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0)
  bg=document.createElement('canvas');bg.width=W;bg.height=H;sky(bg.getContext('2d'),W,H)
  if(run&&kind===2)move?.(0,0,true)
 }
 function keys(e){
  if(match||e.target.type==='range'||!run||paused||e.target.closest('button')&&!e.key.startsWith('Arrow'))return
  if(e.key===' '){e.preventDefault();help?.()}else if(e.key.startsWith('Arrow')){e.preventDefault();control?.(e.key)}
 }
 function menu(){
  leaveBattle()
  $('#park').classList.remove('frozen');$('#park').dataset.track='home'
  run=false;paused=false;kind=-1;particles=[]
  $('#parkUI').innerHTML='<div class="tickets"><small>星 星 邮 局　 /　雪 夜 限 定</small><h2>星光游乐场</h2><p>小星星 ★ '+balance()+'　·　回首页商店换套装</p><div>'+games.map(([name,info],i)=>`<button data-ride="${i}" style="--tint:${colors[i]}"><canvas width="156" height="132"></canvas><span>${name}<small>${info}</small></span><em>${medals.includes(i)?'★':'›'}</em></button>`).join('')+'</div><button class="parkText" id="leave">返回雪村</button></div>'
  document.querySelectorAll('[data-ride]').forEach((b,i)=>{
   const a=b.querySelector('canvas').getContext('2d');a.translate(78,75);a.lineCap='round'
   if(!i){penguin(a,0,3,45,0,true);round(a,34,15,21)}
   if(i===1){friend(a,23,-17,53,1,pet);pine(a,-17,49,46)}
   if(i===2){shape(a,'M0 45V6L-39 -40 M0 6L38 -40','#aa6843',null,17);shape(a,'M-39 -40L-17 -8L38 -40','#ffbd52',null,6);round(a,-17,-8,21)}
   if(i===5){box(a,-47,-38,94,76,15,'#197898');box(a,-39,-23,78,42,9,'#cceefa');round(a,0,-4,20);spark(a,31,-35,14,'#fff6a6')}
   if(i===3||i===4){let p=i===3?'M-59 -43C-4 -43 -21 31 56 30':'M-64 36Q-31 -106 6 0T65 -20';shape(a,p,colors[i],null,20);shape(a,p,'#fdfbda',null,5);owl(a,30,-20,33,0)}
   b.onclick=()=>{if(i<3||i===5)start(i);else{$('#modal').close();travel(i===3?'slide':'coaster')}}
  })
  $('#leave').onclick=()=>$('#modal').close()
 }
 function start(i){
  $('#park').dataset.track=['fight','hide','sling','slide','rail','fight'][i]
  kind=i;time=score=0;paused=false;run=true;particles=[];drag=null;move=lift=control=null
  $('#parkUI').innerHTML=`<div class="parkHead"><button id="lobby">‹ 游乐场</button><strong>${games[i][0]}</strong><button id="freeze">暂停</button></div><div class="parkRead"><b id="result"></b><span id="tell" role="status"></span></div><div class="parkBottom"><button id="easy">${slow?'舒缓 ✓':'舒缓模式'}</button><button id="buddy">${['帮我扔','给我提示','帮我瞄准','自动滑行','加速一次'][i]}</button></div>`
  $('#lobby').onclick=menu
  $('#freeze').onclick=()=>{paused=!paused;match?.release();$('#freeze').textContent=paused?'继续':'暂停';$('#park').classList.toggle('frozen',paused)}
  $('#easy').onclick=()=>{slow=!slow;$('#easy').textContent=slow?'舒缓 ✓':'舒缓模式'}
  $('#buddy').onclick=()=>{if(!paused)help()}
  ;[snow,hide,sling,()=>ride(false),()=>ride(true),snow][i]()
 }
 function label(s,t){if($('#result').textContent!==s)$('#result').textContent=s;if($('#tell').textContent!==t)$('#tell').textContent=t}
 function celebrate(x,y){
  if(kind===2&&run)sfx('ice',[(x/W-.5)*1.4,.58])
  else if((kind===3||kind===1)&&run)sfx('jingle',[(x/W-.5)*1.4,.34,1.25,.1,.34])
  else if(kind!==4&&kind!==0)sfx('wing')
  for(let i=0;i<25;i++){let a=i*2.4,v=40+Math.random()*170;particles.push({x,y,u:v*sin(a),v:v*cos(a),life:1,c:colors[i%5]})}
 }
 function finish(msg){
  leaveBattle()
  run=false
  if(!medals.includes(kind))medals.push(kind)
  try{localStorage.setItem('park.medals',JSON.stringify(medals))}catch{}
  $('#parkUI').innerHTML=`<div class="parkWin"><small>${medals.length===6?'★　六星游园小勇士　★':'星 星 邮 局　 /　游 园 纪 念'}</small><h2>${msg}</h2><canvas width="360" height="210"></canvas><p>${games[kind][0]}　·　已体验 ${medals.length} / 6　·　★ ${balance()}</p><button id="againPark">再玩一次</button><button id="newPark">换个游戏</button></div>`
  const stamp=$('.parkWin canvas').getContext('2d')
  friend(stamp,180,113,102,1,pet)
  medals.forEach((id,n)=>star(stamp,48+n*52,37-7*sin(n*.78),14))
  if(medals.length===6)celebrate(W/2,H/2)
  $('#againPark').onclick=()=>start(kind);$('#newPark').onclick=menu
 }
 function loop(now){
  if(!c.isConnected)return
  frame=requestAnimationFrame(loop);const dt=Math.max(0,Math.min(kind===4?Infinity:match?.45:kind>=3?.18:.065,(now-last)/1000))*(slow&&!match&&kind!==4?.64:1);last=now
  if(paused&&run)return
  if(!paused&&$('#park').classList.contains('frozen'))$('#park').classList.remove('frozen')
  time+=dt;g.drawImage(bg,0,0,W,H)
  if(kind<0||!run){
   for(let i=0;i<12;i++)pine(g,W*i/11,H*.99,U*(.035+.033*(1+sin(i*34))))
   if(W>H){friend(g,W*.14,H*.44+sin(time*2)*12,U*.105,time,pet);penguin(g,W*.86,H*.58+sin(time*2)*12,U*.085,time)}
  }else {if(kind===0||kind===1)meadow();paint(dt)}
  for(let i=0;i<80;i++)dot(g,((i*.618%1)*W+sin(time+i)*9),((i*77+time*(24+i%29))%H),.6+i%3*.5,'#ffffffb5')
  particles=particles.filter(p=>{p.x+=p.u*dt;p.y+=p.v*dt;p.v+=190*dt;p.life-=dt*1.4;if(p.life>0)spark(g,p.x,p.y,9*p.life,p.c);return p.life>0})
 }
 function meadow(){
  const h=H*.325
  g.save()
  for(let j=0;j<2;j++){
   const offset=(j?.03:-.035)*H
   for(let i=0;i<25;i++){
    const a=i/24,v=sin(a*7.4+1.3)*H*.032,scale=U*(.022+.027*(1+cos(i*45+j*1.1)))*(j?1:.64)
    g.globalAlpha=j?.87:.45;pine(g,a*W,h+offset+v,scale)
   }
   g.globalAlpha=1
   const grad=g.createLinearGradient(0,h+offset,0,H)
   grad.addColorStop(0,j?'#80acd4':'#6891bd');grad.addColorStop(.48,'#bcd9f0');grad.addColorStop(1,'#739dc5')
   g.fillStyle=grad;g.beginPath();g.moveTo(0,H)
   for(let i=0;i<=100;i++)g.lineTo(W*i/100,h+offset+sin(i*.074+1.3)*H*.032)
   g.lineTo(W,H);g.fill()
  }
  for(let j=0;j<5;j++){
   g.fillStyle='#f5fbff29';g.beginPath();g.moveTo(0,H*(.45+j*.129));g.bezierCurveTo(W*.4,H*(.32+j*.129),W*.74,H*(.48+j*.129),W,H*(.39+j*.129));g.lineTo(W,H);g.lineTo(0,H);g.fill()
  }
  for(let i=0;i<110;i++)dot(g,W*(i*.618%1),H*(.4+.6*(i*.413%1)),.8+(i%3)*.44,'#f3fcff9e')
  for(const side of [0,1])for(let j=0;j<3;j++)pine(g,side*W,H*(.55+.2*j),U*(.04+.035*j))
  g.restore()
 }
 function drift(x,y,r){
  oval(g,x+r*.15,y+r*.12,r*1.09,r*.22,'#27498740')

  oval(g,x,y,r,r*.26,'#80b2dc');oval(g,x,y-r*.06,r,r*.225,'#effaff')
 }
 function snow(){
  match=battle({indoor:kind===5,canvas:c,g,art:{round,pine,penguin,spark},label,finish,sfx,paused:()=>paused})
  paint=dt=>match.paint(dt,W,H)
 }
 function hide(){
  let bag=Array.from({length:9},(_,i)=>i),hint=-1
  const hidden=Array.from({length:3},()=>bag.splice(Math.floor(Math.random()*bag.length),1)[0]),opened=new Set()
  const at=i=>[W*(.19+.31*(i%3)),H*(.34+.195*Math.floor(i/3))]
  const update=t=>label('找到 '+score+' / 3',t)
  update('点小木屋、雪堆和松树，找到三个小伙伴')
  tap=(x,y)=>{
   const i=bag.concat(hidden).find(i=>{let [a,b]=at(i);return Math.abs(a-x)<W*.15&&Math.abs(b-y)<H*.09})
   if(i==null||opened.has(i)||score===3)return
   opened.add(i);sfx("snow",[(x/W-.5)*1.4,.42,1.1,.3,.26])
   if(!hidden.includes(i))return update('这里有一串脚印，再看看别处')
   hint=-1;score++;award(1);celebrate(x,y);update('找到啦！')
  }
  help=()=>{hint=hidden.find(i=>!opened.has(i));update('看！金星下面有动静')}
  let done=0
  paint=dt=>{
   const r=Math.min(U*.092,H*.074)
   for(let i=0;i<9;i++){
    const [x,y]=at(i),has=hidden.includes(i)
    drift(x,y+r*.87,r*1.4)
    if(opened.has(i)&&has){friend(g,x,y,r,time,pet);continue}
    if(opened.has(i)){for(let j=0;j<4;j++)oval(g,x+(j%2-.5)*r*.51,y+.51*r-j*r*.24,r*.11,r*.15,'#bde1ff');continue}
    
    switch([0,1,2,2,0,1,1,2,0][i]){case 0:pine(g,x,y+r*.85,r*.83);break;case 1:cabin(g,x,y+r*.85,r*.84);break;case 2:round(g,x,y+.18*r,r*.79)}
    if(has){const eye=x+r*.19*sin(time*2+i)
     for(let d of [-1,1]){dot(g,eye+d*r*.17,y+r*.18,r*.15,'white');dot(g,eye+d*r*.17,y+.2*r,r*.075,'#243055')}}
    if(i===hint)star(g,x,y-r*.84,r*.46)
   }
   if(score===3&&(done+=dt)>.8)finish('全都找到啦！')
  }
 }
 function sling(){
  match=slingshot({canvas:c,g,label,paused:()=>paused,finish,sfx,art:{star,pine,round}})
  paint=dt=>match.paint(dt,W,H,time)
 }
 function ride(rail){
  const path=routes[Number(rail)],{length,peak,plunge,tunnel,roll}=path
  const motion=rail?coasterMotion(path):null
  let dist=0,lane=0,aim=0,speed=0,auto=false,boost=0,marker=peak+8,stationary=true
  const laneFor=d=>[-.68,.65,0,.66,-.64,0][Math.round((d-peak-8)/11)%6]
  const steer=x=>{if(!rail&&!stationary){auto=false;aim=clamp((x/W-.5)*2,-.77,.77);$('#buddy').textContent='自动滑行'}}
  tap=move=steer;control=k=>steer(k==='ArrowLeft'?0:k==='ArrowRight'?W:W/2)
  const go=()=>{
   if(rail){
    const startSound=$('#startSound')
    if(startSound)startSound.remove()
   }
   last=performance.now();stationary=false;$('#buddy').textContent=rail?'加速爬升':'自动滑行';sfx('door')}
  $('#buddy').textContent=rail?'发车':'出发'
  if(rail){
   $('#buddy').insertAdjacentHTML('beforebegin','<button id="startSound">开声音发车</button>')
   $('#startSound').onclick=()=>{
    if(paused)return
    if($('#sound').getAttribute('aria-pressed')!=='true')$('#sound').click()
    if(!Number($('#fxLevel').value)){$('#fxLevel').value=80;$('#fxLevel').oninput()}
    go()
   }
   $('#buddy').textContent='静音发车'
  }
  label('已到达 · '+games[kind][0],rail?'模拟 5000 米 · 多人尖叫 · 回站 ★ +3':'先升到塔顶，向左右滑动接星星')
  help=()=>{if(stationary){if(rail&&$('#sound').getAttribute('aria-pressed')==='true')$('#sound').click();return go()}
   if(rail)boost=slow?0:1.35
   else{auto=!auto;$('#buddy').textContent=auto?'自己滑':'自动滑行'}
  }
  paint=dt=>{
   const {p,u}=path.frame(dist),delta=path.frame(dist+.65).p.y-p.y
   if(!stationary){
    const inSnow=rail&&dist>=tunnel[0]&&dist<tunnel[1]
    let rideState
    if(rail){
     rideState=motion(dt,slow,boost>0)
     dist=rideState.dist;speed=rideState.speed
     boost=Math.max(0,boost-dt)
     if(dist>=peak)$('#buddy').hidden=true
    }else{
     if(auto)aim=laneFor(marker)
     const desired=Math.min(dist<peak?5.3:10.2,2.5+(length-dist)*.82)
     speed+=(desired-speed)*(1-exp(-2.3*dt))
     dist+=dt*speed
    }
    const key=rail?'rail':'slide'
    if(dist>=length){if(rail)award(3);sfx(key,{v:0});sfx('brake');finish(rail?'5000 米挑战完成 · 极速 150 km/h！':'接到了 '+score+' 颗星！');return}
    sfx(key,{v:speed*(slow&&!rail?.64:1),scream:rideState?.scream,down:-delta/.65,turn:rail?u.x:clamp(lane+.7*(aim-lane),-1,1),inSnow,lift:dist<peak-2,brake:clamp(1-(length-dist)/12,0,1)})
    lane+=(aim-lane)*(1-exp(-dt*6))
    if(dist>=marker&&marker<length-5){
     if(!rail&&Math.abs(lane-laneFor(marker))<.52){score++;award(1);celebrate(W*.5,H*.62)}
     marker+=11
    }
    const phase=rail?(inSnow?'穿越雪洞':dist>=roll[0]&&dist<roll[1]?'360° 翻滚':dist>=plunge[0]&&dist<=plunge[1]?'垂直下落':rideState.phase):dist<peak?'爬升':dist>length-15?'减速回站':delta<-.24?'俯冲':'彩虹弯道'
    label(phase+'　'+Math.floor(dist/length*100)+'%',(rail?'模拟高度 '+Math.round(heightAt(path.frame(dist).p.y))+' 米':'星星 '+score+' 颗')+'　·　'+Math.round(speed*3.6*(slow&&!rail?.64:1))+' km/h')
   }
   const pose=path.camera(dist,lane,slow)
   if(rail&&!slow&&dist>peak)pose.fov+=12*(speed/41.667)**2
   const project=view(g,pose,time)
   if(!rail&&!stationary){
    for(let d=marker;d<length-5&&d<dist+16;d+=11){
     const q=project(path.frame(d).pt(laneFor(d),.53))
     if(q)star(g,q[0],q[1],clamp(q[2]*.19,5,U*.09))
    }
   }
   if(rail){
    const r=Math.min(W*.48,H*.63),x=W*.5,y=H*.855
    g.save();g.translate(x,y)
    const finish=g.createLinearGradient(0,-.04*r,0,.19*r);finish.addColorStop(0,skin[4]);finish.addColorStop(.35,skin[2]);finish.addColorStop(1,'#391d39')
    g.beginPath();g.moveTo(-r,H);g.lineTo(-r,0);g.quadraticCurveTo(0,-.065*r,r,0);g.lineTo(r,H);g.fillStyle=finish;g.fill()
    for(let s of [-1,1]){box(g,s*r*.79-9,0,18,r,7,'#371e31');dot(g,s*r*.79,15,4,'#fac974')}
    g.restore()
   }else{
    for(let s of [-1,1]){
     g.save();g.translate(W*.5+s*.095*U,H*.875);g.rotate(s*.19);oval(g,0,0,U*.053,U*.09,'#4b2638');oval(g,0,-.015*U,U*.049,U*.072,skin[2]);box(g,-.053*U,.025*U,.106*U,.036*U,8,'#fff4dd');g.restore()
    }
   }
  }
 }
 return open
}
