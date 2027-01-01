/* ---------- Aldmoor: the road network ----------
   Roads come from MAPDATA, plus what the map only sketches: town street grids, motorway
   junctions (an overbridge, two roundabouts and four slip roads each) and services spurs.
   Every road is resampled every ~8 m with a height profile that follows the land, snaps to
   the roads it meets, climbs over the motorway where it crosses, and runs level through tunnels.
   roadAt(x,z) answers "which road am I on, how high is it, what's the limit". */
const RC={
  track:{half:6,lim:200,pri:10,win:0,grade:1},
  motorway:{half:14,lim:110,pri:9,win:360,grade:.04},
  ring:{half:8,lim:50,pri:7,win:160,grade:.06},
  roundabout:{half:5.5,lim:30,pri:8,win:0,grade:1},
  bridge:{half:5.5,lim:50,pri:8,win:0,grade:1},
  slip:{half:4.5,lim:60,pri:8,win:0,grade:1},
  dual:{half:10.6,lim:110,pri:6.5,win:240,grade:.05},
  a:{half:5.5,lim:90,pri:6,win:170,grade:.07},
  pad:{half:22,lim:15,pri:6,win:0,grade:1},
  b:{half:4.5,lim:70,pri:5,win:120,grade:.09},
  lane:{half:3.2,lim:50,pri:4,win:80,grade:.12},
  street:{half:4.5,lim:30,pri:3,win:60,grade:.1},
  pedestrian:{half:5,lim:10,pri:2,win:60,grade:.1},
  promenade:{half:3.5,lim:15,pri:2,win:40,grade:.1},
  link:{half:4.5,lim:30,pri:2.9,win:0,grade:1}};      /* the last few metres between two roads that would have stopped short of each other (below). r.mat: the class it looks like */
const ROADS=[];
function addRoadW(name,cls,pts,o){const r={name,cls,pts:pts.map(p=>({x:p[0],z:p[1]})),...(o||{})};ROADS.push(r);return r;}

/* ---------- 1. roads from the map ---------- */
for(const r of MAPDATA.roads){
  if(r.town)continue;                       /* Aldbury's streets come below, where the other towns' do */
  /* roads that leave the kingdom carry on a way past the border */
  const L=r.line.map(WP);for(const b of MAPDATA.borders)for(const e of[0,1]){const p=r.line[e?r.line.length-1:0];if(p[0]!==b.at[0]||p[1]!==b.at[1])continue;
    const A=L[e?L.length-1:0],B=L[e?L.length-2:1],l=Math.hypot(A[0]-B[0],A[1]-B[1]),q=k=>[A[0]+(A[0]-B[0])/l*k,A[1]+(A[1]-B[1])/l*k];e?L.push(q(500),q(1100)):L.unshift(q(1100),q(500));}
  addRoadW(r.name,r.class,L,{tunnel:!!r.tunnel,bypass:!!r.bypass,closed:r.class==='ring'||r.class==='track'});
}
/* ---------- 2. town street grids ---------- */
const PEDS=MAPDATA.areas.filter(a=>a.type==='pedestrian').map(a=>polyW(a.poly));
function gridStreets(p,spacing,radius,ang){
  const co=Math.cos(ang),si=Math.sin(ang),n=Math.floor(radius/spacing);
  for(const axis of[0,1])for(let k=-n;k<=n;k++){
    const off=k*spacing,rr=radius,half=Math.sqrt(Math.max(0,rr*rr-off*off));if(half<120)continue;
    const pts=[];for(let i=0,m=Math.round(half/10),t=-half;i<=m;i++,t=-half+2*half*i/m){const u=axis?off:t,v=axis?t:off;pts.push([p.x+u*co-v*si,p.z+u*si+v*co]);}
    /* drop bits in the sea */
    let run=[];const flush=()=>{if(run.length>4)addRoadW(p.name+' street','street',run,{town:p.name});run=[];};
    for(const q of pts){if(rawH(q[0],q[1])<1.6)flush();else run.push(q);}flush();
  }
}
for(const p of PLACES){
  if(p.type==='city'){for(const r of MAPDATA.roads)if(r.town===p.name)addRoadW(r.name,r.class,r.line.map(WP),{town:p.name,city:true});}      /* laid out by hand round the river (tools/make_map.py) */
  else if(p.type==='town')gridStreets(p,170,p.R*.55,.35);
}

/* industrial estates: a spine road in from the nearest main road, with two crossroads for the units */
for(const a of MAPDATA.areas.filter(a=>a.type==='industrial')){
  const P=polyW(a.poly);let cx=0,cz=0;for(const q of P){cx+=q[0]/P.length;cz+=q[1]/P.length;}
  let best=null,bd=1e9;for(const r of ROADS){if(!(r.cls==='a'||r.cls==='b'))continue;for(let i=1;i<r.pts.length;i++){const u=r.pts[i-1],v=r.pts[i],q=segDist(cx,cz,[u.x,u.z],[v.x,v.z]);if(q.d<bd){bd=q.d;best=[lerp(u.x,v.x,q.t),lerp(u.z,v.z,q.t)];}}}
  if(!best)continue;const dx=(cx-best[0])/bd,dz=(cz-best[1])/bd;
  const upTo=(x,z,ux,uz,max)=>{const out=[];for(let t=0;t<=max;t+=20){const X=x+ux*t,Z=z+uz*t;if(!inPoly(X,Z,P)||rawH(X,Z)<1.8)break;out.push([X,Z]);}return out;};
  const far=upTo(cx,cz,dx,dz,900),spine=[];for(let t=0;t<bd;t+=20)spine.push([best[0]+dx*t,best[1]+dz*t]);spine.push(...far.slice(0,-2));
  addRoadW(a.name,'street',spine,{estate:true});
  for(const o of[-95,95]){const x=cx+dx*o,z=cz+dz*o,l=upTo(x,z,-dz,dx,700).slice(0,-2).reverse(),r=upTo(x,z,dz,-dx,700).slice(1,-2);if(l.length+r.length>8)addRoadW(a.name,'street',l.concat(r),{estate:true});}}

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
  const straight=r.cls==='street'&&!r.city||r.cls==='bridge'||r.cls==='pad'||r.cls==='slip'||r.cls==='roundabout';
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
  /* a ring's seam: the first and last point are the same place and must face the same way. (The map says the ring road's first point twice, which leaves
     a sliver of a stretch at the end of it) */
  if(r.closed&&out.length>9&&Math.hypot(out[out.length-1].x-out[out.length-2].x,out[out.length-1].z-out[out.length-2].z)<1){out.splice(out.length-2,1);r.n=out.length;out[r.n-1].s=out[r.n-2].s+Math.hypot(out[r.n-1].x-out[r.n-2].x,out[r.n-1].z-out[r.n-2].z);}
  if(r.closed){const a=out[out.length-2],b=out[1],l=Math.hypot(b.x-a.x,b.z-a.z)||1;for(const q of[out[0],out[out.length-1]]){q.tx=(b.x-a.x)/l;q.tz=(b.z-a.z)/l;}}
  r.len=s;
  /* speed limits, slower in towns; streets inside pedestrian areas become pedestrian */
  for(const p of out){let lim=rc.lim;
    const town=PLACES.find(pl=>Math.hypot(p.x-pl.x,p.z-pl.z)<pl.R);
    if(town&&(r.cls==='a'||r.cls==='b'||r.cls==='lane'))lim=Math.min(lim,town.type==='village'?40:r.cls==='a'?50:40);if(town&&r.cls==='dual')lim=80;
    p.lim=lim;p.ped=(r.cls==='street')&&PEDS.some(P=>inPoly(p.x,p.z,P));}
}
/* sample distances and directions along a road, worked out again after its points change */
function remeasure(r){const P=r.pts;let s=0;for(let i=0;i<P.length;i++){if(i)s+=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);P[i].s=s;const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;P[i].tx=(b.x-a.x)/l;P[i].tz=(b.z-a.z)/l;}r.n=P.length;r.len=s;}
/* a town street never runs along on top of a main road: where the two all but coincide the street is cut
   back, and its loose end turns to meet the main road */
{const G=new Map(),C=60,main=r=>!r.town&&!r.estate&&['a','b','lane','ring','promenade','street','dual'].includes(r.cls);
 for(const r of ROADS){if(!main(r))continue;for(let i=1;i<r.n;i++){const k=Math.floor(r.pts[i].x/C)+','+Math.floor(r.pts[i].z/C);let l=G.get(k);if(!l)G.set(k,l=[]);l.push(r,i);}}
 const near=(x,z)=>{let b=null;const gx=Math.floor(x/C),gz=Math.floor(z/C);for(let a=gx-1;a<=gx+1;a++)for(let c=gz-1;c<=gz+1;c++){const l=G.get(a+','+c);if(l)for(let k=0;k<l.length;k+=2){const r=l[k],i=l[k+1],u=r.pts[i-1],v=r.pts[i],q=segDist(x,z,[u.x,u.z],[v.x,v.z]);if(!b||q.d-r.half<b.d-b.r.half)b={r,d:q.d,x:lerp(u.x,v.x,q.t),z:lerp(u.z,v.z,q.t),tx:v.tx,tz:v.tz};}}return b;};
 for(const r of ROADS.slice()){if(!r.town)continue;const cut=r.pts.map(p=>{const m=near(p.x,p.z);return!!m&&m.d<r.half+m.r.half+3&&Math.abs(m.tx*p.tx+m.tz*p.tz)>.88;});if(!cut.includes(true))continue;
   ROADS.splice(ROADS.indexOf(r),1);
   for(let i=0;i<r.n;i++){if(cut[i])continue;let j=i;while(j<r.n-1&&!cut[j+1])j++;if(j-i>=8){const pts=r.pts.slice(i,j+1).map(p=>({...p}));
       for(const e of[0,1]){if(e?j===r.n-1:i===0)continue;const q=e?pts[pts.length-1]:pts[0],d=e?1:-1,m=near(q.x+q.tx*d*12,q.z+q.tz*d*12);if(!m)continue;const l=Math.hypot(m.x-q.x,m.z-q.z);if(l<3||l>45)continue;const n=Math.ceil(l/STEP);
         for(let k=1;k<=n;k++){const w={...q,x:lerp(q.x,m.x,k/n),z:lerp(q.z,m.z,k/n)};e?pts.push(w):pts.unshift(w);}}
       const nr={...r,pts};remeasure(nr);ROADS.push(nr);}
     i=j;}}}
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
/* the smoothest profile that stays close to the heights t, passing through every pin {i,y} (i may fall between samples).
   L is roughly the shortest hill, in metres, it will follow; anything sharper is eased out */
function easeProfile(t,L,pins){const n=t.length;if(n<4)return t.slice();const lam=Math.pow(L/(2*Math.PI*STEP),4),A=new Float64Array(n).fill(1),B=new Float64Array(n),C=new Float64Array(n),R=Float64Array.from(t);
  for(let i=1;i<n-1;i++){A[i-1]+=lam;A[i]+=4*lam;A[i+1]+=lam;B[i-1]-=2*lam;B[i]-=2*lam;C[i-1]+=lam;}
  for(const p of pins){const w=lam*300+300,k=Math.min(n-2,Math.max(0,Math.floor(p.i))),f=p.i-k;A[k]+=w*(1-f)*(1-f);A[k+1]+=w*f*f;B[k]+=w*f*(1-f);R[k]+=w*(1-f)*p.y;R[k+1]+=w*f*p.y;}
  /* banded LDL' */
  for(let i=0;i<n;i++){if(i>0){const m=B[i-1];A[i]-=m*m*A[i-1];}if(i>1){const m=C[i-2];A[i]-=m*m*A[i-2];}
    if(i<n-1){let b=B[i];if(i>0)b-=B[i-1]*C[i-1]*A[i-1];B[i]=b/A[i];}if(i<n-2)C[i]/=A[i];
    if(i>0)R[i]-=B[i-1]*R[i-1];if(i>1)R[i]-=C[i-2]*R[i-2];}
  for(let i=n-1;i>=0;i--){R[i]/=A[i];if(i<n-1)R[i]-=B[i]*R[i+1];if(i<n-2)R[i]-=C[i]*R[i+2];}
  return Array.from(R);}
const EASE={motorway:900,dual:700,ring:600,a:540,b:430,lane:300};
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
/* motorway first, as one continuous profile through its pieces, tunnel and all */
{const all=[];for(const r of MW)for(const p of r.pts){const q=all[all.length-1];if(q&&Math.hypot(q[0].x-p.x,q[0].z-p.z)<2)q.push(p);else{const e=[p];e.tun=r.tunnel;all.push(e);}}
 let h=all.map(e=>rawH(e[0].x,e[0].z));const w=RC.motorway.win/STEP,i0=all.findIndex(e=>e.tun),i1=all.length-1-all.slice().reverse().findIndex(e=>e.tun);
 if(i0>=0){const a=h[i0],b=h[i1];for(let i=i0;i<=i1;i++)h[i]=lerp(a,b,(i-i0)/(i1-i0));}
 h=gradeLimit(boxSmooth(boxSmooth(h,w),w),STEP,RC.motorway.grade);h=easeProfile(h,EASE.motorway,[]);all.forEach((e,i)=>e.forEach(p=>p.y=h[i]));}
for(const r of ROADS_SORTED){
  const rc=RC[r.cls];let h;
  if(r.cls==='motorway')h=r.pts.map(p=>p.y);
  else if(r.junc||r.cls==='slip'||r.cls==='pad'){
    const padY=pd=>{const c=pd.pts[Math.floor(pd.n/2)],m=mwHeightAt(c.x,c.z);return m!==null?lerp(rawH(c.x,c.z),m,.5):rawH(c.x,c.z);};
    let top;if(r.junc){const mh=mwHeightAt(r.junc.P[0],r.junc.P[1]);top=(mh!==null?mh:rawH(r.junc.P[0],r.junc.P[1]))+7.5;}
    if(r.cls==='slip'){const o=r.mwEnd===0?r.pts[r.n-1]:r.pts[0];let hi=top;if(!r.junc){const pd=heightOnDone(o.x,o.z,30);hi=r.svcPad?padY(r.svcPad):pd?pd.y:null;}
      /* level with the motorway while it runs alongside, then an even climb or drop to the other end */
      h=r.pts.map((p,i)=>{const t=i/(r.n-1),u=r.mwEnd===0?t:1-t,m=mwHeightAt(p.x,p.z);const lo=m!==null?m:rawH(p.x,p.z);return hi===null?lo:lerp(lo,hi,smooth(.22,1,u));});}
    else if(r.cls==='pad'){const y=r.svc?padY(r):(heightOnDone(r.pts[0].x,r.pts[0].z,200)||{y:rawH(r.pts[0].x,r.pts[0].z)}).y;h=r.pts.map(()=>y);}
    else h=r.pts.map(()=>top);
  } else {
    const t=gradeLimit(boxSmooth(r.pts.map(p=>rawH(p.x,p.z)),4),STEP,rc.grade),pins=[],lb=new Array(r.n).fill(1.5);
    /* keep level until clear of the edge of a road we join or cross, not just at its middle */
    const level=(i,o,y)=>{if(i<0||i>r.n-1)return;const k=Math.min(r.n-2,Math.floor(i)),a=r.pts[k],b=r.pts[k+1],m=heightOnDone(lerp(a.x,b.x,i-k),lerp(a.z,b.z,i-k),30);pins.push({i,y:m&&m.r===o?m.y:y});};
    /* meet the roads already finished at each end, and the quays */
    for(const end of[0,1]){const k=end?r.n-1:0,p=r.pts[k],m=heightOnDone(p.x,p.z,25),q=QUAYS.find(q=>Math.hypot(p.x-q.x,p.z-q.z0)<6);
      if(q)for(const j of[0,1,2])pins.push({i:end?k-j:j,y:QUAY_H-.03});else if(m){pins.push({i:k,y:m.y});const o=m.r,oe=[0,o.n-1].find(j=>Math.hypot(o.pts[j].x-p.x,o.pts[j].z-p.z)<12),c=oe===undefined?0:p.tx*o.pts[oe].tx+p.tz*o.pts[oe].tz;
        /* running straight on from the end of another road: carry its slope across the join */
        if(!o.closed&&Math.abs(c)>.9){const j=oe?oe-1:1,g=(o.pts[oe].y-o.pts[j].y)/(Math.abs(o.pts[oe].s-o.pts[j].s)||1);if((end?1:-1)*(oe?1:-1)*c<0){for(const q of[1,2])pins.push({i:k+(end?-q:q),y:m.y+g*STEP*q});continue;}}
        level(k+(end?-1:1)*(m.r.half+1)/STEP,m.r,m.y);}}
    /* lie level with any finished road for as long as this one is on its carriageway */
    for(let i=0;i<r.n;i++){const p=r.pts[i],m=heightOnDone(p.x,p.z,18);if(m&&!m.r.tunnel&&m.r.cls!=='motorway'&&m.r.cls!=='slip'&&m.d<m.r.half+1.5)pins.push({i,y:m.y});
      const rv=riverAt(p.x,p.z);if(rv&&rv.d<rv.r.hw+6)lb[i]=Math.max(lb[i],rv.r.lev[rv.i]+2.2);if(r.city){const c=canalAt(p.x,p.z);if(c&&c.d<CANAL.hw+5)lb[i]=Math.max(lb[i],canalLev(c.s)+3.1);}}
    /* where it crosses a finished road: over the motorway on a bridge, level with anything else */
    {const seen=new Set();
      for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];
        for(let gx=Math.floor(Math.min(a.x,b.x)/DG_S);gx<=Math.floor(Math.max(a.x,b.x)/DG_S);gx++)for(let gz=Math.floor(Math.min(a.z,b.z)/DG_S);gz<=Math.floor(Math.max(a.z,b.z)/DG_S);gz++){const l=DG.get(gx+','+gz);if(l)for(let c0=0;c0<l.length;c0+=2){
          const o=l[c0],k=l[c0+1];if(o===r||o.tunnel)continue;
          const c=o.pts[k-1],d=o.pts[k];
          if(Math.max(a.x,b.x)<Math.min(c.x,d.x)-1||Math.min(a.x,b.x)>Math.max(c.x,d.x)+1||Math.max(a.z,b.z)<Math.min(c.z,d.z)-1||Math.min(a.z,b.z)>Math.max(c.z,d.z)+1)continue;
          const key=i+':'+o.name+':'+c.x+':'+k;if(seen.has(key))continue;seen.add(key);
          const den=(b.x-a.x)*(d.z-c.z)-(b.z-a.z)*(d.x-c.x);if(Math.abs(den)<1e-9)continue;
          const t=((c.x-a.x)*(d.z-c.z)-(c.z-a.z)*(d.x-c.x))/den,u=((c.x-a.x)*(b.z-a.z)-(c.z-a.z)*(b.x-a.x))/den;
          if(t<0||t>1||u<0||u>1)continue;const oh=lerp(c.y,d.y,u);
          if(o.cls==='motorway'||o.cls==='slip'){const sn=Math.max(.35,Math.abs(a.tx*c.tz-a.tz*c.tx)),w=Math.ceil((o.half+3)/sn/STEP);for(let q=Math.max(0,i-1-w);q<=Math.min(r.n-1,i+w);q++)lb[q]=Math.max(lb[q],oh+7.5);}
          else{pins.push({i:i-1+t,y:oh});const w=(o.half+1)/Math.max(.35,Math.abs(a.tx*c.tz-a.tz*c.tx))/STEP;level(i-1+t-w,o,oh);level(i-1+t+w,o,oh);}}}}}
    /* wherever the eased line would sink too low over a river or a motorway, hold it up there and ease again */
    const L=EASE[r.cls]||240;h=easeProfile(t,L,pins);const held=new Set();
    for(let it=0;it<24;it++){let w=-1,wd=.06;for(let i=0;i<r.n;i++)if(lb[i]-h[i]>wd&&!held.has(i)){w=i;wd=lb[i]-h[i];}if(w<0)break;held.add(w);pins.push({i:w,y:lb[w]});h=easeProfile(t,L,pins);}
  }
  r.pts.forEach((p,i)=>p.y=h[i]);
  /* round a ring, the end's at the height of the beginning */
  if(r.cls==='ring'&&r.closed){const d=(h[r.n-1]-h[0])/2;for(const p of r.pts){const u=Math.min(p.s,r.len-p.s);p.y+=(p.s<r.len/2?d:-d)*smooth(50,0,u);}}
  markDone(r);
}
/* make the motorway pieces meet exactly (tunnel ends included): work out every join first, then bend each end to it */
{const fixes=[];for(const r of MW)for(const end of[0,1]){const p=end?r.pts[r.n-1]:r.pts[0];for(const o of MW){if(o===r)continue;for(const e2 of[0,1]){const q=e2?o.pts[o.n-1]:o.pts[0];
  if(Math.hypot(p.x-q.x,p.z-q.z)<2)fixes.push([r,end,(p.y+q.y)/2-p.y]);}}}
 for(const[r,end,dp]of fixes)for(let i=0;i<r.n;i++){const ds=end?r.len-r.pts[i].s:r.pts[i].s;if(ds<400)r.pts[i].y+=dp*smooth(400,0,ds);}}

/* where a dual carriageway runs on as an ordinary road, its last 110 m narrow down to it: a piece of A road with
   tarmac either side that tapers from the full width (r.taper) */
for(const r of ROADS.slice()){if(r.cls!=='dual')continue;for(const e of[0,1]){const q=e?r.pts[r.n-1]:r.pts[0];
  if(!ROADS.some(o=>o!==r&&o.cls==='a'&&[o.pts[0],o.pts[o.n-1]].some(p=>Math.hypot(p.x-q.x,p.z-q.z)<12)))continue;const m=14;if(r.n<m*4)continue;
  const P=(e?r.pts.slice(r.n-1-m):r.pts.slice(0,m+1)).map(p=>({...p,lim:Math.min(p.lim,80)})),t={name:r.name,cls:'a',half:RC.a.half,pri:RC.a.pri,pts:P,taper:e?[r.half,RC.a.half]:[RC.a.half,r.half],wide:r.half};remeasure(t);ROADS.push(t);
  r.pts=e?r.pts.slice(0,r.n-m):r.pts.slice(m);remeasure(r);}}
const halfAt=(r,i,t)=>r.taper?lerp(r.taper[0],r.taper[1],lerp(r.pts[i-1].s,r.pts[i].s,t)/r.len):r.half;

/* a lane or two of their own, for the homes that stand well away from everybody (homes.js). Last of all, so no other road moves for them */
const HOMELANES=[['Hawthorn Lane',[[21.651,14.941],[21.672,15.02],[21.733,15.11],[21.752,15.20],[21.754,15.275]]],['Driftwood Lane',[[26.2,-.98],[26.226,-1.08],[26.19,-1.2],[26.142,-1.31],[26.14,-1.39],[26.14,-1.505]]]];
for(const[name,l]of HOMELANES){const cv=new THREE.CatmullRomCurve3(l.map(WP).map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'),n=Math.ceil(cv.getLength()/4),r={name,cls:'lane',half:2.7,pri:RC.lane.pri-.5,home:true,pts:cv.getSpacedPoints(n).map(v=>({x:v.x,z:v.z,lim:30,ped:false,br:false}))};remeasure(r);
  const m=heightOnDone(r.pts[0].x,r.pts[0].z,30),pins=[];if(m)for(let i=0;i<4;i++)pins.push({i,y:m.y});const h=easeProfile(gradeLimit(r.pts.map(p=>rawH(p.x,p.z)),4,.09),110,pins);r.pts.forEach((p,i)=>p.y=h[i]);markDone(r);ROADS.push(r);}
norvaleRoads();     /* js/am/norvale.js */
railSites();        /* js/am/rail.js: the station lanes, last of all */
LXON=true;for(const L of LANDX)if(L.roads&&!L.inland)L.roads();      /* js/lands.js: the countries to come, after all that */
alpLane();          /* js/am/alpfarm.js: the lane to Obertrab, after all of those */
for(const L of LANDX)if(L.roads&&L.inland)L.roads();      /* and the ones that lie behind the others: Altanuur's start from roads in two of them */
rail2Bed();         /* js/am/rail2.js: the line to Portamare, over or under all of them */
if(LANDS.altanuur){alYurtLane();if(LANDS.yunhai)anWays();alGatherRoads();/* js/am/algather.js */}          /* js/am/alyurt.js: up to the yurt, after all of those */
/* streets that stop in the grass a few metres short of the road they were heading for, or of the end of another street round the corner: a short piece
   (class link) joins them up. It's a road of its own, laid last, so nobody's number moves; no houses are ever put along it */
{const ends=[],TOWNY=['street','paved','dust','altrk','yustone','lane'],near=(x,z,m,self)=>{const out=[];for(const o of ROADS){if(o===self||o.tunnel||o.rope||o.closed&&o.cls!=='ring'||['motorway','slip','bridge','pad','track','yustair','yupath','alpath','trail'].includes(o.cls))continue;let b=null;for(let i=1;i<o.n;i++){const u=o.pts[i-1],v=o.pts[i];if(Math.abs(u.x-x)>m+40||Math.abs(u.z-z)>m+40)continue;const q=segDist(x,z,[u.x,u.z],[v.x,v.z]);if(q.d<m&&(!b||q.d<b.d))b={o,d:q.d,i,t:q.t,x:lerp(u.x,v.x,q.t),z:lerp(u.z,v.z,q.t),y:lerp(u.y,v.y,q.t),tx:v.tx,tz:v.tz};}if(b)out.push(b);}return out.sort((a,b)=>a.d-a.o.half-b.d+b.o.half);};
 for(const r of ROADS){if(!TOWNY.includes(r.cls)||r.closed||r.rope||r.home||r.len<60)continue;for(const e of[0,1]){const p=r.pts[e?r.n-1:0];if(ROADS.some(o=>o.rope&&[0,o.n-1].some(k=>Math.hypot(o.pts[k].x-p.x,o.pts[k].z-p.z)<4)))continue;      /* on to a bridge */
   const hx=p.tx*(e?1:-1),hz=p.tz*(e?1:-1),N=near(p.x,p.z,34,r).filter(q=>Math.abs(q.y-p.y)<4);
   if(N.some(q=>q.d<q.o.half+1.5&&!(q.d>q.o.half&&((q.x-p.x)*hx+(q.z-p.z)*hz)/q.d>.3)))continue;
   /* it crosses the thing a little way back: then it isn't short of it, it's past it */
   const past=N.filter(q=>{for(let k=0;k<r.n;k++){const w=r.pts[e?r.n-1-k:k];if(Math.abs(w.s-p.s)>46)break;if(near(w.x,w.z,q.o.half,r).some(v=>v.o===q.o))return true;}return false;}).map(q=>q.o);ends.push({r,e,p,hx,hz,N:N.filter(q=>!past.includes(q.o)),past:past.length>0});}}
 const used=new Set(),lay=(A,L,cls,B)=>{/* a corner some way off: straight on to it, then round it, and the other street gives up its square end to the bend */
   let lead=[],back=0;if(B){const X=L[1],E=L[0],l=Math.hypot(X[0]-E[0],X[2]-E[2]),g=Math.min(15,l);if(l>g+1)for(let k=0,m=Math.ceil((l-g)/7);k<m;k++)lead.push({x:lerp(E[0],X[0],k/m*(l-g)/l),z:lerp(E[2],X[2],k/m*(l-g)/l),y:E[1]});L[0]=[X[0]-A.hx*g,E[1],X[2]-A.hz*g];const o=B.r,at=k=>o.pts[B.e?o.n-1-k:k];while(back<6&&Math.hypot(at(back).x-X[0],at(back).z-X[2])<14)back++;if(back)L[2]=[at(back).x,at(back).y,at(back).z];if(back)(o.stub=o.stub||[0,o.n-1])[B.e]=B.e?o.n-1-back:back;}
   const cv=L.length>2?new THREE.QuadraticBezierCurve3(...L.map(q=>new THREE.Vector3(...q))):new THREE.LineCurve3(...L.map(q=>new THREE.Vector3(...q))),n=Math.max(4,Math.ceil(cv.getLength()/(L.length>2?4:7))),R=A.r,h=[L[0][1],L[L.length-1][1]];
   const r={name:R.name,cls:'link',mat:cls,town:R.town,half:R.half,pri:Math.min(R.pri-.05,2.9),nv:R.nv,al:R.al,land:R.land,late:true,noTraffic:R.noTraffic,quiet:true,pts:lead.concat(cv.getSpacedPoints(n).map((v,i)=>({x:v.x,z:v.z,y:lerp(h[0],h[1],smooth(0,1,i/n))}))).map(v=>({...v,lim:Math.min(30,A.p.lim),ped:false,br:false,hp:false,k:0,t:v.y}))};remeasure(r);
   /* its ends sit square on what they join */r.pts[0].tx=A.hx;r.pts[0].tz=A.hz;if(B){r.pts[r.n-1].tx=-B.hx;r.pts[r.n-1].tz=-B.hz;}
   if(!B&&!['street','lane'].includes(cls)&&A.on){let f=r.n-1;for(let q=0;q<80&&f>.3;q++){const g=f-.1,k=Math.floor(g),u=r.pts[k],v=r.pts[k+1],w=near(lerp(u.x,v.x,g-k),lerp(u.z,v.z,g-k),20,r).find(w=>w.o===A.on);if(!w||w.d>A.on.half-.3)break;f=g;}r.stub=[0,f];}
   markDone(r);ROADS.push(r);
   const reg={norvale:()=>[NVROADS,nvCut],dalmalio:()=>[DMROADS,dmCut],tortanya:()=>[TTROADS,ttCut],altanuur:()=>[ALROADS,alCut],yunhai:()=>[YUROADS,yuCutRoad]}[R.land];if(reg){const[l,cut]=reg();l.push(r);for(let i=1;i<r.n;i++)cut(r.pts[i-1],r.pts[i],r.half,false,false);}};
 for(const A of ends){if(used.has(A)||A.past)continue;const{p,hx,hz}=A;
   /* round the corner: the end of another street that also stops short. Where the two would have met is ahead of both */
   let best=null;for(const B of ends){if(B===A||used.has(B)||B.past&&0||B.r===A.r||Math.abs(B.p.y-p.y)>3)continue;const dx=B.p.x-p.x,dz=B.p.z-p.z,d=Math.hypot(dx,dz);if(d>38||d<3)continue;const den=hx*B.hz-hz*B.hx;let X;if(Math.abs(den)<.35)continue;const u=(dx*B.hz-dz*B.hx)/den,v=(dx*hz-dz*hx)/den;if(u<-1||v<-1||u>34||v>34)continue;X=[p.x+hx*Math.max(u,0),(p.y+B.p.y)/2,p.z+hz*Math.max(u,0)];if(!best||d<best.d)best={B,d,X,flat:u<1.5||v<1.5};}
   const nx=A.N.find(q=>(q.x-p.x)*hx+(q.z-p.z)*hz>.3*q.d||q.d<q.o.half+6);
   if(best&&(!nx||best.d<=nx.d+2||nx.o===best.B.r)){const q=best.B.p;used.add(A);used.add(best.B);lay(A,[[p.x,p.y,p.z],best.X,[q.x,q.y,q.z]],A.r.cls,best.B);continue;}
   if(!nx)continue;
   A.on=nx.o;const al=((nx.x-p.x)*hx+(nx.z-p.z)*hz)/nx.d;let q=nx;
   if(al>.3){/* straight on till it meets the middle of it */let b=null;for(let i=1;i<nx.o.n;i++){const c=nx.o.pts[i-1],d=nx.o.pts[i];if(Math.abs(c.x-p.x)>90||Math.abs(c.z-p.z)>90)continue;const ex=d.x-c.x,ez=d.z-c.z,den=hx*ez-hz*ex;if(Math.abs(den)<1e-6)continue;const u=((c.x-p.x)*ez-(c.z-p.z)*ex)/den,v=((c.x-p.x)*hz-(c.z-p.z)*hx)/den;if(u>0&&u<nx.d*2+6&&v>=0&&v<=1&&(!b||u<b.u))b={u,x:p.x+hx*u,z:p.z+hz*u,y:lerp(c.y,d.y,v)};}if(b)q=b;used.add(A);lay(A,[[p.x,p.y,p.z],[q.x,q.y,q.z]],A.r.cls);}
   else{/* it runs alongside: bend over to it */const s=nx.tx*hx+nx.tz*hz>0?1:-1,g=Math.min(16,nx.d*1.1+4),T=nx.o.pts.reduce((a,c)=>{const d=Math.hypot(c.x-nx.x-nx.tx*s*g,c.z-nx.z-nx.tz*s*g);return d<a[0]?[d,c]:a;},[1e9])[1];used.add(A);lay(A,[[p.x,p.y,p.z],[p.x+hx*g*.6,(p.y+T.y)/2,p.z+hz*g*.6],[T.x,T.y,T.z]],A.r.cls);}}}
/* a side road that meant to stop at the road it joins, but ran on over it and out on the far side: r.stub says where it should have stopped, as
   fractions of its samples [from, to], and past that it's drawn as grass. Its points stay, as shops and houses were given their plots by them */
{const bb=new Map(ROADS.map(r=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of r.pts){a=Math.min(a,p.x);b=Math.max(b,p.x);c=Math.min(c,p.z);d=Math.max(d,p.z);}return[r,[a,b,c,d]];})),on=(o,x,z,m)=>{const B=bb.get(o);if(x<B[0]-m||x>B[1]+m||z<B[2]-m||z>B[3]+m)return null;let b=null;for(let i=1;i<o.n;i++){const u=o.pts[i-1],v=o.pts[i];if(Math.abs(u.x-x)>m+30||Math.abs(u.z-z)>m+30)continue;const q=segDist(x,z,[u.x,u.z],[v.x,v.z]);if(q.d<m&&(!b||q.d<b.d))b={d:q.d,y:lerp(u.y,v.y,q.t),u,v};}return b;};
 for(const r of ROADS){if(r.closed||r.tunnel||r.len<60||!['a','b','lane','paved','yustone','dust','dirt','trail','altrk','alpath','yupath'].includes(r.cls))continue;for(const e of[0,1]){const L=e?r.pts.slice().reverse():r.pts,E=L[0];
   for(const o of ROADS){if(o===r||o.tunnel||o.pri<r.pri||o.cls==='slip'||o.closed)continue;const m=on(o,E.x,E.z,['a','b','lane'].includes(r.cls)?30:20);if(!m||m.d<o.half-.6||Math.abs(m.y-E.y)>1.5)continue;
     /* does it cross the middle of that one within the next few metres? */
     let k=0,X=null;for(;k<L.length-4&&L[k].s!==undefined&&Math.abs(L[k].s-E.s)<36&&!X;k++){const a=L[k],b=L[k+1];for(let i=1;i<o.n&&!X;i++){const c=o.pts[i-1],d=o.pts[i];if(Math.abs(c.x-a.x)>40||Math.abs(c.z-a.z)>40)continue;const den=(b.x-a.x)*(d.z-c.z)-(b.z-a.z)*(d.x-c.x);if(Math.abs(den)<1e-9)continue;const t=((c.x-a.x)*(d.z-c.z)-(c.z-a.z)*(d.x-c.x))/den,u=((c.x-a.x)*(b.z-a.z)-(c.z-a.z)*(b.x-a.x))/den;if(t>=0&&t<=1&&u>=0&&u<=1)X={k,t,y:lerp(c.y,d.y,u)};}}
     if(!X||X.k+X.t>L.length/2||ROADS.some(q=>q!==r&&q!==o&&!q.tunnel&&(w=>w&&w.d<q.half&&Math.abs(w.y-E.y)<2)(on(q,E.x,E.z,12))))continue;
     let f=X.k+X.t;/* a path or a stone street stops at the edge of the tarmac */if(!['a','b','lane'].includes(r.cls)&&o.half>r.half+.4)for(let q=0;q<60;q++){const g=f+.1,k=Math.min(L.length-2,Math.floor(g)),u=L[k],v=L[k+1],w=on(o,lerp(u.x,v.x,g-k),lerp(u.z,v.z,g-k),20);if(!w||w.d>o.half-.3)break;f=g;}(r.stub=r.stub||[0,r.n-1])[e]=e?r.n-1-f:f;break;}}}}
/* a road that stops a step or two short of a roundabout's edge goes on to it */
for(const r of ROADS){if(!['a','b','lane'].includes(r.cls)||r.closed||r.len<60)continue;for(const e of[0,1]){const p=r.pts[e?r.n-1:0],hx=p.tx*(e?1:-1),hz=p.tz*(e?1:-1);let g=null;for(const o of ROADS){if(o.cls!=='roundabout')continue;for(let i=1;i<o.n;i++){const a=o.pts[i-1],b=o.pts[i];if(Math.abs(a.x-p.x)>40||Math.abs(a.z-p.z)>40)continue;const q=segDist(p.x,p.z,[a.x,a.z],[b.x,b.z]);if(g===null||q.d-o.half<g)g=q.d-o.half;}}if(g!==null&&g>.15&&g<4){p.x+=hx*(g+.9);p.z+=hz*(g+.9);remeasure(r);}}}
/* ---------- 7. spatial index, flattening and roadAt ---------- */
const NG=new Map(),NG_S=60;
for(const r of ROADS)for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];const pad=r.half+50;
  for(let gx=Math.floor((Math.min(a.x,b.x)-pad)/NG_S);gx<=Math.floor((Math.max(a.x,b.x)+pad)/NG_S);gx++)
    for(let gz=Math.floor((Math.min(a.z,b.z)-pad)/NG_S);gz<=Math.floor((Math.max(a.z,b.z)+pad)/NG_S);gz++){const k=gx+','+gz;let l=NG.get(k);if(!l)NG.set(k,l=[]);l.push(r,i);}}
/* the ground under a road before roads level it: used to find bridges */
function onOtherRoad(x,z,y,self,m){const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));if(!l)return false;
  for(let k=0;k<l.length;k+=2){const o=l[k];if(o===self)continue;const i=l[k+1],a=o.pts[i-1],b=o.pts[i],q=segDist(x,z,[a.x,a.z],[b.x,b.z]);
    if(q.d<o.half+(m||.3)&&Math.abs(lerp(a.y,b.y,q.t)-y)<2)return true;}return false;}
function baseH(x,z){const save=roadFlatten;roadFlatten=null;const h=groundH(x,z);roadFlatten=save;return h;}
function roadBelow(x,z,y,self){const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));if(!l)return false;
  for(let k=0;k<l.length;k+=2){const r=l[k];if(r===self)continue;const i=l[k+1],a=r.pts[i-1],b=r.pts[i],q=segDist(x,z,[a.x,a.z],[b.x,b.z]);
    if(q.d<r.half+6&&lerp(a.y,b.y,q.t)<y-4.5)return true;}return false;}
for(const r of ROADS)if(!r.nv)for(const p of r.pts){
  if(r.tunnel){p.br=false;continue;}
  const rv=riverAt(p.x,p.z),wet=rv&&rv.d<rv.r.hw+12||r.city&&canalD(p.x,p.z)<16;
  p.br=p.y-baseH(p.x,p.z)>2.5&&(wet||roadBelow(p.x,p.z,p.y,r));}
/* the middle of a roundabout up on a bank is level with the road round it, and so is a bit of verge outside: no pit in there to ride down into */
for(const j of JUNCS)for(const s of[1,-1]){const r=j.roads[s>0?0:1];addPad(j.C[s][0],j.C[s][1],31,r.pts[0].y-.26);PADS[PADS.length-1].isle=j.RAD-r.half+.15;}
/* a bridge needs a run, not a single sample: widen each run a little so the deck covers the gap */
for(const r of ROADS){if(r.nv)continue;const f=r.pts.map(p=>p.br);for(let i=0;i<r.n;i++)if(f[i])for(let k=Math.max(0,i-3);k<=Math.min(r.n-1,i+3);k++)r.pts[k].br=true;}
/* Each road counts once, by its nearest open stretch, so the ground follows it up and down hill. cap is the highest
   the ground may stand: just under the road out to `m` metres past its edge (more than one square of the ground
   mesh, so no triangle can rise through the tarmac), then climbing away */
const RF_D=.24;
roadFlatten=function(x,z,m){
  const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));if(!l)return null;m=m||16;
  let tun=null,cap=1e9,sw=0,sy=0,W=0;
  for(let k=0;k<l.length;){const r=l[k];let d2=1e12,i=0,t=0;
    for(;k<l.length&&l[k]===r;k+=2){const j=l[k+1],a=r.pts[j-1],b=r.pts[j];if(a.br&&b.br)continue;const dx=b.x-a.x,dz=b.z-a.z;let u=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1);u=u<0?0:u>1?1:u;const ex=a.x+u*dx-x,ez=a.z+u*dz-z,q=ex*ex+ez*ez;if(q<d2){d2=q;i=j;t=u;}}
    const H=r.wide||r.half;if(!i||d2>(H+50)*(H+50))continue;const P=r.pts,a=P[i-1],b=P[i],d=Math.sqrt(d2),y=lerp(a.y,b.y,t)-RF_D;
    if(r.tunnel){if(d<r.half+25)tun=tun===null?y:Math.min(tun,y);continue;}
    let e=d-H,c=y;if(e<0)e=0;
    /* past the end of a road (or where it takes off onto a bridge) the ground is free to climb a little */
    if(!r.closed&&(t===0&&(i===1||P[i-2].br&&a.br)||t===1&&(i===r.n-1||b.br&&P[i+1].br))){const p=t?b:a,al=Math.abs((x-p.x)*p.tx+(z-p.z)*p.tz),lt=Math.max(0,Math.abs((x-p.x)*p.tz-(z-p.z)*p.tx)-H);e=Math.hypot(al,lt);c+=.2*al;}
    cap=Math.min(cap,c+Math.max(0,e-m));
    const w=smooth(50,m+1,e),g=w/((e+1)*(e+1));if(w<=0)continue;sw+=g;sy+=g*y;if(w>W)W=w;}
  if(tun!==null&&W<.999)return{h:tun,w:1,tunnel:true};
  return W>0?{h:sy/sw,w:W,cap}:null;
};
/* which road is at (x,z)? prefY picks the deck you're on where roads cross at different heights */
let linksOff=false;      /* true while Yunhai's houses are given their plots (yunhai.js): one that's in the way of a link is left out, but the rest stay where they always were */
function roadAt(x,z,prefY){
  const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));let br=null,bi=0,bt=0,bd=0,score=1e9;if(!l)return null;
  /* the nearest stretch of each road first, then the best road: judging every stretch by height made sloping roads feel like steps */
  for(let k=0;k<l.length;){const r=l[k];let d2=1e12,i=0,t=0;
    for(;k<l.length&&l[k]===r;k+=2){const j=l[k+1],a=r.pts[j-1],b=r.pts[j],dx=b.x-a.x,dz=b.z-a.z;let u=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1);u=u<0?0:u>1?1:u;const ex=a.x+u*dx-x,ez=a.z+u*dz-z,q=ex*ex+ez*ez;if(q<d2){d2=q;i=j;t=u;}}
    const d=Math.sqrt(d2);if(d>r.half+40||linksOff&&r.cls==='link')continue;
    let sc=d-halfAt(r,i,t);if(prefY!==undefined&&sc<.8)sc=Math.abs(lerp(r.pts[i-1].y,r.pts[i].y,t)-prefY)*3+d*(!r.closed&&(i===1&&t===0||i===r.n-1&&t===1)?.5:.01)-r.pri*2-100;   /* where two meet at a level, the bigger road; past its end a road only counts if nothing better is there */
    if(sc<score){score=sc;br=r;bi=i;bt=t;bd=d;}}
  if(!br)return null;const a=br.pts[bi-1],b=br.pts[bi];
  return{r:br,i:bi,t:bt,d:bd,y:lerp(a.y,b.y,bt),on:bd<halfAt(br,bi,bt)+.8,lim:a.lim,ped:a.ped,tx:a.tx,tz:a.tz,br:a.br&&b.br};
}
/* on a pavement? Its road's height there, or null. A pavement stops wherever another road's carriageway crosses it */
function pavedAt(x,z,y){const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));if(!l)return null;let h=null;
  for(let k=0;k<l.length;){const r=l[k];let d2=1e12,i=0,t=0;
    for(;k<l.length&&l[k]===r;k+=2){const j=l[k+1],a=r.pts[j-1],b=r.pts[j],dx=b.x-a.x,dz=b.z-a.z,u=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),v=u<0?0:u>1?1:u;if(u<0&&j===1||u>1&&j===r.n-1)continue;const ex=a.x+v*dx-x,ez=a.z+v*dz-z,q=ex*ex+ez*ez;if(q<d2){d2=q;i=j;t=v;}}
    const d=Math.sqrt(d2);if(d>r.half+3.05)continue;const yy=lerp(r.pts[i-1].y,r.pts[i].y,t);if(y!==undefined&&Math.abs(yy-y)>2.5)continue;
    if(d<r.half)return null;if(r.pave&&!inPeds(x,z)&&r.pave[Math.floor((i-1)/60)])h=yy;}
  return h;}
/* is there a carriageway, or a pavement, at a spot (or within m of it)? What a house is made of has to keep off both */
function kerbHit(x,z,y,m){const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));if(!l)return false;m=m||0;
  for(let k=0;k<l.length;){const r=l[k];let d2=1e12,i=0,t=0;
    for(;k<l.length&&l[k]===r;k+=2){const j=l[k+1],a=r.pts[j-1],b=r.pts[j],dx=b.x-a.x,dz=b.z-a.z,v=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1);if(v<0&&j===1||v>1&&j===r.n-1)continue;const u=v<0?0:v>1?1:v,ex=a.x+u*dx-x,ez=a.z+u*dz-z,q=ex*ex+ez*ez;if(q<d2){d2=q;i=j;t=u;}}
    if(!i||r.tunnel||Math.abs(lerp(r.pts[i-1].y,r.pts[i].y,t)-y)>3)continue;if(Math.sqrt(d2)<halfAt(r,i,t)+(r.pave&&r.pave[Math.floor((i-1)/60)]?3.05:.15)+m)return true;}
  return false;}
/* a bridge at the edge of a square: the paving goes on over it, level with the road, out to the parapet, and fills the corner where a walk comes in at a
   slant. The height there, or null; nothing for anyone down on the water */
function squareDeck(x,z,y,r){if(r.r.tunnel||y!==undefined&&Math.abs(r.y-y)>2.5||!inPeds(x,z)||groundH(x,z)>r.y-.6)return null;
  const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S))||[],near=new Set();let h=null;for(let k=0;k<l.length;k+=2){const o=l[k],j=l[k+1],a=o.pts[j-1],b=o.pts[j];if(o.tunnel)continue;const q=segDist(x,z,[a.x,a.z],[b.x,b.z]),e=q.d-o.half,yy=lerp(a.y,b.y,q.t);if(e>5||Math.abs(yy-r.y)>1)continue;near.add(o);
    if(e<3.1&&o.pave&&o.pave[Math.floor((j-1)/60)])h=yy;}
  return h!==null?h+.03:near.size>1&&[...near].some(o=>o.pave)?r.y+.03:null;}
/* once a country's houses all have their plots: any side or back wall that stands on another road's pavement is pulled in to its edge. Nobody's plot
   moves for it. L: [{x,z,y,w,d,rot}], fronts on +z. What's solid and what keeps the rain off (env.js) go in with the wall */
function kerbPull(L){for(const b of L){const c=Math.cos(b.rot),s=Math.sin(b.rot),on=(u,v)=>kerbHit(b.x+u*c+v*s,b.z-u*s+v*c,b.y),run=f=>[-.5,-.25,0,.25,.5].some(f);let u0=-b.w/2,u1=b.w/2,v0=-b.d/2;const v1=b.d/2,U=()=>u1-u0,k0=b.w*.62,k1=b.d*.62;
    while(U()>k0&&run(t=>on(u0,t*b.d*.96)))u0+=.2;while(U()>k0&&run(t=>on(u1,t*b.d*.96)))u1-=.2;while(v1-v0>k1&&run(t=>on((u0+u1)/2+t*U(),v0)))v0+=.2;
    if(U()===b.w&&v1-v0===b.d)continue;const u=(u0+u1)/2,v=(v0+v1)/2,x=b.x+u*c+v*s,z=b.z-u*s+v*c,du=(b.w-U())/2,dv=(b.d-(v1-v0))/2;
    for(const G of[CG,RG]){const l=G.get(Math.floor(b.x/CGS)+','+Math.floor(b.z/CGS))||[];for(const q of l)if(q.x===b.x&&q.z===b.z&&q.hw){q.x=x;q.z=z;q.hw-=du;q.hd-=dv;}}
    b.x=x;b.z=z;b.w=U();b.d=v1-v0;}}
/* surface height where you are: road deck if on one, else the ground */
let courtAt=null;    /* towns.js: on a parking court? */
let deckAt=null;      /* ferry.js: (x,z,y) -> height of a ferry's deck or ramp there, or null */
/* where a sign on posts stands: on the ground, or, if there's a bank in front of any of the board, on posts long enough to see it over that. post: how high the bottom of it is; w: how wide */
/* Signs beside a road are bigger than they'd be in life, up to twice: at the size they are out there you couldn't read them off a screen till you'd gone by. signK(w): how much bigger one w metres wide is made.
   RSIGN: every one there is, for tools/check/look.js. signSeen(r,s,dir,x,z,w): from how much of the last sixty metres, riding road r in direction dir up to s, can you see one w wide that stands at x,z? 0 to 1:
   houses and tree trunks (with a bit for their leaves) are in the way, and people and kerbs aren't */
const signK=w=>w>=4.4?1.5:w>=2.2?1.9:1.6,RSIGN=[],signReg=(g,w,h,post)=>{RSIGN.push({g,w,h,post});return g;};
function signLine(ax,az,bx,bz,y){const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/.6);for(let i=1;i<n-1;i++){const t=i/n,x=lerp(ax,bx,t),z=lerp(az,bz,t),l=CG.get(Math.floor(x/CGS)+','+Math.floor(z/CGS));if(!l)continue;const yy=y+lerp(1.4,2.4,t);for(const c of l){if(c.y0!==undefined&&(c.y1<yy||c.y0>yy))continue;const dx=x-c.x,dz=z-c.z;if(!c.t){if(c.r>=.25&&dx*dx+dz*dz<(c.r===.4?1.5:c.r+.1)**2)return false;}else if((c.hw>.35&&c.hd>.35||c.y0===undefined&&Math.max(c.hw,c.hd)>2/* the wall of a shop */)&&Math.abs(dx*c.co-dz*c.si)<c.hw+.1&&Math.abs(dx*c.si+dz*c.co)<c.hd+.1)return false;}}return true;}
function signSeen(r,s,dir,x,z,w){let n=0,k=0;const q=roadAlong(r,clamp(s,1,r.len-1)),tx=q.tx*dir,tz=q.tz*dir;for(const d of[18,28,40,56]){const S=s-dir*d;if(S<1||S>r.len-1)continue;const p=roadAlong(r,S),o=(r.wide||r.half)*.45;for(const e of[-.42,0,.42]){n++;if(signLine(p.x+p.tz*dir*o,p.z-p.tx*dir*o,x-tz*w*e,z+tx*w*e,p.y))k++;}}return n?k/n:1;}
/* is there one within m metres that looks the same way? They stand in front of one another, else */
const signNear=(x,z,yaw,m)=>RSIGN.some(({g})=>Math.abs(g.position.x-x)<m&&Math.abs(g.position.z-z)<m&&Math.cos(g.rotation.y-yaw)>.7&&Math.hypot(g.position.x-x,g.position.z-z)<m);
/* the nearest place to s metres along road r for a sign w wide, for whoever's riding dir, side 1 on their left: not in a wall or a tree, not in another road, and to be seen from the road. [metres along, how big it can be (1 all of it), x, z] */
function signFit(r,s,dir,w,out,side,post){const q=side||1;for(const see of[.9,.6])for(const k of[1,.8,.6])for(const d of[0,-8,8,-16,16,-26,26,-38,38,-52]){const S=s+d*dir;if(S<2||S>r.len-2)continue;const p=roadAlong(r,S),tx=p.tx*dir,tz=p.tz*dir,o=(r.wide||r.half)+out+w*k/2,x=p.x+tz*o*q,z=p.z-tx*o*q;let bad=signNear(x,z,Math.atan2(-tx,-tz),30);for(const e of[-.5,-.25,0,.25,.5]){const X=x-tz*w*k*e,Z=z+tx*w*k*e,h=roadAt(X,Z,p.y),c=collideWorld(X,Z,.25,p.y+post+.4);if(h&&h.d<h.r.half+.3||c.hit)bad=true;}if(bad||Math.abs(groundH(x,z)-p.y)>3.2||signSeen(r,S,dir,x,z,w*k)<see)continue;return[S,k,x,z,Math.atan2(-tx,-tz)];}return null;}
function signY(x,z,yaw,w,post){const y=groundH(x,z),c=Math.cos(yaw),s=Math.sin(yaw);let m=-1e9;for(let u=-1;u<=1;u+=.25)for(const f of[0,.7,1.6])m=Math.max(m,groundH(x+c*u*w/2+s*f,z-s*u*w/2+c*f));return Math.max(y,m+.15-post);}
/* the same for one beside a road: of the spots within forty metres of s, the first where it needn't stand on stilts. at(s): [x,z,yaw] there, or null */
function signSpot(s,w,post,at){let best=s,bh=1e9;for(const d of[0,8,-8,16,-16,25,-25,40,-40]){const q=at(s+d);if(!q)continue;const h=signY(q[0],q[1],q[2],w,post)-groundH(q[0],q[1])+Math.abs(d)*.008;if(h<bh-.01){bh=h;best=s+d;}if(bh<.45)break;}return best;}
function surfaceH(x,z,prefY){if(deckAt){const d=deckAt(x,z,prefY);if(d!==null)return d;}if(onQuay(x,z))return QUAY_H;{const c=courtAt&&courtAt(x,z);if(c)return c.s.y+.07;}const r=roadAt(x,z,prefY);if(r&&r.d>r.r.half&&r.d<r.r.half+3.1){const p=pavedAt(x,z,r.y);if(p!==null)return p+.16;}if(r&&!r.on&&r.d<r.r.half+5){const y=squareDeck(x,z,prefY,r);if(y!==null)return y;}if(r&&r.on&&!(r.r.rope&&prefY<r.y-12)){if(r.r.cap&&(r.t===0&&r.i===1&&r.r.cap&1||r.t===1&&r.i===r.r.n-1&&r.r.cap&2)&&r.d>.05)return r.y+.16;return r.y+.03;}return groundH(x,z);}

/* ---------- 8. meshes ---------- */
/* road surfaces are painted by the shader: tarmac, wheel tracks, crisp UK markings and cat's eyes.
   m = metres right of the centre line, s = metres along the road, H = half width */
const ROAD_FRAG=`varying vec2 vRd;
float dash(float s,float on,float per){float a=fwidth(s)*.8,x=mod(s,per);return mix(smoothstep(0.,a,x)*smoothstep(on+a,on,x),on/per,smoothstep(.15,.6,a/per));}
float ln(float m,float c,float w){return band(m,c,w,fwidth(m)*.75);}
`;
const LINES={
  motorway:'w+=ln(am,2.35,.09)+ln(am,10.2,.1)+ln(am,6.2,.07)*dash(vRd.y,2.,9.);grass=1.-smoothstep(1.35,1.6,am);eye=ln(am,6.2,.05)+ln(am,2.12,.05)+ln(am,10.42,.05);eyeC=am<3.?vec3(1.,.6,.1):am>9.?vec3(1.,.1,.08):vec3(1.);',
  dual:'w+=ln(am,2.,.08)+ln(am,9.5,.09)+ln(am,5.75,.06)*dash(vRd.y,2.,9.);grass=1.-smoothstep(1.2,1.45,am);eye=ln(am,5.75,.05)+ln(am,1.78,.05)+ln(am,9.72,.05);eyeC=am<3.?vec3(1.,.6,.1):am>9.?vec3(1.,.1,.08):vec3(1.);',
  ring:'w+=ln(am,.16,.05)+ln(am,7.4,.07)+ln(am,3.9,.05)*dash(vRd.y,2.,6.);eye=ln(am,.0,.05);',
  a:'w+=ln(m,0.,.06)*dash(vRd.y,4.,6.)+ln(am,H-.45,.06);eye=ln(m,0.,.05);',
  b:'w+=ln(m,0.,.05)*dash(vRd.y,2.,6.)+ln(am,H-.35,.04)*dash(vRd.y,1.,4.5);eye=ln(m,0.,.05);',
  lane:'float cr=smoothstep(.9,.0,am)*vn(vWP.xz*1.7);tar=mix(tar,vWP.z<-21000.&&vWP.x<30000.?vec3(.74,.78,.84):vec3(.27,.31,.2),smoothstep(.35,.75,cr)*.7);tar=mix(tar,vec3(.3,.27,.21),smoothstep(H-1.1,H,am+vn(vWP.xz*.9)*.6));',
  street:'w+=ln(m,0.,.05)*dash(vRd.y,2.,6.);y+=(ln(am,H-.28,.04)+ln(am,H-.48,.04))*step(.45,h21(floor(vRd.yy/48.)));',
  slip:'w+=ln(am,H-.5,.07);eye=ln(am,H-.3,.05);eyeC=m>0.?vec3(1.,.6,.1):vec3(1.,.1,.08);',
  roundabout:'w+=ln(m,H-.4,.06);',      /* the inner edge. The outer one has gaps in it: see below */
  pedestrian:'tar=vec3(.50,.46,.40)*(.86+.2*h21(floor(vec2(m/.6,vRd.y/.9+floor(m/.6)*.5))));vec2 sl=abs(fract(vec2(m/.6,vRd.y/.9+floor(m/.6)*.5))-.5);float ga=fwidth(m)*1.6;tar*=1.-.3*max(smoothstep(.5-.03-ga,.5,sl.x),smoothstep(.5-.02-ga,.5,sl.y))*smoothstep(.5,.05,ga);',
  pad:'w+=(ln(abs(am-17.5),0.,2.6)>.5?ln(mod(vRd.y,2.7),1.35,.05):0.)+ln(am,14.9,.04);'};
LINES.track='tar*=.86;float kb=smoothstep(H-.95,H-.85,am);tar=mix(tar,mix(vec3(.72,.12,.10),vec3(.86,.85,.82),step(.5,fract(vRd.y/3.))),kb);w+=ln(am,H-1.1,.06);';
LINES.paved='vec2 st=vec2(m/.23,vRd.y/.17);st.y+=.5*mod(floor(st.x),2.);float sg=h21(floor(st)),sf=smoothstep(.45,.08,max(fwidth(st.x),fwidth(st.y))*.45);vec2 se=abs(fract(st)-.5);tar=mix(vec3(.46,.41,.33),vec3(.60,.545,.45),n1*.6+.2)*(1.+sf*((sg-.5)*.34-.42*smoothstep(.36,.5,max(se.x,se.y))));tar=mix(tar,vec3(.62,.585,.51)*(.9+.2*h21(vec2(floor(vRd.y/.8),2.))),smoothstep(H-.42,H-.38,am));tar*=1.-.12*smoothstep(.45,.0,abs(am-.0))*sf;';      /* setts with a flat kerb: Dalmalio's old streets */
/* Tortanya: swept earth in town, a dirt road with two wheel tracks and stones between, a trail one bike wide, and planks */
LINES.dust='tar=mix(vec3(.62,.43,.28),vec3(.72,.56,.38),n1*.6+.2*n2)*(1.+(gr-.5)*.14*near);tar=mix(tar,vec3(.52,.38,.27)*(.75+.4*h21(vec2(floor(vRd.y/.55),3.))),smoothstep(H-.36,H-.32,am+.04*n2));tar*=1.-.16*smoothstep(.25,.0,abs(am-1.1))*n1;';
LINES.dirt='tar=mix(vec3(.54,.27,.15),vec3(.68,.42,.25),n1*.7+.2*n2)*(1.+(gr-.5)*.22*near);float wt=smoothstep(.75,.15,abs(am-1.25+.3*(vn(vRd.yy*.05)-.5)));tar=mix(tar*vec3(.92,.88,.84),tar*1.12,wt);tar=mix(tar,vec3(.47,.40,.20)*(.7+.6*n2),smoothstep(.55,.15,am)*smoothstep(.45,.75,vn(vWP.xz*.8))*.7);tar*=1.-.28*smoothstep(.74,.80,vn(vWP.xz*2.3+7.))*near;tar=mix(tar,vec3(.55,.35,.20)*(.8+.4*n2),smoothstep(H-.8,H,am+(n2-.5)*.7)*.8);soft=smoothstep(H,H-1.1,am+(vn(vWP.xz*1.1)-.5)*.8+(vn(vWP.xz*.27)-.5)*.4);';
LINES.trail='float jg=smoothstep(-9300.,-10700.,vWP.x);tar=mix(mix(vec3(.50,.23,.12),vec3(.67,.38,.21),n1*.7+.2*n2),mix(vec3(.30,.17,.10),vec3(.44,.27,.16),n1*.7+.2*n2),jg)*(1.+(gr-.5)*.24*near);tar*=1.+.12*smoothstep(.5,.1,am);tar=mix(tar,mix(vec3(.53,.32,.18),vec3(.21,.17,.09),jg)*(.8+.4*n2),smoothstep(H-.55,H+.02,am+(vn(vWP.xz*1.4)-.5)*.75));tar*=1.-.30*smoothstep(.75,.82,vn(vWP.xz*2.7+3.))*near;float rt=smoothstep(.035,.012,abs(fract(vRd.y*.071+m*.05+.6*vn(vec2(m*1.3,floor(vRd.y*.071))))-.5));tar=mix(tar,vec3(.27,.18,.11),rt*jg*.8);soft=smoothstep(H+.02,H-.62,am+(vn(vWP.xz*1.4)-.5)*.55+(vn(vWP.xz*.37)-.5)*.3);';
LINES.plank='float pk=vRd.y/.30,pf=fract(pk),ph=h21(vec2(floor(pk),5.)),pa=smoothstep(.5,.1,fwidth(pk));tar=mix(vec3(.46,.33,.21),vec3(.62,.49,.34),ph)*(.82+.3*vn(vec2(m*1.2,pk*9.)));tar*=1.-pa*.9*smoothstep(.40,.47,abs(pf-.5));';
/* Altanuur: pale gravel with two wheel tracks and loose stuff between, a track across the grass (or the salt, or the sand), and a path */
LINES.algrav='tar=mix(vec3(.52,.47,.37),vec3(.66,.60,.48),n1*.7+.2*n2)*(1.+(gr-.5)*.30*near);float wt=max(smoothstep(.7,.1,abs(am-1.2)),smoothstep(.6,.1,abs(am-2.9))*.7);tar=mix(tar*vec3(.90,.88,.86),tar*1.10,wt);tar*=1.-.12*smoothstep(.55,.9,sin(vRd.y*7.+vn(vWP.xz*.6)*4.))*wt*near;tar=mix(tar,vec3(.50,.45,.25)*(.8+.4*n2),smoothstep(H-1.,H,am+(n2-.5)*.8)*.75);';
LINES.altrk='tar=mix(vec3(.45,.36,.23),vec3(.58,.48,.31),n1*.7+.2*n2)*(1.+(gr-.5)*.26*near);float wt=smoothstep(.62,.12,abs(am-.85+.3*(vn(vRd.yy*.06)-.5)));vec3 gs=vec3(.47,.44,.21)*(.75+.5*n2);tar=mix(tar,gs,smoothstep(.5,.1,am)*smoothstep(.3,.6,vn(vWP.xz*.7))*.8);tar=mix(tar*.95,tar*1.1,wt);tar=mix(tar,gs,smoothstep(H-1.1,H,am+(n2-.5)*.9)*.85);{float sd=length((vWP.xz-vec2(52350.,-33400.))/vec2(1400.,1250.)),st=length((vWP.xz-vec2(47350.,-28350.))/vec2(930.,700.));tar=mix(tar,vec3(.76,.62,.40)*(.86+.2*n1)*(1.-.10*wt),smoothstep(.98,.80,sd));tar=mix(tar,mix(vec3(.66,.67,.67),vec3(.52,.54,.57),wt*.7)*(.92+.12*n2),smoothstep(1.02,.94,st));}soft=smoothstep(H,H-1.1,am+(vn(vWP.xz*1.1)-.5)*.8+(vn(vWP.xz*.27)-.5)*.4);';
LINES.alpath='tar=mix(vec3(.44,.35,.23),vec3(.58,.47,.31),n1*.7+.2*n2)*(1.+(gr-.5)*.26*near);tar=mix(tar,vec3(.48,.45,.22)*(.75+.5*n2),smoothstep(H-.6,H,am+(vn(vWP.xz*1.4)-.5)*.8));if(vWP.x>44900.&&vWP.x<45800.)tar*=vec3(1.12,.72,.55);soft=smoothstep(H+.02,H-.55,am+(vn(vWP.xz*1.4)-.5)*.5+(vn(vWP.xz*.37)-.5)*.25);';
/* where horses have gone round and round for a few hundred years (js/am/algather.js): trodden earth with the grass coming through it, and hoof prints */
LINES.gallop='vec2 hp=vWP.xz*vec2(1.9,1.9);vec2 hi=floor(hp),hf=fract(hp)-.5;float ha=h21(hi+3.)*6.28;hf+=(vec2(h21(hi),h21(hi+9.))-.5)*.5;float hr=length(hf*vec2(1.,1.15)),hk=smoothstep(.075,.03,abs(hr-.16))*step(-.45,dot(normalize(hf+1e-4),vec2(cos(ha),sin(ha))))*step(.35,h21(hi+17.))*near;tar=mix(vec3(.375,.300,.185),vec3(.505,.415,.265),n1*.6+.3*n2)*(1.+(gr-.5)*.28*near);tar=mix(tar,mix(vec3(.50,.43,.215),vec3(.40,.41,.19),n2),smoothstep(.50,.72,vn(vWP.xz*.55)*.6+vn(vWP.xz*.13)*.4)*.75);tar*=1.-.34*hk;tar=mix(tar,vec3(.49,.43,.22)*(.8+.4*n2),smoothstep(H-1.3,H,am+(vn(vWP.xz*.9)-.5)*1.2)*.8);soft=smoothstep(H+.05,H-1.2,am+(vn(vWP.xz*1.1)-.5)*1.1+(vn(vWP.xz*.27)-.5)*.6)*.94;';
/* nor this (js/am/alnorth.js): a line no wider than whatever walked it, earth in the grass, needles in the woods, and up in the snow a trodden groove. It comes and goes */
LINES.wild='float hi=smoothstep(0.,1.,(vWP.y-430.*smoothstep(60600.,57200.,vWP.x)-1205.)/110.+(n1-.5)*.8);tar=mix(vec3(.335,.265,.165),vec3(.445,.360,.225),n1*.7+.2*n2)*(1.+(gr-.5)*.26*near);tar=mix(tar,vec3(.34,.395,.50)*(.86+.22*n2),hi);soft=smoothstep(H+.02,H-.50,am+(vn(vWP.xz*1.4)-.5)*.55+(vn(vWP.xz*.37)-.5)*.35)*(.34+.52*smoothstep(.25,.62,vn(vRd.yy*.055+3.)*.7+vn(vWP.xz*.8)*.3))*mix(1.,.8,hi);';
/* nobody's made this one. It's where the grass lies flat: a pale stripe for each wheel, brushed the way you're going, taller in the middle, and no edge you could point to */
LINES.algrass='vec3 gs=mix(vec3(.50,.43,.215),vec3(.37,.40,.185),smoothstep(.3,.75,vn(vWP.xz*.021)*.6+vn(vWP.xz*.11)*.4))*(.84+.3*n2);float wv=.22*(vn(vRd.yy*.05)-.5),wt=smoothstep(.52,.10,abs(am-.72+wv)),br=vn(vec2(m*26.,vRd.y*1.1))*.6+vn(vec2(m*9.,vRd.y*.35))*.4;vec3 fl=mix(vec3(.62,.55,.33),vec3(.70,.64,.42),br);tar=mix(gs,fl,wt*(.34+.40*br)*smoothstep(.15,.5,vn(vRd.yy*.021+3.)+.25));tar*=1.+(gr-.5)*.16*near;tar=mix(tar,vec3(.44,.36,.23),wt*smoothstep(.72,.86,vn(vWP.xz*.45))*.45);soft=smoothstep(H,H-.75,am+(vn(vWP.xz*1.2)-.5)*.5)*.92;';
LINES.bridge=LINES.a;LINES.promenade=LINES.pedestrian;
/* paths and tracks have no edge: they thin out into whatever's beside them, and at an end into whatever's there. So these are see-through at the sides, with the ground going on underneath (js/yuland.js), and aE,
   on their corners, says how near an end it is. Their paint gives soft: how solid */
const SOFTROAD=new Set(['wild','gallop','yupath','yugrass','alpath','algrass','altrk','trail','dirt']);
/* at an end that lies on another road it stays solid */
const softFade=r=>r.fade||(r.fade=[0,r.n-1].map(i=>r.cls!=='link'&&!onOtherRoad(r.pts[i].x,r.pts[i].z,r.pts[i].y,r,1.4)?1:0));
function softEnds(r,ms){if(!SOFTROAD.has(r.mat||r.cls))return ms;const F=softFade(r);for(const m of[].concat(ms)){const rd=m.geometry&&m.geometry.attributes.rd;if(!rd||!SOFTROAD.has(m.material.userData.road))continue;const a=new Float32Array(rd.count);for(let i=0;i<rd.count;i++){const s=rd.getY(i);a[i]=Math.max(F[0]?1-s/5:0,F[1]?1-(r.len-s)/5:0,0);}m.geometry.setAttribute('aE',new THREE.BufferAttribute(a,1));m.renderOrder=.5;}return ms;}
function roadMatFor(cls){
  const soft=SOFTROAD.has(cls),m=new THREE.MeshPhongMaterial({color:0xffffff,specular:0x111111,shininess:20,transparent:soft,depthWrite:!soft});m.userData.road=cls;
  return worldFX(m,{key:'road'+cls,vert:'attribute vec2 rd;varying vec2 vRd;'+(soft?'attribute float aE;varying float vE;':''),vertMain:'vRd=rd;'+(soft?'vE=aE;':''),photo:'own',frag:ROAD_FRAG+(soft?'varying float vE;':'')+'const float H='+RC[cls].half.toFixed(2)+';float gEye;vec3 gEyeC;',
    color:`{float m=vRd.x,am=abs(m),w=0.,y=0.,grass=0.,eye=0.,soft=1.;vec3 eyeC=vec3(1.);
      float n1=vn(vWP.xz*.35),n2=vn(vWP.xz*3.1),gr=h21(floor(vWP.xz*26.));float near=smoothstep(.06,.0,fwidth(m));
      vec3 tar=vec3(.205,.208,.222)*(.86+.24*n1+.08*n2+(gr-.5)*.16*near);
      float patchy=smoothstep(.62,.66,vn(vec2(vRd.y*.045,floor(m*.36)*3.7+7.)));tar*=1.-.13*patchy;
      /* real tarmac: two photographs of it at different sizes and turned from each other, so you don't see it come round again */
      if(uPhK>.01){vec2 q=vPH.xz,dx=dFdx(q),dy=dFdy(q);mat2 R=mat2(.8,.6,-.6,.8);float g=phG(q,1.6,dx,dy).r,g2=phG(R*q,4.096,R*dx,R*dy).r,f=smoothstep(.3,.02,fwidth(m));tar*=1.+uPhK*(g*.95+g2*.55)*f;gBp=(g*.0060+g2*.0030)*f;}
      ${RC[cls].paint||LINES[cls]||''}
      w*=.72+.28*smoothstep(.12,.5,n2+n1*.4);
      tar=mix(tar,vec3(.86,.86,.84),clamp(w,0.,1.)*.92);tar=mix(tar,vec3(.86,.66,.16),clamp(y,0.,1.)*.85);
      tar=mix(tar,vec3(.24,.32,.17)*(.8+.5*n2),grass);
      if(vWP.z<-20000.&&vWP.x<30000.)tar=mix(tar,vec3(.36,.34,.21)*(.8+.4*n2),grass*.75);
      if(vWP.x>30000.)tar=mix(tar,vec3(.40,.345,.20)*(.75+.5*n2),grass*.9);if(vWP.x<-60.)tar=mix(tar,vec3(.52,.42,.21)*(.75+.5*n2),grass*.9);      /* and a dry one in Dalmalio */
      /* Norvale: ploughed snow along the edges, and a dusting between the wheel tracks higher up */
      if(vWP.z<-20000.&&vWP.x<31400.){float sy=smoothstep(110.,300.,vWP.y+(n1-.5)*70.),sn=(1.-thawAt(vWP.xz))*max(smoothstep(H-1.05,H-.1,am+(n2-.5)*.7)*smoothstep(80.,200.,vWP.y),smoothstep(.62,.9,vn(vWP.xz*.16)*.6+n2*.4+.10*sy)*sy*.55*smoothstep(.1,.9,abs(abs(am-H*.5)-.75)))*smoothstep(31300.,29700.,vWP.x);tar=mix(tar,vec3(.66,.70,.77)*(.94+.1*n2),sn);}
      tar*=1.-uRain*.34;
      diffuseColor.rgb=tar;${soft?'diffuseColor.a=clamp(soft,0.,1.)*smoothstep(0.,.55,1.-vE+(n2-.5)*.5*step(.001,vE));':''}gEye=clamp(eye,0.,1.)*band(mod(vRd.y,18.),9.,.06,fwidth(vRd.y)*.6);gEyeC=eyeC;}`,
    emissive:`{vec3 dd=vWP-uHlP;float dl=length(dd),fr=smoothstep(.93,.985,dot(dd/dl,uHlD));totalEmissiveRadiance+=gEyeC*gEye*fr*uNight*smoothstep(230.,20.,dl)*2.4;}`});
}
const ROADMATS={};
for(const cls in RC){const m=roadMatFor(cls);m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2-RC[cls].pri*2;ROADMATS[cls]=m;}
/* a roundabout lies over the ends of the roads that run into it, and its give-way lines over that */
ROADMATS.roundabout.polygonOffsetFactor=-3;ROADMATS.roundabout.polygonOffsetUnits=-80;{const m=ROADMATS.giveway=roadMatFor('a');m.polygonOffset=true;m.polygonOffsetFactor=-4;m.polygonOffsetUnits=-130;}
const roadMat=ROADMATS.a;
const EARTHY=new Set(['wild','gallop','algrav','altrk','alpath','algrass','trail','track','dust','dirt','yupath','plank','yugrass']),_origApply=applyTime;
applyTime=function(h,rain){const n=_origApply(h,rain);for(const k in ROADMATS){const m=ROADMATS[k];/* a wet road has the sun in it, as a sheen and not as a second sun; earth, grass and gravel only go dark */if(EARTHY.has(k)){m.specular.setScalar(.01);m.shininess=8;continue;}m.specular.setScalar(.03+rain*.085);m.shininess=20+rain*26;}return n;};
/* pavements: slabs with a pale kerbstone along the road edge (rd.x = metres out from the kerb) */
const kerbMat=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x0a0a0a}),{key:'kerb',vert:'attribute vec2 rd;varying vec2 vRd;',vertMain:'vRd=rd;',photo:'own',frag:'varying vec2 vRd;',
  color:`{vec2 q=vec2(vRd.x/.75,vRd.y/.6+step(.5,fract(floor(vRd.x/.75)*.5))*.5);float r=h21(floor(q));vec2 e=abs(fract(q)-.5);float a=max(fwidth(q.x),fwidth(q.y));
    vec3 c=vec3(.44,.435,.43)*(.88+.2*r)*(.9+.2*vn(vWP.xz*.8));c*=1.-.28*smoothstep(.47-a,.5,max(e.x,e.y))*smoothstep(.6,.1,a);
    c=mix(vec3(.6,.6,.585)*(.9+.12*h21(vec2(floor(vRd.y/.92),3.))),c,smoothstep(.2,.23,vRd.x));
    /* each slab's cut from a different bit of the stone */if(uPhK>.01){vec2 dx=dFdx(vRd),dy=dFdy(vRd);float f=smoothstep(.12,.01,max(length(dx),length(dy)));vec3 g=phG(vRd+floor(q)*vec2(3.7,5.3),1.6,dx,dy),g2=phG(vRd+7.,1.1,dx,dy);c*=1.+uPhK*f*(g.b*.13+g.g*.16+g2.r*.46);gBp=f*(g.g*.0010+g2.r*.0022-.007*smoothstep(.46,.5,max(e.x,e.y)));}
    diffuseColor.rgb=c*(1.-uRain*.3);}`});
const deckMat=worldFX(new THREE.MeshPhongMaterial({color:0x8a8780,specular:0,side:THREE.DoubleSide,flatShading:true}),{photo:'concrete',key:'conc',color:'diffuseColor.rgb*=.8+.25*vn(vWP.xz*.6+vWP.y*2.)+.1*vn(vWP.xz*5.+vWP.y*7.);'});
const tunnelMat=worldFX(new THREE.MeshPhongMaterial({color:0x8a8a88,specular:0x111111,emissive:0x3a3020,side:THREE.DoubleSide,flatShading:true}),{photo:'concrete',key:'tun',color:'diffuseColor.rgb*=.85+.2*vn(vWP.xz*.5+vWP.y);'});
const tunnelLightMat=new THREE.MeshBasicMaterial({color:0xffe9b0});
const kerbFace=new THREE.MeshLambertMaterial({color:0x8f8e8a,side:THREE.DoubleSide,flatShading:true});
/* the tunnel portals: big stone blocks, weather-streaked */
const portalMat=worldFX(new THREE.MeshPhongMaterial({color:0xa9a08e,specular:0,flatShading:true}),{photo:'stone',key:'portal',color:`{vec2 p=vec2(vWP.x*.7+vWP.z*.72,vWP.y),a=fwidth(p);float row=floor(p.y/.9);vec2 q=vec2(p.x/1.9+.5*mod(row,2.),p.y/.9),e=abs(fract(q)-.5);float f=smoothstep(.5,.1,max(a.x/1.9,a.y/.9));
  diffuseColor.rgb*=(.86+.2*vn(p*vec2(.5,.12)))*(1.+f*((h21(floor(q))-.5)*.24-.38*smoothstep(.465,.5,max(e.x,e.y))));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.30,.17),smoothstep(.55,.85,vn(p*vec2(.35,.1)+5.))*.55);}`});
/* far out east a number good to 4 mm isn't good enough for something you're riding on: there a piece is measured from its own first point */
const farOrg=p=>p.x>46000?[p.x,p.z]:[0,0];
function farMove(m,O){if(O[0]){m.position.set(O[0],0,O[1]);m.updateMatrix();}return m;}
function ribbon(pts,i0,i1,l0,l1,yo,mat,uv){
  const O=farOrg(pts[i0]),pos=[],uvs=[],idx=[],flip=Math.abs(l0)>Math.abs(l1);
  for(let i=i0;i<=i1;i++){const p=pts[i],nx=-p.tz,nz=p.tx;
    pos.push(p.x+nx*l0-O[0],p.y+yo,p.z+nz*l0-O[1],p.x+nx*l1-O[0],p.y+yo,p.z+nz*l1-O[1]);if(uv==='kerb')uvs.push(flip?3:0,p.s,flip?0:3,p.s);else uvs.push(l0,p.s,l1,p.s);
    if(i>i0){const k=(i-i0)*2;idx.push(k-2,k-1,k,k-1,k+1,k);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(uv)g.setAttribute('rd',new THREE.Float32BufferAttribute(uvs,2));
  g.setIndex(idx);g.computeVertexNormals();return farMove(new THREE.Mesh(g,mat),O);
}
/* a box-section run along samples (bridge decks, parapets, tunnel walls) */
function boxRun(pts,i0,i1,l0,l1,y0,y1,mat){
  const pos=[],idx=[];
  for(let i=i0;i<=i1;i++){const p=pts[i],nx=-p.tz,nz=p.tx;
    for(const[l,y]of[[l0,y0],[l0,y1],[l1,y1],[l1,y0]])pos.push(p.x+nx*l,p.y+y,p.z+nz*l);
    if(i>i0){const b=(i-i0)*4,a=b-4;for(let f=0;f<4;f++){const f2=(f+1)%4;idx.push(a+f,b+f,a+f2,a+f2,b+f,b+f2);}}}
  if(mat===deckMat){const e=(i1-i0)*4;idx.push(0,1,2,0,2,3,e,e+2,e+1,e,e+3,e+2);}      /* closed off at the ends */
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  return new THREE.Mesh(g,mat);
}
/* the stretches of P, from sample a to sample b, where ok(point) holds, as lists of points: cut to within a hand's breadth of where it stops
   holding, not back at the last sample */
function edgeRuns(P,a,b,ok){const at=(k,t)=>{const A=P[k],B=P[k+1],tx=lerp(A.tx,B.tx,t),tz=lerp(A.tz,B.tz,t),l=Math.hypot(tx,tz)||1;return{x:lerp(A.x,B.x,t),y:lerp(A.y,B.y,t),z:lerp(A.z,B.z,t),s:lerp(A.s,B.s,t),tx:tx/l,tz:tz/l};},out=[];
  const end=(k,u,v)=>{for(let q=0;q<6;q++){const m=(u+v)/2;ok(at(k,m))?u=m:v=m;}return at(k,u);};let L=null;      /* u holds, v doesn't */
  for(let k=a;k<=b;k++){const o=ok(P[k]);if(o){if(!L)L=k>a?[end(k-1,1,0)]:[];L.push(P[k]);}else if(L){L.push(end(k-1,0,1));out.push(L);L=null;}}
  if(L)out.push(L);return out.filter(L=>L[L.length-1].s-L[0].s>.6);}
/* a piece of a road that ran on too far (r.stub): the road, and grass where it shouldn't have been */
function stubbed(r,i0,i1){const P=r.pts,[a,b]=r.stub,cut=(u,v)=>{if(v-u<.02)return null;const at=f=>{const k=Math.min(r.n-2,Math.floor(f)),t=f-k,A=P[k],B=P[k+1];return t<1e-6?A:{...A,x:lerp(A.x,B.x,t),y:lerp(A.y,B.y,t),z:lerp(A.z,B.z,t),s:lerp(A.s,B.s,t)};},L=[at(u)];for(let k=Math.floor(u)+1;k<v;k++)L.push(P[k]);L.push(at(v));return L;},out=[];
  const R=cut(clamp(a,i0,i1),clamp(b,i0,i1));if(R)out.push(...[].concat(stony(r)?pedPiece(r,0,R.length-1,R):tarPiece(r,R,0,R.length-1)));
  for(const L of[cut(i0,clamp(a,i0,i1)),cut(clamp(b,i0,i1),i1)]){if(!L)continue;const O=farOrg(L[0]),pos=[],col=[],aF=[],H=r.half+.3,at=(p,l,h)=>[p.x-p.tz*l,p.z+p.tx*l];
    for(let i=1;i<L.length;i++){const A=L[i-1],B=L[i],V=(p,l)=>{const q=at(p,l);return[q[0],p.y-.02,q[1],0,0,0];},cars=[],l=NG.get(Math.floor(A.x/NG_S)+','+Math.floor(A.z/NG_S))||[];
      for(let k=0;k<l.length;k+=2){const o=l[k];if(o===r)continue;const c=o.pts[l[k+1]-1],d=o.pts[l[k+1]],w=o.half+.15;if(Math.abs(c.y-A.y)<2.5)cars.push([at(c,-w),at(d,-w),at(d,w),at(c,w)]);}
      let G=[[V(A,-H),V(A,H),V(B,H),V(B,-H)]];for(const Q of cars)G=cutOut(G,Q,0);
      for(const P of G){let ar=0;P.forEach((p,k)=>{const q=P[(k+1)%P.length];ar+=p[0]*q[2]-q[0]*p[2];});if(Math.abs(ar)<.02)continue;for(let k=2;k<P.length;k++)for(const p of ar>0?[P[0],P[k],P[k-1]]:[P[0],P[k-1],P[k]]){const c=colourAt(p[0],p[2],p[1],0),q=LANDX.length&&landX(p[0],p[2]);pos.push(p[0]-O[0],p[1],p[2]-O[1]);col.push(c.r,c.g,c.b);aF.push(q?landFw(q,p[0],p[2]):NVON&&p[2]<NV_Z?-1:0);}}}
    if(!pos.length)continue;const g=new THREE.BufferGeometry();for(const[k,A,n]of[['position',pos,3],['color',col,3],['aF',aF,1]])g.setAttribute(k,new THREE.Float32BufferAttribute(A,n));g.computeVertexNormals();out.push(farMove(new THREE.Mesh(g,terrainMat),O));}
  for(const m of out)m.receiveShadow=true;return out;}
/* a slip road, but not the part of it that lies along the motorway's own tarmac: two sets of lines on top of each other, there */
function slipPiece(r,i0,i1){const P=r.pts,O=farOrg(P[i0]),pos=[],rd=[],H=r.half,at=(p,l)=>[p.x-p.tz*l,p.z+p.tx*l];
  for(let i=i0+1;i<=i1;i++){const A=P[i-1],B=P[i],V=(p,l)=>{const q=at(p,l);return[q[0],p.y+.04,q[1],l,p.s,0];},l=NG.get(Math.floor(A.x/NG_S)+','+Math.floor(A.z/NG_S))||[];let G=[[V(A,-H),V(A,H),V(B,H),V(B,-H)]];
    for(let k=0;k<l.length&&G.length;k+=2){const o=l[k];if(o.cls!=='motorway')continue;const c=o.pts[l[k+1]-1],d=o.pts[l[k+1]],w=o.half-.05;if(Math.abs((c.y+d.y)/2-A.y)<1.2)G=cutOut(G,[at(c,-w),at(d,-w),at(d,w),at(c,w)],0);}
    for(const Q of G){let ar=0;Q.forEach((p,k)=>{const q=Q[(k+1)%Q.length];ar+=p[0]*q[2]-q[0]*p[2];});if(Math.abs(ar)<.01)continue;for(let k=2;k<Q.length;k++)for(const p of ar>0?[Q[0],Q[k],Q[k-1]]:[Q[0],Q[k-1],Q[k]]){pos.push(p[0]-O[0],p[1],p[2]-O[1]);rd.push(p[3],p[4]);}}}
  if(!pos.length)return[];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('rd',new THREE.Float32BufferAttribute(rd,2));g.computeVertexNormals();const m=farMove(new THREE.Mesh(g,ROADMATS.slip),O);m.receiveShadow=true;return m;}
/* is this bit of road (s, as the countries' own lists have them) past its end here: t is 0 or 1 and no other road carries on from there? What's beyond the end of a
   road isn't beside it, so its strip doesn't cover that, and whoever passes there has to lay the ground themselves */
let _loose=null;function looseEnd(s,t){if(t>0&&t<1)return false;const k=t?'e1':'e0';if(s[k]!==undefined)return s[k];if(!_loose){_loose=new Map();for(const r of ROADS)if(!r.closed)for(const p of[r.pts[0],r.pts[r.n-1]]){const c=Math.round(p.x/8)+','+Math.round(p.z/8);let l=_loose.get(c);if(!l)_loose.set(c,l=[]);l.push(p);}}
  /* the joints of the last few metres count as well: from behind the end, those are what's nearest of the pieces after the first */
  const x=s.ax+t*s.dx,z=s.az+t*s.dz,i=Math.round(x/8),j=Math.round(z/8),N=[];for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)N.push(...(_loose.get((i+a)+','+(j+b))||[]));
  return s[k]=N.some(p=>Math.hypot(p.x-x,p.z-z)<13&&!N.some(q=>q!==p&&Math.abs(q.x-p.x)+Math.abs(q.z-p.z)<2));}
/* the strips of ground along a road's sides, in every country but Aldmoor. In the mouth of a side road a strip runs from the tarmac straight to a corner
   up the bank, and part of it would lie across the road it joins: a piece like that is cut small, and follows the ground.
   stripFill(pos,idx,more,ox,oz,N,gh) gives a function of two rows of N corners and a side; more: [list,size] of whatever else a corner has */
function stripFill(pos,idx,more,ox,oz,N,gh){const W=[[.34,.33],[.5,.5],[.5,0],[0,.5],[.75,.13],[.13,.75],[.12,.12]],on=(x,z)=>{const q=roadAt(x,z);return q&&!q.r.tunnel&&q.d<q.r.half-.1?q:null;},
    lies=(A,B,C)=>W.some(([u,v])=>{const w=1-u-v,g=k=>pos[A*3+k]*w+pos[B*3+k]*u+pos[C*3+k]*v,q=on(g(0)+ox,g(2)+oz),y=g(1);return q&&y>q.y-.02&&y<q.y+3;}),
    mid=(A,B)=>{const x=(pos[A*3]+pos[B*3])/2,z=(pos[A*3+2]+pos[B*3+2])/2,q=on(x+ox,z+oz),h=gh(x+ox,z+oz);pos.push(x,q?Math.min(h,q.y-.06):h,z);for(const[L,n]of more)for(let k=0;k<n;k++)L.push((L[A*n+k]+L[B*n+k])/2);return pos.length/3-1;},
    far=(a,b)=>Math.abs(pos[a*3]-pos[b*3])+Math.abs(pos[a*3+2]-pos[b*3+2]),
    fine=(A,B,C,d)=>{if(!d||far(A,B)+far(B,C)+far(C,A)<.6){idx.push(A,B,C);return;}const P=mid(A,B),Q=mid(B,C),R=mid(C,A);fine(A,P,R,d-1);fine(P,B,Q,d-1);fine(R,Q,C,d-1);fine(P,Q,R,d-1);};
  return(a,b,s)=>{const near=Math.min(far(a,a+N-1),far(b,b+N-1))<11,tri=(A,B,C)=>near&&lies(A,B,C)?fine(A,B,C,3):idx.push(A,B,C);
    for(let n=1;n<N;n++){const A=a+n-1,B=a+n,C=b+n-1,D=b+n;if(s>0){tri(A,B,C);tri(B,D,C);}else{tri(A,C,B);tri(B,C,D);}}};}
/* a road's own tarmac, but not where it lies on a bigger road's: the big one's lines go straight through, and a lane's muddy edges stop at it */
const twin=(r,o)=>(r.mat||r.cls)==='street'&&(o.mat||o.cls)==='street';
function tarPiece(r,P,i0,i1){const mat=ROADMATS[r.mat||r.cls],H=r.half,C=[];let any=false;for(let i=i0+1;i<=i1;i++){const A=P[i-1],B=P[i],cs=[],seen=new Set();
    for(const p of[A,B]){const l=NG.get(Math.floor(p.x/NG_S)+','+Math.floor(p.z/NG_S))||[];for(let k=0;k<l.length;k+=2){const o=l[k],j=l[k+1];if(o===r||o.pri<r.pri||o.pri===r.pri&&!twin(r,o)||o.tunnel||o.noMesh||o.cls==='roundabout'||o.cls==='slip'||stony(o)||o.stub&&(j-1>=o.stub[1]||j<=o.stub[0]))continue;const c=o.pts[j-1],d=o.pts[j];if(seen.has(c))continue;seen.add(c);
      const same=o.pri===r.pri;if(same&&Math.abs(c.tx*A.tx+c.tz*A.tz)>.85)continue;const w=o.half-(same?.02:.15);if(Math.min(c.x,d.x)-w>Math.max(A.x,B.x)+H||Math.max(c.x,d.x)+w<Math.min(A.x,B.x)-H||Math.min(c.z,d.z)-w>Math.max(A.z,B.z)+H||Math.max(c.z,d.z)+w<Math.min(A.z,B.z)-H)continue;
      const q=segDist((c.x+d.x)/2,(c.z+d.z)/2,[A.x,A.z],[B.x,B.z]);if(Math.abs((c.y+d.y)/2-lerp(A.y,B.y,q.t))>.6)continue;cs.push([c,d,w,same]);}}
    if(cs.length)any=true;C.push(cs);}
  if(!any)return ribbon(P,i0,i1,-H,H,.04,mat,true);
  const O=farOrg(P[i0]),pos=[],rd=[],nm=[],at=(p,l)=>[p.x-p.tz*l,p.z+p.tx*l],up=i=>{const a=P[Math.max(i0,i-1)],b=P[Math.min(i1,i+1)],g=(b.y-a.y)/Math.max(.1,b.s-a.s);return[-P[i].tx*g,-P[i].tz*g];};
  for(let i=i0+1;i<=i1;i++){const A=P[i-1],B=P[i],V=(p,l)=>{const q=at(p,l);return[q[0],p.y+.04,q[1],l,p.s,0];},na=up(i-1),nb=up(i);let G=[[V(A,-H),V(A,H),V(B,H),V(B,-H)]];
    const X=[];for(const[c,d,w,same]of C[i-1-i0].sort((a,b)=>a[3]-b[3])){G=cutOut(G,[at(c,-w),at(d,-w),at(d,w),at(c,w)],0,same?X:null);if(!G.length)break;}
    for(const Q of X)G.push(Q.map(p=>[p[0],p[1],p[2],1.6+p[3]*.06,p[0],0]));      /* where two streets cross: bare tarmac, no yellow lines over the mouth of either. Both lay it, and it looks the same, so nothing shows where one lies a little higher */
    for(const Q of G){let ar=0;Q.forEach((p,k)=>{const q=Q[(k+1)%Q.length];ar+=p[0]*q[2]-q[0]*p[2];});if(Math.abs(ar)<.01)continue;for(let k=2;k<Q.length;k++)for(const p of ar>0?[Q[0],Q[k],Q[k-1]]:[Q[0],Q[k-1],Q[k]]){const t=clamp((p[4]-A.s)/Math.max(.1,B.s-A.s),0,1),nx=lerp(na[0],nb[0],t),nz=lerp(na[1],nb[1],t),L=Math.hypot(nx,1,nz);pos.push(p[0]-O[0],p[1],p[2]-O[1]);rd.push(p[3],p[4]);nm.push(nx/L,1/L,nz/L);}}}
  if(!pos.length)return[];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nm,3));g.setAttribute('rd',new THREE.Float32BufferAttribute(rd,2));return farMove(new THREE.Mesh(g,mat),O);}
const ROADMESHES=[];
/* Road surfaces, pavements, barriers, bridges and walls are only made as you come near them, nearest first and a few
   milliseconds' worth a frame, and thrown away again a kilometre further out. Everything they need to know about the
   roads is worked out at the start, so where things are never depends on what has been built.
   roadPiece(pts,i0,i1,w,make,far)  samples i0 to i1 of a road, w metres to either side. make() gives the mesh, or a list
   of them, and has to give the same one every time. far: how far off it can be seen from, 2250 m if you don't say */
const ROADP=[],ROADQ=[];let _rcx=1e9,_rcz=1e9;
function roadPiece(pts,i0,i1,w,make,far){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=i0;i<=i1;i++){const p=pts[i];if(p.x<a)a=p.x;if(p.x>b)b=p.x;if(p.z<c)c=p.z;if(p.z>d)d=p.z;}
  ROADP.push({x:(a+b)/2,z:(c+d)/2,r:Math.hypot(b-a,d-c)/2+w,far:far||2250,make,m:null,d:0});}
/* is there anything still to be made that you'd miss from where you are? */
const roadsBusy=()=>ROADQ.length>0&&ROADQ[ROADQ.length-1].d-ROADQ[ROADQ.length-1].r<2300;
function roadMake(p){p.m=[].concat(p.make()||[]);for(const m of p.m){m.updateMatrix();m.matrixAutoUpdate=false;scene.add(m);}}
function roadDrop(p){for(const m of p.m){scene.remove(m);m.geometry.dispose();}p.m=null;}
/* cut the convex shape Q (corners [x,z]) out of convex polygons. A corner is [x,y,z,u,s,f]: f=1 when the edge from
   it to the next corner is an outside edge that needs an upright face. New edges get the flag nf */
function cutOut(polys,Q,nf,ins){const out=[];let ar=0;for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];ar+=a[0]*b[1]-b[0]*a[1];}const sg=ar>0?1:-1;
  for(const P of polys){let inn=P;const keep=[];
    for(let e=0;e<Q.length&&inn;e++){const a=Q[e],b=Q[(e+1)%Q.length],nx=(b[1]-a[1])*sg,nz=-(b[0]-a[0])*sg,l=Math.hypot(nx,nz);if(l<1e-6)continue;
      const D=inn.map(p=>((p[0]-a[0])*nx+(p[2]-a[1])*nz)/l);if(D.every(d=>d>-.004)){inn=null;break;}if(D.every(d=>d<.004))continue;
      const O=[],I=[];for(let i=0;i<inn.length;i++){const p=inn[i],q=inn[(i+1)%inn.length],dp=D[i],dq=D[(i+1)%inn.length];
        const x=()=>{const t=dp/(dp-dq);return[0,1,2,3,4].map(k=>p[k]+(q[k]-p[k])*t);};
        if(dp>=0)O.push(p.slice());else I.push(p.slice());
        if(dp>=0&&dq<0){const m=x();O.push([...m,nf]);I.push([...m,p[5]]);}
        else if(dp<0&&dq>=0){const m=x();I.push([...m,0]);O.push([...m,p[5]]);}}
      if(O.length>2)keep.push(O);inn=I.length>2?I:null;}
    if(inn){out.push(...keep);if(ins)ins.push(inn);}else out.push(P);}
  return out;}
/* the pavements along one piece of road, both sides: trimmed off wherever another road's carriageway runs, sharing the
   corners with other pavements, with upright faces along the kerb and round every cut end */
const PV=3,KB=.2;ROADS.forEach((r,i)=>r.ix=i);
/* what's laid in stone or trodden, and gives way to tarmac wherever the two meet */
const STONY=new Set(['wild','gallop','pedestrian','paved','yustone','dust','dirt','trail','altrk','algrass','alpath','yupath','plank','yustair','promenade']),stony=r=>STONY.has(r.mat||r.cls);
const inPeds=(x,z)=>PEDS.some(P=>Math.abs(P[0][0]-x)<900&&Math.abs(P[0][1]-z)<900&&inPoly(x,z,P));
/* where a street turns into a paved one in the middle of a crossroads, its tarmac carries on to the far side of the crossing. r.apron: how far, off each end */
for(const r of ROADS){if(r.cls==='pedestrian'||r.closed||r.tunnel)continue;for(const e of[0,1]){const p=r.pts[e?r.n-1:0],hx=p.tx*(e?1:-1),hz=p.tz*(e?1:-1);if(!ROADS.some(o=>o.cls==='pedestrian'&&[0,o.n-1].some(k=>Math.hypot(o.pts[k].x-p.x,o.pts[k].z-p.z)<9)))continue;
   let L=0;for(const o of ROADS){if(o===r)continue;for(let i=1;i<o.n;i++){const a=o.pts[i-1],b=o.pts[i];if(Math.abs(a.x-p.x)>25||Math.abs(a.z-p.z)>25||Math.abs(a.tx*hx+a.tz*hz)>.6||Math.abs(a.y-p.y)>2)continue;const q=segDist(p.x,p.z,[a.x,a.z],[b.x,b.z]);if(q.d>8)continue;const al=(lerp(a.x,b.x,q.t)-p.x)*hx+(lerp(a.z,b.z,q.t)-p.z)*hz;L=Math.max(L,al+Math.max(o.half,r.half));}}
   if(L>.3)(r.apron=r.apron||[0,0])[e]=Math.min(L,16);}}
const apronQuad=(r,e,m)=>{const p=r.pts[e?r.n-1:0],d=(e?1:-1)*r.apron[e],w=r.half+(m||0),at=(l,u)=>[p.x+p.tx*u-p.tz*l,p.z+p.tz*u+p.tx*l];return[at(-w,0),at(-w,d),at(w,d),at(w,0)];};
/* every bit of proper road, not paving, by the spot (x,z) at height y: corners [x,z] of each piece of carriageway */
function tarmacNear(x,z,y,self){const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S))||[],out=[],done=new Set(),at=(p,w)=>[p.x-p.tz*w,p.z+p.tx*w];
  for(let k=0;k<l.length;k+=2){const o=l[k],j=l[k+1],c=o.pts[j-1],d=o.pts[j];if(o===self||stony(o)||o.tunnel)continue;if(Math.abs((c.y+d.y)/2-y)<2.5&&!(o.stub&&(j-1>=o.stub[1]||j<=o.stub[0]))){/* a little longer than it is, so no sliver's left between one piece and the next round a bend */const L=Math.max(.1,d.s-c.s),gx=(d.x-c.x)/L*.4,gz=(d.z-c.z)/L*.4,A=j>1?1:0,B=j<o.n-1?1:0,q=(p,w,k)=>{const v=at(p,w);return[v[0]+gx*k,v[1]+gz*k];};out.push([q(c,-o.half,-A),q(d,-o.half,B),q(d,o.half,B),q(c,o.half,-A)]);}
    if(o.apron&&!done.has(o)){done.add(o);for(const e of[0,1])if(o.apron[e]&&Math.abs(o.pts[e?o.n-1:0].y-y)<2.5)out.push(apronQuad(o,e));}}
  return out;}
/* paving with the tarmac cut out of it; the edges it leaves are marked for a kerbstone */
const tarmacOut=(G,x,z,y,self)=>{for(const Q of tarmacNear(x,z,y,self)){if(!G.length)break;G=cutOut(G,Q,1);}return G;};
/* polygons of paving [x,y,z,u,s,f] as a mesh, with a flush kerbstone along the marked edges, and a face down behind it */
function pavingMesh(G,mat,O){const pos=[],rd=[],kp=[],kr=[],fp=[],out=[],put=(A,q,uv)=>{for(const p of q){A.push(p[0]-O[0],p[1],p[2]-O[1]);if(uv)uv.push(p[3],p[4]);}};
  for(const P of G){let ar=0;P.forEach((p,k)=>{const q=P[(k+1)%P.length];ar+=p[0]*q[2]-q[0]*p[2];});if(Math.abs(ar)<.01)continue;const up=ar>0;
    for(let k=2;k<P.length;k++)put(pos,up?[P[0],P[k],P[k-1]]:[P[0],P[k-1],P[k]],rd);
    P.forEach((p,k)=>{const q=P[(k+1)%P.length],l=Math.hypot(q[0]-p[0],q[2]-p[2]);if(p[5]!==1||l<.05)return;const nx=-(q[2]-p[2])/l*(up?1:-1)*.2,nz=(q[0]-p[0])/l*(up?1:-1)*.2,s=(p[0]+p[2])*.7,V=(v,i,t)=>[v[0]+(i?nx:0),v[1]+.03,v[2]+(i?nz:0),i?.18:.02,t],a=V(p,0,s),b=V(q,0,s+l),c=V(q,1,s+l),d=V(p,1,s);put(kp,up?[a,c,b,a,d,c]:[a,b,c,a,c,d],kr);
      const F=(v,y)=>[v[0],v[1]+y,v[2]];put(fp,[F(p,.03),F(q,.03),F(q,-.5),F(p,.03),F(q,-.5),F(p,-.5)]);});}
  const mk=(A,m,uv)=>{if(!A.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));if(uv)g.setAttribute('rd',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.position.set(O[0],0,O[1]);o.updateMatrix();o.receiveShadow=!!uv;out.push(o);};
  mk(pos,mat,rd);mk(kp,kerbMat,kr);mk(fp,kerbFace);return out;}
/* a paved street, or a path: not where it lies over another one like it, nor where a road goes over it (with a kerbstone there, if it's stone) */
function pedPiece(r,i0,i1,P){P=P||r.pts;const H=r.half,at=(p,l)=>[p.x-p.tz*l,p.z+p.tx*l],out=[];
  for(let i=i0+1;i<=i1;i++){const A=P[i-1],B=P[i],V=(p,l)=>{const q=at(p,l);return[q[0],p.y+.04,q[1],l,p.s,0];},mx=(A.x+B.x)/2,mz=(A.z+B.z)/2;let G=[[V(A,-H),V(A,H),V(B,H),V(B,-H)]];
    const l=NG.get(Math.floor(mx/NG_S)+','+Math.floor(mz/NG_S))||[];for(let k=0;k<l.length&&G.length;k+=2){const o=l[k];if((o.mat||o.cls)!==(r.mat||r.cls)||o.ix>=r.ix||o.stub&&(l[k+1]-1>=o.stub[1]||l[k+1]<=o.stub[0]))continue;const c=o.pts[l[k+1]-1],d=o.pts[l[k+1]];G=cutOut(G,[at(c,-o.half),at(d,-o.half),at(d,o.half),at(c,o.half)],0);}
    const n=out.length;out.push(...tarmacOut(G,mx,mz,A.y,r));if(!['pedestrian','paved','yustone'].includes(r.mat||r.cls))for(let q=n;q<out.length;q++)for(const p of out[q])p[5]=0;}
  return pavingMesh(out,ROADMATS[r.mat||r.cls],[P[i0].x,P[i0].z]);}
function pavePiece(r,i0,i1){
  const P=r.pts,top=[],rd=[],face=[],at=(p,l)=>[p.x-p.tz*l,p.z+p.tx*l];
  for(let i=i0+1;i<=i1;i++){if(r.stub&&(i-1>=r.stub[1]||i<=r.stub[0]))continue;const a=P[i-1],b=P[i],my=(a.y+b.y)/2,mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,R=r.half+PV+6,cars=[],pavs=[];
    const l=NG.get(Math.floor(mx/NG_S)+','+Math.floor(mz/NG_S))||[];
    for(let k=0;k<l.length;k+=2){const o=l[k];if(o===r)continue;const j=l[k+1],c=o.pts[j-1],d=o.pts[j],w=o.half+PV+R;if(o.stub&&(j-1>=o.stub[1]||j<=o.stub[0]))continue;if(Math.min(c.x,d.x)>mx+w||Math.max(c.x,d.x)<mx-w||Math.min(c.z,d.z)>mz+w||Math.max(c.z,d.z)<mz-w||Math.abs((c.y+d.y)/2-my)>2)continue;
      cars.push([at(c,-o.half),at(d,-o.half),at(d,o.half),at(c,o.half)]);
      if(o.pave&&o.pave[Math.floor((j-1)/60)]&&o.ix<r.ix)for(const s of[-1,1])pavs.push([at(c,s*o.half),at(d,s*o.half),at(d,s*(o.half+PV)),at(c,s*(o.half+PV))]);}
    for(const o of new Set(l.filter((_,k)=>k%2===0)))if(o!==r&&o.apron)for(const e of[0,1])if(o.apron[e])cars.push(apronQuad(o,e));
    for(const s of[-1,1])for(const kerb of[1,0]){const u0=kerb?0:KB,u1=kerb?KB:PV,yo=kerb?.168:.16,V=(p,u,f)=>{const q=at(p,s*(r.half+u));return[q[0],p.y+yo,q[1],u,p.s,f];};
      const e0=i===1||!(r.pave[Math.floor((i-2)/60)])?1:0,e1=i===r.n-1||!(r.pave[Math.floor(i/60)])?1:0;
      let L=[[V(a,u0,e0),V(a,u1,kerb?0:1),V(b,u1,e1),V(b,u0,kerb?1:0)]];
      for(const Q of cars)L=cutOut(L,Q,1);if(PEDS.some(P=>Math.abs(P[0][0]-mx)<900&&Math.abs(P[0][1]-mz)<900))for(const Q of PEDS)L=cutOut(L,Q,1);if(!kerb)for(const Q of pavs)L=cutOut(L,Q,0);
      for(const G of L){let ar=0;for(let k=0;k<G.length;k++){const p=G[k],q=G[(k+1)%G.length];ar+=p[0]*q[2]-q[0]*p[2];}
        for(let k=0;k<G.length;k++){let p=G[k],q=G[(k+1)%G.length];if(p[5]!==1)continue;if(ar<0)[p,q]=[q,p];if(Math.abs(p[0]-q[0])+Math.abs(p[2]-q[2])>.02)face.push(p[0],p[1]-.002,p[2],q[0],q[1]-.002,q[2],q[0],q[1]-.62,q[2],p[0],p[1]-.002,p[2],q[0],q[1]-.62,q[2],p[0],p[1]-.62,p[2]);}
        if(Math.abs(ar)<.01)continue;for(let k=2;k<G.length;k++)for(const p of ar>0?[G[0],G[k],G[k-1]]:[G[0],G[k-1],G[k]]){top.push(p[0],p[1],p[2]);rd.push(p[3],p[4]);}}}}
  const O=farOrg(P[i0]),out=[],add=(pos,mat,uv)=>{if(!pos.length)return;if(O[0])for(let q=0;q<pos.length;q+=3){pos[q]-=O[0];pos[q+2]-=O[1];}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(uv)g.setAttribute('rd',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();const m=farMove(new THREE.Mesh(g,mat),O);m.receiveShadow=!!uv;out.push(m);};
  add(top,kerbMat,rd);add(face,kerbFace);return out;
}
/* painted-by-corner material for hand-built road furniture */
const furnMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c}),{photo:'auto',key:'furn'});
for(const r of ROADS){
  const P=r.pts,CH=60;     /* pieces of ~500 m so the camera can skip what's behind it */
  for(let i0=0;i0<r.n-1;i0+=CH){const i1=Math.min(r.n-1,i0+CH);
    if(!r.noMesh)roadPiece(P,i0,i1,r.half,()=>softEnds(r,(()=>{if(r.stub)return stubbed(r,i0,i1);if(stony(r)&&!r.rope&&!['plank','yustair','promenade'].includes(r.cls))return pedPiece(r,i0,i1);if(r.cls==='slip')return slipPiece(r,i0,i1);const m=r.cls==='roundabout'?ribbon(P,i0,i1,-r.half,r.half,.065,ROADMATS[r.mat||r.cls],true):[].concat(tarPiece(r,P,i0,i1));for(const q of[].concat(m))q.receiveShadow=true;return m;})()));
    /* pavements with kerbs in town */
    if(r.cls==='street'||r.cls==='link'&&r.mat==='street'||((r.cls==='a'||r.cls==='b'||r.cls==='ring'||r.cls==='dual')&&PLACES.some(pl=>pl.type!=='village'&&Math.hypot(P[i0].x-pl.x,P[i0].z-pl.z)<pl.R*.9))){
      (r.pave=r.pave||[])[i0/CH]=1;}
  }
  if(r.apron)for(const e of[0,1])if(r.apron[e]){const p=P[e?r.n-1:0],k=(e?1:-1)*r.apron[e],q={...p,x:p.x+p.tx*k,z:p.z+p.tz*k,s:p.s+k};roadPiece(P,e?r.n-1:0,e?r.n-1:0,16,()=>{const m=ribbon(e?[p,q]:[q,p],0,1,-r.half,r.half,.04,ROADMATS[r.mat||r.cls],true);m.receiveShadow=true;return m;});}
  /* bridges: deck, parapets and piers wherever the road is well above the ground */
  let i=0;while(i<r.n&&!r.rope){if(!P[i].br){i++;continue;}let j=i;while(j<r.n-1&&P[j+1].br)j++;
    const a=Math.max(0,i-1),b=Math.min(r.n-1,j+1),par=[],pw=r.pave&&r.pave[Math.floor((i+j)/2/CH)]?PV:0;      /* pw: a pavement on either side goes over the bridge too, and the parapet's outside it */
    /* parapets (and their collision) stop wherever another road joins at deck level, e.g. a roundabout, and carry on past the end of the deck
       for as long as the bank's still falling away */
    for(const s of[-1,1]){const low=k=>{const p=P[k];return!r.nv&&p.y-groundH(p.x-p.tz*s*(r.half+pw+3),p.z+p.tx*s*(r.half+pw+3))>1.9;};let a1=a,b1=b;for(let q=0;q<4&&a1>0&&low(a1);q++)a1--;for(let q=0;q<4&&b1<r.n-1&&low(b1);q++)b1++;for(let k=a1;k<=b1;k++)P[k].pp=(P[k].pp||0)|(s>0?1:2);
      for(const L of edgeRuns(P,a1,b1,p=>!onOtherRoad(p.x-p.tz*s*(r.half+pw+.4),p.z+p.tx*s*(r.half+pw+.4),p.y,r,pw+.3))){par.push([L,s]);
          /* one length of wall from each sample to the next, so it ends where you see it end */
          for(let q=1;q<L.length;q++){const A=L[q-1],B=L[q],o=s*(r.half+pw+.4),ax=A.x-A.tz*o,az=A.z+A.tx*o,bx=B.x-B.tz*o,bz=B.z+B.tx*o;addRect((ax+bx)/2,(az+bz)/2,.3,Math.hypot(bx-ax,bz-az)/2+(q>1&&q<L.length-1?.15:0),Math.atan2(bx-ax,bz-az),Math.min(A.y,B.y)-2.2,Math.max(A.y,B.y)+3);}}}
    /* a wooden one's put up with its country */if(!r.timber)roadPiece(P,a,b,r.half+pw+1,()=>{const out=[boxRun(P,a,b,-r.half-pw-.6,r.half+pw+.6,-1.4,0,deckMat)];for(const[L,s]of par)out.push(boxRun(L,0,L.length-1,s*(r.half+pw+.2),s*(r.half+pw+.6),0,pw?1.15:1,deckMat));
     for(let k=a;k<=b;k+=4){const p=P[k],gh=baseH(p.x,p.z);if(!r.nv&&!r.city&&p.y-gh>3&&!roadBelow(p.x,p.z,p.y,r)){const pier=new THREE.Mesh(new THREE.BoxGeometry(r.half*1.2,p.y-gh,1.6),deckMat);pier.position.set(p.x,(p.y+gh)/2-1.4,p.z);pier.rotation.y=Math.atan2(p.tx,p.tz);out.push(pier);}}
     return out;},6000);
    i=j+1;}
  /* the tunnel: walls, roof and a line of lights */
  if(r.tunnel&&!r.nv){/* no ground comes through into the ends of it (nvBores) */for(const e of[0,r.n-1]){const p=P[e],k=e?-1:1;PORTALS.push({x:p.x,z:p.z,y:p.y,tx:p.tx*k,tz:p.tz*k,hw:r.half+.9,hh:7.7,dm:true,/* the hill's thin for a good way in at both ends: the box runs from the mouth to a point 220 m along */deep:r.len>800?(()=>{const q=P[e?P.findIndex(o=>o.s>=r.len-220):P.findIndex(o=>o.s>=220)],l=Math.hypot(q.x-p.x,q.z-p.z);return{x:(p.x+q.x)/2,z:(p.z+q.z)/2,y:(p.y+q.y)/2,s:(q.y-p.y)/l,tx:(q.x-p.x)/l,tz:(q.z-p.z)/l,k:l/2+1.2};})():null});}
    roadPiece(P,0,r.n-1,40,()=>{const out=[boxRun(P,0,r.n-1,-r.half-1,r.half+1,0,7.5,tunnelMat)];
    for(let k=0;k<r.n;k+=3){const p=P[k];for(const s of[-1,1]){const lt=new THREE.Mesh(new THREE.BoxGeometry(.3,.15,2.4),tunnelLightMat);lt.position.set(p.x-p.tz*s*6,p.y+7.3,p.z+p.tx*s*6);lt.rotation.y=Math.atan2(p.tx,p.tz);out.push(lt);}}
    /* portals: a tall headwall over the mouth and wide wing walls that hold back the cutting either side */
    for(const e of[0,r.n-1]){const p=P[e],yaw=Math.atan2(p.tx,p.tz);
      const f=new THREE.Mesh(new THREE.BoxGeometry(2*r.half+4,26,4),portalMat);f.position.set(p.x,p.y+20.5,p.z);f.rotation.y=yaw;out.push(f);
      const lip=new THREE.Mesh(new THREE.BoxGeometry(2*r.half+6,1.2,5),deckMat);lip.position.set(p.x,p.y+8.1,p.z);lip.rotation.y=yaw;out.push(lip);
      for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(38,34,4),portalMat);const o=r.half+2+19;
        w.position.set(p.x-p.tz*s*o,p.y+16,p.z+p.tx*s*o);w.rotation.y=yaw;out.push(w);}}
    return out;},6000);
    for(let k=0;k<r.n;k++)for(const s of[-1,1])addRect(P[k].x-P[k].tz*s*(r.half+1),P[k].z+P[k].tx*s*(r.half+1),.4,4.5,Math.atan2(P[k].tx,P[k].tz),P[k].y-2,P[k].y+8);}
}
/* pavements go down once every road knows which pieces have them */
for(const r of ROADS)if(r.pave)for(let i0=0;i0<r.n-1;i0+=60)if(r.pave[i0/60]){const i1=Math.min(r.n-1,i0+60);roadPiece(r.pts,i0,i1,r.half+PV,()=>pavePiece(r,i0,i1));}
/* a town street that stops at the edge of the fields has the pavement carried round its end. r.cap: 1 the first end, 2 the last */
for(const r of ROADS){if(r.cls!=='street'||r.land||r.nv||!r.pave)continue;for(const e of[0,1]){const p=r.pts[e?r.n-1:0],d=e?1:-1,W=r.half+PV,at=(u,l,y)=>[p.x+p.tx*d*u-p.tz*l-p.x,p.y+y,p.z+p.tz*d*u+p.tx*l-p.z];
    if(e&&r.name==='Castle Wynd'/* it opens into a turning place: js/aldcastle.js */||!r.pave[e?Math.floor((r.n-2)/60):0]||p.br||[0,2,PV+1].some(u=>[-W,-r.half,0,r.half,W].some(l=>onOtherRoad(p.x+p.tx*d*u-p.tz*l,p.z+p.tz*d*u+p.tx*l,p.y,r,.5))))continue;r.cap=(r.cap||0)|(e?2:1);
    roadPiece(r.pts,e?r.n-1:0,e?r.n-1:0,W+PV,()=>{const top=[],rd=[],face=[],q=(a,b,c,e2,A)=>{const n=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);for(const v of n<0?[a,b,c,a,c,e2]:[a,c,b,a,e2,c])A.push(...v);},R=(u0,u1,l0,l1,y)=>{const c=[at(u0,l0,y),at(u0,l1,y),at(u1,l1,y),at(u1,l0,y)],k=[[u0,l0],[u0,l1],[u1,l1],[u1,l0]],n=(c[1][0]-c[0][0])*(c[2][2]-c[0][2])-(c[1][2]-c[0][2])*(c[2][0]-c[0][0]);for(const i of n<0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){top.push(...c[i]);rd.push(k[i][0],k[i][1]+40);}};
      R(0,KB,-r.half,r.half,.168);R(KB,PV,-W,W,.16);for(const s of[-1,1])R(0,KB,s>0?r.half:-W,s>0?W:-r.half,.16);
      const wall=(a,b)=>q(a,b,[b[0],b[1]-.7,b[2]],[a[0],a[1]-.7,a[2]],face);wall(at(0,-r.half,.166),at(0,r.half,.166));wall(at(PV,W,.158),at(PV,-W,.158));for(const s of[-1,1])wall(at(s>0?0:PV,s*W,.158),at(s>0?PV:0,s*W,.158));
      const mk=(A,m,uv)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));if(uv)g.setAttribute('rd',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.position.set(p.x,0,p.z);o.receiveShadow=!!uv;return o;};return[mk(top,kerbMat,rd),mk(face,kerbFace)];});}}
/* steel crash barrier down the motorway's central reservation: a ribbed beam on posts each side */
{const barM=new THREE.MeshPhongMaterial({color:0xa9afb5,specular:0x333333,shininess:30,side:THREE.DoubleSide,flatShading:true});
 /* on a dual carriageway it stops for every side road and short of both ends, leaving a gap paved right across */
 const runs=[];for(const r of MW){for(let i0=0;i0<r.n-1;i0+=60)runs.push([r,i0,Math.min(r.n-1,i0+60)]);
   /* as solid as it looks, but not at the borders, where people walk about */
   const on=e=>MW.some(o=>o!==r&&[0,o.n-1].some(k=>Math.hypot(o.pts[k].x-r.pts[e].x,o.pts[k].z-r.pts[e].z)<3));for(let q=on(0)?1:4;q<(on(r.n-1)?r.n:r.n-3);q++){const a=r.pts[q-1],b=r.pts[q],x=(a.x+b.x)/2;if(Math.abs(x-WB.x0)>70&&Math.abs(x-WB.x1)>70)addRect(x,(a.z+b.z)/2,.45,Math.hypot(b.x-a.x,b.z-a.z)/2,Math.atan2(b.x-a.x,b.z-a.z),Math.min(a.y,b.y)-1.5,Math.max(a.y,b.y)+2.5);}}
 for(const r of ROADS){if(r.cls!=='dual')continue;const gap=r.pts.map((p,i)=>i<3||i>r.n-4||[0,-r.half,r.half].some(l=>onOtherRoad(p.x-p.tz*l,p.z+p.tx*l,p.y,r))),open=gap.map((g,i)=>g||gap[i-1]||gap[i+1]);
   /* the piece from sample k-1 to k is open if either end is */
   for(let k=1;k<r.n;){const o=open[k-1]||open[k];let j=k;while(j<r.n-1&&(open[j]||open[j+1])===o&&(o||j-k<59))j++;
     if(o){const k0=k-1,k1=j;roadPiece(r.pts,k0,k1,3,()=>{const m=ribbon(r.pts,k0,k1,-2.2,2.2,.055,ROADMATS.ring,true),u=m.geometry.attributes.rd;for(let q=0;q<u.count;q++)u.setX(q,1.4+(q&1));m.receiveShadow=true;return m;});}
     else{runs.push([r,k-1,j]);for(let q=k;q<=j;q++){const a=r.pts[q-1],b=r.pts[q];addRect((a.x+b.x)/2,(a.z+b.z)/2,.45,(b.s-a.s)/2,Math.atan2(b.x-a.x,b.z-a.z));}}
     k=j+1;}}
 for(const[r,i0,i1]of runs)roadPiece(r.pts,i0,i1,1,()=>{const out=[-1,1].map(s=>boxRun(r.pts,i0,i1,s*.36,s*.42,.48,.8,barM));
   const gb=new GB();for(let i=i0;i<i1;i++)for(const t of[0,.5]){const a=r.pts[i],b=r.pts[i+1];gb.at(lerp(a.x,b.x,t),lerp(a.y,b.y,t),lerp(a.z,b.z,t),Math.atan2(a.tx,a.tz));gb.box(-.36,-.1,-.05,.36,.62,.05,0x868c92);}
   out.push(new THREE.Mesh(gb.build(),furnMat));return out;});}
/* where a road carries straight on under another name and the new one's wider or narrower, the narrow one opens out over its first 24 m instead of
   the edge stepping in all at once */
const flareHalf=(r,s,h)=>{const f=r.flare;if(f)for(const[e,D,w]of f){const u=(e?r.len-s:s)/D;if(u<1)return lerp(w,h,u*u*(3-2*u));}return h;},
  /* and at the very end it lies the way the other one does, or there's a wedge left between them on the outside of the bend */
  flareEnd=(r,i)=>{const f=r.flare&&(i===0||i===r.n-1)&&r.flare.find(f=>f[0]===(i?1:0));return f?{...r.pts[i],tx:f[3][0],tz:f[3][1]}:r.pts[i];};
{const E=[],ok=['a','b','lane','algrav'];for(const r of ROADS)if(ok.includes(r.cls)&&!r.tunnel&&!r.noMesh)for(const e of[0,1])E.push({r,e,p:r.pts[e?r.n-1:0]});
 for(const A of E)for(const B of E){const dh=B.r.half-A.r.half;if(A.r===B.r||dh<-.01||dh<.35&&ROADS.indexOf(A.r)>ROADS.indexOf(B.r)||Math.hypot(A.p.x-B.p.x,A.p.z-B.p.z)>5||Math.abs(A.p.y-B.p.y)>1)continue;const d=(A.p.tx*B.p.tx+A.p.tz*B.p.tz)*(A.e===B.e?-1:1);if(d<.9||dh<.35&&d>.9996)continue;
  if(E.some(C=>C!==A&&C!==B&&Math.hypot(C.p.x-A.p.x,C.p.z-A.p.z)<12)||ROADS.some(r=>r!==A.r&&r!==B.r&&r.n>1&&r.pts.some(q=>Math.hypot(q.x-A.p.x,q.z-A.p.z)<r.half+6)))continue;
  const r=A.r,D=24,P=r.pts,at=k=>A.e?r.len-P[k].s:P[k].s;let i0=A.e?r.n-2:0,i1=A.e?r.n-1:1;while(A.e?i0>0&&at(i0)<D:i1<r.n-1&&at(i1)<D)A.e?i0--:i1++;
  const sg=A.e===B.e?-1:1,tn=[B.p.tx*sg,B.p.tz*sg];(r.flare=r.flare||[]).push([A.e,D,B.r.half,tn]);roadPiece(P,i0,i1,B.r.half,()=>{const Q=[];for(let i=i0;i<i1;i++){const a=P[i],b=P[i+1],n=Math.max(1,Math.ceil((b.s-a.s)/3));for(let k=0;k<n+(i===i1-1);k++){const t=k/n;Q.push({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t),s:lerp(a.s,b.s,t),tx:lerp(a.tx,b.tx,t),tz:lerp(a.tz,b.tz,t)});}}
    {const e=Q[A.e?Q.length-1:0];e.tx=tn[0];e.tz=tn[1];}const H=r.half,w=q=>flareHalf(r,q.s,H),m=ribbon(Q,0,Q.length-1,-1,1,.052,ROADMATS[r.mat||r.cls],true),g=m.geometry,pa=g.attributes.position,rd=g.attributes.rd,O=farOrg(Q[0]);
    Q.forEach((q,i)=>{for(const e of[0,1]){const h=w(q)*(e?1:-1);pa.setXYZ(i*2+e,q.x-q.tz*h-O[0],q.y+.052,q.z+q.tx*h-O[1]);rd.setX(i*2+e,H*(e?1:-1));}});g.computeVertexNormals();g.computeBoundingSphere();m.receiveShadow=true;return m;});}}
/* the outer edge of a roundabout: a solid line, and a broken one to give way at wherever a road comes in */
for(const r of ROADS)if(r.cls==='roundabout')roadPiece(r.pts,0,r.n-1,r.half,()=>{const P=r.pts,pos=[],rd=[],idx=[],H=RC.a.half,d=.3;
  for(let i=1;i<r.n;i++){const a=P[i-1],b=P[i],n=Math.max(1,Math.round((b.s-a.s)/d));for(let k=0;k<n;k++){const at=(t,l)=>{const x=-lerp(a.tz,b.tz,t),z=lerp(a.tx,b.tx,t),q=Math.hypot(x,z)||1;return[lerp(a.x,b.x,t)+x/q*l,lerp(a.y,b.y,t),lerp(a.z,b.z,t)+z/q*l];},o=at((k+.5)/n,-(r.half+.7)),s=lerp(a.s,b.s,k/n);
    if(onOtherRoad(o[0],o[2],o[1],r)&&Math.floor(s/d)%3===2)continue;const v=pos.length/3;for(const t of[k/n,(k+1)/n])for(const[l,u]of[[r.half-.52,H-.55],[r.half-.28,H-.35]]){const q=at(t,-l);pos.push(q[0],q[1]+.080,q[2]);rd.push(u,s);}idx.push(v,v+1,v+2,v+2,v+1,v+3);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('rd',new THREE.Float32BufferAttribute(rd,2));g.setIndex(idx);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];g.setIndex(idx);g.computeVertexNormals();}const m=new THREE.Mesh(g,ROADMATS.giveway);m.receiveShadow=true;return m;});
/* the tarmac either side of a taper, with white hatching */
{const W=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-40});
 for(const r of ROADS)if(r.taper)for(const s of[-1,1])roadPiece(r.pts,0,r.n-1,r.wide||r.half,()=>{const pos=[],rd=[],idx=[],g=new GB(),P=r.pts,w=i=>lerp(r.taper[0],r.taper[1],P[i].s/r.len);
   P.forEach((p,i)=>{for(const l of s>0?[r.half,w(i)]:[-w(i),-r.half]){pos.push(p.x-p.tz*l,p.y+.04,p.z+p.tx*l);rd.push(rd.length%4?2.4:1.4,p.s);}if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k);}});
   const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('rd',new THREE.Float32BufferAttribute(rd,2));q.setIndex(idx);q.computeVertexNormals();const m=new THREE.Mesh(q,ROADMATS.a);m.receiveShadow=true;
   for(let i=1;i<r.n-1;i++){const u=w(i)-r.half-.7;if(u<.5)continue;const p=P[i],d=r.taper[0]>r.taper[1]?1:-1,l0=r.half+.35,at=(l,f)=>[p.x-p.tz*s*l+p.tx*f,p.y+.06,p.z+p.tx*s*l+p.tz*f];g.quad(at(l0,d*u*.7),at(l0+u,0),at(l0+u,.5),at(l0,d*u*.7+.5),0xdcdcd6);}
   return g.k?[m,new THREE.Mesh(g.build(),W)]:m;});}
/* pedestrian squares: a level paved area over the whole of each one, and tarmac with a kerbstone either side wherever a road goes over it */
{const mat=roadMatFor('pedestrian');mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-3;ROADMATS.square=mat;
 for(const P0 of PEDS){let cx=0,cz=0,r=0;for(const p of P0){cx+=p[0]/P0.length;cz+=p[1]/P0.length;}for(const p of P0)r=Math.max(r,Math.hypot(p[0]-cx,p[1]-cz));
   const near=roadAt(cx,cz);const h=near&&near.d<r?near.y:rawH(cx,cz);addPad(cx,cz,r,h-.05);PADS[PADS.length-1].square=true;
   roadPiece([{x:cx,z:cz}],0,0,r,()=>{const S=30,out=[];
     for(let x=Math.floor((cx-r)/S)*S;x<cx+r;x+=S)for(let z=Math.floor((cz-r)/S)*S;z<cz+r;z+=S){let Q=[[x,z],[x+S,z],[x+S,z+S],[x,z+S]];
       for(let k=0;k<P0.length&&Q.length;k++){const a=P0[k],b=P0[(k+1)%P0.length],sd=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),sg=Math.sign(sd([cx,cz])),o=[];for(let q=0;q<Q.length;q++){const u=Q[q],v=Q[(q+1)%Q.length],du=sd(u)*sg,dv=sd(v)*sg;if(du>=0)o.push(u);if(du>=0!==dv>=0){const t=du/(du-dv);o.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t]);}}Q=o;}
       if(Q.length>2)out.push(...tarmacOut([Q.map(p=>[p[0],h+.02,p[1],p[0],p[1],0])],x+S/2,z+S/2,h,null));}
     return pavingMesh(out,mat,[cx,cz]);});}}
/* Grubenau: the N4 and the street end on the same spot, square to each other. A bit of bare tarmac over the ploughed snow along the N4's edge, so there's no white line across the mouth of the street */
{const a=ROADS.filter(r=>r.name==='N4').pop(),b=ROADS.find(r=>r.name==='Grubenau street'),e=a&&a.pts[a.n-1],f=b&&b.pts[b.n-1];
 if(e&&f&&Math.hypot(e.x-f.x,e.z-f.z)<1){const g=b.pts[b.n-4],sd=Math.sign((g.x-e.x)*-e.tz+(g.z-e.z)*e.tx),at=(u,l)=>{let i=a.n-1;while(i>1&&e.s-a.pts[i-1].s<u)i--;const p=a.pts[i],q=a.pts[i-1],t=clamp((p.s-(e.s-u))/Math.max(.1,p.s-q.s),0,1),x=lerp(p.x,q.x,t),z=lerp(p.z,q.z,t);return[x-e.tz*l*sd,lerp(p.y,q.y,t)+.055,z+e.tx*l*sd,1.5+l*.05,x,0];};
   roadPiece([e],0,0,8,()=>pavingMesh([[at(-.6,2.4),at(4.7,2.4),at(4.7,5.1),at(-.6,5.1)]],ROADMATS.b,[e.x,e.z]));}}
/* Aldbury used to be a grid. What's dealt out along the roads of the whole kingdom, in order (houses from one set of dice, street trees and hedges by the road's number), goes on
   as if it still were, so that no other town changed when it was laid out afresh. OLDGRID: [how many roads that aren't Aldbury's streets come first, the number the next one
   had, how many throws of the dice had been used by then]. ROADNO: the number each road goes by; Aldbury's own streets have theirs from 5000 */
const OLDGRID=[[0,0,0],[4,4,1980],[5,5,2192],[6,6,2276],[25,50,13162],[97,122,17450],[98,123,17618],[99,124,17702],[101,126,17888],[123,175,23682],[377,437,27563]],ROADNO=new Map(),ROADDICE=new Map();
{let n=0,c=5000,e=OLDGRID[0];for(const r of ROADS){if(r.city){ROADNO.set(r,c++);continue;}const q=OLDGRID.find(q=>q[0]===n);if(q){e=q;ROADDICE.set(r,q[2]);}ROADNO.set(r,e[1]+n-e[0]);n++;}}
const NET_LEN=ROADS.reduce((s,r)=>s+r.len,0);

/* road meshes further off than the streamed land would hang in the air over the distant view, so only the near ones are drawn.
   ROADMESHES are the ones that were made at once (nvBig in alps.js), ROADP the ones made on the way. ms: time to spend on making */
function cullRoads(cx,cz,ms){
  if(Math.hypot(cx-_rcx,cz-_rcz)>25){_rcx=cx;_rcz=cz;ROADQ.length=0;
    for(const m of ROADMESHES){const b=m.geometry.boundingSphere;m.visible=Math.hypot(b.center.x+m.position.x-cx,b.center.z+m.position.z-cz)<2250+b.radius*.3;}
    for(const p of ROADP){const d=p.d=Math.hypot(p.x-cx,p.z-cz),on=d<p.far+p.r*.3;if(!p.m){if(on)ROADQ.push(p);continue;}if(d>p.far+1000+p.r)roadDrop(p);else for(const m of p.m)m.visible=on;}
    ROADQ.sort((a,b)=>b.d-b.r-a.d+a.r);}
  if(!ROADQ.length)return;const t0=performance.now();const q=ROADQ[ROADQ.length-1];if(q.d-q.r<900)ms=Math.max(ms,14);      /* right on top of you: you've just been set down here */
  do roadMake(ROADQ.pop());while(ROADQ.length&&performance.now()-t0<ms);}
