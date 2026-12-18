// client logo strip: seamless loop, fades at both edges, rebuilt from assets/clients.js
(()=>{
const T=document.getElementById('logo-track'),list=window.MANZIO_CLIENTS;
if(!T)return;const strip=T.closest('.logos');
if(!list||!list.length){strip.hidden=true;return}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,M=T.parentElement;
const make=c=>{const li=document.createElement('li');let inner;
 if(c.logo){inner=document.createElement('img');inner.src=c.logo;inner.alt=c.name;inner.height=38;inner.decoding='async';inner.addEventListener('load',layout)}
 else{inner=document.createElement('span');inner.className='wm';inner.textContent=c.name}
 if(c.url){const a=document.createElement('a');a.href=c.url;a.target='_blank';a.rel='noopener';a.append(inner);li.append(a)}else li.append(inner);return li};
const base=list.map(make);
function layout(){
 T.replaceChildren(...base);
 const w=T.scrollWidth;if(!w)return;
 T.style.setProperty('--w',w+'px');T.style.setProperty('--dur',(w/52).toFixed(1)+'s');
 if(calm)return;
 const copies=Math.ceil(M.clientWidth/w)+1;
 for(let i=0;i<copies;i++)for(const li of base){const c=li.cloneNode(true);c.setAttribute('aria-hidden','true');c.querySelectorAll('a').forEach(a=>a.tabIndex=-1);T.append(c)}
}
layout();
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;layout()}});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);
new IntersectionObserver(([e])=>strip.classList.toggle('paused',!e.isIntersecting)).observe(strip);
})();
