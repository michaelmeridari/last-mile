/* ---------- the laptop ----------
   A Moorhen 14 with Kettle on it (an operating system: you put it on, it warms up). Three parts:
     1. in the world: where there can be one, whether it's out, sitting down at it, what your mate sees
     2. Kettle: windows, the shelf along the bottom, the start menu, and the phone's own apps in windows
     3. apps that a big screen is better for: Natter (the messages), Wayfinder (the map), a calendar, sums, a jotter, games, pictures
   The web browser and every page in it are in js/ltweb.js, the desks in js/ltdesk.js.

   It's put away everywhere until somebody gets it out: LTS.out has a key for each home ('selkie') and hotel ('inn:norvale') of yours where it's
   out (localStorage lm-lt). A home's owner decides for that home. A mate sees one only where the owner, or whoever has that room, has it out.
   Co-op: LT in the message is [homes, inns, status*2+using, nudges], a dozen characters, and left out altogether when there's nothing to say.
   A new country: a table with a chair in a home is enough. A hotel needs a line in LTINN, at the end (its place in the list is what's sent).
   The phone's apps: whatever is in APPS (phone.js) turns up here by itself, drawn by the very same code into a window that borrows the
   phone's ids while it does so (ltHost). Give LTA[id] an entry of your own to do better than that. */
const LT={on:null,k:0,places:[],scan:[],t:0,act:null,mate:new Map(),host:null,z:1,wins:[],top:20,boot:0,nudge:0,nudgeAt:-99,mask:0,up:false};
const LTS={out:{},wall:'aldmoor',stat:0,nudges:true,notes:'',cal:{},fav:[],icons:true};
try{const o=JSON.parse(localStorage.getItem('lm-lt')||'{}');if(o&&typeof o==='object'){if(o.out&&typeof o.out==='object')for(const k of Object.keys(o.out).slice(0,80))if(/^[a-z0-9:]{1,24}$/i.test(k)&&o.out[k]===1)LTS.out[k]=1;
  if(typeof o.wall==='string')LTS.wall=o.wall.slice(0,20);if(Number.isInteger(o.stat))LTS.stat=clamp(o.stat,0,7);if(typeof o.nudges==='boolean')LTS.nudges=o.nudges;if(typeof o.notes==='string')LTS.notes=o.notes.slice(0,8000);
  if(o.cal&&typeof o.cal==='object')for(let i=0;i<7;i++)if(Array.isArray(o.cal[i]))LTS.cal[i]=o.cal[i].filter(s=>typeof s==='string').map(s=>s.slice(0,80)).slice(0,8);
  if(Array.isArray(o.fav))LTS.fav=o.fav.filter(s=>typeof s==='string'&&s.length<90).slice(0,16);}}catch(_){}
const ltSave=()=>{try{localStorage.setItem('lm-lt',JSON.stringify(LTS));}catch(_){}};
const ltEl=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined&&s!==null)e.textContent=s;return e;};
const ltBtn=(s,f,c)=>{const b=ltEl('button',c||'',s);b.type='button';b.onclick=e=>{e.stopPropagation();f(e);};return b;};

/* ================= 1. in the world ================= */
/* hotels: [key, the building (or null until it's there), which room a spot is in: local x, z and height]. Only add to the end */
const ltRoomOf=(L,x)=>{const o=L.find(o=>x>o.a&&x<o.c);return o?o.n:0;};
const LTINN=[['aldmoor',()=>INN,(x,z)=>{const o=HROOMS.reduce((a,o)=>Math.hypot(o.s*5-x,o.zo-z)<Math.hypot(a.s*5-x,a.zo-z)?o:a);return Math.abs(o.zo-z)<1.4&&Math.abs(o.s*5-x)<2?o.n:0;}],
  ['norvale',()=>NVIN.inn,(x,z,y)=>y>3&&z>.5?ltRoomOf(INN2.rooms,x):0],['dalmalio',()=>DMSW.inn,(x,z,y)=>y>3&&z>.5?ltRoomOf(DMINN,x):0],['tortanya',()=>DMSW.tinn,(x,z)=>z<3.2&&typeof THINN!=='undefined'?ltRoomOf(THINN,x):0]];

/* ---- the thing itself: a clamshell in dark green with a moorhen on the lid. Origin at the hinge's foot, the user on the +z side ---- */
const LTM={};
function ltModel(){if(LTM.base)return LTM;const W=.170,D=.118,G=0x24463f,G2=0x1c3631,CR=0xe6dcc4,CU=0xb8743f,b=new GB(),l=new GB();
  /* the bottom half, with a rounded front and feet */
  b.box(-W,.004,-D,W,.016,D-.008,G,true);b.tube([-W,.010,D-.008],[W,.010,D-.008],.006,.006,8,G);for(const s of[-1,1]){b.tube([s*W,.010,-D],[s*W,.010,D-.008],.006,.006,8,G);b.tube([s*(W-.02),0,D-.03],[s*(W-.02),.005,D-.03],.008,.008,10,0x141414);b.tube([s*(W-.02),0,-D+.02],[s*(W-.02),.005,-D+.02],.008,.008,10,0x141414);}
  b.box(-W+.006,.016,-D+.012,W-.006,.0165,D-.012,CR,true);
  /* keys: five rows, the usual odd sizes, a cream space bar and one copper key with a kettle's worth of importance */
  const rows=[[1,1,1,1,1,1,1,1,1,1,1,1,1.6],[1.5,1,1,1,1,1,1,1,1,1,1,1,1.1],[1.8,1,1,1,1,1,1,1,1,1,1,1.8],[2.2,1,1,1,1,1,1,1,1,1,2.4],[1.2,1.2,1.2,5.6,1.2,1.2,1,1]];
  b.box(-.148,.0166,-.092,.148,.0172,.018,G2,true);rows.forEach((r,j)=>{const T=r.reduce((a,q)=>a+q,0),u=.290/T;let x=-.145;const z=-.088+j*.0212;r.forEach((q,i)=>{const w=q*u,cu=j===3&&i===r.length-1;b.box(x+.0012,.0172,z,x+w-.0012,.0205,z+.0188,cu?CU:j===4&&i===3?CR:(j+i)%9===8?0x2f5a50:0x2a4d45);
    if(!(j===4&&i===3))b.box(x+w*.30,.0206,z+.0060,x+w*.30+.0035,.0207,z+.0100,0xcfc6ae,true);x+=w;});});
  /* trackpad, speaker slots, a light that says it's on */
  b.box(-.045,.0166,.034,.045,.0174,.094,0xcfc3a6,true);b.box(-.0432,.0174,.0355,.0432,.0177,.0925,0xd9ceb4,true);for(const s of[-1,1])for(let k=0;k<7;k++)b.box(s*.125-.018+k*.0055,.0166,.050,s*.125-.0155+k*.0055,.0171,.078,0x6b6455,true);b.box(.150,.0166,.098,.156,.0172,.101,0x9ff0b0,true);
  /* sockets down the left */
  for(const z of[-.08,-.055,-.035])b.box(-W-.0062,.006,z,-W-.0055,.012,z+.014,0x0c0c0c,true);
  for(const s of[-1,1])b.tube([s*.115-.022,.017,-D+.002],[s*.115+.022,.017,-D+.002],.0062,.0062,10,0x8a8f88,true);
  /* the lid, standing up from the hinge: drawn upright, back towards -z */
  const H=.216;l.box(-W-.005,.004,-.0075,W+.005,H,-.0005,G,true);l.tube([-W-.005,H,-.004],[W+.005,H,-.004],.0036,.0036,8,G);for(const s of[-1,1])l.tube([s*(W+.005),.004,-.004],[s*(W+.005),H,-.004],.0036,.0036,8,G);
  const f=(x0,y0,x1,y1)=>l.box(x0,y0,-.0005,x1,y1,.0022,0x17211f,true);f(-W-.004,.004,W+.004,.017);f(-W-.004,H-.011,W+.004,H);f(-W-.004,.017,-W+.008,H-.011);f(W-.008,.017,W+.004,H-.011);l.tube([0,H-.0055,.0022],[0,H-.0055,.003],.0022,.0022,10,0x4a6a88,true);
  /* a moorhen on the lid, in cream, with the red bit */
  const Z=-.0078,P=(L,c)=>{for(let i=1;i<L.length-1;i++)l.tri([L[0][0],L[0][1],Z],[L[i+1][0],L[i+1][1],Z],[L[i][0],L[i][1],Z],c);},cy=.118;
  {const e=[];for(let i=0;i<22;i++){const a=i/22*6.2832;e.push([Math.cos(a)*.030,cy+Math.sin(a)*.017]);}P(e,CR);const h=[];for(let i=0;i<16;i++){const a=i/16*6.2832;h.push([.026+Math.cos(a)*.0105,cy+.024+Math.sin(a)*.0105]);}P(h,CR);P([[.013,cy+.006],[.029,cy+.004],[.035,cy+.024],[.018,cy+.026]],CR);P([[.034,cy+.0285],[.0365,cy+.021],[.047,cy+.0215]],CU);P([[-.026,cy+.004],[-.022,cy-.008],[-.044,cy+.016]],CR);for(let i=0;i<3;i++)P([[-.034+i*.024,cy-.022],[-.022+i*.024,cy-.019],[-.012+i*.024,cy-.022],[-.022+i*.024,cy-.025]],CR);}
  LTM.base=b.build();LTM.lid=l.build();LTM.scr=new THREE.PlaneGeometry(W*2-.016,H-.028);LTM.sw=W*2-.016;LTM.sh=H-.028;LTM.sy=.017+LTM.sh/2;
  LTM.mat=furnMat;LTM.idle=new THREE.MeshBasicMaterial({map:canTex(512,300,ltIdle),color:0xb6b6b6});return LTM;}
/* what's on it while nobody's using it: a kettle, taking its time */
function ltIdle(g,w,h){const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#1f4f48');q.addColorStop(1,'#12302c');g.fillStyle=q;g.fillRect(0,0,w,h);g.save();g.translate(w/2,h*.45);g.scale(2.6,2.6);ltKettle(g,'#e6dcc4','#c87a45');g.restore();g.fillStyle='#e6dcc4';g.font='800 30px Rubik, sans-serif';g.textAlign='center';g.fillText('Kettle',w/2,h*.80);g.font='500 15px Rubik, sans-serif';g.fillStyle='rgba(230,220,196,.65)';g.fillText('Sit down to put it on',w/2,h*.89);}
/* the mark, about 40 across, round 0,0 */
function ltKettle(g,a,b){g.fillStyle=g.strokeStyle=a;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-13,14);g.lineTo(13,14);g.quadraticCurveTo(16,14,15.4,10);g.quadraticCurveTo(14,-5,0,-6);g.quadraticCurveTo(-14,-5,-15.4,10);g.quadraticCurveTo(-16,14,-13,14);g.fill();g.lineWidth=3.4;g.beginPath();g.moveTo(-14,3);g.quadraticCurveTo(-21,1,-22,-7);g.stroke();g.lineWidth=2.6;g.beginPath();g.arc(0,-5,11,Math.PI*1.02,Math.PI*1.98);g.stroke();g.beginPath();g.arc(0,-8.4,2.4,0,7);g.fill();g.strokeStyle=b;g.lineWidth=2;for(const s of[0,1]){g.beginPath();g.moveTo(-24-s*4.5,-11);g.quadraticCurveTo(-27-s*4.5,-15,-24-s*4.5,-18);g.quadraticCurveTo(-21-s*4.5,-21,-24-s*4.5,-25);g.stroke();}}

/* ---- where one can be: from the lists that came with the rooms' geometry ---- */
const _ltv=new THREE.Vector3();
function ltScan(root,info){const out=[],seats=[];let n=0;root.updateMatrixWorld(true);seatsIn(root,seats);
  root.traverse(o=>{const L=o.geometry&&o.geometry.laps;if(!L)return;n+=L.length;const e=o.matrixWorld.elements,ry=Math.atan2(e[8],e[10]),at=(x,y,z)=>{_ltv.set(x,y,z).applyMatrix4(o.matrixWorld);return[_ltv.x,_ltv.y,_ltv.z];};
    for(const[x,z,hw,hd,y,kind,rot]of L){const[X,Y,Z]=at(x,y,z);
      if(kind===2){const a=rot+ry,s=seats.filter(q=>Math.abs(q.y+.75-Y)<.35).sort((p,q)=>Math.hypot(p.x-X-Math.sin(a)*.52,p.z-Z-Math.cos(a)*.52)-Math.hypot(q.x-X-Math.sin(a)*.52,q.z-Z-Math.cos(a)*.52))[0];if(s&&Math.hypot(s.x-X,s.z-Z)<1)out.push({x:X,y:Y,z:Z,rot:a,seat:s,shop:1,w:0,o});continue;}
      /* a table: each chair that faces it. The laptop goes square to the edge, a hand's breadth in */
      const near=seats.filter(q=>Math.abs(q.y+.75-Y)<.35&&Math.hypot(q.x-X,q.z-Z)<Math.hypot(hw,hd)+.75);
      for(const s of near){let a=s.yaw-ry,c=Math.cos(ry),q=Math.sin(ry);const lx=(s.x-X)*c-(s.z-Z)*q,lz=(s.x-X)*q+(s.z-Z)*c;let u,v;
        if(kind===1){const d=Math.hypot(lx,lz)||1;a=Math.atan2(lx,lz);u=lx/d*(hw-.145);v=lz/d*(hw-.145);}
        else{const ew=Math.abs(lx)-hw,ed=Math.abs(lz)-hd;if(ed>ew){a=lz>0?0:Math.PI;u=clamp(lx,-hw+.19,hw-.19);v=Math.sign(lz)*Math.max(hd-.17,0);if(hd<.24)v=Math.sign(lz)*.04;}else{a=lx>0?Math.PI/2:-Math.PI/2;v=clamp(lz,-hd+.19,hd-.19);u=Math.sign(lx)*Math.max(hw-.17,0);if(hw<.24)u=Math.sign(lx)*.04;}
          if(-Math.sin(s.yaw-ry)*(u-lx)-Math.cos(s.yaw-ry)*(v-lz)<.1)continue;}
        const[px,py,pz]=at(x+u,y,z+v);out.push({x:px,y:py,z:pz,rot:a+ry,seat:s,w:near.length+(kind===1?.5:0)+Math.hypot(hw,hd)*.1,o});}}});
  return{out,n};}
/* which chair in a home, if the one it would pick by itself (at the table with the fewest) isn't the best. [x,z] of the chair in the building's own metres, its height above the ground (or undefined), and how far to
   shift the laptop to the right of it, out of the way of whatever is on the table */
const LTPICK={brannock:[.9,3.2,undefined,.13]};
function ltFind(){const x=bodyX(),z=bodyZ(),L=[];
  for(const B of HBLD)if(B.g&&Math.abs(B.x-x)<34&&Math.abs(B.z-z)<34)L.push([B,B.g]);
  for(const s of SHELLS)if((s.type==='games'&&!s.unit||s===INN)&&s.inner&&Math.abs(s.x-x)<26&&Math.abs(s.z-z)<26)L.push([s,s.inner]);
  if(P.inside&&P.inside.type==='mall')for(const m of MALLS)if(Math.abs(m.x-x)<70&&Math.abs(m.z-z)<70)L.push([m,m.g]);
  for(const p of LT.places)if(!L.some(q=>q[0]===p.B)){ltDrop(p);}LT.places=LT.places.filter(p=>!p.gone);
  for(const[B,root]of L){let n=0;root.traverse(o=>{if(o.geometry&&o.geometry.laps)n+=o.geometry.laps.length;});if(B.ltN===n&&LT.places.some(p=>p.B===B)||!n)continue;B.ltN=n;
    for(const p of LT.places)if(p.B===B)ltDrop(p);LT.places=LT.places.filter(p=>!p.gone);
    const S=ltScan(root),add=(p,o)=>LT.places.push(Object.assign(p,{B,m:null,open:0},o)),by=new Map(),inn=LTINN.findIndex(q=>q[1]()===B);
    for(const p of S.out){if(p.shop){add(p,{key:'shop'});continue;}
      if(inn>=0){const[a,b]=toLocal(B,p.x,p.z),r=LTINN[inn][2](a,b,p.y-B.y);if(!r)continue;p.inn=inn;p.room=r;p.key='inn:'+LTINN[inn][0];const k=p.key+r;(by.get(k)||by.set(k,[]).get(k)).push(p);continue;}
      if(!B.levels)continue;let lv=B.levels[0];for(let q=p.o;q;q=q.parent){const l=B.levels.find(l=>l.inner===q);if(l){lv=l;break;}}
      const h=B.k==='tower'?lv.home:HOMES.find(h=>h.b===B.k);if(!h)continue;p.h=h;p.key=h.k;(by.get(h.k)||by.set(h.k,[]).get(h.k)).push(p);}
    for(const[k,l]of by){const w=LTPICK[k];if(w){const d=p=>{const[a,b]=toLocal(B,p.seat.x,p.seat.z);return Math.hypot(a-w[0],b-w[1])+(w[2]===undefined?0:Math.abs(p.y-B.y-w[2]));};l.sort((a,b)=>d(a)-d(b));if(w[3]){l[0].x+=Math.cos(l[0].rot)*w[3];l[0].z-=Math.sin(l[0].rot)*w[3];}}else l.sort((a,b)=>a.w-b.w);add(l[0],{});}}}
function ltDrop(p){p.gone=true;if(p.m){scene.remove(p.m);p.m=null;}if(LT.on===p)ltUp(true);}

/* ---- whose, and whether it's out ---- */
const ltPeers=()=>[...COOP.peers.entries()].map(([id,s])=>[s,LT.mate.get(id)]).filter(q=>q[1]);
const ltMine=p=>!p.shop&&(p.h?homeMine(p.h):!!P.room&&p.room===P.room);      /* yours to get out and put away */
function ltOut(p){if(p.shop)return true;if(ltMine(p))return!!LTS.out[p.key];
  return ltPeers().some(([s,l])=>p.h?s.$&&s.$.own.has(p.h.k)&&hBit(l[0],HOMES.indexOf(p.h)):s.room===p.room&&hBit(l[1],p.inn));}
const ltTaken=p=>mateSeat(p.seat.x,p.seat.z);
function ltToggle(p){const on=!LTS.out[p.key];if(on)LTS.out[p.key]=1;else delete LTS.out[p.key];ltSave();sfx(on?'step-wood':'phone-pop',.35);if(on&&!told('laptop'))toast('Laptop','It stays out here until you put it away');}
function ltState(){let h=0,n=0;HOMES.forEach((q,i)=>{if(HOWN.own.has(q.k)&&LTS.out[q.k])h+=2**i;});LTINN.forEach((q,i)=>{if(LTS.out['inn:'+q[0]])n+=2**i;});const u=LTS.stat*2+(LT.on?1:0);return h||n||u||LT.nudge?LT.nudge?[h,n,u,LT.nudge]:[h,n,u]:null;}
function ltHeard(id,a){if(!Array.isArray(a)){LT.mate.delete(id);return;}const it=(v,m)=>Math.floor(num(v,0,m,0)),was=LT.mate.get(id),u=it(a[2],15),l=[it(a[0],2**HOMES.length-1),it(a[1],255),u&1,it(a[3],1e6),u>>1];LT.mate.set(id,l);if(was&&l[3]>was[3]&&l[3]-was[3]<20&&typeof ltNudged==='function'){const s=COOP.peers.get(id);if(s)ltNudged(s.name);}}
{const f=myState;myState=function(){const s=f(),l=ltState();if(l)s.LT=l;return s;};}
{const f=heard;heard=function(id,s){f(id,s);if(COOP.peers.has(id)&&s)ltHeard(id,s.LT);};}
{const f=gone;gone=function(id){f(id);LT.mate.delete(id);};}

/* ---- the prompt, and E and F ---- */
function ltNear(){if(!P.foot||AB.foot>=0||P.job&&P.job.at==='hand')return null;const sat=CINE.sit;if(sat&&!sat.chair)return null;let best=null,bs=1.5;const fx=-Math.sin(FT.yaw),fz=-Math.cos(FT.yaw);
  for(const p of LT.places){if(Math.abs((FT.y||0)-p.seat.y)>.6)continue;if(sat){if(Math.hypot(sat.x-p.seat.x,sat.z-p.seat.z)<.2)return p;continue;}
    const dx=p.x-FT.x,dz=p.z-FT.z,d=Math.hypot(dx,dz);if(d>1.55)continue;const f=(dx*fx+dz*fz)/(d||1);if(f<.62)continue;const s=d-.5*f;if(s<bs){bs=s;best=p;}}return best;}
function ltPrompt(pr,live){LT.act=null;if(!live||LT.on||SHF.work)return pr;const p=ltNear();if(!p||/Hold |^\d/.test(pr))return pr;const out=ltOut(p),mine=ltMine(p);
  if(out){if(ltTaken(p))return pr;LT.act={e:()=>ltSit(p),f:mine?()=>ltToggle(p):null};return'E: Use the laptop'+(mine?'  ·  F: Put it away':'');}
  if(!mine||LT.places.some(q=>q!==p&&q.key===p.key&&ltOut(q)))return pr;
  if(/E: /.test(pr)){LT.act={f:()=>ltToggle(p)};return pr+'  ·  F: Get the laptop out';}
  LT.act={e:()=>ltToggle(p),f:()=>ltToggle(p)};return'E: Get the laptop out';}
{const f=sledPrompt;sledPrompt=function(pr,live){return ltPrompt(f(pr,live),live);};}
{const f=interact;interact=function(){const a=LT.act;if(a&&a.e){a.e();return;}f();};}
addEventListener('keydown',e=>{if(!started||paused||boardOpen||phoneOpen||LT.on||e.repeat||e.target&&e.target.tagName==='INPUT')return;if(gameKey(e)==='f'&&LT.act&&LT.act.f)LT.act.f();});

/* ---- sitting down at it, and getting up ---- */
function ltSit(p){if(LT.on||satOn(p.seat.x,p.seat.z)&&!(CINE.sit&&Math.hypot(CINE.sit.x-p.seat.x,CINE.sit.z-p.seat.z)<.2))return;
  const from=CINE.sit?CINE.sit.from:[FT.x,FT.z],s=p.seat;CINE.sit={x:s.x,y:s.y,z:s.z,yaw:s.yaw,t:0,chair:true,lie:0,from};SITS.near=null;FT.x=s.x;FT.z=s.z;FT.yaw=s.yaw;FT.pitch=0;
  for(const k in keys)keys[k]=false;LT.on=p;LT.t0=performance.now();LT.up=false;if(phoneOpen)setPhone(false);sfx('step-wood',.35);try{document.exitPointerLock&&document.exitPointerLock();}catch(_){}ltOpenUI();}
function ltUp(moved){if(!LT.on)return;LT.on=null;ltShutUI();for(const k in keys)keys[k]=false;if(!moved&&CINE.sit&&CINE.sit.chair)sitUp();if(!paused&&!boardOpen)tryLock();}

/* ---- every frame: from updateSit, so that it has the last word on where your eyes are ---- */
let _ltq=0;
function ltTick(dt,live){if(!started)return;const now=performance.now();if(now>_ltq&&P.foot){_ltq=now+900;ltFind();}
  for(const p of LT.places){const d=Math.abs(p.x-bodyX())+Math.abs(p.z-bodyZ()),on=d<26&&Math.abs(p.y-(P.foot?FT.y||0:P.pos.y))<3.4&&P.foot&&ltOut(p);
    p.open=clamp(p.open+(on?1:-1)*Math.max(dt,0)*(p.shop||d>5?9:2.6),0,1);if(p.open<=0){if(p.m)p.m.visible=false;continue;}
    if(!p.m){const M=ltModel(),g=p.m=new THREE.Group(),a=new THREE.Mesh(M.base,M.mat),l=p.lid=new THREE.Group(),b=new THREE.Mesh(M.lid,M.mat),s=new THREE.Mesh(M.scr,M.idle);a.castShadow=b.castShadow=GFX.q>=2;s.position.set(0,M.sy,.0026);l.position.set(0,.017,-.116);l.add(b,s);g.add(a,l);g.position.set(p.x,p.y+.001,p.z);g.rotation.y=p.rot;scene.add(g);}
    p.m.visible=true;const e=p.open*p.open*(3-2*p.open);p.lid.rotation.x=lerp(Math.PI/2-.02,-.30,e);}
  /* a plate or a mug that would be under it waits in the cupboard while it's out */
  if((LT.fq=(LT.fq||0)+1)%20===0)for(const p of LT.places)if(!p.shop&&p.m){const on=p.open>0;if(on===!!p.clr)continue;p.clr=on;for(const f of FOOD_SPOTS){if(!f.m||!f.g)continue;f.m.getWorldPosition(_ltv);if(Math.abs(_ltv.y-p.y)<.2&&Math.hypot(_ltv.x-p.x,_ltv.z-p.z)<.24+f.size*.4)f.m.visible=!on;}}
  /* your eyes, going in to the screen */
  const p=LT.on;if(p&&(!CINE.sit||!P.foot||Math.hypot(CINE.sit.x-p.seat.x,CINE.sit.z-p.seat.z)>.3))ltUp(true);
  if(p&&(boardOpen||paused||!ltOut(p)&&p.open<=0))ltUp();
  if(LT.on)LT.lp=LT.on;LT.k=clamp(LT.k+(LT.on?1:-1)*Math.max(dt,0)/.62,0,1);
  if(LT.k>0&&LT.lp&&P.foot){const q=LT.lp,k=calm()?LT.on?1:0:LT.k*LT.k*(3-2*LT.k),c=Math.cos(q.rot),s=Math.sin(q.rot),M=ltModel(),tz=.40,sx=q.x-s*.145,sz=q.z-c*.145,ex=sx+s*tz,ez=sz+c*tz,ey=q.y+.145+.135;
    rig.position.x=lerp(rig.position.x,ex,k);rig.position.y=lerp(rig.position.y,ey,k);rig.position.z=lerp(rig.position.z,ez,k);
    let d=q.rot-rig.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));rig.rotation.y+=d*k;head.rotation.x=lerp(head.rotation.x,-.32,k);head.rotation.y*=1-k;head.rotation.z*=1-k;}
  if(LT.on)ltUITick(dt);}
{const f=updateSit;updateSit=function(dt,live){f(dt,live);ltTick(dt,live);};}
/* hands on the keys: yours, and your mate's */
{const f=courierSit;courierSit=function(c){f(c);const q=c.ltype;if(!q||c.lie)return;const tm=FX.time.value*1.0,P1=c.pole;for(const i of[0,1]){const s=i?1:-1,n=Math.sin(tm*(i?9.1:7.7)+i*2)*Math.max(0,Math.sin(tm*.9+i));c.wr[i].set(s*(.085+.012*n)+q[2],q[0]+.045+.006*n,-q[1]+.07);P1.set(s*.8,-.6,.4);courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0],ARM[1],P1,c.j));}if(c.head)c.head.rotation.set(-.30+.02*Math.sin(tm*.8),.06*Math.sin(tm*.23),0);};}
function ltTypes(c,p,y0,x,z,yaw){if(!p){c.ltype=null;return;}const dx=p.x-x,dz=p.z-z;c.ltype=[p.y-y0,clamp(-(dx*Math.sin(yaw)+dz*Math.cos(yaw)),.25,.56),clamp(dx*Math.cos(yaw)-dz*Math.sin(yaw),-.15,.15)];}
{const f=updateMyself;updateMyself=function(dt){if(MYSELF){const p=LT.on;ltTypes(MYSELF.walk,p&&CINE.sit?p:null,CINE.sit?CINE.sit.y:0,CINE.sit?CINE.sit.x:0,CINE.sit?CINE.sit.z:0,CINE.sit?CINE.sit.yaw:0);}f(dt);};}
{const f=updateMates;updateMates=function(dt,live){for(const[id,m]of COOP.mates){const l=LT.mate.get(id),s=m.s;let p=null;if(l&&l[2]&&s.sit)for(const q of LT.places)if(Math.hypot(q.seat.x-s.fx,q.seat.z-s.fz)<.5)p=q;ltTypes(m.walk,p,s.fy,s.fx,s.fz,s.fyaw);}f(dt,live);};}
function ltOpenUI(){}function ltShutUI(){}function ltUITick(){}
