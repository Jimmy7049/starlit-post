import {media} from './hand.js?v=19';
const $=id=>document.getElementById(id);

const message='愿你惦念的人，今夜也有一盏灯在等。';
function cover(c,image,x,y,w,h,flip=false){
 let iw=image.videoWidth||image.naturalWidth||image.width,ih=image.videoHeight||image.naturalHeight||image.height;
 if(!iw||!ih)return;
 let f=Math.max(w/iw,h/ih);
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x+(flip?w:0),y);c.scale(flip?-1:1,1);
 c.drawImage(image,(w-iw*f)/2,(h-ih*f)/2,iw*f,ih*f);c.restore()
}
function hat(c,pos){
 c.save();c.translate(pos.x,pos.y);c.rotate(.09);
 c.shadowBlur=9;c.shadowColor='#46101466';
 c.beginPath();c.moveTo(-130,5);c.bezierCurveTo(-96,-154,-30,-162,151,-90);
 c.quadraticCurveTo(89,-99,126,4);c.fillStyle='#ca2025';c.fill();
 c.fillStyle='#fff8e4';c.beginPath();c.roundRect(-141,-23,280,47,24);c.fill();
 c.beginPath();c.arc(150,-81,26,0,Math.PI*2);c.fill();c.restore()
}
function paint(card,scene,img,live,wear,stamp){
 const c=card.getContext('2d');
 c.fillStyle='#fff3d9';c.fillRect(0,0,1200,940);
 cover(c,scene,32,32,1136,640);
 if(img){
  c.save();c.translate(293,345);c.rotate(-.055);
  c.shadowColor='#190e0799';c.shadowBlur=22;c.fillStyle='#fffaeb';c.fillRect(-211,-261,422,522);c.shadowBlur=0;
  cover(c,img,-197,-247,394,460,live);
  if(wear)hat(c,wear);
  c.fillStyle='#9c2924';c.font='28px serif';c.textAlign='center';c.fillText('✧    12 · 25    ✧',0,247);c.restore()
 }
 c.textAlign='center';c.fillStyle='#872819';c.font='94px Vibes,serif';c.fillText('Merry Christmas',600,784);
 c.fillStyle='#68432b';c.font='30px "Songti SC",serif';c.fillText($('greeting').value.trim()||message,600,847,stamp?770:1000);
 if(stamp){
  c.save();c.translate(1047,801);c.rotate(.21);
  c.strokeStyle=c.fillStyle='#b64129';c.lineWidth=4;
  for(const r of [84,76]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
  c.font='bold 20px serif';c.fillText('火候刚好',0,46);
  c.rotate(.65);c.beginPath();c.moveTo(0,-26);c.lineTo(0,26);c.stroke();
  c.fillStyle='#efb558';c.beginPath();c.roundRect(-26,-55,52,51,13);c.fill();c.stroke();c.restore()
 }
 c.font='20px serif';c.fillText('✧    星 星 邮 局     ·     2026    ✧',600,901);
}
export function cardModal(show,scene,stamp){
 const wasActive=media.active||media.loading;
 let live=false,raf,dead=false,objectURL,portrait=null,wear=false,seq=0;
 show(`<h2>圣诞合影</h2><canvas width="1200" height="940" id="card"></canvas><input id="greeting" maxlength="26" placeholder="写一句给合影中人的祝福" aria-label="合影祝福"><div id="status">选照片或自拍，和圣诞老人一起入镜。照片只在本机处理。</div><div class="row"><button id="pick" class="pill glass">选一张照片</button><button id="selfie" class="pill glass">打开相机</button><input type="file" id="input" hidden accept="image/*"></div><div class="row"><button id="hat" class="pill glass" hidden>戴圣诞帽</button><a id="save" class="pill gold" download="星星邮局-圣诞夜.png">保存圣诞卡</a></div>`,false,()=>{
  dead=true;freeze();if(objectURL)URL.revokeObjectURL(objectURL)
 });
 const card=$('card'),status=$('status'),save=$('save'),selfie=$('selfie');
 function freeze(){
  live=false;cancelAnimationFrame(raf);selfie.textContent='打开相机';if(!wasActive)media.stop();
 }
 const pos={x:0,y:-155};
 const redraw=()=>paint(card,scene,live?media.cam:portrait,live,wear?pos:null,stamp);
 function moveHat(e){
  if(!wear||!card.hasPointerCapture(e.pointerId))return;
  const box=card.getBoundingClientRect();
  pos.x=Math.min(129,Math.max(-116,(e.clientX-box.left)*1200/box.width-293));
  pos.y=Math.min(124,Math.max(-192,(e.clientY-box.top)*940/box.height-345));
  redraw()
 }
 card.onpointerdown=e=>{if(wear){card.setPointerCapture(e.pointerId);moveHat(e)}};
 card.onpointermove=moveHat;
 card.onlostpointercapture=()=>{if(!live)ready()};
 $('hat').onclick=()=>{wear=!wear;
  status.textContent=wear?'在照片上拖动圣诞帽，调到合适的位置。':live?'准备好后点「拍下合影」。':'合影已就绪。';
  card.style.touchAction=wear?'none':'auto';card.style.cursor=wear?'move':'auto';
  $('hat').textContent=wear?'摘下圣诞帽':'戴圣诞帽';redraw();if(!live)ready()};
 function ready(){
  const v=++seq;save.removeAttribute('href');
  if(objectURL)URL.revokeObjectURL(objectURL);
  card.toBlob(blob=>{if(blob&&!dead&&seq===v){objectURL=URL.createObjectURL(blob);save.href=objectURL}},'image/png')
 }
 function preview(){if(!live||dead)return;redraw();raf=requestAnimationFrame(preview)}
 function taken(){
  if(live){
   portrait=document.createElement('canvas');portrait.width=720;portrait.height=840;
   cover(portrait.getContext('2d'),media.cam,0,0,720,840,true)
  }
  freeze();$('hat').hidden=false;redraw();status.textContent='合影已放进圣诞卡，可以保存到本机了。';save.textContent='保存合影';ready()
 }
 $('greeting').oninput=()=>{if(!live){redraw();ready()}};
 redraw();ready();
 $('pick').onclick=()=>$('input').click();
 $('input').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  const src=URL.createObjectURL(file);
  try{const img=new Image();img.src=src;await img.decode();if(!dead){live=false;portrait=img;pos.x=0;pos.y=-155;taken()}}
  catch{status.textContent='照片无法打开，请改用 JPG 或 PNG。'}finally{URL.revokeObjectURL(src);e.target.value=''}
 };
 selfie.onclick=async()=>{
  if(live)return taken();
  selfie.disabled=true;
  try{await media.start();if(dead)return;live=true;$('hat').hidden=false;preview();selfie.textContent='拍下合影';status.textContent='调整位置，准备好后点「拍下合影」。'}
  catch{status.textContent='相机无法开启，你可以选择本地照片。'}
  finally{selfie.disabled=false}
 };
 save.onclick=e=>{if(!live&&!save.hasAttribute('href')){e.preventDefault();status.textContent='正在制作图片，请稍后再点保存。';return}if(live){e.preventDefault();taken();status.textContent='照片已定格，再点一次保存合影。'}}
}
