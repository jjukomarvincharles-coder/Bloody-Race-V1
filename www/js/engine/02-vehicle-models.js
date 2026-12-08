'use strict';
/* ===== BLOODY RACE · textures & vehicle models ===== */
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const TXC={};
function texAsphalt(R){if(TXC.asp)return TXC.asp;const[c,x]=cnv(512,1024);const rr=mulberry(11);
 x.fillStyle='#2a2c30';x.fillRect(0,0,512,1024);
 for(let i=0;i<9000;i++){const v=22+rr()*26;x.fillStyle=`rgba(${v+6},${v+6},${v+10},${.25+rr()*.4})`;x.fillRect(rr()*512,rr()*1024,1+rr()*2,1+rr()*2)}
 for(let i=0;i<26;i++){const px=rr()*512,py=rr()*1024,w=40+rr()*160,h=40+rr()*200;x.fillStyle=`rgba(${rr()<.5?10:70},${rr()<.5?12:72},${rr()<.5?14:78},${.06+rr()*.1})`;x.fillRect(px,py,w,h)}
 // tyre lanes
 for(const lx of[64,192,320,448]){for(const o of[-28,28]){const gr=x.createLinearGradient(lx+o-14,0,lx+o+14,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.28)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(lx+o-14,0,28,1024)}}
 // cracks
 x.strokeStyle='rgba(8,8,10,.55)';x.lineWidth=1;for(let i=0;i<30;i++){let px=rr()*512,py=rr()*1024;x.beginPath();x.moveTo(px,py);for(let k=0;k<8;k++){px+=(rr()-.5)*30;py+=rr()*26;x.lineTo(px,py)}x.stroke()}
 // markings
 const mk=(xx,w,col,dash)=>{x.fillStyle=col;if(!dash)x.fillRect(xx-w/2,0,w,1024);else{for(const y0 of[0,512])x.fillRect(xx-w/2,y0,w,256)}};
 mk(20,10,'rgba(235,235,230,.92)');mk(492,10,'rgba(235,235,230,.92)');mk(128,8,'rgba(235,235,230,.9)',true);mk(256,8,'rgba(235,235,230,.9)',true);mk(384,8,'rgba(235,235,230,.9)',true);
 // wear on markings
 for(let i=0;i<2600;i++){x.fillStyle=`rgba(40,42,46,${.2+rr()*.5})`;const px=[20,128,256,384,492][(rr()*5)|0];x.fillRect(px-6+rr()*12,rr()*1024,1+rr()*3,1+rr()*4)}
 // patched asphalt strips
 x.fillStyle='rgba(12,13,15,.35)';x.fillRect(150,300,70,170);x.fillRect(330,700,90,120);
 return TXC.asp=R.tex(c)}
function texHazard(R){if(TXC.haz)return TXC.haz;const[c,x]=cnv(256,64);x.fillStyle='#e8b800';x.fillRect(0,0,256,64);x.fillStyle='#0c0c0e';for(let i=-2;i<10;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32+16,0);x.lineTo(i*32+16-32,64);x.lineTo(i*32-32,64);x.closePath();x.fill()}
 const rr=mulberry(5);for(let i=0;i<500;i++){x.fillStyle=`rgba(0,0,0,${rr()*.2})`;x.fillRect(rr()*256,rr()*64,2,2)}return TXC.haz=R.tex(c)}
function texConcrete(R){if(TXC.con)return TXC.con;const[c,x]=cnv(256,128);const rr=mulberry(9);x.fillStyle='#7b7f86';x.fillRect(0,0,256,128);for(let i=0;i<4000;i++){const v=90+rr()*70;x.fillStyle=`rgba(${v},${v},${v+4},.35)`;x.fillRect(rr()*256,rr()*128,2,2)}
 x.fillStyle='rgba(20,20,20,.25)';x.fillRect(0,0,3,128);x.fillRect(0,60,256,2);return TXC.con=R.tex(c)}
function texChevron(R){if(TXC.chev)return TXC.chev;const[c,x]=cnv(256,128);x.fillStyle='#0b0b0d';x.fillRect(0,0,256,128);x.strokeStyle='#f2b800';x.lineWidth=18;x.lineCap='butt';for(const o of[-24,40]){x.beginPath();x.moveTo(60+o,14);x.lineTo(108+o,64);x.lineTo(60+o,114);x.stroke();x.beginPath();x.moveTo(150+o,14);x.lineTo(198+o,64);x.lineTo(150+o,114);x.stroke()}x.strokeStyle='#f2b800';x.lineWidth=6;x.strokeRect(3,3,250,122);return TXC.chev=R.tex(c)}
function texNoise(R,base='#6b7a52',amp=26,size=256,seed=3){const k='n'+base+seed;if(TXC[k])return TXC[k];const[c,x]=cnv(size,size);const rr=mulberry(seed);x.fillStyle=base;x.fillRect(0,0,size,size);for(let i=0;i<size*size/3;i++){const v=(rr()-.5)*amp;x.fillStyle=v>0?`rgba(255,255,255,${v/255*.9})`:`rgba(0,0,0,${-v/255*.9})`;x.fillRect(rr()*size,rr()*size,2,2)}
 for(let i=0;i<40;i++){x.fillStyle=`rgba(0,0,0,${rr()*.08})`;x.beginPath();x.arc(rr()*size,rr()*size,10+rr()*40,0,TAU);x.fill()}return TXC[k]=R.tex(c)}
function texWindows(R,seed=1,warm=1){const k='w'+seed;if(TXC[k])return TXC[k];const[c,x]=cnv(256,512);const rr=mulberry(seed);x.fillStyle='#10141c';x.fillRect(0,0,256,512);
 for(let y=6;y<510;y+=14)for(let xx=6;xx<250;xx+=12){const on=rr();if(on<.58){const t=rr();x.fillStyle=t<.6?`rgba(255,${190+rr()*50|0},${110+rr()*60|0},${.7+rr()*.3})`:t<.85?`rgba(190,225,255,${.7+rr()*.3})`:`rgba(255,255,255,.95)`;x.fillRect(xx,y,7,8)}else{x.fillStyle='rgba(30,38,52,.9)';x.fillRect(xx,y,7,8)}}return TXC[k]=R.tex(c)}
function texGlow(R){if(TXC.glow)return TXC.glow;const[c,x]=cnv(128,128);const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(.6,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return TXC.glow=R.tex(c,{clamp:true,linear:true})}
function texPlate(R,txt){const k='p'+txt;if(TXC[k])return TXC[k];const[c,x]=cnv(256,64);x.fillStyle='#e9ecef';x.fillRect(0,0,256,64);x.strokeStyle='#14171c';x.lineWidth=4;x.strokeRect(3,3,250,58);x.fillStyle='#16191f';x.font='bold 34px "Rajdhani","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,34);return TXC[k]=R.tex(c)}
function texCarbon(R){if(TXC.carb)return TXC.carb;const[c,x]=cnv(64,64);x.fillStyle='#0b0c0e';x.fillRect(0,0,64,64);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#202228':'#15171b';x.fillRect(i*8,j*8,8,8);x.fillStyle='rgba(255,255,255,.06)';x.fillRect(i*8,j*8+(i+j)%2*4,8,2)}return TXC.carb=R.tex(c)}
function texSand(R){return texNoise(R,'#a89472',30,256,21)}

/* ---------- livery ---------- */
function paintBody(spec,size=512){const[c,x]=cnv(size,size);const k=size/512;x.scale(k,k);
 const col=spec.color||'#101216',c2=spec.color2||'#ff2d34';
 if(spec.finish==='carbon'){const p=x.createPattern(texCarbonCanvas(),'repeat');x.fillStyle=p;x.fillRect(0,0,512,512)}
 else{x.fillStyle=col;x.fillRect(0,0,512,512)}
 const L=spec.livery||'none';x.fillStyle=c2;
 const topStripe=(w,off)=>{const cx=128+off;x.fillRect((cx-w/2)/1*1,0,w,512)};
 if(L==='stripe2'){topStripe(14,-16);topStripe(14,16)}
 else if(L==='stripe1'){topStripe(46,0);x.fillStyle='#fff';topStripe(5,-30);topStripe(5,30)}
 else if(L==='split'){x.beginPath();x.moveTo(0,0);x.lineTo(512,0);x.lineTo(512,330);x.lineTo(0,120);x.closePath();x.globalAlpha=.0;x.fill();x.globalAlpha=1;x.beginPath();x.moveTo(0,512);x.lineTo(512,512);x.lineTo(512,300);x.lineTo(0,430);x.closePath();x.fill()}
 else if(L==='chevron'){for(let i=0;i<5;i++){x.globalAlpha=1-i*.17;for(const sx of[0,256]){x.beginPath();x.moveTo(sx-30,150+i*58);x.lineTo(sx+30,120+i*58);x.lineTo(sx+30,150+i*58);x.lineTo(sx-30,180+i*58);x.closePath();x.fill()}}x.globalAlpha=1;topStripe(10,0)}
 else if(L==='flames'){for(const sx of[0,256,512]){for(let i=0;i<7;i++){x.beginPath();x.moveTo(sx,380-i*14);x.quadraticCurveTo(sx+30+i*10,330-i*34,sx+70+i*8,170+i*12-i*7);x.quadraticCurveTo(sx+30,300-i*16,sx,230);x.closePath();x.globalAlpha=1-i*.1;x.fill()}}x.globalAlpha=1}
 else if(L==='hex'){for(let i=0;i<120;i++){const px=(i*77)%512,py=(i*131)%512,r=10+(i%5)*5;x.globalAlpha=.7;x.beginPath();for(let q=0;q<6;q++)x.lineTo(px+r*Math.cos(q/6*TAU),py+r*Math.sin(q/6*TAU));x.closePath();x.fill()}x.globalAlpha=1}
 if(spec.num!==undefined&&spec.num!==''&&spec.num!==null){for(const sx of[0,256,512]){x.fillStyle='#f4f4f0';x.beginPath();x.arc(sx,250,54,0,TAU);x.fill();x.fillStyle='#14161a';x.font='bold 64px "Rajdhani","Arial Black",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(spec.num),sx,254)}}
 if(spec.finish==='pearl'){const g=x.createLinearGradient(0,0,512,512);g.addColorStop(0,'rgba(255,255,255,.25)');g.addColorStop(.5,'rgba(120,200,255,.12)');g.addColorStop(1,'rgba(255,150,210,.25)');x.fillStyle=g;x.fillRect(0,0,512,512)}
 return c}
function texCarbonCanvas(){if(TXC.carbC)return TXC.carbC;const[c,x]=cnv(32,32);x.fillStyle='#0c0d10';x.fillRect(0,0,32,32);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#23252b':'#15171b';x.fillRect(i*8,j*8,8,8)}return TXC.carbC=c}

/* ---------- loft ---------- */
function smoothSample(us,vs,u){const n=us.length;if(u<=us[0])return vs[0];if(u>=us[n-1])return vs[n-1];let k=0;while(u>us[k+1])k++;const u0=us[k],u1=us[k+1],h=u1-u0,t=(u-u0)/h;
 const m0=k>0?(vs[k+1]-vs[k-1])/(us[k+1]-us[k-1]):(vs[1]-vs[0])/h,m1=k<n-2?(vs[k+2]-vs[k])/(us[k+2]-us[k]):(vs[n-1]-vs[n-2])/h;
 const t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*vs[k]+(t3-2*t2+t)*h*m0+(-2*t3+3*t2)*vs[k+1]+(t3-t2)*h*m1}
function loft(zs,hws,ybs,yts,n,ringN=26,capEnds=true){const g=G.mk(),S=zs.length;
 for(let k=0;k<S;k++)for(let j=0;j<=ringN;j++){const t=j/ringN*TAU,c=Math.cos(t),s=Math.sin(t);const sc=Math.sign(c)*Math.pow(Math.abs(c),2/n),ss=Math.sign(s)*Math.pow(Math.abs(s),2/n);
  G.v(g,hws[k]*sc,(ybs[k]+yts[k])/2+(yts[k]-ybs[k])/2*ss,zs[k],0,1,0,j/ringN,k/(S-1))}
 for(let k=0;k<S-1;k++)for(let j=0;j<ringN;j++){const a=k*(ringN+1)+j,b=a+ringN+1;g.i.push(a,a+1,b,a+1,b+1,b)}
 G.normals(g);
 const k0=(S>>1)*(ringN+1);const rad=[g.p[k0*3],g.p[k0*3+1]-(ybs[S>>1]+yts[S>>1])/2];if(g.n[k0*3]*rad[0]+g.n[k0*3+1]*rad[1]<0){for(let i=0;i<g.i.length;i+=3){const t=g.i[i+1];g.i[i+1]=g.i[i+2];g.i[i+2]=t}G.normals(g)}
 if(capEnds)for(const[k,sg]of[[0,-1],[S-1,1]]){const b=g.p.length/3;const yc=(ybs[k]+yts[k])/2;G.v(g,0,yc,zs[k],0,0,sg,.5,.5);for(let j=0;j<=ringN;j++){const o=(k*(ringN+1)+j)*3;G.v(g,g.p[o],g.p[o+1],g.p[o+2],0,0,sg,.5,.5)}for(let j=0;j<ringN;j++){if(sg>0)g.i.push(b,b+1+j+1,b+1+j);else g.i.push(b,b+1+j,b+1+j+1)}}

 G.normals(g);G.fixWind(g);G.normals(g);return g}

/* ---------- vehicle styles ---------- */
const STY={
 wedge:{L:4.65,W:2.0,H:1.13,u:[0,.03,.10,.25,.45,.62,.80,.93,1],hw:[.62,.9,1,1,.98,.96,.93,.84,.62],yb:[.36,.28,.25,.22,.2,.2,.2,.21,.24],yt:[.6,.84,.96,.98,.95,.84,.66,.54,.44],n:3.2,
  cab:{u:[.28,.37,.47,.57,.665],hw:[.58,.70,.72,.68,.56],yb:[.9,.9,.92,.9,.7],yt:[.97,1.1,1.13,1.07,.78]},wr:.35,ww:.3,wb:.29,hlY:.5,deck:.98},
 muscle:{L:4.95,W:1.96,H:1.32,u:[0,.04,.12,.3,.5,.7,.86,.96,1],hw:[.88,.97,1,1,1,1,.98,.94,.9],yb:[.34,.3,.28,.27,.27,.27,.28,.3,.32],yt:[.98,1.04,1.06,1.05,1.02,.98,.96,.92,.78],n:4,
  cab:{u:[.32,.4,.5,.6,.68],hw:[.82,.84,.84,.82,.78],yb:[1.02,1.02,1.02,1.02,.92],yt:[1.12,1.3,1.32,1.3,1.1]},wr:.36,ww:.3,wb:.3,hlY:.84,deck:1.04},
 hatch:{L:4.15,W:1.85,H:1.55,u:[0,.03,.12,.3,.5,.7,.86,.96,1],hw:[.9,.97,1,1,1,1,.98,.94,.9],yb:[.4,.36,.34,.33,.33,.33,.34,.36,.38],yt:[1.0,1.1,1.14,1.14,1.12,1.0,.94,.9,.78],n:3.6,
  cab:{u:[.14,.2,.4,.62,.7],hw:[.84,.88,.88,.86,.8],yb:[1.08,1.08,1.1,1.08,.95],yt:[1.2,1.5,1.55,1.5,1.12]},wr:.39,ww:.27,wb:.3,hlY:.88,deck:1.12},
 ev:{L:4.85,W:1.96,H:1.22,u:[0,.04,.12,.3,.5,.7,.86,.96,1],hw:[.7,.92,1,1,.99,.97,.93,.85,.66],yb:[.33,.27,.25,.24,.24,.24,.25,.27,.3],yt:[.76,.9,.98,1.0,.97,.88,.74,.6,.5],n:2.9,
  cab:{u:[.2,.3,.46,.62,.72],hw:[.74,.8,.8,.76,.66],yb:[.94,.94,.95,.94,.72],yt:[.98,1.12,1.22,1.1,.8]},wr:.36,ww:.28,wb:.3,hlY:.64,deck:.98},
 armor:{L:5.2,W:2.2,H:1.8,u:[0,.03,.1,.3,.5,.7,.88,.97,1],hw:[.9,.98,1,1,1,1,.99,.96,.92],yb:[.5,.46,.44,.44,.44,.44,.45,.47,.5],yt:[1.34,1.4,1.42,1.42,1.4,1.34,1.3,1.2,1.0],n:5,
  cab:{u:[.3,.36,.5,.68,.78],hw:[.84,.86,.86,.84,.8],yb:[1.36,1.36,1.38,1.36,1.2],yt:[1.5,1.78,1.8,1.76,1.42]},wr:.46,ww:.34,wb:.3,hlY:1.1,deck:1.4},
 van:{L:7.6,W:2.3,H:2.7,u:[0,.03,.1,.3,.5,.7,.9,.97,1],hw:[.9,.98,1,1,1,1,.99,.95,.88],yb:[.6,.55,.52,.5,.5,.5,.52,.55,.6],yt:[2.4,2.5,2.55,2.55,2.55,2.5,1.5,1.2,1.0],n:6,
  cab:{u:[.8,.86,.92,.97,1],hw:[.84,.86,.86,.84,.8],yb:[1.5,1.5,1.5,1.4,1.2],yt:[1.7,2.4,2.5,2.3,1.5]},wr:.5,ww:.36,wb:.28,hlY:1.0,deck:2.5}
};
const SPOKES={five:{n:5,w:.16},multi:{n:12,w:.045},turbine:{n:9,w:.09,tw:.5},disc:{n:0},mesh:{n:18,w:.03}};
const WCACHE={};
function wheelGeo(R,style,wr,ww,rimHex,lite){const key=[style,wr,ww,rimHex,lite].join('|');if(WCACHE[key])return WCACHE[key];
 const tire=G.cyl(wr,wr,ww,22,'x',0,0,0,lin('#0e0e10').concat(1));
 const sw=G.cyl(wr*.97,wr*.97,ww*1.02,22,'x',0,0,0,lin('#17171a').concat(1),false);
 const rc=lin(rimHex).concat(1);const parts=[];
 parts.push(G.cyl(wr*.66,wr*.66,ww*.5,20,'x',ww*.2,0,0,rc));
 if(!lite){const sp=SPOKES[style]||SPOKES.five;
  if(sp.n){for(let i=0;i<sp.n;i++){const a=i/sp.n*TAU;const b=G.box(.045,wr*.62,sp.w*wr*1.2,ww*.44,wr*.34,0,rc);G.xf(b,M4.compose(0,0,0,0,a,0,1));if(sp.tw){G.xf(b,M4.compose(0,0,0,0,0,0,1))}parts.push(b)}}
  else parts.push(G.cyl(wr*.62,wr*.62,.03,20,'x',ww*.46,0,0,lin('#aab0b8').concat(1)));
  parts.push(G.cyl(wr*.12,wr*.12,.06,10,'x',ww*.5,0,0,lin('#d8dce2').concat(1)));
  parts.push(G.cyl(wr*.56,wr*.56,.035,20,'x',-ww*.08,0,0,lin('#3a3b40').concat(1)));
  parts.push(G.box(.07,wr*.3,wr*.34,-ww*.08,wr*.5,0,lin('#d71c26').concat(1)))}
 const rim=G.merge(parts);const r={tire:R.geo(G.merge([tire,sw])),rim:R.geo(rim)};return WCACHE[key]=r}
function matLib(R){if(TXC.mats)return TXC.mats;return TXC.mats={
 glass:Mat({color:[.02,.03,.045,.8],mode:2,rough:.03,metal:.2,env:1.5,dbl:1,recv:0}),
 tire:Mat({color:[1,1,1,1],vcol:1,rough:.88,env:.35}),rim:Mat({color:[1,1,1,1],vcol:1,rough:.28,metal:.85,env:1.1}),
 chrome:Mat({color:[.5,.52,.56],rough:.2,metal:1,env:1.2}),dark:Mat({color:lin('#0b0c0f'),rough:.65,env:.3}),
 carbon:Mat({color:[1,1,1,1],map:texCarbon(R),uv:[3,3],rough:.35,metal:.25,cc:1,env:1}),
 flame:Mat({color:[.25,.55,1.6,1],mode:3,unlit:1,fog:1,recv:0}),
 glow:Mat({color:[1,1,1,1],map:texGlow(R),mode:3,unlit:1,fog:1,recv:0,dbl:1}),
 shadow:Mat({color:[0,0,0,.5],map:texGlow(R),mode:2,unlit:1,fog:0,recv:0,dbl:1})}}

/* ---------- car builder ---------- */
function buildCar(R,spec,o={}){const S=STY[spec.style||'wedge'];const L=spec.L||S.L,W=spec.W||S.W,H=spec.H||S.H;const ys=H/S.H;const lite=!!o.lite;const ML=matLib(R);
 const root=new Node();const tilt=new Node();root.add(tilt);const shell=new Node();tilt.add(shell);
 const N=lite?14:28,ringN=lite?16:28;const zs=[],hws=[],ybs=[],yts=[];for(let i=0;i<N;i++){const u=i/(N-1);zs.push((u-.5)*L);hws.push(smoothSample(S.u,S.hw,u)*W/2);ybs.push(smoothSample(S.u,S.yb,u)*ys);yts.push(Math.max(smoothSample(S.u,S.yt,u)*ys,smoothSample(S.u,S.yb,u)*ys+.06))}
 const bodyG=loft(zs,hws,ybs,yts,S.n,ringN);
 // body material
 const finish=spec.finish||'gloss';const fp={gloss:[.55,.28,1],matte:[.1,.82,0],satin:[.35,.5,.35],pearl:[.7,.22,1],carbon:[.25,.34,1]}[finish]||[.55,.28,1];
 const bodyTex=R.tex(paintBody(spec,lite?128:512));
 const bodyMat=Mat({color:[1,1,1,1],map:bodyTex,rough:fp[1],metal:fp[0]*.65,cc:fp[2],env:1.1,wet:0});
 const bodyGeo=R.geo(bodyG,true);const bodyOrig=bodyG.p.slice();
 const body=new Node(bodyGeo,bodyMat);body.cast=true;shell.add(body);
 // cabin glass
 const cu=S.cab.u,CN=lite?8:14,czs=[],chw=[],cyb=[],cyt=[];for(let i=0;i<CN;i++){const u=cu[0]+(cu[cu.length-1]-cu[0])*i/(CN-1);czs.push((u-.5)*L);chw.push(smoothSample(cu,S.cab.hw,u)*W/2);cyb.push(smoothSample(cu,S.cab.yb,u)*ys);cyt.push(smoothSample(cu,S.cab.yt,u)*ys)}
 const cabG=loft(czs,chw,cyb,cyt,2.6,lite?12:20);const glass=new Node(R.geo(cabG),ML.glass);glass.sortBias=-.01;shell.add(glass);
 // roof panel (paint) on top of the glass
 const roofG=loft(czs.slice(2,CN-2),chw.slice(2,CN-2).map(v=>v*.97),cyt.slice(2,CN-2).map(v=>v-.05),cyt.slice(2,CN-2).map(v=>v+.012),3,lite?10:16);const roof=new Node(R.geo(roofG),spec.finish==='carbon'?ML.carbon:bodyMat);shell.add(roof);
 // wheels
 const wr=spec.wr||S.wr,ww=S.ww;const wg=wheelGeo(R,spec.wheelStyle||'five',wr,ww,spec.rimColor||'#c9ced6',lite);
 const wheels=[];const zF=L*S.wb,zR=-L*S.wb*1.02;const wx=W/2-ww*.42;
 for(const[zz,front]of[[zF,true],[zR,false]])for(const side of[1,-1]){const piv=new Node();piv.p=[side*wx,wr,zz];tilt.add(piv);const m=new Node();piv.add(m);const t=new Node(wg.tire,ML.tire);t.cast=false;const rm=new Node(wg.rim,ML.rim);m.add(t);m.add(rm);if(side<0)m.r[1]=Math.PI;wheels.push({piv,m,front,side,wr})}
 // wheel arches shadow-ish dark discs not needed
 // lights
 const headMat=Mat({color:[3,3.3,4,1],unlit:1,fog:1,recv:0}),tailMat=Mat({color:[2.2,.08,.06,1],unlit:1,fog:1,recv:0}),sigMat=Mat({color:[2,1,0,1],unlit:1,recv:0});
 const hy=yts[N-3]-.08,hz=zs[N-2]-.02,hx=hws[N-3]*.62;
 for(const s of[1,-1]){const hl=new Node(R.geo(G.box(W*.2,.055*ys+.02,.12,0,0,0)),headMat);hl.p=[s*hx,hy,hz-.05];hl.r[1]=s*-.25;shell.add(hl);
  const drl=new Node(R.geo(G.box(W*.16,.018,.1)),headMat);drl.p=[s*hx*.9,hy-.06,hz-.06];shell.add(drl)}
 const tz=zs[1]-.03,ty=yts[3]-.1;
 for(const s of[1,-1]){const tl=new Node(R.geo(G.box(W*.3,.05*ys+.015,.07)),tailMat);tl.p=[s*hws[2]*.58,ty,tz];shell.add(tl);const tl2=new Node(R.geo(G.box(.05,.12*ys,.06)),tailMat);tl2.p=[s*hws[2]*.9,ty-.02,tz+.1];shell.add(tl2)}
 const bar=new Node(R.geo(G.box(W*.38,.028,.06)),tailMat);bar.p=[0,ty,tz-.01];shell.add(bar);
 // plate
 const pl=new Node(R.geo(G.box(.5,.12,.03)),Mat({color:[1,1,1,1],map:texPlate(R,spec.plate||'BLOODY RACE'),rough:.5}));pl.p=[0,ybs[1]+.2*ys+.06,zs[0]-.02];shell.add(pl);
 // exhausts + flames
 const flames=[];const exN=spec.style==='ev'?0:(spec.style==='wedge'?2:2);
 for(let i=0;i<exN;i++){const sx=(i?1:-1)*(spec.style==='wedge'?.3:.55)*W/2*(spec.style==='wedge'?1:.9);const ex=new Node(R.geo(G.cyl(.065,.07,.2,12,'z')),ML.chrome);ex.p=[sx,ybs[1]+.1,zs[0]+.03];shell.add(ex);
  const fl=new Node(R.geo(G.cyl(0,.12,1.6,10,'z',0,0,-.8,null,false)),ML.flame);fl.p=[sx,ybs[1]+.1,zs[0]-.06];fl.vis=false;shell.add(fl);flames.push(fl)}
 // wing
 let wing=null;const wt=spec.wing||'none';if(wt!=='none'&&!lite){wing=new Node();shell.add(wing);const wm=spec.finish==='carbon'||wt==='gt'?ML.carbon:bodyMat;const wy=yts[3]+(wt==='duck'?.02:.26*ys+.08),wz=zs[2]-.02;
  const blade=new Node(R.geo(G.box(W*(wt==='duck'?.7:.92),.035,wt==='big'?.42:.3)),wm);blade.p=[0,wy,wz];blade.cast=true;wing.add(blade);
  if(wt!=='duck'){for(const s of[1,-1]){const up=new Node(R.geo(G.box(.04,.3*ys+.02,.14)),ML.dark);up.p=[s*W*.18,wy-.16*ys,wz];wing.add(up);const ep=new Node(R.geo(G.box(.025,.16,wt==='big'?.5:.34)),wm);ep.p=[s*W*.46,wy,wz];wing.add(ep)}}
  if(wt==='big'){const b2=new Node(R.geo(G.box(W*.9,.03,.26)),wm);b2.p=[0,wy+.12,wz+.18];wing.add(b2)}}
 // splitter + diffuser
 if(!lite){const sp=new Node(R.geo(G.box(W*.96,.035,.5)),ML.carbon);sp.p=[0,ybs[N-2]-.01,zs[N-1]-.05];shell.add(sp);const df=new Node(R.geo(G.box(W*.7,.18,.4)),ML.dark);df.p=[0,ybs[1]+.02,zs[0]+.02];shell.add(df)}
 // mirrors
 if(!lite)for(const s of[1,-1]){const mi=new Node(R.geo(G.box(.16,.1,.1)),bodyMat);mi.p=[s*(chw[CN>>1]+.14),cyb[CN>>1]+.04,czs[(CN*.75)|0]];shell.add(mi)}
 // interior
 const inter=new Node();shell.add(inter);const dashZ=czs[CN-1]-.1,dashY=cyb[CN-1]+.02;
 inter.add(Object.assign(new Node(R.geo(G.box(chw[CN>>1]*1.6,.18,.34)),ML.dark),{p:[0,dashY,dashZ-.05]}));
 let steer=null,drv=null;
 if(!lite){for(const s of[1,-1])inter.add(Object.assign(new Node(R.geo(G.box(.42,.1,.5)),ML.dark),{p:[s*.36,cyb[CN>>1]-.02,czs[CN>>1]-.2]}));
  const sw=new Node(R.geo(G.torus(.16,.014,18,6)),ML.dark);sw.p=[.36,dashY+.12,dashZ-.28];sw.r[0]=-.9;inter.add(sw);steer=sw;
  const dv=new Node();dv.p=[.36,cyb[CN>>1]-.2,czs[CN>>1]-.22];dv.add(Object.assign(new Node(R.geo(G.sphere(.12,10,8)),Mat({color:lin(spec.helmet||'#d9dde3'),rough:.3,metal:.1,cc:.5})),{p:[0,.38,.02]}));dv.add(Object.assign(new Node(R.geo(G.box(.3,.38,.2)),Mat({color:lin('#15181d'),rough:.8})),{p:[0,.12,-.04]}));inter.add(dv);drv=dv}
 // underglow / pools
 const glowMat=Mat({color:lin(spec.glow||'#2a6bff').map(v=>v*3).concat(0),map:texGlow(R),mode:3,unlit:1,fog:1,recv:0,dbl:1});glowMat.color[3]=.0;
 const ug=new Node(R.geo(G.plane(W*1.7,L*1.4)),glowMat);ug.p=[0,.045,0];root.add(ug);
 const tailPoolMat=Mat({color:[1.6,.08,.06,.0],map:texGlow(R),mode:3,unlit:1,fog:1,recv:0,dbl:1});const tp=new Node(R.geo(G.plane(W*2.4,4.6)),tailPoolMat);tp.p=[0,.05,zs[0]-2.0];root.add(tp);
 const headPoolMat=Mat({color:[1.6,1.6,1.4,.0],map:texGlow(R),mode:3,unlit:1,fog:1,recv:0,dbl:1});const hp=new Node(R.geo(G.plane(W*2.2,14)),headPoolMat);hp.p=[0,.05,zs[N-1]+7.5];root.add(hp);
 const shGeo=new Node(R.geo(G.plane(W*1.5,L*1.25)),ML.shadow);shGeo.p=[0,.03,0];if(!o.noBlob)root.add(shGeo);
 // police light bar
 let bars=null;if(spec.bar){const bb=new Node();bb.p=[0,cyt[CN>>1]+.04,czs[CN>>1]];shell.add(bb);const rm=Mat({color:[0,0,0,1],unlit:1,recv:0}),bm=Mat({color:[0,0,0,1],unlit:1,recv:0});const a=new Node(R.geo(G.box(.5,.07,.16)),rm);a.p=[.28,0,0];const b=new Node(R.geo(G.box(.5,.07,.16)),bm);b.p=[-.28,0,0];bb.add(a);bb.add(b);bars={rm,bm}}
 root.cast=false;const V={root,tilt,shell,body,bodyMat,bodyGeo,bodyG,bodyOrig,glass,roof,wheels,flames,tailMat,headMat,wing,steer,drv,glowMat,tailPoolMat,headPoolMat,bars,L,W,H,wr,S,ys,zs,hws,yts,ybs,inter,
  dent(lx,ly,lz,amt,rad=1.3){const p=bodyG.p;const cy=(ybs[N>>1]+yts[N>>1])/2;for(let i=0;i<p.length;i+=3){const dx=p[i]-lx,dy=p[i+1]-ly,dz=p[i+2]-lz;const d=Math.hypot(dx,dy,dz);if(d<rad){const f=Math.pow(1-d/rad,1.6)*amt;let ix=-p[i],iy=cy-p[i+1],iz=0;const l=Math.hypot(ix,iy,iz)||1;p[i]+=ix/l*f+(Math.random()-.5)*f*.18;p[i+1]+=iy/l*f*.5+(Math.random()-.5)*f*.18;p[i+2]+=(Math.random()-.5)*f*.2+(lz>0?-1:1)*f*.15}}
   G.normals(bodyG);bodyGeo.upload(bodyG)},
  resetDent(){bodyG.p.splice(0,bodyG.p.length,...bodyOrig);G.normals(bodyG);bodyGeo.upload(bodyG)},
  setCockpit(on){bodyMat.dbl=on?1:0;body.cast=!on;if(wing)wing.vis=!on;V.cockpit=on}};
 return V}

/* ---------- helicopter ---------- */
function buildHeli(R){const root=new Node();const ML=matLib(R);const bm=Mat({color:lin('#14181f'),rough:.4,metal:.5,cc:1});
 const body=new Node(R.geo(G.scale(G.sphere(1,14,10),1.1,.95,2.1)),bm);root.add(body);
 const boom=new Node(R.geo(G.box(.3,.34,4.8)),bm);boom.p=[0,.2,-4.2];root.add(boom);
 const fin=new Node(R.geo(G.box(.08,1.2,.9)),bm);fin.p=[0,.9,-6.4];root.add(fin);
 const cock=new Node(R.geo(G.scale(G.sphere(1,12,8),.9,.7,1.4)),ML.glass);cock.p=[0,.35,1.0];root.add(cock);
 const mast=new Node(R.geo(G.cyl(.08,.08,.5,8)),ML.dark);mast.p=[0,1.15,0];root.add(mast);
 const rotor=new Node();rotor.p=[0,1.42,0];root.add(rotor);for(let i=0;i<2;i++){const b=new Node(R.geo(G.box(9.2,.04,.28)),ML.dark);b.r[1]=i*Math.PI/2;rotor.add(b)}
 const disc=new Node(R.geo(G.cyl(4.6,4.6,.01,28,'y',0,0,0,null,true)),Mat({color:[.7,.75,.8,.09],mode:2,unlit:1,recv:0,dbl:1}));disc.p=[0,1.42,0];root.add(disc);
 const tr=new Node();tr.p=[.28,.55,-6.3];root.add(tr);const trb=new Node(R.geo(G.box(1.2,.05,.1)),ML.dark);tr.add(trb);
 const beamMat=Mat({color:[.3,.29,.24,.1],mode:3,unlit:1,recv:0,dbl:1,fog:1});const beam=new Node(R.geo(G.cyl(.01,.12,1,18,'y',0,-.5,0,null,false)),beamMat);
 const nav=new Node(R.geo(G.sphere(.12,6,4)),Mat({color:[4,.2,.2,1],unlit:1,recv:0}));nav.p=[0,-.8,-1.3];root.add(nav);
 return{root,rotor,tr,beam,beamMat,nav}}

