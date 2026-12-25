export function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function materials(assets){
 const rand=rng(322),s=document.createElement('canvas');s.width=s.height=512;
 const c=s.getContext('2d',{willReadFrequently:true}),images=[];
 function save(){images.push(c.getImageData(0,0,512,512).data);c.clearRect(0,0,512,512)}
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
 const dot=(x,y,r,t)=>{c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const outline=(padding,t,l=3)=>{c.lineWidth=l;c.strokeStyle=t;c.strokeRect(padding,padding,512-padding*2,512-padding*2)};
 rect(0,0,512,512,'#eee7d8');
 for(let i=0;i<1600;i++){
  const y=rand()*512;c.strokeStyle='rgba(58,30,16,'+rand()*.12+')';c.lineWidth=rand()*2.4;
  c.beginPath();c.moveTo(0,y);c.bezierCurveTo(rand()*250,y+rand()*11-6,346,y-10*rand(),512,y);c.stroke()
 }save();
 const noise=c.createImageData(512,512);
 for(let i=0;i<noise.data.length;i+=4){
  const x=i/4%512,y=Math.floor(i/2048),v=232+rand()*30+Math.sin(.06136*x+Math.cos(.07363*y))*4+Math.sin(.02454*y)*6;
  noise.data.set([v,v,v,255],i)
 }c.putImageData(noise,0,0);save();
 rect(0,0,512,512,'#711d16');outline(11,'#d7954f',12);outline(26,'#ffc77f',4);
 c.textAlign='center';c.fillStyle='#ffe4a0';c.shadowBlur=12;c.shadowColor='#ff8333';
 c.save();c.scale(1,3.6);c.font='bold 40px Georgia,serif';c.fillText('STAR POST OFFICE',256,77,425);c.restore();
 c.save();c.scale(.47,3.8);c.font='600 32px "Songti SC",serif';c.fillText('✦   星 星 邮 局   ✦',544,112);c.restore();c.shadowBlur=0;save();
 dot(256,256,255,'#632611');dot(256,256,236,'#ef9e42');dot(256,256,220,'#ffdf8d');
 c.save();c.translate(256,256);
 for(let i=0;i<12;i++){c.rotate(Math.PI/6);rect(-6,-209,12,28,'#722d1a')}
 c.rotate(-.6);rect(-9,-148,18,154,'#4d231d');c.rotate(1);rect(-9,-106,18,118,'#4d231d');c.restore();dot(256,256,19,'#8a3724');save();
 rect(0,0,512,512,'#b51d24');outline(15,'#efa542',9);rect(57,68,398,75,'#e6923d');rect(64,78,384,59,'#300f14');
 c.strokeStyle='#ffcb63';c.lineWidth=12;c.strokeRect(138,205,236,143);c.beginPath();c.moveTo(138,207);c.lineTo(256,291);c.lineTo(374,207);c.stroke();
 c.font='bold 52px Georgia';c.fillStyle='#ffcf76';c.fillText('P O S T',256,449);save();
 for(let j=0;j<12;j++){
  rect(j*43,0,44,512,'hsl(21,57%,'+(rand()*10+32)+'%)');
  for(let k=0;k<82;k++)rect(j*43+rand()*43,rand()*512,1,160,'#210d0021');
  rect(j*43,0,2,512,'#321715');rect(j*43+2,0,2,512,'#e79352')
 }
 for(let y of [23,415]){rect(0,y,512,49,'#622e19');rect(0,y,512,3,'#e79c64');rect(0,y+48,512,5,'#301913')}
 for(let y of [62,411]){rect(0,y,132,15,'#271b20');for(let j=9;j<132;j+=53)dot(j,y+6,4,'#cd8c41')}
 save();
 const g=c.createRadialGradient(256,288,15,256,260,350);g.addColorStop(0,'#fffbd7');g.addColorStop(.57,'#ffc358');g.addColorStop(1,'#a54216');rect(0,0,512,512,g);
 for(let i=0;i<110;i++)dot(rand()*512,rand()*512,rand()*14,'#fff0b640');
 for(let k=0;k<2;k++){c.save();if(k){c.translate(512,0);c.scale(-1,1)}
 c.fillStyle='#a5421c77';c.beginPath();c.moveTo(0,0);c.lineTo(147,0);c.lineTo(36,321);c.lineTo(74,512);c.lineTo(0,512);c.fill();c.restore()}
 outline(9,'#63331e',18);rect(243,0,26,512,'#6a321b');rect(0,235,512,24,'#6a321b');save();
 const night=c.createLinearGradient(0,0,0,510);
 night.addColorStop(0,'#051430');night.addColorStop(.48,'#086d88');night.addColorStop(1,'#bcabda');rect(0,0,512,512,night);
 for(let j=0;j<18;j++){
  const x=rand()*512,h=rand()*280+60;
  for(let k=0;k<4;k++){
   const y=501-h+k*h/4; c.fillStyle='#102b49';c.beginPath();c.moveTo(x,y);c.lineTo(x-h*.21,y+h*.51);c.lineTo(x+h*.21,y+h*.51);c.fill()
  }
 }
 for(let i=0;i<160;i++)dot(rand()*512,rand()*512,rand()*3,'#e0f5ffb0');
 save();

 const pixels=surf=>surf.getContext('2d').getImageData(0,0,512,512).data;
 const timber=pixels(assets.pine),powder=pixels(assets.snow);
 for(let i=0;i<timber.length;i+=4){
  const t=timber[i]*.65+timber[i+1]*.35;
  const frost=powder[i]*.62+powder[i+1]*.38;
  for(let j=0;j<3;j++){
   images[0][i+j]=70+1.08*t;
   images[1][i+j]=66+frost*.798;
   images[5][i+j]*=.42+timber[i]*.0038
  }
 }
 c.drawImage(assets.windowpane,0,0);
 c.globalCompositeOperation='screen';rect(0,0,512,512,'#ee82213a');c.globalCompositeOperation='source-over';
 outline(6,'#361713',13);
 for(let x of [165,337]){
  rect(x,0,13,512,'#3f271b');rect(x+13,0,3,512,'#f1ba74')
 }
 rect(0,225,512,16,'#382115');rect(0,241,512,3,'#f8b55e');
 images[6]=c.getImageData(0,0,512,512).data;
 c.drawImage(assets.horizon,2530,329,637,694,0,0,512,512);
 for(let x of [-98,127,315])c.drawImage(assets.tree,x,284,245,369);
 images[7]=c.getImageData(0,0,512,512).data;
 images.push(pixels(assets.tree));
 c.clearRect(0,0,512,512);c.drawImage(assets.wreath,0,0,512,512);save();

 // V0.5: add restrained multi-scale surface breakup to the existing, original materials.
 // The reference package informed the material workflow only; none of its assets are copied.
 const breakup=(data,kind)=>{
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   const i=(y*512+x)*4;
   const grain=(Math.sin(x*.17+Math.sin(y*.09)*2.1)+Math.sin(y*.23+x*.035)+Math.sin((x+y)*.61))*.5;
   const fleck=rand();
   const amount=kind==='snow' ? grain*5.4+(fleck>.992?10:0) : grain*3.1+(fleck>.997?7:0);
   for(let c=0;c<3;c++)data[i+c]=Math.max(0,Math.min(255,data[i+c]+amount));
  }
 };
 breakup(images[0],'wood');
 breakup(images[1],'snow');
 return images
}
