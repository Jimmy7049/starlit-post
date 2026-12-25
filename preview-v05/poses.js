import {clamp} from './walk.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export function pose(h){
 const w=h[0],p=h[9],span=Math.max(.01,dist(h[5],h[17]));
 const fingers=[8,12,16,20].map(i=>clamp((dist(w,h[i])/Math.max(.01,dist(w,h[i-2]))-.87)*2.5));
 const count=fingers.filter(n=>n>.6).length;
 return {x:1-p.x,y:p.y,angle:Math.atan2(w.x-p.x,w.y-p.y),width:Math.hypot(h[5].x-h[17].x,h[5].y-h[17].y),
  sign:count>=3?'open':count===0?'fist':fingers[0]>.66&&fingers[1]>.66&&fingers[2]<.47&&fingers[3]<.47?'victory':'rest',fingers,thumb:clamp(dist(h[4],p)/span-.42),
  separation:clamp(dist(h[8],h[20])/span-.48),tilt:clamp((h[5].z-h[17].z)/span,-1,1)}
}
// With an unmirrored camera image MediaPipe handedness labels are reversed.
export function assign(hands,classes,prior){
 const slots={left:null,right:null};
 const list=hands.map((h,i)=>{
  const shape=pose(h),label=classes?.[i],side=label?.label==='Right'?'left':'right';
  let score=(shape.x-.5)*.67+(side==='right'?1:-1)*(label?.score||0)*.52;
  for(const key of ['left','right'])if(prior[key]){
   const old=prior[key],distance=Math.hypot(old.x-shape.x,old.y-shape.y);
   score+=(key==='right'?1:-1)*Math.max(0,.51-2*distance)
  }
  return {shape,score}
 }).sort((a,b)=>a.score-b.score);
 if(list.length>1){slots.left=list[0].shape;slots.right=list[1].shape}
 else if(list[0])slots[list[0].score>0?'right':'left']=list[0].shape;
 return slots
}
