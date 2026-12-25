export const walls=[
'#################',
'#.....#.........#',
'#.###.#.###.###.#',
'#...#...#.....#.#',
'###.#.###.###.#.#',
'#...#.....#...#.#',
'#.#####.#.#.###.#',
'#.......#.......#',
'#.###.#.#.#####.#',
'#...#.#.....#...#',
'###.#.###.#.#.###',
'#...#.....#.#...#',
'#.#.###.###.###.#',
'#.......#.......#',
'#################']
export const cover=[[4,3,.9,1],[12,3,.9,3],[8,3,.75,2],[2.5,7,.8,2],[6,6,.92,3],[10,8,.92,1],[13.5,7,.8,2],[4,11,.94,1],[8,11,.84,3],[12,11,.8,2],[10.8,5,.65,1],[5.4,9,.64,2]]
const {hypot,cos,sin,atan2,PI}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)
export const delta=a=>atan2(sin(a),cos(a))
export const gear=['造雪枪','收枪','雪桶']
export const stance=['站立','蹲下','趴下']
export const tints=['#ffb241','#52ebff','#ff7889','#ae95ff','#7ce4ae','#fa8df3']
export function arena(indoor,duo=false,random=Math.random){
 const points=indoor?[[1.5,1.5],[5.5,1.5],[15.5,5.5],[1.5,13.5],[11.5,11.5]]:[[2,12],[14,2],[2,2],[14,12],[8,6],[8,9]]
 const players=points.map(([x,y],id)=>({id,x,y,hp:2,dead:0,kills:0,bot:id>0&&(!duo||id!==1),a:0,pose:0,points:0,hit:0,shots:0,cool:id?1+id*.38:0,flash:0,safe:0,step:0}))
 const me=players[0],traces=[],state={players,me,traces,indoor,duo,time:60,gear:0,ammo:16,tip:'',ttl:0}
 function clear(x,y,r=.29){
  if(indoor){
   for(const dx of [-r,r])for(const dy of [-r,r])if(walls[Math.floor(y+dy)]?.[Math.floor(x+dx)]!=='.')return false
   return true
  }
  return x>=r&&x<=16-r&&y>=r&&y<=14-r&&!cover.some(([u,v,w])=>hypot(u-x,v-y)<w+r)
 }
 function visible(a,b){
  const len=distance(a,b)
  if(indoor){
   for(let i=.04;i<len;i+=.055)if(!clear(a.x+(b.x-a.x)*i/len,a.y+(b.y-a.y)*i/len,.015))return false
   return true
  }
  for(const [x,y,r,h] of cover){
   const t=Math.min(1,Math.max(0,((x-a.x)*(b.x-a.x)+(y-a.y)*(b.y-a.y))/(len*len||1)))
   const gap=hypot(x-a.x-(b.x-a.x)*t,y-a.y-(b.y-a.y)*t)
   if(gap>r)continue
   // Sample the lower end of the trajectory inside the obstacle footprint.
   const at=Math.max(0,Math.min(1,t+Math.sign(b.pose-a.pose)*Math.sqrt(r*r-gap*gap)/(len||1)))
   if(h>=3||h>=(3-a.pose)*(1-at)+(3-b.pose)*at-.32)return false
  }
  return true
 }
 function move(p,dx,dy,dt){
  if(p.dead)return
  const l=Math.max(1,hypot(dx,dy)),v=dt*(indoor?3.3:4.4)*[1,.61,.31][p.pose]/l
  const can=(x,y)=>clear(x,y)&&(indoor||!players.some(o=>p!==o&&!o.dead&&hypot(x-o.x,y-o.y)<.65))
  if(can(p.x+dx*v,p.y))p.x+=dx*v
  if(can(p.x,p.y+dy*v))p.y+=dy*v
  p.step+=hypot(dx,dy)*v
 }
 function waypoint(p,b){
  const sx=Math.floor(p.x),sy=Math.floor(p.y),q=[[sx,sy,null]],seen=new Set([sy*20+sx])
  for(let i=0;i<q.length;i++){
   const [x,y,first]=q[i]
   if(x===Math.floor(b.x)&&y===Math.floor(b.y))return first||b
   for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const u=x+dx,v=y+dy,id=v*20+u
    if(seen.has(id)||!clear(u+.5,v+.5))continue
    seen.add(id);q.push([u,v,first||{x:u+.5,y:v+.5}])
   }
  }
  return b
 }
 function tip(msg){state.tip=msg;state.ttl=1.1}
 const cells=[]
 if(indoor)walls.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='.')cells.push({x:x+.5,y:y+.5})}))
 if(!indoor)for(let x=1;x<16;x++)for(let y=1;y<14;y++)if(clear(x,y))cells.push({x,y})
 function respawn(p){
  const places=cells.filter(c=>distance(p,c)>1&&players.every(o=>o.dead||distance(o,c)>1.5))
  const c=places[Math.floor(random()*places.length)]
  const dirs=[0,PI/2,PI,-PI/2].filter(a=>clear(c.x+cos(a),c.y+sin(a)))
  Object.assign(p,c,{a:dirs[Math.floor(random()*dirs.length)]??0,hp:2,dead:0,goal:null,safe:1.2,flash:0})
  if(!p.bot){state.ammo=16;tip((duo?'P'+(p.id+1)+' ':'')+'已复活 · 短暂无敌')}
 }
 function fire(p,aim=null){
  if(p.dead||p.cool>0||state.time<=0)return
  const bot=p.bot,bucket=indoor&&!bot&&state.gear===2
  if(indoor&&!bot&&state.gear===1){tip('已收枪 · 切换装备再出手');return}
  if(indoor&&!bot&&!bucket&&!state.ammo){tip('切到雪桶补充雪量');return}
  const range=bucket?3.25:indoor?10:12
  const candidates=players.filter(b=>b!==p&&!b.dead&&b.safe<=0&&distance(p,b)<range&&visible(p,b))
  const bearing=b=>atan2(b.y-p.y,b.x-p.x)
  const facing=aim?.angle??p.a
  if(indoor&&!bot)candidates.sort((a,b)=>Math.abs(delta(facing-bearing(a)))-Math.abs(delta(facing-bearing(b))))
  else candidates.sort((a,b)=>distance(a,aim||p)-distance(b,aim||p))
  let target=candidates[0]
  if(bot&&!target)return
  if(indoor&&!bot&&target&&Math.abs(delta(facing-bearing(target)))>(bucket?.65:.075+.31/distance(p,target)))target=null
  if(!indoor&&aim&&target&&distance(aim,target)>1.65)target=null
  if(!bot&&indoor&&!bucket){state.ammo--;p.kick=.16}
  if(!bot&&bucket)state.ammo=Math.min(16,state.ammo+6)
  // Resolve hits at release, before rendering the short snow trail.
  // Only take an inaccurate shot when this bot has a surplus hit.
  const precise=!bot||2*p.hit<=p.shots||random()<.60
  const hit=target&&precise
  const angle=target?bearing(target):indoor?facing:aim?bearing(aim):p.a
  const direction=angle+(precise?0:(random()<.5?-.42:.42))
  if(!indoor||bot)p.a=direction
  p.shots++;p.cool=indoor?2:bot?(1.4+random()*1.35):.53
  let end=hit?target:{x:p.x,y:p.y}
  if(!hit)for(let t=.04;t<range;t+=.05){
   const q={x:p.x+t*cos(direction),y:p.y+t*sin(direction),pose:p.pose}
   if(!visible(p,q)||q.x<0||q.y<0||q.x>16||q.y>14)break
   end=q
  }
  traces.push({id:p.id,x:p.x,y:p.y,u:end.x,v:end.y,age:0,hit:!!hit,bucket,screen:aim?.screen})
  if(hit){
   p.hit++;p.points++;target.flash=.34;target.safe=target.bot?.16:.8
   const name=o=>o.bot?'AI '+o.id:'P'+(o.id+1)
   if(indoor)target.safe=0
   if(--target.hp===0){
    target.dead=2;p.kills++
    if(!bot){state.reward?.(1);tip(name(p)+' 击倒 '+name(target)+' ★ +1')}
    else if(!target.bot)tip(name(target)+' 被击倒 · 2 秒复活')
   }else if(!bot)tip('命中 '+name(target)+' · 剩 1 心')
   else if(!target.bot)tip(name(target)+' 被击中 · 剩 1 心')
  }
  state.sound?.(p,hit,bucket)
 }
 function update(dt){
  state.time=Math.max(0,state.time-dt);state.ttl-=dt
  for(const q of traces)q.age+=dt
  while(traces.length&&traces[0].age>(indoor?.57:.31))traces.shift()
  for(const p of players){
   p.kick=Math.max(0,(p.kick||0)-dt);p.cool=Math.max(0,p.cool-dt);p.safe-=dt;p.flash-=dt
   if(p.dead){
    p.dead=Math.max(0,p.dead-dt)
    if(!p.dead)respawn(p)
    continue
   }
   if(!p.bot)continue
   const possible=players.filter(b=>p!==b&&!b.dead&&b.safe<=0)
   if(!possible.length)continue
   possible.sort((a,b)=>distance(p,a)-distance(p,b))
   const b=possible.find(o=>visible(p,o))||possible[0],see=visible(p,b),d=distance(p,b)
   if(!see||d>5.8){
    if(!p.goal||state.time<p.refresh||distance(p,p.goal)<.19){
     p.goal=see?b:waypoint(p,b);p.refresh=state.time-.45
    }
    const a=atan2(p.goal.y-p.y,p.goal.x-p.x)
    move(p,cos(a),sin(a),dt*.62)
   }else{
    const a=atan2(b.y-p.y,b.x-p.x),s=sin(state.time*1.53+p.id)
    move(p,-sin(a)*s,cos(a)*s,dt*.46)
   }
   fire(p)
  }
 }
 function equip(id){state.gear=id;if(id===2)state.ammo=16;tip(gear[id]+(id===2?' · 已补满，可近距离泼雪':''))}
 return Object.assign(state,{fire,move,update,clear,visible,equip,tip})
}
