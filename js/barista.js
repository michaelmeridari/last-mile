/* ================= behind the counter: the Kestrel Bay Café and the Alpenglow Café in Edelfirn =================
   A shift as a barista (shift.js). BAK[] has what's different about the two: who runs it, the menu, the regulars, the look.
   Both rooms are the ordinary café from buildings.js. Only the fittings on and under the left of its counter are changed here: the
   old ones are cut out of the room's mesh (wkCarve) and a proper worktop, machine and shelves of bits go in the same place.

   In this file, in order: a few tools for working in rooms that exist already (wk..., used by mechanic.js too), the two cafés, the drinks,
   latte art, what a drink looks like, the fittings, the two benches, serving, customers, and the job itself.

   There are two benches along the counter: E, the machine (grind, tamp, lock in, pull) and L, milk and everything else (steam, pour,
   extras, serve). A and D step along from one to the other. Everything either of you can touch is a small object with a version number:
   cups, the two handles, the milk jug, the pan. Whoever touched it last sends it and the higher version wins. A shot that's running isn't
   sent as it goes: it's worked out from the handle and when it was started, and you both do the same sum.
   At a bench u is to your right, w away from you, and heights are above the worktop. */

/* ---------- for jobs in rooms that are already there ---------- */
/* take some of a room's own fittings out: every triangle with all its corners in one of the boxes [x0,x1,y0,y1,z0,z1] */
function wkCarve(sh,boxes){
  for(const m of sh.inner.children){if(!m.isMesh||m.isInstancedMesh||m.material!==ROOM_MATS[sh.type])continue;const P0=m.geometry.attributes.position,I=m.geometry.index,out=[];
    const w=i=>boxes.map(b=>{const x=P0.getX(i),y=P0.getY(i),z=P0.getZ(i);return x>=b[0]&&x<=b[1]&&y>=b[2]&&y<=b[3]&&z>=b[4]&&z<=b[5];});
    const memo=new Map(),W_=i=>{let q=memo.get(i);if(!q)memo.set(i,q=w(i));return q;};
    for(let k=0;k<I.count;k+=3){const a=W_(I.getX(k)),b=W_(I.getX(k+1)),c=W_(I.getX(k+2));if(a.some((q,j)=>q&&b[j]&&c[j]))continue;out.push(I.getX(k),I.getX(k+1),I.getX(k+2));}
    m.geometry.setIndex(P0.count>65535?new THREE.Uint32BufferAttribute(out,1):new THREE.Uint16BufferAttribute(out,1));}
  /* and any food standing there, whether it has turned up yet or not */
  for(const f of FOOD_SPOTS)if(f.g===sh.inner&&boxes.some(b=>f.x>=b[0]&&f.x<=b[1]&&f.y>=b[2]-.02&&f.y<=b[3]&&f.z>=b[4]&&f.z<=b[5])){if(f.done)for(const c of f.g.children)if(c.isGroup&&Math.abs(c.position.x-f.x)+Math.abs(c.position.y-f.y)+Math.abs(c.position.z-f.z)<.001)c.visible=false;f.done=true;}}
/* somebody who's part of the furniture steps out: anyone standing or sitting within r of x,z */
const _wkm=new THREE.Matrix4();
function wkHide(sh,x,z,r){for(const m of sh.inner.children)if(m.isInstancedMesh&&m.geometry.attributes.iMisc)for(let i=0;i<m.count;i++){m.getMatrixAt(i,_wkm);const e=_wkm.elements;if(Math.hypot(e[12]-x,e[14]-z)<r){_wkm.makeScale(0,0,0);_wkm.setPosition(0,-50,0);m.setMatrixAt(i,_wkm);m.instanceMatrix.needsUpdate=true;}}}
/* a chair that's kept for customers: not somewhere you can sit */
function wkNoSeat(sh,x,z,r){for(const m of sh.inner.children)if(m.geometry&&m.geometry.seats)m.geometry.seats=m.geometry.seats.filter(s=>Math.hypot(s[0]-x,s[2]-z)>r);}
/* small sounds made on the spot, for what there are no clips of. wkTone: a rush of noise that lasts as long as you keep asking for it */
const WKN={buf:null,L:{}};
function wkNoise(){if(WKN.buf)return WKN.buf;const ac=audio.ac,b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return WKN.buf=b;}
function wkTone(id,vol,freq,q,hum){if(!audio||!audio.sfxBus||W.mute)return;let L=WKN.L[id];const ac=audio.ac;
  if(!L){L=WKN.L[id]={};const s=ac.createBufferSource();s.buffer=wkNoise();s.loop=true;L.f=ac.createBiquadFilter();L.f.type='bandpass';L.g=ac.createGain();L.g.gain.value=0;s.connect(L.f);L.f.connect(L.g);L.g.connect(audio.sfxBus);s.start();L.o=ac.createOscillator();L.o.type='sawtooth';L.og=ac.createGain();L.og.gain.value=0;L.o.connect(L.og);L.og.connect(L.g);L.o.start();}
  const t=ac.currentTime;L.f.frequency.setTargetAtTime(freq,t,.04);L.f.Q.setTargetAtTime(q||1,t,.04);L.g.gain.setTargetAtTime(vol,t,.03);L.og.gain.setTargetAtTime(hum?.35:0,t,.03);if(hum)L.o.frequency.setTargetAtTime(hum,t,.04);L.at=performance.now();}
function wkHush(all){if(!audio)return;const n=performance.now();for(const k in WKN.L){const L=WKN.L[k];if(L.at&&(all||n-L.at>120)){L.at=0;L.g.gain.setTargetAtTime(0,audio.ac.currentTime,.04);}}}
/* and one short knock, click or ring: pitch, how long, how loud, what kind, where the pitch goes to */
function wkTick(f,d,v,type,f2){if(!audio||!audio.sfxBus||W.mute)return;const ac=audio.ac,t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type||'triangle';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(audio.sfxBus);o.start(t);o.stop(t+d+.02);}
/* a clip if there is one, or something else that's near enough: [clip, volume] or a function */
const WK_SND={};
const WK_HOLD=new Set(['coffee-grind','coffee-drip','cream-whip','tyre-air']);   /* these go on for as long as you do */
function wkHold(n,v,rate){if(!audio||W.mute||!SFX[n])return;let L=WKN.L['~'+n];if(!L){const l=loopLayer(n);if(!l)return;L=WKN.L['~'+n]={g:l.g,src:l.src};}const t=audio.ac.currentTime;L.g.gain.setTargetAtTime(v,t,.03);L.src.playbackRate.setTargetAtTime(rate||1,t,.05);L.at=performance.now();}
function wkSnd(n,v,cool){if(SFX[n]&&WK_HOLD.has(n)){wkHold(n,v*.6);return;}if(SFX[n]){sfx(n,v,cool);return;}const q=WK_SND[n];if(!q)return;if(typeof q==='function'){const t=performance.now();if(cool&&t-(WK_SND['_'+n]||0)<cool*1000)return;WK_SND['_'+n]=t;q(v);}else sfx(q[0],v*q[1],cool);}
/* puffs of steam, smoke or spray in the room: a few sprites used over and over */
const WKP=[];
function wkPuff(x,y,z,o){let q=WKP.find(q=>q.t>=1);if(!q){if(WKP.length>=22)return;q={s:new THREE.Sprite(new THREE.SpriteMaterial({map:poolT,transparent:true,depthWrite:false,opacity:0,fog:false})),t:9};scene.add(q.s);WKP.push(q);}
  Object.assign(q,{x,y,z,vx:0,vy:.25,vz:0,s0:.05,s1:.18,op:.10,l:1.2,c:0xffffff},o||{});q.t=0;q.s.material.color.setHex(q.c);}
function wkPuffs(dt){for(const q of WKP){if(q.t>=1){q.s.visible=false;continue;}q.t+=dt/q.l;const a=Math.sin(Math.min(1,q.t)*Math.PI),e=q.t*q.l;q.s.visible=true;q.s.position.set(q.x+q.vx*e+Math.sin(e*4+q.x*9)*.012,q.y+q.vy*e,q.z+q.vz*e);q.s.scale.setScalar(lerp(q.s0,q.s1,q.t));q.s.material.opacity=a*q.op;}}
const wkGeo=f=>{const p=new GB();f(p);const g=p.build();g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.k*2),2));return g;};
let _wkM=null,_wkS=null;const wkBright=f=>f.replace('float d=.50+.42*','float d=.68+.36*'),wkMat=()=>{if(!_wkM){_wkM=warmMat({gl:0});_wkM.fragmentShader=wkBright(_wkM.fragmentShader);}return _wkM;};
/* bright metal and glaze: the same warm light with a hard shine whatever the colour */
const wkShine=()=>{if(_wkS)return _wkS;_wkS=warmMat({gl:0});_wkS.fragmentShader=wkBright(_wkS.fragmentShader).replace('float wet=smoothstep(.12,.42,c.r-c.b)*uGl;','float wet=.85;');return _wkS;};
const wkLathe=(p,pts,c,seg)=>p.geo(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),seg||28),c);
/* the shift's place on the map: a badge of its own for the building it's in */
function wkPlace(sh,k){for(const p of placeList())if(Math.hypot(p.x-sh.x,p.z-sh.z)<1&&!p.kinds.includes(k)){p.kinds=[...p.kinds,k];p.k=k;}_plc.sort((a,b)=>PLK[b.k].pri-PLK[a.k].pri);}
/* people coming in for something. K.guests; route(T,k) gives {path, yaw, sit}. g.st: in, wait, stay (being pleased, or sitting with it), out */
function wkGuests(K,S,dt,route){const now=S?S.t:0;
  if(S)S.born.forEach((b0,i)=>{const b=K.began?K.began(i):b0;if(b===undefined||b>now||K.guests.some(g=>g.T.i===i&&g.key===S.key)||S.res.has(i))return;const T=shiftTicket(S,i);if(!T||T.nobody)return;const g=Object.assign({T,key:S.key,d:0,st:'in',a:0,ph:0,hi:0},route(T)),P_=g.path;g.p=T.folk||look(mulberry(Math.floor(T.seed*1e6)),{her:folkHer(T.who)});g.x=P_[0][0];g.z=P_[0][1];g.len=P_.slice(1).reduce((q,p,i)=>q+Math.hypot(p[0]-P_[i][0],p[1]-P_[i][1]),0);if(now-b>9){g.d=g.len;g.st='wait';}K.guests.push(g);});
  for(const g of K.guests){const r=S&&S.key===g.key?S.res.get(g.T.i):S?null:{lost:true};
    if(g.st==='in'){g.d+=dt*1.5;g.ph+=dt*6.3;if(g.d>=g.len){g.d=g.len;g.st='wait';}if(r&&r.lost)g.st='out';}
    else if(g.st==='wait'){if(r){g.st='stay';g.w=r.lost?.2:g.sit?44:1.9;}}
    else if(g.st==='stay'){g.w-=dt;if(g.w<=0||!S)g.st='out';}
    else if(g.st==='out'){g.d-=dt*1.55;g.ph+=dt*6.4;if(g.d<=0)g.gone=true;}
    let d=g.d,i=1;for(;i<g.path.length-1;i++){const l=Math.hypot(g.path[i][0]-g.path[i-1][0],g.path[i][1]-g.path[i-1][1]);if(d<l)break;d-=l;}const a=g.path[i-1],b=g.path[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=clamp(d/l,0,1);g.x=lerp(a[0],b[0],t);g.z=lerp(a[1],b[1],t);const mv=g.st==='in'||g.st==='out',ya=mv?Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]))+(g.st==='out'?Math.PI:0):g.yaw;let e=ya-g.a;e=Math.atan2(Math.sin(e),Math.cos(e));g.a+=e*Math.min(1,dt*7);g.hi=Math.max(0,g.hi-dt);}
  if(K.guests.some(g=>g.gone))K.guests=K.guests.filter(g=>!g.gone);
  if(!K.crowd){K.crowd={};for(const k of['casual','coat','hood']){K.crowd[k]=crowd(BODY[k],pplInMat,8);K.inner.add(K.crowd[k]);}K.bossM=crowd(BODY.staff,pplInMat,1);K.inner.add(K.bossM);}
  const C=K.crowd;for(const k in C)C[k].count=0;for(const g of K.guests){const m=C[g.p.kind];if(!m||m.count>=8)continue;const mv=g.st==='in'||g.st==='out',sit=g.sit&&!mv,left=S?1-(now-(S.born[g.T.i]||0))/g.T.wait:1;g.p.phase=mv?g.ph:g.T.seed*6;putPerson(m,m.count++,g.p,g.x,sit?-.02:.03,g.z,g.a,mv?1:0,sit?g.st==='stay'?10:g.T.seed<.4?11:10.3:g.hi>0?2:mv?0:left<.35?1:0);}
  for(const k in C){C[k].instanceMatrix.needsUpdate=true;for(const n of['iTop','iLeg','iHair','iMisc','iVar'])C[k].geometry.attributes[n].needsUpdate=true;}}
/* whoever runs the place */
function wkBoss(K,x,z,yaw,pose){const m=K.bossM,p=K.boss;if(!m)return;p.phase=1.7;putPerson(m,0,p,x,.03,z,yaw,0,pose===undefined?3:pose);m.count=1;m.instanceMatrix.needsUpdate=true;for(const n of['iTop','iLeg','iHair','iMisc','iVar'])m.geometry.attributes[n].needsUpdate=true;}
/* slates and boards you can draw on again. boxed in dark wood if there's a room mesh to put the wood in */
function wkBoard(b,g,tex,w,h,x,y,z,ry,c){const m=picMesh(g,tex,w,h,x,y,z,ry);if(b){b.at(x,y,z,ry||0).st(7);for(const s of[-1,1]){b.box(s*(w/2+.02)-.02,-h/2-.04,-.03,s*(w/2+.02)+.02,h/2+.04,.012,c||0x3a2a1e,true);b.box(-w/2-.04,s*(h/2+.02)-.02,-.03,w/2+.04,s*(h/2+.02)+.02,.012,c||0x3a2a1e,true);}b.m=null;}return m;}
function wkBest(t,id,H){const g=t.image.getContext('2d'),w=t.image.width,h=t.image.height,L=shiftBoard(id);g.fillStyle='#1f2623';g.fillRect(0,0,w,h);g.textBaseline='middle';g.textAlign='center';g.fillStyle='#f2b95a';g.font='italic 700 38px Georgia, serif';g.fillText('Best shifts',w/2,42);
  [...L,...H.map(r=>[...r,false])].sort((a,b)=>b[1]-a[1]).slice(0,5).forEach(([n,v,me],i)=>{const y=92+i*42;g.fillStyle=me?'#ffb347':i<3?'#f3ecd8':'#b8c0b4';g.font=(me?'800 ':'600 ')+'27px Rubik, sans-serif';g.textAlign='left';g.fillText((i+1)+'. '+n,30,y);g.textAlign='right';g.fillText('£'+v,w-30,y);});t.needsUpdate=true;}
function wkClock(K,S,on,job,W_){const t=K.clock,s=S?Math.ceil(Math.max(0,job.len-S.t))+'|'+S.res.size:'-';if(K.clk===s)return;K.clk=s;const g=t.image.getContext('2d'),w=t.image.width,h=t.image.height;g.fillStyle='#1f2623';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f2b95a';g.font='italic 700 40px Georgia, serif';
  if(!S){g.fillText('Hands wanted',w/2,72);g.fillStyle='#f3ecd8';g.font='700 26px Rubik, sans-serif';g.fillText('One shift, '+Math.round(job.len/60)+' minutes',w/2,132);g.fillText('Ask for '+job.who,w/2,170);}
  else{const q=on?shiftSum(S):null,L=job.len-S.t;g.fillText(L>0?W_[0]:W_[1],w/2,46);g.fillStyle=L<40?'#ff9a6a':'#f3ecd8';g.font='800 78px Rubik, sans-serif';g.fillText(L>0?fmtTime(L):'0:00',w/2,118);g.font='700 28px Rubik, sans-serif';g.fillStyle='#d8dccf';g.fillText((q?q.n+' '+W_[2]+'  ·  £'+q.pay:S.res.size+' '+W_[2])+(q&&q.lost?'  ·  '+q.lost+' lost':''),w/2,190);if(q&&q.n){g.fillStyle='#f2b95a';g.font='700 34px Rubik, sans-serif';g.fillText(starTxt(q.q),w/2,230);}}
  t.needsUpdate=true;}
/* change something both riders can touch, and tell the other one. it: {id, v, by}; K.objs, K.q, K.job */
const wkOn=K=>SHF.on&&SHF.on.job===K.job?SHF.on:null;
function wkTouch(K,it,o){const S=wkOn(K);if(!S)return;if(o)Object.assign(it,o);it.v=(it.v+1)%8200;it.by=S.slot;it.rev=(it.rev||0)+1;if(!K.q.includes(it))K.q.push(it);shiftDirty();}
function wkOut(K,pack){const S=wkOn(K);let it=K.q.shift();if(it&&!K.objs.has(it.id))it=null;if(!it){const alive=new Set(myCrew().map(m=>m.s.slot)),lead=iLead(),L=[...K.objs.values()].filter(q=>q.by===S.slot||lead&&!alive.has(q.by));if(L.length)it=L[K.sl++%L.length];}if(K.q.length)shiftDirty();return it?pack(it):0;}
function wkHear(K,it,max){if(!it)return;const c=K.objs.get(it.id);if(c){if(it.v<c.v&&c.v-it.v<4000||it.v===c.v&&it.by>=c.by)return;const rev=(c.rev||0)+1;Object.assign(c,it,{rev});}else if(K.objs.size<(max||26)){it.rev=0;K.objs.set(it.id,it);}}
function wkShift(K){if(SHF.on&&SHF.on.job===K.job)return SHF.on;const m=shiftMates(K.job)[0];if(!m)return null;const s=m.s;if(!K.spec||K.spec.key!==s.key)K.spec={key:s.key,tk:[]};s.tk=K.spec.tk;return s;}

/* ---------- the two cafés ---------- */
const BA_T=.93,BA_Z=-4.62,BA_X={E:-2.50,L:-1.15},BA_LEDGE=.19;
/* extras: [what it's called on a ticket, the most anybody could want]. The order is how they're sent */
const BA_EX=[['c','chocolate on top'],['m','marshmallows'],['w','whipped cream'],['s','sugar'],['v','vanilla'],['b','a biscuit'],['o','a slice of orange'],['k','a cinnamon stick']];
/* cups: how much they hold, how wide at the top and the bottom, how tall */
const BA_VES={s:{n:'little cup',cap:70,R:.030,r:.019,h:.050},c:{n:'cup',cap:200,R:.047,r:.026,h:.060},m:{n:'mug',cap:290,R:.042,r:.038,h:.092},g:{n:'glass',cap:290,R:.040,r:.031,h:.108},p:{n:'paper cup',cap:270,R:.043,r:.031,h:.112}};
/* drinks. v which cup; es: wants a shot; w water, mi milk, ch chocolate, te tea, pu punch; fo: how much froth, [least,most]; x: what goes on it; art: a drink people look at first */
const BA_DR={es:{n:'Espresso',v:'s',es:1},am:{n:'Americano',v:'c',es:1,w:1},fw:{n:'Flat White',v:'c',es:1,mi:1,fo:[.08,.30],art:1},la:{n:'Latte',v:'m',es:1,mi:1,fo:[.08,.32],art:1},ca:{n:'Cappuccino',v:'c',es:1,mi:1,fo:[.33,.62],x:'c'},mo:{n:'Mocha',v:'m',es:1,mi:1,ch:1,fo:[.05,.5],x:'w'},hc:{n:'Hot Chocolate',v:'m',ch:1,mi:1,fo:[.05,.6],x:'m'},te:{n:'Proper Tea',v:'m',te:1,w:1},
  sb:{n:'Small Black',v:'s',es:1},lb:{n:'Long Black',v:'c',es:1,w:1},me:{n:'Melange',v:'c',es:1,mi:1,fo:[.33,.62],x:'c'},af:{n:'The Aldmoor',v:'c',es:1,mi:1,fo:[.08,.30],art:1,sub:'a flat white, for homesick visitors'},sp:{n:'Ski Patrol',v:'g',es:1,w:1,x:'wc',sub:'black, with a hat of cream'},al:{n:'Alm Chocolate',v:'g',ch:1,mi:1,fo:[.05,.6],x:'wc'},mi:{n:'The Miner',v:'g',es:1,ch:1,mi:1,fo:[.05,.6],x:'w',sub:'chocolate with a shot in it'},pu:{n:'Alpenglow Punch',v:'g',pu:1,x:'ok',sub:'apple, berries, no drink in it'}};
/* regulars: name, what they have, how they look, what they say when you ask, when it's right, and when it isn't */
const BAK=[
 {id:'barista',nv:0,place:'Kestrel Bay',shell:'Kestrel Bay Café',cook:'Bev',pal:'bev',tint:0x5a666a,
  easy:['es','te','am'],menu:['fw','la','ca','mo','hc','te','am','es','fw','ca'],
  boss:{kind:'staff',top:0x2f6a72,leg:0x26282e,hair:0xc9c4bd,skin:.12,size:.95,va:{x:4,y:0,z:1,w:1.02,s:.96}},
  hello:['"Sit anywhere. Not there, that\'s Terry\'s."','"Kettle\'s on. It\'s always on. I think it\'s stuck."','"Shut the door, love, the gulls know what a scone is."'],
  start:'"Apron on! Machine\'s on your right, milk\'s on your left. Smile\'s optional."',
  end:['"You can come again. You can come tomorrow, if I\'m honest."','"My feet are singing. Not a nice song."','"Nobody\'s been scalded and the biscuits balanced. That\'s a good day."'],
  poor:['"Well, the cups are clean."','"I\'ve had worse shifts. There was the time with the seagull."'],
  text:['Hello, it\'s Bev at the Kestrel Bay Café, by the harbour. Maud gave me your number, I hope that\'s all right.','My barista\'s run off with a trawlerman. Six minutes on the machine, cash at the end, and there\'s room for two if you\'ve got your mate with you.','No experience needed. I can tell you haven\'t got any, I\'ve seen you ride.'],
  reg:[{n:'Old Terry',lk:{kind:'casual',top:0x5a6a4a,hair:0xc9c4bd,skin:.1},d:'te',st:1,s:3,ask:'"The usual. And don\'t be shy with the bag."',ok:'"You could creosote a fence with that. Lovely."',no:'"This isn\'t my tea. This is somebody\'s bath."'},
   {n:'Skipper Nan',lk:{kind:'hood',her:1,top:0xd8b23a,hair:0xf4f1e6,skin:.2},d:'am',v:'p',b:1,ask:'"Usual, please. The tide won\'t wait and nor will the crabs."',ok:'"Hot, black and quick. Like my first boat."',no:'"I\'ll drink it. I\'ve drunk seawater."'},
   {n:'The Vicar',lk:{kind:'casual',top:0x1c1d22,leg:0x1c1d22,hair:0x8e8a86,skin:.75},d:'mo',m:1,ask:'"The usual. He sees everything, so I may as well have the big one."',ok:'"Bless you. No, really. That\'s an actual blessing."',no:'"I forgive you. It\'s more or less my job."'},
   {n:'Priya',lk:{kind:'coat',top:0x7a3a6a,hair:0x17120f,skin:.52},d:'fw',oat:1,art:'leaf',ask:'"My usual, with the leaf. I send them to my mum."',ok:'"She\'s going to frame this one."',no:'"Mum\'s going to ring me about this."'},
   {n:'Big Alan',lk:{kind:'casual',top:0xc4523e,hair:0x3a2414,skin:.15,size:1.10},d:'es',b:1,ask:'"The usual. Yes, the little one. I like to feel enormous."',ok:'"Look at it in my hand. Look at it! Magnificent."',no:'"Normally I feel like a giant. Today I just feel tall."'},
   {n:'Dilys',lk:{kind:'coat',top:0x6a8aa8,hair:0xc9c4bd,skin:.08},d:'la',vv:1,art:'heart',ask:'"Usual, with the heart on. Somebody has to."',ok:'"Oh, that\'s the nicest thing anybody\'s done since the bins got emptied."',no:'"It\'s all right. I\'ve been let down by better."'}],
  lads:[['Bev',152],['The trawlerman',118],['Bev\'s nephew, once',31]]},
 {id:'barista-nv',nv:1,place:'Edelfirn',shell:'The Alpenglow Café',cook:'Lotte',pal:'lotte',tint:0xa87444,
  easy:['sb','pu','lb'],menu:['al','me','pu','sp','mi','af','lb','al','pu','me'],
  boss:{kind:'staff',top:0x8a2436,leg:0x2a2c34,hair:0xb07a3a,skin:.08,size:.97,va:{x:5,y:0,z:128,w:.98,s:.98}},
  hello:['"Skis outside. Snow outside. You, inside."','"If you cannot feel your fingers, order the punch. If you can, order it anyway."','"The view is free. Everything else is on the board."'],
  start:'"So. Machine right, milk left, punch at the end. It must not boil. I will know."',
  end:['"Good. The mountain has been warmed."','"You did not boil my punch. I am moved."','"That was very nearly Edelfirn standard."'],
  poor:['"Today the snow was warmer."','"We will say the altitude did it."'],
  text:['Good day. Lotte, from the Alpenglow Café in Edelfirn. You passed my window, looking cold.','I need hands behind the counter. Six minutes: coffee, chocolate with cream, and the punch, which must not boil. Paid in cash. Two people may work.','Bring your own hands. Warm ones.'],
  reg:[{n:'Sepp from the lift',lk:{kind:'hood',top:0xc42a1e,hair:0x8e8a86,skin:.2},d:'pu',s:1,ask:'"The usual. I have been up and down four hundred times today."',ok:'"Now I can feel my moustache."',no:'"This went down. I would like it to go back up."'},
   {n:'Frau Winkler',lk:{kind:'coat',top:0x5a2438,hair:0xf4f1e6,skin:.06},d:'al',b:1,ask:'"As always. And do not be careful with the cream."',ok:'"I cannot see over it. Correct."',no:'"At my age one has no time for this chocolate."'},
   {n:'Matthias',lk:{kind:'hood',top:0xe0601c,hair:0x3a2414,skin:.24},d:'sp',ask:'"The usual, quickly. Somebody is upside down in a tree."',ok:'"Good. He can hang on another minute."',no:'"I have dug people out of better coffee."'},
   {n:'Dr Lang',lk:{kind:'casual',top:0xe8e4da,hair:0x17120f,skin:.8},d:'sb',s:2,ask:'"The usual. It is medicinal. I am a doctor."',ok:'"My pulse has returned. Excellent work."',no:'"I would not prescribe this."'},
   {n:'Little Jakob',lk:{kind:'hood',top:0x3a8ac4,hair:0xb07a3a,skin:.05,size:.70},d:'al',b:1,cool:1,ask:'"The usual! Not too hot. I have a very important tongue."',ok:'"THE BEST. I\'m telling everyone at school."',no:'"It\'s fine. I\'m six. I\'ll get over it."'},
   {n:'The Postman',lk:{kind:'casual',top:0x2a4a8a,leg:0x22304a,hair:0x5a3418,skin:.18},d:'mi',v:'p',ask:'"The usual, to take with me. Eleven letters, nine hundred steps."',ok:'"For this I would deliver bills with a smile."',no:'"I will be thinking about this on every step."'}],
  lads:[['Lotte',161],['Lotte\'s grandmother',149],['A ski instructor',22]]}];
const BA_ODD=[['art','heart','A heart on it, please. It\'s our anniversary. Of what, we disagree'],['art','heart','Could you do a heart? It\'s a first date. They\'re late'],['art','leaf','One of those leaf ones. I\'ve got a new phone'],['hot',1,'Extra hot. I talk a lot'],['cool',1,'Not too hot. I\'ve things to say'],['oat',1,'Oat milk. The cow and I have an understanding'],['s',2,'Two sugars'],['s',4,'Four sugars. FOUR. Don\'t look at me'],['b',1,'And a biscuit'],['v',1,'With vanilla, and don\'t tell the others']];
const BA_FOLK=[['Mr Fenn','Nesta','Hamish','Kofi','Bea','Wren','Callum','Ada','Ravi','Jools','Marguerite','A man with a kite','Two Coats','Gwyn'],['Liesl','Anton','Greta','Hanna','Vroni','Klara','Emil','Benno','Ida','A lost snowboarder','Herr Pohl','The Bobsleigh Aunt']];
/* a ticket. d which drink, v which cup, x what goes on it as {letter: how many}; art, oat, hot, cool, st how strong the tea is. reg: which regular */
function baTicket(K,i,r){const pk=a=>a[Math.floor(r()*a.length)%a.length],T={k:'cctcmccmtccmctcc'[i%16],seed:r(),x:{},st:0};const isReg=i>0&&i%3===1;
  if(isReg){const R=K.reg[2*(Math.floor(i/3)%3)+(r()<.5?1:0)];   /* a different one each time, and not always the same ones */
    Object.assign(T,{folk:look(mulberry(shiftHash(R.n)),R.lk),reg:K.reg.indexOf(R),who:R.n,d:R.d,art:R.art||'',oat:R.oat,cool:R.cool,st:R.st||0,k:R.v==='p'?'t':T.k==='t'?'c':T.k});if(R.s)T.x.s=R.s;if(R.b)T.x.b=1;if(R.m)T.x.m=3;if(R.vv)T.x.v=1;}
  else{T.d=i<3?K.easy[i===0?0:i===2?1:2]:pk(K.menu);T.who=pk(BA_FOLK[K.nv]);T.st=r()<.5?1:0;
    if(i>2&&r()<.62){const D=BA_DR[T.d],o=pk(BA_ODD.filter(o=>o[0]==='art'?D.art:o[0]==='oat'||o[0]==='hot'||o[0]==='cool'?D.mi:o[0]==='s'?1:o[0]==='v'?D.es&&!K.nv:1));T.odd=o[2];if('svb'.includes(o[0]))T.x[o[0]]=o[1];else T[o[0]]=o[1];}}
  const D=BA_DR[T.d];for(const c of D.x||'')T.x[c]=c==='m'?3:1;T.v=T.k==='t'?'p':K.nv&&D.v==='m'?'g':D.v;T.wait=(i<2?250:i<5?215:190)+(T.k==='m'?30:0);if(T.k==='m')T.tb=Math.floor(i/3)%2;return T;}
const BA_KEEP='lm-regulars';let _baKnow={};try{_baKnow=JSON.parse(localStorage.getItem(BA_KEEP)||'{}')||{};}catch(_){}
const baKnows=(K,T)=>T.reg!==undefined&&!!(_baKnow[K.id]||{})[T.who];
function baLearn(K,T){const o=_baKnow[K.id]=_baKnow[K.id]||{},n=(o[T.who]=(o[T.who]||0)+1);try{localStorage.setItem(BA_KEEP,JSON.stringify(_baKnow));}catch(_){}baRegBoard(K);return n;}

/* ---------- latte art ----------
   Every drop of milk that lands pushes what's already there outwards, just as it does in the cup, and moving the stream quickly drags a line
   through it. So the picture is only a list of drops: [x, y, r] with the cup's radius as 1, and r 0 for a line drawn from the drop before.
   Drops that land while the jug's moving carry a little brown round them, which is what leaves the stripes in a leaf. */
const BA_N=26;
function baDrop(polys,x,y,r,c){for(const p of polys){const a=p.a;for(let i=0;i<a.length;i+=2){const dx=a[i]-x,dy=a[i+1]-y,d2=dx*dx+dy*dy+1e-6,k=Math.sqrt(1+r*r/d2);a[i]=x+dx*k;a[i+1]=y+dy*k;}}
  const a=new Float32Array(BA_N*2);for(let i=0;i<BA_N;i++){const t=i/BA_N*6.28319;a[i*2]=x+Math.cos(t)*r;a[i*2+1]=y+Math.sin(t)*r;}polys.push({c,a});}
function baDrag(polys,x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy;if(l2<1e-6)return;for(const p of polys){const a=p.a;for(let i=0;i<a.length;i+=2){const t=clamp(((a[i]-x0)*dx+(a[i+1]-y0)*dy)/l2,0,1),ex=a[i]-x0-dx*t,ey=a[i+1]-y0-dy*t,k=Math.exp(-(ex*ex+ey*ey)/.011)*.92;a[i]+=dx*k;a[i+1]+=dy*k;}}}
function baArt(V,art){if(!V.polys||V.pn>art.length||V.pn&&V.lr!==art[V.pn-1][2]){V.polys=[];V.pn=0;}for(;V.pn<art.length;V.pn++){const[x,y,r]=art[V.pn],q=art[V.pn-1],P0=V.polys;if(r===0){if(q)baDrag(P0,q[0],q[1],x,y);continue;}const mv=q?Math.hypot(q[0]-x,q[1]-y):0;if(mv>.10&&P0.length)baDrop(P0,x,y,r*1.30,0);baDrop(P0,x,y,r,1);}V.lr=art.length?art[art.length-1][2]:0;return V.polys;}
function baArtDraw(g,polys,X,R,white,brown){for(const p of polys){const a=p.a;g.fillStyle=p.c?white:brown;g.beginPath();g.moveTo(X(a[0]),R(a[1]));for(let i=2;i<a.length;i+=2)g.lineTo(X(a[i]),R(a[i+1]));g.closePath();g.fill();}}
/* what does it look like? Drawn small and measured: how much is white, whether it's the same on both sides of a line through the middle,
   how many stripes that line crosses, and whether it's fat at one end and pointed at the other */
let _baC=null;const BA_G=44;
function baLooks(art){if(art.length<4)return{k:'none',q:0};if(!_baC){_baC=document.createElement('canvas');_baC.width=_baC.height=BA_G;}const g=_baC.getContext('2d'),h=BA_G/2;g.fillStyle='#000';g.fillRect(0,0,BA_G,BA_G);const V={};baArtDraw(g,baArt(V,art),x=>h+x*h,y=>h-y*h,'#fff','#000');
  const D=g.getImageData(0,0,BA_G,BA_G).data,M=new Uint8Array(BA_G*BA_G);let n=0,all=0,cx=0,cy=0;for(let j=0;j<BA_G;j++)for(let i=0;i<BA_G;i++){const x=(i+.5-h)/h,y=(h-j-.5)/h;if(x*x+y*y>.98)continue;all++;if(D[(j*BA_G+i)*4]>127){M[j*BA_G+i]=1;n++;cx+=x;cy+=y;}}
  const f=n/all;if(f<.05)return{k:'none',q:0,f};if(f>.86)return{k:'flood',q:12,f};cx/=n;cy/=n;const at=(x,y)=>{const i=Math.floor(h+x*h),j=Math.floor(h-y*h);return i<0||j<0||i>=BA_G||j>=BA_G||x*x+y*y>.98?0:M[j*BA_G+i];};
  let best=null;for(let a=0;a<18;a++){const t=a/18*Math.PI,c=Math.cos(t),s=Math.sin(t);let ok=0,m=0;for(let j=1;j<BA_G;j+=2)for(let i=1;i<BA_G;i+=2)if(M[j*BA_G+i]){const x=(i+.5-h)/h-cx,y=(h-j-.5)/h-cy,d=-x*s+y*c;m++;if(at(cx+x+2*d*s,cy+y-2*d*c))ok++;}const q=ok/Math.max(1,m);if(!best||q>best.sym)best={sym:q,t};}
  const{t,sym}=best,c=Math.cos(t),s=Math.sin(t);let on=0,runs=0;const wd=[];let lo=9,hi=-9;for(let u=-1.6;u<=1.6;u+=.05){let w=0;for(let v=-1;v<=1;v+=.05)if(at(cx+u*c-v*s,cy+u*s+v*c))w++;if(w){lo=Math.min(lo,u);hi=Math.max(hi,u);}wd.push([u,w]);
    const q=at(cx+u*c,cy+u*s)||at(cx+u*c-.05*s,cy+u*s+.05*c);if(q&&!on)runs++;on=q;}
  const W_=k=>{const u=lerp(lo,hi,k),q=wd.reduce((a,b)=>Math.abs(b[0]-u)<Math.abs(a[0]-u)?b:a);return q[1];},a=W_(.14)+W_(.24),b=W_(.76)+W_(.86),taper=Math.max(a,b)/Math.max(1,Math.min(a,b));
  let off=0;for(let u=lo;u<hi;u+=.05){let r_=0,o=0;for(let v=-.9;v<=.9;v+=.05){const q=at(cx+u*c-v*s,cy+u*s+v*c);if(q&&!o)r_++;o=q;}off=Math.max(off,r_);}
  const mid=1-clamp((Math.hypot(cx,cy)-.12)/.45,0,1),stripes=Math.max(runs,Math.floor(off/2)+1);
  const k=stripes>=4&&sym>.48?'leaf':stripes>=2&&stripes<4&&sym>.62?'tulip':sym>.70&&taper>1.42&&f<.72?'heart':sym>.83&&f<.7?'moon':'blob';
  const q=Math.round(clamp({leaf:40,tulip:34,heart:36,moon:18,blob:4}[k]+sym*38+mid*14+(f>.14&&f<.62?10:0),0,100));return{k,q,f,sym,stripes,taper,seed:Math.floor((cx*7+cy*13+f*31)*97)};}
const BA_BLOB=['a potato','a map of somewhere wet','a startled sheep','a mitten','the ghost of a mushroom','a very small island','a hat, possibly','a cow from above'];
const baSees=L=>({none:'nothing at all',flood:'fog',leaf:'a leaf',tulip:'a tulip',heart:'a heart',moon:'a full moon'}[L.k]||BA_BLOB[Math.abs(L.seed||0)%BA_BLOB.length]);

/* ---------- the shot ----------
   How much coffee, how hard it's pressed, and whether it's level decide how fast the water gets through. Stop it at the turn from hazel to blond */
const BA_PRE=1.4,baRes=h=>Math.pow(Math.max(3,h.d)/18,2)*lerp(.50,1.22,clamp(h.p/.85,0,1.2))*(h.tl>.5?.8:1),baFlow=(h,t)=>Math.min(130,Math.max(0,t-BA_PRE)*3.7/baRes(h)*(h.lk<.72?.8:1));
/* [out of 90, why]: 0 good, 1 thin and quick, 2 bitter, 3 cut short, 4 left running, 5 it leaked, 6 crooked */
function baShot(h,ml){const R=baRes(h);let q=100,w=0,m=0;const take=(n,k)=>{if(n<=0)return;q-=n;if(n>m){m=n;w=k;}};take((.80-R)*110,1);take((R-1.28)*70,2);take((30-ml)*2.6,3);take((ml-46)*1.7,4);take(h.lk<.72?26:0,5);take((h.tl-.35)*32,6);return[clamp(q,0,100)*.9,m>7?w:0];}
const baStream=ml=>ml<10?[.16,.075,.03]:ml<30?[lerp(.16,.50,(ml-10)/20),lerp(.075,.27,(ml-10)/20),lerp(.03,.10,(ml-10)/20)]:ml<48?[lerp(.50,.86,(ml-30)/18),lerp(.27,.66,(ml-30)/18),lerp(.10,.38,(ml-30)/18)]:[.90,.76,.54];

/* ---------- things you can pick up ---------- */
function baCup(id,ves,tk){return{id,v:0,by:0,pl:'h',hold:0,tk,ves,es:0,sq:0,sw:0,wa:0,mi:0,fo:0,ch:0,pu:0,T:60,oat:0,bag:0,t0:0,ts:0,since:0,x:{},art:[]};}
const baFixed=()=>[{id:'h1',v:0,by:0,pl:'1',hold:0,d:0,p:0,tl:0,lk:1,run:0,used:0},{id:'h2',v:0,by:0,pl:'2',hold:0,d:0,p:0,tl:0,lk:1,run:0,used:0},{id:'jg',v:0,by:0,pl:'r',hold:0,mi:0,oat:0,T:5,fo:0},{id:'pn',v:0,by:0,fl:1,T:64,since:0},{id:'od',v:0,by:0,s:''}];
const baPack=o=>{const h=o.id+c2(o.v)+c1(o.by);if(o.id==='od')return h+o.s;if(o.id==='pn')return h+c1(o.fl)+c2(o.T*10)+c2(o.since*10);if(o.id==='jg')return h+o.pl+c1(o.hold)+c1(o.mi/4)+c1(o.oat)+c1(o.T)+c1(o.fo*100);
  if(o.id[0]==='h'&&o.id.length===2)return h+o.pl+c1(o.hold)+c1(o.d*3)+c1(o.p*60)+c1(o.tl*60)+c1(o.lk*80)+c2(o.run*10)+c1(o.used);
  return h+o.pl+c1(o.hold)+c1(o.tk)+o.ves+c1(o.es*.7)+c1(o.sq)+c1(o.sw)+c1(o.wa/4)+c1(o.mi/4)+c1(o.fo*100)+c1(o.ch)+c1(o.pu/4)+c1(o.T)+c1(o.oat)+c1(o.bag)+c2(o.t0*10)+c1(o.ts*45)+c2(o.since*10)+BA_EX.map(e=>c1(o.x[e[0]]||0)).join('')+o.art.map(a=>c1(a[0]*45+45)+c1(a[1]*45+45)+c1(a[2]*180)).join('');};
function baUnpack(s){const two=/^(h1|h2|jg|pn|od)/.test(s);if(!two&&!/^~[a-z0-9]{2}/.test(s))return null;const k=s.slice(0,two?2:3),n=k.length,o={id:k,v:d2(s,n),by:d1(s,n+2)};let i=n+3;const a=()=>d1(s,i++),b=()=>{const q=d2(s,i);i+=2;return q;};
  if(k==='od'){o.s=s.slice(i,i+40);return o;}if(k==='pn')return Object.assign(o,{fl:Math.min(2,a()),T:b()/10,since:b()/10});
  if(k==='jg')return'rh'.includes(s[i])?Object.assign(o,{pl:s[i++],hold:a(),mi:a()*4,oat:a(),T:a(),fo:a()/100}):null;
  if(two)return'12rh'.includes(s[i])?Object.assign(o,{pl:s[i++],hold:a(),d:a()/3,p:a()/60,tl:a()/60,lk:a()/80,run:b()/10,used:a()}):null;
  if(!'12abcmhtlx'.includes(s[i]))return null;Object.assign(o,{pl:s[i++],hold:a(),tk:a()});if(!BA_VES[s[i]])return null;Object.assign(o,{ves:s[i++],es:a()/.7,sq:a(),sw:a(),wa:a()*4,mi:a()*4,fo:a()/100,ch:a(),pu:a()*4,T:a(),oat:a(),bag:a(),t0:b()/10,ts:a()/45,since:b()/10,x:{},art:[]});
  for(const e of BA_EX){const q=a();if(q)o.x[e[0]]=q;}for(;i+2<s.length&&o.art.length<52;)o.art.push([a()/45-1,a()/45-1,a()/180]);return o;}
/* a cup's sent as ~ and two characters, so it can't be mistaken for one of the fixed things */
const baFillMl=o=>o.es+o.wa+o.mi*(1+o.fo*.9)+o.ch+o.pu,baFill=o=>baFillMl(o)/BA_VES[o.ves].cap;
const baTea=(o,t)=>o.bag===1&&o.wa>20?Math.min(2,(t-o.t0)/11):o.ts;
/* the pan's always on its way to whatever the flame would bring it to */
const BA_FLAME=[24,58,104],baPan=(o,t)=>{const g=BA_FLAME[o.fl],k=o.fl===2?26:48;return g+(o.T-g)*Math.exp(-Math.max(0,t-o.since)/k);};
const baHeat=(o,t)=>22+(o.T-22)*Math.exp(-Math.max(0,t-o.since)/260);

/* ---- and how it turned out ---- */
const BA_SAY={cup:['"Is this the right cup? It feels like somebody else\'s."','"It\'s in the wrong one. I\'ll manage. I\'ve managed before."'],
 thin:['"I can see the bottom. Through the coffee."','"Did you show it the beans, or just mention them?"'],bitter:['"That\'s stripped the enamel. Do go on."','"Strong. I can hear colours."'],short:['"It\'s a bit sour. Did it finish?"','"Two sips and a sharp remark."'],long:['"There\'s a lot of it, and not much in it."'],leak:['"Is there meant to be coffee on the outside?"'],crook:['"A bit rough round the edges, this one."'],
 nocof:['"There\'s no coffee in this coffee."'],coffee:['"There\'s coffee in this. I didn\'t ask for coffee. I\'ll be up till Thursday."'],
 cold:['"Lukewarm. Like the welcome at my in-laws\'."','"Was this hot once?"'],hot:['"I\'ve no roof on my mouth now. I didn\'t use it much."','"That milk\'s been to the moon and back."'],
 froth:['"There\'s a bubble bath on this."','"I\'ve got a moustache and I haven\'t drunk any yet."'],flat:['"Where\'s the froth? I like the froth."'],little:['"I ordered a whole one."','"Is the rest following on?"'],over:['"It\'s mostly saucer."'],
 milk:['"No milk? I\'d have said if I was in mourning."'],water:['"That\'ll be nice when there\'s something in it."'],cow:['"That\'s cow. I said oat. The cow will be furious."'],oat:['"Is that oat? I thought I heard a horse."'],
 weak:['"You\'ve just shown it the bag and apologised."','"That\'s a picture of tea."'],stewed:['"I could resole a boot with this."'],bag:['"You\'ve left the bag in. Is it a gift?"'],tea:['"This is hot water with ambitions."'],
 missing:['"Nice. You\'ve forgotten the {x}, though."','"No {x}? I was looking forward to the {x}."'],extra:['"Oh! {X}. How... generous."','"I didn\'t ask for {x}. I\'m not giving it back."'],sugar:['"How many sugars was that? Never mind. I\'ll walk home."'],
 choc:['"It\'s hot milk. It\'s hot milk in a disguise."'],punch:['"This is a glass of hope."'],boiled:['"You boiled the punch. I can taste the jam."'],late:['"I\'d started knitting."','"Worth it. I think. I\'ve forgotten what I ordered."'],
 heart:['"You drew ME a heart? ...Oh. I asked for it. Still."','"That\'s going on the mantelpiece."'],leaf:['"Look at that! It\'s got veins and everything."'],noheart:['"Is that a heart? It looks like {a}."','"I asked for a heart. This is {a}."'],noleaf:['"I asked for a leaf. Is that {a}?"'],
 nice:['"Is that {a}? Oh, I can\'t drink that now. I\'ll have to."','"{A}! In a cup! What a world."'],blob:['"There\'s {a} in my coffee. I like it."'],
 ok:['"That\'ll do me nicely."','"Good, that. Solid."','"Hot, wet and in a cup. Can\'t complain."'],good:['"Oh, that\'s lovely."','"I\'d get out of bed for that."','"You\'ve done this before."'],top:['"I\'ve come over all quiet."','"Don\'t tell my usual place. This is my usual place now."','"If you ever leave, leave me the recipe."']};
const BA_WHY=['','thin','bitter','short','long','leak','crook'];
function baJudge(K,o,T,waited,t){const D=BA_DR[T.d],L=[],add=(w,v,why,x)=>L.push([w,clamp(v,0,1),why,x]),fill=baFill(o),heat=baHeat(o,t);
  add(7,o.ves===T.v?1:.1,'cup');if(D.es){if(!o.es)add(30,0,'nocof');else add(26,(o.sq/.9-18)/70,BA_WHY[o.sw]||'thin');}else if(o.es>4)add(16,0,'coffee');
  if(D.mi){add(o.mi<30?22:5,o.mi<30?0:1,'milk');if(o.mi>=30){add(9,o.fo<D.fo[0]?1-(D.fo[0]-o.fo)/.16:1-(o.fo-D.fo[1])/.22,o.fo<D.fo[0]?'flat':'froth');add(10,T.oat?o.oat:!o.oat,T.oat?'cow':'oat');}}else if(o.mi>20&&!D.te)add(10,0,'extra','milk');
  if(D.w){add(o.wa<30?16:4,o.wa<30?0:1,'water');}else if(o.wa>25)add(8,0,'long');
  if(D.te){const s=o.ts||baTea(o,t);if(!o.bag)add(26,0,'tea');else{const w=T.st?1.05:.62;add(20,1-(Math.abs(s-w)-.20)/.50,s<w?'weak':'stewed');add(6,o.bag===2?1:0,'bag');add(8,o.mi>4?1-(o.mi-52)/60:.1,o.mi>4?'little':'milk');}}
  if(D.ch)add(18,(o.ch-6)/16,'choc');else if(o.ch>5)add(8,0,'extra','chocolate');if(D.pu)add(24,o.pu/130,'punch');else if(o.pu>5)add(12,0,'extra','punch');
  if(D.pu&&o.pu&&o.oat===7)add(18,.1,'boiled');
  if(D.v!=='s'){add(12,fill<.8?1-(.8-fill)/.4:1-(fill-1.04)/.25,fill<.8?'little':'over');}
  {const lo=T.hot?66:T.cool?40:54,hi=T.hot?84:T.cool?60:D.mi?73:96;add(T.hot||T.cool?16:12,heat<lo?1-(lo-heat)/16:1-(heat-hi)/12,heat<lo?'cold':'hot');}
  for(const[c,n]of BA_EX){const w=T.x[c]||0,h=o.x[c]||0;if(!w&&!h)continue;if(c==='s'){add(w?10:7,w?1-Math.abs(h-w)*.45:0,'sugar');continue;}if(c==='c')add(w?8:4,w?h/9:h>3?0:1,w?'missing':'extra','chocolate on top');else if(c==='w')add(w?12:6,w?h/14:0,w?'missing':'extra',n);else add(w?9:5,w?Math.min(1,h/w):0,w?'missing':'extra',n);}
  let A=null;if(D.art||T.art){A=baLooks(o.art);if(T.art)add(20,A.k===T.art||T.art==='leaf'&&A.k==='tulip'?1:A.q/160,T.art==='heart'?'noheart':'noleaf');else add(5,A.q/55,'');}
  add(6,1-(waited/T.wait-.62)/.5,'late');
  let q=0,w=0,bad=null;for(const[a,v,why,x]of L){q+=a*v;w+=a;const loss=a*(1-v);if(why&&loss>2.2&&(!bad||loss>bad[0]))bad=[loss,why,x];}q=q/w*100;if(fill<.12)q=Math.min(q,8);if(A&&A.q>=78)q+=4;q=Math.round(clamp(q,3,100));
  const pk=a=>a[Math.floor(T.seed*997+q)%a.length],R=T.reg!==undefined?K.reg[T.reg]:null;let why=bad&&q<92?bad[1]:T.art==='heart'&&A.k==='heart'?'heart':T.art==='leaf'&&A.k!=='blob'?'leaf':A&&!T.art&&A.q>=70&&T.seed*31%1<.7?'nice':A&&A.k==='blob'&&T.seed*17%1<.35?'blob':q>=94?'top':q>=80?'good':'ok';
  const x=bad&&bad[2]||'',see=A?baSees(A):'';let s=R&&(q>=78||q<55)&&!(bad&&q>=55&&q<78)?q>=78?R.ok:R.no:pk(BA_SAY[why]||BA_SAY.ok).replace(/\{X\}/g,x[0]?x[0].toUpperCase()+x.slice(1):'').replace(/\{x\}/g,x).replace(/\{A\}/g,see[0]?see[0].toUpperCase()+see.slice(1):'').replace(/\{a\}/g,see);
  return{q,why,say:s,art:A};}
const baPay=q=>q<30?2:5+q*.085,baTip=(q,own,art)=>Math.round((q>=88?4:q>=74?3:q>=58?1:0)+(own&&q>=58?1:0)+(art&&art.q>=78?1:0));

/* ---------- what a drink looks like ---------- */
const BA_PX=192,_baFree=[];
let _baG=null;const baGeos=()=>{if(_baG)return _baG;const G=_baG={},W0=0xf4f1ea;
  for(const k in BA_VES){const V=BA_VES[k],{R,r,h}=V;G[k]=wkGeo(p=>{
    if(k==='p'){wkLathe(p,[[0,.004],[r,.004],[r,0],[r+.001,.001],[R,h-.003],[R+.0025,h-.001],[R+.0022,h+.002],[R-.0012,h+.001],[r-.001,.006],[0,.006]],(C,x,y)=>C.set(y>h*.28&&y<h*.72?0x8a5a34:0xf2eee4),30);return;}
    if(k==='g'){p.tube([R*.80,.022,0],[R*1.52,.030,0],.0042,.0042,7,0xb08a4a);p.tube([R*1.52,.030,0],[R*1.60,.066,0],.0042,.0042,7,0xb08a4a);p.tube([R*1.60,.066,0],[R*.98,.080,0],.0042,.0042,7,0xb08a4a);for(const[y,q]of[[.020,.87],[.078,.97]])p.geo(new THREE.TorusGeometry(lerp(r,R,y/h)+.0012,.0022,6,28),0xb08a4a,new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(0,y,0)),void q;wkLathe(p,[[0,.003],[r,.003],[r+.001,0],[r+.002,.006]],0xd8dcd8,24);return;}
    wkLathe(p,[[0,.003],[r*.62,.003],[r*.64,0],[r*.72,0],[r*.74,.004],[lerp(r,R,.25),h*.10],[lerp(r,R,k==='m'?.8:.66),h*.36],[R*.985,h*.75],[R,h-.001],[R-.0012,h+.0012],[R-.0036,h-.001],[R*.90,h*.45],[r*.7,.008],[0,.007]],W0,34);
    {const T0=new THREE.TorusGeometry(h*.27,.0042,7,16,Math.PI*1.15);p.geo(T0,W0,new THREE.Matrix4().makeRotationZ(-Math.PI*.58).setPosition(R*.93,h*.52,0));}});}
  G.sau=wkGeo(p=>wkLathe(p,[[0,.003],[.030,.003],[.034,.0015],[.036,.0015],[.072,.012],[.0735,.0135],[.072,.0142],[.040,.0062],[.034,.0052],[0,.0048]],W0,36));
  G.glass=new THREE.LatheGeometry([[0,.002],[BA_VES.g.r,.002],[BA_VES.g.R,BA_VES.g.h],[BA_VES.g.R-.002,BA_VES.g.h]].map(q=>new THREE.Vector2(...q)),30);
  G.col=new THREE.CylinderGeometry(1,1,1,28,1,true);G.disc=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2);
  G.lid=wkGeo(p=>{const R=BA_VES.p.R;p.tube([0,-.004,0],[0,.004,0],R+.003,R+.003,28,0x3a2a22);p.tube([0,.004,0],[0,.011,0],R-.002,R-.007,28,0x3a2a22,true);p.box(-.006,.0112,-R+.010,.006,.0122,-R+.018,0x120c0a);});
  return G;};
let _baGl=null;const baGlass=()=>_baGl||(_baGl=new THREE.MeshPhongMaterial({color:0xdfeaf0,transparent:true,opacity:.20,side:THREE.DoubleSide,depthWrite:false,shininess:90,specular:0xffffff,emissive:0x30383c}));
function baView(ves){const G=baGeos(),q=_baFree.pop(),c=q?q.c:document.createElement('canvas');if(!q)c.width=c.height=BA_PX;const V={c,t:q?q.t:new THREE.CanvasTexture(c),ves,g:new THREE.Group(),sig:''};V.t.anisotropy=4;V.cup=new THREE.Mesh(G[ves],wkShine());V.sm=warmMat({map:V.t,gl:0});V.sm.fragmentShader=wkBright(V.sm.fragmentShader);V.surf=new THREE.Mesh(G.disc,V.sm);{const g=V.surf.geometry;if(!g.attributes.color)g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));}V.bits=new THREE.Mesh(new THREE.BufferGeometry(),wkMat());V.g.add(V.cup,V.surf,V.bits);
  if(ves==='g'){V.colM=new THREE.MeshBasicMaterial({color:0x6e1522});V.col=new THREE.Mesh(G.col,V.colM);V.gl=new THREE.Mesh(G.glass,baGlass());V.gl.renderOrder=3;V.g.add(V.col,V.gl);}
  if(ves==='s'||ves==='c'){V.sau=new THREE.Mesh(G.sau,wkShine());V.g.add(V.sau);}if(ves==='p'){V.lid=new THREE.Mesh(G.lid,wkMat());V.lid.visible=false;V.g.add(V.lid);}
  V.sh=new THREE.Mesh(PZ_SHG,PZ_SHM);V.sh.position.y=.0010;V.sh.scale.setScalar(BA_VES[ves].R*4.6);V.sh.renderOrder=1;V.g.add(V.sh);for(const m of[V.cup,V.surf,V.bits])m.frustumCulled=false;return V;}
function baDropView(V){if(V.g.parent)V.g.parent.remove(V.g);V.bits.geometry.dispose();V.sm.dispose();if(V.colM)V.colM.dispose();_baFree.push({c:V.c,t:V.t});}
const _baA=new THREE.Color(),_baB=new THREE.Color();
/* the colour of what's in it */
function baColour(o,t){const m=o.es+o.wa+o.ch*3+o.pu+.01,mk=o.mi/(o.mi+m);if(o.pu>1)return _baA.set(o.oat===7?0x4a1418:0x7a1626);if(o.ch>1)return _baA.set(0x35190d).lerp(_baB.set(0xa8714a),smooth(0,.95,mk)*(o.es>4?.70:.92));
  if(o.es>1)return o.wa>20&&o.mi<20?_baA.set(0x24120a):_baA.set(o.wa>20?0x3a1f10:0x9c5a26).lerp(_baB.set(0xc79262),smooth(.1,.95,mk)*.75);
  if(o.bag||o.wa>1){_baA.set(0xe8d3a0).lerp(_baB.set(0x8a3608),smooth(0,1.0,baTea(o,t)));_baA.lerp(_baB.set(0x3a1204),smooth(1.0,2.0,baTea(o,t))*.8);return o.mi>1?_baA.lerp(_baB.set(0xe6b684),smooth(0,.30,mk)*.72):_baA;}
  return _baA.set(0xf4ead8);}
function baPaint(o,V,t){const g=V.c.getContext('2d'),N=BA_PX,h=N/2,cs=c=>'#'+c.getHexString(),base=cs(baColour(o,t)),sd=o.id.charCodeAt(1)*7+o.id.charCodeAt(2),X=v=>h+v*h,Y=v=>h-v*h;g.globalAlpha=1;g.fillStyle=base;g.fillRect(0,0,N,N);
  const blot=(n,c,r0,r1,a0,a1)=>{g.fillStyle=c;for(let i=0;i<n;i++){const a=pzHash(i,sd+n)*6.283,q=lerp(a0,a1,Math.sqrt(pzHash(i,sd+3)))*h;g.beginPath();g.ellipse(h+Math.cos(a)*q,h+Math.sin(a)*q,r0+pzHash(i,5)*r1,(r0+pzHash(i,6)*r1)*.7,a,0,7);g.fill();}};
  if(o.es>1&&!(o.ch>1)){if(o.wa>20){blot(26,'rgba(150,86,36,.55)',4,12,.62,.98);blot(18,'rgba(196,130,66,.35)',3,8,.7,.98);}else{blot(30,'rgba(96,46,14,.22)',8,22,0,.95);blot(26,'rgba(226,158,86,.22)',5,18,0,.95);}}
  else if(o.ch>1)blot(18,'rgba(210,150,104,.12)',6,20,0,.95);else if(o.pu>1){blot(10,'rgba(210,60,70,.30)',3,9,.2,.9);}
  if(o.art.length){const al=smooth(.02,.09,o.fo);g.globalAlpha=al;g.save();g.beginPath();g.arc(h,h,h,0,7);g.clip();baArtDraw(g,baArt(V,o.art),X,Y,'#f8f0e0',base);g.restore();g.globalAlpha=1;if(o.fo>.33){g.fillStyle='rgba(180,140,100,.16)';for(let i=0;i<70;i++){const a=pzHash(i,sd)*6.283,q=Math.sqrt(pzHash(i,9))*h*.97;g.beginPath();g.arc(h+Math.cos(a)*q,h+Math.sin(a)*q,1+pzHash(i,4)*3.2,0,7);g.fill();}}}
  else if(o.mi>40&&!o.es&&!o.ch&&!o.wa)blot(20,'rgba(255,255,255,.5)',2,8,0,.95);
  if(o.x.c&&!(o.x.w>4)){for(let i=0;i<o.x.c*22;i++){const k=Math.floor(i/22),a=pzHash(k,sd)*6.283+i*2.4,q=Math.min(.94,pzHash(k,sd+2)*.42+Math.sqrt(pzHash(i,7))*.58)*h;g.fillStyle='rgba(70,34,14,'+(.35+.5*pzHash(i,2)).toFixed(2)+')';const w=1+pzHash(i,3)*2.2;g.fillRect(h+Math.cos(a)*q,h+Math.sin(a)*q,w,w);}}
  const s=g.createRadialGradient(h,h,h*.72,h,h,h);s.addColorStop(0,'rgba(30,14,4,0)');s.addColorStop(1,'rgba(30,14,4,.34)');g.fillStyle=s;g.fillRect(0,0,N,N);V.t.needsUpdate=true;}
/* what's floating, sticking out or lying beside it */
function baBits(o,V,y,R){const p=new GB(),sd=o.id.charCodeAt(1)*3+o.id.charCodeAt(2),x=o.x,W0=new THREE.Color(0xfbf6ea),ball=(X,Y,Z,r,c,sy)=>p.geo(new THREE.SphereGeometry(1,10,7),c,new THREE.Matrix4().makeScale(r,r*(sy||1),r).setPosition(X,Y,Z));
  const cream=Math.min(26,x.w||0),top=y+cream*.0016;if(cream){for(let i=0;i<cream;i++){const f=i/22,q=R*.62*(1-f*.86),a=i*.95,r=R*.40*(1-f*.52);ball(Math.cos(a)*q,y+.004+i*.0020,Math.sin(a)*q,r,(C,X,Y,Z)=>C.copy(W0).multiplyScalar(.86+.14*clamp((Y-y)/.03+.3*Math.sin(Math.atan2(Z,X)*9+i),0,1)),.72);}
    if(x.c)for(let i=0;i<x.c*5;i++){const a=pzHash(i,sd)*6.283,q=Math.sqrt(pzHash(i,8))*R*.9,Y=y+.008+cream*.0021*(1-q/R*.75)+.004;p.cbox(Math.cos(a)*q,Y,Math.sin(a)*q,.0017,.0009,.0017,0x3a1c0c);}}
  for(let i=0;i<Math.min(9,x.m||0);i++){const a=i*2.4+sd,q=R*.55*Math.sqrt((i+.4)/5);p.tube([Math.cos(a)*q,top-.004,Math.sin(a)*q],[Math.cos(a)*q+.002,top+.008+(i>4?.008:0),Math.sin(a)*q],.0078,.0074,10,i%3===1?0xf2c6cc:0xfaf5ee,true);}
  if(x.o)for(let i=0;i<Math.min(3,x.o);i++){const M=new THREE.Matrix4().makeRotationZ(.25).setPosition(-R*.92,V.h+.006,-.004+i*.006);p.geo(new THREE.CylinderGeometry(.024,.024,.0045,22).rotateX(Math.PI/2),(C,X,Y,Z)=>{const d=Math.hypot(X+R*.92,Y-V.h-.006);C.set(d>.021?0xe87a1c:0xf6a83a);if(d<.0205&&Math.abs(Math.sin(Math.atan2(Y-V.h-.006,X+R*.92)*4))<.12)C.set(0xffe2a8);void Z;},M);}
  if(x.k)for(let i=0;i<Math.min(3,x.k);i++){const a=.5+i*.5;p.tube([Math.cos(a)*R*.5,.012,Math.sin(a)*R*.5],[-Math.cos(a)*R*.96,V.h+.042,-Math.sin(a)*R*.8],.0046,.0046,9,0x7a4020,true);p.tube([Math.cos(a)*R*.5+.004,.012,Math.sin(a)*R*.5+.004],[-Math.cos(a)*R*.96+.004,V.h+.042,-Math.sin(a)*R*.8+.003],.0036,.0036,8,0x8f5230,true);}
  if(o.bag===1){p.tube([R*.55,y+.001,-R*.4],[R*.98,V.h+.002,-R*.35],.0007,.0007,4,0xf4f0e4);p.tube([R*.98,V.h+.002,-R*.35],[R*1.12,V.h*.55,-R*.38],.0007,.0007,4,0xf4f0e4);p.box(R*1.10,V.h*.30,-R*.38-.008,R*1.12,V.h*.55,-R*.38+.008,0xc4392c,true);p.box(R*.05,y-.006,-R*.62,R*.62,y+.0015,-R*.12,0x7a4418,true);}
  for(let i=0;i<Math.min(3,x.b||0);i++){const s=o.ves==='c'||o.ves==='s',X=s?.056:V.R0+.030,Z=s?.016-i*.010:.004-i*.012,Y0=s?.013+i*.004:.0;p.at(X,Y0,Z,.5+i*.3);p.cbox(0,.006,0,.036,.010,.022,0xdca860,true);p.cbox(0,.0115,0,.030,.0012,.016,0xe8bc7a);for(const q of[-.010,0,.010])p.cbox(q,.0123,0,.002,.0008,.002,0x9a6a30);p.m=null;}
  V.bits.geometry.dispose();V.bits.geometry=p.build();V.bits.geometry.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.k*2),2));V.bits.visible=p.k>0;}
/* redraw only what's changed. live: millilitres on their way in just now */
function baDraw(o,V,t,live){const B=BA_VES[o.ves],q=live?{...o,es:o.es+live}:o,fill=Math.min(1.03,baFill(q)),y=.008+(B.h-.013)*Math.pow(fill,o.ves==='c'||o.ves==='s'?.72:.94),R=lerp(B.r,B.R,(o.ves==='c'||o.ves==='s')?Math.pow(y/B.h,.55):y/B.h)*(o.ves==='c'||o.ves==='s'?.93:.955),any=fill>.012;V.h=B.h;V.R0=B.R;V.y=y;V.R=R;
  V.surf.visible=any;if(any){V.surf.position.y=y;V.surf.scale.set(R,1,R);}if(V.col){V.col.visible=any;if(any){V.col.scale.set((B.r+R)/2*.985,y-.004,(B.r+R)/2*.985);V.col.position.y=.004+(y-.004)/2;V.colM.color.copy(baColour(q,t)).multiplyScalar(lerp(.95,.8,FX.night.value));}}
  const x=o.x,tea=o.bag===1?Math.round(baTea(o,t)*24):0,sg=[Math.round(q.es/3),o.wa>>3,o.mi>>3,o.ch|0,o.pu>>3,o.art.length?o.art.length+o.art[o.art.length-1][2]:0,x.c||0,x.w>4?1:0,tea,o.bag,o.oat].join();if(any&&sg!==V.sig){V.sig=sg;baPaint(q,V,t);}
  const bg=[x.w||0,x.m||0,x.o||0,x.k||0,x.b||0,x.w?x.c||0:0,o.bag,Math.round(fill*30)].join();if(bg!==V.bsig){V.bsig=bg;baBits(o,V,y,R);}
  if(V.lid){V.lid.visible='htl'.includes(o.pl)&&!(x.w>3);V.lid.position.y=B.h+.001;}}

/* ---------- the fittings ----------
   Built the way you see them at a bench: x to your right, y up from the worktop, z towards you */
const BA_LOOK=[{top:0x59635f,front:0x3f6054,oak:0x7a4c2c,dk:0x24352f,mc:0x2f7a78,mt:0xc9ced2,br:0xd0d5d8,plate:['LA GABBIANA','#f4ecd4','#1f5452']},{top:0xa8763f,front:0x6e4424,oak:0x8a5a30,dk:0x3a2214,mc:0x8a2436,mt:0xc88a5a,br:0xb8763e,plate:['MURMEL 2','#f0d8a8','#5a1420']}];
/* where things live on bench L: [what, u, w, how near you have to point]. */
const BA_LAY=[{mat:[0,.22,.10],jug:[.36,.17,.080],sink:[.49,.05,.060],m0:[.31,.60,.055],m1:[.42,.60,.055],coc:[-.19,.37,.060],van:[-.33,.37,.060],sug:[-.47,.37,.065],mar:[-.62,.37,.070],ket:[-.23,.58,.085],cho:[-.38,.60,.060],cre:[-.51,.60,.060],tea:[-.65,.60,.070],bis:[-.66,.13,.080]},
 {mat:[0,.22,.10],jug:[.36,.17,.080],sink:[.49,.05,.060],m0:[.31,.60,.055],m1:[.42,.60,.055],coc:[-.18,.37,.060],ora:[-.31,.37,.062],cin:[-.44,.37,.060],sug:[-.73,.33,.060],ket:[-.21,.58,.085],cho:[-.355,.60,.060],cre:[-.465,.60,.055],pan:[-.63,.60,.100],knob:[-.60,.44,.055],bis:[-.66,.13,.080]}];
const BA_PASS={a:[.18,.60],b:[.06,.60],c:[-.06,.60]},BA_WAND=[.60,.28],BA_STK=[['c',.17],['M',.05],['p',-.07]];
const baRoom=(k,u,w)=>[BA_X[k]-u,BA_Z+w];
function baFit(K,g){const v=K.nv,L=BA_LOOK[v],b=new Room(),T=BA_T,p=new GB(),q=mulberry(5+v),sh=K.sh;K.shine=p;
  /* the counter: the cake case's end as it was, the working end with a lower top behind a ledge */
  b.st(4);b.box(1.10,0,-4.45,4,1.04,-3.55,0x3f6054);b.st(7);b.box(1.10,1.04,-4.55,4.12,1.12,-3.42,0x7a4c2c,true);b.st(4);b.box(-4,0,-3.86,1.10,1.04,-3.55,0x3f6054);b.st(7);b.box(-4.12,1.04,-3.90,1.10,1.12,-3.42,0x7a4c2c,true);b.st(0);b.box(-4,.02,-3.55,4,.14,-3.53,0x24352f);
  b.st(4);b.box(-4,0,-4.56,1.10,T-.04,-3.86,L.front);b.st(7);b.box(-4.05,T-.04,BA_Z,1.12,T,-3.86,L.top,true);b.st(9);for(let k=0;k<7;k++){const x=-3.65+k*.72;b.box(x-.30,.12,-4.575,x+.30,.80,-4.56,_gc.set(L.front).multiplyScalar(1.12).clone());b.tube([x-.10,.70,-4.595],[x+.10,.70,-4.595],.009,.009,6,L.br);}
  b.st(8);b.quad([1.10,T,-3.865],[-4.05,T,-3.865],[-4.05,1.04,-3.865],[1.10,1.04,-3.865],v?0xd8cbb0:0xe2e4da);
  /* the machine */
  const E=()=>{b.at(BA_X.E,T,BA_Z,Math.PI);p.at(BA_X.E,T,BA_Z,Math.PI);},x0=-.62,x1=.09,xc=(x0+x1)/2;E();
  p.box(x0,.012,-.66,x1,.055,-.045,0x5a5f63,true);p.box(x0+.02,.055,-.37,x1-.02,.059,-.060,0x24272a);for(let k=0;k<22;k++)p.box(x0+.035+k*.030,.059,-.36,x0+.045+k*.030,.063,-.070,0xb8bec2);for(const s of[x0+.05,x1-.05])for(const z of[-.60,-.15])p.tube([s,0,z],[s,.014,z],.018,.018,10,0x24272a);
  p.box(x0+.03,.055,-.66,x1-.03,.27,-.37,L.mt,true);
  /* its top half, with rounded ends */
  {const prof=[[-.66,.262],[-.24,.262],[-.205,.285],[-.195,.330],[-.210,.395],[-.245,.425],[-.66,.425]];for(let i=0;i<prof.length;i++){const a=prof[i],c=prof[(i+1)%prof.length];p.quad([x0,a[1],a[0]],[x1,a[1],a[0]],[x1,c[1],c[0]],[x0,c[1],c[0]],i===0?0x3a3e42:i<5?L.mc:0x8a9094);}for(const s of[x0,x1])for(let i=1;i<prof.length-1;i++){const A=[s,prof[0][1],prof[0][0]],B=[s,prof[i][1],prof[i][0]],D=[s,prof[i+1][1],prof[i+1][0]];s===x1?p.tri(A,D,B,L.mt):p.tri(A,B,D,L.mt);}}
  p.box(x0-.004,.418,-.655,x1+.004,.430,-.235,L.br,true);for(const s of[x0+.01,x1-.01])p.tube([s,.46,-.62],[s,.46,-.27],.006,.006,7,L.br);p.tube([x0+.01,.46,-.27],[x1-.01,.46,-.27],.006,.006,7,L.br);for(const s of[x0+.01,xc,x1-.01])p.tube([s,.43,-.27],[s,.46,-.27],.005,.005,6,L.br);
  for(const u of[-.42,-.12]){p.tube([u,.275,-.17],[u,.236,-.17],.040,.047,24,L.br);p.tube([u,.236,-.17],[u,.226,-.17],.047,.047,24,0x8a9094);p.tube([u,.2751,-.17],[u,.2752,-.17],.040,.036,24,L.mt,true);p.tube([u,.258,-.25],[u,.256,-.17],.030,.030,16,L.br);
    p.tube([u,.345,-.198],[u,.347,-.182],.021,.021,18,L.br,true);p.tube([u,.347,-.182],[u,.348,-.176],.014,.013,16,v?0xf0d8a8:0xf4f1ea,true);}
  /* the pressure gauge and the maker's name */
  {const t=picMesh(g,canTex(128,128,(c,w,h)=>{c.fillStyle='#f6f2e4';c.beginPath();c.arc(64,64,60,0,7);c.fill();c.strokeStyle='#3a3228';c.lineWidth=6;c.stroke();for(let i=0;i<9;i++){const a=2.4+i*.55;c.lineWidth=3;c.beginPath();c.moveTo(64+Math.cos(a)*46,64+Math.sin(a)*46);c.lineTo(64+Math.cos(a)*54,64+Math.sin(a)*54);c.stroke();}c.strokeStyle='#c42a1e';c.lineWidth=5;c.beginPath();c.moveTo(64,64);c.lineTo(64+Math.cos(5.0)*42,64+Math.sin(5.0)*42);c.stroke();}),.050,.050,0,0,0,0);t.position.set(BA_X.E+.27,T+.345,BA_Z+.1935);t.rotation.y=Math.PI;t.material.transparent=true;p.tube([-.27,.345,-.205],[-.27,.345,-.1945],.029,.029,24,L.br,true);
   const n=picMesh(g,canTex(512,96,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle=L.plate[1];c.font='italic 900 62px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillText(L.plate[0],w/2,h/2+3);}),.26,.049,BA_X.E-xc,T+.312,BA_Z+.6635,0);n.material.transparent=true;}
  /* cups stacked on top, keeping warm */
  const G=baGeos(),Mi=(x,y,z,s)=>new THREE.Matrix4().makeScale(s||1,s||1,s||1).setPosition(...(m=>[x*m.co+z*m.si+m.x,y+m.y,-x*m.si+z*m.co+m.z])(p.m)),stamp=(k,x,y,z)=>{const m=p.m;p.m=null;const gg=G[k].clone(),C=gg.attributes.color;p.m=m;const M=Mi(x,y,z);p.m=null;p.geo(gg,(c,X,Y,Z,i)=>{const I=G[k].index;c.setRGB(C.getX(I?I.getX(i):i),C.getY(I?I.getX(i):i),C.getZ(I?I.getX(i):i));},M);p.m=m;};
  const kinds=['s','c',v?'g':'m','p'];kinds.forEach((k,i)=>{const u=x0+.085+i*.178;for(let a=0;a<2;a++)for(let c=0;c<(k==='s'?3:2);c++){const B=BA_VES[k];if(k==='g'&&c>1)continue;for(let y=0;y<(k==='g'||k==='m'?1:k==='p'?3:2);y++)stamp(k,u-.034+a*(k==='s'?.062:.076),.432+y*(k==='p'?.018:B.h*.62),-.36-c*(k==='s'?.068:.098));}});
  /* the grinder, the tamping mat, the knock box */
  p.box(.47,0,-.56,.65,.045,-.24,0x3a3e42,true);p.box(.495,.045,-.55,.625,.36,-.42,L.mc,true);p.box(.485,.255,-.47,.635,.40,-.335,L.mc,true);p.tube([.56,.255,-.37],[.56,.215,-.345],.024,.018,14,0x24272a);for(const s of[-1,1])p.box(.56+s*.034-.006,.150,-.42,.56+s*.034+.006,.163,-.30,0x8a9094,true);p.tube([.56,.40,-.45],[.56,.43,-.45],.050,.055,20,0x24272a);
  p.tube([.56,.43,-.45],[.56,.47,-.45],.040,.075,22,0x5a3418);p.tube([.56,.47,-.45],[.56,.56,-.45],.075,.085,22,0x4a2a14,true);for(let i=0;i<46;i++){const a=q()*6.28,d=Math.sqrt(q())*.075;p.geo(new THREE.SphereGeometry(1,6,5),i%3?0x3a1e0e:0x52301a,new THREE.Matrix4().makeScale(.008,.0055,.0055).setPosition(.56+Math.cos(a)*d,.560,-.45+Math.sin(a)*d));}
  p.box(.17,0,-.27,.35,.010,-.055,0x1c1d20,true);p.tube([.325,.010,-.10],[.325,.012,-.10],.028,.028,18,0x2c2d31,true);
  p.box(.18,0,-.60,.34,.110,-.40,0x3a3e42);p.box(.195,.111,-.585,.325,.112,-.415,0x120d0a);p.tube([.18,.120,-.50],[.34,.120,-.50],.013,.013,10,0x17181b);
  /* grounds that missed */
  for(let i=0;i<70;i++){const a=q()*6.28,d=Math.pow(q(),.7)*.16;p.cbox(.50+Math.cos(a)*d*1.2,.0012,-.20+Math.sin(a)*d*.8,.0035,.0012,.003,0x3a1e0e);}
  /* bench L */
  const Y=BA_LAY[v];b.at(BA_X.L,T,BA_Z,Math.PI);p.at(BA_X.L,T,BA_Z,Math.PI);const at=k=>[Y[k][0],-Y[k][1]];
  p.tube([0,.0,-.22],[0,.004,-.22],.105,.105,36,0x24272a,true);p.tube([.36,0,-.17],[.36,.004,-.17],.062,.062,28,0x2c2f33,true);
  {const[x,z]=at('sink');p.tube([x,.001,z],[x,.004,z],.050,.050,26,0x9aa0a4,true);for(let i=-2;i<3;i++)p.box(x-.036,.004,z+i*.015-.003,x+.036,.0045,z+i*.015+.003,0x1a1c1e);}
  /* the steam arm comes round from the machine's end */
  p.tube([.72,.31,-.40],[.655,.31,-.36],.010,.010,10,L.br);p.tube([.655,.31,-.36],[.625,.29,-.32],.0075,.007,10,L.br);p.tube([.625,.29,-.32],[.60,.100,-.28],.007,.006,10,0xd8dde0);p.tube([.60,.100,-.28],[.599,.088,-.279],.0085,.006,10,0x8a9094,true);p.tube([.614,.20,-.303],[.608,.155,-.293],.0095,.0095,10,0x1c1d20);
  const bottle=(x,z,c0,c1_,lab)=>{p.tube([x,0,z],[x,.150,z],.036,.036,20,c0);p.tube([x,.150,z],[x,.195,z],.036,.016,20,c0);p.tube([x,.195,z],[x,.222,z],.018,.018,14,c1_,true);picMesh(g,canTex(128,128,(c,w,h)=>{c.fillStyle='#'+new THREE.Color(c1_).getHexString();c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='900 40px Rubik, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(lab,w/2,h/2+3);}),.050,.050,...(m=>[-x+m.x,.080+m.y,-(z+.0385)+m.z])(p.m),Math.PI);};
  bottle(...at('m0'),0xf6f3ea,0x2f6fb0,'MILK');bottle(...at('m1'),0xefe4cc,0x5a8a3a,'OAT');
  /* everything else, each to its own place */
  const jar=(k,r,h,c,lid,f)=>{const[x,z]=at(k);p.tube([x,0,z],[x,h,z],r,r,20,c);if(lid)p.tube([x,h,z],[x,h+.012,z],r+.003,r+.002,20,lid,true);else p.tube([x,h-.012,z],[x,h-.011,z],r-.002,r-.002,20,0x1c1410,true);f&&f(x,z,h);};
  p.box(-.77,0,-.44,-.12,.008,-.29,L.oak,true);
  jar('sug',.046,.045,0xf4f1ea,0,(x,z,h)=>{for(let i=0;i<14;i++){const a=i*2.4,d=.010+.026*((i*7%10)/10);p.at(BA_X.L,T,BA_Z,Math.PI);p.cbox(x+Math.cos(a)*d,h-.006+(i>8?.010:0),z+Math.sin(a)*d,.013,.012,.013,i%3?0xfdfbf4:0xc98a4a);}});
  if(!v){jar('mar',.050,.075,0xdfe6e4,0,(x,z,h)=>{for(let i=0;i<20;i++){const a=i*2.4,d=.036*Math.sqrt((i%10+.5)/10);p.tube([x+Math.cos(a)*d,h-.020+(i>9?.013:0),z+Math.sin(a)*d],[x+Math.cos(a)*d+.003,h-.006+(i>9?.013:0),z+Math.sin(a)*d],.0088,.0085,9,i%3?0xfaf5ee:0xf2c6cc,true);}});
    jar('tea',.052,.110,0xb03a2a,0xd8b45a,(x,z,h)=>{p.tube([x,h+.012,z],[x,h+.024,z],.008,.010,10,0xd8b45a,true);p.box(x-.026,.035,z+.0515,x+.026,.075,z+.0535,0xf4ecd4);});}
  else{jar('ora',.050,.020,0xf4f1ea,0,(x,z,h)=>{for(let i=0;i<7;i++)p.geo(new THREE.CylinderGeometry(.024,.024,.005,20),(C,X,Y0,Z,j)=>C.set(j%5?0xf6a83a:0xe87a1c),new THREE.Matrix4().setPosition(x+Math.cos(i*2)*.012,h+i*.0045,z+Math.sin(i*2)*.012));});
    jar('cin',.032,.070,0x7a4c2c,0,(x,z,h)=>{for(let i=0;i<8;i++){const a=i*.785;p.tube([x+Math.cos(a)*.008,.02,z+Math.sin(a)*.008],[x+Math.cos(a)*.026,h+.055,z+Math.sin(a)*.026],.0052,.0052,8,i%2?0x7a4020:0x8f5230,true);}});
    /* the punch pan on its burner */
    {const[x,z]=at('pan');p.box(x-.105,0,z-.095,x+.105,.030,z+.135,0x2a2826,true);p.tube([x,.030,z],[x,.036,z],.085,.085,24,0x17181b,true);for(let i=0;i<6;i++){const a=i*1.047;p.box(x+Math.cos(a)*.062-.006,.036,z+Math.sin(a)*.062-.006,x+Math.cos(a)*.062+.006,.048,z+Math.sin(a)*.062+.006,0x17181b);}
     p.tube([x,.048,z],[x,.128,z],.082,.092,28,0xb8683a);p.tube([x,.128,z],[x,.131,z],.095,.093,28,0xd08a5a);p.tube([x,.05,z],[x,.128,z],.080,.090,28,0x8a4a28);for(const s of[-1,1])p.tube([x+s*.09,.105,z-.02],[x+s*.115,.112,z+.01],.007,.007,7,0xd8a25a,true);
     K.pun=new THREE.Mesh(new THREE.CircleGeometry(.088,30).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x7a1626}));K.pun.position.set(BA_X.L-x,T+.112,BA_Z-z);g.add(K.pun);K.flame=new THREE.Mesh(wkGeo(p=>{for(let i=0;i<14;i++){const a=i/14*6.283;p.tube([Math.cos(a)*.054,0,Math.sin(a)*.054],[Math.cos(a)*.060,.020,Math.sin(a)*.060],.006,.001,5,i%2?0x4a8aff:0x9ac8ff);}}),new THREE.MeshBasicMaterial({vertexColors:true}));K.flame.position.set(BA_X.L-x,T+.034,BA_Z-z);g.add(K.flame);
     K.knob=new THREE.Mesh(wkGeo(p=>{p.tube([0,0,0],[0,0,.016],.016,.015,16,0xd8b45a,true);p.box(-.002,-.013,.016,.002,.004,.021,0x2a1a10);}),wkShine());K.knob.position.set(BA_X.L-Y.knob[0],T+.022,BA_Z+.60-.135);K.knob.rotation.y=Math.PI;g.add(K.knob);}}
  /* biscuits in a tin */
  {const[x,z]=at('bis');p.tube([x,0,z],[x,.045,z],.062,.062,28,v?0x8a2436:0x2f5f9a);p.tube([x,.012,z],[x,.013,z],.060,.060,24,0xe8dcc0,true);for(let i=0;i<9;i++){const a=i*2.4,d=.036*Math.sqrt((i%5+.3)/5);p.at(BA_X.L-(x+Math.cos(a)*d),T+.022+(i>4?.011:0),BA_Z-(z+Math.sin(a)*d),i*1.3);p.cbox(0,0,0,.036,.010,.022,v?0x9a5a2c:0xdca860,true);for(const s of[-.010,0,.010])p.cbox(s,.0055,0,.002,.0008,.002,v?0xf4ecdc:0x9a6a30);}p.at(BA_X.L,T,BA_Z,Math.PI);}
  /* cups along the ledge, saucers under the pass */
  for(const[k,u]of BA_STK)for(let y=0;y<(k==='p'?4:2);y++){const K_=k==='M'?v?'g':'m':k;if(K_==='g'&&y)continue;stamp(K_,u,BA_LEDGE+y*(k==='p'?.018:BA_VES[K_].h*.62),-.805);}
  for(const c in BA_PASS){const[u,w]=BA_PASS[c];p.tube([u,0,-w],[u,.0025,-w],.052,.052,26,0x2c2f33,true);}
  p.m=b.m=null;
  /* the till, by the cake case, and a rail for the tickets */
  b.at(.62,1.12,-3.68,Math.PI).st(0);b.box(-.18,0,-.12,.18,.05,.13,0x2a2c30);b.box(-.17,.05,.0,.17,.29,.04,0x1c1e22);b.st(6);b.box(-.150,.075,.04,.150,.265,.043,v?0xf0c890:0x9fd0ea);b.m=null;b.st(9);b.tube([.35,1.12,-3.62],[.35,1.13,-3.62],.045,.045,16,0x2a2c30,true);b.ball(.35,1.135,-3.62,.036,0xd8b45a,.030);
  b.st(9);b.tube([-3.3,1.93,-3.95],[.3,1.93,-3.95],.010,.010,6,L.br);for(const x of[-3.2,-1.5,.2])b.tube([x,1.93,-3.95],[x,IH,-3.95],.007,.007,5,L.br);
  /* boards: the regulars, the best, the clock */
  K.regT=canTex(660,330,()=>{});K.best=canTex(420,300,()=>{});K.clock=canTex(420,260,()=>{});wkBoard(b,g,K.regT,1.44,.72,-1.15,1.30,-6.56,0);wkBoard(b,g,K.best,.98,.70,4.5,3.12,-6.60,0);wkBoard(b,g,K.clock,.92,.57,-4.5,3.05,-6.60,0);
  g.add(new THREE.Mesh(b.build(),ROOM_MATS.cafe));{const G2=p.build();G2.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.k*2),2));g.add(new THREE.Mesh(G2,wkShine()));}}
/* what the regulars have. You find out by getting it right */
function baRegBoard(K){const t=K.regT;if(!t)return;const g=t.image.getContext('2d'),w=t.image.width,h=t.image.height,N=_baKnow[K.id]||{};g.fillStyle='#caa06a';g.fillRect(0,0,w,h);const q=mulberry(3);for(let i=0;i<500;i++){g.fillStyle=q()<.5?'rgba(90,56,24,.20)':'rgba(255,230,180,.20)';g.fillRect(q()*w,q()*h,2+q()*3,2+q()*2);}
  K.reg.forEach((R,i)=>{const x=14+(i%3)*216,y=12+Math.floor(i/3)*158,k=N[R.n],D=BA_DR[R.d];g.save();g.translate(x+100,y+72);g.rotate((pzHash(i,3)-.5)*.07);g.translate(-100,-72);g.fillStyle='rgba(40,20,6,.35)';g.fillRect(4,5,200,146);g.fillStyle=k?'#fbf6e4':'#e6dcc2';g.fillRect(0,0,200,146);g.fillStyle='#c42a1e';g.beginPath();g.arc(100,9,6,0,7);g.fill();g.textAlign='center';g.textBaseline='middle';g.fillStyle='#22242a';let f=25;do g.font='800 '+f+'px Rubik, sans-serif';while(g.measureText(R.n).width>184&&--f>12);g.fillText(R.n,100,34);
    if(!k){g.fillStyle='#a08a60';g.font='italic 900 58px Georgia, serif';g.fillText('?',100,92);}else{g.fillStyle='#8a2f24';f=27;do g.font='italic 700 '+f+'px Georgia, serif';while(g.measureText(D.n).width>184&&--f>12);g.fillText(D.n,100,64);g.fillStyle='#4a4438';g.font='600 17px Rubik, sans-serif';const L=baMods({d:R.d,oat:R.oat,cool:R.cool,art:R.art||'',st:R.st||0,k:R.v==='p'?'t':'c',x:{s:R.s||0,b:R.b||0,m:R.m?3:0,v:R.vv||0}},1);L.slice(0,4).forEach((l,j)=>g.fillText(l,100,88+j*18));}g.restore();});t.needsUpdate=true;}
/* the particulars, in words. all: with what the drink always has */
function baMods(T,all){const D=BA_DR[T.d],o=[],x=T.x,own=D.x||'';if(T.k==='t')o.push('To take away');if(D.te)o.push(T.st?'Strong':'Not too strong');if(T.oat)o.push('Oat milk');if(T.hot)o.push('Extra hot');if(T.cool)o.push('Not too hot');if(x.s)o.push((['','One sugar','Two sugars','Three sugars','FOUR sugars'][x.s])||x.s+' sugars');if(x.v)o.push('Vanilla');if(x.b)o.push('A biscuit');if(T.art)o.push(T.art==='heart'?'A heart on it':'A leaf on it');if(x.m&&(all&&!own.includes('m')))o.push('Marshmallows');return o;}

/* ---- tickets ---- */
function baTicketDraw(K,g,w,h,T,o){const D=BA_DR[T.d],kn=baKnows(K,T);g.fillStyle='#fbf6e4';g.fillRect(0,0,w,h);g.fillStyle=T.k==='t'?'#2f6fb0':T.k==='m'?'#2f7a55':'#a8623a';g.fillRect(0,0,w,46);g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='left';g.font='800 25px Rubik, sans-serif';g.fillText(T.k==='t'?'TO GO':T.k==='m'?'TABLE '+(T.tb+1):'COUNTER',14,25);
  g.fillStyle='#22242a';let f=33;const n=kn?'The Usual':D.n;do g.font='italic 700 '+f+'px Georgia, serif';while(g.measureText(n).width>w-28&&--f>14);g.fillText(n,14,76);g.font='600 19px Rubik, sans-serif';g.fillStyle='#7a7468';g.fillText(T.who,14,104);
  let y=136;const line=(t,c,q)=>{g.fillStyle=c;g.beginPath();g.arc(22,y,5,0,7);g.fill();g.fillStyle='#22242a';g.font='600 '+(q||21)+'px Rubik, sans-serif';g.fillText(t,38,y+1);y+=27;},wrap=(t,c,q)=>{g.fillStyle=c;g.font='italic 700 '+q+'px Georgia, serif';let l='';for(const s of t.split(' ')){if(g.measureText(l+s).width>w-30){g.fillText(l,14,y);y+=q+3;l='';}l+=s+' ';}g.fillText(l,14,y);y+=q+6;};
  if(kn){wrap('You know the one. It\'s on the board behind you if you don\'t','#8a7a50',22);}
  else{if(D.es)line('One shot','#4a2412');if(D.ch)line('Chocolate','#6b3a20');if(D.pu)line('Hot punch','#7a1626');if(D.te)line('One tea bag','#8a3608');if(D.w)line('Hot water','#6aa0c0');if(D.mi)line(D.fo[0]>.3?'Milk, thick froth':D.es&&!D.ch?'Milk, thin froth':'Hot milk','#e4d8b8');if(D.te)line('Splash of milk','#e4d8b8');
    for(const c of D.x||'')line({c:'Chocolate on top',w:'Whipped cream',m:'Three marshmallows',o:'Orange slice',k:'Cinnamon stick'}[c],'#c4703a');
    if(T.odd)wrap(T.odd,'#c02a1c',21);for(const l of baMods(T).filter(l=>!(T.odd&&(l!=='Strong'&&l!=='Not too strong'||0))&&l!=='To take away'))line(l,'#c02a1c');}
  if(o){g.fillStyle='#e4dcc4';g.fillRect(0,h-34,w,34);g.fillStyle=o.left>.5?'#5aa04a':o.left>.22?'#e0a030':'#d03a24';g.fillRect(0,h-34,w*clamp(o.left,0,1),7);if(o.by){g.fillStyle='#4a4438';g.font='700 19px Rubik, sans-serif';g.fillText(o.by,12,h-12);}}}

/* ---------- at work ---------- */
for(const K of BAK){K.sh=SHELLS.find(s=>s.type==='cafe'&&s.name===K.shell);Object.assign(K,{inner:K.sh&&K.sh.inner,objs:new Map(),views:new Map(),q:[],guests:[],tkt:new Map(),taken:new Set(),n:0,sl:0,t:0,said:-99,spot:null,spec:null,arr:new Map()});
  if(!K.sh)continue;const sh=K.sh;K.way={name:sh.name+(sh.name.includes(K.place)?'':', '+K.place),type:'cafe',x:sh.x+sh.ox*(sh.hd||9.4),z:sh.z+sh.oz*(sh.hd||9.4),y:sh.y};
  sh.room.then(()=>{wkCarve(sh,[[-4.2,4.2,-.1,1.121,-4.6,-3.4],[-3.3,-.4,1.1,1.95,-4.55,-3.4]]);wkCarve(sh,[[.2,1.0,1.1,1.5,-4.5,-3.5]]);wkHide(sh,-.8,-5.15,.4);wkHide(sh,-2.1,-2.6,.5);for(const s of[-1,1]){wkHide(sh,s*3.3,.6,1.0);wkNoSeat(sh,s*(3.3+.72),.6,.45);}
  baFit(K,K.inner);});}
CARRY.cu={w:.075,y:1.17};
const baObj=(K,id)=>K.objs.get(id),baAt=(K,pl)=>{for(const o of K.objs.values())if(o.ves&&o.pl===pl)return o;return null;};
const baMineCup=K=>{const S=wkOn(K);if(S)for(const o of K.objs.values())if(o.ves&&o.pl==='h'&&o.hold===S.slot)return o;return null;};
const baHandle=(K,g)=>{for(const id of['h1','h2']){const h=K.objs.get(id);if(h&&h.pl===g)return h;}return null;};
const baHeld=K=>{const S=wkOn(K);if(S)for(const id of['h1','h2']){const h=K.objs.get(id);if(h&&h.pl==='h'&&h.hold===S.slot)return h;}return null;};
const baTk=(K,i)=>{const S=wkShift(K);return S&&i<S.born.length?shiftTicket(S,i):null;};
/* tickets somebody has taken down that nobody's making yet, oldest first. ves: rather one that wants this sort of cup */
function baNext(K,ves,need){const used=new Set([...K.objs.values()].filter(o=>o.ves&&o.pl!=='x').map(o=>o.tk)),L=openTickets().filter(T=>K.taken.has(T.i)&&!used.has(T.i)&&(!need||BA_DR[T.d].es));return ves&&L.find(T=>T.v===ves)||L[0]||null;}
const baFree=(K,s)=>[...s].filter(c=>!baAt(K,c));
function baNewCup(K,ves,pl){const T=baNext(K,ves),o=baCup('~'+Math.floor(Math.random()*1296).toString(36).padStart(2,'0'),ves,T&&T.v===ves?T.i:T?T.i:90);if(K.objs.has(o.id))return baNewCup(K,ves,pl);o.pl=pl;o.since=wkOn(K).t;K.objs.set(o.id,o);wkTouch(K,o);wkSnd('cup-saucer',.5);return o;}
function baMix(o,ml,T,t){const v=baFillMl(o),h=v>2?baHeat(o,t):T;o.T=(h*v+T*ml)/(v+ml);o.since=t;}
/* somebody at the counter is asked what they'd like */
function baTake(K,i,mine){const S=wkOn(K);if(!S||K.taken.has(i))return;K.taken.add(i);const od=K.objs.get('od');if(od)wkTouch(K,od,{s:[...K.taken].filter(q=>q>S.born.length-24).map(c1).join('')});const T=shiftTicket(S,i),kn=baKnows(K,T);sfx('ticket-print',.35);
  if(mine){K.own.add(i);const R=T.reg!==undefined&&K.reg[T.reg];toast(T.who,R?R.ask:T.odd?'"'+BA_DR[T.d].n+(T.k==='t'?' to go':'')+'. '+T.odd+'"':'"'+pick(['{d}, please','I\'d love a {d}','{d}. Please. Quickly','One {d}, if it\'s no trouble']).replace('{d}',BA_DR[T.d].n)+(T.k==='t'?', to go':'')+'"');}void kn;}

/* sounds: clips when there are any, something near enough until then */
Object.assign(WK_SND,{'coffee-grind':v=>{wkTone('grind',.16*v,900,.8,118);},'coffee-tamp':()=>{wkTick(150,.12,.30,'sine',70);wkTick(900,.03,.05,'square');},'coffee-lock':()=>{wkTick(420,.05,.14,'square',260);wkTick(120,.14,.26,'sine',80);},'coffee-knock':()=>{wkTick(110,.16,.5,'sine',55);wkTick(260,.06,.2,'triangle',140);},
  'coffee-drip':v=>{wkTone('drip',.030*v,1500,.8);},'cup-saucer':v=>{wkTick(2300+Math.random()*500,.16,.07*v*2,'sine');wkTick(3600+Math.random()*600,.10,.04*v*2,'sine');},'cream-whip':v=>{wkTone('cream',.09*v,5200,.6);}});

/* ---- tools, held the way they're used: the working end is at 0,0,0 ---- */
const BA_TOOLS={};
function baToolGeo(K,t){const v=K.nv,L=BA_LOOK[v];return wkGeo(p=>{
  if(t==='han'){p.tube([0,-.004,0],[0,.022,0],.036,.039,26,0xc4cacd);p.tube([0,.022,0],[0,.026,0],.041,.041,26,0xd8dde0);p.tube([0,-.004,0],[0,-.014,0],.030,.012,18,0xb0b6ba,true);for(const s of[-1,1])p.tube([0,-.012,0],[s*.012,-.027,.004],.0055,.0045,8,0xc4cacd);p.tube([0,.012,.036],[0,.006,.075],.009,.010,10,0xc4cacd);p.tube([0,.006,.072],[0,-.006,.170],.0135,.0165,14,v?0x7a4c2c:0x1c1d20);p.tube([0,-.006,.170],[0,-.007,.176],.0165,.010,14,L.br,true);p.tube([0,.0225,0],[0,.0228,0],.036,.036,26,0x3a3d40,true);}
  else if(t==='tam'){p.tube([0,0,0],[0,.014,0],.0345,.0345,26,0xd0d5d8);p.tube([0,.014,0],[0,.015,0],.0345,.012,26,0xb8bec2,true);p.tube([0,.015,0],[0,.055,0],.011,.015,14,L.oak);p.geo(new THREE.SphereGeometry(.019,14,10),L.oak,new THREE.Matrix4().setPosition(0,.064,0));}
  else if(t==='jug'){const R=.047;wkLathe(p,[[0,.004],[R*.98,.004],[R,0],[R*1.02,.010],[R*1.0,.050],[R*.80,.090],[R*.82,.112],[R*.79,.112],[R*.77,.090],[R*.96,.050],[R*.97,.010],[0,.006]],0xc8ced2,34);p.quad([-R*.70,.113,.018],[-R*.70,.113,-.018],[-R*1.22,.119,-.004],[-R*1.22,.119,.004],0xd8dde0);p.quad([-R*.72,.092,.016],[-R*.70,.113,.018],[-R*1.22,.119,.004],[-R*1.18,.112,.001],0xb8bec2);p.quad([-R*.70,.113,-.018],[-R*.72,.092,-.016],[-R*1.18,.112,-.001],[-R*1.22,.119,-.004],0xb8bec2);
    const h=[[.040,.100],[.072,.098],[.084,.080],[.082,.050],[.066,.026],[.048,.024]];for(let i=1;i<h.length;i++)p.tube([h[i-1][0],h[i-1][1],0],[h[i][0],h[i][1],0],.0055,.0055,8,0xc8ced2);for(const y of[.040,.066])p.geo(new THREE.TorusGeometry(R*(y<.05?.965:.93),.0008,5,30),0x6a7074,new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(0,y,0));}
  else if(t==='m0'||t==='m1'){const c=t==='m0'?0xf6f3ea:0xefe4cc,e=t==='m0'?0x2f6fb0:0x5a8a3a;p.tube([0,0,0],[.018,.012,0],.016,.018,14,c);p.tube([.018,.012,0],[.055,.036,0],.018,.036,18,c);p.tube([.055,.036,0],[.180,.118,0],.036,.036,20,c);p.tube([.180,.118,0],[.181,.1187,0],.036,.036,20,e,true);p.tube([.085,.056,0],[.140,.092,0],.0366,.0366,20,e);}
  else if(t==='ket'){p.tube([0,0,0],[.012,.030,0],.0045,.006,9,L.br);p.tube([.012,.030,0],[.050,.034,0],.006,.007,9,L.br);p.tube([.050,.034,0],[.078,-.030,0],.007,.010,9,L.br);p.tube([.125,-.055,0],[.125,.040,0],.062,.048,26,v?0xb8683a:0x2f7a78);p.tube([.125,.040,0],[.125,.048,0],.048,.030,26,L.br);p.tube([.125,.048,0],[.125,.062,0],.008,.010,10,0x1c1d20,true);p.tube([.172,.030,0],[.225,.030,0],.008,.009,9,0x1c1d20);p.tube([.225,.030,0],[.222,-.040,0],.009,.009,9,0x1c1d20);p.tube([.222,-.040,0],[.182,-.044,0],.009,.008,9,0x1c1d20);}
  else if(t==='coc'){p.tube([0,.014,0],[0,.085,0],.028,.028,20,0xc4cacd);p.tube([0,0,0],[0,.014,0],.024,.029,20,0xd8dde0);p.tube([0,.0002,0],[0,0,0],.024,.024,20,0x8a9094,true);p.tube([0,.030,0],[0,.066,0],.0286,.0286,20,0x5a3018);p.tube([0,.085,0],[0,.086,0],.028,.028,20,0xb0b6ba,true);}
  else if(t==='van'){p.tube([0,0,0],[.030,.006,0],.0035,.0045,8,L.br);p.tube([.030,.006,0],[.030,-.012,0],.012,.014,14,L.br);p.tube([.030,.006,0],[.030,.022,0],.004,.004,8,L.br);p.tube([.030,.022,0],[.030,.028,0],.013,.012,14,0x1c1d20,true);p.tube([.030,-.040,0],[.030,-.012,0],.032,.013,20,0xd8a24a);p.tube([.030,-.135,0],[.030,-.040,0],.032,.032,20,0xd8a24a);p.tube([.030,-.110,0],[.030,-.062,0],.0326,.0326,20,0xf6ecd0);}
  else if(t==='cre'){p.tube([0,0,0],[0,.024,0],.005,.012,12,0xe8b04a);p.tube([0,.024,0],[0,.052,0],.016,.022,16,0xd8dde0);p.tube([0,.052,0],[0,.165,0],.030,.030,22,v?0x8a2436:0x3a6a8a);p.tube([0,.165,0],[0,.178,0],.030,.012,22,0xd8dde0,true);p.box(-.006,.040,.018,.006,.060,.075,0xd8dde0,true);}
  else if(t==='cho'){p.tube([0,0,0],[0,.030,0],.004,.012,12,0x2a140a);p.tube([0,.030,0],[0,.045,0],.016,.030,18,0x2a140a);p.tube([0,.045,0],[0,.150,0],.030,.028,20,0x4a2412);p.tube([0,.150,0],[0,.151,0],.028,.028,20,0x35190c,true);p.tube([0,.070,0],[0,.120,0],.0304,.0300,20,0xf0dcb4);}
  else if(t==='lad'){p.tube([0,.006,0],[0,.036,0],.024,.036,20,0xb8683a);p.tube([0,.004,0],[0,.007,0],.012,.025,20,0xb8683a,true);p.tube([.034,.034,0],[.090,.190,.03],.0050,.0050,8,0xc87a48);}
  else if(t==='sug'){for(const s of[-1,1])p.tube([s*.007,.004,0],[s*.011,.085,.030],.0022,.0030,7,L.br);p.cbox(0,.007,0,.013,.013,.013,0xfdfbf4,true);}
  else if(t==='mar'){p.tube([0,0,0],[.002,.015,0],.0095,.0090,12,0xfaf5ee,true);}
  else if(t==='tea'){p.box(-.016,0,-.002,.016,.040,.002,0x8a5a2a,true);p.tube([0,.040,0],[0,.095,0],.0008,.0008,4,0xf4f0e4);p.box(-.008,.095,-.001,.008,.118,.001,0xc4392c,true);}
  else if(t==='ora'){p.geo(new THREE.CylinderGeometry(.024,.024,.0045,22).rotateX(Math.PI/2),(C,X,Y)=>{C.set(Math.hypot(X,Y-.024)>.021?0xe87a1c:0xf6a83a);},new THREE.Matrix4().setPosition(0,.024,0));}
  else if(t==='cin'){p.tube([0,0,0],[.006,.105,0],.0046,.0046,9,0x7a4020,true);p.tube([.007,0,.004],[.013,.104,.004],.0036,.0036,8,0x8f5230,true);}
  else if(t==='bis'){p.cbox(0,.006,0,.036,.010,.022,v?0x9a5a2c:0xdca860,true);for(const q of[-.010,0,.010])p.cbox(q,.0115,0,.002,.0008,.002,v?0xf4ecdc:0x9a6a30);}
  else if(t==='str'){p.tube([0,0,0],[0,1,0],.0026,.0034,7,0xffffff);}
  else if(t==='dot'){p.tube([0,0,0],[0,.0004,0],1,1,24,0xffffff,true);}});}
/* one mesh a tool, made the first time. They hang in the room's own space, facing the way you do */
function baTool(K,id,geo){const k=id+(geo?'':'');const o=K.tools||(K.tools={});let m=o[k];if(!m){const g=baToolGeo(K,geo||id);m=o[k]=new THREE.Mesh(g,/han|tam|jug|ket|coc|lad|cre/.test(geo||id)?wkShine():wkMat());m.frustumCulled=false;m.visible=false;m.rotation.order='YXZ';K.inner.add(m);}return m;}
function baPut(K,m,k,u,h,w,rz,ry,rx){const[x,z]=baRoom(k,u,w);m.visible=true;m.position.set(x,BA_T+h,z);m.rotation.set(rx||0,Math.PI+(ry||0),rz||0);return m;}
const BA_RIGHT=['m0','m1','ket','coc','van','cre','cho','lad','sug','mar','tea','ora','cin','bis'];

/* things over on the left are for your left hand */
function baOther(W,H,on){W.lh=on;W.lk=clamp((W.lk||0)+(on?.12:-.12),0,1);if(!W.lk)return;const k=smooth(0,1,W.lk),r=H.r,l=H.l,rest=[.16,.035,.06];H.l=[0,1,2].map(i=>lerp(l[i],r[i],k));H.r=[0,1,2].map(i=>lerp(r[i],rest[i],k));H.lt=lerp(H.lt,H.rt,k);H.rt=lerp(H.rt,.6,k);}
/* ---- bench E: the machine ---- */
const BA_GU={1:-.42,2:-.12},BA_REST={h1:[.215,.05],h2:[.305,.05]};
/* what you're pointing at. Over the machine, further away means further up its face: handles, cups, buttons, then the cups on top */
function baZoneE(u,w){if(u<.12){const g=Math.abs(u+.42)<Math.abs(u+.12)?'1':'2';return w<.09?{k:'han',g}:w<.27?{k:'cup',g}:w<.50?{k:'but',g}:{k:'stk',i:clamp(Math.floor((u+.625)/.178),0,3)};}
  if(u<.40)return{k:w<.34?'mat':'knock'};return{k:'gri'};}
const BA_KINDS=K=>['s','c',K.nv?'g':'m','p'];
function baBenchE(K){const S=wkOn(K);const W=shiftWork({id:'E',reach:.80,sh:K.sh,x:BA_X.E,z:BA_Z,yaw:Math.PI,y:BA_T,u:[-.62,.70],w:[.02,.72],eye:[-.02,.74,-.36],look:[-.03,.11,.32],fov:55,zm:0,cu:.05,cw:.18,hh:[.05,.05,.18],cup:null,
   leave(){const h=baHeld(K);if(h)wkTouch(K,h,{pl:'r',hold:0});baTool(K,'tam').visible=false;K.tcup&&(K.tcup.visible=false);},
   down(){const z=baZoneE(W.cu,W.cw),h=baHeld(K);W.z0=z;
     if(h){if(z.k==='knock'){if(h.d>0){wkTouch(K,h,{d:0,p:0,tl:0,used:0});wkSnd('coffee-knock',.8);}return;}
       if(z.k==='mat'){if(h.used){toast('Knock the old one out first');return;}if(h.d<4){toast('Nothing in it yet');return;}W.tamp=W.cu;h.p=0;h.tl=0;return;}if(z.k==='gri'){if(h.used)toast('Knock the old one out first');return;}
       if(z.g){if(baHandle(K,z.g)){toast('There\'s one in there already');return;}wkTouch(K,h,{pl:z.g,hold:0,lk:0});W.lock=h;sfx('step-wood',.3);return;}return;}
     if(W.cup){if(z.k==='stk'){const k=BA_KINDS(K)[z.i];W.cup=W.cup===k?null:k;wkSnd('cup-saucer',.4);return;}if(z.g){if(baAt(K,z.g)){toast('There\'s a cup there already');return;}baNewCup(K,W.cup,z.g);W.cup=null;return;}W.cup=null;return;}
     if(z.k==='stk'){W.cup=BA_KINDS(K)[z.i];wkSnd('cup-saucer',.4);return;}
     if(z.k==='mat'||z.k==='knock'){const r=['h1','h2'].map(i=>baObj(K,i)).find(q=>q&&q.pl==='r');if(r){wkTouch(K,r,{pl:'h',hold:S.slot});sfx('step-wood',.25);}return;}
     if(!z.g)return;const H=baHandle(K,z.g),c=baAt(K,z.g);
     if(z.k==='han'){if(!H)return;if(H.run){toast('It\'s running','Press the button to stop it first');return;}if(H.lk<.72){W.lock=H;return;}wkTouch(K,H,{pl:'h',hold:S.slot,lk:0});wkSnd('coffee-lock',.5);return;}
     if(z.k==='cup'){if(!c)return;if(H&&H.run){toast('Not while it\'s pouring');return;}const f=baFree(K,'abc')[0];if(!f){toast('Nowhere to put it','Serve one of the others');return;}wkTouch(K,c,{pl:f});wkSnd('cup-saucer',.6);return;}
     if(z.k==='but')baButton(K,z.g);},
   up(){if(W.tamp!==undefined){const h=baHeld(K);W.tamp=undefined;if(h&&h.p>.2){wkTouch(K,h);wkSnd('coffee-tamp',.8);}else if(h)h.p=0;}
     if(W.lock){const h=W.lock;W.lock=null;if(h.lk<.72&&h.lk>.02)toast('That\'s not in all the way','It\'ll leak. Hold it and swing it further');wkTouch(K,h);}},
   drag(dt,du,dw){const h=baHeld(K),z=baZoneE(W.cu,W.cw);W.grd=0;
     /* down for a proper look while it's pouring */
     {const r=z.g&&baHandle(K,z.g),on=r&&r.run&&S.t-r.run>.5&&(z.k==='but'||z.k==='cup');if(on)W.zg=BA_GU[z.g];W.zm=clamp(W.zm+(on?dt*1.7:-dt*3),0,1);const s=smooth(0,1,W.zm),g=W.zg||0;for(let i=0;i<3;i++){W.eye[i]=lerp([-.02,.74,-.36][i],[g+.20,.40,-.26][i],s);W.look[i]=lerp([-.03,.11,.32][i],[g+.01,.150,.17][i],s);}W.fov=lerp(55,40,s);}if(!W.held)return;
     if(h&&z.k==='gri'&&!h.used){if(h.d<27){h.d+=dt*5.4;h.p=0;W.grd=1;wkSnd('coffee-grind',1);wkTouch(K,h);}return;}
     if(h&&W.tamp!==undefined){W.cw=clamp(W.cw,.06,.30);const p0=h.p;h.p=clamp(h.p+Math.max(0,-dw)*9*(1-.55*h.p)+dt*.05,0,1.4);h.tl=clamp(Math.abs(W.cu-W.tamp)*11,0,1);W.shk=h.p>.95?(h.p-.95)*.02:0;if(p0<.62&&h.p>=.62)wkTick(240,.05,.12,'square',180);if(p0<1.02&&h.p>=1.02)wkTick(150,.10,.14,'sawtooth',90);wkTouch(K,h);return;}
     if(W.lock){const q=W.lock,l0=q.lk;q.lk=clamp(q.lk+du*(q.lk>.62?2.6:5.2),0,1);if(l0<.72&&q.lk>=.72)wkTick(300,.05,.10,'square',220);if(l0<1&&q.lk>=1)wkSnd('coffee-lock',.9);if(q.lk!==l0)wkTouch(K,q);}},
   hands(H){const h=baHeld(K),z=baZoneE(W.cu,W.cw),u=W.cu,w=W.cw;let R=[u,.040,w-.01],L=[-.30,.04,.03],rt=.6,lt=.5;
     if(W.lock){const a=lerp(-1.0,0,W.lock.lk),g=BA_GU[W.lock.pl]||0;R=[g+Math.sin(a)*.165,.205,.17-Math.cos(a)*.165];rt=.10;L=[g-.14,.30,.15];lt=.1;}
     else if(z.k==='han')R=[u,.220,.005+w*.3];else if(z.k==='cup'){const c=baAt(K,z.g);R=[c||W.cup?BA_GU[z.g]+.055:u,.115,.100];rt=.35;}else if(z.k==='but'){R=[BA_GU[z.g],.350,.185];rt=.05;L=[-.62,.05,.06];}else if(z.k==='stk'){R=[u,.530,.33];rt=.15;}
     if(h&&!W.lock){if(z.k==='gri'){R=[.56,.160,.165];rt=.12;}else if(z.k==='mat'){R=[.255+(W.tamp!==undefined?0:(u-.255)*.4),.030,W.tamp!==undefined?.02:w-.13];rt=.12;}else if(z.k==='knock'){R=[.26,.150-(W.held?.02:0),.33];rt=.25;}else R=[u,(z.k==='han'||z.k==='cup'?.205:z.k==='but'?.25:.40),Math.min(w,.24)-.17];rt=.12;
       if(z.k==='mat'){const p=W.tamp!==undefined?h.p:0,s=(W.shk||0)*(Math.random()-.5);L=[.255+s+(W.tamp!==undefined?(u-W.tamp)*.35:.0),W.tamp!==undefined?.112-p*.012:.17,.15+s];lt=1.15;}}
     const q=W.hh,k=.32;for(let i=0;i<3;i++)q[i]+=(R[i]-q[i])*k;H.r=[q[0],q[1],q[2]];H.rt=W.rt=lerp(W.rt===undefined?rt:W.rt,rt,.3);H.l=L;H.lt=lt;if(W.lock){const a=lerp(-1,0,W.lock.lk),g=BA_GU[W.lock.pl]||0;H.r=[g+Math.sin(a)*.128,.212,.17-Math.cos(a)*.128];baGrip(H,-Math.sin(a),.1,Math.cos(a),.0155);}else if(h){H.r=z.k==='gri'?[.56,.166,.207]:z.k==='mat'&&W.tamp!==undefined?[.255,.030,.037]:[q[0],q[1]+.006,q[2]+.027];baGrip(H,0,.12,.99,.0155);}if(!h&&!W.lock&&!W.cup)baOther(W,H,u<(W.lh?-.18:-.30));
     /* the tamper, and an empty cup on its way */
     const tm=baTool(K,'tam');if(h&&z.k==='mat'){baPut(K,tm,'E',.255+(W.tamp!==undefined?(u-W.tamp)*.25:0),W.tamp!==undefined?.046-h.p*.010+Math.max(0,.012*(1-h.p*3)):.095,.165,W.tamp!==undefined?(u-W.tamp)*2.2:0);}else baPut(K,tm,'E',.325,.012,.10);
     if(K.tcup)K.tcup.visible=false;if(W.cup){const g=baGeos();if(!K.tcup){K.tcup=new THREE.Mesh(g.c,wkShine());K.tcup.frustumCulled=false;K.inner.add(K.tcup);}K.tcup.geometry=g[W.cup];baPut(K,K.tcup,'E',q[0]-.050,q[1]-.045,q[2]+.012);}}});}
function baButton(K,g){const S=wkOn(K),H=baHandle(K,g),c=baAt(K,g);if(!H){toast('There\'s no handle in that one');return;}
  if(H.run){const ml=baFlow(H,S.t-H.run),[q,w]=baShot(H,ml);wkTouch(K,H,{run:0,used:1});if(c){baMix(c,ml,91,S.t);c.es=Math.min(120,c.es+ml);c.sq=Math.round(q);c.sw=w;wkTouch(K,c);}wkTick(700,.05,.12,'square',500);return;}
  if(H.used){toast('That one\'s spent','Take it out and knock it into the box');return;}if(H.d<4){toast('It\'s empty','Take it to the grinder first');return;}if(H.p<.15){toast('It wants pressing first');return;}if(!c){toast('Cup first','Or that\'s going in the tray');return;}if(c.es>4){toast('That one\'s had its shot');return;}
  wkTouch(K,H,{run:Math.max(.1,Math.round(S.t*10)/10)});wkTick(500,.05,.12,'square',720);sfx('espresso',.55);}
/* what to do next, in a few words, from what's in your hand and what's in front of you */
function baHintE(K,W){const S=wkOn(K),h=baHeld(K),z=baZoneE(W.cu,W.cw),tail='  ·  A: Along to the milk';
  if(W.tamp!==undefined)return h&&h.p>1.02?'That\'s plenty! Let go':h&&h.p>.62?(h.tl>.45?'Keep it level':'Firm and level. Let go'):'Pull the mouse towards you to press down';
  if(W.lock)return W.lock.lk>=1?'Snug. Let go':'Swing it to the right till it\'s snug';
  if(h){if(h.used)return'Click over the knock box to empty it';if(h.d<4)return z.k==='gri'?'Hold to grind':'Under the grinder with it, on the right';if(z.k==='gri')return h.d<16?'Keep going':h.d<20.5?'That\'s a good heap. Now the mat':'That\'s a lot. Knock some out, or be brave';if(h.p<.15)return z.k==='mat'?'Hold, and pull the mouse towards you':'On to the mat to be pressed';return z.g&&!baHandle(K,z.g)?'Click: Hook it in':'Now into the machine';}
  if(W.cup)return z.g&&!baAt(K,z.g)?'Click: Set it down here':'Under one of the spouts';
  for(const g of'12'){const H=baHandle(K,g);if(H&&H.run){const t=S.t-H.run;if(t>BA_PRE+1&&(z.g!==g||z.k!=='but'))return'Watch the colour. The button\'s above it';if(z.g===g){const ml=baFlow(H,t);return ml<1?'Here it comes...':'Click when it turns from hazel to blond';}}}
  if(z.g){const H=baHandle(K,z.g),c=baAt(K,z.g);if(z.k==='han'&&H)return(H.lk<.72?'Hold: Swing it in tighter':H.used||H.d<4?'Click: Take the handle out':'It\'s ready to go')+tail;if(z.k==='but'&&H)return(H.used?'Spent. Take the handle out':H.d<4?'Nothing in the handle yet':!c?'It wants a cup under it':'Click: Start the water')+tail;if(z.k==='cup'&&c)return(c.es>4?'Click: Slide it along to the milk':'A clean cup, waiting')+tail;}
  if(z.k==='stk')return'Click: Take a '+BA_VES[BA_KINDS(K)[z.i]].n+tail;
  const T=baNext(K,null,true);const r=['h1','h2'].map(i=>baObj(K,i));if(T&&r.some(q=>q&&!q.run&&(q.used||q.d<4)))return'Take a handle out of the machine'+tail;if(T&&!'12'.split('').some(g=>baAt(K,g)&&baAt(K,g).es<4))return'Cups are on top'+tail;
  return(openTickets().length?'W or S: Step back':'Nobody waiting. Breathe')+tail;}

/* ---- bench L: milk, water, everything else, and out it goes ---- */
function baZoneL(K,u,w){if(w>.71){let b=null;for(const[k,x]of BA_STK)if(Math.abs(u-x)<.06)b=k;return b?{k:'stk',v:b==='M'?K.nv?'g':'m':b}:{k:'led'};}
  if(Math.abs(u-BA_WAND[0])<.13&&w>.10&&w<.52)return{k:'wand'};let b={k:''},bd=1;const L=BA_LAY[K.nv];for(const k in L){const[x,z,r]=L[k],d=Math.hypot(u-x,w-z)/r;if(d<bd){bd=d;b={k};}}for(const c in BA_PASS){const[x,z]=BA_PASS[c],d=Math.hypot(u-x,w-z)/.062;if(d<bd){bd=d;b={k:'pass',c};}}return b;}
const BA_MATU=0,BA_MATW=.22;
function baBenchL(K){const S=wkOn(K);const eye0=[-.02,.72,-.28],look0=[-.02,.02,.36];const W=shiftWork({id:'L',sh:K.sh,x:BA_X.L,z:BA_Z,yaw:Math.PI,y:BA_T,u:[-.76,.76],w:[.0,.86],reach:.95,eye:eye0.slice(),look:look0.slice(),fov:55,cu:.12,cw:.25,hh:[.1,.05,.2],zm:0,tool:null,
   leave(){const j=baObj(K,'jg');if(j&&j.pl==='h'&&j.hold===S.slot)wkTouch(K,j,{pl:'r',hold:0});W.tool=null;for(const t of BA_RIGHT){const m=(K.tools||{})['R'+t];if(m)m.visible=false;}if(K.pourM)K.pourM.visible=false;},
   down(){const z=baZoneL(K,W.cu,W.cw),j=baObj(K,'jg'),mine=j&&j.pl==='h'&&j.hold===S.slot,c=baAt(K,'m'),L=BA_LAY[K.nv];W.last=null;W.ct=0;
     if(mine){if(z.k==='jug'){wkTouch(K,j,{pl:'r',hold:0});wkTick(1200,.10,.06,'sine');return;}if(z.k==='sink'){wkTouch(K,j,{mi:0,fo:0,T:8});sfx('bath-splash',.22);return;}if(z.k==='wand'||z.k==='mat')return;if(L[z.k]||z.k==='pass'||z.k==='stk'){wkTouch(K,j,{pl:'r',hold:0});}else return;}
     if(W.tool){const own=W.tool==='lad'?'pan':W.tool;if(z.k===own){if(W.tool==='lad'&&!W.scoop){W.scoop=1;sfx('bath-splash',.16);return;}W.tool=null;W.scoop=0;return;}
       if(z.k==='mat'||z.k==='jug'&&(W.tool==='m0'||W.tool==='m1')){if(z.k==='mat'&&c)baDab(K,W,c);return;}W.tool=null;W.scoop=0;if(z.k===''||z.k==='led')return;}
     if(z.k==='jug'){if(j&&j.pl==='r'){wkTouch(K,j,{pl:'h',hold:S.slot});wkTick(1300,.08,.05,'sine');}else toast('Your mate has the jug');return;}
     if(z.k==='pass'){const o=baAt(K,z.c);if(!o){if(c){wkTouch(K,c,{pl:z.c});wkSnd('cup-saucer',.5);}return;}if(c)wkTouch(K,c,{pl:z.c});wkTouch(K,o,{pl:'m'});wkSnd('cup-saucer',.6);return;}
     if(z.k==='stk'){if(c){const f=baFree(K,'abc')[0];if(baFillMl(c)<2)wkTouch(K,c,{pl:'x'});else if(f)wkTouch(K,c,{pl:f});else{toast('Nowhere to put it','Serve one of the others');return;}}baNewCup(K,z.v,'m');return;}
     if(z.k==='mat'){if(!c)return;if(c.bag===1){wkTouch(K,c,{ts:baTea(c,S.t),bag:2});sfx('bath-splash',.12);}return;}
     if(z.k==='sink'){if(c){if(W.bin!==c.id){W.bin=c.id;toast('Tip this one away?','Click again if you\'re sure');return;}W.bin=0;wkTouch(K,c,{pl:'x'});sfx('bath-splash',.25);}return;}
     if(z.k==='knob'){const p=baObj(K,'pn');if(p){wkTouch(K,p,{T:baPan(p,S.t),since:S.t,fl:(p.fl+1)%3});wkTick(900,.03,.12,'square');}return;}
     if(z.k==='pan'){W.tool='lad';W.scoop=0;return;}if(L[z.k]&&z.k!=='wand'){W.tool=z.k;wkTick(600,.04,.05,'triangle');}},
   up(){W.pour=0;},
   drag(dt,du,dw){const z=baZoneL(K,W.cu,W.cw),j=baObj(K,'jg'),mine=j&&j.pl==='h'&&j.hold===S.slot,c=baAt(K,'m'),u=W.cu-BA_MATU,w=W.cw-BA_MATW,over=c&&Math.hypot(u,w)<BA_VES[c.ves].R*1.25+(W.pour?.03:.012);
     /* closer in to pour */
     W.near=mine&&c&&(over||W.pour&&Math.hypot(u,w)<.12)||W.tool&&c&&over&&W.held?1:0;W.zm=clamp(W.zm+(W.near&&(W.held||mine)?dt*2.6:-dt*3.2),0,1);const s=smooth(0,1,W.zm);for(let i=0;i<3;i++){W.eye[i]=lerp(eye0[i],[-.015,.40,-.055][i],s);W.look[i]=lerp(look0[i],[0,.055,.215][i],s);}W.fov=lerp(55,37,s);W.speed=lerp(1,.40,s);
     /* and round to the steam arm */{const on=mine&&z.k==='wand'&&!W.near;W.zs=clamp((W.zs||0)+(on?dt*2.2:-dt*2.6),0,1);const q=smooth(0,1,W.zs);for(let i=0;i<3;i++){W.eye[i]=lerp(W.eye[i],[.34,.50,-.18][i],q);W.look[i]=lerp(W.look[i],[.515,.085,.24][i],q);}W.fov=lerp(W.fov,46,q);}
     W.stm=0;W.flow=0;if(!W.held){W.pour=0;return;}
     if(mine&&z.k==='wand'){if(j.mi<15){toast('There\'s no milk in it');W.held=false;return;}baSteam(K,W,j,dt);return;}
     if(mine&&c&&over){baPour(K,W,j,c,u,w,dt);return;}
     if(W.tool==='m0'||W.tool==='m1'){const oat=W.tool==='m1'?1:0,J=BA_LAY[K.nv].jug;if(j&&!mine&&Math.hypot(W.cu-J[0],W.cw-J[1])<.085){if(j.mi<300){const a=dt*92;j.T=(j.T*j.mi+5*a)/(j.mi+a);j.fo*=j.mi/(j.mi+a);j.mi+=a;j.oat=oat;W.flow=1;wkTone('milk',.035,700+j.mi*2,.9);wkTouch(K,j);}return;}
       if(over){const a=dt*30;if(baFill(c)<1.1){baMix(c,a,5,S.t);c.mi+=a;c.oat=c.oat===7?7:oat;W.flow=1;wkTone('milk',.025,1100,.9);wkTouch(K,c);}}return;}
     if(!over)return;
     if(W.tool==='ket'){if(baFill(c)<1.12){const a=dt*66;baMix(c,a,95,S.t);c.wa+=a;if(c.bag===1&&!c.t0)c.t0=S.t;W.flow=1;wkTone('milk',.045,600+baFill(c)*900,.9);wkTouch(K,c);if(Math.random()<dt*9)baWisp(K,W,u,w);}else if(!W.told){W.told=1;toast('That\'s the counter you\'re filling');}return;}
     if(W.tool==='cho'){if(c.ch<34){c.ch+=dt*11;W.flow=1;wkTouch(K,c);}return;}
     if(W.tool==='cre'){if((c.x.w||0)<26){W.ct+=dt;wkSnd('cream-whip',1);while(W.ct>.075){W.ct-=.075;c.x.w=(c.x.w||0)+1;}W.flow=1;wkTouch(K,c);}return;}
     if(W.tool==='coc'){W.ct+=Math.hypot(du,dw)*(1/(W.speed||1));if(W.ct>.055){W.ct=0;if((c.x.c||0)<18){c.x.c=(c.x.c||0)+1;wkTone('coc',.05,6200,.7);baWisp(K,W,u,w,0x6a3a1a);wkTouch(K,c);}}}},
   hands(H){baHandsL(K,W,H);}});}
/* one at a time: lumps, slices, sticks, bags, pumps and ladles */
function baDab(K,W,c){const S=wkOn(K),t=W.tool,put=(k,mx)=>{if((c.x[k]||0)>=mx)return;c.x[k]=(c.x[k]||0)+1;wkTouch(K,c);};
  if(t==='sug'){put('s',9);sfx('bath-splash',.07);wkTick(1500,.05,.05,'sine');}else if(t==='mar')put('m',9);else if(t==='van'){put('v',5);wkTick(340,.12,.10,'triangle',520);W.pmp=.2;}else if(t==='ora')put('o',3);else if(t==='cin')put('k',3);else if(t==='bis'){put('b',3);wkSnd('cup-saucer',.4);}
  else if(t==='tea'){if(c.bag){toast('One bag\'s enough');return;}wkTouch(K,c,{bag:1,t0:c.wa>20?S.t:0});}
  else if(t==='lad'){if(!W.scoop){toast('Dip it in the pan first');return;}if(baFill(c)>1){toast('It\'s full');return;}const p=baObj(K,'pn'),T=p?baPan(p,S.t):60;W.scoop=0;baMix(c,80,Math.min(T,97),S.t);c.pu+=80;if(T>93)c.oat=7;W.pmp=.35;sfx('bath-splash',.2);wkTouch(K,c);baWisp(K,W,0,0);}}
function baWisp(K,W,u,w,c){const[x,y,z]=W.at(BA_MATU+u,.12,BA_MATW+w);wkPuff(x,y,z,c?{c,op:.25,s0:.02,s1:.05,l:.5,vy:-.05}:{op:.07,s0:.04,s1:.13,vy:.16,l:1.4});}
/* ---- steam. The tip just under the top pulls air in and makes froth; deeper only heats it. You can hear which ---- */
function baSteam(K,W,j,dt){const d=W.cw,out=d<.175,air=!out&&d<.275,t=S_t();W.stm=out?3:air?1:2;const hot=smooth(25,72,j.T);
  if(out){wkTone('steam',.15,4200+Math.random()*1500,.5);j.mi=Math.max(0,j.mi-dt*9);if(Math.random()<dt*26){const[x,y,z]=W.at(BA_WAND[0]+(Math.random()-.5)*.05,.12,BA_WAND[1]);wkPuff(x,y,z,{op:.22,s0:.03,s1:.16,vx:(Math.random()-.5)*.5,vz:(Math.random()-.5)*.5,l:.5});}}
  else{if(SFX['milk-steam'])wkHold('milk-steam',.5+.3*hot,air?1.18-.1*hot:lerp(.92,.62,hot));const chirp=air?.5+.5*Math.sin(t*46):1;wkTone('steam',(SFX['milk-steam']?.3:1)*(air?.055+.075*chirp:.070)*(1+hot*.3),air?5200-900*hot:lerp(2600,900,hot),air?.8:1.6);if(j.T>70)wkTone('boil',.10*smooth(70,84,j.T),190,1.2,48);
    j.T=Math.min(98,j.T+dt*1320/(j.mi+34));if(air)j.fo=Math.min(.70,j.fo+dt*(j.T<46?.082:.030)*Math.sqrt(150/(j.mi+20)));if(Math.random()<dt*(2+9*hot)){const[x,y,z]=W.at(BA_WAND[0],.17,BA_WAND[1]-.02);wkPuff(x+(Math.random()-.5)*.05,y,z,{op:.05+.10*hot,s1:.20,vy:.22+.2*hot});}}
  if(j.T>84&&!W.scald){W.scald=1;toast('That\'s boiling!','Start again with fresh, or serve somebody with a cold');}if(j.T<60)W.scald=0;wkTouch(K,j);}
const S_t=()=>FX.time.value;
/* ---- and the pour. To start with it goes under; past half way it stays on top, and then you're drawing ---- */
function baPour(K,W,j,c,u,w,dt){const S=wkOn(K),B=BA_VES[c.ves],f=baFill(c),R=B.R*.93;if(j.mi<=1){toast('The jug\'s empty');W.held=false;W.pour=0;return;}
  if(!W.pour){W.pour=1;W.last=null;W.ct=0;}const a=Math.min(j.mi,B.cap*(f<.52?.21:.115)*dt);j.mi-=a;W.flow=f>.52?2:1;wkTone('milk',.030,900+f*900,.8);
  if(f<1.10){const v0=c.mi;baMix(c,a*(1+j.fo*.5),j.T,S.t);c.fo=(c.fo*v0+j.fo*a)/(v0+a);c.mi+=a;c.oat=c.oat===7?7:j.oat;}else if(!W.told){W.told=1;toast('It\'s in the saucer now');sfx('bath-splash',.2);}
  if(f>.52&&j.fo>.03){W.ct+=dt;if(W.ct>=.062&&c.art.length<44){const x=clamp(u/R,-.94,.94),y=clamp(w/R,-.94,.94),L=W.last,d=L?Math.hypot(x-L[0],y-L[1]):0,q=v=>Math.round(v*45)/45;W.ct=0;
      if(d>.30&&c.art.length)c.art.push([q(x),q(y),0]);else{const r=.108*(1+j.fo*.55)*(d>.10?.92:1),A=c.art[c.art.length-1],r2=A&&Math.sqrt(A[2]*A[2]+r*r);/* drops in the same place are one bigger drop */if(A&&A[2]&&d<.035&&r2<.49)A[2]=Math.round(r2*180)/180;else c.art.push([q(x),q(y),Math.round(r*180)/180]);}W.last=d<.035&&W.last?W.last:[x,y];}}
  wkTouch(K,j);wkTouch(K,c);}
/* where you hold each thing: [along, up, towards you, which way the thumb end points (along, up), how thick, 1 for finger and thumb], in the thing's own space */
const BA_GRIP={ket:[.2235,-.004,0,0,1,.0095],m0:[.128,.084,0,-.836,-.548,.0375],m1:[.128,.084,0,-.836,-.548,.0375],coc:[0,.046,0,0,1,.0295],van:[.030,-.080,0,0,1,.033],cre:[0,.108,0,0,1,.0315],cho:[0,.098,0,0,1,.0305],lad:[.082,.168,.0258,0,1,.005,1],sug:[0,.083,.029,0,1,.003,1],tea:[0,.110,0,0,1,.002,1],cin:[.007,.097,0,0,1,.005,1],ora:[0,.045,0,0,1,.003,1],bis:[0,.014,0,0,1,.005,1],mar:[.002,.014,0,0,1,.005,1]};
const baGrip=(H,a,b,g,r,k)=>{H.rg={p:H.r,ax:[a,b,g],r,hi:.9};if(k)H.rg.k='pinch';};
function baHandsL(K,W,H){let G=null;const S=wkOn(K);if(!S)return;const z=baZoneL(K,W.cu,W.cw),j=baObj(K,'jg'),mine=j&&j.pl==='h'&&j.hold===S.slot,c=baAt(K,'m'),u=W.cu,w=W.cw,B=c?BA_VES[c.ves]:null,near=c&&Math.hypot(u-BA_MATU,w-BA_MATW)<.13;let R=[u,.035,w-.01],L=[-.28,.03,.10],rt=.6,lt=.5;
  if(c&&(mine||W.tool)){L=[BA_MATU-B.R-.022,Math.min(.055,B.h*.6),BA_MATW-.012];lt=.35;}
  for(const t of BA_RIGHT){const m=(K.tools||{})['R'+t];if(m)m.visible=false;}W.pmp=Math.max(0,(W.pmp||0)-.016);
  if(mine){const P_=K.jgp||(K.jgp=[0,0,0,0]);let q;   /* where the jug is: spout u, height, w, and how far it's tipped */
    if(z.k==='wand'){const d=clamp((w-.175)/.30,-.25,1);q=[BA_WAND[0]-.038,.114+(d-.0)*.020-.020-Math.max(0,-d)*.10,BA_WAND[1]-.012,0,1];}
    else if(near&&c){const lift=W.held?(baFill(c)<.52?.052:.016):.050;q=[u,B.h+lift,w,W.held?lerp(.95,1.45,1-Math.min(1,j.mi/220)):.35,0];}
    else q=[u-.045,.135,w,0,0];
    const k=.30;for(let i=0;i<4;i++)P_[i]+=(q[i]-P_[i])*(i<3&&near&&W.held?.55:k);K.jgw=q[4];const ct=Math.cos(P_[3]),st=Math.sin(P_[3]);/* the hand's on the handle, 14 cm along from the spout */const hx=.139,hy=-.052;R=[P_[0]+hx*ct-hy*st,P_[1]+hx*st+hy*ct,P_[2]];G=[-st,ct,.0085];rt=.12;if(z.k==='wand'){L=[BA_WAND[0]-.060,.060,BA_WAND[1]-.045];lt=.15;}}
  else if(z.k==='led'||z.k==='stk')R=[u,BA_LEDGE+(z.k==='stk'?.10:.03),w-.02];else if(z.k==='knob')R=[u,.045,.42];else if(z.k==='pass'&&baAt(K,z.c))R=[u+.03,.07,w-.03];
  if(W.tool){const t=W.tool,m=baTool(K,'R'+t,t),over=near&&c,J=BA_LAY[K.nv].jug,milk=t==='m0'||t==='m1',ovJ=milk&&Math.hypot(u-J[0],w-J[1])<.09,top=over?B.h:ovJ?.115:0,dn=W.held?0:.03;let h=.10+dn,rz=0,hx=.02,hy=.05,U=u,V=w;
    if(over)h=top+.030+dn;if(ovJ)h=.145+dn;if(milk){rz=(over||ovJ)&&W.held?-.22:.45;hx=.115;hy=.075;}else if(t==='ket'){rz=over&&W.held?.30:0;hx=.205;hy=.0;h=over?top+.055:.13;}else if(t==='coc'){hx=.0;hy=.055;h=(over?top+.085:.10)+(W.held?Math.sin(S_t()*38)*.004:0);rz=over?.0:.0;}
    else if(t==='van'){hx=.030;hy=-.05;h=over?top+.035:.165;}else if(t==='cre'){hx=.0;hy=.10;h=over?top+.012+(c.x.w||0)*.0016:.10;}else if(t==='cho'){hx=0;hy=.09;h=over?top+.030:.10;}else if(t==='lad'){hx=.088;hy=.185;h=over?top+.03+(W.pmp>.02?.0:.02):z.k==='pan'?(W.held?.085:.135):.13;rz=W.pmp>.02&&over?1.0:0;}
    else if(t==='sug'){hx=.012;hy=.080;h=over?top+.03:.08;}else if(t==='tea'){hx=0;hy=.10;h=over?top+.0:.06;}else if(t==='cin'){hx=.006;hy=.09;h=over?top+.02:.06;}else if(t==='ora'){hx=0;hy=.045;h=over?top+.01:.06;}else if(t==='bis'){hx=.012;hy=.012;h=over?.05:.05;}else{hx=.004;hy=.014;h=over?top+.02:.06;}
    G=BA_GRIP[t];hx=G[0];hy=G[1];baPut(K,m,'L',U,h,V,rz,0,0);const ct=Math.cos(rz),st=Math.sin(rz);R=[U+hx*ct-hy*st,h+hx*st+hy*ct,V-G[2]];G=[G[3]*ct-G[4]*st,G[3]*st+G[4]*ct,G[5],G[6]];/* reaching over to the left, the other arm gets out of the way */if(c&&u<-.10&&!near){const q=smooth(-.10,-.24,u);L=[lerp(L[0],-.52,q),lerp(L[1],.03,q),lerp(L[2],-.01,q)];}rt=t==='lad'||t==='sug'||t==='tea'||t==='cin'?.7:.18;}
  const q=W.hh,k=mine||W.tool?.75:.35;for(let i=0;i<3;i++)q[i]+=(R[i]-q[i])*k;H.r=[q[0],q[1],q[2]];H.rt=W.rt=lerp(W.rt===undefined?rt:W.rt,rt,.3);H.l=L;H.lt=lt;if(G)baGrip(H,G[0],G[1],0,G[2],G[3]);if(!mine&&!W.tool)baOther(W,H,u<(W.lh?-.10:-.20));
  /* whatever's pouring */
  if(!K.pourM){K.pourM=new THREE.Mesh(baToolGeo(K,'str'),new THREE.MeshBasicMaterial({color:0xffffff}));K.pourM.frustumCulled=false;K.inner.add(K.pourM);}K.pourM.visible=false;
  if(W.flow&&W.held){let a=null,b=0,col=0xf8f2e4,r=1;if(mine&&near&&c){a=K.jgp;b=(baView_(K,c)||{y:.03}).y;r=W.flow===2?1.5:.9;}else if(W.tool&&K.tools['R'+W.tool]){const m=K.tools['R'+W.tool];a=[u,m.position.y-BA_T,w];b=near&&c?(baView_(K,c)||{y:.03}).y:.02;col=W.tool==='ket'?0xc8dce4:W.tool==='cho'?0x35190d:0xf8f2e4;if(W.tool==='cre')a=null;}
    if(a&&a[1]>b){baPut(K,K.pourM,'L',a[0],b,a[2]);K.pourM.scale.set(r,a[1]-b,r);K.pourM.material.color.setHex(col).multiplyScalar(lerp(.95,.82,FX.night.value));}}}
const baView_=(K,o)=>K.views.get(o.id);
/* what's the next thing this cup wants? */
function baHintL(K,W){const S=wkOn(K),z=baZoneL(K,W.cu,W.cw),j=baObj(K,'jg'),mine=j&&j.pl==='h'&&j.hold===S.slot,c=baAt(K,'m'),T=c&&c.tk<90?baTk(K,c.tk):null,D=T&&BA_DR[T.d],tail='  ·  D: Along to the machine';
  if(mine){if(z.k==='wand')return W.stm===3?'Too low! It\'s spraying. Push the mouse forward a bit':W.stm===1?'Hissing: that\'s froth going in'+(j.fo>.30?'. Thick enough for anybody':j.fo>.14?'. Enough for a latte':''):W.stm===2?j.T<52?'Rumbling: heating up. Watch the dial':j.T<72?'That\'s hot. Let go':'Too hot! Let go!':j.mi<15?'It\'s empty':j.T>54?'That\'s ready to pour':'Hold for steam. Near the top for froth, deeper to heat';
    if(c&&Math.hypot(W.cu-BA_MATU,W.cw-BA_MATW)<.11){const f=baFill(c);return!W.held?j.T<45&&!(D&&D.te)?'It wants steaming first':'Hold to pour':f<.52?'Pouring under':f<.96?'Now draw: wiggle for a leaf, stay still for a heart, then pull straight through':f<1.04?'Full. Let go':'Stop!';}
    return z.k==='sink'?'Click: Pour the milk away':z.k==='jug'?'Click: Put it down':j.mi<15?'It wants milk in it. Put it down first':j.T<52?'Under the steam arm, on the right':'Over the cup, and pour';}
  if(W.tool){const t=W.tool,J=BA_LAY[K.nv].jug,ovJ=Math.hypot(W.cu-J[0],W.cw-J[1])<.085,over=c&&Math.hypot(W.cu-BA_MATU,W.cw-BA_MATW)<.08;if(t==='m0'||t==='m1')return ovJ?'Hold to fill it. The lower line\'s a cup, the upper one\'s a mug':over?'Hold: A splash of milk':'Hold it over the jug';if(t==='lad'){const p=baObj(K,'pn'),q=p?baPan(p,S.t):60;return!W.scoop?z.k==='pan'?'Click: Fill the ladle':(q>88?'It\'s nearly boiling! ':'')+'Into the pan with it':over?'Click: In it goes':'Over to the glass';}
    if(!c)return'There\'s no cup on the mat';return!over?'Over to the cup':t==='ket'?baFill(c)>.92?'That\'s full':'Hold to pour':t==='cho'?c.ch>20?'That\'s plenty':'Hold to squeeze':t==='cre'?(c.x.w||0)>18?'A proper hat, that':'Hold to squirt':t==='coc'?(c.x.c||0)>8?'Nicely dusted':'Hold and shake it about':t==='van'?'Click: One pump':'Click: One goes in';}
  const nm={jug:'Click: Pick up the jug',m0:'Click: Milk',m1:'Click: Oat milk',coc:'Click: Chocolate shaker',van:'Click: Vanilla',sug:'Click: Sugar',mar:'Click: Marshmallows',ket:'Click: Hot water',cho:'Click: Chocolate',cre:'Click: Whipped cream',tea:'Click: Tea bags',bis:'Click: Biscuits',ora:'Click: Orange slices',cin:'Click: Cinnamon sticks',pan:'Click: Take the ladle',sink:c?'Click: Tip this one away':'The drain'}[z.k];
  if(z.k==='knob'){const p=baObj(K,'pn');return'Click: '+['Light it','Turn it up','Turn it off'][p?p.fl:0]+'. It\'s '+baPanWord(p?baPan(p,S.t):60);}if(z.k==='pan'){const p=baObj(K,'pn');return'The punch is '+baPanWord(p?baPan(p,S.t):60)+'  ·  '+nm;}
  if(z.k==='stk')return'Click: A '+BA_VES[z.v].n;if(z.k==='pass'&&baAt(K,z.c))return'Click: Bring it to the mat';if(z.k==='mat'&&c&&c.bag===1)return(c.wa<20?'It wants hot water':['Barely blushing','Coming on','A good colour','Strong','Very strong','You could tar a boat with it'][Math.min(5,Math.floor(baTea(c,S.t)/.32))]+'  ·  Click: Take the bag out');
  const out=c&&baFill(c)>.10?'  ·  E: '+(T?T.k==='m'?'Take it to table '+(T.tb+1):'Hand it to '+T.who:'Pick it up'):'';if(nm)return nm+out;if(c&&T)return'For '+T.who+out;if(c)return'Nobody\'s waiting for this one'+out;
  if('abc'.split('').some(q=>baAt(K,q)))return'Bring a cup to the mat'+tail;const N=baNext(K);return N?(BA_DR[N.d].es?N.who+' wants a shot first'+tail:'Take a '+BA_VES[N.v].n+' from the ledge'):'W or S: Step back'+tail;}
const baPanWord=t=>t<50?'barely warm':t<62?'warm':t<80?'just right':t<90?'getting on for boiling':'BOILING';

/* ---------- serving ---------- */
function baServe(K,o,T,where){const S=wkOn(K);if(!S)return;const heat=baHeat(o,S.t),j=baJudge(K,o,T,S.t-S.born[T.i],S.t),pay=baPay(j.q)*(BAE.on?1:1.25),tip=baTip(j.q,K.own.has(T.i),j.art);void heat;if(!shiftDone(T.i,j.q,pay,tip))return;wkTouch(K,o,{pl:where,tk:T.i,since:S.t,T:heat});toast(starTxt(j.q)+'  '+T.who,j.say);wkSnd('cup-saucer',.7);sfx('step-wood',.2);
  if(T.reg!==undefined&&j.q>=62&&baLearn(K,T)===1)note(K.sh.name,T.who+'\'s usual is on the board now');baHappy(K,T,j.q);
  if(j.q>=93&&Math.random()<.5)AMB.later.push([3.4,()=>toast(K.cook,K.nv?'"Hm. Nobody complained. That is applause."':'"Did you see that? They SMILED. In here!"')]);}
function baHappy(K,T,q){const g=K.guests.find(g=>g.T.i===T.i);if(g){g.q=q;g.hi=q>=72?2.4:0;}}
const BA_TB=[[-3.3,.6,-1],[3.3,.6,1]],baSlotX=k=>-.30-k*.85;
function baUseL(K){const c=baAt(K,'m'),W=SHF.work,S=wkOn(K);if(!c||baFill(c)<.10){leaveWork();return;}const j=baObj(K,'jg');let T=c.tk<90&&!S.res.has(c.tk)?baTk(K,c.tk):null;if(!T){const N=baNext(K);if(N){T=N;c.tk=N.i;}}
  if(!T){toast('Nobody wants it just now');return;}void j;void W;if(c.bag===1&&!c.warn){c.warn=1;toast('The bag\'s still in it','E again if that\'s how they like it');return;}
  if(T.k==='m'){leaveWork();wkTouch(K,c,{pl:'h',hold:S.slot,tk:T.i});return;}const g=K.guests.find(g=>g.T.i===T.i);if(!g||g.st!=='wait'){toast(T.who+' isn\'t at the counter yet');return;}baServe(K,c,T,'l');}
/* what E would do where you're standing */
function baSpot(K){const S=wkOn(K),sh=K.sh;if(!P.foot||SHF.work||CINE.sit||P.inside!==sh)return null;const[lx,lz]=toLocal(sh,FT.x,FT.z),a=FT.yaw-sh.g.rotation.y,fz=-Math.cos(a),fx=-Math.sin(a);
  const front=lz>-3.6&&lz<-1.4&&Math.abs(lx)<4.5&&fz<-.2;if(!S)return front?['E: Talk to '+K.cook,()=>baMenu(K)]:null;
  const c=baMineCup(K),behind=lz<-4.3&&Math.abs(lx)<4.4,busy=k=>myCrew().find(m=>m.s.hands&&m.s.hands.id===k);
  if(c){const T=c.tk<90&&!S.res.has(c.tk)&&baTk(K,c.tk);for(const Q of openTickets())if(Q.k==='m'&&K.taken.has(Q.i)){const b=BA_TB[Q.tb],g=K.guests.find(g=>g.T.i===Q.i);if(g&&g.st==='wait'&&Math.hypot(b[0]-lx,b[1]-lz)<1.7)return['E: Serve '+Q.who,()=>baServe(K,c,Q,'t')];}
    for(const m of myCrew())if(m.m&&m.st.foot&&Math.hypot(m.m.fx-FT.x,m.m.fz-FT.z)<1.4&&!m.s.hands&&!m.s.hand)return['E: Hand it to '+m.name,()=>wkTouch(K,c,{hold:m.s.slot})];
    if(behind){const f=!baAt(K,'m')?'m':baFree(K,'abc')[0];if(f)return['E: Put it down',()=>{wkTouch(K,c,{pl:f,hold:0});wkSnd('cup-saucer',.5);}];}return[T?'Table '+(T.tb+1)+': '+T.who+', '+(T.tb?'right of the door as you look at it from here':'by the window').replace('right of the door as you look at it from here','on the left').replace('by the window','on the right'):'Somebody might want it',()=>{}];}
  const ask=K.guests.find(g=>g.st==='wait'&&g.T.k!=='m'&&!K.taken.has(g.T.i)&&!S.res.has(g.T.i)&&Math.abs(g.x-lx)<1.0);
  if(behind&&fz>.1){if(ask)return['E: Take '+ask.T.who+'\'s order',()=>baTake(K,ask.T.i,true)];for(const[k,t]of[['E','E: Work the machine'],['L','E: Milk, water and the rest']])if(Math.abs(lx-BA_X[k])<.68){const m=busy(k);return m?[m.name+' is on this one',()=>{}]:[t,()=>k==='E'?baBenchE(K):baBenchL(K)];}}
  if(behind&&fz<-.3&&Math.abs(lx+1.15)<1.1)return['The regulars, and what they have',()=>{}];
  if(!behind)for(const g of K.guests)if(g.st==='wait'&&g.T.k==='m'&&!K.taken.has(g.T.i)&&Math.hypot(g.x-lx,g.z-lz)<1.6)return['E: Take '+g.T.who+'\'s order',()=>baTake(K,g.T.i,true)];
  if(lx>1.0&&lx<3.4&&Math.abs(lz+3.9)<2&&Math.abs(fz)>.3)return['E: A word with '+K.cook,()=>baMenu(K)];void fx;return front?['E: A word with '+K.cook,()=>baMenu(K)]:null;}
function baMenu(K){const S=wkOn(K),v=wkShift(K),b=shiftBoard(K.id),R=[];
  if(!S)R.push({label:'Order something',sub:'It\'s a café. That\'s allowed',act:()=>{closeBoard();cafeMenu(K.sh.name);}},{label:v?'Put an apron on and join in':'Do a shift behind the counter',sub:v?'One on the machine, one on milk. Or both flat out':'About six minutes. Follow the arrow. You keep what you make',price:K.job.pay,act:()=>{closeBoard();clockOn(K.id);}});
  else R.push({label:'How are we doing?',sub:S.res.size+' done, '+openTickets().length+' waiting, '+(S.t<K.job.len?fmtTime(K.job.len-S.t)+' to go':'last orders'),price:'£'+shiftSum(S).pay,act:closeBoard},{label:'Take my apron off early',sub:'You\'re paid for what you\'ve done',act:()=>{closeBoard();clockOff('off');}});
  R.push({label:BAE.on?'Do it the long way':'Do it the easy way',sub:BAE.on?'No arrow, nothing stops itself, and a quarter more pay':'An arrow for what\'s next, and everything stops itself when it\'s right',act:()=>{baSetEasy(!BAE.on);closeBoard();toast(K.cook,BAE.on?K.nv?'"Good. Pride burns the milk."':'"Very wise, love. I do it that way myself."':K.nv?'"So. A purist. We will see."':'"Ooh, get you. Mind the steam."');}});
  if(b.length)R.push({label:'Best shifts',sub:b.slice(0,4).map(r=>r[0]+' £'+r[1]).join(' · '),act:closeBoard});R.push({label:S?'Back to it':'Never mind',sub:'',act:closeBoard});openMenu(K.sh.name,R);}

/* ---------- customers ---------- */
function baRoute(K){return T=>{const D=[[0,7.8],[0,5.0]];if(T.k==='m'){const b=BA_TB[T.tb];return{path:[...D,[b[2]*1.7,2.3],[b[2]*4.7,1.75],[b[0]+b[2]*.68,b[1]]],yaw:b[2]*Math.PI/2,sit:true,slot:-1};}
  let k=0;while(K.guests.some(g=>g.slot===k&&g.st!=='out'))k++;k=Math.min(k,3);return{path:[...D,[-.1,0],[baSlotX(k),-3.0]],yaw:0,slot:k};};}

/* ---------- where everything is drawn ---------- */
let _baTh=null;function baThermo(K,j,x,y,z){if(!K.thm){const c=document.createElement('canvas');c.width=c.height=128;const t=new THREE.CanvasTexture(c);K.thm=new THREE.Mesh(new THREE.CircleGeometry(.024,26),new THREE.MeshBasicMaterial({map:t}));K.thm.c=c;K.inner.add(K.thm);}
  const m=K.thm,s=Math.round(j.T);m.visible=true;m.position.set(x,y,z);m.rotation.set(-.75,Math.PI,0,'YXZ');if(m.sig===s)return;m.sig=s;const g=m.c.getContext('2d'),A=t=>2.36+(t/100)*4.71;g.fillStyle='#fbf8ee';g.fillRect(0,0,128,128);g.lineWidth=13;for(const[a,b,c]of[[0,52,'#8ab8d8'],[52,58,'#e8d060'],[58,71,'#5aa04a'],[71,79,'#e89a30'],[79,100,'#d03a24']]){g.strokeStyle=c;g.beginPath();g.arc(64,64,50,A(a),A(b));g.stroke();}g.strokeStyle='#1c1d20';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.cos(A(j.T))*44,64+Math.sin(A(j.T))*44);g.stroke();g.fillStyle='#c42a1e';g.beginPath();g.arc(64,64,8,0,7);g.fill();m.material.map.needsUpdate=true;void _baTh;}
function baPlace(K,S,dt){const t=S.t,me=wkOn(K),v=K.nv;
  /* the handles, what's in them and what's coming out */
  if(!K.str){K.str=['1','2'].map(()=>{const m=new THREE.Mesh(baToolGeo(K,'str'),new THREE.MeshBasicMaterial({color:0}));m.frustumCulled=false;K.inner.add(m);return m;});K.lampM=['1','2'].map((g,i)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(.007,12),new THREE.MeshBasicMaterial({color:0x5a2a1a}));const[x,z]=baRoom('E',BA_GU[g]+.045,.191);m.position.set(x,BA_T+.345,z);m.rotation.y=Math.PI;K.inner.add(m);void i;return m;});}
  for(const m of K.str)m.visible=false;
  ['h1','h2'].forEach(id=>{const h=baObj(K,id),m=baTool(K,'M'+id,'han'),pk=baTool(K,'P'+id,'dot');if(!h){m.visible=pk.visible=false;return;}let u=0,y=0,w=0,ry=0,rz=0;
    if(BA_GU[h.pl]!==undefined){u=BA_GU[h.pl];y=.212;w=.17;ry=lerp(-1.0,0,h.lk);y-=(1-Math.min(1,h.lk*1.5))*.006;}
    else if(h.pl==='r'){u=BA_REST[id][0];y=.030;w=BA_REST[id][1]+.12;}
    else{const mine=me&&h.hold===me.slot,W=SHF.work;if(mine&&W&&W.id==='E'){const q=W.hh;u=q[0];y=q[1]+.006;w=q[2]+.155;const z=baZoneE(W.cu,W.cw);if(z.k==='gri'){u=.56;y=.166;w=.335;}else if(z.k==='mat'&&W.tamp!==undefined){u=.255;y=.030;w=.165;}else if(z.k==='knock')rz=0;}
      else{const q=shiftMates(K.job).find(q=>q.s.slot===h.hold),a=q&&q.s.hands;if(a&&a.id==='E'){const z=baZoneE(a.u,a.w);[u,y,w]=z.k==='gri'?[.56,.166,.335]:z.k==='mat'?[.255,.030,.165]:[a.u,.22,Math.min(.24,a.w)+.02];}else{m.visible=pk.visible=false;return;}}}
    baPut(K,m,'E',u,y,w,rz,ry);
    /* coffee in the basket: a heap till it's pressed, then flat, then a wet puck */
    const f=Math.min(1.3,h.d/18);pk.visible=f>.05&&BA_GU[h.pl]===undefined;if(pk.visible){const s=h.p>.15,k=s?.0345:.020+.014*Math.min(1,f);if(!pk.heap){pk.heap=wkGeo(p=>p.geo(new THREE.ConeGeometry(1,1,22,3),(C,X,Y,Z)=>{const n=.75+.5*pzHash(Math.round(X*20),Math.round(Z*20+Y*9));C.setRGB(.24*n,.125*n,.06*n);},new THREE.Matrix4().setPosition(0,.5,0)));pk.flat=wkGeo(p=>{p.tube([0,0,0],[0,1,0],1,1,24,0x3e2010,true);});pk.geometry.dispose();}pk.geometry=s?pk.flat:pk.heap;baPut(K,pk,'E',u,y+.012,w,s&&h.tl>.2?h.tl*.16:0);pk.scale.set(k,s?.0098-h.p*.002:.010+.030*f*f,k);}
    if(h.run&&BA_GU[h.pl]!==undefined){const i=+h.pl-1,ml=baFlow(h,t-h.run),s=K.str[i],c=baAt(K,h.pl),V=c&&K.views.get(c.id),b=V?V.g.position.y-BA_T+V.y:.07,on=t-h.run>BA_PRE;if(on){const C=baStream(ml);s.visible=true;baPut(K,s,'E',u,b,w-.004);const R=baRes(h),k=clamp(1/R,.4,1.7)*(ml<3?.5:1);s.scale.set(k*(.85+.15*Math.sin(S_t()*31)),y-.026-b,k);s.material.color.setRGB(...C);if(P.inside===K.sh)wkSnd('coffee-drip',1);if(h.lk<.72&&Math.random()<dt*9){const[x,z]=toWorld(K.sh,...baRoom('E',u+(Math.random()-.5)*.1,.17));wkPuff(x,K.sh.y+BA_T+.21,z,{c:0x5a2f14,op:.5,s0:.012,s1:.016,vy:-.35,l:.35});}if(Math.random()<dt*2){const[x,z]=toWorld(K.sh,...baRoom('E',u,.13));wkPuff(x,K.sh.y+BA_T+.12,z,{op:.06});}}}});
  for(const g of'12'){const H=baHandle(K,g);K.lampM[+g-1].material.color.setHex(H&&H.run?0xff8a30:H&&H.d>4&&!H.used&&H.lk>.7?0x7cf2a0:0x4a2a1a);}
  /* the jug */
  {const j=baObj(K,'jg'),m=baTool(K,'Mjug','jug'),q=baTool(K,'Pjug','dot');if(j){const mine=me&&j.pl==='h'&&j.hold===me.slot,W=SHF.work,J=BA_LAY[v].jug;let u=J[0],y=.004,w=J[1],rz=0;if(!q.fr){q.fr=1;q.material=warmMat({gl:0});}
      if(mine&&W&&W.id==='L'&&K.jgp){const P_=K.jgp,ct=Math.cos(P_[3]),st=Math.sin(P_[3]),hx=.057,hy=-.119;u=P_[0]+hx*ct-hy*st;y=P_[1]+hx*st+hy*ct;w=P_[2];rz=P_[3];}
      else if(j.pl==='h'){const Q=shiftMates(K.job).find(q=>q.s.slot===j.hold),a=Q&&Q.s.hands;if(a&&a.id==='L'){const z=baZoneL(K,a.u,a.w);if(z.k==='wand'){u=BA_WAND[0]+.02;y=.005;w=BA_WAND[1];}else{u=a.u+.09;y=.12;w=a.w;rz=a.held?.9:.2;}}}
      else if(K.jgp)K.jgp=[u-.057,.12,w,0];
      baPut(K,m,'L',u,y,w,rz);const vol=j.mi*(1+j.fo*.8),lv=.008+Math.min(.092,vol*.00030);q.visible=j.mi>4&&rz<.9;if(q.visible){const ct=Math.cos(rz),st=Math.sin(rz);baPut(K,q,'L',u-lv*st,y+lv*ct,w,rz);const r=.0445-Math.max(0,lv-.05)*.18;q.scale.set(r,1,r);}
      if((mine||j.pl==='h')&&j.mi>10){const[x,z]=baRoom('L',u-.052,w-.050);baThermo(K,j,x,BA_T+y+.118,z);K.thm.visible=rz<.6;}else if(j.mi>10&&j.T>25){const[x,z]=baRoom('L',u-.052,w-.040);baThermo(K,j,x,BA_T+.100,z);}else if(K.thm)K.thm.visible=false;}
    else{m.visible=q.visible=false;if(K.thm)K.thm.visible=false;}}
  /* the pan */
  if(K.pun){const p=baObj(K,'pn'),T=p?baPan(p,t):50,b=smooth(86,97,T);K.flame.visible=!!p&&p.fl>0;K.flame.scale.set(1,p&&p.fl===2?1.6+.3*Math.sin(S_t()*21):.7+.1*Math.sin(S_t()*17),1);K.knob.rotation.set(0,Math.PI,p?-p.fl*1.1:0);K.pun.material.color.setHex(0x7a1626).multiplyScalar(lerp(.95,.8,FX.night.value)*(1+b*.15*Math.sin(S_t()*24)));K.pun.position.y=BA_T+.112+b*.004*Math.sin(S_t()*31);
    if(P.inside===K.sh&&Math.random()<dt*(1.2*smooth(40,70,T)+16*b)){const[x,z]=toWorld(K.sh,...baRoom('L',BA_LAY[v].pan[0]+(Math.random()-.5)*.12,BA_LAY[v].pan[1]+(Math.random()-.5)*.1));wkPuff(x,K.sh.y+BA_T+.15,z,{op:.06+.09*b,s1:.22+.1*b,vy:.25+.2*b});}if(b>.2&&P.inside===K.sh)wkTone('punch',.03*b,260,1.5,38);}
  /* cups */
  for(const o of K.objs.values()){if(!o.ves)continue;let V=K.views.get(o.id);if(o.pl==='x'){if(V){baDropView(V);K.views.delete(o.id);}if(t-(o.goneT||(o.goneT=t))>14)K.objs.delete(o.id);continue;}
    if(V&&V.ves!==o.ves){baDropView(V);V=null;}if(!V){V=baView(o.ves);K.views.set(o.id,V);}let k='L',u=0,y=0,w=0,off=false,par=K.inner,room=null,live=0;const c=o.pl;
    if(BA_GU[c]!==undefined){k='E';u=BA_GU[c];y=.063;w=.166;const H=baHandle(K,c);if(H&&H.run)live=baFlow(H,t-H.run);}
    else if(c==='m'){y=.0045;u=BA_MATU;w=BA_MATW;}else if(BA_PASS[c]){[u,w]=BA_PASS[c];y=.003;}
    else if(c==='l'){const T=o.tk<90&&baTk(K,o.tk),g=T&&K.guests.find(g=>g.T.i===T.i);room=[g?g.x+.16:-.2,-3.62];y=BA_LEDGE;if(t-o.since>1.5)off=true;}
    else if(c==='t'){const T=o.tk<90&&baTk(K,o.tk),b=T&&T.k==='m'?BA_TB[T.tb]:null;if(b){room=[b[0]+b[2]*.20,b[1]+.02];y=.772-BA_T;}else off=true;}
    else if(c==='h'){const mine=me&&o.hold===me.slot,q=mine?null:shiftMates(K.job).find(q=>q.s.slot===o.hold);par=mine?MYSELF&&MYSELF.walk.g:q&&q.m&&q.m.walk.g;if(!par)off=true;}
    if(!off&&par&&V.g.parent!==par)par.add(V.g);V.g.visible=!off;if(off)continue;
    if(c==='h'){V.g.position.set(.0,1.165,-.40);V.g.rotation.set(0,0,0);V.p0=null;}
    else{const[x,z]=room||baRoom(k,u,w),q=V.p0||(V.p0=[x,BA_T+y,z]),e=1-Math.exp(-dt*11);q[0]+=(x-q[0])*e;q[1]+=(BA_T+y-q[1])*e;q[2]+=(z-q[2])*e;const mv=Math.hypot(x-q[0],z-q[2]);V.g.position.set(q[0],q[1]+Math.min(.10,mv*.5),q[2]);V.g.rotation.set(0,Math.PI+(c==='t'?.6:0),0);}
    baDraw(o,V,t,live);if(!off&&c!=='h'&&baFill(o)>.1&&P.inside===K.sh&&Math.random()<dt*.5&&baHeat(o,t)>50){const[x,z]=toWorld(K.sh,V.g.position.x,V.g.position.z);wkPuff(x,K.sh.y+V.g.position.y+V.y+.02,z,{op:.045,s0:.03,s1:.11,vy:.13,l:1.6});}}
  for(const[id,V]of K.views)if(!K.objs.has(id)){baDropView(V);K.views.delete(id);}}
/* tickets on the rail, and the one you're working from in front of you */
function baTickets(K,S,dt){const open=[];for(let i=0;i<S.born.length;i++)if(S.born[i]<=S.t&&!S.res.has(i)&&K.taken.has(i))open.push(i);
  for(const[i,o]of K.tkt)if(!open.includes(i)||o.key!==S.key){K.inner.remove(o.m);o.m.material.map.dispose();o.m.material.dispose();K.tkt.delete(i);}
  let k=0;for(const i of open){const T=shiftTicket(S,i);let o=K.tkt.get(i);if(!o){const c=document.createElement('canvas');c.width=300;c.height=390;const m=new THREE.Mesh(PZ_TG,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide}));m.material.map.anisotropy=8;m.scale.set(.185,.24,1);m.rotation.y=Math.PI;K.inner.add(m);o={m,c,key:S.key,x:.3,sig:''};o.m.position.set(.3,1.80,-3.955);K.tkt.set(i,o);}
    o.x=lerp(o.x,-.55-k*.215,Math.min(1,dt*5));o.m.position.x=o.x;o.m.rotation.z=.02*Math.sin(i*2.7);k++;const it=[...K.objs.values()].find(q=>q.ves&&q.tk===i&&q.pl!=='x'),left=1-(S.t-S.born[i])/T.wait,who=it?it.by===(wkOn(K)?wkOn(K).slot:-1)?'You':(shiftMates(K.job).find(m=>m.s.slot===it.by)||{name:''}).name:'',sig=Math.ceil(left*24)+who+(baKnows(K,T)?1:0);
    if(sig!==o.sig&&!(K.tkD>0)){o.sig=sig;K.tkD=.07;baTicketDraw(K,o.c.getContext('2d'),300,390,T,{left,by:who});o.m.material.map.needsUpdate=true;}o.m.material.color.setScalar(lerp(.86,.62,FX.night.value));}
  K.tkD=(K.tkD||0)-dt;const W=SHF.work;let on=-1;if(W&&W.sh===K.sh){const c=W.id==='L'?baAt(K,'m'):baAt(K,'1')&&baAt(K,'1').es<4?baAt(K,'1'):baAt(K,'2')&&baAt(K,'2').es<4?baAt(K,'2'):null;const T=c&&c.tk<90&&!S.res.has(c.tk)?{i:c.tk}:baNext(K,null,W.id==='E')||(W.id==='L'?null:null);on=T?T.i:-1;}
  const o=K.tkt.get(on);if(!K.prop){K.prop=new THREE.Mesh(PZ_TG,new THREE.MeshBasicMaterial());K.prop.scale.set(.200,.26,1);K.inner.add(K.prop);}K.prop.visible=!!o&&!(W&&W.zm>.4);if(K.prop.visible){if(K.prop.material!==o.m.material)K.prop.material=o.m.material;const L=W.id==='L',[x,z]=baRoom(W.id,L?.575:.36,L?.66:.68);K.prop.position.set(x,BA_T+(L?.165:.245),z);K.prop.rotation.set(-.30,Math.PI+(L?-.30:-.16),0,'YXZ');}}

/* ---------- every frame, when you're near ---------- */
function baTick(K,dt,live){const sh=K.sh,me=wkOn(K),S=wkShift(K);K.t+=dt;if(!K.set){K.set=1;wkBest(K.best,K.id,K.lads);baRegBoard(K);K.job.board=()=>wkBest(K.best,K.id,K.lads);}
  if(!S&&(K.objs.size||K.tkt.size||K.views.size)){for(const V of K.views.values())baDropView(V);K.views.clear();K.objs.clear();K.q.length=0;K.taken.clear();for(const o of K.tkt.values()){K.inner.remove(o.m);o.m.material.map.dispose();o.m.material.dispose();}K.tkt.clear();if(K.prop)K.prop.visible=false;for(const k in K.tools||{})K.tools[k].visible=false;if(K.thm)K.thm.visible=false;for(const m of[...(K.str||[]),K.pourM,K.tcup])if(m)m.visible=false;}
  if(me&&!K.objs.size)for(const o of baFixed())K.objs.set(o.id,o);
  if(me){const o=baObj(K,'od');if(o)for(const c of o.s)K.taken.add(d1(c,0));}else if(S){const o=baObj(K,'od');if(o)for(const c of o.s)K.taken.add(d1(c,0));}
  if(me&&live)baMind(K,me,dt);
  /* A and D step along the counter instead of away from it */
  const W=SHF.work;if(live&&W&&W.sh===sh&&(W.id==='E'||W.id==='L')&&W.t>.35){const a=keys['a']||keys['arrowleft'],d=keys['d']||keys['arrowright'],to=W.id==='E'&&a?'L':W.id==='L'&&d?'E':'';if(to&&!myCrew().some(m=>m.s.hands&&m.s.hands.id===to)){keys['a']=keys['d']=keys['arrowleft']=keys['arrowright']=false;to==='E'?baBenchE(K):baBenchL(K);SHF.work.t=.12;}}
  const inn=P.inside===sh;K.spot=live&&inn?baSpot(K):null;const d=Math.hypot(sh.x-bodyX(),sh.z-bodyZ());if(d>60||!inn&&d>34&&!S)return;
  wkGuests(K,S,dt,K.rt||(K.rt=baRoute(K)));wkBoss(K,2.35,-5.12,Math.PI);if(S){baPlace(K,S,dt);baTickets(K,S,dt);}else if(K.pun){K.flame.visible=true;K.flame.scale.set(1,.7,1);if(inn&&Math.random()<dt*1.5){const[x,z]=toWorld(sh,...baRoom('L',BA_LAY[1].pan[0],BA_LAY[1].pan[1]));wkPuff(x,sh.y+BA_T+.15,z,{op:.06,s1:.2});}}
  if(!S)baIdle(K);wkPuffs(dt);wkHush();K.clkT=(K.clkT||0)-dt;if(K.clkT<0){K.clkT=.25;wkClock(K,S,!!me,K.job,['Closing in','Last orders','served']);}
  if(inn&&live){if(!K.inside){K.inside=true;if(!S&&K.t-K.said>60){K.said=K.t;AMB.later.push([2.2,()=>{if(P.inside===sh&&!wkShift(K))toast(K.cook,pick(K.hello));}]);}}}else K.inside=false;}
/* tidy between shifts: handles in, jug on its mat */
function baIdle(K){const m1=baTool(K,'Mh1','han'),m2=baTool(K,'Mh2','han'),j=baTool(K,'Mjug','jug'),t=baTool(K,'tam');if(m1.visible&&m1.idle)return;baPut(K,m1,'E',BA_GU[1],.212,.17);baPut(K,m2,'E',BA_GU[2],.212,.17);const J=BA_LAY[K.nv].jug;baPut(K,j,'L',J[0],.004,J[1]);baPut(K,t,'E',.325,.012,.10);
  /* where the things you pick up live when you're not holding them */baShelf(K);}
/* the bottles and shakers standing in their places. Whatever's in your hand isn't there as well */
function baShelf(K){const L=BA_LAY[K.nv],W=SHF.work,mine=W&&W.sh===K.sh&&W.id==='L'?W.tool:null;for(const t of['ket','coc','van','cre','cho']){if(!L[t])continue;const m=baTool(K,'S'+t,t),h=t==='ket'?.062:t==='van'?.135:0;baPut(K,m,'L',L[t][0]-(t==='ket'?.10:t==='van'?.03:0),h,L[t][1],0,0,t==='cre'?0:0);m.visible=mine!==t;}}
function baMind(K,S,dt){const c=baMineCup(K);SHF.hand=c?{k:'cu',d:c.id}:null;baShelf(K);K.mT=(K.mT||0)-dt;if(K.mT>0)return;K.mT=.3;
  /* a shot nobody has stopped */
  for(const id of['h1','h2']){const h=baObj(K,id);if(h&&h.run&&S.t-h.run>40&&(h.by===S.slot||iLead())){baButton(K,h.pl);toast('It\'s been pouring all this time','That\'s not coffee any more');}}
  /* two of us put one down in the same place */
  const seen={};for(const o of[...K.objs.values()].filter(o=>o.ves).sort((a,b)=>a.id<b.id?-1:1)){if('htlx'.includes(o.pl))continue;if(seen[o.pl]&&o.by===S.slot){const f=baFree(K,'abcm12')[0];wkTouch(K,o,f?{pl:f}:{pl:'h',hold:S.slot});}seen[o.pl]=1;
    if(o.by===S.slot&&(o.tk>=90||S.res.has(o.tk))){const T=baNext(K,o.ves);if(T&&T.v===o.ves)wkTouch(K,o,{tk:T.i});}}
  for(const o of K.objs.values())if(o.ves&&(o.pl==='l'&&S.t-o.since>2.2||o.pl==='t'&&S.t-o.since>44)&&(o.by===S.slot||iLead()))wkTouch(K,o,{pl:'x'});
  if(!iLead())return;const slots=new Set([S.slot,...myCrew().map(m=>m.s.slot)]);
  for(const o of K.objs.values())if(o.pl==='h'&&!slots.has(o.hold))wkTouch(K,o,o.ves?{pl:baFree(K,'abcm')[0]||'x'}:{pl:'r'});
  /* whoever runs the place takes the order if you haven't */
  for(const g of K.guests)if(g.st==='wait'&&!K.taken.has(g.T.i)&&!S.res.has(g.T.i)){g.wt=(g.wt||0)+.3;const w=SHF.work,b=w&&w.sh===K.sh;if(g.wt>(g.T.i<1?1.5:b?3.2:7)){baTake(K,g.T.i,false);if(P.inside===K.sh&&!b)toast(K.cook,'"'+(g.T.reg!==undefined?g.T.who+', the usual':BA_DR[g.T.d].n+' for '+g.T.who)+'!"');}}}

/* ---------- the job ---------- */
PLK.barista={name:'Café shifts',near:'Café shift',col:'#7a3f1e',fg:'#ffe2a8',pri:3.3};
PLG.barista={f:'M3.600 11h11v3.800a4.400 4.400 0 0 1-4.400 4.400H8a4.400 4.400 0 0 1-4.400-4.400zM15.800 2.800l1.350 2.750 3.050.450-2.200 2.150.500 3-2.700-1.400-2.700 1.400.500-3-2.200-2.150 3.050-.450z',s:'M14.600 12.400h1a1.900 1.900 0 0 1 0 3.800h-1.200M6.200 5.800v2.400M9.400 5.800v2.400'};
NEAR_ORDER.splice(2,0,'barista');
PALS.bev={name:'Bev',sub:'Kestrel Bay Café',col:'#2f6a72',i:'B',opts:()=>baChat(BAK[0])};PALS.lotte={name:'Lotte',sub:'The Alpenglow',col:'#8a2436',i:'L',opts:()=>baChat(BAK[1])};
for(const p of['bev','lotte']){MSG.th[p]=[];MSG.opt[p]=[];MSG.q[p]=[];MSG.un[p]=0;}
function baChat(K){const p=K.pal;return[['Where are you?',()=>{setWay(K.way);tell(p,[K.nv?'In Edelfirn, on the main street. There is a large dog outside. He is not a customer. It is on your GPS.':'Kestrel Bay, just up from the harbour. Follow the gulls. It\'s on your GPS.']);}],['How does it work?',()=>tell(p,BAE.on?['Do what the arrow says. Grind it, start it, steam the milk, pour, hand it over. It all stops by itself when it\'s right.',K.nv?'If that is too comfortable, ask me at the counter for the long way. It pays a quarter more.':'If you fancy doing it properly, ask me at the counter for the long way. It pays a quarter more.']:['Machine: take a handle out, hold it under the grinder, press it down on the mat, swing it back in. Cup under, button on. Stop it when it goes from hazel to blond.','Milk: listen to it. Hissing is froth, rumbling is heat. Green on the dial\'s what you want. Pour, and when the cup\'s past half you can draw on it.',K.nv?'Regulars have a usual. Get it right once and it goes on the board behind you. And the punch must not boil.':'Regulars have a usual. Get it right once and I\'ll pin it on the board behind you.'])]];}
function baInvite(K){if(MSG.told[K.id]||MSG.step!==9||!P.done||P.job||SHF.on||MSG.q.dispatch.length||!K.sh||Math.hypot(K.sh.x-bodyX(),K.sh.z-bodyZ())>(K.nv?1200:2200))return;told(K.id);tell(K.pal,K.text,[['On my way',()=>{setWay(K.way);tell(K.pal,[K.nv?'Good. It is on your GPS. Hang your coat up, not on the dog.':'Lovely. It\'s on your GPS. I\'ll find you an apron.']);},'ba'],['Maybe later',()=>tell(K.pal,[K.nv?'The punch is always warm.':'Any time. I\'m not going anywhere, more\'s the pity.']),'ba']]);}
let _baI=11;
addJob({flour:false,len:360,more:80,pay:'£700 to £1,800',
  ticket(i,r){return baTicket(this.K,i,r);},gap(i,crew){return[0,46,46,44,41,39,37,35][Math.min(7,i)]*(crew>1?.64:1);},
  near(){const K=this.K;if(!K.sh)return false;if(K===BAK[0]&&(_baI-=.016)<0){if(_baI>-1){for(const q of BAK)if(q.sh)wkPlace(q.sh,'barista');}_baI=5;for(const q of BAK)baInvite(q);}return K.sh.room.done&&(SHF.on&&SHF.on.job===this||Math.abs(K.sh.x-bodyX())<80&&Math.abs(K.sh.z-bodyZ())<80);},
  far(){const K=this.K;K.inside=false;K.spot=null;for(const q of WKP){q.t=9;q.s.visible=false;}wkHush(true);},
  at(){return this.K.sh;},way(){return this.K.way;},home(){return P.inside===this.K.sh||P.foot&&Math.hypot(this.K.sh.x-bodyX(),this.K.sh.z-bodyZ())<14;},
  tick(dt,live){baTick(this.K,dt,live);},
  prompt(pr){const K=this.K,W=SHF.work;if(W&&W.sh===K.sh)return W.id==='E'?baHintE(K,W):baHintL(K,W);if(K.spot)return K.spot[0];return wkOn(K)&&P.inside===K.sh?'':undefined;},
  use(){const K=this.K,W=SHF.work;if(W&&W.sh===K.sh){if(W.t<.25)return true;W.id==='E'?leaveWork():baUseL(K);return true;}if(K.spot){const f=K.spot[1];K.spot=null;f();return true;}return false;},
  start(joined){const K=this.K;if(!joined){K.objs.clear();K.taken.clear();}K.q.length=0;K.own=new Set();toast(K.cook,joined?K.nv?'"Two of you. One steams, one does not talk."':'"Oh, there\'s two! One on the machine, one on the milk. No kissing."':K.start.slice(0));},
  stop(why,R){const K=this.K;SHF.hand=null;if(why==='left'){note(K.sh.name,'Your shift\'s over. '+K.cook+' has hung your apron up');return;}
    const inn=P.inside===K.sh,bits=[{label:starTxt(R.q)+'  '+(R.q>=88?'Superb':R.q>=72?'Very good':R.q>=55?'Decent':R.n?'Room to improve':'Oh dear'),sub:pick(R.q>=55?K.end:K.poor),act:closeBoard},{label:R.n+(R.n===1?' drink':' drinks')+' served',sub:(R.lost?R.lost+' gave up waiting':'Nobody left thirsty')+(R.top?'. Best one: '+BA_DR[R.top.d].n+' for '+R.top.who:''),act:closeBoard},{label:R.best?'Your best shift yet':'Takings',sub:'£'+(R.pay-R.tip)+' and £'+R.tip+' in tips',price:'£'+R.pay,act:closeBoard}];
    if(inn&&!phoneOpen&&why==='done')openMenu('That\'s the shift done',bits);else note(K.sh.name,'Shift done: '+starTxt(R.q)+', '+R.n+' served, £'+R.pay);},
  quit(){return{q:0,pay:0};},hold(T){const K=this.K,S=SHF.on,over=S.t-S.born[T.i]-T.wait;for(const o of K.objs.values())if(o.ves&&o.tk===T.i&&!'xtl'.includes(o.pl)&&baFill(o)>.2)return over<30;return false;},
  fresh(){const K=this.K;if(P.inside===K.sh){const sh=K.sh;sfxAt('shop-bell',.45,sh.fx,sh.y+2.4,sh.fz,1);}},
  mateDid(T,r,name){const K=this.K;if(r.lost){note(K.sh.name,T.who+' gave up and went home');return;}note(K.sh.name,name+' served '+T.who+': '+starTxt(r.q));if(T.reg!==undefined&&r.q>=62)baLearn(K,T);baHappy(K,T,r.q);},
  out(){return wkOut(this.K,baPack);},heard(s,str){wkHear(this.K,str&&baUnpack(str),30);},
  mateHands(m,s){const K=this.K,k=s.hands.id;if(!BA_X[k])return null;const p=(u,h,w)=>{const[a,b]=toWorld(K.sh,...baRoom(k,u,w)),dx=a-m.fx,dz=b-m.fz,q=m.fyaw;return[dx*Math.cos(q)-dz*Math.sin(q),BA_T+h,dx*Math.sin(q)+dz*Math.cos(q)];},u=s.hands.u,w=Math.min(.42,s.hands.w),y=k==='E'&&u<.12?.24:.09;return[p(Math.min(-.12,u-.22),.08,.14),p(u,y,w)];}},
 {id:'barista',K:BAK[0],pal:'bev',who:'Bev',name:'Barista at the Kestrel Bay Café',what:'Kestrel Bay. Coffee, proper tea, and regulars who know what they like'},
 {id:'barista-nv',K:BAK[1],pal:'lotte',who:'Lotte',name:'Barista at the Alpenglow',what:'Edelfirn. Chocolate with a hat of cream, and a punch that must not boil'});
for(const K of BAK)K.job=shiftJob(K.id);
