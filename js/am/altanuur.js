/* ---------- Altanuur: the lie of the land, the roads and the plots ----------
   The high grass country, x 30000 to 56000, z -40000 to -22000: Norvale to the west, Dalmalio to the south, Yunhai to the east. One long
   road across it, three small towns on it, and otherwise quiet. Only sums and short lists here: everything you can see is in js/alland.js
   (ground, water, what grows, the sights), js/altown.js (towns, signs, borders, rooms) and js/alife.js (animals, cars), fetched as you come
   near. docs/ALTANUUR.md says what's where. Nobody starts here and nobody can be a citizen: it's a country for going through.
     ALSITES        ground kept level and clear: {x,z,y,hw,hd,b} (centre, height, half sizes, blend)
     alRaw(x,z)     the natural ground; ALF says what it found on the way
     alGround(x,z)  the ground as you stand on it, with every road's banks and cuttings
     alEdge(x,z)    metres to the edge of the nearest road, up to 60
     ALROADS, ALJ   its roads (those in Norvale and Dalmalio that lead to it as well), and the same by name
     alWater(x,z)   the level of the water at a spot, or null */
const ALB={x0:30000,x1:56000,z0:-40000,z1:-22000},ALGATE={x:56000,z:-30500,y:1080},alP=(e,n)=>[e*1000,-n*1000];
const ALTOWNS=[['Tavrin',37,27,.36,1014],['Merrukh',43.3,30.2,.32,1052],['Ondolai',49.1,29,.32,1086]].map(([name,e,n,r,y])=>({name,x:e*1000,z:-n*1000,R:r*1000,y}));
const ALLAKE={x:47350,z:-28350,rx:930,rz:700,y:1079};          /* the salt lake: a hand deep, and as flat as a plate */
const ALTARN={x:40560,z:-25350,rx:250,rz:170,y:0};                /* where the river gives up: reeds and cranes */
const ALDUNE={x:52350,z:-33400,R:1250};
const ALSTONES={x:49720,z:-28330,R:330};
const ALSPRING={x:43760,z:-31080,y:0};
/* the pass: a long bare ridge, north to south, and the one place it can be crossed */
const ALPASS={x:54100,z:-30330};
const alPassX=z=>54100+130*gnoise(z/1500+3,4.5)*smooth(100,900,Math.abs(z-ALPASS.z))+240*gnoise(z/5200,8.5)*smooth(1200,3500,Math.abs(z-ALPASS.z));
/* the height along the border with Yunhai: both countries keep to this at x 56000 */
const alEast=z=>lerp(1080,1080+40*(1+Math.sin(z/900))+20*Math.sin(z/310),smooth(110,260,Math.abs(z-ALGATE.z)));
function alLand(x,z){
  const n1=gnoise(x/5200+3.3,z/4300+8.1),n2=gnoise(x/1650+1,z/1650+4),n3=gnoise(x/520+7,z/520),n4=gnoise(x/140,z/140+2),e=smooth(30000,54000,x);
  let h=1004+92*e+62*n1+25*n2+6.5*n3+1.2*n4;
  /* long low ridges, all lying the same way, like something under a blanket */
  const a=x*.95+z*.31,b=z*.95-x*.31,r=1-Math.abs(gnoise(a/6100+2.2,b/1300+6.4));h+=78*smooth(.70,1,r)*(.65+.5*gnoise(a/2400,b/2400+9));
  for(const t of ALTOWNS){const d=Math.hypot(x-t.x,z-t.z);if(d<1350)h=lerp(h,t.y+2.4*n2+1.1*n3,smooth(1350,t.R*1.15,d));}
  /* the ridge with the pass in it */
  {const q=x-alPassX(z),A=Math.abs(q);if(A<1500){const gap=smooth(350,2300,Math.abs(z-ALPASS.z)),H=lerp(180,430,gap)+150*(ridges(x/1500+3,z/1500)-.45)*gap;h+=H*Math.pow(smooth(1500,60,A),1.35)+34*(ridges(x/330,z/330+4)-.42)*smooth(700,200,A)*smooth(60,260,Math.abs(z-ALPASS.z));}}
  /* snow peaks, far off to the north */
  {const m=smooth(-35600,-39300,z+gnoise(x/1900,4.5)*620);if(m>0){const wx=x+gnoise(x/2300,z/2300)*500,wz=z+gnoise(x/2300+40,z/2300)*500;h+=m*(260+1650*ridges(wx/4100+1.7,wz/4100+5.2)*(.75+.4*gnoise(x/7000,2.5)))+m*(ridges(x/520,z/520+5)-.45)*70;}}
  return h;}

/* ---- lines of water, kept in Tortanya's index (ttLine in tortanya.js): the river's middle, and the threads it's plaited from ---- */
const ALRIV=ttSpaced([[40.9,36.6],[40.6,35.2],[40.95,34],[40.7,32.8],[40.35,31.8],[40.42,30.8],[40.2,29.9],[40.05,29.05],[40.3,28.1],[40.75,27.2],[40.6,26.3],[40.56,25.55]],20);
/* how far each thread runs from the middle: s metres along */
const alBraid=(k,s)=>[-62,2,58][k]*(.72+.38*Math.sin(s/310+k*2.1))+13*Math.sin(s/93+k*1.7);
const ALTHREAD=[[],[],[]];
const ALCAN=ttSpaced([[44.42,28.62],[44.66,28.22],[44.98,27.98],[45.12,27.62],[45.42,27.32],[45.86,27.2],[46.08,26.92]],15);
const ALSLOT=ttSpaced([[45.05,27.86],[45.24,28.02],[45.32,28.24],[45.5,28.36],[45.6,28.56]],8);      /* a side canyon, just wide enough for a bike and a bit */
/* what alRaw found: e: metres out from ground that's drawn in fine squares (minus inside it), dr: how far the coarse ground sinks under
   those. gr: gravel, rk: red rock country, cut: 0 on the canyon's floor to 1 at its rim (2: not in it), sand, salt: metres in from the lake's edge */
const ALF={e:1e9,dr:0,lean:1,gr:0,rk:0,cut:2,sand:0,salt:-1e3,tarn:-1e3};
const alFine=(e,dr)=>{if(e<ALF.e)ALF.e=e;if(e<14&&dr>ALF.dr)ALF.dr=dr;};
const alMesa=(x,z)=>{const u=(x-45250)*.62-(z+27750)*.78,v=(x-45250)*.78+(z+27750)*.62,w=gnoise(x/420+3,z/420),r=Math.hypot(u/1480,v/760)+.16*w;return smooth(1.12,.62,r);};
/* one long wave after another, gentle on the windward side, steep on the other, with crests that wander */
function alDuneH(x,z,k){const w=gnoise(x/640+4,z/640),p=(x*.80-z*.60)/235+w*.85+.18*gnoise(x/170,z/170+3),i=Math.floor(p),f=p-i,A0=i=>17+9*hash2(i,31),A=(lerp(A0(i-1),A0(i),smooth(0,.12,f))+11*gnoise(x/520+8,z/520+1))*(.55+.45*smooth(-.35,.3,gnoise((x*.6+z*.8)/420,p*.6)));
  const s=f<.74?Math.pow(f/.74,1.5):1-smooth(.74,1,f);return k*(s*A+4*k);}
const alDuneK=(x,z)=>smooth(1,.55,Math.hypot((x-ALDUNE.x)/1.12,z-ALDUNE.z)/ALDUNE.R+.12*gnoise(x/380,z/380+6));
let ALBARE=false;      /* true while the roads work out their heights */
const ALSITES={};
function alRaw(x,z){let h=alLand(x,z);const F=ALF;F.e=1e9;F.dr=0;F.lean=1;F.gr=0;F.rk=0;F.cut=2;F.sand=0;F.salt=F.tarn=-1e3;
  /* the river: a broad shallow valley, a bed of gravel along the bottom of it, and three threads of water that can't decide */
  if(x>39000&&x<42000&&z>-37400&&z<-24700){const l=TTLG.get(ttLk(x,z));let riv=null,th=null;if(l)for(const e of l){const k=e.L.k;if(k!=='alriv'&&k!=='althr')continue;const q=ttNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i];if(k==='alriv')riv={d:q.d,y:lerp(a.y,b.y,q.t),w:lerp(a.w,b.w,q.t),k:lerp(a.k,b.k,q.t)};else{const hw=lerp(a.hw,b.hw,q.t),d=q.d-hw;if(!th||d<th.d)th={d,y:lerp(a.y,b.y,q.t),hw};}}
    if(riv&&riv.d<760){const m=riv.w+10*gnoise(x/70,z/70),t=clamp((riv.d-m)/620,0,1);h=lerp(h,lerp(riv.y+.75+.5*gnoise(x/27,z/27)+t*9,h,t*t*(3-2*t)),riv.k);F.gr=smooth(m+16,m-6,riv.d)*riv.k;F.lean=smooth(m-30,m+30,riv.d);
      if(th&&riv.k>.5){if(th.d<7)h=lerp(th.d<0?th.y-.18-.75*smooth(0,-th.hw,th.d):th.y+.10*th.d,h,smooth(2,7,th.d));alFine(th.d-20,1.3);}}}
  /* the red tableland and the canyon through it */
  if(x>43300&&x<47400&&z>-29700&&z<-25700){const k=alMesa(x,z);if(k>0){F.rk=smooth(0,.35,k);h+=52*k+5*gnoise(x/210,z/210)*k;}
    const l=TTLG.get(ttLk(x,z));if(l)for(const e of l){const c=e.L.k;if(c!=='alcan'&&c!=='alslot')continue;const q=ttNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i],s=lerp(a.s,b.s,q.t),y=lerp(a.y,b.y,q.t),end=c==='alcan'?smooth(0,170,s)*smooth(e.L.len,e.L.len-170,s):1,hw=c==='alcan'?21+9*gnoise(s/160,3.5)+30*(1-end):4.2+1.6*gnoise(s/50,8),H=h-y,W=c==='alcan'?lerp(150,clamp(H*.55,20,44),end):clamp(H*.30,5,15),t=(q.d-hw)/W;
      if(t>=1.15||H<1)continue;const u=clamp(t+(.05*gnoise(x/31,z/31)+.03*gnoise(x/11,z/11))*smooth(0,.1,t)*smooth(1.15,1,t),0,1),n=3,g=u*n,i=Math.min(n-1,Math.floor(g)),f=g-i,st=(i+.14*f+.86*smooth(.16,.66,f))/n;h=t<=0?y+.02*q.d:y+H*lerp(u*u*(3-2*u),st,smooth(10,26,H));if(H>10)F.cut=Math.min(F.cut,t<=0?0:u);alFine(q.d-hw-W-10,lerp(1.5,7,smooth(8,50,H)));F.lean=Math.min(F.lean,smooth(hw-2,hw+W*1.2,q.d));}}
  /* sand */
  {const k=Math.abs(x-ALDUNE.x)<1900&&Math.abs(z-ALDUNE.z)<1700?alDuneK(x,z):0;if(k>0){F.sand=smooth(0,.3,k);h=lerp(h,1112+(x-ALDUNE.x)*.012+4*gnoise(x/900,z/900),k*.8)+alDuneH(x,z,k);alFine((.10-k)*600,2.2);F.lean=lerp(1,.75,F.sand);}}
  /* the lake of salt */
  {const r=Math.hypot((x-ALLAKE.x)/ALLAKE.rx,(z-ALLAKE.z)/ALLAKE.rz);if(r<2.1){const m=(1-r)*ALLAKE.rz+36*gnoise(x/260,z/260)+10*gnoise(x/75,z/75);F.salt=m;h=m>0?ALLAKE.y-.06:Math.max(ALLAKE.y+.02-.012*m,lerp(ALLAKE.y-.018*m,h,smooth(-30,-640,m)));if(m>-26&&m<30)alFine(m>0?m-18:-m-14,.5);if(m>-20)F.lean=0;}}
  {const w=ALTARN,r=Math.hypot((x-w.x)/w.rx,(z-w.z)/w.rz);if(w.y&&r<2.6){const m=(1-r)*w.rz+16*gnoise(x/80,z/80);F.tarn=m;h=m>0?w.y-Math.min(2.2,.04+.04*m):lerp(w.y+Math.min(3,-.03*m),h,smooth(-20,-230,m));if(m>-10)F.lean=0;alFine(-m-14,1);}}
  for(const k in ALSITES){const s=ALSITES[k],dx=Math.abs(x-s.x)-s.hw,dz=Math.abs(z-s.z)-s.hd;if(s.y===undefined||dx>=s.b||dz>=s.b)continue;const d=dx>0&&dz>0?Math.hypot(dx,dz):Math.max(dx,dz,0);if(d<s.b){h=lerp(h,s.y,smooth(s.b,0,d));F.lean*=smooth(0,18,d);}}
  if(F.lean>0)h+=alLeant(x,z)*F.lean;
  /* down into Dalmalio's mountains, and past the end of those, to the sea */
  const S=lerp(-24000,-27200,smooth(42500,45500,x));if(z>S)h=lerp(h,dmRaw(x,z),smooth(S,-22000,z));
  if(x>55000)h=lerp(h,alEast(z),smooth(55000,56000,x));
  return h;}
/* the lie of the land leans towards the roads (as ttLean does). One sheet of numbers for the roads in all three countries: nvRaw and dmRaw ask it too */
const ALL={x0:24000,z0:-40400,n:812,m:626,s:40,S:null};
function alLean(r){const D=ALL,R0=r.cls==='alpath'?90:r.name==='K1'||r.cls!=='b'?200:420;if(!D.S)for(const k of'SWMC')D[k]=new Float32Array(D.n*D.m);
  for(let i=0;i<r.n;i+=2){const p=r.pts[i];if(p.br)continue;const R=R0>300?lerp(80,R0,smooth(0,900,p.s)):R0,d=p.y-.24-p.t0,i0=Math.max(0,Math.ceil((p.x-R-D.x0)/D.s)),i1=Math.min(D.n-1,Math.floor((p.x+R-D.x0)/D.s)),j0=Math.max(0,Math.ceil((p.z-R-D.z0)/D.s)),j1=Math.min(D.m-1,Math.floor((p.z+R-D.z0)/D.s));
    for(let j=j0;j<=j1;j++)for(let a=i0;a<=i1;a++){const e=Math.hypot(D.x0+a*D.s-p.x,D.z0+j*D.s-p.z);if(e>=R)continue;const w=smooth(R,30,e),q=w*w*w*w,k=j*D.n+a;D.S[k]+=q*d;D.W[k]+=q;if(w>D.M[k])D.M[k]=w;}}
  D.dirty=true;}
function alLeant(x,z){const D=ALL;if(!D.S||ALBARE)return 0;const u=(x-D.x0)/D.s+.5,v=(z-D.z0)/D.s+.5,i=Math.floor(u),j=Math.floor(v);if(i<1||j<1||i>=D.n-1||j>=D.m-1)return 0;
  if(D.dirty){D.dirty=false;for(let q=0;q<D.C.length;q++)D.C[q]=D.W[q]>1e-9?D.S[q]/D.W[q]*D.M[q]:0;}
  const C=D.C,k=j*D.n+i,p=k-D.n,q=k+D.n;if(!(C[k]||C[p]||C[q]||C[k-1]||C[k+1]||C[p-1]||C[p+1]||C[q-1]||C[q+1]))return 0;
  const f=u-i,g=v-j,a0=.5*(1-f)*(1-f),a2=.5*f*f,a1=1-a0-a2,b0=.5*(1-g)*(1-g),b2=.5*g*g,b1=1-b0-b2;
  return b0*(a0*C[p-1]+a1*C[p]+a2*C[p+1])+b1*(a0*C[k-1]+a1*C[k]+a2*C[k+1])+b2*(a0*C[q-1]+a1*C[q]+a2*C[q+1]);}
landLean=alLeant;
/* the water's levels, from the land as it lies: always downhill */
{let s=0;ALRIV.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-ALRIV[i-1].x,p.z-ALRIV[i-1].z);p.s=s;p.y=alLand(p.x,p.z)-7;});const n=ALRIV.length,L=s;for(let k=0;k<40;k++)for(let i=1;i<n-1;i++)ALRIV[i].y=(ALRIV[i-1].y+ALRIV[i].y*2+ALRIV[i+1].y)/4;for(let i=1;i<n;i++)ALRIV[i].y=Math.min(ALRIV[i].y,ALRIV[i-1].y-.05);ALTARN.y=ALRIV[n-1].y-.05;
  ALRIV.forEach((p,i)=>{p.w=(96+16*gnoise(p.s/500,2.5))*smooth(0,900,p.s)*smooth(L,L-900,p.s)+14;p.k=smooth(0,500,p.s);});ttLine('alriv',780,ALRIV);
  for(let k=0;k<3;k++){for(let i=3;i<n;i++){const p=ALRIV[i],o=alBraid(k,p.s)*smooth(0,900,p.s)*smooth(L,L-900,p.s);ALTHREAD[k].push({x:p.x-p.tz*o,z:p.z+p.tx*o,y:p.y+(k-1)*.04,hw:(3.4+1.7*Math.sin(p.s/140+k*2.6))*smooth(0,260,p.s)+.3});}ttLine('althr',46,ALTHREAD[k]);}}
{/* the canyon's floor: an even fall from one end to the other */const a=ALCAN[0],b=ALCAN[ALCAN.length-1],ya=alLand(a.x,a.z)-1,yb=alLand(b.x,b.z)-1;ALCAN.forEach((p,i)=>p.y=lerp(ya,yb,i/(ALCAN.length-1)));ttLine('alcan',330,ALCAN);
  let y=0,bd=1e9;for(const p of ALCAN){const d=Math.hypot(p.x-ALSLOT[0].x,p.z-ALSLOT[0].z);if(d<bd){bd=d;y=p.y;}}const e=ALSLOT[ALSLOT.length-1];ALSLOT.forEach((p,i)=>p.y=y+.3+22*smooth(0,1,i/(ALSLOT.length-1)));ttLine('alslot',70,ALSLOT);}

/* ---- sites kept level: key, east, north, half sizes, how far it takes to blend out, height (or the land's own) ---- */
for(const[k,e,n,hw,hd,b,y]of[['gate',55.9,30.455,52,30,60,1080],['bench',36.22,29.02,26,9,40],['spring',43.76,31.08,34,26,60],['harp',54.13,31.02,13,13,40],['arch',45.63,28.63,14,14,26]]){const[x,z]=alP(e,n);ALSITES[k]={x,z,y,hw,hd,b};}

/* ---- what's cut into it: every stretch of road, by 60 m cell (as ttCut and ttHeld do in tortanya.js) ---- */
const ALG=new Map(),alKey=(a,b)=>(a-380)*4096+b+1200;
function alCut(a,b,half,br){const s={ax:a.x,az:a.z,ay:a.y,dx:b.x-a.x,dz:b.z-a.z,dy:b.y-a.y,half,br:!!br};s.l2=s.dx*s.dx+s.dz*s.dz||1;const pad=half+58;
  for(let i=Math.floor((Math.min(a.x,b.x)-pad)/60);i<=Math.floor((Math.max(a.x,b.x)+pad)/60);i++)for(let j=Math.floor((Math.min(a.z,b.z)-pad)/60);j<=Math.floor((Math.max(a.z,b.z)+pad)/60);j++){const k=alKey(i,j);let l=ALG.get(k);if(!l)ALG.set(k,l=[]);l.push(s);}}
function alHeld(x,z,h,m){const l=ALG.get(alKey(Math.floor(x/60),Math.floor(z/60)));if(!l)return h;let hi=1e9,lo=-1e9,cap=1e9,near=1e9,ny=0;
  for(let i=0;i<l.length;i++){const s=l[i];let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,d2=ex*ex+ez*ez,R=s.half+58;if(d2>R*R)continue;const e=Math.sqrt(d2)-s.half,y=s.ay+t*s.dy-.24;
    if(s.br){if(e<1.2&&y-1.3<cap)cap=y-1.3;continue;}
    if(e<near){near=e;ny=y;}const u=e<m?y:y+1.4*(e-2);if(u<hi)hi=u;const b=y-.85*Math.max(0,e-1.6);if(b>lo&&e<50)lo=b;if(e<m&&y<cap)cap=y;}
  h=Math.min(Math.max(lo,Math.min(h,hi)),cap);if(m>5&&near<m+1)h-=(m<20?.8:1.3)*smooth(m+1,m-5,near);
  else if(m>2&&m<5&&near<9)h-=.45*smooth(9,5,near);
  else if(m<=2&&near<3)h=lerp(ny+.2,h,smooth(1.4,3,near));
  return h;}
function alEdge(x,z){const l=ALG.get(alKey(Math.floor(x/60),Math.floor(z/60)));let m=60;if(l)for(let i=0;i<l.length;i++){const s=l[i];if(s.br)continue;let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,e=Math.sqrt(ex*ex+ez*ez)-s.half;if(e<m)m=e;}return m;}
/* m: 2 for the ground itself, 3 for the fine squares as drawn, more for the coarse ones, which hang back under both */
function alGround(x,z,m){m=m||2;let h=alRaw(x,z);const e=ALF.e,dr=ALF.dr;if(x<31500)h=lerp(nvRaw(x,z),h,smooth(0,1500,x-30000));if(roadFlatten===null)return h;
  for(const p of padsAt(x,z)){const dx=x-p.x,dz=z-p.z,d2=dx*dx+dz*dz;if(d2>(p.r+45)*(p.r+45))continue;const e=Math.max(0,Math.sqrt(d2)-p.r);h=clamp(h,p.h-e*.7,p.h+e*.8);}
  h=alHeld(x,z,h,m);if(m>5&&e<12)h-=dr*(m<20?1:m<40?1.7:2.6)*smooth(12,-8,e);return h;}
/* the water at a spot: its level, or null. The salt lake's too shallow to count */
function alWater(x,z){if(x>39000&&x<42000){const l=TTLG.get(ttLk(x,z));if(l)for(const e of l){if(e.L.k!=='althr')continue;const q=ttNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i];if(q.d<lerp(a.hw,b.hw,q.t)&&ALRIV[Math.min(ALRIV.length-1,q.i+3)].k>.5)return lerp(a.y,b.y,q.t);}
    if(Math.abs(x-ALTARN.x)<400&&Math.abs(z-ALTARN.z)<300){alRaw(x,z);if(ALF.tarn>0)return ALTARN.y;}}
  return null;}
const alOnSalt=(x,z)=>{if(Math.abs(x-ALLAKE.x)>1100||Math.abs(z-ALLAKE.z)>850)return false;alRaw(x,z);return ALF.salt>4;};

/* ---- roads ----
   K1 the long road, Tavrin to the Yunhai gate. K2 comes in from Norvale (where it's the N5), K3 from Dalmalio (the S5). Three tracks leave the
   long road and come back to it. Four trails are for walking, though nobody will stop you */
const ALROADS=[],ALJ={};
const ALRC={algrav:{half:4.2,lim:70,pri:4.8,win:100,grade:.09},altrk:{half:2.5,lim:50,pri:2.6,win:60,grade:.12},alpath:{half:1.05,lim:20,pri:1.9,win:30,grade:.22}};
const AL_K1=[[37,27],[37.5,27.12],[38.3,27.5],[39,28.15],[39.6,28.75],[40.06,29.12],[40.55,29.5],[41.05,30.2],[41.7,30.62],[42.5,30.52],[43.3,30.2],[43.78,29.85],[44.08,29.25],[44.42,28.62],[44.66,28.22],[44.98,27.98],[45.12,27.62],[45.42,27.32],[45.86,27.2],[46.08,26.92],[46.55,26.72],[47.3,26.95],[48,27.35],[48.55,28],[48.88,28.55],[49.1,29],[49.42,29.55],[50.1,30.05],[50.75,30.35],[51.3,31.1],[51.95,31.75],[52.5,31.75],[52.88,31.35],[53.15,30.85],[53.5,30.5],[53.8,30.36],[54.1,30.33],[54.42,30.12],[54.74,29.78],[54.88,29.42],[55.06,29.3],[55.19,29.46],[55.08,29.85],[55.03,30.2],[55.2,30.45],[55.5,30.5],[55.78,30.5],[56,30.5]];
const ALLINES=[
  ['K2','b',[null,[24.65,27.766],[24.781,27.648],[24.958,27.682],[25.334,27.867],[25.71,28.053],[26.083,28.241],[26.419,28.49],[26.796,28.667],[27.166,28.861],[27.524,29.078],[27.924,29.119],[28.05,29.09],[28.27,29.045],[28.47,28.92],[28.696,28.83],[29.012,29.043],[29.395,29.164],[29.79,29.296],[30.19,29.397],[30.589,29.313],[30.919,29.061],[31.183,28.74],[31.524,28.522],[31.8,28.5],[32.8,28.6],[33.6,28.4],[34.5,27.95],[35.5,27.45],[36.3,27.2],[37,27]],80],
  ['K3','b',[null,[38.09,15.93],[37.786,16.208],[37.413,16.395],[37.01,16.495],[36.591,16.5],[36.177,16.533],[35.788,16.686],[35.39,16.82],[34.992,16.953],[34.592,17.077],[34.392,17.119],[34.261,17.208],[34.34,17.319],[34.532,17.381],[34.942,17.365],[35.315,17.456],[35.362,17.831],[35.458,18.234],[35.504,18.646],[35.624,19.04],[35.847,19.395],[36.129,19.699],[36.471,19.94],[36.737,20.259],[36.938,20.627],[37.126,21.003],[37.241,21.397],[37.174,21.801],[37.299,22.185],[37.288,22.584],[37.13,22.97],[36.885,23.308],[36.544,23.544],[36.149,23.684],[35.952,23.752],[35.808,23.856],[35.835,24.015],[35.965,24.173],[36.174,24.531],[36.3,24.9],[36.35,25.3],[36.45,26],[36.75,26.55],[37,27]],80],
  /* the tracks: over the river the old way, by a ford; across the salt lake; through the dunes */
  ['The Old Way','altrk',[[38.98,28.13],[39.1,28.75],[39.32,29.5],[39.72,30.25],[40.3,30.62],[40.75,30.95],[41.15,31.1],[41.7,30.63]],50],
  ['The Salt Track','altrk',[[46.6,26.73],[46.66,27.2],[46.82,27.75],[47.2,28.2],[47.75,28.52],[48.25,28.62],[48.6,28.6],[48.87,28.53]],60],
  ['Dune Track','altrk',[[51.32,31.12],[51.3,31.75],[51.62,32.4],[51.9,33],[52.35,33.3],[52.7,33.02],[52.85,32.6],[52.78,32.1],[52.86,31.4]],50],
  /* the trails */
  ['Bench Trail','alpath',[[36.62,27.12],[36.5,27.45],[36.62,27.85],[36.4,28.2],[36.45,28.6],[36.22,28.98]],30],
  ['Keyhole Trail','alpath',[[45.04,27.84],[45.24,28.02],[45.32,28.24],[45.5,28.36],[45.6,28.56]],20],
  ['Kettle Trail','alpath',[[43.42,30.13],[43.62,30.38],[43.55,30.68],[43.72,30.88],[43.76,31.04]],20],
  ['Harp Trail','alpath',[[54.06,30.35],[53.98,30.5],[54.14,30.62],[54.02,30.75],[54.15,30.86],[54.13,30.99]],20],
  /* a street or two in each town */
  ['Kettle Row','altrk',[[36.86,27.05],[36.87,27.16],[36.98,27.2],[37.13,27.17],[37.17,27.05]],30],['Well Lane','altrk',[[36.9,26.79],[37.05,26.8],[37.18,26.88],[37.26,27.06]],30],
  ['Smoke Lane','altrk',[[43.14,30.27],[43.18,30.38],[43.32,30.4],[43.46,30.33],[43.5,30.08]],30],['Low Lane','altrk',[[43.2,30.24],[43.14,30.1],[43.28,30.02],[43.42,30.13]],30],
  ['Salt Row','altrk',[[49.02,28.84],[49.16,28.8],[49.27,28.9],[49.26,29.04],[49.14,29.09]],30],['Wind Lane','altrk',[[49.04,28.9],[48.92,28.95],[48.93,29.09],[49.06,29.16],[49.22,29.2]],30]];
/* gravel, for a kilometre or so at a time: from and to, metres along K1 */
const ALGRAVEL=[[5250,6700],[19000,20350],[21700,23100]];
function alHeights(r,g,L,fix){const pins=(fix||[]).slice();ALBARE=true;for(const p of r.pts){p.t0=rawH(p.x,p.z);p.t=p.t0+.2;if(p.x>39000&&p.x<42000&&p.z<-24600&&ALF.gr>.05&&r.cls!=='altrk')p.up=true;}ALBARE=false;for(const p of r.pts)p.t+=alLeant(p.x,p.z);
  if(r.name==='K1')for(const p of r.pts)if(p.up){let b=null,bd=1e12;for(const q of ALRIV){const d=(q.x-p.x)**2+(q.z-p.z)**2;if(d<bd){bd=d;b=q;}}p.t=b.y+2.5;}
  r.pts.forEach((p,i)=>{if(fix&&fix.some(f=>f.i===i))return;const e=i===0||i===r.n-1,m=heightOnDone(p.x,p.z,e?25:9);if(m&&(e||m.d<m.r.half+1.5))pins.push({i,y:m.y});});
  for(const k in ALSITES){const s=ALSITES[k];if(s.y!==undefined)r.pts.forEach((p,i)=>{if(Math.abs(p.x-s.x)<s.hw+1&&Math.abs(p.z-s.z)<s.hd+1&&!pins.some(q=>q.i===i))pins.push({i,y:s.y+.2});});}
  if(r.name==='The Salt Track')r.pts.forEach((p,i)=>{if(alOnSalt(p.x,p.z)&&i%3===0)pins.push({i,y:ALLAKE.y+.03});});
  pins.sort((a,b)=>a.i-b.i);const h=nvProfile(r.pts,r.pts.map(p=>p.hp?g*.62:g),L,pins,r.len/(r.n-1));
  for(const e of[0,1]){let d=0,at=null;const i=e?r.n-1:0,st=e?-1:1;for(let k=0;k<6;k++){const j=i+st*k,p=r.pts[j];if(!p)break;const m=heightOnDone(p.x,p.z,9);if(!m||!m.r.al||m.d>m.r.half+1.2)break;d=m.y-h[j];h[j]=m.y;at=j;}if(at!==null)for(let j=at+st;j>=0&&j<r.n;j+=st){const u=Math.abs(r.pts[j].s-r.pts[at].s);if(u>40)break;h[j]+=d*smooth(40,0,u);}}
  r.pts.forEach((p,i)=>p.y=h[i]);
  /* over each thread of the river on a low bridge */
  if(r.name==='K1')r.pts.forEach((p,i)=>{const w=alWaterD(p.x,p.z);if(w<5.5)p.br=true;});
  alLean(r);}
const alWaterD=(x,z)=>{let m=99;const l=x>39000&&x<42000&&TTLG.get(ttLk(x,z));if(l)for(const e of l)if(e.L.k==='althr'){const q=ttNear(e,x,z),P=e.L.pts;m=Math.min(m,q.d-lerp(P[q.i-1].hw,P[q.i].hw,q.t));}return m;};
const alMake=(name,cls,pts,o)=>{const rc=RC[cls],r=Object.assign({name,cls,pts,nv:true,al:true,land:'altanuur',half:rc.half,pri:rc.pri},o);remeasure(r);return r;},alAdd=r=>{markDone(r);ROADS.push(r);ALROADS.push(r);return r;};
function alBends(r,lim){ttBends(r,lim);for(const p of r.pts){const t=ALTOWNS.find(t=>Math.hypot(p.x-t.x,p.z-t.z)<t.R);p.lim=r.cls==='alpath'?20:t?Math.min(lim,40):p.k>.011?Math.min(lim,60):lim;}}
/* a road in pieces: where it changes its name, or its surface. at: metres along where each new piece begins; o: what's different about it */
function alPieces(r,at,o){const L=[],N=at.map(s=>{let b=0;r.pts.forEach((p,i)=>{if(Math.abs(p.s-s)<Math.abs(r.pts[b].s-s))b=i;});return b;});N.push(r.n-1);let a=0;N.forEach((b,i)=>{if(b-a<2)return;const q=dmPart(r,a,b,o(i,r));if(q.cls!==r.cls){q.half=RC[q.cls].half;q.pri=RC[q.cls].pri;}L.push(q);a=b;});return L;}
function altanuurRoads(){Object.assign(RC,ALRC);
  for(const t of ALTOWNS)PLACES.push({name:t.name,type:'village',at:[t.x/KM,-t.z/KM],r:t.R/KM,land:'altanuur',x:t.x,z:t.z,R:t.R,base:t.y});
  for(const k in ALSITES){const s=ALSITES[k];if(s.y===undefined){ALBARE=true;s.y=Math.round(alRaw(s.x,s.z)*10)/10;ALBARE=false;}}ALSPRING.y=ALSITES.spring.y;
  const near=(name,e,n)=>{const[x,z]=alP(e,n);let b=null,bd=1e12;for(const r of ROADS)if(r.name===name&&!r.tunnel)for(const p of r.pts){const d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=p;}}return[b.x/KM,-b.z/KM];};
  ALLINES[0][2][0]=near('N2',24.52,27.97);ALLINES[1][2][0]=near('S3',38.2,15.77);
  /* the long road first: everything else meets it */
  {const r=alMake('K1','b',dmCurve(AL_K1,STEP));alBends(r,90);const fix=[];r.pts.forEach((p,i)=>{if(p.x>55775)fix.push({i,y:ALGATE.y+.2});});alHeights(r,.075,260,fix);for(const p of r.pts)if(p.x>55775)p.y=ALGATE.y+.2;
    const at=[];for(const[a,b]of ALGRAVEL)at.push(a,b);at.push(r.len-420,r.len-300);const L=alPieces(r,at,(i,r)=>i<6&&i%2?{cls:'algrav'}:i===7?{cls:'a',tp:1}:i===8?{cls:'a'}:{});ALJ.K1=L;ALJ.K1all=r;for(const q of L){if(q.tp){q.taper=[RC.b.half,RC.a.half];q.wide=RC.a.half;}alAdd(q);}}
  for(const[name,cls,line,lim]of ALLINES){const st=cls==='b'?STEP:cls==='altrk'?6:3,r=alMake(name,cls,dmCurve(line,st));if(cls!=='b')r.noTraffic=true;alBends(r,lim);alHeights(r,cls==='b'?.085:ALRC[cls].grade,cls==='b'?230:cls==='altrk'?110:40);
    if(cls==='b'){/* its own number on either side of the border */let c=0;const nv=name==='K2';r.pts.forEach((p,i)=>{const f=q=>nv?Math.abs(q.x-ALB.x0):Math.abs(q.z-ALB.z1);if(f(p)<f(r.pts[c]))c=i;});const L=alPieces(r,[r.pts[c].s],i=>i?{}:{name:nv?'N5':'S5',land:nv?'norvale':'dalmalio'});ALJ[name]=L[1];ALJ[nv?'N5':'S5']=L[0];for(const q of L)alAdd(q);}
    else{ALJ[name]=r;alAdd(r);}}
  /* a small road begins at the edge of the bigger one it joins, not in the middle of it (as in tortanya.js) */
  for(const r of ALROADS){if(r.cls!=='altrk'&&r.cls!=='alpath')continue;for(const e of[0,1]){const q=r.pts[e?r.n-1:0];let H=null;for(const o of ALROADS)if(o!==r&&o.half>r.half+.05){let bi=-1,bd=o.half;for(let i=1;i<o.n;i++){const a=o.pts[i-1],b=o.pts[i];if(Math.abs(a.x-q.x)>16||Math.abs(a.z-q.z)>16)continue;const g=segDist(q.x,q.z,[a.x,a.z],[b.x,b.z]);if(g.d<bd){bd=g.d;bi=i;}}if(bi>=0&&(!H||bd<H.bd))H={o,bi,bd};}
      if(!H)continue;const lim=H.o.half-.4,d=p=>{let m=1e9;for(let i=Math.max(1,H.bi-6);i<Math.min(H.o.n,H.bi+7);i++){const a=H.o.pts[i-1],b=H.o.pts[i];m=Math.min(m,segDist(p.x,p.z,[a.x,a.z],[b.x,b.z]).d);}return m;};let k=0;const at=i=>r.pts[e?r.pts.length-1-i:i];while(k<6&&d(at(k+1))<lim)k++;const a=at(k),b=at(k+1),da=d(a),db=d(b);if(db<=lim)continue;const t=clamp((lim-da)/(db-da),0,1),n={...a,x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),y:lerp(a.y,b.y,t)};
      if(e)r.pts.splice(r.pts.length-1-k,k+1,n);else r.pts.splice(0,k+1,n);remeasure(r);}}
  for(const r of ALROADS)for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i],h=r.taper?lerp(r.taper[0],r.taper[1],a.s/r.len):r.half;if(b.x>ALB.x0-70&&a.z<ALB.z1+70)alCut(a,b,h,a.br&&b.br);if(a.x<ALB.x0+70)nvCut(a,b,h,false,false);if(b.z>ALB.z1-70&&a.x>ALB.x0)dmCut(a,b,h,false,false);}
  LBORDERS.push({at:[30,29.37],road:'N5',from:'Norvale',to:'Altanuur',dir:[1,0]},{at:[37.21,22],road:'S5',from:'Dalmalio',to:'Altanuur',dir:[0,-1]},{at:[56,30.5],road:'K1',from:'Altanuur',to:'Yunhai',dir:[1,0]});
  soon({far:'altanuur'},()=>landFar(LANDS.altanuur));}

addLand({k:'altanuur',name:'Altanuur',...ALB,inland:true,flag:[0x1c2c5c,0xd9a441,0x1c2c5c],raw:alRaw,ground:alGround,colour:(x,z,h,s,C)=>C.setRGB(.5,.45,.2),top:2900,ownSigns:true,fw:-.3,farS:160,edge:(x,z)=>{const e=alEdge(x,z);if(e<34)return e;alRaw(x,z);return ALF.e<14?0:e;},water:alWater,
  plate:[0x1c2c5c,0xd9a441],roads:altanuurRoads,row:()=>null});
