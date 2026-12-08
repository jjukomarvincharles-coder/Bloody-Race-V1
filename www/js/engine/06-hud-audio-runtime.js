'use strict';
/* ===== BLOODY RACE · HUD, input, audio, camera, main loop ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ord=n=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th');
const ICON={crown:'<svg viewBox="0 0 24 24" width="1.1em" height="1.1em"><path fill="#ffc94a" d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>',watch:'<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="14" r="7"/><path d="M12 14V10M9 3h6M12 3v4M19 6l-1.5 1.5"/></svg>',cam:'<svg viewBox="0 0 24 24" width="60%" height="60%" fill="none" stroke="#fff" stroke-width="1.8"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>',car:'<svg viewBox="0 0 24 24" width="60%" height="60%" fill="none" stroke="#fff" stroke-width="1.8"><path d="M3 15l1.5-5h15L21 15v3h-3v-2H6v2H3zM6 11l1.2-3h9.6L18 11"/><circle cx="7" cy="14" r="1"/><circle cx="17" cy="14" r="1"/></svg>',bottle:'<svg viewBox="0 0 24 24" width="62%" height="62%"><path fill="#9fd0ff" d="M10 2h4v3l2 3v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8l2-3z"/><path fill="#0b1b3a" d="M12.8 9l-3 5h2.2l-.8 4.5 3.4-5.6h-2.3z"/></svg>',
 pulse:'<svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="#ff8a6a" stroke-width="2"><circle cx="12" cy="12" r="2.4" fill="#ff8a6a"/><path d="M7 7a7 7 0 0 0 0 10M17 7a7 7 0 0 1 0 10M4 4a11 11 0 0 0 0 16M20 4a11 11 0 0 1 0 16"/></svg>',guard:'<svg viewBox="0 0 24 24" width="62%" height="62%"><path fill="none" stroke="#6ad0ff" stroke-width="2" d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>',trac:'<svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="#8aff9a" stroke-width="2"><path d="M4 18c3-8 5-8 8-8s5 0 8 8M6 21h12M9 14l-1 5M15 14l1 5"/></svg>',ghost:'<svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="#c9a6ff" stroke-width="2"><path d="M5 20V10a7 7 0 0 1 14 0v10l-3-2-2 2-2-2-2 2-2-2z"/></svg>'};
const HUD_HTML=`
<div id="tl"><button id="bPause" class="pbtn" aria-label="Pause"><i></i><i></i></button>
 <div class="pos"><div class="pr"><em>POS.</em><b id="hPos" class="red">4</b><u id="hPosOf">/8</u></div><div class="pr"><em>LAP</em><b id="hLap">1</b><u id="hLapOf">/3</u></div></div></div>
<div id="miniWrap"><canvas id="mini" width="300" height="300"></canvas><span class="north" id="north">N</span></div>
<div id="cond"><div class="ct">VEHICLE CONDITION</div><div class="cb"><span>ENG</span><i id="cEng"></i></div><div class="cb"><span>TYR</span><i id="cTyr"></i></div><div class="cb"><span>BRK</span><i id="cBrk"></i></div><div class="cb"><span>BODY</span><i id="cBody"></i></div><div class="cb"><span>EQP</span><i id="cEqp"></i></div></div>
<div id="obj"><div class="oh">${ICON.crown}<span>RACE OBJECTIVE</span></div><ul id="objList"></ul></div>
<div id="drift"><span id="driftT"></span></div>
<div id="tr"><div class="spd"><small id="hUnit">KM/H</small><b id="hSpd">0</b></div><div class="tm">${ICON.watch}<b id="hTime">00:00.00</b></div><ol id="board"></ol><div id="near"></div><div id="special"></div></div>
<div id="center"><div id="count"></div><div id="banner"></div><div id="warn">INCOMING</div></div>
<div id="heat"><div class="stars" id="stars"></div><div class="bust"><i id="bustBar"></i><span>BUSTED</span></div><div class="dist" id="distLeft"></div></div>
<div id="toasts"></div><div id="subs"></div><div id="vig"></div>
<div id="wheelpad"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="rgba(8,12,20,.45)" stroke="rgba(255,255,255,.28)" stroke-width="2"/><g id="wheelRot"><circle cx="50" cy="50" r="30" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="5"/><circle cx="50" cy="50" r="7" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3"/><path d="M50 57v22M43 46L21 40M57 46L79 40" stroke="rgba(255,255,255,.55)" stroke-width="5" stroke-linecap="round"/></g><path d="M12 50l9-8v16zM88 50l-9-8v16z" fill="rgba(255,255,255,.5)"/></svg><button id="bBrake" class="brake" aria-label="Brake">BRAKE</button></div>
<div id="br"><div class="side"><button id="bCam" class="rb" aria-label="Change camera">${ICON.cam}</button><button id="bReset" class="rb" aria-label="Reset to track">${ICON.car}</button><button id="bSide" class="rb" aria-label="Pulse">${ICON.bottle}</button></div>
 <div class="abl" id="abl"></div><button id="bNitro" class="nitro" aria-label="Nitro"><svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="rgba(120,180,255,.2)" stroke-width="5"/><circle id="nRing" cx="50" cy="50" r="46" fill="none" stroke="#4aa3ff" stroke-width="5" stroke-linecap="round" stroke-dasharray="289" stroke-dashoffset="289" transform="rotate(-90 50 50)"/></svg><span class="ni">${ICON.bottle}</span><b>NITRO</b></button><div class="pure" id="pure">PURE RACING</div></div>
<div id="tag"><span class="ln"></span><b>MORE THAN SPEED</b><b>IT'S SURVIVAL</b><span class="ln"></span></div>
<div class="logo wm" id="wm">BLOODY<i>RACE</i></div><div class="logo lbr" id="lbr">BLOODY<i>RACE</i></div>`;

/* ---------- input ---------- */
const INPUT={thr:0,brk:0,str:0,hb:0,nit:0,shift:0,ab:[false,false,false],respawn:false};
const KEYS={};let BIND={thr:['KeyW','ArrowUp'],brk:['KeyS','ArrowDown'],left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],hb:['Space'],nit:['ShiftLeft','ShiftRight'],ab0:['KeyQ'],ab1:['KeyE'],ab2:['KeyR'],cam:['KeyC'],reset:['KeyT','Backspace'],pause:['Escape','KeyP'],up:['KeyX'],down:['KeyZ']};
const BINDNAMES={thr:'Accelerate',brk:'Brake / reverse',left:'Steer left',right:'Steer right',hb:'Handbrake',nit:'Nitro (Redline Burst)',ab0:'Ability 1',ab1:'Ability 2',ab2:'Ability 3',cam:'Change camera',reset:'Reset to track',pause:'Pause',up:'Shift up (manual)',down:'Shift down (manual)'};
try{const b=JSON.parse(localStorage.getItem('bloodyrace_bind')||'null');if(b)BIND=Object.assign(BIND,b)}catch(e){}
const down=a=>BIND[a].some(k=>KEYS[k]);
const touch={steer:0,brake:false,nit:false,auto:false};let isTouch=false;
function pollGamepad(){const gp=(navigator.getGamepads?navigator.getGamepads():[])[0];GP.on=!!gp;if(!gp)return;GP.x=Math.abs(gp.axes[0])>.12?gp.axes[0]:0;GP.thr=gp.buttons[7]?gp.buttons[7].value:0;GP.brk=gp.buttons[6]?gp.buttons[6].value:0;GP.nit=!!(gp.buttons[0]&&gp.buttons[0].pressed);GP.hb=!!(gp.buttons[1]&&gp.buttons[1].pressed);
 const pr=(i)=>!!(gp.buttons[i]&&gp.buttons[i].pressed);for(const[i,k]of[[2,'a0'],[3,'a1'],[5,'a2'],[4,'cam'],[9,'pause']]){if(pr(i)&&!GP['p'+i]){if(k==='cam')cycleCam();else if(k==='pause')togglePause();else INPUT.ab[+k[1]]=true}GP['p'+i]=pr(i)}}
const GP={on:false,x:0,thr:0,brk:0,nit:false,hb:false};
function rumble(m,d){if(!SET.vib)return;try{const gp=navigator.getGamepads()[0];if(gp&&gp.vibrationActuator)gp.vibrationActuator.playEffect('dual-rumble',{duration:d*1000,strongMagnitude:m,weakMagnitude:m*.6})}catch(e){}}
function readInput(){let thr=(down('thr')?1:0),brk=(down('brk')?1:0),str=(down('right')?1:0)-(down('left')?1:0),hb=down('hb')?1:0,nit=down('nit')?1:0;
 if(GP.on){if(GP.thr>.05)thr=GP.thr;if(GP.brk>.05)brk=GP.brk;if(Math.abs(GP.x)>.1)str=GP.x;if(GP.nit)nit=1;if(GP.hb)hb=1}
 if(isTouch||touch.auto){if(touch.steer)str=touch.steer;if(touch.auto&&!KEYS.__k){thr=touch.brake?0:1;brk=touch.brake?1:0}if(touch.nit)nit=1}
 INPUT.thr=thr;INPUT.brk=brk;INPUT.str=str;INPUT.hb=hb;INPUT.nit=nit}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;if(REBIND){e.preventDefault();doRebind(e.code);return}KEYS[e.code]=true;KEYS.__k=true;isTouch=false;if(!e.repeat){
  if(BIND.pause.includes(e.code)&&RACE&&RACE.state!=='finished'){togglePause()}
  else if(BIND.cam.includes(e.code))cycleCam();
  else if(BIND.reset.includes(e.code))INPUT.respawn=true;
  else if(BIND.ab0.includes(e.code))INPUT.ab[0]=true;else if(BIND.ab1.includes(e.code))INPUT.ab[1]=true;else if(BIND.ab2.includes(e.code))INPUT.ab[2]=true;
  else if(BIND.up.includes(e.code))INPUT.shift=1;else if(BIND.down.includes(e.code))INPUT.shift=-1;
  Aud&&Aud.init()}
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()});
addEventListener('keyup',e=>{KEYS[e.code]=false});
addEventListener('blur',()=>{for(const k in KEYS)KEYS[k]=false});
let REBIND=null;function doRebind(code){if(code!=='Escape'){BIND[REBIND]=[code];try{localStorage.setItem('bloodyrace_bind',JSON.stringify(BIND))}catch(e){}}REBIND=null;if(typeof renderSettings==='function')renderSettings()}

/* ---------- audio ---------- */
const SNDP={v10:{m:5,lp:1.1},v8:{m:4,lp:1},big:{m:4,lp:.8,sub:1.3},rally:{m:2,lp:1.1,turbo:1,pops:1},diesel:{m:2,lp:.6,sub:1.4},rotary:{m:3,lp:1.6,hi:1.5,w:'triangle'},v12:{m:6,lp:1.3,hi:1.2},v8f:{m:4,lp:1.4,hi:1.3,pops:1},w16:{m:8,lp:1.2,turbo:1,pops:1},flat6:{m:3,lp:1.2,hi:1.1},boxer:{m:2,lp:.9,pops:1,sub:1.2,turbo:1},i4t:{m:2,lp:1.3,turbo:1,pops:1},i6:{m:3,lp:1.2,turbo:1,pops:1},blower:{m:4,lp:1.1,whine:1,sub:1.2},ev:{m:0,lp:1,whine:1}};
const Aud=(()=>{const A={ctx:null,on:false};let whO,whG,tfF,revC,revG,seaG,lastGear=0,prevThr=0,master,gEng,gMus,gSfx,gVo,gUi,eo=[],eg,ef,noise,tireG,tireF,windG,roadG,rainG,rg2,turbo,turboG,sirenO,sirenG,rivO,rivG,rivF,musT=0,step=0,intens=0,evoice=null;
 function mkNoise(c){const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;s.loop=true;return s}
 A.init=function(){if(A.ctx){if(A.ctx.state==='suspended')A.ctx.resume();return}try{const c=A.ctx=new(window.AudioContext||window.webkitAudioContext)();
  master=c.createGain();master.connect(c.destination);const mk=()=>{const g=c.createGain();g.connect(master);return g};gEng=mk();gMus=mk();gSfx=mk();gVo=mk();gUi=mk();A.vol();
  // engine
  eg=c.createGain();eg.gain.value=0;ef=c.createBiquadFilter();ef.type='lowpass';ef.frequency.value=900;ef.connect(eg);eg.connect(gEng);
  const o1=c.createOscillator(),o2=c.createOscillator(),o3=c.createOscillator();o1.type='sawtooth';o2.type='square';o3.type='sine';const og=[c.createGain(),c.createGain(),c.createGain()];og[0].gain.value=.5;og[1].gain.value=.22;og[2].gain.value=.6;[o1,o2,o3].forEach((o,i)=>{o.connect(og[i]);og[i].connect(ef);o.start()});eo=[o1,o2,o3];
  noise=mkNoise(c);noise.start();
  const ng=(type,f,q)=>{const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q||1;const g=c.createGain();g.gain.value=0;noise.connect(fl);fl.connect(g);return[fl,g]};
  [tireF,tireG]=ng('bandpass',1100,5);tireG.connect(gSfx);[,windG]=ng('lowpass',900,.5);windG.connect(gSfx);[,roadG]=ng('lowpass',160,.7);roadG.connect(gEng);[,rainG]=ng('highpass',3500,.4);rainG.connect(gSfx);
  const[tf,tg]=ng('bandpass',2800,12);tfF=tf;turboG=tg;turboG.connect(gEng);whO=c.createOscillator();whO.type='sine';whG=c.createGain();whG.gain.value=0;whO.connect(whG);whG.connect(gEng);whO.start();[,seaG]=ng('lowpass',420,.4);seaG.gain.value=.05;seaG.connect(gSfx);
  revC=c.createConvolver();{const n=c.sampleRate*1.8,b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}revC.buffer=b}revG=c.createGain();revG.gain.value=0;gEng.connect(revC);gSfx.connect(revC);revC.connect(revG);revG.connect(master);const[,sg]=ng('highpass',6000,.5);rg2=sg;
  sirenO=c.createOscillator();sirenO.type='square';sirenG=c.createGain();sirenG.gain.value=0;const sf=c.createBiquadFilter();sf.type='lowpass';sf.frequency.value=1800;sirenO.connect(sf);sf.connect(sirenG);sirenG.connect(gSfx);sirenO.start();
  rivO=c.createOscillator();rivO.type='sawtooth';rivG=c.createGain();rivG.gain.value=0;rivF=c.createBiquadFilter();rivF.type='lowpass';rivF.frequency.value=800;rivO.connect(rivF);rivF.connect(rivG);rivG.connect(gEng);rivO.start();
  A.on=true;A.music()}catch(e){console.warn('audio',e)}};
 A.vol=function(){if(!A.ctx)return;const v=SET.vol,t=A.ctx.currentTime;master.gain.setTargetAtTime(v.master,t,.05);gEng.gain.setTargetAtTime(v.engine,t,.05);gMus.gain.setTargetAtTime(v.music*.55,t,.05);gSfx.gain.setTargetAtTime(v.sfx,t,.05);gVo.gain.setTargetAtTime(v.voice,t,.05);gUi.gain.setTargetAtTime(v.ui,t,.05)};
 function tone(f,d,type,vol,dst,when,slide){const c=A.ctx;const o=c.createOscillator(),g=c.createGain();o.type=type||'sine';const t=when||c.currentTime;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(dst||gSfx);o.start(t);o.stop(t+d+.05)}
 function burst(d,f,vol,dst,q){const c=A.ctx;const s=mkNoise(c);const fl=c.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q||1;const g=c.createGain();g.gain.setValueAtTime(vol,c.currentTime);g.gain.exponentialRampToValueAtTime(.0005,c.currentTime+d);s.connect(fl);fl.connect(g);g.connect(dst||gSfx);s.start();s.stop(c.currentTime+d+.05)}
 A.hit=function(v){if(!A.on)return;const k=clamp(v/18,.1,1);burst(.25+k*.3,300+k*500,.5*k+.1,gSfx,.8);tone(90+k*40,.25,'sine',.5*k,gSfx,0,40);if(v>8)burst(.4,3000,.18*k,gSfx,2)};
 A.ui=function(n){if(!A.on)return;const t=A.ctx.currentTime;if(n==='near'){burst(.35,1800,.28,gSfx,1.4);tone(660,.12,'triangle',.18,gUi)}else if(n==='warn'){tone(900,.12,'square',.14,gUi);tone(900,.12,'square',.14,gUi,t+.16)}else if(n==='good'){tone(520,.1,'triangle',.2,gUi);tone(780,.14,'triangle',.2,gUi,t+.09)}else if(n==='win'){[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.22,gUi,t+i*.11))}else if(n==='guard'){tone(300,.3,'sine',.3,gUi,0,900)}else if(n==='click'){tone(480,.05,'square',.08,gUi)}else if(n==='buy'){tone(660,.08,'triangle',.2,gUi);tone(990,.16,'triangle',.2,gUi,t+.08)}};
 A.ability=function(n){if(!A.on)return;const t=A.ctx.currentTime;if(n==='nitro'){burst(.7,1200,.5,gSfx,.6);tone(180,.6,'sawtooth',.18,gSfx,0,900)}else if(n==='pulse'){tone(700,.36,'sawtooth',.14,gSfx,0,150)}else if(n==='pulse2'){burst(.5,500,.5,gSfx,.7);tone(110,.5,'sine',.6,gSfx,0,35)}else if(n==='counter'){tone(880,.1,'square',.2,gUi);tone(1320,.2,'square',.2,gUi,t+.08)}else tone(420,.3,'triangle',.25,gSfx,0,840)};
 A.beep=function(n){if(!A.on)return;tone(n?440:880,n?.18:.5,'square',.2,gUi)};
 A.thunder=function(){if(!A.on)return;burst(2.2,120,.9,gSfx,.5);burst(1.4,60,.9,gSfx,.5)};
 A.rev=function(){if(!A.on)return;A.revT=.9};
 A.music=function(){if(!A.on)return;const c=A.ctx;const bpm=124,spb=60/bpm/4;if(!musT)musT=c.currentTime+.1;const ahead=c.currentTime+.4;
  while(musT<ahead){const s=step%64,t=musT;const k=intens,bar=Math.floor(s/16)%4;const root=[55,55,49,58.27][bar];
   if(s%4===0&&k>.1)tone(150,.16,'sine',.5*gMusV(),gMus,t,45);
   if(k>.35&&s%4===2)burst2(.04,9000,.07,t);
   if(k>.55&&(s%16===4||s%16===12)){tone(220,.12,'triangle',.2,gMus,t,110);burst2(.1,2200,.12,t)}
   if(k>.2){const bn=[1,1,2,1,1.5,1,2,3][s%8];tone(root*bn,spb*1.6,'sawtooth',.11,gMus,t)}
   if(k>.45&&s%2===0){const arp=[1,1.5,2,3,2,1.5,2,2.5][(s>>1)%8];tone(root*4*arp*(bar===3?1.12:1),spb*1.4,'square',.05,gMus,t)}
   if(s%16===0)pad(root*2,spb*16,t);
   musT+=spb;step++}
  setTimeout(()=>A.music(),120)};
 function gMusV(){return 1}
 function burst2(d,f,v,t){const c=A.ctx;const s=mkNoise(c);const fl=c.createBiquadFilter();fl.type='highpass';fl.frequency.value=f;const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(fl);fl.connect(g);g.connect(gMus);s.start(t);s.stop(t+d+.05)}
 function pad(f,d,t){const c=A.ctx;for(const m of[1,1.5,1.2]){const o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.value=f*m;const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=700;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+1);g.gain.linearRampToValueAtTime(0,t+d);o.connect(fl);fl.connect(g);g.connect(gMus);o.start(t);o.stop(t+d+.1)}}
 A.update=function(P,dt,race,cars){if(!A.on)return;const c=A.ctx,t=c.currentTime;
  let target=.12;if(race){target=.3+(race.state==='racing'?.25:0);const lead=P.rank?1-(P.rank-1)/Math.max(1,race.ai.length):0;target+=lead*.15;if(P.nitroOn)target+=.2;if(race.heat)target+=race.heat*.1;if(P.warn>0||P.fx.stun>0)target+=.15;if(race.laps<90&&P.lap>=race.laps-1)target+=.15;if(race.end)target=.2}
  intens+=(Math.min(1,target)-intens)*Math.min(1,dt*.8);
  if(!race||!P){eg.gain.setTargetAtTime(A.revT>0?.35:0,t,.1);if(A.revT>0){A.revT-=dt;const f=(900+7000*Math.sin(Math.max(0,A.revT)/.9*Math.PI))/60*4;eo[0].frequency.setTargetAtTime(f,t,.03);eo[1].frequency.setTargetAtTime(f*.5,t,.03);eo[2].frequency.setTargetAtTime(f*.5,t,.03);ef.frequency.setTargetAtTime(500+f*3,t,.05)}tireG.gain.setTargetAtTime(0,t,.1);windG.gain.setTargetAtTime(0,t,.1);roadG.gain.setTargetAtTime(0,t,.1);rainG.gain.setTargetAtTime(0,t,.1);turboG.gain.setTargetAtTime(0,t,.1);sirenG.gain.setTargetAtTime(0,t,.1);rivG.gain.setTargetAtTime(0,t,.1);return}
  const ev=P.base.ev;const rpm=P.rpm;const pr=SNDP[P.snd]||SNDP.v8;const load=P.inp.thr;const fb=ev?(240+Math.max(0,rpm-1000)/9000*1900):rpm/60*pr.m*.5*2;const f=fb;
  const sub=pr.sub||1;eo[0].frequency.setTargetAtTime(f,t,.03);eo[1].frequency.setTargetAtTime(f*(pr.hi?1.5:.5),t,.03);eo[2].frequency.setTargetAtTime(f*(ev?1.5:.5),t,.03);
  eo[0].type=ev?'sine':pr.w||'sawtooth';eo[1].type=ev?'triangle':(pr.hi?'sawtooth':'square');
  ef.frequency.setTargetAtTime(ev?4000:(500+rpm*.45+load*900)*pr.lp,t,.05);eg.gain.setTargetAtTime(((ev?.09:.16)+load*(ev?.05:.12)+(race.state==='racing'?0:.02))*(sub>1?1.1:1),t,.05);
  // shift blip, pops, whine, turbo whistle
  if(!ev&&P.gear!==lastGear){if(P.gear>lastGear&&pr.pops&&load>.6)tone(900+Math.random()*300,.05,'square',.05,gSfx);if(pr.turbo&&load<.2)burst(.35,3600,.12,gEng,3);lastGear=P.gear;eg.gain.setTargetAtTime(.04,t,.01)}
  if(pr.pops&&prevThr>.6&&load<.1&&rpm>4200&&Math.random()<.5){burst(.07,260,.5,gSfx,.8);burst(.05,2400,.2,gSfx,1.2)}
  if(pr.pops&&load<.1&&rpm>5000&&Math.random()<.05)burst(.05,300,.3,gSfx,.8);prevThr=load;
  whO.frequency.setTargetAtTime(ev?300+Math.max(0,rpm-1000)/9000*3200:(pr.whine?rpm*.9:600),t,.05);whG.gain.setTargetAtTime((ev?.05+load*.04:pr.whine?load*.035:0),t,.1);
  tfF.frequency.setTargetAtTime(2000+load*1800+rpm*.15,t,.1);
  const inTun=Trk.N&&(P.idx/Trk.N>TUN.a&&P.idx/Trk.N<TUN.b);revG.gain.setTargetAtTime(inTun?.55:.04,t,.15);
  const spd=Math.hypot(P.vx,P.vz);windG.gain.setTargetAtTime(Math.min(.35,Math.pow(spd/90,2)*.4),t,.1);roadG.gain.setTargetAtTime(Math.min(.2,spd/90*.2)*(P.air?0:1),t,.1);
  tireG.gain.setTargetAtTime(P.air?0:Math.min(.28,(P.drift?.18:0)+(P.wheelspin?.08:0)+(P.inp.brk>.8&&spd>20?.1:0)+Math.max(0,Math.abs(P.vl)-1.5)*.03),t,.04);tireF.frequency.setTargetAtTime(900+Math.abs(P.vl)*50,t,.1);
  rainG.gain.setTargetAtTime(WX.rain*.1,t,.4);turboG.gain.setTargetAtTime((ev||!pr.turbo)?0:Math.max(0,load*(rpm-3000)/6000*.07),t,.08);
  // doppler rival
  let best=null,bd=1e9;for(const o of cars){if(o===P||o.kind==='traffic'||o.out)continue;const d=(o.x-P.x)**2+(o.z-P.z)**2;if(d<bd){bd=d;best=o}}
  if(best&&bd<90*90){const dist=Math.sqrt(bd),nx=(best.x-P.x)/dist,nz=(best.z-P.z)/dist;const vr=(best.vx-P.vx)*nx+(best.vz-P.vz)*nz;const dop=1/(1+(vr)/340*3);const fr=(best.rpm||2000)/60*4*dop;rivO.frequency.setTargetAtTime(fr,t,.05);rivF.frequency.setTargetAtTime(500+fr*2,t,.05);rivG.gain.setTargetAtTime(Math.max(0,1-dist/90)*.07,t,.05)}else rivG.gain.setTargetAtTime(0,t,.2);
  // siren
  let sd=1e9;for(const o of race.police||[])sd=Math.min(sd,Math.hypot(o.x-P.x,o.z-P.z));if(race.mode==='pursuit'&&sd<260){const ph=(t%1.4)/1.4;sirenO.frequency.setTargetAtTime(ph<.5?740:980,t,.01);sirenG.gain.setTargetAtTime(Math.max(0,1-sd/260)*.05,t,.05)}else sirenG.gain.setTargetAtTime(0,t,.1)}
 return A})();

/* ---------- toasts / HUD helpers ---------- */
function toast(txt,cls,ms){const w=$('#toasts');if(!w)return;const d=document.createElement('div');d.className='toast '+(cls||'');d.textContent=txt;w.appendChild(d);while(w.children.length>3)w.removeChild(w.firstChild);setTimeout(()=>d.classList.add('out'),(ms||1400)-300);setTimeout(()=>d.remove(),ms||1400)}
let nearT=0,nearTxt='';function popNear(t){nearTxt=t;nearT=1.6;const n=$('#near');if(n){const m=t.match(/^(.*?)\s*\+\s*(\d+)$/);n.innerHTML=m?`<span>${m[1]} +</span><b>${m[2]}</b>`:`<span>${t}</span>`;n.classList.remove('show');void n.offsetWidth;n.classList.add('show')}}
function sub(t){const s=$('#subs');if(!s||!SET.subs)return;s.textContent=t;s.classList.add('show');clearTimeout(sub.t);sub.t=setTimeout(()=>s.classList.remove('show'),3200)}
function banner(t){const b=$('#banner');if(!b)return;b.textContent=t;b.classList.remove('show');void b.offsetWidth;b.classList.add('show')}
function bigCount(t){const b=$('#count');if(!b)return;b.textContent=t;b.className='';void b.offsetWidth;b.className='pop'+(t==='GO'?' go':'')}
const hc={};function setT(id,v){if(hc[id]!==v){hc[id]=v;const e=$('#'+id);if(e)e.textContent=v}}
function setW(id,v){const k='w'+id;if(hc[k]!==v){hc[k]=v;const e=$('#'+id);if(e)e.style.width=v}}
function updateHUD(dt){const r=RACE;if(!r)return;const P=r.player;const kmh=SET.units==='mph'?2.23694:3.6;const spd=Math.hypot(P.vx,P.vz)*kmh;
 setT('hSpd',String(Math.round(spd)));setT('hUnit',SET.units==='mph'?'MPH':'KM/H');
 const total=r.cars.filter(c=>c.kind==='player'||c.kind==='ai').length;
 const showPos=r.ai.length>0;$('#tl .pos').style.display='';
 if(showPos){setT('hPos',String(P.rank||1));setT('hPosOf','/'+total)}else{setT('hPos','—');setT('hPosOf','')}
 if(r.laps<90){setT('hLap',String(clamp(P.lap+1,1,r.laps)));setT('hLapOf','/'+r.laps)}else{setT('hLap',r.mode==='elim'?String(r.elimCount||0):'—');setT('hLapOf',r.mode==='elim'?' OUT':'')}
 const tv=r.timeLimit?Math.max(0,r.timeLimit-r.raceT):r.raceT;setT('hTime',tv>0?fmtTime(tv):'00:00.00');
 // board
 if(r.ai.length){const arr=r.cars.filter(c=>c.kind==='player'||c.kind==='ai').slice().sort((a,b)=>a.rank-b.rank);const key=arr.map(c=>c.name+(c.out?'x':'')).join();let rows=arr.slice(0,6);if(!rows.includes(P))rows=rows.slice(0,5).concat([P]);
  const html=rows.map(c=>`<li class="${c===P?'me':''}${c.out?' out':''}"><b>${c.rank}</b><span>${c===P?'You':c.name}</span></li>`).join('');if(hc.board!==html){hc.board=html;$('#board').innerHTML=html}}
 else if(hc.board!==''){hc.board='';$('#board').innerHTML=''}
 // special panel (mode info)
 let sp='';if(r.mode==='drift'||r.mode==='stunt')sp=`<div class="sp"><em>SCORE</em><b>${Math.round(r.score)}</b></div>`;
 if(r.mode==='drift')sp+=`<div class="sp"><em>MULTIPLIER</em><b>x${r.driftMult}</b></div>`;
 if(r.mode==='elim'&&r.state==='racing')sp=`<div class="sp"><em>NEXT ELIMINATION</em><b>${Math.max(0,Math.ceil(r.elimT))}s</b></div>`;
 if(r.mode==='highway'||r.mode==='circuit'||r.mode==='havoc')sp=r.stats.near?`<div class="sp"><em>NEAR MISSES</em><b>${r.stats.near}</b></div>`:'';
 if(r.mode==='trial')sp=`<div class="sp"><em>BEST LAP</em><b>${fmtTime(SAVE.best.trial)}</b></div>`;
 if(hc.sp!==sp){hc.sp=sp;$('#special').innerHTML=sp}
 // objectives
 const oh=r.objs.map(o=>{const done=o.done||o.f();return`<li class="${done?'ok':''}"><i></i><span>${o.text}</span><em>${o.p&&!done?o.p():''}</em></li>`}).join('');if(hc.obj!==oh){hc.obj=oh;$('#objList').innerHTML=oh}
 // drift banner
 const dr=$('#drift');const chain=Math.round(r.driftChain);if(chain>30&&P.drift||r.driftIdle<.8&&chain>30){dr.classList.add('on');setT('driftT','DRIFT +'+chain+(r.driftMult>1?'  x'+r.driftMult:''))}else dr.classList.remove('on');
 // condition
 const hpv=P.hp;for(const[id,k]of[['cEng','engine'],['cTyr','tires'],['cBrk','brakes'],['cBody','body'],['cEqp','equip']]){const v=Math.round(hpv[k]*100);const key='c'+id;if(hc[key]!==v){hc[key]=v;const e=$('#'+id);e.style.setProperty('--v',v+'%');e.className=v<30?'bad':v<60?'mid':''}}
 // nitro / abilities
 const tac=r.tactical;$('#br').classList.toggle('pure-on',!tac);const en=tac?P.energy:0;const ring=$('#nRing');const off=289*(1-en/100);if(hc.nr!==Math.round(off)){hc.nr=Math.round(off);ring.style.strokeDashoffset=off}
 $('#bNitro').classList.toggle('on',P.nitroOn);$('#bNitro').classList.toggle('ready',tac&&en>20);
 const al=$('#abl');if(!al.dataset.car||al.dataset.car!==SAVE.sel+tac){al.dataset.car=SAVE.sel+tac;al.innerHTML=P.abil.map((n,i)=>`<button class="ab" data-i="${i}" aria-label="${ABIL[n].n}"><svg class="cd" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="3"/><circle class="cdr" cx="20" cy="20" r="18" fill="none" stroke="#6ad0ff" stroke-width="3" stroke-dasharray="113" stroke-dashoffset="0" transform="rotate(-90 20 20)"/></svg>${ICON[n]}<kbd>${BIND['ab'+i][0].replace('Key','')}</kbd></button>`).join('')}
 $$('.ab',al).forEach((b,i)=>{const n=P.abil[i];const A=ABIL[n];const ready=canUse(P,n);const cdp=P.cd[n]>0?P.cd[n]/A.cd:0;const lack=!ready&&P.cd[n]<=0;b.classList.toggle('rdy',ready);b.classList.toggle('lack',lack);const c=b.querySelector('.cdr');c.style.strokeDashoffset=113*(cdp>0?1-cdp:(ready?0:113*0+ (1-Math.min(1,en/(A.cost))) *113));})
 // heat
 const hs=$('#heat');if(r.mode==='pursuit'){hs.classList.add('on');const h=r.heat;if(hc.heat!==h){hc.heat=h;$('#stars').innerHTML=Array.from({length:6},(_,i)=>`<s class="${i<h?'on':''}">★</s>`).join('')}$('#bustBar').style.width=Math.min(100,r.bust/2.6*100)+'%';$('.bust',hs).classList.toggle('show',r.bust>.05);setT('distLeft',r.distLeft!==undefined?Math.round(r.distLeft)+' m to extraction':'')}else hs.classList.remove('on');
 // warn
 $('#warn').classList.toggle('on',r.warnT>0);$('#vig').classList.toggle('on',r.warnT>0||P.fx.stun>0);
 // wheel
 $('#wheelRot').style.transform=`rotate(${P.str*80}deg)`;$('#wheelRot').style.transformOrigin='50% 50%';
 // minimap
 drawMini(r,P)}
function drawMini(r,P){const cv=$('#mini');const x=cv.getContext('2d');const W=300,cx=150,cy=150,sc=.3;x.clearRect(0,0,W,W);x.save();x.beginPath();x.arc(cx,cy,146,0,TAU);x.clip();x.fillStyle='rgba(8,12,20,.78)';x.fillRect(0,0,W,W);
 const sn=Math.sin(P.psi),cs=Math.cos(P.psi);const tp=(px,pz)=>{const dx=px-P.x,dz=pz-P.z;return[cx+(dx*-cs+dz*sn)*sc,cy-(dx*sn+dz*cs)*sc]};
 const i0=P.idx,N=Trk.N;const stepI=3;const path=(a,b)=>{x.beginPath();let first=true;for(let k=a;k<=b;k+=stepI){const i=((i0+k)%N+N)%N;const p=tp(Trk.px[i],Trk.pz[i]);if(first){x.moveTo(p[0],p[1]);first=false}else x.lineTo(p[0],p[1])}x.stroke()};
 x.lineCap='round';x.lineJoin='round';x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=11;path(-260,260);x.strokeStyle='rgba(225,232,245,.9)';x.lineWidth=7;path(-260,260);x.strokeStyle='#2c8dff';x.lineWidth=7;path(0,150);
 // ramps
 x.fillStyle='#ffb347';for(const rp of RAMPS){const q=Trk.interp(rp.s*Trk.L);const p=tp(q.x+q.rx*7,q.z+q.rz*7);x.fillRect(p[0]-3,p[1]-3,6,6)}
 if(r.beaconS!==undefined){const q=Trk.interp(r.beaconS);const p=tp(q.x,q.z);x.strokeStyle='#38e08a';x.lineWidth=3;x.beginPath();x.arc(p[0],p[1],8,0,TAU);x.stroke()}
 const fl=Math.floor(performance.now()/180)%2;for(const c of r.cars){if(c===P||c.out||c.kind==='ghost')continue;const p=tp(c.x,c.z);if(Math.hypot(p[0]-cx,p[1]-cy)>150)continue;if(c.kind==='ai'){x.fillStyle='#ff2d34';x.beginPath();x.arc(p[0],p[1],6.5,0,TAU);x.fill();x.strokeStyle='#fff';x.lineWidth=1.5;x.stroke()}else if(c.kind==='police'){x.fillStyle=fl?'#ff2d34':'#2c8dff';x.beginPath();x.arc(p[0],p[1],5.5,0,TAU);x.fill()}else{x.fillStyle='rgba(160,170,190,.55)';x.fillRect(p[0]-2,p[1]-2,4,4)}}
 x.fillStyle='#fff';x.shadowColor='#2c8dff';x.shadowBlur=12;x.beginPath();x.moveTo(cx,cy-12);x.lineTo(cx+8,cy+9);x.lineTo(cx,cy+4);x.lineTo(cx-8,cy+9);x.closePath();x.fill();x.restore();
 x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.beginPath();x.arc(cx,cy,146,0,TAU);x.stroke();
 const n=$('#north');if(n){const ax=Math.sin(P.psi),ay=Math.cos(P.psi);n.style.left=(50+ax*46)+'%';n.style.top=(50+ay*46)+'%'}}

/* ---------- camera ---------- */
const CAMNAMES=['Chase','Close chase','Hood','Cockpit','Bumper','Replay','Spectator'];
function cycleCam(){if(!RACE)return;CAM.mode=(CAM.mode+1)%5;CAM.init=false;const P=RACE.player;P.view.setCockpit(CAM.mode===3);toast('CAMERA: '+CAMNAMES[CAM.mode].toUpperCase(),'',900)}
function updateCamera(dt,cam){const r=RACE;
 if(!r){garageCam(dt,cam);return}
 const P=r.player,spd=Math.hypot(P.vx,P.vz);const mode=CAM.mode;const ground=P.y;
 let tx,ty,tz,px,py,pz,fov=1.02+SET.fovAdd*.0175+Math.min(.3,spd/90*.32)+(P.nitroOn?.14:0);
 if(P.view.cockpit!==(mode===3)&&mode!==5)P.view.setCockpit(mode===3);
 if(r.state==='intro'){const t=1-r.intro/2.6;const a=P.psi+Math.PI*(.75-.75*t)+.6;const d=9-3*t;px=P.x+Math.sin(a)*d;pz=P.z+Math.cos(a)*d;py=P.y+1.3+1.4*(1-t);tx=P.x;tz=P.z;ty=P.y+.7;fov=.85;CAM.init=false}
 else if(mode===5||r.end){CAM.orbit+=dt*.45;const a=P.psi+Math.PI+Math.sin(CAM.orbit)*1.4+.5;const d=8.5;px=P.x+Math.sin(a)*d;pz=P.z+Math.cos(a)*d;py=P.y+1.6+Math.sin(CAM.orbit*.7)*.6;tx=P.x+P.vx*.15;tz=P.z+P.vz*.15;ty=P.y+.8;fov=.8}
 else if(mode===6){CAM.orbit+=dt*.3;const L=r.cars.filter(c=>c.kind==='ai'&&!c.out).sort((a,b)=>b.prog-a.prog)[0]||P;px=L.x+Math.sin(CAM.orbit)*30;pz=L.z+Math.cos(CAM.orbit)*30;py=L.y+9;tx=L.x;tz=L.z;ty=L.y+1;fov=.9}
 else if(mode<=1){const vAng=spd>6?Math.atan2(P.vx,P.vz):P.psi;const target=P.psi+angDiff(vAng,P.psi)*.35;if(!CAM.init){CAM.yaw=target;CAM.init=true}CAM.yaw+=angDiff(target,CAM.yaw)*(1-Math.exp(-5.5*dt));
  const dist=(mode===0?6.3:4.4)*SET.camDist+spd*.016+(P.nitroOn?1.1:0),h=mode===0?2.15:1.5;px=P.x-Math.sin(CAM.yaw)*dist;pz=P.z-Math.cos(CAM.yaw)*dist;py=P.y+h+Math.max(0,P.pitch)*2;
  const la=mode===0?7:5;tx=P.x+Math.sin(CAM.yaw)*la;tz=P.z+Math.cos(CAM.yaw)*la;ty=P.y+.9+P.pitch*3}
 else{const lx=mode===2?0:.36,lz=mode===2?1.0:mode===3?-.12:P.L*.5+.15,ly=mode===2?1.0:mode===3?1.0:.55;const o=rotL(P.psi,lx,lz);px=P.x+o[0];pz=P.z+o[1];py=P.y+ly+(mode===4?0:P.pitch*.4);const ahead=40;const pa=P.pitch;tx=P.x+Math.sin(P.psi)*ahead;tz=P.z+Math.cos(P.psi)*ahead;ty=py-Math.tan(pa)*10*0+(-.02*ahead)+Math.sin(pa)*ahead*.4;if(mode===3){cam.near=.1}}
 const sh=SET.shake?CAMFX.shake*.28+(spd>65?(spd-65)/40*.025:0):0;if(sh>0){px+=(Math.random()-.5)*sh;py+=(Math.random()-.5)*sh;pz+=(Math.random()-.5)*sh}
 const gh=Trk.groundH(Trk.locate(px,pz,P.idx).s,0)||0;cam.pos=[px,Math.max(py,Math.min(P.y,gh)+.7),pz];cam.target=[tx,ty,tz];cam.fov=fov;cam.near=mode===3?.12:.35}
const GAR={yaw:.7,pitch:.14,dist:7.2,auto:true,car:null,spin:0};
function garageCam(dt,cam){if(GAR.auto)GAR.yaw+=dt*.25;const c=GAR.car;const bx=c?c.root.p[0]:0,by=c?c.root.p[1]:0,bz=c?c.root.p[2]:0;const d=GAR.dist;cam.pos=[bx+Math.sin(GAR.yaw)*Math.cos(GAR.pitch)*d,by+.7+Math.sin(GAR.pitch)*d,bz+Math.cos(GAR.yaw)*Math.cos(GAR.pitch)*d];cam.target=[bx,by+.65,bz];cam.fov=.82;cam.near=.3}

/* ---------- boot / loop ---------- */
let cam={pos:[0,3,-8],target:[0,1,0],fov:1.05},paused=false,last=0,booted=false,GARV=null;
const QUAL={low:{shadows:0,msaa:0,bloom:0,scale:.7},medium:{shadows:1024,msaa:0,bloom:.3,scale:.9},high:{shadows:2048,msaa:4,bloom:.45,scale:1},ultra:{shadows:4096,msaa:4,bloom:.55,scale:1.25},cinematic:{shadows:4096,msaa:4,bloom:.7,scale:1.5}};
const AUTO={k:1,t:0,ema:16,fps:0};
function applyGfx(){const q=Object.assign({},QUAL[SET.gfx]||QUAL.high);q.scale*=AUTO.k;R.setQuality(q);R.post.vig=SET.gfx==='cinematic'?.5:.35}
function boot(){const prog=(p,t)=>{$('#lbar').style.width=p+'%';$('#ltxt').textContent=t};
 try{SAVE=loadSave();if(SAVE.settings)Object.assign(SET,SAVE.settings,{vol:Object.assign({},SET.vol,SAVE.settings.vol||{}),assist:Object.assign({},SET.assist,SAVE.settings.assist||{})});if(matchMedia('(pointer:coarse)').matches){isTouch=true;if(!(SAVE.settings&&SAVE.settings.gfx))SET.gfx='medium'}
 const cv=$('#gl');R=new Renderer(cv);prog(15,'Building the coast road');
 setTimeout(()=>{try{scene={roots:[],insts:[],particles:[],shadowCenter:[0,0,0],shadowSize:62};WORLD=buildWorld(R,scene);DYN=new Node();scene.roots.push(DYN);prog(60,'Lighting the sunset');
  PART.smoke=new Particles(R.gl,2600,false);PART.spark=new Particles(R.gl,1400,true);PART.fx=new Particles(R.gl,900,true);scene.particles=[PART.smoke,PART.fx,PART.spark];scene.rain=makeRain(R,1800);
  heliObj=buildHeli(R);DYN.add(heliObj.root);DYN.add(heliObj.beam);heliObj.root.vis=false;heliObj.beam.vis=false;
  for(let i=0;i<5;i++){const m=Mat({color:[2,1,1,1],unlit:1,mode:3,recv:0,dbl:1,fog:0});const n=new Node(R.geo(G.torus(1,.035,48,6)),m);n.mat=m;n.r=[Math.PI/2,0,0];n.vis=false;n.life=0;DYN.add(n);ringFx.push(n)}
  ENVN='sunset';const P0=applyEnv(R,'sunset',false);setLamps(WORLD,P0,false);applyGfx();resize();$('#hud').innerHTML=HUD_HTML;bindHUD();prog(100,'Ready');
  Aud.vol();booted=true;$('#loading').classList.add('gone');setTimeout(()=>$('#loading').remove(),700);openTitle();requestAnimationFrame(frame)}catch(e){fatal(e)}},30)}catch(e){fatal(e)}}
function fatal(e){console.error(e);const l=$('#loading');if(l)l.innerHTML='<div class="logo">BLOODY<i>RACE</i></div><p class="err">This game needs WebGL 2. Try a recent Chrome, Edge, Firefox or Safari with hardware acceleration enabled.</p><p class="err2">'+String(e&&e.message||e).slice(0,200)+'</p>'}
function resize(){const a=$('#app');if(R)R.resize(a.clientWidth,a.clientHeight)}
addEventListener('resize',resize);
function bindHUD(){$('#bPause').onclick=()=>togglePause();$('#bCam').onclick=cycleCam;$('#bReset').onclick=()=>{INPUT.respawn=true};
 const nit=$('#bNitro');const pd=(e,f)=>{e.preventDefault();isTouch=e.pointerType==='touch'||isTouch;Aud.init();f()};
 nit.addEventListener('pointerdown',e=>pd(e,()=>{touch.nit=true}));addEventListener('pointerup',()=>{touch.nit=false});nit.addEventListener('pointercancel',()=>{touch.nit=false});
 $('#abl').addEventListener('pointerdown',e=>{const b=e.target.closest('.ab');if(b){pd(e,()=>{INPUT.ab[+b.dataset.i]=true})}});
 $('#bSide').addEventListener('pointerdown',e=>pd(e,()=>{INPUT.ab[0]=true}));
 const br=$('#bBrake');br.addEventListener('pointerdown',e=>pd(e,()=>{touch.brake=true;touch.auto=true}));addEventListener('pointerup',()=>{touch.brake=false});
 const wp=$('#wheelpad');let drag=null;wp.addEventListener('pointerdown',e=>{if(e.target.closest('.brake'))return;e.preventDefault();drag=e.pointerId;wp.setPointerCapture(e.pointerId);touch.auto=e.pointerType==='touch';isTouch=e.pointerType==='touch'||isTouch;mv(e)});
 const mv=e=>{const rc=wp.getBoundingClientRect();touch.steer=clamp((e.clientX-(rc.left+rc.width/2))/(rc.width*.4),-1,1)};wp.addEventListener('pointermove',e=>{if(drag===e.pointerId)mv(e)});const up=e=>{if(drag===e.pointerId){drag=null;touch.steer=0}};wp.addEventListener('pointerup',up);wp.addEventListener('pointercancel',up)}
function togglePause(){if(!RACE||RACE.state==='finished'&&RACE.end)return;paused=!paused;if(paused)openPause();else closeScreen()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&RACE&&!paused&&RACE.state==='racing')togglePause()});
function applyAccess(){document.documentElement.style.setProperty('--ui',String(SET.uiScale));document.body.classList.toggle('cb',!!SET.cb);document.body.classList.toggle('reduce',!SET.shake&&!SET.blur)}
function frame(now){requestAnimationFrame(frame);if(!booted)return;const raw=now-(frame.p||now);frame.p=now;if(raw>0&&raw<250){AUTO.ema+=(raw-AUTO.ema)*.06;AUTO.t+=raw/1000;if(AUTO.t>2.5){AUTO.t=0;if(SET.autoRes!==false&&!URLQ.has('noauto')&&!document.hidden){if(AUTO.ema>27&&AUTO.k>.55){AUTO.k=Math.max(.55,AUTO.k-.1);applyGfx();resize()}else if(AUTO.ema<15.5&&AUTO.k<1){AUTO.k=Math.min(1,AUTO.k+.05);applyGfx();resize()}}}
 if(SET.fps){let f=$('#fps');if(!f){f=document.createElement('div');f.id='fps';$('#app').appendChild(f)}if((frame.c=(frame.c||0)+1)%20===0)f.textContent=Math.round(1000/AUTO.ema)+' FPS · res '+Math.round(AUTO.k*100)+'%'}else{const f=$('#fps');f&&f.remove()}}
 let dt=Math.min(.05,(now-last)/1000||.016);last=now;if(paused)dt=0;pollGamepad();readInput();
 const sdt=dt*TS;
 if(RACE){if(!paused){const n=Math.max(1,Math.ceil(sdt/.02));for(let i=0;i<n;i++)updateRace(sdt/n,INPUT)}}
 else{if(GARV&&GARV.view){GARV.view.root.r[1]=GAR.spin}GAR.spin=0}
 for(const p of scene.particles)p.update(sdt);
 R.skyTime=(R.skyTime||0)+sdt;
 // camera & post
 updateCamera(dt,cam);
 const P=RACE?RACE.player:null;const spd=P?Math.hypot(P.vx,P.vz):0;
 R.post.blur=SET.blur&&P?Math.min(.9,Math.max(0,(spd-38)/60)+(P.nitroOn?.35:0)):0;R.post.aber=SET.blur&&P&&P.nitroOn?.4:0;R.post.flash=SET.flash&&P&&P.fx.stun>1.2?.05:0;R.post.ctr=[.5,.52];
 const C=RACE?RACE.player:GARV;const ctr=P?[P.x,P.y,P.z]:(GARV&&GARV.view?GARV.view.root.p:[0,0,0]);scene.shadowCenter=[ctr[0],ctr[1],ctr[2]];const sd=R.env.sunDir;const sdv=[sd[0],Math.max(sd[1],.5),sd[2]];const l=Math.hypot(...sdv);scene.shadowDir=sdv.map(v=>v/l);
 // ring fx nodes & rain
 for(const f of ringFx){f.vis=f.vis&&f.life>0}
 if(scene.rain.amt>0){scene.rain.wind=[P?P.vx*.5:0,0,P?P.vz*.5:0];scene.rain.streak=Math.min(2.5,spd*.03)}
 if(RACE&&!paused){updateHUD(dt);Aud.update(RACE.player,dt,RACE,RACE.cars)}else if(!RACE){Aud.update(null,dt,null,[])}
 R.render(scene,cam)}
function setGarageCar(id){const old=GARV;if(old&&old.view)DYN.remove(old.view.root);const spec=Object.assign(specOf(id),{glowOn:custOf(id).glowOn});const view=buildCar(R,spec);const q=Trk.interp(60);view.root.p=[q.x,q.h,q.z];view.root.r[1]=q.ang;DYN.add(view.root);if(custOf(id).glowOn)view.glowMat.color[3]=.55;
 view.headPoolMat.color[3]=ENVN==='night'?.5:.2;GARV={view,id};GAR.car=view;view.root.r[1]=0;const t=custOf(id);return view}
function garageEnv(name){ENVN=name;WX.wetBase=name==='day'?.97:.94;const P=applyEnv(R,name,false);setLamps(WORLD,P,false);WX.rain=0;scene.rain.amt=0}

