/* ---------- places on the map: icons, the nearest of each kind, and the big map ----------
   placeList() is worked out once, the first time anything asks: every walk-in building worth finding, plus
   services, loose pumps and harbours. Each has {k, kinds, name, x, z, way}; way is the waypoint object that
   goes into MSG.way, on the road side of the door. New SHELLS types only need a line in PLK. */
const PLK={
  depot:{name:'Depots',near:'Depot',col:'#ffb347',fg:'#1b1230',pri:9},
  harbour:{name:'Harbours',near:'Harbour',col:'#3f7fd8',fg:'#fff',pri:8},
  fuel:{name:'Service stations',near:'Fuel',col:'#5fe3ff',fg:'#0f2433',pri:7},
  track:{name:'Racetrack',near:'Racetrack',col:'#f4f1e6',fg:'#14101f',pri:6},
  hotel:{name:'Hotels',near:'Hotel',col:'#8a5fe0',fg:'#fff',pri:5},
  garage:{name:'Garages',near:'Garage',col:'#d8483a',fg:'#fff',pri:4},
  bank:{name:'Bank',near:'Bank',col:'#2a9a6a',fg:'#fff',pri:3},
  mall:{name:'Shops',near:'Shops',col:'#1f8f8a',fg:'#fff',pri:5},
  cafe:{name:'Cafés',near:'Café',col:'#a8623a',fg:'#fff',pri:2},
  games:{name:'Game shops',near:'Games',col:'#ff5fa8',fg:'#2a0c1c',pri:1}};
const NEAR_ORDER=['cafe','fuel','garage','depot','mall','games','harbour','bank','hotel','track'];
/* the pictures, in a 24 by 24 box: f filled, s stroked, c cut back out in the background colour */
const PLG={
  depot:{f:'M4 7h16v12H4z',c:'M10.3 7h3.4v5.6l-1.7-1.3-1.7 1.3z'},
  harbour:{s:'M12 8v12M8 11h8M4.6 13.6c.4 4 3.4 6.4 7.4 6.4s7-2.4 7.4-6.4M14.2 5.6a2.2 2.2 0 1 1-4.4 0a2.2 2.2 0 1 1 4.4 0'},
  fuel:{f:'M5 4h9v16H5zM3.8 18.6h11.4V21H3.8z',c:'M7 6.4h5v4H7z',s:'M14 12h1.6c1 0 1.4.6 1.4 1.4V16a1.6 1.6 0 0 0 3.2 0V9l-2.7-2.8'},
  track:{s:'M5.4 3v18.4',f:'M6.4 4h3.5v3.4h3.5V4h3.5v3.4h3.5v3.4h-3.5v3.4h-3.5v-3.4H9.9v3.4H6.4v-3.4h3.5V7.4H6.4zM13.4 7.4v3.4h3.5V7.4zM16.9 14.2v-3.4h3.5v3.4z'},
  hotel:{s:'M3.8 5.5V19M3.8 16h16.4v3M20.2 16v-2.6c0-1.7-1.2-2.9-2.9-2.9h-6.1V16',f:'M9.4 12.6a1.9 1.9 0 1 1-3.8 0a1.9 1.9 0 1 1 3.8 0'},
  garage:{f:'M20.3 7.4l-3.4 3.3-3-.7-.7-3 3.3-3.4a5.4 5.4 0 0 0-7 7L3.7 16.4a2.5 2.5 0 0 0 0 3.6l.3.3a2.5 2.5 0 0 0 3.6 0l5.8-5.8a5.4 5.4 0 0 0 6.9-7.1z'},
  bank:{s:'M16.6 7.6c-.8-1.9-2.3-2.8-4-2.8-2.6 0-4.1 1.8-4.1 4.2 0 3.2 1.4 4.8 0 8.4-.3.8-.8 1.4-1.5 1.8h10.4M6.4 12.6h7.4'},
  mall:{f:'M4.6 8.4h14.8l1 11.6H3.6z',s:'M8.6 10.6V7.4a3.4 3.4 0 0 1 6.8 0v3.2'},
  cafe:{f:'M4.5 9h12v5.2a4.8 4.8 0 0 1-4.8 4.8H9.3a4.8 4.8 0 0 1-4.8-4.8z',s:'M16.5 10.6h1.3a2.3 2.3 0 0 1 0 4.6h-1.5M8.4 3.6v2.6M12.6 3.6v2.6'},
  games:{f:'M7.4 7h9.2c2.8 0 4.4 2 4.9 4.8l.6 3.6c.4 2.8-2.7 3.9-4.4 1.9L15.6 15H8.4l-2.1 2.3c-1.7 2-4.8.9-4.4-1.9l.6-3.6C3 9 4.6 7 7.4 7z',c:'M7.2 8.8h1.7v1.5h1.5V12H8.9v1.5H7.2V12H5.7v-1.7h1.5zM17 10a1.1 1.1 0 1 1-2.2 0a1.1 1.1 0 1 1 2.2 0M19.2 12.2a1.1 1.1 0 1 1-2.2 0a1.1 1.1 0 1 1 2.2 0'}};
PLK.zoo={name:'Zoo',near:'Zoo',col:'#d8743a',fg:'#fff6e0',pri:5.6};PLG.zoo={f:'M12 11.500c2.800 0 5.200 2.700 5.200 5.200 0 1.900-1.500 2.800-3 2.500-.9-.2-1.500-.4-2.200-.4s-1.300.2-2.200.4c-1.500.3-3-.6-3-2.500 0-2.500 2.400-5.200 5.200-5.200zM5.300 9.200c1.200-.3 2.300.8 2.600 2.200s-.3 2.700-1.500 3-2.300-.8-2.600-2.200.3-2.700 1.500-3zM18.700 9.200c1.200.3 1.800 1.600 1.500 3s-1.400 2.500-2.600 2.200-1.800-1.600-1.500-3 1.400-2.500 2.600-2.200zM9.400 4.600c1.300-.1 2.300 1.200 2.400 2.800s-.7 2.900-2 3-2.300-1.200-2.400-2.800.7-2.900 2-3zM14.600 4.600c1.300.1 2.100 1.400 2 3s-1.100 2.900-2.400 2.800-2.100-1.400-2-3 1.100-2.900 2.400-2.800z'};NEAR_ORDER.push('zoo');
PLK.club={name:'Club',near:'Club',col:'#6a2fd0',fg:'#fff',pri:3};
PLG.club={f:'M9.2 17.2a2.9 2.4 0 1 1-1.8-2.2V5.9l11-2.4v11.6a2.9 2.4 0 1 1-1.8-2.2V7.6L9.2 9.2z'};
NEAR_ORDER.splice(NEAR_ORDER.indexOf('hotel'),0,'club');
PLK.embassy={name:'Embassy',near:'Embassy',col:'#8a2a3a',fg:'#f0d060',pri:4.5};
PLG.embassy={s:'M6 3.4v17.600',f:'M7.400 4.600c2.200-1.200 4.200-1.200 6.200 0s4 1.200 6.200 0v9c-2.200 1.200-4.200 1.200-6.200 0s-4-1.200-6.200 0z',c:'M11.500 3.900h3.600v10.400h-3.600z'};
NEAR_ORDER.splice(NEAR_ORDER.indexOf('hotel'),0,'embassy');
PLK.home={name:'Homes',near:'Homes',col:'#b5603c',fg:'#fff3d8',pri:3.5};
PLK.myhome={name:'Your home',near:'Home',col:'#ffd84a',fg:'#7c2f2a',pri:8.5};
PLG.home={f:'M12 3.6l9 7.6-1.500 1.800-1.700-1.400V20H6.200v-8.400l-1.700 1.400L3 11.200z',c:'M10.200 14h3.600v6h-3.600z'};
PLG.myhome={f:'M12 20.600C5.600 16.200 3.200 12.800 3.200 9.300a4.500 4.500 0 0 1 8.800-1.400a4.500 4.500 0 0 1 8.800 1.400c0 3.500-2.400 6.900-8.800 11.300z'};
NEAR_ORDER.push('home','myhome');
PLK.bikes={name:'Motorcycle shops',near:'Bike shop',col:'#24443c',fg:'#ffd98a',pri:3.2};
PLG.bikes={s:'M8.6 15.6a3.4 3.4 0 1 1-6.800 0a3.400 3.400 0 1 1 6.800 0M22.200 15.600a3.400 3.400 0 1 1-6.800 0a3.400 3.400 0 1 1 6.800 0M5.200 15.600h6l4-5.400H9.400M18.800 15.600L15.800 7.200h-2.400',f:'M8.600 9.200h6.800l-2.200 3.400H9.800z'};
NEAR_ORDER.splice(NEAR_ORDER.indexOf('garage')+1,0,'bikes');
PLK.station={name:'Stations',near:'Station',col:'#7a1f2e',fg:'#f3e7c8',pri:6.5};
PLG.station={f:'M8 3.600h8c1.700 0 2.800 1.100 2.800 2.800v8c0 1.700-1.100 2.800-2.800 2.800H8c-1.700 0-2.800-1.100-2.800-2.800v-8c0-1.700 1.100-2.800 2.800-2.800z',s:'M8.600 17.600L6.200 20.800M15.400 17.600l2.400 3.200',c:'M7.400 6.200h9.200v4.200H7.400zM7.600 13h2.200v2H7.600zM14.200 13h2.200v2h-2.200z'};
NEAR_ORDER.splice(NEAR_ORDER.indexOf('harbour'),0,'station');
PLK.ski={name:'Ski slope',near:'Ski slope',col:'#2f7fd0',fg:'#fff',pri:5.2};
PLG.ski={f:'M17.400 5.400a2 2 0 1 1-4 0a2 2 0 1 1 4 0',s:'M3.600 15.200L19.600 21.200M13 9.200L9.400 12.200L13.600 14.600L11.600 18.200M13 9.200L16.600 11.600L19.400 10.600M9.600 8.200L18.400 14.800'};
NEAR_ORDER.splice(NEAR_ORDER.indexOf('hotel'),0,'ski');
PLK.sled={name:'Sled dogs',near:'Sled dogs',col:'#c4501e',fg:'#fff',pri:5.1};
PLG.sled={f:'M12 11.400c2.600 0 5.400 3.200 5.400 5.600c0 1.900-1.400 2.700-2.800 2.700c-1.100 0-1.700-.5-2.600-.5s-1.500.5-2.600.5c-1.400 0-2.800-.8-2.800-2.700c0-2.400 2.800-5.600 5.400-5.600zM6.600 10.400a2.100 2.600 0 1 1-4.200 0a2.100 2.600 0 1 1 4.200 0M11.200 6.400a2.100 2.700 0 1 1-4.200 0a2.100 2.700 0 1 1 4.200 0M17 6.400a2.100 2.700 0 1 1-4.200 0a2.100 2.700 0 1 1 4.200 0M21.600 10.400a2.100 2.600 0 1 1-4.200 0a2.100 2.600 0 1 1 4.200 0'};
NEAR_ORDER.splice(NEAR_ORDER.indexOf('hotel'),0,'sled');
PLK.fair={name:'Theme park',near:'Theme park',col:'#f2902c',fg:'#23406e',pri:6.2};
PLG.fair={s:'M19.200 11a7.200 7.200 0 1 1-14.400 0a7.200 7.200 0 1 1 14.400 0M12 11L7.800 20.600M12 11L16.200 20.600M12 3.800v14M4.800 11h14.400',f:'M13.800 11a1.800 1.800 0 1 1-3.600 0a1.800 1.800 0 1 1 3.600 0'};
NEAR_ORDER.push('fair');
const _pls=new Map();
/* one icon as a little canvas, px across, kept for next time */
function plcSprite(k,px){px=Math.round(px);const id=k+px;let c=_pls.get(id);if(c)return c;const K=PLK[k],G=PLG[k];c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');g.scale(px/32,px/32);
  g.fillStyle='#0c0a1d';g.beginPath();g.roundRect?g.roundRect(0,0,32,32,10):g.rect(0,0,32,32);g.fill();g.fillStyle=K.col;g.beginPath();g.roundRect?g.roundRect(2,2,28,28,8):g.rect(2,2,28,28);g.fill();
  g.translate(4,4);g.fillStyle=g.strokeStyle=K.fg;g.lineWidth=2.5;g.lineCap=g.lineJoin='round';if(G.f)g.fill(new Path2D(G.f));if(G.s)g.stroke(new Path2D(G.s));if(G.c){g.fillStyle=K.col;g.fill(new Path2D(G.c));}
  _pls.set(id,c);return c;}
function drawPlaceIcon(g,k,x,y,size,dpr){g.drawImage(plcSprite(k,size*(dpr||1)),x-size/2,y-size/2,size,size);}

let _plc=null;
function placeList(){
  if(_plc)return _plc;const L=[];
  /* on the road side of the door, or the nearest bit of car park or road if that's a walk away */
  const way=(name,type,x,z,y)=>{const l=locate(x,z);if(l&&l.d>25){const p=roadPointAt(l.e.r,l.s);x=p.x;z=p.z;y=p.y;}return{name,type,x,z,y};};
  const at=(n,x,z)=>{const t=placeOf(x,z).name;return n.includes(t)?n:n+', '+t;};
  const add=(k,name,x,z,w,kinds)=>L.push({k,kinds:kinds||[k],name,x,z,way:w});
  for(const s of SHELLS){const t=s.al==='inn'?'hotel':s.type,l=s.loc;if(!PLK[t]||t==='cafe'&&l&&l.type==='services')continue;
    if(t==='depot'&&l)add(t,s.name,s.x,s.z,l);else if(t==='hotel'&&l&&l.x!==undefined)add(t,s.name,s.x,s.z,l);else if(t==='track'){if(TRKLOC)add(t,TRKLOC.name,TRKLOC.x,TRKLOC.z,TRKLOC);}
    else{const n=l&&l.type==='track'?s.name:at(s.name,s.x,s.z);const m=/^(Lanshu|Halumeca) Motors/.test(s.name)?'bikes':t;add(m,n,s.x,s.z,way(n,m,s.fx+s.ox*3,s.fz+s.oz*3,s.y),m===t?null:['bikes','garage']);}}   /* two garages that sell motorcycles as well */
  /* their own waypoints (not type 'services'), because those clear themselves if your tank's fairly full */
  for(const l of LOCS)if(l.type==='services')add('fuel',l.name,l.x,l.z,{name:l.name,type:'fuel',x:l.x,z:l.z,y:l.y},['fuel','cafe']);
  for(const p of PUMPS)if(!L.some(q=>q.k==='fuel'&&Math.hypot(q.x-p.x,q.z-p.z)<120)){const q=QUAYS.find(q=>Math.hypot(q.x-p.x,q.z0-p.z)<200),n=(q?q.name+' harbour':placeOf(p.x,p.z).name)+' pump';add('fuel',n,p.x,p.z,way(n,'fuel',p.x,p.z,surfaceH(p.x,p.z)));}
  for(const q of QUAYS){const n=q.name+' Harbour';add('harbour',n,q.x,q.z0,{name:n,type:'harbour',x:q.x,z:q.z0,y:QUAY_H});}
  if(typeof STNS!=='undefined')for(const S of STNS)if(S.road&&S.x!==undefined){const p=S.road.pts[S.road.n-1];add('station',S.name+' Station',S.x,S.z,{name:S.name+' Station',type:'station',x:p.x,z:p.z,y:p.y},['station','cafe']);}
  homePlaces(add,way);skiPlaces(add,way);sledPlaces(add,way);horsePlaces(add,way);nvPlaces(add,way);dmLifePlaces(add,way);thLifePlaces(add,way);trailPlaces(add,way);shearPlaces(add,way);grubPlaces(add,way);alpPlaces(add,way);for(const j of JOBS_)if(j.place)j.place(add,way);
  if(LANDS.dalmalio)add('fair','Festamar',43600,-8300,{name:'Festamar',type:'fair',x:43600,z:-8512,y:9});   /* js/dmpark.js */
  if(LANDS.altanuur)alPlaces(add,way);
  if(LANDS.yunhai)yuPlaces(add,way);      /* js/am/yunhai.js */
  if(LANDS.tortanya)ttPlaces(add,way);      /* js/am/tortanya.js */
  L.sort((a,b)=>PLK[b.k].pri-PLK[a.k].pri);return _plc=L;
}
const destPlace=d=>d?placeList().find(p=>p.way===d)||placeList().find(p=>Math.hypot(p.way.x-d.x,p.way.z-d.z)<3)||null:null;
const placeKinds=()=>NEAR_ORDER.filter(k=>placeList().some(p=>p.kinds.includes(k)));

/* ---------- waypoints you set yourself. The job comes back by itself, since gpsDest falls back to it ---------- */
const WAYP={mine:null,back:null,kind:null,msg:'',msgT:0};
function setWay(w,kind){if(MSG.way&&MSG.way!==WAYP.mine&&MSG.way!==w)WAYP.back=MSG.way;WAYP.mine=w;WAYP.kind=kind||null;WAYP.msg='';MSG.way=w;}
function clearWay(){const m=WAYP.mine;MSG.way=null;WAYP.msg='';if(m)wayTick();}
/* tidy up once a waypoint has gone, and put back one Maud had set for a job she's holding */
function wayTick(){const w=MSG.way,m=WAYP.mine;if(!m)return;
  if(w===m&&w.type==='harbour'&&(P.v<6&&Math.hypot(w.x-bodyX(),w.z-bodyZ())<50||onQuay(bodyX(),bodyZ())&&Math.hypot(w.x-bodyX(),w.z-bodyZ())<200))MSG.way=null;
  if(MSG.way!==m){const b=WAYP.back;WAYP.mine=WAYP.back=WAYP.kind=null;if(!MSG.way&&b&&!P.job&&(MSG.held&&MSG.held.from===b||MSG.step===3))MSG.way=b;}}
/* ---------- routes across a gap ----------
   Not every road joins the rest (Aldbury's own streets have no road out to the ring road), so when there's no way
   through, route along the main network and cover the gap at either end in a straight line. */
let _main=null;
function mainRoads(){if(_main)return _main;const seen=new Set();let best=[];for(const n of GNODES){if(seen.has(n))continue;const c=[],st=[n];seen.add(n);while(st.length){const q=st.pop();c.push(q);for(const e of q.out)for(const m of[e.a,e.b])if(!seen.has(m)){seen.add(m);st.push(m);}}if(c.length>best.length)best=c;}
  const S=new Set(best);return _main=ROADS.filter(r=>r.cls!=='track'&&r.cls!=='motorway'&&r.cls!=='slip'&&r.edges&&r.edges.some(e=>S.has(e.a)));}
function locateMain(x,z){let b=null,bd=1e12;for(const r of mainRoads()){const q=r.bb,ex=Math.max(q[0]-x,x-q[1],0),ez=Math.max(q[2]-z,z-q[3],0);if(ex*ex+ez*ez>=bd)continue;for(let i=0;i<r.n;i+=2){const p=r.pts[i],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b={r,s:p.s};}}}
  return b&&{e:edgeAt(b.r,b.s),s:b.s,d:Math.sqrt(bd)};}
const _dm2=new Map();
/* {rt, from, gap}: gap is how far the destination is from where the route stops, when that's worth mentioning */
function legalWay(from,dest){if(!from||P.foot)return null;const to=destLoc(dest);if(!to)return null;const S=typeof RESTS==='undefined'?null:RESTS.find(S=>S.big&&(S.way===dest||S.fuel&&S.fuel===dest.name)),r=from.e.r;let dir=0;
  if(bigRoad(r)&&from.d<16){const p=roadPointAt(r,from.s);dir=-Math.sin(P.yaw)*p.tx-Math.cos(P.yaw)*p.tz>=0?1:-1;}
  if(!dir&&!S)return null;return findRouteLegal({...from,dir},S?{...to,dir:S.e}:to);}
function routeFor(from,dest,x,z){let rt=legalWay(from,dest)||findRoute(from,destLoc(dest));if(rt||!from)return{rt,from,gap:0};
  if(!_dm2.has(dest))_dm2.set(dest,locateMain(dest.x,dest.z));const a=locateMain(x,z),b=_dm2.get(dest),l=destLoc(dest);
  for(const[f,t]of[[from,b],[a,l],[a,b]])if(f&&t&&(rt=findRoute(f,t)))return{rt,from:f,gap:t===b?b.d:0};
  return{rt:null,from,gap:0};}
/* the nearest by road. A road is never shorter than a straight line, so stop once the straight lines are longer than the best road */
function nearestPlace(kind){const bx=bodyX(),bz=bodyZ(),l=placeList().filter(p=>p.kinds.includes(kind)&&!visaBars(p.x,p.z)).map(p=>({p,s:Math.hypot(p.way.x-bx,p.way.z-bz)})).sort((a,b)=>a.s-b.s);if(!l.length)return null;
  if(l[0].s<32)return{p:l[0].p,d:l[0].s,here:true};
  const from=locate(bx,bz,P.foot?undefined:P.pos.y);let best=null;
  for(const q of l.slice(0,8)){if(best&&q.s>=best.d)break;const r=routeFor(from,q.p.way,bx,bz);if(!r.rt)continue;const d=r.rt.dist+r.from.d+r.gap;if(!best||d<best.d)best={p:q.p,d};}
  return best||{p:l[0].p,d:l[0].s*1.4};}
function goNearest(kind){const n=nearestPlace(kind);if(!n)return;if(n.here){WAYP.msg=n.p.name+' is right here';WAYP.msgT=performance.now()+4000;}else setWay(n.p.way,kind);phoneT=0;drawBigMap();}
const wayName=d=>d.name+(d.type==='town'?' depot':'');
const kmText=m=>m<950?Math.max(10,Math.round(m/10)*10)+' m':(m/1000).toFixed(1)+' km';

/* shops next door to each other: slide an icon away from the one it would cover, or null if that takes it too far */
function sideStep(a,b,out,S){const D=S*1.12,a0=a,b0=b;for(let t=0;t<5;t++){const q=out.find(o=>Math.hypot(o[0]-a,o[1]-b)<D*.98);if(!q)return Math.hypot(a-a0,b-b0)<S*2?[a,b]:null;let dx=a-q[0],dy=b-q[1],l=Math.hypot(dx,dy);if(l<.5){dx=l=1;dy=0;}a=q[0]+dx/l*D;b=q[1]+dy/l*D;}return null;}

/* ---------- icons on the bike's GPS ---------- */
function drawGpsIcons(g,T,cx,cz,R,dest){const S=30,out=[],dp=destPlace(dest);
  const put=(p,x,z,ring)=>{let[a,b]=T(x,z);if(a<-S||a>256+S||b<56-S||b>222+S)return;const q=sideStep(a,b,out,S);if(!q)return;[a,b]=q;out.push(q);
    if(ring){g.fillStyle='#7cf2a0';g.beginPath();g.roundRect?g.roundRect(a-S/2-5,b-S/2-5,S+10,S+10,13):g.rect(a-S/2-5,b-S/2-5,S+10,S+10);g.fill();}drawPlaceIcon(g,p.k,a,b,S);};
  if(dp)put(dp,dest.x,dest.z,true);
  for(const p of placeList()){if(p===dp||Math.abs(p.x-cx)>R||Math.abs(p.z-cz)>R)continue;put(p,p.x,p.z,false);}
  return!!dp;}

/* ---------- everything on top of the roads, for both flat maps ----------
   u: canvas pixels to a pixel on screen. o: {icon size, dpr, hide:Set, hits:[]} */
function drawMarks(g,T,sc,Wd,Ht,u,o){
  drawTrails(g,T,sc,u);
  const ms=sc*u,dest=gpsDest(),dp=destPlace(dest),S=o.icon*u,boxes=[],hits=o.hits,F=(w,px)=>w+' '+px*u+'px Rubik, sans-serif';
  if(dest){gpsRoute(dest);if(GPSR.pts){drawRouteLine(g,T,6.5*u,'#0c0a1d');drawRouteLine(g,T,3.6*u,'#7cf2a0');}else{const[a,b]=T(bodyX(),bodyZ()),[c,d]=T(dest.x,dest.z);g.strokeStyle='#5fe3ff';g.lineWidth=2*u;g.setLineDash([6*u,5*u]);g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.setLineDash([]);}}
  g.textAlign='center';g.lineJoin='round';
  /* where the place names go, so small icons keep off them */
  const names=[];for(const pl of PLACES){if(pl.type==='village'&&ms>70)continue;const px=pl.type==='city'?o.name:pl.type==='town'?o.name*.85:o.name*.72,[a,b]=T(pl.x,pl.z);g.font=F('800',px);const w=g.measureText(pl.name).width/2,y=b-Math.max(pl.R/sc,S*.75)-4*u;
    if(a<-w||a>Wd+w||y<0||y>Ht+20*u)continue;names.push([pl.name,a,y,px]);boxes.push([a-w,y-px*u,a+w,y+3*u]);}
  const nb=boxes.length,hit=(b,n)=>{for(let i=n||0;i<boxes.length;i++){const q=boxes[i];if(b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1])return true;}return false;};
  if(ms<14)for(const j of JUNCS){const[a,b]=T(j.P[0],j.P[1]);if(a<0||a>Wd||b<0||b>Ht)continue;g.fillStyle='#4a7fd8';g.fillRect(a+6*u,b-15*u,22*u,14*u);g.fillStyle='#fff';g.font=F('800',10);g.fillText('J'+j.n,a+17*u,b-4.5*u);}
  const least=o.all?0:ms>90?6:ms>45?5:ms>18?5:0,shown=[],spots=[];
  const put=(p,x,z,ring)=>{let[a,b]=T(x,z);if(a<-S||a>Wd+S||b<-S||b>Ht+S)return;if(ms<12){const q=sideStep(a,b,spots,S);if(!q)return;if(q[0]!==a||q[1]!==b){g.strokeStyle='#0c0a1d';g.lineWidth=2*u;g.beginPath();g.moveTo(a,b);g.lineTo(q[0],q[1]);g.stroke();}[a,b]=q;spots.push(q);}const h=S*.43,bx=[a-h,b-h,a+h,b+h];if(!ring&&ms>=12&&hit(bx,PLK[p.k].pri>5?nb:0))return;boxes.push(bx);shown.push([p,a,b]);if(hits)hits.push([p,a,b]);
    if(ring){const r=S/2+3*u;g.fillStyle='#7cf2a0';g.beginPath();g.roundRect?g.roundRect(a-r,b-r,r*2,r*2,r*.62):g.rect(a-r,b-r,r*2,r*2);g.fill();}drawPlaceIcon(g,p.k,a,b,S,o.dpr);};
  if(dp)put(dp,dp.x,dp.z,true);else if(dest){const[a,b]=T(dest.x,dest.z);g.strokeStyle='#7cf2a0';g.lineWidth=3*u;g.beginPath();g.arc(a,b,9*u,0,7);g.stroke();}
  for(const p of placeList())if(p!==dp&&PLK[p.k].pri>=least&&!(o.hide&&o.hide.has(p.k)))put(p,p.x,p.z,false);
  if(ms<9){g.font=F('700',o.label);g.lineWidth=3*u;g.strokeStyle='rgba(12,10,29,.9)';for(const[p,a,b]of shown){const w=g.measureText(p.name).width/2,y=b+S/2+o.label*u,bx=[a-w,y-o.label*u+u,a+w,y+2*u];if(hit(bx))continue;boxes.push(bx);g.strokeText(p.name,a,y);g.fillStyle='#fff';g.fillText(p.name,a,y);}}
  g.strokeStyle='rgba(12,10,29,.85)';g.lineWidth=3.5*u;for(const[n,a,y,px]of names){g.font=F('800',px);g.strokeText(n,a,y);g.fillStyle='#f4efdf';g.fillText(n,a,y);}
  if(P.foot){const[a,b]=T(P.pos.x,P.pos.z);g.fillStyle='#ff5fa8';g.strokeStyle='#0c0a1d';g.lineWidth=1.5*u;g.beginPath();g.arc(a,b,4.5*u,0,7);g.fill();g.stroke();}
  drawPins(g,T,u*1.05);drawMates(g,T,Wd,Ht,true);
  {const[a,b]=T(bodyX(),bodyZ()),h=P.foot?FT.yaw:P.yaw;g.save();g.translate(a,b);g.rotate(-h);g.scale(u*.72,u*.72);g.fillStyle='#fff';g.strokeStyle='#0c0a1d';g.lineWidth=4;g.beginPath();g.moveTo(0,-14);g.lineTo(10,11);g.lineTo(0,6);g.lineTo(-10,11);g.closePath();g.stroke();g.fill();g.restore();}
  /* scale bar */
  {let m=100;for(const q of[200,500,1000,2000,5000,10000])if(q/sc<=(o.bar||80)*u)m=q;const len=m/sc,y=Ht-10*u;g.fillStyle='rgba(12,10,29,.8)';g.fillRect(6*u,y-13*u,len+12*u,19*u);g.fillStyle='#fff';g.fillRect(12*u,y,len,2*u);g.font=F('700',9.5);g.textAlign='left';g.fillText(m>=1000?m/1000+' km':m+' m',12*u,y-3*u);}
}

/* ---------- the phone's GPS app: nearest buttons and where you're headed ---------- */
function iconImg(k,px){const c=document.createElement('canvas');c.width=c.height=px*2;c.style.cssText='width:'+px+'px;height:'+px+'px;flex:none';c.getContext('2d').drawImage(plcSprite(k,px*2),0,0);return c;}
let _gpk='';
function gpsPanel(){
  const el=$('phNear');if(!el.firstChild)for(const k of placeKinds()){const b=document.createElement('button');b.type='button';b.dataset.near=k;b.setAttribute('aria-label','Nearest '+PLK[k].near.toLowerCase());b.append(iconImg(k,17),document.createTextNode(PLK[k].near));el.append(b);}
  const d=gpsDest();if(WAYP.msg&&performance.now()>WAYP.msgT)WAYP.msg='';
  const top=WAYP.msg||(d?wayName(d):'Nowhere set'),sub=WAYP.msg?'':d?kmText(routeDist(d))+(MSG.way?WAYP.kind&&MSG.way===WAYP.mine?' · nearest '+PLK[WAYP.kind].near.toLowerCase():'':P.job?' · your delivery':' · their delivery'):'Pick one below, or use the full map';
  const key=top+'|'+sub+'|'+!!MSG.way+WAYP.kind+!!WAYP.msg;if(key===_gpk)return;_gpk=key;
  $('phWayN').textContent=top;$('phWayS').textContent=sub;$('phWayX').hidden=!MSG.way||!!WAYP.msg;
  for(const b of el.children){const on=!!MSG.way&&MSG.way===WAYP.mine&&b.dataset.near===WAYP.kind;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);}
}
$('phM').addEventListener('click',e=>{const n=e.target.closest('[data-near]');if(n){goNearest(n.dataset.near);return;}
  if(e.target.closest('#phWayX')){clearWay();drawBigMap();}else if(e.target.closest('#phFull'))openFull();});

/* ---------- the big map: the phone comes up in front of you and turns on its side ---------- */
const FM={open:false,busy:0,cx:0,cz:0,sc:0,follow:false,dirty:true,t:0,w:0,h:0,dpr:1,base:document.createElement('canvas'),bk:'',hide:new Set(),hits:[],pop:null,pk:''};
try{JSON.parse(localStorage.getItem('lm-mapkey')||'[]').forEach(k=>FM.hide.add(k));}catch(_){}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function fmWhole(){FM.cx=(MAPLIM.x0+MAPLIM.x1)/2;FM.cz=(MAPLIM.z0+MAPLIM.z1)/2;FM.sc=Math.max((MAPLIM.x1-MAPLIM.x0)/(FM.w-(papOn()?48:0)),(MAPLIM.z1-MAPLIM.z0)/(FM.h-(papOn()?48:0)));FM.follow=false;FM.dirty=true;}
function fmZoom(f,mx,my){const x=(mx??FM.w/2)-FM.w/2,y=(my??FM.h/2)-FM.h/2,wx=FM.cx+x*FM.sc,wz=FM.cz+y*FM.sc;FM.sc=clamp(FM.sc*f,.35,60);if(!FM.follow){FM.cx=wx-x*FM.sc;FM.cz=wz-y*FM.sc;}FM.dirty=true;}
function fmSize(){const m=$('fmMap'),w=m.clientWidth,h=m.clientHeight,r=Math.min(2,devicePixelRatio||1);if(w===FM.w&&h===FM.h&&r===FM.dpr)return;const first=!FM.w;FM.w=w;FM.h=h;FM.dpr=r;for(const c of[$('fmC'),FM.base]){c.width=Math.round(w*r);c.height=Math.round(h*r);}FM.bk='';if(first||!FM.sc)fmWhole();FM.dirty=true;}
/* where the phone was, as a transform of the big one: upright, and the same size */
function fmFromPhone(){const a=$('phone').getBoundingClientRect(),q=$('fmPhone'),w=q.offsetWidth,h=q.offsetHeight;return'translate('+(a.left+a.width/2-innerWidth/2)+'px,'+(a.top+a.height/2-innerHeight/2)+'px) rotate(90deg) scale('+a.height/w+','+a.width/h+')';}
function openFull(){
  if(FM.open||!phoneOpen)return;if(!P.foot&&P.v>=.5){toast('Stop before you open the big map');return;}
  for(const k in keys)keys[k]=false;clearTimeout(FM.busy);FM.open=true;FM.pop=null;$('fmPop').hidden=true;const el=$('fullMap'),q=$('fmPhone');el.hidden=false;
  if(!$('fmKeys').firstChild)for(const k in PLK)if(placeList().some(p=>p.k===k)){const b=document.createElement('button');b.type='button';b.dataset.kind=k;b.append(iconImg(k,24),document.createTextNode(PLK[k].name));$('fmKeys').append(b);}
  fmSize();FM.dirty=true;fmDraw();
  q.style.transition='none';if(!calm())q.style.transform=fmFromPhone();$('phone').classList.add('lift');void q.offsetWidth;q.style.transition='';q.style.transform='none';el.classList.add('on');q.focus({preventScroll:true});sfx('phone-pop',.3);
}
/* away: put the phone away as well, rather than going back to it */
/* M: straight to the full map and back again. On the move it's only the one on the phone */
function mapKey(){if(!started||paused||boardOpen||SHF.work||isTyping()||document.activeElement&&document.activeElement.id==='phJot')return;if(FM.open){closeFull(true);return;}if(phoneOpen&&phApp==='gps'&&!P.foot&&P.v>1.5){setPhone(false);return;}if(!phoneOpen)setPhone(true);openApp('gps');if(P.foot||P.v<=1.5)openFull();}
function closeFull(away){if(!FM.open)return;FM.open=false;FM.drag=null;const el=$('fullMap'),q=$('fmPhone'),done=()=>{el.hidden=true;q.style.transform='none';$('phone').classList.remove('lift');};
  if(document.activeElement&&el.contains(document.activeElement))document.activeElement.blur();el.classList.remove('on');clearTimeout(FM.busy);
  if(calm()||away){done();if(away&&phoneOpen)setPhone(false);}else{q.style.transform=fmFromPhone();FM.busy=setTimeout(done,380);}}
/* called every frame by main.js */
function fullMapTick(dt){if(!FM.open)return;if(!phoneOpen||phApp!=='gps'||paused||boardOpen||!P.foot&&P.v>1.5){closeFull(true);return;}
  FM.t-=dt;if(FM.dirty||FM.t<=0){FM.t=.5;fmSize();fmDraw();}}
function fmDraw(){
  FM.dirty=false;if(FM.follow){FM.cx=bodyX();FM.cz=bodyZ();}
  const{w,h,dpr,sc,cx,cz}=FM,T=(x,z)=>[(x-cx)/sc+w/2,(z-cz)/sc+h/2],g=$('fmC').getContext('2d'),bk=[cx,cz,sc,w,h].join();
  /* the roads and water only change when the view does */
  if(bk!==FM.bk){FM.bk=bk;const b=FM.base.getContext('2d');b.setTransform(dpr,0,0,dpr,0,0);b.fillStyle='#14231d';b.fillRect(0,0,w,h);drawNet(b,T,sc,[cx-w/2*sc,cx+w/2*sc,cz-h/2*sc,cz+h/2*sc],1.4);}
  g.setTransform(1,0,0,1,0,0);g.drawImage(FM.base,0,0);g.setTransform(dpr,0,0,dpr,0,0);FM.hits=[];
  drawMarks(g,T,sc,w,h,1,{icon:26,name:19,label:12,bar:130,dpr,hide:FM.hide,hits:FM.hits});
  const d=gpsDest(),key=[d?wayName(d):'',d?kmText(routeDist(d)):'',!!MSG.way,[...FM.hide].join(),FM.follow,FM.pop&&FM.pop.p.name,MSG.banner&&MSG.banner.s].join('|');
  if(key!==FM.pk){FM.pk=key;$('fmTo').textContent=d?wayName(d):'Nowhere set';$('fmKm').textContent=d?kmText(routeDist(d))+' by road':'Click a place, or anywhere to drop a pin';$('fmClear').hidden=!MSG.way;$('fmMe').classList.toggle('on',FM.follow);
    for(const b of $('fmKeys').children){const on=!FM.hide.has(b.dataset.kind);b.classList.toggle('off',!on);b.setAttribute('aria-pressed',on);}
    const n=MSG.banner;$('fmNote').hidden=!n;if(n)$('fmNote').textContent=n.name+': '+n.s;}
  if(FM.pop){const p=FM.pop.p,[a,b]=T(p.x,p.z),e=$('fmPop'),pw=e.offsetWidth,ph=e.offsetHeight;e.style.visibility=a<0||a>w||b<0||b>h?'hidden':'';e.style.left=clamp(a-pw/2,8,w-pw-8)+'px';e.style.top=(b-ph-22<8?Math.min(b+22,h-ph-8):b-ph-22)+'px';}
}
/* anywhere that isn't a place already: a pin of your own */
function pinAt(x,z){const pl=placeOf(x,z),wet=rawH(x,z)<.4||waterLevelAt(x,z)!==null,n='Pin '+(pl&&Math.hypot(x-pl.x,z-pl.z)<pl.R*1.6?'in ':'near ')+(pl?pl.name:'Aldmoor');return{k:'pin',name:n,x,z,wet,way:{name:n,type:'pin',x,z,y:surfaceH(x,z)}};}
function drawPin(g,a,b,u,live){g.save();g.translate(a,b);g.scale(u,u);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-4,-9,-10,-12,-10,-20);g.arc(0,-20,10,Math.PI,0);g.bezierCurveTo(10,-12,4,-9,0,0);g.closePath();g.fillStyle=live?'#ff5a5a':'#c9a0ff';g.strokeStyle='#fff';g.lineWidth=2;g.fill();g.stroke();g.beginPath();g.arc(0,-20,3.6,0,7);g.fillStyle='#fff';g.fill();g.restore();}
function drawPins(g,T,u){const w=MSG.way;if(w&&w.type==='pin'){const[a,b]=T(w.x,w.z);drawPin(g,a,b,u,true);}if(FM.pop&&FM.pop.p.k==='pin'&&FM.pop.p.way!==w){const[a,b]=T(FM.pop.p.x,FM.pop.p.z);drawPin(g,a,b,u,false);}}
function fmPick(p){FM.pop=p?{p}:null;$('fmPop').hidden=!p;$('fmShare').hidden=!p||!!p.wet||!COOP.mates.size;if(p){const near=Math.hypot(p.way.x-bodyX(),p.way.z-bodyZ())<32,R=near?{}:routeFor(locate(bodyX(),bodyZ(),P.foot?undefined:P.pos.y),p.way,bodyX(),bodyZ()),rt=R.rt;
  $('fmPopN').textContent=p.name;$('fmPopS').textContent=near?'You\'re here':rt?kmText(rt.dist+R.from.d+R.gap)+' by road'+(rt.segs.some(s=>s.r.cls==='ferry')?', with a ferry':''):'No road there';$('fmGo').hidden=near;$('fmGo').textContent=MSG.way===p.way?'On your GPS':'Take me there';if(p.wet){$('fmPopS').textContent='That\'s under water';$('fmGo').hidden=true;}else if(p.k==='pin'&&!rt&&!near){$('fmPopS').textContent=kmText(Math.hypot(p.x-bodyX(),p.z-bodyZ()))+' as the crow flies';}}FM.dirty=true;}
{
  const cv=$('fmC'),at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*FM.w/r.width,(e.clientY-r.top)*FM.h/r.height];};
  const over=(x,y)=>{let b=null,bd=18;for(const q of FM.hits){const d=Math.hypot(q[1]-x,q[2]-y);if(d<bd){bd=d;b=q[0];}}return b;};
  cv.addEventListener('pointerdown',e=>{if(e.button)return;FM.drag={x:e.clientX,y:e.clientY,go:false};cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{const d=FM.drag;if(!d){cv.style.cursor=over(...at(e))?'pointer':'grab';return;}const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.go&&Math.hypot(dx,dy)<5)return;d.go=true;cv.style.cursor='grabbing';
    FM.cx=clamp(FM.cx-dx*FM.sc,MAPLIM.x0,MAPLIM.x1);FM.cz=clamp(FM.cz-dy*FM.sc,MAPLIM.z0,MAPLIM.z1);d.x=e.clientX;d.y=e.clientY;FM.follow=false;FM.dirty=true;});
  cv.addEventListener('pointerup',e=>{const d=FM.drag;FM.drag=null;cv.style.cursor='grab';if(d&&!d.go){const q=at(e);fmPick(over(...q)||pinAt(FM.cx+(q[0]-FM.w/2)*FM.sc,FM.cz+(q[1]-FM.h/2)*FM.sc));}});cv.addEventListener('pointercancel',()=>{FM.drag=null;});
  $('fullMap').addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();if(e.target===cv)fmZoom(e.deltaY>0?1.2:1/1.2,...at(e));else $('fmSide').scrollTop+=e.deltaY;},{passive:false});
  $('fullMap').addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target===$('fullMap'))closeFull();return;}
    if(b.dataset.kind){const k=b.dataset.kind;FM.hide.has(k)?FM.hide.delete(k):FM.hide.add(k);if(FM.pop&&FM.hide.has(FM.pop.p.k))fmPick(null);try{localStorage.setItem('lm-mapkey',JSON.stringify([...FM.hide]));}catch(_){}FM.dirty=true;return;}
    switch(b.id){case'fmX':closeFull();break;case'fmIn':fmZoom(1/1.5);break;case'fmOut':fmZoom(1.5);break;case'fmMe':FM.follow=true;FM.sc=Math.min(FM.sc,3);FM.dirty=true;break;case'fmAll':fmWhole();break;case'fmClear':clearWay();FM.dirty=true;break;
      case'fmShare':if(FM.pop){sendPin(FM.pop.p);fmPick(null);}break;case'fmGo':if(FM.pop){setWay(FM.pop.p.way,FM.pop.p.k===WAYP.kind?WAYP.kind:null);fmPick(null);}break;}});
  /* while it's up it hears every key first, so nothing reaches the bike. The throttle (or walking off) puts the phone away and goes through as normal */
  addEventListener('keydown',e=>{if(!FM.open)return;const k=gameKey(e),go=k==='w'||k==='arrowup'||P.foot&&/^([asd]|arrow(down|left|right))$/.test(k);
    if(go&&!FM.drag){closeFull(true);return;}
    e.stopImmediatePropagation();if(k==='tab'||k.startsWith('arrow'))e.preventDefault();if(FM.drag)return;
    if(k==='escape')closeFull();else if(k==='tab'||k==='m'){if(!e.repeat)closeFull(true);}else if(k==='='||e.key==='+')fmZoom(1/1.5);else if(k==='-')fmZoom(1.5);},true);
  addEventListener('resize',()=>{if(FM.open)FM.dirty=true;});
}
