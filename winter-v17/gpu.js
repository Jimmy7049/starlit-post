// The GPU and software backends share one mesh stream and a world-space camera.
import * as T from './three.js';
export function gpu(mesh,images){
 const canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:false,premultipliedAlpha:true});
 if(!gl)return null;
 const render=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 const scene=new T.Scene(),mats=new Uint8Array(10*1048576);
 images.forEach((arr,i)=>{
  for(let y=0;y<512;y++)mats.set(arr.subarray(2048*y,2048*y+2048),((i>>1)*512+y)*4096+(i%2)*2048)
 });
 const tex=new T.DataTexture(mats,1024,2560);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 const uniforms={atlas:{value:tex},lamp:{value:new T.Vector2()},clock:{value:0},focal:{value:1}};
 let broken=false;
 render.debug.onShaderError=()=>{broken=true};
 canvas.addEventListener('webglcontextlost',()=>{broken=true});
 const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
 vertexShader:`
  attribute vec3 tint;
  attribute float tile;
  varying vec3 rgb;
  varying vec2 coord;
  varying float indexTex;
  uniform vec2 lamp;
  void main(){
   vec4 pos=modelMatrix*vec4(position,1.);
   vec3 eye=pos.xyz-cameraPosition;
   vec4 v=viewMatrix*pos;
   float fog=clamp((-v.z-14.)*.008,0.,.58);if(tile>2.5&&tile<4.5)fog*=.3;
   vec2 offset=eye.xz-lamp;
   float brightness=pos.y<3.5?max(0.,1.-dot(offset,offset)*.097-abs(eye.y+.65)*.32):0.;
   rgb=(mix(tint,vec3(77.,105.,158.),fog)+vec3(87.,47.,-8.)*brightness*brightness)/255.;
   coord=uv;indexTex=tile;
   gl_Position=projectionMatrix*v;
  }`,
 fragmentShader:`
  varying vec3 rgb;
  varying vec2 coord;
  varying float indexTex;
  uniform sampler2D atlas;
  void main(){
   vec4 sampleColor=vec4(1.);
   if(indexTex>.5){
    vec2 xy=clamp(fract(coord),.001,.999);
    float id=floor(indexTex+.5)-1.;
    sampleColor=texture2D(atlas,(xy+vec2(mod(id,2.),floor(id*.5)))/vec2(2.,5.));
    if(sampleColor.a<.5)discard;
   }
   gl_FragColor=vec4(rgb*sampleColor.rgb,1.);
  }`
 });
 function model(list){
  const data=new Float32Array(list.length/25*27);
  let k=0;for(let j=0;j<list.length;j+=25)for(let n=0;n<24;n+=8){
   for(let i=0;i<8;i++)data[k++]=list[j+n+i];data[k++]=list[j+24]
  }
  const geo=new T.BufferGeometry(),buf=new T.InterleavedBuffer(data,9);
  for(const [name,size,index] of [['position',3,0],['tint',3,3],['uv',2,6],['tile',1,8]])geo.setAttribute(name,new T.InterleavedBufferAttribute(buf,size,index));
  const obj=new T.Mesh(geo,mat);scene.add(obj);return obj
 }
 const door=model(mesh.door),buildings=model(mesh.staticMesh);
 const lamps=new T.BufferGeometry(),points=new T.InterleavedBuffer(new Float32Array(mesh.glows.flat()),7);
 lamps.setAttribute('position',new T.InterleavedBufferAttribute(points,3,0));
 lamps.setAttribute('params',new T.InterleavedBufferAttribute(points,4,3));
 const bulbs=new T.ShaderMaterial({uniforms,blending:T.AdditiveBlending,depthWrite:false,transparent:true,
 vertexShader:`
  attribute vec4 params;
  uniform float focal,clock;
  varying vec3 attrs;
  void main(){
   vec4 v=modelViewMatrix*vec4(position,1.);
   float z=max(.08,-v.z);
   v.xyz*=max(.02,1.-(params.z>1.5?.22:.10)/z);
   gl_Position=projectionMatrix*v;
   gl_PointSize=clamp(focal*params.x*2./z,3.,512.);
   attrs=vec3(params.y*(.88+.12*sin(clock*2.3+params.w)),params.z,gl_PointSize);
  }`,
 fragmentShader:`
  varying vec3 attrs;
  void main(){
   float r=length(gl_PointCoord-.5)*2.;
   if(r>1.)discard;
   bool halo=attrs.y>1.5;
   vec3 c=attrs.y>.5&&!halo?vec3(1.,.23,.055):vec3(1.,.49,.09);
   float a=exp(-5.4*r)*attrs.x*(halo?.5:1.);
   if(!halo&&r<max(.13,1.8/attrs.z)){a=attrs.x;c=vec3(1.,.93,.59);}
   gl_FragColor=vec4(c,a);
  }`
 });
 scene.add(new T.Points(lamps,bulbs));
 const raycaster=new T.Raycaster();
 return {canvas,
  visibleDepth(dx,dy,cam){
   raycaster.ray.origin.copy(cam.position);
   raycaster.ray.direction.set(dx,dy,-1).normalize().applyQuaternion(cam.quaternion);
   const hit=raycaster.intersectObjects([door,buildings],false)[0];
   return hit?hit.distance/Math.hypot(dx,dy,1):1e4
  },
  resize(w,h){render.setSize(w,h,false)},
  draw(cam,angle,lamp,t,f){
   if(broken)return false;
   uniforms.clock.value=t;uniforms.lamp.value.set(...lamp);uniforms.focal.value=f;
   door.rotation.y=angle;door.position.set(.96*(Math.cos(angle)-1),0,-.96*Math.sin(angle));
   render.render(scene,cam);return !broken
  }}
}
