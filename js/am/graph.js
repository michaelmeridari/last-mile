/* ---------- Aldmoor: the road graph ----------
   Nodes are where roads meet; edges are the stretches of road between them. Slip roads and
   roundabouts are one-way (roundabouts clockwise, as in the UK). Used for GPS routes, job
   distances and for where traffic can go.
   locate(x,z,y)     -> {e, s} the edge and distance along its road at a point
   findRoute(from,to)-> {dist, time, segs:[{r, s0, s1}], nodes:[...]} by quickest time */
const GNODES=[],GEDGES=[];
for(const r of ROADS){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of r.pts){if(p.x<a)a=p.x;if(p.x>b)b=p.x;if(p.z<c)c=p.z;if(p.z>d)d=p.z;}r.bb=[a,b,c,d];}
{
  /* 1. connection points on every road */
  const CP=new Map();for(const r of ROADS)CP.set(r,[0,r.len]);
  const sAt=(r,i,t)=>lerp(r.pts[i-1].s,r.pts[i].s,t);
  const nearOn=(x,z,y,skip,maxD)=>{const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));const out=[];if(!l)return out;
    for(let k=0;k<l.length;k+=2){const r=l[k];if(r===skip)continue;const i=l[k+1],a=r.pts[i-1],b=r.pts[i],q=segDist(x,z,[a.x,a.z],[b.x,b.z]);
      if(q.d<Math.max(maxD,r.half+(skip.cls==="slip"?9:2))&&Math.abs(lerp(a.y,b.y,q.t)-y)<2.5)out.push({r,s:sAt(r,i,q.t),d:q.d});}return out;};
  /* road ends that land on another road */
  const ATT=[];
  for(const r of ROADS)for(const end of[0,1]){if(r.closed)continue;const p=end?r.pts[r.n-1]:r.pts[0];
    const best=new Map();for(const h of nearOn(p.x,p.z,p.y,r,Math.max(6,r.half+2)))if(!best.has(h.r)||best.get(h.r).d>h.d)best.set(h.r,h);
    const ring=[...best.values()].find(h=>h.r.cls==='roundabout');   /* the end of a road at a roundabout is at the roundabout, whatever else ends beside it */
    for(const h of ring?[ring]:best.values()){let s=h.s;if(h.r.cls==='roundabout'&&h.r.closed&&(s<9||s>h.r.len-9))s=s<9?0:h.r.len;   /* right by where a ring's ends meet: that's the place, not a node of its own a few steps on */
      CP.get(h.r).push(s);ATT.push({r,end,o:h.r,s});}}
  /* level crossings in the middle of two roads (not where one bridges the other) */
  for(const r of ROADS)for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];
    const l=NG.get(Math.floor((a.x+b.x)/2/NG_S)+','+Math.floor((a.z+b.z)/2/NG_S));if(!l)continue;
    for(let k=0;k<l.length;k+=2){const o=l[k];if(o===r||ROADS.indexOf(o)<ROADS.indexOf(r))continue;const j=l[k+1],c=o.pts[j-1],d=o.pts[j];
      const den=(b.x-a.x)*(d.z-c.z)-(b.z-a.z)*(d.x-c.x);if(Math.abs(den)<1e-9)continue;
      const t=((c.x-a.x)*(d.z-c.z)-(c.z-a.z)*(d.x-c.x))/den,u=((c.x-a.x)*(b.z-a.z)-(c.z-a.z)*(b.x-a.x))/den;
      if(t<0||t>1||u<0||u>1)continue;if(Math.abs(lerp(a.y,b.y,t)-lerp(c.y,d.y,u))>2)continue;
      CP.get(r).push(sAt(r,i,t));CP.get(o).push(sAt(o,j,u));}}
  /* 2. nodes: points merged where they meet */
  const NH=new Map(),NS=12;
  const pointAt=(r,s)=>{const i=roadIndexAt(r,s),a=r.pts[i-1],b=r.pts[i],t=(s-a.s)/((b.s-a.s)||1);return{x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t)};};
  function nodeAt(p){const gx=Math.floor(p.x/NS),gz=Math.floor(p.z/NS);
    for(let a=gx-1;a<=gx+1;a++)for(let b=gz-1;b<=gz+1;b++){const l=NH.get(a+','+b);if(!l)continue;for(const n of l)if(Math.hypot(n.x-p.x,n.z-p.z)<6&&Math.abs(n.y-p.y)<2.5)return n;}
    const n={id:GNODES.length,x:p.x,y:p.y,z:p.z,out:[],mw:false,claim:null,claimT:0};GNODES.push(n);const k=gx+','+gz;let l=NH.get(k);if(!l)NH.set(k,l=[]);l.push(n);return n;}
  /* road ends that join another road share its node, even when the end sits off its centreline */
  const SNAP=new Map();for(const t of ATT){const k=t.r.name+'#'+ROADS.indexOf(t.r)+':'+t.end;if(SNAP.has(k))continue;SNAP.set(k,nodeAt(pointAt(t.o,t.s)));}
  /* 3. edges between consecutive points along each road */
  for(const r of ROADS){if(r.wild){r.edges=[];continue;}/* nobody's sent that way */const cps=CP.get(r).sort((a,b)=>a-b),u=[];for(const s of cps)if(!u.length||s-u[u.length-1]>4)u.push(s);
    if(u[u.length-1]<r.len-2)u.push(r.len);else u[u.length-1]=r.len;
    const oneway=r.cls==='slip'||r.cls==='roundabout';r.edges=[];
    for(let k=1;k<u.length;k++){const s0=u[k-1],s1=u[k];if(s1-s0<1)continue;
      const ri=ROADS.indexOf(r),sa=k===1&&SNAP.get(r.name+'#'+ri+':0'),sb=k===u.length-1&&SNAP.get(r.name+'#'+ri+':1');
      const a=sa||nodeAt(pointAt(r,s0)),b=sb||nodeAt(pointAt(r,s1));
      const lim=r.pts[roadIndexAt(r,(s0+s1)/2)].lim/3.6;
      const e={id:GEDGES.length,r,s0,s1,a,b,len:s1-s0,fwd:true,bwd:!oneway,time:(s1-s0)/Math.max(3,lim)};GEDGES.push(e);r.edges.push(e);
      a.out.push(e);if(a!==b)b.out.push(e);if(r.cls==='motorway'){a.mw=b.mw=true;}}}
}
/* ferries: a stretch of 'road' over the water that only routes can use */
const FERRY_ROADS=[];
function addFerryEdges(){for(const f of MAPDATA.ferries){const A=WP(f.a.at),B=WP(f.b.at),n=41,len=Math.hypot(B[0]-A[0],B[1]-A[1]),pts=[];
  for(let i=0;i<n;i++)pts.push({x:lerp(A[0],B[0],i/(n-1)),z:lerp(A[1],B[1],i/(n-1)),y:QUAY_H,s:len*i/(n-1),tx:(B[0]-A[0])/len,tz:(B[1]-A[1])/len,lim:15});
  const near=p=>GNODES.reduce((a,b)=>Math.hypot(b.x-p[0],b.z-p[1])<Math.hypot(a.x-p[0],a.z-p[1])?b:a);
  const r={name:f.name,cls:'ferry',pts,n,len,half:10},e={id:GEDGES.length,r,s0:0,s1:len,a:near(A),b:near(B),len,fwd:true,bwd:true,time:370};r.edges=[e];GEDGES.push(e);e.a.out.push(e);e.b.out.push(e);FERRY_ROADS.push(r);}}
addFerryEdges();
/* index of the sample at or after distance s along a road */
function roadIndexAt(r,s){let lo=1,hi=r.n-1;while(lo<hi){const m=(lo+hi)>>1;if(r.pts[m].s<s)lo=m+1;else hi=m;}return lo;}
function roadPointAt(r,s){const i=roadIndexAt(r,clamp(s,0,r.len)),a=r.pts[i-1],b=r.pts[i],t=clamp((s-a.s)/((b.s-a.s)||1),0,1);
  return{x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t),tx:a.tx,tz:a.tz,lim:a.lim};}
function edgeAt(r,s){if(!r.edges)return null;for(const e of r.edges)if(s>=e.s0-.01&&s<=e.s1+.01)return e;return r.edges[r.edges.length-1];}
/* the nearest point on the network to (x,z): searches outwards if you're off-road */
function locate(x,z,y){
  for(const r of FERRY_ROADS)if(Math.abs(x-r.pts[0].x)<60){const s=(z-r.pts[0].z)*r.pts[0].tz;if(s>4&&s<r.len-4)return{e:r.edges[0],s,d:0};}
  let ra=roadAt(x,z,y);if(ra&&ra.r.cls==='track')ra=null;
  if(!ra||ra.d>60){let best=null,bd=1e9;for(const r of ROADS){if(r.cls==='track')continue;const bb=r.bb;if(bb&&(x<bb[0]-800||x>bb[1]+800||z<bb[2]-800||z>bb[3]+800))continue;
      for(let i=1;i<r.n;i+=3){const p=r.pts[i],d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;best={r,i,t:0,d};}}}ra=best;}
  if(!ra)return null;const s=lerp(ra.r.pts[ra.i-1].s,ra.r.pts[ra.i].s,ra.t);const e=edgeAt(ra.r,s);return e?{e,s,d:ra.d}:null;}

/* quickest route between two located points */
function findRoute(from,to){
  if(!from||!to)return null;
  const N=GNODES.length,dist=new Float64Array(N).fill(Infinity),prev=new Array(N),heap=[];
  const push=(n,c,via)=>{if(c<dist[n.id]){dist[n.id]=c;prev[n.id]=via;heap.push([c,n]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return top;};
  const E=from.e,sp=E.len/E.time;
  /* same stretch of road */
  let direct=null;if(to.e===E){if(to.s>=from.s&&E.fwd)direct=(to.s-from.s)/sp;else if(to.s<from.s&&E.bwd)direct=(from.s-to.s)/sp;}
  if(E.fwd)push(E.b,(E.s1-from.s)/sp,{e:E,from:null,s0:from.s,s1:E.s1});
  if(E.bwd)push(E.a,(from.s-E.s0)/sp,{e:E,from:null,s0:from.s,s1:E.s0});
  const T=to.e,tsp=T.len/T.time;let bestEnd=direct!==null?direct:Infinity,endVia=direct!==null?'direct':null;
  while(heap.length){const[c,n]=pop();if(c>dist[n.id]||c>=bestEnd)continue;
    if(T.fwd&&n===T.a){const tot=c+(to.s-T.s0)/tsp;if(tot<bestEnd){bestEnd=tot;endVia={n,s0:T.s0,s1:to.s};}}
    if(T.bwd&&n===T.b){const tot=c+(T.s1-to.s)/tsp;if(tot<bestEnd){bestEnd=tot;endVia={n,s0:T.s1,s1:to.s};}}
    for(const e of n.out){
      if(e.a===n&&e.fwd)push(e.b,c+e.time,{e,from:n,s0:e.s0,s1:e.s1});
      if(e.b===n&&e.bwd)push(e.a,c+e.time,{e,from:n,s0:e.s1,s1:e.s0});}}
  if(endVia===null)return null;
  const segs=[];
  if(endVia==='direct')segs.push({r:E.r,s0:from.s,s1:to.s});
  else{segs.push({r:T.r,s0:endVia.s0,s1:endVia.s1});let n=endVia.n;
    while(n){const v=prev[n.id];if(!v)break;segs.push({r:v.e.r,s0:v.s0,s1:v.s1});n=v.from;}segs.reverse();}
  let dist2=0;for(const g of segs)dist2+=Math.abs(g.s1-g.s0);
  return{dist:dist2,time:bestEnd,segs};
}
/* the same, the legal way, for a motorway or a dual carriageway: from.dir is which way you're already going along the road (1 up it, -1 back down) and
   to.dir which way you have to be going when you arrive. Nobody turns round on the spot, and a slip road only leads on to, or off, the side it's on.
   It goes by stretch of road and direction rather than by junction, so it can come through a junction twice, which is what turning round properly is. */
const bigRoad=r=>r.cls==='motorway'||r.cls==='dual';
const edgeHead=(e,d,end)=>{const p=roadPointAt(e.r,(d>0)===end?e.s1-.5:e.s0+.5);return[p.tx*d,p.tz*d];};
function findRouteLegal(from,to){if(!from||!to)return null;
  const M=GEDGES.length*2,dist=new Float64Array(M).fill(Infinity),prev=new Int32Array(M).fill(-1),heap=[],id=(e,d)=>e.id*2+(d>0?1:0);
  const push=(k,c,via)=>{if(c<dist[k]){dist[k]=c;prev[k]=via;heap.push([c,k]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return top;};
  /* the cost of a state is up to the END of its stretch */
  const E=from.e,sp=E.len/E.time,T=to.e,tsp=T.len/T.time,ok=d=>!to.dir||to.dir===d;
  for(const d of[1,-1]){if(from.dir&&from.dir!==d||!(d>0?E.fwd:E.bwd))continue;const ahead=(to.s-from.s)*d;if(T===E&&ahead>=0&&ok(d))return{dist:ahead,time:ahead/sp,segs:[{r:E.r,s0:from.s,s1:to.s}]};push(id(E,d),(d>0?E.s1-from.s:from.s-E.s0)/sp,-2);}
  let best=Infinity,end=null;
  while(heap.length){const[c,k]=pop();if(c>dist[k])continue;if(c>=best)break;const e=GEDGES[k>>1],d=k&1?1:-1,n=d>0?e.b:e.a;
    for(const o of n.out)for(const q of[1,-1]){const back=o===e&&q!==d;if(back&&bigRoad(o.r)||(q>0?o.a!==n||!o.fwd:o.b!==n||!o.bwd))continue;
      if(o.r!==e.r&&(o.r.cls==='slip'&&bigRoad(e.r)||e.r.cls==='slip'&&bigRoad(o.r))){const u=edgeHead(e,d,true),v=edgeHead(o,q,false);if(u[0]*v[0]+u[1]*v[1]<.2)continue;}
      if(o.r===e.r&&q!==d&&bigRoad(o.r))continue;
      if(o===T&&ok(q)){const t=c+(q>0?to.s-T.s0:T.s1-to.s)/tsp;if(t<best){best=t;end=[k,q];}}
      push(id(o,q),c+o.time+(back?30:0),k);}}
  if(!end)return null;const segs=[{r:T.r,s0:end[1]>0?T.s0:T.s1,s1:to.s}];let k=end[0],g=0;
  while(k>=0&&g++<M){const e=GEDGES[k>>1],d=k&1,v=prev[k];segs.push({r:e.r,s0:v===-2?from.s:d?e.s0:e.s1,s1:d?e.s1:e.s0});k=v;}segs.reverse();
  let D=0;for(const s of segs)D+=Math.abs(s.s1-s.s0);return{dist:D,time:best,segs};}
/* a route as a list of points, every ~stepped metres */
function routePoints(rt,step){const out=[];for(const g of rt.segs){const n=Math.max(1,Math.ceil(Math.abs(g.s1-g.s0)/step));
  for(let k=0;k<=n;k++){const p=roadPointAt(g.r,lerp(g.s0,g.s1,k/n));out.push([p.x,p.z]);}}return out;}

/* job distances between depots, by road */
const LOC_ON_NET=new Map();for(const l of LOCS)LOC_ON_NET.set(l,locate(l.x,l.z));
const NETD=new Map();
function netDist(a,b){const k=a.name+'>'+b.name;if(NETD.has(k))return NETD.get(k);const r=findRoute(LOC_ON_NET.get(a),LOC_ON_NET.get(b)||destLoc(b));
  const d=r?r.dist:Math.hypot(a.x-b.x,a.z-b.z)*1.4;NETD.set(k,d);return d;}
/* is there a sea crossing on the way? */
const NETSEA=new Map();
function netSea(a,b){const k=a.name+'>'+b.name;if(!NETSEA.has(k)){const r=findRoute(LOC_ON_NET.get(a),LOC_ON_NET.get(b)||destLoc(b));NETSEA.set(k,!!r&&r.segs.some(g=>g.r.cls==='ferry'));}return NETSEA.get(k);}
/* metres of mountain road on the way: slower going, and better paid */
const NETHILL=new Map();
function netHill(a,b){const k=a.name+'>'+b.name;if(!NETHILL.has(k)){const r=findRoute(LOC_ON_NET.get(a),LOC_ON_NET.get(b)||destLoc(b));NETHILL.set(k,r?r.segs.reduce((s,g)=>s+(g.r.nv&&g.r.cls!=='dual'?Math.abs(g.s1-g.s0):0),0):0);}return NETHILL.get(k);}
