/* ---------- Altanuur: the lie of the land, the roads and the plots ----------
   The high grass country, x 30000 to 56000, z -47500 to -22000 (past -37000 or so it's the wild north, js/am/alnorth.js): Norvale to the west, Dalmalio to the south, Yunhai to the east. One long
   road across it, three small towns on it, and otherwise quiet. Only sums and short lists here: everything you can see is in js/alland.js
   (ground, water, what grows, the sights), js/altown.js (towns, signs, borders, rooms) and js/alife.js (animals, cars), fetched as you come
   near. docs/ALTANUUR.md says what's where. Nobody starts here and nobody can be a citizen: it's a country for going through.
     ALSITES        ground kept level and clear: {x,z,y,hw,hd,b} (centre, height, half sizes, blend)
     alRaw(x,z)     the natural ground; ALF says what it found on the way
     alGround(x,z)  the ground as you stand on it, with every road's banks and cuttings
     alEdge(x,z)    metres to the edge of the nearest road, up to 60
     ALROADS, ALJ   its roads (those in Norvale and Dalmalio that lead to it as well), and the same by name
     alWater(x,z)   the level of the water at a spot, or null */
const ALB={x0:30000,x1:56000,z0:-47500,z1:-22000},ALGATE={x:56000,z:-30500,y:1080},alP=(e,n)=>[e*1000,-n*1000];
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
  {const m=smooth(-35600,-39300,z+gnoise(x/1900,4.5)*620);if(m>0){const wx=x+gnoise(x/2300,z/2300)*500,wz=z+gnoise(x/2300+40,z/2300)*500;/* old mountains, worn down: the ridges are the same ones, looked at from four places at once, so there's no edge left on them to cut yourself on */const R=(a,b)=>ridges((wx+a)/4100+1.7,(wz+b)/4100+5.2),q=150,rr=(R(q,q*.4)+R(-q*.4,q)+R(-q,-q*.4)+R(q*.4,-q))/4;h+=m*(260+1560*rr*(.75+.4*gnoise(x/7000,2.5)))+m*(ridges(x/760,z/760+5)-.45)*46;}}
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
/* ---- the falls the river starts with. u: metres downstream of the pool, v: across. The cliff's face is a thing of its own (js/alland.js);
   this is the mountain behind it, which keeps back a bit so it never comes through ---- */
const ALFALL={y:0,H:150};
const alFallUV=(x,z)=>{const F=ALFALL,dx=x-F.x,dz=z-F.z;return[dx*F.tx+dz*F.tz,-dx*F.tz+dz*F.tx];};
const alFallC=v=>-9+100*Math.pow(Math.abs(v)/210,1.8)+(9*gnoise(v/46,7.3)+4*gnoise(v/17,2.1))*smooth(12,50,Math.abs(v));      /* how far forward the foot of it stands */
const alFallT=v=>{const a=Math.abs(v);return ALFALL.H*smooth(262,150,a)*(1+.10*gnoise(v/60,3.7)*smooth(14,50,a))+7*smooth(10,34,a)*smooth(240,180,a);};      /* how high its top is */
function alFallH(x,z,h){const F=ALFALL,[u,v]=alFallUV(x,z);if(u>260||u<-1900||Math.abs(v)>1500)return h;const c=alFallC(clamp(v,-262,262)),b=c-u;if(b<16)return h;const w=lerp(190,620,smooth(0,700,b)),side=smooth(w*1.75,w*.72,Math.abs(v)),back=smooth(1900,900,b);if(side<=0)return h;
  const T=F.y+F.H*smooth(262,150,Math.abs(v)*smooth(900,60,b))+(170*smooth(60,620,b)+150*smooth(300,1100,b))*(.55+.9*ridges(x/620+2,z/620))+26*(ridges(x/170,z/170+3)-.45)*smooth(90,260,b);
  /* the stream it comes from, in a notch */const k=side*back*smooth(16,86,b);return Math.max(h,lerp(h,T-7*smooth(22,6,Math.abs(v))*smooth(320,120,b),k));}
let ALBARE=false;      /* true while the roads work out their heights */
const ALSITES={};
function alRaw(x,z){let h=alLand(x,z);const F=ALF;F.e=1e9;F.dr=0;F.lean=1;F.gr=0;F.rk=0;F.cut=2;F.sand=0;F.salt=F.tarn=-1e3;
  /* the river: a broad shallow valley, a bed of gravel along the bottom of it, and three threads of water that can't decide */
  if(x>39000&&x<42000&&z>-37400&&z<-24700){const l=TTLG.get(ttLk(x,z));let riv=null,th=null;if(l)for(const e of l){const k=e.L.k;if(k!=='alriv'&&k!=='althr')continue;const q=ttNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i];if(k==='alriv')riv={d:q.d,y:lerp(a.y,b.y,q.t),w:lerp(a.w,b.w,q.t),k:lerp(a.k,b.k,q.t)};else{const hw=lerp(a.hw,b.hw,q.t),d=q.d-hw;if(!th||d<th.d)th={d,y:lerp(a.y,b.y,q.t),hw};}}
    if(riv&&riv.d<760){const m=riv.w+10*gnoise(x/70,z/70),t=clamp((riv.d-m)/620,0,1);h=lerp(h,lerp(riv.y+.75+.5*gnoise(x/27,z/27)+t*9,h,t*t*(3-2*t)),riv.k);F.gr=smooth(m+16,m-6,riv.d)*riv.k;F.lean=smooth(m-30,m+30,riv.d);
      if(th&&riv.k>.5){if(th.d<7)h=lerp(th.d<0?th.y-.18-(.60+.10*Math.max(0,th.hw))*smooth(0,-Math.max(.5,th.hw)*.8,th.d):th.y+.10*th.d,h,smooth(2,7,th.d));alFine(th.d-20,1.3);}}}
  if(ALFALL.y&&x>38800&&x<42400&&z<-34900&&z>-37600)h=alFallH(x,z,h);
  /* the red tableland and the canyon through it */
  if(x>43300&&x<47400&&z>-29700&&z<-25700){const k=alMesa(x,z);if(k>0){F.rk=smooth(0,.35,k);h+=52*k+5*gnoise(x/210,z/210)*k;}
    const l=TTLG.get(ttLk(x,z));if(l)for(const e of l){const c=e.L.k;if(c!=='alcan'&&c!=='alslot')continue;const q=ttNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i],s=lerp(a.s,b.s,q.t),y=lerp(a.y,b.y,q.t),end=c==='alcan'?smooth(0,170,s)*smooth(e.L.len,e.L.len-170,s):1,hw=c==='alcan'?21+9*gnoise(s/160,3.5)+30*(1-end):4.2+1.6*gnoise(s/50,8),H=h-y,W=c==='alcan'?lerp(150,clamp(H*.55,20,44),end):clamp(H*.30,5,15),t=(q.d-hw)/W;
      if(t>=1.15||H<1)continue;const u=clamp(t+(.05*gnoise(x/31,z/31)+.03*gnoise(x/11,z/11))*smooth(0,.1,t)*smooth(1.15,1,t),0,1),n=3,g=u*n,i=Math.min(n-1,Math.floor(g)),f=g-i,st=(i+.14*f+.86*smooth(.16,.66,f))/n;h=t<=0?y+.02*q.d:y+H*lerp(u*u*(3-2*u),st,smooth(10,26,H));if(H>10)F.cut=Math.min(F.cut,t<=0?0:u);alFine(q.d-hw-W-10,lerp(1.5,7,smooth(8,50,H)));F.lean=Math.min(F.lean,smooth(hw-2,hw+W*1.2,q.d));}}
  /* sand */
  {const k=Math.abs(x-ALDUNE.x)<1900&&Math.abs(z-ALDUNE.z)<1700?alDuneK(x,z):0;if(k>0){F.sand=smooth(0,.3,k);h=lerp(h,1112+(x-ALDUNE.x)*.012+4*gnoise(x/900,z/900),k*.8)+alDuneH(x,z,k);alFine((.10-k)*600,2.2);F.lean=lerp(1,.75,F.sand);}}
  /* the lake of salt */
  {const r=Math.hypot((x-ALLAKE.x)/ALLAKE.rx,(z-ALLAKE.z)/ALLAKE.rz);if(r<2.1){const m=(1-r)*ALLAKE.rz+36*gnoise(x/260,z/260)+10*gnoise(x/75,z/75);F.salt=m;h=m>0?ALLAKE.y-.06:Math.max(ALLAKE.y+.02-.012*m,lerp(ALLAKE.y-.018*m,h,smooth(-30,-640,m)));if(m>-26&&m<30)alFine(m>0?m-18:-m-14,.5);if(m>-20)F.lean=0;}}
  {const w=ALTARN,r=Math.hypot((x-w.x)/w.rx,(z-w.z)/w.rz);if(w.y&&r<2.6){const m=(1-r)*w.rz+16*gnoise(x/80,z/80);F.tarn=m;h=m>0?w.y-Math.min(2.2,.04+.04*m):lerp(w.y+Math.min(3,-.03*m),h,smooth(-20,-230,m));if(m>-10)F.lean=0;alFine(-m-14,1);}}
  for(const k in ALSITES){const s=ALSITES[k],dx=Math.abs(x-s.x)-s.hw,dz=Math.abs(z-s.z)-s.hd;if(s.y===undefined||dx>=s.b||dz>=s.b)continue;const d=dx>0&&dz>0?Math.hypot(dx,dz):Math.max(dx,dz,0);if(d<s.b){h=lerp(h,s.y,smooth(s.b,0,d));F.lean*=smooth(0,18,d);if(k==='yurt')alFine(d-24,.9);}}
  if(F.lean>0)h+=alLeant(x,z)*F.lean;
  /* down into Dalmalio's mountains, and past the end of those, to the sea */
  const S=lerp(-24000,-27200,smooth(42500,45500,x));if(z>S)h=lerp(h,dmRaw(x,z),smooth(S,-22000,z));
  if(x>55000)h=lerp(h,alEast(z),smooth(55000,56000,x));
  if(z<-36400){const w=anW(x,z);if(w>0){h=anLand(x,z,h);if(F.tarn<-60)h+=alLeant(x,z)*w;}}
  return h;}
/* the lie of the land leans towards the roads (as ttLean does). One sheet of numbers for the roads in all three countries: nvRaw and dmRaw ask it too */
const ALL={x0:24000,z0:-47800,n:812,m:811,s:40,S:null};
function alLean(r){const D=ALL,R0=r.cls==='alpath'?90:r.name==='AN1'||r.cls!=='b'?200:420;if(!D.S)for(const k of'SWMC')D[k]=new Float32Array(D.n*D.m);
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
  ALRIV.forEach((p,i)=>{p.w=(96+16*gnoise(p.s/500,2.5))*smooth(0,900,p.s)*smooth(L,L-900,p.s)+14;});
  /* it comes off the mountain all at once, over a cliff (ALFALL): what used to be a stream on the way down there is under that now */
  {let k=0,bd=1e12;ALRIV.forEach((p,i)=>{const d=(p.x-40618)**2+(p.z+35330)**2;if(d<bd){bd=d;k=i;}});ALRIV.splice(0,k);const p=ALRIV[0],q=ALRIV[4],l=Math.hypot(q.x-p.x,q.z-p.z);Object.assign(ALFALL,{x:p.x,z:p.z,y:p.y,tx:(q.x-p.x)/l,tz:(q.z-p.z)/l,s:p.s});for(const p of ALRIV)p.k=1;ttLine('alriv',780,ALRIV);}
  /* one proper river, and a thread either side of it that comes and goes. Neither of those by the bridge on the Old Way */
  {const[bx,bz]=alP(40.52,30.80);let sb=0,bd=1e12;for(const p of ALRIV){const d=(p.x-bx)**2+(p.z-bz)**2;if(d<bd){bd=d;sb=p.s;}}
   const S=ALFALL.s;for(let k=0;k<3;k++){ALRIV.forEach((p,i)=>{const u=p.s-S,o=alBraid(k,p.s)*smooth(60,1000,u)*smooth(L,L-900,p.s),g=k===1?(12.5+3.5*Math.sin(p.s/210+1))*(.62+.38*smooth(0,420,u))*smooth(L+20,L-500,p.s)+1.5:(2.6+1.5*Math.sin(p.s/140+k*2.6)+1.5)*smooth(700,1100,u)*smooth(90,220,Math.abs(p.s-sb))-1.5;ALTHREAD[k].push({x:p.x-p.tz*o,z:p.z+p.tx*o,y:p.y+(k===1?0:.03),hw:g});});ttLine('althr',46,ALTHREAD[k]);}}}
{/* the canyon's floor: an even fall from one end to the other */const a=ALCAN[0],b=ALCAN[ALCAN.length-1],ya=alLand(a.x,a.z)-1,yb=alLand(b.x,b.z)-1;ALCAN.forEach((p,i)=>p.y=lerp(ya,yb,i/(ALCAN.length-1)));ttLine('alcan',330,ALCAN);
  let y=0,bd=1e9;for(const p of ALCAN){const d=Math.hypot(p.x-ALSLOT[0].x,p.z-ALSLOT[0].z);if(d<bd){bd=d;y=p.y;}}const e=ALSLOT[ALSLOT.length-1];ALSLOT.forEach((p,i)=>p.y=y+.3+22*smooth(0,1,i/(ALSLOT.length-1)));ttLine('alslot',70,ALSLOT);}

/* ---- sites kept level: key, east, north, half sizes, how far it takes to blend out, height (or the land's own) ---- */
for(const[k,e,n,hw,hd,b,y]of[['gate',55.9,30.455,52,30,60,1080],['bench',36.22,29.02,26,9,40],['spring',43.76,31.08,34,26,60],['harp',54.13,31.02,13,13,40],['arch',45.63,28.63,14,14,26],['yurt',41.45,34.38,15,15,34]]){const[x,z]=alP(e,n);ALSITES[k]={x,z,y,hw,hd,b};}

/* ---- what's cut into it: every stretch of road, by 60 m cell (as ttCut and ttHeld do in tortanya.js) ---- */
const ALG=new Map(),alKey=(a,b)=>(a-380)*4096+b+1200;
function alCut(a,b,half,br,sm){const s={sm:!!sm,ax:a.x,az:a.z,ay:a.y,dx:b.x-a.x,dz:b.z-a.z,dy:b.y-a.y,half,br:!!br};s.l2=s.dx*s.dx+s.dz*s.dz||1;const pad=half+58;
  for(let i=Math.floor((Math.min(a.x,b.x)-pad)/60);i<=Math.floor((Math.max(a.x,b.x)+pad)/60);i++)for(let j=Math.floor((Math.min(a.z,b.z)-pad)/60);j<=Math.floor((Math.max(a.z,b.z)+pad)/60);j++){const k=alKey(i,j);let l=ALG.get(k);if(!l)ALG.set(k,l=[]);l.push(s);}}
function alHeld(x,z,h,m){const l=ALG.get(alKey(Math.floor(x/60),Math.floor(z/60)));if(!l)return h;let hi=1e9,lo=-1e9,cap=1e9,near=1e9,ny=0,e0=99,e1=99,y0=0,y1=0;
  for(let i=0;i<l.length;i++){const s=l[i];let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,d2=ex*ex+ez*ez,R=s.half+58;if(d2>R*R)continue;const e=Math.sqrt(d2)-s.half,y=s.ay+t*s.dy-.24;
    if(s.br){if(e<1.2&&y-1.3<cap)cap=y-1.3;continue;}
    if(e<near){near=e;ny=y;}if(s.sm){if(e<e1){e1=e;y1=y;}}else if(e<e0){e0=e;y0=y;}const u=e<m?y:y+1.4*(e-2);if(u<hi)hi=u;const b=y-.85*Math.max(0,e-1.6);if(b>lo&&e<50)lo=b;if(e<m&&y<cap)cap=y;}
  /* the sliver between a track and the road it leaves: levelled, or there's a ditch or a ridge left in it that's too narrow to draw */
  if(e0+e1<24&&e0>0&&e1>0&&Math.abs(y0-y1)<3){const f=lerp(y0,y1,e0/(e0+e1))-.06*Math.min(e0,e1);const k=smooth(24,13,e0+e1);lo=Math.max(lo,lerp(Math.max(lo,f-6),f,k));hi=Math.max(lo,Math.min(hi,lerp(f+8,f+.12,k)));}
  h=Math.min(Math.max(lo,Math.min(h,hi)),cap);if(m>5&&near<m+1)h-=(m<20?.8:1.3)*smooth(m+1,m-5,near);
  else if(m>2&&m<5&&near<9)h-=.45*smooth(9,5,near);
  else if(m<=2&&near<3)h=lerp(ny+.2,h,smooth(1.4,3,near));
  return h;}
function alEdge(x,z){const l=ALG.get(alKey(Math.floor(x/60),Math.floor(z/60)));let m=60;if(l)for(let i=0;i<l.length;i++){const s=l[i];if(s.br)continue;let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,e=Math.sqrt(ex*ex+ez*ez)-s.half;if(e<m)m=e;}return m;}
/* m: 2 for the ground itself, 3 for the fine squares as drawn, more for the coarse ones, which hang back under both */
function alGround(x,z,m){m=m||2;let h=alRaw(x,z);const e=ALF.e,dr=ALF.dr,salt=ALF.salt;if(x<31500)h=lerp(nvRaw(x,z),h,smooth(0,1500,x-30000));if(roadFlatten===null)return h;
  for(const p of padsAt(x,z)){const dx=x-p.x,dz=z-p.z,d2=dx*dx+dz*dz;if(d2>(p.r+45)*(p.r+45))continue;const e=Math.max(0,Math.sqrt(d2)-p.r);h=clamp(h,p.h-e*.7,p.h+e*.8);}
  h=alHeld(x,z,h,m);if(m>5&&e<12)h-=dr*(m<20?1:m<40?1.7:2.6)*smooth(12,-8,e);if(m>2&&salt>2)h-=.4;return h;}
/* the water at a spot: its level, or null. The salt lake's too shallow to count */
function alWater(x,z){if(x>39000&&x<42000){const l=TTLG.get(ttLk(x,z));if(l)for(const e of l){if(e.L.k!=='althr')continue;const q=ttNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i];if(q.d<lerp(a.hw,b.hw,q.t))return lerp(a.y,b.y,q.t);}
    if(Math.abs(x-ALTARN.x)<400&&Math.abs(z-ALTARN.z)<300){alRaw(x,z);if(ALF.tarn>0)return ALTARN.y;}}
  return anWater(x,z);}
const alOnSalt=(x,z)=>{if(Math.abs(x-ALLAKE.x)>1100||Math.abs(z-ALLAKE.z)>850)return false;alRaw(x,z);return ALF.salt>4;};

/* ---- roads ----
   AN1 the long road, Tavrin to the Yunhai gate. AN2 comes in from Norvale (where it's the N5), AN3 from Dalmalio (the D5). Three tracks leave the
   long road and come back to it. Four trails are for walking, though nobody will stop you */
const ALROADS=[],ALJ={};
const ALRC={algrav:{half:4.2,lim:70,pri:4.8,win:100,grade:.09},altrk:{half:2.5,lim:50,pri:2.6,win:60,grade:.12},alpath:{half:1.05,lim:20,pri:1.9,win:30,grade:.22},algrass:{half:1.55,lim:40,pri:1.95,win:60,grade:.12}};
const AL_K1=[[37,27],[37.5,27.12],[38.3,27.5],[39,28.15],[39.6,28.75],[40.06,29.12],[40.55,29.5],[41.05,30.2],[41.7,30.62],[42.5,30.52],[43.3,30.2],[43.78,29.85],[44.08,29.25],[44.42,28.62],[44.66,28.22],[44.98,27.98],[45.12,27.62],[45.42,27.32],[45.86,27.2],[46.08,26.92],[46.55,26.72],[47.3,26.95],[48,27.35],[48.55,28],[48.88,28.55],[49.1,29],[49.42,29.55],[50.1,30.05],[50.75,30.35],[51.3,31.1],[51.95,31.75],[52.5,31.75],[52.88,31.35],[53.15,30.85],[53.5,30.5],[53.8,30.36],[54.1,30.33],[54.42,30.12],[54.74,29.78],[54.88,29.42],[55.06,29.3],[55.19,29.46],[55.08,29.85],[55.03,30.2],[55.2,30.45],[55.5,30.5],[55.78,30.5],[56,30.5]];
const ALLINES=[
  ['AN2','b',[null,[24.65,27.766],[24.781,27.648],[24.958,27.682],[25.334,27.867],[25.71,28.053],[26.083,28.241],[26.419,28.49],[26.796,28.667],[27.166,28.861],[27.524,29.078],[27.924,29.119],[28.05,29.09],[28.27,29.045],[28.47,28.92],[28.696,28.83],[29.012,29.043],[29.395,29.164],[29.79,29.296],[30.19,29.397],[30.589,29.313],[30.919,29.061],[31.183,28.74],[31.524,28.522],[31.8,28.5],[32.8,28.6],[33.6,28.4],[34.5,27.95],[35.5,27.45],[36.3,27.2],[37,27]],80],
  ['AN3','b',[null,[38.09,15.93],[37.786,16.208],[37.413,16.395],[37.01,16.495],[36.591,16.5],[36.177,16.533],[35.788,16.686],[35.39,16.82],[34.992,16.953],[34.592,17.077],[34.392,17.119],[34.261,17.208],[34.34,17.319],[34.532,17.381],[34.942,17.365],[35.315,17.456],[35.362,17.831],[35.458,18.234],[35.504,18.646],[35.624,19.04],[35.847,19.395],[36.129,19.699],[36.471,19.94],[36.737,20.259],[36.938,20.627],[37.126,21.003],[37.241,21.397],[37.174,21.801],[37.299,22.185],[37.288,22.584],[37.13,22.97],[36.885,23.308],[36.544,23.544],[36.149,23.684],[35.952,23.752],[35.808,23.856],[35.835,24.015],[35.965,24.173],[36.174,24.531],[36.3,24.9],[36.35,25.3],[36.45,26],[36.75,26.55],[37,27]],80],
  /* the tracks: over the river the old way, by a small bridge; across the salt lake; through the dunes */
  ['The Old Way','altrk',[[38.98,28.13],[39.1,28.75],[39.32,29.5],[39.72,30.25],[40.3,30.62],[40.75,30.95],[41.15,31.1],[41.7,30.63]],50],
  ['The Salt Track','altrk',[[46.6,26.73],[46.66,27.2],[46.82,27.75],[47.2,28.2],[47.75,28.52],[48.25,28.62],[48.6,28.6],[48.87,28.53]],60],
  ['Dune Track','altrk',[[51.32,31.12],[51.3,31.75],[51.62,32.4],[51.9,33],[52.35,33.3],[52.7,33.02],[52.85,32.6],[52.78,32.1],[52.86,31.4]],50],
  /* the trails */
  ['Bench Trail','alpath',[[36.6178,27.1121],[36.62,27.12],[36.5,27.45],[36.62,27.85],[36.4,28.2],[36.45,28.6],[36.24,28.945],[36.222,28.974],[36.243,28.984],[36.264,28.984],[36.272,28.993],[36.254,28.9985],[36.226,28.9985],[36.209,29.003],[36.205,29.011]],14],
  ['Keyhole Trail','alpath',[[45.04,27.84],[45.24,28.02],[45.32,28.24],[45.5,28.36],[45.6,28.56]],20],
  ['Kettle Trail','alpath',[[43.42,30.13],[43.62,30.38],[43.55,30.68],[43.72,30.88],[43.76,31.04]],20],
  ['Harp Trail','alpath',[[54.0591,30.3452],[54.06,30.35],[53.98,30.5],[54.14,30.62],[54.02,30.75],[54.15,30.86],[54.13,30.99]],20],
  /* a street or two in each town */
  ['Kettle Row','altrk',[[36.86,27.05],[36.87,27.16],[36.98,27.2],[37.13,27.17],[37.17,27.05]],30],['Well Lane','altrk',[[36.9,26.79],[37.05,26.8],[37.18,26.88],[37.26,27.06]],30],
  ['Smoke Lane','altrk',[[43.14,30.27],[43.18,30.38],[43.32,30.4],[43.46,30.33],[43.5,30.08]],30],['Low Lane','altrk',[[43.2,30.24],[43.14,30.1],[43.28,30.02],[43.42,30.13]],30],
  ['Salt Row','altrk',[[49.02,28.84],[49.16,28.8],[49.27,28.9],[49.26,29.04],[49.14,29.09]],30],['Wind Lane','altrk',[[49.04,28.9],[48.92,28.95],[48.93,29.09],[49.06,29.16],[49.22,29.2]],30]];
/* gravel, for a kilometre or so at a time: from and to, metres along AN1 */
const ALGRAVEL=[[5250,6700],[19000,20350],[21700,23100]];
function alHeights(r,g,L,fix){const pins=(fix||[]).slice();ALBARE=true;for(const p of r.pts){p.t0=rawH(p.x,p.z);p.t=p.t0+.2;if(p.x>39000&&p.x<42000&&p.z<-24600&&ALF.gr>.05&&r.cls!=='altrk')p.up=true;}ALBARE=false;for(const p of r.pts)p.t+=alLeant(p.x,p.z);
  if(r.name==='AN1')for(const p of r.pts)if(p.up){let b=null,bd=1e12;for(const q of ALRIV){const d=(q.x-p.x)**2+(q.z-p.z)**2;if(d<bd){bd=d;b=q;}}p.t=b.y+2.5;}
  r.pts.forEach((p,i)=>{if(fix&&fix.some(f=>f.i===i))return;const e=i===0||i===r.n-1,m=heightOnDone(p.x,p.z,e?25:9);if(m&&(e||m.d<m.r.half+1.5))pins.push({i,y:m.y});});
  for(const k in ALSITES){const s=ALSITES[k];if(s.y!==undefined)r.pts.forEach((p,i)=>{if(Math.abs(p.x-s.x)<s.hw+1&&Math.abs(p.z-s.z)<s.hd+1&&!pins.some(q=>q.i===i))pins.push({i,y:s.y+.2});});}
  /* over the river on a small bridge, a bit of a hump in the middle of it */
  if(r.name==='The Old Way')r.pts.forEach((p,i)=>{const w=alWaterD(p.x,p.z);if(w<1.5&&ALTHREAD[1].length){let b=null,bd=1e12;for(const q of ALTHREAD[1]){const d=(q.x-p.x)**2+(q.z-p.z)**2;if(d<bd){bd=d;b=q;}}if(bd<900)pins.push({i,y:b.y+1.75+.5*smooth(1.5,-10,w)});}});
  if(r.name==='The Salt Track')r.pts.forEach((p,i)=>{if(alOnSalt(p.x,p.z)&&i%3===0)pins.push({i,y:ALLAKE.y+.03});});
  pins.sort((a,b)=>a.i-b.i);const h=nvProfile(r.pts,r.pts.map(p=>p.hp?g*.62:g),L,pins,r.len/(r.n-1));
  for(const e of[0,1]){let d=0,at=null;const i=e?r.n-1:0,st=e?-1:1;for(let k=0;k<6;k++){const j=i+st*k,p=r.pts[j];if(!p)break;const m=heightOnDone(p.x,p.z,9);if(!m||!m.r.al||m.d>m.r.half+1.2)break;d=m.y-h[j];h[j]=m.y;at=j;}if(at!==null)for(let j=at+st;j>=0&&j<r.n;j+=st){const u=Math.abs(r.pts[j].s-r.pts[at].s);if(u>40)break;h[j]+=d*smooth(40,0,u);}}
  r.pts.forEach((p,i)=>p.y=h[i]);
  /* over each thread of the river on a low bridge */
  if(r.name==='AN1'||r.name==='The Old Way')r.pts.forEach((p,i)=>{const w=alWaterD(p.x,p.z);if(w<(r.name==='AN1'?5.5:3))p.br=true;});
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
  ALLINES[0][2][0]=near('N2',24.52,27.97);ALLINES[1][2][0]=near('D3',38.2,15.77);
  /* the long road first: everything else meets it */
  {const r=alMake('AN1','b',dmCurve(AL_K1,STEP));alBends(r,90);const fix=[];r.pts.forEach((p,i)=>{if(p.x>55775)fix.push({i,y:ALGATE.y+.2});});alHeights(r,.075,260,fix);for(const p of r.pts)if(p.x>55775)p.y=ALGATE.y+.2;
    const at=[];for(const[a,b]of ALGRAVEL)at.push(a,b);at.push(r.len-420,r.len-300);const L=alPieces(r,at,(i,r)=>i<6&&i%2?{cls:'algrav'}:i===7?{cls:'a',tp:1}:i===8?{cls:'a'}:{});ALJ.AN1=L;ALJ.K1all=r;for(const q of L){if(q.tp){q.taper=[RC.b.half,RC.a.half];q.wide=RC.a.half;}alAdd(q);}}
  for(const[name,cls,line,lim]of ALLINES){const st=cls==='b'?STEP:cls==='altrk'?6:3,r=alMake(name,cls,dmCurve(line,st));if(cls!=='b')r.noTraffic=true;if(name==='The Old Way')r.timber=true;alBends(r,lim);alHeights(r,cls==='b'?.085:ALRC[cls].grade,cls==='b'?230:cls==='altrk'?110:40);
    if(cls==='b'){/* its own number on either side of the border */let c=0;const nv=name==='AN2';r.pts.forEach((p,i)=>{const f=q=>nv?Math.abs(q.x-ALB.x0):Math.abs(q.z-ALB.z1);if(f(p)<f(r.pts[c]))c=i;});const L=alPieces(r,[r.pts[c].s],i=>i?{}:{name:nv?'N5':'D5',land:nv?'norvale':'dalmalio'});ALJ[name]=L[1];ALJ[nv?'N5':'D5']=L[0];for(const q of L)alAdd(q);}
    else{ALJ[name]=r;alAdd(r);}}
  /* a small road begins at the edge of the bigger one it joins, not in the middle of it (as in tortanya.js) */
  for(const r of ALROADS){if(r.cls!=='altrk'&&r.cls!=='alpath')continue;for(const e of[0,1]){const q=r.pts[e?r.n-1:0];let H=null;for(const o of ALROADS)if(o!==r&&o.half>r.half+.05){let bi=-1,bd=o.half;for(let i=1;i<o.n;i++){const a=o.pts[i-1],b=o.pts[i];if(Math.abs(a.x-q.x)>16||Math.abs(a.z-q.z)>16)continue;const g=segDist(q.x,q.z,[a.x,a.z],[b.x,b.z]);if(g.d<bd){bd=g.d;bi=i;}}if(bi>=0&&(!H||bd<H.bd))H={o,bi,bd};}
      if(!H)continue;const lim=H.o.half-.4,d=p=>{let m=1e9;for(let i=Math.max(1,H.bi-6);i<Math.min(H.o.n,H.bi+7);i++){const a=H.o.pts[i-1],b=H.o.pts[i];m=Math.min(m,segDist(p.x,p.z,[a.x,a.z],[b.x,b.z]).d);}return m;};let k=0;const at=i=>r.pts[e?r.pts.length-1-i:i];while(k<6&&d(at(k+1))<lim)k++;const a=at(k),b=at(k+1),da=d(a),db=d(b);if(db<=lim)continue;const t=clamp((lim-da)/(db-da),0,1),n={...a,x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),y:lerp(a.y,b.y,t)};
      if(e)r.pts.splice(r.pts.length-1-k,k+1,n);else r.pts.splice(0,k+1,n);remeasure(r);}}
  for(const r of ALROADS)for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i],h=r.taper?lerp(r.taper[0],r.taper[1],a.s/r.len):r.half;if(b.x>ALB.x0-70&&a.z<ALB.z1+70)alCut(a,b,h,a.br&&b.br,r.cls!=='b'&&r.cls!=='a'&&r.cls!=='algrav');if(a.x<ALB.x0+70)nvCut(a,b,h,false,false);if(b.z>ALB.z1-70&&a.x>ALB.x0)dmCut(a,b,h,false,false);}
  LBORDERS.push({at:[30,29.37],road:'N5',from:'Norvale',to:'Altanuur',dir:[1,0]},{at:[37.21,22],road:'D5',from:'Dalmalio',to:'Altanuur',dir:[0,-1]},{at:[56,30.5],road:'AN1',from:'Altanuur',to:'Yunhai',dir:[1,0]});
  soon({far:'altanuur'},()=>landFar(LANDS.altanuur));}

/* ---- plots: a depot, a canteen, a garage, an inn and a filling station with a shop in each town. Then the houses and the round tents ---- */
const ALSHOPS={Tavrin:{cafe:'The Long Table',garage:'Tavrin Motors',inn:'The Two Roads',k:'altanuur'},Merrukh:{cafe:'The Warm Side',garage:'Merrukh Spanners',inn:'The Round House',k:'altanuur2'},Ondolai:{cafe:'The Last Kettle',garage:'Ondolai Repairs',inn:'The Far Bed',k:'altanuur3'}};
const ALINNS={};for(const t in ALSHOPS)ALINNS[ALSHOPS[t].k]={town:t,name:ALSHOPS[t].inn};
/* {x,z,y,rot,w,d,h,k,seed,town}. k: 'house' painted boards, 'tent' a round one (w across), 'shed'. rot: which way the door looks */
const ALBLD=[],ALWELL=[];
const alBldAt=(x,z,m)=>{const t=ALTOWNS.find(t=>Math.abs(t.x-x)<460&&Math.abs(t.z-z)<460);if(!t)return null;for(const b of ALBLD)if(b.town===t.name&&Math.abs(b.x-x)<20&&Math.abs(b.z-z)<20&&(b.k==='tent'?Math.hypot(b.x-x,b.z-z)<b.w/2+m:dmInside(b,x,z,m)))return b;return null;};
function altanuurPlots(){for(const T of ALTOWNS){const N=ALSHOPS[T.name],P_=PLACES.find(p=>p.name===T.name&&p.land==='altanuur');
    addDepot({type:'depot',name:T.name+' Depot',at:[T.x/KM+(T.name==='Merrukh'?-.1:.12),-T.z/KM]});
    /* well apart from each other and from everybody's car park, on whichever of the main roads through town has room */
    const spot=()=>{const c=[];for(const r of ALROADS){if(!['b','a'].includes(r.cls))continue;for(let i=3;i<r.n-3;i+=2){const q=r.pts[i],d=Math.hypot(q.x-T.x,q.z-T.z);if(d<T.R*.7)c.push({r,i,d});}}c.sort((a,b)=>a.d-b.d);
      for(const k of c)for(const e of[1,-1]){const s=shellBeside(k.r,k.i,e,4,true);if(!s||SHELL_REQ.some(h=>Math.hypot(h.x-s.x,h.z-s.z)<46&&(h.x-s.x)*s.ox+(h.z-s.z)*s.oz<20)||COURTS.some(q=>Math.hypot(q.cx-s.x,q.cz-s.z)<24))continue;if(addCourt(s,'cafe',true))return s;}return null;};
    const shop=(type,name,al)=>{const s=spot();if(!s)return;addPad(s.x,s.z,SHW*.7,s.y);addShell(s.x,s.z,s.ox,s.oz,type,{name:T.name,type:'shop'},name,s.y);if(al)SHELL_REQ[SHELL_REQ.length-1].al=al;addCourt(s,type);};
    shop('cafe',N.cafe,'cafe');shop('cafe',N.inn,'inn');shop('garage',N.garage);addFuel(P_,1);const q=SHELL_REQ[SHELL_REQ.length-1];if(q.name===T.name+' Filling Station')q.al='shop';}
  /* yards as good as road to ride on */
  YARDS.push({x:ALSITES.gate.x-10,z:ALSITES.gate.z,r:46},{x:ALSITES.spring.x,z:ALSITES.spring.z,r:20},{x:ALLAKE.x,z:ALLAKE.z,r:620});
  const rand=mulberry(81818),R=(a,b)=>a+(b-a)*rand();
  const fits=(b,r0)=>{let lo=1e9,hi=-1e9;const c=Math.cos(b.rot),s=Math.sin(b.rot),R_=Math.hypot(b.w,b.d)/2;if(PADS_NEAR(b.x,b.z,R_+2)||SHELL_REQ.some(h=>Math.hypot(h.x-b.x,h.z-b.z)<12.5+R_)||COURTS.some(q=>Math.hypot(q.cx-b.x,q.cz-b.z)<10+R_)||ALBLD.some(o=>o.town===b.town&&Math.hypot(o.x-b.x,o.z-b.z)<R_+Math.hypot(o.w,o.d)/2+1.6))return false;
    for(const u of[-.5,0,.5])for(const v of[-.5,0,.5]){const x=b.x+u*b.w*c+v*b.d*s,z=b.z-u*b.w*s+v*b.d*c,q=roadAt(x,z);if(q&&q.d<q.r.half+1.1)return false;const g=groundH(x,z);lo=Math.min(lo,g);hi=Math.max(hi,g);}if(hi-lo>1.7)return false;b.y=hi+.06;b.fd=b.y-lo+.5;return true;};
  const put=b=>{b.i=ALBLD.length;ALBLD.push(b);if(b.k==='tent')addCirc(b.x,b.z,b.w/2+.15);else addRect(b.x,b.z,b.w/2+.1,b.d/2+.1,b.rot);addRoof(b.x,b.z,b.w/2+.3,b.d/2+.3,b.rot);plotTake(b.x,b.z,Math.max(b.w,b.d)/2+.5);};
  for(const T of ALTOWNS){/* the well first, on open ground by the crossroads */
    {let best=null;for(let k=0;k<160&&!best;k++){const a=k*2.4,r=24+k*.7,b={x:T.x+Math.cos(a)*r,z:T.z+Math.sin(a)*r,w:9,d:9,rot:0,town:T.name};if(fits(b))best=b;}if(best){const w={x:best.x,z:best.z,y:groundH(best.x,best.z),town:T.name};ALWELL.push(w);addPad(w.x,w.z,4,w.y);addCirc(w.x,w.z,1.15);plotTake(w.x,w.z,6);}}
    let n=0;for(const r of ALROADS.slice().sort((a,b)=>(a.cls==='altrk'?0:1)-(b.cls==='altrk'?0:1))){if(r.cls==='alpath'||r.cls==='link'||r.taper||!r.pts.some(p=>Math.hypot(p.x-T.x,p.z-T.z)<T.R*.9))continue;const lane=r.cls==='altrk';if(lane&&r.len>1000)continue;
      for(const side of[1,-1]){let s=lane?6:r.pts.find(p=>Math.hypot(p.x-T.x,p.z-T.z)<T.R*.86).s;const end=lane?r.len-6:s+T.R*1.75;while(s<end&&s<r.len-4){const p=roadAlong(r,s);if(Math.hypot(p.x-T.x,p.z-T.z)>T.R*.9){s+=10;continue;}
          const tent=rand()<(lane?.42:.18),w=tent?R(5.6,7.6):R(7,11),d=tent?w:R(5.6,7),set=r.half+(lane?2.2:6)+R(0,3),q=roadAlong(r,Math.min(r.len,s+w/2)),nx=-q.tz*side,nz=q.tx*side,b={x:q.x+nx*(set+d/2),z:q.z+nz*(set+d/2),w,d,rot:Math.atan2(-nx,-nz)+(tent?0:R(-.06,.06)),h:tent?R(1.45,1.65):R(2.5,2.9),k:tent?'tent':rand()<.16?'shed':'house',seed:rand(),town:T.name,road:lane?1:2},gap=lane?R(7,24):R(26,70);
          if(n>=(lane?14:24))break;if(fits(b)){put(b);n++;s+=w+gap;}else s+=4;}}}
    /* and a few tents and pens standing off by themselves, where the grass starts */
    for(let k=0,n=0;k<60&&n<4;k++){const a=rand()*6.283,q=T.R*R(.55,1.02),w=R(5.8,7.4),b={x:T.x+Math.cos(a)*q,z:T.z+Math.sin(a)*q,w,d:w,rot:R(-.4,.4),h:R(1.45,1.65),k:'tent',seed:rand(),town:T.name,road:0,pen:n%2===0};if(fits(b)){put(b);n++;}}}
  /* camps along the way: two or three tents and a pen, a good way back from the road */
  for(const[e,n]of[[33.95,28.95],[41.9,31.6],[47.9,25.95],[50.95,29.55]]){const[x,z]=alP(e,n);for(let k=0;k<3;k++){const a=k*2.2+e,b={x:x+Math.cos(a)*13,z:z+Math.sin(a)*13,w:6.4,d:6.4,rot:.3*k,h:1.55,k:'tent',seed:hash2(k,Math.round(e*100)),town:'camp'+e,road:0,pen:k===0};b.y=Math.max(...[[0,0],[3,0],[-3,0],[0,3],[0,-3]].map(([u,v])=>groundH(b.x+u,b.z+v)))+.05;b.fd=1.2;put(b);}}}

/* ---- who's behind the counters. [who, the first thing they say, and what they say after that] ---- */
const ALFOLK={
  'The Long Table':['Besk Tarrow','Sit anywhere. It\'s one table. That\'s the idea of it','Norvale\'s that way, Dalmalio\'s that way, and everything else is that way','We had a second table. It got lonely at the other end','You\'ll want soup. You don\'t know it yet, but look at the sky'],
  'The Warm Side':['Ilke Marrun','Come round to the warm side. There\'s only the one, and it moves','My cousin went to see what\'s past the pass. He sends postcards. They\'re all of the pass','The springs are up the path behind us. Go on, your knees will thank you','That stove\'s been lit since before I was. We\'re a bit frightened of it'],
  'The Last Kettle':['Orrel Dunnock','Last kettle before Yunhai. First one after it, too, so we do all right','The lake looks like that by itself. We don\'t do anything to it','If the stones hum, it\'s only the wind. If they stop humming, it\'s only stopped','Have two cups. One for here, and one for when you wish you were here'],
  'Tavrin Motors':['Hob Tarrow','What\'s it done? No, let it tell me','Seventy years, and nobody\'s ever broken down going downhill','I\'ve every part you need, and most of them fit','My sister does the soup. I do the oil. We\'ve only mixed them up once'],
  'Merrukh Spanners':['Wenna Marrun','Lean it there. The wall\'s used to it','You\'ve come through the canyon, or you\'re going to. It\'s in your eyes either way','Gravel in the brakes? That\'s not a fault. That\'s a souvenir','I fixed a lorry with a horseshoe. The horse was very good about it'],
  'Ondolai Repairs':['Pell Dunnock','You\'ll want that looked at before the pass. Everybody does, after the pass','Sand gets into everything. I found some in an egg','Uphill it\'s the engine. Downhill it\'s the brakes. On the flat it\'s mostly the view','If it squeaks, it\'s working'],
  'The Two Roads':['Mother Hask','Beds are along the wall. The quiet one\'s taken, so are the others, but they\'re quiet too','People stop for one night and tell everybody about it. Nobody stops for two','Boots off, stories on. That\'s all the rules there are'],
  'The Round House':['Dorrin Hask','It isn\'t round. It was going to be','You hear that? No. Nor do I. Lovely, isn\'t it','Breakfast\'s when you smell it'],
  'The Far Bed':['Tam Hask','You\'ve reached the last bed. After this one it\'s all Yunhai\'s beds, and they\'ve different pillows','My mother\'s at the Two Roads and my brother\'s at the Round House. We chose it so we\'d each have a road between us','The curtain\'s for the sunrise. It comes in without knocking'],
  'Tavrin Filling Station':['Jessamy Tarrow','Fill it up. No, all the way up. Then we\'ll talk about sandwiches','It\'s eight kilometres to Merrukh and there\'s nothing in between but between'],
  'Merrukh Filling Station':['Old Garrel','Petrol, bread, string. If it isn\'t one of those, you don\'t need it','Nine to Ondolai. The canyon\'s in the way, but in a good way'],
  'Ondolai Filling Station':['Nan Dunnock','Last pump before the border. I don\'t charge extra. I just mention it a lot','Take a coat. No? Take a coat']};
const _alSay={},alLine2=n=>{const L=ALFOLK[n],i=_alSay[n]=(_alSay[n]===undefined?0:_alSay[n]%(L.length-1)+1);return L[1+i%(L.length-1)];};
const alTalk=n=>({label:'Have a word with '+ALFOLK[n][0],sub:'There\'s time. There\'s nothing but',price:'Free',act:()=>{closeBoard();toast(ALFOLK[n][0],'"'+alLine2(n)+'"');}});
const alPay=(name,cost,warm,done)=>()=>{if(P.cash<cost){toast('Not enough cash');return;}P.cash-=cost;ledger(name,-cost);P.warm=Math.min(100,P.warm+warm);note('Bank','£'+cost+' · '+name);closeBoard();if(done)toast(done);};
function alCafe(n){openMenu(n,[
  {label:'Salt tea',sub:'With butter in. Don\'t think about it, just drink it',price:'£1',act:alPay('Salt tea',1,60,'You think about it anyway. It\'s rather good')},
  {label:'Black tea',sub:'For people who thought about it',price:'£1',act:alPay('Cup of tea, black',1,45)},
  {label:'Noodle soup',sub:'The bowl\'s bigger than your helmet',price:'£5',act:alPay('Noodle soup',5,100)},
  {label:'Dumplings, a plate of',sub:'Twelve. Nobody\'s ever left the twelfth',price:'£6',act:alPay('Dumplings, a plate of stewed mutton ones',6,90)},
  {label:'Fried bread and cream',sub:'Three pieces, still arguing with the pan',price:'£3',act:alPay('Fried flat bread and cream',3,40)},
  {label:'For the road',sub:'Sandwiches, water, a jerrycan',price:'From £2',act:()=>supShop(()=>alCafe(n))},alTalk(n)]);}
function alShop(n){openMenu(n,[
  {label:'For the road',sub:'Sandwiches, water, a jerrycan. Fill all of it',price:'From £2',act:()=>supShop(()=>alShop(n))},
  {label:'Something warm to wear',sub:'It\'s high up here. The sun\'s friendly and the wind isn\'t',price:'From £95',act:()=>{closeBoard();openStyle('alwear');}},
  {label:'Boiled sweets',sub:'Cardamom. In a twist of paper, for the canyon',price:'£1',act:alPay('Boiled sweets',1,0,'That\'s the next ten kilometres sorted')},
  {label:'Flask of tea',sub:'Drink it now or carry it a bit first. We won\'t know',price:'£2',act:alPay('Cup of tea from a flask',2,50)},alTalk(n)]);}
function alInnDesk(n){const k=Object.keys(ALINNS).find(k=>ALINNS[k].name===n),here=NVIN.pick===k,own=myHome(),dark=W.hour>18||W.hour<5;openMenu(n,[
  {label:dark?'A bed until morning':'Lie down for a bit',sub:dark?'Four beds, thick curtains, one enormous silence':'Everybody does. It\'s the altitude',price:'£6',act:()=>{if(P.cash<6){toast('Not enough cash');return;}if(coopGuest()||P.job){closeBoard();dark?sleepIn():napHome();return;}P.cash-=6;ledger('A night at '+n,-6);closeBoard();dark?sleepIn():napHome();}},
  here?{label:'Go back to starting at the Lantern',sub:'In Aldbury, where there\'s more of everything and less of this',act:()=>{closeBoard();innPick('',n);}}:{label:'Stay on. Wake up here next time',sub:own?'Instead of '+own.name.split(',')[0]+'. It stays yours':NVIN.pick?'Instead of '+innName()+'. You\'ll start here when you come back to the game':'You\'ll start here when you come back to the game',act:()=>{closeBoard();innPick(k,n);}},
  {label:'Breakfast',sub:'Porridge, fried bread, tea, and somebody\'s opinion of the weather',price:'£5',act:alPay('Breakfast at '+n,5,100)},alTalk(n)]);}
/* what the counter does, by the building's name (cafeMenu in jobs.js asks here) */
const ALMENU={};for(const t in ALSHOPS){const S=ALSHOPS[t];ALMENU[S.cafe]=()=>alCafe(S.cafe);ALMENU[S.inn]=()=>alInnDesk(S.inn);ALMENU[t+' Filling Station']=()=>alShop(t+' Filling Station');}
/* and one coat (style.js), the end of the list */
function alJackets(J){const C=stC,b=C(.13,.17,.34),k=C(.09,.11,.24),g=C(.80,.60,.24);J('Herder\'s long coat',95,'Quilted, sashed, and warm in a wind that\'s come a very long way to meet you',{w:5,nv:'g',b,k,r:FUR_CR,hem:b,tail:lcTail({c:b,L:.70,R:.305,fu:1.24,flap:0,btn:0,split:.05,gap:.08,trim:g,tw:8,p:LCP.many(LCP.hem([[18,7,'#cc993d']]),LCP.zig(28,16,30,'#cc993d',3))}),z:'none',pk:'none',col:'fleece',c:[FUR_CR,g],seam:g,yoke:k,elbow:k,fcuff:FUR_CR,flc:FUR_CR,ty:[-.02,.0,.055,.075],t:(x,y)=>y>=-.02&&y<.0||y>=.055&&y<.075?C(.62,.42,.12):y>=0&&y<.055?g:null});}

/* ---- the inns: sleeping, waking, and being put back on your feet ---- */
const ALBEDS=[[-7.3,-4.7],[7.3,-4.7],[-7.3,-1.5],[7.3,-1.5]];
const alInnSh=k=>SHELLS.find(s=>s.name===ALINNS[k].name);
function alInnBay(k,n){const sh=SHELL_REQ.find(s=>s.name===ALINNS[k].name),c=COURTS.find(c=>c.s.x===sh.x&&c.s.z===sh.z);if(!c)return{x:sh.x+sh.ox*13,z:sh.z+sh.oz*13,y:sh.y,yaw:Math.atan2(-sh.ox,-sh.oz)};const s=c.s,u=s.sd*(12.2+(n%4)*2.1),v=.9;return{x:s.x+s.oz*u+s.ox*v,z:s.z-s.ox*u+s.oz*v,y:sh.y,yaw:Math.atan2(-s.ox,-s.oz)};}
function alInn(k){const sh=alInnSh(k);if(!sh)return false;P.room=myRoom().n;const n=P.room-1,b=alInnBay(k,n);dmDrop(b.x,b.z,b.yaw,b.y);const[u,v]=ALBEDS[n],lx=Math.sign(u)*5.7;[FT.x,FT.z]=toWorld(sh,lx,v+.5);FT.y=sh.y;P.inside=sh;const[dx,dz]=toWorld(sh,0,5);FT.yaw=Math.atan2(-(dx-FT.x),-(dz-FT.z));FT.pitch=-.05;return true;}
const alInnHere=()=>P.inside&&P.inside.al==='inn'?P.inside:null;
/* on foot by the bike, beside the road nearest to you, if you're a long way from anywhere; otherwise in a bed */
function alStuck(){const x=bodyX(),z=bodyZ();let t=null,td=1e12;for(const q of ALTOWNS){const d=Math.hypot(q.x-x,q.z-z);if(d<td){td=d;t=q;}}
  if(td>2600){let b=null,bd=1e12;for(const r of ALROADS)if(r.cls!=='alpath')for(let i=4;i<r.n-4;i+=3){const p=r.pts[i],d=(p.x-x)**2+(p.z-z)**2;if(d<bd&&!p.br&&landOf(p.x,p.z)==='altanuur'){bd=d;b=p;}}if(b&&bd<9e6)return dmDrop(b.x+b.tz*1.8,b.z-b.tx*1.8,Math.atan2(-b.tx,-b.tz),b.y);}
  return alInn(ALSHOPS[t.name].k);}

/* ---- on the phone's map ---- */
const ALSIGHTS=[['river','The Plaits',40.02,29.09,'river'],['canyon','Kiln Canyon',45.12,27.62,'canyon'],['lake','Lake Selumeh',47.75,28.52,'lake'],['stones','The Listeners',49.52,28.5,'stones'],['dunes','The Slow Sea',52.35,33.3,'dunes'],['pass','Ribbon Pass',54.1,30.33,'pass'],['springs','Merrukh springs',43.76,31.04,'springs'],['bench','The Long Bench',36.22,28.98,'bench'],['keyhole','The Keyhole',45.6,28.56,'arch'],['harp','The Wind Harp',54.13,30.99,'harp'],['gate','Yunhai gate',55.9,30.5,'gate']];
function alPlaces(add,way){for(const[k,n,e,no]of ALSIGHTS){const[x,z]=alP(e,no);add('trail',n,x,z,way(n,'trail',x,z,groundH(x,z)));}}
function alMapWater(g,T,sc){g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle='#5f9fc0';for(const P of ALTHREAD){g.lineWidth=Math.max(sc>14?.5:1.1,9/sc);g.beginPath();P.forEach((p,i)=>{const[a,b]=T(p.x,p.z);i?g.lineTo(a,b):g.moveTo(a,b);});g.stroke();}
  for(const[l,c]of[[ALTARN,'#5f9fc0'],[ALLAKE,'#dfe6ea']]){const[a,b]=T(l.x,l.z);g.fillStyle=c;g.beginPath();g.ellipse(a,b,l.rx/sc,l.rz/sc,0,0,7);g.fill();}g.lineCap='butt';}

/* for the wildlife book (js/ttbook.js adds them): what, and from how far off it counts */
const ALSEEN={alyak:['Yaks',220],alhorse:['Wild horses',320],alcamel:['Two-humped camels',300],alsheep:['Fat-tailed sheep',160],algoat:['Steppe goats',140],almarmot:['Steppe marmots',60],alcrane:['Dancing cranes',220],aleagle:['A steppe eagle',420]};
const AL_HELLOS=['My old horse went to Yunhai once. No road, no gate. She came back in a week with snow on her. I asked her which way. She\'s a horse.','There\'s a way through the mountains. My grandmother walked it. She wouldn\'t say where, only that the grass remembers.','Going through? Everybody is. Mind the horses, they\'re not going anywhere.','You\'ve got a face like a long road.','Wind\'s in the west. It was in the west yesterday. We\'re watching it.','If you see a grey horse, that\'s mine. If you see forty, those are mine as well.','Quiet today. It was noisy once. A Tuesday.','You can see my brother\'s house from here. He\'s four hours away. We wave.','No, that\'s not smoke, that\'s a lorry. It\'ll be here by teatime.','Fill up. Then fill the other thing up.','The camel was looking at you. Don\'t take it personally.','It\'s a big sky. You get used to it, and then you don\'t.'];
/* what the town halls say about it (hallinfo.js). There's no hall here, and no citizens: it's a country for going through */
const ALHALL={map:'Altanuur',motto:'nearly there',get:'No visa. The N5 from Edelfirn in Norvale, or the D5 from Vignola in Dalmalio. Take a coat.',
  hello:'"Altanuur! You won\'t find a town hall. You\'ll hardly find a town."',
  away:'"Altanuur? It\'s on the way. That\'s what it\'s for, and it\'s very good at it. No visa. Take a coat, and more petrol than you think."',
  tip:'"All of these are beside the one road. So is everything else. Just keep going."',
  about:['Altanuur is grass, sky and one long road, the AN1, from Tavrin to the Yunhai gate. It\'s about twenty seven kilometres and it never hurries.','There are three small towns: Tavrin at the crossroads, Merrukh by its hot springs, and Ondolai by the salt lake. Each has petrol, a garage, a bed and something hot. Fill up in all of them.','You get there from Norvale by the N5, past Edelfirn, or from Dalmalio by the D5, up from Vignola. Nobody asks for a visa. Going back into Norvale, they do.'],
  special:[
   {t:'The Plaits',w:'One river that can\'t decide',s:'Three streams over half a kilometre of gravel, and a low bridge over each. The old road goes through the water, if you\'d like wet boots.',icon:'sight',find:/^The Plaits/},
   {t:'Merrukh springs',w:'Hot water, out of doors',s:'Up the path from Merrukh. Take your boots off and sit on the edge. You\'ll be a while.',icon:'sight',find:/^Merrukh springs/},
   {t:'Kiln Canyon',w:'Red rock, and the road goes in',s:'The AN1 goes in at one end and comes out at the other, a bit quieter. Best late in the day, when the walls light up.',icon:'sight',find:/^Kiln Canyon/},
   {t:'The Keyhole',w:'A walk up to a hole in the sky',s:'Up the side canyon on foot. The wind plays it like a bottle.',icon:'sight',find:/^The Keyhole/},
   {t:'Lake Selumeh',w:'Salt, a hand deep, and all sky',s:'There\'s a track straight across it. You ride on the clouds. It\'s salt, so wash the bike after.',icon:'sight',find:/^Lake Selumeh/},
   {t:'The Listeners',w:'Standing stones nobody stood up',s:'The wind made them. They\'ve been leaning in for ten thousand years, and nobody\'s told them anything good yet.',icon:'sight',find:/^The Listeners/},
   {t:'The Slow Sea',w:'Sand dunes, on the move',s:'They go east at about a metre a year. You\'re quicker, but they never stop for petrol.',icon:'sight',find:/^The Slow Sea/},
   {t:'Ribbon Pass',w:'Poles, wind and streaming cloth',s:'The top of the AN1, through a gap with a ribbon for everybody who made it. Yunhai\'s at the bottom.',icon:'sight',find:/^Ribbon Pass/}]};

/* ---- signal: near the towns there's a little, and one station that carries that far. In between there's crackle, and then there isn't ---- */
const alAir=(x,z)=>{if(z>ALB.z1&&x>ALB.x0)return smooth(-22500,-20500,z);let s=.95*smooth(31500,30000,x);for(const t of ALTOWNS)s=Math.max(s,.50*smooth(1900,500,Math.hypot(x-t.x,z-t.z)));return s;};
const alHears=()=>{const x=bodyX(),z=bodyZ();if(x<ALB.x0||x>ALB.x1||z>-20000)return 1;return Math.max(alAir(x,z),radioLand==='altanuur'&&onAir('steppe')?.90*smooth(-22000,-24500,z):0);};      /* radioAir() asks: Steppe Folk gets everywhere, more or less */

/* ---- light: thin air, a very big sky, gold at both ends of the day. Clouds' shadows are in the ground's own paint (terrain.js) ---- */
{const was=applyTime,a=new THREE.Color();applyTime=function(h,rain){const n=was(h,rain),x=bodyX(),z=bodyZ(),k=FX.al=x>29000&&z<-21000?smooth(29200,31800,x)*smooth(-21400,-24200,z):0;if(!k)return n;const day=1-n,dry=1-rain*.8,set=smooth(15.6,18.2,h)*smooth(20.4,19,h)+.7*smooth(5.0,6.3,h)*smooth(8.8,7,h);
  skyU.top.value.lerp(a.set(0x2a66b8),k*.62*day*dry);skyU.hor.value.lerp(a.setRGB(.76,.84,.90),k*.55*day*dry);skyU.hor.value.lerp(a.setRGB(.95,.62,.34),k*Math.min(1,set)*.55*dry);scene.fog.color.copy(skyU.hor.value);
  /* dust, some afternoons, out by the dunes */
  const dust=k*smooth(2600,900,Math.hypot(x-ALDUNE.x,z-ALDUNE.z))*(.35+.65*smooth(.1,.5,Math.sin((W.day||0)*2.4+1)))*smooth(9,13,h)*smooth(19.5,17,h)*dry;FX.aldust=dust;scene.fog.color.lerp(a.setRGB(.83,.70,.50),dust*.45);skyU.hor.value.lerp(scene.fog.color,dust*.6);
  scene.fog.far=lerp(scene.fog.far,lerp(23000,11000,n)*(1-rain*.65)*(1-dust*.72),k);scene.fog.near=lerp(scene.fog.near,lerp(900,300,n)*(1-rain*.7)*(1-dust*.8),k);
  sun.color.lerp(a.set(0xffe6b8),k*.45*day);sun.intensity*=1+k*day*dry*.14;hemi.groundColor.lerp(a.setRGB(.66,.58,.38),k*.6*day);skyU.sunC.value.copy(sun.color);return n;};}

/* ---- colours: gold grass and green, by the hollows and the ridges ---- */
const _alc=new THREE.Color(),_alc2=new THREE.Color();
const alGreen=(x,z)=>clamp(.5+.75*gnoise(x/1250+3,z/950+1)+.35*gnoise(x/340,z/340+7),0,1);
function alColour(x,z,h,sl,C){alRaw(x,z);const F=ALF,n=vnoise(x/95,z/95),q=vnoise(x/31+9,z/31),g=alGreen(x,z);C.setRGB(.52,.43,.215);_alc.setRGB(.35,.395,.18);C.lerp(_alc,smooth(.35,.85,g)*.9);_alc.setRGB(.60,.52,.32);C.lerp(_alc,smooth(.35,.05,g)*.55);C.multiplyScalar(.92+.16*n);
  const w=alWoodK(x,z);if(w>0){_alc.setRGB(.30,.30,.13);C.lerp(_alc,w*.6);}
  if(ALFALL.y&&x<42000&&x>39200&&z<-35200){const[u,v]=alFallUV(x,z),b=alFallC(clamp(v,-262,262))-u;if(b>10&&b<900){_alc.setRGB(.40,.385,.35).multiplyScalar(.8+.4*q);C.lerp(_alc,smooth(10,24,b)*smooth(900,300,b)*smooth(420,200,Math.abs(v))*.85);}}
  if(F.gr>0){_alc.setRGB(.455,.435,.395).multiplyScalar(.82+.36*q);C.lerp(_alc,F.gr*.92);}
  if(F.rk>0){_alc.setRGB(.60,.345,.185);C.lerp(_alc,F.rk*(.35+.35*smooth(.45,.7,n)));if(F.cut<=1.02){_alc.setRGB(.62,.30,.165);C.lerp(_alc,F.cut<.03?.72:.95);}}
  if(F.sand>0){_alc.setRGB(.80,.655,.42).multiplyScalar(.95+.08*n);C.lerp(_alc,F.sand);}
  if(F.salt>-60){_alc.setRGB(.60,.56,.47);C.lerp(_alc,smooth(-60,-18,F.salt)*.8);_alc.setRGB(.83,.83,.82);C.lerp(_alc,smooth(-20,-3,F.salt));}
  if(F.tarn>-50){_alc.setRGB(.30,.36,.16);C.lerp(_alc,smooth(-50,-10,F.tarn)*.85);if(F.tarn>1){_alc.setRGB(.24,.25,.18);C.lerp(_alc,.9);}}
  for(const t of ALTOWNS){const d=Math.hypot(x-t.x,z-t.z);if(d<t.R*.8){_alc.setRGB(.56,.47,.32);C.lerp(_alc,smooth(t.R*.8,60,d)*.62);}}
  if(h>1420){_alc.setRGB(.42,.40,.36);C.lerp(_alc,smooth(1420,1700,h));}
  if(z<-32000&&z>-32500&&x>49400&&x<50000){const k=gaBare(x,z);if(k<1){_alc.setRGB(.50,.42,.27).multiplyScalar(.86+.28*q);C.lerp(_alc,(1-k)*.72);}}
  if(z<-36400)anColour(x,z,h,C);
  if(z>-24300){dmColour(x,z,h,sl,_alc2);C.lerp(_alc2,smooth(-24300,-22100,z));}}
/* larches, in the hollows: Hask's Wood by the way in from Norvale, one past the river, one before the dunes, and odd ones along the river */
const ALWOODS=[[32.7,28.0,1050,620],[34.6,28.75,620,420],[41.9,31.05,820,430],[42.4,29.7,520,330],[50.35,30.9,620,430],[36.0,25.0,520,620],[46.7,30.6,900,420],[51.6,27.6,760,420]].map(([e,n,a,b])=>({x:e*1000,z:-n*1000,a,b}));
function alWoodK(x,z){let k=0;for(const w of ALWOODS){const u=(x-w.x)/w.a,v=(z-w.z)/w.b,r=u*u+v*v;if(r<1.7)k=Math.max(k,smooth(1.25,.45,Math.sqrt(r)+.30*gnoise(x/230+w.a,z/230)));}return k>0?k*smooth(.30,.55,.5+.6*gnoise(x/120+4,z/120)+.25*k):0;}

addLand({k:'altanuur',name:'Altanuur',...ALB,inland:true,flag:[0x1c2c5c,0xf4f2ea,0x1c2c5c],fl:'d',tint:[0x1c2c5c,0xd9a441,0x1c2c5c],raw:alRaw,ground:alGround,colour:alColour,sea:()=>-9e3/* nowhere near it. Dalmalio's own sums are no good this far north: by them it's all sea again */,top:3600,ownSigns:true,fw:-.3,farS:130,edge:(x,z)=>{const e=alEdge(x,z);if(e<34)return e;alRaw(x,z);return ALF.e<14?0:e;},water:alWater,hall:ALHALL,
  stuck:alStuck,plate:[0x1c2c5c,0xd9a441],roads:altanuurRoads,plots:altanuurPlots,row:()=>null,
  files:['js/alland.js','js/alnorthland.js','js/altown.js','js/ttwild.js','js/ttcars.js','js/alife.js','js/alyurt.js','js/algather.js'],stubs:{updateAltanuur(){}}});
