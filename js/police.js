/* ---------- the police ----------
   Ride badly for long enough and somebody notices: a patrol car turns up in your mirrors with its lights
   on, follows you until you pull in somewhere sensible, and an officer gets out for a word. Your mate sees
   it all too. Fines come off your wages; a first-timer who says sorry might get away with a warning. */
const POL={st:null,cool:80,rec:{},trail:[],speedT:0,pavT:0,wrongT:0,sig:null,t:0,eng:null};
const OFF={speeding:['Speeding','police-speeding','"That\'s a good bit over the limit. It\'s there for a reason, you know."'],red:['Jumping a red light','police-red','"You went straight through a red light back there."'],crash:['Careless riding','police-crash','"I saw you hit that car. You need to look where you\'re going."'],
  pavement:['Riding on the pavement','police-pavement','"The pavement\'s for people walking. Not for motorbikes."'],wrong:['Dangerous riding','police-wrong','"You were on the wrong side of the road. That\'s how people get killed."']};
try{POL.stops=+localStorage.getItem('lm-stops')||0;}catch(_){POL.stops=0;}

/* ---- the car and its officer, drawn from a plain state: {x,y,z,yaw,on,ox,oz,oyaw,walk,out,k} ----
   k is the country it set out from. Lead it over a border and it comes after you as it is, and sees the stop through: nobody swaps cars halfway up a hill */
/* The cars themselves, one sort for each country, are in js/polcars.js */
function makePatrol(k){const q=makePolCar(k),l=q.D.look;
  /* the officer: BODY.police in people.js has the hi-vis jacket, the radio and the cap */
  q.o=crowd(BODY.police,pplMat,1);scene.add(q.g,q.o);return Object.assign(q,{ph:0,look:{kind:'police',top:l.top,leg:l.leg,hair:l.hair,skin:l.skin,size:1.03,phase:0}});}
function drawPatrol(q,s,dt){const D=q.D,sit=!!(D.seat&&s&&!s.out);q.g.visible=!!s;q.o.visible=!!(s&&(s.out||sit));if(!s)return;const v=dt>0&&q.px!==undefined?Math.min(70,Math.hypot(s.x-q.px,s.z-q.pz)/dt):0;q.px=s.x;q.pz=s.z;
  q.g.position.set(s.x,s.y,s.z);{/* it lies as the ground does under its wheels */const c=Math.cos(s.yaw),n=Math.sin(s.yaw),w=D.wid?D.wid/2-.15:.8,L=D.wb/2,h=(u,v)=>surfaceH(s.x+u*c+v*n,s.z-u*n+v*c,s.y+.6),F=(h(-w,-L)+h(w,-L))/2,B=(h(-w,L)+h(w,L))/2,R=(h(w,-L)+h(w,L))/2,l=(h(-w,-L)+h(-w,L))/2,k=q.pt===undefined||dt<=0?1:1-Math.exp(-dt*7),lim=(a,m)=>clamp(a,-m,m);q.pt=lerp(q.pt||0,lim(Math.atan2(F-B,D.wb),.4),k);q.rl=lerp(q.rl||0,lim(Math.atan2(R-l,w*2),.3),k);q.g.rotation.order='YXZ';q.g.rotation.set(q.pt,s.yaw,q.rl);if(Math.abs((F+B)/2-s.y)<1)q.g.position.y=lerp(s.y,(F+B)/2,.8);}q.st=wheelTurn(q,s.yaw,v,D.wb,dt);q.ax.forEach((a,i)=>rollAxle(a,v*dt/D.r,i?0:q.st));
  polFlash(q,s.on,performance.now()/1000);
  if(q.o.visible){const w=s.walk&&!sit?1:0,c=Math.cos(s.yaw),n=Math.sin(s.yaw);q.am=sit?0:lerp(q.am||0,w,Math.min(1,dt*8));q.ph+=dt*8.2*q.am;q.look.phase=q.ph;
    if(sit)putPerson(q.o,0,q.look,s.x+D.seat[0]*c+D.seat[2]*n,s.y+D.seat[1],s.z-D.seat[0]*n+D.seat[2]*c,s.yaw,0,10);else putPerson(q.o,0,q.look,s.ox,surfaceH(s.ox,s.oz,s.y),s.oz,s.oyaw,q.am,s.walk?0:4);
    q.o.count=1;q.o.instanceMatrix.needsUpdate=true;for(const k of['iTop','iLeg','iHair','iMisc','iVar'])q.o.geometry.attributes[k].needsUpdate=true;}}
const POLCARS=new Map();
/* s.k: whose it is (POLN). Each rider's patrol keeps one of every sort it has turned up in */
function patrolFor(id,s,dt){let Q=POLCARS.get(id);if(!s){if(Q&&Q.q)drawPatrol(Q.q,null,dt);return;}if(!Q)POLCARS.set(id,Q={q:null,all:{}});const k=POLN[s.k]||POLN[0],q=Q.all[k]||(Q.all[k]=makePatrol(k));if(Q.q!==q){if(Q.q)drawPatrol(Q.q,null,dt);Q.q=q;q.px=undefined;}drawPatrol(q,s,dt);}
/* what your mate needs to draw it */
function polState(){const c=POL.car;return c?[c.x,c.y,c.z,c.yaw,c.on?1:0,c.out?1:0,c.ox||0,c.oz||0,c.oyaw||0,c.walk?1:0,c.k||0].map(v=>Math.round(v*100)/100):null;}
function polHeard(a){if(!Array.isArray(a)||a.length<10)return null;const n=a.map(v=>num(v,-1e5,1e5,0));return{x:n[0],y:n[1],z:n[2],yaw:n[3],on:!!n[4],out:!!n[5],ox:n[6],oz:n[7],oyaw:n[8],walk:!!n[9],k:Math.floor(num(a[10],0,POLN.length-1,0))};}

/* ---- noticing ---- */
const onCircuit=()=>Math.hypot(P.pos.x-TRK.x,P.pos.z-TRK.z)<260;
/* nobody patrols a track across the grass. There's nothing on it to be reckless near */
const polWild=()=>{const r=P.road&&P.road.r;return!!r&&(['altrk','algrass','alpath','trail','plank','path'].includes(r.cls)||!!r.noTraffic);};
function offence(k,chance,over){POL.rec={k,over:over||0};if(POL.st||POL.cool>0||MSG.step!==9||AB.bike>=0||onCircuit()||polWild()||Math.random()>chance*.5)return;startStop(k,over||0);}
function polCrash(){bikeHurt(16);offence('crash',.55);}
/* who ran into whom: v is the car. Yours if you were the one closing the gap; standing still, it never is */
function crashMine(v){const m=v.mesh.position,dx=P.pos.x-m.x,dz=P.pos.z-m.z,l=Math.hypot(dx,dz)||1,you=P.v*(Math.sin(P.yaw)*dx+Math.cos(P.yaw)*dz)/l,car=v.speed*(-Math.sin(v.yaw)*dx-Math.cos(v.yaw)*dz)/l;return P.v>1.5&&you>Math.max(1.2,car);}
function watchRiding(dt){
  const r=P.road,kmh=P.v*3.6;
  /* breadcrumbs, for the patrol car to follow */
  const T=POL.trail,l=T[T.length-1];if(!l||Math.hypot(l.x-P.pos.x,l.z-P.pos.z)>1.6){if(l&&Math.hypot(l.x-P.pos.x,l.z-P.pos.z)>30)T.length=0;T.push({x:P.pos.x,z:P.pos.z,y:P.pos.y,yaw:P.yaw});if(T.length>160)T.shift();}
  if(P.foot||AB.bike>=0||onCircuit()){POL.sig=null;return;}
  const lim=P.lastLim??100,ov=kmh-lim;if(lim&&r&&r.on&&ov>Math.max(14,lim*.16)){POL.speedT+=dt;if(POL.speedT>4){POL.speedT-=4;offence('speeding',.02+.035*Math.min(ov,110)/50,ov);}}else POL.speedT=Math.max(0,POL.speedT-dt*2);
  /* over the stop line on red */
  const s=sigAhead(P.pos.x,P.pos.z,P.yaw),q=POL.sig;if(s&&q&&s.a===q.a&&q.d>0&&s.d<=0&&P.v>2.5&&sigPhase(s.S,s.a.grp)===0)offence('red',.5);POL.sig=s;
  if(r&&P.v>7){const pave=!r.on&&r.d<r.r.half+3&&pavedAt(P.pos.x,P.pos.z,r.y)!==null;POL.pavT=pave?POL.pavT+dt:0;if(POL.pavT>2.5){POL.pavT=0;offence('pavement',.4);}
    /* the wrong side: right of the middle, going the way you're going */
    if(r.on&&['a','dual','b','ring','street','motorway'].includes(r.r.cls)){const f=(-Math.sin(P.yaw))*r.tx+(-Math.cos(P.yaw))*r.tz,a=r.r.pts[r.i-1],lat=(-(P.pos.x-a.x)*r.tz+(P.pos.z-a.z)*r.tx)*Math.sign(f);POL.wrongT=Math.abs(f)>.8&&lat>1.2?POL.wrongT+dt:0;if(POL.wrongT>5){POL.wrongT=0;offence('wrong',.4);}}else POL.wrongT=0;}
}

/* ---- pulling you over ---- */
function startStop(k,over){const T=POL.trail;let d=0,i=T.length-1;while(i>0&&d<62){d+=Math.hypot(T[i].x-T[i-1].x,T[i].z-T[i-1].z);i--;}if(d<34)return;
  const p=T[i];POL.st='chase';POL.k=k;POL.over=over;POL.t=0;POL.stopT=0;POL.warned=0;POL.back=d;POL.car={x:p.x,y:p.y,z:p.z,yaw:p.yaw,v:P.v,on:true,out:false,k:polNat(p.x,p.z)};
  if(!told('police'))tell('dispatch',['Is that a siren? Pull in on the left somewhere safe, switch nothing off and let them come to you. Arguing never helps.']);}
/* a point `back` metres behind you along the way you came */
function trailPt(back){const T=POL.trail;let d=Math.hypot(P.pos.x-T[T.length-1].x,P.pos.z-T[T.length-1].z),i=T.length-1;if(d>=back)return T[i];for(;i>0;i--){const s=Math.hypot(T[i].x-T[i-1].x,T[i].z-T[i-1].z);if(d+s>=back){const f=(back-d)/(s||1);return{x:lerp(T[i].x,T[i-1].x,f),z:lerp(T[i].z,T[i-1].z,f),y:lerp(T[i].y,T[i-1].y,f),yaw:T[i].yaw};}d+=s;}return T[0];}
/* is this a sensible place to stop? Off to the left, and not in the mouth of a junction */
function safeSpot(){const r=P.road;if(!r||!r.on)return true;if(r.r.cls==='pad')return true;for(const n of GNODES)if(Math.abs(n.x-P.pos.x)<16&&Math.abs(n.z-P.pos.z)<16&&n.out.length>2&&Math.hypot(n.x-P.pos.x,n.z-P.pos.z)<14)return false;
  const f=(-Math.sin(P.yaw))*r.tx+(-Math.cos(P.yaw))*r.tz,a=r.r.pts[r.i-1],lat=(-(P.pos.x-a.x)*r.tz+(P.pos.z-a.z)*r.tx)*(Math.sign(f)||1);return lat<-(r.r.half-(r.r.cls==='motorway'?4.6:r.r.cls==='ring'?3.2:2.9));}
function polSay(k,txt){const c=POL.car;toast('Officer',txt);HINT.t=4.6;sayAt('police-'+k,c.out?c.ox:c.x,c.y+1.6,c.out?c.oz:c.z,2);}
function fineOf(){const o=POL.over;return POL.k==='speeding'?Math.min(180,Math.round((40+o*1.4)/5)*5):{red:100,crash:80,pavement:50,wrong:90}[POL.k];}
const REPLIES=['Sorry, officer','I\'ve a delivery to make','That wasn\'t me'];
function polReply(i){if(POL.st!=='ask')return;POL.ans=i;POL.st='verdict';POL.t=0;}
addEventListener('keydown',e=>{if(POL.st==='ask'&&!phoneOpen&&!paused&&/^[1-3]$/.test(e.key))polReply(+e.key-1);});
function walkTo(c,x,z,dt){const dx=x-c.ox,dz=z-c.oz,d=Math.hypot(dx,dz);if(d<.12){c.walk=false;return true;}const s=Math.min(d,1.5*dt);c.ox+=dx/d*s;c.oz+=dz/d*s;c.oyaw=Math.atan2(-dx,-dz);c.walk=true;return false;}
const doorAt=c=>{const[x,z]=POLV[POLN[c.k||0]].door;return[c.x+Math.cos(c.yaw)*x+Math.sin(c.yaw)*z,c.z-Math.sin(c.yaw)*x+Math.cos(c.yaw)*z];};
function polCharge(amt,why){P.cash-=amt;ledger('Fine: '+why,-amt);note('Bank','£'+amt+' · Fine: '+why.toLowerCase());}
function endStop(){POL.st=null;POL.car=null;POL.cool=300;}
function updatePolice(dt,live){
  if(live&&dt){if(['hello','why','ask','verdict','done'].includes(POL.st)&&POL.car){const c=POL.car;c.oyaw=turn_(c.oyaw,Math.atan2(-(bodyX()-c.ox),-(bodyZ()-c.oz)),1-Math.exp(-dt*6));}POL.cool-=dt;watchRiding(dt);POL.t+=dt;const c=POL.car;
    const still=P.v<.5&&!(P.rev>.1),bx=bodyX(),bz=bodyZ(),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
    if(POL.st&&(AB.bike>=0||Math.hypot(c.x-P.pos.x,c.z-P.pos.z)>420)){if(POL.st==='chase'||POL.st==='park')byPost();else endStop();}
    else if(POL.st==='chase'){
      /* close up along your own tracks, quicker than you can go */
      const want=still?8.5:15,gap=POL.back;c.v=clamp(P.v+(gap-want)*.55,0,Math.max(64,P.v+8));const mv=P.v;POL.back=Math.max(want*.98,POL.back+(mv-c.v)*dt);const p=trailPt(POL.back);c.x=lerp(c.x,p.x,1-Math.exp(-dt*9));c.z=lerp(c.z,p.z,1-Math.exp(-dt*9));c.y=lerp(c.y,surfaceH(c.x,c.z,p.y),1-Math.exp(-dt*9));let d=p.yaw-c.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));c.yaw+=d*Math.min(1,dt*6);
      if(still&&POL.back<10.5){POL.stopT+=dt;if(POL.stopT>1){if(safeSpot()||POL.stopT>9){POL.st='park';POL.t=0;}else if(!POL.warned){POL.warned=1;polSay('nothere','"Not here! Pull in on the left, where it\'s safe."');}}}else{POL.stopT=0;if(!still)POL.warned=0;}
      if(POL.t>80)byPost();}
    else if(POL.st==='park'){if(POL.t>1.1){c.out=true;[c.ox,c.oz]=doorAt(c);POL.st='walk';POL.t=0;}}
    else if(['walk','hello','why','ask','verdict','done'].includes(POL.st)&&Math.hypot(P.pos.x-c.x,P.pos.z-c.z)>15){   /* rode off */
      c.out=false;POL.st='chase';POL.t=20;POL.over+=30;POL.fled=1;POL.back=Math.hypot(P.pos.x-c.x,P.pos.z-c.z);polSay('nothere','"Oi! Stop right there!"');}
    else if(POL.st==='walk'){const tx=P.foot?bx+(c.ox-bx)/(Math.hypot(c.ox-bx,c.oz-bz)||1)*1.3:P.pos.x-fz*1.25+fx*.25,tz=P.foot?bz+(c.oz-bz)/(Math.hypot(c.ox-bx,c.oz-bz)||1)*1.3:P.pos.z+fx*1.25+fz*.25;if(walkTo(c,tx,tz,dt)||POL.t>14){c.walk=false;POL.st='hello';POL.t=0;polSay('hello','"Right then. Do you know why I\'ve stopped you?"');}}
    else if(POL.st==='hello'){if(POL.t>4){POL.st='why';POL.t=0;polSay(OFF[POL.k][1].slice(7),OFF[POL.k][2]);}}
    else if(POL.st==='why'){if(POL.t>4.8){POL.st='ask';POL.t=0;POL.ans=-1;}}
    else if(POL.st==='ask'){HINT.s=REPLIES.map((s,i)=>(i+1)+': '+s).join('     ');HINT.t=.2;if(POL.t>10)polReply(-1);}
    else if(POL.st==='verdict'){if(!POL.ruled){POL.ruled=1;let f=fineOf()*(POL.fled?2:1);POL.warn=POL.ans===0&&!POL.fled&&(POL.stops===0||Math.random()<.2);if(POL.ans===0)f=Math.round(f*.8/5)*5;if(POL.ans===2)f+=20;POL.amt=f;
        if(POL.ans===2)polSay('argue','"I\'ve got it all on camera. I\'d leave it there, if I were you."');}
      if(POL.t>(POL.ans===2?4.6:.2)){POL.stops++;try{localStorage.setItem('lm-stops',POL.stops);}catch(_){}if(POL.warn)polSay('warn','"I\'ll let you off with a warning this time. Don\'t make me regret it."');else{polSay('fine','"I\'m giving you a fine for that. Slow down, and look after yourself."');polCharge(POL.amt,OFF[POL.k][0]);}POL.ruled=0;POL.st='done';POL.t=0;}}
    else if(POL.st==='done'){if(POL.t>4.8){POL.st='back';POL.t=0;POL.fled=0;polSay('bye','"Off you go, then. Ride safe."');}}
    else if(POL.st==='back'){const[x,z]=doorAt(c);if(walkTo(c,x,z,dt)||POL.t>16){c.out=false;c.on=false;POL.st='off';POL.t=0;c.v=0;}}
    else if(POL.st==='off'&&POL.t>1.4){/* pull out round you and away up the road */
      c.v=Math.min(17,c.v+4*dt);const r=roadAt(c.x,c.z,c.y);let tx=-Math.sin(c.yaw),tz=-Math.cos(c.yaw),px=c.x+tx*12,pz=c.z+tz*12;if(r&&r.d<30){const s=Math.sign(tx*r.tx+tz*r.tz)||1,q=roadPointAt(r.r,lerp(r.r.pts[r.i-1].s,r.r.pts[r.i].s,r.t)+s*13),o=(LANES[r.r.cls]||[2.3])[0];px=q.x+q.tz*s*o;pz=q.z-q.tx*s*o;}
      let d=Math.atan2(-(px-c.x),-(pz-c.z))-c.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));c.yaw+=clamp(d,-1.1*dt,1.1*dt)*Math.min(1,c.v/3);c.x-=Math.sin(c.yaw)*c.v*dt;c.z-=Math.cos(c.yaw)*c.v*dt;c.y=lerp(c.y,surfaceH(c.x,c.z,c.y),1-Math.exp(-dt*9));
      if(POL.t>26||Math.hypot(c.x-bx,c.z-bz)>240)endStop();}
  }
  patrolFor('me',POL.car,dt);for(const[id,m]of COOP.mates)patrolFor(id,m.s.pol,dt);for(const id of POLCARS.keys())if(id!=='me'&&!COOP.mates.has(id))patrolFor(id,null,dt);
  if(audio&&audio.L){let c=POL.car;if(!c||!c.on)for(const m of COOP.mates.values())if(m.s.pol&&m.s.pol.on)c=m.s.pol;const E=POL.eng||(POL.eng={}),t=audio.ac.currentTime,on=live&&c&&c.on&&!(c===POL.car&&POL.st!=='chase');
    /* some countries have a siren of their own; the ordinary one stands in for the rest */
    const n=c&&{norvale:'police-siren-nv',dalmalio:'police-siren-dm',altanuur:'police-siren-al'}[POLN[c.k||0]]||'police-siren',w=c?SFX[n]?n:'police-siren':'';if(w&&!E[w])E[w]=ambLoop(w,true);
    for(const k in E){const e=E[k];if(!e)continue;if(c&&k===w){setPos(e.pan,c.x,c.y+1.5,c.z);/* heard over an engine, a helmet and the wind, and from a good way off */const d=Math.hypot(c.x-bodyX(),c.z-bodyZ());e.k=1.5+1.1*smooth(8,60,d)+.5*(P.foot?0:clamp(P.v/40,0,1));}e.g.gain.setTargetAtTime(on&&k===w?e.k||1.5:0,t,.25);}}
  polParkTick();SIGS.paint();
}
/* you got away, so it comes through the letterbox instead */
function byPost(){const f=fineOf()+120;polCharge(f,'Failing to stop');endStop();}
