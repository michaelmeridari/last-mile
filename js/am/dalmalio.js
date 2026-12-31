/* ---------- Dalmalio: the lie of the land, the roads and the plots ----------
   The Mediterranean country east of the border, x 30000 to 46000 (docs/COUNTRIES.md says how a country is put in). Only sums and
   short lists here: everything you can see is in js/dmland.js (banks, walls, tunnels, trees), js/dmtown.js (buildings),
   js/dmcoast.js (harbour, boats, lighthouse, volcano) and js/dmsigns.js (signs, border), fetched as you come near.
     DMSITES         level ground kept clear for what's built on it later: {x,z,y,hw,hd} (centre, height, half sizes)
     dmRaw(x,z)      the natural ground; DMI says what it found on the way (sd: metres in from the sea, minus out on it)
     dmGround(x,z)   the ground as you stand on it, with every road's banks and cuttings
     dmEdge(x,z)     metres to the edge of the nearest road, up to 60
     DMROADS         its roads, in ROADS like all the others. DMBLD: its buildings {x,z,y,w,d,rot,town,k,...} */
const DMB={x0:30000,x1:46000,z0:-22000,z1:3000},dmP=(e,n)=>[e*1000,-n*1000];
/* the coast from the border round to the north east: [east, north, how much of a cliff it is] */
const DMC=[[28,6.2,.2],[30,7.2,.2],[30.6,7.05,.5],[31.3,6.85,1],[32,6.55,1],[32.6,6.45,1],[33.1,6,1],[33.7,5.75,1],[34.1,5.25,1],[34.7,5,1],[35,4.4,1],[35.35,4.05,1],[35.55,3.55,1],[35.7,3,1],[36.05,2.75,1],[36.4,2.95,1],[36.45,3.4,1],[36.3,3.9,1],[36.35,4.5,1],[36.75,5.1,1],[36.95,5.8,1],[37.1,6.4,.9],[37.4,6.9,.5],[37.7,7.15,0],
  [37.92,7.33,0],[37.95,7.44,0],[39.15,7.44,0],[39.18,7.36,0],[39.45,7.2,.2],[39.7,6.85,.9],[40.2,6.2,1],[40.6,5.6,1],[40.95,5.05,1],[41.25,4.7,1],[41.45,4.72,.6],[41.53,4.9,.1],[41.56,5.05,0],[41.84,5.05,0],[41.88,4.9,.1],[41.95,4.68,.6],[42.2,4.6,1],[42.45,5,1],[42.6,5.7,1],[42.65,6.4,1],[42.65,7,.6],[42.8,7.4,0],[43.1,7.65,0],[43.6,7.76,0],[44.2,7.75,0],[44.7,7.8,0],[45.05,8.2,0],[45.25,9,.3],
  [45.2,10,.7],[45.35,11.5,1],[45.3,13,1],[45,15,1],[44.6,16.5,1],[44.4,18,1],[44.6,20,1],[44.4,25,1]].map(([e,n,c])=>[e*1000,-n*1000,c]);
const DMLAND=DMC.map(p=>[p[0],p[1]]).concat([[28000,-25000]]);
/* Monte Fumo, out at sea */
const DMFUMO={x:40400,z:-600,r:980,h:420};
/* what the land rises and falls to: [east, north, height, how lumpy it is round there] */
const DMH=[[30.3,9,36,.3],[30.5,11,40,.3],[30.3,7.9,30,.3],[31.1,13.9,31,.1],[30.6,16,60,.5],[31.3,12.3,55,.5],[31.6,15.3,85,.8],[31.2,10.8,42,.2],[31.8,9.8,66,.4],
  [31.3,7.7,100,.6],[32.3,7.3,140,.6],[33.3,6.7,165,.6],[34.2,5.95,150,.6],[34.9,5.5,120,.5],[35.6,4.95,66,.2],[35.9,4.4,50,.05],[36,3.6,56,.3],[36.05,3.05,44,.05],[36.45,5.6,105,.5],[36.8,6.7,80,.4],
  [32.6,9,130,1],[33.5,8.6,200,1],[34.6,7.8,185,1],[35.6,6.9,150,1],[36.4,8.4,165,1],[34.8,10.2,225,1],[33,10.9,140,1],[36.2,10.2,170,1],[37,9.2,115,.7],
  [33,13.2,88,.05],[33.7,12.3,94,.05],[33.3,13.95,70,.1],[32.2,13.95,46,.15],[34.5,13.75,90,.2],[35.6,13.3,102,.2],[36.3,12.6,102,.2],[37.2,11.5,80,.3],[38.2,10.2,55,.05],[35.4,12.4,148,.1],[34.5,12.1,135,.3],
  [33.6,15.2,170,.8],[35.2,15,210,.8],[36.3,14.4,165,.6],[37.4,15.4,196,.08],[37.9,15,184,.05],[38.6,13.4,150,.5],[37.4,12.9,125,.5],[38.7,11.8,92,.5],
  [39.9,10.6,48,.03],[39.2,9.4,44,.4],[38.4,8.9,42,.15],[38.45,8.15,27,.02],[38.4,7.86,9.5,0],[37.7,8.1,42,.3],[39.2,8.1,34,.1],[39.9,8.2,50,.6],[40.35,7.1,150,.6],[41,6.4,135,.6],[41.7,5.8,74,.15],[42.2,5.9,95,.4],[42.15,6.7,85,.4],[41.4,7.9,60,.6],[42.3,8,22,.3],[42.3,9.2,26,.3],[42.7,7.7,10,.1],
  [43.6,8.3,9,0],[44.4,8.5,9,.05],[43.6,8.85,10.5,.03],[44.3,9.8,30,.5],[43.2,10.4,60,.6],[43.1,9.2,17,.1],
  [41,14.2,420,.04],[41.4,14,412,.05],[40.2,14.9,330,.6],[39.5,15.4,262,.6],[41.8,12.9,275,.8],[42.4,11.6,150,.8],[40.6,12.6,205,1],[40.9,11.2,100,.7],[43.6,12.4,200,1],[44.4,14.5,330,1],[41.2,15.7,560,1],[42.8,14.9,480,1],
  [31.5,18,300,1],[34,17.5,380,1],[36.5,17.6,420,1],[38.5,17.5,450,1],[41,17.4,700,1],[43.5,17.2,520,1]].map(([e,n,h,k])=>({x:e*1000,z:-n*1000,h,k}));
/* hills that stand up by themselves, and spurs of rock the coast road goes through (n: only there once the roads have their heights) */
const DMKN=[{x:35400,z:-12400,h:112,f:150,r:560}];
const DMSPUR=[{a:dmP(33.72,6.7),b:dmP(33.42,5.6),h:52,w:95},{a:dmP(40.45,6.75),b:dmP(40.02,6.02),h:50,w:92},
  /* and ravines it goes over */
  {a:dmP(32.62,7.5),b:dmP(32.38,6.3),h:-46,w:78},{a:dmP(31.2,8.95),b:dmP(32.9,8.72),h:-34,w:85},{a:dmP(41.6,12.3),b:dmP(43.1,12.35),h:-42,w:85},{a:dmP(38.35,14.9),b:dmP(38.6,16.4),h:-34,w:80}];
/* the lie of the land leans towards the roads, for a couple of hundred metres either side, so that they sit on the hillside rather than
   being dug into it. Worked out as each road gets its heights (dmLean), on a 25 m grid */
const DML={n:644,m:1004,s:25,S:null,W:null,M:null,C:null};
function dmLean(r){const D=DML,R=190;if(!D.C)for(const k of'SWMC')D[k]=new Float32Array(D.n*D.m);DMBARE=true;
  for(let i=0;i<r.n;i+=r.pts[1].s<7?3:2){const p=r.pts[i],d=p.y-.24-dmNat(p.x,p.z),i0=Math.max(0,Math.ceil((p.x-R-DMB.x0)/D.s)),i1=Math.min(D.n-1,Math.floor((p.x+R-DMB.x0)/D.s)),j0=Math.max(0,Math.ceil((p.z-R-DMB.z0)/D.s)),j1=Math.min(D.m-1,Math.floor((p.z+R-DMB.z0)/D.s));p.dd=d;
    for(let j=j0;j<=j1;j++)for(let a=i0;a<=i1;a++){const e=Math.hypot(DMB.x0+a*D.s-p.x,DMB.z0+j*D.s-p.z);if(e>=R)continue;const w=smooth(R,25,e),q=w*w*w*w,k=j*D.n+a;D.S[k]+=q*d;D.W[k]+=q;if(w>D.M[k])D.M[k]=w;}}
  DMBARE=false;D.dirty=true;}
function dmLeant(x,z){const D=DML;if(!D.C)return 0;if(D.dirty){D.dirty=false;for(let q=0;q<D.C.length;q++)D.C[q]=D.W[q]>1e-9?D.S[q]/D.W[q]*D.M[q]:0;}
  /* nine corners, so that slopes run smoothly from one square to the next */
  const u=(x-DMB.x0)/D.s+.5,v=(z-DMB.z0)/D.s+.5,i=Math.floor(u),j=Math.floor(v);if(i<1||j<1||i>=D.n-1||j>=D.m-1)return 0;const f=u-i,g=v-j,a0=.5*(1-f)*(1-f),a2=.5*f*f,a1=1-a0-a2,b0=.5*(1-g)*(1-g),b2=.5*g*g,b1=1-b0-b2,C=D.C,k=j*D.n+i,p=k-D.n,q=k+D.n;
  return b0*(a0*C[p-1]+a1*C[p]+a2*C[p+1])+b1*(a0*C[k-1]+a1*C[k]+a2*C[k+1])+b2*(a0*C[q-1]+a1*C[q]+a2*C[q+1]);}
/* ---- sites kept level: [key, east, north, height, half sizes, how far it takes to blend out] ---- */
const DMSITES={};for(const[k,e,n,y,hw,hd,b]of[['festamar',43.6,8.3,9,260,190,60],['villa',36.12,4.4,51,36,36,16],['trullo',33.7,12.3,94,60,60,50],['whitehouse',41.4,14,412,30,30,40],['kart',39.9,10.6,48,130,90,60],['winery',37.9,15,184,80,80,50],
    ['harbour',38.55,7.521,3.4,600,81,60],['piazza',38.4,7.674,4.6,62,56,40],['marina',38.9,7.38,1.5,3,60,0],['castle',35.4,12.42,262,46,40,60],['light',36.05,3.02,44,26,26,40],['cala',41.7,5.068,2.7,140,18,40]]){
  const[x,z]=dmP(e,n);DMSITES[k]={x,z,y,hw,hd,b};}
const DMI={sd:0,cl:0};
/* how far inland, and how much of a cliff the nearest shore is */
function dmShore(x,z){let bd=1e18,c=0;for(let i=1;i<DMC.length;i++){const a=DMC[i-1],b=DMC[i],dx=b[0]-a[0],dz=b[1]-a[1];let t=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz);t=t<0?0:t>1?1:t;const ex=a[0]+t*dx-x,ez=a[1]+t*dz-z,d=ex*ex+ez*ez;if(d<bd){bd=d;c=a[2]+(b[2]-a[2])*t;}}
  let d=Math.sqrt(bd);if(!inPoly(x,z,DMLAND))d=-d;
  /* no real shore is that straight: headlands and coves under the cliffs, hardly any on the sand */
  if(d>-600&&d<600)d+=c*(gnoise(x/210,z/210)*34+gnoise(x/70+9,z/70)*11)+(1-c)*gnoise(x/260,z/260)*7*smooth(37400,37000,x)+(1-c)*gnoise(x/300,z/300)*9*smooth(42500,43000,x);
  DMI.cl=c;DMI.sd=d;return d;}
const dmFumo=(x,z)=>{const r=Math.hypot(x-DMFUMO.x,z-DMFUMO.z);return r<1500?DMFUMO.r*(1+.10*gnoise(x/420,z/420)+.05*gnoise(x/130,z/130))-r:-1e4;};
/* ---- Isola Rosetta: a lump of crags south of Monte Fumo with a lighthouse on the top, a landing stage on the side nobody's shouting at, and a path up. The lighthouse
   (js/dmisle.js) can be bought. path: [x, z, height]; pier: x0,x1,z0,z1 and its deck */
const DMROSA={x:41600,z:1750,r:102,top:42,flat:14,pier:[41598.6,41601.6,1615,1664,1.5],
  path:[[41600,1662,1.5],[41605.7,1668.2,2.6],[41618.1,1677.2,6.5],[41638.4,1695.1,13],[41651.7,1723.7,20.5],[41646.9,1752.5,27.5],[41632.2,1770.1,33],[41614.6,1777.4,37.6],[41596.5,1774.8,40.9],[41584.8,1763.7,41.95],[41582.1,1748.4,42],[41591.1,1737.3,42],[41600,1738.5,42]]};
const dmRosa=(x,z)=>{const r=Math.hypot(x-DMROSA.x,z-DMROSA.z);return r<700?DMROSA.r*(1+.17*gnoise(x/62,z/62+3)+.09*gnoise(x/21,z/21))-r:-1e4;};
/* how far off the path, and how high it is there */
function dmRosaPath(x,z){let bd=1e9,y=0;const L=DMROSA.path;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],dx=b[0]-a[0],dz=b[1]-a[1];let t=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz);t=t<0?0:t>1?1:t;const d=Math.hypot(a[0]+t*dx-x,a[1]+t*dz-z);if(d<bd){bd=d;y=a[2]+(b[2]-a[2])*t;}}return[bd,y];}
function dmRosaY(x,z,f){const r=Math.hypot(x-DMROSA.x,z-DMROSA.z),T=DMROSA.top;if(f<0)return Math.max(-16,f*.42-.6);
  /* a face of rock out of the sea, then broken shelves up to the flat bit */
  let h=T*(.40*(1-Math.pow(1-clamp(f/13,0,1),2.2))+.60*Math.pow(clamp((f-3)/84,0,1),1.45))+(ridges(x/44,z/44+7)-.42)*20*smooth(0,18,f)*smooth(15,36,r);h=Math.max(h,.6+f*.12);
  h=lerp(T,h,smooth(DMROSA.flat,DMROSA.flat+17,r));
  /* the cove, then the path */const c=Math.hypot(x-41600,z-1660);h=lerp(1.5,h,smooth(6,14,c));const[d,y]=dmRosaPath(x,z);return Math.min(Math.max(h,y-.95*Math.max(0,d-2.1)),y+1.55*Math.max(0,d-2.1));}
/* the same answer as Aldmoor's seaSD: positive on the water, minus how far inland */
function dmSea(x,z){const a=-dmShore(x,z),b=dmFumo(x,z),c=dmRosa(x,z);return Math.min(b>-9e3?Math.min(a,-b):a,c>-9e3?-c:1e9);}
/* ---- the airfield north of the D1, above Portamare (js/dmair.js, js/plane.js). Level ground, y; paved: x0,x1,z0,z1 of each piece. The runway runs east and west, and starts east of the D4, which goes by the end of it */
const DMAIR={x0:38050,x1:39085,z0:-10485,z1:-10196,y:55,b:62,stand:[38456,-10336],
  paved:[[38170,39075,-10437,-10403],[38170,38235,-10462,-10378],[38366,38394,-10403,-10372],[38626,38654,-10403,-10372],[38360,38664,-10372,-10302],[38384,38528,-10264,-10196],[38451.4,38460.6,-10196,-10168.7]]};
function dmAirLevel(x,z,h){const A=DMAIR,dx=Math.max(A.x0-x,x-A.x1,0),dz=Math.max(A.z0-z,z-A.z1,0),d=Math.hypot(dx,dz);return d>=A.b?h:lerp(A.y,h,smooth(0,A.b,d));}
/* how far inside the paving: under 0 is grass */
function dmAirPaved(x,z){let m=-99;for(const p of DMAIR.paved)m=Math.max(m,Math.min(x-p[0],p[1]-x,z-p[2],p[3]-z));return m;}
/* Festamar and the walk up to its gate: dead level, at the height it's built at. The lean of the land had got under it, half a metre deep by the turnstiles */
function dmFestLevel(x,z,h){const S=DMSITES.festamar,X=Math.abs(x-S.x),dz=Math.max(Math.abs(z-S.z)-S.hd,0),a=Math.hypot(Math.max(X-S.hw,0),dz),b=z<S.z?Math.hypot(Math.max(x>S.x?X-82:X-26,0),Math.max(-8545-z,0)):99,d=Math.min(a,b);return d>=48?h:lerp(S.y,h,smooth(0,48,d));}
let DMBARE=false;     /* true while roads work out their heights: the spurs they tunnel through aren't there yet */
function dmRaw(x,z){
  {const q=dmRosa(x,z);if(q>-40){DMI.sd=q;DMI.cl=1;return dmRosaY(x,z,q);}}
  const f=dmFumo(x,z);if(f>-400){const u=clamp(f/DMFUMO.r,0,1),sl=DMFUMO.h*(Math.pow(u,1.55)*1.13)+(ridges(x/900,z/900)-.45)*70*smooth(0,.25,u)*smooth(1,.7,u);DMI.sd=f;DMI.cl=1;const r=Math.hypot(x-DMFUMO.x,z-DMFUMO.z);return f<0?Math.max(-16,f*.2-.5):r<120?Math.min(sl,DMFUMO.h-55+r*.5):sl;}
  const sd=dmShore(x,z),c=DMI.cl;if(sd<0){const d=-sd,h=Math.max(-16,lerp(-.034*d-.0001*d*d,-1.5-.16*d,smooth(.2,.8,c)));
    return x>37940&&x<39160&&z>-7445&&z<-7100||x>41540&&x<41860&&z>-5055&&z<-4880?Math.min(h,-3.2):h;}      /* dredged, off the quays */
  /* the broad shape of it */
  let W=0,H=0,K=0;for(let i=0;i<DMH.length;i++){const p=DMH[i],dx=x-p.x,dz=z-p.z,q=dx*dx+dz*dz+52000,w=1/(q*q);W+=w;H+=w*p.h;K+=w*p.k;}H/=W;K/=W;
  H+=K*(gnoise(x/780+2,z/780)*46+gnoise(x/300,z/300+7)*17+gnoise(x/105,z/105)*3.4);
  for(const k of DMKN){const d=Math.hypot(x-k.x,z-k.z)*(1+.12*gnoise(x/190,z/190));if(d<k.r)H+=k.h*smooth(k.r,k.f,d);}
  /* the mountains */
  const m=smooth(-16100,-19300,z+gnoise(x/1500,z/1500)*500);if(m>0){const wx=x+gnoise(x/1700,z/1700)*300,wz=z+gnoise(x/1700+40,z/1700)*300,R=ridges(wx/2700+3.1,wz/2700+1.7);H=lerp(H,360+680*R+(ridges(x/420,z/420+5)-.45)*50,m);}
  H=Math.max(H,2.2);
  /* down to the sea: up a face of rock, or over a beach */
  /* a sea cliff not quite half the height of the land behind it, then a steep hillside: room between the two for a road */
  const e=24+Math.max(0,H-150)*.35,wob=1+.16*gnoise(x/95,z/95);let cl=H;if(sd<e)cl=H*.42*(1-Math.pow(1-sd/e,2.6))*wob;else if(sd<e+240){const u=(sd-e)/240;cl=H*(.42*lerp(wob,1,smooth(0,.3,u))+.58*(1-Math.pow(1-u,1.9)));}
  const be=Math.min(H,.35+.036*sd+.00002*sd*sd),b=lerp(be,H,smooth(45,400,sd));H=lerp(b,cl,smooth(.15,.75,c));
  for(const k in DMSITES){const s=DMSITES[k];if(!s.b)continue;const dx=Math.abs(x-s.x)-s.hw,dz=Math.abs(z-s.z)-s.hd;if(dx<s.b&&dz<s.b){const d=dx>0&&dz>0?Math.hypot(dx,dz):Math.max(dx,dz,0);if(d<s.b&&sd>0)H=lerp(H,s.y,smooth(s.b,0,d));}}
  if(!DMBARE){/* the lean of the hillside stops short of Casa Celeste's shelf, which was tipped up by it: two metres of air under the house */const wh=DMSITES.whitehouse,wd=Math.max(Math.abs(x-wh.x)-wh.hw-6,Math.abs(z-wh.z)-wh.hd);H+=dmLeant(x,z)*smooth(0,30,sd)*(wd<40?smooth(0,40,wd):1);for(const g of DMSPUR){if(Math.abs(x-g.a[0])>900||Math.abs(z-g.a[1])>1900)continue;const q=segDist(x+gnoise(z/170,x/300)*38,z+gnoise(x/170,z/300+5)*38,g.a,g.b),w=g.w*(1+.35*gnoise(x/90,z/90));if(q.d<w)H+=g.h*smooth(w,w*(g.h<0?.05:.2),q.d)*(.85+.3*vnoise(x/40,z/40))*(g.h>0?smooth(0,.75,q.t):g.b[1]>-7000?smooth(0,.55,q.t):smooth(0,.4,q.t)*smooth(1,.6,q.t));}H=Math.max(H,Math.min(.3+.03*sd,1.5));}
  return landLean&&z<-15000?H+landLean(x,z):H;}

/* ---- what's cut into it: every stretch of road, by 60 m cell (as nvCut and nvHeld do in norvale.js, without the snow) ---- */
const DMG=new Map(),dmKey=(a,b)=>(a-400)*4096+b+1200;
function dmCut(a,b,half,tun,br){const s={ax:a.x,az:a.z,ay:a.y,dx:b.x-a.x,dz:b.z-a.z,dy:b.y-a.y,half,tun:!!tun,br:!!br};s.l2=s.dx*s.dx+s.dz*s.dz||1;const pad=half+58;
  for(let i=Math.floor((Math.min(a.x,b.x)-pad)/60);i<=Math.floor((Math.max(a.x,b.x)+pad)/60);i++)for(let j=Math.floor((Math.min(a.z,b.z)-pad)/60);j<=Math.floor((Math.max(a.z,b.z)+pad)/60);j++){const k=dmKey(i,j);let l=DMG.get(k);if(!l)DMG.set(k,l=[]);l.push(s);}}
const DM_UP=1.7,DM_DN=1.15;
function dmHeld(x,z,h,m){const l=DMG.get(dmKey(Math.floor(x/60),Math.floor(z/60)));if(!l)return h;let hi=1e9,lo=-1e9,cap=1e9,near=1e9,ny=0;
  for(let i=0;i<l.length;i++){const s=l[i];let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,d2=ex*ex+ez*ez,R=s.half+58;if(d2>R*R)continue;const e=Math.sqrt(d2)-s.half,y=s.ay+t*s.dy-.24;
    if(s.br){if(e<1.2&&y+.14<cap)cap=y+.14;continue;}
    if(s.tun){if(e<3)lo=Math.max(lo,y+8.6);continue;}
    if(e<near){near=e;ny=y;}const u=e<m?y:y+DM_UP*(e-2);if(u<hi)hi=u;const b=y-DM_DN*Math.max(0,e-1.6);if(b>lo&&e<50)lo=b;if(e<m&&y<cap)cap=y;}
  h=Math.min(Math.max(lo,Math.min(h,hi)),cap);if(m>5&&near<m+1)h-=(m<20?.8:1.3)*smooth(m+1,m-5,near);
  else if(m<5&&near<3)h=lerp(ny+.2,h,smooth(1.6,3,near));
  return h;}
function dmEdge(x,z){const l=DMG.get(dmKey(Math.floor(x/60),Math.floor(z/60)));let m=60;if(l)for(let i=0;i<l.length;i++){const s=l[i];if(s.tun)continue;let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,e=Math.sqrt(ex*ex+ez*ez)-s.half;if(e<m)m=e;}return m;}
/* jetties you can walk out on: [x0,x1,z0,z1,height] */
/* x0,x1,z0,z1, how high, and how long the ramp up to the quay is */
const DMPIERS=[[38897,38903,-7441,-7320,1.5,15],[38872,38928,-7322,-7317,1.5],[38197,38202,-7441,-7352,1.5,15],[39143,39160,-7441,-7230,2.6,8],[41605,41609,-5051,-4995,1.3]];
function dmGround(x,z,m){if(z>1600&&Math.abs(x-DMROSA.x)<200){const p=DMROSA.pier;if((m||2)<=2){if(x>p[0]&&x<p[1]&&z>p[2]&&z<p[3])return p[4];}else if(dmRosa(x,z)>-24)return -15;}if((m||2)<=2&&z>-7442&&z<-4900)for(const p of DMPIERS)if(x>p[0]&&x<p[1]&&z>p[2]&&z<p[3])return p[5]?Math.max(p[4],3.44-(3.44-p[4])*clamp((z-p[2]-.6)/p[5],0,1)):p[4];let h=dmRaw(x,z);if(x>43280&&x<43920&&z>-8600&&z<-8050)h=dmFestLevel(x,z,h);if(x>37980&&x<39050&&z>-10550&&z<-10130){h=dmAirLevel(x,z,h);if((m||2)>2&&dmAirPaved(x,z)>Math.min(9,m*.8))h-=1;}/* under the two houses by the castle, where the land's own coarse mesh came up through the floor */if((m||2)>2&&x>35415&&x<35441&&z>-12511&&z<-12497&&(Math.abs(x-35434.6)<5.6||Math.abs(x-35422)<5.6))h=Math.min(h,259);const join=x<DMB.x0+1500?smooth(0,1500,x-DMB.x0):1;if(join<1)h=lerp(NVON&&z<NV_Z?nvRaw(x,z):natH(x,z),h,join);if(roadFlatten===null)return h;
  for(const p of padsAt(x,z)){const dx=x-p.x,dz=z-p.z,d2=dx*dx+dz*dz;if(d2>(p.r+45)*(p.r+45))continue;const e=Math.max(0,Math.sqrt(d2)-p.r);h=clamp(h,p.h-e*1.1,p.h+e*1.3);}
  h=dmHeld(x,z,h,m||2);if(m>2&&x>36142&&x<36152&&z>-4412&&z<-4388)return h-3;/* the pool at Villa Ginestra */if(m>2)for(const k of DMPAVED){const s=DMSITES[k];if(Math.abs(x-s.x)<s.hw-(k==='castle'?14:1)&&Math.abs(z-s.z)<s.hd-(k==='castle'?14:1))return h-.5;}return h;}
const DMPAVED=['harbour','piazza','cala','castle'];      /* paved over: the ground as drawn keeps well below */

/* ---- places ---- */
const DMPLACES=[['Portamare','town',38.46,7.84,.47],['Castelvento','village',35.4,12.4,.28],['Cala Serena','village',41.69,5.25,.3],['Rocca Bianca','village',41,14.22,.25],['Vignola','village',37.4,15.4,.27],['Oliveto','village',33.02,13.2,.26]];

/* ---- roads ---- */
const DMROADS=[],DMPORTALS=[],DMRND=[],DMJ={};
/* name, class, line in km, speed limit. In the order they're laid: each one meets those before it */
const DM_S1=[[31.0945,13.9095],[31.6,13.96],[32.4,14.03],[33.3,14.04],[34.2,13.9],[35.1,13.5],[35.9,13],[36.6,12.35],[37.2,11.55],[37.75,10.78],[38.05,10.38],[38.182,10.225]];
const DM_R1=[38.2,10.2],DM_R2=[43.6,8.83];      /* roundabouts: above Portamare, and at the gates of Festamar */
const DMLINES=[
  ['D2','a',[[30.983,10.891],[31.25,10.99],[31.55,10.82],[31.7,10.3],[31.72,9.7],[31.95,9.1],[32.05,8.5],[31.88,8],[31.75,7.45],[31.95,6.98],[32.35,6.8,36],[32.75,6.62,36],[33.15,6.3,36],[33.5,6.05,36],[33.85,5.8,36],[34.15,5.45,36],[34.6,5.2,36],[34.95,5,36],[35.15,4.72,36],[35.42,4.62],[35.75,4.85],[36.08,4.78],[36.35,4.95,36],[36.62,5.25,36],[36.8,5.75,36],[36.9,6.2,36],[37.03,6.6,36],[37.3,7.08],[37.65,7.42],[37.85,7.57],[38.1,7.6],[38.6,7.62],[39.1,7.6],[39.42,7.5],[39.65,7.28],[39.8,6.95,36],[40.12,6.45,36],[40.45,5.98,36],[40.72,5.6,36],[40.95,5.36],[41.18,5.45],[41.45,5.5],[41.8,5.52],[42.08,5.28],[42.32,5.3,36],[42.48,5.75,36],[42.55,6.3,36],[42.52,6.8,36],[42.5,7.2],[42.68,7.58],[43,7.95],[43.19,8.4],[43.33,8.7],[43.576,8.825]],90],
  ['D4','b',[[38.56,7.617],[38.56,7.87],[38.545,8.11],[38.47,8.6],[38.33,9.3],[38.22,9.9],[38.203,10.176]],70],
  ['D1','a',[[38.224,10.2],[38.7,10.13],[39.3,10.09],[39.9,10.29],[40.5,10.3],[41.1,10],[41.8,9.7],[42.5,9.45],[43.1,9.12],[43.583,8.847]],90],
  ['D4','b',[[38.19,10.222],[38.1,10.7],[38.25,11.3],[38.2,12],[37.95,12.7],[38,13.4],[37.85,14.1],[37.6,14.7],[37.42,15.15],[37.4,15.4]],90],
  ['D3','b',[null,[33.22,13.7],[33.08,13.42],[33.02,13.15],[33.15,12.85],[33.5,12.62],[33.95,12.45],[34.22,12.17],[34.5,11.93],[34.9,11.8],[35.24,11.79],[35.33,11.845],[35.27,11.91],[34.95,11.93],[34.7,12.02],[34.63,12.09],[34.7,12.15],[34.92,12.1],[35.14,12.05],[35.22,12.105],[35.16,12.17],[34.95,12.225],[34.82,12.3],[34.79,12.385],[34.86,12.43],[35.0,12.4],[35.12,12.35],[35.23,12.29],[35.38,12.236],[35.52,12.29],[35.575,12.42],[35.585,12.6],[35.585,12.86],[35.66,12.94],[35.735,12.86],[35.76,12.6],[35.8,12.25],[35.82,11.98],[35.9,11.9],[35.97,11.98],[35.99,12.3],[36.05,12.53],[36.2,12.72],[36.38,12.98],[36.55,13.5],[36.85,14.15],[37.1,14.8],[37.27,15.2],[37.4,15.4]],90],
  ['D3','b',[[37.4,15.4],[37.7,15.62],[38.2,15.77],[38.8,15.7],[39.3,15.45],[39.7,15.42],[40.05,15.3],[40.24,15.18],[40.22,15.08],[40,15.02],[39.96,14.92],[40.12,14.84],[40.4,14.68],[40.75,14.4],[41,14.2],[41.15,14.05],[41.25,13.82],[41.3,13.58],[41.6,13.42],[41.93,13.44],[42.02,13.36],[41.88,13.24],[41.7,13.08],[41.74,12.95],[42.05,12.88],[42.35,12.55],[42.35,12.15],[42.58,11.75],[42.93,11.5],[43,11.1],[42.92,10.6],[43.18,10.1],[43.58,9.7],[43.72,9.2],[43.61,8.855]],90],
  ['Festamar Drive','b',[[43.6,8.806],[43.6,8.7],[43.6,8.575]],30],
  ['Lighthouse Lane','lane',[[35.95,4.83],[35.97,4.65],[35.98,4.5],[36.02,4.2],[36,3.8],[36,3.45],[36.045,3.1],[36.047,3.046]],50],
  /* the way down through Cala Serena to the quay */
  ['Via Serena','paved',[[41.16,5.445],[41.3,5.4],[41.52,5.375],[41.78,5.4],[41.93,5.37],[41.975,5.305],[41.9,5.255],[41.72,5.24],[41.52,5.235],[41.43,5.2],[41.42,5.14],[41.5,5.1],[41.62,5.086],[41.74,5.084],[41.82,5.082]],30],
  ['Kart Lane','lane',[[39.72,10.22],[39.75,10.36],[39.784,10.5135]],30],['Olive Lane','lane',[[33.52,12.61],[33.6,12.46],[33.655,12.37]],30],['Winery Lane','lane',[[37.52,14.88],[37.66,14.92],[37.81,14.975]],30],['White Lane','lane',[[41.2,13.955],[41.29,13.985],[41.37,13.995]],30],['Villa Lane','lane',[[35.992,4.42],[36.03,4.408],[36.065,4.401],[36.1,4.4]],30],
  /* Portamare: a loose grid up the hill, and the old quarter's paved streets round the piazza */
  ['Via Roma','street',[[37.98,7.877],[38.1,7.868],[38.56,7.87],[38.99,7.885]],30],['Via dei Pini','street',[[38.02,7.996],[38.25,7.975],[38.555,7.985],[38.94,7.99]],30],['Via del Colle','street',[[38.12,8.118],[38.5,8.11],[38.85,8.1]],30],
  ['Via Garibaldi','street',[[38.08,7.596],[38.1,7.868],[38.13,7.985],[38.16,8.115]],30],['Via Marina','street',[[38.9,7.606],[38.88,7.88],[38.85,7.988],[38.8,8.102]],30],
  ['Via dell\'Orologio','paved',[[38.24,7.604],[38.25,7.765],[38.26,7.87]],30],['Via dei Pescatori','paved',[[38.72,7.614],[38.715,7.768],[38.71,7.874]],30],['Via della Piazza','paved',[[38.092,7.765],[38.25,7.765],[38.41,7.762],[38.56,7.765],[38.715,7.768],[38.888,7.772]],30],['Via San Marco','paved',[[38.41,7.762],[38.405,7.868],[38.4,7.978]],30],
  /* Castelvento, inside the walls */
  ['Porta Ovest','paved',[[35.25,12.28],[35.28,12.303],[35.31,12.33]],20],['Via della Rocca','paved',[[35.31,12.33],[35.33,12.42],[35.36,12.495],[35.43,12.515],[35.49,12.48],[35.505,12.4],[35.48,12.335],[35.4,12.312],[35.31,12.33]],20],['Porta Est','paved',[[35.505,12.42],[35.574,12.42]],20],
  /* Rocca Bianca */
  ['Via Bianca','paved',[[40.86,14.312],[40.9,14.37],[41,14.38],[41.1,14.33],[41.13,14.22],[41.12,14.085]],30],['Via del Cielo','paved',[[41,14.2],[41.04,14.29],[41.03,14.377]],30],
  /* Vignola */
  ['Via del Vino','paved',[[37.415,15.18],[37.27,15.3],[37.24,15.42],[37.3,15.53],[37.45,15.55],[37.58,15.54]],30],['Via Nuova','paved',[[37.4,15.4],[37.33,15.47],[37.3,15.53]],30],
  /* Oliveto */
  ['Via degli Ulivi','paved',[[33.035,13.3],[33.16,13.27],[33.21,13.15],[33.13,13],[33.06,12.985]],30],['Via Vecchia','paved',[[33.02,13.15],[32.9,13.17],[32.83,13.27],[32.9,13.38],[33.06,13.38]],30]];
/* a line in km with a third number in places: how many metres in from the edge of the sea it should run there. The coast road follows every
   headland and cove that way, eased out into bends you can ride */
function dmHug(L){const A=[];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],[ax,az]=WP(a),[bx,bz]=WP(b),n=Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)/30));for(let k=0;k<n;k++){const t=k/n;A.push({x:lerp(ax,bx,t),z:lerp(az,bz,t),w:lerp(a[2]?1:0,b[2]?1:0,t),t:a[2]||b[2]||0});}}const e=WP(L[L.length-1]);A.push({x:e[0],z:e[1],w:0});
  const n=A.length;for(let it=0;it<26;it++){for(let i=2;i<n-2;i++){const p=A[i];if(!p.w)continue;const d=dmShore(p.x,p.z),gx=(dmShore(p.x+8,p.z)-d)/8,gz=(dmShore(p.x,p.z+8)-d)/8,l=Math.hypot(gx,gz)||1,m=clamp((p.t-d)*.4,-14,14)*p.w;p.x+=gx/l*m;p.z+=gz/l*m;}
    for(let k=0;k<2;k++){const X=A.map(p=>p.x),Z=A.map(p=>p.z);for(let i=2;i<n-2;i++){const w=.55*Math.min(1,Math.max(A[i-1].w,A[i].w,A[i+1].w)*3);A[i].x+=((X[i-1]+X[i+1])/2-X[i])*w;A[i].z+=((Z[i-1]+Z[i+1])/2-Z[i])*w;}}}
  return A.filter((p,i)=>i<2||i>n-3||i%2===0).map(p=>[p.x/KM,-p.z/KM]);}
function dmCurve(L,step){if(L.some(p=>p[2]))L=dmHug(L);L=L.map(WP);if(L.length<3){const[a,b]=L,n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step),o=[];for(let k=0;k<=n;k++)o.push({x:lerp(a[0],b[0],k/n),z:lerp(a[1],b[1],k/n)});return o;}
  const cv=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');cv.arcLengthDivisions=L.length*24;return cv.getSpacedPoints(Math.ceil(cv.getLength()/step)).map(v=>({x:v.x,z:v.z}));}
/* the height of whatever finished road is nearest, but not straight through a bridge deck to the road below it */
function dmMake(name,cls,pts,o){const rc=RC[cls],r=Object.assign({name,cls,pts,nv:true,land:'dalmalio',half:rc.half,pri:rc.pri},o);remeasure(r);return r;}
const dmAdd=r=>{markDone(r);ROADS.push(r);DMROADS.push(r);return r;};
/* bends, hairpins and limits */
function dmBends(r,lim){const step=r.len/(r.n-1),st=r.cls==='street'||r.cls==='paved';
  r.pts.forEach((p,i)=>{const a=r.pts[Math.max(0,i-3)],b=r.pts[Math.min(r.n-1,i+3)],q=clamp(a.tx*b.tx+a.tz*b.tz,-1,1);p.k=Math.acos(q)/Math.max(1,b.s-a.s);p.cv=Math.sign(a.tx*b.tz-a.tz*b.tx);p.ped=p.br=p.hp=false;});
  for(let i=0;i<r.n;i++){if(r.pts[i].k<.022)continue;let j=i,a=0;while(j<r.n-1&&r.pts[j].k>.016){a+=r.pts[j].k*step;j++;}if(a>1.9&&!st)for(let q=i;q<=j;q++)r.pts[q].hp=true;i=j;}
  const slow=r.pts.map(p=>p.hp||p.k>.012);
  r.pts.forEach((p,i)=>{const pl=PLACES.find(q=>q.land==='dalmalio'&&Math.hypot(p.x-q.x,p.z-q.z)<q.R);let bend=false;for(let q=Math.max(0,i-8);q<=Math.min(r.n-1,i+8);q++)if(slow[q]){bend=true;break;}p.lim=st?lim:pl&&lim>50?50:bend?Math.min(lim,50):lim;});}
/* heights a road has to have somewhere: outside the gates of Castelvento, on the shoulder at Rocca Bianca */
const DMPINS=[[35.23,12.29,257,'D3'],[35.38,12.236,257.5,'D3'],[35.31,12.33,258.5,'Porta Ovest'],[35.575,12.42,257,'D3'],[41,14.2,418,'D3'],[36.2,12.72,113.4,'D3'],[38.4,7.63,3.9,'D2'],[38.95,7.608,3.9,'D2'],[38,7.59,3.9,'D2'],[35.42,12.51,260,'Via della Rocca'],[35.33,12.42,260,'Via della Rocca']];
function dmHeights(r,g,L,fix){const pins=(fix||[]).slice(),st=r.cls==='street'||r.cls==='paved';DMBARE=true;for(const p of r.pts)p.t=dmNat(p.x,p.z)+dmLeant(p.x,p.z);DMBARE=false;
  r.pts.forEach((p,i)=>{if(fix&&i<4)return;const e=i===0||i===r.n-1,m=heightOnDone(p.x,p.z,e?25:9);if(m&&(e||m.r.cls!=='motorway'&&m.d<m.r.half+(st?3:.6)))pins.push({i,y:m.y});});
  for(const[e,n,y,nm]of DMPINS){if(nm!==r.name)continue;const[x,z]=dmP(e,n);let b=0,bd=900;r.pts.forEach((p,i)=>{const d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=i;}});if(bd<900)pins.push({i:b,y});}
  const h=nvProfile(r.pts,r.pts.map(p=>p.hp?.055:g),L,pins,r.len/(r.n-1));
  /* exactly level with the road it meets for as long as it's on it, and eased out of that over the next 45 m */
  for(const e of[0,1]){let i=e?r.n-1:0,d=0,at=null;const st_=e?-1:1;for(let k=0;k<6;k++){const j=i+st_*k,p=r.pts[j];if(!p)break;const m=heightOnDone(p.x,p.z,9);if(!m||!m.r.land||m.r.cls==='motorway'||m.d>m.r.half+1.2)break;d=m.y-h[j];h[j]=m.y;at=j;}if(at!==null)for(let j=at+st_;j>=0&&j<r.n;j+=st_){const u=Math.abs(r.pts[j].s-r.pts[at].s);if(u>45)break;h[j]+=d*smooth(45,0,u);}}r.pts.forEach((p,i)=>p.y=h[i]);dmLean(r);}
const dmNat=(x,z)=>{const h=dmRaw(x,z);return x<DMB.x0+1500?lerp(natH(x,z),h,smooth(0,1500,x-DMB.x0)):h;};
const dmRing=(name,c,R,y)=>{const pts=[];for(let k=0;k<=40;k++){const a=k/40*Math.PI*2;pts.push({x:c[0]+Math.cos(a)*R,z:c[1]+Math.sin(a)*R,y,lim:30,ped:false,br:false,t:y,k:0});}const r=dmAdd(dmMake(name,'roundabout',pts,{closed:true}));DMRND.push({x:c[0],z:c[1],y,R});addPad(c[0],c[1],31,y-.26);return r;};      /* and level ground in the middle of it */
/* a stretch of road r from sample a to b, as a road of its own */
const dmPart=(r,a,b,o)=>{const q=Object.assign({},r,{pts:r.pts.slice(a,b+1).map(p=>({...p}))},o);remeasure(q);return q;};
function dalmalioRoads(){
  RC.paved={half:2.8,lim:30,pri:3,win:60,grade:.12};
  for(const[name,type,e,n,R]of DMPLACES){const[x,z]=WP([e,n]);PLACES.push({name,type,at:[e,n],r:R,land:'dalmalio',x,z,R:R*KM,base:dmRaw(x,z)});}
  const m1=MW.find(r=>r.pts[r.n-1].x>30900),e1=m1.pts[m1.n-1],e0=m1.pts[m1.n-2],sl=(e1.y-e0.y)/(e1.s-e0.s);
  /* D1: straight on from the end of the A8, a motorway as far as the roundabout above Portamare. Its last 160 m narrow down */
  {const r=dmMake('D1','motorway',dmCurve([[e1.x/KM,-e1.z/KM],...DM_S1.slice(1)],STEP));dmBends(r,130);r.pts.forEach((p,i)=>{p.lim=i<40?110:i>r.n-70?80:130;});
    dmHeights(r,.045,620,[0,1,2,3].map(i=>({i,y:e1.y+sl*STEP*i})));const m=22;
    const main=dmAdd(dmPart(r,0,r.n-1-m)),t=dmPart(r,r.n-1-m,r.n-1,{cls:'a',half:RC.a.half,pri:RC.a.pri});t.taper=[RC.motorway.half,RC.a.half];t.wide=RC.motorway.half;MW.push(main);
    const R1=dmRing('Portamare roundabout',WP(DM_R1),24,t.pts[t.n-1].y);DMJ.top=R1;dmAdd(t);DMJ.s1=main;
    /* the junction for Oliveto and Castelvento: two roundabouts, a bridge and four slip roads, as on the A8 */
    const[jx,jz]=WP([33.3,14.04]);let k=0,bd=1e12;main.pts.forEach((p,i)=>{const d=(p.x-jx)**2+(p.z-jz)**2;if(d<bd){bd=d;k=i;}});const J=main.pts[k],top=J.y+7.6,at=(s,l)=>{const p=roadAlong(main,s);return{x:p.x+p.tz*l,z:p.z-p.tx*l,y:p.y};},C={};
    for(const s of[1,-1]){const c=at(J.s,s*50);C[s]=[c.x,c.z];dmRing('D1 Oliveto roundabout',C[s],24,top);}
    const br=[at(J.s,-26),at(J.s,26)],n=8;dmAdd(dmMake('Oliveto bridge','bridge',Array.from({length:n+1},(_,i)=>({x:lerp(br[0].x,br[1].x,i/n),z:lerp(br[0].z,br[1].z,i/n),y:top,lim:50,ped:false,br:i>1&&i<n-1,k:0}))));
    /* s: which side (1 is the left going out from the border); slips leave before the bridge and join after it */
    for(const s of[1,-1])for(const e of[0,1]){const pts=[],N=54,dir=(e?1:-1)*s;for(let i=0;i<=N;i++){const u=i/N,d=lerp(430,24,u),l=lerp(9,50,smooth(.30,.97,u)),q=at(J.s+dir*d,s*l);pts.push({x:q.x,z:q.z,y:lerp(q.y,top,smooth(.46,.985,u)),lim:60,ped:false,br:false,k:0});}
      if(e)pts.reverse();
      const r=dmMake('D1 Oliveto '+(e?'entry':'exit'),'slip',e?pts.reverse().reverse():pts,{mwEnd:e?1:0});dmAdd(r);}
    DMJ.jn=J;DMJ.C=C;const f=C[-1];DMLINES.find(l=>l[0]==='D3'&&!l[2][0])[2][0]=[f[0]/KM,-(f[1]+24)/KM];}
  const R2=()=>{const c=WP(DM_R2);DMJ.park=dmRing('Festamar roundabout',c,24,10.6);};
  R2();
  {const y=9.1,r=dmAdd(dmMake('Festamar car park','pad',[-104,-52,0,52,104].map(d=>({x:DMSITES.festamar.x+d,z:-8558,y,lim:15,ped:false,br:false,k:0}))));DMJ.car=r;}
  for(const[name,cls,line,lim]of DMLINES){const st=cls==='street'||cls==='paved'||cls==='lane',step=st?6:NVSTEP,r=dmMake(name,cls,dmCurve(line,step));if(cls==='paved')r.noTraffic=true;dmBends(r,lim);
    dmHeights(r,cls==='a'?.065:cls==='b'?.08:cls==='street'?.09:.12,st?120:cls==='a'?210:170);if(name==='White Lane'){/* up to the drive of Casa Celeste, level with it */const d=412.03-r.pts[r.n-1].y;for(const p of r.pts)p.y+=d*smooth(80,0,r.len-p.s);}dmAdd(r);}
  /* a side street begins at the kerb of the road it joins, not in the middle of it */
  for(const r of DMROADS){if(r.cls!=='paved'&&r.cls!=='lane')continue;for(const e of[0,1]){const q=r.pts[e?r.n-1:0];let H=null;for(const o of DMROADS)if(o!==r&&['a','b','street'].includes(o.cls)){let bi=-1,bd=o.half;for(let i=1;i<o.n;i++){const a=o.pts[i-1],b=o.pts[i];if(Math.abs(a.x-q.x)>16||Math.abs(a.z-q.z)>16)continue;const e=segDist(q.x,q.z,[a.x,a.z],[b.x,b.z]).d;if(e<bd){bd=e;bi=i;}}if(bi>=0&&(!H||bd<H.bd))H={o,bi,bd};}if(!H)continue;const lim=H.o.half-.5,d=p=>{let m=1e9;for(let i=Math.max(1,H.bi-6);i<Math.min(H.o.n,H.bi+7);i++){const a=H.o.pts[i-1],b=H.o.pts[i];m=Math.min(m,segDist(p.x,p.z,[a.x,a.z],[b.x,b.z]).d);}return m;};let k=0;const at=i=>r.pts[e?r.pts.length-1-i:i];while(k<5&&d(at(k+1))<lim)k++;const a=at(k),b=at(k+1),da=d(a),db=d(b);if(db<=lim)continue;const t=clamp((lim-da)/(db-da),0,1),n={...a,x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),y:lerp(a.y,b.y,t)};
      if(e)r.pts.splice(r.pts.length-1-k,k+1,n);else r.pts.splice(0,k+1,n);remeasure(r);}}
  /* through a spur: the stretch with 9 m or more of rock over it is a tunnel, a road of its own */
  for(const r of DMROADS.slice()){if(r.name!=='D2'&&r.name!=='D3')continue;let rr_=r;for(;;){const deep=rr_.pts.map(p=>dmRaw(p.x,p.z)-p.y>9);let i=deep.indexOf(true),j=i;const from=rr_.dmFrom||0;i=deep.indexOf(true,from);if(i<0)break;j=i;while(j<rr_.n-1&&deep[j+1])j++;
      if((j-i)*NVSTEP<45||i<8||j>rr_.n-9){rr_.dmFrom=j+1;continue;}
      const L=[dmPart(rr_,0,i),dmPart(rr_,i,j,{tunnel:true,name:rr_.name+' Galleria'}),dmPart(rr_,j,rr_.n-1,{dmFrom:0})];L[1].pts.forEach(p=>p.lim=Math.min(p.lim,70));ROADS.splice(ROADS.indexOf(rr_),1,...L);DMROADS.splice(DMROADS.indexOf(rr_),1,...L);rr_=L[2];}}
  /* over a gully on stone arches */
  for(const r of DMROADS){if(r.tunnel||!['a','b','motorway'].includes(r.cls))continue;let i=0;const up=p=>p.y-dmRaw(p.x,p.z);while(i<r.n){if(up(r.pts[i])<8){i++;continue;}let a=i,b=i;while(b<r.n-1&&up(r.pts[b+1])>=4.5)b++;while(a>0&&up(r.pts[a-1])>=4.5)a--;if(b-a>=5&&!r.pts.slice(a,b+1).some(p=>p.hp))for(let k=a;k<=b;k++)r.pts[k].br=true;i=b+1;}}
  /* D3 goes over the D1 on a bridge */
  {const s=DMJ.s1;for(const r of DMROADS)if(r.name==='D3')for(let i=0;i<r.n;i++){const p=r.pts[i],q=Math.abs(p.x-36200)<250&&Math.abs(p.z+12720)<250&&nearestOn(s,p.x,p.z);if(q&&q.d<19)p.br=true;}}
  for(const r of DMROADS)for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];dmCut(a,b,r.taper?lerp(r.taper[0],r.taper[1],a.s/r.len):r.half,r.tunnel,a.br&&b.br);}
  /* the last bit of the A8 and Saltby Lane, beyond the fence */
  for(const r of[m1,ROADS.find(r=>r.name==='Saltby Lane'&&r.pts[r.n-1].x>30900)])if(r)for(let i=1;i<r.n;i++)if(r.pts[i].x>DMB.x0-70)dmCut(r.pts[i-1],r.pts[i],r.half,false,r.pts[i-1].br&&r.pts[i].br);
  for(const r of DMROADS)if(r.tunnel)for(const e of[0,1]){const p=r.pts[e?r.n-1:0],s=e?-1:1,q={x:p.x,z:p.z,y:p.y,tx:p.tx*s,tz:p.tz*s,hw:r.half+1.4,hh:6.4,road:r,dm:true};DMPORTALS.push(q);PORTALS.push(q);}
  soon({far:'dalmalio'},()=>landFar(LANDS.dalmalio));}
function roadAlong(r,s){let lo=1,hi=r.n-1;while(lo<hi){const m=(lo+hi)>>1;if(r.pts[m].s<s)lo=m+1;else hi=m;}const a=r.pts[lo-1],b=r.pts[lo],t=clamp((s-a.s)/((b.s-a.s)||1),0,1);return{x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t),tx:a.tx,tz:a.tz,i:lo};}

/* what people say to you there. No voices for these yet */
const DM_HELLOS=['Ciao! Beautiful day. It always is.','Slowly, slowly. The town will still be there.','You came by the coast road? Good. Nobody should come any other way.','My grandmother rode one of these. Faster than you, I think.','The bell tower is four minutes slow. So are we.','Eat something. You look like a parcel.','Too hot to work. Too hot not to complain about it.','The wine from Vignola is better. Do not tell Oliveto.','Monte Fumo is only smoking. It gave up everything else.','Up to Castelvento? Count the bends for me, I always lose track.','The fish was swimming this morning. I knew him.','From Aldmoor! Is it true about the drizzle?','Mind the washing.','If you see a yellow scooter, that is my son. Tell him lunch is ready.'];
/* ---- plots ---- */
const DMBLD=[],DMBG=new Map();      /* and the same by 40 m square, each in every square it could touch */
const dmBldAt=(x,z)=>DMBG.get(Math.floor(x/40)*4096+Math.floor(z/40))||NOPADS;
function dmBldPut(b){b.i=DMBLD.length;DMBLD.push(b);const R=Math.hypot(b.w,b.d)/2+13;for(let i=Math.floor((b.x-R)/40);i<=Math.floor((b.x+R)/40);i++)for(let j=Math.floor((b.z-R)/40);j<=Math.floor((b.z+R)/40);j++){const k=i*4096+j;let l=DMBG.get(k);if(!l)DMBG.set(k,l=[]);l.push(b);}}
const dmInside=(b,x,z,m)=>{const dx=x-b.x,dz=z-b.z,c=Math.cos(b.rot),s=Math.sin(b.rot);return Math.abs(dx*c-dz*s)<b.w/2+m&&Math.abs(dx*s+dz*c)<b.d/2+m;};
/* do two of them overlap, give or take? */
function dmClash(a,b,m){const dx=b.x-a.x,dz=b.z-a.z,R=(Math.hypot(a.w,a.d)+Math.hypot(b.w,b.d))/2;if(dx*dx+dz*dz>R*R)return false;for(const[p,q]of[[a,b],[b,a]]){const c=Math.cos(p.rot),s=Math.sin(p.rot),ex=Math.abs(dx*c-dz*s),ez=Math.abs(dx*s+dz*c),t=p.rot-q.rot,C=Math.abs(Math.cos(t)),S=Math.abs(Math.sin(t));if(ex>p.w/2+(q.w*C+q.d*S)/2-m||ez>p.d/2+(q.w*S+q.d*C)/2-m)return false;}return true;}
const dmSiteAt=(x,z,m)=>{for(const k in DMSITES){const s=DMSITES[k];if(Math.abs(x-s.x)<s.hw+m&&Math.abs(z-s.z)<s.hd+m)return k;}return null;};
/* what a town's made of. w,d: how wide and deep; f: floors; gap: how often there's a space between, and how wide; st: how it's painted (dmtown.js) */
const DMTOWN={
  Portamare:u=>u<.62?{w:[7,10.5],d:[10,12.5],f:[3,5],gp:.05,g:[2.5,4],st:0}:u<.95?{w:[7.5,11],d:[9,12],f:[2,4],gp:.22,g:[3,8],st:0}:{w:[10,14],d:[9,12],f:[2,3],gp:.9,g:[7,16],st:0,villa:1},
  Castelvento:()=>({w:[6,8.6],d:[7.4,9.4],f:[2,4],gp:.07,g:[1.6,3],st:1}),'Cala Serena':()=>({w:[5.8,8],d:[6.8,8.6],f:[2,4],gp:.16,g:[3,10],st:2}),
  'Rocca Bianca':u=>({w:[6,9.5],d:[6.8,9],f:[1,3],gp:.3,g:[2,8],st:3}),Vignola:u=>({w:[7,10.5],d:[8,10.5],f:[2,3],gp:u<.5?.12:.5,g:[3,9],st:4}),Oliveto:u=>({w:[7,10.5],d:[7.6,10],f:[1,3],gp:u<.5?.18:.6,g:[3,10],st:4})};
/* the arcaded palaces round the piazza at Portamare, the church among them, and other big things with a place of their own */
const DMBIG={};
function dmPlots(){
  const P_=n=>PLACES.find(p=>p.name===n&&p.land==='dalmalio');
  /* keep walk-in buildings off the piazza, the front and the castle while they look for a plot */
  const fake=[];for(let x=37960;x<39200;x+=70)fake.push({x,z:-7540,hw:62});fake.push({x:38400,z:-7674,hw:66},{x:35400,z:-12400,hw:95},{x:41700,z:-5078,hw:80});SHELL_REQ.push(...fake);
  for(const[n,e,k]of[['Portamare Depot',38.86,7.98],['Oliveto Depot',33.08,13.36],['Castelvento Depot',34.35,12.08],['Cala Serena Depot',41.5,5.52],['Rocca Bianca Depot',40.86,14.33],['Vignola Depot',37.5,15.48]])addDepot({type:'depot',name:n,at:[e,k]});
  const shop=(n,type,name)=>{const p=P_(n),s=shopSpot(p,'street');if(!s)return;addPad(s.x,s.z,SHW*.7,s.y);addShell(s.x,s.z,s.ox,s.oz,type,{name:n,type:'shop'},name,s.y);addCourt(s,type);};
  shop('Portamare','cafe','Caffè del Porto');shop('Portamare','garage','Officina Portamare');shop('Oliveto','cafe','Bar degli Ulivi');shop('Vignola','cafe','Bar della Vigna');shop('Rocca Bianca','cafe','Caffè Bianco');shop('Oliveto','garage','Officina Oliveto');
  addShell(41800,-5066,0,-1,'cafe',{name:'Cala Serena',type:'shop'},'Bar Serena',2.72);      /* on the quay, where there's room for it */
  for(const n of['Portamare','Oliveto','Vignola'])addFuel(P_(n),1);
  for(const f of fake)SHELL_REQ.splice(SHELL_REQ.indexOf(f),1);
  /* the front, the square and the little quay are paved: as good as road to ride on */
  for(let x=37980;x<39130;x+=80)YARDS.push({x,z:-7515,r:62});YARDS.push({x:38400,z:-7665,r:42},{x:35400,z:-12415,r:22});for(let x=41580;x<41840;x+=50)YARDS.push({x,z:-5066,r:16});
  /* the buildings, shoulder to shoulder along the streets. Every one is worked out here, so that everybody's town is the same */
  const add=b=>{dmBldPut(b);if(b.k==='arc')addRect(b.x-Math.sin(b.rot)*2,b.z-Math.cos(b.rot)*2,b.w/2,b.d/2-2,b.rot);else addRect(b.x,b.z,b.w/2,b.d/2,b.rot);addRoof(b.x,b.z,b.w/2,b.d/2,b.rot);plotTake(b.x,b.z,Math.max(b.w,b.d)/2+.5);return b;};
  {const S=DMSITES.piazza,y=S.y,z0=-7700,big=(x,z,w,d,rot,f,k)=>add({x,z,y:y+.05,w,d,rot,fl:f,h:4.6+(f-1)*3.3,town:'Portamare',st:0,seed:hash2(Math.round(x),Math.round(z)),fd:1.5,k});
    /* north: palace, church, palace. West and east: one long arcade each. Their fronts face the middle */
    DMBIG.n1=big(38372,z0-7,36,14,0,4,'arc');DMBIG.church=big(38402,z0-14,21,28,0,4,'church');DMBIG.n2=big(38430.5,z0-7,33,14,0,4,'arc');DMBIG.w=big(38347,-7671,56,14,Math.PI/2,4,'arc');DMBIG.e=big(38453,-7671,56,14,-Math.PI/2,4,'arc');}
  const c=DMSITES.castle;DMBIG.keep=add({x:c.x+6,z:c.z-4,y:c.y+.05,w:21,d:19,rot:.4,fl:5,h:21,town:'Castelvento',st:1,seed:.4,fd:3,k:'keep'});
  {const s=(n,k,e,no,w,d,h,rot)=>{const[x,z]=dmP(e,no);let y=1e9;for(const u of[-w/2,0,w/2])for(const v of[-d/2,0,d/2])y=Math.min(y,groundH(x+u,z+v));const q=roadAt(x,z);y=q&&Math.abs(q.y-y)<4?q.y:y+1;DMBIG[k]=add({x,z,y:y+.05,w,d,rot,fl:2,h,town:n,st:P_(n)?DMTOWN[n](0).st:0,seed:hash2(w,d),fd:6,k:'chapel'});};
    s('Vignola','vchapel',37.355,15.36,9,17,9,Math.PI/2);s('Oliveto','ochapel',33.0,13.235,8,14,8,Math.PI/2);s('Rocca Bianca','rchapel',40.975,14.243,9,14,7.5,.72);s('Cala Serena','cchapel',41.905,5.19,7,11,7,-1.2);}
  const rand=mulberry(60606),R=(a,b)=>a+(b-a)*rand();
  for(const T of DMPLACES.map(p=>P_(p[0])))for(const r of DMROADS){if(r.tunnel||['pad','lane','motorway','slip','bridge','roundabout'].includes(r.cls))continue;if((T.name==='Castelvento'||T.name==='Cala Serena')&&r.cls!=='paved'||r.name==='Porta Est'||r.name==='Porta Ovest')continue;if(!r.pts.some(p=>Math.hypot(p.x-T.x,p.z-T.z)<T.R*.97))continue;
    for(const side of[1,-1]){let s=2;while(s<r.len-2){const p=roadAlong(r,s),dc=Math.hypot(p.x-T.x,p.z-T.z),u=T.name==='Portamare'?Math.min(dc,Math.hypot(p.x-38400,p.z+7680))/T.R:dc/T.R;if(dc>T.R*.97){s+=12;continue;}
        const c=DMTOWN[T.name](u),w=R(...c.w),d=R(...c.d),n=Math.round(R(c.f[0]-.45,c.f[1]+.45)),fl=clamp(n,c.f[0],c.f[1]),sd=rand(),set=r.half+(r.cls==='street'?3.05:r.cls==='paved'?.25:T.type==='town'?3.05:2.2)+(c.villa?R(4,7):0),gap=rand()<c.gp?R(...c.g):0;let ok=false;
        for(let k=0;k<3&&!ok;k++){const q=roadAlong(r,s+w/2);if(s+w/2>r.len)break;const nx=-q.tz*side,nz=q.tx*side,b={x:q.x+nx*(set+d/2),z:q.z+nz*(set+d/2),w,d,rot:Math.atan2(-nx,-nz)};
          if(!q||r.pts[q.i].br||dmBldAt(b.x,b.z).some(o=>dmClash(o,b,.12))){s+=1.1;continue;}
          /* clear of every other road, and of everything that has a plot already */
          let bad=PADS_NEAR(b.x,b.z,Math.max(w,d)/2+1.5)||SHELL_REQ.some(h=>Math.hypot(h.x-b.x,h.z-b.z)<11+Math.hypot(w,d)/2),lo=1e9,hi=-1e9;const cs=Math.cos(b.rot),sn=Math.sin(b.rot);
          for(const a of[-.5,-.17,.17,.5])for(const e of[-.5,0,.5]){if(bad)break;const lx=a*w,lz=e*d,x=b.x+lx*cs+lz*sn,z=b.z-lx*sn+lz*cs,o=roadAt(x,z,q.y);if(o&&(o.r!==r&&o.d<o.r.half+(o.r.cls==='street'?3:.2)||o.d<o.r.half+.15)||dmSiteAt(x,z,1)&&T.name!=='Castelvento'){bad=true;break;}const g=groundH(x,z);lo=Math.min(lo,g);hi=Math.max(hi,g);}
          if(bad||lo<1.4||hi-lo>(T.type==='town'?6:10)||hi>q.y+7){s+=2.2;continue;}
          b.y=q.y+(r.cls==='street'?.2:.1);b.fl=fl;b.h=(fl>1||T.name!=='Rocca Bianca'?3.5:3.3)+(fl-1)*3.05;b.town=T.name;b.st=c.st;b.seed=sd;b.fd=Math.max(.6,b.y-lo+1.2);b.villa=c.villa||0;b.end=gap>0;b.rd=r.cls;add(b);ok=true;s+=w+gap+.02;
          /* in the steep villages there's another row up behind, looking out over the roofs */
          if((c.st===2||c.st===3)&&rand()<(c.st===2?.92:.4)){const e=set+d+R(3.6,7)+d/2,b2={...b,x:q.x+nx*e,z:q.z+nz*e,seed:rand(),end:true,rd:'back'};delete b2.i;let lo=1e9,hi=-1e9,fr=-1e9,bad=dmBldAt(b2.x,b2.z).some(o=>dmClash(o,b2,-1.2))||PADS_NEAR(b2.x,b2.z,7)||SHELL_REQ.some(h=>Math.hypot(h.x-b2.x,h.z-b2.z)<17)||!!dmSiteAt(b2.x,b2.z,6);for(const a of[-.5,0,.5])for(const v of[-.5,0,.5]){if(bad)break;const lx=a*w,lz=v*d,x=b2.x+lx*cs+lz*sn,z=b2.z-lx*sn+lz*cs,o=roadAt(x,z);if(o&&o.d<o.r.half+1.2){bad=true;break;}const g=groundH(x,z);lo=Math.min(lo,g);hi=Math.max(hi,g);if(v>0)fr=Math.max(fr,g);}
            if(!bad&&lo>2.5&&hi-lo<8){b2.y=Math.max(fr,hi-3.2)+.15;b2.fl=Math.max(1,fl-(rand()<.4?1:0));b2.h=3.4+(b2.fl-1)*3.05;b2.fd=Math.max(.6,b2.y-lo+1.2);add(b2);}}}
        if(!ok)s+=1.5;}}}
  kerbPull(DMBLD.filter(b=>!b.k));
  dmLifePlots();      /* homes, the hotel and the shops: js/dmlife.js */
}

/* ---- warmer light and a little haze, by how far over the border you are ---- */
{const was=applyTime,a=new THREE.Color(),b=new THREE.Color();applyTime=function(h,rain){const n=was(h,rain),k=FX.dm=smooth(DMB.x0-900,DMB.x0+1900,bodyX())*smooth(-24500,-21500,bodyZ());if(!k)return n;const day=1-n,dry=1-rain*.8;
  skyU.top.value.lerp(a.set(0x2c74c8),k*.55*day*dry);skyU.hor.value.lerp(a.setRGB(.86,.83,.74),k*.42*day*dry);scene.fog.color.copy(skyU.hor.value);
  scene.fog.far=lerp(scene.fog.far,lerp(11500,5200,n)*(1-rain*.6),k);scene.fog.near=lerp(scene.fog.near,lerp(380,120,n)*(1-rain*.7),k);
  sun.color.lerp(b.set(0xffe2b4),k*.5*day);sun.intensity*=1+.16*k*day*dry;hemi.groundColor.lerp(a.setRGB(.74,.62,.44),k*.6*day);skyU.sunC.value.copy(sun.color);return n;};}

/* set down somewhere here, on foot beside the bike, with whatever you were up to put away (as nvDrop does in alps.js) */
function dmDrop(x,z,yaw,y){MSG.later=null;if(P.job&&P.job.at==='hand')P.job.at=P.job.going?'bike':'bay';AB.bike=AB.foot=-1;P.v=P.rev=P.revHold=P.steer=P.lean=0;P.limiter=0;P.idx=-1;P.shake=P.crashT=0;P.fuel=Math.max(P.fuel,25);P.dmg=Math.min(P.dmg||0,88);P.pos.set(x,surfaceH(x,z,y),z);P.yaw=yaw;
  Object.assign(DRY,{x,z,yaw,nx:x,nz:z,nyaw:yaw,t:.7});P.foot=true;P.inside=null;FT.x=x+Math.cos(yaw)*1.4;FT.z=z-Math.sin(yaw)*1.4;FT.y=undefined;FT.stair=FT.lx=FT.lz=undefined;FT.yaw=yaw;FT.pitch=0;lookYaw=lookPitch=0;trafficFill=true;return true;}

/* ---- colours: baked grass, red earth, pale rock ---- */
function dmColour(x,z,h,sl,C){
  if(h<0){const k=smooth(0,-14,h);C.setRGB(lerp(.66,.30,k),lerp(.61,.38,k),lerp(.48,.38,k));return;}
  const n=vnoise(x/95,z/95),m=vnoise(x/310+4,z/310),q=vnoise(x/37+9,z/37);C.setRGB(.475,.415,.235);                     /* dry grass */
  _c1.setRGB(.33,.355,.19);C.lerp(_c1,smooth(.40,.75,m)*.85);                /* scrub */
  _c1.setRGB(.50,.32,.20);C.lerp(_c1,smooth(.58,.85,n)*.55);               /* red earth */
  _c1.setRGB(.58,.545,.455);C.lerp(_c1,Math.max(smooth(.38,.8,sl),smooth(.72,.9,q)*.35,smooth(420,760,h)*.8));   /* limestone */
  if(h<6&&DMI.sd<130){_c1.setRGB(.56,.49,.355);C.lerp(_c1,smooth(130,70,DMI.sd)*smooth(6,4,h)*smooth(.75,.4,DMI.cl));}
  if(z>1500&&Math.abs(x-DMROSA.x)<260){/* pale rock, a bit of green on the top */_c1.setRGB(.50,.47,.41);C.lerp(_c1,smooth(.25,.7,sl));_c1.setRGB(.36,.40,.20);C.lerp(_c1,.75*smooth(.5,.2,sl)*smooth(9,20,h));return;}
  if(Math.hypot(x-DMFUMO.x,z-DMFUMO.z)<1300){_c1.setRGB(.24,.21,.20);C.lerp(_c1,.55+.4*smooth(120,300,h));}}

addLand({k:'dalmalio',name:'Dalmalio',...DMB,flag:[0x2f6fb0,0xf4f1e6,0xc8643c],fl:'u',raw:dmRaw,ground:dmGround,sea:dmSea,colour:dmColour,top:1100,ownSigns:true,
  fw:-.3,farS:125,edge:dmEdge,
  /* the shore on the map, carried on round the outside of the sea; and the island */
  shore:DMC.filter(p=>p[0]>DMB.x0).map(p=>[p[0],p[1]]).concat([[DMB.x1+9000,DMB.z0],[DMB.x1+9000,16000]]),isles:[Array.from({length:24},(_,i)=>[DMFUMO.x+Math.cos(i/24*6.283)*DMFUMO.r,DMFUMO.z+Math.sin(i/24*6.283)*DMFUMO.r]),Array.from({length:16},(_,i)=>[DMROSA.x+Math.cos(i/16*6.283)*DMROSA.r,DMROSA.z+Math.sin(i/16*6.283)*DMROSA.r])],
  /* put back on your feet at the depot in Portamare, with the bike in its yard */
  stuck(){if(dmHomeHere())return false;if(dmStuck())return true;const l=LOCS.find(l=>l.depotName==='Portamare Depot'),c=l&&COURTS.find(c=>c.kind==='depot'&&Math.hypot(c.cx-l.x,c.cz-l.z)<60);return!!l&&dmDrop(c?c.cx:l.x,c?c.cz:l.z,c?Math.atan2(-c.s.ox,-c.s.oz):l.yaw,l.y);},
  plate:[0x2f6fb0,0xf4f1e6],roads:dalmalioRoads,plots:()=>{dmPlots();/* after everybody's houses, so none of them moves: nothing grows on the airfield */const A=DMAIR;DMSITES.airfield={x:(A.x0+A.x1)/2,z:(A.z0+A.z1)/2,y:A.y,hw:(A.x1-A.x0)/2,hd:(A.z1-A.z0)/2};for(let x=38380;x<38680;x+=50)YARDS.push({x,z:-10300,r:40});},row:()=>null,
  files:['js/dmland.js','js/dmtown.js','js/dmsquare.js','js/dmcoast.js','js/dmsigns.js','js/dmpark.js','js/dmrides.js','js/dmfun.js','js/dmghost.js','js/dmfair.js','js/dmshows.js','js/dmcars.js','js/dmanimals.js','js/dmgelato.js','js/dmboat.js','js/dmyacht.js','js/plane.js','js/dmair.js','js/dmkart.js','js/dmgrape.js','js/dmrooms.js','js/dmhomes.js','js/dmcastle.js','js/dmhotel.js','js/dmfest.js','js/dmshops.js','js/dmsounds.js','js/extower.js','js/dmisle.js'],stubs:{updateDalmalio(){}}});
