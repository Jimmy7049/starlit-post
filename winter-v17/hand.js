import {outline} from './outline.js';
import {assign} from "./poses.js";
const cam=document.getElementById('cam'),monitor=document.getElementById('monitor'),state=document.getElementById('state');
const mobile=!!globalThis.matchMedia?.('(pointer:coarse),(max-width:950px)').matches;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const asset=name=>new URL('./hands/'+name,import.meta.url).href;
let simple=false;
let stream,model,version=0,active=false,loading=false,pending,controller;
function limit(job,ms,message){
 let timer;
 return Promise.race([job,new Promise((_,reject)=>timer=setTimeout(()=>reject(Error(message)),ms))]).finally(()=>clearTimeout(timer))
}
async function camera(n){
 if(!navigator.mediaDevices?.getUserMedia)throw Error('浏览器无法调用相机');
 let src;
 try{
  src=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:mobile?640:800},height:{ideal:mobile?480:600},frameRate:{ideal:24}},audio:false});
 }catch(e){
  if(n!==version||e.name!=='OverconstrainedError')throw e;
  src=await navigator.mediaDevices.getUserMedia({video:true,audio:false})
 }
 if(n!==version){src.getTracks().forEach(t=>t.stop());throw Error('已取消')}
 stream=src;cam.srcObject=src;
 await cam.play();
 while(n===version&&(cam.readyState<2||cam.videoWidth===0))await wait(60);
 if(n!==version)throw Error('已取消');
 return cam
}
// Download the large assets concurrently and report actual bytes received.
async function prepare(n,signal,urls){
 const simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,9,1,7,0,65,0,253,15,26,11]));
 const files={'hand_landmark_lite.tflite':2071408,'hands_solution_packed_assets.data':4326731,
  [simd?'hands_solution_simd_wasm_bin.wasm':'hands_solution_wasm_bin.wasm']:simd?6026259:5917209};
 const total=Object.values(files).reduce((a,b)=>a+b);
 let received=0;
 function progress(count){
  received+=count;
  if(n===version)state.textContent='下载手势模型 '+Math.floor(received*100/total)+'%'
 }
 progress(0);
 await Promise.all(Object.entries(files).map(async ([file,size])=>{
  for(let attempt=0;attempt<2;attempt++){
   let count=0;
   try{
    const response=await fetch(asset(file),{signal,cache:attempt?'reload':'default'});
    if(!response.ok)throw Error('下载失败');
    const reader=response.body?.getReader?.(),parts=[];
    if(reader){
     for(;;){
      const {done,value}=await reader.read();if(done)break;
      parts.push(value);count+=value.length;progress(value.length)
     }
    }else{const data=await response.arrayBuffer();parts.push(data);count=data.byteLength;progress(count)}
    if(count!==size)throw Error('文件不完整');
    if(n!==version||signal.aborted)return;
    urls[file]=URL.createObjectURL(new Blob(parts,{type:file.endsWith('.wasm')?'application/wasm':'application/octet-stream'}));
    return
   }catch(e){
    if(signal.aborted||attempt)throw Error('模型下载失败');
    progress(-count);await wait(300)
   }
  }
 }))
}
// Check for repeated motion on just one edge of the mirrored image.
// Reject global motion (moving phone) and require a quiet interval to rearm.
async function wave(n,action,reason){
 const surface=document.createElement('canvas');surface.width=64;surface.height=48;
 const ctx=surface.getContext('2d',{willReadFrequently:true});
 let prev,last=0,hits=0,ready=false,quiet=0,until=0,seen=Date.now();
 simple=true;monitor.classList.add('wave');
 while(n===version){
  if(!stream?.active)throw Error('摄像头已断开');
  if(document.hidden){prev=null;ready=false;seen=Date.now()}
  else if(cam.readyState>=2){
   seen=Date.now();ctx.drawImage(cam,0,0,64,48);
   const data=ctx.getImageData(0,0,64,48).data;
   if(!active){active=true;loading=false;window.dispatchEvent(new Event('handsready'))}
   const change=[0,0,0];
   if(prev)for(let i=1;i<data.length;i+=4){
    if(Math.abs(data[i]-prev[i])>32){
     const x=(i>>2)%64;change[x<21?2:x>42?0:1]++
    }
   }
   prev=data;
   const [l,c,r]=change;
   const side=l>75&&l>r*3&&l>c*1.3?1:r>75&&r>l*3&&r>c*1.3?2:0;
   quiet=l+c+r<65?quiet+1:0;
   if(quiet>=4&&seen>until)ready=true;
   hits=side&&side===last?hits+1:side?1:0;last=side;
   if(ready&&hits>=3){
    ready=false;until=seen+1900;
    state.textContent=side===1?'已挥手 · 互动':'已挥手 · 拍照';
    action(side===1?'interact':'victory')
   }else if(seen>until)state.textContent=reason+' · 简易挥手'+(ready?'':'（请放稳）')
  }else if(Date.now()-seen>8000)throw Error('相机画面中断');
  await wait(85)
 }
}
let local=false,recalibrate=false;
async function instant(n,action,track){
 const surface=document.createElement('canvas');surface.width=surface.height=112;
 const ctx=surface.getContext('2d',{willReadFrequently:true});
 ctx.translate(112,0);ctx.scale(-1,1);
 let reference,last='',since=0,locked='',seen=Date.now(),calibrateAt=seen+1400,orientation=0;
 local=true;monitor.classList.add('instant');
 state.textContent='请先移开手，固定手机';
 while(n===version){
  if(!stream?.active)throw Error('摄像头已断开');
  if(document.hidden){recalibrate=true;seen=Date.now();await wait(200);continue}
  if(cam.paused)await limit(cam.play(),3000,'相机画面中断');
  if(cam.readyState>=2&&cam.videoWidth){
   const w=cam.videoWidth,h=cam.videoHeight,size=Math.min(w,h);
   seen=Date.now();
   if(recalibrate||orientation&&orientation!==w){
    reference=null;calibrateAt=seen+1300;recalibrate=false;track(null);locked=last='';
    state.textContent='请先移开手，固定手机'
   }
   orientation=w;
   ctx.drawImage(cam,(w-size)/2,(h-size)/2,size,size,0,0,112,112);
   if(seen>=calibrateAt){
    const frame=ctx.getImageData(0,0,112,112).data;
    if(!reference){reference=frame;active=true;loading=false;window.dispatchEvent(new Event('handsready'))}
    const hand=outline(frame,reference);
    const sign=hand?.sign||'';
    if(sign!==last){since=seen;last=sign}
    const duration=seen-since;
    const stable=sign&&sign!=='rest'&&duration>=260;
    track(stable?{left:null,right:hand}:null);
    const label={open:'张掌',victory:'比 V',fist:'握拳',rest:'请分开手指'};
    state.textContent=hand==='reset'?'画面变动，请重新校准':!hand?'就绪 · 请举起一只手':label[sign]+(stable?' ✓':'');
    if(!sign&&duration>280)locked='';
    if(stable&&duration>=540&&locked!==sign&&action(sign)!==false)locked=sign
   }
  }else if(Date.now()-seen>5000)throw Error('相机画面中断');
  await wait(70)
 }
}
export const media={
 mobile,get local(){return local},calibrate(){recalibrate=true},
 cam,get simple(){return simple},get active(){return active},get loading(){return loading},
 async start(){
  if(pending)return pending;
  if(stream?.active)return cam;
  const n=version;
  cam.muted=true;cam.playsInline=true;cam.setAttribute?.('webkit-playsinline','');
  monitor.hidden=false;state.textContent='正在打开相机';
  pending=limit(camera(n),18000,'相机启动超时');
  try{return await pending}catch(e){if(version===n&&!loading)media.stop();throw e}
  finally{if(version===n)pending=null}
 },
 stop(){
  if(loading&&model){const stale=model;model=null;try{stale.close()?.catch(()=>{})}catch{}}
  version++;local=recalibrate=simple=false;monitor.classList?.remove('instant');monitor.classList?.remove("wave");active=loading=false;controller?.abort();pending=null;monitor.hidden=true;stream?.getTracks().forEach(t=>t.stop());stream=null;cam.srcObject=null
 },
 async track(action,track,fail,quick=false){
  if(active||loading)return;
  const n=version,urls={};loading=true;
  controller=new AbortController();
  const release=()=>{for(const key of Object.keys(urls)){URL.revokeObjectURL(urls[key]);delete urls[key]}};
  let phase='无法启动相机';
  try{
   await media.start();
   if(n!==version)return;
   if(quick==='local'){await instant(n,action,track);return}
   if(quick){await wave(n,action,'已开启');return}
   if(mobile&&!model){
    const probe=document.createElement('canvas');
    const gl=probe.getContext('webgl2')||probe.getContext('webgl');
    if(!gl){await instant(n,action,track);return}
    gl.getExtension('WEBGL_lose_context')?.loseContext()
   }
   state.textContent='连接手势组件';phase='手势组件加载失败';
   if(!window.Hands)await limit(new Promise((ok,bad)=>{
    const script=document.createElement('script');script.src=asset('hands.js');script.onload=ok;script.onerror=()=>bad(Error(phase));document.head.appendChild(script)
   }),15000,'手势组件加载超时');
   if(n!==version)return;
   if(!model){
    if(mobile)await limit(prepare(n,controller.signal,urls),22000,'模型下载超时');
    if(n!==version)return;
    phase='识别引擎启动失败';
    model=new window.Hands({locateFile:name=>urls[name]||asset(name)});
    const threshold=mobile ? .5 : .62;
    model.setOptions({selfieMode:false,maxNumHands:2,modelComplexity:0,minDetectionConfidence:threshold,minTrackingConfidence:threshold,...(mobile?{useCpuInference:true}:{})});
   }
   phase='识别引擎启动失败';state.textContent='正在识别首帧';
   const input=mobile?document.createElement('canvas'):cam,ctx=mobile&&input.getContext('2d',{alpha:false});
   let prior={},last='',since=0,locked='',width=0;
   const current=model;
   model.onResults(({multiHandLandmarks:h=[],multiHandedness:labels})=>{
    if(n!==version||model!==current)return;
    const now=performance.now(),slots=assign(h,labels,prior);
    if(!active){active=true;loading=false;window.dispatchEvent(new Event('handsready'));release()}
    if(mobile&&h.length===1&&slots.left){slots.right=slots.left;slots.left=null}
    prior=slots;track(slots);
    const hand=slots.right,sign=hand?.sign||'';
    const status={open:'张掌',fist:'握拳',rest:'跟随',victory:'比 V'};
    state.textContent=mobile&&h.length<2?(h.length?'已识别 · '+status[sign]:'已就绪 · 请抬手'):h.length?['左手 '+(slots.left?(document.body?.classList.contains("indoors")?status[slots.left.sign]:"提灯"):"—"),'右手 '+(status[sign]||'—')].join(' · '):'请把双手放入画面';
    if(sign!==last){since=now;last=sign;width=hand?.width||0}
    if(!hand){if(now-since>250)locked='';return}
    const pushed=sign==='open'&&hand.width>width*1.12;
    if(now-since>(pushed?135:sign==='open'?650:440)&&sign!==locked){
     if(sign==='rest'||action(sign)!==false)locked=sign
    }
   });
   let lastFrame=Date.now();
   while(n===version){
    if(!stream?.active)throw Error('摄像头已断开');
    if(document.hidden){lastFrame=Date.now();await wait(250);continue}
    if(cam.readyState>=2){
     if(mobile){
      const scale=Math.min(1,480/Math.max(cam.videoWidth,cam.videoHeight));
      const w=Math.round(cam.videoWidth*scale),h=Math.round(cam.videoHeight*scale);
      if(input.width!==w||input.height!==h){input.width=w;input.height=h}
      ctx.drawImage(cam,0,0,w,h)
     }
     await limit(model.send({image:input}),active?8500:mobile?9000:55000,active?'识别中断':'识别启动超时');
     if(n!==version)return;
     if(!active)throw Error('未收到识别结果');
     phase='识别中断';lastFrame=Date.now()
    }else if(Date.now()-lastFrame>8000)throw Error('相机画面中断');
    await wait(mobile?55:12)
   }
  }catch(err){
   if(n!==version)return;
   const failed=model;model=null;
   controller.abort();release();
   try{failed?.close()?.catch(()=>{})}catch{}
   if(mobile&&stream?.active&&!local&&!simple&&phase!=='无法启动相机'){
    try{
     track(null);active=false;
     await instant(n,action,track);return
    }catch{if(n!==version)return}
   }
   media.stop();
   fail(err.name==='NotAllowedError'?Error('请允许相机权限'):Error(/[一-龥]/.test(err.message)?err.message:phase))
  }finally{release()}
 }
};
