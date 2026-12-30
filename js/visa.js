/* ---------- the visa, and the Wallet it's kept in ----------
   Ask at the Norvale Embassy (embassy.js), fill in a short form, pay, and it's on your phone for good (localStorage lm-visa).
     visaOk()            true when you hold one
     showVisa(cb)        hold your phone up with the visa on it; cb runs when whoever it is has had a look. false if there's nothing to show
     showDoc(draw,cb)    the same with anything drawn on it: docVisa and docCard draw what's in the Wallet
     visaBars(x,z)       true for anywhere in Norvale while you're outside it with no visa
     walletAdd(card)     anything else worth keeping, such as a train ticket: {id,title,sub,rows:[[label,value]...],col}
     walletDrop(id), walletHas(id)
   Until there's a country to visit (landOf in terrain.js) everything works except crossing. */
const landOpen=()=>typeof landOf==='function',inNorvale=(x,z)=>landOpen()&&landOf(x,z)==='norvale';
const VISA_FEE=40;
const VQ=[
  {q:'Purpose of visit',a:[['Carrying other people\'s parcels','Parcels'],['Looking at mountains','Mountains'],['Skiing, or falling over','Skiing'],['The cheese','Cheese']]},
  {q:'Anything to declare?',a:[['Nothing'],['A sandwich'],['Mild apprehension']]},
  {q:'Will you keep left, shut gates and be polite to cows?',a:[['I will'],['The cows started it']]}];
let VISA=null,WALLET=[];
{const S=(v,n)=>typeof v==='string'?v.replace(/[<>&\u0000-\u001f]/g,'').trim().slice(0,n):'';
 try{const o=JSON.parse(localStorage.getItem('lm-visa')||'null');if(o&&typeof o==='object'&&/^NV [0-9]{4} [0-9]{3}$/.test(o.no))VISA={no:o.no,n:cleanName(o.n)||'Rider',p:Number.isInteger(o.p)&&VQ[0].a[o.p]?o.p:0,look:lookOk(o.look,0),col:Number.isInteger(o.col)&&BIKECOLS[o.col]?o.col:0};}catch(_){}
 try{const l=JSON.parse(localStorage.getItem('lm-wallet')||'[]');if(Array.isArray(l))WALLET=l.map(c=>walletCard(c)).filter(Boolean).slice(0,12);}catch(_){}
 function walletCard(c){if(!c||typeof c!=='object')return null;const id=S(String(c.id||''),32),title=S(c.title,40);if(!id||!title)return null;
   return{id,title,sub:S(c.sub,60),col:/^#[0-9a-f]{6}$/i.test(c.col)?c.col:'#2f5f8a',rows:(Array.isArray(c.rows)?c.rows:[]).slice(0,6).filter(Array.isArray).map(r=>[S(String(r[0]??''),24),S(String(r[1]??''),40)])};}
 var walletAdd=c=>{const k=walletCard(c);if(!k)return null;WALLET=[k,...WALLET.filter(q=>q.id!==k.id)].slice(0,12);saveWallet();return k;};}
/* where you're from (js/creator.js, and the registrar at a town hall). From Norvale you need no visa: there's a card in the Wallet instead */
let NATION='aldmoor';try{const n=localStorage.getItem('lm-nation');if(n==='norvale'||n==='dalmalio'||n==='tortanya'||n==='yunhai')NATION=n;}catch(_){}
const nvCit=()=>NATION==='norvale',visaWord=()=>nvCit()?'card':'visa';
const visaOk=()=>!!VISA||nvCit();
const visaBars=(x,z)=>inNorvale(x,z)&&!visaOk()&&!inNorvale(bodyX(),bodyZ())||LANDX.length>0&&landBars(x,z);
const walletHas=id=>WALLET.some(c=>c.id===id);
function walletDrop(id){WALLET=WALLET.filter(c=>c.id!==id);saveWallet();}
function saveWallet(){try{localStorage.setItem('lm-wallet',JSON.stringify(WALLET));}catch(_){}WALV.sig='';}
function saveVisa(){try{localStorage.setItem('lm-visa',JSON.stringify(VISA));}catch(_){}WALV.sig='';WALV.card=null;}
const WALV={sig:'',card:null,cardK:'',face:new Map()};

/* ---- the card itself, drawn once and used in the wallet and in your hand ---- */
/* your photo, by the little studio in style.js. If that's busy or can't be had, a plain silhouette */
function visaFace(look,col){const k=look.join()+col;let c=WALV.face.get(k);if(c)return c;c=document.createElement('canvas');c.width=220;c.height=270;const g=c.getContext('2d');g.fillStyle='#c3d0da';g.fillRect(0,0,220,270);
  if(ST.on)return c;
  try{const was=COOP.col;if(!ST.look)ST.look=look.slice();const l=look.slice();const R=styleRig();R.r.setPixelRatio(1);R.r.setSize(220,270,false);COOP.col=col;try{styleDress(R,l);styleDraw(R,'cut',.10,220,270,true);}finally{COOP.col=was;}g.drawImage(R.r.domElement,0,0,220,270);R.key='';R.r.setSize(1,1,false);}
  catch(_){g.fillStyle='#5d6b78';g.beginPath();g.arc(110,112,48,0,7);g.fill();g.beginPath();g.ellipse(110,272,92,92,0,0,7);g.fill();}
  if(WALV.face.size>6)WALV.face.clear();WALV.face.set(k,c);return c;}
const citNo=()=>{const r=mulberry(shiftHash('nv'+(cleanName(COOP.name)||'Rider')));return'NO '+(1000+Math.floor(r()*9000))+' '+(100+Math.floor(r()*900));};
function visaCard(){const cit=nvCit(),v=cit?{cit,n:cleanName(COOP.name)||'Rider',no:citNo(),look:LOOK,col:COOP.col}:VISA,k=JSON.stringify(v)+(document.fonts&&document.fonts.status);if(WALV.card&&WALV.cardK===k)return WALV.card;const c=document.createElement('canvas'),w=c.width=480,h=c.height=690,g=c.getContext('2d');
  alps(g,w,h,mulberry(8),{sky:['#f7efdc','#f7efdc'],rows:2,y:.80,trees:0});g.fillStyle='rgba(247,239,220,.80)';g.fillRect(0,0,w,h);
  g.fillStyle=NVC.redS;g.fillRect(0,0,w,132);g.fillStyle=NVC.yelS;g.fillRect(0,132,w,10);norvCrest(g,66,66,104);g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle='#fff';g.font='italic 900 47px Rubik, sans-serif';g.fillText('NORVALE',126,66);g.fillStyle=NVC.yelS;g.font='700 25px Rubik, sans-serif';g.fillText(cit?'Citizen\'s card':'Visitor visa',128,102);
  g.fillStyle='#fff';g.fillRect(26,168,192,236);g.drawImage(visaFace(v.look,v.col),32,174,180,221);
  const row=(l,t,x,y,s,mw)=>{g.fillStyle='#8b6a58';g.font='600 18px Rubik, sans-serif';g.fillText(l,x,y);g.fillStyle='#2a1c24';let q=s;g.font='800 '+q+'px Rubik, sans-serif';while(g.measureText(t).width>mw&&q>12)g.font='800 '+(--q)+'px Rubik, sans-serif';g.fillText(t,x,y+q*1.02);};
  row('Name',v.n,240,190,36,214);row('Occupation','Courier',240,262,28,214);row(cit?'Cheese allowance':'Purpose',cit?'Unlimited':VQ[0].a[v.p][1],240,328,28,214);
  row('Number',v.no,28,446,38,420);g.strokeStyle='rgba(138,42,58,.25)';g.lineWidth=2;g.beginPath();g.moveTo(28,512);g.lineTo(w-28,512);g.stroke();
  row('Good for','Border posts and trains',28,544,27,424);
  /* the stamp */
  g.save();g.translate(330,622);g.rotate(-.10);g.strokeStyle=g.fillStyle='rgba(138,42,58,.86)';g.lineWidth=5;g.strokeRect(-128,-34,256,68);g.textAlign='center';g.font='900 24px Rubik, sans-serif';g.fillText(cit?'ONE OF OURS':'MULTIPLE ENTRIES',0,9);g.restore();
  norvCrest(g,68,626,84);WALV.card=c;WALV.cardK=k;return c;}

/* ---- the Wallet app ---- */
APPS.push({id:'wallet',name:'Wallet',icon:ICON('#8a2a3a','<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M15.500 14.500h2.500"/>')});
{const s=document.createElement('style');s.textContent=`#phK .vcard{display:block;width:100%;height:auto;border-radius:14px}#phK .tk{border-radius:14px;padding:11px 13px 12px;color:#fff}#phK .tk b{font:italic 900 18px Rubik,sans-serif;display:block}#phK .tk .row{align-items:baseline}#phK .tk .row span:first-child{opacity:.8}
#vform{background:#f7f1e2;color:#2a1c24;border-radius:10px;padding:16px 20px 18px;position:relative;overflow:hidden;font-size:15px}#vform .top{display:flex;gap:14px;align-items:center;border-bottom:3px solid ${NVC.redS};padding-bottom:10px}#vform .top canvas{width:46px;height:56px;flex:none}#vform h3{margin:0;font:italic 900 21px/1.15 Rubik,sans-serif;color:${NVC.redS}}#vform .top small{font:500 13px Rubik,sans-serif;color:#6a4a44}
#vform .f{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;margin:12px 0 4px}#vform .l{font-size:13px;color:#74524a}#vform .pen{font:italic 600 20px/1.3 "Segoe Script","Bradley Hand",cursive;color:#1d3a7a;border-bottom:1.5px dotted #a98f80;min-height:27px}#vform .q{margin-top:10px}
#vform .opts{display:grid;gap:6px;margin-top:6px}#vform button{display:flex;gap:10px;align-items:center;min-height:42px;border:2px solid ${NVC.redS};border-radius:9px;background:#fffaf0;color:#2a1c24;font:600 16px Rubik,sans-serif;text-align:left;padding:6px 12px;cursor:pointer}#vform button kbd{font:italic 900 17px Rubik,sans-serif;color:${NVC.redS};min-width:14px}#vform button:hover{background:#fff}#vform button.go{background:${NVC.redS};color:#fff}#vform button.go kbd{color:${NVC.yelS}}#vform button:disabled{opacity:.55;cursor:default}#vform button:focus-visible{outline:3px solid #1d3a7a;outline-offset:2px}
#vform .stamp{position:absolute;right:20px;top:16px;pointer-events:none;border:6px solid ${NVC.redS};border-radius:10px;color:${NVC.redS};font:900 28px Rubik,sans-serif;padding:3px 13px;transform:rotate(-13deg);opacity:.88;animation:vst .22s cubic-bezier(.3,0,.8,.4)}@keyframes vst{from{transform:rotate(-13deg) scale(2.6);opacity:0}}@media(prefers-reduced-motion:reduce){#vform .stamp{animation:none}}@media(max-height:640px){#vform{padding:10px 16px 12px}#vform button{min-height:36px}#vform .f{margin:6px 0 0}#vform .q{margin-top:5px}}`;document.head.appendChild(s);}
{const oa=openApp;openApp=function(id,...a){oa(id,...a);if(id==='wallet'){$('phC').hidden=true;$('phK').hidden=false;$('phK').scrollTop=0;WALV.sig='';drawWallet();}};}
function drawWallet(){const sig=JSON.stringify([VISA,WALLET,NATION,nvCit()&&[COOP.name,COOP.col,LOOK]]);if(sig===WALV.sig)return;WALV.sig=sig;const el=$('phK');el.innerHTML=BACK;const mk=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e;};
  for(const c of WALLET){const d=mk('div','tk');d.style.background=c.col;d.append(mk('b','',c.title));if(c.sub)d.append(mk('div','',c.sub));for(const[a,b]of c.rows){const r=mk('div','row');r.append(mk('span','',a),mk('span','',b));d.append(r);}el.append(d);}
  if(visaOk()){const i=mk('canvas','vcard'),s=visaCard();i.width=s.width;i.height=s.height;i.getContext('2d').drawImage(s,0,0);i.setAttribute('role','img');i.setAttribute('aria-label',nvCit()?'Norvale citizen\'s card. '+(COOP.name||'Rider')+', number '+citNo():'Norvale visitor visa. '+VISA.n+', number '+VISA.no+'. Multiple entries');el.append(i);}
  else{const d=mk('div','c');d.append(mk('b','',WALLET.length?'No visas':'Nothing in here yet'),mk('div','dim','You need a visa for Norvale, £'+VISA_FEE+', and one for Yunhai, £'+YUFEE+'. Every town hall does them at the information desk. '+((visaPlace('norvale')||{say:''}).say)+'.'));const b=mk('button','tog wide','Put it on my GPS');b.type='button';b.style.marginTop='8px';b.onclick=()=>{visaWay();b.textContent='It\'s on your GPS';};d.append(b);el.append(d);}}
/* the nearest place that does visas for `to` ('norvale' or 'yunhai'): each country has one, so you can start anywhere and still leave */
function visaPlace(to){const l=landOf(bodyX(),bodyZ()),A=typeof HALL_AT!=='undefined'?HALL_AT[l]:null,W=(name,x,z)=>({name,type:'sight',x,z,y:groundH(x,z)});
  if(l==='altanuur'){if(to==='yunhai'&&typeof YUGATE!=='undefined')return{say:'The officer at the great gate does them, at the far end of the AN1',way:W('Yunhai\'s great gate',YUWALL-9,YUGATE.z)};const p=POSTS.find(p=>p.from==='Norvale');if(p){const q=p.W2(-p.H/2,9);return{say:'The officer where the AN2 meets Norvale does them',way:W('Norvale border',q[0],q[1])};}}
  if(l==='yunhai'){const s=typeof ykSites==='function'&&ykSites().others;if(s)return{say:s.name+' in Lanshu does them',way:W(s.name,s.x+s.ox*(s.hd+s.back),s.z+s.oz*(s.hd+s.back))};}
  if(l!=='aldmoor'&&A)return{say:'The information desk at '+A.name+' does them',way:W(A.name,A.x+A.ox*14,A.z+A.oz*14)};
  const p=placeList().find(q=>q.k==='embassy');return p?{say:'The embassy in Aldbury does them, and so does the town hall',way:p.way}:null;}
function visaWay(to){const v=visaPlace(to||'norvale');if(v)MSG.way=v.way;return v;}
/* the back way into Norvale, from Altanuur: the officer there does them too */
const visaBack=()=>{if(!started||visaOk()||P.inside||boardOpen||!P.foot&&P.v>4)return null;const p=POSTS.find(p=>p.from==='Norvale');if(!p||Math.abs(p.x-bodyX())>40||Math.abs(p.z-bodyZ())>40)return null;const[a,b]=atLocal(p,bodyX(),bodyZ());return Math.abs(a)<p.H+3&&b>-1&&b<18?p:null;};

/* ---- at the counter ---- */
const VF={a:[],here:false};      /* here: at one of the small offices (visaoffice.js), so nobody needs telling how to find the border */
function embassyMenu(o){if(!o&&!VF.here&&ykAbroad())return;if(!visaOk()){VF.a=[];visaForm();return;}
  const say=s=>()=>{closeBoard();toast('Clerk','"'+s+'"');},L=[
    {label:'Take a new photo',sub:'For after a haircut. No charge, no smiling',act:()=>{closeBoard();VISA={...VISA,look:LOOK.slice(),col:COOP.col,n:cleanName(COOP.name)||VISA.n};saveVisa();sfx('camera-flash',.7);note('Wallet','New photo on your visa');}},
    {label:'How do I get there?',sub:'Up the A5, past Larch Cross',act:()=>{const w=borderWay();if(w)MSG.way=w;closeBoard();toast('Clerk',w?'"I\'ve put the border on your GPS. Mind the hairpins."':'"Up the A5. You can\'t miss it, it\'s the big white bit."');}},
    {label:'What\'s it like?',sub:'You asked for it',act:say(pick(['Steep. Then flat for a bit, then steep.','Like here, but tilted.','Lovely. Bring a jumper.','My mother says it has changed. It hasn\'t.']))}];
  if(VF.here)L.splice(1,1);if(nvCit())L.splice(0,1,{label:'Do I need a visa?',sub:'Being from Norvale',act:say('For your own country? No. You need it like a cow needs a bell. Hm. No. Less than that.')});openMenu(VF.here?'Norvale Visa Office':'Embassy of Norvale',L);}
function visaForm(done){const mk=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e;},A=VF.a,n=A.length,me=cleanName(COOP.name)||'Rider';
  const ans=i=>()=>{if(VF.a.length!==n)return;VF.a=[...A,i];sfx('step-wood',.12);visaForm();};let opts;
  if(n<VQ.length)opts=VQ[n].a.map(([t],i)=>({t,act:ans(i)}));
  else if(!done)opts=[{t:P.cash<VISA_FEE?'Sign and pay: you\'re short of the £'+VISA_FEE:'Sign and pay £'+VISA_FEE,go:1,off:P.cash<VISA_FEE,act:visaIssue},{t:'I\'ll think about it',act:()=>closeBoard()}];
  else opts=[{t:'Show me',go:1,act:()=>{closeBoard();setPhone(true);openApp('wallet');}},...(landOpen()&&!VF.here?[{t:'Put the border on my GPS',act:()=>{const w=borderWay();if(w)MSG.way=w;closeBoard();toast('Clerk','"Up the A5, past Larch Cross. Have it ready to show them."');}}]:[]),{t:'Thank you',act:()=>{closeBoard();toast('Clerk',pick(['"Enjoy the hills."','"Bring back cheese."','"Next! Oh. There isn\'t a next."']));}}];
  openMenu(VF.here?'Norvale Visa Office':'Embassy of Norvale',opts.map(o=>({label:o.t,off:o.off,why:'Not enough cash',act:o.act})));
  const J=$('jobs'),F=mk('div');J.innerHTML='';F.id='vform';const top=mk('div','top'),cr=mk('canvas');cr.width=92;cr.height=112;norvCrest(cr.getContext('2d'),46,56,106);const h=mk('div');h.append(mk('h3','','Application to visit Norvale'),mk('small','','Form 1 of 1. We are very proud of this'));top.append(cr,h);F.append(top);
  const f=mk('div','f'),field=(l,v)=>{const d=mk('div');d.append(mk('div','l',l),mk('div','pen',v));f.append(d);};field('Name',me);field('Occupation','Courier');A.forEach((a,i)=>{if(i<2)field(VQ[i].q,VQ[i].a[a][0]);});F.append(f);
  const q=mk('div','q');q.setAttribute('role','status');q.append(mk('b','',done?'"There. It\'s on your phone. Keep it for as long as you like."':n<VQ.length?VQ[n].q:A[2]?'"They often do. Sign here, please."':'"Lovely. Sign here, please."'));F.append(q);const O=mk('div','opts');opts.forEach((o,i)=>{const b=mk('button',o.go?'go':'');b.type='button';b.disabled=!!o.off;b.append(mk('kbd','',i+1),document.createTextNode(o.t));b.onclick=()=>o.act();O.append(b);});F.append(O);
  if(done)F.append(mk('div','stamp','APPROVED'));J.append(F);}
function visaIssue(){if(visaOk()||P.cash<VISA_FEE)return;P.cash-=VISA_FEE;ledger('Norvale visa',-VISA_FEE);const d=k=>String(Math.floor(Math.random()*10**k)).padStart(k,'0');
  VISA={no:'NV '+d(4)+' '+d(3),n:cleanName(COOP.name)||'Rider',p:VF.a[0]||0,look:LOOK.slice(),col:COOP.col};saveVisa();told('visa');sfx('camera-flash',.45);setTimeout(()=>sfx('step-wood',1),320);visaForm(true);}

/* ---- Maud mentions it, once, when you've a few jobs behind you ---- */
function visaTip(){if(!landOpen()||MSG.told.visa||MSG.step!==9||(P.done||0)<3||P.job||COOP.ride||P.cash<VISA_FEE||MSG.q.dispatch.length||MSG.opt.dispatch.length||NATION!=='aldmoor'&&landOf(bodyX(),bodyZ())!=='aldmoor')return;told('visa');if(visaOk())return;
  tell('dispatch',['You\'re getting good at this. If you fancy a change of scenery, there\'s work over the border in Norvale. Mountains, snow, the lot.','You\'d need a visa. The embassy in the middle of Aldbury does them while you wait, or there\'s a small office at the border and one at the station.'],[['Put the embassy on my GPS',()=>{visaWay();tell('dispatch',['Done. It\'s the one with the big flag. Take £'+VISA_FEE+'.']);},'visa'],['I like it flat',()=>tell('dispatch',['Suit yourself. It\'ll still be there.']),'visa']]);}

/* ---- holding your phone up ---- */
const HOLD={on:false,t:0,cb:null,g:null};
/* draw(g,W,H): what's on the screen, under the clock. cb as for showVisa */
function showDoc(draw,cb){if(HOLD.on)return false;if(phoneOpen)setPhone(false);if(!HOLD.g)holdBuild();HOLD.on=true;HOLD.t=0;HOLD.cb=cb||null;const g=HOLD.cv.getContext('2d'),W_=HOLD.cv.width,H_=HOLD.cv.height;g.fillStyle='#0c0a1d';g.fillRect(0,0,W_,H_);
  g.fillStyle='#fff';g.font='700 24px Rubik, sans-serif';g.textAlign='left';g.textBaseline='alphabetic';const hh=Math.floor(W.hour),mm=Math.floor((W.hour-hh)*60);g.fillText(String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'),40,42);g.textAlign='right';g.fillText('Wallet',W_-40,42);
  draw(g,W_,H_);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(W_/2-70,H_-24,140,7);HOLD.tex.needsUpdate=true;sfx('phone-pop',.4);return true;}
const docClip=(g,x,y,w,h,f)=>{g.save();g.beginPath();g.roundRect?g.roundRect(x,y,w,h,26):g.rect(x,y,w,h);g.clip();f();g.restore();};
/* the visa itself, w wide, its top edge at y; how tall it came out */
function docVisa(g,W_,y,w){const c=visaCard(),h=w*c.height/c.width,x=(W_-w)/2;docClip(g,x,y,w,h,()=>g.drawImage(c,x,y,w,h));return h;}
/* any other card in the Wallet, in a space this tall */
function docCard(g,W_,y,h,c){const x=20,w=W_-40;docClip(g,x,y,w,h,()=>{g.fillStyle=c.col;g.fillRect(x,y,w,h);g.textBaseline='alphabetic';g.textAlign='left';const fit=(t,s,mw,f)=>{do g.font=f.replace('#',s);while(g.measureText(t).width>mw&&--s>12);return s;};const big=h>240;
    g.fillStyle='#fff';const s=fit(c.title,big?44:32,w-48,'italic 900 #px Rubik, sans-serif');g.fillText(c.title,x+24,y+(big?74:44));void s;g.fillStyle='rgba(255,255,255,.8)';fit(c.sub,big?25:21,w-48,'600 #px Rubik, sans-serif');g.fillText(c.sub,x+24,y+(big?116:76));if(!big)return;
    c.rows.forEach(([a,b],i)=>{const Y=y+190+i*74;g.fillStyle='rgba(255,255,255,.72)';g.font='600 22px Rubik, sans-serif';g.textAlign='left';g.fillText(a,x+24,Y);g.fillStyle='#fff';g.textAlign='right';fit(b,34,w-190,'800 #px Rubik, sans-serif');g.fillText(b,x+w-24,Y+4);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x+24,Y+22,w-48,2);});g.textAlign='left';});return h;}
function showVisa(cb){return visaOk()&&showDoc((g,W_)=>docVisa(g,W_,66,W_-40),cb);}
function holdBuild(){const G=HOLD.g=new THREE.Group(),cv=HOLD.cv=document.createElement('canvas');cv.width=520;cv.height=860;HOLD.tex=new THREE.CanvasTexture(cv);HOLD.tex.anisotropy=8;const w=.118,h=w*860/520;
  const B=HOLD.body=new THREE.Group();G.add(B);const p=new GB();p.cbox(0,0,-.006,w+.010,h+.010,.010,0x23202f,true);B.add(new THREE.Mesh(p.build(),furnMat));
  /* the back, in whatever case you've got on it: what you see while somebody else reads the front */
  {const c=HOLD.bc=document.createElement('canvas');c.width=260;c.height=430;HOLD.bt=new THREE.CanvasTexture(c);const k=HOLD.bk=new THREE.Mesh(new THREE.PlaneGeometry(w+.008,h+.008),new THREE.MeshBasicMaterial({map:HOLD.bt}));k.rotation.y=Math.PI;k.position.z=-.0116;B.add(k);}const s=new THREE.Mesh(new THREE.PlaneGeometry(w,h),HOLD.scr=new THREE.MeshBasicMaterial({map:HOLD.tex}));s.position.z=.0005;B.add(s);
  HOLD.hand=new THREE.Group();G.add(HOLD.hand);HOLD.h=h;G.visible=false;camera.add(G);}
/* your own glove and sleeve, whatever you've got on */
function holdBack(){const css=((CASES[LOOKS.case]||[])[3]||'#2b2740')+'',cs=css.match(/#[0-9a-f]{3,8}/gi)||['#2b2740'];if(HOLD.css===css)return;HOLD.css=css;const g=HOLD.bc.getContext('2d'),r=g.createLinearGradient(0,0,260,430);cs.slice(0,6).forEach((c,i,a)=>r.addColorStop(a.length>1?i/(a.length-1):0,c));g.fillStyle=r;g.fillRect(0,0,260,430);g.fillStyle='rgba(12,12,18,.82)';g.beginPath();g.arc(58,58,34,0,7);g.arc(58,136,20,0,7);g.fill();g.fillStyle='rgba(150,190,230,.75)';g.beginPath();g.arc(58,58,16,0,7);g.arc(58,136,8,0,7);g.fill();HOLD.bt.needsUpdate=true;}
function holdArm(){const K=MYSELF&&MYSELF.kit;if(!K||HOLD.kit===K)return;HOLD.kit=K;const H=HOLD.hand;while(H.children.length)H.remove(H.children[0]);
  for(const[k,y]of[['mitt',0],['fore',-ARM[1]]]){const m=new THREE.Mesh(K.G[k],courierMat);m.frustumCulled=false;m.rotation.set(0,0,Math.PI);m.position.set(.012,y-.138,-.046);H.add(m);}
  /* the thumb over one edge and fingertips round the other */
  const L=GLOVES[K.look[3]],a=L.t?0xd9a07a:L.a,p=new GB();p.tube([.074,-.062,-.012],[.062,-.030,.006],.0125,.0115,8,L.a);p.tube([.062,-.030,.006],[.040,-.004,.008],.0115,.0085,8,a,true);for(let i=0;i<4;i++){const y=-.045+i*.023;p.tube([-.062,y,-.020],[-.070,y+.002,-.004],.0100,.0098,8,L.a);p.tube([-.070,y+.002,-.004],[-.052,y+.003,.0065],.0098,.0075,8,a,true);}H.add(new THREE.Mesh(p.build(),furnMat));H.children[2].userData.tip=1;}
/* every frame, from updateBorder */
function holdTick(dt){if(!HOLD.on)return;const H=HOLD,END=3.3;H.t+=dt;if(H.keep)H.t=Math.min(H.t,1.4);else if(H.t>.1&&H.was)H.t=Math.max(H.t,END-.36);H.was=!!H.keep||H.was&&H.t<END;if(H.t>1.5&&H.cb){const f=H.cb;H.cb=null;f();}
  const k=smooth(0,.42,H.t)*(1-smooth(END-.36,END,H.t)),G=H.g;HOLD.scr.color.setScalar(1-.45*FX.night.value);holdArm();G.visible=k>.002;H.turn=(H.turn||0)+((H.face?1:0)-(H.turn||0))*Math.min(1,dt*7);H.body.rotation.y=H.turn*Math.PI;H.bk.material.color.setScalar(1-.55*FX.night.value);holdBack();G.position.set(lerp(.19,.10,k),lerp(-.52,-.035,k)+H.turn*.012,-.33-.05*H.turn);G.rotation.set(-.12+(1-k)*-.6,-.10,lerp(-.5,-.05,k));
  const L=MYSELF&&(P.foot?MYSELF.walk:MYSELF.ride);if(L){L.ua[1].visible=L.fa[1].visible=H.t>=END;}if(OWNBIKE&&OWNBIKE.fp.hands&&OWNBIKE.fp.hands[1])OWNBIKE.fp.hands[1].visible=H.t>=END||P.foot;
  if(H.t>=END){H.on=H.was=H.face=false;H.turn=0;G.visible=false;if(MYSELF)for(const c of[MYSELF.walk,MYSELF.ride])c.ua[1].visible=c.fa[1].visible=true;if(OWNBIKE&&OWNBIKE.fp.hands&&OWNBIKE.fp.hands[1])OWNBIKE.fp.hands[1].visible=true;}}
