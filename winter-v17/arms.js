import {skin} from './shop.js'
import {clamp,mix,delta} from './walk.js';
const tau=Math.PI*2;
export function arms(canvas,knit){
 const c=canvas.getContext('2d');
 const texture=c.createPattern(knit,'repeat');
 texture.setTransform(new DOMMatrix().scale(.124));
 let w,h,unit,swing=0,velocity=0,prior=.17;
 const slots=['left','right'].map((_,i)=>({x:i?.846:.154,y:i?.766:.714,angle:0,size:1,tilt:0,thumb:1,spread:.6,fingers:[1,1,1,1]}));
 function resize(){
  w=innerWidth;h=innerHeight;unit=Math.min(h/865,w/(w<h?868:1140));
  const d=Math.min(devicePixelRatio,1.6);canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0)
 }
 resize();window.addEventListener('resize',resize);
 function path(cmd,fill,stroke,l=1){
  const p=new Path2D(cmd);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.stroke(p)}
 }
 function grad(x,x2,...colors){
  const g=c.createLinearGradient(x,0,x2,0);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
 }
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 function lantern(x,y,size,angle){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
  const g=c.createRadialGradient(0,111,6,0,111,136);g.addColorStop(0,'#fff3a9');g.addColorStop(.28,'#ffab3677');g.addColorStop(1,'#ff8d0400');
  circle(0,111,136,g);
  path('M-29 64 C-54 -17 55 -24 29 64',null,'#32212a',7);
  path('M-29 64 C-54 -17 55 -24 29 64',null,'#e3a253',2);
  const metal=grad(-45,45,'#231521','#884224','#ffc368','#7a3b20','#20141c');
  path('M-47 74 L-20 53 L-16 43 H16 L20 53 L47 74 V81 H-47Z M-40 154 H40 L47 168 H-47Z',metal,'#311b1b',3);
  path('M-38 81H38L30 155H-30Z',grad(-40,40,'#ff831b','#fff8a6','#fffde3','#fff196','#f27f18'),'#583018',4);
  path('M-17 81L-14 154 M17 81L14 154 M-39 81L-31 155 M39 81L31 155',null,'#573017',5);
  path('M-40 75H40 M-39 160H39 M-11 47H11',null,'#ffcf83',3);
  c.globalCompositeOperation='lighter';c.globalAlpha=.45;circle(0,113,100,g);c.restore()
 }
 function cuff(){
  c.fillStyle=grad(-52,52,'#29111e',skin[3],skin[2],skin[3]);
  c.fillRect(-49,28,98,47);c.fillStyle='#ffedce';
  for(const j of [29,34,66,71])c.fillRect(-49,j,98,2.4);
  for(let k=-4;k<=4;k++)path('M'+(k*11)+' 40 l7 11 -7 11 -7 -11 Z',null,'#ffebc6',1.6)
 }
 function glove(o,index,push){
  const s=index?1:-1,scale=unit*o.size,x=o.x*w,y=o.y*h;
  const elbowX=w*(index?1.14:-.14),elbowY=w<h?y+205*scale:h+90*scale;
  c.save();c.translate(x,y);
  c.rotate(Math.atan2(x-elbowX,elbowY-y));
  c.scale(scale,scale);
  let length=Math.hypot(x-elbowX,y-elbowY)/scale;
  path('M-46 20L-83 '+length+' H83 L46 20Z',grad(-73,74,'#111425','#22304b','#324365','#18233a','#0d1223'));
  for(let j=0;j<4;j++)path('M-53 '+(67+j*14)+' q51 8 106 0',null,'#0f192c88',3);
  cuff();c.restore();
  c.save();c.translate(x,y);c.rotate(o.angle);c.scale(-s*scale*(1-.23*Math.abs(o.tilt)),scale);
  c.lineJoin='round';c.lineCap='round';
  const wool=grad(-46,51,skin[3],skin[2],skin[2],skin[3],skin[3]);
  for(let j=0;j<4;j++){
   c.save();c.translate(30-j*20,-29+Math.abs(1-j)*4);
   const v=o.fingers[j],len=([53,63,57,44][j])*(.26+.74*v);
   c.rotate((1.3-j)*(.095+.124*o.spread)*v);
   const f=grad(-12,12,skin[3],skin[2],skin[4],skin[3]);
   path('M-12 10V'+(-len)+'a12 12 0 0 1 24 0V10Z',f,skin[3],1.1);
   for(let k=6;k<len-3;k+=5)path('M-10 '+(-k)+' q10 4 20 0',null,'#f47a603f',1);
   c.restore()
  }
  path('M-44 0 Q-48 -35 -33 -37 L32 -40 Q47 -39 45 -13 L43 26 Q27 47 -38 34Z',wool);
  c.save();c.translate(35,7);c.rotate(.32+.63*o.thumb);
  path('M-12 11Q-17 -10 -12 -39C-9 -58 12 -56 14 -40L14 -14Q13 5 -12 11',grad(-14,14,skin[2],skin[4],skin[3]));c.restore();
  c.save();c.translate(-2,0);c.strokeStyle='#ffedcd';c.lineWidth=2.75;
  for(let j=0;j<6;j++){c.rotate(tau/6);c.stroke(new Path2D('M0 0V24 M-6 17L0 11L6 17 M-4 22L0 18L4 22'))}c.restore();
  for(let j=-35;j<40;j+=5)path('M'+j+' -30l2 57',null,'#ffbba41b',1.2);
  c.restore()
 }
 function candy(o,q,t){
  const x=.5*w,y=(.46+.013*Math.cos(t*3))*h,r=unit*37;
  c.save();c.lineCap='round';
  for(let i=0;i<2;i++){
   c.beginPath();c.moveTo(o.x*w,o.y*h-i*2);c.lineTo(x,y-i*2);
   c.strokeStyle=i?'#efb864':'#61290d';c.lineWidth=unit*(i?4:10);c.stroke()
  }
  c.translate(x,y);c.rotate(-.9+.09*Math.sin(t*3));c.scale(r,r);
  const caramel=q<.65?'hsl(35 89% '+(97-57*q)+'%)':q<.89?'#dc8834':'#623618';
  const g=grad(-1,1,caramel,q>.89?'#a05928':'#fff4d8',caramel);
  c.fillStyle=g;c.shadowColor='#ffbc4c';c.shadowBlur=13;
  c.beginPath();c.roundRect(-.81,-.91,1.62,1.82,.33);c.fill();
  c.fillStyle=q>.89?'#875234':'#ffdfab';c.beginPath();c.ellipse(0,-.69,.76,.26,0,0,tau);c.fill();c.restore()
 }
 function draw(dt,t,poses,walk,push,state){
  const indoors=walk.p.z<0,heat=state.warm,cook=state.roast>=0;

  c.clearRect(0,0,w,h);
  if(!heat&&!cook&&push<.01&&!poses?.left&&!poses?.right)return [25,25];
  const k=1-Math.exp(-dt*16),phase=walk.phase,v=walk.speed;
  const portrait=w<h;
  for(let i=0;i<2;i++){
   const hand=poses?.[i?'right':'left'],o=slots[i],sign=i?1:-1;
   let targetX=hand?clamp(hand.x,.075,.925):(i?.875:(portrait?.215:.111))+.011*Math.sin(phase)*v;
   let targetY=hand?clamp(hand.y+.035,.17,i?.82:.73):(i?.808:.74)-(portrait?(i?.075:.153):0)+.006*Math.sin(t*1.67+i)+sign*.02*v*Math.sin(phase);
   if(indoors){
    if(!hand){
     targetX=.5+sign*(heat?.164:.364);targetY=(heat?.614:.816)+Math.sin(t*2+i)*.009
    }else if(heat){
     targetX=mix(targetX,.5+.16*sign,.37);targetY=mix(targetY,.60,.32)
    }
    if(cook&&i){targetX=.72;targetY=.71}
   }
   const reach=i?push:0;
   o.x=mix(o.x,mix(targetX,.584,reach),k);
   o.y=mix(o.y,mix(targetY,.537,reach),k);
   const angle=hand?clamp(hand.angle,-1.45,1.45):-sign*(heat?.21:indoors?.44:i?.41:.86);
   o.angle+=delta(o.angle,mix(angle,-.15,reach))*k;
   o.size=mix(o.size,(hand?clamp(hand.width*6.9,.75,1.38):1.02)*(1-reach*.17),k);
   o.tilt=mix(o.tilt,hand?.tilt||0,k);o.thumb=mix(o.thumb,hand?.thumb??.88,k);o.spread=mix(o.spread,hand?.separation??.65,k);
   for(let j=0;j<4;j++)o.fingers[j]=mix(o.fingers[j],mix(cook&&i?.05:hand?.fingers[j]??(heat?1:indoors?.59:i?.96:.1),1,reach),k)
  }
  const left=slots[0];
  dt=Math.min(.05,dt);velocity+=(-swing*35-velocity*6+v*Math.sin(phase)*10)*dt+clamp((left.x-prior)*21,-1,1);
  swing=clamp(swing+velocity*dt,-.6,.6);prior=left.x;
  if(cook)candy(slots[1],state.roast,t);
  if(!indoors)lantern(left.x*w+Math.sin(left.angle)*31*unit,left.y*h-18*unit,unit*left.size*.93,swing);
  glove(left,0,push);glove(slots[1],1,push);
  c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=.36;c.fillStyle=texture;
  for(let i=0;i<2;i++){

   const slot=slots[i];
   c.save();c.translate(slot.x*w,slot.y*h);c.rotate(slot.angle);c.scale(unit*slot.size,unit*slot.size);
   c.fillRect(-65,-108,130,133);c.restore()
  }
  c.restore();
  if(heat){
   c.save();c.globalCompositeOperation='source-atop';
   for(const o of slots){
    const x=o.x*w,y=o.y*h-70*unit;
    const g=c.createRadialGradient(x,y,1,x,y,200*unit);
    g.addColorStop(0,'#ffba38a0');g.addColorStop(1,'#ff580000');
    c.fillStyle=g;c.globalAlpha=(.7+.25*Math.sin(t*9))*heat;c.fillRect(0,0,w,h)
   }
   c.restore()
  }
  if(indoors)return [25,25];
  // Illuminate the snow under the tracked lantern in world coordinates.
  const a=walk.p.yaw,dx=Math.round((left.x-.5)*6*24)/24,dz=-Math.round((2.85-2.15*left.y)*24)/24;
  return [dx*Math.cos(a)+dz*Math.sin(a),dz*Math.cos(a)-dx*Math.sin(a)]
 }
 return {draw,clear(){c.clearRect(0,0,w,h)}}
}
