/* ---------- player state ---------- */
const P={pos:new THREE.Vector3(START.x,surfaceH(START.x,START.z),START.z),yaw:START.yaw,v:0,steer:0,lean:0,pitch:0,
  limiter:0,lastGear:1,foot:false,inside:null,fuel:100,warm:100,cash:120,rep:0,job:null,idx:-1,crashT:0,shake:0};
for(let i=0;i<RN;i++)resetDrop(i,P.pos.x+20,P.pos.z,true);
/* how likely it is, each time the weather's thought about (every two and a half to five and a half minutes while it's dry), that it comes on to rain, or snow. Never
   twice running. There's one weather for a whole crew, thought about where whoever keeps the clock is. In all it's wet for about: Aldmoor 19% of the time, Norvale 23,
   Yunhai 17, Tortanya 11, Altanuur 8, Dalmalio 7 (it used to be 38 everywhere) */
const RAINY={aldmoor:.40,norvale:.50,yunhai:.35,tortanya:.20,altanuur:.15,dalmalio:.12,tamarrakh:0};
const W={hour:7.6,rain:0,rainT:0,wxTimer:90,light:0,horizon:false,lookLock:true/* your head stays where you put it, on the bike, a horse, skis or the sled. C looks straight ahead again */,mute:false};
const hot=self.claude?.hot;
function snap(){return{cash:P.cash,rep:P.rep,fuel:P.fuel,hour:W.hour,x:P.pos.x,z:P.pos.z,yaw:P.yaw};}
hot?.snapshot?.(snap);
function restore(d){if(!d||d.cash==null)return;P.cash=d.cash;P.rep=d.rep;P.fuel=d.fuel;W.hour=d.hour;P.pos.x=d.x;P.pos.z=d.z;P.yaw=d.yaw;}
if(hot?.ready)hot.ready(restore);else restore(hot?.data);

/* headlight: W.light picks one of these */
const LIGHTS=['Dipped headlight','Full beam','Lights off'];
/* indicators: W.ind is -1 left, 1 right. They cancel themselves once you've turned, or after a while going straight */
W.ind=0;let _iy=0,_it=0,_ik=false;
function indicate(s){W.ind=W.ind===s?0:s;_iy=P.yaw;_it=0;_ik=false;}
function updateInd(dt){if(!W.ind)return;if(P.foot){W.ind=0;return;}const on=(FX.time.value*1.45)%1<.5;if(on!==_ik){_ik=on;sfx('indicator-tick',on?.5:.35);}
  if(P.v>4&&Math.abs(P.steer)<.12)_it+=dt;const d=Math.atan2(Math.sin(P.yaw-_iy),Math.cos(P.yaw-_iy));if(Math.abs(d)>.6&&Math.abs(P.steer)<.2||_it>11)W.ind=0;}
/* ---------- input ---------- */
const keys={};
let phoneOpen=false,started=false,paused=false,boardOpen=false,locked=false,dragging=false,lookYaw=0,lookPitch=0,lastLook=0;
/* testing cheat: F9 gives £1,000 */
addEventListener('keydown',e=>{if(e.key==='F9'){e.preventDefault();P.cash+=1000;ledger('Cheat: test money',1000);toast('+£1,000 test money');}
  if(e.key==='F10'){e.preventDefault();P.fuel=100;toast('Full tank');}
  /* Ctrl and M: quiet, or not. Nothing else hears it, so the map stays shut */if(e.ctrlKey&&(e.key||'').toLowerCase()==='m'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){W.mute=!W.mute;toast(W.mute?'Muted':'Sound on',W.mute?'Ctrl and M again to hear it':'');}}},true);   /* and F10 fills the tank */
addEventListener('keydown',e=>{
  if(e.target&&e.target.tagName==='INPUT'&&e.target.type==='text')return;const k=gameKey(e);if(rawKey(e)==='tab'&&started)e.preventDefault();if(!k)return;if(snek.hold.has(k)){if(e.repeat&&!snek.on){e.preventDefault();return;}snek.hold.delete(k);}keys[k]=true;
  if(['arrowup','arrowdown','arrowleft','arrowright',' ','tab'].includes(k))e.preventDefault();
  if(!started)return;
  if(e.key==='Enter'&&!e.repeat&&!paused&&!boardOpen&&!snek.on&&!(e.target&&/^(BUTTON|A|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.target!==document.body)){e.preventDefault();quickChat();return;}
  if(e.repeat&&/^(e|b|p|n|x|h|c|k|tab|escape)$/.test(k))return;   /* holding one of these down is one press, not thirty */
  if(boardOpen){if(/^[1-9]$/.test(k))menuPick(+k-1);if(k==='escape'||k==='e')closeBoard();return;}
  if(snek.on&&['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d',' '].includes(k)){if(!e.repeat)snekKey(k);return;}
  if(k===' '&&phoneOpen&&phApp==='games'&&!e.repeat&&!paused&&FLIP.on<0&&(P.foot||P.v<.5)){keys[k]=false;snekGo();return;}
  if(k==='escape'&&phoneOpen){setPhone(false);return;}
  if(k==='escape'&&radio.dialOpen){radio.dialOpen=false;radio.dirty=true;return;}
  if(k==='escape'&&locked){document.exitPointerLock&&document.exitPointerLock();return;}
  if(k==='p'||k==='escape'){setPause(!paused);return;}
  if(paused)return;
  if(k==='e'&&!e.repeat&&borderUse())return;
  if(k==='e'&&!P.foot&&!e.repeat&&gdUse())return;      /* gdoors.js */
  if(k==='e'&&!P.foot&&!e.repeat)indicate(1);if(k==='q'&&!P.foot&&!e.repeat)indicate(-1);
  if(k==='e'&&P.foot){if(!(P.foot&&!P.inside&&!nearLoc()&&talk()))interact();}
  if(POL.st==='ask'&&/^[1-3]$/.test(k))return;   /* that's an answer for the officer (police.js) */
  if(wearKey(k,e.repeat))return;
  if(k==='h'){W.horizon=!W.horizon;$('hz').textContent='Lean: '+(W.horizon?'locked':'on');toast(W.horizon?'Horizon locked':'Camera leans with the bike');}
  if(k==='c'&&!e.repeat){lookYaw=lookPitch=0;HO.look=HO.lookP=0;if(typeof SK!=='undefined')SK.look=SK.lookP=0;if(typeof SLD!=='undefined')SLD.look=SLD.lookP=0;}
  if(k==='n'&&!e.repeat&&P.foot){e.preventDefault();if(NPAD.own)npOut();else toast('You haven\'t got a notebook','Stationers sell them, in every country');}
  if(k==='r'&&!e.repeat)ringRecovery();
  if(k==='1'&&!e.repeat&&!phoneOpen){if(P.foot){if(HR.live)hrUse(HR.live);else if(radioNear()>.75&&!P.inside)radioHop();else toast('The radio\'s on the bike');}else{radio.dialOpen=!radio.dialOpen;radio.dirty=true;}}
  if(k==='m'&&!e.repeat)mapKey();
  if(k==='['||k===']'){VOL.radio=clamp(VOL.radio+(k===']'?.1:-.1),0,1);saveVol();$('vRadio').value=Math.round(VOL.radio*100);$('vRadioN').textContent=$('vRadio').value;toast('Radio volume '+Math.round(VOL.radio*100)+'%');}
  if(k==='tab'){e.preventDefault();setPhone(!phoneOpen);}
  if(k==='b')toggleFoot();
  if(k==='x'){P.limiter=0;}
  if(k==='l'&&!e.repeat&&!P.foot){W.light=(W.light+1)%3;sfx('step-wood',.12);}
});
addEventListener('keyup',e=>{keys[gameKey(e)]=false;snek.hold.delete(gameKey(e));});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
function tryLock(){try{const r=canvas.requestPointerLock&&canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(_){}}
document.addEventListener('pointerlockchange',()=>{const was=locked;locked=document.pointerLockElement===canvas;if(was&&!locked&&started&&!boardOpen&&!phoneOpen&&!LT.on&&!NPAD.on&&!FM.open){if(radio.dialOpen){radio.dialOpen=false;radio.dirty=true;return;}/* Escape shuts what's open first */setPause(true);}});
/* full screen in a browser: Escape comes to the game, so it shuts the menu you're in and nothing else. Hold it down to leave full screen, as the browser tells you */
for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{try{const k=navigator.keyboard;if(k&&k.lock&&document.fullscreenElement)k.lock(['Escape']).catch(()=>{});}catch(_){}});
function setPhone(v){phoneOpen=v;$('phone').classList.toggle('open',v);phoneT=0;MSG.dirty=true;if(v)openApp(phoneStart());
  if(v){try{document.exitPointerLock&&document.exitPointerLock();}catch(_){}}else{snek.on=false;CHAT.quick=false;tryLock();}}
$('phone').addEventListener('click',e=>{const ap=e.target.closest('[data-app]');if(ap){openApp(ap.dataset.app);return;}const b=e.target.closest('[data-act]');if(!b)return;if(b.dataset.act==='drop'){W.dropT=performance.now()+6000;phoneT=0;return;}if(b.dataset.act==='dropyes'){W.dropT=0;if(P.job)dropJob();phoneT=0;return;}if(b.dataset.act==='home'){openApp('home');return;}if(b.dataset.act==='payall'||b.dataset.act==='pay50'){loanPay(b.dataset.act==='payall');phoneT=0;return;}if(b.dataset.act==='gps'){W.gps=!W.gps;try{localStorage.setItem('lm-gps',W.gps?'1':'0');}catch(_){}phoneT=0;if(phApp==='gps')drawBigMap();}
  if(b.dataset.act==='centre'){MAPV.follow=true;MAPV.sc=Math.min(MAPV.sc,2);drawBigMap();}if(b.dataset.act==='whole'){mapWhole();drawBigMap();}});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('mousedown',e=>{if(e.button===2){if(CINE.on&&P.foot)CINE.zoom=!CINE.zoom;else zoomHeld=true;e.preventDefault();if(started&&!locked&&!paused&&!phoneOpen)tryLock();return;}dragging=true;if(phoneOpen){setPhone(false);return;}if(started&&!locked&&!paused)tryLock();});
addEventListener('mouseup',e=>{if(e.button===2)zoomHeld=false;else dragging=false;});
let zoomHeld=false,zoomF=0;
addEventListener('wheel',e=>{if(!started||paused||boardOpen||phoneOpen)return;e.preventDefault();
  if(radio.dialOpen&&!P.foot){tune(e.deltaY<0?.2:-.2);return;}
  limStep(e.deltaY<0?1:-1);
},{passive:false});
canvas.addEventListener('auxclick',e=>{if(e.button===1)P.limiter=0;});
addEventListener('mousemove',e=>{if(!started||paused)return;if(locked||dragging){if(P.foot){const q=twAim();FT.yaw-=e.movementX*.0028*q;FT.pitch=clamp(FT.pitch-e.movementY*.0024*q,-1.2,1.2);return;}lookYaw=clamp(lookYaw-e.movementX*.0028,-2.2,2.2);lookPitch=clamp(lookPitch-e.movementY*.0024,-.7,.6);lastLook=performance.now();}});
$('go').onclick=()=>{COOP.inAt=Date.now();toHotel();started=true;$('startOv').hidden=true;tryLock();initAudio();canvas.focus?.();};
$('resume').onclick=()=>{setPause(false);tryLock();};
/* full screen, from the pause menu. Hidden where the page isn't allowed to (some embedded views) */
{const b=$('fullB'),d=document,e=d.documentElement,is=()=>!!(d.fullscreenElement||d.webkitFullscreenElement),ask=e.requestFullscreen||e.webkitRequestFullscreen,can=!window.LMAPP&&!!ask&&(d.fullscreenEnabled||d.webkitFullscreenEnabled);
 const show=()=>{b.textContent='Full screen: '+(is()?'on':'off');b.setAttribute('aria-pressed',is());};b.parentNode.hidden=!can;
 b.onclick=async()=>{try{is()?await (d.exitFullscreen||d.webkitExitFullscreen).call(d):await ask.call(e,{navigationUI:'hide'});}catch(_){b.textContent='Full screen isn\'t allowed here';return;}show();};
 for(const n of['fullscreenchange','webkitfullscreenchange'])d.addEventListener(n,show);show();}
function setPause(v){for(const k in keys)keys[k]=false;paused=v;$('pauseOv').hidden=!v;}

/* ---------- volume settings (remembered in this browser) ---------- */
const VOL={master:.9,radio:.8,sfx:.9,film:.85,music:.75};
try{Object.assign(VOL,JSON.parse(localStorage.getItem('lm-vol')||'{}'));}catch(_){}
function saveVol(){try{localStorage.setItem('lm-vol',JSON.stringify(VOL));}catch(_){}}
for(const[k,id]of[['master','vMaster'],['radio','vRadio'],['sfx','vSfx'],['film','vFilm'],['music','vMusic']]){
  const el=$(id);el.value=Math.round(VOL[k]*100);$(id+'N').textContent=el.value;
  el.addEventListener('input',()=>{VOL[k]=el.value/100;$(id+'N').textContent=el.value;saveVol();});
}
