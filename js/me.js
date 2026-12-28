/* Offbook "Me" Hub inside dashboard.html: Kube Profile, Settings, Locker, This week, Constellation, Badges & Portfolio */
(()=>{
  const app=document.getElementById('app');
  if(!app)return;
  app.className='blog-page';

  X.owned=X.owned||[];
  X.equipped=X.equipped||{accessory:null,color:null};
  X.coinsSpent=X.coinsSpent||0;
  X.masteredSkills=X.masteredSkills||[];
  if(X.sound===undefined)X.sound=true;
  if(X.calm===undefined)X.calm=false;

  const RANKS=[
    {name:'Rookie',minCourses:0},
    {name:'Explorer',minCourses:1},
    {name:'Builder',minCourses:3},
    {name:'Trailblazer',minCourses:6}
  ];
  const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  let previewItem=null;

  const getWeekDates=()=>{
    const now=new Date();
    const day=now.getDay()||7;
    const mon=new Date(now);
    mon.setDate(now.getDate()-(day-1));
    return Array.from({length:7},(_,i)=>{
      const d=new Date(mon);d.setDate(mon.getDate()+i);
      return d.toISOString().slice(0,10);
    });
  };

  const render=()=>{
    const xp=X.xp||0;
    const level=Math.floor(xp/100)+1;
    const coins=Math.max(0,Math.floor(xp/10)-(X.coinsSpent||0));
    const completedCount=H.length;
    const rank=[...RANKS].reverse().find(r=>completedCount>=r.minCourses)||RANKS[0];
    const nextRank=RANKS[RANKS.indexOf(rank)+1];
    const name=Store.get('ob_name')||Auth.user()||'Explorer';

    const showAcc=(previewItem&&previewItem.kind==='accessory')?previewItem.slug:X.equipped.accessory;
    const showCol=(previewItem&&previewItem.kind==='color')?previewItem.slug:X.equipped.color;

    const weekDates=getWeekDates();
    const activeDays=X.days||[];

    const badges=[
      {title:'First steps',desc:'Finished your first lesson.',on:Object.keys(X.done||{}).length>=1},
      {title:'Bounce back',desc:'Learned from a mistake and tried again.',on:(X.log||[]).some(l=>/bounce/i.test(l.t))},
      {title:'Finisher',desc:'Completed a full course.',on:completedCount>=1},
      {title:'Warm-up regular',desc:'Completed 3+ active days.',on:activeDays.length>=3}
    ];

    const portfolio=[
      ...H.map(slug=>{const c=C(slug);return c?{tag:'Capstone',title:c.shortTitle||c.title,desc:c.capstone}:null}).filter(Boolean),
      ...(X.challenges||[]).map(ch=>({tag:'Challenge',title:ch.challengeId,desc:ch.response}))
    ];

    const lockerGrid=kind=>LOCKER_ITEMS.filter(i=>i.kind===kind).map(i=>{
      const owned=X.owned.includes(i.slug);
      const equipped=X.equipped[kind]===i.slug;
      const locked=level<i.minLevel;
      const short=!owned&&coins<i.price;
      const status=owned?(equipped?'Wearing':'Owned'):(locked?`Level ${i.minLevel}`:`🪙 ${i.price}`);
      return `<div class="ob-card solid" style="padding:12px 14px;border-radius:16px;${equipped?'border-color:var(--p)':''}">
        <div style="font-weight:700;font-size:14px">${i.name}</div>
        <div style="font-size:12px;color:var(--mute)">${status}</div>
        <div style="display:flex;gap:6px;margin-top:8px">
          <button type="button" class="ob-btn-ghost lk-try" data-slug="${i.slug}" style="padding:4px 10px;font-size:12px">Try on</button>
          <button type="button" class="btn lk-act" data-slug="${i.slug}" style="margin:0;padding:4px 12px;font-size:12px" ${(locked||short)&&!owned?'disabled':''}>${owned?(equipped?'Take off':'Wear'):'Buy'}</button>
        </div>
      </div>`;
    }).join('');

    app.innerHTML=`<div class="ob-wrap">
      <nav class="ob-tabs" aria-label="Student hub">
        <a class="ob-tab" href="today.html">Today</a>
        <a class="ob-tab" href="journey.html">Journey</a>
        <a class="ob-tab" href="games.html">Games</a>
        <a class="ob-tab" href="challenges.html">Challenges</a>
        <a class="ob-tab" href="skills.html">9 Zones</a>
        <a class="ob-tab active" href="dashboard.html">Me</a>
      </nav>

      <!-- Profile Hero -->
      <section class="ob-card solid" style="align-items:center;text-align:center;padding:28px">
        <div id="me-kube">${renderKubeSvg(showAcc,showCol,118)}</div>
        <h1 style="margin:8px 0 2px;font-size:30px">${name}</h1>
        <p style="font-weight:700;color:var(--p)">${rank.name} · Level ${level}</p>
        <div style="width:100%;max-width:340px;margin:8px auto 4px">
          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--mute);margin-bottom:4px"><span>${xp} XP</span><span>${level*100} XP</span></div>
          <div style="height:10px;border-radius:999px;background:var(--soft);border:1px solid var(--line);overflow:hidden">
            <div style="height:100%;width:${xp%100}%;background:var(--p);border-radius:999px"></div>
          </div>
        </div>
        <p style="font-size:13.5px;color:var(--mute)">${nextRank?`Finish ${nextRank.minCourses} ${nextRank.minCourses===1?'course':'courses'} to become ${nextRank.name}.`:'Top rank. Legendary.'}</p>
      </section>

      <!-- Settings -->
      <section class="ob-sec" style="margin-top:20px">
        <div class="ob-card">
          <h3 style="margin-top:0">Settings</h3>
          <p>Sound plays a short note on each answer. Calm motion turns off bouncing and confetti.</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px">
            <button type="button" id="set-sound" class="ob-tab ${X.sound?'active':''}">${X.sound?'Sound on':'Sound off'}</button>
            <button type="button" id="set-calm" class="ob-tab ${X.calm?'active':''}">${X.calm?'Calm motion: on':'Calm motion: off'}</button>
          </div>
        </div>
      </section>

      <!-- Locker -->
      <section class="ob-sec" style="margin-top:20px">
        <div class="ob-card">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">
            <h3 style="margin:0">Locker</h3>
            <span class="ob-tag" style="background:#facc15;color:#1a1000;border-color:#eab308">🪙 ${coins} coins</span>
          </div>
          <p>Earn 1 coin for every 10 XP. Dress up Kube; it’s just for fun.</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:18px;margin-top:12px;align-items:start">
            <div style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px;border-radius:18px;background:var(--card);border:1px solid var(--line)">
              ${renderKubeSvg(showAcc,showCol,132)}
              <span style="font-size:12.5px;color:var(--mute)">${previewItem?'Trying on: '+previewItem.name:'Your Kube'}</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:14px">
              <div>
                <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:var(--mute);margin-bottom:8px">Accessories</div>
                <div class="ob-grid-3" style="grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px">${lockerGrid('accessory')}</div>
              </div>
              <div>
                <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:var(--mute);margin-bottom:8px">Colours</div>
                <div class="ob-grid-3" style="grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px">${lockerGrid('color')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- This week -->
      <section class="ob-sec" style="margin-top:20px">
        <div class="ob-card">
          <h3 style="margin-top:0">This week</h3>
          <p>Goal: learn ${X.goal||4} days this week.</p>
          <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;margin-top:10px;text-align:center">
            ${weekDates.map((d,i)=>{
              const on=activeDays.includes(d);
              return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;color:var(--mute)">
                <span style="width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-weight:700;${on?'background:#22c55e;color:#052e16':'background:var(--card);border:1px solid var(--line)'}">${on?'✓':''}</span>
                ${DAYS[i]}
              </div>`;
            }).join('')}
          </div>
        </div>
      </section>

      <!-- Constellation -->
      <section class="ob-sec" style="margin-top:20px">
        <div class="ob-card">
          <h3 style="margin-top:0">Constellation</h3>
          <p>Every skill you master lights up a star.</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">
            ${X.masteredSkills.length
              ? X.masteredSkills.map(s=>`<span class="ob-tag" style="background:#facc15;color:#1a1000;border-color:#eab308">★ ${s}</span>`).join('')
              : `<span style="font-size:14px;color:var(--mute)">Finish a lesson in any course to light your first star.</span>`}
          </div>
        </div>
      </section>

      <!-- Badges & Portfolio -->
      <section class="ob-sec" style="margin-top:20px">
        <div class="ob-grid-2">
          <div class="ob-card">
            <h3 style="margin-top:0">Badges</h3>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">
              ${badges.map(b=>`<div style="padding:10px 14px;border-radius:14px;border:1px solid var(--line);background:var(--card);opacity:${b.on?1:.55}">
                <div style="font-weight:700;font-size:14.5px">${b.on?'🏆 ':'🔒 '}${b.title}</div>
                <div style="font-size:13px;color:var(--mute)">${b.desc}</div>
              </div>`).join('')}
            </div>
          </div>

          <div class="ob-card">
            <h3 style="margin-top:0">Portfolio</h3>
            ${portfolio.length
              ? `<div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">${portfolio.map(p=>`<div style="padding:10px 14px;border-radius:14px;border:1px solid var(--line);background:var(--card)"><span class="ob-tag">${p.tag}</span><div style="font-weight:700;margin-top:4px">${p.title}</div><div style="font-size:13px;color:var(--mute)">${p.desc}</div></div>`).join('')}</div>`
              : `<p>Finish a capstone or a challenge and it becomes a card here you can be proud of.</p>`}
          </div>
        </div>
      </section>
    </div>`;

    document.getElementById('set-sound').onclick=()=>{X.sound=!X.sound;save();playKubeChime();render()};
    document.getElementById('set-calm').onclick=()=>{X.calm=!X.calm;save();render()};

    app.querySelectorAll('.lk-try').forEach(btn=>{
      btn.onclick=()=>{
        const it=LOCKER_ITEMS.find(x=>x.slug===btn.dataset.slug);
        previewItem=(previewItem&&previewItem.slug===it.slug)?null:it;
        render();
      };
    });

    app.querySelectorAll('.lk-act').forEach(btn=>{
      btn.onclick=()=>{
        const it=LOCKER_ITEMS.find(x=>x.slug===btn.dataset.slug);
        if(!it)return;
        if(!X.owned.includes(it.slug)){
          if(coins<it.price||level<it.minLevel)return;
          X.coinsSpent=(X.coinsSpent||0)+it.price;
          X.owned.push(it.slug);
          X.equipped[it.kind]=it.slug;
          playKubeChime();
        }else{
          X.equipped[it.kind]=X.equipped[it.kind]===it.slug?null:it.slug;
        }
        previewItem=null;
        save();render();
      };
    });
  };

  render();
})();
