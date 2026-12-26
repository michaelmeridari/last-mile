/* ---------- phone minigames ----------
   Each game: start(), tick(dt), key(k), tap(), draw(g). Snek comes free; the rest are sold at Pixel Pit. */
const GC=220;let curGame='snek';
/* on: being played (paused or not). over: what finished it, still up on the screen. Stopping any way at all keeps a best score */
const snek={score:0,over:'',pause:false,og:'',ot:-1e9,ov:0,m:0,pop:0,fx:[],hold:new Set(),_on:false,get on(){return this._on;},set on(v){if(this._on&&!v)gmBest();this._on=!!v;if(!v)this.pause=false;}};
/* which way you're holding: the keys, or the mouse held down on that half of the screen */
const gmDir=()=>((keys['arrowright']||keys['d']?1:0)-(keys['arrowleft']||keys['a']?1:0))||snek.m;
/* where the pointer is on the game's own 220 by 220 */
function gmAt(e){const r=(snek.cv||$('snek')).getBoundingClientRect(),s=Math.min(r.width,r.height)||1;return[((e.clientX-r.left-r.width/2)/s+.5)*GC,((e.clientY-r.top-r.height/2)/s+.5)*GC];}
/* little noises, made on the spot */
function gmTone(f,d,v,type,to,at){if(!audio||!audio.sfxBus||W.mute)return;try{const ac=audio.ac,t=ac.currentTime+(at||0),o=ac.createOscillator(),g=ac.createGain();o.type=type||'triangle';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g);g.connect(audio.sfxBus);o.start(t);o.stop(t+d+.03);}catch(_){}}
const GMSND={pick:()=>{gmTone(660,.07,.07);gmTone(990,.10,.07,'triangle',0,.06);},good:()=>[784,988,1319].forEach((f,i)=>gmTone(f,.12,.07,'triangle',0,i*.06)),drop:()=>gmTone(190,.09,.12,'triangle',90),flap:()=>gmTone(320,.08,.06,'sine',520),hop:()=>gmTone(260,.11,.07,'sine',560),turn:()=>gmTone(420,.05,.035,'sine',500),bad:()=>gmTone(170,.22,.08,'sawtooth',80),
  over:()=>[392,330,262].forEach((f,i)=>gmTone(f,.20,.08,'triangle',0,i*.13)),best:()=>[523,659,784,1047].forEach((f,i)=>gmTone(f,.18,.08,'triangle',0,i*.10))};
const gmSnd=k=>{if(snek.on||k==='over'||k==='best')GMSND[k]();};
/* a puff of bits, for landing, eating and crashing */
function gmPuff(x,y,c,n,v){for(let i=0;i<n;i++){const a=Math.random()*6.283,q=(v||60)*(.4+Math.random()*.6);snek.fx.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-20,t:.5,c,r:1.5+Math.random()*2});}if(snek.fx.length>80)snek.fx.splice(0,snek.fx.length-80);}
const gmRound=(g,x,y,w,h,r)=>{r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
const GAMES={
  snek:{name:'Snek',price:0,desc:'Eat parcels, avoid walls.',help:'Arrows or WASD steer. Eat parcels, avoid walls and yourself',
    start(){this.body=[[3,5],[2,5],[1,5]];this.dir=[1,0];this.q=[];this.t=0;this.food();},
    food(){const L=[];for(let x=0;x<11;x++)for(let y=0;y<11;y++)if(!this.body.some(b=>b[0]===x&&b[1]===y))L.push([x,y]);this.f=L.length?L[Math.floor(Math.random()*L.length)]:null;},
    /* two turns can be waiting, so a quick corner isn't lost */
    key(k){const m={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[k],l=this.q[this.q.length-1]||this.dir;if(m&&this.q.length<2&&m[0]*l[0]+m[1]*l[1]===0){this.q.push(m);gmSnd('turn');}},
    tap(e){if(!e)return;const[x,y]=gmAt(e),h=this.body[0],l=this.q[this.q.length-1]||this.dir;this.key(l[0]?(y<h[1]*20+10?'arrowup':'arrowdown'):(x<h[0]*20+10?'arrowleft':'arrowright'));},
    tick(dt){this.t+=dt;const T=Math.max(.08,.16-snek.score*.004);if(this.t<T)return;this.t-=T;if(this.q.length)this.dir=this.q.shift();const h=[this.body[0][0]+this.dir[0],this.body[0][1]+this.dir[1]],eat=!!this.f&&h[0]===this.f[0]&&h[1]===this.f[1];
      if(h[0]<0||h[1]<0||h[0]>10||h[1]>10||this.body.some((b,i)=>b[0]===h[0]&&b[1]===h[1]&&(eat||i<this.body.length-1)))return gameOver('Splat!');
      this.body.unshift(h);if(eat){snek.score++;gmPuff(h[0]*20+10,h[1]*20+10,'#ffb347',7);this.food();if(!this.f)return gameOver('Full up. Nothing left to eat!');}else this.body.pop();},
    draw(g){const c=20;g.fillStyle='#14112b';for(let i=0;i<121;i+=2)g.fillRect(i%11*c,(i/11|0)*c,c,c);g.strokeStyle='#8a80d0';g.lineWidth=2;g.strokeRect(1,1,GC-2,GC-2);
      if(this.f){const x=this.f[0]*c,y=this.f[1]*c;g.fillStyle='#ffb347';g.fillRect(x+3,y+4,14,13);g.fillStyle='#c87a2a';g.fillRect(x+3,y+14,14,3);g.fillStyle='#fff0cc';g.fillRect(x+8.500,y+4,3,13);}
      const B=this.body,n=B.length;for(let i=n-1;i>=0;i--){const[x,y]=B[i],q=B[i-1];g.fillStyle=i?i%2?'#7cf2a0':'#5fd888':'#a8ffc0';const p=i===n-1&&n>1?4:1.500;gmRound(g,x*c+p,y*c+p,c-p*2,c-p*2,i?5:7);g.fill();if(q){g.fillStyle=i%2?'#7cf2a0':'#5fd888';g.fillRect(x*c+4+(q[0]-x)*8,y*c+4+(q[1]-y)*8,12,12);}}
      const[x,y]=B[0],[u,v]=this.dir,hx=x*c+10,hy=y*c+10;g.strokeStyle='#ff6a7a';g.lineWidth=2;g.beginPath();g.moveTo(hx+u*8,hy+v*8);g.lineTo(hx+u*13,hy+v*13);g.stroke();for(const s of[-1,1]){const ex=hx+u*3-v*4.500*s,ey=hy+v*3+u*4.500*s;g.fillStyle='#fff';g.beginPath();g.arc(ex,ey,3,0,7);g.fill();g.fillStyle='#0c0a1d';g.beginPath();g.arc(ex+u,ey+v,1.600,0,7);g.fill();}}},
  stack:{name:'Parcel Stack',price:25,desc:'Drop parcels on the pile. Miss the edge and it gets trimmed.',help:'Tap, Space or any arrow to drop. Land one dead straight and it grows a little',
    start(){this.layers=[{x:50,w:120}];this.x=0;this.w=120;this.d=1;this.sp=110;this.f=[];this.hit=0;this.off=0;this.t=0;},
    key(){this.drop();},tap(){this.drop();},
    drop(){const top=this.layers[this.layers.length-1],n=this.layers.length,ok=Math.abs(this.x-top.x)<3,l=ok?top.x:Math.max(this.x,top.x),r=ok?top.x+top.w:Math.min(this.x+this.w,top.x+top.w);
      if(r-l<=2){this.f.push({x:this.x,w:this.w,n,y:0,v:0});return gameOver('Toppled!');}
      if(ok){const w=Math.min(120,this.w+3);this.w=w;this.layers.push({x:clamp(l-(w-(r-l))/2,0,GC-w),w});this.hit=.6;gmSnd('good');}
      else{const left=this.x<top.x;this.f.push({x:left?this.x:r,w:this.w-(r-l),n,y:0,v:0});this.layers.push({x:l,w:r-l});this.w=r-l;gmSnd('drop');}
      snek.score++;this.d=n%2?-1:1;this.x=this.d>0?0:GC-this.w;this.sp=Math.min(290,this.sp+7);},
    tick(dt){this.t+=dt;this.hit=Math.max(0,this.hit-dt);this.x+=this.d*this.sp*dt;if(this.x<0){this.x=0;this.d=1;}if(this.x+this.w>GC){this.x=GC-this.w;this.d=-1;}for(const q of this.f){q.v+=520*dt;q.y+=q.v*dt;}this.f=this.f.filter(q=>q.y<260);this.off+=(Math.max(0,this.layers.length-8)*16-this.off)*Math.min(1,dt*9);},
    draw(g){const h=16,base=GC-32,off=this.off;g.fillStyle='#2a2440';g.fillRect(0,0,GC,GC);
      /* the depot behind: racking, going up for ever */
      g.fillStyle='#352d50';for(let k=-1;k<5;k++){const y=k*56+(off*.45)%56;g.fillRect(0,y+44,GC,5);for(let i=0;i<5;i++){const w=18+(i*7+k*k*5)%14,H=16+(i*11+k*k*3)%18;g.fillRect(12+i*43,y+44-H,w,H);}}g.fillStyle='#403760';for(const x of[2,106,212])g.fillRect(x,0,6,GC);
      const box=(x,y,w,n)=>{g.fillStyle=['#c89060','#b98050','#d09c6a'][n%3];g.fillRect(x,y,w,h-1);g.fillStyle='rgba(60,30,10,.28)';g.fillRect(x,y+h-4,w,3);g.fillStyle='#ecd2a0';g.fillRect(x+w/2-3,y,Math.min(6,w),h-1);if(w>44){g.fillStyle='#fff6e4';g.fillRect(x+6,y+4,13,7);g.fillStyle='#3a2a4a';g.fillRect(x+8,y+6,9,1);g.fillRect(x+8,y+8,6,1);}if(w>70&&n%2){g.fillStyle='#d8503c';g.fillRect(x+w-18,y+4,11,7);}};
      g.fillStyle='#17132a';g.fillRect(0,base+h+7+off,GC,60);g.fillStyle='#8a6a48';g.fillRect(34,base+h-1+off,152,4);for(const x of[36,104,172])g.fillRect(x,base+h+3+off,12,5);
      this.layers.forEach((L,i)=>{const y=base-i*h+off;if(y<GC+h&&y>-h)box(L.x,y,L.w,i);});for(const q of this.f)box(q.x,base-q.n*h+off+q.y,q.w,q.n);
      const n=this.layers.length,y=base-n*h+off-3;if(snek.on||!snek.over){box(this.x,y,this.w,n);g.strokeStyle='#ffb347';g.lineWidth=1.500;g.strokeRect(this.x+.75,y+.75,this.w-1.500,h-2.500);}
      if(this.hit>0){const L=this.layers[n-1];g.strokeStyle='rgba(255,240,190,'+(this.hit/.6).toFixed(2)+')';g.lineWidth=2;const e=(1-this.hit/.6)*9;g.strokeRect(L.x-e,base-(n-1)*h+off-e,L.w+e*2,h-1+e*2);g.fillStyle='#ffe9b0';g.font='900 15px Rubik, sans-serif';g.textAlign='center';g.fillText('Dead straight',GC/2,24);}}},
  gulls:{name:'Gull Dodge',price:40,desc:'Kestrel Bay gulls want your pasty. Dodge them.',help:'Hold left and right to dodge. A point a second, and two for a chip',quiet:1,
    start(){this.px=110;this.g=[];this.c=[];this.t=.6;this.el=0;this.tc=2;this.bonus=0;this.f=0;this.yum=0;},
    key(){},
    tick(dt){const m=gmDir();this.f+=m*dt*14;this.px=clamp(this.px+m*170*dt,14,GC-14);this.yum=Math.max(0,this.yum-dt);
      this.el+=dt;this.t-=dt;if(this.t<=0){this.t=Math.max(.25,.9-this.el*.02);this.g.push({x:Math.random()*(GC-32)+16,y:-12,v:80+Math.random()*60+Math.min(200,this.el*3),s:Math.random()*6});}
      if((this.tc-=dt)<=0){this.tc=2.2+Math.random()*2.2;this.c.push({x:Math.random()*(GC-50)+25,y:-8,r:Math.random()*6});}
      for(const q of this.c){q.y+=78*dt;q.r+=dt*2.400;if(!q.got&&Math.abs(q.x-this.px)<19&&Math.abs(q.y-(GC-24))<14){q.got=1;this.bonus+=2;this.yum=.6;gmPuff(q.x,q.y,'#f6d05a',6);gmSnd('pick');}}this.c=this.c.filter(q=>!q.got&&q.y<GC-6);
      snek.score=Math.floor(this.el)+this.bonus;
      for(const q of this.g){q.y+=q.v*dt;if(Math.abs(q.x-this.px)<16&&Math.abs(q.y-(GC-22))<12){gmPuff(this.px,GC-22,'#e8a24a',14,90);return gameOver('Pasty stolen!');}}this.g=this.g.filter(q=>q.y<GC+14);},
    draw(g){const k=g.createLinearGradient(0,0,0,GC);k.addColorStop(0,'#5aa6cc');k.addColorStop(.75,'#cfe6e4');g.fillStyle=k;g.fillRect(0,0,GC,GC);g.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<4;i++){const x=((i*71+this.el*4)%300)-40;g.beginPath();g.ellipse(x,34+i%2*30,24,7,0,0,7);g.ellipse(x+12,29+i%2*30,13,7,0,0,7);g.fill();}
      g.fillStyle='#6f8f7a';g.beginPath();g.moveTo(0,146);g.quadraticCurveTo(40,118,96,146);g.fill();g.fillStyle='#f4efe4';g.fillRect(34,112,8,22);g.fillStyle='#d8503c';g.fillRect(34,112,8,5);g.fillRect(34,122,8,4);
      g.fillStyle='#3f86a4';g.fillRect(0,146,GC,60);g.fillStyle='rgba(255,255,255,.4)';for(let i=0;i<12;i++)g.fillRect(((i*47+this.el*(6+i%3*3))%250)-20,152+i%5*9,12,1.500);
      g.fillStyle='#8a6a48';g.fillRect(0,GC-14,GC,14);g.fillStyle='#6a4e34';for(let x=0;x<GC;x+=22)g.fillRect(x,GC-14,1.500,14);g.fillRect(0,GC-14,GC,2);
      for(const q of this.g){const w=clamp((q.y+20)/GC,0,1);g.fillStyle='rgba(20,16,30,'+(.34*w).toFixed(2)+')';g.beginPath();g.ellipse(q.x,GC-8,5+8*w,2.500,0,0,7);g.fill();}
      for(const q of this.c){g.save();g.translate(q.x,q.y);g.rotate(q.r);g.fillStyle='#c8902c';g.fillRect(-9,-3.500,18,7);g.fillStyle='#f8d860';g.fillRect(-8,-3,16,4);g.restore();}
      /* the pasty, on foot */
      const x=this.px,y=GC-24,s=Math.sin(this.f)*3;g.strokeStyle='#5a3418';g.lineWidth=2.500;for(const e of[-1,1]){g.beginPath();g.moveTo(x+e*5,y+4);g.lineTo(x+e*5+s*e,y+11);g.lineTo(x+e*5+s*e+3,y+11);g.stroke();}
      g.fillStyle='#e0a04a';g.beginPath();g.moveTo(x-15,y+5);g.quadraticCurveTo(x-13,y-12,x,y-12);g.quadraticCurveTo(x+13,y-12,x+15,y+5);g.quadraticCurveTo(x,y+9,x-15,y+5);g.fill();g.fillStyle='#b87428';for(let i=0;i<7;i++){const a=Math.PI*(1-i/6);g.beginPath();g.arc(x+Math.cos(a)*13,y+3-Math.sin(a)*13.500,2.800,0,7);g.fill();}g.fillStyle='#3a2010';for(const e of[-4,4]){g.beginPath();g.arc(x+e,y-2,1.500,0,7);g.fill();}g.strokeStyle='#3a2010';g.lineWidth=1.300;g.beginPath();this.yum>0?g.arc(x,y+1,3,.2,2.940):g.arc(x,y+4.500,2.200,3.500,5.900);g.stroke();
      /* the gulls */
      for(const q of this.g){const w=Math.sin(this.el*11+q.s)*6,y=q.y;g.fillStyle='#aeb8c4';for(const e of[-1,1]){g.beginPath();g.moveTo(q.x+e*3,y-5);g.quadraticCurveTo(q.x+e*11,y-13-w,q.x+e*20,y-8-w);g.quadraticCurveTo(q.x+e*11,y-4-w*.3,q.x+e*3,y+2);g.fill();g.fillStyle='#22283a';g.beginPath();g.moveTo(q.x+e*15,y-10.500-w);g.lineTo(q.x+e*21,y-8-w);g.lineTo(q.x+e*15,y-6-w*.6);g.fill();g.fillStyle='#aeb8c4';}
        g.fillStyle='#fbfbf6';g.beginPath();g.ellipse(q.x,y-3,5.500,9.500,0,0,7);g.fill();g.beginPath();g.arc(q.x,y+5,4.800,0,7);g.fill();g.fillStyle='#f0a030';g.beginPath();g.moveTo(q.x-2.500,y+8);g.lineTo(q.x+2.500,y+8);g.lineTo(q.x,y+15);g.fill();g.fillStyle='#22283a';for(const e of[-2.400,2.400]){g.beginPath();g.arc(q.x+e,y+5,1.100,0,7);g.fill();}}}},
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
function renderGameList(){const gl=$('gList');gl.innerHTML='';for(const id of OWNED){const b=document.createElement('button');b.textContent=GAMES[id].name;b.className=id===curGame?'on':'';b.onclick=()=>{b.blur();snek.on=false;curGame=id;renderGameList();snek.og='';drawSnek();$('snM').textContent='';};gl.appendChild(b);}}
/* what you'd press: on the flip phone it's 5, and everybody else has a mouse and a space bar */
const gmFlip=()=>!LT.on&&FLIP.on>=0,gmHelp=()=>LT.on?GAMES[curGame].help.replace(/\bTap\b/g,'Click').replace(/\btap\b/g,'click'):GAMES[curGame].help;
function snekStart(){snek.on=false;snek.score=0;snek.over='';snek.og=curGame;snek.fx=[];snek.pop=0;snek.on=true;for(const k of snek.hold)keys[k]=true;snek.hold.clear();GAMES[curGame].start();if(!LT.on)$('snek').scrollIntoView({block:'nearest'});if(!gmFlip())$('snM').textContent=gmHelp()+(LT.on?'. P to pause':'. Esc closes the phone');}
/* a moment to see what happened first, so that a last frantic tap doesn't wipe it */
function snekGo(){if(!snek.on&&performance.now()-snek.ot>450)snekStart();}
function gmPause(v){if(!snek.on||snek.pause===v)return;snek.pause=v;if(!LT.on)drawSnek();}
function gmBest(){const b=BEST[curGame]||0;if(snek.score<=b)return false;BEST[curGame]=snek.score;try{localStorage.setItem('lm-best',JSON.stringify(BEST));}catch(_){}drawLeaderboard();return true;}
function gameOver(msg){const was=BEST[curGame]||0;snek.on=false;snek.nb=snek.score>was;snek.over=msg;snek.ot=performance.now();snek.ov=0;snek.m=0;
  /* whatever you're still leaning on doesn't walk you off the pavement */
  for(const k of['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d',' '])if(keys[k]){keys[k]=false;snek.hold.add(k);}
  gmSnd(snek.nb&&snek.score?'best':'over');$('snM').textContent=msg+(/[.!?]$/.test(msg)?'':'.')+' Score '+snek.score+(snek.nb&&snek.score?', your best yet':'');drawSnek();}
function snekKey(k){if(snek.pause){gmPause(false);return;}GAMES[curGame].key(k);}
/* pressing on the screen itself: start, carry on, or whatever a tap does. In the games you steer, hold it down on the side you want */
function snekPress(e){snek.cv=$('snek');if(!snek.on){snekGo();return;}if(snek.pause){gmPause(false);return;}const G=GAMES[curGame];if(G.tap)G.tap(e);else snek.m=gmAt(e)[0]<GC/2?-1:1;}
/* the same at any frame rate: no step longer than a ninetieth of a second */
function snekTick(dt){if(!(dt>0))return;const fx=()=>{for(const q of snek.fx){q.t-=dt;q.vy+=160*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;}snek.fx=snek.fx.filter(q=>q.t>0);};
  if(!snek.on){if(snek.over&&snek.og===curGame&&snek.ov<1){snek.ov=Math.min(1,snek.ov+dt*2.500);fx();drawSnek();}return;}
  if(snek.pause)return;dt=Math.min(dt,.1);const G=GAMES[curGame],n=Math.ceil(dt*90),was=snek.score;for(let i=0;i<n&&snek.on;i++)G.tick(dt/n);if(!snek.on)return;
  if(snek.score>was&&!G.quiet){snek.pop=.25;if(!G.own)gmSnd(snek.score>was+1?'good':'pick');}snek.pop=Math.max(0,snek.pop-dt);fx();drawSnek();}
/* words that fit: as many lines as they need */
function gmText(g,s,y,size,w,col,max){g.font=(size>15?'900 ':'700 ')+size+'px Rubik, sans-serif';g.fillStyle=col;const L=[''];for(const q of s.split(' ')){const t=L[L.length-1];if(t&&g.measureText(t+' '+q).width>w)L.push(q);else L[L.length-1]=t?t+' '+q:q;}if(max&&L.length>max&&size>9)return gmText(g,s,y,size-1,w,col,max);for(const t of L){g.fillText(t,GC/2,y);y+=size*1.250;}return y;}
function drawSnek(){const g=$('snek').getContext('2d'),G=GAMES[curGame];if(!snek.on&&snek.og!==curGame){snek.og=curGame;snek.over='';snek.score=0;snek.fx=[];G.start();}
  g.save();g.beginPath();g.rect(0,0,GC,GC);g.clip();g.fillStyle='#0c0a1d';g.fillRect(0,0,GC,GC);const j=!snek.on&&snek.over&&snek.ov<.35?(.35-snek.ov)*9:0;g.save();if(j)g.translate(Math.sin(snek.ov*90)*j,Math.cos(snek.ov*70)*j*.6);try{G.draw(g);}catch(_){}g.restore();
  for(const q of snek.fx){g.globalAlpha=clamp(q.t*3,0,1);g.fillStyle=q.c;g.fillRect(q.x-q.r,q.y-q.r,q.r*2,q.r*2);}g.globalAlpha=1;
  const over=!snek.on&&snek.over,go=gmFlip()?'5':'Space or click';
  if(snek.on&&!snek.pause){g.font='900 '+(16+snek.pop*16).toFixed(1)+'px Rubik, sans-serif';g.textAlign='left';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='rgba(12,10,29,.72)';g.strokeText(snek.score+'',8,20);g.fillStyle='#fff';g.fillText(snek.score+'',8,20);}
  else{const a=over?clamp((snek.ov-.2)*1.600,0,1):1;g.globalAlpha=a;g.fillStyle='rgba(12,10,29,.84)';gmRound(g,14,36,GC-28,GC-72,12);g.fill();g.textAlign='center';let y;
    if(over){y=gmText(g,snek.over,64,17,170,'#fff',2);g.font='900 34px Rubik, sans-serif';g.fillStyle='#ffb347';g.fillText(snek.score+'',GC/2,y+20);gmText(g,snek.nb&&snek.score?'Your best yet':'Best '+(BEST[curGame]||0),y+39,gmFlip()?16:12.500,170,'#7cf2a0');gmText(g,go+' to play again',168,gmFlip()?16:12.500,184,'#ffb347',1);}
    else if(snek.pause){gmText(g,'Paused',86,22,170,'#fff');gmText(g,'Score '+snek.score,112,14,170,'#ffb347');gmText(g,go+' to carry on',168,12.500,184,'#ffb347',1);}
    else{y=gmText(g,G.name,66,20,176,'#fff',1);if(gmFlip())gmText(g,'Eat parcels. Mind the walls.',y+6,16,180,'#fff');else gmText(g,gmHelp()+'.',y+1,11.500,168,'#d8d4ee',5);gmText(g,go+' to play',168,gmFlip()?18:12.500,176,'#ffb347');}g.globalAlpha=1;}
  g.restore();$('gName').textContent=G.name;$('snS').textContent='Best '+Math.max(BEST[curGame]||0,snek.on?snek.score:0);}
{const c=$('snek');c.width=c.height=GC*2;c.getContext('2d').scale(2,2);c.style.touchAction='none';c.onpointerdown=e=>{if(!e.button)snekPress(e);};
  addEventListener('pointermove',e=>{if(snek.m&&snek.on)snek.m=e.buttons&1?(gmAt(e)[0]<GC/2?-1:1):0;},true);for(const t of['pointerup','pointercancel','blur'])addEventListener(t,e=>{if(t==='blur'&&e.target!==window)return;snek.m=0;if(t==='blur')gmPause(true);},true);
  /* while you play, the letters that work on the world outside don't */
  addEventListener('keydown',e=>{if(!snek.on||!phoneOpen||LT.on||paused||e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;if(/^[ebqrxhcfgjkluv1]$/.test(gameKey(e))&&!(FLIP.on>=0&&/^\d$/.test(e.key)))e.stopImmediatePropagation();},true);}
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
    h+=C('NOW PLAYING',`<div class="row"><b>${st?st.name:fq==='Off'?'Off':'Static'}</b><button data-act="radio" aria-label="Radio ${fq==='Off'?'on':'off'}" style="min-height:36px;min-width:64px;border:0;border-radius:10px;font:800 13px Rubik,sans-serif;cursor:pointer;background:${fq==='Off'?'#3a3f58':'#7cf2a0'};color:${fq==='Off'?'#fff':'#1b1230'}">${fq==='Off'?'OFF':'ON'}</button></div><div class="dim">${fq}${st?' · '+st.tag:''}</div><div class="row" style="margin-top:8px"><button data-act="vol-" aria-label="Radio quieter" style="min-height:36px;min-width:44px;border:0;border-radius:10px;font:800 13px Rubik,sans-serif;cursor:pointer;background:#3a3f58;color:#fff">−</button><span class="dim">Volume ${Math.round(VOL.radio*100)}</span><button data-act="vol+" aria-label="Radio louder" style="min-height:36px;min-width:44px;border:0;border-radius:10px;font:800 13px Rubik,sans-serif;cursor:pointer;background:#3a3f58;color:#fff">+</button></div>${bar(VOL.radio*100,'#5fe3ff')}`);
    h+=C('STATIONS',STATIONS.map((x,i)=>`<div class="row" data-act="st${i}" role="button" style="cursor:pointer;min-height:30px;align-items:center${radio.st===i?';color:#7cf2a0;font-weight:800':''}"><span>${x.name}</span><span class="dim">${x.f.toFixed(1)}</span></div>`).join('')+'<div class="dim" style="margin-top:4px">'+keyLabel('1')+' tunes · '+keyLabel('[')+' '+keyLabel(']')+' volume</div>');}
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
function openApp(id){$('phC').scrollTop=0;if(id==='bells')CHAT.from=phApp==='msg'?'msg':'home';phApp=id;phoneT=0;const g=id==='games',m=id==='gps';$('phG').hidden=!g;$('phM').hidden=!m;const k=id==='crew'||id==='look'||id==='bells';$('phK').hidden=!k;$('phone').classList.toggle('home',id==='home');$('phC').hidden=g||m||k||id==='msg';if(k){CREW.sig=LOOKS.sig=CHAT.sig='';$('phK').scrollTop=0;id==='crew'?drawCrew():id==='bells'?drawBells():drawLook();}$('phW').hidden=id!=='msg';if(id==='msg')MSG.dirty=true;snek.on=false;if(g){snek.og='';$('snM').textContent='';renderGameList();drawSnek();}if(m){if(!MAPV.set)mapWhole();drawBigMap();}}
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

