/* ---------- swimming ----------
   Anywhere there's water deeper than your middle: walk in, or go over the side of Nino's boat (tap E). WASD as ever, Shift to go faster.
   Out again by walking up a beach, or E at a quay, a jetty or a boat. Fishing jumpers and long coats float well enough.
     SWM.on     you're swimming. main.js: swmGo() says whether you may go in (or the old rule: you stop at the edge), swmY() how low you sit in it
     swmWet(x,y,z)  is somebody there in the water? The same sums for your mates, so nothing extra is sent
   What it does to a body is swmPose, from courierWalk. Swimwear: the end of JACKETS and TROUSERS (longcoats.js: lcSwim), whose skin is yours. */
const SWM={on:false,w:0,t:0,ph:0,amp:0,climb:null,ct:0,st:0,said:0,cold:0};
const SWD=1.24;                     /* how much of you is under */
const swmWet=(x,y,z)=>{const w=waterAt(x,z);return w!==null&&w!==undefined&&w-y>.62&&w-y<2.2&&deep(x,z,surfaceH(x,z,y-1));};
const swmMay=()=>P.foot&&!P.inside&&AB.foot<0&&!HM.cur&&!DMR.on&&!TKV.on&&!SHF.work&&!SK.held&&!SLD.held&&!CINE.sit&&HO.me<0;
/* called with where you want to be; false: stop at the edge */
function swmGo(x,z,px,pz){if(P.job&&P.job.at==='hand'){if(performance.now()-SWM.said>6000){SWM.said=performance.now();toast('Not with a parcel','It says keep dry on it');}return false;}
  if(visaBars(x,z)&&!visaBars(px,pz))return false;const w=waterAt(x,z);if(w===null||w===undefined)return false;
  if(!SWM.on){SWM.on=true;SWM.t=0;SWM.w=w;sfx('bath-splash',.7);if(Math.abs(w)<.6)splashAt(x,z,.7);FT.hop=0;if(!told('swim'))toast('In you go',keyText('Shift')+' to swim faster. Walk up a beach, or '+keyText('E')+' to climb out');}
  return true;}
/* a quay, a jetty or a wall in front of you */
const swmWall=(x,z)=>SWM.on&&surfaceH(x,z,FT.y===undefined?0:FT.y)>SWM.w+.42;
const swmK=()=>SWM.on?(keys['shift']?.54:.80):1;
/* over the side of a boat */
function swmFrom(b){const o=dmrdMine();if(!o)return;const c=Math.cos(b.yaw),s=Math.sin(b.yaw),q=o.seat&1?-1.1:.7;let X=null;for(const k of[-2.1,2.1]){const x=b.x+c*k+s*q,z=b.z-s*k+c*q;if(deep(x,z,surfaceH(x,z,-1))){X=[x,z];break;}}if(!X){toast('It\'s too shallow just here');return;}
  dmrdLeave();DMRD.land=null;FT.x=X[0];FT.z=X[1];FT.y=-SWD;FT.stair=FT.lx=FT.lz=undefined;SWM.on=false;swmGo(X[0],X[1],X[0],X[1]);if(b.by)b.by=[FT.x,FT.z];}
/* once a frame, after your feet have been put on the ground */
function swmTick(dt,live){const S=SWM,was=S.on;if(!swmMay()){S.on=false;return;}
  if(was||live){const y=FT.y??0,w=waterAt(FT.x,FT.z);S.on=w!==null&&w!==undefined&&y-w<.35&&deep(FT.x,FT.z,surfaceH(FT.x,FT.z,Math.min(y,w-.6)));if(S.on)S.w=w;}
  if(!S.on){if(was){sfx('bath-splash',.35);S.climb=null;}return;}
  S.t+=dt;const mv=(keys['w']||keys['s']||keys['a']||keys['d']||keys['arrowup']||keys['arrowdown']||keys['arrowleft']||keys['arrowright'])&&live;S.amp=lerp(S.amp,mv?1:0,Math.min(1,dt*3));S.ph+=dt*lerp(1.5,keys['shift']&&mv?5.2:3.5,S.amp);
  const want=S.w-SWD+.035*Math.sin(S.t*1.7)+.05*S.amp*Math.sin(S.ph);FT.y=S.t<.7?lerp(FT.y,want,Math.min(1,dt*7)):want;FT.hop=0;
  if(live&&S.amp>.5&&Math.floor(S.ph/6.2832)!==S.st){S.st=Math.floor(S.ph/6.2832);sfx('bath-splash',.20+Math.random()*.09);if(Math.abs(S.w)<.6)splashAt(FT.x-Math.sin(FT.yaw)*.8,FT.z-Math.cos(FT.yaw)*.8,.16);}
  /* the lakes up north aren't for long */
  if(live){const l=landOf(FT.x,FT.z);P.warm=clamp(P.warm-dt*({norvale:2.2,altanuur:1.1,yunhai:.5,aldmoor:.45}[l]??.02),0,100);if(P.warm<35&&!S.cold){S.cold=1;toast('That\'s cold','Out you get, and find something hot');}if(P.warm>60)S.cold=0;}
  if((S.ct-=dt)<0){S.ct=.2;S.climb=swmOut();}}
/* somewhere to pull yourself out: the boat, or the nearest bit of quay or jetty */
function swmOut(){if(typeof DMBO!=='undefined'&&DMBO.ready){let b=null,bd=3.4;for(const q of DMBO.B){const d=Math.hypot(q.x-FT.x,q.z-FT.z);if(d<bd){bd=d;b=q;}}if(b){const i=b.i*2,a=dmrdTaken('b',i),c=dmrdTaken('b',i+1);if(!(a&&c))return{say:'E: Climb aboard',f(){SWM.on=false;dmrdOn('b',a?i+1:i);}};}}
  for(const r of[.9,1.5,2.2])for(let k=0;k<12;k++){const a=FT.yaw+(k&1?-1:1)*Math.ceil(k/2)*.5236,x=FT.x-Math.sin(a)*r,z=FT.z-Math.cos(a)*r,h=surfaceH(x,z,99);if(h<SWM.w+.30||h>SWM.w+4.2||deep(x,z,h)||visaBars(x,z))continue;const X=x-Math.sin(a)*.45,Z=z-Math.cos(a)*.45,H=surfaceH(X,Z,99);if(Math.abs(H-h)>.5)continue;const c=collideWorld(X,Z,.3,H);if(c.hit)continue;return{say:'E: Climb out',f(){SWM.on=false;FT.x=X;FT.z=Z;FT.y=H;FT.stair=FT.lx=FT.lz=undefined;FT.hop=0;sfx('bath-splash',.5);sfx('step-wood',.5);}};}
  return null;}
{const f=bikesPrompt;bikesPrompt=function(pr){return SWM.on?(SWM.climb?SWM.climb.say:SWM.t<5?'Shift: Swim faster':''):f(pr);};}
{const f=bikesUse;bikesUse=function(){if(SWM.on){const c=SWM.climb;if(c){SWM.climb=null;c.f();}return true;}return f();};}
/* ---- pools. A house can have B.pools: [{x0,x1,z0,z1,w,h}], the water's edges, its height and how deep, in the house's own directions; led: a ledge along the z0 side, by how wide and how high. The z1 side is where the water goes over */
let _swB=null,_swT=0,_swP=false;
function swmPool(x,z,m){m=m||0;const n=performance.now();if(n>_swT){_swT=n+900;_swB=HBLD.find(b=>b.pools&&Math.abs(b.x-x)<60&&Math.abs(b.z-z)<60)||null;}const B=_swB;if(!B)return null;const[u,v]=toLocal(B,x,z);for(const q of B.pools)if(u>q.x0-m&&u<q.x1+m&&v>q.z0-m&&v<q.z1)return{B,q,u,v};return null;}
{const f=waterAt;waterAt=function(x,z){const p=_swB||HBLD.length?swmPool(x,z):null;return p&&p.v>p.q.z0+(p.q.led?p.q.led[0]:0)?p.B.y+p.q.w:f(x,z);};}
{const f=surfaceH;surfaceH=function(x,z,y){const p=HBLD.length?swmPool(x,z):null;return p?p.B.y+(p.q.led&&p.v<=p.q.z0+p.q.led[0]?p.q.led[1]:p.q.w-p.q.h):f(x,z,y);};}
/* in from the side, and out again on it */
const swmEdge=()=>{if(SWM.on||!swmMay()||P.job&&P.job.at==='hand')return null;const p=swmPool(FT.x,FT.z,1.35);return p&&!swmPool(FT.x,FT.z)?p:null;};
function swmPlunge(){const p=swmEdge();if(!p)return false;const q=p.q,l=q.led?q.led[0]:0,[x,z]=toWorld(p.B,clamp(p.u,q.x0+.8,q.x1-.8),clamp(p.v,q.z0+l+.7,q.z1-.9));FT.x=x;FT.z=z;FT.y=p.B.y+q.w-.5;FT.stair=FT.lx=FT.lz=undefined;swmGo(x,z,x,z);return true;}
{const f=swmOut;swmOut=function(){const p=swmPool(FT.x,FT.z);if(!p)return f();const q=p.q,c=[[p.u-q.x0,q.x0-.85,p.v],[q.x1-p.u,q.x1+.85,p.v],[p.v-q.z0-(q.led?q.led[0]:0),p.u,q.z0-.9]].sort((a,b)=>a[0]-b[0])[0];if(c[0]>1.7)return null;const[x,z]=toWorld(p.B,c[1],c[2]);return{say:'E: Climb out',f(){SWM.on=false;FT.x=x;FT.z=z;FT.y=p.B.y+.06;FT.stair=FT.lx=FT.lz=undefined;FT.hop=0;sfx('bath-splash',.5);}};};}
{const f=bikesPrompt;bikesPrompt=function(pr){const s=f(pr);_swP=!/(^|\s)(Hold )?E: /.test(s||'')&&!!swmEdge();return _swP?'E: Into the pool'+(s?'  ·  '+s:''):s;};}
{const f=bikesUse;bikesUse=function(){return f()||_swP&&swmPlunge();};}
/* ---- a body in the water: upright and treading it, or stretched out and doing something like breaststroke ---- */
function swmPose(c,ph,a){const tm=FX.time.value+c.seed,k=c.fp?.55:1,A=a*k,p=a>.3?ph:tm*1.7,s=Math.sin(p),pull=.5-.5*Math.cos(p),P1=c.pole||(c.pole=_V(0,0,0));
  courierTrunk(c,0,lerp(.96,1.06,A),.34*A,.10+.92*A,0,0,0,0);if(c.head)/* looking where you're going, not at the sky */c.head.rotation.set(.10-.02*A,.06*Math.sin(tm*.6),0);
  for(const i of[0,1]){const e=i?1:-1,S=c.sho[i];
    if(c.fp){c.wr[i].set(e*lerp(.12+.42*pull,.34+.10*Math.sin(tm*1.9+i),1-a),1.27-.05*pull,lerp(-.66+.40*pull,-.34-.07*Math.cos(tm*1.9+i),1-a));P1.set(e*1.0,-.35,.2);}
    else{c.wr[i].set(S.x+e*lerp(.30+.08*Math.sin(tm*1.9),.02+.42*pull,a),S.y-lerp(.24,.06+.10*pull,a),S.z-lerp(.26,.50-.44*pull,a));P1.set(e*.9,-.2,.4);}
    c.mitt[i].visible=true;courierArm(c,i,bend(S,c.wr[i],ARM[0],ARM[1],P1,c.j));mittPalm(c,i,-1.45);
    const kick=.5-.5*Math.cos(p-1.2),w=Math.sin(tm*2.1+i*3.14);c.an[i].set(e*lerp(.13,.10+.24*kick,a),lerp(.12+.05*w,.62+.10*kick,a),lerp(.06+.14*w,1.02-.34*kick,a));}
  courierLegs(c,.5);}
{const f=courierWalk;courierWalk=function(c,ph,amp,wave){if(c.swim&&!c.sit&&!wave){swmPose(c,c===(MYSELF&&MYSELF.walk)?SWM.ph:ph,c===(MYSELF&&MYSELF.walk)?SWM.amp:Math.min(1,amp*2.2));return;}f(c,ph,amp,wave);};}
/* which bodies are in it: your own, and your mates' */
{const f=updateMyself;updateMyself=function(dt){if(MYSELF)MYSELF.walk.swim=SWM.on;for(const m of COOP.mates.values())if(m.walk){const at=m.s.foot&&!m.s.inside&&m.fy!==undefined;if((m.swT=(m.swT||0)-dt)<0){m.swT=.25;m.walk.swim=at&&!(m.s.dm&&m.s.dm.v)&&swmWet(m.fx,m.fy,m.fz);}}f(dt);};}
/* skin that's part of what you're wearing is always whoever's wearing it */
for(const j of JACKETS)if(j.bare){for(const k of j.bare)if(k!=='c')Object.defineProperty(j,k,{get:()=>C_SKIN,configurable:true});if(j.bare.includes('c'))Object.defineProperty(j,'c',{get:()=>[C_SKIN,C_SKIN],configurable:true});}
for(const t of TROUSERS)if(t.bareFeet)Object.defineProperty(t,'esp',{get:()=>[C_SKIN,C_SKIN],configurable:true});
for(const j of JACKETS)if(j.legs&&j.legs.bareFeet)Object.defineProperty(j.legs,'esp',{get:()=>[C_SKIN,C_SKIN],configurable:true});
