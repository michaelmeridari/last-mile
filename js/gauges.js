/* ================= gauges =================
   What sits behind the bars: eight sets, bought at any garage, old clocks and modern screens. Each one is a face drawn
   on dashC (512 by 256 in its own units, twice that in real dots), a housing built round it, and for the old ones real
   needles that move every frame. GAUGE.on is what's fitted, GAUGE.own what you've bought. */
const GAUGES=[
  {id:'courier',n:'Courier screen',s:'The one it came with',p:0,modern:true},
  {id:'twin',n:'Twin clocks',s:'Black faces, chrome rims, 1968',p:95,face:'#15161a',ink:'#f2efe6',needle:0xf4f1e8,cap:0x1a1a1c,red:'#d8382e',rim:'chrome',cup:0xb9bec4,lit:[1,.80,.52],dials:[[118,128,112],[394,128,112]]},
  {id:'cream',n:'Cream and chrome',s:'One big clock, one real clock, 1949',p:120,face:'#efe3c4',ink:'#3a2a1c',needle:0x8a1f1a,cap:0xc9a45a,red:'#a8322a',rim:'chrome',cup:0x23201e,lit:[1,.74,.42],plate:true,serif:true,dials:[[256,128,120],[62,150,50],[450,150,50]]},
  {id:'green',n:'Seventies green',s:'Rubber cups and an orange needle, 1974',p:85,face:'#0f4a3c',ink:'#dff5d8',needle:0xff7a2a,cap:0x101214,red:'#ff5a3a',rim:'black',cup:0x1b1c1f,lit:[.62,1,.74],dials:[[118,128,112],[394,128,112]]},
  {id:'cafe',n:'Café racer',s:'White faces, and the revs matter most',p:130,face:'#f6f5f0',ink:'#17181b',needle:0xd8241c,cap:0x17181b,red:'#d8241c',rim:'brass',cup:0x9a7a3a,lit:[1,.90,.76],dials:[[92,146,88],[366,128,122]]},
  {id:'lcd',n:'Eighties LCD',s:'The future, as seen from 1985',p:70,modern:true},
  {id:'race',n:'Race screen',s:'Gear in the middle, revs all round it',p:150,modern:true},
  {id:'glass',n:'Colour touchscreen',s:'Bright, round and very pleased with itself',p:180,modern:true},...NVGAUGES,...DMGAUGES,...YUGAUGES];   /* nvkit.js, dmkit.js, yu/yukit.js */
const GAUGE={per:{},on:0,own:[0],q:null,rev:0,spd:0,sets:[],mat:null};
try{const o=JSON.parse(localStorage.getItem('lm-gauges')||'null');if(o&&o.clk===0)GAUGE.clk=false;if(o&&Array.isArray(o.own)){GAUGE.own=GAUGES.map((g,i)=>i).filter(i=>!i||o.own.includes(GAUGES[i].id));const k=GAUGES.findIndex(g=>g.id===o.on);GAUGE.on=GAUGE.own.includes(k)?k:0;if(o.per&&typeof o.per==='object')for(const b in o.per){const i=GAUGES.findIndex(g=>g.id===o.per[b]);if(i>=0&&GAUGE.own.includes(i))GAUGE.per[b.slice(0,20)]=i;}}}catch(_){}
const gaugeKeep=()=>{try{localStorage.setItem('lm-gauges',JSON.stringify({clk:GAUGE.clk===false?0:1,on:GAUGES[GAUGE.on].id,own:GAUGE.own.map(i=>GAUGES[i].id),per:Object.fromEntries(Object.entries(GAUGE.per).map(([b,i])=>[b,GAUGES[i].id]))}));}catch(_){}};
const A0=-Math.PI*1.25,ASW=Math.PI*1.5;            /* needles start bottom left and sweep three quarters of the way round */
const speedoMax=()=>Math.max(UNIT.mph?140:220,Math.ceil(BT.top*3.6*uF()/20)*20+20);

/* ---------- small things every face needs ---------- */
const gF=(D,w,sz,serif)=>{D.font=w+' '+sz+'px '+(serif?'Georgia, "Times New Roman", serif':'Rubik, sans-serif');};
function gText(D,s,x,y,sz,c,o){o=o||{};gF(D,o.w||'700',sz,o.serif);D.fillStyle=c;D.textAlign=o.al||'center';D.textBaseline='middle';D.fillText(s,x,y);D.textBaseline='alphabetic';}
/* no limit: the white disc with a stripe through it */
function gSign(D,x,y,r,lim,hot){if(!lim){D.save();D.fillStyle='#fff';D.strokeStyle='#16181c';D.lineWidth=r*.07;D.beginPath();D.arc(x,y,r*.95,0,7);D.fill();D.stroke();D.clip();D.lineWidth=r*.36;D.beginPath();D.moveTo(x-r*.8,y+r*.8);D.lineTo(x+r*.8,y-r*.8);D.stroke();D.restore();return;}
  D.fillStyle='#d8282a';D.beginPath();D.arc(x,y,r,0,7);D.fill();D.fillStyle=hot?'#ffe08a':'#fff';D.beginPath();D.arc(x,y,r*.75,0,7);D.fill();gText(D,lim,x,y+r*.06,r*(lim>99?.66:.82),'#111',{w:'900'});}
function gLamp(D,x,y,k,c){D.save();D.translate(x,y);D.scale(k,k);D.strokeStyle=D.fillStyle=c;D.lineWidth=5;D.beginPath();D.arc(7,0,17,-Math.PI/2,Math.PI/2);D.closePath();W.light===2?D.stroke():D.fill();for(let i=0;i<4;i++){const q=-13+i*8.6;D.beginPath();D.moveTo(-3,q);D.lineTo(-23,q+(W.light===1?0:6));D.stroke();}D.restore();}
const lampCol=off=>W.light===2?off:W.light?'#4a9dff':'#5fe08a';
function gArrow(D,x,y,s,k,c){D.fillStyle=c;D.beginPath();for(const[a,b]of[[24,0],[0,-17],[0,-8],[-20,-8],[-20,8],[0,8],[0,17]])D.lineTo(x+s*a*k,y+b*k);D.closePath();D.fill();}
const blinkOn=s=>W.ind===s&&(FX.time.value*1.45)%1<.5;
function gCrate(D,x,y,k,off,ink){const on=bikeLoaded(),c=on?(P.job.cond>70?'#4fd08a':P.job.cond>40?'#ffb83a':'#ff5a4a'):off;D.save();D.translate(x,y);D.scale(k,k);D.strokeStyle=D.fillStyle=c;D.lineWidth=4;D.beginPath();D.moveTo(-22,-11);D.lineTo(-16,13);D.lineTo(16,13);D.lineTo(22,-11);D.stroke();if(on)D.fillRect(-11,-13,22,20);D.restore();if(on&&ink)gText(D,Math.round(P.job.cond)+'%',x,y+23*k+6,17*k+3,ink);}
function gEngine(D,x,y){const d=P.dmg;if(!(d>=35&&(d<65||(FX.time.value*2)%1<.6)))return;const c=d>=65?'#ff4a3a':'#ffb347';D.strokeStyle=D.fillStyle=c;D.lineWidth=4;D.strokeRect(x-15,y-9,28,19);D.fillRect(x-8,y-16,14,5);D.fillRect(x+13,y-4,7,10);D.fillRect(x-22,y-3,6,9);D.fillRect(x-1.5,y-5,4,8);D.fillRect(x-1.5,y+5,4,3);}
/* the time can be left off (GAUGE.clk, a tick at the top of the gauges menu) */
const gTime=q=>GAUGE.clk===false?'':String(q.hh).padStart(2,'0')+':'+String(q.mm).padStart(2,'0');
/* a round face. o: max, big (a number every), small (a tick every), red (from), fmt, k (size of the numbers) */
function gDial(D,S,x,y,r,o){
  const g=D.createRadialGradient(x-r*.2,y-r*.3,r*.1,x,y,r);g.addColorStop(0,S.face);g.addColorStop(.78,S.face);g.addColorStop(1,gShade(S.face,.72));D.fillStyle=g;D.beginPath();D.arc(x,y,r,0,7);D.fill();
  const at=v=>A0+ASW*v/o.max,R=r*.93;
  if(o.red!==undefined){D.strokeStyle=S.red;D.lineWidth=r*.07;D.beginPath();D.arc(x,y,R-r*.035,at(o.red),at(o.max));D.stroke();}
  D.strokeStyle=S.ink;for(let v=0;v<=o.max+1e-6;v+=o.small){const a=at(v),b=Math.abs(v/o.big-Math.round(v/o.big))<1e-6,l=b?r*.16:r*.08;D.lineWidth=b?r*.032:r*.016;D.beginPath();D.moveTo(x+Math.cos(a)*R,y+Math.sin(a)*R);D.lineTo(x+Math.cos(a)*(R-l),y+Math.sin(a)*(R-l));D.stroke();
    if(b){const q=R-r*.31;gText(D,o.fmt?o.fmt(v):Math.round(v),x+Math.cos(a)*q,y+Math.sin(a)*q,r*(o.k||.185),S.ink,{serif:S.serif});}}}
const gShade=(h,k)=>{const n=parseInt(h.slice(1),16);return'rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.round(v*k)).join()+')';};
function gGlass(D,x,y,r){D.save();D.beginPath();D.arc(x,y,r,0,7);D.clip();const g=D.createLinearGradient(x-r,y-r,x+r*.2,y+r*.3);g.addColorStop(0,'rgba(255,255,255,.17)');g.addColorStop(1,'rgba(255,255,255,0)');D.fillStyle=g;D.beginPath();D.ellipse(x-r*.12,y-r*.62,r*.95,r*.55,-.25,0,7);D.fill();D.restore();}
/* a number in a little window, like a mileometer */
function gWindow(D,s,x,y,w,h){if(s==='')return;D.fillStyle='#0c0c0e';D.fillRect(x-w/2,y-h/2,w,h);D.strokeStyle='rgba(150,150,150,.6)';D.lineWidth=2;D.strokeRect(x-w/2,y-h/2,w,h);gText(D,s,x,y+1,h*.8,'#f4f0e4');}
function gJewel(D,x,y,r,c,on){D.fillStyle='#8f959b';D.beginPath();D.arc(x,y,r+3,0,7);D.fill();D.fillStyle=on?c:gShade(c,.24);D.beginPath();D.arc(x,y,r,0,7);D.fill();if(on){D.fillStyle='rgba(255,255,255,.6)';D.beginPath();D.arc(x-r*.3,y-r*.35,r*.3,0,7);D.fill();}}
/* a small needle that hardly moves can just be drawn */
function gHand(D,x,y,a,l,w,c){D.strokeStyle=c;D.lineWidth=w;D.lineCap='round';D.beginPath();D.moveTo(x-Math.cos(a)*l*.18,y-Math.sin(a)*l*.18);D.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);D.stroke();D.lineCap='butt';}
const gHex=c=>'#'+c.toString(16).padStart(6,'0');

/* ---------- the faces ---------- */
const _gStat={};   /* the parts of the old faces that never change, drawn once */
function gStatic(S,max){const k=S.id+max+uName();if(_gStat[k])return _gStat[k];const c=document.createElement('canvas');c.width=1024;c.height=512;const D=c.getContext('2d');D.scale(2,2);
  if(S.plate){const g=D.createLinearGradient(0,40,0,256);g.addColorStop(0,S.pl?S.pl[0]:'#34302c');g.addColorStop(1,S.pl?S.pl[1]:'#191715');D.fillStyle=g;gRound(D,4,78,504,132,60);D.fill();}
  const[a,b,d]=S.dials;gDial(D,S,...a,{max:max,big:S.id==='cream'?20:a[2]<100?40:20,small:a[2]<100?20:S.id==='cream'?5:10,k:a[2]<100?.2:.19,fmt:v=>v%40&&a[2]>=100?'':Math.round(v)});
  if(d){gDial(D,S,...b,{max:4,big:2,small:1,k:.34,fmt:v=>['E','','½','','F'][v]});   /* the clock */
    const[x,y,r]=d;D.fillStyle=S.face;D.beginPath();D.arc(x,y,r,0,7);D.fill();for(let i=0;i<12;i++){const q=i/6*Math.PI,l=i%3?r*.1:r*.2;D.strokeStyle=S.ink;D.lineWidth=i%3?2:4;D.beginPath();D.moveTo(x+Math.cos(q)*r*.92,y+Math.sin(q)*r*.92);D.lineTo(x+Math.cos(q)*(r*.92-l),y+Math.sin(q)*(r*.92-l));D.stroke();}
    gText(D,'FUEL',b[0],b[1]+b[2]*.74,9.5,S.ink,{serif:1});}
  else if(S.alt)gDial(D,S,...b,{max:S.alt,big:S.alt>1500?400:200,small:S.alt>1500?100:50,k:.165});
  else{gDial(D,S,...b,{max:9,big:1,small:b[2]>115?.2:.5,red:7.4,k:.2});gText(D,'x1000 RPM',b[0],b[1]-b[2]*.34,b[2]*.095,S.ink);}
  gText(D,uName(),a[0],a[1]-a[2]*.32,a[2]*.12,S.ink,{serif:S.serif,w:S.serif?'italic 700':'700'});
  if(S.id==='cream')gText(D,'Aldmoor',a[0],a[1]+a[2]*.30,a[2]*.115,S.ink,{serif:1,w:'italic 700'});
  {const d=NVDECO[S.id]||YUDECO[S.id];if(d)d(D,S);}   /* nvbikes.js, and below */
  return _gStat[k]=c;}
function gRound(D,x,y,w,h,r){D.beginPath();D.moveTo(x+r,y);D.arcTo(x+w,y,x+w,y+h,r);D.arcTo(x+w,y+h,x,y+h,r);D.arcTo(x,y+h,x,y,r);D.arcTo(x,y,x+w,y,r);D.closePath();}
const OLD=(D,S,q,flat)=>{const max=q.max||speedoMax(),[a,b,d]=S.dials,hot=q.hot,at=v=>A0+ASW*v/max;D.clearRect(0,0,512,256);D.drawImage(gStatic(S,max),0,0,512,256);
  /* the limiter is a brass tab on the rim of the speedometer */
  if(P.limiter&&P.limiter*uF()<=max){const t=at(P.limiter*uF()),R=a[2]*.95;D.fillStyle='#3fd07a';D.beginPath();D.moveTo(a[0]+Math.cos(t)*R*.86,a[1]+Math.sin(t)*R*.86);for(const s of[-.06,.06])D.lineTo(a[0]+Math.cos(t+s)*R,a[1]+Math.sin(t+s)*R);D.fill();}
  const fa=v=>A0+ASW*v;
  if(d){gHand(D,b[0],b[1],fa(P.fuel/100),b[2]*.72,3.5,P.fuel<20?'#d8382e':gHex(S.needle));D.fillStyle=gHex(S.cap);D.beginPath();D.arc(b[0],b[1],5,0,7);D.fill();
    gHand(D,d[0],d[1],(q.hh%12+q.mm/60)/6*Math.PI-Math.PI/2,d[2]*.46,4.5,S.ink);gHand(D,d[0],d[1],q.mm/30*Math.PI-Math.PI/2,d[2]*.76,3,S.ink);D.fillStyle=gHex(S.cap);D.beginPath();D.arc(d[0],d[1],4,0,7);D.fill();gGlass(D,...b);gGlass(D,...d);
    gWindow(D,q.rev?'R':q.gear,a[0],a[1]+a[2]*.62,30,28);
    gSign(D,46,46,36,q.lim,hot);D.fillStyle='#24211e';D.beginPath();D.arc(466,46,36,0,7);D.fill();D.strokeStyle='#a9afb5';D.lineWidth=4;D.beginPath();D.arc(466,46,34,0,7);D.stroke();gCrate(D,466,bikeLoaded()?36:46,.85,'#77706a',null);if(bikeLoaded())gText(D,Math.round(P.job.cond)+'%',466,64,19,'#fff');
    gJewel(D,121,96,8,'#5fe08a',blinkOn(-1));gJewel(D,391,96,8,'#5fe08a',blinkOn(1));gJewel(D,136,216,7,'#4a9dff',W.light===1);gJewel(D,376,216,7,'#ffb347',P.dmg>=35);}
  else{const[bx,by,br]=b,fy=by+br*.56,fr=br*.30,big=br>115;
    gWindow(D,gTime(q),a[0],a[1]+a[2]*.60,a[2]*.62,a[2]*.24);
    if(S.alt)gWindow(D,Math.round(q.alt??P.pos.y)+' m',bx,by-br*.36,br*.80,br*.25);
    /* fuel, in the bottom of the rev counter; the gear just above the middle of it */
    D.strokeStyle=S.ink;D.lineWidth=3;D.beginPath();D.arc(bx,fy+fr*.35,fr,Math.PI*1.12,Math.PI*1.88);D.stroke();D.strokeStyle=S.red;D.lineWidth=5;D.beginPath();D.arc(bx,fy+fr*.35,fr,Math.PI*1.12,Math.PI*1.27);D.stroke();gText(D,'E',bx-fr*1.22,fy+fr*.18,br*.13,S.ink);gText(D,'F',bx+fr*1.22,fy+fr*.18,br*.13,S.ink);
    gHand(D,bx,fy+fr*.35,Math.PI*(1.12+.76*P.fuel/100),fr*.86,3.5,P.fuel<20?'#ff4a3a':gHex(S.needle));
    /* between the two: the sign, the lights and what you're carrying */
    const m=big?212:256;gSign(D,m,34,30,q.lim,hot);gWindow(D,q.rev?'R':q.gear,m,88,30,34);gJewel(D,m-11,122,7,'#5fe08a',blinkOn(-1));gJewel(D,m+11,122,7,'#5fe08a',blinkOn(1));gJewel(D,m-11,147,7,'#4a9dff',W.light===1);gJewel(D,m+11,147,7,'#ffb347',P.dmg>=35);gCrate(D,m,186,.95,'#7a8086',null);if(bikeLoaded())gText(D,Math.round(P.job.cond)+'%',m,216,19,'#fff');}
  if(flat){gHand(D,a[0],a[1],at(Math.min(q.kmh,max)),a[2]*.8,5,gHex(S.needle));if(!d)gHand(D,b[0],b[1],A0+ASW*(S.alt?clamp((q.alt??P.pos.y)/S.alt,0,1):q.rpm),b[2]*.8,5,gHex(S.needle));for(const p of d?[a]:[a,b]){D.fillStyle=gHex(S.cap);D.beginPath();D.arc(p[0],p[1],p[2]*.09,0,7);D.fill();}}
  gGlass(D,...a);if(!d)gGlass(D,...b);};
/* seven segments, for the LCD */
const SEG7=[0x3f,6,0x5b,0x4f,0x66,0x6d,0x7d,7,0x7f,0x6f];
function gSeg(D,s,x,y,h,on,off){const w=h*.52,t=h*.12;for(const ch of s){if(ch===':'){D.fillStyle=on;for(const q of[.32,.68])D.fillRect(x,y+h*q-t/2,t,t);x+=t*2.4;continue;}const m=ch==='R'?0x77:ch===' '?0:SEG7[+ch];
  [[t*.7,0,w-t*1.4,t],[w-t,t*.6,t,h/2-t],[w-t,h/2+t*.4,t,h/2-t],[t*.7,h-t,w-t*1.4,t],[0,h/2+t*.4,t,h/2-t],[0,t*.6,t,h/2-t],[t*.7,h/2-t/2,w-t*1.4,t]].forEach(([a,b,c,d],i)=>{D.fillStyle=m>>i&1?on:off;D.fillRect(x+a+(h-b-d/2)*.08,y+b,c,d);});x+=w+t*1.3;}return x;}
const FACES={
  courier(D,q){const F=(w,sz)=>w+' '+sz+'px Rubik, sans-serif';
    D.fillStyle='#05070d';D.fillRect(0,0,512,256);D.strokeStyle='#1c2433';D.lineWidth=4;D.strokeRect(2,2,508,252);
    const segs=32;for(let i=0;i<segs;i++){D.fillStyle=i<q.bar*segs?(i>26?'#ff5a5a':'#5fe3ff'):'#1c2433';D.fillRect(20+i*14.8,16,10,16);}
    D.textAlign='center';D.fillStyle=q.hot?'#ff6a5a':'#fff';D.font=F('italic 900',118);D.fillText(q.kmh,190,152);
    D.fillStyle=q.rev?'#ff5fa8':'#ffb347';D.font=F('italic 900',52);D.fillText(q.rev?'R':q.gear,330,100);
    D.fillStyle='#5fe3ff';D.font=F('700',28);D.fillText(uName(),330,152);gSign(D,446,92,44,q.lim);
    D.textAlign='center';D.font=F('800',25);D.fillStyle=P.limiter?'#7cf2a0':'#6a7488';D.fillText(P.limiter?'LIM '+uSpd(P.limiter):'LIM OFF',446,166);
    gLamp(D,45,72,1,lampCol('#39435a'));
    if(W.ind&&blinkOn(W.ind)){const s=W.ind,x=s<0?30:482;D.fillStyle='#05070d';D.fillRect(x-28,6,56,40);gArrow(D,x,25,s,1,'#4aff7a');}
    D.textAlign='left';D.fillStyle='#fff';D.font=F('italic 800',36);D.fillText(gTime(q),22,206);
    gCrate(D,162,195,1,'#4a5468');if(bikeLoaded())gText(D,Math.round(P.job.cond)+'%',192,199,20,P.job.cond>70?'#7cf2a0':P.job.cond>40?'#ffd36a':'#ff6a5a',{al:'left',w:'800'});
    D.textAlign='right';D.font=F('700',28);D.fillStyle=radio.st>=0?'#5fe3ff':'#6a7488';D.fillText(radioLabel(),490,206);
    D.textAlign='left';D.font=F('800',22);D.fillStyle=P.fuel<20?'#ff5a5a':'#ffb347';D.fillText('FUEL',18,243);
    D.fillStyle='#1c2433';D.fillRect(88,226,322,16);D.fillStyle=P.fuel<20?'#ff5a5a':'#ffb347';D.fillRect(88,226,322*P.fuel/100,16);
    D.textAlign='right';D.fillText(Math.round(P.fuel)+'%',490,240);gEngine(D,296,180);},
  lcd(D,q){const on='#1d2a22',off='rgba(29,42,34,.08)';D.fillStyle='#17181b';D.fillRect(0,0,512,256);const g=D.createLinearGradient(0,14,0,242);g.addColorStop(0,'#a9bf9a');g.addColorStop(1,'#93ab88');D.fillStyle=g;D.fillRect(14,14,484,228);
    /* the revs climb like a hill */
    for(let i=0;i<30;i++){const h=16+i*1.55;D.fillStyle=i<q.rpm*30?(i>24?'#a02a1e':on):off;D.fillRect(28+i*11.6,76-h,8.6,h);}
    gSeg(D,String(q.kmh).padStart(3,' '),28,92,100,on,off);gText(D,uName(),246,182,24,on,{al:'left',w:'800'});gText(D,'GEAR',262,102,15,on,{al:'left',w:'800'});gSeg(D,String(q.rev?'R':q.gear),266,114,48,on,off);
    gSeg(D,gTime(q),28,206,27,on,off);gSign(D,444,64,38,q.lim,q.hot);gText(D,P.limiter?'LIM '+uSpd(P.limiter):'LIM OFF',444,122,20,P.limiter?on:'rgba(29,42,34,.4)',{w:'800'});
    if(blinkOn(-1))gArrow(D,338,120,-1,.8,on);if(blinkOn(1))gArrow(D,378,120,1,.8,on);if(W.light!==2)gLamp(D,356,160,.8,on);
    gCrate(D,410,160,.8,off.replace('.08','.25'));if(bikeLoaded())gText(D,Math.round(P.job.cond)+'%',433,162,20,on,{al:'left',w:'800'});
    gText(D,radioLabel(),484,192,19,on,{al:'right'});gText(D,'F',150,220,20,on,{w:'900'});for(let i=0;i<20;i++){D.fillStyle=i<P.fuel/5?(P.fuel<20?'#a02a1e':on):off;D.fillRect(166+i*16,210,12,20);}gEngine(D,320,182);},
  race(D,q){D.fillStyle='#08080a';D.fillRect(0,0,512,256);
    /* shift lights, then the revs as an arch over the gear */
    for(let i=0;i<10;i++){const f=q.rpm>.62+i*.03;D.fillStyle=f?i<4?'#3fe07a':i<8?'#ffd23a':'#ff3a3a':'#202126';D.beginPath();D.arc(112+i*32,18,9,0,7);D.fill();}
    const x=256,y=196,R=140;D.lineWidth=26;for(let i=0;i<40;i++){const a=Math.PI*(1+i/40),b=a+Math.PI/40*.72;D.strokeStyle=i<q.rpm*40?i>32?'#ff3a3a':'#ffd23a':'#1d1e23';D.beginPath();D.arc(x,y,R,a,b);D.stroke();}
    gText(D,q.rev?'R':q.gear,x,y-54,124,q.rev?'#ff5fa8':'#fff',{w:'italic 900'});
    gText(D,q.kmh,x,y+32,62,q.hot?'#ff5a4a':'#ffd23a',{w:'italic 900'});gText(D,uName(),x+82,y+38,20,'#9a9ca4');
    gSign(D,52,66,38,q.lim);gText(D,P.limiter?'LIM '+uSpd(P.limiter):'LIM OFF',52,122,20,P.limiter?'#7cf2a0':'#6a6c74',{w:'800'});gText(D,gTime(q),54,226,30,'#fff',{w:'800'});if(W.light!==2)gLamp(D,52,170,1,lampCol('#444'));
    if(blinkOn(-1))gArrow(D,126,226,-1,1,'#4aff7a');if(blinkOn(1))gArrow(D,390,226,1,1,'#4aff7a');
    D.fillStyle='#1d1e23';D.fillRect(446,44,40,130);D.fillStyle=P.fuel<20?'#ff3a3a':'#3fb4ff';D.fillRect(446,174-1.3*P.fuel,40,1.3*P.fuel);gText(D,'FUEL',466,190,17,'#9a9ca4',{w:'800'});gCrate(D,464,216,.8,'#33343a','#fff');gEngine(D,138,176);},
  glass(D,q){const g=D.createLinearGradient(0,0,0,256);g.addColorStop(0,'#f7f9fc');g.addColorStop(1,'#dfe6ef');D.fillStyle=g;D.fillRect(0,0,512,256);const I='#1b2536',M='#5d6a80',x=186,y=128,R=98,hot=q.hot;
    D.lineCap='round';D.lineWidth=18;D.strokeStyle='#cdd6e2';D.beginPath();D.arc(x,y,R,A0,A0+ASW);D.stroke();const c=D.createLinearGradient(x-R,0,x+R,0);c.addColorStop(0,'#2fb7c4');c.addColorStop(1,hot?'#e0352c':'#7a4ae0');D.strokeStyle=c;D.beginPath();D.arc(x,y,R,A0,A0+Math.max(.01,ASW*q.rpm));D.stroke();D.lineCap='butt';
    gText(D,q.kmh,x,y-2,84,hot?'#d0271f':I,{w:'800'});gText(D,uName(),x,y+46,20,M);D.fillStyle='#1b2536';gRound(D,x-22,y+70,44,40,12);D.fill();gText(D,q.rev?'R':q.gear,x,y+91,30,'#fff',{w:'800'});
    if(blinkOn(-1))gArrow(D,40,34,-1,1,'#18a558');if(blinkOn(1))gArrow(D,332,34,1,1,'#18a558');if(W.light!==2)gLamp(D,38,214,.9,W.light?'#1f6fe0':'#18a558');
    D.fillStyle='#fff';gRound(D,350,10,152,236,16);D.fill();gSign(D,392,52,32,q.lim);gText(D,P.limiter?uSpd(P.limiter):'Off',462,46,25,P.limiter?'#128a48':M,{w:'800'});gText(D,'limiter',462,68,15,M);
    gText(D,gTime(q),426,112,34,I,{w:'800'});gText(D,radioLabel(),426,144,18,radio.st>=0?'#7a4ae0':M);
    D.fillStyle='#dfe6ef';gRound(D,364,162,124,18,9);D.fill();D.fillStyle=P.fuel<20?'#e0352c':'#2fb7c4';gRound(D,364,162,Math.max(18,1.24*P.fuel),18,9);D.fill();gText(D,'Fuel '+Math.round(P.fuel)+'%',364,196,17,I,{al:'left'});
    gCrate(D,390,224,.7,'#b9c4d2');if(bikeLoaded())gText(D,Math.round(P.job.cond)+'%',412,226,18,I,{al:'left',w:'800'});gEngine(D,316,214);}};
/* ---- Yunhai's: what's painted on the three with needles, and the screen ---- */
const _yuIn=(D,x,y,r,f)=>{D.save();D.beginPath();D.arc(x,y,r,0,7);D.clip();f();D.restore();};
const YUDECO={
  /* a crackle, like good glaze has: cracks that wander, each leaving the one before it; and four curls of cloud round the middle */
  celadon(D,S){for(const[k,[x,y,R]]of S.dials.entries())_yuIn(D,x,y,R*.97,()=>{const r=mulberry(31+k*7);D.lineCap='round';const go=(a,b,q,l,d)=>{D.strokeStyle='rgba(74,104,84,'+(.34-.07*d)+')';D.lineWidth=R*(.0085-.0016*d);D.beginPath();D.moveTo(a,b);for(let i=0;i<l;i++){q+=(r()-.5)*.62;a+=Math.cos(q)*R*.075;b+=Math.sin(q)*R*.075;D.lineTo(a,b);if(d<2&&r()<.30)L.push([a,b,q+(r()<.5?1.35:-1.35),4+r()*8,d+1]);}D.stroke();},L=[];for(let i=0;i<13;i++){const a=i/13*6.2832+r()*.3;L.push([x+Math.cos(a)*R*.98,y+Math.sin(a)*R*.98,a+Math.PI+(r()-.5)*.9,14,0]);}while(L.length)go(...L.shift());
      D.strokeStyle='#3f7a68';D.lineWidth=R*.020;for(const a of[-.55,.55,Math.PI-.55,Math.PI+.55]){const X=x+Math.cos(a)*R*.31,Y=y+Math.sin(a)*R*.27,s=Math.cos(a)>0?1:-1;D.beginPath();for(let i=0;i<=22;i++){const q=i/22*4.9,w=R*(.014+.0145*q);D.lineTo(X+s*Math.cos(q)*w,Y+Math.sin(q)*w*.8);}D.lineTo(X+s*R*.19,Y+R*.030);D.stroke();}
      D.lineWidth=R*.014;for(const q of[.955,.925]){D.beginPath();D.arc(x,y,R*q,0,7);D.stroke();}});},
  /* a ring of square fret in gold, and a peony of circles inside it */
  lacquer(D,S){const[x,y,R]=S.dials[0],G='#d8a94a',n=22;D.strokeStyle=G;D.lineWidth=R*.014;for(const q of[.545,.425]){D.beginPath();D.arc(x,y,R*q,0,7);D.stroke();}
    const at=(a,q)=>[x+Math.cos(a)*R*q,y+Math.sin(a)*R*q];for(let i=0;i<n;i++){const a=i/n*6.2832,w=6.2832/n;D.beginPath();for(const[u,v]of[[.06,.445],[.06,.525],[.80,.525],[.80,.465],[.34,.465],[.34,.498],[.58,.498]])D.lineTo(...at(a+u*w,v));D.stroke();}
    D.globalAlpha=.55;D.lineWidth=R*.011;for(let i=0;i<8;i++){const a=i/8*6.2832;D.beginPath();D.arc(...at(a,.20),R*.155,0,7);D.stroke();}D.globalAlpha=1;
    for(const[a,b,r]of S.dials.slice(1)){D.strokeStyle=G;D.lineWidth=2;D.beginPath();D.arc(a,b,r*.96,0,7);D.stroke();}},
  /* rows of stone peaks standing in mist, the nearer the darker, a bird or two, and a red seal */
  inkpeaks(D,S){for(const[k,[x,y,R]]of S.dials.entries()){_yuIn(D,x,y,R*.60,()=>{const r=mulberry(12+k*5);for(let j=0;j<3;j++)for(let i=0;i<5;i++){const X=x+R*((i-2)*.27+(r()-.5)*.16),w=R*(.075+r()*.06),h=R*(.62-.13*j)*(.55+r()*.5),Y=y+R*(.10+.13*j),g=D.createLinearGradient(0,Y-h,0,Y+R*.10),a=.15+.10*j;g.addColorStop(0,'rgba(44,62,66,'+a+')');g.addColorStop(1,'rgba(44,62,66,0)');D.fillStyle=g;D.beginPath();D.moveTo(X-w*1.1,Y+R*.1);D.bezierCurveTo(X-w,Y-h*.7,X-w*.6,Y-h,X,Y-h);D.bezierCurveTo(X+w*.7,Y-h,X+w*.8,Y-h*.6,X+w*1.2,Y+R*.1);D.fill();}
      D.strokeStyle='rgba(38,40,42,.6)';D.lineWidth=R*.012;for(const[a,b,s]of[[.26,-.34,1],[.35,-.29,.7]]){const X=x+(k?-1:1)*a*R,Y=y+b*R,w=R*.045*s;D.beginPath();D.moveTo(X-w,Y-w*.5);D.quadraticCurveTo(X-w*.4,Y-w*.7,X,Y);D.quadraticCurveTo(X+w*.4,Y-w*.7,X+w,Y-w*.5);D.stroke();}});
      if(!k){const s=R*.105,X=x+R*.40,Y=y+R*.20;D.fillStyle='#a8241f';gRound(D,X-s/2,Y-s/2,s,s,s*.18);D.fill();D.strokeStyle='#f3ead2';D.lineWidth=s*.09;D.beginPath();D.moveTo(X-s*.28,Y+s*.26);D.lineTo(X-s*.28,Y-s*.24);D.lineTo(X+s*.28,Y-s*.24);D.lineTo(X+s*.28,Y+s*.26);D.moveTo(X,Y-s*.24);D.lineTo(X,Y+s*.26);D.moveTo(X-s*.28,Y+s*.02);D.lineTo(X+s*.28,Y+s*.02);D.stroke();}
      D.strokeStyle='rgba(38,40,42,.75)';D.lineWidth=R*.016;D.beginPath();D.arc(x,y,R*.95,0,7);D.stroke();}}};
/* ten lanterns on a string across the street, lit one after another by the revs; roofs, windows and a wet road below */
FACES.lanterns=(D,q)=>{const hot=q.hot,I='#ffe9c4',M='#b79a86';let g=D.createLinearGradient(0,0,0,256);g.addColorStop(0,'#0d1226');g.addColorStop(.62,'#2a1a34');g.addColorStop(1,'#120d1a');D.fillStyle=g;D.fillRect(0,0,512,256);
  D.fillStyle='#17101e';D.beginPath();D.moveTo(0,152);for(const[a,b]of[[34,128],[78,150],[78,166],[92,166],[128,142],[166,166],[346,166],[384,142],[420,166],[434,166],[434,150],[478,128],[512,152],[512,256],[0,256]])D.lineTo(a,b);D.fill();
  D.fillStyle='rgba(255,190,96,.55)';for(const x of[14,36,58,112,130,372,390,446,468,490])D.fillRect(x,172,9,13);
  D.strokeStyle='#5a4238';D.lineWidth=2;D.beginPath();for(let i=0;i<=24;i++){const u=i/24;D.lineTo(512*u,10+60*u*(1-u));}D.stroke();
  const on=q.rpm*10;for(let i=0;i<10;i++){const u=(i+.5)/10,x=512*u,y=34+60*u*(1-u),l=clamp(on-i,0,1),c=i>7?[255,92,52]:[255,168,64],w=13;if(l>.02){const h=D.createRadialGradient(x,y,2,x,y,32);h.addColorStop(0,'rgba('+c+','+.55*l+')');h.addColorStop(1,'rgba('+c+',0)');D.fillStyle=h;D.fillRect(x-32,y-32,64,64);}
    D.strokeStyle='#5a4238';D.beginPath();D.moveTo(x,y-24);D.lineTo(x,y-11);D.stroke();D.fillStyle='rgb('+[96,30,34].map((v,k)=>Math.round(lerp(v,c[k],l)))+')';D.beginPath();D.ellipse(x,y,w,11,0,0,7);D.fill();D.strokeStyle='rgba(60,14,16,.55)';D.lineWidth=1.5;for(const e of[.38,.78]){D.beginPath();D.ellipse(x,y,w*e,11,0,0,7);D.stroke();}D.fillStyle='#c89a3a';D.fillRect(x-5,y-13,10,3);D.fillRect(x-5,y+10,10,3);D.fillRect(x-1,y+13,2,8);}
  gText(D,q.kmh,256,124,86,hot?'#ff6a4a':I,{w:'800'});gText(D,uName(),256,170,18,M);
  D.fillStyle='rgba(142,31,34,.92)';gRound(D,166,88,40,48,6);D.fill();D.strokeStyle='#d8a94a';D.lineWidth=2;gRound(D,170,92,32,40,4);D.stroke();gText(D,q.rev?'R':q.gear,186,113,30,'#fff3d8',{w:'800'});
  gSign(D,52,104,33,q.lim,hot);gText(D,P.limiter?'LIM '+uSpd(P.limiter):'LIM OFF',118,104,16,P.limiter?'#8af0a8':M,{w:'800'});gText(D,gTime(q),452,96,34,I,{w:'800'});gText(D,radioLabel(),452,124,16,M);
  if(blinkOn(-1))gArrow(D,196,170,-1,.9,'#6af08a');if(blinkOn(1))gArrow(D,316,170,1,.9,'#6af08a');if(W.light!==2)gLamp(D,346,112,.8,lampCol('#554'));
  D.fillStyle='#0c0912';gRound(D,60,212,250,20,10);D.fill();{const w=2.5*P.fuel;if(w>1){D.save();gRound(D,60,212,250,20,10);D.clip();D.fillStyle=P.fuel<20?'#ff5a3a':'#f0a848';D.fillRect(60,212,w,20);D.restore();}}gText(D,'Fuel',34,223,16,M);gText(D,Math.round(P.fuel)+'%',332,223,17,I,{al:'left',w:'800'});
  gCrate(D,430,216,.85,'#4a3a44',I);if(bikeLoaded())gText(D,Math.round(P.job.cond)+'%',454,219,18,I,{al:'left',w:'800'});gEngine(D,394,222);};
function gFace(D,i,q,flat){const S=GAUGES[i];S.dials?OLD(D,S,q,flat):FACES[S.id](D,q);}
/* cracked glass once the bike's had a few knocks */
function gCracks(D){const d=P.dmg;if(d<50)return;D.save();D.globalCompositeOperation='source-atop';dashCracks(D);D.restore();}

/* ---------- the live one ---------- */
let _gAt=0;
function drawDash(q){GAUGE.q=q;q.rpm=GAUGE.rev;gFace(dctx,GAUGE.on,q);gCracks(dctx);dashT.needsUpdate=true;}
/* every frame: the needles. The old ones shiver a little, as they should */
function gaugeTick(dt){dt=Math.min(.1,dt||.016);const v=P.foot?0:Math.abs(P.v),g=Math.min(BT.gears,1+Math.floor(v/BT.gear)),run=P.foot||P.fuel<=0?0:Math.max(.125,Math.min(.97,v/(g*BT.gear)*.86));
  GAUGE.rev+=(run-GAUGE.rev)*Math.min(1,dt*9);GAUGE.spd+=(v*3.6*uF()-GAUGE.spd)*Math.min(1,dt*8);
  const S=GAUGES[GAUGE.on],t=FX.time.value,sh=(Math.sin(t*41)+Math.sin(t*67))*.0045*Math.min(1,v/12),n=FX.night.value*.92,mx=speedoMax();
  if(GAUGE.mat){if(S.lit)GAUGE.mat.color.setRGB(...S.lit.map(c=>lerp(1,c*.62,n)));else GAUGE.mat.color.setScalar(S.id==='glass'?lerp(.80,.42,n):S.id==='lcd'?lerp(.95,.55,n):1);}
  for(const s of GAUGE.sets){if(s.on!==GAUGE.on)gHouse(s,GAUGE.on);if(!s.hands)continue;s.hands[0].rotation.z=-(A0+ASW*(Math.min(GAUGE.spd,mx)/mx+sh));if(s.hands[1])s.hands[1].rotation.z=-(A0+ASW*(S.alt?clamp(P.pos.y/S.alt,0,1.02)+sh*.3:GAUGE.rev+sh*1.3));s.hm.color.setHex(S.needle).multiplyScalar(1-.35*n);}}

/* ---------- housings ---------- */
const gP=(x,y)=>[(x-256)/512*.3,(128-y)/256*.15],GM={};
const gMat=(k,c,sp,sh)=>GM[k]||(GM[k]=new THREE.MeshPhongMaterial({color:c,specular:sp,shininess:sh}));
const gRim=k=>k==='chrome'?gMat(k,0xaeb6be,0xffffff,90):k==='brass'?gMat(k,0xb08a3e,0xffe6a8,70):k==='wood'?gMat(k,0x6e4322,0x2a1a10,14):gMat('black',0x191a1d,0x333333,18);
function gHouse(s,i){s.on=i;const g=s.g,S=GAUGES[i];while(g.children.length){const c=g.children[0];g.remove(c);if(c.geometry)c.geometry.dispose();}s.hands=null;
  const add=(geo,mat,x,y,z,rx)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);if(rx)m.rotation.x=rx;g.add(m);return m;};
  add(new THREE.PlaneGeometry(.3,.15),s.mat,0,0,.001);g.scale.setScalar(S.dials?1.12:1);
  if(!S.dials){const k=S.id,bx=k==='courier'?s.grey:gMat(k,k==='glass'?0xc9d0d8:k==='lcd'?0x2b2c30:0x0f1012,k==='glass'?0xffffff:0x444444,40);
    add(new THREE.BoxGeometry(k==='courier'?.33:.318,k==='courier'?.18:.168,k==='glass'?.016:.03),bx,0,0,k==='glass'?-.010:-.017);
    if(k==='lcd'){add(new THREE.BoxGeometry(.33,.012,.05),bx,0,.088,.008);for(const q of[-1,1])add(new THREE.BoxGeometry(.012,.18,.03),bx,q*.159,0,0);}
    if(k==='race')add(new THREE.BoxGeometry(.31,.006,.045),bx,0,.084,.018,-.25);return;}
  const cup=gMat('cup'+S.id,S.cup,S.rim==='black'?0x222222:0xdddddd,S.rim==='black'?8:60),rim=gRim(S.rim);
  if(S.plate){const p=new THREE.Shape(),w=.1476,h=.0387;p.absarc(w-h,0,h,-Math.PI/2,Math.PI/2);p.absarc(-w+h,0,h,Math.PI/2,Math.PI*1.5);const m=add(new THREE.ExtrudeGeometry(p,{depth:.018,bevelEnabled:false,curveSegments:14}),cup,0,gP(0,144)[1],-.0205);m.userData.k=1;
    for(const q of[46,466]){const[a,b]=gP(q,46),R=36/512*.3;add(new THREE.CylinderGeometry(R,R,.008,24).rotateX(Math.PI/2),gRim('black'),a,b,-.0045);add(new THREE.CylinderGeometry(.004,.004,.05,6),gRim('chrome'),a,b-.03,-.008);}}
  s.hm=s.hm||new THREE.MeshBasicMaterial({color:S.needle});s.hands=[];
  S.dials.forEach(([x,y,r],k)=>{const[a,b]=gP(x,y),R=r/512*.3;add(new THREE.CylinderGeometry(R*1.04,R*.82,.042,28,1,true).rotateX(Math.PI/2),cup,a,b,-.020);add(new THREE.CircleGeometry(R*.82,24).rotateY(Math.PI),cup,a,b,-.041);
    add(new THREE.TorusGeometry(R*1.02,R*(S.rim==='black'?.075:.055),8,40),rim,a,b,.002);
    if(k<(S.plate?1:2)){const n=add(new THREE.BufferGeometry(),s.hm,a,b,.006),L=R*.80,w=R*.032;n.geometry.setAttribute('position',new THREE.Float32BufferAttribute([-L*.2,-w*1.3,0,L,-w*.35,0,L,w*.35,0,-L*.2,w*1.3,0],3));n.geometry.setIndex([0,1,2,0,2,3]);s.hands.push(n);
      add(new THREE.CylinderGeometry(R*.085,R*.10,.006,16).rotateX(Math.PI/2),gMat('cap'+S.id,S.cap,0x888888,40),a,b,.008);}});
  /* the sign, the lights and the rest are on a small dark plate between the clocks */
  if(!S.plate){const dk=gMat('black',0x191a1d,0x333333,18);add(new THREE.BoxGeometry(.036,.136,.012),dk,S.id==='cafe'||S.mid?gP(212,0)[0]:0,0,-.012);}
}
/* your mate's: the same housings with a face that's standing still, which is all you can make out from another bike */
const _gStill={};
function gStillMat(i){if(_gStill[i])return _gStill[i];const c=document.createElement('canvas');c.width=512;c.height=256;gFace(c.getContext('2d'),i,{kmh:0,lim:50,gear:1,rev:false,hh:10,mm:9,bar:.1,rpm:.13,max:220},true);const t=new THREE.CanvasTexture(c);return _gStill[i]=new THREE.MeshBasicMaterial({map:t,alphaTest:.5});}
function mateDash(g,i){const s=g.userData.set;if(!s||s.on===i)return;s.mat=gStillMat(i);gHouse(s,i);if(s.hands)for(const h of s.hands)h.visible=false;}
/* one for each bike that's yours, sharing the live face */
function makeDash(o){if(o.dash==='still'){const s={g:new THREE.Group(),mat:null,grey:o.grey,on:-1};s.g.userData.set=s;mateDash(s.g,0);return s.g;}
  if(!GAUGE.mat)GAUGE.mat=new THREE.MeshBasicMaterial({map:o.dash,alphaTest:.5});const s={g:new THREE.Group(),mat:GAUGE.mat,grey:o.grey,on:-1};gHouse(s,GAUGE.on);GAUGE.sets.push(s);return s.g;}

/* every bike keeps its own set, and an old one comes with clocks to match (rideBike in stable.js) */
const GAUGEFOR={lapwing:2,pippin:3,nightjar:1,firecrest:4,packhorse:2,wayfarer:2,corvane:6};
{const b=8+NVGAUGES.length+DMGAUGES.length;Object.assign(GAUGEFOR,{porter110:b,swallow:b,twoteas:b+1,ninepasses:b+2,ninepasses890:b+2});}   /* what each of Yunhai's comes with */
function gaugeSwap(from,to){if(from&&GAUGE.per[from]===undefined)GAUGE.per[from]=GAUGE.on;if(GAUGE.per[to]===undefined){const g=GAUGEFOR[to]||0;if(!GAUGE.own.includes(g))GAUGE.own.push(g);GAUGE.per[to]=g;}GAUGE.on=GAUGE.per[to];gaugeKeep();}
/* ---------- at the garage ---------- */
{const s=document.createElement('style');s.textContent=`.gg{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin-top:8px}.gg button{border:2px solid transparent;border-radius:14px;padding:8px;background:rgba(255,255,255,.06);color:#fff;font:700 15px Rubik,sans-serif;text-align:left;cursor:pointer;display:block}.gg button.on{border-color:#7cf2a0}.gg button:hover{background:rgba(255,255,255,.12)}.gg button:focus-visible{outline:2px solid #fff;outline-offset:1px}.gg button:disabled{cursor:default;color:#c4bfdc}.gg canvas{width:100%;display:block;border-radius:8px;background:#26213f}.gg .t{display:flex;justify-content:space-between;gap:8px;margin-top:7px}.gg .t b{color:var(--acc);white-space:nowrap}.gg .on .t b{color:#7cf2a0}.gg small{display:block;font-weight:400;font-size:13px;opacity:.85;margin-top:2px}.gg h3{grid-column:1/-1;margin:4px 0 -4px;font:italic 800 17px Rubik,sans-serif}`;document.head.appendChild(s);}
function gaugeMenu(msg,at){
  const pick=i=>()=>{const S=GAUGES[i];if(i===GAUGE.on)return;if(!GAUGE.own.includes(i)){if(P.cash<S.p)return;P.cash-=S.p;ledger(S.n+' gauges',-S.p);GAUGE.own.push(i);}GAUGE.on=i;GAUGE.per[FLEET[FLT.on].id]=i;gaugeKeep();sfx('gear-up',.6);if(GAUGE.q)drawDash(GAUGE.q);gaugeMenu(S.n+' fitted.',i);};
  const nv=[...NVGAUGES,...DMGAUGES,...YUGAUGES].map((g,i)=>i+8).filter(i=>GAUGE.own.includes(i)||(GAUGES[i].yu?ykHere():GAUGES[i].dm?dmHere():nvHere())),old=nv.filter(i=>!GAUGES[i].modern),order=[...old,1,2,3,4,0,5,6,7,...nv.filter(i=>GAUGES[i].modern)];openMenu('Gauges',order.map(i=>({label:GAUGES[i].n,act:pick(i)})));
  const J=$('jobs');J.innerHTML='';const H=document.createElement('div');H.className='tnh';const a=document.createElement('span'),b=document.createElement('b');a.setAttribute('role','status');a.textContent=msg||'What you buy stays yours. Swap back for nothing.';b.textContent='You have £'+Math.floor(P.cash).toLocaleString('en-GB');H.append(a,b);const ck=document.createElement('label'),cb=document.createElement('input');cb.type='checkbox';cb.checked=GAUGE.clk!==false;ck.style.cssText='display:flex;gap:8px;align-items:center;margin:8px 0 2px;cursor:pointer';cb.style.cssText='width:18px;height:18px;accent-color:var(--acc)';ck.append(cb,'Show the time on the gauges, whichever are fitted');cb.onchange=()=>{GAUGE.clk=cb.checked;gaugeKeep();if(GAUGE.q)drawDash(GAUGE.q);gaugeMenu(cb.checked?'The time\'s back on.':'No more time.');};
  const G=document.createElement('div');G.className='gg';const q={alt:640,kmh:UNIT.mph?42:68,lim:uLim(80),gear:3,rev:false,hh:10,mm:9,bar:.4,rpm:.62,max:UNIT.mph?140:220};
  order.forEach((i,k)=>{const S=GAUGES[i],on=i===GAUGE.on,own=GAUGE.own.includes(i);if(k===0||i===0){const h=document.createElement('h3');h.textContent=k?'Modern':'Old style';G.append(h);}
    const B=document.createElement('button'),c=document.createElement('canvas'),t=document.createElement('div'),n=document.createElement('span'),p=document.createElement('b'),s=document.createElement('small');B.type='button';if(on)B.className='on';c.width=512;c.height=256;gFace(c.getContext('2d'),i,q,true);
    t.className='t';n.textContent=(k+1)+'. '+S.n;p.textContent=on?'Fitted':own?'Fit it':'£'+S.p;s.textContent=S.s;t.append(n,p);B.append(c,t,s);B.disabled=!on&&!own&&P.cash<S.p;B.onclick=pick(i);G.append(B);if(at===i)setTimeout(()=>B.focus({preventScroll:true}),0);});
  J.append(H,ck,G);}
