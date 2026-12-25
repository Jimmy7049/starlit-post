// Coordinates share the exterior frame. The threshold plane is z=0.
const pi=Math.PI,tau=2*pi,s=Math.sin,c=Math.cos;
const gold=0xf3ae44,red=0xd12528,ivory=0xffeccd,pine=0x154735,ink=0x371b20;
export function cabin({box,rod,face,at,glow,block,panel,garland,pt,tri,vertex,lamp,rand}){
 at(0,0);
 const floor=.349;
 function ball(x,y,z,rx,ry,rz,col,n=10,m=7){
  const point=(i,j)=>{
   const u=i*tau/n,v=j*pi/m-pi/2,X=c(u)*c(v),Y=s(v),Z=s(u)*c(v);
   const light=.78+.29*Y+.18*Z-.19*X;
   return vertex([x+rx*X,y+ry*Y,z+rz*Z],[(col>>16)*light,(col>>8&255)*light,(col&255)*light])
  };
  let row=Array.from({length:n},(_,i)=>point(i,0));
  for(let j=1;j<=m;j++){
   const prev=row;row=Array.from({length:n},(_,i)=>point(i,j));
   for(let i=0;i<n;i++){const k=(i+1)%n;if(j!==m)tri(row[i],row[k],prev[i]);if(j!==1)tri(prev[k],prev[i],row[k])}
  }
 }
 function ring(x,y,z,r,width,col,n=18){
  for(let i=0;i<n;i++){
   const p=k=>[x+r*c(k*tau/n),y+r*s(k*tau/n),z];rod(p(i),p(i+1),width,col,5)
  }
 }
 function present(x,z,size,col){
  const y=floor+size*.45;
  box(x,y,z,size,size*.9,size,col);box(x,y+size*.36,z,size*1.05,size*.18,size*1.05,col);
  for(const k of [-1,1]){
   box(x,y,z,size*(k<0?1.07:.15),size*.94,size*(k>0?1.07:.15),gold);
   ball(x+k*size*.13,y+size*.52,z,size*.16,size*.087,size*.07,gold,7,4)
  }
 }
 function shadow(x,z,rx,rz,col){
  for(let i=0;i<20;i++){
   const p=k=>[x+rx*c(tau*k/20),.362,z+rz*s(tau*k/20)];
   face([x,.362,z],p(i),p(i+1),null,col)
  }
 }
 // Vary the colour at plank vertices to bake pools of warm light.
 function board(x,z){
  const d=Math.hypot(x+2.43,z+8.16),f=Math.max(0,1-d*.26)**2;
  const sun=Math.max(0,1-Math.hypot(x-1,z+5)*.21);
  return vertex([x,floor,z],[129+f*239+sun*63,62+f*130+sun*31,36+f*32+sun*11],x*.53,z*1.8)
 }
 for(let j=0;j<32;j++)for(let i=0;i<16;i++){
  const x=-5+i*.625,z=-9.6+j*.30;
  const A=board(x,z),B=board(x+.625,z),C=board(x+.625,z+.292),D=board(x,z+.292);tri(A,B,C,1);tri(A,C,D,1)
 }
 box(0,.326,-4.75,9.92,.035,9.56,0x381718);
 for(const [x,z,a,w] of [[0,-9.39,0,9.7],[-4.81,-4.75,pi/2,9.5],[4.81,-4.75,-pi/2,9.5],[0,-.18,pi,9.65]]){
  at(x,z,a);if(a!==pi)panel(0,2.25,-.014,w+.12,4.04,0x421d18);else for(const side of [-1,1])panel(side*2.92,2.25,-.014,3.9,4.04,0x421d18);
  for(let j=0;j<19;j++){
   const y=.452+.21*j,col=[0x9f5030,0x874228,0x9f4828,0xa45a33][j%4];
   if(a===pi&&j<13)for(let k of [-1,1])panel(k*2.92,y,0,3.9,.205,col,1);
   else panel(0,y,0,w,.205,col,1)
  }
  for(let X of [-4.53,-1.59,1.59,4.53])box(X,2.25,.03,.177,3.86,.24,0x492020,1);
  for(let k of [-1,1]){
   garland([0,3.82,.22],[k*4.58,3.84,.22],.46,26,true);
   if(a!==0){
    const X=k*3.04;
    box(X,2.1,.115,1.98,1.95,.12,0x3e1b17);
    panel(X,2.1,.18,1.77,1.76,0xffffff,8);
    for(let l of [-1,0,1]){
     box(X+.894*l,2.1,.22,.067,1.91,.093,0x6a3119);
     box(X,2.1+.899*l,.22,1.89,.067,.093,0x6a3119)
    }
    box(X,1.14,.22,2.1,.111,.36,0xa65525,1)
   }
  }
 }
 at(0,0);
 for(let j=0;j<23;j++)box(-4.84+j*.44,4.22,-4.7,.441,.08,9.61,0x612c20,1);
 for(let z of [-.44,-3.12,-6.31,-9.12])box(0,4.02,z,9.93,.25,.25,0x45201a,1);
 for(let x of [-3.58,0,3.58]){
  const z=x?-3.12:-6.31;
  rod([x,4,z],[x,3.71,z],.026,ink);lamp(x,3.44,z,.7)
 }
 // A woven runner and a matching hearth rug.
 for(let [x,z,w,d] of [[0,-2.43,2.74,4.48],[0,-5.81,7.86,2.62]]){
  box(x,.355,z,w,.009,d,0x952231);
  for(let sign of [-1,1])for(let k of [0,1]){
   const b=.088+k*.085,col=k?0xc57232:0xf4bd65;
   box(x+(w/2-b)*sign,.361,z,.023,.002,d-.14,col);
   box(x,.361,z+(d/2-b)*sign,w-.14,.002,.025,col)
  }
  for(let i=-1;i<=1;i++){
   const u=x+i*(d>w?0:2.38),v=z+i*(d>w?1.28:0);
   for(let k=0;k<8;k++){
    const p=(angle,r)=>[u+r*c(angle),.363,v+r*s(angle)];
    const a=k*pi/4;
    face(p(a,.56),p(a-.37,.22),p(a,.15),p(a+.37,.22),k%2?0xe2a855:0xe8c583)
   }
  }
 }
 // Fireplace, inset hearth, stacked brickwork, mantel and stockings.
 at(-2.49,-8.18);block(0,-.24,3.25,1.75);
 box(0,.465,-.17,3.32,.24,1.93,0x5b3e37,1);
 box(0,1.31,-.83,2.65,1.53,.25,0x24141a);
 for(const k of [-1,1]){
  box(1.23*k,1.31,-.45,.54,1.54,1.34,0x653a27);
  box(1.35*k,.743,.094,.62,.31,.55,0x7b4932,1)
 }
 for(let j=0;j<13;j++){
  const y=.70+j*.255,cols=j<5?2:6;
  for(let i=0;i<cols;i++){
   const x=cols===2?(i?1.27:-1.27):(i-2.5)*.52;
   box(x,y,j<6?.235:-.27,cols===2?.566:.507,.242,j<6?.324:1.08,[0x844338,0x99513b,0xae6446,0x814535][Math.floor(rand()*4)],1)
  }
 }
 box(0,2.175,.132,3.49,.185,.91,0x55241a,1);
 box(0,2.276,.165,3.6,.084,1,0xbb733d,1);
 panel(0,3.049,.312,.951,.951,0xffffff,4);
 garland([-1.65,2.22,.66],[1.65,2.22,.66],.089,23,true);
 for(let k of [-1,1]){
  box(k*1.16,1.906,.63,.293,.43,.16,red);
  box(k*1.16,2.09,.638,.366,.139,.19,ivory);
  ball(k*1.24,1.694,.639,.219,.133,.098,red);
  for(let j=0;j<3;j++){
   const y=2.45+.063*j,x=k*(.837+.223*j);
   box(x,y,.336,.119,.27+.12*j,.12,ivory);glow(x,y+.174+j*.064,.36,.191)
  }
 }
 for(let i=0;i<5;i++){
  const a=i*.84;
  rod([-.85,.682+.14*s(a),-.12+.25*c(a)],[.85,.719+.16*c(a),.078+.25*s(a)],.101,0x502015,10)
 }
 for(let i=-4;i<=4;i++)rod([i*.192,.595,.48],[i*.192,.858,.51],.024,ink);
 box(0,.689,.51,1.73,.049,.065,ink);
 // Christmas tree with ribbon spiral and wrapped gifts.
 at(.049,-8.39);block(0,0,1.59,1.76);
 rod([0,.36,0],[0,3.3,0],.157,0x5a2718);
 for(let i=0;i<8;i++){
  const f=i/8;
  rod([0,.73+2.5*f,0],[0,1.64+2.01*f,0],.996*(1-f*.95),i%2?0x176241:0x12503b,19,.035);
 }
 for(let j=0;j<129;j++){
  const f=j/129,r=1.046-f*.99,a=f*tau*6,X=r*c(a),Z=r*s(a),Y=.745+2.795*f;
  if(j%3===0)ball(X,Y,Z,.062,.073,.062,j%2?0xffba23:0xe12a18,6,4);
  else glow(X,Y,Z,.166,1,j%4===1?1:0)
 }
 for(let i=0;i<10;i++){
  const p=j=>[s(j*tau/10)*(j%2?.109:.255),3.674+c(j*tau/10)*(j%2?.109:.255),0];
  face([0,3.674,.091],p(i),p(i+1),null,i%2?gold:0xffefa2)
 }
 glow(0,3.674,.13,.69,1.2,2);
 for(let i=-1;i<=1;i++)present(i*.49,.75+rand()*.21,.418+rand()*.1,[0xa21827,0x237365,0xe56727][i+1]);
 // Sorting shelves
 at(2.66,-9.19);
 box(0,1.836,0,3.34,3,.27,0x452325,1);
 for(let i=0;i<7;i++){
  box((i-3)*.531,1.85,.185,.053,2.95,.391,0x8e4524,1);
  box(0,.4+i*.479,.18,3.29,.055,.418,0x9e572a,1)
 }
 for(let j=0;j<6;j++)for(let i=0;i<6;i++){
  const x=(i-2.5)*.53,y=.5+.481*j;
  for(let k=0;k<2+rand()*5;k++)box(x+rand()*.066-.03,y+k*.04,.288,.32+rand()*.1,.032,.204,[0xc07743,0xffdfae,0xf6b586][(j+k)%3])
 }
 // Letter table
 at(4.11,-4.16,-pi/2);block(0,0,2.61,1.04);
 box(0,1.16,0,2.6,.12,1.15,0x9c5528,1);
 for(const i of [-1,1])for(const j of [-1,1])box(i*1.14,.774,j*.421,.081,.834,.081,ink);
 for(let j=0;j<6;j++)box(-.51+j*.009,1.24+.049*j,.079,.69,.048,.54,ivory);
 box(-.39,1.556,.086,.157,.026,.146,red);
 lamp(.771,1.485,0,.54);
 for(let i=0;i<2;i++)present(1.4+i*.5,.32,.41,i?red:pine);
 at(-4.22,-3.64,pi/2);block(0,0,2.58,.916);
 box(0,.738,0,2.56,.697,.922,0x583225,1);box(0,1.116,0,2.73,.131,1.06,0xbb6b39,1);
 for(let i=-2;i<=2;i++){
  const x=i*.461;
  rod([x,1.19,0],[x,1.44,0],.111,i%2?red:pine,12,.136);
  ring(x+.153,1.326,0,.073,.022,i%2?red:pine,9);
  ball(x,1.44,0,.135,.022,.135,0x5a2718)
 }
 // Santa's chair, boots, coat, beard, brass spectacles and hat
 at(2.37,-7.85,-.105);block(0,.11,1.86,2.12);
 shadow(0,.2,1.13,1.21,0x481d1d);
 box(0,1.634,-.536,1.67,2.46,.21,0x60251b,1);
 ball(0,2.741,-.534,.835,.43,.119,0x782720);
 box(0,1.818,-.39,1.455,1.988,.14,0x87232d);
 box(0,.815,.05,1.66,.41,1.23,0xac2d2c);
 for(let k of [-1,1]){
  box(k*.802,1.2,0,.194,.21,1.33,0xa95624,1);
  box(k*.8,.785,.51,.14,.83,.14,0x622619,1);
  ball(k*.799,1.221,.626,.12,.12,.125,gold);
  ball(k*.794,2.88,-.54,.106,.139,.106,gold);
  ball(k*.286,1.067,.514,.27,.245,.427,red);
  ball(k*.32,.712,.693,.229,.383,.247,0x30212a);
  ball(k*.32,.53,.82,.239,.17,.373,0x211826);
  ball(k*.32,.956,.691,.234,.102,.253,ivory);
 }
 ball(0,1.513,.082,.683,.721,.633,0xdd1d22,20,13);
 ball(0,1.129,.095,.658,.146,.615,ivory,17);
 ball(0,1.326,.103,.696,.149,.625,0x38202a,20);
 box(0,1.332,.739,.262,.177,.031,gold);box(0,1.332,.76,.183,.099,.021,ink);
 for(let y of [1.56,1.73])ball(0,y,.722,.045,.046,.025,gold);
 // resting hand and greeting hand
 for(const k of [-1,1]){
  const A=[.495*k,1.82,.039],B=[.864*k,1.55,.245],C=k<0?[-.72,1.44,.57]:[.979,2.009,.348];
  rod(A,B,.229,red,12,.181);ball(...B,.196,.193,.196,red);
  rod(B,C,.174,0xd22120,12,.156);
  ball(...C,.185,.128,.198,ivory);
 }
 ball(-.685,1.39,.682,.179,.132,.153,0xffe2bd);
 ball(.982,2.178,.349,.15,.183,.086,ivory);
 for(let j=0;j<4;j++)ball(.875+.069*j,2.312+.032*s(j),.36,.042,.103,.051,ivory,8);
 ball(.839,2.199,.395,.062,.075,.082,ivory);
 // Hair and softly shaded face
 const peach=0xffb48b,fur=0xfff1d4;
 ball(0,2.289,.097,.559,.541,.433,fur,18,10);
 ball(0,2.338,.208,.473,.447,.399,peach,22,14);
 for(let i=-5;i<=5;i++){
  const u=i/5;
  ball(u*.419,2.013+u*u*.283,.373-.138*u*u,.166,.279,.19,fur);
  ball(u*.324,1.922+u*u*.179,.468,.139,.175,.146,fur)
 }
 for(let k of [-1,1]){
  ball(.284*k,2.259,.511,.124,.079,.057,0xff7e68);
  ball(.167*k,2.426,.575,.045,.059,.033,0x251720);
  ball(.166*k-.01,2.45,.605,.013,.015,.012,0xffffff,7,5);
  ball(.184*k,2.533,.531,.115,.036,.061,fur);
  ring(.173*k,2.371,.633,.126,.012,0xffc253,22);
  rod([.301*k,2.378,.632],[.457*k,2.427,.27],.012,gold)
 }
 rod([-.052,2.372,.641],[.052,2.372,.641],.013,gold);
 ball(0,2.061,.606,.128,.071,.04,0x781d24);
 ball(0,2.038,.639,.063,.026,.013,0xfb6a63);
 for(let k of [-1,1])ball(.137*k,2.155,.605,.186,.085,.088,fur,15);
 ball(0,2.254,.644,.105,.091,.095,0xff9676,13);
 rod([0,2.652,.13],[.172,3.069,.072],.52,0xd91822,22,.275);
 rod([.171,3.045,.076],[.593,2.873,.133],.277,0xed202c,18,.065);
 ball(.171,3.029,.078,.26,.225,.27,red);
 for(let i=0;i<22;i++){const a=tau*i/22;ball(.463*c(a),2.668,.125+.411*s(a),.131,.109,.122,fur,8,5)}
 ball(.612,2.83,.145,.152,.17,.158,ivory);
 present(1.365,.32,.595,red);present(1.494,.977,.417,pine);
 at(0,0);
 // Threshold jambs, side walls and safety clearance for the open door
 block(0,-9.55,10,.32);
 for(const k of [-1,1]){
  block(k*4.931,-4.78,.55,9.46);
  block(k*6.77,-.014,11.67,.455);
  box(k*1.029,1.687,-.188,.161,2.694,.188,0x54231c,1);
  box(4.437*k,2.172,-.457,.177,3.88,.188,ink);
 }
 block(-.98,-.9,.14,1.93);
 box(0,2.97,-.178,2.224,.212,.177,0x663314,1);
 box(0,.329,-.044,1.93,.049,.301,0xc08243,1);
}
