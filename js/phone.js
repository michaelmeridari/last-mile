/* ---------- phone minigames ----------
   Each game: start(), tick(dt), key(k), tap(), draw(g). Snek comes free; the rest are sold at Pixel Pit. */
const GC=220;let curGame='snek';
const snek={on:false,score:0};
const GAMES={
  snek:{name:'Snek',price:0,desc:'Eat parcels, avoid walls.',help:'Arrows or WASD steer',
    start(){this.body=[[3,5],[2,5],[1,5]];this.dir=[1,0];this.next=[1,0];this.t=0;this.food();},
    food(){do{this.f=[Math.floor(Math.random()*11),Math.floor(Math.random()*11)];}while(this.body.some(b=>b[0]===this.f[0]&&b[1]===this.f[1]));},
    key(k){const m={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[k];if(m&&!(m[0]===-this.dir[0]&&m[1]===-this.dir[1]))this.next=m;},
    tick(dt){this.t+=dt;if(this.t<Math.max(.08,.16-snek.score*.004))return;this.t=0;this.dir=this.next;const h=[this.body[0][0]+this.dir[0],this.body[0][1]+this.dir[1]];
      if(h[0]<0||h[1]<0||h[0]>10||h[1]>10||this.body.some(b=>b[0]===h[0]&&b[1]===h[1]))return gameOver('Splat!');
      this.body.unshift(h);if(h[0]===this.f[0]&&h[1]===this.f[1]){snek.score++;this.food();}else this.body.pop();},
    draw(g){const c=20;g.fillStyle='#ffb347';g.fillRect(this.f[0]*c+4,this.f[1]*c+4,12,12);this.body.forEach((b,i)=>{g.fillStyle=i?'#7cf2a0':'#5fe3ff';g.fillRect(b[0]*c+1,b[1]*c+1,18,18);});}},
  stack:{name:'Parcel Stack',price:25,desc:'Drop parcels on the pile. Miss the edge and it gets trimmed.',help:'Tap, Space or any arrow to drop',
    start(){this.layers=[{x:50,w:120}];this.x=0;this.w=120;this.d=1;this.sp=110;},
    key(){this.drop();},tap(){this.drop();},
    drop(){const top=this.layers[this.layers.length-1],l=Math.max(this.x,top.x),r=Math.min(this.x+this.w,top.x+top.w);
      if(r-l<=2)return gameOver('Toppled!');this.layers.push({x:l,w:r-l});this.w=r-l;snek.score++;this.x=this.d>0?0:GC-this.w;this.sp+=8;},
    tick(dt){this.x+=this.d*this.sp*dt;if(this.x<0){this.x=0;this.d=1;}if(this.x+this.w>GC){this.x=GC-this.w;this.d=-1;}},
    draw(g){const h=16,base=GC-20,off=Math.max(0,this.layers.length-9)*h;
      this.layers.forEach((L,i)=>{const y=base-i*h+off;g.fillStyle=i%2?'#c89060':'#b07a4a';g.fillRect(L.x,y,L.w,h-2);g.fillStyle='#5a3d1a';g.fillRect(L.x+L.w/2-1,y,2,h-2);});
      g.fillStyle='#ffb347';g.fillRect(this.x,base-this.layers.length*h+off,this.w,h-2);}},
  gulls:{name:'Gull Dodge',price:40,desc:'Kestrel Bay gulls want your pasty. Dodge them.',help:'Hold left and right to dodge',
    start(){this.px=110;this.g=[];this.t=0;this.el=0;},
    key(){},
    tick(dt){const L_=keys['arrowleft']||keys['a'],R_=keys['arrowright']||keys['d'];this.px=clamp(this.px+((R_?1:0)-(L_?1:0))*170*dt,12,GC-12);
      this.el+=dt;snek.score=Math.floor(this.el);this.t-=dt;if(this.t<=0){this.t=Math.max(.25,.9-this.el*.02);this.g.push({x:Math.random()*(GC-20)+10,y:-10,v:80+Math.random()*60+this.el*3});}
      for(const q of this.g){q.y+=q.v*dt;if(Math.abs(q.x-this.px)<16&&Math.abs(q.y-(GC-22))<12)return gameOver('Pasty stolen!');}this.g=this.g.filter(q=>q.y<GC+10);},
    draw(g){g.fillStyle='#ffb347';g.fillRect(this.px-10,GC-30,20,16);g.fillStyle='#c8643c';g.fillRect(this.px-6,GC-36,12,6);
      g.fillStyle='#e8ecf4';for(const q of this.g){g.beginPath();g.moveTo(q.x-12,q.y-4);g.lineTo(q.x,q.y+4);g.lineTo(q.x+12,q.y-4);g.lineTo(q.x,q.y);g.fill();}}},
  ...NV_GAMES,   /* nvgoods.js */
  ...DM_GAMES,...TH_GAMES,...YK_GAMES   /* dmlife.js */
};
let OWNED=new Set(['snek']);try{JSON.parse(localStorage.getItem('lm-games')||'[]').forEach(x=>{if(Object.hasOwn(GAMES,x))OWNED.add(x);});}catch(_){}
function saveOwned(){try{localStorage.setItem('lm-games',JSON.stringify([...OWNED]));}catch(_){}}
const BEST={};try{Object.assign(BEST,JSON.parse(localStorage.getItem('lm-best')||'{}'));}catch(_){}
/* the best scores of whoever you've ridden with, for the board in Pixel Pit */
const RIVALS={};try{const o=JSON.parse(localStorage.getItem('lm-rivals')||'{}');for(const n of Object.keys(o).slice(0,12)){const k=cleanRival(n);if(k)RIVALS[k]={};for(const id in GAMES)if(k&&Number.isFinite(o[n][id]))RIVALS[k][id]=Math.min(99999,Math.floor(o[n][id]));}}catch(_){}
function cleanRival(n){n=String(n||'').replace(/[^\p{L}\p{N} '._-]/gu,'').trim().slice(0,14);return n&&!['__proto__','constructor','prototype'].includes(n)?n:'';}
function bestState(){const a=Object.keys(GAMES).map(id=>BEST[id]||0);return hrunBestState(shiftBests(skiBestState(a.some(v=>v)?a:null)));}
function heardBest(name,a){if(!Array.isArray(a))return;const n=cleanRival(name);if(!n)return;const mine=RIVALS[n]||(Object.keys(RIVALS).length<12?RIVALS[n]={}:null);if(!mine)return;let ch=false;skiHeardBest(n,a);shiftHeardBest(n,a);hrunHeardBest(n,a);
  Object.keys(GAMES).forEach((id,i)=>{const v=a[i];if(!Number.isFinite(v)||v<1||v>99999)return;const s=Math.floor(v),was=mine[id];if(was!==undefined&&s<=was)return;mine[id]=s;ch=true;if(was!==undefined&&BEST[id]&&s>BEST[id]&&was<=BEST[id])note('Games',n+' has beaten your '+GAMES[id].name+' score: '+s);});
  if(ch){try{localStorage.setItem('lm-rivals',JSON.stringify(RIVALS));}catch(_){}drawLeaderboard();}}
function renderGameList(){const gl=$('gList');gl.innerHTML='';for(const id of OWNED){const b=document.createElement('button');b.textContent=GAMES[id].name;b.className=id===curGame?'on':'';b.onclick=()=>{snek.on=false;curGame=id;renderGameList();drawSnek();$('snM').textContent='Tap to play · '+GAMES[id].help;};gl.appendChild(b);}}
function snekStart(){snek.score=0;snek.on=true;GAMES[curGame].start();$('snM').textContent=GAMES[curGame].help+' · Esc closes the phone';}
function gameOver(msg){snek.on=false;const b=BEST[curGame]||0;if(snek.score>b){BEST[curGame]=snek.score;try{localStorage.setItem('lm-best',JSON.stringify(BEST));}catch(_){}drawLeaderboard();}
  $('snM').textContent=msg+' Score '+snek.score+'. Tap to try again';drawSnek();}
function snekKey(k){GAMES[curGame].key(k);}
function snekTick(dt){if(!snek.on)return;GAMES[curGame].tick(dt);if(snek.on)drawSnek();}
function drawSnek(){const g=$('snek').getContext('2d');g.fillStyle='#0c0a1d';g.fillRect(0,0,GC,GC);if(snek.on||GAMES[curGame].layers||GAMES[curGame].body)try{GAMES[curGame].draw(g);}catch(_){}
  g.fillStyle='#fff';g.font='800 14px Rubik, sans-serif';g.textAlign='left';g.fillText(snek.score+'',8,18);$('gName').textContent=GAMES[curGame].name;$('snS').textContent='Best '+(BEST[curGame]||0);}
$('snek').onclick=()=>{if(!snek.on)snekStart();else if(GAMES[curGame].tap)GAMES[curGame].tap();};
renderGameList();

/* ---------- phone ---------- */
let phoneT=0;
/* the thermometer: by day, how much colder at night, and how much for each metre up */
const LANDTEMP={aldmoor:[12,7,0],norvale:[3,6,.0095],dalmalio:[25,7,.008],tortanya:[31,8,.004],altanuur:[17,13,.0065],yunhai:[22,7,.0065]};
function phoneHTML(night){
  const hh=Math.floor(W.hour),mm=Math.floor((W.hour-hh)*60),clock=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
  $('phT').textContent=clock;
  const land=landOf(bodyX(),bodyZ()),nvS=land==='norvale',TC=LANDTEMP[land]||LANDTEMP.aldmoor,temp=Math.round(TC[0]-TC[1]*night-(nvS?2:3)*W.rain-Math.max(0,bodyY())*TC[2]);
  const wx=STORM.k>.25?'Thunderstorm':nvS&&W.rain>.1?(W.rain>.5?'Heavy snow':'Light snow'):W.rain>.5?'Heavy rain':W.rain>.1?'Light rain':night>.6?'Clear night':'Clear';
  const wn=W.rainT>.3&&W.rain<.3?(nvS?'Snow':stormy()?'Storm':'Rain')+' on the way':W.rainT<.1&&W.rain>.3?'Clearing up soon':'Settled for now';
  const w=P.warm,wl=w>70?'Warm':w>45?'Chilly':w>20?'Cold':'Freezing',wc=w>70?'#ff7a5a':w>45?'#ffd36a':'#9fd0ff';
  const cash=`<span style="color:${P.cash<0?'#ff6a5a':'#ffb347'}">£${Math.floor(P.cash)}</span>`;
  const bar=(v,c)=>`<div class="m"><i style="width:${clamp(v,0,100)}%;background:${c}"></i></div>`;
  if(phApp==='home'){
    return `<div class="wid"><div class="row"><span class="t">${clock}</span><span style="text-align:right"><b>${temp}°C</b><br><span class="dim">${wx}</span></span></div>
      <div class="row" style="margin-top:8px"><b>${cash}</b><span class="dim">Reputation ${P.rep}</span></div>
      <div class="row" style="margin-top:6px"><span>${wl}</span><span class="dim">${P.job?'On a job':'Free for work'}</span></div>${ASG.on.length?`<div class="row" style="margin-top:4px"><span class="dim">To do</span><span class="dim">${ASG.on.length===1?asgOf(ASG.on[0]).t:ASG.on.length+' photographs'}</span></div>`:''}${bar(w,wc)}${restWord()?`<div class="dim" style="margin-top:3px;color:#ffd36a">${restWord()}</div>`:''}${[...COOP.mates.values()].map(m=>`<div class="row" style="margin-top:6px"><b>${m.name}</b><span class="dim">${mateWhere(m)}</span></div>`).join('')}</div>
      <div class="apps">${APPS.map(a=>`<button class="app" data-app="${a.id}">${a.icon}${a.name}${a.id==='msg'&&unread()-KEPT.un?'<em>'+(unread()-KEPT.un)+'</em>':a.id==='bells'&&KEPT.un?'<em>'+KEPT.un+'</em>':''}</button>`).join('')}</div>`;
  }
  let h=BACK;
  if(phApp==='bank'){h+=C('BALANCE',`<div class="big">${cash}</div>${P.cash<0?'<div class="dim">In the red. Fines and fuel can take you below zero.</div>':''}`);if(P.loan>0)h+=C('LOAN',`<div class="row"><b>£${Math.ceil(P.loan)}</b><span class="dim">to pay back</span></div><div class="dim">A quarter of each delivery goes on it</div>${loanBtn('payall',P.cash>=Math.ceil(P.loan),'Pay it all off now','You need £'+Math.ceil(P.loan-P.cash).toLocaleString('en-GB')+' more to pay it all off')}${P.loan>50?loanBtn('pay50',P.cash>=50,'Pay £50 towards it','Pay £50 towards it'):''}`);
    h+=C('RECENT',(P.ledger||[]).slice(-6).reverse().map(e=>`<div class="row"><span>${e[0]}</span><span style="color:${e[1]<0?'#ff8a7a':'#7cf2a0'}">${e[1]<0?'−':'+'}£${Math.abs(Math.round(e[1]))}</span></div>`).join('')||'<div class="dim">Nothing yet</div>');}
  if(phApp==='jobs'){h+=shiftsPhone();
    if(P.job){const j=P.job,rd=routeDist(j.dest);h+=C('CURRENT · '+j.tier.name.toUpperCase(),`<b>${j.cargo}</b><div class="dim">${{bay:'Waiting in bay '+(myBay()+1)+' at '+j.from.name,hand:'In your hands',bike:'On the bike',shelf:'Put away. Tell the desk'}[j.at]}</div><div class="row"><span>To ${j.dest.name}</span><span>${(rd/1000).toFixed(1)} km</span></div><div class="row"><span>${j.left>=0?fmtTime(j.left)+' left':'Late'}</span><span>Condition ${Math.round(j.cond)}%</span></div><div class="row" style="margin-top:8px">${W.dropT>performance.now()?'<button class="tog wide" data-act="dropyes" style="background:#ff7a6a;color:#1b1230">Cancel it, lose 1 reputation</button>':'<button class="tog wide" data-act="drop">Cancel this job</button>'}</div>`);}
    h+=C('DEPOTS',towns.filter(t=>!visaBars(t.x,t.z)).map(t=>{const d=routeDist(t),others=towns.filter(x=>x!==t&&!visaBars(x.x,x.z)).map(x=>netDist(t,x)),avail=TIERS.filter(ti=>!ti.rep||P.rep>=ti.rep);
      const lo=payFor(avail.reduce((a,b)=>a.rate<b.rate?a:b),Math.min(...others)),hi=payFor(avail.reduce((a,b)=>a.rate>b.rate?a:b),Math.max(...others));
      return `<div class="row"><span>${t.name} <span class="dim">${(d/1000).toFixed(1)} km</span></span><span>£${lo} to £${hi}</span></div>`;}).join('')+`<div class="dim" style="margin-top:4px">${TIERS.filter(ti=>!ti.rep||P.rep>=ti.rep).length} jobs at each depot${P.rep<3?' · Priority at rep 3':''}</div>`);}
  if(phApp==='weather'){h+=C('NOW',`<div class="row"><span class="big">${temp}°C</span><span style="text-align:right">${wx}<br><span class="dim">${wn}</span></span></div>`);
    h+=C('YOU',`<div class="row"><b>${wl}</b><span>${Math.round(w)}%</span></div>${bar(w,wc)}${w<45?'<div class="dim" style="margin-top:5px">A café stop will warm you up</div>':''}${dressPhone()}`);}
  if(phApp==='gps'){h+=C('GPS',`<div class="row"><span>${W.gps?'On: shown on the bike, top right on foot':'Off'}</span><button data-act="gps" style="min-height:36px;min-width:64px;border:0;border-radius:10px;font:800 13px Rubik,sans-serif;cursor:pointer;background:${W.gps?'#7cf2a0':'#3a3f58'};color:#1b1230">${W.gps?'ON':'OFF'}</button></div>`);
    const d=gpsDest();h+=C('ROUTE',d?`<b>${d.name}</b><div class="dim">${(routeDist(d)/1000).toFixed(1)} km by road</div>`:'<div class="dim">No active job. Pick one up at a depot.</div>');}
  if(phApp==='radio'){const st=radio.st>=0?STATIONS[radio.st]:null,fq=radio.freq<OFF_BELOW?'Off':radio.freq.toFixed(1)+' FM';
    h+=C('NOW PLAYING',`<div class="row"><b>${st?st.name:fq==='Off'?'Off':'Static'}</b><span class="dim">${fq}</span></div>${st?`<div class="dim">${st.tag}</div>`:''}<div style="margin-top:6px" class="dim">Volume</div>${bar(VOL.radio*100,'#5fe3ff')}`);
    h+=C('STATIONS',STATIONS.map(x=>`<div class="row"><span>${x.name}</span><span class="dim">${x.f.toFixed(1)}</span></div>`).join('')+'<div class="dim" style="margin-top:4px">'+keyLabel('1')+' tunes · '+keyLabel('[')+' '+keyLabel(']')+' volume</div>');}
  if(phApp==='bike'){const bd=Math.hypot(bodyX()-P.pos.x,bodyZ()-P.pos.z);
    h+=C('YOUR BIKE',`<div class="row"><span>Fuel</span><span>${Math.round(P.fuel)}%</span></div>${bar(P.fuel,'#ffb347')}<div class="row" style="margin-top:6px"><span>${P.foot?'Parked':'Riding'}</span><span class="dim">${P.foot?Math.round(bd)+' m away':''}</span></div><div class="row" style="margin-top:6px"><span>Condition</span><span>${Math.round(100-P.dmg)}%</span></div>${bar(100-P.dmg,P.dmg>70?'#ff5a5a':P.dmg>35?'#ffb347':'#7cf2a0')}<div class="dim" style="margin-top:5px">${dmgWord()}</div>`);}
  if(phApp==='bike')h+=C('BIKES',bikesPhone());
  if(phApp==='bike')h+=C('TUNING',tunePhone());
  if(phApp==='me'){h+=C('COURIER',`<div class="row"><span>Reputation</span><b>${P.rep}</b></div><div class="row"><span>Deliveries</span><b>${P.done||0}</b></div><div class="row"><span>Warmth</span><b>${wl}</b></div>${restWord()?`<div class="dim" style="color:#ffd36a">${restWord()}</div>`:''}${dressPhone()}`);h+=C('WILDLIFE BOOK',wildBook())+twBook();}
  return h;
}

/* ---------- phone home screen and apps ---------- */
let phApp='home';
const ICON=(bg,path)=>`<i style="background:${bg}"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg></i>`;
const APPS=[
  {id:'msg',name:'Messages',icon:ICON('#1f9d8f','<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>')},
  {id:'crew',name:'Crew',icon:ICON('#7a4aa8','<circle cx="8" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.6"/><path d="M2 20a6 6 0 0 1 12 0M15 14.5a5 5 0 0 1 7 4.5"/>')},
  {id:'look',name:'Style',icon:ICON('#2f8fa8','<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M6 15l4-4 3 3 5-5"/><path d="M11 19h2"/>')},
  {id:'bank',name:'Bank',icon:ICON('#2a9a6a','<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>')},
  {id:'jobs',name:'Jobs',icon:ICON('#c8643c','<path d="M3 8l9-4 9 4-9 4-9-4zM3 8v8l9 4 9-4V8M12 12v8"/>')},
  {id:'weather',name:'Weather',icon:ICON('#3f7fd8','<circle cx="9" cy="9" r="3"/><path d="M9 2v2M2 9h2M4 4l1.5 1.5M17 18H8a3 3 0 1 1 .5-6 5 5 0 0 1 9.5 2 2 2 0 0 1-1 4z"/>')},
  {id:'gps',name:'GPS',icon:ICON('#e8452c','<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>')},
  {id:'radio',name:'Radio',icon:ICON('#5a3db8','<rect x="3" y="8" width="18" height="12" rx="2"/><circle cx="15" cy="14" r="3"/><path d="M7 12h3M7 16h3M6 8l10-4"/>')},
  {id:'games',name:'Games',icon:ICON('#ff5fa8','<rect x="2" y="7" width="20" height="10" rx="4"/><path d="M7 10v4M5 12h4"/><circle cx="16" cy="11" r="1"/><circle cx="18" cy="13" r="1"/>')},
  {id:'bike',name:'Bike',icon:ICON('#3a3f58','<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l-1-3H7"/>')},
  {id:'me',name:'Me',icon:ICON('#d8a020','<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>')}];
function openApp(id){$('phC').scrollTop=0;if(id==='bells')CHAT.from=phApp==='msg'?'msg':'home';phApp=id;phoneT=0;const g=id==='games',m=id==='gps';$('phG').hidden=!g;$('phM').hidden=!m;const k=id==='crew'||id==='look'||id==='bells';$('phK').hidden=!k;$('phone').classList.toggle('home',id==='home');$('phC').hidden=g||m||k||id==='msg';if(k){CREW.sig=LOOKS.sig=CHAT.sig='';$('phK').scrollTop=0;id==='crew'?drawCrew():id==='bells'?drawBells():drawLook();}$('phW').hidden=id!=='msg';if(id==='msg')MSG.dirty=true;snek.on=false;if(g){renderGameList();drawSnek();}if(m){if(!MAPV.set)mapWhole();drawBigMap();}}
const loanBtn=(a,ok,t,no)=>`<button class="tog wide" data-act="${a}"${ok?'':' disabled'} style="margin-top:8px${ok?'':';opacity:.55'}">${ok?t:no}</button>`;
const BACK='<button class="back" data-act="home">‹ Home</button>';
const C=(h,body)=>`<div class="c">${h?`<div class="h">${h}</div>`:''}${body}</div>`;

/* ---------- full map in the phone's GPS app: north up, drag to pan, scroll to zoom ---------- */
const MAPV={cx:0,cz:0,sc:10,follow:false,set:false};
const MAPCOL={track:'#e8e4d8',motorway:'#4a7fd8',dual:'#e0704f',ring:'#c8604a',a:'#c8604a',bridge:'#c8604a',roundabout:'#c8604a',slip:'#4a7fd8',b:'#c89a4a',pad:'#8a90a0',lane:'#a59a80',street:'#7a7f8c',pedestrian:'#6a6250',promenade:'#6a6250',dust:'#a08a6c',dirt:'#b5714a',trail:'#d59a62',plank:'#d59a62',yupath:'#d59a62',yustair:'#d59a62',yustone:'#a8a08c'};
const MAPW={track:12,motorway:18,dual:15,ring:12,a:11,bridge:11,roundabout:9,slip:8,b:9,pad:20,lane:7,street:7,pedestrian:7,promenade:6,dust:6,dirt:6,trail:3,plank:3,algrav:9,altrk:5,alpath:3,yupath:3,yustair:3,yustone:6};
for(const r of ROADS){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of r.pts){a=Math.min(a,p.x);b=Math.max(b,p.x);c=Math.min(c,p.z);d=Math.max(d,p.z);}r.bb=[a,b,c,d];}
const MAP_ORDER=['alpath','altrk','algrav','yupath','yustair','yustone','trail','plank','dirt','dust','track','street','link','pedestrian','promenade','lane','pad','b','slip','roundabout','bridge','a','ring','dual','motorway'];
/* roads, water and places drawn into any 2D view; T maps world x,z to canvas, view is [x0,x1,z0,z1] */
function drawNet(g,T,sc,view,minPx){
  drawLand(g,T,sc,view);
  g.strokeStyle='#7fb8e0';g.lineWidth=2;g.setLineDash([7,6]);for(const r of FERRY_ROADS){const[a,b]=T(r.pts[0].x,r.pts[0].z),[c,d]=T(r.pts[r.n-1].x,r.pts[r.n-1].z);g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();}g.setLineDash([]);
  g.strokeStyle='#3f83b0';g.lineCap='round';g.lineJoin='round';
  for(const rv of RIVERS){g.lineWidth=Math.max(2,rv.hw*2/sc);g.beginPath();for(let i=0;i<rv.pts.length;i+=4){const[a,b]=T(rv.pts[i][0],rv.pts[i][1]);i?g.lineTo(a,b):g.moveTo(a,b);}g.stroke();}
  const step=Math.max(1,Math.round(sc*2/8));
  for(const cls of MAP_ORDER)for(const r of ROADS){if(r.cls!==cls)continue;const bb=r.bb;if(bb[1]<view[0]||bb[0]>view[1]||bb[3]<view[2]||bb[2]>view[3])continue;
    const thin=cls==='street'||cls==='pedestrian'||cls==='promenade';if(sc>75&&thin)continue;
    g.globalAlpha=thin&&sc>12?.55:1;g.strokeStyle=thin&&sc>12?'#8d8a84':MAPCOL[cls];g.lineWidth=thin&&sc>12?clamp(26/sc,.5,1.4):Math.max(minPx*({motorway:2,dual:1.8,a:1.45,ring:1.45,lane:.75,b:1.1,dirt:.8,trail:.55,plank:.55,dust:.6,yupath:.55,yustair:.55,yustone:.6}[cls]||1),MAPW[cls]/sc*1.6);g.beginPath();
    for(let i=0;i<r.n;i+=step){const[a,b]=T(r.pts[i].x,r.pts[i].z);i?g.lineTo(a,b):g.moveTo(a,b);}const[a,b]=T(r.pts[r.n-1].x,r.pts[r.n-1].z);g.lineTo(a,b);g.stroke();}
  g.globalAlpha=1;mapNames(g,T,sc,view);
}
function mapWhole(){MAPV.cx=(WW.x0+WW.x1)/2;MAPV.cz=(WW.z0+WW.z1)/2;MAPV.sc=Math.max((WW.x1-WW.x0)/440,(WW.z1-WW.z0)/($('bigMap').height-20));MAPV.follow=false;MAPV.set=true;}
function drawBigMap(){
  const cv=$('bigMap'),g=cv.getContext('2d'),Wd=480;{const h=cv.clientWidth?Math.round(480*cv.clientHeight/cv.clientWidth):400;if(Math.abs(h-cv.height)>2)cv.height=h;}const Ht=cv.height;
  if(MAPV.follow){MAPV.cx=bodyX();MAPV.cz=bodyZ();}
  const sc=MAPV.sc,T=(x,z)=>[(x-MAPV.cx)/sc+Wd/2,(z-MAPV.cz)/sc+Ht/2];
  g.fillStyle='#14231d';g.fillRect(0,0,Wd,Ht);
  drawNet(g,T,sc,[MAPV.cx-Wd/2*sc,MAPV.cx+Wd/2*sc,MAPV.cz-Ht/2*sc,MAPV.cz+Ht/2*sc],1.5);
  drawMarks(g,T,sc,Wd,Ht,2,{icon:18,name:12,label:9,bar:60});gpsPanel();
  const tb=$('gpsTog');tb.textContent=W.gps?'GPS ON':'GPS OFF';tb.style.background=W.gps?'#7cf2a0':'#3a3f58';tb.style.color=W.gps?'#1b1230':'#fff';
}
{
  const cv=$('bigMap');let drag=null;
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const k=480/cv.clientWidth;MAPV.cx-=(e.clientX-drag.x)*k*MAPV.sc;MAPV.cz-=(e.clientY-drag.y)*k*MAPV.sc;drag={x:e.clientX,y:e.clientY};MAPV.follow=false;drawBigMap();});
  cv.addEventListener('pointerup',()=>{drag=null;cv.style.cursor='grab';});
  cv.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();const r=cv.getBoundingClientRect(),k=480/cv.clientWidth,mx=(e.clientX-r.left)*k-240,my=(e.clientY-r.top)*k-cv.height/2;
    const wx=MAPV.cx+mx*MAPV.sc,wz=MAPV.cz+my*MAPV.sc;MAPV.sc=clamp(MAPV.sc*(e.deltaY>0?1.2:1/1.2),.4,80);if(!MAPV.follow){MAPV.cx=wx-mx*MAPV.sc;MAPV.cz=wz-my*MAPV.sc;}drawBigMap();},{passive:false});
}

/* ---------- GPS: heading-up map on the bike's left screen, or top right when on foot ---------- */
W.gps=true;try{const v=localStorage.getItem('lm-gps');if(v!==null)W.gps=v==='1';}catch(_){}
const gpsC=document.createElement('canvas');gpsC.width=gpsC.height=256;const gctx=gpsC.getContext('2d');
const gpsT=new THREE.CanvasTexture(gpsC);gpsT.anisotropy=renderer.capabilities.getMaxAnisotropy();
const gpsScr=new THREE.Mesh(new THREE.PlaneGeometry(.15,.15),new THREE.MeshBasicMaterial({map:gpsT}));
gpsScr.position.set(-.33,-.475,-.78);gpsScr.rotation.set(-.42,.25,0);bike.add(gpsScr);
const gpsFrame=new THREE.Mesh(new THREE.BoxGeometry(.17,.17,.012),new THREE.MeshLambertMaterial({color:0x17181f}));gpsFrame.position.set(0,0,-.008);gpsScr.add(gpsFrame);
/* stage 1: no routing yet, so distances are as the crow flies plus a bit for the roads */
/* ---------- routes along the roads ---------- */
const GPSR={dest:null,rt:null,pts:null,at:-9,from:null};
const DEST_LOC=new Map();
function destLoc(d){if(LOC_ON_NET.has(d))return LOC_ON_NET.get(d);if(!DEST_LOC.has(d))DEST_LOC.set(d,locate(d.x,d.z));return DEST_LOC.get(d);}
function gpsRoute(dest){const now=performance.now()/1000;
  if(dest&&(GPSR.dest!==dest||now-GPSR.at>1.5)){GPSR.dest=dest;GPSR.at=now;
    const from=locate(bodyX(),bodyZ(),P.foot?undefined:P.pos.y),q=routeFor(from,dest,bodyX(),bodyZ()),rt=q.rt;
    GPSR.from=q.from;GPSR.gap=q.gap;GPSR.rt=rt;GPSR.pts=rt?routePoints(rt,12):null;if(rt&&q.from.d>60)GPSR.pts.unshift([bodyX(),bodyZ()]);if(q.gap)GPSR.pts.push([dest.x,dest.z]);}
  return dest?GPSR.rt:null;}
function routeDist(dest){const rt=gpsRoute(dest);return rt?rt.dist+(GPSR.from?GPSR.from.d:0)+(GPSR.gap||0):Math.hypot(dest.x-bodyX(),dest.z-bodyZ())*1.4;}
/* the next thing to do along the route */
function nextTurn(rt){if(!rt)return null;const S=rt.segs;let acc=0;
  const segDir=g=>g.s1>=g.s0?1:-1,tan=(g,end)=>{const p=roadPointAt(g.r,end?g.s1-segDir(g)*.5:g.s0+segDir(g)*.5),d=segDir(g);return[p.tx*d,p.tz*d];};
  const pretty=r=>r.cls==='street'?r.name.replace(/ street$/,' streets'):r.name;
  for(let i=0;i<S.length-1;i++){acc+=Math.abs(S[i].s1-S[i].s0);const a=S[i],b=S[i+1];if(a.r===b.r)continue;
    const[hx,hz]=tan(a,true),[nx,nz]=tan(b,false),dot=hx*nx+hz*nz,side=nx*(-hz)+nz*hx>0?'right':'left';
    if(b.r.cls==='ferry')return{d:acc,txt:'Board the ferry',icon:'⛴'};if(a.r.cls==='ferry')return{d:acc,txt:'Ride off the ferry',icon:'⛴'};
    if(b.r.cls==='roundabout'&&a.r.cls!=='roundabout'){let j=i+1;while(j<S.length&&S[j].r.cls==='roundabout')j++;
      while(j<S.length-1&&S[j].r.cls==='slip')j++;
      return{d:acc,txt:j<S.length?'Roundabout, exit to '+pretty(S[j].r):'Roundabout',icon:'⟳'};}
    if(b.r.cls==='slip'&&a.r.cls!=='motorway')continue;
    if(b.r.cls==='slip'&&a.r.cls==='motorway')return{d:acc,txt:'Take the '+b.r.name.replace(/ (exit|entry)$/,'')+' exit',icon:side==='left'?'↖':'↗'};
    if(a.r.cls==='roundabout'||a.r.cls==='slip'&&b.r.cls!=='roundabout'&&b.r.cls!=='pad')continue;
    if(dot<.9||a.r.name!==b.r.name)return{d:acc,txt:(dot<.9?'Turn '+side:'Continue')+' onto '+pretty(b.r),icon:dot>.9?'↑':side==='left'?'↰':'↱'};}
  acc+=S.length?Math.abs(S[S.length-1].s1-S[S.length-1].s0):0;return{d:acc,txt:'Arrive',icon:'●'};}
function gpsDest(){wayTick();if(MSG.way)return MSG.way;if(P.job)return P.job.dest;return rideDest();}
function drawRouteLine(g,T,w,col){if(!GPSR.pts)return;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();
  GPSR.pts.forEach((p,i)=>{const[a,b]=T(p[0],p[1]);i?g.lineTo(a,b):g.moveTo(a,b);});g.stroke();}

function drawGPS(){
  if(raceScreen(gctx))return;
  const g=gctx,cx=bodyX(),cz=bodyZ(),h=P.foot?FT.yaw:P.yaw,sc=P.foot?1.5:(2.4+Math.min(P.v/30,1)*2.2);
  const fx=-Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=-Math.sin(h);
  const T=(x,z)=>{const dx=x-cx,dz=z-cz;return[128+(dx*rx+dz*rz)/sc,160-(dx*fx+dz*fz)/sc];};
  g.fillStyle='#0c0a1d';g.fillRect(0,0,256,256);
  const R=260*sc;
  g.strokeStyle='#20486a';g.lineCap=g.lineJoin='round';for(const rv of RIVERS){g.lineWidth=rv.hw*2/sc;g.beginPath();let on=false;for(let i=0;i<rv.pts.length;i+=2){const p=rv.pts[i];if(Math.abs(p[0]-cx)>R+60||Math.abs(p[1]-cz)>R+60){on=false;continue;}const[a,b]=T(p[0],p[1]);on?g.lineTo(a,b):g.moveTo(a,b);on=true;}g.stroke();}
  for(const cls of MAP_ORDER)for(const r of ROADS){if(r.cls!==cls)continue;const bb=r.bb;if(bb[1]<cx-R||bb[0]>cx+R||bb[3]<cz-R||bb[2]>cz+R)continue;
    g.strokeStyle=cls==='motorway'||cls==='slip'?'#3a5a9a':cls==='dual'?'#7a4a5e':cls==='a'||cls==='ring'||cls==='roundabout'||cls==='bridge'?'#5a3f58':'#343852';
    g.lineWidth=Math.max(4,MAPW[cls]*1.4/sc*2);g.lineCap='round';g.lineJoin='round';g.beginPath();let first=true;
    for(let i=0;i<r.n;i+=2){const p=r.pts[i];if(Math.abs(p.x-cx)>R||Math.abs(p.z-cz)>R){first=true;continue;}const[a,b]=T(p.x,p.z);first?g.moveTo(a,b):g.lineTo(a,b);first=false;}g.stroke();}
  drawTrails(g,T,sc,1.4);
  const dest=gpsDest();let info='Nowhere set',turn=null;
  if(dest){gpsRoute(dest);drawRouteLine(g,T,Math.max(5,9/sc*2.4),'#7cf2a0');turn=GPSR.from&&GPSR.from.d>60?null:nextTurn(GPSR.rt);}
  if(dest){const[a,b]=T(dest.x,dest.z);const on=a>8&&a<248&&b>8&&b<248;
    if(on){if(!destPlace(dest)){g.fillStyle='#7cf2a0';g.beginPath();g.arc(a,b,9,0,7);g.fill();}}
    else{const ang=Math.atan2(b-160,a-128);g.save();g.translate(128+Math.cos(ang)*105,160+Math.sin(ang)*105);g.rotate(ang);g.fillStyle='#7cf2a0';g.beginPath();g.moveTo(10,0);g.lineTo(-6,-7);g.lineTo(-6,7);g.fill();g.restore();}
    const dx=dest.x-cx,dz=dest.z-cz,l=Math.hypot(dx,dz)||1,fw=(dx*fx+dz*fz)/l,rt=(dx*rx+dz*rz)/l;
    const hint=fw<-.5?'behind you':rt>.5?'to the right':rt<-.5?'to the left':'ahead';
    info=(routeDist(dest)/1000).toFixed(1)+' km · '+(P.foot?dest.name:hint);
    if(turn&&!P.foot){const dd=turn.d<1000?Math.round(turn.d/10)*10+' m':(turn.d/1000).toFixed(1)+' km';info=turn.icon+' '+dd+' · '+turn.txt;
      /* the route starts off behind you */
      const R=GPSR.pts;if(R&&R.length>3){const k=Math.min(R.length-1,3),vx=R[k][0]-R[0][0],vz=R[k][1]-R[0][1],l=Math.hypot(vx,vz)||1;if((vx*fx+vz*fz)/l<-.5&&GPSR.from&&GPSR.from.d<15)info='↶ Turn around';}}}
  drawGpsIcons(g,T,cx,cz,R,dest);
  if(P.foot){const[a,b]=T(P.pos.x,P.pos.z);g.fillStyle='#ff5fa8';g.beginPath();g.arc(a,b,6,0,7);g.fill();}
  drawMates(g,T,256,256,false);
  g.fillStyle='#fff';g.beginPath();g.moveTo(128,148);g.lineTo(138,172);g.lineTo(128,166);g.lineTo(118,172);g.closePath();g.strokeStyle='#0c0a1d';g.lineWidth=5;g.lineJoin='round';g.stroke();g.fill();
  const rd=P.road&&P.road.on?P.road.r.name:'';
  /* where to, how far, and how long you've got */
  const J=dest&&(P.job&&P.job.dest===dest?P.job:COOP.ride&&COOP.ride.job.dest===dest?COOP.ride.job:null);
  g.fillStyle='rgba(12,10,29,.85)';g.fillRect(0,0,256,dest?56:40);g.fillStyle=dest?'#5fe3ff':'#8a93a8';let q=20;g.font='800 20px Rubik, sans-serif';g.textAlign='center';const nm=dest?dest.name+(dest.type==='town'&&!J?' depot':''):(rd||'GPS');while(g.measureText(nm).width>240)g.font='800 '+(--q)+'px Rubik, sans-serif';g.fillText(nm,128,dest?23:27);
  if(dest){g.font='800 18px Rubik, sans-serif';g.fillStyle='#fff';g.textAlign=J?'left':'center';g.fillText((routeDist(dest)/1000).toFixed(1)+' km',J?12:128,46);if(J){g.textAlign='right';g.fillStyle=J.left<0?'#ff6a5a':J.left<30?'#ffb347':'#7cf2a0';g.fillText(J.say||(J.left>=0?fmtTime(J.left):'LATE'),244,46);}g.textAlign='center';}
  g.fillStyle='rgba(12,10,29,.85)';g.fillRect(0,222,256,34);g.fillStyle='#fff';g.font='700 '+(info.length>26?13:17)+'px Rubik, sans-serif';g.fillText(dest?info:(rd?'':info),128,245);
}

