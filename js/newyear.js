/* ---------- New Year on the six squares ----------
   31 December and 1 January by the real calendar (js/seasons.js), on top of whatever midwinter's already put up. Every hour, on the hour, both days:
   a crowd from ten minutes before, a clock to count with, two and a half minutes of fireworks (js/fireworks.js), and everybody hugging somebody.
   At midnight between the two it's four minutes, with the year written in the sky.
   Nothing about any of it is sent. The hour, the script and the crowd all come from the real clock (UTC, which is what clocks in Britain say in
   winter), so two riders on the same square are at the same party. Only what E does is told to the others, through sqAct (js/squares.js).
     NYS[k]     what a country does with it: colours, which shells and how many of each, the picture, the paper that comes down, what they say
     NYP[k]     where things go on that square: L fired from, C the clock, tb the table, gates people come in by
     nyWhen()   {h which hour, t seconds from its first bang (before it: less than nothing), big, len} for the show that's nearest, or null
     nyShow()   the script for one: a list of shells
     nyPose()   what somebody's doing at a given second
     NYDO       what E does: 3 a sparkler, 4 a bottle, 5 counting, 6 a toast
   To look at it early: SEA.at('2026-12-31T22:58') in the console. SEA.at() puts the calendar right. */
const NYS={
  ald:{pal:[[0xff4a3a,0xffc890],[0xffd070,0xff9a3a],[0x5aa0ff,0xd0e0ff],[0x6aff8a,0xe0ffb0],[0xff70c0,0xffd0e8]],mix:{peony:5,chrys:4,glit:2,willow:1,cross:2,ring:1},pat:'cup',paper:[0xc8342c,0xf4f0e8,0x2f5f94,0xe8b84a],
    zero:[['Happy New Year!','Everybody crosses arms with somebody and gets it wrong'],['Happy New Year!','The band knows one verse. It plays it with great confidence'],['Happy New Year!','A man from the council is counting the fireworks']]},
  var:{pal:[[0xffd890,0xffb040],[0xf4f4ff,0xb0c8ff],[0xff5a5a,0xffe0b0],[0xa0e8ff,0xffffff]],mix:{willow:5,glit:5,chrys:3,ring:1,cross:1},pat:'marmot',paper:[0xf4f4f0,0xe8cf8a,0xf4f4f0,0xc8322a],
    zero:[['Prost Neujahr!','Nobody lets go of the hat'],['A good slide!','It\'s what they say here. It\'s also what the pavement\'s doing'],['Happy New Year!','The echo gets back from the Rotwand at about three minutes past']]},
  por:{pal:[[0x4a9aff,0xf4f8ff],[0xffffff,0xffe0a0],[0xff5a4a,0xffc0a0],[0xffe05a,0xffa030],[0x50f0d0,0xd0fff0]],mix:{palm:5,peony:4,chrys:2,horse:2,ring:2},pat:'fish',paper:[0xf4e060,0xf4f1e6,0xe06a3a,0xf08ab0],
    zero:[['Both feet!','You land in it more or less together'],['Happy New Year!','Every boat in the harbour sounds its horn, including one that\'s for sale'],['Happy New Year!','A plate goes. Nobody looks round']]},
  hal:{pal:[[0xff9a30,0xffe070],[0x30e8d8,0xc0fff0],[0xff5a30,0xffb040],[0xb070ff,0xffc0f0]],mix:{ring:5,peony:4,palm:3,cross:2,mine:3},pat:'gourd',paper:[0xe2a22e,0xf06a2a,0x1f7f7c,0xf0e2c4],
    zero:[['Lift!','Everybody does. Last year goes up with the gourds'],['Lift!','Somebody\'s elder lifts a chair. With somebody in it'],['Happy New Year!','The Talking Stump has nothing to add']]},
  tav:{pal:[[0x5a8aff,0xffffff],[0xffc84a,0xff8a2a],[0xff5040,0xffd0a0]],mix:{horse:5,willow:4,chrys:3,mine:3,peony:2},pat:'kettle',paper:[0x2f4fa8,0xd9a441,0xc8452c,0xf4f2ea],
    zero:[['A road each!','Three go up together and come down as one'],['Happy New Year!','Somebody throws on the bench. It was that kind of year'],['Happy New Year!','The horses have seen it before']]},
  lan:{pal:[[0xff4a30,0xffd060],[0xffd060,0xffffff],[0xff90b0,0xffe8f0],[0x70f0a0,0xffe070],[0x90a0ff,0xffd0ff]],mix:{chrys:6,peony:4,ring:3,glit:3,willow:1},pat:'lantern',paper:[0xc8302a,0xe8c060,0xc8302a,0xf3e8cf],
    zero:[['The year turns!','The drum stops. For a moment so does everything'],['Happy New Year!','Everybody bows to everybody. It takes a while'],['Happy New Year!','An old lady straightens your collar']]}};
const NYP0={L:[0,-105],f:1,C:[0,-22.6,0],tb:[0,8.0,0],gates:[[-28,21],[28,21],[0,24]],box:[-26,26,-15,14.5]};
const NYP={ald:NYP0,var:NYP0,tav:NYP0,lan:NYP0,
  /* over the sea, so everybody has their back to the church */
  por:{L:[0,262],f:-1,C:[0,33.5,Math.PI],tb:[-6,19.5,0],gates:[[-30,-20],[30,-20],[-34,20]],box:[-24,24,-14,27]},
  hal:{L:[0,-95],f:1,C:[0,-10.6,0],tb:[3.4,6.4,0],gates:[[-25,10],[25,10]],box:[-23,20,-8.6,9.4]}};
/* whose midnight it is. On the 31st, somewhere's; on the 1st, somebody's who missed it */
const NYAT=[['Little Wethering','Upper Kettle','Port Elbow','Nether Biscuit','Great Snoring-on-Sea','Lower Lip','St Agnes-by-Mistake','Mumbling','Fort Damp','New Oldham Parva','Twice Brewed','Pott Hill','Long Pause','Much Later','Cape Reluctant','Saltmarsh Halt','Tuesday Island','Biggle','West East','Far Enough','Thrupp','Nearly','The Next Village','Next Door'],
  [null,'the night shift','whoever\'s doing the washing up','bakers','the ferry crew, who were in the middle','people who fell asleep','those people\'s children, who didn\'t','the marmots','anybody still looking for the other shoe','everybody who said they\'d be quick','the lost property office','couriers','couriers with a flat tyre','the band','the band\'s mothers','the pigeon men','anyone who blinked','late lunch','a man called Keith','the other queue','second thoughts','people who\'ve only just found the square','whoever has the ladder','last orders']];
const NY={S:null,D:[],G:new Map(),clock:null,sec:null,h:null,ev:[],i:0,held:new Map(),bar:-99,crowd:null,told:null,off:true,cnt:-99};
const nyDay=h=>{const d=new Date(h*36e5),m=d.getUTCMonth(),n=d.getUTCDate();return m===11&&n===31||m===0&&n===1;},nyBig=h=>{const d=new Date(h*36e5);return d.getUTCMonth()===0&&d.getUTCHours()===0;};
/* the show nearest to a moment (milliseconds), if there is one that day */
function nyWhen(ms){ms=ms||seaNow().getTime();const h=Math.round(ms/36e5);return nyDay(h)?{h,t:ms/1000-h*3600,big:nyBig(h),len:nyBig(h)?240:150}:null;}
/* the next one to start: its hour, or null if that was the last this year */
function nyNext(ms){ms=ms||seaNow().getTime();const h=Math.floor(ms/36e5)+1;if(nyDay(h))return h;return null;}
const nyFor=h=>{const d=new Date(h*36e5),i=d.getUTCHours();return d.getUTCMonth()===11?'Midnight in '+NYAT[0][i]:i?'Midnight, for '+NYAT[1][i]:'Midnight. The real one';},nyHm=h=>{const d=new Date(h*36e5);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};

/* ================= the script ================= */
function nyShow(S,w){const r=mulberry((w.h%99991)*7+SQUARES.indexOf(S)*1013+5),N=NYS[S.k],Q=NYP[S.k],f=Q.f,big=w.big,T=w.len,P_=N.pal.map(p=>p.map(h=>{const c=fwC(h);/* deeper than paint: it's light, and burns out towards white by itself */c.r=Math.pow(c.r,1.9);c.g=Math.pow(c.g,1.9);c.b=Math.pow(c.b,1.9);return c;})),W_=[];for(const k in N.mix)for(let i=0;i<N.mix[k];i++)W_.push(k);const E=[],ez=S.k==='por'?2.0:1;/* theirs are out at sea, so they're bigger */
  const add=(t,k,o)=>{o=o||{};const p=P_[o.p===undefined?Math.floor(r()*P_.length):o.p%P_.length],sw=r()<.3,x=o.x===undefined?(r()*2-1)*(k==='mine'?34:62)*ez:o.x*ez;E.push({t,k,p:o.pic,f,c:p[sw?1:0],c2:p[sw?0:1],x,y:(o.y===undefined?78+r()*42:o.y)*ez,z:Q.L[1]+(r()*2-1)*(o.pic?2:26),lx:k==='mine'?x:(o.lx===undefined?(r()*2-1)*24:o.lx),lz:Q.L[1]+(r()*2-1)*6,r:(o.r||(k==='willow'||k==='chrys'?44:k==='horse'?36:k==='palm'?46:37))*ez*(.88+r()*.24),q:ez>1?1.6:1,s:Math.floor(r()*9999)+r()});};
  const any=()=>W_[Math.floor(r()*W_.length)];
  /* on the stroke: five at once, a fan of them off the ground, and the country's own colour first */
  for(let i=0;i<5;i++)add(i===2?0:.12+i*.09,i===2?'chrys':'peony',{x:(i-2)*30,y:104-Math.abs(i-2)*13,p:i===2?0:i%2,r:i===2?54:34});for(let i=0;i<4;i++)add(.5+i*.16,'mine',{x:(i-1.5)*17,p:i});
  if(big){const y=String(new Date(w.h*36e5).getUTCFullYear());for(let i=0;i<4;i++)add(5.2+i*.38,'pat',{pic:y[i],x:f*(i-1.5)*30/ez,y:92,r:24,p:0,lx:f*(i-1.5)*22});}
  let t=big?11:4.6;const u=q=>q*T;while(t<u(.30)){add(t,any());if(r()<.28)add(t+.25,any());t+=1.35+r()*1.1;}
  add(u(.32),'pat',{pic:N.pat,x:0,y:96,r:34,p:0,lx:0});t=u(.32)+4.2;
  /* a quiet middle, all slow gold */while(t<u(.50)){add(t,r()<.7?'willow':'glit',{y:96+r()*28,p:r()<.6?0:undefined});t+=2.1+r()*1.0;}
  /* three together, one after another across the sky, a few times over */for(let k=0;k<(big?5:3);k++){const c=any(),p=Math.floor(r()*P_.length),d=r()<.5?1:-1;for(let i=0;i<3;i++)add(t+i*.42,c,{x:d*(i-1)*44,y:88+i*8,p});t+=3.4+r();}
  if(big)add(t+1,'pat',{pic:N.pat,x:0,y:98,r:36,p:1,lx:0});
  while(t<T-19){add(t,any());if(r()<.4)add(t+.3,r()<.5?'cross':any());if(r()<.22)add(t+.1,'mine');t+=1.25+r()*1.0;}
  /* everything that's left */t=T-17;while(t<T-4){add(t,any(),{r:30});t+=.62+r()*.22;}for(let i=0;i<4;i++)add(T-6+i*.5,'mine',{x:(i-1.5)*18});for(let i=0;i<6;i++)add(T-3+Math.abs(i-2.5)*.14,i%2?'willow':'chrys',{x:(i-2.5)*25,y:106,r:40,p:i%2?0:1});
  E.sort((a,b)=>a.t-b.t);return FWORK.calm?E.filter((e,i)=>i%2===0||e.k==='pat'):E;}

/* ================= what's put up for it ================= */
/* the clock: two poles, a board across them high enough to walk under, bulbs round the edge */
function nyClock(b,l,S,g){const[x,z,rot]=NYP[S.k].C,C=SQC[S.k],W=4.0,y0=3.5,y1=6.5;b.at(x,0,z,rot);l.at(x,0,z,rot);for(const e of[-1,1]){b.tube([e*(W+.10),-.3,0],[e*(W+.10),y1+.35,0],.10,.08,8,C.post,true);b.tube([e*(W+.10),y1+.35,0],[e*(W+.10),y1+.62,0],.13,.02,8,0xc9a45a,true);b.tube([e*(W+.10),2.2,0],[e*(W-.75),y0,0],.05,.05,6,C.post);}
  b.box(-W,y0,-.10,W,y1,.06,C.wood,true);b.box(-W-.02,y0-.10,-.13,W+.02,y0,.12,C.post,true);b.box(-W-.02,y1,-.13,W+.02,y1+.10,.12,C.post,true);
  /* a gable with the country's own colours in it */for(const s of[1,-1]){const q=(A,B,D,c)=>s>0?b.tri(A,B,D,c):b.tri(B,A,D,c);q([-W,y1+.10,s*.05],[W,y1+.10,s*.05],[0,y1+.92,s*.05],C.cl[0]);q([-W*.55,y1+.16,s*.06],[W*.55,y1+.16,s*.06],[0,y1+.66,s*.06],C.cl[1]);}
  for(let i=0;i<=18;i++){const u=lerp(-W+.1,W-.1,i/18);for(const y of[y0+.07,y1-.07])sqBulb(l,u,y,.10,.042,i%2?0xffe0a0:0xffb060);}for(let i=1;i<7;i++)for(const e of[-1,1])sqBulb(l,e*(W-.07),lerp(y0+.07,y1-.07,i/7),.10,.042,i%2?0xffe0a0:0xffb060);b.m=l.m=null;
  const cv=document.createElement('canvas');cv.width=1024;cv.height=352;const T=new THREE.CanvasTexture(cv);T.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(W*2-.34,2.63),new THREE.MeshBasicMaterial({map:T}));m.position.set(x+Math.sin(rot)*.085,(y0+y1)/2,z+Math.cos(rot)*.085);m.rotation.y=rot;g.add(m);const c=Math.cos(rot),s=Math.sin(rot);for(const e of[-1,1])sqRound(S,x+e*(W+.10)*c,z-e*(W+.10)*s,.16,5);return{cv,T,s:null};}
function nyFace(K,S,w,ms){const nx=nyNext(ms),t=w?w.t:null,C=SQC[S.k],L=[];let n=1;
  if(t!==null&&t>=-10.02&&t<0)L.push(String(Math.max(1,Math.ceil(-t))));
  else if(t!==null&&t>=0&&t<w.len+45){n=2;L.push(w.big?String(new Date(w.h*36e5).getUTCFullYear()):'Happy New Year',w.big?'Happy New Year':nyFor(w.h).replace('Midnight in ','to ').replace('Midnight, for ','to '));}
  else if(nx){n=2;const q=Math.max(0,Math.ceil((nx*36e5-ms)/1000)),m=Math.floor(q/60);L.push(m+':'+String(q%60).padStart(2,'0'),q<600?nyFor(nx):'Fireworks at '+nyHm(nx));}
  else{n=2;L.push('That\'s the lot','Mind how you go. See you next year');}
  const k=L.join('|');if(K.s===k)return;K.s=k;const c=K.cv.getContext('2d'),W=1024,H=352;c.fillStyle='#0d1018';c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';c.fillStyle=t!==null&&t>=-10&&t<w.len?'#ffe08a':'#ffcf7a';
  if(n===1){c.font='900 330px Rubik, sans-serif';c.fillText(L[0],W/2,H/2+16);}else{sqText(c,L[0],190,W-60,900);c.fillText(L[0],W/2,132);c.fillStyle='#e8dcc4';sqText(c,L[1],58,W-60,600);c.fillText(L[1],W/2,284);}K.T.needsUpdate=true;}
/* the table: a cloth, bottles in a tub, glasses in rows, sparklers in a jar */
function nyTable(b,l,S){const[x,z,rot]=NYP[S.k].tb,C=SQC[S.k],W=1.9;b.at(x,0,z,rot);b.box(-W,.74,-.42,W,.79,.42,C.wood,true);for(const e of[-W+.12,W-.12])for(const f of[-.32,.32])b.box(e-.035,0,f-.035,e+.035,.74,f+.035,C.wood);
  /* the cloth hangs in soft points */for(const s of[1,-1])for(let i=0;i<10;i++){const a=-W+i*.38,e=a+.38,c=i%2?C.cl[1]:C.cl[0],o=s*.43,q=(A,B,D)=>s>0?b.tri(A,B,D,c):b.tri(B,A,D,c);q([a,.62,o],[e,.62,o],[(a+e)/2,.42,o]);s>0?b.quad([a,.62,o],[e,.62,o],[e,.80,o],[a,.80,o],c):b.quad([e,.62,o],[a,.62,o],[a,.80,o],[e,.80,o],c);}b.quad([-W,.796,.43],[W,.796,.43],[W,.796,-.43],[-W,.796,-.43],C.cl[1]);
  /* sparklers in a jar */b.tube([-1.4,.80,0],[-1.4,.98,0],.075,.085,12,0x9ab8c0);for(let i=0;i<14;i++){const a=i*2.4,q=.05*Math.sqrt(i/14);b.tube([-1.4+Math.cos(a)*q,.84,Math.sin(a)*q],[-1.4+Math.cos(a)*q*2.4,1.20+.03*(i%3),Math.sin(a)*q*2.4],.004,.004,3,0xb8bcc0);b.tube([-1.4+Math.cos(a)*q*1.7,1.03,Math.sin(a)*q*1.7],[-1.4+Math.cos(a)*q*2.4,1.20+.03*(i%3),Math.sin(a)*q*2.4],.007,.006,4,0x5a5a60);}
  /* a tub of ice, with necks sticking out */b.tube([0,.80,0],[0,1.04,0],.26,.33,16,0xb8bec4);b.tube([0,1.02,0],[0,1.03,0],.31,.31,16,0xe4eef4,true);for(let i=0;i<6;i++){const a=i*1.05,q=.17,X=Math.cos(a)*q,Z=Math.sin(a)*q;b.tube([X,.98,Z],[X*1.5,1.18,Z*1.5],.042,.040,8,0x1f3a26);b.tube([X*1.5,1.18,Z*1.5],[X*1.8,1.32,Z*1.8],.036,.016,8,0x1f3a26);b.tube([X*1.72,1.28,Z*1.72],[X*1.9,1.37,Z*1.9],.020,.022,8,0xd8b050,true);}
  /* glasses */for(let i=0;i<12;i++){const X=.85+(i%4)*.24,Z=-.22+Math.floor(i/4)*.22;b.tube([X,.80,Z],[X,.806,Z],.035,.035,9,0xd4dee2,true);b.tube([X,.80,Z],[X,.90,Z],.005,.006,5,0xd4dee2);b.tube([X,.90,Z],[X,1.05,Z],.013,.031,9,0xc8d6da);b.tube([X,.92,Z],[X,1.02,Z],.012,.027,8,0xf0cc70,true);}b.m=null;sqSolid(S,x,z,W+.03,.45,rot,1.1);}

/* ================= people ================= */
/* where somebody could stand: clear of everything that's solid, on the paving, and off the path the strollers take */
function nySpots(S,r,n){const Q=NYP[S.k],[a,b,c,d]=Q.box,w=SQL[S.k].walk,out=[];for(let i=0;i<1600&&out.length<n;i++){const x=lerp(a,b,(r()+r())/2),z=lerp(c,d,(r()+r())/2),e=Math.hypot((x-w[0])/w[2],(z-w[1])/w[3]);if(Math.abs(e-1)<.11||Math.hypot(x-Q.tb[0],z-Q.tb[1])<2.5||out.some(q=>Math.hypot(q[0]-x,q[1]-z)<.95))continue;const[X,Z]=SQS.W(S,x,z);if(collideWorld(X,Z,.62,S.Y+.3).hit||Math.abs(surfaceH(X,Z,S.Y)-S.Y)>.06)continue;out.push([x,z]);}return out;}
const NYIT={glass:256,spark:512,bottle:1024,orb:2048};
function nyFolk(S,g){const r=mulberry(SQUARES.indexOf(S)*77+9),Q=NYP[S.k],hal=S.k==='hal',n=Math.round((hal?30:62)*(GFX.q>=2?1:GFX.q?.8:.45)),P_=nySpots(S,r,n),L=[],sky=Q.f>0?0:Math.PI,cold=landCold(S.x,S.z),K=S.k==='hal'||S.k==='lan'?.30:0;
  const one=(x,z,yaw,role,o)=>{const p=look(r,{x,z,yaw,role,y:0});p.cold=cold;p.va=variety(p);const hat=!p.va.y&&r()<.62||p.va.y&&r()<.3;if(hat)p.va={...p.va,y:3};if(cold&&r()<.5)p.va={...p.va,z:p.va.z|128};const it=NYIT[{toast:'glass',spark:'spark',pop:'bottle',lift:'orb'}[role]];p.v0=p.va;p.v1=it?{...p.va,z:p.va.z+it}:p.va;p.idle=r()<.4?4:r()<.35?1:0;p.turn=(r()-.5)*2.4;
    /* when they turn up, which way they come in, and how long they stay */const G=Q.gates.map(q=>[Math.hypot(q[0]-x,q[1]-z)+r()*9,q]).sort((A,B)=>A[0]-B[0])[0][1];p.g=[G[0]+(r()-.5)*4,G[1]+(r()-.5)*3];p.d=Math.hypot(p.g[0]-x,p.g[1]-z);p.v=1.15+r()*.35;p.on=-600+Math.pow(r(),.8)*505;p.off=60+r()*330;L.push(Object.assign(p,o||{}));return p;};
  /* a row of five, arm in arm: where there's room for all of them */let row=null;for(let i=0;i<P_.length&&!row;i++){const[x,z]=P_[i];if([-1.12,-.56,.56,1.12].every(u=>{const[X,Z]=SQS.W(S,x+u,z);return!collideWorld(X,Z,.34,S.Y+.3).hit;})&&!P_.some((q,j)=>j!==i&&Math.abs(q[1]-z)<.8&&Math.abs(q[0]-x)<1.9)){row=P_.splice(i,1)[0];}}
  if(row)for(let i=0;i<5;i++){const p=one(row[0]+(i-2)*.56,row[1],sky,'row',{on:-420,off:240,turn:0});p.phase=1.3;p.size=.97+.02*(i%3);}
  P_.forEach(([x,z],i)=>{if(i<4&&i<P_.length-6){/* two who've come together, and by midnight are holding on to each other */const a=r()*6.28,s=Math.sin(a)*.21,c=Math.cos(a)*.21,on=-560+r()*300,off=120+r()*200;one(x-s,z-c,a+Math.PI,'hug',{on,off,turn:0});one(x+s,z+c,a,'hug',{on:on+1,off:off+1,turn:0});return;}
    const role=i<6?'pop':i<12?'spark':r()<K?'lift':r()<.42?'toast':'cheer';one(x,z,sky+(r()-.5)*.5,role);});
  /* and somebody who was going to stay up for all of it */const B=SQL[S.k].benches,bq=B[B.length-1];if(bq){const c=Math.cos(bq[2]),s=Math.sin(bq[2]);const p=one(bq[0]+.42*c,bq[1]-.42*s,bq[2],'sleep');p.va=p.v0=p.v1={...p.va,y:3};p.bench=true;}
  const G=new THREE.Group(),by={};for(const p of L)(by[p.kind]=by[p.kind]||[]).push(p);const C=[];for(const k in by){const m=crowd(BODY[k],pplMat,by[k].length);m.count=by[k].length;G.add(m);C.push(m);by[k].forEach((p,i)=>{p.m=m;p.i=i;putPerson(m,i,p,0,-60,0,0,0,0);});}g.add(G);
  /* what's in raised hands: the end of a sparkler, a gourd with a light in it */const sp=[],gl=[];for(const p of L){if(p.role==='spark')sp.push({p:nyHand(p,.545),r:p});if(p.role==='lift')gl.push({p:nyHand(p,.70),r:p,c:S.k==='lan'?0xff7a40:0xffa040});if(p.role==='pop')p.tip=nyHand(p,.56);}
  return{L,C,G,sp,gl};}
/* where something in the right hand gets to when the arm's up (pose 7 in js/people.js, holding still) */
function nyHand(p,y){let q=[.214,y,0];const rx=(o,a)=>{const c=Math.cos(a),s=Math.sin(a),Y=q[1]-o[1],Z=q[2]-o[2];q=[q[0],o[1]+Y*c-Z*s,o[2]+Y*s+Z*c];},w=p.va.w;rx([0,1.13,0],.35);rx([0,1.385,0],2.25);{const a=-.10,X=q[0]-.185*w,Y=q[1]-1.385,c=Math.cos(a),s=Math.sin(a);q=[.185*w+X*c-Y*s,1.385+X*s+Y*c,q[2]];}if(p.fk)q[0]+=(p.fk.body[1]%1-.5)*.044;   /* broader or narrower shoulders: folk.js */
  const k=p.size*p.va.s,c=Math.cos(p.yaw),s=Math.sin(p.yaw);return[p.x+(q[0]*c+q[2]*s)*k,q[1]*k,p.z+(-q[0]*s+q[2]*c)*k];}
/* [pose, whether they've got the thing in their hand] */
function nyPose(p,t,T){const R=p.role,on=t>-3&&t<13||t>T-15&&t<T+9,w=t>-10&&t<T+20;if(R==='sleep')return[10.45,0];if(R==='row')return[t>-60&&t<T+30?8:0,0];if(R==='hug')return[t>.4+p.phase*.3&&t<24||t>T-2&&t<T+18?8.6:w?9:p.idle===1?0:p.idle,0];
  if(R==='spark')return[t>-20&&t<T+4?7:w?9:0,t>-20&&t<T+4?1:0];if(R==='lift')return[t>-1&&t<T?7:w?9:0,t>-1&&t<T?1:0];if(R==='pop'){const q=nyPops(p,T).some(a=>t>a-2.5&&t<a+3);return[q?7:on?6:w?9:p.idle,q?1:0];}
  if(R==='toast')return[on||(t+p.phase*9)%31<6&&w?7:w?9:p.idle,on||(t+p.phase*9)%31<6&&w?1:0];return[on?6:w?9:p.idle,0];}
const nyPops=(p,T)=>p.pops||(p.pops=[.2+p.phase*.22,16+p.phase*4,58+p.phase*7,T-9+p.phase*.5]);
/* t: seconds from the first bang, or null if there's nothing on for hours. all: put everybody, not only whoever's moving */
function nyFolkTick(F,S,w,dt){const t=w?w.t:-9999,T=w?w.len:150;let dirty=false;for(const p of F.L){let s=0;/* not here, coming, here, going */const a=p.on,b=a+p.d/p.v,c=T+p.off,d=c+p.d/p.v;s=p.role==='sleep'?t>-3000?2:0:t<a||t>d?0:t<b?1:t<c?2:3;
    if(!s){if(p.s!==0){p.s=0;p.po=null;putPerson(p.m,p.i,p,0,-60,0,0,0,0);dirty=true;}continue;}
    if(s!==2){const k=s===1?(t-a)/(b-a):1-(t-c)/(d-c),x=lerp(p.g[0],p.x,k),z=lerp(p.g[1],p.z,k),y=Math.atan2(-(p.x-p.g[0]),-(p.z-p.g[1]))+(s===3?Math.PI:0);p.va=p.v0;const ph=p.phase;p.phase=(t*p.v*4.1+ph*0+p.d)%6283.2;putPerson(p.m,p.i,p,x,0,z,y,1,0);p.phase=ph;p.s=s;p.po=null;dirty=true;continue;}
    const[po,it]=nyPose(p,t,T),up=t>-14&&t<T+16,k=po+(it?100:0)+(up?1000:0);if(p.po===k&&p.s===2)continue;p.po=k;p.s=2;p.va=it?p.v1:p.v0;putPerson(p.m,p.i,p,p.x,p.y||0,p.z,p.yaw+(up||p.role==='sleep'?0:p.turn),0,po);dirty=true;}
  if(dirty)for(const m of F.C){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.iMisc.needsUpdate=true;}}

/* ================= put it up, take it down ================= */
function*nyBuild(S){const o={S};NY.G.set(S.k,o);const g=o.g=new THREE.Group(),b=new GB(),l=new GB();o.cols=[];feCols(o,()=>{o.clock=nyClock(b,l,S,g);nyTable(b,l,S);});yield;
  /* flags across the middle, in the colours of the paper */const L=SQL[S.k].P,n=L.length;for(const i of n>8?[1,2]:[1])sqString(b,l,[L[i][0],4.5,L[i][1]],[L[n-1-i-(n>8?1:0)][0],4.5,L[n-1-i-(n>8?1:0)][1]],.6,46,'flag',NYS[S.k].paper);yield;
  for(const[q,m]of[[b,sqMat],[l,sqGlow]]){const M=new THREE.Mesh(q.build(),m);if(m===sqMat)M.castShadow=GFX.q>=1;g.add(M);}yield;o.F=nyFolk(S,g);S.avoid=o.F.L;S.g.add(g);
  const[x,z,rot]=NYP[S.k].tb,at=(u,v)=>[x+u*Math.cos(rot)+v*Math.sin(rot),z-u*Math.sin(rot)+v*Math.cos(rot)],ok=()=>!NY.off&&nyOn();
  if(!S.nySpots){S.nySpots=true;sqSpot(S,...at(-1.4,.9),.95,()=>ok()?'E: Light a sparkler':'',()=>nyAsk(S,3));sqSpot(S,...at(0,.9),.85,()=>ok()?'E: Pop a bottle':'',()=>nyAsk(S,4));
    sqSpot(S,...at(1.4,.9),1.0,()=>{if(!ok())return'';const m=nyMate(S);return m?'E: Raise a glass to '+m.name:'E: Raise a glass';},()=>nyAsk(S,6));
    for(const v of[-6.5,0,6.5]){const C=NYP[S.k].C,f=NYP[S.k].f;sqSpot(S,C[0]+v,C[1]+f*6.4,4.2,()=>{const w=ok()&&nyWhen();return w&&w.t>-60&&w.t<-1&&performance.now()-NY.cnt>9000?'E: Join the countdown':'';},()=>nyAsk(S,5));}}
  o.ok=true;}
const nyOn=()=>!!(seaEvent()&&seaEvent().k==='newyear'||nyWhen());
function nyDown(){for(const o of NY.G.values()){feUncol(o);if(o.S)o.S.avoid=o.S.fe?o.S.fe.W:null;if(o.seat){SEATS.push(o.seat);o.seat=null;}if(o.g){if(o.g.parent)o.g.parent.remove(o.g);o.g.traverse(q=>{if(q.geometry&&!q.isInstancedMesh)q.geometry.dispose();});}if(o.F)for(const m of o.F.C)m.geometry.dispose();}NY.G.clear();NY.S=null;NY.h=null;FWORK.dusk=0;fwOff();if(NY.crowd)NY.crowd.g.gain.value=0;}

/* ================= E ================= */
const NYSAID={3:'lit a sparkler',4:'popped a bottle',5:'is counting',6:'raised a glass'};
const nyMate=S=>{for(const m of COOP.mates.values())if(m.s.foot&&Math.hypot(m.fx-FT.x,m.fz-FT.z)<4.5)return m;return null;};
function nyAsk(S,a){const n=performance.now();if(n-(NY.at||0)<900)return;NY.at=n;if((a===3||a===6)&&P.job&&P.job.at==='hand'){toast('Not with a parcel in your arms');return;}
  if(a===3&&NY.held.get('me')&&NY.held.get('me').k===3){toast('One at a time','It\'s still going');return;}sqAct(S,a);const w=nyWhen(),m=nyMate(S);
  if(a===3)toast(...pick([['It catches','You write your name in the air and spell it wrong'],['Fizz','Arm\'s length. Everybody says so'],['It catches','For half a minute you\'re the brightest thing here']]));
  else if(a===4)toast(...pick([['Pop!','The cork is last seen heading for the stalls'],['Pop!','Mostly on your sleeve'],['Pop!','It\'s elderflower. Nobody minds']]));
  else if(a===5)toast(...pick([['Louder!','The whole square\'s doing it now'],['You start at the wrong number','So does everybody'],['You\'re counting','Somebody beside you is counting in biscuits']]));
  else if(m)toast('To '+m.name,...[pick(['Safe roads, and dry gloves','For the parcels you got there, and the one you didn\'t','May nothing be flat but the road'])]);else toast(...pick([['Cheers','A stranger clinks you, and means it'],['To whoever\'s not back yet','Somebody else says it too'],['To dry gloves','It\'s all anybody wants'],['Cheers',w&&w.t>0?'You\'re in it now':'Not long']]));}
/* what everybody sees. who: another rider, or null for you */
function nyDo(S,a,who){if(!nyOn())return;const id=who?who.name:'me',now=performance.now(),t=nyT(),x=who?who.fx:FT.x,z=who?who.fz:FT.z,yaw=(who?who.fyaw:FT.yaw)-S.th,[u,v]=SQS.loc(S,x,z),fx=-Math.sin(yaw),fz=-Math.cos(yaw);
  if(a===3){NY.held.set(id,{k:3,until:now+32000});for(let i=0;i<5;i++)AMB.later.push([i*6.3,()=>{const h=NY.held.get(id);if(h&&h.k===3&&NY.dist<200&&!P.inside)sfxAt('ny-sparkler',.45,x,S.Y+1.3,z);}]);}
  else if(a===4){const p=[u+fx*.55,1.25,v+fz*.55];if(FWORK.S===S)fwSpray(p,t+.15,Math.floor(now)%997+1);NY.held.set(id,{k:4,until:now+2600});nyPop(...SQS.W(S,p[0],p[2]),S.Y+1.3,.9);}
  else if(a===5){NY.cnt=who?NY.cnt:now;NY.shout=now+12000;sfxAt('club-cheer',.35,x,S.Y+1.5,z,1);}
  else if(a===6){NY.held.set(id,{k:6,until:now+7000});for(let i=0;i<3;i++)synTone(2350+i*410,2340+i*410,.5,.045,'sine',[x,S.Y+1.4,z],.28+i*.012);}}
/* a cork: a hollow knock and a rush after it */
const nyPop=(x,z,y,v)=>{if(SFX['ny-cork']&&SFX['ny-cork'].length){sfxAt('ny-cork',.9*v,x,y,z);return;}synTone(420,120,.07,.30*v,'sine',[x,y,z]);synNoise(1500,.9,.05,.32*v,[x,y,z]);synNoise(5200,.8,.9,.05*v,[x,y,z],.06);};
const nyT=()=>{const w=nyWhen();return w?w.t:0;};

/* a sparkler, a bottle or a glass, held up in front: yours and theirs */
let _nyG=null;function nyThings(){if(_nyG)return _nyG;const s=new GB(),b=new GB(),c=new GB();s.tube([0,-.05,0],[0,.24,0],.0016,.0016,5,0xb0b4b8);s.tube([0,.08,0],[0,.24,0],.0030,.0027,6,0x55555c,true);b.tube([0,-.16,0],[0,.02,0],.040,.040,12,0x244a2c);b.tube([0,.02,0],[0,.10,0],.040,.015,12,0x244a2c);b.tube([0,.10,0],[0,.17,0],.015,.014,10,0xd8b050,true);b.tube([0,-.12,0],[0,-.03,0],.0406,.0406,12,0xf0e6cc);
  c.tube([0,-.085,0],[0,-.080,0],.032,.030,12,0xd8e2e6,true);c.tube([0,-.08,0],[0,.02,0],.004,.0045,6,0xd8e2e6);c.tube([0,.02,0],[0,.17,0],.013,.030,14,0xcfdce0);c.tube([0,.17,0],[0,.02,0],.029,.012,14,0xe4ecee);c.tube([0,.03,0],[0,.13,0],.0115,.0232,12,0xf0cc70,true);return _nyG={3:s.build(),4:b.build(),6:c.build()};}
const _nyV=new THREE.Vector3();
function nyHold(c,h){let G=c.nyG;if(!h){if(G)G.visible=false;return;}if(!G||G.k!==h.k){if(G)c.g.remove(G);G=c.nyG=new THREE.Mesh(nyThings()[h.k],furnMat);G.k=h.k;G.frustumCulled=false;c.g.add(G);}G.visible=true;
  const S=c.sho,P1=c.pole||(c.pole=_V(0,0,0)),t=FX.time.value,mx=(S[0].x+S[1].x)/2,my=(S[0].y+S[1].y)/2,mz=(S[0].z+S[1].z)/2,up=h.k===6?-.03+.10*Math.max(0,Math.sin(Math.min(3.14,(h.until-performance.now())/7000*3.14*2))):h.k===3?.03+.02*Math.sin(t*2.1):-.08;
  c.wr[1].set(mx+.25+(h.k===3?.05*Math.sin(t*2.7):0),my+up,mz-.51);P1.set(.75,-.7,.25);c.mitt[1].visible=true;courierArm(c,1,bend(S[1],c.wr[1],ARM[0],ARM[1],P1,c.j));mittPalm(c,1,c.fp?1.5:.15);
  /* it stands up out of the fist, whichever way the forearm goes */_nyV.set(0,-.085,0).applyQuaternion(c.mitt[1].quaternion);G.position.copy(c.wr[1]).add(_nyV);G.rotation.set(h.k===4?-.25:-.12,0,h.k===3?.10*Math.sin(t*2.7):-.05);}
{const f=courierWalk;courierWalk=function(c,...a){f(c,...a);if(NY.off){if(c.nyG)c.nyG.visible=false;return;}const h=c.nyH;nyHold(c,h&&!c.carry&&!c.lie&&!c.sit&&!c.grab?h:null);};}

/* ================= every frame ================= */
NY.t=0;NY.cl=0;NY.last=-1e9;
function nyTick(dt,live){if((NY.t-=dt||0)<=0){NY.t=.5;const on=nyOn();if(!on){if(!NY.off){NY.off=true;NY.held.clear();nyDown();}return;}NY.off=false;NY.dist=1e9;let near=null;const x=bodyX(),z=bodyZ();
    for(const S of SQUARES){const d=Math.hypot(S.x-x,S.z-z);if(d<NY.dist){NY.dist=d;near=S;}if(S.ok&&!S.busy&&!NY.G.has(S.k)&&d<1300){NY.G.set(S.k,{S});soon({x:S.x,z:S.z,r:1300,must:60},()=>nyBuild(S));}const o=NY.G.get(S.k);if(o&&o.ok){o.g.visible=d<1300;o.F.G.visible=d<260;}}
    NY.S=NY.dist<6500?near:null;}
  if(NY.off)return;const ms=seaNow().getTime(),w=nyWhen(ms),S=NY.S,o=S&&NY.G.get(S.k),t=w?w.t:null;
  /* dusk, if it isn't dark: a minute's worth, going by how near you are */
  {let k=0;if(t!==null&&S)k=smooth(-80,-22,t)*(1-smooth(w.len+14,w.len+75,t))*smooth(1500,850,NY.dist);FWORK.dusk=k;}
  if(!S)return fwOff();
  const act=t!==null&&t>-45&&t<w.len+22;
  if(act){const Y=S.Y??S.h??{ald:30.45,por:4.7,lan:491.1}[S.k]??0;fwOn(S,Y);if(t<NY.last-2&&FWORK.S)/* the clock's been put back: from the top */{fwOff();fwOn(S,Y);NY.h=null;}NY.last=t;if(NY.h!==w.h||NY.k!==S.k){NY.h=w.h;NY.k=S.k;NY.i=0;NY.ev=nyShow(S,w);NY.pi=0;NY.did=0;NY.pops=[];if(o&&o.ok){for(const p of o.F.L)if(p.role==='pop'){p.pops=null;for(const a of nyPops(p,w.len))NY.pops.push([a,p]);}NY.pops.sort((a,b)=>a[0]-b[0]);NY.lit=false;}}
    if(o&&o.ok&&!NY.lit&&t>-22){NY.lit=true;fwEmbers(o.F.sp.map(q=>({p:q.p,t0:-20+q.r.phase*.6,t1:w.len+3})),o.F.gl.map(q=>({p:q.p,t0:-1,t1:w.len,c:q.c})));}
    while(NY.i<NY.ev.length&&NY.ev[NY.i].t-FWRISE<=t)fwShell(NY.ev[NY.i++],t);
    if(o&&o.ok)while(NY.pi<NY.pops.length&&NY.pops[NY.pi][0]<=t){const[a,p]=NY.pops[NY.pi++];if(t-a<2){fwSpray(p.tip,a,Math.floor(p.phase*100)+1);if(live&&NY.dist<70){const[X,Z]=SQS.W(S,p.x,p.z);nyPop(X,Z,S.Y+2,.7);}}}
    if(NY.did<1&&t>=0){NY.did=1;if(t<6&&S.ok)nyZero(S,w,live);}if(NY.did<2&&t>=w.len-1){NY.did=2;if(S.ok){fwPaper(t,NYS[S.k].paper,20,11,w.h%97);if(live&&NY.dist<200){const[X,Z]=SQS.W(S,0,4);sfxAt('race-cheer',.8,X,S.Y+2,Z);}}}
    fwTick(dt,t,live);
    if(live)for(const[id,h]of NY.held)if(h.k===3&&FWORK.S===S){const c=id==='me'?MYSELF&&MYSELF.walk:nyBody(id);if(c&&c.nyG&&c.nyG.visible)nySpark(S,c,t,dt);}}
  else if(FWORK.S){const any=[...NY.held.values()].some(h=>h.k===3||h.k===4);if(!any)fwOff();}
  /* a sparkler or a bottle at any other time of the day */if(!act){let any=false;for(const h of NY.held.values())any=any||h.k===3||h.k===4;if(any&&S.ok&&NY.dist<200){fwOn(S,S.Y);const q=t===null?ms/1000%3600:t;NY.h=null;for(const[id,h]of NY.held)if(h.k===3){const c=id==='me'?MYSELF&&MYSELF.walk:nyBody(id);if(c&&c.nyG&&c.nyG.visible)nySpark(S,c,q,dt);}fwTick(dt,q,live);}}
  {const n=performance.now();for(const[id,h]of NY.held)if(n>h.until||id!=='me'&&!nyBody(id))NY.held.delete(id);if(MYSELF)MYSELF.walk.nyH=NY.held.get('me')||null;for(const m of COOP.mates.values())m.walk.nyH=NY.held.get(m.name)||null;}
  if(!o||!o.ok||NY.dist>260){if(NY.crowd)NY.crowd.g.gain.value=0;return;}
  nyFace(o.clock,S,w,ms);nyFolkTick(o.F,S,w,dt);
  /* whoever's asleep has the bench */if(!o.seat){const p=o.F.L.find(p=>p.role==='sleep');if(p&&p.s===2){const[X,Z]=SQS.W(S,p.x,p.z),i=SEATS.findIndex(q=>Math.hypot(q.x-X,q.z-Z)<.3);if(i>=0){o.seat=SEATS.splice(i,1)[0];SITS.t=0;}else o.seat=null;}}
  /* the crowd, and the count */
  if(audio&&audio.L){if(!NY.crowd)NY.crowd=ambLoop('race-crowd',true);if(NY.crowd){const[X,Z]=SQS.W(S,0,0);setPos(NY.crowd.pan,X,S.Y+2,Z);const q=t===null?0:smooth(-600,-20,t)*(1-smooth(w.len+60,w.len+330,t));NY.crowd.g.gain.setTargetAtTime(live&&!W.mute&&!P.inside?q*(t>-12?1.0:.5):0,audio.ac.currentTime,.5);}}
  if(live&&t!==null&&t<0&&t>-10.2&&!P.inside){const s=Math.ceil(-t);if(s!==NY.sec){NY.sec=s;const[X,Z]=SQS.W(S,NYP[S.k].C[0],NYP[S.k].C[1]),v=NY.dist<120?1:.4;synTone(s<4?660:520,s<4?655:516,.16,.16*v,'triangle',[X,S.Y+4,Z]);for(let i=0;i<4;i++)synNoise(420+i*170,2.2,.16,.05*v*(performance.now()<(NY.shout||0)?1.7:1),[X+(i-1.5)*5,S.Y+1.6,Z+NYP[S.k].f*9],.02*i);if(NY.dist<60&&P.foot)toast(String(s),NY.cnt>performance.now()-12000?'You\'re louder than you meant to be':'');}}
  if(live&&t!==null&&t<-20&&t>-600&&NY.dist<70&&NY.told!==w.h){NY.told=w.h;toast(nyFor(w.h),'In '+(t<-60?Math.ceil(-t/60)+' minutes':'under a minute')+'. Find somewhere to stand');}}
const nyBody=id=>{for(const m of COOP.mates.values())if(m.name===id)return m.walk;return null;};
function nySpark(S,c,t,dt){const G=c.nyG;c.g.updateMatrixWorld(true);_nyV.set(0,.24,0).applyMatrix4(G.matrixWorld);const[u,v]=SQS.loc(S,_nyV.x,_nyV.z);fwSparks([u,_nyV.y-FWORK.m.position.y,v],t,FWORK.calm?1:Math.min(5,Math.max(1,Math.round((dt||.016)*190))),c===(MYSELF&&MYSELF.walk)?.009:.03);}
/* the stroke itself */
function nyZero(S,w,live){const N=NYS[S.k],[X,Z]=SQS.W(S,0,4),near=NY.dist<200,k=S.k;fwPaper(0,N.paper,20,11,w.h%89+1);if(k==='tav')SQT.flare=40;if(k==='ald'||k==='hal')SQT.surge=24;
  if(k==='lan'&&S.season&&S.season.k==='winter')for(let i=0;i<13;i++)AMB.later.push([.4+i*1.5,()=>{if(NY.S===S)sqEffect(S,1);}]);
  if(!live)return;const at=(n,v,d)=>AMB.later.push([d,()=>{if(NY.dist<700)sfxAt(n,v,X,S.Y+5,Z);}]);
  if(near){sfxAt('race-cheer',1.0,X,S.Y+2,Z);AMB.later.push([1.2,()=>sfxAt('club-cheer',.8,X,S.Y+2,Z)]);AMB.later.push([14,()=>{if(NY.S===S)sqTune(S,1.1);}]);if(P.foot&&!P.inside)toast(...(w.big?['Happy New Year!','The real one. You made it, and so did the bike']:pick(N.zero)));}
  if(k==='ald')for(let i=0;i<6;i++)at('tower-bell',.8,.2+i*2.6);else if(k==='var')for(let i=0;i<12;i++)at('mine-bell',.7,.2+i*1.7);else if(k==='por')for(let i=0;i<4;i++)at('ferry-horn',.9,.6+i*1.9+(i%2)*.4);else if(k==='lan'||k==='hal')for(let i=0;i<16;i++)at('yu-drumhit',.8,.2+i*.62-(i>8?(i-8)*.12:0));}
{const f=squareTick;squareTick=function(dt,live){f(dt,live);nyTick(dt,live);};}
