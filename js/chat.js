/* ---------- typing on the phone: the Everyone chat, words to your mates, and notifications ----------
   Everyone is one public room for whoever is playing on our own site (worker/index.js, class World), which checks,
   trims and paces what comes in and keeps the last few for people who've just arrived. Typing to your mates goes
   through the crew's own shared state (js/crew.js), so it works in every copy. What people write is only ever put
   on screen as text. Turn the phone on its side to type properly; not while you're moving, though. */
const BELLS={buzz:true,pop:true,miss:true,world:'on'};   /* world: on, quiet (no pop-ups) or off */
try{const b=JSON.parse(localStorage.getItem('lm-bells')||'{}');for(const k of['buzz','pop','miss'])if(typeof b[k]==='boolean')BELLS[k]=b[k];if(['on','quiet','off'].includes(b.world))BELLS.world=b.world;}catch(_){}
const saveBells=()=>{try{localStorage.setItem('lm-bells',JSON.stringify(BELLS));}catch(_){}};
const CHAT={ws:null,on:0,who:'',hush:new Set(),wait:2000,up:false,seen:0,sig:'',info:'',fresh:false};
try{CHAT.who=localStorage.getItem('lm-who')||'';CHAT.seen=+localStorage.getItem('lm-chatseen')||0;JSON.parse(localStorage.getItem('lm-hush')||'[]').forEach(w=>typeof w==='string'&&CHAT.hush.add(w));}catch(_){}
if(!/^[a-z0-9]{10}$/.test(CHAT.who)){const a=new Uint32Array(10);crypto.getRandomValues(a);CHAT.who=[...a].map(v=>(v%36).toString(36)).join('');try{localStorage.setItem('lm-who',CHAT.who);}catch(_){}}
const tidyMsg=s=>String(s||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,200);
const isTyping=()=>document.activeElement&&document.activeElement.id==='phWt2';

/* ---- the public room ---- */
function worldOpen(){if(CHAT.ws||!COOP.web||BELLS.world==='off')return;const ws=CHAT.ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/chat');
  ws.onopen=()=>{CHAT.up=true;CHAT.wait=2000;MSG.dirty=true;};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(_){return;}if(!m)return;
    if(typeof m.on==='number'){CHAT.on=Math.max(0,Math.round(m.on));MSG.dirty=true;}
    if(Array.isArray(m.log)){MSG.th.world=[];let miss=0;for(const x of m.log.slice(-40))if(worldMsg(x)&&x.w!==CHAT.who&&x.t>CHAT.seen)miss++;MSG.un.world=CHAT.seen&&!reading('world')?miss:0;if(!CHAT.seen)sawWorld();}
    if(m.m&&worldMsg(m.m)&&m.m.w!==CHAT.who)rang('world',cleanName(m.m.n)||'Rider',tidyMsg(m.m.s),BELLS.world==='on');
    if(m.no){if(!$('phWt2').value&&CHAT.last)$('phWt2').value=CHAT.last;CHAT.info=m.no==='fast'?'Steady on. Give it a few seconds.':'That one didn\'t go.';MSG.dirty=true;}};
  ws.onclose=()=>{if(CHAT.ws!==ws)return;CHAT.ws=null;CHAT.up=false;MSG.dirty=true;setTimeout(worldOpen,CHAT.wait);CHAT.wait=Math.min(CHAT.wait*2,60000);};}
function worldShut(){const w=CHAT.ws;CHAT.ws=null;CHAT.up=false;if(w)w.close();MSG.th.world=[];MSG.un.world=0;MSG.dirty=true;}
function worldMsg(x){if(!x||typeof x.s!=='string'||typeof x.w!=='string'||CHAT.hush.has(x.w))return false;const s=tidyMsg(x.s),d=new Date(num(x.t,0,9e15,0));if(!s)return false;
  MSG.th.world.push({me:x.w===CHAT.who,s,n:cleanName(x.n)||'Rider',w:x.w,t:x.t,h:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')});if(MSG.th.world.length>40)MSG.th.world.shift();MSG.dirty=true;return true;}
function sawWorld(){const l=MSG.th.world,t=l.length?num(l[l.length-1].t,0,9e15,0):Date.now();if(t>CHAT.seen){CHAT.seen=t;try{localStorage.setItem('lm-chatseen',t);}catch(_){}}}
{const t=setInterval(()=>{if(COOP.web){clearInterval(t);worldOpen();setInterval(()=>{if(CHAT.ws&&CHAT.ws.readyState===1)CHAT.ws.send('{}');},45000);}},500);}
/* something somebody typed has arrived: the little pop when you're reading it, the top of the phone when you're not */
function rang(who,name,s,pop){if(reading(who)){sfx('phone-pop',.3);if(who==='world')sawWorld();return;}MSG.un[who]++;MSG.dirty=true;if(!pop)return;
  const b=MSG.banner&&MSG.banner.who===who?MSG.banner:MSG.bq.find(b=>b.who===who);if(b){b.s=s;b.name=name;b.t=6.5;b.new=1;}else MSG.bq.push({who,name,s,t:who==='world'?5:6.5});}
/* typed words from a mate, called from crewHeard */
function mateTyped(name,s){s=tidyMsg(s);if(!s)return;const hh=Math.floor(W.hour),mm=Math.floor((W.hour-hh)*60);MSG.th.mates.push({me:false,s,n:name,h:String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')});if(MSG.th.mates.length>40)MSG.th.mates.shift();MSG.dirty=true;rang('mates',name,s,true);}
$('phWt').addEventListener('click',()=>{CHAT.info='';});
function sendTyped(){const i=$('phWt2'),s=tidyMsg(i.value),who=MSG.view;if(!s)return;CHAT.info='';
  if(who==='world'){if(!CHAT.ws||CHAT.ws.readyState!==1){CHAT.info='No signal just now. Try again in a moment.';MSG.dirty=true;return;}CHAT.last=s;CHAT.ws.send(JSON.stringify({n:COOP.name||'Rider',w:CHAT.who,s}));}
  else{if(!COOP.mates.size){CHAT.info='Nobody\'s riding with you yet.';MSG.dirty=true;return;}pushMsg('mates',true,s);CREW.say=[CREW.say[0]+1,-1];CREW.text=s;CREW.textAt=performance.now();}
  i.value='';sfx('phone-pop',.45);MSG.dirty=true;}

/* Enter, anywhere in the game: straight to the chat you last used, on its side and ready to type. Enter with nothing typed, or Esc, and you're back */
const chatLast=()=>{let c='';try{c=localStorage.getItem('lm-chatlast')||'';}catch(_){}return c==='mates'||!talky('world')?'mates':'world';};
function quickChat(){told('tab');MSG.view=chatLast();if(!phoneOpen)setPhone(true);CHAT.quick=true;MSG.view=chatLast();openApp('msg');if(P.foot||P.v<=.8){turnPhone(true);CHAT.focus=true;}else toast('Stop to type','No texting and riding');MSG.dirty=true;}

/* ---- on its side ---- */
function turnPhone(v){if(v&&!P.foot&&P.v>.8){toast('Stop first','No texting and riding');return;}$('phone').classList.toggle('land',v);$('phTurn').textContent=v?'Turn back':'Turn phone';MSG.dirty=true;if(v)$('phWt2').focus();}
function chatTick(){const ph=$('phone'),land=ph.classList.contains('land');
  if(land&&(!phoneOpen||phApp!=='msg'||!talky(MSG.view)||!P.foot&&P.v>1.5))turnPhone(false);
  if(isTyping()&&(!phoneOpen||paused||!P.foot&&P.v>3)){$('phWt2').blur();if(phoneOpen&&!paused)toast('Stop first','No texting and riding');}
  const n=unread(),show=BELLS.miss&&n>0&&!phoneOpen&&!MSG.banner&&started&&!paused,k=show?n:0;if(k!==CHAT.pill){CHAT.pill=k;const e=$('phMiss');e.hidden=!show;if(show)e.querySelector('b').textContent=n>99?'99+':n;}}
const talky=who=>who==='mates'||who==='world'&&COOP.web&&BELLS.world!=='off';
/* called at the end of drawChat, which has just filled in the thread */
function dressChat(who){const t=talky(who);$('phWi').hidden=!t;$('phTurn').hidden=!t;$('phWr').classList.toggle('chips',who==='mates');
  const h=$('phWh');h.textContent=CHAT.info||(who==='world'?BELLS.world==='off'?'':CHAT.up?(CHAT.on>1?CHAT.on+' people about':'Just you about at the moment')+'. Everybody playing can read this, so keep it friendly and keep private things private. Click a name to mute them.':'Finding a signal':'');h.hidden=!h.textContent;h.classList.toggle('warn',!!CHAT.info);
  $('phWt2').placeholder=who==='world'?'Say something to everyone':'Message your mates';if(who==='world')sawWorld();if(CHAT.focus&&t){CHAT.focus=false;$('phWt2').focus();}if(who!==CHAT.kept&&(who==='world'||who==='mates')){CHAT.kept=who;try{localStorage.setItem('lm-chatlast',who);}catch(_){}}}
function hush(w,n){if(w===CHAT.who)return;CHAT.hush.add(w);try{localStorage.setItem('lm-hush',JSON.stringify([...CHAT.hush].slice(-200)));}catch(_){}MSG.th.world=MSG.th.world.filter(m=>m.w!==w);CHAT.info=n+' is muted. You can undo that in Alerts.';MSG.dirty=true;}

/* ---- the Alerts page ---- */
function drawBells(){const sig=JSON.stringify([BELLS,CHAT.hush.size]);if(sig===CHAT.sig)return;CHAT.sig=sig;const el=$('phK');el.innerHTML='<button class="back" data-app="msg">‹ Messages</button>';
  const card=(t,s,on,f,label)=>{const c=document.createElement('div');c.className='c';const r=document.createElement('div');r.className='row';r.style.marginTop='0';const b=document.createElement('b');b.textContent=t;const q=document.createElement('button');q.type='button';q.className='tog'+(on?' call':'');q.textContent=label||(on?'On':'Off');q.setAttribute('aria-label',t+': '+q.textContent);q.onclick=e=>{e.stopPropagation();f();saveBells();drawBells();};r.append(b,q);const d=document.createElement('div');d.className='dim';d.textContent=s;c.append(r,d);el.append(c);};
  card('Buzz','The shake and the sound when a message lands',BELLS.buzz,()=>BELLS.buzz=!BELLS.buzz);
  card('Pop-ups','Messages slide up in the corner. With this off, they wait quietly in the app, Maud\'s too',BELLS.pop,()=>BELLS.pop=!BELLS.pop);
  card('Missed messages','A small count in the corner until you\'ve read them',BELLS.miss,()=>BELLS.miss=!BELLS.miss);
  if(COOP.web)card('Global chat',{on:'Pops up for a moment, without the buzz',quiet:'Counts as missed messages, but never pops up',off:'Switched off altogether'}[BELLS.world],BELLS.world!=='off',()=>{BELLS.world={on:'quiet',quiet:'off',off:'on'}[BELLS.world];BELLS.world==='off'?worldShut():worldOpen();},{on:'On',quiet:'Quiet',off:'Off'}[BELLS.world]);
  if(CHAT.hush.size)card('Muted people',CHAT.hush.size+' muted in Global',false,()=>{CHAT.hush.clear();try{localStorage.removeItem('lm-hush');}catch(_){}},'Unmute all');}

{const i=$('phWt2');
 i.addEventListener('keydown',e=>{e.stopPropagation();const away=()=>{i.blur();turnPhone(false);if(CHAT.quick){CHAT.quick=false;setPhone(false);}};if(e.key==='Enter'){e.preventDefault();if(!e.repeat){if(tidyMsg(i.value))sendTyped();else away();}}if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();away();}});
 i.addEventListener('focus',()=>{for(const k in keys)keys[k]=false;if(!P.foot&&P.v>.8){i.blur();toast('Stop first','No texting and riding');}});
 $('phWi').addEventListener('submit',e=>{e.preventDefault();sendTyped();});
 $('phTurn').onclick=e=>{e.stopPropagation();turnPhone(!$('phone').classList.contains('land'));};
 $('phWm').addEventListener('click',e=>{const n=e.target.closest('[data-w]');if(n)hush(n.dataset.w,n.textContent);});
 $('phMiss').onclick=()=>{if(started&&!paused)setPhone(true);};}
