/* ---------- co-op: riding together ----------
   Everyone keeps one small object of their own state up to date and sees everyone else's. It travels
   over whichever link this copy of the game has:
     in a Claude page     the page's own live room, for whoever the page is shared with
     on our Cloudflare    a WebSocket to worker/index.js, for whoever has the crew's invite link
   With neither, you ride solo.
   On Cloudflare the server keeps the clock and the weather, and drives the traffic for riders near each other. In the Claude copy the rider who arrived first does.
   Nothing here is trusted: every number is checked and every name is only ever shown as text. */
const COOP={me:{},peers:new Map(),mates:new Map(),t0:Date.now(),link:null,status:'Riding solo',name:'',col:0,sent:0,key:'',ride:null,done:null,horn:0,wave:0,follow:null,lastList:0,far:new Map()};
const BIKECOLS=[['Orange',0xe8812a],['Teal',0x1f8f8a],['Red',0xc4322c],['Blue',0x2f66b8],['Green',0x4a8a3c],['Purple',0x7a4aa8],['Cream',0xe6dcc0],['Black',0x2b2d33],...NVCOLS,...DMCOLS,...THCOLS,...YKCOLS];
try{COOP.name=localStorage.getItem('lm-name')||'';COOP.hair=clamp(+localStorage.getItem('lm-hair')||0,0,HAIRDOS.length-1);COOP.col=clamp(+localStorage.getItem('lm-col')||0,0,BIKECOLS.length-1);}catch(_){}
/* Norvale runs on north of the border, and a good deal higher */
const FAR_Z=Math.min(WW.z0,-33000),FAR_Y=2000;
const num=(v,a,b,d)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d;
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N} '._-]/gu,'').trim().slice(0,14);

/* ---- the link ---- */
async function coopConnect(){
  if(!(window.claude&&claude.use))return wsConnect();
  let room=null;try{room=window.claude&&claude.use?await claude.use('room'):null;}catch(_){}
  if(!room){setStatus('Riding solo');return;}
  COOP.link={send:o=>room.presence(o).catch(()=>{})};setStatus('Waiting for a riding mate');
  room.onPeers(ch=>{const seen=new Set();for(const p of ch.peers){if(p.sameTab||p.kind!=='viewer')continue;seen.add(p.peer);heard(p.peer,p.presence);}
    for(const id of [...COOP.peers.keys()])if(!seen.has(id))gone(id);},()=>{COOP.link=null;for(const id of [...COOP.peers.keys()])gone(id);setStatus('Riding solo');});
}
/* the crew is the bit after # in the link: made up once, remembered, and passed on by the invite link */
const crewOk=s=>/^(?!line-)[a-z0-9-]{4,32}$/.test(s||'')?s:'';
function freshCrew(){const a=new Uint32Array(3);crypto.getRandomValues(a);const q=['fox','otter','heron','badger','hare','kestrel','stoat','wren'],h=['moor','harbour','lane','bridge','meadow','quarry','hollow','market'];return q[a[0]%8]+'-'+h[a[1]%8]+'-'+a[2].toString(36);}
/* move to a crew, from the link, or by saying yes to a ring (js/crew.js) */
function useCrew(crew){COOP.crew=crew;try{localStorage.setItem('lm-crew',crew);}catch(_){}try{history.replaceState(null,'','#'+crew);}catch(_){}
  clearTimeout(COOP.again);const old=COOP.ws;COOP.ws=null;COOP.link=null;for(const id of [...COOP.peers.keys()])gone(id);COOP.ride=null;if(old)try{old.close();}catch(_){}
  if(started){COOP.inAt=Date.now();}COOP.t0=Date.now();setStatus('Finding your crew');COOP.wait=1000;crewLine();}
function crewLine(){/* not before the rest of the game's come in: js/crew.js knows which rider you are, and what the others say needs all of it */if(typeof CREW==='undefined'||document.readyState==='loading'){COOP.again=setTimeout(crewLine,150);return;}const ws=COOP.ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws?crew='+COOP.crew+'&me='+CREW.me);
  ws.onopen=()=>{if(COOP.ws!==ws)return;COOP.wait=1000;COOP.link={idle:2000,max:2400,send:o=>{if(ws.readyState===1&&ws.bufferedAmount<60000)ws.send(JSON.stringify(o));}};setStatus('Waiting for a riding mate');};
  ws.onmessage=e=>{if(COOP.ws!==ws)return;let m;try{m=JSON.parse(e.data);}catch(_){return;}if(!m)return;if(srvHear(m))return;if(m.hi)COOP.sent=0;else if(m.l)gone(String(m.l));else if(m.i&&m.s)heard(String(m.i),m.s);};
  ws.onclose=e=>{if(COOP.ws!==ws)return;COOP.link=null;COOP.srv=null;COOP.sc=null;COOP.folAt=0;/* the cars drive on by themselves till it's back */for(const id of [...COOP.peers.keys()])gone(id);if(e.code===4001){setStatus('This crew is full');return;}if(e.code===4002){setStatus('You\'re riding in another window');return;}setStatus('Lost the link, trying again');COOP.again=setTimeout(crewLine,COOP.wait);COOP.wait=Math.min(COOP.wait*2,20000);};}
/* ---- what the server keeps, once there are two of you: the time, the weather, and the clock the radios go by (worker/index.js). COOP.srv {H, at: hours, and when that was, w: the weather,
   off: how far your clock is from its, rt: how quick the answer was that says so} */
function srvHear(m){const S=COOP.srv||(COOP.srv={H:null,at:0,w:null,off:0,rt:1e9,ask:0,sl:'',last:null}),now=performance.now();
  if(m.po!==undefined){const rt=now-m.po;if(rt>=0&&(rt<S.rt||now-(S.good||0)>3e5)){S.rt=rt;S.good=now;S.off=m.now+rt/2-Date.now();}return true;}
  if(typeof m.k==='string'){srvCarsHear(m);return true;}
  if(m.c&&isFinite(m.c.H)){/* it was sent a moment ago */const ago=S.rt<1e9?clamp(Date.now()+S.off-m.c.now,0,3000):50;S.H=+m.c.H;S.at=now-ago;S.w=Array.isArray(m.c.w)?m.c.w.map(Number):null;return true;}return false;}
function srvTick(dt){const S=COOP.srv;if(!S||!COOP.ws||COOP.ws.readyState!==1)return false;const now=performance.now();if(now-S.ask>(S.n>4?60000:1500)){S.ask=now;S.n=(S.n||0)+1;COOP.ws.send(JSON.stringify({pi:Math.round(now)}));}
  if(!COOP.peers.size||S.H===null){S.last=null;S.sl='';return false;}
  if(RCLK.who!=='srv'||Math.abs(RCLK.off-S.off/1000)>.25){RCLK.who='srv';RCLK.k=null;RCLK.off=S.off/1000;RCLK.at=0;RCLK.fix=-1e9;}
  /* slept, or waited for the garage: the whole crew's clock goes on by as much */let me=W.day*24+W.hour;if(S.last!==null){const j=me-S.last-dt*.025;if(j>.1&&j<=24){COOP.ws.send(JSON.stringify({sk:Math.round(j*1000)/1000}));S.H+=j;}}
  /* and yours is brought to it, too slowly to see unless it's a long way out: rides, karts and trains go by it */const e=S.H+(now-S.at)/1000*.025-me,a=Math.abs(e)*40;me+=Math.abs(e)>.5?e:a>2.5?e*Math.min(1,dt*2):a<.05?0:Math.sign(e)*Math.min(Math.abs(e),dt*.025*(a>.8?.12:.035));W.day=Math.floor(me/24);W.hour=me-W.day*24;S.last=me;
  /* the same weather for everybody in the same country */const w=S.w;if(w){const L=landOf(bodyX(),bodyZ()),k=w[0]+L;W.wxTimer=99;if(S.sl!==k){S.sl=k;W.rainT=w[1]<(RAINY[L]??.40)?w[2]&&L!=='norvale'?STORMR:clamp(w[3],.5,.96):0;}}
  return true;}
async function wsConnect(){
  try{const r=await fetch('co-op');if(!(await r.json()).coop)throw 0;}catch(_){setStatus('Riding solo');return;}
  let crew=crewOk(location.hash.slice(1));try{crew=crew||crewOk(localStorage.getItem('lm-crew'));}catch(_){}
  COOP.web=true;useCrew(crew||freshCrew());
  addEventListener('hashchange',()=>{const c=crewOk(location.hash.slice(1));if(c&&c!==COOP.crew)useCrew(c);});
  const iv=$('coopInvite');iv.hidden=false;iv.onclick=async()=>{const u=inviteUrl();if(navigator.share){sendInvite('share');return;}try{await navigator.clipboard.writeText(u);iv.textContent='Link copied, now send it';}catch(_){prompt('Send this link to your riding mate',u);}setTimeout(()=>iv.textContent='Invite someone',2500);};
}
function setStatus(s){COOP.status=s;const e=$('coopSt');if(e)e.textContent=s;}
function gone(id){const m=COOP.mates.get(id);COOP.peers.delete(id);if(m){scene.remove(m.g,m.walk.g);undressMate(m);if(m.eng)try{m.eng.src.stop();}catch(_){}COOP.mates.delete(id);if(started)tell('mates',[m.name+' has clocked off.']);}
  if(!COOP.peers.size&&COOP.link)setStatus('Waiting for a riding mate');}
function heard(id,s){
  if(!s||typeof s!=='object'||!Array.isArray(s.p))return;
  if(!COOP.peers.has(id)&&COOP.peers.size>=7)return;
  const now=performance.now()/1000,P0=COOP.peers.get(id)||{};if(P0.raw===s)return;
  /* the same person twice: the one from before their line dropped goes */if(!P0.raw&&Array.isArray(s.u)&&s.u[0])for(const[o,q]of COOP.peers)if(o!==id&&q.raw&&Array.isArray(q.raw.u)&&q.raw.u[0]===s.u[0]&&now-q.at>1.5)gone(o);
  const b=s.p,x=num(b[0],WW.x0-900,WW.x1+900,0),y=num(b[1],-50,FAR_Y,0),z=num(b[2],FAR_Z-900,WW.z1+900,0);
  const j=shiftJobIn(s.j)||(Array.isArray(s.j)&&TIERS[s.j[1]]&&TIERS[s.j[1]].cargo[s.j[2]]&&jobPlace(s.j[3])?{key:String(s.j[0]).slice(0,24),tier:TIERS[s.j[1]],cargo:TIERS[s.j[1]].cargo[s.j[2]],dest:jobPlace(s.j[3]),left:num(s.j[4],-9999,99999,0),cond:num(s.j[5],0,100,100),pay:num(s.j[6],0,99999,0),at:['bay','hand','bike','shelf'][s.j[7]]||'bike',from:towns[s.j[8]]||towns[0]}:null);
  const live=num(s.t,0,1e15,0);
  const st={raw:s,at:P0.t===live&&P0.at?P0.at:now,t:live,name:cleanName(s.n)||'Rider',col:Math.round(num(s.c,0,BIKECOLS.length-1,0)),light:Math.round(num(s.l,0,2,0)),hair:Math.round(num(s.o,0,HAIRDOS.length-1,0)),t0:num(s.t0,0,1e15,9e15),x,y,z,yaw:num(b[3],-1e4,1e4,0),lean:num(b[4],-1,1,0),pitch:num(b[5],-1,1,0),steer:num(b[6],-1,1,0),v:num(b[7],-3,80,0),
    foot:!!b[8],fx:num(b[9],WW.x0-900,WW.x1+900,x),fy:num(b[10],-50,FAR_Y,y),fz:num(b[11],FAR_Z-900,WW.z1+900,z),fyaw:num(b[12],-1e4,1e4,0),walk:num(b[13],0,1.5,0),inside:!!b[14],
    pz:!!s.z,w:Array.isArray(s.w)?[num(s.w[0],0,24,12),num(s.w[1],0,1,0),num(s.w[2],0,1,0),Math.floor(num(s.w[3],0,1e6,0))]:null,job:j,ride:typeof s.r==='string'?s.r.slice(0,24):'',done:Array.isArray(s.d)?{key:String(s.d[0]).slice(0,24),pay:num(s.d[1],0,99999,0),ok:!!s.d[2]}:null,
    horn:num(s.h,0,1e9,0),wave:num(s.g,0,1e9,0),cars:typeof s.k==='string'?trafficOpen(s.k):Array.isArray(s.k)&&s.k.length<=2+45*6?s.k:null,gig:P0.gig,hornSeen:P0.hornSeen,waveSeen:P0.waveSeen};
  st.fer=s.f===0||s.f===1?s.f:-1;st.ffer=s.ff===0||s.ff===1?s.ff:-1;if(st.fer>=0){st.lx=clamp(st.x,-12,12);st.lz=clamp(st.z,-45,45);}if(st.ffer>=0){st.lfx=clamp(st.fx,-12,12);st.lfz=clamp(st.fz,-45,45);}
  st.sit=[1,2,3,4].includes(s.Z);st.lie=s.Z===3?'bath':s.Z===4?'lounge':0;st.pop=s.Z===2;   /* in the cinema: see cinema.js */
  st.dance=Math.round(num(s.e,0,15,0));
  st.bike=Math.round(num(s.B,0,FLEET.length-1,0));
  st.look=lookOk(s.a,st.hair);st.lk=st.look.join();
  st.dmg=num(s.m,0,100,0);st.tune=tuneClean(s.i);st.gau=Math.round(num(s.G,0,GAUGES.length-1,0));st.pol=polHeard(s.v);st.tow=resHeard(s.T);st.ind=s.y===1||s.y===-1?s.y:0;st.hire=Array.isArray(s.q)&&['solo','cars','mates'].includes(s.q[1])?{stamp:Math.floor(num(s.q[0],0,1e9,0)),kind:s.q[1],by:st.name,t0:num(s.q[2],0,1e10,0),until:num(s.q[3],0,1e10,0),pace:num(s.q[4],.8,1.6,1)}:null;st.run=Array.isArray(s.x)?[num(s.x[0],0,1e9,0),num(s.x[1],-1e3,1e5,0),num(s.x[2],0,1e4,0)]:null;
  st.room=Array.isArray(s.b)?Math.round(num(s.b[0],0,4,0)):0;st.shut=st.room&&!!s.b[2];st.inAt=st.room?num(s.b[1],0,1e15,0):0;onDeck(st);st.$=homeHeard(s.$);st.vis=borderHeard(s.V);trainHeard(st,s.R);trainDeck(st);nvHeard(s.N2);dmLifeHeard(s.N3);hrHeard(s.HR);swHeard(s.LS);thGoodsHeard(id,s.TG);gdHeard(s.GD);gbkHeard(s.GB);st.ski=skiHeard(s.S);st.sd=sledHeard(s.SD,st.name);st.ho=horseHeard(s.HO);petNameHeard(s.PN);st.dm=DMR.heard?DMR.heard(s.DM):null;st.tk=tkIn(s.TK,st.name);shiftHeard(st,s.PZ,P0);COOP.peers.set(id,st);
  deedMate(s.DE,st.name);achHeard(s.AC,st.name);crewHeard(st,P0);if(JSON.stringify(s.H)!==P0.bk){heardBest(st.name,s.H);}st.bk=JSON.stringify(s.H);
}
function onDeck(s){if(s.fer>=0){const b=BOATS[s.fer];s.x=b.x+s.lx;s.z=b.z+s.lz;}if(s.ffer>=0){const b=BOATS[s.ffer];s.fx=b.x+s.lfx;s.fz=b.z+s.lfz;}}
const awake=s=>performance.now()/1000-s.at<4&&!s.pz;
/* who keeps the clock: the earliest arrival who is awake (ties go by id-free arrival time, then name) */
function clockKeeper(){let b=null;for(const s of COOP.peers.values())if(awake(s)&&s.w&&(s.t0<COOP.t0||s.t0===COOP.t0&&s.name<COOP.name)&&(!b||s.t0<b.t0))b=s;return b;}
const coopGuest=()=>clockKeeper();

/* ---- what you look like to the others ---- */
function paintOwnBike(){const c=BIKECOLS[COOP.col][1];if(OWNBIKE)for(const b of[OWNBIKE.pk,OWNBIKE.fp]){b.baseCol=c;b.bentQ=-1;b.bodyMat.color.set(c);if(b.bodyMat.userData.fin)b.bodyMat.userData.fin.value=BIKECOLS[COOP.col][2]||0;}}
function myState(){
  const r1=(v,k)=>Math.round(v*k)/k,s={u:CREW.text&&performance.now()-CREW.textAt<5000?[CREW.me,CREW.say[0],CREW.say[1],CREW.text]:[CREW.me,CREW.say[0],CREW.say[1]],n:COOP.name||'Rider',i:tuneState(),G:GAUGE.on||null,T:resState(),H:bestState(),y:W.ind||null,v:polState(),m:Math.round(P.dmg||0)||null,b:[P.room||0,COOP.inAt||0,P.room&&HDOORS[P.room].shut?1:0],l:W.light,c:COOP.col,o:COOP.hair,t0:COOP.t0,t:Math.round(performance.now()),ck:Date.now()%1e8,
    p:[r1(P.pos.x,100),r1(P.pos.y,100),r1(P.pos.z,100),r1(P.yaw%6.28319,1000),r1(P.lean,100),r1(P.pitch||0,100),r1(P.steer,100),r1(P.v-(P.rev||0),10),P.foot?1:0,r1(FT.x,100),r1((FT.y||0)+(FT.hop||0),100),r1(FT.z,100),r1(FT.yaw%6.28319,100),r1(COOP.walk||0,100),P.inside?1:0],
    f:AB.bike>=0?AB.bike:null,ff:P.foot&&AB.foot>=0?AB.foot:null,z:paused||!started?1:null,w:[r1(W.hour,1000),r1(W.rain,1000),r1(W.rainT,100),W.day],q:hireOk(HIRE.mine)?[HIRE.mine.stamp,HIRE.mine.kind,r1(HIRE.mine.t0,100),r1(HIRE.mine.until,10),r1(HIRE.mine.pace,1000)]:null,x:HIRE.run?[HIRE.run.stamp,r1(HIRE.run.q,10),r1(HIRE.run.fin,100)]:null,r:COOP.ride?COOP.ride.key:null,d:COOP.done,h:COOP.horn,g:COOP.wave,j:null};
  if(CLUB.dance){s.e=CLUB.dance;s.p[12]=Math.round(clubYaw()%6.28319*100)/100;}else if(EMO.m){s.e=EMO.m;s.p[12]=Math.round((V3.k>.02?V3.yaw:FT.yaw)%6.28319*100)/100;}else s.e=null;   /* which dance, club.js, or what else, emotes.js */
  /* aboard a ferry: positions are given relative to the boat, so nobody slides about on deck */
  if(AB.bike>=0){const b=BOATS[AB.bike];s.p[0]=r1(P.pos.x-b.x,100);s.p[2]=r1(P.pos.z-b.z,100);}if(P.foot&&AB.foot>=0){const b=BOATS[AB.foot];s.p[9]=r1(FT.x-b.x,100);s.p[11]=r1(FT.z-b.z,100);}
  s.Z=CINE.sit?CINE.sit.lie==='bath'?3:CINE.sit.lie?4:CINE.pop?2:1:null;if(CINE.sit)s.p[10]=r1(CINE.sit.y,100),s.p[12]=r1(CINE.sit.yaw%6.28319,100);
  s.a=LOOK;   /* what you're wearing: see style.js */
  if(P.job&&P.job.shift)s.j=shiftJobOut(P.job);else if(P.job){const t=TIERS.indexOf(P.job.tier);if(!P.job.key)P.job.key=Math.random().toString(36).slice(2,10);s.j=[P.job.key,t,TIERS[t].cargo.indexOf(P.job.cargo),jobPlaceI(P.job.dest),Math.round(P.job.left),Math.round(P.job.cond),P.job.pay,['bay','hand','bike','shelf'].indexOf(P.job.at),towns.indexOf(P.job.from)];}
  s.$=homeState();
  s.SH=shedState();   /* petting and shearing: petting.js, shearing.js */
  s.AP=apState()||null;   /* which alpacas at Obertrab are bald today: alpacas.js */
  s.B=FLT.on||null;   /* which bike: its place in FLEET, fleet.js */
  s.V=borderState();if(hornNow())s.hk=hornNow();if(!PLNAME.on)s.pn=1;s.nk=nvBits()||null;s.dk=dmBits()||null;s.TB=bearNo()||null;{/* these two take turns */const c=Math.floor(performance.now()/1000)%10;if(c<1)s.AC=achOut();else if(c>4)s.DE=deedOut();}s.N2=nvState();s.N3=dmLifeState();s.HR=hrState();s.LS=swState();s.TG=thGoodsState();s.GD=gdState();s.GB=gbkState();   /* winter fittings, nvextras.js; doors, curtains and taps in Varnholt, nvtown.js */
  trainState(s,r1);shiftState(s);
  s.SD=sledState();   /* out with the dogs: sledrun.js */
  s.HO=horseState();s.S=skiState();   /* on skis or the chairlift: ski.js */
  s.DM=DMR.out?DMR.out():null;   /* on a ride at Festamar: dmpark.js */
  s.TK=tkOut();   /* in a kayak: ttkayak.js */
  s.PN=petNameState();   /* names given to animals: pets.js */
  if(srvCars())s.XU=roadExtras();s.k=trafficList();/* the far end of the traffic goes first, if there's a lot to say */if(s.k&&s.k.length>2){let n=JSON.stringify(s).length;n+=2-JSON.stringify(s.k).length;let q=trafficPack(s.k);const mx=COOP.link&&COOP.link.max||930;if(n+q.length>mx)q=q.slice(0,8+13*Math.max(1,Math.floor((mx-8-n)/13)));s.k=q;}return s;
}
/* the list in as few letters as it'll go, thirteen to a car, so that there's room for all of them. Half the road used to be left out, and which half changed every time */
function trafficPack(k){const y0=Math.round(P.pos.y);let q=c3(k[0]+200000)+c3(k[1]+200000)+c2(y0+1000);for(let i=2;i<k.length;i+=6)q+=c2(k[i])+c3(((k[0]*10+k[i+1])%TRPM+TRPM)%TRPM)+c2((k[i+2]/10-y0+200)*20)+c3(((k[1]*10+k[i+3])%TRPM+TRPM)%TRPM)+c2((k[i+4]/100+6.3)*600)+c1(k[i+5]/5);return q;}
/* where a car is, to a tenth of a metre, is said the same way wherever whoever's saying it happens to be: or the ones waiting at the lights would fidget as you rode up to them */
const TRPM=753571,trafficNear=(v,o)=>{let d=(v-o*10)%TRPM;if(d>TRPM/2)d-=TRPM;if(d<-TRPM/2)d+=TRPM;return Math.round(d);};
function trafficOpen(q){if(q.length<8||q.length>8+13*45)return null;const o=[d3(q,0)-200000,d3(q,3)-200000],y0=d2(q,6)-1000;for(let i=8;i+13<=q.length;i+=13)o.push(d2(q,i),trafficNear(d3(q,i+2),o[0]),Math.round((d2(q,i+5)/20-200+y0)*10),trafficNear(d3(q,i+7),o[1]),Math.round((d2(q,i+10)/600-6.3)*100),d1(q,i+12)*5);return o.some(v=>!isFinite(v))?null:o;}
/* the keeper tells the others where the nearby vehicles are: [ox,oz, then index,dx,y,dz,yaw,speed ...]. Fewer of them on a shift in Yunhai, so that the whole message stays under a thousand */
function trafficList(){
  if(srvCars()||clockKeeper())return null;const near=[...COOP.peers.values()].filter(s=>awake(s)&&Math.hypot(s.x-P.pos.x,s.z-P.pos.z)<950);if(!near.length)return null;
  const ox=Math.round(P.pos.x),oz=Math.round(P.pos.z),l=[];
  traffic.forEach((v,i)=>{if(!v.on)return;const m=v.mesh.position;let d=Math.hypot(m.x-ox,m.z-oz);for(const s of near)d=Math.min(d,Math.hypot(m.x-s.x,m.z-s.z));if(d<620)l.push([d,i,v,m]);});
  l.sort((a,b)=>a[0]-b[0]);const out=[ox,oz];for(const[,i,v,m]of l.slice(0,SHF.on&&ox>56000?14:44)){let a=v.yaw%6.28319;out.push(i+(+v.nv||0)*64,Math.round((m.x-ox)*10),Math.round(m.y*10),Math.round((m.z-oz)*10),Math.round(a*100),Math.round(v.speed*10));}
  return out;
}
/* near the keeper, their traffic replaces yours, so you both see the same lorry */
/* or, once there are two of you near each other, the server drives them for all of you, and nobody's pause or bad line is felt by anybody else (worker/index.js): COOP.sc={cars, raw, g: which lot, at} */
const srvCars=()=>COOP.sc&&performance.now()-COOP.sc.at<2500?COOP.sc:null;
function srvCarsHear(m){if(!m.k){COOP.sc=null;COOP.folAt=0;return;}const c=trafficOpen(m.k);if(!c)return;const o=COOP.sc;COOP.sc={cars:c,x:typeof m.x==='string'?m.x:'',raw:m,g:m.g,at:performance.now(),x0:bodyX(),z0:bodyZ()};if(o&&o.g!==m.g)COOP.lot=true;}
/* who the server can't know about for itself: the police behind you, the breakdown lorry, and people crossing [x,y,z,speed,yaw,half length,half width] */
function roadExtras(){const l=roadUsers().filter(u=>!u.me&&!u.mate).slice(0,8).map(u=>[u.x,u.y,u.z,u.v,Math.atan2(-u.fx,-u.fz),u.hl||0,u.hw||0].map(v=>Math.round(v*100)/100));return l.length?l:null;}
function followTraffic(){
  const sv=srvCars(),k=sv?{cars:sv.cars,raw:sv.raw,x:bodyX(),z:bodyZ()}:clockKeeper(),d=k?Math.hypot(k.x-bodyX(),k.z-bodyZ()):1e9,on=!!(k&&k.cars&&(sv||k.cars.length>2)&&d<(COOP.follow?880:640));
  /* one message without them, or late, is no reason to swap the whole road */if(on)COOP.folAt=performance.now();else if(COOP.follow&&d<880&&performance.now()-(COOP.folAt||0)<3000)return true;
  if(!on){if(COOP.follow){COOP.follow=null;/* the cars stay where they are, and drive on for you */let n=0;for(const v of traffic){const was=v.net;v.net=null;if(v.on&&was)adoptCar(v)?n++:despawn(v);}/* and if there's hardly anybody, fill the street, but not from right in front of you */if(n<6)trafficFill=2;}return false;}
  if(COOP.lot){/* somebody else's lot of cars now: these are yours for as long as you can see them */COOP.lot=false;COOP.follow=null;for(const v of traffic)if(v.net){v.net=null;if(v.on&&!adoptCar(v))despawn(v);}}
  if(COOP.follow!==k.raw){const first=!COOP.follow;COOP.follow=k.raw;const c=k.cars,ox=num(c[0],WW.x0-2000,WW.x1+2000,0),oz=num(c[1],FAR_Z-2000,WW.z1+2000,0),seen=new Set();
    const T=performance.now();/* yours that you can see stay for a while: nothing goes out like a light */if(first)for(const v of traffic)if(v.on){v.own=T+15000;}
    for(let q=2;q+5<c.length;q+=6){const v=traffic[c[q]&63];if(!v)continue;const n={x:ox+num(c[q+1],-2e4,2e4,0)/10,y:num(c[q+2],-500,FAR_Y*10,0)/10,z:oz+num(c[q+3],-2e4,2e4,0)/10,yaw:num(c[q+4],-700,700,0)/100,v:num(c[q+5],0,800,0)/10,sg:sv?sv.x[(q-2)/6]==='l'?1:sv.x[(q-2)/6]==='r'?-1:0:undefined};
      const far=Math.hypot(n.x-bodyX(),n.z-bodyZ());
      if(v.on&&!v.net){const m=v.mesh.position,gap=Math.hypot(m.x-n.x,m.z-n.z);/* the very same car, near enough: slide over to theirs */if(gap<40)v.own=0;else if(v.own>T&&Math.hypot(m.x-bodyX(),m.z-bodyZ())<230){seen.add(v);continue;}else if(Math.hypot(m.x-bodyX(),m.z-bodyZ())<230&&!carBehind(m))continue;}
      /* one you haven't got yet doesn't turn up under your wheels: it joins in when it's further off, or when you're not looking, or once it's plain it's going to stay there */
      if(!v.on&&far<(P.foot?45:P.v>3?130:60)&&!carBehind(n)){if(!v.jw||T-v.jw>9000)v.jw=T;if(T-v.jw<3500||far<6)continue;}v.jw=0;
      /* the line was bad for a moment and it's got a long way on: in front of your eyes it carries on from where it is, and changes over once you're not looking */
      if(v.on&&v.net&&T-(COOP.backAt||-9e9)>3000){const m=v.mesh.position;if(Math.hypot(m.x-n.x,m.z-n.z)>40&&Math.hypot(m.x-bodyX(),m.z-bodyZ())<230&&!carBehind(m)){v.net=null;if(adoptCar(v)){v.own=T+15000;seen.add(v);continue;}}}
      seen.add(v);v.nv=c[q]>>6;if(!v.on||!v.net){if(v.on&&Math.hypot(v.mesh.position.x-n.x,v.mesh.position.z-n.z)<40){v.net=n;v.netAt=T;v.speed=n.v;v.call=v.ask=null;continue;}v.call=v.ask=null;v.on=true;v.mesh.visible=true;v.mesh.position.set(n.x,n.y,n.z);v.yaw=n.yaw;v.mesh.rotation.set(0,n.yaw,0);v.near=false;v.pb=false;v.trYaw=null;}v.net=n;v.netAt=performance.now();v.speed=n.v;}
    /* one that's dropped off the end of a long list drives on by itself for a bit: it's usually back in the next one */const now=performance.now();for(const v of traffic){if(!seen.has(v)&&v.on&&(!v.net||now-(v.netAt||0)>900)){const m=v.mesh.position,d=Math.hypot(m.x-bodyX(),m.z-bodyZ());if(d<230&&!carBehind(m)&&(!v.net||(v.net=null,adoptCar(v)&&(v.own=now+15000))))continue;v.net=null;despawn(v);}}}
  return true;
}
const carBehind=m=>{const e=camera.matrixWorld.elements,x=m.x-e[12],z=m.z-e[14];return x*-e[8]+z*-e[10]<0;};
/* one of theirs becomes one of yours: put on the road it's standing on, going the way it's going. false: there's no road there */
function adoptCar(v){const m=v.mesh.position,R=roadAt(m.x,m.z,m.y);if(!R||!R.r||!R.r.edges||!(R.d<R.r.half+4))return false;const r=R.r,s=lerp(r.pts[R.i-1].s,r.pts[R.i].s,R.t),q=roadPointAt(r,s),e=edgeAt(r,s);if(!e||Math.abs(q.y-m.y)>5)return false;
  let dir=-Math.sin(v.yaw)*q.tx-Math.cos(v.yaw)*q.tz>=0?1:-1;if(dir>0&&!e.fwd||dir<0&&!e.bwd)return false;v.call=v.ask=null;v.e=e;v.s=clamp(s,e.s0+.1,e.s1-.1);v.dir=dir;const at=((m.x-q.x)*q.tz-(m.z-q.z)*q.tx)*dir;let b=1e9;for(const i of[0,1]){v.laneIx=i;const l=laneFor(v,e);if(Math.abs(l-at)<b-.01){b=Math.abs(l-at);v.lt=v.ln=l;v.bi=i;}}v.laneIx=v.bi;v.lane=b<3?at:v.ln;
  v.wait=0;v.go=v.box=v.jp=v.next=v.nx2=null;v.hold=0;v.tg=undefined;v.rx=undefined;v.trYaw=null;v.cruise=v.rural?rr(10,13):v.truck?rr(22,25):rr(.88,1.06);planNext(v);return true;}
function netCar(v,dt){const n=v.net;/* no word for a while: ease off, rather than drive into a field */if(performance.now()-(v.netAt||0)>450)n.v*=Math.exp(-dt*4);const m=v.mesh.position,fx=-Math.sin(n.yaw),fz=-Math.cos(n.yaw);n.x+=fx*n.v*dt;n.z+=fz*n.v*dt;
  const dx=n.x-m.x,dz=n.z-m.z;if(dx*dx+dz*dz>900)m.set(n.x,n.y,n.z);else{const k=1-Math.exp(-dt*8);m.x+=fx*n.v*dt;m.z+=fz*n.v*dt;m.x+=(n.x-m.x)*k;m.z+=(n.z-m.z)*k;}
  /* the ones on the far side of your mate, on roads you're too far from to have: not a lorry in an empty sky */v.mesh.visible=Math.hypot(m.x-bodyX(),m.z-bodyZ())<1350;
  /* on the ground that you've got: what they said a moment ago is a bit up the hill, or a bit down it */if((v.gt=(v.gt||0)-1)<0){v.gt=2+v.n%3;const g=surfaceH(m.x,m.z,n.y+.4);v.gy=isFinite(g)&&Math.abs(g-n.y)<3.5?g:n.y;}
  const oy=m.y;m.y+=((v.gy??n.y)-m.y)*(1-Math.exp(-dt*10));let d=n.yaw-v.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));v.yaw+=d*Math.min(1,dt*7);v.mesh.rotation.y=v.yaw;
  v.mesh.rotation.x=lerp(v.mesh.rotation.x,n.v>2?clamp((m.y-oy)/Math.max(.02,n.v*dt),-.2,.2):0,Math.min(1,dt*4));}
const mateWhere=m=>{const d=Math.hypot((m.s.foot?m.fx:m.x)-bodyX(),(m.s.foot?m.fz:m.z)-bodyZ());return m.s.pz||!awake(m.s)?'paused':d<40?'with you':d<1000?Math.round(d/10)*10+' m away':(d/1000).toFixed(1)+' km away';};
function crewIn(n){
  /* you both clocked on at once: whoever was second moves next door before Maud says hello */
  if(MSG.step===0){MSG.crewIn=n;for(const s of COOP.peers.values())if(s.room===P.room&&(s.inAt<COOP.inAt||s.inAt===COOP.inAt&&s.name<COOP.name)){P.room=0;if(!RSM.done)toHotel();}return;}
  /* who comes and goes is your mates' business. Maud only explains it, once */tell('mates',[n+' has clocked on.']);if(!told('crew'))tell('dispatch',[n+' is on today. {g} to beep or wave, {j} to ride along on their delivery, and {u} to catch them up. How far off they are is on your phone\'s home screen.']);}
/* two of you given the same hotel room, or two bikes left in the same spot: whoever came second moves over */
function sortOut(){
  if(P.room)for(const s of COOP.peers.values())if(awake(s)&&s.room===P.room&&(s.inAt<COOP.inAt||s.inAt===COOP.inAt&&s.name<COOP.name)){P.room=0;if(P.foot&&(P.inside===INN||NVIN.inn&&P.inside===NVIN.inn.in||DMSW.inn&&P.inside===DMSW.inn.in||DMSW.finn&&P.inside===DMSW.finn.in||DMSW.tinn&&P.inside===DMSW.tinn.in||DMSW.yinn&&P.inside===DMSW.yinn.in)){blackout(toHotel);return;}P.room=myRoom().n;break;}
  if(!P.foot||AB.bike>=0||Math.abs(P.v)>.1)return;const clash=(x,z)=>[...COOP.mates.values()].find(m=>m.s.fer<0&&Math.abs(m.s.v)<.3&&Math.hypot(m.s.x-x,m.s.z-z)<1.1),m=clash(P.pos.x,P.pos.z);
  if(!m||!(m.s.t0<COOP.t0||m.s.t0===COOP.t0&&m.s.name<COOP.name))return;
  for(let n=0;n<HROOMS.length;n++){const b=hotelBay(n);if(Math.hypot(b.x-P.pos.x,b.z-P.pos.z)<12&&!clash(b.x,b.z)){P.pos.set(b.x,surfaceH(b.x,b.z),b.z);P.yaw=b.yaw;return;}}
  for(const k of[1.5,-1.5,3,-3]){const x=P.pos.x+Math.cos(P.yaw)*k,z=P.pos.z-Math.sin(P.yaw)*k;if(!clash(x,z)){P.pos.x=x;P.pos.z=z;P.pos.y=surfaceH(x,z,P.pos.y);return;}}
}
const mateNear=(x,z,r)=>{for(const m of COOP.mates.values())if(Math.hypot(m.x-x,m.z-z)<r)return true;return false;};
/* everyone the cars should mind: you, and anybody riding with you */
function roadUsers(){const a=[{x:bodyX(),z:bodyZ(),y:P.foot?(FT.y??P.pos.y):P.pos.y,v:P.foot?0:P.v,fx:-Math.sin(P.yaw),fz:-Math.cos(P.yaw),ind:P.foot?0:W.ind,me:true}];
  if(POL.car){const c=POL.car;a.push({x:c.x,z:c.z,y:c.y,v:c.v||0,fx:-Math.sin(c.yaw),fz:-Math.cos(c.yaw),ind:0,hw:POLV[POLN[c.k||0]].wid/2+.03,hl:POLV[POLN[c.k||0]].len/2+.05});}
  if(RES.car){const c=RES.car;a.push({x:c.x,z:c.z,y:c.y,v:c.v||0,fx:-Math.sin(c.yaw),fz:-Math.cos(c.yaw),ind:0,hw:1.15,hl:4});if(c.out)a.push({x:c.ox,z:c.oz,y:c.y,v:0,fx:0,fz:1,ind:0,hl:.4});}
  for(const m of COOP.mates.values()){const s=m.s;a.push(s.foot?{mate:true,x:m.fx,z:m.fz,y:m.fy,v:0,fx:0,fz:0}:{mate:true,x:m.x,z:m.z,y:m.y,v:s.v,fx:-Math.sin(m.yaw),fz:-Math.cos(m.yaw),ind:s.ind});}
  for(const w of XERS)if(w.on)a.push({x:w.x,z:w.z,y:w.y,v:0,fx:0,fz:0,ind:0});   /* somebody crossing: people.js */
  return a;}

/* ---- your mates in the world ---- */
const mateNat=s=>typeof NATKEY!=='undefined'&&s.raw&&NATKEY[s.raw.na|0]||'aldmoor';
function makeMate(s){
  const g=new THREE.Group(),tilt=new THREE.Group();g.add(tilt);const col=BIKECOLS[s.col][1],lens=headM.clone(),bk=bikeOf(s.bike,{head:lens,tail:tailM,stand:true,gloves:true,col,dash:'still'});tilt.add(bk.g);gloveBike(bk,s.look[3]);
  /* their name is on the number plate */
  const pl=namePlate();plateSay(pl,plateWords(s.name,!(s.raw&&s.raw.pn)),mateNat(s));pl.position.set(0,.571,1.021);pl.rotation.x=-.2;tilt.add(pl);
  matePlate(pl,bk);
  const hp=new THREE.Mesh(hpG,hpMat);hp.position.z=-.8;hp.renderOrder=2;g.add(hp);
  const kit=courierKit(s.look,col),seat=makeCourier({kit,seed:s.hair}),walk=makeCourier({kit,seed:s.hair}),lid=newLid(kit);walk.g.scale.setScalar(cbTall(s.look));tilt.add(seat.g);scene.add(g,walk.g);for(const q of[g,walk.g])q.traverse(o=>{if(o.isMesh&&o!==hp)o.castShadow=GFX.q>=2;});
  return{pl,bike:s.bike,kit,lid,lk:s.lk,g,tilt,bk,lens,hp,seat,walk,ph:0,amp:0,s,name:s.name,hair:s.hair,col:s.col,x:s.x,y:s.y,z:s.z,yaw:s.yaw,fx:s.fx,fy:s.fy,fz:s.fz,fyaw:s.fyaw,lean:0,wv:0,eng:null};
}
/* they've changed: new clothes on the same bones, and the old ones thrown away */
function dressMate(m,s){const old=m.kit,kit=m.kit=courierKit(s.look,BIKECOLS[m.col][1]);m.lk=s.lk;dressCourier(m.seat,kit);dressCourier(m.walk,kit);m.walk.g.scale.setScalar(cbTall(s.look));m.lid.geometry=kit.G.lid;gloveBike(m.bk,s.look[3]);old.dispose();}
const undressMate=m=>{if(m.lid.parent)m.lid.parent.remove(m.lid);m.kit.dispose();dropBike(m.bk);};
const turn_=(a,b,k)=>{let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));return a+d*k;};
function updateMates(dt,live){
  const now=performance.now()/1000;
  for(const[id,s]of COOP.peers){
    let m=COOP.mates.get(id);
    if(m&&(m.col!==s.col||m.name!==s.name)){scene.remove(m.g,m.walk.g);undressMate(m);if(m.eng)try{m.eng.src.stop();}catch(_){}COOP.mates.delete(id);m=null;}
    if(!m){const fresh=!s.met;m=makeMate(s);COOP.mates.set(id,m);if(started&&!s.gig){crewIn(s.name);}s.gig=true;setStatus('Riding with '+[...COOP.peers.values()].map(q=>q.name).join(', '));}
    if(m.lk!==s.lk)dressMate(m,s);
    if(m.bike!==s.bike)rebikeMate(m,s);   /* stable.js */
    mateDash(m.bk.dash,s.gau);
    onDeck(s);if(s.fer>=0){m.x+=BOATS[s.fer].dx;m.z+=BOATS[s.fer].dz;}if(s.ffer>=0){m.fx+=BOATS[s.ffer].dx;m.fz+=BOATS[s.ffer].dz;}trainDeck(s);trainMate(m,s);
    const age=Math.min(now-s.at,.6),nv=m.s!==s;m.s=s;
    /* where they are now: last word plus how far they'll have gone since */
    const vx=-Math.sin(s.yaw)*s.v,vz=-Math.cos(s.yaw)*s.v,tx=s.x+vx*(age+.05),tz=s.z+vz*(age+.05),k=1-Math.exp(-dt*9);
    if(Math.hypot(tx-m.x,tz-m.z)>40){m.x=tx;m.z=tz;m.y=s.y;m.yaw=s.yaw;}
    m.x+=vx*dt;m.z+=vz*dt;m.x+=(tx-m.x)*k;m.z+=(tz-m.z)*k;m.y+=(s.y-m.y)*k;
    /* on a hill they'd sink into it going up and float coming down: the road under them, and however far off it they are themselves */
    if(!s.foot&&!(s.fer>=0)&&!(s.tb>=0)){if(nv||s.gap===undefined)s.gap=s.y-surfaceH(s.x,s.z,s.y+.6);if(s.gap>-1.5&&s.gap<12){m.gap=lerp(m.gap||0,s.gap,k);const h=surfaceH(m.x,m.z,s.y+.6)+m.gap;if(Math.abs(h-s.y)<2+s.v*.35)m.y=h;}}m.yaw=turn_(m.yaw,s.yaw,k);m.lean+=(s.lean-m.lean)*k;
    m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=m.yaw;m.tilt.rotation.z=s.foot?m.bk.tilt??.12:restLean(m.seat,m.bk)-m.lean;m.tilt.rotation.x=s.foot?0:s.pitch;
    m.bk.steer.rotation.y=-s.steer*(.08+.22*Math.max(0,1-s.v/18));for(const w of[m.bk.front,m.bk.rear])w.rotation.x-=s.v*dt/m.bk.R;
    if(m.bk.standMesh)m.bk.standMesh.visible=s.foot;setBikeInd(m.bk,s.ind);bendBike(m.bk,s.dmg);fitTune(m.bk,s.tune);setBikeCargo(m.bk,s.job&&s.job.at==='bike'?s.job:null);m.hp.visible=!s.foot&&s.light!==2&&FX.night.value>.08;m.hp.scale.set(1,1,s.light===1?1.9:1);m.lens.color.setHex(s.light===2?0x59564c:0xfff6dc);
    m.wv=Math.max(0,m.wv-dt);
    plateSay(m.pl,plateWords(m.name,!(s.raw&&s.raw.pn)),mateNat(s));
    if(s.horn!==s.hornSeen){if(s.hornSeen!==undefined&&live)beep(m,Math.floor(num(s.raw&&s.raw.hk,0,HORNS.length-1,0)));s.hornSeen=s.horn;}
    if(s.wave!==s.waveSeen){if(s.waveSeen!==undefined)m.wv=2.4;s.waveSeen=s.wave;}
    lidGoes(m.lid,s.foot,m.bk.g,s.inside&&s.room&&Math.hypot(s.fx-INN.x,s.fz-INN.z)<11?s.room:0);
    m.seat.g.visible=!s.foot;m.walk.g.visible=s.foot;if(s.foot)packShow(m.walk,m.name,s.fx,s.fz);else m.seat.bag.visible=!packOf(s.look).none;for(const h of m.bk.hands)h.visible=!s.foot;
    windOn(m.seat,s.foot?0:Math.abs(s.v));if(!s.foot){courierRide(m.seat,m.bk,dt,Math.abs(s.v)<.6,m.wv>0);}
    else{if(Math.hypot(s.fx-m.fx,s.fz-m.fz)>15){m.fx=s.fx;m.fy=s.fy;m.fz=s.fz;}const f=1-Math.exp(-dt*10);m.fx+=(s.fx-m.fx)*f;m.fy+=(s.fy-m.fy)*f;m.fz+=(s.fz-m.fz)*f;m.fyaw=turn_(m.fyaw,s.fyaw,f);m.ph+=dt*6.4*Math.max(.001,s.walk);m.amp=lerp(m.amp,Math.min(1.35,s.walk*1.15),Math.min(1,dt*8));
      m.walk.dance=s.dance;m.walk.sit=s.sit;m.walk.lie=s.lie;
      courierWalk(m.walk,m.ph,m.amp,m.wv>0);m.walk.g.position.set(m.fx,m.fy,m.fz);m.walk.g.rotation.y=m.fyaw;}
    trainMateEnd(m);
    /* their engine */
    if(audio&&audio.L&&SFX['engine-mid']){if(!m.eng)m.eng=ambLoop('engine-mid',true);if(m.eng){const t=audio.ac.currentTime,d=Math.hypot(m.x-bodyX(),m.z-bodyZ());setPos(m.eng.pan,m.x,m.y+.6,m.z);
      m.eng.g.gain.setTargetAtTime(live&&!s.foot&&!s.pz&&d<260?.25+.45*clamp(Math.abs(s.v)/40,0,1):0,t,.15);m.eng.src.playbackRate.setTargetAtTime((.62+.62*clamp(Math.abs(s.v)/50,0,1))*(FLEET[s.bike].snd.p||1),t,.12);m.eng.f.frequency.setTargetAtTime(P.inside?700:9000,t,.2);}}
  }
}

/* ---- jobs together ----
   J joins a mate's delivery: their destination on your GPS, and a share when it lands. Arrive together
   (both within 500 m) and it pays you both in full plus a fifth; otherwise the one who tagged along gets half. */
function mateJob(){for(const s of COOP.peers.values())if(s.job&&awake(s))return s;return null;}
function rideAlong(){
  if(COOP.ride){COOP.ride=null;note('Crew','You\'ve left the shared run');return;}
  if(P.job){toast('You\'ve a job of your own','Deliver it first');return;}
  const s=mateJob();if(!s){toast(COOP.peers.size?'Nobody has a job to join yet':'No riding mate here yet','Whoever picks one up, the other presses J');return;}
  COOP.ride={key:s.job.key,name:s.name,job:s.job,d:netDist(nearestTown(),s.job.dest)};note('Crew','Riding with '+s.name+': '+s.job.cargo.toLowerCase()+' to '+s.job.dest.name);
}
const nearestTown=()=>towns.reduce((a,l)=>Math.hypot(l.x-bodyX(),l.z-bodyZ())<Math.hypot(a.x-bodyX(),a.z-bodyZ())?l:a);
function rideDest(){return COOP.ride?COOP.ride.job.dest:null;}
function coopDelivered(job,pay,ok){ /* called by deliver(): returns the pay to use, and tells the others */
  if(!COOP.peers.size||!job.key)return pay;let help=null;for(const m of COOP.mates.values())if(m.s.ride===job.key&&Math.hypot(m.s.foot?m.fx-bodyX():m.x-bodyX(),m.s.foot?m.fz-bodyZ():m.z-bodyZ())<500)help=m.s;
  if(help)pay=Math.round(pay*1.2);COOP.done=[job.key,pay,ok?1:0];if(help)setTimeout(()=>note('Crew','You rode in together: £'+pay+' each, with the convoy bonus'),3300);return pay;}
function updateRide(){
  const r=COOP.ride;if(!r)return;let job=null;
  for(const s of COOP.peers.values()){if(s.job&&s.job.key===r.key){job=s.job;r.name=s.name;}
    if(s.done&&s.done.key===r.key){const d=Math.hypot(r.job.dest.x-bodyX(),r.job.dest.z-bodyZ()),pay=d<500?s.done.pay:Math.round(s.done.pay*.5);P.cash+=pay;ledger('Rode with '+r.name+' to '+r.job.dest.name,pay);if(s.done.ok)P.rep++;note('Bank','£'+pay+' · '+(d<500?'Delivered together, with the convoy bonus':r.name+' delivered it. Half share: ride in together for the full one'));sfx('delivery-done',.7);COOP.ride=null;return;}}
  if(job)r.job=job;else{r.lost=(r.lost||0)+1;if(r.lost>300){note('Crew','That run is over');COOP.ride=null;}}if(job)r.lost=0;
}
/* hop to your mate, when you're stopped with nothing on */
function jumpToMate(){
  const m=[...COOP.mates.values()][0];if(!m){toast('No riding mate here yet');return;}
  const w=!!m.s.foot&&isFinite(m.fx)&&Math.hypot(m.fx-m.x,m.fz-m.z)>80,X=w?m.fx:m.x,Z=w?m.fz:m.z;   /* walked, paddled or been driven off from their bike: it's them you're after */
  if(visaBars(X,Z)){const L=LANDS[landOf(X,Z)];toast(m.name+' is over in '+L.name,L.closed||'You need a visa of your own. '+((visaPlace(L.k)||{say:'The embassy in Aldbury does them'}).say));return;}
  if(P.job){toast('Not with a parcel on board','Deliver it first');return;}if(P.v>2){toast('Stop first');return;}
  const d=Math.hypot(X-bodyX(),Z-bodyZ());if(d<60){toast(m.name+' is right here');return;}
  if(w){let b=null,bd=1e12;for(const r of ROADS){if(r.rope||r.tunnel||r.cls==='pad'||r.noride)continue;const p0=r.pts[r.n>>1];if(Math.hypot(p0.x-X,p0.z-Z)-r.len>Math.sqrt(bd))continue;for(let i=2;i<r.n-2;i+=2){const p=r.pts[i],q=(p.x-X)**2+(p.z-Z)**2;if(q<bd){bd=q;b=p;}}}
    if(b){AB.foot=AB.bike=-1;P.foot=false;P.v=0;P.pos.set(b.x+b.tz*-1.6,b.y,b.z+b.tx*1.6);P.pos.y=surfaceH(P.pos.x,P.pos.z,b.y);P.yaw=Math.atan2(-b.tx,-b.tz);lookYaw=lookPitch=0;trafficFill=true;const k=Math.sqrt(bd);if(k>90)toast(m.name+' is '+kmText(k)+' from here','This is as near as the road goes. The rest is on foot');return;}}
  const r=roadAt(m.x,m.z,m.y),tx=r&&r.on?r.tx:-Math.sin(m.yaw),tz=r&&r.on?r.tz:-Math.cos(m.yaw);AB.foot=-1;AB.bike=m.s.fer;if(m.s.fer>=0){P.foot=false;P.v=0;P.pos.set(BOATS[m.s.fer].x-1.5,QUAY_H,m.z);P.yaw=m.yaw;lookYaw=lookPitch=0;trafficFill=true;return;}
  P.foot=false;P.v=0;P.pos.set(m.x-(-Math.sin(m.yaw))*7,m.y,m.z-(-Math.cos(m.yaw))*7);P.pos.y=surfaceH(P.pos.x,P.pos.z,m.y);P.yaw=m.yaw;lookYaw=lookPitch=0;trafficFill=true;
}
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT'||e.repeat||!started||paused||boardOpen||phoneOpen)return;const k=gameKey(e);
  if(k==='g'){if(P.foot)emoDown();else{COOP.horn++;beep(null);}}
  if(k==='j')rideAlong();if(k==='u')jumpToMate();});

/* ---- every frame ---- */
let _wx=0,_wz=0;
/* whose computer's clock the radio goes by. A message is always a little late, never early: so the least late of them is the nearest to right */
function radioKeep(k){if(k===RCLK.k)return;RCLK.k=k;const c=+(k.raw||{}).ck;if(!isFinite(c))return;let d=c-(Date.now()-(performance.now()-k.at*1000))%1e8;if(d>5e7)d-=1e8;if(d<-5e7)d+=1e8;d/=1000;if(Math.abs(d)>3600)return;if(RCLK.who!==k.name){RCLK.at=0;RCLK.fix=-1e9;}RCLK.off=RCLK.who===k.name?Math.max(d,RCLK.off-.0004):d;RCLK.who=k.name;}
function updateCoop(dt,live){
  /* your walking pace, for the others to see */
  if(P.foot){const v=dt>0?Math.hypot(FT.x-_wx,FT.z-_wz)/dt:0;COOP.walk=lerp(COOP.walk||0,clamp(v/2.2,0,1.3),.2);_wx=FT.x;_wz=FT.z;}else COOP.walk=0;
  if(!COOP.link&&!COOP.peers.size)return;
  const now=performance.now();
  /* back from a pause or another tab: whoever carried on keeps the clock */
  if(paused||now-(COOP.frame||now)>3500)COOP.away=true;else if(COOP.away){COOP.away=false;COOP.backAt=now;if(COOP.peers.size)COOP.t0=Date.now();}COOP.frame=now;
  if(COOP.link&&COOP.name&&now-COOP.sent>(COOP.peers.size?50:COOP.link.idle||50)&&started){COOP.sent=now;COOP.link.send(myState());}
  updateMates(dt,live);updateRide();
  if(live&&now-(COOP.sorted||0)>700){COOP.sorted=now;sortOut();}
  /* the keeper's clock and weather */
  if(srvTick(dt))return;
  const k=clockKeeper();/* nobody keeps it but you: then it's your own clock everybody goes by, and you do too. What was left over from the last one put the radios out by the difference */if(!k&&COOP.peers.size&&RCLK.who!==0){RCLK.off=0;RCLK.k=null;RCLK.who=0;RCLK.at=0;RCLK.fix=-1e9;}if(k){radioKeep(k);{/* their clock as it was when they said so, and it's gone on since. Anything that goes by the clock (rides, karts, trains) would jerk if yours were pulled
      back to an old answer all the time: so a small difference is made up a little at a time, too slowly to see */const old=clamp(performance.now()/1000-k.at,0,2),H=k.w[3]*24+k.w[0]+old*.025,me=W.day*24+W.hour,e=H-me,a=Math.abs(e)*40,n=me+(Math.abs(e)>.5?e:a>2.5?e*Math.min(1,dt*2):a<.12?0:Math.sign(e)*Math.min(Math.abs(e),dt*.025*(a>.8?.12:.035)));W.day=Math.floor(n/24);W.hour=n-W.day*24;}W.rainT=k.w[2];W.rain=lerp(W.rain,k.w[1],Math.min(1,dt*2));W.wxTimer=99;
    }
}
/* mates on the GPS and the phone map; g canvas, T world to screen, half sizes for the edge arrow */
function drawMates(g,T,w,h,big){for(const m of COOP.mates.values()){const x=m.s.foot?m.fx:m.x,z=m.s.foot?m.fz:m.z,[a,b]=T(x,z),c='#'+BIKECOLS[m.col][1].toString(16).padStart(6,'0');
  g.save();g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=3;if(a>6&&a<w-6&&b>(big?6:44)&&b<h-(big?6:38)){g.beginPath();g.arc(a,b,big?9:8,0,7);g.fill();g.stroke();if(big){g.font='800 14px Rubik, sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#0c0a1d';g.strokeText(m.name,a,b-14);g.fillStyle='#fff';g.fillText(m.name,a,b-14);}}
  else if(!big){const cy=132,q=Math.atan2(b-cy,a-w/2);g.translate(w/2+Math.cos(q)*108,cy+Math.sin(q)*78);g.rotate(q);g.beginPath();g.moveTo(11,0);g.lineTo(-7,-8);g.lineTo(-7,8);g.closePath();g.fill();g.stroke();}g.restore();}}

/* ---- the start card: your name, your colour ---- */
{const nm=$('coopName'),sw=$('coopCols');nm.value=COOP.name;
 nm.oninput=()=>{COOP.name=cleanName(nm.value);try{localStorage.setItem('lm-name',COOP.name);}catch(_){}};
 BIKECOLS.forEach(([n,c],i)=>{const b=document.createElement('button');b.type='button';b.title=n;b.setAttribute('aria-label',n+' bike');b.style.background='#'+c.toString(16).padStart(6,'0');b.onclick=()=>{COOP.col=i;try{localStorage.setItem('lm-col',i);}catch(_){}paintOwnBike();[...sw.children].forEach((q,k)=>q.classList.toggle('on',k===i));};b.classList.toggle('on',i===COOP.col);if(i<8)sw.appendChild(b);});   /* Norvale's paints: nvextras.js */
 const hw=$('coopHair');HAIRDOS.forEach(([n,c,l],i)=>{const b=document.createElement('button');b.type='button';b.title=n;b.setAttribute('aria-label',n+' hair');b.style.background='#'+c.toString(16).padStart(6,'0');if(l)b.className='long';b.onclick=()=>{COOP.hair=i;pickHair(i);try{localStorage.setItem('lm-hair',i);}catch(_){}[...hw.children].forEach((q,k)=>q.classList.toggle('on',k===i));};b.classList.toggle('on',hairIs(i));hw.appendChild(b);});
 {const xw=$('coopSex');['Man','Woman'].forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.textContent=n;const on=()=>[...xw.children].forEach((q,k)=>{q.classList.toggle('on',k===LOOK[0]);q.setAttribute('aria-pressed',k===LOOK[0]);});b.onclick=()=>{pickSex(i);on();};xw.appendChild(b);on();});}
 nm.addEventListener('keydown',e=>e.stopPropagation());
 $('go').addEventListener('click',()=>{if(!COOP.gone){COOP.gone=true;COOP.t0=Date.now();}if(!COOP.name){COOP.name='Rider '+(10+Math.floor(Math.random()*90));}paintOwnBike();});
 coopConnect();}
