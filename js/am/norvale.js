/* ---------- Norvale: the lie of the land and the road network ----------
   Everything north of the border, z < -20000. Drawn up in MAPDATA.norvale (tools/make_map.py): valleys with a height and a
   width, and mountains wherever there's no valley. Its roads are put into ROADS after every Aldmoor road is finished, and
   its places, depots and shops after all of Aldmoor's, so nothing at home moves.
   nvRaw(x,z)     the natural ground, before any road or railway is cut into it
   nvGround(x,z)  the ground as you stand on it: cuttings, banks and platforms included
   norvaleRoads() called by net.js once Aldmoor's own roads have their heights */
const NVD=MAPDATA.norvale;
/* ---- valleys ---- */
const nvUp=(a,b)=>(b[2]-a[2])/(Math.hypot(b[0]-a[0],b[1]-a[1])*KM)>.12?0:1;
const NVV=[];for(const v of NVD.valleys)for(let i=1;i<v.length;i++){const a=v[i-1],b=v[i],ax=a[0]*KM,az=-a[1]*KM,dx=b[0]*KM-ax,dz=-b[1]*KM-az,l2=dx*dx+dz*dz;NVV.push({ax,az,dx,dz,l2,h0:a[2],dh:b[2]-a[2],w0:a[3],dw:b[3]-a[3],L:Math.sqrt(l2),st:Math.abs(b[2]-a[2])/Math.sqrt(l2),
  /* how far the floor runs on past each end: all round where the valley bends, hardly at all where it stops or meets a steep climb */
  c0:i>1?nvUp(v[i-1],v[i-2]):.35,c1:i<v.length-1?nvUp(b,v[i+1]):.35});}
const NVL=NVD.lakes.map(l=>{const P=polyW(l.poly),X=P.map(p=>p[0]),Z=P.map(p=>p[1]);return{name:l.name,lev:l.level,P,melts:l.name==='Varnsee',bb:[Math.min(...X)-110,Math.max(...X)+110,Math.min(...Z)-110,Math.max(...Z)+110]};});
/* gradient noise, about -1 to 1: its folds run on as ridges, where the plain sort makes rings */
const _gdir=new Float32Array(512);for(let i=0;i<256;i++){const a=hash2(i*7+3,i*13+5)*Math.PI*2;_gdir[i*2]=Math.cos(a);_gdir[i*2+1]=Math.sin(a);}
const _gprm=new Uint8Array(512);{for(let i=0;i<256;i++)_gprm[i]=i;for(let i=255;i>0;i--){const j=Math.floor(hash2(i,77)*(i+1)),t=_gprm[i];_gprm[i]=_gprm[j];_gprm[j]=t;}for(let i=0;i<256;i++)_gprm[i+256]=_gprm[i];}
function gnoise(x,z){const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*fx*(fx*(fx*6-15)+10),v=fz*fz*fz*(fz*(fz*6-15)+10),I=i&255,J=j&255,A=_gprm[I]+J,B=_gprm[I+1]+J;
  const g=(h,a,b)=>_gdir[h*2]*a+_gdir[h*2+1]*b,a=g(_gprm[A&511],fx,fz),b=g(_gprm[B&511],fx-1,fz),c=g(_gprm[(A+1)&511],fx,fz-1),d=g(_gprm[(B+1)&511],fx-1,fz-1);
  return(a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*1.5;}
/* mountains: sharp ridges, with smaller ones branching off them and smooth hollows between. 0 to about 1 */
function ridges(x,z){let s=0,a=.54,w=1,f=1;for(let k=0;k<6;k++){let n=1-Math.abs(gnoise(x*f+k*17.3,z*f-k*9.1));n*=n;n*=w;w=clamp(n*1.9,0,1);s+=n*a;a*=.47;f*=2.07;}return s;}
/* what nvRaw found on the way: e, how far up a valley side (0 on the floor); st, how steep the floor itself is; sd, on a lake */
const NVI={e:0,st:0,ice:null,sd:0};
/* the Varnsee is water in summer (FX.thaw, js/seasons.js): the ground under it goes down for feet and wheels, and waterAt knows it's there */
const VARNSEE=NVL.find(l=>l.melts),nvOpen=()=>FX.thaw.value>.55;
const nvWater=(x,z)=>{const l=VARNSEE;return l&&nvOpen()&&x>l.bb[0]&&x<l.bb[1]&&z>l.bb[2]&&z<l.bb[3]&&inPoly(x,z,l.P)?l.lev:null;};
/* the ski run: its line, and the height of its middle, always downhill */
const SKI=(()=>{const s=MAPDATA.ski;if(!s)return null;const L=s.piste.map(WP),cv=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'),n=Math.ceil(cv.getLength()/10),pts=cv.getSpacedPoints(n).map(v=>({x:v.x,z:v.z,y:0})),
  X=pts.map(p=>p.x),Z=pts.map(p=>p.z);return{pts,half:s.half,lift:s.lift.map(WP),ready:false,bb:[Math.min(...X)-90,Math.max(...X)+90,Math.min(...Z)-90,Math.max(...Z)+90]};})();
function skiAt(x,z){const b=SKI&&SKI.bb;if(!b||x<b[0]||x>b[1]||z<b[2]||z>b[3])return null;let bd=1e12,bi=0,bt=0;const P_=SKI.pts;
  for(let i=1;i<P_.length;i++){const a=P_[i-1],c=P_[i],dx=c.x-a.x,dz=c.z-a.z;let t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz);t=t<0?0:t>1?1:t;const ex=a.x+t*dx-x,ez=a.z+t*dz-z,d=ex*ex+ez*ez;if(d<bd){bd=d;bi=i;bt=t;}}
  return{i:bi,t:bt,d:Math.sqrt(bd),y:lerp(P_[bi-1].y,P_[bi].y,bt)};}
let NVBARE=false;      /* true while roads work out their heights: a ridge they'll tunnel through isn't there yet */
const NVR=NVD.ridges.map(g=>({a:WP(g.line[0]),b:WP(g.line[1]),h:g.h,w:g.w}));
function nvAlp(x,z){
  let V=1e9,e=1e9,st=0,T=-1e9;
  for(let i=0;i<NVV.length;i++){const s=NVV[i];const T0=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2,t=T0<0?0:T0>1?1:T0;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,fl=s.h0+t*s.dh,D2=ex*ex+ez*ez;if(fl>=V&&D2>9e6)continue;
    const w=s.w0+t*s.dw,c=T0<0?s.c0:T0>1?s.c1:1;let d=Math.sqrt(D2)-w;if(c<1){const al=(T0<0?-T0:T0-1)*s.L,la=Math.sqrt(Math.max(0,D2-al*al));d=Math.hypot(Math.max(0,al-c*w),Math.max(0,la-w));}const T1=fl+120+.55*clamp(d,0,340)-.7*Math.max(0,d-560);if(T1>T)T=T1;let h=d<=0?fl:fl+(d<260?.0015*d*d:.78*(d-130));
    if(d>60&&fl+(h-fl)*.6<V){d*=1+.2*smooth(60,300,d)*gnoise(x/760+i*3.7,z/760-i*1.9);h=fl+(d<260?.0015*d*d:.78*(d-130));}   /* no two sides of a valley alike */
    if(h<V)V=h;if(d<e){e=d;st=s.st;}}      /* e is to the nearest floor of any valley, so nothing jumps where two meet */
  NVI.e=e;NVI.st=st;
  const a=smooth(0,460,e);
  let h=V+(fbm(x/260+3,z/260,2)-.37)*11;
  if(a>0){const wx=x+gnoise(x/1900,z/1900)*420,wz=z+gnoise(x/1900+40,z/1900)*420,R=ridges(wx/2900+.7,wz/2900+3.2),top=Math.max(330+1010*R,T-60+R*430);
    const k=170,q=clamp(.5+.5*(top-h)/k,0,1);h=top+(h-top)*q-k*q*(1-q);h+=a*((R-.42)*210+(ridges(x/430,z/430+5)-.45)*46+(vnoise(x/62,z/62)-.5)*9);}
  for(const g of NVR){if(NVBARE)break;const q=segDist(x,z,g.a,g.b);if(q.d<g.w)h+=g.h*(g.h<0?smooth(g.w,g.w*.18,q.d):smooth(g.w,g.w*.1,q.d)*(.85+.3*vnoise(x/45,z/45)))*smooth(0,.12,q.t)*smooth(1,.88,q.t);}
  return h;}
function nvRaw(x,z){
  let h=nvAlp(x,z);NVI.ice=null;
  if(SKI&&SKI.ready){const s=skiAt(x,z);if(s&&s.d<SKI.half+55)h=lerp(h,s.y,smooth(SKI.half+55,SKI.half+4,s.d));}
  for(const l of NVL){if(x<l.bb[0]||x>l.bb[1]||z<l.bb[2]||z>l.bb[3])continue;const sd=polySD(x,z,l.P);if(sd>-110){h=sd>0?l.lev:lerp(l.lev+.35,h,smooth(0,110,-sd));if(sd>0){NVI.ice=l;NVI.sd=sd;}}}
  /* the first kilometre over the border comes up out of Aldmoor's own hills */
  if(z>NV_Z-1500)h=lerp(natH(x,z),h,smooth(0,1500,NV_Z-z));
  return landLean&&x>24000?h+landLean(x,z):h;}
if(SKI){const P_=SKI.pts;for(const p of P_)p.y=nvAlp(p.x,p.z);
  for(let k=0;k<30;k++)for(let i=1;i<P_.length-1;i++)P_[i].y=(P_[i-1].y+P_[i+1].y+P_[i].y*2)/4;for(let i=1;i<P_.length;i++)P_[i].y=Math.min(P_[i].y,P_[i-1].y-.35);SKI.ready=true;let s=0;for(let i=0;i<P_.length;i++){if(i)s+=Math.hypot(P_[i].x-P_[i-1].x,P_[i].z-P_[i-1].z);P_[i].s=s;}SKI.len=s;}

/* ---- what's cut into it: every stretch of road and railway in the open, by 60 m cell ---- */
const NVG=new Map(),NVS=[],NV_C=60,nvKey=(a,b)=>(a+400)*4096+b+1200;
function nvCut(a,b,half,tun,br){const s={ax:a.x,az:a.z,ay:a.y,dx:b.x-a.x,dz:b.z-a.z,dy:b.y-a.y,half,tun:!!tun,br:!!br};s.l2=s.dx*s.dx+s.dz*s.dz||1;{const q=NVS[NVS.length-1];if(q&&!q.br&&!q.tun&&!s.br&&!s.tun&&Math.abs(q.ax+q.dx-a.x)+Math.abs(q.az+q.dz-a.z)<.1)s.j0=q.j1=true;}NVS.push(s);const pad=half+58;
  for(let i=Math.floor((Math.min(a.x,b.x)-pad)/NV_C);i<=Math.floor((Math.max(a.x,b.x)+pad)/NV_C);i++)for(let j=Math.floor((Math.min(a.z,b.z)-pad)/NV_C);j<=Math.floor((Math.max(a.z,b.z)+pad)/NV_C);j++){const k=nvKey(i,j);let l=NVG.get(k);if(!l)NVG.set(k,l=[]);l.push(s);}}
/* the ground is held between a bank falling away and a cutting rising from every road near by. m: how far out from the edge it's
   kept down under the road: 2 m to stand on, more for the ground mesh, whose big triangles would otherwise come up through it */
const NV_UP=1.25,NV_DN=1.05;
const nvSnowy=y=>smooth(100,240,y);
function nvHeld(x,z,h,m){const l=NVG.get(nvKey(Math.floor(x/NV_C),Math.floor(z/NV_C)));if(!l)return h;let hi=1e9,lo=-1e9,cap=1e9,near=1e9,ny=0,nb=0,pe=1e9,py=0;
  for(let i=0;i<l.length;i++){const s=l[i];if(s.sl&&SLOFF||s.gh&&!SLOFF)continue;let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,d2=ex*ex+ez*ez,R=s.half+58;if(d2>R*R)continue;const e=Math.sqrt(d2)-s.half,y=s.ay+t*s.dy-.24;
    if(s.br){if(e<1.2&&y+.14<cap)cap=y+.14;continue;}      /* under a viaduct the ground is left alone, short of coming through the deck */
    if(s.tun){if(e<(m>5?m+3:3))lo=Math.max(lo,y+8.6);continue;}      /* the big triangles of the ground mesh reach further, so they're held up further out */
    if(e<near){near=e;ny=y;nb=s.half;}if(s.pv&&e<pe){pe=e;py=y;}const u=e<m?y:y+NV_UP*(e-2);if(u<hi)hi=u;const b=y-NV_DN*Math.max(0,e-1.6);if(b>lo&&e<50)lo=b;if(e<m&&y<cap)cap=y;}
  h=Math.min(Math.max(lo,Math.min(h,hi)),cap);if(m>5&&near<m+1)h-=(m<20?.8:1.3)*smooth(m+1,m-5,near);
  /* beside the road, the snow the plough has pushed up */
  else if(m<5&&near<3)h=lerp(ny+.2+.5*nvSnowy(ny)*smooth(.7,1.35,near)*smooth(2.9,1.8,near)*smooth(3,3.6,pe),h,smooth(2,3,near));
  /* a town's pavement is swept: no bank on it, and the ground stays under the slabs */if(m<5&&pe<3.7)h=Math.min(h,py+.24+lerp(.06,.6,smooth(3.1,3.7,pe)));
  return h;}
/* the lowest anything of the ground's may hang here: just over the roof of a tunnel, if there's one below */
function nvTunTop(x,z,m){const l=NVG.get(nvKey(Math.floor(x/NV_C),Math.floor(z/NV_C)));let top=-1e9;if(l)for(const s of l){if(!s.tun)continue;let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;if(Math.hypot(s.ax+t*s.dx-x,s.az+t*s.dz-z)-s.half<m)top=Math.max(top,s.ay+t*s.dy+8.2);}return top;}
/* how far it is to the edge of the nearest road or railway in Norvale (negative on it), or 60 */
function nvEdge(x,z){const l=NVG.get(nvKey(Math.floor(x/NV_C),Math.floor(z/NV_C)));let m=60;if(l)for(let i=0;i<l.length;i++){const s=l[i];if(s.tun||s.sl&&SLOFF||s.gh&&!SLOFF)continue;let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,e=Math.sqrt(ex*ex+ez*ez)-s.half;if(e<m)m=e;}return m;}
/* places with a finer sheet of ground of their own, for walking about on (alps.js draws them): {x,z,r, core: how far out it's anything but smooth}.
   The big tiles and the strips beside the roads are sunk out of sight beneath them. m: how far their corners are apart, more or less */
const NVFINE=[];
function nvFine(x,z,m){let s=0;for(const p of NVFINE){const d=Math.hypot(x-p.x,z-p.z);if(d<p.r)s=Math.max(s,.5*smooth(p.r-2,p.r-3-m,d)+1.5*smooth(p.core+m,p.core,d));}return s;}
/* the footpaths above Tindal (trails.js): (x,z,h,m) -> the ground with them cut into it, m as in nvGround */
let nvTrail=null;
/* is it well inside the strips of ground drawn beside the roads (alps.js)? They reach 34 m from the edge, and stop
   square across it where a road ends, or goes into a tunnel or on to a viaduct (j0, j1: another piece carries on from this end) */
function nvStrip(x,z){const l=NVG.get(nvKey(Math.floor(x/NV_C),Math.floor(z/NV_C)));if(l)for(let i=0;i<l.length;i++){const s=l[i];if(s.tun||s.br)continue;let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;if(t<0&&!s.j0||t>1&&!s.j1)continue;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,R=s.half+30;if(ex*ex+ez*ez<R*R)return true;}return false;}
let _nvp=[],_nvpn=-1;
function nvGround(x,z,m){
  let h=nvRaw(x,z);const ice=NVI.ice;if(roadFlatten===null)return h;
  if(_nvpn!==PADS.length){_nvpn=PADS.length;_nvp=PADS.filter(p=>p.z<NV_Z+100);}
  for(const p of _nvp){if(p.sl&&SLOFF)continue;const dx=x-p.x,dz=z-p.z,d2=dx*dx+dz*dz;if(d2>(p.r+45)*(p.r+45))continue;const e=Math.max(0,Math.sqrt(d2)-p.r);h=clamp(h,p.h-e*1.1,p.h+e*1.2);}
  if(m&&ice)return h-1.1-nvFine(x,z,m);if(ice&&ice.melts&&nvOpen())return h-Math.min(2.4,.10+.16*NVI.sd);
  h=nvHeld(x,z,h,m||2);if(m)h-=nvFine(x,z,m);if(m>5)h-=grubSink(x,z);   /* js/grubenau.js: the mine has finer ground of its own */
  return nvTrail?nvTrail(x,z,h,m):h;}
/* how much of a wood stands at a spot (0 to 1): on the valley sides, thinning out towards the tree line */
function nvTree(x,z,h,sl){const e=NVI.e,st=NVI.st;if(NVI.ice)return 0;const s=Math.max(smooth(10,170,e),smooth(.07,.15,st)*.8);
  return smooth(.40,.56,fbm(x/380+5,z/380+2,2)/.75*.62+.30*s)*smooth(760,560,h+80*(vnoise(x/170,z/170)-.5))*smooth(1.35,.85,sl);}

/* ---- roads ---- */
const NVROADS=[],PORTALS=[];
/* the closest line to t that never climbs faster than g[i] and goes through the pins {i,y} */
function nvGrade(t,ds,g,pins){const n=t.length,G=[0];for(let i=1;i<n;i++)G.push(G[i-1]+ds[i]*Math.min(g[i],g[i-1]));const c=t.slice();for(const p of pins)for(let i=0;i<n;i++)c[i]=clamp(c[i],p.y-Math.abs(G[i]-G[p.i]),p.y+Math.abs(G[i]-G[p.i]));
  const U=c.slice(),L=c.slice();for(let i=1;i<n;i++){U[i]=Math.max(U[i],U[i-1]-(G[i]-G[i-1]));L[i]=Math.min(L[i],L[i-1]+(G[i]-G[i-1]));}for(let i=n-2;i>=0;i--){U[i]=Math.max(U[i],U[i+1]-(G[i+1]-G[i]));L[i]=Math.min(L[i],L[i+1]+(G[i+1]-G[i]));}
  return c.map((_,i)=>(U[i]+L[i])/2);}
function nvProfile(P_,g,L,pins,step){const ds=P_.map((p,i)=>i?p.s-P_[i-1].s:0);let h=nvGrade(P_.map(p=>p.t),ds,g,pins);const k=Math.pow(STEP/step,1);
  h=easeProfile(h,L*k,pins);return h;}
const NVSTEP=5;
/* the big road north: a dual carriageway from the motorway junction, round Larch Cross and over the border. The old A5 is cut
   short north of the village and turned to join it */
function layA5(){const D=NVD.a5,J=JUNCS.find(j=>j.n===4),old=ROADS.find(r=>r.name==='A5'&&r.pts[r.n-1].z<NV_Z);if(!D||!J||!old)return;
  for(const l of DG.values())for(let k=l.length-2;k>=0;k-=2)if(l[k]===old)l.splice(k,2);DONE.splice(DONE.indexOf(old),1);
  const curve=L=>{const cv=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');return cv.getSpacedPoints(Math.ceil(cv.getLength()/STEP)).map(v=>({x:v.x,z:v.z}));};
  const L=D.road.map(WP),side=(L[0][0]-J.P[0])*J.L[0]+(L[0][1]-J.P[1])*J.L[1]>=0?1:-1,c=J.C[side],l=Math.hypot(L[0][0]-c[0],L[0][1]-c[1]);L.unshift([c[0]+(L[0][0]-c[0])/l*J.RAD,c[1]+(L[0][1]-c[1])/l*J.RAD]);
  const r={name:'A5',cls:'dual',pts:curve(L),half:RC.dual.half,pri:RC.dual.pri,express:true};remeasure(r);for(const p of r.pts){p.lim=110;p.ped=false;}
  /* the old road, as it was as far as the cut, then round to the new one */
  const[cx,cz]=WP(D.cut);let k=0,bd=1e12;old.pts.forEach((p,i)=>{const d=(p.x-cx)**2+(p.z-cz)**2;if(d<bd){bd=d;k=i;}});const a=old.pts[k-6],b=old.pts[k],T=curve([[a.x,a.z],[b.x,b.z],...D.join.map(WP)]).filter(p=>p.z<b.z-4);
  old.pts=old.pts.slice(0,k+1).concat(T.map(p=>({...b,x:p.x,z:p.z,y:undefined})));remeasure(old);
  const lay=(r,from,g,L0,pins)=>{const n=r.n,t=boxSmooth(r.pts.map((p,i)=>i<=from?p.y:rawH(p.x,p.z)),4),ds=r.pts.map((p,i)=>i?p.s-r.pts[i-1].s:0);let h=null;const lb=r.pts.map(p=>{const q=riverAt(p.x,p.z);return q&&q.d<q.r.hw+14?q.r.lev[q.i]+2.6:-1e9;}),held=new Set();
    for(let it=0;it<20;it++){h=easeProfile(nvGrade(t,ds,r.pts.map(()=>g),pins),L0,pins);let w=-1,wd=.05;h.forEach((v,i)=>{if(lb[i]-v>wd&&!held.has(i)){wd=lb[i]-v;w=i;}});if(w<0)break;held.add(w);pins.push({i:w,y:lb[w]});}
    r.pts.forEach((p,i)=>{if(i>from)p.y=h[i];});};
  const m=heightOnDone(r.pts[0].x,r.pts[0].z,30),e=r.n-1;lay(r,-1,.045,700,m?[{i:0,y:m.y},{i:1,y:m.y}]:[]);markDone(r);ROADS.push(r);
  const n=old.n-1,j=heightOnDone(old.pts[n].x,old.pts[n].z,30),pins=[];for(let i=0;i<=k-12;i++)pins.push({i,y:old.pts[i].y});if(j)for(let q=0;q<=Math.ceil((j.r.half+1)/STEP);q++)pins.push({i:n-q,y:j.y});lay(old,k-12,.06,300,pins);markDone(old);}
/* a stretch of road laid again another way, [km east, km north, height] every 20 m, from one of its points to another. Every point outside
   that stays exactly as it was, and with it the lanes, houses and kennels further up */
const NVWAS=[];      /* [road, its points as they were, as they are, where the change begins, where it ended, where it ends] */
function nvClimb(r,C){const was=r.pts.slice(),near=c=>{const[x,z]=WP(c);let b=0,bd=1e12;r.pts.forEach((p,i)=>{const d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=i;}});return b;},a=near(C[0]),b=near(C[C.length-1]),
    cv=new THREE.CatmullRomCurve3(C.map(c=>{const[x,z]=WP(c);return new THREE.Vector3(x,c[2],z);}),false,'centripetal'),n=(C.length-1)*4;cv.arcLengthDivisions=C.length*12;
  for(const l of DG.values())for(let k=l.length-2;k>=0;k-=2)if(l[k]===r)l.splice(k,2);DONE.splice(DONE.indexOf(r),1);
  r.pts.splice(a+1,b-a-1,...cv.getSpacedPoints(n).slice(1,n).map(v=>({x:v.x,y:v.y,z:v.z,ped:false,br:false,hp:false})));remeasure(r);const e=a+n,P_=r.pts;
  /* it comes round into the old road: no corner where they meet */
  {const m=14,A=P_[e-m],B=P_[e],F=P_[e+2],l=Math.hypot(F.x-B.x,F.z-B.z),D=B.s-A.s,bx=(F.x-B.x)/l,bz=(F.z-B.z)/l;for(let i=1;i<m;i++){const p=P_[e-m+i],t=(p.s-A.s)/D,t2=t*t,t3=t2*t,h0=2*t3-3*t2+1,h1=(t3-2*t2+t)*D,h2=3*t2-2*t3,h3=(t3-t2)*D;p.x=h0*A.x+h1*A.tx+h2*B.x+h3*bx;p.z=h0*A.z+h1*A.tz+h2*B.z+h3*bz;}remeasure(r);}
  for(let i=a-2;i<=e+2;i++){const p=P_[i],f=P_[i-3],g=P_[i+3];p.k=Math.acos(clamp(f.tx*g.tx+f.tz*g.tz,-1,1))/(g.s-f.s);p.cv=Math.sign(f.tx*g.tz-f.tz*g.tx);p.t=nvRaw(p.x,p.z);}
  for(let i=a+1;i<e;i++){if(P_[i].k<.022)continue;let j=i,t=0;while(j<e&&P_[j].k>.016){t+=P_[j].k*NVSTEP;j++;}if(t>1.9)for(let q=i;q<=j;q++)P_[q].hp=true;i=j;}
  for(let i=a+1;i<e;i++)P_[i].lim=P_.slice(i-10,i+11).some(p=>p.hp||p.k>.012)?50:80;markDone(r);NVWAS.push([r,was,P_,a,b,e]);}
/* the wild animals chose their places before that, and stay in them: the land and the road as they were, for as long as this is on (alpwild.js) */
function nvWas(on){SLOFF=on;for(const w of NVWAS){const[r,was,now,a,b,e]=w;r.pts=on?was:now;r.n=r.pts.length;
    if(on){w.g=[];for(let i=a+1;i<=b;i++){nvCut(was[i-1],was[i],r.half,false,false);w.g.push(NVS.pop());}}
    else{const G=new Set(w.g);for(const[k,l]of NVG){const q=l.filter(s=>!G.has(s));if(q.length<l.length){if(q.length)NVG.set(k,q);else NVG.delete(k);}}}}}
const nvTunnelName=(r,p)=>p.z<-29000?'Tindal Tunnel':'Klarsee Tunnel';
function norvaleRoads(){
  NVON=true;
  for(const p of NVD.places){const[x,z]=WP(p.at);PLACES.push({...p,x,z,R:p.r*KM,base:nvRaw(x,z)});}
  layA5();
  for(const r of ROADS)if(r.name==='A5')for(let i=1;i<r.n;i++)if(r.pts[i].z<NV_Z+150)nvCut(r.pts[i-1],r.pts[i],r.half);
  for(const d of NVD.roads){
    const L=(d.laid||d.line).map(WP),rc=RC[d.class],st=d.class==='street',step=st?8:NVSTEP;let out=[];
    if(L.length<3){const[a,b]=L,n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step);for(let k=0;k<=n;k++)out.push({x:lerp(a[0],b[0],k/n),z:lerp(a[1],b[1],k/n)});}
    else{const cv=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');cv.arcLengthDivisions=L.length*24;out=cv.getSpacedPoints(Math.ceil(cv.getLength()/step)).map(v=>({x:v.x,z:v.z}));}
    const r={name:d.name,cls:d.class,pts:out,nv:true,half:rc.half,pri:rc.pri,tunnel:!!d.tunnel,town:d.town,land:'norvale'};remeasure(r);
    /* how tight each bit is, for the speed limit and the easier gradient round a hairpin */
    r.pts.forEach((p,i)=>{const a=r.pts[Math.max(0,i-3)],b=r.pts[Math.min(r.n-1,i+3)],q=clamp(a.tx*b.tx+a.tz*b.tz,-1,1);p.k=Math.acos(q)/Math.max(1,b.s-a.s);p.cv=Math.sign(a.tx*b.tz-a.tz*b.tx);p.ped=false;p.br=false;});
    /* a hairpin is a bend tighter than about 30 m that goes most of the way round */
    r.pts.forEach(p=>p.hp=false);for(let i=0;i<r.n;i++){if(r.pts[i].k<.03)continue;let j=i,a=0;while(j<r.n-1&&r.pts[j].k>.02){a+=r.pts[j].k*step;j++;}if(a>1.9&&!st)for(let q=i;q<=j;q++)r.pts[q].hp=true;i=j;}
    const slow=r.pts.map(p=>p.hp||p.k>.012);
    for(let i=0;i<r.n;i++){const p=r.pts[i],pl=PLACES.find(q=>q.land&&Math.hypot(p.x-q.x,p.z-q.z)<q.R*(q.type==='town'?1:.95));let bend=false;for(let q=Math.max(0,i-10);q<=Math.min(r.n-1,i+10);q++)if(slow[q]){bend=true;break;}
      p.lim=st?30:pl?50:bend?50:d.lim||rc.lim;}
    ROADS.push(r);NVROADS.push(r);}
  /* a road that ends on another ends exactly on its centre line, neither short of it nor out on the far side. The other one is
     then eased nearly flat for a car's length or two there, so the side road's end can lie on it (nvJoinFlat) */
  const joins=new Map();for(const r of NVROADS){if(r.tunnel)continue;for(const e of[0,1]){let b=null,bd=11;const E=r.pts[e?r.n-1:0];
    for(const o of NVROADS){if(o===r||o.pri<r.pri)continue;for(let k=1;k<o.n;k++){const a=o.pts[k-1],c=o.pts[k];if(Math.abs(a.x-E.x)>30||Math.abs(a.z-E.z)>30)continue;const q=segDist(E.x,E.z,[a.x,a.z],[c.x,c.z]);if(q.d<bd-.01){bd=q.d;b={o,s:lerp(a.s,c.s,q.t),x:lerp(a.x,c.x,q.t),z:lerp(a.z,c.z,q.t)};}}}
    if(!b)continue;const mid=b.s>12&&b.s<b.o.len-12;
    if(mid&&bd>.25){const L=e?r.pts.slice().reverse():r.pts.slice(),sd=p=>{let m=1e9;for(let k=1;k<b.o.n;k++){const a=b.o.pts[k-1],c=b.o.pts[k];if(Math.abs(a.x-p.x)>40||Math.abs(a.z-p.z)>40)continue;m=Math.min(m,segDist(p.x,p.z,[a.x,a.z],[c.x,c.z]).d);}return m;};
      /* gone past it: the ends that are out on the other side come off */
      let cut=0;for(let k=0;k<4&&k<L.length-4;k++)if(sd(L[k+1])<sd(L[k]))cut=k+1;const P=L[cut];let q=null,qd=1e9;for(let k=1;k<b.o.n;k++){const a=b.o.pts[k-1],c=b.o.pts[k];const g=segDist(P.x,P.z,[a.x,a.z],[c.x,c.z]);if(g.d<qd){qd=g.d;q={s:lerp(a.s,c.s,g.t),x:lerp(a.x,c.x,g.t),z:lerp(a.z,c.z,g.t)};}}
      if(L.length-cut>4){L.splice(0,cut);L[0]={...L[0],x:q.x,z:q.z};b.s=q.s;if(e)L.reverse();r.pts=L;remeasure(r);}}
    if(mid){let l=joins.get(b.o);if(!l)joins.set(b.o,l=[]);l.push([b.s,r.half]);}}}
  /* heights: each meets the ones already done */
  for(const r of NVROADS.slice().sort((a,b)=>b.pri-a.pri)){const st=r.cls==='street',pins=[];
    NVBARE=true;for(const p of r.pts)p.t=nvRaw(p.x,p.z);NVBARE=false;
    r.pts.forEach((p,i)=>{const e=i===0||i===r.n-1,m=heightOnDone(p.x,p.z,e?25:p.s<24||p.s>r.len-24?16:st?9:4);if(m&&(e||m.d<m.r.half+(st?3:0)||(p.s<24||p.s>r.len-24)&&m.d<m.r.half+(st?9:5)))pins.push({i,y:m.y});});
    if(r.tunnel){const a=pins.length?pins[0].y:r.pts[0].t,b=r.pts[r.n-1].t;r.pts.forEach(p=>p.t=lerp(a,b,p.s/r.len));}
    const g=r.pts.map(p=>p.hp?.05:st?.09:r.cls==='dual'?.05:r.cls==='a'?.062:.083),h=nvProfile(r.pts,g,st?160:190,pins,r.len/(r.n-1));
    r.pts.forEach((p,i)=>p.y=h[i]);
    for(const[s0,w]of joins.get(r)||[]){const at=s=>{let k=1;while(k<r.n-1&&r.pts[k].s<s)k++;const a=r.pts[k-1],b=r.pts[k];return[lerp(h[k-1],h[k],(s-a.s)/(b.s-a.s)),(b.y-a.y)/(b.s-a.s)];},[y0,g0]=at(s0),i0=w+7;let R=70;for(const p of pins)R=Math.min(R,Math.abs(r.pts[p.i].s-s0)-1);if(R<i0+14||Math.abs(g0)<.02)continue;
      const g1=Math.sign(g0)*.015;for(const p of r.pts){const d=p.s-s0;if(Math.abs(d)<R)p.y=lerp(y0+g1*d,p.y,smooth(i0,R,Math.abs(d)));}}
    markDone(r);}
  for(const d of NVD.roads)if(d.climb)nvClimb(NVROADS.find(r=>r.name===d.name),d.climb);
  /* through a ridge: the stretch with 11 m or more of rock over it becomes a tunnel, a road of its own like the motorway's */
  for(const r of NVROADS.slice()){if(r.tunnel||r.cls==='street')continue;const deep=r.pts.map(p=>nvRaw(p.x,p.z)-p.y>11);let i=deep.indexOf(true);if(i<0)continue;let j=i,bad=0;for(let k=i;k<r.n&&bad<12;k++)if(deep[k]){j=k;bad=0;}else bad++;
    if((j-i)*NVSTEP<70||Math.max(...r.pts.slice(i,j+1).map(p=>nvRaw(p.x,p.z)-p.y))<30||i<8||j>r.n-9||r.pts.slice(i,j+1).some(p=>p.hp))continue;
    const cut=(a,b,t)=>{const q={...r,pts:r.pts.slice(a,b+1).map(p=>({...p,lim:t?Math.min(p.lim,80):p.lim})),tunnel:t,name:t?r.name+' '+nvTunnelName(r,r.pts[(i+j)>>1]):r.name};remeasure(q);return q;},L=[cut(0,i,false),cut(i,j,true),cut(j,r.n-1,false)];
    ROADS.splice(ROADS.indexOf(r),1,...L);NVROADS.splice(NVROADS.indexOf(r),1,...L);}
  /* where the ground falls right away beneath it, a road goes over on a viaduct instead of a bank */
  for(const r of NVROADS){if(r.tunnel||r.cls==='street')continue;let i=0;while(i<r.n){if(r.pts[i].y-nvRaw(r.pts[i].x,r.pts[i].z)<9){i++;continue;}let a=i,b=i;while(b<r.n-1&&r.pts[b+1].y-nvRaw(r.pts[b+1].x,r.pts[b+1].z)>=5)b++;while(a>0&&r.pts[a-1].y-nvRaw(r.pts[a-1].x,r.pts[a-1].z)>=5)a--;
      if(b-a>=5&&!r.pts.slice(a,b+1).some(p=>p.hp))for(let k=a;k<=b;k++)r.pts[k].br=true;i=b+1;}}
  /* a dual carriageway narrows to an ordinary road over its last 110 m (the same r.taper as in net.js) */
  for(const r of NVROADS.slice()){if(r.cls!=='dual'||r.tunnel)continue;const q=r.pts[r.n-1],m=22;if(r.n<m*3||!NVROADS.some(o=>o.cls==='a'&&Math.hypot(o.pts[0].x-q.x,o.pts[0].z-q.z)<12))continue;
    const t={...r,cls:'a',half:RC.a.half,pri:RC.a.pri,pts:r.pts.slice(r.n-1-m).map(p=>({...p,lim:80})),taper:[r.half,RC.a.half],wide:r.half};remeasure(t);r.pts=r.pts.slice(0,r.n-m);remeasure(r);ROADS.push(t);NVROADS.splice(NVROADS.indexOf(r)+1,0,t);}
  for(const r of NVROADS)for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];nvCut(a,b,r.taper?halfAt(r,i,.5):r.half,r.tunnel,a.br&&b.br);if(r.cls==='street')NVS[NVS.length-1].pv=true;if(NVWAS.some(w=>w[0]===r&&i>w[3]&&i<=w[5]))NVS[NVS.length-1].sl=true;}
  for(const r of NVROADS)if(r.tunnel)for(const e of[0,1]){const p=r.pts[e?r.n-1:0],s=e?-1:1;PORTALS.push({x:p.x,z:p.z,y:p.y,tx:p.tx*s,tz:p.tz*s,hw:r.half+1.6,hh:r.half>8?8.6:6.6,road:r});}
  nvHomeLanes();      /* js/nvhomes.js: after every other road, so none of them moves */
  sledBed();          /* js/am/sledtrack.js: the sled dogs' track, which isn't a road */
  railBed();soon({far:'norvale'},nvFar);
}
/* ---- the railway's bed: {pts:[{x,y,z,s,tx,tz,tun}], len, half, tunnels:[[s0,s1]]}. No track is laid here ---- */
const RAIL={pts:[],len:0,half:4.5,tunnels:[],bb:null};
function railBed(){const R=MAPDATA.rail;if(!R)return;RAIL.half=R.half;const cv=new THREE.CatmullRomCurve3(R.line.map(WP).map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');cv.arcLengthDivisions=600;
  const r={pts:cv.getSpacedPoints(Math.ceil(cv.getLength()/10)).map(v=>({x:v.x,z:v.z}))};remeasure(r);const P_=RAIL.pts=r.pts;RAIL.len=r.len;
  const raw=P_.map(p=>rawH(p.x,p.z)),n=P_.length,y0=raw[10]+.2,y1=raw[n-14]+.3;
  /* close to the ground outside, and one even climb from end to end of the long tunnel */
  let a=raw.findIndex(v=>v>110),b=n-1-raw.slice().reverse().findIndex(v=>v>150);a-=4;const g=P_.map(()=>.026),t=P_.map((p,i)=>i<=a||i>=b?raw[i]:lerp(raw[a],y1+5,(i-a)/(b-a)));
  const h=nvProfile(P_.map((p,i)=>(p.t=t[i],p)),g,760,[{i:0,y:y0},{i:20,y:y0},{i:n-26,y:y1},{i:n-1,y:y1}],r.len/(n-1));P_.forEach((p,i)=>{p.y=h[i];p.tun=false;});
  let s=-1;for(let i=0;i<n;i++){const deep=raw[i]-P_[i].y>15;if(deep&&s<0)s=i;if(s>=0&&(!deep&&!raw.slice(i,i+60).some((v,k)=>v-P_[i+k].y>15)||i===n-1)){for(let k=s;k<=i;k++)P_[k].tun=true;RAIL.tunnels.push([P_[s].s,P_[i].s]);for(const e of[0,1]){const p=P_[e?i:s],q=e?-1:1;PORTALS.push({x:p.x,z:p.z,y:p.y,tx:p.tx*q,tz:p.tz*q,hw:4.4,hh:7.4,rail:true});}s=-1;}}
  /* where it would stand on a high bank it goes over on a viaduct */
  for(let i=0;i<n;i++){if(P_[i].tun||P_[i].br||P_[i].y-raw[i]<9)continue;let a=i,b=i;while(a>0&&P_[a-1].y-raw[a-1]>=5)a--;while(b<n-1&&!P_[b+1].tun&&P_[b+1].y-raw[b+1]>=5)b++;for(let k=a;k<=b;k++)P_[k].br=true;}
  for(let i=1;i<n;i++)nvCut(P_[i-1],P_[i],RAIL.half,P_[i-1].tun&&P_[i].tun,P_[i-1].br&&P_[i].br);
  const X=P_.map(p=>p.x),Z=P_.map(p=>p.z);RAIL.bb=[Math.min(...X)-60,Math.max(...X)+60,Math.min(...Z)-60,Math.max(...Z)+60];}
/* distance from the middle of the railway, or a big number: so nothing is planted or built on it */
function railDist(x,z){const a=railDist1(RAIL,x,z);return RAIL2.bb?Math.min(a,railDist1(RAIL2,x,z)):a;}
function railDist1(R,x,z){const b=R.bb;if(!b||x<b[0]||x>b[1]||z<b[2]||z>b[3])return 1e6;
  if(!R.grid||R.gn!==R.pts.length){R.gn=R.pts.length;R.grid=new Map();for(let i=1;i<R.pts.length;i++){const a=R.pts[i-1],c=R.pts[i];if(a.tun&&c.tun)continue;const u=Math.floor(a.x/90),v=Math.floor(a.z/90);for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const k=(u+p)*4096+v+q;let l=R.grid.get(k);if(!l)R.grid.set(k,l=[]);l.push(i);}}}
  const l=R.grid.get(Math.floor(x/90)*4096+Math.floor(z/90));let m=1e12;if(l)for(const i of l){const a=R.pts[i-1],c=R.pts[i],q=segDist(x,z,[a.x,a.z],[c.x,c.z]).d;if(q<m)m=q;}return m;}
function railAt(s){const RAIL=railOf(s);s-=RAIL.base;let i=clamp(Math.floor(s/RAIL.len*(RAIL.pts.length-1)),0,RAIL.pts.length-2);const a=RAIL.pts[i],b=RAIL.pts[i+1],t=clamp((s-a.s)/(b.s-a.s),0,1);return{x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t),tx:lerp(a.tx,b.tx,t),tz:lerp(a.tz,b.tz,t),tun:a.tun&&b.tun};}
/* clear of the piste, the lift and the railway by m metres? */
function nvClear(x,z,m){if(railDist(x,z)<RAIL.half+m)return false;if(!SKI)return true;const s=skiAt(x,z);if(s&&s.d<SKI.half+m)return false;const[a,b]=SKI.lift;return segDist(x,z,a,b).d>7+m;}

/* ---- the mountains beyond the streamed tiles, on one finer sheet than Aldmoor's ---- */
let nvSheet=null;function*nvFar(){const S=110,x0=WB.x0-3300,z1=NV_Z+S,nx=Math.ceil((WB.x1-WB.x0+6600)/S)+1,nz=Math.ceil((NV_Z-WB.z0+3300+S)/S)+1,N=nx*nz,pos=new Float32Array(N*3),col=new Float32Array(N*3).fill(.7),aF=new Float32Array(N),nor=new Float32Array(N*3),H=new Float32Array(N),idx=new Uint32Array((nx-1)*(nz-1)*6);let q=0;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*S,z=z1-j*S,k=j*nx+i;H[k]=z>=NV_Z?rawH(x,z)-4:nvRaw(x,z);{/* past where there's any ground to stand on it goes down to the sea, or it stops like a slice of cake */const e=Math.max(WB.x0-1500-x,WB.z0-1500-z);if(e>0)H[k]=lerp(H[k],-60,smooth(0,1700,e));}pos[k*3]=x;pos[k*3+2]=z;if(z<NV_Z&&x>12000)aF[k]=-1-nvTree(x,z,H[k],.5);else aF[k]=-1;if(!i&&j%12===0)yield;}
  yield;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(!i&&j%30===29)yield;const k=j*nx+i,a=H[j*nx+Math.max(0,i-1)],b=H[j*nx+Math.min(nx-1,i+1)],c=H[Math.max(0,j-1)*nx+i],d=H[Math.min(nz-1,j+1)*nx+i];const X=a-b,Y=2*S,Z=d-c,l=Math.hypot(X,Y,Z);nor[k*3]=X/l;nor[k*3+1]=Y/l;nor[k*3+2]=Z/l;
    pos[k*3+1]=H[k]+(aF[k]<-1.45?7:0)-2.5;if(i&&j){const C=cutSq(pos,k-nx-1,k-nx,k-1,k,S);for(let t=0;t<6;t+=3){idx[q++]=C[t];idx[q++]=C[t+2];idx[q++]=C[t+1];}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('aF',new THREE.BufferAttribute(aF,1));g.setIndex(new THREE.BufferAttribute(idx,1));
  nvSheet=new THREE.Mesh(g,farMat);for(const L of LANDSUNK)sheetSink(L);farAdd(nvSheet);}
