buildHomes();buildNvTown();
gfxInit();
drawLeaderboard();
loadModels();
/* ---------- main loop ---------- */
let last=performance.now(),dashTimer=0,gIdx=0;
const tmpV=new THREE.Vector3();
/* t: how long the last frame really took. The world gives up at a twentieth of a second and runs slow; the little games don't. at: when the world was last drawn */
const FRAW={t:0,at:0};
function frame(now){
  requestAnimationFrame(frame);const f0=performance.now();
  /* behind the launcher, and built: nothing to do till Play's pressed */if(window.LMIN&&!LMIN.LMSHOWN&&window.LMAT&&LMAT.done){last=now;return;}
  let dt=clamp((now-last)/1000,0,.05);const rdt=dt;FRAW.t=clamp((now-last)/1000,0,.25);last=now;
  /* one sum gone wrong and the screen would stay black for good: back behind your own eyes instead */if(!isFinite(rig.position.x+rig.position.y+rig.position.z+leanG.rotation.x+leanG.rotation.z+head.rotation.x)){rig.position.set(bodyX(),(P.foot?FT.y||0:P.pos.y)+1.65,bodyZ());rig.rotation.set(0,P.foot?FT.yaw:P.yaw,0);leanG.rotation.set(0,0,0);head.rotation.set(0,0,0);rig.updateWorldMatrix(true,true);}
  updateLands(!started);      /* js/lands.js: whatever's wanted where you are now is there before anything looks for it */
  if(!started||paused||boardOpen||LWT.on)dt=boardOpen&&!LWT.on?dt:0;
  const live=started&&!paused&&!boardOpen&&!LWT.on;
  if(!started)menuTick();     /* menu.js */

  /* time & weather */
  clockTo(clockS()+dt);
  updateFerries(dt,live);updateTrain(dt,live);updateBorder(dt);updateWildlife(dt,live);updateTrack(dt,live);updateDoors(dt);updateInd(dt);updatePolice(dt,live);updateRescue(dt,live);updateDamage(dt,live);
  W.wxTimer-=dt;if(W.wxTimer<0){const L=landOf(bodyX(),bodyZ());if(W.rainT<.1&&rnd()<(RAINY[L]??.40)){/* one shower in six is a storm (storm.js) */const st=rnd()<.17&&L!=='norvale';W.rainT=st?STORMR:rr(.6,.96);W.wxTimer=st?rr(140,210):rr(80,160);}else{W.rainT=0;W.wxTimer=rr(150,330);}}
  W.rain+=clamp(W.rainT-W.rain,-dt*.06,dt*.06);
  const night=applyTime(W.hour,Math.max(W.rain,SEAK.k));stormTick(dt,live);
  const RD=nvRoad(),grip=(1-W.rain*BT.wet*RD.w)*RD.g;      /* snowy roads and winter tyres: nvextras.js */

  /* where am I: which road, and how high */
  const RI=roadAt(P.pos.x,P.pos.z,P.pos.y);P.road=RI;
  const onRoad=AB.bike>=0||(RI&&RI.on)||onQuay(P.pos.x,P.pos.z)||nearPad(P.pos.x,P.pos.z,30);
  if(RI&&RI.on)P.lastLim=limOf(RI.lim);

  /* bike physics */
  const ride=live&&!P.foot&&!snek.on;
  const thr=ride&&(keys['w']||keys['arrowup'])&&P.fuel>0&&engineOk()?1:0;
  const brk=ride&&(keys['s']||keys['arrowdown'])?1:0;
  const st=ride?((keys['d']||keys['arrowright'])?1:0)-((keys['a']||keys['arrowleft'])?1:0):0;
  P.steer+=(st-P.steer)*Math.min(1,dt*(5+P.v/14)*tuneSteer(st,P.steer));
  const vmax=(onRoad?BT.vm*RD.v:BT.off*RD.o)*dmgPower();
  const lim=P.limiter?P.limiter/3.6:1e9;const thrE=thr*clamp((lim-P.v)/1.2,0,1);
  let acc=thrE*BT.pow*Math.max(0,1-P.v/vmax);
  if(P.v>lim+.5)acc-=3;
  acc-=brk*BT.brake*(1-W.rain*BT.wetB*RD.w)*RD.b;
  /* space: the back brake, locked. It bites less than the front, but it lets the tail step out */
  const hb=ride&&keys[' ']&&!phoneOpen?1:0;acc-=hb*BT.brake*.62*(1-W.rain*BT.wetB*RD.w)*RD.b;
  acc-=.35+P.v*P.v*.0012;
  if(!onRoad)acc-=P.v>BT.off*RD.o?22:P.v*BT.mud*RD.m;
  acc-=9.8*Math.sin(P.pitch||0)*.45*(P.pitch>0?BT.climb:1);          /* hills slow you down and speed you up */
  P.v=Math.max(0,P.v+acc*dt);
  const cold=P.warm<30?(1-P.warm/30):0;
  const jitter=cold*Math.sin(now*.011)*.12;
  const turn=tuneTurn(P.v,BT)*grip*Math.min(1,P.v/3);
  {const kick=hb&&P.v>4?P.steer*turn*dt*1.1:0;P.yaw-=kick;P.slide=clamp((P.slide||0)+kick,-.7,.7)*Math.exp(-dt*(hb?1.6:3.6));if(Math.abs(P.slide)<.002)P.slide=0;if(hb&&P.v<.5&&!P.rev)P.v=0;}
  P.yaw-=(P.steer+jitter)*turn*dt;
  P.lean+=(P.steer*Math.min(P.v/18,1)*.42*BT.lean-P.lean)*Math.min(1,dt*6);
  /* walking the bike backwards: hold S while stopped */
  P.revHold=(brk&&!thr&&P.v<.3)?(P.revHold||0)+dt:0;
  P.rev=lerp(P.rev||0,P.revHold>.35?1.3:0,Math.min(1,dt*4));if(P.rev<.02)P.rev=0;
  if(P.rev>0)P.yaw+=P.steer*.55*(P.rev/1.3)*dt;
  {const h=P.yaw+(P.slide||0);P.pos.x+=-Math.sin(h)*(P.v-P.rev)*dt;P.pos.z+=-Math.cos(h)*(P.v-P.rev)*dt;}
  if(!P.foot){const c=collideWorld(P.pos.x,P.pos.z,.6,P.pos.y);
    if(c.hit){P.pos.x=c.x;P.pos.z=c.z;const into=-(-Math.sin(P.yaw)*c.hit.nx-Math.cos(P.yaw)*c.hit.nz)*P.v;
      if(into>7&&P.crashT<=0){P.crashT=1.5;P.v*=.15;P.shake=1;bikeHurt(5+(into-7)*1.15);if(into>FNCRASH)faint('crash');let dmg=0;if(bikeLoaded()){dmg=P.job.tier.fragile?30:15;P.job.cond=Math.max(0,P.job.cond-dmg);}
        sfx('crash',.9);$('flash').style.opacity=.45;setTimeout(()=>$('flash').style.opacity=0,120);}
      else if(into>0)P.v*=Math.max(.3,1-into/12);}}
  /* ferry rails and quay edges, the border, and the sea */
  {const f=holdOnFerry('bike',P.pos.x,P.pos.z,.7);if(f.hit){P.pos.x=f.x;P.pos.z=f.z;if(P.v>9){P.shake=.6;sfx('crash',.4);}P.v=Math.min(P.v,3)*Math.exp(-dt*6);}
   {const k=AB.bike<0&&trackHold('bike',P.pos.x,P.pos.z,.7);if(k){if(P.v>12){P.shake=.5;if(P.crashT<=0){P.crashT=.7;sfx('crash',.35);bikeHurt(2.5);}}P.pos.x=k.x;P.pos.z=k.z;P.v*=Math.exp(-dt*3.2);}}
   anWheels();const b=borderHold(P.pos.x,P.pos.z,.9,'bike');if(b.hit){P.pos.x=b.x;P.pos.z=b.z;P.v*=Math.exp(-dt*14);if(live)borderTold(b.x,b.z);}
   if(AB.bike<0&&deep(P.pos.x,P.pos.z,surfaceH(P.pos.x,P.pos.z,P.pos.y))){P.pos.set(DRY.x,surfaceH(DRY.x,DRY.z),DRY.z);P.yaw=DRY.yaw+Math.PI;P.v=0;P.shake=.5;bikeHurt(8);sfx('splash',.8);if(!told('splash'))tell('dispatch',['Was that a splash? Your bike doesn\'t float. We\'ve fished you out this once.','We\'ll do it again, mind.']);}
   else if((DRY.t-=dt)<0&&!P.foot&&AB.bike<0&&!onQuay(P.pos.x,P.pos.z)&&!wet(P.pos.x,P.pos.z,P.pos.y)){DRY.t=.7;DRY.x=DRY.nx??P.pos.x;DRY.z=DRY.nz??P.pos.z;DRY.yaw=DRY.nyaw??P.yaw;DRY.nx=P.pos.x;DRY.nz=P.pos.z;DRY.nyaw=P.yaw;}}
  /* follow the ground and the roads (decks and ramps included); tilt with the slope */
  {const ty=surfaceH(P.pos.x,P.pos.z,P.pos.y);P.pos.y=Math.abs(ty-P.pos.y)>6?ty:lerp(P.pos.y,ty,Math.min(1,(dt||.016)*14));
   const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),ha=surfaceH(P.pos.x+fx*1.2,P.pos.z+fz*1.2,P.pos.y),hb=surfaceH(P.pos.x-fx*1.2,P.pos.z-fz*1.2,P.pos.y);
   P.pitch=lerp(P.pitch||0,clamp(Math.atan2(ha-hb,2.4),-.35,.35),Math.min(1,(dt||.016)*8));}
  /* on foot: walk relative to where you look */
  if(P.foot&&live&&!snek.on&&!CINE.sit&&!DMR.on&&!TKV.on&&!SHF.work&&!SK.held&&!SLD.held&&HO.me<0){
    const f=(keys['w']||keys['arrowup']?1:0)-(keys['s']||keys['arrowdown']?1:0),sd=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0);
    const sp=(keys['shift']?5:1.9)*fntSlow()*swmK(),mag=Math.hypot(f,sd)||1;
    const fx=-Math.sin(FT.yaw),fz=-Math.cos(FT.yaw),rx=Math.cos(FT.yaw),rz=-Math.sin(FT.yaw);
    const wasX=FT.x,wasZ=FT.z;FT.x+=(fx*f+rx*sd)/mag*sp*dt;FT.z+=(fz*f+rz*sd)/mag*sp*dt;
    /* space: a jump, with your feet leaving the ground about two thirds of a metre */
    if(keys[' ']&&!SWM.on&&!phoneOpen&&!(FT.hop>0)&&!FT.held){FT.vy=4.1;FT.hop=.001;FT.held=true;}if(!keys[' '])FT.held=false;
    {const c=homeWalk(FT.x,FT.z,wasX,wasZ);FT.x=c.x;FT.z=c.z;const d=P.inside===INN&&doorHold(FT.x,FT.z);if(d){FT.x=d.x;FT.z=d.z;}}
    {const k=!P.inside&&AB.foot<0&&trackHold('foot',FT.x,FT.z,.3);if(k){FT.x=k.x;FT.z=k.z;}}
    {const c=holdOnFerry('foot',FT.x,FT.z,.35);FT.x=c.x;FT.z=c.z;const b=borderHold(FT.x,FT.z,.3,'foot');if(b.hit){FT.x=b.x;FT.z=b.z;borderTold(b.x,b.z);}
     if(AB.foot<0&&!P.inside&&deep(FT.x,FT.z,surfaceH(FT.x,FT.z,FT.y??P.pos.y))){if(!swmGo(FT.x,FT.z,wasX,wasZ)){FT.x=wasX;FT.z=wasZ;}}else if(swmWall(FT.x,FT.z)){FT.x=wasX;FT.z=wasZ;}}
    gaitGo(dt,f||sd?FT.x-wasX:0,f||sd?FT.z-wasZ:0,sp);
  }
  else FT.go=false;gaitTick(dt);
  if(FT.hop>0){FT.vy-=12.5*dt;FT.hop+=FT.vy*dt;if(FT.hop<=0||!P.foot){FT.hop=0;if(live&&P.foot){const[s,v]=footing();sfx(s,v*1.3);}}}
  inHop=P.foot&&FT.hop>.25;
  if(live){
    P.fuel=Math.max(0,P.fuel-(thr*.11+P.v*.00175)*dt*BT.use);
    const drain=(night*.5+W.rain*.9)*(.2+P.v/45)*.55*dressK();
    const high=FX.al?FX.al*(.05+.20*night)*(.45+P.v/45)*.5*dressK():landOf(bodyX(),bodyZ())==='norvale'?(.06+.22*smooth(120,700,P.pos.y))*(.45+P.v/45)*.55*dressK():0;      /* the cold up a mountain */
    P.warm=clamp(P.warm-(drain+high)*nvWarm()/restK()*dt+(drain+high<.08&&!isHere()?.4*dt:0),0,100);
  }

  P.inside=P.foot?homeAt()||(HM.cur?null:shellAt(FT.x,FT.z)):null;
  if(P.foot&&!DMR.on&&!TKV.on&&!SHF.work&&!SK.held&&!SLD.held&&HO.me<0){const ty=P.inside?(P.inside.y??groundH(P.inside.x,P.inside.z))+(P.inside.type==='mall'?cineFloor(P.inside,FT.x,FT.z):0):surfaceH(FT.x,FT.z,FT.y??P.pos.y);FT.y=FT.y===undefined||Math.abs(ty-FT.y)>4?ty:lerp(FT.y,ty,Math.min(1,(dt||.016)*12));}swmTick(dt,live);if(P.inside&&live)P.warm=Math.min(100,P.warm+dt*.6);
  for(const sh of SHELLS){const v=Math.abs(sh.x-bodyX())<120&&Math.abs(sh.z-bodyZ())<120;sh.inner.visible=v;sh.farW.visible=!v;}
  /* refuel */
  const nl=nearLoc();
  if(!P.refuelling)P.fuelling=false;P.refuelling=false;
  /* refuelling: park the bike by a pump, get off, hold F */
  const pumpHere=P.foot?nearPump(FT.x,FT.z,2.4):null,bikeAtPump=pumpHere&&Math.hypot(P.pos.x-pumpHere.x,P.pos.z-pumpHere.z)<5;
  if(live&&keys['f']&&bikeAtPump&&P.fuel>=100&&supCanWants()&&!P.fuelling){P.refuelling=true;supFill(dt);}
  if(live&&keys['f']&&bikeAtPump&&P.fuel<100){P.refuelling=true;
    const add=Math.min(100-P.fuel,28*dt),cost=add*.9*BT.litre;if(P.cash>=cost){P.fuel+=add;P.cash-=cost;const lg=P.ledger&&P.ledger[P.ledger.length-1];if(lg&&lg[0]==='Fuel'&&P.fuelling)lg[1]-=cost;else ledger('Fuel',-cost);P.fuelling=true;}
  }

  /* cargo condition */
  const cond0=P.job?P.job.cond:0;
  if(P.job&&live){
    if(P.job.going&&P.job.at!=='shelf')P.job.left-=dt;
    if(P.job.tier.fragile&&bikeLoaded()&&!P.foot){
      if(brk&&P.v>12)P.job.cond-=dt*(5+W.rain*4);
      if(!onRoad&&P.v>6)P.job.cond-=dt*8*P.v/20;
      if(Math.abs(P.steer)>.8&&P.v>30)P.job.cond-=dt*2;
    }
    if(BT.care!==1)P.job.cond=cond0-(cond0-P.job.cond)*BT.care;   /* some bikes shake things about more than others */
    P.job.cond=Math.max(0,P.job.cond);
  }

  const limNow=P.lastLim??60;

  updateMessages(dt,live);updateCoop(dt,live);updateCargo();updateShift(dt,live);updateMyself(dt||0);updateTraffic(dt,live);updatePeople(dt,live);
  updateHomes(dt,live);updateNvTown(dt,live);updateTrails(dt,live);updateDalmalio(dt,live);updateTortanya(dt,live);updateAltanuur(dt,live);updateTamarrakh(dt,live);updateYunhai(dt,live);updateHalls(dt,live);supTick(dt,live);updateGrub(dt);updateAlpFarm(dt,live);
  P.crashT-=dt;P.shake=Math.max(0,P.shake-dt*1.5);

  /* camera rig */
  const bump=VIEWK.k*((P.rev>.2?Math.abs(Math.sin(now*.008))*.025:0)+(!onRoad&&P.v>2?Math.sin(now*.05)*.03*Math.min(1,P.v/10):0)+P.shake*Math.sin(now*.09)*.06);
  bike.visible=!P.foot;parked.visible=P.foot;
  if(P.foot){parked.position.set(P.pos.x,P.pos.y,P.pos.z);parked.rotation.set(0,P.yaw,OWNBIKE?.pk.tilt??.12);}
  if(P.foot){rig.position.set(FT.x,(FT.y||0)+(FT.hop||0)+1.65-EMO.low+gaitEye()+VIEWK.k*P.shake*Math.sin(now*.09)*.06,FT.z);rig.rotation.y=FT.yaw;leanG.rotation.z=0;leanG.rotation.x=0;}
  else{rig.position.set(P.pos.x,P.pos.y+1.25+bump,P.pos.z);rig.rotation.y=P.yaw;leanG.rotation.z=-P.lean;leanG.rotation.x=P.pitch||0;
    /* stopped, with your left foot down: the bike leans on it, and your head goes over with it. It tips about the tyres, not about your eyes */
    const a=MYSELF?restLean(MYSELF.ride,OWNBIKE.fp):0;if(a){leanG.rotation.z+=a;const h=1.25*Math.sin(a);rig.position.x-=Math.cos(P.yaw)*h;rig.position.z+=Math.sin(P.yaw)*h;rig.position.y-=1.25*(1-Math.cos(a));}}
  if(!W.lookLock&&now-lastLook>700){lookYaw*=Math.exp(-dt*5);lookPitch*=Math.exp(-dt*5);}
  if(P.foot){head.rotation.set(FT.pitch,0,0);}else{head.rotation.y=lookYaw;head.rotation.x=lookPitch-.03;head.rotation.z=(W.horizon?P.lean*.85:P.lean*.25)-(MYSELF?restLean(MYSELF.ride,OWNBIKE.fp)*.8:0);}
  zoomF=lerp(zoomF,(zoomHeld||keys.z&&!boardOpen&&!phoneOpen)&&live&&!CHK.near&&!HOLD.on?1:0,Math.min(1,(dt||.016)*10));
  camera.fov=lerp(72+Math.min(P.v/58,1)*8,twFov(),zoomF);twBinTick();camera.updateProjectionMatrix();
  const lamp=P.foot||W.light===2?0:W.light===1?1:.62;hl.intensity=lamp?(.08+night*.72)*(W.light===1?1.5:1):0;hl.distance=W.light===1?330:170;hlT.position.y=lerp(hlT.position.y,W.light===1?-.95:-1.6,Math.min(1,(dt||.016)*9));FX.hlL.value=lerp(FX.hlL.value,W.light===1?120:42,Math.min(1,(dt||.016)*9));
  if(OWNBIKE)OWNBIKE.lens.color.setHex(W.light===2?0x59564c:0xfff6dc);
  {const tg=radio.dialOpen&&!P.foot?1:.001;dial.scale.setScalar(lerp(dial.scale.x,tg,Math.min(1,dt*12)));if(radio.dirty&&tg>.5)drawDial();}
  const cw=camera.getWorldPosition(tmpV);
  sky.position.copy(cw);photoHere(cw.x,cw.z);FX.time.value+=dt;varnTick(dt);
  hl.updateWorldMatrix(true,false);hlT.updateWorldMatrix(true,false);hl.getWorldPosition(FX.hlP.value);hlT.getWorldPosition(FX.hlD.value).sub(FX.hlP.value).normalize();FX.hlI.value=lamp?(.12+night*1.5)*(W.light===1?1.25:1):0;if(isHere()||SNOWY(cw.x,cw.z,cw.y)){/* snow gives all of it back */const k=lerp(.2,1,night);hl.intensity*=k;FX.hlI.value*=k;}
  updateGrass(cw.x,cw.z,started?LWT.on?60:2:60);cullRoads(cw.x,cw.z,started?LWT.on?30:3:60);nvBores(cw.x,cw.z);poolTime(night);
  updateTerrain(cw.x,cw.z,started?LWT.on?60:terrainQueue>40?7:4:400);seaMesh.position.set(cw.x,0,cw.z);

  updateTrafficAudio(camera);updateAmbience(dt,live);
  updateClub(dt,live);
  updateBikes(dt,live);
  updateCinema(dt,live);updateSit(dt,live);updateSki(dt,live);updateSled(dt,live);updateHorses(dt,live);shiftEye(dt);if(DMR.tick)DMR.tick(dt,live);
  /* rain particles */
  const snp=snowPart(cw.x,cw.y,cw.z),snowy=snp>.98;updateSnow(dt,cw);
  {const wr=typeof PLN!=='undefined'&&PLN.dry>.5?0:Math.max(W.rain,SEAK.k);rainMat.opacity=wr*.55*(1-snp);rainL.visible=wr>.02&&!snowy;}RAIN_Y=cw.y-3;
  if(rainL.visible){for(let i=0;i<RN;i++){const o=i*6;rainPos[o+1]-=32*dt;rainPos[o+4]-=32*dt;
    if(rainPos[o+1]<RAIN_Y-4)resetDrop(i,cw.x-Math.sin(P.yaw)*15,cw.z-Math.cos(P.yaw)*15,false);
    else if(Math.abs(rainPos[o]-cw.x)>42||Math.abs(rainPos[o+2]-cw.z)>42)resetDrop(i,cw.x-Math.sin(P.yaw)*15,cw.z-Math.cos(P.yaw)*15,true);}
    rainG.attributes.position.needsUpdate=true;}
  const dry=P.inside||underRoof(P.foot?FT.x:P.pos.x,P.foot?FT.z:P.pos.z);
  wetTick(dt,dry||snowy||!lidOn()?0:Math.max(W.rain,SEAK.k)*(1-snp));
  $('frost').style.opacity=cold.toFixed(2);

  petLate(dt,live);   /* petting.js, and through it shearing.js: hands, and where your eyes are while you're using them */
  v3Eye(dt||(started?0:Math.min(.05,rdt)));   /* third.js: over your shoulder */

  const gear=Math.min(BT.gears,1+Math.floor(P.v/BT.gear));
  /* audio */
  {const lo=(gear-1)*BT.gear,frac=clamp((P.v-lo)/BT.gear,0,1);
   if(gear>P.lastGear&&thr)sfx('gear-up',.5,.3);P.lastGear=gear;
   brakeSnd(dt,brk&&live?1:0,live?hb:0,P.v,W.rain>.35);
   updateAudio(dt,thr,gear,frac,live,P.refuelling);}

  /* HUD */
  const kmh=Math.round(P.v*3.6);
  $('spd').firstChild.nodeValue=uSpd(P.v*3.6);
  const hh=Math.floor(W.hour),mm=Math.floor((W.hour-hh)*60);$('clk').textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
  $('sign').textContent=limNow?uLim(limNow):'';$('sign').classList.toggle('free',!limNow);$('limv').textContent=P.limiter?'Limiter '+uSpd(P.limiter):'Limiter off';$('spd').style.color=overLim(kmh,limNow)?'#ff8a7a':'#fff';
  $('cash').textContent='£'+Math.floor(P.cash);$('rep').textContent='Reputation '+P.rep;
  $('wx').textContent=snp>.25&&W.rain>.1?(snp<.75?'Rain and snow':W.rain>.5?'Heavy snow':'Light snow'):W.rain>.5?'Heavy rain':W.rain>.1?'Light rain':'Clear';
  if(phoneOpen&&phApp==='games'&&!LT.on)snekTick(dt&&FRAW.t);
  fullMapTick(Math.max(dt,.016));
  phoneT-=Math.max(dt,.016);if(phoneOpen&&phApp!=='games'&&phApp!=='msg'&&phoneT<=0){phoneT=.25;if(phApp==='gps')drawBigMap();else if(phApp==='crew')drawCrew();else if(phApp==='look')drawLook();else if(phApp==='wallet')drawWallet();else if(phApp==='bells')drawBells();else $('phC').innerHTML=phoneHTML(night);}
  let pr='';
  if(nl&&live){
    if(nl.type==='services'&&P.foot)pr=pumpHere?(bikeAtPump?(P.fuel<100?'Hold F: Refuel the bike (£'+(.9*BT.litre).toFixed(2)+' per %)':supCanWants()?'Hold F: Fill the jerrycan':'Tank\'s full'):'Park the bike by this pump to refuel'):'The café is through the lit door';
    else if(nl.type==='town')pr=P.foot?nl.name+' depot':'B: Get off. The desk is inside';
    else pr=nearPump(P.pos.x,P.pos.z,6)?'Get off (B) to refuel at the pump':'Pull up at a pump to refuel  ·  café inside';
    if(P.v>4)pr='Slow down to use '+nl.name;
  }
  if(live&&P.foot&&!P.inside&&Math.hypot(FT.x-P.pos.x,FT.z-P.pos.z)<3.2&&Math.abs((FT.y||0)-P.pos.y)<2)pr='B: Get on the bike'+(pr?'  ·  '+pr:byBike()&&petFacing(P.pos.x,P.pos.z,.35)?'  ·  H: Fittings and horn':'');
  if(live&&P.foot&&!P.inside){const sh=nearShellFront(FT.x,FT.z,4);if(sh)pr=sh.name;}
  if(live&&P.foot&&!P.inside&&nearW&&!pr)pr=nearW.gos?gosPrompt():'E: Say hello';
  if(live&&P.inside){const sp=roomSpot(),t=P.inside.type;pr=t==='hotel'?hotelPrompt(sp):t==='club'?clubPrompt(sp):t==='track'?trackPrompt(sp):sp==='counter'?(t==='cafe'?'E: Order at the counter':t==='games'?'E: Browse games':t==='garage'?'E: Talk to the mechanic':t==='bank'?'E: Speak to the bank':t==='embassy'?(visaOk()?'E: Speak to the clerk':'E: Ask about a visa'):(P.job&&P.job.at==='shelf'&&P.job.dest===P.inside.loc?'E: Tell them it\'s delivered':P.job?'E: Ask at the desk':'E: See the job board')):'';}
  if(live&&P.inside&&P.inside.type==='mall')pr=mallPrompt(mallSpot());
  if(live&&(HM.cur||HM.spot))pr=homePrompt();
  if(live&&P.foot&&P.inside&&bikeIndoors()===P.inside)pr='B: Wheel the bike outside'+(pr?'  ·  '+pr:'');
  if(live&&P.job){const c=cargoSpot();if(c)pr=cargoPrompt(c)+(c==='lift'?'  ·  B: Get on the bike':'');}
  pr=supPrompt(pr,live);
  if(live&&aboard()>=0)pr=ferryPrompt()||pr;
  pr=trPrompt(gdPrompt(pr,live),live);if(live)pr=bikesPrompt(pr);
  if(live)pr=borderPrompt()||pr;
  fireTick(dt);if(live){petTick(dt);pr=petPrompt(pr);}else PET.o=null;
  pr=sledPrompt(horsePrompt(shiftOver(skiPrompt(sitPrompt(shiftPrompt(pr,live),live),live),live),live),live);if(DMR.prompt)pr=DMR.prompt(pr,live);
  if(live&&EMO.m&&!pr)pr=emoPrompt();
  if(HINT.t>0){HINT.t-=Math.max(dt,.016);pr=HINT.s;}
  /* sat down, or on a ride, you only need telling once */if(CINE.sit&&CINE.sit.chair||DMR.on&&DMR.on.R){const n=performance.now();if(HINT.sat!==pr){HINT.sat=pr;HINT.satT=n;}else if(n-HINT.satT>5000&&!/^Next|Hold E|\d s/.test(pr))pr='';}else HINT.sat=null;
  $('prompt').style.display=pr?'block':'none';$('prompt').textContent=keyText(pr);
  P.gpsT=(P.gpsT||0)-Math.max(dt,.016);
  gpsScr.visible=W.gps;if(OWNBIKE)OWNBIKE.fp.gpsArm.visible=W.gps;/* on foot there's nothing in the corner: a course you've set is on your phone. Only where there's no map, where it says how warm or how dry you are (js/tmcamp.js) */const showHud=(tmHere()||isHere())&&P.foot&&!(V3.on&&V3.k>0)&&!P.inside&&!phoneOpen;$('gpsHud').style.display=showHud?'block':'none';
  if((W.gps||showHud)&&P.gpsT<=0){P.gpsT=.16;drawGPS();if(P.foot)$('gpsHud').getContext('2d').drawImage(gpsC,0,0);else gpsT.needsUpdate=true;}
  dashTimer-=Math.max(dt,.016);
  if(dashTimer<=0){dashTimer=.1;
    drawDash({kmh:uSpd(P.v*3.6),lim:uLim(limNow),hot:overLim(kmh,limNow),gear,rev:P.rev>.2,hh,mm,bar:P.v/BT.rev});}
  gaugeTick(dt);
  headsTick(dt);rsmTick(dt,live);
  if(!P.foot&&!V3.ride&&(P.mirF=(P.mirF||0)+1)%2===0){const sv=rainL.visible;renderer.setRenderTarget(mirRT);renderer.render(scene,rearCam);renderer.setRenderTarget(null);rainL.visible=sv;}
  if(window.spinWheels)spinWheels(dt);animOwnBike(dt);
  cullTileExtras(camera);
  /* nose to the laptop there's nothing else to see: the room behind it is drawn four times a second, and the rest goes to what's on the screen */
  if(LT.up&&LT.k>.985&&now-FRAW.at<250)return;FRAW.at=now;
  renderFrame(night);spdTick(f0,FRAW.t);
}
requestAnimationFrame(frame);
