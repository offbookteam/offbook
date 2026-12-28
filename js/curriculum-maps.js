/* Offbook Skill Maps (nodes, prerequisite/related/cross-zone links) & Missions for all 42 Courses + Bridge */
const COURSE_BLUEPRINTS={
  'money-skills':{
    skills:[
      {id:'needs-wants',name:'Needs vs wants',desc:'Tell essential spending apart from impulse wants.',inCourse:true,layer:0,lessons:['Needs vs wants']},
      {id:'scam-awareness',name:'Scam awareness',desc:'Spot fake UPI links, OTP traps, and too-good-to-be-true offers.',inCourse:true,layer:0,lessons:['UPI, cash and tracking']},
      {id:'unit-price',name:'Unit price',desc:'Compare value by weight, quantity, and quality—not sticker price.',inCourse:true,layer:0,lessons:['Needs vs wants']},
      {id:'budgeting',name:'Budgeting',desc:'Plan your 50/40/10 Spend, Save, and Share split before spending.',inCourse:true,layer:1,lessons:['Your first budget']},
      {id:'tracking',name:'Tracking spending',desc:'Log every rupee for a week to spot quiet leaks.',inCourse:true,layer:2,lessons:['UPI, cash and tracking']},
      {id:'saving-goals',name:'Saving goals',desc:'Set a target amount, a date, and a weekly auto-save rule.',inCourse:true,layer:2,lessons:['Why save: goals and time']},
      {id:'compounding',name:'Compound interest',desc:'Understand how time multiplies consistent savings.',inCourse:true,layer:3,lessons:['Interest and compounding']},
      {id:'risk-return',name:'Risk and return',desc:'Balance safety vs growth across savings, deposits, and funds.',inCourse:true,layer:4,lessons:['Risk and investing basics']},
      {id:'borrowing',name:'Cost of borrowing',desc:'See how interest rates and late fees make debt expensive.',inCourse:true,layer:4,lessons:['Risk and investing basics']},
      {id:'x-misinfo',name:'Spotting misinformation',courseTitle:"Leaders' Peak",desc:'Verify viral claims before acting on financial hype.',inCourse:false},
      {id:'x-study',name:'Study techniques',courseTitle:"Leaders' Peak",desc:'Build consistent daily tracking habits.',inCourse:false},
      {id:'x-safety',name:'Online safety',courseTitle:'Cyber Cove',desc:'Protect bank, UPI, and email accounts with 2FA.',inCourse:false},
      {id:'x-data',name:'Data sense',courseTitle:'Puzzle Peaks',desc:'Read charts, percentages, and inflation numbers accurately.',inCourse:false}
    ],
    links:[
      {from:'needs-wants',to:'budgeting',type:'prerequisite'},
      {from:'unit-price',to:'budgeting',type:'related'},
      {from:'budgeting',to:'tracking',type:'prerequisite'},
      {from:'budgeting',to:'saving-goals',type:'prerequisite'},
      {from:'saving-goals',to:'compounding',type:'prerequisite'},
      {from:'compounding',to:'risk-return',type:'prerequisite'},
      {from:'compounding',to:'borrowing',type:'related'},
      {from:'scam-awareness',to:'x-misinfo',type:'related'},
      {from:'scam-awareness',to:'x-safety',type:'related'},
      {from:'tracking',to:'x-study',type:'related'},
      {from:'compounding',to:'x-data',type:'applies_in'}
    ],
    missions:[
      {
        id:'m1',num:1,title:'Where does money go?',
        make:'A one-week spend log, sorted into needs and wants.',
        boss:{title:'Boss: Budget Bazaar: Festival week',game:'budget-bazaar'},
        lessons:[
          {id:'l1',title:'Lesson 1: Needs vs wants',mins:15,skill:'needs-wants'},
          {id:'l2',title:'Lesson 2: Your first budget',mins:15,skill:'budgeting'},
          {id:'l3',title:'Lesson 3: UPI, cash and tracking',mins:15,skill:'tracking'}
        ]
      },
      {
        id:'m2',num:2,title:'Saving and growing',
        make:'A savings-goal plan with a date.',
        boss:{title:'Boss: Grow ₹1,000',game:'budget-bazaar'},
        lessons:[
          {id:'l4',title:'Lesson 1: Why save: goals and time',mins:15,skill:'saving-goals'},
          {id:'l5',title:'Lesson 2: Interest and compounding',mins:18,skill:'compounding'},
          {id:'l6',title:'Lesson 3: Risk and investing basics',mins:18,skill:'risk-return'}
        ]
      }
    ],
    comingSoon:{title:'Borrowing and staying safe',make:'A scam-proof money checklist for your family.'}
  },
  'critical-thinking':{
    skills:[
      {id:'fact-opinion',name:'Fact vs opinion',desc:'Separate verifiable evidence from personal beliefs or hype.',inCourse:true,layer:0,lessons:['Spot the claim']},
      {id:'source-check',name:'Source checking',desc:'Trace who published a claim and read laterally across sources.',inCourse:true,layer:0,lessons:['Lateral reading']},
      {id:'misinfo',name:'Spotting misinformation',desc:'Recognise emotional triggers and doctored screenshots.',inCourse:true,layer:1,lessons:['Lateral reading']},
      {id:'fallacies',name:'Logical fallacies',desc:'Catch false cause, bandwagon, and strawman arguments.',inCourse:true,layer:2,lessons:['Argument traps']},
      {id:'corr-cause',name:'Correlation vs causation',desc:'Notice when two trends happen together without one causing the other.',inCourse:true,layer:3,lessons:['Evidence check']},
      {id:'ethics',name:'Ethical choices',desc:'Weigh fairness, honesty, and long-term impact in tough calls.',inCourse:true,layer:3,lessons:['Real dilemmas']},
      {id:'x-scam',name:'Scam awareness',courseTitle:"Founders' Forge",desc:'Use skepticism to avoid financial and UPI scams.',inCourse:false},
      {id:'x-evidence',name:'Using evidence',courseTitle:'Discovery Delta',desc:'Test claims with fair experiments.',inCourse:false},
      {id:'x-ai',name:'AI literacy',courseTitle:'Bot Bay',desc:'Verify AI hallucinations before trusting them.',inCourse:false}
    ],
    links:[
      {from:'fact-opinion',to:'misinfo',type:'prerequisite'},
      {from:'source-check',to:'misinfo',type:'prerequisite'},
      {from:'misinfo',to:'fallacies',type:'prerequisite'},
      {from:'fallacies',to:'corr-cause',type:'prerequisite'},
      {from:'fallacies',to:'ethics',type:'related'},
      {from:'misinfo',to:'x-scam',type:'related'},
      {from:'source-check',to:'x-evidence',type:'applies_in'},
      {from:'misinfo',to:'x-ai',type:'applies_in'}
    ],
    missions:[
      {
        id:'m1',num:1,title:'Think like a detective',
        make:'A 3-step fact-check card for one viral forward.',
        boss:{title:'Boss: Decision Dojo: Viral Claim',game:'decision-dojo'},
        lessons:[
          {id:'l1',title:'Lesson 1: Spot the claim',mins:15,skill:'fact-opinion'},
          {id:'l2',title:'Lesson 2: Lateral reading',mins:15,skill:'misinfo'},
          {id:'l3',title:'Lesson 3: Argument traps',mins:15,skill:'fallacies'}
        ]
      },
      {
        id:'m2',num:2,title:'Evidence and ethics',
        make:'A balanced decision memo using the 10-10-10 filter.',
        boss:{title:'Boss: Decision Dojo: Tough Call',game:'decision-dojo'},
        lessons:[
          {id:'l4',title:'Lesson 1: Evidence check',mins:15,skill:'corr-cause'},
          {id:'l5',title:'Lesson 2: Real dilemmas',mins:18,skill:'ethics'}
        ]
      }
    ],
    comingSoon:{title:'Debate & steelmanning',make:'Present the strongest version of an opposing view.'}
  }
};

function getCourseBlueprint(slug){
  if(COURSE_BLUEPRINTS[slug])return COURSE_BLUEPRINTS[slug];
  const c=C(slug)||COURSES[0];
  const z=Z(c.track)||ZONES[0];
  const title=c.shortTitle||c.title;
  const crossTrack=ZONES.find(x=>x.slug!==z.slug)||ZONES[1];
  const s1=`${slug}-core`,s2=`${slug}-practice`,s3=`${slug}-apply`,s4=`${slug}-master`,x1=`${slug}-x1`,x2=`${slug}-x2`;
  return {
    skills:[
      {id:s1,name:`${title} basics`,desc:`Core mental model for ${title}.`,inCourse:true,layer:0,lessons:['Core foundations']},
      {id:s2,name:'Pattern & setup',desc:`Set up your first ${title} workflow cleanly.`,inCourse:true,layer:1,lessons:['Hands-on setup']},
      {id:s3,name:'Debugging & twist',desc:'Spot mistakes early and adapt when constraints change.',inCourse:true,layer:2,lessons:['Real-world twist']},
      {id:s4,name:'Project delivery',desc:`Ship your ${title} capstone artifact.`,inCourse:true,layer:3,lessons:['Capstone build']},
      {id:x1,name:'Critical thinking',courseTitle:"Leaders' Peak",desc:'Question assumptions and verify your work.',inCourse:false},
      {id:x2,name:crossTrack.name.split('&')[0].trim(),courseTitle:crossTrack.zone,desc:`Apply ${title} across ${crossTrack.zone}.`,inCourse:false}
    ],
    links:[
      {from:s1,to:s2,type:'prerequisite'},
      {from:s2,to:s3,type:'prerequisite'},
      {from:s3,to:s4,type:'prerequisite'},
      {from:s1,to:x1,type:'related'},
      {from:s4,to:x2,type:'applies_in'}
    ],
    missions:[
      {
        id:'m1',num:1,title:`Foundations of ${title}`,
        make:`A working starter exercise in ${title}.`,
        boss:{title:`Boss: ${title} Sprint`,game:z.slug==='business'?'startup-sprint':z.slug==='ai-data'?'bot-builder':z.slug==='creativity'?'say-it-better':'decision-dojo'},
        lessons:[
          {id:'l1',title:'Lesson 1: Core foundations',mins:15,skill:s1},
          {id:'l2',title:'Lesson 2: Hands-on setup',mins:15,skill:s2}
        ]
      },
      {
        id:'m2',num:2,title:`Apply ${title} in real life`,
        make:c.capstone,
        boss:{title:`Boss: ${title} Challenge`,game:z.slug==='business'?'budget-bazaar':'decision-dojo'},
        lessons:[
          {id:'l3',title:'Lesson 1: Real-world twist',mins:18,skill:s3},
          {id:'l4',title:'Lesson 2: Capstone build',mins:18,skill:s4}
        ]
      }
    ],
    comingSoon:{title:`${title} in the wild`,make:'Share your finished project in the Showcase.'}
  };
}
