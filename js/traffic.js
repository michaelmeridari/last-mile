/* ---------- traffic ---------- */
const carCols=[0xd84a4a,0x3f7fd8,0xe8e8f0,0x2a2a33,0xf5c542,0x4ab88a,0x9a6ad8,0x8a8f9a];
const headM=new THREE.MeshBasicMaterial({color:0xfff6dc}),tailM=new THREE.MeshBasicMaterial({color:0xff3030});
/* ---------- traffic on the Aldmoor road network ----------
   A pool of vehicles lives within ~1.4 km of you. Each one drives along the road graph
   (graph.js), keeping left, picking a turn at every junction, slowing for bends and the car
   in front, and giving way at junctions: whoever is on the bigger road goes first, otherwise
   first come first served. Cars that drift too far away are moved somewhere near you. */
const TRAFFIC_N=45,T_NEAR=1300,T_FAR=1750;
const LANES={motorway:[4.2,8.2],dual:[3.9,7.6],ring:[2.7],a:[2.8],b:[2.3],lane:[1.7],street:[2.3],bridge:[2.8],algrav:[2.1],pad:[0],slip:[0],roundabout:[0]};
const SPAWN_W={motorway:1,dual:.9,ring:.7,a:.75,b:.45,algrav:.45,lane:.22,street:.3,bridge:.15,slip:.12,roundabout:.08,pad:0};
const traffic=[];
for(let k=0;k<TRAFFIC_N;k++){
  const truck=k%6===0,rural=!truck&&k%9===1;
  const v={mesh:new THREE.Group(),truck,rural,on:false,e:null,dir:1,s:0,lane:0,speed:0,cruise:0,
    halfLen:truck?6.9:2.25,halfWid:truck?1.3:.95,next:null,bn:1,near:false,yaw:0,n:k,stuck:0};
  v.mesh.rotation.order='YXZ';v.mesh.visible=false;v.mesh.position.set(0,-500,0);scene.add(v.mesh);traffic.push(v);
}
/* edges by 500 m cell, for finding roads near you */
/* roads that go nowhere (car parks, the racetrack's drive, street ends): nothing drives up one just to queue at the bottom.
   Worked inwards from every loose end, unless it runs off the edge of the map, where cars do come and go */
const NOWHERE=new Set();for(const e of GEDGES)if(e.r.still&&e.r.noTraffic)NOWHERE.add(e);      /* still: a road nobody drives but riders */
{const deg=new Map(),ok=e=>e.r.cls in SPAWN_W&&!NOWHERE.has(e),run=new Map(),edge=n=>LANDX.length&&landX(n.x,n.z)?false:n.x<WB.x0+60||n.x>WB.x1-60||n.z<WB.z0+60||n.z>WB.z1-60;
 const left=n=>n.out.filter(ok),q=GNODES.filter(n=>left(n).length===1&&!edge(n));
 while(q.length){const n=q.pop(),l=left(n);if(l.length!==1||edge(n))continue;const e=l[0],len=(run.get(n)||0)+e.len;if(len>1600||e.a===e.b)continue;NOWHERE.add(e);const m=e.a===n?e.b:e.a;run.set(m,Math.max(run.get(m)||0,len));if(left(m).length===1)q.push(m);}}
const EGRID=new Map(),EG_S=500;
for(const e of GEDGES){if(!(e.r.cls in SPAWN_W)||NOWHERE.has(e))continue;/* long stretches go in as pieces, so there's traffic all along them and not just near the middle */
  const n=Math.max(1,Math.round(e.len/450));for(let i=0;i<n;i++){const sa=lerp(e.s0,e.s1,i/n),sb=lerp(e.s0,e.s1,(i+1)/n),m=roadPointAt(e.r,(sa+sb)/2),k=Math.floor(m.x/EG_S)+','+Math.floor(m.z/EG_S);
  let l=EGRID.get(k);if(!l)EGRID.set(k,l=[]);l.push({e,sa,sb});}}
let nearEdges=[],nearAt=-9;
function refreshNear(x,z){nearEdges=[];const gx=Math.floor(x/EG_S),gz=Math.floor(z/EG_S),n=Math.ceil(T_NEAR/EG_S);
  for(let a=gx-n;a<=gx+n;a++)for(let b=gz-n;b<=gz+n;b++){const l=EGRID.get(a+','+b);if(l)for(const e of l)nearEdges.push(e);}}
const drivable=e=>e.r.cls in SPAWN_W&&!NOWHERE.has(e);
/* where there are two lanes the outer one is by the verge: lorries keep to it, and so does anybody who has just joined */
const laneFor=(v,e,from)=>{const L=LANES[e.r.cls]||[2.5];if(L.length<2)return L[0];if(v.truck||from&&(LANES[from.r.cls]||[0]).length<2)v.laneIx=1;return L[v.laneIx%L.length];};
/* ways out of a node, other than straight back the way we came */
const knot=e=>e.a===e.b&&e.len<14;      /* a stub where two points a few steps apart are the same place */
function exitsFrom(n,e,dir){const out=[];
  for(const e2 of n.out){if(!drivable(e2)||knot(e2))continue;
    if(e2.a===n&&e2.fwd&&!(e2===e&&dir===-1))out.push({e:e2,dir:1});
    if(e2.b===n&&e2.bwd&&!(e2===e&&dir===1))out.push({e:e2,dir:-1});}
  return out;}
function tangent(e,s,dir){const p=roadPointAt(e.r,s);return[p.tx*dir,p.tz*dir];}
/* choose a way on from the end of an edge */
function pickExit(v,e,dir){
  const n=dir>0?e.b:e.a,on=e.r.cls==='roundabout';let opts=exitsFrom(n,e,dir);
  if(!on){v.rn=0;const R=opts.filter(o=>o.e.r.cls==='roundabout');if(R.length)opts=R;}   /* the only way across a roundabout is round it */
  if(!opts.length)return e.bwd&&dir>0||e.fwd&&dir<0?{e,dir:-dir}:null;
  const[hx,hz]=tangent(e,dir>0?e.s1-.5:e.s0+.5,dir);let tot=0;
  for(const o of opts){const[ox,oz]=tangent(o.e,o.dir>0?o.e.s0+.5:o.e.s1-.5,o.dir),dot=hx*ox+hz*oz;
    let w=.3+Math.max(0,dot)*1.5;if(o.e.r===e.r)w*=2.5;
    if(e.r.cls==='motorway'&&o.e.r.cls==='motorway')w*=6;
    if(dot<-.6)w*=.1;
    if(v.truck&&(o.e.r.cls==='street'||o.e.r.cls==='lane'))w*=o.e.r.cls==='lane'?.02:v.halfLen>7?.04:.15;
    if(v.truck&&o.e.r.name==='Y5')w*=1e-4;
    if(v.rural&&o.e.r.cls==='motorway')w*=.02;
    /* a corner too tight for a long one: another way, if there is one */
    if(v.truck&&dot<.7&&hz*ox-hx*oz>.3&&!on){const s=v.halfLen>7?1.5:.9,L=(LANES[o.e.r.cls]||[2.5])[0],A=(LANES[e.r.cls]||[2.5])[0];if(roomIn(v,e.r.half-A+s,o.e.r.half-L+s,Math.min(2.1,Math.acos(clamp(dot,-1,1))),1)<(v.halfLen>7?9:7.5))w*=.06;else if(opts.length>1&&cutsIn(v,e,dir,o)>1)w*=.004;}
    w*=.2+(SPAWN_W[o.e.r.cls]||.1);if(o.e.r.home&&o.e.r.nv)w*=.01;
    if(on)w=o.e.r.cls==='roundabout'?[2,1.5,.8,.2,.04][Math.min(4,v.rn||0)]:.4+(SPAWN_W[o.e.r.cls]||.1);   /* off again within the one lap */
    o.w=w;tot+=w;}
  if(on&&opts.length>1)v.rn=(v.rn||0)+1;
  let r=rnd()*tot;for(const o of opts){r-=o.w;if(r<=0)return o;}return opts[opts.length-1];
}
/* how far over the inside kerb the back of a long one would come if it went that way: driven through once, on paper, and remembered. A corner can have room
   for the bend and still not for a trailer cutting across it, as from the N1 to the N3 in Varnholt */
const _cq={x:0,y:0,z:0,tx:0,tz:0,lim:0};
function cutsIn(v,e,dir,o){const M=e.cuts||(e.cuts=new Map()),k=(v.model||v.halfLen)+(dir>0?'+':'-')+(o.dir>0?'+':'-');let m=M.get(o.e);if(!m)M.set(o.e,m={});if(m[k]!==undefined)return m[k];
  wheelsOf(v);const w={truck:true,halfLen:v.halfLen,halfWid:v.halfWid,e,dir,laneIx:1,jp:null,nx2:null},st=Math.max(0,e.len-32);w.lane=w.ln=laneFor(w,e);w.next={e:o.e,dir:o.dir};w.next.j=joinOf(w,e,dir,w.ln,w.next,0);w.s=dir>0?e.s0+st:e.s1-st;
  const over=(x,z,y)=>{const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));let b=9;if(l)for(let i=0;i<l.length;i+=2){const r=l[i],A=r.pts[l[i+1]-1],B=r.pts[l[i+1]];if(r.tunnel||Math.abs(A.y-y)>3)continue;const dx=B.x-A.x,dz=B.z-A.z,u=clamp(((x-A.x)*dx+(z-A.z)*dz)/(dx*dx+dz*dz||1),0,1);b=Math.min(b,Math.hypot(A.x+u*dx-x,A.z+u*dz-z)-(r.wide||r.half));}return b>8?0:b;};
  let rx,rz,t=null,worst=0;const q=_cq;for(let d=0,D=e.len-st+Math.min(o.e.len,30);d<D;d++){wayPt(w,d+v.fa,q);let F=rx===undefined?99:Math.hypot(q.x-rx,q.z-rz);if(!(F>.2&&F<v.wb+3)){rx=q.x-q.tx;rz=q.z-q.tz;F=1;}
    let fx=(q.x-rx)/F,fz=(q.z-rz)/F,cx=q.x-fx*v.fa,cz=q.z-fz*v.fa,hl=v.halfLen;rx=q.x-fx*v.wb;rz=q.z-fz*v.wb;
    if(v.trailer){const hx=cx+fx*3.3,hz=cz+fz*3.3;if(!t)t=[hx-fx*9.4,hz-fz*9.4];const L=Math.hypot(hx-t[0],hz-t[1])||1;fx=(hx-t[0])/L;fz=(hz-t[1])/L;t=[hx-fx*9.4,hz-fz*9.4];cx=hx-fx*5.45;cz=hz-fz*5.45;hl=6.75;}
    if(d>8)for(const a of[-1,-.6,-.2,.2,.6])worst=Math.max(worst,over(cx+fx*hl*a+fz*v.halfWid,cz+fz*hl*a-fx*v.halfWid,q.y));}
  return m[k]=worst;}
/* the way from the end of one edge onto the next: a curve that takes the place of the last a metres of the one and the first b of the
   other, so a turn is a turn and not a corner. used: how much of the first edge the join before it has already taken */
const TURN_R=v=>v.halfLen>7?13:v.truck?11.5:v.rural?6.5:7.5;
/* a left turn has to clear the corner of the pavement: how tight that makes it. A long one keeps out from the kerb before and after */
const roomIn=(v,mA,mB,th,raw)=>{const c=Math.cos(th),D=Math.sqrt(Math.max(0,mA*mA+mB*mB+2*mA*mB*c))/Math.max(.3,Math.sin(th)),cut=v.halfLen>7?1.8:v.truck?1.1:.35,R=(D-v.halfWid-.2-cut)/(1/Math.cos(th/2)-1);return raw?R:clamp(R,v.halfLen>7?7.5:v.truck?6.5:4.2,16);};
function joinOf(v,e,dir,lane,o,used){
  const e2=o.e,d2=o.dir,p=roadPointAt(e.r,dir>0?e.s1:e.s0),q=roadPointAt(e2.r,d2>0?e2.s0:e2.s1),n0=lane,p_=tangent(e,dir>0?e.s1-.5:e.s0+.5,dir),q_=tangent(e2,d2>0?e2.s0+.5:e2.s1-.5,d2),ln=laneFor(v,e2,e);let lb=ln;
  const[ax,az]=p_,[bx,bz]=q_,dot=clamp(ax*bx+az*bz,-1,1),cr=ax*bz-az*bx,left=az*bx-ax*bz;
  if(v.truck&&dot<.8&&left>0&&e!==e2){const k=v.halfLen>7?1.5:.9,m=v.halfWid+.25;lane=e.bwd?Math.max(Math.min(lane,m),lane-k):lane-k;lb=e2.bwd?Math.max(Math.min(lb,m),lb-k):lb-k;}
  const Ax=p.x+az*lane,Az=p.z-ax*lane,Bx=q.x+bz*lb,Bz=q.z-bx*lb,gx=Bx-Ax,gz=Bz-Az,off=Math.abs(gx*az-gz*ax);
  const th=Math.acos(dot),J={f:{e,dir},la:lane,lb,n0,ln,turn:dot>.8?0:left>0?1:-1,hd:[ax,az],a:0,b:0};
  if(th<.05&&off<.05&&Math.abs(gx*ax+gz*az)<.3){J.k=1;J.max=99;return J;}
  const la=e.len-used,lb_=e2.len*(e2.len<30?.5:.45);let a,b;
  if(th<.5){const V=Math.max(7,Math.min(p.lim,q.lim)/3.6);a=b=Math.max(4,th*22,off*V*.75);}
  else if(e===e2){a=b=5;}
  else{const Rm=left>0?roomIn(v,(e.r.wide||e.r.half)-lane,(e2.r.wide||e2.r.half)-lb,Math.min(th,2.1))*(e.r.cls==='roundabout'||e2.r.cls==='roundabout'?.75:1):Math.max(TURN_R(v),Math.min(13,1.7*(lane+lb)+3)),T=Rm*Math.tan(Math.min(th,2.1)/2),al=(gx*bz-gz*bx)/cr,be=(gx*az-gz*ax)/cr;a=T-clamp(al,-14,14);b=T+clamp(be,-14,14);if(e2.r.cls==='roundabout'){a=Math.max(a,T*.9);b=Math.max(b,T);}}
  J.a=a=clamp(a,1,Math.max(1,la-.3));J.b=b=clamp(b,1,Math.max(1,lb_));
  const P=roadPointAt(e.r,dir>0?e.s1-a:e.s0+a),Q=roadPointAt(e2.r,d2>0?e2.s0+b:e2.s1-b),tx=P.tx*dir,tz=P.tz*dir,ux=Q.tx*d2,uz=Q.tz*d2,
    x0=P.x+tz*lane,z0=P.z-tx*lane,x3=Q.x+uz*lb,z3=Q.z-ux*lb,ch=Math.hypot(x3-x0,z3-z0),t2=Math.acos(clamp(tx*ux+tz*uz,-1,1)),h=Math.max(ch/(3*Math.cos(t2/4)**2),e===e2?5:0);
  J.c=[x0,z0,x0+tx*h,z0+tz*h,x3-ux*h,z3-uz*h,x3,z3];
  /* how long it really is, and how tight */
  let L=0,R=1e3,px=x0,pz=z0,ph=null;for(let i=1;i<=10;i++){bezAt(J.c,i/10,_bz);const dx=_bz.x-px,dz=_bz.z-pz,l=Math.hypot(dx,dz),hd=Math.atan2(dx,dz);if(ph!==null){let d=hd-ph;d=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));if(d>.001)R=Math.min(R,l/d);}ph=hd;L+=l;px=_bz.x;pz=_bz.z;}
  J.k=(a+b)/Math.max(1,L);J.max=Math.max(2.2,Math.sqrt((v.truck?1.7:2.6)*R));return J;
}
const _bz={x:0,z:0,tx:0,tz:0};
function bezAt(c,t,o){const u=1-t,a=u*u*u,b=3*u*u*t,g=3*u*t*t,d=t*t*t;o.x=a*c[0]+b*c[2]+g*c[4]+d*c[6];o.z=a*c[1]+b*c[3]+g*c[5]+d*c[7];
  const x=u*u*(c[2]-c[0])+2*u*t*(c[4]-c[2])+t*t*(c[6]-c[4]),z=u*u*(c[3]-c[1])+2*u*t*(c[5]-c[3])+t*t*(c[7]-c[5]),l=Math.hypot(x,z)||1;o.tx=x/l;o.tz=z/l;return o;}
/* two moves are always planned: v.next {e,dir,j} and v.nx2 after it; v.jp is the join we came in by */
function planNext(v){
  if(!v.next){v.next=pickExit(v,v.e,v.dir);if(v.next)v.next.j=joinOf(v,v.e,v.dir,v.ln,v.next,v.jp?v.jp.b:0);}
  v.nx2=v.next?pickExit(v,v.next.e,v.next.dir):null;if(v.nx2){const ix=v.laneIx;v.nx2.j=joinOf(v,v.next.e,v.next.dir,v.next.j.ln,v.nx2,v.next.j.b);v.laneIx=ix;}
}
/* the lane we're in has changed: the join at the end of this edge starts from there */
function rejoin(v){const j=v.next&&v.next.j;if(!j||j.n0===v.ln||left_(v)<j.a+12)return;const ix=v.laneIx,n=joinOf(v,v.e,v.dir,v.ln,v.next,v.jp?v.jp.b:0);v.laneIx=ix;v.next.j=n;if(n.ln!==j.ln&&v.nx2){v.nx2.j=joinOf(v,v.next.e,v.next.dir,n.ln,v.nx2,n.b);v.laneIx=ix;}}
const left_=v=>v.dir>0?v.e.s1-v.s:v.s-v.e.s0;
/* the point d metres on (or back) along the way we're going: into o {x,y,z,tx,tz,lim}. False past the end of what's planned */
/* roadPointAt without making anything new, starting from where this vehicle last looked */
const _rp={x:0,y:0,z:0,tx:0,tz:0,lim:0};
let _wayV={};
function roadPt(r,s){const P=r.pts,n=r.n-1,h=_wayV;s=s<0?0:s>r.len?r.len:s;let i=h.ir===r?h.ih:0,k=0;if(!i)i=roadIndexAt(r,s);else if(P[i].s<s){while(i<n&&P[i].s<s&&k++<14)i++;if(P[i].s<s)i=roadIndexAt(r,s);}else{while(i>1&&P[i-1].s>=s&&k++<14)i--;if(i>1&&P[i-1].s>=s)i=roadIndexAt(r,s);}h.ir=r;h.ih=i;
  const a=P[i-1],b=P[i],d=b.s-a.s,t=d>0?(s-a.s)/d:0,o=_rp;o.x=a.x+(b.x-a.x)*t;o.y=a.y+(b.y-a.y)*t;o.z=a.z+(b.z-a.z)*t;o.tx=a.tx;o.tz=a.tz;o.lim=a.lim;return o;}
const _wp=(o,e,dir,u,lane,jp,jn)=>{const p=roadPt(e.r,dir>0?e.s0+u:e.s1-u),L=lane*dir;o.y=p.y;o.lim=p.lim;
  if(jn&&jn.c&&e.len-u<jn.a){const t=(jn.a-(e.len-u))/(jn.a+jn.b);bezAt(jn.c,t,o);const k=(lane-jn.la)*(1-t);o.x+=o.tz*k;o.z-=o.tx*k;}
  else if(jp&&jp.c&&u<jp.b){const t=(jp.a+u)/(jp.a+jp.b);bezAt(jp.c,t,o);const k=(lane-jp.lb)*t;o.x+=o.tz*k;o.z-=o.tx*k;}
  else{o.x=p.x+p.tz*L;o.z=p.z-p.tx*L;o.tx=p.tx*dir;o.tz=p.tz*dir;}return o;};
function wayPt(v,d,o){_wayV=v;let e=v.e,dir=v.dir,u=(dir>0?v.s-e.s0:e.s1-v.s)+d,n=v.next;
  if(u<0){const j=v.jp;if(j&&u+j.f.e.len>0){_wp(o,j.f.e,j.f.dir,u+j.f.e.len,j.la,null,j);return true;}_wp(o,e,dir,0,v.lane,v.jp,n&&n.j);o.x+=o.tx*u;o.z+=o.tz*u;return true;}
  if(u<=e.len){_wp(o,e,dir,u,v.lane,v.jp,n&&n.j);return true;}
  if(!n){_wp(o,e,dir,e.len,v.lane,v.jp,null);return false;}
  u-=e.len;const m=v.nx2;if(u<=n.e.len||!m){_wp(o,n.e,n.dir,Math.min(u,n.e.len),n.j.lb,n.j,m&&m.j);return u<=n.e.len;}
  u-=n.e.len;_wp(o,m.e,m.dir,Math.min(u,m.e.len),m.j.lb,m.j,null);return u<=m.e.len;}
const _q={x:0,y:0,z:0,tx:0,tz:0,lim:0},_q2={..._q};
const laneXYZ=v=>{wayPt(v,0,_q);return{..._q};};
/* where the wheels are: the front ones steer along the way, the back ones are pulled after them */
function wheelsOf(v){if(v.wA===v.axles&&v.wN===v.halfLen)return;v.wA=v.axles;v.wN=v.halfLen;let a=-v.halfLen*.6,b=v.halfLen*.55;const A=(v.axles||[]).filter(q=>q[0]&&q[0].parent&&!(v.trailer&&q[0].parent===v.trailer)).map(q=>q[0].position.z);
  if(A.length>1){const lo=Math.min(...A),hi=Math.max(...A);if(hi-lo>1&&lo>-v.halfLen&&hi<v.halfLen){a=lo;b=hi;}}v.fa=-a;v.wb=b-a;v.rx=undefined;}
/* the boxes a vehicle takes up: one, or a cab and its trailer. {x,z,fx,fz,hl,hw} */
function boxesOf(v){const m=v.mesh.position,B=v.bx||(v.bx=[{},{}]),fx=-Math.sin(v.yaw),fz=-Math.cos(v.yaw),a=B[0];a.fx=fx;a.fz=fz;a.hw=v.halfWid;if(!v.trailer){a.x=m.x;a.z=m.z;a.hl=v.halfLen;v.bn=1;return B;}
  const y=v.yaw+v.trailer.rotation.y,tx=-Math.sin(y),tz=-Math.cos(y),b=B[1];a.x=m.x+fx*5.2;a.z=m.z+fz*5.2;a.hl=2.4;b.fx=tx;b.fz=tz;b.x=m.x+fx*3.3-tx*5.45;b.z=m.z+fz*3.3-tz*5.45;b.hl=6.75;b.hw=v.halfWid;v.bn=2;return B;}
/* the Hidden Peaks: a national park, and no lorries */
const inPark=(x,z)=>z<-34200&&x>62000&&x<71000&&(z<-36000||x>66600&&x<67900);
function spawnOne(v,minD,px,pz){
  for(let t=0;t<30;t++){if(!nearEdges.length)return false;const ne=nearEdges[Math.floor(rnd()*nearEdges.length)],e=ne.e;
    if(rnd()>SPAWN_W[e.r.cls]||e.r.home&&e.r.nv)continue;if(v.rural&&!(e.r.cls==='lane'||e.r.cls==='b')||v.truck&&(e.r.cls==='lane'||v.halfLen>7&&e.r.cls==='street'))continue;
    const s=lerp(ne.sa,ne.sb,rnd()),m=roadPointAt(e.r,s),d=Math.hypot(m.x-px,m.z-pz);if(d<minD||d>T_NEAR||v.truck&&inPark(m.x,m.z))continue;
    if(mateNear(m.x,m.z,minD))continue;   /* nothing pops up in front of your mate either */
    let dir=e.fwd&&e.bwd?(rnd()<.5?1:-1):e.fwd?1:-1;
    let clash=false;for(const o of traffic)if(o.on&&Math.hypot(o.mesh.position.x-m.x,o.mesh.position.z-m.z)<30){clash=true;break;}if(clash)continue;
    v.call=v.ask=null;v.e=e;v.s=s;v.dir=dir;v.laneIx=Math.floor(rnd()*2);v.lane=v.lt=v.ln=laneFor(v,e);v.on=true;v.wait=0;v.go=v.box=v.jp=v.next=v.nx2=null;v.hold=0;v.tg=undefined;v.rx=undefined;v.trYaw=null;v.nv=plateHome(m.x,m.z);
    v.cruise=v.rural?rr(10,13):v.truck?rr(22,25):rr(.88,1.06);
    const q=laneXYZ(v);v.speed=Math.min(v.cruise>2?v.cruise:q.lim/3.6*v.cruise,q.lim/3.6)*.8;
    v.mesh.position.set(q.x,q.y,q.z);v.yaw=Math.atan2(-q.tx,-q.tz);v.mesh.rotation.set(0,v.yaw,0);v.mesh.visible=true;planNext(v);return true;}
  return false;
}
function despawn(v){v.on=false;v.call=v.ask=null;v.mesh.visible=false;v.mesh.position.set(0,-500,0);v.speed=0;v.go=v.box=null;v.nd=null;}
/* does a node have side roads (so somebody has to give way)? */
function nodeBusy(n){if(n.bsy!==undefined)return n.bsy;let c=0;for(const e of n.out)if(drivable(e)&&!knot(e))c+=(e.a===n)+(e.b===n);return n.bsy=c>2;}
/* how a road ranks at a node: the bigger the better, and one that carries on through beats one that ends there */
function rankAt(n,r){const M=n.rk||(n.rk=new Map());let k=M.get(r);if(k===undefined){let c=0;for(const e of n.out)if(e.r===r&&!knot(e))c+=(e.a===n)+(e.b===n);M.set(r,k=RC[r.cls].pri*10+(c>1?3:0));}return k;}
/* what has to be given way to at the node ahead. 0 nobody, 1 whoever's on the roundabout, 2 the bigger road, 3 first come first served,
   4 whoever's coming the other way, before turning right across them. v.yst: how far short of the node the nose waits */
function giveWay(v,n){v.ykN=v.next;v.yk=0;v.yst=3;const x=v.next,r=v.e.r;if(!x||n.mw||!nodeBusy(n))return;const right=x.j&&x.j.turn===-1?4:0;if(n.sig){v.yk=right;return;}
  if(r.cls==='roundabout')return;let mx=0,h=0;const t=tangent(v.e,v.dir>0?v.e.s1-.5:v.e.s0+.5,v.dir);for(const e of n.out)if(e.r!==r&&drivable(e)){mx=Math.max(mx,rankAt(n,e.r));
    /* roads that meet at an angle: further back, to be clear of whoever goes by */
    const q=roadPointAt(e.r,e.a===n?e.s0+3:e.s1-3),c=Math.abs(q.tx*t[0]+q.tz*t[1]);h=Math.max(h,(e.r.half+v.halfWid*c)/Math.max(.5,Math.sqrt(1-c*c)));}if(!mx)return;
  const me=rankAt(n,r);if(x.e.r.cls==='roundabout')v.yk=1;else if(me>mx)v.yk=x.e.r===r?0:right;else v.yk=me<mx?2:3;
  if(v.yk&&v.yk!==4)v.yst=Math.min(h+1.1,v.e.len*.6);}
/* would the two of them get in each other's way? j, X: the join and the edge v takes; k, Y: the other one's */
function crosses(j,X,k,Y,big){if(!k)return true;const d=j.hd[0]*k.hd[0]+j.hd[1]*k.hd[1];if(d>.7)return false;if(X===Y)return true;if(j.turn===1)return false;if(d<-.7)return j.turn===0?k.turn===-1:k.turn!==-1||big;return k.turn!==1;}
/* is there room to go? gap: from the nose to where it waits */
function clearToGo(v,n,gap,users){const X=v.next.e,j=v.next.j,wait=v.hold||0,mp=v.mesh.position,ease=wait>12?.6:1;
  const tt=D=>(Math.min(Math.sqrt(D*(v.truck?1.5:1.1)),D/Math.max(v.speed,1))+.4)*ease;
  if(v.yk===1){const R=X.r,L=R.len,sN=v.next.dir>0?X.s0:X.s1,t=tt(Math.max(0,gap)+v.yst+2+(v.truck?v.halfLen*.6:0));
    for(const o of traffic){if(!o.on||o===v||o.net||!o.next)continue;let dU;
      if(o.go===n&&o.e.r!==v.e.r||o.box===n&&o.e.r!==R&&o.e.r!==v.e.r)return false;   /* two roads side by side at the same place: one at a time */
      if(o.e.r===R){const n1=o.next,n2=o.nx2,e1=o.e.b;if(n1.e.r!==R)continue;if(e1!==n&&n2&&n2.e.r!==R)continue;dU=sN-o.s;}
      else if(o.next.e.r===R&&o.go&&o.go===o.nd&&o.nd!==n)dU=sN-o.next.e.s0+o.toN;else continue;
      dU=((dU%L)+L)%L;if(dU>L-6)continue;if(dU-o.halfLen<Math.max(o.speed,2.5)*t+1.5)return false;}
    for(const u of users){if(u.v<.8||Math.abs(u.x-mp.x)>70||Math.abs(u.z-mp.z)>70||Math.abs(u.y-mp.y)>3)continue;let b=1e9,s=0;for(const p of R.pts){const d=Math.hypot(p.x-u.x,p.z-u.z);if(d<b){b=d;s=p.s;}}if(b>R.half+1)continue;const dU=(((sN-s)%L)+L)%L;if(dU<L-6&&dU-1<Math.max(u.v,3)*(t+.4)+2)return false;}
    return true;}
  const t=tt(Math.max(0,gap)+v.yst+v.halfLen*2+(j.turn===1?-v.halfLen:2)),me=rankAt(n,v.e.r);
  for(const o of traffic){if(!o.on||o===v||o.net||!o.e)continue;const m=o.mesh.position;if(Math.abs(m.x-mp.x)>130||Math.abs(m.z-mp.z)>130||Math.abs(m.y-mp.y)>18)continue;
    /* no room beyond: don't sit across the junction */
    if(o.e===X&&o.dir===v.next.dir&&o.speed<1&&wait<25&&X.len-left_(o)-o.halfLen<v.halfLen*2+(v.yst>3?2:0)+1&&v.yst>3)return false;
    if(o.box===n){if(crosses(j,X,o.jp,o.e,v.truck||o.truck))return false;}
    if(o.nd!==n&&!(o.next&&o.next.e!==o.e&&(o.next.dir>0?o.next.e.b:o.next.e.a)===n))continue;
    const here=o.nd===n,q=here?o.next:o.nx2,D=here?o.toN:o.toN+o.next.e.len;if(!q){if(here)continue;}
    const cr=crosses(j,X,q&&q.j,q&&q.e,v.truck||o.truck);if(!cr)continue;
    if(here&&o.go===n){if(o.toN<o.halfLen+9||o.hold>v.hold)return false;continue;}
    if(o.red)continue;
    if(v.yk===3){if(here&&o.yk===3&&o.toN-o.halfLen-o.yst<1.5&&((o.hold||0)>wait||(o.hold||0)===wait&&o.n<v.n))return false;continue;}
    if(wait>22||(v.yk===2?!(rankAt(n,here?o.e.r:o.next.e.r)>me):q&&q.j&&q.j.hd[0]*j.hd[0]+q.j.hd[1]*j.hd[1]>-.7))continue;
    if((D-o.halfLen-v.yst)/Math.max(o.speed,4)<t+Math.max(0,o.speed-8)*.14)return false;}
  for(const u of users){if(u.v<1||v.yk===3||Math.abs(u.x-mp.x)>130||Math.abs(u.z-mp.z)>130||Math.abs(u.y-mp.y)>4+.12*Math.hypot(u.x-mp.x,u.z-mp.z))continue;const dx=n.x-u.x,dz=n.z-u.z,d=Math.hypot(dx,dz),to=(dx*u.fx+dz*u.fz)/(d||1);
    if(d>9&&to<.6||j.hd[0]*u.fx+j.hd[1]*u.fz>.7)continue;if((d-v.yst)/Math.max(u.v,4)<t+.3+Math.max(0,u.v-8)*.1)return false;}
  return true;}

/* the ground a vehicle is about to cover, round bends and through junctions: points every 3 m from its middle */
const _pa=[];for(let i=0;i<13;i++)_pa.push([0,0,0]);
function pathAhead(v){let n=0;for(let d=0;d<=36;d+=3){const ok=wayPt(v,d,_q2),q=_pa[n++];q[0]=_q2.x;q[1]=_q2.z;q[2]=d;if(!ok)break;}return n;}
/* how far along that path before touching a body: its middle, which way it points, half its length, half its width */
function meets(v,n,x,z,fx,fz,hl,hw){const need=v.halfWid+hw+.25,k=Math.max(1,Math.round(hl/1.4)),R=need*need;
  for(let i=0;i<n;i++){const q=_pa[i];if(q[2]<v.halfLen-1)continue;for(let j=-k;j<=k;j++){const t=j/k*Math.max(0,hl-hw),dx=x+fx*t-q[0],dz=z+fz*t-q[1];if(dx*dx+dz*dz<R)return q[2]-v.halfLen-hw;}}
  return null;}

let trafficFill=true,lastPX=0,lastPZ=0,_tfr=0,_nO=0;const _O=[],_X=new Float64Array(64),_Z=new Float64Array(64);   /* who's on the road this frame, and where */
function updateTraffic(dt,live){
  if(!dt)return;dt=Math.min(dt,.05);_tfr++;
  const px=bodyX(),pz=bodyZ(),now=performance.now()/1000;
  if(Math.hypot(px-lastPX,pz-lastPZ)>500){trafficFill=true;nearAt=-9;}lastPX=px;lastPZ=pz;   /* respawned or moved far: fill around you again */
  if(now-nearAt>1){nearAt=now;refreshNear(px,pz);}
  /* with a riding mate who keeps the traffic, their cars are the ones on the road */
  const net=followTraffic(),users=roadUsers();
  /* keep the pool topped up and nearby */
  let spawned=0;const cap=landOf(px,pz)==='altanuur'?Math.min(5,Math.ceil(nearEdges.length*.8)):landOf(px,pz)==='norvale'?clamp(nearEdges.length,12,TRAFFIC_N):TRAFFIC_N;      /* one mountain road doesn't get a whole city's cars */
  if(!net)for(const v of traffic){
    if(v.on&&Math.hypot(v.mesh.position.x-px,v.mesh.position.z-pz)>T_FAR)despawn(v);v.net=null;
    if(!v.on&&v.n<cap&&spawned<(trafficFill?TRAFFIC_N:2)){if(!trafficFill&&v.idle>0){v.idle--;continue;}if(spawnOne(v,trafficFill===2?210:trafficFill?40:280,px,pz))spawned++;else v.idle=20;}}   /* nowhere for one of those round here: don't ask every frame */
  if(!net&&trafficFill&&nearEdges.length)trafficFill=false;
  driveTraffic(dt,live,users,px,pz,now,net);
}
/* how far a car is from anybody who'd see it. The server (worker/, made from this file by tools/traffic/build.py) has a way of its own, as it has several riders to mind */
const carFar=(mp,px,pz)=>Math.max(Math.abs(mp.x-px),Math.abs(mp.z-pz));
/* everybody on the road moves on by dt */
function driveTraffic(dt,live,users,px,pz,now,net){
  const pfx=-Math.sin(P.foot?FT.yaw:P.yaw),pfz=-Math.cos(P.foot?FT.yaw:P.yaw),py=P.foot?(FT.y??P.pos.y):P.pos.y;
  _nO=0;for(const v of traffic)if(v.on){_O[_nO]=v;_X[_nO]=v.mesh.position.x;_Z[_nO++]=v.mesh.position.z;boxesOf(v);v.nd=null;if(!v.net&&v.e){v.nd=v.dir>0?v.e.b:v.e.a;v.toN=left_(v);if(v.call&&v.call.st)v.nd=null;}}
  if(!net)callsTick(users,px,pz,now);
  for(const v of traffic){if(!v.on)continue;const mp=v.mesh.position;
    if(v.net){netCar(v,dt);v.pb=false;v.rx=undefined;}else if(v.call&&callDrive(v,dt,users)){/* js/callers.js */}else{
    if(!v.next&&!v.nx2)planNext(v);wheelsOf(v);
    const far_=carFar(mp,px,pz),ev=far_<45?1:far_<170?2:4,tdt=dt*ev,think=v.tg===undefined||(v.n+_tfr)%ev===0;   /* somebody further off thinks every other frame, or every fourth, and drives on in between */
    if(think)wayPt(v,0,_q);const fx=think?_q.tx:-Math.sin(v.yaw),fz=think?_q.tz:-Math.cos(v.yaw),lx=fz,lz=-fx,lim=_q.lim/3.6;   /* l: to the left */
    const cls=v.e.r.cls,toEnd=left_(v),into=v.e.len-toEnd,node=v.dir>0?v.e.b:v.e.a,wide=(LANES[cls]||[]).length>1,grip=v.truck?1.9:3.2;
    let target=v.tg||0;
    if(think){target=v.cruise>2?Math.min(v.cruise,lim):lim*v.cruise;const free=target;
    /* bends: look along the way */
    v.bend=false;{let hx=fx,hz=fz,at=0;for(const d of v.speed>14?[12,26,44]:[8,18,30]){if(!wayPt(v,d,_q2)&&!v.next)break;const a=Math.acos(clamp(_q2.tx*hx+_q2.tz*hz,-1,1))/(d-at);
      if(a>.0024){v.bend=true;target=Math.min(target,Math.sqrt(grip/a+4*Math.max(0,at-v.fa)));}hx=_q2.tx;hz=_q2.tz;at=d;}}
    /* turns: down to the pace of the curve by the time the front wheels are in it */
    if(v.jp&&into<v.jp.b+v.fa*.5)target=Math.min(target,v.jp.max);
    {const n=v.next&&v.next.j,m=v.nx2&&v.nx2.j;if(n)target=Math.min(target,Math.sqrt(n.max*n.max+4.4*Math.max(0,toEnd-n.a-v.fa)));if(m)target=Math.min(target,Math.sqrt(m.max*m.max+4.4*Math.max(0,toEnd+v.next.e.len-m.a-v.fa)));}
    /* in a bend, on a roundabout or coming up to a junction, straight ahead isn't where we're going: follow the real path */
    const curvy=v.bend||cls==='roundabout'||cls!=='motorway'&&(toEnd<34||into<v.halfLen+12);v.blk=null;
    if(curvy){const n=pathAhead(v);
      for(let q=0;q<_nO;q++){if(Math.abs(_X[q]-mp.x)>55||Math.abs(_Z[q]-mp.z)>55)continue;const o=_O[q];if(!o.on||o===v||Math.abs(o.mesh.position.y-mp.y)>3)continue;
        let gap=null,b=null;for(let i=0;i<o.bn;i++){const B=o.bx[i],g=meets(v,n,B.x,B.z,B.fx,B.fz,B.hl,B.hw);if(g!==null&&(gap===null||g<gap)){gap=g;b=B;}}if(gap===null)continue;
        /* their back's against our side: they are the ones following */
        if(gap<0&&(o.mesh.position.x-mp.x)*fx+(o.mesh.position.z-mp.z)*fz<0)continue;
        if(gap<4&&o.speed<.6&&b.fx*fx+b.fz*fz<.7){v.blk=o;if(o.blk===v&&v.n<o.n||v.stuck>9&&o.stuck>3||v.pushT>0&&v.pushO===o){if(v.pushO!==o||!(v.pushT>0)){v.pushO=o;v.pushT=5;}target=Math.min(target,2.5);continue;}}   /* nose to nose: one of them goes */
        const ok=Math.max(0,o.speed*(b.fx*fx+b.fz*fz));target=Math.min(target,gap<1.6?0:ok+(gap-3.5)*.5);}
      for(const u of users){if(Math.abs(u.x-mp.x)>50||Math.abs(u.z-mp.z)>50||Math.abs(u.y-mp.y)>3)continue;const gap=meets(v,n,u.x,u.z,u.fx,u.fz,u.hl||(u.v?1:.4),u.hw||.4);if(gap!==null)target=Math.min(target,gap<2.2?0:Math.max(0,u.v*(u.fx*fx+u.fz*fz))+(gap-5)*.45);}}
    /* the car (or bike, or person) in front, and in the lane we're moving into */
    let lead=99,lv=99;const side=v.lt-v.lane;
    if(!curvy)for(let q=0;q<_nO;q++){const rx=_X[q]-mp.x,rz=_Z[q]-mp.z,al=rx*fx+rz*fz;
      if(al<=0||al>(wide?70:45))continue;const o=_O[q],lt=rx*lx+rz*lz,w=1.9+o.halfWid*.3;if(!o.on||o===v)continue;if(Math.abs(lt)>w&&!(Math.abs(side)>.6&&Math.abs(lt-side)<w)||Math.abs(o.mesh.position.y-mp.y)>3)continue;
      const gap=al-o.halfLen-v.halfLen;const ok=Math.max(0,o.speed*Math.max(0,Math.cos(o.yaw-v.yaw)));if(gap<lead){lead=gap;lv=ok;}
      if(al<=45||ok<v.speed-6)target=Math.min(target,gap<2.5?0:ok+(gap-8)*.45);}
    /* something parked at the side: move over and go round it, if there's room */
    v.dg=undefined;const lightsAhead=node.sig&&toEnd<75;   /* that's a queue, not somebody parked */
    if(!lightsAhead&&cls!=='roundabout'&&cls!=='slip')for(const u of users){if(u.v>.4||Math.abs(u.y-mp.y)>3)continue;const rx=u.x-mp.x,rz=u.z-mp.z,al=rx*fx+rz*fz;if(al<-v.halfLen-(u.hl||1)-1||al>42)continue;
      const U=v.lane+rx*lx+rz*lz,need=v.halfWid+(u.hw||.4)+.4;if(Math.abs(U-v.lt)<need&&v.lt-(U-need)<2.9&&U-need>(v.e.bwd?-.2:1.2))v.dg=Math.min(v.dg??99,U-need);}
    v.pb=false;for(const u of users){const rx=u.x-mp.x,rz=u.z-mp.z,al=rx*fx+rz*fz,lt=rx*lx+rz*lz;
      if(!curvy&&al>0&&al<40&&Math.abs(lt)<(u.v>.4?2.2:v.halfWid+(u.hw||.4)+.25)&&Math.abs(u.y-mp.y)<3){const gap=al-v.halfLen-(u.hl||1),pv=Math.max(0,u.v*(u.fx*fx+u.fz*fz));
        target=Math.min(target,gap<2.5?0:pv+(gap-8)*.45);if(u.me&&gap<30&&v.cruise*(v.cruise>2?1:25)-pv>5)v.pb=true;}
      /* somebody beside or just ahead is indicating into this lane: ease off and leave them a gap */
      else if(u.ind&&al>-4&&al<34&&lt*u.ind>1.4&&lt*u.ind<6.5&&Math.abs(u.y-mp.y)<3&&u.fx*fx+u.fz*fz>.75){const pv=Math.max(3,u.v);target=Math.min(target,Math.max(pv*.55,pv+(al-13)*.4));}}
    if(v.call)target=Math.min(target,callSlow(v));
    if(v.pushT>0)v.pushT-=tdt;
    /* which way the indicators say: before a turn and through it, off a roundabout, and from lane to lane. Going on round one, nothing until the way off */
    {const j=v.next&&v.next.j,in_=j&&toEnd<j.a+18+v.speed*2.2?j:v.jp&&into<v.jp.b?v.jp:null;v.sig=in_&&in_.turn&&!(in_===j?v.next.e.r.cls==='roundabout'&&v.nx2&&v.nx2.e.r.cls==='roundabout':cls==='roundabout')?in_.turn:wide&&Math.abs(v.lt-v.lane)>.9?Math.sign(v.lt-v.lane):0;}
    if(v.call)v.sig=1;
    /* lights, and giving way */
    if(v.ykN!==v.next)giveWay(v,node);v.red=false;
    if(node.sig&&toEnd<60){const a=armOf(node.sig,v.e,v.dir);if(a){const h=sigPhase(node.sig,a.grp),gap=toEnd-a.stop-v.halfLen-.6;if(h!==2&&gap>-1.5&&!(h===3&&gap<v.speed*1.1)){v.red=true;target=Math.min(target,gap<.6?0:Math.sqrt(7*gap));}}}
    if(v.yk&&v.go!==node&&!v.red){const gap=toEnd-v.halfLen-v.yst;
      if(gap<34){const ok=gap>14?true:clearToGo(v,node,gap,users);if(ok&&(gap<1||gap<v.speed*.5)){v.go=node;v.hold=0;}
        else{target=Math.min(target,ok?Math.max(4,Math.sqrt(5*Math.max(0,gap))):gap<.35?0:Math.sqrt(4.4*gap));if(!ok&&v.speed<1)v.hold=(v.hold||0)+tdt;}}}
    /* two streams running together (a slip road onto a motorway, two lanes into one): take turns, whoever is further on first */
    if(v.next&&toEnd<150&&(node.mw||wide&&(LANES[v.next.e.r.cls]||[0]).length<2))for(const o of traffic){if(o===v||!o.on||o.nd!==node||!o.next||o.next.e!==v.next.e||o.e===v.e&&!(wide&&(LANES[v.next.e.r.cls]||[0]).length<2)||o.next.j.ln!==v.next.j.ln)continue;
      if(o.toN<v.toN||o.toN===v.toN&&o.n<v.n){const gap=v.toN-o.toN-v.halfLen-o.halfLen;target=Math.min(target,Math.max(4,o.speed+(gap-7)*.35));}}
    if(v.box&&into>v.halfLen+(v.yst||6))v.box=null;
    /* two lanes: past somebody slow and back again, and over to the left in good time for the way off */
    if(wide&&(v.lcT=(v.lcT||rnd()*2)-tdt)<0){v.lcT=.8+rnd();const L=LANES[cls],tn=v.next&&v.next.j?v.next.j.turn:0,off=v.next&&(v.next.e.r.cls==='slip'||tn===1),room=(U,b,f)=>{for(const o of traffic){if(!o.on||o===v)continue;const rx=o.mesh.position.x-mp.x,rz=o.mesh.position.z-mp.z,al=rx*fx+rz*fz,lt=rx*lx+rz*lz;if(Math.abs(o.mesh.position.y-mp.y)<4&&Math.abs(v.lane+lt-U)<1.9&&al>-b-o.halfLen-v.halfLen&&al<f+o.halfLen+v.halfLen&&(al>-9||o.speed>v.speed-3||al>-14))return false;}
          for(const u of users){const rx=u.x-mp.x,rz=u.z-mp.z,al=rx*fx+rz*fz,lt=rx*lx+rz*lz;if(Math.abs(u.y-mp.y)<4&&Math.abs(v.lane+lt-U)<2.2&&al>-b-8&&al<f+8)return false;}return true;};
      if(!(cls==='dual'&&toEnd<190)){if(tn===-1&&toEnd<400){if(v.laneIx%2&&toEnd>30&&room(L[0],18,10)){v.laneIx=0;v.lt=v.ln=L[0];rejoin(v);}}
        else if(v.laneIx%2===0){if((off&&toEnd<600||toEnd>250)&&room(L[1],12,off?8:55)){v.laneIx=1;v.lt=v.ln=L[1];rejoin(v);}}
        else if(!v.truck&&lead<45&&lv<free-2.5&&toEnd>(off?900:350)&&room(L[0],30,25)){v.laneIx=0;v.lt=v.ln=L[0];rejoin(v);}}}
    v.tg=target=Math.max(0,target);}
    v.speed+=clamp(target-v.speed,-12*dt,(v.truck?2:3)*dt);
    if(v.speed<.5)v.stuck=(v.stuck||0)+dt;else v.stuck=0;
    if(v.stuck>25&&far_>150&&!node.sig){despawn(v);continue;}
    /* move along, onto the next road at the end */
    let step=v.speed*dt,guard=0;{const n=v.next&&v.next.j;if(n&&n.c&&toEnd<n.a)step*=n.k;else if(v.jp&&v.jp.c&&into<v.jp.b)step*=v.jp.k;}
    while(step>0&&guard++<4){const left=left_(v);
      if(step<left){v.s+=step*v.dir;step=0;break;}
      step-=Math.max(0,left);if(!v.next){despawn(v);break;}
      const x=v.next,j=x.j,d=v.lane-j.la;v.box=node;v.go=null;v.hold=0;v.e=x.e;v.dir=x.dir;v.s=v.dir>0?v.e.s0:v.e.s1;v.jp=j;v.lt=v.ln=j.ln;v.lane=j.lb+(j.a+j.b>0?clamp(d*j.b/Math.max(.5,j.a),-3,3):0);
      const L=LANES[v.e.r.cls]||[];if(L.length>1)v.laneIx=Math.max(0,L.indexOf(j.ln));v.next=v.nx2;v.nx2=null;planNext(v);}
    if(!v.on)continue;
    /* the lanes close up before a dual carriageway ends */
    if(v.e.r.cls==='dual'&&v.next&&v.next.e.r.cls!=='dual'&&v.next.e.r.cls!=='slip'&&left_(v)<190&&v.lt!==LANES.dual[0]){v.lt=v.ln=LANES.dual[0];v.laneIx=0;rejoin(v);}
    if(v.next&&v.next.j&&v.next.j.la!==v.ln&&left_(v)<v.next.j.a+38)v.lt=v.next.j.la;
    /* sideways only as fast as the wheels allow, and never into somebody alongside */
    {const L=v.dg??v.lt,m=Math.min(wide?1.5:2.4,v.speed*.2)*dt;let k=clamp(L-v.lane,-m,m);
      if(k)for(const u of users){const rx=u.x-mp.x,rz=u.z-mp.z,al=rx*fx+rz*fz,lt=rx*lx+rz*lz;if(Math.abs(al)<v.halfLen+(u.hl||1)+.8&&Math.abs(u.y-mp.y)<3&&lt*k>0&&Math.abs(lt)<v.halfWid+(u.hw||.4)+.7){k=0;break;}}
      if(k&&wide)for(const o of traffic){if(o===v||!o.on)continue;const rx=o.mesh.position.x-mp.x,rz=o.mesh.position.z-mp.z,al=rx*fx+rz*fz,lt=rx*lx+rz*lz;if(Math.abs(al)<v.halfLen+o.halfLen+1&&Math.abs(o.mesh.position.y-mp.y)<3&&lt*k>0&&Math.abs(lt)<v.halfWid+o.halfWid+.8){k=0;v.speed=Math.max(2,v.speed-(al>0?4:0)*dt);break;}}
      v.lane+=k;}
    /* the front wheels are on the way, and the back ones follow them */
    wayPt(v,v.fa,_q);let F=v.rx===undefined?99:Math.hypot(_q.x-v.rx,_q.z-v.rz);if(!(F>.2&&F<v.wb+3)){v.rx=_q.x-_q.tx;v.rz=_q.z-_q.tz;F=1;}
    const ux=(_q.x-v.rx)/F,uz=(_q.z-v.rz)/F,yaw=Math.atan2(-ux,-uz);v.rx=_q.x-ux*v.wb;v.rz=_q.z-uz*v.wb;
    {const st=Math.atan2(_q.tz*ux-_q.tx*uz,_q.tx*ux+_q.tz*uz);v.st=lerp(v.st||0,clamp(-st,-.6,.6),Math.min(1,dt*8));}
    mp.x=_q.x-ux*v.fa;mp.z=_q.z-uz*v.fa;v.yaw=yaw;v.mesh.rotation.y=yaw;
    /* nose and tail both on the road */
    if(!think)mp.y+=Math.sin(v.mesh.rotation.x)*v.speed*dt;
    else{const h=Math.max(1.5,v.halfLen*.72);wayPt(v,h,_q);const ya=_q.y;wayPt(v,-h,_q);const yb=_q.y,k=1-Math.exp(-tdt*10);mp.y+=((ya+yb)/2-mp.y)*k;v.mesh.rotation.x=lerp(v.mesh.rotation.x,Math.atan2(ya-yb,2*h),Math.min(1,tdt*6));}
    }
    /* sounds and horns */
    if(live){const d=Math.hypot(px-mp.x,pz-mp.z);
      if(d<(v.truck?9:7)&&!v.near){v.near=true;if(v.truck)sfxAt('truck-pass',.9,mp.x,mp.y+1.5,mp.z,1.2);else if(Math.abs(v.speed-P.v)>6)sfxAt('car-pass',.8,mp.x,mp.y+1,mp.z,.6);}
      else if(d>20)v.near=false;
      v.heldT=v.pb?(v.heldT||0)+dt:0;
      if(v.heldT>(v.truck?2.2:1.6)&&!v.honked){v.honked=true;v.honkT=v.truck?8:6;sfxAt(v.truck&&SFX['truck-horn']?'truck-horn':'car-horn',v.truck?1.1:.8,mp.x,mp.y+1,mp.z,1.3);}
      if(v.honked){v.honkT-=dt;if(v.honkT<=0)v.honked=false;}
      /* hitting you */
      if(P.crashT<=0&&!P.inside&&Math.abs(py-mp.y)<2.5){for(let i=0;i<v.bn;i++){const B=v.bx[i],fx2=B.fx,fz2=B.fz,rx=px-B.x,rz=pz-B.z,al=rx*fx2+rz*fz2,lt=rx*(-fz2)+rz*fx2;
        if(Math.abs(al)<B.hl+.9&&Math.abs(lt)<v.halfWid+.45){P.crashT=1.5;const push=Math.sign(lt)||1;
          if(P.foot){if(v.speed>FNHIT)faint('hit');FT.x+=(-fz2)*push*2.2;FT.z+=fx2*push*2.2;P.shake=1;sfx('crash',.6);}
          else if(!crashMine(v)){P.pos.x+=(-fz2)*push*.7;P.pos.z+=fx2*push*.7;P.shake=.5;sfx('crash',.35);toast('The driver holds a hand up','Their fault. No harm done');}
          else{polCrash();P.v=Math.min(P.v*.25,8);P.pos.x+=(-fz2)*push*1.6;P.pos.z+=fx2*push*1.6;P.shake=1;let dmg=0;if(bikeLoaded()){dmg=P.job.tier.fragile?30:15;P.job.cond=Math.max(0,P.job.cond-dmg);}
            sfx('crash',.9);$('flash').style.opacity=.45;setTimeout(()=>$('flash').style.opacity=0,120);}
          v.speed=0;break;}}}}
  }
}
