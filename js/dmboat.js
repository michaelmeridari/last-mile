/* ================= Nino's boats =================
   Being carried by anything that moves (DMRD) is in js/dmcarry.js, always loaded. */
dmrdWrap();
/* ================= Nino's boats =================
   Two of them, alongside at the end of the long jetty. Anybody may take one out: whoever sits at the wheel says where it is, for everybody.
   Get out anywhere there's a landing and she waits there while you're about, then goes home by herself. Nothing can hurt her.
   The pots are a shift on shift.js (light half in js/dmwork.js): eight of them in a row along the coast, east past Cala Serena one time and
   west to Capo Lanterna the next. Two are marked at once, so two boats can share them out. */
const DMBT={x0:DMB.x0+1200,z1:2900,L:5.4,max:15.5,
  berth:[[38890,-7315.25,-Math.PI/2],[38912,-7315.25,-Math.PI/2],/* and four for boats people have bought (js/dmyacht.js) */[38879,-7315.25,-Math.PI/2],[38901,-7315.25,-Math.PI/2],[38876,-7324.6,-Math.PI/2],[38924,-7324.6,-Math.PI/2]],
  /* where you can land: [x, z of the boat, yaw, x, z where you step out, name] */
  land:[[41607,-4992.9,-Math.PI/2,41607,-4996,'Cala Serena'],[41603.3,1622,0,41600.7,1622,'Isola Rosetta'],[41596.9,1622,0,41599.5,1622,'Isola Rosetta']],
  /* what it can't go through: x0,x1,z0,z1 */
  walls:[[37900,39165,-7470,-7437],[38895.5,38904.5,-7445,-7320],[38871,38929,-7323.2,-7316.2],[38882.5,38895.5,-7436,-7328],[38904.5,38917.5,-7436,-7328],[38196,38203,-7445,-7350],[38190,38196,-7436,-7355],[38203,38209,-7436,-7355],[39142,39161,-7445,-7229],[41603,41611,-5056,-4994.6],[41530,41850,-5070,-5043],[41598.4,41601.8,1614.8,1664]]};
const DMBO={ready:false,B:[],pots:null,spot:null,h:null,t:0,said:-99,catch:[[],[],[],[],[],[]],dol:null,nino:null,side:0};
try{DMBO.side=+localStorage.getItem('lm-pots')||0;}catch(_){}
DMBO.B=[0,1,2,3,4,5].map(i=>{const[x,z,yaw]=DMBT.berth[i];return{i,own:i>1,x:i>1?1e7:x,z,yaw,v:0,vx:0,vz:0,st:0,roll:0,pit:0,home:i<2,g:null,wt:0,bump:0,tr:[]};});
const dmbOut=(x,z)=>-dmShore(x,z),dmbWall=(x,z,r)=>{for(const w of DMBT.walls)if(x>w[0]-r&&x<w[1]+r&&z>w[2]-r&&z<w[3]+r)return w;return null;};
const dmbWet=(x,z)=>x>DMBT.x0&&x<DMB.x1-300&&z<DMBT.z1&&!dmbWall(x,z,1.15)&&(z<-7100&&z>-7437&&x>37960&&x<39140||x>41545&&x<41855&&z<-4900&&z>-5043||dmbOut(x,z)>9)&&dmFumo(x,z)<-9&&dmRosa(x,z)<-5;
/* how far off the land is, whichever land's nearest, and the way out to sea from here */
const dmbOff=(x,z)=>Math.min(dmbOut(x,z),-dmFumo(x,z),-dmRosa(x,z)),dmbAway=(x,z)=>{const d=dmbOff(x,z),gx=dmbOff(x+6,z)-d,gz=dmbOff(x,z+6)-d,l=Math.hypot(gx,gz)||1;return[gx/l,gz/l];};
/* who's at the wheel of b: 'me', a mate's {m,v}, or nobody */
const dmbWho=b=>{const o=dmrdMine();if(o&&o.k==='b'&&o.seat===b.i*2)return'me';return dmrdMates('b').find(q=>q.v.i===b.i*2)||null;};
const dmbIn=b=>{const o=dmrdMine();return(o&&o.k==='b'&&o.seat>>1===b.i?1:0)+dmrdMates('b').filter(q=>q.v.i>>1===b.i).length;};
const dmbMine=()=>{const o=dmrdMine();return o&&o.k==='b'?DMBO.B[o.seat>>1]:null;};

/* ---------- the pots ---------- */
const DMBR=[  /* km, roughly: they're moved to a good distance off the rocks */
 [[39.42,6.86],[39.9,6.15],[40.3,5.55],[40.72,5.12],[41.12,4.5],[41.66,4.62],[42.32,4.42],[42.72,5.2]],
 [[37.6,6.9],[37.2,6.2],[37.08,5.45],[36.75,4.85],[36.55,4.15],[36.62,3.45],[36.6,2.85],[36.1,2.55]]];
function dmbPots(side){const K='p'+side;if(DMBO[K])return DMBO[K];return DMBO[K]=DMBR[side].map(([e,n],i)=>{let x=e*1000,z=-n*1000;const want=46+(i*37%23);for(let k=0;k<40;k++){const d=dmbOut(x,z),gx=(dmbOut(x+12,z)-d)/12,gz=(dmbOut(x,z+12)-d)/12,l=Math.hypot(gx,gz)||1,m=clamp((want-d)*.5,-40,40);x+=gx/l*m;z+=gz/l*m;if(Math.abs(want-d)<2)break;}return{i,x,z};});}
const dmbSide=S=>shiftHash(S.key)%2,dmbOn=()=>SHF.on&&SHF.on.job.id==='pots'?SHF.on:null;
const dmbShift=()=>{const S=dmbOn();if(S)return S;const m=shiftMates(shiftJob('pots'))[0];if(!m)return null;if(!DMBO.spec||DMBO.spec.key!==m.s.key)DMBO.spec={key:m.s.key,tk:[]};m.s.tk=DMBO.spec.tk;return m.s;};
/* what's in them: [name, keep it?, what's said when it's right, when it's not] */
const DMB_C={l:['a big pearl',1,'"Look at her. LOOK at her."','"You threw back the big one. I need to sit down."',12],c:['a middling pearl',1,'"A good honest pearl. There."','"That was somebody\'s earring!"',6],s:['a seed pearl',0,'"Too small. Back in she goes. Come back when you\'re a necklace."','"This one is a CRUMB."'],o:['an oyster that\'s not ready',0,'"Shut tight. She\'ll tell us when."','"You can\'t rush an oyster. I\'ve tried shouting."'],p:['a black pearl',1,'"Madonna. A black one. Sit down. No, steer. No, sit down."','"THE BLACK ONE? In the SEA?"',30],b:['a boot',1,'"A left one! I have the right."','"That was MY boot."'],w:['a message in a bottle',1,'"It says: please return the bottle."','"We\'ll never know now."'],k:['a crown',1,'"Tin. Or is it? It\'s tin."','"The sea can keep the monarchy."'],n:['Nino\'s hat',1,'"My HAT! Eleven years!"','"...Was that my hat?"']};
function dmbTicket(i,r){const T={seed:r(),wait:1e5,s:[]},odd=['b','w','k','n'];T.s=i===0?['c','s','l']:r()<.5?['l','c','s']:r()<.5?['s','c','o','c']:['c','o','l'];if(i>1&&r()<.14)T.s.push('p');if(i%3===2)T.s[1+Math.floor(r()*2)]=odd[(i/3|0)%4===0?Math.floor(r()*3):i===5?3:Math.floor(r()*3)];return T;}
const dmbPos=T=>dmbPots(dmbSide(dmbShift()||{key:'aaa'}))[T.i];
/* the nearest that's open and that nobody's at already */
function dmbNext(b){const S=dmbOn();if(!S)return null;let q=null,bd=1e9;for(const T of openTickets()){if(T.i>7)continue;const p=dmbPos(T),busy=[...COOP.mates.values()].some(m=>m.s.shf&&m.s.shf.bo&&m.s.shf.bo.i===T.i&&m.s.dm&&m.s.dm.v&&m.s.dm.v.i>>1!==b.i),d=Math.hypot(p.x-b.x,p.z-b.z)+(busy?5000:0);if(d<bd){bd=d;q={T,p,d};}}return q;}

/* ---------- driving ---------- */
function dmbDrive(b,dt,live){const f=live&&!phoneOpen&&!SHF.work?(keys['w']||keys['arrowup']?1:0)-(keys['s']||keys['arrowdown']?1:0):0,s=live&&!phoneOpen&&!SHF.work?(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0):0;
  b.st+=(s-b.st)*Math.min(1,dt*3.2);b.home=false;
  /* somebody's hauling, or she's tying up: she's held where she's wanted */
  const H=dmbHeld(b);if(H){const k=1-Math.exp(-dt*2.6),dx=H.x-b.x,dz=H.z-b.z;b.x+=dx*k;b.z+=dz*k;b.yaw=turn_(b.yaw,H.yaw,k);b.vx=b.vz=0;b.v=Math.max(0,b.v-dt*8);b.held=Math.hypot(dx,dz)<.5;return;}b.held=false;
  /* room to open her up, well away from the rocks */const open=smooth(90,260,dmbOff(b.x,b.z)),want=f>0?DMBT.max+11.5*open:f<0?-2.6:0;b.v+=clamp(want-b.v,-(f<0&&b.v>0?6.5:b.v>DMBT.max&&f>0?5:2.0)*dt,3.6*dt);b.yaw-=b.st*dt*.92*clamp(b.v/3.2,-1,1)*(1-.36*clamp(b.v/DMBT.max,0,1));
  const hx=-Math.sin(b.yaw),hz=-Math.cos(b.yaw),k=1-Math.exp(-dt*2.3);b.vx+=(hx*b.v-b.vx)*k;b.vz+=(hz*b.v-b.vz)*k;
  /* rocks, quays and other people's yachts: a soft bump, and she slides along */
  /* off the jetty first */if(b.v>0&&b.z>-7316.2&&b.z<-7314.6&&b.x>38866&&b.x<38934)b.z+=dt*1.7;const ok=(x,z)=>dmbWet(x,z)&&dmbWet(x+hx*2,z+hz*2)&&dmbWet(x-hx*1.8,z-hz*1.8),nx=b.x+b.vx*dt,nz=b.z+b.vz*dt;if(ok(nx,nz)||!ok(b.x,b.z)&&dmbOff(nx,nz)>dmbOff(b.x,b.z)-.001&&!dmbWall(nx,nz,1.15)){b.x=nx;b.z=nz;}else{const hit=Math.hypot(b.vx,b.vz);if(ok(nx,b.z)){b.x=nx;b.vz*=-.2;}else if(ok(b.x,nz)){b.z=nz;b.vx*=-.2;}else{/* nose in: she's eased off it */const w=dmbWall(b.x+hx*2.2,b.z+hz*2.2,1.3);b.x-=hx*dt*1.2;b.z-=hz*dt*1.2;b.vx*=-.25;b.vz*=-.25;if(!w){const[gx,gz]=dmbAway(b.x,b.z);b.x+=gx*dt*1.6;b.z+=gz*dt*1.6;}}
    b.v*=Math.exp(-dt*5);if(hit>2.5&&b.bump<=0){b.bump=1;sfx('step-wood',.8);wkTick(90,.25,.3,'sine',50);b.pitK=.05;}}
  /* aground, however it happened: the sea has her back, whichever way she's pointing */
  if(!dmbWet(b.x,b.z)&&!dmbWall(b.x,b.z,1.15)&&!(b.z<-7100&&b.x>37960&&b.x<39140)){const[gx,gz]=dmbAway(b.x,b.z);b.x+=gx*dt*5;b.z+=gz*dt*5;}
  b.bump-=dt;}
/* where she's being held: alongside a pot, or on her way into a landing */
function dmbHeld(b){if(b.tie){return b.tie;}const o=dmrdMine(),me=DMBO.h&&o&&o.seat>>1===b.i?DMBO.h.T.i:-1;let i=me;if(i<0)for(const m of dmrdMates('b'))if(m.v.i>>1===b.i&&m.m.s.shf&&m.m.s.shf.bo&&m.m.s.shf.bo.i>=0)i=m.m.s.shf.bo.i;if(i<0||!dmbShift())return null;const p=dmbPots(dmbSide(dmbShift()))[i];if(!p)return null;if(b.hi!==i){b.hi=i;b.hy=b.yaw;}
  /* the pot's over the right-hand side, amidships */
  const c=Math.cos(b.hy),s=Math.sin(b.hy);return{x:p.x-c*1.72,z:p.z+s*1.72,yaw:b.hy};}
function dmbFloat(b,dt){const t=FX.time.value,q=clamp(Math.abs(b.v)/DMBT.max,0,1),h=(b.held||dmbHeld(b)?.25:1)*(1+4.5*SEAK.k);b.pitK=(b.pitK||0)*Math.exp(-dt*3);b.pit=lerp(b.pit,.10*smooth(.15,.6,q)-.035*smooth(.6,1,q),Math.min(1,dt*1.8));b.roll=lerp(b.roll,-(b.st||0)*.17*q,Math.min(1,dt*2.5));
  b.y=.03+(Math.sin(t*1.15+b.i*2)*.045+Math.sin(t*1.9+b.x*.02)*.02)*h*(1+q)+.10*q;b.g.position.set(b.x,b.y,b.z);b.g.rotation.set(b.pit+b.pitK+(Math.sin(t*.95+b.i)*.018+q*.016*Math.sin(t*5.3+b.x*.3))*h,b.yaw,b.roll+Math.sin(t*1.3+b.i*1.7)*.03*h);b.g.updateMatrixWorld();
  const S=b.sh,c=Math.cos(b.yaw),s=Math.sin(b.yaw);S.x=b.x;S.z=b.z;S.y=b.y+.30;S.ox=s;S.oz=c;S.rx=c;S.rz=-s;S.g.rotation.y=b.yaw;}
DMRD.kinds.b={n:12,eye:[0,1.20,-.06],ahead:()=>false,
  near:()=>DMBO.ready&&(Math.abs(bodyX()-39000)<9000&&bodyZ()>-9200),
  /* 0 and 2 at the wheel, 1 and 3 up at the front */
  seat(i,o){const b=DMBO.B[i>>1];o.q.copy(b.g.quaternion);o.p.set(i&1?.38:-.34,.30,i&1?-1.15:1.10).applyQuaternion(o.q).add(b.g.position);return o;},
  pose(c,i){if(i&1){courierSit(c);return;}const b=DMBO.B[i>>1];dmrdWheel(c,[0,.86,-.42],.17,-(b.st||0)*1.1,.9,[.13,.10,-.36]);},
  drive(o,dt,live){const b=DMBO.B[o.seat>>1];if(o.seat&1){/* nobody at the wheel: budge up */if(!dmrdTaken('b',o.seat-1)){o.alone=(o.alone||0)+dt;if(o.alone>1.2&&!SHF.work){o.seat--;o.t=.2;o.alone=0;toast('You have the wheel');}}else o.alone=0;}/* two of you at the wheel (both got in at once, or the link dropped and came back): whoever was here first keeps it */else if(o.t>.4&&!SHF.work&&!dmrdTaken('b',o.seat+1)&&dmrdMates('b').some(q=>q.v.i===o.seat&&skFirst(q.m.s)))o.seat++;else dmbDrive(b,dt,live);
    if(b.tie&&(b.tieT-=dt)<0){const L=b.tie;b.tie=null;b.v=0;dmrdOff(L.sx,L.sz,L.sy,2);if(L.home)dmbHomeDone(b);}
    /* E held: she takes you home */const far=!dmbLanding(b)&&!SHF.work&&!dmbNear(b);{const was=o.hold||0;o.hold=live&&far&&!b.tie&&keys['e']?was+dt:0;if(was>0&&was<.32&&!o.hold&&live&&!phoneOpen&&typeof swmFrom!=='undefined'){if(Math.abs(b.v)>3.5)toast('Slow down a bit first');else{swmFrom(b);return;}}}if(o.hold>1){o.hold=0;keys['e']=false;dmbTakeHome(b);}
    if(!(o.seat&1)&&live)dmbSea(b,dt);},
  say(o){const b=DMBO.B[o.seat>>1];if(SHF.work)return undefined;if(b.tie||typeof YSEA!=='undefined'&&YSEA.go)return'';{const m=dmbHand(b);if(m)return m.name+' has the rope';}const n=dmbNear(b);if(n)return Math.abs(b.v)>4?'Slow down':'E: Grab the rope';const L=dmbLanding(b);if(L&&!b.went)return o.seat&1?'E: Get out':'W: Go  ·  E: Get out';if(L)return o.seat&1?'':(L.free?'E: Go ashore'+(L.n==='Fumo'?' on Fumo':''):'E: Tie up'+(L.home?'':' at '+L.n));if(o.hold>.15)return'Keep holding: home';
    if(o.seat&1)return o.age<5?'You\'re on lookout':Math.abs(b.v)<1.2?'E: Go for a swim':'';const S=dmbOn();if(S&&S.res.size>=8)return'Hold E: Home with the pearls';if(o.age<9)return(keyText('W: Go')+'  ·  '+keyText('A: Left')+'  ·  '+keyText('D: Right'));if(o.age<15&&!S)return'Hold E: Back to the jetty';if(Math.abs(b.v)<1.2)return'E: Go for a swim  ·  Hold E: Home';const q=S&&dmbNext(b);return q&&o.age<24?'Follow the orange flag':'';},
  use(o){const b=DMBO.B[o.seat>>1];if(SHF.work)return false;if(b.tie)return true;const n=dmbNear(b);if(n){if(Math.abs(b.v)<=4)dmbHaul(b,n.T);return true;}const L=dmbLanding(b);if(L&&!b.went&&!dmbIsUnder(b)){dmrdOff(L.sx-(o.seat&1)*1.4,L.sz,L.sy,2);return true;}if(L&&!(o.seat&1)){b.tie={...L};b.tieT=1.1;sfx('step-wood',.4);}return true;},
  out(o){const b=DMBO.B[o.seat>>1];return o.seat&1?'-':c3((b.x-30000)*20)+c3((b.z+22000)*20)+c2(((b.yaw%6.28319)+6.28319)%6.28319*1300)+c1(b.v*3+8)+c1(b.st*40+45);},
  heard(s,i){if(i&1)return{};if(s.length<10)return null;return{x:30000+d3(s,0)/20,z:d3(s,3)/20-22000,yaw:d2(s,6)/1300,v:(d1(s,8)-8)/3,st:(d1(s,9)-45)/40};},
  mate(m,q){const s=m.s.shf;if(s&&s.hands&&s.hands.id==='P'){q.up=1;const b=DMBO.B[q.i>>1],[x,z]=toWorld(b.sh,DMBK.x-.40,DMBK.z);m.walk.sit=0;m.walk.g.position.set(x,b.sh.y,z);m.walk.g.rotation.set(0,b.yaw-Math.PI/2,0);m.fx=x;m.fz=z;m.fy=b.sh.y;m.fyaw=b.yaw-Math.PI/2;}else q.up=0;},
  gone(o){const b=DMBO.B[o.seat>>1];b.tie=null;if(!(o.seat&1)){b.by=[FT.x,FT.z];b.v=0;}DMBO.h=null;},
  tick(dt,live){dmbTick(dt,live);},shut(){DMBO.spot=null;if(DMBO.ready&&DMBO.vis!==false){DMBO.vis=false;for(const b of DMBO.B)if(b.g)b.g.visible=b.wake.visible=false;}}};
/* a mate aboard who's busy with a pot */
const dmbHand=b=>{const q=dmrdMates('b').find(q=>q.v.i>>1===b.i&&q.m.s.shf&&q.m.s.shf.bo);return q?q.m:null;};
/* a landing within reach, going gently */
function dmbLanding(b){if(Math.abs(b.v)>6)return null;if(b.own){const[X,Z,Y]=DMBT.berth[b.i];if(Math.hypot(b.x-X,b.z-Z)<17)return{x:X,z:Z,yaw:Y,sx:X-1,sz:dmbStep(Z),sy:0,home:true};}else for(const[x,z,yaw]of DMBT.berth.slice(0,2)){const i=DMBT.berth.findIndex(q=>q[0]===x),o=DMBO.B[1-b.i];if(Math.hypot(b.x-x,b.z-z)<15&&!(o.home&&i===o.i&&i!==b.i&&!dmbIn(o))){const[X,Z,Y]=DMBT.berth[b.i];return{x:X,z:Z,yaw:Y,sx:X-1,sz:-7318.6,sy:0,home:true};}}
  for(const[x,z,yaw,sx,sz,n]of DMBT.land.slice().sort((p,q)=>Math.hypot(b.x-p[0],b.z-p[1])-Math.hypot(b.x-q[0],b.z-q[1])))if(Math.hypot(b.x-x,b.z-z)<16&&!DMBO.B.some(q=>q!==b&&Math.hypot(q.x-x,q.z-z)<2))return{x,z:z+(b.i?.1:0),yaw,sx,sz,sy:0,n};return dmbBeach(b);}
/* anywhere the land comes down gently: ashore over the bow. Worked out now and then, not every frame */
function dmbBeach(b){const t=DMBO.t;if(b.bt!==undefined&&t-b.bt<.4&&t>=b.bt)return b.bl;b.bt=t;b.bl=null;const d=dmbOff(b.x,b.z);if(d>30||d<0&&d<-9e3)return null;const[gx,gz]=dmbAway(b.x,b.z);for(let r=4;r<38;r+=1){const x=b.x-gx*r,z=b.z-gz*r,y=surfaceH(x,z,2);if(y<.25)continue;if(y>1.6||surfaceH(x-gx*3,z-gz*3,y)-y>2.2)return null;return b.bl={x:b.x,z:b.z,yaw:b.yaw,sx:x-gx*.8,sz:z-gz*.8,sy:Math.atan2(gx,gz),n:-dmFumo(b.x,b.z)<200?'Fumo':-dmRosa(b.x,b.z)<200?'the island':'the shore',free:1};}return null;}
const dmbIsUnder=b=>Math.abs(b.v)>.8;
const dmbStep=z=>z>-7320?-7318.6:-7321.3;
function dmbTakeHome(b){if(b.own&&!dmbOn()&&typeof yaWhere!=='undefined'){yaWhere(b);return;}blackout(()=>{const o=dmrdMine();if(!o||o.k!=='b')return;const[x,z]=DMBT.berth[b.i];b.tie=null;if(!(o.seat&1)){[b.x,b.z,b.yaw]=DMBT.berth[b.i];b.v=b.vx=b.vz=0;}dmrdLeave();DMRD.land=null;FT.x=x-1-(o.seat&1)*1.4;FT.z=dmbStep(z);FT.y=1.53;FT.yaw=0;DMBO.B[b.i].by=[FT.x,FT.z];dmbHomeDone(b);const S=dmbOn();if(S)setTimeout(()=>{if(dmbOn()&&!boardOpen&&!dmbMine())dmbNino();},900);});}
function dmbHomeDone(b){const S=dmbOn();b.home=true;if(S&&[...S.res.keys()].filter(i=>i<8).length>=8)clockOff('done');}
/* spray, wake, engine, and dolphins if you've kept going a while */
function dmbSea(b,dt){b.go=b.v>7?(b.go||0)+dt:Math.max(0,(b.go||0)-dt*2);}

/* ---------- hauling ---------- the bench is the right-hand gunwale: u towards the stern, w out over the water */
const DMBK={x:.42,z:-.05,y:.52,box:[.62,-.02],pot:[-.10,.20]};
function dmbNear(b){const S=dmbOn();if(!S)return null;const n=dmbNext(b);if(!n||n.d>16)return null;if([...COOP.mates.values()].some(m=>m.s.shf&&m.s.shf.bo&&m.s.shf.bo.i===n.T.i))return null;return n;}
function dmbHaul(b,T){DMBO.h={T,b,p:0,st:'haul',i:0,ok:0,held:null,t:0,drop:0};for(const k in keys)keys[k]=false;sfx('fleece',.4);
  const W=shiftWork({id:'P',sh:b.sh,x:DMBK.x,z:DMBK.z,yaw:-Math.PI/2,y:DMBK.y,back:.40,reach:1.15,u:[-.75,.85],w:[-.15,1.0],cu:-.10,cw:.40,eye:[.02,1.02,-.34],look:[.0,-.02,.60],fov:64,hh:[0,.1,.3],
   leave(){const h=DMBO.h;DMBO.h=null;if(h&&h.st!=='done'){b.hi=-1;}else b.hi=-1;},
   down(){const h=DMBO.h,u=W.cu,w=W.cw;if(!h||h.st!=='sort')return;if(h.held){const box=Math.hypot(u-DMBK.box[0],w-DMBK.box[1])<.26,sea=w>.48;if(!box&&!sea)return;const c=DMB_C[h.held],good=box===!!c[1];h.ok+=good?1:0;h.fly={k:h.held,t:0,from:W.hh.slice(),box};if(box)DMBO.catch[b.i].push(h.held);h.held=null;toast('Nino',good?c[2]:c[3]);shiftDirty();return;}
      if(Math.hypot(u-DMBK.pot[0],w-DMBK.pot[1])<.34){if(h.i<T.s.length){h.held=T.s[h.i++];wkTick(500,.06,.10,'triangle',760);sfx('bath-splash',.10);shiftDirty();}else if(!h.fly){h.st='back';h.t=0;sfx('pizza-peel',.4);shiftDirty();}}},
   drag(dt){const h=DMBO.h;if(!h)return;h.t+=dt;if(h.fly&&(h.fly.t+=dt)>.55){const f=h.fly;h.fly=null;if(f.box)sfx('step-wood',.4);else{const[x,,z]=W.at(f.from[0],0,1.7);splashAt(x,z,.35);sfx('bath-splash',.35);}}
     if(h.st==='haul'){if(W.held){const p0=h.p;h.p=Math.min(1,h.p+dt*.36);h.ph=(h.ph||0)+dt*5.2;if((h.rt=(h.rt||0)-dt)<0){h.rt=.42;if(SFX['rope-haul'])sfx('rope-haul',.5,1.3);else wkTone('rope',.03,900,1.2);wkTick(130+h.p*60,.09,.08,'triangle',100);}if(p0<.72&&h.p>=.72){const[x,,z]=W.at(0,0,.95);splashAt(x,z,.6);sfx('bath-splash',.5);}if(p0<.35&&h.p>=.35||(h.sd=(h.sd||0)-dt)<0)h.sd=.6,shiftDirty();}
       if(h.p>=1){h.st='sort';h.t=0;sfx(SFX['pot-land']?'pot-land':'step-wood',.7);wkTick(110,.16,.2,'sine',70);shiftDirty();}}
     else if(h.st==='back'&&h.t>.75){h.st='done';const S=SHF.on,n=T.s.length,worth=T.s.reduce((a,k)=>a+(DMB_C[k][4]||(DMB_C[k][1]?3:0)),0),q=60+40*h.ok/n;const[x,,z]=W.at(0,0,1.3);splashAt(x,z,.7);sfx('splash',.35);shiftDone(T.i,q,3+worth,h.ok===n?3:h.ok?1:0);const left=8-[...S.res.keys()].filter(i=>i<8).length;note('Nino',left?left+(left===1?' basket':' baskets')+' to go':'That\'s the lot. Hold E and she\'ll bring you home');sfx('ticket-clip',.4);leaveWork();}},
   hands(H){dmbHands(W,H);}});return W;}
function dmbHands(W,H){const h=DMBO.h,q=W.hh;if(!h)return;let R=[W.cu,.16,W.cw],L=[-.34,.05,.10];
  if(h.st==='haul'){const a=h.ph||0,f=i=>{const u=((a/6.2832+i*.5)%1);return[.02+(i?.03:-.03),lerp(.02,.34,u),lerp(.74,.24,u)+(u>.9?0:0)];};if(W.held){H.r=f(1);H.l=f(0);}else{H.r=[.05,.18,.52];H.l=[-.01,.10,.60];}H.rt=H.lt=.35;for(let i=0;i<3;i++)q[i]=H.r[i];return;}
  if(h.st==='back'){const k=smooth(0,.6,h.t);R=[.12,lerp(.24,.10,k),lerp(.25,.95,k)];L=[-.32,lerp(.24,.10,k),lerp(.25,.95,k)];}
  else if(h.held){const box=Math.hypot(W.cu-DMBK.box[0],W.cw-DMBK.box[1])<.3;R[1]=box?.12:.24;}else if(Math.hypot(W.cu-DMBK.pot[0],W.cw-DMBK.pot[1])<.34)R[1]=.30;
  for(let i=0;i<3;i++)q[i]+=(R[i]-q[i])*.34;H.r=q.slice();H.rt=.7;H.l=L;H.lt=.5;}
function dmbHaulSay(){const h=DMBO.h,W=SHF.work;if(!h||!W)return'';if(h.st==='haul')return W.held?'Keep pulling':'Hold: Haul it up';if(h.st==='sort'){if(h.held)return'Click: '+(DMB_C[h.held][1]?'In the box':'Back in the sea')+'  ·  '+DMB_C[h.held][0];return h.i<h.T.s.length?'Click: What\'s in it?':'Click: Basket back in';}return'';}

/* ---------- what it all looks like ---------- */
const dmbM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x222222,side:THREE.DoubleSide}),{key:'dmboat2',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.80,.54)*uNight*.36;'}),_dbC=new THREE.Color();
const dmbMesh=(f,m)=>{const p=new GB();f(p);const o=new THREE.Mesh(p.build(),m||dmbM);o.frustumCulled=false;o.castShadow=GFX.q>=2;return o;};
/* an open launch, bow at -z, floor at .30 */
function dmbHull(b,band){const L=5.4,W_=2.2,F=.80,S=[[-.5,.03,1.32],[-.43,.36,1.20],[-.30,.72,1.08],[-.10,.95,1.0],[.15,1,.98],[.36,.94,1.0],[.5,.80,1.06]],O=([t,w,h])=>{const z=t*L,x=w*W_/2,y=F*h;return[[-x,y,z],[-x*.95,y*.62,z],[-x*.66,-.18,z],[0,-.36,z],[x*.66,-.18,z],[x*.95,y*.62,z],[x,y,z]];},I=([t,w,h])=>{const z=t*L*.975,x=w*W_/2*.90,y=F*h;return[[-x,y,z],[-x*.86,.30,z],[x*.86,.30,z],[x,y,z]];};
  let p=null,q=null;for(const s of S){const r=O(s),i=I(s);if(p){for(let k=1;k<7;k++)b.quad(p[k-1],r[k-1],r[k],p[k],k===1||k===6?band:0xf8f4ea);for(let k=1;k<4;k++)b.quad(i[k-1],q[k-1],q[k],i[k],k===2?0x94693e:0xb9ae92);for(const e of[0,1]){const a=e?6:0,c=e?3:0;b.quad(p[a],r[a],i[c],q[c],0xa87c48);b.tube(p[a],r[a],.035,.035,6,0xb88c58);}}p=r;q=i;}
  /* the stem, which closes the bow inside and out */b.tube([0,-.34,-2.70],[0,.34,-2.715],.055,.060,8,0x8a5f3a,true);b.tube([0,.34,-2.715],[0,1.10,-2.72],.060,.052,8,0x8a5f3a,true);b.box(-.07,.26,-2.68,.07,1.03,-2.52,0xa87c48,true);
  for(let k=1;k<6;k++)b.quad(p[k-1],p[0],p[6],p[k],0xf8f4ea);b.quad(q[0],q[1],q[2],q[3],0xb9ae92);b.quad(p[0],p[6],q[3],q[0],0xa87c48);
  for(let z=-1.5;z<2.4;z+=.16)b.box(-.62,.302,z,.62,.306,z+.012,0x6a4826);}
function dmbBoat(i){const band=[0x2f6fb0,0xc8442f,0xc87a86,0x2f8a68,0xe0a42c,0x6a4a8a][i],g=new THREE.Group();g.add(dmbMesh(b=>{dmbHull(b,band);
    /* thwarts, a board to haul over, a box for the catch, the console, the outboard */
    b.box(-.88,.68,1.02,.88,.74,1.42,0xa87c48,true);b.box(-.80,.68,-1.22,.80,.74,-.84,0xa87c48,true);for(const z of[1.2,-1.02])for(const x of[-.55,.55])b.box(x-.03,.30,z-.12,x+.03,.68,z+.12,0x9a7448);
    b.box(.50,.79,-.44,1.10,.82,.16,0x8a6238,true);b.box(.20,.30,.36,.62,.33,.80,0x2f6a7a);for(const[x0,z0,x1,z1]of[[.18,.34,.64,.37],[.18,.79,.64,.82],[.18,.34,.21,.82],[.61,.34,.64,.82]])b.box(x0,.30,z0,x1,.62,z1,0x3f8a9c,true);
    b.box(-.62,.30,.44,-.06,1.06,.60,0xcfc8b6,true);b.quad([-.60,1.06,.60],[-.08,1.06,.60],[-.08,1.14,.46],[-.60,1.14,.46],0x3a4a54);b.quad([-.08,1.14,.44],[-.60,1.14,.44],[-.60,1.06,.44],[-.08,1.06,.44],0xf4efe2);b.tube([-.34,1.06,.60],[-.34,1.16,.68],.022,.022,8,0x8a9094);
    b.box(-.15,.55,2.62,.15,1.06,2.98,band,true);b.box(-.17,1.06,2.60,.17,1.13,3.0,0x23262a,true);b.box(-.05,-.62,2.70,.05,.56,2.86,0x23262a,true);b.tube([0,.96,2.62],[0,1.0,2.30],.02,.022,7,0x23262a,true);
    /* a ring, a coil, a fender or two */
    for(let k=0;k<20;k++){const a=k/20*6.283,e=(k+1)/20*6.283;b.tube([-.865-Math.sin(a)*.036,.56+Math.sin(a)*.17,.1+Math.cos(a)*.17],[-.865-Math.sin(e)*.036,.56+Math.sin(e)*.17,.1+Math.cos(e)*.17],.036,.036,8,Math.floor(k/5)%2?0xe8602a:0xffffff);}
    for(let k=0;k<4;k++)for(let a=0;a<14;a++)b.tube([-.45+Math.cos(a*.449)*(.15-k*.012),.33+k*.03,-.35+Math.sin(a*.449)*(.15-k*.012)],[-.45+Math.cos(a*.449+.449)*(.15-k*.012),.33+k*.03,-.35+Math.sin(a*.449+.449)*(.15-k*.012)],.017,.017,5,0xe0d0a0);
    for(const z of[-.9,1.5])b.tube([-1.14,.62,z],[-1.16,.18,z],.09,.09,9,0xf4f1ea,true);}));
  /* a lantern on the bow */g.add(dmbMesh(b=>{b.tube([0,1.0,-2.52],[0,1.34,-2.52],.018,.018,6,0x8a6238);b.tube([0,1.34,-2.52],[0,1.36,-2.52],.07,.07,9,0x23262a,true);b.tube([0,1.50,-2.52],[0,1.57,-2.52],.075,.02,9,0x23262a,true);}));{const m=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.14,9),new THREE.MeshBasicMaterial({color:0xffdf9a}));m.position.set(0,1.43,-2.52);g.add(m);}
  const wh=g.wheel=dmbMesh(b=>{for(let k=0;k<20;k++){const a=k/20*6.283,e=(k+1)/20*6.283;b.tube([Math.cos(a)*.17,Math.sin(a)*.17,0],[Math.cos(e)*.17,Math.sin(e)*.17,0],.014,.014,6,0x7a4c2c);}for(let k=0;k<3;k++){const a=k*2.094+.5;b.tube([0,0,0],[Math.cos(a)*.17,Math.sin(a)*.17,0],.010,.010,5,0xd8dde0);}b.tube([0,0,-.015],[0,0,.02],.03,.03,10,0xd8b45a,true);});wh.position.set(-.34,1.16,.68);wh.rotation.order='YXZ';wh.rotation.x=-.9;g.add(wh);
  /* a compass whose needle points at the next flag, or home */
  const cp=dmbMesh(b=>{b.tube([0,0,0],[0,.018,0],.080,.080,24,0xd8a23a,true);b.tube([0,.018,0],[0,.0185,0],.068,.068,24,0xfdf8ea,true);for(let k=0;k<8;k++){const a=k*.785;b.cbox(Math.sin(a)*.056,.020,Math.cos(a)*.056,.005,.001,.005,0x3a4a54);}});cp.position.set(-.34,1.105,.525);cp.rotation.x=.52;g.add(cp);g.needle=dmbMesh(b=>{b.tri([-.013,.024,0],[.013,.024,0],[0,.024,-.058],0xe8421e);b.tri([.013,.024,0],[-.013,.024,0],[0,.024,.048],0x3a4a54);});cp.add(g.needle);
  /* and what only turns up when there's a pot to see to */
  g.pot=dmbPotM();g.pot.visible=false;g.add(g.pot);g.rope=dmbMesh(b=>b.tube([0,0,0],[0,1,0],.012,.012,6,0xe8dcb0));g.rope.visible=false;g.add(g.rope);g.held=new THREE.Mesh(dmbCreature('l'),dmbM);g.held.frustumCulled=false;g.held.visible=false;g.add(g.held);g.box=[];g.visible=false;scene.add(g);return g;}
/* an oyster basket: hoops, slats and net */
const dmbPotM=()=>dmbMesh(b=>{b.box(-.27,0,-.19,.27,.03,.19,0x8a6238,true);for(const x of[-.26,0,.26])for(let k=0;k<8;k++){const a=k/8*Math.PI,e=(k+1)/8*Math.PI;b.tube([x,.03+Math.sin(a)*.27,Math.cos(a)*.19],[x,.03+Math.sin(e)*.27,Math.cos(e)*.19],.013,.013,5,0xa87c48);}for(let k=1;k<8;k++){const a=k/8*Math.PI;b.tube([-.26,.03+Math.sin(a)*.27,Math.cos(a)*.19],[.26,.03+Math.sin(a)*.27,Math.cos(a)*.19],.006,.006,4,0x3f7a72);}for(let x=-.21;x<.25;x+=.052)for(let k=0;k<8;k++){const a=k/8*Math.PI,e=(k+1)/8*Math.PI;b.tube([x,.03+Math.sin(a)*.268,Math.cos(a)*.188],[x,.03+Math.sin(e)*.268,Math.cos(e)*.188],.0035,.0035,3,0x3f7a72);}});
const _dbCr={};
/* everything that might be in one, standing on 0, facing -z */
function dmbCreature(k){if(_dbCr[k])return _dbCr[k];const p=new GB(),E=(x,y,z,a,b,c,col,ry)=>p.geo(new THREE.SphereGeometry(1,14,10),(C,X,Y)=>C.setHex(col).multiplyScalar(.82+.30*smooth(y-b,y+b,Y)),new THREE.Matrix4().makeRotationY(ry||0).multiply(new THREE.Matrix4().makeScale(a,b,c)).setPosition(x,y,z)),T=(a,b,r,q,c)=>p.tube(a,b,r,q,7,c,true);
  if('lcspo'.includes(k)){/* an oyster, open with what's in it, or not */const f={l:1.12,c:1,s:.72,p:1.12,o:1}[k],R={l:.040,c:.026,s:.011,p:.037}[k],SH=0x6f6a62,NA=0xcfc4c0,half=(y0,tilt,up)=>{const n=20,m=6,M=new THREE.Matrix4().makeRotationX(tilt).setPosition(0,y0,.085*f),P2=(i,j,q)=>{const a=i/n*6.283,t=j/m,w=1+.07*Math.sin(a*5+j)+.05*Math.sin(a*9),v=new THREE.Vector3(Math.sin(a)*.090*f*t*w,(up?1:-1)*(.032*f*Math.sqrt(Math.max(0,1-t*t))*(q?.72:1)+(q?0:.004)),(-Math.cos(a)*.105*t*w-.085)*f);v.applyMatrix4(M);return[v.x,v.y,v.z];};
      for(const q of[0,1])for(let j=0;j<m;j++)for(let i=0;i<n;i++){const A=P2(i,j,q),B=P2(i+1,j,q),C=P2(i+1,j+1,q),D=P2(i,j+1,q),K=q?NA:(j&1?SH:0x8a8276);!q===!!up?p.quad(D,C,B,A,K):p.quad(A,B,C,D,K);}};half(.040*f,0,false);half(.044*f,k==='o'?.02:1.05,true);
    if(R){const y=.040*f-.012+R*.8,K=new THREE.Color(k==='p'?0x2c3038:0xf6efe6),K2=new THREE.Color(k==='p'?0x7a6a9a:0xf2c8c4),K3=new THREE.Color(k==='p'?0x9adcc8:0xffffff);p.geo(new THREE.SphereGeometry(R,18,14),(C,X,Y,Z)=>{const u=(Y-y)/R;C.copy(K).lerp(K2,smooth(.1,-.8,u)*.6).lerp(K3,Math.pow(Math.max(0,((X/R)*-.4+u*.8+(Z/R)*-.35)),6)*.9);},new THREE.Matrix4().setPosition(0,y,0));}}
  else if(k==='b'){T([0,.05,.06],[0,.27,.075],.050,.058,0x4a3424);E(0,.05,-.03,.048,.050,.11,0x4a3424);p.box(-.048,0,-.135,.048,.014,.115,0x1c1712,true);T([0,.262,.074],[0,.272,.076],.060,.060,0x6a4c34);T([0,.273,.076],[0,.2732,.076],.050,.050,0x120c08);for(let i=0;i<4;i++)T([-.03,.10+i*.036,.012+i*.002],[.03,.118+i*.036,.012+i*.002],.004,.004,0xd8c08a);E(.03,.09,-.07,.03,.012,.04,0x3f6a34);}
  else if(k==='w'){T([0,.045,.10],[0,.045,-.04],.044,.044,0x5a9a7a);T([0,.045,-.04],[0,.045,-.085],.044,.016,0x5a9a7a);T([0,.045,-.085],[0,.045,-.135],.016,.016,0x6aaa8a);T([0,.045,-.13],[0,.045,-.16],.014,.016,0xb08a58);T([0,.092,.07],[0,.092,-.02],.012,.012,0xf4e8c8);}
  else if(k==='k'){for(let i=0;i<20;i++){const a=i/20*6.283,e=(i+1)/20*6.283,P_=(q,r,y)=>[Math.cos(q)*r,y,Math.sin(q)*r],h=i%4===0?.13:i%2?.075:.09,g=i%4===3?.13:(i+1)%2?.075:.09;p.quad(P_(e,.085,0),P_(a,.085,0),P_(a,.098,h),P_(e,.098,g),0xe8b83a);p.quad(P_(a,.083,0),P_(e,.083,0),P_(e,.096,g),P_(a,.096,h),0xb8862a);if(i%4===0){E(Math.cos(a)*.098,.137,Math.sin(a)*.098,.011,.011,.011,0xf4f1e6);E(Math.cos(a)*.092,.036,Math.sin(a)*.092,.013,.013,.013,i%8?0x2f6fb0:0xc4162c);}}}
  else dmbHat(p,0,0,0);const g=p.build();return _dbCr[k]=g;}
function dmbHat(p,x,y,z){p.tube([x,y,z],[x,y+.012,z],.235,.225,26,0xe0c078,true);p.tube([x,y+.012,z],[x,y+.105,z],.118,.100,22,0xe8cc88);p.tube([x,y+.105,z],[x,y+.128,z],.100,.06,22,0xe8cc88,true);p.tube([x,y+.014,z],[x,y+.040,z],.121,.117,22,0x2f6fb0);}
/* where things on the bench are, in the boat's own space */
const dmbAt=(u,h,w)=>[DMBK.x+w,.30+DMBK.y+h,DMBK.z+u];
/* h: {st, p, held, t, fly} yours or your mate's */
function dmbShow(b,h){const g=b.g;g.pot.visible=!!h&&h.st!=='done';g.rope.visible=!!h&&h.st==='haul';g.held.visible=false;if(h){let u=DMBK.pot[0],y=0,w=DMBK.pot[1]+.17,r=0;if(h.st==='haul'){const p=h.p;if(p<.72){y=lerp(-4.2,-.72,p/.72);w=.98;}else{const k=smooth(.72,1,p);y=lerp(-.72,.0,k)+Math.sin(k*3.14)*.20;w=lerp(.98,DMBK.pot[1]+.17,k);r=Math.sin(k*3.14)*.35;}r+=.06*Math.sin(p*40);
      const A=dmbAt(u,y+.30,w),B=dmbAt(u,.22,.62);g.rope.position.set(...B);_dvV.set(A[0]-B[0],A[1]-B[1],A[2]-B[2]);const l=_dvV.length();g.rope.scale.set(1,l,1);g.rope.quaternion.setFromUnitVectors(_dvS.set(0,1,0),_dvV.divideScalar(l||1));_dvS.set(1,1,1);}
    else if(h.st==='back'){const k=clamp(h.t/.75,0,1);w=lerp(DMBK.pot[1]+.17,1.35,smooth(0,.7,k));y=Math.sin(k*2.6)*.18-smooth(.5,1,k)*1.6;r=k*.8;}
    g.pot.position.set(...dmbAt(u,y,w));g.pot.rotation.set(0,Math.PI/2,r,'YXZ');
    const k=h.held||h.fly&&h.fly.k;if(k){const M=g.held;M.geometry=dmbCreature(k);M.visible=true;const wg=Math.sin(FX.time.value*(k==='b'||k==='w'||k==='k'||k==='n'?1.5:17))*.10;if(h.held){const q=h.at||[0,.2,.3];M.position.set(...dmbAt(q[0],q[1]-.11,q[2]+.10));if('lcspo'.includes(k))M.rotation.set(.45,Math.PI/2+.25+wg*.3,0,'YXZ');else M.rotation.set(.25,-Math.PI/2+.5+wg,wg,'XYZ');}
      else{const f=h.fly,e=clamp(f.t/.55,0,1),to=f.box?[DMBK.box[0],-.42,DMBK.box[1]]:[f.from[0],-.95,1.75],A=dmbAt(...[0,1,2].map(i=>lerp(f.from[i],to[i],e)+(i===1?Math.sin(e*3.14)*(f.box?.12:.42):0)));M.position.set(...A);M.rotation.set(e*(f.box?.4:7),-1+e*2,wg);}}}
  /* the box fills up */
  const C=DMBO.catch[b.i];while(g.box.length<Math.min(14,C.length)){const i=g.box.length,m=new THREE.Mesh(dmbCreature(C[i]),dmbM);m.position.set(.33+(i%2)*.17,.335+(i>>2)*.055,.47+((i>>1)%2)*.20);m.rotation.y='lcspo'.includes(C[i])?Math.PI/2+(i%3-1)*.5:i*2.1;m.scale.setScalar(.85);g.add(m);g.box.push(m);}while(g.box.length>C.length)g.remove(g.box.pop());}

/* ---------- putting it there ---------- */
dmLater(function*(){const D=DMBO;D.pal=look(mulberry(12),{kind:'staff',her:0,top:0xf0ead8,leg:0x3a5a7a,hair:0xc9c4bd,skin:.42,size:1.0,va:{x:4,y:0,z:0,w:1.10,s:1.0}});
  for(const b of D.B){if(!b.own)b.g=dmbBoat(b.i);b.sh={x:b.x,z:b.z,y:0,ox:0,oz:1,rx:1,rz:0,g:new THREE.Object3D(),open:true};b.wake=dmbWake();yield;}
  /* the end of the jetty: a parasol, a chair, pots in a heap, and a sign */
  {const X=38900,Z=-7319.5,b=new GB(true),f=new GB(),r=mulberry(4),y=1.53;b.m=null;dmTable(b,24.6,-1.2,0,r,0x2f6fb0);
    for(let i=0;i<9;i++){const q=i<5?i:i<8?i-5:0,l=i<5?0:i<8?1:2,x=16.0+q*.62+l*.31;f.m=null;f.at(x,l*.31,1.75,(r()-.5)*.3);const g0=dmbPotM().geometry,P0=g0.attributes.position,C0=g0.attributes.color,N0=g0.attributes.normal,I0=g0.index,k0=f.k;for(let v=0;v<P0.count;v++)f.v(P0.getX(v),P0.getY(v),P0.getZ(v),N0.getX(v),N0.getY(v),N0.getZ(v),_dbC.setRGB(C0.getX(v),C0.getY(v),C0.getZ(v)));for(let v=0;v<I0.count;v++)f.i.push(k0+I0.getX(v));}f.m=null;
    for(let k=0;k<3;k++){const x=20+k*.7,z=1.9;f.tube([x,0,z],[x,.34,z],.16,.16,10,0xf07a20,true);f.tube([x,.34,z],[x,1.5,z],.018,.018,5,0xd8c8a0);f.quad([x,1.2,z],[x+.42,1.25,z],[x+.42,1.48,z],[x,1.5,z],0xf07a20);f.quad([x+.42,1.25,z],[x,1.2,z],[x,1.5,z],[x+.42,1.48,z],0xf07a20);}
    dmStatic(b,X,Z,y,0,700);dmStatic(f,X,Z,y,0,700,dmbM);
    const s=signBoard('NINO\'S BOATS','#ffffff','#2f6fb0',2.6,.62,1.5,[-1.1,1.1]);s.position.set(38904.6,y,-7317.7);s.rotation.y=Math.PI;scene.add(s);const s2=signBoard('NINO\'S BOATS','#ffffff','#2f6fb0',2.6,.62,1.9,[-1.1,1.1]);s2.position.set(38896.2,3.45,-7447);s2.rotation.y=Math.PI;scene.add(s2);DMSTAT.push({m:s,x:X,z:Z,far:500},{m:s2,x:X,z:Z,far:600});
    for(const[x,z,h]of[[38917.2,-7317.7,1.8],[38924.6,-7320.7,.3]])addRect(x,z,h,.35,0,0,4);}yield;
  D.nM=crowd(BODY.staff,pplMat,1);scene.add(D.nM);D.hat=dmbMesh(p=>dmbHat(p,0,0,0));scene.add(D.hat);
  /* a flag on a float, orange so you can't lose it, and a mark over the next one that you can see from anywhere */
  D.flag=[0,1].map(()=>{const m=dmbMesh(p=>{p.geo(new THREE.SphereGeometry(.34,16,12),(C,x,y)=>C.setHex(y>.05?0xff7a1a:0xffffff),new THREE.Matrix4().makeScale(1,.8,1));p.tube([0,-.8,0],[0,2.9,0],.035,.028,7,0xf4f1ea);for(const s of[0,1]){const q=[[0,1.95,0],[1.15,2.05,.1],[1.15,2.75,.1],[0,2.85,0]];p.quad(...(s?[q[1],q[0],q[3],q[2]]:q),0xff6a14);}});m.visible=false;scene.add(m);return m;});
  {const c=document.createElement('canvas');c.width=c.height=128;D.mc=c;D.mt=new THREE.CanvasTexture(c);D.mark=new THREE.Sprite(new THREE.SpriteMaterial({map:D.mt,sizeAttenuation:false,depthTest:false,transparent:true,fog:false}));D.mark.renderOrder=9;D.mark.visible=false;scene.add(D.mark);}
  D.dol=[0,1,2,3].map(i=>{const m=new THREE.Mesh(dolphinG,dMat);m.rotation.order='YXZ';m.frustumCulled=false;m.visible=false;m.scale.setScalar([1.3,1.2,1.34,.85][i]);scene.add(m);return m;});D.dT=-1;
  for(const k of Object.keys(DMB_C)){dmbCreature(k);}D.job=shiftJob('pots');D.ready=true;});
/* the white water behind: a ribbon laid along where she's been */
function dmbWake(){const N=34,g=new THREE.BufferGeometry(),ix=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('a',new THREE.BufferAttribute(new Float32Array(N*4),2));for(let i=1;i<N;i++){const k=i*2;ix.push(k-2,k-1,k,k,k-1,k+1);}g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-60,uniforms:{n:FX.night,t:FX.time},vertexShader:'attribute vec2 a;varying vec2 q;varying vec3 w;void main(){q=a;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:GLSL_NOISE+'uniform float n,t;varying vec2 q;varying vec3 w;void main(){float e=abs(q.x),f=vn(w.xz*2.1+t*.3)*.6+vn(w.xz*6.)*.4;float s=smoothstep(1.,.80,e)*(.35+.9*smoothstep(.45,.9,e));float a=q.y*s*smoothstep(.72-q.y*.55,.95-q.y*.35,f+.25*s);gl_FragColor=vec4(vec3(.95,.98,1.)*(1.-.7*n),a*.85);}'}));m.frustumCulled=false;m.renderOrder=1;m.N=N;scene.add(m);return m;}
function dmbTrail(b,dt){const T=b.tr,q=b.v/DMBT.max,sx=b.x+Math.sin(b.yaw)*2.5,sz=b.z+Math.cos(b.yaw)*2.5;for(const p of T)p.t+=dt;if(!T.length||Math.hypot(T[0].x-sx,T[0].z-sz)>1.5){T.unshift({x:sx,z:sz,t:0,k:clamp(q,0,1)});if(T.length>b.wake.N-1)T.pop();}while(T.length&&T[T.length-1].t>4.5)T.pop();
  b.wake.visible=T.length>2;if(T.length<3)return;const P_=b.wake.geometry.attributes.position,A=b.wake.geometry.attributes.a;for(let i=0;i<b.wake.N;i++){const p=i?T[Math.min(i-1,T.length-1)]:{x:sx,z:sz,t:0,k:clamp(q,0,1)},n=T[Math.min(i,T.length-1)],r=T[Math.max(0,Math.min(i-2,T.length-1))];let dx=r.x-n.x,dz=r.z-n.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const w=.75+p.t*1.0,al=i>=T.length?0:p.k*(1-p.t/4.5);for(const s of[0,1]){P_.setXYZ(i*2+s,p.x+(s?1:-1)*-dz*w,.13,p.z+(s?1:-1)*dx*w);A.setXY(i*2+s,s?1:-1,al);}}P_.needsUpdate=A.needsUpdate=true;
  /* spray off the bow */if(q>.55&&Math.random()<dt*26*q){const s=Math.random()<.5?-1:1,c=Math.cos(b.yaw),n=Math.sin(b.yaw);puff(b.x-n*1.1+c*s*1.05,.25,b.z-c*1.1-n*s*1.05,.16,1.3+q,.5,.9,3);}}

/* ---------- every frame, out to a few kilometres ---------- */
function dmbTick(dt,live){const D=DMBO,S=dmbShift(),me=dmbOn(),mine=dmbMine();D.t+=dt;
  const ex=bodyX(),ez=bodyZ();D.vis=true;
  for(const b of D.B){if(b.own&&!(typeof yaBoat!=='undefined'&&yaBoat(b)))continue;const w=dmbWho(b);
    if(w&&w!=='me'){const v=w.v;if(v.x!==undefined){const age=clamp(performance.now()/1000-w.m.s.at,0,.5),fx=-Math.sin(v.yaw),fz=-Math.cos(v.yaw),X=v.x+fx*v.v*age,Z=v.z+fz*v.v*age,k=1-Math.exp(-dt*8);if(Math.hypot(X-b.x,Z-b.z)>30){b.x=X;b.z=Z;b.yaw=v.yaw;}b.x+=fx*v.v*dt;b.z+=fz*v.v*dt;b.x+=(X-b.x)*k;b.z+=(Z-b.z)*k;b.yaw=turn_(b.yaw,v.yaw,k);b.v=v.v;b.st+=(v.st-b.st)*k;b.home=false;}}
    else if(!w){b.v*=Math.exp(-dt*3);b.st*=Math.exp(-dt*3);if(b.own){b.x+=b.vx*dt*Math.min(1,Math.abs(b.v));b.vx*=Math.exp(-dt*2);b.vz*=Math.exp(-dt*2);}else if(!b.home&&!dmbIn(b)){const[X,Z,Y]=DMBT.berth[b.i],isl=(x,z)=>dmFumo(x,z)>-500&&dmFumo(b.x,b.z)>-500||dmRosa(x,z)>-400&&dmRosa(b.x,b.z)>-400,near=Math.hypot(ex-b.x,ez-b.z)<250||isl(ex,ez)||[...COOP.mates.values()].some(m=>Math.hypot((m.s.foot?m.fx:m.x)-b.x,(m.s.foot?m.fz:m.z)-b.z)<250||isl(m.s.foot?m.fx:m.x,m.s.foot?m.fz:m.z));if(Math.hypot(X-b.x,Z-b.z)<20){const k=1-Math.exp(-dt*1.5);b.x+=(X-b.x)*k;b.z+=(Z-b.z)*k;b.yaw=turn_(b.yaw,Y,k);if(Math.hypot(X-b.x,Z-b.z)<.05)b.home=true;}else if(!near)b.home=true;}
      if(b.home){const[X,Z,Y]=DMBT.berth[b.i];b.x=X;b.z=Z;b.yaw=Y;b.v=0;}}
    const d=Math.hypot(b.x-ex,b.z-ez),vis=d<2600||b===mine;b.g.visible=vis;if(!vis){b.wake.visible=false;continue;}{const q=[DMBT.berth[b.i],...DMBT.land];b.went=!q.some(l=>Math.hypot(l[0]-b.x,l[1]-b.z)<30)||b.went&&!b.home&&!!w;}dmbFloat(b,dt);dmbTrail(b,dt);b.g.wheel.rotation.z=(b.st||0)*-1.5;
    {const n=S&&dmbIn(b)?(me?dmbNext(b):null):null,X=n?n.p.x:DMBT.berth[b.i][0],Z=n?n.p.z:DMBT.berth[b.i][1];b.g.needle.rotation.y=Math.atan2(-(X-b.x),-(Z-b.z))-b.yaw;}
    /* the pot, yours or your mate's */
    let h=null;if(D.h&&D.h.b===b){h=D.h;h.at=SHF.work?SHF.work.hh:null;}else for(const q of dmrdMates('b'))if(q.v.i>>1===b.i){const o=q.m.s.shf&&q.m.s.shf.bo;if(o&&o.i>=0){const a=b.mh||(b.mh={p:0,t:0});a.p+=(o.p-a.p)*Math.min(1,dt*6);if(a.st!==o.st){a.st=o.st;a.t=0;}a.t+=dt;if(a.held&&a.held!==o.held){a.fly={k:a.held,t:0,from:a.at||[0,.2,.3],box:!!DMB_C[a.held][1]};if(a.fly.box&&D.catch[b.i].length<30)D.catch[b.i].push(a.held);}a.held=o.held;if(a.fly&&(a.fly.t+=dt)>.55)a.fly=null;const H=q.m.s.shf.hands;a.at=H?[H.u*1,.2,H.w]:a.at;h=a;}}if(!h)b.mh=null;dmbShow(b,h);
    if(w||dmbIn(b)){const q=clamp(b.v/DMBT.max,0,1);SFX['boat-motor']?dmrdHum('bt'+b.i,'boat-motor',b.x,b.y+.7,b.z,live&&d<250?.30+.45*q:0,.80+.75*q):dmrdHum('bt'+b.i,'engine-low',b.x,b.y+.7,b.z,live&&d<250?.16+.34*q:0,.50+.62*q);if(b===mine&&q>.3)dmrdHum('sea','coast',b.x,0,b.z,.5*q,1.3);}}
  dmbDolphins(mine,dt,live);
  /* the flags */
  const F=D.flag;F[0].visible=F[1].visible=false;let nx=null;if(S){const side=dmbSide(S);let k=0;for(let i=0;i<8&&k<2;i++){if(S.born[i]===undefined||S.res.has(i))continue;const p=dmbPots(side)[i],t=D.t*1.2+i;const taken=D.h&&D.h.T.i===i||shiftMates(D.job).some(m=>m.s.bo&&m.s.bo.i===i);const m=F[k++];m.visible=true;m.position.set(p.x+(taken?-1.8:0),.05+Math.sin(t)*.10,p.z+(taken?2:0));m.rotation.set(Math.sin(t*.8)*.10,i*1.3+Math.sin(t*.3)*.3,Math.sin(t*.9+1)*.10);}
    if(me&&mine&&!D.h&&!dmbHeld(mine))nx=dmbNext(mine);}
  D.mark.visible=!!nx&&nx.d>14;if(D.mark.visible){D.mark.position.set(nx.p.x,4.6,nx.p.z);const s=.105*(1+.06*Math.sin(D.t*4));D.mark.scale.set(s,s,1);const tx=nx.d<100?Math.round(nx.d/5)*5+' m':Math.round(nx.d/20)*20+' m';if(D.mk!==tx){D.mk=tx;const g=D.mc.getContext('2d');g.clearRect(0,0,128,128);g.font='900 32px Rubik, sans-serif';g.textAlign='center';g.lineWidth=8;g.lineJoin='round';g.strokeStyle='#3a1a08';g.strokeText(tx,64,38);g.fillStyle='#fff';g.fillText(tx,64,38);g.beginPath();g.moveTo(34,58);g.lineTo(94,58);g.lineTo(64,104);g.closePath();g.stroke();g.fillStyle='#ffb02a';g.fill();D.mt.needsUpdate=true;}}
  if(nx&&nx.d<60)dmgRing('pot',nx.p.x,.35,nx.p.z,2.2);
  /* on the jetty */
  const nd=Math.hypot(ex-38923,ez+7319.6),nv=nd<220;D.nM.visible=D.hat.visible=nv;if(nv){const p=D.pal;p.phase=.6;const near=nd<7,ya=near?Math.atan2(-(ex-38923),-(ez+7319.6)):Math.PI/2;D.na=turn_(D.na===undefined?ya:D.na,ya,Math.min(1,dt*3));D.nM.material=FX.night.value>.45?pplInMat:pplMat;putPerson(D.nM,0,p,38923,1.53,-7319.6,D.na,0,near?4:0);D.nM.count=1;D.nM.instanceMatrix.needsUpdate=true;for(const n of['iTop','iLeg','iHair','iMisc','iVar'])D.nM.geometry.attributes[n].needsUpdate=true;D.hat.position.set(38923-Math.sin(D.na)*.02,1.53+1.672,-7319.6-Math.cos(D.na)*.02);D.hat.scale.setScalar(1.30);D.hat.rotation.set(.10,D.na,0,'YXZ');}
  D.spot=null;if(live&&P.foot&&!SWM.on&&!P.inside&&!dmrdMine()&&!SHF.work&&!CINE.sit&&FT.y<3.2){let b=null,bd=4.2;for(const q of D.B){const d=Math.hypot(q.x-FT.x,q.z-FT.z);if(d<bd){bd=d;b=q;}}
    if(b){const i=b.i*2,a=dmrdTaken('b',i),c=dmrdTaken('b',i+1),who=dmrdMates('b').find(q=>q.v.i>>1===b.i);if(!(a&&c))D.spot=[a||c?'E: Hop in with '+(who?who.m.name:'them'):b.own?yaMine(b)?'E: Take your boat out':'E: Borrow this boat':'E: Take the boat out',()=>dmrdOn('b',a?i+1:i)];}
    else if(nd<3.4&&(!SHF.on||S&&me)){const m=shiftMates(D.job)[0];D.spot=['E: Talk to Nino',()=>dmbNino(m)];}
    if(nd<9&&!S&&D.t-D.said>80){D.said=D.t;toast('Nino',pick(['"She\'s not fast. Neither is lunch."','"Take the blue one. The red one sulks."','"Eight baskets, one knee. You see my problem."']));}
    if(me&&nd<40){const q=D.B.find(q=>!dmrdTaken('b',q.i*2)&&q.home);if(q&&(!b||1))dmgRing('bt',q.x-.3,1.25,q.z,.42);}}}
/* ---- they come and see who's making the waves ---- */
function dmbDolphins(b,dt,live){const D=DMBO,L=D.dol;if(!b)D.dS=0;/* told once a trip */else{b.go=b.v>7&&dmbOut(b.x,b.z)>25?(b.go||0)+dt:Math.max(0,(b.go||0)-dt*2);}
  if(D.dT<0){D.dC=(D.dC||0)-dt;if(b&&b.go>16&&D.dC<=0&&!SEAK.k){D.dT=0;D.dB=b;}else{for(const m of L)m.visible=false;return;}}
  D.dT+=dt;const c=D.dB,u=D.dT;if(!D.B.includes(c)||u>38||!b&&u>3){D.dT=-1;D.dC=70;return;}if(c.v<4&&u<30)D.dT=30;
  const fx=-Math.sin(c.yaw),fz=-Math.cos(c.yaw),t=D.t;L.forEach((m,i)=>{const s=[-1,1,1,-1][i]*[4.2,4.6,7.4,6.6][i],al=[2.6,1.2,-1.6,-2.4][i]+Math.sin(t*.4+i)*1.4-26*(1-smooth(0,5,u))-34*smooth(31,38,u),sd=s*(1+2*smooth(31,38,u))+Math.sin(t*.5+i*2)*.7,P0=2.3+i*.12,f=(t+i*.61)/P0,n=Math.floor(f),A=.62+(hash2(n,i)<.4?1.05:0),w=6.2832*(f-n),y=-.42+A*Math.sin(w)-1.2*(1-smooth(0,2,u))-1.2*smooth(35,38,u);
    const k=1-Math.exp(-dt*4),X=c.x+fx*al-fz*sd,Z=c.z+fz*al+fx*sd;if(u<=dt*1.5||m.px===undefined){m.px=X;m.pz=Z;}m.px+=(X-m.px)*k+c.vx*dt*(1-k);m.pz+=(Z-m.pz)*k+c.vz*dt*(1-k);m.visible=true;m.position.set(m.px,y,m.pz);m.rotation.set(Math.atan2(A*Math.cos(w)*6.2832/P0,Math.max(5,c.v))*.95,c.yaw,0);
    if(live&&m.py!==undefined&&m.py<0!==y<0&&A>1){splashAt(m.px,m.pz,y<0?1.1:.6);if(y<0)sfxAt('dolphin',.8,m.px,.5,m.pz,3);}m.py=y;});
  if(live&&!D.dS&&u>4){D.dS=1;toast('Dolphins!','They like the engine');}}

/* ---- Nino, with time to explain ---- */
function dmbNino(m){const S=dmbOn();if(S){const n=[...S.res.keys()].filter(i=>i<8).length;openMenu('Nino',[{label:n?n+' of 8 baskets done':'Not started yet',sub:n?'"The rest will keep. Oysters don\'t go anywhere."':'"They\'re under the orange flags. The flags are in the sea."',act:closeBoard},{label:'How does it go again?',act:()=>dmbHow(()=>dmbNino())},{label:'That\'ll do for today',sub:n?'You\'re paid for what you\'ve done':'No harm done. He\'ll have a sandwich instead',act:()=>{closeBoard();clockOff(n?'done':'left');}}]);return;}
  openMenu('Nino\'s pearls',[{label:m?'Do the baskets with '+m.name:'I\'ll do your baskets',sub:'Eight baskets of oysters, fifteen minutes or so. The bigger the pearls, the better it pays',price:'£1,100 to £2,000',act:()=>{closeBoard();clockOn('pots');}},{label:'How does it work?',sub:'"Sit. I\'ll explain. It\'s oysters, a boat and patience."',act:()=>dmbHow(()=>dmbNino(m))},{label:'Can I just borrow a boat?',sub:'"Take one. Bring it back. That\'s the whole contract."',act:()=>{closeBoard();toast('Nino','"The blue one. Stand by her and press '+keyText('E')+'."');}},...(typeof yaShop!=='undefined'?yaShop(()=>dmbNino(m)):[])]);}
function dmbHow(back){openMenu('How it works, says Nino',[
  {label:'1. Take a boat, follow the orange flags',sub:keyText('W')+' to go, '+keyText('A')+' and '+keyText('D')+' to steer. The red needle on the compass points at the next one',act:back},
  {label:'2. Slow right down by the flag',sub:'Press '+keyText('E')+' to grab the rope, then hold the mouse button to haul the basket up',act:back},
  {label:'3. Open the oysters, one at a time',sub:'Click the basket to see what you\'ve got, then click where it should go',act:back},
  {label:'4. Pearls in the blue box',sub:'Big ones pay most, middling ones pay well, and a black one pays for lunch for a month',act:back},
  {label:'5. Seed pearls and shut oysters go back in the sea',sub:'"They need another year. So do I, but nobody puts me back."',act:back},
  {label:'6. Basket back in, and on to the next',sub:'Eight in all. Two of you can split it: one steers, one pulls. Hold '+keyText('E')+' to come home whenever you like',act:back}]);}

Object.assign(DMBO,{
  close(){return Math.abs(bodyX()-39000)<9000&&bodyZ()>-9200&&(!!dmbMine()||Math.hypot(bodyX()-38900,bodyZ()+7380)<400||Math.hypot(bodyX()-41607,bodyZ()+5000)<300);},
  home(){return!!dmbMine()||P.foot&&(Math.hypot(FT.x-38900,FT.z+7370)<110||Math.hypot(FT.x-41607,FT.z+5010)<120);},
  tick(){},far(){DMBO.spot=null;},ticket:dmbTicket,gap:()=>1e9,quit:()=>({q:0,pay:0}),hold:()=>true,
  prompt(){const W=SHF.work;if(W&&W.id==='P')return dmbHaulSay();return DMBO.spot?DMBO.spot[0]:undefined;},
  use(){const W=SHF.work;if(W&&W.id==='P'){return true;}if(DMBO.spot){const f=DMBO.spot[1];DMBO.spot=null;f();return true;}return false;},
  /* the ring on whatever wants doing next */
  late(){const W=SHF.work,h=DMBO.h;if(!W||W.id!=='P'||!h||h.fly)return;if(h.st==='haul'){if(!W.held)dmgRing('g',...W.at(.02,.16,.55),.12);}else if(h.st==='sort'){if(h.held)DMB_C[h.held][1]?dmgRing('g',...W.at(DMBK.box[0],-.16,DMBK.box[1]+.02),.24):dmgRing('g',...W.at(W.cu*.5,-.10,.98),.22);else dmgRing('g',...W.at(DMBK.pot[0],.34,DMBK.pot[1]+.12),.20,h.i<h.T.s.length?0:1);}},
  start(joined){const S=SHF.on;for(const c of DMBO.catch)c.length=0;if(!joined){for(let k=0;k<60&&dmbSide(S)!==DMBO.side%2;k++)S.key=Math.random().toString(36).slice(2,7);DMBO.side=(DMBO.side+1)%2;try{localStorage.setItem('lm-pots',DMBO.side);}catch(_){}}
    toast('Nino',joined?'"Two is better. One steers, one pulls."':dmbSide(S)?'"West, to Capo Lanterna. Hop in. Follow the orange flags."':'"East, past Cala Serena. Hop in. Follow the orange flags."');},
  mateDid(T,r,name){if(T.i<8&&!r.lost)note('Nino',name+' has emptied a basket');},
  stop(why,R){DMBO.h=null;const C=DMBO.catch.flat(),n=C.filter(k=>k==='l').length,c=C.filter(k=>k==='c').length,bk=C.filter(k=>k==='p').length,odd=C.filter(k=>'bwkn'.includes(k)).map(k=>DMB_C[k][0]);for(const c of DMBO.catch)c.length=0;if(why==='left'){note('Nino','Off somewhere? I\'ll see to the rest');return;}
    const L=[{label:starTxt(R.q)+'  '+(R.q>=88?'A born pearler':R.q>=65?'Not bad at all':'The sea has had worse'),sub:odd.length?'"And you found '+odd.slice(0,2).join(' and ')+'!"':'"Good size. Good colour. I may cry."',act:closeBoard},{label:R.n+(R.n===1?' basket':' baskets')+' emptied',sub:n+' big, '+c+' middling'+(bk?', and '+bk+' BLACK':''),act:closeBoard},{label:R.best?'Your best round yet':'Nino\'s paid you',sub:'£'+(R.pay-R.tip)+' and £'+R.tip+' for the pearls, by the size of them',price:'£'+R.pay,act:closeBoard}];
    if(R.n&&P.foot&&!phoneOpen&&why==='done'&&!dmbMine())openMenu('Home with the pearls',L);else if(R.n)note('Nino','Baskets done: '+starTxt(R.q)+', £'+R.pay);},
  /* which pot, how it's going, how far up it is, what's in your hand */
  out(){const h=DMBO.h;return h&&h.st!=='done'?c1(h.T.i)+c1(['haul','sort','back'].indexOf(h.st))+c1(h.p*90)+(h.held||'-'):'';},
  heard(s,t){s.bo=null;if(t.length<4)return;s.bo={i:d1(t,0),st:['haul','sort','back'][d1(t,1)]||'haul',p:d1(t,2)/90,held:DMB_C[t[3]]?t[3]:null};},
  mateHands(m,s){if(s.hands.id!=='P')return null;const q=m.s.dm&&m.s.dm.v,b=q&&DMBO.B[q.i>>1];if(!b||!b.sh)return null;const f=(u,h,w)=>{const[a,c]=toWorld(b.sh,DMBK.x+w,DMBK.z+u),dx=a-m.fx,dz=c-m.fz,y=m.fyaw;return[dx*Math.cos(y)-dz*Math.sin(y),DMBK.y+h,dx*Math.sin(y)+dz*Math.cos(y)];};const a=DMBO.t*5;return s.bo&&s.bo.st==='haul'?[f(-.05,.18+.13*Math.sin(a),.35),f(.05,.18-.13*Math.sin(a),.35)]:[f(-.25,.1,.12),f(s.hands.u,.18,Math.min(.45,s.hands.w))];}});
