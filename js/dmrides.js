/* ================= riding, and the two big ones =================
   A ride is an object in DMP.rides, at the place that's its number to the others (never change those):
     n seats; seat(i,o) puts where seat i is now into o.p and o.q (its base: 0.475 under the cushion, facing -z)
     spot(x,z,y) -> {seat, say} when you're where you'd get on; seat is missing if you can't just now
     off(i) -> [x,z,yaw] or null if you can't get off just now; tick(t,dt,live); folk(t) the other people on it
     pose(c,i) how a body sits there; say(on) the line at the bottom; out(), heard(a) more numbers for the others; drive(on,dt,live) if you steer it
   DMR.on is you on one: {R, seat, t, look, lookP}. */
const fest_DMK={HORIZON:.25},_dmO1={p:new THREE.Vector3(),q:new THREE.Quaternion()},_dmV1=new THREE.Vector3(),_dmV2=new THREE.Vector3(),_dmQ1=new THREE.Quaternion(),_dmEu=new THREE.Euler(0,0,0,'YXZ'),_dmYa=new THREE.Vector3(0,1,0),_dmM1=new THREE.Matrix4();
const dmSeatO=()=>({p:new THREE.Vector3(),q:new THREE.Quaternion()});
/* who has a seat: you, or a mate */
const dmTaken=(id,i)=>DMR.on&&DMR.on.R.id===id&&DMR.on.seat===i||[...COOP.mates.values()].some(m=>m.s.foot&&m.s.dm&&m.s.dm.r===id&&m.s.dm.i===i);
/* how much nearer a seat counts as being, because your mate's in the one beside it */
const dmPal=(id,i)=>[...COOP.mates.values()].some(m=>m.s.foot&&m.s.dm&&m.s.dm.r===id&&m.s.dm.i===(i^1))?3:0;
function dmOn(R,seat){if(P.job&&P.job.at==='hand'){toast('Put the parcel down first');return;}const c=camera.getWorldPosition(_dmV1);if(CINE.sit)CINE.sit=null;
  DMR.on={R,seat,t:0,look:0,lookP:0,sy:FT.yaw,sp:FT.pitch,up:0,b:{x:c.x-DMP.X,y:c.y-DMP.Y,z:c.z-DMP.Z,yaw:FT.yaw,pitch:FT.pitch}};FT.hop=0;keys['e']=false;sfx('lift-seat',.6);if(!SFX['lift-seat'])sfx('step-wood',.5);if(R.got)R.got(seat);}
function dmOff(quiet){const o=DMR.on;if(!o)return false;const q=o.R.off(o.seat);if(!q){if(!quiet)toast(o.R.stay||'Not while it\'s moving','It\'ll stop soon enough');return false;}
  dmLeave();const[x,z]=dmW(q[0],q[1]);FT.x=x;FT.z=z;FT.yaw=q[2]??FT.yaw;FT.pitch=0;FT.y=surfaceH(x,z,DMP.Y+(q[3]??2));DMR.land={p:rig.position.clone(),t:0,yaw:rig.rotation.y+head.rotation.y,to:FT.yaw,pitch:head.rotation.x+leanG.rotation.x};sfx('step-wood',.4);if(o.R.left)o.R.left(o);return true;}
/* off it without any ceremony: somebody's put you somewhere else, or you're off properly */
function dmLeave(){const o=DMR.on;if(!o)return;DMR.on=null;rig.rotation.x=rig.rotation.z=0;leanG.rotation.set(0,0,0);if(MYSELF){dmrdLetGo(MYSELF.walk);MYSELF.walk.torso.visible=true;MYSELF.walk.sit=false;MYSELF.walk.g.rotation.set(0,FT.yaw,0);}if(o.R.gone)o.R.gone(o);}
/* hands: on the bar, up in the air, on a wheel or round a pole */
const DMHANDS={bar:[.16,.74,-.40],up:[.27,1.50,-.40],wheel:[.15,.82,-.42],pole:[.03,1.0,-.53],rail:[.34,.86,-.16]};
function dmArms(c,k,u){const A=DMHANDS[k],B=DMHANDS.up,w=.03*Math.sin(FX.time.value*6+c.seed);for(const i of[0,1]){const s=i?1:-1,p=c.pole||(c.pole=_V(0,0,0));c.wr[i].set(s*lerp(A[0],B[0]+w,u),lerp(A[1]+(k==='pole'&&i?.14:0),B[1]+w,u),lerp(A[2],B[2],u));p.set(s*.8,-.5+.3*u,.5);c.mitt[i].visible=true;courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0]*(c.fp?1.12:1.05),ARM[1]*(c.fp?1.12:1.05),p,c.j));}}
const _dmGp=new THREE.Vector3(),_dmGa=new THREE.Vector3();
/* legs either side of something, feet on rests: for the horses */
function dmAstride(c){courierSit(c);courierTrunk(c,0,.50,.04,-.02,0,0);for(const i of[0,1]){const s=i?1:-1;c.an[i].set(s*.33,.08,-.12);c.boot[i].rotation.set(.15,-s*.2,0,'YXZ');}c.skA=3;courierLegs(c,.9);}
function dmPose(c,R,i,up){/* no bag on your back in a seat this size */c.rideT=performance.now();if(c.bag)c.bag.visible=false;dmrdLetGo(c);if(R.pose)R.pose(c,i,up);else{courierSit(c);/* round the bar, wherever this one has it: [how far apart, how high, how far in front] */const q=R.grip&&(up||0)<.3&&R.grip(i);if(q)for(const k of[0,1]){const s=k?1:-1;dmrdHold(c,k,_dmGp.set(s*q[0],q[1],q[2]),_dmGa.set(-s,0,0));}else dmArms(c,R.hands||'bar',up||0);}}
/* nobody jumps the queue: if you or a mate are waiting at x,z (within r) when car R comes round to the start of another go, it comes in empty, and stays that way till it's back */
const dmAbout=(x,z,r)=>P.foot&&!P.inside&&Math.hypot(dmLX()-x,dmLZ()-z)<r||[...COOP.mates.values()].some(m=>m.s.foot&&Math.hypot(m.fx-DMP.X-x,m.fz-DMP.Z-z)<r);
function dmQueue(R,id,x,z,r){if(R.qt===R.trip)return;const was=R.qt;R.qt=R.trip;if(was!==undefined&&dmAbout(x,z,r))R.fr=R.trip;}
const dmFirst=R=>R.fr===R.trip;
/* where you'd get on, of all of them */
function dmRideSpot(){if(!P.foot||P.inside||CINE.sit||DMR.land&&DMR.land.t<.4)return null;const x=dmLX(),z=dmLZ(),y=(FT.y||0)-DMP.Y;for(const R of DMP.rides){if(!R||!R.spot||Math.abs(x-R.x)>R.r||Math.abs(z-R.z)>R.r)continue;const s=R.spot(x,z,y);if(s)return Object.assign(s,{R});}return null;}

Object.assign(DMR,{
  prompt(pr,live){if(!live||!P.foot)return pr;const o=DMR.on;if(o){const s=o.R.say?o.R.say(o):undefined;return s!==undefined?s:o.R.off(o.seat)?'E: Get off':'';}if(!DMP.near)return pr;
    const q=DMP.show;if(q)return q.say||'';const r=dmRideSpot();if(r){if(!dmTicket())return'Day tickets are sold at the gate';return r.say;}const s=dmSpot();return s?s[0]:pr;},
  use(){const o=DMR.on;if(o){if(o.t>1&&o.R.off(o.seat))dmOff();return true;}if(!DMP.near||!P.foot)return false;if(DMP.show)return true;
    const r=dmRideSpot();if(r){if(!dmTicket())toast('Day tickets are sold at the gate','£'+DMP.price+' for every ride');else if(r.seat>=0)dmOn(r.R,r.seat);return true;}const s=dmSpot();if(s){s[1]();return true;}return false;},
  b(){if(DMP.show&&DMP.show.quit){DMP.show.quit();return true;}if(!DMR.on)return false;dmOff();return true;},
  out(){const o=DMR.on,s={};if(o){s.r=[o.R.id,o.seat,o.up>.5?1:0];if(o.R.out)s.r.push(...o.R.out(o));}if(DMP.hold)s.h=['cone','floss','apple'].indexOf(DMP.hold.k)+1;if(DMP.treat)s.t=DMP.treat;if(DMP.toy>=0)s.y=DMP.toy;if(DMP.said)s.s=DMP.said;return Object.keys(s).length?s:null;},
  heard(q){if(!q||typeof q!=='object')return null;const o={r:-1,i:0,h:num(q.h,0,3,0)|0,y:q.y===undefined?-1:num(q.y,-1,99,-1)|0,a:null,s:null};if(Array.isArray(q.r)){const R=DMP.rides[q.r[0]];if(R&&Number.isInteger(q.r[1])&&q.r[1]>=0&&q.r[1]<R.n){o.r=R.id;o.i=q.r[1];o.up=q.r[2]?1:0;if(R.heard)o.a=R.heard(q.r.slice(3));}}
    if(Array.isArray(q.t)&&num(q.t[0],0,1e7,0)&&Number.isInteger(q.t[1])){const k=q.t[0]+'/'+q.t[1];if(DMP.treated!==k){DMP.treated=k;if(Math.abs(q.t[0]-W.day*24-W.hour)<30&&!dmTicket()){DMP.until=q.t[0];note('Festamar','You\'ve been bought a day ticket. Every ride\'s yours');}}}
    if(q.s)o.s=q.s;return o;},
  tick(dt,live){const x=dmLX(),z=dmLZ(),d=Math.hypot(Math.max(0,Math.abs(x)-DMP.W),Math.max(0,Math.abs(z)-DMP.D)),on=d<3400&&!DMP.left,near=on&&d<420;
    if(DMP.far.visible!==on)DMP.far.visible=on;if(DMP.nr.visible!==near)DMP.nr.visible=near;if(DMP.near!==near){DMP.near=near;if(!near&&DMP.quiet)DMP.quiet();}
    if(!on){DMP.got=false;if(DMR.on)dmLeave();return;}
    if(DMSH.k!==DMP.signN)dmSignMesh();if(DMP.lamps.length!==DMP.lampN)dmPaint();if(DMP.bulbs.length!==DMP.bulbN){DMP.bulbN=DMP.bulbs.length;if(DMP.bulbM){DMP.far.remove(DMP.bulbM);DMP.bulbM.geometry.dispose();}DMP.far.add(DMP.bulbM=dmBulbMesh(DMP.bulbs));}
    dmBulbM.uniforms.px.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));
    const t=TT(),o=DMR.on;if((o||[...COOP.mates.values()].some(m=>m.s.dm&&m.s.dm.r>=0))&&keys['t'])keys['t']=false;
    if(o&&(!P.foot||P.inside||SK.held||SLD.held||Math.hypot(FT.x-o.fx,FT.z-o.fz)>3))dmLeave();
    for(const R of DMP.rides)if(R&&R.tick&&(near||R.big))R.tick(t,dt,live,near);
    /* once you're in, stay as long as you like */if(d>0||z<-175)DMP.got=false;else if(P.foot&&DMP.until>W.day*24+W.hour)DMP.got=true;
    if(near){for(const f of DMP.ticks)f(t,dt,live);}
    dmMates(dt);if(DMR.on)dmCarry(DMR.on,dt,live);
    else if(DMR.land){const L=DMR.land,k=smooth(0,.75,L.t+=dt);if(k<1&&P.foot){rig.position.lerpVectors(L.p,_dmV1.copy(rig.position),k);rig.rotation.y=turn_(L.yaw,FT.yaw,k);if(L.t<.7)head.rotation.x=lerp(L.pitch,FT.pitch,k);}else DMR.land=null;}
    if(near)dmPeople(t,dt);if(DMP.last)DMP.last(t,dt,live,near);}});
/* you, on a ride: your eyes, your body, and where the rest of the game thinks you are */
function dmCarry(o,dt,live){const R=o.R,w=MYSELF&&MYSELF.walk;if(!R)return;o.t+=dt;
  const dy=FT.yaw-o.sy,dp=FT.pitch-o.sp;if(o.fx!==undefined){if(R.stand){o.yw+=dy;o.look=0;}else o.look=clamp(o.look+dy,-1.72,1.72);o.lookP=clamp(o.lookP+dp,-1.1,1.0);}
  if(R.drive)R.drive(o,dt,live);const up=live&&keys[' ']&&R.hands!=='wheel'&&!phoneOpen?1:0;o.up+=(up-o.up)*Math.min(1,dt*7);
  R.seat(o.seat,_dmO1);const p=_dmO1.p,q=_dmO1.q,k=smooth(0,1,o.t/1.0);_dmEu.setFromQuaternion(q,'YXZ');const yaw=_dmEu.y,pitch=_dmEu.x,roll=_dmEu.z*(W.horizon?fest_DMK.HORIZON:.55+.45*VIEWK.k);
  _dmV1.set(0,R.eyeY||1.17,R.eyeZ||-.10).applyQuaternion(q).add(p);const b=o.b;if(k<1)_dmV1.set(lerp(b.x,_dmV1.x,k),lerp(b.y,_dmV1.y,k)+.22*Math.sin(k*Math.PI),lerp(b.z,_dmV1.z,k));
  if(R.shake&&live){const s=R.shake(o)*VIEWK.k,T=FX.time.value;_dmV1.y+=s*(Math.sin(T*47)*.6+Math.sin(T*31)*.4);}
  rig.position.set(_dmV1.x+DMP.X,_dmV1.y+DMP.Y,_dmV1.z+DMP.Z);rig.rotation.y=k<1?turn_(b.yaw,yaw,k):yaw;leanG.rotation.x=pitch*k;leanG.rotation.z=roll*k;head.rotation.set(o.lookP+(k<1?b.pitch*(1-k):0),o.look,0);
  if(R.fov){camera.fov+=R.fov(o)*VIEWK.k;camera.updateProjectionMatrix();}
  if(w){w.sit=w.lie=0;/* looking right round, you'd be looking down your own collar */w.torso.visible=Math.abs(o.look)<1.75;dmPose(w,R,o.seat,o.up);w.g.position.set(p.x+DMP.X,p.y+DMP.Y,p.z+DMP.Z);w.g.quaternion.copy(q);w.g.visible=k>.5;}
  FT.x=o.fx=p.x+DMP.X;FT.z=o.fz=p.z+DMP.Z;FT.y=p.y+DMP.Y;FT.yaw=o.sy=yaw+o.look;FT.pitch=o.sp=o.lookP;FT.hop=0;FT.held=!!keys[' '];}
/* mates on a ride: the clock says where */
function dmMates(dt){for(const m of COOP.mates.values()){const s=m.s.foot&&m.s.dm,c=m.walk;if(!s||s.r<0){if(m.dmR){m.dmR=null;dmrdLetGo(c);c.g.rotation.set(0,m.fyaw,0);}continue;}const R=DMP.rides[s.r];if(!R)continue;if(R.mate)R.mate(m,s,dt);
    R.seat(s.i,_dmO1);if(m.dmR!==R){m.dmR=R;m.dmK=0;m.dmF=[m.fx-DMP.X,m.fy-DMP.Y,m.fz-DMP.Z];m.dmUp=0;}m.dmK=Math.min(1,m.dmK+dt/.9);m.dmUp+=((s.up||0)-m.dmUp)*Math.min(1,dt*7);const k=smooth(0,1,m.dmK),F=m.dmF;c.sit=c.lie=0;dmPose(c,R,s.i,m.dmUp);if(m.wv>0&&c.head){c.wr[1].set(.42+.08*Math.sin(FX.time.value*9),1.45,-.12);courierArm(c,1,bend(c.sho[1],c.wr[1],ARM[0],ARM[1],c.pole.set(.9,-.3,.2),c.j));}
    c.g.position.set(lerp(F[0],_dmO1.p.x,k)+DMP.X,lerp(F[1],_dmO1.p.y,k)+DMP.Y,lerp(F[2],_dmO1.p.z,k)+DMP.Z);c.g.quaternion.copy(_dmO1.q);m.fx=c.g.position.x;m.fy=c.g.position.y;m.fz=c.g.position.z;_dmEu.setFromQuaternion(_dmO1.q,'YXZ');m.fyaw=_dmEu.y;}}

/* ================= track: a line through the air, how it leans, and how fast you go along it =================
   pts [[x,z,y],...], a closed loop, smoothed as it's followed. o: {ds, start, zones:[{a,b,k:'chain'|'stop'|'tyre',v,dec}], fa, fb friction, bank, lean limit}
   T.at(s,o) position o.p and attitude o.q; T.S(t) how far round after t seconds from standing at start; T.time for a lap; T.v(s) */
function dmTrack(pts,o){const n=pts.length,raw=[],K=24;const B=(a,b,c,d,t)=>{const u=1-t;return(u*u*u*a+(3*t*t*t-6*t*t+4)*b+(-3*t*t*t+3*t*t+3*t+1)*c+t*t*t*d)/6;};
  for(let i=0;i<n;i++)for(let k=0;k<K;k++){const t=k/K,q=j=>pts[(i+j+n)%n];raw.push([0,1,2].map(a=>B(q(-1)[a],q(0)[a],q(1)[a],q(2)[a],t)));}
  let L=0;const cum=[0];for(let i=0;i<raw.length;i++){const a=raw[i],b=raw[(i+1)%raw.length];L+=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);cum.push(L);}
  const N=Math.round(L/(o.ds||.5)),ds=L/N,X=new Float64Array(N),Y=new Float64Array(N),Z=new Float64Array(N);let j=0;for(let i=0;i<N;i++){const s=i*ds;while(cum[j+1]<s)j++;const a=raw[j],b=raw[(j+1)%raw.length],t=(s-cum[j])/(cum[j+1]-cum[j]);X[i]=lerp(a[0],b[0],t);Z[i]=lerp(a[1],b[1],t);Y[i]=lerp(a[2],b[2],t);}
  const w=i=>(i%N+N)%N,T={len:L,N,ds,X,Y,Z},ix=s=>w(Math.round(s/ds));
  const tx=new Float64Array(N),ty=new Float64Array(N),tz=new Float64Array(N);for(let i=0;i<N;i++){const a=w(i-1),b=w(i+1),dx=X[b]-X[a],dy=Y[b]-Y[a],dz=Z[b]-Z[a],l=Math.hypot(dx,dy,dz);tx[i]=dx/l;ty[i]=dy/l;tz[i]=dz/l;}Object.assign(T,{tx,ty,tz});
  /* the start: nearest to a given spot */
  let i0=0,bd=1e9;for(let i=0;i<N;i++){const d=Math.hypot(X[i]-o.start[0],Z[i]-o.start[1]);if(d<bd){bd=d;i0=i;}}T.s0=i0*ds;
  const zn=[];for(const z of o.zones){const f=p=>{let b=0,q=1e9;for(let i=0;i<N;i++){const d=Math.hypot(X[i]-p[0],Z[i]-p[1]);if(d<q){q=d;b=i;}}return w(b-i0);};zn.push(Object.assign({},z,{i:z.a?f(z.a):0,j:f(z.b)||N}));}T.zones=zn;
  /* speed: gravity, rolling and wind, chains, tyres and brakes */
  const V=new Float64Array(N+1),tm=new Float64Array(N+1);let v=0;for(let k=0;k<N;k++){const i=w(i0+k),i2=w(i+1);let v2=v*v+2*9.81*(Y[i]-Y[i2])*(o.g||1)-2*ds*((o.fa??.12)+(o.fb??.001)*v*v);let nv=Math.sqrt(Math.max(0,v2));
    for(const z of zn)if(k>=z.i&&k<z.j){if(z.k==='chain'){const a=z.acc||1.6;nv=v<z.v?Math.min(z.v,Math.sqrt(v*v+2*a*ds)):Y[i2]>=Y[i]?Math.max(z.v,Math.min(nv,Math.sqrt(Math.max(0,v*v-2*a*ds)))):Math.max(nv,z.v);}
      if(z.k==='tyre')nv=nv<z.v?Math.min(z.v,Math.sqrt(v*v+2*(z.acc||1.5)*ds)):Math.max(z.v,Math.sqrt(Math.max(0,v*v-2*(z.dec||1.5)*ds)));
      if(z.k==='stop')nv=Math.min(nv<1.2?1.2:nv,Math.sqrt(2*(z.dec||1.6)*Math.max(0,(N-1-k))*ds)+.12);}
    nv=Math.max(nv,.35);V[k+1]=nv;tm[k+1]=tm[k]+ds/((v+nv)/2);v=nv;}
  V[0]=0;T.V=V;T.time=tm[N];T.tm=tm;
  T.v=s=>{const k=(((s-T.s0)/ds)%N+N)%N,i=Math.floor(k);return lerp(V[i],V[i+1],k-i);};
  /* banking: lean into the turn as far as the weight asks, eased in and out */
  let bk=new Float64Array(N);for(let i=0;i<N;i++){const a=w(i-3),b=w(i+3),h0=Math.atan2(tx[a],-tz[a]),h1=Math.atan2(tx[b],-tz[b]);let dh=h1-h0;dh=Math.atan2(Math.sin(dh),Math.cos(dh));const vv=V[w(i-i0)]||1;bk[i]=clamp(Math.atan(vv*vv*dh/(6*ds)/9.81)*(o.bank??.85),-(o.lean||1),o.lean||1);}
  for(let p=0;p<(o.ease||16);p++){const q=new Float64Array(N);for(let i=0;i<N;i++)q[i]=(bk[w(i-2)]+bk[w(i-1)]+bk[i]+bk[w(i+1)]+bk[w(i+2)])/5;bk=q;}T.bk=bk;
  const M=2048,Sx=T.Sx=new Float64Array(Math.ceil(T.time/.02)+2);{let k=0;for(let i=0;i<Sx.length;i++){const u=Math.min(T.time,i*.02);while(k<N-1&&tm[k+1]<u)k++;Sx[i]=(k+(u-tm[k])/(tm[k+1]-tm[k]))*ds;}}
  T.S=t=>{if(t<=0)return T.s0;if(t>=T.time)return T.s0+L;const u=t/.02,i=Math.floor(u);return T.s0+lerp(Sx[i],Sx[i+1],u-i);};
  const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),_m=new THREE.Matrix4();
  T.at=(s,O,lift)=>{const u=((s/ds)%N+N)%N,i=Math.floor(u),f=u-i,k=w(i+1);_c.set(-lerp(tx[i],tx[k],f),-lerp(ty[i],ty[k],f),-lerp(tz[i],tz[k],f)).normalize();const b=lerp(bk[i],bk[k],f);
    _a.set(-_c.z*-1,0,_c.x*-1);_a.set(_c.z,0,-_c.x).normalize();_b.crossVectors(_c,_a);const cb=Math.cos(b),sb=Math.sin(b);const rx=_a.x*cb-_b.x*sb,ry=_a.y*cb-_b.y*sb,rz=_a.z*cb-_b.z*sb;_b.set(_b.x*cb+_a.x*sb,_b.y*cb+_a.y*sb,_b.z*cb+_a.z*sb);_a.set(rx,ry,rz);
    _m.makeBasis(_a,_b,_c);O.q.setFromRotationMatrix(_m);O.p.set(lerp(X[i],X[k],f)+_b.x*(lift||0),lerp(Y[i],Y[k],f)+_b.y*(lift||0),lerp(Z[i],Z[k],f)+_b.z*(lift||0));O.pitch=Math.asin(clamp(-_c.y,-1,1));return O;};
  return T;}
/* sweep flat shapes along a track into g: each shape [[u,v],...] round its outline (anticlockwise seen looking back along it), u across, v up */
function dmSweep(g,T,s0,s1,step,shapes){const O=dmSeatO(),n=Math.max(1,Math.round((s1-s0)/step)),X=new THREE.Vector3(),U=new THREE.Vector3(),rows=[];for(let i=0;i<=n;i++){T.at(lerp(s0,s1,i/n),O);X.set(1,0,0).applyQuaternion(O.q);U.set(0,1,0).applyQuaternion(O.q);rows.push([O.p.clone(),X.clone(),U.clone()]);}
  for(const[sh,col]of shapes){const pt=(r,q)=>[r[0].x+r[1].x*q[0]+r[2].x*q[1],r[0].y+r[1].y*q[0]+r[2].y*q[1],r[0].z+r[1].z*q[0]+r[2].z*q[1]];for(let i=1;i<rows.length;i++)for(let k=0;k<sh.length;k++){const a=sh[k],b=sh[(k+1)%sh.length];g.quad(pt(rows[i-1],a),pt(rows[i-1],b),pt(rows[i],b),pt(rows[i],a),typeof col==='function'?col(i,k):col);}}}
const dmBx=(u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
/* timbers: a heap of straight beams [a,b,width,depth,colour], drawn as one */
const dmUnit=(()=>{const g=new GB();g.box(-.5,-.5,-.5,.5,.5,.5,0xffffff,true);return g.build();})();
function dmBeams(L,mat,par){const m=dmInst(dmUnit,mat||fest_dmMat,L.length,par||DMP.far),A=new THREE.Vector3(),B=new THREE.Vector3(),X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3(),M=new THREE.Matrix4(),C=new THREE.Color();
  L.forEach(([a,b,w,d,c],i)=>{A.set(...a);B.set(...b);Z.subVectors(B,A);const l=Z.length()||.001;Z.divideScalar(l);Math.abs(Z.y)>.95?X.set(1,0,0):X.set(0,1,0);X.crossVectors(X,Z).normalize();Y.crossVectors(Z,X);M.makeBasis(X.multiplyScalar(w),Y.multiplyScalar(d),Z.multiplyScalar(l));M.setPosition((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.setMatrixAt(i,M);m.setColorAt(i,C.set(c).multiplyScalar(.93+.12*hash2(i,7)));});
  return m;}

/* ================= the Tramontana: a wooden coaster out along the sea and back ================= */
const DMT={id:0,name:'The Tramontana',x:-178,z:124,r:18,big:true,D:27,cars:5,GAP:3.05,n:40,H:1.5,hands:'bar',grip(i){const a=-1.15*(1-(DMT.tr[Math.floor(i/20)].bar||0)),c=Math.cos(a),s=Math.sin(a);return[.14,.52+.24*c-.30*s,-.48+.24*s+.30*c];},stay:'Hands on the bar'};
{const P_=[];for(const q of[[-200,1.15],[-188,1.15],[-176,1.15],[-165,1.15],[-155,1.3],[-145,4.6],[-135,8.3],[-125,12],[-115,15.7],[-105,19.4],[-95,23.1],[-85,26.8],[-76,29.8],[-68,31.0],[-60,30.6],[-53,26.6],[-46,17.5],[-39,9.4],[-32,3.4],[-23,1.0],[-12,2.6],[-2,8.6],[8,16.8],[18,20.6],[28,20.6],[38,16.6],[47,10],[56,3.6],[66,1.7],[76,4.8],[86,11],[96,14.8],[106,14.8],[116,11],[126,6.6],[136,6.2],[146,9.4],[157,12.6]])P_.push([q[0],128,q[1]]);
 for(let i=0;i<=18;i++){const a=i*Math.PI/6,R=20.9;if(i%12===0&&i&&i<18){}P_.push([178+R*Math.sin(a)*(i<18||1),148-R*Math.cos(a),lerp(13.4,4.4,i/18)]);}
 for(const q of[[166,168.6,3.0],[155,168.5,3.6],[144,168.6,7.4],[133,169,11.4],[122,170,13.2],[111,171.4,12],[100,172.4,7.4],[90,172.4,3.0],[80,171.2,1.7],[69,169,4],[58,166.8,8.2],[47,165.8,10.4],[36,166,8.6],[25,167.6,4.4],[14,170.2,1.8],[3,172.6,2.3],[-8,173.2,5.6],[-19,171.6,8.2],[-30,168.8,7.6],[-41,166.8,4],[-52,166.4,1.5],[-63,168,1.9],[-74,170.4,4.5],[-85,171.8,6.4],[-96,171.2,5.6],[-107,169.4,2.9],[-118,168.6,1.9],[-129,168.6,3.6],[-140,168.8,5.4],[-151,168.8,5.1],[-162,168.6,3.6],[-173,168.6,2.7],[-184,168.6,2.5]])P_.push(q);
 for(let i=0;i<=6;i++){const a=i*Math.PI/6,R=20.9;P_.push([-197-R*Math.sin(a),148+R*Math.cos(a),lerp(2.4,1.15,smooth(0,6,i))]);}P_.pop();
 DMT.T=dmTrack(P_,{start:[-174.6,128],ds:.5,lean:.98,bank:.86,fa:.075,fb:.00075,ease:20,zones:[{k:'chain',b:[-67,128],v:4.3,acc:1.3},{k:'stop',a:[-216,140],b:[-174.6,128],dec:2.3}]});
 DMT.per=DMT.T.time+DMT.D;DMT.tr=[0,1].map(k=>({k,u:0,s:0,v:0,trip:0,in:false,bar:1}));DMT.O=dmSeatO();}
/* where on the lap train k is: u seconds since it pulled in */
DMT.tick=(t,dt,live,near)=>{const T=DMT.T;for(const R of DMT.tr){const w=t/DMT.per+R.k/2;R.trip=Math.floor(w);R.u=(w-R.trip)*DMT.per;R.in=R.u<DMT.D;R.s=T.S(R.u-DMT.D);R.v=R.in?0:T.v(R.s);R.bar=R.in?1-smooth(1.2,2.4,R.u)*(1-smooth(DMT.D-4.2,DMT.D-2.6,R.u)):1;}
  if(!DMT.im)return;for(const R of DMT.tr)for(let c=0;c<DMT.cars;c++){const i=R.k*DMT.cars+c;DMT.car(R,c,DMT.O);_dmM1.compose(DMT.O.p,DMT.O.q,_dms.setScalar(1));DMT.im.setMatrixAt(i,_dmM1);if(!c){DMT.nose[R.k].position.copy(DMT.O.p);DMT.nose[R.k].quaternion.copy(DMT.O.q);}
      for(const r of[0,1]){_dmV1.set(0,.52,-.98+r*1.12).applyQuaternion(DMT.O.q).add(DMT.O.p);_dmQ1.setFromAxisAngle(_dmV2.set(1,0,0),-1.15*(1-R.bar)).premultiply(DMT.O.q);_dmM1.compose(_dmV1,_dmQ1,_dms.setScalar(1));DMT.bars.setMatrixAt(i*2+r,_dmM1);}}
  DMT.im.instanceMatrix.needsUpdate=DMT.bars.instanceMatrix.needsUpdate=true;};
DMT.car=(R,c,O)=>DMT.T.at(R.s-1.3-c*DMT.GAP,O,.35);
/* seat i: the train, then the car, the row and the side */
DMT.seat=(i,o)=>{const R=DMT.tr[Math.floor(i/20)],k=i%20;DMT.car(R,k>>2,o);_dmV2.set(k&1?.36:-.36,0,(k>>1&1?.62:-.50)).applyQuaternion(o.q);o.p.add(_dmV2);return o;};
DMT.spot=(x,z,y)=>{if(z<120.4||z>127||x<-194||x>-166||y<1)return null;const R=DMT.tr.find(q=>q.in&&q.u>1.8&&q.u<DMT.D-2.2);if(!R){const w=Math.min(...DMT.tr.map(q=>q.in?q.u<2?0:1e9:DMT.per-q.u)),a=Math.min(w,...DMT.tr.map(q=>q.in&&q.u>=DMT.D-2.2?DMT.per/2:1e9));return{say:a<3?'Mind the doors':'Next train in '+Math.ceil(a)+' s'};}
  let b=-1,bd=2.2;for(let k=0;k<20;k++){const i=R.k*20+k;if(DMT.npc(R,k)||dmTaken(0,i))continue;DMT.seat(i,_dmO1);const d=Math.hypot(_dmO1.p.x-x,(_dmO1.p.z-z)*.35)-dmPal(0,i);if(d<bd){bd=d;b=i;}}
  return b<0?{say:DMT.seat(R.k*20+19,_dmO1).p.x>x+1||DMT.seat(R.k*20,_dmO1).p.x<x-1?'The train\'s further along':'That row\'s taken'}:{seat:b,say:'E: Take a seat'+(b%20<2?' at the very front':b%20>17?' right at the back':'')};};
DMT.off=i=>{const R=DMT.tr[Math.floor(i/20)];if(!R.in||R.u<1.8||R.u>DMT.D-2)return null;DMT.seat(i,_dmO1);return[_dmO1.p.x,125.6,0,2];};
DMT.say=o=>{const R=DMT.tr[Math.floor(o.seat/20)];if(R.in)return R.u<1.8?'':R.u>DMT.D-2?'Bars down. Here we go':o.t>40?'E: Get off  ·  or stay put and go again':'Leaving in '+Math.ceil(DMT.D-R.u)+' s  ·  E: Get off';return R.u<DMT.D+9&&!DMP.toldUp?'Hold Space: Hands in the air':'';};
DMT.npc=(R,k)=>k>3&&k<18&&hash2(R.trip*31+R.k*7,k>>1)<.30+.45*dmBusy()&&hash2(R.trip*17+k,R.k+3)<.88;
{const r=mulberry(515);DMT.pp=Array.from({length:40},()=>dmLook(r));}
DMT.folk=t=>{for(const R of DMT.tr){const wild=!R.in&&R.v>11&&DMT.T.at(R.s,DMT.O).pitch<.12;for(let k=4;k<18;k++){const i=R.k*20+k;if(!DMT.npc(R,k)||dmTaken(0,i))continue;DMT.seat(i,_dmO1);dmPutQ(DMT.pp[(R.trip*7+k)%40],_dmO1.p,_dmO1.q,wild?k%3?12:11.5:10);}}};
DMT.shake=o=>{const R=DMT.tr[Math.floor(o.seat/20)];return R.in?0:R.s-DMT.T.s0<108?.0035:.0016+.00050*R.v;};
DMT.fov=o=>clamp((DMT.tr[Math.floor(o.seat/20)].v-9)/14,0,1)*9;
DMP.rides[0]=DMT;
dmSoon(function*(){const T=DMT.T,W=fest_DMC,g=new GB(),B=[],O=dmSeatO(),R=new THREE.Vector3(),U=new THREE.Vector3(),tie=[];
  /* rails on stacked planks, a ledger under each, ties across, and a walkway with a handrail on the way up */
  const st=s=>{T.at(s,O);R.set(1,0,0).applyQuaternion(O.q);U.set(0,1,0).applyQuaternion(O.q);return O;};
  for(let k=0;k<24;k++){dmSweep(g,T,T.len*k/24,T.len*(k+1)/24,1.0,[[dmBx(-.66,-.50,-.02,.03),0xb9bec6],[dmBx(.50,.66,-.02,.03),0xb9bec6],[dmBx(-.70,-.46,-.24,-.02),W.coral],[dmBx(.46,.70,-.24,-.02),W.coral]]);if(k%6===5)yield;}
  const P3=(u,v)=>[O.p.x+R.x*u+U.x*v,O.p.y+R.y*u+U.y*v,O.p.z+R.z*u+U.z*v];for(let s=0;s<T.len;s+=1.05){st(s);tie.push([P3(-1.05,-.31),P3(1.05,-.31),.22,.13,0xc89a68]);}yield;
  /* the other track underneath, so that no post comes down on it */
  const under=(x,z,y)=>{for(let i=0;i<T.N;i+=2)if(Math.abs(T.X[i]-x)<2.0&&Math.abs(T.Z[i]-z)<2.0&&T.Y[i]<y-2.5)return T.Y[i];return null;};
  const ww=[0xf2ead6,0xece2ca,0xe6dabf],nb=Math.round(T.len/4.4);let pre=null;
  for(let k=0;k<=nb;k++){st((k%nb)*T.len/nb);const y=O.p.y,hx=new THREE.Vector3(R.x,0,R.z).normalize(),c=ww[k%3],L_=P3(-1.02,-.40),R_=P3(1.02,-.40),H=Math.min(L_[1],R_[1]);
    if(H<.35){pre=null;continue;}const spl=.11,cur={L:[],R:[]};B.push([P3(-1.35,-.45),P3(1.35,-.45),.16,.24,c]);
    const leg=(e,yy)=>{const w=1.12+spl*Math.max(0,H-yy);return[O.p.x+hx.x*w*e,yy,O.p.z+hx.z*w*e];};
    const uL=under(...(q=>[q[0],q[2]])(leg(-1,0)),H),uR=under(...(q=>[q[0],q[2]])(leg(1,0)),H),uC=under(O.p.x,O.p.z,H),bl=uL??uR??uC;
    if(bl!=null){/* carry it across the lower track on a portal */const y0=bl+4.0,w=4.2;for(const e of[-1,1]){const A=[O.p.x+hx.x*w*e,-.2,O.p.z+hx.z*w*e],C=[O.p.x+hx.x*w*e,y0,O.p.z+hx.z*w*e];if(under(A[0],A[2],99)===null||T.Y[0]<0)B.push([A,C,.34,.34,c]);B.push([[e<0?L_[0]:R_[0],H,e<0?L_[2]:R_[2]],leg(e,y0),.22,.22,c]);}B.push([[O.p.x-hx.x*4.5,y0,O.p.z-hx.z*4.5],[O.p.x+hx.x*4.5,y0,O.p.z+hx.z*4.5],.3,.42,c]);pre=null;continue;}
    for(const e of[-1,1])B.push([leg(e,-.2),[e<0?L_[0]:R_[0],e<0?L_[1]:R_[1],e<0?L_[2]:R_[2]],.21,.21,c]);
    const lv=[];for(let q=2.6;q<H-1.1;q+=3.3)lv.push(q);lv.forEach((q,i)=>{const a=leg(-1,q),b=leg(1,q),lo=i?lv[i-1]:0,a0=leg(-1,lo),b0=leg(1,lo);B.push([a,b,.10,.20,c]);if(q>3||H<9){B.push([a0,b,.07,.16,c]);B.push([b0,a,.07,.16,c]);}cur.L.push(a);cur.R.push(b);});
    if(lv.length){const q=lv[lv.length-1];B.push([leg(-1,q),R_,.07,.16,c]);B.push([leg(1,q),L_,.07,.16,c]);}
    if(H>14)for(const e of[-1,1]){const a=[O.p.x+hx.x*e*(3.2+H*.20),-.2,O.p.z+hx.z*e*(3.2+H*.20)],b=leg(e,H*.72);if(under(a[0],a[2],99)===null)B.push([a,b,.18,.18,c]);}
    if(pre)for(const e of['L','R'])for(let i=0;i<Math.min(pre[e].length,cur[e].length);i++){B.push([pre[e][i],cur[e][i],.09,.18,c]);if(i&&k%2)B.push([pre[e][i-1],cur[e][i],.06,.14,c]);}
    pre=cur;if(k%40===39)yield;}
  /* walkways and handrails both sides, lamps along the outside */
  const lift=s=>{const q=((s-T.s0)%T.len+T.len)%T.len;return q>18&&q<112;};let lp=null;for(let s=T.s0+22;s<T.s0+T.len-14;s+=2.2){st(s);const c=lift(s),pt=[];for(const e of[-1,1]){const u=e*(c?1.75:1.28);const a=P3(u,-.30),b=P3(u,.62);if(c||Math.round(s/2.2)%2)B.push([a,b,.07,.07,W.white]);pt.push(b,P3(u,.15));if(Math.round(s/2.2)%(c?1:2)===0)DMP.bulbs.push([b[0],b[1]+.08,b[2],[0xffd58a,0xffd58a,0xff8a5a][Math.floor(s/2.2)%3],.075,Math.floor(s/2.2)%4]);}
    if(c)for(const e of[-1,1])B.push([P3(e*1.05,-.30),P3(e*1.8,-.30),.30,.05,0xc89a68]);if(lp){B.push([lp[0],pt[0],.05,.09,W.coral]);B.push([lp[2],pt[2],.05,.09,W.coral]);if(c){B.push([lp[1],pt[1],.04,.06,W.white]);B.push([lp[3],pt[3],.04,.06,W.white]);}}lp=pt;}
  dmBeams(B);dmBeams(tie);yield;
  /* chain up the middle of the lift */dmSweep(g,T,T.s0+14,T.s0+106,1.5,[[dmBx(-.07,.07,-.14,-.08),0x3a3f47]]);dmMesh(g,fest_dmMat,DMP.far);for(let s=0;s<T.len;s+=17){st(s);fest_dmLamp(O.p.x,O.p.z,9,[.8,.5,.28]);}yield;
  /* a sea cave on the way back: painted planks and rock */
  {const c=new GB(),a0=-47,a1=-78,rk=[0xb8a488,0xa8937a,0xc4b296],n=9,rr=mulberry(88),rows=[];for(let i=0;i<=12;i++){const x=lerp(a0,a1,i/12),k=(()=>{let b=0,q=1e9;for(let j=0;j<T.N;j+=1)if(T.Z[j]>150&&Math.abs(T.X[j]-x)<q){q=Math.abs(T.X[j]-x);b=j;}return b;})(),row=[];for(let j=0;j<=n;j++){const t=Math.PI*j/n,q=1+.16*rr();row.push([x+(rr()-.5)*.5,Math.max(-.2,T.Y[k]-1.2)+Math.sin(t)*5.0*q-(j%n?0:2.2),T.Z[k]+Math.cos(t)*3.5*q]);}rows.push(row);}
   for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){const q=[rows[i-1][j],rows[i][j],rows[i][j+1],rows[i-1][j+1]];c.quad(q[0],q[1],q[2],q[3],rk[(i*3+j)%3]);c.quad(q[1],q[0],q[3],q[2],0x3a3430);}
   for(const[i,e]of[[0,1],[12,-1]])for(let j=0;j<n;j++){const a=rows[i][j],b=rows[i][j+1],o=q=>[q[0]+e*.3,q[1]*1.18+.3,170+(q[2]-170)*1.22];c.quad(o(a),a,b,o(b),rk[j%3]);c.quad(a,o(a),o(b),b,rk[(j+1)%3]);dmBulb(null,(a[0]+b[0])/2+e*.35,(a[1]+b[1])/2*1.05,(a[2]+b[2])/2,DMBC[j%5],j%4,.07);}dmMesh(c,fest_dmMat,DMP.far);}
  yield;
  /* the station: deck, ramps, a roof on turned posts, and the name */
  const q=new GB(),H=DMT.H;const dk=(x0,z0,x1,z1,y)=>{q.box(x0,-.2,z0,x1,y-.08,z1,W.cream);const n=Math.round((z1-z0)/.24);for(let i=0;i<n;i++)q.box(x0-.05,y-.08,z0+i*.24,x1+.05,y,z0+i*.24+.21,i%2?0xc89a68:0xbb8d5c,true);};dk(-195,120,-165,126.95,H);dmDeck(-195,120,-165,126.95,H);
  /* over the track, a deck on the far side, for looks */dk(-195,129.1,-165,130.4,H);
  const ramp=(x0,x1,z0,z1)=>{q.quad([x0,0,z0],[x0,H,z1],[x1,H,z1],[x1,0,z0],0xc89a68);for(const x of[x0,x1]){const a=[x,-.1,z0],b=[x,-.1,z1],c=[x,H,z1];x===x0?q.tri(a,b,c,W.cream):q.tri(b,a,c,W.cream);}};ramp(-180,-172,112,120);dmDeck(-180,112,-172,120,0,H,'z');
  q.quad([-157,0,120.4],[-165,H,120.4],[-165,H,124],[-157,0,124],0xc89a68);q.tri([-165,-.1,120.4],[-165,H,120.4],[-157,-.0,120.4],W.cream);q.tri([-165,H,124],[-165,-.1,124],[-157,0,124],W.cream);dmDeck(-165,120.4,-157,124,H,0,'x');
  dmRail(q,[[-180.1,112,0],[-180.1,120,H]].map(p=>p));dmRail(q,[[-171.9,112,0],[-171.9,120,H]]);dmRail(q,[[-195,120.1,H],[-180.1,120.1,H]]);dmRail(q,[[-171.9,120.1,H],[-165,120.1,H]]);dmRail(q,[[-195,120.1,H],[-195,126.9,H]]);dmRail(q,[[-165,124.1,H],[-165,126.9,H]]);dmRail(q,[[-165,120.3,H],[-157,120.3,0]],0,false);dmRail(q,[[-165,124.1,H],[-157,124.1,0]],0,false);
  {const[a,b]=dmW(-180,128.2);addRect(a,b,15,.7,0,DMP.Y+H-1.5,DMP.Y+H+2);}
  dmRail(q,[[-177.4,112,0],[-177.4,102.6,0]]);dmRail(q,[[-174.6,112,0],[-174.6,106,0]]);
  for(let x=-194.4;x<=-165;x+=7.3)for(const z of[120.5,130]){dmPot(q,x,H,z,[[.20,0],[.20,.2],[.11,.4],[.14,1.0],[.10,1.8],[.12,3.1],[.24,3.4]],10,[W.coral,W.white,W.coral,W.white,W.white,W.gold]);dmPost(x,z,.2);}
  const y0=H+3.4,yr=y0+2.5,zm=125.2;for(let i=0;i<30;i++){const x=-196.2+i*1.08,b=x+1.08,c=i%2?W.coral:W.cream;for(const e of[-1,1]){const zz=zm+e*6.2;const a_=[x,y0,zz],b_=[b,y0,zz],c_=[b,yr,zm],d_=[x,yr,zm];if(e>0){q.quad(a_,b_,c_,d_,c);q.quad(b_,a_,d_,c_,0xd8c8a4);}else{q.quad(b_,a_,d_,c_,c);q.quad(a_,b_,c_,d_,0xd8c8a4);}q.box(x,y0-.28,zz-.05,b,y0+.04,zz+.05,i%2?W.white:W.sea,true);dmBulb(null,x+.54,y0-.34,zz-e*-.06,DMWARM,i%4,.07);}}
  for(const e of[-1,1]){const x=e<0?-196.2:-163.8;for(const s of[-1,1])e*s>0?q.tri([x,y0,zm+s*6.2],[x,y0,zm],[x,yr,zm],W.white):q.tri([x,y0,zm],[x,y0,zm+s*6.2],[x,yr,zm],W.white);}
  fest_dmSign(q,-176,y0+1.15,118.72,13.5,1.9,0,(c,Q,h)=>{const G=c.createLinearGradient(0,0,0,h);G.addColorStop(0,'#1c3f74');G.addColorStop(1,'#3f8ac0');c.fillStyle=G;c.fillRect(0,0,Q,h);c.strokeStyle='#dff0fa';c.lineWidth=h*.05;for(let i=0;i<9;i++){c.beginPath();const y=h*(.14+i*.09),x=i%2?Q*.02:Q*.8;c.moveTo(x,y);c.bezierCurveTo(x+Q*.06,y-h*.1,x+Q*.10,y+h*.12,x+Q*.17,y);c.stroke();}dmText(c,'TRAMONTANA',Q/2,h*.54,Q*.84,h*.74,'#fff6d8','#c8352f',{shade:'#12284a'});},70);
  q.box(-182.9,y0+.15,118.75,-169.1,y0+2.15,118.95,W.navy,true);for(const p of[-1,1])q.tube([-176+p*6,y0-.2,119],[-176+p*6,y0+.4,118.9],.06,.06,6,W.navy);dmRow(null,[-182.8,y0+2.2,118.66],[-169.2,y0+2.2,118.66],.5,DMBC,{ph:'run',sz:.07});dmRow(null,[-182.8,y0+.1,118.66],[-169.2,y0+.1,118.66],.5,DMBC,{ph:'run',sz:.07,off:2});
  for(let x=-192;x<-166;x+=6.5){dmBall(q,x,y0-.1,124,.17,0xfff0c8,10);q.tube([x,y0+.04,124],[x,y0+2.04,124],.012,.012,5,W.navy);q.tube([x,y0+.03,124],[x,y0+.13,124],.075,.035,10,W.navy,true);fest_dmLamp(x,124,8,[1,.78,.46]);dmBulb(null,x,y0-.1,124,DMWARM,-1,.18);}
  /* you must be this tall */q.at(-170.4,0,110.6,-.35);q.box(-.42,0,-.05,.42,1.95,.05,W.sun,true);fest_dmSign(q,0,1.0,-.06,.8,1.8,0,(c,Q,h)=>{c.fillStyle='#f2b632';c.fillRect(0,0,Q,h);dmText(c,'YOU MUST',Q/2,h*.09,Q*.9,h*.085,'#23406e',undefined,{up:1});dmText(c,'BE THIS',Q/2,h*.18,Q*.9,h*.085,'#23406e',undefined,{up:1});dmText(c,'DAFT',Q/2,h*.30,Q*.9,h*.13,'#c8352f','#fff');c.fillStyle='#23406e';c.fillRect(0,h*.385,Q,h*.02);dmText(c,'to ride',Q/2,h*.46,Q*.9,h*.08,'#23406e',undefined,{up:1});c.beginPath();c.arc(Q/2,h*.64,Q*.2,0,7);c.fillStyle='#f0c0a0';c.fill();c.fillStyle='#23406e';c.fillRect(Q*.40,h*.62,4,8);c.fillRect(Q*.57,h*.62,4,8);c.beginPath();c.arc(Q/2,h*.655,Q*.1,.2,2.9);c.lineWidth=3;c.stroke();},150);dmSolid(-170.4,110.6,.45,.1);q.at(0,0,0,0);
  dmCover(-180,125,16,6.2);const rr=mulberry(61);DMP.still.push(dmStaff(rr,{x:-166.4,y:H,z:122.2,yaw:Math.PI*.7,pose:0,top:W.navy,leg:W.cream}),dmStaff(rr,{x:-193.6,y:H,z:124.8,yaw:-1.2,pose:4,top:W.navy,leg:W.cream}));
  for(let i=0;i<11;i++)DMP.still.push(dmLook(rr,{x:-178.7+(i%2)*.7,z:110.6-i*.75,yaw:Math.PI+(rr()-.5)*.8,pose:rr()<.2?1:0,on:()=>i<11*dmBusy()}));
  dmMesh(q);yield;
  /* the cars: scalloped red sides with cream and gold, two benches of two */
  const k=new GB(),wd=.76;const prof=z=>.50+.20*smooth(-.2,.5,Math.abs(((z+1.24)/1.12)%1-.62)*2);const zs=[];for(let i=0;i<=20;i++)zs.push(lerp(-1.36,1.36,i/20));for(let i=0;i<20;i++){const a=zs[i],b=zs[i+1],ha=prof(a),hb=prof(b);for(const s of[-1,1]){const x=s*wd,Q=(p,r,u,v,c,f)=>(s>0)===!f?k.quad(p,r,u,v,c):k.quad(r,p,v,u,c);Q([x,-.16,b],[x,-.16,a],[x,ha-.09,a],[x,hb-.09,b],W.red);Q([x,ha-.09,a].map((v,i)=>i===2?b:i===1?hb-.09:v),[x,ha-.09,a],[x,ha,a],[x,hb,b],W.gold);Q([x-s*.07,-.10,b],[x-s*.07,-.10,a],[x-s*.07,ha,a],[x-s*.07,hb,b],0xd8b890,true);Q([x,hb,b],[x,ha,a],[x-s*.07,ha,a],[x-s*.07,hb,b],W.gold);Q([x+s*.006,.02,b],[x+s*.006,.02,a],[x+s*.006,.14,a],[x+s*.006,.14,b],W.cream);}}
  k.box(-wd,-.18,-1.36,wd,-.02,1.36,0x5a3a2a,true);k.box(-wd,-.16,-1.40,wd,.62,-1.33,W.red,true);k.box(-wd,-.16,1.33,wd,.72,1.40,W.red,true);
  for(const z of[-.50,.62]){k.box(-.70,.0,z-.24,.70,.40,z+.20,0x7a2430);k.box(-.70,.40,z-.26,.70,.475,z+.20,0x2f5f8a,true);const n=3;for(let i=0;i<n;i++){const y=.475+i*.13;k.box(-.70,y,z+.18+i*.022,.70,y+.13,z+.27+i*.022,i%2?0x2f5f8a:0x3a6f9c,true);}k.box(-.72,.865,z+.23,.72,.91,z+.33,W.gold,true);k.box(-.02,.475,z-.2,.02,.60,z+.2,W.gold,true);}
  for(const z of[-.85,.85])for(const s of[-1,1]){k.tube([s*.52,-.22,z],[s*.64,-.22,z],.13,.13,12,0x2c2f38,true);k.tube([s*.64,-.22,z],[s*.52,-.22,z],.13,.13,12,0x2c2f38,true);}k.box(-.60,-.28,-.95,.60,-.18,.95,0x3a3f47,true);
  DMT.im=dmInst(k.build(),dmGloss,DMT.cars*2,DMP.far);
  const b=new GB();b.tube([-.62,.0,0],[-.62,.24,.30],.02,.02,6,0xc8ccd2);b.tube([.62,.0,0],[.62,.24,.30],.02,.02,6,0xc8ccd2);b.tube([-.64,.24,.30],[.64,.24,.30],.034,.034,8,0x2c2f38,true);for(const s of[-1,1])b.tube([s*.16,.24,.30],[s*.52,.24,.30],.05,.05,8,W.sun,true);DMT.bars=dmInst(b.build(),dmGloss,DMT.cars*4);
  /* on the front, the north wind himself, cheeks full */
  const f=new GB();f.geo(new THREE.SphereGeometry(.62,18,12),(C,x,y,z)=>C.set(y>.22?0x8cc4dc:0xf0d8c0),new THREE.Matrix4().makeScale(1.12,.86,.62).setPosition(0,.42,-1.44));for(const s of[-1,1]){dmBall(f,s*.38,.30,-1.76,.21,0xf0a08a,12);dmBall(f,s*.19,.62,-1.80,.085,0xffffff,10);dmBall(f,s*.18,.61,-1.875,.045,0x23406e,8);f.tube([s*.30,.76,-1.76],[s*.09,.71,-1.84],.03,.025,6,0xf6f2e8,true);}dmBall(f,0,.47,-1.86,.085,0xe8a890,10);f.tube([0,.27,-1.80],[0,.27,-1.90],.10,.075,12,0xc8352f);f.tube([0,.27,-1.83],[0,.27,-1.90],.06,.05,10,0x5a1a1a,true);
  for(let i=0;i<13;i++){const a=i/12*Math.PI;dmBall(f,Math.cos(a)*.72,.50+Math.sin(a)*.52,-1.36+.05*(i%2),.19,i%2?0xdff0fa:0xffffff,9);}DMT.nose=[0,1].map(()=>{const m=dmMesh(f,dmGloss,DMP.far);return m;});});

/* ================= the Big Orange: a wheel with the whole coast to look at ================= */
const DMO={id:1,name:'The Big Orange',x:0,z:48,r:12,big:true,N:18,HY:28.4,RR:24,ZC:51,T:186,n:72,hands:'rail',stay:'It\'s a long way down',eyeY:1.56,eyeZ:-.06,stand:true,O:dmSeatO()};
DMP.rides[1]=DMO;
/* cabin c: how far round from the bottom, and where */
DMO.ang=c=>{const a=(TT()/DMO.T+c/DMO.N)%1;return(a>.5?a-1:a)*Math.PI*2;};
DMO.cab=(c,O)=>{const a=DMO.ang(c),t=FX.time.value,sw=.028*Math.sin(t*1.1+c*1.7)+.02*Math.sin(t*.67+c);O.p.set(Math.sin(a)*DMO.RR,DMO.HY-Math.cos(a)*DMO.RR,DMO.ZC);O.q.setFromAxisAngle(_dmV2.set(0,0,1),sw);_dmV2.set(0,-2.55,0).applyQuaternion(O.q);O.p.add(_dmV2);return O;};
DMO.S=[[-.36,.42,Math.PI],[.36,.42,Math.PI],[-.36,-.42,0],[.36,-.42,0]];      /* two looking out to sea, two back over the park */
/* anybody who isn't one of the locals is on their feet in there, and can walk about: where they are in the cabin, and which way they're facing */
DMO.at=i=>{const q=DMR.on;if(q&&q.R===DMO&&q.seat===i)return q.ux===undefined?null:[q.ux,q.uz,q.yw];const m=[...COOP.mates.values()].find(m=>m.s.foot&&m.s.dm&&m.s.dm.r===1&&m.s.dm.i===i),a=m&&m.s.dm.a;if(!a)return null;const w=m.dmO||(m.dmO=a.slice());w[0]+=(a[0]-w[0])*.2;w[1]+=(a[1]-w[1])*.2;w[2]=turn_(w[2],a[2],.2);return w;};
DMO.ours=c=>[0,1,2,3].some(k=>dmTaken(1,c*4+k));
DMO.out=o=>[Math.round((o.ux||0)*100),Math.round((o.uz||0)*100),Math.round((o.yw||0)%6.28319*100)];DMO.heard=a=>a.length<3?null:[num(a[0],-100,100,0)/100,num(a[1],-100,100,0)/100,num(a[2],-700,700,0)/100];
DMO.pose=(c,i)=>{const q=DMR.on,me=q&&q.R===DMO&&q.seat===i;c.fm=c.gv=undefined;c.flat=true;c.air=0;courierWalk(c,me?q.ph||0:0,me?q.am||0:0,false);};
DMO.seat=(i,o)=>{DMO.cab(i>>2,o);const w=DMO.at(i);if(w){_dmV2.set(w[0],.01,w[1]).applyQuaternion(o.q);o.p.add(_dmV2);o.q.multiply(_dmQ1.setFromAxisAngle(_dmYa,w[2]));return o;}const s=DMO.S[i&3],bk=s[2]?-.62:.62;_dmV2.set(s[0],0,bk).applyQuaternion(o.q);o.p.add(_dmV2);o.q.multiply(_dmQ1.setFromAxisAngle(_dmYa,s[2]));return o;};
DMO.low=()=>{let b=0,d=9;for(let c=0;c<DMO.N;c++){const a=Math.abs(DMO.ang(c));if(a<d){d=a;b=c;}}return b;};
DMO.npc=c=>DMO.fr[c]!==Math.floor(TT()/DMO.T+c/DMO.N)&&!DMO.ours(c)&&hash2(c*13+Math.floor(TT()/DMO.T+c/DMO.N),77)<.25+.4*dmBusy()&&c%3?hash2(c,5)<.5?2:3:0;
DMO.spot=(x,z,y)=>{if(z<45||z>49.6||Math.abs(x)>5.2||y<.9)return null;const c=DMO.low(),a=DMO.ang(c)*DMO.RR;if(Math.abs(a)>3.0)return{say:'Wait for the next cabin'};if(DMO.npc(c))return{say:'Somebody\'s in that one. The next is yours'};
  const m=[...COOP.mates.values()].find(m=>m.s.dm&&m.s.dm.r===1&&m.s.dm.i>>2===c),ord=m&&(m.s.dm.i&3)>1?[2,3,0,1]:[0,1,2,3];for(const k of ord)if(!dmTaken(1,c*4+k))return{seat:c*4+k,say:'E: Step aboard'+(m?' with '+m.name:'')};return{say:'That one\'s full'};};
DMO.off=i=>{const a=DMO.ang(i>>2)*DMO.RR;return Math.abs(a)<3.6?[clamp(a,-3.6,3.6),47.4,0,2]:null;};
DMO.say=o=>{const f=DMO.off(o.seat);if(f&&o.t>6)return'E: Step off  ·  or stay for another turn';if(o.hold>0)return'Keep holding';return o.t<8?'{w}{a}{s}{d} to walk about in here'.replace(/\{(\w)\}/g,(_,k)=>keyLabel(k).toUpperCase()):o.t<18?'Hold E to be let off early':'';};
DMO.fr=[];DMO.qt=[];
DMO.drive=(o,dt,live)=>{if(o.ux===undefined){const s=DMO.S[o.seat&3];o.ux=s[0];o.uz=s[1]*.6;o.yw=FT.yaw;o.ph=o.am=0;}
  {const f=live&&!phoneOpen&&o.t>1?(keys['w']||keys['arrowup']?1:0)-(keys['s']||keys['arrowdown']?1:0):0,r=live&&!phoneOpen&&o.t>1?(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0):0,l=Math.hypot(f,r)||1,S=Math.sin(o.yw),C=Math.cos(o.yw),v=1.25*dt/l;o.ux+=(-S*f+C*r)*v;o.uz+=(-C*f-S*r)*v;o.am+=((f||r?.57:0)-o.am)*Math.min(1,dt*9);o.ph+=dt*1.25*Math.PI/gaitL(1.25)*(f||r?1:0);
    for(const m of COOP.mates.values())if(m.s.foot&&m.s.dm&&m.s.dm.r===1&&m.s.dm.i>>2===o.seat>>2&&m.dmO){const x=o.ux-m.dmO[0],z=o.uz-m.dmO[1],d=Math.hypot(x,z);if(d<.42&&d>.01){o.ux+=x/d*(.42-d);o.uz+=z/d*(.42-d);}}
    const d=Math.hypot(o.ux,o.uz);if(d>.90){o.ux*=.90/d;o.uz*=.90/d;}}
  o.hold=live&&o.t>8&&keys['e']&&!DMO.off(o.seat)?(o.hold||0)+dt:0;if(o.hold>.9){o.hold=-9;blackout(()=>{if(DMR.on!==o)return;dmLeave();const[x,z]=dmW(0,46.6);FT.x=x;FT.z=z;FT.yaw=0;FT.y=DMP.Y+1.2;});}};
{const r=mulberry(616);DMO.pp=Array.from({length:72},()=>dmLook(r));}
DMO.folk=()=>{for(let c=0;c<DMO.N;c++){const n=DMO.npc(c);if(!n)continue;for(let k=0;k<n;k++){const i=c*4+(k<2?k:2);if(dmTaken(1,i))continue;DMO.seat(i,_dmO1);dmPutQ(DMO.pp[(i*5+3)%72],_dmO1.p,_dmO1.q,k===1&&c%2?11:10.3);}}};
DMO.tick=(t)=>{if(!DMO.im)return;DMO.g.rotation.z=(t/DMO.T%1)*Math.PI*2;for(let c=0;c<DMO.N;c++){/* a cabin that comes round while you're waiting comes empty */{const n=Math.floor(t/DMO.T+c/DMO.N);if(DMO.qt[c]!==n){if(DMO.qt[c]!==undefined&&dmAbout(0,46,7))DMO.fr[c]=n;DMO.qt[c]=n;}}DMO.cab(c,DMO.O);_dmM1.compose(DMO.O.p,DMO.O.q,_dms.setScalar(1));DMO.im.setMatrixAt(c,_dmM1);DMO.im2.setMatrixAt(c,_dmM1);/* and the benches fold away when it's one of you in there */if(DMO.im3)DMO.im3.setMatrixAt(c,DMO.ours(c)?_dmM1.makeScale(0,0,0):_dmM1);}DMO.im.instanceMatrix.needsUpdate=DMO.im2.instanceMatrix.needsUpdate=true;if(DMO.im3)DMO.im3.instanceMatrix.needsUpdate=true;};
dmSoon(function*(){const W=fest_DMC,R=DMO.RR,g=new GB(),B=[],bl=[],N=DMO.N*4;
  /* the wheel, about its own middle: two rims, a lattice between, spokes, and at the hub a slice of orange */
  const P_=(a,r,z)=>[Math.sin(a)*r,-Math.cos(a)*r,z];for(const z of[-1.05,1.05]){for(const r of[R,R-2.2]){for(let i=0;i<N;i++)g.tube(P_(i/N*6.28319,r,z),P_((i+1)/N*6.28319,r,z),.11,.11,6,W.white);}
    for(let i=0;i<N;i++){const a=i/N*6.28319,b=(i+1)/N*6.28319;B.push([P_(a,R,z),P_(i%2?b:b,R-2.2,z),.07,.07,W.white],[P_(a,R-2.2,z),P_(a,R,z),.07,.07,W.white]);}
    for(let c=0;c<DMO.N;c++){const a=c/DMO.N*6.28319;g.tube(P_(a,4.3,z*.75),P_(a,R-2.2,z),.085,.07,6,W.sun);for(const s of[-1,1])B.push([P_(a+s*.17,11,z*.88),P_(a,R-2.2,z),.05,.05,W.white],[P_(a+s*.17,11,z*.88),P_(a,4.3,z*.75),.05,.05,W.white]);}
    for(let i=0;i<36;i++)g.tube(P_(i/36*6.28319,11,z*.88),P_((i+1)/36*6.28319,11,z*.88),.06,.06,5,W.sun);}
  for(let i=0;i<N;i++)B.push([P_(i/N*6.28319,R,-1.05),P_(i/N*6.28319,R,1.05),.07,.07,W.white]);for(let c=0;c<DMO.N;c++){const a=c/DMO.N*6.28319;g.tube(P_(a,R,-1.5),P_(a,R,1.5),.10,.10,8,W.gold,true);}yield;
  for(const e of[-1,1]){const z=e*.95,F=(p,q,r,c)=>e>0?g.tri(p,q,r,c):g.tri(q,p,r,c),Q=(p,q,r,s,c)=>e>0?g.quad(p,q,r,s,c):g.quad(q,p,s,r,c);const n=60;for(let i=0;i<n;i++){const a=i/n*6.28319,b=(i+1)/n*6.28319;Q(P_(a,3.95,z),P_(b,3.95,z),P_(b,4.5,z),P_(a,4.5,z),0xe8781e);Q(P_(a,3.6,z),P_(b,3.6,z),P_(b,3.95,z),P_(a,3.95,z),0xfbe6b8);F([0,0,z],P_(a,3.6,z),P_(b,3.6,z),0xfbe6b8);if(e>0)g.quad(P_(a,4.5,.95),P_(b,4.5,.95),P_(b,4.5,-.95),P_(a,4.5,-.95),0xd8661a);}
    for(let k=0;k<10;k++){const m=(k+.5)/10*6.28319,h=.27;const L=[[.28,0],[1.6,h*.80],[2.9,h],[3.35,h*.86],[3.45,0]];for(let i=1;i<L.length;i++)for(const s of[-1,1]){const p=P_(m,L[i-1][0],z+e*.05),q=P_(m,L[i][0],z+e*.05),q2=P_(m+s*L[i][1],L[i][0],z+e*.03),p2=P_(m+s*L[i-1][1],L[i-1][0],z+e*.03);const c=[0xf28a28,0xf59a36,0xf7a544,0xf59a36][i-1];s>0?Q(p,q,q2,p2,c):Q(p2,q2,q,p,c);}for(const r of[1.2,2.0,2.8])bl.push([...P_(m,r,z+e*.16),0xffa838,.10,k%4]);}
    for(let i=0;i<48;i++)bl.push([...P_(i/48*6.28319,4.22,z+e*.1),0xff7a2a,.10,i%4]);}
  for(const z of[-1.2,1.2]){for(let i=0;i<N*2;i++)bl.push([...P_(i/N/2*6.28319,R,z),i%4<2?0xffb040:0xff6a4a,.12,(i%4)]);for(let c=0;c<DMO.N;c++){const a=c/DMO.N*6.28319;for(let k=0;k<15;k++)bl.push([...P_(a,5.4+k*1.13,z*.95),c%3===0?0xffe08a:c%3===1?0xffa030:0xff5a8a,.10,(k)%4]);}for(let i=0;i<54;i++)bl.push([...P_(i/54*6.28319,11,z),0x8affb0,.09,10+i]);}
  DMO.g=new THREE.Group();DMO.g.position.set(0,DMO.HY,DMO.ZC);DMP.far.add(DMO.g);dmMesh(g,fest_dmMat,DMO.g);dmBeams(B,fest_dmMat,DMO.g);DMO.g.add(dmBulbMesh(bl));yield;
  /* cabins: a round tub with a rail, benches, and a scalloped canopy. The colour of each goes on the tinted half */
  const t=new GB(),u=new GB(),n=16,D=(j,i)=>i%2?0xffffff:0xf6e6c4;dmPot(t,0,0,0,[[1.12,-.10],[1.28,.10],[1.30,.62],[1.24,.66]],n,0xffffff);dmPot(t,0,0,0,[[1.62,1.98],[1.58,2.10],[1.0,2.42],[.32,2.60],[0,2.62]],n,(j,i)=>i%2?0xffffff:0xfff2d8);for(let i=0;i<n;i++)for(let k=0;k<3;k++){const a=(i+k/3)/n*6.28319,b=(i+(k+1)/3)/n*6.28319,h=q=>1.98-.10-.07*Math.sin(Math.PI*q);const p=(q,y)=>[Math.cos(q)*1.62,y,Math.sin(q)*1.62];const c=i%2?0xffffff:0xfff2d8;t.quad(p(b,h((k+1)/3)),p(a,h(k/3)),p(a,1.98),p(b,1.98),c);t.quad(p(a,h(k/3)),p(b,h((k+1)/3)),p(b,1.98),p(a,1.98),c);}
  dmPot(u,0,0,0,[[1.24,.66],[1.22,.60],[1.20,.0],[0,0]],n,[0xe8d8b8,0xe8d8b8,0xa87848]);dmPot(u,0,0,0,[[0,-.12],[1.12,-.10]],n,0x6a4a34);dmPot(u,0,0,0,[[0,2.40],[1.0,2.32],[1.56,2.02]],n,(j,i)=>0xf6e6c4);for(let i=0;i<4;i++){const a=.785+i*1.5708;u.tube([Math.cos(a)*1.24,.6,Math.sin(a)*1.24],[Math.cos(a)*1.24,2.06,Math.sin(a)*1.24],.03,.03,7,W.gold);}for(let i=0;i<24;i++){const a=i/24*6.28319,b=(i+1)/24*6.28319;u.tube([Math.cos(a)*1.25,.92,Math.sin(a)*1.25],[Math.cos(b)*1.25,.92,Math.sin(b)*1.25],.022,.022,5,W.gold);}
  const be=new GB();for(const e of[-1,1]){be.box(-.72,.01,e*.62-.22,.72,.42,e*.62+.22,0x8a5c36);be.box(-.72,.42,e*.62-.24,.72,.475,e*.62+.24,W.terra,true);be.box(-.72,.48,e*.86,.72,.80,e*.90,W.terra,true);}u.tube([0,2.55,0],[0,2.95,0],.05,.05,8,W.gold);u.tube([-.0,2.55,-1.45],[0,2.55,1.45],.035,.035,6,W.gold);for(const e of[-1,1])u.tube([0,2.55,e*1.3],[0,1.98,e*1.3],.03,.03,6,W.gold);
  DMO.im=dmInst(t.build(),fest_dmMat,DMO.N,DMP.far);DMO.im2=dmInst(u.build(),fest_dmMat,DMO.N,DMP.far);DMO.im3=dmInst(be.build(),fest_dmMat,DMO.N,DMP.far);const C=[0xf2902c,0xf2c63a,0xe8645a,0x86cbb2,0x5a9ad0,0xe79aa6];for(let i=0;i<DMO.N;i++)DMO.im.setColorAt(i,new THREE.Color(C[i%6]));yield;
  /* legs, axle, and the platform */
  const s=new GB(),K=[],zc=DMO.ZC,Y=DMO.HY;for(const e of[-1,1]){for(const q of[-1,1]){const a=[q*13,-.3,zc+e*5.2],b=[q*.7,Y+.4,zc+e*2.1];s.tube(a,b,.52,.34,10,W.white);for(let k=0;k<13;k++){const t=(k+.5)/13;dmBulb(null,lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)+e*.55,DMBC[k%5],k%4,.10);}s.box(q*13-1.1,-.3,zc+e*5.2-1.1,q*13+1.1,.5,zc+e*5.2+1.1,W.cream);dmSolid(q*13,zc+e*5.2,1.1,1.1);}
    for(const h of[.28,.56])s.tube([-13*(1-h),Y*h,zc+e*lerp(5.2,2.1,h)],[13*(1-h),Y*h,zc+e*lerp(5.2,2.1,h)],.17,.17,8,W.white);}
  s.tube([0,Y,zc-2.7],[0,Y,zc+2.7],.62,.62,18,W.gold,true);s.tube([0,Y,zc+2.7],[0,Y,zc-2.7],.62,.62,18,W.gold,true);
  const H=1.2;for(const[z0,z1]of[[45.2,49.55],[52.45,55.4]]){s.box(-5.4,-.2,z0,5.4,H-.06,z1,W.cream);for(let i=0;i<Math.round((z1-z0)/.24);i++)s.box(-5.45,H-.06,z0+i*.24,5.45,H,Math.min(z1,z0+i*.24+.21),i%2?0xc89a68:0xbb8d5c,true);}dmDeck(-5.4,45.2,5.4,49.55,H);s.quad([-3,0,39.2],[-3,H,45.2],[3,H,45.2],[3,0,39.2],0xc89a68);s.tri([-3,-.1,39.2],[-3,-.1,45.2],[-3,H,45.2],W.cream);s.tri([3,-.1,45.2],[3,-.1,39.2],[3,H,45.2],W.cream);dmDeck(-3,39.2,3,45.2,0,H,'z');
  dmRail(s,[[-3.05,39.2,0],[-3.05,45.2,H]]);dmRail(s,[[3.05,39.2,0],[3.05,45.2,H]]);dmRail(s,[[-5.4,45.3,H],[-3.05,45.3,H]]);dmRail(s,[[3.05,45.3,H],[5.4,45.3,H]]);dmRail(s,[[-5.4,45.3,H],[-5.4,49.4,H]]);dmRail(s,[[5.4,45.3,H],[5.4,49.4,H]]);{const[a,b]=dmW(0,51);addRect(a,b,5.4,1.35,0,DMP.Y-2,DMP.Y+3.4);}dmSolid(0,54,5.4,1.6);
  /* a hut for whoever minds it, and the name over the ramp */s.box(-9.2,-.1,45.4,-6.4,1.1,48.2,W.mint);s.box(-9.3,1.1,45.3,-6.3,1.2,48.3,W.white,true);for(const a of[-9.1,-6.5])for(const b of[45.5,48.1])s.cbox(a,1.85,b,.14,1.4,.14,W.white);dmPot(s,-7.8,2.5,46.8,[[2.3,0],[2.2,.14],[.2,1.3],[0,1.34]],12,(j,i)=>i%2?0xf2902c:W.cream);dmSolid(-7.8,46.8,1.45,1.45);fest_dmLamp(-7.8,45,6,[1,.75,.4]);
  for(const e of[-1,1])dmPot(s,e*4.7,0,38.4,[[.32,0],[.32,.5],[.18,.7],[.14,4.6],[.3,4.8],[.3,5.1],[0,5.3]],12,[W.sun,W.gold,0xf2902c,W.gold,W.gold]);dmPost(-4.7,38.4,.35);dmPost(4.7,38.4,.35);s.box(-4.9,4.0,38.25,4.9,5.7,38.55,0xf2902c,true);
  fest_dmSign(s,0,4.85,38.22,9.4,1.5,0,(c,Q,h)=>{c.fillStyle='#f2902c';c.fillRect(0,0,Q,h);dmText(c,'THE BIG ORANGE',Q/2,h*.54,Q*.9,h*.72,'#fff3d0','#8a3a10');},90);fest_dmSign(s,0,4.85,38.58,9.4,1.5,Math.PI,(c,Q,h)=>{c.fillStyle='#f2902c';c.fillRect(0,0,Q,h);dmText(c,'MIND YOUR HAT',Q/2,h*.54,Q*.9,h*.6,'#fff3d0','#8a3a10');},50);
  for(const e of[38.16,38.64]){dmRow(null,[-4.8,5.78,e],[4.8,5.78,e],.45,[0xffc23a,0xff7a3a],{ph:'run',sz:.07});dmRow(null,[-4.8,3.92,e],[4.8,3.92,e],.45,[0xffc23a,0xff7a3a],{ph:'run',sz:.07});}
  for(let a=0;a<6;a++)fest_dmLamp(Math.sin(a*1.047)*12,48+Math.cos(a*1.047)*5,13,[1,.52,.20]);fest_dmLamp(0,42,11,[1,.7,.35]);fest_dmLamp(0,34,12,[1,.62,.25]);
  const r=mulberry(62);DMP.still.push(dmStaff(r,{x:4.4,y:H,z:46.4,yaw:2.2,pose:4,top:0xf2902c,leg:W.cream}));for(let i=0;i<6;i++)DMP.still.push(dmLook(r,{x:-1.6+(i%2)*.7,z:37.4-i*.55,yaw:Math.PI+(r()-.5),pose:r()<.25?1:0,on:()=>i<7*dmBusy()}));dmMesh(s,fest_dmMat,DMP.far);});
