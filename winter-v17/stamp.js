// Put the impact above the card, outside its 3D flip transform.
export async function impress(target,sound,commit){
 const modal=target.closest('dialog'),parent=document.getElementById('body')
 if(!modal||target.disabled)return
 target.disabled=true
 const rect=target.getBoundingClientRect(),bounds=modal.getBoundingClientRect()
 const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2
 const fx=document.createElement('div')
 fx.className='stampFX';fx.setAttribute('aria-hidden','true')
 fx.style.left=cx-bounds.left+modal.scrollLeft-modal.clientLeft+'px'
 fx.style.top=cy-bounds.top+modal.scrollTop-modal.clientTop+'px'
 parent.append(fx)
 const valid=()=>modal.open&&fx.isConnected
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const wait=n=>new Promise(r=>setTimeout(r,n))
 if(!reduced){
  fx.innerHTML='<div class="die"><i>✦</i><b></b></div><div class="nova"></div>'
  await wait(380)
 }
 if(!valid())return
 sound?.('seal')
 const dest=commit()
 if(reduced){fx.remove();return}
 fx.classList.add('hit')
 const particle=(text,size)=>{
  const p=document.createElement('span');p.textContent=text;p.style.fontSize=size+'px';fx.append(p);return p
 }
 for(let i=0;i<32;i++){
  const a=i*2.4,d=51+Math.random()*77
  const p=particle(['✦','✧','❄','·'][i%4],11+Math.random()*14)
  const tr=(k,h)=>'translate('+Math.cos(a)*d*k+'px,'+(Math.sin(a)*d*k+h)+'px) rotate('+k*130+'deg)'
  p.animate([{opacity:0,transform:tr(.15,0)},{opacity:1,transform:tr(.7,0),offset:.33},{opacity:0,transform:tr(1,36)+' scale(.25)'}],{duration:650+Math.random()*360,easing:'ease-out',fill:'both'})
 }
 if(dest){
  await wait(435)
  if(!valid()||!dest.isConnected)return
  const end=dest.getBoundingClientRect(),dx=end.left+end.width/2-cx,dy=end.top+end.height/2-cy
  const star=particle('★',35)
  star.animate([{transform:'scale(0)'},{transform:'translate(-20px,-43px) scale(1.15)',offset:.31},{transform:'translate('+dx+'px,'+dy+'px) rotate(-160deg) scale(.25)'}],{duration:635,easing:'ease-in-out',fill:'forwards'})
  await wait(630)
  if(valid()){sound?.('wing');dest.animate([{transform:'scale(1)'},{transform:'scale(1.18)',background:'#ffcf70'},{transform:'scale(1)'}],350)}
 }else await wait(930)
 fx.remove()
}
