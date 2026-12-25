/* ---------- fireworks ----------
   Everything in the sky at a show, in one set of points and one draw call. A shell is worked out once, when it goes up, and written into a slot;
   after that the graphics card does the rest from the time alone. So two riders with the same script and the same clock see the same thing, and
   somebody who turns up half way through sees it from the middle.
     FWORK.on(S,T,Y)       the show is over square S. Its space is the square's: x across, z towards the way in, y 0 on the paving
     fwShell(e,t)       one shell: e {t when it bursts, x,y,z where, lx,lz where it's fired from, k which kind (FWK), c,c2 colours, r how big, s seed}
     FWK[k]             the kinds. Each fills a slot through put()
     fwPat              pictures drawn in the sky: lists of points, about -1 to 1
     fwSpray, fwPaper, fwSparks, fwEmber    small things near the ground: a bottle, paper, a sparkler, a glow in somebody's hand
     fwTick(dt)         every frame while there's a show: light on the ground, bangs at the speed of sound
   Brightness only ever changes gently: no white flashes, the light on the ground is smoothed, and for anybody who's asked for less motion there are
   half as many shells, no glow and no twinkle (FWORK.calm). */
const FWORK={S:null,m:null,t:0,slot:[],n:0,light:[],L:new THREE.Color(0,0,0),bang:[],calm:false,sparkN:0,dusk:0,ph:0};
{const q=matchMedia('(prefers-reduced-motion: reduce)');FWORK.calm=q.matches;if(q.addEventListener)q.addEventListener('change',()=>FWORK.calm=q.matches);}
const FWS=26,FWP=420,FWX=900,FWR=300,FWN=FWS*FWP+FWX+FWR;      /* slots, points in one, then things that go on and on, then sparks from a hand */
function fwMake(){const g=new THREE.BufferGeometry(),A=(n,k)=>{const a=new THREE.BufferAttribute(new Float32Array(FWN*k),k);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a;};FWORK.a=[A('aO',4),A('aV',4),A('aC',4),A('aK',4),A('aD',3)];g.setAttribute('position',FWORK.a[4]);FWORK.a[0].array.fill(1e6);for(const a of FWORK.a)a.lo=1e9;
  const U=FWORK.u={uT:{value:0},uPx:{value:600},uDay:{value:0},uCalm:{value:0},uFar:{value:0},uW:{value:new THREE.Vector3()},uG:{value:new THREE.Color()}};
  const mk=D=>new THREE.ShaderMaterial({defines:D,uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    /* aO where it starts and when; aV which way and how long it lasts; aC colour and size; aK how far behind the star in front, drag, fall, kind; aD the colour it turns */
    vertexShader:`attribute vec4 aO,aV,aC,aK;attribute vec3 aD;uniform float uT,uPx,uDay,uCalm,uFar;uniform vec3 uW;varying vec4 vC;varying float vK;
    void main(){float k=floor(aK.w+.5),a=uT-aO.w-aK.x,L=aV.w;vK=k;bool on=a>=0.&&a<L;
      if(k==3.){float q=uT-aO.w;on=q>=0.&&q<aD.x;a=mod(q+aK.x*L,L);}
      if(!on){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vC=vec4(0.);return;}
      float t=a/L,d=aK.y,e=d>.001?(1.-exp(-d*a))/d:a;vec3 p=aO.xyz+aV.xyz*e;p.y-=aK.z*(d>.001?(a-e)/d:.5*a*a);float h=fract(aO.w*7.31+aV.x*3.7+aV.z*1.9);
      if(k==1.)p+=uW*a*a*.12;if(k==2.)p.xz+=vec2(sin(a*2.3+h*40.),cos(a*1.9+h*70.))*.34;
      vec4 v=modelViewMatrix*vec4(p,1.);float z=max(-v.z,.3);
#ifdef MIRROR
      /* on the sea: where a line from your eye to the same thing upside down goes through the surface. Whatever's in front of that hides it, as it should */
      vec3 wp=(modelMatrix*vec4(p,1.)).xyz,ey=cameraPosition;if(!(k==0.||k==3.||k==5.)||ey.y<.5||wp.y<0.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vC=vec4(0.);return;}
      vec3 q3=vec3(wp.x,-wp.y,wp.z);float u=ey.y/(ey.y-q3.y);vec2 w2=q3.xz-ey.xz;q3=mix(ey,q3,u);z=length(w2);q3.xz+=w2*u*(.05*sin(uT*2.1+h*50.)+.03*sin(uT*3.7+h*90.));q3.y=.3;v=viewMatrix*vec4(q3,1.);
#endif
      gl_Position=projectionMatrix*v;float s=aC.w*uPx/z*(1.+uFar*.5);vec3 c=aC.rgb;float f=1.,q=0.;
      if(k==0.||k==5.){c=mix(aC.rgb,aD,.8*smoothstep(.25,.75,t))*(1.45+1.7*exp(-a*4.5));s*=1.55;f=pow(1.-t,1.1);if(k==5.)f*=mix(.45+.55*sin(uT*(9.+7.*h)+h*60.),.7,uCalm);q=uDay*.85;}
      else if(k==1.){s*=.35+1.5*sqrt(t);f=smoothstep(0.,.08,t)*pow(1.-t,1.6);q=1.;}
      else if(k==2.){f=smoothstep(1.,.85,t);q=1.;c*=.62+.38*sin(a*7.+h*30.);}
      else if(k==3.){c=mix(vec3(1.,.93,.70),vec3(1.,.55,.18),t)*2.;f=1.-t;s*=1.-.6*t;q=uDay*.7;}
      else if(k==4.){f=smoothstep(0.,.16,t)*pow(1.-t,2.)*(1.-uCalm);}
      else if(k==7.){f=1.-t*t;q=1.;}
      else if(k==6.){f=.9+.1*sin(uT*2.+h*20.);}
      float lo=k==0.||k==5.?1.7+uFar*1.5:1.7;if(s<lo){f*=max(.25+.5*uFar,s/lo);s=lo;}
#ifdef MIRROR
      f*=.42;q=0.;s*=1.25;
#endif
      gl_PointSize=min(s,k==1.||k==4.?240.:64.);vC=vec4(c*f,q*f);}`,
    fragmentShader:`uniform float uDay;uniform vec3 uG;varying vec4 vC;varying float vK;
    void main(){vec2 d=gl_PointCoord-.5;float r=length(d)*2.;if(r>1.)discard;
      if(vK>.5&&vK<1.5){float a=vC.a*(1.-r*r)*(1.-r*r)*.20;vec3 c=mix(vec3(.018,.019,.028)+uG*.42,vC.rgb*.55+.36,uDay);gl_FragColor=vec4(c*a,a);return;}
      if(vK>1.5&&vK<2.5){if(max(abs(d.x),abs(d.y)*1.6)>.42)discard;gl_FragColor=vec4(vC.rgb*mix(.66,1.,uDay),1.)*vC.a;return;}
      if(vK>6.5){float a=vC.a*(1.-r*r)*.75;gl_FragColor=vec4(vC.rgb*mix(.6,1.,uDay)*a,a);return;}
      float g=.85*exp(-r*r*4.0)+.9*exp(-r*r*22.);if(vK>3.5&&vK<4.5)g=pow(1.-r,2.)*.16;gl_FragColor=vec4(vC.rgb*g,vC.a*g);}`});
  FWORK.m=new THREE.Points(g,mk({}));FWORK.r=new THREE.Points(g,mk({MIRROR:1}));FWORK.r.frustumCulled=false;FWORK.r.renderOrder=6;FWORK.r.visible=false;FWORK.m.add(FWORK.r);FWORK.m.frustumCulled=false;FWORK.m.renderOrder=7;FWORK.m.visible=false;scene.add(FWORK.m);}
let _fwi=0,_fwe=0;
function fwPut(ox,oy,oz,t0,vx,vy,vz,L,c,size,lag,drag,fall,kind,c2,dim){if(_fwi>=_fwe)return;const i=_fwi++,A=FWORK.a,d=dim===undefined?1:dim;let a=A[0].array,k=i*4;a[k]=ox;a[k+1]=oy;a[k+2]=oz;a[k+3]=t0;a=A[1].array;a[k]=vx;a[k+1]=vy;a[k+2]=vz;a[k+3]=L;a=A[2].array;a[k]=c.r*d;a[k+1]=c.g*d;a[k+2]=c.b*d;a[k+3]=size;a=A[3].array;a[k]=lag;a[k+1]=drag;a[k+2]=fall;a[k+3]=kind;a=A[4].array;k=i*3;const e=c2||c;a[k]=e.r*d;a[k+1]=e.g*d;a[k+2]=e.b*d;}
/* write to points a to b through f, and leave whatever it didn't use dark */
function fwWrite(a,b,f){_fwi=a;_fwe=b;f();const o=FWORK.a[0].array;for(let i=_fwi;i<b;i++)o[i*4+3]=1e6;for(const q of FWORK.a){q.lo=Math.min(q.lo,a);q.hi=Math.max(q.hi||0,b);}}
function fwFlush(){for(const q of FWORK.a){if(q.lo<1e9){const u=q.updateRange,n=q.itemSize;/* what was written last time may not have been drawn yet */if(u.count>0){q.lo=Math.min(q.lo,u.offset/n);q.hi=Math.max(q.hi,(u.offset+u.count)/n);}u.offset=q.lo*n;u.count=(q.hi-q.lo)*n;q.needsUpdate=true;q.lo=1e9;q.hi=0;}}}
/* the slot that's been finished longest */
function fwSlot(end,f){let b=0;for(let i=1;i<FWS;i++)if((FWORK.slot[i]||-1e9)<(FWORK.slot[b]||-1e9))b=i;FWORK.slot[b]=end;fwWrite(b*FWP,(b+1)*FWP,f);}

/* ---- the kinds of shell ---- */
const _fwc=new THREE.Color(),fwDir=(i,n,r)=>{const y=1-2*(i+.5)/n,a=i*2.39996+r,q=Math.sqrt(1-y*y);return[q*Math.cos(a),y,q*Math.sin(a)];};
/* one star with a tail of T points behind it, each a bit dimmer */
const fwStar=(e,t0,v,L,size,T,gap,drag,fall,kind,c,c2)=>{for(let j=0;j<T;j++)fwPut(e.x,e.y,e.z,t0,v[0],v[1],v[2],L-j*gap*.5,c||e.c,size*(e.q||1)*(1-j/T*.5),j*gap,drag,fall,kind||0,c2||e.c2,Math.pow(1-j/T,1.5));};
const FWQ=()=>GFX.q>=2?1:GFX.q?.85:.62;
const FWK={
  peony(e,r){const n=Math.round(66*FWQ()),k=1.55;for(let i=0;i<n;i++){const d=fwDir(i,n,e.s),v=e.r*k*(.93+.10*r());fwStar(e,e.t,d.map(q=>q*v),2.5+r()*.5,1.35,5,.045,k,3.2);}const m=Math.round(26*FWQ());for(let i=0;i<m;i++){const d=fwDir(i,m,e.s+2),v=e.r*k*.42;fwStar(e,e.t,d.map(q=>q*v),2.0,1.2,2,.05,k,3,0,e.c2,e.c);}},
  chrys(e,r){const n=Math.round(52*FWQ()),k=1.25;for(let i=0;i<n;i++){const d=fwDir(i,n,e.s),v=e.r*k*(.95+.10*r());fwStar(e,e.t,d.map(q=>q*v),3.3+r()*.5,1.25,7,.075,k,4);}},
  willow(e,r){const n=Math.round(44*FWQ()),k=1.35;for(let i=0;i<n;i++){const d=fwDir(i,n,e.s),v=e.r*k*(.80+.25*r());fwStar(e,e.t,[d[0]*v,d[1]*v*.8+5,d[2]*v],5.2+r()*1.1,1.15,9,.12,k,8.5);}},
  palm(e,r){const n=9;for(let i=0;i<n;i++){const a=i/n*6.2832+e.s,u=.25+.45*r(),k=1.0,v=e.r*k*1.15;for(let q=0;q<(GFX.q?3:2);q++)fwStar(e,e.t+q*.03,[Math.cos(a)*v*(1-u*.4)+r()*1.6,v*u+4,Math.sin(a)*v*(1-u*.4)+r()*1.6],3.4,1.9-q*.3,14,.06,k,9);}},
  ring(e,r){const n=Math.round(44*FWQ()),k=1.7,v=e.r*k,ax=e.s*7%1.2-.6,ca=Math.cos(ax),sa=Math.sin(ax),b=e.s%1*.9+.2;for(let i=0;i<n;i++){const a=i/n*6.2832,x=Math.cos(a),y=Math.sin(a)*Math.sin(b),z=Math.sin(a)*Math.cos(b);fwStar(e,e.t,[(x*ca-y*sa)*v,(x*sa+y*ca)*v,z*v],2.7,1.35,4,.05,k,2.6);}const m=Math.round(40*FWQ());for(let i=0;i<m;i++){const d=fwDir(i,m,e.s);fwStar(e,e.t,d.map(q=>q*v*.42),2.4,1.25,3,.05,k,3,0,e.c2,e.c);}},
  /* stars that go out some way and then each break into four */
  cross(e,r){const n=13,k=.9,L=.95,q=(1-Math.exp(-k*L))/k;for(let i=0;i<n;i++){const d=fwDir(i,n,e.s),v=e.r*k*1.05;fwStar(e,e.t,d.map(x=>x*v),L,1.5,5,.05,k,2);const p=[e.x+d[0]*v*q,e.y+d[1]*v*q-2*(L-q)/k,e.z+d[2]*v*q],w=e.r*.62;for(let j=0;j<4;j++){const a=j*1.5708+i;fwStar({x:p[0],y:p[1],z:p[2],c:e.c2,c2:e.c,q:e.q},e.t+L,[Math.cos(a)*w*.9,Math.sin(a)*w*.9,Math.sin(a*2+i)*w*.3],1.5,1.2,5,.04,1.6,3);}}},
  /* gold that hangs about glittering after everything else has gone */
  glit(e,r){const n=Math.round(34*FWQ()),k=1.5;for(let i=0;i<n;i++){const d=fwDir(i,n,e.s);fwStar(e,e.t,d.map(q=>q*e.r*k),1.9,1.2,3,.05,k,3);}const m=Math.round(230*FWQ());for(let i=0;i<m;i++){const d=fwDir(i,m,e.s),b=.35+r()*1.5,u=e.r*(1-Math.exp(-k*b))*(.75+.35*r());fwPut(e.x+d[0]*u,e.y+d[1]*u-b*b*.8,e.z+d[2]*u,e.t+b,(r()-.5)*2,-1,(r()-.5)*2,1.5+r()*1.5,e.c2,.95*(e.q||1),0,.8,2.4,5,e.c2);}},
  horse(e,r){const n=Math.round(40*FWQ());for(let i=0;i<n;i++){const a=r()*6.2832,v=(3+r()*8)*e.r/30;fwStar(e,e.t+r()*.12,[Math.cos(a)*v,4+r()*9,Math.sin(a)*v],4.0+r(),1.35,9,.085,.55,8.5);}},
  /* straight up off the ground in a fan */
  mine(e,r){const n=Math.round(44*FWQ());for(let i=0;i<n;i++){const a=r()*6.2832,s=.05+r()*.26,v=(26+r()*20)*e.r/30;fwStar({x:e.lx,y:.5,z:e.lz,c:i%3?e.c:e.c2,c2:e.c2,q:e.q},e.t+r()*.10,[Math.cos(a)*s*v,v,Math.sin(a)*s*v],1.8+r()*.8,1.15,7,.04,.85,9);}},
  /* a picture, facing the square */
  pat(e,r){const P_=fwPat(e.p),k=2.1,n=P_.length,step=Math.max(1,n/(FWP/3.4));for(let i=0;i<n;i+=step){const[u,v]=P_[Math.floor(i)];fwStar(e,e.t,[u*e.r*k*(e.f||1),v*e.r*k,(r()-.5)*1.4],4.4+r()*.4,1.25,3,.05,k,1.0);}}};
/* pictures, as strokes: [x,y] lists, smoothed over and laid out in even steps. A bit unsteady, the way they are */
const FWPIC={
  cup:[[[-.75,.35],[-.70,-.15],[-.45,-.52],[.35,-.52],[.60,-.15],[.65,.35],[-.75,.35]],[[.64,.22],[.95,.20],[.98,-.12],[.56,-.22]],[[-1.0,-.72],[-.05,-.82],[.92,-.72]],[[-.35,.55],[-.22,.72],[-.40,.88],[-.26,1.05]],[[.10,.55],[.24,.72],[.06,.88],[.20,1.05]]],
  marmot:[[[-.55,-.75],[-.72,-.1],[-.62,.45],[-.30,.80],[.30,.80],[.62,.45],[.72,-.1],[.55,-.75],[0,-.95],[-.55,-.75]],[[-.52,.62],[-.66,.90],[-.36,.86]],[[.52,.62],[.66,.90],[.36,.86]],[[-.30,.28],[-.22,.28]],[[.22,.28],[.30,.28]],[[-.14,.02],[.14,.02],[0,-.12],[-.14,.02]],[[-.11,-.24],[-.11,-.50],[.11,-.50],[.11,-.24],[-.11,-.24]],[[0,-.24],[0,-.50]]],
  fish:[[[-.95,.02],[-.50,.42],[.05,.48],[.48,.16],[.95,.52],[.80,0],[.95,-.50],[.48,-.14],[.05,-.46],[-.50,-.40],[-.95,.02]],[[-.60,.12],[-.52,.12]],[[-.20,.34],[-.08,0],[-.20,-.32]],[[-1.0,.62],[-1.05,.72]],[[-1.12,.90],[-1.06,1.0]]],
  gourd:[[[-.10,.62],[-.34,.38],[-.22,.10],[-.66,-.22],[-.62,-.72],[0,-.95],[.62,-.72],[.66,-.22],[.22,.10],[.34,.38],[.10,.62],[-.10,.62]],[[0,.62],[.04,.86],[.22,.98]],[[-.36,-.28],[-.24,-.18],[-.14,-.30]],[[.14,-.30],[.24,-.18],[.36,-.28]],[[-.34,-.52],[0,-.70],[.34,-.52]]],
  kettle:[[[-.62,-.70],[-.72,-.10],[-.40,.32],[.40,.32],[.72,-.10],[.62,-.70],[-.62,-.70]],[[.66,-.30],[.98,.02],[1.08,.30]],[[-.50,.30],[-.40,.80],[.40,.80],[.50,.30]],[[-.10,.40],[.10,.40]],[[1.10,.48],[1.20,.62],[1.08,.76],[1.18,.90]]],
  lantern:[[[-.30,.60],[-.68,.22],[-.68,-.22],[-.30,-.60],[.30,-.60],[.68,-.22],[.68,.22],[.30,.60],[-.30,.60]],[[0,.60],[0,-.60]],[[-.26,.58],[-.36,0],[-.26,-.58]],[[.26,.58],[.36,0],[.26,-.58]],[[0,.60],[0,.95]],[[-.12,-.62],[-.14,-1.0]],[[0,-.62],[0,-1.08]],[[.12,-.62],[.14,-1.0]]],
  0:[[[-.4,.7],[.4,.7],[.5,.5],[.5,-.5],[.4,-.7],[-.4,-.7],[-.5,-.5],[-.5,.5],[-.4,.7]]],1:[[[-.25,.45],[.05,.72],[.05,-.7]],[[-.3,-.7],[.4,-.7]]],2:[[[-.48,.42],[-.3,.7],[.3,.7],[.5,.42],[.4,.05],[-.5,-.7],[.52,-.7]]],3:[[[-.45,.7],[.45,.7],[0,.12],[.4,-.05],[.5,-.38],[.25,-.7],[-.45,-.62]]],4:[[[.22,-.72],[.22,.7],[-.52,-.25],[.52,-.25]]],5:[[[.45,.7],[-.4,.7],[-.45,.05],[.2,.12],[.5,-.25],[.25,-.68],[-.45,-.62]]],6:[[[.38,.68],[-.2,.45],[-.5,-.2],[-.25,-.7],[.25,-.7],[.5,-.3],[.2,.05],[-.42,-.08]]],7:[[[-.5,.7],[.5,.7],[-.1,-.72]]],8:[[[0,.04],[-.42,.32],[-.25,.7],[.25,.7],[.42,.32],[0,.04],[-.5,-.32],[-.28,-.72],[.28,-.72],[.5,-.32],[0,.04]]],9:[[[.45,.1],[-.2,0],[-.48,.35],[-.22,.7],[.25,.7],[.48,.35],[.42,-.2],[-.1,-.72]]]};
const _fwp={};
function fwPat(k){if(_fwp[k])return _fwp[k];const S=FWPIC[k],L=S.map(s=>{let q=0;for(let i=1;i<s.length;i++)q+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);return q;}),T=L.reduce((a,b)=>a+b,0),n=String(k).length===1?70:122,o=[];
  S.forEach((s,j)=>{const m=Math.max(1,Math.round(n*L[j]/T));let i=1,d=0;for(let q=0;q<=m;q++){const w=L[j]*q/m;while(i<s.length-1&&d+Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1])<w){d+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);i++;}const e=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1])||1,t=clamp((w-d)/e,0,1);o.push([lerp(s[i-1][0],s[i][0],t),lerp(s[i-1][1],s[i][1],t)]);}});return _fwp[k]=o;}

/* one up. t: the time now, so that whatever's already over isn't bothered with */
const FWRISE=1.75;
function fwShell(e,t){const r=mulberry(Math.floor(e.s*1e5)+3),L=e.k==='willow'?6.6:e.k==='pat'?5:4.6;if(e.t+L<t)return;
  fwSlot(e.t+L,()=>{
    if(e.k!=='mine'&&!e.low){/* on its way up: a thread of gold, slowing as it gets there */const R=FWRISE,H=e.y-1,vy=2*H/R,g=vy/R;_fwc.setRGB(.95,.62,.30);for(let j=0;j<13;j++)fwPut(e.lx,1,e.lz,e.t-R,(e.x-e.lx)/R,vy,(e.z-e.lz)/R,R,_fwc,1.0-j*.05,j*.028,0,g,0,_fwc,.75*(1-j/13));}
    FWK[e.k](e,r);
    if(e.k!=='mine'){const n=GFX.q?5:2;for(let i=0;i<n;i++){const d=fwDir(i,n,e.s),v=e.r*.55;fwPut(e.x,e.y,e.z,e.t+.10+i*.03,d[0]*v,d[1]*v*.6+1.5,d[2]*v,7.5+r()*3,_fwc.copy(e.c).lerp(_fcW,.55),e.r*.62,0,1.1,.25,1,_fwc);}fwPut(e.x,e.y,e.z,e.t,0,0,0,1.5,e.c,e.r*2.6,0,0,0,4,e.c2);}});
  if(e.t>t-.5){FWORK.light.push({t:e.t,c:e.c,k:(e.k==='mine'?.45:e.k==='pat'?.7:1)*e.r/30});FWORK.bang.push({t:e.t,x:e.x,y:e.k==='mine'?2:e.y,z:e.z,r:e.r,k:e.k});if(e.k!=='mine'&&e.s%1<.30)FWORK.bang.push({t:e.t-FWRISE,x:e.lx,y:20,z:e.lz,r:e.r,k:'whee'});}}
const _fcW=new THREE.Color(1,1,1),fwC=h=>{const c=new THREE.Color(h);return c;};

/* ---- small things ---- */
/* a bottle: froth and one cork. p in the square's space, t when */
function fwSpray(p,t,seed){const r=mulberry(seed||7);_fwc.setRGB(1,.96,.84);fwSlot(t+2.6,()=>{for(let i=0;i<170;i++){const a=r()*6.2832,s=.10+r()*.42,v=3.4+r()*3.6;fwPut(p[0],p[1],p[2],t+Math.pow(r(),1.7)*1.3,Math.cos(a)*s*v,v,Math.sin(a)*s*v,.7+r()*.8,_fwc,.022+r()*.022,0,.5,9.8,7,_fwc);}_fwc.setRGB(.72,.50,.30);fwPut(p[0],p[1],p[2],t,(r()-.5)*3,12.5,(r()-.5)*3,2.5,_fwc,.055,0,.12,9.8,2,_fwc);});}
/* paper coming down over everybody. cs: colours; w,d how wide */
function fwPaper(t,cs,w,d,seed,cx,cz){const r=mulberry(seed||5),C=cs.map(fwC);for(let q=0;q<(GFX.q?2:1);q++)fwSlot(t+15,()=>{for(let i=0;i<FWP;i++){const c=C[Math.floor(r()*C.length)];fwPut((cx||0)+(r()*2-1)*w,9+r()*6,(cz||0)+(r()*2-1)*d,t+r()*5,(r()-.5)*2.4,.5-r(),(r()-.5)*2.4,7.5+r()*2.5,c,.10+r()*.06,0,1.5,1.9,2,c);}});}
/* the things that go on and on: sparklers at places p, and steady glows. t0,t1 when */
function fwEmbers(sp,gl){fwWrite(FWS*FWP,FWS*FWP+FWX,()=>{for(const q of sp){const r=mulberry(Math.floor(q.p[0]*91+q.p[2]*17));for(let i=0;i<64;i++){const d=fwDir(i,64,r()*6),v=.5+r()*1.7;_fwc.setRGB(q.t1-q.t0,0,0);fwPut(q.p[0],q.p[1],q.p[2],q.t0,d[0]*v,d[1]*v+.3,d[2]*v,.16+r()*.16,_fcW,.050,r(),1.2,2.2,3,_fwc);}fwPut(q.p[0],q.p[1],q.p[2],q.t0,0,0,0,q.t1-q.t0,_fcS,.75,0,0,0,6,_fcS,.8);}
    for(const q of gl){const c=fwC(q.c);fwPut(q.p[0],q.p[1],q.p[2],q.t0,0,0,0,q.t1-q.t0,c,q.r||.9,0,0,0,6,c,.55);}});}
/* a few sparks from a hand that moves: call it every frame */
function fwSparks(p,t,n,z){const a=FWS*FWP+FWX;for(let i=0;i<n;i++){const k=a+FWORK.sparkN++%FWR;const d=fwDir(Math.floor(Math.random()*40),40,t),v=.6+Math.random()*1.5;fwWrite(k,k+1,()=>fwPut(p[0],p[1],p[2],t,d[0]*v,d[1]*v+.3,d[2]*v,.24+Math.random()*.20,_fcS,z||.026,0,1.2,2.4,0,_fcS2));}}
const _fcS=new THREE.Color(1,.92,.66),_fcS2=new THREE.Color(1,.50,.16);

/* ---- the noise. A long way off it's late, and most of it's been left behind on the way ---- */
function fwBoom(d,pan,b){if(!audio||W.mute||!audio.ac)return;const ac=audio.ac,t=ac.currentTime+.01,ins=P.inside?.35:1,v=ins*.62*Math.min(1.15,b.r/30)/(1+d/210),far=clamp(d/2600,0,1),out=ac.createGain();out.gain.value=1;let last=out;if(ac.createStereoPanner){last=ac.createStereoPanner();last.pan.value=clamp(pan*.6,-.6,.6);out.connect(last);}last.connect(audio.sfxBus);
  if(v<.012)return;
  if(b.k==='whee'){if(d>500)return;const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(1500,t);o.frequency.exponentialRampToValueAtTime(2600,t+.5);o.frequency.exponentialRampToValueAtTime(900,t+1.5);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.030*ins,t+.1);g.gain.setTargetAtTime(0,t+1.0,.2);o.connect(g);g.connect(out);o.start(t);o.stop(t+2);return;}
  /* the real thing over the made up one: the crack close to, the roll from a long way off, and the crowd now and then */
  const rec=(n,k)=>{const l=SFX[n];if(!l||!l.length||k<.01||FWORK.busy>9)return false;l.at=performance.now();const q=ac.createBufferSource(),h=ac.createGain();q.buffer=l[Math.floor(Math.random()*l.length)];q.playbackRate.value=.9+Math.random()*.2;h.gain.value=k;q.connect(h);h.connect(out);FWORK.busy=(FWORK.busy||0)+1;q.onended=()=>FWORK.busy--;q.start(t);return true;};
  const nr=rec('ny-burst-near',v*1.3*(1-smooth(350,1100,d))),fr=rec('ny-burst-far',Math.min(.5,v*2.2)*smooth(350,1100,d)),had=nr||fr,cr=(b.k==='glit'||b.k==='cross')&&d<900&&rec('ny-crackle',v*.9);
  if(d<260&&b.r>26&&performance.now()>(FWORK.ooh||0)&&Math.random()<.4&&rec('ny-crowd-ooh',.5*ins))FWORK.ooh=performance.now()+13000;
  const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(b.k==='mine'?120:88,t);o.frequency.exponentialRampToValueAtTime(34,t+.34);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*1.1,t+.008+far*.03);g.gain.setTargetAtTime(0,t+.10,.13+far*.1);o.connect(g);g.connect(out);o.start(t);o.stop(t+1.4);if(!had){
  const s=skNoise('lowpass',lerp(2300,220,Math.pow(far,.5))*(P.inside?.4:1),.3);s.src.loop=false;s.g.disconnect();s.g.connect(out);s.g.gain.setValueAtTime(0,t);s.g.gain.linearRampToValueAtTime(v*.95,t+.006+far*.05);s.g.gain.setTargetAtTime(v*.16,t+.05,.07);s.g.gain.setTargetAtTime(0,t+.35,.45+far*.5);s.src.stop(t+3.2);}
  if(!cr&&(b.k==='glit'||b.k==='cross')&&d<900){const c=skNoise('bandpass',3600,1.1);c.src.loop=false;c.g.disconnect();c.g.connect(out);c.g.gain.setValueAtTime(0,t);for(let i=0;i<34;i++){const a=t+.45+i*.052+Math.random()*.03;c.g.gain.setValueAtTime(v*.42*Math.random()*(1-i/40),a);c.g.gain.linearRampToValueAtTime(0,a+.022);}c.src.stop(t+2.9);}}

/* ---- every frame ---- */
function fwOn(S,Y){if(!FWORK.m)fwMake();if(FWORK.S===S)return;FWORK.S=S;FWORK.slot.length=0;FWORK.light.length=FWORK.bang.length=0;fwWrite(0,FWN,()=>{});FWORK.m.position.set(S.x,Y,S.z);FWORK.m.rotation.y=S.th;FWORK.m.updateMatrixWorld(true);FWORK.m.visible=true;}
function fwOff(){if(!FWORK.S)return;FWORK.S=null;FWORK.m.visible=false;FWORK.light.length=FWORK.bang.length=0;}
const _fwA=new THREE.Color(),_fwH=new THREE.Color();
function fwTick(dt,t,live){const U=FWORK.u,night=FX.night.value;U.uT.value=t;U.uDay.value=1-smooth(.35,.85,night);U.uCalm.value=FWORK.calm?1:0;U.uPx.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));U.uW.value.set(Math.sin(FX.time.value*.02)*.8+.7,.05,.5);
  const S=FWORK.S,x=bodyX(),z=bodyZ(),e=camera.matrixWorld.elements;let r=0,g=0,b=0;const D=Math.hypot(S.x-x,S.z-z);
  /* seen from a long way off they'd be a few dots over the roofs, so they're drawn bigger the further you are, the way you remember them */U.uFar.value=smooth(350,2600,D);FWORK.m.scale.setScalar(1+1.5*U.uFar.value);FWORK.m.updateMatrixWorld(true);
  /* and in the water, where there's water: one more draw of the same points */FWORK.r.visible=S.k==='por'&&D<2200&&GFX.q>0&&night>.3;
  for(let i=FWORK.light.length-1;i>=0;i--){const q=FWORK.light[i],a=t-q.t;if(a>4){FWORK.light.splice(i,1);continue;}if(a<0)continue;const k=q.k*Math.min(1,a/.22)*Math.exp(-Math.max(0,a-.2)/1.05);r+=q.c.r*k;g+=q.c.g*k;b+=q.c.b*k;}
  /* never more than a soft glow, and it takes its time either way */const m=Math.max(r,g,b,1e-6),cap=Math.min(1,.95/m)*(FWORK.calm?.4:1),w=1-Math.exp(-(dt||.016)/(FWORK.calm?1.1:.20));_fwA.setRGB(r*cap,g*cap,b*cap);FWORK.L.lerp(_fwA,w);U.uG.value.copy(FWORK.L);FWORK.lit=1/(1+Math.pow(D/330,2));
  for(let i=FWORK.bang.length-1;i>=0;i--){const q=FWORK.bang[i],[X,Z]=SQS.W(S,q.x,q.z),dx=X-e[12],dz=Z-e[14],d=Math.hypot(dx,dz,q.y);if(t<q.t+d/343)continue;FWORK.bang.splice(i,1);if(live&&t-q.t-d/343<.4&&d<4200)fwBoom(d,(dx*e[0]+dz*e[2])/(Math.hypot(dx,dz)||1),q);}
  fwFlush();}
/* the light on everything else: people, houses, the ground. The lamp in the sky is only borrowed, and given back as it was */
{const f=stormTick;stormTick=function(dt,live){f(dt,live);const on=FWORK.S&&FWORK.lit>.02,m=on?Math.max(FWORK.L.r,FWORK.L.g,FWORK.L.b)*FWORK.lit:0;if(m<.004){if(FWORK.held){hemi.color.copy(_fwH);FWORK.held=false;}return;}if(!FWORK.held){_fwH.copy(hemi.color);FWORK.held=true;}
  const k=Math.min(.75,m*1.3)*(P.inside?.35:1);_fwA.copy(FWORK.L).multiplyScalar(1/Math.max(FWORK.L.r,FWORK.L.g,FWORK.L.b));hemi.color.copy(_fwH).lerp(_fwA,k*.85);hemi.intensity+=.42*k*(.35+.65*FX.night.value);};}
/* the sky goes to dusk for a show, for whoever's near it, by however much FWORK.dusk says (js/newyear.js). Only the light: the clock, the shops, the boats and the
   trains don't notice, so it doesn't matter that a mate somewhere else still has the sun out */
{const f=applyTime,K=['top','hor','sunC'],B={},cp=()=>({top:skyU.top.value.clone(),hor:skyU.hor.value.clone(),sunC:skyU.sunC.value.clone(),hi:hemi.intensity,hg:hemi.groundColor.clone(),si:sun.intensity,sc:sun.color.clone(),fc:scene.fog.color.clone(),ff:scene.fog.far,fn:scene.fog.near});
 applyTime=function(h,rain){const k=FWORK.dusk;if(k<=.002)return f(h,rain);const n1=f(21.2,rain),b=cp(),n0=f(h,rain),a=cp();for(const q of K)skyU[q].value.copy(a[q]).lerp(b[q],k);hemi.intensity=lerp(a.hi,b.hi,k);hemi.groundColor.copy(a.hg).lerp(b.hg,k);sun.color.copy(a.sc).lerp(b.sc,k);scene.fog.color.copy(a.fc).lerp(b.fc,k);scene.fog.far=lerp(a.ff,b.ff,k);scene.fog.near=lerp(a.fn,b.fn,k);
  const d=skyU.sunD.value,y=lerp(d.y,-.42,k),up=d.y>0;if(up){d.y=y;d.normalize();skyU.moonD.value.copy(d).multiplyScalar(-1);sun.intensity=d.y>-.05?a.si*(1-k):b.si*smooth(.6,1,k);sun.position.copy(P.pos).addScaledVector(d.y>-.05?d:skyU.moonD.value,500);}else sun.intensity=lerp(a.si,b.si,k);
  const n=Math.max(n0,lerp(n0,n1,k));FX.night.value=n;for(const m of bMats)m.emissiveIntensity=.08+n*1.1;for(const m of neonMats)m.emissiveIntensity=.5+n*.8;lampHeadMat.color.setRGB(1,.86,.62).multiplyScalar(.45+n*.75);return n;};}
