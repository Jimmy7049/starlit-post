export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const mix=(a,b,k)=>a+(b-a)*k;
export const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function walker(blocks){
 const p={sled:false,x:0,z:15.8,y:1.68,yaw:0,pitch:.153,angle:0};
 const keys=new Set(),stick=[0,0];
 const free=(x,z)=>Math.abs(x)<12.3&&z<47.5&&(z>.78||p.angle>1.4&&z>-9.22&&(Math.abs(x)<4.6||z>.52))&&!blocks.some(([X,Z,w,d])=>Math.abs(x-X)<w&&Math.abs(z-Z)<d);
 const clear=(x,z,X,Z)=>{
  if(!free(X,Z))return false;
  if(Math.min(z,Z)<.53&&Math.max(z,Z)>.53&&Math.abs(x+(X-x)*(.53-z)/(Z-z))>4.57)return false;
  // Exact segment / expanded rectangle intersection prevents clipping corners.
  for(const [cx,cz,w,d] of blocks){
   if(Math.max(x,X)<=cx-w||Math.min(x,X)>=cx+w||Math.max(z,Z)<=cz-d||Math.min(z,Z)>=cz+d)continue;
   const ax=(cx-w-x)/(X-x),bx=(cx+w-x)/(X-x),az=(cz-d-z)/(Z-z),bz=(cz+d-z)/(Z-z);
   if(Math.max(Math.min(ax,bx),Math.min(az,bz),0)<Math.min(Math.max(ax,bx),Math.max(az,bz),1))return false;
  }
  return true
 };
 function path(x,z){
  if(clear(p.x,p.z,x,z))return [[x,z]];
  const queue=[[p.x,p.z,null]],seen=new Set();
  for(let i=0;i<queue.length;i++){
   const current=queue[i],[X,Z]=current;
   if(clear(X,Z,x,z)){
    let route=[[x,z]],q=current;
    while(q[2]){route.unshift([q[0],q[1]]);q=q[2]}
    let a=p.x,b=p.z;for(let j=0;j<route.length-1;j++){while(j+1<route.length&&clear(a,b,...route[j+1]))route.splice(j,1);[a,b]=route[j]}
    return route
   }
   for(const [a,b] of [[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]]){
    const u=Math.round(X*3)+a,v=Math.round(Z*3)+b,id=u*1000+v;
    if(!seen.has(id)&&clear(X,Z,u/3,v/3)){seen.add(id);queue.push([u/3,v/3,current])}
   }
  }return []
 }
 let glide=0,lean=0,route=[],target=null,finish=[0,0],stride=0,speed=0,handDrive=0,steer=0;
 const api={p,keys,stick,free,path,
  get lean(){return lean},
  sledLap(){
   api.stop()
   route=path(0,19)
   if(!route.length)return false
   for(const point of [[0,24],[0,29],[0,32],[2,35],[6,37],[8,40],[7,43],[4,45],[0,45],[-5,44],[-8,41],[-8,38],[-6,36],[-3,35],[-1,34],[0,32.7],[0,27],[0,21],[0,15.8]]){
    if(!clear(...route.at(-1),...point)){route=[];return false}
    route.push(point)
   }
   finish=[0,.13];return true
  },
  get pathPoints(){return route},
  get walking(){return route.length>0||!!target},
  get phase(){return stride},get speed(){return speed},
  get gate(){return !p.angle&&Math.abs(p.x)<1.13&&p.z<2.95&&Math.abs(delta(p.yaw,Math.atan2(p.x,p.z)))<.83},
  stop(){glide=lean=0;route=[];target=null;keys.clear();stick.fill(0);handDrive=steer=0},
  setHand(forward,turn){handDrive=forward;steer=turn},
  reset(){api.stop();Object.assign(p,{sled:false,x:0,z:15.8,y:1.68,yaw:0,pitch:.153,angle:0});speed=0},
  toGate(){return api.go(0,2.18,0,-.085)},
  go(x,z,yaw=0,pitch=0){api.stop();finish=[yaw,pitch];route=path(x,z);return !!route.length},
  look(dx,dy){route=[];target=null;p.yaw+=dx;p.pitch=clamp(p.pitch+dy,-.91,.89)},
  update(dt){
   const held=(...codes)=>Number(codes.some(x=>keys.has(x)));
   let right=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+stick[0];
   const fwd=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')-stick[1]+handDrive;
   let turn=held('KeyQ')-held('KeyE')+steer;
   if(p.sled){turn-=right;right=0}
   lean=mix(lean,clamp(-turn,-1,1),1-Math.exp(-dt*6))
   let X=p.x,Z=p.z;
   if(fwd||right||turn){route=[];target=null}
   if(route.length){
    const [u,v]=route[0],dist=Math.hypot(u-X,v-Z);
    const k=1-Math.exp(-dt*6),want=dist<.015?p.yaw:Math.atan2(X-u,Z-v);
    p.yaw+=delta(p.yaw,want)*k;
    p.pitch=mix(p.pitch,p.sled?-.09:p.z<0?-.06:.05,k);
    if(p.sled)lean=clamp(-delta(p.yaw,want),-1,1);
    const step=(p.sled?clamp(1.35-Math.abs(delta(p.yaw,want))*.72,0,1):1)*Math.min(1,dt*(p.z<1?2.46:p.sled?(p.z>29?9.5:6.3):4.5)/Math.max(.001,dist));
    p.x=mix(X,u,step);p.z=mix(Z,v,step);
    if(step===1){route.shift();if(!route.length)target=true}
   }else if(target){
    const k=1-Math.exp(-dt*7);p.yaw+=delta(p.yaw,finish[0])*k;p.pitch=mix(p.pitch,finish[1],k);
    if(Math.abs(delta(p.yaw,finish[0]))+Math.abs(p.pitch-finish[1])<.02){target=null;[p.yaw,p.pitch]=finish}
   }else{
    p.yaw+=dt*1.46*turn;
    glide=p.sled?mix(glide,fwd,1-Math.exp(-dt*(fwd?4:9))):0
    if(Math.abs(glide)<.01)glide=0
    const push=p.sled?glide:fwd
    const v=p.sled?Math.min(.055,dt)*(held('ShiftLeft','ShiftRight')?10:7):Math.min(.08,dt)*(held('ShiftLeft','ShiftRight')?5.6:3.2)/Math.max(1,Math.hypot(right,fwd));
    const u=X+(right*Math.cos(p.yaw)-push*Math.sin(p.yaw))*v;
    const w=Z-(right*Math.sin(p.yaw)+push*Math.cos(p.yaw))*v;
    if(free(u,Z)&&clear(X,Z,u,Z))p.x=u;if(free(p.x,w)&&clear(p.x,Z,p.x,w))p.z=w
   }
   const dist=Math.hypot(p.x-X,p.z-Z);
   stride+=dist*3.4;speed=mix(speed,dist>0?1:0,1-Math.exp(-dt*10));
   if(speed<.004)speed=0;
   const stairs=p.z<.29?.34:clamp((2.4-p.z)*.22,0,.33)*clamp((2.25-Math.abs(p.x))*2);
   p.y=p.sled?1.12+.016*speed*Math.sin(stride):1.68+stairs+speed*.034*Math.sin(stride*2)
  }
 };return api
}
