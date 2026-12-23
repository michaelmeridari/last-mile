/* ---------- clothes for the cold, sold in Norvale ----------
   Loaded before style.js, which adds these to the ends of its lists. nv says who sells a thing: o Firn & Fjell, k Purl & Ply,
   s Edge & Wedge (all in the Market Hall at Varnholt, nvmall.js), a Fettle & Thread at home as well. w is how warm it is, 0 to 5.
     garmentW(kind,i)   how warm one garment is       dressW(look)  the whole outfit, 0 to 5
     dressK()           what that does to getting cold: 1 for what you turned up in, about a fifth for the full works */
const winterFur=c=>{const a=new THREE.Color(...c);return(x,y,z)=>_wf.copy(a).multiplyScalar(.80+.42*vnoise(x*150+y*90,z*150-y*70));},_wf=new THREE.Color();
const FUR_CR=winterFur([.86,.80,.68]),FUR_BR=winterFur([.34,.24,.16]),FUR_GR=winterFur([.62,.60,.58]),FUR_WH=winterFur([.88,.87,.84]);
function winterJackets(J){const C=stC,in_=(v,a,b)=>v>=a&&v<b,steel=C(.52,.53,.55),wood=C(.50,.32,.17),cr=C(.88,.83,.71),red=C(.62,.11,.13),gold=C(.90,.70,.28);
  {const b=C(.07,.27,.31),k=C(.05,.19,.23),o=C(.86,.46,.14);
   J('Varnsee parka',160,'Longer than it looks, and lined all the way down',{w:5,nv:'o',b,k,r:k,hem:k,col:'hood',c:[b,o],pk:'four',pf:k,pc:b,pl:k,m:C(.72,.56,.26),z:'zip',fur:FUR_CR,yoke:k,elbow:k});}
  {const b=C(.52,.10,.14),au=C(.90,.72,.30),k=C(.16,.15,.18);
   J('Edelfirn down',190,'Goose down. The geese were consulted',{w:5,nv:'os',b,k,r:k,hem:k,pl:k,m:k,puff:.017,pk:'none',col:'hood',c:[b,k],ty:[.248,.310],t:(x,y)=>in_(y,.248,.310)?au:y>.310?k:null,s:t=>t<.062?k:null});}
  {const b=C(.64,.47,.27),k=C(.52,.37,.20);
   J('Duffel coat',120,'Four toggles and a hood you can hide in',{w:4,nv:'o',b,k,r:k,hem:k,z:'none',tog:wood,pk:'flap',pf:k,pc:b,col:'hood',c:[b,C(.36,.12,.12)],seam:k,yoke:k});}
  {const b=C(.40,.25,.145),k=C(.31,.185,.10);
   J('Shepherd\'s coat',175,'Sheepskin, right way in',{w:5,nv:'o',b,k,r:cr,hem:cr,pl:cr,z:'btn',m:C(.22,.13,.08),pk:'slant',col:'fleece',c:[cr,cr],seam:k,elbow:k,fcuff:FUR_CR,flc:FUR_CR});}
  {const w=C(.88,.89,.90),n=C(.09,.20,.46),r=C(.78,.13,.14),lt=C(.28,.56,.80);
   J('Slalom jacket',150,'For going downhill on purpose',{w:4,nv:'s',b:w,k:n,r:n,hem:n,c:[n,r],pl:n,pk:'slant',m:C(.86,.87,.88),nt:72,sg:30,ty:stStepsS(.02,.44,.013),ts:[.16,.19,.24,.27],
    t:(x,y,z,A)=>{const q=y+Math.abs(Math.abs(A)-1.571)*.115;return q>.395?n:q>.352?lt:q>.318?r:null;},s:t=>t<.16?n:in_(t,.16,.19)?lt:in_(t,.24,.27)?r:null});}
  {const b=C(.80,.17,.10),k=C(.115,.12,.14),y=C(.93,.77,.18);
   J('Mountain guide',210,'Look confident and people will follow you',{w:4,nv:'os',b,k,r:k,hem:k,c:[k,y],pl:y,pk:'flap',pf:k,pc:b,m:C(.80,.81,.82),ty:[.300],ts:[.09,.40],t:(x,y)=>y>.300?k:null,s:t=>t<.09||t>.40?k:null,elbow:k,badge:[C(.92,.92,.90),b],yoke:y});}
  {const b=C(.15,.225,.165),k=C(.105,.16,.12);
   J('Loden coat',140,'Green wool, silver buttons, red edges. Yodelling optional',{w:4,nv:'o',b,k,r:red,hem:k,z:'btn',m:C(.76,.77,.79),pl:red,pk:'four',pf:red,pc:b,col:'stand',c:[k,red],seam:red,yoke:red});}
  /* a jumper: snowflakes round the chest, dots above and below. One colour to a stitch, so it wants plenty of them */
  {const n=C(.10,.16,.30),S=[.150,.375],st=.0115,P_=['..x..x..','x..xx..x','.x.xx.x.','..xxxx..','xxx..xxx','..xxxx..','.x.xx.x.','x..xx..x','..x..x..'];
   const nord=(v,A,n0)=>{const i=Math.floor((A+9.42478)/6.28319*n0)%8,j=Math.floor((v-.235)/st);if(j>=0&&j<9)return P_[j][(i+8)%8]==='x'?cr:n;if(in_(v,.219,.2305)||in_(v,.343,.3545))return red;if(in_(v,.196,.2075)||in_(v,.366,.3775))return i%2?cr:n;return null;};
   J('Norvale jumper',85,'Knitted by somebody\'s actual grandmother',{w:3,nv:'k',b:n,k:C(.075,.12,.23),r:red,hem:red,z:'none',pk:'none',col:'roll',c:[n,n],elbow:0,nt:72,sg:32,ty:stStepsS(.194,.38,st).map(v=>v+.0025),ts:stStepsS(.10,.26,st),t:(x,y,z,A)=>nord(y-.002,A,72),s:(t,x,z,A)=>{const i=Math.floor((A+9.42478)/6.28319*32)%8;return in_(t,.122,.1335)||in_(t,.215,.2265)?red:in_(t,.145,.203)?(P_[2+Math.min(4,Math.floor((t-.145)/st))][(i+8)%8]==='x'?cr:null):null;}});}
  /* cables: every eight stitches the same rope, going over and under itself */
  {const g=C(.80,.77,.70),hi=C(.91,.885,.82),lo=C(.63,.59,.51),k=C(.70,.66,.58),st=.0125,R_=['.xx.xx.o','.xx.xx.o','..xxx..o','..xxx..o','.xx.xx.o','x.x.x.xo'];
   const cab=(v,A,n0)=>{const i=((Math.floor((A+9.42478)/6.28319*n0)%8)+8)%8,j=Math.floor((v+1)/st)%6,q=R_[j][i];return q==='x'?hi:q==='o'?lo:null;};
   J('Cable cardigan',70,'Cream, chunky, pockets for biscuits',{w:3,nv:'k',b:g,k,r:k,hem:k,z:'btn',m:C(.34,.21,.12),pl:k,pk:'flap',pc:k,pf:k,col:'roll',c:[g,g],elbow:0,nt:72,sg:32,ty:stStepsS(.0125,.43,st),ts:stStepsS(.0125,.53,st),t:(x,y,z,A)=>cab(y-.001,A,72),s:(t,x,z,A)=>cab(t-.001,A,32)});}}
function winterTrousers(T){const C=stC,in_=(v,a,b)=>v>=a&&v<b;return[
  T('Fleece-lined jeans',60,'Ordinary outside, a hug inside',{w:3,nv:'oa',b:C(.13,.17,.27),d:C(.70,.50,.28),wide:.0016,belt:C(.30,.18,.10),fat:1.03,ts:[.565],f:t=>t>.565?C(.84,.79,.68):null}),
  T('Quilted salopettes',130,'Down to the ankles, literally',{w:5,nv:'os',b:C(.12,.15,.24),d:C(.90,.70,.28),wide:.004,fat:1.12,ts:stStepsS(-.06,.62,.0145),sg:20,belt:C(.12,.15,.24),f:t=>((t+1)/.058)%1<.25?C(.075,.095,.16):null}),
  T('Piste salopettes',110,'Red, so they can find you',{w:4,nv:'s',b:C(.70,.12,.12),d:C(.90,.90,.90),wide:.020,fat:1.07,knee:C(.13,.13,.15),belt:C(.13,.13,.15),buckle:C(.80,.81,.82),ts:[.545],f:t=>t>.545?C(.13,.13,.15):null}),
  T('Loden breeches',95,'To the knee, then very good socks',{w:4,nv:'o',b:C(.26,.27,.20),d:C(.20,.21,.15),knee:C(.36,.23,.13),fat:1.04,belt:C(.30,.18,.10),buckle:C(.76,.77,.79),ts:[.475,.490,.505,.520],f:t=>t<.475?null:in_(t,.490,.505)||t<.475?C(.60,.13,.14):C(.82,.78,.68)}),
  T('Expedition trousers',140,'Black, windproof, more zips than sense',{w:4,nv:'o',b:C(.105,.11,.125),d:C(.86,.46,.14),wide:.0022,knee:C(.22,.23,.25),cargo:1,fat:1.06,belt:C(.22,.23,.25),buckle:C(.66,.67,.69)})];}
function winterGloves(G){const C=stC;return[
  G('Thermal gloves',28,'Thin, warm, and you can still find your keys',C(.17,.18,.21),C(.23,.24,.28),C(.22,.50,.72),{w:3,nv:'oa'}),
  G('Sheepskin mittens',55,'You will not find your keys',C(.52,.34,.18),C(.44,.28,.14),C(.86,.80,.68),{w:5,nv:'ok',mt:1,fur:FUR_CR}),
  G('Snowflake mittens',24,'Maroon wool, one snowflake each',C(.50,.10,.14),C(.86,.82,.72),C(.86,.82,.72),{w:4,nv:'k',mt:1,k:2,star:1}),
  G('Arctic gauntlets',75,'Up to the elbow and nothing gets in',C(.12,.12,.135),C(.20,.20,.22),C(.86,.46,.14),{w:5,nv:'os',gl:1}),
  G('Slalom gloves',48,'Padded where the poles go',C(.10,.21,.46),C(.86,.87,.88),C(.93,.77,.18),{w:4,nv:'s',gl:.55})];}
/* hats go in the same list as the courier's cap. bare: leaves your hair alone */
const WINTER_CAPS=[{n:'Bobble hat',p:18,w:3,nv:'k',k:'bob',d:'The bobble is load bearing'},{n:'Fisher beanie',p:15,w:2,nv:'k',k:'bean',d:'Navy, ribbed, no nonsense'},{n:'Trapper hat',p:45,w:5,nv:'ok',k:'trap',d:'Flaps down, conversation over'},
  {n:'Ear muffs',p:14,w:2,nv:'ks',k:'muff',bare:1,d:'What? Pardon?'},{n:'Earflap knit',p:24,w:4,nv:'k',k:'flap',d:'With plaits, in case yours aren\'t enough'},{n:'Valley hat',p:38,w:2,nv:'o',k:'felt',d:'Green felt and a feather. Worn at an angle'}];
const SCARVES=[{n:'No scarf',p:0,w:0},{n:'Red muffler',p:14,w:3,nv:'k',c:[.70,.12,.12],d:'Soft, plain, very red'},{n:'Valley stripes',p:18,w:3,nv:'k',c:[.48,.10,.14],c2:[.90,.72,.30],st:7,d:'Maroon and yellow, like the flag'},{n:'Snood',p:16,w:3,nv:'ko',c:[.20,.23,.28],snood:1,d:'A scarf with the ends taken away'},
  {n:'Very long scarf',p:26,w:5,nv:'k',c:[.72,.36,.14],c2:[.20,.38,.36],c3:[.84,.72,.42],st:9,long:1,d:'Mind it doesn\'t go in the wheel'},{n:'Cable scarf',p:22,w:4,nv:'k',c:[.84,.80,.71],cable:1,d:'Cream, thick, slightly smug'},{n:'Neckerchief',p:8,w:1,nv:'o',c:[.16,.28,.52],kerch:1,d:'More of a gesture'}];
/* ---- how warm ---- */
const OLDW={jacket:[2,2,2,1,3,2,2,2,2,2,4,1,2,2],trousers:[2,1,2,1,2,3,2],gloves:[2,2,2,2,0,3],cap:[0,1]},WARM_AT={jacket:.42,trousers:.20,gloves:.16,cap:.11,scarf:.11};
const garmentW=(k,i)=>{const q=STOCK[k]&&STOCK[k][i];return q?q.w??(OLDW[k]||[])[i]??0:0;};
const dressW=l=>{let s=0;for(const k in WARM_AT)s+=garmentW(k,l[LOOKS_[k]]||0)*WARM_AT[k];return s;};
let _dkL=null,_dk=1;
function dressK(){if(_dkL!==LOOK){_dkL=LOOK;_dk=clamp(1-(dressW(LOOK)-1.56)*.245,.18,1.15);}return _dk;}
const dressWord=s=>s<1.3?'Thinly dressed':s<2.2?'Dressed for Aldmoor':s<3.2?'Fairly snug':s<4.2?'Wrapped up well':'Ready for anything';
/* five little flames' worth of dots */
const warmPips=(w,of)=>'<span class="wpip" role="img" aria-label="Warmth '+w+' out of 5">'+Array.from({length:of||5},(_,i)=>'<i'+(w>=i+1?' class="on"':w>i+.25?' class="half"':'')+'></i>').join('')+'</span>';
const dressPhone=()=>{const s=dressW(LOOK);return'<div class="row" style="margin-top:6px"><span>Clothes</span><span>'+warmPips(Math.round(s*2)/2)+'</span></div><div class="dim">'+dressWord(s)+'</div>';};
{const c=document.createElement('style');c.textContent='.wpip{display:inline-flex;gap:3px;vertical-align:middle}.wpip i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.17);display:block}.wpip i.on{background:#ff8a4a}.wpip i.half{background:linear-gradient(90deg,#ff8a4a 50%,rgba(255,255,255,.17) 50%)}#stGrid button .wpip{margin:3px 0 1px}#stSay .wpip{margin-left:4px}';document.head.appendChild(c);}

/* ---- shapes ---- */
/* on the jacket: toggles, fleece, fur round the hood. on() and ring() are courierGeo's */
function winterTorso(p,J,look,on,ring,f){const TJ=BUILDS[f].T;
  if(J.col==='roll')ring([[.430,.106,.084,.094],[.452,.094,.082,.090],[.486,.088,.079,.085],[.510,.080,.073,.079],[.512,.070,.063,.069],[.47,.05,.05,.05]],J.c[0]);
  if(J.col==='fleece')ring([[.418,.120,.088,.108],[.440,.142,.118,.136],[.474,.126,.114,.126],[.508,.092,.086,.094],[.506,.076,.068,.076],[.46,.05,.05,.05]],J.flc,-.16);
  if(J.fur){const n=36,L=[[.474,.108,.080,.158],[.488,.128,.098,.184],[.516,.128,.100,.182],[.532,.108,.084,.150],[.520,.086,.066,.112],[.500,.082,.062,.106]];pkSheet(p,L.map(([y,w,a,b],j)=>{const r=pkRing(n,y,w*(f?.95:1),a,b,0,.004,1,-.02);return r.map((q,i)=>{const k=1+.055*Math.sin((i%n)*2.7+j*1.9);return[q[0]*k,q[1]+.004*Math.sin((i%n)*1.9+j),q[2]*k];});}),J.fur);}
  if(J.tog){pkPatch(p,(u,v)=>on(u*.022,lerp(-.038,.440,v),.0045),2,18,J.k);for(let i=0;i<4;i++){const y=.050+i*.098,L=[];for(const s of[-1,1]){const a=on(s*.058,y+.012,.007),b=on(s*.058,y-.012,.007),c=on(s*.004,y,.010);pkTube(p,a,c,.0030,.0030,5,stC(.86,.80,.66));pkTube(p,b,c,.0030,.0030,5,stC(.86,.80,.66));pkPatch(p,(u,v)=>on(s*.062+u*.010,y+(v-.5)*.036,.0062),1,1,J.k);}
      pkTube(p,on(-.026,y,.014),on(.0,y,.017),.0055,.0085,8,J.tog,true);pkTube(p,on(.0,y,.017),on(.026,y,.014),.0085,.0055,8,J.tog,true);}}
  if(J.flc){for(const s of[-1,1])pkPatch(p,(u,v)=>{const q=on(s*.021+u*.012,lerp(-.036,.430,v),Math.abs(u)>.99?.002:.0095);return q;},4,30,J.flc);pkSheet(p,[[-.046,0],[-.040,.010],[-.018,.013],[.004,.004]].map(([y,g])=>pkRing(28,y,pkCol(TJ,1,Math.max(-.04,y))+g,pkCol(TJ,2,Math.max(-.04,y))+g,pkCol(TJ,3,Math.max(-.04,y))+g,0,0,.88)),J.flc);}}
/* a fleece cuff turned back over the end of the sleeve */
function winterCuff(p,J,a){pkSheet(p,[[-.276,.036,.038,.038],[-.274,.048,.051,.050],[-.246,.050,.053,.052],[-.226,.047,.050,.049],[-.224,.038,.041,.040]].map(([y,w,q,b])=>pkRing(18,y,w*a,q*a,b*a)),J.fcuff);}
function winterScarf(p,look,on,f){const S=SCARVES[look[10]],J=JACKETS[look[1]];if(!S||!S.c)return;const C1=stC(...S.c),C2=S.c2?stC(...S.c2):C1,C3=S.c3?stC(...S.c3):C2,D=C1.clone().multiplyScalar(.80),n=S.st||1,out=(J.puff?.020:.010)+(J.col==='hood'?.004:0),nk=J.fur||J.col==='fleece'?.016:0;
  const band=q=>{const k=((Math.floor(q)%4)+4)%4;return k===0||!S.c2?C1:k===2&&S.c3?C3:C2;},wool=(c,x,y,z)=>_wf.copy(c).multiplyScalar(.90+.16*vnoise(x*220+y*60,z*220+y*160)),
    round=(x,y,z)=>{const a=Math.atan2(x,-z);if(S.cable)return wool(Math.abs(Math.sin(a*11+y*60))<.32?D:C1,x,y,z);return wool(S.c2?band((a/6.283+.5)*n*2+.25):C1,x,y,z);},W=f?.95:1,B=S.kerch?.72:1;
  /* round the neck: a fat soft ring, folded over itself, a second turn above it */
  const loop=(y0,h,r0,fat,t)=>pkSheet(p,[[0,.70],[.04,.92],[.22,1],[.55,1.0],[.86,.93],[1,.78],[.92,.62]].map(([v,q],j)=>{const g=r0+fat*(q-.7)/.3;return pkRing(36,y0+h*v,(.092+g)*W,(.076+g)*W,(.086+g)*W,0,.004,1,t).map((c,i)=>[c[0],c[1]+(S.kerch?0:.0035*Math.sin((i%36)*.9+j*1.3)),c[2]]);}),round);
  if(S.kerch){loop(.446,.042,.002,.010,-.14);const t=on(0,.40,.016+out*.5);pkBall(p,t[0],.436,t[2]-.004,.016,.013,.012,10,6,C1);for(const s of[-1,1])pkPatch(p,(u,v)=>{const y=lerp(.330,.432,v),w=.018*(1-v)+.006;return on(s*lerp(.040,.006,v)+u*w,y,.012+out*.6+.004*(1-u*u));},4,5,(x,y,z)=>wool(((Math.floor(x*90)+Math.floor(y*90))&3)===0?stC(.86,.86,.82):C1,x,y,z));return;}
  loop(.420,.070,(J.col==='hood'?.026:.020)+nk,.026,-.16);loop(.462+nk*.6,.060,.010+nk,.022,-.10);if(S.snood)return;
  /* the ends, hanging down in front */
  const tail=(x,w,y1,y0,o,ph)=>{const c=(X,y,z)=>S.cable?wool(Math.abs(Math.sin((X-x)*150+Math.sin(y*70)*1.2))<.30?D:C1,X,y,z):wool(S.c2?band(Math.abs(y-.45)/.034+ph):C1,X,y,z);
    const m=Math.max(6,Math.round((y1-y0)/.017));for(const flip of[false,true])pkPatch(p,(u,v)=>{const y=lerp(y0,y1,v),e=Math.abs(u)>.99?.45:1;return on(x+u*w*(1-.18*v)+.006*Math.sin(y*22+ph),y,o+(flip?0:.013*e)+.004*Math.sin(y*30+ph));},6,m,c,flip?{flip}:{});
    for(let i=0;i<7;i++){const X=x+(i/3-1)*w*.92+.006*Math.sin(y0*22+ph),a=on(X,y0+.004,o+.008),b=on(X+.004*Math.sin(i*2.1),y0-.030,o+.006);pkTube(p,a,b,.0030,.0022,4,band(Math.abs(y0-.45)/.034+ph).clone());}};
  const h=.030*W;tail(.040*W,h,.470,S.long?-.02:.190,.016+out,0);tail(-.034*W,h,.462,S.long?.06:.265,.012+out,1);}
/* a mitten: one round paddle and a thumb */
function winterMitt(p,s,x,y,z,k,G){const P1=(a,h,c)=>[x-s*a*k,y+h*k,z+c*k],K=G.k===2,main=K?(X,Y,Z)=>{const u=(Z-z)/k,v=(Y-y)/k+.082;if(G.star&&(s*(x-X)<-.004)){const r=Math.hypot(u,v),a=Math.abs(Math.cos(3*Math.atan2(v,u)));if(r<.027&&(a>.86||r<.007))return G.b;}return Math.floor(v/.0072)&1&&v>.062?G.b:G.a;}:(X,Y,Z)=>_wf.copy(G.a).multiplyScalar(.90+.18*vnoise(X*90,Z*90+Y*60));
  pkSheet(p,[[-.158,0,0],[-.155,.0085,.016],[-.146,.0155,.028],[-.126,.0200,.0375],[-.110,.0215,.0405],[-.098,.0220,.0415],[-.086,.0222,.0418],[-.074,.0222,.0415],[-.060,.0220,.0405],[-.044,.0215,.0390],[-.028,.0208,.0350],[-.012,.0205,.0300],[.014,.0220,.0255]].map(([h,w,d])=>pkRing(20,y+h*k,w*k,d*k,d*k,x-s*.004*k*Math.max(0,-h*8),z)),main);
  const a=P1(.004,-.028,-.024),q=P1(.010,-.064,-.052),e=P1(.016,-.090,-.058);pkTube(p,a,q,.0170*k,.0150*k,9,G.a);pkTube(p,q,e,.0150*k,.0115*k,9,G.a,true);pkBall(p,...q,.0150*k,.0150*k,.0150*k,8,6,G.a);pkBall(p,...e,.0115*k,.0115*k,.0115*k,8,6,G.a);
  if(G.fur)pkSheet(p,[[-.020,.026,.032],[-.014,.036,.042],[.010,.044,.047],[.034,.044,.047],[.042,.034,.036]].map(([h,w,d])=>pkRing(16,h,w*k,d*k,d*k)),G.fur);}
/* gauntlets: the cuff carries on up over the sleeve */
function winterGaunt(p,G,k){const l=.10*G.gl;pkSheet(p,[[-.010,.034,.036],[.030,.0455,.0475],[.034+l*.5,.0520,.0550],[.034+l,.0560,.0600],[.030+l,.049,.052]].map(([h,w,d])=>pkRing(18,h,w*k,d*k,d*k)),[G.a,G.a,G.b,G.b]);pkSheet(p,[[.026+l,.0565,.0605],[.040+l,.0575,.0615]].map(([h,w,d])=>pkRing(18,h,w*k,d*k,d*k)),G.c);}
/* and what those look like closed round a grip, for riderHand in mybike.js */
function winterGrip(ell,at,p,G){const fz=G.k===2?G.b:G.c;for(const t of[.18,.40,.62,.84]){const c=at(t),e=t<.2||t>.8?.90:1;ell([c[0],c[1]+.040*e,c[2]+.010],[.022,.024*e,.040*e],G.a);ell([c[0],c[1]+.012,c[2]-.030*e],[.022,.040*e,.024*e],G.a);ell([c[0],c[1]-.020,c[2]-.022*e],[.021,.022*e,.028*e],G.b);}
  if(G.fur){const m=at(.5);ell([m[0],m[1]+.016,m[2]+.100],[.060,.050,.032],stC(.84,.78,.66),.2);}else if(G.k===2){const c=at(.5);ell([c[0],c[1]+.056,c[2]+.020],[.016,.010,.016],G.b);}}
/* ---- hats ---- */
function winterHat(p,look){const K=CAPS[look[8]].k,C=stC,knit=(g,x,y,z)=>_wf.copy(g).multiplyScalar(.90+.18*vnoise(x*170+y*50,z*170+y*120)),L=[[0,.056],[.9,.040],[1.57,.010],[2.3,-.018],[3.2,-.030]];
  const band=(l,h,g,t,n,b)=>pkSheet(p,[[-.002,g-.010],[-.001,g-.001],[h*.25,g+.004],[h*.75,g+.004],[h,g-.001],[h-.002,g-.010]].map(([d,q],j)=>{const r=[];for(let i=0;i<=n;i++){const a=(i%n)/n*6.28319;r.push(pkHead(a,pkLin(pkAng(a),l)+d,q+(b&&j>0&&j<5?b*(i%2?1:-1):0)));}return r;}),t);
  /* taller than a skull: lift whatever's over the top */
  const crown=(l,g0,g1,up,t,bump,pt)=>{const n=pt?64:40,m=pt?20:12,R=[];for(let j=-1;j<=m;j++){const r=[];for(let i=0;i<=n;i++){const a=(i%n)/n*6.28319,A=pkAng(a),y0=pkLin(A,l),v=Math.max(0,j)/m,y=lerp(y0,.1165,1-Math.pow(1-v,1.7)),q=pkHead(a,y,j<0?-.002:lerp(g0,g1,smooth(0,.7,v))+(bump&&j<m?bump(i%n,j):0));q[1]+=up*smooth(.02,.1165,y);if(K==='felt')q[1]-=.020*Math.exp(-((q[0]/.022)**2))*smooth(.09,.115,y);r.push(q);}R.push(r);}if(pt)stPat(p,R,(x,y,z,A)=>pt((y-.052)/.0072,(A+9.42478)/6.28319*64));else pkSheet(p,R,t);};
  const pom=(y,r,a,b)=>{const c=(x,Y,z)=>_wf.copy(vnoise(x*110+7,z*110+Y*90)>.5?a:b).multiplyScalar(.85+.3*vnoise(x*210,Y*210+z*90));const R=[],n=18,m=11;for(let j=0;j<=m;j++){const t=-Math.PI/2+j/m*Math.PI,l=[];for(let i=0;i<=n;i++){const k=(i%n)/n*6.28319,q=r*(j&&j<m?1+.13*Math.sin(i%n*2.9+j*2.3):1);l.push([Math.cos(k)*Math.cos(t)*q,y+Math.sin(t)*q,.004+Math.sin(k)*Math.cos(t)*q]);}R.push(l);}pkSheet(p,R,c);};
  const cr=C(.88,.83,.71),mar=C(.50,.10,.14),nav=C(.10,.15,.27);
  /* fair isle, a stitch to a cell: rows up from the band */
  const isle=(P_,on,off,ln)=>(v,a)=>{const j=Math.floor(v),i=((Math.floor(a)%8)+8)%8,q=j>=0&&j<P_.length?P_[j][i]:'.';return q==='x'?on:q==='o'?ln:off;};
  if(K==='bob'){crown(L,.022,.029,.022,0,0,isle(['........','........','oooooooo','........','x..x..x.','xx.x.xx.','.xxxxx..','..xxx...','.xxxxx..','xx.x.xx.','x..x..x.','........','oooooooo','........','x...x...','........'],cr,mar,C(.90,.72,.30)));band(L,.034,.027,(x,y,z)=>knit(cr,x,y,z),56,.0016);pom(.170,.034,cr,mar);}
  if(K==='bean'){crown(L,.021,.025,.010,(x,y,z)=>knit(nav,x,y,z),(i,j)=>i%2?.0014:-.0014);band(L,.030,.028,(x,y,z)=>knit(C(.13,.19,.33),x,y,z),64,.0018);p.cbox(.001,.066,-.126,.020,.014,.004,C(.52,.33,.18),true);}
  if(K==='flap'){const G=C(.16,.34,.30);crown(L,.024,.028,.016,0,0,isle(['........','........','xxxxxxxx','........','o...o...','.o.o.o.o','..o...o.','........','xxxxxxxx','........','x...x...','.x...x..'],cr,G,C(.88,.60,.20)));band(L,.010,.028,cr,40);pom(.158,.022,cr,C(.88,.60,.20));
    for(const s of[-1,1]){for(const flip of[false,true])pkPatch(p,(u,v)=>pkHead(s>0?.12+u*.46*(.35+.65*v):Math.PI-.12+u*.46*(.35+.65*v),lerp(-.082,.030,v),(flip?.012:.026)-.004*u*u),8,7,(x,y,z)=>knit(Math.abs(y+.052)<.006?cr:G,x,y,z),(s<0)!==flip?{flip:true}:{});const T=pkHead(s>0?.12:Math.PI-.12,-.082,.014);for(let k=0;k<5;k++)pkBall(p,T[0]+s*.0025*(k%2?1:-1),T[1]-.012-k*.017,T[2]-.003*k,.0085,.011,.0085,8,6,k%2?cr:G);pkSheet(p,[[-.128,.002],[-.112,.010],[-.098,.006]].map(([y,w])=>pkRing(8,T[1]+y,w,w,w,T[0],T[2]-.014)),C(.88,.60,.20));}}
  if(K==='trap'){const H=C(.36,.22,.13),l=[[0,.066],[.9,.046],[1.57,.014],[2.3,-.016],[3.2,-.030]];crown(l,.021,.029,.026,(x,y,z)=>_wf.copy(H).multiplyScalar((Math.abs(x)<.003||Math.abs(z-.004)<.003?.62:1)*(.92+.14*vnoise(x*60,z*60))));band(l,.030,.034,FUR_BR,48,.0030);
    /* the front turned up, the sides down */
    for(const flip of[false,true])pkPatch(p,(u,v)=>pkHead(-Math.PI/2+u*.80,lerp(.066,.150-.018*u*u,v),(flip?.024:.045)+.004*Math.sin(u*17+v*9)*(flip?0:1)-.010*Math.pow(Math.abs(u),5)),18,8,FUR_BR,flip?{flip}:{});
    for(const s of[-1,1]){for(const flip of[false,true])pkPatch(p,(u,v)=>pkHead(s>0?.14+u*.62*(.55+.45*v):Math.PI-.14+u*.62*(.55+.45*v),lerp(-.100,.024,v),(flip?.012:.033+.003*Math.sin(u*15+v*11))-.008*Math.pow(Math.abs(u),4)),12,8,FUR_BR,(s<0)!==flip?{flip:true}:{});const T=pkHead(s>0?.14:Math.PI-.14,-.096,.018);pkTube(p,T,[T[0]*.55,-.128,T[2]-.030],.0035,.0035,5,H);}}
  if(K==='muff'){const F=-Math.PI/2;pkSheet(p,[-1,1].map(q=>{const r=[];for(let i=0;i<=24;i++){const t=lerp(-.05,1.05,i/24)*Math.PI,g=.026;r.push([-Math.cos(t)*(.0765+g),.004+Math.sin(t)*(.1165+g+.010),.004+q*.011]);}return r;}),C(.16,.16,.18),{open:true});for(const s of[-1,1]){const x=s*.103;pkSheet(p,[[0,0],[.004,.030],[.014,.038],[.026,.034],[.034,.018],[.036,0]].map(([d,r],j)=>{const l=[];for(let i=0;i<=18;i++){const a=(i%18)/18*6.28319*s,q=r*(1+(j>0&&j<5?.06*Math.sin((i%18)*2.6+j):0));l.push([x-s*.012+s*d,.004+Math.cos(a)*q,.006+Math.sin(a)*q]);}return l;}),FUR_WH);}}
  if(K==='felt'){const G=C(.17,.25,.17),l=[[0,.060],[1.57,.056],[3.2,.044]];crown(l,.017,.018,.044,(x,y,z)=>_wf.copy(G).multiplyScalar(.90+.16*vnoise(x*80,z*80+y*60)));
    /* a dip along the top, a cord, a brim that goes up at the back */
    for(const flip of[false,true])pkPatch(p,(u,v)=>{const a=u*Math.PI,A=Math.abs(a),q=pkHead(-Math.PI/2+a,pkLin(A,l),.012),o=.048*v+(A>2.2?0:.004)*v,d=Math.hypot(q[0],q[2])||1;return[q[0]*(1+o/d),q[1]+(-.012+.034*smooth(1.1,2.9,A))*v*v-(flip?.003:0),q[2]*(1+o/d)];},40,4,G.clone().multiplyScalar(flip?.72:.94),{flip:!flip});
    band(l.map(([a,y])=>[a,y+.004]),.013,.0205,(x,y,z)=>Math.sin(Math.atan2(x,z)*60+y*400)>0?C(.70,.60,.36):C(.45,.34,.18),64);
    {const a=[.099,.075,.010];for(const[dx,dy,dz,c,w]of[[.026,.088,.040,C(.80,.76,.68),.013],[.018,.070,.046,C(.60,.14,.12),.010]])for(const flip of[false,true])pkPatch(p,(u,v)=>[a[0]+dx*v+.001*(flip?-1:1),a[1]+dy*v,a[2]+dz*v*v*1.2+u*w*Math.sin(Math.PI*Math.min(1,.10+v*.92))],2,8,c,{flip});}}
}
