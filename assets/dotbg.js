// interactive dot matrix behind the map section and the sections after the projects: dots swell and drift away from the pointer, clicks send a ripple
(()=>{
document.querySelectorAll('canvas.dotbg').forEach(cv=>{const sec=cv.parentElement;
const g=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W,H,GAP,cols,rows,mx=0,my=0,sx=0,sy=0,amp=0,want=0,vis=false,raf=0,waves=[];
const RAD=190;
function size(){const d=Math.min(2,devicePixelRatio||1);W=sec.clientWidth;H=sec.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);GAP=W<700?22:30;cols=Math.ceil(W/GAP)+1;rows=Math.ceil(H/GAP)+1;frame(performance.now())}
function frame(now){
 raf=0;
 sx+=(mx-sx)*.2;sy+=(my-sy)*.2;amp+=(want-amp)*.1;
 waves=waves.filter(w=>now-w.t<1400);
 g.clearRect(0,0,W,H);
 g.fillStyle='rgba(196,166,255,.2)';g.beginPath();
 const hot=[];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const x=i*GAP,y=j*GAP;let f=0,px=0,py=0;
  if(amp>.01){const dx=x-sx,dy=y-sy,d=Math.hypot(dx,dy);if(d<RAD){const k=1-d/RAD,e=k*k*(3-2*k)*amp;f=e;if(d>.1){px=dx/d*e*13;py=dy/d*e*13}}}
  for(const w of waves){const dx=x-w.x,dy=y-w.y,d=Math.hypot(dx,dy),age=(now-w.t)/1400,rr=age*520,b=Math.exp(-Math.pow((d-rr)/46,2))*(1-age);if(b>.02){f=Math.max(f,b);if(d>.1){px+=dx/d*b*9;py+=dy/d*b*9}}}
  if(f<.02)g.rect(x-1,y-1,2,2);else hot.push(x+px,y+py,f)}
 g.fill();
 for(let k=0;k<hot.length;k+=3){const f=hot[k+2];g.fillStyle=`rgba(${196+f*50|0},${166+f*70|0},255,${.2+f*.75})`;g.beginPath();g.arc(hot[k],hot[k+1],1+f*2.4,0,7);g.fill()}
 if(vis&&(amp>.01||want||waves.length))raf=requestAnimationFrame(frame)
}
const kick=()=>{if(!raf&&vis)raf=requestAnimationFrame(frame)};
if(!calm){
 sec.addEventListener('pointermove',e=>{const r=sec.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;if(!want){sx=mx;sy=my}want=1;kick()},{passive:true});
 sec.addEventListener('pointerleave',()=>{want=0;kick()});
 sec.addEventListener('pointerdown',e=>{const r=sec.getBoundingClientRect();waves.push({x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()});if(waves.length>4)waves.shift();kick()});
}
new ResizeObserver(size).observe(sec);
new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(vis)kick()}).observe(sec);
size();
window.__dots=()=>({amp,waves:waves.length});
});})();
