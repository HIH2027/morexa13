import * as T from './assets/engine.js';
const clamp=n=>Math.max(0,Math.min(1,n));
export const ease=n=>clamp(n)**2*(3-2*clamp(n));
const range=(a,b,t)=>ease((t-a)/(b-a));
const temp=new T.Vector3(),v=new T.Vector3(),up=new T.Vector3(0,1,0);

// Liquid and microscope passages use a real depth field with perspective and a
// separate optical field. The same buffers serve both directions of travel.
export function opticalField(world){
 const data=new Float32Array(380*3);
 for(let i=0;i<data.length;i++)data[i]=Math.random();
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(data,3));
 const u={clock:{value:0},progress:{value:0},weight:{value:0},micro:{value:0},resolution:{value:1},drift:{value:0}};
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:false,
  vertexShader:`
  uniform float clock,progress,micro,resolution,drift;
  varying float alpha,id;
  void main(){
   id=position.y;
   float z=fract(position.z+progress*1.12);
   float phase=position.x*6.283185+z*.35;
   float r=(.04+sqrt(position.y)*1.34)/(.22+1.72*(1.-z));
   vec2 pos=vec2(sin(phase),cos(phase))*r;
   pos+=vec2(cos(3.*phase+clock*.6)*.04+drift*.06,sin(position.y*121.+clock*.62)*.12);
   float size=(.028+.24*pow(fract(position.x*243.21),6.)+micro*.075)*z*z;
   gl_PointSize=max(1.,resolution*size);
   gl_Position=vec4(pos,0.,1.);
   alpha=smoothstep(.0,.28,z)*(1.-smoothstep(.85,.998,z));
  }`,
  fragmentShader:`
  uniform float weight,micro,clock;
  varying float alpha,id;
  void main(){
   vec2 p=gl_PointCoord-.5;float d=length(p)*2.;
   if(d>1.)discard;
   float rim=exp(-pow((d-.87)*14.,2.));
   float light=exp(-length(p+vec2(.21,.29))*16.);
   vec3 c=vec3(.24,.81,.79)+rim*vec3(.44,.36,.2)+light;
   float a=.04+rim*.64+light*2.+smoothstep(.26,.84,d)*.13;
   if(micro>.5){
    float nucleus=1.-smoothstep(.19,.23,length(p-vec2(.06*sin(id*24.+clock),.07)));
    float grain=fract(sin(dot(floor(p*50.),vec2(15.,52.)))*235.01);
    c=mix(vec3(.12,.59,.61),vec3(.93,.74,.42),nucleus)+grain*.12+rim*.45;
    a+=.14+nucleus*.48;
   }
   gl_FragColor=vec4(c,min(1.,a)*alpha*weight*(1.-smoothstep(.91,1.,d)));
  }`});
 const field=new T.Points(geo,mat);field.frustumCulled=false;field.renderOrder=12;world.add(field);
 return (phase,depth,micro,age,size,x)=>{
  field.visible=depth>.001;
  u.progress.value=phase;u.weight.value=depth;u.clock.value=age;
  u.micro.value=+micro;u.resolution.value=size;u.drift.value=x;
 };
}
export function finale(world,models,clouds,n){
 const art=document.createElement('canvas');art.width=1024;art.height=490;
 const ctx=art.getContext('2d');
 ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 380px "Times New Roman",serif';
 ctx.fillText('XIII',512,366,948);
 const pixels=ctx.getImageData(0,0,1024,490).data;
 const dest=[],origin=[];
 for(let i=0;i<n;i++){
  let x,y;
  do{x=Math.random()*1024|0;y=Math.random()*490|0}while(pixels[(x+y*1024)*4+3]<140);
  dest.push((x-512)*.00387,(242-y)*.00387,(Math.random()-.5)*.13);
  const shape=clouds[i%5],a=i%5*1.2566;
  origin.push(shape.getX(i)*.52+.92*Math.sin(a),shape.getY(i)*.52+.92*Math.cos(a),shape.getZ(i));
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(origin,3));
 geo.setAttribute('letter',new T.Float32BufferAttribute(dest,3));
 const shader=new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{phase:{value:0},time:{value:0},size:{value:1}},
  vertexShader:`
   attribute vec3 letter;uniform float phase,time,size;varying float alpha,seed;
   void main(){
    seed=fract(sin(float(gl_VertexID)*43.2)*742.274);
    float q=smoothstep(.12+.16*seed,.52+.12*seed,phase);
    float fold=smoothstep(.71,.94,phase);
    vec3 p=mix(position,letter,q);
    float spin=3.*sin(q*3.14159)*(seed+.12)+fold*2.;
    p.xy=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p.xy;
    p.z+=sin(6.*p.y+seed*9.)*sin(q*3.14159);
    p*=1.-.91*fold;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=size*(2.1+2.3*seed+.86*sin(time*3.+seed*38.));
    alpha=smoothstep(.13,.35,phase)*(1.-smoothstep(.77,.92,phase));
   }`,
  fragmentShader:`
   varying float alpha,seed;
   void main(){
    float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(mix(vec3(.87,.54,.19),vec3(1.,.97,.82),seed),alpha*(1.-smoothstep(.16,.5,r)));
   }`});
 const glints=new T.Points(geo,shader);glints.frustumCulled=false;
 world.add(glints);
 return function(q,time,size){
  glints.visible=q>.12&&q<.93;
  shader.uniforms.phase.value=q;shader.uniforms.time.value=time;shader.uniforms.size.value=size/580;
  if(q<.035||q>.55)return;
  const gather=range(.035,.21,q);
  for(let i=0;i<models.length;i++){
   const m=models[i],a=i*1.2566+q*3.8;
   const s=i===4?1-.66*gather:.34*gather;
   m.visible=true;m.scale.setScalar(s);
   m.position.set(Math.sin(a)*1.15*gather,Math.cos(a)*1.15*gather,0);
   m.rotation.set(.17*gather,.4*Math.sin(a),a*.28*gather);
   m.cut.value=range(.21,.48,q);
  }
 };
}

export function interactiveParts(world,kit,canvas){
 const {groups,atoms,bonds,grille,first,second}=kit;
 const ripple=new T.Group();world.add(ripple);
 const lines=[];
 for(let i=0;i<4;i++){
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{opacity:{value:0}},
   vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform float opacity;void main(){gl_FragColor=vec4(.82,.97,.9,opacity);}'});
  const ring=new T.Mesh(new T.TorusGeometry(1,.009,5,74),material);
  ripple.add(ring);lines.push(ring);
 }
 let focus=-1,release=0,down=false,locked=false;
 const cursor=new T.Vector3(),offset=new T.Vector3(),target=new T.Vector3();
 function locate(e){
  const rect=canvas.getBoundingClientRect();
  cursor.set(((e.clientX-rect.left)/rect.width-.5)*4.38,(.5-(e.clientY-rect.top)/rect.height)*4.38,0);
 }
 document.querySelector('main').addEventListener('pointerdown',e=>{
  if(Math.abs(window.journeyProgress-3)>.23||e.target.closest('button'))return;
  focus=-1;
  locate(e);let min=.57;
  atoms.forEach((atom,i)=>{
   atom.getWorldPosition(temp);
   const distance=Math.hypot(cursor.x-temp.x,cursor.y-temp.y);
   if(distance<min){min=distance;focus=i}
  });
  if(focus<0)return;
  down=true;release=1;locked=false;window.vialInput.drag=0;window.vialInput.atom=true;
  groups[3].worldToLocal(target.copy(cursor));
  offset.copy(atoms[focus].position).sub(target);
 },{passive:true});
 addEventListener('pointermove',e=>{if(down)locate(e)},{passive:true});
 for(const event of ['pointerup','pointercancel','blur'])addEventListener(event,()=>{down=false;window.vialInput.atom=false});
 const stretch=new T.Vector3();
 return (pos,ms,dt,still)=>{
  const wave=(ms-(window.vialInput.ping||-5000))/1350;
  ripple.visible=!still&&Math.abs(pos-2)<.32&&wave>=0&&wave<1.4;
  if(ripple.visible){
   grille.getWorldPosition(ripple.position);
   lines.forEach((l,i)=>{
    const p=clamp(wave-i*.127);
    l.scale.setScalar(.59+1.31*ease(p));
    l.material.uniforms.opacity=.87*(1-p)*range(0,.12,p);
   });
  }
  if(groups[3].visible){
   if(focus>=0){
    const o=atoms[focus];
    if(down){
     groups[3].worldToLocal(target.copy(cursor));target.add(offset).sub(o.position);
     target.clampLength(0,1.02);
     stretch.lerp(target,1-Math.exp(-20*dt));
    }else release=Math.max(0,release-dt*2.8);
    o.position.addScaledVector(stretch,ease(release));
    if(!release){focus=-1;stretch.set(0,0,0)}
   }
   for(const {bar,i,parent,length} of bonds){
    const p=atoms[i].position,b=atoms[parent].position;
    v.subVectors(p,b);
    bar.position.copy(p).lerp(b,.5);
    bar.quaternion.setFromUnitVectors(up,v.normalize());
    const distance=p.distanceTo(b);
    const ratio=distance/length;
    const linked=1-range(1.32,1.7,ratio);
    bar.scale.set(linked,ratio,linked);
    if(focus>=0&&(i===focus||parent===focus)){
     if(ratio>1.45)locked=true;
     if(locked&&ratio<1.22){locked=false;window.vialInput.fx('connect')}
    }
   }
  }
  // A tap at rest pulls the rings apart and lets them lock again.
  const tug=(ms-(window.vialInput.linkAt||-5000))/1100;
  const pull=tug>=0&&tug<1?Math.sin(Math.PI*ease(tug))*.85:0;
  if(groups[4].visible&&(pos<4.05||pull)){
   const open=Math.max(1-range(3.62,4,pos),pull);
   first.position.set(-.45-.46*open,.34+.32*open,.49*open);
   second.position.copy(first.position).multiplyScalar(-1);
   first.rotation.set(0,-open*.51,-open*.83);
   second.rotation.set(.6*open,.54*open,open*.65);
  }
 };
}

