'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const enQuery = () => new URLSearchParams(location.search).get('lang')==='en';
let en=enQuery(), current=0, sound=false, context, offsets=[], scheduled=false;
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
function audioLabel(){label('#audio',sound?t('كتم المؤثرات','Mute effects'):t('تشغيل المؤثرات','Enable sound effects'))}
function chime(){
  if(!context||!sound)return;
  const root=[293.66,349.23,440,523.25,587.33][current];
  [1,1.5].forEach((multiple,i)=>{
    const osc=context.createOscillator(),gain=context.createGain(),start=context.currentTime+i*.11;
    osc.frequency.value=root*multiple;osc.connect(gain);gain.connect(context.destination);
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.032,start+.04);gain.gain.exponentialRampToValueAtTime(.0001,start+1.1);
    osc.start(start);osc.stop(start+1.2);
  });
}
$('#audio').onclick=()=>{
  if(!context)context=new (window.AudioContext||window.webkitAudioContext)();
  context.resume();sound=!sound;chime();audioLabel();
  $('#audio').setAttribute('aria-pressed',sound);
  $('#audio i').innerHTML=svg(sound?'volume-2':'volume-x');
};
function syncNav(){
  links.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  $('#prev').disabled=!current;
  const end=current===count-1;
  $('.count span').textContent='0'+(current+1);
  $('.hint span').textContent=end?t('إلى البداية','Back to start'):t('مرّر للأسفل','Scroll down');
  $('.hint i').innerHTML=svg(end?'arrow-up':'chevron-down');
  $('#next i').innerHTML=svg(end?'arrow-up':'arrow-left');
  label('#next',end?t('العودة إلى البداية','Back to start'):links[current+1].textContent);
  label('#prev',current?links[current-1].textContent:t('السابق','Previous'));
  $('.sr-only').textContent=links[current].textContent;
}
function localize(){
  html.lang=t('ar','en');html.dir=t('rtl','ltr');
  document.title=t('أكثر من صيدلي XIII | MOREXA13','More Than Pharmacist XIII | MOREXA13');
  $('h1').setAttribute('aria-label',t('أكثر من صيدلي 13','More Than Pharmacist 13'));
  $$('[data-en]').forEach(el=>el.textContent=t(el.dataset.ar,el.dataset.en));
  label('.menu',t('القائمة','Menu'));label('nav',t('مشاهد المؤتمر','Conference chapters'));
  label('#language',t('English','العربية'));audioLabel();syncNav();measure();
}
$('#language').onclick=()=>{
  en=!en;
  const url=new URL(location.href);
  if(en)url.searchParams.set('lang','en');else url.searchParams.delete('lang');
  try{history.replaceState(null,'',url)}catch{}
  localize();go(current,true);
};
function go(n,instant=false){
  if(n<0||n>=count)return;
  closeMenu();
  scenes[n].scrollIntoView({behavior:instant||reduced.matches?'instant':'smooth',block:'start'});
}
links.forEach((a,i)=>a.onclick=e=>{e.preventDefault();go(i)});
$('.signature').onclick=e=>{e.preventDefault();go(0)};
$('#prev').onclick=()=>go(current-1);
$('#next').onclick=$('.hint').onclick=()=>go((current+1)%count);
addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'){closeMenu();return}
  const d=en?1:-1;
  const targets={ArrowLeft:current-d,ArrowRight:current+d,Home:0,End:count-1};
  if(Object.hasOwn(targets,e.key)){e.preventDefault();go(targets[e.key])}
});
let contact;
// Settle short upward and downward flicks that end before the browser's half-page snap point.
let swipe;
$('main').addEventListener('touchstart',e=>{
  swipe=e.touches.length===1 ? {x:e.touches[0].clientX,y:e.touches[0].clientY,n:current} : null;
},{passive:true});
$('main').addEventListener('touchend',e=>{
  if(!swipe||e.touches.length)return;
  const {x,y,n}=swipe;
  swipe=null;
  const dy=y-e.changedTouches[0].clientY;
  const dx=x-e.changedTouches[0].clientX;
  if(Math.abs(dy)>65&&Math.abs(dy)>Math.abs(dx)*1.4&&scenes[n].offsetHeight<=innerHeight+2&&window.visualViewport?.scale===1){
    requestAnimationFrame(()=>go(n+Math.sign(dy)));
  }
},{passive:true});
$('main').addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  contact={x:e.clientX,y:e.clientY,id:e.pointerId};
  $('main').setPointerCapture(e.pointerId);
});
$('main').addEventListener('pointermove',e=>{
  if(!contact||contact.id!==e.pointerId||reduced.matches)return;
  const dx=e.clientX-contact.x;
  if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(e.clientY-contact.y)*1.4)
    $('.stage').style.marginLeft=Math.sign(dx)*Math.min(30,Math.sqrt(Math.abs(dx))*2)+'px';
});
function endDrag(e){
  if(!contact||e.pointerId!==contact.id)return;
  const dx=e.clientX-contact.x,dy=e.clientY-contact.y;
  contact=null;
  const start=$('.stage').style.marginLeft;
  $('.stage').style.marginLeft='';
  if(start&&!reduced.matches)$('.stage').animate([{marginLeft:start},{marginLeft:'0px'}],{duration:380,easing:'ease-out'});
  if(e.type==='pointerup'&&Math.abs(dx)>52&&Math.abs(dx)>1.35*Math.abs(dy)){
    let target=current+Math.sign(dx)*(en?-1:1);
    if(target<0)target=1;
    if(target>=count)target=count-2;
    go(target);
  }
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
function render(){
  scheduled=false;
  const y=Math.max(0,scrollY);
  let n=0;
  while(n<count-1 && offsets[n+1]<=y)n++;
  const fraction=n===count-1?0:clamp((y-offsets[n])/(offsets[n+1]-offsets[n]));
  const pos=n+fraction,selected=Math.round(pos);
  if(selected!==current){current=selected;syncNav();chime()}
  const progress=reduced.matches?selected:pos;
  $('.rail div').style.transform='scaleX('+((progress+1)/count)+')';
  for(let i=0;i<count;i++){
    const delta=i-progress,away=Math.min(Math.abs(delta),1);
    const fade=clamp((away-.06)/.84);
    const strength=1-fade*fade*(3-2*fade);
    art[i].style.opacity=strength;
    if(!reduced.matches){
      const offset=away>.99?0:delta*innerHeight*-.48;
      copies[i].style.transform='translate3d(0,'+offset+'px,0)';
      copies[i].style.opacity=clamp((.57-away)*2.55);
    }else{
      copies[i].style.transform='none';copies[i].style.opacity=1;
    }
  }
  window.journeyProgress=progress;
}
localize();
new ResizeObserver(measure).observe($('main'));
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',measure);
reduced.addEventListener('change',schedule);
document.fonts.ready.then(measure);
