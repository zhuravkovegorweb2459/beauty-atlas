"use strict";
const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>Array.from(r.querySelectorAll(s));
const booking=q("[data-booking]"), form=q("form",booking), receipt=q("[data-receipt]"), date=q("input[type=date]",form);
const time=form.elements.time, service=form.elements.service, summary=q("[data-summary]"), hint=q("#date-hint");
const paletteNote=q("[data-selected-palette]"), label=q("[data-palette-label]");
const isHair=document.body.classList.contains("hair-v2"), opens=isHair?11*60:10*60, closes=isHair?21*60:20*60;
const localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const formatMinutes=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const fromTime=t=>{const [h,m]=t.split(":").map(Number);return h*60+m};
const getDuration=()=>Number(service.selectedOptions[0].dataset.duration);
function refreshSlots(){
 const now=new Date(), min=localDate(now), previous=time.value;date.min=min;
 const duration=getDuration(), nowM=now.getHours()*60+now.getMinutes()+(now.getSeconds()>0?1:0);
 time.replaceChildren();
 for(let m=opens;m+duration<=closes;m+=30){
  if(date.value===min&&m<nowM)continue;
  const opt=document.createElement("option");opt.value=formatMinutes(m);opt.textContent=opt.value;time.append(opt);
 }
 if([...time.options].some(o=>o.value===previous))time.value=previous;
 const unavailable=!date.value||date.value<min||!time.options.length;
 time.disabled=unavailable;q("button[type=submit]",form).disabled=unavailable;
 hint.textContent=unavailable?"На этот день подходящих слотов нет. Выберите другой день.":"Время указано для демонстрации; реальная доступность не проверяется.";
 const amount=service.selectedOptions[0].textContent.split("·").pop().trim();
 summary.textContent="Стоимость: "+amount+" · "+duration+" мин"+(!unavailable?" · до "+formatMinutes(fromTime(time.value)+duration):"");
}
let bookingTrigger=null;
qa("[data-book]").forEach(b=>b.addEventListener("click",()=>{
 bookingTrigger=b;const v=b.dataset.book;service.value=v===""?"0":v;receipt.textContent="";
 if(paletteNote){paletteNote.hidden=!b.hasAttribute("data-palette-book");paletteNote.textContent=label?"Референс: "+label.textContent:""}
 date.value=localDate(new Date());refreshSlots();
 if(time.disabled){const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);date.value=localDate(tomorrow);refreshSlots()}
 booking.showModal();
}));
[service,date,time].forEach(field=>field.addEventListener("change",()=>{receipt.textContent="";refreshSlots()}));
booking.addEventListener("close",()=>{if(bookingTrigger)bookingTrigger.focus({preventScroll:true})});
form.addEventListener("submit",e=>{
 e.preventDefault();refreshSlots();if(time.disabled)return;
 const d=date.value.split("-").reverse().join("."), duration=getDuration();
 receipt.textContent="План визита: "+service.selectedOptions[0].textContent+", "+d+", "+time.value+"–"+formatMinutes(fromTime(time.value)+duration)+" ("+duration+" мин). "+(paletteNote&&!paletteNote.hidden?paletteNote.textContent+". ":"")+"Это демонстрация — запись не создана.";
});
qa("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));
qa("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d){const x=d.getBoundingClientRect();if(e.clientX<x.left||e.clientX>x.right||e.clientY<x.top||e.clientY>x.bottom)d.close()}}));
qa("[data-choice]").forEach(b=>b.addEventListener("click",()=>{qa("[data-choice]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));q(".answer").textContent=b.dataset.answer;q("[data-recommended]").dataset.book=b.dataset.choice}));
const gallery=q("[data-gallery]"), photos=qa("[data-photo]");let active=0,galleryTrigger=null,turnAnimation=null;
const still=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function showPhoto(i,direction=0){
 active=(i+photos.length)%photos.length;const button=photos[active],img=q("img",gallery);
 if(turnAnimation){turnAnimation.cancel();turnAnimation=null}
 img.src=button.dataset.photo;img.alt=q("img",button).alt;
 q("[data-photo-caption]").textContent=(active+1)+" / "+photos.length+" · "+button.closest("figure").querySelector("figcaption").textContent;
 if(direction&&!still()&&isHair){
  q(".page-stage",gallery).style.perspectiveOrigin=direction>0?"left center":"right center";
  img.style.transformOrigin=direction>0?"left center":"right center";
  turnAnimation=img.animate([{transform:"rotateY("+(-direction*19)+"deg) translateX("+(direction*18)+"px)",opacity:.4,filter:"brightness(.82)"},{transform:"rotateY(0deg) translateX(0)",opacity:1,filter:"brightness(1)"}],{duration:280,easing:"cubic-bezier(.2,.8,.2,1)"});
 }
}
photos.forEach((b,i)=>b.addEventListener("click",()=>{galleryTrigger=b;showPhoto(i);gallery.showModal()}));
gallery.addEventListener("close",()=>{if(turnAnimation){turnAnimation.cancel();turnAnimation=null}if(galleryTrigger)galleryTrigger.focus({preventScroll:true})});
q("[data-prev]").addEventListener("click",()=>showPhoto(active-1,-1));q("[data-next]").addEventListener("click",()=>showPhoto(active+1,1));
gallery.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){e.preventDefault();showPhoto(active-1,-1)}if(e.key==="ArrowRight"){e.preventDefault();showPhoto(active+1,1)}});
qa("[data-angle]").forEach(b=>{const img=q("[data-object]",b.closest(".exhibit,.product-art"));const original=img.getAttribute("src");b.addEventListener("click",()=>{const alt=b.getAttribute("aria-pressed")!=="true";img.src=alt?b.dataset.angle:original;b.setAttribute("aria-pressed",String(alt));b.textContent=alt?"Первый ракурс ↻":"Другой ракурс ↻"})});
const sheet=q(".palette-sheet");let strokeAnimation=null;
if(sheet){let base="#be3043",accent="#f8e9dc",baseName="Кармин",accentName="Молочный";qa("[data-swatches] button").forEach(b=>b.addEventListener("click",()=>{let group=b.closest("[data-swatches]");qa("button",group).forEach(x=>x.setAttribute("aria-pressed",String(x===b)));if(group.dataset.swatches==="base"){base=b.dataset.color;baseName=b.dataset.name}else{accent=b.dataset.color;accentName=b.dataset.name}sheet.style.setProperty("--base",base);sheet.style.setProperty("--accent",accent==="none"?base:accent);label.textContent=accent==="none"?baseName+" · без акцента":baseName+" + "+accentName;q("[data-palette-book]").dataset.book=accent==="none"?"1":"2";
 const stroke=q(".lacquer-stroke",sheet);stroke.style.backgroundColor=b.dataset.color==="none"?base:b.dataset.color;
 if(strokeAnimation){strokeAnimation.cancel();strokeAnimation=null}
 if(!still())strokeAnimation=stroke.animate([{transform:"scaleX(.12)",opacity:0},{transform:"scaleX(1)",opacity:1}],{duration:250,easing:"cubic-bezier(.2,.8,.2,1)"});
 }))}
