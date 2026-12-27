/* ================= things you get into: Nino's boats, the karts, the safari truck =================
   Light and always loaded (it used to be the top of dmboat.js), so that any country can have vehicles of its own.
   DMRD carries you (and draws your mates) in anything of ours that moves. A kind of vehicle, in DMRD.kinds under one letter, has:
     seat(i,o) puts seat i into o.p and o.q (its base, facing -z, in the world); eye [x,y,z] from there; pose(c,i) how a body sits
     drive(o,dt,live) every frame you're in it; say(o) the line at the bottom (undefined: leave it be); use(o) E; out(o) a few characters for
     the others; heard(string) what theirs mean, with .i the seat; mate(m,q,dt) a mate's in one; gone(o) you've got out
   DMR.on (sit.js) is what stops the rest of the game walking you about, so ours goes in there too, marked dmv, and Festamar's own scripts
   are shown an empty seat. In the co-op message it's DM.v, only there while you're in something. */
const DMRD={kinds:{},land:null,near:[],more:{}};
/* DMRD.near: fn() gives [what the line at the bottom says, what E does] or null: for things you can use on foot. DMRD.more.<letter>: {out(),heard(v)}, a few
   characters of your own in the co-op message, there only while out() gives something (not r h t y s v: Festamar has those) */
function dmrdSpot(){if(!P.foot||DMR.on||P.inside)return null;for(const f of DMRD.near){const s=f();if(s)return s;}return null;}
const _dvO={p:new THREE.Vector3(),q:new THREE.Quaternion()},_dvV=new THREE.Vector3(),_dvE=new THREE.Euler(0,0,0,'YXZ'),_dvQ=new THREE.Quaternion(),_dvM=new THREE.Matrix4(),_dvS=new THREE.Vector3(1,1,1);
const dmrdMine=()=>DMR.on&&DMR.on.dmv?DMR.on:null;
/* three characters, for places: 0 to 753570 */
const c3=v=>{v=clamp(Math.round(v)||0,0,753570);return C91[Math.floor(v/8281)]+c2(v%8281);},d3=(s,i)=>d1(s,i)*8281+d2(s,i+1);
function dmrdOn(k,seat,x){if(P.job&&P.job.at==='hand'){toast('Put the parcel down first');return false;}const c=camera.getWorldPosition(_dvV);CINE.sit=null;if(SHF.work)leaveWork();
  DMR.on={dmv:DMRD.kinds[k],k,seat,t:0,look:0,lookP:0,sy:FT.yaw,sp:FT.pitch,b:[c.x,c.y,c.z,FT.yaw,FT.pitch],...x};FT.hop=0;for(const q in keys)keys[q]=false;sfx('step-wood',.5);$('prompt').classList.toggle('low',k!=='b');return true;}
/* out of it, to x,z facing yaw */
function dmrdOff(x,z,yaw,y){const o=dmrdMine();if(!o)return;const p=rig.position.clone(),a=rig.rotation.y+head.rotation.y;dmrdLeave();FT.x=x;FT.z=z;FT.yaw=yaw;FT.pitch=0;FT.y=surfaceH(x,z,y===undefined?99:y);FT.stair=FT.lx=FT.lz=undefined;DMRD.land={p,a,t:0};sfx('step-wood',.45);}
function dmrdLeave(){const o=dmrdMine();if(!o)return;DMR.on=null;$('prompt').classList.remove('low');rig.rotation.x=rig.rotation.z=0;leanG.rotation.set(0,0,0);if(MYSELF){dmrdLetGo(MYSELF.walk);MYSELF.walk.torso.visible=true;MYSELF.walk.sit=false;MYSELF.walk.g.rotation.set(0,FT.yaw,0);}if(o.dmv.gone)o.dmv.gone(o);}
/* wrapped round whatever's in DMR: nothing at first, and Festamar's own once that has come (dmboat.js asks again then, since dmrides.js puts its own in) */
function dmrdWrap(){if(DMR.tick&&DMR.tick.dmrd)return;const R={tick:DMR.tick||(()=>{}),prompt:DMR.prompt||(pr=>pr),use:DMR.use||(()=>false),b:DMR.b||(()=>false),out:DMR.out||(()=>null),heard:DMR.heard||(q=>q&&typeof q==='object'?{r:-1,i:0,h:0,y:-1,a:null,s:null}:null)};Object.assign(DMR,{
  tick(dt,live){const o=dmrdMine();if(o){DMR.on=null;R.tick(dt,live);DMR.on=o;}else R.tick(dt,live);dmrdTick(dt,live);},
  prompt(pr,live){const o=dmrdMine();if(!o){const q=live&&DMRD.near.length?dmrdSpot():null;return q?q[0]:R.prompt(pr,live);}if(!live)return'';const s=o.dmv.say(o);return s===undefined?pr:s;},
  use(){const o=dmrdMine();if(!o){const q=DMRD.near.length?dmrdSpot():null;if(q){if(q[1])q[1]();return true;}return R.use();}return o.t<.6||o.dmv.use(o)!==false;},
  b(){const o=dmrdMine();if(!o)return R.b();if(!SHF.work)o.dmv.use(o,true);return true;},
  out(){const o=dmrdMine(),A=q=>{for(const k in DMRD.more){const v=DMRD.more[k].out();if(v)(q=q||{})[k]=v;}return q;};if(!o)return A(R.out());DMR.on=null;const s=A(R.out()||{});DMR.on=o;const v=o.dmv.out(o);if(v)s.v=o.k+c1(o.seat)+v;return Object.keys(s).length?s:null;},
  heard(q){const o=R.heard(q);if(o)o.v=null;if(o)for(const k in DMRD.more)o['_'+k]=q[k]===undefined?null:DMRD.more[k].heard(q[k]);if(o&&typeof q.v==='string'&&DMRD.kinds[q.v[0]]){const K=DMRD.kinds[q.v[0]],i=d1(q.v,1);if(i<K.n){const h=K.heard(q.v.slice(2,60),i);if(h){h.k=q.v[0];h.i=i;o.v=h;}}}return o;}});DMR.tick.dmrd=true;}
dmrdWrap();
/* mates in a vehicle of this kind: [{m, v}] */
const dmrdMates=k=>{const L=[];for(const m of COOP.mates.values())if(m.s.foot&&m.s.dm&&m.s.dm.v&&m.s.dm.v.k===k)L.push({m,v:m.s.dm.v});return L;};
const dmrdTaken=(k,i)=>{const o=dmrdMine();return!!o&&o.k===k&&o.seat===i||dmrdMates(k).some(q=>q.v.i===i);};
function dmrdTick(dt,live){dmrdHush();
  /* steer first, then put things where they are, then look: any other way round and you're a frame ahead of your own hands */
  {const o=dmrdMine();if(o&&P.foot)o.dmv.drive(o,dt,live);}for(const k in DMRD.kinds){const K=DMRD.kinds[k];if(K.near())K.tick(dt,live);else if(K.shut)K.shut();}
  let o=dmrdMine();if(o&&(!P.foot||P.inside||SK.held||SLD.held||CINE.sit||HM.cur||o.fx!==undefined&&!SHF.work&&Math.hypot(FT.x-o.fx,FT.z-o.fz)>6))dmrdLeave();
  for(const m of COOP.mates.values()){const q=m.s.foot&&m.s.dm&&m.s.dm.v,c=m.walk;if(!q){if(m.dmV){m.dmV=null;dmrdLetGo(c);c.g.rotation.set(0,m.fyaw,0);}continue;}const K=DMRD.kinds[q.k];if(!K.near())continue;K.mate&&K.mate(m,q,dt);if(q.up){m.dmV=null;continue;}K.seat(q.i,_dvO);m.dmV=K;c.sit=c.lie=0;dmrdLetGo(c);K.pose(c,q.i);if(m.wv>0&&c.head){c.wr[0].set(-.42+.08*Math.sin(FX.time.value*9),1.45,-.12);courierArm(c,0,bend(c.sho[0],c.wr[0],ARM[0],ARM[1],c.pole.set(-.9,-.3,.2),c.j));}
    c.g.position.copy(_dvO.p);c.g.quaternion.copy(_dvO.q);m.fx=_dvO.p.x;m.fy=_dvO.p.y;m.fz=_dvO.p.z;_dvE.setFromQuaternion(_dvO.q,'YXZ');m.fyaw=_dvE.y;}
  o=dmrdMine();if(o)dmrdCarry(o,dt,live);else if(DMRD.land){const L=DMRD.land,k=smooth(0,.6,L.t+=dt);if(k<1&&P.foot&&Math.hypot(L.p.x-FT.x,L.p.z-FT.z)<12){rig.position.lerpVectors(L.p,_dvV.copy(rig.position),k);rig.rotation.y=turn_(L.a,FT.yaw,k);}else DMRD.land=null;}}
function dmrdCarry(o,dt,live){const K=o.dmv,w=MYSELF&&MYSELF.walk;o.t+=dt;o.age=(o.age||0)+dt;
  if(!o.wk&&o.fx!==undefined&&!SHF.work){o.look=clamp(o.look+FT.yaw-o.sy,-2.6,2.6);o.lookP=clamp(o.lookP+FT.pitch-o.sp,-1.1,1.0);}
  if(o.wk&&!SHF.work){o.wk=0;o.look=o.lookP=0;o.sy=FT.yaw;o.sp=FT.pitch;o.t=0;}if(SHF.work){dmrdLetGo(w);o.wk=1;o.fx=FT.x;o.fz=FT.z;o.sy=FT.yaw;o.sp=FT.pitch;o.b=[rig.position.x,rig.position.y,rig.position.z,rig.rotation.y,0];o.t=.3;return;}
  K.seat(o.seat,_dvO);const k=smooth(0,.9,o.t),b=o.b;_dvE.setFromQuaternion(_dvO.q,'YXZ');const yaw=_dvE.y,pitch=_dvE.x*VIEWK.k,roll=_dvE.z*(W.horizon?.2:.55)*VIEWK.k,E=K.eye;_dvV.set(E[0],E[1],E[2]).applyQuaternion(_dvO.q).add(_dvO.p);
  if(k<1)_dvV.set(lerp(b[0],_dvV.x,k),lerp(b[1],_dvV.y,k)+.2*Math.sin(k*Math.PI),lerp(b[2],_dvV.z,k));rig.position.copy(_dvV);rig.rotation.y=k<1?turn_(b[3],yaw,k):yaw;leanG.rotation.x=pitch*k;leanG.rotation.z=roll*k;head.rotation.set(o.lookP+(k<1?b[4]*(1-k):0)+(K.tip||0)*k,o.look,0);
  if(K.fov){camera.fov=K.fov(o);camera.updateProjectionMatrix();}rig.updateMatrixWorld();
  if(w){w.sit=w.lie=0;dmrdLetGo(w);/* looking right round, you'd be looking down your own collar */w.torso.visible=Math.abs(o.look)<1.75;K.pose(w,o.seat,true);w.g.position.copy(_dvO.p);w.g.quaternion.copy(_dvO.q);w.g.visible=k>.6;}
  FT.x=o.fx=_dvO.p.x;FT.z=o.fz=_dvO.p.z;FT.y=_dvO.p.y;FT.yaw=o.sy=yaw+o.look;FT.pitch=o.sp=o.lookP;FT.hop=0;FT.held=!!keys[' '];
  if(live&&Math.abs(o.look)>.02&&performance.now()-lastLook2>900&&!W.lookLock&&K.ahead&&K.ahead(o))o.look*=Math.exp(-dt*3);}
let lastLook2=0;addEventListener('mousemove',()=>{lastLook2=performance.now();});
/* hand i shut round something at p that runs along ax (the way the thumb points), in the body's own space. Ask every frame, in pose(): it lets go by itself */
const _hoX=new THREE.Vector3(),_hoY=new THREE.Vector3(),_hoZ=new THREE.Vector3(),_hoM=new THREE.Matrix4();
function dmrdLetGo(c){if(c&&c.hoF)for(const f of c.hoF)f.visible=false;}
function dmrdHold(c,i,p,ax){const id=c.kit.look[3],s=i?1:-1,k=c.fp?1.16:1.08,P1=c.pole||(c.pole=_V(0,0,0));let h=c.hoF;if(!h||h.id!==id){if(h)for(const m of h)c.g.remove(m);h=c.hoF=[0,1].map(()=>{const m=new THREE.Mesh(skFist(id),courierMat);m.frustumCulled=m.visible=false;c.g.add(m);return m;});h.id=id;}
  /* the glove follows the forearm: worked out from where the elbow comes, twice round, and turned no more than a wrist will go */
  P1.set(s*.75,-.75,.15);_hoY.subVectors(c.sho[i],p);_hoY.y-=.22;_hoY.normalize();for(let n=0;n<2;n++){c.wr[i].copy(p).addScaledVector(_hoY,.088);_hoY.copy(bend(c.sho[i],c.wr[i],ARM[0]*k,ARM[1]*k,P1,c.j)).sub(p).normalize();const d=_hoY.dot(ax),m=clamp(d,-.55,.55);_hoY.addScaledVector(ax,-d).normalize().multiplyScalar(Math.sqrt(1-m*m)).addScaledVector(ax,m);}
  _hoX.copy(ax).addScaledVector(_hoY,-ax.dot(_hoY)).normalize();_hoZ.crossVectors(_hoX,_hoY);const f=h[i];f.quaternion.setFromRotationMatrix(_hoM.makeBasis(_hoZ,_hoX,_hoY));f.scale.set(s,1,1);f.visible=true;c.wr[i].copy(p).addScaledVector(_hoY,.088);c.mitt[i].visible=false;P1.set(s*.75,-.75,.15);courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0]*k,ARM[1]*k,P1,c.j));f.position.copy(p);}
/* both hands shut round the rim of a wheel: its middle, how far across (x, and y if it isn't round), how far it's turned, how far it leans back, and how far below ten to two your hands go */
const _dmRimP=new THREE.Vector3(),_dmRimA=new THREE.Vector3();
function dmrdRim(c,mid,rx,ry,a,t,dn){const ct=Math.cos(t),st=Math.sin(t);for(const i of[0,1]){const s=i?1:-1,q=a+(i?0:Math.PI)+s*(dn===undefined?.25:dn),C=Math.cos(q),S=Math.sin(q);_dmRimP.set(mid[0]+C*rx,mid[1]+S*ry*ct,mid[2]-S*ry*st);_dmRimA.set(-S*rx*s,C*ry*ct*s,-C*ry*st*s).normalize();dmrdHold(c,i,_dmRimP,_dmRimA);}}
/* hands on a wheel turned by a, its middle at c, r across, leaning back by t; feet out in front */
function dmrdWheel(c,mid,r,a,t,feet,lean){courierSit(c);if(lean!==undefined)courierTrunk(c,0,.50,.10,lean,0,0);dmrdRim(c,mid,r,r,a,t);if(feet){for(const i of[0,1])c.an[i].set((i?1:-1)*feet[0],feet[1],feet[2]);courierLegs(c,feet[3]===undefined?.35:feet[3]);}if(c.head)c.head.rotation.set(-.02,-a*.25,0);}
/* a loop that goes while it's asked for: engines */
const DMRDS={};function dmrdHum(id,clip,x,y,z,vol,rate){if(!audio||!audio.L)return;let e=DMRDS[id];if(!e){e=ambLoop(clip,true);if(!e)return;DMRDS[id]=e;}const t=audio.ac.currentTime;e.at=performance.now();setPos(e.pan,x,y,z);e.g.gain.setTargetAtTime(vol,t,.10);e.src.playbackRate.setTargetAtTime(rate,t,.08);e.f.frequency.setTargetAtTime(P.inside?700:9000,t,.2);}
function dmrdHush(){const n=performance.now();for(const k in DMRDS){const e=DMRDS[k];if(e.at&&n-e.at>200){e.at=0;e.g.gain.setTargetAtTime(0,audio.ac.currentTime,.15);}}}
