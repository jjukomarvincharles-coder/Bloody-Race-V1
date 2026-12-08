'use strict';
/* ===== BLOODY RACE · vehicle simulation, AI, collisions ===== */
const G9=9.81, GEARS=[.17,.28,.42,.58,.78,1.0];
let R=null, scene=null, WORLD=null, DYN=null, PART={};
const WX={rain:0,wetBase:.94};
const CAR_STATS={wedge:{vmax:92,accel:16.5,grip:1.12,brake:31,mass:1450,drive:'AWD',dmgRes:1},muscle:{vmax:86,accel:17.2,grip:1.0,brake:28,mass:1750,drive:'RWD',dmgRes:1.05},hatch:{vmax:78,accel:15.5,grip:1.16,brake:28,mass:1300,drive:'AWD',dmgRes:1},ev:{vmax:88,accel:18.5,grip:1.08,brake:30,mass:1900,drive:'AWD',dmgRes:1,ev:true},armor:{vmax:70,accel:12,grip:.92,brake:26,mass:3200,drive:'AWD',dmgRes:.45},van:{vmax:34,accel:5,grip:.9,brake:14,mass:6000,drive:'RWD',dmgRes:.6}};
const SET={assist:{abs:true,tc:true,stab:true},auto:true,units:'kmh',shake:true,blur:true,flash:true,steerSens:1,fovAdd:0,camDist:1,rubber:false,difficulty:1,subs:true,uiScale:1,cb:false,vib:true,tactical:true,traffic:true,dynamic:true,gfx:'high',vol:{master:.8,engine:.7,music:.45,sfx:.8,voice:.8,ui:.6}};
function emitSmoke(x,y,z,vx,vy,vz,life,s0,s1,a,col){PART.smoke.emit(x,y,z,vx,vy,vz,life,s0,s1,[col[0],col[1],col[2],a],-.15,.9)}
function emitSpark(x,y,z,vx,vy,vz){PART.spark.emit(x,y,z,vx,vy,vz,.3+Math.random()*.4,.28,.04,[3,1.6,.5,1],16,.4)}
function emitFx(x,y,z,vx,vy,vz,life,s0,s1,c,g){PART.fx.emit(x,y,z,vx,vy,vz,life,s0,s1,c,g||0,1)}
const rotL=(psi,lx,lz)=>[Math.sin(psi)*lz-Math.cos(psi)*lx,Math.cos(psi)*lz+Math.sin(psi)*lx]; // local(x left,z forward)->world xz offset

class Veh{
 constructor(d){Object.assign(this,d);this.view=buildCar(R,this.spec,{lite:this.kind==='traffic'});DYN.add(this.view.root);this.L=this.view.L;this.Wd=this.view.W;
  this.x=0;this.z=0;this.y=0;this.vy=0;this.psi=0;this.vx=0;this.vz=0;this.spin=0;this.pitch=0;this.roll=0;this.pv=0;this.rv=0;this.str=0;this.wspin=0;this.rpm=900;this.gear=0;this.shiftT=0;this.vf=0;this.vl=0;
  this.inp={thr:0,brk:0,str:0,hb:0,nit:0};this.hp={engine:1,tires:1,brakes:1,body:1,equip:1};this.energy=this.kind==='player'?25:35;this.nitroOn=false;this.fx={guard:0,trac:0,ghost:0,stun:0,charge:0,counter:0};this.cd={pulse:0,guard:0,trac:0,ghost:0,counter:0};
  this.idx=0;this.s=0;this.d=0;this.lap=-1;this.prog=0;this.air=false;this.airT=0;this.airRot=0;this.airPitch=0;this.finished=false;this.out=false;this.drift=false;this.driftAng=0;this.driftT=0;this.driftDist=0;this.draft=0;this.grudge=0;this.aiT=0;this.off=0;this.laneBias=0;this.skill=this.skill||.96;
  this.lastHit=0;this.hitBy=null;this.pitCount=0;this.stuckT=0;this.nitCd=0;this.nitT=0;this.pulseQ=null;this.brakeLit=false;this.wheelspin=false;this.eff=null;this.noHit=0;this.targetTimer=0;this.seenBy=0;this.latAcc=0;this.lonAcc=0;this.rev=0;this.up=this.up||{engine:0,tires:0,brakes:0,aero:0};this.diff=this.diff||1;this.base=Object.assign({},CAR_STATS[this.spec.style]||CAR_STATS.wedge,this.stats||{})}
 place(s,d,speed,hdgOff){const q=Trk.interp(s);this.x=q.x+q.rx*d;this.z=q.z+q.rz*d;this.psi=q.ang+(hdgOff||0);this.y=Trk.groundH(((s%Trk.L)+Trk.L)%Trk.L,d);this.vy=0;const sp=speed||0;this.vx=Math.sin(this.psi)*sp;this.vz=Math.cos(this.psi)*sp;this.idx=q.i;this.spin=0;this.air=false;const l=Trk.locate(this.x,this.z,this.idx);this.s=l.s;this.d=l.d;this.loc=l;this.lap=s<0?-1:0;this.prog=this.lap*Trk.L+this.s;this.syncView()}
 effStats(){const b=this.base,u=this.up,hp=this.hp;const pw=.6+.4*hp.engine;const d=this.diff;
  return{vmax:b.vmax*(1+.03*u.engine+.02*u.aero)*(.96+.04*hp.body)*d,accel:b.accel*(1+.04*u.engine)*pw*d,grip:b.grip*(1+.045*u.tires+.01*u.aero)*(.78+.22*hp.tires)*(d>1?1+(d-1)*.4:1),brake:b.brake*(1+.06*u.brakes)*(.45+.55*hp.brakes)*(d>1?1+(d-1)*.3:1),mass:b.mass}}
 damage(a,lx,lz,dent){const g=this.fx.guard>0?.35:1;a*=g*this.base.dmgRes;const hp=this.hp;const front=lz>0;hp.body-=a*.6;if(front)hp.engine-=a*.28;else hp.engine-=a*.1;hp.tires-=a*.1;hp.brakes-=a*.09;hp.equip-=a*.12;
  for(const k in hp)hp[k]=clamp(hp[k],this.kind==='player'&&k==='body'?0:0,1);if(dent&&this.view.dent&&a>.012)this.view.dent(lx,.55,lz,Math.min(.35,a*2.2),1.2)}
 step(dt){const E=this.eff=this.effStats();const inp=this.inp;if(this.out){this.syncView();return}
  const loc=Trk.locate(this.x,this.z,this.idx);this.idx=loc.i;this.loc=loc;const sPrev=this.s;this.s=loc.s;this.d=loc.d;
  // lap counting
  if(sPrev>Trk.L*.75&&this.s<Trk.L*.25){this.lap++}else if(sPrev<Trk.L*.25&&this.s>Trk.L*.75){this.lap--}
  this.prog=this.lap*Trk.L+this.s;
  const gh=Trk.groundH(this.s,this.d);const fx=Math.sin(this.psi),fz=Math.cos(this.psi);let rx=-fz,rz=fx;
  let vf=this.vx*fx+this.vz*fz,vl=this.vx*rx+this.vz*rz;const spd=Math.hypot(this.vx,this.vz);
  const air=this.air;const F=this.fx;for(const k of['guard','trac','ghost','stun','counter'])if(F[k]>0)F[k]-=dt;for(const k in this.cd)if(this.cd[k]>0)this.cd[k]-=dt;
  // surface
  let surf=(1-.16*WX.rain)*WX.wetBase;if(this.inPuddle())surf*=.72;let grip=E.grip*surf*(F.trac>0?1.3:1)*(F.stun>0?.42:1)*(1+.00011*spd*spd);if(air)grip=0;
  // steering input smoothing
  const tgt=inp.str;this.str+=(tgt-this.str)*clamp(dt*(Math.abs(tgt)>Math.abs(this.str)?8:12),0,1);
  // engine
  const vtop=E.vmax*1.04;let ae=0;const thr=inp.thr;this.wheelspin=false;
  const ev=!!this.base.ev;
  if(ev){this.gear=0;this.rpm=1000+9000*clamp(Math.abs(vf)/vtop,0,1.1);ae=E.accel*(1-Math.pow(clamp(vf/vtop,0,1.2),1.5))}
  else{let g=this.gear;const gv=GEARS;let rpm=900+7900*clamp(Math.max(vf,0)/(gv[g]*vtop),0,1.15);
   if(this.shiftT>0)this.shiftT-=dt;
   if(SET.auto||this.kind!=='player'){if(rpm>8350&&g<5&&this.shiftT<=0){g++;this.shiftT=.16}else if(g>0&&Math.max(vf,0)<gv[g-1]*vtop*.9&&this.shiftT<=0){g--;this.shiftT=.12}}
   else if(this.shiftReq){const q=this.shiftReq;this.shiftReq=0;if(q>0&&g<5){g++;this.shiftT=.18}else if(q<0&&g>0){g--;this.shiftT=.12}}
   this.gear=g;rpm=900+7900*clamp(Math.max(vf,0)/(gv[g]*vtop),0,1.15);this.rpm=rpm;
   const x=(rpm-1500)/6800;const tq=rpm>8500?.4:(.62+.38*Math.sin(Math.PI*clamp(x,0,1)));ae=E.accel*(gv[0]/gv[g])*tq*(this.shiftT>0?0:1)}
  ae*=thr;
  let nit=0;if(this.nitroOn){nit=(10.5*clamp(1-vf/(vtop*1.13),0,1)+3.2)*(ev?1:1)}
  // traction cap
  const dr=this.base.drive;const cap=Math.max(.5,grip)*G9*1.5*(dr==='AWD'?1.18:dr==='RWD'?1:.92);
  if(!air&&ae+nit>cap){this.wheelspin=true;if(SET.assist.tc||this.kind!=='player')ae=Math.min(ae,cap);else ae=cap*.9;nit=Math.min(nit,Math.max(0,cap-ae))}
  const kd=(E.accel*(GEARS[0])*.78+.35)/(vtop*vtop)*(this.nitroOn?.88:1)*(1-.22*this.draft);
  let dec=0;const rolling=.35+(this.air?0:.0);
  let brkA=0;if(inp.brk>0){if(vf>1.2){brkA=E.brake*inp.brk*Math.min(1,.4+surf);if(SET.assist.abs||this.kind!=='player')brkA=Math.min(brkA,Math.max(.4,grip)*G9*1.3)}else if(thr<.05){ae=-9*inp.brk*(vf>-14?1:0)}}
  if(inp.hb>0&&vf>1)brkA+=4*inp.hb;
  let a=ae+nit-kd*vf*Math.abs(vf)-(vf>0?rolling:-rolling)*(Math.abs(vf)>.2?1:0)-(vf>0?brkA:0);if(inp.brk>0&&vf<=1.2&&thr<.05)a=ae;
  if(inp.thr<.02&&inp.brk<.02&&Math.abs(vf)<.8)vf=0;
  this.lonAcc=a;vf+=a*dt;this.vf=vf;
  // yaw
  const Lwb=2.7;const sa=.6/(1+Math.pow(Math.abs(vf)/21,1.7))+.032;const ds=sa*this.str*SET.steerSens;let yaw=vf*Math.tan(ds)/Lwb;
  const capYaw=(Math.max(.3,grip)*G9*1.08+(air?0:0))/Math.max(Math.abs(vf),4)*(inp.hb>0?1.45:1)*(this.drift?1.08:1);
  if(Math.abs(yaw)>capYaw)yaw=Math.sign(yaw)*capYaw;if(Math.abs(vf)<.5)yaw=0;
  if(inp.hb>0)yaw+=-this.str*Math.min(Math.abs(vf),38)*.034*inp.hb;
  if(air){yaw=-this.str*.65*(this.base.mass>2500?.3:1);this.airRot+=Math.abs(yaw)*dt;this.airPitch+=(inp.thr-inp.brk)*.7*dt;this.airPitch=clamp(this.airPitch,-.7,.7)}
  yaw=-yaw; // input right => heading decreases
  this.yawRate=yaw;
  this.psi+=(yaw+this.spin)*dt;this.spin*=Math.exp(-2.3*dt);
  // velocity bookkeeping
  const nfx=Math.sin(this.psi),nfz=Math.cos(this.psi),nrx=-nfz,nrz=nfx;
  if(!air){
   // longitudinal applied along new forward from old speed, lateral from old world velocity
   const wvx=this.vx,wvz=this.vz;let nvf=vf,nvl=wvx*nrx+wvz*nrz;
   // keep speed: velocity world vec = old lateral + new long: reconstruct from world vector then add accel
   const oldF=wvx*fx+wvz*fz;const addF=vf-oldF;let cvf=wvx*nfx+wvz*nfz+addF;nvl=wvx*nrx+wvz*nrz;
   let rate=7.2*Math.max(.35,grip);if(inp.hb>0)rate*=lerp(1,.15,inp.hb);if(dr==='RWD'&&this.wheelspin&&thr>.8&&Math.abs(this.str)>.35)rate*=.45;
   const slip=Math.atan2(Math.abs(nvl),Math.max(Math.abs(cvf),3));if(SET.assist.stab&&this.kind==='player'&&slip>.6&&!inp.hb)rate*=1.8;
   if(F.stun>0)rate*=.5;
   const nl=nvl*Math.exp(-rate*dt);const dv=nvl-nl;const mag=Math.sqrt(Math.max(0,cvf*cvf+nvl*nvl-nl*nl));cvf=Math.sign(cvf||1)*mag-Math.sign(cvf||1)*Math.abs(dv)*.16;
   this.vx=nfx*cvf+nrx*nl;this.vz=nfz*cvf+nrz*nl;this.vf=cvf;this.vl=nl;this.latAcc=yaw*cvf;
   this.drift=slip>.2&&Math.hypot(this.vx,this.vz)>14&&!this.wheelspinOnly;this.driftAng=slip;
  }else{this.vf=this.vx*nfx+this.vz*nfz;this.vl=this.vx*nrx+this.vz*nrz;this.drift=false}
  // integrate
  this.x+=this.vx*dt;this.z+=this.vz*dt;
  // vertical
  const loc2=Trk.locate(this.x,this.z,this.idx);const gh2=Trk.groundH(loc2.s,loc2.d);
  const prevGh=this.prevGh===undefined?gh2:this.prevGh;this.vy-=G9*dt;this.y+=this.vy*dt;
  if(this.y<=gh2+.001){const impact=-this.vy;if(this.air&&this.airT>.15)this.land(impact,gh2);this.y=gh2;this.vy=Math.max(0,(gh2-prevGh)/Math.max(dt,.001));if(this.vy>14)this.vy=14;this.air=false;this.airT=0}
  else if(this.y>gh2+.12){if(!this.air){this.air=true;this.airT=0;this.airRot=0;this.airPitch=0;this.jumpStart=this.y;this.jumpS=this.s}this.airT+=dt}
  this.prevGh=gh2;
  // barrier
  const lim=HALF-1.05;const lo=Trk.locate(this.x,this.z,loc2.i);this.d=lo.d;this.scrape=false;
  if(Math.abs(lo.d)>lim){const side=Math.sign(lo.d);const nx=-lo.tz*side,nz=lo.tx*side;const over=Math.abs(lo.d)-lim;this.x-=nx*over;this.z-=nz*over;const vn=this.vx*nx+this.vz*nz;
   if(vn>0){const e=.22;this.vx-=(1+e)*vn*nx;this.vz-=(1+e)*vn*nz;const sp=Math.hypot(this.vx,this.vz);const fr=Math.min(.45,.03+vn*.028);this.vx*=1-fr;this.vz*=1-fr;
    const ht=Math.atan2(lo.tx,lo.tz);const diff=angDiff(ht,this.psi);const rev=Math.cos(diff)<0;const tdiff=rev?angDiff(ht+Math.PI,this.psi):diff;this.psi+=tdiff*.22;this.spin+=-side*vn*.012*(this.vf>0?1:-1)*.6;
    if(vn>2.5){const dm=Math.max(0,vn-3)*.0085;this.damage(dm,-side*this.Wd/2,0,true);this.onImpact(vn,nx,nz,'wall')}
    if(vn>1.2)for(let i=0;i<Math.min(8,vn);i++)emitSpark(this.x+nx*1.0,this.y+.5,this.z+nz*1.0,this.vx*.3+(Math.random()-.5)*4,2+Math.random()*3,this.vz*.3+(Math.random()-.5)*4)}
   this.scrape=true}
  if(this.scrape||this.airT<=0&&false){}
  if(this.scrape&&spd>6){const k=1-.55*dt;this.vx*=k;this.vz*=k;if(Math.random()<.7)emitSpark(this.x+(-lo.tz)*Math.sign(lo.d)*this.Wd*.5,this.y+.35,this.z+(lo.tx)*Math.sign(lo.d)*this.Wd*.5,this.vx*.2+(Math.random()-.5)*3,1+Math.random()*2,this.vz*.2+(Math.random()-.5)*3)}
  // visuals state
  const cap2=Math.max(.0001,Math.hypot(this.vx,this.vz));
  const rollT=clamp(this.latAcc*.0052,-.075,.075)*(this.air?0:1),pitT0=-this.lonAcc*.0032;
  const gF=Trk.groundH(lo.s+2.4,lo.d),gR=Trk.groundH(lo.s-2.4,lo.d);const slopeP=Math.atan2(gF-gR,4.8);
  let pitT=clamp(pitT0,-.06,.05)+(this.air?Math.atan2(this.vy,Math.max(cap2,8))+this.airPitch:slopeP);
  this.pv+=((pitT-this.pitch)*90-this.pv*11)*dt;this.pitch+=this.pv*dt;this.rv+=((rollT-this.roll)*120-this.rv*13)*dt;this.roll+=this.rv*dt;
  this.wspin+=this.vf/this.view.wr*dt;
  // draft handled by director
  if(this.drift){this.driftT+=dt;this.driftDist+=Math.abs(this.vf)*dt}else this.driftT=Math.max(0,this.driftT-dt*2);
  // nitro drain
  if(this.nitroOn){this.energy-=24*dt;if(this.energy<=0){this.energy=0;this.nitroOn=false}}
  this.emit(dt,spd);this.syncView();
  this.stuckT=spd<2.5&&this.kind!=='parked'?this.stuckT+dt:0}
 inPuddle(){for(const p of PUDDLES){let ds=this.s-p.s;if(ds<-Trk.L/2)ds+=Trk.L;if(ds>Trk.L/2)ds-=Trk.L;if(ds>-p.l&&ds<p.l&&this.d>p.d0&&this.d<p.d1)return true}return false}
 land(impact,gh){this.landImpact=impact;const bad=Math.abs(this.pitch-0)>.35||Math.abs(this.roll)>.3||this.airPitch*this.airPitch>.1;this.lastLanding={clean:impact<14&&!bad&&Math.abs(this.airRot)<8,air:this.airT,dist:(this.s-this.jumpS+Trk.L*1.5)%Trk.L,rot:this.airRot,impact};
  if(impact>10){const dm=(impact-9)*.016;this.damage(dm,0,0,false);this.spin+=(Math.random()-.5)*impact*.04;const k=impact>16?.78:.92;this.vx*=k;this.vz*=k;this.onImpact(impact,0,1,'land')}
  for(let i=0;i<8;i++){emitSmoke(this.x+(Math.random()-.5)*2,this.y+.2,this.z+(Math.random()-.5)*2,(Math.random()-.5)*5,1.2,(Math.random()-.5)*5,.9,.8,3.2,.35,[.6,.58,.55])}
  if(this.onLand)this.onLand(this.lastLanding);this.airPitch=0}
 onImpact(v,nx,nz,kind){this.lastHit=performance.now();if(kind==='wall'&&this.kind==='player'&&typeof RACE!=='undefined'&&RACE)RACE.stats.wall++;if(this.kind==='player'){CAMFX.shake=Math.min(1,CAMFX.shake+v*.03);Aud&&Aud.hit(v);if(typeof rumble==='function')rumble(Math.min(1,v/16),.25)}else if(Aud&&this.near)Aud.hit(v*.5)}
 emit(dt,spd){const v=this.view;const p=this.pos3||(this.pos3=[0,0,0]);
  const rp=(sz,lx,lz)=>{const q=rotL(this.psi,lx,lz);return[this.x+q[0],this.y,this.z+q[1]]};
  // tyre smoke while drifting / wheelspin
  if(!this.air&&((this.drift&&spd>12)||this.wheelspin&&spd<40||(this.inp.brk>.9&&spd>20&&!SET.assist.abs))&&this.kind!=='traffic'){const n=Math.min(3,1+spd*.03);for(let i=0;i<n;i++)if(Math.random()<(this.drift?.9:.45)){for(const sd of[1,-1]){const q=rp(0,sd*this.Wd*.42,-this.L*.3);emitSmoke(q[0],q[1]+.2,q[2],this.vx*.15+(Math.random()-.5)*1.2,.8+Math.random(),this.vz*.15+(Math.random()-.5)*1.2,1.4+Math.random()*.7,.7,3.6,.34,[.82,.82,.84])}}}
  // spray on wet
  if(!this.air&&spd>28&&(WX.rain>.2||this.inPuddle())&&Math.random()<.6&&this.kind!=='traffic'){const q=rp(0,0,-this.L*.5);emitSmoke(q[0],q[1]+.3,q[2],-this.vx*.1+(Math.random()-.5)*2,1.2,-this.vz*.1+(Math.random()-.5)*2,.9,.8,3,.14,[.75,.8,.85])}
  // damaged engine smoke / fire
  if(this.hp.engine<.4&&Math.random()<(.4-this.hp.engine)*2.2){const q=rp(0,0,this.L*.3);const dark=this.hp.engine<.2;emitSmoke(q[0],this.y+.9,q[2],(Math.random()-.5)*.6,2.2,(Math.random()-.5)*.6,1.6,.5,2.6,dark?.55:.35,dark?[.1,.1,.1]:[.55,.55,.55]);if(this.hp.engine<.12)emitFx(q[0],this.y+.8,q[2],0,2.5,0,.45,.5,.1,[2.2,.9,.2,.8],-1)}
  if(this.hp.body<.3&&Math.random()<.2){const q=rp(0,(Math.random()-.5)*1.2,(Math.random()-.5)*2);emitSpark(q[0],this.y+.5,q[2],0,1.5,0)}
  // nitro flames
  const fl=v.flames;for(const f of fl){f.vis=this.nitroOn||this.backfire>0;if(f.vis)f.scale=1}
  if(this.backfire>0)this.backfire-=dt;
  if(this.nitroOn){for(const sd of[-1,1]){const q=rp(0,sd*.3*this.Wd/2*(this.spec.style==='wedge'?1:.8),-this.L*.5-.2);emitFx(q[0],this.y+.5,q[2],-this.vx*.08,0,-this.vz*.08,.28,.5,.1,[.2,.5,2.6,.8],0);}}
  // lights
  v.tailMat.color[0]=this.inp.brk>.1||this.brakeLit?5.5:2.0;v.tailMat.color[1]=this.inp.brk>.1?.18:.07;v.tailPoolMat.color[3]=(this.inp.brk>.1?.5:.2)*(this.kind==='traffic'?.6:1);
  v.headPoolMat.color[3]=(ENVN==='night'?.55:ENVN==='sunset'?.14:0);
  if(v.bars){const f=Math.floor(performance.now()/110)%6;const A=f<3&&f%2===0,B=f>=3&&f%2===0;v.bars.rm.color=A?[6,.2,.2,1]:[.3,0,0,1];v.bars.bm.color=B?[.4,.8,8,1]:[0,0,.3,1]}}
 syncView(){const v=this.view;v.root.p[0]=this.x;v.root.p[1]=this.y;v.root.p[2]=this.z;v.root.r[1]=this.psi;v.tilt.r[0]=-this.pitch;v.tilt.r[2]=this.roll;v.tilt.p[1]=0;
  for(const w of v.wheels){w.m.r[0]=this.wspin*(w.side<0?-1:1);if(w.front)w.piv.r[1]=-this.str*.5}
  if(v.steer)v.steer.r[2]=-this.str*2.3;
  // glow
  const gk=this.spec.glowOn?(.55):0;v.glowMat.color[3]=gk*(this.nitroOn?1.6:1)}
 ground(){return this.y}
 reset(){const l=Trk.locate(this.x,this.z,this.idx);const q=Trk.interp(l.s);const d=clamp(l.d,-8,8);this.x=q.x+q.rx*d;this.z=q.z+q.rz*d;this.psi=q.ang;this.vx=this.vz=0;this.spin=0;this.vy=0;this.y=Trk.groundH(l.s,d)+.2;this.air=false;this.fx.stun=0}
 dispose(){DYN.remove(this.view.root)}
}
let ENVN='sunset';
const PUDDLES=[];
const CAMFX={shake:0};

/* ---------- collisions ---------- */
function collideCars(cars,dt){const n=cars.length;
 for(let i=0;i<n;i++){const a=cars[i];if(a.out||a.kind==='parked')continue;
  for(let j=i+1;j<n;j++){const b=cars[j];if(b.out)continue;const dx=b.x-a.x,dz=b.z-a.z;const rr=(a.L+b.L)*.5+1;if(dx*dx+dz*dz>rr*rr)continue;if(Math.abs(a.y-b.y)>1.6)continue;
   if(a.noHit>0||b.noHit>0)continue;
   let best=null,bp=0;const ca=[[.28,1],[-.28,1]],cb=ca;const ra=a.Wd*.5+.08,rb=b.Wd*.5+.08;
   for(const ka of ca){const pa=rotL(a.psi,0,ka[0]*a.L);const ax=a.x+pa[0],az=a.z+pa[1];for(const kb of cb){const pb=rotL(b.psi,0,kb[0]*b.L);const bx=b.x+pb[0],bz=b.z+pb[1];const ddx=bx-ax,ddz=bz-az;const dist=Math.hypot(ddx,ddz);const pen=ra+rb-dist;if(pen>bp){bp=pen;best={ax,az,bx,bz,dist,ddx,ddz}}}}
   if(!best)continue;const nx=best.dist>1e-4?best.ddx/best.dist:1,nz=best.dist>1e-4?best.ddz/best.dist:0;const ma=a.base.mass,mb=b.base.mass;
   const vrel=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;
   const wa=mb/(ma+mb),wb=ma/(ma+mb);a.x-=nx*bp*wa;a.z-=nz*bp*wa;b.x+=nx*bp*wb;b.z+=nz*bp*wb;
   if(vrel<0){const e=.3;const jj=-(1+e)*vrel/(1/ma+1/mb);a.vx-=jj/ma*nx;a.vz-=jj/ma*nz;b.vx+=jj/mb*nx;b.vz+=jj/mb*nz;
    const cx=(best.ax+best.bx)/2,cz=(best.az+best.bz)/2;const Ia=ma*2.2,Ib=mb*2.2;const tauA=((cz-a.z)*(-jj*nx)-(cx-a.x)*(-jj*nz)),tauB=((cz-b.z)*(jj*nx)-(cx-b.x)*(jj*nz));
    a.spin+=clamp(tauA/Ia*1.4,-2.2,2.2);b.spin+=clamp(tauB/Ib*1.4,-2.2,2.2);
    const sp=-vrel;if(sp>1.5){const la=a.psi,lb=b.psi;const dm=Math.max(0,sp-2.2)*.0075;
     const lA=[-(Math.cos(la)*(cx-a.x)-Math.sin(la)*(cz-a.z))*-1,0];
     const locA=[(cx-a.x)*(-Math.cos(la))+(cz-a.z)*Math.sin(la),(cx-a.x)*Math.sin(la)+(cz-a.z)*Math.cos(la)],locB=[(cx-b.x)*(-Math.cos(lb))+(cz-b.z)*Math.sin(lb),(cx-b.x)*Math.sin(lb)+(cz-b.z)*Math.cos(lb)];
     a.damage(dm*Math.sqrt(mb/ma)*.9,locA[0],locA[1],true);b.damage(dm*Math.sqrt(ma/mb)*.9,locB[0],locB[1],true);a.lastHitBy=b;b.lastHitBy=a;a.lastHitT=b.lastHitT=(typeof RACE!=='undefined'&&RACE?RACE.t:0);
     a.noHit=.06;b.noHit=.06;for(let q=0;q<Math.min(10,sp);q++)emitSpark(cx,a.y+.5,cz,(Math.random()-.5)*7,1+Math.random()*4,(Math.random()-.5)*7);
     a.onImpact&&a.onImpact(sp,-nx,-nz,'car');b.onImpact&&b.onImpact(sp,nx,nz,'car');if(typeof onCarHit==='function')onCarHit(a,b,sp)}}}}}

/* ---------- AI ---------- */
function curvAt(s){return Trk.curv[Math.floor((((s%Trk.L)+Trk.L)%Trk.L)/Trk.ds)%Trk.N]}
function rampAhead(s,dist){for(const r of RAMPS){let d=r.s*Trk.L-s;if(d<-Trk.L/2)d+=Trk.L;if(d>Trk.L/2)d-=Trk.L;if(d>-10&&d<dist)return true}return false}
function pickLine(c,cars,pl){const s=c.s;const cu=curvAt(s+30);let off=-Math.sign(cu)*Math.min(1,Math.abs(cu)/.0045)*5+c.laneBias;
 const ramp=rampAhead(s,110);if(ramp&&c.pers!=='stunt'&&c.kind!=='traffic'){if(off>1.5)off=-2.5}
 const cands=[off,off+3.6,off-3.6,off+7,off-7];let best=off,bc=1e9,bv=undefined,bg=99;
 for(const cd0 of cands){const cd=clamp(cd0,-9.3,9.3);let cost=Math.abs(cd-off)*1.1;if(ramp&&c.pers!=='stunt'&&cd>2.4&&cd<11.8)cost+=60;
  let blockV,gap=99;for(const o of cars){if(o===c||o.out)continue;let dd=o.s-s;if(dd<-Trk.L/2)dd+=Trk.L;if(dd>Trk.L/2)dd-=Trk.L;if(dd>0&&dd<14+c.vf*.9){const lat=Math.abs((o.d+(o.vl||0)*.0)-cd);if(lat<2.5){cost+=90*(1-dd/(14+c.vf*.9))+25;if(dd<gap){gap=dd;blockV=o.vf}}}else if(dd<0&&dd>-7&&Math.abs(o.d-cd)<2.2){cost+=18}}
  if(cd===clamp(c.off,-9.3,9.3))cost-=1.5;if(cost<bc){bc=cost;best=cd;bv=blockV;bg=gap}}
 // personalities
 if(pl&&!pl.out&&c.kind==='ai'){let dd=pl.s-s;if(dd<-Trk.L/2)dd+=Trk.L;if(dd>Trk.L/2)dd-=Trk.L;const near=Math.abs(dd)<26;
  if(c.pers==='aggressive'&&near&&(c.grudge>.4||c.rage)&&!(pl.fx.ghost>0)){if(Math.abs(dd)<14){best=clamp(pl.d,-9.3,9.3);bv=undefined}c.targeting=true}else c.targeting=false;
  if(c.pers==='defensive'&&dd<0&&dd>-24&&Math.abs(dd)>3&&pl.vf>c.vf*.9){best=clamp(pl.d+(Math.random()<.5?0:0),-9,9)}}
 c.off+=(best-c.off)*.6;c.blockV=bv;c.blockGap=bg}
function aiRace(c,dt,cars,pl,race){
 const E=c.eff||c.effStats();const v=Math.max(0,c.vf);c.aiT-=dt;if(c.aiT<=0){c.aiT=.2+Math.random()*.08;pickLine(c,cars,pl)}
 const la=clamp(8+v*.5,11,58);const tp=Trk.offsetPos(c.s+la,c.off);const al=angDiff(Math.atan2(tp[0]-c.x,tp[1]-c.z),c.psi);
 c.inp.str=clamp(-al*(1.8+c.skill*.6),-1,1);
 let vt=E.vmax*c.skill*(c.rubberK||1);const aLat=E.grip*(1+.00005*v*v)*G9*.86*(.9+c.skill*.12)*WX.wetBase*(1-.12*WX.rain);
 for(let k=8;k<=200;k+=11){const cu=Math.abs(curvAt(c.s+k))+1e-4;const vm=Math.sqrt(aLat/cu);const allow=Math.sqrt(vm*vm+2*E.brake*.58*k);if(allow<vt)vt=allow}
 if(c.blockV!==undefined&&c.blockGap<40)vt=Math.min(vt,Math.max(8,c.blockV)+(c.blockGap>12?7:-1));
 if(c.fx.stun>0)vt*=.7;if(race.state!=='racing')vt=0;
 c.inp.thr=clamp((vt-v)*.4+.15,0,1);c.inp.brk=v>vt+1.8?clamp((v-vt)*.2,0,1):0;if(c.inp.brk>0)c.inp.thr=0;
 // nitro
 c.nitT-=dt;if(c.nitroOn&&c.nitT<=0)c.nitroOn=false;
 if(race.tactical&&!c.nitroOn&&c.energy>55&&c.blockV===undefined&&Math.abs(curvAt(c.s+60))<.0012&&v>25&&c.nitCd<=0){c.nitroOn=true;c.nitT=1.8+Math.random();c.nitCd=6+Math.random()*4}c.nitCd-=dt;
 if(race.tactical)c.energy=Math.min(100,c.energy+dt*(3.2+c.skill*2));
 if(c.hp.body<.02&&c.kind==='ai'){c.inp.thr*=.35}
 if(c.stuckT>3.5&&race.state==='racing'){c.reset();c.stuckT=0}
 if(race.rubber&&pl)c.rubberK=1+clamp((pl.prog-c.prog)/500,-.03,.05);else c.rubberK=1}
function aiTraffic(c,dt,cars){const v=Math.max(0,c.vf);c.aiT-=dt;if(c.aiT<=0){c.aiT=.3;let bv;let gap=99;for(const o of cars){if(o===c||o.out)continue;let dd=o.s-c.s;if(dd<-Trk.L/2)dd+=Trk.L;if(dd>Trk.L/2)dd-=Trk.L;if(dd>0&&dd<34&&Math.abs(o.d-c.lane)<2.6){if(dd<gap){gap=dd;bv=o.vf}}}c.blockV=bv;c.blockGap=gap}
 const tp=Trk.offsetPos(c.s+10+v*.5,c.lane);const al=angDiff(Math.atan2(tp[0]-c.x,tp[1]-c.z),c.psi);c.inp.str=clamp(-al*1.6,-1,1);
 let vt=c.cruise;if(c.blockV!==undefined)vt=Math.min(vt,Math.max(2,c.blockV)-(c.blockGap<12?4:0));if(c.hp.body<.25)vt*=.4;const cu=Math.abs(curvAt(c.s+25));vt=Math.min(vt,Math.sqrt(7/(cu+1e-4)));
 c.inp.thr=clamp((vt-v)*.4,0,1);c.inp.brk=v>vt+1.5?clamp((v-vt)*.25,0,1):0;if(c.stuckT>5){c.reset();c.stuckT=0}}
function aiPolice(c,dt,cars,pl,heat){const v=Math.max(0,c.vf);const q=pl;let tx,tz;const dist=Math.hypot(q.x-c.x,q.z-c.z);
 c.mode=c.mode||'chase';
 if(c.mode==='block'){let dd=q.s-c.s;if(dd<-Trk.L/2)dd+=Trk.L;const tp=Trk.offsetPos(q.s+90+q.vf*1.2,q.d*.6);tx=tp[0];tz=tp[1];}
 else{const lead=clamp(dist/Math.max(40,q.vf+10),0,1.1)*.8;tx=q.x+q.vx*lead;tz=q.z+q.vz*lead;
  if(c.mode==='pit'&&dist<22){const sd=c.pitSide||1;const o=rotL(q.psi,-sd*q.Wd*.5,-q.L*.2);tx=q.x+o[0];tz=q.z+o[1]}}
 // follow road when far
 if(dist>70){const tp=Trk.offsetPos(c.s+(Math.sign((q.prog-c.prog))||1)*(14+v*.5),clamp(q.d,-9,9)*.7);if(q.prog>c.prog){tx=tp[0];tz=tp[1]}}
 const al=angDiff(Math.atan2(tx-c.x,tz-c.z),c.psi);c.inp.str=clamp(-al*2.1,-1,1);
 const E=c.eff||c.effStats();let vt=Math.min(E.vmax*(.9+.015*heat),Math.max(q.vf+9+(dist>60?20:0),24));
 if(c.mode==='block'&&dist<70)vt=Math.max(6,q.vf*.4);
 const cu=Math.abs(curvAt(c.s+30));const aLat=E.grip*G9*.85;vt=Math.min(vt,Math.sqrt(aLat/(cu+1e-4))*1.15);
 c.inp.thr=clamp((vt-v)*.4+.2,0,1);c.inp.brk=v>vt+2?clamp((v-vt)*.2,0,1):0;if(c.inp.brk>0)c.inp.thr=0;
 if(c.stuckT>3){c.reset();c.stuckT=0}}

