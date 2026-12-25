import {titles,localSongs} from './soundtrack.js'
const $=id=>document.getElementById(id)
const hits=[
 ['慌啥子嘛','村口吴老二','https://music.apple.com/us/album/%E6%85%8C%E5%95%A5%E5%AD%90%E5%98%9B-single/6826092670'],
 ['慌啥子嘛','赵本山','https://music.apple.com/us/album/%E6%85%8C%E5%95%A5%E5%AD%90%E5%98%9B-%E7%BD%91%E5%89%A7-%E8%B5%B0%E9%A9%AC%E4%B8%8A%E4%BB%BB-%E6%8E%A8%E5%B9%BF%E6%9B%B2-%E8%B5%B5%E6%9C%AC%E5%B1%B1%E7%89%88-single/6834321341'],
 ['稻香','周杰伦'],['世界赠予我的','王菲'],['孤勇者','陈奕迅']
]
export function radio(active,toggle,sync){
 const panel=$('mixer'),pick=$('tune'),key='snow.tune.1'
 let db,last='home'
 try{last=localStorage.getItem(key)||'home'}catch{}
 function add(file,id){
  localSongs.set(id,file)
  pick.add(new Option(file.name.replace(/\.[^.]+$/,''),id))
 }
 function choose(id){
  pick.value=id
  $('removeTune').hidden=!localSongs.has(id)
  try{localStorage.setItem(key,id)}catch{}
  if(!active())toggle();else sync()
 }
 for(const [id,title] of Object.entries(titles))pick.add(new Option(title,id))
 pick.value=Object.hasOwn(titles,last)?last:'home'
 async function init(){
  try{
   db=await new Promise((yes,no)=>{
    const req=indexedDB.open('snow-radio',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('songs',{keyPath:'id'})
    req.onsuccess=()=>yes(req.result);req.onerror=no
   })
   const all=db.transaction('songs').objectStore('songs').getAll()
   all.onsuccess=()=>{
    for(const {file,id} of all.result)add(file,id)
    if(localSongs.has(last)&&!active()){pick.value=last;$('removeTune').hidden=false}
   }
  }catch{$('radioNote').textContent='此浏览器仅支持本次导入。'}
 }
 init()
 const write=(action,arg)=>new Promise((yes,no)=>{
  if(!db)return no()
  const tx=db.transaction('songs','readwrite')
  tx.objectStore('songs')[action](arg)
  tx.oncomplete=yes;tx.onabort=no
 })
 for(const [name,singer,link] of hits){
  const a=document.createElement('a')
  a.href=link||'https://music.apple.com/cn/search?term='+encodeURIComponent(name+' '+singer)
  a.target='_blank';a.rel='noopener noreferrer'
  a.textContent=name
  const tag=document.createElement('span');tag.textContent=singer+(link?' ↗':' · 搜索 ↗')
  a.append(tag);a.onclick=()=>{if(active())toggle()}
  $('hits').querySelector('div').append(a)
 }
 function reveal(v){
  panel.hidden=!v;$('sound').setAttribute('aria-expanded',String(v))
 }
 $('sound').onclick=()=>{
  if($('modal').open)return toggle()
  reveal(panel.hidden)
  if(!panel.hidden&&!active())toggle()
 }
 $('radioMute').onclick=toggle
 $('radioClose').onclick=()=>reveal(false)
 window.addEventListener('pointerdown',e=>{if(!e.target.closest('#mixer,#sound'))reveal(false)},true)
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopImmediatePropagation();reveal(false);$('sound').focus()}},true)
 pick.onchange=()=>choose(pick.value)
 const step=d=>choose(pick.options[(pick.selectedIndex+d+pick.length)%pick.length].value)
 $('prevTune').onclick=()=>step(-1);$('nextTune').onclick=()=>step(1)
 $('addTune').onclick=()=>$('songs').click()
 $('songs').onchange=async e=>{
  const files=Array.from(e.target.files);e.target.value=''
  let first,miss=false
  for(const file of files){
   if(!file.size||(!file.type.startsWith('audio/')&&!/\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(file.name)))continue
   const id='local:'+file.name+':'+file.size+':'+file.lastModified
   if(!localSongs.has(id)){
    add(file,id)
    try{await write('put',{file,id})}catch{miss=true}
   }
   first??=id
  }
  if(first)choose(first)
  $('radioNote').textContent=!first?'请选择有效音频文件':miss?'存储不可用，刚导入的歌曲仅本次有效。':'已添加到本机歌单，音频不会上传。'
 }
 $('removeTune').onclick=async()=>{
  const id=pick.value
  if(!localSongs.has(id))return
  pick.remove(pick.selectedIndex);localSongs.delete(id);choose('home')
  try{await write('delete',id)}catch{$('radioNote').textContent='仅本次移出，浏览器存储暂不可用。'}
 }
 return {
  refresh(){
   $('radioMute').textContent=active()?'静音':'播放'
   $('tuneStatus').textContent=(active()?'♪ ':'已静音 · ')+pick.selectedOptions[0].textContent
   return pick.value
  },
  fail(id){
   if(id===pick.value){pick.value='home';$('removeTune').hidden=true;this.refresh()}
   $('radioNote').textContent='无法播放该曲目，请检查文件格式或更换歌曲。'
  }
 }
}
