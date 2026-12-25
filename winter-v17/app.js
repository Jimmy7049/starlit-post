import {radio} from './radio.js'
import {award,storeFront} from './shop.js'
import {motionAudio} from './motion-audio.js'
import {soundtrack,titles} from './soundtrack.js'
import {stations} from './rails.js';

import {courier} from './courier.js';
import {festival,trails} from './games.js';
import {plan,stops} from './atlas.js';
import {keepsake,releaseWish} from './keepsake.js';
import {world} from './world.js?v=20';
import {media} from './hand.js?v=20';
import {cardModal} from './card.js?v=19';
const $=id=>document.getElementById(id),icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const doc=document.body,modal=$('modal'),enter=$('enter'),gesture=$('gesture');
let scene='home',moving=false,spread=false,cleanup=null,toastTimer,ignoreUntil=0;
function toast(text){clearTimeout(toastTimer);$('toast').textContent=text;toastTimer=setTimeout(()=>$('toast').textContent='',3800)}
function show(content,paper=false,dispose=null){
 cancelGuide();afterWalk=null;world.walk.stop();cleanup?.();cleanup=dispose;modal.classList.toggle('paper',paper);$('body').innerHTML=content;modal.scrollTop=0;
 if(!modal.open)modal.showModal()
}
$('dismiss').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal&&(!e.target.matches(':hover')||e.clientX<modal.getBoundingClientRect().left||e.clientX>modal.getBoundingClientRect().right||e.clientY<modal.getBoundingClientRect().top||e.clientY>modal.getBoundingClientRect().bottom))modal.close()};
modal.onclose=()=>{if(modal.open)return;cleanup?.();cleanup=null;$('body').replaceChildren();ignoreUntil=performance.now()+900;render()};
const walk=world.walk,side=$('side'),meter=$('meter');
let activity='',elapsed=0,warmed=false,stamp=false,clock=0,afterWalk=null;
const spots={hearth:[-2.49,-5.77,0,-.367],santa:[2.36,-5.07,0,.02],exit:[0,3.66,Math.PI,.04],room:[0,-1.91,0,-.06]};
let quest=false,destination=null,atDoor=false;
function cancelGuide(){quest=false;destination=null;atDoor=false;$('route').hidden=true}
function locate(){
 if(scene==='tree')return '星光树';
 if(world.area==='hearth')return '暖炉旁';
 if(world.area==='santa')return '圣诞老人身边';
 if(walk.p.z<0)return '木屋里';
 const near=Object.values(stops).find(({pos})=>Math.hypot(walk.p.x-pos[0],walk.p.z-pos[1])<2.25);
 return near?.name||'雪村漫游'
}
function harness(enabled){
 walk.p.sled=enabled;walk.p.pitch=enabled?-.09:.12
 $('sledName').textContent=enabled?'下雪橇':'狗拉雪橇'
 $('lap').hidden=!enabled
 doc.classList.toggle('sled',enabled)
}
$('sled').onclick=()=>{
 halt();walk.stop();harness(!walk.p.sled);doc.classList.add('exploring');render()
 toast(walk.p.sled?'点「雪原兜风」或自己驾驶':'已下雪橇，可以步行探索')
}
$('lap').onclick=()=>{
 halt();if(!walk.sledLap()){toast('请先移到雪地中间');return}
 destination='lap';total=distance();$('route').hidden=false;guideStep();render()
}
let platform=null
function stationHere(){
 if(scene!=='home'||walk.walking||moving)return null
 return Object.keys(stations).find(id=>Math.hypot(walk.p.x-stations[id].pos[0],walk.p.z-stations[id].pos[1])<2.15)||null
}
setInterval(()=>{const id=stationHere();if(walk.p.sled&&((walk.p.z<2.85&&Math.abs(walk.p.x)<2)||scene==='tree')){harness(false);render()}if(platform!==id){platform=id;render()}},130)
const places={...stops,lap:{name:"雪原兜风",pos:[0,15.8]},exit:{pos:spots.exit,name:'屋外雪地'},room:{pos:spots.room,name:'木屋大厅'}};
let total=0;
function distance(){
 let {x,z}=walk.p,d=0;
 for(const [a,b] of walk.pathPoints){d+=Math.hypot(x-a,z-b);x=a;z=b}
 return d
}
function guideStep(){
 if(!destination||!walk.walking||moving)return;
 const {x,z,yaw}=walk.p,[u,v]=walk.pathPoints[0]||[x,z],r=Math.atan2(x-u,z-v)-yaw;
 const d=distance(),dir=d<.12?'转向中':Math.cos(r)<-.6?'转身':Math.cos(r)>.94?'↑ 直行':Math.sin(r)>0?'↖ 左转':'↗ 右转';
 const bar=$('route');
 bar.textContent=(atDoor?'先到门口 · ':'')+(quest?trails[destination][1]:places[destination].name)+'　'+dir+'　'+Math.ceil(d)+' m';
 bar.style.setProperty('--done',100*(1-d/total)+'%')
}
setInterval(guideStep,125);
function lead(id,play=false){
 if(scene==='tree')setScene('home');
 halt();destination=id;quest=play;
 const stop=places[id];atDoor=!!(stop.room&&!walk.p.angle);
 const here=atDoor?stops.cabin.pos:stop.pos;
 if(!walk.go(...here)){cancelGuide();toast('这条路暂时不通，请移到路中间再试。')}
 else{
  $('route').hidden=false;
  total=Math.max(.01,distance());guideStep();
  doc.classList.add('exploring')
 }
 render()
}
function arrive(){
 if(!destination||walk.walking||moving)return;
 if(atDoor&&world.gate){
  $('route').textContent='✦　请推开门，继续前往'+stops[destination].name;
  return
 }
 const id=destination,play=quest,stop=places[id];cancelGuide();
 if(Math.hypot(walk.p.x-stop.pos[0],walk.p.z-stop.pos[1])>.08)return;
 if(id==='room'||id==='exit')afterWalk=null;
 if(id==='lap'){award(2);toast('绕完一圈，回到中央广场！');return}
 if(stations[id]){harness(false);openPark(stations[id].game);return}
 if(play){events.play(id);return}
 if(id==='post'){letter();return}
 if(id==='pine'){setScene('tree');return}
 toast('已到达 · '+stop.name+(id==='north'?'　点拍照，留住这一刻。':''))
}
$('map').onclick=()=>{if(!moving){halt();plan(show,walk,lead);events.attach();$('body').insertAdjacentHTML('afterbegin','<button id="skyQuest" style="display:flex;margin:0 auto 9px;border-radius:24px;font-size:14px;color:#ffe5a4;background:#356279;padding:8px 20px">✦　画一只小邮差 · 飞去找鲸鱼</button>');$('skyQuest').onclick=magic.enter;$('skyQuest').insertAdjacentHTML('afterend','<button id="mapPark" class="parkTicket">★　星光游乐场　›</button>');$('mapPark').onclick=openPark;render()}};
function shutter(){
 if(moving||modal.open)return;
 const still=world.snapshot(),place=locate();halt();render();
 $('world').animate([{opacity:.46},{opacity:1}],{duration:350});
 if(scene==='home'&&walk.p.z>0)magic.photo(still);keepsake(show,still,place,releaseWish,sfx)
}
$('snap').onclick=shutter;
$('recenter').onclick=()=>media.local?media.calibrate():toast(world.center()?'已把当前右手位置设为中心。':'先把右手放进画面，再点重设。');

function halt(){
 cancelGuide();
 activity='';world.state.warm=0;world.state.roast=-1;meter.hidden=true;elapsed=0;afterWalk=null
}
function go(place,then=null){
 if(!then)return lead(place);
 halt();
 if(!walk.go(...spots[place]))toast('这儿有点挤，往空地挪两步再试试。');
 else if(then)afterWalk={place,then};
 render()
}
function photo(){halt();cardModal(show,world.capture(),stamp)}
function warm(){
 walk.stop();activity='warm';elapsed=0;clock=performance.now();
 meter.classList.remove('roast');meter.hidden=false;meter.style.setProperty('--k','0%');
 world.state.warm=.08;render()
}
function roast(){
 walk.stop();activity='roast';elapsed=0;clock=performance.now();
 meter.classList.add('roast');meter.hidden=false;meter.style.setProperty('--k','0%');
 world.state.roast=0;render()
}
function take(){
 const q=world.state.roast;
 if(q>=.55&&q<.89){award(1);stamp=true;toast('外脆里软！合影卡上多了一枚棉花糖邮戳。');sfx('seal')}
 else toast(q<.55?'还有点生，等白线进入金色区域再取。':'烤焦啦，换一颗再试试吧。');
 halt();render()
}
function tick(now){
 requestAnimationFrame(tick);
 if(!activity)return;
 const dt=Math.min(.18,(now-clock)/1000);clock=now;
 if(modal.open||document.hidden)return;
 elapsed+=dt;
 const q=Math.min(1,elapsed/(activity==='warm'?3.4:6.5));
 meter.style.setProperty('--k',q*100+'%');
 if(activity==='warm'){
  world.state.warm=Math.min(1,q*3.8);
  if(q>=1){warmed=true;halt();toast('手心暖了。趁火还旺，烤颗棉花糖吧。');render()}
 }else{world.state.roast=q;if(q>=1)take()}
}
requestAnimationFrame(tick);
function render(){
 doc.dataset.scene=scene;
 const tree=scene==='tree',area=world.area,auto=walk.walking,gate=world.gate,inside=!tree&&walk.p.z<0;
 doc.classList.toggle('indoors',inside);
 $('brand').hidden=inside||tree;$('return').hidden=!inside&&!tree;
 label($('return'),tree?'返回漫游':'走回雪地','back');
 const touch=matchMedia('(pointer:coarse),(max-width:950px)').matches;
 let action=['step',walk.p.sled?'驶向木屋':'走向木屋'],other=null;
 let hint=walk.p.sled?'摇杆或 WASD 驾驶 · 左右转向 · 松开减速':media.active?'左手提灯 · 右拳前进，左右移拳转向':touch?'左侧摇杆移动 · 滑动转向':'WASD 移动　·　拖动环顾四周';
 let title='';
 if(tree){
  action=['star',spread?'聚成圣诞树':'散开星光'];hint='拖动旋转 · 张掌散开，握拳聚拢';title='星光圣诞树'
 }else if(auto){
  action=['close',walk.p.sled?'停下雪橇':'停止行走'];hint='随时拖动转向或手动接管'
 }else if(inside){
  action=['step','走到壁炉旁'];other=['camera','去合影'];hint='点壁炉或圣诞老人走近 · 点圣诞树看星光';
  if(area==='hearth'){
   action=warmed?['star','烤棉花糖']:['hand','伸手烤火'];
   hint=media.active?'双手张掌烤火 · 点右侧按钮去合影':touch?'双指按住画面烤火 · 开手势后可双手张掌':warmed?'点火焰可以再暖暖手':'点火焰或按 E 烤火 · 开手势后可双手张掌';
   if(activity){
    const cooking=activity==='roast';
    action=cooking?['hand','取下棉花糖']:['close','收回双手'];
    title=cooking?'留意火候':'暖一暖手';other=null;
    hint=cooking?'白线进入金色区域时，点击取下或按空格':'等进度条走满，就能烤棉花糖了'
   }
  }else if(area==='santa'){
   action=['camera','拍张合影'];other=['step','去壁炉旁'];hint=media.active?'右手张掌开始合影':'点圣诞老人或按 E 合影 · 可自拍或选照片'
  }
 }else if(gate){action=['hand','推开木门'];hint='右手张掌向前推，或按 E 推门'}
 else if(walk.p.angle)action=['step','走进木屋'];
 const station=stationHere()
 if(station){action=['star','乘坐'+stations[station].name];hint='已到站 · 点乘坐或按 E 上车'}
 enter.innerHTML=icon(action[0])+action[1];side.hidden=!other;
 if(other)side.innerHTML=icon(other[0])+other[1];
 const gestureName=media.active?'关闭手势':media.loading?'取消开启':'开启手势';
 if(inside){
  if(gesture.parentNode!==$('sound').parentNode)$('sound').before(gesture);
  gesture.className='circle';label(gesture,gestureName,'hand')
 }else{
  if(gesture.parentNode!==enter.parentNode)side.after(gesture);
  gesture.className='pill glass';gesture.removeAttribute('aria-label');gesture.title=gestureName;gesture.innerHTML=icon('hand')+gestureName
 }
 if(media.simple)hint='对着预览两侧挥手 · 左边互动，右边拍照';
 if(media.local)hint='握拳前进 · 张掌互动 · 比 V 拍照';
 $('recenter').textContent=media.local?'重新校准':'重设手势中心';
 $('hint').innerHTML=icon(media.active||touch?'hand':'mouse')+hint;
 $('greet').textContent=title;
}
side.onclick=()=>go(world.area==='santa'?'hearth':'santa');
function setScene(name){
 halt();scene=name;moving=spread=false;doc.classList.remove('moving');ignoreUntil=performance.now()+900;world.set(name);render()
}
function advance(){
 if(moving||modal.open)return;
 if(scene==='tree'){scatter(!spread);return}
 if(walk.walking){walk.stop();halt();toast("已停止带路 · 可自由漫游");render();return}
 if(stationHere()){harness(false);return openPark(stations[stationHere()].game)}
 if(activity==='roast')return take();
 if(activity){halt();render();return}
 if(world.area==='santa')return photo();
 if(world.area==='hearth'){
  const f=warmed?roast:warm;
  if(Math.hypot(walk.p.x+2.49,walk.p.z+5.77)>.12||Math.abs(walk.p.pitch+.367)>.1||Math.abs(Math.sin(walk.p.yaw))>.11)return go('hearth',f);
  return f()
 }
 if(walk.p.z<0)return go('hearth');
 if(walk.p.angle)return go('room');
 if(!world.gate)return lead('cabin');
 if(walk.p.sled)harness(false);moving=true;doc.classList.add('moving');world.open();sfx('door')
}
window.addEventListener('entered',()=>{moving=false;doc.classList.remove('moving');if(atDoor&&destination)lead(destination);else render()});
window.addEventListener('palms',()=>{
 if(!activity&&!walk.walking&&!modal.open&&world.area==='hearth')go('hearth',warm)
});
window.addEventListener('position',()=>{
 arrive();
 if(!walk.walking&&afterWalk){
  const {place,then}=afterWalk;afterWalk=null;
  if(world.area===place&&Math.hypot(walk.p.x-spots[place][0],walk.p.z-spots[place][1])<.01)then()
 }
 if(activity&&world.area!=='hearth')halt();
 render()
});
window.addEventListener('footfall',()=>sfx(walk.p.sled?'snowRun':'step'));
window.addEventListener('resize',render);
function scatter(open){spread=open;world.disperse(open);render()}
storeFront(show,halt,sfx);
let parkMenu,openingPark=false;
async function openPark(game){
 if(openingPark)return;
 if(!parkMenu){
  openingPark=true;
  const button=$('playPark');button.setAttribute('aria-busy','true');
  const slow=setTimeout(()=>toast('正在准备游乐场…'),350);
  try{
   const {park}=await import('./park.js');
   parkMenu=park((...args)=>{halt();show(...args)},sfx,world.ride,lead);
  }catch{toast('游乐场未加载，请再试一次');return}
  finally{openingPark=false;clearTimeout(slow);button.removeAttribute('aria-busy')}
  if(moving||modal.open&&!$('mapPark'))return
 }
 parkMenu(game)
}
$('playPark').onclick=openPark;
const magic=courier((...args)=>{halt();show(...args)},sfx)
const events=festival(show,lead,sfx),letter=events.mail;
$('guide').onclick=()=>{
 show(`<h2>雪夜漫游指南</h2><p><b>自由行走</b>　WASD 或方向键移动，按住 Shift 快走，拖动环顾四周，Q、E 转向。手机用左侧摇杆移动，另一只手滑动转向。</p><p><b>狗拉雪橇</b>　点「雪原兜风」绕灯门跑一圈，或推摇杆、按 W 前进，A、D 转向，Shift 加速。松开减速，点「下雪橇」回到步行。选地图上的滑梯或过山车可直接带路到站。</p><p><b>进屋</b>　点「走向木屋」自动前往，或自行走到正门。靠近并面向门时，点木门、按 E 或右手张掌向前推。</p><p><b>双手互动</b>　左手移动提灯，右手握拳前进。保持握拳，向左右移动右拳转向，松开停步，右手比 V 拍照。</p><p><b>集章之旅</b>　地图下方选一项活动，走到目的地即可开始。收集四枚邮戳，打开集章册保存。红邮筒每次可拆一封不同的信。</p><p><b>地图与明信片</b>　按 M 打开地图，选地点跟着星光走。按 P 拍下眼前景色，翻面写祝福、盖邮戳，保存贺卡或在此放飞。照片和祝福只在本机处理。</p><p><b>寻找彩蛋</b>　点红邮筒读信，点圣诞树让星光散开。进屋后点壁炉走近，双指按住画面或点按钮烤火。手暖了可以烤棉花糖，白线进入金色区时取下，在合影卡上盖章。点圣诞老人走近，再按 E 或张开右手合影。点左上角箭头出门。</p><div class="row"><button class="pill glass" id="read">读圣诞来信</button><button class="pill gold" id="visit">去看星光树</button><button class="pill glass" id="reset">回到广场起点</button></div>`);
 $('read').onclick=letter;$('visit').onclick=()=>{modal.close();setScene('tree')};
 $('reset').onclick=()=>{modal.close();harness(false);walk.reset();doc.classList.remove('exploring');setScene('home')}
};
function gestureAction(sign){
 if(modal.open&&sign==='open'&&$('sealnow')){$('sealnow').click();return true}
 if(moving||modal.open)return true;
 if(performance.now()<ignoreUntil)return false;
 if(media.local&&sign==='open'&&scene!=='tree'){if(!walk.walking)advance();return true}
 if(sign==='interact'){if(!walk.walking)advance();return true}
 if(sign==='victory'){if(!walk.walking)shutter();return true}
 if(scene==='tree')scatter(sign==='open');
 else if(world.area==='santa'&&!walk.walking&&sign==='open')photo();
 else if(world.gate&&sign==='open'&&!walk.walking)advance()
}
function stop(){media.stop();world.track(null);render()}
gesture.onclick=()=>{
 if(media.active||media.loading){stop();return}
 if(media.mobile){
  show(`<h2>单手漫游</h2><p>把手机靠稳，镜头对着简洁的背景。先把手移出方框，出现「就绪」再举起一只手，手指朝上。</p>
  <p><b>握拳</b> 前进，移开手停下。<br><b>张掌</b> 五指分开，触发底部主按钮。<br><b>比 V</b> 拍照。每个动作保持约半秒。</p>
  <p>默认在本机识别，不用下载模型。手机挪动后请重新校准。</p>
  <div class="row"><button class="pill gold" id="instant">开启单手识别</button></div>
  <div class="row" id="handOptions"><button id="quickWave">简易挥手</button><button id="fullHands">双手模式 · 约 12 MB</button></div>`);
  $('instant').onclick=()=>startHands('local');$('quickWave').onclick=()=>startHands(true);
  $('fullHands').onclick=()=>startHands(false);return
 }
 show(`<h2>手势漫游</h2><p>手机单手也能玩，任一只手都能当右手用。首次开启需下载约 12 MB，请等到出现「已就绪」再抬手。左手提灯，右手控制行走和推门。</p><p><b>右手握拳</b>　前进，左右移拳转向，放低到画面底部后退。松开停步。比 V 拍摄风景。</p><p><b>右手张掌</b>　靠近门时，向镜头轻推或停留约半秒。在星光树前张掌散开，握拳聚拢。</p><p>壁炉旁双手张掌烤火，圣诞老人身边右手张掌合影。摄像头画面只在本机识别。随时点预览右上角关闭。</p><div class="row"><button id="cancel" class="pill glass">暂不开启</button><button id="allow" class="pill gold">开启摄像头</button></div><button id="quickWave">简易挥手 · 免下载模型</button>`);
 $('cancel').onclick=()=>modal.close();
 $('allow').onclick=()=>startHands();$('quickWave').onclick=()=>startHands(true)
};
function startHands(quick=false){
 modal.close();
 media.track(gestureAction,world.track,err=>{
  stop();
  if(modal.open){toast(err.message);return}
  show('<h2 id="handIssue"></h2><p>可以直接用摇杆移动，滑动转向，点拍照留影。微信里反复失败时，试试用 Safari 或系统浏览器打开原链接。</p><div class="row"><button id="manual" class="pill glass">继续逛雪村</button><button id="retry" class="pill gold">重试手势</button></div>');
  $('handIssue').textContent=err.message;
  $('manual').onclick=()=>modal.close();$('retry').onclick=()=>startHands(quick)
 },quick);render()
}
document.querySelector('.stop').onclick=stop;window.addEventListener('pagehide',stop);
$('return').onclick=()=>scene==='tree'?setScene('home'):go('exit');enter.onclick=advance;
const stage=$('world');let drag;
stage.onpointerdown=e=>{
 if(moving)return;
 if(drag){
  if(drag.touch&&e.pointerType==='touch'&&e.pointerId!==drag.id&&scene==='home'&&world.area==='hearth'&&!activity&&!walk.walking){
   drag=null;go('hearth',warm)
  }
  return
 }
 drag={touch:e.pointerType==='touch',start:e.clientX,y:e.clientY,last:e.clientX,ly:e.clientY,id:e.pointerId,moved:false};stage.setPointerCapture(e.pointerId)};
stage.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 if(Math.abs(drag.start-e.clientX)+Math.abs(drag.y-e.clientY)>5)drag.moved=true;
 if(drag.moved){
  cancelGuide();afterWalk=null;if(activity){halt();render()}
  const auto=walk.walking;
  world.pan((e.clientX-drag.last)/innerWidth,(e.clientY-drag.ly)/innerHeight);
  if(auto)render()
 }
 drag.last=e.clientX;drag.ly=e.clientY
};
stage.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};
stage.onpointerup=e=>{
 const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;
 if(moving||d.moved)return;
 if(scene==='home'){
  const hit=world.pick(e.clientX,e.clientY);
  if(stations[hit])return lead(hit);
  if(hit==='post'||hit==='desk')letter();
  if(hit==='pine'||hit==='gift')setScene('tree');
  if(hit==='cabin')advance();
  if(hit==='exit')go('exit');
  if(hit==='cocoa')toast('一杯热可可，给从雪地里走来的你。');
  if(hit==='hearth'){
   if(activity==='roast')take();
   else if(!activity)go('hearth',world.area==='hearth'?warm:null)
  }
  if(hit==='santa'){if(world.area==='santa')photo();else go('santa')}
 }
 else advance()
};
const stick=$('stick');
const release=()=>{walk.stick.fill(0);stick.firstChild.style.transform=''};
stick.onpointerdown=e=>{halt();render();stick.setPointerCapture(e.pointerId);stick.onpointermove(e)};
stick.onpointermove=e=>{
 if(!stick.hasPointerCapture(e.pointerId))return;
 const b=stick.getBoundingClientRect(),u=e.clientX-b.left-b.width/2,v=e.clientY-b.top-b.height/2;
 const range=b.width*.32,r=Math.max(range,Math.hypot(u,v));
 walk.stick[0]=u/r;walk.stick[1]=v/r;
 stick.firstChild.style.transform='translate('+u*range/r+'px,'+v*range/r+'px)'
};
stick.onlostpointercapture=release;
const navigation=['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'];
window.onkeydown=e=>{
 if(e.target.closest('#mixer')||e.target.type==='range'||modal.open||moving||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.code==='KeyM'&&!e.repeat){$('map').click();return}
 if(e.code==='KeyP'&&!e.repeat){shutter();return}
 if(e.key==='Escape'){if(scene!=='home')setScene('home');else{walk.stop();halt();render()}return}
 if(activity&&e.code==='Space'){e.preventDefault();if(!e.repeat)advance();return}
 if(scene==='home'&&navigation.includes(e.code)){
  e.preventDefault();if(e.repeat)return;
  if(e.code==='KeyE'&&(stationHere()||world.gate||['hearth','santa'].includes(world.area))&&!walk.walking){advance();return}
  if(activity){halt();render()}cancelGuide();afterWalk=null;
  walk.keys.add(e.code);return
 }
 if(e.target.closest('button,a')||e.repeat)return;
 if(e.key==='Enter'||e.key===' '){e.preventDefault();advance()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')world.pan(e.key==='ArrowLeft'?.3:-.3,0)
};
window.onkeyup=e=>walk.keys.delete(e.code);
window.addEventListener('blur',()=>{cancelGuide();afterWalk=null;walk.stop();release();drag=null;render()});
function label(el,text,sym){el.title=text;el.setAttribute('aria-label',text);el.innerHTML=icon(sym)}
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{toast('当前浏览器不支持全屏，可在独立窗口打开。')}
};
document.onfullscreenchange=()=>document.fullscreenElement?label($('full'),'退出全屏','shrink'):label($('full'),'全屏','expand');
if(!document.fullscreenEnabled)$('full').hidden=true;
// Filtered air, footsteps and a door latch. No microphone or remote assets.
let audio,noise,bus,on=false,score;let selectMusic,effects,fxBus;
function soundBand(freq,q,level,start=0,end=0,pan=0){
 const src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();
 src.buffer=noise;src.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;
 src.connect(f).connect(g);if(pan&&audio.createStereoPanner){const stereo=audio.createStereoPanner();stereo.pan.value=pan;g.connect(stereo).connect(fxBus)}else g.connect(fxBus);const t=audio.currentTime+start;g.gain.value=level;
 if(end){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+Math.min(.015,end*.1));g.gain.exponentialRampToValueAtTime(.001,t+end)}
 src.start(t,Math.random()*2);if(end)src.stop(t+end)
}
function sfx(kind,data){
 if(!on||document.hidden)return
 try{
  if(['sled','rail','slide','sky'].includes(kind))return effects.move(kind,data)
  if(['owl','cheer','dog','ice','splash','twang','jingle','snow'].includes(kind))return effects.hit(kind,...(data||[]))
  playEffect(kind)
 }catch{}
}
world.state.sound=sfx
let foot=1;
function playEffect(kind){
 if(!on)return;
 if(kind==='squawk'){
  const t=audio.currentTime,o=audio.createOscillator(),gain=audio.createGain()
  o.type='triangle'
  for(const [dt,f] of [[0,670],[.05,1470],[.1,1160],[.15,1350],[.22,890],[.27,960],[.45,325]])o.frequency.exponentialRampToValueAtTime(f,t+dt)
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.19,t+.035);gain.gain.exponentialRampToValueAtTime(.001,t+.49)
  o.connect(gain).connect(fxBus);o.start(t);o.stop(t+.5);soundBand(1700,4,.09,0,.29)
 }
 else if(kind==='wood'){soundBand(185,5,.68,0,.18);soundBand(450,3,.39,.025,.2);soundBand(1250,2,.18,0,.08)}
 else if(kind==='blast'){soundBand(230,2,.71,0,.14);soundBand(1420,.85,.37,.01,.21);soundBand(3400,3,.14,.04,.18)}
 else if(kind==='throw'){soundBand(950,1,.16,0,.16);soundBand(520,.9,.16,.046,.2)}
 else if(kind==='brake'){soundBand(370,2,.25,0,.31);soundBand(130,2,.44,.18,.21)}
 else if(kind==='snowRun'){soundBand(1050+Math.random()*570,.88,.034+Math.random()*.019,0,.24);soundBand(410,.9,.086,.035,.3)}else if(kind==='wing'){soundBand(1720,3,.064,0,.25);soundBand(3100,2,.043,.07,.16)}else if(kind==='step'){
  const r=Math.random,pan=(foot=-foot)*.16,gain=(.69+.3*r())*(.64+.36*walk.speed),pitch=.87+.26*r();
  const hit=(hz,q,v,t,d)=>soundBand(hz*pitch,q,v*gain,t,d,pan);
  if(walk.p.z<2.32&&Math.abs(walk.p.x)<(walk.p.z<0?5:2.2)){
   hit(145,3,.36,0,.23);hit(418,4,.15,.009,.17);hit(1150,1,.032,.045,.09)
  }else{
   hit(192,1,.25,0,.25);hit(720,1.1,.094,.015,.22+r()*.11);
   for(let j=0;j<5;j++)hit(1500+r()*2700,1+r()*2,.022+.024*r(),.019+j*.028+r()*.023,.06+.08*r())
  }
 }else if(kind==='seal'){soundBand(176,2,.74,0,.21);soundBand(1100,1,.16,.009,.08);soundBand(480,2,.13,.12,.12)}
 else{soundBand(340,2,.6,0,.16);soundBand(625,7,.28,.18,.76)}
}
const stationMusic=radio(()=>on,toggleSound,syncMusic)
async function toggleSound(){
 try{
 if(!audio){
  audio=new AudioContext();noise=audio.createBuffer(1,4*audio.sampleRate,audio.sampleRate);
  const arr=noise.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;
  bus=audio.createGain();bus.gain.value=0;const limiter=audio.createDynamicsCompressor();limiter.threshold.value=-9;limiter.ratio.value=6;limiter.knee.value=6;limiter.attack.value=.004;limiter.release.value=.22
  bus.connect(limiter).connect(audio.destination);fxBus=audio.createGain();fxBus.gain.value=fxLevel.value/100;fxBus.connect(bus);effects=motionAudio(audio,fxBus);score=audio.createGain();score.gain.value=level.value/100;score.connect(bus);selectMusic=soundtrack(audio,score,id=>{stationMusic.fail(id);toast('配乐暂时无法加载')});soundBand(305,1.9,.055);soundBand(925,1.5,.018)
 }
 on=!on;const resuming=audio.resume();
 syncMusic();
 await resuming;
 bus.gain.setTargetAtTime(on?.83:0,audio.currentTime,.15);
 $('sound').setAttribute('aria-pressed',String(on));
 label($('sound'),'音乐与歌单',on?'volume':'mute')
 }catch{toast('当前浏览器无法播放环境音')}
};
setInterval(()=>{
 if(!on||!audio||document.hidden)return;
 const d=Math.hypot(walk.p.x+2.49,walk.p.z+7.91);
 if(walk.p.z<0&&d<7){
  const k=Math.max(.02,1-d/7);
  if(Math.random()<.42)soundBand(1200+Math.random()*1400,2,.15*k,0,.098);
  soundBand(175,.72,.22*k,0,.48)
 }
},215);
document.addEventListener('visibilitychange',()=>{
 if(!on)return;
 if(document.hidden){effects.scene('');audio.suspend()}else{audio.resume();syncMusic()}
});
render()
window.addEventListener("handsready",render);
requestAnimationFrame(()=>document.getElementById('loading')?.remove());
const level=$('level');
try{level.value=localStorage.getItem('star.volume')??'60'}catch{}
level.oninput=()=>{
 $('percent').textContent=level.value+'%';
 if($('gameLevel'))$('gameLevel').value=level.value;
 if(score)score.gain.setTargetAtTime(level.value/100,audio.currentTime,.04);
 try{localStorage.setItem('star.volume',level.value)}catch{}
};
level.oninput();
const fxLevel=$('fxLevel')
try{fxLevel.value=localStorage.getItem('star.fx')??'80'}catch{}
fxLevel.oninput=()=>{
 $('fxPercent').textContent=fxLevel.value+'%'
 if($('gameFx'))$('gameFx').value=fxLevel.value
 if(fxBus)fxBus.gain.setTargetAtTime(fxLevel.value/100,audio.currentTime,.025)
 try{localStorage.setItem('star.fx',fxLevel.value)}catch{}
}
fxLevel.oninput()
function syncMusic(){
 const park=$('park'),flight=$('flight'),game=$('game')
 const key=park?.dataset.track||flight&&'sky'||game?.dataset.track||(walk.p.sled?'sled':'home')
 const selected=stationMusic.refresh()
 selectMusic?.(on&&!park?.classList.contains('frozen')?(key==='home'?selected:key):null)
 effects?.scene(!on||document.hidden||park?.classList.contains('frozen')?'':park||flight?key:modal.open?'':key)
 const holder=park||flight||game?.parentNode
 if(!holder)return
 if(!$('gameSound')){
  holder.insertAdjacentHTML('beforeend','<div class="soundDock"><button id="gameSound" type="button"></button><button id="adjust" aria-label="调节音乐和音效" aria-expanded="false">☷</button><div id="mixPanel" hidden><label>音乐<input id="gameLevel" type="range" min="0" max="100" aria-label="游戏音乐音量"></label><label>音效<input id="gameFx" type="range" min="0" max="100" aria-label="游戏音效音量"></label></div></div>')
  $('gameSound').onclick=()=>$('sound').click()
  $('adjust').onclick=()=>{const panel=$('mixPanel');panel.hidden=!panel.hidden;$('adjust').setAttribute('aria-expanded',String(!panel.hidden))}
  $('gameFx').oninput=e=>{fxLevel.value=e.target.value;fxLevel.oninput()}
  $('gameLevel').oninput=e=>{level.value=e.target.value;level.oninput()}
 }
 const b=$('gameSound')
 b.textContent=on?'♫':'♪'
 b.title=(on?'关闭':'开启')+'音乐和音效 · '+titles[key]
 b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(on))
 $('adjust').hidden=!on
 if(!on){$('mixPanel').hidden=true;$('adjust').setAttribute('aria-expanded','false')}
 $('gameLevel').value=level.value;$('gameFx').value=fxLevel.value
}
new MutationObserver(records=>{
 if(records.some(r=>r.target.id==="park"||r.target.id==="body"))syncMusic()
}).observe($('body'),{childList:true,subtree:true,attributes:true,attributeFilter:['data-track','class']})
let lastSled=false
new MutationObserver(()=>{if(lastSled!==walk.p.sled){lastSled=walk.p.sled;syncMusic()}}).observe(doc,{attributes:true,attributeFilter:['class']})
