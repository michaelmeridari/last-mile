/* ---------- Aldmoor: towns, depots, services, shops, nature ----------
   Everything here is placed from MAPDATA and the road network (net.js):
   depots and services for jobs (LOCS), walk-in cafés and games shops, rows of buildings
   along every street in a place, street lamps, town signs, parks, and trees and rocks
   streamed with the terrain tiles. */

/* deterministic random numbers, so a tile looks the same every time it streams back in */
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/* is this point on (or close to) any road? */
function nearRoad(x,z,m){const r=roadAt(x,z);return!!(r&&r.d<r.r.half+m);}
const placeOf=(x,z)=>{let b=null,bd=1e9;for(const p of PLACES){const d=Math.hypot(x-p.x,z-p.z)/p.R;if(d<bd){bd=d;b=p;}}return b;};
const ORDINARY=new Set(['a','b','lane','street','ring','pedestrian','promenade']);

/* walk-in shell size (buildings.js loads later, so its SHW/SHD aren't ready yet) */
const SHW=18,SHD=14;
/* nearest ordinary road sample to a point */
function nearestRoadPt(x,z,maxD,classes){let best=null,bd=maxD||600;
  for(const r of ROADS){if(!(classes||ORDINARY).has(r.cls))continue;
    for(let i=0;i<r.n;i++){const p=r.pts[i],d=Math.abs(p.x-x)+Math.abs(p.z-z);if(d<bd*1.42){const e=Math.hypot(p.x-x,p.z-z);if(e<bd){bd=e;best={r,i,p,d:e};}}}}
  return best;}

/* a walk-in building's footprint stays clear of every road */
function footprintClear(cx,cz,ox,oz,w,d,m){
  const rx=oz,rz=-ox;
  for(const a of[-.5,0,.5])for(const b of[-.5,0,.5]){const x=cx+rx*a*w+ox*b*d,z=cz+rz*a*w+oz*b*d;if(nearRoad(x,z,m))return false;}
  return true;}

/* place a walk-in shell beside a road sample: (side) picks which side, along slides it to a clear spot.
   Returns {x,z,ox,oz,y,front:{x,z}} or null */
function shellBeside(r,i,side,gap){
  for(const slide of[0,3,-3,6,-6,10,-10,15,-15]){
    const k=clamp(i+slide,0,r.n-1),p=r.pts[k],nx=-p.tz*side,nz=p.tx*side;
    /* not off a bridge, and the ground there must be near road level */
    if(r.pts.slice(Math.max(0,k-6),k+7).some(q=>q.br))continue;
    const off=r.half+(gap||5)+SHD/2,cx=p.x+nx*off,cz=p.z+nz*off;
    if(!footprintClear(cx,cz,-nx,-nz,SHW+2,SHD+2,1.5))continue;
    if(SHELL_REQ.some(s=>Math.hypot(s.x-cx,s.z-cz)<SHW+4))continue;
    const gh=groundH(cx,cz);if(gh<1.4||Math.abs(rawH(cx,cz)-p.y)>4||waterLevelAt(cx,cz)!==null)continue;
    return{x:cx,z:cz,ox:-nx,oz:-nz,y:p.y,p,front:{x:p.x+nx*(r.half+1.5),z:p.z+nz*(r.half+1.5)}};
  }
  return null;}

/* ---------- locations for jobs ---------- */
const LOCS=[];
const YARDS=[];          /* depot and services yards count as road for riding */
function nearPad(x,z,r){return YARDS.some(y=>Math.hypot(y.x-x,y.z-z)<y.r+(r||0)-20);}
function yawAlong(p){return Math.atan2(-p.tx,-p.tz);}
/* depots */
for(const poi of MAPDATA.pois.filter(p=>p.type==='depot')){
  const[x,z]=WP(poi.at);
  /* try road spots nearest the map's depot marker first, either side of the road */
  const cands=[];for(const r of ROADS){if(!ORDINARY.has(r.cls)||r.cls==='pedestrian')continue;for(let i=2;i<r.n-2;i+=2){const d=Math.hypot(r.pts[i].x-x,r.pts[i].z-z);if(d<1600)cands.push({r,i,d});}}
  cands.sort((a,b)=>a.d-b.d);let s=null;
  for(const c of cands.slice(0,400)){const p=c.r.pts[c.i],side=((x-p.x)*-p.tz+(z-p.z)*p.tx)>=0?1:-1;s=shellBeside(c.r,c.i,side,6)||shellBeside(c.r,c.i,-side,6);if(s)break;}
  if(!s)continue;
  const place=placeOf(x,z),name=poi.name.replace(/ Central Depot| Depot/,'');
  const yard={x:(s.x+s.front.x)/2,z:(s.z+s.front.z)/2,r:SHW*.8};
  addPad(s.x,s.z,SHW*.75,s.y);addPad(yard.x,yard.z,yard.r*.7,s.y);YARDS.push(yard);
  const loc={name,type:'town',x:s.front.x,z:s.front.z,y:s.y,yaw:yawAlong(s.p),tx:s.p.tx,tz:s.p.tz,p:{tx:s.p.tx,tz:s.p.tz},place:place&&place.name,depotName:poi.name};
  LOCS.push(loc);
  addShell(s.x,s.z,s.ox,s.oz,'depot',loc,name+' Depot',s.y);
  /* totem sign by the yard entrance */
  const t=signBoard(name.toUpperCase()+' DEPOT','#ffb347','#140e30',6,1.5,2.6,[-2.6,2.6]);
  const sx=s.front.x+s.p.tx*(SHW*.7),sz=s.front.z+s.p.tz*(SHW*.7);t.position.set(sx,surfaceH(sx,sz),sz);t.rotation.y=Math.atan2(s.p.tx,s.p.tz);scene.add(t);addCirc(sx-s.ox*0,sz,.3);
}
/* motorway services: canopy and pumps on the car park, café beside it */
const canopyRoof=new THREE.MeshLambertMaterial({color:0x2a7fa0}),pumpMat=new THREE.MeshLambertMaterial({color:0xd84a4a});
for(const sv of SERVICES){
  const y=sv.pad.pts[0].y,yaw=Math.atan2(-sv.dz,sv.dx),co=Math.cos(yaw),si=Math.sin(yaw);
  /* canopy a little towards the motorway side of the car park */
  const cx=sv.x-sv.nx*6,cz=sv.z-sv.nz*6,W_=(a,b)=>[cx+a*co+b*si,cz-a*si+b*co];
  const can=new THREE.Group();
  const roof=new THREE.Mesh(new THREE.BoxGeometry(20,1.2,13),canopyRoof);roof.position.y=6.6;can.add(roof);
  const lightp=new THREE.Mesh(new THREE.BoxGeometry(18,.1,11),new THREE.MeshBasicMaterial({color:0xfff1d6}));lightp.position.y=5.95;can.add(lightp);
  for(const a of[-8,8])for(const b of[-5,5]){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,6,.5),poleMat);p.position.set(a,3,b);can.add(p);}
  for(const a of[-4,4]){const pm=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.8,.8),pumpMat);pm.position.set(a,.9,0);can.add(pm);}
  can.position.set(cx,y+.04,cz);can.rotation.y=yaw;scene.add(can);
  addRoof(cx,cz,10,6.5,yaw);
  for(const a of[-8,8])for(const b of[-5,5]){const[x,z]=W_(a,b);addRect(x,z,.3,.3,yaw);}
  for(const a of[-4,4]){const[x,z]=W_(a,0);addRect(x,z,.65,.45,yaw);PUMPS.push({x,z,loc:null});}
  /* café on the far side of the car park, door facing the pumps */
  const fx=sv.x+sv.nx*(22+SHD/2+2),fz=sv.z+sv.nz*(22+SHD/2+2);
  addPad(fx,fz,SHW*.75,y);
  const loc={name:sv.name,type:'services',x:sv.x,z:sv.z,y,yaw:Math.atan2(-sv.dx,-sv.dz),tx:sv.dx,tz:sv.dz,p:{tx:sv.dx,tz:sv.dz}};
  LOCS.push(loc);YARDS.push({x:sv.x,z:sv.z,r:70});
  for(const pp of PUMPS)if(!pp.loc)pp.loc=loc;
  addShell(fx,fz,-sv.nx,-sv.nz,'cafe',loc,sv.name.replace(' Services','')+' Café',y);
  const t=signBoard(sv.name.toUpperCase(),'#5fe3ff','#140e30',7,1.75,3.2,[-3.2,3.2]);
  const tx_=sv.x+sv.dx*62-sv.nx*14,tz_=sv.z+sv.dz*62-sv.nz*14;t.position.set(tx_,y,tz_);t.rotation.y=Math.atan2(sv.nx,sv.nz)+Math.PI;scene.add(t);addCirc(tx_,tz_,.3);
}
const towns=LOCS.filter(l=>l.type==='town');
/* where the game starts: on the road outside the Aldbury depot, facing along it */
const START=(()=>{const l=LOCS.find(l=>/Aldbury/.test(l.depotName||''))||LOCS[0];
  return{x:l.x+l.tx*14,z:l.z+l.tz*14,yaw:l.yaw};})();

/* ---------- cafés and games shops in town ---------- */
function shopSpot(p,prefer){
  /* the best street spot near the pedestrian area (or the centre), trying the nearest first */
  const ped=MAPDATA.areas.filter(a=>a.type==='pedestrian').map(a=>{const P=polyW(a.poly);let x=0,z=0;for(const q of P){x+=q[0]/P.length;z+=q[1]/P.length;}return{x,z};}).find(c=>Math.hypot(c.x-p.x,c.z-p.z)<p.R);
  const c=ped||{x:p.x,z:p.z};const cands=[];
  for(const r of ROADS){if(!(r.cls==='street'||r.cls==='pedestrian'||(r.cls==='a'&&p.type!=='city')||r.cls==='b'))continue;
    for(let i=2;i<r.n-2;i+=3){const q=r.pts[i],d=Math.hypot(q.x-c.x,q.z-c.z);if(d<p.R*.6)cands.push({r,i,d:d+(r.cls===prefer?-40:0)});}}
  cands.sort((a,b)=>a.d-b.d);
  for(const cd of cands)for(const side of[1,-1]){const s=shellBeside(cd.r,cd.i,side,cd.r.cls==='pedestrian'?2:4);if(s)return s;}
  return null;}
for(const p of PLACES){
  if(p.type==='village')continue;
  const shoploc={name:p.name,type:'shop'};
  for(const[type,name]of[['cafe',p.name+' Café'],['games','Pixel Pit Games']]){
    const s=shopSpot(p,'pedestrian');if(!s)continue;
    addPad(s.x,s.z,SHW*.7,s.y);addShell(s.x,s.z,s.ox,s.oz,type,shoploc,name,s.y);}
}

/* ---------- rows of buildings along every street in a place ---------- */
const PADS_NEAR=(x,z,m)=>PADS.some(p=>!p.square&&Math.hypot(p.x-x,p.z-z)<p.r+m);
const INDUS=MAPDATA.areas.filter(a=>a.type==='industrial'||a.type==='retail').map(a=>({type:a.type,P:polyW(a.poly)}));
const PARKS=MAPDATA.areas.filter(a=>a.type==='park').map(a=>({name:a.name,P:polyW(a.poly)}));
const BGRID=new Map();             /* plots already used, 30 m grid */
function plotFree(x,z,rad){const a=Math.floor(x/30),b=Math.floor(z/30);for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++){const l=BGRID.get(i+','+j);if(l)for(const o of l)if(Math.hypot(o.x-x,o.z-z)<(o.r+rad)*.82)return false;}return true;}
function plotTake(x,z,rad){const k=Math.floor(x/30)+','+Math.floor(z/30);let l=BGRID.get(k);if(!l)BGRID.set(k,l=[]);l.push({x,z,r:rad});}
{
  const rand=mulberry(4242);const R=(a,b)=>a+(b-a)*rand();
  for(const r of ROADS){
    if(!ORDINARY.has(r.cls)||r.cls==='promenade')continue;
    let next=0;
    for(let i=0;i<r.n;i++){
      const p=r.pts[i];if(p.s<next)continue;
      if(p.br){next=p.s+20;continue;}             /* nothing beside a bridge or viaduct */
      const pl=placeOf(p.x,p.z),dc=Math.hypot(p.x-pl.x,p.z-pl.z);
      const ind=INDUS.find(a=>inPoly(p.x,p.z,a.P));
      let reach=pl.type==='city'?1.02:pl.type==='town'?.95:.85;
      if(dc>pl.R*reach&&!ind){next=p.s+20;continue;}
      /* what kind of building belongs here */
      let kind,w,d,h,step;const u=dc/pl.R;
      if(ind){kind=ind.type==='industrial'?'ind':'low';w=R(24,34);d=R(20,30);h=R(10,18);step=42;}
      else if(pl.type==='city'&&u<.45){kind='tall';w=R(22,30);d=R(22,30);h=R(40,90);step=34;}
      else if(pl.type==='city'&&u<.8){kind='low';w=R(16,22);d=R(14,20);h=R(12,26);step=24;}
      else if(pl.type!=='village'&&u<.55){kind='low';w=R(14,20);d=R(12,18);h=R(10,20);step=22;}
      else{kind='house';w=R(10,14);d=R(10,13);h=R(6,9);step=pl.type==='village'?34:24;
        if(pl.type==='village'&&rand()<.35){next=p.s+step;continue;}}
      if(r.cls==='a'&&pl.type==='village'&&u>.7){next=p.s+step;continue;}
      next=p.s+step;
      for(const side of[-1,1]){
        const nx=-p.tz*side,nz=p.tx*side,set=(r.cls==='pedestrian'?1:3)+r.half+d/2+R(1,3);
        const cx=p.x+nx*set,cz=p.z+nz*set,rad=Math.hypot(w,d)/2;
        if(!plotFree(cx,cz,rad))continue;
        /* clear of every road: corners, edge middles and the centre */
        let ok=true;
        for(const a of[-.5,0,.5])for(const b of[-.5,0,.5]){const x=cx-nz*a*w+nx*b*d,z=cz+nx*a*w+nz*b*d;if(nearRoad(x,z,1.5)){ok=false;break;}}
        if(!ok)continue;
        if(PADS_NEAR(cx,cz,rad+6)||SHELL_REQ.some(s=>Math.hypot(s.x-cx,s.z-cz)<SHW/2+rad+4))continue;
        if(PARKS.some(pk=>inPoly(cx,cz,pk.P)))continue;
        const gy=Math.min(groundH(cx,cz),groundH(cx+nx*d*.4,cz+nz*d*.4),groundH(cx-nx*d*.4,cz-nz*d*.4));
        if(gy<1.3||waterLevelAt(cx,cz)!==null)continue;
        /* the front faces the road */
        building(cx,cz,w,d,h,Math.atan2(-nx,-nz),false,gy-.2,kind);plotTake(cx,cz,rad);
      }
    }
  }
}
/* the industrial estates get yard clutter too: tanks and containers between the sheds */
const YARD_BITS=[];
for(const a of INDUS.filter(a=>a.type==='industrial')){
  const rand=mulberry(Math.floor(a.P[0][0]));let bx=1e9,bz=1e9,ex=-1e9,ez=-1e9;for(const p of a.P){bx=Math.min(bx,p[0]);bz=Math.min(bz,p[1]);ex=Math.max(ex,p[0]);ez=Math.max(ez,p[1]);}
  for(let k=0;k<160;k++){const x=bx+(ex-bx)*rand(),z=bz+(ez-bz)*rand();if(!inPoly(x,z,a.P)||nearRoad(x,z,4)||!plotFree(x,z,5))continue;
    const name=['detail-tank','detail-tank-large','shipping-container-a','shipping-container-b','shipping-container-a','chimney-large'][Math.floor(rand()*6)];
    YARD_BITS.push({name,x,z,y:groundH(x,z)-.1,rot:rand()*6.28});plotTake(x,z,5);addCirc(x,z,3);}
}

/* ---------- streamed per tile: buildings (models.js), trees and rocks, lamps, benches ---------- */
TILE_HOOKS.push(BUILDING_HOOK);
const FORESTS=TER.forest.map(f=>f.P);
const MOORS=TER.moor.map(m=>m.P);
/* street lamps and benches, bucketed by tile */
const LAMPS=new Map(),BENCHES=new Map(),PLANTERS=new Map();
const bucket=(M,x,z,v)=>{const k=tileKey(x,z);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(v);};
for(const r of ROADS){
  if(!(r.cls==='street'||r.cls==='a'||r.cls==='b'||r.cls==='ring'||r.cls==='pedestrian'))continue;
  let next=0;
  for(let i=0;i<r.n;i++){const p=r.pts[i];if(p.s<next||p.br)continue;const pl=placeOf(p.x,p.z);
    if(pl.type==='village'||Math.hypot(p.x-pl.x,p.z-pl.z)>pl.R*.95){next=p.s+30;continue;}
    next=p.s+(r.cls==='pedestrian'?24:32);
    const side=(Math.floor(p.s/32)%2)?1:-1,off=r.half+(r.cls==='pedestrian'?-.8:1.6),x=p.x-p.tz*side*off,z=p.z+p.tx*side*off;
    if(nearRoad(x,z,-.2)&&roadAt(x,z).r!==r)continue;
    const y=r.cls==='pedestrian'?p.y:p.y+.16;
    bucket(LAMPS,x,z,{x,z,y,rot:Math.atan2(-p.tz*side,p.tx*side)});addCirc(x,z,.25);
    if(r.cls==='pedestrian'&&(i%2)){const bx=p.x+p.tz*side*(r.half-1.2),bz=p.z-p.tx*side*(r.half-1.2);bucket(BENCHES,bx,bz,{x:bx,z:bz,y:p.y,rot:Math.atan2(p.tz*side,-p.tx*side)});}
    if(r.cls==='pedestrian'&&!(i%3)){const bx=p.x+p.tz*side*(r.half-.6),bz=p.z-p.tx*side*(r.half-.6);bucket(PLANTERS,bx,bz,{x:bx,z:bz,y:p.y,rot:0});addCirc(bx,bz,.6);}
  }
}
/* parks: benches round the edge (trees come with the nature hook) */
for(const pk of PARKS){let cx=0,cz=0;for(const p of pk.P){cx+=p[0]/pk.P.length;cz+=p[1]/pk.P.length;}
  for(let k=0;k<pk.P.length;k+=2){const p=pk.P[k],x=lerp(p[0],cx,.18),z=lerp(p[1],cz,.18);if(nearRoad(x,z,1))continue;bucket(BENCHES,x,z,{x,z,y:groundH(x,z),rot:Math.atan2(cx-x,cz-z)+Math.PI});}}
const lampPoleG=new THREE.CylinderGeometry(.12,.16,7,6);lampPoleG.translate(0,3.5,0);
const lampHeadG=new THREE.BoxGeometry(.4,.25,1.6);lampHeadG.translate(0,7,.6);
const benchSeatG=new THREE.BoxGeometry(1.8,.12,.5);benchSeatG.translate(0,.45,0);
const benchBackG=new THREE.BoxGeometry(1.8,.5,.08);benchBackG.translate(0,.75,-.22);
const benchMat=new THREE.MeshLambertMaterial({color:0x6a4a30});
const _o=new THREE.Object3D();
function instList(geo,mat,list,parent,sc){if(!list||!list.length)return;const im=new THREE.InstancedMesh(geo,mat,list.length);im.frustumCulled=false;
  list.forEach((it,i)=>{_o.position.set(it.x,it.y,it.z);_o.rotation.set(0,it.rot,0);_o.scale.setScalar(sc||1);_o.updateMatrix();im.setMatrixAt(i,_o.matrix);});parent.add(im);}
TILE_HOOKS.push({build(ti,tj){
  const k=ti+','+tj,L=LAMPS.get(k),B=BENCHES.get(k),Pl=PLANTERS.get(k);if(!L&&!B&&!Pl)return null;
  const g=new THREE.Group();instList(lampPoleG,poleMat,L,g);instList(lampHeadG,lampHeadMat,L,g);
  instList(benchSeatG,benchMat,B,g);instList(benchBackG,benchMat,B,g);
  g.userData.planters=Pl;if(Pl&&SUB.planter)fillPlanters(g);else if(Pl)PLANTER_WAIT.add(g);
  return g;}});
const PLANTER_WAIT=new Set();
function fillPlanters(g){const Pl=g.userData.planters;if(!Pl||g.userData.pf)return;g.userData.pf=1;
  const dm=infoOf(SUB,'planter');instanceModels(SUB,Pl.map(p=>({name:'planter',x:p.x,y:p.y,z:p.z,rot:p.rot,s:1.4/dm.sx})),null,g);}

/* ---------- nature: woods, copses, hedgerow trees, moorland rocks ---------- */
const NAT_TILES=new Set();
function natureItems(ti,tj){
  const rand=mulberry(ti*92821+tj*68917+7),x0=ti*TILE,z0=tj*TILE,out=[];
  const tryAt=(x,z,name,size,margin)=>{
    if(x<WB.x0||x>WB.x1||z<WB.z0||z>WB.z1)return;
    if(nearRoad(x,z,margin||4))return;
    const pl=placeOf(x,z);if(pl&&Math.hypot(x-pl.x,z-pl.z)<pl.R*.9&&!PARKS.some(pk=>inPoly(x,z,pk.P)))return;
    if(PADS_NEAR(x,z,6)||INDUS.some(a=>inPoly(x,z,a.P)))return;
    const y=groundH(x,z);if(y<1.6||waterLevelAt(x,z)!==null)return;
    if(!plotFree(x,z,1))return;
    out.push({name,x,y:y-.15,z,rot:rand()*6.28,size:size*(.8+rand()*.45)});};
  const cx=x0+TILE/2,cz=z0+TILE/2;
  const forest=FORESTS.some(P=>inPoly(cx,cz,P)||P.some(p=>Math.abs(p[0]-cx)<TILE&&Math.abs(p[1]-cz)<TILE));
  const moor=MOORS.some(P=>inPoly(cx,cz,P));
  /* woods: a lot of pines and some broadleaf */
  if(forest)for(let k=0;k<520;k++){const x=x0+rand()*TILE,z=z0+rand()*TILE;if(!FORESTS.some(P=>inPoly(x,z,P)))continue;
    tryAt(x,z,['tree_pineTallA','tree_pineTallB','tree_pineRoundA','tree_pineDefaultA','tree_default_dark'][Math.floor(rand()*5)],rand()<.2?9:13,6);}
  if(moor){for(let k=0;k<45;k++){const x=x0+rand()*TILE,z=z0+rand()*TILE;if(!MOORS.some(P=>inPoly(x,z,P)))continue;
      const r=rand();tryAt(x,z,r<.35?'rock_largeA':r<.6?'rock_largeB':r<.75?'stone_tallA':r<.9?'plant_bush':'tree_pineRoundA',r<.75?3.5:4,3);}}
  else{
    /* farmland: a couple of copses and lines of hedgerow trees */
    for(let c=0;c<2;c++){if(rand()<.45)continue;const qx=x0+rand()*TILE,qz=z0+rand()*TILE,n=5+Math.floor(rand()*10);
      for(let k=0;k<n;k++){const a=rand()*6.28,r=rand()*28;tryAt(qx+Math.cos(a)*r,qz+Math.sin(a)*r,['tree_oak','tree_default','tree_detailed','tree_fat','tree_oak_dark'][Math.floor(rand()*5)],10,5);}}
    if(rand()<.7){const ax=rand()<.5,o=rand()*TILE;for(let t=0;t<TILE;t+=9+rand()*16){const x=x0+(ax?t:o),z=z0+(ax?o:t);
      tryAt(x,z,rand()<.6?'plant_bushLarge':['tree_default','tree_tall','tree_simple','tree_oak'][Math.floor(rand()*4)],rand()<.6?3.2:9,4);}}
  }
  /* parks get a handful of round trees */
  for(const pk of PARKS){let bx=1e9,bz=1e9,ex=-1e9,ez=-1e9;for(const p of pk.P){bx=Math.min(bx,p[0]);bz=Math.min(bz,p[1]);ex=Math.max(ex,p[0]);ez=Math.max(ez,p[1]);}
    if(ex<x0||bx>x0+TILE||ez<z0||bz>z0+TILE)continue;
    for(let k=0;k<40;k++){const x=bx+(ex-bx)*rand(),z=bz+(ez-bz)*rand();if(x<x0||x>=x0+TILE||z<z0||z>=z0+TILE||!inPoly(x,z,pk.P))continue;
      tryAt(x,z,rand()<.5?'tree_default':'tree_oak',8,4);}}
  return out;
}
function fillNature(g){
  if(g.userData.nf||!LIBREADY.nat)return;g.userData.nf=1;
  const list=[];
  for(const it of g.userData.items){if(!NAT[it.name])continue;const dm=infoOf(NAT,it.name);list.push({name:it.name,x:it.x,y:it.y,z:it.z,rot:it.rot,s:it.size/dm.sy});}
  instanceModels(NAT,list,null,g);
  /* cheap cone trees until then, so the land isn't bare */
  if(g.userData.cones){g.remove(g.userData.cones);g.userData.cones=null;}
}
const coneG=new THREE.ConeGeometry(2.6,8,6);coneG.translate(0,6.5,0);
const coneMat=new THREE.MeshLambertMaterial({color:0x2f5a3a,flatShading:true});
TILE_HOOKS.push({build(ti,tj){
  const items=natureItems(ti,tj);if(!items.length)return null;
  const g=new THREE.Group();g.userData.items=items;
  g.addEventListener('removed',()=>NAT_TILES.delete(g));NAT_TILES.add(g);
  /* trunks near roads and towns are solid */
  if(LIBREADY.nat)fillNature(g);
  else{const trees=items.filter(i=>/tree/.test(i.name));const im=new THREE.InstancedMesh(coneG,coneMat,Math.max(1,trees.length));im.frustumCulled=false;
    trees.forEach((it,i)=>{_o.position.set(it.x,it.y,it.z);_o.rotation.set(0,it.rot,0);_o.scale.setScalar(it.size/12);_o.updateMatrix();im.setMatrixAt(i,_o.matrix);});im.count=trees.length;g.add(im);g.userData.cones=im;}
  return g;}});
/* the kit's leaves are a bright teal; nudge them to Aldmoor greens and darken the bark a touch */
let _natTinted=false;
function tintNature(){if(_natTinted)return;_natTinted=true;
  for(const[src,l]of _lam){const n=src.name||'';if(!/leaf|leafs|grass|bush/i.test(n))continue;
    const dark=/dark/i.test(n),fall=/fall|orange|red/i.test(n);if(fall)continue;l.color.setHSL(.27+Math.random()*.02,.42,dark?.2:.27);}
  for(const[src,l]of _lam){const n=src.name||'';if(/bark|wood/i.test(n))l.color.setHSL(.07,.35,.24);if(/stone|rock/i.test(n))l.color.setHSL(.1,.05,.42);}}
function natureReady(){tintNature();for(const g of NAT_TILES)if(g.parent)fillNature(g);}
/* tree trunks you can hit: only those close to roads, decided once per tile */
const _solidTiles=new Set();
const _origNatBuild=TILE_HOOKS[TILE_HOOKS.length-1].build;
TILE_HOOKS[TILE_HOOKS.length-1].build=function(ti,tj){const g=_origNatBuild(ti,tj);const k=ti+','+tj;
  if(g&&!_solidTiles.has(k)){_solidTiles.add(k);for(const it of g.userData.items)if(/tree/.test(it.name)&&nearRoad(it.x,it.z,14))addCirc(it.x,it.z,.5*it.size/10);}
  return g;};
/* industrial yard clutter as one more tile hook */
const YARDT=new Map();for(const b of YARD_BITS)bucket(YARDT,b.x,b.z,b);
const YARD_LIVE=new Set();
function fillYard(g){if(g.userData.yf||!LIBREADY.ind)return;g.userData.yf=1;
  instanceModels(IND,g.userData.bits.map(b=>{const dm=infoOf(IND,b.name);const s=(/container/.test(b.name)?6/dm.sz:/chimney/.test(b.name)?18/dm.sy:8/dm.sx);return{name:b.name,x:b.x,y:b.y,z:b.z,rot:b.rot,s};}),null,g);}
TILE_HOOKS.push({build(ti,tj){const l=YARDT.get(ti+','+tj);if(!l)return null;const g=new THREE.Group();g.userData.bits=l;
  g.addEventListener('removed',()=>YARD_LIVE.delete(g));YARD_LIVE.add(g);fillYard(g);return g;}});
/* when the suburban and industrial kits arrive, fill the tiles waiting for them */
const _libReady0=libReady;
libReady=function(key){_libReady0(key);
  if(key==='sub')for(const g of PLANTER_WAIT)if(g.parent)fillPlanters(g);
  if(key==='ind')for(const g of YARD_LIVE)if(g.parent)fillYard(g);};

/* ---------- town name signs where roads come into a place ---------- */
for(const p of PLACES){
  const seen=[];
  for(const r of ROADS){if(!(r.cls==='a'||r.cls==='b'||r.cls==='lane'))continue;
    for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i],da=Math.hypot(a.x-p.x,a.z-p.z),db=Math.hypot(b.x-p.x,b.z-p.z),edge=p.R*(p.type==='village'?.9:1.02);
      if((da-edge)*(db-edge)>0)continue;
      if(seen.some(s=>Math.hypot(s.x-b.x,s.z-b.z)<120))continue;seen.push(b);
      /* sign on the left verge, facing traffic coming into town */
      const inward=db<da?1:-1,tx=b.tx*inward,tz=b.tz*inward,lx=tz,lz=-tx,off=r.half+2.5,x=b.x+lx*off,z=b.z+lz*off;
      const t=signBoard(p.name.toUpperCase(),'#1b1230','#f3f3f3',p.name.length*.42+1.2,.9,1.6,[-(p.name.length*.21+.4),p.name.length*.21+.4]);
      t.position.set(x,groundH(x,z),z);t.rotation.y=Math.atan2(-tx,-tz);scene.add(t);addCirc(x,z,.2);}}
}
/* tiles cull as a whole, since the instanced meshes inside them don't */
const _frus=new THREE.Frustum(),_pm=new THREE.Matrix4(),_tb=new THREE.Box3();
const _cwp=new THREE.Vector3();
function cullTileExtras(cam){
  cam.updateMatrixWorld();_pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_frus.setFromProjectionMatrix(_pm);const cp=cam.getWorldPosition(_cwp);
  for(const[k,t]of TILES){if(!t.extras)continue;const[ti,tj]=k.split(',').map(Number);
    _tb.min.set(ti*TILE-40,-50,tj*TILE-40);_tb.max.set((ti+1)*TILE+40,260,(tj+1)*TILE+40);
    /* buildings fade into the fog beyond ~1.7 km, trees and lamps sooner, so don't draw them */
    const d=Math.hypot((ti+.5)*TILE-cp.x,(tj+.5)*TILE-cp.z),inView=_frus.intersectsBox(_tb);
    t.extras.forEach((o,i)=>{if(o)o.visible=inView&&d<(TILE_HOOKS[i]===BUILDING_HOOK?1800:1150);});}
}
