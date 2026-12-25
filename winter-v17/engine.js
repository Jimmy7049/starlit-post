import {drawTeam} from './sled.js';
import {decor,bloom} from './atmosphere.js';
import {fire} from './fire.js';
import {gpu} from './gpu.js?v=20';
import {PerspectiveCamera} from './three.js';
import {materials,rng} from './textures.js?v=19';
import {village} from './village.js?v=19';
const rand=rng(391),tau=Math.PI*2;
function sprite(hex){
 const s=document.createElement('canvas');s.width=s.height=96;
 const c=s.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,'#fffbce');g.addColorStop(.09,hex+'dd');g.addColorStop(.2,hex+'65');g.addColorStop(.43,hex+'20');g.addColorStop(1,hex+'00');c.fillStyle=g;c.fillRect(0,0,96,96);return s
}
export async function engine(screen){
 const assets=await decor();
 const veil=bloom();
 const loading=document.getElementById('loading');
 if(loading)loading.textContent='正在布置木屋…';
 await new Promise(r=>setTimeout(r,0));
 const mesh=village(),ctx=screen.getContext('2d'),skyMap=assets.horizon;
 const background=document.createElement('canvas');background.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';screen.before(background);
 const skyCtx=background.getContext('2d',{alpha:false});let orientation='';
 const colors=[sprite('#ff942e'),sprite('#ff481d'),sprite('#ff9021'),sprite('#d6f6ff')];
 const cam=new PerspectiveCamera(58,1,.085,345);
 function stream(data){
  const n=data.length*4,addr=lib.alloc(n);
  new Float32Array(lib.memory.buffer,addr,data.length).set(data);
  const ids=new Int32Array(lib.memory.buffer,addr,data.length);
  for(let i=24;i<data.length;i+=25)ids[i]=data[i];data.length=0;
  return [addr,addr+n]
 }
 const images=materials(assets);
 let hardware=null;
 try{hardware=gpu(mesh,images)}catch(e){console.warn('Using software renderer',e)}
 let lib=null;
 if(!hardware){
  const response=await fetch('./raster.wasm');
  if(!response.ok)throw Error('renderer unavailable');
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer(),{env:{abort(){throw Error('renderer')}}});
  lib=instance.exports;
 }
 let wall,gate,atlas,matrix;
 function initSoftware(){
  if(wall)return;
  wall=stream(mesh.staticMesh);gate=stream(mesh.door);atlas=lib.alloc(10*1048576);matrix=lib.alloc(64);
  images.forEach((im,i)=>new Uint8Array(lib.memory.buffer,atlas+(i<<20),1048576).set(im));
  images.length=0
 }

 let pixels=0,depth=0,max=0,buffer,zbuf,frame,W,H,F,scale,view,signature;
 const temp=document.createElement('canvas'),layer=temp.getContext('2d');
 const flakes=Array.from({length:2180},()=>[rand()*38-19,rand()*12,rand()*38-19,rand()*.56+.58,rand()*tau]);
 function field(z){
  const a=W/H;
  if(a>=.82)return 59;
  const room=Math.min(1,Math.max(0,-z*1.1),Math.max(0,(z+5.4)*.36));
  return 73+room*Math.min(32,Math.max(0,Math.atan(.588/a)*360/Math.PI-73))
 }
 function resize(moving=false,width=innerWidth,height=innerHeight){
  W=width;H=height
  const dpi=moving?1:Math.min(devicePixelRatio,2,Math.sqrt(2800000/(W*H)))
  screen.width=Math.round(W*dpi);screen.height=Math.round(H*dpi);ctx.setTransform(screen.width/W,0,0,screen.height/H,0,0)
  scale=Math.min(1.5,devicePixelRatio,Math.sqrt((moving?(hardware?1250000:310000):1780000)/(W*H)));
  if(hardware)hardware.resize(Math.round(W*scale),Math.round(H*scale));
  temp.width=Math.round(W*scale);temp.height=Math.round(H*scale);
  cam.aspect=W/H;cam.fov=field(cam.position.z);cam.updateProjectionMatrix();
  F=H*.5*cam.projectionMatrix.elements[5];signature=null;
  if(hardware)return;
  initSoftware();
  const count=temp.width*temp.height;
  if(count>max){
   max=Math.max(1780000,count);
   if(!pixels){pixels=lib.alloc(max*4);depth=lib.alloc(max*4)}
  }
  buffer=new Uint8ClampedArray(lib.memory.buffer,pixels,count*4);
  zbuf=new Float32Array(lib.memory.buffer,depth,count);
  frame=new ImageData(buffer,temp.width,temp.height);
 }
 let inRide=false,lastChanged=0,quick=false;resize();addEventListener('resize',()=>{quick=inRide;resize(quick)});
 let X,Y,D;
 function project(x,y,z,margin=0){
  const e=view;
  D=-e[2]*x-e[6]*y-e[10]*z-e[14];if(D<.095)return false;
  X=W/2+F*(e[0]*x+e[4]*y+e[8]*z+e[12])/D;
  Y=H/2-F*(e[1]*x+e[5]*y+e[9]*z+e[13])/D;
  if(X<0||X>=W||Y<0||Y>=H)return false;
  return hardware||zbuf[Math.floor(Y*scale)*temp.width+Math.floor(X*scale)]*(D-margin)<1.002
 }
 function draw(p,t,light,route=[],walker=null){
  const riding=!!p.ori,desired=p.fov||field(p.z)
  if(riding!==inRide){inRide=riding;quick=riding;lastChanged=0;resize(quick)}

  const {x,y,z,yaw,pitch,angle}=p;
  if(cam.fov!==desired){
   cam.fov=desired;cam.updateProjectionMatrix();F=H*.5*cam.projectionMatrix.elements[5];orientation=''
  }
  cam.position.set(x,y,z);if(riding)cam.quaternion.copy(p.ori);else cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld();
  view=cam.matrixWorldInverse.elements;
  const orientationKey=[yaw,pitch,W,H].join();
  if(riding){
   orientation=''
   if(background.width!==W||background.height!==H){background.width=W;background.height=H}
   const m=cam.matrixWorld.elements
   const slope=Math.max(.0001,Math.hypot(m[1],m[5]))
   const gradient=skyCtx.createLinearGradient(W*.5+m[1]*H,H*.5-m[5]*H,W*.5-m[1]*H,H*.5+m[5]*H)
   const cut=Math.max(.05,Math.min(.95,.5-m[9]*F/(2*H*slope*slope)))
   gradient.addColorStop(0,'#020822');gradient.addColorStop(cut*.74,'#133a67');gradient.addColorStop(cut,'#7995c2');gradient.addColorStop(1,'#b1c5e2')
   skyCtx.fillStyle=gradient;skyCtx.fillRect(0,0,W,H)
   skyCtx.save();skyCtx.translate(W/2,H/2);skyCtx.rotate(Math.atan2(m[1],m[5]))
   const ht=H*1.2,offset=Math.atan2(m[8],m[10])/tau*ht*4
   for(let j=-1;j<=1;j++)skyCtx.drawImage(skyMap,offset+ht*4*(j-.5),-ht-Math.asin(Math.max(-1,Math.min(1,m[9])))*F,ht*4,ht)
   if(y>45){
    const seam=-Math.asin(Math.max(-1,Math.min(1,m[9])))*F
    const haze=skyCtx.createLinearGradient(0,seam-ht*.16,0,seam+ht*.35)
    haze.addColorStop(0,'#9bbcdc00');haze.addColorStop(.32,'#8eaace');haze.addColorStop(1,'#8eaace00')
    skyCtx.fillStyle=haze;skyCtx.fillRect(-W-H,seam-ht*.16,2*(W+H),ht*.51)
   }
   skyCtx.restore()
  }else if(orientationKey!==orientation){
  orientation=orientationKey;background.width=W;background.height=H;
  const horizon=H*.5+Math.tan(pitch)*F,portion=(W/2)/Math.atan(W/(2*F))*tau;
  skyCtx.fillStyle='#020921';skyCtx.fillRect(0,0,W,H);
  const skyH=Math.max(F*1.02,horizon+1);
  let left=W/2+((yaw/tau)%1-.72)*portion;
  while(left>0)left-=portion;
  for(;left<W;left+=portion){const x0=Math.max(0,left),x1=Math.min(W,left+portion);if(x1>x0)skyCtx.drawImage(skyMap,(x0-left)*4096/portion,0,(x1-x0)*4096/portion,1024,x0,horizon-skyH,x1-x0+1,skyH+1)}
  skyCtx.globalCompositeOperation='screen';
  for(let i=0;i<W;i+=3){
   const a=yaw-Math.atan((i-W/2)/F),y=horizon-skyH*(.31+.065*Math.sin(5*a)+.017*Math.cos(19*a)),h=skyH*(.22+.06*Math.sin(a*9));
   const g=skyCtx.createLinearGradient(0,y-h,0,y+.07*skyH);
   g.addColorStop(0,'#634ffa00');g.addColorStop(.73,'#45ffc440');g.addColorStop(1,'#46eabb00');
   skyCtx.globalAlpha=.46+.19*Math.cos(7*a)+.08*Math.sin(147*a);
   skyCtx.fillStyle=g;skyCtx.fillRect(i,y-h,3,h+.07*skyH)
  }
  skyCtx.globalAlpha=1;skyCtx.globalCompositeOperation='source-over';
  }
  ctx.clearRect(0,0,W,H);
  const id=[p.ori?.toArray(),x,y,z,yaw,pitch,angle,light[0],light[1]].join(',');
  const refresh=id!==signature;
  if(hardware&&refresh){
   try{if(!hardware.draw(cam,angle,light,t,F*scale))hardware=null}catch{hardware=null}
   if(!hardware)resize(quick);
   if(hardware){
    // Cache the opaque geometry while the viewer is still. Keep particles live.
    layer.clearRect(0,0,temp.width,temp.height);
    layer.drawImage(hardware.canvas,0,0);signature=id
   }
  }
  if(!hardware&&id!==signature&&signature!==null)lastChanged=performance.now();
  const moving=riding||!hardware&&lastChanged>0&&performance.now()-lastChanged<200;
  if(quick!==moving){quick=moving;resize(quick)}
  if(!hardware&&id!==signature){
   signature=id;
   new Float32Array(lib.memory.buffer,matrix,16).set(cam.matrixWorld.elements);
   lib.start(temp.width,temp.height,F*scale,pixels,depth,atlas,matrix,Math.cos(angle),Math.sin(angle),...light);
   lib.draw(...gate,1);
   if(riding)lib.draw(wall[0],wall[0]+mesh.interiorStart*4,0);else if(z<-.15&&Math.cos(yaw)>.77)lib.draw(wall[0]+mesh.interiorStart*4,wall[1],0);
   else if(angle===0&&z>0)lib.draw(wall[0],wall[0]+mesh.interiorStart*4,0);
   else lib.draw(...wall,0);
   layer.putImageData(frame,0,0)
  }
  ctx.drawImage(temp,0,0,W,H);if(riding)return;veil(temp,ctx,W,H,refresh);
  ctx.globalCompositeOperation='lighter';
  if(!hardware)for(const [x,y,z,r,amp,kind,phase] of mesh.glows){
   if(!project(x,y,z,kind===2?.22:.102))continue;
   const rad=Math.min(W*.55,F*r/D);
   ctx.globalAlpha=Math.min(1,amp*(.88+.12*Math.sin(t*2.3+phase)));
   if(kind!==2){ctx.fillStyle=kind?'#ff8932':'#ffde82';ctx.beginPath();ctx.arc(X,Y,Math.max(.88,rad*.127),0,tau);ctx.fill()}
   else ctx.globalAlpha*=.55;
   ctx.drawImage(colors[kind],X-rad,Y-rad,2*rad,2*rad)
  }
  ctx.fillStyle='#c6eaff';
  if(!hardware&&z>0)for(const [x,y,z] of mesh.sparkles)if(project(x,y,z,.02)){ctx.globalAlpha=Math.max(0,Math.sin(x*14+z+t))*.47;ctx.fillRect(X,Y,1.3,1.3)}
  for(const [x,y,z,r,k] of flakes){
   if(z+10<.45&&Math.abs(x)<5.4||cam.position.z<0||hardware&&Math.abs(z+10-cam.position.z)>7)continue;
   if(!project(x+.5*Math.sin(k+t*.5),((y-t*r)%12+12)%12,z+10))continue;
   const b=Math.min(6,.33+r*F*.012/D);
   ctx.globalAlpha=Math.min(.8,Math.max(.1,.75-D*.027));
   if(b>2.15){ctx.drawImage(colors[3],X-3.9*b,Y-3.9*b,7.8*b,7.8*b)}
   else{ctx.beginPath();ctx.arc(X,Y,b,0,tau);ctx.fill()}
  }
  if(route.length){
   let a=x,b=z,total=0,marker=.9+(t*1.2)%.72;
   for(const [u,v] of route){
    const d=Math.hypot(u-a,v-b);
    while(marker<total+d&&marker<11){
     const f=(marker-total)/d,Z=b+(v-b)*f;
     if(project(a+(u-a)*f,.2+Math.min(.34,Math.max(0,(2-Z)*.25))+.04*Math.sin(t*4+marker),Z,.2)){
      const r=Math.min(18,.043*F/D);
      ctx.globalAlpha=.91;ctx.drawImage(colors[2],X-r*3,Y-r*3,r*6,r*6);
      ctx.fillStyle='#fff5ce';ctx.beginPath();
      for(let j=0;j<8;j++){const a=j*Math.PI/4,k=j%2?.22:1;ctx.lineTo(X+Math.cos(a)*r*k,Y+Math.sin(a)*r*k)}
      ctx.fill()
     }
     marker+=.72
    }
    total+=d;a=u;b=v
   }
  }
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  if(z>2.8){
   if(Math.abs(x)<3.6&&Math.cos(yaw)>.86){
    printBoard(0,3.61,1.595,4.56,1,'星 星 邮 局','STAR POST OFFICE','#661817')
    printClock()
   }
   for(const sign of [-1,1])if(z>11&&Math.abs(x-sign*7.9)<6.6)printBoard(sign*7.9,3.81,10.718,3.77,.62,sign===1?'极 光 过 山 车':'彩 虹 滑 梯','',sign===1?'#85233b':'#11546b')
  }
  if(p.sled&&walker)drawTeam(ctx,W,H,walker,t)
  fire(ctx,t,(a,b,c)=>project(a,b,c,.08)?{x:X,y:Y,s:F/D}:null,p)
 }
 function boardPlane(x,y,z,w,h){
  const e=view
  function xy(a,b){
   const d=-e[2]*a-e[6]*b-e[10]*z-e[14]
   return [W/2+F*(e[0]*a+e[4]*b+e[8]*z+e[12])/d,H/2-F*(e[1]*a+e[5]*b+e[9]*z+e[13])/d,d]
  }
  const [a,b,d]=xy(x,y),[l,q,z1]=xy(x-w/2,y),[r,s,z2]=xy(x+w/2,y),[u,v]=xy(x,y-h/2),[k,j]=xy(x,y+h/2)
  if(d<1||z1<.6||z2<.6||r<l||Math.abs(z1-z2)/d>.41||b<-H||b>2*H)return false
  ctx.save();ctx.transform((r-l)/w,(s-q)/w,(u-k)/h,(v-j)/h,a,b)
  return true
 }
 function printBoard(x,y,z,w,h,cn,en,col){
  if(!boardPlane(x,y,z,w,h))return
  ctx.fillStyle=col;ctx.fillRect(-w/2,-h/2,w,h)
  ctx.strokeStyle='#ecc072';ctx.lineWidth=.025;ctx.strokeRect(-w/2+.045,-h/2+.045,w-.09,h-.09)
  ctx.scale(.01,.01);ctx.fillStyle='#fff7c9';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold '+(en?44:34)+'px sans-serif';ctx.fillText(cn,0,en?-17:0)
  if(en){ctx.font='bold 31px Georgia,serif';ctx.fillText(en,0,24,405)}
  ctx.restore()
 }
 function printClock(){
  if(!boardPlane(0,5.16,.18,1.54,1.54))return
  ctx.scale(.01,.01);ctx.beginPath();ctx.arc(0,0,71,0,tau);ctx.fillStyle='#ffdf97';ctx.fill();ctx.strokeStyle='#773619';ctx.lineWidth=5;ctx.stroke()
  ctx.fillStyle='#522619'
  for(let i=0;i<60;i++){ctx.rotate(tau/60);ctx.fillRect(i%5?-1:-2,-64,i%5?2:4,i%5?4:10)}
  ctx.strokeStyle='#3c1d15';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-22,-32);ctx.lineTo(0,0);ctx.lineTo(18,-47);ctx.stroke();ctx.restore()
 }
 function ride(g,pose,t){
  const {x,y,z}=pose.eye
  draw({x,y,z,angle:0,yaw:0,pitch:0,...pose},t,[25,25])
  g.drawImage(background,0,0,W,H);g.drawImage(screen,0,0,W,H)
  return point=>project(...point.toArray(),.25)?[X,Y,F/D]:null
 }
 function pick(px,py){
  const p=cam.position;
  // Ray cast against interactive bounding boxes and use depth to reject hidden props.
  const dx=(px-W/2)/F,dy=(H/2-py)/F,e=cam.matrixWorld.elements;
  const ray=[0,1,2].map(i=>e[i]*dx+e[i+4]*dy-e[i+8]);
  const origin=p.toArray(),depth=zbuf?.[Math.floor(py*scale)*temp.width+Math.floor(px*scale)];
  let selected=null,nearest=hardware?hardware.visibleDepth(dx,dy,cam)+.35:depth>0?1/depth+.35:64;
  for(let [id,min,max] of (p.z<0?[
   ['hearth',[-4.14,.3,-9.45],[-.83,3.66,-7.35]],
   ['santa',[1.3,.33,-8.62],[3.78,3.36,-6.58]],
   ['gift',[-1,.31,-8.47],[1,3.99,-7.03]],
   ['cocoa',[-4.83,.29,-5.51],[-3.54,1.74,-2.25]],
   ['desk',[3.45,.29,-5.6],[4.88,2.3,-2.65]],
   ['exit',[-1.01,0,-.31],[1.01,3.05,.3]]
  ]:[['slide',[-9.9,0,6.9],[-5.9,4.5,11.9]],['coaster',[5.9,0,6.9],[9.9,4.5,11.9]],['post',[-4.45,0,6.7],[-3.08,2.32,7.98]],['pine',[3.27,0,2.8],[7.27,6.95,6.63]],['cabin',[-5.2,0,-5.8],[5.2,5.6,1.68]]])){
   let near=0,far=100;
   for(let k=0;k<3;k++){const a=(min[k]-origin[k])/ray[k],b=(max[k]-origin[k])/ray[k];near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b))}
   if(far>=near&&near<nearest){nearest=near;selected=id}
  }
  return selected
 }
 function capture(){
  // Match the photo aperture on the 1200 × 940 card, independent of display density.
  const out=document.createElement('canvas');out.width=1136;out.height=640;
  quick=false;lastChanged=0;resize(false,out.width,out.height);
  try{
   draw({x:1.29,y:1.86,z:-4.42,yaw:0,pitch:.005,fov:57,angle:1.54},performance.now()/1000,[25,25]);
   const photo=out.getContext('2d')
   photo.imageSmoothingQuality='high'
   photo.drawImage(screen,0,0,out.width,out.height);
   return out
  }finally{resize()}
 }
 function snapshot(){
  const out=document.createElement('canvas');
  out.width=W;out.height=H;
  const brush=out.getContext('2d');
  brush.drawImage(background,0,0);brush.drawImage(screen,0,0);return out
 }
 return {draw,ride,pick,capture,snapshot,knit:assets.knit,blocks:mesh.blocks}
}
