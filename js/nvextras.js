/* ---------- what only Norvale's garage fits ----------
   Winter tyres, studs, heated grips, fog lamps and a bell, and paint nobody else mixes. You buy a thing once and keep it: any garage
   in either country will move it from one of your bikes to another for nothing. NVX.own is what you've bought, NVX.fit what's on
   each bike (by its id, as bits of NVBIT), NVX.cols the paints. Sent to your mate as key nk (this bike's bits).
   nvRoad() says how the road under you is, for main.js: every number in it is exactly 1 in Aldmoor on ordinary tyres. */
const NVBIT={tyre:1,stud:2,grip:4,fog:8,bell:16};
const NVITEM=[
  {k:'tyre',n:'Winter tyres',s:'Soft, deep tread. They hold a snowy road, and hardly slow you on a clear one',p:140},
  {k:'stud',n:'Studded tyres',s:'Two hundred steel studs a wheel. Ice may as well be tarmac. Tarmac is a bit slower',p:210},
  {k:'grip',n:'Heated grips',s:'Warm hands on a cold hill: you lose heat half as fast',p:120},
  {k:'fog',n:'Fog lamps',s:'Two yellow ones, low down. A wider, brighter patch of road',p:95},
  {k:'bell',n:'A cow bell',s:'Brass, off a real cow. Rings when you sound your horn',p:25}];
const NVX={own:new Set(),fit:{},cols:new Set()};
try{const o=JSON.parse(localStorage.getItem('lm-nvkit')||'null');if(o&&typeof o==='object'){for(const k of Array.isArray(o.own)?o.own:[])if(NVBIT[k])NVX.own.add(k);for(const n of Array.isArray(o.cols)?o.cols:[]){const i=BIKECOLS.findIndex(c=>c[0]===n);if(i>=8)NVX.cols.add(i);}
  const ok=[...NVX.own].reduce((a,k)=>a|NVBIT[k],0);for(const b in o.fit||{})if(FLEET.some(B=>B.id===b))NVX.fit[b]=nvTidy(+o.fit[b]&ok);}}catch(_){}
if(COOP.col>=8)NVX.cols.add(COOP.col);
/* the ones you've had show up with the rest on the start screen */
for(const i of NVX.cols){const sw=$('coopCols'),b=document.createElement('button');b.type='button';b.title=BIKECOLS[i][0];b.setAttribute('aria-label',BIKECOLS[i][0]+' bike');b.style.background='#'+BIKECOLS[i][1].toString(16).padStart(6,'0');b.onclick=()=>{COOP.col=i;try{localStorage.setItem('lm-col',i);}catch(_){}paintOwnBike();for(const q of sw.children)q.classList.toggle('on',q===b);};b.classList.toggle('on',i===COOP.col);sw.appendChild(b);}
function nvKeep(){try{localStorage.setItem('lm-nvkit',JSON.stringify({own:[...NVX.own],fit:NVX.fit,cols:[...NVX.cols].map(i=>BIKECOLS[i][0])}));}catch(_){}}
/* one sort of tyre at a time */
function nvTidy(m){m=(m|0)&31;return m&2?m&~1:m;}
const nvBits=()=>NVX.fit[FLEET[FLT.on].id]||0,nvHere=()=>landOf(bodyX(),bodyZ())==='norvale';

/* ---- the road under you ----
   s: how slippery, 0 to 1: a dusting high up, more when it's snowing, none in a tunnel. It only ever takes a little off the bends
   and the brakes, less on a bike that's good on snow, and hardly any on the right tyres. */
const NVR_={s:0,g:1,b:1,w:1,v:1,o:1,m:1};
function nvSlick(){if(landOf(P.pos.x,P.pos.z)!=='norvale')return 0;const r=P.road;if(r&&r.on&&r.r.tunnel||underRoof(P.pos.x,P.pos.z))return 0;return clamp(.55*smooth(180,620,P.pos.y)+.45*W.rain*smooth(20,120,P.pos.y),0,1);}
function nvRoad(){const R=NVR_,m=nvBits(),t=m&2?2:m&1,s=nvSlick(),nv=landOf(P.pos.x,P.pos.z)==='norvale',k=s*BT.snow*[1,.3,.08][t];
  R.s=s;R.g=1-.14*k-(t===2?.02*(1-s):0);R.b=1-.12*k;R.w=nv?[1,.75,.55][t]:1;R.v=t?1-[0,.015,.045][t]*(1-s):1;R.o=nv?[1,1.1,1.2][t]:1;R.m=nv?[1,.9,.8][t]:1;
  if(P.pos.x<-40&&landOf(P.pos.x,P.pos.z)==='tortanya'){const r=P.road,d=r&&r.on&&/dirt|trail|dust/.test(r.r.cls);R.g=d?.95:1;R.o=1.7;R.m=.45;}      /* hard red earth: you can leave the trail there and live */
  return R;}
/* how much of the cold gets to you */
const nvWarm=()=>P.foot?1:BT.cosy*(nvBits()&4?.5:1);

/* ---- what it looks like ---- */
/* tyre sizes, front then back: radius and half width */
const NVTR={hack:[.320,.070,.320,.070],lapwing:[.345,.040,.345,.043],pippin:[.228,.052,.228,.052],nightjar:[.335,.050,.335,.054],firecrest:[.330,.050,.330,.055],packhorse:[.340,.050,.340,.054],wayfarer:[.340,.062,.340,.066],corvane:[.310,.060,.315,.080],
  postillion:[.345,.050,.345,.054],postillion690:[.345,.050,.345,.054],silberdistel:[.335,.054,.335,.058],murmel:[.350,.036,.350,.038],bernhard:[.340,.054,.340,.060],ibex:[.350,.056,.335,.072]};
const _nvg=new Map();let _nvm=null;const nvMat=()=>{if(!_nvm){_nvm=fleetMat(0xffffff);_nvm.specular.setHex(0x0c0c0c);}return _nvm;};
const nvGeo=(k,f)=>{let g=_nvg.get(k);if(!g){const b=new BB();f(b);g=b.build();g.userData.keep=true;_nvg.set(k,g);}return g;};
function nvTread(R,t,stud){return nvGeo('t'+[R,t,stud],b=>{const n=stud?26:30,ry=x=>R-t+Math.sqrt(Math.max(0,1-x*x*.86))*t;for(let k=0;k<n;k++){const a=k/n*6.28319;b.in(new THREE.Matrix4().makeRotationX(a),()=>{
  b.ink('mat');for(const x of k%2?[-.62,0,.62]:[-.34,.34])b.cube(x*t,ry(x)+.001,0,t*(k%2&&!x?.30:.44),.014,R*.135,0,0,-x*.95);
  if(stud){b.ink('sil');for(const x of k%2?[-.62,.62]:[-.30,.30])b.rod([x*t,ry(x)+.004,0],[x*t*1.05,ry(x)+.0165,0],.0048,.0030,5);}});}});}
function nvDress(bk,m){m=nvTidy(m);if(bk.nvQ===m||bk.nvQ===undefined&&!m)return;bk.nvQ=m;for(const q of bk.nvM||[])q.parent&&q.parent.remove(q);bk.nvM=[];bk.nvBell=null;const id=FLEET[bk.kind||0].id,T=NVTR[id]||NVTR.hack,C=bk.kind?fleetGeo(bk.kind).c:null,still=bk.kind&&fleetGeo(bk.kind).still;
  const put=(par,g,mat)=>{const q=new THREE.Mesh(g,mat||nvMat());q.castShadow=GFX.q>=2;par.add(q);bk.nvM.push(q);return q;};
  if(m&3){const s=m&2?1:0;put(bk.front,nvTread(T[0],T[1],s));for(const x of T[4]?[-T[4],T[4]]:[0])put(bk.rear,nvTread(T[2],T[3],s)).position.x=x;}
  if(m&4){const M=i=>bk.gripM?bk.gripM[i]:new THREE.Matrix4();put(bk.yoke,nvGeo('g'+id,b=>{for(const s of[-1,1])b.in(M(s<0?0:1),()=>{const a=t=>[s*lerp(.315,.455,t),lerp(.0975,.1115,t),lerp(.114,.143,t)];b.ink(id==='postillion690'?'tan':'mar').rod(a(-.02),a(1.02),.0285,.0300,12);b.ink('brs');for(const t of[-.02,.96])b.rod(a(t),a(t+.06),.0310,.0315,12);
      b.ink('blk').pipe([[s*.318,.080,.118],[s*.285,.060,.112],[s*.225,.064,.090],[s*.170,.075,.084]],.0042,6,12);if(s<0){b.ink('blk').cube(-.268,.128,.100,.036,.026,.040);b.ink('amb').cube(-.268,.1425,.104,.014,.004,.014);b.C.setRGB(1,.5,.12);b.fd=[0,0,1,.8];b.cube(-.268,.1435,.104,.012,.004,.012);}});}));}
  if(m&8){const P0=still?id==='ibex'?[.215,.905,-.655]:[.185,.800,-.690]:id==='pippin'?[.165,-.235,.045]:id==='hack'?[.185,-.165,-.005]:[.158,-.168,.020],r=.046;put(bk.soft.hl,nvGeo('f'+id,b=>{const[x,y,z]=P0;b.ink('blk').rod([-x,y,z+.02],[x,y,z+.02],.008);if(!still)b.rod([0,y,z+.02],[0,y*.35,z+.03],.010);for(const s of[-1,1]){b.ink('blk').turn([s*x,y,z],[0,0,-1],[[-.050,.004],[-.038,r*.62],[-.004,r*.98],[.006,r]],18);b.ink('chr').turn([s*x,y,z],[0,0,-1],[[.004,r*1.01],[.009,r*1.06],[.018,r*1.04],[.022,r*.92]],20);}}));
    bk.nvLens=bk.nvLens||new THREE.MeshBasicMaterial({color:0xffcf5a});put(bk.soft.hl,nvGeo('l'+id,b=>{const[x,y,z]=P0;b.ink('wht');for(const s of[-1,1])b.turn([s*x,y,z],[0,0,-1],[[.016,r*.94],[.022,r*.5],[.024,0]],18);}),bk.nvLens);}
  if(m&16){const q=put(bk.yoke,nvGeo('b',b=>{b.ink('lea').turn([0,.018,0],[1,0,0],[[-.010,.0175],[-.010,.0215],[.010,.0215],[.010,.0175]],14);const rg=(y,w,d)=>[[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]].flatMap((p,i,A)=>{const n=A[(i+1)%4];return[[lerp(p[0],n[0],.15),y,lerp(p[2],n[2],.15)],[lerp(p[0],n[0],.85),y,lerp(p[2],n[2],.85)]];});b.ink('brs').loft([rg(-.006,.016,.012),rg(-.020,.024,.018),rg(-.070,.036,.028),rg(-.074,.034,.026)],{cap:true});b.ink('mar').cube(0,-.045,.0245,.030,.012,.004);b.ink('nic').ball([0,-.078,0],.009);})),M=bk.gripM?bk.gripM[0]:null,p=new THREE.Vector3(-.225,.064,.072);if(M)p.applyMatrix4(M);q.position.copy(p);bk.nvBell=q;}}

/* ---- every frame, from updateBikes in stable.js ---- */
let _nvT=5,_nvBA=0;
/* the stove and the dog in the shop, and studs on the road */
const NVSND={};
function nvSound(m){if(!audio||!audio.L)return;const v={};
  if(m&2&&!P.foot&&!paused)v['studs-loop']=.30*clamp(Math.abs(P.v)/22,0,1);
  if(nvShopIn()&&NVSHOP.dog){const p=NVSHOP.dog.getWorldPosition(new THREE.Vector3()),d=Math.hypot(p.x-FT.x,p.z-FT.z);v['dog-snore-loop']=.55*clamp(1.1-d/6,0,1);v['stove-loop']=.45*clamp(1.15-d/11,.12,1);}
  for(const n of['studs-loop','dog-snore-loop','stove-loop']){let l=NVSND[n];if(!l){if(!v[n]||!SFX[n])continue;l=NVSND[n]=loopLayer(n);if(!l)continue;}l.g.gain.setTargetAtTime(W.mute?0:v[n]||0,audio.ac.currentTime,.15);}}
function nvTick(dt,live){nvFloor(dt);nvSound(nvBits());const m=nvBits(),lit=W.light!==2;if(OWNBIKE)for(const b of[OWNBIKE.pk,OWNBIKE.fp]){nvDress(b,m);if(b.nvLens)b.nvLens.color.setHex(lit?0xffcf5a:0x5a4a26);if(b.nvBell){_nvBA=P.foot?_nvBA*.98:lerp(_nvBA,P.lean*.8,Math.min(1,dt*7));b.nvBell.rotation.z=_nvBA+Math.sin(FX.time.value*9)*.05*Math.min(1,Math.abs(P.v)/14)+Math.sin(performance.now()*.022)*.55*Math.max(0,1-(performance.now()-(NVX.ring||-1e5))/1300);b.nvBell.rotation.x=-.05*Math.min(6,P.v/9);}}
  for(const q of COOP.mates.values()){const s=q.s;nvDress(q.bk,num(s.raw&&s.raw.nk,0,31,0));if(q.bk.nvLens)q.bk.nvLens.color.setHex(s.light===2?0x5a4a26:0xffcf5a);}
  const fog=m&8&&!P.foot&&lit;hl.angle=fog?.52:.38;if(fog){hl.intensity*=1.25;FX.hlI.value*=1.35;}
  if(!live||(_nvT-=dt)>0)return;_nvT=3;
  /* Maud, once, the first time you ride up into the snow on ordinary tyres */
  if(MSG.told.snowtyre||MSG.step!==9||P.foot||!nvHere()||P.pos.y<210||NVX.own.has('tyre')||NVX.own.has('stud'))return;told('snowtyre');const s=nearestGarage();
  tell('dispatch',['It gets white up there. You\'ll manage if you take the bends gently, but the garage in Varnholt fits winter tyres, and they won\'t sell you those at home.'],[['Put it on my GPS',()=>{const w=garageWay(s);MSG.way=w;tell('dispatch',[s.name+', '+(routeDist(w)/1000).toFixed(1)+' km. Ask about the heated grips while you\'re in.']);},'snowtyre'],['I\'ll take it gently',null,'snowtyre']]);}
/* G rings it: beep() in wear.js */

/* ---- at the garage ---- */
const nvGarageRow=()=>nvHere()||NVX.own.size?[{label:nvHere()?'Winter fittings':'Your winter fittings',sub:nvHere()?'Tyres, studs, heated grips, fog lamps, a bell. Only fitted up here':'Move what you bought in Norvale on or off this bike',price:nvHere()?'From £25':'Free',act:()=>nvMenu()}]:[];
function nvMenu(msg,at){const m=nvBits(),here=nvHere(),L=NVITEM.filter(q=>here||NVX.own.has(q.k)).map(q=>{const on=!!(m&NVBIT[q.k]),own=NVX.own.has(q.k);return{label:q.n,sub:q.s,price:on?'Take off':own?'Fit it':'£'+q.p,off:!own&&P.cash<q.p,why:'Not enough cash',act:()=>{
    if(!own){P.cash-=q.p;ledger(q.n,-q.p);NVX.own.add(q.k);}const b=NVBIT[q.k],id=FLEET[FLT.on].id;let n=m;if(on)n&=~b;else{if(b<3)n&=~3;n|=b;}NVX.fit[id]=n;nvKeep();sfx(q.k==='bell'&&!on?(SFX['cow-bell']?'cow-bell':'shop-bell'):'gear-up',.6);nvMenu(q.n+(on?' off again. We\'ll keep hold of '+(q.k==='bell'?'it':'them')+' for you':' fitted'),q.k);}};});
  L.push({label:'Back',sub:'',act:()=>garageMenu()});openMenu(msg||'Winter fittings',L);if(at){const i=NVITEM.filter(q=>here||NVX.own.has(q.k)).findIndex(q=>q.k===at),r=$('jobs').children[i];if(r)r.scrollIntoView({block:'nearest'});}}
/* the respray list: Norvale's paints are mixed at Norvale's garage. Once you've had one, anybody can put it on again */
const nvPaints=L=>L.map((q,i)=>{if(i<8)return q;const own=NVX.cols.has(i),p=own?60:140;return own||(i>=8+NVCOLS.length+DMCOLS.length+THCOLS.length?ykHere():i>=8+NVCOLS.length+DMCOLS.length?thHere():i>=8+NVCOLS.length?dmHere():nvHere())?{...q,sub:q.sub||(own?'You\'ve had this one before':['','Like the inside of a shell','With a sparkle in it','Green, then violet, depending where you stand'][BIKECOLS[i][2]||0]||'Only mixed up here'),price:'£'+p,off:q.off||P.cash<p,why:i===COOP.col?'':'Not enough cash',act:()=>{P.cash-=p;ledger('Respray',-p);NVX.cols.add(i);nvKeep();closeBoard();blackout(()=>{COOP.col=i;try{localStorage.setItem('lm-col',i);}catch(_){}paintOwnBike();note('Bank','£'+p+' · Respray, '+BIKECOLS[i][0]);});}}:null;}).filter(Boolean);
/* the phone's Bike app */
const nvPhone=()=>{const L=NVITEM.filter(q=>nvBits()&NVBIT[q.k]).map(q=>q.n.toLowerCase());return L.length?'<div class="dim" style="margin-top:4px">Fitted: '+L.join(', ')+'</div>':'';};
/* for the card in the shops: how fast it'll hold up a hill of one in eight, flat out */
function nvHill(n){let v=0;const g=9.8*Math.sin(Math.atan(.125))*.45*n.climb;for(let i=0;i<2400;i++)v=Math.max(0,v+(n.pow*Math.max(0,1-v/n.vm)-DRAG0-v*v*DRAG2-g)/30);return v*3.6;}
