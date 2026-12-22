'use strict';
const data=JSON.parse(document.querySelector('#duo-data').textContent);
const booking=document.querySelector('[data-booking]'), form=booking.querySelector('form'), receipt=booking.querySelector('[data-receipt]'), service=form.elements.service, person=form.elements.person;
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
data.services.forEach((s,i)=>service.add(new Option(s[0],i)));
function update(){const s=data.services[+service.value];person.replaceChildren(...s[3].map(i=>new Option(data.team[i],i)));booking.querySelector('[data-cost]').textContent=money(s[2])+' · '+s[1]+' мин';}
service.addEventListener('change',update);
document.querySelectorAll('[data-book]').forEach(btn=>btn.addEventListener('click',()=>{service.value=btn.dataset.book||'0';form.hidden=false;receipt.hidden=true;update();booking.showModal();service.focus();}));
form.addEventListener('submit',e=>{e.preventDefault();const s=data.services[+service.value];booking.querySelector('[data-summary]').textContent=s[0]+' · '+data.team[+person.value]+' · '+form.elements.time.value+' · '+money(s[2]);form.hidden=true;receipt.hidden=false;receipt.querySelector('button').focus();});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
const gallery=document.querySelector('[data-gallery]');let idx=0;
function showPhoto(i){idx=(i+data.gallery.length)%data.gallery.length;let item=data.gallery[idx],img=gallery.querySelector('[data-gallery-img]');img.src=item[0];img.alt=item[1];gallery.querySelector('[data-gallery-caption]').textContent=item[2]+' · '+(idx+1)+' / '+data.gallery.length;}
document.querySelectorAll('[data-photo]').forEach(b=>b.addEventListener('click',()=>{showPhoto(+b.dataset.photo);gallery.showModal();gallery.querySelector('[data-close]').focus();}));
gallery.querySelector('[data-prev]').addEventListener('click',()=>showPhoto(idx-1));gallery.querySelector('[data-next]').addEventListener('click',()=>showPhoto(idx+1));gallery.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();showPhoto(idx+1);}else if(e.key==='ArrowLeft'){e.preventDefault();showPhoto(idx-1);}});
document.querySelectorAll('[data-angle]').forEach(b=>b.addEventListener('click',async()=>{if(b.disabled)return;let alt=b.getAttribute('aria-pressed')!=='true',img=document.querySelector('[data-object]'),src='object-'+b.dataset.angle+(alt?'-alt':'')+'.webp';b.disabled=true;const next=new Image();next.src=src;try{await next.decode();if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&img.animate)img.animate([{opacity:.55},{opacity:1}],{duration:280,easing:'ease-out'});img.src=src;b.setAttribute('aria-pressed',String(alt));}catch(e){b.title='Не удалось загрузить другой ракурс';}finally{b.disabled=false;}}));
