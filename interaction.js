'use strict';
(()=>{
 const input=window.vialInput={x:0,y:0,kick:0,drag:0,travel};
 let ac,clip,noise,bus,fallback,lastSlosh=-1000,lastFx=-1000,lastSensor=0,lastPointer=0,pending=false;
 const recording=fetch('assets/liquid.mp3').then(r=>r.arrayBuffer()).catch(()=>null);
 const lock=()=>document.hidden||document.querySelector('dialog[open]');
 function unlock(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio){
   if(!fallback){
    fallback=document.createElement('audio');
    fallback.preload='auto';fallback.src='assets/liquid.mp3';
   }
   return;
  }
  if(!ac){
   ac=new Audio();
   bus=ac.createGain();bus.gain.value=.74;bus.connect(ac.destination);
   noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
   const values=noise.getChannelData(0);
   for(let i=0;i<values.length;i++)values[i]=2*Math.random()-1;
   recording.then(bytes=>bytes&&ac.decodeAudioData(bytes)).then(buffer=>{clip=buffer}).catch(()=>{});
  }
  if(ac.state!=='running')ac.resume().catch(()=>{});
 }
 function splash(energy){
  if(lock()||performance.now()-lastSlosh<310||energy<.15)return;
  if(fallback){
   if(!fallback.paused)return;
   lastSlosh=performance.now();
   fallback.currentTime=.34;
   fallback.playbackRate=1+energy*.32;
   fallback.play().catch(()=>{});
   setTimeout(()=>fallback.pause(),360+energy*400);
   return;
  }
  if(!ac||!clip||ac.state!=='running')return;
  lastSlosh=performance.now();
  const t=ac.currentTime,duration=.32+.48*energy;
  const src=ac.createBufferSource(),gain=ac.createGain();
  src.buffer=clip;
  src.playbackRate.value=1.09+.24*energy+Math.random()*.1;
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(.24+.57*energy,t+.047);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  src.connect(gain);gain.connect(bus);
  src.start(t,[.36,1.65,2.77,4.09][Math.floor(Math.random()*4)]);
  src.stop(t+duration+.01);
 }
 // Short filtered noise transients only. No oscillators or looping soundtrack.
 function foley(from,to,volume,length,delay=0,q=1){
  if(!ac||ac.state!=='running'||document.hidden)return;
  const t=ac.currentTime+delay,src=ac.createBufferSource(),gain=ac.createGain(),filter=ac.createBiquadFilter();
  filter.type='bandpass';filter.Q.value=q;
  filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+length);
  src.buffer=noise;src.connect(filter);filter.connect(gain);gain.connect(bus);
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.exponentialRampToValueAtTime(volume,t+Math.min(.052,length*.15));
  gain.gain.exponentialRampToValueAtTime(.0001,t+length);
  src.start(t,Math.random()*.1);src.stop(t+length+.01);
 }
 function travel(old,p){
  if(old===p||lock())return;
  const speed=Math.min(1,Math.abs(old-p)*26);
  if(p<.58&&speed>.1){
   input.kick=Math.sign(p-old)*speed;
   splash(speed);
  }
  if(Math.floor(old+.5)===Math.floor(p+.5)||performance.now()-lastFx<320)return;
  lastFx=performance.now();
  const index=Math.round(p);
  if(index===0)return splash(.6);
  const forward=p>old;
  foley(forward?420:1800,forward?1800:420,.09,.61,0,.65);
  if(index===1){
   foley(3800,1200,.36,.053,.13,3);foley(2350,500,.32,.092,.2,2);
  }else if(index===2){
   foley(1500,125,.41,.125,.15);foley(4400,2300,.13,.036,.161);
  }else if(index===3){
   splash(.47);foley(4500,2200,.14,.08,.28,5);
  }else if(index===4){
   foley(2900,2100,.3,.13,.08,5);foley(3200,2800,.27,.07,.175,4);
  }else{
   foley(2200,380,.18,.38,.08,.5);
  }
 }
 addEventListener('pointerdown',unlock,{passive:true});
 addEventListener('touchend',unlock,{passive:true});
 addEventListener('keydown',unlock);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){ac?.suspend().catch(()=>{});fallback?.pause()}
  else if(ac)ac.resume().catch(()=>{});
 });
 function push(x,y,strength){
  if(!Number.isFinite(x+y)||lock())return;
  x=Math.max(-1,Math.min(1,x));y=Math.max(-1,Math.min(1,y));
  const d=Math.min(1,Math.hypot(x-input.x,y-input.y)*strength);
  if(d>.065){
   input.kick=Math.sign(x-input.x||y-input.y)*d;
   if(window.journeyProgress<.6)splash(d);
  }
  input.x=x;input.y=y;
 }
 addEventListener('pointermove',e=>{
  if(performance.now()-lastSensor<450||performance.now()-lastPointer<22)return;
  lastPointer=performance.now();
  push(2*e.clientX/innerWidth-1,2*e.clientY/innerHeight-1,3.8);
 },{passive:true});
 let neutral;
 function orientation(e){
  if(e.gamma==null||e.beta==null||lock())return;
  const r=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;
  const b=e.beta*Math.PI/180,g=e.gamma*Math.PI/180;
  const x=Math.sin(g)*Math.cos(b),y=Math.sin(b);
  const side=Math.cos(r)*x+Math.sin(r)*y,front=Math.cos(r)*y-Math.sin(r)*x;
  if(!neutral)neutral=[side,front];
  const now=performance.now();
  if(now-lastSensor<24)return;
  lastSensor=now;
  push((side-neutral[0])*2.1,(front-neutral[1])*2.3,6.1);
 }
 function shake(e){
  const a=e.acceleration;
  if(!a||lock()||window.journeyProgress>.55)return;
  const v=Math.hypot(a.x||0,a.y||0,a.z||0);
  if(v<1.15)return;
  input.kick=Math.sign(a.x||a.y||1)*Math.min(v/4.3,1);splash(Math.min(v/6.2,1));
 }
 function connect(){
  addEventListener('deviceorientation',orientation);
  addEventListener('devicemotion',shake);
  addEventListener('orientationchange',()=>{neutral=null;input.x=0;input.y=0});
 }
 const Sensor=window.DeviceOrientationEvent||window.DeviceMotionEvent;
 const optin=typeof Sensor?.requestPermission==='function';
 if(!optin)connect();
 async function startMotion(e){
  if(e.target.closest('a,button,dialog,input,select')||window.journeyProgress>.55)return;
  if(pending){input.kick=.86;splash(.61);return}
  unlock();input.kick=1;
  if(fallback)splash(.62);
  pending=true;
  try{
   if(optin){
    const status=await Sensor.requestPermission();
    if(status==='granted')connect();
   }
  }catch{}
  finally{
   setTimeout(()=>splash(.62),100);
   document.body.classList.add('interacted');
   if(!optin)pending=false;
  }
 }
 document.querySelector('#conference').addEventListener('click',startMotion);
 window.addEventListener('cardaction',()=>{unlock();foley(3200,580,.15,.23,0,.6);foley(1500,940,.14,.046,.07)});
})();
