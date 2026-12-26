/* ---------- backpacks ----------
   What's on your back is place 11 in the list of what somebody's wearing (LOOKS_, style.js). 0 is the courier company's square bag,
   1 is nothing at all, and the rest are bought: Fettle & Thread, Varnholt's shops and Lino & Limone. Only ever add to the end.
     c colour, l the lid's colour, s straps and trim, m buckles; w, dp half its width and how deep; y0, y1 bottom and top; e how square
     flap, pocket, roll (a rolled mat: its colour), k painter (x,y,z,A) => colour, poles, axe, weave
   It comes off by itself where you'd put it down: at home, in a hotel, the club, a café, the pictures, or sitting anywhere.
   packShow(c, off) is asked every frame, for you and for whoever's with you. */
const PACKS=(()=>{const C=(r,g,b)=>new THREE.Color(r,g,b),LEA=C(.30,.17,.09),TAN=C(.52,.33,.17),BRS=C(.74,.60,.30),STL=C(.60,.61,.63);return[
  {n:'Courier bag',p:0,d:'Square, orange, came with the job'},
  {n:'Nothing on your back',p:0,none:1,d:'Free as a bird. The parcels go on the bike anyway'},
  {n:'Canvas rucksack',p:38,d:'Olive, faded, been to more places than you',c:C(.27,.29,.17),l:C(.24,.26,.15),s:LEA,m:BRS,w:.145,y0:.03,y1:.375,dp:.155,e:.72,flap:1,pocket:2,belt:1},
  {n:'Leather backpack',p:65,d:'Smells like a library with a horse in it',c:TAN,l:C(.44,.27,.13),s:C(.24,.13,.07),m:BRS,w:.128,y0:.05,y1:.365,dp:.120,e:.60,flap:1,pocket:1,belt:1},
  {n:'Little red daypack',p:24,d:'Sandwiches, a map, another sandwich',c:C(.62,.11,.09),l:C(.62,.11,.09),s:C(.12,.12,.14),m:STL,w:.118,y0:.08,y1:.365,dp:.105,e:.86,pocket:1,zip:1},
  {n:'Felt rucksack',p:70,nv:'o',d:'Grey wool, leather corners, blanket on top',c:C(.40,.40,.39),l:C(.30,.42,.30),s:LEA,m:BRS,w:.150,y0:.02,y1:.365,dp:.160,e:.72,flap:1,pocket:2,belt:1,roll:C(.52,.12,.12),roll2:C(.86,.82,.72)},
  {n:'Summit pack',p:85,nv:'os',d:'Tall, blue, with an axe it hopes you\'ll never need',c:C(.08,.25,.44),l:C(.86,.46,.12),s:C(.10,.10,.12),m:STL,w:.132,y0:.0,y1:.450,dp:.150,e:.80,flap:1,axe:1,roll:C(.90,.74,.20),low:1},
  {n:'Knitted bag',p:32,nv:'k',d:'Holds two balls of wool or one opinion',c:C(.80,.76,.66),l:C(.80,.76,.66),s:C(.48,.10,.14),m:BRS,w:.128,y0:.06,y1:.350,dp:.120,e:.94,k:(x,y)=>{const t=Math.floor((y-.05)/.024);return t%4===1?C(.48,.10,.14):t%4===3?C(.20,.38,.36):null;},flap:0,bob:C(.48,.10,.14)},
  {n:'Straw basket',p:30,nv:'m',d:'For figs. You haven\'t got any figs yet',c:C(.72,.56,.32),l:C(.72,.56,.32),s:LEA,m:BRS,w:.135,y0:.06,y1:.330,dp:.140,e:.90,k:(x,y,z,A)=>((Math.floor(y/.0165)+Math.floor((A+9)*7))&1)?C(.60,.45,.24):null,lean:-.10,lemon:1},
  {n:'Lemon backpack',p:36,nv:'m',d:'So yellow that bees follow it',c:C(.93,.78,.20),l:C(.93,.78,.20),s:C(.13,.28,.46),m:STL,w:.122,y0:.07,y1:.370,dp:.110,e:.84,pocket:1,pc:C(.95,.94,.88),zip:1},
  {n:'Sailcloth roll-top',p:48,nv:'m',d:'Was a sail. Still pulls to the left',c:C(.90,.89,.85),l:C(.90,.89,.85),s:C(.12,.19,.36),m:BRS,w:.132,y0:.03,y1:.400,dp:.130,e:.66,k:(x,y)=>y>.09&&y<.125||y>.145&&y<.156?C(.12,.19,.36):null,top:1},...TH_PACKS(C),...YK_PACKS(C)];})();
const packOf=l=>PACKS[(l&&l[11])||0]||PACKS[0];
/* the bag itself: rings from the bottom up, in the jacket's own space (z behind you) */
function packBody(p,K,on,f){const z0=.128,D=K.dp/2,zc=z0+D,H=K.y1-K.y0,L=K.lean||0,dk=c=>c.clone().multiplyScalar(.80),rows=[];
  const prof=[[0,.80,.72],[.02,.93,.90],[.10,1,1],[.55,1,1.02],[.86,.97,.96],[.96,.88,.86],[1,.72,.70]],yS=[...prof.map(q=>q[0]),...(K.k?stSteps(.04,.96,.05):[])].sort((a,b)=>a-b);
  const at=t=>{let i=1;while(i<prof.length-1&&prof[i][0]<t)i++;const a=prof[i-1],b=prof[i],u=clamp((t-a[0])/(b[0]-a[0]),0,1);return[lerp(a[1],b[1],u),lerp(a[2],b[2],u)];},wk=t=>1+L*(1-t);
  for(const t of yS){const[a,b]=at(t);rows.push(pkRing(K.k?48:26,K.y0+H*t,K.w*a*wk(t),D*b,D*b,0,zc,K.e));}
  const cap=(r,y)=>r.map(()=>[0,y,zc]);const R=[cap(rows[0],K.y0),...rows,cap(rows[0],K.y1)];K.k?stPat(p,R,(x,y,z,A)=>K.k(x,y,z,A)||K.c):pkSheet(p,R,K.c);
  const zb=t=>zc+D*at(t)[1],Y=t=>K.y0+H*t,cc=new THREE.Color();
  /* seams down the back */
  if(!K.k)for(const s of[-1,1])p.tube([s*K.w*.82,Y(.08),zb(.08)-D*.22],[s*K.w*.82,Y(.9),zb(.9)-D*.24],.0024,.0024,5,dk(K.c));
  if(K.pocket===1||K.pocket===2){const n=K.pocket,w=K.w*(n===2?.36:.68),h=H*.34;for(const s of n===2?[-1,1]:[0]){const x=s*K.w*.46,y=Y(.10)+h/2,z=zb(.3);
      pkSheet(p,[[-h/2,.86,.2],[-h/2+.008,1,1],[h/2-.012,1,1],[h/2,.90,.5]].map(([q,a,b])=>pkRing(18,y+q,w*a,.012,.026*b,x,z-.006,.6)),K.pc||K.c);p.box(x-w*1.02,y+h*.24,z+.006,x+w*1.02,y+h*.56,z+.026,K.pc?dk(K.pc):K.l,true);p.box(x-.008,y+h*.10,z+.021,x+.008,y+h*.42,z+.031,K.s,true);p.box(x-.007,y+h*.12,z+.030,x+.007,y+h*.22,z+.034,K.m,true);}}
  if(K.zip){for(let i=0;i<12;i++){const a=lerp(-1.25,1.25,i/12),b=lerp(-1.25,1.25,(i+1)/12),q=a=>[Math.sin(a)*K.w*.80,Y(.62)+Math.cos(a)*H*.29,zb(.75)+.003-.030*Math.pow(Math.abs(Math.sin(a)),3)];p.tube(q(a),q(b),.0036,.0036,5,K.s);}p.box(-.004,Y(.62)+H*.24,zb(.8)+.002,.004,Y(.62)+H*.30,zb(.8)+.009,K.m,true);}
  if(K.flap){/* a lid over the top and part of the way down the back */
    const yT=K.y1+.012,q=(u,v)=>{const x=u*K.w*1.04;if(v<.40){const t=v/.40;return[x*lerp(.90,1,t),yT-.010*u*u-.004*(1-t),lerp(z0+.004,zc+D*.92,t)];}const t=(v-.40)/.60;return[x*(1-.06*t),lerp(yT-.012,Y(.52)+(Math.pow(Math.abs(u),4)*.022),t)-.010*u*u*(1-t),lerp(zc+D*.98,zb(.6)+.010,Math.min(1,t*2.4))-.012*Math.pow(Math.abs(u),5)];};
    for(const o of[0,-.007])pkPatch(p,(u,v)=>{const a=q(u,v);return[a[0],a[1]+(v<.4?o:0),a[2]+(v<.4?0:o)];},14,14,o?dk(K.l):K.l);
    if(K.belt)for(const s of[-1,1]){const x=s*K.w*.46;for(let i=0;i<9;i++){const a=q(x/(K.w*1.04),.30+i*.075),b=q(x/(K.w*1.04),.30+(i+1)*.075);p.tube([a[0],a[1],a[2]+.003],[b[0],b[1],b[2]+.003],.0068,.0068,6,K.s);}const e=q(x/(K.w*1.04),.93);p.box(x-.012,e[1]-.004,e[2]+.004,x+.012,e[1]+.020,e[2]+.012,K.m,true);p.box(x-.0075,e[1]-.045,e[2]-.004,x+.0075,e[1]+.002,e[2]+.006,K.s,true);}}
  if(K.top){p.box(-K.w*.86,K.y1-.006,zc-.022,K.w*.86,K.y1+.030,zc+.022,dk(K.c),true);p.tube([-K.w*.88,K.y1+.036,zc],[K.w*.88,K.y1+.036,zc],.021,.021,14,K.c);for(const s of[-1,1]){p.box(s*K.w*.55-.012,K.y1-.14,zb(.8)-.006,s*K.w*.55+.012,K.y1+.036,zb(.8)+.004,K.s,true);p.tube([s*K.w*.55,K.y1+.036,zc-.024],[s*K.w*.55,K.y1+.036,zc+.05],.012,.012,6,K.s);p.box(s*K.w*.55-.014,K.y1-.05,zb(.8)+.002,s*K.w*.55+.014,K.y1-.03,zb(.8)+.010,K.m,true);}}
  if(K.roll){const y=K.low?K.y0-.030:K.y1+.055,z=K.low?zc+.01:zc-.01,r=.046,W=K.w*1.16;const n=9;for(let i=0;i<n;i++){const a=lerp(-W,W,i/n),b=lerp(-W,W,(i+1)/n);p.tube([a,y,z],[b,y,z],r,r,18,K.roll2&&(i===1||i===n-2)?K.roll2:K.roll);}for(const s of[-1,1]){p.tone(dk(K.roll));for(let j=0;j<3;j++)p.tube([s*W,y,z],[s*(W+.003+j*.0012),y,z],r*(1-.3*j)-.001,r*(1-.3*j)-.001,18,j&1?K.roll:dk(K.roll),0,true);p.tube([s*K.w*.55-.008,y,z],[s*K.w*.55+.008,y,z],r+.003,r+.003,18,K.s);}}
  if(K.axe){const x=K.w*.62,z=zb(.5)+.014,W=new THREE.Color(.58,.40,.22);p.tube([x,Y(.02),z],[x,Y(1.02),z-.01],.0085,.0085,8,W);p.box(x-.085,Y(.03),z-.006,x+.045,Y(.03)+.018,z+.006,K.m,true);p.box(x+.040,Y(.03)-.012,z-.007,x+.052,Y(.03)+.028,z+.007,K.m,true);for(const t of[.35,.74])p.box(x-.018,Y(t),z-.014,x+.018,Y(t)+.012,z+.012,K.s,true);}
  if(K.bob){for(const s of[-1,1]){p.tube([s*.02,K.y1-.03,zb(.9)],[s*.035,K.y1-.10,zb(.6)+.010],.0032,.0032,5,K.bob);blob(p,[s*.035,K.y1-.115,zb(.6)+.014],[.018,.018,.016],K.bob);}}
  if(K.lemon){cc.setRGB(.95,.80,.18);for(const[a,b,c]of[[-.05,.02,.02],[.04,.03,-.01],[.0,.045,.03],[-.02,.03,-.03],[.07,.015,.03]])blob(p,[a,K.y1+b-.014,zc+c],[.034,.027,.027],cc.clone());p.box(-K.w*.98,K.y1-.030,zc-D*.99,K.w*.98,K.y1-.012,zc-D*.94,K.s,true);}
  /* the loop it hangs up by */
  for(const[a,b]of[[[-.030,K.y1-.01,z0+.02],[-.024,.452,z0+.012]],[[-.024,.452,z0+.012],[.024,.452,z0+.012]],[[.024,.452,z0+.012],[.030,K.y1-.01,z0+.02]]])if(K.y1<.44)p.tube(a,b,.0052,.0052,6,K.s);void on;void f;}
/* ---- when it's on ---- */
const PACK_OFF=['hotel','club','cafe','cinema','pizza','townhall','inn'];
function packIn(x,z){const s=shellAt(x,z);if(s&&PACK_OFF.includes(s.type))return true;for(const B of HBLD){if(B.dmx||B.k==='hall'||Math.abs(B.x-x)>30||Math.abs(B.z-z)>30||!B.levels||!B.levels[0]||!B.levels[0].ok)continue;const[u,v]=toLocal(B,x,z);if(B.levels.some(l=>l.ok&&l.ok(u,v)))return true;}return false;}
const _pkT={};
/* asked a few times a second rather than every frame: nobody takes a bag off faster than that */
function packShow(c,who,x,z){if(!c||!c.bag)return;const q=_pkT[who]||(_pkT[who]={t:0,off:false}),n=performance.now();if(n-q.t>300||q.t===0){q.t=n;q.off=packIn(x,z);}c.bag.visible=!(q.off||c.swim||c.kit&&(JACKETS[c.kit.look[1]]||0).skin||n-(c.rideT||-1e9)<400||c.sit||c.lie||packOf(c.kit.look).none||c.apron&&c.apron.visible);}
