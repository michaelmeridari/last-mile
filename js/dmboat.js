/* ================= things you get into: Nino's boats, and the karts =================
   DMV carries you (and draws your mates) in anything of ours that moves. A kind of vehicle, in DMV.kinds under one letter, has:
     seat(i,o) puts seat i into o.p and o.q (its base, facing -z, in the world); eye [x,y,z] from there; pose(c,i) how a body sits
     drive(o,dt,live) every frame you're in it; say(o) the line at the bottom (undefined: leave it be); use(o) E; out(o) a few characters for
     the others; heard(string) what theirs mean, with .i the seat; mate(m,q,dt) a mate's in one; gone(o) you've got out
   DMR.on (sit.js) is what stops the rest of the game walking you about, so ours goes in there too, marked dmv, and Festamar's own scripts
   are shown an empty seat. In the co-op message it's DM.v, only there while you're in something. */
const DMV={kinds:{},land:null};
const _dvO={p:new THREE.Vector3(),q:new THREE.Quaternion()},_dvV=new THREE.Vector3(),_dvE=new THREE.Euler(0,0,0,'YXZ'),_dvQ=new THREE.Quaternion(),_dvM=new THREE.Matrix4(),_dvS=new THREE.Vector3(1,1,1);
const dmvMine=()=>DMR.on&&DMR.on.dmv?DMR.on:null;
/* three characters, for places: 0 to 753570 */
const c3=v=>{v=clamp(Math.round(v)||0,0,753570);return C91[Math.floor(v/8281)]+c2(v%8281);},d3=(s,i)=>d1(s,i)*8281+d2(s,i+1);
function dmvOn(k,seat,x){if(P.job&&P.job.at==='hand'){toast('Put the parcel down first');return false;}const c=camera.getWorldPosition(_dvV);CINE.sit=null;if(SHF.work)leaveWork();
  DMR.on={dmv:DMV.kinds[k],k,seat,t:0,look:0,lookP:0,sy:FT.yaw,sp:FT.pitch,b:[c.x,c.y,c.z,FT.yaw,FT.pitch],...x};FT.hop=0;for(const q in keys)keys[q]=false;sfx('step-wood',.5);return true;}
/* out of it, to x,z facing yaw */
function dmvOff(x,z,yaw,y){const o=dmvMine();if(!o)return;const p=rig.position.clone(),a=rig.rotation.y+head.rotation.y;dmvLeave();FT.x=x;FT.z=z;FT.yaw=yaw;FT.pitch=0;FT.y=surfaceH(x,z,y===undefined?99:y);FT.stair=FT.lx=FT.lz=undefined;DMV.land={p,a,t:0};sfx('step-wood',.45);}
function dmvLeave(){const o=dmvMine();if(!o)return;DMR.on=null;rig.rotation.x=rig.rotation.z=0;leanG.rotation.set(0,0,0);if(MYSELF){MYSELF.walk.sit=false;MYSELF.walk.g.rotation.set(0,FT.yaw,0);}if(o.dmv.gone)o.dmv.gone(o);}
{const R={tick:DMR.tick,prompt:DMR.prompt,use:DMR.use,b:DMR.b,out:DMR.out,heard:DMR.heard};Object.assign(DMR,{
  tick(dt,live){const o=dmvMine();if(o){DMR.on=null;R.tick(dt,live);DMR.on=o;}else R.tick(dt,live);dmvTick(dt,live);},
  prompt(pr,live){const o=dmvMine();if(!o)return R.prompt(pr,live);if(!live)return'';const s=o.dmv.say(o);return s===undefined?pr:s;},
  use(){const o=dmvMine();if(!o)return R.use();return o.t<.6||o.dmv.use(o)!==false;},
  b(){const o=dmvMine();if(!o)return R.b();if(!SHF.work)o.dmv.use(o,true);return true;},
  out(){const o=dmvMine();if(!o)return R.out();DMR.on=null;const s=R.out()||{};DMR.on=o;const v=o.dmv.out(o);if(v)s.v=o.k+c1(o.seat)+v;return Object.keys(s).length?s:null;},
  heard(q){const o=R.heard(q);if(o)o.v=null;if(o&&typeof q.v==='string'&&DMV.kinds[q.v[0]]){const K=DMV.kinds[q.v[0]],i=d1(q.v,1);if(i<K.n){const h=K.heard(q.v.slice(2,60),i);if(h){h.k=q.v[0];h.i=i;o.v=h;}}}return o;}});}
/* mates in a vehicle of this kind: [{m, v}] */
const dmvMates=k=>{const L=[];for(const m of COOP.mates.values())if(m.s.foot&&m.s.dm&&m.s.dm.v&&m.s.dm.v.k===k)L.push({m,v:m.s.dm.v});return L;};
const dmvTaken=(k,i)=>{const o=dmvMine();return!!o&&o.k===k&&o.seat===i||dmvMates(k).some(q=>q.v.i===i);};
function dmvTick(dt,live){for(const k in DMV.kinds){const K=DMV.kinds[k];if(K.near())K.tick(dt,live);else if(K.shut)K.shut();}
  let o=dmvMine();if(o&&(!P.foot||P.inside||SK.held||SLD.held||CINE.sit||HM.cur||o.fx!==undefined&&!SHF.work&&Math.hypot(FT.x-o.fx,FT.z-o.fz)>6))dmvLeave();
  for(const m of COOP.mates.values()){const q=m.s.foot&&m.s.dm&&m.s.dm.v,c=m.walk;if(!q){if(m.dmV){m.dmV=null;c.g.rotation.set(0,m.fyaw,0);}continue;}const K=DMV.kinds[q.k];if(!K.near())continue;K.mate&&K.mate(m,q,dt);if(q.up){m.dmV=null;continue;}K.seat(q.i,_dvO);m.dmV=K;c.sit=c.lie=0;K.pose(c,q.i);if(m.wv>0&&c.head){c.wr[0].set(-.42+.08*Math.sin(FX.time.value*9),1.45,-.12);courierArm(c,0,bend(c.sho[0],c.wr[0],ARM[0],ARM[1],c.pole.set(-.9,-.3,.2),c.j));}
    c.g.position.copy(_dvO.p);c.g.quaternion.copy(_dvO.q);m.fx=_dvO.p.x;m.fy=_dvO.p.y;m.fz=_dvO.p.z;_dvE.setFromQuaternion(_dvO.q,'YXZ');m.fyaw=_dvE.y;}
  o=dmvMine();if(o)dmvCarry(o,dt,live);else if(DMV.land){const L=DMV.land,k=smooth(0,.6,L.t+=dt);if(k<1&&P.foot&&Math.hypot(L.p.x-FT.x,L.p.z-FT.z)<12){rig.position.lerpVectors(L.p,_dvV.copy(rig.position),k);rig.rotation.y=turn_(L.a,FT.yaw,k);}else DMV.land=null;}}
function dmvCarry(o,dt,live){const K=o.dmv,w=MYSELF&&MYSELF.walk;o.t+=dt;
  if(o.fx!==undefined&&!SHF.work){o.look=clamp(o.look+FT.yaw-o.sy,-2.6,2.6);o.lookP=clamp(o.lookP+FT.pitch-o.sp,-1.1,1.0);}K.drive(o,dt,live);if(dmvMine()!==o)return;
  if(SHF.work){o.fx=FT.x;o.fz=FT.z;o.sy=FT.yaw;o.sp=FT.pitch;o.b=[rig.position.x,rig.position.y,rig.position.z,rig.rotation.y,0];o.t=.3;return;}
  K.seat(o.seat,_dvO);const k=smooth(0,.9,o.t),b=o.b;_dvE.setFromQuaternion(_dvO.q,'YXZ');const yaw=_dvE.y,pitch=_dvE.x*VIEWK.k,roll=_dvE.z*(W.horizon?.2:.55)*VIEWK.k,E=K.eye;_dvV.set(E[0],E[1],E[2]).applyQuaternion(_dvO.q).add(_dvO.p);
  if(k<1)_dvV.set(lerp(b[0],_dvV.x,k),lerp(b[1],_dvV.y,k)+.2*Math.sin(k*Math.PI),lerp(b[2],_dvV.z,k));rig.position.copy(_dvV);rig.rotation.y=k<1?turn_(b[3],yaw,k):yaw;leanG.rotation.x=pitch*k;leanG.rotation.z=roll*k;head.rotation.set(o.lookP+(k<1?b[4]*(1-k):0)+(K.tip||0)*k,o.look,0);
  if(K.fov){camera.fov=K.fov(o);camera.updateProjectionMatrix();}rig.updateMatrixWorld();
  if(w){w.sit=w.lie=0;K.pose(w,o.seat,true);w.g.position.copy(_dvO.p);w.g.quaternion.copy(_dvO.q);w.g.visible=k>.6;}
  FT.x=o.fx=_dvO.p.x;FT.z=o.fz=_dvO.p.z;FT.y=_dvO.p.y;FT.yaw=o.sy=yaw+o.look;FT.pitch=o.sp=o.lookP;FT.hop=0;FT.held=!!keys[' '];
  if(live&&Math.abs(o.look)>.02&&performance.now()-lastLook2>900&&K.ahead&&K.ahead(o))o.look*=Math.exp(-dt*3);}
let lastLook2=0;addEventListener('mousemove',()=>{lastLook2=performance.now();});
/* hands on a wheel turned by a, its middle at c, r across, leaning back by t; feet out in front */
function dmvWheel(c,mid,r,a,t,feet,lean){courierSit(c);if(lean!==undefined)courierTrunk(c,0,.50,.10,lean,0,0);const ct=Math.cos(t),st=Math.sin(t),p=c.pole||(c.pole=_V(0,0,0));for(const i of[0,1]){const s=i?1:-1,q=a+(s>0?0:Math.PI)+s*.25,u=Math.cos(q)*r,v=Math.sin(q)*r;c.wr[i].set(mid[0]+u,mid[1]+v*ct,mid[2]-v*st+.03);p.set(s*.8,-.6,.35);c.mitt[i].visible=true;courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0]*(c.fp?1.12:1.05),ARM[1]*(c.fp?1.12:1.05),p,c.j));if(feet)c.an[i].set(s*feet[0],feet[1],feet[2]);}if(feet)courierLegs(c,feet[3]===undefined?.35:feet[3]);if(c.head)c.head.rotation.set(-.02,-a*.25,0);}
/* a loop that goes while it's asked for: engines */
const DMVS={};function dmvHum(id,clip,x,y,z,vol,rate){if(!audio||!audio.L)return;let e=DMVS[id];if(!e){e=ambLoop(clip,true);if(!e)return;DMVS[id]=e;}const t=audio.ac.currentTime;e.at=performance.now();setPos(e.pan,x,y,z);e.g.gain.setTargetAtTime(vol,t,.10);e.src.playbackRate.setTargetAtTime(rate,t,.08);e.f.frequency.setTargetAtTime(P.inside?700:9000,t,.2);}
DMTICKS.push(()=>{const n=performance.now();for(const k in DMVS){const e=DMVS[k];if(e.at&&n-e.at>200){e.at=0;e.g.gain.setTargetAtTime(0,audio.ac.currentTime,.15);}}});

/* ================= Nino's boats =================
   Two of them, alongside at the end of the long jetty. Anybody may take one out: whoever sits at the wheel says where it is, for everybody.
   Get out anywhere there's a landing and she waits there while you're about, then goes home by herself. Nothing can hurt her.
   The pots are a shift on shift.js (light half in js/dmwork.js): eight of them in a row along the coast, east past Cala Serena one time and
   west to Capo Lanterna the next. Two are marked at once, so two boats can share them out. */
const DMBT={x0:DMB.x0+1200,z1:2500,L:5.4,max:15.5,
  berth:[[38890,-7315.25,-Math.PI/2],[38912,-7315.25,-Math.PI/2]],
  /* where you can land: [x, z of the boat, yaw, x, z where you step out, name] */
  land:[[41607,-4992.9,-Math.PI/2,41607,-4996,'Cala Serena']],
  /* what it can't go through: x0,x1,z0,z1 */
  walls:[[37900,39165,-7470,-7437],[38895.5,38904.5,-7445,-7320],[38871,38929,-7323.2,-7316.2],[38882.5,38895.5,-7436,-7328],[38904.5,38917.5,-7436,-7328],[38196,38203,-7445,-7350],[38190,38196,-7436,-7355],[38203,38209,-7436,-7355],[39142,39161,-7445,-7229],[41603,41611,-5056,-4994.6],[41530,41850,-5070,-5043]]};
const DMBO={ready:false,B:[],pots:null,spot:null,h:null,t:0,said:-99,catch:[0,0],dol:null,nino:null,side:0};
try{DMBO.side=+localStorage.getItem('lm-pots')||0;}catch(_){}
DMBO.B=[0,1].map(i=>{const[x,z,yaw]=DMBT.berth[i];return{i,x,z,yaw,v:0,vx:0,vz:0,st:0,roll:0,pit:0,home:true,g:null,wt:0,bump:0,tr:[]};});
const dmbOut=(x,z)=>-dmShore(x,z),dmbWall=(x,z,r)=>{for(const w of DMBT.walls)if(x>w[0]-r&&x<w[1]+r&&z>w[2]-r&&z<w[3]+r)return w;return null;};
const dmbWet=(x,z)=>x>DMBT.x0&&x<DMB.x1-300&&z<DMBT.z1&&!dmbWall(x,z,1.15)&&(z<-7100&&z>-7437&&x>37960&&x<39140||x>41545&&x<41855&&z<-4900&&z>-5043||dmbOut(x,z)>9)&&dmFumo(x,z)<-30;
/* who's at the wheel of b: 'me', a mate's {m,v}, or nobody */
const dmbWho=b=>{const o=dmvMine();if(o&&o.k==='b'&&o.seat===b.i*2)return'me';return dmvMates('b').find(q=>q.v.i===b.i*2)||null;};
const dmbIn=b=>{const o=dmvMine();return(o&&o.k==='b'&&o.seat>>1===b.i?1:0)+dmvMates('b').filter(q=>q.v.i>>1===b.i).length;};
const dmbMine=()=>{const o=dmvMine();return o&&o.k==='b'?DMBO.B[o.seat>>1]:null;};

/* ---------- the pots ---------- */
const DMBR=[  /* km, roughly: they're moved to a good distance off the rocks */
 [[39.42,6.86],[39.9,6.15],[40.3,5.55],[40.72,5.12],[41.12,4.5],[41.66,4.62],[42.32,4.42],[42.72,5.2]],
 [[37.6,6.9],[37.2,6.2],[37.08,5.45],[36.75,4.85],[36.55,4.15],[36.62,3.45],[36.6,2.85],[36.1,2.55]]];
function dmbPots(side){const K='p'+side;if(DMBO[K])return DMBO[K];return DMBO[K]=DMBR[side].map(([e,n],i)=>{let x=e*1000,z=-n*1000;const want=46+(i*37%23);for(let k=0;k<40;k++){const d=dmbOut(x,z),gx=(dmbOut(x+12,z)-d)/12,gz=(dmbOut(x,z+12)-d)/12,l=Math.hypot(gx,gz)||1,m=clamp((want-d)*.5,-40,40);x+=gx/l*m;z+=gz/l*m;if(Math.abs(want-d)<2)break;}return{i,x,z};});}
const dmbSide=S=>shiftHash(S.key)%2,dmbOn=()=>SHF.on&&SHF.on.job.id==='pots'?SHF.on:null;
const dmbShift=()=>{const S=dmbOn();if(S)return S;const m=shiftMates(shiftJob('pots'))[0];if(!m)return null;if(!DMBO.spec||DMBO.spec.key!==m.s.key)DMBO.spec={key:m.s.key,tk:[]};m.s.tk=DMBO.spec.tk;return m.s;};
/* what's in them: [name, keep it?, what's said when it's right, when it's not] */
const DMB_C={l:['a fine lobster',1,'"Now that is a Sunday."','"You threw back the good one. He\'ll tell everybody."'],s:['a tiny lobster',0,'"Go on, little one. Come back when you\'re dinner."','"This one is a CHILD."'],c:['a big crab',1,'"Mind the pinchers. Mind them. There."','"He was the size of a hat!"'],o:['an octopus',0,'"He\'s eaten the lobster. He knows it. Let him go."','"You can\'t keep him, he undoes the lid."'],b:['a boot',1,'"A left one! I have the right."','"That was MY boot."'],w:['a message in a bottle',1,'"It says: please return the bottle."','"We\'ll never know now."'],k:['a crown',1,'"Tin. Or is it? It\'s tin."','"The sea can keep the monarchy."'],n:['Nino\'s hat',1,'"My HAT! Eleven years!"','"...Was that my hat?"']};
function dmbTicket(i,r){const T={seed:r(),wait:1e5,s:[]},odd=['b','w','k','n'];T.s=i===0?['l','s']:r()<.5?['l','c','s']:r()<.5?['s','l','o']:['c','s','l'];if(i%3===2)T.s[1+Math.floor(r()*2)]=odd[(i/3|0)%4===0?Math.floor(r()*3):i===5?3:Math.floor(r()*3)];return T;}
const dmbPos=T=>dmbPots(dmbSide(dmbShift()||{key:'aaa'}))[T.i];
/* the nearest that's open and that nobody's at already */
function dmbNext(b){const S=dmbOn();if(!S)return null;let q=null,bd=1e9;for(const T of openTickets()){if(T.i>7)continue;const p=dmbPos(T),busy=[...COOP.mates.values()].some(m=>m.s.shf&&m.s.shf.bo&&m.s.shf.bo.i===T.i&&m.s.dm&&m.s.dm.v&&m.s.dm.v.i>>1!==b.i),d=Math.hypot(p.x-b.x,p.z-b.z)+(busy?5000:0);if(d<bd){bd=d;q={T,p,d};}}return q;}

/* ---------- driving ---------- */
function dmbDrive(b,dt,live){const f=live&&!phoneOpen&&!SHF.work?(keys['w']||keys['arrowup']?1:0)-(keys['s']||keys['arrowdown']?1:0):0,s=live&&!phoneOpen&&!SHF.work?(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0):0;
  b.st+=(s-b.st)*Math.min(1,dt*3.2);b.home=false;
  /* somebody's hauling, or she's tying up: she's held where she's wanted */
  const H=dmbHeld(b);if(H){const k=1-Math.exp(-dt*2.6),dx=H.x-b.x,dz=H.z-b.z;b.x+=dx*k;b.z+=dz*k;b.yaw=turn_(b.yaw,H.yaw,k);b.vx=b.vz=0;b.v=Math.max(0,b.v-dt*8);b.held=Math.hypot(dx,dz)<.5;return;}b.held=false;
  const want=f>0?DMBT.max:f<0?-2.6:0;b.v+=clamp(want-b.v,-(f<0&&b.v>0?6.5:2.0)*dt,3.6*dt);b.yaw-=b.st*dt*.92*clamp(b.v/3.2,-1,1)*(1-.36*clamp(b.v/DMBT.max,0,1));
  const hx=-Math.sin(b.yaw),hz=-Math.cos(b.yaw),k=1-Math.exp(-dt*2.3);b.vx+=(hx*b.v-b.vx)*k;b.vz+=(hz*b.v-b.vz)*k;
  /* rocks, quays and other people's yachts: a soft bump, and she slides along */
  const ok=(x,z)=>dmbWet(x,z)&&dmbWet(x+hx*2,z+hz*2)&&dmbWet(x-hx*1.8,z-hz*1.8),nx=b.x+b.vx*dt,nz=b.z+b.vz*dt;if(ok(nx,nz)||!dmbWet(b.x,b.z)&&dmbOut(nx,nz)>dmbOut(b.x,b.z)-.001){b.x=nx;b.z=nz;}else{const hit=Math.hypot(b.vx,b.vz);if(ok(nx,b.z)){b.x=nx;b.vz*=-.2;}else if(ok(b.x,nz)){b.z=nz;b.vx*=-.2;}else{/* nose in: she's eased off it */const w=dmbWall(b.x+hx*2.2,b.z+hz*2.2,1.3);b.x-=hx*dt*1.2;b.z-=hz*dt*1.2;b.vx*=-.25;b.vz*=-.25;if(!w){const d=dmbOut(b.x,b.z),gx=dmbOut(b.x+6,b.z)-d,gz=dmbOut(b.x,b.z+6)-d,l=Math.hypot(gx,gz)||1;b.x+=gx/l*dt*1.6;b.z+=gz/l*dt*1.6;}}
    b.v*=Math.exp(-dt*5);if(hit>2.5&&b.bump<=0){b.bump=1;sfx('step-wood',.8);wkTick(90,.25,.3,'sine',50);b.pitK=.05;}}
  b.bump-=dt;}
/* where she's being held: alongside a pot, or on her way into a landing */
function dmbHeld(b){if(b.tie){return b.tie;}const o=dmvMine(),me=DMBO.h&&o&&o.seat>>1===b.i?DMBO.h.T.i:-1;let i=me;if(i<0)for(const m of dmvMates('b'))if(m.v.i>>1===b.i&&m.m.s.shf&&m.m.s.shf.bo&&m.m.s.shf.bo.i>=0)i=m.m.s.shf.bo.i;if(i<0||!dmbShift())return null;const p=dmbPots(dmbSide(dmbShift()))[i];if(!p)return null;if(b.hi!==i){b.hi=i;b.hy=b.yaw;}
  /* the pot's over the right-hand side, amidships */
  const c=Math.cos(b.hy),s=Math.sin(b.hy);return{x:p.x-c*1.72,z:p.z+s*1.72,yaw:b.hy};}
function dmbFloat(b,dt){const t=FX.time.value,q=clamp(Math.abs(b.v)/DMBT.max,0,1),h=b.held||dmbHeld(b)?.25:1;b.pitK=(b.pitK||0)*Math.exp(-dt*3);b.pit=lerp(b.pit,.10*smooth(.15,.6,q)-.035*smooth(.6,1,q),Math.min(1,dt*1.8));b.roll=lerp(b.roll,-(b.st||0)*.17*q,Math.min(1,dt*2.5));
  b.y=.03+(Math.sin(t*1.15+b.i*2)*.045+Math.sin(t*1.9+b.x*.02)*.02)*h*(1+q)+.10*q;b.g.position.set(b.x,b.y,b.z);b.g.rotation.set(b.pit+b.pitK+(Math.sin(t*.95+b.i)*.018+q*.016*Math.sin(t*5.3+b.x*.3))*h,b.yaw,b.roll+Math.sin(t*1.3+b.i*1.7)*.03*h);b.g.updateMatrixWorld();
  const S=b.sh,c=Math.cos(b.yaw),s=Math.sin(b.yaw);S.x=b.x;S.z=b.z;S.y=b.y+.44;S.ox=s;S.oz=c;S.rx=c;S.rz=-s;S.g.rotation.y=b.yaw;}
DMV.kinds.b={n:4,eye:[0,1.20,-.06],ahead:()=>false,
  near:()=>DMBO.ready&&(Math.abs(bodyX()-39000)<9000&&bodyZ()>-9200),
  /* 0 and 2 at the wheel, 1 and 3 up at the front */
  seat(i,o){const b=DMBO.B[i>>1];o.q.copy(b.g.quaternion);o.p.set(i&1?-.42:.26,i&1?.10:.12,i&1?-.62:1.10).applyQuaternion(o.q).add(b.g.position);return o;},
  pose(c,i){if(i&1){courierSit(c);return;}const b=DMBO.B[i>>1];dmvWheel(c,[0,.86,-.42],.17,-(b.st||0)*1.1,.9,[.13,.10,-.36]);},
  drive(o,dt,live){const b=DMBO.B[o.seat>>1];if(o.seat&1){/* nobody at the wheel: budge up */if(!dmvTaken('b',o.seat-1)){o.alone=(o.alone||0)+dt;if(o.alone>1.2&&!SHF.work){o.seat--;o.t=.2;o.alone=0;toast('You have the wheel');}}else o.alone=0;}else dmbDrive(b,dt,live);
    if(b.tie&&(b.tieT-=dt)<0){const L=b.tie;b.tie=null;b.v=0;dmvOff(L.sx,L.sz,L.sy,2);if(L.home)dmbHomeDone(b);}
    /* E held: she takes you home */const far=!dmbLanding(b)&&!SHF.work&&!dmbNear(b);o.hold=live&&far&&!b.tie&&keys['e']?(o.hold||0)+dt:0;if(o.hold>1){o.hold=0;keys['e']=false;dmbTakeHome(b);}
    if(!(o.seat&1)&&live)dmbSea(b,dt);},
  say(o){const b=DMBO.B[o.seat>>1];if(SHF.work)return undefined;if(b.tie)return'';const n=dmbNear(b);if(n)return Math.abs(b.v)>4?'Slow down':'E: Grab the rope';const L=dmbLanding(b);if(L)return o.seat&1?'':'E: Tie up'+(L.home?'':' at '+L.n);if(o.hold>.15)return'Keep holding: home';
    if(o.seat&1)return o.t<5?'You\'re on lookout':'';const S=dmbOn();if(S&&S.res.size>=8)return'Hold E: Home with the catch';if(o.t<7)return(keyText('W: Go')+'  ·  '+keyText('A: Left')+'  ·  '+keyText('D: Right'));if(o.t<14&&!S)return'Hold E: Back to the jetty';const q=S&&dmbNext(b);return q&&o.t<24?'Follow the orange flag':'';},
  use(o){const b=DMBO.B[o.seat>>1];if(SHF.work)return false;if(b.tie)return true;const n=dmbNear(b);if(n){if(Math.abs(b.v)<=4)dmbHaul(b,n.T);return true;}const L=dmbLanding(b);if(L&&!(o.seat&1)){b.tie={...L};b.tieT=1.1;sfx('step-wood',.4);}return true;},
  out(o){const b=DMBO.B[o.seat>>1];return o.seat&1?'-':c3((b.x-30000)*20)+c3((b.z+22000)*20)+c2(((b.yaw%6.28319)+6.28319)%6.28319*1300)+c1(b.v*4+12)+c1(b.st*40+45);},
  heard(s,i){if(i&1)return{};if(s.length<10)return null;return{x:30000+d3(s,0)/20,z:d3(s,3)/20-22000,yaw:d2(s,6)/1300,v:(d1(s,8)-12)/4,st:(d1(s,9)-45)/40};},
  mate(m,q){const s=m.s.shf;if(s&&s.hands&&s.hands.id==='P'){q.up=1;const b=DMBO.B[q.i>>1],[x,z]=toWorld(b.sh,DMBK.x-.40,DMBK.z);m.walk.sit=0;m.walk.g.position.set(x,b.sh.y,z);m.walk.g.rotation.set(0,b.yaw-Math.PI/2,0);m.fx=x;m.fz=z;m.fy=b.sh.y;m.fyaw=b.yaw-Math.PI/2;}else q.up=0;},
  gone(o){const b=DMBO.B[o.seat>>1];b.tie=null;if(!(o.seat&1)){b.by=[FT.x,FT.z];b.v=0;}DMBO.h=null;},
  tick(dt,live){dmbTick(dt,live);},shut(){if(DMBO.vis!==false){DMBO.vis=false;for(const b of DMBO.B)b.g.visible=b.wake.visible=false;}}};
/* a landing within reach, going gently */
function dmbLanding(b){if(Math.abs(b.v)>6)return null;for(const[x,z,yaw]of DMBT.berth){const i=DMBT.berth.findIndex(q=>q[0]===x),o=DMBO.B[1-b.i];if(Math.hypot(b.x-x,b.z-z)<15&&!(o.home&&i===o.i&&i!==b.i&&!dmbIn(o))){const[X,Z,Y]=DMBT.berth[b.i];return{x:X,z:Z,yaw:Y,sx:X-1,sz:-7318.6,sy:0,home:true};}}
  for(const[x,z,yaw,sx,sz,n]of DMBT.land)if(Math.hypot(b.x-x,b.z-z)<16)return{x,z:z+(b.i?.1:0),yaw,sx,sz,sy:0,n};return null;}
function dmbTakeHome(b){blackout(()=>{const o=dmvMine();if(!o||o.k!=='b')return;const[x,z]=DMBT.berth[b.i];b.tie=null;if(!(o.seat&1)){[b.x,b.z,b.yaw]=DMBT.berth[b.i];b.v=b.vx=b.vz=0;}dmvLeave();DMV.land=null;FT.x=x-1-(o.seat&1)*1.4;FT.z=-7318.6;FT.y=1.53;FT.yaw=0;DMBO.B[b.i].by=[FT.x,FT.z];dmbHomeDone(b);});}
function dmbHomeDone(b){const S=dmbOn();b.home=true;if(S&&[...S.res.keys()].filter(i=>i<8).length>=8)clockOff('done');}
/* spray, wake, engine, and dolphins if you've kept going a while */
function dmbSea(b,dt){b.go=b.v>7?(b.go||0)+dt:Math.max(0,(b.go||0)-dt*2);}

/* ---------- hauling ---------- the bench is the right-hand gunwale: u towards the stern, w out over the water */
const DMBK={x:.42,z:-.05,y:.52,box:[.62,-.02],pot:[-.10,.20]};
function dmbNear(b){const S=dmbOn();if(!S)return null;const n=dmbNext(b);if(!n||n.d>16)return null;if([...COOP.mates.values()].some(m=>m.s.shf&&m.s.shf.bo&&m.s.shf.bo.i===n.T.i))return null;return n;}
function dmbHaul(b,T){DMBO.h={T,b,p:0,st:'haul',i:0,ok:0,held:null,t:0,drop:0};for(const k in keys)keys[k]=false;sfx('fleece',.4);
  const W=shiftWork({id:'P',sh:b.sh,x:DMBK.x,z:DMBK.z,yaw:-Math.PI/2,y:DMBK.y,back:.40,reach:.78,u:[-.75,.85],w:[-.15,1.0],cu:-.10,cw:.40,eye:[.02,1.02,-.34],look:[.0,-.02,.60],fov:64,hh:[0,.1,.3],
   leave(){const h=DMBO.h;DMBO.h=null;if(h&&h.st!=='done'){b.hi=-1;}else b.hi=-1;},
   down(){const h=DMBO.h,u=W.cu,w=W.cw;if(!h||h.st!=='sort')return;if(h.held){const box=Math.hypot(u-DMBK.box[0],w-DMBK.box[1])<.26,sea=w>.48;if(!box&&!sea)return;const c=DMB_C[h.held],good=box===!!c[1];h.ok+=good?1:0;h.fly={k:h.held,t:0,from:W.hh.slice(),box};if(box)DMBO.catch[b.i]++;h.held=null;toast('Nino',good?c[2]:c[3]);shiftDirty();return;}
      if(Math.hypot(u-DMBK.pot[0],w-DMBK.pot[1])<.34){if(h.i<T.s.length){h.held=T.s[h.i++];wkTick(500,.06,.10,'triangle',760);sfx('bath-splash',.10);shiftDirty();}else if(!h.fly){h.st='back';h.t=0;sfx('pizza-peel',.4);shiftDirty();}}},
   drag(dt){const h=DMBO.h;if(!h)return;h.t+=dt;if(h.fly&&(h.fly.t+=dt)>.55){const f=h.fly;h.fly=null;if(f.box)sfx('step-wood',.4);else{const[x,,z]=W.at(f.from[0],0,1.7);splashAt(x,z,.35);sfx('bath-splash',.35);}}
     if(h.st==='haul'){if(W.held){const p0=h.p;h.p=Math.min(1,h.p+dt*.36);h.ph=(h.ph||0)+dt*5.2;if((h.rt=(h.rt||0)-dt)<0){h.rt=.42;wkTone('rope',.03,900,1.2);wkTick(130+h.p*60,.09,.08,'triangle',100);}if(p0<.72&&h.p>=.72){const[x,,z]=W.at(0,0,.95);splashAt(x,z,.6);sfx('bath-splash',.5);}if(p0<.35&&h.p>=.35||(h.sd=(h.sd||0)-dt)<0)h.sd=.6,shiftDirty();}
       if(h.p>=1){h.st='sort';h.t=0;sfx('step-wood',.7);wkTick(110,.16,.2,'sine',70);shiftDirty();}}
     else if(h.st==='back'&&h.t>.75){h.st='done';const S=SHF.on,n=T.s.length,keep=T.s.filter(k=>DMB_C[k][1]).length,q=60+40*h.ok/n;const[x,,z]=W.at(0,0,1.3);splashAt(x,z,.7);sfx('splash',.35);shiftDone(T.i,q,9+keep*4,h.ok===n?3:h.ok?1:0);const left=8-[...S.res.keys()].filter(i=>i<8).length;note('Nino',left?left+(left===1?' pot':' pots')+' to go':'That\'s the lot. Hold E and she\'ll bring you home');sfx('ticket-clip',.4);leaveWork();}},
   hands(H){dmbHands(W,H);}});return W;}
function dmbHands(W,H){const h=DMBO.h,q=W.hh;if(!h)return;let R=[W.cu,.16,W.cw],L=[-.34,.05,.10];
  if(h.st==='haul'){const a=h.ph||0,f=i=>{const u=((a/6.2832+i*.5)%1);return[.02+(i?.03:-.03),lerp(.02,.34,u),lerp(.74,.24,u)+(u>.9?0:0)];};if(W.held){H.r=f(1);H.l=f(0);}else{H.r=[.05,.18,.52];H.l=[-.01,.10,.60];}H.rt=H.lt=.35;for(let i=0;i<3;i++)q[i]=H.r[i];return;}
  if(h.st==='back'){const k=smooth(0,.6,h.t);R=[.12,lerp(.24,.10,k),lerp(.25,.95,k)];L=[-.32,lerp(.24,.10,k),lerp(.25,.95,k)];}
  else if(h.held){const box=Math.hypot(W.cu-DMBK.box[0],W.cw-DMBK.box[1])<.3;R[1]=box?.12:.24;}else if(Math.hypot(W.cu-DMBK.pot[0],W.cw-DMBK.pot[1])<.34)R[1]=.30;
  for(let i=0;i<3;i++)q[i]+=(R[i]-q[i])*.34;H.r=q.slice();H.rt=.7;H.l=L;H.lt=.5;}
function dmbHaulSay(){const h=DMBO.h,W=SHF.work;if(!h||!W)return'';if(h.st==='haul')return W.held?'Keep pulling':'Hold: Haul it up';if(h.st==='sort'){if(h.held)return'Click: '+(DMB_C[h.held][1]?'In the box':'Back in the sea')+'  ·  '+DMB_C[h.held][0];return h.i<h.T.s.length?'Click: What\'s in it?':'Click: Pot back in';}return'';}
