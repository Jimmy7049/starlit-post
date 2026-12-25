export const localSongs=new Map()
export const titles={home:'雪村夜曲',lane:'慢慢骑过冬天',spark:'星光派对',lobby:'木堡狂欢节',sled:'雪铃快跑',fight:'雪球摇摆舞',hide:'松林里的小脚尖',sling:'弹跳冰糖',slide:'彩虹糖滑道',rail:'穿越极光',sky:'鲸鱼来信'}
export function soundtrack(ctx,out,fail){
 const cache=new Map(),positions={}
 let live,wanted,serial=0
 function fade(){
  if(!live)return
  const {src,g,key,started}=live,t=ctx.currentTime
  positions[key]=(t-started)%src.buffer.duration
  g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.095)
  src.stop(t+.5);live=null
 }
 async function select(key){
  if(key===wanted)return
  wanted=key;const ticket=++serial
  if(!key){fade();return}
  try{
   if(!cache.has(key))cache.set(key,(localSongs.has(key)?localSongs.get(key).arrayBuffer():fetch(key==='home'?'./nocturne.mp3':'./music/'+key+'.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})).then(b=>ctx.decodeAudioData(b)))
   const buffer=await cache.get(key)
   if(ticket!==serial)return
   if(live?.key===key)return
   fade()
   const src=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime,offset=positions[key]||0
   src.buffer=buffer;src.loop=true;src.connect(g).connect(out)
   g.gain.value=0;g.gain.setTargetAtTime(key==="rail"?.24:1,t,.14);src.start(t,offset)
   live={src,g,key,started:t-offset}
   for(const old of cache.keys())if(cache.size>3&&old!=='home'&&old!==key)cache.delete(old)
  }catch{
   cache.delete(key)
   if(ticket===serial){wanted=null;fail(key);if(key!=='home')select('home')}
  }
 }
 return select
}
