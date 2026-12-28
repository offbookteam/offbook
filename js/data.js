/* Offbook data: users, skills, "what's next" map, and saved progress. */
// [slug, name, emoji, hue, Grades 6–8 level, Grades 9–12 level, background emoji]
const SK=[
['cybersecurity','Cybersecurity','🛡️',255,'Introduction & awareness','Experimental approach + theory','🛡️ 🔒 🕵️ 🔑 👾 💻'],
['networking','Networking','🌐',195,null,'Basics for cybersecurity (with labs)','🌐 📡 🔌 📶 🛰️ 🔗'],
['3d-modelling','3D Modelling','🧊',25,'Blender basics','Blender advanced','🧊 🎲 📦 🔷 🗿 🧱'],
['animation','Animation','🎞️',330,null,'Animation in Blender','🎞️ 🏃 ✨ 🐢 🎭 🌀'],
['game-dev','Game Development','🎮',150,'Game dev basics','Scratch + Unity basics → Unity advanced (C#)','🎮 🕹️ 👾 🏆 🧩 🎯'],
['video-editing','Video Editing','🎬',0,'Basic + advanced editing',null,'🎬 ✂️ 🎥 📹 🎧 🎞️'],
['typing','Typing & Keyboard','⌨️',45,'Typing & keyboard skills',null,'⌨️ ⏱️ ✍️ 🔤 📝 🖱️'],
['workspace','Microsoft / Google Workspace','📊',120,'Docs, Sheets & Slides',null,'📊 📄 📅 📧 ☁️ 📎'],
['graphics','Graphics Design','🎨',285,'Basics','Advanced','🎨 🖌️ ✏️ 🖼️ 🌈 📐'],
['web-dev','Web Development','🌍',215,'HTML / CSS','JavaScript + libraries','🌍 🔗 🧑‍💻 🧱 🪄 📑'],
['python','Python','🐍',80,'Core Python','Modules & libraries','🐍 🧪 📦 🔢 🧮 💡'],
['c-cpp','C / C++','⚙️',350,'C (basics)','Advanced C / C++','⚙️ 🔧 🧰 💾 🔩 🖥️'],
['linux','Linux / CLI','🐧',235,null,'Command line with cybersecurity','🐧 📟 🗂️ 🔐 ⚡ 🧬'],
['ai-ml','AI / ML','🤖',305,'Prompt engineering','AI / ML fundamentals','🤖 🧠 🔮 📈 🗣️ 🧬'],
['app-dev','App Development','📱',15,'App dev basics','Advanced app development','📱 🔔 🛠️ 🚀 🧭 💬']];
const NX={cybersecurity:['networking','linux'],networking:['linux','cybersecurity'],'3d-modelling':['animation','game-dev'],animation:['game-dev','video-editing'],'game-dev':['3d-modelling','c-cpp'],'video-editing':['animation','graphics'],typing:['workspace','python'],workspace:['typing','web-dev'],graphics:['video-editing','web-dev'],'web-dev':['app-dev','python'],python:['ai-ml','web-dev'],'c-cpp':['game-dev','cybersecurity'],linux:['cybersecurity','networking'],'ai-ml':['python','app-dev'],'app-dev':['web-dev','game-dev']};
// Storage: localStorage, with window.name as a fallback so it still works on file:// in strict browsers.
const Store={
 get(k){try{const v=localStorage.getItem(k);if(v!==null)return v}catch(e){}try{const o=JSON.parse(window.name||'{}');return o[k]??null}catch(e){return null}},
 set(k,v){try{localStorage.setItem(k,v)}catch(e){}try{let o={};try{o=JSON.parse(window.name||'{}')||{}}catch(e){}o[k]=v;window.name=JSON.stringify(o)}catch(e){}},
 del(k){try{localStorage.removeItem(k)}catch(e){}try{const o=JSON.parse(window.name||'{}');delete o[k];window.name=JSON.stringify(o)}catch(e){}}};
const API=(m,u,b)=>{const j=b===undefined?undefined:JSON.stringify(b);return fetch('/api/'+u,{method:m,credentials:'same-origin',headers:{'Content-Type':'application/json','X-Requested-With':'offbook'},body:j,keepalive:!j||j.length<60000})};
const Auth={user:()=>Store.get('ob_user'),role:()=>Store.get('ob_role')||'student',login:(u,r,n)=>{Store.set('ob_user',u);Store.set('ob_role',r||'student');Store.set('ob_name',n||u)},logout:()=>{['ob_user','ob_role','ob_name','ob_data'].forEach(k=>Store.del(k));API('POST','logout',{}).catch(()=>{})}};
// Learner progress (loaded from the server at login, cached in the browser, pushed back on every save).
let H=[],P={},G='6-8';
// X = the learner's own activity: done = completed items, last = last-opened lecture per skill, notes = per-skill notes,
// log = activity feed, days = days with activity (streak), goal = weekly goal, b = unlocked badges, pend = badge toasts waiting to show, started = skills picked.
let X={done:{},last:{},notes:{},log:[],days:[],goal:3,b:{},pend:[],started:[],xp:0,games:{},challenges:[]};
try{const o=JSON.parse(Store.get('ob_data')||'null');if(o){H=o.H||H;P=o.P||P;G=o.G||G;X=Object.assign(X,o.X||{})}}catch(e){}
const push=()=>{if(Auth.user()&&Auth.role()==='student')API('PUT','me/data',{H,P,G,X}).then(r=>{if(r.status===401){Auth.logout();location.href='/login.html'}}).catch(()=>{})};
const save=()=>{Store.set('ob_data',JSON.stringify({H,P,G,X}));push()};
const awardXP=(pts,note)=>{const d=new Date().toISOString().slice(0,10);X.xp=(X.xp||0)+pts;if(!X.days.includes(d))X.days.push(d);if(note){X.log.unshift({t:note,d});X.log=X.log.slice(0,25)}save()};
const K=id=>SK.find(s=>s[0]===id),has=(s,g)=>g==='6-8'?s[4]:s[5],lvl=s=>has(s,G)||s[4]||s[5],cnt=g=>SK.filter(s=>has(s,g)).length;
// Tutorials & activities per skill. Empty = the pages show "No tutorials available" / "No activities embedded".
// LECTURES['python']=[{title:'Intro',src:'videos/python-1.mp4'},{title:'Loops',yt:'YOUTUBE_ID'}];
// ACTIVITIES['python']=[{title:'Guess the number',src:'activities/guess.html'}];
const LECTURES={},ACTIVITIES={};
