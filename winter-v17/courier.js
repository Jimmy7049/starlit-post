import {award,skin} from './shop.js'
// The ink stays in normalized coordinates so the child can turn the phone mid-flight.
const tau=Math.PI*2,{sin,cos}=Math,inks=['#ffce57','#65ffe0','#ff98b7','#bcabff','#eaf8ff']
const pick=s=>document.querySelector(s),reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function spark(g,x,y,r,c){
 g.fillStyle=c;g.beginPath();g.moveTo(x,y-r)
 for(let i=0;i<4;i++){let a=i*tau/4;g.quadraticCurveTo(x,y,x+cos(a)*r,y+sin(a)*r)}
 g.fill()
}
function shape(g,d,border,fill,w=1){
 let p=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p)}
 if(border){g.lineWidth=w;g.strokeStyle=border;g.stroke(p)}
 return p
}
function wash(g,x,y,r,color){
 let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00')
 g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)
}
export function normalize(lines){
 const pts=lines.flatMap(l=>l.p)
 if(!pts.length)return []
 let l=1,r=0,t=1,b=0
 for(const [x,y] of pts){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 const size=Math.max(.01,r-l,b-t)
 return lines.map(({c,p})=>({c,p:p.map(([x,y])=>[(x-(l+r)/2)/size,(y-(t+b)/2)/size])}))
}
function trace(g,lines,scale,w){
 g.lineCap=g.lineJoin='round'
 for(const {c,p} of lines){
  if(!p.length)continue
  g.strokeStyle=inks[c];g.lineWidth=w;g.beginPath()
  p.forEach(([x,y],i)=>i?g.lineTo(x*scale,y*scale):g.moveTo(x*scale,y*scale))
  g.stroke();dot(g,p[0][0]*scale,p[0][1]*scale,w*.5,inks[c])
 }
}
function friend(g,x,y,r,time,pet,lean=0){
 g.save();g.translate(x,y);g.rotate(lean);g.scale(r/100,r/100)
 const hue=inks[pet[0]?.c||0]
 wash(g,0,0,150,hue+'75')
 for(let side of [-1,1]){
  g.save();g.scale(side,1);g.translate(47,14);g.rotate(-.28+.45*sin(time*9))
  shape(g,'M0 0 Q30 -42 68 -27 Q61 -9 42 -5 Q50 -3 56 -5 Q46 15 25 14 Q39 21 17 24 Q0 20 0 0','#acdef7','#fffaf0',3);g.restore()
 }
 const grad=g.createLinearGradient(0,-60,0,68);grad.addColorStop(0,'#fffce8');grad.addColorStop(.35,hue);grad.addColorStop(1,'#8856ad')
 dot(g,0,0,57,grad)
 g.shadowBlur=8;g.shadowColor='#172653';trace(g,pet,138,18);g.shadowBlur=0
 for(let s of [-1,1]){
  dot(g,s*23,2,17,'#fffdfa');dot(g,s*23+2,3,11,'#172243');dot(g,s*23+5,-1,4,'white')
  dot(g,s*37,22,7,'#ff807e')
 }
 shape(g,'M-10 20 Q0 34 10 20','#452740',null,5)
 if(Math.cos(time*1.7)>.992)for(let s of [-1,1]){dot(g,s*23,2,17,hue);shape(g,'M'+(s*23-10)+' 3q10 8 20 0','#34263a',null,4)}
 shape(g,'M-43 40 Q7 61 44 39 L48 52 Q5 80 -47 54Z M-35 52 Q-56 62 -78 48 L-82 69 Q-58 81 -28 64Z',skin[3],skin[2],3)
 spark(g,19,56,10,'#ffecaa');g.restore()
}
function whale(g,x,y,size,t,awake){
 g.save();g.translate(x,y);g.scale(size/600,size/600);g.rotate(.04*sin(t))
 const edge='#9efaff',s=sin(t*1.55)*24
 wash(g,-70,-10,330,'#48d7ff45')
 g.save();g.translate(184,-25);g.rotate(.18*sin(t*1.55))
 shape(g,'M-22 32 C54 22 114 -19 119 -64 Q77 -54 55 -68 Q52 -98 7 -127 Q-7 -95 15 -52 Q14 -10 -31 3Z',edge,'#4074a8',2)
 shape(g,'M-8 22 Q41 3 55 -68 M51 -54 Q80 -36 106 -54 M47 -57 Q24 -65 13 -107','#a6fcff91',null,2)
 g.restore()
 const color=g.createLinearGradient(0,-106,0,111);color.addColorStop(0,'#a3fff1');color.addColorStop(.2,'#449fc1');color.addColorStop(.6,'#314e9b');color.addColorStop(1,'#161d64')
 const body=shape(g,'M-272 -3C-276 -87 -169 -126 -52 -94 C42 -69 114 -9 215 -36 Q184 35 42 44 C-63 154 -252 118 -272 -3Z',edge,color,2.2)
 g.save();g.clip(body)
 for(let i=0;i<240;i++){const u=sin(i*823.91)*244-40,v=cos(i*87.19)*95;dot(g,u,v,.4+i%4*.49,'#befbff99')}
 for(let i=0;i<7;i++)shape(g,'M-275 '+(22+i*5)+' Q-152 '+(168+i*6)+' 49 '+(31+i*6),'#ccfaff80',null,2)
 shape(g,'M-169 -54 L-95 -75 -42 -29 38 -28 86 0 138 -6','#cbffff87',null,1.4)
 for(const [u,v] of [[-169,-54],[-95,-75],[-42,-29],[38,-28],[86,0],[138,-6]])spark(g,u,v,8+sin(t+u)*3,'#fff6ce')
 g.restore()
 shape(g,'M-264 24 Q-230 54 -174 29','#80e8ff',null,4)
 if(awake){dot(g,-166,10,11,'#0f1c4a');dot(g,-162,6,4,'white')}
 else shape(g,'M-180 8q14 17 29 0','#122648',null,5)
 wash(g,-180,33,27,'#ff9fbac9')
 shape(g,'M-78 32 C-35 67 3 '+(128+s)+' 106 '+(121+s)+' Q83 72 18 40',edge,'#3269ad',2)
 shape(g,'M-54 48 Q9 100 87 '+(113+s),'#74c2d8',null,2)
 g.save();g.translate(-77,-92);g.rotate(-.14)
 shape(g,'M-34 -28H34V14H-34Z M-34 -28L0 -4 34 -28','#a87548','#fff3cf',2);dot(g,0,-4,7,'#d24943');g.restore()
 for(let i=0;i<14;i++){const f=(t*.22+i*.16)%1;g.globalAlpha=1-f;spark(g,-188+f*(i%2?1:-1)*(30+i*4),-96-89*f,3+i%5,'#aefcff')}
 g.restore()
}
function sky(g,W,H){
 const bg=g.createLinearGradient(0,0,0,H)
 ;['#060d29','#112755','#286092','#cb9aa7'].forEach((c,i)=>bg.addColorStop(i/3,c))
 g.fillStyle=bg;g.fillRect(0,0,W,H)
 for(let j=0;j<2;j++)for(let x=0;x<W;x+=3){
  const a=x/W,h=(.33+.12*sin(a*6+j)+j*.23)*H,k=H*(.19+.09*sin(17*a)+.024*sin(220*a))
  let gr=g.createLinearGradient(0,h-k,0,h+H*.06)
  gr.addColorStop(0,'#71c4ff00');gr.addColorStop(.8,j?'#a19bff50':'#5bffd689');gr.addColorStop(1,'#78eeff00')
  g.fillStyle=gr;g.fillRect(x,h-k,3,k+H*.06)
 }
 for(let i=1;i<420;i++)dot(g,(i*.61803%1)*W,(.5+.5*sin(i*i))*H,.4+i%4*.22,'#eafaff98')
 for(let j=0;j<3;j++){
  g.fillStyle=['#3f567f','#243865','#101f41'][j];g.beginPath();g.moveTo(0,H)
  for(let i=0;i<=110;i++){const x=i/110;g.lineTo(x*W,H*(.80+j*.067+.043*sin(x*9+j)+.015*cos(x*30)+.004*sin(i*1.43)))}
  g.lineTo(W,H);g.fill()
 }
 g.fillStyle='#0c1d39';g.fillRect(0,H*.947,W,H*.06)
 for(let i=0;i<90;i++){
  let x=i*W/89,y=H*(.95+.026*sin(i*.34)),a=Math.min(H/72,W/48)*(.45+.63*(.5+.5*cos(i*7.232)))
  g.fillStyle='#0a1832';g.fillRect(x-a*.13,y-a,a*.26,H)
  for(let b=0;b<4;b++){
   const w=a*(.55+.33*b),u=y-4.5*a+b*a
   g.beginPath();g.moveTo(x-w,u+2.6*a);g.lineTo(x,u);g.lineTo(x+w,u+2.6*a);g.fill()
  }
  if(i%5===0){dot(g,x,y,2,'#ffdfa0');wash(g,x,y,14,'#ffbc5b88')}
 }
}
const make=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const base=[[.5,.08],[.63,.36],[.94,.42],[.71,.63],[.77,.94],[.5,.78],[.23,.94],[.29,.63],[.06,.42],[.37,.36],[.5,.08]]
const key='star.courier.1'
export function courier(show,play){
 let saved=[],times=0
 try{let data=JSON.parse(localStorage.getItem(key));if(data?.pet?.length&&data.pet.every(a=>inks[a.c]&&Array.isArray(a.p))){saved=data.pet;times=data.n||1}}catch{}
 const gate=document.createElement('button')
 gate.id='little';gate.innerHTML='<canvas width="320" height="250"></canvas><span></span>';document.body.appendChild(gate)
 const title=()=>gate.lastChild.textContent=saved.length?'再去送信':'画一只小邮差'
 title()
 const mini=gate.firstChild,mg=mini.getContext('2d'),seed=normalize([{p:base,c:0}])
 let last=0
 function loop(t){
  requestAnimationFrame(loop)
  if(t-last<60||!gate.offsetWidth||pick('#modal').open||document.hidden)return
  last=t;mg.clearRect(0,0,320,250);friend(mg,160,123+sin(t*.002)*11,103,reduce?2:t*.001,saved.length?saved:seed,.07*sin(t*.002))
 }
 requestAnimationFrame(loop)
 function enter(){
  let mode='draw',lines=[],color=0,W,H,D,pad,px,py,skyLayer,pet=[],start=performance.now(),last=start,down=false,frame,dead=false
  let x=.21,y=.64,tx=x,ty=y,found=[],dust=[],auto=false,hold=0,queue=[],points=0
  const spots=[[.20,.37],[.78,.54],[.50,.72]]
  show(`<section id="flight"><canvas id="heavens"></canvas><div class="skyTop"><small>星 星 邮 局　✦　云 端 航 线</small><h2></h2><span aria-live="polite"></span></div><div class="skyFoot"></div></section>`,false,()=>{dead=true;cancelAnimationFrame(frame);removeEventListener('resize',resize);removeEventListener('keydown',keys)})
  const canvas=pick('#heavens'),g=canvas.getContext('2d'),foot=pick('.skyFoot'),hint=pick('.skyTop span'),headline=pick('.skyTop h2')
  function resize(){
   W=canvas.clientWidth;H=canvas.clientHeight;D=Math.min(devicePixelRatio,2,2160/Math.max(W,H))
   canvas.width=W*D;canvas.height=H*D;g.setTransform(D,0,0,D,0,0)
   pad=Math.min(W*.81,H*.46,460);px=(W-pad)/2;py=(H-pad)*.46
   skyLayer=make(W,H);sky(skyLayer.getContext('2d'),W,H)
  }
  addEventListener('resize',resize);resize()
  function reset(){
   mode='draw';lines=[];points=0;color=0;down=false;queue=[]
   headline.textContent='画一只小邮差';hint.textContent='在星框里随手画，点一下也可以！'
   foot.innerHTML='<div class="palette">'+inks.map((c,i)=>'<button aria-label="'+['金色','薄荷绿','莓果粉','紫色','雪白'][i]+'" style="--ink:'+c+'" aria-pressed="'+(i===0)+'"></button>').join('')+'</div><div class="skyTools"><button id="undo">撤一笔</button><button id="magic" class="hot">变活啦！</button><button id="lucky">帮我画</button></div>'+(saved.length?'<button id="oldpet">带上次的小邮差出发 ›</button>':'')
   foot.querySelectorAll('.palette button').forEach((b,i)=>b.onclick=()=>{foot.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');color=i;b.setAttribute('aria-pressed','true')})
   pick('#undo').onclick=()=>{points-=lines.pop()?.p.length||0}
   pick('#lucky').onclick=()=>{lines=[{p:base,c:color}];points=base.length}
   pick('#magic').onclick=()=>launch(lines.length?normalize(lines):normalize([{p:base,c:color}]))
   if(pick('#oldpet'))pick('#oldpet').onclick=()=>launch(saved)
  }
  function launch(p){
   pet=p;found=[];dust=[];auto=false;queue=[];hold=0;start=performance.now();mode='fly';x=tx=.5;y=ty=.49;down=false
   headline.textContent='给小鲸鱼送一封信';hint.textContent='点亮三颗星，叫醒睡着的鲸鱼'
   foot.innerHTML='<div id="tally" aria-live="polite">✧　✧　✧</div><div class="skyTools"><button id="redo">重新画</button><button id="assist" class="hot">帮我飞</button></div>'
   pick('#redo').onclick=reset;pick('#assist').onclick=()=>{auto=!auto;queue=[];pick('#assist').textContent=auto?'我来飞':'帮我飞'}
   burst(x,y);play('wing')
  }
  function burst(a,b){
   for(let i=0;i<35;i++){let dir=i*tau/35,v=40+Math.random()*130;dust.push({x:a*W,y:b*H,vx:v*sin(dir),vy:v*cos(dir),life:1,c:inks[i%5]})}
  }
  function input(e,first){
   const r=canvas.getBoundingClientRect(),a=e.clientX-r.left,b=e.clientY-r.top
   if(mode==='draw'){
    if(points>=5000||lines.length>=150&&first){hint.textContent='星星装满了，试试「变活啦！」';return}
    let u=(a-px)/pad,v=(b-py)/pad
    if(first){if(u<0||v<0||u>1||v>1){down=false;return}lines.push({c:color,p:[]})}
    const path=lines.at(-1)?.p;if(!path)return
    u=Math.max(0,Math.min(1,u));v=Math.max(0,Math.min(1,v))
    const prev=path.at(-1);if(prev&&Math.hypot(prev[0]-u,prev[1]-v)<.005)return
    path.push([u,v]);points++
   }else if(mode==='fly'){
    auto=false;pick('#assist').textContent='帮我飞'
    const near=spots.findIndex(([u,v],i)=>!found.includes(i)&&Math.hypot(u*W-a,v*H-b)<Math.max(42,Math.min(W,H)*.075))
    if(near>=0){
     if(!queue.includes(near))queue.push(near)
     return
    }
    if(first)queue=[]
    tx=Math.max(.07,Math.min(.93,a/W));ty=Math.max(.19,Math.min(.83,b/H))
   }
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);down=e.pointerId;input(e,true)}
  canvas.onpointermove=e=>{if(down===e.pointerId)input(e,false)}
  canvas.onlostpointercapture=()=>down=false
  function keys(e){
   if(e.target.type==='range'||mode!=='fly'||!e.key.startsWith('Arrow'))return
   e.preventDefault();auto=false;queue=[];pick('#assist').textContent='帮我飞'
   tx=Math.min(.93,Math.max(.07,tx+(e.key==='ArrowRight'?.05:e.key==='ArrowLeft'?-.05:0)))
   ty=Math.min(.83,Math.max(.19,ty+(e.key==='ArrowDown'?.04:e.key==='ArrowUp'?-.04:0)))
  }
  addEventListener('keydown',keys)
  function end(){
   award(2);mode='end';times++;saved=pet;title()
   let stored=false
   try{localStorage.setItem(key,JSON.stringify({pet,n:times}));stored=true}catch{}
   headline.textContent='鲸鱼回信啦！';const tint=['金色','薄荷绿','莓果粉','紫色','雪白'][pet[0].c]
   const verse=pet.length===1&&pet[0].p.length===1?'你点的那颗小星星，刚好落在我的鼻尖上。':new Set(pet.map(l=>l.c)).size>1?'你把彩虹折进了信里，我一拆开，天就亮了。':'我把你画的'+tint+'光，缝在了尾巴上。'
   hint.textContent=times%2?verse:'我认得这道'+tint+'的光。来，坐到我背上！'
   foot.innerHTML='<small>'+(stored?'小邮差会在雪村等你':'本次漫游有小邮差陪你')+'　·　第 '+times+' 趟飞行</small><div class="skyTools"><button id="replay">再画一只</button><button id="portrait" class="hot">保存合影</button><button id="land">回雪村</button></div>'
   pick('#replay').onclick=reset;pick('#land').onclick=()=>pick('#modal').close()
   pick('#portrait').onclick=()=>{
    let c=make(1080,1350),b=c.getContext('2d');sky(b,1080,1350)
    whale(b,540,565,970,1,true);friend(b,511,366,106,1,pet)
    for(let j=0;j<32;j++)spark(b,50+(j*.618%1)*980,690+Math.abs(sin(j*7))*110,3+j%9,inks[j%5])
    b.textAlign='center';b.fillStyle='#fff1cd';b.font='bold 56px serif';b.fillText('我和鲸鱼邮差',540,170)
    b.font='36px serif';b.fillText(hint.textContent,540,925,960)
    b.font='30px serif';b.fillText('星 星 邮 局　 ✦　 第 '+times+' 趟 飞 行',540,1100)
    const sheet=document.createElement('div');sheet.id='printSky';sheet.innerHTML='<img alt="我的小邮差和鲸鱼"><span>可长按图片保存</span><div class="skyTools"><button>返回</button><a class="hot" download="我和鲸鱼邮差.png">下载合影</a></div>';pick('#flight').append(sheet)
    sheet.querySelector('img').src=sheet.querySelector('a').href=c.toDataURL();sheet.querySelector('button').onclick=()=>sheet.remove()
   }
   play('seal')
  }
  function tick(now){
   if(dead||!canvas.isConnected)return
   const dt=Math.min(.09,(now-last)/1000),time=now/1000,t=reduce?1:time,R=Math.min(W,H)
   last=now;g.drawImage(skyLayer,0,0,W,H)
   for(let i=1;i<=55;i++)spark(g,W*((i*.618)%1),H*(.53+.46*cos(i*i)),2+2*sin(t*1.7+i),'#c4ffff')
   if(mode==='draw'){
    g.save();g.translate(px,py);g.fillStyle='#061730af';g.strokeStyle='#ffefbeaf';g.lineWidth=1.8;g.setLineDash([4,7]);g.beginPath();g.roundRect(0,0,pad,pad,32);g.fill();g.stroke();g.setLineDash([])
    if(!lines.length){
     g.lineWidth=2;g.strokeStyle='#b1e4ff54';g.beginPath()
     base.forEach(([a,b])=>g.lineTo(pad*(.16+.68*a),pad*(.16+.68*b)));g.stroke()
     base.forEach(([a,b],i)=>spark(g,pad*(.16+.68*a),pad*(.16+.68*b),6+sin(i+t)*3,'#ffdf95'))
    }
    g.shadowColor=inks[color];g.shadowBlur=10;trace(g,lines,pad,Math.max(10,pad*.042));g.restore()
    if(W>H*1.05)whale(g,px*.5,H*.6,px*.91,t,false)
   }else{
    const size=Math.min(W*.86,H*.78),wh=mode==='end'||mode==='meet'
    const age=(now-start)/1000
    let mix=wh?Math.min(1,age/1.25):0
    const wy=H*(.30+mix*.25)+sin(t)*7,wx=W*.5
    whale(g,wx,wy,size*(.61+mix*.39),t,wh)
    if(wh){
     for(let n=0;n<22;n++){
      let a=(n*.037+t*.1)%1
      spark(g,wx+size*(.4+.62*a),wy-size*(.09+.13*sin(a*6+t)+a*.12),size*.014*(1-a),inks[pet[n%pet.length].c])
     }
    }
    if(mode==='fly'){
     queue=queue.filter(i=>!found.includes(i))
     if(queue.length){[tx,ty]=spots[queue[0]]}
     if(auto&&now>hold){[tx,ty]=spots.find((_,i)=>!found.includes(i))}
     spots.forEach(([a,b],i)=>{
      if(found.includes(i))return
      const h=(queue.includes(i)?23:17)+2*sin(t*4+i)
      wash(g,a*W,b*H,55,'#ffb433b8');spark(g,a*W,b*H,h*1.4,'#ffcf54');spark(g,a*W,b*H,h*.75,'#fffbea')
      g.beginPath();g.arc(a*W,b*H,27,0,tau);g.lineWidth=1;g.strokeStyle='#fff7c9aa';g.stroke()
      if(Math.hypot((a-x)*W,(b-y)*H)<Math.max(35,R*.07)){
       found.push(i);burst(a,b);play('jingle',[a-.5,.34,1.18,.05,.4]);hold=now+420
       pick('#tally').textContent='✦　'.repeat(found.length)+'✧　'.repeat(3-found.length)
       hint.textContent=['捡到第一颗！再找两颗。','还有一颗，鲸鱼就醒啦！','信送到了！'][found.length-1]
      }
     })
     if(found.length===3){mode='meet';start=now;foot.innerHTML='';headline.textContent='鲸鱼醒了！';burst(.5,.42)}
    }else{
     tx=.50;ty=(wy-size*.20)/H
     if(mode==='meet'&&age>1.4)end()
    }
    const dx=tx-x,dy=ty-y,dist=Math.hypot(dx*W,dy*H),k=Math.min(1,dt*5,dt*(R*1.1+100)/Math.max(1,dist))
    play('sky',{v:wh?0:Math.min(1,dist*k/(R*Math.max(.001,dt))),turn:Math.max(-1,Math.min(1,dx*3))})
    x+=dx*k;y+=dy*k
    if(dist>4&&!reduce)dust.push({x:x*W,y:y*H,vx:Math.random()*26-13,vy:25,life:.72,c:inks[Math.floor(Math.random()*5)]})
    for(let p of dust){p.life-=dt*1.1;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*75;if(p.life>0)spark(g,p.x,p.y,p.life*7,p.c)}
    dust=dust.filter(p=>p.life>0)
    const r=Math.min(R*.105,66)*(mode==='fly'&&!reduce?1+.58*Math.exp(-age*4):1)
    friend(g,x*W,y*H+sin(t*3)*4,r,t,pet,Math.max(-.32,Math.min(.32,dx*2)))
    if(!wh){g.save();g.translate(x*W,y*H+r*.82);shape(g,'M-14 -7H14V10H-14Z M-14 -7L0 3 14 -7','#c8814a','#fff0c2',1.4);dot(g,0,2,3,'#c92a48');g.restore()}
   }
   frame=requestAnimationFrame(tick)
  }
  reset();tick(start)
 }
 gate.onclick=enter
 return {enter,photo(c){
  if(saved.length)friend(c.getContext('2d'),c.width*.19,c.height*.24,Math.min(c.width,c.height)*.092,1,saved)
 }}
}
export {sky,friend,spark,wash,dot,shape}
