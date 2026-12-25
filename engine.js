import {decor,bloom} from './atmosphere.js';
import {fire} from './fire.js';
import {gpu} from './gpu.js';
import {PerspectiveCamera} from './three.js';
import {materials,rng} from './textures.js';
import {village} from './village.js';
const rand=rng(391),tau=Math.PI*2;
function sprite(hex){
 const s=document.createElement('canvas');s.width=s.height=96;
 const c=s.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,'#fffbce');g.addColorStop(.09,hex+'dd');g.addColorStop(.2,hex+'65');g.addColorStop(.43,hex+'20');g.addColorStop(1,hex+'00');c.fillStyle=g;c.fillRect(0,0,96,96);return s
}
export async function engine(screen){
 const [response,assets]=await Promise.all([fetch('./raster.wasm'),decor()]);const veil=bloom();
 const {instance}=await WebAssembly.instantiate(await response.arrayBuffer(),{env:{abort(){throw Error('renderer')}}});
 const lib=instance.exports,mesh=village(),ctx=screen.getContext('2d'),skyMap=assets.horizon;
 const background=document.createElement('canvas');background.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';screen.before(background);
 const skyCtx=background.getContext('2d',{alpha:false});let orientation='';
 const colors=[sprite('#ff942e'),sprite('#ff481d'),sprite('#ff9021'),sprite('#d6f6ff')];
 const cam=new PerspectiveCamera(58,1,.085,65);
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
 const wall=stream(mesh.staticMesh),gate=stream(mesh.door),atlas=lib.alloc(10*1048576),matrix=lib.alloc(64);
 images.forEach((im,i)=>new Uint8Array(lib.memory.buffer,atlas+(i<<20),1048576).set(im));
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
  W=screen.width=width;H=screen.height=height;
  scale=Math.min(1.5,devicePixelRatio,Math.sqrt((moving?215000:1780000)/(W*H)));
  if(hardware)hardware.resize(Math.round(W*scale),Math.round(H*scale));
  temp.width=Math.round(W*scale);temp.height=Math.round(H*scale);
  const count=temp.width*temp.height;
  if(count>max){
   max=Math.max(1850000,count);
   if(!pixels){pixels=lib.alloc(max*4);depth=lib.alloc(max*4)}
  }
  buffer=new Uint8ClampedArray(lib.memory.buffer,pixels,count*4);
  zbuf=new Float32Array(lib.memory.buffer,depth,count);
  frame=new ImageData(buffer,temp.width,temp.height);
  cam.aspect=W/H;cam.fov=field(cam.position.z);cam.updateProjectionMatrix();
  F=H*.5*cam.projectionMatrix.elements[5];signature=null
 }
 let lastChanged=0,quick=false;resize();addEventListener('resize',()=>{quick=false;resize()});
 let X,Y,D;
 function project(x,y,z,margin=0){
  const e=view;
  D=-e[2]*x-e[6]*y-e[10]*z-e[14];if(D<.095)return false;
  X=W/2+F*(e[0]*x+e[4]*y+e[8]*z+e[12])/D;
  Y=H/2-F*(e[1]*x+e[5]*y+e[9]*z+e[13])/D;
  if(X<0||X>=W||Y<0||Y>=H)return false;
  return hardware||zbuf[Math.floor(Y*scale)*temp.width+Math.floor(X*scale)]*(D-margin)<1.002
 }
 function draw(p,t,light,route=[]){
  const {x,y,z,yaw,pitch,angle}=p;
  if(cam.fov!==field(z)){
   cam.fov=field(z);cam.updateProjectionMatrix();F=H*.5*cam.projectionMatrix.elements[5];orientation=''
  }
  cam.position.set(x,y,z);cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld();
  view=cam.matrixWorldInverse.elements;
  const orientationKey=[yaw,pitch,W,H].join();
  if(orientationKey!==orientation){
  orientation=orientationKey;background.width=W;background.height=H;
  const horizon=H*.5+Math.tan(pitch)*F,portion=(W/2)/Math.atan(W/(2*F))*tau;
  skyCtx.fillStyle='#020921';skyCtx.fillRect(0,0,W,H);
  const skyH=Math.max(F*1.02,horizon+1);
  let left=W/2+((yaw/tau)%1-.72)*portion;
  while(left>0)left-=portion;
  for(;left<W;left+=portion){const x0=Math.max(0,left),x1=Math.min(W,left+portion);if(x1>x0)skyCtx.drawImage(skyMap,(x0-left)*4096/portion,0,(x1-x0)*4096/portion,1024,x0,horizon-skyH,x1-x0+1,skyH+1)}
  }
  ctx.clearRect(0,0,W,H);
  const id=[x,y,z,yaw,pitch,angle,light[0],light[1]].join(',');
  const refresh=id!==signature;
  if(hardware&&refresh){
   try{if(!hardware.draw(cam,angle,light,t,F*scale))hardware=null}catch{hardware=null}
   if(hardware){
    // Cache the opaque geometry while the viewer is still. Keep particles live.
    layer.clearRect(0,0,temp.width,temp.height);
    layer.drawImage(hardware.canvas,0,0);signature=id
   }
  }
  if(!hardware&&id!==signature&&signature!==null)lastChanged=performance.now();
  const moving=!hardware&&lastChanged>0&&performance.now()-lastChanged<200;
  if(quick!==moving){quick=moving;resize(quick)}
  if(!hardware&&id!==signature){
   signature=id;
   new Float32Array(lib.memory.buffer,matrix,16).set(cam.matrixWorld.elements);
   lib.start(temp.width,temp.height,F*scale,pixels,depth,atlas,matrix,Math.cos(angle),Math.sin(angle),...light);
   lib.draw(...gate,1);
   if(z<-.15&&Math.cos(yaw)>.77)lib.draw(wall[0]+mesh.interiorStart*4,wall[1],0);
   else if(angle===0&&z>0)lib.draw(wall[0],wall[0]+mesh.interiorStart*4,0);
   else lib.draw(...wall,0);
   layer.putImageData(frame,0,0)
  }
  ctx.drawImage(temp,0,0,W,H);veil(temp,ctx,W,H,refresh);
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
  fire(ctx,t,(a,b,c)=>project(a,b,c,.08)?{x:X,y:Y,s:F/D}:null,p)
 }
 function pick(px,py){
  const p=cam.position;
  // Ray cast against interactive bounding boxes and use depth to reject hidden props.
  const dx=(px-W/2)/F,dy=(H/2-py)/F,e=cam.matrixWorld.elements;
  const ray=[0,1,2].map(i=>e[i]*dx+e[i+4]*dy-e[i+8]);
  const origin=p.toArray(),depth=zbuf[Math.floor(py*scale)*temp.width+Math.floor(px*scale)];
  let selected=null,nearest=hardware?hardware.visibleDepth(dx,dy,cam)+.35:depth>0?1/depth+.35:64;
  for(let [id,min,max] of (p.z<0?[
   ['hearth',[-4.14,.3,-9.45],[-.83,3.66,-7.35]],
   ['santa',[1.3,.33,-8.62],[3.78,3.36,-6.58]],
   ['gift',[-1,.31,-8.47],[1,3.99,-7.03]],
   ['cocoa',[-4.83,.29,-5.51],[-3.54,1.74,-2.25]],
   ['desk',[3.45,.29,-5.6],[4.88,2.3,-2.65]],
   ['exit',[-1.01,0,-.31],[1.01,3.05,.3]]
  ]:[['post',[-4.45,0,6.7],[-3.08,2.32,7.98]],['pine',[3.27,0,2.8],[7.27,6.95,6.63]],['cabin',[-5.2,0,-5.8],[5.2,5.6,1.68]]])){
   let near=0,far=100;
   for(let k=0;k<3;k++){const a=(min[k]-origin[k])/ray[k],b=(max[k]-origin[k])/ray[k];near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b))}
   if(far>=near&&near<nearest){nearest=near;selected=id}
  }
  return selected
 }
 function capture(){
  const out=document.createElement('canvas');out.width=1280;out.height=720;
  quick=false;lastChanged=0;resize(false,1280,720);
  try{
   draw({x:1.53,y:2.03,z:-5.04,yaw:0,pitch:.025,angle:1.54},performance.now()/1000,[25,25]);
   out.getContext('2d').drawImage(screen,0,0);
   return out
  }finally{resize()}
 }
 function snapshot(){
  const out=document.createElement('canvas');
  out.width=W;out.height=H;
  const brush=out.getContext('2d');
  brush.drawImage(background,0,0);brush.drawImage(screen,0,0);return out
 }
 return {draw,pick,capture,snapshot,knit:assets.knit,blocks:mesh.blocks}
}
