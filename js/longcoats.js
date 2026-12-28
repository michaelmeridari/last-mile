/* ---------- long coats ----------
   A few from every country, and a white one of the terracotta maxi. Each is a jacket (JACKETS, style.js) with a tail: that's the part below
   the waist, and it's the same cloth as a skirt (skirts.js), so it swings, lies over a saddle and folds when you sit. It's split up the front,
   which is painted as a gap in the picture. A skirt that's longer than the coat is left as it is and the coat stops at the waist (tailOf).
   lcJackets(J) comes last of all in JACKETS and LC_SKIRTS last in TROUSERS: looks are saved as places in those lists.
     tail  L how long from the hip, R how wide at the hem, split: where the front opens, 0..1 of the way down, gap: how wide it gets, 0..1 of the way round
           p(g,w,h,S,P): what's on it, over the plain cloth. btn: buttons down to the split, their colour */
const LCN={n:0};
const lcTail=(o)=>{const k='lc'+(LCN.n++),S={fu:1.16,nf:8,st:.55,split:.16,gap:.055,coat:1,...o,k};
  SKPAINT[k]=(g,w,h,S)=>{const P=SKPAINT,m=w/2,e=skCss(S.c,.55),y0=S.split*h;P.cloth(g,w,h,S.c,S.gr||.05);if(S.p)S.p(g,w,h,S,P);
    /* side seams, a vent up the back, pockets with flaps, the hem turned up */
    for(const x of[w*.25,w*.75]){P.shade(g,x-6,0,6,h,0,.20,1);P.stitch(g,[[x+1,0],[x+1,h]],e,1.4,[]);}if(S.vent!==0){P.shade(g,0,h*.42,12,h*.58,.5,0,1);P.shade(g,w-12,h*.42,12,h*.58,0,.4,1);}
    if(S.flap!==0)for(const s of[-1,1]){const x=m+s*172;g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x-49,h*.10+5,98,30);g.fillStyle=skCss(S.fl||S.c,S.fl?1:1.07);g.fillRect(x-48,h*.10,96,28);P.stitch(g,[[x-44,h*.10+24],[x+44,h*.10+24]],e,1.5);}
    P.shade(g,0,h-9,w,9,0,.30);
    /* one front over the other as far as the split, and then it opens */
    P.shade(g,m+26,0,13,y0+20,.42,0,1);P.stitch(g,[[m+22,0],[m+22,y0]],e,1.6);
    if(S.btn)for(let y=26;y<y0-8;y+=58){g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.arc(m+1,y+2,8,0,6.3);g.fill();g.fillStyle=skCss(S.btn);g.beginPath();g.arc(m,y,7,0,6.3);g.fill();g.fillStyle='rgba(0,0,0,.45)';g.fillRect(m-3,y-1,2,2);g.fillRect(m+1,y-1,2,2);}
    const G=S.gap*w,edge=s=>{const l=[];for(let y=y0;y<=h+2;y+=6)l.push([m+s*(2+G*Math.pow((y-y0)/(h-y0),.8)),y]);return l;},a=edge(-1),b=edge(1);
    for(const[L,s]of[[a,-1],[b,1]]){if(S.trim){g.strokeStyle=skCss(S.trim);g.lineWidth=S.tw||15;g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0]+s*6,p[1]):g.moveTo(p[0]+s*6,p[1]));g.stroke();}P.stitch(g,L.map(([x,y])=>[x+s*(S.trim?20:9),y]),e,1.6,S.trim?[]:undefined);}
    g.save();g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.beginPath();g.moveTo(m,y0-4);b.forEach(p=>g.lineTo(p[0],p[1]));a.slice().reverse().forEach(p=>g.lineTo(p[0],p[1]));g.closePath();g.fill();g.restore();};
  return S;};
/* what's on your legs: what a dress brings with it, if you're in one, or else your trousers or skirt */
const trOf=look=>{const J=JACKETS[look[1]];return J&&J.dress?J.legs:TROUSERS[look[2]];};
/* what hangs below the waist: the coat's tail, unless there's a longer skirt under it */
const tailOf=look=>{const Q=trOf(look),S=Q&&Q.skirt,J=JACKETS[look[1]],t=J&&!J.dress&&J.tail;return t&&!(S&&S.L>t.L+.02)?t:S;};
/* patterns */
const LCP={
  herring(c){return(g,w,h)=>{g.fillStyle=skTile(g,16,16,q=>{q.strokeStyle=c;q.lineWidth=1.6;for(const y of[-8,-4,0,4,8,12,16]){q.beginPath();q.moveTo(0,y);q.lineTo(8,y+6);q.lineTo(16,y);q.stroke();}});g.fillRect(0,0,w,h);};},
  hem(L){return(g,w,h,S,P)=>{for(const[y,l,c]of L){g.fillStyle=c;g.fillRect(0,h-y,w,l);}};},
  zig(y,H,n,c,l){return(g,w,h)=>{g.strokeStyle=c;g.lineWidth=l;g.lineJoin='miter';g.beginPath();for(let i=0;i<=n*2;i++){const x=i*w/n/2;i?g.lineTo(x,h-y-(i%2?H:0)):g.moveTo(x,h-y);}g.stroke();};},
  many(...L){return(...a)=>L.forEach(f=>f(...a));}};
/* ---- dresses: a jacket with a whole skirt for a tail, no split, and stockings or bare legs to go under it. They have a tab of their own.
   paint: whose picture it is (SKPAINT). legs: a colour for woolly tights, or nothing for bare ones */
function lcDresses(J){const C=stC,U=(v,A,n)=>{const u=(A+9.42478)/6.28319*n,j=Math.floor(v/.034),i=u+(j%2)*.5;return[(i%1)-.5,((v/.034)%1)-.5,j,Math.floor(i)];},
    dots=(c,c2,n,r)=>(v,A)=>{const[x,y,j,i]=U(v+1,A,n),d=Math.hypot(x*1.1,y);return d<r?c:c2&&d<r*2.1&&Math.cos(Math.atan2(y,x)*5)>.2?c2:null;},ty=stStepsS(-.03,.43,.0085),ts=stStepsS(0,.54,.0085),
    dress=(n,p,d,c,o,S,legs)=>{const k=c.clone().multiplyScalar(.80),q='dr'+(LCN.n++),pr=o.pr;SKPAINT[q]=SKPAINT[S.paint];const tail={st:.3,...S,k:q,c:S.c||c},sh=legs||c;
      J(n,p,d,{b:c,k,r:k,hem:S.band||k,z:'none',pk:'none',col:'stand',c:[k,c],elbow:0,seam:0,...(pr?{nt:72,sg:36,ty,ts,t:(x,y,z,A)=>pr(y,A),s:(t,x,z,A)=>pr(t,A*.5)}:{}),...o,dress:1,tail,
        legs:{n:'',b:sh,d:sh,belt:tail.c,fat:.90,f:legs?undefined:t=>t<.27?c:C_SKIN,ts:[.16,.27],skirt:tail,...(o.esp?{esp:o.esp}:{})}});},san=[C(.36,.20,.11),C(.46,.27,.14)],espW=[C(.74,.60,.38),C(.88,.86,.80)];
  /* Aldmoor */
  dress('Tea dress',68,'Small flowers, long sleeves, and room for cake',C(.16,.24,.40),{w:2,pr:dots(C(.91,.70,.30),C(.95,.90,.80),22,.17),col:'fold',c:[C(.93,.90,.82),C(.16,.24,.40)],r:C(.93,.90,.82)},{paint:'tiers',L:.70,R:.300,fu:1.36,nf:12,tier:[.24,.47]},C(.11,.12,.15));
  dress('Cord pinafore',62,'Over a cream jumper. The jumper\'s included, and it\'s not coming off',C(.70,.47,.17),{w:3,s:()=>C(.90,.86,.77),r:C(.84,.79,.68),c:[C(.90,.86,.77),C(.90,.86,.77)],ty:stStepsS(.20,.43,.012),nt:64,t:(x,y,z)=>y>.27&&(Math.abs(Math.abs(x)-.085)>.022||y>.41)?C(.90,.86,.77):null},{paint:'cord',L:.58,R:.258,fu:1.10,nf:7,st:.7},C(.235,.10,.095));
  dress('Little black dress',95,'Goes with everything. Goes everywhere. Has been to some places twice',C(.065,.062,.072),{w:2,r:C(.13,.125,.14),c:[C(.13,.125,.14),C(.065,.062,.072)]},{paint:'lcplain',L:.56,R:.272,fu:1.22,nf:10,sp:.05,sh:14},C(.045,.043,.050));
  /* Norvale */
  dress('Midwinter felt dress',125,'Warm as a stove and twice as pretty',C(.17,.24,.21),{w:5,nv:'ok',col:'knit',r:C(.78,.23,.20),c:[C(.78,.23,.20),C(.17,.24,.21)],ty:[.335,.352],t:(x,y)=>y>=.335&&y<.352?C(.95,.91,.84):null,ts:[.47,.49],s:t=>t>=.47&&t<.49?C(.95,.91,.84):null},{paint:'felt',L:.68,R:.295,fu:1.18,nf:9,st:.6},C(.32,.30,.29));
  dress('First snow dress',118,'It starts at the collar and settles at the hem',C(.12,.21,.40),{w:4,nv:'ok',col:'knit',pr:(v,A)=>v>.10?dots(C(.96,.97,1),null,26,.15)(v,A):null,r:C(.92,.94,.97),c:[C(.92,.94,.97),C(.12,.21,.40)]},{paint:'snow',L:.72,R:.305,fu:1.28,nf:10,st:.4,c:C(.14,.24,.44)},C(.80,.82,.86));
  /* Dalmalio */
  dress('Lemon grove dress',72,'Bring a hat. The bees will find you anyway',C(.93,.94,.90),{w:1,nv:'m',pr:dots(C(.96,.80,.22),C(.42,.60,.32),18,.21),r:C(.29,.56,.75),c:[C(.29,.56,.75),C(.93,.94,.90)],esp:espW},{paint:'lemon',L:.68,R:.330,fu:1.42,nf:12,st:0,band:C(.29,.56,.75)});
  dress('Sea foam dress',84,'White on white, lace on lace. Ice cream at your own risk',C(.955,.95,.93),{w:1,nv:'m',r:C(1,1,1),c:[C(1,1,1),C(.955,.95,.93)],hem:C(.955,.95,.93),esp:espW},{paint:'terraw',L:.80,R:.350,fu:1.46,nf:14,st:.1,tier:[.25,.51],cr:'#ffffff',ln:'120,130,140',gems:['#9db8c4','#d8c79c']});
  dress('Harbour evening dress',130,'For a table outside, after nine, with somebody worth it',C(.10,.20,.33),{w:1,nv:'m',r:C(.80,.62,.28),c:[C(.80,.62,.28),C(.10,.20,.33)],hem:C(.80,.62,.28),esp:espW},{paint:'lcplain',L:.78,R:.315,fu:1.40,nf:11,st:.1,sp:.24,sh:28,edge:'#cc9e47'});
  /* Tortanya */
  dress('Sunset dress',66,'Spin round in it. There\'s more of it than you think',C(.78,.28,.14),{w:1,nv:'t',pr:(v,A)=>v>.30?dots(C(.93,.72,.22),null,24,.20)(v,A):null,r:C(.93,.72,.22),c:[C(.93,.72,.22),C(.78,.28,.14)],esp:san},{paint:'thsun',L:.68,R:.350,fu:1.46,nf:13,st:.1});
  dress('Weaver\'s dress',78,'Tamsi made the first one for herself, and then people asked',C(.10,.42,.41),{w:1,nv:'t',ty:[.30,.316,.332,.348],t:(x,y)=>y>=.30&&y<.316?C(.86,.60,.16):y>=.316&&y<.332?C(.93,.88,.74):y>=.332&&y<.348?C(.78,.27,.17):null,ts:[.44,.46,.48,.50],s:t=>t>=.44&&t<.46?C(.86,.60,.16):t>=.46&&t<.48?C(.93,.88,.74):t>=.48&&t<.50?C(.78,.27,.17):null,r:C(.17,.25,.56),c:[C(.17,.25,.56),C(.10,.42,.41)],esp:san},{paint:'thweave',L:.74,R:.290,fu:1.20,nf:9,st:.3});
  /* Altanuur */
  dress('Plateau feast dress',98,'Red for luck, gold for show, wool for the wind',C(.62,.11,.10),{w:4,nv:'g',r:C(.85,.62,.20),c:[C(.85,.62,.20),C(.62,.11,.10)],ty:[.0,.05,.335,.355],t:(x,y)=>y>=0&&y<.05||y>=.335&&y<.355?C(.85,.62,.20):null},{paint:'lcplain',L:.74,R:.320,fu:1.32,nf:11,st:.35,edge:'#d9a13a',zig:'#f0dca0'},C(.20,.14,.10));
  /* Yunhai */
  dress('Plum silk dress',110,'Twenty eight pleats and a collar that sits up straight',C(.34,.16,.27),{w:2,nv:'y',col:'stand',z:'none',tog:C(.82,.64,.30),r:C(.82,.64,.30),c:[C(.82,.64,.30),C(.34,.16,.27)]},{paint:'ykplum',L:.72,R:.290,fu:1.34,nf:14,st:.25,sp:.2,sh:26},C(.24,.22,.22));
  dress('River dress',120,'The whole Manhe, from the collar to the sea',C(.84,.86,.82),{w:2,nv:'y',col:'stand',r:C(.56,.12,.13),c:[C(.56,.12,.13),C(.84,.86,.82)],hem:C(.56,.12,.13)},{paint:'ykriver',L:.80,R:.305,fu:1.30,nf:11,st:.2},C(.24,.22,.22));}
/* ---- for swimming in (swim.js). bare: which of a jacket's colours are your own skin. Trunks go with the bare top; a swimsuit is a dress without a skirt ---- */
function lcSwim(J){const C=stC,sk=()=>C_SKIN,plain={z:'none',pk:'none',col:'none',elbow:0,seam:0,m:C(.5,.5,.5),skin:1};
  J('Bare chest',0,'Free. It came with you',{w:0,nv:'am',b:C(.86,.64,.50),k:C(.86,.64,.50),...plain,own:1,bare:['b','k','r','hem','c'],nt:48,ty:[.055,.075,.30,.315],t:(x,y,z,A)=>{const n=C_SKIN;if(z<0&&Math.abs(x)<.010&&y>.055&&y<.075)return n.clone().multiplyScalar(.70);if(z<0&&y>.30&&y<.312&&Math.abs(Math.abs(x)-.080)<.009)return n.clone().multiply(new THREE.Color(.80,.62,.60));return null;}});
  const suit=(n,p,d,c,c2,o,legs)=>J(n,p,d,{w:0,nv:'am',b:c,k:c2,...plain,dress:1,swim:1,bare:o.sleeve?['c']:['r','c'],hem:c,...(o.sleeve?{r:c2}:{}),nt:60,ty:stStepsS(-.03,.43,.0125),ts:o.sleeve?[.12,.15]:[],
    t:(x,y,z,A)=>{const a=Math.abs(x),top=o.sleeve?.43:z<0?.315-.030*Math.cos(Math.min(1,a/.10)*1.57):.27;if(y>top&&!(Math.abs(a-.080)<.019))return C_SKIN;if(!o.sleeve&&y>top-.018&&Math.abs(a-.080)>=.019)return c2;return o.pr?o.pr(y,A,x,z):null;},s:o.sleeve?(t=>t>.12&&t<.15?c2:null):sk,
    legs:{n:'',b:c,d:c,belt:c,fat:.90,ts:[.02,.10,legs],f:t=>t<legs?null:C_SKIN,bareFeet:1,...(o.skirt?{skirt:o.skirt}:{})},...(o.skirt?{tail:o.skirt}:{})});
  suit('Harbour stripe swimsuit',34,'Navy, with one white stripe for speed',C(.09,.15,.30),C(.93,.92,.88),{pr:y=>y>.150&&y<.175?C(.93,.92,.88):null},.145);
  suit('Lido swimsuit',36,'Red, classic, and good at lengths',C(.74,.13,.13),C(.93,.92,.88),{},.145);
  suit('Lemon swimsuit',38,'Easy to spot from the shore, which is the point',C(.93,.94,.90),C(.29,.56,.75),{pr:(y,A)=>{const u=(A+9.42478)/6.28319*16,v=(y+1)/.045,j=Math.floor(v),i=u+(j%2)*.5,d=Math.hypot(((i%1)-.5)*1.2,(v%1)-.5);return d<.26?C(.96,.80,.22):null;}},.145);
  suit('Long-sleeved surf suit',48,'For cold water and hot sun, which is most of it',C(.10,.36,.42),C(.95,.62,.26),{sleeve:1,pr:y=>y>.205&&y<.235?C(.95,.62,.26):null},.24);
  {const c=C(.12,.42,.52),q='dr'+(LCN.n++);SKPAINT[q]=(g,w,h,S)=>{SKPAINT.lcplain(g,w,h,S);};suit('Skirted swimsuit',44,'Teal, with a skirt that floats up and makes you look like a jellyfish',c,C(.93,.92,.88),{skirt:{k:q,L:.24,R:.250,fu:1.30,nf:10,st:.1,c,edge:'#f0ece0'}},.145);}}
/* and a plain dark top to go with it, for her */
function lcHers(J){const c=stC(.105,.105,.130),e=stC(.20,.20,.24);return{...J,nt:60,ty:stStepsS(.17,.43,.0095),t:(x,y,z,A)=>{const a=Math.abs(x),F=z<0,top=F?.332-.034*Math.cos(Math.min(1,a/.10)*1.57):.268,lo=F?.196:.214;if(y<lo)return null;if(y<lo+.019)return e;if(y<top)return c;return Math.abs(a-.080)<.0165?c:null;}};}
/* swimming shorts */
const LC_TRUNKS=()=>{const C=stC,t=(n,p,d,b,o)=>({n,p,say:d,w:0,nv:'am',b,d:b.clone().multiplyScalar(.8),fat:1.10,wide:.0022,belt:o.belt||C(.92,.91,.87),swim:1,bareFeet:1,...o,ts:[.24,.265,...(o.ts||[])],f:q=>q>.265?C_SKIN:q>.24?o.hem||null:o.pr?o.pr(q):null});return[
  t('Navy swim shorts',24,'Two white stripes down the hem. Dry by lunchtime',C(.10,.17,.33),{hem:C(.92,.91,.87)}),
  t('Sunset swim shorts',28,'Orange at the top, pink at the bottom, you in the middle',C(.93,.50,.18),{hem:C(.86,.26,.40),belt:C(.30,.12,.30),ts:[.10,.17],pr:q=>q>.17?C(.90,.36,.32):q>.10?C(.93,.43,.24):null}),
  t('Hoop swim shorts',26,'Your grandad\'s, or the same shop anyway',C(.92,.91,.87),{hem:C(.62,.13,.13),belt:C(.62,.13,.13),ts:stStepsS(-.05,.24,.028),pr:q=>Math.floor((q+1)/.028)%2?C(.62,.13,.13):null})];};
/* plain cloth that hangs well, with a line or two along the bottom if it's asked for */
SKPAINT.lcplain=(g,w,h,S)=>{const P=SKPAINT;P.cloth(g,w,h,S.c,.03);const r=mulberry(14);P.gather(g,w,0,40,r);if(S.edge){g.fillStyle=S.edge;g.fillRect(0,h-26,w,7);g.fillRect(0,h-12,w,4);}if(S.zig)LCP.zig(34,18,30,S.zig,3)(g,w,h);P.shade(g,0,h-7,w,7,0,.25);};
function lcJackets(J){const C=stC,X=v=>'rgb('+v.map(q=>Math.round(q*255)).join(',')+')',brass=C(.72,.56,.26),horn=C(.22,.15,.09),coat=(n,p,d,c,o,t)=>{const k=c.clone().multiplyScalar(.72);J(n,p,d,{b:c,k,r:k,hem:c,z:'btn',m:horn,pl:c,pk:'flap',pf:k,pc:c,col:'fold',c:[c,k],seam:k,elbow:0,...o,tail:lcTail({c,btn:o.m||horn,...t})});};
  /* Aldmoor */
  coat('Camel overcoat',165,'For people who are expected somewhere',C(.64,.46,.28),{w:4,m:horn},{L:.62,R:.262});
  coat('Drover\'s waxcoat',150,'Keeps off the rain and most small talk',C(.225,.205,.135),{w:4,m:brass,c:[C(.34,.20,.10),C(.34,.20,.10)],pk:'four'},{L:.72,R:.300,fu:1.22,split:.06,gap:.075,sp:.16,sh:22,gr:.03});
  {const h=C(.36,.37,.40),t=(x,y,z,A)=>Math.abs(((A+9.4248)*6.4+(Math.floor(y*90)%2?.16:0))%1-.5)<.13?C(.27,.28,.31):null;coat('Herringbone greatcoat',190,'It was somebody\'s uncle\'s. He\'d like it back',h,{w:5,m:C(.12,.12,.13),nt:64,t},{L:.66,R:.275,p:LCP.herring('rgba(20,22,28,.42)')});}
  /* Norvale */
  coat('Long loden',185,'Like the short one, but it\'s thought about it',C(.15,.225,.165),{w:5,nv:'o',m:C(.76,.77,.79),pl:C(.62,.13,.11),c:[C(.105,.16,.12),C(.62,.13,.11)],seam:C(.62,.13,.11),yoke:C(.62,.13,.11)},{L:.68,R:.280,trim:C(.62,.13,.11),tw:9});
  coat('Midnight braid coat',210,'Silver braid, done by hand, by lamplight, by somebody\'s aunt',C(.085,.115,.215),{w:5,nv:'o',m:C(.78,.80,.84),col:'fleece',c:[FUR_CR,FUR_CR],fcuff:FUR_CR,flc:FUR_CR},{L:.70,R:.295,fu:1.24,flap:0,p:LCP.many(LCP.hem([[40,5,'#c9ced8'],[72,3,'#c9ced8']]),LCP.zig(46,20,30,'#c9ced8',3))});
  coat('Long down coat',240,'A sleeping bag with a job',C(.40,.12,.16),{w:6,nv:'os',z:'zip',m:C(.80,.81,.82),puff:.017,pk:'none',col:'hood',k:C(.16,.15,.18),r:C(.16,.15,.18)},{L:.64,R:.272,fu:1.0,nf:0,st:1,quilt:.080,puff:.0125,flap:0,vent:0,btn:0,split:.45,gap:.030,p:(g,w,h,S,P)=>{const n=S.L/S.quilt;for(let j=1;j<=n;j++){const y=j/n*h;P.shade(g,0,y-12,w,12,0,.40);P.shade(g,0,y,w,12,.40,0);}}});
  /* Dalmalio */
  coat('Linen duster',95,'Long, loose, and already creased for you',C(.84,.79,.66),{w:1,nv:'m',m:C(.55,.42,.28)},{L:.72,R:.300,fu:1.26,st:.25,split:.05,gap:.090});
  coat('Harbour trench',130,'Fourteen pockets\' worth of mystery. Two pockets',C(.62,.53,.38),{w:2,nv:'m',m:C(.30,.20,.12),ep:1,yoke:C(.50,.42,.29),ty:[.075,.115],t:(x,y)=>y>=.075&&y<.115?C(.42,.33,.21):null},{L:.60,R:.270});
  coat('Opera coat',170,'Dark wine velvet. Sit near the front',C(.27,.055,.105),{w:3,nv:'m',m:brass,c:[C(.10,.03,.05),C(.10,.03,.05)]},{L:.76,R:.310,fu:1.30,st:.35,flap:0,sp:.20,sh:16,trim:C(.62,.46,.20),tw:7});
  /* Tortanya */
  coat('Long dust coat',85,'Half of it was a different colour this morning',C(.66,.55,.37),{w:1,nv:'t',m:C(.34,.22,.12),pk:'four'},{L:.70,R:.295,fu:1.22,st:.3,split:.05,gap:.085});
  {const o=C(.76,.36,.12);coat('Sunrise loom coat',140,'Nine colours. The tenth was the weaver\'s own business',o,{w:2,nv:'t',z:'none',pk:'none',col:'stand',ty:[.10,.13,.16,.19],t:(x,y)=>y>=.10&&y<.13?C(.93,.74,.24):y>=.13&&y<.16?C(.12,.36,.38):y>=.16&&y<.19?C(.92,.86,.70):null},{L:.68,R:.290,fu:1.22,flap:0,btn:0,split:.02,gap:.06,trim:C(.12,.36,.38),p:LCP.many(LCP.hem([[130,16,'#ecbc3c'],[112,18,'#1f5c60'],[60,42,'#ebdbb2'],[16,16,'#8a2c2a']]),LCP.zig(66,30,26,'#8a2c2a',6),LCP.zig(150,18,40,'#ebdbb2',4))});}
  coat('Indigo stitch coat',125,'Every line sewn by hand. Some of them were sewn twice',C(.10,.15,.33),{w:2,nv:'t',z:'none',pk:'none',col:'stand',c:[C(.86,.84,.78),C(.10,.15,.33)]},{L:.66,R:.285,flap:0,btn:0,split:.02,gap:.05,trim:C(.86,.84,.78),tw:6,p:(g,w,h,S,P)=>{for(let y=20;y<h;y+=20)P.stitch(g,[[0,y],[w,y]],'rgba(236,232,220,.80)',2.2,[9,8]);}});
  /* Altanuur, with the herder's (altanuur.js), which has a tail of its own now */
  coat('Red felt riding coat',135,'You can be seen from the next valley, which is the idea',C(.58,.10,.09),{w:5,nv:'g',z:'none',pk:'none',col:'fleece',c:[FUR_BR,FUR_BR],fcuff:FUR_BR,flc:FUR_BR,ty:[.0,.055],t:(x,y)=>y>=.0&&y<.055?C(.85,.62,.20):null,seam:C(.85,.62,.20)},{L:.70,R:.310,fu:1.28,flap:0,btn:0,split:.05,gap:.085,trim:C(.85,.62,.20),tw:11,p:LCP.many(LCP.hem([[22,8,'#d9a13a']]),LCP.zig(34,24,24,'#d9a13a',4))});
  coat('Sky-blue festival coat',160,'For races, weddings, and arguing about races at weddings',C(.18,.42,.62),{w:4,nv:'g',z:'none',pk:'none',col:'stand',c:[C(.88,.72,.30),C(.18,.42,.62)],ty:[.0,.05],t:(x,y)=>y>=.0&&y<.05?C(.86,.40,.14):null,r:C(.88,.72,.30)},{L:.72,R:.305,fu:1.28,sp:.22,sh:26,flap:0,btn:0,split:.05,gap:.080,trim:C(.88,.72,.30),p:(g,w,h,S,P)=>{for(let j=0;j<4;j++)for(let i=0;i<14;i++){const x=(i+(j&1)*.5+.25)*w/14,y=(j+.5)*h/4.6;g.strokeStyle='rgba(232,206,120,.75)';g.lineWidth=3;g.beginPath();g.arc(x,y,15,0,6.3);g.stroke();P.petals(g,x,y,12,4,'rgba(232,206,120,.75)',.785,.34);}g.fillStyle='#e0b84c';g.fillRect(0,h-20,w,8);}});
  /* Yunhai */
  coat('Plum blossom coat',165,'Silk outside, sensible inside',C(.30,.08,.19),{w:3,nv:'y',m:brass,pk:'none',col:'stand',c:[C(.80,.62,.28),C(.30,.08,.19)],pl:C(.80,.62,.28)},{L:.74,R:.285,fu:1.16,sp:.26,sh:30,flap:0,btn:0,split:.10,gap:.05,trim:C(.80,.62,.28),tw:7,p:(g,w,h,S,P)=>{const r=mulberry(61);for(let b=0;b<6;b++){let x=(b+.3)*w/6,y=h,a=-1.4;g.strokeStyle='#1c0a10';for(let i=0;i<9;i++){const l=30-i*1.6,X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;g.lineWidth=7-i*.65;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();x=X;y=Y;a+=(r()-.5)*.9;for(let q=0;q<2;q++){const u=x+(r()-.5)*44,v=y+(r()-.5)*34;P.petals(g,u,v,9+r()*4,5,r()<.6?'#f3c3cf':'#ffffff',r()*6);g.fillStyle='#e0b84c';g.beginPath();g.arc(u,v,2.2,0,6.3);g.fill();}}}}});
  coat('Ink and cloud coat',175,'Mountains to the knee, weather above',C(.10,.105,.125),{w:4,nv:'y',m:C(.70,.72,.74),pk:'none',col:'stand',c:[C(.82,.83,.82),C(.10,.105,.125)]},{L:.76,R:.295,fu:1.20,flap:0,btn:0,split:.05,gap:.06,trim:C(.82,.83,.82),tw:6,p:(g,w,h)=>{for(const[y,H,n,c]of[[150,56,3,'rgba(150,160,170,.35)'],[95,52,4,'rgba(176,186,192,.50)'],[40,46,5,'rgba(214,220,222,.75)']]){g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=8){const t=x/w*6.28318;g.lineTo(x,h-y-H*.5*(Math.sin(t*n+y)*.6+Math.sin(t*n*2+y*2)*.4));}g.lineTo(w,h);g.closePath();g.fill();}}});
  coat('Jade quilted coat',150,'Warm in the way that tea is warm',C(.20,.39,.33),{w:5,nv:'y',z:'none',tog:C(.80,.62,.28),pk:'none',col:'stand',c:[C(.12,.26,.22),C(.80,.62,.28)]},{L:.64,R:.275,fu:1.06,nf:6,flap:0,btn:0,split:.12,gap:.045,p:(g,w,h,S,P)=>{for(let x=-h;x<w+h;x+=44){P.stitch(g,[[x,0],[x+h,h]],'rgba(10,30,24,.60)',2.4,[]);P.stitch(g,[[x,0],[x-h,h]],'rgba(10,30,24,.60)',2.4,[]);P.stitch(g,[[x+2,0],[x+h+2,h]],'rgba(190,226,206,.22)',1.6,[]);}}});
  lcDresses(J);lcSwim(J);}
/* the terracotta maxi's sister */
SKPAINT.terraw=SKPAINT.terra;
const LC_SKIRTS=()=>{const C=stC,w=C(.93,.92,.89);return[{n:'Sea foam maxi',p:44,d:'The terracotta one\'s sister. Never been near a tomato',w:1,nv:'m',b:w,f:t=>t<.27?w:C_SKIN,ts:[.27],skirt:{k:'terraw',L:.78,R:.345,fu:1.44,nf:14,st:.1,tier:[.25,.51],c:C(.955,.95,.93),cr:'#ffffff',ln:'120,130,140',gems:['#9db8c4','#d8c79c']}}].map(({n,p,d,...o})=>({n,p,say:d,fat:.90,d:o.b,belt:o.skirt.c,...o,ts:[.16,...o.ts]}));};
/* a coat on a hanger in a shop: the length of it, under the jacket the rail already draws. b's still set to the hanger's place */
function lcHang(b,J){const S=J.tail;if(!S)return;const n=28,m=12,D=skShrunk(S,n,m),K=new THREE.Color(),L=S.L*.92,W=v=>lerp(.180,.215,v);b.st(0);for(const s of[-1,1])for(let j=0;j<m;j++)for(let q=0;q<12;q++){const u0=q/12*2-1,u1=(q+1)/12*2-1,v0=j/m,v1=(j+1)/m,Z=(u,v)=>s*(.055+.02*v)*Math.sqrt(1-u*u*.92),i=(j*n+Math.min(n-1,Math.floor((s<0?.5+(u0+u1)/2*.25:((u0+u1)/2*-.25+1)%1)*n)))*4;if(D[i+3]<100)K.copy(J.k);else K.setRGB(D[i]/255,D[i+1]/255,D[i+2]/255);const A=[[u0*W(v1),-.51-v1*L,Z(u0,v1)],[u1*W(v1),-.51-v1*L,Z(u1,v1)],[u1*W(v0),-.51-v0*L,Z(u1,v0)],[u0*W(v0),-.51-v0*L,Z(u0,v0)]];s>0?b.quad(...A,K):b.quad(A[1],A[0],A[3],A[2],K);}}
