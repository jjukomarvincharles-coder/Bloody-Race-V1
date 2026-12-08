'use strict';
/* ===== BLOODY RACE · data, save, race director ===== */
const CARDEFS=[
 {id:'wraith',name:'Wraith GT-X',cls:'Hypercar',style:'wedge',price:0,color:'#0e1014',color2:'#ff2d34',livery:'stripe2',wing:'big',wheel:'turbine',glow:'#2a6bff',num:7,drive:'AWD',stats:{vmax:94,accel:17,grip:1.12,brake:32,mass:1450,drive:'AWD',dmgRes:1},abil:['pulse','guard','trac'],snd:'v10',desc:'Carbon-tubbed hypercar. Brutal acceleration, narrow grip window.'},
 {id:'halcyon',name:'Halcyon R',cls:'Modern Supercar',style:'wedge',price:16000,color:'#c9d3df',color2:'#2c8dff',livery:'stripe1',wing:'gt',wheel:'five',glow:'#7a5cff',num:11,drive:'AWD',finish:'pearl',spec:{L:4.5,W:1.97},stats:{vmax:90,accel:16.2,grip:1.2,brake:33,mass:1380,drive:'AWD',dmgRes:1},abil:['pulse','trac','guard'],snd:'v8',desc:'Balanced and forgiving. The cornering benchmark.'},
 {id:'brutus',name:'Brutus V8',cls:'Muscle',style:'muscle',price:11000,color:'#c9141c',color2:'#101010',livery:'stripe2',wing:'duck',wheel:'multi',glow:'#ff3b2d',num:69,drive:'RWD',stats:{vmax:86,accel:17.4,grip:.98,brake:28,mass:1750,drive:'RWD',dmgRes:1.05},abil:['pulse','guard','trac'],snd:'big',desc:'Rear-driven, loud and slidey. Drifts without asking.'},
 {id:'dune',name:'Dune Fang',cls:'Rally',style:'hatch',price:13000,color:'#e8a020',color2:'#111111',livery:'chevron',wing:'duck',wheel:'mesh',glow:'#ffae2d',num:23,drive:'AWD',stats:{vmax:78,accel:15.6,grip:1.17,brake:28,mass:1300,drive:'AWD',dmgRes:1},abil:['trac','guard','pulse'],snd:'rally',desc:'Short wheelbase AWD. Best grip on wet tarmac.'},
 {id:'voltara',name:'Voltara E1',cls:'Electric',style:'ev',price:24000,color:'#e8ecf2',color2:'#2c8dff',livery:'none',wing:'none',wheel:'disc',glow:'#2cf0ff',num:'',drive:'AWD',finish:'pearl',stats:{vmax:88,accel:18.6,grip:1.08,brake:30,mass:1900,drive:'AWD',dmgRes:1,ev:true},abil:['pulse','ghost','trac'],snd:'ev',desc:'Instant torque and Ghost Line. Heavy in the corners.'},
 {id:'ironclad',name:'Ironclad XR',cls:'Armored',style:'armor',price:21000,color:'#3a4048',color2:'#8a1a1a',livery:'hex',wing:'none',wheel:'mesh',glow:'#ff2d34',num:'',drive:'AWD',finish:'matte',stats:{vmax:70,accel:12,grip:.92,brake:26,mass:3200,drive:'AWD',dmgRes:.45},abil:['guard','pulse','trac'],snd:'diesel',desc:'Reinforced panels take less than half the damage.'},
 {id:'interceptor',name:'Interceptor-9',cls:'Pursuit',style:'muscle',price:29000,color:'#0b0d11',color2:'#f4f4f4',livery:'split',wing:'duck',wheel:'five',glow:'#2d6bff',num:9,drive:'RWD',stats:{vmax:89,accel:16.8,grip:1.07,brake:31,mass:1650,drive:'RWD',dmgRes:1.1},abil:['pulse','guard','ghost'],snd:'big',bar:true,desc:'Pursuit-grade chassis with a light bar and Ghost Line.'},
 {id:'kaiju',name:'Skyrail Kaiju R34',cls:'Tuner Legend',style:'muscle',price:26000,color:'#2c5db8',color2:'#d9dde4',livery:'stripe1',wing:'gt',wheel:'multi',glow:'#2c8dff',num:34,drive:'AWD',finish:'pearl',spec:{L:4.55,W:1.84,H:1.28},stats:{vmax:88,accel:16.6,grip:1.18,brake:32,mass:1560,drive:'AWD',dmgRes:1},abil:['trac','pulse','guard'],snd:'i6',desc:'Inspired by 90s Japanese turbo legends. Twin-turbo six, AWD grip and a big wing.'},
 {id:'rotor',name:'Kensei Rotor RX',cls:'Rotary Coupe',style:'wedge',price:19000,color:'#f2f2ee',color2:'#d71c26',livery:'chevron',wing:'gt',wheel:'five',glow:'#ff3b2d',num:7,drive:'RWD',finish:'gloss',spec:{L:4.3,W:1.82,H:1.2},stats:{vmax:84,accel:16.2,grip:1.14,brake:30,mass:1280,drive:'RWD',dmgRes:1},abil:['pulse','trac','guard'],snd:'rotary',desc:'Light rear-drive coupe with a screaming rotary. Rewards smooth hands.'},
 {id:'cavallo',name:'Corsa Cavallo F8',cls:'Italian Supercar',style:'wedge',price:58000,color:'#c9141c',color2:'#f4f4f4',livery:'stripe1',wing:'gt',wheel:'multi',glow:'#ff2d34',num:8,drive:'RWD',finish:'gloss',spec:{L:4.5,W:1.98,H:1.12},stats:{vmax:96,accel:17.6,grip:1.16,brake:34,mass:1380,drive:'RWD',dmgRes:1},abil:['pulse','guard','trac'],snd:'v8f',desc:'Mid-engine prancing-horse energy. Flat-plane V8 wails to 9,000 rpm.'},
 {id:'toro',name:'Raging Toro SVX',cls:'Wedge Supercar',style:'wedge',price:74000,color:'#f0c010',color2:'#111111',livery:'split',wing:'big',wheel:'turbine',glow:'#ffd23a',num:12,drive:'AWD',finish:'satin',spec:{L:4.78,W:2.06,H:1.1},stats:{vmax:98,accel:17.8,grip:1.15,brake:33,mass:1550,drive:'AWD',dmgRes:1},abil:['pulse','guard','trac'],snd:'v12',desc:'Sharp-edged V12 bull. Enormous top speed, wide and hard to place.'},
 {id:'chirone',name:'Bugarri Chirone 16.4',cls:'Hyper GT',style:'wedge',price:120000,color:'#16233f',color2:'#c9ced6',livery:'split',wing:'big',wheel:'turbine',glow:'#7a9bff',num:16,drive:'AWD',finish:'carbon',spec:{L:4.55,W:2.04,H:1.19},stats:{vmax:104,accel:18.2,grip:1.2,brake:35,mass:1990,drive:'AWD',dmgRes:1},abil:['pulse','ghost','trac'],snd:'w16',desc:'Quad-turbo W16 monster. The fastest car on the coast, and the heaviest to stop.'},
 {id:'stallion',name:'Stallion Mach-S',cls:'Pony Muscle',style:'muscle',price:15000,color:'#1f3f8a',color2:'#f4f4f4',livery:'stripe2',wing:'duck',wheel:'mesh',glow:'#2c8dff',num:64,drive:'RWD',spec:{L:4.8,W:1.9,H:1.3},stats:{vmax:85,accel:16.8,grip:1.0,brake:28,mass:1700,drive:'RWD',dmgRes:1.05},abil:['pulse','guard','trac'],snd:'v8',desc:'Classic fastback pony car. Loud, fun and happy sideways.'},
 {id:'hellion',name:'Vengeance Hellion SRT',cls:'Supercharged Muscle',style:'muscle',price:42000,color:'#14161a',color2:'#ff6a13',livery:'stripe2',wing:'duck',wheel:'five',glow:'#ff6a13',num:707,drive:'RWD',finish:'matte',spec:{L:5.05,W:2.0,H:1.4},stats:{vmax:90,accel:18.0,grip:.97,brake:29,mass:2050,drive:'RWD',dmgRes:1.1},abil:['pulse','guard','trac'],snd:'blower',desc:'Supercharged V8 whine and 700 horsepower to the rear wheels. Hold on.'},
 {id:'nine11',name:'Stuttgart 9-Eleven Turbo',cls:'Rear-Engine GT',style:'wedge',price:46000,color:'#c9d3df',color2:'#111111',livery:'none',wing:'duck',wheel:'turbine',glow:'#ffffff',num:11,drive:'RWD',finish:'pearl',spec:{L:4.5,W:1.88,H:1.3},stats:{vmax:90,accel:17.2,grip:1.19,brake:33,mass:1560,drive:'RWD',dmgRes:1},abil:['trac','pulse','guard'],snd:'flat6',desc:'Rear-engined precision. Traction out of corners is unmatched.'},
 {id:'impresa',name:'Kōsen Impreza STi-X',cls:'Rally Sedan',style:'hatch',price:17000,color:'#1c3f9a',color2:'#e8b800',livery:'chevron',wing:'gt',wheel:'multi',glow:'#ffd23a',num:555,drive:'AWD',spec:{L:4.45,W:1.82,H:1.42},stats:{vmax:80,accel:16,grip:1.2,brake:29,mass:1380,drive:'AWD',dmgRes:1},abil:['trac','guard','pulse'],snd:'boxer',desc:'Boxer rumble, golden wheels, endless grip in the wet.'},
 {id:'minnow',name:'Minnow Cooper JCW',cls:'Hot Hatch',style:'hatch',price:8500,color:'#e8ecf2',color2:'#c9141c',livery:'stripe1',wing:'none',wheel:'five',glow:'#ff2d34',num:3,drive:'AWD',spec:{L:3.75,W:1.75,H:1.45},stats:{vmax:72,accel:15.2,grip:1.2,brake:28,mass:1150,drive:'AWD',dmgRes:.95},abil:['trac','guard','pulse'],snd:'i4t',desc:'Tiny, quick and annoyingly hard to hit. Brilliant in traffic.'},
 {id:'suprema',name:'Toyoda Suprema MK5',cls:'Sports Coupe',style:'wedge',price:34000,color:'#e8a020',color2:'#111111',livery:'stripe2',wing:'gt',wheel:'multi',glow:'#ffae2d',num:5,drive:'RWD',spec:{L:4.4,W:1.86,H:1.26},stats:{vmax:88,accel:16.4,grip:1.15,brake:31,mass:1500,drive:'RWD',dmgRes:1},abil:['pulse','trac','guard'],snd:'i6',desc:'Turbo straight-six coupe. Balanced, tuneable and fast everywhere.'},
 {id:'plaid',name:'Voltcar Plaid S',cls:'Electric Sedan',style:'ev',price:52000,color:'#c9141c',color2:'#e8ecf2',livery:'none',wing:'none',wheel:'disc',glow:'#2cf0ff',num:'',drive:'AWD',finish:'pearl',spec:{L:5.0,W:1.99,H:1.4},stats:{vmax:92,accel:20,grip:1.1,brake:32,mass:2100,drive:'AWD',dmgRes:1,ev:true},abil:['pulse','ghost','guard'],snd:'ev',desc:'Absurd launch acceleration. Silent, heavy and brutally quick off the line.'},
 {id:'gelande',name:'Gelände Brute G63',cls:'Luxury Armour',style:'armor',price:48000,color:'#0e1014',color2:'#c9ced6',livery:'none',wing:'none',wheel:'mesh',glow:'#ffffff',num:'',drive:'AWD',finish:'gloss',spec:{L:4.85,W:2.0,H:1.95},stats:{vmax:74,accel:14,grip:.95,brake:27,mass:2800,drive:'AWD',dmgRes:.55},abil:['guard','pulse','trac'],snd:'v8',desc:'Boxy twin-turbo tank. Shrugs off hits and bullies traffic aside.'},
 {id:'cyberblade',name:'Cyberblade Ram X',cls:'Stainless Truck',style:'armor',price:62000,color:'#aeb4bd',color2:'#2c8dff',livery:'hex',wing:'none',wheel:'disc',glow:'#2cf0ff',num:'',drive:'AWD',finish:'satin',spec:{L:5.7,W:2.12,H:1.9},stats:{vmax:80,accel:15.5,grip:.96,brake:27,mass:3000,drive:'AWD',dmgRes:.5,ev:true},abil:['guard','pulse','ghost'],snd:'ev',desc:'Angular electric truck. Almost bulletproof panels and shocking acceleration.'},
 {id:'aetherion',name:'Aetherion VXR',cls:'Electric Hypercar',style:'ev',price:98000,color:'#dce7f2',color2:'#4ce6ff',livery:'split',wing:'big',wheel:'disc',glow:'#4ce6ff',num:1,drive:'AWD',finish:'pearl',spec:{L:4.8,W:2.02,H:1.08},stats:{vmax:101,accel:20.4,grip:1.19,brake:35,mass:1780,drive:'AWD',dmgRes:.92,ev:true},abil:['ghost','trac','pulse'],snd:'ev',desc:'A prototype electric hypercar built for brutal launches and clean high-speed exits.'},
 {id:'nightjar',name:'Nightjar R-Spec',cls:'Track Supercar',style:'wedge',price:88000,color:'#151923',color2:'#d9ff52',livery:'stripe2',wing:'big',wheel:'turbine',glow:'#d9ff52',num:27,drive:'AWD',finish:'carbon',spec:{L:4.62,W:1.98,H:1.1},stats:{vmax:99,accel:18.4,grip:1.24,brake:36,mass:1320,drive:'AWD',dmgRes:.94},abil:['trac','guard','ghost'],snd:'v10',desc:'Aero-heavy track weapon. Its corner speed is its greatest advantage.'},
 {id:'monolith',name:'Monolith XTR',cls:'Armoured Interceptor',style:'armor',price:76000,color:'#252a31',color2:'#ffb02e',livery:'hex',wing:'none',wheel:'mesh',glow:'#ffb02e',num:88,drive:'AWD',finish:'matte',spec:{L:5.35,W:2.18,H:1.78},stats:{vmax:82,accel:15.8,grip:1.02,brake:30,mass:2860,drive:'AWD',dmgRes:.42},abil:['guard','pulse','ghost'],snd:'diesel',desc:'A reinforced pursuit machine that can absorb punishment and hold its line.'},
 {id:'solstice',name:'Solstice GT-R',cls:'Rally GT',style:'hatch',price:68000,color:'#f0f1f4',color2:'#ed3d32',livery:'chevron',wing:'gt',wheel:'multi',glow:'#ed3d32',num:42,drive:'AWD',finish:'gloss',spec:{L:4.42,W:1.88,H:1.42},stats:{vmax:91,accel:17.8,grip:1.25,brake:33,mass:1390,drive:'AWD',dmgRes:.9},abil:['trac','pulse','guard'],snd:'rally',desc:'Rally-bred all-wheel-drive grip with enough power to challenge the supercars.'}
];
const UPG=[{k:'engine',n:'Engine',d:'+3% top speed, +4% acceleration per level'},{k:'tires',n:'Tires',d:'+4.5% grip per level'},{k:'brakes',n:'Brakes',d:'+6% braking per level'},{k:'aero',n:'Aero',d:'+2% top speed and high-speed grip'}];
const UPG_COST=[2500,5500,10000];
const ABIL={pulse:{n:'Shockwave Pulse',cost:35,cd:6,key:'Q',d:'Destabilises nearby rivals. Guard counters it.'},guard:{n:'Reactive Guard',cost:25,cd:8,key:'E',d:'Cuts damage and blocks pulses. Time it to counter.'},trac:{n:'Traction Override',cost:25,cd:10,key:'R',d:'+30% grip for 4 seconds.'},ghost:{n:'Ghost Line',cost:30,cd:14,key:'G',d:'Rivals and police lose their target on you for 6s.'}};
const FINISHES=['gloss','matte','satin','pearl','carbon'],LIVERIES=['none','stripe1','stripe2','chevron','split','flames','hex'],WHEELS=['five','multi','turbine','disc','mesh'],WINGS=['none','duck','gt','big'];
const PAINTS=['#0e1014','#e8ecf2','#c9141c','#ff6a13','#e8a020','#1fae6b','#2c8dff','#5a2d8a','#ff4fd8','#3a4048','#c9d3df'];
const MODES={
 circuit:{name:'Redline Circuit',tag:'Multi-lap',desc:'Traditional laps. Drafting, overtakes and optional tactical equipment.',laps:3,ai:7,traffic:'light',tactical:'opt',dist:1},
 havoc:{name:'Havoc Run',tag:'Combat',desc:'Combat racing. Pulse, Guard and Counter decide who survives the pack.',laps:3,ai:7,traffic:'light',tactical:true},
 elim:{name:'Last Car Standing',tag:'Elimination',desc:'Every 18 seconds the car in last place is eliminated. Last on the road wins.',laps:99,ai:7,traffic:'light',tactical:'opt'},
 pursuit:{name:'Pursuit Breaker',tag:'Police',desc:'Escape escalating police heat and reach the extraction beacon.',laps:1,ai:0,traffic:'medium',tactical:true,police:true},
 drift:{name:'Drift Dominion',tag:'Score attack',desc:'Chain drifts for points in 120 seconds. Clean transitions multiply your score.',laps:99,ai:0,traffic:'none',tactical:false,time:120},
 highway:{name:'Highway Hunter',tag:'Traffic',desc:'Two laps through dense traffic. Near misses and drafting fuel Redline.',laps:2,ai:3,traffic:'dense',tactical:'opt'},
 stunt:{name:'Stunt Assault',tag:'Stunts',desc:'Hit the jump lanes for points. Clean landings count, airtime alone does not.',laps:99,ai:0,traffic:'none',tactical:true,time:180},
 trial:{name:'Time Trial',tag:'Solo',desc:'Race your own ghost. Best lap is saved on this device.',laps:3,ai:0,traffic:'none',tactical:false}
};
const PLANNED=['Bloodline Sprint (point to point)','Convoy Siege (team event)','Underground Contracts','Endurance Inferno (pit stops)','Other environments: Iron District, Serrated Peaks, Sunburn Canyon and more','Online multiplayer, ranked and anti-cheat (needs a server)'];
const AIPOOL=[
 {name:'Shadow',faction:'VANTA',style:'wedge',color:'#1b1f2a',color2:'#7aa2ff',livery:'stripe1',pers:'technical',skill:.985,num:1,q:'Clean lines win championships.'},
 {name:'Viper',faction:'RED MILE',style:'muscle',color:'#c8141c',color2:'#111111',livery:'stripe2',pers:'aggressive',skill:.97,num:13,q:'Move over, or get moved.'},
 {name:'Blaze',faction:'GRAVITY ZERO',style:'hatch',color:'#f0a020',color2:'#111111',livery:'chevron',pers:'stunt',skill:.965,num:5,q:'Gravity is optional.'},
 {name:'Reaper',faction:'IRON VEIL',style:'armor',color:'#2a3138',color2:'#8a1a1a',livery:'hex',pers:'defensive',skill:.95,num:66,q:'Nobody passes the wall.'},
 {name:'Nitro',faction:'NIGHTFALL',style:'ev',color:'#e8ecf2',color2:'#2c8dff',livery:'chevron',pers:'drafter',skill:.97,num:0,q:'I wait for the gap, then I take it.'},
 {name:'Cipher',faction:'PHANTOM GRID',style:'wedge',color:'#5a2d8a',color2:'#ff4fd8',livery:'split',pers:'opportunist',skill:.96,num:42,q:'Mistakes are invitations.'},
 {name:'Vandal',faction:'RED MILE',style:'muscle',color:'#e86a10',color2:'#111111',livery:'flames',pers:'aggressive',skill:.945,num:99,q:'Subtle was never the plan.'}];
const CAREER=[
 {id:'c1',title:'First Blood',faction:'RED MILE',rival:'Viper',mode:'circuit',laps:2,ai:5,diff:0,env:'sunset',rain:false,top:3,reward:3000,intro:'Viper runs the east docks. Finish top 3 and she will notice you.'},
 {id:'c2',title:'Clean Lines',faction:'VANTA',rival:'Shadow',mode:'circuit',laps:3,ai:7,diff:1,env:'sunset',rain:false,top:3,reward:4500,intro:'Shadow only races drivers who do not make mistakes. Prove it.'},
 {id:'c3',title:'Gravity Zero',faction:'GRAVITY ZERO',rival:'Blaze',mode:'stunt',laps:99,ai:0,diff:1,env:'sunset',rain:false,score:6000,reward:5000,intro:'Blaze wants to see you land the jumps. Score 6,000.'},
 {id:'c4',title:'Night Shift',faction:'NIGHTFALL',rival:'Nitro',mode:'pursuit',laps:1,ai:0,diff:1,env:'night',rain:false,win:true,reward:6500,intro:'Nightfall specialises in escapes. The police are already on you.'},
 {id:'c5',title:'The Wall',faction:'IRON VEIL',rival:'Reaper',mode:'havoc',laps:3,ai:7,diff:1,env:'sunset',rain:true,top:2,reward:8000,intro:'Reaper defends the racing line in the rain. Top 2 to move on.'},
 {id:'c6',title:'Last Car Standing',faction:'PHANTOM GRID',rival:'Cipher',mode:'elim',laps:99,ai:7,diff:2,env:'night',rain:false,win:true,reward:10000,intro:'Cipher runs an elimination night. Be the last car on the road.'},
 {id:'c7',title:'Red Mile Rematch',faction:'RED MILE',rival:'Vandal',mode:'havoc',laps:3,ai:7,diff:2,env:'night',rain:true,top:1,reward:14000,intro:'Viper and Vandal have a grudge with your name on it. Win.'},
 {id:'c8',title:'The Black Circuit',faction:'ALL FACTIONS',rival:'Shadow',mode:'circuit',laps:4,ai:7,diff:3,env:'sunset',rain:false,top:1,reward:25000,intro:'Every faction on one grid. Win the championship.'},
 {id:'c9',title:'Neon Afterburn',faction:'PHANTOM GRID',rival:'Cipher',mode:'highway',laps:2,ai:5,diff:2,env:'night',rain:false,top:2,reward:18000,intro:'The city is closed, the streets are yours. Survive the traffic and finish top 2.'},
 {id:'c10',title:'Redstone Run',faction:'IRON VEIL',rival:'Reaper',mode:'havoc',laps:3,ai:7,diff:2,env:'sunset',rain:false,top:2,reward:22000,intro:'Take the fight into the canyon. Reaper is bringing the heavy machinery.'},
 {id:'c11',title:'No Room for Error',faction:'VANTA',rival:'Shadow',mode:'trial',laps:3,ai:0,diff:3,env:'day',rain:false,win:true,reward:26000,intro:'A precision time trial. Beat your own ghost and set a clean benchmark.'},
 {id:'c12',title:'Worldline Champion',faction:'ALL FACTIONS',rival:'Viper',mode:'circuit',laps:5,ai:7,diff:3,env:'night',rain:true,top:1,reward:50000,intro:'The ultimate grid. Five laps, elite rivals and a storm over the city.'}];
const CHALLENGES=[
 {id:'nm5',t:'Execute five clean near misses in one race',r:1500,f:s=>s.near>=5},{id:'nodmg',t:'Finish a race with body condition above 85%',r:1800,f:s=>s.finished&&s.body>.85},
 {id:'drift1',t:'Drift for 1 km in one race',r:1200,f:s=>s.driftDist>=1000},{id:'jumps3',t:'Land three clean jumps',r:1500,f:s=>s.clean>=3},
 {id:'top',t:'Reach 300 km/h',r:1000,f:s=>s.top>=83.3},{id:'nonitro',t:'Win a race without using nitro',r:2500,f:s=>s.ai>0&&s.finished&&s.pos===1&&s.nitro===0},
 {id:'comeback',t:'Win after starting in the back half',r:3000,f:s=>s.ai>0&&s.finished&&s.pos===1&&s.grid>=5},{id:'pulse3',t:'Hit three rivals with Shockwave Pulse',r:1500,f:s=>s.pulse>=3},
 {id:'rain',t:'Finish a race in the rain',r:1400,f:s=>s.finished&&s.rain},{id:'clean',t:'Finish top 3 with no wall hits',r:2000,f:s=>s.finished&&s.pos<=3&&s.wall===0},
 {id:'combo',t:'Reach a x5 drift combo',r:2200,f:s=>s.maxCombo>=5},{id:'canyon',t:'Complete a race on Redstone Canyon',r:1800,f:s=>s.finished&&s.route==='canyon'}];

/* ---------- save ---------- */
let SAVE=null;
function defSave(){return{credits:2500,owned:['wraith'],sel:'wraith',cust:{},up:{},best:{},ghost:null,career:{done:{},},ch:{},stats:{races:0,wins:0,km:0},settings:null,name:'Racer'}}
function loadSave(){try{const s=JSON.parse(localStorage.getItem('bloodyrace_v2')||'null');if(s&&s.owned){return Object.assign(defSave(),s)}}catch(e){}return defSave()}
function saveGame(){try{SAVE.settings=SET;localStorage.setItem('bloodyrace_v2',JSON.stringify(SAVE))}catch(e){}}
function carDef(id){return CARDEFS.find(c=>c.id===id)||CARDEFS[0]}
function custOf(id){const d=carDef(id);const c=SAVE.cust[id]||(SAVE.cust[id]={});return Object.assign({color:d.color,color2:d.color2,livery:d.livery,finish:d.finish||'gloss',wheel:d.wheel,rim:'#c9ced6',wing:d.wing,glow:d.glow,glowOn:false,num:d.num,plate:'BLOODY RACE'},c)}
function setCust(id,k,v){const c=SAVE.cust[id]||(SAVE.cust[id]={});c[k]=v}
function upOf(id){return Object.assign({engine:0,tires:0,brakes:0,aero:0},SAVE.up[id]||{})}
function specOf(id){const d=carDef(id),c=custOf(id);return Object.assign({style:d.style,color:c.color,color2:c.color2,livery:c.livery,finish:c.finish,wheelStyle:c.wheel,rimColor:c.rim,wing:c.wing,glow:c.glow,glowOn:c.glowOn,num:c.num,plate:c.plate,bar:d.bar&&c.livery==='split'},d.spec||{})}
function perfIndex(id){const d=carDef(id),u=upOf(id);const b=d.stats;return Math.round((b.vmax*(1+.03*u.engine+.02*u.aero)/94*40+b.accel*(1+.04*u.engine)/18.6*30+b.grip*(1+.045*u.tires)/1.2*20+b.brake*(1+.06*u.brakes)/33*10))}

/* ---------- race state ---------- */
let RACE=null,TS=1,GHOSTREC=[],heliObj=null,beacon=null,ringFx=[],racePickups=[],CAM={mode:0,pos:[0,5,-10],target:[0,1,0],fov:1.05,yaw:0,orbit:0,shake:0,fovBoost:0,distK:0,init:false};
const rnd1=()=>Math.random();
function setWeather(on,instant){RACE&&(RACE.rain=on);WX.rain=on?1:0;scene.rain.amt=on?.55:0;const P=applyEnv(R,ENVN,on);setLamps(WORLD,P,on);PUDDLES.length=0;if(on||ENVN!=='day'){for(let k=0;k<9;k++)PUDDLES.push({s:rnd(0,Trk.L),l:rnd(14,30),d0:rnd(-10,4),d1:0});for(const p of PUDDLES)p.d1=p.d0+rnd(5,8)}}
function cleanupRace(){if(!RACE)return;for(const p of racePickups)p.node.vis=false;racePickups=[];for(const c of RACE.cars)c.dispose();if(RACE.ghostCar)RACE.ghostCar.dispose();if(RACE.blocks)for(const b of RACE.blocks)b.cars.forEach(c=>c.dispose());RACE=null;if(beacon)beacon.vis=false;if(heliObj)heliObj.root.vis=false}
function mkRacer(def,diff){const st=Object.assign({},CAR_STATS[def.style]);const c=new Veh({kind:'ai',name:def.name,faction:def.faction,pers:def.pers,skill:def.skill,spec:{style:def.style,color:def.color,color2:def.color2,livery:def.livery,wing:def.style==='wedge'?'gt':def.style==='muscle'?'duck':'none',wheelStyle:def.style==='armor'?'mesh':'five',num:def.num,glow:def.color2,plate:def.name.toUpperCase()},diff:[.93,.97,1,1.03][diff],stats:st,quote:def.q});c.laneBias=(rnd1()-.5)*3;return c}
/* ---------- combat pickups ---------- */
function buildPickupPool(){
 if(racePickups.length)return;
 const mat=Mat({color:[.15,2.8,3.2,1],unlit:1,mode:3,recv:0,fog:0,dbl:1});
 for(let i=0;i<6;i++){
  const node=new Node(R.geo(G.torus(1.05,.17,36,8)),mat);
  node.r=[Math.PI/2,0,0];node.vis=false;DYN.add(node);
  racePickups.push({node,s:0,active:false,phase:i*.9,type:i%3});
 }
}
function placePickup(p,s){
 const q=Trk.interp(s);p.s=((s%Trk.L)+Trk.L)%Trk.L;p.node.p=[q.x,q.h+1.65,q.z];p.node.vis=true;p.active=true;
}
function spawnRacePickups(){
 buildPickupPool();const P=RACE.player;
 racePickups.forEach((p,i)=>placePickup(p,P.s+105+i*118));
 RACE.stats.pickups=0;
}
function updateRacePickups(dt){
 if(!RACE||!RACE.player)return;const P=RACE.player;
 for(const p of racePickups){if(!p.active)continue;
  p.node.r[1]+=dt*1.7;p.node.p[1]+=Math.sin(RACE.t*3+p.phase)*.003;
  const q=Trk.interp(p.s);p.node.p[0]=q.x;p.node.p[2]=q.z;p.node.p[1]=q.h+1.65+Math.sin(RACE.t*3+p.phase)*.18;
  const d=Math.hypot(P.x-q.x,P.z-q.z);
  if(d<3.4&&Math.abs(P.y-q.h)<4){
   p.active=false;p.node.vis=false;RACE.stats.pickups=(RACE.stats.pickups||0)+1;
   if(p.type===0){P.energy=Math.min(100,P.energy+32);toast('ENERGY CELL +32','good',1100)}
   else if(p.type===1){P.energy=Math.min(100,P.energy+22);P.fx.trac=Math.max(P.fx.trac,3.5);toast('OVERDRIVE CELL','good',1100)}
   else{P.energy=Math.min(100,P.energy+18);P.hp.body=Math.min(1,P.hp.body+.12);toast('REPAIR CELL','good',1100)}
   addScore(250,'PICKUP');for(let k=0;k<12;k++)emitFx(q.x,q.h+1.5,q.z,(rnd1()-.5)*5,rnd1()*5,(rnd1()-.5)*5,.45,1.1,.2,[.2,1.8,2.4,1],4);
   if(typeof rumble==='function')rumble(.18,.12);
   // Recycle well ahead, keeping the pickup stream alive on long races.
   placePickup(p,P.s+Trk.L*.72+70+rnd1()*90);
  }
 }
}

function startRace(cfg){
 cleanupRace();const M=MODES[cfg.mode];const diff=cfg.diff!==undefined?cfg.diff:SET.difficulty;
 const tactical=M.tactical===true?true:M.tactical===false?false:cfg.tactical!==false;
 RACE={cfg,M,mode:cfg.mode,cars:[],ai:[],traffic:[],police:[],state:'intro',t:0,raceT:0,cd:3.6,intro:2.6,laps:cfg.laps||M.laps,tactical,rain:!!cfg.rain,rubber:SET.rubber&&M.ai>0,finishedList:[],timeLimit:M.time||0,startT:0,
  stats:{route:ROUTE,near:0,driftPts:0,driftDist:0,nitro:0,take:0,jumps:0,clean:0,top:0,score:0,pulse:0,over:0,combo:1,maxCombo:1,spin:0,wall:0,pos:0,grid:0,finished:false,rain:!!cfg.rain,body:1,airMax:0,bestLap:0,drifts:0},score:0,driftChain:0,driftMult:1,driftIdle:0,elimT:25,elimNext:null,heat:0,heatT:0,unseenT:0,bust:0,wreckT:0,blockT:5,blocks:[],lapStart:0,lapTimes:[],bestLap:0,lastLapAt:0,end:null,warnT:0,events:[]};
 ENVN=cfg.env||'sunset';WX.wetBase=ENVN==='day'?.97:.94;
 setWeather(!!cfg.rain);CAM.init=false;CAM.mode=0;
 // player
 const pd=carDef(SAVE.sel),pc=custOf(SAVE.sel);
 const P=new Veh({kind:'player',name:SAVE.name||'You',spec:specOf(SAVE.sel),stats:Object.assign({},pd.stats),up:upOf(SAVE.sel),diff:1,abil:pd.abil,snd:pd.snd});P.view.glowMat.color[3]=0;P.spec.glowOn=pc.glowOn;RACE.player=P;RACE.cars.push(P);
 const nAI=cfg.ai!==undefined?cfg.ai:M.ai;const pool=AIPOOL.slice();
 const gridN=nAI+1;const slot=nAI>0?Math.min(gridN-1,Math.max(1,Math.round(gridN*.62))):0;let ai=0;const placeSlot=(c,k)=>{c.place(-(9+9*Math.floor(k/2)),(k%2?4.8:-4.8),0)};
 for(let k=0;k<gridN;k++){if(k===slot){placeSlot(P,k);RACE.stats.grid=k;continue}const def=pool[ai%pool.length];ai++;const c=mkRacer(def,diff);RACE.ai.push(c);RACE.cars.push(c);placeSlot(c,k)}
 if(nAI===0)P.place(-12,0,0);
 // traffic
 const dens=SET.traffic?M.traffic:'none';const nT={none:0,light:6,medium:14,dense:26}[dens]||0;
 const tspecs=[{style:'muscle',colors:['#c9d3df','#8a8f98','#3a4a66','#7a1d1d','#1a1d22']},{style:'hatch',colors:['#e8e8e2','#d8b020','#2a6a4a','#80838a']},{style:'ev',colors:['#d6dbe3','#243044']},{style:'van',colors:['#dfe3e8','#c93a2a']},{style:'armor',colors:['#27323c','#6a6f78']}];
 for(let i=0;i<nT;i++){const ts=tspecs[Math.floor(Math.pow(rnd1(),1.4)*tspecs.length)];const col=ts.colors[(rnd1()*ts.colors.length)|0];const taxi=ts.style==='hatch'&&rnd1()<.4;const c=new Veh({kind:'traffic',name:'Traffic',spec:{style:ts.style,color:taxi?'#e8b800':col,livery:taxi?'stripe1':'none',color2:'#111',num:'',wheelStyle:'five'},stats:ts.style==='van'?{vmax:34,accel:6,grip:.95,mass:6500}:{vmax:40,accel:7,grip:1,mass:ts.style==='armor'?2400:1400},cruise:rnd(21,31)*(ts.style==='van'?.9:1),lane:[-9,-3,3,9][(rnd1()*4)|0]});
  let s=rnd(260,Trk.L-260);c.place(s,c.lane,c.cruise);RACE.traffic.push(c);RACE.cars.push(c)}
 if(!M.police&&dens!=='none'||M.police){const pc2=new Veh({kind:'traffic',name:'Patrol',patrol:true,spec:{style:'muscle',color:'#0b0d11',color2:'#f4f4f4',livery:'split',num:'',bar:true,wheelStyle:'five'},stats:{vmax:60,accel:9,grip:1.1,mass:1700},cruise:23,lane:-9});if(!M.police){pc2.place(Trk.L-40,-9,23);RACE.traffic.push(pc2);RACE.cars.push(pc2)}else pc2.dispose()}
 // police for pursuit
 if(M.police){RACE.heat=1;spawnPolice(2,true)}
 // ghost
 if(M.id==='trial'||cfg.mode==='trial'){if(SAVE.ghost&&SAVE.ghost.length>10){const g=new Veh({kind:'ghost',name:'Ghost',spec:Object.assign({},specOf(SAVE.sel),{glowOn:false}),stats:Object.assign({},pd.stats),diff:1},);g.view.bodyMat.mode=2;g.view.bodyMat.color=[1,1,1,.38];g.noHit=1e9;g.out=false;g.kindGhost=true;RACE.ghostCar=g;DYN.remove(g.view.root);DYN.add(g.view.root);g.view.root.vis=true}}
 GHOSTREC=[];RACE.ghostT=0;
 // Combat pickups reward racing lines, risk and route awareness.
 spawnRacePickups();
 // objectives
 RACE.objs=makeObjectives(RACE);
 // beacon
 if(M.police){RACE.beaconS=((P.prog||0)+Trk.L*1.12)%Trk.L;RACE.startProg=0;RACE.goal=Trk.L*1.12;placeBeacon(RACE.beaconS)}
 RACE.mapDot=[];toast(M.name.toUpperCase(),'big',1800);if(typeof onRaceStart==='function')onRaceStart()}
function placeBeacon(s){const q=Trk.interp(s);if(!beacon){const g=G.merge([G.cyl(2.2,2.2,90,16,'y',0,45,0,null,false)]);beacon=new Node(R.geo(g),Mat({color:[.2,1.1,.5,.18],mode:3,unlit:1,dbl:1,recv:0,fog:0}));DYN.add(beacon);const rg=new Node(R.geo(G.torus(11,.35,40,6)),Mat({color:[.2,2,.9,1],unlit:1,mode:3,recv:0}));rg.r=[Math.PI/2,0,0];rg.p=[0,.5,0];beacon.add(rg);beacon.ring=rg}beacon.vis=true;beacon.p=[q.x,q.h,q.z]}
function spawnPolice(n,behind){const P=RACE.player;for(let i=0;i<n;i++){const c=new Veh({kind:'police',name:'Police',spec:{style:'muscle',color:'#0b0d11',color2:'#f4f4f4',livery:'split',bar:true,num:'',wheelStyle:'five',plate:'POLICE'},stats:{vmax:82+RACE.heat*1.5,accel:15.5,grip:1.05,brake:28,mass:1650,drive:'RWD',dmgRes:1.2},diff:1});const k=RACE.police.length;
  const s=P.s-(behind?30+k*14:-200-k*16);c.place(s,(k%2?4.5:-4.5),behind?P.vf*.6:20);c.mode='chase';c.pitSide=k%2?1:-1;RACE.police.push(c);RACE.cars.push(c)}}
function makeObjectives(r){const m=r.mode,S=r.stats;const o=[];
 const T=(text,f,p)=>o.push({text,f,p,done:false});
 if(['circuit','havoc','elim','highway'].includes(m)){if(m==='elim')T('Survive 3 eliminations',()=>r.elimCount>=3,()=>Math.min(3,r.elimCount||0)+'/3');else T('Finish in top 3',()=>r.stats.finished&&r.stats.pos<=3,()=>r.stats.finished?'':'P'+(r.player.rank||'-'));T('Drift for 500m',()=>S.driftDist>=500,()=>Math.min(500,S.driftDist|0)+'/500m');T('Use 3 nitro boosts',()=>S.nitro>=3,()=>Math.min(3,S.nitro)+'/3')}
 else if(m==='pursuit'){T('Reach the extraction beacon',()=>r.end&&r.end.win,()=>'');T('Never get busted',()=>!r.busted,()=>'');T('Escape heat level 3 or higher',()=>r.maxHeat>=3&&r.end&&r.end.win,()=>'HEAT '+r.heat)}
 else if(m==='drift'){T('Score 25,000',()=>r.score>=25000,()=>(r.score|0)+'');T('Hit a 5x multiplier',()=>S.maxCombo>=5,()=>'x'+S.maxCombo);T('Drift for 1.5 km',()=>S.driftDist>=1500,()=>(S.driftDist|0)+'m')}
 else if(m==='stunt'){T('Land 5 clean jumps',()=>S.clean>=5,()=>S.clean+'/5');T('Score 8,000',()=>r.score>=8000,()=>(r.score|0)+'');T('Spin 360 degrees in the air',()=>S.spin>=1,()=>S.spin?'':'')}
 else{T('Beat your ghost',()=>r.beatGhost,()=>'');T('Complete a clean lap',()=>r.cleanLap,()=>'');T('Reach 280 km/h',()=>S.top>=77.8,()=>((S.top*3.6)|0)+' km/h')}
 return o}
function toastRival(c,txt){if(SET.subs)sub(c.name+': '+txt)}

/* ---------- abilities ---------- */
function abilName(c,slot){return c.abil&&c.abil[slot]}
function canUse(c,n){if(!RACE||!RACE.tactical||RACE.state!=='racing'||c.out)return false;const A=ABIL[n];if(!A||c.cd[n]>0)return false;return c.energy>=A.cost*(1+(1-c.hp.equip)*.35)}
function useAbility(c,n){if(!canUse(c,n))return false;const A=ABIL[n];c.energy-=A.cost*(1+(1-c.hp.equip)*.35);c.cd[n]=A.cd;
 if(n==='pulse'){c.pulseQ=.36;for(const o of RACE.cars){if(o===c||o.kind==='traffic')continue;if(Math.hypot(o.x-c.x,o.z-c.z)<34){o.warn=.9;if(o.kind==='player')warnIncoming()}}ringAt(c,.36,[1.8,.4,.3],-1)}
 else if(n==='guard'){c.fx.guard=2.4;c.guardAt=RACE.t;ringAt(c,.3,[.4,1.2,2.4],1,6);if(c.kind==='player')Aud&&Aud.ui('guard')}
 else if(n==='trac'){c.fx.trac=4.2;ringAt(c,.3,[.4,2.2,.8],1,5)}
 else if(n==='ghost'){c.fx.ghost=6.5;ringAt(c,.4,[.7,.8,2.4],1,7)}
 if(c.kind==='player'){Aud&&Aud.ability(n);if(typeof rumble==='function')rumble(.4,.2)}return true}
function ringAt(c,life,col,dir,rad){const n=ringFx.find(r=>!r.vis);if(!n)return;n.life=life;n.max=life;n.src=c;n.vis=true;n.dir=dir;n.rad=rad||32;n.mat.color=[col[0]*2,col[1]*2,col[2]*2,1]}
function doPulse(c){const R_=32;ringAt(c,.45,[2.4,.8,.5],1,R_);if(c.kind==='player')Aud&&Aud.ability('pulse2');let hits=0;
 for(const o of RACE.cars){if(o===c||o.out||o.kind==='traffic'&&!o.patrol&&false||o.kind==='ghost')continue;const dx=o.x-c.x,dz=o.z-c.z,d=Math.hypot(dx,dz);if(d>R_)continue;const f=1-d/R_;
  if(o.fx.guard>0){if(RACE.t-o.guardAt<.55){c.fx.stun=2.4;c.spin+=1.2;o.energy=Math.min(100,o.energy+15);if(o.kind==='player'){toast('COUNTER-PULSE','good',1400);Aud&&Aud.ability('counter')}continue}else{if(o.kind==='player')toast('BLOCKED','',900);continue}}
  if(o.fx.ghost>0&&false)continue;o.fx.stun=Math.max(o.fx.stun,1.2+f*.8);o.vx+=dx/Math.max(d,1)*8*f;o.vz+=dz/Math.max(d,1)*8*f;o.spin+=(rnd1()-.5)*1.6*f;hits++;o.hitBy=c;o.hitT=RACE.t;
  if(o.kind==='player'){CAMFX.shake=.7;toast('PULSE HIT','warn',1000)}}
 if(c.kind==='player'){RACE.stats.pulse+=hits;if(hits){addScore(150*hits,'PULSE x'+hits);c.energy=Math.min(100,c.energy+4*hits)}}}
function warnIncoming(){RACE.warnT=.9;Aud&&Aud.ui('warn')}
function aiAbilities(c,pl){if(!RACE.tactical||c.kind!=='ai'||RACE.state!=='racing')return;const dist=Math.hypot(pl.x-c.x,pl.z-c.z);c.abT=(c.abT||0)-.016;if(c.abT>0)return;
 if(c.pers==='aggressive'&&dist<26&&canUse(c,'pulse')&&!(pl.fx.ghost>0)&&rnd1()<.5){c.abil=c.abil||['pulse','guard'];useAbility(c,'pulse');c.abT=3}
 else if(c.pers==='defensive'&&c.warn>0&&canUse(c,'guard')&&rnd1()<.7){useAbility(c,'guard');c.abT=3}
 else if((c.pers==='technical'||c.pers==='opportunist')&&Math.abs(curvAt(c.s+20))>.004&&canUse(c,'trac')&&rnd1()<.2){useAbility(c,'trac');c.abT=4}
 else if(c.pers==='opportunist'&&dist<22&&canUse(c,'pulse')&&rnd1()<.15){useAbility(c,'pulse');c.abT=5}
 else if(c.pers==='stunt'&&c.warn>0&&canUse(c,'guard')&&rnd1()<.4){useAbility(c,'guard');c.abT=4}}

/* ---------- scoring ---------- */
function addScore(p,label){if(!RACE)return;RACE.score+=p;RACE.stats.score=RACE.score;if(label)popNear(label+' +'+(p|0))}
function carHitMsg(a,b,sp){if(!RACE)return}
function onCarHit(a,b,sp){if(!RACE)return;const P=RACE.player;const o=a===P?b:b===P?a:null;if(o){RACE.stats.hits++;if(o.kind==='ai'){o.grudge=Math.min(1,o.grudge+.35);if(o.grudge>.6&&!o.warned){o.warned=true;toastRival(o,o.pers==='aggressive'?'You just made an enemy.':'That was a mistake.')}}
  if(o.kind==='police'){RACE.stats.police++;if(RACE.mode==='pursuit'&&sp>10)RACE.heatT+=6}}}
function onLandJump(c,L){if(c!==RACE.player)return;const S=RACE.stats;S.jumps++;S.airMax=Math.max(S.airMax,L.air);
 if(L.clean&&L.air>.5){S.clean++;const sp=Math.floor(L.rot/6.28);if(L.rot>5.8)S.spin++;const pts=Math.round((L.air*420+Math.min(L.rot,12)*60+L.dist*3)*(RACE.mode==='stunt'?1.4:.6));addScore(pts,'CLEAN LANDING');RACE.player.energy=Math.min(100,RACE.player.energy+16);Aud&&Aud.ui('good')}
 else if(L.air>.5){toast('ROUGH LANDING','warn',900)}}

/* ---------- main race update ---------- */
function finishCar(c){if(c.finished)return;c.finished=true;c.finT=RACE.raceT;RACE.finishedList.push(c);c.rank=RACE.finishedList.length}
function ranking(){const arr=RACE.cars.filter(c=>c.kind==='player'||c.kind==='ai');arr.sort((a,b)=>{if(a.out!==b.out)return a.out?1:-1;if(a.finished&&b.finished)return a.finT-b.finT;if(a.finished)return-1;if(b.finished)return 1;return b.prog-a.prog});arr.forEach((c,i)=>c.rank=i+1);return arr}
function updateRace(dt,I){const r=RACE;if(!r)return;const P=r.player;r.t+=dt;
 // states
 if(r.state==='intro'){r.intro-=dt;if(r.intro<=0){r.state='countdown'}}
 else if(r.state==='countdown'){const prev=Math.ceil(r.cd);r.cd-=dt;const now=Math.ceil(r.cd);if(now!==prev&&now>=1&&now<=3){bigCount(String(now));Aud&&Aud.beep(now)}if(r.cd<=0){r.state='racing';bigCount('GO');Aud&&Aud.beep(0);r.raceT=0;r.lapStart=0;for(const q of r.ai)q.inp.thr=0;const qs=r.ai[0];if(qs&&SET.subs)toastRival(qs,qs.quote)}}
 const racing=r.state==='racing'||r.state==='finished';if(racing)r.raceT+=dt;
 // player input
 const pi=P.inp;if(r.state==='racing'||(r.state==='finished'&&!P.out)){if(!P.finished||r.mode==='drift'||r.mode==='stunt'){pi.thr=I.thr;pi.brk=I.brk;pi.str=I.str;pi.hb=I.hb}else{pi.thr=0;pi.brk=.4;pi.str=0;pi.hb=0}
  if(P.finished&&r.mode!=='drift'&&r.mode!=='stunt'){const q=Trk.interp(P.s+14);const al=angDiff(Math.atan2(q.x-P.x,q.z-P.z),P.psi);pi.str=clamp(-al*2,-1,1);pi.thr=P.vf<22?.5:0;pi.brk=P.vf>30?.3:0}
  const want=I.nit&&r.tactical&&P.energy>6&&!P.finished;if(want&&!P.nitroOn){r.stats.nitro++;Aud&&Aud.ability('nitro')}P.nitroOn=want;
  if(I.shift){P.shiftReq=I.shift;I.shift=0}
  if(r.tactical&&!P.finished){for(let i=0;i<3;i++){if(I.ab[i]){I.ab[i]=false;const n=P.abil[i];if(n)useAbility(P,n)}}}}
 else{pi.thr=0;pi.brk=0;pi.hb=0;pi.str=0;P.nitroOn=false;if(r.state!=='finished'&&r.state!=='racing'){pi.brk=1}}
 // controllers
 const racers=r.cars;for(const c of r.ai){if(c.out)continue;aiRace(c,dt,racers,P,r);aiAbilities(c,P);if(c.pulseQ>0){c.pulseQ-=dt;if(c.pulseQ<=0)doPulse(c)}if(c.warn>0)c.warn-=dt;if(c.finished){c.inp.thr=.2;c.inp.brk=c.vf>35?.5:0}}
 for(const c of r.traffic)aiTraffic(c,dt,racers);
 for(const c of r.police){if(c.static){c.inp.thr=0;c.inp.brk=1;c.inp.str=0}else if(r.state==='racing'&&!r.end)aiPolice(c,dt,racers,P,r.heat);else{c.inp.thr=0;c.inp.brk=.6}}
 if(P.pulseQ>0){P.pulseQ-=dt;if(P.pulseQ<=0)doPulse(P)}if(P.warn>0)P.warn-=dt;
 if(P.nitroOn&&P.energy<=0)P.nitroOn=false;
 // physics (substeps)
 const n=dt>.026?3:2,h=dt/n;for(let k=0;k<n;k++){for(const c of racers)c.step(h);collideCars(racers,h)}
 for(const c of racers)if(c.noHit>0&&c.noHit<1e8)c.noHit-=dt;
 if(r.state==='racing')updateRacePickups(dt);
 if(P.kind==='player'&&!P.onLand)P.onLand=(L)=>onLandJump(P,L);
 const ranked=ranking();P.rank=ranked.indexOf(P)+1;
 // lap logic
 for(const c of ranked){if(c.finished||r.state==='intro'||r.state==='countdown')continue;if(c.lap>=r.laps&&r.laps<90){finishCar(c)}}
 if(P.lap>=1&&P.lap>(P.lapShown||0)&&r.state==='racing'){const lt=r.raceT-r.lapStart;r.lapStart=r.raceT;r.lapTimes.push(lt);if(!r.bestLap||lt<r.bestLap){r.bestLap=lt;toast('BEST LAP '+fmtTime(lt),'good',1500)}else toast('LAP '+(P.lap)+'  '+fmtTime(lt),'',1200);
  if(r.mode==='trial'){if(!SAVE.best.trial||lt<SAVE.best.trial){SAVE.best.trial=lt;SAVE.ghost=GHOSTREC.slice();r.beatGhostSave=true}if(r.ghostCar&&r.ghostCar.lapTime&&lt<r.ghostCar.lapTime)r.beatGhost=true;if(P.hp.body>.9)r.cleanLap=true;GHOSTREC=[]}
  if(r.mode==='pursuit'){} }
 if(P.lap>=1)P.lapShown=Math.max(P.lapShown||0,P.lap);
 if(r.mode==='trial'&&r.state==='racing'&&Math.floor(r.raceT*15)!==Math.floor((r.raceT-dt)*15))GHOSTREC.push([+(r.raceT-r.lapStart).toFixed(2),+P.x.toFixed(1),+P.y.toFixed(2),+P.z.toFixed(1),+P.psi.toFixed(2)]);
 if(r.ghostCar&&SAVE.ghost){const g=r.ghostCar,arr=SAVE.ghost;const t=r.raceT-r.lapStart;let i=Math.min(arr.length-2,Math.floor(t*15));if(i<0)i=0;const a=arr[i],b=arr[i+1];if(a&&b){const f=clamp((t-a[0])/Math.max(.001,b[0]-a[0]),0,1);g.x=lerp(a[1],b[1],f);g.y=lerp(a[2],b[2],f);g.z=lerp(a[3],b[3],f);g.psi=a[4]+angDiff(b[4],a[4])*f;g.vf=60;g.wspin+=60/g.view.wr*dt;g.syncView();g.lapTime=arr[arr.length-1][0]}}
 // stats and scoring
 const S=r.stats,spd=Math.hypot(P.vx,P.vz);S.top=Math.max(S.top,spd);S.body=P.hp.body;if(r.state==='racing')S.distance=(S.distance||0)+spd*dt;
 if(r.state==='racing'){
  // draft
  for(const c of ranked){let best=0;for(const o of racers){if(o===c||o.out||o.kind==='ghost')continue;const dx=o.x-c.x,dz=o.z-c.z;const f=dx*Math.sin(c.psi)+dz*Math.cos(c.psi);if(f<4||f>30)continue;const lat=dx*-Math.cos(c.psi)+dz*Math.sin(c.psi);if(Math.abs(lat)<2.1&&c.vf>28&&o.vf>20){best=Math.max(best,1-f/34)}}
   c.draft=lerp(c.draft,best,Math.min(1,dt*(best>c.draft?1.4:3)));if(c===P&&c.draft>.35){P.energy=Math.min(100,P.energy+dt*5*c.draft);S.draftT=(S.draftT||0)+dt}}
  // near miss / overtakes
  P.nm=P.nm||{};for(const o of racers){if(o===P||o.out||o.kind==='ghost'||o.kind==='police'&&false)continue;const dx=o.x-P.x,dz=o.z-P.z;if(dx*dx+dz*dz>900){P.nm[o.uid||(o.uid=Math.random())]=0;continue}const f=dx*Math.sin(P.psi)+dz*Math.cos(P.psi),lat=dx*-Math.cos(P.psi)+dz*Math.sin(P.psi);const prev=P.nm[o.uid];
   if(prev>0&&f<=0&&Math.abs(lat)>1.45&&Math.abs(lat)<3.3&&spd>24&&Math.abs(o.y-P.y)<1.5&&!P.air){const rv=Math.hypot(o.vx-P.vx,o.vz-P.vz);if(rv>8&&RACE.t-(P.lastHitT||-9)>1.5){S.near++;r.nearT=2.2;addScore(200*Math.min(3,1+Math.floor(r.nearChain||0)*.5),'NEAR MISS');r.nearChain=(r.nearChain||0)+1;P.energy=Math.min(100,P.energy+11);Aud&&Aud.ui('near')}}
   P.nm[o.uid]=f}
  if(r.nearT>0){r.nearT-=dt;if(r.nearT<=0)r.nearChain=0}
  // overtakes vs ai
  for(const o of r.ai){const d=P.prog-o.prog;if(o.pd!==undefined&&o.pd<0&&d>=0&&Math.abs(d)<30&&RACE.t-(P.lastHitT||-9)>2&&!o.out){S.over++;P.energy=Math.min(100,P.energy+8);addScore(100,'OVERTAKE');if(o.grudge>.5||Math.random()<.35)toastRival(o,['Enjoy it while it lasts.','I let you have that one.','Watch your mirrors.'][(Math.random()*3)|0])}o.pd=d}
  // drift
  if(P.drift&&spd>14&&!P.air){const pts=(spd*.5*Math.min(1.2,P.driftAng*2.2))*dt*10*r.driftMult;r.driftChain+=pts;r.driftIdle=0;S.driftDist+=Math.abs(P.vf)*dt;P.energy=Math.min(100,P.energy+dt*(r.tactical?6:0));r.driftT=(r.driftT||0)+dt;if(r.driftT>1.6*r.driftMult&&r.driftMult<5){r.driftMult++;S.maxCombo=Math.max(S.maxCombo,r.driftMult);}}
  else{r.driftIdle+=dt;if(r.driftIdle>.9&&r.driftChain>0){const pts=r.driftChain;if(r.mode==='drift'||r.mode==='stunt'||pts>200){r.score+=pts;S.driftPts+=pts;S.score=r.score;if(pts>150)popNear('DRIFT BANKED +'+(pts|0))}r.driftChain=0;r.driftMult=1;r.driftT=0}}
  // wrong way / stuck / respawn
  if(P.stuckT>5||I.respawn){I.respawn=false;P.reset();P.noHit=.5;P.stuckT=0;toast('RESET TO TRACK','',1000)}
  // rain event
  if(SET.dynamic&&!r.rain&&!r.rainDone&&r.raceT>38&&['circuit','havoc','elim','highway'].includes(r.mode)&&ENVN!=='day'){r.rainDone=true;setWeather(true);toast('STORM FRONT: HEAVY RAIN, GRIP REDUCED','warn',2600);Aud&&Aud.thunder()}
  // mode specifics
  modeUpdate(dt,r,P,ranked)}
 // pulse rings fx
 for(const f of ringFx){if(!f.vis)continue;f.life-=dt;if(f.life<=0){f.vis=false;continue}const t=1-f.life/f.max;const k=f.dir>0?t:1-t;const s=f.rad*(f.dir>0?(.15+.85*t):(1-t*.85));f.s=s;f.p=[f.src.x,f.src.y+.5,f.src.z];f.scale=s;f.mat.color[3]=Math.sin(Math.min(1,t*1.2)*Math.PI)*.9}
 // lights tunnel
 const ts=WORLD.tunS;let near=false;for(const c of [P]){let d=c.s-ts[0];if(d<-Trk.L/2)d+=Trk.L;if(d>-170&&d<ts[1]-ts[0]+40)near=true}r.tunK=lerp(r.tunK||0,near?1:.12,Math.min(1,dt*(near?2.2:.6)));const tk=r.tunK;WORLD.tunLightMat.color=[2.6*tk,1.7*tk,.9*tk,1];
 // helicopter
 updateHeli(dt,r,P);
 // sea boats bob
 for(const b of WORLD.boats){b.p[1]=SEA_Y+Math.sin(r.t*.7+b.p[0]*.01)*.25;b.r[2]=Math.sin(r.t*.6+b.p[2])*.03}
 // beacon spin
 if(beacon&&beacon.vis&&beacon.ring){beacon.ring.r[2]+=dt*1.2;beacon.ring.s=1+Math.sin(r.t*3)*.04}
 // warn
 if(r.warnT>0)r.warnT-=dt;
 CAMFX.shake*=Math.exp(-4*dt);
 // end check
 if(!r.end){if(P.finished&&['circuit','havoc','highway','trial'].includes(r.mode))endRace(r.mode==='trial'?{trial:true}:{}); else if(r.timeLimit&&r.raceT>=r.timeLimit&&r.state==='racing')endRace({timeUp:true})}
 else{r.endT=(r.endT||0)+dt;if(r.endT>2.4&&!r.resultsShown){r.resultsShown=true;showResults()}}}
function modeUpdate(dt,r,P,ranked){const m=r.mode;
 if(m==='elim'){r.elimT-=dt;const alive=ranked.filter(c=>!c.out);if(!r.elimInit){r.elimInit=true;r.elimCount=0}
  if(alive.length>1){const last=alive[alive.length-1];r.elimTarget=last;if(r.elimT<=5&&r.elimT>0){if(Math.ceil(r.elimT)!==r.elimShow){r.elimShow=Math.ceil(r.elimT);if(last===P)toast('YOU ARE LAST: ELIMINATION IN '+r.elimShow,'warn',900);else banner(last.name+' ELIMINATION IN '+r.elimShow)}}
   if(r.elimT<=0){last.out=true;last.view.root.vis=false;r.elimCount++;r.elimT=18;for(let i=0;i<24;i++)emitFx(last.x,last.y+.7,last.z,(rnd1()-.5)*18,rnd1()*10,(rnd1()-.5)*18,.9,2.5,.3,[3,1.2,.4,1],6);for(let i=0;i<10;i++)emitSmoke(last.x,last.y+1,last.z,(rnd1()-.5)*6,3,(rnd1()-.5)*6,2,1.5,6,.5,[.1,.1,.1]);if(last===P){endRace({eliminated:true})}else{toast(last.name+' ELIMINATED','big2',1800)}}}
  if(alive.length===1&&alive[0]===P&&!r.end){endRace({lastStanding:true})}}
 if(m==='drift'){r.stats.score=r.score}
 if(m==='pursuit')policeUpdate(dt,r,P)
 if(m==='trial'&&r.state==='racing'&&P.lap>=r.laps)P.finished=true}
function policeUpdate(dt,r,P){if(r.end)return;const S=r.stats;r.maxHeat=Math.max(r.maxHeat||0,r.heat);
 let seen=false,close=false;for(const c of r.police){const d=Math.hypot(c.x-P.x,c.z-P.z);if(d<170)seen=true;if(d<8.5)close=true}
 if(P.fx.ghost>0)seen=false;
 if(seen){r.heatT+=dt;r.unseenT=0;if(r.heatT>22&&r.heat<6){r.heat++;r.heatT=0;toast('HEAT LEVEL '+r.heat,'warn',1800);Aud&&Aud.ui('warn')}}
 else{r.unseenT+=dt*(P.fx.ghost>0?2.2:1);if(r.unseenT>8){r.unseenT=0;r.heat--;if(r.heat<=0){r.heat=0;endRace({win:true,escaped:true});return}toast('HEAT DOWN: LEVEL '+r.heat,'good',1600)}}
 const want=[2,3,4,5,6,7][Math.max(0,r.heat-1)]||0;const active=r.police.filter(c=>!c.static&&!c.out);if(active.length<want&&r.raceT>2&&Math.random()<.02)spawnPolice(1,true);
 for(let i=0;i<active.length;i++){const c=active[i];c.mode=r.heat>=4&&i%2===1?'pit':r.heat>=3&&i%3===2?'block':'chase';if(c.hp.body<.02&&!c.out){c.out=true;S.take++;addScore(500,'TAKEDOWN');c.inp.thr=0}}
 // despawn too far / out units
 for(const c of r.police)if(!c.static&&Math.hypot(c.x-P.x,c.z-P.z)>520){c.place(P.s-(60+Math.random()*40),(Math.random()<.5?4.5:-4.5),P.vf*.8)}
 // roadblocks
 r.blockT-=dt;if(r.heat>=3&&r.blockT<=0){r.blockT=26-r.heat*2;const s=P.s+250+P.vf*2;const gap=[-9,-3,3,9][(Math.random()*4)|0];const grp={cars:[],s};for(const lane of[-9,-3,3,9]){if(lane===gap)continue;const c=new Veh({kind:'police',name:'Police',spec:{style:'muscle',color:'#0b0d11',color2:'#f4f4f4',livery:'split',bar:true,num:'',wheelStyle:'five'},stats:{vmax:60,accel:10,grip:1,mass:2400,dmgRes:1.5},diff:1});c.place(s,lane,0,lane>0?.35:-.35);c.static=true;r.cars.push(c);grp.cars.push(c);r.police.push(c)}r.blocks.push(grp);toast('ROADBLOCK AHEAD','warn',1800)}
 for(const g of r.blocks.slice()){let d=P.s-g.s;if(d<-Trk.L/2)d+=Trk.L;if(d>90){g.cars.forEach(c=>{c.dispose();r.cars.splice(r.cars.indexOf(c),1);r.police.splice(r.police.indexOf(c),1)});r.blocks.splice(r.blocks.indexOf(g),1)}}
 // busted
 if(close&&Math.abs(P.vf)<10&&r.state==='racing')r.bust+=dt;else r.bust=Math.max(0,r.bust-dt*1.5);if(r.bust>2.6){r.busted=true;endRace({busted:true});return}
 if(P.hp.body<.02){r.wreckT+=dt;if(r.wreckT>3){endRace({wrecked:true});return}}else r.wreckT=0;
 // extraction
 const prog=P.prog-(r.startProg||0);r.distLeft=Math.max(0,r.goal-prog);if(r.distLeft<=0){endRace({win:true,extracted:true});return}
 if(r.raceT>260)endRace({timeUp:true})}
function updateHeli(dt,r,P){if(!heliObj)return;const h=heliObj;h.root.vis=true;const t=r.t;const pursuit=r.mode==='pursuit'&&r.heat>=2;
 const f=[Math.sin(P.psi),Math.cos(P.psi)],l=[-Math.cos(P.psi),Math.sin(P.psi)];
 let tx,tz,ty;if(pursuit){tx=P.x-f[0]*28+l[0]*Math.sin(t*.6)*18;tz=P.z-f[1]*28+l[1]*Math.sin(t*.6)*18;ty=P.y+24}else{const ld=r.ai.length?r.cars.filter(c=>c.kind==='ai'&&!c.out).sort((a,b)=>b.prog-a.prog)[0]:null;const base=P;tx=base.x+f[0]*85+l[0]*(38+Math.sin(t*.2)*10);tz=base.z+f[1]*85+l[1]*(38+Math.sin(t*.2)*10);ty=P.y+34+Math.sin(t*.5)*3}
 h.pos=h.pos||[tx,ty,tz];const k=Math.min(1,dt*(pursuit?1.8:1.2));h.pos[0]=lerp(h.pos[0],tx,k);h.pos[1]=lerp(h.pos[1],ty,k);h.pos[2]=lerp(h.pos[2],tz,k);
 h.root.p=h.pos;const dx=P.x-h.pos[0],dz=P.z-h.pos[2];const yaw=Math.atan2(dx,dz);h.root.r[1]=yaw;h.root.r[0]=.12;h.rotor.r[1]+=dt*38;h.tr.r[0]+=dt*40;
 const on=(pursuit||r.mode!=='drift')&&ENVN!=='day';h.beam.vis=on;const bt=[P.x+Math.sin(P.psi)*P.vf*.8,P.y,P.z+Math.cos(P.psi)*P.vf*.8];const bx=bt[0]-h.pos[0],by=bt[1]-(h.pos[1]-1),bz=bt[2]-h.pos[2];const len=Math.hypot(bx,by,bz),hh=Math.hypot(bx,bz);
 h.beam.p=[h.pos[0],h.pos[1]-1,h.pos[2]];h.beam.r=[Math.atan2(hh,-by),Math.atan2(bx,bz)+Math.PI,0];h.beam.s=len;
 h.nav.vis=Math.floor(t*2)%2===0}

/* ---------- finishing ---------- */
function posOrdinal(n){return n+(['st','nd','rd'][(n-1)%10]&&(n<11||n>13)?['st','nd','rd'][(n-1)%10]||'th':'th')}
function endRace(info){const r=RACE;if(!r||r.end)return;const P=r.player;r.end=info;r.state='finished';r.endT=0;const ranked=ranking();const S=r.stats;S.finished=!info.eliminated&&!info.busted&&!info.wrecked&&!info.timeUp||!!info.win;
 let pos=ranked.indexOf(P)+1;if(info.lastStanding)pos=1;if(info.eliminated)pos=ranked.filter(c=>!c.out).length+1+ (r.elimCount?0:0);if(info.eliminated){pos=(r.ai.filter(c=>!c.out).length)+1}
 S.pos=pos;r.finalPos=pos;P.finished=true;TS=.5;setTimeout(()=>{TS=1},1400);CAM.mode=5;CAM.orbit=0;if(info.win||(pos<=3&&r.ai.length))Aud&&Aud.ui('win');
 if(r.mode==='trial'&&r.beatGhostSave){saveGame()}
 // evaluate objectives
 for(const o of r.objs)o.done=!!o.f()}
function fmtTime(t){if(!isFinite(t)||t<=0)return'--:--.--';const m=Math.floor(t/60),s=t-m*60;return String(m).padStart(2,'0')+':'+(s<10?'0':'')+s.toFixed(2)}
function computeRewards(){const r=RACE,S=r.stats,info=r.end||{};const rows=[];let total=0;const add=(n,v)=>{v=Math.round(v);if(v>0){rows.push([n,v]);total+=v}};const m=r.mode;
 const posPay=[4000,2800,2100,1500,1100,850,650,500];
 if(r.ai.length&&m!=='pursuit'){const k=m==='elim'?1.1:1;add('Finishing position ('+S.pos+')',(posPay[Math.min(7,S.pos-1)]||400)*k*(m==='circuit'||m==='havoc'?r.laps/3:1)*(.85+SET.difficulty*.12))}
 if(m==='pursuit'){if(info.win)add('Escape bonus',3500+(r.maxHeat||1)*700);else add('Time on the run',Math.min(1500,r.raceT*10))}
 if(m==='drift')add('Drift score',r.score*.12);if(m==='stunt')add('Stunt score',r.score*.25);
 if(m==='trial')add('Time trial',2000+(r.beatGhostSave?1500:0));
 add('Near misses ('+S.near+')',S.near*45);add('Overtakes ('+S.over+')',S.over*60);add('Drift points',m==='drift'?0:S.driftPts*.04);add('Clean landings ('+S.clean+')',S.clean*180);add('Pulse hits',S.pulse*120);add('Takedowns',S.take*260);add('Combat pickups', (S.pickups||0)*250);
 if(S.finished&&S.body>.85&&m!=='drift')add('Clean race bonus',700);
 for(const o of r.objs)if(o.done)add('Objective: '+o.text,450);
 return{rows,total}}
function evalChallenges(res){const dayKey=new Date().toISOString().slice(0,10);const idx=daily();const S=Object.assign({},RACE.stats,{driftDist:RACE.stats.driftDist,finished:RACE.stats.finished,wall:RACE.stats.wall,rain:RACE.rain,nitro:RACE.stats.nitro,pos:RACE.stats.pos,grid:RACE.stats.grid,ai:RACE.ai.length});const done=[];
 for(const i of idx){const c=CHALLENGES[i];const key=dayKey+c.id;if(SAVE.ch[key])continue;if(c.f(S)){SAVE.ch[key]=1;SAVE.credits+=c.r;done.push(c)}}return done}
function daily(){const d=new Date();let seed=d.getFullYear()*372+d.getMonth()*31+d.getDate();const rr=mulberry(seed);const a=CHALLENGES.map((c,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(rr()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,3)}
function showResults(){const r=RACE;const rw=computeRewards();SAVE.credits+=rw.total;SAVE.stats.races++;if(r.stats.pos===1&&r.ai.length)SAVE.stats.wins++;SAVE.stats.km+=0;
 let careerMsg='';if(r.cfg.career){const ev=CAREER.find(e=>e.id===r.cfg.career);let ok=false;const i=r.end||{};if(ev.top)ok=r.stats.pos<=ev.top&&r.stats.finished;if(ev.score)ok=r.score>=ev.score;if(ev.win)ok=!!(i.win||i.lastStanding);if(ok&&!SAVE.career.done[ev.id]){SAVE.career.done[ev.id]=1;SAVE.credits+=ev.reward;rw.rows.push(['Black Circuit: '+ev.title+' cleared',ev.reward]);rw.total+=ev.reward;careerMsg='cleared'}else if(!ok)careerMsg='failed'}
 const ch=evalChallenges();ch.forEach(c=>{rw.rows.push(['Daily challenge: '+c.t,c.r]);rw.total+=c.r});
 if(r.mode==='drift'||r.mode==='stunt'){const k='score_'+r.mode;if(!SAVE.best[k]||r.score>SAVE.best[k])SAVE.best[k]=Math.round(r.score)}
 saveGame();RACE.rewards=rw;RACE.careerMsg=careerMsg;openResults(rw)}

