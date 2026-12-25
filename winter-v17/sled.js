// Camera-relative hitch, paired huskies and two offset running cycles.
export function drawTeam(g,w,h,walk,t){
 const {speed,phase,p}=walk
 const unit=Math.min(w*.00203,h*.00147),yaw=walk.lean||0
 g.save()
 g.translate(w/2,h*.718)
 g.scale(unit,unit)
 const line=(x,y,a,b,r,c)=>{g.strokeStyle=c;g.lineWidth=r;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
 const oval=(x,y,a,b,c,angle=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,angle,0,Math.PI*2);g.fill()}
 const triangle=(x,y,a,b,u,v,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineTo(u,v);g.fill()}
 for(const side of [-1,1]){
  const x=side*58+yaw*34,y=side*4+speed*4*Math.sin(phase*1.32+side),q=phase*1.38+side*.65
  const coat=side<0?'#29374b':'#914528',light=side<0?'#637992':'#ce7646',white='#fff3d9'
  oval(x,y+35,38,49,'#16375455',-.3)
  g.save();g.translate(x,y);g.rotate(yaw*.18)
  for(const s of [-1,1]){
   for(let j=0;j<2;j++){
    const a=q+(s>0?Math.PI:0)+j*Math.PI,b=Math.sin(a)*speed
    const knee=17+j*16+b*9,toe=knee+19-Math.max(0,Math.cos(a))*12*speed
    line(s*12,j*26-15,s*20,knee,11,light);line(s*20,knee,s*19,toe,9,white);oval(s*19,toe,6,5,white)
    if(speed>.25)for(let i=0;i<6;i++){const u=(t*2.8+i*.166+j*.4)%1;oval(s*(18+u*(15+i*6)),toe+u*41-26*Math.sin(u*3.14),2+u,2,'#f5ffffad')}
   }
  }
  oval(0,-14,24,34,white);oval(0,-7,21,34,light)
  for(const s of [-1,1]){
   triangle(s*20,-47,s*21,-76,s*2,-52,coat)
   triangle(s*17,-52,s*19,-68,s*8,-52,light)
   triangle(s*14,-49,s*27,-26,s*10,-30,white)
  }
  oval(0,-43,22,20,coat);oval(0,-50,5,9,light)
  line(-19,-28,19,-28,9,side<0?'#ed5544':'#1586a8')
  oval(0,5,23,38,coat);oval(0,15,26,24,light);oval(0,24,22,15,white)
  for(const s of [-1,1]){
   line(s*20,-13,-s*21,13,6,'#3d2130');line(s*20,-13,-s*21,13,3,'#fba338')
  }
  oval(0,0,5,5,'#fff6ba')
  const sway=Math.sin(t*4+side)*8+speed*6*Math.sin(q)
  g.beginPath();g.moveTo(0,23);g.bezierCurveTo(side*27,41,side*40+sway,-1,side*26+sway,-7);g.lineWidth=13;g.strokeStyle=coat;g.stroke()
  line(side*26+sway,-7,side*21+sway,-10,11,white)
  g.restore()
  line(x,y,side*108,157,4,'#502831');line(x,y,side*108,157,1.7,'#ffd06f')
 }
 g.translate(0,125+Math.sin(phase)*speed*2)
 for(const s of [-1,1]){
  line(s*130,75,s*162,-28,15,'#472022');line(s*130,75,s*162,-28,8,'#ab6238')
  line(s*162,-28,s*149,-40,11,'#ffd37a')
 }
 line(-141,10,141,10,25,'#522229');line(-141,7,141,7,14,'#b66b37')
 for(let i=-2;i<=2;i++)oval(i*54,6,4,4,'#ffe1a5')
 g.restore()
}
