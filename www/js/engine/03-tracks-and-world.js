'use strict';
/* ===== BLOODY RACE · track + world ===== */
const SEA_Y=-2.2, HALF=12, BASEH=5;
const Trk={};
function vnoise(x,z,seed){const h=(a,b)=>{let n=Math.sin(a*127.1+b*311.7+seed*74.7)*43758.5453;return n-Math.floor(n)};const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz,ux=fx*fx*(3-2*fx),uz=fz*fz*(3-2*fz);
 return lerp(lerp(h(ix,iz),h(ix+1,iz),ux),lerp(h(ix,iz+1),h(ix+1,iz+1),ux),uz)}
function fbmN(x,z,seed,o=4){let a=.5,s=0,f=1;for(let i=0;i<o;i++){s+=a*vnoise(x*f,z*f,seed+i);f*=2.03;a*=.5}return s}
const RAMPS=[{s:.255,amp:2.3,up:26,dn:9},{s:.60,amp:3.0,up:30,dn:10},{s:.895,amp:2.0,up:24,dn:8}];
const TUN={a:.70,b:.775};
const ROUTES={coast:{name:'Coast Run',desc:'The original 3.0 km sunset coast loop.',ctrl:[[0,0],[260,-30],[520,-20],[700,70],[790,250],[720,430],[560,510],[380,450],[230,520],[40,620],[-190,580],[-350,420],[-350,200],[-210,70]]},
 ridge:{name:'Ridge Esses',desc:'A longer 3.9 km loop with sweeping esses and a tight hairpin.',ctrl:[[0,0],[300,-60],[620,-130],[900,-30],[1060,190],[960,410],[740,500],[580,690],[320,770],[70,650],[-70,430],[-310,340],[-440,130],[-260,-50]]},
 metro:{name:'Neon District',desc:'A high-speed downtown loop through neon towers, elevated roads and tight city corners.',ctrl:[[0,0],[240,-90],[520,-80],[690,40],[660,220],[500,300],[540,500],[360,650],[100,620],[-80,500],[-310,560],[-510,390],[-470,150],[-260,60]]},
 canyon:{name:'Redstone Canyon',desc:'A flowing desert route with long sweepers, elevation changes and a technical final sector.',ctrl:[[0,0],[320,-100],[650,-60],[880,100],[920,340],[760,520],[510,570],[300,470],[70,570],[-180,680],[-430,530],[-560,280],[-430,60],[-180,-90]]}};
let ROUTE='coast';try{const r=new URLSearchParams(location.search).get('route')||localStorage.getItem('bloodyrace_route');if(r&&ROUTES[r])ROUTE=r}catch(e){}
function makeTrack(){
 let ctrl=ROUTES[ROUTE].ctrl;
 const dense=(c)=>{const out=[],n=c.length;for(let i=0;i<n;i++){const p0=c[(i+n-1)%n],p1=c[i],p2=c[(i+1)%n],p3=c[(i+2)%n];for(let k=0;k<60;k++){const t=k/60,t2=t*t,t3=t2*t;
   out.push([.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)])}}return out};
 let D=dense(ctrl);
 const orient=(D)=>{let cx=0,cz=0;for(const p of D){cx+=p[0];cz+=p[1]}cx/=D.length;cz/=D.length;let sum=0;for(let i=0;i<D.length;i++){const a=D[i],b=D[(i+1)%D.length];let fx=b[0]-a[0],fz=b[1]-a[1];const l=Math.hypot(fx,fz)||1;fx/=l;fz/=l;sum+=(-fz)*(a[0]-cx)+fx*(a[1]-cz)}return sum};
 if(orient(D)>0){D.reverse()}
 // resample
 const cum=[0];for(let i=1;i<=D.length;i++){const a=D[i-1],b=D[i%D.length];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
 const Ltot=cum[D.length];const N=1500;const ds=Ltot/N;Trk.N=N;Trk.L=Ltot;Trk.ds=ds;
 const px=new Float32Array(N),pz=new Float32Array(N);let j=0;for(let i=0;i<N;i++){const t=i*ds;while(cum[j+1]<t)j++;const a=D[j],b=D[(j+1)%D.length];const f=(t-cum[j])/(cum[j+1]-cum[j]);px[i]=lerp(a[0],b[0],f);pz[i]=lerp(a[1],b[1],f)}
 // smooth a little
 for(let it=0;it<6;it++){const qx=px.slice(),qz=pz.slice();for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N;px[i]=(qx[a]+qx[i]*2+qx[b])/4;pz[i]=(qz[a]+qz[i]*2+qz[b])/4}}
 const tx=new Float32Array(N),tz=new Float32Array(N),rx=new Float32Array(N),rz=new Float32Array(N),ang=new Float32Array(N),H=new Float32Array(N),curv=new Float32Array(N),S=new Float32Array(N);
 for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N;let fx=px[b]-px[a],fz=pz[b]-pz[a];const l=Math.hypot(fx,fz);tx[i]=fx/l;tz[i]=fz/l;rx[i]=-tz[i];rz[i]=tx[i];ang[i]=Math.atan2(tx[i],tz[i]);S[i]=i*ds}
 for(let i=0;i<N;i++){const a=(i+N-4)%N,b=(i+4)%N;curv[i]=angDiff(ang[b],ang[a])/(8*ds);
  const u=i/N*TAU;H[i]=BASEH+4.2*Math.sin(u*2+.6)+2.2*Math.sin(u*5+1.2)+1.2*Math.sin(u*9+.3)}
 // centre for inside/outside
 let cx=0,cz=0;for(let i=0;i<N;i++){cx+=px[i];cz+=pz[i]}cx/=N;cz/=N;Trk.cx=cx;Trk.cz=cz;
 Object.assign(Trk,{px,pz,tx,tz,rx,rz,ang,H,curv,S});
 // spatial hash
 const CS=60,hash=new Map();const key=(a,b)=>a*10007+b;for(let i=0;i<N;i++){const k=key(Math.floor(px[i]/CS),Math.floor(pz[i]/CS));let a=hash.get(k);if(!a){a=[];hash.set(k,a)}a.push(i)}
 Trk.nearest=(x,z)=>{const gx=Math.floor(x/CS),gz=Math.floor(z/CS);let best=-1,bd=1e18;for(let r=1;r<=8;r++){for(let a=gx-r;a<=gx+r;a++)for(let b=gz-r;b<=gz+r;b++){if(Math.max(Math.abs(a-gx),Math.abs(b-gz))!==r&&r>1)continue;const l=hash.get(key(a,b));if(!l)continue;for(const i of l){const d=(px[i]-x)**2+(pz[i]-z)**2;if(d<bd){bd=d;best=i}}}if(best>=0&&Math.sqrt(bd)<r*CS*.9)break}return best};
 // inner max extent per sample (distance to non adjacent track parts)
 Trk.gap=new Float32Array(N);for(let i=0;i<N;i+=1){let m=1e9;for(let j=0;j<N;j+=6){let dj=Math.abs(i-j);dj=Math.min(dj,N-dj);if(dj*ds<260)continue;const d=Math.hypot(px[i]-px[j],pz[i]-pz[j]);if(d<m)m=d}Trk.gap[i]=m}
 Trk.interp=(sf)=>{sf=((sf%Ltot)+Ltot)%Ltot;const f=sf/ds;const i=Math.floor(f)%N,k=(i+1)%N,t=f-Math.floor(f);
  let tx_=lerp(tx[i],tx[k],t),tz_=lerp(tz[i],tz[k],t);const l=Math.hypot(tx_,tz_);tx_/=l;tz_/=l;
  return{x:lerp(px[i],px[k],t),z:lerp(pz[i],pz[k],t),tx:tx_,tz:tz_,rx:-tz_,rz:tx_,h:lerp(H[i],H[k],t),i,t,curv:lerp(curv[i],curv[k],t),ang:Math.atan2(tx_,tz_)}};
 Trk.rampH=(s,d)=>{let h=0;const lf=sstep(2.6,4.2,d)*(1-sstep(10,11.6,d));if(lf<=0)return 0;for(const r of RAMPS){const s0=r.s*Ltot;let rs=s-s0;if(rs<-Ltot/2)rs+=Ltot;if(rs>Ltot/2)rs-=Ltot;if(rs>=0&&rs<r.up)h=Math.max(h,r.amp*rs/r.up);else if(rs>=r.up&&rs<r.up+r.dn)h=Math.max(h,r.amp*(1-(rs-r.up)/r.dn))}return h*lf};
 Trk.groundH=(s,d)=>{s=((s%Ltot)+Ltot)%Ltot;const f=s/ds;const i=Math.floor(f)%N,k=(i+1)%N,t=f-Math.floor(f);return lerp(H[i],H[k],t)+Trk.rampH(s,d)};
 Trk.locate=(x,z,hint)=>{let bi=hint|0,bd=1e18,bt=0;for(let o=-14;o<=14;o++){const i=((hint|0)+o+N)%N,k=(i+1)%N;const ex=px[k]-px[i],ez=pz[k]-pz[i];const t=clamp(((x-px[i])*ex+(z-pz[i])*ez)/(ex*ex+ez*ez),0,1);const qx=px[i]+ex*t-x,qz=pz[i]+ez*t-z;const d=qx*qx+qz*qz;if(d<bd){bd=d;bi=i;bt=t}}
  const k=(bi+1)%N;const cx_=lerp(px[bi],px[k],bt),cz_=lerp(pz[bi],pz[k],bt);let tx_=lerp(tx[bi],tx[k],bt),tz_=lerp(tz[bi],tz[k],bt);const l=Math.hypot(tx_,tz_);tx_/=l;tz_/=l;
  return{i:bi,s:(bi+bt)*ds,d:(x-cx_)*(-tz_)+(z-cz_)*tx_,tx:tx_,tz:tz_,t:bt}};
 Trk.offsetPos=(sf,d)=>{const q=Trk.interp(sf);return[q.x+q.rx*d,q.z+q.rz*d]};
 // minimap polyline
 Trk.sunH=(()=>{const q=Trk.interp(0);return[q.tx*.62-q.rx*.78,q.tz*.62-q.rz*.78]})();
}
function terrainH(x,z){const i=Trk.nearest(x,z);if(i<0)return SEA_Y-30;const N=Trk.N;
 const dx=x-Trk.px[i],dz=z-Trk.pz[i];const d=dx*Trk.rx[i]+dz*Trk.rz[i];const dist=Math.hypot(dx,dz);const base=Trk.H[i];const ad=Math.abs(d);
 let off;
 if(d<0){off=-1.2-sstep(14,70,dist)*16-sstep(70,420,dist)*40+ (fbmN(x*.02,z*.02,3)-.5)*5*sstep(14,60,dist)}
 else{const mx=Math.min(170,Trk.gap[i]*.48);const m=sstep(16,Math.max(mx,40),dist);off=-1.2+m*(46+60*fbmN(x*.006,z*.006,8,3))*(.55+.45*fbmN(x*.02,z*.02,4))+(fbmN(x*.05,z*.05,5)-.5)*8*sstep(14,70,dist)}
 // sand beach shaping near sea level
 return base+off}
function terrainCol(x,z,y,slope){const n=fbmN(x*.03,z*.03,2);const rock=sstep(20,60,y-SEA_Y)*.6+slope*1.6;
 const sand=[.52,.42,.30],grass=[.10,.18,.07],dry=[.26,.24,.12],stone=[.22,.20,.20];
 let c;const hs=y-SEA_Y;if(hs<1.8)c=sand;else if(hs<4)c=[lerp(sand[0],dry[0],sstep(1.8,4,hs)),lerp(sand[1],dry[1],sstep(1.8,4,hs)),lerp(sand[2],dry[2],sstep(1.8,4,hs))];else c=[lerp(dry[0],grass[0],n),lerp(dry[1],grass[1],n),lerp(dry[2],grass[2],n)];
 const r=clamp(rock,0,1);c=[lerp(c[0],stone[0],r),lerp(c[1],stone[1],r),lerp(c[2],stone[2],r)];const v=.8+n*.5;return[c[0]*v,c[1]*v,c[2]*v]}

/* ---------- environment presets ---------- */
const ENVS={
 sunset:{elev:5.2,sunCol:[3.4,1.75,.85],sunSky:[3,1.4,.6],top:[.05,.08,.24],mid:[.4,.25,.4],hor:[1.55,.62,.26],ground:[.05,.04,.05],hemiTop:[.34,.32,.52],hemiBot:[.22,.13,.08],fog:[.58,.34,.27],fogSun:[1.5,.68,.3],dens:.00052,cl:[2.3,.98,.46],cd:[.2,.15,.28],cloud:.58,night:0,lamp:.5,win:1,exp:1.0,sat:1.1},
 night:{elev:38,sunCol:[.3,.38,.62],sunSky:[.6,.7,1],top:[.002,.004,.016],mid:[.008,.018,.05],hor:[.035,.065,.13],ground:[.01,.012,.02],hemiTop:[.04,.06,.12],hemiBot:[.015,.015,.025],fog:[.025,.045,.085],fogSun:[.04,.07,.13],dens:.0007,cl:[.12,.16,.3],cd:[.008,.012,.03],cloud:.4,night:1,lamp:1.7,win:1.5,exp:1.25,sat:1.05},
 day:{elev:42,sunCol:[3.3,3.0,2.6],sunSky:[3,3,2.8],top:[.08,.25,.68],mid:[.25,.48,.88],hor:[.85,.98,1.25],ground:[.1,.12,.14],hemiTop:[.6,.7,.95],hemiBot:[.3,.26,.22],fog:[.62,.76,.96],fogSun:[.9,.9,.9],dens:.00038,cl:[2.6,2.6,2.6],cd:[.5,.55,.68],cloud:.45,night:0,lamp:0,win:.35,exp:.95,sat:1.05}
};
function applyEnv(R,name,rain){const P=ENVS[name]||ENVS.sunset;const e=R.env;const el=P.elev*Math.PI/180;const h=Trk.sunH;const hl=Math.hypot(h[0],h[1]);
 let az=[h[0]/hl,h[1]/hl];if(name==='night'){az=[-az[0],-az[1]]}
 e.sunDir=[az[0]*Math.cos(el),Math.sin(el),az[1]*Math.cos(el)];
 const g=rain?.45:1,mixg=(c,k)=>{const l=(c[0]+c[1]+c[2])/3;return c.map(v=>lerp(v,l,k))};const rk=rain?.55:0;
 e.sunCol=P.sunCol.map(v=>v*g);e.sunSky=P.sunSky.slice();e.top=mixg(P.top,rk).map(v=>v*(rain?.8:1));e.mid=mixg(P.mid,rk);e.hor=mixg(P.hor,rk*.7).map(v=>v*(rain?.8:1));e.ground=P.ground;e.hemiTop=mixg(P.hemiTop,rk);e.hemiBot=P.hemiBot;
 e.fogCol=mixg(P.fog,rk);e.fogSun=mixg(P.fogSun,rk).map(v=>v*(rain?.7:1));e.fogDens=P.dens*(rain?2.2:1);e.cloudLit=mixg(P.cl,rk*.8).map(v=>v*(rain?.6:1));e.cloudDark=P.cd;e.cloudAmt=rain?.95:P.cloud;e.night=P.night;e.wet=rain?1:.62;
 R.post.exp=P.exp;R.post.sat=P.sat;R.skyDirty=true;R.envName=name;return P}

/* ---------- ribbons ---------- */
function ribbonGeo(i0,i1,cols,fn,vscale){// fn(i,j)->[x,y,z] , uv from cols
 const g=G.mk();const N=Trk.N;for(let i=i0;i<=i1;i++){for(let j=0;j<cols.length;j++){const p=fn(i,cols[j],j);G.v(g,p[0],p[1],p[2],0,1,0,p[3]!==undefined?p[3]:j/(cols.length-1),i*Trk.ds/vscale,p[4])}}
 const C=cols.length;for(let i=0;i<i1-i0;i++)for(let j=0;j<C-1;j++){const a=i*C+j,b=a+C;g.i.push(a,b,a+1,a+1,b,b+1)}G.normals(g);return g}

/* ---------- world builder ---------- */
function buildWorld(R,scene){
 makeTrack();const W={};const N=Trk.N,L=Trk.L,ds=Trk.ds;const root=new Node();scene.roots.push(root);scene.insts=[];
 const pos=(i,d,y)=>[Trk.px[i%N]+Trk.rx[i%N]*d,y,Trk.pz[i%N]+Trk.rz[i%N]*d];
 // ---- road (chunks) ----
 const cols=[];for(let k=0;k<=12;k++)cols.push(-HALF+k*2);const asp=texAsphalt(R);const roadMat=Mat({color:[1,1,1,1],map:asp,rough:.28,metal:0,wet:1,env:1.15,spec:1.2});
 const tiles=Math.round(L/16),vs=L/tiles;const CH=20,per=Math.ceil(N/CH);W.roadChunks=[];
 for(let c=0;c<CH;c++){const i0=c*per,i1=Math.min(N,(c+1)*per);if(i0>=N)break;const g=ribbonGeo(i0,i1,cols,(i,d)=>{const ii=i%N;return[Trk.px[ii]+Trk.rx[ii]*d,Trk.groundH(ii*ds,d),Trk.pz[ii]+Trk.rz[ii]*d,(d+HALF)/(2*HALF)]},vs);
  // normals: flip if pointing down
  let ny=0;for(let k=1;k<g.n.length;k+=3)ny+=g.n[k];if(ny<0){for(let k=0;k<g.i.length;k+=3){const t=g.i[k+1];g.i[k+1]=g.i[k+2];g.i[k+2]=t}G.normals(g)}
  const n=new Node(R.geo(g),roadMat);n.static=true;root.add(n);W.roadChunks.push(n)}
 // ---- terrain heightfield ----
 {const GN=250,EXT=1320;const minx=Trk.cx-EXT,minz=Trk.cz-EXT,cs=EXT*2/GN;const hs=new Float32Array((GN+1)*(GN+1));for(let a=0;a<=GN;a++)for(let b=0;b<=GN;b++)hs[a*(GN+1)+b]=terrainH(minx+b*cs,minz+a*cs);
  const g=G.mk();for(let a=0;a<=GN;a++)for(let b=0;b<=GN;b++){const x=minx+b*cs,z=minz+a*cs,y=hs[a*(GN+1)+b];const yx=hs[a*(GN+1)+Math.min(GN,b+1)]-hs[a*(GN+1)+Math.max(0,b-1)],yz=hs[Math.min(GN,a+1)*(GN+1)+b]-hs[Math.max(0,a-1)*(GN+1)+b];const slope=clamp(Math.hypot(yx,yz)/(2*cs)-.35,0,1);const c=terrainCol(x,z,y,slope);G.v(g,x,y,z,0,1,0,x*.03,z*.03,[c[0],c[1],c[2],1])}
  for(let a=0;a<GN;a++)for(let b=0;b<GN;b++){const i=a*(GN+1)+b;g.i.push(i,i+GN+1,i+1,i+1,i+GN+1,i+GN+2)}G.normals(g);let ny=0;for(let k=1;k<g.n.length;k+=3)ny+=g.n[k];if(ny<0){for(let k=0;k<g.i.length;k+=3){const t=g.i[k+1];g.i[k+1]=g.i[k+2];g.i[k+2]=t}G.normals(g)}
  const tm=Mat({color:[1,1,1,1],vcol:1,map:texNoise(R,'#8a8a82',40,256,7),uv:[1,1],rough:.92,metal:0,env:.6,wet:1});const t=new Node(R.geo(g),tm);t.static=true;root.add(t);W.terrain={hs,minx,minz,cs,GN}}
 // sea
 {const sg=G.plane(20000,20000);const sea=new Node(R.geo(sg),Mat({color:[.012,.05,.075,1],rough:.05,metal:0,water:1,env:1.3,spec:1.5,wet:0}));sea.p=[Trk.cx,SEA_Y,Trk.cz];sea.static=true;root.add(sea);W.sea=sea}
 // ---- barriers ----
 const hazard=texHazard(R),conc=texConcrete(R);
 const barrier=(side,mat)=>{const out=[],g=G.mk();const hgt=1.0,t=.5;for(let i=0;i<=N;i++){const ii=i%N,d0=side*(HALF+.35),d1=side*(HALF+.35+t);const y=Trk.H[ii]-.05;const p=(d,yy)=>[Trk.px[ii]+Trk.rx[ii]*d,y+yy,Trk.pz[ii]+Trk.rz[ii]*d];
   const v=i*ds/4;const prof=[[d0,0],[d0,hgt],[d1*.98+d0*.02,hgt+.08],[d1,hgt*.9],[d1,0]];for(const q of prof){const pp=p(q[0],q[1]);G.v(g,pp[0],pp[1],pp[2],0,1,0,v,q[1]/hgt)}}
  const C=5;for(let i=0;i<N;i++)for(let j=0;j<C-1;j++){const a=i*C+j,b=a+C;g.i.push(a,a+1,b,a+1,b+1,b)}G.normals(g);
  // orient: inner face normal should point toward road
  const k=(100*C+1)*3;const ii=100;const want=-side*Trk.rx[ii];if(g.n[k]*want+g.n[k+2]*(-side*Trk.rz[ii])<0){for(let q=0;q<g.i.length;q+=3){const t=g.i[q+1];g.i[q+1]=g.i[q+2];g.i[q+2]=t}G.normals(g)}
  const n=new Node(R.geo(g),mat);n.static=true;n.cast=false;return n};
 // split into chunks for culling
 const barChunks=(side,mat)=>{const nodes=[];const M=14;const per=Math.ceil(N/M);for(let c=0;c<M;c++){const g=G.mk();const hgt=1.0,t=.5;const i0=c*per,i1=Math.min(N,(c+1)*per);if(i0>=N)break;
   for(let i=i0;i<=i1;i++){const ii=i%N,d0=side*(HALF+.35),d1=side*(HALF+.35+t);const y=Trk.H[ii]-.05;const p=(d,yy)=>[Trk.px[ii]+Trk.rx[ii]*d,y+yy,Trk.pz[ii]+Trk.rz[ii]*d];const v=i*ds/4;const prof=[[d0,0],[d0,hgt],[d0+side*.06,hgt+.06],[d1-side*.06,hgt+.06],[d1,hgt*.9],[d1,0]];for(const q of prof){const pp=p(q[0],q[1]);G.v(g,pp[0],pp[1],pp[2],0,1,0,v,q[1]/hgt)}}
   const C=6;for(let i=0;i<i1-i0;i++)for(let j=0;j<C-1;j++){const a=i*C+j,b=a+C;g.i.push(a,a+1,b,a+1,b+1,b)}G.normals(g);
   // orientation test using top face (j=2): normal.y should be >0
   const k=(2)*3+1;if(g.n[k]<0){for(let q=0;q<g.i.length;q+=3){const t=g.i[q+1];g.i[q+1]=g.i[q+2];g.i[q+2]=t}G.normals(g)}
   const n=new Node(R.geo(g),mat);n.static=true;root.add(n);nodes.push(n)}return nodes};
 barChunks(-1,Mat({color:[1,1,1,1],map:hazard,rough:.55,metal:0,wet:1,uv:[1,1]}));barChunks(1,Mat({color:[1,1,1,1],map:conc,rough:.7,wet:1}));
 // ---- tunnel (rock shed) ----
 {const s0=TUN.a*L,s1=TUN.b*L;const i0=Math.floor(s0/ds),i1=Math.ceil(s1/ds);const TH=14;const arch=[];for(let k=0;k<=TH;k++){const th=k/TH*Math.PI;arch.push([Math.cos(th),Math.sin(th)])}
  const inner=(th)=>[12.2*th[0],7.4*th[1]],outer=(th)=>[24*th[0],13.5*th[1]-.8];
  const lining=Mat({color:lin('#4a4d54'),map:conc,rough:.8,dbl:1,uv:[2,1]});const rock=Mat({color:[1,1,1,1],map:texNoise(R,'#5d5a52',50,256,12),uv:[6,6],rough:.95,wet:0,dbl:1});
  const mk=(fn,rev)=>{const g=ribbonGeo(i0,i1,arch.map((a,i)=>i),(i,k)=>{const q=fn(arch[k]);const ii=i%N;const y=Trk.H[ii];return[Trk.px[ii]+Trk.rx[ii]*q[0],y+q[1],Trk.pz[ii]+Trk.rz[ii]*q[0],k/TH]},8);return g};
  const gi=mk(inner),go=mk(outer);W.tunnelInner=new Node(R.geo(gi),lining);W.tunnelInner.static=true;root.add(W.tunnelInner);W.tunnelOuter=new Node(R.geo(go),rock);W.tunnelOuter.static=true;root.add(W.tunnelOuter);
  // portals
  for(const ii of[i0,i1]){const g=G.mk();for(let k=0;k<=TH;k++){for(const f of[inner,outer]){const q=f(arch[k]);G.v(g,Trk.px[ii]+Trk.rx[ii]*q[0],Trk.H[ii]+q[1],Trk.pz[ii]+Trk.rz[ii]*q[0],0,0,1,k/TH,f===inner?0:1)}}
   for(let k=0;k<TH;k++){const a=k*2;g.i.push(a,a+1,a+2,a+1,a+3,a+2)}G.normals(g);const pn=new Node(R.geo(g),Mat({color:lin('#6b6d73'),map:conc,rough:.8,dbl:1}));pn.static=true;root.add(pn)}
  // lights
  W.tunLightMat=Mat({color:[0,0,0,1],unlit:1,fog:1,recv:0});W.tunLamps=[];
  const lg=G.mk();for(let i=i0;i<=i1;i+=3){const ii=i%N;for(const s of[-1,1]){const th=[Math.cos(.62),Math.sin(.62)];const q=inner(th);const x=s*q[0]*.9,y=q[1]*.96;const b=G.box(.5,.12,2.2,0,0,0);G.xf(b,M4.compose(Trk.px[ii]+Trk.rx[ii]*x,Trk.H[ii]+y,Trk.pz[ii]+Trk.rz[ii]*x,Trk.ang[ii],0,0,1));lg.p.push(...b.p);const o=lg.p.length/3-b.p.length/3;for(const v of b.n)lg.n.push(v);for(const v of b.u)lg.u.push(v);for(const v of b.c)lg.c.push(v);for(const v of b.i)lg.i.push(v+o)}}
  const tl=new Node(R.geo(lg),W.tunLightMat);tl.static=true;root.add(tl);W.tunS=[s0,s1]}
 // ---- instanced scenery ----
 const rr=mulberry(77);const M=(x,y,z,yaw,s=1)=>Array.from(M4.compose(x,y,z,yaw,0,0,s));
 // lamps
 {const C1=lin('#3b3f46').concat(1);const lampG=G.merge([G.cyl(.11,.15,9.4,8,'y',0,4.7,0,C1),G.box(3.2,.1,.18,1.5,9.4,0,C1),G.box(.9,.14,.3,2.9,9.28,0,[2.2,1.8,1.2,1])]);
  const lampMat=Mat({color:[1,1,1,1],vcol:1,rough:.5,metal:.6});const mats=[];const poolM=[];const headM=[];const step=26;
  for(let s=14;s<L;s+=step){for(const side of[-1,1]){const q=Trk.interp(s);const d=side*(HALF+1.9);const x=q.x+q.rx*d,z=q.z+q.rz*d,y=q.h-.2;const yaw=side>0?q.ang:q.ang+Math.PI;
    mats.push(...M(x,y,z,yaw));headM.push(...M(x-side*q.rx*0+(side>0?1:-1)*0,y,z,yaw));const hx=x-q.rx*side*2.9,hz=z-q.rz*side*2.9;poolM.push(...M(hx,q.h+.06,hz,q.ang))}}
  scene.insts.push(R.inst(R.geo(lampG),lampMat,new Float32Array(mats),true));
  // glow head sprites: crossed quads
  const gq=G.merge([G.quadXY(5,5,0,0,0),G.xf(G.quadXY(5,5,0,0,0),M4.compose(0,0,0,Math.PI/2,0,0,1))]);const hm=[];for(let s=14;s<L;s+=step){for(const side of[-1,1]){const q=Trk.interp(s);const d=side*(HALF+1.9-2.9);hm.push(...M(q.x+q.rx*d,q.h+9.0,q.z+q.rz*d,q.ang))}}
  W.lampGlowMat=Mat({color:[3,1.7,.8,1],map:texGlow(R),mode:3,unlit:1,recv:0,dbl:1,fog:1});scene.insts.push(R.inst(R.geo(gq),W.lampGlowMat,new Float32Array(hm)));
  W.lampPoolMat=Mat({color:[2.2,1.2,.5,.0],map:texGlow(R),mode:3,unlit:1,recv:0,dbl:1,fog:1});scene.insts.push(R.inst(R.geo(G.plane(16,26)),W.lampPoolMat,new Float32Array(poolM)))}
 // palms
 {const frond=(()=>{const parts=[];for(let f=0;f<9;f++){const a=f/9*TAU+rr()*.3,ca=Math.cos(a),sa=Math.sin(a);const g=G.mk();const segs=6;for(let k=0;k<=segs;k++){const t=k/segs;const r=t*3.0,y=6.4+Math.sin(t*1.7)*1.1-t*t*1.8;const w=.5*Math.sin(Math.PI*Math.min(1,t*.95+.12));const px=ca*r,pz=sa*r;const nx=-sa*w,nz=ca*w;const c=[.06+t*.04,.17+t*.05,.05,1];G.v(g,px+nx,y,pz+nz,0,1,0,0,t,c);G.v(g,px-nx,y,pz-nz,0,1,0,1,t,c)}
     for(let k=0;k<segs;k++){const a0=k*2;g.i.push(a0,a0+1,a0+2,a0+1,a0+3,a0+2)}G.normals(g);parts.push(g)}return G.merge(parts)})();
  const trunk=G.cyl(.12,.24,6.5,7,'y',0,3.25,0,lin('#4b3a2a').concat(1));const palm=G.merge([trunk,frond]);const pm=Mat({color:[1,1,1,1],vcol:1,rough:.7,dbl:1,env:.5});
  const pl=[];let tries=0;while(pl.length<720&&tries<6000){tries++;const s=rr()*L,side=rr()<.62?-1:1;const d=side*(HALF+9+rr()*(side<0?14:30));const q=Trk.interp(s);const x=q.x+q.rx*d,z=q.z+q.rz*d;const y=terrainH(x,z);if(y<SEA_Y+.5||y>q.h+14)continue;
   if(side>0&&rr()<.45)continue;pl.push(...M(x,y-.2,z,rr()*TAU,.8+rr()*.7))}
  scene.insts.push(R.inst(R.geo(palm),pm,new Float32Array(pl),true))}
 // rocks/bushes inside
 {const rg=G.scale(G.sphere(1,7,5),1.4,.8,1.1);G.tint(rg,[.4,.38,.36,1]);const rm=[];for(let n=0;n<320;n++){const s=rr()*L,d=HALF+4+rr()*40;const side=rr()<.35?-1:1;const q=Trk.interp(s);const x=q.x+q.rx*d*side,z=q.z+q.rz*d*side;const y=terrainH(x,z);if(y<SEA_Y+.2)continue;rm.push(...M(x,y,z,rr()*TAU,.5+rr()*2.2))}
  scene.insts.push(R.inst(R.geo(rg),Mat({color:[1,1,1,1],vcol:1,map:texNoise(R,'#777',40,128,4),rough:.95,env:.4}),new Float32Array(rm),true))}
 // chevron boards on outer side of bends
 {const bm=[];for(let i=0;i<N;i+=10){const c=Trk.curv[i];if(Math.abs(c)<.0028)continue;const outer=c>0?1:-1;const d=outer*(HALF+2.6);const x=Trk.px[i]+Trk.rx[i]*d,z=Trk.pz[i]+Trk.rz[i]*d;const yaw=Trk.ang[i]+(outer>0?Math.PI:0)+(c>0?-.35:.35)*(outer>0?-1:1)*0;bm.push(...M(x,Trk.H[i]+1.6,z,outer>0?Trk.ang[i]+Math.PI:Trk.ang[i]))}
  const bg=G.merge([G.box(3,1.5,.1,0,0,0),G.box(.14,2.2,.14,-1,-1.2,-.02,lin('#2b2e34').concat(1)),G.box(.14,2.2,.14,1,-1.2,-.02,lin('#2b2e34').concat(1))]);
  // texture only on board: use whole mesh with chevron map (posts show chevrons too, acceptable)
  if(bm.length)scene.insts.push(R.inst(R.geo(bg),Mat({color:[1,1,1,1],map:texChevron(R),rough:.5,metal:.2,env:.6,wet:0}),new Float32Array(bm),true))}
 // start/finish gantry + line
 {const q=Trk.interp(1);const gm=Mat({color:lin('#23262c'),rough:.4,metal:.8});const gr=new Node();gr.p=[q.x,q.h,q.z];gr.r=[0,q.ang,0];gr.static=true;root.add(gr);
  for(const s of[-1,1]){const p=new Node(R.geo(G.box(1.2,11,1.2,0,5.5,0)),gm);p.p=[s*(HALF+2.6),0,0];gr.add(p);p.cast=true}
  const beam=new Node(R.geo(G.box(2*(HALF+3.2),1.6,1.2,0,0,0)),gm);beam.p=[0,10.8,0];gr.add(beam);
  const[bc,bx]=cnv(1024,128);bx.fillStyle='#0a0c10';bx.fillRect(0,0,1024,128);bx.fillStyle='#ff2d34';bx.fillRect(0,0,1024,8);bx.fillRect(0,120,1024,8);bx.font='italic 900 84px "Racing Sans One","Arial Black",sans-serif';bx.textAlign='center';bx.textBaseline='middle';bx.fillStyle='#f4f6fa';bx.fillText('BLOODY',360,66);bx.fillStyle='#ff2d34';bx.fillText('RACE',720,66);
  const bn=new Node(R.geo(G.quadXY(2*(HALF+1.5),2.6)),Mat({color:[1.1,1.1,1.1,1],map:R.tex(bc,{clamp:true}),unlit:1,recv:0,dbl:1}));bn.p=[0,10.8,.62];gr.add(bn);const bn2=new Node(bn.geo,bn.mat);bn2.p=[0,10.8,-.62];bn2.r=[0,Math.PI,0];gr.add(bn2);
  const[lc,lx]=cnv(256,64);for(let i=0;i<16;i++)for(let j=0;j<4;j++){lx.fillStyle=(i+j)%2?'#f0f0f0':'#111';lx.fillRect(i*16,j*16,16,16)}
  const line=new Node(R.geo(G.plane(2*HALF,3)),Mat({color:[1,1,1,1],map:R.tex(lc),rough:.4,wet:1}));line.p=[0,.045,0];gr.add(line);W.gantry=gr}
 // ramp signs + stunt arches
 for(const r of RAMPS){const q=Trk.interp(r.s*L-90);const[c,x]=cnv(512,128);x.fillStyle='#0a0c10';x.fillRect(0,0,512,128);x.strokeStyle='#ff2d34';x.lineWidth=8;x.strokeRect(6,6,500,116);x.fillStyle='#fff';x.font='bold 60px "Rajdhani","Arial Black",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('STUNT JUMP ▲',256,66);
  const sg=new Node(R.geo(G.quadXY(7,1.75)),Mat({color:[1.2,1.2,1.2,1],map:R.tex(c,{clamp:true}),unlit:1,dbl:1,recv:0}));const d=7.2;sg.p=[q.x+q.rx*d,q.h+6.5,q.z+q.rz*d];sg.r=[0,q.ang+Math.PI,0];sg.static=true;root.add(sg);
  const pm2=Mat({color:lin('#23262c'),rough:.4,metal:.8});for(const dd of[3.4,11]){const p=new Node(R.geo(G.box(.3,6.4,.3,0,3.2,0)),pm2);p.p=[q.x+q.rx*dd,q.h,q.z+q.rz*dd];p.static=true;root.add(p)}}
 // skyline
 {const g=G.mk();const parts=[];const hv=Trk.sunH,hl=Math.hypot(hv[0],hv[1]);const dirs=[[hv[0]/hl,hv[1]/hl,1500,1],[-Trk.rx[0]*.9+hv[0]*.2,-Trk.rz[0]*.9+hv[1]*.2,1900,.7],[-hv[0],-hv[1],1700,.5]];
  for(const dv of dirs){const l=Math.hypot(dv[0],dv[1]);const cx=Trk.cx+dv[0]/l*dv[2],cz=Trk.cz+dv[1]/l*dv[2];const cnt=Math.round(46*dv[3]);for(let b=0;b<cnt;b++){const a=rr()*TAU,rd=Math.sqrt(rr())*240*dv[3];const bx=cx+Math.cos(a)*rd*1.5,bz=cz+Math.sin(a)*rd;const w=18+rr()*30,d=18+rr()*30;const core=1-rd/(260*dv[3]);const h=16+Math.pow(rr(),1.8)*220*core+rr()*20;
    const bb=G.box(w,h,d,bx,SEA_Y+h/2-4,bz);for(let k=0;k<bb.u.length;k+=2){bb.u[k]*=w/40;bb.u[k+1]*=h/40}const tint=.7+rr()*.5;G.tint(bb,[tint,tint*.95,tint*.9,1]);parts.push(bb)}}
  const sky=G.merge(parts);W.cityMat=Mat({color:[1,1,1,1],vcol:1,map:texWindows(R,3),unlit:1,fog:1,recv:0});const cn=new Node(R.geo(sky),W.cityMat);cn.static=true;root.add(cn);
  // far mountains
  const mg=[];for(let k=0;k<34;k++){const a=k/34*TAU+rr()*.15,rd=3000+rr()*500;const hh=50+rr()*130;const sp=G.scale(G.sphere(1,10,6),260+rr()*380,hh,200+rr()*260);G.move(sp,Trk.cx+Math.cos(a)*rd,SEA_Y-10,Trk.cz+Math.sin(a)*rd);G.tint(sp,[.07,.075,.11,1]);mg.push(sp)}
  const fm=new Node(R.geo(G.merge(mg)),Mat({color:[1,1,1,1],vcol:1,rough:1,env:.1,metal:0,spec:0}));fm.static=true;root.add(fm)}
 // boats
 W.boats=[];{const bm2=Mat({color:lin('#d8dde4'),rough:.5,metal:.1});for(let k=0;k<7;k++){const s=rr()*L;const q=Trk.interp(s);const d=-(80+rr()*260);const x=q.x+q.rx*d,z=q.z+q.rz*d;if(terrainH(x,z)>SEA_Y-3)continue;const b=new Node();b.p=[x,SEA_Y,z];b.r=[0,rr()*TAU,0];
   const hull=new Node(R.geo(G.merge([G.box(3,1.2,9,0,.2,0),G.box(2.2,1.4,4,0,1.4,-.8)])),bm2);b.add(hull);const lamp=new Node(R.geo(G.quadXY(5,5)),Object.assign(Mat({color:[3,2.2,1.1,1],map:texGlow(R),mode:3,unlit:1,recv:0,dbl:1}),{}));lamp.p=[0,3.4,-.8];b.add(lamp);root.add(b);W.boats.push(b)}}
 // clouds shadow etc none. Heli etc handled by game
 W.root=root;W.RAMPS=RAMPS;return W}
function setLamps(W,P,rain){const k=P.lamp*(rain?1.25:1);W.lampGlowMat.color[0]=3.2*k;W.lampGlowMat.color[1]=1.8*k;W.lampGlowMat.color[2]=.85*k;W.lampPoolMat.color[3]=Math.min(.55,.32*k+.05)*(P.lamp>0?1:0);W.lampGlowMat.color[3]=P.lamp>0?1:0;W.cityMat.color=[P.win,P.win,P.win,1]}

