'use strict';
// A depth field of particles in front of the scene. Camera travel follows scroll.
(()=>{
 const canvas=$('#mist'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 let w,h,dx=0,dy=0,x=0,y=0,frameId,last=0,clock=0;
 const particles=Array.from({length:matchMedia('(pointer:coarse)').matches?74:113},(_,i)=>({
  x:Math.random()*1.5-.75,y:Math.random(),z:Math.random()*1.8+.65,
  speed:.012+Math.random()*.019,r:i%12===0?3+Math.random()*4:.55+Math.random()*1.35
 }));
 function fit(){
  const ratio=Math.min(w>720?1:1.3,devicePixelRatio);
  w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w*ratio;canvas.height=h*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
 }
 function draw(ms){
  frameId=requestAnimationFrame(draw);
  if(ms-last<33||document.querySelector('dialog[open]'))return;
  clock+=Math.min(.05,(ms-last)/1000);last=ms;
  ctx.clearRect(0,0,w,h);
  const portrait=w<=1080&&h>=w;
  const cx=portrait?w*.5:w*.27,cy=portrait?h*.31:h*.5;
  const scene=window.journeyProgress||0,travel=Math.sin((scene%1)*Math.PI);
  x+=(dx-x)*.095;y+=(dy-y)*.095;
  for(const p of particles){
   const depth=p.z-.24*travel;
   const u=cx+(p.x*w+14*Math.sin(clock*.73+p.y*12)+x)/depth;
   const phase=(p.y+clock*p.speed+scene*.58)%1;
   const v=cy+((.5-phase)*h*1.55+y)/depth;
   if(u<0||v<0||u>w||v>h)continue;
   const fade=portrait?clamp((.59-v/h)*7):clamp((.66-u/w)*6);
   if(!fade)continue;
   const radius=p.r/depth,opacity=fade*clamp(Math.min(phase,1-phase)*7)*(.48+.45*travel);
   ctx.globalAlpha=opacity;
   ctx.beginPath();ctx.arc(u,v,radius,0,Math.PI*2);
   if(p.r>2){
    const g=ctx.createRadialGradient(u,v,0,u,v,radius);
    g.addColorStop(0,'#c0ffff00');g.addColorStop(.78,'#99eeed0a');g.addColorStop(1,'#c2fffcad');
    ctx.fillStyle=g;ctx.fill();
    ctx.beginPath();ctx.arc(u,v,radius*.8,3.66,4.94);ctx.strokeStyle='#f2ffff';ctx.lineWidth=.8;ctx.stroke();
   }else{ctx.fillStyle='#cafff9';ctx.fill()}
  }
 }
 function refresh(){
  cancelAnimationFrame(frameId);
  if(document.hidden||reduced.matches){ctx.clearRect(0,0,w,h);return}
  frameId=requestAnimationFrame(draw);
 }
 addEventListener('pointermove',e=>{dx=(e.clientX/w-.5)*44;dy=(e.clientY/h-.5)*28});
 document.addEventListener('visibilitychange',refresh);
 reduced.addEventListener('change',refresh);
 new ResizeObserver(fit).observe(canvas);
 fit();refresh();
 if(!reduced.matches){
  const ease='cubic-bezier(.2,.75,.25,1)';
  $('.scene').animate([{opacity:.08},{opacity:1}],{duration:820,easing:ease});
  $$('#conference .copy>*').forEach((el,i)=>el.animate([{opacity:0,translate:'0 26px'},{opacity:1,translate:'0 0'}],{duration:700,delay:130+i*88,fill:'backwards',easing:ease}));
 }
})();
