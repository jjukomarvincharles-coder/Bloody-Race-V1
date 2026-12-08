'use strict';
/* ===== BLOODY RACE · mini WebGL2 engine (no external libraries) ===== */
'use strict';
const TAU=Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const rnd=(a=0,b=1)=>a+Math.random()*(b-a);
const angDiff=(a,b)=>{let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function lin(h){if(Array.isArray(h))return h;h=h.replace('#','');const f=i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2);return[f(0),f(2),f(4)]}

/* ---------- mat4 (column major) ---------- */
const M4={
 ident(o){o=o||new Float32Array(16);o.fill(0);o[0]=o[5]=o[10]=o[15]=1;return o},
 mul(a,b,o){o=o||new Float32Array(16);for(let c=0;c<4;c++){const b0=b[c*4],b1=b[c*4+1],b2=b[c*4+2],b3=b[c*4+3];for(let r=0;r<4;r++)o[c*4+r]=a[r]*b0+a[4+r]*b1+a[8+r]*b2+a[12+r]*b3}return o},
 persp(fy,asp,n,f,o){o=o||new Float32Array(16);o.fill(0);const t=1/Math.tan(fy/2);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o},
 ortho(l,r,b,t,n,f,o){o=o||new Float32Array(16);o.fill(0);o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);o[15]=1;return o},
 lookAt(e,c,u,o){o=o||new Float32Array(16);let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2];let l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;
  let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=Math.hypot(xx,xy,xz)||1;xx/=l;xy/=l;xz/=l;
  const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
  o[0]=xx;o[1]=yx;o[2]=zx;o[3]=0;o[4]=xy;o[5]=yy;o[6]=zy;o[7]=0;o[8]=xz;o[9]=yz;o[10]=zz;o[11]=0;
  o[12]=-(xx*e[0]+xy*e[1]+xz*e[2]);o[13]=-(yx*e[0]+yy*e[1]+yz*e[2]);o[14]=-(zx*e[0]+zy*e[1]+zz*e[2]);o[15]=1;return o},
 // T * Ry(yaw) * Rx(pitch) * Rz(roll) * S
 compose(px,py,pz,ry,rx,rz,s,o){o=o||new Float32Array(16);const cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
  o[0]=(cy*cz+sy*sx*sz)*s;o[1]=cx*sz*s;o[2]=(-sy*cz+cy*sx*sz)*s;o[3]=0;
  o[4]=(-cy*sz+sy*sx*cz)*s;o[5]=cx*cz*s;o[6]=(sy*sz+cy*sx*cz)*s;o[7]=0;
  o[8]=sy*cx*s;o[9]=-sx*s;o[10]=cy*cx*s;o[11]=0;o[12]=px;o[13]=py;o[14]=pz;o[15]=1;return o}
};

/* ---------- procedural geometry ---------- */
const G={
 mk(){return{p:[],n:[],u:[],c:[],i:[]}},
 v(g,x,y,z,nx,ny,nz,u,v,c){g.p.push(x,y,z);g.n.push(nx,ny,nz);g.u.push(u,v);c=c||[1,1,1,1];g.c.push(c[0],c[1],c[2],c[3]===undefined?1:c[3]);return g.p.length/3-1},
 box(w,h,d,ox=0,oy=0,oz=0,col){const g=G.mk(),x=w/2,y=h/2,z=d/2;
  const F=[[[1,0,0],[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z]],[[-1,0,0],[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]],[[0,1,0],[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]],[[0,-1,0],[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z]],[[0,0,1],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],[[0,0,-1],[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]]];
  for(const f of F){const n=f[0],b=g.p.length/3;const uv=[[0,0],[1,0],[1,1],[0,1]];for(let k=0;k<4;k++){const q=f[k+1];G.v(g,q[0]+ox,q[1]+oy,q[2]+oz,n[0],n[1],n[2],uv[k][0],uv[k][1],col)}g.i.push(b,b+1,b+2,b,b+2,b+3)}return g},
 // cylinder along axis ('x','y','z'), radii rb(at -h/2) rt(at +h/2)
 cyl(rt,rb,h,seg,axis='y',ox=0,oy=0,oz=0,col,caps=true){const g=G.mk();
  const map=(a,b,c)=>axis==='y'?[a,b,c]:axis==='x'?[b,a,-c]:[c,-a?-a:a,b];
  const P=(r,ang,y)=>{const x=Math.cos(ang)*r,z=Math.sin(ang)*r;return axis==='y'?[x,y,z]:axis==='x'?[y,x,z]:[x,z,y]};
  const N=(ang,sl)=>{const x=Math.cos(ang),z=Math.sin(ang);return axis==='y'?[x,sl,z]:axis==='x'?[sl,x,z]:[x,z,sl]};
  const sl=(rb-rt)/h;
  for(let i=0;i<=seg;i++){const a=i/seg*TAU,t=i/seg;const n0=N(a,sl),p0=P(rb,a,-h/2),p1=P(rt,a,h/2);
   G.v(g,p0[0]+ox,p0[1]+oy,p0[2]+oz,n0[0],n0[1],n0[2],t,0,col);G.v(g,p1[0]+ox,p1[1]+oy,p1[2]+oz,n0[0],n0[1],n0[2],t,1,col)}
  for(let i=0;i<seg;i++){const a=i*2;g.i.push(a,a+2,a+1,a+1,a+2,a+3)}
  if(caps){for(const[s,r] of[[-1,rb],[1,rt]]){const c0=g.p.length/3;const n=axis==='y'?[0,s,0]:axis==='x'?[s,0,0]:[0,0,s];const pc=P(0,0,s*h/2);G.v(g,pc[0]+ox,pc[1]+oy,pc[2]+oz,n[0],n[1],n[2],.5,.5,col);
   for(let i=0;i<=seg;i++){const a=i/seg*TAU,p=P(r,a,s*h/2);G.v(g,p[0]+ox,p[1]+oy,p[2]+oz,n[0],n[1],n[2],.5+Math.cos(a)*.5,.5+Math.sin(a)*.5,col)}
   for(let i=0;i<seg;i++){if(s>0)g.i.push(c0,c0+1+i,c0+2+i);else g.i.push(c0,c0+2+i,c0+1+i)}}}
  return g},
 sphere(r,ws=12,hs=8,ox=0,oy=0,oz=0,col){const g=G.mk();for(let j=0;j<=hs;j++){const th=j/hs*Math.PI;for(let i=0;i<=ws;i++){const ph=i/ws*TAU;const x=Math.sin(th)*Math.cos(ph),y=Math.cos(th),z=Math.sin(th)*Math.sin(ph);G.v(g,x*r+ox,y*r+oy,z*r+oz,x,y,z,i/ws,j/hs,col)}}
  for(let j=0;j<hs;j++)for(let i=0;i<ws;i++){const a=j*(ws+1)+i,b=a+ws+1;g.i.push(a,a+1,b,a+1,b+1,b)}return g},
 plane(w,d,ox=0,oy=0,oz=0,col){const g=G.mk(),x=w/2,z=d/2;G.v(g,-x+ox,oy,-z+oz,0,1,0,0,0,col);G.v(g,x+ox,oy,-z+oz,0,1,0,1,0,col);G.v(g,x+ox,oy,z+oz,0,1,0,1,1,col);G.v(g,-x+ox,oy,z+oz,0,1,0,0,1,col);g.i.push(0,2,1,0,3,2);return g},
 quadXY(w,h,ox=0,oy=0,oz=0,col){const g=G.mk(),x=w/2,y=h/2;G.v(g,-x+ox,-y+oy,oz,0,0,1,0,0,col);G.v(g,x+ox,-y+oy,oz,0,0,1,1,0,col);G.v(g,x+ox,y+oy,oz,0,0,1,1,1,col);G.v(g,-x+ox,y+oy,oz,0,0,1,0,1,col);g.i.push(0,1,2,0,2,3);return g},
 merge(list){const g=G.mk();for(const s of list){const b=g.p.length/3;for(let k=0;k<s.p.length;k++)g.p.push(s.p[k]);for(let k=0;k<s.n.length;k++)g.n.push(s.n[k]);for(let k=0;k<s.u.length;k++)g.u.push(s.u[k]);for(let k=0;k<s.c.length;k++)g.c.push(s.c[k]);for(let k=0;k<s.i.length;k++)g.i.push(s.i[k]+b)}return g},
 xf(g,m){const p=g.p,n=g.n;for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2];p[i]=m[0]*x+m[4]*y+m[8]*z+m[12];p[i+1]=m[1]*x+m[5]*y+m[9]*z+m[13];p[i+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
  const a=n[i],b=n[i+1],c=n[i+2];n[i]=m[0]*a+m[4]*b+m[8]*c;n[i+1]=m[1]*a+m[5]*b+m[9]*c;n[i+2]=m[2]*a+m[6]*b+m[10]*c}return g},
 tint(g,c){for(let i=0;i<g.c.length;i+=4){g.c[i]=c[0];g.c[i+1]=c[1];g.c[i+2]=c[2];if(c[3]!==undefined)g.c[i+3]=c[3]}return g},
 normals(g){const p=g.p,n=new Array(p.length).fill(0);for(let i=0;i<g.i.length;i+=3){const a=g.i[i]*3,b=g.i[i+1]*3,c=g.i[i+2]*3;const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const k of[a,b,c]){n[k]+=nx;n[k+1]+=ny;n[k+2]+=nz}}
  for(let i=0;i<n.length;i+=3){const l=Math.hypot(n[i],n[i+1],n[i+2])||1;g.n[i]=n[i]/l;g.n[i+1]=n[i+1]/l;g.n[i+2]=n[i+2]/l}return g}
};

/* ---------- shaders ---------- */
const SKYFN=`
uniform vec3 uSunDir,uTop,uMid,uHor,uSunCol2,uGround,uCloudLit,uCloudDark;
uniform float uNight,uCloudAmt,uTimeS;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.3);a*=.5;}return s;}
vec3 skyColor(vec3 d,bool clouds){
 float h=d.y;
 vec3 col=mix(uHor,uMid,pow(clamp(h*2.4,0.,1.),.5));
 col=mix(col,uTop,pow(clamp(h*1.5,0.,1.),1.1));
 if(h<0.) col=mix(uHor,uGround,clamp(-h*5.,0.,1.));
 float sd=max(dot(d,uSunDir),0.);
 vec3 glow=uSunCol2*(pow(sd,1400.)*14.+pow(sd,80.)*.9+pow(sd,7.)*.38);
 col+=glow*(h>-.05?1.:.25);
 if(uNight>0.01){vec2 sp=d.xz/(abs(h)+.35)*90.;float st=step(.9972,h21(floor(sp)))*smoothstep(.02,.3,h);col+=vec3(.8,.85,1.)*st*uNight*1.2;}
 if(clouds&&h>0.){
  vec2 p=d.xz/(h+.16)*1.25+vec2(uTimeS*.003,0.);
  float n=fbm(p*1.15);float l=fbm(p*1.15+uSunDir.xz*.09/(abs(uSunDir.y)+.25));
  float cov=smoothstep(.5-uCloudAmt*.25,.82-uCloudAmt*.2,n);
  float edge=clamp((n-l)*5.+.5,0.,1.);
  float horizonLight=pow(1.-clamp(h*1.3,0.,1.),2.);
  vec3 cc=mix(uCloudDark,uCloudLit,clamp(edge*.75+horizonLight*.55+pow(sd,2.)*.4,0.,1.));
  cc=mix(cc,uHor*1.6,horizonLight*.25);
  col=mix(col,cc,cov*smoothstep(0.,.07,h)*(1.-.15*(1.-edge)));
 }
 return col;}
`;
const SRC={
 mainVS:`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec2 aUv;layout(location=3) in vec4 aCol;
layout(location=4) in vec4 iA;layout(location=5) in vec4 iB;layout(location=6) in vec4 iC;layout(location=7) in vec4 iD;
uniform mat4 uVP,uModel,uLightVP;uniform float uInst;
out vec3 vP;out vec3 vN;out vec2 vUv;out vec4 vCol;out vec4 vSh;
void main(){mat4 m=uModel;if(uInst>.5)m=mat4(iA,iB,iC,iD);
 vec4 wp=m*vec4(aPos,1.);vP=wp.xyz;vN=mat3(m)*aNor;vUv=aUv;vCol=aCol;
 vSh=uLightVP*vec4(wp.xyz+normalize(vN)*.08,1.);gl_Position=uVP*wp;}`,
 mainFS:`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vP;in vec3 vN;in vec2 vUv;in vec4 vCol;in vec4 vSh;out vec4 oC;
uniform vec3 uCam,uSunDir,uSunCol,uHemiTop,uHemiBot,uFogCol,uFogSun;
uniform float uFogDens,uWet,uTime,uShadowOn,uShadowTexel;
uniform sampler2D uSky;uniform sampler2DShadow uShadow;uniform sampler2D uMap;
uniform vec4 uColor;uniform vec3 uEmis;uniform vec2 uUvScale;
uniform float uRough,uMetal,uEnv,uCC,uVcol,uUnlit,uHasMap,uDouble,uMode,uWetAware,uFogOn,uSpec,uWater,uRecv,uEmisK;
vec3 envS(vec3 d,float r){float u=atan(d.x,d.z)/6.2831853+.5;float v=acos(clamp(d.y,-1.,1.))/3.14159265;return textureLod(uSky,vec2(u,v),r*7.).rgb;}
float shadowAt(){vec3 pc=vSh.xyz/vSh.w*.5+.5;if(pc.x<0.||pc.x>1.||pc.y<0.||pc.y>1.||pc.z>1.)return 1.;
 float s=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=texture(uShadow,vec3(pc.xy+vec2(x,y)*uShadowTexel,pc.z-.0012));s/=9.;
 float e=min(min(pc.x,1.-pc.x),min(pc.y,1.-pc.y));return mix(1.,s,smoothstep(0.,.1,e));}
void main(){
 vec3 N=normalize(vN);if(uDouble>.5&&!gl_FrontFacing)N=-N;
 vec3 Vv=uCam-vP;float dist=length(Vv);vec3 V=Vv/dist;
 vec4 base=uColor;if(uHasMap>.5)base*=texture(uMap,vUv*uUvScale);if(uVcol>.5)base*=vCol;
 if(uMode>.5&&uMode<1.5&&base.a<.5)discard;
 float rough=uRough,metal=uMetal;vec3 col;
 if(uWater>.5){vec2 q=vP.xz*.08;float t=uTime*.6;vec3 wn=vec3(sin(q.x*3.1+t)*.5+sin(q.y*2.3-t*1.3)*.5+sin((q.x+q.y)*5.7+t*2.)*.25,0.,cos(q.y*2.9+t*.8)*.5+cos((q.x-q.y)*4.3-t*1.6)*.4);N=normalize(N+wn*.045*(1.-exp(-dist*.004))+wn*.02);}
 if(uWetAware>.5){rough=mix(rough,rough*.45,uWet);base.rgb*=mix(1.,.78,uWet);}
 float ndl=max(dot(N,uSunDir),0.);float sh=1.;if(uShadowOn>.5&&uRecv>.5&&ndl>0.)sh=shadowAt();
 float ndv=max(dot(N,V),0.);
 if(uUnlit>.5){col=base.rgb;}
 else{
  vec3 hemi=mix(uHemiBot,uHemiTop,N.y*.5+.5);
  vec3 diff=base.rgb*(1.-metal)*(uSunCol*ndl*sh+hemi);
  vec3 R=reflect(-V,N);vec3 F0=mix(vec3(.04),base.rgb,metal);
  vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-ndv,5.);
  vec3 env=envS(R,rough)*uEnv;if(R.y<0.&&uWater<.5)env*=mix(.35,1.,clamp(1.+R.y*3.,0.,1.));
  vec3 spec=env*F*mix(.35+.65*sh,1.,.5);
  vec3 H=normalize(uSunDir+V);float shin=mix(1800.,10.,rough);float D=pow(max(dot(N,H),0.),shin)*(shin+2.)/22.;
  spec+=uSunCol*D*ndl*sh*F*.5*uSpec;
  if(uCC>0.){float Fc=.04+.96*pow(1.-ndv,5.);spec=spec*(1.-uCC*Fc)+envS(R,.03)*uEnv*Fc*uCC;}
  col=diff+spec;
 }
 col+=uEmis*uEmisK;
 vec3 vd=-V;float sa=pow(max(dot(vd,uSunDir),0.),5.);vec3 fc=mix(uFogCol,uFogSun,sa);
 if(uFogOn>.5){float f=1.-exp(-dist*uFogDens);if(uMode>2.5)col*=(1.-f);else col=mix(col,fc,f);}
 oC=vec4(col,(uMode>1.5&&uMode<2.5)?base.a:1.);
 if(uMode>2.5)oC=vec4(col*base.a,1.);
}`,
 depthVS:`#version 300 es
layout(location=0) in vec3 aPos;layout(location=4) in vec4 iA;layout(location=5) in vec4 iB;layout(location=6) in vec4 iC;layout(location=7) in vec4 iD;
uniform mat4 uLightVP,uModel;uniform float uInst;
void main(){mat4 m=uModel;if(uInst>.5)m=mat4(iA,iB,iC,iD);gl_Position=uLightVP*m*vec4(aPos,1.);}`,
 depthFS:`#version 300 es
precision mediump float;void main(){}`,
 skyVS:`#version 300 es
out vec2 vN;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vN=p*2.-1.;gl_Position=vec4(vN,.9999,1.);}`,
 skyFS:`#version 300 es
precision highp float;in vec2 vN;out vec4 oC;
uniform vec3 uR,uU,uF;uniform float uTH,uAsp;
${SKYFN}
void main(){vec3 d=normalize(uF+uR*vN.x*uTH*uAsp+uU*vN.y*uTH);oC=vec4(skyColor(d,true),1.);}`,
 bakeFS:`#version 300 es
precision highp float;in vec2 vN;out vec4 oC;
${SKYFN}
void main(){float u=vN.x*.5+.5,v=1.-(vN.y*.5+.5);float lon=(u-.5)*6.2831853,th=v*3.14159265;vec3 d=vec3(sin(th)*sin(lon),cos(th),sin(th)*cos(lon));oC=vec4(skyColor(d,true),1.);}`,
 ptVS:`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec4 aCol;layout(location=2) in float aSize;
uniform mat4 uVP;uniform float uScale;out vec4 vC;
void main(){gl_Position=uVP*vec4(aPos,1.);vC=aCol;gl_PointSize=clamp(aSize*uScale/max(gl_Position.w,.1),0.,220.);}`,
 ptFS:`#version 300 es
precision highp float;in vec4 vC;out vec4 oC;uniform float uAdd;
void main(){vec2 c=gl_PointCoord-.5;float r=length(c)*2.;float a=smoothstep(1.,.15,r);if(a<.01)discard;oC=uAdd>.5?vec4(vC.rgb*vC.a*a,1.):vec4(vC.rgb,vC.a*a);}`,
 rainVS:`#version 300 es
layout(location=0) in vec3 aSeed;layout(location=1) in float aEnd;
uniform mat4 uVP;uniform vec3 uCam;uniform float uTime,uLen;uniform vec3 uWind;out float vA;
void main(){vec3 box=vec3(60.,40.,60.);vec3 b=aSeed*box;float sp=26.+aSeed.x*10.;
 vec3 p=b-vec3(0.,uTime*sp,0.)+uWind*uTime*.0;p=mod(p-uCam+box*.5,box)-box*.5+uCam;
 p-=aEnd*(vec3(0.,-1.,0.)*uLen*-1.)*-1.;p+=aEnd*(uWind*.02+vec3(0.,uLen,0.));
 gl_Position=uVP*vec4(p,1.);vA=mix(.5,.0,aEnd);}`,
 rainFS:`#version 300 es
precision highp float;in float vA;out vec4 oC;uniform float uAmt;void main(){oC=vec4(.75,.82,.95,vA*uAmt);}`,
 postVS:`#version 300 es
out vec2 vUv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`,
 brightFS:`#version 300 es
precision highp float;in vec2 vUv;out vec4 oC;uniform sampler2D uT;uniform vec2 uPx;uniform float uThr;
void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)c+=texture(uT,vUv+vec2(x,y)*uPx).rgb;c*=.25;
 float l=max(max(c.r,c.g),c.b);c*=smoothstep(uThr,uThr+1.2,l);oC=vec4(min(c,vec3(12.)),1.);}`,
 blurFS:`#version 300 es
precision highp float;in vec2 vUv;out vec4 oC;uniform sampler2D uT;uniform vec2 uDir;
void main(){float w[5]=float[](.2270270,.1945946,.1216216,.0540541,.0162162);vec3 c=texture(uT,vUv).rgb*w[0];
 for(int i=1;i<5;i++){c+=texture(uT,vUv+uDir*float(i)*1.3).rgb*w[i];c+=texture(uT,vUv-uDir*float(i)*1.3).rgb*w[i];}oC=vec4(c,1.);}`,
 compFS:`#version 300 es
precision highp float;in vec2 vUv;out vec4 oC;
uniform sampler2D uScene,uB1,uB2;uniform float uBlur,uVig,uBloom,uExp,uGrain,uTime,uSat,uFlash,uAber;uniform vec2 uCtr;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 d=vUv-uCtr;float m=smoothstep(.12,.75,length(d*vec2(1.3,1.)));
 vec3 c=vec3(0.);
 if(uBlur>.002){const int N=9;for(int i=0;i<N;i++){float t=float(i)/float(N-1);c+=texture(uScene,vUv-d*uBlur*m*t*.22).rgb;}c/=float(N);}
 else c=texture(uScene,vUv).rgb;
 if(uAber>.001){c.r=texture(uScene,vUv-d*uAber*m*.02).r;c.b=texture(uScene,vUv+d*uAber*m*.02).b;}
 c+=(texture(uB1,vUv).rgb*.9+texture(uB2,vUv).rgb*1.1)*uBloom;
 c+=vec3(uFlash);
 c*=uExp;c=aces(c);
 float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,uSat);
 c=pow(c,vec3(1./2.2));
 c*=1.-uVig*pow(length(d*vec2(1.15,1.))*1.35,2.4);
 float g=fract(sin(dot(vUv*vec2(1731.,911.)+uTime,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*uGrain;
 oC=vec4(c,1.);}`
};

/* ---------- Node / materials ---------- */
class Node{constructor(geo,mat){this.geo=geo||null;this.mat=mat||null;this.p=[0,0,0];this.r=[0,0,0];this.s=1;this.ch=[];this.par=null;this.vis=true;this.w=new Float32Array(16);M4.ident(this.w);this.cast=false;this.static=false;this._done=false;this.bs=null;this.sortBias=0}
 add(c){c.par=this;this.ch.push(c);return c}
 remove(c){const i=this.ch.indexOf(c);if(i>=0)this.ch.splice(i,1);c.par=null}}
const Mat=(o={})=>{if(o.color&&o.color.length===3)o.color=[o.color[0],o.color[1],o.color[2],1];return Mat0(o)};
const Mat0=(o={})=>Object.assign({color:[1,1,1,1],map:null,rough:.6,metal:0,env:1,cc:0,vcol:0,unlit:0,emis:[0,0,0],emisK:1,mode:0,dbl:0,fog:1,spec:1,water:0,wet:0,recv:1,uv:[1,1]},o);
class Geo{constructor(gl,g,dynamic){this.gl=gl;this.n=g.i.length;this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);
  this.pos=new Float32Array(g.p);this.bufs=[];
  const mkb=(arr,loc,sz,dyn)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,sz,gl.FLOAT,false,0,0);return b};
  this.bPos=mkb(this.pos,0,3,dynamic);this.bNor=mkb(new Float32Array(g.n),1,3,dynamic);mkb(new Float32Array(g.u),2,2);mkb(new Float32Array(g.c),3,4);
  this.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.i),gl.STATIC_DRAW);gl.bindVertexArray(null);
  let cx=0,cy=0,cz=0;const np=g.p.length/3;for(let i=0;i<g.p.length;i+=3){cx+=g.p[i];cy+=g.p[i+1];cz+=g.p[i+2]}cx/=np;cy/=np;cz/=np;let r=0;for(let i=0;i<g.p.length;i+=3)r=Math.max(r,Math.hypot(g.p[i]-cx,g.p[i+1]-cy,g.p[i+2]-cz));this.bc=[cx,cy,cz];this.br=r;this.g=dynamic?g:null}
 upload(g){const gl=this.gl;this.pos.set(g.p);gl.bindBuffer(gl.ARRAY_BUFFER,this.bPos);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.pos);gl.bindBuffer(gl.ARRAY_BUFFER,this.bNor);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(g.n))}
 instVAO(buf){const gl=this.gl;const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const cp=(b,loc,sz)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,sz,gl.FLOAT,false,0,0)};
  cp(this.bPos,0,3);cp(this.bNor,1,3);
  // uv/col buffers are not retained separately: re-create by reading from first VAO is not possible; store them
  cp(this.bUv,2,2);cp(this.bCol,3,4);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(let k=0;k<4;k++){gl.enableVertexAttribArray(4+k);gl.vertexAttribPointer(4+k,4,gl.FLOAT,false,64,k*16);gl.vertexAttribDivisor(4+k,1)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bindVertexArray(null);return vao}}

class Particles{
 constructor(gl,cap,additive){this.gl=gl;this.cap=cap;this.add=additive;this.n=0;this.pos=new Float32Array(cap*3);this.vel=new Float32Array(cap*3);this.col=new Float32Array(cap*4);this.c0=new Float32Array(cap*4);this.size=new Float32Array(cap);this.s0=new Float32Array(cap);this.s1=new Float32Array(cap);this.life=new Float32Array(cap);this.max=new Float32Array(cap);this.grav=new Float32Array(cap);this.drag=new Float32Array(cap);
  this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const mk=(arr,loc,sz)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,sz,gl.FLOAT,false,0,0);return b};
  this.bP=mk(this.pos,0,3);this.bC=mk(this.col,1,4);this.bS=mk(this.size,2,1);gl.bindVertexArray(null)}
 emit(x,y,z,vx,vy,vz,life,s0,s1,c,grav,drag){let i;if(this.n<this.cap)i=this.n++;else i=(Math.random()*this.cap)|0;const j=i*3,k=i*4;
  this.pos[j]=x;this.pos[j+1]=y;this.pos[j+2]=z;this.vel[j]=vx;this.vel[j+1]=vy;this.vel[j+2]=vz;this.c0[k]=c[0];this.c0[k+1]=c[1];this.c0[k+2]=c[2];this.c0[k+3]=c[3];this.life[i]=life;this.max[i]=life;this.s0[i]=s0;this.s1[i]=s1;this.grav[i]=grav||0;this.drag[i]=drag||0}
 update(dt){let n=this.n;for(let i=0;i<n;){if((this.life[i]-=dt)<=0){n--;if(i!==n){const a=i*3,b=n*3,c=i*4,d=n*4;for(let q=0;q<3;q++){this.pos[a+q]=this.pos[b+q];this.vel[a+q]=this.vel[b+q]}for(let q=0;q<4;q++)this.c0[c+q]=this.c0[d+q];this.life[i]=this.life[n];this.max[i]=this.max[n];this.s0[i]=this.s0[n];this.s1[i]=this.s1[n];this.grav[i]=this.grav[n];this.drag[i]=this.drag[n]}continue}
   const j=i*3,k=i*4,t=1-this.life[i]/this.max[i],dg=Math.max(0,1-this.drag[i]*dt);this.vel[j]*=dg;this.vel[j+1]=this.vel[j+1]*dg-this.grav[i]*dt;this.vel[j+2]*=dg;
   this.pos[j]+=this.vel[j]*dt;this.pos[j+1]+=this.vel[j+1]*dt;this.pos[j+2]+=this.vel[j+2]*dt;
   const fa=this.add?(1-t):Math.min(1,t*8)*(1-t);this.col[k]=this.c0[k];this.col[k+1]=this.c0[k+1];this.col[k+2]=this.c0[k+2];this.col[k+3]=this.c0[k+3]*fa;this.size[i]=lerp(this.s0[i],this.s1[i],t);i++}
  this.n=n}}

/* ---------- Renderer ---------- */
class Renderer{
 constructor(canvas){const gl=this.gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  if(!gl)throw new Error('WebGL2 is not available');this.canvas=canvas;
  this.cf=!!gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');this.aniso=gl.getExtension('EXT_texture_filter_anisotropic');
  this.hdr=this.cf?gl.RGBA16F:gl.RGBA8;this.progs={};
  this.prog('main',SRC.mainVS,SRC.mainFS);this.prog('depth',SRC.depthVS,SRC.depthFS);this.prog('sky',SRC.skyVS,SRC.skyFS);this.prog('bake',SRC.skyVS,SRC.bakeFS);
  this.prog('pt',SRC.ptVS,SRC.ptFS);this.prog('rain',SRC.rainVS,SRC.rainFS);this.prog('bright',SRC.postVS,SRC.brightFS);this.prog('blur',SRC.postVS,SRC.blurFS);this.prog('comp',SRC.postVS,SRC.compFS);
  this.emptyVAO=gl.createVertexArray();
  this.env={sunDir:[.5,.2,.8],sunCol:[3,1.6,.8],hemiTop:[.3,.35,.5],hemiBot:[.15,.1,.08],fogCol:[.5,.35,.3],fogSun:[1.2,.6,.3],fogDens:.0006,wet:.6,top:[.04,.07,.2],mid:[.35,.2,.3],hor:[1.4,.55,.25],ground:[.04,.05,.07],sunSky:[2.5,1.1,.5],cloudLit:[1.8,.85,.45],cloudDark:[.12,.12,.22],night:0,cloudAmt:.5};
  this.post={bloom:.45,blur:0,vig:.35,exp:1.0,grain:.025,sat:1.08,flash:0,aber:0,ctr:[.5,.52],thr:1.0};
  this.shadowRes=2048;this.shadowOn=true;this.msaa=4;this.scale=1;this.time=0;this.lightVP=new Float32Array(16);this.skyDirty=true;
  this.mkSkyTex();this.mkShadow();this.nullTex=this.texFromPixels(new Uint8Array([255,255,255,255]),1,1)}
 prog(name,vs,fs){const gl=this.gl;const mk=(t,s)=>{const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){console.error(name,gl.getShaderInfoLog(sh));throw new Error('shader '+name+': '+gl.getShaderInfoLog(sh))}return sh};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link '+name+gl.getProgramInfoLog(p));
  p.u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const inf=gl.getActiveUniform(p,i);p.u[inf.name.replace('[0]','')]=gl.getUniformLocation(p,inf.name)}this.progs[name]=p;return p}
 geo(g,dyn){const gm=new Geo(this.gl,g,dyn);const gl=this.gl;
  // keep uv/col buffers for instancing: rebuild quickly
  gl.bindVertexArray(gm.vao);gm.bUv=null;gm.bCol=null;
  const mk=(arr,sz)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);return b};
  gm.bUv=mk(new Float32Array(g.u),2);gm.bCol=mk(new Float32Array(g.c),4);
  gl.bindBuffer(gl.ARRAY_BUFFER,gm.bUv);gl.vertexAttribPointer(2,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,gm.bCol);gl.vertexAttribPointer(3,4,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return gm}
 inst(geo,mat,mats,cast){const gl=this.gl;const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,mats,gl.STATIC_DRAW);
  return{inst:true,geo,mat,vao:geo.instVAO(buf),count:mats.length/16,cast:!!cast,vis:true,mats,buf,bs:null}}
 texFromPixels(px,w,h){const gl=this.gl;const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t}
 tex(canvas,o={}){const gl=this.gl;const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,o.linear?gl.RGBA8:gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,canvas);gl.generateMipmap(gl.TEXTURE_2D);
  const w=o.clamp?gl.CLAMP_TO_EDGE:gl.REPEAT;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(this.aniso)gl.texParameterf(gl.TEXTURE_2D,this.aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t}
 retex(t,canvas,o={}){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,o.linear?gl.RGBA8:gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,canvas);gl.generateMipmap(gl.TEXTURE_2D)}
 target(w,h,fmt,depth){const gl=this.gl;const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const f=fmt||this.hdr;gl.texImage2D(gl.TEXTURE_2D,0,f,w,h,0,gl.RGBA,f===gl.RGBA16F?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  return{fb,t,w,h}}
 mkSkyTex(){const gl=this.gl;const w=1024,h=512;const t=this.skyRT=this.target(w,h,this.hdr);gl.bindTexture(gl.TEXTURE_2D,t.t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT)}
 bakeSky(){const gl=this.gl,rt=this.skyRT;gl.bindFramebuffer(gl.FRAMEBUFFER,rt.fb);gl.viewport(0,0,rt.w,rt.h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const p=this.progs.bake;gl.useProgram(p);this.skyU(p);gl.bindVertexArray(this.emptyVAO);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindTexture(gl.TEXTURE_2D,rt.t);gl.generateMipmap(gl.TEXTURE_2D);this.skyDirty=false}
 skyU(p){const gl=this.gl,e=this.env;const u=p.u;const s3=(n,v)=>{if(u[n]!==undefined)gl.uniform3f(u[n],v[0],v[1],v[2])};
  s3('uSunDir',e.sunDir);s3('uTop',e.top);s3('uMid',e.mid);s3('uHor',e.hor);s3('uSunCol2',e.sunSky);s3('uGround',e.ground);s3('uCloudLit',e.cloudLit);s3('uCloudDark',e.cloudDark);
  gl.uniform1f(u.uNight,e.night);gl.uniform1f(u.uCloudAmt,e.cloudAmt);gl.uniform1f(u.uTimeS,this.skyTime||0)}
 mkShadow(){const gl=this.gl,n=this.shadowRes;if(this.sh){gl.deleteTexture(this.sh.t);gl.deleteFramebuffer(this.sh.fb)}
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,n,n,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);this.sh={t,fb,n}}
 setQuality(q){this.shadowOn=q.shadows>0;if(q.shadows>0&&q.shadows!==this.shadowRes){this.shadowRes=q.shadows;this.mkShadow()}this.msaa=q.msaa;this.post.bloom=q.bloom;this.bloomOn=q.bloom>0;this.scale=q.scale;this.resize(this.cw||this.canvas.clientWidth,this.ch||this.canvas.clientHeight,true)}
 resize(cssW,cssH,force){const gl=this.gl;this.cw=cssW;this.ch=cssH;const dpr=Math.min(window.devicePixelRatio||1,2)*this.scale;const w=Math.max(2,Math.floor(cssW*dpr)),h=Math.max(2,Math.floor(cssH*dpr));
  if(!force&&w===this.W&&h===this.H)return;this.W=w;this.H=h;this.canvas.width=w;this.canvas.height=h;
  // msaa render target
  if(this.ms){gl.deleteFramebuffer(this.ms.fb);gl.deleteRenderbuffer(this.ms.cr);gl.deleteRenderbuffer(this.ms.dr)}
  let samples=0;if(this.msaa>0){const ss=gl.getInternalformatParameter(gl.RENDERBUFFER,this.hdr,gl.SAMPLES);samples=ss&&ss.length?Math.min(this.msaa,ss[0]):0}
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);const cr=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,cr);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,this.hdr,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,cr);
  const dr=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,dr);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,dr);this.ms={fb,cr,dr};
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){console.warn('MSAA fbo incomplete, falling back');samples=0;gl.renderbufferStorageMultisample(gl.RENDERBUFFER,0,this.hdr,w,h);gl.bindRenderbuffer(gl.RENDERBUFFER,cr);}
  this.res=this.target(w,h,this.hdr);
  const bw=Math.max(2,w>>2),bh=Math.max(2,h>>2),cw=Math.max(2,w>>3),ch=Math.max(2,h>>3);
  this.bA=this.target(bw,bh);this.bA2=this.target(bw,bh);this.bB=this.target(cw,ch);this.bB2=this.target(cw,ch);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 U(p,n,v){const l=p.u[n];if(l===undefined)return;const gl=this.gl;if(typeof v==='number')gl.uniform1f(l,v);else if(v.length===3)gl.uniform3fv(l,v);else if(v.length===2)gl.uniform2fv(l,v);else if(v.length===4)gl.uniform4fv(l,v);else gl.uniformMatrix4fv(l,false,v)}
 // ---- scene traversal ----
 walk(n,pw,out,dirty){if(!n.vis)return;if(!(n.static&&n._done)||dirty){const l=M4.compose(n.p[0],n.p[1],n.p[2],n.r[1],n.r[0],n.r[2],n.s,this._tmp||(this._tmp=new Float32Array(16)));if(pw)M4.mul(pw,l,n.w);else n.w.set(l);n._done=true}
  if(n.geo)out.push(n);for(const c of n.ch)this.walk(c,n.w,out,dirty||!n.static)}
 setMat(p,m,model,inst){const gl=this.gl;const U=(n,v)=>this.U(p,n,v);
  U('uColor',m.color);U('uEmis',m.emis);U('uEmisK',m.emisK);U('uRough',m.rough);U('uMetal',m.metal);U('uEnv',m.env);U('uCC',m.cc);U('uVcol',m.vcol);U('uUnlit',m.unlit);U('uDouble',m.dbl);U('uMode',m.mode);U('uWetAware',m.wet);U('uFogOn',m.fog);U('uSpec',m.spec);U('uWater',m.water);U('uRecv',m.recv);U('uUvScale',m.uv);
  U('uHasMap',m.map?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.map||this.nullTex);
  if(m.dbl)gl.disable(gl.CULL_FACE);else gl.enable(gl.CULL_FACE);
  if(model)gl.uniformMatrix4fv(p.u.uModel,false,model);U('uInst',inst?1:0)}
 render(scene,cam){const gl=this.gl,E=this.env;this.time+=.016;if(this.skyDirty)this.bakeSky();
  const list=[];for(const r of scene.roots)this.walk(r,null,list,false);const insts=scene.insts||[];
  // camera
  const asp=this.W/this.H;const P=M4.persp(cam.fov,asp,cam.near||.3,cam.far||5000);const V=M4.lookAt(cam.pos,cam.target,[0,1,0]);const VP=M4.mul(P,V);
  const f=[cam.target[0]-cam.pos[0],cam.target[1]-cam.pos[1],cam.target[2]-cam.pos[2]];let l=Math.hypot(...f);f[0]/=l;f[1]/=l;f[2]/=l;
  let rx=f[1]*0-f[2]*1,ry=f[2]*0-f[0]*0,rz=f[0]*1-f[1]*0;// f x up(0,1,0) = (-fz,0,fx)
  rx=-f[2];ry=0;rz=f[0];l=Math.hypot(rx,rz)||1;rx/=l;rz/=l;const R=[rx,0,rz],Uu=[R[1]*f[2]-R[2]*f[1],R[2]*f[0]-R[0]*f[2],R[0]*f[1]-R[1]*f[0]];
  // frustum planes for culling
  const pl=[];const m=VP;const row=(a,s)=>[m[3]+s*m[a],m[7]+s*m[a+4],m[11]+s*m[a+8],m[15]+s*m[a+12]];
  for(const[a,s]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const q=row(a,s);const n=Math.hypot(q[0],q[1],q[2]);pl.push([q[0]/n,q[1]/n,q[2]/n,q[3]/n])}
  const inFr=(cx,cy,cz,r)=>{for(const q of pl)if(q[0]*cx+q[1]*cy+q[2]*cz+q[3]<-r)return false;return true};
  // shadow matrix
  if(this.shadowOn&&scene.shadowCenter){const c=scene.shadowCenter,S=scene.shadowSize||80;let Ld=scene.shadowDir||E.sunDir;const lx=Ld[0],ly=Ld[1],lz=Ld[2];const fl=[-lx,-ly,-lz];
   let sx=-fl[2],sz=fl[0];const sl=Math.hypot(sx,sz)||1;sx/=sl;sz/=sl;const sr=[sx,0,sz];const su=[sr[1]*fl[2]-sr[2]*fl[1],sr[2]*fl[0]-sr[0]*fl[2],sr[0]*fl[1]-sr[1]*fl[0]];
   const tx=2*S/this.sh.n;const cr=Math.round((c[0]*sr[0]+c[2]*sr[2])/tx)*tx,cu=Math.round((c[0]*su[0]+c[1]*su[1]+c[2]*su[2])/tx)*tx,cf=c[0]*fl[0]+c[1]*fl[1]+c[2]*fl[2];
   const cc=[sr[0]*cr+su[0]*cu+fl[0]*cf,sr[1]*cr+su[1]*cu+fl[1]*cf,sr[2]*cr+su[2]*cu+fl[2]*cf];
   const eye=[cc[0]+lx*200,cc[1]+ly*200,cc[2]+lz*200];const LV=M4.lookAt(eye,cc,[0,1,0]);const LP=M4.ortho(-S,S,-S,S,10,420);M4.mul(LP,LV,this.lightVP);
   // depth pass
   gl.bindFramebuffer(gl.FRAMEBUFFER,this.sh.fb);gl.viewport(0,0,this.sh.n,this.sh.n);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.colorMask(false,false,false,false);
   gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);gl.disable(gl.CULL_FACE);
   const dp=this.progs.depth;gl.useProgram(dp);gl.uniformMatrix4fv(dp.u.uLightVP,false,this.lightVP);
   const inS=(x,z,r)=>{const dx=x-c[0],dz=z-c[2];return dx*dx+dz*dz<(S*1.6+r)*(S*1.6+r)};
   for(const n of list){if(!n.cast||n.mat.mode>1)continue;const w=n.w;const cx=w[12],cz=w[14];if(!inS(cx,cz,n.geo.br*n.s))continue;gl.bindVertexArray(n.geo.vao);gl.uniformMatrix4fv(dp.u.uModel,false,n.w);gl.uniform1f(dp.u.uInst,0);gl.drawElements(gl.TRIANGLES,n.geo.n,gl.UNSIGNED_INT,0)}
   for(const it of insts){if(!it.cast||!it.vis)continue;gl.bindVertexArray(it.vao);gl.uniform1f(dp.u.uInst,1);gl.uniformMatrix4fv(dp.u.uModel,false,M4.ident(this._id||(this._id=new Float32Array(16))));gl.drawElementsInstanced(gl.TRIANGLES,it.geo.n,gl.UNSIGNED_INT,0,it.count)}
   gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true)}
  // main pass
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.ms.fb);gl.viewport(0,0,this.W,this.H);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  // sky
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);const sp=this.progs.sky;gl.useProgram(sp);this.skyU(sp);gl.uniform3fv(sp.u.uR,R);gl.uniform3fv(sp.u.uU,Uu);gl.uniform3fv(sp.u.uF,f);gl.uniform1f(sp.u.uTH,Math.tan(cam.fov/2));gl.uniform1f(sp.u.uAsp,asp);gl.bindVertexArray(this.emptyVAO);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
  const p=this.progs.main;gl.useProgram(p);const U=(n,v)=>this.U(p,n,v);
  U('uVP',VP);U('uLightVP',this.lightVP);U('uCam',cam.pos);U('uSunDir',E.sunDir);U('uSunCol',E.sunCol);U('uHemiTop',E.hemiTop);U('uHemiBot',E.hemiBot);U('uFogCol',E.fogCol);U('uFogSun',E.fogSun);U('uFogDens',E.fogDens);U('uWet',E.wet);U('uTime',this.time);
  U('uShadowOn',this.shadowOn?1:0);U('uShadowTexel',1/this.sh.n);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.skyRT.t);gl.uniform1i(p.u.uSky,1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.sh.t);gl.uniform1i(p.u.uShadow,2);gl.uniform1i(p.u.uMap,0);
  const opq=[],trn=[],add=[];
  for(const n of list){const mm=n.mat;const bc=n.geo.bc,w=n.w;const cx=w[0]*bc[0]+w[4]*bc[1]+w[8]*bc[2]+w[12],cy=w[1]*bc[0]+w[5]*bc[1]+w[9]*bc[2]+w[13],cz=w[2]*bc[0]+w[6]*bc[1]+w[10]*bc[2]+w[14];
   if(!inFr(cx,cy,cz,n.geo.br*(n.s||1)+1))continue;n._d=(cx-cam.pos[0])**2+(cy-cam.pos[1])**2+(cz-cam.pos[2])**2+n.sortBias;(mm.mode===3?add:mm.mode===2?trn:opq).push(n)}
  const drawN=n=>{this.setMat(p,n.mat,n.w,false);gl.bindVertexArray(n.geo.vao);gl.drawElements(gl.TRIANGLES,n.geo.n,gl.UNSIGNED_INT,0)};
  const drawI=it=>{if(!it.vis)return;this.setMat(p,it.mat,this._idm||(this._idm=M4.ident()),true);gl.bindVertexArray(it.vao);gl.drawElementsInstanced(gl.TRIANGLES,it.geo.n,gl.UNSIGNED_INT,0,it.count)};
  gl.disable(gl.BLEND);for(const n of opq)drawN(n);for(const it of insts)if(it.mat.mode<2)drawI(it);
  // particles & rain (blend)
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  trn.sort((a,b)=>b._d-a._d);for(const n of trn)drawN(n);for(const it of insts)if(it.mat.mode===2)drawI(it);
  gl.blendFunc(gl.ONE,gl.ONE);add.sort((a,b)=>b._d-a._d);for(const n of add)drawN(n);for(const it of insts)if(it.mat.mode===3)drawI(it);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const pp=this.progs.pt;gl.useProgram(pp);gl.uniformMatrix4fv(pp.u.uVP,false,VP);gl.uniform1f(pp.u.uScale,this.H*.9/Math.tan(cam.fov/2)*.5);
  for(const ps of scene.particles||[]){if(!ps.n)continue;gl.blendFunc(ps.add?gl.ONE:gl.SRC_ALPHA,ps.add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(pp.u.uAdd,ps.add?1:0);gl.bindVertexArray(ps.vao);
   gl.bindBuffer(gl.ARRAY_BUFFER,ps.bP);gl.bufferSubData(gl.ARRAY_BUFFER,0,ps.pos,0,ps.n*3);gl.bindBuffer(gl.ARRAY_BUFFER,ps.bC);gl.bufferSubData(gl.ARRAY_BUFFER,0,ps.col,0,ps.n*4);gl.bindBuffer(gl.ARRAY_BUFFER,ps.bS);gl.bufferSubData(gl.ARRAY_BUFFER,0,ps.size,0,ps.n);gl.drawArrays(gl.POINTS,0,ps.n)}
  if(scene.rain&&scene.rain.amt>.01){const rp=this.progs.rain;gl.useProgram(rp);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniformMatrix4fv(rp.u.uVP,false,VP);gl.uniform3fv(rp.u.uCam,cam.pos);gl.uniform1f(rp.u.uTime,this.time);gl.uniform1f(rp.u.uLen,.9+(scene.rain.streak||0));gl.uniform3fv(rp.u.uWind,scene.rain.wind||[0,0,0]);gl.uniform1f(rp.u.uAmt,scene.rain.amt);gl.bindVertexArray(scene.rain.vao);gl.drawArrays(gl.LINES,0,scene.rain.n)}
  gl.depthMask(true);gl.disable(gl.BLEND);
  // resolve
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.ms.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.res.fb);gl.blitFramebuffer(0,0,this.W,this.H,0,0,this.W,this.H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.bindVertexArray(this.emptyVAO);
  const Po=this.post;
  const pass=(prog,target,bind,setup)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,target?target.fb:null);gl.viewport(0,0,target?target.w:this.W,target?target.h:this.H);gl.useProgram(prog);setup&&setup(prog);bind.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.drawArrays(gl.TRIANGLES,0,3)};
  const bl=this.progs.bright,bu=this.progs.blur;
  if(this.bloomOn!==false){
   pass(bl,this.bA,[this.res.t],q=>{gl.uniform1i(q.u.uT,0);gl.uniform2f(q.u.uPx,1/this.W,1/this.H);gl.uniform1f(q.u.uThr,Po.thr)});
   pass(bu,this.bA2,[this.bA.t],q=>{gl.uniform1i(q.u.uT,0);gl.uniform2f(q.u.uDir,1/this.bA.w,0)});pass(bu,this.bA,[this.bA2.t],q=>{gl.uniform1i(q.u.uT,0);gl.uniform2f(q.u.uDir,0,1/this.bA.h)});
   pass(bu,this.bB,[this.bA.t],q=>{gl.uniform1i(q.u.uT,0);gl.uniform2f(q.u.uDir,1/this.bA.w*2,0)});
   pass(bu,this.bB2,[this.bB.t],q=>{gl.uniform1i(q.u.uT,0);gl.uniform2f(q.u.uDir,0,1/this.bB.h)});pass(bu,this.bB,[this.bB2.t],q=>{gl.uniform1i(q.u.uT,0);gl.uniform2f(q.u.uDir,1/this.bB.w,0)});pass(bu,this.bB2,[this.bB.t],q=>{gl.uniform1i(q.u.uT,0);gl.uniform2f(q.u.uDir,0,1/this.bB.h)})}
  const cp=this.progs.comp;
  pass(cp,null,[this.res.t,this.bA.t,this.bB2.t],q=>{gl.uniform1i(q.u.uScene,0);gl.uniform1i(q.u.uB1,1);gl.uniform1i(q.u.uB2,2);gl.uniform1f(q.u.uBlur,Po.blur);gl.uniform1f(q.u.uVig,Po.vig);gl.uniform1f(q.u.uBloom,this.bloomOn===false?0:Po.bloom);gl.uniform1f(q.u.uExp,Po.exp);gl.uniform1f(q.u.uGrain,Po.grain);gl.uniform1f(q.u.uTime,this.time%10);gl.uniform1f(q.u.uSat,Po.sat);gl.uniform1f(q.u.uFlash,Po.flash);gl.uniform1f(q.u.uAber,Po.aber);gl.uniform2f(q.u.uCtr,Po.ctr[0],Po.ctr[1])});
 }
}
function makeRain(r,n){const gl=r.gl;const seed=new Float32Array(n*2*3),end=new Float32Array(n*2);for(let i=0;i<n;i++){const a=Math.random(),b=Math.random(),c=Math.random();for(let k=0;k<2;k++){seed[(i*2+k)*3]=a;seed[(i*2+k)*3+1]=b;seed[(i*2+k)*3+2]=c;end[i*2+k]=k}}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,seed,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
 b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,end,gl.STATIC_DRAW);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return{vao,n:n*2,amt:0,wind:[0,0,0]}}

/* ---------- geometry helpers (winding fix, extras) ---------- */
G.fixWind=function(g){const p=g.p,n=g.n,ix=g.i;for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const sx=n[a]+n[b]+n[c],sy=n[a+1]+n[b+1]+n[c+1],sz=n[a+2]+n[b+2]+n[c+2];if(nx*sx+ny*sy+nz*sz<0){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}}return g};
for(const k of['box','cyl','sphere','plane','quadXY']){const f=G[k];G[k]=(...a)=>G.fixWind(f(...a))}
G.scale=function(g,sx,sy,sz){const p=g.p,n=g.n;for(let i=0;i<p.length;i+=3){p[i]*=sx;p[i+1]*=sy;p[i+2]*=sz;n[i]/=sx;n[i+1]/=sy;n[i+2]/=sz;const l=Math.hypot(n[i],n[i+1],n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}return g};
G.move=function(g,x,y,z){const p=g.p;for(let i=0;i<p.length;i+=3){p[i]+=x;p[i+1]+=y;p[i+2]+=z}return g};
G.rotY=function(g,a){return G.xf(g,M4.compose(0,0,0,a,0,0,1))};
G.torus=function(R,r,seg=20,ts=8,axis='z'){const g=G.mk();for(let i=0;i<=seg;i++){const a=i/seg*TAU;for(let j=0;j<=ts;j++){const b=j/ts*TAU;const cx=Math.cos(a),sx=Math.sin(a);const x=(R+r*Math.cos(b))*cx,y=(R+r*Math.cos(b))*sx,z=r*Math.sin(b);G.v(g,x,y,z,Math.cos(b)*cx,Math.cos(b)*sx,Math.sin(b),i/seg,j/ts)}}
 for(let i=0;i<seg;i++)for(let j=0;j<ts;j++){const a=i*(ts+1)+j,b=a+ts+1;g.i.push(a,b,a+1,a+1,b,b+1)}G.fixWind(g);return g};
// Y-axis lathe from profile [[r,y],...]
G.lathe=function(prof,seg=16){const g=G.mk();for(let i=0;i<=seg;i++){const a=i/seg*TAU,c=Math.cos(a),s=Math.sin(a);for(let k=0;k<prof.length;k++){G.v(g,prof[k][0]*c,prof[k][1],prof[k][0]*s,c,0,s,i/seg,k/(prof.length-1))}}
 const m=prof.length;for(let i=0;i<seg;i++)for(let k=0;k<m-1;k++){const a=i*m+k,b=a+m;g.i.push(a,b,a+1,a+1,b,b+1)}G.normals(g);return G.fixWind(g)};

