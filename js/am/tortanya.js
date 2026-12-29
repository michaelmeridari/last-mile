/* ---------- Tortanya: the lie of the land, the roads and the plots ----------
   The wild country west of the border, x -20000 to 0 (docs/COUNTRIES.md says how a country is put in, docs/TORTANYA.md what's
   where). Only sums and short lists here: everything you can see is in js/ttland.js (banks, canyon walls, water, falls, bridge,
   whatever grows) and js/tttown.js (the town, signs, border post), fetched as you come near.
     TTSITES        level ground kept clear for what's built on it later: {x,z,y,hw,hd,b} (centre, height, half sizes, blend)
     TTRIV          the river from the plunge pool to the lake, 20 m apart: {x,z,y,hw,s,tx,tz} (y: the water, hw: half its width)
     TTHIGH         the hidden high spots where the radio comes back: {x,z,r}
     ttRaw(x,z)     the natural ground, river and canyon cut in; TTF says what it found on the way
     ttGround(x,z)  the ground as you stand on it, with every road's banks and cuttings
     ttEdge(x,z)    metres to the edge of the nearest road, up to 60
     ttWild(x,z)    how much jungle it is there, 0 to 1
     ttAir(x,z)     how much of a radio signal there is, 0 to 1
     TTROADS        its roads, in ROADS like all the others. TTBLD: its houses {x,z,y,w,d,h,rot,...} */
const TTB={x0:-20000,x1:0,z0:-22000,z1:4000},ttP=(e,n)=>[e*1000,-n*1000];
const TTTOWN={x:-3340,z:-8930,R:470,y:77};
const TTMT={x:-13000,z:-17600,R:5600,h:1980};      /* the mountain nobody's in a hurry to climb */
const TTLAKE={x:-11700,z:-7000,rx:560,rz:470,y:82};
const TTHIGH=[[-4750,-11300,38,300],[-7500,-1050,36,300],[-8750,-6300,20,240],[-11050,-10650,52,330],[-13720,-10950,50,310]].map(([x,z,h,r])=>({x,z,h,r}));
const TTKOP=[[-1700,-11200,24,260],[-5900,-7800,30,230],[-6500,-11900,28,260],[-3300,-4900,26,250],[-5000,-700,34,300],[-2300,-2300,22,260],[-7000,-14600,40,380],[-4200,-15800,36,360],[-9000,-3200,22,280]];
/* water that stands: the two waterholes, the small one below the ranger station's veranda, and the one inside the reserve */
const TTHOLES=[{x:-6950,z:-2600,rx:40,rz:29},{x:-4850,z:-2350,rx:33,rz:26},{x:-5668,z:-5152,rx:30,rz:21},{x:-4700,z:-5500,rx:34,rz:24}];
/* the second waterfall: the middle of its pool. The cliff's to the north, and there's a way round behind the water */
const TTCUR={x:-12900,z:-10100,y:0,drop:27,r:19,lip:7};
const ttWild=(x,z)=>x>-9000?0:smooth(0,1000,-10080+260*gnoise(z/1500,3.5)+1300*gnoise(z/3300+5,1.5)*smooth(1900,4600,Math.abs(z+9000))+90*gnoise(z/330,9.5)-1500*smooth(-10900,-12700,z)-x);
/* the land before any water's cut into it */
function ttLand(x,z){
  const n1=gnoise(x/1900+7,z/1900+2),n2=gnoise(x/620,z/620+3),n3=gnoise(x/170+5,z/170),n4=gnoise(x/52,z/52+8);
  let h=76+30*n1+15*n2+3.4*n3+.5*n4;
  {const d=Math.hypot(x-TTTOWN.x,z-TTTOWN.z);if(d<1100)h=lerp(h,TTTOWN.y+2.2*n2+.5*n3,smooth(1100,430,d));}
  /* the escarpment, and a break in it where the road goes up */
  const sx=-7950+420*gnoise(z/2300+2,.5)+1000*gnoise(z/4100+1,6.5)*smooth(1500,4500,Math.abs(z+9500))+130*gnoise(z/610,4.5)+34*gnoise(z/140,8.5),d=sx-x;
  if(d>0){const pass=smooth(1500,520,Math.abs(z+9560)),W=lerp(200,900,pass),t=d/W;let k;
    if(t>=1)k=1;else{const a=t<.6?.42*Math.pow(t/.6,1.4):t<.74?.42+.46*smooth(.6,.74,t):.88+.12*smooth(.74,1,t);k=lerp(a,t*t*(3-2*t),pass);}
    const P=205+14*gnoise(x/1400,z/1400+9)*smooth(300,1500,Math.hypot(x+9550,z+9700))+4*n2+1.6*n3+.4*n4+48*smooth(-11200,-14600,z);h=lerp(h,P,k);
    const j=ttWild(x,z);if(j>0){let J=112+24*n1+13*gnoise(x/430,z/430+3)+4.5*n3+.8*n4;const l=Math.hypot(x-TTLAKE.x,z-TTLAKE.z);J=lerp(J,TTLAKE.y+7+2.4*n3,smooth(1500,640,l)*.93);
      const w=smooth(-15800,-19300,x);if(w>0)J+=w*(150+170*ridges(x/2600+1,z/2600));h=lerp(h,J,j);}}
  {const r=Math.hypot(x-TTMT.x,z-TTMT.z);if(r<TTMT.R*1.15){const a=Math.atan2(z-TTMT.z,x-TTMT.x),u=clamp(1-r*(1+.05*gnoise(Math.cos(a)*3+4,Math.sin(a)*3))/TTMT.R,0,1),rg=ridges(x/1900+2,z/1900+6)-.45+.5*(.35-Math.abs(gnoise(Math.cos(a)*4,Math.sin(a)*4+r/3000)));h+=TTMT.h*Math.pow(u,2.45)+330*rg*smooth(.02,.3,u)*smooth(1,.55,u);if(r<260)h-=95*smooth(260,90,r);}}
  for(const k of TTHIGH){const q=Math.hypot(x-k.x,z-k.z);if(q<k.r)h+=k.h*smooth(k.r,14,q);}
  for(const k of TTKOP){const q=Math.hypot(x-k[0],z-k[1])*(1+.2*gnoise(x/90,z/90));if(q<k[3])h+=k[2]*smooth(k[3],24,q);}
  return h;}

/* ---- lines of water, dry or not, by 120 m square ---- */
const TTLG=new Map(),TTLINES=[];
const ttLk=(x,z)=>(Math.floor(x/120)+400)*4096+Math.floor(z/120)+1000;
function ttLine(k,pad,pts){const L={k,pad,pts,id:TTLINES.length};let s=0;pts.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-pts[i-1].x,p.z-pts[i-1].z);p.s=s;const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;});L.len=s;TTLINES.push(L);
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];for(let u=Math.floor((Math.min(a.x,b.x)-pad)/120);u<=Math.floor((Math.max(a.x,b.x)+pad)/120);u++)for(let v=Math.floor((Math.min(a.z,b.z)-pad)/120);v<=Math.floor((Math.max(a.z,b.z)+pad)/120);v++){const q=(u+400)*4096+v+1000;let l=TTLG.get(q);if(!l)TTLG.set(q,l=[]);let e=l.find(e=>e.L===L);if(!e)l.push(e={L,i:[]});e.i.push(i);}}
  return L;}
/* nearest spot on one of them: {d, i, t, c}. c: which side, -1 to 1 (1: the west bank of water running south) */
const _ttn={d:0,i:0,t:0,c:0};
function ttNear(e,x,z){const P=e.L.pts;let bd=1e18,bi=1,bt=0;for(const i of e.i){const a=P[i-1],b=P[i],dx=b.x-a.x,dz=b.z-a.z;let t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz);t=t<0?0:t>1?1:t;const ex=x-a.x-t*dx,ez=z-a.z-t*dz,q=ex*ex+ez*ez;if(q<bd){bd=q;bi=i;bt=t;}}
  const a=P[bi-1],b=P[bi],l=Math.hypot(b.x-a.x,b.z-a.z)||1,ex=x-a.x-bt*(b.x-a.x),ez=z-a.z-bt*(b.z-a.z);_ttn.d=Math.sqrt(bd);_ttn.i=bi;_ttn.t=bt;_ttn.c=_ttn.d>.01?-(ex*(b.z-a.z)-ez*(b.x-a.x))/l/_ttn.d:0;return _ttn;}
const ttSpaced=(L,st)=>{const cv=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0]*1000,0,-p[1]*1000)),false,'centripetal');cv.arcLengthDivisions=L.length*30;return cv.getSpacedPoints(Math.ceil(cv.getLength()/st)).map(v=>({x:v.x,z:v.z}));};

/* ---- sites kept level: key, east, north, half sizes, how far it takes to blend out, height (or the land's own) ---- */
const TTSITES={};for(const[k,e,n,hw,hd,b,y]of[['market',-3.411,9.012,28,25,30],['townhall',-3.411,9.088,24,20,26],['guesthouse',-3.31,8.79,22,20,30],
    ['station',-5.6,5.285,62,46,70],['huts1',-6.32,5.17,20,20,40],['huts2',-7.13,4.45,20,20,40],['huts3',-7.46,3.4,20,20,40],['huts4',-6.1,2.33,20,20,40],['huts5',-5.42,2.32,20,20,40],['huts6',-4.47,3.72,20,20,40],
    ['viewpoint',-9.446,9.74,33,24,13,206],['bridgeE',-9.49,9.42,11,9,24,206],['bridgeW',-9.69,9.42,11,9,24,206],
    ['putin',-9.592,10.262,16,20,7,97.3],['takeout',-11.86,7.488,22,12,16,82.9],['camp',-11.87,7.57,42,34,40,85.6],
    ['pyramid',-14.3,11.8,104,104,90,124],['approach',-14.3,11.36,15,340,60,124],['curtainyard',-12.846,10.052,13,11,16]]){const[x,z]=ttP(e,n);TTSITES[k]={x,z,y,hw,hd,b};}

/* ---- the water ---- */
const TTPOOL=[-9.55,10.29];
const TTRIV=ttSpaced([TTPOOL,[-9.535,9.98],[-9.55,9.7],[-9.59,9.38],[-9.72,9.06],[-9.98,8.86],[-10.2,8.73],[-10.45,8.68],[-10.62,8.45],[-10.55,8.18],[-10.78,7.98],[-11.02,8.02],[-11.2,7.84],[-11.27,7.55],[-11.4,7.27]],20);
{const n=TTRIV.length;let s=0;TTRIV.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-TTRIV[i-1].x,p.z-TTRIV[i-1].z);p.hw=lerp(9+2*gnoise(s/210,1.5),36,smooth(150,20,s));p.bk=5.5+4.5*gnoise(s/130+4,7.5);p.can=1;});
  /* gently down, a bit quicker here and there where it's shallow over stones */
  let y=96;TTRIV.forEach((p,i)=>{p.y=y;y-=20*(s-2200>0?14/s:14/s)*(1+.9*Math.sin(i*.33)*smooth(3,12,i));});const e=TTRIV[n-1].y;TTRIV.forEach((p,i)=>{p.y+=(TTLAKE.y-e)*i/(n-1);p.hw=clamp(p.hw,7,36);p.bk=clamp(p.bk,2.5,11);});for(let i=1;i<n;i++)TTRIV[i].y=Math.min(TTRIV[i].y,TTRIV[i-1].y-.004);}
/* the kayak run (js/ttkayak.js). TKRAP: the four quick bits, where the river does most of its falling: metres along, length, drop, how high the waves stand.
   TKBEACH: the beach with the swing. TKCAVE: a hollow in the canyon wall, [out from the middle of the river, along it, radius], roofed over in ttkayak.js */
const TKRAP=[{s:1750,l:85,d:1.5,a:.15,n:'The Doorstep'},{s:2090,l:115,d:2.4,a:.27,n:'Grandfather\'s Teeth'},{s:2660,l:125,d:2.7,a:.34,n:'The Argument'},{s:3060,l:85,d:1.7,a:.22,n:'Washing Day'}],TKBEACH={s:2480,l:80},TKWALL={s:1235,l:45};
{let u=0;TTRIV.forEach((p,i)=>{if(i)u+=Math.hypot(p.x-TTRIV[i-1].x,p.z-TTRIV[i-1].z);p.s=u;});const L=u,q=14-TKRAP.reduce((a,r)=>a+r.d,0);TTRIV.forEach(p=>{p.y=96-q*p.s/L;for(const r of TKRAP)p.y-=r.d*clamp((p.s-r.s)/r.l,0,1);
  const b=smooth(TKBEACH.l,TKBEACH.l*.5,Math.abs(p.s-TKBEACH.s)),c=Math.max(smooth(TKWALL.l+25,TKWALL.l*.4,Math.abs(p.s-TKWALL.s)),smooth(55,20,Math.abs(p.s-1560)));p.hw=lerp(p.hw,13.5,b);p.bk=lerp(lerp(p.bk,11,b),2.6,c);});}
const TKCAVE=(()=>{const i=78,p=TTRIV[i],a_=TTRIV[i-1],b_=TTRIV[i+1],l_=Math.hypot(b_.x-a_.x,b_.z-a_.z);p.tx=(b_.x-a_.x)/l_;p.tz=(b_.z-a_.z)/l_;const W=(o,a)=>[p.x-p.tz*o+p.tx*a,p.z+p.tx*o+p.tz*a],L=[[4,-7,4.4],[15,-3,4.2],[25,0,4.0],[34,3,4.6],[45,3,10.5]].map(([o,a,r])=>[...W(o,a),r]);return{i,p,W,L,y:p.y,x:L[2][0],z:L[2][1],off:false};})();
/* metres outside the cave's edge at the water (minus inside it), and how far along it you are */
function tkCave(x,z){const L=TKCAVE.L;let b=1e9,at=0;for(let i=1;i<L.length;i++){const a=L[i-1],c=L[i],dx=c[0]-a[0],dz=c[1]-a[1];let t=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz);t=t<0?0:t>1?1:t;const d=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)-lerp(a[2],c[2],t);if(d<b){b=d;at=i-1+t;}}TKCAVE.at=at;return b;}
const TTLIP={x:-9550,z:-10347,y:201.6};
const TTUP=ttSpaced([[-10.7,13.95],[-10.25,13.2],[-9.8,12.55],[-9.92,11.75],[-9.6,11.15],[-9.55,10.6],[-9.55,10.347]],25);
TTUP.forEach((p,i)=>{const t=i/(TTUP.length-1);p.y=lerp(248,TTLIP.y,smooth(0,1,t));p.hw=lerp(6,13,t);});
const TTWADI=[[[-6.6,14.2],[-5.95,12.6],[-5.62,11.2],[-5.42,10.1],[-5.5,9.1],[-5.1,8.1],[-5.55,7.1],[-5.95,6.2],[-6.55,5.45],[-6.72,4.5],[-6.6,3.6],[-6.94,2.62]],[[-1.9,13.4],[-2.2,12.1],[-1.8,10.7],[-1.95,9.9],[-1.55,8.6],[-1.75,7.6],[-1.35,6.2],[-1.7,4.4],[-2.5,2.7],[-2.3,.6]]].map(L=>ttSpaced(L,22));
/* streams, that a trail goes through: they only ever run downhill */
const TTSTREAMS=[[[-10.72,10.35],[-10.56,9.95],[-10.64,9.6],[-10.58,9.2],[-10.5,8.95],[-10.452,8.684]],[[-13.0,11.15],[-12.93,10.72],[-12.9,10.35],[-12.9,10.113]],[[-12.893,10.082],[-12.935,9.92],[-13.06,9.62],[-13.13,9.33],[-13.02,8.9],[-12.72,8.3],[-12.33,7.75],[-12.13,7.3]]].map(L=>ttSpaced(L,12));
{TTCUR.y=ttLand(TTCUR.x,TTCUR.z)-9;const top=TTCUR.y+TTCUR.drop;
  TTSTREAMS.forEach((P,q)=>{P.forEach(p=>{p.y=ttLand(p.x,p.z)-1.1;p.hw=2.7+.8*gnoise(p.x/40,p.z/40);});const end=q===0?(()=>{let b=TTRIV[0],bd=1e9;for(const r of TTRIV){const d=Math.hypot(r.x-P[P.length-1].x,r.z-P[P.length-1].z);if(d<bd){bd=d;b=r;}}return b.y;})():q===1?top:TTLAKE.y+.02,n=P.length;
    if(q===1)P.forEach((p,i)=>p.y=lerp(Math.max(p.y,top+4),top,smooth(0,.8,i/(n-1))));if(q===2)P[0].y=TTCUR.y;
    for(let i=1;i<n;i++)P[i].y=Math.min(P[i].y,P[i-1].y-.02);for(let i=n-1;i>=0;i--)P[i].y=Math.max(P[i].y,end+(n-1-i)*.02);P[n-1].y=end;if(q===2)P[0].y=Math.max(TTCUR.y,P[1].y);});
  for(const w of TTHOLES)w.y=ttLand(w.x,w.z)-1.1;}
TTWADI.forEach(P=>ttLine('wadi',46,P));TTSTREAMS.forEach(P=>ttLine('stream',46,P));ttLine('up',110,TTUP);ttLine('river',440,TTRIV);
/* what ttRaw found: e: metres out from the edge of ground that's drawn in fine squares (minus inside it), dr: how far to sink the coarse
   ground under those. dry: 1 in a dry river bed; cut: 0 on the canyon floor to 1 at its rim (2: not in it); lean: may the land lean to a road here */
const TTF={e:1e9,dr:0,dry:0,cut:2,lean:1};
const ttFine=(e,dr)=>{if(e<TTF.e)TTF.e=e;if(e<14&&dr>TTF.dr)TTF.dr=dr;};
const ttStair=t=>{const n=4,q=t*n,i=Math.min(n-1,Math.floor(q)),f=q-i;return(i+.16*f+.84*smooth(.18,.72,f))/n;};
let TTBARE=false;
function ttRaw(x,z){
  let h=ttLand(x,z);TTF.e=1e9;TTF.dr=0;TTF.dry=0;TTF.cut=2;TTF.lean=1;
  const l=TTLG.get(ttLk(x,z));
  if(l)for(const e of l){const q=ttNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i],d=q.d,k=e.L.k;if(d>e.L.pad)continue;
    if(k==='wadi'){const w=6.5+2.5*gnoise(x/60,z/60),u=smooth(w+15,w*.55,d)*smooth(0,60,lerp(a.s,b.s,q.t));h-=2.5*u;TTF.dry=Math.max(TTF.dry,smooth(w+3,w-1.5,d));}
    else if(k==='stream'){const y=lerp(a.y,b.y,q.t),hw=lerp(a.hw,b.hw,q.t);if(d>hw+30)continue;h=lerp(h,lerp(y-.42,y+.55,smooth(hw*.7,hw+2.2,d)),smooth(hw+30,hw+3,d));ttFine(d-hw-9,1.3);TTF.lean=Math.min(TTF.lean,smooth(hw+2,hw+9,d));}
    else if(k==='up'){const y=lerp(a.y,b.y,q.t),hw=lerp(a.hw,b.hw,q.t);h=lerp(h,lerp(y-2,y+1.1,smooth(hw*.6,hw+2.5,d)),smooth(hw+75,hw+4,d));ttFine(d-hw-11,2);TTF.lean=Math.min(TTF.lean,smooth(hw+2,hw+9,d));}
    else{const s=lerp(a.s,b.s,q.t),y=lerp(a.y,b.y,q.t),hw=lerp(a.hw,b.hw,q.t),bk=lerp(a.bk,b.bk,q.t),H=h-y-1.2,can=smooth(1950,1500,s),wide=smooth(.3,.85,q.c)*smooth(470,330,s),
        W=lerp(lerp(lerp(clamp(H*1.15,16,100),50+17*gnoise(x/85,z/85),can),10,smooth(.75,.2,Math.abs(q.c))*smooth(60,0,s)),330,wide),t=(d-hw-bk)/W;
      if(t<1.15){const y1=y+1.2;if(t<=0)h=d<hw?lerp(y-2.1,y-.12,smooth(hw*.62,hw,d)):lerp(y-.12,y1,(d-hw)/bk);
        else{const K=can*(1-wide*.75),u=clamp(t+K*(.05*gnoise(x/33,z/33)+.03*gnoise(x/12,z/12))*smooth(0,.1,t)*smooth(1.15,1,t),0,1),f=lerp(u*u*(3-2*u),ttStair(u),K);h=H>0?y1+H*f:lerp(y1,h,smooth(0,1,t));if(H>25)TTF.cut=u;}
        if(t<=0)TTF.cut=H>25?0:2;}
      ttFine(H>25?d-hw-bk-W-10:d-hw-bk-13,lerp(2.2,7.5,smooth(14,60,H)));TTF.lean=Math.min(TTF.lean,smooth(hw+1,hw+bk+4,d));}}
  if(!TKCAVE.off&&Math.abs(x-TKCAVE.x)<75&&Math.abs(z-TKCAVE.z)<75){const e=tkCave(x,z),at=TKCAVE.at,q=smooth(1.2,1.9,at)*6+2.5;if(e<q+4.5)h=Math.min(h,lerp(TKCAVE.y-1.9-8.5*smooth(2.75,3.4,at),h,smooth(q,q+4.5,e)));}
  {const dx=x-TTLAKE.x,dz=z-TTLAKE.z,r=Math.hypot(dx/TTLAKE.rx,dz/TTLAKE.rz);if(r<1.35){const m=(1-r)*TTLAKE.rz+34*gnoise(x/210,z/210)+9*gnoise(x/60,z/60);TTF.lake=m;if(m>-70)h=m>0?TTLAKE.y-Math.min(7,.05+.07*m):Math.min(h,lerp(TTLAKE.y+.03-.055*m,Math.max(h,TTLAKE.y+1),smooth(-14,-70,m)));if(m>-24&&m<40)ttFine(-1-Math.min(m+24,20)*.6,1);if(m>-12)TTF.lean=0;}else TTF.lake=-1e3;}
  for(const w of TTHOLES){const r=Math.hypot((x-w.x)/w.rx,(z-w.z)/w.rz);if(r<2.6){const m=(1-r)*w.rz+3*gnoise(x/14,z/14);h=m>0?w.y-Math.min(1.3,.02+.09*m):lerp(w.y+Math.min(1.4,-.055*m),h,smooth(-8,-42,m));ttFine(-m-16,1);if(m>-10)TTF.lean=0;}}
  {const u=x-TTCUR.x,v=-(z-TTCUR.z),r=Math.hypot(u,v);if(r<250){const w=smooth(250,105,r),A=Math.abs(u),lip=19.5-.0035*u*u+2.2*gnoise(u/9,3.5)*smooth(6,16,A),top=TTCUR.y+TTCUR.drop,q=Math.hypot(u/(TTCUR.r+3),(v+10)/TTCUR.r)+.07*gnoise(x/7,z/7),
      lo=q<1?TTCUR.y-Math.min(1.7,(1-q)*5):TTCUR.y+.55+Math.min(1,.4*(q-1))+Math.max(0,r-55)*.05,up=lerp(top-.45,top+.9,smooth(2.6,6,A))+.02*Math.max(0,v-lip);
      h=lerp(h,lerp(lo,up,smooth(lip-3.2,lip+.6,v)),w);ttFine(r-108,5);TTF.lean=Math.min(TTF.lean,smooth(40,90,r));if(r<108&&v>lip-4&&v<lip+2)TTF.cut=.5;}}
  for(const k in TTSITES){const s=TTSITES[k],dx=Math.abs(x-s.x)-s.hw,dz=Math.abs(z-s.z)-s.hd;if(s.y===undefined||dx>=s.b||dz>=s.b)continue;const d=dx>0&&dz>0?Math.hypot(dx,dz):Math.max(dx,dz,0);if(d<s.b){const w=smooth(s.b,0,d);h=lerp(h,s.y,(k==='takeout'||k==='putin')&&h<s.y-1&&d>0?0:w);TTF.lean*=smooth(0,18,d);}}
  if(!TTBARE&&TTF.lean>0)h+=ttLeant(x,z)*TTF.lean;
  return h;}
/* the lie of the land leans towards the roads, so that they sit on it rather than being dug in (as dmLean does in dalmalio.js) */
const TTL={x0:-15200,z0:-13200,n:612,m:532,s:25,S:null,W:null,M:null,C:null};
function ttLean(r){const D=TTL,R=r.cls==='trail'?120:180;if(!D.C)for(const k of'SWMC')D[k]=new Float32Array(D.n*D.m);TTBARE=true;
  for(let i=0;i<r.n;i+=2){const p=r.pts[i];if(p.br)continue;const d=p.y-.24-ttNat(p.x,p.z),i0=Math.max(0,Math.ceil((p.x-R-D.x0)/D.s)),i1=Math.min(D.n-1,Math.floor((p.x+R-D.x0)/D.s)),j0=Math.max(0,Math.ceil((p.z-R-D.z0)/D.s)),j1=Math.min(D.m-1,Math.floor((p.z+R-D.z0)/D.s));
    for(let j=j0;j<=j1;j++)for(let a=i0;a<=i1;a++){const e=Math.hypot(D.x0+a*D.s-p.x,D.z0+j*D.s-p.z);if(e>=R)continue;const w=smooth(R,25,e),q=w*w*w*w,k=j*D.n+a;D.S[k]+=q*d;D.W[k]+=q;if(w>D.M[k])D.M[k]=w;}}
  TTBARE=false;D.dirty=true;}
function ttLeant(x,z){const D=TTL;if(!D.C)return 0;if(D.dirty){D.dirty=false;for(let q=0;q<D.C.length;q++)D.C[q]=D.W[q]>1e-9?D.S[q]/D.W[q]*D.M[q]:0;}
  const u=(x-D.x0)/D.s+.5,v=(z-D.z0)/D.s+.5,i=Math.floor(u),j=Math.floor(v);if(i<1||j<1||i>=D.n-1||j>=D.m-1)return 0;const f=u-i,g=v-j,a0=.5*(1-f)*(1-f),a2=.5*f*f,a1=1-a0-a2,b0=.5*(1-g)*(1-g),b2=.5*g*g,b1=1-b0-b2,C=D.C,k=j*D.n+i,p=k-D.n,q=k+D.n;
  return b0*(a0*C[p-1]+a1*C[p]+a2*C[p+1])+b1*(a0*C[k-1]+a1*C[k]+a2*C[k+1])+b2*(a0*C[q-1]+a1*C[q]+a2*C[q+1]);}
for(const k in TTSITES){const s=TTSITES[k];if(s.y!==undefined)continue;TTBARE=true;s.y=k==='curtainyard'?TTCUR.y+.9:Math.round(ttRaw(s.x,s.z)*10)/10;TTBARE=false;}

/* ---- the Kiroto Reserve: fenced, east of the ranger station, and only the safari bus goes in (js/ttres.js, js/ttresbus.js, js/ttreslife.js). Here: where it is, for the maps, the plants and
   whoever's inside and shouldn't be. TTRES.line isn't in ROADS: it's no road, there's nothing on it but the bus, and the GPS and the server never hear of it.
     fence  its corners, clockwise from the north west. gate: how far north each lock is. A lock is lock metres long and 2*hw across, sticking out of the west side
     ttInRes(x,z,m)  inside the wire (a lock counts), m metres in from it.   ttResClear(x,z)  [metres to the bus's track, to the wire]: 99 for a long way off ---- */
const TTRES={x:-5208,out:-5238,hw:3.7,gate:[-5440,-5130],fence:[[-5208,-5600],[-5120,-5650],[-4700,-5650],[-4560,-5560],[-4545,-5300],[-4640,-5060],[-4900,-5030],[-5208,-5060]],g:null,
  line:ttSpaced([[-5546,-5272],[-5546,-5290],[-5535,-5318],[-5500,-5345],[-5420,-5386],[-5330,-5428],[-5272,-5440],[-5250,-5440],[-5230,-5440],[-5208,-5440],[-5188,-5441],[-5130,-5462],[-5060,-5525],[-4960,-5572],[-4850,-5564],[-4775,-5546],[-4710,-5540],[-4646,-5526],[-4612,-5480],[-4640,-5425],[-4710,-5400],[-4790,-5405],[-4855,-5365],[-4860,-5290],[-4795,-5230],[-4745,-5165],[-4790,-5105],[-4890,-5088],[-4980,-5125],[-5050,-5172],[-5120,-5155],[-5188,-5131],[-5208,-5130],[-5230,-5130],[-5250,-5130],[-5272,-5130],[-5340,-5135],[-5430,-5150],[-5500,-5180],[-5536,-5212],[-5546,-5242],[-5546,-5258],[-5546,-5272]].map(p=>[p[0]/1000,-p[1]/1000]),3)};
/* every straight piece of wire: round the outside, and the two long sides of each lock. The gates themselves aren't in it */
TTRES.wire=(()=>{const R=TTRES,F=R.fence,o=[];for(let i=1;i<F.length;i++)o.push([F[i-1],F[i]]);const g=R.gate,h=R.hw;o.push([F[F.length-1],[R.x,g[1]+h]],[[R.x,g[1]-h],[R.x,g[0]+h]],[[R.x,g[0]-h],F[0]]);for(const z of g)for(const e of[-1,1])o.push([[R.x,z+e*h],[R.out,z+e*h]]);return o;})();
function ttInRes(x,z,m){const R=TTRES;m=m||0;if(x<R.out||x>-4540||z<-5655||z>-5025)return false;if(x<=R.x+m)return x>R.out+m&&x<R.x+1&&R.gate.some(g=>Math.abs(z-g)<R.hw-m);const F=R.fence;for(let i=0;i<F.length;i++){const a=F[i],b=F[(i+1)%F.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]))/l<m)return false;}return true;}
const _ttrc=[99,99];
function ttResClear(x,z){const X0=-5590,Z0=-5680,N=536,M=336,R=TTRES;_ttrc[0]=_ttrc[1]=99;if(x<X0||z<Z0||x>=X0+N*2||z>=Z0+M*2)return _ttrc;
  if(!R.g){R.g=[new Uint8Array(N*M).fill(255),new Uint8Array(N*M).fill(255)];const st=(G,x,z)=>{const i=Math.floor((x-X0)/2),j=Math.floor((z-Z0)/2);for(let b=Math.max(0,j-6);b<=Math.min(M-1,j+6);b++)for(let a=Math.max(0,i-6);a<=Math.min(N-1,i+6);a++){const d=Math.hypot(X0+a*2+1-x,Z0+b*2+1-z)*20,k=b*N+a;if(d<G[k])G[k]=d;}};
    const L=R.line;for(let i=1;i<L.length;i++)for(let k=0;k<3;k++)st(R.g[0],lerp(L[i-1].x,L[i].x,k/3),lerp(L[i-1].z,L[i].z,k/3));for(const[a,b]of R.wire){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));for(let k=0;k<=n;k++)st(R.g[1],lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n));}}
  const k=Math.floor((z-Z0)/2)*N+Math.floor((x-X0)/2),a=R.g[0][k],b=R.g[1][k];if(a<255)_ttrc[0]=a/20;if(b<255)_ttrc[1]=b/20;return _ttrc;}
/* on the maps: the wire, and the bus's way round inside it */
function ttMapRes(g,T,sc){if(sc>22)return;const R=TTRES;g.save();g.lineJoin=g.lineCap='round';g.beginPath();R.fence.forEach((p,i)=>{const[a,b]=T(p[0],p[1]);i?g.lineTo(a,b):g.moveTo(a,b);});g.closePath();g.fillStyle='rgba(120,150,70,.22)';g.fill();g.strokeStyle='#5a2f1a';g.lineWidth=2.4;g.stroke();g.setLineDash([2,4]);g.strokeStyle='#f0d9a0';g.lineWidth=1.4;g.stroke();
  g.setLineDash([5,4]);g.strokeStyle='#8a3f22';g.lineWidth=1.6;g.beginPath();R.line.forEach((p,i)=>{if(i%4&&i<R.line.length-1)return;const[a,b]=T(p.x,p.z);i?g.lineTo(a,b):g.moveTo(a,b);});g.stroke();g.setLineDash([]);
  if(sc<11){const[a,b]=T(-4880,-5290);g.font='italic 700 12px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='rgba(20,24,16,.6)';g.strokeText('Kiroto Reserve',a,b);g.fillStyle='#ffe9b8';g.fillText('Kiroto Reserve',a,b);}g.restore();}

/* the landing beach goes wherever the lake's edge really is */
{const s=TTSITES.takeout;let z=-7640;for(;z<-7300;z+=2){ttRaw(s.x,z);if(TTF.lake>-3)break;}s.z=z-s.hd+3;}

/* ---- what's cut into it: every stretch of road, by 60 m cell (as in dalmalio.js) ---- */
const TTG=new Map(),ttKey=(a,b)=>(a+1000)*4096+b+1200;
function ttCut(a,b,half,br){const s={ax:a.x,az:a.z,ay:a.y,dx:b.x-a.x,dz:b.z-a.z,dy:b.y-a.y,half,br:!!br};s.l2=s.dx*s.dx+s.dz*s.dz||1;const pad=half+58;
  for(let i=Math.floor((Math.min(a.x,b.x)-pad)/60);i<=Math.floor((Math.max(a.x,b.x)+pad)/60);i++)for(let j=Math.floor((Math.min(a.z,b.z)-pad)/60);j<=Math.floor((Math.max(a.z,b.z)+pad)/60);j++){const k=ttKey(i,j);let l=TTG.get(k);if(!l)TTG.set(k,l=[]);l.push(s);}}
function ttHeld(x,z,h,m){const l=TTG.get(ttKey(Math.floor(x/60),Math.floor(z/60)));if(!l)return h;let hi=1e9,lo=-1e9,cap=1e9,near=1e9,ny=0;
  for(let i=0;i<l.length;i++){const s=l[i];if(s.br)continue;let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,d2=ex*ex+ez*ez,R=s.half+58;if(d2>R*R)continue;const e=Math.sqrt(d2)-s.half,y=s.ay+t*s.dy-.24;
    if(e<near){near=e;ny=y;}const u=e<m?y:y+1.7*(e-2);if(u<hi)hi=u;const b=y-1.1*Math.max(0,e-1.6);if(b>lo&&e<50)lo=b;if(e<m&&y<cap)cap=y;}
  h=Math.min(Math.max(lo,Math.min(h,hi)),cap);if(m>5&&near<m+1)h-=(m<20?.8:1.3)*smooth(m+1,m-5,near);
  else if(m>2&&m<5&&near<9)h-=.45*smooth(9,5,near);
  else if(m<=2&&near<3)h=lerp(ny+.2,h,smooth(1.4,3,near));
  return h;}
function ttEdge(x,z){const l=TTG.get(ttKey(Math.floor(x/60),Math.floor(z/60)));let m=60;if(l)for(let i=0;i<l.length;i++){const s=l[i];if(s.br)continue;let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,e=Math.sqrt(ex*ex+ez*ez)-s.half;if(e<m)m=e;}return m;}
/* m: 2 for the ground itself, 3 for the fine squares as drawn, more for the coarse ones, which hang back under both */
function ttGround(x,z,m){m=m||2;let h=ttRaw(x,z);const e=TTF.e,dr=TTF.dr,join=x>-1500?smooth(0,-1500,x):1;if(join<1)h=lerp(natH(x,z),h,join);if(roadFlatten===null)return h;
  for(const p of padsAt(x,z)){const dx=x-p.x,dz=z-p.z,d2=dx*dx+dz*dz;if(d2>(p.r+45)*(p.r+45))continue;const e=Math.max(0,Math.sqrt(d2)-p.r);h=clamp(h,p.h-e*1.1,p.h+e*1.3);}
  h=ttHeld(x,z,h,m);if(m>5&&e<12)h-=dr*(m<20?1:m<40?1.7:2.6)*smooth(12,-8,e);return h;}
/* the water at a spot: its level, or null. The streams are only over your ankles */
function ttWater(x,z){const l=TTLG.get(ttLk(x,z));if(l)for(const e of l){const k=e.L.k;if(k==='wadi')continue;const q=ttNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i];if(q.d<lerp(a.hw,b.hw,q.t)+1&&!(k==='up'&&q.i===P.length-1&&q.t===1))return lerp(a.y,b.y,q.t);}
  if(Math.abs(x-TTLAKE.x)<800&&Math.abs(z-TTLAKE.z)<700){ttRaw(x,z);if(TTF.lake>0)return TTLAKE.y;}
  for(const w of TTHOLES)if(Math.hypot((x-w.x)/w.rx,(z-w.z)/w.rz)<1.05)return w.y;
  if(Math.hypot((x-TTCUR.x)/(TTCUR.r+3),(TTCUR.z-z+10)/TTCUR.r)<1)return TTCUR.y;return null;}

/* ---- roads ---- */
const TTROADS=[],TTJ={};
/* name, class, line in km, speed limit. In the order they're laid: each one meets those before it */
const TT_T1=[[-1.5,9.35],[-1.9,9.23],[-2.3,9.03],[-2.68,8.93],[-3.05,8.925],[-3.4,8.905],[-3.76,8.87]];
const TTLINESR=[
  ['T2','b',[null,[-1.5,6.6],[-1.88,6.92],[-2.12,7.42],[-2.6,7.9],[-2.98,8.28],[-3.17,8.6],[-3.19,8.918]],70],
  ['Slow Street','dust',[[-3.232,8.917],[-3.23,9.02],[-3.238,9.13]],20],['Market Way','dust',[[-3.357,8.907],[-3.353,9.03],[-3.346,9.142]],20],['Baker\'s Dust','dust',[[-3.478,8.898],[-3.486,9.01],[-3.47,9.13]],20],
  ['Kettle Street','dust',[[-3.13,9.085],[-3.18,9.11],[-3.238,9.13],[-3.346,9.142],[-3.47,9.13],[-3.53,9.105],[-3.57,9.07]],20],['Goat Lane','dust',[[-3.43,8.902],[-3.442,8.8],[-3.41,8.735],[-3.3,8.715],[-3.184,8.72]],20],
  ['Long Look Road','dirt',[[-3.76,8.87],[-4.02,8.86],[-4.3,8.98],[-4.62,9.22],[-4.95,9.2],[-5.25,9.0],[-5.52,9.05],[-5.8,9.32],[-6.2,9.44],[-6.55,9.26],[-6.95,9.3],[-7.3,9.55],[-7.7,9.6],[-7.98,9.86],[-8.12,10.1],[-8.24,10.02],[-8.2,9.74],[-8.24,9.4],[-8.38,9.3],[-8.5,9.42],[-8.52,9.72],[-8.68,9.9],[-8.9,9.84],[-9.1,9.66],[-9.25,9.68],[-9.42,9.745]],60],
  ['Kiroto Road','dirt',[[-4.3,8.98],[-4.44,8.62],[-4.35,8.05],[-4.6,7.35],[-5.02,6.75],[-5.16,6.1],[-5.46,5.68],[-5.585,5.33]],60],
  ['Kiroto Loop','trail',[[-5.66,5.29],[-5.9,5.12],[-6.12,4.92],[-6.5,5.06],[-6.88,4.75],[-6.95,4.28],[-7.3,3.88],[-7.3,3.42],[-7.02,3.02],[-6.75,2.78],[-6.5,2.45],[-6.4,2.02],[-5.98,1.78],[-5.55,1.8],[-5.2,2.1],[-5.13,2.52],[-5.2,2.95],[-4.86,3.25],[-4.6,3.55],[-4.75,3.98],[-5.12,4.1],[-5.08,4.55],[-5.4,4.8],[-5.6,5.25]],50],
  ['Canyon Trail','trail',[[-9.416,9.722],[-9.38,9.63],[-9.31,9.55],[-9.35,9.45],[-9.43,9.418],[-9.493,9.42]],50],
  ['The Hundred Planks','plank',[[-9.493,9.42],[-9.687,9.42]],20],
  ['Lake Trail','trail',[[-9.687,9.42],[-9.8,9.42],[-9.93,9.55],[-10.12,9.42],[-10.3,9.52],[-10.36,9.72],[-10.52,9.72],[-10.72,9.55],[-10.84,9.3],[-11.05,9.32],[-11.2,9.16],[-11.42,9.18],[-11.55,8.95],[-11.44,8.65],[-11.66,8.4],[-11.6,8.15],[-11.88,7.98],[-11.8,7.76],[-11.86,7.6]],50],
  ['The Stair','trail',[[-9.93,9.55],[-10.0,9.74],[-9.95,9.98],[-9.98,10.2],[-9.93,10.38],[-9.855,10.36],[-9.85,10.14],[-9.83,9.92],[-9.765,9.9],[-9.745,10.08],[-9.735,10.28],[-9.68,10.33],[-9.645,10.29],[-9.605,10.262]],30],
  ['Curtain Trail','trail',[[-11.55,8.95],[-11.82,9.1],[-12.12,8.98],[-12.42,9.12],[-12.5,9.42],[-12.38,9.68],[-12.6,9.86],[-12.72,10.06],[-12.835,10.05]],50],
  ['Quemataya Trail','trail',[[-12.5,9.42],[-12.75,9.3],[-12.98,9.46],[-13.2,9.42],[-13.42,9.62],[-13.34,9.9],[-13.6,10.08],[-13.88,10.22],[-13.95,10.5],[-14.2,10.66],[-14.3,10.86],[-14.3,11.1],[-14.3,11.4],[-14.3,11.68]],50],
  ['Rangers\' Cut','trail',[[-6.95,4.28],[-6.74,4.14],[-6.48,3.98],[-6.2,3.94],[-5.92,3.92],[-5.6,4.04],[-5.32,4.02],[-5.12,4.1]],50],...THPATHS];
/* how far the Hundred Planks hang down, u from -1 to 1 along them: they lie on the ground as far as the rim at each side, or the rim would swallow them */
const ttSag=u=>{const t=clamp((u+.73)/1.33*2-1,-1,1);return 3.6*(1-t*t);};
const TTRC={dust:{half:2.9,lim:20,pri:2.6,win:60,grade:.12},dirt:{half:3,lim:60,pri:2.4,win:60,grade:.11},trail:{half:1.3,lim:50,pri:2,win:40,grade:.16},plank:{half:1.25,lim:20,pri:2.1,win:40,grade:1}};
const ttNat=(x,z)=>{const h=ttRaw(x,z);return x>-1500?lerp(natH(x,z),h,smooth(0,-1500,x)):h;};
function ttMake(name,cls,pts,o){const rc=RC[cls],r=Object.assign({name,cls,pts,nv:true,land:'tortanya',half:rc.half,pri:rc.pri},o);remeasure(r);return r;}
const ttAdd=r=>{markDone(r);ROADS.push(r);TTROADS.push(r);return r;};
function ttHeights(r,g,L,fix){const pins=(fix||[]).slice();TTBARE=true;for(const p of r.pts)p.t=ttNat(p.x,p.z)+.2+ttLeant(p.x,p.z);TTBARE=false;
  r.pts.forEach((p,i)=>{if(fix&&i<4)return;const e=i===0||i===r.n-1,m=heightOnDone(p.x,p.z,e?25:9);if(m&&(e||m.r.cls!=='motorway'&&m.d<m.r.half+1.5))pins.push({i,y:m.y});
    /* through a stream: down to its bed and out again */
    const l=TTLG.get(ttLk(p.x,p.z));if(l)for(const q of l)if(q.L.k==='stream'){const n=ttNear(q,p.x,p.z);if(n.d<3.4){pins.push({i,y:lerp(q.L.pts[n.i-1].y,q.L.pts[n.i].y,n.t)-.17});p.ford=true;}}});
  for(const k in TTSITES){const s=TTSITES[k];r.pts.forEach((p,i)=>{if(Math.abs(p.x-s.x)<s.hw+1&&Math.abs(p.z-s.z)<s.hd+1&&!pins.some(q=>q.i===i))pins.push({i,y:s.y+.2});});}
  pins.sort((a,b)=>a.i-b.i);const h=nvProfile(r.pts,r.pts.map(p=>p.hp?g*.62:g),L,pins,r.len/(r.n-1));
  for(const e of[0,1]){let d=0,at=null;const i=e?r.n-1:0,st=e?-1:1;for(let k=0;k<6;k++){const j=i+st*k,p=r.pts[j];if(!p)break;const m=heightOnDone(p.x,p.z,9);if(!m||!m.r.land||m.d>m.r.half+1.2)break;d=m.y-h[j];h[j]=m.y;at=j;}if(at!==null)for(let j=at+st;j>=0&&j<r.n;j+=st){const u=Math.abs(r.pts[j].s-r.pts[at].s);if(u>40)break;h[j]+=d*smooth(40,0,u);}}
  r.pts.forEach((p,i)=>p.y=h[i]);ttLean(r);}
function ttBends(r,lim){r.pts.forEach((p,i)=>{const a=r.pts[Math.max(0,i-3)],b=r.pts[Math.min(r.n-1,i+3)],q=clamp(a.tx*b.tx+a.tz*b.tz,-1,1);p.k=Math.acos(q)/Math.max(1,b.s-a.s);p.cv=Math.sign(a.tx*b.tz-a.tz*b.tx);p.hp=p.k>.032;p.ped=p.br=false;p.lim=r.cls!=='dust'&&Math.hypot(p.x-TTTOWN.x,p.z-TTTOWN.z)<TTTOWN.R?Math.min(lim,40):lim;});}
function tortanyaRoads(){Object.assign(RC,TTRC);
  PLACES.push({name:'Halumeca',type:'village',at:[TTTOWN.x/KM,-TTTOWN.z/KM],r:TTTOWN.R/KM,land:'tortanya',x:TTTOWN.x,z:TTTOWN.z,R:TTTOWN.R,base:TTTOWN.y});
  /* the M1 runs out about a kilometre in: 160 m to narrow down, and then it's a road like any other */
  const ends=ROADS.filter(r=>r.pts[0].x<-900||r.pts[r.n-1].x<-900),m1=ends.find(r=>r.cls==='motorway'),a2=ends.find(r=>r.cls!=='motorway'),E=(r,k)=>r.pts[r.pts[0].x<-900?k:r.n-1-k],e1=E(m1,0),e0=E(m1,1),sl=(e1.y-e0.y)/(Math.hypot(e1.x-e0.x,e1.z-e0.z)||1);
  {const r=ttMake('T1','a',dmCurve([[e1.x/KM,-e1.z/KM],...TT_T1],STEP));ttBends(r,80);ttHeights(r,.05,360,[0,1,2,3].map(i=>({i,y:e1.y+sl*r.pts[i].s})));const m=20,t=dmPart(r,0,m),q=dmPart(r,m,r.n-1);t.taper=[RC.motorway.half,RC.a.half];t.wide=RC.motorway.half;t.pts.forEach(p=>p.lim=80);ttAdd(t);ttAdd(q);TTJ.t1=q;TTJ.taper=t;}
  const e2=E(a2,0);TTLINESR[0][2][0]=[e2.x/KM,-e2.z/KM];
  for(const[name,cls,line,lim]of TTLINESR){const st=cls==='trail'||cls==='plank'?4:cls==='b'?STEP:cls==='dust'?6:5,r=ttMake(name,cls,dmCurve(line,st));if(cls!=='b')r.noTraffic=true;ttBends(r,lim);
    if(cls==='plank'){r.rope=true;const y=TTSITES.bridgeE.y+.2,n=r.n-1;r.pts.forEach((p,i)=>{const u=i/n*2-1;p.y=y-ttSag(u);p.t=p.y;p.br=i>0&&i<n;p.k=0;});}
    else ttHeights(r,cls==='b'?.08:TTRC[cls].grade,cls==='b'?230:cls==='dirt'?130:cls==='dust'?120:64);ttAdd(r);TTJ[name]=r;}
  /* a small road begins at the edge of the bigger one it joins, not in the middle of it */
  for(const r of TTROADS){if(!['dust','dirt','trail'].includes(r.cls))continue;for(const e of[0,1]){const q=r.pts[e?r.n-1:0];let H=null;for(const o of TTROADS)if(o!==r&&o.half>r.half+.05&&!o.rope){let bi=-1,bd=o.half;for(let i=1;i<o.n;i++){const a=o.pts[i-1],b=o.pts[i];if(Math.abs(a.x-q.x)>16||Math.abs(a.z-q.z)>16)continue;const e=segDist(q.x,q.z,[a.x,a.z],[b.x,b.z]);if(e.d<bd&&!(i===1&&e.t===0||i===o.n-1&&e.t===1)){bd=e.d;bi=i;}}if(bi>=0&&(!H||bd<H.bd))H={o,bi,bd};}
      if(!H)continue;const lim=H.o.half-.4,d=p=>{let m=1e9;for(let i=Math.max(1,H.bi-6);i<Math.min(H.o.n,H.bi+7);i++){const a=H.o.pts[i-1],b=H.o.pts[i];m=Math.min(m,segDist(p.x,p.z,[a.x,a.z],[b.x,b.z]).d);}return m;};let k=0;const at=i=>r.pts[e?r.pts.length-1-i:i];while(k<5&&d(at(k+1))<lim)k++;const a=at(k),b=at(k+1),da=d(a),db=d(b);if(db<=lim)continue;const t=clamp((lim-da)/(db-da),0,1),n={...a,x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),y:lerp(a.y,b.y,t)};
      if(e)r.pts.splice(r.pts.length-1-k,k+1,n);else r.pts.splice(0,k+1,n);remeasure(r);}}
  for(const r of TTROADS)for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];ttCut(a,b,r.taper?lerp(r.taper[0],r.taper[1],a.s/r.len):r.half,a.br||b.br);}
  for(const r of[m1,a2])for(let i=1;i<r.n;i++)if(r.pts[i].x<70||r.pts[i-1].x<70)ttCut(r.pts[i-1],r.pts[i],r.half,r.pts[i-1].br&&r.pts[i].br);
  soon({far:'tortanya'},()=>landFar(LANDS.tortanya));}

/* the few places out there that the GPS has heard of */
function ttPlaces(add,way){for(const[k,n]of[['station','Kiroto Gate'],['viewpoint','The Long Look'],['camp','Lake Memequa camp'],['curtainyard','The Curtain'],['putin','Kayaks at Oyemara'],['pyramid','Quemataya valley']]){const s=TTSITES[k];add('trail',n,s.x,s.z,way(n,'trail',s.x,s.z,s.y));}{const s=TTSITES.station;add('trail','Kiroto Reserve bus',s.x+54,s.z+23,way('Kiroto Reserve bus','trail',s.x+54,s.z+23,s.y));}}
/* its water, on every map: the river, what feeds it, the lake and the waterholes */
function ttMapWater(g,T,sc){g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle='#3f83b0';for(const[P,w]of[[TTUP,14],[TTRIV,20],...TTSTREAMS.map(P=>[P,6])]){if(w<10&&sc>14)continue;g.lineWidth=Math.max(w<10?1:1.8,w/sc);g.beginPath();P.forEach((p,i)=>{const[a,b]=T(p.x,p.z);i?g.lineTo(a,b):g.moveTo(a,b);});g.stroke();}
  for(const l of[TTLAKE,...TTHOLES]){const[a,b]=T(l.x,l.z);g.beginPath();g.ellipse(a,b,l.rx/sc,l.rz/sc,0,0,7);g.fill();}g.lineCap='butt';ttMapRes(g,T,sc);}

/* ---- plots ---- */
const TTBLD=[],TTBG=new Map();
const ttBldAt=(x,z)=>TTBG.get(Math.floor(x/40)*4096+Math.floor(z/40))||NOPADS;
function ttBldPut(b){b.i=TTBLD.length;TTBLD.push(b);const R=Math.hypot(b.w,b.d)/2+13;for(let i=Math.floor((b.x-R)/40);i<=Math.floor((b.x+R)/40);i++)for(let j=Math.floor((b.z-R)/40);j<=Math.floor((b.z+R)/40);j++){const k=i*4096+j;let l=TTBG.get(k);if(!l)TTBG.set(k,l=[]);l.push(b);}}
const ttSiteAt=(x,z,m)=>{for(const k in TTSITES){const s=TTSITES[k];if(Math.abs(x-s.x)<s.hw+m&&Math.abs(z-s.z)<s.hd+m)return k;}return null;};
function ttPlots(){const T=PLACES.find(p=>p.name==='Halumeca');
  const fake=['market','townhall','guesthouse'].map(k=>({x:TTSITES[k].x,z:TTSITES[k].z,hw:TTSITES[k].hw+4}));SHELL_REQ.push(...fake);
  addDepot({type:'depot',name:'Halumeca Depot',at:[-2.98,8.96]});
  const shop=(type,name)=>{const s=shopSpot(T,'a');if(!s)return;addPad(s.x,s.z,SHW*.7,s.y);addShell(s.x,s.z,s.ox,s.oz,type,{name:'Halumeca',type:'shop'},name,s.y);addCourt(s,type);};
  shop('cafe','The Second Cup');shop('garage','Halumeca Motors');addFuel(T,1);
  for(const f of fake)SHELL_REQ.splice(SHELL_REQ.indexOf(f),1);
  /* the square, the ranger station's yard, the viewpoint and the camp: as good as road to ride on */
  for(const[k,r]of[['market',34],['station',62],['viewpoint',32],['camp',40],['takeout',22],['putin',20],['curtainyard',14],['pyramid',110]])YARDS.push({x:TTSITES[k].x,z:TTSITES[k].z,r});
  /* the houses, along the streets and round the square */
  const rand=mulberry(70707),R=(a,b)=>a+(b-a)*rand();
  for(const r of[...TTROADS.filter(r=>r.cls==='dust'),TTJ.t1,TTJ.T2]){for(const side of[1,-1]){let nb=0,s=r.cls==='dust'?7:4;while(s<r.len-5){const p=roadAlong(r,s),dc=Math.hypot(p.x-T.x,p.z-T.z);if(dc>T.R*(r.cls==='dust'?.9:.62)){s+=12;continue;}
      const w=R(7.5,12.5),d=R(7,10),sd=rand(),k=rand(),set=r.half+(r.cls==='dust'?1.1:3.4)+R(0,1.6),gap=r.cls==='dust'?rand()<.4?R(1.4,4):R(10,30):R(5,24),q=roadAlong(r,Math.min(r.len,s+w/2)),nx=-q.tz*side,nz=q.tx*side,b={x:q.x+nx*(set+d/2),z:q.z+nz*(set+d/2),w,d,rot:Math.atan2(-nx,-nz)};
      let bad=nb>=({'Kettle Street':6,'Market Way':5,'Baker\'s Dust':5,'Slow Street':4,'Goat Lane':3,T1:4,T2:2}[r.name])||PADS_NEAR(b.x,b.z,Math.max(w,d)/2+1.5)||SHELL_REQ.some(h=>Math.hypot(h.x-b.x,h.z-b.z)<12+Math.hypot(w,d)/2)||COURTS.some(c=>Math.hypot(c.cx-b.x,c.cz-b.z)<9+Math.hypot(w,d)/2)||ttBldAt(b.x,b.z).some(o=>dmClash(o,b,-1.2)),lo=1e9,hi=-1e9;const cs=Math.cos(b.rot),sn=Math.sin(b.rot);
      for(const a of[-.5,0,.5])for(const e of[-.5,0,.5]){if(bad)break;const lx=a*w,lz=e*d,x=b.x+lx*cs+lz*sn,z=b.z-lx*sn+lz*cs,o=roadAt(x,z);if(o&&o.d<o.r.half+.7||ttSiteAt(x,z,1)){bad=true;break;}const g=groundH(x,z);lo=Math.min(lo,g);hi=Math.max(hi,g);}
      if(bad||hi-lo>2.4){s+=3;continue;}
      Object.assign(b,{y:Math.max(hi,q.y)+.12,seed:sd,roof:k<.36?'thatch':k<.62?'tin':'terrace',round:rand()<.16,fl:rand()<.22?2:1,fd:0,cloth:rand()<.4});b.fd=b.y-lo+.7;b.h=(b.fl>1?6.1:R(3.1,3.7));if(b.roof==='thatch')b.fl=1,b.h=Math.min(b.h,3.4);
      ttBldPut(b);addRect(b.x,b.z,b.w/2,b.d/2,b.rot);addRoof(b.x,b.z,b.w/2+.5,b.d/2+.5,b.rot);plotTake(b.x,b.z,Math.max(w,d)/2+.5);nb++;s+=w+gap;}}}
  kerbPull(TTBLD.filter(b=>!b.round));
  thLifePlots();   /* homes, guest house, shops: js/ttlife.js */
}

const TT_HELLOS=['You came on that? All the way? Good. Sit down.','The road ends here. The country doesn\'t.','There\'s one bus. It has opinions about Tuesdays.','If you hear the river, you\'re close. If you hear nothing, you\'re closer.','My cousin counted the planks on the bridge. He got a different number every time, so he moved there.','Take water. Then take the same again.','It rained once in the savanna. Everybody remembers where they were.','The mountain? Nobody goes up. It isn\'t forbidden. It\'s just very tall.','Your radio will stop. Don\'t hit it.','The ranger at Kiroto knows every animal by name. Some of them know hers.','Halumeca was going to have a second street. We\'re still talking about it.','Good boots. The trail will want them.'];
/* ---- signal: fine in town, thinner with every kilometre, nothing in the jungle or down the canyon ---- */
const ttSpot=(x,z)=>{let s=0;for(const k of TTHIGH)s=Math.max(s,smooth(150,70,Math.hypot(x-k.x,z-k.z)));return Math.max(s,smooth(330,190,Math.hypot(x-TTSITES.station.x,z-TTSITES.station.z)));};
const ttAir=(x,z,y)=>{if(x>-3700||landOf(x,z)!=='tortanya')return 1;return Math.max(.95*ttSpot(x,z),smooth(8300,3700,-x)*(y!==undefined&&x<-9000&&y<170?0:1));};
/* the radio asks how much there is to hear (audio.js) */
const radioAir=()=>{const x=bodyX(),z=bodyZ();return tmIn(x,z)?tmAir(x,z):isIn(x,z)?isAir(x,z):x>30000?alHears():x>-3700?1:ttAir(x,z,bodyY());};

/* ---- light: big clear skies over the savanna, dust and fire at sunset, green gloom under the trees with mist in the mornings ---- */
{const was=applyTime,a=new THREE.Color();applyTime=function(h,rain){const n=was(h,rain),x=bodyX(),z=bodyZ(),k=FX.tt=smooth(700,-1700,x)*(x<900?1:0);FX.ttj=0;if(!k)return n;const day=1-n,dry=1-rain*.8,j=FX.ttj=ttWild(x,z)*smooth(330,240,bodyY()),set=smooth(15.8,18.3,h)*smooth(20.3,19,h)+.55*smooth(5.2,6.4,h)*smooth(8.6,7,h);
  skyU.top.value.lerp(a.set(0x3a7cbc),k*.5*day*dry);skyU.hor.value.lerp(a.setRGB(.87,.80,.66),k*.5*day*dry*(1-j*.4));skyU.hor.value.lerp(a.setRGB(.93,.47,.20),k*Math.min(1,set)*.62*dry);
  scene.fog.color.copy(skyU.hor.value);const mist=j*smooth(4.6,6.2,h)*smooth(10.2,7.6,h);
  scene.fog.color.lerp(a.setRGB(.50,.58,.47),j*.5*day*dry);scene.fog.color.lerp(a.setRGB(.74,.80,.75),mist*.7);skyU.hor.value.lerp(scene.fog.color,j*.7);
  scene.fog.far=lerp(scene.fog.far,lerp(lerp(19000,8000,n),lerp(1050,800,n),j)*(1-rain*.6),k);scene.fog.far=lerp(scene.fog.far,210,mist*.94);scene.fog.near=lerp(scene.fog.near,lerp(lerp(700,200,n),24,j)*(1-rain*.7),k);scene.fog.near=lerp(scene.fog.near,4,mist);
  sun.color.lerp(a.set(0xffdca6),k*.5*day);sun.intensity*=1+k*day*dry*(.16-.42*j);hemi.intensity*=1-.20*j*k;hemi.groundColor.lerp(a.setRGB(.74,.55,.36).lerp(cB.setRGB(.34,.44,.24),j),k*.6*day);skyU.sunC.value.copy(sun.color);return n;};}

/* ---- colours: gold grass, red earth, dark green under the trees. The rock is painted by tort() in terrain.js ---- */
const _ttc=new THREE.Color();
function ttColour(x,z,h,sl,C){const n=vnoise(x/95,z/95),m=vnoise(x/330+4,z/330),q=vnoise(x/31+9,z/31),j=ttWild(x,z);ttRaw(x,z);const dry=TTF.dry,lake=TTF.lake,cut=TTF.cut;
  C.setRGB(.60,.475,.22);_ttc.setRGB(.44,.42,.20);C.lerp(_ttc,smooth(.45,.8,m)*.75);const g=gnoise(x/150+3,z/150)+.5*gnoise(x/47,z/47+6);_ttc.setRGB(.50,.285,.17);C.lerp(_ttc,smooth(.12,.52,g)*.7);_ttc.setRGB(.66,.56,.33);C.lerp(_ttc,smooth(-.15,-.55,g)*.4);
  if(x<-7500){const p=smooth(150,200,h)*(1-j);_ttc.setRGB(.40,.40,.19);C.lerp(_ttc,p*.55);_ttc.setRGB(.55,.29,.16);C.lerp(_ttc,p*.35*smooth(.4,.7,q));}
  if(j>0){_ttc.setRGB(.155,.205,.085).multiplyScalar(.8+.45*n);if(q>.62)_ttc.lerp(_c1.setRGB(.25,.17,.10),smooth(.62,.85,q)*.6);C.lerp(_ttc,Math.min(1,j*1.15));}
  if(cut<=1){_ttc.setRGB(.58,.30,.17);C.lerp(_ttc,(cut<.02?.55:.72)*(1-j));}
  if(dry>0){_ttc.setRGB(.76,.58,.38);C.lerp(_ttc,dry*.9);}
  {const t=Math.hypot(x-TTTOWN.x,z-TTTOWN.z);if(t<TTTOWN.R){_ttc.setRGB(.58,.41,.27);C.lerp(_ttc,smooth(TTTOWN.R,150,t)*.72);}}
  if(lake>-14){_ttc.setRGB(.46,.38,.24);C.lerp(_ttc,smooth(-14,-3,lake)*.85);}
  if(h>430){_ttc.setRGB(.30,.25,.21);C.lerp(_ttc,smooth(430,900,h));}}

addLand({k:'tortanya',name:'Tortanya',...TTB,flag:[0x1d6f74,0x1d6f74,0xb24a2a],tint:[0x1d6f74,0xf0c04a,0xb24a2a],raw:ttRaw,ground:ttGround,colour:ttColour,top:2300,ownSigns:true,fw:-.3,farS:150,
  edge:(x,z)=>{const e=ttEdge(x,z);if(e<34)return e;ttRaw(x,z);return TTF.e<14?0:e;},water:ttWater,
  /* back on your feet: in the yard at Halumeca, or on the nearest trail if you're a long way out */
  stuck(){if(thHomeHere())return false;if(bodyX()>-5200&&thInn())return true;const x=bodyX(),z=bodyZ();if(x<-5200){let b=null,bd=1e12;for(const r of TTROADS)if(!r.rope)for(let i=4;i<r.n-4;i+=3){const p=r.pts[i],d=(p.x-x)**2+(p.z-z)**2;if(d<bd&&!p.ford){bd=d;b=p;}}return!!b&&dmDrop(b.x,b.z,Math.atan2(-b.tx,-b.tz),b.y);}
    const l=LOCS.find(l=>l.depotName==='Halumeca Depot'),c=l&&COURTS.find(c=>c.kind==='depot'&&Math.hypot(c.cx-l.x,c.cz-l.z)<60);return!!l&&dmDrop(c?c.cx:l.x,c?c.cz:l.z,c?Math.atan2(-c.s.ox,-c.s.oz):l.yaw,l.y);},
  plate:[0x1f7a48,0xf4f1e6],roads:tortanyaRoads,plots:()=>ttPlots(),row:()=>null,
  files:['js/ttland.js','js/tttown.js','js/ttrooms.js','js/tthomes.js','js/ttinn.js','js/ttshops.js','js/ttshady.js','js/ttcars.js','js/ttwild.js','js/ttherds.js','js/ttjungle.js','js/ttsafari.js','js/ttres.js','js/ttresbus.js','js/ttreslife.js','js/ttkayak.js','js/ttcamp.js','js/ttpkit.js','js/ttpyramid.js','js/ttpyrin.js','js/ttpuzzles.js'],stubs:{updateTortanya(){},tkOut(){return null;},tkIn(){return null;}}});
