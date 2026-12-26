/* Offbook login page: the opening/closing book animation + the login form. */
const S=b=>`<svg viewBox="0 0 270 150" fill="none" stroke="#0d0d0f" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${b}</svg>`,D=(x,y)=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#7a12ff" stroke="none"/>`;
const PG=[
['PYTHON','Core',`<code>for day in range(30):
    skill.practice()
    if stuck: ask()
print("built it")</code>`,'Loops: do it again, a little better.'],
['CYBERSECURITY','Stay safe online',S(`<path d="M135 12l62 20v46c0 36-26 56-62 66-36-10-62-30-62-66V32z"/><path d="M108 76l20 20 36-40"/>`),'Long passphrase + 2-step login = strong.'],
['NETWORKING','Packets',S(`<path d="M135 40L50 110M135 40l85 70M50 110h170M135 40v35"/>`+[[135,40],[50,110],[220,110],[135,75]].map(a=>D(...a)).join('')),'Device → router → internet → server'],
['BLENDER','Mesh basics',S(`<path d="M50 70h90v80H50zM95 30h90v80H95zM50 70l45-40M140 70l45-40M50 150l45-40M140 150l45-40"/>`+[[50,70],[140,70],[50,150],[140,150],[95,30],[185,30],[95,110],[185,110]].map(a=>D(...a)).join('')),'Tab → Edit mode · E → extrude · S → scale'],
['ANIMATION','Keyframes',S(`<path d="M15 128h240M25 125C45 20 85 20 105 125M105 125c14-58 38-58 52 0M157 125c9-30 25-30 34 0"/>`+D(105,125)+D(157,125)),'Squash, stretch, then settle.'],
['GAME DEV','Unity + C#',`<code>void Update(){
  if(Input.GetKeyDown("space"))
    Jump();
}</code>`,'Every frame: read input, move, draw.'],
['VIDEO EDITING','Cut & pace',S(`<rect x="15" y="25" width="240" height="40" rx="8"/><path d="M75 25v40M150 25v40M205 25v40M110 10v120"/><rect x="15" y="85" width="140" height="30" rx="8"/><rect x="165" y="85" width="90" height="30" rx="8"/>`+D(110,10)),'Cut on action. Keep the beat.'],
['TYPING','Home row',S([0,1,2].map(r=>Array.from({length:7-r},(_,c)=>`<rect x="${20+c*34+r*12}" y="${15+r*38}" width="28" height="30" rx="6"/>`).join('')).join('')+D(60,70)+D(94,70)+D(196,70)),'A S D F · J K L ; — eyes up!'],
['WORKSPACE','Docs & Sheets',S(`<rect x="30" y="15" width="210" height="120" rx="8"/><path d="M30 45h210M30 75h210M30 105h210M100 15v120M170 15v120"/>`+D(135,60)),'=SUM(B2:B9) — let the sheet do the math.'],
['GRAPHICS','Layout',S(`<circle cx="70" cy="75" r="40"/><rect x="115" y="35" width="80" height="80" rx="8"/><path d="M205 115l30-70 30 70z"/>`),'Contrast · Align · Repeat · Space'],
['WEB','HTML + CSS',`<code>&lt;button class="go"&gt;
  Learn
&lt;/button&gt;
.go{border-radius:99px}</code>`,'Tags shape it. Styles dress it.'],
['C / C++','Pointers',`<code>int x = 5;
int *p = &amp;x;
printf("%d", *p);</code>`,'A pointer holds an address.'],
['LINUX','Command line',`<code>$ ls -la
$ cd ~/lab
$ chmod +x run.sh
$ ./run.sh</code>`,'Small commands, chained together.'],
['AI / ML','Prompt it',(()=>{const L=[[40,[30,75,120]],[135,[20,55,95,130]],[230,[50,100]]];let p='',d='';for(let k=0;k<2;k++)for(const a of L[k][1])for(const c of L[k+1][1])p+=`M${L[k][0]} ${a}L${L[k+1][0]} ${c}`;L.forEach(l=>l[1].forEach(y=>d+=D(l[0],y)));return S(`<path d="${p}" stroke-width="1.2"/>`+d)})(),'Be specific: role · task · format'],
['APP DEV','Screens',S(`<rect x="95" y="8" width="80" height="134" rx="14"/><path d="M125 20h20M110 45h50v30h-50zM110 92h22M110 106h36"/>`+D(135,128)),'Screen → tap → state → new screen']];
const pg=i=>{const[a,b,c,d]=PG[i%PG.length];return `<div class="pg"><h4><span>${a}</span><em>${b}</em></h4>${c}<small>${d}</small></div>`};
const book=$('book');
document.querySelector('.half.l').innerHTML=pg(0);
$('leaves').innerHTML=Array.from({length:7},(_,i)=>`<div class="leaf" style="--i:${i}"><div class="f">${pg(2*i+1)}</div><div class="b">${pg(2*i+2)}</div></div>`).join('');
document.querySelectorAll('.login :is(h2,p,label,input,select,.btn,.g-or,.g-wrap,.msg,.back)').forEach((e,i)=>e.style.setProperty('--k',i));

// Animation: open book -> close it -> slide the login form onto the cover.
(async()=>{b.classList.add('stage');await wait(450);
  book.classList.add('closing');await wait(1300);
  book.classList.add('shut','center');await wait(650);
  b.classList.add('login-on');setTimeout(()=>$('em').focus(),600)})();

// Login
const set=(x,c)=>{const m=$('msg');m.textContent=x;m.className='msg '+c};
$('form').addEventListener('submit',async e=>{e.preventDefault();
  const v=$('em').value.trim().toLowerCase(),p=$('pw').value,role=$('role').value;
  if(!v||!p)return set('Please enter your username and password.','err');
  let r,d;try{r=await API('POST','login',{username:v,password:p,role});d=await r.json()}catch(x){return set('Cannot reach the server. Start it with: python server.py','err')}
  if(!r.ok)return set(d.error||'Wrong username or password.','err');
  Auth.login(d.username,d.role,d.fullName);
  if(d.role==='student'){const o=d.data||{};o.H=o.H||[];o.P=o.P||{};o.G=o.G||d.band;o.X=o.X||{};Store.set('ob_data',JSON.stringify(o))}else Store.del('ob_data');
  set(role==='teacher'?'Success! Opening your dashboard…':'Success! Opening your skills…','ok');
  const n=new URLSearchParams(location.search).get('next')||'';
  const dest=/^(skill\/)?[a-z0-9-]+\.html(\?skill=[a-z0-9-]+)?$/.test(n)?n:(role==='teacher'?'dashboard.html':'skills.html');
  setTimeout(()=>{location.href=dest},700)});

// Optional Google Sign-In
const finishLogin=(d,role)=>{
  Auth.login(d.username,d.role,d.fullName);
  if(d.role==='student'){const o=d.data||{};o.H=o.H||[];o.P=o.P||{};o.G=o.G||d.band||'6-8';o.X=o.X||{};Store.set('ob_data',JSON.stringify(o))}else Store.del('ob_data');
  set(role==='teacher'?'Success! Opening your dashboard…':'Success! Opening your skills…','ok');
  const n=new URLSearchParams(location.search).get('next')||'';
  const dest=/^(skill\/)?[a-z0-9-]+\.html(\?skill=[a-z0-9-]+)?$/.test(n)?n:(role==='teacher'?'dashboard.html':'skills.html');
  setTimeout(()=>{location.href=dest},700)};

const parseJwt=tok=>{try{const b=tok.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(decodeURIComponent(atob(b).split('').map(c=>'%'+('00'+c.charCodeAt(0).toString(16)).slice(-2)).join('')))}catch{return null}};

const onGoogleSignIn=async resp=>{
  const role=$('role').value;
  set('Signing in with Google…','ok');
  let r,d;
  try{
    r=await API('POST','auth/google',{credential:resp.credential,role});
    d=await r.json();
    if(!r.ok)return set(d.error||'Google sign-in failed.','err');
    return finishLogin(d,role);
  }catch{
    // Graceful static fallback when hosted without server.py
    const p=parseJwt(resp.credential);
    if(!p||!p.email)return set('Could not verify Google account.','err');
    if(role==='teacher')return set('Teacher login requires the backend server.','err');
    return finishLogin({username:p.email.split('@')[0],role:'student',fullName:p.name||p.email,band:'6-8',data:null},'student');
  }
};

(async()=>{
  let clientId=(document.querySelector('meta[name="offbook-google-client-id"]')?.content||'').trim();
  if(!clientId){try{const r=await API('GET','config');if(r.ok){const c=await r.json();clientId=(c.googleClientId||'').trim()}}catch{}}
  if(!clientId)return;
  const mount=()=>{
    if(!window.google?.accounts?.id)return setTimeout(mount,150);
    $('g-or').hidden=false;$('g-wrap').hidden=false;
    google.accounts.id.initialize({client_id:clientId,callback:onGoogleSignIn,auto_select:true});
    google.accounts.id.renderButton($('g-btn'),{theme:'outline',size:'medium',shape:'pill',width:246,text:'continue_with'});
    google.accounts.id.prompt();
  };
  mount();
})();
