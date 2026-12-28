/* ---------- seeing yourself from behind: V, on foot or on the bike ----------
   The game goes on being played from your own eyes: every frame rig is put there first, and only at the very end, when
   everything that wants to know where your eyes are has asked, is it pulled back over your shoulder. So anything that
   moves your eyes somewhere of its own (a seat, a ride, a laptop, a workbench) simply wins, and you're back in
   first person until it lets go.
   MYSELF.walk is swapped for a whole figure, head and all, while it lasts, so that whatever hangs parcels, lanterns
   and backpacks on you hangs them on that. On the bike it's the one you see parked, with somebody on it (V3.seat).
   No map and no instruments while you're out there: that's the price of the view. */
const V3={on:false,k:0,me:null,fp:null,key:'',yaw:0,d:0,x:0,z:0,ok:false,seat:null,sKey:'',ride:false,rk:0,cy:0};
try{V3.on=localStorage.getItem('lm-third')==='1';}catch(_){}
const v3Can=()=>P.foot&&started&&!CLUB.dance&&!CINE.sit&&!DMR.on&&!TKV.on&&!SHF.work&&!SK.on&&!SK.held&&!SK.lift&&!SLD.held&&!SLD.on&&HO.me<0&&!HOLD.on&&!NPAD.on&&!NPAD.g?.visible&&!CAM.on&&!CAM.self&&!LT.on&&!zoomHeld&&!FNT.on&&!snek.on;
function v3Swap(on){const M=MYSELF;if(!M)return;
  if(on){const key=LOOK.join()+COOP.col;if(V3.key!==key){const kit=courierKit(LOOK,BIKECOLS[COOP.col][1]);if(V3.me){const o=V3.me.kit;dressCourier(V3.me,kit);o.dispose();}else{V3.me=makeCourier({kit,seed:0});V3.me.seed=0;scene.add(V3.me.g);}V3.key=key;V3.me.g.scale.setScalar(cbTall(LOOK));}
    if(M.walk!==V3.me){V3.fp=M.walk;V3.fp.g.visible=false;M.walk=V3.me;V3.me.tm=undefined;V3.yaw=FT.yaw;V3.x=FT.x;V3.z=FT.z;}}
  else if(V3.me&&M.walk===V3.me){M.walk=V3.fp;V3.me.g.visible=false;V3.fp.tm=undefined;V3.fp.sit=V3.fp.lie=0;}}
/* the clothes you see from inside belong to the other one */
{const f=dressMyself;dressMyself=function(){const was=V3.me&&MYSELF&&MYSELF.walk===V3.me;if(was)v3Swap(false);f();if(was)v3Swap(true);};}
{const f=updateMyself;updateMyself=function(dt){v3Swap(!!V3.mt||V3.ok&&V3.k>.02);f(dt);const c=V3.me;if(!c||!MYSELF||MYSELF.walk!==c)return;
  /* you face the way you're going, and stay facing it when you stop, so you can walk the camera round and look */
  const dx=FT.x-V3.x,dz=FT.z-V3.z,d=Math.hypot(dx,dz);V3.x=FT.x;V3.z=FT.z;
  if((MYSELF.amp||0)>.12&&d>.002&&d<1)V3.want=Math.atan2(-dx,-dz);else if(P.job&&P.job.at==='hand')V3.want=FT.yaw;
  if(COOP.waveT>0||V3.want===undefined)V3.want=FT.yaw;
  const q=Math.atan2(Math.sin(V3.want-V3.yaw),Math.cos(V3.want-V3.yaw));V3.yaw+=q*Math.min(1,dt*11);
  c.g.position.set(FT.x,(FT.y||0)+(FT.hop||0)+.01,FT.z);c.g.rotation.y=V3.yaw;packShow(c,'me3',FT.x,FT.z);};}
{const f=courierWalk;courierWalk=function(c,ph,amp,wave){if(c===V3.me)c.back=false;return f(c,ph,amp,wave);};}
/* is there a wall there? Posts, railings and other thin things don't count: the camera would only jump about */
function v3Wall(x,z,y){const l=CG.get(Math.floor(x/CGS)+','+Math.floor(z/CGS));if(!l)return false;
  for(const c of l){if(c.y0!==undefined&&(y<c.y0||y>c.y1))continue;const dx=x-c.x,dz=z-c.z;
    if(c.t===0){if(c.r>.6&&dx*dx+dz*dz<(c.r+.15)**2)return true;continue;}
    if(Math.min(c.hw,c.hd)<.45||Math.max(c.hw,c.hd)<1.2)continue;const u=dx*c.co-dz*c.si,v=dx*c.si+dz*c.co;if(Math.abs(u)<c.hw+.15&&Math.abs(v)<c.hd+.15)return true;}
  return false;}
const _v3L=[];
/* how far back there's room for: x, y, z is over your shoulder, f which way you're looking */
function v3Room(x,y,z,fx,fy,fz,max){const B=HM.cur,S=B?null:P.inside,fl=FT.y||0;let L=null,lx=0,lz=0;
  if(B&&B.levels&&B.levels[HM.lv]){L=B.levels[HM.lv];[lx,lz]=toLocal(B,FT.x,FT.z);}
  let r=.3;for(;r<max;r+=.1){const X=x-fx*r,Y=y-fy*r,Z=z-fz*r;
    if(Y<fl+.25&&Y<surfaceH(X,Z,fl)+.25)break;
    if(B){if(L){const[a,q]=toLocal(B,X,Z);if(L.ok&&!L.ok(a,q)||Y>B.y+L.y+(L.ch||2.5)-.15)break;}continue;}
    if(S){if(Y>fl+2.6||shellAt(X,Z)!==S)break;continue;}
    if(shellAt(X,Z)||v3Wall(X,Z,Y))break;}
  return r-.1;}
/* ---- on a horse, on skis, in a boat: whatever's carrying you has put your eyes and your body where they belong; the camera only hangs back from there.
   V3.mt: 'horse', 'ski' or 'boat' while it does */
V3.mt='';V3.mk=0;
const v3What=()=>!P.foot||!started||P.inside||CAM.on||CAM.self||HOLD.on||NPAD.on||LT.on||zoomHeld||FNT.on||snek.on||PACT.o||CINE.sit||DMR.on||SHF.work?'':HO.me>=0?HO.from?'':'horse':SK.held&&SK.kit>=0?'ski':TKV.on&&TKV.on.k==='b'&&!TKV.on.b.cap&&TKV.on.t>1?'boat':'';
function v3Mount(dt){const m=v3What(),on=!!m&&V3.on;
  if(!on&&V3.mk<=0||!m){if(V3.mt){V3.mt='';V3.mk=0;V3.md=0;V3.mg=null;if(V3.me)V3.me.g.scale.setScalar(cbTall(LOOK));}return false;}
  if(!V3.mt){V3.mt=m;V3.mcy=rig.rotation.y+head.rotation.y;V3.md=0;return true;}      /* a moment for the whole figure to take its place */
  V3.mt=m;V3.mk=clamp(V3.mk+(on?1:-1)*dt*3.5,0,1);if(!MYSELF||MYSELF.walk!==V3.me)return true;
  const k=smooth(0,1,V3.mk),want=rig.rotation.y+head.rotation.y,v=m==='horse'?Math.abs(HSS[HO.me].v):m==='ski'?SK.v:3,big=m==='horse'?4.0:m==='ski'?3.6:4.4,max=big+clamp(v/16,0,1)*1.1,dy=Math.atan2(Math.sin(want-V3.mcy),Math.cos(want-V3.mcy));
  V3.mcy+=dy*Math.min(1,dt*(Math.abs(head.rotation.y)>.03?13:6));const pt=clamp(head.rotation.x-(m==='boat'?.10:.03),-.95,.35),cp=Math.cos(pt),fx=-Math.sin(V3.mcy)*cp,fy=Math.sin(pt),fz=-Math.cos(V3.mcy)*cp,X=rig.position.x,Y=rig.position.y+(m==='boat'?.25:.10),Z=rig.position.z,fl=m==='boat'?TKV.on.b.y-.1:undefined;
  let r=.6;for(;r<max;r+=.15){const x=X-fx*r,y=Y-fy*r,z=Z-fz*r;if(y<Math.max(surfaceH(x,z,Y),fl??-1e9)+.35||v3Wall(x,z,y))break;}r=Math.max(.6,r-.15);
  V3.md=r<V3.md?r:lerp(V3.md,r,Math.min(1,dt*5));const d=V3.md*k,H0=rig.position.y;rig.position.set(X-fx*d,lerp(H0,Y,k)-fy*d,Z-fz*d);rig.rotation.y=V3.mcy;leanG.rotation.set(0,0,0);head.rotation.set(pt,0,0);V3.me.g.visible=d>.7&&(m!=='boat'||!TKV.on.b.cap);return true;}
function v3Eye(dt){const M=MYSELF;
  /* your eyes are where they always are on foot, or something else is using them */
  if(v3Mount(dt))return;
  V3.ok=v3Can()&&!paused?Math.hypot(rig.position.x-FT.x,rig.position.z-FT.z)<.12&&Math.abs(rig.position.y-(FT.y||0)-(FT.hop||0)-1.65)<.25:V3.ok&&v3Can();
  if(!V3.ok)V3.k=0;else V3.k=clamp(V3.k+(V3.on?1:-1)*dt*4.5,0,1);
  if(V3.k<=0||!V3.me||!M||M.walk!==V3.me){V3.d=0;if(M&&V3.me&&M.walk===V3.me&&!V3.ok)V3.me.g.visible=false;return;}
  const k=smooth(0,1,V3.k),cp=Math.cos(FT.pitch),fx=-Math.sin(FT.yaw)*cp,fy=Math.sin(FT.pitch),fz=-Math.cos(FT.yaw)*cp,rx=Math.cos(FT.yaw),rz=-Math.sin(FT.yaw);
  let sx=P.inside?.24:.38;const y=(FT.y||0)+(FT.hop||0)*.8+1.56;if(!P.inside&&v3Wall(FT.x+rx*sx,FT.z+rz*sx,y))sx=0;
  const X=FT.x+rx*sx*k,Z=FT.z+rz*sx*k,want=v3Room(X,y,Z,fx,fy,fz,P.inside?2.2:2.9);
  /* in at once when something's in the way, out again gently */
  V3.d=want<V3.d?want:lerp(V3.d,want,Math.min(1,dt*6));const d=V3.d*k;
  rig.position.set(X-fx*d,lerp(rig.position.y,y,k)-fy*d,Z-fz*d);M.walk.g.visible=d>.62;}
/* ---- on the bike ---- */
/* the menu: your bike with you on it, turning slowly */const v3Menu=()=>!started&&typeof MENU!=='undefined'&&MENU.ready&&!P.foot&&!!OWNBIKE&&!!MYSELF;
const v3CanRide=()=>!P.foot&&started&&!CLUB.dance&&!CINE.sit&&!DMR.on&&!TKV.on&&!HOLD.on&&!NPAD.on&&!CAM.on&&!CAM.self&&!LT.on&&!LWT.on&&!CHK.near&&!zoomHeld&&!FNT.on&&!snek.on&&!!OWNBIKE&&!!MYSELF;
function v3Ride(dt){const pk=OWNBIKE&&OWNBIKE.pk,menu=v3Menu(),can=menu||v3CanRide()&&Math.hypot(rig.position.x-P.pos.x,rig.position.z-P.pos.z)<.6;
  V3.rk=menu?1:can?clamp(V3.rk+(V3.on&&started?1:-1)*dt*3.5,0,1):0;const on=V3.rk>0;if(on!==V3.ride||pk!==V3.pk){V3.ride=on;V3.pk=pk;V3.cy=P.yaw+(menu?2.2:lookYaw);if(pk){for(const h of pk.hands||[])h.visible=on;if(pk.standMesh)pk.standMesh.visible=!on;if(!on)pk.steer.rotation.y=0;}if(V3.seat)V3.seat.g.visible=on;}
  if(!on)return;
  const key=LOOK.join()+COOP.col;if(V3.sKey!==key){const kit=courierKit(LOOK,BIKECOLS[COOP.col][1]);if(V3.seat){const o=V3.seat.kit;dressCourier(V3.seat,kit);o.dispose();}else{V3.seat=makeCourier({kit,seed:0});parked.add(V3.seat.g);V3.seat.g.traverse(o=>{if(o.isMesh)o.castShadow=GFX.q>=2;});}V3.sKey=key;}
  const c=V3.seat,k=smooth(0,1,V3.rk);c.g.visible=true;bike.visible=false;parked.visible=true;
  c.bag.visible=!packOf(LOOK).none;windOn(c,P.v);courierRide(c,pk,dt,P.v<.6&&!(P.rev>.1),false);
  parked.position.copy(P.pos);parked.rotation.set(P.pitch||0,P.yaw,restLean(c,pk)-P.lean,'YXZ');
  const a=(P.v-(P.rev||0))*dt/pk.R;pk.front.rotation.x-=a;pk.rear.rotation.x-=a;pk.steer.rotation.y=-(P.steer||0)*(.08+.22*Math.max(0,1-P.v/18));
  /* behind and a little above, a moment later than you into every bend, and further back the faster you go */
  if(menu)V3.cy+=dt*.09;const want=menu?V3.cy:P.yaw+lookYaw,dy=Math.atan2(Math.sin(want-V3.cy),Math.cos(want-V3.cy));V3.cy+=dy*Math.min(1,dt*(Math.abs(lookYaw)>.02?14:6.5));
  const pt=clamp(lookPitch-.13,-.9,.35),cp=Math.cos(pt),fx=-Math.sin(V3.cy)*cp,fy=Math.sin(pt),fz=-Math.cos(V3.cy)*cp,y=P.pos.y+1.42,max=menu?3.6:lerp(3.5,4.7,clamp(P.v/45,0,1));
  const cars=traffic.filter(v=>v.on&&Math.hypot(v.mesh.position.x-P.pos.x,v.mesh.position.z-P.pos.z)<14),inCar=(X,Z)=>cars.some(v=>{const m=v.mesh,dx=X-m.position.x,dz=Z-m.position.z,s=Math.sin(m.rotation.y),q=Math.cos(m.rotation.y);return Math.abs(dx*q-dz*s)<1.3&&Math.abs(dx*s+dz*q)<(v.len||4.6)/2+.4;});
  let r=.6;for(;r<max;r+=.15){const X=P.pos.x-fx*r,Y=y-fy*r,Z=P.pos.z-fz*r;if(inCar(X,Z)||Y<surfaceH(X,Z,P.pos.y)+.3||v3Wall(X,Z,Y))break;}r=Math.max(.6,r-.15);
  V3.rd=r<(V3.rd||0)?r:lerp(V3.rd||0,r,Math.min(1,dt*5));const d=V3.rd*k;
  const sx=menu&&innerWidth>760?-.95*d/3.6:0;   /* on the menu it stands to the right of the words */
  rig.position.set(lerp(rig.position.x,P.pos.x-fx*d,k)+Math.cos(V3.cy)*sx,lerp(rig.position.y,y-fy*d,k)-(menu?.42:0),lerp(rig.position.z,P.pos.z-fz*d,k)-Math.sin(V3.cy)*sx);rig.rotation.y=V3.cy;leanG.rotation.set(0,0,0);head.rotation.set(pt,0,0);}
{const f=v3Eye;v3Eye=function(dt){f(dt);v3Ride(dt);};}
addEventListener('keydown',e=>{if(e.repeat||!started||paused||boardOpen||phoneOpen||e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;if(gameKey(e)!=='v'||CLUB.dance||CAM.on)return;
  if(!(P.foot?v3Can()||v3What():v3CanRide())){toast('Not from here','V is for when you\'re walking, riding, skiing or in a boat');return;}
  V3.on=!V3.on;try{localStorage.setItem('lm-third',V3.on?'1':'0');}catch(_){}});
