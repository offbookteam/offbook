/* Offbook shared shell: builds the desk/window frame, header, menu and footer around each page's content. */
const $=id=>document.getElementById(id),b=document.body,R=document.currentScript.dataset.root||'';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const BG=`<svg class="bg" aria-hidden="true"><defs><pattern id="ic" width="260" height="260" patternUnits="userSpaceOnUse"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<g transform="translate(20 18) rotate(-8 16 16)"><path d="M10 9l-7 7 7 7M22 9l7 7-7 7M18 5l-4 22"/></g>
<g transform="translate(112 10) rotate(10 16 16)"><path d="M16 3l11 6v14l-11 6-11-6V9zM5 9l11 6 11-6M16 15v14"/></g>
<g transform="translate(200 28) rotate(-6 16 16)"><path d="M12 24h8M13 28h6M16 3a8 8 0 0 0-5 14c1 1 1 3 1 4h8c0-1 0-3 1-4A8 8 0 0 0 16 3z"/></g>
<g transform="translate(12 100) rotate(12 16 16)"><path d="M5 27l2-7L21 6l5 5L12 25zM18 9l5 5"/></g>
<g transform="translate(100 92)"><circle cx="16" cy="16" r="4"/><path d="M16 3v5M16 24v5M3 16h5M24 16h5M7 7l3.5 3.5M21.5 21.5L25 25M25 7l-3.5 3.5M10.5 21.5L7 25"/></g>
<g transform="translate(190 110) rotate(-10 16 16)"><path d="M12 25V8l14-3v17M12 25a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0zM26 22a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z"/></g>
<g transform="translate(24 184) rotate(8 16 16)"><circle cx="16" cy="16" r="11"/><path d="M19.5 12c0-2-7-2-7 .5 0 3.5 7 1.5 7 5 0 2.5-7 2.5-7 .5M16 9v3M16 21v3"/></g>
<g transform="translate(110 182) rotate(-8 16 16)"><path d="M16 3a4 4 0 0 0-4 4v8a4 4 0 0 0 8 0V7a4 4 0 0 0-4-4zM8 14a8 8 0 0 0 16 0M16 22v6M11 28h10"/></g>
<g transform="translate(196 192) rotate(6 16 16)"><path d="M9 9h14v14H9zM13 13h6v6h-6zM13 4v5M19 4v5M13 23v5M19 23v5M4 13h5M4 19h5M23 13h5M23 19h5"/></g>
<g transform="translate(150 146) rotate(4 16 16)"><path d="M4 6h24v20H4zM9 12l4 4-4 4M15 21h8"/></g>
</g></pattern></defs><rect width="100%" height="100%" fill="url(#ic)"/></svg>`;
(()=>{
const ic=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const user=Auth.user();
const L=[['index.html','Home','<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>'],['skills.html','Skills','<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>'],['blog.html','Blog','<path d="M4 19V5h16v14zM8 9h8M8 13h8M8 17h5"/>']];
if(user)L.push(['dashboard.html','Dashboard','<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>']);
L.push(['about.html','About','<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>']);
if(!user)L.push(['login.html','Log in','<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>']);
const page=[...b.children].filter(n=>n.tagName!=='SCRIPT');
const shell=document.createElement('div');shell.className='desk';
shell.innerHTML=`<div class="window">${BG}<header><button class="logo" id="logo" aria-expanded="false" aria-controls="menu" aria-label="Offbook — open menu"><img alt="Offbook" src="${R}assets/logo.png"></button><button class="theme" id="theme" aria-label="Toggle light/dark theme">☾</button></header><div class="scrim" id="scrim"></div><nav class="menu" id="menu" aria-label="Main menu"><button class="x" id="close" aria-label="Close menu">×</button>${L.map(l=>`<a href="${R}${l[0]}" data-t="${l[1]}" aria-label="${l[1]}">${ic(l[2])}</a>`).join('')}</nav><footer><a href="${R}index.html">© <span id="yr"></span> Offbook</a><a href="${R}skills.html">Skills</a><a href="${R}blog.html">Blog</a><a href="${R}about.html">About</a></footer></div>`;
b.prepend(shell);const win=shell.firstChild,foot=win.querySelector('footer');page.forEach(n=>win.insertBefore(n,foot));
$('yr').textContent=new Date().getFullYear();
const setMenu=o=>{b.classList.toggle('menu-open',o);$('logo').setAttribute('aria-expanded',o)};
$('logo').onclick=()=>setMenu(!b.classList.contains('menu-open'));
$('close').onclick=$('scrim').onclick=()=>setMenu(false);
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
const root=document.documentElement,mq=matchMedia('(prefers-color-scheme:dark)');
const setTheme=d=>{root.dataset.theme=d?'dark':'light';$('theme').textContent=d?'☀':'☾'};
const saved=Store.get('ob_theme');setTheme(saved?saved==='dark':mq.matches);
$('theme').onclick=()=>{const d=root.dataset.theme!=='dark';setTheme(d);Store.set('ob_theme',d?'dark':'light')};
const go=$('go');if(go&&user){go.href=R+'skills.html';go.textContent='Continue'}
})();
