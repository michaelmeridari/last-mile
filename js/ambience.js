/* ---------- the sound of places and people ----------
   Room and street loops, your own footsteps and those of people close by, voices, dogs and shop doors.
   Clips are made by tools/sounds; anything missing is simply silent. */
const AMB={street:null,rooms:{},step:0,was:null,espT:9,sayT:0,later:[]};
function ambLoop(name,panned){
  if(!audio||!SFX[name])return null;const ac=audio.ac,b=SFX[name],src=ac.createBufferSource();src.buffer=b[Math.floor(Math.random()*b.length)];src.loop=true;
  /* mp3s carry a sliver of silence at each end: loop just inside it */
  src.loopStart=.06;src.loopEnd=Math.max(.5,src.buffer.duration-.06);
  const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=16000;const g=ac.createGain();g.gain.value=0;src.connect(f);f.connect(g);let pan=null;
  if(panned){pan=makePanner();g.connect(pan);pan.connect(audio.sfxBus);}else g.connect(audio.sfxBus);
  src.start(0,Math.random()*src.buffer.duration);return{src,f,g,pan};}
const ROOM_LOOP={cafe:['cafe-room',.9],games:['arcade-room',.55],depot:['depot-room',.6]};
/* who somebody is by ear: voice and name go with how they look, and stay theirs */
const FOLK={f:['Maud','Priya','Bea','Nesta','Ada','Dilys','Wren','Jools'],m:['Old Terry','Callum','Mr Fenn','Hamish','Kofi','Sid','Gwyn','Ravi']};
const sexOf=w=>w.kind==='coat'?'f':'m';
function whoIs(w){const g=sexOf(w),n=Math.floor(w.look*997);return{g,name:FOLK[g][n%8],v:g+(n%2+1),par:n%2};}
function sayAt(key,x,y,z,vol){sfxAt(key,vol||1.7,x,y,z);}
function footing(){
  if(P.inside)return P.inside.type==='depot'?['step-pave',.32]:P.inside.type==='games'?['step-grass',.22]:['step-wood',.5];
  const r=roadAt(FT.x,FT.z,FT.y);if(r&&(r.on||r.d<r.r.half+3.2&&(r.r.cls==='street'||r.r.cls==='pedestrian'||(r.r.cls!=='lane'&&(p=>p&&p.type!=='village'&&Math.hypot(p.x-FT.x,p.z-FT.z)<p.R*.9)(placeOf(FT.x,FT.z))))))return['step-pave',.36];
  if(nearPad(FT.x,FT.z,0))return['step-pave',.36];return['step-grass',.42];}
function updateAmbience(dt,live){
  if(!audio||!audio.L)return;const t=audio.ac.currentTime,on=live&&!W.mute,x=bodyX(),z=bodyZ();
  /* murmur of the street: by how many people are actually about */
  if(!AMB.street)AMB.street=ambLoop('town-street');
  if(AMB.street){let n=0;for(const w of walkers)if(w.on&&Math.hypot(w.x-x,w.z-z)<42)n++;
    AMB.street.g.gain.setTargetAtTime(on?clamp(n/20,0,1)*.55*(P.inside?.12:1)*(1-W.rain*.5)*(P.foot?1:.75*(1-clamp(P.v/16,0,.9))):0,t,.7);AMB.street.f.frequency.setTargetAtTime(P.inside?700:16000,t,.15);}
  /* each kind of shop, heard from its own room; muffled until you're through the door */
  for(const type in ROOM_LOOP){const[name,v]=ROOM_LOOP[type];let L=AMB.rooms[type];if(!L){L=AMB.rooms[type]=ambLoop(name,true);if(!L)continue;}
    let b=null,bd=60;for(const s of SHELLS)if(s.type===type){const d=Math.hypot(s.x-x,s.z-z);if(d<bd){bd=d;b=s;}}
    if(!b){L.g.gain.setTargetAtTime(0,t,.4);continue;}
    const inn=P.inside===b,door=Math.hypot(b.fx-x,b.fz-z);if(inn)setPos(L.pan,x,(FT.y||0)+2.2,z);else setPos(L.pan,b.fx,b.y+1.5,b.fz);
    L.g.gain.setTargetAtTime(on?(inn?v:v*.75):0,t,.25);L.f.frequency.setTargetAtTime(inn?16000:lerp(3800,650,clamp((door-1)/14,0,1)),t,.15);}
  if(!on)return;
  /* your own feet */
  if(P.foot){const run=keys['shift'],n=Math.floor(FT.bob/(Math.PI*(run?1.7:1)));if(n!==AMB.step){AMB.step=n;const[s,v]=footing();sfx(s,v*(.8+Math.random()*.4)*(run?1.25:1));}}
  /* and other people's */
  let steps=0;for(const w of walkers){if(!w.on)continue;const n=Math.floor(w.phase/Math.PI);if(n===w.sn)continue;const first=w.sn===undefined;w.sn=n;if(first||steps>1||w.amp<.5||P.inside)continue;const d=Math.hypot(w.x-x,w.z-z);if(d<11){steps++;sfxAt('step-pave',.26,w.x,w.y,w.z);}
  }
  /* dogs have opinions about motorbikes */
  if(!P.inside)for(const w of walkers)if(w.on&&w.dog){const d=Math.hypot(w.x-x,w.z-z);if(!P.foot&&P.v>3&&d<13&&Math.random()<dt*.9||P.foot&&d<4&&Math.random()<dt*.12)sfxAt('dog-bark',.9,w.x,w.y+.5,w.z,5);}
  /* through a shop door: the bell, then a hello from behind the counter */
  if(P.inside!==AMB.was){const sh=P.inside||AMB.was;AMB.was=P.inside;if(sh.type!=='depot')sfxAt('shop-bell',.8,sh.fx,sh.y+2.4,sh.fz,1);
    if(P.inside&&(sh.helloAt||-99)<performance.now()/1000-90){sh.helloAt=performance.now()/1000;AMB.later.push([.9,()=>{if(P.inside===sh){const[a,b]=toWorld(sh,0,-5.1);sayAt('staff-'+sh.type,a,sh.y+1.6,b,1.8);}}]);}}
  if(P.inside&&P.inside.type==='cafe'){AMB.espT-=dt;if(AMB.espT<0){AMB.espT=14+Math.random()*18;const[a,b]=toWorld(P.inside,-2.6,-4);sfxAt('espresso',.7,a,P.inside.y+1.3,b);}}
  for(const q of AMB.later)q[0]-=dt;for(const q of AMB.later.filter(q=>q[0]<=0))q[1]();AMB.later=AMB.later.filter(q=>q[0]>0);
  AMB.sayT-=dt;
}
