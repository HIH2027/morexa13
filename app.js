'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const enQuery = () => new URLSearchParams(location.search).get('lang')==='en';
let en=enQuery(), current=0, offsets=[], scheduled=false;
const t=(ar,english)=>en?english:ar;
const scenes=$$('section'), art=$$('.stage img'), links=$$('nav a');
const copies=$$('.copy'), count=scenes.length;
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
    window.vialInput.drag=Math.max(-1.7,Math.min(1.7,dx/100));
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
function render(time){
  scheduled=false;
  const y=Math.max(0,scrollY);
  let n=0;
  while(n<count-1 && offsets[n+1]<=y)n++;
  const fraction=n===count-1?0:clamp((y-offsets[n])/(offsets[n+1]-offsets[n]));
  const pos=n+fraction,selected=Math.min(count-1,Math.floor(pos+.54));
  const step=Math.min(60,Math.max(1,time-lastTime));lastTime=time;
  if(selected!==current){current=selected;syncNav()}
  const old=eased;
  eased=reduced.matches?selected:eased+(pos-eased)*(1-Math.exp(-step/96));
  if(Math.abs(eased-pos)<.001)eased=pos;
  else schedule();
  // Continuous scroll with a short assembly interval and a long viewing arc.
  const start=Math.floor(eased),local=eased-start;
  const u=clamp((local-.14)/.72);
  const phase=local*.34+.66*u*u*(3-2*u);
  const travel=start+phase;
  window.journeyProgress=travel;
  window.vialInput.travel(old,eased);
  $('.tilt-tip').style.visibility=pos>.025||document.body.classList.contains('interacted')?'hidden':'';

  for(let i=0;i<count;i++){
    const delta=i-travel,away=Math.min(Math.abs(delta),1);
    if(art[i]){
      const fade=clamp((away-.06)/.84);
      art[i].style.opacity=1-fade*fade*(3-2*fade);
    }
    const content=i===5?scenes[i].querySelector('.wrap'):copies[i];
    const signed=i-eased;
    const incoming=signed>0;
    const show=incoming?clamp((.575-signed)/.078):clamp((.425+signed)/.078);
    const visible=show*show*(3-2*show);
    const offset=y-offsets[i]+(reduced.matches?0:signed*innerHeight*(.075+.19*(1-visible)));
    content.style.transform=visible>0?'translate3d(0,'+offset+'px,0)':'none';
    content.style.opacity=visible;
    content.style.visibility=visible>0?'visible':'hidden';
    if(i===count-1)content.inert=visible<.5;
  }
  const cueAt=Math.round(travel),near=Math.abs(travel-cueAt)<.13&&cues[cueAt];
  const cue=$('.touch-cue');
  if(near){const text=t(...cues[cueAt][touch?0:1]);if(cue.textContent!==text)cue.textContent=text}
  cue.classList.toggle('on',!!near&&!reduced.matches);
  $('#volume').style.opacity=1-clamp((travel-4.14)*3.25);
  $('.stage').style.opacity=1-.84*clamp((eased-4)*1.24);
}
const touch=matchMedia('(pointer:coarse)').matches;
// Each scene has one gesture. The hint shows only while that scene is at rest.
const cues={
 1:[['المس العدسة لتقترب','Tap the lens to look closer'],['انقر على العدسة لتقترب','Click the lens to look closer']],
 2:[['المس الميكروفون','Tap the microphone'],['انقر على الميكروفون','Click the microphone']],
 3:[['اسحب ذرّة ثم أفلتها','Drag an atom, then let go'],['اسحب ذرّة ثم أفلتها','Drag an atom, then let go']],
 4:[['المس الحلقتين','Tap the rings'],['انقر على الحلقتين','Click the rings']]
};
localize();
new ResizeObserver(measure).observe($('main'));
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',measure);
reduced.addEventListener('change',schedule);
document.fonts.ready.then(measure);
