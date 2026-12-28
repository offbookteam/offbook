/* Kube Mascot SVG Renderer, Locker Catalog & Sound Effects */
const LOCKER_ITEMS=[
  {slug:'street-cap',name:'Street cap',kind:'accessory',price:30,minLevel:1},
  {slug:'cool-shades',name:'Cool shades',kind:'accessory',price:40,minLevel:1},
  {slug:'study-headphones',name:'Study headphones',kind:'accessory',price:60,minLevel:1},
  {slug:'bow-tie',name:'Bow tie',kind:'accessory',price:50,minLevel:1},
  {slug:'marigold',name:'Marigold',kind:'accessory',price:35,minLevel:1},
  {slug:'winter-scarf',name:'Winter scarf',kind:'accessory',price:55,minLevel:3},
  {slug:'mint-kube',name:'Mint Kube',kind:'color',price:60,minLevel:1,top:'#6ee7b7',left:'#10b981',right:'#047857'},
  {slug:'sky-kube',name:'Sky Kube',kind:'color',price:60,minLevel:1,top:'#7dd3fc',left:'#0ea5e9',right:'#0369a1'},
  {slug:'sunset-kube',name:'Sunset Kube',kind:'color',price:75,minLevel:4,top:'#fdba74',left:'#f97316',right:'#c2410c'},
  {slug:'midnight-kube',name:'Midnight Kube',kind:'color',price:90,minLevel:6,top:'#6366f1',left:'#312e81',right:'#1e1b4b'}
];

function renderKubeSvg(accessory,colorSlug,size=132){
  const col=LOCKER_ITEMS.find(i=>i.slug===colorSlug&&i.kind==='color')||{top:'#8b5cf6',left:'#6d28d9',right:'#4c1d95'};
  let acc='';
  if(accessory==='street-cap'){
    acc=`<path d="M24 30 C24 16 76 16 76 30 Z" fill="#f59e0b"/><path d="M58 29 L86 33 L82 37 L54 33 Z" fill="#d97706"/>`;
  }else if(accessory==='cool-shades'){
    acc=`<rect x="28" y="45" width="18" height="11" rx="3" fill="#111827" stroke="#f8fafc" stroke-width="1.5"/><rect x="54" y="45" width="18" height="11" rx="3" fill="#111827" stroke="#f8fafc" stroke-width="1.5"/><path d="M46 49 H54" stroke="#f8fafc" stroke-width="2"/>`;
  }else if(accessory==='study-headphones'){
    acc=`<path d="M18 52 C18 20 82 20 82 52" fill="none" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/><rect x="13" y="44" width="9" height="18" rx="4" fill="#38bdf8"/><rect x="78" y="44" width="9" height="18" rx="4" fill="#38bdf8"/>`;
  }else if(accessory==='bow-tie'){
    acc=`<path d="M50 78 L36 71 V85 Z M50 78 L64 71 V85 Z" fill="#f43f5e"/><circle cx="50" cy="78" r="3.5" fill="#ffe4e6"/>`;
  }else if(accessory==='marigold'){
    acc=`<circle cx="72" cy="24" r="7" fill="#fbbf24"/><circle cx="72" cy="24" r="3.5" fill="#d97706"/>`;
  }else if(accessory==='winter-scarf'){
    acc=`<rect x="24" y="70" width="52" height="10" rx="5" fill="#ef4444"/><path d="M58 76 L66 94 L56 96 L50 78 Z" fill="#dc2626"/>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" aria-label="Your Kube mascot">
    <path d="M50 12 L84 30 L50 48 L16 30 Z" fill="${col.top}"/>
    <path d="M16 30 L50 48 L50 86 L16 68 Z" fill="${col.left}"/>
    <path d="M84 30 L50 48 L50 86 L84 68 Z" fill="${col.right}"/>
    <circle cx="38" cy="52" r="4.5" fill="#fff"/><circle cx="38" cy="52" r="2" fill="#111"/>
    <circle cx="62" cy="52" r="4.5" fill="#fff"/><circle cx="62" cy="52" r="2" fill="#111"/>
    <path d="M41 63 Q50 70 59 63" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>
    ${acc}
  </svg>`;
}

function playKubeChime(){
  if(X.sound===false)return;
  try{
    const ctx=new(window.AudioContext||window.webkitAudioContext)();
    const osc=ctx.createOscillator(),g=ctx.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(587.33,ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880,ctx.currentTime+0.12);
    g.gain.setValueAtTime(0.08,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.2);
    osc.connect(g);g.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+0.2);
  }catch(e){}
}
