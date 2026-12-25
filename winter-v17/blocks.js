import M from './rigid.js'
const {Bodies,Body,Composite,Engine,Events,Constraint}=M
export const limits=[2,3,5,6,8,10],start={x:154,y:337}
export const gravity=770
export function aim(x,y,t=.86){
 const vx=Math.max(130,Math.min(930,(x-start.x)/t))
 t=(Math.max(x,start.x+1)-start.x)/vx
 return [vx,Math.max(-760,Math.min(280,(y-start.y)/t-gravity*(t+1/120)/2))]
}
export function fort(lvl,sound=()=>{}){
 const engine=Engine.create({positionIterations:9,velocityIterations:8,enableSleeping:true})
 engine.gravity.y=gravity/1000
 const wood=[],floor=480,cx=697,cy=lvl>2?246:lvl===2?262:floor-38
 const add=thing=>{Composite.add(engine.world,thing);return thing}
 const base=add(Bodies.rectangle(500,floor+60,2000,120,{isStatic:true,friction:1}))
 const bird=add(Bodies.circle(cx,cy,36,{isStatic:true,isSensor:true,collisionFilter:{mask:2}}))
 const state={wood,cx,cy,lvl,left:limits[lvl],ball:null,win:false,elapsed:0,trail:[],hit:0}
 function block(x,y,w,h,angle=0){
  const b=add(Bodies.rectangle(x,y,w,h,{angle,density:.0016,friction:.68,restitution:.09,frictionAir:.003}))
  Object.assign(b,{w,h,idWood:wood.length});wood.push(b)
  return b
 }
 if(!lvl)for(const s of [-1,1])block(cx+s*94,floor-74,31,148)
 if(lvl===1){
  for(const s of [-1,1])for(let i=0;i<4;i++)block(cx+s*100,floor-22-i*44,44,44)
  block(cx,floor-192,262,32)
 }
 if(lvl===2){
  // A quarter turn multiplies the radius by the golden ratio.
  const point=t=>{
   const r=47*Math.pow((1+Math.sqrt(5))/2,t/(Math.PI/2))
   return [cx+r*Math.cos(t-.32),cy+r*Math.sin(t-.32)]
  }
  for(let i=0;i<26;i++){
   const [x,y]=point(i*.2),[X,Y]=point((i+1)*.2)
   const b=block((x+X)/2,(y+Y)/2,Math.hypot(X-x,Y-y)-1.5,19,Math.atan2(Y-y,X-x))
   b.pin=add(Constraint.create({pointA:{...b.position},bodyB:b,length:0,stiffness:.97,damping:.5}))
  }
 }
 if(lvl>=3){
  // Staggered timber frames. Each impact breaks the pegs on one short section.
  const sides=[4,6,16][lvl-3],pieces=[3,2,1][lvl-3]
  for(let layer=0;layer<lvl;layer++){
   const radius=68+layer*35
   const span=2*radius*Math.tan(Math.PI/sides)/pieces
   const row=[]
   for(let i=0;i<sides;i++){
    const a=i*2*Math.PI/sides+(lvl===4?Math.PI/6:0)+(lvl===5?layer*.12:0)
    for(let j=0;j<pieces;j++){
     const d=(j-(pieces-1)/2)*span
     const b=block(cx+radius*Math.cos(a)-d*Math.sin(a),cy+radius*Math.sin(a)+d*Math.cos(a),span-2,17,a+Math.PI/2)
     b.row=row;b.index=row.length;row.push(b)
     Body.setStatic(b,true);b.collisionFilter.category=8;b.collisionFilter.mask=2
    }
   }
  }
 }
 const release=b=>{if(b?.pin){Composite.remove(engine.world,b.pin);b.pin=null;M.Sleeping.set(b,false)}}
 Events.on(engine,'collisionStart',({pairs})=>{
  for(const {bodyA:a,bodyB:b} of pairs){
   const ball=state.ball
   if(!ball||a!==ball&&b!==ball)continue
   const other=a===ball?b:a
   if(other===bird){if(!state.win)sound('squawk');state.win=true;continue}
   if(other===base){if(ball.speed>2)sound('splash');continue}
   if(other.idWood===undefined)continue
   if(ball.speed>1.2){sound('wood');state.hit++}
   if(other.row&&other.isStatic&&!ball.spent){
    ball.spent=true
    const row=other.row
    for(let j=-1;j<=1;j++){
     const part=row[(other.index+j+row.length)%row.length]
     if(!part.isStatic)continue
     Body.setStatic(part,false);M.Sleeping.set(part,false);part.collisionFilter.category=4;part.collisionFilter.mask=5
     Body.setVelocity(part,{x:ball.velocity.x*.34+j*2,y:-2+j})
     Body.setAngularVelocity(part,.09*(j||.6))
    }
   }
   if(lvl===2&&other.pin){
    for(let i=-1;i<=1;i++)release(wood[other.idWood+i])
   }
   if(!lvl&&!other.tipped){
    other.tipped=true
    Body.setAngularVelocity(other,ball.velocity.x>0?.126:-.126)
   }
  }
 })
 function shoot(v){
  if(!state.left||state.ball||state.win)return false
  const b=state.ball=add(Bodies.circle(start.x,start.y,15,{density:[.012,.005,.0025,.004,.004,.004][lvl],frictionAir:0,restitution:.18,collisionFilter:{category:2}}))
  Body.setVelocity(b,{x:v[0]/60,y:v[1]/60});state.left--;state.trail=[];state.elapsed=0;sound('twang')
  return true
 }
 let acc=0
 function step(dt){
  acc+=dt
  while(acc>=1/120){
   Engine.update(engine,1000/120);acc-=1/120
   const b=state.ball;if(!b)continue
   state.elapsed+=1/120
   if(!state.trail.length||Math.hypot(b.position.x-state.trail.at(-1).x,b.position.y-state.trail.at(-1).y)>22)state.trail.push({...b.position})
   if(b.spent||state.elapsed>3||b.position.x>1010||b.position.x<0||state.elapsed>1.2&&b.speed<.18){
    Composite.remove(engine.world,b);state.ball=null
   }
  }
 }
 return Object.assign(state,{shoot,step})
}
