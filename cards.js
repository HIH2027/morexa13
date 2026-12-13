'use strict';
(()=>{
 const modal=$('#designer'),screen=$('#print'),g=screen.getContext('2d'),poster=$('.poster canvas');
 const fields=$('.fields'),name=$('#guest'),position=$('#affiliation'),role=$('#role'),custom=$('#custom'),status=$('#status');
 const themes=[0,2,3,4,1],titles=[['القارورة','Vial'],['الميكروفون','Microphone'],['الجزيء','Molecule'],['الحلقات','Rings'],['المجهر','Microscope']];
 const assets=themes.map(n=>art[n]),mark=$('.signature img');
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
 function draw(){
  const gold='#f6d59e',white='#fefffa',teal='#001c22';
  const pic=assets[theme],guest=name.value.trim()||fmt('اسمك هنا','Your name');
  const title=role.selectedIndex===8?custom.value.trim()||fmt('مشارك','Participant'):role.selectedOptions[0].textContent;
  g.fillStyle=teal;g.fillRect(0,0,1080,1350);
  if(pic.naturalWidth)g.drawImage(pic,-65,0,1540,866);
  const fade=g.createLinearGradient(0,487,0,871);
  fade.addColorStop(0,'rgba(0,28,34,0)');fade.addColorStop(.88,teal);fade.addColorStop(1,teal);
  g.fillStyle=fade;g.fillRect(0,487,1080,390);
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
  for(let n=0;n<16;n++){
    g.strokeStyle='rgba(240,201,137,.61)';g.lineWidth=1.25;g.beginPath();g.moveTo(-6,1107+n*7);
    g.bezierCurveTo(273,1340-n*12,768,994+n*14,1090,1181-n*4);g.stroke();
  }
  text('#MTP13',67,1281,260,35,gold,'Manrope',700,'left');
  text(fmt('جامعة الأميرة نورة بنت عبدالرحمن','Princess Nourah bint Abdulrahman University'),1013,1281,679,33,white,'Plex',500,'right');
  poster.getContext('2d').drawImage(screen,0,0);
  const id=++version;saved=null;
  if(modal.open)screen.toBlob(blob=>{if(id===version&&blob)saved=new File([blob],'MTP-XIII.png',{type:'image/png'})},'image/png');
 }
 const swatches=themes.map((_,index)=>{
  const btn=document.createElement('button');
  btn.style.backgroundImage='url("'+assets[index].getAttribute('src')+'")';
  btn.onclick=()=>{theme=index;automatic=false;ping();update()};
  $('#themes').append(btn);return btn;
 });
 function update(){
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
 for(const img of [...assets,mark])img.addEventListener('load',draw);
 document.fonts.ready.then(draw);
 $$('[data-edit]').forEach(button=>button.addEventListener('click',()=>{
   ping();modal.showModal();modal.scrollTop=0;update();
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
 translate();
})();
