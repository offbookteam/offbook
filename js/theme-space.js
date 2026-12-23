/* Offbook space: parallax 3D starfield, nebula, a lit planet and moon, shooting stars. Click or tap to jump to hyperspace. */
(()=>{
const win=document.querySelector('.window');if(!win)return;
document.documentElement.dataset.theme='dark';
const cv=document.createElement('canvas');cv.id='sp';cv.setAttribute('aria-hidden','true');win.insertBefore(cv,win.firstChild);
const ctx=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,home=!!document.querySelector('.hero');
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a);
let W=0,H=0,dpr=1,pxT=.5,pyT=.5,px=.5,py=.5,boost=0,last=0,T=0,nextShoot=200,neb=null;
const cur={x:0,y:0,R:0},tgt={x:0,y:0,R:0};
const COL=['255,255,255','200,215,255','170,190,255','255,226,170','190,255,240'];
const S=[];for(let i=0;i<460;i++)S.push({x:rnd(-1.6,1.6),y:rnd(-1.6,1.6),z:rnd(.05,1),c:COL[Math.random()<.78?Math.floor(rnd(0,3)):Math.floor(rnd(3,5))],t:rnd(0,TAU)});
const SH=[];
function blob(c,x,y,r,a0){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a0);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
function size(){const b=win.getBoundingClientRect();W=b.width;H=b.height;dpr=Math.min(devicePixelRatio||1,1.5);cv.width=W*dpr;cv.height=H*dpr;
 const m=Math.min(W,H),sm=W<700;
 if(home){tgt.x=W*.5;tgt.y=H+m*(sm?.52:.82)-m*(sm?.3:.25);tgt.R=Math.max(W,H)*(sm?.95:.78)}
 else{tgt.x=W*(sm?.95:.92);tgt.y=H*1.06;tgt.R=m*.38}
 if(!cur.R)Object.assign(cur,tgt);
 neb=document.createElement('canvas');neb.width=W;neb.height=H;const n=neb.getContext('2d');
 blob(n,W*.85,H*.1,m*.9,'rgba(123,108,255,.30)');blob(n,W*.08,H*.85,m*.8,'rgba(45,212,191,.16)');blob(n,W*.55,H*.45,m*.7,'rgba(214,80,200,.10)');blob(n,W*.2,H*.15,m*.5,'rgba(70,110,255,.12)')}
function frame(ts){
 const dt=still?0:Math.min((ts-last)/16.7||1,3);last=ts;T+=dt;
 for(const k of['x','y','R'])cur[k]+=(tgt[k]-cur[k])*.06;
 px+=(pxT-px)*.05;py+=(pyT-py)*.05;boost*=.95;
 const al=home?1:.6,f=Math.min(W,H)*.55,vx=W/2-(px-.5)*60,vy=H*.42-(py-.5)*40;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 ctx.globalAlpha=al;ctx.drawImage(neb,-(px-.5)*30,-(py-.5)*20,W,H);
 const sp=.00022*(1+boost);
 for(const s of S){const z0=s.z;s.z-=sp*dt;s.t+=.03*dt;if(s.z<.04){s.z=1;s.x=rnd(-1.6,1.6);s.y=rnd(-1.6,1.6);continue}
  const X=vx+s.x/s.z*f,Y=vy+s.y/s.z*f;if(X<-40||X>W+40||Y<-40||Y>H+40)continue;
  const d=1-s.z,a=al*Math.min(1,d*2.2)*(.6+.4*Math.sin(s.t));
  if(boost>1.5){const pz=s.z+sp*dt*3,X0=vx+s.x/pz*f,Y0=vy+s.y/pz*f;ctx.strokeStyle=`rgba(${s.c},${a})`;ctx.lineWidth=.6+d*1.4;ctx.beginPath();ctx.moveTo(X0,Y0);ctx.lineTo(X,Y);ctx.stroke()}
  else{ctx.fillStyle=`rgba(${s.c},${a})`;const z=.6+d*1.9;ctx.fillRect(X,Y,z,z)}}
 if(!still){nextShoot-=dt;if(nextShoot<0){nextShoot=rnd(320,620);SH.push({x:rnd(W*.3,W),y:rnd(0,H*.3),l:0})}}
 for(let i=SH.length-1;i>=0;i--){const s=SH[i];s.l+=dt;s.x-=9*dt;s.y+=4.5*dt;const k=1-s.l/55;if(k<=0){SH.splice(i,1);continue}
  const g=ctx.createLinearGradient(s.x,s.y,s.x+90,s.y-45);g.addColorStop(0,`rgba(255,255,255,${.9*k*al})`);g.addColorStop(1,'rgba(255,255,255,0)');
  ctx.strokeStyle=g;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x+90,s.y-45);ctx.stroke()}
 // moon
 if(home){const mr=Math.min(W,H)*.045,mx=W*(.5+.36*Math.cos(T*.0016+2.2)),my=H*(.27-.07*Math.sin(T*.0016+2.2));
  const g=ctx.createRadialGradient(mx-mr*.4,my-mr*.4,mr*.1,mx,my,mr);g.addColorStop(0,'#f4f1ff');g.addColorStop(.6,'#8f92c4');g.addColorStop(1,'#1c2150');
  ctx.globalAlpha=1;ctx.fillStyle=g;ctx.beginPath();ctx.arc(mx,my,mr,0,TAU);ctx.fill()}
 // planet
 const R=cur.R,cx=cur.x-(px-.5)*24,cy=cur.y;ctx.globalAlpha=al;
 const halo=ctx.createRadialGradient(cx,cy,R*.98,cx,cy,R*1.12);halo.addColorStop(0,'rgba(130,170,255,.5)');halo.addColorStop(1,'rgba(130,170,255,0)');
 ctx.fillStyle=halo;ctx.beginPath();ctx.arc(cx,cy,R*1.12,0,TAU);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,TAU);ctx.clip();
 const pg=ctx.createRadialGradient(cx-R*.25,cy-R*.9,R*.05,cx,cy,R);pg.addColorStop(0,'#6f86ff');pg.addColorStop(.25,'#32419f');pg.addColorStop(.6,'#121a55');pg.addColorStop(1,'#04061a');
 ctx.fillStyle=pg;ctx.fillRect(cx-R,cy-R,R*2,R*2);
 ctx.lineWidth=R*.018;for(let i=0;i<7;i++){ctx.strokeStyle=i%2?'rgba(255,255,255,.07)':'rgba(20,184,166,.10)';ctx.beginPath();ctx.arc(cx+Math.sin(T*.004+i)*R*.03,cy+R*(.06+i*.07),R*(1-.03*i),Math.PI*1.1,Math.PI*1.9);ctx.stroke()}
 ctx.restore();
 ctx.shadowBlur=30;ctx.shadowColor='rgba(140,180,255,.9)';ctx.strokeStyle='rgba(190,210,255,.85)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,R,Math.PI*1.12,Math.PI*1.88);ctx.stroke();ctx.shadowBlur=0;
 ctx.globalAlpha=1;
 if(!still)requestAnimationFrame(frame)}
size();
new ResizeObserver(()=>{size();if(still)frame(0)}).observe(win);
win.addEventListener('pointermove',e=>{const b=win.getBoundingClientRect();pxT=(e.clientX-b.left)/b.width;pyT=(e.clientY-b.top)/b.height});
win.addEventListener('pointerdown',()=>{boost=60});
requestAnimationFrame(frame);
})();
