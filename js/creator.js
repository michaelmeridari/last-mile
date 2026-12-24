/* ---------- who you are ----------
   The maker: you, turning slowly on the left, and everything about you on the right. Somebody with nothing saved gets it before their
   first ride; everybody else has a button on the start card, and a mirror at any town hall's registrar.
   The figure is the changing room's (styleRig in style.js), whose canvas is borrowed while this is open, so there's one studio between them.
   Nothing is kept until you say so: it all happens to MKR.d, a draft.
   Where you're from (NATION, in visa.js; localStorage lm-nation) sets the hotel you first wake up in. From Norvale you need no visa for it.
     openMaker(mode)   'new' first time, with the countries; 'card' from the start card; 'mirror' at a town hall
     natPage()         the registrar's page for a new citizenship
     natSay(s)         a word about where a mate's from, for the Crew app. s: what they sent, whose `na` is 1 Norvale, 2 Dalmalio, 3 Tortanya */
const NATS=[
  {k:'aldmoor',say:'Moors, motorways and tea. It\'s brightening up later. It always is.',inn:'The Lantern',town:'Aldbury',pick:''},
  {k:'norvale',say:'Mountains, snow, and cows with right of way. Bring a jumper.',inn:'The Golden Chamois',town:'Varnholt',pick:'norvale'},
  {k:'dalmalio',say:'Sea, lemons and friendly hooting. Lunch takes as long as it takes.',inn:'The Rondine',town:'Portamare',pick:'dalmalio'},
  {k:'tortanya',say:'One town, one road, and a great deal of everything else. Bring water.',inn:'The Long Verandah',town:'Halumeca',pick:'tortanya',ask:true},
  {k:'yunhai',say:'Tea, stone and cloud. You can\'t see it yet, but it\'s a lovely view.',inn:'The Unhurried Crane',town:'Lanshu',pick:'yunhai'}];   /* ask: nobody starts there. You go, and ask at the town hall */
const natOf=k=>NATS.find(n=>n.k===k)||NATS[0],NATKEY=[null,'norvale','dalmalio','tortanya','yunhai'];
const natSay=s=>{const k=s&&NATKEY[s.na];return k?LANDS[k].name+' · ':'';};
const natFlag=k=>{const c=LANDS[k].flag.map(q=>'#'+q.toString(16).padStart(6,'0'));return`linear-gradient(90deg,${c[0]} 33.3%,${c[1]} 33.3% 66.6%,${c[2]} 66.6%)`;};
const MKR={on:false,mode:'card',d:null,view:'jacket',yaw:.35,goal:undefined,spin:true,t:0,box:null,fresh:false,calm:!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)};
try{MKR.fresh=!['lm-name','lm-style','lm-sex','lm-hair','lm-col','lm-told','lm-purse','lm-career','lm-visa','lm-nation','lm-inn'].some(k=>localStorage.getItem(k)!==null);}catch(_){}
const mkeep=(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}};

{const e=document.createElement('style');e.textContent=`
#mkOv{position:fixed;inset:0;z-index:6;display:grid;grid-template-columns:minmax(210px,36%) 1fr;background:#14102a;color:#fff;font:500 15px/1.35 Rubik,sans-serif}#mkOv[hidden]{display:none}
#mkView{position:relative;background:radial-gradient(ellipse at 50% 34%,#5a4a86,#241c46 72%);touch-action:none;cursor:grab;overflow:hidden}#mkView:active{cursor:grabbing}#mkView canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#mkTurn{position:absolute;left:0;right:0;bottom:12px;display:flex;gap:8px;justify-content:center}#mkTurn button{min-width:48px;min-height:44px;border:0;border-radius:10px;background:rgba(20,16,42,.72);color:#fff;font:800 16px Rubik,sans-serif;cursor:pointer}#mkTurn button:hover{background:#3a3363}
#mkSide{display:flex;flex-direction:column;min-height:0;min-width:0}#mkHead{flex:none;display:flex;align-items:center;gap:12px;padding:16px 26px 8px}#mkHead h2{flex:1;font:italic 900 28px/1.1 Rubik,sans-serif;color:#ffb347;margin:0}
#mkX{width:44px;height:44px;border:0;border-radius:10px;background:rgba(255,255,255,.13);color:#fff;font:700 21px/1 Rubik,sans-serif;cursor:pointer}
#mkIn{flex:1;min-height:0;overflow-y:auto;padding:4px 26px 10px;display:grid;grid-template-columns:repeat(12,1fr);gap:15px 24px;align-content:start;scrollbar-width:thin;scrollbar-color:#3a3f58 transparent}
#mkIn .s{grid-column:span 6;min-width:0}#mkIn .s.w{grid-column:1/-1}#mkIn .h{display:block;font-weight:700;font-size:15px;margin:0 0 6px}#mkIn .h span{font-weight:500;color:#c9c6e4;margin-left:8px}
#mkIn input{width:100%;box-sizing:border-box;min-height:42px;font:700 17px Rubik,sans-serif;color:#fff;background:#0c0a1d;border:2px solid #4a4470;border-radius:10px;padding:6px 12px}
#mkIn .g{display:flex;flex-wrap:wrap;gap:8px}#mkIn .g button{min-height:42px;border:2px solid transparent;border-radius:10px;background:#2a2547;color:#fff;font:700 14px Rubik,sans-serif;padding:0 14px;cursor:pointer}#mkIn .g button:hover{background:#3a3363}
#mkIn .g button[aria-checked=true]{background:#ffb347;color:#1b1230}
#mkIn .g button.sw{width:42px;padding:0;border-radius:50%;border:3px solid #14102a;box-shadow:0 0 0 2px rgba(255,255,255,.22);background:var(--c)}#mkIn .g button.sw[aria-checked=true]{background:var(--c);box-shadow:0 0 0 3px #ffb347}
#mkIn .g button.pl{background:#f2c230;color:#14141a;border:3px solid #14141a;border-radius:6px;font-weight:900;font-size:17px;box-shadow:0 0 0 2px rgba(255,255,255,.22);white-space:nowrap}#mkIn .g button.pl[aria-checked=true]{box-shadow:0 0 0 4px #ffb347}
#mkIn .c{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}#mkIn .c button{display:flex;flex-direction:column;gap:4px;text-align:left;min-width:0;padding:0 0 11px;border:3px solid transparent;border-radius:14px;background:#221c3f;color:#fff;font:500 14px/1.35 Rubik,sans-serif;cursor:pointer;overflow:hidden}#mkIn .c button:hover{background:#322a59}#mkIn .c button[aria-checked=true]{border-color:#ffb347;background:#322a59}
#mkIn .c i{display:block;height:26px;width:100%;margin-bottom:5px}#mkIn .c b,#mkIn .c span,#mkIn .c small{padding:0 12px}#mkIn .c b{font:italic 900 20px/1.1 Rubik,sans-serif}#mkIn .c small{font-size:13px;color:#ffd08a;margin-top:auto;padding-top:3px}
#mkFoot{flex:none;display:flex;align-items:center;gap:16px;padding:10px 26px 16px;border-top:1px solid rgba(255,255,255,.1)}#mkFoot p{flex:1;margin:0;font-size:14px;color:#c9c6e4}
#mkGo{flex:none;border:0;border-radius:12px;background:#ffb347;color:#1b1230;font:italic 900 20px Rubik,sans-serif;min-height:48px;padding:0 26px;cursor:pointer}#mkGo:hover{background:#ffc46f}
#mkOv button:focus-visible,#mkOv input:focus-visible{outline:3px solid #fff;outline-offset:3px}#mkIn .c button:focus-visible{outline-offset:-2px}
#startOv.fresh .coop>:nth-child(-n+8){display:none}
@media(max-height:560px){#mkHead{padding:8px 16px 4px}#mkHead h2{font-size:21px}#mkIn{padding:4px 16px 8px;gap:12px 16px}#mkFoot{padding:6px 16px 8px}#mkGo{min-height:44px;font-size:17px;padding:0 18px}#mkFoot p{font-size:13px}#mkOv{grid-template-columns:minmax(190px,31%) 1fr}#mkIn .c i{height:16px}#mkIn .g button{min-height:38px}#mkIn .g button.sw{width:36px;min-height:36px}}
@media(max-width:700px) and (orientation:portrait){#mkOv{grid-template-columns:1fr;grid-template-rows:34% 1fr}#mkIn .s{grid-column:1/-1}#mkIn .c{grid-template-columns:1fr}}`;document.head.appendChild(e);
 const o=document.createElement('div');o.id='mkOv';o.hidden=true;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','mkH');
 o.innerHTML='<div id="mkView"><div id="mkTurn"><button type="button" aria-label="Turn left">◂</button><button type="button" aria-label="Turn right">▸</button></div></div><div id="mkSide"><div id="mkHead"><h2 id="mkH" tabindex="-1"></h2><button type="button" id="mkX" aria-label="Close without changing anything">×</button></div><div id="mkIn"></div><div id="mkFoot"><p id="mkSay"></p><button type="button" id="mkGo"></button></div></div>';document.body.appendChild(o);
 const v=$('mkView');let px=null;v.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')return;px=e.clientX;MKR.spin=false;MKR.goal=undefined;v.setPointerCapture(e.pointerId);});v.addEventListener('pointermove',e=>{if(px===null)return;MKR.yaw+=(e.clientX-px)*.012;px=e.clientX;});for(const n of['pointerup','pointercancel'])v.addEventListener(n,()=>px=null);
 [...$('mkTurn').children].forEach((b,i)=>b.onclick=()=>mkTurn(i?1:-1));$('mkX').onclick=()=>shutMaker();$('mkGo').onclick=()=>makerDone();$('mkOpen').onclick=()=>openMaker(MKR.fresh?'new':'card');
 if(MKR.fresh){$('startOv').classList.add('fresh');$('startOv').addEventListener('click',e=>{if(MKR.fresh&&e.target.closest('#go')){e.stopPropagation();e.preventDefault();openMaker('new');}},true);}}
function mkTurn(s){MKR.spin=false;MKR.goal=(MKR.goal===undefined?MKR.yaw:MKR.goal)+s*Math.PI/4;}
/* close up for the face, a helmet in the bike's colour, and all of you for the rest */
function mkLook(v){const was=MKR.view;MKR.view=v;if(v===was)return;if(v==='jacket'){MKR.spin=!MKR.calm;MKR.goal=undefined;}else{MKR.spin=false;MKR.yaw=((MKR.yaw+Math.PI)%6.28319+6.28319)%6.28319-Math.PI;MKR.goal=v==='helmet'?.75:.3;}}

/* one row of choices: the arrow keys go along it, Tab goes past it. L: [value, name, colour or null] */
function mkGroup(id,label,L,get,set,o){o=o||{};const s=hmk('div','s'+(o.wide?' w':'')),h=hmk('div','h',label),n=hmk('span'),g=hmk('div',o.cards?'c':'g');h.id='mk-'+id;g.setAttribute('role','radiogroup');g.setAttribute('aria-labelledby',h.id);
  const mark=()=>{for(const b of g.children){const on=b._v===get();b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;if(o.words)b.textContent=o.words(b._v);if(on&&o.name)n.textContent=b._n;}if(![...g.children].some(b=>b.tabIndex===0)&&g.firstChild)g.firstChild.tabIndex=0;};
  for(const[v,name,c]of L){const b=hmk('button',c?'sw':o.cls||'');b.type='button';b._v=v;b._n=name;b.setAttribute('role','radio');if(c){b.style.setProperty('--c',c);b.setAttribute('aria-label',name);b.title=name;}else if(o.cards)o.cards(b,v);else b.textContent=name;
    b.onclick=()=>{set(v);mkLook(o.view||'jacket');mkMark();};g.append(b);}
  if(o.name)h.append(n);s.append(h,g);s._mark=mark;$('mkIn').append(s);return s;}
const mkMark=()=>{for(const s of $('mkIn').children)if(s._mark)s._mark();if(MKR.mode==='new')$('mkSay').textContent='From '+LANDS[MKR.d.nat].name+', waking up in '+natOf(MKR.d.nat).town+'. You can change all of this later, at any town hall.';};
const mkRGB=c=>{const q=new THREE.Color(c[0],c[1],c[2]);return'#'+q.getHexString();};
function openMaker(mode){if(MKR.on||ST.on)return;const I=$('mkIn'),look=LOOK.slice(),D=MKR.d={name:COOP.name,look,col:COOP.col,plate:PLNAME.on,nat:NATION},hex=c=>'#'+c.toString(16).padStart(6,'0'),put=(i,v)=>{D.look=D.look.slice();D.look[i]=v;};
  Object.assign(MKR,{on:true,mode,view:'',t:performance.now()});mkLook('jacket');MKR.yaw=.35;I.textContent='';for(const k in keys)keys[k]=false;if(started)boardOpen=true;try{document.exitPointerLock&&document.exitPointerLock();}catch(_){}
  $('mkH').textContent=mode==='new'?'Who\'s riding, then?':mode==='mirror'?'The mirror':'Your courier';$('mkGo').textContent=mode==='new'?'That\'s me':'Keep it';
  $('mkSay').textContent=mode==='new'?'':mode==='mirror'?'It\'s an honest mirror. Hats are off, for the sake of the hair.':'Citizen of '+LANDS[NATION].name+'. That\'s changed at a town hall, with a stamp.';
  {const s=hmk('div','s'),l=hmk('label','h','Name'),i=hmk('input');i.id=l.htmlFor='mkName';i.type='text';i.maxLength=14;i.autocomplete='off';i.spellcheck=false;i.placeholder='What shall we call you?';i.value=D.name;i.oninput=()=>{D.name=cleanName(i.value);mkMark();};i.onfocus=()=>mkLook('jacket');s.append(l,i);I.append(s);}
  mkGroup('sex','You are',[[0,'Man'],[1,'Woman']],()=>D.look[0],v=>put(0,v));
  mkGroup('skin','Skin',[1,0,2,3,4,5].map(i=>[i,SKINS[i][0],mkRGB(SKINS[i].slice(1))]),()=>D.look[12],v=>put(12,v),{name:1,view:'cut'});
  mkGroup('eyes','Eyes',[['Brown',.40,.25,.14],['Blue',.33,.50,.66],['Green',.32,.44,.24],['Dark',.17,.11,.08]].map((c,i)=>[i,c[0],mkRGB(c.slice(1))]),()=>D.look[9],v=>put(9,v),{name:1,view:'cut'});
  const mine=k=>STOCK[k].map((q,i)=>i).filter(i=>owns(k,i));
  mkGroup('hair','Hair',mine('cut').map(i=>[i,CUTS[i].n]),()=>D.look[5],v=>put(5,v),{wide:1,view:'cut'});
  mkGroup('hue','Hair colour',mine('hue').map(i=>[i,HUES[i].n,hex(HUES[i].c)]),()=>D.look[6],v=>put(6,v),{name:1,view:'cut'});
  mkGroup('beard','Beard',mine('beard').map(i=>[i,BEARDS[i].n]),()=>D.look[7],v=>put(7,v),{view:'beard'});
  mkGroup('bike','Your bike',BIKECOLS.map((c,i)=>[i,c[0],hex(c[1])]).filter(q=>q[0]<8||NVX.cols.has(q[0])||q[0]===COOP.col),()=>D.col,v=>{D.col=v;},{name:1,view:'helmet'});
  mkGroup('plate','Number plate',[[true,'Your name'],[false,'A number']],()=>D.plate,v=>{D.plate=v;},{name:1,cls:'pl',words:v=>plateWords(D.name,v)});
  if(mode==='new')mkGroup('nat','Where you\'re from, and where you start',NATS.filter(n=>!n.ask).map(n=>[n.k,LANDS[n.k].name]),()=>D.nat,v=>{D.nat=v;},{wide:1,cards:(b,v)=>{const n=natOf(v),f=hmk('i');f.style.background=natFlag(v);b.append(f,hmk('b','',LANDS[v].name),hmk('span','',n.say),hmk('small','','You wake up at '+n.inn.replace(/^The/,'the')+', '+n.town));}});
  mkMark();$('mkOv').hidden=false;I.scrollTop=0;
  if(!ST.look)ST.look=LOOK.slice();try{const R=styleRig();$('mkView').prepend(R.r.domElement);}catch(_){}
  /* on a phone, going straight to the name would throw the keyboard up over everything */
  (mode==='new'&&!(window.matchMedia&&matchMedia('(pointer:coarse)').matches)?$('mkName'):$('mkH')).focus({preventScroll:true});}
function shutMaker(){if(!MKR.on)return;MKR.on=false;$('mkOv').hidden=true;if(ST.R){$('stView').prepend(ST.R.r.domElement);ST.R.key='';ST.R.r.setSize(1,1,false);}
  if(MKR.mode==='mirror'&&HALLK.H)hallReg(MKR.said||'"That\'s you, then. We thought so."');else if(started)closeBoard();else{$('go').focus({preventScroll:true});$('go').scrollIntoView({block:'nearest'});}MKR.said='';}
/* keep the draft */
function makerDone(){const D=MKR.d,n=cleanName(D.name);if(n){COOP.name=n;mkeep('lm-name',n);}
  if(D.look[12]!==LOOK[12]){for(const k in _gripG)delete _gripG[k];if(fpHands)fpHands.build=-1;if(BATHME){scene.remove(BATHME);BATHME=null;}}      /* hands made earlier are the wrong colour now */
  LOOK=D.look.slice();skinTo(LOOK[12]);mkeep('lm-sex',SEXES[LOOK[0]]);saveStyle();COOP.col=D.col;mkeep('lm-col',D.col);PLNAME.on=D.plate;mkeep('lm-plate',D.plate?'name':'number');paintOwnBike();
  hallVisa();HOWN.sig=WALV.sig='';if(typeof LOOKS!=='undefined')LOOKS.sig='';mkCard();
  if(MKR.mode!=='new'){MKR.said='"Ah. Much better. No, there was nothing wrong with the last one."';sfx('camera-flash',.4);shutMaker();return;}
  setNation(D.nat);MKR.fresh=false;$('startOv').classList.remove('fresh');NVIN.pick=natOf(D.nat).pick;NVIN.pick?mkeep('lm-inn',NVIN.pick):0;shutMaker();
  /* the land round that hotel is built behind the start card, the same as for anybody who wakes up there */
  if(startBay()){const g=$('go');g.disabled=true;g.textContent='Building '+LANDS[D.nat].name+'…';}else $('go').click();}
/* the quick choices on the start card, and whatever you've got on */
function mkCard(){$('coopName').value=COOP.name;[...$('coopSex').children].forEach((q,k)=>{q.classList.toggle('on',k===LOOK[0]);q.setAttribute('aria-pressed',k===LOOK[0]);});[...$('coopHair').children].forEach((q,k)=>q.classList.toggle('on',hairIs(k)));for(const q of $('coopCols').children)q.classList.toggle('on',q.title===BIKECOLS[COOP.col][0]);}
function makerMirror(){const H=HALLK.H;hallShut();HALLK.H=H;openMaker('mirror');}

/* every frame, started or not */
{const f=updateLands;updateLands=now=>{f(now);makerTick();};}
function makerTick(){if(!MKR.on)return;if(started&&!boardOpen){MKR.mode='card';shutMaker();return;}
  const now=performance.now(),dt=Math.min(.05,(now-MKR.t)/1000);MKR.t=now;const v=$('mkView'),w=v.clientWidth,h=v.clientHeight,R=ST.R;if(!R||!w||!h)return;
  if(MKR.goal!==undefined)MKR.yaw+=(MKR.goal-MKR.yaw)*Math.min(1,dt*7);else if(MKR.spin)MKR.yaw+=dt*.45;
  const was=COOP.col,l=MKR.d.look.slice();l[8]=0;R.r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.r.setSize(w,h,false);COOP.col=MKR.d.col;try{styleDress(R,l);styleDraw(R,MKR.view,MKR.yaw,w,h);}finally{COOP.col=was;}}
/* it hears every key before the game does */
addEventListener('keydown',e=>{if(!MKR.on)return;e.stopPropagation();const k=e.key,t=e.target,ty=t&&t.tagName==='INPUT';
  if(k==='Escape'){e.preventDefault();e.stopImmediatePropagation();shutMaker();return;}
  if(k==='Tab'){const L=[...$('mkOv').querySelectorAll('button,input')].filter(q=>q.tabIndex>=0&&q.offsetParent),i=L.indexOf(document.activeElement);e.preventDefault();e.stopImmediatePropagation();if(L.length)L[(i+(e.shiftKey?-1:1)+L.length)%L.length].focus();return;}
  const g=!ty&&t&&t.closest&&t.closest('[role=radiogroup]');if(g){if(/^Arrow/.test(k))mkArrow(g,k,e);}else if(!ty&&(k==='ArrowLeft'||k==='ArrowRight')){e.preventDefault();mkTurn(k==='ArrowLeft'?-1:1);}
  e.stopImmediatePropagation();},true);
function mkArrow(g,k,e){e.preventDefault();const d=k==='ArrowRight'||k==='ArrowDown'?1:-1,l=[...g.children],b=l[(l.indexOf(document.activeElement)+d+l.length)%l.length];b.focus();b.click();}

/* ================= where you're from ================= */
function setNation(k){NATION=natOf(k).k;mkeep('lm-nation',NATION);WALV.sig='';WALV.card=null;}
/* first in the list of what a mate hears, and only from abroad. Once it's been said, it has to be unsaid */
{const f=myState;let said=false;myState=function(){const s=f(),i=NATKEY.indexOf(NATION);if(i>0){s.na=i;said=true;}else if(said)s.na=null;return s;};}
function natPage(){const H=HALLK.H;hallPage('nat','Citizenship',H.name,I=>{I.append(hmk('p','said',{aldmoor:'"Changing sides? No hard feelings. There\'s a form, but it\'s a short one."',norvale:'"One stamp, no yodelling test. They stopped the test. There were complaints."',dalmalio:'"Everybody is from here, a little. Now we write it down."',tortanya:'"You want to be from here? Sit in the shade for a bit first. There. You are."',yunhai:'"It takes one stamp and one cup of tea. The stamp is optional."'}[H.k]||'"One stamp and you\'re done."'));
    I.append(hmk('p','','You\'re a citizen of '+LANDS[NATION].name+'. Where would you like to be from? No charge.'));
    for(const n of NATS){const r=hmk('div','row'),f=hmk('div'),d=hmk('div','sp'),me=n.k===NATION;f.style.cssText='flex:none;width:54px;height:36px;border-radius:5px;border:1px solid #b8a78e;background:'+natFlag(n.k);d.append(hmk('b','',LANDS[n.k].name),hmk('div','dim',n.k==='norvale'?'No visa needed for Norvale. You carry a citizen\'s card instead':n.k==='dalmalio'?'You\'ll need a visa for Norvale, like anybody else':n.k==='tortanya'?'You\'ll need a visa for Norvale, and a coat':n.k==='yunhai'?'No visa needed for Yunhai. You\'ll need one for Norvale':'You\'ll need a visa for Norvale. Tea is compulsory'));
      const b=hbtn(me?'That\'s you':'Be from here',()=>natTake(n.k),me?'':'go');b.disabled=me;b.setAttribute('aria-label',LANDS[n.k].name+': '+b.textContent);r.append(f,d,b);I.append(r);}
    const R=hmk('div','row');R.style.marginTop='18px';R.append(hbtn('I\'m happy as I am',()=>hallReg()));I.append(R);});}
function natTake(k){const was=NATION,H=HALLK.H,n=natOf(k);if(k===was)return;setNation(k);let v=false;
  /* nobody loses a way in they had: whoever stops being from Norvale goes home with a visa for it */
  if(was==='norvale'&&!VISA){const d=q=>String(Math.floor(Math.random()*10**q)).padStart(q,'0');VISA={no:'NV '+d(4)+' '+d(3),n:cleanName(COOP.name)||'Rider',p:3,look:LOOK.slice(),col:COOP.col};saveVisa();v=true;}
  /* the same for Yunhai (js/am/yunhai.js) */
  const y=was==='yunhai'&&yuVisaGift();
  walletAdd({id:'nation',title:'Certificate of citizenship',sub:H.name,col:(HALLSTY[k]||{ink:'#8e1f22'}).ink,rows:[['Citizen of',LANDS[k].name],['Formerly of',LANDS[was].name],['Witnessed by','A clerk, a stapler']]});sfx('camera-flash',.4);setTimeout(()=>sfx('step-wood',.9),320);
  const here=!myHome()&&NVIN.pick===n.pick;
  hallPage('natted','Welcome to '+LANDS[k].name,H.name,I=>{const f=hmk('div');f.style.cssText='height:56px;border-radius:8px;border:1px solid #b8a78e;margin:0 0 14px;background:'+natFlag(k);I.append(f,hmk('p','said','"That\'s that. You may now complain about '+LANDS[k].name+' without being asked to leave."'),
      hmk('p','','The certificate\'s in your Wallet.'+(k==='norvale'?' So is your citizen\'s card: show it at the border instead of a visa.':v?' So is a visa for Norvale, so you can still visit. On the house.':y?' So is a visa for Yunhai, so you can still visit. On the house, and there\'s no hurry.':k==='yunhai'?' Show it at the great gate and they\'ll wave you in.':'')));
    const R=hmk('div','row');if(here)R.append(hbtn('Thank you',()=>hallShut(),'go'),hbtn('Something else',()=>hallReg()));
    else{I.append(hmk('p','','Shall we move your bed as well? You wake up at '+(myHome()?myHome().name.split(',')[0]:innName())+' now.'));
      R.append(hbtn('Wake me at '+n.inn.replace(/^The/,'the')+', '+n.town,()=>{hallShut();if(n.pick)innPick(n.pick,n.inn);else{NVIN.pick='';try{localStorage.removeItem('lm-inn');}catch(_){}setHome(null);}},'go'),hbtn('Leave my bed where it is',()=>hallShut()));}
    I.append(R);});}
