/* Offbook data: users, skills, "what's next" map, and saved progress. */
const USERS={dru:'1234567890'};   // demo login (client-side only — not secure)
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
const Auth={user:()=>Store.get('ob_user'),login:u=>Store.set('ob_user',u),logout:()=>Store.del('ob_user')};
// Starter history shown until you learn something yourself (placeholder data).
let H=['python','web-dev','3d-modelling','typing','graphics'],P={python:72,'web-dev':55,'3d-modelling':40,typing:90,graphics:25},G='6-8';
// X = the learner's own activity: done = completed items, last = last-opened lecture per skill, notes = per-skill notes,
// log = activity feed, days = days with activity (streak), goal = weekly goal, b = unlocked badges, pend = badge toasts waiting to show, started = skills picked.
let X={done:{},last:{},notes:{},log:[],days:[],goal:3,b:{},pend:[],started:[]};
try{const o=JSON.parse(Store.get('ob_data')||'null');if(o){H=o.H||H;P=o.P||P;G=o.G||G;X=Object.assign(X,o.X||{})}}catch(e){}
const save=()=>Store.set('ob_data',JSON.stringify({H,P,G,X}));
const K=id=>SK.find(s=>s[0]===id),has=(s,g)=>g==='6-8'?s[4]:s[5],lvl=s=>has(s,G)||s[4]||s[5],cnt=g=>SK.filter(s=>has(s,g)).length;
// Tutorials & activities per skill. Empty = the pages show "No tutorials available" / "No activities embedded".
// LECTURES['python']=[{title:'Intro',src:'videos/python-1.mp4'},{title:'Loops',yt:'YOUTUBE_ID'}];
// ACTIVITIES['python']=[{title:'Guess the number',src:'activities/guess.html'}];
const LECTURES={},ACTIVITIES={};
