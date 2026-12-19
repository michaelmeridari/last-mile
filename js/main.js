/* ---------- minimap ---------- */
const mapC=$('map'),mctx=mapC.getContext('2d');
let minX=1e9,maxX=-1e9,minZ=1e9,maxZ=-1e9;for(let i=0;i<N;i++){minX=Math.min(minX,px[i]);maxX=Math.max(maxX,px[i]);minZ=Math.min(minZ,pz[i]);maxZ=Math.max(maxZ,pz[i]);}
const mSc=320/Math.max(maxX-minX,maxZ-minZ);const mX=x=>30+(x-minX)*mSc+(320-(maxX-minX)*mSc)/2,mZ=z=>30+(z-minZ)*mSc+(320-(maxZ-minZ)*mSc)/2;
function drawMap(t){
  mctx.clearRect(0,0,380,380);
  mctx.lineWidth=7;mctx.strokeStyle='rgba(255,255,255,.25)';mctx.beginPath();
  for(let i=0;i<=N;i+=8){const q=i%N;i?mctx.lineTo(mX(px[q]),mZ(pz[q])):mctx.moveTo(mX(px[q]),mZ(pz[q]));}mctx.closePath();mctx.stroke();
  for(const l of LOCS){mctx.fillStyle=l.type==='town'?'#ffb347':'#5fe3ff';const s=l.type==='town'?16:11;mctx.fillRect(mX(l.x)-s/2,mZ(l.z)-s/2,s,s);}
  if(P.job){const d=P.job.dest;mctx.strokeStyle='#7cf2a0';mctx.lineWidth=4;mctx.beginPath();mctx.arc(mX(d.x),mZ(d.z),16+Math.sin(t*5)*4,0,7);mctx.stroke();}
  if(P.foot){mctx.fillStyle='#ff5fa8';mctx.beginPath();mctx.arc(mX(P.pos.x),mZ(P.pos.z),7,0,7);mctx.fill();}
  mctx.save();mctx.translate(mX(bodyX()),mZ(bodyZ()));mctx.rotate(-(P.foot?FT.yaw:P.yaw));mctx.fillStyle='#fff';mctx.beginPath();mctx.moveTo(0,-14);mctx.lineTo(9,10);mctx.lineTo(0,5);mctx.lineTo(-9,10);mctx.closePath();mctx.fill();mctx.restore();
}

gfxInit();
/* ---------- main loop ---------- */
let last=performance.now(),dashTimer=0,gIdx=0;
const tmpV=new THREE.Vector3();
function frame(now){
  requestAnimationFrame(frame);
  let dt=Math.min(.05,(now-last)/1000);last=now;
  if(!started||paused||boardOpen)dt=boardOpen?dt:0;
  const live=started&&!paused&&!boardOpen;

  /* time & weather */
  W.hour=(W.hour+dt*(keys['t']?0.5:0.025))%24;
  W.wxTimer-=dt;if(W.wxTimer<0){W.rainT=rnd()<.35?rr(.6,1):0;W.wxTimer=rr(80,170);}
  W.rain+=clamp(W.rainT-W.rain,-dt*.06,dt*.06);
  const night=applyTime(W.hour,W.rain);
  const grip=1-W.rain*.33;

  /* nearest road sample */
  P.idx=nearestIdx(P.pos.x,P.pos.z,P.idx,40);
  let dRoad=Math.hypot(px[P.idx]-P.pos.x,pz[P.idx]-P.pos.z);
  if(dRoad>40&&(gIdx++%20===0)){P.idx=nearestIdx(P.pos.x,P.pos.z,-1,0);dRoad=Math.hypot(px[P.idx]-P.pos.x,pz[P.idx]-P.pos.z);}
  P.nc=nearestCross(P.pos.x,P.pos.z,P.nc&&P.nc.dist<30?P.nc:null);
  P.net=P.nc.dist<dRoad?{road:P.nc.r.id,d:P.nc.i*P.nc.r.step}:{road:0,d:P.idx*D};
  const onRoad=dRoad<ROAD_HALF+.6||P.nc.dist<CROSS_HALF+.6||nearPad(P.pos.x,P.pos.z,22)||distToSide(P.pos.x,P.pos.z)<SIDE_HALF+3;
  const pS=P.idx*D;
  const pLat=(P.pos.x-px[P.idx])*(-tz[P.idx])+(P.pos.z-pz[P.idx])*tx[P.idx];
  const pDir=(-Math.sin(P.yaw)*tx[P.idx]-Math.cos(P.yaw)*tz[P.idx])>=0?1:-1;

  /* bike physics */
  const ride=live&&!P.foot&&!snek.on;
  const thr=ride&&(keys['w']||keys['arrowup'])&&P.fuel>0?1:0;
  const brk=ride&&(keys['s']||keys['arrowdown'])?1:0;
  const st=ride?((keys['d']||keys['arrowright'])?1:0)-((keys['a']||keys['arrowleft'])?1:0):0;
  P.steer+=(st-P.steer)*Math.min(1,dt*(5+P.v/14));
  const vmax=onRoad?58:13;
  const lim=P.limiter?P.limiter/3.6:1e9;const thrE=thr*clamp((lim-P.v)/1.2,0,1);
  let acc=thrE*15*Math.max(0,1-P.v/vmax);
  if(P.v>lim+.5)acc-=3;
  acc-=brk*20*(1-W.rain*.25);
  acc-=.35+P.v*P.v*.0012;
  if(!onRoad)acc-=P.v>13?22:P.v*.6;
  P.v=Math.max(0,P.v+acc*dt);
  const cold=P.warm<30?(1-P.warm/30):0;
  const jitter=cold*Math.sin(now*.011)*.12;
  const turn=(0.95-0.43*Math.min(P.v/55,1))*grip*Math.min(1,P.v/3);
  P.yaw-=(P.steer+jitter)*turn*dt;
  P.lean+=(P.steer*Math.min(P.v/18,1)*.42-P.lean)*Math.min(1,dt*6);
  /* walking the bike backwards: hold S while stopped */
  P.revHold=(brk&&!thr&&P.v<.3)?(P.revHold||0)+dt:0;
  P.rev=lerp(P.rev||0,P.revHold>.35?1.3:0,Math.min(1,dt*4));if(P.rev<.02)P.rev=0;
  if(P.rev>0)P.yaw-=P.steer*.55*(P.rev/1.3)*dt;
  P.pos.x+=-Math.sin(P.yaw)*(P.v-P.rev)*dt;P.pos.z+=-Math.cos(P.yaw)*(P.v-P.rev)*dt;
  if(!P.foot){const c=collideWorld(P.pos.x,P.pos.z,.6);
    if(c.hit){P.pos.x=c.x;P.pos.z=c.z;const into=-(-Math.sin(P.yaw)*c.hit.nx-Math.cos(P.yaw)*c.hit.nz)*P.v;
      if(into>7&&P.crashT<=0){P.crashT=1.5;P.v*=.15;P.shake=1;let dmg=0;if(P.job){dmg=P.job.tier.fragile?30:15;P.job.cond=Math.max(0,P.job.cond-dmg);}
        sfx('crash',.9);$('flash').style.opacity=.45;setTimeout(()=>$('flash').style.opacity=0,120);toast('Crash!',P.job?'Cargo condition −'+dmg+'%':'That wall came out of nowhere');}
      else if(into>0)P.v*=Math.max(.3,1-into/12);}}
  P.pos.x=clamp(P.pos.x,-1500,4300);P.pos.z=clamp(P.pos.z,-5200,2400);
  /* on foot: walk relative to where you look */
  if(P.foot&&live&&!snek.on){
    const f=(keys['w']||keys['arrowup']?1:0)-(keys['s']||keys['arrowdown']?1:0),sd=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0);
    const sp=keys['shift']?5:1.9,mag=Math.hypot(f,sd)||1;
    const fx=-Math.sin(FT.yaw),fz=-Math.cos(FT.yaw),rx=Math.cos(FT.yaw),rz=-Math.sin(FT.yaw);
    FT.x+=(fx*f+rx*sd)/mag*sp*dt;FT.z+=(fz*f+rz*sd)/mag*sp*dt;
    FT.bob+=(f||sd)?dt*sp*3.2:0;
    {const c=collideWorld(FT.x,FT.z,.35);FT.x=c.x;FT.z=c.z;}
    FT.x=clamp(FT.x,-1500,4300);FT.z=clamp(FT.z,-5200,2400);
  }
  if(live){
    P.fuel=Math.max(0,P.fuel-(thr*.22+P.v*.0035)*dt);
    const drain=(night*.5+W.rain*.9)*(.2+P.v/45)*.55;
    P.warm=clamp(P.warm-drain*dt+(drain<.08?.4*dt:0),0,100);
  }
  if(P.fuel<=0&&live&&!P.outWarn){P.outWarn=true;toast('Out of fuel','Press R to call recovery (£40)');}
  if(P.fuel>0)P.outWarn=false;

  P.inside=P.foot?shellAt(FT.x,FT.z):null;if(P.inside&&live)P.warm=Math.min(100,P.warm+dt*.6);
  for(const sh of SHELLS)sh.inner.visible=Math.abs(sh.x-bodyX())<110&&Math.abs(sh.z-bodyZ())<110;
  /* refuel */
  const nl=nearLoc();
  if(!P.refuelling)P.fuelling=false;P.refuelling=false;
  /* refuelling: park the bike by a pump, get off, hold F */
  const pumpHere=P.foot?nearPump(FT.x,FT.z,2.4):null,bikeAtPump=pumpHere&&Math.hypot(P.pos.x-pumpHere.x,P.pos.z-pumpHere.z)<5;
  if(live&&keys['f']&&bikeAtPump&&P.fuel<100){P.refuelling=true;
    const add=Math.min(100-P.fuel,28*dt),cost=add*.9;if(P.cash>=cost){P.fuel+=add;P.cash-=cost;const lg=P.ledger&&P.ledger[P.ledger.length-1];if(lg&&lg[0]==='Fuel'&&P.fuelling)lg[1]-=cost;else ledger('Fuel',-cost);P.fuelling=true;}
  }

  /* cargo condition */
  if(P.job&&live){
    P.job.left-=dt;
    if(P.job.tier.fragile){
      if(brk&&P.v>12)P.job.cond-=dt*(5+W.rain*4);
      if(!onRoad&&P.v>6)P.job.cond-=dt*8*P.v/20;
      if(Math.abs(P.steer)>.8&&P.v>30)P.job.cond-=dt*2;
    }
    P.job.cond=Math.max(0,P.job.cond);
  }

  /* speed cameras */
  const limNow=P.net.road?80:distToSide(P.pos.x,P.pos.z)<SIDE_HALF+3?30:limitAt(pS);
  if(live&&onRoad)for(const c of cams){const side=wrapS(pS-c.s+L/2)-L/2>0?1:-1;
    if(c.last!==null&&side!==c.last&&Math.abs(wrapS(pS-c.s+L/2)-L/2)<30){
      if(P.v*3.6>limNow+8){P.cash-=25;ledger('Speeding fine',-25);sfx('camera-flash',.8);$('flash').style.background='#fff';$('flash').style.opacity=.6;setTimeout(()=>{$('flash').style.opacity=0;$('flash').style.background='#ff4a3a';},140);
        toast('Speed camera · £25 fine',Math.round(P.v*3.6)+' km/h in a '+limNow+' zone');}}
    c.last=side;}

  /* traffic */
  /* where the player is relative to whichever road they're on */
  let pLatR=pLat,pDirR=pDir;
  if(P.net.road){const r=P.nc.r,i=P.nc.i;pLatR=(P.pos.x-r.x[i])*(-r.tz[i])+(P.pos.z-r.z[i])*r.tx[i];pDirR=(-Math.sin(P.yaw)*r.tx[i]-Math.cos(P.yaw)*r.tz[i])>=0?1:-1;}
  for(const v of traffic){
    let target=v.road?Math.min(v.cruise,v.truck?19:23):v.cruise;
    for(const o of traffic){if(v.road<0||o===v||o.road!==v.road||o.dir!==v.dir||Math.abs(o.off-v.off)>2.5)continue;
      let gap=gapOn(v.road,v.s,o.s,v.dir)-(o.halfLen+v.halfLen);if(gap<0||gap>40)continue;target=Math.min(target,o.speed-(40-gap)*.3);}
    if(v.road===0&&v.plan){const dPre=gapOn(0,v.s,v.plan.pre,v.dir);
      if(dPre>L/2)v.plan=null;
      else{target=Math.min(target,9+dPre*.45);if(v.plan.across&&!oncomingClear(v.plan.js,v.dir,pS,pDir))target=Math.min(target,Math.max(0,(dPre-1)*.7));}}
    if(v.road>0){const r=CROSS[v.road-1],toEnd=v.dir>0?r.len-v.s:v.s,tnow=performance.now()/1000;
      if(toEnd<45&&!joinClear(v.dir>0?r.lb:r.la))target=Math.min(target,Math.max(0,(toEnd-14)*.7));
      for(const x of XJ){if(x.rd!==v.road)continue;const dist=(x.d-v.s)*v.dir,J=x.J;
        if(J.owner&&(tnow-J.at>9||(J.owner.road!==J.ownerRoad)))J.owner=null;
        if(dist>0&&dist<38){if(!J.owner){J.owner=v;J.ownerRoad=v.road;J.at=tnow;}if(J.owner!==v)target=Math.min(target,Math.max(0,(dist-10)*.7));}
        else if(J.owner===v&&dist<-(v.halfLen+5))J.owner=null;}}
    const sameRoad=!P.foot&&v.road===P.net.road;
    v.pb=false;if(sameRoad&&Math.abs(pLatR-v.off)<2.4){const g=gapOn(v.road,v.s,P.net.d,v.dir)-v.halfLen;if(g>0&&g<30&&v.cruise-P.v>5)v.pb=true;if(g>0&&g<12&&v.speed-P.v>4)v.cut=true;if(g>0&&g<34)target=Math.min(target,P.v-(34-g)*.4);}
    target=Math.max(0,target);
    v.speed+=clamp(target-v.speed,-14*dt,4*dt);
    if(target<v.cruise-4)v.blocked+=dt;else v.blocked=0;
    if(v.blocked>2.5&&!v.truck&&!v.road){const other=Math.sign(v.offT)*(Math.abs(v.offT)>4?2:6);if(laneFree(v,other)){v.offT=other;}v.blocked=0;}
    if(!v.road&&!v.truck&&Math.abs(v.offT)===2&&rnd()<dt*.05&&laneFree(v,Math.sign(v.offT)*6))v.offT=Math.sign(v.offT)*6;
    v.off+=clamp(v.offT-v.off,-2*dt,2*dt);
    const step=v.speed*dt;v.cool-=dt;let fx,fz;
    if(v.tr){const T=v.tr;T.t=Math.min(1,T.t+step/Math.max(1,T.len));const u=T.t,iu=1-u;
      const x=iu*iu*T.p0[0]+2*iu*u*T.p1[0]+u*u*T.p2[0],z=iu*iu*T.p0[1]+2*iu*u*T.p1[1]+u*u*T.p2[1];
      let dx=2*iu*(T.p1[0]-T.p0[0])+2*u*(T.p2[0]-T.p1[0]),dz=2*iu*(T.p1[1]-T.p0[1])+2*u*(T.p2[1]-T.p1[1]);const l=Math.hypot(dx,dz)||1;fx=dx/l;fz=dz/l;
      v.mesh.position.set(x,0,z);if(T.t>=1){Object.assign(v,T.to);v.offT=v.off;v.tr=null;}}
    else{
      if(!v.road){const prev=v.s;v.s=wrapS(v.s+v.dir*step);
        /* now and then, plan to turn off onto a connector road (decided ~55 m before the turn) */
        if(v.cool<=0&&!v.plan)for(const r of CROSS){for(const[js,inward,ci]of[[r.la,1,0],[r.lb,-1,r.n-1]]){
          const pre=wrapS(js-10*v.dir);if(wrapS((wrapS(pre-55*v.dir)-prev)*v.dir)<=step&&rnd()<.3){
            const q=sampleAt(js),rx_=-q.tz*v.dir,rz_=q.tx*v.dir,ix=r.tx[ci]*inward,iz=r.tz[ci]*inward;
            v.plan={r,js,inward,ci,pre,across:ix*rx_+iz*rz_>0};break;}}if(v.plan)break;}
        if(v.plan){const dPre=gapOn(0,v.s,v.plan.pre,v.dir),pl=v.plan;
          if(dPre<3){pl.wait=(pl.wait||0)+dt;if(pl.wait>12)v.plan=null;}
          if(v.plan&&dPre<3&&(!pl.across||oncomingClear(pl.js,v.dir,pS,pDir))){v.plan=null;
            startTurn(v,{road:pl.r.id,dir:pl.inward,s:pl.inward>0?12:pl.r.len-12,off:pl.inward>0?-CROSS_LANE:CROSS_LANE},pl.r.x[pl.ci],pl.r.z[pl.ci]);}}}
      else{const r=CROSS[v.road-1];v.s=clamp(v.s+v.dir*step,0,r.len);
        /* at the end of a connector road: pull out onto the main road once it's clear */
        const toEnd=v.dir>0?r.len-v.s:v.s;
        if(toEnd<12&&joinClear(v.dir>0?r.lb:r.la)){const js=v.dir>0?r.lb:r.la,ci=v.dir>0?r.n-1:0,nd=rnd()<.5?1:-1,lane=v.truck?6:(rnd()<.5?2:6);
          startTurn(v,{road:0,dir:nd,s:wrapS(js+12*nd),off:nd>0?-lane:lane},r.x[ci],r.z[ci]);}}
      if(!v.tr){const q=roadSample(v.road,v.s);fx=q.tx*v.dir;fz=q.tz*v.dir;v.mesh.position.set(q.x-q.tz*v.off,0,q.z+q.tx*v.off);}
      else{fx=-Math.sin(v.mesh.rotation.y);fz=-Math.cos(v.mesh.rotation.y);}}
    v.mesh.rotation.y=Math.atan2(-fx,-fz);
    if(live){const mp=v.mesh.position,d=Math.hypot(P.pos.x-mp.x,P.pos.z-mp.z);
      if(d<(v.truck?9:7)&&!v.near){v.near=true;
        if(v.truck)sfxAt('truck-pass',.9,mp.x,1.5,mp.z,1.2);else if(Math.abs(v.speed-P.v)>6||v.dir<0)sfxAt('car-pass',.8,mp.x,1,mp.z,.6);}
      else if(d>20)v.near=false;
      v.heldT=v.pb?(v.heldT||0)+dt:0;
      const onc=sameRoad&&pDirR===-v.dir&&Math.abs(pLatR-v.off)<3&&gapOn(v.road,v.s,P.net.d,v.dir)>0&&gapOn(v.road,v.s,P.net.d,v.dir)<70&&P.v>3;
      if((v.heldT>1.5||v.cut||onc)&&!v.honked&&!v.truck){v.honked=true;v.honkT=6;sfxAt('car-horn',.8,mp.x,1,mp.z,1.2);}
      if(v.truck&&(v.heldT>2||v.cut||onc)&&!v.honked){v.honked=true;v.honkT=8;sfxAt(SFX['truck-horn']?'truck-horn':'car-horn',1.1,mp.x,2.5,mp.z,1.5);}
      v.cut=false;if(v.honked){v.honkT-=dt;if(v.honkT<=0)v.honked=false;}}
    /* collision with player */
    if(live&&P.crashT<=0&&!P.inside){
      const rx=bodyX()-v.mesh.position.x,rz=bodyZ()-v.mesh.position.z;
      const al=rx*fx+rz*fz,lt=rx*(-fz)+rz*fx;
      if(Math.abs(al)<v.halfLen+.9&&Math.abs(lt)<v.halfWid+.45){
        P.crashT=1.5;const push=Math.sign(lt)||1;if(P.foot){FT.x+=(-fz)*push*2.2;FT.z+=fx*push*2.2;P.shake=1;sfx('crash',.6);toast('Ouch!','Mind the traffic on foot');continue;}
        P.v=Math.min(P.v*.25,8);P.pos.x+=(-fz)*push*1.6;P.pos.z+=fx*push*1.6;P.shake=1;
        let dmg=0;if(P.job){dmg=P.job.tier.fragile?30:15;P.job.cond=Math.max(0,P.job.cond-dmg);}
        sfx('crash',.9);$('flash').style.opacity=.45;setTimeout(()=>$('flash').style.opacity=0,120);
        toast('Crash!',P.job?'Cargo condition −'+dmg+'%':'Shake it off');
      }
    }
  }
  P.crashT-=dt;P.shake=Math.max(0,P.shake-dt*1.5);

  /* camera rig */
  const bump=(P.rev>.2?Math.abs(Math.sin(now*.008))*.025:0)+(!onRoad&&P.v>2?Math.sin(now*.05)*.03*Math.min(1,P.v/10):0)+P.shake*Math.sin(now*.09)*.06;
  bike.visible=!P.foot;parked.visible=P.foot;
  if(P.foot){parked.position.set(P.pos.x,0,P.pos.z);parked.rotation.set(0,P.yaw,.12);}
  if(P.foot){rig.position.set(FT.x,1.65+Math.sin(FT.bob)*.035+P.shake*Math.sin(now*.09)*.06,FT.z);rig.rotation.y=FT.yaw;leanG.rotation.z=0;}
  else{rig.position.set(P.pos.x,1.25+bump,P.pos.z);rig.rotation.y=P.yaw;leanG.rotation.z=-P.lean;}
  if(!W.lookLock&&now-lastLook>700){lookYaw*=Math.exp(-dt*5);lookPitch*=Math.exp(-dt*5);}
  if(P.foot){head.rotation.set(FT.pitch,0,0);}else{head.rotation.y=lookYaw;head.rotation.x=lookPitch-.03;head.rotation.z=W.horizon?P.lean*.85:P.lean*.25;}
  zoomF=lerp(zoomF,zoomHeld&&live?1:0,Math.min(1,(dt||.016)*10));
  camera.fov=lerp(72+Math.min(P.v/58,1)*8,30,zoomF);camera.updateProjectionMatrix();
  hl.intensity=P.foot?0:.5+night*4.5;
  {const tg=radio.dialOpen&&!P.foot?1:.001;dial.scale.setScalar(lerp(dial.scale.x,tg,Math.min(1,dt*12)));if(radio.dirty&&tg>.5)drawDial();}
  const cw=camera.getWorldPosition(tmpV);
  sky.position.copy(cw);stars.position.copy(cw);clouds.position.set(cw.x,0,cw.z);P.pos.y=0;

  updateTrafficAudio(camera);
  /* rain particles */
  rainMat.opacity=W.rain*.55;rainL.visible=W.rain>.02&&!P.inside;
  if(rainL.visible){for(let i=0;i<RN;i++){const o=i*6;rainPos[o+1]-=32*dt;rainPos[o+4]-=32*dt;
    if(rainPos[o+1]<0)resetDrop(i,cw.x-Math.sin(P.yaw)*15,cw.z-Math.cos(P.yaw)*15,false);
    else if(Math.abs(rainPos[o]-cw.x)>42||Math.abs(rainPos[o+2]-cw.z)>42)resetDrop(i,cw.x-Math.sin(P.yaw)*15,cw.z-Math.cos(P.yaw)*15,true);}
    rainG.attributes.position.needsUpdate=true;}
  $('wet').style.opacity=(P.inside?0:W.rain*.85).toFixed(2);
  $('frost').style.opacity=cold.toFixed(2);

  /* rings pulse */

  const gear=Math.min(6,1+Math.floor(P.v/10));
  /* audio */
  {const lo=(gear-1)*10,frac=clamp((P.v-lo)/10,0,1);
   if(gear>P.lastGear&&thr)sfx('gear-up',.5,.3);P.lastGear=gear;
   if(brk&&P.v>20&&!P.wasBrk)sfx('brake-skid',.5,2);P.wasBrk=brk&&P.v>20;
   updateAudio(dt,thr,gear,frac,live,P.refuelling);}

  /* HUD */
  const kmh=Math.round(P.v*3.6);
  $('spd').firstChild.nodeValue=kmh;
  const hh=Math.floor(W.hour),mm=Math.floor((W.hour-hh)*60);$('clk').textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
  $('sign').textContent=limNow;$('limv').textContent=P.limiter?'Limiter '+P.limiter:'Limiter off';$('spd').style.color=kmh>limNow+8?'#ff8a7a':'#fff';
  $('cash').textContent='£'+Math.floor(P.cash);$('rep').textContent='Reputation '+P.rep;
  $('wx').textContent=W.rain>.5?'Heavy rain':W.rain>.1?'Light rain':'Clear';
  if(P.job){const j=P.job;
    $('jobT').textContent=j.tier.name.toUpperCase()+' · '+j.cargo.toUpperCase()+' TO '+j.dest.name.toUpperCase();
    const rd=routeDist(j.dest);
    $('jobD').textContent=(rd/1000).toFixed(1)+' km · '+(j.left>=0?fmtTime(j.left):'LATE');
    $('jobD').style.color=j.left<0?'#ff6a6a':j.left<30?'#ffb347':'#fff';
    $('jobBar').style.width=clamp(100-rd/j.d*100,0,100)+'%';
  } else {$('jobT').textContent='NO ACTIVE JOB';$('jobD').textContent='Ride to a depot';$('jobD').style.color='#fff';$('jobBar').style.width='0';}
  snekTick(Math.max(dt,.016)*(phoneOpen?1:0));
  phoneT-=Math.max(dt,.016);if(phoneOpen&&phApp!=='games'&&phoneT<=0){phoneT=.25;if(phApp==='gps')drawBigMap();else $('phC').innerHTML=phoneHTML(night,pS);}
  let pr='';
  if(nl&&live){
    if(nl.type==='services'&&P.foot)pr=pumpHere?(bikeAtPump?(P.fuel<100?'Hold F: Refuel the bike (£0.90 per %)':'Tank\'s full'):'Park the bike by this pump to refuel'):'The café is through the lit door';
    else if(nl.type==='town')pr=P.job&&P.job.dest===nl?'E: Deliver '+P.job.cargo:P.job?nl.name+' depot':'E: '+nl.name+' job board';
    else pr=nearPump(P.pos.x,P.pos.z,6)?'Get off (B) to refuel at the pump':'Pull up at a pump to refuel  ·  café inside';
    if(P.v>4)pr='Slow down to use '+nl.name;
  }
  if(live&&P.foot&&!P.inside&&Math.hypot(FT.x-P.pos.x,FT.z-P.pos.z)<3.2)pr='B: Get on the bike'+(pr?'  ·  '+pr:'');
  if(live&&P.foot&&!P.inside){const sh=nearShellFront(FT.x,FT.z,4);if(sh)pr=sh.name;}
  if(live&&P.inside){const sp=roomSpot(),t=P.inside.type;pr=sp==='counter'?(t==='cafe'?'E: Order at the counter':t==='games'?'E: Browse games':(P.job&&P.job.dest===P.inside.loc?'E: Hand over the '+P.job.cargo.toLowerCase():'E: Ask about jobs')):'';}
  $('prompt').style.display=pr?'block':'none';$('prompt').textContent=pr;
  if(toastT>0){toastT-=Math.max(dt,.016);if(toastT<=0)$('toast').style.opacity=0;}
  P.gpsT=(P.gpsT||0)-Math.max(dt,.016);
  gpsScr.visible=W.gps;const showHud=W.gps&&P.foot&&!P.inside&&!phoneOpen;$('gpsHud').style.display=showHud?'block':'none';
  if(W.gps&&P.gpsT<=0){P.gpsT=.16;drawGPS(pS);if(P.foot)$('gpsHud').getContext('2d').drawImage(gpsC,0,0);else gpsT.needsUpdate=true;}
  dashTimer-=Math.max(dt,.016);
  if(dashTimer<=0){dashTimer=.1;
    const D=dctx,F=(w,sz)=>w+' '+sz+'px Rubik, sans-serif';
    D.fillStyle='#05070d';D.fillRect(0,0,512,256);D.strokeStyle='#1c2433';D.lineWidth=4;D.strokeRect(2,2,508,252);
    const segs=32;for(let i=0;i<segs;i++){D.fillStyle=i<P.v/58*segs?(i>26?'#ff5a5a':'#5fe3ff'):'#1c2433';D.fillRect(20+i*14.8,16,10,16);}
    const over=kmh>limNow+8;
    D.textAlign='center';D.fillStyle=over?'#ff6a5a':'#fff';D.font=F('italic 900',118);D.fillText(kmh,190,152);
    D.fillStyle=P.rev>.2?'#ff5fa8':'#ffb347';D.font=F('italic 900',52);D.fillText(P.rev>.2?'R':gear,330,100);
    D.fillStyle='#5fe3ff';D.font=F('700',22);D.fillText('km/h',330,150);
    D.fillStyle='#d8282a';D.beginPath();D.arc(446,92,44,0,7);D.fill();D.fillStyle='#fff';D.beginPath();D.arc(446,92,33,0,7);D.fill();
    D.fillStyle='#111';D.font=F('900',limNow>99?28:34);D.fillText(limNow,446,104);
    D.font=F('800',20);D.fillStyle=P.limiter?'#7cf2a0':'#4a5468';D.fillText(P.limiter?'LIM '+P.limiter:'LIM OFF',446,166);
    D.textAlign='left';D.fillStyle='#fff';D.font=F('italic 800',28);D.fillText(String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'),22,206);
    /* cargo: an open crate, empty or with a parcel in it, coloured by condition */
    {const x=140,y=184;const c=P.job?(P.job.cond>70?'#7cf2a0':P.job.cond>40?'#ffd36a':'#ff6a5a'):'#4a5468';
     D.strokeStyle=c;D.lineWidth=4;D.beginPath();D.moveTo(x,y);D.lineTo(x+6,y+24);D.lineTo(x+38,y+24);D.lineTo(x+44,y);D.stroke();
     if(P.job){D.fillStyle=c;D.fillRect(x+11,y-2,22,20);D.fillStyle='#05070d';D.fillRect(x+20,y-2,4,20);
       D.fillStyle=c;D.font=F('800',20);D.textAlign='left';D.fillText(Math.round(P.job.cond)+'%',x+52,y+22);}}
    D.textAlign='right';D.font=F('700',22);D.fillStyle=radio.st>=0?'#5fe3ff':'#4a5468';D.fillText(radioLabel(),490,206);
    /* fuel gauge */
    D.textAlign='left';D.font=F('800',16);D.fillStyle=P.fuel<20?'#ff5a5a':'#ffb347';D.fillText('FUEL',22,240);
    D.fillStyle='#1c2433';D.fillRect(76,228,360,12);D.fillStyle=P.fuel<20?'#ff5a5a':'#ffb347';D.fillRect(76,228,360*P.fuel/100,12);
    D.textAlign='right';D.fillText(Math.round(P.fuel)+'%',490,240);
    dashT.needsUpdate=true;
    /* on foot: the whole dash as a HUD panel, so fuel, cargo and the clock stay visible */
    const dh=$('dashHud'),showDash=P.foot&&!P.inside&&!phoneOpen;dh.style.display=showDash?'block':'none';
    if(showDash)dh.getContext('2d').drawImage(dashC,0,0);}
  if(!P.foot&&(P.mirF=(P.mirF||0)+1)%2===0){const sv=rainL.visible;renderer.setRenderTarget(mirRT);renderer.render(scene,rearCam);renderer.setRenderTarget(null);rainL.visible=sv;}
  renderFrame(night);
}
requestAnimationFrame(frame);
