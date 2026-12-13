import * as T from './assets/engine.js';
import {build} from './models.js?v=11';
import {opticalField,finale,interactiveParts} from './journey.js?v=11';

const canvas=document.querySelector('#volume');
const scene=document.querySelector('.scene');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const input=window.vialInput;
const clip=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clip(x)**2*(3-2*clip(x));
const samples=matchMedia('(pointer:coarse)').matches?4800:6800;

function shell(model){
 model.updateMatrixWorld(true);
 const faces=[],point=new T.Vector3(),v=new T.Vector3(),u=new T.Vector3();
 let area=0;
 model.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,index=g.index?.array,p=g.attributes.position;
  for(let i=0;i<(index?.length||p.count);i+=6){
   const a=index?index[i]:i,b=index?index[i+1]:i+1,c=index?index[i+2]:i+2;
   point.fromBufferAttribute(p,a);
   v.fromBufferAttribute(p,b).sub(point);u.fromBufferAttribute(p,c).sub(point);
   const size=v.cross(u).length();
   if(size>.000001)faces.push({p,a,b,c,m:o.matrixWorld,end:area+=size});
  }
 });
 const positions=new Float32Array(samples*3);
 for(let i=0;i<samples;i++){
  const pick=Math.random()*area;
  let lo=0,hi=faces.length-1;
  while(lo<hi){let mid=(lo+hi)>>1;if(faces[mid].end<pick)lo=mid+1;else hi=mid}
  const {p,a,b,c,m}=faces[lo],t=Math.sqrt(Math.random()),f=Math.random();
  point.fromBufferAttribute(p,a).multiplyScalar(1-t);
  point.addScaledVector(v.fromBufferAttribute(p,b),t*f);
  point.addScaledVector(u.fromBufferAttribute(p,c),t*(1-f)).applyMatrix4(m).toArray(positions,3*i);
 }
 return new T.Float32BufferAttribute(positions,3);
}
function cloud(models){
 const shapes=models.map(shell);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',shapes[0]);geometry.setAttribute('target',shapes[1]);
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{first:{value:models[0].matrix},second:{value:models[1].matrix},mixing:{value:0},size:{value:1}},
  vertexShader:`
   attribute vec3 target;
   uniform float mixing,size;
   uniform mat4 first,second;
   varying vec3 color;
   float hash(float n){return fract(sin(n*127.1)*43758.545);}
   void main(){
    float i=float(gl_VertexID);
    float rnd=hash(i),s=hash(i+17.);
    float t=smoothstep(.16+.13*rnd,.72+.13*rnd,mixing);
    float k=sin(3.14159265*t);
    vec3 a=(first*vec4(position,1.)).xyz,b=(second*vec4(target,1.)).xyz;
    vec3 p=mix(a,b,t);
    float angle=2.2*k*(s+.3);
    p.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p.xz;
    p+=k*vec3(.89*cos(5.*p.y+12.*rnd+7.*t),.96*(s-.48),sin(11.*rnd+t)*1.43);
    vec4 outp=projectionMatrix*viewMatrix*vec4(p,1.);
    gl_Position=outp;
    gl_PointSize=max(1.7,size*(1.45+4.1*rnd)*(9.5/outp.w));
    color=mix(vec3(.34,1.,.91),vec3(1.,.82,.48),step(.77,s))*(.7+.45*rnd);
   }`,
  fragmentShader:`varying vec3 color; uniform float mixing;
   void main(){
    float d=length(gl_PointCoord-.5)*2.;
    float alpha=smoothstep(.105,.37,mixing)*(1.-smoothstep(.63,.895,mixing));
    gl_FragColor=vec4(color,(1.-smoothstep(.08,1.,d))*alpha);
   }`
 });
 const points=new T.Points(geometry,material);points.frustumCulled=false;
 let last=-1;
 return {points,shapes,update(index,f,px){
  points.visible=index<4&&f>.1&&f<.91;
  if(!points.visible)return;
  if(index!==last){
   geometry.setAttribute('position',shapes[index]);geometry.setAttribute('target',shapes[index+1]);
   material.uniforms.first.value=models[index].matrix;
   material.uniforms.second.value=models[index+1].matrix;
   last=index;
  }
  material.uniforms.size.value=px;material.uniforms.mixing.value=f;
 }};
}
async function init(){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true});
 if(!gl)return;
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 renderer.setClearColor(0x0,0);
 const world=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.1,45);
 camera.position.z=9.5;
 const kit=build(),{groups,common,parts}=kit;
 groups.forEach(obj=>world.add(obj));
 const particles=cloud(groups);world.add(particles.points);
 const field=opticalField(world);
 const finish=finale(world,groups,particles.shapes,samples);
 const interact=interactiveParts(world,kit,canvas);
 const r=(a,b,x)=>smooth((x-a)/(b-a));
 const poses=[[-.115,0,-.254],[.08,-.43,-.086],[-.14,.05,-.40],[.045,-.15,.105],[.08,.06,.063]];
 const mobile=matchMedia('(pointer:coarse)').matches;
 let size=0,limit=mobile?900:1220,latency=0,slow=0;
 const screenAxis=new T.Vector3(0,0,1),sideAxis=new T.Vector3(1,0,0),front=new T.Vector3();
 const alignLens=new T.Quaternion().setFromAxisAngle(screenAxis,.38)
     .premultiply(new T.Quaternion().setFromAxisAngle(sideAxis,Math.PI/2));
 function resize(){
  const next=Math.max(1,Math.min(limit,Math.round(canvas.clientHeight*Math.min(devicePixelRatio,2))));
  if(size!==next){size=next;renderer.setSize(size,size,false)}
 }
 resize();
 new ResizeObserver(resize).observe(canvas);
 let lensAt=-5000;addEventListener('inspectlens',()=>lensAt=performance.now());
 let last=0,raf,age=0,prev=-1,px=0,py=0,wave=0,speed=0,started=false,turn=0;
 function frame(ms){
  raf=requestAnimationFrame(frame);
  const pos=window.journeyProgress||0,calm=motion.matches;
  if(pos>=4.99||document.querySelector('dialog[open]')||((pos===prev)&&((calm&&started)||ms-last<30)))return;
  if(pos!==prev&&ms-last<100&&mobile){
   latency=latency*.91+(ms-last)*.09;
   slow=latency>26?slow+1:Math.max(0,slow-1);
   if(slow>25&&size>620){limit=Math.max(620,Math.floor(size*.82));resize();slow=0;latency=0}
  }
  const dt=Math.min(.048,(ms-last)/1000||.016);last=ms;age+=dt;
  const a=Math.min(4,Math.floor(pos)),f=pos-a;
  const entry=a<2&&!calm;
  const zoom=entry?r(.035,.48,f):0;
  const depth=entry?r(.26,.47,f)*(1-r(.56,.8,f)):0;
  const move=1-Math.exp(-dt*7);
  const aimX=calm?0:input.x+input.drag,aimY=calm?0:input.y;
  turn+=((calm?0:input.drag/1.7*Math.PI)-turn)*(1-Math.exp(-dt*12));
  speed+=((aimX-px)*.26+input.kick*.08-wave)*112*dt;
  speed*=Math.exp(-dt*4.7);wave+=speed*dt;input.kick*=Math.exp(-dt*7.5);
  px+=(aimX-px)*move;py+=(aimY-py)*move;
  const pulse=calm?0:Math.sin(age*1.28),enter=calm?1:smooth(age/1.32);
  groups.forEach((obj,i)=>{
   const d=pos-i,away=Math.abs(d),sign=Math.sign(d);
   obj.visible=away<.69;
   if(!obj.visible)return;
   const [rx,ry,rz]=poses[i],spin=smooth(away/.7);
   const scale=[1,.96,.96,.99,1.02][i];
   obj.rotation.order='ZXY';
   obj.rotation.set(rx+.14*py+.057*pulse+sign*.88*spin,
    ry+px*.33+Math.cos(age*.76)*.10*(calm?0:1)+sign*3.34*spin-(1-enter)*.65,
    rz-.15*px+pulse*.05+sign*.94*spin+.48*(1-enter));
   obj.position.set(.08*px+sign*.31*Math.sin(spin*3.14),pulse*.057-.10*py-.06*spin-.29*(1-enter),.84*Math.sin(spin*3.14)-spin*2);
   obj.scale.setScalar(scale*(1-.43*spin)*(.81+.19*enter));
   obj.cut.value=smooth((away-.215)/.27);
   if(obj.cut.value>=1)obj.visible=false;
  });
  for(const {o,start,travel,i} of parts){
   if(groups[i].visible)o.position.copy(start).addScaledVector(travel,smooth(Math.abs(pos-i)/.55));
  }
  if(entry&&f<.58){
   const obj=groups[a];
   obj.visible=f<.51;
   obj.scale.setScalar(a===0?1:.96);
   obj.cut.value=r(.403,.502,f);
   if(a===0){
    // Level the vial and lower it so the camera passes through the liquid above the label.
    const tilt=clip(Math.abs(turn)/2.5);
    obj.rotation.set((-.115+.14*py+.057*pulse)*(1-zoom),
     ((px*.34+.09*Math.cos(age*.76))*(1-tilt)+turn)*(1-zoom)+.5*zoom,
     (-.254-.15*px+pulse*.05)*(1-zoom)*(1-tilt));
    obj.position.set(.08*px*(1-zoom),(pulse*.057-.1*py)*(1-zoom)-.62*zoom,8.74*zoom);
    kit.lid.position.y=1.18;
   }else{
    // Rotate the actual eyepiece onto the view axis before travelling through it.
    const align=r(.015,.29,f);
    const angle=-.38;
    obj.rotation.order='XYZ';
    obj.rotation.set(.08+.14*py+.057*pulse,-.43+px*.33+Math.cos(age*.76)*.1,-.086-.15*px+pulse*.05);
    obj.quaternion.slerp(alignLens,align);
    for(const part of parts)if(part.i===1)part.o.position.copy(part.start);
    obj.position.set(0,0,0);
    kit.eye.localToWorld(front.set(0,.833,0));
    obj.position.set(-front.x*align,-front.y*align,zoom*(9.53-front.z));
   }
  }
  common.level.value=groups[0].position.y+.424;
  common.clock.value=calm?0:age;
  common.tilt.value=Math.max(-.55,Math.min(.55,wave+px*.36));
  common.depth.value=py*.16;
  common.swirl.value=calm?0:Math.min(1,Math.abs(wave)*3+Math.abs(speed)*.39+Math.abs(input.kick));
  common.beam.value=calm?.05:Math.sin(age*1.7)*.33+px*.64+wave;
  common.burst.value=calm?0:clip((input.burstUntil-ms)/1450);
  common.gild.value=input.gold?1:0;
  particles.update(a,entry&&f<.55?0:f,size/610);
  const lens=calm?0:r(0,400,ms-lensAt)*(1-r(1250,2150,ms-lensAt))*(1-r(.1,.28,Math.abs(pos-1)));
  if(lens>0){
   const scope=groups[1];
   scope.quaternion.slerp(alignLens,r(0,.72,lens));
   scope.position.set(0,0,0);
   kit.eye.localToWorld(front.set(0,.833,0));
   scope.position.set(-front.x*lens,-front.y*lens,lens*(9.1-front.z));
   scope.cut.value=Math.max(scope.cut.value,r(.83,1,lens));
  }
  field(lens>depth?(age*.08)%1:f,Math.max(depth,lens),a===1||lens>0,age,size,px);
  const dive=Math.max(depth,lens*.45);
  const soft=Math.max(dive,entry?r(.055,.28,f)*(1-r(.52,.8,f))*.93:0,lens);
  scene.style.setProperty('--dive',dive.toFixed(3));scene.classList.toggle('diving',soft>.002);
  canvas.style.setProperty('--soft',soft.toFixed(3));
  interact(pos,ms,dt,calm);
  finish(pos-4,age,size);
  if(pos<.18&&input.gold&&!calm&&input.reveal>ms){
   const t=1-(input.reveal-ms)/2150;
   finish(.15+.77*t,age,size);
   groups[0].cut.value=smooth(t*2)*(1-r(.74,1,t));
  }
  renderer.render(world,camera);
  if(!started){scene.classList.add('dimensional');started=true;window.dispatchEvent(new Event('stage-ready'))}
  prev=pos;
 }
 function run(){
  cancelAnimationFrame(raf);prev=-1;
  if(!document.hidden&&!gl.isContextLost())raf=requestAnimationFrame(frame);
 }
 document.addEventListener('visibilitychange',run);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();scene.classList.remove('dimensional');cancelAnimationFrame(raf)});
 canvas.addEventListener('webglcontextrestored',()=>{started=false;run()});
 motion.addEventListener('change',run);
 run();
}
init().catch(()=>scene.classList.remove('dimensional'));
