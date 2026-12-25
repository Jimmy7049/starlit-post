import {impress} from './stamp.js'
const $=id=>document.getElementById(id);
export function keepsake(show,image,place,letGo,sound){
 let wasClosed=false,url,serial=0;
 show(`<h2>雪夜明信片</h2>
 <div id="book">
  <div id="page">
   <div id="front"><canvas id="print"></canvas><img id="stampPhoto" alt="已盖戳的雪夜明信片" hidden></div>
   <div id="backcard">
    <div class="post-title">星星邮局 <small>· 12.25</small></div>
    <textarea maxlength="42" rows="3" id="wish" placeholder="写给此刻想念的人…" aria-label="祝福语"></textarea>
    <input id="signature" aria-label="署名" maxlength="10" placeholder="你的署名（可选）">
    <button id="seal">盖邮戳</button>
   </div>
  </div>
 </div>
 <div id="tips">点照片翻到背面，写下你的祝福</div>
 <div class="row" id="cardtools"><button class="pill glass" id="turn">写祝福</button>
 <a class="pill glass" id="raw" download="星星邮局-风景.png">存原图</a>
 <a class="pill gold" id="download" download="星星邮局-雪夜明信片.png">保存贺卡</a>
 <button id="fly" class="pill gold" hidden>放飞祝福</button></div>`,false,()=>{wasClosed=true;if(url)URL.revokeObjectURL(url)});
 const card=$('print'),ctx=card.getContext('2d'),page=$('page'),seal=$('seal'),wish=$('wish'),signed=$('signature');
 const message=()=>wish.value.trim()||'愿你回家的路上，一直有灯亮着。';
 const tall=image.width/image.height<.88;
 const H=tall?1320:720;
 card.width=1200;card.height=H+388;
 $('book').classList.toggle('tall',tall);
 $('raw').href=image.toDataURL('image/png');
 let stamped=false;
 function compose(){
  ctx.fillStyle='#fff6e2';ctx.fillRect(0,0,1200,card.height);
  const scale=Math.max(1132/image.width,H/image.height);
  ctx.save();ctx.beginPath();ctx.rect(34,34,1132,H);ctx.clip();
  ctx.drawImage(image,600-image.width*scale/2,34+H/2-image.height*scale/2,image.width*scale,image.height*scale);ctx.restore();
  ctx.textAlign='center';ctx.fillStyle='#872c21';ctx.font='84px Vibes, Georgia,serif';ctx.fillText('Merry Christmas',600,H+135,753);
  ctx.fillStyle='#4b3024';ctx.font='34px "Songti SC",serif';
  const lines=[''];
  for(const s of message().replace(/\n+/g,' ')){
   if(s==='\n'||ctx.measureText(lines.at(-1)+s).width>943)lines.push('');
   if(s!=='\n')lines[lines.length-1]+=s
  }
  lines.slice(0,3).forEach((s,i)=>ctx.fillText(s,600,H+198+(3-Math.min(3,lines.length))*22+i*47));
  ctx.font='25px serif';ctx.fillStyle='#98633d';ctx.fillText('星星邮局   ·   '+place+'    /    12.25'+(signed.value?'       '+signed.value:''),600,H+348);
  if(stamped){
   ctx.save();ctx.translate(1045,H+137);ctx.rotate(-.27);ctx.lineWidth=4;ctx.strokeStyle=ctx.fillStyle='#ad382b';
   for(const r of [80,72]){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke()}
   ctx.font='bold 24px serif';ctx.fillText('星星邮局',0,9);
   ctx.font='21px serif';ctx.fillText('✧  12.25  ✧',0,46);ctx.fillText('★',0,-27);ctx.restore()
  }
  $('stampPhoto').hidden=true;const v=++serial;$('download').removeAttribute('href');
  card.toBlob(blob=>{if(!blob||wasClosed||v!==serial)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);$('download').href=url;if(stamped){$('stampPhoto').src=url;$('stampPhoto').hidden=false}},'image/png')
 }
 function flip(reverse){
  page.classList.toggle('flip',reverse);
  $('turn').textContent=reverse?'看正面':stamped?'改祝福':'写祝福';
  $('tips').textContent=reverse?'写好后点右下角盖邮戳':stamped?'已盖戳 · 可长按图片保存或放飞祝福':'点照片翻到背面，写下你的祝福';
  $('fly').hidden=!stamped||reverse;
  $('raw').hidden=reverse||stamped;$('download').hidden=reverse;
  if(!reverse)compose();
  $('backcard').inert=!reverse
 }
 $('turn').onclick=()=>flip(!page.classList.contains('flip'));
 card.onclick=()=>flip(true);
 $('download').onclick=e=>{if(!e.currentTarget.href){e.preventDefault();$('tips').textContent='正在生成贺卡，请稍后再点保存。'}};
 wish.oninput=signed.oninput=()=>{stamped=false;seal.classList.remove('sealed');seal.textContent='盖邮戳';seal.disabled=false};
 seal.onclick=async()=>{
  $('turn').disabled=wish.readOnly=signed.readOnly=true
  await impress(seal,sound,()=>{
   stamped=true;seal.classList.add('sealed');seal.textContent='★\n星星邮局\n12.25'
  })
  if(wasClosed||!seal.isConnected)return
  $('turn').disabled=wish.readOnly=signed.readOnly=seal.disabled=false
  flip(false)
 }
 $('fly').onclick=()=>{const text=message();$('modal').close();letGo(text)};
 flip(false)
}
export function releaseWish(text){
 document.getElementById('skywish')?.remove();
 const holder=document.createElement('div');holder.id='skywish';document.body.appendChild(holder);
 const line=document.createElement('span');line.textContent=text;holder.appendChild(line);
 for(let j=0;j<85;j++){
  const p=document.createElement('i');holder.appendChild(p);
  const x=85*Math.random()-42.5,y=65*Math.random()-43;
  p.animate([{transform:'translate(0,32vh) scale(0)',opacity:0},{opacity:1,offset:.42,transform:'translate(0,0) scale(1)'},{transform:'translate('+x+'vw,'+y+'vh) scale(.15)',opacity:0}],{delay:Math.random()*600,duration:2900+1250*Math.random(),easing:'ease-in-out',fill:'both'})
 }
 setTimeout(()=>holder.remove(),5800)
}
