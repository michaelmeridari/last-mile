/* ---------- Yunhai: the lie of the land, the roads and the plots ----------
   The far country at the end of the plateau, x 56000 to 76000 (docs/COUNTRIES.md says how a country is put in, docs/YUNHAI.md what's
   where). Only sums and short lists here: what you can see is in js/yuland.js (cloud, stone peaks, water, terraces, bridges, whatever
   grows, the border) and js/yutown.js (the towns, the walls of the Quiet City, the monastery's stair, signs), fetched as you come near.
     YUSITES         level ground kept clear for what's built on it later: {x,z,y,hw,hd,b,yaw} (centre, height, half sizes, blend, way it faces)
     YUCUT           water with straight stone sides: canals and moats {x0,x1,z0,z1,y,top}
     YURIV           the Manhe, 20 m apart: {x,z,y,hw,s,tx,tz}.  YULAKE Long Mirror Lake.  YUGORGE the stream in the gorge
     YUPEAK          the stone peaks that stand up out of the plain: {x,z,y,r,h,v,rot}
     yuRaw(x,z)      the natural ground, water cut in; YUF says what it found on the way
     yuGround(x,z)   the ground as you stand on it, with every road's banks and cuttings, and the terraces
     yuEdge(x,z)     metres to the edge of the nearest road, up to 60
     yuBamboo, yuRice, yuTea   how much of each grows there, 0 to 1
     yuWater(x,z)    the level of the water there, or null
     YUROADS, YUJ    its roads, in ROADS like all the others, and by name. YUBLD its houses. YUSPAN its bridges
     yuVisaOk()      may this rider come in */
const YUB={x0:56000,x1:76000,z0:-47500,z1:-18000},yuP=(e,n)=>[e*1000,-n*1000];
const YUGATE={x:56000,z:-30500,y:1080},YUCLOUD=640;      /* the top of the cloud, on the mornings there is one */
const yuE=z=>{const a=1080+40*(1+Math.sin(z/900))+20*Math.sin(z/310);return lerp(1080,a,smooth(110,260,Math.abs(z+30500)));};      /* the ground along the border: Altanuur has the same */
/* ground levelled for the towns: x, z, level out to r0, blended out by r1, height, how much */
const YUFLAT=[[67000,-28600,840,1300,491,1],[66250,-23900,470,760,484,1],[71900,-25330,230,430,485.6,1],[63200,-34600,120,420,742,.86]];
const YUPLAIN=z=>480+clamp((-z-21000)/1000,0,15)*1.45;

/* ---- lines of water, by 120 m square (as in tortanya.js) ---- */
const YULG=new Map(),YULINES=[],yuLk=(x,z)=>(Math.floor(x/120)-400)*4096+Math.floor(z/120)+1000;
function yuLine(k,pad,pts){const L={k,pad,pts};let s=0;pts.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-pts[i-1].x,p.z-pts[i-1].z);p.s=s;const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;});L.len=s;YULINES.push(L);
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];for(let u=Math.floor((Math.min(a.x,b.x)-pad)/120);u<=Math.floor((Math.max(a.x,b.x)+pad)/120);u++)for(let v=Math.floor((Math.min(a.z,b.z)-pad)/120);v<=Math.floor((Math.max(a.z,b.z)+pad)/120);v++){const q=(u-400)*4096+v+1000;let l=YULG.get(q);if(!l)YULG.set(q,l=[]);let e=l.find(e=>e.L===L);if(!e)l.push(e={L,i:[]});e.i.push(i);}}
  return L;}
const _yun={d:0,i:0,t:0};
function yuNear(e,x,z){const P=e.L.pts;let bd=1e18,bi=1,bt=0;for(const i of e.i){const a=P[i-1],b=P[i],dx=b.x-a.x,dz=b.z-a.z;let t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz);t=t<0?0:t>1?1:t;const ex=x-a.x-t*dx,ez=z-a.z-t*dz,q=ex*ex+ez*ez;if(q<bd){bd=q;bi=i;bt=t;}}_yun.d=Math.sqrt(bd);_yun.i=bi;_yun.t=bt;return _yun;}
const yuSpaced=(L,st)=>{const cv=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0]*1000,0,-p[1]*1000)),false,'centripetal');cv.arcLengthDivisions=L.length*30;return cv.getSpacedPoints(Math.ceil(cv.getLength()/st)).map(v=>({x:v.x,z:v.z}));};

/* ---- the water ---- */
const YURIV=yuSpaced([[67.7,41.5],[67.6,38.6],[67.5,36.6],[67.15,35.4],[67.5,34.3],[68.2,33.3],[68.9,32.2],[69.1,31],[69.15,29.8],[69.0,28.6],[68.5,27.5],[67.7,26.6],[67.12,25.6],[66.9,24.6],[66.92,23.6],[67.3,22.6],[67.9,21.6],[68.0,20.4],[67.9,19],[67.9,14.5]],20);
YURIV.forEach((p,i)=>{p.hw=44+7*gnoise(i/14,1.5)-16*smooth(-34200,-36200,p.z)-14*smooth(-20800,-19000,p.z);p.y=YUPLAIN(p.z)-4.6-1.2*i/YURIV.length;});for(let i=1;i<YURIV.length;i++)YURIV[i].y=Math.min(YURIV[i].y,YURIV[i-1].y-.002);
const YULAKE={x:71000,z:-26400,rx:650,rz:2100,y:482.4};
const YUISLE=[[70740,-27200,58,5],[71270,-27200,46,4],[71120,-26120,60,14],[70820,-25250,44,11]];      /* islands in it: x, z, how big, how high */
const YUGORGE=yuSpaced([[65.45,37.0],[65.25,36.3],[65.2,35.75],[65.16,35.38],[65.3,34.9],[65.35,34.35],[65.75,33.75],[66.4,33.35],[67.1,33.45],[67.7,33.75],[67.93,33.7]],14);
const yuOnWater=[];
/* ---- how the hills go ---- */
const yuHill=(x,z,cx,cz,rx,rz)=>{const u=(x-cx)/rx,v=(z-cz)/rz,q=u*u+v*v;return q<1?(1-q)*(1-q)*(1+2*q):0;};
const YUCLF=[-.6613,.7501];      /* which way the Held Breath looks */
const YUMON=[70600,-34600,860],YUHERON=[64600,-31180,798];      /* the monastery's peak, and Old Heron */
/* the far north, past z -36000, is laid out in js/am/yupark.js: land(x,z,h) its hills, raw(x,z,h) what's cut into them, water(x,z), edge(x,z,h,C) its colours */
const YVK={land:null,raw:null,water:null,colour:null,grid:null,pk:false};
function yuLand(x,z){
  const n1=gnoise(x/1900+7,z/1900+2),n2=gnoise(x/620+3,z/620+3),n3=gnoise(x/170+5,z/170),n4=gnoise(x/52,z/52+8);
  let h=YUPLAIN(z)+3*n1+2.4*n2+.9*n3+.25*n4;
  /* low hills, away from the river and the lake */
  {const w=smooth(.02,.5,gnoise(x/780+2.5,z/780+6.5));if(w>0){const rx=67900+900*Math.sin((z+27000)/2600);h+=w*30*smooth(500,1500,Math.abs(x-rx))*smooth(1.3,1.8,Math.hypot((x-YULAKE.x)/YULAKE.rx,(z-YULAKE.z)/YULAKE.rz))*(.8+.3*n3);}}
  /* the hills: tea country in the north west, rice under the escarpment, the monastery's mountain in the north east */
  {const a=yuHill(x,z,63400,-34700,3500,2700);if(a>0)h+=a*(250+190*(ridges(x/2100+5,z/2100+1)-.35)+16*n2*2+6*n3);}
  {const a=yuHill(x,z,62300,-27700,1900,3000);if(a>0)h+=a*(118+22*n2+7*n3);}
  {const a=yuHill(x,z,70500,-34700,2300,2300);if(a>0)h+=a*(225+170*(ridges(x/1700+9,z/1700+4)-.35)+18*n2);}
  /* the way down from the plateau */
  if(x<62100){const sx=61450+300*gnoise(z/2100+3,.7)+90*gnoise(z/520,4.2),tx=57700+240*gnoise(z/1500+9,2.2),t=clamp((x-tx)/(sx-tx),0,1),k=1-(t*.5+.5*t*t*(3-2*t)),sp=Math.sin(Math.PI*t);
    const P=lerp(yuE(z),1092+26*n1+12*n2+2*n3,smooth(56000,57000,x));h=lerp(h,P,k)+sp*(95*(ridges(x/1500+3,z/1100+7)-.42)+12*n2+7*n3);}
  /* the mountains all round */
  {const w=720*gnoise(x/2300,z/2300+5)+260*gnoise(x/800,z/800+2),m=(1-(1-smooth(-36000,-38500,z+w))*(1-smooth(-20900,-18700,z+w))*(1-smooth(72900,75300,x+w)))*(z<-30000?smooth(56000,57400,x):1);   /* they come down to nothing at the border: there are none on Altanuur's side */
    if(m>0){const wx=x+gnoise(x/1900,z/1900)*350,wz=z+gnoise(x/1900+40,z/1900)*350,R=ridges(wx/3000+2.1,wz/3000+6.3),H=760+760*R+(ridges(x/470,z/470+5)-.45)*70+4*n3;h=lerp(h,Math.max(h,H),m);}}
  /* the two peaks you can climb */
  {const d=Math.hypot(x-YUMON[0],z-YUMON[1]);if(d<900){const q=d*(1+.16*gnoise(x/150,z/150)+.05*gnoise(x/46,z/46)),a=smooth(860,300,q);h=lerp(h,791+7*n3+10*n2,a);h=lerp(h,YUMON[2],smooth(118,66,Math.hypot((x-YUMON[0])/1.12,z-YUMON[1])*(1+.13*gnoise(x/62,z/62)+.05*gnoise(x/21,z/21))));}}
  {const d=Math.hypot(x-YUHERON[0],z-YUHERON[1]);if(d<880){const q=d*(1+.14*gnoise(x/170+3,z/170)+.05*gnoise(x/50,z/50)),a=smooth(840,14,q);h=lerp(h,YUHERON[2],Math.pow(a,1.35));}}
  if(YVK.land&&z<-35900)return YVK.land(x,z,h);
  for(const f of YUFLAT){const d=Math.hypot(x-f[0],z-f[1]);if(d<f[3])h=lerp(h,f[4]+(f[5]<1?0:.35*n2),f[5]*smooth(f[3],f[2],d));}
  return h;}

/* ---- sites kept level: key, east, north, half sizes, how far it takes to blend out, height (or the land's own), and the way the front faces (yaw: 0 north, right angles after that turn left) ---- */
const YUSITES={};const YUN=0,YUW=Math.PI/2,YUS=Math.PI,YUEA=-Math.PI/2;
for(const[k,e,n,hw,hd,b,y,yaw]of[
  ['gate',56.078,30.479,17,9,16,1080,YUS],['court',67,28.622,95,55,30,491,YUN],['palace',67,28.95,150,220,26,491.2,YUS],
  ['townhall',66.86,28.328,28,22,20,491,YUS],['hotel',67.18,27.957,30,24,20,491,YUN],['games',67.13,28.317,16,13,14,491,YUS],['clothes',67.176,28.317,16,13,14,491,YUS],['shops',67.13,28.2815,26,13,14,491,YUN],
  ['noodles',66.625,28.3175,18,14,14,491,YUS],['lanterns',66.665,28.2805,18,14,14,491,YUN],['courthouse',66.632,28.825,22,24,16,491,YUEA],['embassy',67.62,28.045,22,20,16,491,YUS],
  ['landing',68.838,28.36,15,24,20,486.2,YUEA],
  ['canalhouse',66.31,23.93,13,12,10,484,YUS],['watermarket',66.05,23.94,24,16,12,484,YUS],
  ['teahouse',63.52,34.44,16,14,22,undefined,YUEA],['teahut',63.43,34.2,14,11,22,undefined,YUS],['square',63.245,34.665,17,14,14,742.6,YUS],['cliffhouse',69.7965,33.7253,12,12,14,727.6,YUW],
  ['pottery',71.98,25.21,30,24,22,485.6,YUW],['boathouse',71.574,25.432,12,14,14,484.3,YUW],['jetty',71.6,25.33,16,20,14,485,YUW],
  ['pandas',64.72,26.95,85,60,45,undefined,YUW],
  ['zoo',65.71,27.88,110,85,45,493,YUEA],['zoocars',65.842,27.88,19,30,30,493,YUEA],['peakhome',64.14,33.77,22.5,17.5,26,846,YUS],
  ['stairfoot',70.6,34.31,32,26,45,792,YUN],['monastery',70.6,34.612,45,35,30,860,YUS],['sunrise',64.6,31.19,17,14,20,798,YUEA],['lookout',57.93,29.62,26,16,40,undefined,YUEA]]){const[x,z]=yuP(e,n);YUSITES[k]={x,z,y,hw,hd,b,yaw};}
/* the zoo garden's ground: rolls a little, with a dry hollow winding through it from the north west to the south east and widening in the middle, for a stream and a pond.
   ZOOY is where the water would stand. yuZoo: how far the ground is above or below the site's level; the edges are level all round */
const YUZOO=[[65622,-27948,3],[65645,-27925,3],[65668,-27912,4],[65694,-27894,13],[65716,-27882,17],[65740,-27872,12],[65762,-27850,4],[65784,-27834,3],[65800,-27814,3]],YUZOOY=492.35;
function yuZoo(x,z){const s=YUSITES.zoo,i=Math.min(s.hw-Math.abs(x-s.x),s.hd-Math.abs(z-s.z));if(i<=0)return 0;let d=1e9;for(let k=1;k<YUZOO.length;k++){const a=YUZOO[k-1],b=YUZOO[k],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);d=Math.min(d,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)-lerp(a[2],b[2],t));}
  d+=1.2*gnoise(x/9,z/9);const u=smooth(0,18,i);yuFine(d-9,1.2);return u*(.45*gnoise(x/38+4,z/38)+.35*smooth(6,30,d))-smooth(0,8,i)*(1.35*smooth(7,-3,d))+(YUZH?YUZH(x,z):0);}
let YUZH=null;      /* what the zoo digs and heaps up on top of that (js/yu/yuzoo.js) */
const yuZooIn=(x,z)=>{const s=YUSITES.zoo;return Math.min(s.hw-Math.abs(x-s.x),s.hd-Math.abs(z-s.z));};
/* water between stone sides: the moat round the Quiet City, and the canals of Tingqiao. Everything on a 5 m grid */
const YUCUT=[];{const c=(n,x0,x1,z0,z1,y,top)=>YUCUT.push({n,x0,x1,z0,z1,y,top});for(const[a,b,d,e]of[[66800,67200,-28705,-28680],[66800,67200,-29220,-29195],[66800,66825,-29195,-28705],[67175,67200,-29195,-28705]])c('moat',a,b,d,e,489.1,491);
  c('canal',65900,66880,-23905,-23895,481.5,484);c('canal',66195,66205,-24260,-23905,481.5,484);c('canal',66195,66205,-23895,-23560,481.5,484);c('canal',66205,66900,-23655,-23645,481.5,484);c('canal',65900,65910,-24100,-23905,481.5,484);}
/* metres out from the nearest of them, minus inside; YUC is which */
let YUC=null;function yuCutAt(x,z){YUC=null;let b=1e9;if(x<65850||x>67260)return b;for(const c of YUCUT){const dx=Math.max(c.x0-x,x-c.x1),dz=Math.max(c.z0-z,z-c.z1);if(dx>45||dz>45)continue;const d=dx>0&&dz>0?Math.hypot(dx,dz):Math.max(dx,dz);if(d<b){b=d;YUC=c;}}return b;}

/* what yuRaw found on the way. e: metres out from the edge of ground that's drawn in fine squares; dr: how far to sink the coarse ground under
   those; lean: may the land lean to a road here; lake: metres in from its shore; wet: how close to water's edge; gorge */
const YUF={e:1e9,dr:0,lean:1,lake:-1e3,wet:0,gorge:0};/* e has to go up a metre for a metre, on to 22 and more: the fine squares run on past what's sunk under them, and where it jumped they stopped short at the top of a bank, and the bank hung in the air */const yuFine=(e,dr)=>{if(e<YUF.e)YUF.e=e;if(e<14&&dr>YUF.dr)YUF.dr=dr;};
let YUBARE=false;
function yuRaw(x,z){let h=yuLand(x,z);YUF.e=1e9;YUF.dr=0;YUF.lean=1;YUF.lake=-1e3;YUF.wet=0;YUF.gorge=0;
  const l=YULG.get(yuLk(x,z));
  if(l)for(const e of l){const q=yuNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i],d=q.d;if(d>e.L.pad)continue;const y=lerp(a.y,b.y,q.t),hw=lerp(a.hw,b.hw,q.t);if(e.L.k==='beck')continue;
    if(e.L.k==='river'){const W=clamp((h-y)*1.15,110,370),bk=y+1.1+.6*gnoise(x/60,z/60);if(d<hw+W+10){h=d<hw?lerp(y-3.2,y-.15,smooth(hw*.55,hw,d)):d<hw+12?lerp(y-.15,bk,(d-hw)/12):lerp(bk,h,smooth(hw+12,hw+W,d));yuFine(d-hw-14,1.4);YUF.lean=Math.min(YUF.lean,smooth(hw+3,hw+16,d));YUF.wet=smooth(hw+34,hw+4,d);}}
    else{const dp=Math.max(0,h-y),W=clamp(dp*1.02,14,62);if(d<hw+W+28)yuFine(d-hw-W-4,lerp(1.4,6,smooth(8,30,dp)));if(d<hw+W+6){const t=(d-hw-2)/W;h=d<hw?y-.45:d<hw+2?lerp(y-.45,y+.7,(d-hw)/2):lerp(y+.7,h,smooth(0,1,t)*.55+.45*clamp(t,0,1));YUF.lean=Math.min(YUF.lean,smooth(hw+W*.7,hw+W+8,d));YUF.gorge=smooth(12,24,dp)*smooth(hw+W,hw+W*.6,d);YUF.wet=Math.max(YUF.wet,smooth(hw+9,hw+1,d));}}}
  {const L=YULAKE,dx=x-L.x,dz=z-L.z,r=Math.hypot(dx/L.rx,dz/L.rz);if(r<1.45){let m=(1-r)*L.rx+75*gnoise(x/520,z/520+3)+26*gnoise(x/190,z/190)+9*gnoise(x/60,z/60),is=0;for(const i of YUISLE){const q=i[2]-Math.hypot(x-i[0],z-i[1])*(1+.14*gnoise(x/30,z/30));if(q>-60&&m>0){m=Math.min(m,-q);if(q>0)is=i[3]*smooth(0,i[2]*.8,q);}}
      YUF.lake=m;if(m>-150){h=m>0?L.y-Math.min(5.5,.06+.10*m):is?L.y+.4+is:lerp(L.y+.05-.09*m,Math.max(h,L.y+1.5),smooth(-10,-120,m));if(m>-26&&m<34)yuFine(-1-Math.min(m+26,24)*.55,1.2);else if(m<0&&m>-52)yuFine(-27-m,1.2);if(m>-8)YUF.lean=0;YUF.wet=Math.max(YUF.wet,smooth(-34,-4,m));}}}
  if(YVK.raw&&z<-35900)h=YVK.raw(x,z,h);
  if(z<-36400&&x<62700){ALF.tarn=-1e3;h=anLand(x,z,h);/* the wild north of Altanuur comes over the border: js/am/alnorth.js */if(anWater(x,z)!==null)YUF.lean=0;}
  for(const k in YUSITES){const s=YUSITES[k],dx=Math.abs(x-s.x)-s.hw,dz=Math.abs(z-s.z)-s.hd;if(s.y===undefined||dx>=s.b||dz>=s.b)continue;const d=dx>0&&dz>0?Math.hypot(dx,dz):Math.max(dx,dz,0);if(d<s.b){h=lerp(h,s.y,smooth(s.b,0,d));YUF.lean*=smooth(0,18,d);if(k==='zoo'&&d<=0)h+=yuZoo(x,z);}}
  /* Rose's house on the mountain: the ground stops at the end of the terrace, and starts again a good way down */
  {const s=YUSITES.peakhome,dz=z-s.z-s.hd-2.5,dx=Math.abs(x-s.x);if(dz>0&&dz<420&&dx<150){const c=s.y-52*smooth(0,30,dz)-.17*dz+7*gnoise(x/22,z/22)*smooth(4,24,dz)+3*gnoise(x/8,z/8)*smooth(4,14,dz),k=smooth(150,52,dx+14*gnoise(z/30,x/30));if(c<h){h=lerp(h,c,k);yuFine(dz<60?(k>.02?-1:14):dz-60,1.6);YUF.lean*=1-k;}}}
  /* a bite out of the shore in front of the boathouse, for the boat */
  {const s=YUSITES.boathouse,d=s.x-7.6-x,w=Math.abs(z-s.z);if(d>0&&d<44&&w<30){const c=lerp(h,Math.min(h,YULAKE.y-1.5),smooth(0,3.2,d)*smooth(27,13,w+2*gnoise(x/9,z/9)));if(c<h){h=c;yuFine(-1,1.2);YUF.lean=0;YUF.wet=1;}}}
  /* the Held Breath, on Monastery Road: the ground goes from under its balcony, and comes back sixty metres down */
  {const s=YUSITES.cliffhouse,dx=x-s.x,dz=z-s.z;if(dx<130&&dx>-330&&dz>-130&&dz<330){const v=dx*YUCLF[0]+dz*YUCLF[1]-9,u=Math.abs(dx*YUCLF[1]-dz*YUCLF[0]);if(v>0&&v<300&&u<120){const c=s.y-44*smooth(0,22,v)-.13*v+6*gnoise(x/19,z/19)*smooth(4,20,v)+2.5*gnoise(x/7,z/7)*smooth(3,12,v),k=smooth(120,34,u+12*gnoise(z/26,x/26));if(c<h){h=lerp(h,c,k);yuFine(v<60?(k>.02?-1:14):v-60,1.6);YUF.lean*=1-k;}}}}
  if(!YUBARE&&YUF.lean>0)h+=yuLeant(x,z)*YUF.lean;
  return h;}
yuLine('river',430,YURIV);
/* the stream in the gorge finds its own way down from the hills to the river */
{const L=YUGORGE,n=L.length,e=YURIV.reduce((a,b)=>Math.hypot(b.x-L[n-1].x,b.z-L[n-1].z)<Math.hypot(a.x-L[n-1].x,a.z-L[n-1].z)?b:a);YUBARE=true;L.forEach((p,i)=>{const u=i/(n-1);p.y=yuLand(p.x,p.z)-lerp(26,3,smooth(.42,.8,u))-14*smooth(.0,.2,u)*smooth(.55,.35,u);p.hw=3+gnoise(i/9,4.5);});YUBARE=false;for(let i=1;i<n;i++)L[i].y=Math.min(L[i].y,L[i-1].y-.05);for(let i=n-1;i>=0;i--)L[i].y=Math.max(L[i].y,e.y+(n-1-i)*.03);}
yuLine('gorge',96,YUGORGE);

/* ---- the lie of the land leans towards the roads, so that they sit on it rather than being dug in (as ttLean does in tortanya.js) ---- */
const YUL={x0:55900,z0:-37600,n:680,m:680,s:25,S:null,W:null,M:null,C:null},YUL2={x0:61000,z0:-46600,n:420,m:372,s:25,S:null,W:null,M:null,C:null},YULZ=-37450;      /* the second is the far north's: they overlap, and it's one or the other by YULZ */
function yuLean(r){yuLeanTo(YUL,r);if(r.pts.some(p=>p.z<YULZ+300))yuLeanTo(YUL2,r);}
function yuLeanTo(D,r){const R=r.lean||(r.cls==='yustair'?46:r.cls==='yupath'?90:r.cls==='yustone'?60:170);if(!D.C)for(const k of'SWMC')D[k]=new Float32Array(D.n*D.m);YUBARE=true;
  for(let i=0;i<r.n;i+=2){const p=r.pts[i];if(p.br)continue;const d=p.y-.24-yuRaw(p.x,p.z),i0=Math.max(0,Math.ceil((p.x-R-D.x0)/D.s)),i1=Math.min(D.n-1,Math.floor((p.x+R-D.x0)/D.s)),j0=Math.max(0,Math.ceil((p.z-R-D.z0)/D.s)),j1=Math.min(D.m-1,Math.floor((p.z+R-D.z0)/D.s));
    for(let j=j0;j<=j1;j++)for(let a=i0;a<=i1;a++){const e=Math.hypot(D.x0+a*D.s-p.x,D.z0+j*D.s-p.z);if(e>=R)continue;const w=smooth(R,R<50?5:25,e),q=w*w*w*w,k=j*D.n+a;D.S[k]+=q*d;D.W[k]+=q;if(w>D.M[k])D.M[k]=w;}}
  YUBARE=false;D.dirty=true;}
function yuLeant(x,z){const D=z<YULZ?YUL2:YUL;if(!D.C)return 0;if(D.dirty){D.dirty=false;for(let q=0;q<D.C.length;q++)D.C[q]=D.W[q]>1e-9?D.S[q]/D.W[q]*D.M[q]:0;}
  const u=(x-D.x0)/D.s+.5,v=(z-D.z0)/D.s+.5,i=Math.floor(u),j=Math.floor(v);if(i<1||j<1||i>=D.n-1||j>=D.m-1)return 0;const f=u-i,g=v-j,a0=.5*(1-f)*(1-f),a2=.5*f*f,a1=1-a0-a2,b0=.5*(1-g)*(1-g),b2=.5*g*g,b1=1-b0-b2,C=D.C,k=j*D.n+i,p=k-D.n,q=k+D.n;
  return b0*(a0*C[p-1]+a1*C[p]+a2*C[p+1])+b1*(a0*C[k-1]+a1*C[k]+a2*C[k+1])+b2*(a0*C[q-1]+a1*C[q]+a2*C[q+1]);}
YUBARE=true;for(const k in YUSITES){const s=YUSITES[k];if(s.y===undefined)s.y=Math.round(yuRaw(s.x,s.z)*10)/10;}YUBARE=false;

/* ---- what's cut into it: every stretch of road, by 60 m cell ---- */
const YUG=new Map(),yuKey=(a,b)=>(a-800)*4096+b+1200;
function yuCutRoad(a,b,half,br,pk){const s={pk,ax:a.x,az:a.z,ay:a.y,dx:b.x-a.x,dz:b.z-a.z,dy:b.y-a.y,half,br:!!br};s.l2=s.dx*s.dx+s.dz*s.dz||1;const pad=half+58;
  for(let i=Math.floor((Math.min(a.x,b.x)-pad)/60);i<=Math.floor((Math.max(a.x,b.x)+pad)/60);i++)for(let j=Math.floor((Math.min(a.z,b.z)-pad)/60);j<=Math.floor((Math.max(a.z,b.z)+pad)/60);j++){const k=yuKey(i,j);let l=YUG.get(k);if(!l)YUG.set(k,l=[]);l.push(s);}}
function yuHeld(x,z,h,m){const l=YUG.get(yuKey(Math.floor(x/60),Math.floor(z/60)));if(!l)return h;let hi=1e9,lo=-1e9,cap=1e9,near=1e9,ny=0;
  for(let i=0;i<l.length;i++){const s=l[i];if(s.br)continue;let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,d2=ex*ex+ez*ez,R=s.half+58;if(d2>R*R)continue;const e=Math.sqrt(d2)-s.half,y=s.ay+t*s.dy-.24;
    if(e<near){near=e;ny=y;}const q=e>34?(e-34)*(e-34)/8:0/* 58 m out a road stops minding, and by then it mustn't be holding anything up or back, or there's a step there as high as a house */,u=e<m?y:y+1.7*(e-2)+q;if(u<hi)hi=u;const b=y-1.1*Math.max(0,e-1.6)-q;if(b>lo)lo=b;if(e<m&&y<cap)cap=y;}
  h=Math.min(Math.max(lo,Math.min(h,hi)),cap);if(m>5&&near<m+1)h-=(m<20?.8:1.3)*smooth(m+1,m-5,near);
  else if(m>2&&m<5&&near<9)h-=.45*smooth(9,5,near);
  else if(m<=2&&near<3)h=lerp(ny+.2,h,smooth(1.4,3,near));
  return h;}
function yuEdge(x,z){const l=YUG.get(yuKey(Math.floor(x/60),Math.floor(z/60)));let m=60;if(l)for(let i=0;i<l.length;i++){const s=l[i];if(s.br||s.pk&&YVK.pk)continue;let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,e=Math.sqrt(ex*ex+ez*ez)-s.half;if(e<m)m=e;}return m;}

/* ---- what grows where ---- */
const yuBlob=(x,z,cx,cz,rx,rz)=>{const q=Math.hypot((x-cx)/rx,(z-cz)/rz)+.16*gnoise(x/260,z/260)+.06*gnoise(x/70,z/70);return smooth(1,.86,q);};
const yuZooRim=(x,z)=>{const s=YUSITES.zoo,dx=Math.abs(x-s.x)-s.hw,dz=Math.abs(z-s.z)-s.hd,d=dx>0&&dz>0?Math.hypot(dx,dz):Math.max(dx,dz);return d<2||d>30||x>s.x+s.hw&&dz<20?0:smooth(2,7,d)*smooth(30,22,d);};      /* a belt of it round the zoo garden, open on the side with the gate */
const yuBamboo=(x,z)=>z<-35700&&typeof yvBam==='function'?yvBam(x,z):x<63000||x>66100||z<-29500||z>-24300?0:Math.max(yuZooRim(x,z),yuBlob(x,z,64560,-26750,950,2050));
const yuRice0=(x,z)=>x>61000&&x<64400&&z>-30300&&z<-25000?Math.max(yuBlob(x,z,62350,-27900,1000,1950),0)*(1-yuBamboo(x,z)):0;
const yuTea0=(x,z)=>x>61600&&x<65000&&z>-36000&&z<-32500?yuBlob(x,z,63250,-34300,1250,1150):0;
/* clear of roads, sites and streams */
const yuFieldOk=(x,z)=>{if(YUF.wet>0||YUF.gorge>0||yuBldAt(x,z).some(b=>dmInside(b,x,z,5)))return 0;for(const k in YUSITES){const s=YUSITES[k];if(Math.abs(x-s.x)<s.hw+13&&Math.abs(z-s.z)<s.hd+13)return 0;}if(Math.hypot(x-63200,z+34600)<150||Math.hypot(x-YUSITES.peakhome.x,z-YUSITES.peakhome.z-60)<170)return 0;return smooth(4.5,9,yuEdge(x,z));};
const yuRice=(x,z)=>{const a=yuRice0(x,z);return a>0?a*yuFieldOk(x,z):0;},yuTea=(x,z)=>{const a=yuTea0(x,z);return a>0?a*yuFieldOk(x,z):0;};
/* and on the flat, paddies in their little squares, wherever it's flat and nothing else wants the room */
const yuPlain0=(x,z)=>x>61800&&x<73200&&z>-33600&&z<-21000?smooth(-.16,.06,gnoise(x/900+1.5,z/900+8.5)+.35*gnoise(x/330,z/330+4)):0;
function yuField(x,z,h){let a=yuPlain0(x,z);if(a<=0||yuBamboo(x,z)>0||yuRice0(x,z)>0||yuTea0(x,z)>0)return 0;if(h===undefined)h=yuRaw(x,z);a*=smooth(9,4,h-YUPLAIN(z));if(a<=0||YUF.wet>0||YUF.lake>-60)return 0;for(const f of YUFLAT)if(f[5]===1){const d=Math.hypot(x-f[0],z-f[1]);if(d<f[2]*1.1)return 0;}return a*yuFieldOk(x,z)*smooth(8,30,yuPeakAt(x,z));}
/* The paddies on the plain. They lie in rows 29 m deep, each row cut up in its own way, all of it bent a little (yuPuv; the ground's shader in terrain.js has the same sums). A paddy's either all there or not there
   at all: it is if there's nothing in its way, right out to its corners, and the ground under it is as good as flat. Then it's level, a hand higher than the highest of that ground, with a bank of earth round it
   (js/yuland.js draws it near you). yuPad(I,J): {y the level, lo the lowest ground under it, h what's growing} or null. yuPadAt(x,z): the one there, and YUPE how far in from its edge.
   Which are there is written in a picture (YUPD.T, a dot each) for the ground further off, near ones first, a bit at a time */
const YUPD={on:false,W:384,H:600,D:new Uint8Array(384*600*4),T:PADT,m:new Map(),dirty:false,t:0,q:null,rw:[]};let YUPE=0;YUPD.T.value=new THREE.DataTexture(YUPD.D,YUPD.W,YUPD.H,THREE.RGBAFormat);
for(let J=0;J<YUPD.H;J++){const w=Math.floor(hash2(J,771)*256),o=Math.floor(hash2(J,772)*256);YUPD.rw.push([44+30*w/255,60*o/255]);for(let i=0;i<YUPD.W;i++){YUPD.D[(J*YUPD.W+i)*4+2]=w;YUPD.D[(J*YUPD.W+i)*4+3]=o;}}YUPD.T.value.needsUpdate=true;
const _yup=[0,0],yuPuv=(x,z)=>{x-=67000;z+=27000;const v0=.34*x+.94*z,u=.94*x-.34*z+26*Math.sin(v0/170);_yup[0]=u;_yup[1]=v0+18*Math.sin(u/230);return _yup;},yuPxz=(u,v)=>{const v0=v-18*Math.sin(u/230),u0=u-26*Math.sin(v0/170),k=.94*.94+.34*.34;return[67000+(.94*u0+.34*v0)/k,-27000+(.94*v0-.34*u0)/k];};
/* a spot in it: a, b from 0 to 1, and d metres in from the edge */
const yuPadXZ=(I,J,a,b,d)=>{const[w,o]=YUPD.rw[J+300],q=(d||0);return yuPxz(I*w-o+q+a*(w-2*q),J*29+q+b*(29-2*q));};
function yuPad(I,J){if(J<-300||J>=300||I<-192||I>=192)return null;const k=(J+300)*YUPD.W+I+192;let p=YUPD.m.get(k);if(p!==undefined)return p;p=null;let lo=1e9,hi=-1e9,ok=true;for(const[a,b]of[[.5,.5],[0,0],[1,0],[0,1],[1,1],[.5,0],[.5,1],[0,.5],[1,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){const[x,z]=yuPadXZ(I,J,a,b);if(yuPlain0(x,z)<=0||yuField(x,z)<.35){ok=false;break;}const h=yuGround0(x,z,2);if(h<lo)lo=h;if(h>hi)hi=h;if(hi-lo>1.5){ok=false;break;}}
  if(ok){const h=1+Math.floor(hash2(I*3+7,J*5+1)*254);p={y:hi+.14,lo,h:h/255,I,J};YUPD.D[k*4]=h;YUPD.dirty=true;}YUPD.m.set(k,p);return p;}
function yuPadAt(x,z){if(!YUPD.on||x<61800||x>73200||z<-33600||z>-21000)return null;const q=yuPuv(x,z),J=Math.floor(q[1]/29);if(J<-300||J>=300)return null;const[w,o]=YUPD.rw[J+300],I=Math.floor((q[0]+o)/w),a=q[0]+o-I*w,b=q[1]-J*29;YUPE=Math.min(a,w-a,b,29-b);return yuPad(I,J);}
const yuPadNear=(x,z,m)=>!!(yuPadAt(x,z)||yuPadAt(x+m,z)||yuPadAt(x-m,z)||yuPadAt(x,z+m)||yuPadAt(x,z-m));
/* the ground as it was before anybody dug it up */
const yuNoPad=(x,z)=>{const o=YUPD.on;YUPD.on=false;const h=groundH(x,z);YUPD.on=o;return h;};
/* the rice stands in steps cut along the hillside. A 10 m grid, two triangles to a square, as js/yuland.js draws it */
const YUTS=10,YUTH=1.5,YUTG=new Map();
function yuTNode(i,j){const k=(i-5000)*8192+(j+5000);let v=YUTG.get(k);if(v===undefined){const x=i*YUTS,z=j*YUTS,h=yuGround0(x,z,2);v=yuRice(x,z)>.5?h:-1e4-h;YUTG.set(k,v);}return v;}
/* the smooth height the steps are cut into, or null where there are none */
function yuTerr(x,z){if(x<61300||x>63700||z<-30100||z>-25700||roadFlatten===null)return null;const u=x/YUTS,v=z/YUTS,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,b=yuTNode(i+1,j),c=yuTNode(i,j+1);if(b<0||c<0)return null;if(f+g<1){const a=yuTNode(i,j);return a<0?null:a+(b-a)*f+(c-a)*g;}const d=yuTNode(i+1,j+1);return d<0?null:d+(c-d)*(1-f)+(b-d)*(1-g);}
/* m: 2 for the ground itself, 3 for the fine squares as drawn, more for the coarse ones, which hang back under both */
function yuGround0(x,z,m){let h=yuRaw(x,z);const e=YUF.e,dr=YUF.dr;if(roadFlatten===null)return h;
  for(const p of padsAt(x,z)){const dx=x-p.x,dz=z-p.z,d2=dx*dx+dz*dz;if(d2>(p.r+45)*(p.r+45))continue;const e=Math.max(0,Math.sqrt(d2)-p.r);h=clamp(h,p.h-e*1.1,p.h+e*1.3);}
  h=yuHeld(x,z,h,m);if(m>5&&e<12)h-=(m<20?dr:m<40?Math.min(dr*1.7,dr+4):Math.min(dr*2.6,4)/* there's never fine ground over squares as big as those */)*smooth(12,-8,e);if(m>5&&e>-8){const q=yuEndAt(x,z);if(q<12)h-=(m<20?1.6:m<40?2.6:4)*smooth(12,2,q);}return h;}
function yuGround(x,z,m){m=m||2;let h=yuGround0(x,z,m);const c=yuCutAt(x,z);
  if(c<45&&(m>2?c<(m<5?4.9:m<20?21:m<40?34:45):c<0)){const b=YUC;h=Math.min(h,c<0?b.y-2.4:b.top-(m<5?4.6:5.5));}
  if(m>2&&Math.abs(x-65710)<110&&Math.abs(z+27880)<85)h-=3.2*smooth(0,14,yuZooIn(x,z));      /* the garden has fine ground of its own */
  if(m<=2){const t=yuTerr(x,z);if(t!==null)h=Math.floor(t/YUTH)*YUTH+.06;else{const q=yuPadAt(x,z);if(q)h=q.y+(YUPE<.55?.24:0);}}else if(m>5){const t=yuTerr(x,z);if(t!==null&&yuEdge(x,z)>14&&yuTerr(x-13,z)!==null&&yuTerr(x+13,z)!==null&&yuTerr(x,z-13)!==null&&yuTerr(x,z+13)!==null)h-=m<20?3:5;}
  return h;}
/* the water at a spot: its level, or null */
function yuWater(x,z){if(x<56000)return null;if(z<-36300&&YVK.water){const w=YVK.water(x,z)??anWater(x,z);if(w!==null)return w;}if(Math.abs(x-65710)<108&&Math.abs(z+27880)<83&&yuRaw(x,z)<YUZOOY)return YUZH?YUZH.wet(x,z):null;if(yuCutAt(x,z)<0)return YUC.y;const l=YULG.get(yuLk(x,z));if(l)for(const e of l){const q=yuNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i];if(q.d<lerp(a.hw,b.hw,q.t)+1)return lerp(a.y,b.y,q.t);}
  if(Math.abs(x-YULAKE.x)<950&&Math.abs(z-YULAKE.z)<2900){yuRaw(x,z);if(YUF.lake>0)return YULAKE.y;}return null;}

/* ---- roads ---- */
const YUROADS=[],YUJ={},YUSPAN=[];
const YUSETTS='float fw=.86,fr=.52;vec2 st=vec2(m/fw,vRd.y/fr);st.x+=.5*mod(floor(st.y),2.)+.18*h21(vec2(floor(st.y),3.));float sg=h21(floor(st)),sf=smoothstep(.5,.08,max(fwidth(st.x),fwidth(st.y)));vec2 se=abs(fract(st)-.5);tar=mix(vec3(.335,.34,.335),vec3(.455,.455,.435),n1*.6+.2)*(1.+sf*((sg-.5)*.30-.45*smoothstep(.455,.5,max(se.x,se.y)))+(gr-.5)*.07*near);tar=mix(tar,vec3(.24,.27,.19),smoothstep(.62,.9,n2)*smoothstep(H-1.2,H,am)*.35);tar=mix(tar,vec3(.50,.495,.47)*(.88+.2*h21(vec2(floor(vRd.y/1.1),2.))),smoothstep(H-.36,H-.33,am));';
/* yudeck: the stones of a bridge as wide as a B road; yuplank: its timbers. A bridge keeps the class of its road, and only looks like these (r.mat) */
const YURC={yudeck:{half:4.5,lim:50,pri:5,win:60,grade:1,paint:YUSETTS},yuplank:{half:4.5,lim:50,pri:5,win:60,grade:1,paint:'float pk=vRd.y/.24,pf=fract(pk),ph=h21(vec2(floor(pk),5.)),pa=smoothstep(.5,.1,fwidth(pk));tar=mix(vec3(.24,.165,.11),vec3(.36,.26,.175),ph)*(.82+.3*vn(vec2(m*1.2,pk*9.)));tar*=1.-pa*.7*smoothstep(.40,.47,abs(pf-.5));'},yustone:{half:2.9,lim:30,pri:3,win:60,grade:.1,paint:'float fw=.86,fr=.52;vec2 st=vec2(m/fw,vRd.y/fr);st.x+=.5*mod(floor(st.y),2.)+.18*h21(vec2(floor(st.y),3.));float sg=h21(floor(st)),sf=smoothstep(.5,.08,max(fwidth(st.x),fwidth(st.y)));vec2 se=abs(fract(st)-.5);tar=mix(vec3(.335,.34,.335),vec3(.455,.455,.435),n1*.6+.2)*(1.+sf*((sg-.5)*.30-.45*smoothstep(.455,.5,max(se.x,se.y)))+(gr-.5)*.07*near);tar=mix(tar,vec3(.24,.27,.19),smoothstep(.62,.9,n2)*smoothstep(H-1.2,H,am)*.35);tar=mix(tar,vec3(.50,.495,.47)*(.88+.2*h21(vec2(floor(vRd.y/1.1),2.))),smoothstep(H-.36,H-.33,am));'},
  yupath:{half:1.15,lim:20,pri:2,win:40,grade:.19,paint:'tar=mix(vec3(.30,.245,.165),vec3(.43,.37,.26),n1*.7+.2*n2)*(1.+(gr-.5)*.22*near);vec2 sp=vec2(m*1.15+.35*sin(floor(vRd.y/.72)*4.),vRd.y/.72);float so=length((fract(sp)-.5)*vec2(1.,.92)),ss=step(.18,h21(vec2(floor(sp.y),7.)))*step(abs(floor(sp.x)+.5),1.1);tar=mix(tar,vec3(.46,.46,.44)*(.8+.35*h21(floor(sp)+3.)),ss*smoothstep(.46,.40,so)*.9);soft=smoothstep(H-.05,H-.62,am+(vn(vWP.xz*1.4)-.5)*.55+(vn(vWP.xz*.37)-.5)*.3);soft=max(soft,ss*smoothstep(.46,.40,so)*smoothstep(H+.1,H-.2,am));if(vWP.z<-37000.){float hi=smoothstep(1190.,1290.,vWP.y);tar=mix(tar,vec3(.50,.49,.48),hi*.35);soft*=1.-hi*.55*smoothstep(.66,.84,n1*.5+n2*.5);}'},
  yustair:{half:2.4,lim:10,pri:2,win:40,grade:1},
  /* a way to one house and nowhere else (Lip Lane past its bridge): two worn lines, grass between them and grass to the edge, the same as beside it */
  yugrass:{half:3.2,lim:25,pri:4,win:60,grade:1,paint:'vec3 gs=mix(vec3(.175,.24,.095),vec3(.285,.315,.13),n1*.5+.5*vn(vWP.xz*.09))*(.90+.42*n2);gs=mix(gs,mix(vec3(.29,.185,.075),vec3(.41,.26,.085),n2),smoothstep(.44,.70,vn(vWP.xz*.11+3.)*.5+vn(vWP.xz*.9+7.)*.5)*.45);float wt=smoothstep(.52,.14,abs(am-.86+.26*(vn(vRd.yy*.045)-.5))),bk=vn(vec2(vRd.y*.32,m*1.7)+3.)*.6+n2*.4;vec3 er=mix(vec3(.255,.20,.13),vec3(.40,.325,.22),n1*.5+.5*n2)*(1.+(gr-.5)*.30*near);er=mix(er,vec3(.46,.44,.40)*(.7+.5*n2),smoothstep(.76,.84,vn(vWP.xz*3.3+5.))*near);if(vWP.z<-37000.)er=mix(er,vec3(.52,.54,.58)*(.8+.3*n2),smoothstep(1190.,1290.,vWP.y)*.7);tar=er;soft=wt*smoothstep(.10,.40,bk+.22*wt)*.94;'}};
/* name, class, line in km, speed limit. In the order they're laid: each one meets those before it */
const YULINESR=[
  ['Y1','a',[[56,30.5],[56.22,30.5],[56.62,30.48],[57.1,30.28],[57.55,29.98],[57.98,29.52],[58.28,29.0],[58.42,28.62],[58.6,28.44],[58.8,28.56],[58.86,28.9],[58.92,29.4],[59.03,29.95],[59.2,30.5],[59.36,31.05],[59.47,31.5],[59.66,31.68],[59.86,31.54],[59.9,31.1],[59.95,30.6],[60.07,30.0],[60.22,29.5],[60.4,29.24],[60.62,29.26],[60.72,29.6],[60.8,30.05],[61.0,30.45],[61.4,30.66],[61.9,30.66],[62.45,30.52],[63.0,30.3],[63.55,29.98],[64.1,29.62],[64.55,29.36],[65.0,28.9],[65.45,28.38],[65.88,28.08],[66.25,28.0],[66.6,28.0],[67.0,28.0],[67.6,28.0],[67.95,28.03]],90],
  ['Y3','b',[[62.6,30.46],[62.7,30.85],[62.62,31.35],[62.25,31.75],[62.12,32.15],[62.4,32.45],[62.85,32.5],[63.08,32.74],[62.9,33.0],[62.45,33.08],[62.22,33.36],[62.5,33.64],[62.95,33.66],[63.24,33.9],[63.12,34.25],[63.2,34.6],[63.45,34.93],[63.9,35.02],[64.25,34.82],[64.55,34.98],[64.8,35.27],[65.1,35.38],[65.4,35.4],[65.75,35.22],[65.72,34.9],[66.02,34.68],[66.35,34.84],[66.62,34.7],[66.7,34.3],[66.85,33.95],[67.2,33.6],[67.62,33.15],[68.05,32.75],[68.35,32.2],[68.42,31.5],[68.25,30.8],[67.95,30.2],[67.6,29.7],[67.42,29.3],[67.37,28.9],[67.365,28.4],[67.36,28.0]],80],
  ['Y2','b',[[67,28],[67,27.7],[67.02,27.35],[67.15,27.0],[67.4,26.68],[67.32,26.3],[67.02,25.85],[66.76,25.35],[66.55,24.9],[66.2,24.62],[65.85,24.36],[65.78,23.95],[65.84,23.5],[66.12,23.18],[66.55,22.98],[66.9,22.62],[67.2,22.15],[67.52,21.84],[67.8,21.75],[68.1,21.74],[68.5,21.84],[69.0,22.25],[69.5,22.8],[70.2,23.25],[70.95,23.55],[71.55,24.0],[71.84,24.6],[71.86,25.3]],80],
  ['Y4','b',[[67.95,28.03],[68.35,28.18],[68.65,28.25],[69.05,28.24],[69.45,28.0],[69.75,27.55],[70.05,27.27],[70.36,27.2],[71.0,27.2],[71.64,27.2],[71.95,27.13],[72.16,26.85],[72.22,26.4],[72.1,25.95],[71.92,25.62],[71.86,25.3]],80],
  /* the capital's streets */
  ['Drum Street','yustone',[[67,28],[67,28.28],[67,28.562]],30],['Lantern Street','yustone',[[66.38,28.299],[66.75,28.299],[67,28.299],[67.37,28.299],[67.64,28.299]],30],['Silk Street','yustone',[[66.5,28.0],[66.5,28.5],[66.5,29.05]],30],['Scholars\' Street','yustone',[[67.51,28.0],[67.51,28.5],[67.51,29.05]],30],
  ['West Moat Walk','yustone',[[66.755,28.0],[66.755,28.6],[66.755,29.26]],30],['East Moat Walk','yustone',[[67.245,28.0],[67.245,28.6],[67.245,29.26]],30],['North Moat Walk','yustone',[[66.755,29.262],[67.0,29.262],[67.245,29.262]],30],
  ['Willow Lane','yustone',[[66.5,28.65],[66.755,28.65]],30],['Plum Lane','yustone',[[66.5,29.0],[66.755,29.0]],30],['Fan Lane','yustone',[[67.245,28.65],[67.51,28.65]],30],['Ink Lane','yustone',[[67.245,29.0],[67.51,29.0]],30],['Court Lane','yustone',[[66.755,28.54],[67.0,28.54],[67.245,28.54]],30],
  ['Kiln Street','yustone',[[66.6,28.0],[66.605,27.85],[66.62,27.7]],30],['Low Lantern Street','yustone',[[66.62,27.7],[67.0,27.7],[67.38,27.7]],30],['Ferry Street','yustone',[[67.4,28.0],[67.395,27.85],[67.38,27.7]],30],
  /* Tingqiao: along its canals */
  ['North Quay','yustone',[[65.785,23.91],[66.2,23.91],[66.5,23.91],[66.79,23.91]],20],['South Quay','yustone',[[65.79,23.89],[66.2,23.89],[66.5,23.89],[66.79,23.89]],20],['Willow Quay','yustone',[[66.19,24.24],[66.19,23.91]],20],['Heron Quay','yustone',[[66.19,23.89],[66.19,23.58]],20],['Lotus Quay','yustone',[[66.21,24.24],[66.21,23.91]],20],['Reed Quay','yustone',[[66.21,23.89],[66.21,23.76],[66.21,23.685],[66.216,23.666],[66.236,23.66],[66.3,23.66],[66.5,23.66],[66.79,23.66]],20],
  ['Listening Bridge','yustone',[[66.42,23.91],[66.42,23.89]],20],['Two Sisters Bridge','yustone',[[66.02,23.91],[66.02,23.89]],20],['Ladle Bridge','yustone',[[66.64,23.91],[66.64,23.89]],20],['North Lane','yustone',[[66.21,24.1],[66.45,24.09],[66.52,23.91]],20],['Weavers\' Lane','yustone',[[66.79,23.91],[66.8,23.78],[66.79,23.66]],20],['Fishgate','yustone',[[65.86,24.37],[66.02,24.245],[66.19,24.24]],20],
  /* Chayun, and Taowan by the lake */
  ['Steeping Lane','yustone',[[63.2,34.6],[63.3,34.64],[63.36,34.74],[63.3,34.83],[63.4,34.905]],20],['Upper Lane','yustone',[[63.17,34.5],[63.08,34.58],[63.09,34.7],[63.2,34.735],[63.36,34.74]],20],
  ['Kiln Lane','yustone',[[71.86,25.3],[71.94,25.33],[72.02,25.29],[72.06,25.2],[72.02,25.12],[71.9,25.09],[71.857,25.05]],20],['Net Lane','yustone',[[71.86,25.36],[71.74,25.37],[71.69,25.31],[71.73,25.22],[71.86,25.2]],20],
  /* lanes */
  ['Bamboo Lane','lane',[[64.45,29.42],[64.36,29.05],[64.54,28.6],[64.42,28.15],[64.6,27.7],[64.42,27.3],[64.48,26.85],[64.6,26.45],[64.86,26.1],[64.88,25.65],[65.15,25.2],[65.45,24.75],[65.83,24.3]],50],
  ['Terrace Lane','lane',[[62.3,30.57],[62.22,30.25],[62.0,29.8],[61.98,29.3],[62.2,28.85],[62.32,28.4],[62.12,27.95],[62.2,27.45],[62.5,27.08],[62.9,26.95],[63.3,27.1],[63.75,27.02],[64.1,27.15],[64.43,27.2]],50],
  ['Whistling Lane','lane',[[63.24,33.9],[63.44,33.845],[63.68,33.865],[63.88,33.825],[64.03,33.80],[64.124,33.782]],30],['Garden Lane','lane',[[65.88,28.08],[65.871,28.0],[65.868,27.94],[65.868,27.88],[65.868,27.81]],30],
  ['Monastery Road','lane',[[68.0,32.8],[68.3,32.86],[68.75,32.9],[69.1,33.02],[69.22,33.35],[69.18,33.7],[69.45,33.92],[69.8,33.75],[70.05,33.45],[70.42,33.38],[70.72,33.55],[70.66,33.82],[70.3,33.88],[70.0,34.02],[69.98,34.26],[70.25,34.33],[70.57,34.31]],50],
  /* on foot */
  ['The Long Stair','yustair',[[70.6,34.325],[70.6,34.395],[70.548,34.43],[70.548,34.495],[70.6,34.53],[70.6,34.582]],10],
  ['Sunrise Trail','yupath',[[63.78,29.83],[63.95,30.05],[64.2,30.2],[64.15,30.45],[64.35,30.62],[64.7,30.55],[64.98,30.75],[65.0,31.1],[64.82,31.38],[64.5,31.44],[64.34,31.25],[64.44,31.07],[64.59,31.17]],20],
  ['Porters\' Path','yupath',[[63.09,34.7],[62.95,34.95],[62.72,35.2],[62.9,35.5],[63.3,35.66],[63.75,35.55],[64.15,35.7],[64.55,35.72],[64.82,35.55],[64.86,35.3]],20],
  ['Heron Walk','yupath',[[69.93,27.36],[70.1,27.0],[70.17,26.5],[70.16,26.0],[70.25,25.4],[70.32,24.9],[70.52,24.45],[70.78,24.05],[70.96,23.56]],20],
  ['Reserve Walk','yupath',[[64.6,26.95],[64.67,26.99],[64.76,26.985],[64.79,26.94],[64.74,26.905],[64.65,26.91],[64.6,26.95]],20],['Reserve Path','yupath',[[64.4606,26.9478],[64.47,26.95],[64.53,26.955],[64.6,26.95]],20],
  /* to the doors of homes. q: laid through what's there already: any house in the way isn't built, and no other moves */
  ['Persimmon Lane','yustone',[[66.755,28.838],[66.72,28.838],[66.655,28.838]],20,'q'],['Kettle Lane','lane',[[63.124,34.25],[63.25,34.33],[63.4,34.405],[63.45,34.4195],[63.495,34.4195],[63.521,34.4205],[63.534,34.429]],30,'q'],['Oar Lane','lane',[[71.692,25.315],[71.662,25.36],[71.628,25.415],[71.588,25.442]],20,'q'],
  /* from the Y1 to the bays in front of the Unhurried Crane */['Crane Lane','yustone',[[67.2,28.0],[67.2,27.99],[67.2,27.9785]],20,'q']];
function yuMake(name,cls,pts,o){const rc=RC[cls],r=Object.assign({name,cls,pts,nv:true,land:'yunhai',half:rc.half,pri:rc.pri},o);remeasure(r);return r;}
const yuAdd=r=>{markDone(r);ROADS.push(r);YUROADS.push(r);return r;};
/* over water, or a drop: how high the road has to be there, or null */
function yuOver(x,z){const l=YULG.get(yuLk(x,z));let y=null;if(l)for(const e of l){const q=yuNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i],hw=lerp(a.hw,b.hw,q.t);if(e.L.k==='river'&&q.d<hw+5)y=lerp(a.y,b.y,q.t)+6.6;else if(e.L.k==='gorge'&&q.d<hw+3)y=lerp(a.y,b.y,q.t)+3.2;else if(e.L.k==='beck'&&q.d<hw+3)y=lerp(a.y,b.y,q.t)+3.4;}return y;}
function yuHeights(r,g,L){const pins=[],OV=[];YUBARE=true;for(const p of r.pts){yuRaw(p.x,p.z);const lk=YUF.lake;p.t=yuRaw(p.x,p.z)+(r.cls==='yupath'&&p.z<-36000?.08:.24)+yuLeant(p.x,p.z)*YUF.lean;const o=yuOver(p.x,p.z);if(o!==null)p.t=Math.max(p.t,o);if(lk>-6)p.t=Math.max(p.t,YULAKE.y+2.6);if(yuCutAt(p.x,p.z)<8)p.t=YUC.top+.24;}YUBARE=false;
  if(r.name==='Garden Lane')r.pts.forEach((p,i)=>{if(p.z>-27948)pins.push({i,y:YUSITES.zoocars.y+.2});});      /* level with the car park beside it */
  if(r.name==='Y1')r.pts.forEach((p,i)=>{if(p.x<56225)pins.push({i,y:1080});});
  r.pts.forEach((p,i)=>{const e=i===0||i===r.n-1,m=heightOnDone(p.x,p.z,e?25:9);if(m&&(e||m.d<m.r.half+1.5))pins.push({i,y:m.y});});
  /* a bridge over the river is level from bank to bank */
  {const O=r.pts.map(p=>{const y=yuOver(p.x,p.z);return y!==null&&y-YUPLAIN(p.z)>0&&YULG.get(yuLk(p.x,p.z)).some(e=>e.L.k==='river'&&yuNear(e,p.x,p.z).d<60)?y:0;});for(let i=0;i<r.n;i++)if(O[i]){let j=i;while(j<r.n-1&&O[j+1])j++;const y=Math.max(...O.slice(i,j+1));for(let q=Math.max(0,i-3);q<=Math.min(r.n-1,j+3);q++)pins.push({i:q,y});OV.push([Math.max(0,i-3),Math.min(r.n-1,j+3),y]);i=j;}}
  for(const k in YUSITES){const s=YUSITES[k];if(k==='palace'||k==='pandas'&&r.cls!=='yupath')continue;r.pts.forEach((p,i)=>{if(Math.abs(p.x-s.x)<s.hw+1&&Math.abs(p.z-s.z)<s.hd+1&&!pins.some(q=>q.i===i))pins.push({i,y:s.y+(s.park?r.cls==='yupath'?.07:.10:.2)});});}
  /* the far end of the Lakeside Walk stands clear of the pool beside it */if(r.name==='Lakeside Walk')r.pts.forEach((p,i)=>{if(p.s>r.len-60)pins.push({i,y:Math.max(p.t,723.5)});});
  /* Monastery Road was laid round where the Held Breath first stood, and keeps to that */
  if(r.name==='Monastery Road')r.pts.forEach((p,i)=>{if(Math.abs(p.x-69330)<18&&Math.abs(p.z+33860)<16&&!pins.some(q=>q.i===i))pins.push({i,y:678.1});});
  pins.sort((a,b)=>a.i-b.i);let h;
  if(r.cls==='yustair'){/* eight flights, with a landing after each fifty steps */
    const a=YUSITES.stairfoot.y+.2,b=YUSITES.monastery.y+.2,F=8,lead=8,land=5,run=(r.len-2*lead-(F-1)*land)/F;r.flights=[];for(let k=0;k<F;k++){const s=lead+k*(run+land);r.flights.push({s0:s,s1:s+run,y0:lerp(a,b,k/F),y1:lerp(a,b,(k+1)/F),n:50});}
    h=r.pts.map(p=>{let y=a;for(const f of r.flights)if(p.s>=f.s0)y=lerp(f.y0,f.y1,clamp((p.s-f.s0)/(f.s1-f.s0),0,1));return y;});}
  else h=nvProfile(r.pts,r.pts.map(p=>p.hp?g*.62:g),L,pins,r.len/(r.n-1));
  if(r.cls!=='yustair')for(const e of[0,1]){let d=0,at=null;const i=e?r.n-1:0,st=e?-1:1;for(let k=0;k<6;k++){const j=i+st*k,p=r.pts[j];if(!p)break;const m=heightOnDone(p.x,p.z,9);if(!m||!m.r.land||m.d>m.r.half+1.2)break;d=m.y-h[j];h[j]=m.y;at=j;}if(at!==null)for(let j=at+st;j>=0&&j<r.n;j+=st){const u=Math.abs(r.pts[j].s-r.pts[at].s);if(u>40)break;h[j]+=d*smooth(40,0,u);}}
  /* off the end of a level bridge the slope comes on gradually */
  for(const[a,b,y]of OV)for(const[i0,st]of[[a,-1],[b,1]])for(let j=i0+st;j>=0&&j<r.n;j+=st){const d=Math.abs(r.pts[j].s-r.pts[i0].s),m=d<70?g*1.05*d*d/140:g*1.05*(d-35);if(Math.abs(h[j]-y)<=m&&d>70)break;h[j]=clamp(h[j],y-m,y+m);}
  if(r.name==='Crane Lane')r.pts.forEach((p,i)=>{h[i]=lerp(h[i],YUSITES.hotel.y+.03,smooth(6.5,15,p.s));});      /* down onto the hotel's court, or the grass comes up through that */
  r.pts.forEach((p,i)=>p.y=h[i]);}
function yuBends(r,lim){r.pts.forEach((p,i)=>{const a=r.pts[Math.max(0,i-3)],b=r.pts[Math.min(r.n-1,i+3)],q=clamp(a.tx*b.tx+a.tz*b.tz,-1,1);p.k=Math.acos(q)/Math.max(1,b.s-a.s);p.cv=Math.sign(a.tx*b.tz-a.tz*b.tx);p.hp=p.k>.022&&(r.cls==='a'||r.cls==='b');p.ped=p.br=false;});
  const sl=r.pts.map(p=>p.k>.012);r.pts.forEach((p,i)=>{const pl=PLACES.find(q=>q.land==='yunhai'&&Math.hypot(p.x-q.x,p.z-q.z)<q.R);let b=false;if(r.cls==='a'||r.cls==='b')for(let q=Math.max(0,i-7);q<=Math.min(r.n-1,i+7);q++)if(sl[q]){b=true;break;}p.lim=pl&&lim>50?50:b?Math.min(lim,50):lim;});}
/* a stretch of road r from sample a to b, as a road of its own */
const yuPart=(r,a,b,o)=>{const q=Object.assign({},r,{pts:r.pts.slice(a,b+1).map(p=>({...p}))},o);remeasure(q);return q;};
const YUPLACES=[['Lanshu','town',67,28.4,.86],['Tingqiao','village',66.28,23.9,.52],['Chayun','village',63.2,34.62,.26],['Taowan','village',71.87,25.28,.27]];
function yunhaiRoads(){Object.assign(RC,YURC);
  for(const[name,type,e,n,R]of YUPLACES){const[x,z]=WP([e,n]);PLACES.push({name,type,at:[e,n],r:R,land:'yunhai',x,z,R:R*KM,base:yuRaw(x,z)});}
  for(const[name,cls,line,lim,quiet]of YULINESR){const st=cls==='yupath'?4:cls==='yustair'?2:cls==='yustone'?name.endsWith('Bridge')?2:5:NVSTEP,r=yuMake(name,cls,cls==='yustair'?yuStraight(line,st):dmCurve(line,st));r.quiet=!!quiet;if(YVR.has(name))r.still=true;if(quiet||cls[0]==='y'||name==='Monastery Road'||name==='Whistling Lane')r.noTraffic=true;if(name==='Snowfoot Lane'){r.mat='yugrass';r.fade=[0,1];}if(name==='Y5')r.noTraffic=false;/* quiet, but you'd meet somebody */if(cls==='yustair'||cls==='yupath')r.noride=true;yuBends(r,lim);
    yuHeights(r,cls==='a'?.072:cls==='b'?.085:cls==='yupath'?.19:.115,cls==='a'?230:cls==='b'?170:cls==='lane'?120:cls==='yupath'?50:90);yuAdd(r);yuLean(r);if(cls==='yustair')r.noMesh=true;YUJ[name]=r;}
  YUBARE=false;
  /* bridges: where a road is over water with straight sides, over the river, over the gorge, or at one of the humps on the causeway */
  const humps={Y4:[[70520,34,2.3],[71000,44,3.0],[71480,34,2.3]]};
  for(const r of YUROADS.slice()){if(r.cls==='yupath'||r.cls==='yustair')continue;const f=r.pts.map(p=>{const y=yuOver(p.x,p.z);const c=yuCutAt(p.x,p.z);if(c<(r.cls==='yustone'?1.2:3))return YUC.n;if(y!==null){const l=YULG.get(yuLk(p.x,p.z)).find(e=>e.L.k==='river'&&yuNear(e,p.x,p.z).d<62);return l?'river':YULG.get(yuLk(p.x,p.z)).some(e=>e.L.k==='beck')?'timber':'brook';}return null;});
    if(r.name==='Y3')r.pts.forEach((p,i)=>{if(Math.abs(p.x-65160)<130&&Math.abs(p.z+35380)<120&&(f[i]||p.y-yuRaw(p.x,p.z)>2.2))f[i]='gorge';});
    for(const h of humps[r.name]||[])r.pts.forEach((p,i)=>{const d=Math.abs(p.x-h[0]);if(d<h[1]/2)f[i]='hump';if(d<h[1]*.95&&Math.abs(p.z+27200)<40)p.y+=h[2]*(.5+.5*Math.cos(Math.PI*d/(h[1]*.95)));});
    const at=[];for(let i=0;i<r.n;i++)if(f[i]){let j=i;while(j<r.n-1&&f[j+1])j++;at.push([Math.max(r.name.endsWith('Bridge')?0:1,i-1),Math.min(r.n-(r.name.endsWith('Bridge')?1:2),j+1),f[i]]);i=j;}
    if(!at.length)continue;const L=[];let k=0,past=false;for(const[a,b,w]of at){if(a>k)L.push(yuPart(r,k,a));const s=yuPart(r,a,b,{rope:true,span:w,name:r.name.endsWith('Bridge')?r.name:w==='river'?'Bridge over the Manhe':w==='gorge'?'The Rain Bridge':w==='timber'?'Lip Bridge':r.name});
        if(w==='canal'&&s.n>2){const y0=s.pts[0].y,y1=s.pts[s.n-1].y,hh=r.name.endsWith('Bridge')?1.95:.34;s.pts.forEach(p=>{const u=p.s/s.len;p.y=lerp(y0,y1,u)+hh*Math.pow(Math.sin(Math.PI*u),r.name.endsWith('Bridge')?1.25:2);});}
        if(w==='timber'){s.mat='yuplank';past=r.name==='Lip Lane';}if(r.cls==='b')s.mat=w==='gorge'?'yuplank':'yudeck';s.pts.forEach((p,i)=>p.br=true);L.push(s);YUSPAN.push(s);k=b;}if(k<r.n-1){const e=yuPart(r,k,r.n-1);L.push(e);/* past Lip Bridge the lane's a track across the grass */if(past){e.mat='yugrass';e.fade=[0,1];for(const p of e.pts)p.lim=Math.min(p.lim,25);}}
    ROADS.splice(ROADS.indexOf(r),1,...L);YUROADS.splice(YUROADS.indexOf(r),1,...L);if(!r.name.endsWith('Bridge'))YUJ[r.name]=L[0].rope?L[1]:L[0];else YUJ[r.name]=L.find(q=>q.rope);}
  /* a small road begins at the edge of the bigger one it joins, not in the middle of it */
  for(const r of YUROADS){if(!['yustone','lane','yupath'].includes(r.cls)||r.rope)continue;for(const e of[0,1]){const q=r.pts[e?r.n-1:0];let H=null;for(const o of YUROADS)if(o!==r&&o.half>r.half+.05&&!o.rope){let bi=-1,bd=o.half;for(let i=1;i<o.n;i++){const a=o.pts[i-1],b=o.pts[i];if(Math.abs(a.x-q.x)>16||Math.abs(a.z-q.z)>16)continue;const e=segDist(q.x,q.z,[a.x,a.z],[b.x,b.z]);if(e.d<bd&&!(i===1&&e.t===0||i===o.n-1&&e.t===1)){bd=e.d;bi=i;}}if(bi>=0&&(!H||bd<H.bd))H={o,bi,bd};}
      if(!H)continue;const lim=H.o.half-.4,d=p=>{let m=1e9;for(let i=Math.max(1,H.bi-6);i<Math.min(H.o.n,H.bi+7);i++){const a=H.o.pts[i-1],b=H.o.pts[i];m=Math.min(m,segDist(p.x,p.z,[a.x,a.z],[b.x,b.z]).d);}return m;};let k=0;const at=i=>r.pts[e?r.pts.length-1-i:i];while(k<5&&d(at(k+1))<lim)k++;const a=at(k),b=at(k+1),da=d(a),db=d(b);if(db<=lim)continue;const t=clamp((lim-da)/(db-da),0,1),n={...a,x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),y:lerp(a.y,b.y,t)};
      if(e)r.pts.splice(r.pts.length-1-k,k+1,n);else r.pts.splice(0,k+1,n);remeasure(r);}}
  for(const r of YUROADS)for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];yuCutRoad(a,b,r.half,a.br||b.br,YVR.has(r.name));}
  for(const r of YUROADS){const E=r.rope&&r.span!=='canal'&&r.span!=='hump';if(r.rope&&!E||r.cls==='yustair')continue;for(const e of[0,1]){const p=r.pts[e?r.n-1:0];if(E||r.cls!=='yustone'&&p.z<-36000/* where two meet at a slant neither's strips reach into the corner */||!YUROADS.some(o=>o!==r&&o.pts.some(q=>Math.abs(q.x-p.x)<30&&Math.abs(q.z-p.z)<30&&Math.hypot(q.x-p.x,q.z-p.z)<o.half+9)))yuEndPut(p,r.half);}}
  soon({far:'yunhai'},()=>landFar(LANDS.yunhai));}
/* the fine ground beside a road (js/yuland.js) goes straight out from it either side, and so stops short at a bridge, or where the road does: round the end of it there was only the coarse ground, metres lower than
   the bank it should be, with the grass standing in the air where the bank was. yuEndAt: metres out from such a place, less than 14 where the ground's drawn in fine squares on its account */
const YUEND=new Map();function yuEndPut(p,half){const R=half+34,pad=R+78,o={x:p.x,z:p.z,R};for(let i=Math.floor((p.x-pad)/60);i<=Math.floor((p.x+pad)/60);i++)for(let j=Math.floor((p.z-pad)/60);j<=Math.floor((p.z+pad)/60);j++){const k=yuKey(i,j);let l=YUEND.get(k);if(!l)YUEND.set(k,l=[]);l.push(o);}}
function yuEndAt(x,z){const l=YUEND.get(yuKey(Math.floor(x/60),Math.floor(z/60)));let m=1e9;if(l)for(const o of l)m=Math.min(m,Math.hypot(o.x-x,o.z-z)-o.R+14);return m;}
/* straight runs with corners just rounded */
function yuStraight(L,st){const o=[];L=L.map(WP);for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/st));for(let k=i>1?1:0;k<=n;k++)o.push({x:lerp(a[0],b[0],k/n),z:lerp(a[1],b[1],k/n)});}for(let t=0;t<3;t++){const X=o.map(p=>p.x),Z=o.map(p=>p.z);for(let i=1;i<o.length-1;i++){o[i].x=(X[i-1]+X[i+1]+2*X[i])/4;o[i].z=(Z[i-1]+Z[i+1]+2*Z[i])/4;}}return o;}

/* ---- the stone peaks: hundreds of metres of grey limestone standing up out of the flat, in rows along the river and round the lake.
   The ground under one is only a skirt of fallen stone: what you see is a shape of its own (js/yuland.js) ---- */
const YUPEAK=[];
/* on a slope it goes down to the lowest ground anywhere round it, and a bit, however far off you see it from; its top stays where it was */
const yuFoot=p=>{let y=p.y;for(let a=0;a<14;a++)for(const q of[.8,1.12])y=Math.min(y,yuRaw(p.x+Math.cos(a*.449)*p.r*q,p.z+Math.sin(a*.449)*p.r*q));y-=.04*p.r+(p.y-y)*.25;p.h+=p.y-y;p.y=y;};
function yuPeaks(){const r=mulberry(80808);let n=0;
  /* three that stand by the house on the mountain: they keep it to itself, and leave the south open */
  for(const[x,z,R,h,v]of[[64246,-33812,36,92,1],[64030,-33652,31,96,3],[64262,-33640,34,104,0]])YUPEAK.push({x,z,y:Math.min(...[0,1,2,3].map(b=>yuRaw(x+Math.cos(b*1.57)*R*.8,z+Math.sin(b*1.57)*R*.8))),r:R,h,v,rot:v*1.3});for(const p of YUPEAK)yuFoot(p);
  const ok=(x,z,R)=>{if(x<61800||x>73600||z<-36400||z>-20000)return false;const m=R+26;for(let a=0;a<12;a++)for(const q of[.55,1]){const X=x+Math.cos(a/12*6.2832)*m*q,Z=z+Math.sin(a/12*6.2832)*m*q;if(yuEdge(X,Z)<30||yuWater(X,Z)!==null||yuRice0(X,Z)>0||yuTea0(X,Z)>0)return false;}
    if(yuEdge(x,z)<34)return false;for(const f of YUFLAT)if(Math.hypot(x-f[0],z-f[1])<f[2]+R+40)return false;for(const k in YUSITES){const s=YUSITES[k];if(Math.abs(x-s.x)<s.hw+R+50&&Math.abs(z-s.z)<s.hd+R+50)return false;}
    if(Math.hypot(x-YUMON[0],z-YUMON[1])<1300||Math.hypot(x-YUHERON[0],z-YUHERON[1])<900)return false;return YUPEAK.every(p=>Math.hypot(p.x-x,p.z-z)>(p.r+R)*.72);};
  for(let k=0;k<5200&&n<170;k++){let x,z;if(k%5<3){const p=YURIV[Math.floor(lerp(330,1010,r()))%YURIV.length],s=r()<.5?-1:1,d=130+r()*r()*1300;x=p.x-p.tz*s*d;z=p.z+p.tx*s*d;}else if(k%5===3){const a=r()*6.2832,q=1.35+r()*1.1;x=YULAKE.x+Math.cos(a)*YULAKE.rx*q*1.2;z=YULAKE.z+Math.sin(a)*YULAKE.rz*q*.9;}else{x=62500+r()*10500;z=-35000+r()*14000;}
    const R=42+r()*r()*76;if(!ok(x,z,R))continue;const y=yuRaw(x,z);if(y>640)continue;YUPEAK.push({x,z,y,r:R,h:R*(1.9+r()*1.9)+40*r(),v:Math.floor(r()*5),rot:r()*6.2832});n++;}
  /* and the ones that shoulder up round the two mountains */
  for(const[cx,cz,q0,q1,m]of[[YUMON[0],YUMON[1],150,620,26],[YUHERON[0],YUHERON[1],260,620,9]]){let c=0;for(let k=0;k<700&&c<m;k++){const a=r()*6.2832,q=q0+r()*(q1-q0),x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q*1.05,R=26+r()*38;let bad=false;for(let b=0;b<10;b++)for(const e of[.6,1])if(yuEdge(x+Math.cos(b*.628)*(R+16)*e,z+Math.sin(b*.628)*(R+16)*e)<16){bad=true;break;}if(bad||yuEdge(x,z)<30||yuSiteAt(x,z,R+8)||YUPEAK.some(p=>Math.hypot(p.x-x,p.z-z)<(p.r+R)*.62))continue;const y=Math.min(...[0,1,2,3].map(b=>yuRaw(x+Math.cos(b*1.57)*R*.8,z+Math.sin(b*1.57)*R*.8)));if(y<560&&cx===YUMON[0])continue;YUPEAK.push({x,z,y,r:R,h:R*(2.0+r()*1.5),v:Math.floor(r()*5),rot:r()*6.2832});yuFoot(YUPEAK[YUPEAK.length-1]);c++;}}
  YVK.pk=false;YVK.peaks();for(const p of YUPEAK)addCirc(p.x,p.z,p.r*.86,p.y-60,p.y+60);}
/* inside, or close to, the foot of one? metres out from it */
const yuPeakAt=(x,z)=>{let b=1e9;for(const p of YUPEAK){const dx=x-p.x,dz=z-p.z;if(Math.abs(dx)<260&&Math.abs(dz)<260)b=Math.min(b,Math.hypot(dx,dz)-p.r);}return b;};

/* ---- plots ---- */
const YUBLD=[],YUBG=new Map(),yuBldAt=(x,z)=>YUBG.get(Math.floor(x/40)*4096+Math.floor(z/40))||NOPADS;
function yuBldPut(b){b.i=YUBLD.length;YUBLD.push(b);const R=Math.hypot(b.w,b.d)/2+13;for(let i=Math.floor((b.x-R)/40);i<=Math.floor((b.x+R)/40);i++)for(let j=Math.floor((b.z-R)/40);j<=Math.floor((b.z+R)/40);j++){const k=i*4096+j;let l=YUBG.get(k);if(!l)YUBG.set(k,l=[]);l.push(b);}}
const yuBldAdd=b=>{if(YUROADS.some(r=>r.quiet&&r.pts.some(p=>Math.hypot(p.x-b.x,p.z-b.z)<Math.max(b.w,b.d)/2+r.half+.8)))return;yuBldPut(b);addRect(b.x,b.z,b.w/2,b.d/2,b.rot);addRoof(b.x,b.z,b.w/2+.7,b.d/2+1.1,b.rot);plotTake(b.x,b.z,Math.max(b.w,b.d)/2+.5);};
const yuSiteAt=(x,z,m)=>{for(const k in YUSITES){const s=YUSITES[k];if(Math.abs(x-s.x)<s.hw+m&&Math.abs(z-s.z)<s.hd+m)return k;}return null;};
/* what a street's made of. w,d: how wide and deep; f: floors; gp: how often there's a space between, and how wide; st: 0 grey brick and timber, 1 whitewash and
   stepped gables, 2 timber on stilts and stone, 3 potters' brick and thatch-brown tile */
const YUTOWN={Lanshu:u=>u<.42?{w:[8,12.5],d:[9,12],f:[1.6,2.4],gp:.12,g:[2,5],st:0}:{w:[9,14],d:[8.5,11],f:[.8,2.1],gp:.4,g:[3,11],st:0},Tingqiao:()=>({w:[7,11],d:[8,10.5],f:[1.3,2.4],gp:.12,g:[1.6,4],st:1}),Chayun:()=>({w:[7.5,11],d:[7,9],f:[.9,2.2],gp:.4,g:[3,9],st:2}),Taowan:()=>({w:[7,10],d:[7,8.8],f:[.7,1.5],gp:.45,g:[3,9],st:3})};
function yuPlots(){linksOff=true;yuPlots0();linksOff=false;}
function yuPlots0(){const P_=n=>PLACES.find(p=>p.name===n&&p.land==='yunhai');
  YVK.pk=true;yuPeaks();const fake=[];for(const k in YUSITES){const s=YUSITES[k];if(k==='palace'){for(let a=-1;a<=1;a++)for(let b=-1.5;b<=1.5;b++)fake.push({x:s.x+a*110,z:s.z+b*130,hw:90});}else if(k!=='pandas')fake.push({x:s.x,z:s.z,hw:Math.max(s.hw,s.hd)+2});}for(const c of YUCUT)for(let u=0;u<=1;u+=.05)fake.push({x:lerp(c.x0,c.x1,u),z:lerp(c.z0,c.z1,u),hw:14});for(let x=66940;x<67070;x+=30)fake.push({x,z:-28140,hw:20});SHELL_REQ.push(...fake);
  addDepot({type:'depot',name:'Lanshu Depot',at:[67.3,28.02]});addDepot({type:'depot',name:'Tingqiao Depot',at:[65.8,24.06]});addDepot({type:'depot',name:'Chayun Depot',at:[63.14,34.42]});addDepot({type:'depot',name:'Taowan Depot',at:[71.8,24.95]});
  const shop=(n,type,name)=>{const p=P_(n),s=shopSpot(p,'a');if(!s)return;addPad(s.x,s.z,SHW*.7,s.y);addShell(s.x,s.z,s.ox,s.oz,type,{name:n,type:'shop'},name,s.y);addCourt(s,type);};
  shop('Lanshu','cafe','The Patient Teapot');shop('Lanshu','garage','Lanshu Motors');shop('Tingqiao','cafe','The Second Bridge');shop('Chayun','cafe','First Leaf');shop('Taowan','cafe','The Chipped Cup');
  for(const n of['Lanshu','Tingqiao','Chayun'])addFuel(P_(n),1);
  for(const f of fake)SHELL_REQ.splice(SHELL_REQ.indexOf(f),1);
  for(const[k,r]of[['court',60],['zoocars',22],['landing',26],['stairfoot',40],['lookout',26],['watermarket',20],['square',20],['pottery',30],['jetty',18],['gate',24],['courthouse',4]])YARDS.push({x:YUSITES[k].x,z:YUSITES[k].z,r});
  const rand=mulberry(90909),R=(a,b)=>a+(b-a)*rand();
  for(const T of YUPLACES.map(p=>P_(p[0])))for(const r of YUROADS){if(r.rope||r.quiet||!['yustone','a','b'].includes(r.cls))continue;if(!r.pts.some(p=>Math.hypot(p.x-T.x,p.z-T.z)<T.R))continue;
    for(const side of[1,-1]){let s=3;while(s<r.len-3){const p=roadAlong(r,s),dc=Math.hypot(p.x-T.x,p.z-T.z);if(dc>T.R*(r.cls==='yustone'?1:.8)){s+=12;continue;}
        const c=YUTOWN[T.name](dc/T.R),w=R(...c.w),d=R(...c.d),fl=clamp(Math.round(R(c.f[0],c.f[1])),1,2),sd=rand(),k=rand(),main=r.cls!=='yustone',set=r.half+(main?T.type==='town'?3.5:3.2:1.0),gap=rand()<c.gp?R(...c.g):.5;
        const q=roadAlong(r,Math.min(r.len,s+w/2)),nx=-q.tz*side,nz=q.tx*side,b={x:q.x+nx*(set+d/2),z:q.z+nz*(set+d/2),w,d,rot:Math.atan2(-nx,-nz)};
        let bad=s+w/2>r.len||PADS_NEAR(b.x,b.z,Math.max(w,d)/2+1.5)||SHELL_REQ.some(h=>Math.hypot(h.x-b.x,h.z-b.z)<12+Math.hypot(w,d)/2)||COURTS.some(c=>Math.hypot(c.cx-b.x,c.cz-b.z)<9+Math.hypot(w,d)/2)||yuBldAt(b.x,b.z).some(o=>dmClash(o,b,-.35)),lo=1e9,hi=-1e9;const cs=Math.cos(b.rot),sn=Math.sin(b.rot);
        for(const a of[-.5,-.17,.17,.5])for(const e of[-.5,0,.5]){if(bad)break;const lx=a*(w+.8),lz=e*d,x=b.x+lx*cs+lz*sn,z=b.z-lx*sn+lz*cs,o=roadAt(x,z,q.y);if(o&&o.d<o.r.half+(o.r===r?.5:o.r.cls==='yustone'?.7:3.1)||yuSiteAt(x,z,1.5)||yuCutAt(x,z)<1.4){bad=true;break;}const g=yuGround0(x,z,2);lo=Math.min(lo,g);hi=Math.max(hi,g);}
        if(bad||hi-lo>(c.st===2?6.5:3)){s+=2.6;continue;}
        Object.assign(b,{y:Math.max(q.y+.12,hi-(c.st===2?2.6:.6)),seed:sd,fl,town:T.name,st:c.st,k:k<.34&&r.cls==='yustone'&&(r.name==='Lantern Street'||r.name==='Drum Street'||T.name==='Tingqiao')||r.name==='Lantern Street'&&k<.9?'shop':'house',main});b.fd=b.y-lo+.8;b.h=(fl>1?6.3:3.45)+(c.st===0?.2:0);yuBldAdd(b);s+=w+gap;}}}
  /* behind the streets: houses round courtyards, most of them facing south, with a bit of garden between */
  for(const[n,R0,x0,x1,z0,z1,keep]of[['Lanshu',880,66330,67700,-29330,-27560,.74],['Tingqiao',560,65790,66840,-24400,-23560,.62],['Taowan',240,71640,72120,-25420,-25020,.4]]){const T=P_(n),c=YUTOWN[n](.8);for(let z=z0;z<z1;z+=27)for(let x=x0;x<x1;x+=29){if(rand()>keep){rand();continue;}const px=x+rand()*5,pz=z+rand()*4,three=rand();for(const[ox,oz,rot]of[[0,-8,0],[-9.5,2.4,Math.PI/2],[9.5,2.4,-Math.PI/2]]){if(ox<0&&three>.75||ox>0&&three<.3)continue;const w=ox?R(7.5,9):R(10,13),d=ox?R(5.8,6.8):R(7,8.4),b={x:px+ox,z:pz+oz,w,d,rot,seed:rand(),town:n,st:c.st,fl:!ox&&rand()<.22?2:1,k:'house'};if(Math.hypot(b.x-T.x,b.z-T.z)>R0)continue;
      let bad=yuEdge(b.x,b.z)<Math.max(w,d)/2+4||PADS_NEAR(b.x,b.z,8)||!!yuSiteAt(b.x,b.z,Math.max(w,d)/2+2)||yuCutAt(b.x,b.z)<Math.max(w,d)/2+7||SHELL_REQ.some(h=>Math.hypot(h.x-b.x,h.z-b.z)<20)||COURTS.some(q=>Math.hypot(q.cx-b.x,q.cz-b.z)<17)||yuBldAt(b.x,b.z).some(o=>dmClash(o,b,-1));if(bad)continue;const cs=Math.cos(rot),sn=Math.sin(rot);let lo=1e9,hi=-1e9;for(const a of[-.5,.5])for(const e of[-.5,.5]){const X=b.x+a*w*cs+e*d*sn,Z=b.z-a*w*sn+e*d*cs;if(yuEdge(X,Z)<2.5||yuCutAt(X,Z)<6.5){bad=true;break;}const g=yuGround0(X,Z,2);lo=Math.min(lo,g);hi=Math.max(hi,g);}if(bad||hi-lo>2)continue;b.y=hi+.1;b.fd=b.y-lo+.8;b.h=b.fl>1?6.3:3.5;yuBldAdd(b);}}}
  /* farms out on the plain, a few roofs together by the lanes */
  for(const r of YUROADS){if(r.rope||r.quiet||!['b','lane'].includes(r.cls)&&r.name!=='Y1')continue;for(let s=260;s<r.len-200;s+=R(520,1100)){const p=roadAlong(r,s);if(p.y>600||PLACES.some(q=>q.land==='yunhai'&&Math.hypot(q.x-p.x,q.z-p.z)<q.R*1.15)||yuBamboo(p.x,p.z)>.1)continue;const e=rand()<.5?-1:1,q=r.half+R(24,42),cx=p.x-p.tz*e*q,cz=p.z+p.tx*e*q,t=rand()*.5-.25;for(const[ox,oz,ro]of[[0,-8,0],[-10,2.5,Math.PI/2],[10,2.5,-Math.PI/2],[17,-11,.1]]){if(rand()<.2)continue;const rot=ro+t,b={x:cx+ox*Math.cos(t)+oz*Math.sin(t),z:cz-ox*Math.sin(t)+oz*Math.cos(t),w:ox?R(7.5,9):R(10,12.5),d:R(6,7.6),rot,seed:rand(),town:'',st:rand()<.75?1:3,fl:!ox&&rand()<.4?2:1,k:'house'};let bad=yuEdge(b.x,b.z)<12||!!yuSiteAt(b.x,b.z,10)||yuPeakAt(b.x,b.z)<16||yuRice0(b.x,b.z)>.1||yuBldAt(b.x,b.z).some(o=>dmClash(o,b,-1)),lo=1e9,hi=-1e9;if(bad)continue;const cs=Math.cos(rot),sn=Math.sin(rot);for(const a of[-.5,.5])for(const f of[-.5,.5]){const X=b.x+a*b.w*cs+f*b.d*sn,Z=b.z-a*b.w*sn+f*b.d*cs,g=groundH(X,Z);if(yuWater(X,Z)!==null||yuEdge(X,Z)<6)bad=true;lo=Math.min(lo,g);hi=Math.max(hi,g);}if(bad||hi-lo>2.6)continue;b.y=hi+.1;b.fd=b.y-lo+.8;b.h=b.fl>1?6.3:3.5;yuBldAdd(b);}}}
  kerbPull(YUBLD);
  yuLifePlots();      /* the homes and the hotel (ttlife.js) */
  ykFuelPads();      /* petrol at Tingqiao and Taowan: js/yu/yukit.js */
}

/* what people say to you there */
const YU_HELLOS=['You came by the road? All of it? Sit down.','The cloud goes at nine. After that we can see each other, and have to be polite.','Lanshu is that way. Everything is that way, eventually.','My grandfather said the river was in no hurry. He was late for everything.','Try the tea. Then try it again when it\'s ready.','The Quiet City isn\'t quiet. There\'s a man in there with a broom.','That\'s a lot of motorbike for a small parcel.','There are four hundred steps. I counted four hundred and one. I went back.','The cormorants do the work. He holds the pole and looks wise.','Rain tomorrow. Or a very low cloud. We don\'t always check.','From Aldmoor! Is it true you put milk in it?','Mind the second bridge. It\'s steeper than it was when I was young.','If a bicycle rings at you, it\'s not cross. That\'s just its voice.','Ferris wants somebody for the rafts. Ferris always wants somebody for the rafts.','The bus is at ten past. We don\'t say ten past what.','Mrs Reed made this. She said I had the shoulders for it. I haven\'t.','My sister throws pots in Taowan. Not at people. Not any more.','Grandmother Sill\'s tea shop is on this street. Don\'t ask her for sugar.','Is that a Karst? My uncle had the one with the boat. He used to fish in it.','Three wheels is plenty. One of them\'s spare, if you think about it.','They\'ve put petrol in at Tingqiao. You can\'t smell the lotus now, on a Tuesday.','I\'m not lost. I\'m going to see where this goes.'];

/* ---- light: a pale green sky, soft sun, mist in the low places, and on most mornings a sea of cloud with the peaks standing out of it ---- */
const yuCloudY=(x,z)=>z>-37900?YUCLOUD:lerp(YUCLOUD,lerp(868,1158,smooth(65100,64200,x)),smooth(-37900,-40300,z));      /* it lies higher in the mountains */
const YUA={m:0,y:0};      /* m: how much cloud there is now, 0 to 1 */
const yuMorning=(h,day)=>Math.max(smooth(3.6,5.4,h)*smooth(9.6,7.9,h)*[1,.92,1,.7,1,.95][((day||0)%6+6)%6],.42*smooth(19.2,20.6,h)*smooth(23.6,22,h));
{const was=applyTime,a=new THREE.Color(),b=new THREE.Color();applyTime=function(h,rain){const n=was(h,rain),x=bodyX(),k=FX.yu=x<55000?0:smooth(55300,57600,x);if(!k){YUA.m=0;return n;}const day=1-n,dry=1-rain*.8,y=bodyY()+1.5,cy=yuCloudY(x,bodyZ()),c=YUA.m=Math.max(yuMorning(h,W.day),bodyZ()<-36500?yvMist(x,bodyZ()):0)*(1-rain*.5),down=smooth(cy+30,cy-30,y),bam=yuBamboo(x,bodyZ())*down,gold=smooth(16,18.6,h)*smooth(20.4,19,h);
  skyU.top.value.lerp(a.setRGB(.33,.54,.68),k*.62*day*dry);skyU.hor.value.lerp(a.setRGB(.83,.87,.82),k*.72*day*dry);skyU.hor.value.lerp(a.setRGB(.96,.62,.42),k*.55*gold*dry);skyU.hor.value.lerp(a.setRGB(.97,.78,.66),k*.5*smooth(4.8,6,h)*smooth(8.6,7,h)*dry);
  scene.fog.color.copy(skyU.hor.value);
  /* down in the plain there's always some haze; under the cloud it's a white morning; in it you see your front wheel; above it everything */
  const lowF=lerp(lerp(8200,4600,n),lerp(1150,800,n),c),inn=c*smooth(62,8,Math.abs(y-cy+18));let far=lerp(lerp(15000,8500,n),lowF,down),near=lerp(lerp(700,250,n),lerp(150,14,c),down);far=lerp(far,1500,bam*.6*(1-c));far=lerp(far,85,inn);near=lerp(near,2,inn);
  scene.fog.color.lerp(a.setRGB(.86,.885,.87).multiplyScalar(lerp(1,.10,n)),c*down*.55);scene.fog.color.lerp(b.setRGB(.55,.66,.48).multiplyScalar(lerp(1,.06,n)),bam*.45);if(down>0)skyU.hor.value.lerp(scene.fog.color,down*(.35*c+.5*bam));if(down>0&&c>0)skyU.top.value.lerp(scene.fog.color,down*c*.62);
  scene.fog.far=lerp(scene.fog.far,far*(1-rain*.55),k);scene.fog.near=lerp(scene.fog.near,near*(1-rain*.7),k);
  sun.color.lerp(a.set(0xffeccc),k*.5*day);sun.intensity*=1-k*(.12+.40*c*down+.30*bam);hemi.intensity*=1+k*(.10+.10*c*down-.12*bam);hemi.groundColor.lerp(a.setRGB(.52,.58,.44),k*.6*day);skyU.sunC.value.copy(sun.color);return n;};}

/* ---- colours: soft green, bamboo litter, grey stone. The shader in terrain.js (yunh) works it over ---- */
const _yuc=new THREE.Color(),_yuc2=new THREE.Color();
function yuColour(x,z,h,sl,C){const n=vnoise(x/95,z/95),m=vnoise(x/330+4,z/330),q=vnoise(x/31+9,z/31);yuRaw(x,z);const wet=YUF.wet,lake=YUF.lake,go=YUF.gorge;
  C.setRGB(.222,.302,.132);_yuc.setRGB(.30,.375,.165);C.lerp(_yuc,smooth(.35,.8,m));_yuc.setRGB(.17,.265,.115);C.lerp(_yuc,smooth(.55,.85,n)*.6);
  if(x<62200){const p=smooth(760,1050,h);if(p>0){_yuc.setRGB(.455,.40,.215);C.lerp(_yuc,p*.85);_yuc.setRGB(.36,.37,.19);C.lerp(_yuc,p*.5*q);}}
  if(h>900&&x>62000){_yuc.setRGB(.30,.34,.24);C.lerp(_yuc,smooth(900,1200,h)*.7);}
  {const b=yuBamboo(x,z);if(b>0){_yuc.setRGB(.335,.285,.155);C.lerp(_yuc,b*.8);}}
  if(wet>0){_yuc.setRGB(.40,.385,.29);C.lerp(_yuc,wet*(.35+.4*q));}if(go>0){_yuc.setRGB(.30,.31,.27);C.lerp(_yuc,go*.8);}
  if(lake>0){_yuc.setRGB(.24,.27,.20);C.lerp(_yuc,smooth(0,12,lake));}
  {const d=yuPeakAt(x,z);if(d<40){_yuc.setRGB(.30,.31,.27);C.lerp(_yuc,smooth(40,0,d)*.7);}}
  for(const[a,b,R]of[[67000,-28450,1000],[66300,-23950,600],[71880,-25250,300]]){const t=Math.hypot(x-a,z-b);if(t<R){_yuc.setRGB(.395,.375,.305);C.lerp(_yuc,smooth(R,R*.72,t)*(.55+.45*smooth(.35,.6,q)));}}
  if(z<-36300&&YVK.colour)YVK.colour(x,z,h,C);if(z<-36400&&x<62700)anColour(x,z,h,C);
  /* by the border the grass is still Altanuur's */if(x<57300){alColour(x,z,h,sl,_yuc2);C.lerp(_yuc2,smooth(57300,56000,x+140*(n-.5)));}}
/* how the shader's told what stands on the hillside: -.30 nothing, down to -.46 tea, up to -.14 rice */
const yuFw=(x,z)=>{yuRaw(x,z);const a=yuRice0(x,z);if(a>0)return-.3+.16*a*yuFieldOk(x,z);const t=yuTea0(x,z);if(t>0)return-.3-.16*t*yuFieldOk(x,z);return-.3;};

/* ---- the visa, and the line itself. Your visa is in the Wallet, and in localStorage lm-yuvisa. Somebody from Yunhai needs none ---- */
let YUVISA=null;try{const v=localStorage.getItem('lm-yuvisa');if(/^YH [0-9]{4} [0-9]{3}$/.test(v||''))YUVISA=v;}catch(_){}
const yuCit=()=>NATION==='yunhai',yuVisaOk=()=>!!YUVISA||yuCit(),YUSIDE={};
/* on the house, for somebody who has stopped being from here. true if they needed one */
function yuVisaGift(){if(YUVISA)return false;const d=k=>String(Math.floor(Math.random()*10**k)).padStart(k,'0');YUVISA='YH '+d(4)+' '+d(3);try{localStorage.setItem('lm-yuvisa',YUVISA);localStorage.setItem('lm-yuwhy','2');}catch(_){}yuVisaCard(2);return true;}
/* the way in. At x 56000 is Altanuur's post, which lets anybody by who's willing to wait till Yunhai's there (lands.js, border.js). A hundred and
   twenty metres on stands Yunhai's own great gate, in its wall, and that's where the visa's wanted. Going home nobody asks.
   yuHold: where you end up, coming to the wall from either side; null if it's nothing to do with it */
const YUWALL=56120,YUGA={k:0,ok:false};      /* the barrier in the gate: how far up it is; may you go by (js/yutown.js looks after both) */
function yuHold(x,z,m,who){if(x<YUB.x0-60||x>YUB.x1+60){if(who)YUSIDE[who]=undefined;return null;}const d=x-YUWALL,was=who&&YUSIDE[who];let over=who&&Math.abs(d)<=14&&was!==undefined?was:d>0,hx=x,hz=z;const M=m+1.4;
  if(who&&d*(over?1:-1)<M){const lane=Math.abs(z-YUGATE.z)<4.6;if(who==='foot'&&anGap(x,z)||lane&&(over||yuVisaOk())&&YUGA.k>.55){if(d*(over?1:-1)<0)over=!over;}else hx=YUWALL+(over?1:-1)*M;}
  if(who)YUSIDE[who]=over;if(typeof inlandHold==='function')return hx!==x?{x:hx,z,hit:true,over:true}:null;
  hx=clamp(hx,YUB.x0+m,YUB.x1-m);hz=clamp(z,YUB.z0+m,YUB.z1-m);return{x:hx,z:hz,hit:hx!==x||hz!==z,over:true};}
function yuTold(x,z){if(Math.abs(x-YUWALL)>16||Math.abs(z-YUGATE.z)>2500)return false;if(Math.abs(z-YUGATE.z)>14)toast('That\'s the wall','The way through is the gate on the road');else if(!yuVisaOk())toast('Officer','"Welcome to the end of the road. A visa first, please. I do them here: press E."');else if(yuCit())toast('Officer','"One moment. It\'s a slow gate, and it likes to be asked nicely."');else toast('Officer','"Your visa first, please. Look at me and hold up your phone, and then it opens."');return true;}

/* ---- asking for a visa: the officer at the gate, and the Yunhai counter in an embassy ---- */
const YUQ=[['What brings you all this way?',['Parcels','Tea','The view','I missed the turning']],['How long will you stay?',['Until the tea\'s finished','Until the cloud lifts','I hadn\'t thought']],['Do you promise to be quiet in the Quiet City?',['I promise','I\'ll do my best']]],YUFEE=40;
/* at the gate, or over a counter: it goes by where you are */
const yuSay=(s,t)=>Math.abs(bodyX()-YUWALL)<300?say_(s,t):toast('Clerk','"'+s+'"');
function yuVisaMenu(a){a=a||[];if(yuVisaOk()){closeBoard();yuSay(yuCit()?'You live here. You don\'t need one. You don\'t even need to stop.':'You have one. It\'s in your Wallet. It has a very nice seal on it.',4);return;}
  const n=a.length;if(n<YUQ.length){openMenu(YUQ[n][0],YUQ[n][1].map((t,i)=>({label:t,act:()=>yuVisaMenu([...a,i])})));return;}
  openMenu('Yunhai visitor visa',[{label:'Sign and pay',sub:'For good, as many visits as you like',price:'£'+YUFEE,off:P.cash<YUFEE,why:'Not enough cash',act:()=>{if(P.cash<YUFEE||yuVisaOk())return;P.cash-=YUFEE;ledger('Yunhai visa',-YUFEE);const d=k=>String(Math.floor(Math.random()*10**k)).padStart(k,'0');YUVISA='YH '+d(4)+' '+d(3);try{localStorage.setItem('lm-yuvisa',YUVISA);localStorage.setItem('lm-yuwhy',String(a[0]));}catch(_){}yuVisaCard(a[0]);closeBoard();sfx('step-wood',1);note('Wallet','Yunhai visa added');yuSay('There. The seal takes a moment to dry. Welcome.',4.4);}},{label:'Not today',act:()=>{closeBoard();yuSay('It\'s a long way back. Have some tea and think about it.',4);}}]);}
function yuVisaCard(w){walletAdd({id:'yuvisa',title:'Yunhai visitor visa',sub:'Good for the great gate, as often as you like',col:'#8e1f22',rows:[['Name',cleanName(COOP.name)||'Rider'],['Number',YUVISA],['Reason',YUQ[0][1][w]||'The view']]});}

/* the places the phone has heard of, and its water on every map */
function yuPlaces(add,way){yuLifePlaces(add,way);for(const[k,n]of[['palace','The Quiet City'],['stairfoot','The Monastery of the Slow Bell'],['pandas','Bamboo reserve'],['lookout','Cloud Sea lookout'],['pottery','Taowan potteries'],['landing','Manhe raft landing']]){const s=YUSITES[k],z=k==='palace'?s.z+s.hd+90:s.z;add('trail',n,s.x,z,way(n,'trail',s.x,z,s.y));}
  {const s=YUSITES.zoocars,n='The Garden of Idle Paws (zoo)';add('zoo',n,s.x,s.z,way(n,'zoo',s.x,s.z,s.y));}
  for(const[n,r]of[['Sunrise Trail','Sunrise Trail'],['Porters\' Path','Porters\' Path'],['Heron Walk','Heron Walk']]){const p=YUJ[r].pts[0];add('trail',n,p.x,p.z,way(n,'trail',p.x,p.z,p.y));}ykPlaces(add,way);}
function yuMapWater(g,T,sc){g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle='#4f93a8';for(const[P,w]of[[YURIV,90],[YUGORGE,6]]){if(w<10&&sc>14)continue;g.lineWidth=Math.max(w<10?1:2,w/sc);g.beginPath();P.forEach((p,i)=>{const[a,b]=T(p.x,p.z);i?g.lineTo(a,b):g.moveTo(a,b);});g.stroke();}
  {const l=YULAKE,[a,b]=T(l.x,l.z);g.beginPath();g.ellipse(a,b,l.rx/sc,l.rz/sc,0,0,7);g.fill();}for(const c of YUCUT){const[a,b]=T(c.x0,c.z0),[d,e]=T(c.x1,c.z1);g.fillRect(a,b,Math.max(1,d-a),Math.max(1,e-b));}
  if(sc<16){g.fillStyle='rgba(96,104,92,.85)';for(const p of YUPEAK){const[a,b]=T(p.x,p.z);g.beginPath();g.arc(a,b,p.r/sc,0,7);g.fill();}}g.lineCap='butt';}

/* what the town halls' information desks say about it (js/hallinfo.js picks this up from `hall` below). Everything in it can be seen from the road or on foot today */
const YUHALL={map:'Yunhai',motto:'it was here a minute ago',
  get:'You need a visa: £40, from the officer at the great gate. The only road in is the AN1 across Altanuur, and it\'s a long one, so fill up in Ondolai. Once you\'re here, every town has petrol.',
  hello:'"Welcome, welcome. Sit down. The kettle\'s on, the mist\'s in, and nothing in this town has ever started before it was ready."',
  away:'"Yunhai? Oh, it\'s a long way. That\'s half of it. You come down out of the wind and there\'s a sea with mountains standing in it, and it isn\'t a sea. It\'s cloud. Go in the morning."',
  tip:'"Go to the high ones early and the low ones late. If you can\'t see anything, wait. It comes and goes."',
  about:['Yunhai is stone peaks, tea, rice and bamboo, with cloud lying in the valleys most mornings. The Y1 comes down from the great gate in long bends and runs all the way to Lanshu.','Lanshu is the capital, built round a walled palace called the Quiet City. Tingqiao is mostly canals, Chayun is mostly tea, and Taowan is mostly pots, with some fishing.','Keep left, and it\'s km/h. The streets are paved, so mind the wet ones. If somebody offers you tea, that\'s not a delay. That\'s the visit.'],
  special:[
   {t:'The Quiet City',w:'A palace that\'s been a museum since the last ruler sold somebody a ticket',s:'In by the south gate, on foot. Thirteen halls and a garden. Join one of their tours, or read the book in the office and give one.',icon:'castle',find:/^The Quiet City/},
   {t:'Lantern Street',w:'Lanshu, once it\'s dark',s:'The whole street lights up at dusk. The drum tower\'s at the end of the next one. You can\'t miss it. It\'s a tower, with a drum.',icon:'sight',at:[67000,-28299],exact:true},
   {t:'The Cloud Sea lookout',w:'Beside the Y1, on the way down',s:'Stop at the rail, early, and look at the tops of the peaks. The rest of them\'s underneath.',icon:'sight',find:/^Cloud Sea lookout/},
   {t:'Sunrise Trail',w:'Up in the dark, down for breakfast',s:'A walk above Chayun to a pavilion on Old Heron, facing east. Be there for half past five and bring a coat.',icon:'sight',find:/^Sunrise Trail/},
   {t:'The Long Stair',w:'Four hundred steps',s:'Up to the Monastery of the Slow Bell. There\'s a landing every fifty, for looking at the view. That\'s what we tell people it\'s for. There\'s tea at the top.',icon:'sight',find:/^The Monastery of the Slow Bell/},
   {t:'The bamboo reserve',w:'Green light, and paths to be quiet on',s:'Leave the bike and walk. It creaks a bit in the wind. That\'s the bamboo.',icon:'sight',find:/^Bamboo reserve/},
   {t:'The Manhe rafts',w:'A slow river, with boats on it',s:'Rafts and cormorant boats, going where the river goes, at the speed it goes there. Ferris Low will let you take one down, and pay you for it.',icon:'harbour',find:/^Manhe raft landing/},
   {t:'Taowan potteries',w:'The long kiln by the lake',s:'They stack the pots outside. The very good ones have a crack in, and they keep those. Enna Orlo has a wheel free, and an order for something on it.',icon:'sight',find:/^Taowan potteries/},
   {t:'Heron Walk',w:'Flat, wet on both sides',s:'A path along the edge of the lake, through the reeds. The herons will see you long before you see them.',icon:'sight',find:/^Heron Walk/},
   {t:'The Garden of Idle Paws',w:'Five pandas, and everybody who lives round them',s:'A walled garden off the Y1, west of Lanshu. Breakfast\'s at ten and tea\'s at three, by the clock. Take the little book round and get it stamped.',icon:'sight',find:/^The Garden of Idle Paws/},
   {t:'Lanshu Motors',w:'Bikes made here',s:'Four of them, and one comes with a small boat. Wick will listen to yours for nothing.',icon:'garage',find:/^Lanshu Motors/},
   {t:'The shops on Lantern Street',w:'Clothes, games, everything else',s:'Mrs Reed for clothes, Dovey for games, Orrin Tuck for whatever you didn\'t know you needed, and Grandmother Sill for sitting down afterwards.',icon:'mall',at:[67130,-28299],exact:true,name:'The shops on Lantern Street'}]};

addLand({k:'yunhai',name:'Yunhai',...YUB,inland:true,flag:[0x8e1f22,0xf0c23a,0x8e1f22],fl:'s',tint:[0x8e1f22,0xf3e8cf,0x2f6a5c],raw:yuRaw,ground:yuGround,colour:yuColour,top:3200,ownSigns:true,fw:yuFw,farS:125,
  edge:(x,z)=>{const e=yuEdge(x,z);if(e<34)return e;yuRaw(x,z);return YUF.e<14||yuEndAt(x,z)<14||yuTerr(x,z)!==null||yuPadAt(x,z)?0:e;},water:yuWater,hall:YUHALL,bars:x=>!yuVisaOk()&&x>YUWALL&&bodyX()<YUWALL,open:()=>yuVisaOk()||Math.abs(bodyX()-56000)<700,closed:'"Yunhai is at the end of the road, and it likes a visa. The officer at the gate will do you one."',
  /* back on your feet: home if that's here, your room at the hotel if it's yours or you're in Lanshu, or the yard of the nearest depot */
  stuck(){if(bodyX()<YUWALL)return dmDrop(56040,-30502.4,-Math.PI/2,1080);if(yuHomeHere())return false;if(NVIN.pick==='bamhut'&&!myHome())return yvHutIn();if(NVIN.pick==='yunhai'||Math.hypot(bodyX()-67000,bodyZ()+28400)<2600)return yuInn();let b=null,bd=1e12;for(const l of LOCS)if(l.depotName&&landOf(l.x,l.z)==='yunhai'){const d=Math.hypot(l.x-bodyX(),l.z-bodyZ());if(d<bd){bd=d;b=l;}}if(!b)return false;const c=COURTS.find(c=>c.kind==='depot'&&Math.hypot(c.cx-b.x,c.cz-b.z)<60);return dmDrop(c?c.cx:b.x,c?c.cz:b.z,c?Math.atan2(-c.s.ox,-c.s.oz):b.yaw,b.y);},
  plate:[0x8e1f22,0xf3e8cf],roads:yunhaiRoads,plots:()=>yuPlots(),row:()=>null,
  files:['js/yuland.js','js/yutown.js','js/yu/yuzoo.js','js/yu/yuzooan.js','js/yu/yuhomes.js','js/yu/yuhotel.js','js/yu/yupark.js','js/yu/yupark2.js','js/yu/yupark3.js','js/yu/yupark4.js','js/yu/yusoranae.js','js/yu/yubamwood.js','js/yu/yupark5.js','js/yu/yusnow.js'],stubs:{updateYunhai(){}}});
