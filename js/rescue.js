/* ---------- Aldmoor Recovery's truck ----------
   Ask for it and it drives up the road to you with its beacons going, pulls in behind the bike, and the driver
   gets out, walks over, puts some fuel in, gets the engine going again and drives off. It keeps to the road; if
   the bike's ended up in a field it's winched back to the verge. Your mate sees it all too (state key T). */
const RES={st:null,car:null,t:0,path:null,d:0,len:0,block:0};
const TOWS=new Map(),resL=[0xe8b23a,0x1b1230,'ALDMOOR RECOVERY'];
const towGeo=()=>onceGeo('tow',()=>{const p=new Car(),Z=-3.9;cabUnit(p,Z,2.3,false);p.box(-.5,.62,Z+2,.5,.9,3.7,TRIM);p.box(-1.16,.90,Z+2.15,1.16,1.02,3.9,CHROME);for(const s of[-1,1]){p.box(s*1.16-.05,1.02,Z+2.15,s*1.16+.05,1.16,3.9,WHITE);p.cbox(s*1.18,.70,.5,.05,.34,3.0,WHITE);}
  p.box(-1.1,1.02,Z+2.15,1.1,2.0,Z+2.32,BLACK);p.box(-.45,1.02,Z+2.5,.45,1.42,Z+3.1,TRIM);p.tube([-.32,1.32,Z+2.8],[.32,1.32,Z+2.8],.17,.17,12,CHROME);for(let k=0;k<8;k++)p.cbox(-1.0+k*.286,.78,3.92,.143,.2,.03,k%2?new THREE.Color(.9,.12,.08):new THREE.Color(.95,.85,.15));p.arches(1.15,[Z+1.3],.44,.54);p.plate(3.93,.58,true);return p.build();});
/* every country has its own firm. The truck and its driver are the same. Don't ask */
const RESCO={aldmoor:'Aldmoor Recovery',norvale:'Berghilfe Norvale',dalmalio:'Soccorso Dalmalio',tortanya:'Tortanya Tow & Go',altanuur:'Altanuur Roadside',yunhai:'Cloud Road Rescue'},resName=()=>RESCO[landOf(bodyX(),bodyZ())]||RESCO.aldmoor,resT={};
const resTex=n=>resT[n]||(resT[n]=signTex(n.toUpperCase(),'#1b1230','#e8b23a'));
function makeTow(){const g=new THREE.Group(),Z=-3.9,l=onceGeo('towL',()=>lampSet([[.85,.76,Z-.03,.3,.18,.06]],[[.9,.60,3.93,.34,.12,.05]])),ax=[];g.add(new THREE.Mesh(towGeo(),paintMat(resL[0])),new THREE.Mesh(l.hg,headM),new THREE.Mesh(l.tg,tailM));
  for(const[z,tr,w]of[[Z+1.3,1.04,.28],[2.3,.95,.46]]){const a=axle(.44,tr,w);a.position.set(0,.44,z);g.add(a);ax.push(a);}
  const t=resTex(RESCO.aldmoor),m=new THREE.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.36),m);q.position.set(s*1.165,1.12,Z+.98);q.rotation.y=s*Math.PI/2;g.add(q);}
  const bar=new THREE.Mesh(new THREE.BoxGeometry(1.5,.07,.3),new THREE.MeshLambertMaterial({color:0x1a1c22}));bar.position.set(0,2.80,Z+.75);g.add(bar);const L=[];for(const x of[-.52,0,.52]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.10,.12,.17,12),new THREE.MeshBasicMaterial({color:0x6a3a08}));b.position.set(x,2.92,Z+.75);g.add(b);L.push(b);}
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(24,24),poolMat.clone());glow.material.color.setHex(0xffa020);glow.rotation.x=-Math.PI/2;glow.position.y=.14;glow.renderOrder=2;g.add(glow);const hp=new THREE.Mesh(hpG,hpMat);hp.position.z=Z;hp.renderOrder=2;g.add(hp);g.traverse(o=>{if(o.isMesh&&o!==glow&&o!==hp)o.castShadow=true;});
  const o=crowd(BODY.casual,pplMat,1);plateOn(g,towGeo());scene.add(g,o);return{sm:m,g,ax,L,glow,o,ph:0,am:0,look:{kind:'casual',top:0xe8822a,leg:0x23304a,hair:0x4a3222,skin:.35,size:1.04,phase:0}};}
function drawTow(id,s,dt){let q=TOWS.get(id);if(!s){if(q){q.g.visible=q.o.visible=false;}return;}if(!q)TOWS.set(id,q=makeTow());q.g.visible=true;q.o.visible=!!s.out;{const n=RESCO[landOf(s.x,s.z)]||RESCO.aldmoor;if(q.nm!==n){q.nm=n;q.sm.map=resTex(n);}}
  const v=dt>0&&q.px!==undefined?Math.min(40,Math.hypot(s.x-q.px,s.z-q.pz)/dt):0;q.px=s.x;q.pz=s.z;q.g.position.set(s.x,s.y,s.z);{/* all four wheels down, whichever way the road leans */const c=Math.cos(s.yaw),n=Math.sin(s.yaw),h=(u,w)=>surfaceH(s.x+u*c+w*n,s.z-u*n+w*c,s.y+1),F=h(0,-3.4),B=h(0,3.4),L=h(-1,0),R=h(1,0),k=Math.min(1,dt>0?dt*7:1),T=(o,v)=>q[o]=q[o]===undefined?v:q[o]+(v-q[o])*k;T('tx',Math.atan(clamp((F-B)/6.8,-.35,.35)));T('tz',Math.atan(clamp((R-L)/2,-.2,.2)));T('ty',clamp((F+B)/2-s.y,-.6,.6));q.g.position.y+=q.ty;q.g.rotation.order='YXZ';q.g.rotation.set(q.tx,s.yaw,q.tz);}q.st=wheelTurn(q,s.yaw,v,4.9,dt);q.ax.forEach((a,i)=>rollAxle(a,v*dt/.44,i?0:q.st));
  const t=performance.now()/1000;q.L.forEach((m,i)=>m.material.color.setHex(((t*1.3+i*.33)%1)<.3?0xffb030:0x6a3a08));q.glow.material.opacity=(.05+FX.night.value*.4)*(.35+.65*Math.max(0,Math.sin(t*8.2)));
  if(s.out){const w=s.walk?1:0;q.am=lerp(q.am,w,Math.min(1,dt*8));q.ph+=dt*9.6*q.am;q.look.phase=q.ph;putPerson(q.o,0,q.look,s.ox,surfaceH(s.ox,s.oz,s.y),s.oz,s.oyaw,q.am,0);q.o.count=1;q.o.instanceMatrix.needsUpdate=true;for(const k of['iTop','iLeg','iHair','iMisc','iVar'])q.o.geometry.attributes[k].needsUpdate=true;}}
function resState(){const c=RES.car;return c?[c.x,c.y,c.z,c.yaw,c.out?1:0,c.ox||0,c.oz||0,c.oyaw||0,c.walk?1:0].map(v=>Math.round(v*100)/100):null;}
function resHeard(a){if(!Array.isArray(a)||a.length<9)return null;const n=a.map(v=>num(v,-1e5,1e5,0));return{x:n[0],y:n[1],z:n[2],yaw:n[3],out:!!n[4],ox:n[5],oz:n[6],oyaw:n[7],walk:!!n[8]};}

/* the way in: up to 170 m of road, in the left-hand lane, ending just behind the bike */
function truckWay(){const x=P.pos.x,z=P.pos.z,r=roadAt(x,z,P.pos.y)||null;let R=null,s=0;
  if(r&&r.d<120&&r.r.cls!=='ferry'&&r.r.cls!=='track'){R=r.r;s=lerp(R.pts[r.i-1].s,R.pts[r.i].s,r.t);}else{const l=locateMain(x,z);if(!l||l.e.r.cls==='ferry')return null;R=l.e.r;s=l.s;}
  const p=roadPointAt(R,s),lat=(x-p.x)*p.tz-(z-p.z)*p.tx,on=Math.abs(lat)<R.half+4,e=edgeAt(R,s);   /* lat: to the left, going up the road */
  let dir;if(R.cls==='motorway'||R.cls==='dual')dir=lat>=0?1:-1;else if(e&&!e.bwd)dir=1;else dir=on&&Math.abs(lat)>.8&&(lat>0?s:R.len-s)>60?(lat>0?1:-1):s>R.len-s?1:-1;
  const back=Math.min(170,dir>0?s:R.len-s),lane=(LANES[R.cls]||[2.3])[0],endLat=on?clamp(lat*dir,lane-.6,R.half-.7):Math.max(lane,R.half-1.3),out=[],stop=Math.min(back*.5,on?7.6:0);
  for(let d=back;d>=stop-.01;d-=2){const q=roadPointAt(R,s-dir*d),L=lerp(lane,endLat,smooth(38,8,d))*dir;out.push([q.x+q.tz*L,q.y,q.z-q.tx*L]);}
  return out.length>1?{pts:out,on,dir,R,s}:null;}
function callTruck(){
  const w=AB.bike<0?truckWay():null;if(!w)return false;
  RES.path=w;RES.d=0;RES.block=0;RES.t=0;RES.st='come';const a=w.pts[0],b=w.pts[1];RES.len=0;for(let i=1;i<w.pts.length;i++)RES.len+=Math.hypot(w.pts[i][0]-w.pts[i-1][0],w.pts[i][2]-w.pts[i-1][2]);
  RES.car={x:a[0],y:a[1],z:a[2],yaw:Math.atan2(-(b[0]-a[0]),-(b[2]-a[2])),v:Math.min(12,RES.len/6),out:false};return true;}
function alongPath(d){const P_=RES.path.pts;for(let i=1;i<P_.length;i++){const a=P_[i-1],b=P_[i],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1e-6;if(d<=l||i===P_.length-1){const f=clamp(d/l,0,1);return[lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f),b[0]-a[0],b[2]-a[2]];}d-=l;}}
const cabDoor=c=>[c.x+Math.cos(c.yaw)*1.7+Math.sin(c.yaw)*-2.9,c.z-Math.sin(c.yaw)*1.7+Math.cos(c.yaw)*-2.9];
function resSay(s){toast('Recovery',s);HINT.t=4.4;}
function updateRescue(dt,live){
  const c=RES.car;if(live&&dt&&c){RES.t+=dt;const far=Math.hypot(P.pos.x-c.x,P.pos.z-c.z);
    if(['come','out','walk','work'].includes(RES.st)&&(AB.bike>=0||far>RES.len+90&&RES.st==='come'||far>40&&RES.st!=='come')){tell('recovery',['Looks like you got going without us. No charge.']);if(c.out){RES.st='back';}else RES.st='off';RES.t=0;c.v=Math.max(c.v,2);}
    else if(RES.st==='come'){let lim=17;const left=RES.len-RES.d;lim=Math.min(lim,Math.sqrt(Math.max(0,5.2*left)));const fx=-Math.sin(c.yaw),fz=-Math.cos(c.yaw);
      for(const v of traffic){if(!v.on)continue;const dx=v.mesh.position.x-c.x,dz=v.mesh.position.z-c.z,al=dx*fx+dz*fz;if(al>0&&al<34&&Math.abs(dx*fz-dz*fx)<2.1)lim=Math.min(lim,Math.max(0,v.speed+(al-v.halfLen-7)*.5));}
      c.v+=clamp(lim-c.v,-7*dt,2.8*dt);RES.d+=c.v*dt;const q=alongPath(RES.d);c.x=q[0];c.z=q[2];c.y=lerp(c.y,surfaceH(c.x,c.z,q[1]),1-Math.exp(-dt*9));let d=Math.atan2(-q[3],-q[4])-c.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));c.yaw+=d*Math.min(1,dt*5);
      RES.block=c.v<.4?RES.block+dt:0;if(left<.25||RES.block>4&&left<60||RES.t>70){RES.st='out';RES.t=0;c.v=0;}}
    else if(RES.st==='out'){if(RES.t>1){c.out=true;[c.ox,c.oz]=cabDoor(c);RES.st='walk';RES.t=0;resSay('"Evening. Let\'s have a look at her, then."'.replace('Evening',greeting()));}}
    else if(RES.st==='walk'){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),a=[P.pos.x-fz*1.0,P.pos.z+fx*1.0],b=[P.pos.x+fz*1.0,P.pos.z-fx*1.0],t=Math.hypot(a[0]-c.ox,a[1]-c.oz)<Math.hypot(b[0]-c.ox,b[1]-c.oz)?a:b;
      if(walkTo(c,t[0],t[1],dt*1.6)||RES.t>24){c.walk=false;RES.st='work';RES.t=0;RES.tap=0;}}
    else if(RES.st==='work'){c.oyaw=turn_(c.oyaw,Math.atan2(-(P.pos.x-c.ox),-(P.pos.z-c.oz)),1-Math.exp(-dt*6));if((RES.tap-=dt)<0){RES.tap=.55+Math.random()*.7;sfxAt('step-wood',.8,P.pos.x,P.pos.y+.6,P.pos.z);}
      if(RES.t>5.5){const dead=P.dmg>=100,rough=P.dmg>60,dry=P.fuel<50;P.cash-=40;ledger('Recovery truck',-40);P.fuel=Math.max(P.fuel,50);P.dmg=Math.min(P.dmg,60);
        if(CPK.bikeIn||!RES.path.on&&!courtAt(P.pos.x,P.pos.z)&&!nearPad(P.pos.x,P.pos.z,20))blackout(()=>{const e=RES.path.pts[RES.path.pts.length-1],q=[c.x-Math.sin(c.yaw)*7.4,c.z-Math.cos(c.yaw)*7.4];P.pos.set(q[0],surfaceH(q[0],q[1],e[1]),q[1]);P.yaw=c.yaw;P.v=0;if(P.foot){FT.x=q[0]+Math.cos(c.yaw)*1.3;FT.z=q[1]-Math.sin(c.yaw)*1.3;FT.y=undefined;}});
        resSay(dead?'"She\'s running, but only just. Get her to a garage."':rough?'"That\'ll hold for now. Get a garage to look at it."':dry?'"Half a tank in there for you. Mind how you go."':'"Nothing wrong with her that I can see. Off you go."');note('Bank','£40 · Recovery truck');RES.st='back';RES.t=-1.2;}}
    else if(RES.st==='back'){if(RES.t>0){const[x,z]=cabDoor(c);if(walkTo(c,x,z,dt*1.6)||RES.t>24){c.out=false;RES.st='off';RES.t=0;c.v=0;}}}
    else if(RES.st==='off'&&RES.t>1.2){c.v=Math.min(15,c.v+2.6*dt);const r=roadAt(c.x,c.z,c.y);let tx=-Math.sin(c.yaw),tz=-Math.cos(c.yaw),px=c.x+tx*14,pz=c.z+tz*14;if(r&&r.d<30){const s=Math.sign(tx*r.tx+tz*r.tz)||1,q=roadPointAt(r.r,lerp(r.r.pts[r.i-1].s,r.r.pts[r.i].s,r.t)+s*15),o=(LANES[r.r.cls]||[2.3])[0];px=q.x+q.tz*s*o;pz=q.z-q.tx*s*o;}
      /* round the bike, not over it */
      {const dx=P.pos.x-c.x,dz=P.pos.z-c.z,al=dx*tx+dz*tz,la=dx*tz-dz*tx;if(al>0&&al<17&&Math.abs(la)<3){px=c.x+tx*12-tz*(la>-1.2?3.4:-3.4);pz=c.z+tz*12+tx*(la>-1.2?3.4:-3.4);c.v=Math.min(c.v,3.5);}}
      let d=Math.atan2(-(px-c.x),-(pz-c.z))-c.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));c.yaw+=clamp(d,-.9*dt,.9*dt)*Math.min(1,c.v/3);c.x-=Math.sin(c.yaw)*c.v*dt;c.z-=Math.cos(c.yaw)*c.v*dt;c.y=lerp(c.y,surfaceH(c.x,c.z,c.y),1-Math.exp(-dt*9));
      if(RES.t>28||Math.hypot(c.x-bodyX(),c.z-bodyZ())>220){RES.st=null;RES.car=null;}}}
  drawTow('me',RES.car,dt);for(const[id,m]of COOP.mates)drawTow(id,m.s.tow,dt);for(const id of TOWS.keys())if(id!=='me'&&!COOP.mates.has(id))drawTow(id,null,dt);
}
