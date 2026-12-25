import {award} from './shop.js'
import {impress} from './stamp.js'
import {deck} from './mail.js'
const $=id=>document.getElementById(id)
let store
try{store=localStorage}catch{}
const read=deck(store),key='snow.passport.1'
export const trails={
 post:['红邮筒','雪夜盖戳','✉','初雪'],
 plaza:['中央广场','手套找伴','❄','相逢'],
 cabin:['星星邮局','小小分信员','✦','灯火'],
 north:['极光观景点','连星成画','☾','极光']
}
const all=Object.keys(trails)
let got={}
try{const data=JSON.parse(store?.getItem(key))||{}
 for(const id of all)if(typeof data[id]==='string'&&/^[0-9./-]{6,12}$/.test(data[id]))got[id]=data[id]}catch{}
const count=()=>all.filter(k=>got[k]).length
const shuffle=a=>{for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function festival(show,lead,sound){
 function mail(){
  let [title,who,a,b]=read()
  show(`<small class="folio">雪 村 来 信　 /　星 星 邮 局</small><h2>${title}</h2><p>亲爱的你，</p><p>${a}</p><p>${b}</p><footer>—— ${who}</footer><div class="row"><button id="another" class="ink">再拆一封</button><button id="press" class="ink red">去盖邮戳</button></div>`,true)
  $('another').onclick=mail;$('press').onclick=()=>play('post')
 }
 function go(k){$('modal').close();lead(k,true)}
 function attach(){
  $('body').insertAdjacentHTML('beforeend',`<div class="festival"><div>雪村集章之旅 <button id="album">集章册　${count()} / 4 ›</button></div><section>${all.map(k=>{let [spot,name,icon]=trails[k];return `<button data-trip="${k}"><i>${got[k]?'✓':icon}</i><span>${name}<small>${spot}</small></span></button>`}).join('')}</section></div>`)
  $('album').onclick=album
  document.querySelectorAll('[data-trip]').forEach(b=>b.onclick=()=>go(b.dataset.trip))
 }
 function album(){
  show(`<h2>雪村集章册</h2><small>已收集 ${count()} / 4　·　点邮戳前往活动</small><div class="passport">${all.map(k=>`<button data-medal="${k}" class="${got[k]?'done':''}"><strong>${trails[k][2]}</strong>${trails[k][3]}<small>${got[k]||trails[k][1]}</small></button>`).join('')}</div><div class="row"><button class="ink" id="backmap">看地图</button><button class="ink red" id="savebook">保存集章册</button></div>`,true)
  document.querySelectorAll('[data-medal]').forEach(b=>b.onclick=()=>go(b.dataset.medal))
  $('backmap').onclick=()=>$('map').click()
  $('savebook').onclick=()=>{
   let c=document.createElement('canvas');c.width=1080;c.height=1350
   let g=c.getContext('2d');g.fillStyle='#fff4da';g.fillRect(0,0,1080,1350);g.strokeStyle='#aa7145';g.lineWidth=3;g.strokeRect(37,37,1006,1276)
   g.textAlign='center';g.fillStyle='#73342a';g.font='64px serif';g.fillText('雪 村 集 章 册',540,180)
   all.forEach((k,i)=>{
    g.save();g.translate(305+i%2*470,465+445*Math.floor(i/2));g.rotate(i%2?.12:-.12)
    g.fillStyle=g.strokeStyle=got[k]?'#9d362c':'#cdbca0'
    for(let r of [168,157]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
    g.font='86px serif';g.fillText(trails[k][2],0,-28);g.font='bold 43px serif';g.fillText(trails[k][3],0,37);g.font='26px serif';g.fillText(got[k]||'待收集',0,94);g.restore()
   })
   g.font='32px serif';g.fillText('✦　星 星 邮 局　 /　 '+count()+' · 4　✦',540,1210)
   show(`<h2>集章纪念照</h2><img id="souvenir" alt="雪村集章册原图"><small>手机可长按上图保存</small><div class="row"><button id="backbook" class="ink">返回集章册</button><a class="ink red" id="bookpng" download="星星邮局-集章册.png">下载原图</a></div>`,true)
   $('souvenir').src=$('bookpng').href=c.toDataURL()
   $('backbook').onclick=album
  }
 }
 function play(k){
  const [spot,name,icon,mark]=trails[k]
  show(`<small class="folio">已到达　·　${spot}</small><h2>${name}</h2><div id="game" data-track="${({post:'sky',plaza:'hide',cabin:'sling',north:'sky'})[k]}"></div><div id="say" role="status"></div><div class="row" id="choices"><button class="ink" id="backmap">返回地图</button>${k==='post'?'<button id="moremail" class="ink red">拆一封信</button>':''}</div>`,true)
  $('backmap').onclick=()=>$('map').click()
  if($('moremail'))$('moremail').onclick=mail
  const game=$('game'),say=t=>$('say').textContent=t
  let paid=false
  function finish(){
   if(paid)return;paid=true;award(1)
   got[k] ||= new Date().toLocaleDateString('zh-CN')
   let saved=false
   try{store.setItem(key,JSON.stringify(got));saved=true}catch{}
   if(k==='post'){
    const ink=game.querySelector('.target')
    ink.classList.add('inked');ink.textContent='★ 初雪 ★\n'+got[k].slice(5)+'\n星星邮局'
    $('sealnow').textContent='✓ 已盖好'
   }else sound('seal')
   if(k!=='post')game.innerHTML=`<div class="imprint"><strong>${icon}</strong>${mark} · 星星邮局<small>${got[k]}</small></div>`
   say((count()===4?'四枚邮戳集齐啦！':'已收下「'+mark+'」邮戳　'+count()+' / 4')+(saved?'':' · 仅本次保留'))
   $('choices').innerHTML='<button class="ink" id="booklet">集章册</button><button class="ink" id="again">'+(k==='post'?'拆信':'再玩一次')+'</button><button class="ink red" id="nexttrip">'+(count()===4?'回地图':'下一站')+'</button>'
   $('booklet').onclick=album;$('again').onclick=k==='post'?mail:()=>play(k)
   $('nexttrip').onclick=()=>count()===4?$('map').click():go(all.find(i=>!got[i]))
  }
  if(k==='post'){
   game.innerHTML='<div class="postcard"><span>寄给下一位来到雪村的人</span><button class="target" aria-label="盖邮戳">盖邮戳</button><div>愿你走过的雪地，<br>也有人循着脚印来。</div></div><button class="ink red" id="sealnow">按下印章</button>'
   say('点虚线圈盖戳，开启手势后也可右手张掌。')
   const target=game.querySelector('.target')
   $('sealnow').onclick=target.onclick=()=>{
    $('sealnow').disabled=true
    impress(target,sound,()=>{finish();return $('booklet')})
   }
  }
  if(k==='plaza'){
   const pairs=shuffle([0,1,2,0,1,2]);let first=null,n=0,locked=false
   game.innerHTML='<div class="pairs">'+pairs.map((v,i)=>`<button aria-label="手套 ${i+1}">?</button>`).join('')+'</div>'
   say('翻开两只手套，把相同花纹的配成一双。')
   game.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
    if(locked||b.disabled)return
    b.innerHTML='<svg viewBox="0 0 64 72"><path fill="'+['#a54132','#276561','#384b78'][pairs[i]]+'" d="M17 55L4 35Q1 20 15 27L18 32V17C18 -3 56 -3 56 18V43L51 55ZM14 58H54V68H14Z"/><text x="36" y="38" font-size="22" fill="white" stroke="none" text-anchor="middle">'+['★','❄','♥'][pairs[i]]+'</text></svg>';b.disabled=true
    if(first===null){first={b,i};return}
    const a=first;first=null
    if(pairs[a.i]===pairs[i]){n++;say('已配好 '+n+' / 3 双');if(n===3)finish()}
    else{locked=true;say('花纹不同，再找找看。');setTimeout(()=>{for(const x of [a.b,b]){x.textContent='?';x.disabled=false}locked=false},850)}
   })
  }
  if(k==='cabin'){
   const items=shuffle([['给守着炉火的人','壁炉'],['给树顶最亮的星','星光树'],['给等极光的人','观景点'],['给烤棉花糖的朋友','壁炉']])
   game.innerHTML='<div class="parcel"></div><div class="sort">'+['星光树','壁炉','观景点'].map(t=>'<button class="ink">'+t+'</button>').join('')+'</div>'
   const update=()=>{game.firstChild.textContent='✉　'+items[0][0];say('按信封选投递地点　'+(4-items.length)+' / 4')}
   update();game.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    if(b.textContent!==items[0][1])return say('再看看信封上的线索，换个地点试试。')
    items.shift();items.length?update():finish()
   })
  }
  if(k==='north'){
   const points=[[18,43],[50,14],[82,43],[82,80],[18,80]],order=[0,1,2,3,4,0],line=[]
   game.innerHTML='<div class="stars"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline stroke="#ffde8a" stroke-width="1"/></svg>'+points.map(([x,y],i)=>`<button style="left:${x}%;top:${y}%">${i+1}</button>`).join('')+'</div>'
   say('按 1 到 5 连起星星，再回到 1，画一间小屋。')
   game.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
    if(line.length===6)return; if(order[line.length]!==i)return say('下一颗星是 '+(order[line.length]+1))
    b.classList.add('lit');line.push(points[i]);game.querySelector('polyline').setAttribute('points',line.join(' '))
    if(line.length===6){say('小屋亮灯了！');setTimeout(()=>{if(game.isConnected)finish()},650)}
    else say('下一颗星是 '+(order[line.length]+1))
   })
  }
 }
 return {attach,mail,play}
}
