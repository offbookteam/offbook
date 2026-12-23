/* Offbook logged-in pages: skills picker, dashboard and the per-skill pages. */
const user=Auth.user(),app=$('app'),dn=()=>(Store.get('ob_name')||user).split(' ')[0].replace(/^./,c=>c.toUpperCase());
if(!user){location.replace(R+'login.html?next='+encodeURIComponent((R?'skill/':'')+location.pathname.split('/').pop()+location.search))}
else{
const kind=b.dataset.page;
const nav=()=>`<div class="apn"><a href="${R}dashboard.html">📊 Dashboard</a><a href="${R}skills.html">➕ Skill</a><button data-out="1">Log out</button><span class="u">${dn()}</span></div>`;
function nextOf(){for(const id of H)for(const n of NX[id]){const s=K(n);if(s&&has(s,G)&&!H.includes(n))return[s,K(id)]}return[SK.find(s=>has(s,G)&&!H.includes(s[0])),null]}
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// ---------- activity tracking: streak, weekly goal, feed, badges ----------
const day=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},
 ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return day(d)},
 wk0=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d},   // this week's Monday
 weekDone=()=>X.log.filter(e=>e.k==='done'&&e.t>=wk0().getTime()).length,
 rel=t=>{const m=Math.floor((Date.now()-t)/6e4);if(m<1)return'just now';if(m<60)return m+'m ago';const h=Math.floor(m/60);if(h<24)return h+'h ago';const d=Math.floor(h/24);return d===1?'yesterday':d+'d ago'};
function streaks(){const st=new Set(X.days);let cur=0,i=st.has(ago(0))?0:1;while(st.has(ago(i))){cur++;i++}
 let best=0,run=0,prev=null;for(const k of [...st].sort()){const t=new Date(k+'T00:00:00');run=prev&&Math.round((t-prev)/864e5)===1?run+1:1;prev=t;best=Math.max(best,run)}
 return{cur,best}}
// record an action: marks today as active and (optionally) adds it to the activity feed
function act(k,o){const d=day();if(!X.days.includes(d))X.days=[...X.days,d].slice(-400);
 if(o){const l=X.log[0];if(!(l&&l.k===k&&l.key===o.key))X.log=[Object.assign({t:Date.now(),k},o),...X.log].slice(0,200)}}
// [id, emoji, name, how to earn it, test]
const BD=[['first','🌱','First Step','Complete your first item',()=>Object.keys(X.done).length>0],
 ['explorer','🧭','Explorer','Start 5 different skills',()=>X.started.length>=5],
 ['notes','📝','Note Taker','Write a note on a skill',()=>Object.values(X.notes).some(v=>v.trim())],
 ['s3','🔥','3-Day Streak','Learn 3 days in a row',()=>streaks().best>=3],
 ['s7','⚡','7-Day Streak','Learn 7 days in a row',()=>streaks().best>=7],
 ['goal','🎯','Goal Getter','Hit your weekly goal',()=>weekDone()>=X.goal],
 ['master','🏆','Skill Master','Reach 100% in a skill',()=>Object.values(P).some(v=>v>=100)]];
function checkBadges(){BD.forEach(b=>{if(!X.b[b[0]]&&b[4]()){X.b[b[0]]=Date.now();X.pend.push(b[2])}})}
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent='🏅 Badge unlocked: '+t;document.body.appendChild(e);setTimeout(()=>e.remove(),3400)}
function showPend(){const p=X.pend;if(!p.length)return;X.pend=[];save();p.forEach((t,i)=>setTimeout(()=>toast(t),i*700))}
// progress of a skill = completed items / all items (each grade level + every lecture + every activity)
const ik=(sl,t,c)=>sl+':'+(t?'l':'a')+':'+(c.id||c.title);
function units(s){const u=[];if(s[4])u.push(s[0]+':v:6-8');if(s[5])u.push(s[0]+':v:9-12');(LECTURES[s[0]]||[]).forEach(c=>u.push(ik(s[0],1,c)));(ACTIVITIES[s[0]]||[]).forEach(c=>u.push(ik(s[0],0,c)));return u}
function recalc(sl){const u=units(K(sl));P[sl]=u.length?Math.round(u.filter(k=>X.done[k]).length/u.length*100):0}
let q='',fl='all',rc=false,li=null;   // search text, status filter, reset-confirm flag, current lecture index
const stat=s=>P[s[0]]==null?'new':P[s[0]]>=100?'done':'prog';
const vLearn=()=>{const all=SK.filter(s=>has(s,G)),n=k=>all.filter(s=>stat(s)===k).length,
 ch=[['all','All',all.length],['prog','In progress',n('prog')],['new','Not started',n('new')],['done','Completed',n('done')]];
 return `<h2 class="big">What are you learning, <span>${dn()}</span>?</h2><div class="seg">${['6-8','9-12'].map(g=>`<button data-g="${g}" class="${g===G?'on':''}">Grades ${g.replace('-','–')} · ${cnt(g)}</button>`).join('')}</div>
 <div class="tools"><input id="q" class="srch" type="search" placeholder="Search skills…" value="${esc(q)}" aria-label="Search skills" autocomplete="off"><div class="seg">${ch.map(([k,l,c])=>`<button data-f="${k}" class="${k===fl?'on':''}">${l} · ${c}</button>`).join('')}</div></div>
 <div class="cards">${all.map(s=>`<button class="card" style="--h:${s[3]}" data-pick="${s[0]}" data-st="${stat(s)}" data-q="${esc((s[1]+' '+lvl(s)).toLowerCase())}"><span class="em">${s[2]}</span>${P[s[0]]!=null?`<span class="tg">${P[s[0]]}%</span>`:''}<b>${s[1]}</b>${has(s,G)}</button>`).join('')}</div><p class="sub" id="nm" hidden>No skills match your search.</p>`};
function applyFilter(){let n=0;const t=q.toLowerCase().trim();app.querySelectorAll('.cards .card').forEach(c=>{const ok=(fl==='all'||c.dataset.st===fl)&&(!t||c.dataset.q.includes(t));c.hidden=!ok;if(ok)n++});const e=$('nm');if(e)e.hidden=n>0}
// Web (radar) chart: progress % of the last 5 skills, drawn as inline SVG (no libraries).
function vWeb(r){
 if(r.length<3)return `<div class="wb"><h3>Skill web</h3><p class="sub">Start at least 3 skills to see your web chart.</p></div>`;
 const n=r.length,CX=300,CY=215,RAD=140,rings=[25,50,75,100],
  pt=(i,v,o=0)=>{const a=-Math.PI/2+i*2*Math.PI/n,d=RAD*v/100+o;return[CX+Math.cos(a)*d,CY+Math.sin(a)*d,Math.cos(a),Math.sin(a)]},
  pl=a=>a.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' '),
  nm=s=>s[1].length>15?s[1].slice(0,14)+'…':s[1];
 const grid=rings.map((v,j)=>`<polygon class="wr${j===3?' out':''}" points="${pl(r.map((_,i)=>pt(i,v)))}"/>`).join(''),
  axes=r.map((_,i)=>{const q=pt(i,100);return `<line class="wa" x1="${CX}" y1="${CY}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"/>`}).join(''),
  ticks=rings.map(v=>`<text class="wt" x="${CX+5}" y="${(CY-RAD*v/100-3).toFixed(1)}">${v}%</text>`).join(''),
  vals=r.map((s,i)=>pt(i,P[s[0]]||0)),
  dots=r.map((s,i)=>`<circle class="wd" cx="${vals[i][0].toFixed(1)}" cy="${vals[i][1].toFixed(1)}" r="6" style="fill:hsl(${s[3]} 80% 55%)"><title>${s[1]}: ${P[s[0]]||0}%</title></circle>`).join(''),
  labels=r.map((s,i)=>{const q=pt(i,100,22),cx=q[2],sy=q[3],an=cx>.7?'start':cx<-.7?'end':'middle',
   y0=sy<-.4?q[1]-40:sy>.4?q[1]+14:q[1]-14;
   return `<g class="wl" text-anchor="${an}"><text x="${q[0].toFixed(1)}" y="${y0.toFixed(1)}" font-size="20">${s[2]}</text><text class="wn" x="${q[0].toFixed(1)}" y="${(y0+18).toFixed(1)}">${nm(s)}</text><text class="wv" x="${q[0].toFixed(1)}" y="${(y0+34).toFixed(1)}">${P[s[0]]||0}%</text><title>${s[1]}</title></g>`}).join('');
 return `<div class="wb"><h3>Skill web</h3><p class="sub">Your progress across your last ${n} skills</p><svg class="web" viewBox="0 0 600 420" role="img" aria-label="Radar chart of progress in your last ${n} skills">${grid}${axes}${ticks}<g class="wg"><polygon class="wp" points="${pl(vals)}"/>${dots}</g>${labels}</svg></div>`}
function vStreak(){const{cur,best}=streaks(),m=wk0(),dys=new Set(X.days),td=day();
 const strip=['M','T','W','T','F','S','S'].map((l,i)=>{const d=new Date(m);d.setDate(d.getDate()+i);const k=day(d),on=dys.has(k);return `<span class="${on?'on':''} ${k===td?'td':''}"><i>${on?'🔥':''}</i>${l}</span>`}).join('');
 return `<div class="dc"><h3>Daily streak</h3><div class="sn"><em>🔥</em><b>${cur}</b><span>day${cur===1?'':'s'}</span></div><p class="sub">${dys.has(td)?'You’ve learned today — nice!':cur?'Learn something today to keep it going.':'Learn something today to start a streak.'} Best: ${best}</p><div class="wk">${strip}</div></div>`}
function vGoal(){const d=weekDone(),g=X.goal,p=Math.min(100,Math.round(d/g*100));
 return `<div class="dc"><h3>Weekly goal</h3><div class="gh"><b>${d}</b> / ${g} items completed this week</div><div class="bar" style="--p:${p}"><i></i></div>${d>=g?'<p class="ok">🎯 Goal reached — great work!</p>':`<p class="sub">${g-d} more to go this week.</p>`}<div class="gc"><span>Weekly goal</span><button data-goal="-1" aria-label="Lower weekly goal"${g<=1?' disabled':''}>−</button><b>${g}</b><button data-goal="1" aria-label="Raise weekly goal"${g>=20?' disabled':''}>+</button></div></div>`}
function vFeed(){const fx=e=>{const s=K(e.s),a=e.k==='done'?'Completed':e.k==='start'?'Started':e.key&&e.key.includes(':a:')?'Practiced':'Watched';
  return `<li><span>${s?s[2]:'📘'}</span><div>${a} <b>${esc(e.n)}</b><small>${s&&e.k!=='start'?esc(s[1])+' · ':''}${rel(e.t)}</small></div></li>`};
 return `<div class="dc"><h3>Recent activity</h3>${X.log.length?`<ul class="fl">${X.log.slice(0,8).map(fx).join('')}</ul>`:'<p class="sub">Nothing yet — start a skill or complete an item and it will show up here.</p>'}</div>`}
function vBadges(){return `<div class="dc"><h3>Badges <small>${BD.filter(b=>X.b[b[0]]).length}/${BD.length}</small></h3><div class="bgs">${BD.map(([id,em,nm,hint])=>{const on=X.b[id];return `<div class="bd${on?' on':''}"><span>${on?em:'🔒'}</span><b>${nm}</b><small>${hint}</small></div>`}).join('')}</div></div>`}
function vDash(){const r=H.slice(0,5).map(K),avg=r.length?Math.round(r.reduce((a,s)=>a+(P[s[0]]||0),0)/r.length):0,done=Object.values(P).filter(v=>v>=100).length,[n,f]=nextOf();
 return `<div class="hb"><h2>Hey ${dn()}, keep going! 🚀</h2><div class="st"><div><b>${H.length}</b><span>Started</span></div><div><b>${avg}%</b><span>Average</span></div><div><b>${done}</b><span>Done</span></div></div></div>
 <div class="two">${vStreak()}${vGoal()}</div>
 <h3 class="h3">Last 5 skills</h3><div class="rows">${r.map(s=>`<a class="card" style="--h:${s[3]}" href="${R}skill/${s[0]}.html"><span class="em">${s[2]}</span><div class="rg" style="--p:${P[s[0]]||0}"><i>${P[s[0]]||0}%</i></div><b>${s[1]}</b>${lvl(s)}</a>`).join('')}</div>
 ${vWeb(r)}
 <div class="two">${vFeed()}${vBadges()}</div>
 <h3 class="h3">Up next</h3>${n?`<div class="nx" style="--h:${n[3]}"><span class="em">${n[2]}</span><div><small>RECOMMENDED</small><h3>${n[1]}</h3><p>${f?`After ${f[1]}. `:''}${lvl(n)}</p></div><button class="btn" data-pick="${n[0]}">Start →</button></div>`:'<p class="sub">You’ve started every skill!</p>'}`}
function vSkill(s){const sl=s[0],p=P[sl]||0,nl=(LECTURES[sl]||[]).length,na=(ACTIVITIES[sl]||[]).length;
 const lv=[['6-8',4],['9-12',5]].filter(([g,k])=>s[k]).map(([g,k])=>{const key=sl+':v:'+g,d=X.done[key];return `<li class="lv"><button class="lvb${g===G?' cur':''}${d?' dn':''}" data-mark="${key}" data-n="${esc(s[k])}" aria-pressed="${!!d}"><i class="cb">${d?'✓':''}</i><span><b>Grades ${g.replace('-','–')}</b> · ${s[k]}</span></button></li>`}).join('');
 const rs=rc?`<div class="rst"><span>Reset progress for ${s[1]}? Your notes are kept.</span><button class="rb dg" data-rs="yes">Yes, reset</button><button class="rb" data-rs="no">Cancel</button></div>`:`<div class="rst"><button class="rb" data-rs="ask">↺ Reset progress</button></div>`;
 return `<div class="sp"><span class="em">${s[2]}</span><h2 class="big">${s[1]}</h2><p class="sub">Tick each level as you complete it.</p><ul class="stp">${lv}</ul><div class="bar" style="--p:${p}"><i></i></div><small>${p}%</small><div class="duo"><a class="pt" href="${R}tutorials.html?skill=${sl}"><span>▶️</span><b>Tutorials</b><small>${nl} lectures</small></a><a class="pt" href="${R}activities.html?skill=${sl}"><span>🧩</span><b>Activities</b><small>${na} activities</small></a></div>${rs}</div>`}
function vMedia(s,t){const sl=s[0],L=(t?LECTURES:ACTIVITIES)[sl]||[],p=P[sl]||0;
 if(li==null)li=Math.min(Math.max(+X.last[sl+(t?':t':':a')]||0,0),Math.max(L.length-1,0));   // reopen where you left off
 const c=L[li],dk=c?ik(sl,t,c):'',dn_=!!X.done[dk],
 w=c?(t?(c.yt?`<iframe src="https://www.youtube-nocookie.com/embed/${esc(c.yt)}" allowfullscreen></iframe>`:`<video controls src="${esc(c.src)}"></video>`):`<iframe src="${esc(c.src)}" title="${esc(c.title)}"></iframe>`):`<div class="empty"><i>${t?'▶':'🧩'}</i><b>${t?'No tutorials available':'No activities embedded'}</b></div>`;
 return `<button class="bk" data-back="${sl}">← ${s[1]}</button><h2 class="big">${s[2]} ${t?'Tutorials':'Activities'}</h2><div class="pb"><div class="bar" style="--p:${p}"><i></i></div><small>${p}% of ${s[1]} complete</small></div><div class="pl"><div><div class="vw ${t?'':'act'}">${w}</div>${c?`<div class="mh"><h3 class="lt">${esc(c.title)}</h3><button class="mc${dn_?' on':''}" data-mark="${esc(dk)}" data-n="${esc(c.title)}" aria-pressed="${dn_}">${dn_?'✓ Completed':'Mark as complete'}</button></div>`:''}${L.length?`<div class="pn"><button data-nav="-1"${li<1?' disabled':''}>‹ Previous</button><span>${li+1} of ${L.length}</span><button data-nav="1"${li>=L.length-1?' disabled':''}>Next ›</button></div>`:''}<div class="nt"><label for="nt">📝 My notes <small>for ${s[1]}</small></label><textarea id="nt" data-note="${sl}" placeholder="Jot down what you’re learning…">\n${esc(X.notes[sl]||'')}</textarea><small class="ns" id="ns"></small></div></div><aside class="side"><h3>${t?'Lectures':'Activities'}</h3>${L.length?L.map((l,j)=>{const d=X.done[ik(sl,t,l)];return `<button class="it ${j===li?'on':''} ${d?'dn':''}" data-i="${j}"><i>${d?'✓':j+1}</i>${esc(l.title)}</button>`}).join(''):`<p class="none">${t?'No lectures yet':'No activities yet'}</p>`}</aside></div>`}
const cur=K(b.dataset.skill||new URLSearchParams(location.search).get('skill'));
if(kind!=='skills'&&kind!=='dashboard'&&!cur)location.replace(R+'skills.html');
else{
if(cur){app.style.setProperty('--h',cur[3]);app.classList.add('min')}
function render(){const st=app.scrollTop;app.innerHTML=nav()+(kind==='skills'?vLearn():kind==='dashboard'?vDash():kind==='skill'?vSkill(cur):vMedia(cur,kind==='tutorials'));
 if(kind==='skills')applyFilter();
 if(kind==='tutorials'||kind==='activities')document.title=cur[1]+' · '+(kind==='tutorials'?'Tutorials':'Activities')+' · Offbook';
 app.scrollTop=st}
const commit=()=>{checkBadges();save();render();showPend()};
function toggle(key,label){const sl=key.split(':')[0];
 if(X.done[key]){delete X.done[key];X.log=X.log.filter(e=>!(e.k==='done'&&e.key===key))}
 else{X.done[key]=1;act('done',{key,s:sl,n:label});if(!X.started.includes(sl))X.started.push(sl)}
 if(!H.includes(sl))H=[sl,...H];recalc(sl);commit()}
function go(j){const t=kind==='tutorials',L=(t?LECTURES:ACTIVITIES)[cur[0]]||[];if(!L.length)return;
 li=Math.min(Math.max(j,0),L.length-1);X.last[cur[0]+(t?':t':':a')]=li;act('watch',{key:ik(cur[0],t,L[li]),s:cur[0],n:L[li].title});commit()}
function doReset(sl){Object.keys(X.done).forEach(k=>{if(k.startsWith(sl+':'))delete X.done[k]});delete X.last[sl+':t'];delete X.last[sl+':a'];
 X.log=X.log.filter(e=>!(e.s===sl&&e.k==='done'));P[sl]=0;rc=false;commit()}
app.onclick=e=>{const t=e.target.closest('[data-g],[data-pick],[data-i],[data-out],[data-back],[data-mark],[data-nav],[data-f],[data-goal],[data-rs]');if(!t||t.disabled)return;const d=t.dataset;
 if(d.g){G=d.g;save();render()}
 else if(d.pick){H=[d.pick,...H.filter(x=>x!==d.pick)];if(P[d.pick]==null)P[d.pick]=0;if(!X.started.includes(d.pick))X.started.push(d.pick);act('start',{key:d.pick,s:d.pick,n:K(d.pick)[1]});checkBadges();save();location.href=R+'skill/'+d.pick+'.html'}
 else if(d.i)go(+d.i)
 else if(d.nav)go(li+ +d.nav)
 else if(d.mark)toggle(d.mark,d.n)
 else if(d.f){fl=d.f;render()}
 else if(d.goal){X.goal=Math.min(20,Math.max(1,X.goal+ +d.goal));commit()}
 else if(d.rs){if(d.rs==='yes')doReset(cur[0]);else{rc=d.rs==='ask';render()}}
 else if(d.back)location.href=R+'skill/'+d.back+'.html'
 else if(d.out){Auth.logout();location.href=R+'index.html'}};
app.oninput=e=>{const t=e.target;
 if(t.id==='q'){q=t.value;applyFilter()}
 else if(t.dataset.note){X.notes[t.dataset.note]=t.value;act('note');checkBadges();save();const n=$('ns');if(n)n.textContent='Saved ✓';showPend()}};
render();showPend();
}
}
