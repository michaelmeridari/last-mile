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
const ALB={x0:30000,x1:56000,z0:-40000,z1:-22000},ALGATE={x:56000,z:-30500,y:1080};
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
  {const q=x-alPassX(z),A=Math.abs(q);if(A<1500){const gap=smooth(0,1500,Math.abs(z-ALPASS.z)),H=lerp(205,430,gap)+150*(ridges(x/1500+3,z/1500)-.45)*gap;h+=H*Math.pow(smooth(1500,60,A),1.35)+34*(ridges(x/330,z/330+4)-.42)*smooth(700,200,A)*smooth(60,260,Math.abs(z-ALPASS.z));}}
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
function alLean(r){const D=ALL,R=r.cls==='alpath'?90:200;if(!D.S)for(const k of'SWMC')D[k]=new Float32Array(D.n*D.m);
  for(let i=0;i<r.n;i+=2){const p=r.pts[i];if(p.br)continue;const d=p.y-.24-p.t0,i0=Math.max(0,Math.ceil((p.x-R-D.x0)/D.s)),i1=Math.min(D.n-1,Math.floor((p.x+R-D.x0)/D.s)),j0=Math.max(0,Math.ceil((p.z-R-D.z0)/D.s)),j1=Math.min(D.m-1,Math.floor((p.z+R-D.z0)/D.s));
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

addLand({k:'altanuur',name:'Altanuur',...ALB,inland:true,flag:[0x1c2c5c,0xd9a441,0x1c2c5c],raw:alRaw,colour:(x,z,h,s,C)=>C.setRGB(.5,.45,.2),top:2900,fw:-.3});
