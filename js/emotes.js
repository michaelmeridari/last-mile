/* ---------- saying things without saying them: G on foot ----------
   A tap waves, as ever. Hold it and there's a wheel: what you can do with your hands on the inside, the club's dances round the outside. Move the mouse, let go.
   EMO.m   what you're up to: 1 to 8 are MOVES (club.js), 9 to 15 are below. It goes to the others as s.e (coop.js), the same way a dance does, and
           clubPose() plays it on whoever it is. EMO.low: how far down your eyes are, sat on the ground */
const EMO={m:0,t:0,low:0,h:0,open:false,x:0,y:0,pick:0,cv:null,L:[]};
const EMON=['Wave','Blow a kiss','Clap','Cheer','Bow','Shrug','Despair','Sit down'],EMOT={9:2.7,10:4.2,11:3.4,12:3.0,13:2.4,14:3.6};
const emoClub=()=>!!CLUB.sh&&Math.hypot(CLUB.sh.fx-bodyX(),CLUB.sh.fz-bodyZ())<185;
const emoCan=()=>P.foot&&started&&!paused&&!boardOpen&&!phoneOpen&&!CINE.sit&&HO.me<0&&!DMR.on&&!TKV.on&&!SHF.work&&!SK.on&&!SK.held&&!SK.lift&&!SLD.held&&!SLD.on&&!SWM.on&&!LT.on&&!HOLD.on&&!CAM.on&&!FNT.on&&!snek.on&&!(P.job&&P.job.at==='hand');
const emoWave=()=>{COOP.wave++;COOP.waveT=2.4;};
function emoDown(){if(!emoCan()){emoWave();return;}EMO.h=performance.now();EMO.open=false;}
function emoUp(){const o=EMO.open,h=EMO.h;EMO.h=0;if(o){emoShow(false);if(EMO.pick)emoGo(EMO.pick);}else if(h)emoWave();}
function emoGo(n){/* 1 to 8 a dance, 9 a wave, then the rest */
  if(n===9){emoStop();if(CLUB.dance)clubStop();emoWave();return;}const m=n<9?n:n-1;COOP.waveT=0;
  if(CLUB.dance){if(m<9){CLUB.dance=m;return;}clubStop();}
  if(EMO.m===m&&m===15){emoStop();return;}EMO.m=m;EMO.t=0;if(MYSELF)MYSELF.walk.dm=0;}
function emoStop(){EMO.m=0;}
const emoPrompt=()=>EMO.t>6?'':EMO.m<9?MOVES[EMO.m]+'  ·  1 to 8: Change move  ·  V: '+(V3.on?'Your own eyes':'See yourself')+'  ·  Walk off to stop':V3.on?'':'V: See yourself'+(EMOT[EMO.m]?'':'  ·  Walk off to stop');
/* where everything is, t seconds in: the same list of numbers as a dance (club.js) */
function emoMove(m,t,o,c){for(let i=0;i<C_REST.length;i++)o[i]=C_REST[i];const S=(a,b)=>smooth(a,b,t),W=(i,x,y,z)=>{o[8+i*3]=x;o[9+i*3]=y;o[10+i*3]=z;},mixW=(i,A,k)=>{for(let q=0;q<3;q++)o[8+i*3+q]=lerp(o[8+i*3+q],A[q],k);};
  if(m===9){const u=S(0,.35),v=S(.85,1.35),e=S(2.1,2.6);mixW(1,[.03,1.50,-.27],u);mixW(1,[.20,1.38,-.62],v);mixW(1,[.25,.90,-.06],e);o[3]=.015+.05*v*(1-e);o[24]=-.06*u*(1-v)+.06*v*(1-e);o[26]=.12*v*(1-e);
    if(t>1.1&&!(c.kiss===c.e0)){c.kiss=c.e0;emoHeart(c);}}
  else if(m===10){const q=Math.abs(Math.cos(t*Math.PI*3.2)),k=S(0,.2);for(const i of[0,1]){const s=i?1:-1;mixW(i,[s*(.035+.13*q),1.24+.02*q,-.38],k);}o[3]=.03;o[24]=.03*Math.sin(t*10);const n=Math.floor(t*3.2+.5);if(n>0&&c.clp!==n){c.clp=n;emoClap(c);}}
  else if(m===11){const j=Math.abs(Math.sin(t*Math.PI*1.7));for(const i of[0,1]){const s=i?1:-1;W(i,s*(.30+.05*j),1.72+.16*j,-.12);}o[1]=1.0-.05*(1-j);o[24]=.16;o[3]=-.04;o[5]=.04*Math.sin(t*5.3);}
  else if(m===12){const k=S(.15,.95)*(1-S(1.8,2.5));o[3]=.015+.78*k;o[2]=.10*k;o[1]=1.005-.02*k;mixW(1,[-.04,1.06,-.32],k);mixW(0,[-.38,.92,.10],k);o[24]=-.22*k;o[15]=.10;}
  else if(m===13){const k=S(.05,.3)*(1-S(1.5,2.0));for(const i of[0,1])mixW(i,[(i?1:-1)*.40,1.13+.03*k,-.30],k);o[26]=.20*k;o[24]=.05*k;o[1]=1.005+.004*k;}
  else if(m===14){const k=S(.05,.45)*(1-S(2.9,3.4));mixW(1,[.03,1.52,-.24],k);mixW(0,[-.12,1.10,-.22],k);o[3]=.015+.10*k;o[24]=-.34*k;o[25]=.10*k*Math.sin(t*5);}
  else if(m===15){const b=Math.sin(t*.7);o[1]=.13;o[3]=-.06+.01*b;o[2]=.06;for(const i of[0,1]){const s=i?1:-1;W(i,s*.30,.36,-.24);o[14+i*3]=-s*.10;o[15+i*3]=.085;o[16+i*3]=i?-.27:-.36;o[20+i]=.5;o[22+i]=s*.9;}o[25]=.14*Math.sin(t*.31);}
  return o;}
/* the numbers change what you're dancing, as they do in the club */
addEventListener('keydown',e=>{if(!EMO.m||EMO.m>8||e.repeat||!emoCan()||e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=rawKey(e);if(/^[1-8]$/.test(k)){EMO.m=+k;EMO.t=0;e.preventDefault();e.stopImmediatePropagation();}},true);
/* ---- a heart, off your hand ---- */
let _emoH=null;const _emoV=new THREE.Vector3();
function emoHeart(c){if(!_emoH)_emoH=canTex(128,128,g=>{g.clearRect(0,0,128,128);g.fillStyle='#ff5a78';g.beginPath();g.moveTo(64,112);g.bezierCurveTo(10,72,6,22,40,18);g.bezierCurveTo(54,17,62,28,64,38);g.bezierCurveTo(66,28,74,17,88,18);g.bezierCurveTo(122,22,118,72,64,112);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(42,42,9,13,.6,0,7);g.fill();});
  c.g.updateWorldMatrix(true,false);const yaw=c.g.rotation.y;for(let i=0;i<3;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:_emoH,transparent:true,depthWrite:false}));_emoV.copy(c.wr[1]);_emoV.z-=.10;m.position.copy(_emoV.applyMatrix4(c.g.matrixWorld));m.scale.setScalar(.001);scene.add(m);EMO.L.push({m,t:-i*.22,yaw,s:.12-.025*i,w:i*2.1});}}
function emoClap(c){if(!audio||W.mute)return;const d=Math.hypot(c.g.position.x-bodyX(),c.g.position.z-bodyZ());if(d>25)return;try{const ac=audio.ac,t=ac.currentTime;if(!EMO.nb){const b=EMO.nb=ac.createBuffer(1,ac.sampleRate*.09|0,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.exp(-i/ac.sampleRate*70);}
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=EMO.nb;s.playbackRate.value=.9+Math.random()*.2;f.type='bandpass';f.frequency.value=1250+Math.random()*350;f.Q.value=.8;g.gain.value=.5/(1+d*.35);s.connect(f);f.connect(g);g.connect(audio.sfxBus);s.start(t);}catch(_){}}
/* ---- the wheel ---- */
const EMR=[62,142,226];
function emoShow(on){EMO.open=on;if(!EMO.cv){if(!on)return;const c=EMO.cv=document.createElement('canvas');c.style.cssText='position:fixed;left:50%;top:50%;width:480px;height:480px;max-width:92vmin;max-height:92vmin;transform:translate(-50%,-50%);z-index:30;pointer-events:none';c.setAttribute('aria-label','Emotes');document.body.append(c);}
  EMO.cv.style.display=on?'block':'none';if(on){EMO.x=EMO.y=0;EMO.pick=0;EMO.was=-1;emoDraw();}}
function emoAim(){const r=Math.hypot(EMO.x,EMO.y);if(r<EMR[0]*.6)return 0;const i=(Math.round(Math.atan2(EMO.x,-EMO.y)/(Math.PI/4))+8)%8;return r<EMR[1]?9+i:1+i;}
function emoDraw(){const c=EMO.cv,k=Math.min(2,devicePixelRatio||1);if(c.width!==480*k){c.width=c.height=480*k;}const g=c.getContext('2d');g.setTransform(k,0,0,k,240*k,240*k);g.clearRect(-240,-240,480,480);g.textAlign='center';g.textBaseline='middle';
  for(const ring of[0,1])for(let i=0;i<8;i++){const n=ring?1+i:9+i,a=i*Math.PI/4-Math.PI/2,on=EMO.pick===n,r0=EMR[ring]+3,r1=EMR[ring+1]-3,e0=Math.PI/8-3/r0,e1=Math.PI/8-3/r1;g.beginPath();g.arc(0,0,r1,a-e1,a+e1);g.arc(0,0,r0,a+e0,a-e0,true);g.closePath();g.fillStyle=on?'#ffb547':ring?'rgba(24,20,52,.86)':'rgba(40,33,84,.90)';g.fill();
    const s=ring?MOVES[n]:EMON[i],w=s.split(' '),L=s.length>9&&w.length>1?[w.slice(0,Math.ceil(w.length/2)).join(' '),w.slice(Math.ceil(w.length/2)).join(' ')]:[s],r=(r0+r1)/2+(ring?2:0);g.fillStyle=on?'#1a1433':'#f2eeff';g.font=(on?'800 ':'600 ')+(ring?15:14)+'px Rubik, sans-serif';L.forEach((q,j)=>g.fillText(q,Math.cos(a)*r,Math.sin(a)*r+(j-(L.length-1)/2)*17));}
  g.beginPath();g.arc(0,0,EMR[0]-4,0,7);g.fillStyle='rgba(12,10,29,.88)';g.fill();g.fillStyle='#b9b0e6';g.font='600 13px Rubik, sans-serif';g.fillText('Move, then',0,-8);g.fillText('let go',0,9);
  g.beginPath();g.arc(EMO.x,EMO.y,6,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=2;g.strokeStyle='#1a1433';g.stroke();}
addEventListener('mousemove',e=>{if(!EMO.open)return;e.stopImmediatePropagation();EMO.x+=e.movementX;EMO.y+=e.movementY;const r=Math.hypot(EMO.x,EMO.y),q=EMR[2]-14;if(r>q){EMO.x*=q/r;EMO.y*=q/r;}EMO.pick=emoAim();},true);
addEventListener('keyup',e=>{if(EMO.h&&gameKey(e)==='g')emoUp();},true);
addEventListener('blur',()=>{EMO.h=0;if(EMO.open)emoShow(false);});
function emoTick(dt){if(EMO.h&&!emoCan()){EMO.h=0;if(EMO.open)emoShow(false);}
  if(EMO.h&&!EMO.open&&performance.now()-EMO.h>190)emoShow(true);if(EMO.open)emoDraw();
  if(EMO.m){EMO.t+=dt;if(!emoCan()||FT.hop>0||EMO.t>(EMOT[EMO.m]||1e9)||['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].some(k=>keys[k]))emoStop();}
  EMO.low+=((EMO.m===15?.86:0)-EMO.low)*Math.min(1,dt*5);if(EMO.low<.002)EMO.low=0;
  for(let i=EMO.L.length-1;i>=0;i--){const h=EMO.L[i];h.t+=dt;if(h.t<0)continue;const u=h.t/1.9;if(u>=1){scene.remove(h.m);h.m.material.dispose();EMO.L.splice(i,1);continue;}h.m.position.x-=Math.sin(h.yaw)*dt*.75;h.m.position.z-=Math.cos(h.yaw)*dt*.75;h.m.position.y+=dt*(.28+.10*Math.sin(h.t*6+h.w));h.m.scale.setScalar(h.s*smooth(0,.18,u)*(1+.12*Math.sin(h.t*7)));h.m.material.opacity=1-smooth(.65,1,u);}}
{const f=updateMyself;updateMyself=function(dt){emoTick(dt);f(dt);};}
