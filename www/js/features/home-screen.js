/* Bloody Race 4.0 — redesigned command deck and player-facing screens. */
'use strict';

function brSafeAccent(value){ return /^#[0-9a-f]{6}$/i.test(String(value||'')) ? value : '#ff343d'; }
function brHomeNav(label, action){ return el('button',{type:'button',onclick:()=>{click();action();},text:label}); }
function brHomeCta(label, action, primary=false, note=''){
  return el('button',{type:'button',class:'home-cta'+(primary?' primary':''),onclick:()=>{Aud.init();click();action();}},[
    el('span',{text:primary?'↗':'›'}),el('b',{text:label}),note?el('small',{text:note}):null
  ]);
}
function brStat(label,value){ return el('div',{class:'home-fast-stat'},[el('b',{text:String(value)}),el('small',{text:label})]); }
function brMeter(label,value,max){
  const pct=Math.max(5,Math.min(100,(value/max)*100));
  return el('div',{class:'home-meter'},[
    el('span',{text:label}),el('i',{},[el('b',{style:'width:'+pct+'%'})]),el('strong',{text:String(Math.round(value))})
  ]);
}

function openContracts(){
  showGarage();
  const contracts=brActiveContracts();
  const rows=contracts.map(contract=>{
    const p=brContractProgress(contract);
    return el('article',{class:'contract-card'+(p.complete?' complete':'')},[
      el('div',{class:'contract-card-head'},[
        el('small',{text:'SPONSOR CONTRACT · '+contract.unit}),
        el('span',{class:'contract-state',text:p.complete?'REWARDED':'IN PROGRESS'})
      ]),
      el('h3',{text:contract.title}),
      el('p',{text:contract.desc}),
      el('div',{class:'contract-progress'},[el('i',{style:'width:'+Math.min(100,p.value/contract.target*100)+'%'})]),
      el('div',{class:'contract-card-foot'},[
        el('span',{text:p.value.toLocaleString()+' / '+contract.target.toLocaleString()}),
        el('span',{text:'+'+contract.reward.toLocaleString()+' CR · +'+contract.xp+' XP'})
      ])
    ]);
  });
  screen('contracts',[
    head('SPONSOR CONTRACTS',openTitle,[creditsChip()]),
    el('p',{class:'contracts-intro',text:'A rotating local contract board. Progress carries across races on this device and refreshes each contract week. Completing a contract grants credits and driver XP.'}),
    el('div',{class:'contract-grid'},rows),
    el('div',{class:'foot'},[el('span',{class:'dim',text:'CONTRACT CYCLE · '+SAVE.contracts.cycle}),btn('RACE FOR REWARDS',openEvents,'primary go')])
  ],'wide contracts-screen');
}

function openDriverRecord(){
  showGarage();
  const p=brProfileProgress();
  const races=SAVE.stats.races||0, wins=SAVE.stats.wins||0;
  const owned=(SAVE.owned||[]).length;
  const pct=races?Math.round(wins/races*100):0;
  const xpbar=el('section',{class:'profile-xp'},[
    el('div',{class:'profile-xp-line'},[
      el('b',{text:'DRIVER LEVEL '+p.level}),
      el('span',{text:p.into.toLocaleString()+' / '+p.needed.toLocaleString()+' XP'})
    ]),el('div',{class:'contract-progress'},[el('i',{style:'width:'+p.pct+'%'})])
  ]);
  const stats=[
    ['RACES ENTERED',races],['RACE WINS',wins],['WIN RATE',pct+'%'],['DISTANCE DRIVEN',(SAVE.stats.km||0).toFixed(1)+' km'],['GARAGE SIZE',owned+' / '+CARDEFS.length],['CREDITS',SAVE.credits.toLocaleString()]
  ].map(([label,value])=>el('div',{class:'profile-stat'},[el('small',{text:label}),el('b',{text:String(value)})]));
  screen('driver-record',[
    head('DRIVER RECORD',openTitle,[creditsChip()]),
    xpbar,
    el('div',{class:'profile-summary'},stats),
    el('p',{class:'lead',text:'Your progress is saved locally on this device. No online account or server connection is required.'}),
    el('div',{class:'foot'},[btn('SPONSOR CONTRACTS',openContracts,'sm'),btn('OPEN GARAGE',()=>openGarage(openTitle),'primary go')])
  ],'wide');
}

openTitle = function(){
  showGarage();
  const q=URLQ.get('autostart');
  if(q&&!openTitle.done){
    openTitle.done=1;
    const cfg={mode:q,env:URLQ.get('env')||'sunset',rain:URLQ.get('rain')==='1',laps:+URLQ.get('laps')||undefined,ai:URLQ.has('ai')?+URLQ.get('ai'):undefined,diff:1,tactical:true};
    if(URLQ.get('car')){SAVE.sel=URLQ.get('car');if(!SAVE.owned.includes(SAVE.sel))SAVE.owned.push(SAVE.sel)}
    garageEnv(cfg.env);startRace(cfg);return;
  }

  brEnsureContracts();
  const car=carDef(SAVE.sel), stats=car.stats, p=brProfileProgress();
  const accent=brSafeAccent(custOf(car.id).color2||car.color2);
  const route=ROUTES[ROUTE]||ROUTES.coast;
  const todayKey=new Date().toISOString().slice(0,10);
  const today=daily();
  const doneToday=today.filter(i=>SAVE.ch[todayKey+CHALLENGES[i].id]).length;
  const active=brActiveContracts();
  const contract=active[0], cp=brContractProgress(contract);
  const garageOwn=SAVE.owned.includes(car.id);
  const raceCount=SAVE.stats.races||0, winCount=SAVE.stats.wins||0;

  const header=el('header',{class:'home-top'},[
    el('div',{class:'home-brand'},[
      el('b',{text:'BLOODY'}),el('i',{text:'RACE'}),el('small',{text:'REDLINE REBORN · V4.0'})
    ]),
    el('nav',{class:'home-nav','aria-label':'Main navigation'},[
      brHomeNav('WORLD TOUR',openEvents),
      brHomeNav('BLACK CIRCUIT',openCareer),
      brHomeNav('CONTRACTS',openContracts),
      brHomeNav('GARAGE',()=>openGarage(openTitle)),
      brHomeNav('SETTINGS',()=>{SCR.back=openTitle;renderSettings()})
    ]),
    el('div',{class:'home-account'},[
      el('button',{type:'button',onclick:()=>{click();openDriverRecord();}},[
        el('small',{text:'DRIVER RANK'}),el('b',{text:'LVL '+p.level})
      ]),
      el('button',{type:'button',onclick:()=>{click();openDriverRecord();}},[
        el('small',{text:'CREDITS'}),el('b',{text:SAVE.credits.toLocaleString()+' CR'})
      ])
    ])
  ]);

  const hero=el('section',{class:'home-hero'},[
    el('div',{class:'home-eyebrow'},[el('i',{class:'home-live-dot'}),el('span',{text:'THE BLACK CIRCUIT · DRIVER CAMPAIGN'})]),
    el('h1',{class:'home-title',html:'BLOODY<span>RACE</span>'}),
    el('p',{class:'home-subtitle',text:'Build your machine. Break the pack. Earn your place in the underground racing hierarchy. Every corner is a decision. Every rival remembers.'}),
    el('div',{class:'home-actions'},[
      brHomeCta('ENTER WORLD TOUR',openEvents,true,'Choose your event'),
      brHomeCta('SOLO TEST DRIVE',()=>startRace({mode:'trial',env:SAVE.menuEnv||'sunset',rain:false,laps:1,ai:0,diff:SET.difficulty,tactical:false}),false,'One clean lap')
    ]),
    el('div',{class:'home-fast-stats'},[
      brStat('RACES',raceCount),brStat('VICTORIES',winCount),brStat('WIN RATE',raceCount?Math.round(winCount/raceCount*100)+'%':'—')
    ])
  ]);

  const bars=el('div',{class:'home-bars'},[
    brMeter('TOP SPEED',stats.vmax,110),
    brMeter('ACCELERATION',stats.accel,22),
    brMeter('CORNERING',stats.grip,1.3),
    brMeter('BRAKING',stats.brake,38)
  ]);
  const ride=el('section',{class:'home-ride',style:'--home-accent:'+accent},[
    el('div',{class:'home-ride-head'},[
      el('span',{class:'home-label',text:'CURRENT MACHINE'}),
      el('span',{class:'home-vehicle-class',text:car.cls.toUpperCase()})
    ]),
    el('h2',{class:'home-car-name',text:car.name}),
    el('p',{class:'home-car-desc',text:car.desc}),
    el('div',{class:'home-ride-meta'},[
      el('div',{},[el('b',{text:String(perfIndex(car.id))}),el('small',{text:'PERFORMANCE INDEX'})]),
      el('div',{},[el('b',{text:Math.round(stats.vmax*3.6)+' km/h'}),el('small',{text:'BASE TOP SPEED'})])
    ]),
    bars,
    el('div',{class:'home-ride-footer'},[
      el('span',{text:(garageOwn?'OWNED MACHINE':'PREVIEW MACHINE')+' · '+route.name.toUpperCase()}),
      el('button',{class:'home-link',type:'button',onclick:()=>{click();openGarage(openTitle);}})
    ])
  ]);
  // Replace the final child with a labelled control. Keeping it as a real button
  // allows keyboard and touch navigation with the same behaviour.
  ride.querySelector('.home-link').textContent='CUSTOMISE VEHICLE  ↗';

  const bottom=el('section',{class:'home-bottom','aria-label':'Race hub'},[
    el('button',{class:'home-tile',type:'button',onclick:()=>{click();openCareer();}},[
      el('small',{text:'CAREER · '+Object.keys(SAVE.career.done||{}).length+'/'+CAREER.length+' CLEARED'}),
      el('b',{text:'THE BLACK CIRCUIT'}),el('span',{text:CAREER.length+' authored events, faction rivals and championship rewards.'}),el('i',{class:'home-tile-arrow',text:'↗'})
    ]),
    el('button',{class:'home-tile',type:'button',onclick:()=>{click();openContracts();}},[
      el('small',{text:'WEEKLY SPONSOR BOARD'}),
      el('b',{text:contract.title}),el('span',{text:cp.complete?'Contract secured · rewards claimed':cp.value+'/'+contract.target+' '+contract.unit.toLowerCase()+' · '+contract.reward.toLocaleString()+' CR'}),el('i',{class:'home-tile-arrow',text:'↗'})
    ]),
    el('button',{class:'home-tile',type:'button',onclick:()=>{click();openDaily();}},[
      el('small',{text:'DAILY CHALLENGES'}),
      el('b',{text:doneToday+' / '+today.length+' COMPLETE'}),el('span',{text:'Fresh objectives and credits every day.'}),el('i',{class:'home-tile-arrow',text:'↗'})
    ]),
    el('button',{class:'home-tile',type:'button',onclick:()=>{click();openDriverRecord();}},[
      el('small',{text:'DRIVER DEVELOPMENT'}),
      el('b',{text:'LEVEL '+p.level+' · '+p.xp.toLocaleString()+' XP'}),el('span',{text:p.into.toLocaleString()+' / '+p.needed.toLocaleString()+' XP to next rank.'}),el('i',{class:'home-tile-arrow',text:'↗'})
    ])
  ]);
  const wrapper=el('div',{class:'home-main'},[hero,ride]);
  screen('title',[header,wrapper,bottom,el('div',{class:'home-foot',text:'OFFLINE CAREER · LOCAL SAVE · BUILT FOR CONTROLLER / TOUCH / KEYBOARD'})],'home-screen');
};

