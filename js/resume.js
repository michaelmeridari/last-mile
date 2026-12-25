/* ---------- where you left off, and a good rest ----------
   Every few seconds, and as the page closes, the game notes where you and the bike are (localStorage lm-where). Next time you start from
   there instead of your bed, unless you'd rather not: there's a line under the start button for that.
   A place is only noted when you're simply standing, sitting or riding: on a ferry, a train, a horse, skis, a ride or a kayak, it's the last
   ordinary place before it.
     RSM.at     what was kept from last time. RSM.go(): put me there. RSM.done: that's what happened
   A rest: two hours at home, by the game's clock while you're there or by the real one while you're away, and the cold takes twice as long
   to get to you; three times, if you've been to bed there. It lasts RESTFOR real seconds of being out and about.
     RSTD       k 1, 2 or 3; left: seconds; in: game hours at home so far; bed: slept there on this visit */
const RSM={at:null,done:false,t:3,skip:false},RSTD={k:1,left:0,in:0,bed:false,h0:0},RESTFOR=1800;
try{const q=JSON.parse(localStorage.getItem('lm-where')||'null');if(q&&Array.isArray(q.b)&&Array.isArray(q.f)&&q.b.concat(q.f).slice(0,3).every(Number.isFinite)&&q.f.slice(0,3).every(Number.isFinite))RSM.at=q;}catch(_){}
try{const q=JSON.parse(localStorage.getItem('lm-rest')||'null');if(q){RSTD.k=num(q.k,1,3,1);RSTD.left=num(q.l,0,RESTFOR,0);RSTD.in=num(q.i,0,2,0);RSTD.bed=!!q.b;}}catch(_){}
const ownHome=()=>HM.cur&&HOMES.some(h=>HOWN.own.has(h.k)&&hbOf(h)===HM.cur&&(HM.cur.k!=='tower'||h.lv===HM.lv));
const restKeep=()=>{try{localStorage.setItem('lm-rest',JSON.stringify({k:RSTD.k,l:Math.round(RSTD.left),i:Math.round(RSTD.in*100)/100,b:RSTD.bed?1:0}));}catch(_){}};
function restUp(k){const was=RSTD.k;RSTD.k=Math.max(k,RSTD.left>0?RSTD.k:1);RSTD.left=RESTFOR;if(RSTD.k>was&&started)note('You','Rested. The cold takes '+(RSTD.k===3?'three times':'twice')+' as long to get to you');phoneT=0;restKeep();}
const restK=()=>RSTD.left>0?RSTD.k:1,restWord=()=>RSTD.left>0?'*Rested: '+(RSTD.k===3?'three times':'twice')+' as warm for '+Math.max(1,Math.ceil(RSTD.left/60))+' min':'';
/* an ordinary place to be? */
const rsmOK=()=>started&&!LWT.on&&!DMR.on&&!TKV.on&&!SK.on&&!SK.held&&!SLD.held&&HO.me<0&&AB.foot<0&&AB.bike<0&&TRV.on.foot<0&&TRV.on.bike<0&&!RES.car&&!(FT.hop>0)&&P.crashT<=0&&!(HM.cur&&(HM.st||HM.car>=0));
const r2=v=>Math.round(v*100)/100;
function rsmKeep(){if(!rsmOK())return;const s=CINE.sit,q={t:Date.now(),b:[r2(P.pos.x),r2(P.pos.y),r2(P.pos.z),r2(P.yaw)],foot:P.foot?1:0,f:P.foot?[r2(s&&s.from?s.from[0]:FT.x),r2(FT.y||0),r2(s&&s.from?s.from[1]:FT.z),r2(FT.yaw)]:[r2(P.pos.x),r2(P.pos.y),r2(P.pos.z),r2(P.yaw)],w:Math.round(P.warm),n:HM.cur?(HM.cur.name||'home'):P.inside?P.inside.name||'':placeOf(bodyX(),bodyZ()).name};
  if(CINE.on)q.f[1]=r2(P.inside.y);if(HM.cur){q.h=HM.cur.k;q.lv=HM.lv;q.own=ownHome()?1:0;}try{localStorage.setItem('lm-where',JSON.stringify(q));}catch(_){}}
addEventListener('pagehide',()=>{rsmKeep();restKeep();});document.addEventListener('visibilitychange',()=>{if(document.hidden){rsmKeep();restKeep();}});
/* put me back */
function rsmGo(){const q=RSM.at;if(!q||RSM.skip||visaBars(q.b[0],q.b[2])||visaBars(q.f[0],q.f[2]))return false;
  const bike=()=>{P.pos.set(q.b[0],surfaceH(q.b[0],q.b[2],q.b[1]),q.b[2]);P.yaw=q.b[3]||0;Object.assign(DRY,{x:q.b[0],z:q.b[2],yaw:P.yaw,nx:q.b[0],nz:q.b[2],nyaw:P.yaw,t:.7});};
  P.v=P.rev=P.steer=P.lean=0;lookYaw=lookPitch=0;trafficFill=true;P.warm=num(q.w,0,100,100);
  if(q.h){const B=HBLD.find(b=>b.k===q.h)||DMHOUSE[q.h];if(!B)return false;const inn=()=>{const H=HBLD.find(b=>b.k===q.h);if(!H||!H.g||!H.levels||!H.levels[q.lv])return;bike();P.foot=true;FT.x=q.f[0];FT.z=q.f[2];FT.y=H.y+H.levels[q.lv].y;FT.yaw=q.f[3]||0;FT.pitch=0;FT.stair=FT.lx=FT.lz=undefined;Object.assign(HM,{cur:H,lv:q.lv,st:0,car:-1,bal:false,y:FT.y,wx:FT.x,wz:FT.z});H.in.y=FT.y;P.inside=H.in;};
    if(!B.g||!B.levels){dmWait(q.h,{x:q.b[0],z:q.b[2],y:q.b[1],yaw:q.b[3]||0},inn);return true;}inn();return true;}
  HM.cur=null;P.inside=null;bike();if(!q.foot){P.foot=false;return true;}
  P.foot=true;FT.x=q.f[0];FT.y=q.f[1];FT.z=q.f[2];FT.yaw=q.f[3]||0;FT.pitch=0;FT.stair=FT.lx=FT.lz=undefined;P.inside=shellAt(FT.x,FT.z);return true;}
/* the bit of the world to build behind the start card is the bit you left in */
if(RSM.at&&!visaBars(RSM.at.b[0],RSM.at.b[2])){const q=RSM.at.b;P.pos.set(q[0],surfaceH(q[0],q[2],q[1]),q[2]);P.yaw=q[3]||0;Object.assign(DRY,{x:q[0],z:q[2],yaw:P.yaw});}
{const g=$('go'),f=g.onclick;g.onclick=function(e){f.call(g,e);RSM.done=rsmGo();
   /* while you were out: a home to have been in, and long enough */const q=RSM.at;if(q&&q.own&&RSM.done&&Date.now()-q.t>72e5)restUp(RSTD.bed?3:2);};
 if(RSM.at&&!MKR.fresh){const p=document.createElement('p'),b=document.createElement('button');p.id='rsm';p.style.cssText='margin:10px 0 0;font-size:14px;opacity:.95;text-align:center';b.type='button';b.style.cssText='border:0;background:none;color:var(--acc);font:700 14px Rubik,sans-serif;text-decoration:underline;cursor:pointer;padding:6px';
   const say=()=>{const h=myHome(),bed=h?h.name.split(',')[0]:innName();p.textContent=RSM.skip?'You\'ll wake up at '+bed+'. ':'You\'ll start where you left off'+(RSM.at.n?': '+RSM.at.n:'')+'. ';b.textContent=RSM.skip?'Start where I left off':'Wake up at '+bed+' instead';p.append(b);};b.onclick=()=>{RSM.skip=!RSM.skip;say();b.focus();};say();g.after(p);}}
/* a night, or a nap, in a bed of your own */
{const f=sleepIn;sleepIn=function(till){const h=W.hour,d=W.day,own=ownHome();f(till);if(own)setTimeout(()=>{if(W.hour!==h||W.day!==d){RSTD.bed=true;RSTD.in=0;restUp(3);}},700);};}
function rsmTick(dt,live){const now=W.day*24+W.hour,dh=clamp(now-(RSTD.h0||now),0,12);RSTD.h0=now;if(!live)return;
  if(ownHome()){RSTD.in+=dh;if(RSTD.in>=2){RSTD.in=0;if(RSTD.k<2||RSTD.left<RESTFOR-60)restUp(RSTD.bed?3:2);}if(RSTD.left>0)RSTD.left=RESTFOR;}
  else{RSTD.in=0;if(RSTD.left>0&&!P.inside){RSTD.left-=dt;if(RSTD.left<=0){RSTD.left=0;RSTD.k=1;RSTD.bed=false;restKeep();note('You','The good of that rest has worn off');}}}
  if((RSM.t-=dt)>0)return;RSM.t=3;rsmKeep();if(RSTD.left>0)restKeep();}
