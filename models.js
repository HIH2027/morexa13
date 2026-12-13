import * as T from './assets/engine.js';
const TAU=2*Math.PI;
const vertexShader=`
varying vec3 N,P,L;
varying vec2 U;
void main(){
  N=normalize(normalMatrix*normal);
  P=(modelViewMatrix*vec4(position,1.)).xyz;
  L=position;
  U=uv;
  gl_Position=projectionMatrix*vec4(P,1.);
}`;
const fragmentShader=`
varying vec3 N,P,L;
varying vec2 U;
uniform sampler2D paper,stamp;
uniform float kind,level,clock,swirl,tilt,depth,cut,beam,burst,gild;
float glow(float x,float w){return exp(-x*x/(w*w));}
float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 studio(vec3 r,float blur){
 float a=atan(r.x,r.z),y=r.y;
 float box=glow(a+1.05,.22+blur)*(.68+.32*sin(y*4.))
   +glow(a-1.78,.14+blur)*.9+glow(a+2.42,.08+blur)*1.25
   +glow(a-.45,.035+blur)*.45;
 vec3 dark=vec3(.015,.052,.067);
 vec3 cyan=vec3(.27,.96,.87);
 return dark+cyan*(.14+.12*cos(3.*a+2.2)*sin(5.*y+1.)+.65*glow(y+.62,.17))
  +vec3(.87,1.,.95)*box*(1.-.7*abs(y))+vec3(.94,1.,1.)*glow(y-.82,.14+blur)
  +vec3(.67,.93,.85)*glow(y+.89,.054);
}
void main(){
 float grain=rand(gl_FragCoord.xy);
 if(cut>0. && grain<cut)discard;
 vec3 n=normalize(N); vec3 v=normalize(-P);
 vec3 r=reflect(-v,n);
 float rim=1.-max(0.,dot(n,v)),f=pow(rim,2.4);
 float key=max(dot(n,normalize(vec3(-.65,.72,.38))),0.);
 float shine=pow(max(0.,dot(r,normalize(vec3(-.7,.55,.42)))),60.);
 vec3 s=studio(r,0.);
 vec3 a=vec3(.15,.9,.85);
 vec3 c;
 if(kind==0.){
  // The liquid plane stays in world space while its glass container rotates.
  float h=P.y-level+tilt*(P.x)+depth*(P.z+9.5)
    +(.006+swirl*.08)*sin(P.x*4.2-clock*6.3)*cos(P.z*3.+clock*1.7);
  float offset=.035+.075*abs(n.z);
  float wet=1.-smoothstep(-.012,.012,h);
  float meniscus=glow(h+.008,.015)+.34*glow(h-.032,.007);
  float reservoir=(1.-smoothstep(.0,.02,h-offset))*smoothstep(-.02,.015,h);
  vec3 bend=normalize(refract(-v,n,.73)+.42*n);
  vec3 ref=studio(bend,.035);
  float lens=sin(14.*n.x-3.*n.y+.5);
  vec3 water=vec3(.005,.132,.154)+a*(.145+.61*glow(n.x-.43,.31)+.135*lens)+.11*ref;
  vec3 glass=vec3(.022,.13,.13)+vec3(.06,.21,.19)*key+ref*.33;
  c=mix(glass,water,wet);
  c=mix(c,vec3(.0,.27,.25)+ref*.32,reservoir);
  c+=s*(.19+.53*f)+vec3(.6,1.,.94)*(meniscus*.88+glow(h-offset,.011)*.86);
  c*=1.-.53*glow(h+.043,.015);
  c+=vec3(.83,1.,.96)*glow(n.x+.665,.024)*.46;
  c+=vec3(.25,.84,.8)*glow(n.x-.65,.014)*.58;
  c*=1.-.62*glow(n.x-.741,.05);
  c*=1.-.55*glow(n.x+.79,.034);
  c+=glow(n.x+.82,.027)*vec3(.34,.99,.89)*.68;
  c+=glow(n.x-.86,.045)*vec3(.2,.77,.76)*.7;
  c+=vec3(.79,.95,.91)*glow(abs(n.y)-.42,.057)*.77;
  c+=vec3(.85,1.,.99)*glow(abs(n.y)-.83,.06);
  c+=f*vec3(.52,.91,.78)+1.7*shine;
  c+=glow(L.y+1.51,.013)*vec3(.72,.97,.95);
  c*=1.-.68*glow(L.y+1.547,.018);
  // Suspended bubbles move up to the surface in gravity space.
  if(h<.0&&L.y>-1.49){
   vec2 q=vec2(P.x,h)*12.;
   q.y-=clock*1.4+swirl*.45;
   q.x+=sin(q.y*.5+clock)*.21;
   vec2 cell=floor(q);float seed=rand(cell);
   vec2 b=fract(q)-.5;
   float radius=.08+.21*seed, dist=length(b);
   float density=step(seed,.055+.53*burst);
   c+=vec3(.56,.96,.92)*density*(.69*glow(dist-radius,.033)+glow(length(b-vec2(-.42,.61)*radius),.059));
   c=mix(c,vec3(1.,.69,.15)*dot(c,vec3(.38,.73,.24)),gild*.83);
  }
 }else if(kind==1.){
  vec3 printColor=texture2D(paper,U).rgb;
  c=printColor*(.78+.32*key)+s*.057+s*f*.16+.06*shine;
  c+=(grain-.5)*.032;
 }else if(kind==8.){
  vec2 p=vec2(fract(U.x+.5),U.y);
  float mark=texture2D(stamp,p).r;
  float band=glow(L.x+.23*L.y-beam,.21);
  vec3 metal=studio(r,.16)*.57+vec3(.23,.25,.25)+key*.19;
  metal=mix(metal,vec3(dot(metal,vec3(.27,.46,.27))),.77);
  c=metal*(1.-mark*.72)+vec3(.94,.62,.17)*mark*(.51+1.27*band)
    +band*vec3(.62,.46,.23)*(.5+mark)+.038*(grain-.5);
 }else if(kind==2.||kind==3.){
  float brush=rand(vec2(floor(U.y*290.),1.));
  c=studio(r,.23)*.65+vec3(.16,.2,.21)+key*.18+.22*shine;
  c=mix(c,vec3(dot(c,vec3(.27,.46,.27))),.82);
  c+=.04*(grain-.5)+.055*(brush-.5)+.2*f;
  if(kind==3.)c=(c*1.42+.04)*vec3(1.14,.82,.43)+shine*.7;
 }else if(kind==4.){
  c=vec3(.005,.16,.17)+key*vec3(.02,.17,.16)+s*.22+f*vec3(.12,.6,.55)+shine*.4;
 }else if(kind==5.){
  c=vec3(.008,.045,.055)+s*.14+.065*key+.18*f;
 }else if(kind==6.){
  vec2 p=vec2(U.x*79.,U.y*41.);
  p=vec2(p.x+p.y,p.x-p.y);
  float grid=max(abs(sin(p.x*3.14159)),abs(sin(p.y*3.14159)));
  c=(studio(r,.34)*.44+.24+.34*key)*(.18+.82*smoothstep(.65,.89,grid));
 }else{
  c=vec3(.005,.19,.19)+vec3(.06,.49,.4)*glow(n.x-.33,.27)+s*.43+f*a*.87+shine;
  c+=glow(r.y+.55,.065)*a*.8+glow(r.y-.46,.04)*a*.31;
 }
 gl_FragColor=vec4(c,1.);
}`;

function labelTexture(){
 const sheet=document.createElement('canvas');sheet.width=3072;sheet.height=704;
 const g=sheet.getContext('2d');
 g.fillStyle='#003337';g.fillRect(0,0,3072,704);
 const gold='#f6d18d';
 g.fillStyle=gold;g.fillRect(0,0,3072,16);g.fillRect(0,688,3072,16);
 g.font='bold 143px "Times New Roman",serif';
 const left=(3072-g.measureText('MOREXA13').width)/2;
 g.fillStyle='#fffef8';g.fillText('MOREXA',left,227);
 g.fillStyle=gold;g.fillText('13',left+g.measureText('MOREXA').width,227);
 g.font='37px Georgia';g.fillText('®',3070-left,154);
 g.fillStyle='#fff';g.textAlign='center';g.font='bold 34px Arial';
 g.letterSpacing='8px';g.fillText('PROFESSIONAL ENGAGEMENT',1536,322);
 g.font='bold 45px Georgia';g.fillStyle=gold;g.letterSpacing='5px';g.fillText('MTP XIII',1536,642);
 g.strokeStyle=gold;g.lineWidth=1.55;
 for(let i=0;i<20;i++){
  g.beginPath();
  for(let x=0;x<=3072;x+=4){
   const y=480+66*Math.sin(x*TAU/768+i*.134)+1.8*i+26*Math.cos(x*TAU/1024-i*.15);
   g.lineTo(x,y);
  }g.stroke();
 }
 // Continuity across the cylindrical label's UV seam.
 for(const x of [0,3072]){
  g.fillStyle=gold;g.letterSpacing='5px';g.font='bold 56px Georgia';
  g.fillText('MOREXA13®',x,116);
  g.fillStyle='#fff';g.letterSpacing='2px';g.font='bold 32px Arial';
  g.fillText('CONFERENCE FORMULA',x,181);
  g.font='31px Arial';g.letterSpacing='1px';
  g.fillText('Knowledge  /  Curiosity',x,260);
  g.fillText('Innovation  /  Collaboration',x,310);
  g.fillStyle=gold;g.font='bold 41px Georgia';g.fillText('LOT  XIII',x,637);
 }
 for(const x of [790,2282]){
  g.fillStyle=gold;g.font='bold 47px Georgia';g.letterSpacing='2px';g.fillText('XIII',x,117);
  for(let i=0;i<13;i++){
   const w=i%4===0?107:49;
   g.fillRect(x-w/2,160+i*18,w,i%4===0?5:3);
  }
 }
 const texture=new T.CanvasTexture(sheet);texture.anisotropy=4;
 return texture;
}
function foilStamp(){
 const c=document.createElement('canvas');c.width=2048;c.height=192;
 const g=c.getContext('2d');g.fillStyle='black';g.fillRect(0,0,c.width,c.height);
 g.font='bold 134px Georgia,serif';g.textAlign='center';g.fillStyle='white';
 g.fillText('XIII',1024,146);
 for(const x of [677,1191])g.fillRect(x,95,180,4);
 return new T.CanvasTexture(c);
}
export function build(){
 const common={clock:{value:0},level:{value:.38},swirl:{value:0},tilt:{value:0},depth:{value:0},paper:{value:labelTexture()},stamp:{value:foilStamp()},beam:{value:0},burst:{value:0},gild:{value:0}};
 const groups=[],parts=[];
 const G=(parent,x=0,y=0,z=0)=>{
  const group=new T.Group();group.position.set(x,y,z);parent?.add(group);return group;
 };
 let group;
 const add=(parent,geometry,k,x=0,y=0,z=0)=>{
  if(!group.materials[k])group.materials[k]=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{...common,cut:group.cut,kind:{value:k}}});
  const m=new T.Mesh(geometry,group.materials[k]);m.position.set(x,y,z);parent.add(m);return m;
 };
 function model(){
  group=G();group.materials=[];group.cut={value:0};groups.push(group);return group;
 }
 function part(parent,x,y,z,travel){
  const o=G(parent,x,y,z);parts.push({o,start:o.position.clone(),travel:new T.Vector3(...travel),i:groups.length-1});return o;
 }
 const cyl=(p,k,r,h,x,y,z=0,rTop=r)=>add(p,new T.CylinderGeometry(rTop,r,h,64),k,x,y,z);
 const orb=(p,k,r,x,y,z)=>add(p,new T.SphereGeometry(r,42,26),k,x,y,z);
 const lathe=(p,k,profile)=>add(p,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),104),k);
 const box=(p,k,s,x,y,z=0,edge=.06)=>add(p,new T.RoundedBoxGeometry(...s,3,edge),k,x,y,z);
 const rod=(p,k,r,from,to)=>{
  const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a);
  const m=cyl(p,k,r,d.length(),...a.lerp(b,.5).toArray());
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;
 };
 const vial=model();
 lathe(vial,0,[[.001,-1.69],[.70,-1.69],[.83,-1.684],[.895,-1.656],[.934,-1.60],[.948,-1.52],[.95,-1.42],[.95,.51],[.946,.613],[.92,.71],[.88,.78],[.812,.849],[.737,.892],[.575,.931],[.50,.97],[.481,1.03],[.48,1.18],[.50,1.20],[.545,1.224],[.545,1.267],[.525,1.286],[.001,1.29]]);
 const wrap=add(vial,new T.CylinderGeometry(.955,.955,1.245,128,1,true,-Math.PI),1,0,-.39);
 const lid=part(vial,0,1.18,0,[0,.87,0]);
 lathe(lid,2,[[.001,0],[.551,0],[.598,.01],[.622,.033],[.629,.068],[.629,.30],[.619,.33],[.585,.345],[.001,.345]]);
 add(lid,new T.CylinderGeometry(.631,.631,.26,96,1,true),8,0,.179);
 cyl(lid,5,.608,.02,0,.352);
 lathe(lid,4,[[.002,.36],[.602,.36],[.627,.374],[.632,.397],[.632,.485],[.62,.504],[.59,.52],[.001,.52]]);
 cyl(lid,3,.45,.012,0,.524);
 cyl(lid,4,.437,.014,0,.530);
 cyl(lid,5,.39,.12,0,-.045);
 const scope=model();
 const base=part(scope,0,-1.56,0,[0,-.65,0]);
 box(base,4,[2.14,.28,1.44],0,0,0,.125);box(base,2,[2.04,.08,1.36],0,-.13);
 box(base,5,[1.95,.08,1.27],0,-.18);
 cyl(base,2,.33,.19,.36,.18);cyl(base,7,.26,.045,.36,.29);
 const body=part(scope,-.04,0,0,[-.6,0,0]);
 const spine=new T.CatmullRomCurve3([[-.56,-1.51,0],[-.82,-.91,0],[-.89,-.05,0],[-.65,.61,0],[-.22,.85,0],[.22,.86,0]].map(v=>new T.Vector3(...v)));
 add(body,new T.TubeGeometry(spine,52,.235,22,false),4);
 add(body,new T.TubeGeometry(spine,52,.018,8,false),3,0,0,.234);
 for(const sign of [-1,1]){
  for(const [z,r,h,k] of [[.28,.329,.27,5],[.42,.296,.023,3],[.46,.205,.094,2],[.515,.168,.027,4],[.54,.066,.04,2]]){
   cyl(body,k,r,h,-.793,-.47,sign*z).rotation.x=Math.PI/2;
  }
 }
 const shelf=part(scope,.31,-.68,0,[.8,-.15,.1]);
 box(shelf,5,[1.45,.14,1.01],0,0);box(shelf,2,[1.41,.043,1],0,.07);
 box(shelf,7,[.7,.025,.36],0,.107);
 cyl(shelf,2,.24,.15,0,-.145);cyl(shelf,5,.19,.13,0,-.25);
 const head=part(scope,.24,.83,0,[.26,.67,0]);
 cyl(head,4,.36,.58,0,-.07);
 cyl(head,2,.39,.12,0,-.375);cyl(head,3,.40,.037,0,-.446);
 const eye=G(head,.013,.127);eye.rotation.z=-.38;
 for(const [y,r,h,k] of [[.13,.28,.32,4],[.29,.257,.036,3],[.445,.204,.31,2],[.694,.18,.21,5],[.801,.202,.05,2],[.833,.159,.02,7]])cyl(eye,k,r,h,0,y);
 for(let i=0;i<3;i++){
  const arm=G(head,(i-1)*.198,-.46,0);arm.rotation.z=(i-1)*.62;
  for(const [y,r,h,k] of [[-.076,.115,.17,5],[-.256,.102,.24,2],[-.39,.1,.04,3],[-.45,.073,.09,5]])cyl(arm,k,r,h,0,y);
 }
 const mic=model();
 lathe(mic,4,[[.001,-1.79],[.185,-1.79],[.215,-1.76],[.23,-1.65],[.338,.37],[.35,.54],[.001,.54]]);
 cyl(mic,5,.23,.12,0,-1.73);cyl(mic,3,.234,.026,0,-1.647);
 cyl(mic,2,.355,.11,0,.46);cyl(mic,3,.36,.037,0,.39);
 box(mic,5,[.144,.41,.038],0,.005,.322);box(mic,2,[.091,.16,.028],0,.046,.348);
 const grille=part(mic,0,1.09,0,[0,.86,0]);
 orb(grille,6,.605,0,0,0).scale.y=1.13;cyl(grille,2,.608,.083,0,0);cyl(grille,5,.61,.03,0,0);
 const molecule=model();
 const atoms=[],bonds=[];
 const nodes=[[0,0,.2],[-1.24,.41,.22],[1.23,.53,-.16],[-.34,1.04,-.18],[.37,1.48,.06],[-.55,-1.03,-.13],[-1.22,-1.34,.25],[.77,-.81,.37],[1.28,-1.15,-.18]];
 nodes.forEach(([x,y,z],i)=>{
  const atom=part(molecule,x,y,z,[x*.65,y*.65,z*2]);
  orb(atom,[7,4,7,7,3,7,3,4,3][i],[.48,.31,.36,.32,.225,.31,.19,.33,.21][i],0,0,0);
  atoms.push(atom);
  if(i){
   const parent=[0,0,0,0,3,0,5,0,7][i];
   const bar=rod(molecule,3,.061,nodes[parent],nodes[i]);
   bonds.push({bar,i,parent,length:bar.geometry.parameters.height});
  }
 });
 const rings=model();
 const first=part(rings,-.45,.34,0,[-.9,.6,0]);
 const second=part(rings,.45,-.34,0,[.9,-.6,0]);
 add(first,new T.TorusGeometry(.971,.229,36,96),7).rotation.set(.39,.66,.2);
 add(second,new T.TorusGeometry(.971,.224,36,96),3).rotation.set(-.40,-.85,-.14);
 return {groups,parts,common,wrap,eye,grille,atoms,bonds,first,second,lid};
}
