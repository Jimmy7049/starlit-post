// Rising turbulence sampled in a small heat field, then projected at the grate.
const size=256,high=144;
const values=new Float32Array(65536);
let seed=84;
for(let j=0;j<values.length;j++)values[j]=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),p=i&255,q=(i+1)&255,a=(j&255)*256,b=((j+1)&255)*256;
 let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
 return (values[a+p]*(1-u)+values[a+q]*u)*(1-v)+(values[b+p]*(1-u)+values[b+q]*u)*v
}
const surface=document.createElement('canvas');surface.width=size;surface.height=high;
const brush=surface.getContext('2d'),frame=brush.createImageData(size,high);
function heat(t){
 const rgb=frame.data;
 for(let j=0;j<high;j++){
  const v=j/high,f=v*3.25-t*2.66;
  for(let i=0;i<size;i++){
   const u=i/size,k=((high-1-j)*size+i)*4;
   const warp=noise(u*7.2+t*.31,f)*.128+noise(15*u,f*2)*.041+noise(37*u,f*4)*.016;
   const x=u+(warp-.09)*(.55+v*2),a=Math.abs(u*2-1);
   const detail=noise(57*x,6*f);
   const plume=noise(x*14,f*.7)*.67+noise(x*29,f*1.5)*.29+detail*.142;
   const base=.47-.32*a*a+.088*Math.cos(u*28)+.052*Math.sin(u*62);
   let h=(base-v)*.86+plume-.427;
   h=Math.max(0,Math.min(h,(1-v)*3,(1-a)*4,v*6+detail*.07));
   const edge=Math.exp(-((h-.17)**2)*70);
   rgb[k]=255;rgb[k+1]=25+h*375+edge*36;rgb[k+2]=10+Math.pow(h,3)*360;
   rgb[k+3]=Math.min(243,h*691+edge*49)*Math.min(1,h*20)
  }
 }
 brush.putImageData(frame,0,0)
}
export function fire(c,t,at,p){
 if(p.z>=0||p.z< -7.54)return;
 const slope=(p.x+2.49)/(p.z+7.91);
 if(Math.abs(slope)>4)return;
 const pulse=.89+.07*Math.sin(t*9)+.04*Math.cos(t*13);
 c.save();c.globalCompositeOperation='lighter';
 const glow=(v,r,alpha,h=1)=>{
  if(!v)return;
  c.save();c.translate(v.x,v.y);c.scale(v.s*r,v.s*r*h);
  c.globalAlpha=pulse*alpha;
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'#ffb42b');g.addColorStop(.32,'#ff6e14ac');g.addColorStop(1,'#f0430400');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 };
 glow(at(-2.49,.85,-7.87),2.64,.48,.85);
 glow(at(-2.49,.41,-7.35),1.73,.34,.21);
 const mid=at(-2.49,1.24,-7.84),base=at(-2.49,.89,-7.84);
 if(mid||base){
  heat(t);
  const pos=mid||base,r=pos.s,w=r*1.78/Math.hypot(1,.66*slope);
  const bottom=base?base.y+r*.14:mid.y+r*.47;
  c.globalAlpha=.93;
  c.drawImage(surface,pos.x-w/2,bottom-r*1.035,w,r*1.035)
 }
 for(let j=0;j<29;j++){
  const a=j*2.399,u=(j%7-3)*.208+.079*Math.sin(a+t*3);
  if(Math.abs(u+slope*.18)>.93)continue;
  const lift=(t*(.75+.12*Math.cos(a))+j*.519)%1;
  const spark=at(-2.49+u+.08*Math.sin(t*3+a),.87+lift*.87,-7.83);
  if(spark){c.globalAlpha=1-lift;c.fillStyle='#ffcd59';c.fillRect(spark.x,spark.y,.009*spark.s,.023*spark.s)}
 }
 c.restore()
}
