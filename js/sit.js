/* ================= sitting down =================
   Any chair, sofa or bench will do: E to sit, E or walking off to get up again. Rooms list their own seats as they're
   built (GB.seat in geo.js); the street benches, café terraces and the grandstand are added here. While you're sat,
   CINE.sit holds the seat, the same as in the cinema, so your body and what your mate sees come from there. */
/* being carried by a ride at Festamar (js/dmpark.js), which fills in the functions once Dalmalio has come: on, tick, prompt, use, b, out, heard */
const DMR={on:null};
/* the same for a kayak, a rope swing or a swim in Tortanya (js/ttkayak.js): while on is set, your feet are left alone */
const TKV={on:null};
const SITS={list:[],low:[],t:0,near:null};
const satOn=(x,z)=>!!CINE.sit&&Math.hypot(CINE.sit.x-x,CINE.sit.z-z)<.45||mateSeat(x,z);
const _sv=new THREE.Vector3(),_sw=new THREE.Vector3();
function seatsIn(g,out){g.traverse(o=>{const L=o.geometry&&o.geometry.seats;if(!L)return;
  let W=o.userData.seatsAt;if(!W){o.updateWorldMatrix(true,false);W=o.userData.seatsAt=L.map(([x,y,z,a,open,h])=>{_sv.set(x,y,z).applyMatrix4(o.matrixWorld);_sw.set(-Math.sin(a),0,-Math.cos(a)).transformDirection(o.matrixWorld);return{open,low:h&&h<.42&&open!=='lounge'?.475-h:0,x:_sv.x+_sw.x*.05,y:_sv.y-.475,z:_sv.z+_sw.z*.05,yaw:Math.atan2(-_sw.x,-_sw.z)};});}
  out.push(...W);});}
function findSeats(){const out=[],x=FT.x,z=FT.z,by=(a,b,r)=>Math.abs(a-x)<r&&Math.abs(b-z)<r;
  if(P.inside&&P.inside.g&&P.inside.type!=='mall')seatsIn(P.inside.g,out);
  if(P.inside)for(const m of MALLS)if(by(m.x,m.z,70))seatsIn(m.g,out);
  for(const B of HBLD)if(by(B.x,B.z,40))seatsIn(B.g,out);
  if(!P.inside){for(const q of SEATS)if(by(q.x,q.z,6))out.push(q);
    const tx=Math.floor(x/500),tz=Math.floor(z/500);for(let a=tx-1;a<=tx+1;a++)for(let b=tz-1;b<=tz+1;b++)for(const q of BENCHES.get(a+','+b)||[])if(by(q.x,q.z,6))for(const o of[-.45,.45])out.push({x:q.x+Math.cos(q.rot)*o,y:q.y+.01,z:q.z-Math.sin(q.rot)*o,yaw:q.rot+Math.PI});
    if(by(TRK.x,TRK.z-105,45))for(const[u,y,v]of STANDSEATS)if(by(TRK.x+u,TRK.z+v,4))out.push({x:TRK.x+u,y:TRK.base+y,z:TRK.z+v,yaw:Math.PI});}
  SITS.list=out.filter(q=>by(q.x,q.z,6));SITS.low=out.filter(q=>q.low);}
/* how much nearer the floor than a chair's the seat under these hips is (a cushion on the floor, a hearth): the feet have to go somewhere. Yours or a mate's, found by where they are */
const lowSeat=c=>{const p=c.g.position;for(const q of SITS.low)if(Math.abs(q.x-p.x)<.3&&Math.abs(q.z-p.z)<.3&&Math.abs(q.y-p.y)<.3)return q.low;return 0;};
/* the one you'd mean: close, not from behind it (there may be a wall there), and nearest to where you're looking */
function seatNear(){let best=null,bs=1.15;const y=FT.y||0,fx=-Math.sin(FT.yaw),fz=-Math.cos(FT.yaw);
  for(const q of SITS.list){const dx=q.x-FT.x,dz=q.z-FT.z,d=Math.hypot(dx,dz)-(q.far?q.far-1.35:0);if(d>1.35||Math.abs(q.y-y)>.6||dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw)<-.4&&!(q.open&&d<.95))continue;
    const s=d-.35*(dx*fx+dz*fz)/(d||1);if(s>=bs||satOn(q.x,q.z)||!P.inside&&sitters.some(o=>o.on&&Math.hypot(o.x-q.x,o.z-q.z)<.45))continue;bs=s;best=q;}
  return best;}
/* a shop's own prompt covers half the room: a chair you're looking at comes first */
const SITSOFT=/^E: (Order at|Browse games|Speak to|Talk to the mechanic|Try on|Ask at)/;
function sitPrompt(pr,live){SITS.near=null;const s=CINE.sit;if(s&&s.chair)return live&&s.t<5?s.lie==='bath'?'E: Get out':'E: Stand up':'';
  if(!live||s||!P.foot||FT.hop>0||CLUB.dance||/E: |Hold /.test(pr)&&!(P.inside&&SITSOFT.test(pr))||P.job&&P.job.at==='hand')return pr;
  const q=SITS.near=seatNear();return q?(/^E: /.test(pr)?'':pr.startsWith('B:')?pr.split('  ·  ')[0]+'  ·  ':'')+(q.lie==='bath'?'E: Get in':'E: Sit down'):pr;}
function sitUse(){if(CINE.sit&&CINE.sit.chair){sitUp();return true;}const q=SITS.near;if(!q||!P.foot||CINE.sit||satOn(q.x,q.z))return false;
  CINE.sit={x:q.x,y:q.y,z:q.z,yaw:q.yaw,t:0,chair:true,lie:q.lie||(q.open==='lounge'?'lounge':0),w:q.w,from:[FT.x,FT.z]};SITS.near=null;FT.x=q.x;FT.z=q.z;FT.yaw=q.yaw;FT.pitch=0;q.lie==='bath'?sfx('bath-splash',.7):sfx('step-wood',.35);return true;}
function sitUp(){const s=CINE.sit;CINE.sit=null;[FT.x,FT.z]=s.from;}
function updateSit(dt,live){SITS.t-=dt;if(P.foot&&SITS.t<=0){SITS.t=.5;findSeats();}
  /* your own body is put in its seat by updateCinema, which waits for the cinema at Aldmoor to be built. Wake up a long way from there and it never is: until then, do it here */
  if(MYSELF&&!(CINE.sh&&CINE.sh.room.done)){const w=MYSELF.walk,q=CINE.sit;w.sit=!!q;w.lie=q&&q.lie||0;if(q){w.g.position.set(q.x,q.y+.01,q.z);w.g.rotation.y=q.yaw;courierSit(w);}}
  /* looking right round, you'd be looking down your own collar: as on the rides */if(MYSELF){const w=MYSELF.walk,q=CINE.sit,o=!!q&&!q.lie&&Math.cos(FT.yaw-q.yaw)<-.13;if(o||SITS.hid){w.torso.visible=!o;SITS.hid=o;}}
  const s=CINE.sit;if(!s||!s.chair)return;s.t+=dt;
  if(!P.foot||Math.hypot(FT.x-s.x,FT.z-s.z)>.3){CINE.sit=null;return;}   /* taken somewhere else, or on the bike */
  if(live&&s.t>.3&&!s.swing&&!LT.on&&!(phoneOpen&&snek.on)&&['w','a','s','d',' ','arrowup','arrowdown','arrowleft','arrowright'].some(k=>keys[k])){sitUp();return;}
  if(s.lie){const L=LIES[s.lie],b=L.back;rig.position.set(s.x+Math.sin(s.yaw)*b,s.y+L.eye,s.z+Math.cos(s.yaw)*b);}else rig.position.set(s.x-Math.sin(s.yaw)*.10,s.y+1.17,s.z-Math.cos(s.yaw)*.10);}
/* lying back: hips, how far you lean, where your heels go (height, how far in front) and your hands, and where your eyes end up */
const LIES={lounge:{hip:.47,lean:-.62,heel:[.47,-.80],hand:[.50,-.10],eye:.97,back:.30},bath:{hip:.32,lean:-.40,heel:[.24,-.80],hand:[.60,-.16,.24],eye:.88,back:.18}};
function courierLie(c,L){c.onFoot=true;c.tm=undefined;const tm=FX.time.value,q=Math.sin(tm*.31+c.seed);courierTrunk(c,0,L.hip,.10,L.lean,.02*q,0);
  for(const i of[0,1]){const s=i?1:-1;c.boot[i].rotation.set(.9,-s*.16,0,'YXZ');c.an[i].set(s*.10,L.heel[0],L.heel[1]);c.wr[i].set(s*(L.hand[2]||.16),L.hand[0],L.hand[1]);c.mitt[i].visible=true;const p=c.pole||(c.pole=_V(0,0,0));p.set(s*.8,-.5,.5);courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0],ARM[1],p,c.j));}
  courierLegs(c,.10);if(c.head){c.helmet.visible=false;c.face.visible=true;c.head.rotation.set(-.25+.03*q,.05*q,0);c.shut.visible=(tm*.23+c.seed*.37)%1>.93;}}
/* ---- you, in the bath: no jacket, no boots. Two knees and ten toes out of the foam, and somebody to talk to ---- */
let BATHME=null;
/* what you'd have on in the water: whatever you swim in that's yours, or else what's on the hook by the door */
function bathLook(L){L=L||LOOK;const k=L.join();if(bathLook.k===k&&bathLook.g===(bathLook.n=OWN.jacket.size+OWN.trousers.size))return bathLook.v;const l=L.slice(),J=STOCK.jacket,T=STOCK.trousers,had=J[l[1]].skin;if(!had){const s=J.findIndex((q,i)=>q.swim&&q.p&&OWN.jacket.has(i)),b=J.findIndex(q=>q.n==='Bare chest');l[1]=l[0]===1&&s>=0?s:b;}if(!J[l[1]].dress&&!T[l[2]].swim){let t=T.findIndex((q,i)=>q.swim&&q.p&&OWN.trousers.has(i));if(t<0)t=T.findIndex(q=>q.swim);l[2]=t;}
  const g=STOCK.gloves.findIndex(q=>q.bare);if(g>=0)l[3]=g;l[8]=0;l[10]=0;bathLook.k=k;bathLook.g=OWN.jacket.size+OWN.trousers.size;return bathLook.v=l;}
function bathMe(){const w=bathLook(),wk=[w[0],w[1],w[2],w[12]].join();if(BATHME&&BATHME.wk===wk)return BATHME;if(BATHME){scene.remove(BATHME);BATHME.traverse(o=>o.geometry&&o.geometry.dispose());}skinTo(w[12]);const g=BATHME=new THREE.Group(),p=new GB(),K=C_SKIN,K2=K.clone().multiplyScalar(.93),E=(x,y,z,a,b,c,col,rx,rz)=>p.geo(new THREE.SphereGeometry(1,18,13),C=>C.copy(col),new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx||0,0,rz||0)).multiply(new THREE.Matrix4().makeScale(a,b,c)).setPosition(x,y,z));
  g.wk=wk;/* the rest of you, down to the water and under it, in what you swim in */{const J=STOCK.jacket[w[1]],Q=J.dress?J.legs:STOCK.trousers[w[2]],su=J.dress?J.b:K,hi=Q.b,fem=w[0]===1,top=J.dress?J.b:fem?stC(.105,.105,.130):K;
    E(0,-.16,.03,.150,.17,.105,su);E(0,-.27,-.03,.172,.095,.135,hi);E(0,.02,.075,.158,.15,.098,top);if(fem)for(const s of[-1,1])E(s*.066,.035,.005,.066,.062,.058,top);for(const s of[-1,1]){E(s*.165,.085,.085,.062,.066,.060,K);p.tube([s*.185,.075,.085],[s*.225,-.16,.02],.047,.040,14,K);p.tube([s*.225,-.16,.02],[s*.165,-.27,-.20],.040,.030,14,K);p.tube([s*.085,-.22,-.02],[s*.0935,-.125,J.dress?-.10:-.185],.086,J.dress?.080:.079,16,hi);}}
  for(const s of[-1,1]){/* thigh and shin sloping away under the water, the knee between them */
    p.tube([s*.085,-.22,-.02],[s*.105,.010,-.40],.075,.056,16,K);p.tube([s*.105,.012,-.42],[s*.095,-.20,-.66],.052,.044,16,K);E(s*.105,.018,-.405,.060,.056,.062,K);E(s*.105,.036,-.425,.034,.030,.034,K2);
    /* toes, big one inside, tipped back against the end */
    for(let i=0;i<5;i++){const r=i?.0125-.0011*i:.0175,x=s*(.045+(i?.012+i*.0215:0)),y=.030-.0065*i*i*.35;p.tube([x,-.06,-.80],[x,y,-.815],r*1.0,r*.98,10,K,true);E(x,y,-.813,r,r*1.05,r*.95,K);E(x,y+r*.35,-.813+r*.80,r*.55,r*.55,r*.25,new THREE.Color(.93,.78,.72));}
    p.tube([s*.075,-.14,-.80],[s*.075,-.035,-.808],.045,.047,14,K2,true);}
  const m=new THREE.Mesh(p.build(),handMat());m.frustumCulled=false;g.add(m);
  const d=new GB(),Y=new THREE.Color(.98,.78,.12),O=new THREE.Color(.95,.42,.08),D=(x,y,z,a,b,c,col)=>d.geo(new THREE.SphereGeometry(1,16,12),C=>C.copy(col),new THREE.Matrix4().makeScale(a,b,c).setPosition(x,y,z));
  D(0,.018,0,.036,.028,.046,Y);D(0,.034,.040,.012,.016,.020,Y);D(0,.062,-.022,.024,.023,.024,Y);D(0,.058,-.048,.012,.0045,.012,O);for(const s of[-1,1]){D(s*.0165,.068,-.036,.0042,.0055,.0042,new THREE.Color(.03,.03,.04));D(s*.034,.024,.004,.008,.016,.026,Y.clone().multiplyScalar(.94));}
  g.duck=new THREE.Mesh(d.build(),handMat());g.duck.frustumCulled=false;g.add(g.duck);g.visible=false;scene.add(g);return g;}
{const f=updateMyself;updateMyself=dt=>{f(dt);const s=CINE.sit;if(!s||s.lie!=='bath'||!MYSELF||!P.foot){if(BATHME)BATHME.visible=false;return;}
  if(!s.w){s.w=WASH.filter(w=>w.k==='bath'&&w.B===HM.cur&&w.lv===HM.lv).sort((a,b)=>{const q=w=>{const[x,z]=toWorld(w.B,...w.seat);return Math.hypot(x-s.x,z-s.z);};return q(a)-q(b);})[0];if(!s.w)return;}
  MYSELF.walk.g.visible=false;const g=bathMe(),t=FX.time.value,y=s.w.B.y+s.w.B.levels[s.w.lv].y+s.w.water.position.y;g.visible=true;g.position.set(s.x,y,s.z);g.rotation.y=s.yaw;
  g.duck.position.set(.02+.07*Math.sin(t*.13),.002+.005*Math.sin(t*1.9),-.60+.05*Math.sin(t*.17+1));g.duck.rotation.set(.05*Math.sin(t*1.9+1),2.6+.9*Math.sin(t*.11),.06*Math.sin(t*1.6));};}
