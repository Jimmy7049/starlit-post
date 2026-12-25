export const skins=[
 ['冬莓红',0,'#d93238','#77142a','#ff805c','❄'],
 ['薄荷极光',3,'#17b99d','#06415a','#7dffce','✦'],
 ['蓝鲸邮差',6,'#358cfd','#162d83','#89eaff','☾'],
 ['晚霞蜜橘',10,'#f38022','#98284b','#ffe290','☀'],
 ['星云魔法',16,'#9863eb','#421971','#ff9fee','✧'],
 ['金星队长',25,'#f6bf3b','#85451a','#fff3a4','★']
]
const key='starpost.snow.wallet.1'
export function purse(store){
 let state={balance:0,owned:[0],current:0}
 function read(){
  try{const s=JSON.parse(store.getItem(key))
   if(s&&Number.isSafeInteger(s.balance)&&s.balance>=0&&Array.isArray(s.owned)&&s.owned.includes(s.current)&&skins[s.current])state=s
  }catch{}
  return state
 }
 function save(s){
  state=s
  try{store.setItem(key,JSON.stringify(s))}catch{store=null}
 }
 return {read,earn(n){if(!Number.isSafeInteger(n)||n<1)return false
  const s=read();save({...s,balance:s.balance+n});return true},
  wear(i){
   const s=read()
   if(!Number.isInteger(i)||!skins[i])return false
   const owned=s.owned.includes(i),cost=owned?0:skins[i][1]
   if(s.balance<cost)return false
   save({balance:s.balance-cost,current:i,owned:owned?s.owned:[...s.owned,i]});return true
  },get local(){return !!store}}
}
let storage
try{storage=globalThis.localStorage}catch{}
const wallet=purse(storage)
export let skin=skins[wallet.read().current]
export const balance=()=>wallet.read().balance
function sync(){
 const s=wallet.read();skin=skins[s.current]
 document.documentElement.style.setProperty('--suit',skin[2])
 document.getElementById('credit').textContent=s.balance
}
export function award(n){
 if(!wallet.earn(n))return
 sync()
 const modal=document.getElementById('modal'),root=modal.open?modal:document.body
 document.getElementById('starGain')?.remove()
 const el=document.createElement('output');el.id='starGain';el.textContent='★ +'+n+'　共 '+balance()+' 颗'
 root.append(el);setTimeout(()=>el.remove(),1550)
}
export function storeFront(show,halt,sfx){
 sync()
 const open=()=>{
  halt()
  show('<section id="shop"></section>')
  const host=document.getElementById('shop')
  function draw(msg=''){
   const s=wallet.read()
   host.innerHTML='<small>★　星 星 邮 局　 /　冬 日 衣 橱</small><h2>星星商店</h2><b>★ '+s.balance+' 颗小星星</b><p role="status">'+(msg||'兑换后自动穿戴，已拥有的套装可随时切换')+'</p><div>'+skins.map(([name,cost,c,d,l,icon],i)=>{
    const owned=s.owned.includes(i),active=s.current===i
    return '<button data-id="'+i+'" style="--ink:'+c+';--dark:'+d+';--light:'+l+'" '+(active?'disabled':'')+'><svg viewBox="0 0 120 90" aria-hidden="true"><ellipse cx="60" cy="81" rx="38" ry="5" fill="#041d36" opacity=".6"/><g transform="rotate(-12 60 45)"><path d="M40 71V48C12 29 29 19 40 32V24C40 -4 85 -3 85 25V71Z" fill="'+d+'"/><path d="M41 62V45C20 32 29 23 43 35V24C43 0 81 0 81 24V62" fill="'+c+'"/><path d="M48 23Q49 12 61 12" fill="none" stroke="'+l+'" stroke-width="4" stroke-linecap="round"/><rect x="36" y="60" width="53" height="17" rx="6" fill="#fff3d8"/><path d="M39 68H86" stroke="'+c+'" stroke-width="4" stroke-dasharray="3 4"/><text x="62" y="50" text-anchor="middle" fill="white" font-size="25">'+icon+'</text></g></svg><b>'+name+'</b><span>'+(active?'✓ 穿戴中':owned?'穿戴':cost+' ★ 兑换')+'</span></button>'
   }).join('')+'</div><p>手套、围巾、雪枪、滑梯雪靴和过山车车头一起换色。</p><details><summary>怎么玩才能赚星星？</summary><p>两种雪战每击倒一名对手 +1，双人共享。捉迷藏每找到一个伙伴 +1，滑梯每接一颗 +1。弹弓第 1 至 6 关分别奖励 1 至 6 颗。过山车跑完全程 +3，雪橇兜风一圈或鲸鱼送信 +2。每完成一项集章活动或烤好棉花糖 +1。</p></details><footer>'+(wallet.local?'星星和套装保存在此浏览器中':'存储不可用，仅本次有效')+'</footer>'
   for(const b of host.querySelectorAll('button'))b.onclick=()=>{
    const i=+b.dataset.id,[name,cost]=skins[i]
    if(!wallet.wear(i)){host.querySelector('[role=status]').textContent='还差 '+(cost-balance())+' 颗星，去游乐场赢取吧！';return}
    sync();sfx('seal');draw('已穿上「'+name+'」')
   }
  }
  draw()
 }
 document.getElementById('store').onclick=open
 window.addEventListener('storage',e=>{if(e.key===key)sync()})
}
