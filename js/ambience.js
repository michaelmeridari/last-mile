/* ---------- the sound of places and people ----------
   Room and street loops, your own footsteps and those of people close by, voices, dogs and shop doors.
   Clips are made by tools/sounds; anything missing is simply silent. */
const AMB={street:null,rooms:{},step:0,was:null,espT:9,sayT:0,later:[]};
function ambLoop(name,panned){
  if(!audio||!SFX[name])return null;const ac=audio.ac,src=ac.createBufferSource();
  const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=16000;const g=ac.createGain();g.gain.value=0;src.connect(f);f.connect(g);let pan=null;
  if(panned){pan=makePanner();g.connect(pan);pan.connect(audio.sfxBus);}else g.connect(audio.sfxBus);
  /* mp3s carry a sliver of silence at each end: loop just inside it */
  return clipLoop(name,{src,f,g,pan},()=>{const d=src.buffer.duration;src.loopStart=.06;src.loopEnd=Math.max(.5,d-.06);return Math.random()*d;});}
const ROOM_LOOP={mall:['cafe-room',.5],track:['cafe-room',.6],cafe:['cafe-room',.9],games:['arcade-room',.55],depot:['depot-room',.6]};
/* who somebody is by ear: voice and name go with how they look, and stay theirs */
const FOLK={f:['Maud','Priya','Bea','Nesta','Ada','Dilys','Wren','Jools'],m:['Old Terry','Callum','Mr Fenn','Hamish','Kofi','Sid','Gwyn','Ravi']};
const sexOf=w=>w.kind==='coat'?'f':'m';
function whoIs(w){const g=sexOf(w),n=Math.floor(w.look*997);return{g,name:FOLK[g][n%8],v:g+(n%2+1),par:n%2};}
function sayAt(key,x,y,z,vol){sfxAt(key,vol||1.7,x,y,z);}
/* ways a country says what's underfoot in places of its own: (x,z,y)=>[sound, how loud] or null */
const FOOTS=[];
function footing(){
  if(!P.inside&&!HM.cur)for(const f of FOOTS){const q=f(FT.x,FT.z,FT.y);if(q)return q;}
  if(P.inside&&P.inside.type==='mall'){const m=mallSpot();return m==='clothes'||m==='cafe'?['step-wood',.5]:m==='games'||m==='foyer'||m==='film'||m==='kiosk'?['step-pave',.10]:['step-pave',.34];}
  if(P.inside)return P.inside.type==='depot'?['step-pave',.32]:P.inside.type==='games'?['step-pave',.12]:['step-wood',.5];
  if(typeof airFloor==='function'&&airFloor(FT.x,FT.z))return['step-pave',.32];
  if(typeof dmPathD==='function'&&typeof DMP!=='undefined'&&!HM.cur){const x=FT.x-DMP.X,z=FT.z-DMP.Z;if(Math.abs(x)<250&&z>-250&&z<183){if(z<-180?Math.abs(x)<11.5||x>27&&x<77&&z<-195:dmPathD(x,z)<.2)return['step-pave',.34];if(z>-180&&surfaceH(FT.x,FT.z,FT.y)-DMP.Y<.2)return['step-grass',z>118?.045:.09];}}
  if(AB.foot>=0||onQuay(FT.x,FT.z))return['step-pave',.2];
  /* indoors, on a deck, a jetty or a boat: anything held up off the ground is boards or stone, whatever is growing underneath it */
  if(HM.cur)return['step-wood',.5];if(typeof YA!=='undefined'&&YA.on>=0||typeof PLN!=='undefined'&&PLN.on)return['step-wood',.4];
  if(FT.x>30000&&FT.z>1500&&typeof dmRosa==='function'&&dmRosa(FT.x,FT.z)>-30)return['step-pave',.24];      /* Isola Rosetta is rock from end to end */
  if(surfaceH(FT.x,FT.z,FT.y)-groundH(FT.x,FT.z)>.22)return['step-pave',.28];
  const r=roadAt(FT.x,FT.z,FT.y);/* trodden earth: a footpath, a track, a dust road */if(r&&r.on&&EARTHY.has(r.r.mat||r.r.cls)&&(r.r.mat||r.r.cls)!=='plank')return['step-pave',.20];if(r&&(r.on||r.d<r.r.half+3.2&&(r.r.cls==='street'||r.r.cls==='pedestrian'||(r.r.cls!=='lane'&&(p=>p&&p.type!=='village'&&Math.hypot(p.x-FT.x,p.z-FT.z)<p.R*.9)(placeOf(FT.x,FT.z))))))return['step-pave',.36];
  /* parking courts and drives, pavements wherever they're laid, then yards and forecourts (a home's garden is grass) */
  if(typeof hyFlat==='function'&&hyFlat(FT.x,FT.z)!==null)return['step-grass',.09];      /* the stable yard is mud */
  if(courtAt&&courtAt(FT.x,FT.z)||r&&r.d<30&&pavedAt(FT.x,FT.z,r.y)!==null)return['step-pave',.36];
  if(YARDS.some(y=>!y.home&&Math.hypot(y.x-FT.x,y.z-FT.z)<(y.r>20?y.r-2:7)))return['step-pave',.36];return['step-grass',.09];}
/* ---- the countryside ----
   What you can hear depends on the land you've stopped on: birds over fields and in the woods by day, crickets
   and an owl after dark, wind on the moor and hills, waves by the sea. It sits under the engine, so it comes up
   as you slow down, and more again when you get off. */
const LAND={at:-9,farm:0,wood:0,moor:0,sea:0,town:0,gull:4,sheep:9,L:{}};
function readLand(x,z){
  const h=surfaceH(x,z,99);LAND.farm=fieldW(x,z,h);LAND.wood=LAND.moor=LAND.sea=LAND.town=0;let sd=1e9;
  for(const f of TER.forest)LAND.wood=Math.max(LAND.wood,smooth(-130,30,polySD(x,z,f.P)));
  for(const m of TER.moor)LAND.moor=Math.max(LAND.moor,smooth(-250,200,polySD(x,z,m.P)));
  for(const k of TER.hills){const u=(x-k.cx)/k.rx,v=(z-k.cz)/k.rz;LAND.moor=Math.max(LAND.moor,.8*smooth(1.1,.6,Math.sqrt(u*u+v*v)));}
  for(const p of PLACES)LAND.town=Math.max(LAND.town,(p.type==='city'?1:p.type==='town'?.8:.3)*smooth(p.R*1.1,p.R*.75,Math.hypot(x-p.x,z-p.z)));
  sd=Math.max(0,-seaSD(x,z));
  if(landOf(x,z)==='norvale'){LAND.farm=0;LAND.wood=nvRaw(x,z)&&nvTree(x,z,h,.3)*.8;LAND.moor=(.35+.6*smooth(250,700,h))*(AF.near(x,z)?.25:1);}
  if(landOf(x,z)==='dalmalio'){LAND.farm=.45*smooth(420,200,h);LAND.wood=0;LAND.moor=.12+.6*smooth(320,650,h);}
  if(landOf(x,z)==='altanuur'){LAND.farm=.10;LAND.wood=.5*alWoodK(x,z);LAND.moor=.75;}
  if(landOf(x,z)==='yunhai'){const j=yuBamboo(x,z);LAND.farm=.42*(1-j)*smooth(900,600,h);LAND.wood=.5*j;LAND.moor=.10+.5*smooth(700,1000,h);}
  if(landOf(x,z)==='tortanya'){const j=ttWild(x,z);LAND.farm=.32*(1-j);LAND.wood=.55*j;LAND.moor=.30*(1-j)+.3*smooth(150,320,h);}
  LAND.sea=.86*Math.max(0,1-sd/170)**2.2+.14*smooth(650,40,sd);LAND.gulls=smooth(1500,120,sd);
}
function updateCountry(dt,on,x,z){
  const t=audio.ac.currentTime;if((LAND.at-=dt)<0){LAND.at=1;readLand(x,z);}
  const h=W.hour,day=smooth(4.6,6.2,h)*smooth(21,19.2,h),night=1-smooth(4,5.6,h)*smooth(21.6,20,h),dawn=1+.5*smooth(4.6,5.6,h)*smooth(8.5,6.5,h),dry=1-W.rain*.8;
  /* and none of it reaches you a long way up: no waves among the clouds */const high=smooth(75,14,bodyY()-Math.max(0,groundH(x,z)))*(typeof plAboard==='function'&&plAboard()?.3:1);
  const quiet=high*(P.inside?.1:1)*(P.foot?1:.62*(1-clamp(P.v/24,0,1))**2),up=1-LAND.town*.75,open=1-LAND.wood*.6;
  const mix={birds:day*dawn*dry*up*Math.max(LAND.farm*.8,LAND.wood*.9,LAND.town*.5,LAND.moor*.22),forest:LAND.wood*.9,'moor-wind':(LAND.moor*.95+.12*LAND.farm+.3*LAND.sea)*open*(1+W.rain*.4),
    coast:LAND.sea*(1-LAND.town*.35)*.95,'night-field':night*dry*up*Math.max(LAND.farm,LAND.wood*.7,LAND.moor*.35,.25)*.8};
  for(const k in mix){const L=LAND.L[k]||(LAND.L[k]=ambLoop(k));if(!L)continue;L.g.gain.setTargetAtTime(on?mix[k]*quiet:0,t,on?1.1:.2);L.f.frequency.setTargetAtTime(P.inside?600:16000,t,.2);}
  if(!on||P.inside||quiet<.12)return;
  if(LAND.gulls>.1&&day>.3&&(LAND.gull-=dt)<0){LAND.gull=(5+Math.random()*13)/Math.sqrt(LAND.gulls);const a=Math.random()*6.28,r=14+Math.random()*30;sfxAt('gull',.9*quiet*(.3+.7*LAND.gulls)*dry,x+Math.cos(a)*r,bodyY()+14+Math.random()*10,z+Math.sin(a)*r);}
  /* sheep, but only from a field that's down to grass */
  if(day>.2&&LAND.farm>.5&&LAND.town<.3&&(LAND.sheep-=dt)<0){LAND.sheep=8+Math.random()*22;const a=Math.random()*6.28,r=25+Math.random()*35,sx=x+Math.cos(a)*r,sz=z+Math.sin(a)*r;if(cropAt(sx,sz)[5]==='grass')sfxAt('sheep',1.5*quiet,sx,bodyY()+.8,sz);}
}
const bodyY=()=>P.foot?(FT.y||P.pos.y):P.pos.y;
function updateAmbience(dt,live){
  /* things said or done a moment later: also with the sound off, or where there isn't any */
  if(live&&AMB.later.length){for(const q of AMB.later)q[0]-=dt;for(const q of AMB.later.filter(q=>q[0]<=0))q[1]();AMB.later=AMB.later.filter(q=>q[0]>0);}
  if(!audio||!audio.L)return;const t=audio.ac.currentTime,on=live&&!W.mute,x=bodyX(),z=bodyZ();
  /* murmur of the street: by how many people are actually about */
  if(!AMB.street)AMB.street=ambLoop('town-street');
  if(AMB.street){let n=0;for(const w of walkers)if(w.on&&Math.hypot(w.x-x,w.z-z)<42)n++;
    AMB.street.g.gain.setTargetAtTime(on?clamp(n/20,0,1)*.55*(P.inside?.12:1)*(1-W.rain*.5)*(P.foot?1:.75*(1-clamp(P.v/16,0,.9))):0,t,.7);AMB.street.f.frequency.setTargetAtTime(P.inside?700:16000,t,.15);}
  /* each kind of shop, heard from its own room; muffled until you're through the door */
  for(const type in ROOM_LOOP){const[name,v]=ROOM_LOOP[type];let L=AMB.rooms[type];if(!L){L=AMB.rooms[type]=ambLoop(name,true);if(!L)continue;}
    let b=null,bd=60;for(const s of SHELLS)if(s.type===type&&s.al!=='inn'){/* an inn is somewhere to be quiet */const d=Math.hypot(s.x-x,s.z-z);if(d<bd){bd=d;b=s;}}
    if(!b){L.g.gain.setTargetAtTime(0,t,.4);continue;}
    const inn=P.inside===b||!!b.unit&&P.inside===b.unit&&Math.hypot(b.x-x,b.z-z)<9,door=Math.hypot(b.fx-x,b.fz-z);if(inn)setPos(L.pan,x,(FT.y||0)+2.2,z);else setPos(L.pan,b.fx,b.y+1.5,b.fz);
    L.g.gain.setTargetAtTime(on?(inn?v:v*.75):0,t,.25);L.f.frequency.setTargetAtTime(inn?16000:lerp(3800,650,clamp((door-1)/14,0,1)),t,.15);}
  updateCountry(dt,on,x,z);
  if(!on)return;
  /* your own feet */
  if(P.foot&&!(typeof SWM!=='undefined'&&SWM.on)){const run=(FT.gv||0)>2.6,n=Math.floor(FT.bob/Math.PI-.5);/* a foot comes down at every half pi and pi after: gait.js */if(n!==AMB.step){AMB.step=n;const[s,v]=footing();sfx(s,v*(.8+Math.random()*.4)*(run?1.25:1));}}
  /* and other people's */
  let steps=0;for(const w of walkers){if(!w.on)continue;const n=Math.floor(w.phase/Math.PI);if(n===w.sn)continue;const first=w.sn===undefined;w.sn=n;if(first||steps>1||w.amp<.5||P.inside)continue;const d=Math.hypot(w.x-x,w.z-z);if(d<11){steps++;sfxAt('step-pave',.26,w.x,w.y,w.z);}
  }
  /* dogs have opinions about motorbikes */
  if(!P.inside)for(const w of walkers)if(w.on&&w.dog){const d=Math.hypot(w.x-x,w.z-z);if(!P.foot&&P.v>3&&d<13&&Math.random()<dt*.9||P.foot&&d<4&&Math.random()<dt*.12)sfxAt('dog-bark',.9,w.x,w.y+.5,w.z,5);}
  /* through a shop door: the bell, then a hello from behind the counter */
  if(P.inside!==AMB.was){const sh=P.inside||AMB.was;AMB.was=P.inside;if(sh.type!=='home'&&sh.type!=='club'&&sh.type!=='depot'&&(sh.type!=='hotel'||Math.hypot(FT.x-sh.fx,FT.z-sh.fz)<5))sfxAt('shop-bell',.8,sh.fx,sh.y+2.4,sh.fz,1);
    if(P.inside&&sh.type!=='hotel'&&sh.type!=='home'&&(sh.helloAt||-99)<performance.now()/1000-90){sh.helloAt=performance.now()/1000;AMB.later.push([.9,()=>{if(P.inside===sh){const[a,b]=sh.type==='depot'?toWorld(sh,-3.5,.5):toWorld(sh,0,-5.1);sayAt('staff-'+sh.type,a,sh.y+1.6,b,1.8);}}]);}}
  if(P.inside===INN&&!INN.hi&&W.hour>5&&W.hour<11&&toLocal(INN,FT.x,FT.z)[1]>1.8){INN.hi=1;const[a,b]=toWorld(INN,-4.6,2.4);AMB.later.push([.6,()=>sayAt('staff-hotel',a,INN.y+1.6,b,1.8)]);}
  if(P.inside&&P.inside.type==='mall'&&mallSpot()==='cafe'){AMB.espT-=dt;if(AMB.espT<0){AMB.espT=14+Math.random()*18;sfxAt('espresso',.7,bodyX(),P.inside.y+1.3,bodyZ()+2);}}
  if(P.inside&&P.inside.type==='cafe'){AMB.espT-=dt;if(AMB.espT<0){AMB.espT=14+Math.random()*18;const[a,b]=toWorld(P.inside,-2.6,-4);sfxAt('espresso',.7,a,P.inside.y+1.3,b);}}
  AMB.sayT-=dt;
}
