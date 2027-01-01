/* ---------- Aldmoor: the land itself ----------
   Built from MAPDATA (maps/aldmoor.js). 1 km on the map = 1000 m here; map north is -z.
   rawH(x,z)    the natural ground: lowland, moors, Hollin Edge, coast, flattened town sites
   groundH(x,z) the final ground: rawH plus river channels, flattened road corridors and pads
   Terrain is streamed in 500 m tiles around the camera, finer close by. */
const KM=1000;
const WP=p=>[p[0]*KM,-p[1]*KM];                         /* map point (km) to world x,z */
const WB={x0:MAPDATA.bounds[0]*KM,x1:MAPDATA.bounds[2]*KM,z0:-MAPDATA.bounds[3]*KM,z1:-MAPDATA.bounds[1]*KM};

/* the border with Norvale (norvale.js), and which country a spot is in */
const NV_Z=-20000;let NVON=false;
/* countries east and west of the two (js/lands.js): each fills a box outside Aldmoor's x 0 to 30000, and has the land for
   1500 m round that as well, for as far as you can see from inside it. WW: how far the world goes, all of them together */
const LANDX=[],WW={...WB};
let landLean=null;      /* (x,z) -> how far the ground beside the roads to Altanuur leans up or down to them, in the countries they start from (altanuur.js) */
let LXON=false;      /* set in net.js once every road at home has its heights: some of them run on a way past the fence, and mustn't feel new hills out there */
function landX(x,z){if(x>=WB.x0&&x<WB.x1||!LXON)return null;for(const L of LANDX)if(x>=L.x0&&x<L.x1&&z>=L.z0&&z<L.z1)return L;
  if(x>WB.x1)for(const L of LANDX)if(L.inland&&x>=L.x0-3400&&x<L.x1+3400&&z>=L.z0-3400&&z<L.z1+3400)return L;      /* one that lies behind the others: its hills run on as far as you can see from it */
  if(z<NV_Z)return null;for(const L of LANDX)if(x>=L.x0-1500&&x<L.x1+1500&&z>=L.z0-1500&&z<L.z1+1500)return L;return null;}
const landFw=(L,x,z)=>typeof L.fw==='function'?L.fw(x,z):L.fw||0;      /* how the shader's to paint a country to come (fw in addLand): a number, or one for every spot */
const landOf=(x,z)=>{const L=LANDX.length&&landX(x,z);return L?L.k:z<NV_Z?'norvale':'aldmoor';};

/* ---- noise ---- */
function hash2(i,j){let h=(i*374761393+j*668265263)^0x5bd1e995;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
function vnoise(x,z){const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
  const a=hash2(i,j),b=hash2(i+1,j),c=hash2(i,j+1),d=hash2(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(x,z,oct){let s=0,a=.5,f=1;for(let k=0;k<oct;k++){s+=a*vnoise(x*f,z*f);f*=2.03;a*=.5;}return s;}

/* ---- polygons and lines in world space ---- */
const polyW=pts=>pts.map(WP);
function inPoly(x,z,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function segDist(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/l;t=t<0?0:t>1?1:t;const ex=a[0]+t*dx-x,ez=a[1]+t*dz-z;return{d:Math.sqrt(ex*ex+ez*ez),t};}
function polyEdgeDist(x,z,P){let m=1e12;for(let i=0,j=P.length-1;i<P.length;j=i++){const d=segDist(x,z,P[j],P[i]).d;if(d<m)m=d;}return m;}
/* signed: positive inside */
const polySD=(x,z,P)=>(inPoly(x,z,P)?1:-1)*polyEdgeDist(x,z,P);

const TER={isle:[],sea:[],moor:[],forest:[],hills:[],lakes:[]};
for(const w of MAPDATA.water){if(w.type==='sea')TER.sea.push(polyW(w.poly));if(w.type==='isle')TER.isle.push({P:polyW(w.poly),name:w.name});if(w.type==='lake')TER.lakes.push({P:polyW(w.poly),name:w.name});}
for(const t of MAPDATA.terrain)(TER[t.type==='hills'?'hills':t.type]||[]).push({P:polyW(t.poly),name:t.name});
for(const h of TER.hills){let cx=0,cz=0;for(const p of h.P){cx+=p[0]/h.P.length;cz+=p[1]/h.P.length;}let rx=0,rz=0;for(const p of h.P){rx=Math.max(rx,Math.abs(p[0]-cx));rz=Math.max(rz,Math.abs(p[1]-cz));}Object.assign(h,{cx,cz,rx,rz});}
for(const l of TER.lakes){let cx=0,cz=0;for(const p of l.P){cx+=p[0]/l.P.length;cz+=p[1]/l.P.length;}l.cx=cx;l.cz=cz;}
const PLACES=MAPDATA.places.map(p=>{const[x,z]=WP(p.at);return{...p,x,z,R:p.r*KM};});

for(const l of TER.isle){const X=l.P.map(p=>p[0]),Z=l.P.map(p=>p[1]);l.bb=[Math.min(...X)-900,Math.max(...X)+900,Math.min(...Z)-900,Math.max(...Z)+900];}
/* how far out to sea: positive on the water, negative inland (islands count as land) */
function seaSD(x,z){const L=LANDX.length&&landX(x,z);return L&&L.sea?L.sea(x,z):seaSD0(x,z);}      /* a country to come has a coast of its own */
function seaSD0(x,z){let s=-1e9;for(const P of TER.sea)s=Math.max(s,polySD(x,z,P));
  if(s>-900)for(const l of TER.isle)if(x>l.bb[0]&&x<l.bb[1]&&z>l.bb[2]&&z<l.bb[3])s=Math.min(s,-polySD(x,z,l.P));return s;}
/* ferry quays: solid ground run out into the water, at one level */
const QUAY_H=2.62,QUAY_HW=23;
const QUAYS=[];for(const f of MAPDATA.ferries)for(const k of['a','b']){const q=f[k],a=WP(q.at),b=WP(q.end),l=Math.hypot(b[0]-a[0],b[1]-a[1]);QUAYS.push({ferry:f,side:k,name:q.name,x:a[0],z0:a[1],z1:b[1],dir:Math.sign(b[1]-a[1]),len:l});}
function onQuay(x,z){for(const q of QUAYS)if(Math.abs(x-q.x)<QUAY_HW&&(z-q.z0)*q.dir>-.5&&(z-q.z1)*q.dir<=0)return q;return null;}
/* ---- the natural ground ---- */
function natH(x,z){
  let h=6+fbm(x/2200+3.1,z/2200+7.7,3)*40+fbm(x/950+11,z/950+5,2)*21+fbm(x/420,z/420,2)*4;
  for(const m of TER.moor){const sd=polySD(x,z,m.P);if(sd>-600)h+=smooth(-600,900,sd)*(m.name==='Selkie Down'?.55:1)*(50+fbm(x/820,z/820,2)*88);}
  for(const k of TER.hills){const u=(x-k.cx)/k.rx,v=(z-k.cz)/k.rz,r=Math.sqrt(u*u+v*v);if(r<1.6)h+=95*smooth(1.6,.35,r)*(.88+.24*vnoise(x/260,z/260));}
  {const sd=seaSD0(x,z);if(sd>-700){const l=sd<0?lerp(1.5,h,smooth(0,700,-sd)):1.5,k=smooth(-4,26,sd);h=k>0?lerp(l,-4-Math.min(Math.max(sd,0),400)*.03,k):l;}}      /* a beach that slopes down into the water: a step here gave the waterline teeth */
  return h;
}
/* town sites are levelled a good deal, so streets and buildings sit flat */
for(const p of PLACES)p.base=Math.max(3,natH(p.x,p.z));
{const p=PLACES.find(p=>p.name==='Selkie');if(p)p.base=Math.min(p.base,16);}      /* no steep pull up from the quay */
/* the racetrack stands on one big level platform */
const TRK=(()=>{const p=MAPDATA.pois.find(p=>p.type==='racetrack');if(!p)return null;const[x,z]=WP(p.at);return{x,z,R:238,base:natH(x,z)};})();
/* Aldbury lies in a shallow bowl with its river at the bottom: the streets come down to it from the ring road, which stays up where it was. How much of the way
   down each spot is, and to what height, in a table of 25 m squares (cityVale, filled in once the rivers are known). The castle has a hill of its own */
let CITYV=null;const CASTLE={x:17720,z:-7040,up:9,r0:42,r1:165};
function cityVale(x,z,h){const V=CITYV,u=(x-V.x0)/25,v=(z-V.z0)/25,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=V.n-1||j>=V.n-1)return h;const a=u-i,b=v-j,k=(j*V.n+i)*2,q=o=>{const A=V.t,r=V.n*2;return(A[k+o]*(1-a)+A[k+2+o]*a)*(1-b)+(A[k+r+o]*(1-a)+A[k+r+2+o]*a)*b;},w=q(0);
  if(w>0)h=lerp(h,q(1),w);const d=Math.hypot(x-CASTLE.x,z-CASTLE.z);if(d<CASTLE.r1)h+=CASTLE.up*smooth(CASTLE.r1,CASTLE.r0,d);return h;}
function rawH(x,z){
  if(LANDX.length){const L=landX(x,z);if(L){const d=L.side>0?x-WB.x1:WB.x0-x,h=L.raw(x,z);return d<1500?lerp(NVON&&z<NV_Z?nvRaw(x,z):natH(x,z),h,smooth(0,1500,d)):h;}}
  if(NVON&&z<NV_Z)return nvRaw(x,z);
  let h=natH(x,z);
  if(TRK){const d=Math.hypot(x-TRK.x,z-TRK.z);if(d<460)h=lerp(h,TRK.base,smooth(460,TRK.R,d));}
  for(const p of PLACES){const d=Math.hypot(x-p.x,z-p.z);if(d<p.R*1.35){const w=smooth(p.R*1.35,p.R*.7,d)*(p.name==='Selkie'?.86:p.type==='village'?.7:.92);h=lerp(h,p.base,w);}}
  if(CITYV)h=cityVale(x,z,h);
  for(const l of TER.lakes){const sd=polySD(x,z,l.P);if(sd>-120){l.lev=l.lev??natH(l.cx,l.cz)-2;h=lerp(sd<0?lerp(l.lev+.6,h,smooth(0,120,-sd)):l.lev+.6,l.lev-2.5,smooth(-3,20,sd));}}
  for(const q of QUAYS){const t=(z-q.z0)*q.dir,dx=Math.abs(x-q.x);if(dx<24&&t>-190&&t<q.len+4)h=lerp(h,QUAY_H-.06,smooth(21,9,dx)*smooth(-190,-70,t)*smooth(q.len-1,q.len-14,t));}
  return h;
}

/* ---- rivers: a water line that only runs downhill, and a channel cut for it ---- */
const RIVERS=MAPDATA.water.filter(w=>w.type==='river').map(w=>{
  const pts=[];const L0=w.line.map(WP);
  for(let i=1;i<L0.length;i++){const a=L0[i-1],b=L0[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/25));for(let k=(i>1?1:0);k<=n;k++)pts.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)]);}
  const hw=Math.max(9,w.w*KM*.32),e=pts[pts.length-1],toSea=seaSD(e[0],e[1])>-200;
  /* a river that reaches the coast runs on a little way into it */
  if(toSea){const a=pts[pts.length-8],l=Math.hypot(e[0]-a[0],e[1]-a[1]);for(let k=1;k<=9;k++)pts.push([e[0]+(e[0]-a[0])/l*25*k,e[1]+(e[1]-a[1])/l*25*k]);}
  let lev=pts.map(p=>natH(p[0],p[1])-1.5);
  for(let i=1;i<lev.length;i++)lev[i]=Math.min(lev[i],lev[i-1]-.02);       /* downhill all the way */
  /* the last stretch eases down to sea level instead of tumbling into it */
  lev=lev.map((v,i)=>Math.max(toSea?Math.min(v,Math.max(0,pts.length-10-i)*25*.012):v,.06));
  return{name:w.name,pts,lev,hw};
});
/* where one river joins another, their water meets at the same height */
for(const r of RIVERS){const e=r.pts[r.pts.length-1];for(const o of RIVERS){if(o===r)continue;let b=-1,bd=80;o.pts.forEach((p,i)=>{const d=Math.hypot(p[0]-e[0],p[1]-e[1]);if(d<bd){bd=d;b=i;}});if(b>=0){const L=o.lev[b];r.lev=r.lev.map(v=>Math.max(v,L));}}}
/* spatial grid of river points */
const RIVG=new Map(),RG_S=150;
RIVERS.forEach((r,ri)=>r.pts.forEach((p,i)=>{const k=Math.floor(p[0]/RG_S)+','+Math.floor(p[1]/RG_S);let l=RIVG.get(k);if(!l)RIVG.set(k,l=[]);l.push(ri,i);}));
function riverAt(x,z){let best=null,bd=1e9;const a=Math.floor(x/RG_S),b=Math.floor(z/RG_S);
  for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const l=RIVG.get(i+','+j);if(!l)continue;
    for(let k=0;k<l.length;k+=2){const r=RIVERS[l[k]],p=r.pts[l[k+1]],d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;best={r,i:l[k+1],d};}}}
  return best;}

/* the bowl Aldbury lies in: level with the river's banks as far as 280 m out, then up. The beck has a glen, narrower */
{const p=PLACES.find(p=>p.type==='city');if(p){const n=161,x0=p.x-2000,z0=p.z-2000,t=new Float32Array(n*n*2),L=RIVERS.map((r,q)=>({q,o:r.pts.map((p,i)=>[p[0],p[1],r.lev[i]]).filter(q=>Math.hypot(q[0]-p.x,q[1]-p.z)<2500)})).filter(l=>l.o.length);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=x0+i*25,z=z0+j*25,R=Math.hypot(x-p.x,z-p.z);if(R>1800)continue;let w=0,y=0,W=0;
    for(const l of L){let d=1e9,e=0;for(const q of l.o){const m=(q[0]-x)**2+(q[1]-z)**2;if(m<d){d=m;e=q[2];}}d=Math.sqrt(d);const k=(l.q?smooth(330,60,d)*.9:smooth(760,280,d))+1e-6;y+=(e+3.9)*k*k;W+=k*k;w=Math.max(w,k);}
    const o=(j*n+i)*2;t[o]=w>.001?w*smooth(1800,1420,R):0;t[o+1]=y/W;}
  /* nought where there's nothing, but the height next door, so that a square half in and half out is no step */
  CITYV={x0,z0,n,t,p};}}

/* ---- flatten requests from roads (filled in by net.js) and pads (towns, depots, services) ---- */
let roadFlatten=null;            /* function(x,z) -> {h, w, under} or null */
const PADS=[];                   /* {x,z,r,h}: a level platform blended into the ground */
function addPad(x,z,r,h){PADS.push({x,z,r,h});}
/* the pads that could matter within 45 m of a spot, in the order they were laid (it counts, where two overlap) */
const PADG=new Map(),PAD_S=64;let _padn=0,_padl=null;
function padsAt(x,z){const n=PADS.length;if(n!==_padn||n&&PADS[n-1]!==_padl){let i=_padn;if(n<_padn||_padn&&PADS[_padn-1]!==_padl){PADG.clear();i=0;}
    for(;i<n;i++){const p=PADS[i],q=p.r+45;for(let a=Math.floor((p.x-q)/PAD_S);a<=Math.floor((p.x+q)/PAD_S);a++)for(let b=Math.floor((p.z-q)/PAD_S);b<=Math.floor((p.z+q)/PAD_S);b++){const k=a*65536+b;let l=PADG.get(k);if(!l)PADG.set(k,l=[]);l.push(p);}}
    _padn=n;_padl=PADS[n-1];}
  return PADG.get(Math.floor(x/PAD_S)*65536+Math.floor(z/PAD_S))||NOPADS;}
const NOPADS=[],isleH=(p,d)=>p.h+.45*(1-(d/p.isle)**2);      /* isle: the middle of a roundabout, a low green mound (net.js), drawn on its own (towns.js) as the squares of ground are too big for it */
if(TRK)addPad(TRK.x,TRK.z,TRK.R,TRK.base-.12);

let rivSoft=false;      /* gentle river banks: once the towns are laid out (shore.js), so that not one house moves */
const railBit=(x,z)=>z<-14800&&x>21900&&x<22400||RAIL2.bb!==null&&x>22100&&x<WB.x1&&z<-14480&&z>-15220;      /* where the railway lies on Aldmoor's ground */
const cityIn=(x,z)=>{const p=CITYV&&CITYV.p;return p?smooth(1750,1500,Math.hypot(x-p.x,z-p.z)):0;};      /* 1 in the middle of Aldbury, 0 at its ring road */
function groundH(x,z){
  if(LANDX.length){const L=landX(x,z);if(L&&L.ground)return L.ground(x,z,2);}
  if(NVON&&z<NV_Z&&!(LANDX.length&&landX(x,z)))return nvGround(x,z);
  let h=rawH(x,z);
  /* a river: a bed two metres down, banks that rise just clear of the water, then back to the natural ground */
  const rv=h>-1?riverAt(x,z):null;let rw=0;
  if(rv&&rv.d<rv.r.hw+60){const lev=rv.r.lev[rv.i],hw=rv.r.hw,P=rv.r.pts,near=j=>P[j]?segDist(x,z,P[rv.i],P[j]).d:1e9,dl=rivSoft&&rv.d<hw+15?Math.min(rv.d,near(rv.i-1),near(rv.i+1)):rv.d,/* the bank from the line itself, not the nearest point on it, or it's scalloped */t=lerp(lev-2.3,lev+.8,rivSoft?smooth(hw*.4,hw+6,dl):smooth(hw*.5,hw+1,dl)),k=smooth(hw+lerp(60,21,cityIn(x,z)),hw+3,rv.d);h=lev<.4?Math.min(h,lerp(h,lev-2.3,smooth(hw+30,hw*.6,rv.d))):lerp(h,t,k);rw=smooth(hw+9,hw+2,rv.d);}
  let cap=1e9;if(roadFlatten){const f=roadFlatten(x,z);if(f){if(!f.tunnel)cap=f.cap;
    if(f.tunnel)h=Math.max(h,f.h+9);                 /* keep rock over the tunnel */
    else h=Math.min(cap,lerp(h,f.h,f.w*(1-rw)));}}
  for(const p of padsAt(x,z)){const dx=x-p.x,dz=z-p.z,q=p.r+30;if(dx*dx+dz*dz<q*q){const d=Math.hypot(dx,dz);if(d<p.isle)return isleH(p,d);if(d<q)h=lerp(h,p.h,smooth(q,p.r,d)*(1-rw));}}
  if(NVON&&roadFlatten&&railBit(x,z))h=nvHeld(x,z,h,2);      /* the railway */
  /* a platform beside a sloping road never comes up through the road */
  return Math.min(h,cap+.1);
}
/* the height a ground tile gets at a corner: coarser tiles are held down further out from every road, so that
   their bigger triangles don't cover it either */
function tileH(x,z,res){if(LANDX.length){const L=landX(x,z);if(L&&L.ground)return L.ground(x,z,Math.min(49,res*1.4));}if(NVON&&z<NV_Z&&!(LANDX.length&&landX(x,z)))return nvGround(x,z,Math.min(49,res*1.4));const h=NVON&&railBit(x,z)?nvHeld(x,z,groundH(x,z),Math.min(49,res*1.4)):groundH(x,z);if(res<=12.5||!roadFlatten)return h;const f=roadFlatten(x,z,Math.min(49,res*1.4));return f&&!f.tunnel?Math.min(h,f.cap):h;}
/* the water surface at a spot, whatever kind it is: river, tarn or sea (null on dry land) */
function waterAt(x,z){if(NVON&&z<-24900&&z>-26000){const w=nvWater(x,z);if(w!==null)return w;}if((x<0||x>WB.x1)&&LANDX.length){const L=landX(x,z);if(L&&L.water)return L.water(x,z);}const rv=riverAt(x,z);if(rv&&rv.d<rv.r.hw+5)return rv.r.lev[rv.i];for(const l of TER.lakes)if(inPoly(x,z,l.P))return l.lev??null;return seaSD(x,z)>0?0:null;}
function waterLevelAt(x,z){if((x<0||x>WB.x1)&&LANDX.length){const L=landX(x,z);if(L&&L.water)return L.water(x,z);}const rv=riverAt(x,z);if(rv&&rv.d<rv.r.hw+4)return rv.r.lev[rv.i];return null;}

/* ---- fields: a jittered patchwork over all the farmland ----
   The same sums run here and in the ground shader, so hedges sit exactly on the field edges
   and the grass by the road knows what's growing. */
const FH=185,FW=235,FT_N=64,FTAB=new Uint8Array(FT_N*FT_N*4);
{let q=90210;const r=()=>{q|=0;q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};for(let i=0;i<FTAB.length;i++)FTAB[i]=Math.floor(r()*256);}
const fieldTex=new THREE.DataTexture(FTAB,FT_N,FT_N,THREE.RGBAFormat);fieldTex.wrapS=fieldTex.wrapT=THREE.RepeatWrapping;fieldTex.magFilter=fieldTex.minFilter=THREE.NearestFilter;fieldTex.needsUpdate=true;
const _mod=(a,n)=>((a%n)+n)%n;
const ftab=(i,j,c)=>FTAB[(_mod(j,FT_N)*FT_N+_mod(i,FT_N))*4+c]/255;
const fieldU=(x,z)=>x+60*Math.sin(z/430)+22*Math.sin(x/190+1),fieldV=(x,z)=>z+70*Math.sin(x/510+1.3)+20*Math.sin(z/170);
const rowOff=j=>Math.round(ftab(0,j,2)*255)/255*FW;
/* the ground point where (u,v) lands: undo the bend by repeated correction */
function fieldInv(u,v){let x=u,z=v;for(let k=0;k<9;k++){x=u-60*Math.sin(z/430)-22*Math.sin(x/190+1);z=v-70*Math.sin(x/510+1.3)-20*Math.sin(z/170);}return[x,z];}
function fieldCell(x,z){const u=fieldU(x,z),v=fieldV(x,z),j=Math.floor(v/FH),i=Math.floor((u+rowOff(j))/FW);return{i,j,kind:ftab(i,j,0),tone:ftab(i,j,1)};}
/* crops by share of the land: [upto, r,g,b, row width (0 none), name] */
const CROPS=[[.34,.27,.365,.165,0,'grass'],[.52,.335,.405,.19,0,'grass'],[.62,.235,.325,.165,0,'grass'],[.75,.70,.58,.30,1.6,'wheat'],[.83,.62,.60,.34,1.6,'barley'],[.90,.40,.30,.21,1.1,'plough'],[.945,.74,.66,.17,0,'rape'],[1.01,.20,.31,.18,1.4,'roots']];
const cropAt=(x,z)=>{const c=fieldCell(x,z);return CROPS.find(k=>c.kind<k[0])||CROPS[0];};
/* how much a spot is farmland (1) rather than moor, wood, beach or town (0) */
let turfAt=null,bareAt=null;   /* horseland.js: (x,z) -> how much of the woodland floor is left, and is there no grass here? */
let pastureAt=null;            /* homes.js: a farm's paddocks are down to grass, whatever the patchwork says: {x,z,r} */
function fieldW(x,z,h){
  if(NVON&&z<NV_Z||LANDX.length&&landX(x,z))return 0;
  if(pastureAt&&Math.hypot(x-pastureAt.x,z-pastureAt.z)<pastureAt.r)return 0;
  if(h<3)return 0;let w=smooth(3,6,h);if(TRK){const d=Math.hypot(x-TRK.x,z-TRK.z);if(d<270)w*=smooth(TRK.R,265,d);}
  for(const m of TER.moor)w*=1-smooth(-40,60,polySD(x,z,m.P));
  for(const f of TER.forest)w*=1-smooth(-15,15,polySD(x,z,f.P));
  for(const k of TER.hills){const u=(x-k.cx)/k.rx,v=(z-k.cz)/k.rz;w*=smooth(.75,1.05,Math.sqrt(u*u+v*v));}
  for(const p of PLACES){const d=Math.hypot(x-p.x,z-p.z);if(d<p.R*1.05)w*=smooth(p.R*.86,p.R*1.05,d);}
  return w;}

/* ---- ground colours by height and slope ---- */
const groundCol=new THREE.Color(),_c1=new THREE.Color();
function colourAt(x,z,h,slope){
  if(LANDX.length){const L=landX(x,z);if(L){L.colour(x,z,h,slope,groundCol);return groundCol;}}
  if(NVON&&z<NV_Z)return groundCol.setRGB(.7,.74,.8);           /* the shader paints Norvale */
  groundCol.setRGB(.285,.36,.175);                                     /* meadow */
  const n=vnoise(x/90,z/90);groundCol.offsetHSL(0,0,(n-.5)*.05);
  for(const m of TER.moor){const w=smooth(-60,120,polySD(x,z,m.P));if(w>0){
    /* bracken, heather and pale grass in drifts */
    const q=fbm(x/130,z/130,3)/.875,r=vnoise(x/46+9,z/46);_c1.setRGB(.46,.42,.24);if(q>.55)_c1.lerp(new THREE.Color(.36,.24,.27),smooth(.55,.68,q));if(r>.6)_c1.lerp(new THREE.Color(.45,.31,.17),smooth(.6,.8,r)*.7);groundCol.lerp(_c1,w*.92);}}
  for(const k of TER.hills){const u=(x-k.cx)/k.rx,v=(z-k.cz)/k.rz,w=smooth(1.15,.7,Math.sqrt(u*u+v*v));if(w>0){_c1.setRGB(.38,.40,.24);groundCol.lerp(_c1,w*.8);}}
  for(const f of TER.forest){const w=smooth(-15,20,polySD(x,z,f.P))*(pastureAt?smooth(58,82,Math.hypot(x-pastureAt.x,z-pastureAt.z)):1)*(turfAt?turfAt(x,z):1);if(w>0){_c1.setRGB(.19,.22,.12);groundCol.lerp(_c1,w*.9);}}
  if(h<3){_c1.setRGB(.78,.70,.50);groundCol.lerp(_c1,smooth(3,1.1,h));}   /* sand by the sea */
  if(slope>.4){_c1.setRGB(.42,.39,.34);groundCol.lerp(_c1,smooth(.4,.85,slope));} /* rocky banks */
  if(TRK){const d=Math.hypot(x-TRK.x,z-TRK.z);if(d<265){_c1.setRGB(.25,.38,.16);groundCol.lerp(_c1,smooth(265,235,d));}}
  for(const p of PLACES){const d=Math.hypot(x-p.x,z-p.z);if(d<p.R*1.02){const city=p.type==='city'||p.type==='town';_c1.setRGB(.28,.34,.18);if(city)_c1.lerp(new THREE.Color(.33,.38,.24),smooth(p.R*.62,p.R*.35,d));groundCol.lerp(_c1,smooth(p.R*1.02,p.R*.75,d)*.9);}}
  return groundCol;
}

/* ---------- streaming tiles ---------- */
const TILE=500;
/* the rock of Yunhai's peaks and of everything steep in its far north. rk is one square of broken limestone (yuRockTex, js/yuland.js; until that's there, plain grey), laid on from the side,
   the side the face looks to, at three sizes, so there's something to see from ten kilometres and from ten centimetres. rgb: the rock. a: how level it is there, for earth, grass and snow to lie on.
   gBmp: which way it leans, for the light */
const ROCKT={value:new THREE.DataTexture(new Uint8Array([155,128,128,30]),1,1,THREE.RGBAFormat)};ROCKT.value.needsUpdate=true;
const PADT={value:ROCKT.value};      /* which paddies are there: YUPD.T */
const GLSL_CLIFF=`uniform sampler2D uRk,uPd;vec3 gBmp=vec3(0.);
#ifndef L_NOCLIFF
vec4 cliff(vec2 w,float y,vec3 N,float a,float b,float px){w-=vec2(67000.,-42000.);vec3 B=abs(N);float k=smoothstep(-.12,.12,B.x-B.z),Y=y+(a-.5)*26.+(b-.5)*3.;vec2 p=vec2(w.x,Y),q=vec2(w.y,Y);
  vec4 t1=mix(texture2D(uRk,p*.0052),texture2D(uRk,q*.0052+.37),k),t2=mix(texture2D(uRk,p*.033),texture2D(uRk,q*.033+.37),k),t3=vec4(.606,.5,.5,.14);/* the smallest size is only looked up where it's to be seen */if(px<1.2)t3=mix(mix(texture2D(uRk,p*.21),texture2D(uRk,q*.21+.37),k),t3,smoothstep(.6,1.2,px));
  float u=mix(w.x,w.y,k),l=t1.r*.44+t2.r*.36+t3.r*.20,bd=vn(vec2(Y*.017,3.));vec3 r=mix(vec3(.235,.235,.235),vec3(.80,.77,.71),smoothstep(.28,.86,l))*mix(vec3(.93,.965,1.),vec3(1.05,1.,.91),bd);
  /* where water's run down it, and iron */r*=1.-.30*smoothstep(.55,.85,vn(vec2(u*.11,Y*.013)+7.))*smoothstep(.75,.45,t2.r);r=mix(r,r*vec3(1.12,.95,.78),smoothstep(.56,.84,vn(vec2(u,Y)*vec2(.021,.034)+5.))*.75);
  vec2 g=(t1.gb-.5)*1.5+(t2.gb-.5)*1.4+(t3.gb-.5)*.8;gBmp=-(mix(vec3(1.,0.,0.),vec3(0.,0.,1.),k)*g.x+vec3(0.,g.y,0.));
  return vec4(r,clamp(t1.a*.80+t2.a*.50+t3.a*.12,0.,1.));}
#endif
`,CLIFF_LIT='if(dot(gBmp,gBmp)>0.)normal=normalize(normal+mat3(viewMatrix)*gBmp);';
/* Norvale's ground, painted by height and slope: grass and patchy snow low down, white above about 250 m, bare rock on the
   steep faces. t: how wooded it is, 0 to 1. far: how much of a wood to paint in, where the trees themselves aren't drawn */
const ALPINE=GLSL_CLIFF+`uniform float uClipN;uniform vec4 uClipA[2],uClipB[2];uniform float uClipS[2];varying vec3 vNW;
/* vn, but gone flat by the time its pattern's finer than the dots on your screen: a mountain miles off sparkled as you rode, otherwise, wherever its rock had bands half a metre deep */
float va(vec2 p){vec2 f=fwidth(p);return mix(vn(p),.5,smoothstep(.40,1.1,max(f.x,f.y)));}
#ifdef L_NV
vec3 alpine(vec2 w,float y,vec3 N,float t,float far,float px){
  float thw=thawAt(w)*260.;   /* round Varnholt the snow line goes up in summer */
  float a1=va(w*.0093);w+=vec2(.73,-.61)*y;/* f2, f3: what's finer than the dots on your screen goes flat, or a wood across the valley crawls with specks */float f2=smoothstep(17.,6.,px),f3=smoothstep(2.9,1.,px),a2=mix(.5,va(w*.047+3.),f2),a3=mix(.5,va(w*.27+7.),f3),a4=va(w*1.9)*smoothstep(1.2,.3,px)+.5*smoothstep(.3,1.2,px),a5=va(w*7.3)*smoothstep(.3,.06,px)+.5*smoothstep(.06,.3,px);
  /* on a steep face the pattern is laid against the face, not dropped on it from above */
  float st=1.-N.y,fc=smoothstep(.13,.27,st);if(fc>.0){vec2 q=vec2(abs(N.x)>abs(N.z)?w.y-(-.61)*y:w.x-.73*y,y)*vec2(1.,1.25);a2=mix(a2,mix(.5,va(q*.047+3.),f2),fc);a3=mix(a3,mix(.5,va(q*.27+7.),f3),fc);a4=mix(a4,va(q*1.9)*smoothstep(1.2,.3,px)+.5*smoothstep(.3,1.2,px),fc);}
  float sn=smoothstep(70.,235.,y-thw+(a1-.5)*120.+(a2-.5)*70.+(a3-.5)*34.-st*190.+uRain*45.);
  float rk=smoothstep(.215,.31,st+(a2-.5)*.13+(a3-.5)*.10+(a4-.5)*.05);
  vec3 grass=mix(vec3(.27,.31,.16),vec3(.40,.37,.23),a2*.6+a3*.4)*(.78+.3*a4+.2*a5);
  vec3 snow=mix(vec3(.585,.64,.745),vec3(.685,.72,.775),smoothstep(.25,.75,a2*.55+a3*.45))*(.965+.05*a4+.03*a5)*mix(1.,.87,N.y*N.y);
  float band=va(vec2(y*.085+a1*5.+(w.x+w.y)*.004,a2*2.)),crack=mix(.5,va(vec2((w.x-w.y)*.11,y*.035+a3)),smoothstep(7.,2.5,px));
  vec3 rock=mix(vec3(.27,.265,.275),vec3(.42,.405,.39),band*.7+a4*.3)*(.62+.55*crack)*(.86+.24*a5);
  vec3 c=mix(grass,snow,sn);
  float ledge=smoothstep(.56,.70,a3*.55+band*.45)*smoothstep(90.,260.,y)*smoothstep(.60,.40,st);
  c=mix(c,mix(rock,snow*.94,ledge),rk);
  /* under the trees: needles and shade; from far off, the trees */
  c=mix(c,vec3(.20,.19,.15),t*(1.-far)*.30*(1.-rk)*smoothstep(.35,.7,a3*.5+a4*.5));
  float ft=smoothstep(5.,1.8,px),tr=mix(.5,va(w*.13),ft)*.55+mix(.5,va(w*.29+5.),f3)*.45;vec3 wood=mix(vec3(.060,.095,.080),vec3(.15,.20,.175),tr);wood=mix(wood,vec3(.50,.55,.60),mix(.15,smoothstep(.50,.85,tr),ft)*smoothstep(110.,420.,y)*.55);
  c=mix(c,wood,far*smoothstep(.16,.42,t+(a2-.5)*.25+(a3-.5)*.3)*.94);
  return c;}
#endif
/* Dalmalio (js/am/dalmalio.js): c is baked grass and red earth, worked over with stones, tufts and pale limestone in layers on the steep faces */
#ifdef L_DM
vec3 dalm(vec3 c,vec2 w,float y,vec3 N,float px){float st=1.-N.y,nr=smoothstep(.5,.08,px),md=smoothstep(2.2,.4,px);
  float a=va(w*.031),b=va(w*.16+3.),d=va(w*.83+7.),e=va(w*4.1),f=va(w*11.);
  c*=.80+.20*a+.16*b+((d-.5)*.26)*md+((e-.5)*.34+(f-.5)*.22)*nr;
  c=mix(c,vec3(.36,.39,.19)*(.7+.6*d),smoothstep(.62,.80,va(w*.42+19.)*.6+b*.4)*.55*md);
  float sn=smoothstep(.80,.87,va(w*1.35+31.))*smoothstep(.55,.7,va(w*.07+2.));c=mix(c,vec3(.70,.67,.58)*(.75+.4*e),sn*.8*md);
  vec2 q=vec2(abs(N.x)>abs(N.z)?w.y:w.x,y);float cr=va(q*vec2(.33,.11)+a*3.),lay=va(vec2(y*.33+a*6.+(w.x+w.y)*.01,b*2.)),fi=va(q*vec2(1.3,2.6)),gr=va(q*7.);
  vec3 rock=mix(vec3(.66,.605,.505),vec3(.84,.80,.70),lay*.75+fi*.25)*(.74+.34*cr)*(1.-.09*md*smoothstep(.62,.25,fi))*(1.-nr*.22*(gr-.3));
  rock=mix(rock,vec3(.60,.42,.28),smoothstep(.62,.82,va(q*vec2(.09,.03)+11.))*.45);
  c=mix(c,rock,smoothstep(.13,.30,st+(b-.5)*.12+(d-.5)*.09));
  return c;}
#endif
/* Tortanya (js/am/tortanya.js): red earth and grass from above; on the steep faces rock in bands, red, orange and cream, darker and mossy in the jungle; snow on the mountain */
#ifdef L_TT
vec3 tort(vec3 c,vec2 w,float y,vec3 N,float px){float st=1.-N.y,nr=smoothstep(.5,.08,px),md=smoothstep(2.2,.4,px),a=va(w*.029),b=va(w*.17+3.),d=va(w*.9+7.),e=va(w*4.3),f=va(w*11.);
  float gr=smoothstep(.02,.10,c.g-c.r);c*=.80+.20*a+.16*b+((d-.5)*.28)*md+((e-.5)*.34+(f-.5)*.24)*nr;
  c=mix(c,mix(vec3(.50,.27,.155),vec3(.17,.12,.07),gr)*(.75+.5*d),smoothstep(.60,.80,va(w*.37+19.)*.6+b*.4)*.6*md);
  vec2 q=vec2(abs(N.x)>abs(N.z)?w.y:w.x,y);float wp=(va(w*.02+9.)-.5)*7.+(b-.5)*2.2,l1=va(vec2((y+wp)*.13,3.)),l2=va(vec2((y+wp)*.42,7.)),l3=va(vec2((y+wp)*1.6,11.)),cr=va(q*vec2(.30,.045)+a*3.),fi=va(q*vec2(1.1,2.9)),pt=va(q*6.);
  vec3 rock=mix(vec3(.50,.19,.10),vec3(.80,.42,.20),smoothstep(.25,.75,l1));rock=mix(rock,vec3(.86,.67,.44),smoothstep(.66,.80,l2)*.75);rock=mix(rock,vec3(.33,.13,.09),smoothstep(.34,.20,l2)*.7);
  rock*=(.80+.26*l3)*(.72+.38*cr)*(1.-.10*md*smoothstep(.6,.25,fi))*(1.-nr*.24*(pt-.3));rock=mix(rock,rock*vec3(.55,.45,.42),smoothstep(.66,.86,va(q*vec2(.16,.02)+5.))*.55);
  rock=mix(rock,mix(vec3(.20,.18,.13),vec3(.17,.23,.09),smoothstep(.4,.7,cr*.5+b*.5))*(.7+.6*fi),gr*.72);
  if(y>420.)rock=mix(rock,vec3(.27,.235,.215)*(.7+.5*cr),smoothstep(420.,760.,y));
  c=mix(c,rock,smoothstep(.12,.27,st+(b-.5)*.10+(d-.5)*.08));
  if(y>900.){float s=smoothstep(1130.,1420.,y+(a-.5)*420.+(b-.5)*160.-st*260.);c=mix(c,vec3(.80,.84,.90)*(.93+.1*d),s);}
  return c;}
#endif
/* Altanuur (js/am/altanuur.js): grass combed by the wind, bare earth showing through, red rock in the tableland, ripples in the sand, salt in plates, and snow on
   the far peaks. Clouds' shadows go over all of it */
#ifdef L_AL
vec3 alta(vec3 c,vec2 w,float y,vec3 N,float px){float st=1.-N.y,nr=smoothstep(.5,.08,px),md=smoothstep(2.4,.4,px),fr=smoothstep(14.,2.,px);
  float red=smoothstep(.20,.30,c.r-c.g),sand=smoothstep(.70,.77,c.r)*smoothstep(.27,.33,c.r-c.b),salt=smoothstep(.72,.78,c.b),grs=(1.-red)*(1.-sand)*(1.-salt);
  float a=va(w*.023),b=va(w*.15+3.),d=va(w*.8+7.),e=va(w*4.2),f=va(w*11.);vec3 o=c;
  c*=.84+.16*a+.14*b+((d-.5)*.26)*md+((e-.5)*.34+(f-.5)*.22)*nr;
  /* wind: pale waves running over the grass, one behind another */
  float wv=va(vec2(w.x*.016-uTime*.36,w.y*.0045+uTime*.03)+va(w*.004)*3.),w2=va(vec2(w.x*.05-uTime*.8,w.y*.015));c*=1.+grs*fr*((smoothstep(.52,.78,wv)*.22)+(w2-.5)*.10)*(1.-uNight*.6);
  c=mix(c,mix(vec3(.46,.38,.25),vec3(.36,.38,.17),b)*(.75+.5*d),grs*smoothstep(.62,.80,va(w*.39+19.)*.6+b*.4)*.55*md);
  vec2 q=vec2(abs(N.x)>abs(N.z)?w.y:w.x,y);float cr=va(q*vec2(.21,.07)+a*3.),fi=va(q*vec2(1.1,2.3)),lay=va(vec2(y*.21+a*5.,b*2.));
  vec3 rock=mix(vec3(.37,.345,.31),vec3(.56,.52,.45),lay*.7+fi*.3)*(.70+.42*cr);rock=mix(rock,vec3(.44,.42,.22),smoothstep(.55,.8,b)*.35);
  c=mix(c,rock,(1.-red)*(1.-sand)*(1.-salt)*smoothstep(.10,.24,st+(b-.5)*.08+(d-.5)*.06));

#ifdef L_TT
  if(red>.01)c=mix(c,tort(o,w,y-1000.,N,px),red);
#endif
  if(sand>.01){float rp=sin((w.x*.8-w.y*.6)*4.6+va(w*.55)*5.),fc=smoothstep(.16,.30,st);vec3 s=o*(.93+.10*a+.05*(d-.5)*md)*(1.+.055*rp*smoothstep(.28,.08,px)*(1.-fc)+(f-.5)*.08*nr);s=mix(s,s*vec3(1.04,.97,.88),fc);c=mix(c,s,sand);}
  if(salt>.01){vec2 g=w/3.1+va(w*.35)*.7,i=floor(g),p=fract(g);float m1=9.,m2=9.;for(int u=-1;u<=1;u++)for(int v=-1;v<=1;v++){vec2 k=vec2(float(u),float(v));float z=length(k+vec2(h21(i+k),h21(i+k+7.3))-p);if(z<m1){m2=m1;m1=z;}else if(z<m2)m2=z;}
    c=mix(c,o*(.95+.06*a)*(1.+.10*smoothstep(.09,.0,m2-m1)*smoothstep(1.2,.3,px)),salt);}
  /* the mountain behind the yurt has its snow lower down than the rest, to the foot of it */float yn=1.-smoothstep(330.,980.,distance(w,vec2(41030.,-35600.)));float sn=smoothstep(1660.-yn*560.,1960.-yn*600.,y+(a-.5)*330.+(b-.5)*130.-st*330.);c=mix(c,vec3(.80,.84,.90)*(.93+.1*d),sn);
  /* at the way in from Norvale the snow gives up a bit at a time */

#ifdef L_NV
  float wn=smoothstep(32300.,30100.,w.x+(a-.5)*900.+(b-.5)*260.);if(wn>.0)c=mix(c,alpine(w,y,N,0.,0.,px),wn);
#endif
  float cl=smoothstep(.50,.66,va(w*.00085-uTime*vec2(.0042,.0013))*.72+va(w*.0026-uTime*vec2(.0125,.004))*.28);c*=1.-.34*cl*(1.-uNight)*(1.-uRain);
  return c;}
#endif
/* the wild north of Altanuur (js/am/alnorth.js), and as far over the border as the Hidden Peaks: dark forest with larches turning gold in it, meadows, grey rock in bands with the scree
   lying under it, and snow on everything high. am: how much of a spot is that */
#if defined(L_AL)||defined(L_YN)
float am(vec2 w,float a){float n=(a-.5)*300.;return max(smoothstep(44900.,47300.,w.x+n)*smoothstep(-37100.,-38700.,w.y+n),smoothstep(-41100.,-42800.,w.y+n))*smoothstep(29600.,31200.,w.x)*(1.-smoothstep(60400.,61800.,w.x));}
vec3 anwild(vec3 o,vec2 w,float y,vec3 N,float px){float st=1.-N.y,nr=smoothstep(.5,.08,px),md=smoothstep(2.6,.5,px),mf=smoothstep(9.,2.,px),fr=smoothstep(520.,1900.,distance(w,cameraPosition.xz)),Y=y-440.*smoothstep(60600.,57200.,w.x);
  float a=va(w*.021+5.),b=va(w*.14+3.),d=mix(.5,va(w*.8+7.),md),e=mix(.5,va(w*4.2),nr),f=mix(.5,va(w*11.),nr),h1=va(w*.0048+12.),h2=va(w*.016+9.),t=mix(.5,va(w*.105),mf)*.55+mix(.5,va(w*.31+4.),md)*.45;
  float wk=smoothstep(.34,.17,o.r)*smoothstep(.52,.36,st+(b-.5)*.16);
  /* between the trees: needles, moss and a bit of light */vec3 fl=mix(vec3(.15,.125,.065),vec3(.20,.21,.085),smoothstep(.40,.66,va(w*.11+3.)*.5+d*.5))*(.72+.56*e);
  vec3 gr=mix(vec3(.030,.058,.036),vec3(.105,.160,.078),t),go=mix(vec3(.24,.155,.035),vec3(.55,.395,.115),t),wd=mix(gr,go,smoothstep(.53,.66,h1*.40+h2*.45+(t-.5)*.32+.10));
  vec3 c=max(o,vec3(.30,.29,.13))*(.80+.16*a+.16*b+(d-.5)*.28+(e-.5)*.34+(f-.5)*.20);c=mix(c,vec3(.30,.255,.155)*(.75+.5*d),smoothstep(.62,.80,va(w*.39+19.)*.6+b*.4)*.5*md);
  c=mix(c,mix(fl,wd,max(fr,smoothstep(.10,.30,st)*.35)),wk);
  /* rock, where it's too steep for anything else: laid down in bands, tipped a little, and split from top to bottom */
  vec2 q=vec2(abs(N.x)>abs(N.z)?w.y:w.x,y);float bd=va(vec2((y+w.x*.10+w.y*.06)*.045+a*1.5,h2*2.)),l2=mix(.5,va(vec2(y*.31+a*6.,b*2.)),mf),cr=mix(.5,va(q*vec2(.19,.055)+a*3.),mf),fi=mix(.5,va(q*vec2(1.3,1.9)),md),ff=mix(.5,va(q*vec2(5.1,7.3)),nr);
  vec3 rk=mix(vec3(.275,.272,.270),vec3(.60,.585,.56),clamp(bd*.55+l2*.30+fi*.30-.10,0.,1.))*(.58+.50*cr+.22*(ff-.5));rk=mix(rk,vec3(.34,.30,.24),smoothstep(.60,.85,h2)*.35);
  float rr=smoothstep(.20,.36,st+(b-.5)*.10+(d-.5)*.08),sc=smoothstep(.13,.20,st)*smoothstep(.40,.27,st)*smoothstep(.50,.64,va(w*.0085+17.)*.55+h2*.25+d*.20)*(1.-wk*.7);
  c=mix(c,mix(vec3(.26,.255,.245),vec3(.56,.545,.51),clamp(.5+(d-.5)*.9+(e-.5)*.8,0.,1.)),sc*.85);c=mix(c,rk,rr);gBmp+=vec3(cr-.5,0.,fi-.5)*rr*.55*mf;
  /* snow: lower where it's level, and on a wall only along the ledges */
  float sn=smoothstep(1170.,1345.,Y+(a-.5)*150.+(b-.5)*110.-max(0.,st-.12)*560.+(l2-.5)*150.*rr)*smoothstep(.58,.38,st+(b-.5)*.14+(t-.5)*.10-(l2-.5)*.34);
  vec3 sw=mix(vec3(.385,.445,.56),vec3(.475,.505,.555),smoothstep(0.,.55,N.y*.6+.4*b))*(.95+.07*d)*(.97+.05*e)*mix(1.,.86,smoothstep(.02,.30,st));gBmp*=1.-.8*sn;
  return mix(c,sw,sn);}
#endif
/* Yunhai's far north (js/am/yupark.js): woods turning gold and red on every slope that'll hold one (painted, and all the more where the trees themselves are too far off to
   be drawn), pale rock where it's too steep for them, and snow on the tops, with the rock coming through it */
#ifdef L_YN
vec3 yupk(vec3 c,vec2 w,float y,vec3 N,float px,float a,float b,float d,float e,vec4 K){float st=1.-N.y,k=smoothstep(-36100.,-37500.,w.y+(a-.5)*700.),fr=smoothstep(520.,1900.,distance(w,cameraPosition.xz)),md=smoothstep(2.6,.5,px);
  float h1=va(w*.0052+2.),h2=va(w*.017+9.),t=mix(.5,va(w*.105),smoothstep(7.,2.,px))*.55+mix(.5,va(w*.31+4.),smoothstep(2.6,.7,px))*.45,hi=smoothstep(690.,1010.,y);
  vec3 gr=mix(vec3(.050,.105,.045),vec3(.165,.265,.085),t),go=mix(vec3(.225,.135,.030),vec3(.56,.375,.10),t),re=mix(vec3(.235,.065,.025),vec3(.60,.235,.075),t);
  float au=smoothstep(.47,.60,h1*.52+h2*.48+.13*hi-.02+(t-.5)*.22);vec3 wd=mix(gr,mix(go,re,smoothstep(.56,.68,va(w*.027+31.)+(t-.5)*.2)),au);
  /* the bamboo on the way in: nothing turns there (yvBam) */float bz=-w.y+(a-.5)*150.,bm=smoothstep(35950.,36350.,bz)*smoothstep(40960.,40480.,bz)*smoothstep(65000.,65700.,w.x)*smoothstep(69700.,69000.,w.x);
  au*=1.-bm;wd=mix(wd,mix(vec3(.060,.125,.030),vec3(.255,.390,.085),t),bm);
  float wc=smoothstep(.47,.33,st+(b-.5)*.20+(t-.5)*.10)*smoothstep(1400.,1190.,y+(b-.5)*160.+(h2-.5)*150.);
  vec3 fl=mix(mix(c,vec3(.30,.285,.12),.45*hi),mix(vec3(.29,.185,.075),vec3(.41,.26,.085),e),smoothstep(.44,.70,va(w*.11+3.)*.5+d*.5)*(.30+.45*au)*(1.-.75*bm));fl=mix(fl,c,smoothstep(.055,.085,c.r-c.g));
  /* on a slope there's always more of it: from the side you see trees, from above what's between them */
  c=mix(c,mix(fl,wd,mix(smoothstep(.07,.22,st)*.55,1.,fr)*step(.2,wc)),k*max(wc,.35));
  vec3 rk=K.rgb*(.87+.26*mix(.5,e,smoothstep(.5,.08,px)))*mix(vec3(1.),vec3(.80,.85,.95),smoothstep(1500.,2000.,y));
  /* fallen stone, in fans under the cliffs, wherever it's steep but not a wall */
  float sc=smoothstep(.17,.27,st)*smoothstep(.50,.38,st)*smoothstep(.50,.66,va(w*.0085+17.)*.55+h2*.25+d*.20);if(st>.12){float s=texture2D(uRk,(w-vec2(67000.,-42000.))*.085).r;c=mix(c,mix(vec3(.25,.245,.235),vec3(.62,.60,.555),smoothstep(.35,.85,s*.75+e*.25)),sc*k*.85);}
  /* earth, and what grows in it, stays where it's level enough: on the gentler slopes, then only along the ledges, and nowhere on a wall */
  float ho=(.47-st)*3.4+K.a*1.25*smoothstep(.90,.60,st)+(b-.5)*.55+(t-.5)*.40,rr=k*smoothstep(.42,.12,ho);c=mix(c,c*(.72+.42*K.r/.6),k*smoothstep(.2,.45,st));c=mix(c,rk,rr);
  /* snow: lower where it's level; on a face, only along the ledges */
  float sn=smoothstep(1165.,1345.,y+(a-.5)*150.+(b-.5)*110.-max(0.,st-.12)*700.+K.a*520.*smoothstep(1040.,1330.,y)*smoothstep(.1,.3,st))*smoothstep(.60,.40,st-K.a*.42+(b-.5)*.16+(t-.5)*.10);gBmp*=max(rr,k*smoothstep(.2,.45,st)*.5)*(1.-.75*sn);
  vec3 sw=mix(vec3(.45,.515,.64),vec3(.60,.635,.69),smoothstep(.0,.55,N.y*.6+.4*b))*(.95+.07*d)*(.97+.05*e)*mix(1.,.84,smoothstep(.02,.30,st));
  return mix(min(c,mix(vec3(1.4),vec3(.68,.71,.77),k)),sw,sn*k);}
#endif
/* Yunhai (js/am/yunhai.js): soft green, grey limestone streaked black and rust on the steep faces, and what's planted on the hillsides along the
   contours: f runs from -.30, nothing, up to -.14, rice in steps, and down to -.46, rows of tea */
#ifdef L_YU
vec3 yunh(vec3 c,vec2 w,float y,vec3 N,float px,float f){float st=1.-N.y,nr=smoothstep(.5,.08,px),md=smoothstep(2.2,.4,px),a=va(w*.029),b=va(w*.17+3.),d=va(w*.9+7.),e=va(w*4.3),g=va(w*11.);
  c*=.80+.20*a+.18*b+((d-.5)*.26)*md+((e-.5)*.32+(g-.5)*.22)*nr;c=mix(c,vec3(.36,.36,.16)*(.8+.4*d),smoothstep(.62,.82,va(w*.34+19.)*.6+b*.4)*.45*md);
  /* under the bamboo, sun through the leaves */
  if(y<640.){float bm=smoothstep(.012,.05,c.r-c.g)*(1.-uNight)*(1.-uRain);vec2 u=w+vec2(sin(uTime*.31),cos(uTime*.23))*.25;c*=1.+bm*(-.30+.95*smoothstep(.50,.72,va(u*.62)*.55+va(u*1.9+3.)*.45));}
  /* nothing on the flat needs any of this, and most of what's near you is flat */vec4 K=vec4(.6,.6,.6,0.);if(st>.05)K=cliff(w,y,N,a,b,px);
#ifdef L_YN
  if(w.y<-37900.)return yupk(c,w,y,N,px,a,b,d,e,K);
#endif
#ifdef L_YS
  vec3 gb=gBmp;float d0=d;d=mix(.5,d,md);vec3 rock=mix(K.rgb*(.87+.26*mix(.5,e,nr)),vec3(.17,.25,.09)*(.7+.7*d),smoothstep(.30,.62,K.a*.8*smoothstep(.85,.5,st)+(b-.5)*.7+.14));
  float te=clamp((-.31-f)/.12,0.,1.),ri=clamp((f+.29)/.12,0.,1.),up=max(te,ri);float rw=smoothstep(.16,.31,st+(b-.5)*.10+(d-.5)*.07)*(1.-up);c=mix(c,rock,rw);gBmp*=rw;
  if(te>.01){float r=y/.62,aa=fwidth(r),s=mix(smoothstep(.16,.42,abs(fract(r)-.5)),.45,smoothstep(.25,.9,aa));vec3 t=mix(vec3(.115,.215,.055),vec3(.30,.275,.15),s)*(.80+.30*va(w*.6)+.25*(b-.5));c=mix(c,t,smoothstep(.35,.7,te+(d-.5)*.2));}
  if(ri>.01){float r=y/1.5,aa=fwidth(r),k=floor(r),h=h21(vec2(k,floor(w.x*.012)+floor(w.y*.009)*7.));vec3 p=h<.34?mix(vec3(.50,.57,.54),vec3(.34,.42,.36),b):h<.80?vec3(.24,.40,.085)*(.85+.4*b):vec3(.52,.47,.17)*(.85+.3*b);float ln=smoothstep(.80,.88,fract(r))*(1.-smoothstep(.5,1.4,aa));p=mix(p,vec3(.20,.21,.10)*(.7+.6*d),ln);c=mix(c,mix(p,vec3(.33,.42,.20),smoothstep(.5,1.4,aa)*.8),smoothstep(.4,.7,ri));}
  /* the paddies on the plain, seen from further off than they're built: the same ones, in the same places (yuPad, js/am/yunhai.js) */
  if(w.x>61800.&&w.x<73200.&&w.y>-33600.&&w.y<-21000.&&y<540.){vec2 r=w-vec2(67000.,-27000.),u=vec2(.94*r.x-.34*r.y,.34*r.x+.94*r.y);u.x+=26.*sin(u.y/170.);u.y+=18.*sin(u.x/230.);float J=floor(u.y/29.)+300.5;vec4 T=texture2D(uPd,vec2(.001,J/600.));float I=floor((u.x+60.*T.a)/(44.+30.*T.b))+192.5;T=texture2D(uPd,vec2(I/384.,J/600.));
   if(T.r>0.){float h=T.r;vec3 p;if(h<.40){vec3 V=normalize(cameraPosition-vec3(w.x,y,w.y));p=mix(mix(vec3(.17,.20,.155),vec3(.70,.76,.75)*(1.-.88*uNight),.28+.62*pow(1.-clamp(V.y,0.,1.),2.2)),vec3(.22,.40,.08),.32*(.30+.55*h)*.6);}else p=(h<.80?vec3(.25,.42,.085):vec3(.57,.49,.16))*(.96+.2*(b-.5));c=p;}}
#ifdef L_YN
  if(w.y<-36100.){gBmp=gb;return yupk(c,w,y,N,px,a,b,d0,e,K);}
#endif
  if(y>1230.)c=mix(c,rock*1.05,smoothstep(1230.,1420.,y+(b-.5)*160.)*.7);
#endif
  return c;}
#endif
/* Tamarrakh (js/am/tamarrakh.js): sand with the wind's marks in it, gravel, red rock in bands, salt in plates, cinders */
#ifdef L_TM
vec3 tama(vec3 c,vec2 w,float y,vec3 N,float px){float st=1.-N.y,nr=smoothstep(.45,.06,px),md=smoothstep(2.4,.4,px),salt=smoothstep(.70,.77,c.b),sand=smoothstep(.70,.77,c.r)*(1.-salt),rk=smoothstep(.19,.27,c.r-c.g),dk=smoothstep(.34,.24,c.r);
  float a=va(w*.021),b=va(w*.15+3.),d=va(w*.83+7.),e=va(w*4.2),f=va(w*11.);vec3 o=c;
  /* gravel: stones close to, darker polish where the wind's carried the dust off */
  c*=.82+.18*a+.16*b+((d-.5)*.24)*md+((e-.5)*.36+(f-.5)*.30)*nr;c=mix(c,c*vec3(.70,.66,.64),smoothstep(.55,.75,va(w*.31+19.)*.6+b*.4)*.6*md*(1.-sand));
  if(sand>.01){vec2 u=w*mat2(.82,-.57,.57,.82);float bend=va(w*.09)*4.+va(w*.5)*1.1,rp=sin(u.x*6.2+bend*2.2),r2=sin(u.x*.92+va(w*.035)*7.+va(w*.2)*1.5),fc=smoothstep(.10,.17,st);
    vec3 s=o*(.94+.10*a+.05*(b-.5))*(1.+.065*rp*smoothstep(.34,.10,px)*(1.-fc)+.040*r2*smoothstep(3.,.6,px)*(1.-fc)+(f-.5)*.07*nr);
    /* the steep faces: smoother, warmer, with streaks where it's slid */s=mix(s,s*vec3(1.05,.95,.84)*(1.+.05*(va(vec2((w.x-w.y)*.9,y*.35))-.5)*md),fc);s*=1.+.05*smoothstep(.0,.05,st)*(N.x*.82+N.z*.57);c=mix(c,s,sand);}
  if(rk>.01){vec2 q=vec2(abs(N.x)>abs(N.z)?w.y:w.x,y);float wp=(a-.5)*6.+(b-.5)*2.,l1=va(vec2((y+wp)*.10,3.)),l2=va(vec2((y+wp)*.45,7.)),l3=va(vec2((y+wp)*1.7,11.)),cr=va(q*vec2(.24,.035)+a*3.),fi=va(q*vec2(1.1,2.9));
    vec3 r=mix(vec3(.50,.215,.12),vec3(.80,.45,.245),smoothstep(.25,.75,l1));r=mix(r,vec3(.88,.68,.46),smoothstep(.66,.82,l2)*.6);r=mix(r,vec3(.36,.15,.10),smoothstep(.34,.20,l2)*.6);r*=(.82+.24*l3)*(.74+.36*cr)*(1.-.10*md*smoothstep(.6,.25,fi))*(1.+(f-.5)*.18*nr);
    r=mix(r,r*vec3(.52,.44,.42),smoothstep(.64,.85,va(q*vec2(.14,.018)+5.))*.6);vec3 t=mix(vec3(.62,.375,.225),vec3(.70,.49,.32),b)*(.80+.2*a+.25*(d-.5)*md+(f-.5)*.2*nr);c=mix(c,mix(t,r,smoothstep(.13,.28,st+(b-.5)*.09+(d-.5)*.06)),rk);}
  c=mix(c,o*(.75+.5*e*nr+.25*(1.-nr)+.25*(d-.5))*mix(vec3(1.),vec3(1.5,1.1,.9),smoothstep(.72,.86,va(w*.6+3.))*md*.6),dk);
  if(salt>.01){vec2 g=w/3.4+va(w*.35)*.7,i=floor(g),p=fract(g);float m1=9.,m2=9.;for(int u=-1;u<=1;u++)for(int v=-1;v<=1;v++){vec2 k=vec2(float(u),float(v));float z=length(k+vec2(h21(i+k),h21(i+k+7.3))-p);if(z<m1){m2=m1;m1=z;}else if(z<m2)m2=z;}
    c=mix(c,o*(.93+.08*a)*(1.+.12*smoothstep(.09,.0,m2-m1)*smoothstep(1.2,.3,px)),salt);}
  return c;}
#endif
/* Isenhalm (js/am/isenhalm.js): snow the wind's been at, blue ice, black sand, and rock wherever it's too steep for any of them */
#ifdef L_IS
vec3 isen(vec3 c,vec2 w,float y,vec3 N,float px){float st=1.-N.y,nr=smoothstep(.45,.06,px),md=smoothstep(2.6,.4,px),ice=smoothstep(.12,.26,c.b-c.r),dk=smoothstep(.40,.24,c.b);
  float a=va(w*.019),b=va(w*.13+3.),d=va(w*.71+7.),e=va(w*3.7),f=va(w*11.);vec3 o=c;
  /* ridges the wind's cut, long ways on to it, scooped on one side */
  vec2 u=w*mat2(.91,-.41,.41,.91);float r1=va(vec2(u.x*.11+d*.25,u.y*.95)),r2=va(vec2(u.x*.55,u.y*3.6+e*.3)),fl=smoothstep(.30,.10,st);
  vec3 s=o*(.955+.05*a+.05*(b-.5));s*=vec3(1.02,1.03,.975);s=mix(s,s*vec3(.83,.90,1.0),(smoothstep(.62,.36,r1)*.42*md+smoothstep(.58,.34,r2)*.22*nr)*fl);s*=1.+(f-.5)*.05*nr+smoothstep(.95,.995,h21(floor(w*75.)))*.16*smoothstep(.012,.004,px);
  s*=1.+.10*smoothstep(.0,.10,st)*(N.x*.35+N.z*.9);s=mix(s,s*vec3(.86,.92,1.),smoothstep(.10,.26,st)*.5);
  /* ice: cracks that go down a long way, and white where it's been scoured */
  if(ice>.01){vec2 g=w/5.5+va(w*.21)*.9,i=floor(g),p=fract(g);float m1=9.,m2=9.;for(int k=-1;k<=1;k++)for(int v=-1;v<=1;v++){vec2 q=vec2(float(k),float(v));float z=length(q+vec2(h21(i+q),h21(i+q+7.3))-p);if(z<m1){m2=m1;m1=z;}else if(z<m2)m2=z;}
    float ck=smoothstep(.055,.0,m2-m1)*smoothstep(1.4,.3,px),v=va(vec2((w.x+w.y)*.55,y*.16)),v2=va(vec2((w.x-w.y)*1.9,y*.5));vec3 t=o*(.80+.26*b+.20*v);t=mix(t,vec3(.80,.90,.95),ck*.6);t=mix(t,vec3(.70,.80,.86),smoothstep(.52,.75,d*.5+a*.5)*.55*(1.-smoothstep(.2,.4,st)));
    t=mix(t,t*vec3(.62,.80,.92),smoothstep(.55,.30,v2)*.6*smoothstep(.12,.35,st));t*=1.+(e-.5)*.12*nr;s=mix(s,t,ice);}
  /* rock, dark and split up and down, with the snow lying along its ledges */
  float tr=smoothstep(.215,.33,st+(b-.5)*.13+(d-.5)*.10)*(1.-ice*.85);
  if(tr>.01){vec2 q=vec2(abs(N.x)>abs(N.z)?w.y:w.x,y);float l1=va(vec2(q.x*.02+4.,(y+a*14.)*.075)),l2=va(vec2(q.x*.10,(y+a*14.)*.42)),cr=va(q*vec2(.30,.045)),fi=va(q*vec2(1.5,.55));
    vec3 r=mix(vec3(.155,.165,.185),vec3(.285,.275,.270),smoothstep(.25,.8,l1));r=mix(r,vec3(.33,.28,.235),smoothstep(.62,.8,va(q*vec2(.05,.03)+9.))*.5);r*=(.62+.55*cr)*(.80+.40*fi*md+.20*(1.-md))*(1.+(f-.5)*.35*nr);
    float lg=smoothstep(.58,.74,l2+(d-.5)*.35*md)*smoothstep(.72,.40,st);r=mix(r,s*.95,lg*.9);r=mix(r,vec3(.52,.60,.68),smoothstep(.70,.9,va(q*vec2(.9,.12)+3.))*.28);s=mix(s,r,tr);}
  s=mix(s,mix(o*(.7+.6*e*nr+.3*(1.-nr)),vec3(.62,.66,.72),smoothstep(.56,.74,va(w*.42+2.)*.6+b*.4)*.75),dk);
  return s;}
#endif
/* the mouths of the nearest tunnels, so no ground comes through into them. A: middle of the box, half its length. B: direction, half width, height */
bool inBore(vec3 p){for(int i=0;i<2;i++){vec3 d=p-uClipA[i].xyz;float f=dot(d.xz,uClipB[i].xy),l=abs(dot(d.xz,vec2(-uClipB[i].y,uClipB[i].x)));if(abs(f)<uClipA[i].w&&l<uClipB[i].z&&d.y-f*uClipS[i]>-.6&&d.y-f*uClipS[i]<uClipB[i].w)return true;}return false;}
`;
const BORE={uClipN:{value:0},uClipS:{value:[0,0]},/* how it climbs */uClipA:{value:[new THREE.Vector4(0,-9e3,0,0),new THREE.Vector4(0,-9e3,0,0)]},uClipB:{value:[new THREE.Vector4(0,1,0,0),new THREE.Vector4(0,1,0,0)]}};
/* oblong holes in the ground, for something going down into it (js/carpark.js): xz of the middle and the way it faces, then half its width and half its length */
const GHOLE={uHoleA:{value:[new THREE.Vector4(0,0,0,1),new THREE.Vector4(0,0,0,1)]},uHoleB:{value:[new THREE.Vector2(-1,-1),new THREE.Vector2(-1,-1)]}};
const GHOLE_FRAG=`uniform vec4 uHoleA[2];uniform vec2 uHoleB[2];
bool inHole(vec3 p){for(int i=0;i<2;i++){vec2 d=p.xz-uHoleA[i].xy;if(abs(dot(d,vec2(uHoleA[i].w,-uHoleA[i].z)))<uHoleB[i].x&&abs(dot(d,uHoleA[i].zw))<uHoleB[i].y)return true;}return false;}
`;
const GROUND_FRAG=`uniform sampler2D uF;varying float vFw;
vec4 ft(float i,float j){return texture2D(uF,(vec2(i,j)+.5)/64.);}
vec3 crop(float k,out float rw){rw=0.;
  ${CROPS.map((c,i)=>`${i?'else ':''}if(k<${c[0].toFixed(3)}){rw=${c[4].toFixed(2)};return vec3(${c[1].toFixed(3)},${c[2].toFixed(3)},${c[3].toFixed(3)});}`).join('\n  ')}
  return vec3(.3,.4,.2);}
`;
const GROUND_COLOR=`
#ifdef L_NV
if(vFw<-.5){vec2 w=vWP.xz;float px=max(length(dFdx(w)),length(dFdy(w))),tr=clamp((diffuseColor.g-diffuseColor.r-.045)/.6,0.,1.);diffuseColor.rgb=alpine(w,vWP.y+(vFw<-2.5?110.:0.),normalize(vNW),clamp(-vFw-(vFw<-2.5?3.:1.),0.,1.),smoothstep(1500.,2100.,distance(w,cameraPosition.xz)),px);
   /* a footpath: snow trodden grey, with the earth coming through and boot marks in it (trails.js puts how much in the red channel) */
   if(tr>0.){float a=vn(w*1.1),b=vn(w*4.7+3.),c=vn(w*13.),k=smoothstep(.30,.62,tr+(a-.5)*.30+(b-.5)*.22);vec3 t=mix(vec3(.50,.515,.55),vec3(.30,.27,.235),smoothstep(.50,.72,a*.6+vn(w*.31+9.)*.5)*(vFw<-2.5?.16:1.))*(.80+.22*b+.20*c);diffuseColor.rgb=mix(diffuseColor.rgb,t,k*.86);}}
 else
#endif
#ifdef L_LAND
 if(vFw<-.1){vec2 w=vWP.xz;float px=max(length(dFdx(w)),length(dFdy(w)));vec3 nw=normalize(vNW),g0=diffuseColor.rgb,g1=g0;
#ifdef L_TT
#ifndef L_AL
  g1=tort(g0,w,vWP.y,nw,px);
#endif
#endif
#ifdef L_TM
  g1=tama(g0,w,vWP.y,nw,px);
#endif
#ifdef L_IS
  g1=isen(g0,w,vWP.y,nw,px);
#endif
#ifdef L_DM
#ifdef L_TT
  if(vWP.x>0.)
#endif
  g1=dalm(g0,w,vWP.y,nw,px);
#endif
#ifdef L_AL
  {vec3 a_=alta(g0,w,vWP.y,nw,px);if(w.y<-36900.){float k_=am(w,va(w*.0007));if(k_>0.)a_=mix(a_,anwild(g0,w,vWP.y,nw,px),k_);}
#ifdef L_DM
  g1=mix(g1,a_,smoothstep(-22100.,-23900.,vWP.z));
#else
  g1=a_;
#endif
  }
#endif
#ifdef L_YU
  {vec3 y_=yunh(g0,w,vWP.y,nw,px,vFw);
#ifdef L_YN
  if(w.y<-36900.&&w.x<61900.){float k_=am(w,va(w*.0007));if(k_>0.){gBmp*=1.-k_;y_=mix(y_,anwild(g0,w,vWP.y,nw,px),k_);}}
#endif
#ifdef L_AL
  g1=mix(g1,y_,smoothstep(55500.,56700.,vWP.x));
#else
  g1=y_;
#endif
  }
#endif
  diffuseColor.rgb=g1*(1.-uRain*.2);}
 else
#endif
#ifdef L_ALD
{vec2 w=vWP.xz;float px=max(length(dFdx(w)),length(dFdy(w)));
  float n1=vn(w*.021),n2=vn(w*.13+4.),n3=vn(w*.9),n4=vn(w*4.3);
  vec3 c=diffuseColor.rgb;
  if(vFw>.01){float u=w.x+60.*sin(w.y/430.)+22.*sin(w.x/190.+1.),v=w.y+70.*sin(w.x/510.+1.3)+20.*sin(w.y/170.);
    float j=floor(v/${FH}.),off=ft(0.,j).b*${FW}.,i=floor((u+off)/${FW}.);vec4 t=ft(i,j);float rw;vec3 f=crop(t.r,rw);
    f*=.86+.28*t.g;f.r+=(t.a-.5)*.05;
    if(rw>0.){float a=(t.a>.5?u:v),q=a/rw;float aa=smoothstep(.55,.12,px/rw);f*=1.+.13*sin(q*6.2832)*aa;
      float tl=abs(mod(a,19.)-9.5);f*=1.-.24*band(tl,.9,.28,px)*(1.-smoothstep(2.,8.,px));}
    else f*=1.+.10*(step(.5,fract((t.a>.5?u:v)/11.))-.5)*step(.55,t.b)*smoothstep(8.,2.,px);
    vec2 e=vec2(min(fract((u+off)/${FW}.),1.-fract((u+off)/${FW}.))*${FW}.,min(fract(v/${FH}.),1.-fract(v/${FH}.))*${FH}.);
    f=mix(vec3(.25,.33,.155),f,smoothstep(1.5,4.5+n2*2.,min(e.x,e.y)));
    c=mix(c,f,vFw);}
  c*=.84+.18*n1+.12*n2;
  c*=1.+((n3-.5)*.20*smoothstep(1.4,.3,px)+(n4-.5)*.26*smoothstep(.3,.05,px));
  c=mix(c,c*vec3(1.09,1.02,.82),smoothstep(.5,.8,vn(w*.006+20.))*.6);
  diffuseColor.rgb=c*(1.-uRain*.22);}
#else
 {}
#endif
`;
/* the photographs over all of it (photo.js): grass, earth, and rock laid against the face where it's steep */
const GROUND_PHOTO=`if(uPhK>.01){vec3 c=diffuseColor.rgb,N=normalize(vNW),n=pow(abs(N),vec3(4.));n/=n.x+n.y+n.z;float M=max(c.r,max(c.g,c.b)),m=min(c.r,min(c.g,c.b)),s=(M-m)/(M+.001);
 float up=1.-N.y,st=smoothstep(.30,.52,up),rk=smoothstep(.10,.26,up),sn=smoothstep(.52,.62,m)*smoothstep(.22,.12,s),gn=smoothstep(-.01,.05,(c.g-c.r)/(M+.001)+.04)*(1.-sn);
 if(st>.02){vec3 k=c;float h=gBp;phM(k,vPH.xy,4,1.-.45*sn);vec3 k2=c;phM(k2,vPH.zy,4,1.-.45*sn);c=mix(c,mix(k,k2,n.x/(n.x+n.z+1e-4)),st);gBp=(gBp-h)*st*.5;}
 if(st<.98){float F=1.-st;if(sn>.02)phM(c,vPH.xz,1,F*sn*.45);if(gn*(1.-sn)>.02)phM(c,vPH.xz,6,F*gn);float e=(1.-gn)*(1.-sn);if(e>.02){phM(c,vPH.xz,5,F*e*(1.-rk));if(rk>.02)phM(c,vPH.xz,12,F*e*rk);}}
 diffuseColor.rgb=c;}`;
/* The painting of eight countries is a great deal of shader, and Windows makes every line of it ready before it draws the first dot: with all eight in one it took a good graphics card forty seconds
   and the game stood still for it (or the card was taken away). So each square of ground has the painting of the countries that are in it and no more. terrainMat and farMat themselves have none, only the
   colours of the corners: they're what a square's made with, and landMat changes it for the right one as it goes into the scene (or, at the latest, when warmWalk in js/gfx.js finds it) */
const groundMat=defs=>worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1}),{key:'ground',defs,photo:GROUND_PHOTO,uniforms:{uRk:ROCKT,uPd:PADT,uF:{value:fieldTex},...BORE,...GHOLE,...YUMS_U},vert:'attribute float aF;varying float vFw;varying vec3 vNW;',vertMain:'vFw=aF;vNW=normal;',frag:ALPINE+GROUND_FRAG+GHOLE_FRAG+'\n#ifdef L_YU\n'+YUMS_GL+'\n#endif\n',last:'\n#ifdef L_YU\n'+YUMS_LAST+'\n#endif\n',color:'if(inBore(vWP)||inHole(vWP))discard;\n'+GROUND_COLOR,emissive:CLIFF_LIT});
const terrainMat=groundMat('#define L_NOCLIFF\n');
const TILES=new Map();
/* how low the skirt round a square of ground hangs at corner k of an edge (m corners, from H[o], st apart). The square next door may be drawn twice as coarsely, and across a gully or
   a ledge its edge is a straight line where this one follows the hill: on a steep mountain that left holes of up to seventy metres with sky in them. So: below everything within 50 m along the edge,
   and more where that's steep (tools/check/seams.cjs measures every one) */
function skirtY(H,k,o,st,m,res){const w=Math.ceil(50/res),h=H[o+k*st];let lo=h,hi=h;for(let q=Math.max(0,k-w);q<=k+w&&q<m;q++){const v=H[o+q*st];if(v<lo)lo=v;if(v>hi)hi=v;}return lo-22-1.3*(hi-lo);}
/* a square of ground, a few rows at a time: the corners go to whoever asks for the next bit */
function*tileSteps(ti,tj,res){
  const n=Math.round(TILE/res)+1,x0=ti*TILE,z0=tj*TILE,nv=NVON&&(tj+1)*TILE<=NV_Z&&!(LANDX.length&&landX(x0+9,z0+9));
  /* (n+2)^2 grid with a skirt ring round the edge to hide seams between detail levels */
  const RX=x0>46000?x0:0,RZ=RX?z0:0;      /* far out east its corners are measured from its own (as ribbon does in net.js) */
  const N2=n+2,pos=new Float32Array(N2*N2*3),col=new Float32Array(N2*N2*3),aF=new Float32Array(N2*N2);const H=new Float32Array(n*n);
  for(let j=0;j<n;j++){if(j%8===7)yield;for(let i=0;i<n;i++)H[j*n+i]=tileH(x0+i*res,z0+j*res,res);}
  for(let j=0;j<N2;j++)for(let i=0;i<N2;i++){if(!i&&j%6===5)yield;
    const ii=clamp(i-1,0,n-1),jj=clamp(j-1,0,n-1),edge=i===0||j===0||i===N2-1||j===N2-1;
    const x=x0+ii*res,z=z0+jj*res,h0=H[jj*n+ii],h=edge?nv?Math.max(h0-res*1.1,Math.min(h0-.5,nvTunTop(x,z,res+3))):Math.min(i===0||i===N2-1?skirtY(H,jj,ii,n,n,res):h0,j===0||j===N2-1?skirtY(H,ii,jj*n,1,n,res):h0):h0,k=(j*N2+i)*3;
    pos[k]=x-RX;pos[k+1]=h;pos[k+2]=z-RZ;
    const hx=H[jj*n+Math.min(n-1,ii+1)]-H[jj*n+Math.max(0,ii-1)],hz=H[Math.min(n-1,jj+1)*n+ii]-H[Math.max(0,jj-1)*n+ii];
    if(nv){if(!edge){nvRaw(x,z);aF[j*N2+i]=-1-nvTree(x,z,h,Math.hypot(hx,hz)/(2*res));}else aF[j*N2+i]=-1.3;continue;}
    const c=colourAt(x,z,H[jj*n+ii],Math.hypot(hx,hz)/(2*res));col[k]=c.r;col[k+1]=c.g;col[k+2]=c.b;{let w=LANDX.length&&landX(x,z)?landFw(landX(x,z),x,z):fieldW(x,z,H[jj*n+ii]);if(w>0){const r=roadAt(x,z);if(r)w*=r.r.cls==='roundabout'&&r.d<25?0:smooth(r.r.half+2,r.r.half+11,r.d);}aF[j*N2+i]=w;}}
  /* close to you, Norvale's ground beside its roads is all in the fine strips (alps.js). The big squares under them hang well down, on corners of their
     own, or they'd come up through every ditch */
  const own=nv&&res<=12.5?new Uint8Array(N2*N2):null,low=new Map();if(own)for(let j=0;j<N2;j++)for(let i=0;i<N2;i++)own[j*N2+i]=nvStrip(x0+clamp(i-1,0,n-1)*res,z0+clamp(j-1,0,n-1)*res)?1:0;
  const sunk=k=>{let q=low.get(k);if(q===undefined)low.set(k,q=N2*N2+low.size);return q;};
  yield;
  const idx=[];for(let j=0;j<N2-1;j++)for(let i=0;i<N2-1;i++){const a=j*N2+i,b=a+1,c=a+N2,d=c+1;if(own&&own[a]&&own[b]&&own[c]&&own[d]){const A=sunk(a),B=sunk(b),C=sunk(c),D=sunk(d);idx.push(A,C,B,B,C,D);continue;}
    /* on a sharp ridge a square cut across it, not along it, sticks up in teeth against the sky: cut it the other way. Only further off, where it's really steep */
    const ya=pos[a*3+1],yb=pos[b*3+1],yc=pos[c*3+1],yd=pos[d*3+1],p=Math.abs(ya-yd),q=Math.abs(yb-yc);if(res>12.5&&q>res*.45&&p<q*.72)idx.push(a,c,d,a,d,b);else idx.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('aF',new THREE.BufferAttribute(aF,1));
  g.setIndex(idx);
  const nor=new Float32Array(N2*N2*3);
  yield;
  for(let j=0;j<N2;j++)for(let i=0;i<N2;i++){const ii=clamp(i-1,0,n-1),jj=clamp(j-1,0,n-1),x=x0+ii*res,z=z0+jj*res;
    const G=nv?nvRaw:groundH,hl=ii>0?H[jj*n+ii-1]:G(x-res,z),hr=ii<n-1?H[jj*n+ii+1]:G(x+res,z),hd=jj>0?H[(jj-1)*n+ii]:G(x,z-res),hu=jj<n-1?H[(jj+1)*n+ii]:G(x,z+res);
    let nx=hl-hr,ny=2*res,nz=hd-hu;const l=Math.hypot(nx,ny,nz);const k=(j*N2+i)*3;nor[k]=nx/l;nor[k+1]=ny/l;nor[k+2]=nz/l;}
  if(low.size){const L=N2*N2+low.size,grow=(A,w)=>{const B=new Float32Array(L*w);B.set(A);for(const[k,q]of low)for(let c=0;c<w;c++)B[q*w+c]=A[k*w+c];return B;},P2=grow(pos,3);
    for(const[k,q]of low){const i=k%N2,j=(k-i)/N2,ii=clamp(i-1,0,n-1),jj=clamp(j-1,0,n-1);let v=1e9;for(let b=Math.max(0,jj-1);b<=Math.min(n-1,jj+1);b++)for(let a=Math.max(0,ii-1);a<=Math.min(n-1,ii+1);a++)v=Math.min(v,H[b*n+a]);P2[q*3+1]=Math.min(pos[k*3+1],v)-.5;}
    g.setAttribute('position',new THREE.BufferAttribute(P2,3));g.setAttribute('color',new THREE.BufferAttribute(grow(col,3),3));g.setAttribute('aF',new THREE.BufferAttribute(grow(aF,1),1));g.setAttribute('normal',new THREE.BufferAttribute(grow(nor,3),3));}
  else g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
  g.computeBoundingSphere();
  const m=new THREE.Mesh(g,terrainMat);m.receiveShadow=true;if(RX){m.position.set(RX,0,RZ);m.updateMatrix();}m.matrixAutoUpdate=false;m.userData={H,n,res,x0,z0};return m;
}
function buildTile(ti,tj,res){const it=tileSteps(ti,tj,res);for(;;){const q=it.next();if(q.done)return q.value;}}
const TWORK=new Map();   /* squares half made: {res,it} */
/* height of the ground as drawn (the mesh, not the sums behind it), so grass sits on it exactly */
function meshH(x,z){const t=TILES.get(Math.floor(x/TILE)+','+Math.floor(z/TILE));if(!t)return null;const{H,n,res,x0,z0}=t.m.userData;
  const fx=(x-x0)/res,fz=(z-z0)/res,i=Math.min(n-2,Math.floor(fx)),j=Math.min(n-2,Math.floor(fz)),a=fx-i,b=fz-j,h00=H[j*n+i],h10=H[j*n+i+1],h01=H[(j+1)*n+i],h11=H[(j+1)*n+i+1];
  return a+b<1?h00+(h10-h00)*a+(h01-h00)*b:h11+(h01-h11)*(1-a)+(h10-h11)*(1-b);}
/* Further off the ground's drawn in bigger squares, and those cut the corner off the top of a cliff: whatever stands on that corner is left hanging in the air. L, what's to stand on
   a tile, without the ones that would. skip(q): the ground's drawn as finely there from any distance. k_: how fussy, 1 for open country, 2 for wooded mountains, where one tree a bit high in a thousand isn't seen */
const GONEUP={n:0};
function*notHung(L,ti,tj,skip,k_){const t=TILES.get(ti+','+tj);if(!t)return L;const{H,n,res,x0,z0}=t.m.userData,C=new Map(),
  at=(i,j,R)=>{if(R>=res)return H[j*(R/res)*n+i*(R/res)];const k=R*1e6+j*1000+i;let v=C.get(k);if(v===undefined)C.set(k,v=tileH(x0+i*R,z0+j*R,R));return v;},
  gap=(q,R)=>{const N=TILE/R,u=(q.x-x0)/R,v=(q.z-z0)/R,i=clamp(Math.floor(u),0,N-1),j=clamp(Math.floor(v),0,N-1),a=u-i,b=v-j,A=at(i,j,R),B=at(i+1,j,R),D=at(i,j+1,R),E=at(i+1,j+1,R);
    return q.y-Math.min(a+b<1?A+(B-A)*a+(D-A)*b:E+(D-E)*(1-a)+(B-E)*(1-b),a>b?A+(B-A)*a+(E-B)*b:A+(D-A)*b+(E-D)*a);};
  const out=[];let k=0;for(const q of L){if(++k%60===0)yield;let bad=false;if(!/bush/.test(q.kind)){const r=Math.max(res,25),g=gap(q,r);if(g>1){const s=Math.min(2,q.size*.35);bad=gap(q,12.5)>(.7+s)*k_||gap(q,25)>(2+s)*k_||gap(q,50)>(6+s)*k_;if(bad&&skip&&skip(q))bad=false;}}if(bad)GONEUP.n++;else out.push(q);}
  return out;}
/* ---- the rest of the kingdom: one coarse sheet for the whole map, seen beyond the streamed tiles ---- */
/* the same for the coarse sheets: the corners of a square's two triangles. a b above, c d below */
function cutSq(pos,a,b,c,d,res){const y=k=>pos[k*3+1],p=Math.abs(y(a)-y(d)),q=Math.abs(y(b)-y(c));return q>res*.3&&p<q*.72?[a,c,d,a,d,b]:[a,c,b,b,c,d];}
const FARN={value:2050};      /* how far out the fine tiles go before the coarse sheet takes over */
const farGround=defs=>worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1}),{key:'far',defs,uniforms:{uRk:ROCKT,uPd:PADT,uF:{value:fieldTex},...BORE,uNear:FARN,...YUMS_U},vertEnd:'{float n=uNear*.3,f=90000.;gl_Position.z=((f+n)*gl_Position.w-2.*f*n)/(f-n);}',vert:'uniform float uNear;attribute float aF;varying float vFw;varying vec3 vNW;',vertMain:'vFw=aF;vNW=normal;',frag:'uniform float uNear;'+ALPINE+GROUND_FRAG+'\n#ifdef L_YU\n'+YUMS_GL+'\n#endif\n',last:'\n#ifdef L_YU\n'+YUMS_LAST+'\n#endif\n',
  color:'if(distance(vWP.xz,cameraPosition.xz)<uNear)discard;\n'+GROUND_COLOR,emissive:CLIFF_LIT,beam:false});
const farMat=farGround('#define L_NOCLIFF\n'),LANDMAT={near:new Map(),far:new Map(),of:new Map([[terrainMat,'near'],[farMat,'far']]),v:new THREE.Vector3()};
/* the defines for a box of the world (x0,x1,z0,z1) whose aF runs from a to b */
function landDefs(x0,x1,z0,z1,a,b){const D=[],has=k=>D.push(k);if(a<-.5)has('NV');if(b>=-.1)has('ALD');
  if(a<-.1&&b>=-.5){has('LAND');if(z1>40000)has('TM');if(z0<-70000)has('IS');if(z0<=40000&&z1>=-70000){if(x0<0)has('TT');if(x1>=0){
      if(x1>55500){has('YU');if(z1>-37950)has('YS');if(z0<-36050)has('YN');}
      if(x0<56700&&z0<-22100){has('AL');has('TT');if(x0<33100&&!D.includes('NV'))has('NV');}if(x0<55500&&z1>-23900)has('DM');}}}
  if(!D.includes('YU'))has('NOCLIFF');return D.sort().map(k=>'#define L_'+k+'\n').join('');}
/* a country's far sheet is painted as that country and nobody else's, right up to the border */
const LANDFAR={dalmalio:'DM LAND NOCLIFF',tortanya:'LAND NOCLIFF TT',altanuur:'AL LAND NOCLIFF NV TT',yunhai:'LAND YN YS YU',tamarrakh:'LAND NOCLIFF TM',isenhalm:'IS LAND NOCLIFF'};
function landMat(o){const w=LANDMAT.of.get(o.material);if(!w)return false;if(typeof w==='function'){o.material=w(o);return true;}const g=o.geometry,P=g.attributes.position,F=g.attributes.aF;if(!P||!P.count)return false;let a=0,b=-9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  o.updateWorldMatrix(true,false);const v=LANDMAT.v,I=o.isInstancedMesh?Math.max(1,o.count):0,m=new THREE.Matrix4();if(F)for(let i=0;i<F.count;i++){const q=F.getX(i);if(q<a)a=q;if(q>b)b=q;}else b=0;
  if(I){for(let i=0;i<I;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);}}
  else{if(!g.boundingBox)g.computeBoundingBox();const B=g.boundingBox;for(const x of[B.min.x,B.max.x])for(const z of[B.min.z,B.max.z]){v.set(x,0,z).applyMatrix4(o.matrixWorld);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);}}
  const X=LANDFAR[o.userData.land],d=X?X.split(' ').map(k=>'#define L_'+k+'\n').join(''):landDefs(x0,x1,z0,z1,a,b),M=LANDMAT[w];let q=M.get(d);if(!q){M.set(d,q=w==='far'?farGround(d):groundMat(d));q.userData.far=w==='far';}o.material=q;return true;}
const landMats=o=>o.traverse(q=>{if(q.isMesh&&LANDMAT.of.has(q.material))landMat(q);});
{const f=scene.add;scene.add=function(...L){for(const o of L)if(o&&o.isObject3D)landMats(o);return f.apply(this,L);};}
/* From a hand's breadth away to 60 km is more than the depth buffer can tell apart: two ridges ten kilometres off, a hundred metres one behind the other, came out at the
   same depth, and which of them you saw changed as you rode. So the far sheets go first, with a depth of their own that begins where they do (proj, above). Then that's
   wiped, and they're put in again, depth and no colour (farD), as everything else in the world will measure itself. Not what's under the sea, though: from the top of Altanuur the bottom of it, a few metres
   down and fifteen kilometres off, came out as near as the water, and lay across it in pale sheets. farAdd() puts a sheet in the world, both ways */
const farD=new THREE.ShaderMaterial({uniforms:{uNear:FARN},colorWrite:false,vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uNear;varying vec3 p;void main(){if(p.y<0.||distance(p.xz,cameraPosition.xz)<uNear)discard;gl_FragColor=vec4(1.);}'});
{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));const m=new THREE.Mesh(g,farD);m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=-59;m.userData.keep=true;m.onBeforeRender=()=>{renderer.state.buffers.depth.setMask(true);renderer.clearDepth();};scene.add(m);}
function farAdd(m){m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=-60;const d=new THREE.Mesh(m.geometry,farD);d.frustumCulled=false;d.matrixAutoUpdate=false;d.renderOrder=-58;scene.add(m,d);}
/* and the sky before any of them. It's a ball three kilometres across, so measured against the depths just put in it was nearer than the mountains, and painted over them:
   all you had of anything further off was its shape, in the colour of the sky under your feet */
sky.renderOrder=-61;
let farSheet=null;      /* lands.js takes it down past the border, where a country has a sheet of its own */
{const S=160,x0=WB.x0-3200,z0=NV_Z,nx=Math.ceil((WB.x1-WB.x0+6400)/S)+1,nz=Math.ceil((WB.z1-NV_Z+3200)/S)+1;       /* Norvale has a sheet of its own (norvale.js) */
 const pos=new Float32Array(nx*nz*3),col=new Float32Array(nx*nz*3),aF=new Float32Array(nx*nz),idx=[];
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*S,z=z0+j*S,k=j*nx+i;let h=rawH(x,z);
   const c=colourAt(x,z,h,0);aF[k]=fieldW(x,z,h);
   for(const f of TER.forest)if(inPoly(x,z,f.P)){h+=9;c.setRGB(.13,.20,.10);break;}            /* tree tops */
   if(x<WB.x0-1500||x>WB.x1+1500||z>WB.z1+1500)h=Math.min(h,natH(x,z));
   pos.set([x,h-2.5,z],k*3);col.set([c.r,c.g,c.b],k*3);
   if(i&&j)idx.push(...cutSq(pos,k-nx-1,k-nx,k-1,k,S));}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('aF',new THREE.BufferAttribute(aF,1));g.setIndex(idx);g.computeVertexNormals();
 farAdd(farSheet=new THREE.Mesh(g,farMat));}
let terrainQueue=0;
/* other modules can stream their own things with the tiles: {build(ti,tj)->Object3D|null}. Built once per tile, removed with it. */
const TILE_HOOKS=[];
/* keep tiles near (cx,cz) built; nearer ones finer. Spends at most `ms` milliseconds a frame (at least one tile) so riding stays smooth. */
function updateTerrain(cx,cz,ms){
  ms=ms||6;const t0=performance.now();/* among mountains the ground itself goes further out than what stands on it, so a peak doesn't change shape in front of you */
  const near=2600,hi=cz<NV_Z+1500||LANDX.length&&landX(cx,cz)?1:0,R=hi&&GFX.q>=1?4100:near;FARN.value=lerp(FARN.value,R-550,terrainQueue>4&&R-550>FARN.value?0:.05);
  const ti0=Math.floor((cx-R)/TILE),ti1=Math.floor((cx+R)/TILE),tj0=Math.floor((cz-R)/TILE),tj1=Math.floor((cz+R)/TILE);
  const want=[],fine=LANDX.length&&(landX(cx,cz)||0).fine;
  for(let tj=tj0;tj<=tj1;tj++)for(let ti=ti0;ti<=ti1;ti++){
    const mx=(ti+.5)*TILE,mz=(tj+.5)*TILE,d=Math.hypot(mx-cx,mz-cz);if(d>R)continue;
    if((mx<WB.x0-1500||mx>WB.x1+1500||mz<WB.z0-1500||mz>WB.z1+1500)&&!(LANDX.length&&landX(mx,mz)))continue;
    const res=fine&&d<560?6.25:d<900?12.5:d<1700||mz<NV_Z&&d<3000?25:50;want.push([d,ti,tj,res]);}
  want.sort((a,b)=>a[0]-b[0]);const keep=new Set();
  let did=0;const over=()=>did>0&&performance.now()-t0>ms;
  for(const[d,ti,tj,res]of want){const k=ti+','+tj;keep.add(k);if(over())continue;let t=TILES.get(k);
    if(!t||t.res!==res){let w=TWORK.get(k),q;if(!w||w.res!==res)TWORK.set(k,w={res,it:tileSteps(ti,tj,res)});do{q=w.it.next();did++;}while(!q.done&&!over());if(!q.done)continue;TWORK.delete(k);const m=q.value;scene.add(m);if(t){scene.remove(t.m);t.m.geometry.dispose();t.m=m;t.res=res;}else{t={m,res,extras:[]};TILES.set(k,t);}did++;}
    if(d>near)continue;
    /* what stands on the tile goes in one layer at a time, so no single frame has to build a whole town */
    if(!landReady(landOf((ti+.5)*TILE,(tj+.5)*TILE)))continue;      /* nothing goes up on it before its country's there (js/lands.js) */
    /* build() gives the thing itself, or, for the big ones, a generator that gets there in steps */
    while(t.extras.length<TILE_HOOKS.length&&!over()){let o;did++;if(t.it){const q=t.it.next();if(!q.done)continue;o=q.value;t.it=null;}else{o=TILE_HOOKS[t.extras.length].build(ti,tj);if(o&&typeof o.next==='function'){t.it=o;continue;}}if(o)scene.add(o);t.extras.push(o);}}
  if(TWORK.size)for(const k of TWORK.keys())if(!keep.has(k))TWORK.delete(k);
  for(const[k,t]of TILES)if(!keep.has(k)){scene.remove(t.m);t.m.geometry.dispose();
    for(const o of t.extras||[])if(o){scene.remove(o);o.dispatchEvent({type:'removed'});o.traverse(c=>{if(c.isInstancedMesh)c.dispose&&c.dispose();if(c.userData.own)c.geometry.dispose();});}
    TILES.delete(k);}
  terrainQueue=want.filter(w=>{const t=TILES.get(w[1]+','+w[2]);return!t||t.res!==w[3]||w[0]<=near&&t.extras.length<TILE_HOOKS.length;}).length;
}

/* ---------- water: the sea follows the camera; rivers and tarns are ribbons and discs ---------- */
/* how deep it is off Dalmalio (dmland.js fills it in): turquoise over the sand, out to deep blue. Red is the depth, 0 to 16 m */
const DMSEA={value:new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1,THREE.RGBAFormat)};DMSEA.value.needsUpdate=true;
/* aWk: 0 still water, 1 a river (aR: metres across and along it), 3 the sea */
const waterMat=waterFX(new THREE.MeshPhongMaterial({color:0xffffff}),{key:'water',uniforms:{uDmD:DMSEA},vert:'attribute vec2 aR;varying vec2 vR;',vertMain:'vR=aR;',frag:'uniform sampler2D uDmD;varying vec2 vR;',
  how:`{float d=wtDepth(),b=.55+.9*uWw;vec2 w=vWP.xz;
   if(vWk>2.5){vec3 sh=vec3(.17,.36,.33),dp=vec3(.030,.118,.150);float ap=2.6;
    /* off Dalmalio there's a chart of its own (dmland.js), and the water's the colour people go there for. It stops at the edges: past them it's deep */
    if(vWP.x>30000.){float k=smoothstep(30000.,31600.,vWP.x),D=texture2D(uDmD,clamp((w-vec2(30000.,-22000.))/vec2(17000.,25500.),0.,1.)).r*16.;vec2 oC=max(vec2(30000.,-22000.)-w,w-vec2(46000.,3500.));D=mix(D,16.,smoothstep(-300.,0.,max(oC.x,oC.y)));D+=(vn(w*.05)-.5)*min(D,3.)*.7;d=mix(d,min(d,D),k);if(d>39.)d=mix(d,D,k);sh=mix(sh,vec3(.27,.70,.64),k);dp=mix(dp,vec3(.012,.17,.31),k);ap=mix(ap,5.,k);}
    wtLook(vWt,vec4(.15,.24,.20,.15)*b,sh,dp,ap,d,0.);}
   else if(vWk>.5)wtLook(vec2(vR.x,vR.y-uTime*.9),vec4(0.,.035,.060,.060),vec3(.24,.27,.15),vec3(.050,.085,.062),1.5,d,0.);
   else wtLook(vWt+uTime*vec2(.05,.03),vec4(0.,.045,.08,.075)*(.7+.6*uWw),vec3(.17,.24,.17),vec3(.028,.070,.075),1.9,d,0.);}`});
/* out to where the camera stops: at twenty-two kilometres you could see the edge of it from the top of Altanuur, and a dark band of nothing past that */
const seaMesh=new THREE.Mesh(seaGrid(),waterMat);seaMesh.frustumCulled=false;seaMesh.position.y=0;scene.add(seaMesh);
for(const r of RIVERS){
  const pos=[],idx=[],aR=[];let s=0;
  for(let i=0;i<r.pts.length;i++){if(i)s+=Math.hypot(r.pts[i][0]-r.pts[i-1][0],r.pts[i][1]-r.pts[i-1][1]);aR.push(-r.hw-7,s,r.hw+7,s);const a=r.pts[Math.max(0,i-1)],b=r.pts[Math.min(r.pts.length-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
    const p=r.pts[i],y=r.lev[i];pos.push(p[0]-dz*(r.hw+7),y,p[1]+dx*(r.hw+7),p[0]+dz*(r.hw+7),y,p[1]-dx*(r.hw+7));
    if(i)idx.push(2*i-2,2*i,2*i-1,2*i-1,2*i,2*i+1);   /* facing up */}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aR',new THREE.Float32BufferAttribute(aR,2));g.setAttribute('aWk',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3).fill(1),1));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,waterMat);scene.add(m);}
for(const l of TER.lakes){const s=new THREE.Shape(l.P.map(p=>new THREE.Vector2(p[0],-p[1])));const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(g,waterMat);m.position.y=(l.lev??natH(l.cx,l.cz)-2);scene.add(m);}
