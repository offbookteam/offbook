/* Offbook 5 interactive skill mini-games (Budget Bazaar, Decision Dojo, Say It Better, Startup Sprint, Bot Builder) */
(()=>{
  const GAMES=[
    {
      slug:'budget-bazaar',title:'💰 Budget Bazaar',
      desc:'Make smart money trade-offs with your monthly allowance.',
      qs:[
        {q:'You receive ₹1,000 for your birthday. What is the smartest first move?',opts:['Spend ₹950 on snacks & skin packs today','Split 50% Spend, 40% Save for goals, 10% Share','Lend all ₹1,000 without tracking it'],ok:1,why:'Splitting money before spending ensures your goals get funded first.'},
        {q:'Two headphones look identical: Brand X is ₹1,200; a well-reviewed unbranded pair is ₹650. What do you check?',opts:['Compare build, warranty, and reviews before paying for a logo','Always buy the most expensive one','Buy both'],ok:0,why:'Comparing two options stops impulse logo spending.'},
        {q:'You want a ₹2,400 cricket bat in 3 months. How much do you set aside weekly?',opts:['Save ₹200 every week automatically','Hope ₹2,400 appears in Month 3','Borrow from three friends'],ok:0,why:'₹200 × 12 weeks = ₹2,400—small steady habits beat last-minute stress.'}
      ]
    },
    {
      slug:'decision-dojo',title:'🧭 Decision Dojo',
      desc:'Use the 10-10-10 rule and root-cause thinking under pressure.',
      qs:[
        {q:'You keep scrolling reels past midnight and missing morning study. What is the root fix?',opts:['Download 4 alarm apps','Move your phone charger across the room before bed','Skip sleep completely'],ok:1,why:'Changing the environment removes the trigger instead of relying on willpower.'},
        {q:'You’re nervous about joining the school robotics club because you know zero coding. What type of door is this?',opts:['A permanent one-way door—never try','A reversible two-way door—try 2 sessions and decide','Wait until Class 12'],ok:1,why:'Most student opportunities are two-way doors—low risk to try, high upside.'}
      ]
    },
    {
      slug:'say-it-better',title:'🎤 Say It Better',
      desc:'Upgrade awkward messages into confident, clear communication.',
      qs:[
        {q:'You need to email your teacher about Friday’s science project deadline. Which subject line wins?',opts:['pls check','[Class 9B] Question about Friday’s Science Project','URGENTTTT'],ok:1,why:'Clear context in the subject line gets 3x faster replies.'},
        {q:'In a group discussion, how do you structure a 30-second answer?',opts:['Point → Reason → Example','Talk fast until time runs out','Read from your phone'],ok:0,why:'Point → Reason → Example keeps listeners hooked and makes you sound composed.'}
      ]
    },
    {
      slug:'startup-sprint',title:'🚀 Startup Sprint',
      desc:'Validate an idea, set a fair price, and market on ₹0.',
      qs:[
        {q:'Before spending ₹500 printing stickers to sell at school, what should you do?',opts:['Ask 5–10 classmates if they’d actually buy them at ₹30','Print 200 stickers first and hope','Build a logo for 3 weeks'],ok:0,why:'Talk to real buyers before spending money on inventory.'},
        {q:'Each handmade bookmark costs ₹12 in materials and takes 15 minutes to paint. Which price makes sense?',opts:['₹10 (lose money)','₹35 each, or 3 for ₹90','₹500'],ok:1,why:'Pricing covers materials + your time while offering a smart bundle.'}
      ]
    },
    {
      slug:'bot-builder',title:'🤖 Bot Builder',
      desc:'Master Role + Task + Format prompting without losing your own thinking.',
      qs:[
        {q:'You have a History test tomorrow. Which AI prompt actually helps you learn?',opts:['Write my 500-word homework essay','Act as a Class 9 tutor. Quiz me on French Revolution causes one question at a time and explain my mistakes.','Tell me everything about history'],ok:1,why:'Tutor Mode (Role + Task + Format) forces active recall instead of copy-pasting.'},
        {q:'An AI chatbot gives a confident-sounding statistic for your debate. What do you do?',opts:['Read laterally and verify it against two trusted sources','Trust it 100%','Make up another number'],ok:0,why:'AI predicts plausible text, not guaranteed facts—always verify key claims.'}
      ]
    }
  ];

  let activeSlug=GAMES[0].slug, step=0, score=0, answered=false;
  const tabs=document.getElementById('g-tabs'), stage=document.getElementById('g-stage');

  const getHigh=slug=>(X.games&&X.games[slug]&&X.games[slug].highScore)||0;

  const drawTabs=()=>{
    tabs.innerHTML=GAMES.map(g=>`<button class="ob-tab ${g.slug===activeSlug?'active':''}" data-slug="${g.slug}">${g.title}</button>`).join('');
    tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{activeSlug=b.dataset.slug;step=0;score=0;answered=false;drawTabs();drawStage()});
  };

  const drawStage=()=>{
    const g=GAMES.find(x=>x.slug===activeSlug);
    if(step>=g.qs.length){
      const finalScore=Math.round((score/g.qs.length)*100);
      X.games=X.games||{};
      const prev=X.games[g.slug]||{highScore:0,plays:0};
      X.games[g.slug]={highScore:Math.max(prev.highScore,finalScore),plays:prev.plays+1};
      const xpEarned=Math.max(15,Math.round(finalScore/2));
      awardXP(xpEarned,`Played ${g.title} (${finalScore}%)`);
      if(Auth.user())API('POST','games/score',{game:g.slug,score:finalScore}).catch(()=>{});
      stage.innerHTML=`<span class="ob-tag">Game Complete</span>
        <h2 style="margin:10px 0 6px">${g.title}: ${finalScore}%</h2>
        <p style="color:var(--mute)">You earned <strong>+${xpEarned} XP</strong>! Personal best: <strong>${X.games[g.slug].highScore}%</strong>.</p>
        <div class="ob-actions" style="justify-content:flex-start">
          <button class="btn" id="g-retry" style="margin:0">Play Again →</button>
          <a class="ob-btn-ghost" href="today.html">Back to Today</a>
        </div>`;
      document.getElementById('g-retry').onclick=()=>{step=0;score=0;answered=false;drawStage()};
      return;
    }

    const q=g.qs[step];
    stage.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <span class="ob-tag">${g.title} · Q${step+1}/${g.qs.length}</span>
        <span style="font-size:13px;color:var(--mute)">Best: ${getHigh(g.slug)}%</span>
      </div>
      <h2 style="margin:14px 0 6px;font-size:22px">${q.q}</h2>
      <p style="color:var(--mute);font-size:14px;margin-bottom:14px">${g.desc}</p>
      <div id="g-opts">${q.opts.map((o,i)=>`<button class="ob-choice" data-i="${i}">${o}</button>`).join('')}</div>
      <p id="g-why" style="margin-top:14px;font-size:14.5px;color:var(--mute)"></p>
      <button class="btn" id="g-next" style="margin-top:14px" hidden>Next Question →</button>`;

    answered=false;
    stage.querySelectorAll('.ob-choice').forEach(btn=>{
      btn.onclick=()=>{
        if(answered)return;
        answered=true;
        const idx=Number(btn.dataset.i);
        if(idx===q.ok){btn.classList.add('ok');score++}else{btn.classList.add('err');stage.querySelector(`.ob-choice[data-i="${q.ok}"]`).classList.add('ok')}
        document.getElementById('g-why').textContent=q.why;
        const nxt=document.getElementById('g-next');
        nxt.hidden=false;
        nxt.onclick=()=>{step++;drawStage()};
      };
    });
  };

  if(Auth.user()){
    API('GET','games').then(r=>r.ok?r.json():null).then(d=>{
      if(d&&d.scores){X.games=Object.assign(X.games||{},d.scores);drawStage()}
    }).catch(()=>{});
  }
  drawTabs();drawStage();
})();
