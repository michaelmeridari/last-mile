/* ================= Pista Portamare: the go-karts above the town =================
   On the level ground at DMSITES.kart. Walk up to the desk, E, and you're on the grid with five locals and the lights coming on. No shift,
   no money: three laps, and the lap board. Two of you press E and you're in the same race.
   The locals are worked out from the race's start time and the shared clock, like the cars at Wethercote Park, so both riders see them in the
   same places; only the bumps you give them are your own. Your kart goes in the co-op message as a vehicle of kind 'k' (js/dmboat.js): where it
   is, which race, how far round and when it finished. X and Z in here are metres from the middle of the pad. */
const DMKT={X:DMSITES.kart.x,Z:DMSITES.kart.z,Y:DMSITES.kart.y,half:4,wall:6.4,laps:3,max:17.5,
  line:[[-50,62],[0,63],[60,63],[98,57],[114,33],[102,9],[74,4],[56,-14],[70,-36],[102,-43],[113,-64],[90,-80],[42,-77],[10,-54],[-10,-24],[-34,-16],[-49,-38],[-60,-68],[-92,-78],[-114,-56],[-110,-22],[-88,-2],[-72,15],[-82,36],[-77,55]],
  desk:[-110,60,0],park:[[-104.5,70.5],[-101.5,70.5],[-98.5,70.5],[-95.5,70.5]],col:[0x2f6fb0,0xe8a020,0x3f9a5a,0xb04a9a],
  who:[['Mamma Ida',0xf4f1e6,'#f4f1e6',1.035],['Don Gino',0x23262c,'#9aa0ac',.985],['Beppe the butcher',0xc4282a,'#ff6a5a',.97],['The postman',0xf0c23a,'#ffd84a',.955],['Marta',0x8a3cc8,'#c48aff',1.0]]};
const DMKA={ready:false,R:null,best:0,q:0,lap:0,laps:[],at:0,fin:0,t:0,said:-99,spot:null,K:[],bots:[],cheer:0};try{const v=+localStorage.getItem('lm-kart');if(v>=5&&v<=999)DMKA.best=v;}catch(_){}
/* the middle of the road, every metre or so: x, z, which way, how sharp */
const DMKL=(()=>{const cv=new THREE.CatmullRomCurve3(DMKT.line.map(p=>new THREE.Vector3(p[0],0,p[1])),true,'centripetal');cv.arcLengthDivisions=1200;const L=cv.getLength(),n=Math.round(L),A=cv.getSpacedPoints(n).slice(0,n).map(v=>({x:v.x,z:v.z}));let s0=0,bd=1e9;A.forEach((p,i)=>{const d=Math.hypot(p.x-16,p.z-63);if(d<bd){bd=d;s0=i;}});const P_=A.map((_,i)=>A[(i+s0)%n]);
  P_.forEach((p,i)=>{const a=P_[(i+n-1)%n],b=P_[(i+1)%n],l=Math.hypot(b.x-a.x,b.z-a.z);p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;});P_.forEach((p,i)=>{const a=P_[(i+n-4)%n],b=P_[(i+4)%n];p.k=(a.tx*b.tz-a.tz*b.tx)/(8*L/n);});return{P:P_,n,len:L,ds:L/n};})();
const dmkW=q=>((q%DMKL.len)+DMKL.len)%DMKL.len;
/* q metres past the line, lat metres to the right */
function dmkPt(q,lat,o){const u=dmkW(q)/DMKL.ds,i=Math.floor(u)%DMKL.n,j=(i+1)%DMKL.n,f=u-Math.floor(u),a=DMKL.P[i],b=DMKL.P[j],tx=lerp(a.tx,b.tx,f),tz=lerp(a.tz,b.tz,f);o=o||{};o.x=lerp(a.x,b.x,f)-tz*lat;o.z=lerp(a.z,b.z,f)+tx*lat;o.yaw=Math.atan2(-tx,-tz);o.k=lerp(a.k,b.k,f);o.tx=tx;o.tz=tz;return o;}
/* and the other way about, looking near where it was last time */
function dmkAt(x,z,near){let b=0,bd=1e9;const n=DMKL.n,c=near===undefined?-1:Math.round(dmkW(near)/DMKL.ds);for(let k=c<0?0:-30;k<(c<0?n:31);k++){const i=c<0?k:(c+k+n)%n,p=DMKL.P[i],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=i;}}const p=DMKL.P[b],al=(x-p.x)*p.tx+(z-p.z)*p.tz;return{q:dmkW(b*DMKL.ds+al),lat:-(x-p.x)*p.tz+(z-p.z)*p.tx,tx:p.tx,tz:p.tz,d:Math.sqrt(bd)};}
/* a lap by somebody who knows the way */
const DMKR=(()=>{const n=DMKL.n,ds=DMKL.ds,v=DMKL.P.map(p=>Math.min(16.6,Math.sqrt(11.5/Math.max(.004,Math.abs(p.k)))));for(let r=0;r<2;r++){for(let i=1;i<=n;i++)v[i%n]=Math.min(v[i%n],Math.sqrt(v[i-1]**2+2*4.6*ds));for(let i=n;i>0;i--)v[i-1]=Math.min(v[i-1],Math.sqrt(v[i%n]**2+2*8*ds));}
  const o=[0];let q=0,s=0;while(q<DMKL.len*(DMKT.laps+1.4)){const w=v[Math.floor(q/ds)%n];s=Math.min(w,s+.05*(5.6-s*.12));q+=Math.max(.2,s)*.05;o.push(q);}const T=q=>{let a=0,b=o.length-1;while(a<b-1){const m=(a+b)>>1;o[m]<q?a=m:b=m;}return(a+(q-o[a])/((o[b]-o[a])||1))*.05;};return{q:t=>{if(t<=0)return 0;const k=t/.05,i=Math.floor(k);return i>=o.length-1?o[o.length-1]:lerp(o[i],o[i+1],k-i);},T,lap:T(DMKL.len*2)-T(DMKL.len)};})();
const DMK_IDA=Math.round(DMKR.lap/1.045*10)/10;      /* the record on the board: Franca's mother's */
const DMK_GR=[0,1,4,5,6],DMK_GP=[2,3,7,8],dmkG=s=>3+s*4.2,dmkGL=s=>s%2?1.75:-1.75;
/* a race: when the lights go out, and how quick the locals are. Everything else follows */
const _dmkR=new Map();
const DMK_NOB=107;/* this pace means no locals: just whoever's in a kart */
function dmkRace(t0,pace){const key=Math.round(t0*20)+'|'+pace;let R=_dmkR.get(key);if(R)return R;const r=mulberry(Math.round(t0*20)%99991+17);for(let i=0;i<4;i++)r();
  const goal=DMKL.len*DMKT.laps,cars=(pace>=DMK_NOB?[]:DMKT.who).map((w,n)=>{const s=DMK_GR[[2,0,3,1,4][(n+Math.floor(t0))%5]],k=w[3]*(.985+.03*r())*pace/100,g=dmkG(s),f=[r()*6.28,r()*6.28,r()*6.28],raw=t=>t<=0?-g:DMKR.q(Math.max(0,t*k+(.5*(Math.sin(t*.17+f[0])-Math.sin(f[0]))+.25*(Math.sin(t*.41+f[1])-Math.sin(f[1])))*Math.min(1,t/6)))-g;let lo=20,hi=900;for(let i=0;i<40;i++){const m=(lo+hi)/2;raw(m)<goal?lo=m:hi=m;}return{n,s,f,fin:hi,q:t=>t<hi?raw(t):goal+(70-s*6)*(1-Math.exp(-(t-hi)/5))};});
  R={t0,pace,cars,key};_dmkR.set(key,R);if(_dmkR.size>6)_dmkR.delete(_dmkR.keys().next().value);return R;}
const dmkMe=()=>{const o=dmrdMine();return o&&o.k==='k'?o:null;},dmkNow=R=>TT()-R.t0;
/* the race that's on, mine or a mate's */
function dmkOn(){if(dmkMe()&&DMKA.R)return DMKA.R;for(const q of dmrdMates('k'))if(q.v.R)return q.v.R;return null;}
/* Franca's desk: with the locals, or without. Somebody who's just sat down in a race can be joined */
const dmkClose=()=>[...COOP.mates.values()].filter(m=>Math.hypot((m.s.foot?m.fx:m.x)-DMKT.X,(m.s.foot?m.fz:m.z)-DMKT.Z)<220).map(m=>m.name);
function dmkMenu(){const J=dmrdMates('k').find(q=>q.v.R&&!q.v.fin&&dmkNow(q.v.R)<25),N=dmkClose(),go=a=>()=>{closeBoard();dmkGo(a);},b=DMKA.best;if(J){dmkGo();return;}
  openMenu('Franca, Pista Portamare',[{label:'Race the locals',sub:N.length?'"Three laps. '+N[0]+' can press E at the desk as well, and you\'re all in together."':'"Three laps against five of them. They\'re not friends of mine, bump them."',act:go(false)},
    N.length?{label:'Just '+(N.length>1?'us':'me and '+N[0]),sub:'"No locals. I\'ll tell Mamma to sit down. She won\'t like it. '+N[0]+' presses E too, before the lights."',act:go(true)}:{label:'The track to myself',sub:'"Three laps and nobody to blame."'+(b?' Your best lap is '+b.toFixed(1):''),act:go(true)},
    {label:'Not now',sub:'"The karts aren\'t going anywhere. Well. They are, but they come back."',act:closeBoard}]);}
const dmkNewKart=i=>({i,x:DMKT.park[i][0],z:DMKT.park[i][1],yaw:Math.PI,v:0,vx:0,vz:0,st:0,wh:0,hit:0,sl:0});
DMKA.K=[0,1,2,3].map(dmkNewKart);DMKA.bots=DMKT.who.map((w,n)=>({n,x:0,z:0,yaw:0,v:0,lat:0,o:0,ov:0,back:0,wh:0,st:0,hit:0}));

/* ---------- getting in, and out ---------- */
function dmkGo(alone){const D=DMKA;if(P.job&&P.job.at==='hand'){toast('Put the parcel down first');return;}let seat=[0,1,2,3].find(i=>!dmrdTaken('k',i));if(seat===undefined)return;blackout(()=>{if(!P.foot)return;const M=dmrdMates('k').find(q=>q.v.R&&!q.v.fin&&dmkNow(q.v.R)<25),near=[...COOP.mates.values()].some(m=>Math.hypot((m.s.foot?m.fx:m.x)-DMKT.X,(m.s.foot?m.fz:m.z)-DMKT.Z)<220);seat=[0,1,2,3].find(i=>!dmrdTaken('k',i));if(seat===undefined)return;
    dmkLine(M?M.v.R:dmkRace(Math.round((TT()+(near?15:8))*20)/20,alone?DMK_NOB:dmkPace()),seat);if(!dmrdMine()&&!dmrdOn('k',seat))return;const o=dmrdMine();o.t=.9;DMKA.wait=near&&!M;});}
/* the locals ride to suit you: a shade slower than your best */
const dmkPace=()=>clamp(Math.round(DMKR.lap/((DMKA.best||DMKR.lap*1.16)*1.015)*100),70,106);
function dmkLine(R,seat){const D=DMKA,k=D.K[seat],s=DMK_GP[seat],p=dmkPt(-dmkG(s),dmkGL(s));D.R=R;Object.assign(k,{x:p.x,z:p.z,yaw:p.yaw,v:0,vx:0,vz:0,st:0,sl:0});Object.assign(D,{q:-dmkG(s),last:dmkW(-dmkG(s)),lap:0,laps:[],at:0,fin:0,pos:0,said2:0,beep:-9});for(const b of D.bots)b.o=b.ov=b.back=0;}
function dmkOut(){blackout(()=>{const o=dmkMe();if(!o)return;dmrdLeave();DMRD.land=null;const[x,z]=DMKT.desk;FT.x=DMKT.X+x+2;FT.z=DMKT.Z+z+4.6;FT.y=DMKT.Y;FT.yaw=.3;FT.pitch=0;});}
/* everybody in it, front to back: [name, colour, how far, finished at] */
function dmkOrder(R){const t=dmkNow(R),L=R.cars.map(c=>({n:DMKT.who[c.n][0],c:DMKT.who[c.n][2],q:c.q(t)-(DMKA.bots[c.n].back||0),f:t>c.fin?c.fin:0}));if(dmkMe()&&DMKA.R===R)L.push({n:COOP.name||'You',c:'#7cf2a0',q:DMKA.q,f:DMKA.fin,me:1});for(const q of dmrdMates('k'))if(q.v.R===R)L.push({n:q.m.name,c:'#5fe3ff',q:q.v.q,f:q.v.fin});return L.sort((a,b)=>(a.f||1e9)-(b.f||1e9)||b.q-a.q);}
const DMK_TH=['','1st','2nd','3rd','4th','5th','6th','7th','8th','9th'];

/* ---------- driving ---------- */
function dmkDrive(k,dt,live){const D=DMKA,R=D.R,t=R?dmkNow(R):0,on=live&&!phoneOpen,f=on&&(keys['w']||keys['arrowup'])?1:0,b=on&&(keys['s']||keys['arrowdown'])?1:0,s=on?(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0):0,hb=on&&keys[' ']?1:0;
  k.st+=(s-k.st)*Math.min(1,dt*(s?5.5:8));if(R&&t<0){k.v=k.vx=k.vz=0;return;}
  const at=dmkAt(DMKT_x(k),DMKT_z(k),D.last),off=Math.abs(at.lat)>DMKT.half+.5,mx=off?8.5:DMKT.max;
  if(f&&k.v<mx)k.v+=dt*6.4*(1-Math.pow(clamp(k.v/mx,0,1),2.2))+dt*.2;if(b)k.v=k.v>.3?k.v-dt*11:Math.max(-3,k.v-dt*4);if(!f&&!b)k.v-=Math.sign(k.v)*Math.min(Math.abs(k.v),dt*2.6);if(k.v>mx)k.v-=dt*(off?16:4);if(hb)k.v-=Math.sign(k.v)*Math.min(Math.abs(k.v),dt*5);
  /* turn as sharply as the tyres will have: a bit more, and she slides, with the handbrake on she slides a lot */
  const v=Math.abs(k.v),turn=Math.min(v*.62,(hb?19:13.8)/Math.max(3.4,v));k.yaw-=k.st*turn*dt*Math.sign(k.v||1);const hx=-Math.sin(k.yaw),hz=-Math.cos(k.yaw),g=1-Math.exp(-dt*(hb?2.4:off?4:7.5));k.vx+=(hx*k.v-k.vx)*g;k.vz+=(hz*k.v-k.vz)*g;const side=k.vx*-hz+k.vz*hx;k.sl=lerp(k.sl,side,Math.min(1,dt*8));if(Math.abs(side)>1.9&&v>6){if((k.sq=(k.sq||0)-dt)<0){k.sq=.9;sfx('brake-skid',.18,.8);}k.v-=dt*1.6;}
  k.x+=k.vx*dt;k.z+=k.vz*dt;k.wh+=k.v*dt/.14;k.hit=Math.max(0,k.hit-dt);
  /* the tyres round the edge: she bounces off and you lose a little */
  {const a=dmkAt(k.x,k.z,D.last),lim=DMKT.wall-.75;if(Math.abs(a.lat)>lim){const e=Math.abs(a.lat)-lim,sg=Math.sign(a.lat),nx=a.tz*sg,nz=-a.tx*sg;k.x+=nx*e;k.z+=nz*e;const into=-(k.vx*nx+k.vz*nz);if(into>0){k.vx+=nx*into*1.35;k.vz+=nz*into*1.35;if(into>2){k.hit=.35;P.shake=Math.min(.5,into*.06);sfx(SFX['kart-bump']?'kart-bump':'crash',Math.min(.6,into*.09),.3);k.v*=1-Math.min(.45,into*.05);}/* and she's turned a little the way you wanted to go */const w=Math.atan2(-a.tx,-a.tz);k.yaw=turn_(k.yaw,w,Math.min(1,dt*(3+into)));}}
   let d=a.q-D.last;if(d>DMKL.len/2)d-=DMKL.len;if(d<-DMKL.len/2)d+=DMKL.len;D.q+=d;D.last=a.q;k.lat=a.lat;D.wrong=k.v>3&&k.vx*a.tx+k.vz*a.tz<-2;}
  /* the others: nudges, not crashes */
  const push=(x,z,vx,vz,bot)=>{const dx=k.x-x,dz=k.z-z,l=Math.hypot(dx,dz);if(l>1.62||l<.01)return;const nx=dx/l,nz=dz/l,e=1.62-l;k.x+=nx*e*.6;k.z+=nz*e*.6;const rv=-((k.vx-vx)*nx+(k.vz-vz)*nz);if(rv>0){k.vx+=nx*rv*.8;k.vz+=nz*rv*.8;k.v=clamp(k.vx*hx+k.vz*hz,-3,DMKT.max+1.5);if(bot){const p=dmkPt(bot.q,0);const la=(nx*-p.tz+nz*p.tx),al=nx*p.tx+nz*p.tz;bot.ov-=la*rv*.9;bot.back=clamp(bot.back+Math.max(-.3,al)*rv*.10,0,9);bot.hit=.3;}if(rv>1.2&&k.hit<=0){k.hit=.3;P.shake=.18;sfx(SFX['kart-bump']?'kart-bump':'crash',SFX['kart-bump']?.4:.13,.25);wkTick(120,.1,.2,'triangle',70);}}};
  if(R&&R.cars.length)for(const q of D.bots)push(q.x,q.z,-Math.sin(q.yaw)*q.v,-Math.cos(q.yaw)*q.v,q);for(const q of dmrdMates('k')){const m=D.K[q.v.i];push(m.x,m.z,m.vx,m.vz);}
  /* laps */
  if(R&&!D.fin&&D.q>=DMKL.len*(D.lap+1)){D.lap++;const l=t-D.at;D.at=t;D.laps.push(l);const rec=!D.best||l<D.best;if(rec){const was=D.best;D.best=Math.round(l*10)/10;try{localStorage.setItem('lm-kart',D.best);}catch(_){}if(was>=DMK_IDA&&D.best<DMK_IDA||!was&&D.best<DMK_IDA)tell('franca',['You beat Mamma\'s lap. '+D.best.toFixed(1)+'. She has gone very quiet and is looking for her good shoes.']);}
    if(D.lap>=DMKT.laps){D.fin=t;const p=dmkOrder(R).findIndex(q=>q.me)+1;D.pos=p;sfx('race-cheer',p<4?.6:.35);toast(p===1?'You won!':'You came '+DMK_TH[p],'Best lap '+Math.min(...D.laps).toFixed(1)+(rec?', your quickest yet':''));}
    else{sfx('race-beep',.35);toast((D.lap===DMKT.laps-1?'Last lap':'Lap '+(D.lap+1))+'  '+l.toFixed(1)+(rec?', your best':''));}}
  if(R&&!D.fin&&t>420)D.fin=t;}
const DMKT_x=k=>k.x,DMKT_z=k=>k.z;
DMRD.kinds.k={n:4,eye:[0,.90,.20],tip:-.10,ahead:()=>true,near:()=>DMKA.ready&&Math.abs(bodyX()-DMKT.X)<900&&Math.abs(bodyZ()-DMKT.Z)<900,
  fov:o=>lerp(74,84,clamp(DMKA.K[o.seat].v/DMKT.max,0,1)*VIEWK.k)*(innerWidth<innerHeight?1.2:1),
  seat(i,o){const k=DMKA.K[i];_dvE.set(0,k.yaw,0);o.q.setFromEuler(_dvE);o.p.set(DMKT.X+k.x,DMKT.Y+.06,DMKT.Z+k.z);return o;},
  pose(c,i){const k=DMKA.K[i];courierSit(c);courierTrunk(c,0,.24,.30,c.fp?-.12:-.24,-k.st*.06,0);const a=-k.st*.75;dmrdRim(c,[0,.545,-.155],.135,.125,a,.52,.1);for(const j of[0,1]){const s=j?1:-1;c.an[j].set(s*.13,.17,-.52);c.boot[j].rotation.set(.5,0,0);}courierLegs(c,.55);if(c.head){c.helmet.visible=true;c.face.visible=false;c.head.rotation.set(.08,-k.st*.25,0);}},
  drive(o,dt,live){const k=DMKA.K[o.seat];keys['t']=false;dmkDrive(k,dt,live);},
  say(o){const D=DMKA,R=D.R,t=R?dmkNow(R):0;if(!R)return'';if(t<0)return t<-5&&D.wait&&!dmrdMates('k').length?'Waiting for '+([...COOP.mates.values()][0]||{name:'them'}).name:'Wait for the lights';if(D.fin)return'E: Race again  ·  B: Get out';if(t<5)return'W: Go!';if(D.wrong)return'Other way!';if(t<11)return'S: Brake  ·  Space: Slide';return'';},
  use(o,b){const D=DMKA;if(b){dmkOut();return true;}if(D.fin){dmkGo(!!D.R&&!D.R.cars.length);}return true;},
  out(o){const D=DMKA,k=D.K[o.seat],R=D.R;return c2((k.x+150)*27)+c2((k.z+150)*27)+c2(((k.yaw%6.28319)+6.28319)%6.28319*1300)+c1(k.v*4+12)+c1(k.st*40+45)+(R?c3(Math.round(R.t0*20)%753571)+c1(R.pace-60)+c3(Math.max(0,D.q+100)*10)+c2(D.fin*20):'');},
  heard(s,i){if(s.length<8)return null;const h={x:d2(s,0)/27-150,z:d2(s,2)/27-150,yaw:d2(s,4)/1300,v:(d1(s,6)-12)/4,st:(d1(s,7)-45)/40,R:null,q:0,fin:0};if(s.length>=17){let t=d3(s,8);const n=TT()*20,M=753571;t+=Math.round((n-t)/M)*M;h.R=dmkRace(t/20,d1(s,11)+60);h.q=d3(s,12)/10-100;h.fin=d2(s,15)/20;}return h;},
  gone(o){const k=DMKA.K[o.seat];Object.assign(k,dmkNewKart(o.seat));DMKA.R=null;},
  tick(dt,live){dmkTick(dt,live);},shut(){DMKA.spot=null;if(DMKA.ready&&DMKA.on!==false){DMKA.on=false;DMKA.g.visible=false;}}};

/* ---------- what it looks like ---------- */
/* a kart, nose at -z, on its wheels at 0. n: its number */
function dmkBody(col){const p=new GB(),C=new THREE.Color(col),D=C.clone().multiplyScalar(.72),K=0x23252a,S=0x9aa0a6;p.box(-.34,.07,-.86,.34,.10,.62,0x3a3d42,true);for(const s of[-1,1]){p.tube([s*.32,.10,-.80],[s*.32,.10,.62],.018,.018,6,S);
    /* side pods with rounded shoulders */
    const x=s*.52,q=[[-.40,.12],[-.34,.27],[.30,.30],[.42,.16]];for(let i=1;i<q.length;i++)for(const e of[1]){const[a,h]=q[i-1],[b,g]=q[i],o=x+s*.13,n=x-s*.13,L=(A,B,E,F)=>s>0?p.quad(A,B,E,F,C):p.quad(B,A,F,E,C);L([o,h-.03,a],[o,g-.03,b],[n,g,b],[n,h,a]);s>0?p.quad([o,.09,b],[o,.09,a],[o,h-.03,a],[o,g-.03,b],D):p.quad([o,.09,a],[o,.09,b],[o,g-.03,b],[o,h-.03,a],D);s>0?p.quad([n,.09,a],[n,.09,b],[n,g,b],[n,h,a],D):p.quad([n,.09,b],[n,.09,a],[n,h,a],[n,g,b],D);}p.quad([x-.13,.09,.42],[x+.13,.09,.42],[x+.13,.14,.42],[x-.13,.14,.42],D);p.quad([x+.13,.09,-.40],[x-.13,.09,-.40],[x-.13,.11,-.40],[x+.13,.11,-.40],D);}
  /* nose, and a fairing that hides your shins from the wind */
  {const R=[[-1.02,.30,.09,.15],[-.96,.44,.08,.22],[-.80,.46,.08,.27]];for(let i=1;i<3;i++){const[a,w,l,h]=R[i-1],[b,v,m,g]=R[i];p.quad([-v,g,b],[v,g,b],[w,h,a],[-w,h,a],C);for(const s of[-1,1])s>0?p.quad([v,m,b],[w,l,a],[w,h,a],[v,g,b],D):p.quad([-w,l,a],[-v,m,b],[-v,g,b],[-w,h,a],D);}p.quad([.30,.09,-1.02],[-.30,.09,-1.02],[-.30,.15,-1.02],[.30,.15,-1.02],D);p.quad([-.15,.30,-.58],[.15,.30,-.58],[.12,.52,-.36],[-.12,.52,-.36],K);p.quad([.17,.26,-.74],[-.17,.26,-.74],[-.13,.545,-.40],[.13,.545,-.40],C);for(const s of[-1,1])s>0?p.quad([.17,.26,-.74],[.13,.545,-.40],[.12,.52,-.36],[.15,.30,-.58],D):p.quad([-.13,.545,-.40],[-.17,.26,-.74],[-.15,.30,-.58],[-.12,.52,-.36],D);p.quad([-.44,.27,-.80],[-.44,.10,-.72],[.44,.10,-.72],[.44,.27,-.80],D);}
  /* a bucket seat, the engine on the right, the exhaust, a bumper */
  p.box(-.20,.10,.10,.20,.16,.48,K,true);for(const s of[-1,1])p.quad(...(s>0?[[.21,.12,.52],[.21,.12,.08],[.23,.34,.12],[.24,.50,.56]]:[[-.21,.12,.08],[-.21,.12,.52],[-.24,.50,.56],[-.23,.34,.12]]),K);p.quad([-.24,.14,.46],[.24,.14,.46],[.22,.58,.62],[-.22,.58,.62],K);p.quad([.24,.14,.49],[-.24,.14,.49],[-.22,.58,.65],[.22,.58,.65],0x17181c);p.quad([-.22,.58,.62],[.22,.58,.62],[.22,.58,.65],[-.22,.58,.65],K);
  p.box(.26,.10,.34,.50,.34,.62,S,true);for(let i=0;i<5;i++)p.box(.25,.20+i*.032,.33,.51,.208+i*.032,.63,0x5a6068);p.tube([.38,.34,.48],[.38,.42,.48],.05,.045,10,K,true);p.tube([.30,.16,.62],[-.20,.16,.76],.045,.055,9,0x8a8e92,true);p.tube([-.46,.17,.84],[.46,.17,.84],.022,.022,7,K,true);p.tube([-.55,.14,.60],[.55,.14,.60],.02,.02,7,S);p.tube([0,.30,-.40],[0,.50,-.18],.014,.014,6,S);
  return p.build();}
function dmkWheelG(){const p=new GB();p.tube([-.09,0,0],[.09,0,0],.14,.14,16,0x1c1d20,true);p.tube([.09,0,0],[-.09,0,0],.14,.14,16,0x1c1d20,true);for(const s of[-1,1]){p.tube([s*.085,0,0],[s*.094,0,0],.075,.070,12,0xd8d4c8,true);for(let i=0;i<3;i++){const a=i*2.094;p.cbox(s*.095,Math.cos(a)*.045,Math.sin(a)*.045,.004,.02,.02,0x3a3d42);}}return p.build();}
const DMK_WH=[[-.52,-.62],[.52,-.62],[-.55,.60],[.55,.60]];
const _dmkM=new THREE.Matrix4(),_dmkQ=new THREE.Quaternion(),_dmkN=new THREE.Matrix4(),_dmkV=new THREE.Vector3(),_dmkS=new THREE.Vector3(1,1,1),_dmkE=new THREE.Euler(0,0,0,'YXZ');
dmLater(function*(){const D=DMKA,K=DMKT,g=D.g=new THREE.Group();g.position.set(K.X,K.Y,K.Z);scene.add(g);const n=DMKL.n,PT=DMKL.P,at=(p,l,y)=>[p.x-p.tz*l,y,p.z+p.tx*l];
  /* the road: a strip at a time, side by side, so nothing lies on anything */
  {const b=new GB(true);b.m=null;const H=K.half,AS=0x55565a,cell=(a,c,l0,l1,col,y)=>{const A=at(a,l0,y||.10),B=at(a,l1,y||.10),C=at(c,l1,y||.10),E=at(c,l0,y||.10);b.quad(A,B,C,E,col);};
    for(let i=0;i<n;i+=2){if(i%200===198)yield;const a=PT[i],c=PT[(i+2)%n],kk=Math.abs(PT[(i+1)%n].k)>.022;if(i<2)for(let r=0;r<2;r++){const m={x:lerp(a.x,c.x,r/2),z:lerp(a.z,c.z,r/2),tx:a.tx,tz:a.tz},e={x:lerp(a.x,c.x,(r+1)/2),z:lerp(a.z,c.z,(r+1)/2),tx:c.tx,tz:c.tz};for(let q=0;q<8;q++)cell(m,e,-H+q,-H+q+1,(q+r)%2?0xf4f1ea:0x1c1d20);}else{cell(a,c,-H+.16,0,AS);cell(a,c,0,H-.16,(i>>1)%7?AS:0x505155);}if(i>=2){cell(a,c,-H,-H+.16,0xf4f1ea);cell(a,c,H-.16,H,0xf4f1ea);}
      if(kk){const cc=(i>>1)%2?0xd8301f:0xf4f1ea;for(const s of[-1,1]){const l0=s*H,l1=s*(H+.75),A=at(a,l0,.10),B=at(a,l1,.17),C=at(c,l1,.17),E=at(c,l0,.10);s>0?b.quad(A,B,C,E,cc):b.quad(B,A,E,C,cc);const F=at(a,l1,0),G=at(c,l1,0);s>0?b.quad(B,F,G,C,cc):b.quad(F,B,C,G,cc);}}}
    /* boxes for the grid */
    const m=new THREE.Mesh(b.build(),dmMatO);m.receiveShadow=true;g.add(m);const o=new GB(true);o.m=null;for(let s=0;s<9;s++){const p=dmkPt(-dmkG(s)+1.15,dmkGL(s)),c=Math.cos(p.yaw),q=Math.sin(p.yaw),W_=(x,z)=>[p.x+x*c+z*q,.16,p.z-x*q+z*c];o.quad(W_(-.8,.08),W_(.8,.08),W_(.8,-.08),W_(-.8,-.08),0xf4f1ea);for(const e of[-1,1])o.quad(W_(e*.8-.06,.7),W_(e*.8+.06,.7),W_(e*.8+.06,-.08),W_(e*.8-.06,-.08),0xf4f1ea);}g.add(new THREE.Mesh(o.build(),dmMatO));}yield;
  /* round the edge: stacks of tyres outside the bends, red and white barrier the rest of the way */
  {const T=[],b=new GB(true);b.m=null;for(const s of[-1,1])for(let i=0;i<n;i+=2){if(i%200===198)yield;const a=PT[i],c=PT[(i+2)%n],kq=PT[(i+1)%n].k,out=Math.sign(kq)===-s||kq===0,L=s*K.wall;if(Math.abs(kq)>.014&&out){for(let q=0;q<4;q++){const p=dmkPt((i+q*.5)*DMKL.ds,s*(K.wall+.02));for(let h=0;h<2;h++)T.push([p.x,h*.24+.12,p.z,(i>>2)%2?(h?0:1):0]);}}
        else if(i%2===0){const A=at(a,L,0),B=at(c,L,0),w=(i>>1)%2?0xd8301f:0xf4f1ea,q=dmkPt((i+1)*DMKL.ds,L),l=Math.hypot(A[0]-B[0],A[2]-B[2]);b.at(q.x,0,q.z,q.yaw);DMK.box(b,-.14,0,-l/2+.02,.14,.42,l/2-.02,w);DMK.box(b,-.20,0,-l/2+.02,.20,.12,l/2-.02,w);b.m=null;}}
    const m=new THREE.Mesh(b.build(),dmMat);m.castShadow=GFX.q>=2;m.receiveShadow=true;g.add(m);const tg=new GB();tg.tube([0,-.12,0],[0,.12,0],.27,.27,10,0xffffff,true);tg.tube([0,.121,0],[0,.122,0],.15,.15,8,0x2a2a2c,true);const im=new THREE.InstancedMesh(tg.build(),worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x111111}),{key:'dmtyre'}),T.length),o=new THREE.Object3D();T.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,_dbC.setHex(q[3]?0xe8e4dc:0x26272b));});im.frustumCulled=false;im.castShadow=GFX.q>=2;g.add(im);}yield;
  /* the hut and its desk, awning, a row of flags; the gantry; a stand; lamps */
  {const b=new GB(true),X=K.desk[0],Z=K.desk[1],R=0xd8402a,W_=0xf4efe2,B=(...a)=>DMK.box(b,...a);b.m=null;B(X-3.2,0,Z-2.4,X+3.2,2.9,Z+.6,0xe8d2a4,1,.3);B(X-3.4,2.9,Z-2.6,X+3.4,3.06,Z+.8,R);B(X-2.3,1.02,Z+.62,X+2.3,1.12,Z+1.15,0xb98a58,0,0,true);B(X-2.2,0,Z+.60,X+2.2,1.02,Z+.95,R);b.quad([X-2.2,1.12,Z+.62],[X+2.2,1.12,Z+.62],[X+2.2,2.35,Z+.62],[X-2.2,2.35,Z+.62],0x3a2a20);
    for(let i=0;i<12;i++){const a=X-2.7+i*.45,c=i%2?W_:R;b.quad([a,2.36,Z+2.1],[a+.45,2.36,Z+2.1],[a+.45,2.88,Z+.64],[a,2.88,Z+.64],c);b.quad([a+.45,2.34,Z+2.1],[a,2.34,Z+2.1],[a,2.86,Z+.64],[a+.45,2.86,Z+.64],0xc8b89a);}
    /* helmets on the shelf behind */
    for(let i=0;i<5;i++)b.geo(new THREE.SphereGeometry(.15,12,9),[0x2f6fb0,0xf0c23a,0xf4f1e6,0xd8402a,0x3f9a5a][i],new THREE.Matrix4().setPosition(X-1.6+i*.8,1.75,Z+.60));
    /* concrete by the desk to stand on, and where the karts wait */
    dmFloor(b,-126,-90,54,88,.06,0xc8bfa8,0);B(-126,-.2,87.9,-90,.055,88,0xb0a890);
    const lx=dmkPt(1.6,0);for(const s of[-1,1])b.tube([lx.x,0,lx.z+s*7.2],[lx.x,5.4,lx.z+s*7.2],.12,.10,8,0xe8e4da);B(lx.x-.25,4.7,lx.z-7.2,lx.x+.25,5.6,lx.z+7.2,0x23262c,0,0,true);
    /* a little stand across from the board */
    for(let r=0;r<4;r++){B(18,0,75+r*1.1,58,.42+r*.42,76.1+r*1.1,r%2?0x2f6fb0:W_);}for(const x of[18,38,58])b.tube([x,0,79.6],[x,4.6,79.6],.07,.07,6,0xf0ece2);for(let i=0;i<20;i++){const a=18+i*2;b.quad([a,4.1,74.6],[a+2,4.1,74.6],[a+2,4.7,79.9],[a,4.7,79.9],i%2?W_:R);b.quad([a+2,4.08,74.6],[a,4.08,74.6],[a,4.68,79.9],[a+2,4.68,79.9],0xb8a888);}for(const x of[18,38,58])b.tube([x,0,74.8],[x,4.1,74.8],.05,.05,6,0xf0ece2);
    for(let i=0;i<9;i++){const x=-122+i*4,z=88.6;b.tube([x,0,z],[x,4.6,z],.035,.03,6,0xf0ece2);const c=[0x2f6fb0,W_,0xc8643c][i%3];b.quad([x,3.7,z],[x+1.2,3.8,z+.1],[x+1.2,4.45,z+.1],[x,4.5,z],c);b.quad([x+1.2,3.8,z+.1],[x,3.7,z],[x,4.5,z],[x+1.2,4.45,z+.1],c);}
    /* hay in the middle, for looks */
    const r=mulberry(31);for(const[x,z]of[[-28,30],[-24,33],[30,30],[84,-12],[-78,-40],[36,-40],[-30,-60]])for(let i=0;i<3;i++){b.at(x+r()*2,0,z+i*1.1,r()*.5);B(-.7,0,-.4,.7,.55,.4,0xd8b45a);b.m=null;}
    /* lamps */
    D.lamps=[[-90,40],[-30,52],[40,50],[92,38],[84,-22],[60,-58],[-24,-44],[-84,-30]];for(const[x,z]of D.lamps){b.tube([x,0,z],[x,8.4,z],.10,.07,7,0xe0dcd0);b.fd=[0,0,9,0];b.box(x-.5,8.3,z-.2,x+.5,8.5,z+.2,0xfff0cc,true);b.fd=null;addCirc(K.X+x,K.Z+z,.2);}
    const m=new THREE.Mesh(b.build(),dmMat);m.castShadow=GFX.q>=2;m.receiveShadow=true;g.add(m);addRect(K.X+X,K.Z+Z-.7,3.2,1.75,0);addRect(K.X+38,K.Z+77.5,20,2.4,0);addRoof(K.X+X,K.Z+Z,3.4,2.1,0);
    const pl=new THREE.InstancedMesh(poolG,poolMat,D.lamps.length),o=new THREE.Object3D();pl.frustumCulled=false;pl.renderOrder=2;D.lamps.forEach(([x,z],i)=>{o.position.set(x,.30,z);o.scale.set(3.2,1,3.2);o.updateMatrix();pl.setMatrixAt(i,o.matrix);});g.add(pl);POOLS.add(pl);yield;
    const S=(t,w,h,x,y,z,ry,fg,bg)=>{const c=canTex(1024,Math.round(1024*h/w),(q,a,e)=>{q.fillStyle=bg;q.fillRect(0,0,a,e);q.fillStyle=fg;q.font='italic 900 '+Math.round(e*.62)+'px Rubik, sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(t,a/2,e*.54);});return picMesh(g,c,w,h,x,y,z,ry);};S('PISTA PORTAMARE',5.6,.62,X,3.42,Z+.72,0,'#fff','#d8402a');S('PISTA PORTAMARE',5.6,.62,X,3.42,Z-2.5,Math.PI,'#fff','#d8402a');for(const s of[-1,1])S('PISTA PORTAMARE',7,.6,lx.x+s*.27,5.15,lx.z,s*Math.PI/2,'#fff','#23262c');
    D.red=[0,1,2,3,4].map(i=>{const m=new THREE.Mesh(new THREE.CircleGeometry(.24,18),new THREE.MeshBasicMaterial({color:0x2a0806}));m.position.set(lx.x-.29,4.45,lx.z-1.6+i*.8);m.rotation.y=-Math.PI/2;g.add(m);return m;});
    /* the board, two faced: seen from the desk's side and from the stand */
    const c=document.createElement('canvas');c.width=768;c.height=480;D.bc=c;D.bt=new THREE.CanvasTexture(c);D.bt.anisotropy=4;for(const[x,z,ry,w]of[[34,48,0,8],[-114,49,.35,5.6]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,w*.625),new THREE.MeshBasicMaterial({map:D.bt}));q.position.set(x,w*.3125+1.7,z);q.rotation.y=ry;g.add(q);const f=new GB();f.box(-w/2-.15,1.55,-.2,w/2+.15,1.85+w*.625,-.02,0x23262c,true);for(const s of[-1,1])f.box(s*w*.4-.1,0,-.2,s*w*.4+.1,1.6,-.04,0x5a5d62);const fm=new THREE.Mesh(f.build(),dmbM);fm.position.set(x,0,z);fm.rotation.y=ry;g.add(fm);}}
  yield;
  /* karts */
  D.wheel=new THREE.InstancedMesh(dmkWheelG(),dmbM,36);D.wheel.frustumCulled=false;D.wheel.castShadow=GFX.q>=2;g.add(D.wheel);
  yield;const mk=(col,num)=>{const m=new THREE.Mesh(dmkBody(col),dmbM);m.castShadow=GFX.q>=2;m.rotation.order='YXZ';const t=canTex(128,128,(q)=>{q.clearRect(0,0,128,128);q.fillStyle='#fff';q.beginPath();q.arc(64,64,58,0,7);q.fill();q.fillStyle='#17181c';q.font='900 78px Rubik, sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(num,64,69);}),M=new THREE.MeshLambertMaterial({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});for(const[s,x,y,z,rx,ry]of[[.24,0,.255,-.88,-1.35,0],[.17,.655,.185,0,0,Math.PI/2],[.17,-.655,.185,0,0,-Math.PI/2]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(s,s),M);q.position.set(x,y,z);q.rotation.set(rx,ry,0,'YXZ');m.add(q);}g.add(m);return m;};
  for(const k of D.K)k.m=mk(K.col[k.i],k.i+1);yield;for(const b of D.bots)b.m=mk(K.who[b.n][1],[81,3,12,7,22][b.n]);yield;
  D.sw=[0,1,2,3].map(i=>{const w=dmbMesh(p=>{for(let k=0;k<18;k++){const a=k/18*6.283,e=(k+1)/18*6.283;p.tube([Math.cos(a)*.135,Math.sin(a)*.125,0],[Math.cos(e)*.135,Math.sin(e)*.125,0],.014,.014,7,0x1c1d20);}p.box(-.13,-.012,-.006,.13,.012,.006,0x9aa0a6,true);p.box(-.052,-.034,.004,.052,.042,.016,0x23252a,true);});w.position.set(0,.545,-.155);w.rotation.order='YXZ';w.rotation.x=-.52;D.K[i].m.add(w);return w;});
  /* a little screen up on the nose, clear of your hands */
  {const c=document.createElement('canvas');c.width=192;c.height=128;D.dc=c;D.dt=new THREE.CanvasTexture(c);D.dm=new THREE.Mesh(new THREE.PlaneGeometry(.21,.14),new THREE.MeshBasicMaterial({map:D.dt}));D.dm.position.set(0,.70,-.44);D.dm.rotation.x=-.18;D.dm.add(new THREE.Mesh(new THREE.BoxGeometry(.225,.155,.02).translate(0,0,-.012),new THREE.MeshLambertMaterial({color:0x17181c})));}
  const r=mulberry(55);D.pp=K.who.map((w,i)=>look(r,{kind:'rider',top:w[1]===0xf4f1e6?0xd8a0b0:w[1],size:[.86,1.0,1.1,.98,.93][i]}));D.pm=crowd(BODY.rider,pplMat,5);g.add(D.pm);
  D.fr=look(mulberry(8),{kind:'staff',her:1,top:0xd8402a,leg:0x23262c,hair:0x1c1512,skin:.36,size:.98,va:{x:3,y:0,z:1,w:.98,s:.98}});D.fm=crowd(BODY.staff,pplMat,1);g.add(D.fm);
  {const L=[];for(let i=0;i<26;i++){const q=Math.floor(r()*4);L.push(look(r,{x:19+r()*38,y:.42+q*.42-.40,z:75.55+q*1.1,yaw:0,pose:r()<.2?2:10.3}));}L.sort((a,b)=>a.z-b.z||a.x-b.x).forEach((p,i)=>{const q=L[i-1];if(q&&q.z===p.z&&p.x-q.x<.6)p.x=q.x+.6;});   /* one to a seat */for(const p of L)if(p.pose===2)p.y+=.40;D.st=new THREE.Group();standing(L,D.st,false);g.add(D.st);}
  D.ready=true;dmkBoard();});
function dmkBoard(){const D=DMKA,g=D.bc.getContext('2d'),R=dmkOn(),F=(z,i)=>g.font=(i?'italic ':'')+'900 '+z+'px Rubik, sans-serif';g.fillStyle='#0a0c12';g.fillRect(0,0,768,480);g.fillStyle='#d8402a';g.fillRect(0,0,768,70);g.textBaseline='middle';F(42,1);g.fillStyle='#fff';g.textAlign='left';const row=(i,a,b,c,k)=>{const y=104+i*54;g.fillStyle=i%2?'#10131c':'#171b27';g.fillRect(0,y-26,768,52);F(32);g.fillStyle='#8a93a8';g.textAlign='center';g.fillText(k,38,y+2);g.textAlign='left';g.fillStyle=c;g.fillText(a,78,y+2);g.textAlign='right';g.fillStyle='#ffd84a';g.fillText(b,744,y+2);};
  if(R){const t=dmkNow(R),L=dmkOrder(R);g.fillText(t<0?'On the grid':'Lap '+clamp(Math.floor(L[0].q/DMKL.len)+1,1,DMKT.laps)+' of '+DMKT.laps,24,38);g.textAlign='right';g.fillText(t<0?Math.ceil(-t)+'':Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0'),744,38);L.slice(0,7).forEach((o,i)=>row(i,o.n,o.f?o.f.toFixed(1):i?'+'+Math.max(0,(L[0].q-o.q)/13).toFixed(1):'',o.c,i+1));}
  else{g.fillText('Best laps',24,38);const L=[['Mamma Ida',DMK_IDA],['Marta',DMK_IDA*1.05],['Don Gino',DMK_IDA*1.08],['The postman',DMK_IDA*1.12],['Beppe the butcher',DMK_IDA*1.19]];if(D.best)L.push([COOP.name||'You',D.best,1]);for(const n in D.pals||{})L.push([n,D.pals[n]]);L.sort((a,b)=>a[1]-b[1]).slice(0,7).forEach((o,i)=>row(i,o[0],o[1].toFixed(1),o[2]?'#7cf2a0':'#fff',i+1));}
  D.bt.needsUpdate=true;}
function dmkDash(k,seat){const D=DMKA;if(D.dm.parent!==k.m)k.m.add(D.dm);const R=D.R;if(!R)return;const t=dmkNow(R),p=D.fin?D.pos:dmkOrder(R).findIndex(q=>q.me)+1,s=[p,D.lap,D.fin?'f':t<0?Math.ceil(-t):(t-D.at).toFixed(1)].join();if(s===D.ds)return;D.ds=s;const g=D.dc.getContext('2d');g.fillStyle='#0c1016';g.fillRect(0,0,192,128);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffd84a';g.font='900 58px Rubik, sans-serif';g.fillText(DMK_TH[p]||'',96,38);g.fillStyle='#fff';g.font='800 27px Rubik, sans-serif';g.fillText(D.fin?'FINISHED':t<0?'READY':'LAP '+(D.lap+1)+'/'+DMKT.laps,96,78);g.fillStyle='#7cf2a0';g.fillText(t<0?Math.ceil(-t)+'':(D.fin||t-D.at).toFixed(1),96,108);D.dt.needsUpdate=true;}

/* ---------- every frame, while you're near ---------- */
const _dmkP={},_dmkL=[];
function dmkTick(dt,live){const D=DMKA,K=DMKT,me=dmkMe(),R=dmkOn(),t=R?dmkNow(R):0;D.t+=dt;if(D.on!==true){D.on=true;D.g.visible=true;}
  if(R!==D.wasR){D.wasR=R;for(const b of D.bots){b.o=b.ov=b.back=0;b.lat=undefined;}}
  /* two of you pressed it at the same moment: the earlier start stands */
  if(me&&D.R&&dmkNow(D.R)<-1)for(const q of dmrdMates('k'))if(q.v.R&&q.v.R!==D.R&&dmkNow(q.v.R)<-1&&(q.v.R.t0<D.R.t0||q.v.R.t0===D.R.t0&&q.v.R.pace<D.R.pace))D.R=q.v.R;
  for(const q of dmrdMates('k')){const k=D.K[q.v.i],v=q.v,age=clamp(performance.now()/1000-q.m.s.at,0,.4),fx=-Math.sin(v.yaw)*v.v,fz=-Math.cos(v.yaw)*v.v,X=v.x+fx*age,Z=v.z+fz*age,f=1-Math.exp(-dt*10);if(Math.hypot(X-k.x,Z-k.z)>14){k.x=X;k.z=Z;k.yaw=v.yaw;}k.vx=fx;k.vz=fz;k.x+=fx*dt;k.z+=fz*dt;k.x+=(X-k.x)*f;k.z+=(Z-k.z)*f;k.yaw=turn_(k.yaw,v.yaw,f);k.v=v.v;k.st+=(v.st-k.st)*f;k.wh+=v.v*dt/.14;k.used=1;}
  for(const k of D.K)if(!dmrdTaken('k',k.i)&&k.used){k.used=0;Object.assign(k,dmkNewKart(k.i));}
  /* the locals: along the line, wide of each other, back to their places after a nudge */
  _dmkL.length=0;for(const b of D.bots){b.m.visible=!!R&&!!R.cars.length;if(!b.m.visible)continue;const c=R.cars[b.n];b.back*=Math.exp(-dt*.12);const q=c.q(t)-b.back;_dmkL.push(b);b.v=b.pq!==undefined&&dt>0?lerp(b.v,clamp((q-b.pq)/dt,0,22),Math.min(1,dt*8)):0;b.pq=b.q=q;}
  _dmkL.sort((a,b)=>b.q-a.q);for(let i=0;i<_dmkL.length;i++){const b=_dmkL[i],c=R.cars[b.n];dmkPt(b.q+7,0,_dmkP);let w=t<.6?dmkGL(c.s):lerp(dmkGL(c.s),clamp(_dmkP.k*48,-2.5,2.5)+Math.sin(t*.3+c.f[2])*.8,smooth(.6,5,t));for(let j=0;j<i;j++){const e=_dmkL[j];if(e.q-b.q<3.6&&Math.abs(e.w-w)<1.7)w=e.w+(e.w>0?-1.9:1.9);}
    /* room for you, if you're alongside */
    if(me&&t>1){const k=D.K[me.seat],g=((D.last-dmkW(b.q)+DMKL.len*1.5)%DMKL.len)-DMKL.len/2;if(g>-2&&g<5&&Math.abs((k.lat||0)-w)<1.7)w=clamp((k.lat||0)+(w>=(k.lat||0)?1.8:-1.8),-3.1,3.1);}
    b.w=clamp(w,-3.2,3.2);if(b.lat===undefined||t<0)b.lat=b.w;const l0=b.lat+b.o;b.lat+=(b.w-b.lat)*(1-Math.exp(-dt*2.4));b.o+=b.ov*dt;b.ov*=Math.exp(-dt*3);b.o*=Math.exp(-dt*1.4);const la=clamp(b.lat+b.o,-5.5,5.5),p=dmkPt(b.q,la,_dmkP),sd=dt>0?clamp((la-l0)/dt/Math.max(7,b.v),-.35,.35):0;b.sd=lerp(b.sd||0,sd,Math.min(1,dt*7));b.x=p.x;b.z=p.z;b.yaw=p.yaw-b.sd-(b.hit>0?Math.sin(b.hit*20)*.12:0);b.st=clamp(p.k*14+b.sd*2,-1,1);b.wh+=b.v*dt/.14;b.hit=Math.max(0,b.hit-dt);}
  /* put them where they are */
  let w=0;const put=(k,vis)=>{k.m.visible=vis;const off=vis&&Math.abs(k.lat||0)>K.half+.3&&k.v>3?.02*Math.sin(D.t*50+k.x):0,y=.10+off;k.m.position.set(k.x,y,k.z);k.m.rotation.set(off*.8,k.yaw,(k.st||0)*clamp(k.v/K.max,0,1)*.035);_dmkQ.setFromEuler(_dmkE.set(0,k.yaw,0));_dmkM.compose(_dmkV.set(k.x,y+.14,k.z),_dmkQ,_dmkS);for(let i=0;i<4;i++){const h=DMK_WH[i];_dmkQ.setFromEuler(_dmkE.set(-k.wh,i<2?-(k.st||0)*.42:0,0,'YXZ'));_dmkN.compose(_dmkV.set(h[0],0,h[1]),_dmkQ,_dmkS);_dmkN.premultiply(_dmkM);if(!vis)_dmkN.makeScale(0,0,0);D.wheel.setMatrixAt(w++,_dmkN);}};
  for(const k of D.K){put(k,true);D.sw[k.i].rotation.z=-(k.st||0)*.75;}for(const b of D.bots)put(b,!!R&&!!R.cars.length);D.wheel.instanceMatrix.needsUpdate=true;
  const nt=FX.night.value>.45;if(nt!==D.nt){D.nt=nt;D.pm.material=D.fm.material=nt?pplInMat:pplMat;}
  D.pm.count=0;if(R&&R.cars.length)for(const b of D.bots){const p=D.pp[b.n];p.phase=b.n;putPerson(D.pm,D.pm.count++,p,b.x+Math.sin(b.yaw)*.22,-.20,b.z+Math.cos(b.yaw)*.22,b.yaw,0,12);}D.fr.phase=2;putPerson(D.fm,0,D.fr,K.desk[0]+.9,.0,K.desk[1]+1.75,Math.PI-.4,0,Math.hypot(bodyX()-K.X-K.desk[0],bodyZ()-K.Z-K.desk[1])<8?4:3);D.fm.count=1;
  for(const m of[D.pm,D.fm]){m.instanceMatrix.needsUpdate=true;for(const n of['iTop','iLeg','iHair','iMisc','iVar'])m.geometry.attributes[n].needsUpdate=true;}
  /* lights, beeps, engines */
  D.red.forEach((m,i)=>m.material.color.setHex(R&&t<0&&t>-5+i*.9?0xff2a1a:R&&t>=0&&t<3?0x2aff5a:0x2a0806));const pt=D.lt;D.lt=t;if(R&&live&&pt!==undefined&&t-pt<1&&t>pt){for(let i=0;i<5;i++)if(pt<-5+i*.9&&t>=-5+i*.9)sfxAt('race-beep',1.1,K.X+16,K.Y+4,K.Z+63);if(pt<0&&t>=0){sfxAt('race-beep',1.6,K.X+16,K.Y+4,K.Z+63);if(me)toast('Go!');}for(const c of R.cars)if(pt<c.fin&&t>=c.fin&&!D.fin&&c.fin===Math.min(...R.cars.map(q=>q.fin)))sfxAt('race-cheer',1,K.X+38,K.Y+2,K.Z+77);}
  const hum=(id,k,v,p)=>dmrdHum(id,SFX['kart-engine']?'kart-engine':'race-engine',K.X+k.x,K.Y+.5,K.Z+k.z,live?v:0,.62+.80*clamp(Math.abs(k.v)/K.max,0,1.1)+p);if(me){const k=D.K[me.seat];hum('kt',k,.26+.22*clamp(k.v/K.max,0,1),keys['w']?.06:0);dmkDash(k,me.seat);}
  if(R&&R.cars.length){const ex=bodyX()-K.X,ez=bodyZ()-K.Z,L=D.bots.slice().sort((a,b)=>Math.hypot(a.x-ex,a.z-ez)-Math.hypot(b.x-ex,b.z-ez));for(let i=0;i<2;i++)if(Math.hypot(L[i].x-ex,L[i].z-ez)<160)hum('kb'+i,L[i],t<0?.12:.34,-.05+L[i].n*.03);}
  if((D.bd=(D.bd||0)-dt)<0){D.bd=.3;if(Math.hypot(bodyX()-K.X,bodyZ()-K.Z)<260)dmkBoard();D.st.visible=Math.hypot(bodyX()-K.X-38,bodyZ()-K.Z-77)<260;}
  /* on foot: the desk, and keeping your toes out of the way */
  D.spot=null;if(live&&P.foot&&!dmrdMine()&&!SHF.work&&!CINE.sit){const x=FT.x-K.X,z=FT.z-K.Z,d=Math.hypot(x-K.desk[0],z-K.desk[1]-1.9),pk=K.park.some(p=>Math.hypot(p[0]-x,p[1]-z)<1.9);if(d<3||pk){const m=dmrdMates('k').find(q=>q.v.R&&!q.v.fin);D.spot=[m&&dmkNow(m.v.R)<25?'E: Race '+m.m.name:'E: Pick a race',dmkMenu];}
    if(d<9&&D.t-D.said>90){D.said=D.t;toast('Franca',pick(['"Three laps. They\'re not friends of mine, bump them."','"Mamma is eighty-one. She will not let you past."','"Don Gino blesses everybody he overtakes. It\'s very annoying."']));}
    if(R&&t>0&&R.cars.length)for(const b of D.bots){const dx=x-b.x,dz=z-b.z,l=Math.hypot(dx,dz);if(l<1.4&&l>.01&&b.v>1){FT.x+=dx/l*(1.4-l);FT.z+=dz/l*(1.4-l);if((D.oi||0)<D.t){D.oi=D.t+6;toast('"OI! Off the track!"');}}}}}
/* the desk's E: through the pots' line on shift.js there's nothing for karts, so it's asked for here */
{const p=DMR.prompt,u=DMR.use;DMR.prompt=(pr,live)=>{const D=DMKA;if(live&&D.spot&&!DMR.on)return D.spot[0];return p(pr,live);};DMR.use=()=>{const D=DMKA;if(D.spot&&!DMR.on){const f=D.spot[1];D.spot=null;f();return true;}return u();};}

/* and you stand on the paving, not in it */
{const c0=courtAt;courtAt=(x,z)=>{const c=c0&&c0(x,z);if(c)return c;const u=x-DMKT.X,v=z-DMKT.Z;return u>-126&&u<-90&&v>54&&v<88?{kind:'kart',s:{y:DMKT.Y-.01}}:null;};}
