/* ---------- messages: everything the game needs to tell you comes by phone ----------
   Two contacts: Maud on dispatch at Last Mile, and Aldmoor Recovery. Their words are on the left, yours
   on the right, with a few replies to pick from. When a message lands the top of the phone slides up in
   the corner and buzzes. Notes from other apps (the bank, the wildlife book) slide up quietly. */
const PALS={dispatch:{name:'Maud',sub:'Last Mile dispatch',col:'#c8643c',i:'M'},recovery:{name:'Recovery',sub:'Aldmoor Recovery',col:'#3f7fd8',i:'R'},mates:{name:'Mates',sub:'Your crew',col:'#7a4aa8',i:'☺'},world:{name:'Global',sub:'Everyone playing',col:'#2f8fa8',i:'G'}};
const MSG={th:{dispatch:[],recovery:[],mates:[],world:[]},opt:{dispatch:[],recovery:[],mates:[],world:[]},q:{dispatch:[],recovery:[],mates:[],world:[]},typing:{},un:{dispatch:0,recovery:0,mates:0,world:0},view:'dispatch',told:{},step:0,way:null,held:null,banner:null,bq:[],bt:0,dirty:true,t:0,idle:0,stuck:0,stuckAt:-999,wasFuel:100,wasWarm:100,wasJob:null,ring:0};
try{Object.assign(MSG.told,JSON.parse(localStorage.getItem('lm-told')||'{}'));}catch(_){}
function told(k){if(MSG.told[k])return true;MSG.told[k]=1;try{localStorage.setItem('lm-told',JSON.stringify(MSG.told));}catch(_){}return false;}
/* {w} in a message is whatever key that action is on */
const kk=s=>s.replace(/\{(.)\}|\{(\w+)\}/g,(_,a,b)=>keyLabel(a||b));
/* send some messages in a row, then offer replies: [label, what happens, keep] */
function tell(who,lines,opts,must){const q=MSG.q[who];lines.forEach((l,i)=>q.push({must,s:kk(l),t:i?.7+Math.min(1.7,l.length*.014):.35}));if(opts)q.push({o:opts,t:.25});MSG.dirty=true;}
function pushMsg(who,me,s){const hh=Math.floor(W.hour),mm=Math.floor((W.hour-hh)*60);MSG.th[who].push({me,s,h:String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')});if(MSG.th[who].length>40)MSG.th[who].shift();MSG.dirty=true;}
const reading=who=>(phoneOpen&&phApp==='msg'||MSG.lap)&&MSG.view===who&&(MSG.lap||!MSG.list||FLIP.on>=0);   /* lap: Natter's open on the laptop */
function reply(i){const who=MSG.view,l=optsFor(who),o=l[i];if(!o)return;pushMsg(who,true,o[0]);MSG.opt[who]=MSG.opt[who].filter(q=>q!==o&&q[2]&&q[2]!==o[2]);sfx('phone-pop',.45);MSG.idle=0;if(o[1])o[1]();MSG.dirty=true;}

/* ---- what you can always ask ---- */
function optsFor(who){
  if(who==='world')return BELLS.world==='off'&&COOP.web?[['Turn it back on',()=>{BELLS.world='on';saveBells();worldOpen();}]]:[];if(MSG.q[who].length)return[];if(who==='mates'&&COOP.mates.size)return[...MSG.opt.mates,['Send a photo',()=>LT.on?ltOpen('photos'):openApp('photos')],...SAYS.map((s,i)=>[s,()=>sayMate(i)])].slice(0,6);if(MSG.opt[who].length)return MSG.opt[who];if(PALS[who].opts)return PALS[who].opts();
  if(who==='mates')return[['Invite somebody',()=>openApp('crew')]];
  if(who==='recovery')return[['Send the truck, please (£40)',()=>truck()],[homeNick()?'Can you take me home? (free)':'Can you drop me at my hotel? (free)',()=>lift()]];
  if(P.job)return[['How am I doing for time?',()=>{const j=P.job,km=(routeDist(j.dest)/1000).toFixed(1);tell('dispatch',[j.left>=0?km+' km to '+j.dest.name+' with '+fmtTime(j.left)+' on the clock.':km+' km to go and you\'re over time. Get it there in one piece and we\'ll still see something for it.']);}],
    ['I can\'t do this one',()=>tell('dispatch',['I can send somebody else, but it\'ll cost you a point of reputation. Sure?'],[['Yes, sorry',()=>dropJob()],['No, I\'ll finish it',()=>tell('dispatch',['Good. Mind how you go.'])]])],['Remind me how something works',helpMenu]];
  return[['Any work going?',()=>offer(true)],['Where\'s the racetrack?',trackTip],['Remind me how something works',helpMenu]];
}
function dropJob(){P.job=null;P.rep=Math.max(0,P.rep-1);MSG.opt.dispatch=[];tell('dispatch',['Not to worry. Somebody will come and collect it.']);}
function helpMenu(){const T=(l,...s)=>[l,()=>tell('dispatch',s)];
  tell('dispatch',['Course. What\'s puzzling you?'],[
    T('Riding','{w} to go, {s} to brake, {a} and {d} to steer. Once you\'ve stopped, hold {s} to back up.','{q} and {e} are your indicators, and people do tend to let you in. {l} goes through your lights: dipped, full beam, off. The mouse wheel sets a speed limiter.','Space is your handbrake, and it\'ll swing the back round if you\'re steering. On foot, it\'s a jump.','Every key is in Controls on the pause screen ({p}), and you can change any of them.'),
    T('Jobs and pay','Ask me for work, or see the desk inside any depot. Your parcel\'s in your bay out the back: {e} to pick it up, and again by the bike to strap it on.','You can lift it off again wherever you like and go the rest of the way on foot.','At the other end, carry it in, put it under the right sign in the back, then tell the desk. You get paid on condition, with a bit extra if you\'re quick.','Distance and time left are across the top of your GPS. The little crate on your dash is how the parcel\'s feeling.'),
    T('Fuel and keeping warm','Park by a pump at any services, get off with {b}, then hold {f}.','Cafés are the cure for cold. Walk in and press {e} at the counter.'),
    T('The police','Keep somewhere near the limit, stop on red and stay off the pavement, and you\'ll never meet them.','If you see blue lights in your mirrors, pull in on the left and wait. They\'ll come to you.'),
    T('Riding with a mate','Ring them from the Crew app on your phone, or send them a link from there. Then you\'ll share the roads. {g} beeps or waves, {j} joins their delivery and {u} catches you up to them.')]);}

/* ---- jobs by message: Maud holds one for you at a depot nearby ---- */
function offer(asked){
  const near=towns.filter(t=>!visaBars(t.x,t.z)).sort((a,b)=>Math.hypot(a.x-bodyX(),a.z-bodyZ())-Math.hypot(b.x-bodyX(),b.z-bodyZ())),from=near[Math.random()<.7?0:1]||near[0],T=TIERS.filter(t=>!t.rep||P.rep>=t.rep),j=makeJob(from,pick(T));
  const a='£'+j.pay+' for '+({Standard:'a standard run',Express:'an express run',Priority:'a priority run',Fragile:'something fragile'})[j.tier.name]+': '+j.cargo.toLowerCase()+' from '+from.name+' to '+j.dest.name+', '+(j.d/1000).toFixed(1)+' km.';
  tell('dispatch',asked?[a]:[P.done&&MSG.soon?pick(['While you\'re over that way, there\'s this if you want it.','Nice work. Fancy another?','There\'s one going near you, no pressure.']):pick(['Something\'s just come in, if you\'re at a loose end.','No rush, but this one\'s near you.','If you fancy some work, I\'ve got one close by.']),a],[['I\'ll take it',()=>{MSG.held=j;MSG.way=from;tell('dispatch',['It\'s yours. I\'ve put the '+from.name+' depot on your GPS, and it\'ll be waiting in the back. Give them your name at the desk.']);},'job'],['Anything else?',()=>offer(true),'job'],['Not right now',()=>{MSG.idle=-120;tell('dispatch',['Righto. You know where I am.']);},'job']]);
}

/* ---- recovery ---- */
function truck(){PALS.recovery.sub=resName();if(P.cash<40){tell('recovery',['It\'s £40 for the truck, and you\'re short. I\'ll run you back '+(homeNick()?'home':'to your hotel')+' for nothing if you like.'],[['Go on then',()=>lift()],['I\'ll manage',null]]);return;}
  if(RES.car){tell('recovery',['We\'re already on our way. Look out for the orange lights.']);return;}
  if(AB.bike>=0){tell('recovery',['The truck won\'t fit on the ferry with everybody else. Give us a ring when you\'re ashore.']);return;}
  if(callTruck()){tell('recovery',['On our way. Stay by the bike and look out for the orange lights.']);if(phoneOpen)MSG.later=[1.8,()=>setPhone(false)];return;}
  tell('recovery',['We can\'t get the truck in there, so we\'ll come and fetch you.']);MSG.later=[1.6,()=>blackout(()=>{const l=recover();tell('recovery',['That\'s you at '+l.name+', with enough in the tank to be going on with. £40 on your account.']);})];}
function lift(){tell('recovery',['No bother. Hop in.']);MSG.later=[1.6,goHotel];}
function goHotel(){blackout(()=>{const nv=landOf(bodyX(),bodyZ())==='norvale';if(RES.car){RES.car=null;RES.st=null;}toHotel();if(nv){if(phoneOpen)setPhone(false);tell('recovery',[NVIN.inn&&P.inside===NVIN.inn.in?'That\'s you at the Golden Chamois in Varnholt, room '+P.room+'. Your bike\'s in the bays outside'+(bikeLoaded()?', and your parcel\'s still on it.':'.'):homeNear()?'Back at '+homeNick()+'. Your bike\'s outside.':'That\'s you at Varnholt, by our depot. Your bike\'s next to you and there\'s a café round the corner.']);return;}if(phoneOpen)setPhone(false);if(alInnHere()){tell('recovery',['That\'s you at '+P.inside.name.replace(/^The/,'the')+' in '+P.inside.loc.name+'. Your bike\'s outside'+(bikeLoaded()?', and your parcel\'s still on it.':'.')]);return;}if(landOf(bodyX(),bodyZ())==='altanuur'){tell('recovery',['We\'ve set you down by the road. It\'s the only one, so you can\'t miss it.']);return;}if(DMSW.yinn&&P.inside===DMSW.yinn.in){tell('recovery',['That\'s you at the Unhurried Crane in Lanshu, room '+P.room+'. Your bike\'s in the bays out front'+(bikeLoaded()?', and your parcel\'s still on it.':'.')]);return;}if(landOf(bodyX(),bodyZ())==='yunhai'&&!yuHomeHere()){tell('recovery',['We\'ve set you down by the nearest depot. They\'ve put the kettle on. They always have.']);return;}if(DMSW.tinn&&P.inside===DMSW.tinn.in){tell('recovery',['That\'s you at the Long Verandah in Halumeca, room '+P.room+'. Your bike\'s in the bays out front'+(bikeLoaded()?', and your parcel\'s still on it.':'.')]);return;}if(DMSW.inn&&P.inside===DMSW.inn.in){tell('recovery',['That\'s you at the Rondine in Portamare, room '+P.room+'. Your bike\'s in the bays by the road'+(bikeLoaded()?', and your parcel\'s still on it.':'.')]);return;}tell('recovery',['Back at '+(homeNick()||'the Lantern')+'. Your bike\'s outside'+(bikeLoaded()?', and your parcel\'s still on it.':'.')]);});}
function ringRecovery(){PALS.recovery.sub=resName();setPhone(true);MSG.direct=1;openApp('msg');MSG.view='recovery';MSG.un.recovery=0;MSG.dirty=true;if(!MSG.th.recovery.length)tell('recovery',[resName()+'. What do you need?']);}

/* ---- the first shift ---- */
/* where you've woken up for it: js/creator.js can start you abroad. The depot is the one nearest your hotel */
const tutLand=()=>MSG.tl||(MSG.tl=landOf(bodyX(),bodyZ()));
function tutDepot(){if(MSG.dep)return MSG.dep;const k=tutLand(),x=bodyX(),z=bodyZ();return MSG.dep=(k==='aldmoor'?null:towns.filter(t=>landOf(t.x,t.z)===k).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0])||HOTEL.depot;}
function tutWay(){const k=tutLand();if(k==='aldmoor')return'go down the corridor and out through the lobby, then turn '+(HOTEL.s.sd>0?'left':'right');
  const nv=k==='norvale',yu=k==='yunhai',S=nv?NVSITES.nvinn:yu?DMHOUSE.yuinn:DMHOUSE.dminn,b=nv?nvBay((P.room||1)-1):yu?yuInnBay((P.room||1)-1):dmInnBay((P.room||1)-1),ox=nv?S.ox:0,oz=nv?S.oz:-1,r=-(b.x-S.x)*oz+(b.z-S.z)*ox>0;
  return'take the stairs down and go out through the lobby to the street, then turn '+(r?'right':'left');}
function greeting(){const h=W.hour;return h>=4&&h<12?'Morning':h<18&&h>=12?'Afternoon':'Evening';}
function firstShift(){
  MSG.step=1;const more=[['Morning'===greeting()?'Morning, Maud. Ready when you are':'Hello, Maud. Ready when you are',getUp,'tut'],['I know the ropes. What\'s going?',()=>{MSG.step=9;told('tutorial');offer(true);},'tut']];
  tell('dispatch',[greeting()+'! Maud here, on dispatch at Last Mile. Welcome to '+LANDS[tutLand()].name+'.','You\'re in room '+P.room+' at '+({norvale:'the Golden Chamois',dalmalio:'the Rondine',yunhai:'the Unhurried Crane'}[tutLand()]||'the Lantern Hotel')+', on us. I\'ll send you your work on here, and anything else you need to know.'],more);
}
function getUp(){MSG.step=2;tell('dispatch',['Lovely. It\'s {w} {a} {s} {d} to get about, with the mouse to look round. Hold {shift} if you\'re in a hurry.','Your bike\'s in the hotel\'s parking bays. Open your door with {e}, '+tutWay()+'. Stand next to it and press {b} to get on.'],[['On my way down',null,'tut'],['Can I change the keys?',()=>tell('dispatch',['You can. Press {p} to pause, then Controls. Everything\'s listed there.']),'tut']]);}
function onBike(){MSG.step=3;MSG.opt.dispatch=[];const d=tutDepot();MSG.way=d;tell('dispatch',['There you are. {w} to go, {s} to brake, {a} and {d} to steer. Hold {s} once you\'ve stopped to back up. {q} and {e} are your indicators.','The left-hand screen on your bars is the GPS. I\'ve set it for our '+d.name+' depot, so follow the green line.']);}
function atDepot(){MSG.step=4;tell('dispatch',['That\'s the depot. Pull up outside, get off with {b} and walk in. Press {e} at the desk to see what\'s going.','Take any job you fancy. The number of the job picks it.']);}
function firstJob(j){MSG.step=5;tell('dispatch',['Good choice. Your parcel\'s out the back, in bay '+(myBay()+1)+'. It\'s through the yellow doorway next to the desk.','Press {e} to pick it up, carry it out, and press {e} by the bike to strap it on. Nobody\'s timing you until then.']);}

function deliveredMsg(j,pay,onTime,dr){MSG.soon=1;
  const c=Math.round(j.cond),bad=c<60;
  tell('dispatch',[j.dest.name+' have signed for it'+(onTime?'':', late')+'. £'+pay+' in your account.'+(bad?' It turned up at '+c+'%, so go gently next time.':c>97&&onTime?' Not a scratch on it.':'')+(dr>0?' Reputation up to '+P.rep+'.':dr<0?' They weren\'t thrilled, so your reputation\'s down to '+P.rep+'.':'')]);
  if(MSG.step>0&&MSG.step<9){MSG.step=9;told('tutorial');tell('dispatch',['That\'s your first one done. From here, message me when you want work, or stop at any depot.','If you\'re ever stuck, {r} rings Recovery. They\'ll come out to you, or run you back to your hotel.']);}
  if(P.done>=2&&!told('track'))setTimeout(trackTip,9000);
  if(P.rep>=3&&!told('priority'))tell('dispatch',['People are asking for you by name. You can have priority jobs now: medical, mostly. Good money, short on time.']);
  /* something else nearby, once you've had a breather */
  MSG.idle=36;
}

/* ---- things worth a message, as they come up ---- */
function watchThings(dt){
  const M=MSG,riding=!P.foot&&AB.bike<0,busy=M.step>0&&M.step<5;
  if(M.step===2&&!P.foot||M.step===1&&!P.foot)onBike();
  if(M.step===3&&Math.hypot(tutDepot().x-bodyX(),tutDepot().z-bodyZ())<45)atDepot();
  if(P.job&&P.job!==M.wasJob){const j=P.job;M.held=null;M.way=null;M.opt.dispatch=M.opt.dispatch.filter(o=>o[2]!=='job');if(busy)firstJob(j);
    if(j.sea&&!told('ferry'))tell('dispatch',['That one goes over the water, so the GPS will take you to the quay. Ride on when the boat\'s in, and get off and stretch your legs if you like. There\'s a café aboard.']);
    if(j.tier.fragile&&!told('fragile'))tell('dispatch',['One thing with fragile: brake early and stay on the tarmac. They\'ll notice.']);}
  /* each step of a first delivery, as you get to it */
  {const j=P.job;if(j&&j.at!==M.wasAt){
     if(j.at==='bike'&&j.going&&!told('strapped'))tell('dispatch',['All set. '+j.dest.name+' is on your GPS, with your distance and time along the top. The clock\'s running now.','Knocks and crashes bring the condition down, and we\'re paid on condition. No heroics.'],null,true);
     if(j.at==='shelf'&&!told('shelved'))tell('dispatch',['That\'s the one. Now tell them at the desk, and you\'re paid.']);}
   if(j&&j.at==='bike'&&!M.near&&Math.hypot(j.dest.x-P.pos.x,j.dest.z-P.pos.z)<45){M.near=1;if(j.dest.type==='home'){if(!told('homedrop'))tell('dispatch',['It\'s somebody\'s front door, this one. They\'ll be out on the step. Take the parcel off the bike with {e}, walk up and hand it over.']);}else if(j.dest.type==='door'){if(!told('doordrop'))tell('dispatch',['This one goes to the counter, not a depot. Get off, take the parcel off the bike with {e}, walk in and hand it over.']);}else if(!told('dropoff'))tell('dispatch',['Nearly done. Get off, take the parcel off the bike with {e}, and carry it through to the back.','The shelves have signs. This one goes under '+DROPS[j.tier.name].name+'.']);}
   if(!j)M.near=0;M.wasAt=j&&j.at;}
  M.wasJob=P.job;
  if(M.way&&Math.hypot(M.way.x-bodyX(),M.way.z-bodyZ())<(M.way.type==='track'?70:32)&&P.v<6){if(M.way.type==='services'&&P.fuel<90){}else M.way=null;}
  if(M.way&&M.way.type==='services'&&P.fuel>60)M.way=null;
  /* fuel */
  if(P.fuel<20&&M.wasFuel>=20&&P.fuel>0){const s=nearServices(),first=!told('fuel');tell('dispatch',[first?'Your bike says it\'s under a fifth of a tank. Pull in at any services, park by a pump, get off with {b} and hold {f}.':'You\'re getting low on fuel again.'],[['Take me to the nearest pump',()=>{M.way=s;tell('dispatch',[s.name+', '+(routeDist(s)/1000).toFixed(1)+' km. It\'s on your GPS.']);},'fuel'],['I\'ll keep an eye on it',null,'fuel']]);}
  if(P.fuel<=0&&M.wasFuel>0)needHelp('You\'ve run dry, by the look of it. '+(supFull()?'There\'s petrol in that jerrycan of yours: H beside the bike. Or ':'')+'£40 and we\'ll come out with half a tank for you.');
  M.wasFuel=P.fuel;
  /* cold, wet, dark */
  if(P.warm<38&&M.wasWarm>=38&&!busy)tell('dispatch',[told('cold')?'You sound frozen. Find a café.':'I can hear your teeth from here. Your hands go first when you\'re cold, so get into a café and have something hot.']);M.wasWarm=P.warm;
  if(riding&&!busy){if(W.rain>.3&&!told('rain'))tell('dispatch',[(landOf(bodyX(),bodyZ())==='norvale'?'Snow\'s here. You\'ve less grip in it':'Rain\'s here. You\'ve less grip in the wet')+', so brake early and take the bends slower.']);
    if(FX.night.value>.55&&!told('night'))tell('dispatch',['Getting dark. {l} switches between dipped and full beam.']);}
  if(P.job&&P.job.left<0&&!P.job.lateTold){P.job.lateTold=1;tell('dispatch',['You\'re over time on that one. Still worth bringing in, just not for full money.'],null,true);}
  if(P.job&&P.job.cond<45&&!P.job.condTold){P.job.condTold=1;tell('dispatch',['What are you doing to that parcel? It\'s down to '+Math.round(P.job.cond)+'%.']);}
  /* going nowhere with the throttle open */
  const go=keys['w']||keys['arrowup'];M.stuck=!P.foot&&go&&P.v<.6&&P.fuel>0&&AB.bike<0?M.stuck+dt:0;
  if(M.stuck>5&&M.t-M.stuckAt>90){M.stuckAt=M.t;needHelp('You don\'t seem to be getting anywhere. Want a hand?');}
  /* quiet for a while: something comes in */
  if(!busy&&!P.job&&!COOP.ride&&!M.held&&M.step===9&&!M.q.dispatch.length&&!M.opt.dispatch.length)M.idle+=dt;
  if(M.idle>50&&$('phNet').textContent!=='No signal'){M.idle=-60;offer();M.soon=0;}   /* no work from Maud where she can't reach you: it comes when there's a bar again */
}
function nearServices(){let b=null,bd=1e12;for(const l of LOCS){if(l.type!=='services'||visaBars(l.x,l.z))continue;const d=Math.hypot(l.x-P.pos.x,l.z-P.pos.z)+(landOf(l.x,l.z)!==landOf(P.pos.x,P.pos.z)?3e4:0);if(d<bd){bd=d;b=l;}}return b;}
function needHelp(s){MSG.opt.recovery=[];tell('recovery',[s],[['Send the truck, please (£40)',()=>truck()],[homeNick()?'Take me home (free)':'Take me back to the hotel (free)',()=>lift()],['I\'m all right, thanks',()=>tell('recovery',['Right you are. Ring if you need us.'])]],true);}

/* ---- the phone in the corner ---- */
function note(app,s){const ch=noteGroup(app);if(bellOf(ch).m&&!SHF.on){KEPT.l=[ltClock()+' '+app+': '+keyText(s),...KEPT.l].slice(0,8);KEPT.un++;return;}MSG.bq.push({who:null,ch,name:app,s:keyText(s),t:3.4});}
/* where Maud finds you when you come in: your bed, or wherever you left off */
function wokeSay(){const d=Math.hypot(P.pos.x-bodyX(),P.pos.z-bodyZ()),bk=!P.foot?', and you\'re on the bike':d<60?', and the bike\'s right there':d<1500?', and the bike\'s '+(d<300?'just down the way':'about '+(d<950?Math.round(d/100)*100+' metres':'a kilometre')+' off'):', and the bike\'s a long way off';
  if(HM.cur&&ownHome())return'. You\'re at home'+(d<150?', and the bike\'s outside.':bk+'.');
  if(!(RSM.done&&P.inside!==INN)&&!homeNick()&&P.inside===INN)return'. You\'re in room '+P.room+' again'+(d<150?', and the bike\'s in the bays outside.':bk+'.');
  if(!RSM.done)return'. You\'re in your room'+(d<150?', and the bike\'s outside.':bk+'.');
  let q=null,bd=1e9;const L=landOf(bodyX(),bodyZ());for(const p of PLACES){if(landOf(p.x,p.z)!==L)continue;const d=Math.hypot(p.x-bodyX(),p.z-bodyZ())/p.R;if(d<bd){bd=d;q=p;}}if(bd>4)q=null;const nm=q?q.name:(LANDS[L]||LANDS.aldmoor).name;return'. You\'re where you left off'+(nm?', '+(!q||bd<1.3?'in ':'out near ')+nm:'')+bk+'.';}
function updateMessages(dt,live){
  const M=MSG;if(!live)return;{const h=Math.floor(W.hour),c=String(h).padStart(2,'0')+':'+String(Math.floor((W.hour-h)*60)).padStart(2,'0');if(c!==M.clock)$('phT').textContent=M.clock=c;}M.t+=dt;
  if(M.step===0&&M.t>1.8){if(M.told.tutorial){M.step=9;tell('dispatch',[greeting()+wokeSay()],[['Any work going?',()=>offer(true),'tut'],['Remind me how something works',helpMenu,'tut']]);}else firstShift();if(M.crewIn){const n=M.crewIn;M.crewIn=null;crewIn(n);}}
  if(M.later&&(M.later[0]-=dt)<=0){const f=M.later[1];M.later=null;f();}
  watchThings(dt);
  for(const who in M.q){const q=M.q[who];M.typing[who]=q.length&&q[0].s;if(!q.length)continue;if((q[0].t-=dt)>0)continue;const m=q.shift();M.dirty=true;
    if(m.o){M.opt[who]=[...m.o,...M.opt[who].filter(o=>o[2]&&!m.o.some(n=>n[2]===o[2]))].slice(0,6);continue;}
    pushMsg(who,false,m.s);const bl=bellOf(who);if(reading(who)){if(bl.s&&!bl.m)sfx('phone-pop',.3);continue;}
    M.un[who]++;if(bl.m&&!m.must&&!(who==='dispatch'&&M.step>0&&M.step<9))continue;const b=M.banner&&M.banner.who===who?M.banner:M.bq.find(b=>b.who===who);if(b){b.s=m.s;b.name=PALS[who].name;b.t=6.5;b.new=1;}else M.bq.push({who,name:PALS[who].name,s:m.s,t:6.5});}
  /* the banner: one at a time, and the first one waits for you */
  const el=$('phN'),ph=$('phone');
  if(M.banner){const b=M.banner;const wait=b.who&&b.who!=='world'&&!M.told.tab&&!phoneOpen;if(!wait)b.t-=dt;if(b.new){b.new=0;showBanner(b);}
    if(wait&&b.who!=='world'&&(M.ring-=dt)<0){M.ring=3.6;bellRing(b.who);}
    if(b.t<=0||b.who&&reading(b.who)){M.banner=null;ph.classList.remove('peek');el.classList.remove('on');M.bt=.45;}}
  else if((M.bt-=dt)<=0&&M.bq.length){const b=M.bq.shift();if(!(b.who&&(reading(b.who)||!BELLS.pop&&M.told.tab))){M.banner=b;showBanner(b);bellRing(b.who||b.ch);if(b.who)M.ring=3.6;}}
  $('phTip').hidden=!(M.banner&&M.banner.who&&!M.told.tab&&!phoneOpen);
  chatTick();if(phoneOpen&&phApp==='msg')drawChat();
}
function buzzPhone(){const p=$('phone');sfx('phone-buzz',.6);p.classList.remove('buzz');void p.offsetWidth;p.classList.add('buzz');}
function showBanner(b){const el=$('phN'),p=$('phone');el.querySelector('b').textContent=b.name;el.querySelector('span').textContent=b.who?PALS[b.who].sub:'';el.querySelector('p').textContent=b.s;el.style.setProperty('--c',b.who?PALS[b.who].col:'#3a3f58');el.classList.add('on');
  p.style.setProperty('--pk',(el.offsetTop+el.offsetHeight+16)+'px');p.classList.add('peek');$('phTip').textContent='Press '+keyLabel('tab')+' to open your phone';$('phTip').style.bottom=(el.offsetTop+el.offsetHeight+34)+'px';}
/* opening the phone: straight to whoever is trying to reach you */
function phoneStart(){const n=k=>MSG.un[k]&&!bellOf(k).m,u=MSG.banner&&MSG.banner.who||(n('mates')?'mates':n('world')&&!n('dispatch')&&!n('recovery')?'world':n('recovery')?'recovery':n('dispatch')?'dispatch':null);if(u){told('tab');MSG.view=u;return'msg';}return'home';}
function unread(){return Object.values(MSG.un).reduce((a,b)=>a+b,0)+KEPT.un;}
function drawChat(){
  const M=MSG,who=M.view;if(M.un[who]){M.un[who]=0;M.dirty=true;}const ty=!!M.typing[who];if(ty!==M.ty){M.ty=ty;M.dirty=true;}if(!M.dirty)return;M.dirty=false;
  const mk=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e;};
  const tabs=$('phWt'),ts=tabs.scrollTop;tabs.innerHTML='';for(const id in PALS){if(id==='world'&&!COOP.web||PALS[id].opts&&!MSG.th[id].length)continue;const p=PALS[id],b=mk('button',id===who?'on':'');b.dataset.pal=id;const i=mk('i','',p.i);i.style.background=p.col;const d=mk('div');d.append(mk('b','',p.name),mk('small','',p.sub));b.append(i,d);if(M.un[id])b.append(mk('em','',M.un[id]));if(bellOf(id).m){const q=mk('span','mut');q.innerHTML=bellSvg('m',14);q.title='Muted';b.append(q);b.setAttribute('aria-label',p.name+', muted');}tabs.append(b);}
  /* lots of friends: two rows and a bit, and whoever you're talking to in sight */
  tabs.scrollTop=ts;if(who!==M.tabOn){M.tabOn=who;const b=tabs.querySelector('.on');if(b&&(b.offsetTop<tabs.scrollTop||b.offsetTop+b.offsetHeight>tabs.scrollTop+tabs.clientHeight))tabs.scrollTop=b.offsetTop-6;}
  const l=$('phWm');l.innerHTML='';if(!M.th[who].length)l.append(mk('div','none',who==='recovery'?'Stuck, or out of fuel? They come out to you.':who==='world'?(BELLS.world==='off'?'Global chat is switched off.':'Nobody\'s said anything yet. Go on.'):who==='mates'?'Whoever you ride with, and anyone who rings you.':'No messages yet'));
  M.th[who].forEach((m,k)=>{const p=M.th[who][k-1];if(!p||p.h!==m.h&&p.me!==m.me&&!m.me)l.append(mk('div','when',m.h));if(m.n&&!m.me&&(!p||p.n!==m.n||p.h!==m.h)){const q=mk(m.w?'button':'div','nm',m.n);if(m.w){q.dataset.w=m.w;q.title='Mute '+m.n;}l.append(q);}l.append(m.pic?shrPic(m):mk('div',m.me?'bub me':'bub',m.s));});if(ty){const t=mk('div','bub ty');t.append(mk('i'),mk('i'),mk('i'));l.append(t);}
  const r=$('phWr');r.innerHTML='';optsFor(who).forEach((o,i)=>{const b=mk('button','');b.dataset.rep=i;b.append(mk('kbd','',i+1),document.createTextNode(o[0]));r.append(b);});
  dressChat(who);l.scrollTop=l.scrollHeight;
}
$('phW').addEventListener('click',e=>{const t=e.target.closest('[data-pal]');if(t){MSG.view=t.dataset.pal;MSG.dirty=true;return;}const r=e.target.closest('[data-rep]');if(r)reply(+r.dataset.rep);});
$('phone').addEventListener('click',()=>{if(!phoneOpen&&started&&!paused)setPhone(true);});
addEventListener('keydown',e=>{if(!(e.target&&e.target.tagName==='INPUT')&&!(typeof mlOn==='function'&&mlOn())&&!e.repeat&&started&&!paused&&!boardOpen&&phoneOpen&&phApp==='msg'&&/^[1-6]$/.test(e.key))reply(+e.key-1);});
$('toHotel').onclick=()=>{setPause(false);if(boardOpen)closeBoard();blackout(()=>toHotel());tryLock();};
