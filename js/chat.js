/* ---------- typing on the phone: the Everyone chat, words to your mates, and notifications ----------
   Everyone is one public room for whoever is playing on our own site (worker/index.js, class World), which checks,
   trims and paces what comes in and keeps the last few for people who've just arrived. Typing to your mates goes
   through the crew's own shared state (js/crew.js), so it works in every copy. What people write is only ever put
   on screen as text. Turn the phone on its side to type properly; not while you're moving, though. */
const BELLS={buzz:true,pop:true,miss:true,world:'on',ch:new Map()};   /* world: on or off. ch: whoever's been changed, [sound, vibrate, muted] */
try{const b=JSON.parse(localStorage.getItem('lm-bells')||'{}');for(const k of['buzz','pop','miss'])if(typeof b[k]==='boolean')BELLS[k]=b[k];if(['on','off'].includes(b.world))BELLS.world=b.world;if(b.ch&&typeof b.ch==='object')for(const k of Object.keys(b.ch).slice(0,80)){const a=b.ch[k];if(/^_?[a-z0-9-]{1,20}$/.test(k)&&Array.isArray(a)&&a.length===3)BELLS.ch.set(k,a.map(v=>v===1));}
  if(b.world==='quiet')BELLS.ch.set('world',[true,false,true]);      /* what muting Global used to be called */}catch(_){}
const saveBells=()=>{try{const ch={};for(const[k,a]of BELLS.ch)ch[k]=a.map(v=>v?1:0);localStorage.setItem('lm-bells',JSON.stringify({...BELLS,ch}));}catch(_){}};
/* ---- a bell for each conversation (its key in PALS) and each sort of note (NOTEG): sound, vibrate, or muted, which is neither of them and no peeking up either ----
   Vibrate is the buzz and the shake. Sound is the little pop, heard when there's no buzz to hear instead. Notes come quietly unless you ask.
   tell(who,lines,opts,true) is for what you can't do without: that still slides up when it's muted, without a sound */
const NOTEG={_bank:['Bank',/^Bank$|^Bank of/],_wallet:['Wallet',/^Wallet$/],_wild:['Wildlife book',/^(Wildlife book|Notebook)$/],_games:['Games',/^Games$/],_crew:['Crew',/^Crew$/],_kit:['Bike, GPS, homes',/^(GPS|Bike|Garage|Homes|You)$/],_out:['Shops, work, days out',/./]};
const noteGroup=app=>Object.keys(NOTEG).find(k=>NOTEG[k][1].test(app))||'_out',KEPT={l:[],un:0};
const bellOf=id=>{const a=BELLS.ch.get(id)||(id==='world'?[true,false,false]:id[0]==='_'?[false,false,false]:[true,true,false]);return{s:a[0],v:a[1],m:a[2]};};
function bellSet(id,k,v){const b=bellOf(id);b[k]=v;BELLS.ch.set(id,[b.s,b.v,b.m]);saveBells();if(k!=='m'&&v||k==='m'&&!v)bellRing(id);MSG.dirty=true;CHAT.sig='';}
function bellRing(id){const b=bellOf(id);if(!BELLS.buzz||b.m)return;if(b.v)buzzPhone();else if(b.s)sfx('phone-pop',id==='world'?.22:.35);}
const bellIds=()=>[...Object.keys(PALS).filter(k=>k!=='world'||COOP.web),...Object.keys(NOTEG)];
const BELLP={s:['Sound','<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'],v:['Vibrate','<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.500 8.500l-1.500 2 1.500 2-1.500 2M19.500 8.500l1.500 2-1.500 2 1.500 2"/>'],m:['Mute','<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4M4 4l16 16"/>'],b:['','<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4"/>']};
const bellSvg=(k,px)=>'<svg width="'+px+'" height="'+px+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+BELLP[k][1]+'</svg>';
/* the three buttons for one of them, with words if there's room. done: after a press */
function bellRow(id,name,words,done){const r=document.createElement('span'),b=bellOf(id);r.className='bells'+(words?' w':'')+(b.m?' mu':'');for(const k of['s','v','m']){const q=document.createElement('button'),on=b[k];q.type='button';q.className='bl'+(on?' on':'')+(k==='m'?' x':'');q.innerHTML=bellSvg(k,words?16:17);if(words)q.append(BELLP[k][0]);q.title=BELLP[k][0]+(on?': on':': off');q.setAttribute('aria-label',name+', '+BELLP[k][0].toLowerCase());q.setAttribute('aria-pressed',on);q.onclick=e=>{e.stopPropagation();bellSet(id,k,!bellOf(id)[k]);done();};r.append(q);}return r;}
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
    if(m.m&&worldMsg(m.m)&&m.m.w!==CHAT.who)rang('world',cleanName(m.m.n)||'Rider',tidyMsg(m.m.s),true);
    if(m.no){if(!$('phWt2').value&&CHAT.last)$('phWt2').value=CHAT.last;CHAT.info=m.no==='fast'?'Steady on. Give it a few seconds.':'That one didn\'t go.';MSG.dirty=true;}};
  ws.onclose=()=>{if(CHAT.ws!==ws)return;CHAT.ws=null;CHAT.up=false;MSG.dirty=true;setTimeout(worldOpen,CHAT.wait);CHAT.wait=Math.min(CHAT.wait*2,60000);};}
function worldShut(){const w=CHAT.ws;CHAT.ws=null;CHAT.up=false;if(w)w.close();MSG.th.world=[];MSG.un.world=0;MSG.dirty=true;}
function worldMsg(x){if(!x||typeof x.s!=='string'||typeof x.w!=='string'||CHAT.hush.has(x.w))return false;const s=tidyMsg(x.s),d=new Date(num(x.t,0,9e15,0));if(!s)return false;
  MSG.th.world.push({me:x.w===CHAT.who,s,n:cleanName(x.n)||'Rider',w:x.w,t:x.t,h:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')});if(MSG.th.world.length>40)MSG.th.world.shift();MSG.dirty=true;return true;}
function sawWorld(){const l=MSG.th.world,t=l.length?num(l[l.length-1].t,0,9e15,0):Date.now();if(t>CHAT.seen){CHAT.seen=t;try{localStorage.setItem('lm-chatseen',t);}catch(_){}}}
{const t=setInterval(()=>{if(COOP.web){clearInterval(t);worldOpen();setInterval(()=>{if(CHAT.ws&&CHAT.ws.readyState===1)CHAT.ws.send('{}');},45000);}},500);}
/* something somebody typed has arrived: the little pop when you're reading it, the top of the phone when you're not */
function rang(who,name,s,pop){const bl=bellOf(who);if(reading(who)){if(bl.s&&!bl.m)sfx('phone-pop',.3);if(who==='world')sawWorld();return;}MSG.un[who]++;MSG.dirty=true;if(!pop||bl.m)return;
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
function quickChat(){told('tab');MSG.view=chatLast();if(!phoneOpen)setPhone(true);CHAT.quick=true;MSG.view=chatLast();MSG.direct=1;openApp('msg');if(P.foot||P.v<=.8){turnPhone(true);CHAT.focus=true;}else toast('Stop to type','No texting and riding');MSG.dirty=true;}

/* ---- on its side ---- */
function turnPhone(v){if(v&&!P.foot&&P.v>.8){toast('Stop first','No texting and riding');return;}$('phone').classList.toggle('land',v);$('phTurn').textContent=v?'Turn back':'Turn phone';MSG.dirty=true;if(v)$('phWt2').focus();}
function chatTick(){const ph=$('phone'),land=ph.classList.contains('land');
  if(land&&(!phoneOpen||phApp!=='msg'||!talky(MSG.view)||!P.foot&&P.v>1.5))turnPhone(false);
  if(isTyping()&&(!phoneOpen||paused||!P.foot&&P.v>3)){$('phWt2').blur();if(phoneOpen&&!paused)toast('Stop first','No texting and riding');}
  const n=unread(),show=BELLS.miss&&n>0&&!phoneOpen&&!MSG.banner&&started&&!paused,k=show?n:0;if(k!==CHAT.pill){CHAT.pill=k;const e=$('phMiss');e.hidden=!show;if(show)e.querySelector('b').textContent=n>99?'99+':n;}}
const talky=who=>who==='mates'||who==='world'&&COOP.web&&BELLS.world!=='off';
/* called at the end of drawChat, which has just filled in the thread */
function dressChat(who){dressBell(who);const t=talky(who);$('phWi').hidden=!t;$('phTurn').hidden=!t;$('phWr').classList.toggle('chips',who==='mates');
  const h=$('phWh');h.textContent=CHAT.info||(who==='world'?BELLS.world==='off'?'':CHAT.up?(CHAT.on>1?CHAT.on+' people about':'Just you about at the moment')+'. Everybody playing can read this, so keep it friendly and keep private things private. Click a name to mute them.':'Finding a signal':'');h.hidden=!h.textContent;h.classList.toggle('warn',!!CHAT.info);
  $('phWt2').placeholder=who==='world'?'Say something to everyone':'Message your mates';if(who==='world')sawWorld();if(CHAT.focus&&t){CHAT.focus=false;$('phWt2').focus();}if(who!==CHAT.kept&&(who==='world'||who==='mates')){CHAT.kept=who;try{localStorage.setItem('lm-chatlast',who);}catch(_){}}}
function hush(w,n){if(w===CHAT.who)return;CHAT.hush.add(w);try{localStorage.setItem('lm-hush',JSON.stringify([...CHAT.hush].slice(-200)));}catch(_){}MSG.th.world=MSG.th.world.filter(m=>m.w!==w);CHAT.info=n+' is muted. You can undo that in Alerts.';MSG.dirty=true;}

/* ---- the Alerts page ---- */
function drawBells(){const sig=JSON.stringify([BELLS,[...BELLS.ch],CHAT.hush.size,KEPT.l.length,KEPT.un]);KEPT.un=0;if(sig===CHAT.sig)return;CHAT.sig=sig;const el=$('phK'),top=el.scrollTop;el.innerHTML=CHAT.from==='msg'?'<button class="back" data-app="msg">‹ Messages</button>':BACK;
  const card=(t,s,on,f,label)=>{const c=document.createElement('div');c.className='c';const r=document.createElement('div');r.className='row';r.style.marginTop='0';const b=document.createElement('b');b.textContent=t;const q=document.createElement('button');q.type='button';q.className='tog'+(on?' call':'');q.textContent=label||(on?'On':'Off');q.setAttribute('aria-label',t+': '+q.textContent);q.onclick=e=>{e.stopPropagation();f();saveBells();drawBells();};r.append(b,q);const d=document.createElement('div');d.className='dim';d.textContent=s;c.append(r,d);el.append(c);};
  const mk=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e;},all=m=>{for(const k of bellIds())bellSet_(k,m);saveBells();MSG.dirty=true;CHAT.sig='';drawBells();},ab=(s,m)=>{const b=mk('button','tog wide',s);b.type='button';b.onclick=e=>{e.stopPropagation();all(m);};return b;};
  {const c=mk('div','c'),r=mk('div','row');c.append(mk('div','h','NOTIFICATIONS'));r.append(ab('Mute all',true),ab('Unmute all',false));c.append(r);const k=mk('div','bkey');for(const q of['s','v','m']){const s=mk('span');s.innerHTML=bellSvg(q,15);s.append(BELLP[q][0]);k.append(s);}c.append(k,mk('div','dim','Vibrate is the buzz. Sound by itself is a small pop. Muted things still arrive and still count as unread. They just don\'t say so. What you need to carry on, such as your first lessons or a parcel running late, still slides up, without a sound.'));el.append(c);}
  const list=(h,L)=>{const c=mk('div','c');c.append(mk('div','h',h));for(const[id,n]of L){const r=mk('div','row brow');r.append(mk('b','',n),bellRow(id,n,false,drawBells));c.append(r);}el.append(c);},met=k=>!PALS[k].opts||MSG.th[k]&&MSG.th[k].length?0:1;
  list('CONVERSATIONS',bellIds().filter(k=>PALS[k]).sort((a,b)=>met(a)-met(b)).map(k=>[k,PALS[k].name]));list('APPS',Object.keys(NOTEG).map(k=>[k,NOTEG[k][0]]));
  if(KEPT.l.length){const c=mk('div','c');c.append(mk('div','h','WHILE THEY WERE MUTED'));for(const n of KEPT.l){const d=mk('div','dim');d.style.marginTop='4px';d.textContent=n;c.append(d);}el.append(c);}
  card('All noises','Buzzes and pops, for everything above',BELLS.buzz,()=>BELLS.buzz=!BELLS.buzz);
  card('Pop-ups','Messages slide up in the corner. With this off, they wait quietly in the app, Maud\'s too',BELLS.pop,()=>BELLS.pop=!BELLS.pop);
  card('Missed messages','A small count in the corner until you\'ve read them',BELLS.miss,()=>BELLS.miss=!BELLS.miss);
  if(COOP.web)card('Global chat',BELLS.world==='off'?'Switched off altogether':'Everybody playing. Off means nothing comes in at all',BELLS.world!=='off',()=>{BELLS.world=BELLS.world==='off'?'on':'off';BELLS.world==='off'?worldShut():worldOpen();});
  if(CHAT.hush.size)card('Muted people',CHAT.hush.size+' muted in Global',false,()=>{CHAT.hush.clear();try{localStorage.removeItem('lm-hush');}catch(_){}},'Unmute them');el.scrollTop=top;}
function bellSet_(id,m){const b=bellOf(id);BELLS.ch.set(id,[b.s,b.v,m]);}
APPS.push({id:'bells',name:'Alerts',icon:ICON('#4a5a9a',BELLP.b[1])});
/* the bell at the top of a conversation, and what drops down from it */
function dressBell(who){const b=$('phBell'),d=$('phBells'),B=bellOf(who);b.innerHTML=bellSvg(B.m?'m':'b',17);b.classList.toggle('off',B.m);b.setAttribute('aria-label',PALS[who].name+(B.m?', muted. ':'. ')+'Sound and vibration');b.setAttribute('aria-expanded',!!CHAT.bell);b.hidden=who==='world'&&BELLS.world==='off';d.hidden=!CHAT.bell||b.hidden;d.textContent='';if(!d.hidden)d.append(bellRow(who,PALS[who].name,true,()=>{MSG.dirty=true;}));}
$('phBell').onclick=e=>{e.stopPropagation();CHAT.bell=!CHAT.bell;MSG.dirty=true;};

{const i=$('phWt2');
 i.addEventListener('keydown',e=>{e.stopPropagation();const away=()=>{i.blur();turnPhone(false);if(CHAT.quick){CHAT.quick=false;setPhone(false);}};if(e.key==='Enter'){e.preventDefault();if(!e.repeat){if(tidyMsg(i.value))sendTyped();else away();}}if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();away();}});
 i.addEventListener('focus',()=>{for(const k in keys)keys[k]=false;if(!P.foot&&P.v>.8){i.blur();toast('Stop first','No texting and riding');}});
 $('phWi').addEventListener('submit',e=>{e.preventDefault();sendTyped();});
 $('phTurn').onclick=e=>{e.stopPropagation();turnPhone(!$('phone').classList.contains('land'));};
 $('phWm').addEventListener('click',e=>{const n=e.target.closest('[data-w]');if(n)hush(n.dataset.w,n.textContent);});
 $('phMiss').onclick=()=>{if(started&&!paused)setPhone(true);};}
