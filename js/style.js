/* ---------- what you look like: clothes, helmets, hair, and the shops that sell them ----------
   A look is ten small numbers, in this order. It's all your mate gets sent (key `a` in coop.js), so only ever add
   to the end of the lists below: the numbers are places in them. */
const LOOKS_={sex:0,jacket:1,trousers:2,gloves:3,helmet:4,cut:5,hue:6,beard:7,cap:8,eyes:9,scarf:10,pack:11,skin:12,specs:13,build:14,dye:15};      /* the last three: natstyle.js */
const stC=(r,g,b)=>g===undefined?new THREE.Color(r):new THREE.Color(r,g,b);
/* jackets. b: main colour, k: trim, r: cuffs and hem, c: [collar, its lining], m: zip or buttons,
   t(x,y,z): colour of a spot on the body (hem 0, waist .10, shoulders .40), s(t,x,z): on a sleeve, t metres down from the shoulder (elbow .30, cuff .54).
   ty and ts put edges where a pattern needs them; z, pk, col: fastening, pockets, collar (see courierGeo) */
const JACKETS=(()=>{const steel=stC(.52,.53,.55),brass=stC(.72,.56,.26),C=stC,in_=(v,a,b)=>v>=a&&v<b,L=[];
  const J=(n,p,d,o)=>{o=Object.assign({n,p,d,z:'zip',pk:'slant',col:'stand',m:steel,t:()=>null,s:()=>null},o);o.k=o.k||o.b.clone().multiplyScalar(.68);o.r=o.r||o.k;o.c=o.c||[o.k,o.k];L.push(o);};
  {const org=C(.82,.42,.12),crm=C(.80,.76,.66),b=C(.145,.175,.235),k=C(.10,.12,.165),s=C(.105,.128,.178);
   J('Courier jacket',0,'What you turned up in',{b,k,r:k,hem:s,c:[k,org],seam:s,elbow:s,yoke:k,badge:[org,crm],pl:s,ty:[.232,.262],ts:[.10,.122,.407,.432],t:(x,y)=>in_(y,.232,.262)?crm:null,s:t=>in_(t,.10,.122)?org:in_(t,.407,.432)?crm:null});}
  {const w=C(.90,.88,.82),b=C(.62,.10,.09),k=C(.22,.05,.05);
   J('Racing stripe',120,'Red leather, two white stripes, slightly faster',{b,k,seam:k,elbow:k,c:[k,k],pk:'slant',nt:72,ty:[],ts:[],t:(x,y,z,A)=>in_(Math.abs(A),.17,.35)||in_(Math.abs(A),2.79,2.97)?w:null,s:(t,x,z,A)=>Math.abs(Math.abs(A)-1.571)<.32?w:null,sg:36});}
  {const b=C(.80,.90,.10),sil=C(.80,.82,.84),o=C(.95,.42,.08),k=C(.13,.14,.17);
   J('Hi-vis',45,'You will be seen. From space, probably',{b,k,r:k,hem:k,c:[o,o],pl:k,pk:'flap',pf:C(.62,.72,.08),ty:[.060,.070,.108,.118,.235,.245,.283,.293],ts:[.12,.13,.165,.175,.36,.37,.405,.415],
    t:(x,y)=>in_(y,.070,.108)||in_(y,.245,.283)?sil:in_(y,.060,.118)||in_(y,.235,.293)?o:y>.36?o:null,s:t=>in_(t,.13,.165)||in_(t,.37,.405)?sil:in_(t,.12,.175)||in_(t,.36,.415)?o:null});}
  {const b=C(.24,.35,.50),st=C(.78,.52,.24),k=C(.17,.25,.38);
   J('Denim jacket',60,'Goes with everything, except more denim',{b,k,r:k,z:'btn',m:C(.72,.50,.28),pl:k,pk:'chest',pf:k,pc:b,col:'fold',c:[b,C(.30,.40,.54)],seam:st,yoke:st,elbow:0,ty:[.36,.03],ts:[],t:(x,y,z)=>y>.36?C(.27,.38,.53):null});}
  {const b=C(.21,.23,.14),cord=C(.34,.20,.10);
   J('Wax jacket',110,'Smells of dogs and Sundays',{b,k:C(.16,.175,.105),r:C(.17,.185,.11),z:'btn',m:brass,pk:'four',pf:C(.175,.19,.115),col:'fold',c:[cord,cord],seam:C(.15,.16,.10),ty:[.33],t:(x,y)=>y>.355?C(.18,.195,.12):null,elbow:C(.17,.185,.11)});}
  {const b=C(.085,.082,.088);
   J('Black leather',150,'Zip on the wrong side, on purpose',{b,k:C(.13,.125,.13),r:C(.12,.115,.12),z:'cross',m:C(.70,.71,.73),pk:'slant',col:'fold',c:[C(.12,.115,.12),C(.10,.095,.10)],seam:C(.15,.145,.15),ep:1,stud:1,elbow:C(.11,.105,.11)});}
  {const b=C(.36,.20,.11),k=C(.24,.13,.075),c=C(.84,.76,.60);
   J('Café racer',165,'Brown leather with cream hoops on the arm',{b,k,c:[k,k],m:brass,seam:k,elbow:k,pk:'slant',ts:[.105,.130,.145,.170],s:t=>in_(t,.105,.130)||in_(t,.145,.170)?c:null,yoke:k});}
  {const b=C(.05,.24,.14),c=C(.88,.84,.70);
   J('Works rider',140,'Racing green, and a lucky number',{b,k:C(.035,.16,.095),seam:C(.035,.16,.095),elbow:C(.035,.16,.095),c:[c,C(.05,.24,.14)],disc:[C(.05,.10,.07),c],ts:[.20,.26],ty:[.150,.185],t:(x,y)=>in_(y,.150,.185)?c:null,s:t=>in_(t,.20,.26)?c:null,pk:'none'});}
  {const b=C(.36,.07,.13),c=C(.86,.82,.72),g=C(.90,.68,.22);
   J('Varsity',85,'You never went. Nobody asks',{b,k:C(.24,.05,.09),z:'btn',m:c,pl:C(.30,.06,.11),r:b,hem:b,c:[b,c],col:'knit',pk:'slant',ts:[.012,.546,.552],ty:[-.030,-.020],s:t=>t>.02?c:null,rib:0,t:(x,y)=>in_(y,-.030,-.020)?g:null,badge:[g,b]});}
  {const r=C(.62,.13,.11),k=C(.13,.10,.10),m=C(.34,.10,.09),e=.044;
   J('Lumber check',55,'Warm. Pockets for snacks',{b:r,k:C(.20,.10,.09),z:'btn',m:C(.86,.80,.70),pl:m,pk:'chest',pf:m,pc:r,col:'fold',c:[m,k],nt:64,sg:24,ty:stStepsS(-.04,.44,.022),ts:stStepsS(0,.54,.022),
    t:(x,y,z,A)=>{const a=Math.floor((A+9.4248)/(6.28319/16))&1,b=Math.floor((y+1)/e)&1;return a&&b?k:a||b?m:r;},s:(t,x,z,A)=>{const a=Math.floor((A+9.4248)/(6.28319/6))&1,b=Math.floor((t+1)/e)&1;return a&&b?k:a||b?m:r;}});}
  {const b=C(.86,.58,.14);J('Puffer',95,'Like riding inside a duvet',{b,k:C(.66,.42,.10),r:C(.16,.17,.20),hem:C(.16,.17,.20),c:[b,C(.16,.17,.20)],puff:.013,pk:'none',m:C(.16,.17,.20),pl:C(.16,.17,.20)});}
  {const cs=[C(.20,.13,.36),C(.46,.17,.45),C(.80,.27,.40),C(.93,.48,.26),C(.96,.74,.34)],b=cs[0];
   J('Sunset',130,'The view from the A7 at half past eight',{b,k:C(.14,.09,.27),c:[C(.14,.09,.27),cs[3]],pk:'none',elbow:0,ty:[.09,.15,.205,.255],ts:[.12,.17,.215,.26],t:(x,y)=>cs[y<.09?0:y<.15?1:y<.205?2:y<.255?3:y<.30?4:0],s:t=>cs[t<.12?0:t<.17?4:t<.215?3:t<.26?2:t<.31?1:0]});}
  {const b=C(.50,.52,.55);J('Hoodie',40,'Not strictly motorcycle clothing',{b,k:C(.42,.44,.47),r:C(.42,.44,.47),z:'none',col:'hood',c:[b,C(.82,.82,.80)],pk:'pouch',ty:[],elbow:0});}
  {const b=C(.86,.86,.84),n=C(.10,.19,.42),r=C(.75,.12,.13);
   J('Grand Prix',180,'White leather. Do not eat anything',{b,k:n,c:[n,r],seam:C(.66,.66,.66),elbow:n,nt:72,sg:30,ts:[.16,.19,.21,.24],ty:[.215,.245,.258,.300,.05],t:(x,y,z,A)=>in_(y,.215,.245)?r:in_(y,.258,.300)?n:y<.215&&in_(Math.abs(A),.95,2.2)?n:null,s:t=>in_(t,.16,.19)?r:in_(t,.21,.24)?n:null,pk:'none'});}
  winterJackets(J);dmJackets(J);thJackets(J);alJackets(J);ykJackets(J);lcJackets(J);return L;})();
function stStepsS(a,b,d){const l=[];for(let y=a;y<b;y+=d)l.push(y);return l;}
/* trousers. f(t,x,z): t metres down from the hip (knee .45, boots from .63); knee: pads; cargo: side pockets */
const TROUSERS=(()=>{const C=stC,T=(n,p,d,o)=>({n,p,say:d,...o});   /* d is taken here: the colour of the seams */return[
  T('Riding jeans',0,'Charcoal, with the knees done',{b:C(.17,.19,.225),d:C(.12,.135,.165),knee:C(.16,.15,.15)}),
  T('Blue jeans',35,'Faded by somebody else, for a fee',{b:C(.23,.33,.49),d:C(.72,.50,.26),wide:.0016,belt:C(.30,.18,.10),ts:[.10,.16,.24],f:(t,x,z)=>z<-.03&&t>.10&&t<.24&&Math.abs(x)<.045?C(.31,.42,.58):null,sg:24}),
  T('Black leathers',95,'They squeak. It passes',{b:C(.085,.082,.088),d:C(.15,.145,.15),knee:C(.13,.125,.13),buckle:C(.66,.67,.69)}),
  T('Cargo trousers',45,'Six pockets, two of them useful',{b:C(.42,.36,.24),d:C(.33,.28,.18),cargo:1,belt:C(.20,.22,.15)}),
  T('Track leathers',120,'White stripe, for speed',{b:C(.62,.10,.09),d:C(.90,.88,.82),wide:.017,knee:C(.12,.115,.12),belt:C(.12,.05,.05),buckle:C(.66,.67,.69)}),
  T('Moorland cords',50,'Brown, baggy, faintly geography teacher',{b:C(.36,.25,.15),d:C(.30,.205,.12),sg:44,f:(t,x,z,A)=>Math.floor((A+9.4248)/(6.28319/44))&1?C(.40,.285,.175):null}),
  T('Tartan trews',55,'Bold. Very bold',{b:C(.55,.11,.11),d:C(.55,.11,.11),wide:.0004,sg:32,ts:stStepsS(-.07,.63,.012),f:(t,x,z,A)=>{const q=(((A+9.4248)/6.28319*6)%1)*.074,v=(t+1)%.074,g=C(.07,.22,.16),y=C(.88,.74,.28);const a=q>.046,b=v>.048;return Math.abs(v-.024)<.0061?y:a&&b?C(.05,.10,.12):a||b?g:null;}}),...winterTrousers(T),...dmTrousers(T),...skirtTrousers(T),...ykTrousers(T),...LC_SKIRTS(),...LC_TRUNKS()];})();
/* gloves. a: leather, b: second colour, c: knuckles and strap; t: no fingertips; k 2: knitted */
const C_BARE=new THREE.Color(.86,.64,.50);
const GLOVES=(()=>{const C=stC,G=(n,p,d,a,b,c,o)=>({n,p,d,a,b,c,...(o||{})});return[
  G('Courier gloves',0,'Black, with orange knuckles',C(.105,.098,.10),C(.16,.15,.15),C(.82,.42,.12)),
  G('Tan leather',30,'Soft as butter, about as waterproof',C(.62,.41,.22),C(.50,.32,.16),C(.36,.22,.11)),
  G('Race gloves',55,'White and red, with hard knuckles',C(.86,.85,.82),C(.68,.11,.10),C(.09,.09,.10)),
  G('Hi-vis gloves',20,'So they can see you wave',C(.80,.90,.10),C(.13,.14,.17),C(.95,.42,.08)),
  G('Fingerless',18,'All the grip, none of the warmth',C(.12,.115,.12),C(.18,.17,.17),C(.55,.56,.58),{t:1}),
  G('Nan\'s knits',12,'Stripy. She worries about you',C(.70,.20,.22),C(.90,.84,.70),C(.90,.84,.70),{k:2}),...winterGloves(G),
  G('Bare hands',0,'Your own. Mind the weather',C_BARE,C_BARE.clone().multiplyScalar(.93),C_BARE,{bare:1,w:0,nv:'x'}),...dmGloves(G)];})();
/* helmets. c: shell (your bike's colour if left out), f(a,y): bands of colour, with their edges in ys, bands: stripes front to back [from, to, colour],
   x(lay): anything drawn on top, v: visor. Shapes are explained at helmetGeo */
const HELMETS=(()=>{const C=stC,H=(n,p,d,o)=>({n,p,d,shape:'full',...o}),crm=C(.80,.76,.66),blk=C(.075,.075,.085),wht=C(.90,.89,.85),
  disc=(lay,a,y,r,t,g)=>lay((u,v)=>{const q=u*Math.PI,R=r*v;return[a+Math.sin(q)*R/.125,y+Math.cos(q)*R];},14,2,t,g);
  return[
  H('Full face',0,'The colour of your bike, with a cream stripe',{bands:[[-.017,.017,crm]]}),
  H('Goldfinch',90,'Black, gold pinstripes, gold visor',{c:blk,v:C(.62,.44,.12),ys:[.074,.081,-.066,-.059],bands:[[-.022,-.017,C(.80,.60,.20)],[.017,.022,C(.80,.60,.20)]],f:(a,y)=>y>.074&&y<.081||y>-.066&&y<-.059?C(.80,.60,.20):null}),
  H('Tricolour',120,'White, red and blue, very quick looking',{c:wht,v:C(.10,.14,.24),ys:[.072,.088,.094,.114,-.060],f:(a,y)=>y>.072&&y<.088?C(.75,.12,.13):y>.094&&y<.114?C(.10,.19,.44):y<-.060?C(.10,.19,.44):null}),
  H('Hot head',140,'Flames. Tasteful flames',{c:blk,x:lay=>{for(const[k,t]of[[1,C(.78,.15,.07)],[.70,C(.95,.48,.10)],[.40,C(.98,.80,.25)]])for(const s of[-1,1])for(let i=0;i<9;i++){const a=.13+i*.355,front=a<1.38,y0=front?.068:-.088,h=(front?.062:.135)*(i%2?.72:1)*(.55+.45*k),w=.215*(.45+.55*k),b=.16*(i%3-.6);lay((u,v)=>[s*(a+u*w*Math.pow(1-v,.75)*(1+.25*Math.sin(v*3.1))+b*v*v*1.3),y0+h*v],4,9,t,.0012+(1-k)*.0022,s>0?{}:{flip:true});}}}),
  H('Open face',85,'Cream, with goggles and flies in your teeth',{shape:'open',c:C(.84,.79,.66),trim:C(.30,.18,.10),gog:C(.30,.18,.10),gogM:C(.72,.56,.26),gl:C(.16,.22,.24),bands:[[-.013,.013,C(.60,.14,.11)]]}),
  H('Bubble',110,'1974 called. It wants to come with you',{shape:'open',c:C(.86,.46,.13),trim:C(.12,.10,.10),bubble:1,bands:[[-.040,-.026,C(.95,.86,.62)],[-.026,-.012,C(.42,.17,.10)],[-.012,.012,C(.95,.86,.62)],[.012,.026,C(.42,.17,.10)],[.026,.040,C(.95,.86,.62)]]}),
  H('Pudding basin',55,'Leather flaps, brass goggles, stiff upper lip',{shape:'open',half:1,c:C(.20,.23,.17),trim:C(.36,.22,.12),flap:C(.36,.22,.12),gog:C(.36,.22,.12),gogM:C(.72,.56,.26),gl:C(.20,.26,.24)}),
  H('Mudlark',150,'Off-road, with a peak and goggles',{shape:'moto',c:C(.90,.89,.85),peak:C(.10,.36,.60),strap:C(.92,.44,.10),gog:C(.12,.12,.14),v:C(.90,.46,.16),x:lay=>{for(const s of[-1,1])for(const[d,h,t]of[[0,.040,C(.10,.36,.60)],[.050,.018,C(.92,.44,.10)]])lay((u,v)=>[s*lerp(1.28,2.75,(u+1)/2),lerp(-.082,.030,(u+1)/2)+d+(v-.0)*h*(1-.35*(u+1)/2)],12,2,t,.0016,s>0?{}:{flip:true});}}),
  H('Long hauler',180,'Hi-vis, peaked, been to Mongolia',{shape:'moto',c:C(.80,.90,.10),peak:C(.12,.13,.15),strap:C(.12,.13,.15),gog:C(.12,.13,.15),v:C(.07,.09,.12),ys:[-.066],f:(a,y)=>y<-.066?C(.12,.13,.15):null,bands:[[-.030,-.014,C(.12,.13,.15)],[.014,.030,C(.12,.13,.15)]]}),
  H('Cat ears',95,'Purrs at the lights',{c:C(.92,.62,.72),v:C(.20,.10,.18),ears:C(.98,.86,.88),x:lay=>{const k=C(.20,.10,.18);for(const s of[-1,1])for(const i of[-1,0,1])lay((u,v)=>{const q=(u+1)/2;return[s*lerp(.30,.98,q),-.076+i*(.006+.017*q)+(v-.5)*.0052*(1-.7*q)];},6,1,k,.0018,s>0?{}:{flip:true});disc(lay,0,-.070,.0115,C(.36,.12,.22),.0052);}}),
  H('Mohawk',130,'For when hair isn\'t enough',{c:C(.12,.115,.13),v:C(.10,.34,.30),crest:[C(.10,.62,.52),C(.45,.95,.70)],ys:[-.058],f:(a,y)=>y<-.058?C(.10,.62,.52):null}),
  H('Night mail',220,'Deep violet with a silver moon. Far too good for couriering',{c:C(.16,.10,.30),v:C(.45,.50,.62),ys:[-.070],f:(a,y)=>y<-.070?C(.11,.07,.21):null,x:lay=>{const t=C(.82,.84,.92);for(const s of[-1,1]){
    lay((u,v)=>{const q=u*2.15+2.6,i=v?1:0,R=i?.036:.031,cx=i?0:.0135;return[s*1.95+(cx+Math.cos(q)*R)/.125,.045+Math.sin(q)*R*(i?1:.94)];},18,1,t,.0016);
    for(const[a,y,r]of[[1.50,.092,.0062],[2.55,.012,.0072],[2.62,.088,.0056],[2.25,-.050,.0062],[1.60,-.036,.0050],[.52,.100,.0060],[.18,.118,.0050],[.92,.092,.0068],[2.95,.050,.0050]])lay((u,v)=>{const q=u*Math.PI,R=r*v*(.45+.75*Math.pow(Math.abs(Math.cos(q*2)),2.5));return[s*a+Math.sin(q)*R/.125,y+Math.cos(q)*R];},16,1,t,.0018);}}}),
  ...winterHelmets(H,disc),
  H('Ski racer, snow white',110,'White on white. Lose it in a drift and it\'s gone',{nv:'h',w:4,shape:'open',c:C(.93,.93,.92),trim:C(.86,.86,.84),gog:C(.30,.18,.10),gogM:C(.74,.58,.28),gl:C(.20,.27,.27),gog30:1}),
  H('Ski racer, brown and gold',110,'Two stripes and a great deal of dignity',{nv:'h',w:4,shape:'open',c:C(.90,.86,.76),trim:C(.30,.18,.10),gog:C(.24,.14,.08),gogM:C(.74,.58,.28),gl:C(.20,.27,.27),gog30:1,bands:[[-.042,-.016,C(.34,.19,.09)],[-.012,.012,C(.80,.60,.20)],[.016,.042,C(.34,.19,.09)]]}),...tyHelmets(H),...ykHelmets(H)];})();
/* hair. The first six cuts and colours come free with the head */
const CUTS=[{k:'crop',n:'Crop',p:0,d:'Short back and sides'},{k:'swept',n:'Side sweep',p:0,d:'Short, over to one side'},{k:'wavy',n:'Long waves',p:0,d:'Past the shoulders'},{k:'tail',n:'Ponytail',p:0,d:'Out of the way'},{k:'straight',n:'Long and straight',p:0,d:'Parted, tucked behind'},{k:'bob',n:'Bob',p:0,d:'Chin length'},
  {k:'buzz',n:'Buzz cut',p:12,d:'Two minutes, one clipper'},{k:'quiff',n:'Quiff',p:18,d:'Stands up for itself'},{k:'afro',n:'Afro',p:22,d:'Round, proud, picked out'},{k:'mohawk',n:'Mohawk',p:24,d:'Your nan will come round to it'},{k:'bun',n:'Top knot',p:16,d:'Up and tied'},{k:'pixie',n:'Pixie',p:20,d:'Short, soft, choppy fringe'},{k:'plaits',n:'Two plaits',p:22,d:'Neat ones'},{k:'curls',n:'Curls',p:25,d:'Shoulder length, lots of them'},{k:'mullet',n:'Mullet',p:15,d:'Business in front, party in the slipstream'},{k:'shaved',n:'Shaved',p:12,d:'Aerodynamic'},...WINTER_CUTS,...NAT_CUTS];
/* c: colour, l: a light one, w: eyebrows, when they stay their own colour */
const HUES=[{n:'Brown',c:0x4a3222,p:0},{n:'Black',c:0x1c1a1c,p:0},{n:'Grey',c:0x9a9690,p:0,l:1},{n:'Chestnut',c:0x5a3a24,p:0},{n:'Red',c:0x9a3c1c,p:0},{n:'Fair',c:0xd0a860,p:0,l:1},
  {n:'Platinum',c:0xe4dcc4,p:15,w:0x8a7450},{n:'Auburn',c:0x6e2a1a,p:12},{n:'Pink',c:0xe0709c,p:18,w:0x5a3a2c},{n:'Teal',c:0x1f8f90,p:18,w:0x3a2a22},{n:'Violet',c:0x6a48a8,p:18,w:0x34262a},{n:'Blue',c:0x2f62b8,p:18,w:0x2c2624},{n:'Post box',c:0xc02a24,p:18,w:0x4a2820},...WINTER_HUES];
const BEARDS=[{n:'Clean shaven',p:0},{n:'Stubble',p:0,d:'Two days, on purpose'},{n:'Moustache',p:12,d:'Makes a statement'},{n:'Short beard',p:12,d:'Trimmed'},{n:'Big beard',p:14,d:'Birds may enquire'},{n:'Goatee',p:12,d:'Someone has to'},...WINTER_BEARDS,...NAT_BEARDS];
const CAPS=[{n:'No cap',p:0},{n:'Courier cap',p:0,d:'In your bike\'s colour'},...WINTER_CAPS,...DM_CAPS,...TH_CAPS,...TY_CAPS,...YK_CAPS,...NAT_CAPS];
/* skin. The first is the one everybody had before there was a choice: old saves and old copies of the game fall back to it */
const SKINS=[['Rosy',.86,.64,.50],['Fair',.93,.75,.63],['Olive',.76,.56,.38],['Tan',.62,.41,.26],['Brown',.44,.275,.175],['Deep brown',.285,.175,.115]];
const SEXES=['m','w'],LOOK_N=[2,JACKETS.length,TROUSERS.length,GLOVES.length,HELMETS.length,CUTS.length,HUES.length,BEARDS.length,CAPS.length,4,SCARVES.length,PACKS.length,SKINS.length,SPECS.length,BULKS.length,DYES.length];
/* the hair you could pick before there was a barber (HAIRDOS in courier.js): cut, colour, eyes, and who it was drawn for */
const OLDHAIR=[[0,0,0,0],[1,1,0,0],[0,2,1,0],[2,3,2,1],[3,4,2,1],[4,5,1,1],[5,1,3,1]];
const oldLook=h=>{const o=OLDHAIR[h]||OLDHAIR[0];return[o[3],0,0,0,0,o[0],o[1],0,1,o[2],0,0,0,0,0,0];};
/* anything that came from somewhere else gets checked: whole numbers in range, and the old hair number if there's nothing better */
function lookOk(a,h){const d=oldLook(h||0);return d.map((q,i)=>{const v=Array.isArray(a)?a[i]:null;return typeof v==='number'&&v>=0&&v<LOOK_N[i]?Math.floor(v):q;}).concat(Array.isArray(a)&&faceOk(a[16])?[a[16]]:[]);}   /* the seventeenth is a string: faces.js */

/* ---- yours: worn and owned, remembered in this browser ---- */
let LOOK=oldLook(0);const OWN={};
const STOCK={jacket:JACKETS,trousers:TROUSERS,gloves:GLOVES,helmet:HELMETS,cut:CUTS,hue:HUES,beard:BEARDS,cap:CAPS,scarf:SCARVES,pack:PACKS};
for(const k in STOCK)OWN[k]=new Set();
const owns=(k,i)=>!STOCK[k][i].p||OWN[k].has(i)||natHas(STOCK[k][i]);
{let h=0,st=null,sx=null;try{h=clamp(Math.floor(+localStorage.getItem('lm-hair')||0),0,OLDHAIR.length-1);sx=localStorage.getItem('lm-sex');st=JSON.parse(localStorage.getItem('lm-style')||'null');}catch(_){}
  LOOK=lookOk(st&&st.look,h);if(st&&st.own)for(const k in STOCK)for(const i of Array.isArray(st.own[k])?st.own[k]:[])if(STOCK[k][i])OWN[k].add(i);
  if(SEXES.includes(sx))LOOK[0]=SEXES.indexOf(sx);for(const k in STOCK)if(!owns(k,LOOK[LOOKS_[k]]))LOOK[LOOKS_[k]]=0;}
function saveStyle(){const own={};for(const k in STOCK)if(OWN[k].size)own[k]=[...OWN[k]];try{localStorage.setItem('lm-style',JSON.stringify({look:LOOK,own}));}catch(_){}}
/* from the start card */
function pickSex(i){LOOK=LOOK.slice();LOOK[0]=i;try{localStorage.setItem('lm-sex',SEXES[i]);}catch(_){}saveStyle();}
function pickHair(i){const o=OLDHAIR[i];LOOK=LOOK.slice();LOOK[5]=o[0];LOOK[6]=o[1];LOOK[9]=o[2];saveStyle();}
const hairIs=i=>LOOK[5]===OLDHAIR[i][0]&&LOOK[6]===OLDHAIR[i][1];

/* ---------- the changing room ----------
   One panel does for the shops, the barber and your wardrobe: you, turning slowly on the left, and what there is on the right.
   Trying things on costs nothing. Whatever you already own goes straight on. */
const ST={on:false,shop:null,tab:'',look:null,yaw:.35,spin:true,dt:0,R:null,T:new Map(),H:new Map(),jobs:[]};
const SHOPFRONT={
  clothes:{name:'Fettle & Thread',tabs:['jacket','trousers','gloves','pack'],by:'Clothes'},
  helmets:{name:'Lids',tabs:['helmet'],by:'Helmet'},
  barber:{name:'Short Back & Slides',tabs:['cut','hue','beard','cap'],by:'Barber'},
  wardrobe:{name:'Your wardrobe',tabs:['jacket','trousers','gloves','scarf','pack','helmet','cut','hue','beard','cap'],mine:true},
  outdoor:{name:'Firn & Fjell',tabs:['jacket','trousers','gloves','cap','scarf','pack'],by:'Clothes',nv:'o'},
  knits:{name:'Purl & Ply',tabs:['cap','scarf','gloves','jacket','trousers','pack'],by:'Knitwear',nv:'k'},
  skiwear:{name:'Edge & Wedge',tabs:['jacket','trousers','gloves','cap','pack'],by:'Ski wear',nv:'s'},
  nvbarber:{name:'The Tidy Marmot',tabs:['cut','hue','beard'],by:'Hair',nv:'b'},
  dmbarber:{name:'Short Back & Tides',tabs:['cut','hue','beard'],by:'Barber'},      /* in Portamare, in the Galleria: the same book of haircuts as Aldbury's */
  dmwear:{name:'Lino & Limone',tabs:['jacket','trousers','gloves','cap','scarf','pack'],by:'Clothes',nv:'m'},      /* in Portamare. Sells whatever has an m in its nv (dmlife.js) */
  ykwear:{name:'The Long Sleeve',tabs:['jacket','trousers','helmet','cap','scarf','pack'],by:'Clothes',nv:'y'},      /* in Lanshu: js/yu/yukit.js */
  thwear:{name:'Tamsi Cloth',tabs:['jacket','trousers','cap','scarf','pack'],by:'Clothes',nv:'t'},      /* in Halumeca: ttgear.js */
  alwear:{name:'Warm things',tabs:['jacket'],by:'Clothes',nv:'g'},      /* in Altanuur's filling stations: one coat (am/altanuur.js) */
  nvlids:{name:'Dome Sweet Dome',tabs:['helmet'],by:'Helmet',nv:'h'}};
const TABNAME={jacket:'Jackets',trousers:'Trousers',gloves:'Gloves',helmet:'Helmets',cut:'Hair',hue:'Colour',beard:'Beard',cap:'Hats',scarf:'Scarves',pack:'Backpacks'};
/* where the camera looks for each: height, how far off, how wide */
const STVIEW={jacket:[1.20,2.35,30],trousers:[.56,2.25,30],gloves:[.86,1.5,15],helmet:[1.60,1.75,20],cut:[1.62,1.55,20],hue:[1.62,1.55,20],beard:[1.60,1.35,18],cap:[1.62,1.55,20],scarf:[1.36,1.75,21],pack:[1.16,2.35,28]};
{const c=document.createElement('style');c.textContent=`
#styleOv .st{display:grid;grid-template-columns:minmax(230px,38%) 1fr;width:min(980px,96vw);height:min(660px,92vh);background:#14102a;border:1px solid rgba(255,255,255,.12);border-radius:18px;overflow:hidden}
#stView{position:relative;background:radial-gradient(ellipse at 50% 34%,#5a4a86,#241c46 72%);touch-action:none;cursor:grab}#stView:active{cursor:grabbing}#stView canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#stTurn{position:absolute;left:0;right:0;bottom:12px;display:flex;gap:8px;justify-content:center}#stTurn button{min-width:44px;min-height:40px;border:0;border-radius:10px;background:rgba(20,16,42,.72);color:#fff;font:800 15px Rubik,sans-serif;cursor:pointer;padding:0 12px}#stTurn button:hover{background:#3a3363}
#stSide{display:flex;flex-direction:column;min-height:0;padding:18px 18px 16px}#stSide h2{font:italic 900 24px Rubik,sans-serif;color:#ffb347;margin:0;flex:1}#stHead{display:flex;align-items:center;gap:12px;margin-bottom:10px}#stMine{border:0;border-radius:10px;min-height:38px;padding:0 13px;background:rgba(255,255,255,.13);color:#fff;font:700 14px Rubik,sans-serif;cursor:pointer;white-space:nowrap}#stMine[hidden]{display:none}#stMine:focus-visible{outline:2px solid #ffb347;outline-offset:2px}#stCash{font:italic 900 19px Rubik,sans-serif}
#stX{width:40px;height:40px;border:0;border-radius:10px;background:rgba(255,255,255,.13);color:#fff;font:700 21px/1 Rubik,sans-serif;cursor:pointer}
#stTabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}#stTabs button{min-height:36px;border:0;border-radius:10px;background:#2a2547;color:#fff;font:700 14px Rubik,sans-serif;padding:0 13px;cursor:pointer}#stTabs button.on{background:#ffb347;color:#1b1230}
#stGrid{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px;align-content:start;grid-auto-rows:max-content;padding:3px;scrollbar-width:thin;scrollbar-color:#3a3f58 transparent}
#stGrid button{position:relative;display:flex;flex-direction:column;border:0;border-radius:12px;background:#221c3f;color:#fff;font:700 13px/1.25 Rubik,sans-serif;padding:0 0 8px;cursor:pointer;overflow:hidden;text-align:center;align-items:center}#stGrid button:hover{background:#322a59}
#stGrid canvas{width:100%;aspect-ratio:1.12;display:block;margin-bottom:6px;background:#2c2550}#stGrid small{font:600 12px Rubik,sans-serif;color:#c9c6e4;margin-top:2px}#stGrid button.own small{color:#7cf2a0}#stGrid button::after{content:'';position:absolute;inset:0;border-radius:12px;pointer-events:none}#stGrid button.worn::after{box-shadow:inset 0 0 0 2px #7cf2a0}#stGrid button.try::after{box-shadow:inset 0 0 0 3px #ffb347}
#stFoot{display:flex;align-items:center;gap:14px;margin-top:12px;min-height:50px}#stSay{flex:1;font-size:14px;line-height:1.35}#stSay b{display:block}#stSay span{opacity:.8}
#stBuy{flex:none;border:0;border-radius:12px;background:#ffb347;color:#1b1230;font:italic 900 18px Rubik,sans-serif;min-height:46px;padding:0 22px;cursor:pointer}#stBuy:disabled{background:#3a3f58;color:#c9c6e4;cursor:default}
#styleOv button:focus-visible{outline:3px solid #fff;outline-offset:-3px}
@media(max-width:640px){#styleOv .st{grid-template-columns:1fr;grid-template-rows:36% 1fr}#stSide{padding:12px}#stGrid{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))}}`;document.head.appendChild(c);
 const o=document.createElement('div');o.className='ov';o.id='styleOv';o.hidden=true;o.style.background='rgba(10,8,30,.62)';
 o.innerHTML='<div class="st" role="dialog" aria-modal="true" aria-labelledby="stName"><div id="stView"><canvas></canvas><div id="stTurn"><button type="button" aria-label="Turn left">◂</button><button type="button" aria-label="Turn right">▸</button></div></div><div id="stSide"><div id="stHead"><h2 id="stName"></h2><button type="button" id="stMine">Your wardrobe</button><span id="stCash"></span><button type="button" id="stX" aria-label="Close">×</button></div><div id="stTabs"></div><div id="stGrid"></div><div id="stFoot"><div id="stSay" aria-live="polite"></div><button type="button" id="stBuy"></button></div></div></div>';
 document.body.appendChild(o);
 const v=$('stView');let px=null;v.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')return;px=e.clientX;ST.spin=false;v.setPointerCapture(e.pointerId);});v.addEventListener('pointermove',e=>{if(px===null)return;ST.yaw+=(e.clientX-px)*.012;px=e.clientX;});for(const n of['pointerup','pointercancel'])v.addEventListener(n,()=>px=null);
 [...$('stTurn').children].forEach((b,i)=>b.onclick=()=>{ST.spin=false;ST.goal=(ST.goal===undefined?ST.yaw:ST.goal)+(i?1:-1)*Math.PI/4;});
 $('stX').onclick=()=>closeBoard();$('stBuy').onclick=()=>styleBuy();
 addEventListener('keydown',e=>{if(!ST.on)return;if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();styleBuy();}if(e.key==='ArrowLeft'||e.key==='ArrowRight'){ST.spin=false;ST.goal=undefined;ST.yaw+=e.key==='ArrowLeft'?-.3:.3;}});}

/* the little studio the figure stands in, with a renderer of its own, made the first time it's needed */
function styleRig(){if(ST.R)return ST.R;const cv=$('stView').querySelector('canvas'),r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.05,30);r.setClearColor(0,0);
  sc.add(new THREE.HemisphereLight(0xffffff,0x6a5a70,.78));const k=new THREE.DirectionalLight(0xfff2e0,.62);k.position.set(-1.6,2.6,-3);const f=new THREE.DirectionalLight(0xb8c4ff,.34);f.position.set(2.8,1.0,1.6);sc.add(k,f);
  /* well below the ground, so the bike's headlamp can't light it */
  const root=new THREE.Group();root.position.y=-900;sc.add(root);const kit=courierKit(ST.look,BIKECOLS[COOP.col][1]),c=makeCourier({kit});c.back=false;root.add(c.g);
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(.55,.60,.05,48),new THREE.MeshLambertMaterial({color:0x3a3166}));disc.position.y=-.026;root.add(disc);
  return ST.R={r,sc,cam,c,root,disc,key:'',th:null};}
function styleDress(R,look){const k=look.join()+COOP.col;if(R.key===k)return;/* only the face or the figure's changed: the clothes stay on */const w=cbCloth(look)+COOP.col;if(R.cloth===w&&R.key){if(cbTune(R.c,look))R.key=k;return;}R.cloth=w;R.key=k;const old=R.c.kit;dressCourier(R.c,courierKit(look,BIKECOLS[COOP.col][1]));old.dispose();}
/* pose and draw: the head in a helmet when it's helmets you're looking at */
function styleDraw(R,view,yaw,w,h,small){const c=R.c,V=STVIEW[view];c.bag.visible=view==='pack'&&!packOf(c.kit.look).none;const B=BUILDS[c.kit.look[0]];courierWalk(c,0,0,false);c.gl=0;c.g.scale.setScalar(cbTall(c.kit.look));c.g.rotation.y=yaw;const hat=view==='helmet';c.helmet.visible=hat;c.face.visible=!hat;if(small){c.head.rotation.set(0,0,0);c.shut.visible=false;}
  let y=V[0]*(V[0]>1?cbTall(c.kit.look):1),d=V[1];if(!small){if(view==='jacket'||view==='pack')d=3.6;if(view==='trousers')d=3.7;if(view==='gloves')d=2.9;if(d>2.2)y=lerp(y,.95,view==='gloves'?.25:.55);else d*=1.12;const n=w/h;if(n<.75)d*=lerp(1.35,1,n/.75);}
  /* for a picture of a glove, look straight at the nearer hand */
  let x=0;/* up close, the camera keeps up with them shifting from foot to foot */if(/^(face|eyes|nose|mug)$/.test(view)){c.head.rotation.set(-.02,0,0);const q=c.head.position,t=cbTall(c.kit.look);x=(q.x*Math.cos(yaw)+q.z*Math.sin(yaw))*t;}if(small&&view==='gloves'){const q=c.wr[1];x=(q.x*Math.cos(yaw)+q.z*Math.sin(yaw))*B.h;y=(q.y-.07)*B.h;}
  R.disc.visible=!small;R.cam.fov=!small&&view==='gloves'?26:V[2];R.cam.aspect=w/h;R.cam.position.set(x,-900+y+(small?.05:.12)*d*.4,-d);R.cam.lookAt(x,-900+y,0);R.cam.updateProjectionMatrix();skirtNow(c);R.r.render(R.sc,R.cam);}
const stKeys=()=>SHOPFRONT[ST.shop].tabs;
/* the button at the top, in any shop that sells clothes, hats or hair: what you've already got, and back again */
function stMine(){const b=$('stMine'),mine=!!SHOPFRONT[ST.shop].mine;b.hidden=mine&&!ST.from;b.textContent=mine?'Back to the shop':'Your wardrobe';b.onclick=()=>{const f=ST.from,s=ST.shop;openStyle(mine?f:'wardrobe');ST.from=mine?null:s;stMine();};}
function openStyle(shop){ST.shop=shop;ST.from=null;ST.on=true;ST.look=LOOK.slice();ST.tab=stKeys()[0];ST.sk=false;ST.yaw=.35;ST.goal=undefined;ST.spin=true;boardOpen=true;for(const k in keys)keys[k]=false;$('styleOv').hidden=false;$('stName').textContent=SHOPFRONT[shop].name;stMine();try{document.exitPointerLock&&document.exitPointerLock();}catch(_){}styleList();}
/* closeBoard (Esc, E or the cross) only drops boardOpen: tidy up after it here */
function styleShut(){ST.on=false;ST.jobs=[];$('styleOv').hidden=true;menu=[];if(ST.R){ST.R.r.setSize(1,1,false);}}
function stItems(){const k=ST.tab,L=STOCK[k].map((it,i)=>i).filter(i=>k==='trousers'?!STOCK[k][i].skirt!==ST.sk:k==='jacket'?!STOCK[k][i].dress!==ST.sk:true);   /* skirts have a tab of their own, on the same pair of legs, and so have dresses */
  const s=SHOPFRONT[ST.shop];return s.mine?L.filter(i=>owns(k,i)):L.filter(i=>{const n=STOCK[k][i].nv;return s.nv?n&&n.includes(s.nv):!n||n.includes('a');});}
/* what trying this lot on would cost: only things you haven't got */
function stBill(){return stKeys().filter(k=>!owns(k,ST.look[LOOKS_[k]])).map(k=>({k,i:ST.look[LOOKS_[k]],it:STOCK[k][ST.look[LOOKS_[k]]]}));}
function styleList(){const tb=$('stTabs'),g=$('stGrid');tb.innerHTML='';g.innerHTML='';ST.jobs=[];const ks=stTabs();if(ks.length>1)for(const[k,sk]of ks){const b=document.createElement('button'),on=k===ST.tab&&sk===ST.sk;b.type='button';b.textContent=sk?k==='jacket'?'Dresses':'Skirts':TABNAME[k];b.className=on?'on':'';b.setAttribute('aria-pressed',on);b.onclick=()=>{if((k==='pack')!==(ST.tab==='pack'))ST.yaw=k==='pack'?Math.PI-.7:.35;ST.tab=k;ST.sk=sk;styleList();};tb.append(b);}
  const L=stItems();L.forEach((i,n)=>{const it=STOCK[ST.tab][i],b=document.createElement('button'),c=document.createElement('canvas'),t=document.createElement('span'),s=document.createElement('small');b.type='button';b.dataset.i=i;c.width=168;c.height=150;t.textContent=it.n;b.append(c,t);if(WARM_AT[ST.tab])b.insertAdjacentHTML('beforeend',warmPips(garmentW(ST.tab,i)));b.append(s);b.onclick=()=>stylePick(i);g.append(b);ST.jobs.push({c,k:ST.tab,i});});
  menu=L.map(i=>({act:()=>stylePick(i)}));g.scrollTop=0;styleMark();}
function styleMark(){const s=LOOKS_[ST.tab],cap=ST.tab;for(const b of $('stGrid').children){const i=+b.dataset.i,o=owns(cap,i),worn=LOOK[s]===i,it=STOCK[cap][i];b.classList.toggle('own',o);b.classList.toggle('worn',worn);b.classList.toggle('try',ST.look[s]===i&&!worn);b.lastChild.textContent=worn?'On now':!it.p?'Free':o?'Yours':'£'+it.p;}
  $('stCash').textContent='£'+Math.floor(P.cash);const bill=stBill(),sum=bill.reduce((a,b)=>a+b.it.p,0),it=STOCK[cap][ST.look[s]],say=$('stSay'),buy=$('stBuy');say.innerHTML='';const h=document.createElement('b'),d=document.createElement('span');const many=bill.length>1||bill.length&&bill[0].k!==cap;h.textContent=many?bill.map(b=>b.it.n).join(', '):it.n;d.textContent=many?'On you now. Not paid for yet':it.say||it.d||'';say.append(h,d);if(WARM_AT[cap]){const q=document.createElement('div');q.innerHTML='Warmth of the lot '+warmPips(Math.round(dressW(ST.look)*2)/2);say.append(q);}
  buy.hidden=!bill.length;buy.disabled=P.cash<sum;buy.textContent=P.cash<sum?'£'+sum+': not enough cash':(/barber/.test(ST.shop)?'Go on then, £':'Buy, £')+sum;}
function stylePick(i){const k=ST.tab,s=LOOKS_[k];ST.look=ST.look.slice();ST.look[s]=i;
  /* trousers or a skirt instead of a dress: back to a jacket, or you wouldn't see them */
  if(k==='trousers'&&JACKETS[ST.look[1]].dress){ST.look[1]=0;LOOK=LOOK.slice();LOOK[1]=0;}
  /* no use choosing hair you can't see */
  if((k==='cut'||k==='hue')&&ST.look[8]){ST.look[8]=0;LOOK=LOOK.slice();LOOK[8]=0;}
  if(owns(k,i)){LOOK=LOOK.slice();LOOK[s]=i;saveStyle();}styleMark();}
function styleBuy(){const bill=stBill(),sum=bill.reduce((a,b)=>a+b.it.p,0);if(!bill.length||P.cash<sum)return;P.cash-=sum;LOOK=LOOK.slice();
  for(const b of bill){OWN[b.k].add(b.i);LOOK[LOOKS_[b.k]]=b.i;ledger(SHOPFRONT[ST.shop].by+': '+b.it.n.toLowerCase(),-b.it.p);}saveStyle();note('Bank','£'+sum+' · '+bill.map(b=>b.it.n).join(', '));sfx('step-wood',.5);styleMark();}
/* every frame, from updateMyself */
/* one picture of one thing. Clothes are shown on a dummy of your own shape in plain riding gear, so that a picture's good whatever else you've got on;
   hair, beards and hats on your own head. They're remembered in this browser too, until there's an update (stShelf) */
const stPlain=k=>/^(jacket|trousers|gloves|helmet|scarf|pack)$/.test(k);
function stThumb(R,jb){const k=jb.k,o=ST.look;let l=o.slice();if(stPlain(k)){l=[o[0],0,0,0,0,0,0,0,0,0,0,0,o[12],0,o[14],0];if(k==='scarf'||k==='pack')l[1]=0;}l[LOOKS_[k]]=jb.i;if(k==='cut'||k==='hue')l[8]=0;if(k==='cap')l[10]=0;
  const id=stPlain(k)?k+[l[0],l[12],l[14],jb.i,k==='jacket'||k==='pack'||k==='helmet'?COOP.col:0].join():k+[l[0],...l.slice(5),jb.i,COOP.col].join();let pic=ST.T.get(id);
  if(!pic){const T=R.dummy||(R.dummy=(()=>{const kit=courierKit(l,BIKECOLS[COOP.col][1],false,ST.H),c=makeCourier({kit});c.back=false;R.root.add(c.g);return{c,key:'',cloth:''};})());
    const w=l.join()+COOP.col;if(T.key!==w){const old=T.c.kit;dressCourier(T.c,courierKit(l,BIKECOLS[COOP.col][1],false,ST.H));old.dispose();T.key=w;}
    R.c.g.visible=false;T.c.g.visible=true;R.r.setPixelRatio(1);R.r.setSize(168,150,false);styleDraw({...R,c:T.c},k,k==='gloves'?1.35:k==='trousers'?0:k==='pack'?Math.PI-.55:.45,168,150,true);T.c.g.visible=false;R.c.g.visible=true;
    pic=document.createElement('canvas');pic.width=168;pic.height=150;pic.getContext('2d').drawImage(R.r.domElement,0,0,168,150);if(ST.T.size>700)ST.T.clear();ST.T.set(id,pic);if(stPlain(k))stShelf(id,pic);}
  jb.c.getContext('2d').drawImage(pic,0,0);}
/* the pictures from last time. VER: put it up if the clothes have been changed to look different */
const STP={VER:2,db:null,ok:false};
{let r=null;try{r=indexedDB.open('lm-wardrobe',1);}catch(_){}if(r){r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onerror=()=>{};r.onsuccess=()=>{const d=STP.db=r.result,tag=STP.VER+'/'+LOOK_N.join(),s=d.transaction('p').objectStore('p'),q=s.get('tag');q.onsuccess=()=>{
  if(q.result!==tag){const w=d.transaction('p','readwrite').objectStore('p');w.clear();w.put(tag,'tag');STP.ok=true;return;}
  STP.ok=true;const ks=d.transaction('p').objectStore('p').openCursor();ks.onsuccess=()=>{const c=ks.result;if(!c)return;if(c.key!=='tag'&&c.value instanceof Blob){const id=c.key;createImageBitmap(c.value).then(b=>{if(!ST.T.has(id))ST.T.set(id,b);}).catch(()=>{});}c.continue();};};};}}
function stShelf(id,pic){if(!STP.ok)return;pic.toBlob(b=>{if(b)try{STP.db.transaction('p','readwrite').objectStore('p').put(b,id);}catch(_){}},'image/webp',.9);}
function styleTick(dt){mallTick();if(!ST.on)return;if(!boardOpen){styleShut();return;}
  const R=styleRig(),v=$('stView'),w=v.clientWidth,h=v.clientHeight;if(!w||!h)return;
  /* pictures of the goods: the ones you can see first, as many as there's time for, and kept (stThumb) */
  if(ST.jobs.length){const t0=performance.now(),g=$('stGrid').getBoundingClientRect();do{let n=ST.jobs.findIndex(q=>{const r=q.c.getBoundingClientRect();return r.bottom>g.top&&r.top<g.bottom;});const jb=ST.jobs.splice(Math.max(0,n),1)[0];stThumb(R,jb);}while(ST.jobs.length&&performance.now()-t0<9);}
  const pr=Math.min(devicePixelRatio||1,1.5);R.r.setPixelRatio(pr);R.r.setSize(w,h,false);styleDress(R,ST.look);
  if(ST.goal!==undefined){ST.yaw+=(ST.goal-ST.yaw)*Math.min(1,dt*7);}else if(ST.spin)ST.yaw+=dt*.45;styleDraw(R,ST.tab,ST.yaw,w,h);}

/* ---- the wardrobe in your hotel room ---- */
const wardrobeSpot=(lx,lz)=>{const o=HROOMS[(P.room||1)-1],d=(o.zh-lz)*o.q;return!!P.room&&Math.abs(lx-o.s*2.35)<.95&&d>.3&&d<1.75;};
