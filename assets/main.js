const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const m=$('.menu');m&&m.addEventListener('click',()=>{const o=$('.links').classList.toggle('open');m.setAttribute('aria-expanded',o)});
// hero wordmark: letters widen and thicken near the pointer
const w=$('.word');
if(w&&matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 const L=$$('span',w);let x=null,f=0;
 const draw=()=>{f=0;const c=L.map(l=>{const r=l.getBoundingClientRect();return r.left+r.width/2});
  L.forEach((l,i)=>{const t=x===null?0:Math.max(0,1-Math.abs(x-c[i])/(innerWidth*.22));l.style.setProperty('--w',(76+t*24).toFixed(1));l.style.setProperty('--g',Math.round(520+t*280))})};
 const h=w.closest('.hero');
 h.addEventListener('pointermove',e=>{x=e.clientX;f||=requestAnimationFrame(draw)},{passive:true});
 h.addEventListener('pointerleave',()=>{x=null;L.forEach(l=>{l.style.removeProperty('--w');l.style.removeProperty('--g')})});
}
// process stepper
const S=$$('.step');
S.forEach(b=>b.addEventListener('click',()=>{S.forEach(s=>s.setAttribute('aria-selected',s===b));$$('.panel').forEach(p=>p.hidden=p.id!==b.getAttribute('aria-controls'))}));
// contact form -> WhatsApp or email, no backend needed
const F=$('#brief');
F&&F.addEventListener('submit',e=>{e.preventDefault();
 const d=new FormData(F),msg=$('#scope').value.trim(),err=$('#err');
 if(!msg){err.hidden=false;$('#scope').focus();return}err.hidden=true;
 const t=`Hi Manzio,\nName: ${$('#name').value||'-'}\nServices: ${d.getAll('service').join(', ')||'-'}\nBudget: ${d.get('budget')||'-'}\n\n${msg}`;
 if(e.submitter&&e.submitter.value==='email')location.href='mailto:info@manziostudio.com?subject=Project%20enquiry&body='+encodeURIComponent(t);
 else window.open('https://wa.me/919495929458?text='+encodeURIComponent(t),'_blank','noopener');
});
// hero video: loads after the page, sized to the screen
const V=$('#herovid');
if(V){const go=()=>{const c=navigator.connection;if(matchMedia('(prefers-reduced-motion:reduce)').matches||(c&&c.saveData))return;
 const px=innerWidth*(devicePixelRatio||1);V.src='assets/hero-'+(innerWidth<700?'720':px>2200?'4k':'1080')+'.mp4';V.play().catch(()=>{})};
 document.readyState==='complete'?go():addEventListener('load',go);
 new IntersectionObserver(([e])=>{if(!V.src)return;e.isIntersecting?V.play().catch(()=>{}):V.pause()}).observe(V);}
// projects: scroll-driven helix of curved screens (after activetheory.net)
const HX=$('.helix');
if(HX){
 const P=JSON.parse($('#hx-data').textContent),n=P.length,COPIES=3,T=n*COPIES;
 const stage=$('.hx-stage',HX),scene=$('.hx-scene',HX),world=$('.hx-world',HX),nameEl=$('.hx-name',HX),count=$('.hx-count',HX),bar=$('.hx-bar i',HX);
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let cards=[],extras=[],R,CW,CH,STEP,RISE,N,p=0,goal=0,vis=false,raf=0,mx=0,my=0,tx=0,ty=0,cur=-1,vel=0;
 function build(){
  const w=stage.clientWidth,h=stage.clientHeight,small=w<700;
  R=small?w*.55:Math.min(540,w*.36);N=small?7:12;
  CW=Math.min(small?w*.74:470,h*.62);CH=CW*.66;
  const arc=CW/R;STEP=Math.max(1.05,arc+.14);RISE=CH*.43;
  world.textContent='';cards=[];extras=[];
  for(let i=0;i<T;i++){const d=P[i%n],s=[];
   for(let k=0;k<N;k++){const e=document.createElement('div'),sw=CW/N;
    e.className='hx-slice';e.style.cssText=`width:${sw+1}px;height:${CH}px;margin:${-CH/2}px 0 0 ${-(sw+1)/2}px;background-image:url("${d.img}");background-size:${CW}px ${CH}px;background-position:${.5-k*sw}px 0`;
    if(d.ar)addShot(e,d,k);
    const sh=document.createElement('i');sh.className='hx-sh';e.appendChild(sh);
    world.appendChild(e);s.push({e,sh,off:((k+.5)/N-.5)*arc})}
   cards.push(s);
   // depth layers: a soft glow behind the card and a floating label in front of it
   const gl=document.createElement('div');gl.className='hx-glow';gl.style.cssText=`width:${CW*1.14}px;height:${CH*1.2}px;margin:${-CH*.6}px 0 0 ${-CW*.57}px`;
   const ch=document.createElement('div');ch.className='hx-chip';ch.innerHTML=`<span>${d.name}</span><b aria-hidden="true">↗</b>`;ch.style.cssText=`margin:${CH/2-58}px 0 0 ${-CW/2+16}px`;
   world.append(gl,ch);extras.push({gl,ch})}
 }
 // the real project screenshot, cropped into the cover's browser window
 function addShot(e,d,k){const sw=CW/N,x0=k*sw-.5,wx=CW*110/1200,ww=CW*980/1200,wy=CH*188/792,wh=CH-wy;
  const l=Math.max(x0,wx),r=Math.min(x0+sw+1,wx+ww);if(r<=l)return;
  const bw=Math.max(ww,wh*d.ar),c=document.createElement('div');
  c.style.cssText=`position:absolute;left:${l-x0}px;width:${r-l}px;top:${wy}px;bottom:0;background:url("${d.shot}") ${wx-(bw-ww)/2-l}px 0/${bw}px auto no-repeat`;
  e.appendChild(c)}
 P.forEach(d=>{const im=new Image();im.onload=()=>{d.ar=im.naturalWidth/im.naturalHeight;build()};im.src=d.shot});
 function read(){const r=HX.getBoundingClientRect(),span=HX.offsetHeight-stage.offsetHeight;
  const q=Math.max(0,Math.min(1,(68-r.top)/span));goal=q*(n-1);bar.style.transform=`scaleX(${q})`}
 function draw(){raf=vis?requestAnimationFrame(draw):0;
  const prev=p;p+=(goal-p)*(calm?1:.085);vel+=((p-prev)-vel)*.1;
  tx+=(mx-tx)*.06;ty+=(my-ty)*.06;
  const P0=p+n; // start on the middle copy so there are screens above and below
  world.style.transform=`translateZ(${-R*.35}px) rotateX(${-7+ty*7}deg) rotateY(${tx*10}deg) rotateZ(${calm?0:Math.max(-5,Math.min(5,vel*45))}deg)`;
  cards.forEach((s,i)=>{const d=i-P0,a=d*STEP,y=d*RISE,fade=Math.max(0,Math.min(1,(5.2-Math.abs(d))/1.6));
   for(const {e,sh,off} of s){const t=a+off,f=(Math.cos(a)+1)/2;
    e.style.visibility=fade?'visible':'hidden';if(!fade)continue;
    e.style.opacity=(fade*(.1+.9*f*f)).toFixed(3);
    sh.style.opacity=Math.min(.62,(1-Math.cos(t))*.5).toFixed(3);
    e.style.transform=`translate3d(0,${y}px,${-R}px) rotateY(${t}rad) translateZ(${R}px)`}
   const {gl,ch}=extras[i],f=(Math.cos(a)+1)/2,vf=fade?'visible':'hidden';gl.style.visibility=ch.style.visibility=vf;
   if(fade){gl.style.opacity=(fade*f*f*f*.85).toFixed(3);gl.style.transform=`translate3d(0,${y+CH*.06}px,${-R}px) rotateY(${a}rad) translateZ(${R-70}px)`;
    ch.style.opacity=(fade*Math.pow(f,5)).toFixed(3);ch.style.transform=`translate3d(${tx*-18}px,${y}px,${-R}px) rotateY(${a}rad) translateZ(${R+64}px)`}});
  const k=((Math.round(p)%n)+n)%n;
  if(k!==cur){cur=k;nameEl.classList.add('swap');setTimeout(()=>{nameEl.textContent=P[cur].name;nameEl.classList.remove('swap')},calm?0:180);count.textContent=`Project ${k+1} of ${n}`}
 }
 function to(k){k=Math.max(0,Math.min(n-1,k));const span=HX.offsetHeight-stage.offsetHeight;
  const y=scrollY+HX.getBoundingClientRect().top-68+span*k/(n-1);
  window.__lenis?window.__lenis.scrollTo(y,{duration:1.5}):scrollTo({top:y,behavior:calm?'auto':'smooth'})}
 $('#hx-prev').onclick=()=>to(Math.round(goal)-1);$('#hx-next').onclick=()=>to(Math.round(goal)+1);
 let down=null;
 scene.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
 scene.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6)location.href='work.html';down=null});
 stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||calm)return;mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
 stage.addEventListener('pointerleave',()=>{mx=my=0});
 // drifting dust
 const dc=$('.hx-dust',HX),g=dc.getContext('2d'),D=Array.from({length:90},()=>[Math.random(),Math.random(),Math.random()]);
 const dust=t=>{if(!vis)return;const w=dc.width=stage.clientWidth,h=dc.height=stage.clientHeight;
  for(const [x,y,z] of D){g.fillStyle=`rgba(196,166,255,${.12+z*.45})`;g.beginPath();g.arc(x*w+tx*z*30,(((y-p*.07*(.4+z)-(calm?0:t*.000008*(1+z)))%1+1)%1)*h,.6+z*1.6,0,7);g.fill()}
  requestAnimationFrame(dust)};
 build();read();p=goal;
 let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;build()}read()});
 addEventListener('scroll',read,{passive:true});
 new IntersectionObserver(([e])=>{const was=vis;vis=e.isIntersecting;if(vis&&!was){if(!raf)raf=requestAnimationFrame(draw);requestAnimationFrame(dust)}}).observe(HX);
 window.__helix=()=>p;
}
// ---- polish layer ----
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
// smooth scroll
if(window.Lenis&&!calm){const L=new Lenis({lerp:.11});window.__lenis=L;
 const raf=t=>{L.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"],a[href*=".html#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey)return;
  const u=new URL(a.href,location.href);if(u.pathname!==location.pathname||!u.hash)return;const t=document.getElementById(u.hash.slice(1));if(!t)return;
  e.preventDefault();L.scrollTo(t,{offset:-68,duration:1.3});history.pushState(null,'',u.hash)})}
// headline reveals
if(!calm){const H=$$('[data-split]');
 H.forEach(h=>{const t=h.textContent.trim().split(/\s+/);h.setAttribute('aria-label',t.join(' '));h.innerHTML=t.map((w,i)=>`<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ')});
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.35});
 H.forEach(h=>io.observe(h));setTimeout(()=>H.forEach(h=>h.classList.add('in')),4000)}
// count-up stats
if(!calm){const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,m=el.textContent.match(/^(\d+)(\+?)$/);if(!m)return;
 const to=+m[1],t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/1500);el.textContent=Math.round(to*(1-Math.pow(1-k,3)))+m[2];if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.7});
 $$('.stats b,.gstats b').forEach(el=>io.observe(el))}
// whatsapp button hides over the project spiral (it has its own buttons there)
const hx=$('.helix');if(hx)new IntersectionObserver(([e])=>document.body.classList.toggle('nofab',e.isIntersecting)).observe(hx);
if(fine&&!calm){
 // cursor ring
 const c=document.createElement('div');c.className='cur';c.setAttribute('aria-hidden','true');c.innerHTML='<b><span></span></b>';document.body.append(c);
 const lab=c.querySelector('span');let x=0,y=0,cx=0,cy=0,run=0,hint=null,ht=0;const seen=new WeakMap();
 const tick=()=>{cx+=(x-cx)*.22;cy+=(y-cy)*.22;c.style.transform=`translate3d(${cx}px,${cy}px,0)`;run=Math.hypot(x-cx,y-cy)>.2?requestAnimationFrame(tick):0};
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;x=e.clientX;y=e.clientY;if(!c.classList.contains('on')){cx=x;cy=y;c.classList.add('on')}
  const l=e.target.closest&&e.target.closest('[data-cur]'),k=e.target.closest&&e.target.closest('a,button,summary,label,input,textarea');
  // "Drag"/"View" hint: shown once per section, for ~2s after the pointer first enters it, then never again
  if(l&&!seen.has(l)){seen.set(l,1);hint=l;lab.textContent=l.dataset.cur;clearTimeout(ht);ht=setTimeout(()=>{hint=null;c.dataset.s='';lab.textContent=''},2200)}
  c.dataset.s=hint&&l===hint?'label':k?'link':'';if(!c.dataset.s)lab.textContent='';if(!run)run=requestAnimationFrame(tick)},{passive:true});
 addEventListener('pointerdown',()=>{if(hint){hint=null;clearTimeout(ht);c.dataset.s='';lab.textContent=''}});
 document.documentElement.addEventListener('pointerleave',()=>c.classList.remove('on'));
 // magnetic buttons
 $$('.btn,.ctl,.fab').forEach(b=>{b.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.2}px,${(e.clientY-r.top-r.height/2)*.28}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')});
 // tilt covers
 $$('[data-tilt]').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(900px) rotateY(${px*10}deg) rotateX(${-py*10}deg) scale(1.015)`});el.addEventListener('pointerleave',()=>el.style.transform='')});
}
})();
