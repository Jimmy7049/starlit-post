import {Vector3 as V,CatmullRomCurve3,Quaternion,Matrix4} from './three.js'
const tau=Math.PI*2,up=new V(0,1,0)
const smooth=a=>{a=Math.max(0,Math.min(1,a));return a*a*(3-2*a)}
export const stations={slide:{name:'彩虹滑梯',pos:[-5.45,13.5,.68,.19],icon:'star',game:3},coaster:{name:'极光过山车',pos:[5.45,13.5,-.68,.19],icon:'star',game:4}}
function path(rail){
 const cont=[[7.9,1,10],[7.9,1,7],[8,1.5,5],[8,4.6,1],[8,10,-5],[8,14,-15]]
 let top=7,rollStart,rollEnd,loopStart,loopEnd
 if(rail){
  cont.splice(3)
  cont.push([8,4,2],[8,9,-1],[8,15,-3],[10,21,-3.9],[17,26,-1],[23,32,8],
   [27,39,22],[28,47,39],[25,54,52],[19,59,58],[15,62,59],[13,64,58])
  top=cont.length
  cont.push([13,65,55],[13,64,52],[13,61,50],[13,57,49],[13,52,49],
   [13,40,49],[13,26,49],[13,19,49],[13,13,48],[13,8,45],[13,5.6,41])
  loopStart=cont.length
  for(let j=0;j<=40;j++){
   const a=tau*j/40
   cont.push([13-5.1*smooth(j/40),5+10*(1-Math.cos(a)),37-10*Math.sin(a)])
  }
  loopEnd=cont.length-1
  cont.push([7.9,5.2,35])
  rollStart=cont.length
  cont.push([7.9,6,33],[7.9,8,29],[7.9,8.7,25],[7.9,7,21],[7.9,4,17])
  rollEnd=cont.length-1
  cont.push([7.9,2,14.5],[7.9,1.1,12.5],[7.9,1,11])
 }else{
  cont.push([10,15,-20],[15,14.8,-23],[22,14,-22],[27,12,-16],[28,11,-8])
  for(let i=0;i<=32;i++){
   const a=tau*i/32
   cont.push([27-5.5*(1-Math.cos(a)),10-i*.158,1+5.5*Math.sin(a)])
  }
  cont.push([27,4.7,10],[24,4.3,16],[22,4,21],[24,3.8,28],[24,3.5,35],[20,3.2,39],[13,3,38],[10,2.8,32],[10,2.6,25],[10,2,21],[8.5,2.5,17],[7.9,1.15,14],[7.9,1,12])
 }
 const curve=new CatmullRomCurve3(cont.map(([x,y,z])=>new V(rail?x:-x,y,z)),true)
 curve.arcLengthDivisions=cont.length*100
 const lens=curve.getLengths(),length=curve.getLength()
 const distance=i=>lens[i*100]
 const peak=distance(top),roll=rail?[distance(rollStart),distance(rollEnd)]:null
 const tunnel=rail?[distance(3),distance(5)]:null
 const plunge=rail?[distance(top+4),distance(top+6)]:null
 const loop=rail?[distance(loopStart),distance(loopEnd)]:null
 const pos=d=>curve.getPointAt(((d%length)+length)%length/length)
 function frame(d){
  d=(d+length)%length
  const p=pos(d),f=pos(d+.38).sub(pos(d-.38)).normalize()
  let r=f.clone().cross(up).normalize()
  if(rail&&d>peak&&d<roll[0])r=new V(1,0,0).addScaledVector(f,-f.x).normalize()
  const bend=pos(d+2).add(pos(d-2)).addScaledVector(p,-2).dot(r)
  let bank=Math.max(-.54,Math.min(.54,-bend*(rail?1.25:.55)))
  if(rail){
   bank*=1-smooth((d-peak+12)/9)
   bank-=tau*smooth((d-roll[0])/(roll[1]-roll[0]))
  }
  r.applyAxisAngle(f,bank)
  const u=r.clone().cross(f).normalize()
  return {p,r,u,f,pt:(x,h)=>p.clone().addScaledVector(r,x).addScaledVector(u,h)}
 }
 function camera(d,lane,calm){
  const {p,u,f,r,pt}=frame(d)
  const eye=pt(lane,rail?1.03:.83)
  const forward=frame(d+1.15).f.clone().lerp(f,.52).normalize()
  const right=forward.clone().cross(u).normalize(),vertical=right.clone().cross(forward)
  const ori=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(right,vertical,forward.clone().negate()))
  ori.multiply(new Quaternion().setFromAxisAngle(new V(1,0,0),rail?-.15:-.23))
  return {eye,ori,fov:calm?69:rail?81:76}
 }
 return {frame,camera,length,peak,tunnel,plunge,roll,loop,rail}
}
export const routes=[path(false),path(true)]
export function buildPark({face,box,rod,block,glow,at}){
 const arr=v=>v.toArray(),panel=(a,b,c,d,col)=>face(arr(a),arr(b),arr(c),arr(d),col)
 const tube=(a,b,r,c,n=5)=>rod(arr(a),arr(b),r,c,n)
 for(const ride of routes){
  const {rail,length,frame,tunnel}=ride
  const n=Math.ceil(length/(rail?.59:.63))
  for(let i=0;i<n;i++){
   const d=length*i/n,a=frame(d),b=frame(length*(i+1)/n)
   if(rail){
    for(const side of [-1,1]){
     const x=side*.73
     tube(a.pt(x,0),b.pt(x,0),.097,0xff7346,6)
     tube(a.pt(x,.074),b.pt(x,.074),.035,0xffed92,4)
    }
    tube(a.pt(0,-.32),b.pt(0,-.32),.15,0x903249)
    if(i%2===0)tube(a.pt(-.92,-.1),a.pt(.92,-.1),.086,0x94bad2,4)
   }else{
    const hues=[0xe84170,0xff8738,0xffd75a,0x4cdebe,0x399de0,0xa27be5]
    for(let j=0;j<6;j++){
     const x=(j-3)*.38,y=x+.38,v=x=>.16*x*x
     panel(a.pt(x,v(x)),a.pt(y,v(y)),b.pt(y,v(y)),b.pt(x,v(x)),hues[j])
    }
    for(const s of [-1,1]){
     panel(a.pt(s*1.14,.204),b.pt(s*1.14,.204),b.pt(s*1.31,.76),a.pt(s*1.31,.76),0x60bbec)
     tube(a.pt(s*1.31,.76),b.pt(s*1.31,.76),.057,0xffebb6,4)
    }
   }
   const inversion=rail&&a.p.y>5
   if(i%8===0&&!inversion&&!( !rail&&a.p.y>8&&a.p.z>-6&&a.p.x<-17)){
    const p=a.pt(0,-.3)
    tube(new V(p.x,-.35,p.z),p,.16,0x536993)
    for(let s of [-1,1])tube(new V(p.x,p.y-1.05,p.z),a.pt(s*.76,-.13),.075,0x81afa9)
   }
   if(i%6===0)for(const s of [-1,1])glow(...arr(a.pt(s*(rail?.8:1.32),rail?.05:.83)),.22,.76,rail?1:0)
  }
  if(rail){
   const rings=24
   function bore(i,j,out){
    const a=frame(tunnel[0]+(tunnel[1]-tunnel[0])*i/rings),q=tau*j/16
    const radius=out?2.8+.17*Math.cos(3*q+i*.36)+.14*Math.cos(5*q-i)+1.13*(1-i/rings):2.05+.075*Math.sin(i*1.5+q*4)
    return arr(a.pt(Math.cos(q)*radius,.86+Math.sin(q)*radius))
   }
   for(let i=0;i<rings;i++)for(let j=0;j<16;j++){
    for(let k=0;k<=1;k++){
     const v=(x,y)=>bore(i+x,j+y,k)
     face(v(0,0),v(0,1),v(1,1),v(1,0),k?0xdaecff:[0x4a88b4,0x4278a9,0x326792,0x355680,0x407195,0x5095b9][i%6],2,k?.15:.38,k?.09:.41,.92+.14*Math.sin(j*3+i))
    }
    if(i===0||i===rings-1){
     const m=i?i+1:i
     face(bore(m,j,0),bore(m,j+1,0),bore(m,j+1,1),bore(m,j,1),0xeafaff,2)
    }
    if(i%6===0){
     rod(bore(i,j,0),bore(i,j+1,0),.068,0xabefff,5)
     if(j%2===0)glow(...bore(i,j,0),.67,1)
    }
   }
   // Snow banks at the foot of the ice arch.
   for(const sign of [-1,1])for(let j=0;j<4;j++){
    const x=8+sign*(2.72+.38*Math.sin(j)),z=1.18-j*1.66
    const height=4.5+1.4*j+.7*Math.sin(j*5)
    const cap=(a,b)=>[x+1.46*Math.cos(a)*Math.cos(b),height*Math.sin(b)-.1,z+1.93*Math.sin(a)*Math.cos(b)]
    for(let u=0;u<14;u++)for(let v=0;v<6;v++){
     const point=(a,b)=>cap((u+a)*tau/14,(v+b)*tau/24)
     face(point(0,0),point(1,0),point(1,1),point(0,1),0xcce5ff,2,.12,.13,.73+.05*v+.07*Math.cos(u*.45))
    }
   }
   // Braced lift truss on the outside of the bend.
   for(let d=tunnel[1];d<ride.peak-4;d+=4){
    const a=frame(d),b=frame(d+4)
    for(const s of [-1,1]){
     tube(a.pt(1.36*s,-1.3),b.pt(1.36*s,-1.3),.12,0x376081)
     tube(a.pt(1.36*s,-1.3),b.pt(0,-.31),.07,0x698faa)
     tube(a.pt(1.36*s,-1.3),a.pt(0,-.31),.08,0xa1b6c4)
    }
   }
   for(const s of [-1,1])for(let y=0;y<54;y+=6){
    rod([13+s*2.6,y,51],[13+s*2.6,y+6,51],.16,0x407193)
    rod([13+s*2.6,y,51],[13-s*2.6,y+6,51],.07,0x81aabb)
   }
   for(let d=ride.plunge[0]+3;d<ride.plunge[1];d+=6){
    const a=frame(d)
    const v=j=>a.pt(Math.cos(j*tau/16)*3.45,Math.sin(j*tau/16)*3.45)
    for(let j=0;j<16;j++)tube(v(j),v(j+1),.073,j<8?0xffbd55:0x8ee9ff,4)
   }
  }
  const X=rail?7.9:-7.9
  box(X,.42,9.06,3.7,.82,3.6,0x6c3844,1)
  box(X,.87,9.06,3.8,.12,3.65,0xe0eef9)
  block(X,9.06,3.7,3.72);block(X,13.1,3.1,4.4);block(X,5,2.7,4)
  for(let s of [-1,1]){
   box(X+s*1.72,1.91,10.58,.16,3.84,.18,rail?0xe46341:0x3cdacf)
   for(let j=0;j<7;j++)glow(X+s*1.72,1.1+j*.42,10.7,.21)
  }
  box(X,3.81,10.58,3.83,.65,.26,rail?0x92233d:0x11637f)
  box(X,4.19,10.58,3.95,.12,.33,0xedf8ff)
  for(let j=-6;j<=6;j++)glow(X+j*.28,4.28,10.67,.21)
  for(let j=0;j<4;j++)box(X,.1*(4-j),11+j*.29,2.59,.2*(4-j),.3,0x915b40,1)
 }
}

// Compress the altitude above the inversion for an arcade-scale summit.
export const heightAt=y=>Math.min(5000,Math.max(0,y-1)+Math.max(0,y-26)*(5000-64)/39)
export function coasterMotion(route){
 const {length,peak,loop,roll}=route, bottom=loop[0], maxV=150/3.6
 const span=bottom-peak,diveTime=2*span/maxV,lift=5.45
 let elapsed=0,dist=bottom
 return (dt,calm=false,boost=false)=>{
  const prev=elapsed
  elapsed+=dt*(elapsed<lift?(boost?1.18:1):calm?.65:1)
  const t=elapsed-lift
  if(t<0){
   const x=elapsed/lift,r=.18,v=peak/(lift*(1-r))
   return {dist:v*lift*(x<r?x*x/(2*r):x>1-r?1-r-(1-x)**2/(2*r):x-r/2),speed:v*Math.min(1,x/r,(1-x)/r)*(boost?1.18:1),phase:'爬升'}
  }
  if(t<.48)return {dist:peak,speed:0,phase:'登顶'}
  const u=(t-.48)/diveTime
  if(u<1)return {dist:peak+span*u*u,speed:maxV*u,phase:'俯冲',scream:true}
  let left=elapsed-Math.max(prev,lift+.48+diveTime),speed=maxV
  while(left>0&&dist<length){
   const h=Math.min(left,1/120)
   speed=dist<bottom+7?maxV:dist<loop[1]?maxV-24*smooth((dist-bottom-7)/22)+9*smooth((dist-bottom-34)/24):dist<roll[0]?26-10*smooth((dist-loop[1])/4):dist<roll[1]?16:2+14*smooth((length-dist)/7)
   dist+=h*speed;left-=h
  }
  if(dist>=length)return {dist:length,speed:0,phase:'回站'}
  return {dist,speed,phase:dist<bottom+7?'谷底':dist<loop[1]?'倒挂回环':dist<roll[1]?'螺旋翻滚':'减速回站',scream:true}
 }
}
