(()=>{
const cv=document.getElementById('globe');if(!cv)return;
const box=cv.parentElement,ctx=cv.getContext('2d'),D=Math.PI/180;
const L=window.MANZIO_LOCATIONS,land=window.MANZIO_LAND;
const vec=(lat,lng)=>{lat*=D;lng*=D;return[Math.cos(lat)*Math.sin(lng),Math.sin(lat),Math.cos(lat)*Math.cos(lng)]};
const dots=[];for(let i=0;i<land.length;i+=2)dots.push(vec(land[i],land[i+1]));
const pins=[{...L.company,home:true},...L.clients].map(p=>({...p,v:vec(p.lat,p.lng)}));
const home=pins[0].v;
const arcs=pins.slice(1).map(p=>{const b=p.v,dot=Math.min(1,home[0]*b[0]+home[1]*b[1]+home[2]*b[2]),o=Math.acos(dot),s=Math.sin(o),pts=[];
 for(let i=0;i<=48;i++){const t=i/48,x=s<1e-6?1-t:Math.sin((1-t)*o)/s,y=s<1e-6?t:Math.sin(t*o)/s,h=1+Math.sin(Math.PI*t)*Math.min(.32,o*.2+.015);
  pts.push([0,1,2].map(k=>(x*home[k]+y*b[k])*h));}return{p,pts}});
let yaw=-72*D,pitch=18*D,zoom=1,target=null,sel=null,W,H,R,idle=0,vis=false,raf=0,engaged=false;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SPIN=5.5*D,HOME=18*D;let vel=calm?0:SPIN,pvel=0,lastT=0,dragV=0,dragP=0,lastMove=0,v0=0;
function rot(v){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const x=v[0]*cy+v[2]*sy,z=-v[0]*sy+v[2]*cy;return[x,v[1]*cp-z*sp,v[1]*sp+z*cp]}
function size(){const d=Math.min(2,devicePixelRatio||1);W=box.clientWidth;H=box.clientHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
let lastCur=null,popAt=0;
function draw(now){
 raf=vis?requestAnimationFrame(draw):0;
 const dt=Math.min(.05,Math.max(0,(now-lastT)/1000));lastT=now;
 if(target){let dy=target.yaw-yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const k=1-Math.exp(-dt*5);yaw+=dy*k;pitch+=(target.pitch-pitch)*k;vel=pvel=0;if(Math.abs(dy)<.002)target=null}
 else if(!ptr.size){
  // earth-like: constant base spin; after a fling the speed eases back to it, never stops dead
  const base=(calm||sel)?0:SPIN;vel+=(base-vel)*(1-Math.exp(-dt/(Math.abs(vel)>SPIN*1.5?1.4:1.1)));
  yaw+=vel*dt;
  pvel*=Math.exp(-dt/.7);pitch=Math.max(-1.3,Math.min(1.3,pitch+pvel*dt));
  if(!sel&&!calm&&now-idle>2200&&Math.abs(pvel)<.02)pitch+=(HOME-pitch)*(1-Math.exp(-dt/2.4));
 }
 R=Math.min(W,H)*(W<600?.45:.41)*zoom;const cx=W/2,cy=H/2;
 ctx.clearRect(0,0,W,H);
 // glass body: clear in the middle, light gathers at the rim
 let g=ctx.createRadialGradient(cx,cy,0,cx,cy,R);
 g.addColorStop(0,'rgba(124,58,237,0)');g.addColorStop(.72,'rgba(124,58,237,0)');g.addColorStop(.93,'rgba(124,58,237,.06)');g.addColorStop(1,'rgba(176,132,255,.26)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
 g=ctx.createRadialGradient(cx,cy,0,cx,cy,R*1.28);
 g.addColorStop(0,'rgba(139,92,246,0)');g.addColorStop(.77,'rgba(139,92,246,0)');g.addColorStop(.78,'rgba(139,92,246,.26)');g.addColorStop(1,'rgba(139,92,246,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R*1.28,0,7);ctx.fill();
 ctx.strokeStyle='rgba(215,195,255,.45)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();
 // land dots: far side faint (you see through the globe), near side bright
 const ds=Math.max(1.4,R*.0074),front=[];
 ctx.fillStyle='rgba(205,185,255,.2)';ctx.beginPath();
 for(const v of dots){const r=rot(v);if(r[2]<0)ctx.rect(cx+r[0]*R-ds*.4,cy-r[1]*R-ds*.4,ds*.8,ds*.8);else front.push(r)}
 ctx.fill();
 for(const r of front){ctx.fillStyle=`rgba(${225+r[2]*30|0},${212+r[2]*43|0},255,${.28+r[2]*.7})`;ctx.fillRect(cx+r[0]*R-ds/2,cy-r[1]*R-ds/2,ds,ds)}
 // dotted arcs: near side bright, far side faint
 ctx.lineCap='round';ctx.setLineDash([1.5,6]);ctx.lineDashOffset=calm?0:-now/55;
 const near=q=>q[2]>=0||q[0]*q[0]+q[1]*q[1]>1;
 for(const a of arcs){const on=sel===a.p,pts=a.pts.map(rot);
  for(const nearPass of [false,true]){
   ctx.strokeStyle=nearPass?(on?'#fff':'rgba(232,218,255,.8)'):'rgba(200,170,255,.16)';ctx.lineWidth=nearPass?(on?2.4:1.6):1.2;ctx.beginPath();let pen=false;
   for(const q of pts){const isNear=q[2]>=0;if(isNear!==nearPass&&!(nearPass&&near(q)&&q[2]<0)){pen=false;continue}
    const x=cx+q[0]*R,y=cy-q[1]*R;pen?ctx.lineTo(x,y):ctx.moveTo(x,y);pen=true}
   ctx.stroke()}}
 ctx.setLineDash([]);
 // pins: small dots; far-side ones just a faint glint
 const cur=sel||pins[0];
 for(const p of pins){const r=rot(p.v);p.on=r[2]>.02;p.x=cx+r[0]*R;p.y=cy-r[1]*R;
  if(!p.on){ctx.fillStyle='rgba(200,170,255,.22)';ctx.beginPath();ctx.arc(p.x,p.y,2,0,7);ctx.fill();continue}
  if(p===cur)continue;
  const rad=p.home?5.5:3.6;
  if(p.home){const k=calm?.5:(now/1400)%1;ctx.strokeStyle=`rgba(255,255,255,${.7*(1-k)})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(p.x,p.y,rad+k*16,0,7);ctx.stroke()}
  ctx.beginPath();ctx.arc(p.x,p.y,rad,0,7);ctx.fillStyle=p.home?'#fff':p.sample?'rgba(20,9,40,.9)':'#D9C4FF';ctx.fill();ctx.strokeStyle=p.home?'#A78BFA':'rgba(232,218,255,.9)';ctx.lineWidth=1.6;ctx.stroke()}
 // the chosen place gets a map pin and a label
 if(cur.on){
  if(cur!==lastCur){lastCur=cur;popAt=now}
  const k=calm?1:Math.min(1,(now-popAt)/420),e=1-Math.pow(1-k,3)*(1+(1-k)*1.6),drop=(1-Math.min(1,e))*-22,x=cur.x,y=cur.y,hh=26,r2=10.5;
  const pk=calm?.5:((now-popAt)/1500)%1;
  ctx.strokeStyle=`rgba(255,255,255,${.65*(1-pk)})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(x,y,5+pk*20,2+pk*8,0,0,7);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.ellipse(x,y,3,1.3,0,0,7);ctx.fill();
  ctx.save();ctx.globalAlpha=k;ctx.translate(0,drop);
  const pg=ctx.createLinearGradient(0,y-hh-r2,0,y);pg.addColorStop(0,'#C4A6FF');pg.addColorStop(1,'#6D28D9');
  ctx.shadowColor='rgba(139,92,246,.9)';ctx.shadowBlur=16;
  ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-4,y-9,x-r2,y-hh+7,x-r2,y-hh);ctx.arc(x,y-hh,r2,Math.PI,0);ctx.bezierCurveTo(x+r2,y-hh+7,x+4,y-9,x,y);ctx.closePath();
  ctx.fillStyle=pg;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=1.4;ctx.stroke();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y-hh,3.8,0,7);ctx.fill();
  const txt=cur.home?'Manzio HQ':cur.name;ctx.font='600 12.5px Bricolage,system-ui';
  const tw=ctx.measureText(txt).width,w=tw+34,lx=Math.max(4,Math.min(W-w-4,x-w/2)),ly=Math.max(4,y-hh-r2-42);
  ctx.fillStyle='rgba(14,7,25,.82)';ctx.strokeStyle='rgba(196,166,255,.4)';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect?ctx.roundRect(lx,ly,w,26,13):ctx.rect(lx,ly,w,26);ctx.fill();ctx.stroke();
  ctx.fillStyle='#C4A6FF';ctx.beginPath();ctx.arc(lx+13,ly+13,3.2,0,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.textBaseline='middle';ctx.fillText(txt,lx+23,ly+13.5);
  ctx.restore();cur.hit=[x,y-hh+drop]}
}
const info=document.getElementById('pin-info'),chips=[...document.querySelectorAll('[data-pin]')];
function pick(p,fly){sel=p;idle=performance.now();
 info.querySelector('b').textContent=p?p.name:'Manzio Creative Studio';
 info.querySelector('span').textContent=p?p.place+(p.sample?' (Sample location)':''):'Kerala, India. Select a pin or a client.';
 chips.forEach(c=>c.setAttribute('aria-pressed',p&&pins[+c.dataset.pin]===p));
 if(p&&fly)target={yaw:-p.lng*D,pitch:p.lat*D};}
chips.forEach(c=>c.addEventListener('click',()=>{const p=pins[+c.dataset.pin];pick(sel===p?null:p,true)}));
const ptr=new Map();let moved=0,pd=0,pinched=false;
const Z=f=>{zoom=Math.max(.7,Math.min(2.6,zoom*f));idle=performance.now()};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);if(!ptr.size){v0=vel;dragV=dragP=0;pinched=false}ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=0;target=null;engaged=true;pd=0;lastMove=performance.now()});
cv.addEventListener('pointermove',e=>{const o=ptr.get(e.pointerId);if(!o)return;
 const n=[e.clientX,e.clientY];ptr.set(e.pointerId,n);
 if(ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)Z(d/pd);pd=d;moved=99;pinched=true;dragV=dragP=0;return}
 const dx=n[0]-o[0],dy=n[1]-o[1];moved+=Math.abs(dx)+Math.abs(dy);const ay=dx*.006/zoom,ap=dy*.006/zoom,t=performance.now(),dtm=Math.max(4,t-lastMove);lastMove=t;
 yaw+=ay;pitch=Math.max(-1.3,Math.min(1.3,pitch+ap));dragV=dragV*.6+(ay/dtm*1000)*.4;dragP=dragP*.6+(ap/dtm*1000)*.4;idle=t});
const up=e=>{if(e.type==='pointerup'&&moved<6){const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  let best=null,bd=22;for(const p of pins){if(!p.on)continue;let d=Math.hypot(p.x-x,p.y-y);if(p.hit&&p===(sel||pins[0]))d=Math.min(d,Math.hypot(p.hit[0]-x,p.hit[1]-y));if(d<bd){bd=d;best=p}}pick(best,false)}
 ptr.delete(e.pointerId);pd=0;idle=performance.now();
 if(!ptr.size){
  if(moved<6)vel=v0;
  else if(!pinched&&!calm){const held=performance.now()-lastMove>90,cl=(v,m)=>Math.max(-m,Math.min(m,v));vel=held?0:cl(dragV*.8,5);pvel=held?0:cl(dragP*.8,3)}
  dragV=dragP=0}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
// wheel zooms only after the globe has been clicked, so it never traps page scrolling
cv.addEventListener('wheel',e=>{if(!engaged&&!e.ctrlKey)return;e.preventDefault();Z(Math.exp(-e.deltaY*.0012))},{passive:false});
box.addEventListener('pointerleave',()=>engaged=false);
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(k){e.preventDefault();target=null;yaw+=k[0];pitch+=k[1];idle=performance.now()}else if(e.key==='+'||e.key==='=')Z(1.2);else if(e.key==='-')Z(1/1.2)});
document.getElementById('zin').onclick=()=>Z(1.25);
document.getElementById('zout').onclick=()=>Z(.8);
document.getElementById('zreset').onclick=()=>{zoom=1;pick(null);target={yaw:-72*D,pitch:18*D}};
new ResizeObserver(size).observe(box);size();
new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(draw)}).observe(box);
window.__globe=()=>({yaw,pitch,zoom,vel,sel:sel&&sel.name});
})();
