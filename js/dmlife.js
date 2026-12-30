/* ---------- living in Dalmalio: the lists ----------
   Homes, the hotel, the shops, clothes, phone games and phone things that are only Dalmalio's. Light: no meshes. Loaded before
   js/am/dalmalio.js, and read by homes.js, winter.js, phone.js and looks.js, which put these at the END of their own lists.
   Places in those are saved and sent to your mate, so only ever add to the ends of the lists here.
     DMHOMES           joins the end of HOMES
     DMHOUSE              where each building stands, there from the start: {k,x,z,y,ox,oz,front,shed,at}. Until the real thing has been
                       built (js/dmrooms.js on), hbOf() in homes.js gives these out instead: enough for the map, the GPS and your bike
     DMSW              every door, curtain, shutter and tap in these buildings: a number of its own for each building, by name, so it
                       doesn't matter what's been built, or in what order. dmLifeState() sends one building at a time
     dmWait(k,fn)      set down at building k before it's there: fn once it is
     dmInn()           into your room at the Rondine */
const DMHOMES=[
  {k:'dmflat',b:'dmflat',lv:0,dm:1,name:'The Boathouse Flat',where:'Portamare',price:7200,wall:0,about:'Over the boatbuilder\'s, right on the promenade. A balcony, the masts, and all the gossip you can overhear'},
  {k:'dmtrullo',b:'dmtrullo',lv:0,dm:1,name:'Trullo Mezzaluna',where:'Oliveto',price:9800,wall:0,about:'Three stone cones among the olives, with an oil press, two donkeys and some hens who think they own it'},
  {k:'dmwhite',b:'dmwhite',lv:0,dm:1,name:'Casa Celeste',where:'Rocca Bianca',price:12800,wall:0,about:'White walls, blue doors and a roof you\'ll live on from April to October'},
  {k:'dmvilla',b:'dmvilla',lv:0,dm:1,name:'Villa Ginestra',where:'Capo Lanterna',price:26000,wall:0,about:'On the edge of the cliff, with arches, a bed under muslin, and a pool that seems to pour straight into the sea'}];
/* two more, in Castelvento, which came later: they join the end of HOMES by themselves. The houses are in js/dmcastle.js */
const DMCHOMES=[
  {k:'dmcasta',b:'dmcasta',lv:0,dm:1,name:'Casa Sopravento',where:'Castelvento',price:6800,wall:0,about:'A whole house, on the far side of town from everything it\'s named after. Two floors, a fireplace, a balcony over the street, and somewhere of its own to park, which nobody in Castelvento can explain'},
  {k:'dmcastb',b:'dmcastb',lv:0,dm:1,name:'Casa della Vasaia',where:'Castelvento',price:4900,wall:2,about:'A small flat over the potter\'s, two doors from the castle. It comes with all her seconds, which is most of them'}];
/* every building here, by number. Only ever add to the end */
const DMLK=['dmflat','dmtrullo','dmwhite','dmvilla','dminn','dmgal','dmmoto','dmcasta','dmcastb','dmfest'];
const DMHOUSE={};
/* name, middle, which way the front looks, height, where the front gate is, where the bike goes, how big it is (half sizes, for keeping things off) */
for(const[k,name,x,z,ox,oz,y,front,shed,hw,hd]of[
  ['dmflat','The Boathouse Flat',38197,-7525,0,1,3.4,[38202,-7515],[5.7,9.6,-5.6,.4],8,8],
  ['dmtrullo','Trullo Mezzaluna',33712,-12312,-1,0,94,[33660,-12366],[-16.4,-12.2,-6.2,-1.2],20,14],
  ['dmwhite','Casa Celeste',41404,-14006,0,1,412,[41372,-13996],[-15.2,-11,-3.6,1.6],12,9],
  ['dmvilla','Villa Ginestra',36134,-4400,1,0,51,[36101,-4400],[10.4,14.8,-14.2,-8.4],15,14],
  ['dminn','The Rondine',39010,-7528,0,1,3.4,[39010,-7552],null,15,12],
  ['dmgal','Galleria del Porto',38491,-7525,0,1,3.4,[38491,-7551],null,15,11],
  ['dmmoto','Moto Marina',38668,-7527,0,-1,3.4,[38668,-7551],null,11,9],
  ['dmcasta','Casa Sopravento',35470.7,-12340.8,.6225,.7826,257.7,[35475,-12335.4],[5.9,9.7,-3.6,2.3],7,6],
  ['dmcastb','Casa della Vasaia',35434.6,-12504.2,0,-1,259.9,[35434.6,-12510.6],[-8.4,-5.6,-4.5,3],6,6],
  ['dmlight','The Rosetta Light',41600,1750,0,-1,42.05,[38888,-7452],null,7,7],
  ['dmcaff','Caffè Sottovento',35422,-12506,0,-1,260,[35422,-12512.2],null,6,6],
  ['dmfest','Grand Hotel Festamar',43652,-8515,0,1,9.03,[43652,-8538],null,15,12]])DMHOUSE[k]={k,name,x,z,ox,oz,rx:oz,rz:-ox,y,front:{x:front[0],z:front[1]},shed,hw,hd,levels:[],dm:true};
/* called at the very end of dmPlots(): nothing that was there before moves */
function dmLifePlots(){YARDS.push({x:41600,z:1750,r:44,home:1});for(const k in DMHOUSE){const s=DMHOUSE[k];SHELL_REQ.push({x:s.x,z:s.z,ox:s.ox,oz:s.oz,y:s.y,type:'home',home:k,name:s.name,drv:4});YARDS.push({x:s.x,z:s.z,r:s.hw+3,home:1},{x:s.front.x,z:s.front.z,r:9,home:1});plotTake(s.x,s.z,s.hw+2);}
  /* Castelvento's are on a slope: level ground out to the street, so nobody's flowerpots hang in the air */
  for(const[k,v,r,d]of[['dmcaff',4,8,.05],['dmcastb',4,8,.05],['dmcaff',-3,9,.05],['dmcastb',-3,9,.05],['dmcasta',0,11,.05]]){const s=DMHOUSE[k];addPad(s.x+s.ox*v,s.z+s.oz*v,r,s.y-d);}}

/* ---- switches ---- */
const DMSW={m:{},q:0,wake:null,inn:null,gal:null,moto:null,B:{}};
const dmSwOf=k=>DMSW.m[k]||(DMSW.m[k]={n:0,m:[0,0,0]}),dmSwOn=(j,o)=>hBit(dmSwOf(o.B.k).m[j],o.i);      /* j: 0 doors, 1 curtains and shutters, 2 taps */
function dmFlip(j,o){const s=dmSwOf(o.B.k);s.n=Math.min(1e9,s.n+1);s.m[j]=hFlip(s.m[j],o.i);DMSW.last=o.B.k;DMSW.lt=performance.now();}
/* the one you've just touched for a second, then each in turn */
function dmLifeState(){const L=DMLK.filter(k=>DMSW.m[k]&&DMSW.m[k].n);if(!L.length)return null;const k=DMSW.last&&performance.now()-DMSW.lt<1200?DMSW.last:L[DMSW.q=(DMSW.q+1)%L.length],s=DMSW.m[k];return[DMLK.indexOf(k),s.n,...s.m];}
function dmLifeHeard(a){if(!Array.isArray(a)||a.length<5)return;const it=(v,m)=>Math.floor(num(v,0,m,0)),k=DMLK[it(a[0],DMLK.length-1)],n=it(a[1],1e9),m=[2,3,4].map(i=>it(a[i],2**48-1)),s=dmSwOf(k),w=l=>l[0]+l[1]*7+l[2]*31;if(n>s.n||n===s.n&&w(m)>w(s.m)){s.n=n;s.m=m;}}

/* ---- waking up there ---- */
const innName=()=>ALINNS[NVIN.pick]?ALINNS[NVIN.pick].name.replace(/^The/,'the'):NVIN.pick==='tortanya'?'the Long Verandah':NVIN.pick==='yunhai'?'the Unhurried Crane':NVIN.pick==='bamhut'?'the hut in the bamboo':NVIN.pick==='festamar'?'the Grand Hotel Festamar':NVIN.pick==='dalmalio'?'the Rondine':NVIN.pick==='norvale'?'the Golden Chamois':'the Lantern';
const dmHomeHere=()=>{const h=myHome();return!!(h&&h.dm);};
/* by the building's front, with your bike, until it's been put up: a country you're set down in is under its cover for as long as that takes */
function dmWait(k,b,fn){P.pos.set(b.x,surfaceH(b.x,b.z,b.y),b.z);P.yaw=b.yaw;Object.assign(DRY,{x:b.x,z:b.z,yaw:b.yaw,nx:b.x,nz:b.z,nyaw:b.yaw,t:.7});P.foot=true;P.inside=null;FT.x=b.x+Math.cos(b.yaw)*1.4;FT.z=b.z-Math.sin(b.yaw)*1.4;FT.y=undefined;FT.stair=FT.lx=FT.lz=undefined;FT.yaw=b.yaw;lookYaw=lookPitch=0;trafficFill=true;DMSW.wake={k,fn,x:b.x,z:b.z};return true;}
function dmWoken(k){const w=DMSW.wake;if(!w||w.k!==k)return;DMSW.wake=null;if(P.foot&&Math.hypot(bodyX()-w.x,bodyZ()-w.z)<60)w.fn();}
/* a: the walls either side; o: which side the bed's on (1 right, -1 left), the bathroom's on the other; bw: its inside wall */
const DMINN=[0,1,2,3].map(i=>{const a=[-12.7,-6.29,.06,6.41][i],c=[-6.41,-.06,6.29,12.7][i],o=i%2?1:-1;return{n:i+1,a,c,o,m:(a+c)/2,bx0:o>0?a:c-2.9,bx1:o>0?a+2.9:c,bw:o>0?a+2.9:c-2.9,s:o>0?c:a};});
function dmInnBay(n,k){const s=DMHOUSE[k||'dminn'];return{x:k==='dmfest'?s.x+18+(n%4)*2.1:s.x-18+(n%4)*-2.1,z:s.z-13,y:s.y,yaw:Math.PI};}
/* whoever has room 2 at the Lantern has room 2 here */
const dmInn=()=>dmInnAt('dminn'),dmFInn=()=>dmInnAt('dmfest');
function dmInnAt(k){const B=DMSW.B[k];MSG.later=null;P.room=myRoom().n;const n=P.room,o=DMINN[n-1],b=dmInnBay(n-1,k);
  if(P.job&&P.job.at==='hand')P.job.at=P.job.going?'bike':'bay';AB.bike=AB.foot=-1;P.v=P.rev=P.revHold=P.steer=P.lean=0;P.limiter=0;P.idx=-1;P.shake=P.crashT=0;P.fuel=Math.max(P.fuel,25);P.dmg=Math.min(P.dmg||0,88);
  if(!B)return dmWait(k,b,()=>dmInnAt(k));
  P.pos.set(b.x,surfaceH(b.x,b.z,b.y),b.z);P.yaw=b.yaw;Object.assign(DRY,{x:b.x,z:b.z,yaw:b.yaw,nx:b.x,nz:b.z,nyaw:b.yaw,t:.7});
  P.foot=true;const L=B.levels[1];[FT.x,FT.z]=toWorld(B,o.bw+o.o*1.15,4.9);FT.y=B.y+L.y;FT.yaw=B.g.rotation.y+Math.PI-o.o*.55;FT.pitch=-.05;FT.stair=FT.lx=FT.lz=undefined;
  Object.assign(HM,{cur:B,lv:1,st:0,car:-1,bal:false,y:FT.y,wx:FT.x,wz:FT.z});B.in.y=FT.y;P.inside=B.in;lookYaw=lookPitch=0;trafficFill=true;
  const d=HDRS.find(d=>d.B===B&&d.room===n);if(d&&!doorShut(d))dmFlip(0,d);return true;}
/* stuck somewhere in Dalmalio: home if home's here (toHotel does that), your room at the Rondine if not */
const dmStuck=()=>!dmHomeHere()&&(Math.hypot(bodyX()-43600,bodyZ()+8300)<700?dmFInn():dmInn());
/* the map */
function dmLifePlaces(add,way){{const n='Aeroporto Airone';add('air',n,38456,-10283,way(n,'air',38456,-10164,54.9));}for(const[k,ic,n,kinds]of[['dminn','hotel','The Rondine, Portamare',['hotel']],['dmfest','hotel','Grand Hotel Festamar',['hotel']],['dmgal','mall','Galleria del Porto, Portamare',['mall','cafe','games']],['dmmoto','bikes','Moto Marina, Portamare',['bikes']]]){const s=DMHOUSE[k];add(ic,n,s.x,s.z,way(n,ic,s.front.x,s.front.z,s.y),kinds);}{const s=DMHOUSE.dmcaff,n='Caffè Sottovento, Castelvento';add('cafe',n,s.x,s.z,way(n,'cafe',s.front.x,s.front.z,s.y),['cafe']);}}

/* ================= clothes: Lino & Limone, in the Galleria. nv 'm' says it's sold there: anything in STOCK with an m in its nv is on the rails ================= */
const dmSkin=()=>stC(.86,.64,.50);
function dmJackets(J){const C=stC,in_=(v,a,b)=>v>=a&&v<b,SK=dmSkin(),cr=C(.91,.88,.80),bone=C(.86,.80,.68),sleeve=(l,c)=>t=>t>l?SK:c&&t>l-.018?c:null;
  {const b=C(.90,.89,.85),k=C(.80,.78,.73);
   J('Linen shirt',38,'White, creased, exactly as intended',{w:1,nv:'m',b,k,r:k,hem:b,z:'btn',m:bone,pl:C(.86,.85,.80),pk:'none',col:'fold',c:[b,C(.84,.83,.78)],seam:k,elbow:0,ts:[.505,.53],s:t=>t>.505?k:null});}
  {const b=C(.90,.89,.85),n=C(.11,.20,.38);
   J('Sailor stripe',32,'Fourteen stripes. One for every biscuit',{w:1,nv:'m',b,k:n,r:n,hem:b,z:'none',pk:'none',col:'knit',c:[b,n],elbow:0,nt:36,ty:stStepsS(.030,.40,.0145),ts:stStepsS(.045,.54,.0145),t:(x,y)=>in_(y,.030,.385)&&Math.floor((y-.030)/.0145)%2===0?n:null,s:t=>in_(t,.045,.47)&&Math.floor((t-.045)/.0145)%2===0?n:null});}
  {const b=C(.62,.80,.86),y=C(.95,.80,.22),g=C(.33,.52,.26),w=C(.93,.93,.90);
   const lem=(v,A,n0)=>{const u=(A+9.42478)/6.28319*n0/8,q=v/.062,j=Math.floor(q),i=u+(j%2)*.5,fx=(i%1)-.5,fy=(q%1)-.5,d=Math.hypot(fx*1.15,fy*1.5);return d<.24?y:d<.36&&fx*fy>.0?g:d>.60&&Math.abs(fx)<.09?w:null;};
   J('Lemon shirt',42,'Loud enough to be heard over the scooter',{w:1,nv:'m',b,k:C(.48,.66,.74),r:C(.54,.73,.80),hem:b,z:'btn',m:w,pl:C(.54,.73,.80),pk:'none',col:'fold',c:[b,C(.54,.73,.80)],elbow:0,nt:64,sg:36,ty:stStepsS(-.03,.43,.0155),ts:stStepsS(.0,.54,.0155),t:(x,y,z,A)=>lem(y+1,A,64),s:(t,x,z,A)=>lem(t+1,A,36)});}
  {const b=C(.78,.64,.44),k=C(.66,.52,.34);
   J('Linen blazer',75,'For looking as though you own the boat',{w:1,nv:'m',b,k,r:k,hem:b,z:'btn',m:C(.36,.24,.14),pl:k,pk:'flap',pf:k,pc:b,col:'fold',c:[k,cr],seam:k,elbow:0,ty:[.30],t:(x,y,z)=>z<0&&Math.abs(x)<.004+Math.max(0,y-.20)*.22&&y>.20?cr:null});}
  {const b=C(.80,.30,.40),w=C(.95,.90,.86),y=C(.95,.78,.30),g=C(.36,.50,.30);
   const fl=(v,A)=>{const u=(A+9.42478)/6.28319*9,q=v/.052,j=Math.floor(q),i=u+(j%2)*.5,fx=(i%1)-.5,fy=(q%1)-.5,r=Math.hypot(fx*1.1,fy*1.25),a=Math.atan2(fy,fx);return r<.10?y:r<.30+.07*Math.cos(a*5)?w:r<.42&&Math.cos(a*2+j)>.75?g:null;};
   J('Garden blouse',48,'A whole garden, all the way down to the cuffs',{w:1,nv:'m',b,k:C(.68,.22,.32),r:C(.68,.22,.32),hem:b,z:'none',pk:'none',col:'knit',c:[C(.68,.22,.32),b],elbow:0,nt:72,sg:36,ty:stStepsS(-.03,.43,.0125),ts:stStepsS(0,.54,.0125),
    t:(x,y,z,A)=>fl(y+1,A),s:(t,x,z,A)=>fl(t+1,A*.5)});}
  {const b=C(.16,.32,.46),cr2=C(.92,.88,.78),k=C(.12,.25,.37);
   J('Fisherman\'s smock',52,'Pockets still smell faintly of the sea',{w:1,nv:'m',b,k,r:k,hem:k,z:'none',pk:'pouch',pc:k,col:'fold',c:[b,cr2],seam:cr2,elbow:0,ts:[.49,.515],s:t=>t>.49&&t<.515?cr2:null});}}
function dmTrousers(T){const C=stC,SK=dmSkin(),e=(sole,top,d)=>({esp:[C(...sole),C(...top)]});
  return[
  T('Linen trousers',40,'Rolled once at the bottom, and a pair of espadrilles to go with them',{w:0,nv:'m',b:C(.84,.79,.68),d:C(.76,.70,.58),wide:.0014,fat:1.10,belt:C(.52,.36,.20),buckle:C(.72,.60,.34),ts:[.52,.555,.575],f:t=>t>.575?SK:t>.555?C(.76,.70,.58):null,...e([.74,.60,.38],[.20,.34,.50])}),
  T('Sailor whites',46,'Four buttons and a crease you could cut cheese with. Red espadrilles',{w:0,nv:'m',b:C(.88,.88,.85),d:C(.14,.22,.40),wide:.0018,fat:1.14,belt:C(.14,.22,.40),buckle:C(.80,.68,.30),ts:[.55,.575],f:t=>t>.575?SK:null,...e([.74,.60,.38],[.72,.17,.15])}),
  T('Beach shorts',28,'Blue and white, dry in ten minutes. Yellow espadrilles',{w:0,nv:'m',b:C(.22,.46,.62),d:C(.88,.88,.84),wide:.0022,fat:1.10,belt:C(.88,.88,.84),ts:[.30,.33,...stStepsS(-.05,.30,.028)],f:t=>t>.33?SK:t>.30?C(.88,.88,.84):Math.floor((t+1)/.028)%2?C(.88,.88,.84):null,...e([.74,.60,.38],[.92,.74,.22])}),
  T('Market trousers',36,'Olive cotton, chalk on the pockets. Rope soles',{w:1,nv:'m',b:C(.40,.41,.26),d:C(.31,.32,.20),wide:.0016,cargo:1,belt:C(.52,.36,.20),ts:[.54,.565],f:t=>t>.565?SK:null,...e([.74,.60,.38],[.86,.82,.72])})];}
function dmGloves(G){const C=stC;return[
  G('String-back gloves',26,'Crochet and tan leather. For open roads with the roof off',C(.86,.80,.66),C(.58,.36,.18),C(.58,.36,.18),{w:0,nv:'m',t:1})];}
const DM_CAPS=[{n:'Straw hat',p:22,w:0,nv:'m',k:'straw',d:'Wide enough to share the shade'},{n:'Panama',p:36,w:0,nv:'m',k:'panama',d:'Not from there. Nobody ever is'},{n:'Sunglasses',p:18,w:0,nv:'m',k:'shades',bare:1,d:'You didn\'t see anything'},{n:'Cat-eye shades',p:20,w:0,nv:'m',k:'cateye',bare:1,d:'Tortoiseshell, and faintly disapproving'},{n:'Harbour cap',p:24,w:1,nv:'m',k:'captain',d:'Now everybody will ask you about the ferries'}];
const DM_SCARVES=[{n:'Lemon silk',p:14,w:0,nv:'m',c:[.95,.82,.30],kerch:1,d:'Knotted at the throat. Very quick on a scooter'},{n:'Sea silk',p:14,w:0,nv:'m',c:[.22,.52,.66],kerch:1,d:'The colour it is about ten metres out'}];
/* hats that need more than wool: called from winterHat, which lends its helpers */
function dmHat(p,K,o){const{crown,band}=o,C=stC;
  if(K==='straw'||K==='panama'){const S=K==='straw',A=S?C(.86,.71,.42):C(.90,.86,.74),B=S?C(.74,.58,.31):C(.82,.77,.64),l=[[0,.058],[1.57,.055],[3.2,.046]],wv=(q,r)=>{const a=Math.floor(q*(S?54:80)),b=Math.floor(r/(S?.0052:.0034));return(a+b)%2?A:B;},R=S?.092:.054;
    crown(l,.016,.018,S?.030:.040,(x,y,z)=>_wf.copy(wv((Math.atan2(x,z)/6.283+.5),y)).multiplyScalar(.95+.1*vnoise(x*90,z*90)));
    for(const flip of[false,true])pkPatch(p,(u,v)=>{const a=u*Math.PI,q=pkHead(-Math.PI/2+a,pkLin(Math.abs(a),l),.012),d=Math.hypot(q[0],q[2])||1,e=R*v*(1+(S?.06*Math.sin(a*3+1):0)),side=Math.pow(Math.abs(Math.sin(a)),2);return[q[0]*(1+e/d),q[1]-.010*v-(S?.020*v*v*(1-side*.5)-.006*Math.sin(a*4)*v:-.016*side*v*v+.006*v*v)-(flip?.003:0),q[2]*(1+e/d)];},52,9,(x,y,z)=>_wf.copy(wv(Math.atan2(x,z)/6.283+.5,Math.hypot(x,z))).multiplyScalar(flip?.72:.98),{flip:!flip});
    band(l.map(([a,y])=>[a,y+.003]),.020,.0195,S?C(.16,.36,.56):C(.10,.10,.13),48);
    if(S)for(const s of[-1,1])pkPatch(p,(u,v)=>{const q=pkHead(Math.PI*.5+s*.05,.056,.026);return[q[0]+s*(.004+v*.018)+u*.007,q[1]-v*.058,q[2]+.010+.030*v];},2,6,C(.16,.36,.56),s>0?{}:{flip:true});}
  if(K==='shades'||K==='cateye'){const E=K==='cateye',F=E?C(.34,.18,.09):C(.05,.05,.06),L=E?C(.20,.12,.07):C(.045,.06,.08),w=E?.0270:.0255,h=E?.0165:.0185,y0=.006;
    for(const s of[-1,1]){const ring=(k,g)=>{const r=[];for(let i=0;i<=20;i++){const a=(i%20)/20*6.28319,cx=Math.cos(a),cy=Math.sin(a),q=Math.pow(Math.abs(cx),.75)*Math.sign(cx),e=Math.pow(Math.abs(cy),.75)*Math.sign(cy);r.push(pkFace(s*.0335+q*w*k,y0+e*h*k+(E?Math.max(0,q*s)*.010*Math.max(0,cy+.4):0),g,.95));}return s>0?r:r.reverse();};
      pkSheet(p,[ring(1.10,.008),ring(1.12,.017),ring(.92,.0185),ring(.90,.0150)],F);p.tone(L);const c=p.v(...pkFace(s*.0335,y0,.0165,.95),0,.1,-1),l=ring(.92,.0160);l.forEach((q,i)=>{p.v(...q,0,.1,-1);if(i)p.i.push(c,c+i-0,c+i+1);});
      const a=pkFace(s*.061,y0+(E?.012:.006),.012,.95),b=pkHead(s>0?-.05:Math.PI+.05,y0+.006,.010),d=pkHead(s>0?.32:Math.PI-.32,y0-.010,.008);pkTube(p,a,b,.0024,.0022,6,F);pkTube(p,b,d,.0022,.0016,6,F,true);}
    pkTube(p,pkFace(-.010,y0+.006,.0175,.95),pkFace(.010,y0+.006,.0175,.95),.0026,.0026,6,F);}
  if(K==='captain'){const W=C(.90,.89,.85),N=C(.09,.12,.22),l=[[0,.054],[1.57,.042],[3.2,.030]];band(l,.030,.020,N,48);
    pkSheet(p,[[.082,.092,.100,.100],[.096,.118,.128,.122],[.112,.124,.136,.126],[.126,.108,.122,.110],[.134,.050,.060,.050],[.136,0,0,0]].map(([y,w,f,b])=>pkRing(36,y+.002,w,f,b,0,.0,1).map(q=>[q[0],q[1]+.018*(-q[2]/.13),q[2]])).reverse(),(x,y,z)=>_wf.copy(W).multiplyScalar(.93+.1*vnoise(x*70,z*70)));
    for(const flip of[false,true])pkPatch(p,(u,v)=>{const a=u*1.02,q=pkHead(-Math.PI/2+a,.058,.020);return[q[0]*(1+.10*v),q[1]-.024*v-(flip?.003:0),q[2]-.040*v*Math.cos(a)];},16,4,flip?C(.05,.05,.06):C(.07,.07,.09),{flip:!flip});
    pkTube(p,pkHead(-Math.PI/2-.8,.062,.024),pkHead(-Math.PI/2,.060,.026),.0030,.0030,6,C(.86,.68,.28));pkTube(p,pkHead(-Math.PI/2,.060,.026),pkHead(-Math.PI/2+.8,.062,.024),.0030,.0030,6,C(.86,.68,.28));pkBall(p,0,.083,pkHead(-Math.PI/2,.083,.026)[2],.011,.011,.004,12,8,C(.86,.68,.28));}}

/* ================= phone games, from the stall in the Galleria ================= */
const DM_GAMES={
  scoops:{nv:'dm',name:'Tower of Gelato',price:35,desc:'One more scoop. There\'s always room for one more.',help:'Tap, Space or any arrow to drop',
    start(){this.S=[{x:110,w:74,c:0}];this.a={x:0,d:1,w:74,c:1};this.f=[];this.cam=0;this.t=0;this.hit=0;},key(){this.go();},tap(){this.go();},
    go(){const l=this.S[this.S.length-1],a=this.a,L=Math.max(a.x-a.w/2,l.x-l.w/2),R=Math.min(a.x+a.w/2,l.x+l.w/2),n=this.S.length;if(R-L<6){this.f.push({x:a.x,y:n*15,w:a.w,c:a.c,v:0});return gameOver('Splat!');}gmSnd('drop');const good=Math.abs(a.x-l.x)<3.2;if(!good&&a.w-(R-L)>1)this.f.push({x:a.x<l.x?L-(a.w-(R-L))/2:R+(a.w-(R-L))/2,y:n*15,w:a.w-(R-L),c:a.c,v:0});
      this.S.push({x:good?l.x:(L+R)/2,w:good?Math.min(78,l.w+3):R-L,c:a.c});this.hit=good?.35:0;snek.score+=good?2:1;const w=this.S[this.S.length-1].w;this.a={x:n%2?GC+w/2:-w/2,d:n%2?-1:1,w,c:(a.c+1)%6};},
    tick(dt){this.t+=dt;this.hit=Math.max(0,this.hit-dt);const v=80+Math.min(150,this.S.length*3.4);this.a.x+=this.a.d*v*dt;if(this.a.x>GC-20)this.a.d=-1;if(this.a.x<20)this.a.d=1;for(const q of this.f){q.v+=420*dt;q.y-=q.v*dt;}this.f=this.f.filter(q=>q.y>this.cam-60);const want=Math.max(0,this.S.length*15-88);this.cam+=(want-this.cam)*Math.min(1,dt*5);},
    draw(g){const sk=g.createLinearGradient(0,0,0,GC);sk.addColorStop(0,'#5fb4d8');sk.addColorStop(1,'#fbe6c0');g.fillStyle=sk;g.fillRect(0,0,GC,GC);const Y=y=>GC-44-(y-this.cam);g.fillStyle='rgba(255,255,255,.5)';for(let k=0;k<5;k++){g.beginPath();g.ellipse((k*61+this.t*5)%260-20,30+k*31+(this.cam*.25)%40,20,7,0,0,7);g.fill();}
      const col=['#f7e3b0','#e8788a','#a8d08a','#6b4030','#f4f0e8','#f0c040'],sc=(x,y,w,c)=>{g.fillStyle=col[c];g.beginPath();g.moveTo(x-w/2,y);g.bezierCurveTo(x-w/2-2,y-20,x+w/2+2,y-20,x+w/2,y);g.quadraticCurveTo(x+w*.36,y+5,x+w*.24,y+1);g.quadraticCurveTo(x+w*.10,y+6,x,y+1);g.quadraticCurveTo(x-w*.12,y+6,x-w*.25,y+1);g.quadraticCurveTo(x-w*.38,y+5,x-w/2,y);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(x-w*.2,y-9,w*.13,2.6,-.2,0,7);g.fill();if(c===0||c===3)for(let k=0;k<3;k++){g.fillStyle=c?'#f7e3b0':'#6b4030';g.fillRect(x-w*.25+k*w*.22,y-6+(k%2)*3,2.4,2.4);}};
      const y=Y(0);g.fillStyle='#d89a50';g.beginPath();g.moveTo(66,y+4);g.lineTo(154,y+4);g.lineTo(116,y+80);g.lineTo(104,y+80);g.fill();g.strokeStyle='#a86a2c';g.lineWidth=1.5;for(let k=0;k<7;k++){g.beginPath();g.moveTo(68+k*14,y+4);g.lineTo(100+k*2,y+70);g.moveTo(152-k*14,y+4);g.lineTo(120-k*2,y+70);g.stroke();}
      this.S.forEach((s,i)=>sc(s.x,Y(i*15),s.w,s.c));for(const q of this.f)sc(q.x,Y(q.y),q.w,q.c);sc(this.a.x,Y(this.S.length*15+6),this.a.w,this.a.c);if(this.hit>0){g.fillStyle='#fff';g.font='900 18px Rubik, sans-serif';g.textAlign='center';g.fillText('Bellissimo!',110,60);}}},
  swallow:{nv:'dm',name:'Low Swallow',price:35,desc:'Under the washing, over the walls, home before dark.',help:'Tap, Space or any arrow to flap',
    start(){this.y=100;this.v=-60;this.x=0;this.o=[];this.n=0;this.t=0;for(let k=0;k<4;k++)this.more(190+k*98);},key(){this.go();},tap(){this.go();},go(){this.v=-148;gmSnd('flap');},
    more(x){const gap=Math.max(64,86-this.n*.6),l=this.o[this.o.length-1],r=20+46/(78+Math.min(80,this.n*1.5))*45,lo=Math.max(46,l?l.c-r:0),hi=Math.min(GC-46-gap*.2,l?l.c+r:GC),c=lo+Math.random()*(hi-lo);this.o.push({x,c,a:c-gap/2,b:c+gap/2,k:Math.floor(Math.random()*3),w:34,s:Math.random()*9});this.n++;},
    tick(dt){this.t+=dt;const s=78+Math.min(80,this.n*1.5);this.v+=430*dt;this.y+=this.v*dt;for(const q of this.o){q.x-=s*dt;if(!q.done&&q.x+q.w<52){q.done=1;snek.score++;}if(q.x<62&&q.x+q.w>44&&(this.y-5<q.a||this.y+5>q.b)){gmPuff(53,this.y,'#1c3252',12,80);return gameOver('In the washing!');}}this.o=this.o.filter(q=>q.x>-50);while(this.o.length<4)this.more(this.o[this.o.length-1].x+98);if(this.y>GC-8)return gameOver('Into the sea!');this.y=Math.max(4,this.y);this.x+=s*dt;},
    draw(g){const q=g.createLinearGradient(0,0,0,GC);q.addColorStop(0,'#3f8fc8');q.addColorStop(.75,'#f6dcae');g.fillStyle=q;g.fillRect(0,0,GC,GC);g.fillStyle='#8a7a88';g.beginPath();g.moveTo(130-this.x*.05%60,GC-26);g.lineTo(170-this.x*.05%60,GC-74);g.lineTo(180-this.x*.05%60,GC-74);g.lineTo(226-this.x*.05%60,GC-26);g.fill();g.fillStyle='#2f86a8';g.fillRect(0,GC-28,GC,28);g.fillStyle='rgba(255,255,255,.4)';for(let k=0;k<9;k++)g.fillRect((k*31-this.x*.4%31+GC)%GC,GC-20+(k%3)*6,12,1.5);
      const W=['#e0a35a','#d88a70','#f0dcae'];for(const o of this.o){g.fillStyle=W[o.k];g.fillRect(o.x,o.b,o.w,GC);g.fillStyle='#b8583a';g.fillRect(o.x-4,o.b-6,o.w+8,7);g.fillStyle='#2f5a4a';for(let y=o.b+12;y<GC-14;y+=26)g.fillRect(o.x+11,y,11,13);
        /* and what's hanging over it */
        g.strokeStyle='#f4f0e4';g.lineWidth=1.5;g.beginPath();g.moveTo(o.x-6,o.a-26);g.lineTo(o.x+o.w+6,o.a-26);g.stroke();g.fillStyle=W[(o.k+1)%3];g.fillRect(o.x,-2,o.w,Math.max(0,o.a-34));if(o.a>34){g.fillStyle='#8a4a34';g.fillRect(o.x-5,o.a-38,o.w+10,5);g.fillStyle='#2f5a4a';for(let y=o.a-62;y>-12;y-=26)g.fillRect(o.x+11,y,11,14);}for(let k=0;k<3;k++){g.fillStyle=['#f6f2e6','#c8443a','#7ab4cc'][(k+o.k)%3];const w=Math.sin(this.t*3+k+o.s)*2;g.beginPath();g.moveTo(o.x+1+k*11,o.a-26);g.lineTo(o.x+11+k*11,o.a-26);g.lineTo(o.x+11+k*11+w,o.a-(k%2)*6);g.lineTo(o.x+1+k*11+w,o.a-(k%2)*6);g.fill();}}
      g.save();g.translate(53,this.y);g.rotate(clamp(this.v*.004,-.5,.8));g.fillStyle='#1c3252';g.beginPath();g.ellipse(0,0,10,4.5,0,0,7);g.fill();g.beginPath();g.moveTo(-8,0);g.lineTo(-22,-5);g.lineTo(-12,1);g.lineTo(-22,6);g.fill();const f=Math.sin(this.t*(this.v<0?26:9));g.beginPath();g.moveTo(3,-1);g.lineTo(-10,-14*f-2);g.lineTo(-6,1);g.fill();g.fillStyle='#f4ecdc';g.beginPath();g.ellipse(1,2.4,7,2,0,0,7);g.fill();g.fillStyle='#b8442c';g.beginPath();g.arc(8,1,2.6,0,7);g.fill();g.restore();}}};

/* ================= cases, wallpapers and charms, from the same stall ================= */
function dmLooks(){const uri=(w,h,s)=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+s+'</svg>')+'")',D='dm';
  const lem=(x,y,r,a)=>'<g transform="translate('+x+' '+y+') rotate('+(a||0)+') scale('+r/10+')"><path d="M-12 0Q-9-8 0-8T12 0Q9 8 0 8T-12 0z" fill="#f4cc34"/><path d="M-6-4Q0-7 6-4" stroke="#fff2a8" stroke-width="1.600" fill="none"/><path d="M12 0q8-9 16-6-3 9-16 6z" fill="#4f8a4a"/></g>';
  const star=(x,y,r,c)=>'<path transform="translate('+x+' '+y+') scale('+r+')" d="M0-1L.29-.29 1 0 .29.29 0 1-.29.29-1 0-.29-.29z" fill="'+c+'"/>';
  Object.assign(CASES,{
    dmlemon:['Lemon grove',28,'Smells of nothing, sadly',uri(44,44,'<path d="M0 0h44v44H0z" fill="#2f7fae"/>'+lem(12,13,6,-25)+lem(31,34,6,20)),D],
    dmtile:['Painted tiles',32,'Every one a bit different. That\'s how you know',uri(28,28,'<path d="M0 0h28v28H0z" fill="#f6f2e4"/><path d="M0 0a14 14 0 0 1-14 14M28 0a14 14 0 0 0 14 14M0 0a14 14 0 0 0 14 14A14 14 0 0 0 28 0M0 28a14 14 0 0 1 14-14A14 14 0 0 1 28 28" stroke="#2a5aa0" stroke-width="3" fill="none"/>'+star(14,14,7,'#e8a628')+star(0,0,6,'#2a5aa0')+star(28,0,6,'#2a5aa0')+star(0,28,6,'#2a5aa0')+star(28,28,6,'#2a5aa0')),D],
    dmdeck:['Deckchair',22,'Folds up on your fingers. Not really','repeating-linear-gradient(90deg,#f4efe2 0 12px,#2f6fb0 12px 24px,#f4efe2 24px 36px,#c8643c 36px 48px)',D],
    dmterra:['Terrazzo',36,'A very good café floor, in your pocket',uri(46,46,'<path d="M0 0h46v46H0z" fill="#efe8da"/>'+[[6,8,'#c8643c'],[20,5,'#2f6f8c'],[35,11,'#d8a83a'],[11,22,'#7a8f6a'],[27,20,'#c8643c'],[40,28,'#3a3f4a'],[7,37,'#2f6f8c'],[22,35,'#d89a90'],[34,41,'#7a8f6a']].map(([x,y,c],i)=>'<path d="M'+(x-4)+' '+y+'l3-4 5 1 1 4-4 4-4-1z" transform="rotate('+i*47+' '+x+' '+y+')" fill="'+c+'"/>').join('')),D]});
  Object.assign(PAPERS,{
    dmbay:['Portamare, noon',10,'Everybody\'s asleep. That\'s why it\'s quiet',svgW('<rect width="256" height="560" fill="url(#a)"/><path d="M150 214l34-62h12l40 62z" fill="#7f8ea6"/><path d="M190 150q-12-20 4-38" stroke="#fff" stroke-width="7" opacity=".5" fill="none" stroke-linecap="round"/><rect y="212" width="256" height="190" fill="url(#b)"/>'+artDots(26,0,240,222,390,(x,y,r)=>'<rect x="'+x.toFixed(0)+'" y="'+y.toFixed(0)+'" width="'+(8+r*18).toFixed(0)+'" height="1.800" fill="#fff" opacity=".5"/>')+'<path d="M46 300h52l-10 14H56zM72 298v-52l24 48zM68 298v-40l-16 36z" fill="#fff"/>'+Array.from({length:8},(_,i)=>{const x=i*34-8,h=70+(i*37%50),c=['#e8a65c','#e8d9b6','#d8806a','#f0dcae','#dca08a','#c97f56'][i%6];return'<path d="M'+x+' '+(460-h)+'h34v'+(h+110)+'h-34z" fill="'+c+'"/><path d="M'+(x-3)+' '+(461-h)+'l20-13 20 13z" fill="#b8583a"/>'+[0,1,2].map(k=>'<path d="M'+(x+7)+' '+(474-h+k*28)+'h7v13h-7zM'+(x+20)+' '+(474-h+k*28)+'h7v13h-7z" fill="#3a6a5a"/>').join('');}).join('')+'<path d="M0 530h256v30H0z" fill="#d8c8a4"/>',artGrad('a','#2f7fc4','#bfe2ee')+artGrad('b','#46b8cc','#1f78a8')),D],
    dmgrove:['Under the lemons',8,'Mind your head',svgW('<rect width="256" height="560" fill="url(#a)"/>'+artDots(46,-10,266,-10,330,(x,y,r)=>'<path d="M'+x.toFixed(0)+' '+y.toFixed(0)+'q18-20 44-8-12 26-44 8z" transform="rotate('+(r*360).toFixed(0)+' '+x.toFixed(0)+' '+y.toFixed(0)+')" fill="'+(r<.4?'#2f6a44':r<.7?'#3f8050':'#58985a')+'"/>')+[[40,120,17,60],[118,86,19,95],[200,150,18,70],[78,222,20,100],[168,262,19,80],[226,48,16,110],[24,300,16,75]].map(q=>lem(...q)).join(''),artGrad('a','#bfe2ea','#f6ecc8','#e8d09a')),D],
    dmfumo:['Monte Fumo by night',10,'It\'s only smoking',svgW('<rect width="256" height="560" fill="url(#a)"/>'+artStars(90,330)+'<path d="M124 268q-26-46 10-84t-4-90" stroke="#c8b8c8" stroke-width="22" stroke-linecap="round" opacity=".28" fill="none"/><path d="M0 420l58-50 52-96h34l54 98 58 48z" fill="#1c1830"/><path d="M110 274h34l-6 10H116z" fill="#ff7a3a"/><path d="M120 280l-10 46 8 26M136 282l8 40" stroke="#ff8a4a" stroke-width="3" fill="none"/><rect y="418" width="256" height="142" fill="#141c3a"/>'+artDots(22,90,164,424,540,(x,y,r)=>'<rect x="'+x.toFixed(0)+'" y="'+y.toFixed(0)+'" width="'+(8+r*18).toFixed(0)+'" height="2" fill="#ff9a5a" opacity="'+(.6-(y-420)/260).toFixed(2)+'"/>'),artGrad('a','#0c1030','#2c2452','#7a3f5a')),D],
    dmcat:['Harbour cat',10,'Has not moved since Tuesday',svgW('<rect width="256" height="560" fill="#e8b878"/><path d="M0 0h256v330H0z" fill="#f0dcb4"/><path d="M60 40h136v230H60z" fill="#2f6a7a"/><path d="M68 48h56v214H68zM132 48h56v214h-56z" fill="#3f8090"/>'+Array.from({length:13},(_,i)=>'<path d="M72 '+(56+i*16)+'h48M136 '+(56+i*16)+'h48" stroke="#2a5f6e" stroke-width="4"/>').join('')+'<path d="M0 330h256v26H0z" fill="#fff6e4"/><path d="M58 332q-6-62 62-62 78 0 84 62z" fill="#d8813a"/><path d="M66 276l-2-34 20 16h16l20-16-2 36q0 28-26 28t-26-30z" fill="#e0914a"/><path d="M80 276q5 4 10 0M98 276q5 4 10 0M94 286l-3 4h6z" stroke="#5a2c12" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M196 318q34 6 22 74" stroke="#d8813a" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M128 278l6 22M146 274l5 24M164 278l3 22" stroke="#a4521c" stroke-width="6" stroke-linecap="round"/>'),D]});
  Object.assign(CHARMS,{
    dmlem:['Lemon',10,'Ripe since the day it was made',hung('<g transform="translate(34 94) rotate(90)">'+'<path d="M-24 0Q-18-15 0-15T24 0Q18 15 0 15T-24 0z" fill="#f4cc34"/><path d="M-12-8Q0-13 12-8" stroke="#fff2a8" stroke-width="3" fill="none"/></g><path d="M34 70q14-10 24-2-10 12-24 2z" fill="#4f8a4a"/>'),D],
    dmeye:['Blue eye',12,'Keeps a lookout while you\'re reading',hung('<circle cx="34" cy="94" r="24" fill="#2456a8"/><circle cx="34" cy="94" r="16" fill="#f4f6f8"/><circle cx="34" cy="94" r="10" fill="#6ab8e0"/><circle cx="34" cy="94" r="5" fill="#12141c"/>'),D],
    dmgel:['Gelato',14,'Pistachio. Never melts, never shares',hung('<path d="M20 96h28L36 126h-4z" fill="#d89a50"/><circle cx="27" cy="90" r="11" fill="#a8d08a"/><circle cx="42" cy="90" r="11" fill="#f0a0a8"/><circle cx="34" cy="79" r="11" fill="#f7eed0"/><path d="M24 100l18 14M44 100l-16 14" stroke="#a86a2c" stroke-width="2"/>'),D],
    dmgoz:['Little fishing boat',14,'Floats, but please don\'t check',hung('<path d="M8 98h52q-4 18-16 18H22q-12 0-14-18z" fill="#2f6fb0"/><path d="M8 98h52v5H9z" fill="#f4f1e6"/><path d="M32 96V70l20 24z" fill="#f4f1e6"/><path d="M29 96V76l-12 18z" fill="#c8643c"/>'),D]});}
/* what the stall in the Galleria says */
const DMSTALL='Pronto';
function dmStallMenu(){openMenu(DMSTALL,[{label:'Games',sub:'Made round the corner. Tested on somebody\'s nephew',act:()=>gameShelf('dm')},...LOOK_KINDS.map(([k,l],i)=>({label:l,sub:['Four to be had, none of them sensible','For the other side of the glass','They dangle, but with style'][i],act:()=>lookShelf(k,'dm')})),
  {label:'Clocks for your bike',sub:'Enamel, tiles and swallows. We fit them while you wait',price:'From £140',act:()=>gaugeMenu()},{label:'Just looking',sub:'Everybody is',act:closeBoard}]);}
