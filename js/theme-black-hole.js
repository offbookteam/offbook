/* Offbook black hole: a live, lensed starfield and accretion disk behind every page. */
(()=>{
const win=document.querySelector('.window');if(!win)return;
document.documentElement.dataset.theme='dark';
const cv=document.createElement('canvas');cv.id='bh';cv.setAttribute('aria-hidden','true');win.insertBefore(cv,win.firstChild);
const ctx=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,home=!!document.querySelector('.hero');
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),K=.2;
let W=0,H=0,dpr=1,pxT=.5,pyT=.5,px=.5,py=.5,boost=0,last=0;
const cur={x:0,y:0,R:0,k:home?1:.55},tgt={x:0,y:0,R:0};
const pal=[];for(let i=0;i<48;i++){const t=i/47;pal.push(`hsl(${14+t*32},${100-t*32}%,${40+t*54}%)`)}
const D=[];for(let i=0;i<1600;i++){const u=Math.random(),r=1.25+u*u*2.35;D.push({r,a:rnd(0,TAU),s:rnd(.7,1.5),c:Math.max(0,Math.min(47,Math.floor((1-(r-1.25)/2.35)*47+rnd(-4,4))))})}
const S=[];for(let i=0;i<260;i++)S.push({r:rnd(2.2,18),a:rnd(0,TAU),s:rnd(.5,1.4),t:rnd(0,TAU)});
function size(){const b=win.getBoundingClientRect();W=b.width;H=b.height;dpr=Math.min(devicePixelRatio||1,1.5);cv.width=W*dpr;cv.height=H*dpr;
 const m=Math.min(W,H),sm=W<700;
 if(home){tgt.x=W*.5;tgt.y=H*(sm?.3:.36);tgt.R=m*(sm?.2:.15)}else{tgt.x=W*(sm?.8:.84);tgt.y=H*.2;tgt.R=m*.075}
 if(!cur.R)Object.assign(cur,{x:tgt.x,y:tgt.y,R:tgt.R})}
function frame(ts){
 const dt=still?0:Math.min((ts-last)/16.7||1,3);last=ts;
 for(const k of['x','y','R'])cur[k]+=(tgt[k]-cur[k])*.06;
 px+=(pxT-px)*.05;py+=(pyT-py)*.05;boost*=.97;
 const cx=cur.x-(px-.5)*18,cy=cur.y-(py-.5)*10,R=cur.R,al=cur.k,u=Math.max(.7,Math.min(1.4,R/100)),sp=1+boost;
 const P=(ra,a)=>[cx+ra*R*Math.cos(a),cy+ra*R*Math.sin(a)];
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 const g=ctx.createRadialGradient(cx,cy,R,cx,cy,R*5.5);g.addColorStop(0,'rgba(255,150,60,.30)');g.addColorStop(.35,'rgba(255,90,20,.09)');g.addColorStop(1,'rgba(255,90,20,0)');
 ctx.globalAlpha=al;ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#ffeedd';
 for(const s of S){s.a+=.02/Math.pow(s.r,1.2)*dt*sp;s.r-=.0007*dt*(3/s.r)*sp;s.t+=.02*dt;
  if(s.r<1.1){s.r=rnd(12,18);s.a=rnd(0,TAU)}
  const ra=s.r+.6/s.r,dd=.01+.15/(s.r*s.r),a0=P(ra,s.a-dd),a1=P(ra,s.a);
  ctx.globalAlpha=al*Math.min(1,(s.r-1.1)*2)*(.45+.35*Math.sin(s.t));ctx.lineWidth=.7*s.s;
  ctx.beginPath();ctx.moveTo(a0[0],a0[1]);ctx.lineTo(a1[0],a1[1]);ctx.stroke()}
 const disk=back=>{for(const d of D){d.a=(d.a+.016*dt*sp/Math.pow(d.r,1.5))%TAU;const sn=Math.sin(d.a),cs=Math.cos(d.a);
  if((sn<0)!==back)continue;
  const dop=1+.6*cs,sz=(.9+d.s*.6)*u,x=cx+d.r*R*cs;ctx.fillStyle=pal[d.c];
  ctx.globalAlpha=al*Math.min(1,.5*dop*d.s)*(back?.55:1);ctx.fillRect(x,cy+d.r*R*sn*K,sz,sz);
  if(back){const ra=1.12+(d.r-1.25)*.38,rb=1.05+(d.r-1.25)*.1;
   ctx.globalAlpha=al*Math.min(1,.5*dop*d.s);ctx.fillRect(cx+ra*R*cs,cy+ra*R*sn,sz,sz);
   ctx.globalAlpha=al*Math.min(1,.28*dop*d.s);ctx.fillRect(cx+rb*R*cs,cy-rb*R*sn,sz,sz)}}};
 disk(true);
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.beginPath();ctx.arc(cx,cy,R,0,TAU);ctx.fill();
 ctx.globalAlpha=al;ctx.shadowBlur=26;ctx.shadowColor='rgba(255,170,80,.9)';ctx.strokeStyle='rgba(255,238,210,.9)';ctx.lineWidth=2;
 ctx.beginPath();ctx.arc(cx,cy,R*1.015,0,TAU);ctx.stroke();ctx.shadowBlur=0;
 ctx.globalCompositeOperation='lighter';disk(false);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 if(!still)requestAnimationFrame(frame)}
size();
new ResizeObserver(()=>{size();if(still)frame(0)}).observe(win);
win.addEventListener('pointermove',e=>{const b=win.getBoundingClientRect();pxT=(e.clientX-b.left)/b.width;pyT=(e.clientY-b.top)/b.height});
win.addEventListener('pointerdown',()=>{boost=4});
requestAnimationFrame(frame);
})();
