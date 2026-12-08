/* Bloody Race 4.0 — persistent profile, driver progression and sponsor contracts.
   This extension runs after the legacy engine and before boot(). */
'use strict';

const BR_SAVE_KEY = 'bloodyrace_v4';
const BR_OLD_SAVE_KEY = 'bloodyrace_v2';
const BR_XP_STEP = 500;
const brBaseDefSave = defSave;

defSave = function(){
  const s = brBaseDefSave();
  s.profile = { xp: 0, level: 1 };
  s.contracts = { cycle: '', progress: {}, claimed: {} };
  return s;
};

loadSave = function(){
  const base = defSave();
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(BR_SAVE_KEY) || 'null'); } catch (_) { saved = null; }
  if (!saved) {
    try { saved = JSON.parse(localStorage.getItem(BR_OLD_SAVE_KEY) || 'null'); } catch (_) { saved = null; }
  }
  if (!saved || !saved.owned) return base;
  const merged = Object.assign({}, base, saved);
  merged.stats = Object.assign({}, base.stats, saved.stats || {});
  merged.career = Object.assign({}, base.career, saved.career || {});
  merged.career.done = Object.assign({}, base.career.done, (saved.career && saved.career.done) || {});
  merged.profile = Object.assign({}, base.profile, saved.profile || {});
  merged.profile.xp = Math.max(0, Number(merged.profile.xp) || 0);
  merged.profile.level = brLevelForXp(merged.profile.xp);
  merged.contracts = Object.assign({}, base.contracts, saved.contracts || {});
  merged.contracts.progress = Object.assign({}, base.contracts.progress, (saved.contracts && saved.contracts.progress) || {});
  merged.contracts.claimed = Object.assign({}, base.contracts.claimed, (saved.contracts && saved.contracts.claimed) || {});
  return merged;
};

saveGame = function(){
  try {
    SAVE.settings = SET;
    localStorage.setItem(BR_SAVE_KEY, JSON.stringify(SAVE));
  } catch (_) { /* Private browsing or a full storage quota must not stop a race. */ }
};

function brXpForLevel(level){ return Math.round(BR_XP_STEP * (level - 1) * level / 2); }
function brLevelForXp(xp){
  let level = 1;
  while (level < 100 && xp >= brXpForLevel(level + 1)) level++;
  return level;
}
function brProfileProgress(){
  const xp = Math.max(0, Number((SAVE && SAVE.profile && SAVE.profile.xp) || 0));
  const level = brLevelForXp(xp);
  const current = brXpForLevel(level), next = brXpForLevel(level + 1);
  return { xp, level, current, next, into: xp - current, needed: next - current, pct: Math.max(0, Math.min(100, (xp - current) / Math.max(1, next - current) * 100)) };
}

const BR_CONTRACT_POOL = [
  { id:'grid-three', title:'Grid Regular', desc:'Complete three race events this contract cycle.', target:3, unit:'RACES', reward:3200, xp:420, progress:r=>r.stats.finished ? 1 : 0 },
  { id:'clean-two', title:'Precision Operator', desc:'Finish two events with at least 80% body condition.', target:2, unit:'CLEAN FINISHES', reward:4600, xp:560, progress:r=>r.stats.finished && r.stats.body >= .8 ? 1 : 0 },
  { id:'close-calls', title:'Close-Call Artist', desc:'Record 18 clean near misses across any race modes.', target:18, unit:'NEAR MISSES', reward:5200, xp:620, progress:r=>Math.max(0, r.stats.near || 0) },
  { id:'combat-five', title:'Combat Specialist', desc:'Land five Shockwave hits or takedowns.', target:5, unit:'COMBAT HITS', reward:4800, xp:600, progress:r=>(r.stats.pulse || 0) + (r.stats.take || 0) },
  { id:'pickup-ten', title:'Supply Runner', desc:'Collect ten combat pickups during races.', target:10, unit:'PICKUPS', reward:4000, xp:500, progress:r=>r.stats.pickups || 0 }
];
function brContractCycle(date=new Date()){
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return d.getUTCFullYear() + '-W' + String(week).padStart(2, '0');
}
function brEnsureContracts(){
  if (!SAVE.contracts) SAVE.contracts = { cycle:'', progress:{}, claimed:{} };
  const cycle = brContractCycle();
  if (SAVE.contracts.cycle !== cycle) {
    SAVE.contracts = { cycle, progress:{}, claimed:{} };
    saveGame();
  }
  SAVE.contracts.progress = SAVE.contracts.progress || {};
  SAVE.contracts.claimed = SAVE.contracts.claimed || {};
}
function brActiveContracts(){
  brEnsureContracts();
  const week = Number((SAVE.contracts.cycle.match(/W(\d+)/) || [0, '1'])[1]);
  const start = week % BR_CONTRACT_POOL.length;
  return [0,1,2].map(i=>BR_CONTRACT_POOL[(start+i)%BR_CONTRACT_POOL.length]);
}
function brContractProgress(contract){
  brEnsureContracts();
  const value = Math.max(0, Number(SAVE.contracts.progress[contract.id]) || 0);
  return { value: Math.min(contract.target, value), target: contract.target, complete: !!SAVE.contracts.claimed[contract.id] || value >= contract.target };
}
function brUpdateContracts(race){
  brEnsureContracts();
  const completed = [];
  for (const contract of brActiveContracts()) {
    if (SAVE.contracts.claimed[contract.id]) continue;
    const before = Math.max(0, Number(SAVE.contracts.progress[contract.id]) || 0);
    const add = Math.max(0, Number(contract.progress(race)) || 0);
    const after = Math.min(contract.target, before + add);
    SAVE.contracts.progress[contract.id] = after;
    if (after >= contract.target) {
      SAVE.contracts.claimed[contract.id] = true;
      SAVE.credits += contract.reward;
      SAVE.profile.xp += contract.xp;
      completed.push(contract);
    }
  }
  SAVE.profile.level = brLevelForXp(SAVE.profile.xp);
  return completed;
}
function brRaceXp(r, careerCleared){
  const s = r.stats || {};
  let xp = 110;
  if (s.finished) xp += 100;
  if (r.ai && r.ai.length) xp += (s.pos === 1 ? 190 : s.pos <= 3 ? 115 : 40);
  xp += Math.min(100, (s.near || 0) * 4);
  xp += Math.min(90, (s.over || 0) * 5);
  xp += Math.min(80, (s.clean || 0) * 12);
  xp += Math.min(80, (s.pickups || 0) * 16);
  xp += Math.min(70, ((s.pulse || 0) + (s.take || 0)) * 14);
  xp += Math.min(100, Math.floor((s.driftDist || 0) / 40));
  if (careerCleared) xp += 180;
  return Math.max(75, Math.min(850, Math.round(xp)));
}

showResults = function(){
  const r = RACE;
  const rw = computeRewards();
  SAVE.credits += rw.total;
  SAVE.stats.races++;
  if (r.stats.pos === 1 && r.ai.length) SAVE.stats.wins++;
  SAVE.stats.km += Math.max(0, Number(r.stats.distance) || 0) / 1000;

  let careerMsg = '';
  let careerCleared = false;
  if (r.cfg.career) {
    const ev = CAREER.find(e=>e.id===r.cfg.career);
    let ok = false;
    if (ev) {
      const info = r.end || {};
      if (ev.top) ok = r.stats.pos <= ev.top && r.stats.finished;
      if (ev.score) ok = r.score >= ev.score;
      if (ev.win) ok = !!(info.win || info.lastStanding);
      if (ok && !SAVE.career.done[ev.id]) {
        SAVE.career.done[ev.id] = 1;
        SAVE.credits += ev.reward;
        rw.rows.push(['Black Circuit: ' + ev.title + ' cleared', ev.reward]);
        rw.total += ev.reward;
        careerMsg = 'cleared';
        careerCleared = true;
      } else if (!ok) careerMsg = 'failed';
      else careerMsg = 'cleared';
    }
  }

  const dailyWins = evalChallenges();
  dailyWins.forEach(c=>{ rw.rows.push(['Daily challenge: ' + c.t, c.r]); rw.total += c.r; });

  const levelBefore = brLevelForXp(SAVE.profile.xp);
  const raceXp = brRaceXp(r, careerCleared);
  const sponsorWins = brUpdateContracts(r);
  sponsorWins.forEach(c=>{ rw.rows.push(['Sponsor contract: ' + c.title, c.reward]); rw.total += c.reward; });

  if (r.mode === 'drift' || r.mode === 'stunt') {
    const key = 'score_' + r.mode;
    if (!SAVE.best[key] || r.score > SAVE.best[key]) SAVE.best[key] = Math.round(r.score);
  }

  const sponsorXp = sponsorWins.reduce((sum,c)=>sum+c.xp,0);
  SAVE.profile.xp += raceXp;
  SAVE.profile.level = brLevelForXp(SAVE.profile.xp);
  r.xpEarned = raceXp + sponsorXp;
  r.levelBefore = levelBefore;
  r.levelAfter = SAVE.profile.level;
  r.sponsorWins = sponsorWins;

  saveGame();
  RACE.rewards = rw;
  RACE.careerMsg = careerMsg;
  openResults(rw);
  if (r.levelAfter > r.levelBefore) toast('DRIVER LEVEL UP · ' + r.levelAfter, 'good', 2200);
};

const brBaseOpenResults = openResults;
openResults = function(rewards){
  brBaseOpenResults(rewards);
  const box = $('#screen .resbox');
  if (!box || !RACE) return;
  const levelText = RACE.levelAfter > RACE.levelBefore ? ('LEVEL UP · ' + RACE.levelAfter) : ('DRIVER LEVEL ' + RACE.levelAfter);
  const panel = el('div',{class:'xp-result'},[
    el('div',{},[el('small',{text:levelText}),el('b',{text:'+' + (RACE.xpEarned || 0) + ' XP'})]),
    el('span',{text:brProfileProgress().into.toLocaleString() + ' / ' + brProfileProgress().needed.toLocaleString() + ' XP to next level'})
  ]);
  const cols = box.querySelector('.cols');
  if (cols) box.insertBefore(panel, cols); else box.appendChild(panel);

  const contractRows = brActiveContracts().map(contract=>{
    const progress = brContractProgress(contract);
    return el('div',{class:'result-contract-row'},[
      el('div',{class:'result-contract-copy'},[
        el('b',{text:contract.title}),
        el('small',{text:progress.complete?'REWARD SECURED':progress.value.toLocaleString()+' / '+contract.target.toLocaleString()+' '+contract.unit})
      ]),
      el('div',{class:'result-contract-track'},[el('i',{style:'width:'+Math.min(100,progress.value/contract.target*100)+'%'})])
    ]);
  });
  const contractPanel = el('section',{class:'result-contracts'},[
    el('div',{class:'result-contract-heading'},[
      el('b',{text:'WEEKLY SPONSOR OBJECTIVES'}),
      el('small',{text:SAVE.contracts.cycle})
    ]),
    el('div',{class:'result-contract-list'},contractRows)
  ]);
  box.appendChild(contractPanel);
};
