// Reuse the same photographic material samples in both depth renderers.
const load=async name=>{const im=new Image();im.src='./'+name+'.webp';await im.decode();return im};
export async function decor(){
 const [atlas,sky,fir,wreath]=await Promise.all(['materials','polar','fir','wreath'].map(load));
 const sw=atlas.width/2,sh=atlas.height/2;
 function surface(x,y){
  const c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(atlas,x*sw+9,y*sh+9,sw-18,sh-18,0,0,512,512);
  return c
 }
 const knit=surface(1,1),pine=surface(0,0),snow=surface(1,0),windowpane=surface(0,1);
 const tree=document.createElement('canvas');tree.width=tree.height=512;
 tree.getContext('2d').drawImage(fir,2,1,508,510);
 const horizon=document.createElement('canvas');horizon.width=4096;horizon.height=1024;
 const c=horizon.getContext('2d');
 c.drawImage(sky,2048,0,2048,1024);
 c.translate(2048,0);c.scale(-1,1);c.drawImage(sky,0,0,2048,1024);
 return {wreath,horizon,pine,snow,windowpane,tree,knit}
}
export function bloom(){
 const small=document.createElement('canvas'),a=small.getContext('2d');
 const filtered=document.createElement('canvas'),b=filtered.getContext('2d');
 return (full,ctx,w,h,refresh)=>{
  if(refresh||!small.width){
   small.width=filtered.width=Math.max(64,Math.round(w/5));
   small.height=filtered.height=Math.max(40,Math.round(h/5));
   a.filter='contrast(170%) brightness(90%)';a.drawImage(full,0,0,small.width,small.height);
   b.filter='blur(5px)';b.drawImage(small,0,0)
  }
  ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.19;
  ctx.drawImage(filtered,0,0,w,h);ctx.restore()
 }
}
