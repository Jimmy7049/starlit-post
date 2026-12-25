// V0.5 progressive enhancement: independent music level control.
const music=document.getElementById('music');
const sound=document.getElementById('sound');
if(music&&sound&&!document.getElementById('v05-volume')){
 const panel=document.createElement('label');
 panel.id='v05-volume';panel.innerHTML='<span>音乐音量</span><input type="range" min="0" max="100" value="68" aria-label="音乐音量"><span class="v05-value">68%</span>';
 document.body.appendChild(panel);
 const slider=panel.querySelector('input'),value=panel.querySelector('.v05-value');
 const saved=Number(localStorage.getItem('starpost-volume-v05'));
 if(Number.isFinite(saved)&&saved>=0&&saved<=100){slider.value=String(saved);music.volume=saved/100;value.textContent=saved+'%'}
 slider.addEventListener('input',()=>{music.volume=Number(slider.value)/100;value.textContent=slider.value+'%';localStorage.setItem('starpost-volume-v05',slider.value)});
 sound.addEventListener('contextmenu',e=>e.preventDefault());
 sound.addEventListener('click',e=>{if(e.shiftKey){e.preventDefault();e.stopImmediatePropagation();panel.classList.toggle('open')}},{capture:true});
 sound.addEventListener('dblclick',e=>{e.preventDefault();panel.classList.toggle('open')});
 document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target)&&e.target!==sound)panel.classList.remove('open')});
}
