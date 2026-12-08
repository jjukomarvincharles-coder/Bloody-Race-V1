import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const feature = relative => fs.readFileSync(path.join(root, 'www', 'js', 'features', relative), 'utf8');

class FakeElement {
  constructor(tag){ this.tagName=String(tag).toUpperCase(); this.children=[]; this.attributes={}; this.className=''; this.textContent=''; this.innerHTML=''; }
  appendChild(child){ this.children.push(child); child.parent=this; return child; }
  setAttribute(key,value){ this.attributes[key]=value; }
  addEventListener(key,handler){ (this.events ||= {})[key]=handler; }
  querySelector(selector){
    if(selector.startsWith('.')){
      const wanted=selector.slice(1);
      if((this.className||'').split(/\s+/).includes(wanted)) return this;
    }
    for(const child of this.children){
      const found=child.querySelector ? child.querySelector(selector) : null;
      if(found) return found;
    }
    return null;
  }
}

const screenRoot = new FakeElement('div');
const document = {
  createElement: tag => new FakeElement(tag),
  createTextNode: text => ({textContent:text, querySelector:()=>null}),
  querySelector: selector => selector === '#screen' ? screenRoot : null
};
function el(tag,attrs,kids){
  const node=document.createElement(tag);
  if(attrs) for(const key in attrs){
    const value=attrs[key];
    if(key==='class') node.className=value;
    else if(key==='html') node.innerHTML=value;
    else if(key==='text') node.textContent=value;
    else if(key.startsWith('on')) node.addEventListener(key.slice(2),value);
    else if(value!==false&&value!==undefined) node.setAttribute(key,value===true?'':value);
  }
  if(kids) for(const child of [].concat(kids)) if(child!=null&&child!==false) node.appendChild(typeof child==='string'?document.createTextNode(child):child);
  return node;
}

const storage = new Map();
const localStorage = {getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,String(value))};
const car = {id:'wraith',name:'Wraith GT-X',cls:'Hypercar',price:0,color:'#151a22',color2:'#ff3943',stats:{vmax:94,accel:17,grip:1.12,brake:32},desc:'A fast fictional car.'};
const context = {
  console, document, localStorage, URLSearchParams, Date, Math, JSON, Number, String, Object, Array, Set,
  SET:{difficulty:1}, SAVE:null, RACE:null, URLQ:new URLSearchParams(), ROUTE:'metro',
  ROUTES:{coast:{name:'Coast Run'},ridge:{name:'Ridge Esses'},metro:{name:'Neon District'},canyon:{name:'Redstone Canyon'}},
  CAREER:Array.from({length:12},(_,i)=>({id:'c'+i})), CHALLENGES:[{id:'daily1'}], MODES:{circuit:{}}, CARDEFS:[car],
  defSave(){return {credits:2500,owned:['wraith'],sel:'wraith',career:{done:{}},stats:{races:0,wins:0,km:0},ch:{},cust:{},up:{},profile:{xp:0,level:1},contracts:{cycle:'',progress:{},claimed:{}}};},
  loadSave(){return this.defSave();}, saveGame(){}, openResults(){},
  computeRewards(){return {total:100,rows:[]};}, evalChallenges(){return [];}, toast(){},
  el,
  screen(name,kids,cls){screenRoot.children=[];screenRoot.className=(cls||'')+' on';for(const child of [].concat(kids))screenRoot.appendChild(child);return screenRoot;},
  showGarage(){}, click(){}, Aud:{init(){},ui(){}}, openEvents(){}, openCareer(){}, openDaily(){}, openGarage(){}, renderSettings(){}, openStatus(){}, startRace(){},
  carDef(){return car;}, custOf(){return {color2:'#ff3943'};}, perfIndex(){return 91;}, daily(){return [0,0,0];},
  creditsChip(){return el('div',{text:'2,500 CR'});}, head(title){return el('div',{text:title});}, btn(title){return el('button',{text:title});},
  $(){return null;}
};
vm.createContext(context);
vm.runInContext(feature('progression.js'), context);
vm.runInContext(feature('home-screen.js'), context);

// XP curve has deterministic rank boundaries.
const levels = vm.runInContext('[brLevelForXp(0), brLevelForXp(499), brLevelForXp(500), brLevelForXp(1499), brLevelForXp(1500), brLevelForXp(3000)]', context);
assert.deepEqual(Array.from(levels), [1,1,2,2,3,4]);

// Old v2 data migrates without losing garage, credits, stats or career progress.
storage.set('bloodyrace_v2', JSON.stringify({credits:14000,owned:['wraith','dune'],sel:'dune',stats:{races:12},career:{done:{c1:1}}}));
const migrated = vm.runInContext('loadSave()', context);
assert.equal(migrated.credits, 14000);
assert.deepEqual(Array.from(migrated.owned), ['wraith','dune']);
assert.equal(migrated.stats.races, 12);
assert.equal(migrated.stats.wins, 0);
assert.equal(migrated.profile.level, 1);
assert.equal(migrated.career.done.c1, 1);

// A malformed current save must still fall back to the intact legacy save.
storage.set('bloodyrace_v4', '{not-json');
assert.equal(vm.runInContext('loadSave().credits', context), 14000);
storage.delete('bloodyrace_v4');

// Render the real new home screen and both new player-facing screens.
vm.runInContext('SAVE=defSave(); openTitle()', context);
const home = vm.runInContext(`({className:document.querySelector('#screen').className,brand:!!document.querySelector('#screen').querySelector('.home-brand'),ride:!!document.querySelector('#screen').querySelector('.home-ride'),carLink:!!document.querySelector('#screen').querySelector('.home-link'),nav:document.querySelector('#screen').querySelector('.home-nav').children.map(x=>x.textContent)})`, context);
assert.equal(home.className, 'home-screen on');
assert.equal(home.brand, true);
assert.equal(home.ride, true);
assert.equal(home.carLink, true);
assert.deepEqual(Array.from(home.nav), ['WORLD TOUR','BLACK CIRCUIT','CONTRACTS','GARAGE','SETTINGS']);

vm.runInContext('openContracts()', context);
const contracts = vm.runInContext(`({className:document.querySelector('#screen').className,count:document.querySelector('#screen').querySelector('.contract-grid').children.length})`, context);
assert.equal(contracts.className, 'wide contracts-screen on');
assert.equal(contracts.count, 3);

vm.runInContext('openDriverRecord()', context);
const record = vm.runInContext(`({className:document.querySelector('#screen').className,count:document.querySelector('#screen').querySelector('.profile-summary').children.length})`, context);
assert.equal(record.className, 'wide on');
assert.equal(record.count, 6);

// Contract progress is persistent, cumulative and pays a one-time reward.
const contractResult = vm.runInContext(`
  SAVE=defSave();
  const board=brActiveContracts();
  const sample={stats:{finished:true,body:.95,near:9,pulse:2,take:1,pickups:4}};
  const first=brUpdateContracts(sample);
  const second=brUpdateContracts(sample);
  ({board:board.map(c=>c.id),first:first.map(c=>c.id),second:second.map(c=>c.id),credits:SAVE.credits,xp:SAVE.profile.xp,progress:brActiveContracts().map(c=>brContractProgress(c).value)});
`, context);
assert.equal(contractResult.board.length, 3);
assert.ok(contractResult.progress.some(value=>value>=2));
assert.ok(contractResult.credits>2500);
assert.ok(contractResult.xp>0);
assert.equal(new Set(contractResult.first).size, contractResult.first.length);

// The real race-result hook grants XP and commits measured distance to the save.
const resultSummary = vm.runInContext(`
  SAVE=defSave();
  RACE={mode:'circuit',cfg:{},ai:[{}],score:0,end:null,objs:[],stats:{pos:1,finished:true,distance:1250,body:.95,near:0,over:0,clean:0,pickups:0,pulse:0,take:0,driftDist:0}};
  showResults();
  ({races:SAVE.stats.races,wins:SAVE.stats.wins,km:SAVE.stats.km,xp:SAVE.profile.xp,level:SAVE.profile.level,saved:!!localStorage.getItem('bloodyrace_v4')});
`, context);
assert.equal(resultSummary.races, 1);
assert.equal(resultSummary.wins, 1);
assert.equal(resultSummary.km, 1.25);
assert.ok(resultSummary.xp >= 400);
assert.ok(resultSummary.saved);

console.log('PASS: XP thresholds, v2 save migration, menu screens, sponsor progression, race rewards and distance telemetry');
