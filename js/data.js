/* Offbook 9-Zone Curriculum (42 Courses + Bridge across Levels 1–3) & Student State */
const ZONES=[
  {slug:'thinking',name:'Thinking & Personal Effectiveness',zone:"Leaders' Peak",color:'#7B14FF'},
  {slug:'digital',name:'Digital Foundations & Safety',zone:'Cyber Cove',color:'#38BDF8'},
  {slug:'coding',name:'Coding & Building',zone:'Code Canyon',color:'#FF8A3D'},
  {slug:'ai-data',name:'AI & Data',zone:'Bot Bay',color:'#1FD6A0'},
  {slug:'math',name:'Math & Logic',zone:'Puzzle Peaks',color:'#5B6CFF'},
  {slug:'business',name:'Business, Money & Leadership',zone:"Founders' Forge",color:'#FFD23F'},
  {slug:'science',name:'Science, Health & Sustainability',zone:'Discovery Delta',color:'#2BB673'},
  {slug:'creativity',name:'Creativity, Language & Society',zone:'Voice Valley',color:'#FF5C7A'},
  {slug:'career',name:'Career & Capstone',zone:'Launchpad',color:'#6366F1'}
];

const SLOTS={
  A:{level:2,order:6,title:'Make something'},
  B:{level:2,order:10,title:'Understand the world'},
  C:{level:2,order:11,title:'Sharpen your mind'},
  D:{level:3,order:4,title:'Build'},
  E:{level:3,order:5,title:'Go deeper'},
  F:{level:3,order:7,title:'Prepare'}
};

const BRIDGE={
  slug:'bridge',title:'Bridge',track:'thinking',level:0,
  promise:'The Level 1 essentials, fast: stay safe online, handle money and learn how to learn.',
  capstone:'Complete the 3-step essentials check across Cyber Safety, Money Mint, and Learning How to Learn.'
};

const COURSES=[
  // Level 1 (13 courses)
  {slug:'money-skills',title:'Money Skills & Personal Finance',shortTitle:'Money Mint',track:'business',level:1,order:1,promise:'Budget, save, borrow safely and understand investing basics.',capstone:'Run a virtual ₹10,000 month and a one-year savings plan with simulated investing.'},
  {slug:'critical-thinking',title:'Critical Thinking, Logic & Ethics',track:'thinking',level:1,order:2,promise:'Reason clearly, resist misinformation and make ethical choices.',capstone:"Fact-check a viral claim and record a 3-minute audio 'myth vs evidence' talk."},
  {slug:'learning-how-to-learn',title:'Learning How to Learn',track:'thinking',level:1,order:3,promise:'Learn the science of studying so every other course becomes easier.',capstone:'Apply spacing and active recall to a real exam topic and compare scores.'},
  {slug:'cyber-safety',title:'Cyber Safety & Digital Citizenship',track:'digital',level:1,order:4,promise:'Protect accounts, data and reputation; spot scams; use AI and social media wisely.',capstone:"Create a 'Scam Spotter' poster or guide teaching younger students to avoid one scam."},
  {slug:'communication',title:'Communication: Speaking, Listening & Storytelling',track:'thinking',level:1,order:5,promise:'Speak with confidence, listen well and tell stories that persuade.',capstone:"'Pitch Your Idea': a 3-minute talk improved after structured feedback."},
  {slug:'everyday-math',title:'Everyday Math, Data & Probability Sense',track:'math',level:1,order:6,promise:'Use math to judge discounts, risk, charts and survey claims.',capstone:'Survey 8–10 people, analyse it, and present one honest and one misleading chart.'},
  {slug:'how-computers-work',title:'How Computers & the Internet Work',track:'digital',level:1,order:7,promise:'Understand what is inside your devices and how the internet works.',capstone:"'Follow a click': map every step from typing a URL to a page loading."},
  {slug:'ai-literacy',title:'AI Literacy & Responsible AI Use',track:'ai-data',level:1,order:8,promise:'Understand how AI works, use it well and question it.',capstone:"Test where an AI tool fails and write an 'AI user manual' for classmates."},
  {slug:'block-coding',title:'Computational Thinking & Block Coding',track:'coding',level:1,order:9,promise:'Learn to think like a programmer using visual blocks.',capstone:"Build a playable mini-game with score and levels plus a debugging journal."},
  {slug:'scientific-thinking',title:'Scientific Thinking & Research Skills',track:'science',level:1,order:10,promise:'Learn how to ask questions, test ideas and use evidence.',capstone:'Run a mini research project on a daily-life question with evidence.'},
  {slug:'habits-wellbeing',title:'Habits, Well-Being & Resilience',track:'thinking',level:1,order:11,promise:'Build small habits, manage stress and look after your mind.',capstone:'Complete a 21-day habit challenge with a tracked log and reflection.'},
  {slug:'english-writing',title:'English Communication & Writing',track:'creativity',level:1,order:12,promise:'Write and speak clear, confident English for school and life.',capstone:'Build a writing portfolio: one email, one summary, one story, and one opinion piece.'},
  {slug:'visual-design',title:'Visual Design & Creativity',track:'creativity',level:1,order:13,promise:'Make posters, logos and graphics that look professional.',capstone:'Design a brand kit (logo, colours, fonts) and three social posts.'},

  // Level 2 (17 courses)
  {slug:'entrepreneurship',title:'Entrepreneurship & Startup Basics',track:'business',level:2,order:1,promise:'Find a real problem and test a small business idea.',capstone:'Test an offline mini business (≤ ₹500 stock) and report profit and lessons.'},
  {slug:'spreadsheets',title:'Spreadsheets & Data Literacy',track:'ai-data',level:2,order:2,promise:'Clean, analyse and visualise data using spreadsheets.',capstone:'Build a dashboard on a topic you care about (sports, budget, or school).'},
  {slug:'python-1',title:'Python Programming I',track:'coding',level:2,order:3,promise:'Your first real programming language, used in AI, data and automation.',capstone:'Build a text adventure, quiz app, or expense tracker in Python.'},
  {slug:'design-thinking',title:'Design Thinking & Product/UX Basics',track:'business',level:2,order:4,promise:'Design products people actually want and can use.',capstone:'Design and test a clickable prototype that solves a school problem.'},
  {slug:'web-dev-1',title:'Web Development I: HTML & CSS',track:'coding',level:2,order:5,promise:'Build and publish your own responsive website.',capstone:'Publish a personal portfolio website using clean HTML and CSS.'},
  {slug:'video-content',title:'Video, Audio & Content Creation',track:'creativity',level:2,slot:'A',promise:'Plan, shoot, edit and publish videos, podcasts and music.',capstone:'Produce a 3–5 minute video or podcast episode for the Showcase.'},
  {slug:'electronics-robotics',title:'Electronics, Robotics & Making',track:'coding',level:2,slot:'A',promise:'Build circuits, sensors and simple robots with your own hands.',capstone:'Build a working circuit or smart-device prototype with a build log.'},
  {slug:'game-design',title:'Game Design & Development Basics',track:'coding',level:2,slot:'A',promise:'Design and build your own simple game.',capstone:'Ship a playable game with a short 1-page design document.'},
  {slug:'teamwork-leadership',title:'Teamwork, Leadership & Project Management',track:'business',level:2,order:7,promise:'Lead and work in teams, and deliver projects on time.',capstone:'Plan and deliver a real project using a Kanban board and a retro.'},
  {slug:'economics',title:'Economics Foundations',track:'business',level:2,order:8,promise:'Understand how incentives, prices and markets shape the world.',capstone:'Play the market round in Startup Sprint and analyse pricing & demand.'},
  {slug:'marketing',title:'Marketing, Branding & Social Media',track:'business',level:2,order:9,promise:'Understand how products get noticed, and market ethically.',capstone:'Plan a 2-week ₹0-budget campaign for a school club or mini business.'},
  {slug:'climate',title:'Climate, Energy & Sustainability',track:'science',level:2,slot:'B',promise:'Understand climate change and design practical solutions.',capstone:'Run a home energy and water audit with three practical recommendations.'},
  {slug:'civics',title:'Civics, History & Global Awareness',track:'creativity',level:2,slot:'B',promise:'Understand how societies, governments and the world are connected.',capstone:'Write a 1-page policy brief on a local community issue.'},
  {slug:'human-body',title:'Human Body, Health & Nutrition',track:'science',level:2,slot:'B',promise:'Know how your body works and how to keep it healthy.',capstone:'Create a personal health plan plus a first-aid checklist.'},
  {slug:'mind-behaviour',title:'Understanding Mind & Behaviour',track:'science',level:2,slot:'B',promise:'Explore how memory, emotion, bias and habits shape behaviour.',capstone:'Run a simple memory or cognitive bias experiment and report findings.'},
  {slug:'logical-math',title:'Logical Math & Problem Solving',track:'math',level:2,slot:'C',promise:'Train the mind with patterns, puzzles and proof-style reasoning.',capstone:"Solve and explain 10 problems in a 'puzzle journal'."},
  {slug:'world-language',title:'World Language Starter (choose one)',track:'creativity',level:2,slot:'C',promise:'Start a new language: Spanish, French, German, Japanese, Korean or Mandarin.',capstone:'Record a 3-minute introduction and conversation in your chosen language.'},

  // Level 3 (12 courses)
  {slug:'generative-ai',title:'Generative AI, Prompting & Automation',track:'ai-data',level:3,order:1,promise:'Build useful AI assistants and automations with no-code and light code.',capstone:'Automate a real task (study planner or FAQ bot) and document the workflow.'},
  {slug:'python-2',title:'Python II: Data Structures & Problem Solving',track:'coding',level:3,order:2,promise:'Go deeper: organise data, write efficient code and structure bigger programs.',capstone:'Build an inventory system or maze solver with tests.'},
  {slug:'data-analysis',title:'Data Analysis & Visualisation with Python',track:'ai-data',level:3,order:3,promise:'Analyse real datasets with Python and present insights.',capstone:'Create a data-story notebook on a public dataset with three insights.'},
  {slug:'web-dev-2',title:'Web Development II: JavaScript & Git',track:'coding',level:3,slot:'D',promise:'Make websites interactive and collaborate with Git.',capstone:'Ship an interactive web app hosted online with version control.'},
  {slug:'databases',title:'Databases & SQL Basics',track:'coding',level:3,slot:'D',promise:'Store and query data the way real apps do.',capstone:'Design and query a database for a school library or sports league.'},
  {slug:'mobile-app',title:'Build Your First Mobile App',track:'coding',level:3,slot:'D',promise:'Create an app that runs on a phone.',capstone:'Build a mobile app solving a community problem and test it with 5 users.'},
  {slug:'machine-learning',title:'Machine Learning Basics (Hands-on)',track:'ai-data',level:3,slot:'E',promise:'Build simple models that learn from data.',capstone:'Train a simple classifier (spam or score predictor) and document its limits.'},
  {slug:'math-future',title:'Math for the Future: Change, Vectors & Models',track:'math',level:3,slot:'E',promise:'Visual intuition for calculus, vectors and mathematical modelling.',capstone:'Model projectile motion, population growth, or a simple loan.'},
  {slug:'frontier-science',title:'Frontier Science Lab (Concept Level)',track:'science',level:3,slot:'E',promise:'Explore space, quantum ideas, materials and chemistry through demos and stories.',capstone:'Create a science-communication explainer on a frontier topic.'},
  {slug:'career-portfolio',title:'Career Exploration, Portfolio & Interview Basics',track:'career',level:3,order:6,promise:'Discover careers, build a portfolio and prepare for first interviews.',capstone:'Complete a personal portfolio and career plan.'},
  {slug:'academic-english',title:'English for Academic Writing & Global Exams',track:'creativity',level:3,slot:'F',promise:'Prepare for IELTS/TOEFL-style tests and academic writing.',capstone:'Complete a timed practice essay with a personal improvement plan.'},
  {slug:'capstone',title:'Capstone: Build & Launch a Real Project',track:'career',level:3,order:8,promise:'Solve a real problem and present it at a showcase.',capstone:'Present a working project with a demo, one-page summary, and reflection.'}
];

const Z=slug=>ZONES.find(z=>z.slug===slug);
const C=slug=>slug==='bridge'?BRIDGE:COURSES.find(c=>c.slug===slug);

// Storage: localStorage, with window.name fallback
const Store={
  get(k){try{const v=localStorage.getItem(k);if(v!==null)return v}catch(e){}try{const o=JSON.parse(window.name||'{}');return o[k]??null}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,v)}catch(e){}try{let o={};try{o=JSON.parse(window.name||'{}')||{}}catch(e){}o[k]=v;window.name=JSON.stringify(o)}catch(e){}},
  del(k){try{localStorage.removeItem(k)}catch(e){}try{const o=JSON.parse(window.name||'{}');delete o[k];window.name=JSON.stringify(o)}catch(e){}}
};
const API=(m,u,b)=>{const j=b===undefined?undefined:JSON.stringify(b);return fetch('/api/'+u,{method:m,credentials:'same-origin',headers:{'Content-Type':'application/json','X-Requested-With':'offbook'},body:j,keepalive:!j||j.length<60000})};
const Auth={user:()=>Store.get('ob_user'),role:()=>Store.get('ob_role')||'student',login:(u,r,n)=>{Store.set('ob_user',u);Store.set('ob_role',r||'student');Store.set('ob_name',n||u)},logout:()=>{['ob_user','ob_role','ob_name','ob_data'].forEach(k=>Store.del(k));API('POST','logout',{}).catch(()=>{})}};

let H=[],P={},G='6-8';
let X={done:{},last:{},notes:{},log:[],days:[],goal:3,b:{},pend:[],started:[],xp:0,games:{},challenges:[],level:1};
try{const o=JSON.parse(Store.get('ob_data')||'null');if(o){H=o.H||H;P=o.P||P;G=o.G||G;X=Object.assign(X,o.X||{})}}catch(e){}
const push=()=>{if(Auth.user()&&Auth.role()==='student')API('PUT','me/data',{H,P,G,X}).then(r=>{if(r.status===401){Auth.logout();location.href='/login.html'}}).catch(()=>{})};
const save=()=>{Store.set('ob_data',JSON.stringify({H,P,G,X}));push()};
const awardXP=(pts,note)=>{const d=new Date().toISOString().slice(0,10);X.xp=(X.xp||0)+pts;if(!X.days.includes(d))X.days.push(d);if(note){X.log.unshift({t:note,d});X.log=X.log.slice(0,25)}save()};

// Sequential unlock logic for Level 1-3 Journey (matching pilot behavior)
function getCourseState(slug,level){
  if((P[slug]||0)>=100)return 'completed';
  if((P[slug]||0)>0)return 'in_progress';
  if(slug==='bridge')return 'available';
  const list=COURSES.filter(c=>c.level===level).sort((a,b)=>(a.order??SLOTS[a.slot]?.order??99)-(b.order??SLOTS[b.slot]?.order??99));
  const idx=list.findIndex(c=>c.slug===slug);
  if(idx<=0)return 'available';
  const prev=list[idx-1];
  const prevOrder=prev.order??SLOTS[prev.slot]?.order??99;
  const cur=list[idx];
  const curOrder=cur.order??SLOTS[cur.slot]?.order??99;
  // All courses in the same choice slot unlock together once prior order is completed
  const prevFixed=list.slice(0,idx).reverse().find(c=>(c.order??SLOTS[c.slot]?.order??99)<curOrder);
  if(!prevFixed)return 'available';
  return (P[prevFixed.slug]||0)>=100?'available':'locked';
}
