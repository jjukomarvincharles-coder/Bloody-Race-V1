'use strict';
/* ===== BLOODY RACE · menus ===== */
const URLQ=new URLSearchParams(location.search);
function el(tag,attrs,kids){const e=document.createElement(tag);if(attrs)for(const k in attrs){const v=attrs[k];if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k==='text')e.textContent=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v!==false&&v!==undefined)e.setAttribute(k,v===true?'':v)}
 if(kids)for(const c of[].concat(kids)){if(c==null||c===false)continue;e.appendChild(typeof c==='string'?document.createTextNode(c):c)}return e}
const SCR={name:'',back:null};
function screen(name,kids,cls){const s=$('#screen');s.innerHTML='';SCR.name=name;s.className=(cls||'')+' on';for(const k of[].concat(kids))s.appendChild(k);$('#app').dataset.mode=RACE&&!paused?'race':RACE?'pause':'menu';return s}
function closeScreen(){const s=$('#screen');s.innerHTML='';s.className='';SCR.name='';$('#app').dataset.mode=RACE?'race':'menu'}
const click=()=>Aud.ui('click');
function btn(label,fn,cls,sub){return el('button',{class:'mb '+(cls||''),onclick:e=>{Aud.init();click();fn(e)}},[el('span',{text:label}),sub?el('small',{text:sub}):null])}
function head(title,back,right){return el('div',{class:'ph'},[back?el('button',{class:'bk',onclick:()=>{click();back()},'aria-label':'Back',html:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M15 5l-7 7 7 7"/></svg><span>BACK</span>'}):null,el('h2',{text:title}),el('div',{class:'pr'},right||[]),])}
function creditsChip(){return el('div',{class:'chip cr',html:'<i>CR</i><b>'+SAVE.credits.toLocaleString()+'</b>'})}
/* ----- garage preview management ----- */
function showGarage(){if(RACE)return;if(!GARV||GARV.id!==SAVE.sel)setGarageCar(SAVE.sel);$('#app').dataset.mode='menu'}
function toMenu(){cleanupRace();TS=1;paused=false;for(const k in hc)delete hc[k];garageEnv(SAVE.menuEnv||'sunset');GARV=null;setGarageCar(SAVE.sel);GAR.auto=true;GAR.dist=7.2;openTitle()}
function onRaceStart(){if(GARV&&GARV.view){DYN.remove(GARV.view.root);GARV=null;GAR.car=null}for(const k in hc)delete hc[k];const a=$('#abl');if(a)a.dataset.car='';paused=false;TS=1;closeScreen();$('#app').dataset.mode='race';applyAccess();Aud.init()}

/* ----- title placeholder ----- */
// The 4.0 command-deck implementation is installed by features/home-screen.js.
// Keep this declaration so the feature layer can replace the original entry point.
function openTitle(){showGarage()}


/* ----- event select ----- */
const EV={mode:'circuit',env:'sunset',rain:false,laps:0,diff:null,tactical:true,ai:null};
function openEvents(){showGarage();if(EV.diff===null)EV.diff=SET.difficulty;
 const M=MODES[EV.mode];const cards=el('div',{class:'cards'},Object.keys(MODES).map(k=>{const m=MODES[k];return el('button',{class:'card'+(k===EV.mode?' sel':''),onclick:()=>{click();EV.mode=k;EV.laps=0;EV.ai=null;if(m.tactical===true)EV.tactical=true;if(m.tactical===false)EV.tactical=false;openEvents()}},[el('small',{text:m.tag.toUpperCase()}),el('b',{text:m.name}),el('span',{text:m.desc})])}));
 const seg=(label,opts,get,set)=>el('div',{class:'seg'},[el('em',{text:label}),el('div',{},opts.map(o=>el('button',{class:get()===o[0]?'on':'',onclick:()=>{click();set(o[0]);openEvents()},text:o[1]})))]);
 const lapsOK=M.laps<90,aiOK=M.ai>0;const laps=EV.laps||M.laps;const ai=EV.ai===null?M.ai:EV.ai;
 const opts=el('div',{class:'opts'},[
  seg('ROAD',Object.keys(ROUTES).map(k=>[k,ROUTES[k].name]),()=>ROUTE,v=>{if(v!==ROUTE){try{localStorage.setItem('bloodyrace_route',v)}catch(e){}saveGame();location.reload()}}),
  seg('TIME OF DAY',[['sunset','Sunset'],['night','Night'],['day','Day']],()=>EV.env,v=>{EV.env=v;garageEnv(v);SAVE.menuEnv=v}),
  seg('WEATHER',[[false,'Dry'],[true,'Rain']],()=>EV.rain,v=>EV.rain=v),
  lapsOK?seg('LAPS',[[1,'1'],[2,'2'],[3,'3'],[5,'5']],()=>laps,v=>EV.laps=v):null,
  aiOK?seg('RIVALS',[[3,'3'],[5,'5'],[7,'7']],()=>ai,v=>EV.ai=v):null,
  aiOK||M.police?seg('DIFFICULTY',[[0,'Rookie'],[1,'Pro'],[2,'Elite'],[3,'Legend']],()=>EV.diff,v=>EV.diff=v):null,
  M.tactical==='opt'?seg('TACTICAL EQUIPMENT',[[true,'On'],[false,'Pure racing']],()=>EV.tactical,v=>EV.tactical=v):el('div',{class:'seg'},[el('em',{text:'EQUIPMENT'}),el('div',{},[el('button',{class:'on',text:M.tactical===true?'Tactical (required)':'Pure racing (fixed)'})])])]);
 const go=btn('START RACE',()=>{startRace({mode:EV.mode,env:EV.env,rain:EV.rain,laps:lapsOK?laps:undefined,ai:aiOK?ai:undefined,diff:EV.diff,tactical:EV.tactical})},'primary go');
 screen('events',[head('SELECT EVENT',openTitle,[creditsChip()]),cards,opts,el('div',{class:'foot'},[el('span',{class:'dim',text:'Car: '+carDef(SAVE.sel).name+' · PI '+perfIndex(SAVE.sel)}),btn('CHANGE CAR',()=>openGarage(openEvents),'sm'),go])],'wide')}

/* ----- career ----- */
function openCareer(){showGarage();const done=SAVE.career.done;
 const list=el('div',{class:'career'},CAREER.map((e,i)=>{const unlocked=i===0||done[CAREER[i-1].id];const M=MODES[e.mode];const goal=e.top?'Finish top '+e.top:e.score?'Score '+e.score.toLocaleString():'Win / survive';
  return el('div',{class:'ev'+(done[e.id]?' done':'')+(unlocked?'':' lock')},[el('div',{class:'num',text:String(i+1).padStart(2,'0')}),el('div',{class:'inf'},[el('small',{text:e.faction+' · '+M.name.toUpperCase()+' · '+({sunset:'SUNSET',night:'NIGHT',day:'DAY'})[e.env]+(e.rain?' · RAIN':'')}),el('b',{text:e.title}),el('span',{text:e.intro}),el('em',{text:'Goal: '+goal+' · Rival: '+e.rival+' · Reward: '+e.reward.toLocaleString()+' CR'})]),
   unlocked?btn(done[e.id]?'REPLAY':'START',()=>{garageEnv(e.env);SAVE.menuEnv=e.env;startRace({mode:e.mode,env:e.env,rain:e.rain,laps:e.laps<90?e.laps:undefined,ai:e.ai,diff:e.diff,tactical:true,career:e.id})},'sm'):el('div',{class:'lk',text:'LOCKED'})])}));
 screen('career',[head('THE BLACK CIRCUIT',openTitle,[creditsChip()]),el('p',{class:'lead',text:'Twelve events across five factions. Clear each to unlock the next. Rivals remember how you raced them.'}),list],'wide')}

/* ----- daily ----- */
function openDaily(){showGarage();const key=new Date().toISOString().slice(0,10);
 const rows=daily().map(i=>{const c=CHALLENGES[i];const d=SAVE.ch[key+c.id];return el('div',{class:'ev'+(d?' done':'')},[el('div',{class:'num',html:d?'✓':'★'}),el('div',{class:'inf'},[el('b',{text:c.t}),el('em',{text:'Reward '+c.r.toLocaleString()+' CR'+(d?' · completed today':'')})])])});
 screen('daily',[head('DAILY CHALLENGES',openTitle,[creditsChip()]),el('p',{class:'lead',text:'Three challenges rotate every day. Complete them in any race.'}),el('div',{class:'career'},rows),el('div',{class:'foot'},[btn('GO RACE',openEvents,'primary go')])],'wide')}

/* ----- garage ----- */
let GTAB='cars',GBACK=null;
function openGarage(back){if(back!==undefined&&typeof back==='function')GBACK=back;else if(!(back instanceof Function)&&SCR.name!=='garage')GBACK=openTitle;showGarage();GAR.auto=true;GAR.dist=7.2;renderGarage()}
function rebuildCar(){const y=GAR.yaw;setGarageCar(SAVE.sel);GAR.yaw=y;saveGame()}
function bar(label,v,max,extra){return el('div',{class:'sbar'},[el('em',{text:label}),el('i',{},[el('u',{style:'width:'+Math.min(100,v/max*100)+'%'})]),el('b',{text:extra||''})])}
function renderGarage(){const id=SAVE.sel,d=carDef(id),c=custOf(id),u=upOf(id);
 const tabs=el('div',{class:'tabs'},[['cars','CARS'],['paint','PAINT'],['parts','PARTS'],['tune','UPGRADES']].map(([k,n])=>el('button',{class:GTAB===k?'on':'',onclick:()=>{click();GTAB=k;renderGarage()},text:n})));
 const body=el('div',{class:'gbody'});
 const sw=(cur,set)=>el('div',{class:'sw'},PAINTS.map(p=>el('button',{class:'swc'+(cur.toLowerCase()===p?' on':''),style:'background:'+p,'aria-label':p,onclick:()=>{click();set(p)}})).concat([el('label',{class:'swc pick',title:'Custom colour'},[el('input',{type:'color',value:/^#[0-9a-f]{6}$/i.test(cur)?cur:'#ffffff',onchange:e=>set(e.target.value)})])]));
 const choice=(label,opts,cur,set)=>el('div',{class:'ch'},[el('em',{text:label}),el('div',{class:'chs'},opts.map(o=>el('button',{class:cur===o?'on':'',onclick:()=>{click();set(o)},text:String(o)})))]);
 if(GTAB==='cars'){
  body.appendChild(el('div',{class:'carlist'},CARDEFS.map(k=>{const own=SAVE.owned.includes(k.id);return el('button',{class:'ci'+(k.id===id?' sel':''),onclick:()=>{click();if(own){SAVE.sel=k.id;saveGame();setGarageCar(k.id)}else{SAVE.sel=k.id;GARV&&GARV.id!==k.id&&setGarageCar(k.id)}renderGarage()}},[el('small',{text:k.cls.toUpperCase()}),el('b',{text:k.name}),el('span',{text:own?'OWNED · PI '+perfIndex(k.id):k.price.toLocaleString()+' CR'})])})));
  const own=SAVE.owned.includes(id);body.appendChild(el('p',{class:'lead',text:d.desc}));
  [['TOP SPEED',d.stats.vmax*(1+.03*u.engine+.02*u.aero),100,Math.round(d.stats.vmax*3.6)+' km/h'],['ACCELERATION',d.stats.accel*(1+.04*u.engine),20,''],['GRIP',d.stats.grip*(1+.045*u.tires),1.3,''],['BRAKING',d.stats.brake*(1+.06*u.brakes),36,''],['ARMOUR',1/(d.stats.dmgRes||1),2.4,'']].forEach(s=>body.appendChild(bar(s[0],s[1],s[2],s[3])));
  body.appendChild(el('div',{class:'meta',html:'<span>DRIVE <b>'+d.drive+'</b></span><span>MASS <b>'+d.stats.mass+' kg</b></span><span>EQUIPMENT <b>'+d.abil.map(a=>ABIL[a].n).join(' · ')+'</b></span><span>PERFORMANCE INDEX <b>'+perfIndex(id)+'</b></span>'}));
  if(!own)body.appendChild(btn(SAVE.credits>=d.price?'BUY · '+d.price.toLocaleString()+' CR':'NEED '+(d.price-SAVE.credits).toLocaleString()+' MORE CR',()=>{if(SAVE.credits>=d.price){SAVE.credits-=d.price;SAVE.owned.push(id);saveGame();Aud.ui('buy');renderGarage()}},'primary'+(SAVE.credits>=d.price?'':' dis')));
  body.appendChild(btn('REV ENGINE',()=>{Aud.init();Aud.rev()},'sm'))}
 else if(!SAVE.owned.includes(id)){body.appendChild(el('p',{class:'lead',text:'Buy this car in the Cars tab to customise it.'}))}
 else if(GTAB==='paint'){
  body.appendChild(el('em',{class:'lab',text:'BODY COLOUR'}));body.appendChild(sw(c.color,v=>{setCust(id,'color',v);rebuildCar();renderGarage()}));
  body.appendChild(el('em',{class:'lab',text:'ACCENT COLOUR'}));body.appendChild(sw(c.color2,v=>{setCust(id,'color2',v);rebuildCar();renderGarage()}));
  body.appendChild(choice('FINISH',FINISHES,c.finish,v=>{setCust(id,'finish',v);rebuildCar();renderGarage()}));
  body.appendChild(choice('LIVERY',LIVERIES,c.livery,v=>{setCust(id,'livery',v);rebuildCar();renderGarage()}));
  body.appendChild(el('div',{class:'ch'},[el('em',{text:'RACE NUMBER'}),el('input',{class:'txt',type:'text',maxlength:'3',value:String(c.num===undefined?'':c.num),onchange:e=>{setCust(id,'num',e.target.value);rebuildCar()}})]));
  body.appendChild(el('div',{class:'ch'},[el('em',{text:'LICENCE PLATE'}),el('input',{class:'txt',type:'text',maxlength:'12',value:c.plate||'',onchange:e=>{setCust(id,'plate',e.target.value.toUpperCase());rebuildCar()}})]))}
 else if(GTAB==='parts'){
  body.appendChild(choice('WHEELS',WHEELS,c.wheel,v=>{setCust(id,'wheel',v);rebuildCar();renderGarage()}));
  body.appendChild(el('em',{class:'lab',text:'RIM COLOUR'}));body.appendChild(sw(c.rim,v=>{setCust(id,'rim',v);rebuildCar();renderGarage()}));
  body.appendChild(choice('REAR WING',WINGS,c.wing,v=>{setCust(id,'wing',v);rebuildCar();renderGarage()}));
  body.appendChild(choice('UNDERGLOW',['off','on'],c.glowOn?'on':'off',v=>{setCust(id,'glowOn',v==='on');rebuildCar();renderGarage()}));
  body.appendChild(el('em',{class:'lab',text:'UNDERGLOW COLOUR'}));body.appendChild(sw(c.glow,v=>{setCust(id,'glow',v);setCust(id,'glowOn',true);rebuildCar();renderGarage()}))}
 else{
  body.appendChild(el('p',{class:'lead',text:'Upgrades change real handling values in the sim. Each part has three levels.'}));
  UPG.forEach(p=>{const lv=u[p.k];const cost=UPG_COST[lv];body.appendChild(el('div',{class:'up'},[el('div',{},[el('b',{text:p.n}),el('span',{text:p.d}),el('div',{class:'pips'},[0,1,2].map(i=>el('i',{class:i<lv?'on':''}))) ]),lv>=3?el('em',{class:'max',text:'MAX'}):btn(cost.toLocaleString()+' CR',()=>{if(SAVE.credits>=cost){SAVE.credits-=cost;(SAVE.up[id]=SAVE.up[id]||{})[p.k]=lv+1;saveGame();Aud.ui('buy');renderGarage()}else toastMenu('Not enough credits')},'sm'+(SAVE.credits>=cost?'':' dis'))]))});
  body.appendChild(bar('PERFORMANCE INDEX',perfIndex(id),100,String(perfIndex(id))))}
 const light=el('div',{class:'light'},[el('em',{text:'LIGHTING'})].concat([['sunset','Sunset'],['night','Night'],['day','Day']].map(([k,n])=>el('button',{class:ENVN===k?'on':'',onclick:()=>{click();garageEnv(k);SAVE.menuEnv=k;if(GARV)GARV.view.headPoolMat.color[3]=k==='night'?.5:.2;renderGarage()},text:n}))));
 screen('garage',[head('GARAGE',()=>{(GBACK||openTitle)();GBACK=null},[creditsChip()]),tabs,body,light,el('div',{class:'hint',text:'Drag to orbit · scroll to zoom'})],'garage')}
function toastMenu(t){const s=$('#screen');const d=el('div',{class:'mtoast',text:t});s.appendChild(d);setTimeout(()=>d.remove(),1400)}

/* ----- settings ----- */
function renderSettings(){const back=SCR.back||openTitle;const root=el('div',{class:'set'});
 const sec=(t)=>root.appendChild(el('h3',{text:t}));
 const save=()=>{saveGame();applyAccess()};
 const tog=(label,get,set,note)=>root.appendChild(el('label',{class:'row'},[el('span',{text:label,title:note||''}),el('input',{type:'checkbox',checked:get(),onchange:e=>{set(e.target.checked);save();Aud.ui('click')}}),el('i',{class:'sl'})]));
 const sel=(label,opts,get,set)=>root.appendChild(el('div',{class:'row'},[el('span',{text:label}),el('select',{onchange:e=>{const v=e.target.value;set(isNaN(+v)||v===''?v:+v);save()}},opts.map(o=>el('option',{value:String(o[0]),selected:String(get())===String(o[0]),text:o[1]})))]));
 const rng=(label,get,set,min,max,step,fmt)=>{const out=el('b',{text:fmt?fmt(get()):get().toFixed(2)});root.appendChild(el('div',{class:'row'},[el('span',{text:label}),el('input',{type:'range',min,max,step,value:get(),oninput:e=>{set(+e.target.value);out.textContent=fmt?fmt(+e.target.value):(+e.target.value).toFixed(2);Aud.vol&&Aud.vol()},onchange:save}),out]))};
 sec('GRAPHICS');sel('Quality preset',[['low','Low'],['medium','Medium'],['high','High'],['ultra','Ultra'],['cinematic','Cinematic']],()=>SET.gfx,v=>{SET.gfx=v;applyGfx();resize()});
 tog('Auto resolution (keeps frame rate smooth)',()=>SET.autoRes!==false,v=>SET.autoRes=v);tog('Show FPS counter',()=>!!SET.fps,v=>SET.fps=v);tog('Motion blur / speed lines',()=>SET.blur,v=>SET.blur=v);tog('Camera shake',()=>SET.shake,v=>SET.shake=v);tog('Screen flash effects',()=>SET.flash,v=>SET.flash=v,'Turn off to reduce flashing');
 rng('Field of view',()=>SET.fovAdd,v=>SET.fovAdd=v,-10,20,1,v=>(v>0?'+':'')+v+'°');rng('Camera distance',()=>SET.camDist,v=>SET.camDist=v,.8,1.4,.05);
 sec('AUDIO');for(const[k,n]of[['master','Master'],['engine','Engine'],['music','Music'],['sfx','Effects'],['voice','Rival voice'],['ui','Interface']])rng(n,()=>SET.vol[k],v=>SET.vol[k]=v,0,1,.05,v=>Math.round(v*100)+'%');
 sec('DRIVING & ASSISTS');sel('Transmission',[[1,'Automatic'],[0,'Manual (X / Z)']],()=>SET.auto?1:0,v=>SET.auto=!!v);tog('Anti-lock brakes',()=>SET.assist.abs,v=>SET.assist.abs=v);tog('Traction control',()=>SET.assist.tc,v=>SET.assist.tc=v);tog('Stability control',()=>SET.assist.stab,v=>SET.assist.stab=v);
 rng('Steering sensitivity',()=>SET.steerSens,v=>SET.steerSens=v,.5,1.5,.05);sel('Units',[['kmh','km/h'],['mph','mph']],()=>SET.units,v=>SET.units=v);sel('Default difficulty',[[0,'Rookie'],[1,'Pro'],[2,'Elite'],[3,'Legend']],()=>SET.difficulty,v=>{SET.difficulty=v;EV.diff=v});
 sec('WORLD');tog('Traffic',()=>SET.traffic,v=>SET.traffic=v);tog('Dynamic events (tunnel lights, patrols, helicopter)',()=>SET.dynamic,v=>SET.dynamic=v);tog('Controller vibration',()=>SET.vib,v=>SET.vib=v);
 sec('ACCESSIBILITY');rng('Interface size',()=>SET.uiScale,v=>{SET.uiScale=v;applyAccess()},.8,1.5,.05,v=>Math.round(v*100)+'%');tog('Colour-blind friendly palette',()=>SET.cb,v=>SET.cb=v);tog('Subtitles for rival and system voice',()=>SET.subs,v=>SET.subs=v);
 tog('Optional rubber-banding (off = fully fair AI)',()=>SET.rubber,v=>SET.rubber=v,'Rubber-banding is disabled by default. Enabling it lets trailing AI cars catch up slightly.');
 sec('CONTROLS (click to rebind)');const grid=el('div',{class:'binds'});for(const k in BINDNAMES)grid.appendChild(el('button',{class:'bind'+(REBIND===k?' wait':''),onclick:()=>{click();REBIND=k;renderSettings()}},[el('span',{text:BINDNAMES[k]}),el('b',{text:REBIND===k?'press a key…':BIND[k].map(c=>c.replace('Key','').replace('Arrow','')).join(' / ')})]));root.appendChild(grid);
 root.appendChild(el('div',{class:'foot'},[btn('RESET CONTROLS',()=>{try{localStorage.removeItem('bloodyrace_bind')}catch(e){}Object.assign(BIND,{thr:['KeyW','ArrowUp'],brk:['KeyS','ArrowDown'],left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],hb:['Space'],nit:['ShiftLeft','ShiftRight'],ab0:['KeyQ'],ab1:['KeyE'],ab2:['KeyR'],cam:['KeyC'],reset:['KeyT','Backspace'],pause:['Escape','KeyP'],up:['KeyX'],down:['KeyZ']});renderSettings()},'sm'),el('span',{class:'dim',text:'Gamepad: RT/LT drive, left stick steer, A nitro, B handbrake, X/Y/RB abilities, LB camera'})]));
 const keep=$('#screen .set');const top=keep?keep.scrollTop:0;
 screen('settings',[head('SETTINGS',()=>{REBIND=null;saveGame();back()}),root],'wide');const n=$('#screen .set');if(n)n.scrollTop=top}

/* ----- pause ----- */
function openPause(){SCR.back=openPause;screen('pause',[el('div',{class:'pausebox'},[el('h2',{text:'PAUSED'}),el('p',{class:'dim',text:MODES[RACE.mode].name+' · '+({sunset:'Sunset',night:'Night',day:'Day'})[ENVN]+(RACE.rain?' · Rain':'')}),
 btn('RESUME',()=>togglePause(),'primary'),btn('RESTART',()=>{paused=false;const c=RACE.cfg;startRace(c)},''),btn('SETTINGS',()=>renderSettings(),''),btn('QUIT TO MENU',()=>toMenu(),'')])],'pausescr')}

/* ----- results ----- */
function openResults(rw){const r=RACE,S=r.stats,info=r.end||{};const m=r.mode;
 let title,sub;
 if(m==='pursuit'){title=info.win?'ESCAPED':info.busted?'BUSTED':'WRECKED';sub=info.win?'Heat '+(r.maxHeat||1)+' shaken off':'The police closed the net'}
 else if(m==='drift'||m==='stunt'){title='TIME';sub=Math.round(r.score).toLocaleString()+' points'}
 else if(m==='elim'){title=info.lastStanding?'LAST CAR STANDING':'ELIMINATED';sub=info.lastStanding?'You survived':'Knocked out'}
 else if(m==='trial'){title='LAP COMPLETE';sub='Best lap '+fmtTime(SAVE.best.trial)}
 else{title=S.pos===1?'VICTORY':ord(S.pos)+' PLACE';sub='of '+(r.ai.length+1)+' · '+fmtTime(r.raceT)}
 const rows=rw.rows.map(x=>el('li',{},[el('span',{text:x[0]}),el('b',{text:'+'+x[1].toLocaleString()})]));
 const objs=r.objs.map(o=>el('li',{class:o.done?'ok':''},[el('i',{}),el('span',{text:o.text})]));
 const cm=r.careerMsg==='cleared'?el('div',{class:'badge ok',text:'BLACK CIRCUIT EVENT CLEARED'}):r.careerMsg==='failed'?el('div',{class:'badge bad',text:'EVENT GOAL NOT MET'}):null;
 screen('results',[el('div',{class:'resbox'},[el('small',{class:'dim',text:'RACE RESULTS'}),el('h1',{class:S.pos===1&&r.ai.length||info.win?'gold':'',text:title}),el('p',{class:'sub',text:sub}),cm,
  el('div',{class:'cols'},[el('div',{},[el('h4',{text:'EARNINGS'}),el('ul',{class:'rows'},rows.concat([el('li',{class:'tot'},[el('span',{text:'TOTAL'}),el('b',{text:'+'+rw.total.toLocaleString()+' CR'})])]))]),el('div',{},[el('h4',{text:'OBJECTIVES'}),el('ul',{class:'objs'},objs),el('h4',{text:'STATS'}),el('ul',{class:'rows'},[[ 'Top speed',Math.round(S.top*3.6)+' km/h'],['Near misses',S.near],['Overtakes',S.over],['Body condition',Math.round(S.body*100)+'%']].map(x=>el('li',{},[el('span',{text:x[0]}),el('b',{text:String(x[1])})])))])]),
  el('div',{class:'foot'},[btn('RACE AGAIN',()=>{startRace(r.cfg)},'primary'),btn('GARAGE',()=>{const c=r.cfg;toMenuQuiet();openGarage(openTitle)},'sm'),btn('MENU',()=>toMenu(),'sm')])])],'resscr');Aud.ui('good')}
function toMenuQuiet(){cleanupRace();TS=1;paused=false;for(const k in hc)delete hc[k];garageEnv(SAVE.menuEnv||'sunset');GARV=null;setGarageCar(SAVE.sel)}

/* ----- garage orbit input ----- */
(function(){let d=null,lx=0,ly=0;const g=()=>$('#gl');
 addEventListener('pointerdown',e=>{if(RACE||e.target!==g())return;d=e.pointerId;lx=e.clientX;ly=e.clientY;GAR.auto=false});
 addEventListener('pointermove',e=>{if(d!==e.pointerId)return;GAR.yaw-=(e.clientX-lx)*.008;GAR.pitch=clamp(GAR.pitch+(e.clientY-ly)*.006,-.05,.9);lx=e.clientX;ly=e.clientY});
 addEventListener('pointerup',e=>{if(d===e.pointerId)d=null});
 addEventListener('wheel',e=>{if(RACE)return;GAR.dist=clamp(GAR.dist+e.deltaY*.005,4.2,12)},{passive:true});
 addEventListener('pointerdown',()=>Aud.init(),{once:true})})();
addEventListener('load',()=>boot());

