/* ---------- making friends ----------
   Everything already living in the game that would let you: the flocks, the cows with bells, Bruno, the dog in the bike shop,
   the canary, the seals, people's dogs. The shy ones come round if you go up slowly and give them time. Two visitors from the
   sea come to you, if you stand quietly at the edge of it.
   pets.js has the list and the prompt. This has your hand, how each of them takes it, and who's in the book. */
const PACT={o:null,h:null,t:0,k:0,u:0,lift:0,s:1,n:0,len:0,v:0,x:0,z:0,hold:false};      /* what you're stroking, if anything */
const PT={p:new THREE.Vector3(),n:new THREE.Vector3(),f:null,tip:false},_pA=new THREE.Vector3(),_pB=new THREE.Vector3(),_pC=new THREE.Vector3(),_pD=new THREE.Vector3(),_pM=new THREE.Matrix4(),_pN=new THREE.Matrix4(),_pZ=new THREE.Matrix4();
const angTo=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
let FRIENDS={};try{FRIENDS=JSON.parse(localStorage.getItem('lm-pets')||'{}')||{};}catch(_){}
const petBookName=o=>o.book===undefined?o.name:o.book;
/* the page after the sightings: who you know, and who you don't yet */
function petBook(){const seen=new Set(),L=[];for(const o of PETS){const n=petBookName(o);if(!n||seen.has(n))continue;seen.add(n);L.push([n,FRIENDS[n]||0,o]);}const k=L.filter(l=>l[1]).length;if(!L.length)return'';const E_=s=>String(s).replace(/[<>&]/g,'');
  return`<div class="h" style="margin-top:12px">MADE FRIENDS WITH ${k} OF ${L.length}</div>`+L.sort((a,b)=>(b[1]>0)-(a[1]>0)).map(([n,c])=>`<div class="row"><span>${c?'&#10003; '+E_(n):'<span class="dim">'+E_(n)+'</span>'}</span><b>${c?c===1?'Once':c===2?'Twice':c+' times':''}</b></div>`).join('');}
function petFriend(o){const n=petBookName(o);if(!n)return;const first=!FRIENDS[n];FRIENDS[n]=(FRIENDS[n]||0)+1;try{localStorage.setItem('lm-pets',JSON.stringify(FRIENDS));}catch(_){}
  if(first){const all=new Set(PETS.map(petBookName).filter(Boolean));note('Wildlife book',(o.shy?'A friend at last: ':'A new friend: ')+n+'. '+[...all].filter(k=>FRIENDS[k]).length+' of '+all.size+' so far');}
  if(!told('pets'))tell('dispatch',['Somebody\'s just rung to say you were seen making a fuss of an animal on company time.','Carry on. Hold {e} and you can go on as long as they\'ll have you. The shy ones only want you to go up slowly, stop, and let them have a look at you.']);}
/* every line once before any comes back, and after that only now and then */
function petLine(o){if(!o.lines)return;let b=o.bag;if(!b){b=o.bag=o.lines.map((_,i)=>i);for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}o.dealt=0;}
  if(!b.length){if(Math.random()<.65)return;o.bag=null;return petLine(o);}const l=o.lines[b.pop()];toast(o.who||o.name[0].toUpperCase()+o.name.slice(1),l);}

/* ================= your hand ================= */
/* bend somebody down to T and put their right hand on it. k: how far into it they are; o.stoop 0 to 1. For your own body and for your mate's */
const _pX=new THREE.Vector3(),_pY1=new THREE.Vector3(),_pZ1=new THREE.Vector3();
function petPose(c,T,k,st,T2,o){const g=c.g;g.updateMatrixWorld();_pM.copy(g.matrixWorld).invert();const tm=FX.time.value,b=o||{};
  const hy=lerp(1.02,lerp(1.0,.52,st),k),hz=lerp(0,lerp(.03,.20,st),k)+(b.back||0),ln=lerp(.02,b.lean===undefined?lerp(.17,.66,st):b.lean,k),tw=lerp(0,T2?0:.16,k);courierTrunk(c,0,hy,hz,ln,tw,0,.05*k,0);
  petArm(c,1,T,k,hy);const P1=c.pole;
  /* the other hand helps, or it's on your knee, or by your side */
  if(T2)petArm(c,0,T2,k,hy);else{const l=c.wr[0];l.set(lerp(-.25,-.17,st*k),lerp(hy-.34,hy+.02,st*k),lerp(-.05,-.36,st*k));P1.set(-.9,-.3,.35);courierArm(c,0,bend(c.sho[0],l,ARM[0],ARM[1],P1,c.j));c.mitt[0].visible=true;}
  if(!b.legs){c.an[0].set(-.12,.10,lerp(-.02,-.17,k*(.4+.6*st)));c.an[1].set(.13,.10+.05*st*k,lerp(0,.20,k*(.4+.6*st)));c.boot[0].rotation.set(0,.10,0);c.boot[1].rotation.set(-.50*st*k,-.16,0);c.skA=-1;courierLegs(c,.25+.2*st);}
  if(c.head){c.head.rotation.set(-.30*k-.12*st*k+.03*Math.sin(tm*1.7),-.18*k,0);}return hy;}
/* one hand (0 left, 1 right) to T, from where it hangs. Wants _pM: the way into the body's own space */
function petArm(c,i,T,k,hy){const s=i?1:-1,p=_pA.copy(T.p).applyMatrix4(_pM),n=_pB.copy(T.n).transformDirection(_pM),S=c.sho[i],F=_pC;if(T.f)F.copy(T.f).transformDirection(_pM);else F.subVectors(p,S);F.addScaledVector(n,-F.dot(n)).normalize();
  /* the palm lies on it, so the wrist is a hand's length back and a little up */
  if(T.ax){/* a fist round something: ax is the way it runs, and the arm comes in square to it */const A=_pY1.copy(T.ax).transformDirection(_pM),D=_pX.subVectors(S,p);D.y-=.25;D.addScaledVector(A,-D.dot(A)).normalize();const w=c.wr[i];w.copy(p).addScaledVector(D,.105);let f=c.fist;if(!f||f.gl!==c.kit.look[3]){if(f)c.g.remove(f);f=c.fist=new THREE.Mesh(skFist(c.kit.look[3]),courierMat);f.gl=c.kit.look[3];f.frustumCulled=false;c.g.add(f);}
    _pZ1.crossVectors(A,D);_pN.makeBasis(_pZ1,A,D);f.quaternion.setFromRotationMatrix(_pN);f.position.copy(p);f.scale.set(s,1,1);f.visible=true;const P1=c.pole||(c.pole=_V(0,0,0)),x=T.r||1.2;P1.set(s*.85,-.35,.45);courierArm(c,i,bend(S,w,ARM[0]*x,ARM[1]*x,P1,c.j));f.position.copy(w).addScaledVector(D,-.105);c.mitt[i].visible=false;return;}
  const w=c.wr[i],rest=_pD.set(s*.25,hy-.28,-.06);w.copy(p).addScaledVector(F,T.tip?-.172:-.095).addScaledVector(n,T.tip?0:.030);w.lerpVectors(rest,w,k);
  const P1=c.pole||(c.pole=_V(0,0,0)),x=T.r||(c.fp?1.22:1.08);P1.set(s*.85,-.55,.30);courierArm(c,i,bend(S,w,ARM[0]*x,ARM[1]*x,P1,c.j));
  /* the hand itself: fingers along F, palm against it */
  const m=c.mitt[i];m.visible=true;_pY1.copy(F).multiplyScalar(-1);_pX.copy(n).multiplyScalar(s);_pZ1.crossVectors(_pX,_pY1);_pN.makeBasis(_pX,_pY1,_pZ1);_ptQ.setFromRotationMatrix(_pN);m.quaternion.slerp(_ptQ,smooth(.25,.9,k));m.position.copy(w);}
const _ptQ=new THREE.Quaternion();
/* where a stroke has got to: down along the animal, off, and back round for another */
function petStroke(A){const q=(A.t-.45)/1.25,f=q<0?0:q%1,s=f<.70?f/.70:1-(f-.70)/.30;A.u=q<0?0:s*s*(3-2*s);A.lift=q<0?0:f>.70?Math.sin((f-.70)/.30*Math.PI):0;}
/* anybody's animal, if it hasn't said where it likes it: across whatever at() points to */
function petTouchAny(o,T,u,A){const a=o.at&&o.at();if(!a)return false;const dx=a[0]-A.x,dz=a[2]-A.z,l=Math.hypot(dx,dz)||1;T.p.set(a[0]-dz/l*(.20-.40*u)-dx/l*.06,a[1],a[2]+dx/l*(.20-.40*u)-dz/l*.06);T.n.set(-dx/l*.25,.97,-dz/l*.25);T.f=null;T.tip=false;return true;}
function petAt(A,T){const o=A.o;T.f=null;T.tip=false;const ok=o.touch?o.touch(A.h,T,A.u,A.s,A):petTouchAny(o,T,A.u,A);if(ok===false)return false;if(A.lift)T.p.addScaledVector(T.n,.07*A.lift);return true;}
function petBegin(o){const A=PACT;Object.assign(A,{o,t:0,k:0,u:0,lift:0,len:o.len||4.3,n:0,v:(o.n||0)%2,x:FT.x,z:FT.z,fx:FT.x,fz:FT.z,out:false,st:undefined});A.h=o.pick?o.pick(FT.x,FT.z):null;PET.t=A.len+.4;
  const a=o.at&&o.at();A.s=1;if(o.side)A.s=o.side(A.h,FT.x,FT.z);petFriend(o);if(o.lines)setTimeout(()=>petLine(o),700);}
function petStop(){const A=PACT,o=A.o;if(!o)return;if(o.done)o.done(A.h);A.o=null;A.h=null;A.k=0;PET.t=Math.min(PET.t,.35);}
const _WALK=['w','a','s','d',' ','arrowup','arrowdown','arrowleft','arrowright'];
function petAct(dt,live){const A=PACT,o=A.o;if(!o)return;SITS.list=[];SITS.t=.3;   /* no offers of a chair meanwhile */
  if(!P.foot||CINE.sit||SK.held||!live&&paused||Math.hypot(FT.x-A.fx,FT.z-A.fz)>1.2){petStop();return;}
  if(live){A.t+=dt;if(keys['e']&&A.t>1&&!phoneOpen)A.len=Math.max(A.len,A.t+1.1);if(A.t>.5&&!phoneOpen&&_WALK.some(k=>keys[k]))A.len=Math.min(A.len,A.t+.25);PET.t=Math.max(PET.t,.2);}
  A.k=smooth(0,.5,A.t)*(1-smooth(A.len-.45,A.len,A.t));if(A.t>=A.len){petStop();return;}
  petStroke(A);if(o.react)o.react(A.h,A,dt);if(!petAt(A,PT)){petStop();return;}
  /* it's wandered off: take your hand back */if(A.t>1.2&&Math.hypot(PT.p.x-FT.x,PT.p.z-FT.z)>1.4)A.len=Math.min(A.len,A.t+.4);
  /* get to where you can reach, and look at what you're doing; after that your head's your own */
  const fy=FT.y||0,h=PT.p.y-fy,st=Math.max(o.stoop||0,clamp((1.04-h)/.78,0,1));A.st=A.st===undefined?st:lerp(A.st,st,Math.min(1,dt*3));
  const fx0=PT.p.x-A.x,fz0=PT.p.z-A.z,l=Math.hypot(fx0,fz0)||1,gap=(o.gap||.52)+.10*A.st;
  if(A.t<(o.settle||.9)&&dt>0){const q=1-Math.exp(-dt*6),tx=PT.p.x-fx0/l*gap,tz=PT.p.z-fz0/l*gap,c=P.inside||AB.foot>=0?{x:FT.x+(tx-FT.x)*q,z:FT.z+(tz-FT.z)*q}:collideWorld(FT.x+(tx-FT.x)*q,FT.z+(tz-FT.z)*q,.28,FT.y);if(Math.hypot(c.x-A.fx,c.z-A.fz)<1){FT.x=A.fx=c.x;FT.z=A.fz=c.z;}
    const L=o.look?o.look(A.h,A,_pD):_pD.copy(PT.p),ex=L.x-FT.x,ez=L.z-FT.z;FT.yaw+=angTo(FT.yaw,Math.atan2(-ex,-ez))*Math.min(1,dt*5);const ey=1.62-A.st*.42;FT.pitch=lerp(FT.pitch,clamp(Math.atan2(L.y-fy-ey,Math.hypot(ex,ez)+.05)+.08,-1.05,.3),Math.min(1,dt*5));}
  A.fx=FT.x;A.fz=FT.z;
  if(MYSELF){const c=MYSELF.walk;c.g.position.set(FT.x+Math.sin(FT.yaw)*.165,fy+.01,FT.z+Math.cos(FT.yaw)*.165);c.g.rotation.y=FT.yaw;petPose(c,PT,A.k,A.st);
    /* your eyes go where your head goes */
    _pA.set(0,.632,-.02).applyMatrix4(c.torso.matrix);_pA.z-=.150;const y=c.g.position.y+Math.max(.7,_pA.y)-.012;rig.position.set(c.g.position.x+Math.cos(FT.yaw)*_pA.x+Math.sin(FT.yaw)*(_pA.z),y,c.g.position.z-Math.sin(FT.yaw)*_pA.x+Math.cos(FT.yaw)*(_pA.z));rig.rotation.y=FT.yaw;head.rotation.set(FT.pitch,0,0);}}
/* what your mate gets told: which animal, roughly where, and which side of a stroke you're on */
function petState(){const A=PACT;if(!A.o||A.k<=0)return null;const i=PETS.indexOf(A.o),r=(v,k)=>Math.round(v*k)/k;return['p',petBookName(A.o)||A.o.name,r(PT.p.x,100),r(PT.p.y,100),r(PT.p.z,100),A.s];}
function petMates(dt){for(const m of COOP.mates.values()){const q=m.s.raw&&m.s.raw.SH,on=m.s.foot&&Array.isArray(q)&&q[0]==='p'&&Math.hypot(m.fx-bodyX(),m.fz-bodyZ())<70;let A=m.pet;
    if(!on){if(A){if(A.o&&A.o.done&&A.h)A.o.done(A.h);m.pet=null;}continue;}
    const x=num(q[2],m.fx-4,m.fx+4,m.fx),y=num(q[3],m.fy-2,m.fy+4,m.fy+.9),z=num(q[4],m.fz-4,m.fz+4,m.fz);
    if(!A||A.id!==q[1]){const o=PETS.find(o=>(petBookName(o)||o.name)===q[1]);A=m.pet={id:q[1],o,h:o&&o.pick?o.pick(x,z,true):null,t:0,k:0,u:0,lift:0,s:q[5]===-1?-1:1,v:0,x:m.fx,z:m.fz,len:1e9,mate:true};A.T={p:new THREE.Vector3(x,y,z),n:new THREE.Vector3(0,1,0),f:null};}
    A.t+=dt;A.k=smooth(0,.5,A.t);A.x=m.fx;A.z=m.fz;petStroke(A);if(A.o&&A.o.react&&(A.h||!A.o.pick))A.o.react(A.h,A,dt);
    const T=A.T;let ok=false;if(A.o&&A.o.touch&&A.h&&A.o.touch(A.h,T,A.u,A.s,A)!==false&&Math.hypot(T.p.x-x,T.p.z-z)<1.2)ok=true;if(!ok){const dx=x-m.fx,dz=z-m.fz,l=Math.hypot(dx,dz)||1;T.p.set(x-dz/l*(.12-.24*A.u),y,z+dx/l*(.12-.24*A.u));T.n.set(-dx/l*.2,.98,-dz/l*.2);T.f=null;T.tip=false;}
    T.p.addScaledVector(T.n,.07*A.lift);petPose(m.walk,T,A.k,clamp((1.04-(T.p.y-m.fy))/.78,0,1));}}

/* ================= the one in the flock you're standing next to =================
   A herd is one mesh. When you're within a few steps of one of them it's folded away and a jointed one stands in for it, in
   the same place and the same pose, so the rest of the flock never costs any more. If your mate's stroking another, there's a second. */
const USTAND=[null,null],RIGS={sheep:[],cow:[]},_uo=new THREE.Object3D();
const rigFor=k=>{const l=RIGS[k]||(RIGS[k]=[]);let r=l.find(r=>!r.used);if(!r){r=k==='cow'?flCow():flWoolly(k);l.push(r);scene.add(r.g);}r.used=true;r.g.visible=true;return r;};
/* put one of a flock in its place, or fold it away. l.im is them with their wool on; l.im2, if there is one, without (l.shorn: which) */
const _herdPut=(im,a,i,on)=>{if(!im||i>=im.count)return;if(on){_uo.position.set(a[0],a[1],a[2]);_uo.rotation.set(0,a[3],0);_uo.scale.setScalar(a[4]);}else{_uo.position.set(a[0],a[1]-3,a[2]);_uo.scale.setScalar(1e-4);}_uo.updateMatrix();im.setMatrixAt(i,_uo.matrix);im.instanceMatrix.needsUpdate=true;};
const herdShow=(l,i,on)=>{const a=l[i],b=!!(l.shorn&&l.shorn.has(i));on=on&&!(l.gone&&l.gone.has(i));_herdPut(l.im,a,i,on&&!b);_herdPut(l.im2,a,i,on&&b);};
/* how far down their heads are, the same sum the shader does */
const herdGraze=a=>smooth(-.35,.35,Math.sin(FX.time.value*.13+a[0]*1.7+a[2]));
function standIn(slot,kind,l,i){standOff(slot);const a=l[i],r=rigFor(kind),U=USTAND[slot]={r,kind,l,i,a,yaw:a[3],gz:herdGraze(a),turn:0,nod:0,lean:0,ear:0,lid:0,amp:0,ph:0,bl:2+Math.random()*3,fk:0,act:null,seed:a[0]};if(kind!=='cow')flShorn(r,l.shorn&&l.shorn.has(i)?l.shorn.get(i):0);r.g.position.set(a[0],a[1],a[2]);r.g.scale.setScalar(a[4]);herdShow(l,i,false);standDrive(U,0);return U;}
function standOff(slot){const U=USTAND[slot];if(!U)return;USTAND[slot]=null;U.a[3]=U.yaw;U.r.used=false;U.r.g.visible=false;herdShow(U.l,U.i,true);}
const standFree=(l,i)=>{for(const s of[0,1]){const U=USTAND[s];if(U&&U.l===l&&U.i===i){if(PACT.h===U)petStop();standOff(s);}}};   /* somebody else wants it */
const herdLive=l=>{for(const L of HERDS.values())for(const k in L)if(L[k]===l)return true;return false;};
let _usT=0;
function nearInHerds(x,z,r,kind){let b=null,bd=r;for(const L of HERDS.values())for(const k of kind?[kind]:Object.keys(L)){const l=L[k];if(!l||!l.im)continue;for(let i=0;i<l.length;i++){const a=l[i],dx=a[0]-x,dz=a[2]-z;if(dx>r||dx<-r||dz>r||dz<-r||l.gone&&l.gone.has(i))continue;const d=Math.hypot(dx,dz)-(k==='cow'?.45:0);if(d<bd){bd=d;b=[k,l,i];}}}return b;}
function standTick(dt){const U=USTAND[0];
  if((_usT-=dt)<0){_usT=.2;const on=P.foot&&!P.inside,b=on&&!(U&&U.act)?nearInHerds(FT.x,FT.z,5):null;
    if(U&&!U.act){const far=!on||Math.hypot(U.a[0]-FT.x,U.a[2]-FT.z)>7;if(far)standOff(0);else if(b&&b[2]!==U.i&&Math.hypot(b[1][b[2]][0]-FT.x,b[1][b[2]][2]-FT.z)<Math.hypot(U.a[0]-FT.x,U.a[2]-FT.z)-.5&&!(USTAND[1]&&USTAND[1].l===b[1]&&USTAND[1].i===b[2]))standIn(0,...b);}
    else if(!U&&b&&!(USTAND[1]&&USTAND[1].l===b[1]&&USTAND[1].i===b[2]))standIn(0,...b);
    for(const s of[0,1])if(USTAND[s]&&!herdLive(USTAND[s].l)){USTAND[s].r.used=false;USTAND[s].r.g.visible=false;USTAND[s]=null;}
    if(USTAND[1]&&!USTAND[1].act&&![...COOP.mates.values()].some(m=>m.pet))standOff(1);}
  for(const u of USTAND)if(u)standDrive(u,dt);}
/* what one of them does with itself: carries on grazing, looks up as you get near, and once you've a hand on it, enjoys it */
function standDrive(U,dt){const A=U.act,cow=U.kind==='cow',T=FX.time.value,e=(v,w,s)=>v+(w-v)*Math.min(1,dt*(s||4)),px=A?A.x:P.foot?FT.x:1e9,pz=A?A.z:P.foot?FT.z:1e9,d=Math.hypot(px-U.a[0],pz-U.a[2]),to=Math.atan2(-(px-U.a[0]),-(pz-U.a[2]));let gz=herdGraze(U.a),turn=0,nod=0,lean=0,ear=0,lid=0,bend=0,sq=0,tilt=0;
  if(A){const k=A.k,s=A.s,w=angTo(U.yaw,to);gz=0;
    if(cow){const go=clamp(w,-1.9*dt,1.9*dt);U.yaw+=go;U.amp=e(U.amp,Math.abs(w)>.12?.55:0,6);U.ph+=dt*6*(Math.abs(w)>.12?1:0);const on=smooth(.9,.2,Math.abs(w))*k,ps=Math.sin(A.t*2.6);nod=on*(-.03+.13*ps);tilt=on*.10*Math.sin(A.t*1.3);turn=clamp(w,-.9,.9);lid=on*.95;ear=on*.6;U.push=on*(.5+.5*ps);}
    else{/* side on to you, leaning its whole weight, chin up and round to see who it is */const want=to+s*1.15,q=angTo(U.yaw,want),go=clamp(q,-1.6*dt,1.6*dt);U.yaw+=go;U.amp=e(U.amp,Math.abs(q)>.15?.5:0,6);U.ph+=dt*7*(Math.abs(q)>.15?1:0);lean=s*k*(.26+.07*Math.sin(A.t*2.5));turn=-s*k*(A.v?.55:.95);nod=k*(.22+.06*Math.sin(A.t*2.5));lid=k*(A.t>1.2?1:.2);ear=k*.85;bend=s*k;tilt=s*k*.18;sq=k*A.u;}}
  else{U.push=0;U.amp=e(U.amp,0,5);if(d<4.2){gz=d<3?0:gz*.4;turn=clamp(angTo(U.yaw,to),-1.05,1.05);nod=.05;}
    if((U.bl-=dt)<0)U.bl=2.2+Math.random()*4;lid=U.bl<.13?1:0;if(U.fk<=0&&Math.random()<dt*.35)U.fk=.5;}
  U.fk=Math.max(0,U.fk-dt);U.gz=dt?e(U.gz,gz,2.6):gz;U.turn=e(U.turn,turn,3.2);U.nod=e(U.nod,nod,5);U.lean=e(U.lean,lean,3);U.ear=e(U.ear,ear,4);U.lid=A?e(U.lid,lid,3):lid;U.tilt=e(U.tilt||0,tilt,4);U.bend=e(U.bend||0,bend,3);
  const r=U.r;r.g.rotation.y=U.yaw;flStand(r,{gz:U.gz,turn:U.turn,nod:U.nod,tilt:U.tilt,lean:U.lean,ear:U.ear,bend:U.bend,amp:U.amp,ph:U.ph,seed:U.seed,sq,flick:U.fk>0?Math.sin(U.fk*25)*.6*(U.seed%2>1?1:-1):0,wag:cow?.12*Math.sin(T*1.6+U.seed)+(A?.25*Math.sin(T*5)*A.k:0):0});
  if(cow){r.head.position.z-=.06*(U.push||0);r.fringe.scale.set(1,1-.10*(U.push||0)*(A?A.u:0),1);flNeck(r);}flLids(r,U.lid);}
const herdPick=kind=>(x,z,mate)=>{const U=USTAND[0];if(U&&U.kind===kind&&(!mate||Math.hypot(U.a[0]-x,U.a[2]-z)<1.6&&!U.act))return U;if(!mate)return null;const b=nearInHerds(x,z,2.6,kind);if(!b)return null;if(U&&U.l===b[1]&&U.i===b[2])return U.act?null:U;return standIn(1,...b);};
const herdSide=(U,x,z)=>{if(!U)return 1;const w=angTo(U.yaw,Math.atan2(-(x-U.a[0]),-(z-U.a[2])));return w<0?1:-1;};
const herdDone=U=>{if(U)U.act=null;};
const woolPet=(kind,h,o)=>petAdd({r:1.55,len:5,at:()=>{const U=USTAND[0];return U&&U.kind===kind?[U.a[0],U.a[1]+h,U.a[2]]:null;},pick:herdPick(kind),side:herdSide,react(U,A){if(U)U.act=A;},done:herdDone,
  touch(U,T,u,s,A){if(!U)return false;const r=U.r;r.g.updateMatrixWorld(true);if(A.v){/* a scratch behind the ears */T.p.set(s*(.045+.012*Math.sin(A.t*9)),.105,.030+.022*Math.cos(A.t*9)).applyMatrix4(r.skull.matrixWorld);T.n.set(s*.35,.9,.15).transformDirection(r.skull.matrixWorld);return;}
    const D=r.D.coat,v=lerp(.80,.36,u),a=s*lerp(.35,.55,u);T.p.set(...D.pt(a,v,r.bare>.5?.004:.052)).applyMatrix4(r.trunk.matrixWorld);T.n.set(...D.norm(a,v)).transformDirection(r.trunk.matrixWorld);},
  look:(U,A,v)=>U?v.copy(PT.p).lerp(_pA.setFromMatrixPosition(U.r.skull.matrixWorld),.55):v.copy(PT.p),
  ...o});
woolPet('sheep',.9,{name:'the sheep',book:'A sheep',
  pat(){const U=USTAND[0];if(U)sfxAt('sheep',.7,U.a[0],U.a[1]+.9,U.a[2],5);},
  lines:['Leans on you like a wet sofa','Your hand has gone in up to the wrist. There is a sheep in there somewhere','Smells of lanolin and unhurried thought','It has decided you\'re a fence post. A good one','Shuts its eyes. You may never leave','Ninety kilos, and most of it is on your foot','Warm as toast underneath. Rather smug about it','A burp, and the matter is closed','It would like it noted that it came to you']});
woolPet('alpaca',1.05,{name:'the alpaca',book:'An alpaca',r:1.7,
  pat(){const U=USTAND[0];if(U)sfxAt('alpaca',.7,U.a[0],U.a[1]+1.4,U.a[2],5);},
  lines:['Mmmm, it says. Just that. Mmmm','It looks at you like a duchess looking at a bus','Four stomachs. Three of them approve','Softer than anything you own. It knows','It hasn\'t spat. You\'re one of the family','Eyelashes like that ought to need a licence','It hums a bit louder. That\'s the chorus','Neck like a periscope, wrapped in a very good jumper']});
petAdd({name:'the Highland cow',book:'A Highland cow',r:2.35,len:6.2,settle:1.8,gap:.74,stoop:.34,at:()=>{const U=USTAND[0];return U&&U.kind==='cow'?[U.a[0],U.a[1]+1.3,U.a[2]]:null;},pick:herdPick('cow'),side:herdSide,react(U,A){if(U)U.act=A;},done:herdDone,
  touch(U,T,u,s,A){if(!U)return false;const r=U.r;r.g.updateMatrixWorld(true);T.p.set((A.v?.03:-.03)+.02*Math.sin(A.t*5),lerp(.185,.085,u),lerp(-.03,-.215,u)).applyMatrix4(r.skull.matrixWorld);T.n.set(0,.86,-.50).transformDirection(r.skull.matrixWorld);},
  look:(U,A,v)=>U?v.setFromMatrixPosition(U.r.skull.matrixWorld).setY(U.r.skull.matrixWorld.elements[13]-.12):v.copy(PT.p),
  pat(){const U=USTAND[0];if(U)sfxAt('cow',.7,U.a[0],U.a[1]+1.2,U.a[2],9);},
  lines:['Shoves its fringe at you. That\'s an instruction','There are eyes under here. You\'ve seen one of them','Half a ton of cow, and it wants the itchy bit done','The horns are for decoration, mostly','Breath like a warm haystack','It has never once seen where it\'s going, and it shows','You stop. It doesn\'t. You start again','That\'s a very wet nose, and now that\'s a very wet sleeve','You part the fringe. It\'s surprised to see you too']});

/* ================= Norvale's beasts: cows with bells, and the shy ones ================= */
/* where the world is for one of them, as alpwild.js draws it, and where its head has got to */
const PBEAST={alpcow:{p:[1.26,-.74],a:1.06,h:[1.36,-1.10],hs:1.5,col:0x6e5744,nk:.19,back:1.42},ibex:{p:[.82,-.42],a:1.15,h:[1.05,-.66],hs:.86,col:0x6a5442,nk:.115,back:.90},stag:{p:[1.12,-.55],a:1.30,h:[1.52,-.86],hs:1.02,col:0x6a4128,nk:.15,back:1.19},reddeer:{p:[1.02,-.55],a:1.28,h:[1.40,-.86],hs:1.02,col:0x7e5434,nk:.105,back:1.11},
  marmot:{p:[.40,0],a:0,eye:[.050,.468,-.055,.0125],col:0x8f7048},whitehare:{p:[.20,-.1],a:.45,eye:[.045,.272,-.185,.0135],col:0xe6e9ee},bruno:{p:[.68,-.36],a:.75,h:[.84,-.54],hs:1.12,col:0x7a3e1e,nk:.135,back:.76}};
const _bM=new THREE.Matrix4(),_bH=new THREE.Matrix4(),_bE=new THREE.Euler(0,0,0,'YXZ'),_bQ=new THREE.Quaternion(),_bS=new THREE.Vector3();
function beastM(a,size,o){const B=PBEAST[o.b];_bE.set(o.pitch||0,a.yaw,a.roll||0);_bM.compose(_pD.set(a.x,a.y+(o.dy||0),a.z),_bQ.setFromEuler(_bE),_bS.setScalar(a.s*size));const g=o.gz||0,t=(o.turn||0)*(1-g);
  _bH.makeTranslation(0,B.p[0],B.p[1]).multiply(_pM.makeRotationY(t)).multiply(_pM.makeRotationX(-g*B.a)).multiply(_pM.makeTranslation(0,-B.p[0],-B.p[1])).premultiply(_bM);return B;}
/* the nearest one of them is drawn from a finer model, made the first time it's wanted, with the same joints */
const BFINE={a:null};function beastFine(){for(const k in BFINE)if(k!=='a'){const m=BFINE[k];m.instanceMatrix.needsUpdate=m.geometry.attributes.iA.needsUpdate=true;m.visible=m.count>0;m.count=0;}
  const o=BFINE.a;let b=null,bd=6;if(P.foot&&!P.inside)for(const S of _awNear)if(Math.hypot(S.x-FT.x,S.z-FT.z)<40)for(const a of S.a){if(!AWK[a.k].g.o)continue;const d=Math.hypot(a.x-FT.x,a.z-FT.z)-(a===o?1:0);if(d<bd){bd=d;b=a;}}if(b===o)return;if(o)o.fine=null;BFINE.a=b;if(b){b.fine=BFINE[b.k]||(BFINE[b.k]=fineInst(AWK[b.k].g,AWK[b.k].m));}}
function fineInst(g,mat){awFine=2;const f=awBeast(g.o);awFine=1;return awInst(f,mat,2);}
/* eyelids, for the ones that come without: one pair a kind, borrowed while they're being stroked */
const LIDS={};function beastLids(k,k2,on){let m=LIDS[k];if(!m){const B=PBEAST[k],e=B.eye||[.077*B.hs,B.h[0]+.085*B.hs,B.h[1]-.155*B.hs,.0165*B.hs],p=new Flesh();for(const s of[-1,1])blob(p,[s*e[0],-e[3]*1.25,0],[e[3]*1.05,e[3]*1.2,e[3]*1.18],new THREE.Color(B.col));m=LIDS[k]=new THREE.Mesh(p.build(),flSkin);m.matrixAutoUpdate=false;m.frustumCulled=false;m.userData.e=e;scene.add(m);}
  m.visible=on&&k2>.05;if(!m.visible)return;const e=m.userData.e;m.matrix.copy(_bH).multiply(_pM.makeTranslation(0,e[1]+e[3]*1.25,e[2])).multiply(_pM.makeScale(1,Math.max(.05,k2),1));m.matrixWorld.copy(m.matrix);}
let _bNr={};
/* the nearest of a kind, looked for a few times a second */
function beastNear(kind,x,z,r){let b=null,bd=r;for(const S of _awNear){if(S.k!==kind)continue;for(const a of S.a){const d=Math.hypot(a.x-x,a.z-z);if(d<bd){bd=d;b=a;b.S=S;}}}return b;}
const beastDone=a=>{if(!a)return;a.pet=null;a.roll=0;const m=LIDS[a.k];if(m)m.visible=false;if(a.S)a.S.t=9;};
/* o.offer: it wants to smell your hand first */
function beastReact(o){return(a,A,dt)=>{if(!a)return;const k=A.k,s=A.s,to=Math.atan2(-(A.x-a.x),-(A.z-a.z)),want=o.face?to+s*o.face:a.yaw,q=o.offer?smooth(1.9,2.6,A.t):1,T=A.t;
    a.yaw+=clamp(angTo(a.yaw,want),-1.1*dt,1.1*dt);a.v=0;a.roll=lerp(a.roll||0,-s*k*q*(o.lean||.06),Math.min(1,dt*3));const w=clamp(angTo(a.yaw,to),-1.2,1.2),Z=a.pet||(a.pet={amp:0,gz:0,turn:a.tn||0,pitch:0});
    Z.turn=lerp(Z.turn,w*(o.turn===undefined?1:lerp(1,o.turn,q)),Math.min(1,dt*3));Z.gz=lerp(Z.gz,k*(o.offer?(1-q)*(.22+.05*Math.sin(T*11)):0)+k*q*(.10+.05*Math.sin(T*2.4)),Math.min(1,dt*5));A.lid=k*q*smooth(0,.8,T-(o.offer?2.4:1));A.bk=a.k;A.q=q;if(a.k==='marmot')a.up=1;};}
function beastTouch(o){return(a,T,u,s,A)=>{if(!a||!a.y&&a.y!==0)return false;const K=AWK[a.k],Z=a.pet||{},B=beastM(a,K.size,{b:a.k,gz:a.k==='marmot'?0:Z.gz,turn:Z.turn});beastLids(a.k,A.lid||0,true);const q=A.q===undefined?1:A.q;
    if(B.eye){/* a small one: from between the ears and down its back */const M=a.k==='marmot';if(M)T.p.set(s*.012,lerp(.512,.40,u),lerp(-.03,.095,u));else T.p.set(s*.02,lerp(.318,.285,u),lerp(-.15,.14,u));T.p.applyMatrix4(u<.35?_bH:_bM);T.n.set(s*.2,M?lerp(.95,.45,u):.96,M?lerp(-.1,.85,u):.1).normalize().transformDirection(_bM);return;}
    const h=B.h,n=B.p,f=lerp(.05,.92,u),R=B.nk*lerp(.86,1.12,f);T.p.set(s*R*.93,lerp(h[0],n[0],f)+R*.30,lerp(h[1],n[1],f)).applyMatrix4(_bH);T.n.set(s*.92,.38,-.05).transformDirection(_bH);
    if(q<1){/* a flat hand, held out under its nose */const nz=_pA.set(0,h[0]-.055*B.hs,h[1]-.42*B.hs-.03).applyMatrix4(_bH);nz.y-=.055;const e=smooth(0,1,q);T.p.lerp(nz,1-e);_pB.set(0,-1,0);T.n.lerp(_pB,1-e).normalize();if(e<.5)T.f=_pC2.set(a.x-A.x,.05,a.z-A.z).normalize();}};}
const _pC2=new THREE.Vector3();
const beastAdd=(kind,o)=>{const near=()=>{const t=_bNr[kind];if(t&&t.f===_frameN)return t.a;const a=_awOn&&P.foot&&!P.inside?beastNear(kind,FT.x,FT.z,3.2):null;_bNr[kind]={f:_frameN,a};return a;};
  petAdd({r:1.9,...o,at(){const a=PACT.o===this?PACT.h:near();return a&&a.y!==undefined&&!(o.need&&!o.need(a))?[a.x,a.y+(PBEAST[a.k].back||.4)*.9,a.z]:null;},pick:(x,z,mate)=>mate?beastNear(kind,x,z,6):near(),side:(a,x,z)=>a&&angTo(a.yaw,Math.atan2(-(x-a.x),-(z-a.z)))<0?1:-1,react:beastReact(o),touch:beastTouch(o),done:beastDone,
    look:(a,A,v)=>{if(!a)return v.copy(PT.p);const B=PBEAST[a.k];return B.h?v.set(0,B.h[0],B.h[1]-.12).applyMatrix4(_bH).lerp(PT.p,.4):v.copy(PT.p);}});};
let _frameN=0;
const calmIt=a=>a.S&&a.S.tame>.72&&!(a.S.calm>0);
beastAdd('alpcow',{name:'the brown cow',book:'A cow with a bell on',verb:'Rub the cow\'s neck',r:2.25,gap:.50,turn:.45,lean:.05,pat(){const a=PACT.h;if(a)sfxAt('cow-bell',.9,a.x,a.y+1,a.z,1);},
  lines:['Donk, says the bell. Donk','Leans in until you\'re holding up one side of the cow','The bell has a name on it. Liesl. She turns when you read it out','Eyelashes you could sweep a floor with','She licks your cuff thoughtfully. It\'s salty. She approves','She\'s made cheese that costs more than your boots','She has a view like this every day and is looking at you','Chewing stops. Chewing resumes. High praise']});
beastAdd('ibex',{name:'the ibex',book:'An ibex',verb:'Hold out your hand',shy:1,r:2.1,offer:1,face:.75,turn:.5,len:6.5,lean:.05,need:calmIt,
  lines:['It sniffs your glove, thinks about it, and stays','Coarse as a doormat, warm as a stove','A metre of horn goes past your ear. You breathe in','It\'s stood on worse ledges than you','You\'re the only thing up here it hasn\'t climbed. Yet','Yellow eyes, sideways pupils, excellent manners']});
beastAdd('reddeer',{name:'the deer',book:'A red deer',verb:'Hold out your hand',shy:1,r:2.2,offer:1,face:.75,turn:.5,len:6.5,lean:.04,need:calmIt,
  lines:['A cold nose, very lightly, in the middle of your palm','You are both pretending this is normal','You can feel its heart going. Or that\'s yours','Every hair on it is listening','Nobody will believe you. Good','One ear for you, one for the rest of the world']});
beastAdd('marmot',{name:'the marmot',book:'A marmot',verb:'Kneel and say hello',shy:1,r:1.5,gap:.46,lean:.10,len:5,need:a=>calmIt(a)&&a.up>.8,pat(){const a=PACT.h;if(a)sfxAt('marmot-whistle',.35,a.x,a.y+.4,a.z,3);},
  lines:['Mostly winter fat, and proud of it','It whistles, but quietly, just for you','Tiny hands. Folded. Like a vicar','Built like a loaf. Feels like one too','It has plans for the afternoon. It cancels them','Those teeth are for grass. Probably']});
beastAdd('whitehare',{name:'the hare',book:'A mountain hare',verb:'Kneel and say hello',shy:1,r:1.4,gap:.46,lean:.05,len:5,need:calmIt,
  lines:['There\'s almost nothing to it. Fur, and nerve','It holds quite still. So do you','Ears go flat, one after the other','Softer than the snow and only a bit warmer','It could be in the next valley by now. It isn\'t']});
/* going up to a shy one: they count how long you stand still, not how nicely you walk. When they go back to eating, take a few more steps */
const SHY={v:0,x:0,z:0,S:null};
function shyTick(dt){if(!_awOn)for(const k in BFINE)if(k!=='a')BFINE[k].visible=false;if(!_awOn||dt<=0)return;const v=P.foot?Math.hypot(FT.x-SHY.x,FT.z-SHY.z)/dt:9;SHY.x=FT.x;SHY.z=FT.z;SHY.v=lerp(SHY.v,Math.min(v,9),Math.min(1,dt*2.5));
  for(const S of _awNear){const y=AWK[S.k].shy[0];if(!y)continue;let d=1e9;if(P.foot&&!P.inside)for(const a of S.a)d=Math.min(d,Math.hypot(a.x-FT.x,a.z-FT.z));const near=d<y*1.9,top=1-.35/y;S.tame=S.tame||0;if(PACT.h&&PACT.h.S===S){S.tame=top;S.calm=0;continue;}
    if(S.calm>0||!near)S.tame=Math.max(0,S.tame-dt*(near?.8:.06));else if(SHY.v>2.6)S.tame=Math.max(0,S.tame-dt*1.4);else if(SHY.v<.35)S.tame=Math.min(top,S.tame+dt*(.13+.10*S.tame));else S.tame=Math.max(0,S.tame-dt*.012);
    if(near&&S.tame>.55)for(const a of S.a)if(a.wx!==undefined&&Math.hypot(a.x-FT.x,a.z-FT.z)<9){a.wx=a.x;a.wz=a.z;a.t=3;}
    if(near&&P.foot&&d<y*1.5&&MSG.step>=9&&!told('shy'))tell('dispatch',['If that\'s what I think it is, don\'t rush at it. Stop where you are and let it look at you.','When it goes back to its dinner, a few more steps. Then stop again. You\'ll get there.']);}}
/* Bruno, who needs no persuading. alpwild.js has him already: this gives him somewhere to be scratched */
{const o=PETS.find(o=>o.name==='Bruno');if(o){o.lines=['Mountain rescue, off duty. He leans on your leg','His tail nearly has you over','That\'s hot chocolate in the barrel, in case you wondered','Best dog in Norvale. Ask anyone','He\'s dug eleven people out of the snow. He\'d like his ears done','Sits on your boot, so you can\'t be lost','One paw. No reason','He has smelled the sandwich. He won\'t mention it'];o.book='Bruno';o.len=5;scene.remove(BRUNO.im);BRUNO.im=fineInst(brunoG,BRUNO.im.material);const p0=o.pat;
  o.pat=()=>{BRUNO.pat=5.2;P.warm=Math.min(100,P.warm+4);sfxAt('dog-pant',.8,BRUNO.x,BRUNO.y+.6,BRUNO.z,2);};o.pick=()=>BRUNO;o.side=()=>herdSide({yaw:BRUNO.yaw,a:[BRUNO.x,0,BRUNO.z]},FT.x,FT.z);
  o.react=(b,A,dt)=>{b.pat=Math.max(b.pat,.3);b.roll=lerp(b.roll||0,-A.s*A.k*.13,Math.min(1,dt*3));A.lid=A.k*smooth(1,1.7,A.t);};o.done=b=>{b.roll=0;b.pat=.2;if(LIDS.bruno)LIDS.bruno.visible=false;};
  o.touch=(b,T,u,s,A)=>{beastM(b,1.12,{b:'bruno',gz:.05+.05*Math.sin(FX.time.value*7)});beastLids('bruno',A.lid||0,true);const v=A.v;T.p.set(s*lerp(.02,.05,u),lerp(1.015,.86,u),lerp(-.655,-.34,u)).applyMatrix4(u<.6?_bH:_bM);T.n.set(s*.15,.96,.12).transformDirection(_bM);};}}

/* ================= the ones indoors ================= */
/* the hound in Kolb's shop doesn't get up. She has a tail, though */
/* over: she lies next to a bike that's for sale, and E would be for the bike. Look at the dog and it's for the dog */
const petFacing=(x,z,c)=>{const dx=x-FT.x,dz=z-FT.z,l=Math.hypot(dx,dz)||1;return(-Math.sin(FT.yaw)*dx-Math.cos(FT.yaw)*dz)/l>c;};
addEventListener('keydown',e=>{if(!PET.over||e.repeat||!started||paused||boardOpen||phoneOpen||!P.foot||gameKey(e)!=='e')return;keys['e']=true;e.stopImmediatePropagation();petUse();},true);
petAdd({name:'the shop dog',over(){const a=this.at();return!!a&&petFacing(a[0],a[2],.8);},book:'The dog at Kolb & Hound',verb:'Stroke the shop dog',r:1.7,len:5.5,gap:.50,at(){const m=NVSHOP.dog;return m&&P.inside===NVSHOP.sh?_petHv(m,[0,.40,-.15]):null;},side:()=>1,react(h,A){const m=NVSHOP.dog;if(!m)return;houndTail(m,A.k*Math.max(0,Math.sin(A.t*8.5)));m.rotation.z=.035*A.k*Math.sin(A.t*2.1);},done(){if(NVSHOP.dog){houndTail(NVSHOP.dog,0);NVSHOP.dog.rotation.z=0;}},
  touch(h,T,u,s,A){const m=NVSHOP.dog;if(!m)return false;m.updateWorldMatrix(true,false);T.p.set(lerp(-.05,.03,u),lerp(.292,.425,smooth(.1,.75,u)),lerp(-.62,.10,u)).applyMatrix4(m.matrixWorld);T.n.set(.05,.98,-.15*(1-u)).transformDirection(m.matrixWorld);},
  pat(){if(Math.random()<.5)sfx('dog-pant',.35);},
  lines:['Thump, says the tail. Thump, thump','She doesn\'t open her eyes. She knows a courier by the boots','She sighs like somebody who\'s been waiting for that since breakfast','The sign says Kolb & Hound. She does most of the work','Warm on the stove side. Rare on the other','You\'ve been made a member of staff','She\'s dreaming about you. Or a sausage','Her paw goes over your foot. That\'s a contract']});
const _petHw=new THREE.Vector3(),_petHv=(m,p)=>{m.updateWorldMatrix(true,false);_petHw.set(...p).applyMatrix4(m.matrixWorld);return[_petHw.x,_petHw.y,_petHw.z];};
/* thump: her tail is part of the one mesh, so lift those corners and drop them again */
function houndTail(m,k){const p=m.geometry.attributes.position;let T=m.userData.tail;if(!T){T=m.userData.tail=[];for(let i=0;i<p.count;i++)if(p.getZ(i)>.685&&p.getY(i)<.125&&p.getX(i)<.30)T.push([i,p.getY(i),clamp((.20-p.getX(i))/.30,0,1)]);}if(m.userData.tk===k)return;m.userData.tk=k;for(const[i,y,w]of T)p.setY(i,y+k*.13*w*w);p.needsUpdate=true;}
/* the canary at Canary Cottage: a finger to the bars, and it comes along the perch to see */
const CANARY={B:null,m:null,v:null,x:0,h:0};
function canaryFind(){const C=CANARY;if(C.B!==null)return C.B;const B=HBLD.find(b=>b.k==='canary'||b.name==='Canary Cottage');C.B=B||false;if(!B)return false;C.at=[-.05,B.levels[0].y+1.62+.17,2.15];
  const L=B.levels[0];(L.inner||B.g).traverse(o=>{if(C.m||!o.isMesh||!o.geometry.attributes.position||o.geometry.attributes.position.count<200)return;const p=o.geometry.attributes.position,l=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(Math.abs(x+.03)<.085&&y>1.7425&&y<1.875&&Math.abs(z-2.15)<.05)l.push([i,x,y,z]);}if(l.length>60){C.m=o;C.v=l;}});return C.B;}
function canaryPut(dx,dy,tw){const C=CANARY;if(!C.m)return;const p=C.m.geometry.attributes.position,c=Math.cos(tw),s=Math.sin(tw);for(const[i,x,y,z]of C.v){const X=x+.03,Z=z-2.15;p.setXYZ(i,-.03+X*c+Z*s+dx,y+dy,2.15-X*s+Z*c);}p.needsUpdate=true;}
petAdd({name:'the canary',book:'The canary at Grubenau',verb:'Say hello to the canary',r:1.35,len:4.6,gap:.64,at(){const B=canaryFind();if(!B||HM.cur!==B)return null;const[x,z]=toWorld(B,-.05,2.15);return[x,B.y+CANARY.at[1],z];},side:()=>1,
  react(h,A){const B=CANARY.B,[lx,lz]=toLocal(B,A.x,A.z),dx=clamp(lx+.05,-1,1),d=Math.hypot(lx+.05,lz-2.15)||1,k=A.k,hop=Math.abs(Math.sin(A.t*7))*(A.t<1.6?1:.15);canaryPut(k*.075*dx/d*Math.min(1,A.t),k*.022*hop,k*(dx<0?2.7:.35)*Math.min(1,A.t*1.5)+k*.3*Math.sin(A.t*3.1));},done(){canaryPut(0,0,0);},
  touch(h,T,u,s,A){const B=CANARY.B;if(!B)return false;/* round to one side, so you can see who it is */const[x,z]=toWorld(B,-.05,2.15),ex=A.x-x,ez=A.z-z,dx=ex*.78+ez*.62,dz=ez*.78-ex*.62,l=Math.hypot(dx,dz)||1;T.p.set(x+dx/l*(.165+.008*Math.sin(A.t*5)),B.y+CANARY.at[1]-.10,z+dz/l*(.165+.008*Math.sin(A.t*5)));T.n.set(0,1,0);T.f=_pC2.set(-dx/l,0,-dz/l);T.tip=true;},
  pat(){const a=this.at();if(a)sfxAt('canary',.6,a[0],a[1],a[2],2);},
  lines:['It hops along and gives your finger a peck, for the form of it','Retired. Never had to raise the alarm, and doesn\'t like to talk about it','It sings four notes and waits for you to do the rest','Head on one side. Then the other side. Then you','A very small bird with a very good pension','It has the best view of the kettle in the house']});

/* ================= at the edge of the sea ================= */
petAdd({name:'the seal',book:'A grey seal',verb:'Say hello to the seal',shy:1,r:1.75,gap:.50,len:5.6,ok:()=>true,at(){const s=sealNear();return s&&s.tame>.6&&!s.go&&s.off<.5?[s.m.position.x,s.m.position.y+.3,s.m.position.z]:null;},pick:(x,z,mate)=>mate?SEALS.filter(s=>!s.swim&&s.m.visible).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]||null:sealNear(),
  side:(s,x,z)=>s&&angTo(s.m.rotation.y,Math.atan2(-(x-s.m.position.x),-(z-s.m.position.z)))<0?1:-1,
  react(s,A,dt){if(!s)return;s.go=0;const m=s.m,k=A.k,q=smooth(2.2,3.4,A.t)*k;/* belly up, once she's sure of you */m.rotation.x=lerp(m.rotation.x,.13*k*(1-q),.9);m.rotation.z=-A.s*(.12*k+.75*q)+.04*Math.sin(A.t*3)*k;m.position.y+=.05*q;sealLids(m,k*smooth(.8,1.5,A.t));},done(s){if(s){s.m.rotation.z=0;sealLids(s.m,0);}},
  touch(s,T,u,d,A){if(!s)return false;const m=s.m;m.updateMatrixWorld(true);const q=smooth(2.2,3.4,A.t);/* whichever side of her is uppermost by now */const a=m.rotation.z+d*.30,z=lerp(-.70+.25*q,-.10+.12*q,u),t=z/2+.5,r=[[.08,.125,.125,.25],[.15,.135,.14,.22],[.24,.19,.19,.10],[.38,.285,.255,.02],[.55,.275,.235,0]];let i=1;while(i<4&&r[i][0]<t)i++;const f=smooth(r[i-1][0],r[i][0],t),v=k=>lerp(r[i-1][k],r[i][k],f);T.p.set(Math.sin(a)*v(1),v(3)+Math.cos(a)*v(2),z).applyMatrix4(m.matrixWorld);T.n.set(Math.sin(a),Math.cos(a),0).transformDirection(m.matrixWorld);},
  look:(s,A,v)=>s?v.set(0,.25,-.62).applyMatrix4(s.m.matrixWorld):v.copy(PT.p),pat(){const s=PACT.h;if(s)sfxAt('seal',.6,s.m.position.x,s.m.position.y+.4,s.m.position.z,4);},
  lines:['Like patting a wet hot water bottle','Big black eyes. No thoughts behind them, but kind ones','She rolls over. This is the good bit, apparently','Fish. That\'s the smell. All of it','She sneezes on you. It\'s an honour','Whiskers like fuse wire','That flipper is either hello or do carry on']});
const sealLids=(m,k)=>{let l=m.userData.lids;if(!l){if(k<.05)return;const p=new Flesh();for(const s of[-1,1])blob(p,[s*.075,-.026,0],[.0215,.025,.020],new THREE.Color(.27,.27,.27));l=m.userData.lids=new THREE.Mesh(p.build(),flSkin);l.position.set(0,.321,-.875);m.add(l);}l.visible=k>.05;l.scale.y=Math.max(.05,k);};
let _sealT=0,_sealN=null;function sealNear(){return _sealN;}
function sealTick(dt){if((_sealT-=dt)>0)return;const q=.2-_sealT;_sealT=.2;_sealN=null;if(!P.foot||Math.hypot(FT.x-25900,FT.z-300)>2600)return;let bd=9;for(const s of SEALS){if(s.swim||!s.m.visible)continue;const d=Math.hypot(s.m.position.x-FT.x,s.m.position.z-FT.z);if(d<13&&!s.go){s.tame=s.tame||0;if(SHY.sv>2.6)s.tame=Math.max(0,s.tame-q*1.2);else if(SHY.sv<.35)s.tame=Math.min(.93,s.tame+q*.16);}else s.tame=Math.max(0,(s.tame||0)-q*.1);if(d<bd){bd=d;_sealN=s;}}}
/* Two that come to you. Stand still a while with the water round your boots, and one of the bay's dolphins comes in to see what you are.
   At the end of the quay, clear of the ferry, it's now and then an orca, standing on her tail to look over the edge. Neither will come if you fidget. */
const VIS={k:null,m:null,t:0,still:0,x:0,z:0,dx:0,dz:0,gone:0,look:0,spot:null,ph:0,cool:{dolphin:0,orca:0}};
const visMesh=k=>{const V=VIS;V.ms=V.ms||{};if(!V.ms[k]){const m=new THREE.Mesh(k==='orca'?orcaG(false):dolphinG,k==='orca'?oMat:dMat);m.rotation.order='YXZ';m.visible=false;m.frustumCulled=false;scene.add(m);V.ms[k]=m;
  if(k==='dolphin'){/* a smile, which the ones out in the bay are too far off to need, and that nick in her fin */const p=new Flesh();for(const s of[-1,1]){const q=[[0,-.070,-1.500],[s*.040,-.072,-1.455],[s*.056,-.066,-1.335],[s*.090,-.045,-1.265],[s*.112,-.024,-1.215]];for(let i=1;i<q.length;i++)p.tube(q[i-1],q[i],.0045,.0045,5,new THREE.Color(.12,.15,.19));}flBall(p,[0,-.066,-1.498],[.021,.017,.012],new THREE.Color(.40,.47,.53));m.add(new THREE.Mesh(p.build(),flSkin));}}return V.ms[k];};
/* is there a place here for either? [kind, x, z, the way they come from] */
function visSpot(){const x=FT.x,z=FT.z;if(P.inside||AB.foot>=0||z<-5200||x<22500||x>29500)return null;const q=onQuay(x,z);
  if(q){const e=(q.z1-z)*q.dir;if(e<1.0&&Math.abs(x-q.x)>12.5&&!BOATS.some(b=>Math.abs(b.z-q.z1)<45&&Math.abs(b.v||0)>1))return['orca',x,q.z1+q.dir*.72,0,q.dir];return null;}
  const g=groundH(x,z);if(g>.35||g<-.62||waterAt(x,z)===null&&g>.35)return null;let b=null,bg=-.5;for(let a=0;a<6.28;a+=.35){const dx=Math.sin(a),dz=Math.cos(a),h=groundH(x+dx*2.1,z+dz*2.1);if(h<bg&&groundH(x+dx*7,z+dz*7)<-.75){bg=h;b=[dx,dz];}}return b?['dolphin',x+b[0]*1.05,z+b[1]*1.05,b[0],b[1]]:null;}
function visTick(dt,live){const V=VIS;if(!live)return;for(const k in V.cool)V.cool[k]-=dt;const on=P.foot&&bodyZ()>-5200&&bodyX()>22500;
  if(on){const v=Math.hypot(FT.x-V.lx,FT.z-V.lz)/Math.max(dt,.001);V.sv=lerp(V.sv||0,Math.min(v,9),Math.min(1,dt*3));SHY.sv=V.sv;V.lx=FT.x;V.lz=FT.z;}else SHY.sv=9;
  if(!V.k){if(!on||V.sv>.2||PACT.o){V.still=0;return;}V.still+=dt;if(V.still<6||(V.look-=dt)>0)return;V.look=1.5;const s=visSpot();if(!s||V.cool[s[0]]>0||W.rain>.8||s[0]==='orca'&&V.still<10)return;
    V.k=s[0];V.spot=s;V.t=0;V.gone=0;V.x=FT.x;V.z=FT.z;V.m=visMesh(V.k);V.m.visible=true;V.sp=0;}
  const s=V.spot,m=V.m,orca=V.k==='orca';V.t+=dt;
  /* off again if you walk away, or after a decent interval */
  if(!V.gone&&(Math.hypot(FT.x-V.x,FT.z-V.z)>1.6||V.t>(orca?26:34)&&PACT.o!==VPET||!P.foot))V.gone=.001;if(V.gone)V.gone+=dt;visPose(m,s,V.t,V.gone,dt,PACT.o===VPET?PACT:null,V);
  if(orca&&V.sp<1&&V.t>3.1){V.sp=1;splashAt(s[1],s[2]+s[4]*.6,2.2);sfxAt('whale-blow',1,s[1],3,s[2],2);}if(!orca&&V.sp<1&&V.t>4.4){V.sp=1;sfxAt('dolphin',.9,s[1],.4,s[2],2);ring(s[1]+s[3],s[2]+s[4],2,2);}
  if(V.gone>(orca?3:5)){m.visible=false;V.cool[V.k]=orca?240:120;V.k=null;V.still=0;}}
/* where it's got to: t since it came, g since it left */
function visPose(m,s,t,g,dt,A,V){const[k,x,z,dx,dz]=s,T=FX.time.value,b=A?A.k*Math.max(0,Math.sin(A.t*2.2)):0;
  if(k==='orca'){/* straight up, nose first, and down the same way */const u=smooth(1.4,4.6,t)*(1-smooth(0,2.4,g)),L=6.6*1.04;m.scale.setScalar(1.04);m.rotation.set(Math.PI/2-.05+.02*Math.sin(T*.9),dz>0?0:Math.PI,.03*Math.sin(T*.7));m.position.set(x,lerp(-L*.55,QUAY_H+1.24-L/2,u)+.05*Math.sin(T*1.3)*u+.05*b,z+dz*(.10-.10*b));if(u>.5&&Math.random()<dt*1.5)ring(x+(Math.random()-.5),z+dz*.8,2.4,2.5);}
  else{const u=smooth(0,5,t),e=g?smooth(0,4.5,g):0,d=g?lerp(0,34,e*e):lerp(38,0,1-(1-u)*(1-u)),S=1.35,h=smooth(.80,1,u)*(1-Math.min(1,g*1.5));m.scale.setScalar(S);const gx=groundH(x+dx*(d+1.2),z+dz*(d+1.2)),off=1.5*S*Math.cos(.34*h);
    m.rotation.set(.34*h+.04*Math.sin(T*2.1)*h+.08*b,Math.atan2(dx,dz)+(g?Math.PI*smooth(0,1.6,g):0),.10*Math.sin(T*1.1)*h);const y=Math.max(gx+.24,-.26-.05*Math.sin(T*1.7))+.02*h;m.position.set(x+dx*(d+off),y+(1-h)*.06*Math.sin(T*3),z+dz*(d+off));if((!g&&u<.9||g>.8)&&Math.random()<dt*4)ring(m.position.x,m.position.z,1.4,1.8);}
  m.updateMatrixWorld(true);}
const VPET=petAdd({get name(){return VIS.k==='orca'?'the orca':'the dolphin';},get book(){return'A visitor from the bay';},get verb(){return VIS.k==='orca'?'Touch the orca\'s nose':'Touch the dolphin\'s nose';},get who(){return VIS.k==='orca'?'Orca':'Dolphin';},shy:1,r:2.2,gap:.55,len:4.4,
  at(){const V=VIS;return V.k&&!V.gone&&V.t>(V.k==='orca'?4.6:5.1)?_petHv(V.m,V.k==='orca'?[0,-.05,-3.25]:[0,0,-1.45]):null;},side:()=>1,pick:(x,z,mate)=>mate?visMate(x,z):VIS.m,react(h,A,dt){if(A.mate&&h){h.t+=dt;visPose(h.m,h.s,h.t,0,dt,A,h);}},done(h){if(h&&h.mate){h.m.visible=false;}},
  touch(h,T,u,s,A){const m=h&&h.mate?h.m:VIS.m,o=h&&h.mate?h.s[0]==='orca':VIS.k==='orca';if(!m||!m.visible)return false;const p=Math.max(0,Math.sin(A.t*2.2));if(o){T.p.set(.03,-.15-.14*u,-3.25+.15*u).applyMatrix4(m.matrixWorld);T.n.set(0,-.80,-.60).transformDirection(m.matrixWorld);}else{T.p.set(.0,lerp(-.018,.115,u),lerp(-1.42,-1.20,u)).applyMatrix4(m.matrixWorld);T.n.set(0,.95,-.3).transformDirection(m.matrixWorld);}T.p.addScaledVector(T.n,.012*(1-p));},
  look:(h,A,v)=>{const a=VPET.at();return a?v.set(...a):v.copy(PT.p);},
  pat(){const a=this.at();if(!a)return;sfxAt(VIS.k==='orca'?'whale-blow':'dolphin',.8,a[0],a[1],a[2],1);VIS.t=Math.min(VIS.t,VIS.k==='orca'?14:18);petLine(VIS.k==='orca'?VLINES.orca:VLINES.dolphin);}});
const VLINES={orca:{name:'orca',lines:['Boop. Six tons of her, and she waited for it','Like a wellington boot with a mind of its own','One eye, about so big, having a good look at you','She came up to see what was on the quay. It was you']},dolphin:{name:'dolphin',lines:['Boop. She\'d swum in specially','Smooth as a peeled egg','Clicks at you. You click back. It seems to have been the wrong thing to say','She\'s got a nick in her fin and no manners at all','She checks your pockets for fish']}};
function visMate(x,z){const orca=!!onQuay(x,z)||QUAYS.some(q=>Math.abs(x-q.x)<QUAY_HW&&Math.abs(z-q.z1)<2.5),m=visMesh(orca?'orca':'dolphin');if(VIS.k&&VIS.m===m)return null;let s;if(orca){const q=QUAYS.reduce((a,b)=>Math.abs(b.z1-z)<Math.abs(a.z1-z)?b:a);s=['orca',x,q.z1+q.dir*.72,0,q.dir];}else{let b=[0,1],bg=9;for(let a=0;a<6.28;a+=.35){const h=groundH(x+Math.sin(a)*4,z+Math.cos(a)*4);if(h<bg){bg=h;b=[Math.sin(a),Math.cos(a)];}}s=['dolphin',x,z,...b];}m.visible=true;return{mate:true,m,s,t:9};}

/* ================= other people's dogs ================= */
let _dogW=null;
const DOGBACK=[[-.37,.692],[-.33,.660],[-.28,.592],[-.22,.525],[-.15,.502],[.12,.496]];      /* from between the ears, down the neck and along: dogG in people.js */
function dogTick(){_dogW=null;if(!P.foot||P.inside)return;let bd=1.7;for(const w of walkers){if(!w.on||!w.dog||w.leap>0)continue;const p=dogAt(w),d=Math.hypot(p[0]-FT.x,p[2]-FT.z);if(d<bd){bd=d;_dogW=w;}}
  /* the dog's nearer than its owner: E is for the dog */
  if(_dogW&&nearW===_dogW&&bd<Math.hypot(_dogW.x-FT.x,_dogW.z-FT.z)+.15&&!(_dogW.hi>0))nearW=null;}
const dogAt=w=>{const c=Math.cos(w.yaw),s=Math.sin(w.yaw),o=leadOff(w);return[w.x+o*c-.45*s,w.y+.55,w.z-o*s-.45*c];};
petAdd({name:'the dog',book:'Somebody\'s dog',verb:'Stroke the dog',r:1.7,len:4.6,at:()=>{const w=PACT.o&&PACT.o.book==='Somebody\'s dog'?PACT.h:_dogW;return w&&w.on?dogAt(w):null;},pick:(x,z,mate)=>mate?null:_dogW,side:(w,x,z)=>w?herdSide({yaw:w.yaw,a:dogAt(w)},x,z):1,
  react(w,A){if(!w)return;w.stop=.6;const p=dogAt(w);for(let i=0;i<dogs.count;i++){dogs.getMatrixAt(i,_pZ);const e=_pZ.elements;if(Math.abs(e[12]-p[0])+Math.abs(e[14]-p[2])>.06)continue;_bE.set(.10*A.k,w.yaw,-A.s*A.k*(.12+.05*Math.sin(A.t*6)));_pZ.compose(_pD.set(p[0],w.y,p[2]),_bQ.setFromEuler(_bE),_bS.setScalar(1));dogs.setMatrixAt(i,_pZ);dogs.instanceMatrix.needsUpdate=true;A.m=A.m||new THREE.Matrix4();A.m.copy(_pZ);break;}},
  touch(w,T,u,s,A){if(!w||!w.on||!A.m)return false;{const z=lerp(-.37,.12,u);T.p.set(s*.02,pkLin(z,DOGBACK),z).applyMatrix4(A.m);}T.n.set(s*.12,.98,0).transformDirection(A.m);},
  pat(){const w=PACT.h;if(w){const p=dogAt(w);sfxAt(Math.random()<.4?'dog-bark':'dog-pant',.5,p[0],p[1],p[2],3);}},
  lines:['"He doesn\'t normally like people." He says that to everybody','Whole back end going. The front is trying to look dignified','"She\'ll have your sandwich, mind."','You smell of motorbike and three other dogs. Full marks','"Go on then, two minutes. We\'re only going round the block."','Sits, without being asked. The owner is amazed','He\'d come with you, if you had a sidecar']});

/* ================= every frame ================= */
function petLate(dt,live){dt=live?dt:0;_frameN++;if(MYSELF&&MYSELF.walk.fist)MYSELF.walk.fist.visible=false;for(const m of COOP.mates.values())if(m.walk.fist)m.walk.fist.visible=false;standTick(dt);shyTick(dt);visTick(dt,live);sealTick(dt);dogTick();petAct(dt,live);petMates(dt);shearLate(dt,live);}
