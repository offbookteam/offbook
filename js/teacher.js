/* Offbook teacher dashboard: reads the student XML file (served by the backend to teachers only) and shows class stats. */
const user=Auth.user();
if(!user||Auth.role()!=='teacher'){location.replace('login.html?next=dashboard.html')}
else{
const app=$('app'),esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const name=(Store.get('ob_name')||user).split(' ')[0];
const LBL={ok:'On track',mid:'Progressing',att:'Needs attention'};
const sk=s=>SK.find(x=>x[0]===s)||[s,s,'📘',265];
let ST=[],grade='all',q='',sel=null;
const txt=(n,t)=>(n.getElementsByTagName(t)[0]||{}).textContent||'';
const parse=x=>[...x.getElementsByTagName('student')].map(n=>{const p={};
 [...n.getElementsByTagName('skill')].forEach(k=>p[k.getAttribute('id')]=+k.getAttribute('progress')||0);
 const v=Object.values(p),avg=v.length?Math.round(v.reduce((a,c)=>a+c,0)/v.length):0,g=+txt(n,'grade');
 return{n:txt(n,'fullName'),g,band:g<=8?'6-8':'9-12',school:txt(n,'school'),u:txt(n,'portalUsername'),learned:+txt(n,'skillsLearned')||0,sk:p,avg,st:avg>=70?'ok':avg<30?'att':'mid'}});
const list=()=>ST.filter(s=>(grade==='all'||s.band===grade)&&(s.n+' '+s.u+' '+s.school).toLowerCase().includes(q.toLowerCase()));
async function load(){let r;try{r=await API('GET','students.xml')}catch(e){$('tn').textContent='Cannot reach the server.';return}
 if(r.status===401||r.status===403){Auth.logout();location.replace('login.html?next=dashboard.html');return}
 ST=parse(new DOMParser().parseFromString(await r.text(),'application/xml'));draw()}

app.innerHTML=`<div class="apn"><a href="dashboard.html">📊 Dashboard</a><button data-out="1">Log out</button><span class="u">${esc(name)} · Teacher</span></div>
<h1 class="big">Class <span>overview</span></h1>
<p class="sub">Live stats from your students' accounts (stored in the student XML file).</p>
<div class="t-hero" id="tk"></div>
<div class="seg" id="tg"><button data-g="all" class="on">All students</button><button data-g="6-8">Grades 6–8</button><button data-g="9-12">Grades 9–12</button></div>
<details class="wb t-add"><summary>➕ Add a student</summary><form class="t-form" id="af">
 <input name="fullName" placeholder="Full name" required maxlength="80" aria-label="Full name">
 <select name="grade" aria-label="Grade">${[6,7,8,9,10,11,12].map(g=>`<option value="${g}">Grade ${g}</option>`).join('')}</select>
 <input name="school" placeholder="School" required maxlength="80" aria-label="School">
 <input name="username" placeholder="Portal username" required pattern="[a-z0-9_.\\-]{3,32}" title="3-32 lowercase letters, numbers, . - _" aria-label="Portal username" autocomplete="off">
 <input name="password" type="password" placeholder="Password (min 8 characters)" required minlength="8" autocomplete="new-password" aria-label="Password">
 <button class="t-exp" type="submit">Create student</button><span class="sub" id="am" role="status"></span></form></details>
<div class="t-two">
 <section class="wb"><div class="t-head"><div><h3>Student reports</h3><p class="sub" id="tn"></p></div>
  <div class="t-tools"><input id="tq" type="search" placeholder="Search students" aria-label="Search students"><button class="t-exp" data-csv="1" type="button">⬇ Export CSV</button></div></div>
  <div class="t-scroll"><table class="t-tbl"><thead><tr><th>Student</th><th>Grade</th><th>School</th><th>Skills learned</th><th>Avg. progress</th><th>Status</th></tr></thead><tbody id="tb"></tbody></table></div>
  <p class="t-empty" id="te" hidden>No students match.</p></section>
 <aside>
  <section class="wb"><h3>Needs attention</h3><p class="sub">Average progress below 30%</p><div id="ta"></div></section>
  <section class="wb"><h3>Popular skills</h3><p class="sub">Students learning each skill</p><div id="ts"></div></section>
 </aside>
</div>
<section class="wb" id="td" hidden></section>`;

function draw(){
 const L=list(),n=L.length,avg=n?Math.round(L.reduce((a,s)=>a+s.avg,0)/n):0,tot=L.reduce((a,s)=>a+s.learned,0),att=L.filter(s=>s.st==='att').length;
 $('tk').innerHTML=[['👩‍🎓',n,'Students'],['📈',avg+'%','Average progress'],['🧠',tot,'Skills learned'],['⚠️',att,'Need attention']].map(k=>`<div><span>${k[0]}</span><b>${k[1]}</b><small>${k[2]}</small></div>`).join('');
 $('tn').textContent=n+' student'+(n===1?'':'s');
 $('tb').innerHTML=L.map(s=>`<tr data-s="${esc(s.u)}" class="${sel===s.u?'sel':''}" tabindex="0"><td><b>${esc(s.n)}</b><small>@${esc(s.u)}</small></td><td>${s.g}</td><td>${esc(s.school)}</td><td>${s.learned}</td><td><div class="t-bar"><i style="width:${s.avg}%"></i></div><em>${s.avg}%</em></td><td><span class="t-pill ${s.st}">${LBL[s.st]}</span></td></tr>`).join('');
 $('te').hidden=n>0;
 const A=L.filter(s=>s.st==='att').sort((a,b)=>a.avg-b.avg);
 $('ta').innerHTML=A.length?A.map(s=>`<button class="t-att" data-s="${esc(s.u)}"><b>${esc(s.n)}</b><small>${s.learned} skill${s.learned===1?'':'s'} · ${s.avg}% avg</small></button>`).join(''):'<p class="t-empty">Everyone is on track 🎉</p>';
 const C={};L.forEach(s=>Object.keys(s.sk).forEach(k=>C[k]=(C[k]||0)+1));
 const top=Object.entries(C).sort((a,b)=>b[1]-a[1]).slice(0,6),mx=top.length?top[0][1]:1;
 $('ts').innerHTML=top.length?top.map(([k,c])=>{const s=sk(k);return `<div class="t-sk" style="--h:${s[3]}"><span>${s[2]} ${esc(s[1])}</span><div class="t-bar"><i style="width:${c/mx*100}%"></i></div><em>${c}</em></div>`}).join(''):'<p class="t-empty">No data.</p>';
 detail();
}
function detail(){const s=ST.find(x=>x.u===sel),d=$('td');
 if(!s||!list().includes(s)){d.hidden=true;return}
 d.hidden=false;const rows=Object.entries(s.sk);
 d.innerHTML=`<div class="t-head"><div><h3>${esc(s.n)}</h3><p class="sub">Grade ${s.g} · ${esc(s.school)} · @${esc(s.u)} · ${s.learned} skill${s.learned===1?'':'s'} learned · <span class="t-pill ${s.st}">${LBL[s.st]}</span></p></div><button class="t-exp" data-close="1" type="button">Close</button></div>
 ${rows.length?rows.map(([k,v])=>{const x=sk(k);return `<div class="t-sk t-sk-l" style="--h:${x[3]}"><span>${x[2]} ${esc(x[1])}</span><div class="t-bar"><i style="width:${v}%"></i></div><em>${v}%</em></div>`}).join(''):'<p class="t-empty">No skills started yet.</p>'}`;
}
function csv(){const rows=[['Full name','Username','Grade','School','Skills learned','Average progress %','Status']].concat(list().map(s=>[s.n,s.u,s.g,s.school,s.learned,s.avg,LBL[s.st]]));
 const t=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='offbook-student-report.csv';document.body.appendChild(a);a.click();a.remove()}
app.onclick=e=>{const t=e.target.closest('[data-out],[data-g],[data-s],[data-csv],[data-close]');if(!t)return;const d=t.dataset;
 if(d.out){Auth.logout();location.href='index.html'}
 else if(d.g){grade=d.g;app.querySelectorAll('#tg button').forEach(x=>x.classList.toggle('on',x===t));draw()}
 else if(d.s){sel=d.s;draw();$('td').scrollIntoView({behavior:'smooth',block:'nearest'})}
 else if(d.csv)csv();
 else if(d.close){sel=null;draw()}};
app.onkeydown=e=>{if(e.key==='Enter'){const r=e.target.closest('tr[data-s]');if(r){sel=r.dataset.s;draw()}}};
app.oninput=e=>{if(e.target.id==='tq'){q=e.target.value.trim();draw()}};
app.onsubmit=async e=>{e.preventDefault();if(e.target.id!=='af')return;const f=e.target,o=Object.fromEntries(new FormData(f)),m=$('am');
 o.username=o.username.trim().toLowerCase();
 try{const r=await API('POST','students',o),d=await r.json();
  if(r.ok){m.textContent='Student created ✓';f.reset();await load()}else m.textContent=d.error||'Could not create student.'}catch(x){m.textContent='Cannot reach the server.'}};
load();
}
