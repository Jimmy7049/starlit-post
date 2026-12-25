import * as T from './three.js';
import {engine} from './engine.js?v=19';
import {walker,clamp,mix,delta} from './walk.js';
import {arms} from './arms.js';
const $=id=>document.getElementById(id),rand=Math.random,tau=Math.PI*2;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas=$('air'),ctx=canvas.getContext('2d');
const view=await engine($('scene')),hands=arms($('gloves'),view.knit),walk=walker(view.blocks),p=walk.p;
const camera=new T.PerspectiveCamera(53.130102,1,.05,70),projected=new T.Vector3();
const group=new T.Group(),mat=new T.Matrix4();
let width,height,dpr,turn=0,puff=0,spread=0;
let scene='home',last=0,poses=null,poseTime=-1000,opening=0,manual='',step=0;
const project=(x,y,z)=>projected.set(x,y,z).applyMatrix4(mat);
function resize(){
 width=innerWidth;height=innerHeight;
 dpr=Math.min(devicePixelRatio,1.8,2400/width);
 canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 camera.aspect=width/height;camera.updateProjectionMatrix();
}
resize();addEventListener('resize',resize);
function sprite(color,sharp=false){
 const c=document.createElement('canvas');c.width=c.height=64;
 const a=c.getContext('2d'),g=a.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'#ffffff');g.addColorStop(sharp?.30:.11,color);g.addColorStop(sharp?.48:.32,color+'69');g.addColorStop(1,color+'00');
 a.fillStyle=g;a.fillRect(0,0,64,64);return c;
}
const snow=sprite('#eff8ff',true),gold=sprite('#ffbf4d'),ice=sprite('#b9efff'),red=sprite('#ff4932'),mint=sprite('#49ffda');
const flakes=Array.from({length:490},()=>[rand()*29-14.5,rand()*13-6.5,rand()*10,.21+rand()*.45,rand()*tau,.4+rand()*.6]);
const samples=Array.from({length:4450},(_,i)=>{
 const u=rand(),a=rand()*tau,ring=i%5===0,r=(.11+2.42*u)*(ring?1.04:(.73+.26*rand())*(.82+.17*((u*9)%1))),theta=ring?u*tau*5:a;
 const v=rand()*2-1,r2=2.2+rand()*2.4;
 return [Math.cos(theta)*r,3.05-u*5.75,Math.sin(theta)*r,
 Math.cos(a)*Math.sqrt(1-v*v)*r2,v*r2*.8,Math.sin(a)*Math.sqrt(1-v*v)*r2,
 ring?gold:i%23===0?red:i%9===0?gold:i%4===0?mint:ice,rand()*5+2+(i%23===0?10:0),rand()*tau]
});
function halo(tex,x,y,r,alpha){
 if(x<-r||x>width+r||y<-r||y>height+r||alpha<=0)return;
 ctx.globalAlpha=Math.min(1,alpha);ctx.drawImage(tex,x-r,y-r,2*r,2*r)
}
function sparkle(x,y,r,alpha){
 halo(gold,x,y,r*2,alpha*.5);
 ctx.globalAlpha=clamp(alpha);ctx.fillStyle='#fff6ce';ctx.beginPath();
 for(let i=0;i<8;i++){const a=i*tau/8,b=i%2?.16:1;ctx.lineTo(x+Math.cos(a)*r*b,y+Math.sin(a)*r*b*1.4)}
 ctx.closePath();ctx.fill()
}
function tree(t,dt){
 puff=mix(puff,spread,1-Math.exp(-dt*3.5));
 group.rotation.y=turn+t*.24;group.updateMatrixWorld();
 const factor=Math.min(.9,width/height*1.42);
 group.scale.setScalar(factor);group.position.y=.49;group.updateMatrixWorld();
 mat.multiply(group.matrixWorld);
 for(const [x,y,z,bx,by,bz,tex,r,phase] of samples){
  const p=project(mix(x,bx,puff),mix(y,by,puff)+.025*Math.sin(t*2+phase),mix(z,bz,puff));
  const k=height/900*factor*clamp(1+z*.17,.42,2);
  halo(tex,(p.x+1)*width*.5,(1-p.y)*height*.5,r*k*(.78-y*.064),.69+.25*Math.sin(phase+t*2))
 }
 const top=project(0,3.18,0);
 sparkle((top.x+1)*width/2,(1-top.y)*height/2,25*height/850*factor,(1-puff)*(.94+.06*Math.sin(t*2)));
}
function notify(name){window.dispatchEvent(new Event(name))}
const state={warm:0,roast:-1};
function zone(){
 if(p.z>=0)return walk.gate?'gate':'snow';
 if(Math.hypot(p.x+2.49,p.z+5.77)<1.61&&Math.abs(delta(p.yaw,Math.atan2(p.x+2.49,p.z+7.88)))<.71)return 'hearth';
 if(Math.hypot(p.x-2.36,p.z+5.2)<1.59&&Math.abs(delta(p.yaw,Math.atan2(p.x-2.37,p.z+7.78)))<.77)return 'santa';
 return 'room'
}
let origin=.69;
let bothSince=0,bothLocked=false;
function frame(now){
 requestAnimationFrame(frame);
 if($('flight')||$('park')){last=now;return}
 if(now-last<1000/(reduced?30:61))return;
 const dt=Math.min(.15,(now-last)/1000);last=now;
 const t=now*.001,modal=$('modal').open;
 if(now-poseTime>480)poses=null;

 const r=poses?.right,driving=r?.sign==='fist'&&!state.warm&&state.roast<0;
 if(scene==='home'){
  if(!modal&&!opening){
   const drift=driving?(r.local ? .5 : origin)-r.x:0;
   const turnRate=Math.sign(drift)*clamp((Math.abs(drift)-.095)*5);
   const back=driving&&r.y>.76;
   walk.setHand(driving?(back?-.68:walk.gate?0:1):0,turnRate);
   const before=walk.walking,X=p.x,Z=p.z;walk.update(dt);
   if(p.sled)state.sound?.('sled',{v:Math.hypot(X-p.x,Z-p.z)/Math.max(.001,dt),turn:walk.lean});
   const area=zone();
   if(before!==walk.walking||area!==manual){manual=area;notify('position')}
   const palms=poses?.left?.sign==='open'&&r?.sign==='open';
   if(!palms||area!=='hearth'){bothSince=0;bothLocked=false}
   else if(!bothSince)bothSince=now;
   else if(!walk.walking&&!bothLocked&&now-bothSince>380){bothLocked=true;notify('palms')}
   if(walk.speed>.15||Math.abs(p.yaw)>.1){
    document.body.classList.add('exploring');
    if(walk.phase>step){step=walk.phase+Math.PI*(walk.walking&&p.z>1?1.55:1.17)*(.91+Math.random()*.18);notify('footfall')}
   }
  }
  let reach=0;
  if(opening){
   const k=clamp((now-opening)/(reduced?800:2600)),q=clamp((k-.13)/.34),u=clamp((k-.43)/.57);
   const follow=1-Math.exp(-dt*12);
   p.yaw+=delta(p.yaw,0)*follow;p.pitch=mix(p.pitch,-.07,follow);
   p.x=mix(p.x,0,follow);p.z=k<.43?mix(p.z,1.49,follow):1.49-3.40*u*u*(3-2*u);
   p.y=mix(p.y,2.02,follow);
   reach=Math.sin(Math.min(1,k*1.85)*Math.PI);
   p.angle=q*q*(3-2*q)*1.54;
   if(k>=1){opening=0;notify('entered')}
  }
  const light=hands.draw(dt,t,poses,walk,reach,state);
  view.draw(p,reduced?t*.21:t,light,walk.pathPoints,walk);
  return
 }
 ctx.clearRect(0,0,width,height);
 ctx.globalCompositeOperation='lighter';
 {
  camera.position.set(0,0,10);camera.updateMatrixWorld();mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  tree(reduced?t*.14:t,dt)
 }
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
}
requestAnimationFrame(frame);
export const world={
 walk,
 center(){if(!poses?.right)return false;origin=poses.right.x;return true},
 state,ride:view.ride,capture:view.capture,
 snapshot(){
  const out=view.snapshot();
  if(scene==='tree'){
   const g=out.getContext('2d');g.fillStyle='#03102bf5';g.fillRect(0,0,out.width,out.height);
   g.drawImage(canvas,0,0,out.width,out.height)
  }
  return out
 },
 get area(){return zone()},
 get gate(){return walk.gate},
 pick:(x,y)=>view.pick(x,y),
 pan(dx,dy){if(scene==='tree')turn+=dx*4;else if(!opening){walk.look(dx*2.75,dy*1.65);document.body.classList.add('exploring')}},
 disperse(v){spread=v?1:0},
 track(value){
  poses=value;poseTime=performance.now();
  if(value?.right&&scene==='tree')turn=(value.right.x-.5)*4
 },
 open(){walk.stop();opening=performance.now()},
 set(value){
  walk.stop();scene=value;spread=puff=opening=0;
  hands.clear();ctx.clearRect(0,0,width,height)
 }
};
