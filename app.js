'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const enQuery = () => new URLSearchParams(location.search).get('lang')==='en';
let en=enQuery(), current=0, offsets=[], scheduled=false;
const t=(ar,english)=>en?english:ar;
const scenes=$$('section'), art=$$('.stage img'), links=$$('nav a');
const count=scenes.length,formula=$('.formula'),plate=$('.stage'),volume=$('#volume');
const pin=scenes.map(section=>{
 const frame=document.createElement('div');frame.className='pin';
 frame.append(section.querySelector('.wrap'));section.append(frame);return frame;
});
const cue=$('.touch-cue'),tip=$('.tilt-tip'),cardFace=$('.poster');
const settings=matchMedia('(pointer:coarse)');
const actives=new Set();
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
function paint(node,opacity,y,scale=1){
 const showing=opacity>.001;
 if(!showing&&!actives.has(node))return;
 node.style.opacity=opacity.toFixed(3);
 if(showing!==actives.has(node)){
  node.style.visibility=showing?'visible':'hidden';
  if(showing)actives.add(node);else actives.delete(node);
 }
 if(showing)node.style.transform='translate3d(0,'+y.toFixed(2)+'px,0) scale('+scale.toFixed(4)+')';
}
const svg=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';
const label=(sel,s)=>{$(sel).setAttribute('aria-label',s);$(sel).title=s};
$$('[data-i]').forEach(el=>el.innerHTML=svg(el.dataset.i));
$$('[data-en]').forEach(el=>el.dataset.ar=el.textContent);

function closeMenu(open=false){
  $('header').classList.toggle('open',open);
  $('.menu').setAttribute('aria-expanded',open);
  $('.menu i').innerHTML=svg(open?'x':'menu');
}
$('.menu').onclick=()=>closeMenu(!$('header').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes($('.menu')))closeMenu()});
function syncNav(){
  links.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  document.body.classList.toggle('at-end',current===count-1);
  $('.sr-only').textContent=links[current].textContent;
}
function localize(){
  html.lang=t('ar','en');html.dir=t('rtl','ltr');
  document.title=t('أكثر من صيدلي XIII | MOREXA13','More Than Pharmacist XIII | MOREXA13');
  $('h1').setAttribute('aria-label',t('أكثر من صيدلي 13','More Than Pharmacist 13'));
  $$('[data-en]').forEach(el=>el.textContent=t(el.dataset.ar,el.dataset.en));
  label('.menu',t('القائمة','Menu'));label('nav',t('مشاهد المؤتمر','Conference chapters'));
  label('#language',t('English','العربية'));window.dispatchEvent(new Event("languagechange"));syncNav();measure();
}
$('#language').onclick=()=>{
  en=!en;
  const url=new URL(location.href);
  if(en)url.searchParams.set('lang','en');else url.searchParams.delete('lang');
  try{history.replaceState(null,'',url)}catch{}
  localize();
};
function go(n,instant=false){
  if(n<0||n>=count)return;
  closeMenu();
  scenes[n].scrollIntoView({behavior:instant||reduced.matches?'instant':'smooth',block:'start'});
}
links.forEach((a,i)=>a.onclick=e=>{e.preventDefault();go(i)});
$('.signature').onclick=e=>{e.preventDefault();go(0)};
addEventListener('keydown',e=>{
  if(e.key==='Escape')closeMenu();
});
// A sideways drag rotates the object. Vertical travel stays native, including momentum.
let contact;
$('main').addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
  contact={x:e.clientX,y:e.clientY,id:e.pointerId};
  e.target.setPointerCapture(e.pointerId);
});
$('main').addEventListener('pointermove',e=>{
  if(!contact||contact.id!==e.pointerId||reduced.matches)return;
  const dx=e.clientX-contact.x;
  if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(e.clientY-contact.y)*1.4)
  if(!window.vialInput.atom){
   window.vialInput.drag=Math.max(-1.7,Math.min(1.7,dx/Math.min(158,innerWidth*.29)));
   if(current===0&&Math.abs(dx)>85){document.body.classList.add('turned');cue.classList.remove('on')}
  }
});
function endDrag(e){
  if(!contact||e.pointerId!==contact.id)return;
  contact=null;
  window.vialInput.drag=0;
}
$('main').addEventListener('pointerup',endDrag);
$('main').addEventListener('pointercancel',endDrag);
function measure(){
  offsets=scenes.map(s=>s.offsetTop);
  schedule();
}
function schedule(){
  if(!scheduled){scheduled=true;requestAnimationFrame(render)}
}
const clamp=n=>Math.max(0,Math.min(1,n));
let eased=0,lastTime=0;
const range=(lo,hi,v)=>smooth((v-lo)/(hi-lo));
function render(time){
 scheduled=false;
 const y=Math.max(0,scrollY);
 let n=0;
 while(n<count-1&&offsets[n+1]<=y)n++;
 const pos=n+(n===count-1?0:clamp((y-offsets[n])/(offsets[n+1]-offsets[n])));
 const step=lastTime?Math.min(70,Math.max(1,time-lastTime)):70;
 lastTime=time;
 const calm=reduced.matches,old=eased;
 // One low-pass curve drives DOM and geometry. Never cancel or simulate a touch scroll.
 const response=settings.matches?58:83;
 eased=calm?Math.round(pos):eased+(pos-eased)*(-Math.expm1(-step/response));
 if(Math.abs(eased-pos)<.00035)eased=pos;
 else schedule();
 const i=Math.floor(eased),f=eased-i;
 const phase=.46*f+.54*smooth(f);
 const travel=i+phase;
 const selected=Math.min(count-1,Math.floor(eased+(i===4?.47:.49)));
 if(selected!==current){current=selected;syncNav()}
 window.journeyProgress=travel;
 window.vialInput.travel(old,eased);
 tip.style.visibility=pos>.025||document.body.classList.contains('interacted')?'hidden':'';
 if(pos>.18&&!$('.gold-reveal').hidden)$('.gold-reveal').hidden=true;
 const useGL=$('.scene').classList.contains('dimensional');
 // Separate the two title reveals at every boundary. The vial has an extra formula beat.
 for(let j=0;j<count;j++){
  const d=travel-j;
  if(!useGL&&art[j])art[j].style.opacity=1-range(.16,.85,Math.abs(d));
  const out=j===0?range(.17,.325,d):j===4?range(.21,.445,d):range(.27,.49,d);
  const start=j===1?-.375:j===5?-.48:-.51;
  const into=range(start,start+(j===5?.18:.20),d);
  const visibility=into*(1-out);
  const shift=calm?0:Math.min(innerHeight*.065,65)*((1-into)-out-d*.33);
  paint(pin[j],visibility,shift);
  if(j===5){
   const reveal=calm?into:range(.773,.952,travel-4);
   pin[j].inert=reveal<.6;
   cardFace.style.setProperty('--unfold',reveal.toFixed(4));
   scenes[j].style.setProperty('--invitation',range(.73,.885,travel-4).toFixed(3));
  }
 }
 const intro=range(.325,.415,travel),exit=range(.525,.625,travel);
 paint(formula,intro*(1-exit),calm?0:(1-intro-exit)*34,.94+.06*intro);
 const cueAt=Math.round(travel),near=Math.abs(travel-cueAt)<.145&&cues[cueAt]&&
  (cueAt!==0||(!document.body.classList.contains('turned')&&(!settings.matches||document.body.classList.contains('interacted'))));
 if(near){const text=t(...cues[cueAt][settings.matches?0:1]);if(cue.textContent!==text)cue.textContent=text}
 cue.classList.toggle('on',!!near&&!calm&&useGL);
 volume.style.opacity=1-range(4.82,4.95,travel);
 plate.style.opacity=1-.84*range(4.03,4.78,travel);
}
// Each scene has one gesture. The hint shows only while that scene is at rest.
const cues={
 0:[['اسحب القارورة جانبًا لقراءة التركيبة','Drag the vial sideways to read the formula'],['اسحب القارورة جانبًا لقراءة التركيبة','Drag the vial sideways to read the formula']],
 1:[['المس العدسة لتقترب','Tap the lens to look closer'],['انقر على العدسة لتقترب','Click the lens to look closer']],
 2:[['المس الميكروفون','Tap the microphone'],['انقر على الميكروفون','Click the microphone']],
 3:[['اسحب ذرّة ثم أفلتها','Drag an atom, then let go'],['اسحب ذرّة ثم أفلتها','Drag an atom, then let go']],
 4:[['المس الحلقتين','Tap the rings'],['انقر على الحلقتين','Click the rings']]
};
localize();
new ResizeObserver(measure).observe($('main'));
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',measure);
addEventListener('pageshow',measure);
addEventListener('stage-ready',schedule);
addEventListener('motion-ready',schedule);
reduced.addEventListener('change',schedule);
document.fonts.ready.then(measure);
