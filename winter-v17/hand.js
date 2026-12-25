import {assign} from "./poses.js";
const cam=document.getElementById('cam'),monitor=document.getElementById('monitor'),state=document.getElementById('state');
let stream,model,task,version=0,active=false,loading=false,pending=null;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export const media={
 cam,get active(){return active},get loading(){return loading},
 async start(){
  if(stream?.active)return cam;
  if(!navigator.mediaDevices?.getUserMedia)throw Error('此页面无法访问摄像头，请用浏览器打开预览链接。');
  const request=version;
  if(!pending)pending=navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:800},height:{ideal:600}},audio:false}).finally(()=>pending=null);
  const src=await pending;
  if(request!==version){if(src!==stream)src.getTracks().forEach(t=>t.stop());throw Error('已取消')};
  stream=src;cam.srcObject=stream;await cam.play();return cam
 },
 stop(){
  version++;active=loading=false;pending=null;monitor.hidden=true;stream?.getTracks().forEach(t=>t.stop());stream=null;cam.srcObject=null
 },
 async track(action,track,fail){
  const n=version;loading=true;
  try{
   await media.start();
   if(n!==version)return;
   monitor.hidden=false;state.textContent='正在加载手势识别…';
   if(!window.Hands)await new Promise((ok,bad)=>{
    const script=document.createElement('script');script.src='./hands/hands.js';script.onload=ok;script.onerror=()=>bad(Error('手势组件加载失败'));document.head.appendChild(script)
   });
   if(n!==version)return;
   if(!model){
    model=new window.Hands({locateFile:name=>new URL('./hands/'+name,location.href).href});
    model.setOptions({selfieMode:false,maxNumHands:2,modelComplexity:0,minDetectionConfidence:.62,minTrackingConfidence:.62});
   }
   let prior={},last='',since=0,locked='',width=0;
   model.onResults(({multiHandLandmarks:h=[],multiHandedness:labels})=>{
    if(n!==version)return;
    const now=performance.now(),slots=assign(h,labels,prior);
    prior=slots;track(slots);
    const hand=slots.right,sign=hand?.sign||'';
    const status={open:'张掌',fist:'握拳',rest:'跟随',victory:'比 V'};
    state.textContent=h.length?['左手 '+(slots.left?(document.body?.classList.contains("indoors")?status[slots.left.sign]:"提灯"):"—"),'右手 '+(status[sign]||'—')].join(' · '):'请把双手放入画面';
    if(sign!==last){since=now;last=sign;width=hand?.width||0}
    if(!hand){if(now-since>250)locked='';return}
    const pushed=sign==='open'&&hand.width>width*1.12;
    if(now-since>(pushed?135:sign==='open'?650:440)&&sign!==locked){
     if(sign==='rest'||action(sign)!==false)locked=sign
    }
   });
   active=true;loading=false;window.dispatchEvent(new Event("handsready"));
   while(n===version){
    if(!stream?.active)throw Error('摄像头已断开');
    if(!document.hidden&&cam.readyState>=2){
     task=model.send({image:cam});await task
    }
    await wait(12)
   }
  }catch(err){
   if(n!==version)return;
   media.stop();model=null;fail(err)
  }
 }
};
