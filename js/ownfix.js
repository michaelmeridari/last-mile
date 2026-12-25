/* ---------- mending your own bike, on the ramp, at any garage ----------
   Two to four quick jobs by how bad it is, on the bike you really ride: the mirror hangs straight again, the dents come out, the mudguard lines
   up, because bendBike() draws whatever P.dmg says and each job done takes its share off. One thing glows at a time, as on a shift (mechanic.js),
   but there's no shift, no clock and nobody waiting.
     OFX.on      it's up there: {sh, d0 how bad it was, A the jobs, st which one, p how far along it is}. Only the drawing moves: P.pos stays outside
     ownFixRow() the line in garageMenu
     fettle()    a touch more pull for a day afterwards */
const OFX={on:null,g:null,V:null,until:0,T:null,k:null};
try{const v=+localStorage.getItem('lm-fettle');if(v>0&&isFinite(v))OFX.until=v;}catch(_){}
const ofNow=()=>(W.day||0)*24+W.hour,ofGood=()=>OFX.until>ofNow()&&OFX.until<=ofNow()+24.5;
const ofParts=()=>P.dmg<30?0:Math.max(5,Math.round(repairCost()*.12/5)*5);
const ofRamp={x:-5.6,y:.52,z:.05},ofBusy=sh=>MEK.some(K=>K.sh===sh&&wkShift(K))||[...COOP.peers.values()].some(s=>s.raw&&s.raw.OF===1&&Math.hypot(s.x-sh.x,s.z-sh.z)<14);
function ownFixRow(sh){if(P.dmg<5||!sh||sh.type!=='garage'||SHF.on)return[];const c=ofParts(),n=P.dmg<25?'Two':P.dmg<65?'Three':'Four',busy=ofBusy(sh);
  return[{label:'Do it yourself on the ramp',sub:n+' quick jobs, tools lent. It runs a touch better for a day, because you know what you did',price:c?'£'+c+' parts':'Free',off:busy||P.cash<c,why:busy?'The ramp\'s in use just now':'You can\'t cover the parts',act:()=>{closeBoard();ofStart(sh,c);}}];}
/* where the left side of the bike is at a height and a distance along: in the ramp's space, x to the back wheel, z towards you. o: only these meshes */
const _ofR=new THREE.Raycaster(),_ofA=new THREE.Vector3(),_ofB=new THREE.Vector3();
function ofSide(x,y,o){const g=OWNBIKE.pk.g;parked.updateMatrixWorld(true);for(const[dx,dy]of[[0,0],[0,-.04],[.05,0],[-.05,0],[0,.04],[.1,-.03],[-.1,-.03],[0,-.10],[.14,0],[-.14,0]]){_ofA.set(-1.4,y+dy,x+dx).applyMatrix4(parked.matrixWorld);_ofB.set(1,0,0).transformDirection(parked.matrixWorld);_ofR.set(_ofA,_ofB);_ofR.far=1.42;const h=o?_ofR.intersectObjects(o,true):_ofR.intersectObject(g,true),q=h.find(q=>q.object.visible);if(q)return[x+dx,y+dy,1.4-q.distance];}return null;}
const ofBox=m=>{const q=new THREE.Box3().setFromObject(m),c=q.getCenter(new THREE.Vector3());parked.worldToLocal(c);const v=[c.z,c.y,-c.x];return Math.abs(v[0])<1.4&&v[1]>.1&&v[1]<1.9&&Math.abs(v[2])<1?v:null;};   /* null: that bike hasn't one */
function ofJobs(){const s=OWNBIKE.pk.soft,d=P.dmg,L=[],A=[],tank=ofBox(s.tank)||[-.15,.85,0],dents=()=>{L.push('Knock the dents out');[[-.10,.03],[.09,.05],[0,-.02]].forEach(([a,b])=>{const q=ofSide(tank[0]+a,tank[1]+b,[s.tank])||[tank[0]+a,tank[1]+b,.16];A.push({k:L.length-1,x:q[0],y:q[1],z:q[2],t:'hm',g:'click',say:'Click: knock it out'});});},
    mir=()=>{const m=s.mirs.map(ofBox).filter(q=>q).sort((a,b)=>b[2]-a[2])[0]||[-.42,1.08,.34];L.push('Straighten the mirror');A.push({k:L.length-1,x:m[0]+.02,y:m[1]-.07,z:m[2]+.02,t:'s14',g:'hold',s:2.6,dir:-1,say:'Hold to tighten'});},
    guard=()=>{const m=s.mg&&ofBox(s.mg)||[-.72,.55,0],q=(s.mg&&ofSide(m[0]+.04,m[1]-.02,[s.mg])||[m[0],m[1],.08]).slice();for(const dx of[0,.07,.14]){const f=ofSide(q[0]+dx,q[1]-.02);if(f&&f[2]>q[2]&&f[2]<.3)q[2]=f[2];}L.push('Line up the mudguard');A.push({k:L.length-1,x:q[0],y:q[1]-.02,z:q[2]+.01,t:'s14',g:'hold',s:2.6,dir:-1,say:'Hold to tighten'});},
    shine=()=>{const q=ofSide(tank[0]+.02,tank[1]+.02,[s.tank])||[tank[0],tank[1],.17];L.push('Buff the scrapes out');A.push({k:L.length-1,x:q[0],y:q[1],z:q[2],t:'rg',g:'hold',s:3.2,say:'Hold to polish'});},
    oil=()=>{let q=ofSide(.02,.42)||[.02,.42,.14];if(q[2]>.6)q=[tank[0]+.12,tank[1]-.12,.18];   /* there's a sidecar in the way */L.push('A drop of oil');A.push({k:L.length-1,x:q[0],y:q[1],z:q[2],t:'oc',g:'hold',s:3.4,say:'Hold to oil it'});};
  if(d>=65){oil();guard();dents();mir();}else if(d>=25){mir();dents();shine();}else{mir();shine();}return{s:L,A};}
function ofStart(sh,c){if(OFX.on)return;if(c){P.cash-=c;ledger('Parts, fitted by you',-c);note('Bank','£'+c+' · Parts for the bike');}
  blackout(()=>{const o=OFX.on={sh,d0:P.dmg,st:0,p:0,t:9,far:0};if(!OFX.g){OFX.g=new THREE.Group();OFX.V={g:OFX.g};}sh.inner.add(OFX.g);OFX.g.position.set(ofRamp.x,ofRamp.y,ofRamp.z);OFX.g.rotation.y=-Math.PI/2;
    /* whatever was up there's gone home */o.hid=sh.inner.children.filter(q=>q.isGroup&&q.visible&&Math.abs(q.position.x+5.6)<.02&&Math.abs(q.position.y-.52)<.02&&q!==OFX.g);for(const q of o.hid)q.visible=false;
    ofPlace(o);Object.assign(o,ofJobs());sfx('step-wood',.8);ofBench();});}
function ofPlace(o){const[x,z]=toWorld(o.sh,ofRamp.x,ofRamp.z);parked.position.set(x,o.sh.y+ofRamp.y,z);parked.rotation.set(0,o.sh.g.rotation.y,0);parked.updateMatrixWorld(true);}
function ofEnd(done){const o=OFX.on;if(!o)return;OFX.on=null;if(SHF.work&&SHF.work.own)leaveWork();for(const q of o.hid||[])q.visible=true;ofOff();for(const m of OFX.V.rg||[])m.visible=false;if(OFX.card)OFX.card.visible=false;
  if(done){P.dmg=0;OFX.until=ofNow()+24;try{localStorage.setItem('lm-fettle',String(Math.round(OFX.until*100)/100));}catch(_){}sfx('engine-start',.5);const K=MEK.find(K=>K.sh===o.sh);toast(K?K.cook:'The mechanic',pick(['"You\'ve done that before."','"Not bad. I\'ve paid people who were worse."','"It\'s straighter than when it was new."']));note('Garage','All mended, by you. It\'ll run a touch better until this time tomorrow. It\'s back outside where you left it');}}
function ofBench(){const o=OFX.on;if(!o||SHF.work)return;const a=o.A[o.st];if(!a)return;const Q=shiftWork({id:'0',own:true,sh:o.sh,x:ofRamp.x,z:ofRamp.z,yaw:-Math.PI/2,y:ofRamp.y,reach:.80,back:1.0,u:[-1,1],w:[0,1.3],eye:[0,1,-1.2],look:[0,.8,0],fov:46,cu:0,cw:.7,sw:0,kn:0,vt:0,speed:.8,
    leave(){ofOff();},down(){const a=o.A[o.st];Q.held=false;if(!a||o.t<.35||Math.hypot(Q.cu-a.x,Q.cw-a.y)>.11)return;Q.held=true;if(a.g==='click'){Q.kn=1;Q.held=false;wkTick(150,.12,.4,'sine',80);wkTick(900,.05,.2,'triangle',500);ofDone(a);}},up(){},drag(dt){ofDrag(Q,dt);},hands(H){ofHands(Q,H);}});ofView(Q,a,true);}
function ofView(Q,a,now){Q.e0=now?null:Q.eye.slice();Q.l0=Q.look.slice();Q.vt=now?1:0;Q.vw=a;Q.cu=clamp(a.x+(a.x>0?-.11:.11),...Q.u);Q.cw=clamp(a.y-.10,...Q.w);Q.u=[a.x-.34,a.x+.34];Q.w=[a.y-.30,a.y+.28];}
function ofDone(){const o=OFX.on;o.st++;o.p=0;o.t=0;const a=o.A[o.st],b=o.A[o.st-1];o.to=o.d0*(1-o.st/o.A.length);if(!a||a.k!==b.k)AMB.later.push([.12,()=>sfx('indicator-tick',.6)]);if(b.t[0]==='s')wkSnd('wrench-tight',.7);if(!a)o.end=1.5;}
function ofDrag(Q,dt){const o=OFX.on;if(!o){leaveWork();return;}const a=o.A[o.st];if(a&&Q.vw!==a){if(Q.vw.k!==a.k)ofView(Q,a);else Q.vw=a;}
  const v=Q.vc=Q.vc&&(!a||Q.vck===a.k)?Q.vc:a;Q.vck=v.k;Q.vt=Math.min(1,Q.vt+dt*2.6);const s=smooth(0,1,Q.vt),D=o.end!==undefined?1.7:.74,E=[v.x-.10+(Q.cu-v.x)*.06-Q.cu*.10,v.y+.24,-(v.z+D)],L=[v.x-.10+(Q.cu-v.x)*.06-Q.cu*.10,v.y-.02,0];for(let i=0;i<3;i++){Q.eye[i]=Q.e0?lerp(Q.e0[i],E[i],s):lerp(Q.eye[i],E[i],Q.e0===null&&Q.t<.1?1:Math.min(1,dt*5));}Q.look[0]=lerp(Q.l0[0],L[0],s);Q.look[1]=lerp(Q.l0[1],L[1],s);Q.look[2]=(-v.z-.10*Q.cw)/.90;Q.back=Math.max(.95,-Q.eye[2]-.05);
  Q.kn=Math.max(0,Q.kn-dt*4);Q.near=!!a&&Math.hypot(Q.cu-a.x,Q.cw-a.y)<.11;if(!a||!Q.held||a.g!=='hold')return;Q.sw+=dt;const n=Math.floor(Q.sw*1.9);if(n!==Q.swn){Q.swn=n;if(a.t[0]==='s')wkSnd('wrench-turn',.7);if(a.t==='oc')wkSnd('chain-spin',.7);}if(a.t==='rg')wkTone('rub',.05,1800,.8);
  o.p=Math.min(1,o.p+dt/a.s);if(o.p>=1){Q.held=false;ofDone();}}
function ofOff(){for(const k in OFX.ht||{})OFX.ht[k].visible=false;}
function ofHands(Q,H){const o=OFX.on,a=o&&o.A[o.st];ofOff();if(!a){/* all done: you've stepped back, hands by your sides */const v=Q.vw,w=-(v.z+1.42);H.r=[v.x+.20,v.y-.62,w];H.l=[v.x-.40,v.y-.62,w];return;}const G=Q.held&&a.g==='hold',on=Q.near||G;H.l=[a.x-.26,a.y-.16,-(a.z+.12)];H.lt=.2;if(!on&&Q.kn<=0){H.r=[Q.cu+.02,Q.cw-.03,-(a.z+.16)];H.rt=.1;return;}
  const K=OFX,m=meTool(K,a.t);if(m.parent!==OFX.g)OFX.g.add(m);m.visible=true;meHold(m,a.t,{x:a.x,y:a.y,z:a.z,s:14,dir:a.dir||1},Q,G,H,Q.kn);H.r[2]+=Q.kn*.02;}
/* the card, held up at the side like a customer's */
function ofCard(Q){const o=OFX.on;if(!OFX.card){const c=document.createElement('canvas');c.width=300;c.height=390;const t=new THREE.CanvasTexture(c);OFX.cv={c,t,sig:''};OFX.card=new THREE.Mesh(PZ_TG,new THREE.MeshBasicMaterial({map:t,depthTest:false,depthWrite:false,transparent:true,color:0xc4c4c4}));OFX.card.renderOrder=41;OFX.card.frustumCulled=false;OFX.card.rotation.z=.025;camera.add(OFX.card);}
  const q=OFX.card,a=o&&o.A[o.st],k=o?a?a.k:o.s.length:0;q.visible=!!(Q&&o&&Q.t>.3);if(!q.visible)return;const sig=[k,o.d0,o.s.join()].join();if(sig!==OFX.cv.sig){OFX.cv.sig=sig;meCard({nv:o.sh.nv?1:0},OFX.cv.c.getContext('2d'),300,390,{who:bikeName(FLT.on),car:0,f:'own',s:o.s,say:'It was like that when I got here'},{left:1,by:'You, and nobody else',k});OFX.cv.t.needsUpdate=true;}
  const D=.5,hh=D*Math.tan(camera.fov*Math.PI/360),hw=hh*camera.aspect,h=Math.min(hh*1.06,hw*.95),w=h*300/390;q.scale.set(w,h,1);q.position.set(-hw+w*.5+hh*.07,.10*hh,-D);}
/* every frame, once the camera's where it was going to be */
function ofTick(dt){const o=OFX.on,Q=SHF.work&&SHF.work.own?SHF.work:null;if(!o){if(OFX.card&&OFX.card.visible)OFX.card.visible=false;return;}
  if(!P.foot||P.inside!==o.sh||SHF.on||ofBusyShift(o.sh)){ofEnd(false);return;}ofPlace(o);if(o.to!==undefined&&dt>0&&P.dmg>o.to)P.dmg=Math.max(o.to,P.dmg-dt*Math.max(12,o.d0*.6));if(dt>0)o.t+=dt;
  for(const m of OFX.V.rg||[])m.visible=false;const a=o.A[o.st];if(a&&o.t>.35){const m=meRing(OFX.V,0),U=m.material.uniforms;if(Q||!paused){m.visible=true;m.position.set(a.x,a.y,a.z+.07);m.scale.setScalar(Q?.15:.34);U.p.value=Q?o.p:0;U.b.value.set(0,0);U.h.value=o.p>0&&Q?1:0;m.quaternion.copy(OFX.g.getWorldQuaternion(_mqa).invert()).multiply(camera.getWorldQuaternion(_mqb));}}
  ofCard(Q);if(o.end!==undefined&&(o.end-=dt)<0)ofEnd(true);}
const ofBusyShift=sh=>MEK.some(K=>K.sh===sh&&wkShift(K));
const ofNear=()=>{const o=OFX.on;if(!o||SHF.work||P.inside!==o.sh)return false;const[x,z]=toLocal(o.sh,FT.x,FT.z);return Math.abs(x-ofRamp.x)<1.9&&Math.abs(z-ofRamp.z)<2;};
{const p0=shiftPrompt,u0=shiftUse,e0=shiftEye,m0=myState,d0=dmgPower;
 shiftPrompt=function(pr,live){const o=OFX.on,Q=SHF.work&&SHF.work.own?SHF.work:null;if(o&&live){const a=o.A[o.st];if(Q)return!a?'All done':Q.held?'':a.say+(Q.near?'':'  ·  E: Step back');if(ofNear())return'E: Carry on with your bike';}return p0(pr,live);};
 shiftUse=function(){if(SHF.work&&SHF.work.own){if(SHF.work.t>.25)leaveWork();return true;}if(ofNear()){ofBench();return true;}return u0();};
 shiftEye=function(dt){e0(dt);ofTick(dt);meMates();};
 /* your mate sees it up there too. OF: the ramp's taken */
 myState=function(){const s=m0(),o=OFX.on;s.OF=o?1:null;if(o){const[x,z]=toWorld(o.sh,ofRamp.x,ofRamp.z),r=v=>Math.round(v*100)/100;s.p[0]=r(x);s.p[1]=r(o.sh.y+ofRamp.y);s.p[2]=r(z);s.p[3]=Math.round(o.sh.g.rotation.y%6.28319*1000)/1000;}return s;};}
/* ---- what your mate's holding, at a ramp: the same tool as they've got, with their hand closed round it ---- */
const _mmH={},_mmQ={},_mmD=new THREE.Vector3(),_mmY=new THREE.Vector3(),_mmZ=new THREE.Vector3(),_mmX=new THREE.Vector3(),_mmC=new THREE.Vector3(),_mmM=new THREE.Matrix4();
function meMates(){for(const m of COOP.mates.values()){const s=m.s.shf,c=m.walk,K=s&&s.job&&s.job.K,o=K&&K.veh&&s.hands&&m.s.foot&&c.grab?meOb(K,Math.floor((s.hands.id.charCodeAt(0)-48)/12)):null,T=o&&meTk(K,o),a=T&&T.acts[o.st],t=a&&a.t;
    if(!t){if(c.mtool){for(const k in c.mtool.t)c.mtool.t[k].visible=false;if(c.mtool.f.visible){c.mtool.f.visible=false;c.mitt[1].visible=true;}}continue;}
    const w=c.mtool||(c.mtool={t:{},f:new THREE.Mesh(new THREE.BufferGeometry(),handMat())});if(!w.f.parent){w.f.frustumCulled=false;c.g.add(w.f);}for(const k in w.t)w.t[k].visible=false;let q=w.t[t];if(!q){const g=meTool({ht:{}},t);q=w.t[t]=g;c.g.add(q);}
    const B=a.b_&&ME_BOLT[a.b_],G=s.hands.held;_mmQ.sw=FX.time.value;meHold(q,t,{x:0,y:0,z:.1,s:B&&B.s,dir:a.dir},_mmQ,G,_mmH,0);const h=_mmH.rg;_mmH.rg=null;if(!h){q.visible=false;w.f.visible=false;c.mitt[1].visible=true;continue;}
    _mmD.subVectors(c.sho[1],c.wr[1]).normalize();_mmD.y-=.15;_mmD.normalize();const pin=h.k==='pinch';let phi=0;if(pin){_mmZ.copy(_mmD);_mmX.set(0,1,0).cross(_mmZ).normalize();_mmY.crossVectors(_mmZ,_mmX);}else{_mmY.set(h.ax[0],h.ax[1],-h.ax[2]).normalize();const d=_mmD.dot(_mmY);phi=Math.round(clamp(Math.asin(clamp(-d,-1,1)),-.35,h.hi===undefined?.55:h.hi)*5)/5;_mmZ.copy(_mmD).addScaledVector(_mmY,-d).normalize();_mmX.crossVectors(_mmY,_mmZ);}
    _mmC.copy(c.wr[1]).addScaledVector(_mmD,-.10);w.f.geometry=gripGeo(pin?'pinch':'fist',h.r||.014,phi,c.kit.look[3]);w.f.quaternion.setFromRotationMatrix(_mmM.makeBasis(_mmX,_mmY,_mmZ));w.f.position.copy(_mmC);w.f.visible=true;c.mitt[1].visible=false;
    q.visible=true;q.position.set(q.position.x-h.p[0]+_mmC.x,q.position.y-h.p[1]+_mmC.y,q.position.z+h.p[2]+_mmC.z);}}
