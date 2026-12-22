'use strict';
const data=JSON.parse(document.querySelector('#duo-data').textContent);
const booking=document.querySelector('[data-booking]'), form=booking.querySelector('form'), receipt=booking.querySelector('[data-receipt]'), service=form.elements.service, person=form.elements.person;
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
data.services.forEach((s,i)=>service.add(new Option(s[0],i)));
function update(preferred=person.value){const s=data.services[+service.value];person.replaceChildren(...s[3].map(i=>new Option(data.team[i],i)));if(s[3].includes(Number(preferred))&&preferred!=='')person.value=String(preferred);booking.querySelector('[data-cost]').textContent=money(s[2])+' · '+s[1]+' мин';}
service.addEventListener('change',()=>update());
const triggers=new WeakMap();
function openDialog(dialog,trigger,first){triggers.set(dialog,trigger);dialog.showModal();first.focus();}
document.querySelectorAll('dialog').forEach(dialog=>{
 dialog.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const items=[...dialog.querySelectorAll('button,a[href],select,input,textarea,[tabindex="0"]')].filter(el=>!el.disabled&&el.getClientRects().length&&el.tabIndex>=0);if(!items.length)return;const first=items[0],last=items.at(-1),active=document.activeElement;if(e.shiftKey&&(active===first||!dialog.contains(active))){e.preventDefault();last.focus();}else if(!e.shiftKey&&(active===last||!dialog.contains(active))){e.preventDefault();first.focus();}});
 dialog.addEventListener('close',()=>{const trigger=triggers.get(dialog);if(trigger?.isConnected)trigger.focus({preventScroll:true});});
});
document.querySelectorAll('[data-book]').forEach(btn=>btn.addEventListener('click',()=>{service.value=btn.dataset.book||'0';form.hidden=false;receipt.hidden=true;form.elements.time.selectedIndex=0;update(btn.dataset.person??'');openDialog(booking,btn,service);}));
form.addEventListener('submit',e=>{e.preventDefault();const s=data.services[+service.value];booking.querySelector('[data-summary]').textContent=s[0]+' · '+data.team[+person.value]+' · '+form.elements.time.value+' · '+s[1]+' мин · '+money(s[2]);form.hidden=true;receipt.hidden=false;receipt.querySelector('button').focus();});
booking.querySelector('[data-edit]').addEventListener('click',()=>{form.hidden=false;receipt.hidden=true;service.focus();});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
const gallery=document.querySelector('[data-gallery]');let idx=0;
function showPhoto(i){idx=(i+data.gallery.length)%data.gallery.length;let item=data.gallery[idx],img=gallery.querySelector('[data-gallery-img]');img.src=item[0];img.alt=item[1];gallery.querySelector('[data-gallery-caption]').textContent=item[2]+' · '+(idx+1)+' / '+data.gallery.length;}
document.querySelectorAll('[data-photo]').forEach(b=>b.addEventListener('click',()=>{showPhoto(+b.dataset.photo);openDialog(gallery,b,gallery.querySelector('[data-close]'));}));
gallery.querySelector('[data-prev]').addEventListener('click',()=>showPhoto(idx-1));gallery.querySelector('[data-next]').addEventListener('click',()=>showPhoto(idx+1));gallery.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();showPhoto(idx+1);}else if(e.key==='ArrowLeft'){e.preventDefault();showPhoto(idx-1);}});
document.querySelectorAll('[data-angle]').forEach(b=>{
 const original=b.textContent, img=document.querySelector('[data-object]'), spa=b.dataset.angle==='salon';
 const status=document.createElement('span');status.className='angle-status';status.setAttribute('role','status');b.after(status);
 const surface=spa?img.closest('figure'):img.closest('.bench-object');
 const ripple=document.createElement('span');ripple.className='object-ripple';ripple.setAttribute('aria-hidden','true');surface.append(ripple);
 let generation=0,desired=false,motion=null;
 b.addEventListener('click',async()=>{
  desired=!desired;const id=++generation,alt=desired,src='object-'+b.dataset.angle+(alt?'-alt':'')+'.webp';status.textContent='';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(motion)motion.cancel();
  if(!reduced&&ripple.animate&&spa)motion=ripple.animate([{opacity:.63,transform:'translate(-50%, -50%) scale(.36)'},{opacity:0,transform:'translate(-50%, -50%) scale(1.75)'}],{duration:560,easing:'cubic-bezier(.15,.65,.25,1)'});
  b.setAttribute('aria-busy','true');const next=new Image();next.src=src;
  try{await next.decode();if(id!==generation)return;img.src=src;b.setAttribute('aria-pressed',String(alt));b.textContent=alt?'Исходный ракурс':original;
   if(!reduced&&!spa&&img.animate)motion=img.animate([{transform:'translateX('+(alt?'8px':'-8px')+') scale(.985)',opacity:.8},{transform:'translateX(0) scale(1)',opacity:1}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'});
  }catch(e){if(id===generation){desired=b.getAttribute('aria-pressed')==='true';status.textContent='Ракурс не загрузился. Повторите попытку.';}}
  finally{if(id===generation)b.removeAttribute('aria-busy');}
 });
});
