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
    halfLen:truck?6.9:2.25,halfWid:truck?1.3:.95,next:null,wait:0,near:false,yaw:0,n:k,stuck:0};
  v.mesh.rotation.order='YXZ';v.mesh.visible=false;v.mesh.position.set(0,-500,0);scene.add(v.mesh);traffic.push(v);
}
/* edges by 500 m cell, for finding roads near you */
/* roads that go nowhere (car parks, the racetrack's drive, street ends): nothing drives up one just to queue at the bottom.
   Worked inwards from every loose end, unless it runs off the edge of the map, where cars do come and go */
const NOWHERE=new Set();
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
const laneFor=(v,e)=>{const L=LANES[e.r.cls]||[2.5];return L.length>1?(v.truck?L[0]:L[v.laneIx%L.length]):L[0];};
/* ways out of a node, other than straight back the way we came */
function exitsFrom(n,e,dir){const out=[];
  for(const e2 of n.out){if(!drivable(e2))continue;
    if(e2.a===n&&e2.fwd&&!(e2===e&&dir===-1))out.push({e:e2,dir:1});
    if(e2.b===n&&e2.bwd&&!(e2===e&&dir===1))out.push({e:e2,dir:-1});}
  return out;}
function tangent(e,s,dir){const p=roadPointAt(e.r,s);return[p.tx*dir,p.tz*dir];}
function planNext(v){
  const n=v.dir>0?v.e.b:v.e.a,opts=exitsFrom(n,v.e,v.dir);
  if(!opts.length){v.next=v.e.bwd&&v.dir>0||v.e.fwd&&v.dir<0?{e:v.e,dir:-v.dir}:null;return;}
  const[hx,hz]=tangent(v.e,v.dir>0?v.e.s1-.5:v.e.s0+.5,v.dir);let tot=0;
  for(const o of opts){const[ox,oz]=tangent(o.e,o.dir>0?o.e.s0+.5:o.e.s1-.5,o.dir),dot=hx*ox+hz*oz;
    const rp=RC[v.e.r.cls].pri,big=rp>=nodePri(n,v.e.r);o.on_=dot>.92&&o.e.r.cls===v.e.r.cls&&o.e.r.cls!=='street'||big&&rp>RC[o.e.r.cls].pri&&ox*hz-oz*hx>.2;o.gap=big?2.5:7;let w=.3+Math.max(0,dot)*1.5;if(o.e.r===v.e.r)w*=2.5;
    if(v.e.r.cls==='motorway'&&o.e.r.cls==='motorway')w*=6;
    if(v.e.r.cls==='roundabout'&&o.e.r.cls==='roundabout')w*=1.2;
    if(dot<-.6)w*=.1;
    if(v.truck&&(o.e.r.cls==='street'||o.e.r.cls==='lane'))w*=.15;
    if(v.rural&&o.e.r.cls==='motorway')w*=.02;
    w*=.2+(SPAWN_W[o.e.r.cls]||.1);if(o.e.r.home&&o.e.r.nv)w*=.01;o.w=w;tot+=w;}
  let r=rnd()*tot;for(const o of opts){r-=o.w;if(r<=0){v.next=o;return;}}v.next=opts[opts.length-1];
}
function laneXYZ(v){const p=roadPointAt(v.e.r,v.s),L=v.lane*v.dir;return{x:p.x+p.tz*L,y:p.y,z:p.z-p.tx*L,tx:p.tx*v.dir,tz:p.tz*v.dir,lim:p.lim};}
function spawnOne(v,minD,px,pz){
  for(let t=0;t<30;t++){if(!nearEdges.length)return false;const ne=nearEdges[Math.floor(rnd()*nearEdges.length)],e=ne.e;
    if(rnd()>SPAWN_W[e.r.cls]||e.r.home&&e.r.nv)continue;if(v.rural&&!(e.r.cls==='lane'||e.r.cls==='b'))continue;
    const s=lerp(ne.sa,ne.sb,rnd()),m=roadPointAt(e.r,s),d=Math.hypot(m.x-px,m.z-pz);if(d<minD||d>T_NEAR)continue;
    if(mateNear(m.x,m.z,minD))continue;   /* nothing pops up in front of your mate either */
    let dir=e.fwd&&e.bwd?(rnd()<.5?1:-1):e.fwd?1:-1;
    let clash=false;for(const o of traffic)if(o.on&&Math.hypot(o.mesh.position.x-m.x,o.mesh.position.z-m.z)<30){clash=true;break;}if(clash)continue;
    v.e=e;v.s=s;v.dir=dir;v.laneIx=Math.floor(rnd()*2);v.lane=v.lt=laneFor(v,e);v.on=true;v.wait=0;v.claim=null;v.nv=plateHome(m.x,m.z);
    v.cruise=v.rural?rr(10,13):v.truck?rr(22,25):rr(.88,1.06);
    const q=laneXYZ(v);v.speed=Math.min(v.cruise>2?v.cruise:q.lim/3.6*v.cruise,q.lim/3.6)*.8;
    v.mesh.position.set(q.x,q.y,q.z);v.yaw=Math.atan2(-q.tx,-q.tz);v.mesh.rotation.set(0,v.yaw,0);v.mesh.visible=true;planNext(v);return true;}
  return false;
}
function despawn(v){v.on=false;v.mesh.visible=false;v.mesh.position.set(0,-500,0);v.speed=0;if(v.claim&&v.claim.claim===v)v.claim.claim=null;v.claim=null;}
/* does a node have side roads (so somebody has to give way)? */
function nodeBusy(n){let c=0;for(const e of n.out)if(drivable(e))c+=(e.a===n)+(e.b===n);return c>2;}
function nodePri(n,except){let p=0;for(const e of n.out)if(e.r!==except&&drivable(e))p=Math.max(p,RC[e.r.cls].pri);return p;}

/* the ground a vehicle is about to cover, round bends and through junctions: points every 3 m from its middle */
const _pa=[];for(let i=0;i<13;i++)_pa.push([0,0,0]);
function pathAhead(v){let e=v.e,dir=v.dir,s=v.s,lane=v.lane,n=0,hop=false;
  for(let d=0;d<=36;d+=3){const left=dir>0?e.s1-s:s-e.s0;
    if(d){if(left>=3)s+=3*dir;else{if(hop||!v.next)break;hop=true;e=v.next.e;dir=v.next.dir;s=dir>0?e.s0+(3-left):e.s1-(3-left);s=clamp(s,e.s0,e.s1);lane=laneFor(v,e);}}
    const p=roadPointAt(e.r,s),q=_pa[n++];q[0]=p.x+p.tz*lane*dir;q[1]=p.z-p.tx*lane*dir;q[2]=d;}
  return n;}
/* how far along that path before touching a body: its middle, which way it points, half its length, half its width */
function meets(v,n,x,z,fx,fz,hl,hw){const need=v.halfWid+hw+.25,k=Math.max(1,Math.round(hl/1.4)),R=need*need;
  for(let i=0;i<n;i++){const q=_pa[i];if(q[2]<v.halfLen-1)continue;for(let j=-k;j<=k;j++){const t=j/k*Math.max(0,hl-hw),dx=x+fx*t-q[0],dz=z+fz*t-q[1];if(dx*dx+dz*dz<R)return q[2]-v.halfLen-hw;}}
  return null;}

let trafficFill=true,lastPX=0,lastPZ=0;
function updateTraffic(dt,live){
  if(!dt)return;dt=Math.min(dt,.05);
  const px=bodyX(),pz=bodyZ(),now=performance.now()/1000;
  if(Math.hypot(px-lastPX,pz-lastPZ)>500){trafficFill=true;nearAt=-9;}lastPX=px;lastPZ=pz;   /* respawned or moved far: fill around you again */
  if(now-nearAt>1){nearAt=now;refreshNear(px,pz);}
  /* with a riding mate who keeps the traffic, their cars are the ones on the road */
  const net=followTraffic(),users=roadUsers();
  /* keep the pool topped up and nearby */
  let spawned=0;const cap=landOf(px,pz)==='altanuur'?Math.min(5,Math.ceil(nearEdges.length*.8)):landOf(px,pz)==='norvale'?clamp(nearEdges.length,12,TRAFFIC_N):TRAFFIC_N;      /* one mountain road doesn't get a whole city's cars */
  if(!net)for(const v of traffic){
    if(v.on&&Math.hypot(v.mesh.position.x-px,v.mesh.position.z-pz)>T_FAR)despawn(v);v.net=null;
    if(!v.on&&v.n<cap&&spawned<(trafficFill?TRAFFIC_N:2)){if(spawnOne(v,trafficFill?40:280,px,pz))spawned++;}}
  if(!net&&trafficFill&&nearEdges.length)trafficFill=false;
  const pfx=-Math.sin(P.foot?FT.yaw:P.yaw),pfz=-Math.cos(P.foot?FT.yaw:P.yaw),py=P.foot?(FT.y??P.pos.y):P.pos.y;
  for(const v of traffic){if(!v.on)continue;const mp=v.mesh.position;
    if(v.net){netCar(v,dt);v.pb=false;}else{
    const q=laneXYZ(v),fx=q.tx,fz=q.tz,lx=fz,lz=-fx;   /* l: to the left */
    let target=v.cruise>2?Math.min(v.cruise,q.lim/3.6):q.lim/3.6*v.cruise;
    if(v.truck)target=Math.min(target,24);
    /* bends: look 25 m ahead */
    {const s2=clamp(v.s+v.dir*25,0,v.e.r.len),p2=roadPointAt(v.e.r,s2),dot=clamp(p2.tx*fx*v.dir+p2.tz*fz*v.dir,-1,1),a=Math.acos(dot);
      if(a>.06)target=Math.min(target,Math.sqrt(3.6*25/a));v.bend=a>.06;}
    /* in a bend, on a roundabout or coming up to a junction, straight ahead isn't where we're going: follow the real path */
    const endIn=v.dir>0?v.e.s1-v.s:v.s-v.e.s0,curvy=!window.OLDT&&(v.bend||v.e.r.cls==='roundabout'||v.e.r.cls!=='motorway'&&endIn<34);v.blk=null;
    if(curvy){const n=pathAhead(v);
      for(const o of traffic){if(!o.on||o===v)continue;const ox=o.mesh.position.x,oz=o.mesh.position.z;if(Math.abs(ox-mp.x)>50||Math.abs(oz-mp.z)>50||Math.abs(o.mesh.position.y-mp.y)>3)continue;
        const ofx=-Math.sin(o.yaw),ofz=-Math.cos(o.yaw),gap=meets(v,n,ox,oz,ofx,ofz,o.halfLen,o.halfWid);if(gap===null)continue;
        if(gap<4&&o.speed<.6){v.blk=o;if(o.blk===v&&v.n<o.n||v.stuck>9&&o.stuck>3){target=Math.min(target,2);continue;}}   /* nose to nose: one of them goes */
        const ok=Math.max(0,o.speed*(ofx*fx+ofz*fz));target=Math.min(target,gap<1.6?0:ok+(gap-3.5)*.5);}
      for(const u of users){if(Math.abs(u.x-mp.x)>50||Math.abs(u.z-mp.z)>50||Math.abs(u.y-mp.y)>3)continue;const gap=meets(v,n,u.x,u.z,u.fx,u.fz,u.hl||(u.v?1:.4),u.hw||.4);if(gap!==null)target=Math.min(target,gap<2.2?0:Math.max(0,u.v*(u.fx*fx+u.fz*fz))+(gap-5)*.45);}}
    /* the car (or bike, or person) in front */
    if(!curvy)for(const o of traffic){if(!o.on||o===v)continue;const rx=o.mesh.position.x-mp.x,rz=o.mesh.position.z-mp.z,al=rx*fx+rz*fz;
      if(al<=0||al>45)continue;const lt=rx*lx+rz*lz;if(Math.abs(lt)>1.9+o.halfWid*.3||Math.abs(o.mesh.position.y-mp.y)>3)continue;
      const gap=al-o.halfLen-v.halfLen;const ok=Math.max(0,o.speed*Math.max(0,Math.cos(o.yaw-v.yaw)));
      target=Math.min(target,gap<2.5?0:ok+(gap-8)*.45);}
    /* something parked at the side: move over and go round it, if there's room */
    v.dg=undefined;const lightsAhead=(v.dir>0?v.e.b:v.e.a).sig&&(v.dir>0?v.e.s1-v.s:v.s-v.e.s0)<75;   /* that's a queue, not somebody parked */
    if(!lightsAhead&&v.e.r.cls!=='roundabout'&&v.e.r.cls!=='slip')for(const u of users){if(u.v>.4||Math.abs(u.y-mp.y)>3)continue;const rx=u.x-mp.x,rz=u.z-mp.z,al=rx*fx+rz*fz;if(al<-v.halfLen-(u.hl||1)-1||al>42)continue;
      const U=v.lane+rx*lx+rz*lz,need=v.halfWid+(u.hw||.4)+.4;if(Math.abs(U-v.lt)<need&&v.lt-(U-need)<2.9&&U-need>(v.e.bwd?-.2:1.2))v.dg=Math.min(v.dg??99,U-need);}
    v.pb=false;for(const u of users){const rx=u.x-mp.x,rz=u.z-mp.z,al=rx*fx+rz*fz,lt=rx*lx+rz*lz;
      if(al>0&&al<40&&Math.abs(lt)<(u.v>.4?2.2:v.halfWid+(u.hw||.4)+.25)&&Math.abs(u.y-mp.y)<3){const gap=al-v.halfLen-(u.hl||1),pv=Math.max(0,u.v*(u.fx*fx+u.fz*fz));
        target=Math.min(target,gap<2.5?0:pv+(gap-8)*.45);if(u.me&&gap<30&&v.cruise*(v.cruise>2?1:25)-pv>5)v.pb=true;}
      /* somebody beside or just ahead is indicating into this lane: ease off and leave them a gap */
      else if(u.ind&&al>-4&&al<34&&lt*u.ind>1.4&&lt*u.ind<6.5&&Math.abs(u.y-mp.y)<3&&u.fx*fx+u.fz*fz>.75){const pv=Math.max(3,u.v);target=Math.min(target,Math.max(pv*.55,pv+(al-13)*.4));}}
    /* junctions: give way unless we're on the bigger road going straight on */
    const toEnd=v.dir>0?v.e.s1-v.s:v.s-v.e.s0,node=v.dir>0?v.e.b:v.e.a;
    if(node.sig){const a=armOf(node.sig,v.e,v.dir);if(a&&toEnd<60){const h=sigPhase(node.sig,a.grp),gap=toEnd-a.stop-v.halfLen-.6;if(h!==2&&gap>-1.5&&!(h===3&&gap<v.speed*1.1))target=Math.min(target,gap<.6?0:Math.sqrt(7*gap));}}
    else if(toEnd<26&&!node.mw&&nodeBusy(node)){
      const through=v.next&&(v.next.e.r===v.e.r||v.next.on_),major=through&&RC[v.e.r.cls].pri>=nodePri(node,v.e.r);
      const onRound=v.e.r.cls==='roundabout';
      if(major||onRound&&v.next&&v.next.e.r.cls==='roundabout'){node.busy=now;}
      else if(v.claim!==node){
        const free=(!node.claim||node.claim===v||now-node.claimT>6)&&now-(node.busy||-9)>1.6;
        if(free||v.wait>(v.next?v.next.gap||7:7)){if(v.claim&&v.claim.claim===v)v.claim.claim=null;node.claim=v;node.claimT=now;v.claim=node;v.wait=0;}
        else{target=Math.min(target,Math.max(0,(toEnd-v.halfLen-3)*.6));if(v.speed<1)v.wait+=dt;}}
      else node.busy=now;}
    if(v.claim&&v.claim!==node){const c=v.claim;if(Math.hypot(c.x-mp.x,c.z-mp.z)>v.halfLen+8){if(c.claim===v)c.claim=null;v.claim=null;}}
    target=Math.max(0,target);
    v.speed+=clamp(target-v.speed,-12*dt,3*dt);
    if(v.speed<.5)v.stuck=(v.stuck||0)+dt;else v.stuck=0;
    if(v.stuck>25&&Math.hypot(mp.x-px,mp.z-pz)>150){despawn(v);continue;}
    /* move along, onto the next road at the end */
    let step=v.speed*dt,guard=0;
    while(step>0&&guard++<4){const left=v.dir>0?v.e.s1-v.s:v.s-v.e.s0;
      if(step<left){v.s+=step*v.dir;step=0;break;}
      step-=Math.max(0,left);if(!v.next){despawn(v);break;}
      const was=v.e.r.cls,o=tangent(v.e,v.s,v.dir);v.e=v.next.e;v.dir=v.next.dir;v.s=v.dir>0?v.e.s0:v.e.s1;v.lane=v.lt=laneFor(v,v.e);
      /* running on along a wide road, or on and off one: start from where the car is and drift across to its new lane */
      if((LANES[was]||[]).length>1||(LANES[v.e.r.cls]||[]).length>1){const p=roadPointAt(v.e.r,v.s),tx=p.tx*v.dir,tz=p.tz*v.dir;if(o[0]*tx+o[1]*tz>.9)v.lane=clamp((mp.x-p.x)*tz-(mp.z-p.z)*tx,0,v.e.r.wide||v.e.r.half);}
      planNext(v);}
    if(!v.on)continue;
    /* the lanes close up before a dual carriageway ends */
    if(v.e.r.cls==='dual'&&v.next&&v.next.e.r.cls!=='dual'&&(v.dir>0?v.e.s1-v.s:v.s-v.e.s0)<190)v.lt=LANES.dual[0];
    /* sideways only as fast as the wheels allow, and never into somebody alongside */
    {const L=v.dg??v.lt,m=Math.min(2.4,v.speed*.45)*dt;let k=clamp(L-v.lane,-m,m);
      if(k)for(const u of users){const rx=u.x-mp.x,rz=u.z-mp.z,al=rx*fx+rz*fz,lt=rx*lx+rz*lz;if(Math.abs(al)<v.halfLen+(u.hl||1)+.8&&Math.abs(u.y-mp.y)<3&&lt*k>0&&Math.abs(lt)<v.halfWid+(u.hw||.4)+.7){k=0;break;}}
      v.lane+=k;}
    const t=laneXYZ(v),k=1-Math.exp(-dt*7);
    mp.x+=(t.x-mp.x)*k;mp.z+=(t.z-mp.z)*k;mp.y+=(t.y-mp.y)*Math.min(1,k*1.5);
    const yaw=Math.atan2(-t.tx,-t.tz);let dy=yaw-v.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));v.yaw+=dy*Math.min(1,dt*6);v.mesh.rotation.y=v.yaw;
    /* nose and tail both on the road */
    {const h=Math.max(1.5,v.halfLen*.72),a=clamp(v.s+v.dir*h,0,v.e.r.len),b=clamp(v.s-v.dir*h,0,v.e.r.len),l=Math.abs(a-b);if(l>1)v.mesh.rotation.x=lerp(v.mesh.rotation.x,Math.atan2(roadPointAt(v.e.r,a).y-roadPointAt(v.e.r,b).y,l),Math.min(1,dt*5));}
    }
    /* sounds and horns */
    if(live){const d=Math.hypot(px-mp.x,pz-mp.z);
      if(d<(v.truck?9:7)&&!v.near){v.near=true;if(v.truck)sfxAt('truck-pass',.9,mp.x,mp.y+1.5,mp.z,1.2);else if(Math.abs(v.speed-P.v)>6)sfxAt('car-pass',.8,mp.x,mp.y+1,mp.z,.6);}
      else if(d>20)v.near=false;
      v.heldT=v.pb?(v.heldT||0)+dt:0;
      if(v.heldT>(v.truck?2.2:1.6)&&!v.honked){v.honked=true;v.honkT=v.truck?8:6;sfxAt(v.truck&&SFX['truck-horn']?'truck-horn':'car-horn',v.truck?1.1:.8,mp.x,mp.y+1,mp.z,1.3);}
      if(v.honked){v.honkT-=dt;if(v.honkT<=0)v.honked=false;}
      /* hitting you */
      if(P.crashT<=0&&!P.inside&&Math.abs(py-mp.y)<2.5){const fx2=-Math.sin(v.yaw),fz2=-Math.cos(v.yaw),rx=px-mp.x,rz=pz-mp.z,al=rx*fx2+rz*fz2,lt=rx*(-fz2)+rz*fx2;
        if(Math.abs(al)<v.halfLen+.9&&Math.abs(lt)<v.halfWid+.45){P.crashT=1.5;const push=Math.sign(lt)||1;
          if(P.foot){if(v.speed>FNHIT)faint('hit');FT.x+=(-fz2)*push*2.2;FT.z+=fx2*push*2.2;P.shake=1;sfx('crash',.6);}
          else if(!crashMine(v)){P.pos.x+=(-fz2)*push*.7;P.pos.z+=fx2*push*.7;P.shake=.5;sfx('crash',.35);toast('The driver holds a hand up','Their fault. No harm done');}
          else{polCrash();P.v=Math.min(P.v*.25,8);P.pos.x+=(-fz2)*push*1.6;P.pos.z+=fx2*push*1.6;P.shake=1;let dmg=0;if(bikeLoaded()){dmg=P.job.tier.fragile?30:15;P.job.cond=Math.max(0,P.job.cond-dmg);}
            sfx('crash',.9);$('flash').style.opacity=.45;setTimeout(()=>$('flash').style.opacity=0,120);}
          v.speed=0;}}}
  }
}
