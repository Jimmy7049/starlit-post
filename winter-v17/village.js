import {buildPark} from './rails.js';
import {cabin} from './cabin.js';
import {rng} from "./textures.js?v=19";
const tau=Math.PI*2,sin=Math.sin,cos=Math.cos,rand=rng(2512);
const white=0xffffff;
function color(hex,v=1){return [((hex>>16)&255)*v,((hex>>8)&255)*v,(hex&255)*v]}
export function village(){
 const staticMesh=[],door=[],glows=[],blocks=[],pools=[],shade=[],sparkles=[];
 let out=staticMesh,origin=[0,0],a=0;
 const at=(x,z,angle=0)=>{origin=[x,z];a=angle};
 function pt(x,y,z){return [origin[0]+x*cos(a)+z*sin(a),y,origin[1]+z*cos(a)-x*sin(a)]}
 function tri(v,w,u,tex=0){out.push(...v,...w,...u,tex)}
 function vertex(p,rgb,u=0,v=0){return [...pt(...p),...rgb,u,v]}
 function face(P,Q,R,S,col,tex=0,m=1,n=1,v=1){
  const c=color(col,v),A=vertex(P,c,0,0),B=vertex(Q,c,m,0),C=vertex(R,c,m,n);
  tri(A,B,C,tex);if(S)tri(A,C,vertex(S,c,0,n),tex)
 }
 function panel(x,y,z,w,h,col,tex=0){face([x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],col,tex)}
 function box(x,y,z,w,h,d,col,tex=0){
  let l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2;
  let lt=[l,t,f],rt=[r,t,f],lb=[l,b,f],rb=[r,b,f],L=[l,t,k],R=[r,t,k],B=[l,b,k],D=[r,b,k];
  face(lt,rt,rb,lb,col,tex);face(R,L,B,D,col,tex,1,1,.84);
  face(L,lt,lb,B,col,tex,1,1,.73);face(rt,R,D,rb,col,tex,1,1,.63);
  face(L,R,rt,lt,col,tex,1,1,1.16);face(lb,rb,D,B,col,0,1,1,.5)
 }
 function rod(A,B,r,col,n=5,r2=r,tex=0){
  const [x,y,z]=A,[X,Y,Z]=B;let dx=X-x,dy=Y-y,dz=Z-z;
  const len=Math.hypot(dx,dy,dz);dx/=len;dy/=len;dz/=len;
  const t=Math.hypot(dz,dx),u=t?dz/t:1,w=t?-dx/t:0;
  let p,q;
  for(let j=0;j<=n;j++){
   const angle=j*tau/n,h=cos(angle),l=sin(angle);
   const i=h*u+l*dy*w,k=h*w-l*dy*u,m=l*(dz*u-dx*w);
   const P=[x+r*i,y+r*m,z+r*k],Q=[X+r2*i,Y+r2*m,Z+r2*k];
   if(j){
    if(tex){
     const shade=.68+.35*m+.26*k-.09*i;
     const tint=color(col,shade);
     const offset=Math.sin(y*73+x*32+z*17);
     const v=(a,b,u,v)=>[...pt(...a),...b,u*(1+.14*offset)+offset,v+.42*offset];
     const A=v(p,tint,0,(j-1)/n),B=v(q,tint,len*.37,(j-1)/n),C=v(Q,tint,len*.37,j/n),D=v(P,tint,0,j/n);
     tri(A,B,C,tex);tri(A,C,D,tex)
    }else face(p,q,Q,P,col,0,1,1,.85+.16*m+.15*k-.1*i);
    if(out===door)face(B,q,Q,null,col,0,1,1,1.08)
   }p=P;q=Q
  }
 }
 function glow(x,y,z,r,str=1,type=0){glows.push([...pt(x,y,z),r,str,type,rand()*tau])}
 function block(x,z,w,d=w){const [X,,Z]=pt(x,0,z);blocks.push([X,Z,...(Math.abs(sin(a))>.6?[d,w]:[w,d])].map((v,i)=>i<2?v:v/2+.28))}
 function pool(x,z,r,k=1){const [X,,Z]=pt(x,0,z);pools.push([X,Z,r,k])}
 function shadow(x,z,r){const [X,,Z]=pt(x,0,z);shade.push([X,Z,r])}
 function garland(A,B,sag,n,big=false){
  let last;
  for(let i=0;i<=n;i++){
   const t=i/n,P=A.map((v,j)=>v*(1-t)+B[j]*t);P[1]-=sag*4*t*(1-t);
   if(i)rod(last,P,big?.052:.014,big?0x144436:0x332838,4);
   if(big&&i%3===1)box(...P,.12,.12,.12,0xb31d23);
   glow(P[0],P[1]-.048,P[2]+.065,big?.21:.28,.93,i%7===1?1:0);
   last=P
  }
 }
 function windowAt(x,y,z,w,h){
  box(x,y,z,w+.24,h+.22,.16,0x482023);panel(x,y,z+.085,w,h,white,7);
  box(x,y-h*.5-.11,z+.02,w+.45,.12,.32,0x783c26);
  box(x,y-h*.5-.045,z+.05,w+.47,.09,.34,0xacc6ec);
  for(const side of [-1,1])box(x+side*(w*.5+.065),y,z+.1,.08,h+.17,.09,0xc77537);
  glow(x,y,z+.18,w*1.54,.87,2);pool(x,z+.7,3.34,.76)
 }
 function house(x,z,rot,large=false){
  at(x,z,rot);
  const w=large?10:6.3,d=large?9.6:4.4,h=large?3.95:2.95,b=w/2,peak=large?6.96:5.2;
  const wood=large?0x9f4d2b:rand()>.48?0x803937:0x584850;
  if(!large)block(0,-d/2,w,d);
  if(large)for(const side of [-1,1])block(side*1.58,.93,.42);
  box(0,large?.15:.23,-d/2,w+.17,large?.30:.46,d+.18,0x433144);
  if(!large)box(0,h/2,-d/2-(large?.26:.05),w,h,d-(large?.52:.1),wood,1);
  if(large){
   for(let side of [-1,1])box(side*2.98,1.98,-.055,4.04,h,.1,0x391f1d);
   for(let j=0;j<14;j++){
    const y=.46+.25*j;
    for(let side of [-1,1])rod([side*.99,y,0],[side*5.1,y,0],.143,[0x965b3d,0xb97448,0x915638,0xb9703e][j%4],10,.143,1);
    for(const side of [-1,1])rod([side*.97,y,.02],[side*.97,y,.17],.096,0x8b5030,9);
   }
   box(0,3.44,-.075,2,.99,.16,0x844122,1);
   box(0,2,-9.51,10,4,.18,0x723321,1);
   for(const side of [-1,1])box(4.91*side,2,-d/2,.18,4,d,0x703021,1);
  }
  if(!large)for(let j=0;j<11;j++){
   const y=.38+.243*j;
   rod([-b-.1,y,0],[b+.1,y,0],.132,j%2?0x75402e:0x834631,7,.132,1)
  }
  for(let zz of [0,-d]){
   face([-b,h,zz],[b,h,zz],[0,peak,zz],null,0x50302a,1);
   if(zz===0)for(let j=0;j<13;j++){
    const t=j/13,len=b*(1-t),yy=h+(peak-h)*t;
    panel(0,yy,.022,len*2,(peak-h)/13*.985,j%3?0x764329:0x884d32,1)
   }
   for(let i=0;i<9;i++){const y=h+(peak-h)*i/9;panel(0,y,zz+(zz?-.016:.016),w*(1-i/9),.038,0x402238)}
  }
  for(let side of [-1,1]){
   const e=b+.65,edge=h-.3;
   for(let [offset,col] of [[0,0x43202b],[.24,0xcbdff9]]){
    face([0,peak+.13+offset,.62],[side*e,edge+offset,.62],[side*e,edge+offset,-d-.55],[0,peak+.13+offset,-d-.55],col,offset?2:1);
    face([0,peak+.13+offset,.63],[side*e,edge+offset,.63],[side*e,edge+offset-.22,.63],[0,peak+offset-.09,.63],offset?0xafc5e0:0x612922);
   }
   // Slumped snow over the fascia. Short icicles catch light under the eave.
   for(let j=0;j<36;j++){
    const u=j/36,X=side*e*u,Y=peak+.364+(edge-peak-.13)*u;
    const r=.148+.036*sin(u*18)+rand()*.043;
    rod([X,Y,.65],[X+side*e/36,Y+(edge-peak-.13)/36,.65],r,0xc8daf3,7,r*.99,2);
    if(rand()<.59)rod([X,Y-.12,.696],[X,Y-.16-rand()*.264,.71],.023+rand()*.018,0xabbad3,4,.003);
   }
   box(side*e,edge,-d/2,.19,.51,d+1.18,0x7a3e33);
   box(side*e,edge+.2,-d/2,.21,.18,d+1.21,0xbbcfee);
   rod([0,peak+.36,.6],[side*e,edge+.24,.6],.12,0xb7c6de,7);
   rod([0,peak+.12,.66],[side*e,edge,.66],.1,0x84321e,6);
   garland([0,peak+.03,.72],[side*e,edge-.1,.72],.09,large?31:18);
   box(side*(b-.11),h/2,.08,.29,h,.39,0x603024,1);
   if(large){
    const cx=side*3.18;
    box(cx,2.78,.24,2.34,.146,.33,0x67301d,1);
    rod([cx-1.16,2.9,.26],[cx+1.18,2.9,.26],.112,0xc5d5f4,8,.094,2);
    for(let t of [-1,1])for(let j=0;j<3;j++){
     const val=cx+t*(1.193+j*.125);
     box(val,1.85,.198,.123,1.782,.14,j%2?0x56281e:0x622e21,1);
     for(let y of [1.28,2.38])box(val,y,.289,.127,.075,.04,0x261b20)
    }
    for(let j=0;j<3;j++)glow(cx-.62+j*.62,1.34,.34,.63,.41,2)
   }
   windowAt(side*(large?3.18:1.96),1.84,.18,large?1.88:1.16,large?1.65:1.36);
   for(let j=0;j<2;j++){
    const zz=-1.25-j*(d-2.5);
    at(x+side*b*cos(rot)+zz*sin(rot),z-side*b*sin(rot)+zz*cos(rot),rot+side*Math.PI/2);
    windowAt(0,1.78,.035,1.44,1.25);at(x,z,rot)
   }
   garland([0,h-.05,.46],[side*b,h-.05,.46],.42,large?26:13,true)
  }
  box(-b*.56,peak-.99,-d*.6,.72,2.45,.86,0x633138,1);
  box(-b*.56,peak+.2,-d*.6,.92,.2,1,0x352331);
  box(-b*.56,peak+.35,-d*.6,.94,.15,1.03,0xdceaff);
  if(!large){
   panel(0,1.32,.11,1.48,2.48,white,6);box(0,.14,.28,1.81,.24,.76,0x694538);
   windowAt(0,h+.76,.09,1,.93);return
  }
  // clock, illuminated sign, timber veranda
  panel(0,5.16,.18,1.54,1.54,white,4);glow(0,5.16,.24,1.29,.08,2);
  for(let i=0;i<44;i++){const t=tau*i/44;glow(.77*cos(t),5.16+.77*sin(t),.24,.13)}
  for(let side of [-1,1]){
   box(side*1.58,1.74,.93,.28,3.48,.28,0x893f20,1);
   for(let [y,w,c] of [[.29,.55,0x402c37],[.59,.6,0x92502e],[3.18,.47,0xa6532a]])box(side*1.58,y,.93,w,.24,w,c);
   for(let i=0;i<21;i++)glow(side*1.58+.156*cos(i),.55+i*.128,.99+.15*sin(i),.195);
   rod([side*1.58,2.62,.94],[side*2.11,3.32,.94],.116,0x6e311c);
   box(side*1.04,1.55,.12,.18,2.88,.3,0x592714,1);
   lamp(side*1.315,2.13,.36,.54);
  }
  box(0,3.39,.64,4.57,.23,1.65,0x612619,1);
  box(0,3.54,.64,4.62,.14,1.72,0xe3edff);
  box(0,3.61,1.5,4.63,1.04,.17,0x64291c);panel(0,3.61,1.595,4.56,1.0,white,3);
  garland([-2.24,3.16,1.49],[2.24,3.16,1.49],.15,27,true);
  for(let i=0;i<3;i++)box(0,.052+i*.115,1.08-i*.18,3.93-i*.24,.115,2.16-i*.36,i%2?0x915036:0x64321e,1);
  pool(0,1.86,3.7,1.1);

  box(0,2.97,.1,2.2,.18,.36,0x562720);
  out=door;
  box(0,1.61,.084,1.91,2.56,.126,0x572c1a);panel(0,1.61,.15,1.91,2.56,white,6);
  box(.72,1.41,.178,.12,.39,.07,0x301922);rod([.7,1.43,.24],[.43,1.43,.24],.055,0xffba4d,8);
  panel(0,2,.255,1.31,1.31,0xfff0d8,10);
  out=staticMesh
  }
 function lamp(x,y,z,k=1){
  box(x,y,z,.39*k,.61*k,.39*k,0xffe8b0);
  for(let i of [-1,1])for(let j of [-1,1])box(x+i*.202*k,y,z+j*.202*k,.042*k,.63*k,.042*k,0x2e2030);
  box(x,y-.339*k,z,.54*k,.085*k,.54*k,0x342535);
  box(x,y+.33*k,z,.58*k,.09*k,.58*k,0x4a2c27);
  rod([x,y+.36*k,z],[x,y+.62*k,z],.406*k,0xd5e6ff,8,.035);
  glow(x,y,z+.21*k,k*1.88,1.45,2);glow(x,y,z-.21*k,k,1.1,2)
 }
 house(0,0,0,true);
 for(const side of [-1,1]){
  for(const z of [3,12.8,22.4])house(13*side,z,-side*Math.PI/2);
  house(4.4*side,26,Math.PI);
 }
 at(0,0);
 for(const side of [-1,1]){
  for(const z of [6.6,23]){
   const x=side*(z===6.6?5.36:7.65);
   if(side>0&&z===6.6)continue;
   block(x,z,.48);shadow(x,z,1.6);pool(x,z,3.85,1.1);
   rod([x,0,z],[x,3.31,z],.11,0x31253b,9,.064);
   for(let [y,r,h] of [[.24,.23,.5],[.52,.19,.13],[2.99,.16,.13],[2.7,.11,.08]])rod([x,y-h/2,z],[x,y+h/2,z],r,0x654132,9);
   lamp(x,3.42,z)
  }
  for(const z of [1.3,20.2]){
   for(let j=0;j<5;j++){
    const x=side*(4.5+j*1.53);
    box(x,.53,z,.19,1.16,.2,0x62333a,1);box(x,1.15,z,.24,.13,.24,0xf0f5ff);
    if(j)for(let y of [.41,.86]){
     box(x-side*.76,y,z,1.53,.15,.1,0x763c32,1);
     box(x-side*.76,y+.096,z,1.53,.075,.14,0xc3d6ff)
    }
   }
   block(side*7.56,z,6.25,.2)
  }
 }
 garland([-13,5.8,6.6],[-5.36,3.94,6.6],1.09,23);
 garland([-5.36,3.94,6.6],[-4.89,4.1,.33],.68,17);
 garland([13,6.8,6.6],[4.9,6.1,.33],.54,31);
 garland([-13,5.85,17.6],[13,5.85,17.6],1.7,55);
 // Cast iron post box
 const px=-3.76,pz=7.34;
 at(px,pz,.21);block(0,0,1.04);shadow(0,0,1.45);
 box(0,1,0,1.02,1.84,.84,0x9a1824);
 for(let [y,w,t,c] of [[.14,1.14,.27,0x302337],[.35,1.08,.11,0x760d19],[1.84,1.14,.14,0x851823],[1.94,1.17,.1,0xf1f5ff]])box(0,y,0,w,t,w*.81,c);
 rod([-.55,1.98,0],[.55,1.98,0],.37,0xe1eeff,12);
 panel(0,1.09,.427,.88,1.21,white,5);
 at(0,0);
 function fir(x,z,h,holiday=false,far=false){
  const rad=h*.287;
  if(!far){block(x,z,rad*(holiday?2.44:1.55));shadow(x,z,rad*1.8)}
  rod([x,0,z],[x,h*.72,z],h*.036,0x532a25,6,.04);
  const height=h*(holiday?1:far?1.23:1.22),width=height*(holiday?.64:.49+.067*sin(x*47+z));
  const n=far?2:holiday?6:4,base=rand()*tau;
  for(let j=0;j<n;j++){
   const a=base+Math.PI*j/n,off=holiday?.05:0;
   const tint=holiday?0x899889:far?0x607ba0:sin(x+z)>0?0x9ab5d5:0x8faac5;
   const t=(u,v)=>[x+cos(a)*width*u+off*sin(a),height*v*(1+.039*sin(a*6+x))-.042,z+sin(a)*width*u-off*cos(a)];
   face(t(-.5,1),t(.5,1),t(.5,0),t(-.5,0),tint,9,1,1,.81+.16*cos(a))
  }
  if(far)return;
  if(holiday){
   for(let j=0;j<410;j++){
    const f=j/410,ang=tau*f*9+.16*sin(f*108),r=rad*(.847-f*.792)+.015;
    const X=x+r*cos(ang),Z=z+r*sin(ang),Y=h*(.115+.858*f)+.092*sin(j*14.4);
    if(j%4===0){const q=.078+rand()*.033;rod([X,Y-q,Z],[X,Y,Z],.025,j%8?0x941925:0xcf8f3a,7,q);rod([X,Y,Z],[X,Y+q,Z],q,j%8?0xff2738:0xffc836,7,.021)}
    else glow(X,Y,Z,.16+rand()*.184,.7,j%6===1?1:0)
   }
   for(let i=0;i<10;i++){
    const p=j=>[x+sin(j*tau/10)*(j%2?.207:.464),h+.168+cos(j*tau/10)*(j%2?.207:.464),z];
    face([x,h+.16,z+.16],p(i),p(i+1),null,i%2?0xffd875:0xfff6ae)
   }
   glow(x,h+.16,z+.19,1.65,1.15,2);pool(x,z+.87,3.85,.93);
   for(let j=0;j<14;j++){
    const ang=j*2.36,k=.36+rand()*.54,X=x+rad*1.04*sin(ang),Z=z+rad*1.04*cos(ang);
    box(X,k*.47,Z,k,k*.94,k,[0x9e1228,0x247c64,0xe39a3b][j%3]);box(X,k*.47,Z,k*.17,k*.96,k*1.02,0xffd170);box(X,k*.47,Z,k*1.02,k*.96,k*.17,0xf5c063)
   }
  }
 }
 fir(5.27,4.68,6.38,true);fir(-6.12,2.92,5.91);
 for(const side of [-1,1]){
  for(let [x,z,h] of [[11.3,4.7,4.2],[3.6,23.1,4.86],[11.52,17.7,3.2],[5.7,-4,4.1]])fir(side*x,z,h);
  for(let j=0;j<22;j++){
   fir(side*(37+rand()*5),-12+j*2.34,4+rand()*6,false,true);
   fir(-21+j*2,side<0?-31-rand()*6:50+rand()*6,4+rand()*6,false,true)
  }
 }
 // Frozen path and light pools sampled in world space.
 function ground(x,z){
  let k=0,dim=0;for(const [X,Z,r,f] of pools){const d=Math.max(0,1-((X-x)**2+(Z-z)**2)/(r*r));k+=d*d*f}
  for(const [X,Z,r] of shade){
   const u=(x-X)/r,v=(z-Z)/r;
   dim+=.76*Math.max(0,1-u*u-v*v)+.42*Math.max(0,1-3*(u+.42*v)**2-.38*(v-.65)**2);
  }
  k=1.52*(1-Math.exp(-k*.98));
  const path=Math.abs(x-.62*sin(z*.39));
  const drift=Math.max(0,Math.min(1,(path-1.27)*1.18));
  const bank=Math.exp(-((path-2.1)**2)*2.86)*Math.max(0,Math.min(1,(z-1.8)*.5));
  const ridge=.44+.25*cos(x*2.1-z*.49)+.14*sin(z*2.2)+rand()*.17;
  const y=drift*(.041+.098*ridge+rand()*.013)+bank*(.052+ridge*.066);
  const v=rand()*5+drift*(ridge*34-11)-dim*72+bank*22+sin(x*.92+z*.28)*5;
  const trench=Math.exp(-((path-1.02)**2)*52)*11;
  return [x,y,z,112+v+k*160-trench,146+v+k*65-trench,192+v-k*15-trench,x*.32+.105*sin(z*.83+x*.31),z*.32+.11*sin(x*.8+z*.22)]
 }
 let line;
 for(let j=0;j<=183;j++){
  let row=[];
  for(let i=0;i<=114;i++){
   const p=ground(i/3-19,j/3-11);row.push(p);
   if(i&&j){tri(line[i-1],line[i],p,2);tri(line[i-1],row[i-1],p,2)}
  }line=row
 }
 for(let i=0;i<580;i++)sparkles.push([rand()*29-14,.09,rand()*27]);
 // Small overlapping depressions along the path.
 for(let j=0;j<24;j++){
  const Z=2.38+j*.57,X=.55*sin(Z*.39)+(j%2?.104:-.104),a=.16*cos(Z*.39)+(j%2?-.092:.092);
  for(let i=0;i<11;i++){
   const edge=k=>[X+.075*cos(k*tau/11)+a*.156*sin(k*tau/11),.003,Z+.151*sin(k*tau/11)];
   const p=edge(i),q=edge(i+1);
   const convert=(v,k)=>{const u=ground(v[0],v[2]);u[1]=.004;for(let a=3;a<6;a++)u[a]*=k;return u};
   tri(convert([X,0,Z],.675),convert(p,1),convert(q,1),2)
  }
 }
 at(0,0)
 // Distant snow fields continue past the tree line under the high dive.
 face([-78,-.34,-78],[78,-.34,-78],[78,-.34,78],[-78,-.34,78],0x90afd9,2,9,9)
 function ridge(j,i){
  const a=i*tau/56,r=72+j*50,h=j?Math.pow(.5+.5*sin(a*8+j*2.4)*cos(a*5-j),2)*Math.min(38,j*8):0
  return vertex([r*cos(a),h-.65,r*sin(a)],color(0x90afd9,.85+h*.008+.05*cos(7*a+j)),3*cos(a),3*sin(a))
 }
 for(let j=0;j<12;j++)for(let i=0;i<56;i++){
  const a=ridge(j,i),b=ridge(j,i+1),c=ridge(j+1,i+1),d=ridge(j+1,i)
  tri(a,b,c,2);tri(a,c,d,2)
 }
 for(let i=0;i<82;i++){
  let a=i*tau/82,z=12+Math.cos(a)*62,x=Math.sin(a)*62
  fir(x*.8,z*.8,4+rand()*6,false,true)
 }
 for(const sign of [-1,1]){
  for(let j=0;j<10;j++){
   const X=sign*(13.4+1.5*Math.sin(j)),Z=31+j*1.95
   fir(X,Z,4+rand()*4,false,true)
   rod([sign*10.5,-.3,Z],[sign*10.5,.91,Z],.055,0x814d38)
   glow(sign*10.5,1,Z,.6,1.12)
  }
 }
 for(const [x,z] of [[0,32],[8,40],[0,45],[-8,38]]){
  const along=Math.abs(x)<1&&z>34
  for(let i=0;i<21;i++){
   const a=i*Math.PI/20,u=2.65*Math.cos(a),v=2.65*Math.sin(a)
   const vertical=along
   const point=q=>[x+(vertical?0:2.65*Math.cos(q)),2.65*Math.sin(q),z+(vertical?2.65*Math.cos(q):0)]
   if(i%4===2)box(...point(a),.16,.16,.16,0xffe69a)
   if(i)rod(point(a-Math.PI/20),point(a),.06,0xe8bd7b,5)
   glow(...point(a),.3,1,i%2)
  }
 }
 buildPark({face,box,rod,block,glow,at})
 const interiorStart=staticMesh.length;
 cabin({box,rod,face,at,glow,block,panel,garland,pt,tri,vertex,lamp,rand});
 return {staticMesh,door,glows,blocks,sparkles,interiorStart}
}
