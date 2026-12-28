/* ---------- the Crew app: ringing your mates ----------
   Everybody's phone has a number and, on our own site, a line open on it: a crew room called line-<number> that only
   ever carries short notes. To ring somebody you call at their line, leave the note, wait for their phone to answer
   and hang up. Say yes and you hop straight into their crew, with no link to pass about and no page to reload.
   Whoever you've ridden with goes in your contacts by themselves. Words that arrive are only ever shown as text,
   and all a caller can choose is their name: what the message says is ours. */
const CREW={me:'',book:[],ws:null,busy:{},say:[Date.now()%1e9|0,0],adding:'',tip:'',sig:'',last:new Map()};
const numOk=s=>{const d=String(s||'').replace(/\D/g,'').replace(/^447/,'07');return/^07\d{9}$/.test(d)?d:'';},numShow=u=>u.slice(0,5)+' '+u.slice(5);
try{CREW.me=numOk(localStorage.getItem('lm-line'));CREW.book=(JSON.parse(localStorage.getItem('lm-mates')||'[]')||[]).filter(m=>m&&numOk(m.u)).map(m=>({u:numOk(m.u),n:cleanName(m.n)||'Rider'})).slice(0,20);}catch(_){}
if(!CREW.me){const a=new Uint32Array(9);crypto.getRandomValues(a);CREW.me='07'+[...a].map(v=>v%10).join('');try{localStorage.setItem('lm-line',CREW.me);}catch(_){}}
function saveBook(){try{localStorage.setItem('lm-mates',JSON.stringify(CREW.book));}catch(_){}CREW.sig='';}
function keepMate(u,n){if(!u||u===CREW.me)return;const m=CREW.book.find(m=>m.u===u);if(m){if(m.n===n||n==='Rider')return;m.n=n;}else CREW.book=[{u,n},...CREW.book].slice(0,20);saveBook();}

/* ---- the line ---- */
const lineUrl=u=>(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws?crew=line-'+u;
function lineOpen(){const ws=new WebSocket(lineUrl(CREW.me));CREW.ws=ws;let up=0;
  ws.onopen=()=>{up=Date.now();};ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(_){return;}if(m&&m.s&&typeof m.s==='object')rung(m.s,o=>{try{ws.send(JSON.stringify(o));}catch(_){}});};
  ws.onclose=()=>{CREW.ws=null;setTimeout(lineOpen,up&&Date.now()-up>5000?1500:15000);};}
{const t=setInterval(()=>{if(COOP.web){clearInterval(t);lineOpen();setInterval(()=>{if(CREW.ws&&CREW.ws.readyState===1)CREW.ws.send('{}');},45000);}},400);}
/* leave a note on somebody's line; true once their phone has answered */
function callLine(u,note){return new Promise(done=>{let ws,over=false;const id=Math.random().toString(36).slice(2,10),end=v=>{if(over)return;over=true;clearTimeout(t);try{ws.close();}catch(_){}done(v);},t=setTimeout(()=>end(false),5000);
  try{ws=new WebSocket(lineUrl(u));}catch(_){end(false);return;}
  ws.onopen=()=>ws.send(JSON.stringify({k:note,id,n:COOP.name||'Rider',u:CREW.me,c:COOP.crew}));ws.onerror=()=>end(false);ws.onclose=()=>end(false);
  ws.onmessage=e=>{try{const m=JSON.parse(e.data);if(m.s&&m.s.k==='ok'&&m.s.id===id)end(true);}catch(_){}};});}
function rung(s,answer){
  const u=numOk(s.u),n=cleanName(s.n)||'Rider',c=crewOk(s.c);if(!u||u===CREW.me||!['ring','yes','no'].includes(s.k)||typeof s.id!=='string'||s.id.length>12)return;
  answer({k:'ok',id:s.id});const now=Date.now(),k=u+s.k;if(now-(CREW.last.get(k)||0)<6000||CREW.last.size>200)return;CREW.last.set(k,now);
  if(s.k==='no'){if(CREW.busy[u]){delete CREW.busy[u];CREW.sig='';tell('mates',[n+': Can\'t just now, sorry. Catch you later!']);}return;}
  if(s.k==='yes'){if(CREW.busy[u]){delete CREW.busy[u];CREW.sig='';keepMate(u,n);tell('mates',[n+': On my way!']);}return;}
  if(!c||c===COOP.crew)return;
  MSG.opt.mates=MSG.opt.mates.filter(o=>o[3]!==u);
  tell('mates',[n+': Fancy a ride? I\'m out on the road now.'],[['Join '+n,()=>{MSG.opt.mates=[];keepMate(u,n);callLine(u,'yes');useCrew(c);},'r'+u,u],['Not just now',()=>{MSG.opt.mates=MSG.opt.mates.filter(o=>o[3]!==u);callLine(u,'no');},'r'+u,u]]);
}
async function ringMate(u){const m=CREW.book.find(m=>m.u===u);if(!m||CREW.busy[u])return;CREW.busy[u]='ringing';CREW.tip='';CREW.sig='';sfx('phone-buzz',.35);
  const ok=await callLine(u,'ring');CREW.sig='';if(ok){CREW.busy[u]='rung';note('Crew',m.n+'\'s phone is buzzing');setTimeout(()=>{if(CREW.busy[u]==='rung'){delete CREW.busy[u];CREW.sig='';}},60000);}
  else{delete CREW.busy[u];CREW.tip=m.n+' isn\'t in Aldmoor right now. Send the link instead?';}}

/* ---- quick words to whoever you're riding with, through the shared state (key u) ---- */
const SAYS=['On my way!','Come and find me','Meet at the hotel?','Café stop?','Nice one!','Wait for me!'];
/* a place or a pin from the big map, sent to whoever you're riding with */
function sendPin(p){CREW.say=[CREW.say[0]+1,-2];CREW.text=Math.round(p.x)+' '+Math.round(p.z)+' '+p.name.slice(0,60);CREW.textAt=performance.now();pushMsg('mates',true,'Look at this on the map. '+p.name+'.');note('Crew','Sent to '+[...COOP.mates.values()].map(m=>m.name).join(' and '));}
function sayMate(i){CREW.say=[CREW.say[0]+1,i];}
function crewHeard(st,was){const a=st.raw.u;if(!Array.isArray(a))return;const typed=typeof a[3]==='string'?a[3].slice(0,200):'';const u=numOk(a[0]),n=Math.floor(num(a[1],0,2e9,0)),i=Math.floor(num(a[2],0,SAYS.length-1,0));st.said=n;if(u&&st.name!==was.name)keepMate(u,st.name);
  if(was.said===undefined||n<=was.said||n-was.said>50)return;if(a[2]===-2){const m=/^(-?\d{1,6}) (-?\d{1,6}) (.{1,60})$/.exec(typed);if(m){const px=clamp(+m[1],WW.x0,WW.x1),pz=clamp(+m[2],FAR_Z,WW.z1),nm=tidyMsg(m[3]);tell('mates',[st.name+': Look at this on the map. '+nm+'.'],[['Put it on my GPS',()=>{const p=pinAt(px,pz);p.way.name=nm;setWay(p.way);note('GPS','Set for '+nm);},'g']]);}return;}if(a[2]===-1){if(typed)mateTyped(st.name,typed);return;}
  const x=st.foot?st.fx:st.x,z=st.foot?st.fz:st.z;tell('mates',[st.name+': '+SAYS[i]],i===1?[['Put them on my GPS',()=>{setWay({name:st.name,x,z});note('GPS','Set for '+st.name);},'g']]:null);}

/* ---- the app itself ---- */
const inviteUrl=()=>location.origin+location.pathname+'#'+COOP.crew,inviteText=()=>'Fancy a ride? I\'m in Last Mile, come and join me: '+inviteUrl();
function sendInvite(how){const u=inviteUrl();
  if(how==='share')navigator.share({title:'Last Mile Drive',text:'Fancy a ride? I\'m in Last Mile Drive, come and join me',url:u}).catch(()=>{});
  if(how==='wa')window.open('https://wa.me/?text='+encodeURIComponent(inviteText()),'_blank','noopener');
  if(how==='mail')window.open('mailto:?subject='+encodeURIComponent('Fancy a ride?')+'&body='+encodeURIComponent(inviteText()),'_self');
  if(how==='copy'){const ok=()=>{CREW.tip='Link copied. Paste it to them however you like.';CREW.sig='';};navigator.clipboard&&navigator.clipboard.writeText(u).then(ok,()=>prompt('Send this link to your riding mate',u))||prompt('Send this link to your riding mate',u);}}
function drawCrew(){
  const el=$('phK'),here=[...COOP.peers.values()].filter(s=>awake(s)),nums=new Set(here.map(s=>numOk(Array.isArray(s.raw.u)&&s.raw.u[0])));
  const sig=JSON.stringify([COOP.web,COOP.status,COOP.crew,CREW.tip,CREW.busy,CREW.book,[...COOP.mates.values()].map(m=>[m.name,mateWhere(m)]),here.length]);
  if(sig===CREW.sig||document.activeElement&&document.activeElement.id==='crNum'&&CREW.sig)return;CREW.sig=sig;const top=el.scrollTop;
  const mk=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e;},btn=(s,f,c)=>{const b=mk('button','tog'+(c?' '+c:''),s);b.type='button';b.onclick=e=>{e.stopPropagation();f();CREW.sig='';drawCrew();};return b;},card=h=>{const c=mk('div','c');c.append(mk('div','h',h));el.append(c);return c;};
  el.innerHTML=BACK;
  {const c=card('RIDING WITH');if(!COOP.mates.size)c.append(mk('div','',COOP.web||COOP.link?'Just you at the moment':'You\'re on your own in this copy'));
    for(const m of COOP.mates.values()){const r=mk('div','row'),a=mk('b','',m.name),d=mk('i','dot');d.style.background='#'+BIKECOLS[m.col][1].toString(16).padStart(6,'0');a.prepend(d);r.append(a,mk('span','dim',natSay(m.s.raw)+mateWhere(m)));c.append(r);}
    if(COOP.web&&COOP.mates.size){const r=mk('div','row');r.append(btn('Send a message',()=>{MSG.view='mates';MSG.direct=1;openApp('msg');},'wide'),btn('Leave crew',()=>{useCrew(freshCrew());note('Crew','You\'re riding on your own again');}));c.append(r);}}
  if(CREW.tip)el.append(mk('div','tipb',CREW.tip));
  if(!COOP.web){const c=card('CO-OP');c.append(mk('div','dim',COOP.link?'Everyone with this copy open shares the same roads. Nothing to set up.':'Riding together works on the Last Mile website.'));el.scrollTop=top;return;}
  {const c=card('RING A MATE');if(!CREW.book.length)c.append(mk('div','dim','Anyone you ride with is saved here, so next time you can just ring them.'));
    for(const m of CREW.book){const r=mk('div','row mate'),q=CREW.busy[m.u];r.append(mk('b','',m.n));if(nums.has(m.u))r.append(mk('span','dim','With you'));else{const s=mk('span','two');const b=btn(q==='ringing'?'Ringing…':q?'Asked':'Ring',()=>ringMate(m.u),'call');b.disabled=!!q;const x=btn('×',()=>{CREW.book=CREW.book.filter(o=>o!==m);saveBook();},'x');x.setAttribute('aria-label','Remove '+m.n);s.append(b,x);r.append(s);}c.append(r);}
    const f=mk('form','row'),i=mk('input');i.id='crNum';i.type='text';i.inputMode='tel';i.placeholder='Their number';i.autocomplete='off';i.maxLength=16;i.value=CREW.adding;i.oninput=()=>CREW.adding=i.value;i.setAttribute('aria-label','A mate\'s phone number');const b=mk('button','tog','Add');f.append(i,b);
    f.onsubmit=e=>{e.preventDefault();const u=numOk(CREW.adding);i.blur();if(!u||u===CREW.me)CREW.tip=u?'That\'s your own number.':'Numbers look like 07123 456789.';else{CREW.adding='';CREW.tip='';if(!CREW.book.some(m=>m.u===u)){CREW.book=[{u,n:numShow(u)},...CREW.book].slice(0,20);saveBook();}ringMate(u);}CREW.sig='';drawCrew();};c.append(f);
    const me=mk('div','row');me.append(mk('span','dim','Your number'),mk('b','',numShow(CREW.me)));c.append(me);}
  {const c=card('SEND A LINK'),g=mk('div','lk');if(navigator.share)g.append(btn('Share',()=>sendInvite('share')));g.append(btn('WhatsApp',()=>sendInvite('wa')),btn('Email',()=>sendInvite('mail')),btn('Copy link',()=>sendInvite('copy')));c.append(g);}
  el.scrollTop=top;
}
