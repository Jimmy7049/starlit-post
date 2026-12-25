import {stations} from './rails.js';
// Map coordinates on the illustrated plan. World positions are in metres.
export const stops={...stations,
 hearth:{name:'壁炉',pos:[-2.49,-5.77,0,-.367],icon:'flame',room:true},
 santa:{name:'圣诞老人',pos:[2.36,-5.07,0,.02],icon:'camera',room:true},
 cabin:{name:'星星邮局',pos:[0,2.18,0,-.085],icon:'house'},
 pine:{name:'星光树',pos:[3.74,8.11,-.41,.201],icon:'fir'},
 post:{name:'红邮筒',pos:[-3.19,9.46,.25,-.23],icon:'mail'},
 plaza:{name:'中央广场',pos:[0,15.8,0,.153],icon:'star'},
 north:{name:'极光观景点',pos:[0,21.28,Math.PI,.42],icon:'sky'}
};
const $=id=>document.getElementById(id);
const X=x=>180+x*12,Y=z=>97+z*8.45;
export function plan(show,walk,guide){
 const {x,yaw}=walk.p,z=Math.min(walk.p.z,24);
 const forest=Array.from({length:66},(_,i)=>{
  const u=12+(i*77%39),v=(i*67)%310,k=.39+i%8*.089;
  return '<use href="#spruce" transform="translate('+(i%2?360-u:u)+' '+v+') scale('+k+')"/>'
 }).join('');
 const marks=Object.entries(stops).map(([id,d])=>{
  const [x,z]=d.pos;
  const left=X(x)+({hearth:-42,santa:45,post:-33,pine:36}[id]||0);
  const top=Y(z)+({post:-15,plaza:-26,north:12,cabin:-23}[id]||0);
  return '<button class="pin" style="left:'+left/3.6+'%;top:'+top/3.1+'%" data-stop="'+id+'"><svg><use href="#'+d.icon+'"/></svg>'+d.name+'</button>'
 }).join('');
 show(`<h2>雪村地图</h2><div id="plan">
 <svg viewBox="0 0 360 310" preserveAspectRatio="none" aria-hidden="true">
 <defs><g id="spruce"><path d="M0 -20L-6 -10H-3L-9 -3H-5L-12 6H12L5 -3H9L3 -10H6Z" fill="#3f6670"/><path d="M0 -20L-5 -12H5M0 -14L-7 -6H7M0 -7L-10 2H10" fill="#f7fffc"/></g></defs>
 <rect width="360" height="310" fill="#cbdede"/>
 <path d="M0 170 Q80 115 153 192T355 159V310H0Z" fill="#bed4d7"/>
 <path d="M60 117V15H300V117Z" fill="#c9a480" stroke="#9f7753" stroke-width="3"/>
 <path d="M180 117V16M60 83H300" stroke="#9f7753" stroke-width="1.5"/>
 <path d="M180 279Q201 223 180 200T180 112M180 200Q104 196 99 186M180 192Q229 190 261 164" stroke="#ecf4ea" stroke-width="26" fill="none"/>
 <path d="M180 279Q201 223 180 200T180 112M180 200Q104 196 99 186M180 192Q229 190 261 164M180 112L107 50M180 112L255 58" stroke-dasharray="3 4" stroke-width="1.8" stroke="#8a7867" fill="none"/>
 ${forest}
 <g transform="translate(${X(x)} ${Y(z)}) rotate(${-yaw*180/Math.PI})"><circle r="15" fill="#26747b44" stroke="#fff"/><path d="M0 -12 L8 9 L0 5 L-8 9Z" fill="#007579" stroke="#fff" stroke-width="1.6"/></g></svg>
 ${marks}<span id="you" style="left:${X(x)/3.6}%;top:${Y(z)/3.1}%;transform:translate(-50%,-50%) rotate(${-yaw}rad)"></span></div><div class="mapHint">${walk.p.z>25?'你在村外雪原，点任一站返回':walk.p.sled?'雪橇已就绪，点地点乘车去':'青色标记是你 · 点地点自动带路'}</div>`);
 document.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>{$('modal').close();guide(b.dataset.stop)})
}
