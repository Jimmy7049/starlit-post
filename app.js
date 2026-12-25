import {plan,stops} from './atlas.js';
import {keepsake,releaseWish} from './keepsake.js';
import {world} from './world.js';
import {media} from './hand.js';
import {cardModal} from './card.js';
const $=id=>document.getElementById(id),icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const doc=document.body,modal=$('modal'),enter=$('enter'),gesture=$('gesture');
let scene='home',moving=false,spread=false,cleanup=null,toastTimer,ignoreUntil=0;
function toast(text){clearTimeout(toastTimer);$('toast').textContent=text;toastTimer=setTimeout(()=>$('toast').textContent='',3800)}
function show(content,paper=false,dispose=null){
 cancelGuide();afterWalk=null;world.walk.stop();cleanup?.();cleanup=dispose;modal.classList.toggle('paper',paper);$('body').innerHTML=content;
 if(!modal.open)modal.showModal()
}
$('dismiss').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal&&(!e.target.matches(':hover')||e.clientX<modal.getBoundingClientRect().left||e.clientX>modal.getBoundingClientRect().right||e.clientY<modal.getBoundingClientRect().top||e.clientY>modal.getBoundingClientRect().bottom))modal.close()};
modal.onclose=()=>{cleanup?.();cleanup=null;ignoreUntil=performance.now()+900;render()};
const walk=world.walk,side=$('side'),meter=$('meter');
let activity='',elapsed=0,warmed=false,stamp=false,clock=0,afterWalk=null;
const spots={hearth:[-2.49,-5.77,0,-.367],santa:[2.36,-5.07,0,.02],exit:[0,3.66,Math.PI,.04],room:[0,-1.91,0,-.06]};
let destination=null,atDoor=false;
function cancelGuide(){destination=null;atDoor=false;$('route').hidden=true}
function locate(){
 if(scene==='tree')return '星光树';
 if(world.area==='hearth')return '暖炉旁';
 if(world.area==='santa')return '圣诞老人身边';
 if(walk.p.z<0)return '木屋里';
 const near=Object.values(stops).find(({pos})=>Math.hypot(walk.p.x-pos[0],walk.p.z-pos[1])<2.25);
 return near?.name||'雪村漫游'
}
function lead(id){
 if(scene==='tree')setScene('home');
 halt();destination=id;
 const stop=stops[id];atDoor=!!(stop.room&&!walk.p.angle);
 const here=atDoor?stops.cabin.pos:stop.pos;
 if(!walk.go(...here)){cancelGuide();toast('这条路暂时不通，请移到路中间再试。')}
 else{
  $('route').hidden=false;
  $('route').textContent='✦　带路中　·　'+stop.name;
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
 const id=destination,stop=stops[id];cancelGuide();
 if(Math.hypot(walk.p.x-stop.pos[0],walk.p.z-stop.pos[1])>.08)return;
 if(id==='post'){letter();return}
 if(id==='pine'){setScene('tree');return}
 toast('已到达 · '+stop.name+(id==='north'?'　点拍照，留住这一刻。':''))
}
$('map').onclick=()=>{if(!moving){halt();plan(show,walk,lead);render()}};
function shutter(){
 if(moving||modal.open)return;
 const still=world.snapshot(),place=locate();halt();render();
 $('world').animate([{opacity:.46},{opacity:1}],{duration:350});
 keepsake(show,still,place,releaseWish)
}
$('snap').onclick=shutter;
$('recenter').onclick=()=>toast(world.center()?'已把当前右手位置设为中心。':'先把右手放进画面，再点重设。');

function halt(){
 cancelGuide();
 activity='';world.state.warm=0;world.state.roast=-1;meter.hidden=true;elapsed=0;afterWalk=null
}
function go(place,then=null){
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
 if(q>=.55&&q<.89){stamp=true;toast('外脆里软！合影卡上多了一枚棉花糖邮戳。');sfx('door')}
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
 let action=['step','走向木屋'],other=null;
 let hint=media.active?'左手提灯 · 右拳前进，左右移拳转向':touch?'左侧摇杆移动 · 滑动转向':'WASD 移动　·　拖动环顾四周';
 let title='';
 if(tree){
  action=['star',spread?'聚成圣诞树':'散开星光'];hint='拖动旋转 · 张掌散开，握拳聚拢';title='星光圣诞树'
 }else if(auto){
  action=['close','停止行走'];hint='随时拖动转向或手动接管'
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
 if(walk.walking){walk.stop();halt();render();return}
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
 if(!world.gate){if(!walk.toGate())toast('请先往空地走几步。');render();return}
 moving=true;doc.classList.add('moving');world.open();sfx('door')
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
window.addEventListener('footfall',()=>sfx('step'));
window.addEventListener('resize',render);
function scatter(open){spread=open;world.disperse(open);render()}
function letter(){
 show(`<svg class="stamp"><use href="#mail"/></svg><h2>一封圣诞来信</h2><p>亲爱的你，</p><p>刚才，我去门口掸了掸邮筒上的雪。回来时，发现雪地里多了一串脚印。原来是你来了。</p><p>炉子边给你留了把椅子。今天走了多远，都可以先坐下来，烤烤手。</p><p>窗外还在下雪。等你想走的时候，我把门口那盏灯再拨亮一点。</p><footer>圣诞老人<br>十二月二十五日</footer>`,true)
}
$('guide').onclick=()=>{
 show(`<h2>雪夜漫游指南</h2><p><b>自由行走</b>　WASD 或方向键移动，按住 Shift 快走，拖动环顾四周，Q、E 转向。手机用左侧摇杆移动，另一只手滑动转向。</p><p><b>进屋</b>　点「走向木屋」自动前往，或自行走到正门。靠近并面向门时，点木门、按 E 或右手张掌向前推。</p><p><b>双手互动</b>　左手移动提灯，右手握拳前进。保持握拳，向左右移动右拳转向，松开停步，右手比 V 拍照。</p><p><b>地图与明信片</b>　按 M 打开地图，选地点跟着星光走。按 P 拍下眼前景色，翻面写祝福、盖邮戳，保存贺卡或在此放飞。照片和祝福只在本机处理。</p><p><b>寻找彩蛋</b>　点红邮筒读信，点圣诞树让星光散开。进屋后点壁炉走近，双指按住画面或点按钮烤火。手暖了可以烤棉花糖，白线进入金色区时取下，在合影卡上盖章。点圣诞老人走近，再按 E 或张开右手合影。点左上角箭头出门。</p><div class="row"><button class="pill glass" id="read">读圣诞来信</button><button class="pill gold" id="visit">去看星光树</button><button class="pill glass" id="reset">回到广场起点</button></div>`);
 $('read').onclick=letter;$('visit').onclick=()=>{modal.close();setScene('tree')};
 $('reset').onclick=()=>{modal.close();walk.reset();doc.classList.remove('exploring');setScene('home')}
};
function gestureAction(sign){
 if(moving||modal.open)return true;
 if(performance.now()<ignoreUntil)return false;
 if(sign==='victory'){if(!walk.walking)shutter();return true}
 if(scene==='tree')scatter(sign==='open');
 else if(world.area==='santa'&&!walk.walking&&sign==='open')photo();
 else if(world.gate&&sign==='open'&&!walk.walking)advance()
}
function stop(){media.stop();world.track(null);render()}
gesture.onclick=()=>{
 if(media.active||media.loading){stop();return}
 show(`<h2>双手漫游</h2><p>手机建议横放支稳，让双手和手腕都进入前置镜头。左手提灯，右手控制行走和推门。</p><p><b>右手握拳</b>　前进，左右移拳转向，放低到画面底部后退。松开停步。比 V 拍摄风景。</p><p><b>右手张掌</b>　靠近门时，向镜头轻推或停留约半秒。在星光树前张掌散开，握拳聚拢。</p><p>壁炉旁双手张掌烤火，圣诞老人身边右手张掌合影。摄像头画面只在本机识别。随时点预览右上角关闭。</p><div class="row"><button id="cancel" class="pill glass">暂不开启</button><button id="allow" class="pill gold">开启摄像头</button></div>`);
 $('cancel').onclick=()=>modal.close();
 $('allow').onclick=()=>{
  modal.close();media.track(gestureAction,world.track,err=>{
   stop();toast(err.name==='NotAllowedError'?'摄像头权限未开启，可继续用鼠标或触屏探索。':'手势识别暂不可用，请用支持摄像头和 WebGL 的浏览器打开。')
  });render()
 }
};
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
 if(modal.open||moving||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.code==='KeyM'&&!e.repeat){$('map').click();return}
 if(e.code==='KeyP'&&!e.repeat){shutter();return}
 if(e.key==='Escape'){if(scene!=='home')setScene('home');else{walk.stop();halt();render()}return}
 if(activity&&e.code==='Space'){e.preventDefault();if(!e.repeat)advance();return}
 if(scene==='home'&&navigation.includes(e.code)){
  e.preventDefault();if(e.repeat)return;
  if(e.code==='KeyE'&&(world.gate||['hearth','santa'].includes(world.area))&&!walk.walking){advance();return}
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
let audio,noise,bus,on=false,score;const music=$('music');
function soundBand(freq,q,level,start=0,end=0){
 const src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();
 src.buffer=noise;src.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;
 src.connect(f).connect(g).connect(bus);const t=audio.currentTime+start;g.gain.value=level;
 if(end){g.gain.setValueAtTime(level,t);g.gain.exponentialRampToValueAtTime(.001,t+end)}
 src.start(t,Math.random()*2);if(end)src.stop(t+end)
}
function sfx(kind){try{playEffect(kind)}catch{}}
function playEffect(kind){
 if(!on)return;
 if(kind==='step'){soundBand(265,1.4,.52,0,.38);soundBand(3200,1,.076,0,.33)}
 else{soundBand(340,2,.6,0,.16);soundBand(625,7,.28,.18,.76)}
}
$('sound').onclick=async()=>{
 try{
 if(!audio){
  audio=new AudioContext();noise=audio.createBuffer(1,4*audio.sampleRate,audio.sampleRate);
  const arr=noise.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;
  bus=audio.createGain();bus.gain.value=0;bus.connect(audio.destination);score=audio.createGain();score.gain.value=.67;audio.createMediaElementSource(music).connect(score).connect(bus);soundBand(305,1.9,.055);soundBand(925,1.5,.018)
 }
 on=!on;const resuming=audio.resume();
 if(on){music.play().catch(()=>toast('配乐未能播放，请再点一次声音开关。'))}else music.pause();
 await resuming;
 bus.gain.setTargetAtTime(on?.83:0,audio.currentTime,.15);
 $('sound').setAttribute('aria-pressed',String(on));
 label($('sound'),on?'关闭音乐和环境音':'开启音乐和环境音',on?'volume':'mute')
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
 if(document.hidden){music.pause();audio.suspend()}else{audio.resume();music.play().catch(()=>{})}
});
render()
window.addEventListener("handsready",render);
requestAnimationFrame(()=>document.getElementById('loading')?.remove());
