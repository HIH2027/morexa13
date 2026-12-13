'use strict';
(()=>{
 const modal=$('#designer'),screen=$('#print'),poster=$('.poster canvas');
 let g=screen.getContext('2d');
 const fields=$('.fields'),name=$('#guest'),position=$('#affiliation'),role=$('#role'),custom=$('#custom'),status=$('#status');
 const themes=[0,2,3,4,1],titles=[['القارورة','Vial'],['الميكروفون','Microphone'],['الجزيء','Molecule'],['الحلقات','Rings'],['المجهر','Microscope']];
 const assets=themes.map(n=>art[n]),mark=$('.signature img');
 const university=new Image();
 university.src='assets/pnu.svg';
 const emblem=document.createElement('canvas');
 emblem.width=emblem.height=320;
 const foil=emblem.getContext('2d');
 let saveTimer;
 let theme=0,photo=null,panX=0,panY=0,scale=1,drag,version=0,saved,automatic=true;
 const native=!!(navigator.share&&navigator.canShare?.({files:[new File(['a'],'image.png',{type:'image/png'})]}));
 const ping=()=>window.dispatchEvent(new Event('cardaction'));
 const fmt=(ar,english)=>en?english:ar;
 function text(str,x,y,max,height,color,font,weight=700,align='center'){
  g.save();g.fillStyle=color;g.textAlign=align;
  const ar=/[\u0600-\u06FF]/.test(str);
  g.direction=ar?'rtl':'ltr';
  do{g.font=weight+' '+height+'px '+font+', Title,Manrope,Plex,sans-serif';height-=2}while(g.measureText(str).width>max&&height>25);
  g.fillText(str,x,y,max);g.restore();
 }
 // Each role has its own frame, ribbon and line colour. The gold edition replaces all of them.
 const tierOf=[0,1,1,2,2,3,4,4,0];
 const tiers=[
  {ar:'حضور',en:'ATTENDEE',edge:'#8fdccf',lines:'rgba(143,220,207,.5)'},
  {ar:'خبير',en:'EXPERT',edge:'#dfe9ee',lines:'rgba(223,233,238,.55)'},
  {ar:'متحدث',en:'SPEAKER',edge:'#f6d59e',lines:'rgba(240,201,137,.62)',double:true},
  {ar:'عارض',en:'EXHIBITOR',edge:'#e9b48a',lines:'rgba(233,180,138,.55)'},
  {ar:'الفريق',en:'TEAM',edge:'#f6d59e',lines:'rgba(240,201,137,.5)'}
 ];
 const goldTier={en:'GOLD EDITION',edge:'#ffe3a3',lines:'rgba(255,214,140,.75)',double:true};
 let gilded=!!window.vialInput?.gold;
 function serial(){
  const key=(name.value.trim()||'—')+'|'+role.selectedIndex+'|'+(custom.value.trim());
  let h=2166136261;for(const ch of key){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}
  return String((h>>>0)%9000+1000);
 }
 // Apply foil only to the transparent paths of PNU's circular monogram.
 function universityMark(x,y,diameter,tier,phase){
  if(!university.naturalWidth)return;
  foil.clearRect(0,0,320,320);
  foil.drawImage(university,0,0,320,320);
  foil.globalCompositeOperation='source-in';
  const spot=phase<0?.39:.5-.27*Math.cos(phase*2*Math.PI);
  const finish=foil.createLinearGradient(0,0,320,186);
  const metal=gilded?'#eeb452':tier.edge;
  finish.addColorStop(0,metal);
  finish.addColorStop(spot,gilded?'#ffefbc':'#f7fff9');
  finish.addColorStop(spot+.19,metal);
  finish.addColorStop(1,gilded?'#ffdd88':'#edfefb');
  foil.fillStyle=finish;foil.fillRect(0,0,320,320);
  foil.globalCompositeOperation='source-over';
  g.drawImage(emblem,x-diameter/2,y-diameter/2,diameter,diameter);
 }
 function box(x,y,w,h,r){if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
 function draw(phase){
  if(typeof phase!=='number')phase=-1;
  const tier=gilded?goldTier:tiers[tierOf[role.selectedIndex]];
  const gold=gilded?'#ffe3a3':'#f6d59e',white='#fefffa',teal=gilded?'#160f05':'#001c22';
  const pic=assets[theme],guest=name.value.trim()||fmt('اسمك هنا','Your name');
  const title=role.selectedIndex===8?custom.value.trim()||fmt('مشارك','Participant'):role.selectedOptions[0].textContent;
  g.fillStyle=teal;g.fillRect(0,0,1080,1350);
  if(pic.naturalWidth)g.drawImage(pic,-65,0,1540,866);
  const fade=g.createLinearGradient(0,487,0,871);
  fade.addColorStop(0,'rgba(0,28,34,0)');fade.addColorStop(.88,teal);fade.addColorStop(1,teal);
  g.fillStyle=fade;g.fillRect(0,487,1080,390);
  if(gilded){
   g.save();g.globalCompositeOperation='color';g.fillStyle='rgba(214,160,72,.72)';g.fillRect(0,0,1080,880);g.restore();
   g.fillStyle=fade;g.fillRect(0,487,1080,390);
  }
  if(mark.naturalWidth)g.drawImage(mark,669,60,336,149);
  text('XIII',900,321,252,104,gold,'Campaign',600);
  if(photo){
    g.save();g.beginPath();g.arc(778,566,201,0,Math.PI*2);g.fillStyle=teal;g.fill();g.strokeStyle=gold;g.lineWidth=4;g.stroke();
    g.beginPath();g.arc(778,566,188,0,Math.PI*2);g.clip();
    const ratio=376/Math.min(photo.width,photo.height)*scale,w=photo.width*ratio,h=photo.height*ratio;
    const bound=(a,b)=>Math.min(b,Math.max(-b,a));
    panX=bound(panX,(w-376)/2);panY=bound(panY,(h-376)/2);
    g.drawImage(photo,778-w/2+panX,566-h/2+panY,w,h);g.restore();
  }else{
    g.strokeStyle='#caa976';g.lineWidth=2;g.beginPath();g.moveTo(792,435);g.lineTo(998,435);g.stroke();
    text('MORE',995,531,355,84,white,'Campaign',600,'right');
    text('THAN',995,617,355,84,white,'Campaign',600,'right');
    text('PHARMACIST',995,693,430,65,white,'Campaign',600,'right');
  }
  text(title,540,835,889,57,gold,en?'Manrope':'Title');
  text(guest,540,965,936,91,white,/[\u0600-\u06FF]/.test(guest)?'Title':'Manrope');
  if(position.value.trim())text(position.value.trim(),540,1053,935,43,'#c1e3de','Plex',500);
  else text(fmt('أكثر من صيدلي','More Than Pharmacist'),540,1053,925,45,'#c1e3de','Plex',500);
  const threads=g.createLinearGradient(0,0,869,0);
  threads.addColorStop(0,tier.lines);threads.addColorStop(.78,tier.lines);threads.addColorStop(1,'rgba(0,0,0,0)');
  for(let n=0;n<16;n++){
    g.strokeStyle=threads;g.lineWidth=1.25;g.beginPath();g.moveTo(-6,1107+n*7);
    g.bezierCurveTo(273,1340-n*12,768,994+n*14,1090,1181-n*4);g.stroke();
  }
  text('#MTP13',67,1281,260,35,gold,'Manrope',700,'left');
  text(fmt('جامعة الأميرة نورة بنت عبدالرحمن','Princess Nourah bint Abdulrahman University'),1013,1281,679,33,white,'Plex',500,'right');
  // Frame, ribbon and serial
  g.save();g.strokeStyle=tier.edge;g.lineWidth=3;g.globalAlpha=.85;
  g.beginPath();box(26,26,1028,1298,22);g.stroke();
  if(tier.double){g.lineWidth=1.2;g.globalAlpha=.6;g.beginPath();box(40,40,1000,1270,14);g.stroke()}
  g.restore();
  g.save();g.font='700 25px Manrope,sans-serif';g.letterSpacing='6px';
  const label=tier.en,width=g.measureText(label).width+52;
  g.fillStyle='rgba(0,22,26,.62)';g.strokeStyle=tier.edge;g.lineWidth=2;
  g.beginPath();box(64,66,width,52,26);g.fill();g.stroke();
  g.fillStyle=tier.edge;g.textAlign='left';g.fillText(label,90,101);g.restore();
  g.save();g.fillStyle='rgba(0,26,28,.78)';g.beginPath();box(65,127,264,48,10);g.fill();g.restore();
  text('LOT  XIII–'+serial(),197,161,243,28,'#f5fffc','Manrope',700);
  universityMark(937,1167,151,tier,phase);
  if(phase>=0){
   // A light band crosses the card once per loop.
   const x=-720+phase*2440;
   const band=g.createLinearGradient(x-215,0,x+245,130);
   band.addColorStop(0,'rgba(255,255,255,0)');band.addColorStop(.5,gilded?'rgba(255,232,170,.33)':'rgba(220,255,248,.26)');band.addColorStop(1,'rgba(255,255,255,0)');
   g.save();g.globalCompositeOperation='lighter';g.fillStyle=band;g.fillRect(0,0,1080,1350);g.restore();
   return;
  }
  poster.getContext('2d').drawImage(screen,0,0);
  const id=++version;saved=null;
  clearTimeout(saveTimer);
  if(modal.open)saveTimer=setTimeout(()=>screen.toBlob(blob=>{if(id===version&&blob)saved=new File([blob],'MTP-XIII.png',{type:'image/png'})},'image/png'),105);
 }
 const swatches=themes.map((_,index)=>{
  const btn=document.createElement('button');
  btn.style.backgroundImage='url("'+assets[index].getAttribute('src')+'")';
  btn.onclick=()=>{theme=index;automatic=false;ping();update()};
  $('#themes').append(btn);return btn;
 });
 function update(){
  if($('#gold-toggle')){
   $('#gold-toggle').setAttribute('aria-pressed',String(gilded));
   label('#gold-toggle',fmt('النسخة الذهبية','Gold edition'));
  }
  status.textContent='';
  swatches.forEach((btn,i)=>{btn.setAttribute('aria-pressed',i===theme);btn.setAttribute('aria-label',fmt(...titles[i]))});
  $('#custom-label').hidden=role.selectedIndex!==8;
  $('#zoom-label').hidden=$('#remove').hidden=!photo;
  $('#choose span').textContent=photo?fmt('تغيير الصورة','Change photo'):fmt('أضف صورتك','Add photo');
  screen.classList.toggle('ready',!!photo);draw();
 }
 function translate(){
  label('#designer .dismiss',fmt('إغلاق','Close'));label('#download-preview .dismiss',fmt('إغلاق','Close'));
  label('#themes',fmt('تصميم البطاقة','Card artwork'));label('#print',fmt('معاينة البطاقة','Card preview'));label('.poster',fmt('صمّم بطاقتك','Design my card'));
  name.placeholder=fmt('اسمك هنا','Your name');position.placeholder=fmt('مثال، كلية الصيدلة','College of Pharmacy');
  $('#share-tip').textContent=native?fmt('اختر X أو LinkedIn من قائمة المشاركة لإرسال البطاقة كصورة.','Choose X or LinkedIn in the share sheet to send the image.'):fmt('زر المنصّة يحفظ الصورة ويفتح المنشور. أرفق البطاقة من التنزيلات قبل النشر.','A network button saves the image and opens a post. Attach the downloaded card before posting.');
  const i=role.selectedIndex;
  [2,4].forEach(idx=>{role.options[idx].hidden=en;role.options[idx].disabled=en});
  if(en&&[2,4].includes(i))role.selectedIndex=i-1;
  update();
 }
 addEventListener('languagechange',translate);
 function gild(){
  gilded=!!window.vialInput?.gold;
  $$('.foil').forEach(el=>el.classList.toggle('gilded',gilded));
  $('#gold-toggle')?.remove();
  if(window.vialInput?.gold){
   const btn=document.createElement('button');btn.id='gold-toggle';
   btn.style.background='conic-gradient(#fff1c4,#d89b3c,#ffe7a8,#a86f22,#fff1c4)';
   btn.onclick=()=>{gilded=!gilded;ping();$$('.foil').forEach(el=>el.classList.toggle('gilded',gilded));update()};
   $('#themes').append(btn);
  }
  update();
 }
 addEventListener('goldedition',gild);
 // Foil follows device tilt; on desktop it follows the pointer over the card.
 let fx=.5,fy=.5,hover=null;
 for(const el of $$('.foil'))el.addEventListener('pointermove',e=>{
  const r=el.getBoundingClientRect();hover=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
 });
 for(const el of $$('.foil'))el.addEventListener('pointerleave',()=>hover=null);
 (function shimmer(){
  requestAnimationFrame(shimmer);
  if(reduced.matches||document.hidden||(!modal.open&&!document.body.classList.contains('at-end')))return;
  const v=window.vialInput||{x:0,y:0};
  const tx=hover?hover[0]:.5+v.x*.5,ty=hover?hover[1]:.5+v.y*.5;
  const nx=fx+(tx-fx)*.12,ny=fy+(ty-fy)*.12;
  if(Math.abs(nx-fx)+Math.abs(ny-fy)<.0008)return;
  fx=nx;fy=ny;
  for(const el of $$('.foil')){el.style.setProperty('--fx',fx.toFixed(3));el.style.setProperty('--fy',fy.toFixed(3))}
 })();
 for(const img of [...assets,mark,university])img.addEventListener('load',draw);
 document.fonts.ready.then(draw);
 $$('[data-edit]').forEach(button=>button.addEventListener('click',()=>{
   $('.gold-reveal').hidden=true;ping();modal.showModal();modal.scrollTop=0;update();
 }));
 $$('dialog').forEach(d=>{
  d.querySelector('.dismiss').onclick=()=>d.close();
  d.addEventListener('click',e=>{if(e.target===d&&d===modal)d.close()});
 });
 role.onchange=()=>{
  if(automatic)theme=[0,1,1,1,1,2,3,3,0][role.selectedIndex];
  update();
 };
 [name,custom,position].forEach(el=>el.oninput=()=>{status.textContent='';draw()});
 $('#choose').onclick=()=>$('#file').click();
 function resetPhoto(img=null){
  photo=img;panX=panY=0;scale=1;$('#zoom').value=1;$('#file').value='';update();
 }
 $('#remove').onclick=()=>resetPhoto();
 $('#file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  const url=URL.createObjectURL(file);
  try{
    const pic=new Image();pic.src=url;await pic.decode();
    const s=Math.min(1,1700/Math.max(pic.naturalWidth,pic.naturalHeight));
    const small=document.createElement('canvas');
    small.width=Math.round(pic.naturalWidth*s);small.height=Math.round(pic.naturalHeight*s);
    small.getContext('2d').drawImage(pic,0,0,small.width,small.height);resetPhoto(small);
  }catch{status.textContent=fmt('تعذّر فتح الصورة. جرّب صورة JPEG أو PNG.','Try a JPEG or PNG image.')}
  finally{URL.revokeObjectURL(url)}
 };
 $('#zoom').oninput=e=>{scale=+e.target.value;draw()};
 screen.onpointerdown=e=>{
  if(!photo)return;
  screen.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,px:panX,py:panY};
 };
 screen.onpointermove=e=>{
  if(!drag)return;
  const ratio=1080/screen.getBoundingClientRect().width;
  panX=drag.px+ratio*(e.clientX-drag.x);panY=drag.py+ratio*(e.clientY-drag.y);draw()
 };
 screen.onlostpointercapture=screen.onpointerup=screen.onpointercancel=()=>drag=null;
 function valid(){
  if(!university.naturalWidth||!assets[theme].naturalWidth||!mark.naturalWidth){
   status.textContent=fmt('انتظر اكتمال تحميل الشعار والصورة.','Wait for the logo and artwork to load.');return false;
  }
  const missing=!name.value.trim()?name:role.selectedIndex===8&&!custom.value.trim()?custom:null;
  if(missing){status.textContent=fmt('أكمل الاسم وصفة المشاركة أولًا.','Enter your name and role first.');missing.focus();return false}
  if(!saved){
   const raw=atob(screen.toDataURL().split(',')[1]);
   saved=new File([Uint8Array.from(raw,s=>s.charCodeAt(0))],'MTP-XIII.png',{type:'image/png'});
  }
  return true;
 }
 function download(){
  const url=URL.createObjectURL(saved),a=document.createElement('a');
  a.href=url;a.download='MTP-XIII.png';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),45000);
 }
 function view(){
  $('#download-preview img').src=screen.toDataURL('image/png');
  $('#download-preview').showModal();
 }
 $('#save').onclick=()=>{
  if(!valid())return;ping();
  if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1))view();
  else download();
 };
 async function publish(channel){
  if(!valid())return;
  const message=fmt('أشارك في مؤتمر أكثر من صيدلي XIII بجامعة الأميرة نورة بنت عبدالرحمن.','Joining More Than Pharmacist XIII at Princess Nourah bint Abdulrahman University.')+' #MTP13';
  if(native){
   status.textContent=fmt('اختر التطبيق من قائمة المشاركة.','Choose your app from the share sheet.');
   try{
    await navigator.share({files:[saved],text:message});status.textContent='';
   }catch(err){
    if(err.name==='AbortError'){status.textContent='';return}
    status.textContent=fmt('احفظ الصورة ثم أرفقها بالمنشور.','Save the image and attach it to your post.');view();
   }
   return;
  }
  if(channel==='share'){
   try{
    await navigator.clipboard.write([new ClipboardItem({'image/png':saved})]);
    status.textContent=fmt('نُسخت البطاقة. الصقها في منشورك.','Image copied. Paste it into your post.');
   }catch{download();status.textContent=fmt('أرفق الصورة من التنزيلات.','Attach the image from Downloads.')}
   return;
  }
  const note=encodeURIComponent(message);
  const url=channel==='twitter'?'https://twitter.com/intent/tweet?text='+note:'https://www.linkedin.com/feed/?shareActive=true&text='+note;
  download();
  window.open(url,'_blank','noopener,noreferrer');
  status.textContent=fmt('أرفق الصورة من التنزيلات قبل نشر بطاقتك.','Attach the downloaded image before posting.');
 }
 for(const channel of ['share','twitter','linkedin'])$('#'+channel).onclick=()=>publish(channel);
 if(!native)$('#share span').textContent=fmt('نسخ الصورة','Copy image');
 if(!native)addEventListener('languagechange',()=>$('#share span').textContent=fmt('نسخ الصورة','Copy image'));
 // Animated card: four seconds that loop, encoded on the device.
 const movie=$('#movie'),video=movie.querySelector('video'),bar=movie.querySelector('progress'),note=$('#encoding');
 let clipFile=null,clipUrl=null,job=0;
 async function encodeFrames(canvas,count,fps,paint,progress,ticket){
  const active=()=>{if(ticket!==job||!movie.open)throw new DOMException('Cancelled','AbortError')};
  const config={codec:'avc1.640028',width:canvas.width,height:canvas.height,bitrate:7e6,framerate:fps};
  if(window.VideoEncoder&&(await VideoEncoder.isConfigSupported(config).catch(()=>({}))).supported){
   const {Muxer,ArrayBufferTarget}=await import('./assets/mux.js');
   const muxer=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width:canvas.width,height:canvas.height},fastStart:'in-memory'});
   let failure=null;
   const enc=new VideoEncoder({output:(chunk,meta)=>muxer.addVideoChunk(chunk,meta),error:e=>failure=e});
   try{
   enc.configure(config);
   for(let i=0;i<count;i++){
    active();if(failure)throw failure;
    paint(i/count);
    const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});
    enc.encode(frame,{keyFrame:i%fps===0});frame.close();
    progress((i+1)/count);
    while(enc.encodeQueueSize>3){active();if(failure)throw failure;await new Promise(r=>setTimeout(r,8))}
    if(i%6===0)await new Promise(r=>setTimeout(r));
   }
   await enc.flush();active();if(failure)throw failure;muxer.finalize();
   return new File([muxer.target.buffer],'MTP-XIII.mp4',{type:'video/mp4'});
   }catch(e){if(e.name==='AbortError')throw e}
   finally{if(enc.state!=='closed')enc.close()}
  }
  // Fallback: record the canvas in real time.
  const type=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>window.MediaRecorder?.isTypeSupported?.(t));
  if(!type||!canvas.captureStream)throw new Error('unsupported');
  const stream=canvas.captureStream(fps),rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:7e6}),parts=[];
  rec.ondataavailable=e=>e.data.size&&parts.push(e.data);
  let failed=false;rec.onerror=()=>{failed=true};
  const done=new Promise(r=>rec.onstop=r);
  try{
  paint(0);
  rec.start();const start=performance.now(),span=count/fps*1000;
  await new Promise(resolve=>{(function tick(){
   const t=(performance.now()-start)/span;
   if(t>=1||ticket!==job||failed){resolve();return}
   paint(t);progress(t);requestAnimationFrame(tick);
  })()});
  if(rec.state!=='inactive')rec.stop();await done;active();
  if(failed||!parts.length)throw new Error('Recording unavailable');
  }finally{stream.getTracks().forEach(t=>t.stop())}
  const ext=type.includes('mp4')?'mp4':'webm';
  return new File(parts,'MTP-XIII.'+ext,{type:type.split(';')[0]});
 }
 $('#animate').onclick=async()=>{
  if(!valid())return;ping();
  clipFile=null;if(clipUrl)URL.revokeObjectURL(clipUrl);
  video.hidden=true;bar.hidden=false;bar.value=0;movie.querySelector('.publish').hidden=true;
  note.textContent=fmt('نجهّز بطاقتك المتحركة…','Making your animated card…');
  const ticket=++job;movie.showModal();
  const stage=document.createElement('canvas');stage.width=1080;stage.height=1350;
  const out=stage.getContext('2d'),own=g;
  try{
   const file=await encodeFrames(stage,120,30,t=>{g=out;try{draw(t)}finally{g=own}},v=>bar.value=v,ticket);
   if(ticket!==job)return;
   clipFile=file;
   clipUrl=URL.createObjectURL(clipFile);
   video.src=clipUrl;video.hidden=false;video.play().catch(()=>{});
   const a=movie.querySelector('a');a.href=clipUrl;a.download=clipFile.name;
   movie.querySelector('.publish').hidden=false;bar.hidden=true;
   note.textContent=fmt('بطاقتك جاهزة. شاركها أو نزّلها.','Your card is ready. Share or download it.');
  }catch{
   if(ticket!==job)return;g=own;bar.hidden=true;
   note.textContent=fmt('هذا المتصفح لا يدعم إنشاء الفيديو. احفظ البطاقة كصورة.','This browser cannot make the video. Save the card as an image instead.');
  }finally{g=own;stage.width=stage.height=1;if(ticket===job)draw()}
 };
 $('#send-movie').onclick=async()=>{
  if(!clipFile)return;
  const message=fmt('أشارك في مؤتمر أكثر من صيدلي XIII بجامعة الأميرة نورة بنت عبدالرحمن.','Joining More Than Pharmacist XIII at Princess Nourah bint Abdulrahman University.')+' #MTP13';
  if(navigator.canShare?.({files:[clipFile]})){
   try{await navigator.share({files:[clipFile],text:message})}catch{}
  }else movie.querySelector('a').click();
 };
 movie.addEventListener('close',()=>{
  job++;video.pause();video.removeAttribute('src');video.load();
  if(clipUrl)URL.revokeObjectURL(clipUrl);clipFile=clipUrl=null;
 });
 addEventListener('languagechange',()=>{label('#movie .dismiss',fmt('إغلاق','Close'))});
 translate();
 gild();
})();
