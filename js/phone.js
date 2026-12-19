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
      g.fillStyle='#e8ecf4';for(const q of this.g){g.beginPath();g.moveTo(q.x-12,q.y-4);g.lineTo(q.x,q.y+4);g.lineTo(q.x+12,q.y-4);g.lineTo(q.x,q.y);g.fill();}}}
};
let OWNED=new Set(['snek']);try{JSON.parse(localStorage.getItem('lm-games')||'[]').forEach(x=>OWNED.add(x));}catch(_){}
function saveOwned(){try{localStorage.setItem('lm-games',JSON.stringify([...OWNED]));}catch(_){}}
const BEST={};try{Object.assign(BEST,JSON.parse(localStorage.getItem('lm-best')||'{}'));}catch(_){}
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
function phoneHTML(night,pS){
  const hh=Math.floor(W.hour),mm=Math.floor((W.hour-hh)*60),clock=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
  $('phT').textContent=clock;
  const temp=Math.round(12-7*night-3*W.rain);
  const wx=W.rain>.5?'Heavy rain':W.rain>.1?'Light rain':night>.6?'Clear night':'Clear';
  const wn=W.rainT>.3&&W.rain<.3?'Rain on the way':W.rainT<.1&&W.rain>.3?'Clearing up soon':'Settled for now';
  const w=P.warm,wl=w>70?'Warm':w>45?'Chilly':w>20?'Cold':'Freezing',wc=w>70?'#ff7a5a':w>45?'#ffd36a':'#9fd0ff';
  const cash=`<span style="color:${P.cash<0?'#ff6a5a':'#ffb347'}">£${Math.floor(P.cash)}</span>`;
  const bar=(v,c)=>`<div class="m"><i style="width:${clamp(v,0,100)}%;background:${c}"></i></div>`;
  if(phApp==='home'){
    return `<div class="wid"><div class="row"><span class="t">${clock}</span><span style="text-align:right"><b>${temp}°C</b><br><span class="dim">${wx}</span></span></div>
      <div class="row" style="margin-top:8px"><b>${cash}</b><span class="dim">Reputation ${P.rep}</span></div>
      <div class="row" style="margin-top:6px"><span>${wl}</span><span class="dim">${P.job?'On a job':'Free for work'}</span></div>${bar(w,wc)}</div>
      <div class="apps">${APPS.map(a=>`<button class="app" data-app="${a.id}">${a.icon}${a.name}</button>`).join('')}</div>`;
  }
  let h=BACK;
  if(phApp==='bank'){h+=C('BALANCE',`<div class="big">${cash}</div>${P.cash<0?'<div class="dim">In the red. Fines and fuel can take you below zero.</div>':''}`);
    h+=C('RECENT',(P.ledger||[]).slice(-6).reverse().map(e=>`<div class="row"><span>${e[0]}</span><span style="color:${e[1]<0?'#ff8a7a':'#7cf2a0'}">${e[1]<0?'−':'+'}£${Math.abs(Math.round(e[1]))}</span></div>`).join('')||'<div class="dim">Nothing yet</div>');}
  if(phApp==='jobs'){
    if(P.job){const j=P.job,rd=routeDist(j.dest);h+=C('CURRENT · '+j.tier.name.toUpperCase(),`<b>${j.cargo}</b><div class="row"><span>To ${j.dest.name}</span><span>${(rd/1000).toFixed(1)} km</span></div><div class="row"><span>${j.left>=0?fmtTime(j.left)+' left':'Late'}</span><span>Condition ${Math.round(j.cond)}%</span></div>`);}
    h+=C('DEPOTS',towns.map(t=>{const d=routeDist(t),others=towns.filter(x=>x!==t).map(x=>netDist(t.s,x.s)),avail=TIERS.filter(ti=>!ti.rep||P.rep>=ti.rep);
      const lo=Math.round(Math.min(...others)/1000*Math.min(...avail.map(a=>a.rate))*(1+P.rep*.04)+8),hi=Math.round(Math.max(...others)/1000*Math.max(...avail.map(a=>a.rate))*(1+P.rep*.04)+8);
      return `<div class="row"><span>${t.name} <span class="dim">${(d/1000).toFixed(1)} km</span></span><span>£${lo} to £${hi}</span></div>`;}).join('')+`<div class="dim" style="margin-top:4px">${TIERS.filter(ti=>!ti.rep||P.rep>=ti.rep).length} jobs at each depot${P.rep<3?' · Priority at rep 3':''}</div>`);}
  if(phApp==='weather'){h+=C('NOW',`<div class="row"><span class="big">${temp}°C</span><span style="text-align:right">${wx}<br><span class="dim">${wn}</span></span></div>`);
    h+=C('YOU',`<div class="row"><b>${wl}</b><span>${Math.round(w)}%</span></div>${bar(w,wc)}${w<45?'<div class="dim" style="margin-top:5px">A café stop will warm you up</div>':''}`);}
  if(phApp==='gps'){h+=C('GPS',`<div class="row"><span>${W.gps?'On: shown on the bike, top right on foot':'Off'}</span><button data-act="gps" style="min-height:36px;min-width:64px;border:0;border-radius:10px;font:800 13px Rubik;cursor:pointer;background:${W.gps?'#7cf2a0':'#3a3f58'};color:#1b1230">${W.gps?'ON':'OFF'}</button></div>`);
    const d=gpsDest();h+=C('ROUTE',d?`<b>${d.name}</b><div class="dim">${(routeDist(d)/1000).toFixed(1)} km by road</div>`:'<div class="dim">No active job. Pick one up at a depot.</div>');}
  if(phApp==='radio'){const st=radio.st>=0?STATIONS[radio.st]:null,fq=radio.freq<OFF_BELOW?'Off':radio.freq.toFixed(1)+' FM';
    h+=C('NOW PLAYING',`<div class="row"><b>${st?st.name:fq==='Off'?'Off':'Static'}</b><span class="dim">${fq}</span></div>${st?`<div class="dim">${st.tag}</div>`:''}<div style="margin-top:6px" class="dim">Volume</div>${bar(VOL.radio*100,'#5fe3ff')}`);
    h+=C('STATIONS',STATIONS.map(x=>`<div class="row"><span>${x.name}</span><span class="dim">${x.f.toFixed(1)}</span></div>`).join('')+'<div class="dim" style="margin-top:4px">Q tunes · [ ] volume</div>');}
  if(phApp==='bike'){const bd=Math.hypot(bodyX()-P.pos.x,bodyZ()-P.pos.z);
    h+=C('YOUR BIKE',`<div class="row"><span>Fuel</span><span>${Math.round(P.fuel)}%</span></div>${bar(P.fuel,'#ffb347')}<div class="row" style="margin-top:6px"><span>${P.foot?'Parked':'Riding'}</span><span class="dim">${P.foot?Math.round(bd)+' m away':''}</span></div>`);
    h+=C('',`<div class="dim">Garages coming soon</div>`);}
  if(phApp==='me'){h+=C('COURIER',`<div class="row"><span>Reputation</span><b>${P.rep}</b></div><div class="row"><span>Deliveries</span><b>${P.done||0}</b></div><div class="row"><span>Warmth</span><b>${wl}</b></div>`);}
  return h;
}

/* ---------- phone home screen and apps ---------- */
let phApp='home';
const ICON=(bg,path)=>`<i style="background:${bg}"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg></i>`;
const APPS=[
  {id:'bank',name:'Bank',icon:ICON('#2a9a6a','<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>')},
  {id:'jobs',name:'Jobs',icon:ICON('#c8643c','<path d="M3 8l9-4 9 4-9 4-9-4zM3 8v8l9 4 9-4V8M12 12v8"/>')},
  {id:'weather',name:'Weather',icon:ICON('#3f7fd8','<circle cx="9" cy="9" r="3"/><path d="M9 2v2M2 9h2M4 4l1.5 1.5M17 18H8a3 3 0 1 1 .5-6 5 5 0 0 1 9.5 2 2 2 0 0 1-1 4z"/>')},
  {id:'gps',name:'GPS',icon:ICON('#e8452c','<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>')},
  {id:'radio',name:'Radio',icon:ICON('#5a3db8','<rect x="3" y="8" width="18" height="12" rx="2"/><circle cx="15" cy="14" r="3"/><path d="M7 12h3M7 16h3M6 8l10-4"/>')},
  {id:'games',name:'Games',icon:ICON('#ff5fa8','<rect x="2" y="7" width="20" height="10" rx="4"/><path d="M7 10v4M5 12h4"/><circle cx="16" cy="11" r="1"/><circle cx="18" cy="13" r="1"/>')},
  {id:'bike',name:'Bike',icon:ICON('#3a3f58','<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l-1-3H7"/>')},
  {id:'me',name:'Me',icon:ICON('#d8a020','<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>')}];
function openApp(id){phApp=id;phoneT=0;const g=id==='games',m=id==='gps';$('phG').hidden=!g;$('phM').hidden=!m;$('phC').hidden=g||m;snek.on=false;if(g){renderGameList();drawSnek();}if(m){if(!MAPV.set)mapWhole();drawBigMap();}}
const BACK='<button class="back" data-act="home">‹ Home</button>';
const C=(h,body)=>`<div class="c">${h?`<div class="h">${h}</div>`:''}${body}</div>`;

/* ---------- full map in the phone's GPS app: north up, drag to pan, scroll to zoom ---------- */
const MAPV={cx:0,cz:0,sc:10,follow:false,set:false};
function mapWhole(){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<N;i+=10){a=Math.min(a,px[i]);b=Math.max(b,px[i]);c=Math.min(c,pz[i]);d=Math.max(d,pz[i]);}
  MAPV.cx=(a+b)/2;MAPV.cz=(c+d)/2;MAPV.sc=Math.max((b-a)/440,(d-c)/560);MAPV.follow=false;MAPV.set=true;}
function drawBigMap(){
  const cv=$('bigMap'),g=cv.getContext('2d'),Wd=480,Ht=600;
  if(MAPV.follow){MAPV.cx=bodyX();MAPV.cz=bodyZ();}
  const sc=MAPV.sc,T=(x,z)=>[(x-MAPV.cx)/sc+Wd/2,(z-MAPV.cz)/sc+Ht/2];
  g.fillStyle='#14231d';g.fillRect(0,0,Wd,Ht);
  const poly=(xs,zs,n,closed,col,w,step)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();for(let i=0;i<n;i+=step){const[a,b]=T(xs[i],zs[i]);i?g.lineTo(a,b):g.moveTo(a,b);}if(closed)g.closePath();else{const[a,b]=T(xs[n-1],zs[n-1]);g.lineTo(a,b);}g.stroke();};
  const st=Math.max(1,Math.round(sc/2));
  poly(px,pz,N,true,'#5a6080',Math.max(3,17/sc),st);
  for(const r of CROSS)poly(r.x,r.z,r.n,false,'#454a66',Math.max(2,10/sc),st);
  for(const sd of SIDES){const[a,b]=T(sd.ax,sd.az),[c2,d2]=T(sd.ax+sd.dx*sd.len,sd.az+sd.dz*sd.len);g.strokeStyle='#454a66';g.lineWidth=Math.max(2,10/sc);g.beginPath();g.moveTo(a,b);g.lineTo(c2,d2);g.stroke();}
  const dest=gpsDest();
  if(dest&&P.net){const rt=route(P.net,{road:0,d:dest.s});g.strokeStyle='#5fe3ff';g.lineWidth=Math.max(3,6/sc*2);g.beginPath();let first=true;
    for(const e of rt.path){const n=Math.max(1,Math.ceil(Math.abs(e.d1-e.d0)/(sc*4)));for(let k=0;k<=n;k++){const d=e.d0+(e.d1-e.d0)*k/n;const[x,z]=roadPoint(e.rd,e.rd?d:wrapS(d));const[a,b]=T(x,z);first?g.moveTo(a,b):g.lineTo(a,b);first=false;}}g.stroke();}
  g.textAlign='center';g.font='800 '+(sc>4?17:20)+'px Rubik, sans-serif';
  for(const l of LOCS){const[a,b]=T(l.x,l.z);g.fillStyle=l.type==='town'?'#ffb347':'#5fe3ff';g.fillRect(a-6,b-6,12,12);
    if(l.type==='town'||sc<5){g.fillStyle='#fff';g.fillText(l.type==='town'?l.name:l.name.replace(' Services',''),a,b-12);}}
  if(sc<4){g.font='700 15px Rubik, sans-serif';g.fillStyle='#c9cbe0';for(const r of CROSS){const i=Math.floor(r.n/2);const[a,b]=T(r.x[i],r.z[i]);g.fillText(r.name,a,b-10);}
    for(const sh of SHELLS){const[a,b]=T(sh.x,sh.z);g.fillStyle=sh.type==='cafe'?'#c8643c':sh.type==='games'?'#ff5fa8':'#4a8ad8';g.beginPath();g.arc(a,b,5,0,7);g.fill();}}
  if(dest){const[a,b]=T(dest.x,dest.z);g.strokeStyle='#7cf2a0';g.lineWidth=4;g.beginPath();g.arc(a,b,14,0,7);g.stroke();}
  if(P.foot){const[a,b]=T(P.pos.x,P.pos.z);g.fillStyle='#ff5fa8';g.beginPath();g.arc(a,b,7,0,7);g.fill();}
  {const[a,b]=T(bodyX(),bodyZ()),h=P.foot?FT.yaw:P.yaw;g.save();g.translate(a,b);g.rotate(-h);g.fillStyle='#fff';g.strokeStyle='#0c0a1d';g.lineWidth=3;g.beginPath();g.moveTo(0,-14);g.lineTo(10,11);g.lineTo(0,6);g.lineTo(-10,11);g.closePath();g.stroke();g.fill();g.restore();}
  /* scale bar */
  const m=sc>6?2000:sc>2?500:100,len=m/sc;g.fillStyle='rgba(12,10,29,.8)';g.fillRect(12,Ht-40,len+20,28);g.fillStyle='#fff';g.fillRect(22,Ht-22,len,4);g.font='700 14px Rubik, sans-serif';g.textAlign='left';g.fillText(m>=1000?m/1000+' km':m+' m',22,Ht-27);
  const tb=$('gpsTog');tb.textContent=W.gps?'GPS ON':'GPS OFF';tb.style.background=W.gps?'#7cf2a0':'#3a3f58';tb.style.color=W.gps?'#1b1230':'#fff';
}
{
  const cv=$('bigMap');let drag=null;
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const k=480/cv.clientWidth;MAPV.cx-=(e.clientX-drag.x)*k*MAPV.sc;MAPV.cz-=(e.clientY-drag.y)*k*MAPV.sc;drag={x:e.clientX,y:e.clientY};MAPV.follow=false;drawBigMap();});
  cv.addEventListener('pointerup',()=>{drag=null;cv.style.cursor='grab';});
  cv.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();const r=cv.getBoundingClientRect(),k=480/cv.clientWidth,mx=(e.clientX-r.left)*k-240,my=(e.clientY-r.top)*k-300;
    const wx=MAPV.cx+mx*MAPV.sc,wz=MAPV.cz+my*MAPV.sc;MAPV.sc=clamp(MAPV.sc*(e.deltaY>0?1.2:1/1.2),.4,20);if(!MAPV.follow){MAPV.cx=wx-mx*MAPV.sc;MAPV.cz=wz-my*MAPV.sc;}drawBigMap();},{passive:false});
}

/* ---------- GPS: heading-up map on the bike's left screen, or top right when on foot ---------- */
W.gps=true;try{const v=localStorage.getItem('lm-gps');if(v!==null)W.gps=v==='1';}catch(_){}
const gpsC=document.createElement('canvas');gpsC.width=gpsC.height=256;const gctx=gpsC.getContext('2d');
const gpsT=new THREE.CanvasTexture(gpsC);gpsT.anisotropy=renderer.capabilities.getMaxAnisotropy();
const gpsScr=new THREE.Mesh(new THREE.PlaneGeometry(.15,.15),new THREE.MeshBasicMaterial({map:gpsT}));
gpsScr.position.set(-.33,-.475,-.78);gpsScr.rotation.set(-.42,.25,0);bike.add(gpsScr);
const gpsFrame=new THREE.Mesh(new THREE.BoxGeometry(.17,.17,.012),new THREE.MeshLambertMaterial({color:0x17181f}));gpsFrame.position.set(0,0,-.008);gpsScr.add(gpsFrame);
function routeDist(dest){return P.net?route(P.net,{road:0,d:dest.s}).dist:roadDist(P.idx*D,dest.s);}
function netDist(sa,sb){return route({road:0,d:sa},{road:0,d:sb}).dist;}
function gpsDest(){if(P.job)return P.job.dest;return null;}
function drawGPS(pS){
  const g=gctx,cx=bodyX(),cz=bodyZ(),h=P.foot?FT.yaw:P.yaw,sc=P.foot?1.5:2.4;
  const fx=-Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=-Math.sin(h);
  const T=(x,z)=>{const dx=x-cx,dz=z-cz;return[128+(dx*rx+dz*rz)/sc,160-(dx*fx+dz*fz)/sc];};
  g.fillStyle='#0c0a1d';g.fillRect(0,0,256,256);
  const R=330*sc,ci=P.idx;
  const line=(xs,zs,from,to,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();let first=true;
    for(let k=from;k<=to;k+=2){const i=xs.length===N?((k%N)+N)%N:clamp(k,0,xs.length-1);if(Math.abs(xs[i]-cx)>R||Math.abs(zs[i]-cz)>R){first=true;continue;}const[a,b]=T(xs[i],zs[i]);first?g.moveTo(a,b):g.lineTo(a,b);first=false;}g.stroke();};
  line(px,pz,ci-Math.ceil(R/D),ci+Math.ceil(R/D),'#3a3f58',14);
  for(const r of CROSS)line(r.x,r.z,0,r.n-1,'#343852',10);
  for(const sd of SIDES){const[a,b]=T(sd.ax,sd.az),[c2,d2]=T(sd.ax+sd.dx*sd.len,sd.az+sd.dz*sd.len);g.strokeStyle='#343852';g.lineWidth=8;g.beginPath();g.moveTo(a,b);g.lineTo(c2,d2);g.stroke();}
  const dest=gpsDest();let info='No active job';
  if(dest&&P.net){const rt=route(P.net,{road:0,d:dest.s});
    /* route polyline */
    const pts=[];for(const e of rt.path){const n=Math.max(1,Math.ceil(Math.abs(e.d1-e.d0)/8));for(let k=0;k<=n;k++){const d=e.d0+(e.d1-e.d0)*k/n;pts.push(roadPoint(e.rd,e.rd?d:wrapS(d)));}}
    g.strokeStyle='#5fe3ff';g.lineWidth=6;g.lineCap='round';g.lineJoin='round';g.beginPath();let first=true;
    for(const[x,z]of pts){if(Math.abs(x-cx)>R*1.2||Math.abs(z-cz)>R*1.2){first=true;continue;}const[a,b]=T(x,z);first?g.moveTo(a,b):g.lineTo(a,b);first=false;}g.stroke();
    const[a,b]=T(dest.x,dest.z);const on=a>8&&a<248&&b>8&&b<248;
    if(on){g.fillStyle='#7cf2a0';g.beginPath();g.arc(a,b,9,0,7);g.fill();}
    else{const ang=Math.atan2(b-160,a-128);g.save();g.translate(128+Math.cos(ang)*105,160+Math.sin(ang)*105);g.rotate(ang);g.fillStyle='#7cf2a0';g.beginPath();g.moveTo(10,0);g.lineTo(-6,-7);g.lineTo(-6,7);g.fill();g.restore();}
    /* direction hint from a point ~35 m along the route */
    let hint='ahead',acc=0,prev=pts[0];for(const q of pts){acc+=Math.hypot(q[0]-prev[0],q[1]-prev[1]);prev=q;if(acc>35){const dx=q[0]-cx,dz=q[1]-cz,l=Math.hypot(dx,dz)||1,fw=(dx*fx+dz*fz)/l,rt_=(dx*rx+dz*rz)/l;
      hint=fw<-.35?'turn around':rt_>.45?'bear right':rt_<-.45?'bear left':'ahead';break;}}
    info=(rt.dist/1000).toFixed(1)+' km · '+(P.foot?dest.name:hint);}
  for(const l of LOCS){const[a,b]=T(l.x,l.z);if(a<0||a>256||b<0||b>256)continue;g.fillStyle=l.type==='town'?'#ffb347':'#5fe3ff';g.fillRect(a-5,b-5,10,10);}
  if(P.foot){const[a,b]=T(P.pos.x,P.pos.z);g.fillStyle='#ff5fa8';g.beginPath();g.arc(a,b,6,0,7);g.fill();}
  g.fillStyle='#fff';g.beginPath();g.moveTo(128,148);g.lineTo(138,172);g.lineTo(128,166);g.lineTo(118,172);g.closePath();g.fill();
  g.fillStyle='rgba(12,10,29,.85)';g.fillRect(0,0,256,40);g.fillStyle=dest?'#5fe3ff':'#8a93a8';g.font='800 22px Rubik, sans-serif';g.textAlign='center';g.fillText(dest?dest.name:'GPS',128,27);
  g.fillStyle='rgba(12,10,29,.85)';g.fillRect(0,222,256,34);g.fillStyle='#fff';g.font='700 18px Rubik, sans-serif';g.fillText(info,128,245);
}
