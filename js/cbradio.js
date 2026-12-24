/* ---------- the CB radio ----------
   Everybody riding on our own site is on the same air: what used to be the Everyone chat (js/chat.js, worker/index.js) comes out of a little
   set on the handlebars, or the one in your pocket. Y picks up the microphone. Eight things to say are on the numbers, and work on the move;
   to say something of your own, stop and type. In a copy of the game with no public room it reaches whoever's riding with you.
   Each country has a channel. You hear all of them, but another country comes in faint, with a bit missing from the middle.
     CBR      on: the mic's in your hand; t: how far up (0 to 1); hold: seconds till it goes back by itself
     cbSay(s) over the air it goes; cbHeard(x) somebody spoke (from worldMsg); cbFaint(s,k) what's left of it from far away
     CBCH     country: channel */
const CBCH={aldmoor:19,norvale:27,dalmalio:14,tortanya:4},CBR={on:false,t:0,hold:0,g:null,set:null,tx:0,rx:0,hint:0,last:0},cbLand=()=>landOf(bodyX(),bodyZ())||'aldmoor';
const cbSign=n=>plateWords(n,false);
{const c=document.createElement('style');c.textContent=`
#cbP{position:fixed;left:16px;top:16px;width:min(430px,calc(100vw - 32px));padding:12px 14px;border-radius:14px;background:rgba(24,22,20,.93);border:1px solid rgba(255,190,110,.28);color:#fff;font:600 14px/1.35 Rubik,sans-serif;z-index:12}
#cbP[hidden]{display:none}#cbP header{display:flex;justify-content:space-between;align-items:baseline;font:800 14px Rubik,sans-serif;color:#ffb347;margin-bottom:6px}#cbP header small{font:600 12px Rubik,sans-serif;color:#cfc8bd}
#cbL{display:grid;gap:3px;margin:0 0 8px;max-height:104px;overflow:hidden}#cbL div{overflow-wrap:anywhere}#cbL b{color:#ffd9a0;font-weight:700}#cbL .f{color:#bdb6ab}#cbL .n{color:#cfc8bd}
#cbQ{display:grid;grid-template-columns:1fr 1fr;gap:5px}#cbQ button{display:flex;gap:8px;align-items:center;min-height:34px;padding:5px 9px;border:0;border-radius:8px;background:#38332c;color:#fff;font:600 13px/1.25 Rubik,sans-serif;text-align:left;cursor:pointer}#cbQ button b{color:#ffb347}
#cbQ button:focus-visible,#cbT:focus-visible{outline:3px solid #fff;outline-offset:2px}
#cbF{margin:8px 0 0}#cbF[hidden]{display:none}#cbT{width:100%;box-sizing:border-box;min-height:38px;padding:7px 11px;border-radius:9px;border:1px solid rgba(255,255,255,.35);background:#12100e;color:#fff;font:600 14px Rubik,sans-serif}#cbT::placeholder{color:#b5ada1}
@media(max-height:480px){#cbL{max-height:46px}}`;document.head.appendChild(c);
 const d=document.createElement('div');d.id='cbP';d.hidden=true;d.setAttribute('role','region');d.setAttribute('aria-label','CB radio');d.innerHTML='<header><span id="cbH"></span><small id="cbN"></small></header><div id="cbL" aria-live="polite"></div><div id="cbQ"></div><form id="cbF"><input id="cbT" type="text" maxlength="200" autocomplete="off" aria-label="Say something of your own" placeholder="Or type it, and press Enter"></form>';document.body.appendChild(d);
 $('cbF').addEventListener('submit',e=>{e.preventDefault();const i=$('cbT'),s=tidyMsg(i.value);i.value='';if(s)cbSay(s);i.blur();});
 $('cbT').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();$('cbT').blur();cbUp(false);}});
 $('cbT').addEventListener('focus',()=>{for(const k in keys)keys[k]=false;CBR.hold=60;});
}
/* where you are, in words */
const cbWhere=()=>{const r=P.road&&P.road.on&&!P.foot?P.road.r.name:'',p=placeOf(bodyX(),bodyZ()),n=p&&Math.hypot(p.x-bodyX(),p.z-bodyZ())<p.R*2.5?p.name:'';return r&&n&&!r.includes(n)?'the '+r+' near '+n:r?'the '+r:n||'the middle of nowhere';};
const cbDest=()=>P.job&&P.job.dest?P.job.dest.name:MSG.way?MSG.way.name:'';
const cbLines=()=>[['Breaker, breaker','Breaker, breaker. Anybody about?'],['Police about','Police on '+cbWhere()+'. Mind your speed.'],['All clear','Clear all the way on '+cbWhere()+'. Lovely run.'],['Where I\'m off to',cbDest()?'Heading for '+cbDest()+'. Anyone going that way?':'No plans, full tank, on '+cbWhere()+'.'],
  ['Need a hand','Bit of trouble by '+cbWhere()+'. Could use a hand.'],['Ten-four','Ten-four.'],['Nice bike','Nice bike, whoever that was.'],['Over and out','Over and out. Kettle\'s on.']];
const cbAir=()=>COOP.web&&BELLS.world!=='off';
/* the click and hiss of the button going down, or coming up */
function cbHiss(v,len,tail){if(!audio||!audio.ac||W.mute)return;const ac=audio.ac,t=ac.currentTime,n=Math.floor(ac.sampleRate*len),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(i<220?1.6:1)*Math.pow(1-i/n,tail||.6);
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=1700;f.Q.value=.9;g.gain.value=v;s.connect(f);f.connect(g);g.connect(audio.sfxBus||audio.master);s.start(t);}
/* from another country the middle of it goes missing */
function cbFaint(s,k){const w=s.split(' ');if(w.length<4)return s;const r=mulberry(shiftHash(s+k));let gone=0;return w.map((q,i)=>{if(i&&i<w.length-1&&gone<2&&r()<.22){gone++;return'kssh';}return q;}).join(' ');}
function cbSay(s){CBR.info='';const now=performance.now();if(now-CBR.last<1200){CBR.info='Let the button up first';cbDraw();return;}CBR.last=now;
  if(cbDead()){CBR.info='Nothing but hiss. The trees heard you, and they\'re not telling';cbHiss(.13,.9);cbDraw();return;}
  if(cbAir()){if(!CHAT.ws||CHAT.ws.readyState!==1){CBR.info='Nothing but hiss. Try again in a moment';cbHiss(.10,.5);cbDraw();return;}CHAT.last='';CHAT.ws.send(JSON.stringify({n:COOP.name||'Rider',w:CHAT.who,s,c:cbLand()}));}
  else if(COOP.mates.size){pushMsg('mates',true,s);CREW.say=[CREW.say[0]+1,-1];CREW.text=s;CREW.textAt=now;CBR.mine={n:COOP.name||'Rider',s};}
  else{CBR.info='You say it to an empty road. It feels good anyway';cbHiss(.10,.5);cbDraw();return;}
  CBR.tx=1.6;cbHiss(.16,.10);setTimeout(()=>cbHiss(.12,.28),900);CBR.hold=Math.max(CBR.hold,7);cbDraw();}
/* somebody else's voice */
function cbHeard(){if(cbDead())return;CBR.rx=1.8;cbHiss(.12,.09);setTimeout(()=>cbHiss(.09,.24),1100);if(CBR.on)cbDraw();}
function cbUp(v){if(v&&(!started||paused||boardOpen||phoneOpen||LWT.on||CINE.sit&&CINE.sit.lie||SHF.on))return;CBR.on=v;CBR.info='';CBR.hold=14;$('cbP').hidden=!v;if(v){cbHiss(.09,.07);if(cbAir())sawWorld();MSG.un.world=0;MSG.dirty=true;cbDraw();}else if(document.activeElement===$('cbT'))$('cbT').blur();}
function cbDraw(){if($('cbP').hidden)return;const L=cbLand(),stop=P.foot||P.v<.8;$('cbH').textContent='CB · Channel '+(CBCH[L]||19)+', '+(LANDS[L]?LANDS[L].name:'Aldmoor');$('cbN').textContent='You\'re '+cbSign(COOP.name);
  const l=$('cbL');l.innerHTML='';const line=(n,s,f)=>{const d=document.createElement('div'),b=document.createElement('b');if(f)d.className='f';b.textContent=n+'  ';d.append(b,document.createTextNode(s));l.append(d);};const note_=t=>{const d=document.createElement('div');d.className='n';d.textContent=t;l.append(d);};
  if(cbDead())note_('Hiss, and something that might be a frog');else if(cbAir()){const T=MSG.th.world.slice(-4);for(const m of T){const far=m.c&&m.c!==L;line(m.me?'You':m.n+(far?', from '+(LANDS[m.c]?LANDS[m.c].name:'far off'):''),far&&!m.me?cbFaint(m.s,m.w):m.s,far);}
    if(!T.length)note_(CHAT.up?'Nobody\'s said anything today. Go on, press one':'Looking for a signal');else if(CHAT.on>1)$('cbN').textContent=CHAT.on+' on the air · '+$('cbN').textContent;}
  else{for(const m of MSG.th.mates.slice(-4))line(m.me?'You':m.n||'Mate',m.s);if(!MSG.th.mates.length)note_(COOP.mates.size?'Only the two of you on this one':'Hiss. Nobody in range just now');}
  if(CBR.info)note_(CBR.info);
  const q=$('cbQ');q.innerHTML='';cbLines().forEach(([t,s],i)=>{const b=document.createElement('button');b.type='button';b.title=s;const n=document.createElement('b');n.textContent=i+1;b.append(n,document.createTextNode(t));b.onclick=()=>{cbPick(i);b.blur();};q.append(b);});
  $('cbF').hidden=!stop;}
function cbPick(i){const q=cbLines()[i];if(q)cbSay(q[1]);}
/* true when the key was for this */
function cbKey(k,rep){if(k==='y'){if(!rep)cbUp(!CBR.on);return true;}if(CBR.on&&/^[1-8]$/.test(k)){if(!rep)cbPick(+k-1);return true;}if(CBR.on&&k==='escape'){cbUp(false);return true;}
  if(CBR.on&&k==='enter'&&(P.foot||P.v<.8)){$('cbT').focus();return true;}return false;}
/* ---- the set on the bars, and the microphone in your hand ---- */
function cbBuild(){const G=CBR.g=new THREE.Group(),p=new GB(),K=0x24262b,K2=0x15161a;p.tube([0,-.052,0],[0,.036,0],.0175,.0215,16,K,true);p.geo(new THREE.SphereGeometry(1,16,12),C=>C.setHex(K),new THREE.Matrix4().makeScale(.026,.024,.022).setPosition(0,.046,0));
  for(let i=0;i<4;i++)p.box(-.015,.034+i*.0065,.0195,.015,.0365+i*.0065,.0235,K2,true);p.box(-.026,.000,-.006,-.0195,.030,.006,0xc8402c,true);
  for(let i=0;i<150;i++){const q=i=>{const t=i/150,a=i*.70;return[.06*t*t+Math.cos(a)*.0080,-.055-.17*t,Math.sin(a)*.0080-.02*t];};p.tube(q(i),q(i+1),.0021,.0021,5,K2);}
  const m=new THREE.Mesh(p.build(),furnMat);G.add(m);CBR.hand=new THREE.Mesh(new THREE.BufferGeometry(),handMat());CBR.hand.frustumCulled=false;G.add(CBR.hand);G.traverse(o=>o.frustumCulled=false);G.visible=false;camera.add(G);}
function cbSet(){const f=OWNBIKE.fp;if(CBR.set&&CBR.bk===f)return;const S=CBR.set||(CBR.set=(()=>{const g=new THREE.Group(),p=new GB();p.cbox(0,0,0,.098,.040,.050,0x1c1e23,true);p.box(-.044,-.013,.0252,-.008,.012,.0262,0x3a2a14,true);for(const x of[.012,.034])p.tube([x,-.002,.024],[x,-.002,.033],.0062,.0055,12,0x8a8f98);p.cbox(.0,.0225,0,.030,.006,.030,0x35383f,true);g.add(new THREE.Mesh(p.build(),furnMat));
    const c=document.createElement('canvas');c.width=96;c.height=64;CBR.cv=c;CBR.tx_=new THREE.CanvasTexture(c);const s=new THREE.Mesh(new THREE.PlaneGeometry(.034,.0235),new THREE.MeshBasicMaterial({map:CBR.tx_}));s.position.set(-.026,-.0005,.0268);g.add(s);CBR.led=new THREE.Mesh(new THREE.SphereGeometry(.0026,8,6),new THREE.MeshBasicMaterial({color:0x2a5a2a}));CBR.led.position.set(.043,.013,.0258);g.add(CBR.led);return g;})());
  CBR.bk=f;f.yoke.add(S);S.position.set(-.27,.115,.115);S.rotation.set(-.55,.2,0);S.scale.setScalar(1);}
function cbTick(dt,live){if(!OWNBIKE)return;if(!CBR.g)cbBuild();cbSet();CBR.tx=Math.max(0,CBR.tx-dt);CBR.rx=Math.max(0,CBR.rx-dt);
  const want=CBR.on&&live;CBR.t=clamp(CBR.t+(want?1:-1)*dt*5,0,1);const G=CBR.g;G.visible=CBR.t>.01;
  if(G.visible){const e=CBR.t*CBR.t*(3-2*CBR.t),k=LOOK[0]+'/'+LOOK[3]+'/'+(LOOK[12]||0);if(CBR.hk!==k){CBR.hk=k;CBR.hand.geometry=gripGeo('round',.0205,0,LOOK[3]);}G.position.set(-.155,lerp(-.42,-.150,e)+(CBR.tx>0?.012:0),-.34);G.rotation.set(.12,.35,.22);CBR.hand.position.y=-.012;CBR.hand.rotation.set(.55,-Math.PI*.16,0,"YXZ");}
  /* that hand's off the bars, then */
  if(CBR.t>.25){CBR.off=true;if(MYSELF)for(const c of[MYSELF.walk,MYSELF.ride])c.ua[0].visible=c.fa[0].visible=false;const h=OWNBIKE.fp.hands&&OWNBIKE.fp.hands[0];if(h)h.visible=false;}
  else if(CBR.off){CBR.off=false;if(MYSELF)for(const c of[MYSELF.walk,MYSELF.ride])c.ua[0].visible=c.fa[0].visible=true;const h=OWNBIKE.fp.hands&&OWNBIKE.fp.hands[0];if(h)h.visible=true;}
  const L=cbLand(),sg=(CBCH[L]||19)+(CBR.tx>0?'t':'');if(CBR.sg!==sg){CBR.sg=sg;const g=CBR.cv.getContext('2d');g.fillStyle='#2a1a08';g.fillRect(0,0,96,64);g.fillStyle=CBR.tx>0?'#ff6a4a':'#ffb347';g.font='900 50px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(CBCH[L]||19),48,35);CBR.tx_.needsUpdate=true;}
  CBR.led.material.color.setHex(CBR.tx>0?0xff4030:CBR.rx>0?0x60ff80:0x2a5a2a);
  if(CBR.on){if(!live||phoneOpen||boardOpen)return cbUp(false);if(document.activeElement!==$('cbT')&&(CBR.hold-=dt)<0)return cbUp(false);const st=P.foot||P.v<.8;if(st!==!$('cbF').hidden){if(!st&&document.activeElement===$('cbT'))$('cbT').blur();cbDraw();}}
  /* Maud tells you about it, once */
  if(live&&(CBR.hint-=dt)<0){CBR.hint=20;if(!MSG.told.cb&&MSG.step===9&&!P.foot&&!P.job&&(P.done||0)>1&&!MSG.q.dispatch.length&&!MSG.opt.dispatch.length&&(cbAir()||COOP.mates.size)){told('cb');tell('dispatch',['There\'s a CB radio on your bars, under the GPS. Every courier\'s on it.','Press '+keyLabel('y')+' for the microphone. Numbers for the usual, or stop and type. Everybody can hear, so nothing private.']);}}}
