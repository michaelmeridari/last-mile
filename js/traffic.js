/* ---------- traffic ---------- */
const carCols=[0xd84a4a,0x3f7fd8,0xe8e8f0,0x2a2a33,0xf5c542,0x4ab88a,0x9a6ad8,0x8a8f9a];
const headM=new THREE.MeshBasicMaterial({color:0xfff6dc}),tailM=new THREE.MeshBasicMaterial({color:0xff3030});
const glass=new THREE.MeshLambertMaterial({color:0x1a2033});
function makeCar(){
  const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:pick(carCols)});
  const b=new THREE.Mesh(new THREE.BoxGeometry(1.9,.8,4.4),m);b.position.y=.65;g.add(b);
  const c=new THREE.Mesh(new THREE.BoxGeometry(1.6,.6,2.2),glass);c.position.set(0,1.3,.25);g.add(c);
  for(const s of[-.65,.65]){const h=new THREE.Mesh(new THREE.BoxGeometry(.45,.2,.08),headM);h.position.set(s,.75,-2.22);g.add(h);
    const t=new THREE.Mesh(new THREE.BoxGeometry(.45,.2,.08),tailM);t.position.set(s,.8,2.22);g.add(t);}
  return g;
}
function makeTruck(){
  const g=new THREE.Group();
  const cab=new THREE.Mesh(new THREE.BoxGeometry(2.5,2.8,2.6),new THREE.MeshLambertMaterial({color:pick(carCols)}));cab.position.set(0,1.9,-5.6);g.add(cab);
  const tr=new THREE.Mesh(new THREE.BoxGeometry(2.6,3.4,10.6),new THREE.MeshLambertMaterial({color:pick([0xd8d8e0,0x9aa0b0,0xc8504a,0x4a6ad8])}));tr.position.set(0,2.4,1.1);g.add(tr);
  for(const s of[-.9,.9]){const h=new THREE.Mesh(new THREE.BoxGeometry(.4,.25,.08),headM);h.position.set(s,.9,-6.92);g.add(h);
    const t=new THREE.Mesh(new THREE.BoxGeometry(.35,.25,.08),tailM);t.position.set(s,.8,6.42);g.add(t);}
  return g;
}
/* ---------- traffic on the Aldmoor road network ----------
   A pool of vehicles lives within ~1.4 km of you. Each one drives along the road graph
   (graph.js), keeping left, picking a turn at every junction, slowing for bends and the car
   in front, and giving way at junctions: whoever is on the bigger road goes first, otherwise
   first come first served. Cars that drift too far away are moved somewhere near you. */
const TRAFFIC_N=90,T_NEAR=1300,T_FAR=1750;
const LANES={motorway:[4.2,8.2],ring:[2.7],a:[2.8],b:[2.3],lane:[1.7],street:[2.3],bridge:[2.8],pad:[0],slip:[0],roundabout:[0]};
const SPAWN_W={motorway:1,ring:.7,a:.75,b:.45,lane:.22,street:.3,bridge:.15,slip:.12,roundabout:.08,pad:0};
const traffic=[];
for(let k=0;k<TRAFFIC_N;k++){
  const truck=k%6===0,rural=!truck&&k%9===1;
  const v={mesh:truck?makeTruck():makeCar(),truck,rural,on:false,e:null,dir:1,s:0,lane:0,speed:0,cruise:0,
    halfLen:truck?6.9:2.25,halfWid:truck?1.3:.95,next:null,wait:0,near:false,yaw:0};
  v.mesh.visible=false;v.mesh.position.set(0,-500,0);scene.add(v.mesh);traffic.push(v);
}
/* edges by 500 m cell, for finding roads near you */
const EGRID=new Map(),EG_S=500;
for(const e of GEDGES){if(!(e.r.cls in SPAWN_W))continue;const m=roadPointAt(e.r,(e.s0+e.s1)/2),k=Math.floor(m.x/EG_S)+','+Math.floor(m.z/EG_S);
  let l=EGRID.get(k);if(!l)EGRID.set(k,l=[]);l.push(e);}
let nearEdges=[],nearAt=-9;
function refreshNear(x,z){nearEdges=[];const gx=Math.floor(x/EG_S),gz=Math.floor(z/EG_S),n=Math.ceil(T_NEAR/EG_S);
  for(let a=gx-n;a<=gx+n;a++)for(let b=gz-n;b<=gz+n;b++){const l=EGRID.get(a+','+b);if(l)for(const e of l)nearEdges.push(e);}}
const drivable=e=>e.r.cls in SPAWN_W;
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
    let w=.3+Math.max(0,dot)*1.5;if(o.e.r===v.e.r)w*=2.5;
    if(v.e.r.cls==='motorway'&&o.e.r.cls==='motorway')w*=6;
    if(v.e.r.cls==='roundabout'&&o.e.r.cls==='roundabout')w*=1.2;
    if(dot<-.6)w*=.1;
    if(v.truck&&(o.e.r.cls==='street'||o.e.r.cls==='lane'))w*=.15;
    if(v.rural&&o.e.r.cls==='motorway')w*=.02;
    w*=.2+(SPAWN_W[o.e.r.cls]||.1);o.w=w;tot+=w;}
  let r=rnd()*tot;for(const o of opts){r-=o.w;if(r<=0){v.next=o;return;}}v.next=opts[opts.length-1];
}
function laneXYZ(v){const p=roadPointAt(v.e.r,v.s),L=v.lane*v.dir;return{x:p.x+p.tz*L,y:p.y,z:p.z-p.tx*L,tx:p.tx*v.dir,tz:p.tz*v.dir,lim:p.lim};}
function spawnOne(v,minD,px,pz){
  for(let t=0;t<30;t++){if(!nearEdges.length)return false;const e=nearEdges[Math.floor(rnd()*nearEdges.length)];
    if(rnd()>SPAWN_W[e.r.cls])continue;if(v.rural&&!(e.r.cls==='lane'||e.r.cls==='b'))continue;
    const s=lerp(e.s0,e.s1,rnd()),m=roadPointAt(e.r,s),d=Math.hypot(m.x-px,m.z-pz);if(d<minD||d>T_NEAR)continue;
    let dir=e.fwd&&e.bwd?(rnd()<.5?1:-1):e.fwd?1:-1;
    let clash=false;for(const o of traffic)if(o.on&&Math.hypot(o.mesh.position.x-m.x,o.mesh.position.z-m.z)<30){clash=true;break;}if(clash)continue;
    v.e=e;v.s=s;v.dir=dir;v.laneIx=Math.floor(rnd()*2);v.lane=laneFor(v,e);v.on=true;v.wait=0;v.claim=null;
    v.cruise=v.rural?rr(10,13):v.truck?rr(22,25):rr(.88,1.06);
    const q=laneXYZ(v);v.speed=Math.min(v.cruise>2?v.cruise:q.lim/3.6*v.cruise,q.lim/3.6)*.8;
    v.mesh.position.set(q.x,q.y,q.z);v.yaw=Math.atan2(-q.tx,-q.tz);v.mesh.rotation.set(0,v.yaw,0);v.mesh.visible=true;planNext(v);return true;}
  return false;
}
function despawn(v){v.on=false;v.mesh.visible=false;v.mesh.position.set(0,-500,0);v.speed=0;if(v.claim&&v.claim.claim===v)v.claim.claim=null;v.claim=null;}
/* does a node have side roads (so somebody has to give way)? */
function nodeBusy(n){let c=0;for(const e of n.out)if(drivable(e))c+=(e.a===n)+(e.b===n);return c>2;}
function nodePri(n,except){let p=0;for(const e of n.out)if(e.r!==except&&drivable(e))p=Math.max(p,RC[e.r.cls].pri);return p;}

let trafficFill=true,lastPX=0,lastPZ=0;
function updateTraffic(dt,live){
  if(!dt)return;dt=Math.min(dt,.05);
  const px=bodyX(),pz=bodyZ(),now=performance.now()/1000;
  if(Math.hypot(px-lastPX,pz-lastPZ)>500){trafficFill=true;nearAt=-9;}lastPX=px;lastPZ=pz;   /* respawned or moved far: fill around you again */
  if(now-nearAt>1){nearAt=now;refreshNear(px,pz);}
  /* keep the pool topped up and nearby */
  let spawned=0;
  for(const v of traffic){
    if(v.on&&Math.hypot(v.mesh.position.x-px,v.mesh.position.z-pz)>T_FAR)despawn(v);
    if(!v.on&&spawned<(trafficFill?TRAFFIC_N:2)){if(spawnOne(v,trafficFill?40:280,px,pz))spawned++;}}
  if(trafficFill&&nearEdges.length)trafficFill=false;
  const pfx=-Math.sin(P.foot?FT.yaw:P.yaw),pfz=-Math.cos(P.foot?FT.yaw:P.yaw),py=P.foot?(FT.y??P.pos.y):P.pos.y;
  for(const v of traffic){if(!v.on)continue;
    const q=laneXYZ(v),fx=q.tx,fz=q.tz,lx=fz,lz=-fx;   /* l: to the right */
    let target=v.cruise>2?Math.min(v.cruise,q.lim/3.6):q.lim/3.6*v.cruise;
    if(v.truck)target=Math.min(target,24);
    /* bends: look 25 m ahead */
    {const s2=clamp(v.s+v.dir*25,0,v.e.r.len),p2=roadPointAt(v.e.r,s2),dot=clamp(p2.tx*fx*v.dir+p2.tz*fz*v.dir,-1,1),a=Math.acos(dot);
      if(a>.06)target=Math.min(target,Math.sqrt(3.6*25/a));}
    /* the car (or bike, or person) in front */
    const mp=v.mesh.position;
    for(const o of traffic){if(!o.on||o===v)continue;const rx=o.mesh.position.x-mp.x,rz=o.mesh.position.z-mp.z,al=rx*fx+rz*fz;
      if(al<=0||al>45)continue;const lt=rx*lx+rz*lz;if(Math.abs(lt)>1.9+o.halfWid*.3||Math.abs(o.mesh.position.y-mp.y)>3)continue;
      const gap=al-o.halfLen-v.halfLen;const ok=Math.max(0,o.speed*Math.max(0,Math.cos(o.yaw-v.yaw)));
      target=Math.min(target,gap<2.5?0:ok+(gap-8)*.45);}
    {const rx=px-mp.x,rz=pz-mp.z,al=rx*fx+rz*fz,lt=rx*lx+rz*lz;v.pb=false;
      if(al>0&&al<40&&Math.abs(lt)<2.2&&Math.abs(py-mp.y)<3){const gap=al-v.halfLen-1,pv=P.foot?0:Math.max(0,P.v*(pfx*fx+pfz*fz));
        target=Math.min(target,gap<2.5?0:pv+(gap-8)*.45);if(gap<30&&v.cruise*(v.cruise>2?1:25)-pv>5)v.pb=true;}}
    /* junctions: give way unless we're on the bigger road going straight on */
    const toEnd=v.dir>0?v.e.s1-v.s:v.s-v.e.s0,node=v.dir>0?v.e.b:v.e.a;
    if(toEnd<26&&!node.mw&&nodeBusy(node)){
      const through=v.next&&v.next.e.r===v.e.r,major=through&&RC[v.e.r.cls].pri>=nodePri(node,v.e.r);
      const onRound=v.e.r.cls==='roundabout';
      if(major||onRound&&v.next&&v.next.e.r.cls==='roundabout'){node.busy=now;}
      else if(v.claim!==node){
        const free=(!node.claim||node.claim===v||now-node.claimT>6)&&now-(node.busy||-9)>1.6;
        if(free||v.wait>7){if(v.claim&&v.claim.claim===v)v.claim.claim=null;node.claim=v;node.claimT=now;v.claim=node;v.wait=0;}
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
      v.e=v.next.e;v.dir=v.next.dir;v.s=v.dir>0?v.e.s0:v.e.s1;v.lane=laneFor(v,v.e);planNext(v);}
    if(!v.on)continue;
    const t=laneXYZ(v),k=1-Math.exp(-dt*7);
    mp.x+=(t.x-mp.x)*k;mp.z+=(t.z-mp.z)*k;mp.y+=(t.y-mp.y)*Math.min(1,k*1.5);
    const yaw=Math.atan2(-t.tx,-t.tz);let dy=yaw-v.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));v.yaw+=dy*Math.min(1,dt*6);v.mesh.rotation.y=v.yaw;
    {const p2=roadPointAt(v.e.r,clamp(v.s+v.dir*3,0,v.e.r.len));v.mesh.rotation.x=lerp(v.mesh.rotation.x,Math.atan2(p2.y-t.y,3)*(1),Math.min(1,dt*5));}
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
          if(P.foot){FT.x+=(-fz2)*push*2.2;FT.z+=fx2*push*2.2;P.shake=1;sfx('crash',.6);toast('Ouch!','Mind the traffic on foot');}
          else{P.v=Math.min(P.v*.25,8);P.pos.x+=(-fz2)*push*1.6;P.pos.z+=fx2*push*1.6;P.shake=1;let dmg=0;if(P.job){dmg=P.job.tier.fragile?30:15;P.job.cond=Math.max(0,P.job.cond-dmg);}
            sfx('crash',.9);$('flash').style.opacity=.45;setTimeout(()=>$('flash').style.opacity=0,120);toast('Crash!',P.job?'Cargo condition −'+dmg+'%':'Shake it off');}
          v.speed=0;}}}
  }
}
