"use strict";
const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>Array.from(r.querySelectorAll(s));
const booking=q("[data-booking]"), form=q("form",booking), receipt=q("[data-receipt]"), date=q("input[type=date]",form);
const today=new Date(), minDate=[today.getFullYear(),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");
date.min=minDate;date.value=minDate;
const paletteNote=q("[data-selected-palette]"), label=q("[data-palette-label]");
qa("[data-book]").forEach(b=>b.addEventListener("click",()=>{const v=b.dataset.book;form.elements.service.value=v===""?"0":v;receipt.textContent="";if(paletteNote){paletteNote.hidden=!b.hasAttribute("data-palette-book");paletteNote.textContent=label?"Референс: "+label.textContent:""}booking.showModal()}));
form.addEventListener("submit",e=>{e.preventDefault();const d=form.elements.date.value.split("-").reverse().join(".");const service=form.elements.service.selectedOptions[0].textContent;receipt.textContent="План визита: "+service+", "+d+" в "+form.elements.time.value+". "+(paletteNote&&!paletteNote.hidden?paletteNote.textContent+". ":"")+"Это демонстрация — запись не создана."});
qa("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));
qa("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d){const x=d.getBoundingClientRect();if(e.clientX<x.left||e.clientX>x.right||e.clientY<x.top||e.clientY>x.bottom)d.close()}}));
qa("[data-choice]").forEach(b=>b.addEventListener("click",()=>{qa("[data-choice]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));q(".answer").textContent=b.dataset.answer;q("[data-recommended]").dataset.book=b.dataset.choice}));
const gallery=q("[data-gallery]"), photos=qa("[data-photo]");let active=0;
function showPhoto(i){active=(i+photos.length)%photos.length;const button=photos[active];q("img",gallery).src=button.dataset.photo;q("img",gallery).alt=q("img",button).alt;q("[data-photo-caption]").textContent=(active+1)+" / "+photos.length+" · "+button.closest("figure").querySelector("figcaption").textContent}
photos.forEach((b,i)=>b.addEventListener("click",()=>{showPhoto(i);gallery.showModal()}));
q("[data-prev]").addEventListener("click",()=>showPhoto(active-1));q("[data-next]").addEventListener("click",()=>showPhoto(active+1));gallery.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")showPhoto(active-1);if(e.key==="ArrowRight")showPhoto(active+1)});
qa("[data-angle]").forEach(b=>{const img=q("[data-object]",b.closest(".exhibit,.product-art"));const original=img.getAttribute("src");b.addEventListener("click",()=>{const alt=b.getAttribute("aria-pressed")!=="true";img.src=alt?b.dataset.angle:original;b.setAttribute("aria-pressed",String(alt));b.textContent=alt?"Первый ракурс ↻":"Другой ракурс ↻"})});
const sheet=q(".palette-sheet");
if(sheet){let base="#be3043",accent="#f8e9dc",baseName="Кармин",accentName="Молочный";qa("[data-swatches] button").forEach(b=>b.addEventListener("click",()=>{let group=b.closest("[data-swatches]");qa("button",group).forEach(x=>x.setAttribute("aria-pressed",String(x===b)));if(group.dataset.swatches==="base"){base=b.dataset.color;baseName=b.dataset.name}else{accent=b.dataset.color;accentName=b.dataset.name}sheet.style.setProperty("--base",base);sheet.style.setProperty("--accent",accent==="none"?base:accent);label.textContent=accent==="none"?baseName+" · без акцента":baseName+" + "+accentName;q("[data-palette-book]").dataset.book=accent==="none"?"1":"2"}))}
