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
const ORDINARY=new Set(['a','dual','b','lane','street','ring','pedestrian','promenade']);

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
  for(const a of[-.5,0,.5])for(const b of[-.5,0,.5]){const x=cx+rx*a*w+ox*b*d,z=cz+rz*a*w+oz*b*d;if(nearRoad(x,z,m)||ALD.plots.length&&(aldTaken(x,z,3)||PEDS[0]&&inPoly(x,z,PEDS[0])))return false;}
  return true;}

/* place a walk-in shell beside a road sample: (side) picks which side, along slides it to a clear spot.
   Returns {x,z,ox,oz,y,front:{x,z}} or null */
function shellBeside(r,i,side,gap,flat){
  for(const slide of[0,3,-3,6,-6,10,-10,15,-15]){
    const k=clamp(i+slide,0,r.n-1),p=r.pts[k],nx=-p.tz*side,nz=p.tx*side;
    /* not off a bridge, and the ground there must be near road level */
    if(r.pts.slice(Math.max(0,k-6),k+7).some(q=>q.br))continue;
    if(flat&&Math.abs(r.pts[Math.max(0,k-2)].y-r.pts[Math.min(r.n-1,k+2)].y)>.55)continue;      /* a level stretch of road, so the yard and the floor match it */
    const off=r.half+(gap||5)+SHD/2,cx=p.x+nx*off,cz=p.z+nz*off;
    if(!footprintClear(cx,cz,-nx,-nz,SHW+2,SHD+2,1.5))continue;
    if(SHELL_REQ.some(s=>Math.hypot(s.x-cx,s.z-cz)<(s.hw?s.hw+16:SHW+4)))continue;
    const gh=groundH(cx,cz);if(gh<1.4||Math.abs(rawH(cx,cz)-p.y)>4||waterLevelAt(cx,cz)!==null)continue;
    return{x:cx,z:cz,ox:-nx,oz:-nz,y:p.y,p,front:{x:p.x+nx*(r.half+1.5),z:p.z+nz*(r.half+1.5)}};
  }
  return null;}

/* Norvale's depots, cafés, pumps and garage, a church or two, and which country every job place is in */
function norvaleTowns(){const P_=n=>PLACES.find(p=>p.name===n&&p.land);
  for(const poi of NVD.pois)if(poi.type==='depot')addDepot(poi);
  const shop=(n,type,name)=>{const p=P_(n),s=shopSpot(p,'street');if(!s)return;addPad(s.x,s.z,SHW*.7,s.y);addShell(s.x,s.z,s.ox,s.oz,type,{name:n,type:'shop'},name,s.y);addCourt(s,type);};
  shop('Varnholt','cafe','Café Varnholt');shop('Varnholt','garage','Varnholt Garage');shop('Edelfirn','cafe','The Alpenglow Café');shop('Klarsee','cafe','The Lakeside Café');shop('Tindal','cafe','The Pass Café');shop('Grubenau','cafe','The Miners\' Café');
  for(const n of['Varnholt','Edelfirn','Klarsee'])addFuel(P_(n),1);
  /* landmarks: the nearest level ground to the middle of the place with room for them */
  const big=(n,name,w,d,dmin)=>{const p=P_(n),c=[];for(const r of NVROADS){if(r.tunnel||r.home)continue;for(let i=4;i<r.n-4;i+=2){const q=r.pts[i],D=Math.hypot(q.x-p.x,q.z-p.z);if(q.br||q.hp||D>p.R)continue;for(const e of[1,-1]){const nx=-q.tz*e,nz=q.tx*e,o=r.half+6+d/2;c.push({x:q.x+nx*o,z:q.z+nz*o,ox:-nx,oz:-nz,y:q.y,d:Math.abs(D-dmin)});}}}
    c.sort((a,b)=>a.d-b.d);const s=c.find(s=>footprintClear(s.x,s.z,s.ox,s.oz,w+3,d+3,3)&&Math.abs(rawH(s.x,s.z)-s.y)<2.5&&!PADS_NEAR(s.x,s.z,w/2+6)&&!SHELL_REQ.some(q=>Math.hypot(q.x-s.x,q.z-s.z)<30)&&nvClear(s.x,s.z,16));if(!s)return;
    addPad(s.x,s.z,Math.max(w,d)*.55,s.y);const rot=Math.atan2(s.ox,s.oz);YARD_BITS.push({name,x:s.x,z:s.z,y:s.y-.1,rot});plotTake(s.x,s.z,Math.max(w,d)*.62);addRect(s.x,s.z,w/2,d/2,rot);};
  big('Varnholt','church',9,19,120);big('Edelfirn','church',9,19,90);big('Tindal','church',9,19,60);big('Klarsee','church',9,19,80);big('Grubenau','minehead',14,15,150);
  placeNvTown();
  /* last, so nothing that's already there moves */
  addFuel(P_('Tindal'),1);
  for(const l of LOCS){l.land=landOf(l.x,l.z);if(l.type==='town'&&!towns.includes(l))towns.push(l);}}
/* ---------- parking courts: a patch of tarmac with marked bays on one side of a building, where there's room ---------- */
const COURTS=[],YARDS=[];
function addCourt(s,kind,dry){const rx=s.oz,rz=-s.ox,sd=[1,-1].find(e=>{const x=s.x+rx*e*15.4+s.ox*2,z=s.z+rz*e*15.4+s.oz*2;
    return footprintClear(x,z,s.ox,s.oz,12,12,2)&&!SHELL_REQ.some(h=>h.x!==s.x&&Math.hypot(h.x-x,h.z-z)<18)&&!COURTS.some(c=>Math.hypot(c.cx-x,c.cz-z)<18)&&waterLevelAt(x,z)===null&&Math.abs(rawH(x,z)-s.y)<5;});
  if(!sd)return 0;if(dry)return sd;s.sd=sd;const cx=s.x+rx*sd*15.4+s.ox*2,cz=s.z+rz*sd*15.4+s.oz*2;addPad(cx,cz,9,s.y);COURTS.push({s,kind,sd,cx,cz});YARDS.push({x:cx,z:cz,r:8});return sd;}
function onCourt(x,z){for(const c of COURTS){const dx=x-c.s.x,dz=z-c.s.z;if(dx*dx+dz*dz>620)continue;const u=(dx*c.s.oz-dz*c.s.ox)*c.sd,v=dx*c.s.ox+dz*c.s.oz;if(u>9.4&&u<21&&v>-3.4&&v<9.1)return c;}return null;}

/* ---------- locations for jobs ---------- */
const LOCS=[];
/* YARDS: depot and services yards count as road for riding */
function nearPad(x,z,r){return YARDS.some(y=>Math.hypot(y.x-x,y.z-z)<y.r+(r||0)-20);}
function yawAlong(p){return Math.atan2(-p.tx,-p.tz);}
/* depots */
function addDepot(poi){
  const[x,z]=WP(poi.at);
  /* try road spots nearest the map's depot marker first, either side of the road */
  const cands=[];for(const r of ROADS){if(!ORDINARY.has(r.cls)||r.cls==='pedestrian')continue;for(let i=2;i<r.n-2;i+=2){const d=Math.hypot(r.pts[i].x-x,r.pts[i].z-z);if(d<1600)cands.push({r,i,d});}}
  cands.sort((a,b)=>a.d-b.d);let s=null;
  /* first choice is a spot with room for parking */
  for(const need of[2,1,0]){for(const c of cands.slice(0,400)){const p=c.r.pts[c.i],side=((x-p.x)*-p.tz+(z-p.z)*p.tx)>=0?1:-1;for(const e of[side,-side]){const q=shellBeside(c.r,c.i,e,6,need>1);if(q&&(!need||addCourt(q,'depot',true))){s=q;break;}}if(s)break;}if(s)break;}
  if(!s)return;
  const place=placeOf(x,z),name=poi.name.replace(/ Central Depot| Depot/,'');
  const yard={x:(s.x+s.front.x)/2,z:(s.z+s.front.z)/2,r:SHW*.8};
  addPad(s.x,s.z,SHW*.75,s.y);addPad(yard.x,yard.z,yard.r*.7,s.y);YARDS.push(yard);
  const sd=addCourt(s,'depot')||-1;
  const loc={name,type:'town',x:s.front.x,z:s.front.z,y:s.y,yaw:yawAlong(s.p),tx:s.p.tx,tz:s.p.tz,p:{tx:s.p.tx,tz:s.p.tz},place:place&&place.name,depotName:poi.name};
  LOCS.push(loc);
  addShell(s.x,s.z,s.ox,s.oz,'depot',loc,name+' Depot',s.y);
  /* totem sign by the yard entrance */
  const t=signBoard(name.toUpperCase()+' DEPOT','#ffb347','#140e30',6,1.5,2.6,[-2.6,2.6]);
  const sx=s.x-s.oz*sd*13.4+s.ox*6,sz=s.z+s.ox*sd*13.4+s.oz*6;t.position.set(sx,surfaceH(sx,sz),sz);t.rotation.y=Math.atan2(s.p.tx,s.p.tz);scene.add(t);for(const u of[-2.6,2.6])addCirc(sx+u*Math.cos(t.rotation.y),sz-u*Math.sin(t.rotation.y),.14);
}
for(const poi of MAPDATA.pois)if(poi.type==='depot')addDepot(poi);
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
/* the hotel you start in: on an ordinary street a couple of minutes from the Aldbury depot */
const HOTEL=(()=>{const l=LOCS.find(l=>/Aldbury/.test(l.depotName||''))||LOCS[0],c=[];
  for(const r of ROADS){if(!['street','a','b'].includes(r.cls))continue;for(let i=4;i<r.n-4;i+=2){const d=Math.hypot(r.pts[i].x-l.x,r.pts[i].z-l.z);if(d>110&&d<520)c.push({r,i,d:Math.abs(d-190)+(r.cls==='street'?0:120)});}}
  c.sort((a,b)=>a.d-b.d);
  for(const q of c)for(const side of[1,-1]){const s=shellBeside(q.r,q.i,side,5);if(!s)continue;
    if(!addCourt(s,'hotel'))continue;
    addPad(s.x,s.z,SHW*.75,s.y);addPad((s.x+s.front.x)/2,(s.z+s.front.z)/2,SHW*.55,s.y);YARDS.push({x:s.front.x,z:s.front.z,r:12});
    const loc={name:'The Lantern Hotel',type:'hotel',x:s.front.x,z:s.front.z,y:s.y,yaw:yawAlong(s.p),depot:l};
    addShell(s.x,s.z,s.ox,s.oz,'hotel',loc,'The Lantern Hotel',s.y);return{loc,s,depot:l};}
  return null;})();
/* your bike waits in one of four bays beside it */
function hotelBay(k){const s=HOTEL.s,u=s.sd*(12.2+(k%4)*2.1),v=.9;return{x:s.x+s.oz*u+s.ox*v,z:s.z-s.ox*u+s.oz*v,yaw:Math.atan2(-s.ox,-s.oz)};}
courtAt=onCourt;
const START=hotelBay(0);

/* ---------- Wethercote Park: the race office and the paddock café, both facing the track ---------- */
const TRKLOC=TRK&&{name:'Wethercote Park',type:'track',x:TRK.x,z:TRK.z-165,y:TRK.base};
if(TRK){addShell(TRK.x-86,TRK.z-120,0,1,'track',TRKLOC,'Race Office',TRK.base);addShell(TRK.x+88,TRK.z-120,0,1,'cafe',TRKLOC,'Paddock Café',TRK.base);YARDS.push({x:TRK.x-60,z:TRK.z-125,r:42},{x:TRK.x,z:TRK.z-125,r:42},{x:TRK.x+60,z:TRK.z-125,r:42});}
aldSites();      /* js/am/aldcity.js: Aldbury's big buildings, before any shop there looks for a plot */
/* ---------- cafés and games shops in town ---------- */
function shopSpot(p,prefer,at){
  /* the best street spot near the pedestrian area (or the centre), trying the nearest first */
  const ped=MAPDATA.areas.filter(a=>a.type==='pedestrian').map(a=>{const P=polyW(a.poly);let x=0,z=0;for(const q of P){x+=q[0]/P.length;z+=q[1]/P.length;}return{x,z};}).find(c=>Math.hypot(c.x-p.x,c.z-p.z)<p.R);
  const c=at?{x:at[0],z:at[1]}:ped||{x:p.x,z:p.z};const cands=[];
  for(const r of ROADS){if(!(r.cls==='street'||r.cls==='pedestrian'||(r.cls==='a'&&p.type!=='city')||r.cls==='b'))continue;
    for(let i=2;i<r.n-2;i+=3){const q=r.pts[i],d=Math.hypot(q.x-c.x,q.z-c.z);if(d<p.R*.6)cands.push({r,i,d:d+(r.cls===prefer?-40:0)});}}
  cands.sort((a,b)=>a.d-b.d);
  for(const flat of[true,false])for(const cd of cands)for(const side of[1,-1]){const s=shellBeside(cd.r,cd.i,side,cd.r.cls==='pedestrian'?2:4,flat);if(s)return s;}
  return null;}
for(const p of PLACES){if(p.land)continue;
  const isle=p.name==='Selkie';if(p.name==='Larch Cross'){const s=shopSpot(p,'a');if(s){addPad(s.x,s.z,SHW*.7,s.y);addShell(s.x,s.z,s.ox,s.oz,'garage',{name:p.name,type:'shop'},'Larch Cross Garage',s.y);addCourt(s,'garage');}}
  if(p.type==='village'&&!isle)continue;      /* the island has a café, but no games shop */
  const shoploc={name:p.name,type:'shop'};
  for(const[type,name]of isle?[['cafe','The Selkie Café']]:[['cafe',p.name+' Café'],['games','Pixel Pit Games'],['garage',p.name+' Garage']]){if(p.type==='city'&&type!=='garage')continue;      /* its café, games shop and bank are in the shopping centre (js/mall.js) */
    const s=shopSpot(p,'pedestrian',p.type==='city'?ALDWANT.garage:null);if(!s)continue;
    addPad(s.x,s.z,SHW*.7,s.y);addShell(s.x,s.z,s.ox,s.oz,type,shoploc,name,s.y);addCourt(s,type);}
}

/* two pumps in a line under a canopy, ox,oz being the way to the road */
function pumpSet(cx,cz,y,ox,oz,loc){
  const yaw=Math.atan2(ox,oz),at=v=>[cx+ox*v,cz+oz*v],g=new THREE.Group(),bx=(w,h,d,m,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q;};
  bx(9.6,.8,8.4,canopyRoof,0,5.0,.4);bx(8.8,.06,7.6,new THREE.MeshBasicMaterial({color:0xfff1d6}),0,4.57,.4).castShadow=false;bx(1.5,.16,7.4,poleMat,0,.08,.4);
  for(const v of[-2.4,3.2])bx(.34,4.6,.34,poleMat,0,2.3,v);for(const v of[-.9,1.7]){bx(.8,1.7,1.15,pumpMat,0,1.0,v);bx(.86,.42,.8,new THREE.MeshLambertMaterial({color:0x10151c}),0,1.45,v);const[x,z]=at(v);addRect(x,z,.5,.62,yaw);PUMPS.push({x,z,loc});}
  for(const v of[-2.4,3.2]){const[x,z]=at(v);addRect(x,z,.25,.25,yaw);}addRoof(cx+ox*.4,cz+oz*.4,4.8,4.2,yaw);g.position.set(cx,y+.07,cz);g.rotation.y=yaw;scene.add(g);}
/* ---------- town filling stations: a café beside a small forecourt, two pumps under a canopy ----------
   Placed after every other shop so nothing already there moves; two for the city, on opposite sides, one for each town. */
function addFuel(p,want){const done=[];
  for(let n=0;n<want;n++){const c=[];
    for(const r of ROADS){if(!(r.cls==='a'||r.cls==='b'||r.cls==='ring'||r.cls==='street'))continue;for(let i=3;i<r.n-3;i+=2){const q=r.pts[i],d=Math.hypot(q.x-p.x,q.z-p.z);if(d>p.R*.95||p.type!=='village'&&d<p.R*.18)continue;
      /* somewhere you'd pass on the way in, on a main road for choice, and well away from the first one */
      if(done.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<p.R*.7))continue;const W=p.type==='city'&&ALDWANT.fuel[n];c.push({r,i,d:W?Math.hypot(q.x-W[0],q.z-W[1]):Math.abs(d-p.R*.42)+(r.cls==='street'?p.R*.25:0)});}}
    c.sort((a,b)=>a.d-b.d);let s=null;for(const k of c.slice(0,900)){for(const e of[1,-1]){const q=shellBeside(k.r,k.i,e,5,true);if(q&&addCourt(q,'fuel',true)){s=q;break;}}if(s)break;}
    if(!s)break;done.push(s);addPad(s.x,s.z,SHW*.7,s.y);const sd=addCourt(s,'fuel'),C=COURTS[COURTS.length-1],name=want>1?p.name+[' West',' East'][n]:p.name;
    const loc={name:name+' Filling Station',type:'services',town:true,x:C.cx,z:C.cz,y:s.y,yaw:Math.atan2(-s.ox,-s.oz),tx:s.p.tx,tz:s.p.tz,p:{tx:s.p.tx,tz:s.p.tz}};LOCS.push(loc);
    addShell(s.x,s.z,s.ox,s.oz,'cafe',loc,name+' Filling Station',s.y);
    pumpSet(C.cx,C.cz,s.y,s.ox,s.oz,loc);
  }}

for(const p of PLACES)if(!p.land)addFuel(p,p.type==='city'?2:p.type==='town'||p.name==='Moorgate'||p.name==='Saltby'?1:0);

/* ---------- the shopping centre in the middle of Aldbury (js/mall.js) ----------
   Placed after everything else, so nothing already there moves. It's 34 m by 24, so it looks for its own plot: the nearest
   one to the map's marker, facing a street you can ride along, clear of roads, water, parks, shops and their car parks. */
{const q=MAPDATA.pois.find(p=>p.type==='shopping'&&/Aldgate/.test(p.name)),W2=17,D2=12;
 if(q){const[X,Z]=WP(q.at),c=[],parks=MAPDATA.areas.filter(a=>a.type==='park').map(a=>polyW(a.poly));let best=null;
  for(const r of ROADS){if(!(r.cls==='street'||r.cls==='a'||r.cls==='b'))continue;for(let i=4;i<r.n-4;i+=2)for(const e of[1,-1]){const p=r.pts[i],nx=-p.tz*e,nz=p.tx*e;for(const gap of[7,5]){const o=r.half+gap+D2,x=p.x+nx*o,z=p.z+nz*o,d=Math.hypot(x-X,z-Z);if(d<900)c.push({r,i,p,nx,nz,x,z,gap,d:d+(gap===5?25:0)});}}}
  c.sort((a,b)=>a.d-b.d);
  const ok=k=>{const{x,z,nx,nz,p}=k,ox=-nx,oz=-nz,rx=oz,rz=-ox,at=(u,v)=>[x+rx*u+ox*v,z+rz*u+oz*v],far=(a,m)=>{const dx=a[0]-x,dz=a[1]-z;return Math.abs(dx*rx+dz*rz)>W2+m||Math.abs(dx*ox+dz*oz)>D2+m;};
   if(SHELL_REQ.some(s=>!far([s.x,s.z],14))||COURTS.some(s=>!far([s.cx,s.cz],8.5))||k.r.pts.slice(Math.max(0,k.i-9),k.i+10).some(q=>q.br||Math.abs(q.y-p.y)>.9))return false;
   for(let u=-18;u<=18;u+=4)for(let v=-58.5;v<=13.5;v+=4.5){const[a,b]=at(u,v);if(nearRoad(a,b,v>12?1:2)||aldTaken(a,b,3)||aldWet(a,b,20))return false;}
   for(const u of[-17,0,17])for(const v of[-12,0,12]){const[a,b]=at(u,v),h=rawH(a,b);if(Math.abs(h-p.y)>3.2||h<1.4||waterLevelAt(a,b)!==null||parks.some(P=>inPoly(a,b,P)))return false;}
   return true;};
  best=c.find(ok);
  if(best){const{x,z,nx,nz,p,gap}=best,ox=-nx,oz=-nz,rx=oz,rz=-ox,y=p.y,front={x:p.x+nx*(best.r.half+1.5),z:p.z+nz*(best.r.half+1.5)};
   for(const u of[-9,9]){addPad(x+rx*u,z+rz*u,14,y);YARDS.push({x:x+rx*u+ox*(D2+gap/2),z:z+rz*u+oz*(D2+gap/2),r:9});}
   /* parking on whichever side has room: the same courts as the other shops, shifted out to clear a wider building */
   for(const sd of[1,-1]){const s={x:x+rx*sd*(W2-9)+ox*(D2-7),z:z+rz*sd*(W2-9)+oz*(D2-7),ox,oz,y,sd},cx=s.x+rx*sd*15.4+ox*2,cz=s.z+rz*sd*15.4+oz*2;
    if(footprintClear(cx,cz,ox,oz,12,12,2)&&!SHELL_REQ.some(h=>Math.hypot(h.x-cx,h.z-cz)<18)&&!COURTS.some(c=>Math.hypot(c.cx-cx,c.cz-cz)<18)&&waterLevelAt(cx,cz)===null&&Math.abs(rawH(cx,cz)-y)<4){addPad(cx,cz,9,y);COURTS.push({s,kind:'mall',sd,cx,cz});YARDS.push({x:cx,z:cz,r:8});break;}}
   addShell(x,z,ox,oz,'mall',{name:'Aldbury',type:'shop'},'Aldgate Shopping Centre',y);Object.assign(SHELL_REQ[SHELL_REQ.length-1],{hw:W2,hd:D2,gap,front});}}}
/* the club (club.js): after everything else has its plot, on a through street a short ride from the middle of Aldbury, with parking */
{const p=PLACES.find(p=>p.type==='city'),b={x:ALDWANT.club[0],z:ALDWANT.club[1]},c=[];
  if(p)for(const r of ROADS){if(r.cls!=='street')continue;for(let i=3;i<r.n-3;i+=2){const q=r.pts[i],d=Math.hypot(q.x-b.x,q.z-b.z);if(d<900)c.push({r,i,d});}}
  c.sort((a,b)=>a.d-b.d);let s=null;for(const court of[true,false]){for(const q of c){for(const side of[1,-1]){const k=shellBeside(q.r,q.i,side,5,true);if(k&&(!court||addCourt(k,'club',true))){s=k;break;}}if(s)break;}if(s)break;}
  if(s){addPad(s.x,s.z,SHW*.7,s.y);addShell(s.x,s.z,s.ox,s.oz,'club',{name:p.name,type:'shop'},'The Velvet Gasket',s.y);addCourt(s,'club');}}
/* ---------- homes for sale (js/homes.js): after every other walk-in building, so none of them move ---------- */
placeHomes();

/* the shopping centre runs 56 m back from its middle */
{const M=SHELL_REQ.find(s=>s.type==='mall');if(M){M.hb=56;for(const v of[-20,-34,-48])for(const u of[-9,9])addPad(M.x+M.oz*u+M.ox*v,M.z-M.ox*u+M.oz*v,14,M.y);}}

/* the Norvale Embassy (embassy.js): last of all, so nothing moves for it. As near the shopping centre as there's a clear plot with parking */
{const M={x:ALDWANT.embassy[0],z:ALDWANT.embassy[1]},c=[],parks=MAPDATA.areas.filter(a=>a.type==='park').map(a=>polyW(a.poly));
  const free=k=>{const at=(u,v)=>[k.x+k.oz*u+k.ox*v,k.z-k.ox*u+k.oz*v];return!PADS.some(p=>Math.hypot(p.x-k.x,p.z-k.z)<p.r+12)&&!COURTS.some(o=>Math.hypot(o.cx-k.x,o.cz-k.z)<21)&&![[-9,-7],[9,-7],[0,0],[-9,7],[9,7]].some(([u,v])=>{const[a,b]=at(u,v);return parks.some(P=>inPoly(a,b,P));});};
  if(M)for(const r of ROADS){if(!(r.cls==='street'||r.cls==='a'||r.cls==='b'))continue;for(let i=3;i<r.n-3;i+=2){const q=r.pts[i],d=Math.hypot(q.x-M.x,q.z-M.z);if(d<1100)c.push({r,i,d});}}
  c.sort((a,b)=>a.d-b.d);let s=null;for(const court of[true,false]){for(const q of c){for(const e of[1,-1]){const k=shellBeside(q.r,q.i,e,5,true);if(k&&free(k)&&(!court||addCourt(k,'embassy',true))){s=k;break;}}if(s)break;}if(s)break;}
  if(s){addPad(s.x,s.z,SHW*.7,s.y);addShell(s.x,s.z,s.ox,s.oz,'embassy',{name:'Aldbury',type:'shop'},'Norvale Embassy',s.y);addCourt(s,'embassy');}}
/* the motorcycle shop (js/bikeshop.js): last of all, so nothing that's already there moves. A through street the GPS can get to, near the
   middle of Aldbury, with parking, and well clear of the shopping centre, which runs a long way back */
{const p=PLACES.find(p=>p.type==='city'),M=SHELL_REQ.find(s=>s.type==='mall')||p,c=[],near=p?ROADS.filter(r=>r.cls!=='motorway'&&r.cls!=='slip'&&r.pts.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<p.R*1.5)):[],cell=new Map(),ok=new Set(),todo=[];
 /* some of the middle's streets don't join the rest: spread out from the ring road along whatever touches it */
 for(const r of near)for(const q of r.pts){const k=Math.round(q.x/9)+','+Math.round(q.z/9);let l=cell.get(k);if(!l)cell.set(k,l=[]);l.push([r,q.y]);}
 for(const r of near)if(r.cls==='ring'||r.cls==='dual'){ok.add(r);todo.push(r);}
 while(todo.length){const r=todo.pop();for(const q of r.pts)for(const a of[-1,0,1])for(const b of[-1,0,1])for(const[o,y]of cell.get(Math.round(q.x/9+a)+','+Math.round(q.z/9+b))||[])if(!ok.has(o)&&Math.abs(y-q.y)<2){ok.add(o);todo.push(o);}}
 const shopReach=r=>ok.has(r);
 if(p)for(const r of ROADS){if(r.cls!=='street'&&r.cls!=='b'&&r.cls!=='a')continue;for(let i=3;i<r.n-3;i+=2){const q=r.pts[i],d=Math.hypot(q.x-M.x,q.z-M.z);if(d>95&&d<1100&&shopReach(r))c.push({r,i,d});}}
 c.sort((a,b)=>a.d-b.d);let s=null;for(const q of c){for(const side of[1,-1]){const k=shellBeside(q.r,q.i,side,5,true);if(k&&addCourt(k,'bikes',true)){s=k;break;}}if(s)break;}
 if(s){addPad(s.x,s.z,SHW*.7,s.y);addShell(s.x,s.z,s.ox,s.oz,'bikes',{name:p.name,type:'shop'},'Sprocket & Daughter',s.y);addCourt(s,'bikes');}}

/* ---------- rows of buildings along every street in a place ---------- */
const PADS_NEAR=(x,z,m)=>(m>45?PADS:padsAt(x,z)).some(p=>!p.square&&!(p.sl&&SLOFF)&&Math.hypot(p.x-x,p.z-z)<p.r+m);
const INDUS=MAPDATA.areas.filter(a=>a.type==='industrial'||a.type==='retail').map(a=>({type:a.type,P:polyW(a.poly)}));
const PARKS=MAPDATA.areas.filter(a=>a.type==='park').map(a=>({name:a.name,P:polyW(a.poly)}));
const BGRID=new Map();             /* plots already used, 30 m grid */
function plotFree(x,z,rad){const a=Math.floor(x/30),b=Math.floor(z/30);for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++){const l=BGRID.get(i+','+j);if(l)for(const o of l)if(Math.hypot(o.x-x,o.z-z)<(o.r+rad)*.82)return false;}return true;}
function plotTake(x,z,rad){const k=Math.floor(x/30)+','+Math.floor(z/30);let l=BGRID.get(k);if(!l)BGRID.set(k,l=[]);l.push({x,z,r:rad});}
const YARD_BITS=[];
norvaleTowns();      /* everything in Aldmoor has its plot by now */
nvBikePlot();        /* Kolb & Hound, nvbikes.js */
placeNvHomes();      /* js/nvhomes.js: keep it last of the walk-in places, just before the rows of chalets */
for(const L of LANDX)if(L.plots)L.plots();      /* js/lands.js: well, last but for the countries to come */
rail2Plots();       /* js/am/rail2.js: level ground for its stations */
if(AY.lane)alYurtPlot();if(GA.lane)alGatherPlot();      /* js/am/alyurt.js */
if(LANDX.length)for(const l of LOCS){l.land=landOf(l.x,l.z);if(l.type==='town'&&!towns.includes(l))towns.push(l);}
{
  let rand=mulberry(4242);const R=(a,b)=>a+(b-a)*rand();
  for(const r of ROADS){if(ROADDICE.has(r))rand=mulberry((4242+Math.imul(ROADDICE.get(r),0x6D2B79F5))|0);if(r.city)continue;      /* Aldbury's own streets: cityRows, js/am/aldcity.js */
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
      if(pl.land&&LANDX.length&&LANDS[pl.land].row){const q=LANDS[pl.land].row(pl,u,R,rand);if(!q){next=p.s+20;continue;}({kind,w,d,h,step}=q);}else
      if(pl.land){const big=pl.type==='town'&&u<.55||pl.name==='Edelfirn'&&rand()<.35;kind='chalet';w=big?R(14,19):R(10,13.5);d=big?R(12,15):R(9.5,12);h=big?R(10.5,14):R(6.5,9.5);step=w+(big?R(4,7):R(7,16));if(rand()<(big?.06:.16)){next=p.s+step;continue;}}else
      if(ind){kind=ind.type==='industrial'?'ind':'retail';w=R(26,38);d=R(22,32);h=R(10,14);step=45;}
      else if(pl.type==='city'&&u<.36){kind='tall';w=R(24,31);d=R(20,27);h=rand()<.2?R(46,95):R(16,34);step=33;}
      else if(pl.type==='city'&&u<.56){kind='low';w=22;d=R(11,13);h=R(11,22);step=22.3;}
      else if(pl.type==='town'&&u<.33){kind='low';w=22;d=R(10,12);h=R(9,17);step=22.3;}
      else{kind='house';w=R(9.5,14);d=R(7.4,8.6);h=8;step=pl.type==='village'?30:20;
        if(pl.type==='village'&&rand()<.35){next=p.s+step;continue;}}
      if(r.cls==='a'&&pl.type==='village'&&u>.7){next=p.s+step;continue;}
      next=p.s+step;
      for(const side of[-1,1]){
        const nx=-p.tz*side,nz=p.tx*side,set=(r.cls==='pedestrian'?.6:3)+r.half+d/2+(kind==='chalet'?R(1.6,4.6):kind==='house'?R(4,5.5):kind==='low'?.15:R(1,3));
        const cx=p.x+nx*set,cz=p.z+nz*set,rad=Math.hypot(w,d)/2;
        if(!plotFree(cx,cz,rad))continue;
        /* clear of every road: corners, edge middles and the centre */
        let ok=true;
        for(const a of[-.5,0,.5])for(const b of[-.5,0,.5]){const x=cx-nz*a*w+nx*b*d,z=cz+nx*a*w+nz*b*d;if(nearRoad(x,z,1.5)){ok=false;break;}}
        if(!ok)continue;
        if(PADS_NEAR(cx,cz,rad+6)||SHELL_REQ.some(s=>Math.hypot(s.x-cx,s.z-cz)<SHW/2+rad+4))continue;
        if(PARKS.some(pk=>inPoly(cx,cz,pk.P)))continue;
        /* the floor sits just above the highest ground at the front (shops: level with the pavement), on a base that
           reaches below the lowest corner; nothing hangs over a river bank or a cliff */
        let hi=-1e9,lo=1e9,fr=-1e9,wetC=false;
        for(const a of[-.5,0,.5])for(const b of[-.5,0,.5]){const x=cx-nz*a*w+nx*b*d,z=cz+nx*a*w+nz*b*d,g=groundH(x,z);hi=Math.max(hi,g);lo=Math.min(lo,g);if(b<0)fr=Math.max(fr,g);if(waterLevelAt(x,z)!==null)wetC=true;}
        if(lo<1.3||wetC||hi-lo>(kind==='chalet'?5.5:3.5)||kind==='chalet'&&!nvClear(cx,cz,rad+3))continue;
        const floor=Math.max(fr+.12,hi-.35,p.y+(kind==='house'?0:r.pave?.18:.02));
        /* the front faces the road */
        plotTake(cx,cz,rad);
        /* on a corner the side street has a pavement too: whichever wall stands on it is pulled in, and nothing else in the row moves */
        let u0=-w/2,u1=w/2,v1=d/2;{const on=(u,v)=>kerbHit(cx-nz*u+nx*v,cz+nx*u+nz*v,p.y),run=f=>[-.5,-.33,-.17,0,.17,.33,.5].some(f);
          for(let k=0;k<12&&run(t=>on(u0,t*d));k++)u0+=.25;for(let k=0;k<12&&run(t=>on(u1,t*d));k++)u1-=.25;for(let k=0;k<12&&run(t=>on((u0+u1)/2+t*(u1-u0),v1));k++)v1-=.25;}
        const um=(u0+u1)/2,vm=(v1-d/2)/2;Object.assign(building(cx-nz*um+nx*vm,cz+nx*um+nz*vm,u1-u0,v1+d/2,h,Math.atan2(-nx,-nz),false,floor-.2,kind),{fd:floor-lo+1.5,x0:cx,z0:cz});      /* x0,z0: where it would have stood, which is what its colours are dealt from */
      }
    }
  }
}
/* two of the industrial units at Riverside Docks stand corner to corner on a bend, one inside the other. The later one's drawn in till there's a gap: its middle, its number and its dice stay as they are */
{const L=BLDS.filter(b=>b.kind==='ind'),R=(b,w,d)=>[b.x,b.z,Math.cos(b.rot),Math.sin(b.rot),w/2,d/2],hit=(A,B)=>{const dx=B[0]-A[0],dz=B[1]-A[1];for(const[P,Q]of[[A,B],[B,A]])for(const[ax,az,h]of[[P[2],-P[3],P[4]],[P[3],P[2],P[5]]]){const r=Q[4]*Math.abs(ax*Q[2]-az*Q[3])+Q[5]*Math.abs(ax*Q[3]+az*Q[2]);if(Math.abs(dx*ax+dz*az)>h+r+.6)return false;}return true;};
 for(let j=1;j<L.length;j++)for(let i=0;i<j;i++){const a=L[i],b=L[j];if(Math.abs(a.x-b.x)>50||Math.abs(a.z-b.z)>50)continue;const A=R(a,a.w,a.d);if(!hit(A,R(b,b.w,b.d)))continue;let w=0,d=0;for(;w<12&&hit(A,R(b,b.w-w,b.d));)w+=.5;for(;d<12&&hit(A,R(b,b.w,b.d-d));)d+=.5;if(Math.min(w,d)>=12)continue;
  const W=b.w,D=b.d;if(w<=d)b.w-=w;else b.d-=d;for(const G of[CG,RG])for(const l of G.values())for(const o of l)if(o.x===b.x&&o.z===b.z&&Math.abs(o.hw-W/2)<.01&&Math.abs(o.hd-D/2)<.01){o.hw=b.w/2;o.hd=b.d/2;}}}
/* and where two streets meet at an angle, the end house of one row can stand a metre or two inside the end house of the other. One wall of one of them is pulled in
   until there's a gap: whichever wall gives up least, and not a front. None is taken away, so the list keeps its order; x0,z0 keep the dice */
{const L=BLDS.filter(b=>b.kind!=='ind'),G=new Map(),R=(b,s,f)=>{const c=Math.cos(b.rot),n=Math.sin(b.rot),[u,v]=s||[0,0],k=f/2||0;return[b.x-u*k*c-v*k*n,b.z+u*k*n-v*k*c,c,n,(b.w-(u?f:0))/2,(b.d-(v?f:0))/2];},
  in_=(A,B)=>{const dx=B[0]-A[0],dz=B[1]-A[1];let m=1e9;for(const[P,Q]of[[A,B],[B,A]])for(const[ax,az,h]of[[P[2],-P[3],P[4]],[P[3],P[2],P[5]]])m=Math.min(m,h+Q[4]*Math.abs(ax*Q[2]-az*Q[3])+Q[5]*Math.abs(ax*Q[3]+az*Q[2])-Math.abs(dx*ax+dz*az));return m;},LEAST={tall:[17,15],low:[15,8],house:[7,6],chalet:[8.5,8],retail:[18,16]};
 for(const b of L){const gx=Math.floor(b.x/60),gz=Math.floor(b.z/60);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const a of G.get((gx+i)+','+(gz+j))||[]){if(Math.abs(a.y-b.y)>12||in_(R(a),R(b))<.05)continue;const gap=b.kind==='chalet'?1.5:.3;let best=null;
    for(const[t,o]of[[b,a],[a,b]])for(const s of[[1,0],[-1,0],[0,-1],[0,1]]){const M=LEAST[t.kind]||[9,7],most=s[0]?t.w-M[0]:t.d-M[1],O=R(o);for(let f=.25;f<=most;f+=.25)if(in_(R(t,s,f),O)<-gap){const c=f+(s[1]===1?4:0)+(t===a?.3:0);if(!best||c<best[0])best=[c,t,s,f];break;}}
    if(!best)continue;const[,t,s,f]=best,q=R(t,s,f),was=[t.x,t.z,t.w/2,t.d/2];if(t.x0===undefined){t.x0=t.x;t.z0=t.z;}for(const M of[CG,RG])for(const l of M.values())for(const c of l)if(c.x===was[0]&&c.z===was[1]&&Math.abs(c.hw-was[2])<.01&&Math.abs(c.hd-was[3])<.01){c.hw=q[4];c.hd=q[5];c.nx=q[0];c.nz=q[1];}
    for(const M of[CG,RG])for(const l of M.values())for(const c of l)if(c.nx!==undefined){c.x=c.nx;c.z=c.nz;delete c.nx;delete c.nz;}t.x=q[0];t.z=q[1];t.w=q[4]*2;t.d=q[5]*2;}
  const k=gx+','+gz;(G.get(k)||G.set(k,[]).get(k)).push(b);}}
cityRows();      /* js/am/aldcity.js: everything else along Aldbury's streets */
grubTown();      /* js/grubenau.js: Grubenau's chalets make way for a mining town. It has dice of its own, so nothing else moves */
/* the industrial estates get yard clutter too: tanks and containers between the sheds */
for(const a of INDUS.filter(a=>a.type==='industrial')){
  const rand=mulberry(Math.floor(a.P[0][0]));let bx=1e9,bz=1e9,ex=-1e9,ez=-1e9;for(const p of a.P){bx=Math.min(bx,p[0]);bz=Math.min(bz,p[1]);ex=Math.max(ex,p[0]);ez=Math.max(ez,p[1]);}
  for(let k=0;k<160;k++){const x=bx+(ex-bx)*rand(),z=bz+(ez-bz)*rand();if(!inPoly(x,z,a.P)||nearRoad(x,z,4)||!plotFree(x,z,5)||(q=>q&&q.d<q.r.hw+14)(riverAt(x,z)))continue;
    const name=['detail-tank','detail-tank-large','shipping-container-a','shipping-container-b','shipping-container-a','chimney-large'][Math.floor(rand()*6)];
    YARD_BITS.push({name,x,z,y:groundH(x,z)-.1,rot:rand()*6.28});plotTake(x,z,5);addCirc(x,z,3);}
}

/* ---------- streamed per tile: buildings (models.js), trees and rocks, lamps, benches ---------- */
TILE_HOOKS.push(BUILDING_HOOK);
const FORESTS=TER.forest.map(f=>f.P);
const MOORS=TER.moor.map(m=>m.P);
/* street lamps and benches, bucketed by tile */
/* keep the way in to every shop clear */
const doorway=(x,z)=>SHELL_REQ.some(s=>{const dx=x-s.x,dz=z-s.z,al=dx*s.ox+dz*s.oz;if(s.hd)return al>-(s.hb||s.hd)-1&&al<s.hd+s.gap+2&&Math.abs(dx*s.oz-dz*s.ox)<(al<s.hd+s.gap-1?s.hw+1:3);return al>6&&al<15&&Math.abs(dx*s.oz-dz*s.ox)<(s.drv||2.4);});
const LAMPS=new Map(),BENCHES=new Map(),PLANTERS=new Map();
/* where a proper road goes over a square, nothing's put on it */
const across=(x,z)=>{const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S))||[];for(let k=0;k<l.length;k+=2){const o=l[k],j=l[k+1];if(o.cls!=='pedestrian'&&!o.tunnel&&segDist(x,z,[o.pts[j-1].x,o.pts[j-1].z],[o.pts[j].x,o.pts[j].z]).d<o.half+1.1)return true;}return false;};
const bucket=(M,x,z,v)=>{const k=tileKey(x,z);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(v);};
/* how much higher or lower the road is 9.5 m to the left and right of a lamp facing it: its light's laid along that, and not flat */
function lampRise(r,i,side){const p=r.pts[i],at=d=>{const s=p.s+d;let k=i;while(k<r.n-2&&r.pts[k+1].s<s)k++;while(k>0&&r.pts[k].s>s)k--;const a=r.pts[k],b=r.pts[k+1]||a;return lerp(a.y,b.y,clamp((s-a.s)/((b.s-a.s)||1),0,1))-p.y;};return[at(9.5*side),at(-9.5*side)];}
for(const r of ROADS){
  if(!(r.cls==='street'||r.cls==='a'||r.cls==='dual'||r.cls==='b'||r.cls==='ring'||r.cls==='pedestrian')||r.land==='yunhai')continue;      /* Yunhai hangs lanterns */
  let next=0;
  for(let i=0;i<r.n;i++){const p=r.pts[i];if(p.s<next||p.br)continue;const pl=placeOf(p.x,p.z);
    if(pl.type==='village'||Math.hypot(p.x-pl.x,p.z-pl.z)>pl.R*.95){next=p.s+30;continue;}
    next=p.s+(r.cls==='pedestrian'?24:32);
    const side=(Math.floor(p.s/32)%2)?1:-1,off=r.half+(r.cls==='pedestrian'?-.8:1.6),x=p.x-p.tz*side*off,z=p.z+p.tx*side*off;
    if(nearRoad(x,z,-.2)&&roadAt(x,z).r!==r||r.cls==='pedestrian'&&onOtherRoad(x,z,p.y,r,-1))continue;
    if(doorway(x,z))continue;
    const y=r.cls==='pedestrian'?p.y:p.y+.16;
    bucket(LAMPS,x,z,{x,z,y,rot:Math.atan2(p.tz*side,-p.tx*side),hy:lampRise(r,i,side)});addCirc(x,z,.25);
    if(r.cls==='pedestrian'&&(i%2)){const bx=p.x+p.tz*side*(r.half-1.2),bz=p.z-p.tx*side*(r.half-1.2);if(!across(bx,bz)&&!onOtherRoad(bx,bz,p.y,r,-1))bucket(BENCHES,bx,bz,{x:bx,z:bz,y:p.y,rot:Math.atan2(-p.tz*side,p.tx*side)});}
    if(r.cls==='pedestrian'&&!(i%3)){const bx=p.x+p.tz*side*(r.half-.6),bz=p.z-p.tx*side*(r.half-.6);if(doorway(bx,bz)||across(bx,bz)||onOtherRoad(bx,bz,p.y,r,-1))continue;bucket(PLANTERS,bx,bz,{x:bx,z:bz,y:p.y,rot:0});addCirc(bx,bz,.6);}
  }
}
/* parks: benches round the edge (trees come with the nature hook) */
for(const pk of PARKS){let cx=0,cz=0;for(const p of pk.P){cx+=p[0]/pk.P.length;cz+=p[1]/pk.P.length;}
  for(let k=0;k<pk.P.length;k+=2){const p=pk.P[k],x=lerp(p[0],cx,.18),z=lerp(p[1],cz,.18);if(nearRoad(x,z,1))continue;bucket(BENCHES,x,z,{x,z,y:groundH(x,z),rot:Math.atan2(cx-x,cz-z)});}}
const lampPoleG=(()=>{const p=new GB();p.tube([0,0,0],[0,1,0],.13,.12,7,0x4a5054);p.tube([0,1,0],[0,7,0],.08,.06,7,0x5a6064);p.tube([0,7,0],[0,7.45,.5],.05,.045,6,0x5a6064);p.tube([0,7.45,.5],[0,7.5,1.5],.045,.045,6,0x5a6064);p.cbox(0,7.5,1.75,.3,.12,.75,0x4a5054);return p.build();})();
const lampHeadG=new THREE.BoxGeometry(.24,.05,.6);lampHeadG.translate(0,7.42,1.78);
/* the pool of light under each lamp: a soft additive patch laid on the road, only there after dark */
const poolT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.52)');r.addColorStop(.7,'rgba(255,255,255,.13)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})();
const poolMat=new THREE.MeshBasicMaterial({map:poolT,color:0xffb866,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-40});
const poolG=new THREE.PlaneGeometry(19,19);poolG.rotateX(-Math.PI/2);poolG.translate(0,.1,2.4);
function lampPools(L,g){/* three strips of points across each, so that it bends over a brow and into a dip */const P=[],U=[],I=[];L.forEach((it,k)=>{const c=Math.cos(it.rot),s=Math.sin(it.rot),h=it.hy||[0,0];for(let i=0;i<3;i++)for(const z of[-7.1,11.9]){const x=(i-1)*9.5;P.push(it.x+x*c+z*s,it.y+(i===0?h[0]:i===2?h[1]:0),it.z-x*s+z*c);U.push(i/2,z<0?1:0);}for(const i of[0,2]){const q=k*6+i;I.push(q,q+1,q+3,q,q+3,q+2);}});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);const im=new THREE.Mesh(G,poolMat);im.frustumCulled=false;im.renderOrder=2;g.add(im);POOLS.add(im);g.addEventListener('removed',()=>{POOLS.delete(im);G.dispose();});}
const POOLS=new Set();
function poolTime(night){poolMat.opacity=night*.8;for(const p of POOLS)p.visible=night>.06;}
const benchSeatG=new THREE.BoxGeometry(1.8,.12,.5);benchSeatG.translate(0,.45,0);
const benchBackG=new THREE.BoxGeometry(1.8,.5,.08);benchBackG.translate(0,.75,-.22);
const benchMat=new THREE.MeshLambertMaterial({color:0x6a4a30});
const _o=new THREE.Object3D();
function instList(geo,mat,list,parent,sc){if(!list||!list.length)return;const im=new THREE.InstancedMesh(geo,mat,list.length);im.frustumCulled=false;
  list.forEach((it,i)=>{_o.position.set(it.x,it.y,it.z);_o.rotation.set(0,it.rot,0);_o.scale.setScalar(sc||1);_o.updateMatrix();im.setMatrixAt(i,_o.matrix);});parent.add(im);}
TILE_HOOKS.push({build(ti,tj){
  const k=ti+','+tj,L=LAMPS.get(k),B=BENCHES.get(k),Pl=PLANTERS.get(k);if(!L&&!B&&!Pl)return null;
  const g=new THREE.Group();instList(lampPoleG,furnMat,L,g);instList(lampHeadG,lampHeadMat,L,g);
  instList(benchSeatG,benchMat,B,g);instList(benchBackG,benchMat,B,g);
  g.userData.planters=Pl;if(Pl)fillPlanters(g);if(L)lampPools(L,g);
  return g;}});
const planterG=(()=>{const p=new GB();p.box(-.7,0,-.45,.7,.55,.45,0x7a5a42);p.box(-.62,.5,-.37,.62,.56,.37,0x3a2c22);const r=mulberry(3);for(let k=0;k<14;k++){const x=(r()-.5)*1.1,z=(r()-.5)*.6;p.cbox(x,.68+r()*.12,z,.16,.22,.16,[0x5c7a34,0x5c7a34,0xd8503f,0xf0c23a,0xe8e4d8][k%5]);}return p.build();})();
function fillPlanters(g){instList(planterG,furnMat,g.userData.planters,g);}

/* ---------- nature: woods, copses, hedges, walls, moorland rocks (shapes in flora.js) ---------- */
/* Norvale's woods: thick on the valley sides, thinning out to a tree line, with boulders on the open ground */
function*alpItems(ti,tj){const rand=mulberry(ti*92821+tj*68917+7),x0=ti*TILE,z0=tj*TILE,out=[];
  if(x0<LANDS.norvale.x0-2000)return out;
  for(let k=0;k<620;k++){if(k%90===89)yield;const x=x0+rand()*TILE,z=z0+rand()*TILE,q=rand(),rot=rand()*6.28,v=Math.floor(rand()*3),u=rand(),rock=k>=596;
    const h=nvRaw(x,z);if(NVI.ice||h>820)continue;const e=NVI.e;const w=nvTree(x,z,h,.4);if(!rock&&q>w*1.15&&!(q<.035&&h<560))continue;
    if(nvEdge(x,z)<(rock?3:6.5)||!nvClear(x,z,rock?1:4)||PADS_NEAR(x,z,5)||!plotFree(x,z,2.5))continue;const pl=placeOf(x,z);if(!rock&&pl.land&&Math.hypot(x-pl.x,z-pl.z)<pl.R*.92&&q>.10)continue;
    const sl=Math.abs(nvRaw(x+6,z)-h)+Math.abs(nvRaw(x,z+6)-h);if(!rock&&sl>8.4)continue;const y=groundH(x,z);
    if(rock&&nvTrail&&TR.dist(x,z)<4)continue;
    if(rock){const s=.6+u*u*2.6;out.push({kind:'srock',x,y:y-.2,z,rot,v,tint:0,size:s,sy:.6+u*.6,tilt:u*.2});continue;}
    const larch=h>300&&h<640&&u<.16+.3*smooth(420,600,h);out.push({kind:larch?'larch':h+u*70<165?'spruce':'sspruce',x,y:y-.3,z,rot,v,tint:(u-.5)*.5,size:(larch?10:12.5)*(.7+u*.65)*(1-.35*smooth(480,720,h)),sy:1+.15*q});}
  for(const t of NVTREES)if(Math.floor(t.x/TILE)===ti&&Math.floor(t.z/TILE)===tj)out.push({...t,y:groundH(t.x,t.z)-.3});
  stillWood(x0,z0,out);farmWood(x0,z0,out);      /* nvhomes.js, am/alpfarm.js */
  return out;}
function*natureSteps(ti,tj){
  {const L=LANDX.length&&landX(ti*TILE+9,tj*TILE+9);if(L){const q=L.items?L.items(ti,tj):[],l=q&&q.next?yield*q:q;return yield*notHung(l,ti,tj,q=>L.edge&&L.edge(q.x,q.z)<33,L.k==='altanuur'?1:2);}}
  if(tj*TILE<NV_Z)return yield*notHung(yield*alpItems(ti,tj),ti,tj,q=>nvEdge(q.x,q.z)<33,2);
  const rand=mulberry(ti*92821+tj*68917+7),x0=ti*TILE,z0=tj*TILE,out=[];
  const tryAt=(x,z,kind,size,margin)=>{
    const rot=rand()*6.28,k=.8+rand()*.45,v=Math.floor(rand()*3),tint=rand()*2-1;
    if(x<WB.x0-1200||x>WB.x1+1200||z<WB.z0-1200||z>WB.z1)return;
    if(nearRoad(x,z,margin||4)||railDist(x,z)<11)return;
    const pl=placeOf(x,z);if(pl&&Math.hypot(x-pl.x,z-pl.z)<pl.R*.9&&!PARKS.some(pk=>inPoly(x,z,pk.P)))return;
    if(PADS_NEAR(x,z,6)||INDUS.some(a=>inPoly(x,z,a.P)))return;
    const y=groundH(x,z);if(y<2.4||waterLevelAt(x,z)!==null)return;
    if(!plotFree(x,z,1))return;
    out.push({kind,x,y:y-.15,z,rot,v,tint:tint*.6,size:size*k,sy:kind==='rock'?.7+.5*k:1,tilt:kind==='rock'?tint*.2:0});};
  const cx=x0+TILE/2,cz=z0+TILE/2;
  const forest=FORESTS.some(P=>inPoly(cx,cz,P)||P.some(p=>Math.abs(p[0]-cx)<TILE&&Math.abs(p[1]-cz)<TILE)||polyEdgeDist(cx,cz,P)<TILE*.75);
  const moor=MOORS.some(P=>inPoly(cx,cz,P));
  /* woods: spruce and pine in blocks, birch and oak round the edges and along the rides */
  if(forest)for(let k=0;k<1500;k++){const x=x0+rand()*TILE,z=z0+rand()*TILE,F=FORESTS.find(P=>inPoly(x,z,P));if(!F)continue;const e=polyEdgeDist(x,z,F),n=vnoise(x/120,z/120);
    if(e<28)tryAt(x,z,rand()<.5?'birch':rand()<.6?'oak':'bush',rand()<.3?3:9,7);else tryAt(x,z,n<.38?'pine':n>.72&&rand()<.5?'birch':'spruce',10+rand()*4,6.5);}
  if(moor){const n=26+Math.floor(rand()*40);for(let k=0;k<n;k++){const x=x0+rand()*TILE,z=z0+rand()*TILE;if(!MOORS.some(P=>inPoly(x,z,P)))continue;
      const r=rand();tryAt(x,z,r<.42?'rock':r<.8?'gorse':r<.93?'bush':'birch',r<.42?.7+rand()*2.4:r<.93?1.6:5.5,3);
      if(r<.12)for(let q=0;q<4;q++)tryAt(x+rand()*9-4,z+rand()*9-4,'rock',.5+rand()*1.6,3);}}
  else{
    /* farmland: copses on the odd corner, single oaks standing in pasture */
    for(let c=0;c<2;c++){if(rand()<.5)continue;const qx=x0+rand()*TILE,qz=z0+rand()*TILE,n=7+Math.floor(rand()*16),pine=rand()<.2;
      for(let k=0;k<n;k++){const a=rand()*6.28,r=Math.sqrt(rand())*30;tryAt(qx+Math.cos(a)*r,qz+Math.sin(a)*r,pine?'pine':['oak','ash','oak','birch','bush'][Math.floor(rand()*5)],pine?12:rand()<.2?4:10.5,5);}}
    for(let k=0;k<4;k++){const x=x0+rand()*TILE,z=z0+rand()*TILE;if(cropAt(x,z)[5]==='grass')tryAt(x,z,'oak',11,7);}
    if(rand()<.09){const a=rand()*6.28,qx=cx,qz=cz;for(let t=-9;t<9;t++)tryAt(qx+Math.cos(a)*t*11,qz+Math.sin(a)*t*11,'poplar',16,6);}
  }
  /* the wood closes in round Hawthorn Farm's clearing: more trees, planted from their own dice so nothing else moves */
  if(pastureAt&&Math.hypot(cx-pastureAt.x,cz-pastureAt.z)<620){const r=mulberry(ti*31+tj*17+5);for(let k=0;k<2400;k++){const x=x0+r()*TILE,z=z0+r()*TILE,d=Math.hypot(x-pastureAt.x,z-pastureAt.z),q=r(),sz=r(),e=d<84;if(d>250||r()<smooth(170,250,d))continue;
    tryAt(x,z,e?q<.4?'birch':q<.7?'oak':'bush':q<.62?'spruce':q<.82?'pine':'birch',e&&q>.7?2.4:9.5+sz*5,3.4);}}
  /* back gardens and the middles of town blocks: trees and shrubs behind the houses */
  for(const pl of PLACES){if(Math.hypot(cx-pl.x,cz-pl.z)>pl.R+TILE*.7)continue;const n=pl.type==='village'?26:80;
    for(let k=0;k<n;k++){const x=x0+rand()*TILE,z=z0+rand()*TILE,q=rand(),rot=rand()*6.28,sz=q<.3?8+rand()*3:q<.55?7+rand()*2:q<.7?6:1.8+rand();const d=Math.hypot(x-pl.x,z-pl.z);
      if(d>pl.R*.9||PARKS.some(pk=>inPoly(x,z,pk.P))||INDUS.some(a=>inPoly(x,z,a.P))||padsAt(x,z).some(p=>Math.hypot(p.x-x,p.z-z)<p.r+5)||nearRoad(x,z,7)||!plotFree(x,z,5))continue;const y=groundH(x,z);if(y<2.4||waterLevelAt(x,z)!==null)continue;
      out.push({kind:q<.3?'oak':q<.55?'ash':q<.7?'birch':'bush',x,y:y-.15,z,rot,v:k%3,tint:rot/5-.6,size:sz});}}
  /* the middles of the city's blocks are gardens, so they get shrubs, small trees and hedges from their own dice */
  {const pl=PLACES.find(p=>p.type==='city'),R=pl?Math.hypot(cx-pl.x,cz-pl.z):1e9;if(pl&&R<pl.R*.8){const r=mulberry(ti*57+tj*91+3);for(let k=0;k<900;k++){const x=x0+r()*TILE,z=z0+r()*TILE,q=k<420?r():.62+r()*.38,s=r(),rot=r()*6.28;if(PARKS.some(pk=>inPoly(x,z,pk.P))||INDUS.some(a=>inPoly(x,z,a.P))||padsAt(x,z).some(p=>Math.hypot(p.x-x,p.z-z)<p.r+3)||nearRoad(x,z,9)||!plotFree(x,z,3))continue;const y=groundH(x,z);if(y<2.4||waterLevelAt(x,z)!==null)continue;
    out.push({kind:q<.62?'bush':q<.8?'birch':q<.92?'ash':'oak',x,y:y-.15,z,rot,v:k%3,tint:s*2-1,size:q<.62?1.3+s*1.3:6+s*3.5});}}}
  /* parks */
  for(const pk of PARKS){let bx=1e9,bz=1e9,ex=-1e9,ez=-1e9;for(const p of pk.P){bx=Math.min(bx,p[0]);bz=Math.min(bz,p[1]);ex=Math.max(ex,p[0]);ez=Math.max(ez,p[1]);}
    if(ex<x0||bx>x0+TILE||ez<z0||bz>z0+TILE)continue;
    for(let k=0;k<110;k++){const x=bx+(ex-bx)*rand(),z=bz+(ez-bz)*rand(),q=rand();if(x<x0||x>=x0+TILE||z<z0||z>=z0+TILE||!inPoly(x,z,pk.P))continue;
      tryAt(x,z,q<.4?'oak':q<.65?'ash':q<.85?'birch':'bush',q<.85?9:2,4);}}
  return out;
}
/* street trees: a row of small ones along some town streets */
const STREET_TREES=new Map();
for(const r of ROADS){if(r.nv||r.estate||!(r.cls==='street'||r.cls==='pedestrian')||ftab(ROADNO.get(r),3,2)<(r.cls==='pedestrian'?.0:.55))continue;
  for(let i=2;i<r.n-2;i+=3){const p=r.pts[i];if(p.br)continue;for(const s of[-1,1]){const o=r.half+(r.cls==='pedestrian'?-1.7:2.3),x=p.x-p.tz*s*o,z=p.z+p.tx*s*o;const q=roadAt(x,z);if(q&&q.r!==r&&q.d<q.r.half+3||r.cls==='pedestrian'&&across(x,z)||onOtherRoad(x,z,p.y,r,r.cls==='street'?.8:-1))continue;if(SHELL_REQ.some(h=>Math.hypot(h.x-x,h.z-z)<(h.hw?25:17)))continue;
    bucket(STREET_TREES,x,z,{kind:i%2?'ash':'birch',x,y:p.y+.1,z,rot:x,v:i%3,tint:.1,size:6.2+(i%4)*.4});addCirc(x,z,.22);}}}
const _solidTiles=new Set();
TILE_HOOKS.push({*build(ti,tj){
  const k=ti+','+tj,ox=ti*TILE,oz=tj*TILE,items=(yield*natureSteps(ti,tj)).concat(STREET_TREES.get(k)||[]),p=new Plant(),rand=mulberry(ti*13+tj*4517);
  yield;let hn=0;for(const L of yield*hedgeSteps(ti,tj)){if(++hn%5===0)yield;
    if(L.type==='wall')wallRun(p,L.pts,rand);else if(L.type==='fence')fenceRun(p,L.pts);
    else{hedgeRun(p,L.pts,L.road?1.25+rand()*.35:1.5+rand()*.6,L.road?1.1:1.4,rand()<.5?0x4c652e:0x566d33,rand);
      if(L.type==='hedgeT')for(let i=3;i<L.pts.length;i+=5+Math.floor(rand()*9)){const q=L.pts[i];items.push({kind:rand()<.55?'oak':rand()<.6?'ash':'birch',x:q[0]+ox,y:q[1]-.1,z:q[2]+oz,rot:rand()*6,v:Math.floor(rand()*3),tint:rand()-.5,size:7+rand()*4});}}
    if(L.road&&!_solidTiles.has(k))for(let i=1;i<L.pts.length;i++){const a=L.pts[i-1],b=L.pts[i];addRect((a[0]+b[0])/2+ox,(a[2]+b[2])/2+oz,.4,Math.hypot(b[0]-a[0],b[2]-a[2])/2,Math.atan2(b[0]-a[0],b[2]-a[2]));}}
  if(!items.length&&!p.k)return null;
  const g=new THREE.Group();g.position.set(ox,0,oz);yield;yield*plantSteps(items,g,ox,oz);yield;
  if(p.k){const m=new THREE.Mesh(p.build(),floraMat);m.userData.own=true;m.castShadow=GFX.q>=2;g.add(m);}
  if(!_solidTiles.has(k)){_solidTiles.add(k);for(const it of items)if(/rock/.test(it.kind)?it.size>.7:!/bush|gorse/.test(it.kind)&&nearRoad(it.x,it.z,16))addCirc(it.x,it.z,/rock/.test(it.kind)?it.size*.66:.4,it.y-3,it.y+9);}
  g.userData.flora=true;return g;}});
/* industrial yard clutter as one more tile hook */
const YARDT=new Map();for(const b of YARD_BITS)bucket(YARDT,b.x,b.z,b);
TILE_HOOKS.push({build(ti,tj){const l=YARDT.get(ti+','+tj);if(!l)return null;const g=new THREE.Group(),p=new GB(),ox=ti*TILE,oz=tj*TILE;g.position.set(ox,0,oz);
  for(const b of l){p.at(b.x-ox,b.y,b.z-oz,b.rot);BITS[b.name](p,mulberry(Math.floor(b.x)));}
  const m=new THREE.Mesh(p.build(),furnMat);m.userData.own=true;m.castShadow=GFX.q>=2;g.add(m);return g;}});

/* ---------- town name signs where roads come into a place ---------- */
for(const p of PLACES){if(p.land&&LANDS[p.land].ownSigns)continue;
  const seen=[];
  for(const r of ROADS){if(!(r.cls==='a'||r.cls==='dual'||r.cls==='b'||r.cls==='lane'))continue;
    for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i],da=Math.hypot(a.x-p.x,a.z-p.z),db=Math.hypot(b.x-p.x,b.z-p.z),edge=p.R*(p.type==='village'?.9:1.02);
      if((da-edge)*(db-edge)>0)continue;
      if(seen.some(s=>Math.hypot(s.x-b.x,s.z-b.z)<120))continue;seen.push(b);
      /* sign on the left verge, facing traffic coming into town */
      const inward=db<da?1:-1,W0=p.name.length*.58+1.7,f=signFit(r,b.s,inward,W0,1.0,1,1.7),tx=f?-Math.sin(f[4]):b.tx*inward,tz=f?-Math.cos(f[4]):b.tz*inward,lx=tz,lz=-tx,K=f?f[1]:.7,W_=W0*K,off=r.half+1.0+W_/2,x=f?f[2]:b.x+lx*off,z=f?f[3]:b.z+lz*off;
      const t=signBoard(p.name.toUpperCase(),p.land?'#ffffff':'#1b1230',p.land?'#7a2434':'#f3f3f3',W_,1.32*K,1.7,[-W_*.36,W_*.36]);
      const yw=Math.atan2(-tx,-tz);signReg(t,W_,1.32*K,1.7);t.position.set(x,Math.max(signY(x,z,yw,W_,1.6),signY(x,z,yw+Math.PI,W_,1.6)),z);t.rotation.y=yw;scene.add(t);for(const o of[-.36,.36])addCirc(x+lx*W_*o,z+lz*W_*o,.2);}}
}
/* tiles cull as a whole, since the instanced meshes inside them don't */
const _frus=new THREE.Frustum(),_pm=new THREE.Matrix4(),_tb=new THREE.Box3();
const _cwp=new THREE.Vector3();
function cullTileExtras(cam){
  cam.updateMatrixWorld();_pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_frus.setFromProjectionMatrix(_pm);const cp=cam.getWorldPosition(_cwp);ringTick(cp.x,cp.z,cp.y);groveTick(cp.x,cp.z);
  for(const[k,t]of TILES){if(!t.extras)continue;const[ti,tj]=k.split(',').map(Number);
    _tb.min.set(ti*TILE-40,-50,tj*TILE-40);_tb.max.set((ti+1)*TILE+40,LANDX.length&&landX(ti*TILE+9,tj*TILE+9)?Math.max(tj*TILE<NV_Z?1500:0,LANDS[landOf(ti*TILE+9,tj*TILE+9)].top):tj*TILE<NV_Z?1500:330,(tj+1)*TILE+40);
    /* buildings fade into the fog beyond ~1.7 km, trees and lamps sooner, so don't draw them */
    const d=Math.hypot((ti+.5)*TILE-cp.x,(tj+.5)*TILE-cp.z),inView=_frus.intersectsBox(_tb);
    t.extras.forEach((o,i)=>{if(!o)return;o.visible=inView&&(TILE_HOOKS[i]===BUILDING_HOOK||o.userData.flora&&!(FX.ttj>.9&&d>1450)&&(d<2050||tj*TILE>=NV_Z)||o.userData.long||d<1500);if(o.userData.flora&&!o.userData.ring)ringOwn(o);});}
}

/* ---------- blue motorway signs: junctions a kilometre and half a kilometre ahead, and services ---------- */
{
  const mwSign=(lines,sub,badge)=>{const t=lazyTex(640,400,g=>{
    g.fillStyle='#0f4f9e';g.fillRect(0,0,640,400);g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.rect(14,14,612,372);g.stroke();
      g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='left';if(badge){g.fillStyle='#000';g.fillRect(40,40,120,76);g.fillStyle='#fff';g.font='700 56px Rubik, sans-serif';g.textAlign='center';g.fillText(badge,100,82);g.textAlign='left';}
      lines.forEach((l,i)=>{let s=66;g.font='600 '+s+'px Rubik, sans-serif';while(g.measureText(l).width>550)g.font='600 '+(--s)+'px Rubik, sans-serif';g.fillText(l,44,(badge?178:96)+i*78);});
      g.font='600 54px Rubik, sans-serif';g.textAlign='right';g.fillText(sub,596,badge?82:340);});
    const G=new THREE.Group(),p=new GB();for(const x of[-2.2,2.2])p.box(x-.09,-1,-.12,x+.09,6.1,.02,0x8a8f94);p.box(-3.25,2,-.02,3.25,6.1,.03,0x8a8f94);G.add(new THREE.Mesh(p.build(),furnMat));
    const f=new THREE.Mesh(new THREE.PlaneGeometry(6.4,4),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.18}));f.position.set(0,4.05,.045);G.add(f);return G;};
  /* the motorway as one long run of samples, so a sign can be found so many metres back */
  const place=(x,z,dx,dz,back,mk)=>{let best=null,bd=1e9;for(const r of MW)for(let i=0;i<r.n;i++){const d=Math.hypot(r.pts[i].x-x,r.pts[i].z-z);if(d<bd){bd=d;best=[r,i];}}
    let[r,i]=best,left=back;const dir=r.pts[i].tx*dx+r.pts[i].tz*dz>0?-1:1;while(left>0){const j=i+dir;if(j<0||j>=r.n){const e=r.pts[i],o=MW.find(q=>q!==r&&(Math.hypot(q.pts[0].x-e.x,q.pts[0].z-e.z)<4||Math.hypot(q.pts[q.n-1].x-e.x,q.pts[q.n-1].z-e.z)<4));if(!o||o.tunnel)return;return;}left-=8;i=j;}
    const p=r.pts[i];if(r.tunnel||p.br)return;const s=p.tx*dx+p.tz*dz>0?1:-1,tx=p.tx*s,tz=p.tz*s,lx=tz,lz=-tx,X=p.x+lx*19.6,Z=p.z+lz*19.6;const q=roadAt(X,Z);if(q&&q.r!==r&&q.d<q.r.half+3)return;
    const m=mk();m.position.set(X,groundH(X,Z),Z);m.rotation.y=Math.atan2(-tx,-tz);m.scale.setScalar(1.3);signReg(m,8.3,5.2,2.7);scene.add(m);for(const o of[-2.86,2.86])addCirc(X+lx*o,Z+lz*o,.25);};
  for(const j of JUNCS)for(const s of[1,-1]){const dx=j.d[0]*s,dz=j.d[1]*s;const l=j.name.split(/ *[&,\/] */).slice(0,3);
    place(j.P[0],j.P[1],dx,dz,1430,()=>mwSign(l,'1 km','J'+j.n));place(j.P[0],j.P[1],dx,dz,820,()=>mwSign(l,'400 m','J'+j.n));}
  for(const v of SERVICES)place(v.x,v.z,v.dx,v.dz,1250,()=>mwSign([v.name.replace(' Services',''),'Services'],'Fuel · Food · 900 m'));
}
const wallMat2=portalMat.clone();wallMat2.onBeforeCompile=portalMat.onBeforeCompile;wallMat2.customProgramCacheKey=portalMat.customProgramCacheKey;wallMat2.side=THREE.DoubleSide;
/* ---------- retaining walls: wherever a road stands proud of the ground beside it ---------- */
for(const r of ROADS){if(r.tunnel||r.cls==='pad'||r.cls==='track')continue;
  for(let i0=0;i0<r.n-1;i0+=60){const i1=Math.min(r.n-1,i0+60);roadPiece(r.pts,i0,i1,r.half+1,()=>{
    /* a stretch between two samples has a wall if the road's proud at either of them */
    const hi=[];for(let i=i0;i<=i1;i++){const p=r.pts[i];hi.push(!p.br&&p.y-groundH(p.x,p.z)>=.75);}if(!hi.includes(true))return null;
    const pos=[],idx=[];for(const s of[-1,1])for(let k=i0,was=false;k<=i1;k++){const on=hi[k-i0]||hi[k-i0+1]||k>i0&&hi[k-i0-1];if(!on){was=false;continue;}
        const p=r.pts[k],o=s*(r.half+.12),x=p.x-p.tz*o,z=p.z+p.tx*o,lo=Math.min(groundH(x,z),groundH(p.x,p.z))-.6,q=pos.length/3;pos.push(x,p.y+.02,z,x,Math.min(lo,p.y-.3),z);
        if(was&&(hi[k-i0]||hi[k-i0-1]))s>0?idx.push(q-2,q-1,q,q-1,q+1,q):idx.push(q-2,q,q-1,q-1,q,q+1);was=true;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return new THREE.Mesh(g,wallMat2);});}}
/* ---------- crash barriers: steel beams on posts, wherever there's a drop beside the road, and round the roundabouts up over the motorways ---------- */
for(const r of ROADS){if(r.land?r.cls!=='roundabout':r.nv||r.tunnel||!['motorway','dual','a','b','lane','ring','slip','roundabout'].includes(r.cls))continue;const P=r.pts,H=r.wide||r.half;
  for(let i0=0;i0<r.n-1;i0+=60){if(r.pave&&r.pave[i0/60])continue;const i1=Math.min(r.n-1,i0+60);let solid=false;roadPiece(P,i0,i1,H+2,()=>{const h=new GB();
    for(const s of[-1,1]){const at=(p,o,y)=>[p.x-p.tz*s*(H+o)-P[i0].x,p.y+y,p.z+p.tx*s*(H+o)-P[i0].z],quad=(A,B,C,D,c)=>s>0?h.quad(A,B,C,D,c):h.quad(B,A,D,C,c);
      const need=[];for(let i=i0-2;i<=i1+2;i++){const p=P[i];if(!p||p.br||p.pp&(s>0?1:2)){need.push(false);continue;}const g=e=>p.y-groundH(p.x-p.tz*s*(H+e),p.z+p.tx*s*(H+e));need.push(g(2.2)>1.7||g(6)>2.7||g(11)>5);}
      const f=[];for(let i=i0;i<=i1;i++){const k=i-i0+2,p=P[i];f.push(!p.br&&!(p.pp&(s>0?1:2))&&(need[k]||need[k-1]||need[k+1]||need[k-2]||need[k+2]));}
      for(let i=i0;i<i1;i++){if(!f[i-i0])continue;let j=i;while(j<i1&&f[j+1-i0])j++;
        /* it stops for whatever road comes in */
        for(const L of edgeRuns(P,i,j,p=>{const x=p.x-p.tz*s*(H+1.4),z=p.z+p.tx*s*(H+1.4),q=roadAt(x,z,p.y);return!(q&&q.r!==r&&q.d<q.r.half+1&&Math.abs(q.y-p.y)<3);}))for(let k=1;k<L.length;k++){const a=L[k-1],b=L[k];
          for(const[y0,y1,o]of[[.45,.56,.86],[.56,.68,.92],[.68,.80,.86]]){quad(at(b,o===.86&&y0>.6?.92:.86,y0),at(a,o===.86&&y0>.6?.92:.86,y0),at(a,o,y1),at(b,o,y1),0xaab0b5);quad(at(a,.97,y0),at(b,.97,y0),at(b,.97,y1),at(a,.97,y1),0x7d848b);}
          const n=Math.max(1,Math.round((b.s-a.s)/4));for(let q=0;q<n+(k===L.length-1);q++){const t=q/n,c=at({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t),tx:lerp(a.tx,b.tx,t),tz:lerp(a.tz,b.tz,t)},1.03,0);h.box(c[0]-.06,c[1]-.7,c[2]-.06,c[0]+.06,c[1]+.74,c[2]+.06,0x7a8087);}
          if(!solid){const o=s*(H+.95),ax=a.x-a.tz*o,az=a.z+a.tx*o,bx=b.x-b.tz*o,bz=b.z+b.tx*o;addRect((ax+bx)/2,(az+bz)/2,.16,Math.hypot(bx-ax,bz-az)/2+.1,Math.atan2(bx-ax,bz-az),Math.min(a.y,b.y)-2.5,Math.max(a.y,b.y)+3);}}
        i=j;}}
    solid=true;if(!h.k)return null;const m=new THREE.Mesh(h.build(),furnMat);m.position.set(P[i0].x,0,P[i0].z);m.receiveShadow=true;return m;});}}
/* the green mounds in the middle of the roundabouts over the motorways */
for(const p of PADS)if(p.isle)roadPiece([p],0,0,p.isle,()=>{const pos=[],col=[],aF=[],nor=[],idx=[],n=36,M=5;for(let k=0;k<=M;k++)for(let i=0;i<=n;i++){const d=p.isle*k/M,a=i/n*6.2832,x=Math.cos(a)*d,z=Math.sin(a)*d,h=isleH(p,d),c=colourAt(p.x+x,p.z+z,h,0);pos.push(x,h,z);col.push(c.r,c.g,c.b);aF.push(0);const l=.9*d/(p.isle*p.isle);nor.push(Math.cos(a)*l,1,Math.sin(a)*l);if(k&&i){const q=k*(n+1)+i;idx.push(q,q-1,q-n-2,q,q-n-2,q-n-1);}}
  const g=new THREE.BufferGeometry();for(const[k,A,s]of[['position',pos,3],['normal',nor,3],['color',col,3],['aF',aF,1]])g.setAttribute(k,new THREE.Float32BufferAttribute(A,s));g.setIndex(idx);const m=new THREE.Mesh(g,terrainMat);m.position.set(p.x,0,p.z);m.receiveShadow=true;return m;});
buildSkyline();
