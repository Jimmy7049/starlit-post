// Inputs are metres/second, signed downhill grade and lateral lean.
const clip=x=>Math.max(0,Math.min(1,x))
const assets={lobby:['owl'],sled:['snow','jingle','dog','wind'],rail:['fear','riders','chain','wheel','wind'],slide:['slide','wind','jingle'],fight:['splash'],sling:['twang','ice'],hide:['jingle','snow'],sky:['wind','jingle']}
export function mix(mode,{v=0,down=0,inSnow=false,turn=0,lift=false,scream=false,brake=0}={}){
 const n=clip(v/({rail:36,slide:11,sled:10,sky:1}[mode]||1)),run=clip(v/2),bank=Math.min(1,Math.abs(turn)),d=clip(down)
 if(v<=.045&&!scream)return {}
 switch(mode){
 case 'rail':return {
  fear:[scream?.94+.18*n:0,1,.21],
  riders:[scream?.57+.11*n:0,.96+.06*n,-.36],
  chain:[lift?(inSnow?.9:.76)*run:0,.42+.44*clip(v/6),-.13],
  wheel:[run*((inSnow?.45:.18)+.17*n+.18*brake+.08*bank),.62+.71*n,.16*turn],
  wind:[lift?.035*n:run*(.24*n*n+.14*d*n),.68+.58*n+.12*d,-turn*.32]}
 case 'sled':return {
  snow:[run*(.24+.31*n+.15*bank),.69+.59*n,.32*turn],
  jingle:[run*(.15+.23*n+.06*bank),.58+.62*n,-.13+.17*turn],
  wind:[.23*n*n,.66+.42*n,-turn*.22]}
 case 'slide':return {slide:[run*(.27+.18*n+.14*bank),.65+.48*n,turn*.46],wind:[n*(.11+.26*d),.66+.42*n,-.2*turn]}
 case 'sky':return {wind:[.29*n,.74+.46*n,turn*.36]}
 default:return {}
 }
}
export function motionAudio(ctx,bus){
 const pending=new Map(),bank=new Map(),loops=new Map(),shots=new Set()
 let mode='',nextBark=0,lastBark=0,side=-1
 function load(key){
  if(pending.has(key))return pending.get(key)
  const job=fetch('./fx/'+key+'.mp3').then(r=>{if(!r.ok)throw Error(key);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>bank.set(key,b)).catch(()=>{pending.delete(key)})
  pending.set(key,job);return job
 }
 function voice(name,loop,rate,pan,gain){
  const src=ctx.createBufferSource(),vol=ctx.createGain(),lr=ctx.createStereoPanner?.()
  src.buffer=bank.get(name);src.loop=loop;src.playbackRate.value=rate;vol.gain.value=gain
  src.connect(vol)
  if(lr){lr.pan.value=pan;vol.connect(lr).connect(bus)}else vol.connect(bus)
  const item={src,vol,lr}
  src.onended=()=>{shots.delete(item);src.disconnect();vol.disconnect();lr?.disconnect()}
  return item
 }
 function stop(item){
  const now=ctx.currentTime
  item.vol.gain.cancelScheduledValues(now);item.vol.gain.setTargetAtTime(0,now,.032)
  item.src.stop(now+.17)
 }
 function scene(key){
  if(key===mode)return
  mode=key;nextBark=0
  for(const item of [...loops.values(),...shots])stop(item)
  loops.clear();shots.clear()
  return Promise.all((assets[key]||[]).map(load))
 }
 function hit(name,pan=0,gain=.65,rate=1,offset=0,duration){
  if(!mode||!bank.has(name)||shots.size>9)return
  const item=voice(name,false,rate*(.96+Math.random()*.08),pan,gain)
  shots.add(item)
  const t=ctx.currentTime,span=Math.min(duration??Infinity,item.src.buffer.duration-offset)/item.src.playbackRate.value
  item.vol.gain.setValueAtTime(0,t);item.vol.gain.linearRampToValueAtTime(gain,t+.004)
  item.vol.gain.setValueAtTime(gain,t+Math.max(.005,span-.06));item.vol.gain.linearRampToValueAtTime(0,t+span)
  item.src.start(t,offset);item.src.stop(t+span)
 }
 function move(key,state){
  if(key!==mode)return
  const now=ctx.currentTime,layers=mix(key,state)
  for(const [name,item] of loops)if(!layers[name]){stop(item);loops.delete(name)}
  for(const [name,[gain,rate,pan]] of Object.entries(layers)){
   if(!bank.has(name))continue
   let item=loops.get(name)
   if(!item){
    if(!gain)continue
    item=voice(name,true,rate,pan,0)
    item.src.start();loops.set(name,item)
   }
   item.vol.gain.setTargetAtTime(gain,now,name==='chain'?.036:.08)
   item.src.playbackRate.setTargetAtTime(rate,now,.09)
   item.lr?.pan.setTargetAtTime(pan,now,.1)
  }
  if(key==='sled'&&state.v>1.3&&now>=nextBark&&bank.has('dog')){
   side*=-1
   hit('dog',side*.42,.5,side>0?1.03:.89,lastBark%2?3.52:.16,1.03)
   lastBark++;nextBark=now+8+Math.random()*7
  }
 }
 return {scene,move,hit}
}
