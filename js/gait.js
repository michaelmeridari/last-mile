/* ---------- walking and running ----------
   How everybody drawn with makeCourier() gets about on foot: you, the one behind you with V, the one in the mirror and the other riders.
   courierWalk(c,ph,amp,wave) poses one. ph counts pi per step, and a foot comes down at every half pi and pi after that; amp is the pace as it's sent over
   the line (paceOf, paceV). Put the figure where it belongs first (c.g.position and rotation), and if you know what it's standing on, say so before you call:
     c.gv    metres a second along the floor, when it's known better than amp has it
     c.fm    [x,z] how far the floor itself has moved this frame (a deck, a train). Having it at all is what lets the feet stay where they're put:
             without it (a figure on a ride, in a shop window) they stand neatly under the hips, or tread to ph
     c.flat  the floor's level here and there's no asking surfaceH about it
     c.floor (x,z,y) => a floor of its own (the stairs at home)
     c.air   how far off the ground a jump has taken it
   A foot that's down stays exactly where it was put, in the world, till the body has gone by: that's what stops the sliding. The hips are only as high as
   the legs that are on the ground let them be. A foot in the air follows a leg (GT_W, GT_R: the thigh and the knee through a swing), so the heel comes up
   behind and the knee goes through first, starting from wherever it left and ending where it's going to land. */
/* the pace in the message: as it always was up to a jog, and the last bit of the same number for everything quicker */
const paceOf=v=>v<2.86?Math.max(0,v)/2.2:Math.min(1.5,1.3+(v-2.86)*.05),paceV=a=>a<=1.3?Math.max(0,a)*2.2:2.86+(a-1.3)*20;
const gtRun=v=>smooth(2.1,3.0,v);
/* how long a step is, in metres; k is 1 forwards and -1 backwards, when they're shorter */
const gaitL=(v,k)=>lerp(.36+.242*v,.30+.265*v,gtRun(v))*(k===undefined?1:lerp(.70,1,smooth(-1,.6,k)));
/* how far in front of the hips a foot comes down, and how far behind it leaves */
const gtA=v=>lerp(.20+.07*v,.165+.015*v,gtRun(v)),gtB=v=>lerp(.325+.15*v,.42+.046*v,gtRun(v));
const gtDuty=v=>(gtA(v)+gtB(v))/(2*gaitL(v));
/* where in ph to begin from standing still: one foot already under you, the other on its way */
const gaitStart=(v,ph)=>{const p=Math.PI/2+2*Math.PI*gtA(v)/(gtA(v)+gtB(v))*gtDuty(v),n=Math.ceil((ph-p)/Math.PI);return p+n*Math.PI;};
/* the middle of the right foot's time on the ground */
const gtMid=v=>Math.PI/2+Math.PI*gtDuty(v);
/* a swing, from the toe leaving to the heel landing: thigh forwards of straight down, and how bent the knee is, in degrees */
const gtLut=(U,T,K)=>{const n=48,o=new Float32Array((n+1)*2),f=(A,u)=>{let i=0;while(i<U.length-2&&u>U[i+1])i++;const g=j=>j<=0?(A[1]-A[0])/(U[1]-U[0]):j>=U.length-1?(A[j]-A[j-1])/(U[j]-U[j-1]):(A[j+1]-A[j-1])/(U[j+1]-U[j-1]),h=U[i+1]-U[i],t=(u-U[i])/h,q=t*t,w=q*t;return A[i]*(2*w-3*q+1)+g(i)*h*(w-2*q+t)+A[i+1]*(3*q-2*w)+g(i+1)*h*(w-q);};for(let i=0;i<=n;i++){o[i*2]=f(T,i/n)*Math.PI/180;o[i*2+1]=f(K,i/n)*Math.PI/180;}return o;};
const GT_W=gtLut([0,.2,.4,.6,.8,1],[-14,-1,15,25,27,22],[37,58,60,42,16,4]),GT_R=gtLut([0,.12,.28,.45,.62,.78,.9,1],[-27,-28,-9,20,44,49,40,31],[18,46,90,110,95,60,32,20]);
const _gtJ=[0,0];const gtLeg=(L,u)=>{const x=clamp(u,0,1)*48,i=Math.min(47,x|0),f=x-i;_gtJ[0]=L[i*2]+(L[i*2+2]-L[i*2])*f;_gtJ[1]=L[i*2+1]+(L[i*2+3]-L[i*2+1])*f;};
/* a boot: the toe is this far in front of the ankle, the heel this far behind, the sole this far below */
const GB_T=.163,GB_H=.061,GB_S=.10;
/* tipped by r (toe up is more than 0) with whichever end that leaves on the floor staying where it was: how far that takes the ankle forwards, and how high it is */
const gtOff=r=>r<0?GB_T*(1-Math.cos(r))-GB_S*Math.sin(r):-GB_H*(1-Math.cos(r))-GB_S*Math.sin(r),gtUp=r=>r<0?-GB_T*Math.sin(r)+GB_S*Math.cos(r):GB_H*Math.sin(r)+GB_S*Math.cos(r);
/* what's underfoot at x, z for somebody whose own floor is at y */
function gtFloor(c,x,z,y){if(c.flat)return y;const h=c.floor?c.floor(x,z,y):surfaceH(x,z,y+.05);const up=.62+Math.max(0,c.gr||0)*.6;return h>y-.62&&h<y+up?h:y;}
/* indoors: flat, but for the stairs at home, which are fourteen steps (hStair, homes.js) */
function gaitHome(x,z,y){const B=typeof HM!=='undefined'&&HM.cur,S=B&&B.stairs;if(!S||!HM.st)return y;const[u,v]=toLocal(B,x,z);if(u<S.x0-.3||u>S.x1+.3)return y;const t=(S.z0-v)/(S.z0-S.z1);return B.y+S.ya+(S.yb-S.ya)*clamp(Math.floor(t*14)+1,0,14)/14;}
/* set foot F down where it is (x, z in the figure's own space): how high it is there, and which way it slopes */
function gtSet(c,F,sc,cs,sn){const G=c.g.position,y=G.y-.01-(c.air||0);F.sl=F.sr=0;if(c.flat||!c.fm){F.wy=y;F.f0=true;return;}F.f0=false;
  const w=(a,b)=>gtFloor(c,G.x+(a*cs+b*sn)*sc,G.z+(b*cs-a*sn)*sc,y),fx=-Math.sin(F.yw),fz=-Math.cos(F.yw),h=w(F.x,F.z),t=w(F.x+fx*.12,F.z+fz*.12),b=w(F.x-fx*.05,F.z-fz*.05);
  if(Math.abs(t-b)>.075){/* a step, or a kerb: on whichever's higher */F.wy=Math.max(h,t);return;}F.wy=h;F.sl=Math.atan((t-b)/(.17*sc));const r=w(F.x-fz*.05,F.z+fx*.05);if(Math.abs(r-h)<.045)F.sr=Math.atan((r-h)/(.05*sc));}
/* like the other one: the figure in the mirror treads where you do */
function gaitAs(c,o){c.gv=o.gv;c.fm=o.fm;c.flat=o.flat;c.floor=o.floor;c.air=o.air;}
/* how far your own eyes go up and down, k being 0 when you've the movement of the view turned off. Twice a stride, in step with your feet, and no more than a hint */
const GAIT={k:0,dip:0,vy:0,hop:0};
function gaitEye(){const v=FT.gv||0,R=gtRun(v);return VIEWK.k*(GAIT.k*lerp(.010,-.021,R)*Math.cos(2*(FT.bob-gtMid(v)))-GAIT.dip);}
/* called from the walking in main.js with how far you got this frame: your stride goes by the ground you've covered */
function gaitGo(dt,dx,dz,sp){const d=Math.hypot(dx,dz);FT.mx=dx;FT.mz=dz;if(!(dt>0))return;const v=Math.min(sp,d/dt),on=v>.25;
  if(on){const k=(-Math.sin(FT.yaw)*dx-Math.cos(FT.yaw)*dz)/d;if(!FT.go){FT.gv=v;FT.gk=k;if(GAIT.k<.15)FT.bob=gaitStart(v,FT.bob);}else{FT.gv=lerp(FT.gv,v,Math.min(1,dt*7));FT.gk=lerp(FT.gk,k,Math.min(1,dt*9));}
    if(!FT.hop)FT.bob+=Math.min(d,sp*dt)*Math.PI/gaitL(FT.gv,V3.on&&V3.k>.02?1:FT.gk);}
  FT.go=on;}
function gaitTick(dt){if(!(dt>0))return;GAIT.k=lerp(GAIT.k,FT.go&&!FT.hop?1:0,Math.min(1,dt*8));
  /* knees give when you land */if(GAIT.hop>0&&!(FT.hop>0))GAIT.vy=.42;GAIT.hop=FT.hop||0;GAIT.vy-=(GAIT.dip*190+GAIT.vy*21)*dt;GAIT.dip=clamp(GAIT.dip+GAIT.vy*dt,0,.05);}

/* the rest of it: the trunk, the arms and what to do with yourself when you're standing about (breathing, weight on one leg then the other, a look round, a tug at a glove) */
const _gtE=new THREE.Vector3();
const gtFoot=()=>({x:0,z:0,yw:0,wy:0,sl:0,sr:0,dn:true,r:0,ax:0,ay:0,az:0,sx:0,sy:0,sz:0,sr0:0,u0:0,st:0,ny:0,sa:false,f0:true,q:0});
function courierWalk(c,ph,amp,wave){if(c.sit){c.gF=null;courierSit(c);return;}if(clubPose(c)){c.gF=null;return;}   /* dancing: club.js */
  c.onFoot=true;const tm=FX.time.value,fresh=c.tm===undefined||!c.gF,dt=fresh?0:clamp(tm-c.tm,0,.1);c.tm=tm;
  const g=c.g,G=g.position,ry=g.rotation.y,sc=g.scale.x||1,cs=Math.cos(ry),sn=Math.sin(ry),F=c.gF||(c.gF=[gtFoot(),gtFoot()]),lock=!!c.fm;
  /* ---- how far, and which way, over the floor ---- */
  let mx=0,mz=0,dy=0;if(!fresh&&lock){const wx=G.x-c.px-c.fm[0],wz=G.z-c.pz-c.fm[1];mx=(wx*cs-wz*sn)/sc;mz=(wx*sn+wz*cs)/sc;dy=Math.atan2(Math.sin(ry-c.pr),Math.cos(ry-c.pr));}c.px=G.x;c.pz=G.z;c.pr=ry;
  const jump=Math.hypot(mx,mz)>1.2||lock&&!c.flat&&Math.hypot(c.fm[0],c.fm[1])>.5;if(jump)mx=mz=dy=0;const m=Math.hypot(mx,mz),vT=c.gv!==undefined?c.gv:paceV(amp),go=amp>.12&&vT>.25;
  if(go){if(!c.go&&(c.mb||0)<.15)c.v=vT/sc;else c.v+=(vT/sc-c.v)*Math.min(1,dt*(c.gv!==undefined?20:9));}else if(c.v===undefined)c.v=1.4;const v=c.v,R=gtRun(v);
  c.mb=fresh?go?1:0:c.mb+((go?1:0)-c.mb)*Math.min(1,dt*(go?11:8));if(c.mb<.004)c.mb=0;const a=c.mb,I=1-smooth(0,.8,a);
  /* the way you're going, from the way you're facing: 0 forwards, half pi to the left */
  const al=go&&m>1e-4&&lock?Math.atan2(-mx,-mz):0;if(!go||fresh)c.al=go?al:c.al||0;if(go){if(!c.go)c.al=al;else c.al+=Math.atan2(Math.sin(al-c.al),Math.cos(al-c.al))*Math.min(1,dt*12);c.al=Math.atan2(Math.sin(c.al),Math.cos(c.al));}
  /* going sideways, the hips turn most of the way there and the chest a little */
  {const b=Math.abs(c.al)>(c.bk?1.60:1.92);c.bk=b;}const fold=c.bk?c.al-Math.sign(c.al)*Math.PI:c.al,kf=Math.cos(c.al);
  let hy=clamp(fold*.62,-.95,.95)*a;if(!go&&lock)hy+=clamp((F[0].yw+F[1].yw)*.35,-.6,.6)*(1-a);c.hy=fresh?hy:c.hy+(hy-c.hy)*Math.min(1,dt*10);const ps=c.hy,k=Math.cos(c.al-ps)*(c.bk&&Math.cos(c.al-ps)>0?-1:1);c.fw=kf<-.3?-1:1;
  /* what skirts and torches go by: 0 standing, .86 walking, up to 1.35 at a run */c.a=a*Math.min(1.35,v<2.86?v/2.2:1.3+(v-2.86)*.025);c.ph=ph;c.lp=ph;c.go=go;
  const p=ph,L=gaitL(v,k),D=gtDuty(v),T=2*L*D,A=T*lerp(.5,gtA(v)/(gtA(v)+gtB(v)),smooth(-.4,.8,k)),B=T-A,mid=Math.PI/2+Math.PI*D,sw=Math.cos(p-mid)*a,s1=Math.sin(p)*a*(k<0?-.6:1),bb=Math.cos(2*(p-mid))*a;
  /* speeding up, slowing down, uphill and round a bend */
  const spd=go?vT/sc:0;if(fresh){c.gs=spd;c.ac=0;c.om=0;c.gr=0;c.sq=c.sv=0;c.cl=0;c.py=G.y;}if(dt>0){c.gs+=(spd-c.gs)*Math.min(1,dt*7);c.ac+=((spd-c.gs)*7-c.ac)*Math.min(1,dt*14);c.om+=(clamp(dy/dt,-6,6)-c.om)*Math.min(1,dt*7);
    if(!c.flat&&lock&&m>.004&&!c.air)c.gr+=(clamp((G.y-c.py)/sc/m,-.6,.6)-c.gr)*Math.min(1,dt*5);else c.gr*=1-Math.min(1,dt*4);}c.py=G.y;
  const air=c.air||0,fp=c.fp,ac=clamp(c.ac*.011,-.13,.15)*(k<0?-1:1),gr=c.gr*a;
  const ws=clamp(2.6*Math.sin(tm*.33+c.seed),-1,1)*I*(fp?.2:1);   /* under your own eyes, which stay put, only a hint of it */
  /* nobody kicks their heels up as high in a long skirt */
  const kick=c.skirt?lerp(1,.60,smooth(.40,.62,c.skirt.S.L)):1;
  /* ---- the feet that are down ---- */
  const dx=-Math.sin(c.al),dz=-Math.cos(c.al),rx=Math.cos(ps),rz=-Math.sin(ps),wd=lerp(.088,.045,R),cdy=Math.cos(dy),sdy=Math.sin(dy),ground=G.y-.01-air;
  if(c.jy===undefined||air<=.02){if(c.jp&&air<=.02){c.sv=-1.15;c.jp=false;}}if(air>.02&&!c.jp){c.jp=true;c.js=Math.sin(p)>=0?1:-1;}c.jy=air;
  if(dt>0){c.sv+=(-c.sq*210-c.sv*19)*dt;c.sq=clamp(c.sq+c.sv*dt,-.13,.03);}
  for(const i of[0,1]){const s=i?1:-1,f=F[i];
    if(f.dn&&lock&&!fresh&&!jump){const X=f.x-mx,Z=f.z-mz;f.x=X*cdy-Z*sdy;f.z=X*sdy+Z*cdy;f.yw-=dy;}
    f.un=Math.max(0,-s*ws);let q=(p-Math.PI/2)/(2*Math.PI)+(i?0:.5);q-=Math.floor(q);f.q=q;
    const home=()=>{f.x=s*lerp(.078,.100+f.un*.010,I);f.z=0;f.yw=-s*.19*I;};
    if(c.jp){f.dn=false;f.sa=false;continue;}
    if(go){f.st=0;const e=A-q/D*(A+B),ix=s*wd*rx+e*dx,iz=s*wd*rz+e*dz;
      if(q<D){if(fresh||jump||!lock){f.dn=true;f.x=ix;f.z=iz;f.yw=ps-s*.06;f.r=0;if(fresh||jump)gtSet(c,f,sc,cs,sn);}
        else if(!f.dn){f.dn=true;if(f.fly){f.yw=f.yt;f.x=f.lx;f.z=f.lz;}else{/* it was only shuffling */f.x=f.ax;f.z=f.az;}f.fly=false;gtSet(c,f,sc,cs,sn);}
        /* only if it's hopelessly out of place does it get dragged along */
        if(lock){const ex=f.x-ix,ez=f.z-iz,l=Math.hypot(ex,ez),w=(1-Math.min(1,.16/(l+1e-6)))*Math.min(1,dt*9);f.x-=ex*w;f.z-=ez*w;}
        const w=q/D,b=Math.max(0,k),h=lerp(.62+.20*Math.min(1.9,v),1.22,R)*Math.pow(smooth(lerp(.46,.34,R),1.04,w),1.35)*b,t=lerp(.30,.07,R)*(1-smooth(0,lerp(.20,.12,R),w))*b-.38*(1-smooth(0,.3,w))*(1-b);
        f.r=lerp(f.r,t-h,fresh||!lock?1:Math.min(1,dt*40));f.sa=true;}
      else if(f.dn||f.sa||fresh){f.dn=false;f.sa=false;f.u0=fresh?-1:(q-D)/(1-D);f.lift=true;}}
    else{/* standing: each foot stays where it is till it's a good way off, and then it takes a small step */
      if(fresh||jump||!lock&&a<.02){home();f.dn=true;f.st=0;f.r=0;f.yt=f.yw;gtSet(c,f,sc,cs,sn);}
      else{const o=F[1-i],tx=s*.100,ex=tx-f.x,ez=-f.z,far=Math.hypot(ex,ez),tw=Math.abs(-s*.19-f.yw),busy=o.st>0&&o.st<.75;
        if(f.dn){f.r+=(-f.un*.10-f.r)*Math.min(1,dt*10);if((far>.065||tw>.55)&&(!busy||tw>1.5||far>.5)){f.dn=false;f.sa=false;f.st=1e-3;f.lift=true;f.u0=0;}}
        else if(!(f.st>0)){f.st=1e-3;f.lift=true;f.u0=0;}
        if(f.st>0){f.st+=dt/.30;if(f.st>=1){f.st=0;f.dn=true;f.x=tx;f.z=0;f.yw=-s*.19;f.r=0;gtSet(c,f,sc,cs,sn);}}}}
    if(f.dn){f.ly=c.flat||!lock?-air/sc:(f.wy-ground)/sc-air/sc;if(Math.abs(f.ly)>1)gtSet(c,f,sc,cs,sn),f.ly=(f.wy-ground-air)/sc;const o=gtOff(f.r);f.ax=f.x-Math.sin(f.yw)*o;f.az=f.z-Math.cos(f.yw)*o;f.ay=f.ly+gtUp(f.r);}}
  /* ---- the hips and the chest ---- */
  const fk=fp?.62:1,x=sw*lerp(.022,.012,R)+ws*.028,z=(R*.02+Math.max(0,ac)*.10)*a;
  let y=1.0235-.007*Math.abs(ws)+/* a walk's highest over the standing leg, a run's lowest there and highest in the air */a*lerp(-.012,-.031,R)+bb*lerp(.012,-.0385,R)*fk+c.sq-Math.abs(gr)*.05;
  const yw=ps+s1*lerp(.10,.15,R),rl=sw*lerp(.050,.060,R)-ws*-.055;
  /* the legs on the ground are only so long */
  {let mn=0;for(const i of[0,1]){const s=i?1:-1,f=F[i];if(!f.dn)continue;const hx=x+s*.088*Math.cos(yw)-f.ax,hz=z-s*.088*Math.sin(yw)-f.az,h=f.ay+Math.sqrt(Math.max(.10,lerp(.7885,.7744,R)-hx*hx-hz*hz))+.035-s*.088*Math.sin(rl);mn=Math.min(mn,h-y);}mn=Math.max(mn,-.22);c.cl=fresh?mn:c.cl+(mn-c.cl)*Math.min(1,dt*(mn<c.cl?30:16));y+=c.cl;}
  if(c.jp)y+=.01;c.cb=fresh?(c.carry?1:0):c.cb+((c.carry?1:0)-c.cb)*Math.min(1,dt*9);const cr=1-.75*c.cb;
  const lean=.015*I+a*lerp(.035+.012*v,.115+.020*(v-3),R)*(k<0?-.35:1)+ac*(fp?.55:1)+clamp(gr*.42,-.10,.20)+R*a*.022*Math.sin(2*(p-mid)+.6)-c.sq*1.1,bank=clamp(c.om*v*.011,-.13,.13)*a;
  courierTrunk(c,x,y,z,fp?Math.min(lean,.21):lean*(1-.45*c.cb),(ps*.30-s1*lerp(.11,.235,R)*(fp?.75:1))*(c.cb>.01?cr:1)+I*(fp?.006:.03)*Math.sin(tm*.27),-sw*.020+bank-ws*.030,yw,rl+bank*.4);
  /* ---- the feet that aren't ---- */
  for(const i of[0,1]){const s=i?1:-1,f=F[i];
    if(!f.dn){_gtE.set(s*.088,-.015,0).applyMatrix4(c.pelvis.matrix);const H=_gtE;
      if(c.jp){/* off the ground: tucked up at the top of it, reaching for the floor on the way down */const q=smooth(.02,.45,air/sc),e=(s===c.js?.20:-.24)*Math.max(q,.7*a)*(.35+.65*a)*(a>.3&&k<0?-1:1),l=lerp(.885,.66+(s===c.js?0:.05),q),X=H.x+s*.02+dx*e*a,Z=H.z+dz*e*(a>.05?1:0)-(1-a)*.10*q;
        const w=fresh?1:Math.min(1,dt*18),fl=-air/sc,r=-.55*q*(s===c.js?.4:1.5);f.r+=(r-f.r)*w;const Y=Math.max(fl+gtUp(f.r),H.y-Math.sqrt(Math.max(.1,l*l-e*e)));f.ax+=(X-f.ax)*w;f.az+=(Z-f.az)*w;f.ay+=(Y-f.ay)*Math.min(1,w*1.6);f.ay=Math.max(f.ay,fl+gtUp(f.r));f.yw+=(-s*.08-f.yw)*w;f.x=f.ax;f.z=f.az;f.lx=f.x;f.lz=f.z;f.yt=f.yw;f.lift=true;f.sa=f.fly=true;}
      else if(go){const u=clamp((f.q-D)/(1-D),0,1);
        /* the leg itself */
        let ax,ay,az,r;const w=smooth(.05,.6,k);{gtLeg(GT_W,u);let t=_gtJ[0]*(.55+.24*Math.min(1.9,v)),n=_gtJ[1]*(.70+.16*Math.min(1.9,v));gtLeg(GT_R,u);const e=clamp((v-3)/2,0,1.2);t=lerp(t,_gtJ[0]*lerp(.80,1,e),R);n=lerp(n,_gtJ[1]*lerp(.76,1,e)*kick,R);
          const h=t-n,q=LEG[0]*Math.sin(t)+LEG[1]*Math.sin(h);ax=H.x+dx*q;az=H.z+dz*q;ay=H.y-LEG[0]*Math.cos(t)-LEG[1]*Math.cos(h);r=h-lerp(.20,.42,R)*(1-smooth(.2,.75,u))+.06*smooth(.5,.9,u);}
        /* backwards it goes the short way, low down */
        if(w<1){const q=lerp(-B,A,smooth(0,1,u)),X=s*wd*rx+q*dx,Z=s*wd*rz+q*dz,Y=GB_S+(.07+.05*Math.min(3,v))*Math.sin(Math.PI*u);ax=lerp(X,ax,w);az=lerp(Z,az,w);ay=lerp(Y,ay,w);r=lerp(-.25*Math.sin(Math.PI*u)-.38*smooth(.6,1,u),r,w);}
        if(f.lift){f.lift=false;if(f.u0<0||!lock&&fresh){f.sx=f.sy=f.sz=f.sr0=0;f.u0=0;}else{f.sx=f.ax-ax;f.sy=f.ay-ay;f.sz=f.az-az;f.sr0=f.r-r;f.u0=u;}f.ny=f.ck=undefined;f.yl=f.yw;}
        const o=1-smooth(f.u0,Math.min(1,f.u0+lerp(.5,.36,R)),u);ax+=f.sx*o;ay+=f.sy*o;az+=f.sz*o;r+=f.sr0*o;f.yt=ps-s*.06;f.yw=lerp(f.yl,f.yt,smooth(0,.6,u));
        /* and where it's going to land */
        const b=Math.max(0,k),lr=lerp(.30,.07,R)*b-.38*(1-b),x0=s*wd*rx+A*dx,z0=s*wd*rz+A*dz,e=smooth(lerp(.30,.62,R),1,u);f.lx=x0;f.lz=z0;
        if(f.ny===undefined&&u>.35&&lock&&!c.flat){const n=T*0+(1-u)*(1-D)*2*L*sc,X=G.x+(x0*cs+z0*sn)*sc+(dx*cs+dz*sn)*n,Z=G.z+(z0*cs-x0*sn)*sc+(dz*cs-dx*sn)*n;f.ny=gtFloor(c,X,Z,ground);f.nx=0;}
        let ly=0;if(f.ny!==undefined&&!c.flat&&lock)ly=(f.ny-ground)/sc-c.gr*(1-u)*(1-D)*2*L;
        if(e>0){const o=gtOff(lr);let X=x0-Math.sin(f.yt)*o,Y=ly+gtUp(lr),Z=z0-Math.cos(f.yt)*o;
          /* what the leg would do by itself at the very end, from where the hips are now: the difference is taken up on the way */
          ax+=(X-ax)*e*e;az+=(Z-az)*e*e;ay+=(Y-ay)*e*e;r=lerp(r,lr,e*e);}
        /* clear of the ground, and of the step in front */
        const fl=Math.max(lerp(f.ly||0,ly,smooth(.1,.5,u)),u>.35?ly*smooth(.35,.55,u):-9)+gtUp(r)+.034*Math.sin(Math.PI*u);ay=Math.max(ay,fl);
        /* going up steps: over each of them, not through */if(lock&&!c.flat&&(c.gr>.25||ly-(f.ly||0)>.10)){const w=(q)=>{const a=ax-Math.sin(f.yw)*q,b=az-Math.cos(f.yw)*q;return gtFloor(c,G.x+(a*cs+b*sn)*sc,G.z+(b*cs-a*sn)*sc,ground+.35);},h=(Math.max(w(.17),w(0))-ground)/sc;f.ck=f.ck===undefined?f.ly||0:f.ck+(h-f.ck)*Math.min(1,dt*32);if(h<.95)ay=Math.max(ay,f.ck+gtUp(r)+.01);}
        /* running, a leg never quite straightens: it comes down with some give in it */if(R>0){const X=ax-H.x,Y=ay-H.y,Z=az-H.z,l=Math.hypot(X,Y,Z),m=lerp(.8923,.880,R);if(l>m){const q=m/l;ax=H.x+X*q;ay=H.y+Y*q;az=H.z+Z*q;}}
        /* and not up by your ears: on the way down the ground it left is a good way above where you are now */ay=Math.min(ay,H.y-lerp(.40,.30,R));f.ax=ax;f.ay=ay;f.az=az;f.r=r;f.fly=true;}
      else{/* a small step to where it ought to be */const u=clamp(f.st,0,1);if(f.lift){f.lift=false;f.sx=f.ax;f.sy=f.ay;f.sz=f.az;f.sr0=f.r;f.yl=f.yw;f.hi=Math.min(.09,.03+.12*Math.hypot(f.ax-s*.1,f.az)+.03*Math.abs(f.yw+s*.19));}
        const e=smooth(0,1,u);f.yw=lerp(f.yl,-s*.19,e);f.ax=lerp(f.sx,s*.100,e);f.az=lerp(f.sz,0,e);f.r=lerp(f.sr0,0,e)-.20*Math.sin(Math.PI*u);f.ay=Math.max(lerp(f.sy,GB_S,e)+f.hi*Math.sin(Math.PI*u),gtUp(f.r));}}
    c.an[i].set(f.ax,f.ay,f.az);const on=f.dn?1:0;f.rs=fresh?on:(f.rs||0)+(on-(f.rs||0))*Math.min(1,dt*18);c.boot[i].rotation.set(f.r+f.sl*f.rs,f.yw,f.sr*f.rs,'YXZ');
    /* ---- the arms: swung from the shoulder against the legs, a moment behind it at the elbow; bent square for a run, loose for a walk ---- */
    const am=Math.min(1,v/1.7),fw=-s*Math.sin(p-.12)*a*(k<0?-.7:1),fe=-s*Math.sin(p-.55)*a*(k<0?-.7:1),qk=clamp((v-3)/2,0,1.2),jl=c.jp?smooth(.02,.4,air):0;
    let sh=.03*I+f.un*.03+lerp(fw*.35*am+.02*a,fw*lerp(.46,.66,qk)-.20*a,R)+ac*.8,el=.27+lerp(.06*a+.24*am*Math.max(0,fe),(1.32+.06*bb)*a+.24*fe,R),o=.105+lerp(-.02,.07,R)*a,q=.20+R*a*(.26+.14*fw);
    if(jl){sh+=jl*(s===c.js?-.25:.30);el+=jl*.35;o+=jl*.38;}
    const e=c.el[i],S=c.sho[i];e.set(s*Math.sin(o),-Math.cos(sh)*Math.cos(o),-Math.sin(sh)).normalize().multiplyScalar(ARM[0]).add(S);
    c.wr[i].set(s*(o*.5-q*Math.sin(el)),-Math.cos(sh+el),-Math.sin(sh+el)).normalize().multiplyScalar(ARM[1]).add(e);c.mitt[i].visible=true;}
  /* things to do with your hands: hold a parcel, wave, or see to a glove now and then */
  c.wb=fresh?(wave?1:0):c.wb+((wave&&!c.carry?1:0)-c.wb)*Math.min(1,dt*9);if(c.carry){c.cw=c.carry;c.cy=c.carryY;}
  const gt=(tm+c.seed*5+11)%27,gl=smooth(0,.7,gt)*(1-smooth(2.6,3.3,gt))*(I>.95?1:0)*(1-c.cb)*(1-c.wb)*(c.flG&&c.flG.visible||c.npG&&c.npG.visible?0:1);c.gl=fresh?0:(c.gl||0)+(gl-(c.gl||0))*Math.min(1,dt*6);
  const P1=c.pole||(c.pole=_V(0,0,0)),Q=c.tgt||(c.tgt=_V(0,0,0));
  for(const i of[0,1]){const s=i?1:-1;let k=0;
    if(c.gl>.004){k=c.gl;if(i)Q.set(x+.115,y+.085,-.235);else Q.set(x-.120+.022*Math.sin(gt*5),y+.125+.008*Math.sin(gt*5),-.215);c.wr[i].lerp(Q,k);P1.set(s*.7,-.6,.3);}
    if(i&&c.wb>.004){k=Math.max(k,c.wb);Q.set(c.sho[1].x+.17+.08*Math.sin(tm*8.5),c.sho[1].y+.37,c.sho[1].z-.12);c.wr[1].lerp(Q,c.wb);P1.set(.9,-.35,.1);}
    if(c.cb>.004){k=c.cb;Q.set(s*(c.cw+.030),c.cy-.02,-.40);c.wr[i].lerp(Q,k);P1.set(s*.35,-.7,.45);}
    if(c.grab&&c.grab[i]){k=1;c.wr[i].set(...c.grab[i]);P1.set(s*.8,-.5,.3);}   /* at a bench: shift.js */
    if(k){const e=bend(c.sho[i],c.wr[i],ARM[0],ARM[1],P1,c.j);if(k<.98){e.lerp(c.el[i],1-k);}courierArm(c,i,e);}else courierArm(c,i,c.el[i]);}
  courierLegs(c,.12,ps);
  /* your head stays level and looks where you're going, whatever the rest of you's up to */
  if(c.head){c.helmet.visible=false;c.face.visible=true;const gz=Math.sin(tm*.41+c.seed)*Math.sin(tm*.173+c.seed*2);c.head.rotation.set((-.03+.05*Math.sin(tm*.29+c.seed))*I-c.gl*.38-a*(.02+.05*R)-Math.max(0,ac)*.35,I*(1-c.gl)*.62*gz*Math.abs(gz)+(1-I)*(.10*gz*(1-R*.6)+clamp(c.om*.10,-.35,.35)),-ws*.02+bank*.5);c.shut.visible=(tm*.23+c.seed*.37)%1>.968;}
}
/* another rider on foot. What comes over the line is the pace they set off at and whether they're in the air (the 2 in p[8], coop.js); the steps themselves are made here,
   out of the ground they're seen to cover, so their feet don't slide either, and there's nothing more to send */
function mateGait(m,s,dt){const c=m.walk,G=c.g.position,b=s.ffer>=0?BOATS[s.ffer]:null,fm=m.fm||(m.fm=[0,0]),tr=s.tf>=0;G.set(m.fx,m.fy,m.fz);c.g.rotation.y=m.fyaw;
  fm[0]=b?b.dx||0:0;fm[1]=b?b.dz||0:0;c.air=0;c.floor=null;c.flat=!!(b||tr||s.inside);
  if(m.gx===undefined||!(dt>0)){m.gx=m.fx;m.gz=m.fz;m.rv=0;m.go=false;m.gk=1;m.gv=1.4;c.fm=dt>0?fm:c.fm;c.gv=m.go?m.gv:0;return;}
  let dx=m.fx-m.gx-fm[0],dz=m.fz-m.gz-fm[1],d=Math.hypot(dx,dz);m.gx=m.fx;m.gz=m.fz;const sent=s.walk>.1?paceV(s.walk):0;m.idle=sent?0:(m.idle||0)+dt;
  if(tr){/* in a train: by what they say */m.go=sent>0;if(m.go){m.gv=sent;m.ph+=sent*dt*Math.PI/gaitL(sent);}c.fm=undefined;c.gv=m.go?m.gv:0;m.amp=m.go?paceOf(m.gv):0;return;}
  const v=d/dt;if(v>8.5||m.idle>.7&&v>.3){/* something's carrying them */fm[0]+=dx;fm[1]+=dz;d=0;m.rv=0;m.go=false;c.flat=true;}else m.rv+=(v-m.rv)*Math.min(1,dt*14);
  /* somebody whose game is older than this says 1.3 for every kind of run */const want=s.walk>1.285&&s.walk<1.305?Math.max(sent,Math.min(6,m.rv)):sent;
  if(m.go){if(m.rv<.35&&!sent||m.rv<.12)m.go=false;}else if(sent&&m.rv>.3){m.go=true;m.gv=want;m.gk=1;if((c.mb||0)<.15)m.ph=gaitStart(want,m.ph);}
  if(m.go&&d>1e-5){const k=(-Math.sin(m.fyaw)*dx-Math.cos(m.fyaw)*dz)/d;m.gk=lerp(m.gk,k,Math.min(1,dt*9));if(want)m.gv=lerp(m.gv,want,Math.min(1,dt*8));}
  if(s.raw&&Array.isArray(s.raw.p)&&s.raw.p[8]===2){const h=s.inside?.3:m.fy-surfaceH(m.fx,m.fz,m.fy);c.air=clamp(h,.03,.9);}else if(m.go)m.ph+=d*Math.PI/gaitL(m.gv,m.gk);
  c.fm=fm;c.gv=m.go?m.gv:0;m.amp=m.go?paceOf(m.gv):0;}
