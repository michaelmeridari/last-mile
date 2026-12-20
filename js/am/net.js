/* ---------- Aldmoor: the road network ----------
   Roads come from MAPDATA, plus what the map only sketches: town street grids, motorway
   junctions (an overbridge, two roundabouts and four slip roads each) and services spurs.
   Every road is resampled every ~8 m with a height profile that follows the land, snaps to
   the roads it meets, climbs over the motorway where it crosses, and runs level through tunnels.
   roadAt(x,z) answers "which road am I on, how high is it, what's the limit". */
const RC={
  motorway:{half:14,lim:110,pri:9,win:360,grade:.04},
  ring:{half:8,lim:50,pri:7,win:160,grade:.06},
  roundabout:{half:5.5,lim:30,pri:8,win:0,grade:1},
  bridge:{half:5.5,lim:50,pri:8,win:0,grade:1},
  slip:{half:4.5,lim:60,pri:8,win:0,grade:1},
  a:{half:5.5,lim:90,pri:6,win:170,grade:.07},
  pad:{half:22,lim:15,pri:6,win:0,grade:1},
  b:{half:4.5,lim:70,pri:5,win:120,grade:.09},
  lane:{half:3.2,lim:50,pri:4,win:80,grade:.12},
  street:{half:4.5,lim:30,pri:3,win:60,grade:.1},
  pedestrian:{half:5,lim:10,pri:2,win:60,grade:.1},
  promenade:{half:3.5,lim:15,pri:2,win:40,grade:.1}};
const ROADS=[];
function addRoadW(name,cls,pts,o){const r={name,cls,pts:pts.map(p=>({x:p[0],z:p[1]})),...(o||{})};ROADS.push(r);return r;}

/* ---------- 1. roads from the map ---------- */
for(const r of MAPDATA.roads){
  if(r.name==='Aldbury street')continue;                       /* the city gets a finer grid below */
  addRoadW(r.name,r.class,r.line.map(WP),{tunnel:!!r.tunnel,bypass:!!r.bypass,closed:r.class==='ring'});
}
/* ---------- 2. town street grids ---------- */
const PEDS=MAPDATA.areas.filter(a=>a.type==='pedestrian').map(a=>polyW(a.poly));
function gridStreets(p,spacing,radius,ang){
  const co=Math.cos(ang),si=Math.sin(ang),n=Math.floor(radius/spacing);
  for(const axis of[0,1])for(let k=-n;k<=n;k++){
    const off=k*spacing,half=Math.sqrt(Math.max(0,radius*radius-off*off));if(half<120)continue;
    const pts=[];for(let t=-half;t<=half;t+=20){const u=axis?off:t,v=axis?t:off;pts.push([p.x+u*co-v*si,p.z+u*si+v*co]);}
    /* drop bits in the sea */
    let run=[];const flush=()=>{if(run.length>4)addRoadW(p.name+' street','street',run,{town:p.name});run=[];};
    for(const q of pts){if(rawH(q[0],q[1])<1.6)flush();else run.push(q);}flush();
  }
}
for(const p of PLACES){
  if(p.type==='city')gridStreets(p,200,p.R*.74,.0);
  else if(p.type==='town')gridStreets(p,170,p.R*.55,.35);
}

/* ---------- 3. motorway junctions ---------- */
const MW=ROADS.filter(r=>r.cls==='motorway');
function nearestOn(r,x,z){let best=null,bd=1e12;for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],q=segDist(x,z,[a.x,a.z],[b.x,b.z]);if(q.d<bd){bd=q.d;best={i,t:q.t,d:q.d,x:lerp(a.x,b.x,q.t),z:lerp(a.z,b.z,q.t),dx:b.x-a.x,dz:b.z-a.z};}}
  if(best){const l=Math.hypot(best.dx,best.dz)||1;best.dx/=l;best.dz/=l;}return best;}
function mwDirAt(x,z){let best=null;for(const r of MW){const q=nearestOn(r,x,z);if(!best||q.d<best.d)best=q;}return best;}
function bez(a,b,c,d,n){const out=[];for(let k=0;k<=n;k++){const t=k/n,u=1-t;out.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]);}return out;}
const JUNCS=[];
for(const J of MAPDATA.junctions){
  const[jx,jz]=WP(J.at),q=mwDirAt(jx,jz),d=[q.dx,q.dz],L=[q.dz,-q.dx];      /* L: the left of +d traffic */
  const P=[q.x,q.z],RAD=24,B=14+12+RAD;
  const C={1:[P[0]+L[0]*B,P[1]+L[1]*B],[-1]:[P[0]-L[0]*B,P[1]-L[1]*B]};
  const j={n:J.n,name:J.name,P,d,L,C,RAD,roads:[]};JUNCS.push(j);
  for(const s of[1,-1]){const c=C[s],pts=[];for(let k=0;k<=36;k++){const a=k/36*Math.PI*2;pts.push([c[0]+Math.cos(a)*RAD,c[1]+Math.sin(a)*RAD]);}
    j.roads.push(addRoadW('J'+J.n+' roundabout','roundabout',pts,{closed:true,junc:j}));}
  j.roads.push(addRoadW('J'+J.n+' '+J.name+' bridge','bridge',[[C[-1][0]+L[0]*RAD,C[-1][1]+L[1]*RAD],[C[1][0]-L[0]*RAD,C[1][1]-L[1]*RAD]],{junc:j}));
  /* slips: traffic keeps left, so +d traffic uses the +L side */
  for(const s of[1,-1]){const c=C[s],dd=[d[0]*s,d[1]*s],ln=[L[0]*s,L[1]*s];
    const off=[P[0]-dd[0]*420+ln[0]*9,P[1]-dd[1]*420+ln[1]*9],ent=[c[0]-dd[0]*RAD,c[1]-dd[1]*RAD];
    j.roads.push(addRoadW('J'+J.n+' exit','slip',bez(off,[off[0]+dd[0]*180+ln[0]*4,off[1]+dd[1]*180+ln[1]*4],[ent[0]-dd[0]*120,ent[1]-dd[1]*120],ent,30),{junc:j,mwEnd:0}));
    const ex=[c[0]+dd[0]*RAD,c[1]+dd[1]*RAD],on=[P[0]+dd[0]*420+ln[0]*9,P[1]+dd[1]*420+ln[1]*9];
    j.roads.push(addRoadW('J'+J.n+' entry','slip',bez(ex,[ex[0]+dd[0]*120,ex[1]+dd[1]*120],[on[0]-dd[0]*180+ln[0]*4,on[1]-dd[1]*180+ln[1]*4],on,30),{junc:j,mwEnd:1}));}
}
/* hook ordinary roads into each junction: roads passing through are split, ends go to the roundabout on their side */
for(const j of JUNCS){
  for(const r of ROADS.slice()){
    if(r.junc||r.cls==='motorway'||r.cls==='street')continue;
    let ki=-1,kd=1e9;r.pts.forEach((p,i)=>{const d=Math.hypot(p.x-j.P[0],p.z-j.P[1]);if(d<kd){kd=d;ki=i;}});
    if(kd>130)continue;
    const pieces=[];if(ki>0)pieces.push(r.pts.slice(0,ki+1).reverse());if(ki<r.pts.length-1)pieces.push(r.pts.slice(ki));
    /* each piece runs away from the junction; trim the bit by the motorway and land it on a roundabout */
    const keep=[];
    for(const pc of pieces){const far=pc[pc.length-1],side=((far.x-j.P[0])*j.L[0]+(far.z-j.P[1])*j.L[1])>=0?1:-1,c=j.C[side];
      const rest=pc.filter(p=>Math.hypot(p.x-c[0],p.z-c[1])>j.RAD+40&&((p.x-j.P[0])*j.L[0]+(p.z-j.P[1])*j.L[1])*side>j.RAD);
      if(!rest.length)continue;
      const f=rest[0],dx=f.x-c[0],dz=f.z-c[1],dl=Math.hypot(dx,dz)||1,att={x:c[0]+dx/dl*j.RAD,z:c[1]+dz/dl*j.RAD};
      keep.push([att,...rest].reverse());}
    if(!keep.length)continue;
    ROADS.splice(ROADS.indexOf(r),1);
    keep.forEach(k=>addRoadW(r.name,r.cls,k.map(p=>[p.x,p.z]).reverse(),{bypass:r.bypass}));
  }
}
/* ---------- 4. motorway services: a car park beside the carriageway with its own slips ---------- */
const SERVICES=[];
for(const p of MAPDATA.pois.filter(p=>p.type==='services')){
  const[sx,sz]=WP(p.at),q=mwDirAt(sx,sz),d=[q.dx,q.dz],L=[q.dz,-q.dx];
  const side=((sx-q.x)*L[0]+(sz-q.z)*L[1])>=0?1:-1,dd=[d[0]*side,d[1]*side],ln=[L[0]*side,L[1]*side];
  const cx=q.x+ln[0]*90,cz=q.z+ln[1]*90;
  const pad=addRoadW(p.name,'pad',[[cx-dd[0]*70,cz-dd[1]*70],[cx+dd[0]*70,cz+dd[1]*70]],{svc:true});
  const off=[q.x-dd[0]*380+ln[0]*9,q.z-dd[1]*380+ln[1]*9],a=[cx-dd[0]*70,cz-dd[1]*70];
  addRoadW(p.name+' entry','slip',bez(off,[off[0]+dd[0]*150,off[1]+dd[1]*150],[a[0]-dd[0]*110,a[1]-dd[1]*110],a,26),{mwEnd:0,svcPad:pad});
  const b=[cx+dd[0]*70,cz+dd[1]*70],on=[q.x+dd[0]*380+ln[0]*9,q.z+dd[1]*380+ln[1]*9];
  addRoadW(p.name+' exit','slip',bez(b,[b[0]+dd[0]*110,b[1]+dd[1]*110],[on[0]-dd[0]*150,on[1]-dd[1]*150],on,26),{mwEnd:1,svcPad:pad});
  SERVICES.push({name:p.name,x:cx,z:cz,dx:dd[0],dz:dd[1],nx:ln[0],nz:ln[1],note:p.note,pad});
}

/* ---------- 5. resample every road (curves smoothed, grids straight) ---------- */
const STEP=8;
for(const r of ROADS){
  const straight=r.cls==='street'||r.cls==='bridge'||r.cls==='pad'||r.cls==='slip'||r.cls==='roundabout';
  let out=[];
  if(straight||r.pts.length<3){
    for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/STEP));
      for(let k=(i>1?1:0);k<=n;k++)out.push({x:lerp(a.x,b.x,k/n),z:lerp(a.z,b.z,k/n)});}
  } else {
    const cv=new THREE.CatmullRomCurve3(r.pts.map(p=>new THREE.Vector3(p.x,0,p.z)),!!r.closed,'centripetal');
    const n=Math.max(2,Math.ceil(cv.getLength()/STEP));out=cv.getSpacedPoints(n).map(v=>({x:v.x,z:v.z}));
  }
  r.pts=out;r.n=out.length;const rc=RC[r.cls];r.half=rc.half;r.pri=rc.pri;
  let s=0;for(let i=0;i<out.length;i++){if(i)s+=Math.hypot(out[i].x-out[i-1].x,out[i].z-out[i-1].z);out[i].s=s;
    const a=out[Math.max(0,i-1)],b=out[Math.min(out.length-1,i+1)];let dx=b.x-a.x,dz=b.z-a.z;const l=Math.hypot(dx,dz)||1;out[i].tx=dx/l;out[i].tz=dz/l;}
  r.len=s;
  /* speed limits, slower in towns; streets inside pedestrian areas become pedestrian */
  for(const p of out){let lim=rc.lim;
    const town=PLACES.find(pl=>Math.hypot(p.x-pl.x,p.z-pl.z)<pl.R);
    if(town&&(r.cls==='a'||r.cls==='b'||r.cls==='lane'))lim=Math.min(lim,town.type==='village'?40:r.cls==='a'?50:40);
    p.lim=lim;p.ped=(r.cls==='street')&&PEDS.some(P=>inPoly(p.x,p.z,P));}
}
/* split streets into road and pedestrian runs */
for(const r of ROADS.slice()){if(r.cls!=='street'||!r.pts.some(p=>p.ped))continue;
  ROADS.splice(ROADS.indexOf(r),1);let run=[r.pts[0]];
  const push=(rs,ped)=>{if(rs.length<2)return;const nr={...r,cls:ped?'pedestrian':'street',pts:rs.map(p=>({...p}))};nr.half=RC[nr.cls].half;nr.pri=RC[nr.cls].pri;
    const s0=rs[0].s;nr.pts.forEach(p=>{p.s-=s0;if(ped)p.lim=10;});nr.n=rs.length;nr.len=nr.pts[nr.n-1].s;ROADS.push(nr);};
  for(let i=1;i<r.pts.length;i++){if(r.pts[i].ped!==r.pts[i-1].ped){run.push(r.pts[i]);push(run,r.pts[i-1].ped);run=[r.pts[i]];}else run.push(r.pts[i]);}
  push(run,run[run.length-1].ped);}

/* slips were laid out against the map's coarse motorway line; now the motorway is a smooth curve,
   pull each slip's motorway end onto the carriageway edge (9 m out) and ease the rest of it across */
for(const r of ROADS){if(r.cls!=='slip'||r.mwEnd===undefined)continue;
  const e=r.mwEnd===0?r.pts[0]:r.pts[r.n-1],far=r.mwEnd===0?r.pts[r.n-1]:r.pts[0];let best=null,bd=1e9;
  for(const m of MW)for(let k=1;k<m.n;k++){const a=m.pts[k-1],b=m.pts[k],q=segDist(e.x,e.z,[a.x,a.z],[b.x,b.z]);if(q.d<bd){bd=q.d;const tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz)||1;best={x:lerp(a.x,b.x,q.t),z:lerp(a.z,b.z,q.t),nx:tz/l,nz:-tx/l};}}
  if(!best)continue;const sd=((far.x-best.x)*best.nx+(far.z-best.z)*best.nz)>=0?1:-1;
  const tx=best.x+best.nx*sd*9,tz=best.z+best.nz*sd*9,dx=tx-e.x,dz=tz-e.z,span=Math.min(220,r.len*.8);
  for(const p of r.pts){const ds=r.mwEnd===0?p.s:r.len-p.s;if(ds<span){const w=smooth(span,0,ds);p.x+=dx*w;p.z+=dz*w;}}
  /* keep the rest of the slip on its own side of the smoothed motorway: 9 m out where it merges, clear of the carriageway beyond */
  {const mwNear=(x,z)=>{let b=null,bd=1e9;for(const m of MW)for(let k=1;k<m.n;k++){const a=m.pts[k-1],c=m.pts[k];if(Math.abs(a.x-x)>500)continue;const q=segDist(x,z,[a.x,a.z],[c.x,c.z]);if(q.d<bd){bd=q.d;const l=Math.hypot(c.x-a.x,c.z-a.z)||1;b={x:lerp(a.x,c.x,q.t),z:lerp(a.z,c.z,q.t),nx:(c.z-a.z)/l,nz:-(c.x-a.x)/l};}}return b;};
   for(let pass=0;pass<2;pass++)for(const p of r.pts){const ds=r.mwEnd===0?p.s:r.len-p.s,m=mwNear(p.x,p.z);if(!m)continue;
     const off=(p.x-m.x)*m.nx*sd+(p.z-m.z)*m.nz*sd,req=9+11*smooth(0,160,ds);
     if(off<req&&Math.hypot(p.x-tx,p.z-tz)<span+400){const push=req-off;p.x+=m.nx*sd*push;p.z+=m.nz*sd*push;}}
   for(let it=0;it<3;it++)for(let i=1;i<r.pts.length-1;i++){const a=r.pts[i-1],b=r.pts[i+1],p=r.pts[i];p.x=(a.x+b.x+2*p.x)/4;p.z=(a.z+b.z+2*p.z)/4;}}
  let acc=0;const P_=r.pts;for(let i=0;i<P_.length;i++){if(i)acc+=Math.hypot(P_[i].x-P_[i-1].x,P_[i].z-P_[i-1].z);P_[i].s=acc;
    const a=P_[Math.max(0,i-1)],b=P_[Math.min(P_.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;P_[i].tx=(b.x-a.x)/l;P_[i].tz=(b.z-a.z)/l;}r.len=acc;}

/* ---------- 6. height profiles ---------- */
function boxSmooth(h,w){if(w<2)return h.slice();const n=h.length,o=new Array(n);let acc=0,q=[];
  const half=Math.floor(w/2);for(let i=0;i<n;i++){let s=0,c=0;for(let k=Math.max(0,i-half);k<=Math.min(n-1,i+half);k++){s+=h[k];c++;}o[i]=s/c;}return o;}
function gradeLimit(h,step,g){const n=h.length,m=step*g;for(let i=1;i<n;i++)h[i]=clamp(h[i],h[i-1]-m,h[i-1]+m);for(let i=n-2;i>=0;i--)h[i]=clamp(h[i],h[i+1]-m,h[i+1]+m);return h;}
/* nearest sample on a finished road */
const DONE=[],DG=new Map(),DG_S=60;
function markDone(r){DONE.push(r);for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];
  for(let gx=Math.floor(Math.min(a.x,b.x)/DG_S);gx<=Math.floor(Math.max(a.x,b.x)/DG_S);gx++)for(let gz=Math.floor(Math.min(a.z,b.z)/DG_S);gz<=Math.floor(Math.max(a.z,b.z)/DG_S);gz++){const k=gx+','+gz;let l=DG.get(k);if(!l)DG.set(k,l=[]);l.push(r,i);}}}
function heightOnDone(x,z,maxD,skip){let best=null,bd=maxD;const c=Math.ceil(maxD/DG_S);
  for(let gx=Math.floor(x/DG_S)-c;gx<=Math.floor(x/DG_S)+c;gx++)for(let gz=Math.floor(z/DG_S)-c;gz<=Math.floor(z/DG_S)+c;gz++){const l=DG.get(gx+','+gz);if(!l)continue;
    for(let k=0;k<l.length;k+=2){const r=l[k];if(r===skip)continue;const i=l[k+1],a=r.pts[i-1],b=r.pts[i],q=segDist(x,z,[a.x,a.z],[b.x,b.z]);if(q.d<bd){bd=q.d;best={r,i,y:lerp(a.y,b.y,q.t),d:q.d};}}}
  return best;}
const order=Object.keys(RC).sort((a,b)=>RC[b].pri-RC[a].pri);
const ROADS_SORTED=ROADS.slice().sort((a,b)=>b.pri-a.pri||(a.cls==='motorway'?-1:b.cls==='motorway'?1:0));
/* motorway height under a point (junction decks are built 7.5 m above it) */
function mwHeightAt(x,z){let best=null,bd=1e9;for(const r of MW){if(r.pts[0].y===undefined)continue;for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];if(Math.abs(a.x-x)>400&&Math.abs(b.x-x)>400)continue;const q=segDist(x,z,[a.x,a.z],[b.x,b.z]);if(q.d<bd){bd=q.d;best=lerp(a.y,b.y,q.t);}}}return best;}
/* motorway first, as one continuous profile through its pieces */
for(const r of ROADS_SORTED){
  const rc=RC[r.cls];let h;
  if(r.cls==='motorway'){
    h=r.pts.map(p=>rawH(p.x,p.z));
    if(r.tunnel){const a=rawH(r.pts[0].x,r.pts[0].z),b=rawH(r.pts[r.n-1].x,r.pts[r.n-1].z);h=r.pts.map((p,i)=>lerp(a,b,i/(r.n-1)));}
    else{h=boxSmooth(boxSmooth(h,rc.win/STEP),rc.win/STEP);gradeLimit(h,STEP,rc.grade);}
  } else if(r.junc){
    const mh=mwHeightAt(r.junc.P[0],r.junc.P[1]);const top=(mh!==null?mh:rawH(r.junc.P[0],r.junc.P[1]))+7.5;
    if(r.cls==='slip'){const e=r.mwEnd===0?r.pts[0]:r.pts[r.n-1],m=mwHeightAt(e.x,e.z);const lo=m!==null?m:top-7.5;
      h=r.pts.map((p,i)=>{const t=i/(r.n-1),u=r.mwEnd===0?t:1-t;return lerp(lo,top,smooth(0,1,u));});}
    else h=r.pts.map(()=>top);
  } else if(r.cls==='slip'||r.cls==='pad'){
    const padY=pd=>{const c=pd.pts[Math.floor(pd.n/2)],m=mwHeightAt(c.x,c.z);return m!==null?lerp(rawH(c.x,c.z),m,.5):rawH(c.x,c.z);};
    if(r.cls==='pad'){const y=r.svc?padY(r):(heightOnDone(r.pts[0].x,r.pts[0].z,200)||{y:rawH(r.pts[0].x,r.pts[0].z)}).y;h=r.pts.map(()=>y);}
    else{const e=r.mwEnd===0?r.pts[0]:r.pts[r.n-1],o=r.mwEnd===0?r.pts[r.n-1]:r.pts[0],m=mwHeightAt(e.x,e.z),pd=heightOnDone(o.x,o.z,30);
      const lo=m!==null?m:rawH(e.x,e.z),hi=r.svcPad?padY(r.svcPad):pd?pd.y:lo;h=r.pts.map((p,i)=>{const t=i/(r.n-1),u=r.mwEnd===0?t:1-t;return lerp(lo,hi,smooth(0,1,u));});}
  } else {
    h=r.pts.map(p=>rawH(p.x,p.z));h=boxSmooth(boxSmooth(h,rc.win/STEP),rc.win/STEP);
    /* meet the roads already finished at each end */
    for(const end of[0,1]){const p=end?r.pts[r.n-1]:r.pts[0],m=heightOnDone(p.x,p.z,25);if(!m)continue;
      const dh=m.y-(end?h[r.n-1]:h[0]),span=Math.min(160,r.len*.5);
      for(let i=0;i<r.n;i++){const ds=end?r.len-r.pts[i].s:r.pts[i].s;if(ds<span)h[i]+=dh*smooth(span,0,ds);}}
    /* where it crosses a finished road: over the motorway on a bridge, level with anything else */
    {const seen=new Set();
      for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];
        const cands=[];for(let gx=Math.floor(Math.min(a.x,b.x)/DG_S);gx<=Math.floor(Math.max(a.x,b.x)/DG_S);gx++)for(let gz=Math.floor(Math.min(a.z,b.z)/DG_S);gz<=Math.floor(Math.max(a.z,b.z)/DG_S);gz++){const l=DG.get(gx+','+gz);if(l)for(let q=0;q<l.length;q+=2)cands.push(l[q],l[q+1]);}
        for(let ci=0;ci<cands.length;ci+=2){const o=cands[ci],k=cands[ci+1];if(o===r||o.tunnel)continue;const key=i+':'+ROADS.indexOf(o)+':'+k;if(seen.has(key))continue;seen.add(key);
          const c=o.pts[k-1],d=o.pts[k];
          if(Math.max(a.x,b.x)<Math.min(c.x,d.x)-1||Math.min(a.x,b.x)>Math.max(c.x,d.x)+1||Math.max(a.z,b.z)<Math.min(c.z,d.z)-1||Math.min(a.z,b.z)>Math.max(c.z,d.z)+1)continue;
          const den=(b.x-a.x)*(d.z-c.z)-(b.z-a.z)*(d.x-c.x);if(Math.abs(den)<1e-9)continue;
          const t=((c.x-a.x)*(d.z-c.z)-(c.z-a.z)*(d.x-c.x))/den,u=((c.x-a.x)*(b.z-a.z)-(c.z-a.z)*(b.x-a.x))/den;
          if(t<0||t>1||u<0||u>1)continue;
          const sc=lerp(a.s,b.s,t),hc=lerp(h[i-1],h[i],t),oh=lerp(c.y,d.y,u);
          const over=o.cls==='motorway'||o.cls==='slip';const target=over?oh+7.5:oh,span=over?230:90;
          if(over&&hc>oh+7)continue;
          for(let q=0;q<r.n;q++){const ds=Math.abs(r.pts[q].s-sc);if(ds<span)h[q]+=(target-hc)*smooth(span,0,ds);}
        }}}
    gradeLimit(h,STEP,rc.grade*1.4);
  }
  r.pts.forEach((p,i)=>p.y=h[i]);markDone(r);
}
/* make the motorway pieces meet exactly (tunnel ends included): work out every join first, then bend each end to it */
{const fixes=[];for(const r of MW)for(const end of[0,1]){const p=end?r.pts[r.n-1]:r.pts[0];for(const o of MW){if(o===r)continue;for(const e2 of[0,1]){const q=e2?o.pts[o.n-1]:o.pts[0];
  if(Math.hypot(p.x-q.x,p.z-q.z)<2)fixes.push([r,end,(p.y+q.y)/2-p.y]);}}}
 for(const[r,end,dp]of fixes)for(let i=0;i<r.n;i++){const ds=end?r.len-r.pts[i].s:r.pts[i].s;if(ds<400)r.pts[i].y+=dp*smooth(400,0,ds);}}

/* ---------- 7. spatial index, flattening and roadAt ---------- */
const NG=new Map(),NG_S=60;
for(const r of ROADS)for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];const pad=r.half+50;
  for(let gx=Math.floor((Math.min(a.x,b.x)-pad)/NG_S);gx<=Math.floor((Math.max(a.x,b.x)+pad)/NG_S);gx++)
    for(let gz=Math.floor((Math.min(a.z,b.z)-pad)/NG_S);gz<=Math.floor((Math.max(a.z,b.z)+pad)/NG_S);gz++){const k=gx+','+gz;let l=NG.get(k);if(!l)NG.set(k,l=[]);l.push(r,i);}}
/* the ground under a road before roads level it: used to find bridges */
function onOtherRoad(x,z,y,self){const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));if(!l)return false;
  for(let k=0;k<l.length;k+=2){const o=l[k];if(o===self)continue;const i=l[k+1],a=o.pts[i-1],b=o.pts[i],q=segDist(x,z,[a.x,a.z],[b.x,b.z]);
    if(q.d<o.half+.3&&Math.abs(lerp(a.y,b.y,q.t)-y)<2)return true;}return false;}
function baseH(x,z){const save=roadFlatten;roadFlatten=null;const h=groundH(x,z);roadFlatten=save;return h;}
function roadBelow(x,z,y,self){const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));if(!l)return false;
  for(let k=0;k<l.length;k+=2){const r=l[k];if(r===self)continue;const i=l[k+1],a=r.pts[i-1],b=r.pts[i],q=segDist(x,z,[a.x,a.z],[b.x,b.z]);
    if(q.d<r.half+6&&lerp(a.y,b.y,q.t)<y-4.5)return true;}return false;}
for(const r of ROADS)for(const p of r.pts){
  if(r.tunnel){p.br=false;continue;}
  const rv=riverAt(p.x,p.z),wet=rv&&rv.d<rv.r.hw+12;
  p.br=p.y-baseH(p.x,p.z)>2.5&&(wet||roadBelow(p.x,p.z,p.y,r));}
/* a bridge needs a run, not a single sample: widen each run a little so the deck covers the gap */
for(const r of ROADS){const f=r.pts.map(p=>p.br);for(let i=0;i<r.n;i++)if(f[i])for(let k=Math.max(0,i-3);k<=Math.min(r.n-1,i+3);k++)r.pts[k].br=true;}
roadFlatten=function(x,z){
  const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));if(!l)return null;
  let coreH=1e9,bestW=0,bestH=0,tun=null;
  for(let k=0;k<l.length;k+=2){const r=l[k],i=l[k+1],a=r.pts[i-1],b=r.pts[i];
    const q=segDist(x,z,[a.x,a.z],[b.x,b.z]);if(q.d>r.half+45)continue;
    if(a.br&&b.br)continue;
    const y=lerp(a.y,b.y,q.t)-.35;
    if(r.tunnel){if(q.d<r.half+25)tun=tun===null?y:Math.min(tun,y);continue;}
    const w=smooth(r.half+45,r.half+12,q.d);
    if(w>.999)coreH=Math.min(coreH,y);else if(w>bestW){bestW=w;bestH=y;}}
  if(tun!==null&&coreH===1e9)return{h:tun,w:1,tunnel:true};
  if(coreH<1e9)return{h:coreH,w:1};
  return bestW>0?{h:bestH,w:bestW}:null;
};
/* which road is at (x,z)? prefY picks the deck you're on where roads cross at different heights */
function roadAt(x,z,prefY){
  const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));let best=null,score=1e9;if(!l)return null;
  for(let k=0;k<l.length;k+=2){const r=l[k],i=l[k+1],a=r.pts[i-1],b=r.pts[i];const q=segDist(x,z,[a.x,a.z],[b.x,b.z]);
    if(q.d>r.half+40)continue;const y=lerp(a.y,b.y,q.t);
    let sc=q.d;if(prefY!==undefined&&q.d<r.half+.8)sc=Math.abs(y-prefY)*3+q.d*.01-100;
    if(sc<score){score=sc;best={r,i,t:q.t,d:q.d,y,on:q.d<r.half+.8,lim:a.lim,ped:a.ped,tx:a.tx,tz:a.tz,br:a.br&&b.br};}}
  return best;
}
/* surface height where you are: road deck if on one, else the ground */
function surfaceH(x,z,prefY){const r=roadAt(x,z,prefY);if(r&&r.on)return r.y+.03;return groundH(x,z);}

/* ---------- 8. meshes ---------- */
function markTex(cls){
  const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');
  const base={pedestrian:'#8a8478',promenade:'#a89878',pad:'#3a3c48'}[cls]||'#33353f';g.fillStyle=base;g.fillRect(0,0,128,256);
  for(let i=0;i<500;i++){g.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},255,${Math.random()*.04})`;g.fillRect(Math.random()*128,Math.random()*256,2,2);}
  const half=RC[cls].half,X=m=>64+m/half*64,W='#e8e8e8',Y='#e8c040';
  const line=(m,w,col,dash)=>{g.fillStyle=col;if(dash){for(let y=0;y<256;y+=256/dash.n)g.fillRect(X(m)-w/2,y,w,256/dash.n*dash.on);}else g.fillRect(X(m)-w/2,0,w,256);};
  if(cls==='motorway'){g.fillStyle='#4a5a3a';g.fillRect(X(-1.2),0,X(1.2)-X(-1.2),256);line(-1.4,2,Y);line(1.4,2,Y);line(-4.8,2,W,{n:3,on:.4});line(4.8,2,W,{n:3,on:.4});line(-8.4,2,W);line(8.4,2,W);}
  else if(cls==='ring'){line(-.25,1.5,W);line(.25,1.5,W);line(-3.8,1.6,W,{n:4,on:.4});line(3.8,1.6,W,{n:4,on:.4});line(-7.4,1.6,W);line(7.4,1.6,W);}
  else if(cls==='a'||cls==='bridge'){line(0,2,W,{n:3,on:.5});line(-5,2,W);line(5,2,W);}
  else if(cls==='b'||cls==='street'){line(0,2,W,{n:4,on:.4});}
  else if(cls==='slip'||cls==='roundabout'){line(-4,2,W);line(4,2,W);}
  else if(cls==='pedestrian'||cls==='promenade'){g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=1;for(let y=0;y<256;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(128,y);g.stroke();}for(let x=0;x<128;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,256);g.stroke();}}
  else if(cls==='pad'){for(let y=0;y<256;y+=64){line(-10,2,W,{n:8,on:.5});line(10,2,W,{n:8,on:.5});}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;
}
const roadMat=new THREE.MeshPhongMaterial({color:0xffffff,specular:0x111111,shininess:20});  /* applyTime tints this for rain */
const ROADMATS={};
for(const cls in RC){const m=roadMat.clone();m.map=markTex(cls);m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2-RC[cls].pri*2;ROADMATS[cls]=m;}
const _origApply=applyTime;
applyTime=function(h,rain){const n=_origApply(h,rain);for(const k in ROADMATS){const m=ROADMATS[k];m.color.setScalar(1-rain*.25);m.specular.setScalar(.04+rain*.4);m.shininess=20+rain*50;}return n;};
const kerbMat=new THREE.MeshLambertMaterial({color:0x5c5e68});
const deckMat=new THREE.MeshLambertMaterial({color:0x7d7a76,side:THREE.DoubleSide});
const tunnelMat=new THREE.MeshLambertMaterial({color:0x6a6a70,side:THREE.DoubleSide});
const tunnelLightMat=new THREE.MeshBasicMaterial({color:0xffe9b0});
const portalMat=new THREE.MeshLambertMaterial({color:0x8a8478,flatShading:true});
function ribbon(pts,i0,i1,l0,l1,yo,mat,uv){
  const pos=[],uvs=[],idx=[];
  for(let i=i0;i<=i1;i++){const p=pts[i],nx=-p.tz,nz=p.tx;
    pos.push(p.x+nx*l0,p.y+yo,p.z+nz*l0,p.x+nx*l1,p.y+yo,p.z+nz*l1);uvs.push(0,p.s/12,1,p.s/12);
    if(i>i0){const k=(i-i0)*2;idx.push(k-2,k-1,k,k-1,k+1,k);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  g.setIndex(idx);g.computeVertexNormals();return new THREE.Mesh(g,mat);
}
/* a box-section run along samples (bridge decks, parapets, tunnel walls) */
function boxRun(pts,i0,i1,l0,l1,y0,y1,mat){
  const pos=[],idx=[];
  for(let i=i0;i<=i1;i++){const p=pts[i],nx=-p.tz,nz=p.tx;
    for(const[l,y]of[[l0,y0],[l0,y1],[l1,y1],[l1,y0]])pos.push(p.x+nx*l,p.y+y,p.z+nz*l);
    if(i>i0){const b=(i-i0)*4,a=b-4;for(let f=0;f<4;f++){const f2=(f+1)%4;idx.push(a+f,b+f,a+f2,a+f2,b+f,b+f2);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  return new THREE.Mesh(g,mat);
}
const ROADMESHES=[];
for(const r of ROADS){
  const P=r.pts,CH=60;     /* pieces of ~500 m so the camera can skip what's behind it */
  for(let i0=0;i0<r.n-1;i0+=CH){const i1=Math.min(r.n-1,i0+CH);
    const m=ribbon(P,i0,i1,-r.half,r.half,.04,ROADMATS[r.cls],true);m.receiveShadow=true;scene.add(m);ROADMESHES.push(m);
    /* pavements with kerbs in town */
    if(r.cls==='street'||((r.cls==='a'||r.cls==='b'||r.cls==='ring')&&PLACES.some(pl=>pl.type!=='village'&&Math.hypot(P[i0].x-pl.x,P[i0].z-pl.z)<pl.R*.9))){
      for(const s of[-1,1]){const k=ribbon(P,i0,i1,Math.min(s*r.half,s*(r.half+3)),Math.max(s*r.half,s*(r.half+3)),.16,kerbMat);scene.add(k);}}
  }
  /* bridges: deck, parapets and piers wherever the road is well above the ground */
  let i=0;while(i<r.n){if(!P[i].br){i++;continue;}let j=i;while(j<r.n-1&&P[j+1].br)j++;
    const a=Math.max(0,i-1),b=Math.min(r.n-1,j+1);
    scene.add(boxRun(P,a,b,-r.half-.6,r.half+.6,-1.4,0,deckMat));
    /* parapets (and their collision) stop wherever another road joins at deck level, e.g. a roundabout */
    for(const s of[-1,1]){let k0=-1;
      for(let k=a;k<=b+1;k++){const open=k<=b&&!onOtherRoad(P[k].x-P[k].tz*s*(r.half+.4),P[k].z+P[k].tx*s*(r.half+.4),P[k].y,r);
        if(open&&k0<0)k0=k;
        if(!open&&k0>=0){if(k-1>k0){scene.add(boxRun(P,k0,k-1,s*(r.half+.2),s*(r.half+.6),0,1,deckMat));
          for(let q=k0;q<k;q++)addRect(P[q].x-P[q].tz*s*(r.half+.4),P[q].z+P[q].tx*s*(r.half+.4),.3,4.5,Math.atan2(P[q].tx,P[q].tz));}k0=-1;}}}
    for(let k=a;k<=b;k+=4){const p=P[k],gh=baseH(p.x,p.z);if(p.y-gh>3){const pier=new THREE.Mesh(new THREE.BoxGeometry(r.half*1.2,p.y-gh,1.6),deckMat);pier.position.set(p.x,(p.y+gh)/2-1.4,p.z);pier.rotation.y=Math.atan2(p.tx,p.tz);scene.add(pier);}}
    i=j+1;}
  /* the tunnel: walls, roof and a line of lights */
  if(r.tunnel){scene.add(boxRun(P,0,r.n-1,-r.half-1,r.half+1,0,7.5,tunnelMat));
    for(let k=0;k<r.n;k+=3){const p=P[k];for(const s of[-1,1]){const lt=new THREE.Mesh(new THREE.BoxGeometry(.3,.15,2.4),tunnelLightMat);lt.position.set(p.x-p.tz*s*6,p.y+7.3,p.z+p.tx*s*6);lt.rotation.y=Math.atan2(p.tx,p.tz);scene.add(lt);}}
    /* portals: a tall headwall over the mouth and wide wing walls that hold back the cutting either side */
    for(const e of[0,r.n-1]){const p=P[e],yaw=Math.atan2(p.tx,p.tz);
      const f=new THREE.Mesh(new THREE.BoxGeometry(2*r.half+4,26,4),portalMat);f.position.set(p.x,p.y+20.5,p.z);f.rotation.y=yaw;scene.add(f);
      const lip=new THREE.Mesh(new THREE.BoxGeometry(2*r.half+6,1.2,5),deckMat);lip.position.set(p.x,p.y+8.1,p.z);lip.rotation.y=yaw;scene.add(lip);
      for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(38,34,4),portalMat);const o=r.half+2+19;
        w.position.set(p.x-p.tz*s*o,p.y+16,p.z+p.tx*s*o);w.rotation.y=yaw;scene.add(w);}}
    for(let k=0;k<r.n;k++)for(const s of[-1,1])addRect(P[k].x-P[k].tz*s*(r.half+1),P[k].z+P[k].tx*s*(r.half+1),.4,4.5,Math.atan2(P[k].tx,P[k].tz));}
}
/* crash barrier down the motorway's central reservation */
{const barM=new THREE.MeshLambertMaterial({color:0x9aa0a8});
 for(const r of MW)for(let i0=0;i0<r.n-1;i0+=60)scene.add(boxRun(r.pts,i0,Math.min(r.n-1,i0+60),-.25,.25,0,.9,barM));}
/* pedestrian squares: a level paved area over the whole of each one */
{const tex=markTex('pedestrian');
 const mat=new THREE.MeshLambertMaterial({map:tex,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3});
 for(const P0 of PEDS){let cx=0,cz=0,r=0;for(const p of P0){cx+=p[0]/P0.length;cz+=p[1]/P0.length;}for(const p of P0)r=Math.max(r,Math.hypot(p[0]-cx,p[1]-cz));
   const near=roadAt(cx,cz);const h=near&&near.d<r?near.y:rawH(cx,cz);addPad(cx,cz,r,h-.05);PADS[PADS.length-1].square=true;
   const sh=new THREE.Shape(P0.map(p=>new THREE.Vector2(p[0],-p[1])));const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);
   const uv=g.attributes.uv,pos=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/12,pos.getZ(i)/12);
   const m=new THREE.Mesh(g,mat);m.position.y=h+.02;m.receiveShadow=true;scene.add(m);}}
const NET_LEN=ROADS.reduce((s,r)=>s+r.len,0);
