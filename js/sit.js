/* ================= sitting down =================
   Any chair, sofa or bench will do: E to sit, E or walking off to get up again. Rooms list their own seats as they're
   built (GB.seat in geo.js); the street benches, café terraces and the grandstand are added here. While you're sat,
   CINE.sit holds the seat, the same as in the cinema, so your body and what your mate sees come from there. */
/* being carried by a ride at Festamar (js/dmpark.js), which fills in the functions once Dalmalio has come: on, tick, prompt, use, b, out, heard */
const DMR={on:null};
const SITS={list:[],t:0,near:null};
const satOn=(x,z)=>!!CINE.sit&&Math.hypot(CINE.sit.x-x,CINE.sit.z-z)<.45||mateSeat(x,z);
const _sv=new THREE.Vector3(),_sw=new THREE.Vector3();
function seatsIn(g,out){g.traverse(o=>{const L=o.geometry&&o.geometry.seats;if(!L)return;
  let W=o.userData.seatsAt;if(!W){o.updateWorldMatrix(true,false);W=o.userData.seatsAt=L.map(([x,y,z,a,open])=>{_sv.set(x,y,z).applyMatrix4(o.matrixWorld);_sw.set(-Math.sin(a),0,-Math.cos(a)).transformDirection(o.matrixWorld);return{open,x:_sv.x+_sw.x*.05,y:_sv.y-.475,z:_sv.z+_sw.z*.05,yaw:Math.atan2(-_sw.x,-_sw.z)};});}
  out.push(...W);});}
function findSeats(){const out=[],x=FT.x,z=FT.z,by=(a,b,r)=>Math.abs(a-x)<r&&Math.abs(b-z)<r;
  if(P.inside&&P.inside.g&&P.inside.type!=='mall')seatsIn(P.inside.g,out);
  if(P.inside)for(const m of MALLS)if(by(m.x,m.z,70))seatsIn(m.g,out);
  for(const B of HBLD)if(by(B.x,B.z,40))seatsIn(B.g,out);
  if(!P.inside){for(const q of SEATS)if(by(q.x,q.z,6))out.push(q);
    const tx=Math.floor(x/500),tz=Math.floor(z/500);for(let a=tx-1;a<=tx+1;a++)for(let b=tz-1;b<=tz+1;b++)for(const q of BENCHES.get(a+','+b)||[])if(by(q.x,q.z,6))for(const o of[-.45,.45])out.push({x:q.x+Math.cos(q.rot)*o,y:q.y+.01,z:q.z-Math.sin(q.rot)*o,yaw:q.rot+Math.PI});
    if(by(TRK.x,TRK.z-105,45))for(const[u,y,v]of STANDSEATS)if(by(TRK.x+u,TRK.z+v,4))out.push({x:TRK.x+u,y:TRK.base+y,z:TRK.z+v,yaw:Math.PI});}
  SITS.list=out.filter(q=>by(q.x,q.z,6));}
/* the one you'd mean: close, not from behind it (there may be a wall there), and nearest to where you're looking */
function seatNear(){let best=null,bs=1.15;const y=FT.y||0,fx=-Math.sin(FT.yaw),fz=-Math.cos(FT.yaw);
  for(const q of SITS.list){const dx=q.x-FT.x,dz=q.z-FT.z,d=Math.hypot(dx,dz);if(d>1.35||Math.abs(q.y-y)>.6||dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw)<-.4&&!(q.open&&d<.95))continue;
    const s=d-.35*(dx*fx+dz*fz)/(d||1);if(s>=bs||satOn(q.x,q.z)||!P.inside&&sitters.some(o=>o.on&&Math.hypot(o.x-q.x,o.z-q.z)<.45))continue;bs=s;best=q;}
  return best;}
function sitPrompt(pr,live){SITS.near=null;const s=CINE.sit;if(s&&s.chair)return live&&s.t<5?s.lie==='bath'?'E: Get out':'E: Stand up':'';
  if(!live||s||!P.foot||AB.foot>=0||FT.hop>0||CLUB.dance||/E: |Hold /.test(pr)||P.job&&P.job.at==='hand')return pr;
  const q=SITS.near=seatNear();return q?(pr.startsWith('B:')?pr.split('  ·  ')[0]+'  ·  ':'')+'E: Sit down':pr;}
function sitUse(){if(CINE.sit&&CINE.sit.chair){sitUp();return true;}const q=SITS.near;if(!q||!P.foot||CINE.sit||satOn(q.x,q.z))return false;
  CINE.sit={x:q.x,y:q.y,z:q.z,yaw:q.yaw,t:0,chair:true,lie:q.lie||(q.open==='lounge'?'lounge':0),from:[FT.x,FT.z]};SITS.near=null;FT.x=q.x;FT.z=q.z;FT.yaw=q.yaw;FT.pitch=0;sfx('step-wood',.35);return true;}
function sitUp(){const s=CINE.sit;CINE.sit=null;[FT.x,FT.z]=s.from;}
function updateSit(dt,live){SITS.t-=dt;if(P.foot&&SITS.t<=0){SITS.t=.5;findSeats();}
  const s=CINE.sit;if(!s||!s.chair)return;s.t+=dt;
  if(!P.foot||Math.hypot(FT.x-s.x,FT.z-s.z)>.3){CINE.sit=null;return;}   /* taken somewhere else, or on the bike */
  if(live&&s.t>.3&&['w','a','s','d',' ','arrowup','arrowdown','arrowleft','arrowright'].some(k=>keys[k])){sitUp();return;}
  if(s.lie){const L=LIES[s.lie],b=L.back;rig.position.set(s.x+Math.sin(s.yaw)*b,s.y+L.eye,s.z+Math.cos(s.yaw)*b);}else rig.position.set(s.x-Math.sin(s.yaw)*.10,s.y+1.17,s.z-Math.cos(s.yaw)*.10);}
/* lying back: hips, how far you lean, where your heels go (height, how far in front) and your hands, and where your eyes end up */
const LIES={lounge:{hip:.47,lean:-.62,heel:[.47,-.80],hand:[.50,-.10],eye:.97,back:.30},bath:{hip:.32,lean:-.40,heel:[.24,-.80],hand:[.60,-.16,.24],eye:.88,back:.18}};
function courierLie(c,L){c.onFoot=true;c.tm=undefined;const tm=FX.time.value,q=Math.sin(tm*.31+c.seed);courierTrunk(c,0,L.hip,.10,L.lean,.02*q,0);
  for(const i of[0,1]){const s=i?1:-1;c.boot[i].rotation.set(.9,-s*.16,0,'YXZ');c.an[i].set(s*.10,L.heel[0],L.heel[1]);c.wr[i].set(s*(L.hand[2]||.16),L.hand[0],L.hand[1]);c.mitt[i].visible=true;const p=c.pole||(c.pole=_V(0,0,0));p.set(s*.8,-.5,.5);courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0],ARM[1],p,c.j));}
  courierLegs(c,.10);if(c.head){c.helmet.visible=false;c.face.visible=true;c.head.rotation.set(-.25+.03*q,.05*q,0);c.shut.visible=(tm*.23+c.seed*.37)%1>.93;}}
