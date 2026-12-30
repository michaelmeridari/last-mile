/* ---------- the Market Hall and the Golden Chamois hotel, in Varnholt ----------
   Finding their plots, putting them up, what E does inside, the map, and sharing doors, curtains and baths with a mate.
   The hall itself is in nvmall.js and the hotel in nvhotel.js. Both are buildings of the same sort as the homes (homes.js:
   HBLD, levels, stairs, HM), so walking about, stairs, doors, curtains and baths work the way they do there.
     placeNvTown()     called at the end of norvaleTowns() in towns.js: after every other plot, before the chalets
     buildNvTown()     called from main.js after buildHomes()
     updateNvTown(dt,live)  every frame
     nvInn()           put you in your room at the hotel, with the bike in its bay. false if there isn't one */
const NVSITES={};
/* n: goes up with every change; m: one bit each for the doors, curtains and taps in these two buildings */
const NVIN={n:0,m:[0,0,0],inn:null,hall:null,pick:'',t:0,spin:0,sv:0,cold:0};
/* the last place you asked to wake up in is the one that counts: a home stays yours, but stops being where you start.
   which hotel you wake up in: '' the Lantern, 'norvale' or 'dalmalio'. at: whose desk is asking */
function innPick(p,at){NVIN.pick=p;if(p&&HOWN.home){HOWN.home='';saveHomes();homesChanged();}try{p?localStorage.setItem('lm-inn',p):localStorage.removeItem('lm-inn');}catch(_){}note(at||'The Golden Chamois',p?'You\'ll wake up here next time':'You\'ll wake up at the Lantern next time');}
try{const v=localStorage.getItem('lm-inn');NVIN.pick=v==='norvale'||v==='dalmalio'||v==='festamar'||v==='tortanya'||v==='yunhai'||v==='bamhut'||ALINNS[v]?v:'';}catch(_){}
if(NVIN.pick&&HOWN.home){HOWN.home='';saveHomes();}   /* asked for the hotel while a home still came first: the hotel it is */
const nvFlip=(k,i)=>{NVIN.n=Math.min(1e9,NVIN.n+1);NVIN.m[k]^=1<<i;};
/* a plot w by d (half sizes) beside a street, as near (tx,tz) as there's room for one */
function nvPlot(tx,tz,w,d,gaps,o){o=o||{};const c=[],T=PLACES.find(p=>p.name==='Varnholt');if(!T)return null;
  for(const r of NVROADS){if(r.tunnel)continue;for(let i=3;i<r.n-3;i++){const p=r.pts[i];if(p.br||p.hp||Math.hypot(p.x-T.x,p.z-T.z)>T.R)continue;for(const e of[1,-1])for(const gap of gaps){const nx=-p.tz*e,nz=p.tx*e,q=r.half+gap+d;c.push({r,i,p,nx,nz,gap,x:p.x+nx*q,z:p.z+nz*q});}}}
  for(const k of c)k.d=Math.hypot(k.x-tx,k.z-tz);c.sort((a,b)=>a.d-b.d);
  const st=RAIL.pts[RAIL.pts.length-1];
  const ok=k=>{const{x,z,nx,nz,p}=k,ox=-nx,oz=-nz,rx=oz,rz=-ox,at=(u,v)=>[x+rx*u+ox*v,z+rz*u+oz*v],far=(a,b,m)=>{const dx=a-x,dz=b-z;return Math.abs(dx*rx+dz*rz)>w+m||Math.abs(dx*ox+dz*oz)>d+m;};
    if(SHELL_REQ.some(s=>!far(s.x,s.z,s.hw?26:15))||COURTS.some(s=>!far(s.cx,s.cz,10))||YARD_BITS.some(s=>!far(s.x,s.z,14))||PADS.some(s=>!far(s.x,s.z,s.r+1))||Math.hypot(st.x-x,st.z-z)<110||!nvClear(x,z,Math.max(w,d)+8))return false;
    if(k.r.pts.slice(Math.max(0,k.i-4),k.i+5).some(q=>q.br||Math.abs(q.y-p.y)>.9&&Math.hypot(q.x-p.x,q.z-p.z)<w+6))return false;
    for(let u=-w-1;u<=w+1;u+=(2*w+2)/10)for(let v=-d-1.5;v<=d+1.5;v+=(2*d+3)/8){const[a,b]=at(u,v);if(nearRoad(a,b,v>d?1:2))return false;}
    for(const u of[-w,0,w])for(const v of[-d,0,d]){const[a,b]=at(u,v),h=nvRaw(a,b);if(NVI.ice||Math.abs(h-p.y)>3.4)return false;}
    return!o.ok||o.ok(k);};
  const k=c.find(ok);if(!k)return null;const{x,z,nx,nz,p,gap}=k;return{x,z,ox:-nx,oz:-nz,y:p.y,p,gap,hw:w,hd:d,front:{x:p.x+nx*(k.r.half+1.5),z:p.z+nz*(k.r.half+1.5)}};}
function placeNvTown(){
  const put=(k,s,name,pads,kind)=>{if(!s)return;NVSITES[k]=s;const{x,z,ox,oz,y,hw,hd,gap}=s,rx=oz,rz=-ox;
    for(const[u,v,r]of pads)addPad(x+rx*u+ox*v,z+rz*u+oz*v,r,y);for(const u of[-hw*.55,hw*.55])YARDS.push({x:x+rx*u+ox*(hd+gap/2),z:z+rz*u+oz*(hd+gap/2),r:10});
    /* parking on whichever side has room: the same courts as everywhere else, shifted out to clear a wider building */
    for(const v of[hd-7,hd-16,0,-hd+7]){for(const sd of[1,-1]){const c={x:x+rx*sd*(hw-8.6)+ox*v,z:z+rz*sd*(hw-8.6)+oz*v,ox,oz,y,sd},cx=c.x+rx*sd*15.4+ox*2,cz=c.z+rz*sd*15.4+oz*2;
        if(!footprintClear(cx,cz,ox,oz,12,12,1.5)||SHELL_REQ.some(h=>Math.hypot(h.x-cx,h.z-cz)<20)||COURTS.some(q=>Math.hypot(q.cx-cx,q.cz-cz)<18)||YARD_BITS.some(q=>Math.hypot(q.x-cx,q.z-cz)<20)||Math.abs(nvRaw(cx,cz)-y)>4||NVI.ice)continue;
        addPad(cx,cz,9,y);COURTS.push({s:c,kind,sd,cx,cz});YARDS.push({x:cx,z:cz,r:8});plotTake(cx,cz,13);s.court=c;break;}if(s.court)break;}
    SHELL_REQ.push({x,z,ox,oz,y,type:'home',home:k,name,hw,hd,hb:hd,gap});
    for(let u=-hw+6;u<=hw;u+=11)for(let v=-hd+5;v<=hd;v+=10)plotTake(x+rx*u+ox*v,z+rz*u+oz*v,10);};
  const T=PLACES.find(p=>p.name==='Varnholt');if(!T)return;
  put('nvhall',nvPlot(T.x-50,T.z-52,20.4,15.4,[8,6.5,5.5]),'Varnholt Market Hall',[[-11,-7,15],[11,-7,15],[-11,7,15],[11,7,15]],'mall');
  /* on the lake side of the last street, so the bedrooms look over the meadow to the ice and the mountains */
  const lk=NVL.find(l=>/Varn/.test(l.name))||NVL[0],lx=(lk.bb[0]+lk.bb[1])/2,lz=(lk.bb[2]+lk.bb[3])/2;
  put('nvinn',nvPlot(T.x-215,T.z-250,13.6,9.6,[10,8.5],{ok:k=>{const l=Math.hypot(lx-k.x,lz-k.z);return((lx-k.x)*k.nx+(lz-k.z)*k.nz)/l>.55;}}),'The Golden Chamois',[[-8,-3,13],[8,-3,13],[0,3,13],[-9,4,11],[9,4,11]],'hotel');}

/* ---- putting them up: a building of the homes' sort, without being for sale ---- */
function nvBuilding(k,name,flip){const s=NVSITES[k],f=flip?-1:1,B={k,x:s.x,z:s.z,y:s.y,ox:s.ox*f,oz:s.oz*f,rx:s.oz*f,rz:-s.ox*f,name,front:s.front,levels:[],stairs:null,lifts:false,rail:[],nv:true,site:s,g:new THREE.Group()};
  B.g.position.set(B.x,B.y,B.z);B.g.rotation.y=Math.atan2(B.ox,B.oz);scene.add(B.g);return B;}
/* a room's mesh and the soft shadows under its furniture, as in the shops */
function nvRoom(b,mat,g){const m=new THREE.Mesh(b.build(),mat);g.add(m);if(b.sh.length){const p=[],uv=[],ix=[];b.sh.forEach(([x,z,w,d],k)=>{const y=.046+(k%60)*.0004;p.push(x-w/2,y,z+d/2,x+w/2,y,z+d/2,x+w/2,y,z-d/2,x-w/2,y,z-d/2);uv.push(0,0,1,0,1,1,0,1);const q=k*4;ix.push(q,q+1,q+2,q,q+2,q+3);});
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(ix);const s=new THREE.Mesh(G,roomShade);s.renderOrder=1;g.add(s);}
  if(b.people.length)standing(b.people,g,true,true);return m;}
function nvFinish(B,solid,fx,fz,roof){const rot=B.g.rotation.y;
  /* its doors, curtains and taps get numbers of their own, so they never use up the homes' */
  [HDRS,DRAPES,WASH].forEach(l=>{let i=0;for(const q of l)if(q.B&&q.B.nv){q.nh=true;q.i=i++;}});
  for(const[x0,x1,z0,z1]of B.levels[0].rects.concat(solid)){const[x,z]=toWorld(B,(x0+x1)/2,(z0+z1)/2);addRect(x,z,(x1-x0)/2,(z1-z0)/2,rot);}
  for(const[x0,x1,z0,z1]of roof){const[x,z]=toWorld(B,(x0+x1)/2,(z0+z1)/2);addRoof(x,z,(x1-x0)/2,(z1-z0)/2,rot);}
  B.in={type:'home',name:B.name,loc:null,home:B,x:B.x,z:B.z,ox:B.ox,oz:B.oz,rx:B.rx,rz:B.rz,y:B.y};[B.in.fx,B.in.fz]=toWorld(B,fx,fz);HBLD.push(B);}
/* both are big, so they're only fetched and put up once you're anywhere near Norvale (js/lands.js) */
landFiles('norvale',['js/nvmall.js','js/nvhotel.js'],{nvInn:()=>false});
/* one of the bays outside the hotel */
function nvBay(k){const S=NVSITES.nvinn,s=S&&S.court;if(!s)return S?{x:S.front.x,z:S.front.z,yaw:Math.atan2(-S.ox,-S.oz)}:hotelBay(k);const u=s.sd*(12.2+(k%4)*2.1),v=.9;return{x:s.x+s.oz*u+s.ox*v,z:s.z-s.ox*u+s.oz*v,yaw:Math.atan2(-s.ox,-s.oz)};}
function buildNvTown(){if(NVSITES.nvhall)soon({land:'norvale'},function*(){NVIN.hall=yield*buildNvHall();});if(NVSITES.nvinn)soon({land:'norvale'},function*(){NVIN.inn=yield*buildNvInn();});
  startBay();}
/* put the bike outside whichever hotel abroad you wake up in, before the game's begun, so the land there is what gets built. false: it's the Lantern, or your own home */
function startBay(){
  if(NVIN.pick==='bamhut'&&!myHome()){const b=yvHutBay();P.pos.set(b.x,surfaceH(b.x,b.z,b.y),b.z);P.yaw=b.yaw;Object.assign(DRY,{x:b.x,z:b.z,yaw:b.yaw});return true;}
  if((ALINNS[NVIN.pick]||NVIN.pick==='tortanya'||NVIN.pick==='dalmalio'||NVIN.pick==='festamar'||NVIN.pick==='yunhai'||NVSITES.nvinn&&NVIN.pick&&visaOk())&&!myHome()){const b=ALINNS[NVIN.pick]?alInnBay(NVIN.pick,((P.room||1)-1)%4):NVIN.pick==='tortanya'?thInnBay(((P.room||1)-1)%4):NVIN.pick==='dalmalio'?dmInnBay(((P.room||1)-1)%4):NVIN.pick==='festamar'?dmInnBay(((P.room||1)-1)%4,'dmfest'):NVIN.pick==='yunhai'?yuInnBay(((P.room||1)-1)%4):nvBay(((P.room||1)-1)%4);P.pos.set(b.x,surfaceH(b.x,b.z),b.z);P.yaw=b.yaw;Object.assign(DRY,{x:b.x,z:b.z,yaw:b.yaw});return true;}return false;}

/* a carved, painted board: cream or gold letters on a dark ground with a border */
const nvPaint=(t,sub,bg,fg,w,h,ed)=>canTex(1024,Math.round(1024*h/w),(c,W_,H_)=>{c.fillStyle=bg;c.fillRect(0,0,W_,H_);c.strokeStyle=ed||fg;c.lineWidth=H_*.035;c.strokeRect(H_*.06,H_*.06,W_-H_*.12,H_*.88);c.lineWidth=H_*.012;c.strokeRect(H_*.12,H_*.12,W_-H_*.24,H_*.76);
  const fit=(s,px,f)=>{do c.font=f.replace('#',px);while(c.measureText(s).width>W_-H_*.7&&(px-=2)>10);};c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';fit(t,H_*(sub?.44:.56),'700 #px Georgia, serif');c.fillText(t,W_/2,H_*(sub?.42:.53));if(sub){fit(sub,H_*.17,'italic 600 #px Georgia, serif');c.fillText(sub,W_/2,H_*.74);}
  /* an edelweiss in each corner */
  for(const x of[H_*.30,W_-H_*.30])for(let k=0;k<7;k++){const a=k/7*6.283;c.fillStyle='#f4efe2';c.beginPath();c.ellipse(x+Math.cos(a)*H_*.055,H_*.5+Math.sin(a)*H_*.055,H_*.055,H_*.022,a,0,7);c.fill();if(k===6){c.fillStyle='#e8b83a';c.beginPath();c.arc(x,H_*.5,H_*.028,0,7);c.fill();}}});

/* ---- what E does. A level lists spots {x,z,r,p,f} and areas {a:[x0,x1,z0,z1],p,f}: p is the prompt (or works it out), f does it ---- */
function nvSees(B,L,see){
  for(const d of HDRS)if(d.B===B&&d.lv===HM.lv){if(d.room&&d.room!==P.room){if(doorShut(d))see(B,'nv',d.x,d.z,1.2,{nv:{p:nvWhose(d.room),f(){}}});continue;}see(B,'door',d.x,d.z,1.3,{d});}
  washSee(B,see);for(const d of DRAPES)if(d.B===B&&d.lv===HM.lv)see(B,'drape',d.x,d.z,1.45,{d});
  for(const s of L.nv||[])if(!s.on||s.on())see(B,'nv',s.x,s.z,s.r,{nv:s});}
function nvArea(B,L){const[x,z]=toLocal(B,FT.x,FT.z),s=(L.areas||[]).find(({a})=>x>a[0]&&x<a[1]&&z>a[2]&&z<a[3]);return s?{k:'nv',nv:s}:null;}
const nvPrompt=s=>typeof s.nv.p==='function'?s.nv.p():s.nv.p;
const nvWhose=n=>{const m=[...COOP.peers.values()].find(s=>s.room===n);return m?m.name+'\'s room':'Room '+n+'. Not yours';};

/* ---- with a mate ---- */
const nvState=()=>NVIN.n?[NVIN.n,...NVIN.m]:null;
function nvHeard(a){if(!Array.isArray(a)||a.length<4)return;const it=(v,m)=>Math.floor(num(v,0,m,0)),n=it(a[0],1e9),m=[it(a[1],2**30-1),it(a[2],2**30-1),it(a[3],2**30-1)],s=m[0]+m[1]*7+m[2]*31,o=NVIN.m[0]+NVIN.m[1]*7+NVIN.m[2]*31;if(n>NVIN.n||n===NVIN.n&&s>o){NVIN.n=n;NVIN.m=m;}}

/* ---- the map ---- */
function nvPlaces(add,way){const B=NVSITES.nvhall,H=NVSITES.nvinn;
  if(B){const n='Varnholt Market Hall';add('mall',n,B.x,B.z,way(n,'mall',B.front.x,B.front.z,B.y),['mall','cafe','bank','games']);}
  if(H){const n='The Golden Chamois, Varnholt';add('hotel',n,H.x,H.z,way(n,'hotel',H.front.x,H.front.z,H.y));}}
/* ---- Maud, once, when you're over there in the wrong clothes ---- */
function nvColdTip(dt){if(!NVIN.hall||MSG.told.nvcold||MSG.step>0&&MSG.step<9||landOf(bodyX(),bodyZ())!=='norvale'||HM.cur){return;}
  NVIN.cold+=dt*(P.warm<70?4:1);if(NVIN.cold<45||MSG.q.dispatch.length||MSG.opt.dispatch.length)return;told('nvcold');if(dressW(LOOK)>2.6)return;
  tell('dispatch',['How is it over there? You\'ll find it bites a bit the higher you go, and what you\'re wearing was made for drizzle.','There\'s a big market hall in the middle of Varnholt with proper cold weather things. Coats, mittens, silly hats.'],[['Put it on my GPS',()=>{const p=placeList().find(p=>p.name==='Varnholt Market Hall');if(p){setWay(p.way);tell('dispatch',['Done. Get a hat. It\'s always the head.']);}},'nvcold'],['I don\'t feel the cold',()=>tell('dispatch',['You will at seven hundred metres.']),'nvcold']]);}
function updateNvTown(dt,live){if(live)nvColdTip(dt);if(NVIN.hall)hallTick(dt);if(NVIN.inn)innTick(dt);}
/* somewhere of your own on this side of the border wins over the hotel */
const homeNear=()=>{const h=myHome(),B=h&&hbOf(h);return!!B&&landOf(B.x,B.z)==='norvale';};
