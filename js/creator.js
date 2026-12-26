/* ---------- who you are ----------
   The maker: five pages, gone through in any order. You stand on the left the whole time, in the country you've picked, turning slowly.
     0 gender   1 nationality   2 your look   3 face and figure (faces.js)   4 your name, and a page of a passport to sign off
   Somebody with nothing saved gets it before their first ride; everybody else has a button on the start card, and a mirror, a register and
   a citizenship desk at any town hall, which open this same thing at the page they're about.
   The figure is the changing room's (styleRig in style.js), whose canvas is borrowed while this is open, so there's one studio between them.
   Nothing is kept until you say so: it all happens to MKR.d, a draft.
   Where you're from (NATION, in visa.js; localStorage lm-nation) sets the hotel you first wake up in, and which hair and hats are only yours
   (NAT_CUTS and the rest in natstyle.js). From Norvale you need no visa for it.
     openMaker(mode,page)   'new' first time; 'card' from the start card, nationality to look at only; 'mirror' at a town hall
     makerMirror(page)      the same, from the registrar's desk and back to it
     natSay(s)              a word about where a mate's from, for the Crew app. s: what they sent, whose `na` is its place in NATKEY
   img/creator.jpg is one picture of each country, one under the other (MKPICS says where), taken in the game with the test kit. */
const NATS=[
  {k:'aldmoor',say:'Moors, motorways and tea. It\'s brightening up later. It always is.',inn:'The Lantern',town:'Aldbury',pick:'',mark:'Always has a spare tea bag',
   place:'Green fields, long hedges, low hills, and a sky that keeps its options open. Aldbury has the tall buildings and the cinema, Kestrel Bay has the harbour, and a ferry goes over to Selkie Isle whenever the tide and the captain agree. All the motorways lead home in the end.',
   folk:'They\'ll join a queue first and find out what it\'s for later. They\'ll say they\'re fine, and then they\'ll bring you soup. Mention the weather and you\'ve made a friend. Mention that it\'s nice out and you\'ve made two, and both will tell you it won\'t last.',
   m:['Alfie','Barnaby','Clem','Desmond','Edgar','Fergus','Gilbert','Humphrey','Ned','Rufus','Stanley','Wilf'],w:['Agnes','Beatrix','Dot','Edie','Flora','Hettie','Mabel','Nell','Olive','Peggy','Tilda','Winnie'],l:['Ash','Bracken','Fell','Moss','Pike','Thorne','Wren']},
  {k:'norvale',say:'Mountains, snow, and cows with right of way. Bring a jumper.',inn:'The Golden Chamois',town:'Varnholt',pick:'norvale',mark:'Can tell snow by the sound of it',
   place:'Mountains with snow on, lakes with mountains in, and villages that smell of woodsmoke and melted cheese. The roads go up in hairpins and come down in the same ones. Varnholt sits in the middle of it by the water, and the ski lifts at Edelfirn start before you\'ve found your other glove.',
   folk:'Norvalers say what they mean, once, clearly, and on time. Behind that is a warm kitchen, and you\'ll be sitting in it before you\'ve finished knocking. They know every cow by name. The cows have right of way, and they know that too.',
   m:['Anders','Beat','Corsin','Emil','Flurin','Gian','Jonas','Lukas','Nils','Reto','Silvan','Urs'],w:['Annika','Britta','Elsbeth','Frida','Greta','Heidrun','Ilse','Liv','Mina','Ronja','Seraina','Ursina'],l:['Amsel','Berg','Falk','Horn','Lind','Steg','Vogt']},
  {k:'dalmalio',say:'Sea, lemons and friendly hooting. Lunch takes as long as it takes.',inn:'The Rondine',town:'Portamare',pick:'dalmalio',mark:'Knows a short cut, and a longer, nicer one',
   place:'Warm stone, lemon trees, and a sea you can see the bottom of. The coast road is some of the best riding anywhere, and it knows it. The square in Portamare fills up at six, the roller coasters in Festamar don\'t empty till late, and the volcano out in the bay has never done more than smoke.',
   folk:'Hooting is how they say hello, and lunch is how they say everything else. Nobody\'s late, because nobody agreed on a time, and a stranger is only a cousin who hasn\'t sat down yet. Ask the way and you\'ll get three answers, two coffees and a lift.',
   m:['Aurelio','Bruno','Carmine','Dario','Elio','Fausto','Gino','Livio','Nico','Renzo','Sandro','Tullio'],w:['Alba','Bianca','Chiara','Delfina','Elena','Fiorella','Gemma','Marina','Nives','Ornella','Rosalba','Silvia'],l:['Conte','Fava','Lupo','Mori','Rana','Sala','Vento']},
  {k:'tortanya',say:'One town, one road, and a great deal of everything else. Bring water.',inn:'The Long Verandah',town:'Halumeca',pick:'tortanya',ask:true,mark:'Waves first',
   place:'Red earth, gold grass and an enormous sky. There\'s one town and one proper road, and round them there\'s savanna, forest, a river in a hurry, and something old and pointed in the jungle that hasn\'t finished explaining itself. The animals were here first and don\'t feel the need to mention it.',
   folk:'Nobody passes without a greeting, and a greeting takes as long as it takes. They know where the water is, where the shade will be at three, and which story belongs to which hill. Arrive as a guest on Monday, and by Thursday you\'ll be asked to settle an argument.',
   m:['Bakuro','Dembu','Elandi','Hamaro','Jovu','Oblo','Mateku','Odalo','Ruvan','Semeko','Taviro','Zandu'],w:['Asheli','Chelani','Dalisu','Emmi','Kesili','Lumeli','Mirembu','Nalemi','Ondiri','Sanolo','Tulami','Wenda'],l:['Asaku','Halu','Imbe','Meca','Olo','Tarru']},
  {k:'yunhai',say:'Tea, stone and cloud. You can\'t see it yet, but it\'s a lovely view.',inn:'The Unhurried Crane',town:'Lanshu',pick:'yunhai',mark:'Early, and in no hurry',
   place:'Tall green pillars of rock stand about in the mist, and most mornings the valleys fill up with cloud. There are tea terraces, canals with a bridge for every mood, a lake as flat as a mirror, and Lanshu behind its old walls, where the lanterns are lit in every street by dusk.',
   folk:'They\'ve been doing things properly for a very long time and see no reason to start rushing now. Tea first, then business, then more tea. They notice everything and mention half of it, and they\'ll quietly mend your mudguard while you\'re admiring the view.',
   m:['Arrin','Corben','Doul','Ellick','Hobbin','Jory','Lorrit','Mossel','Pellam','Quenn','Tarrin','Wick'],w:['Amberley','Cassit','Dorrin','Fennet','Isolde','Junip','Larkin','Merrit','Nettel','Perrin','Sorrel','Tansit'],l:['Fenn','Linn','Marl','Oar','Rill','Sool','Tew']}];   /* ask: nobody starts there. You go, and ask at the town hall */
const natOf=k=>NATS.find(n=>n.k===k)||NATS[0],NATKEY=[null,'norvale','dalmalio','tortanya','yunhai'];
const natSay=s=>{const k=s&&NATKEY[s.na];return k?LANDS[k].name+' · ':'';};
const natFlag=k=>flagCSS(k);
const natInn=n=>n.inn.replace(/^The/,'the')+' in '+n.town;
const MKR={on:false,mode:'card',step:0,d:null,view:'you',yaw:.35,goal:undefined,spin:true,t:0,box:null,fresh:false,hat:false,jobs:[],pics:null,calm:!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)};
try{MKR.fresh=!['lm-name','lm-style','lm-sex','lm-hair','lm-col','lm-told','lm-purse','lm-career','lm-visa','lm-nation','lm-inn'].some(k=>localStorage.getItem(k)!==null);}catch(_){}
const mkeep=(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}};
STVIEW.head=[1.655,1.55,16.5];STVIEW.face=[1.675,1.18,20];STVIEW.eyes=[1.69,1.0,17];STVIEW.nose=[1.635,1.0,17];STVIEW.mug=[1.655,1.12,15];STVIEW.body=[1.18,2.05,30];STVIEW.you=[1,4.05,30];      /* for the little pictures: nearer than the barber stands. And all of you, boots too */
const MKSTEPS=['Gender','Nationality','Your look','Face','Name'];
/* where each country is in the one picture: [y, height], and all as wide as it is */
const MKPICS={aldmoor:[0,720],norvale:[720,720],dalmalio:[1440,720],yunhai:[2160,720],tortanya:[2880,720]};

{const e=document.createElement('style');e.textContent=`
#mkOv{position:fixed;inset:0;z-index:6;display:grid;grid-template-columns:minmax(230px,37%) 1fr;grid-template-rows:auto 1fr;background:#14102a;color:#fff;font:500 16px/1.45 Rubik,sans-serif;overflow:hidden}#mkOv[hidden]{display:none}
#mkPic,#mkPic i{position:absolute;inset:0;background-size:cover;background-position:50% 50%}#mkPic i{transition:opacity .55s}#mkPic i+i{opacity:0}#mkPic::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,16,42,.55),rgba(20,16,42,0) 24%,rgba(20,16,42,0) 62%,rgba(20,16,42,.62))}
#mkBar{position:relative;grid-column:1/-1;display:flex;align-items:center;gap:18px;padding:12px 18px 12px 24px;background:rgba(20,16,42,.86)}#mkBar h2{flex:none;font:italic 900 25px/1.1 Rubik,sans-serif;color:#ffb347;margin:0}
#mkTabs{flex:1;display:flex;gap:6px;justify-content:flex-end;min-width:0}#mkTabs button{display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:10px;min-height:48px;min-width:0;max-width:210px;flex:0 1 190px;border:0;border-radius:12px;background:rgba(255,255,255,.08);color:#fff;font:700 15px/1.15 Rubik,sans-serif;text-align:left;padding:5px 14px 5px 9px;cursor:pointer}#mkTabs button:hover{background:rgba(255,255,255,.18)}
#mkTabs i{grid-row:1/3;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:italic 900 16px Rubik,sans-serif;background:rgba(255,255,255,.16)}#mkTabs b,#mkTabs small{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mkTabs small{font:500 13px/1.2 Rubik,sans-serif;color:#d6d2ee}#mkTabs small:empty{display:none}#mkTabs button:has(small:empty) b{grid-row:1/3}
#mkTabs button[aria-selected=true]{background:#ffb347;color:#1b1230}#mkTabs button[aria-selected=true] i{background:#1b1230;color:#ffb347}#mkTabs button[aria-selected=true] small{color:#3d2a3a}
#mkX{flex:none;width:44px;height:44px;border:0;border-radius:10px;background:rgba(255,255,255,.13);color:#fff;font:700 21px/1 Rubik,sans-serif;cursor:pointer}#mkX:hover{background:rgba(255,255,255,.24)}
#mkView{position:relative;touch-action:none;cursor:grab;overflow:hidden;min-height:0}#mkView:active{cursor:grabbing}#mkView canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#mkTurn{position:absolute;left:0;right:0;bottom:16px;padding:0 18px;display:flex;justify-content:space-between;pointer-events:none}#mkTurn button{pointer-events:auto;min-width:48px;min-height:44px;border:0;border-radius:10px;background:rgba(20,16,42,.78);color:#fff;font:800 16px Rubik,sans-serif;cursor:pointer}#mkTurn button:hover{background:#3a3363}
#mkSide{position:relative;display:flex;flex-direction:column;min-height:0;min-width:0;background:rgba(20,16,42,.94)}
#mkIn{flex:1;min-height:0;overflow-y:auto;padding:20px 28px 14px;display:grid;grid-template-columns:repeat(12,1fr);gap:18px 26px;align-content:start;scrollbar-width:thin;scrollbar-color:#5a5480 transparent}#mkIn:focus{outline:none}
#mkIn .s{grid-column:span 6;min-width:0}#mkIn .s.w{grid-column:1/-1}#mkIn .h{display:block;font-weight:700;font-size:16px;margin:0 0 8px}#mkIn .h span{font-weight:500;color:#cfcbea;margin-left:9px}
#mkIn h3{grid-column:1/-1;font:italic 900 27px/1.15 Rubik,sans-serif;margin:0}#mkIn p{margin:0}#mkIn>p{grid-column:1/-1;max-width:64ch;color:#dedaf2}
#mkIn input{flex:1;width:100%;min-width:0;box-sizing:border-box;min-height:46px;font:700 19px Rubik,sans-serif;color:#fff;background:#0c0a1d;border:2px solid #6a6298;border-radius:10px;padding:6px 14px}#mkIn input::placeholder{color:#a9a4c8;font-weight:500}
#mkIn .g{display:flex;flex-wrap:wrap;gap:9px}#mkIn .g button{min-height:44px;border:2px solid transparent;border-radius:10px;background:#2a2547;color:#fff;font:700 15px Rubik,sans-serif;padding:0 15px;cursor:pointer}#mkIn .g button:hover{background:#3a3363}
#mkIn .g button[aria-checked=true]{background:#ffb347;color:#1b1230}
#mkIn .g button.sw{width:44px;padding:0;border-radius:50%;border:3px solid #14102a;box-shadow:0 0 0 2px rgba(255,255,255,.28);background:var(--c)}#mkIn .g button.sw[aria-checked=true]{background:var(--c);box-shadow:0 0 0 4px #ffb347}
#mkIn .g button.pl{background:#f2c230;color:#14141a;border:3px solid #14141a;border-radius:6px;font-weight:900;font-size:17px;box-shadow:0 0 0 2px rgba(255,255,255,.22);white-space:nowrap}#mkIn .g button.pl[aria-checked=true]{box-shadow:0 0 0 4px #ffb347}
/* choices with a picture on: hair, hats, and the two at the start */
#mkIn .p{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:9px}#mkIn .p button{display:flex;flex-direction:column;min-width:0;border:3px solid transparent;border-radius:13px;background:#2a2547;color:#fff;font:600 14px/1.2 Rubik,sans-serif;padding:0 5px 8px;text-align:center;align-items:center;cursor:pointer;overflow:hidden}#mkIn .p button:hover{background:#3a3363}#mkIn .p button canvas{width:100%;max-width:120px;aspect-ratio:1.1;display:block;margin-bottom:2px}
#mkIn .p button[aria-checked=true],#mkIn .p button[aria-pressed=true]{border-color:#ffb347;background:#433a70}
#mkIn .s.nat{background:linear-gradient(90deg,rgba(255,179,71,.17),rgba(255,179,71,.05));border-radius:16px;padding:14px 14px 15px;margin:0 -14px;box-sizing:content-box}#mkIn .s.nat .h{display:flex;align-items:center;gap:10px}#mkIn .s.nat .h i{width:36px;height:23px;border-radius:4px}#mkIn .s.nat .h span{margin:0;font-size:14px}
#mkIn .two{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,250px));gap:16px}#mkIn .two button{display:flex;flex-direction:column;align-items:center;border:3px solid transparent;border-radius:18px;background:#2a2547;color:#fff;font:italic 900 23px/1.1 Rubik,sans-serif;padding:0 0 16px;cursor:pointer;overflow:hidden}#mkIn .two button:hover{background:#3a3363}#mkIn .two button[aria-checked=true]{border-color:#ffb347;background:#433a70}#mkIn .two canvas{width:100%;aspect-ratio:.86;display:block;margin-bottom:8px}
/* nationality: the picture is the page, and the words sit along the bottom of it */
#mkOv.nat #mkSide{background:none}#mkOv.nat #mkIn{grid-template-rows:auto minmax(0,1fr) auto;align-content:stretch;gap:14px;padding:18px 24px 14px}#mkIn .c{grid-column:1/-1;display:flex;gap:9px;flex-wrap:wrap}#mkIn .c button{flex:1 1 130px;max-width:230px;display:flex;align-items:center;gap:11px;min-height:54px;border:3px solid transparent;border-radius:13px;background:rgba(20,16,42,.86);color:#fff;font:italic 900 18px/1.1 Rubik,sans-serif;padding:4px 13px 4px 9px;cursor:pointer;text-align:left}#mkIn .c button:hover{background:#322a59}#mkIn .c button[aria-checked=true]{border-color:#ffb347;background:#322a59}#mkIn .c i{flex:none;width:44px;height:29px;border-radius:4px;box-shadow:0 0 0 1px rgba(255,255,255,.35)}
#mkLand{grid-column:1/-1;grid-row:3;background:rgba(20,16,42,.90);border-radius:18px;padding:18px 22px 17px;display:grid;grid-template-columns:1fr 1fr;gap:6px 26px;align-self:end}#mkLand h3{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px}#mkLand h3 i{width:51px;height:33px;border-radius:5px;box-shadow:0 0 0 1px rgba(255,255,255,.35)}#mkLand h3 span{font:500 16px/1.35 Rubik,sans-serif;color:#ffd08a}#mkLand h4{font:700 15px Rubik,sans-serif;color:#ffb347;margin:6px 0 3px}#mkLand p{font-size:15.5px;line-height:1.47}#mkLand .wake{grid-column:1/-1;margin-top:7px;color:#ffd08a;font-weight:600}
/* the passport */
#mkPass{grid-column:1/-1;max-width:700px;box-sizing:border-box;color:#2a2030;background:#f6eedb;border-radius:14px;overflow:hidden;display:grid;grid-template-columns:auto 1fr;gap:0 20px;padding:0 20px 14px 20px;box-shadow:0 10px 30px rgba(0,0,0,.35)}#mkPass .t{grid-column:1/-1;height:84px;margin:0 -20px 14px;background-size:cover;background-position:50% 46%;position:relative;display:flex;align-items:flex-end;gap:12px;padding:0 20px 10px;color:#fff;font:italic 900 23px/1.1 Rubik,sans-serif;text-shadow:0 1px 8px #14102a,0 0 2px #14102a}#mkPass .t::before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,16,42,.10),rgba(20,16,42,.72))}#mkPass .t>*{position:relative}#mkPass .t i{width:42px;height:27px;border-radius:4px;box-shadow:0 0 0 1px rgba(255,255,255,.5)}#mkPass .t small{margin-left:auto;font:600 14px Rubik,sans-serif}
#mkPass canvas{width:132px;height:162px;border-radius:6px;border:4px solid #fff;box-shadow:0 1px 5px rgba(60,40,30,.35)}#mkPass dl{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:9px 18px;align-content:start}#mkPass dt{font:600 13px/1.2 Rubik,sans-serif;color:#75604f}#mkPass dd{margin:1px 0 0;font:700 16px/1.25 Rubik,sans-serif;overflow-wrap:anywhere}#mkPass dl .w{grid-column:1/-1}#mkPass dl .n dd{font:italic 900 26px/1.1 Rubik,sans-serif}
#mkPass pre{grid-column:1/-1;margin:13px -20px -14px;padding:9px 20px 10px;background:#e9dec4;color:#594a40;font:600 14px/1.4 ui-monospace,Consolas,monospace;letter-spacing:.06em;overflow:hidden;white-space:pre}
#mkIn .s.nmw{grid-column:span 7}#mkIn .s.nmw+.s{grid-column:span 5}#mkIn .nm{display:flex;gap:9px}#mkIn .nm button{flex:none;min-height:46px;border:0;border-radius:10px;background:#3a3363;color:#fff;font:700 15px Rubik,sans-serif;padding:0 16px;cursor:pointer}#mkIn .nm button:hover{background:#4c4380}
#mkFoot{flex:none;display:flex;align-items:center;gap:12px;padding:11px 28px 15px;border-top:1px solid rgba(255,255,255,.12)}#mkOv.nat #mkFoot{background:rgba(20,16,42,.90);border:0}#mkFoot p{flex:1;margin:0;font-size:15px;line-height:1.35;color:#dedaf2}
#mkFoot button{flex:none;border:0;border-radius:12px;min-height:50px;padding:0 24px;cursor:pointer;font:italic 900 19px Rubik,sans-serif}#mkBack,#mkFoot #mkNext.q{background:rgba(255,255,255,.15);color:#fff}#mkBack:hover,#mkFoot #mkNext.q:hover{background:rgba(255,255,255,.26)}#mkNext,#mkGo{background:#ffb347;color:#1b1230}#mkNext:hover,#mkGo:hover{background:#ffc46f}#mkFoot button[hidden]{display:none}
#mkOv button:focus-visible,#mkOv input:focus-visible{outline:3px solid #fff;outline-offset:3px}#mkIn .p button:focus-visible,#mkIn .two button:focus-visible{outline-offset:-2px}
#startOv.fresh .coop>:nth-child(-n+8){display:none}
@media(max-width:1080px){#mkTabs button{padding:5px 8px 5px 7px;column-gap:7px;font-size:14px}#mkBar h2{display:none}#mkBar{padding-left:14px}#mkTabs{justify-content:flex-start}#mkTabs button{flex:1 1 0}}
@media(max-height:680px){#mkBar{padding-top:7px;padding-bottom:7px}#mkTabs button{min-height:44px}#mkIn{padding-top:13px;gap:13px 22px}#mkFoot{padding:7px 24px 9px}#mkFoot button{min-height:46px;font-size:17px}#mkIn .two{grid-template-columns:repeat(2,minmax(0,170px))}#mkLand{padding:13px 18px 12px}#mkLand p{font-size:15px;line-height:1.4}#mkLand h3{font-size:23px}#mkPass .t{height:58px}#mkOv.nat #mkIn{padding:12px 18px 8px;gap:8px}}
@media(max-height:520px){#mkTabs small{display:none}#mkTabs b{grid-row:1/3}#mkFoot p{font-size:14px}#mkLand h4{margin-top:0}#mkLand{gap:3px 20px}#mkIn .c button{min-height:42px;flex-basis:96px;font-size:16px;gap:8px;padding:3px 8px}#mkIn .c i{width:32px;height:21px}#mkIn .two canvas{height:118px;width:auto}#mkIn .two button{padding-bottom:10px;font-size:20px}#mkTurn{bottom:8px}}
@media(max-width:760px){#mkOv{grid-template-columns:1fr;grid-template-rows:auto 32% 1fr}#mkPic{bottom:auto;height:calc(64px + 32%)}#mkBar{gap:8px;padding:8px 10px}#mkTabs{gap:5px}#mkTabs button{display:flex;flex-direction:column;justify-content:center;gap:1px;padding:4px 3px;min-height:48px;font-size:13px;text-align:center}#mkTabs b{font-size:13px;max-width:100%}#mkTabs i{width:auto;height:auto;background:none!important;color:inherit!important;font-size:15px}#mkTabs small{display:none}
  #mkOv.nat #mkSide{background:rgba(20,16,42,.94)}#mkIn,#mkOv.nat #mkIn{padding:14px 16px 10px}#mkOv.nat #mkIn{grid-template-rows:none;align-content:start}#mkIn .s,#mkIn .s.nmw,#mkIn .s.nmw+.s{grid-column:1/-1}#mkLand{grid-row:auto;grid-template-columns:1fr;background:none;padding:4px 0}#mkIn .c button{flex:1 1 40%;max-width:none;min-height:48px;font-size:16px}#mkFoot,#mkOv.nat #mkFoot{padding:8px 14px 11px;flex-wrap:wrap;background:none}#mkFoot p{flex:1 0 100%;order:-1;font-size:14px}#mkFoot p:empty{display:none}#mkBack{margin-right:auto}#mkFoot #mkBack[hidden]~#mkNext{margin-left:auto}#mkFoot button{min-height:46px;padding:0 18px;font-size:17px}#mkPass{padding:0 14px 12px;gap:0 14px}#mkPass .t{margin:0 -14px 12px;padding:0 14px 9px}#mkPass canvas{width:98px;height:120px}#mkPass dl{grid-template-columns:1fr}#mkPass pre{margin:12px -14px -12px;padding:8px 14px;font-size:12px}#mkIn .nm{flex-wrap:wrap}#mkIn .p{grid-template-columns:repeat(auto-fill,minmax(84px,1fr))}}
@media(prefers-reduced-motion:reduce){#mkPic i{transition:none}}`;document.head.appendChild(e);
 const o=document.createElement('div');o.id='mkOv';o.hidden=true;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','mkH');
 o.innerHTML='<div id="mkPic" aria-hidden="true"><i></i><i></i></div><div id="mkBar"><h2 id="mkH"></h2><div id="mkTabs" role="tablist" aria-label="Steps"></div><button type="button" id="mkX" aria-label="Close without changing anything">×</button></div><div id="mkView"><div id="mkTurn"><button type="button" aria-label="Turn left">◂</button><button type="button" aria-label="Turn right">▸</button></div></div><div id="mkSide"><div id="mkIn" role="tabpanel" tabindex="-1"></div><div id="mkFoot"><button type="button" id="mkBack">Back</button><p id="mkSay" role="status"></p><button type="button" id="mkNext"></button><button type="button" id="mkGo"></button></div></div>';document.body.appendChild(o);
 MKSTEPS.forEach((n,i)=>{const b=hmk('button');b.type='button';b.id='mkT'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls','mkIn');b.append(hmk('i','',String(i+1)),hmk('b','',n),hmk('small'));b.firstChild.setAttribute('aria-hidden','true');b.onclick=()=>mkStep(i,true);$('mkTabs').append(b);});
 const v=$('mkView');let px=null;v.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')return;px=e.clientX;MKR.spin=false;MKR.goal=undefined;v.setPointerCapture(e.pointerId);});v.addEventListener('pointermove',e=>{if(px===null)return;MKR.yaw+=(e.clientX-px)*.012;px=e.clientX;});for(const n of['pointerup','pointercancel'])v.addEventListener(n,()=>px=null);
 [...$('mkTurn').children].forEach((b,i)=>b.onclick=()=>mkTurn(i?1:-1));$('mkX').onclick=()=>shutMaker();$('mkGo').onclick=()=>makerDone();$('mkBack').onclick=()=>mkStep(MKR.step-1);$('mkNext').onclick=()=>mkStep(MKR.step+1);$('mkOpen').onclick=()=>openMaker(MKR.fresh?'new':'card');
 if(MKR.fresh){mkPics();$('startOv').classList.add('fresh');$('startOv').addEventListener('click',e=>{if(MKR.fresh&&e.target.closest('#go')){e.stopPropagation();e.preventDefault();openMaker('new');}},true);}}
function mkTurn(s){MKR.spin=false;MKR.goal=(MKR.goal===undefined?MKR.yaw:MKR.goal)+s*Math.PI/4;}
/* close up for the face, a helmet in the bike's colour, and all of you for the rest */
function mkLook(v){const was=MKR.view;MKR.view=v;if(v===was)return;if(v==='you'){MKR.spin=!MKR.calm;MKR.goal=undefined;}else{MKR.spin=false;MKR.yaw=((MKR.yaw+Math.PI)%6.28319+6.28319)%6.28319-Math.PI;MKR.goal=v==='helmet'?.75:v==='eyes'||v==='nose'||v==='face'?.14:v==='body'?.7:.3;}}

/* ---- the picture behind it all: one file, cut up here. Until it's come, or if it never does, the country's own colours ---- */
function mkPics(){if(MKR.pics)return;MKR.pics={};const m=new Image();m.onload=()=>{for(const k in MKPICS){const[y,h]=MKPICS[k];if(y+h>m.naturalHeight)continue;const c=document.createElement('canvas');c.width=m.naturalWidth;c.height=h;c.getContext('2d').drawImage(m,0,-y);c.toBlob(b=>{if(!b)return;MKR.pics[k]='url('+URL.createObjectURL(b)+')';if(MKR.on)mkScene();},'image/jpeg',.92);}};m.onerror=()=>{setTimeout(()=>{MKR.pics=null;},4000);};m.src='img/creator.jpg';}
const mkPic=k=>MKR.pics&&MKR.pics[k]||'linear-gradient(180deg,rgba(20,16,42,.25),rgba(20,16,42,.75)),'+natFlag(k);
function mkScene(){const[a,b]=$('mkPic').children,w=mkPic(MKR.d.nat);if(MKR.pic===w)return;const f=MKR.pic?MKR.top?a:b:a;f.style.backgroundImage=w;MKR.top=f===b;b.style.opacity=MKR.top?1:0;MKR.pic=w;const t=document.querySelector('#mkPass .t');if(t)t.style.backgroundImage=w;}

/* one row of choices: the arrow keys go along it, Tab goes past it. L: [value, name, colour or null].
   o.pic(v): the look to show in a picture on each; o.cards(b,v): fill the button yourself; o.kind: the class of the row */
function mkGroup(id,label,L,get,set,o){o=o||{};const s=hmk('div','s'+(o.wide?' w':'')),h=hmk('div','h',label),n=hmk('span'),g=hmk('div',o.kind||(o.pic?'p':'g'));h.id='mk-'+id;g.setAttribute('role','radiogroup');g.setAttribute('aria-labelledby',h.id);
  const mark=()=>{for(const b of g.children){const on=b._v===get();b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;if(o.words)b.textContent=o.words(b._v);if(on&&o.name)n.textContent=b._n;if(o.pic)mkShoot(b,o.pic(b._v),o.full,o.close);}if(![...g.children].some(b=>b.tabIndex===0)&&g.firstChild)g.firstChild.tabIndex=0;if(o.name&&![...g.children].some(b=>b._v===get()))n.textContent='';};
  for(const[v,name,c]of L){const b=hmk('button',c?'sw':o.cls||'');b.type='button';b._v=v;b._n=name;b.setAttribute('role','radio');if(c){b.style.setProperty('--c',c);b.setAttribute('aria-label',name);b.title=name;}else if(o.cards)o.cards(b,v);else if(o.pic)b.append(mkCanvas(o.full),hmk('span','',name));else b.textContent=name;
    b.onclick=()=>{set(v);mkLook(o.view||'you');mkMark();};g.append(b);}
  if(o.name)h.append(n);if(!o.bare)s.append(h);else{g.setAttribute('aria-label',label);g.removeAttribute('aria-labelledby');}s.append(g);s._mark=mark;$('mkIn').append(o.bare?g:s);if(o.bare)g._mark=mark;return s;}
const mkCanvas=full=>{const c=hmk('canvas');c.width=full?240:132;c.height=full?280:120;return c;};
/* ---- the little pictures: one or two a frame, by the same studio, and kept ---- */
function mkShoot(b,l,full,close){const k=(full?'F':close?'C':'T')+l.join()+'/'+(full?MKR.d.col:0);if(b._k===k)return;b._k=k;MKR.jobs=MKR.jobs.filter(q=>q.b!==b);MKR.jobs.push({b,l,k,full,close});}
function mkSnap(R){for(let n=0;n<2&&MKR.jobs.length;n++){const j=MKR.jobs.shift(),c=j.b.querySelector('canvas');if(!c||!j.b.isConnected)continue;let pic=ST.T.get(j.k);if(!pic){const w=c.width,h=c.height;R.r.setPixelRatio(1);R.r.setSize(w,h,false);
    if(j.full){styleDress(R,j.l);styleDraw(R,'jacket',.32,w,h,true);}
    /* only the head is new: put it on the body that's standing there */
    else{const was=R.c.face.children.find(m=>m.userData.k==='face'),old=was.geometry,nk=R.c.skinN,on=nk.geometry;skinTo(j.l[12]);let g,n;try{n=neckGeo(j.l);g=headGeo(j.l,BIKECOLS[MKR.d.col][1],j.l[8]&&!CAPS[j.l[8]].bare?'cap':'bare');}finally{skinTo(LOOK[12]);}was.geometry=g;nk.geometry=n;const U=R.c.kit.mat.userData.U;cbDial(U,j.l);try{styleDraw(R,j.close?'mug':'head',j.close?.12:.45,w,h,true);}finally{cbDial(U,R.c.kit.look);was.geometry=old;nk.geometry=on;g.dispose();n.dispose();}}
    pic=document.createElement('canvas');pic.width=w;pic.height=h;pic.getContext('2d').drawImage(R.r.domElement,0,0,w,h);if(ST.T.size>240)ST.T.clear();ST.T.set(j.k,pic);if(j.full)n=2;}
  const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.drawImage(pic,0,0);}}

const mkRGB=c=>{const q=new THREE.Color(c[0],c[1],c[2]);return'#'+q.getHexString();};
/* what you'd have on in the picture and on the disc: a hat only while hats are what you're looking at, or at the end */
const mkWorn=()=>{const l=MKR.d.look.slice();if(!MKR.hat&&MKR.step!==4)l[8]=0;if(MKR.mode==='mirror'&&!MKR.hat&&MKR.step!==4||l[8]&&!STOCK.cap[l[8]].na)l[8]=0;return l;};
const mkPut=(i,v)=>{const D=MKR.d;if(D.look[i]!==v)mkKeepFor('');D.look=D.look.slice();D.look[i]=v;};
/* everything only one country has: [which list, number] */
const mkOnly=k=>['cut','beard','cap'].flatMap(q=>STOCK[q].map((it,i)=>[q,i]).filter(([,i])=>STOCK[q][i].na===k));
/* another country: whatever was only the last one's comes off again, unless it was yours already */
function mkNation(k){const D=MKR.d;D.nat=k;for(const q of['cut','beard','cap']){const s=LOOKS_[q],it=STOCK[q][D.look[s]];if(it.na&&it.na!==k&&!(MKR.mode!=='new'&&owns(q,D.look[s])))mkPut(s,D.base[s]);}}
const mkMark=()=>{const D=MKR.d,I=$('mkIn'),n=natOf(D.nat),T=$('mkTabs').children,small=['Man|Woman'.split('|')[D.look[0]],LANDS[D.nat].name,CUTS[D.look[5]].n,faceOk(D.look[16])?'Your own':'As it comes',cleanName(D.name)];for(let i=0;i<5;i++)T[i].lastChild.textContent=MKR.mode!=='new'||MKR.seen.has(i)&&i!==MKR.step||i===4&&small[4]?small[i]||'':'';
  for(const s of I.children)if(s._mark)s._mark();mkScene();
  const say=MKR.warn||[MKR.mode==='mirror'?'The clerk is looking the other way, politely.':'You can change your mind later, at any town hall.',
    MKR.mode==='card'?'Changing it takes a town hall and a stamp.':MKR.mode==='mirror'?D.nat===NATION?NATCLERK[HALLK.H&&HALLK.H.k]||NATCLERK.aldmoor:NATVISA[D.nat]:'',
    MKR.mode==='mirror'?'It\'s an honest mirror. Hats are off, for the sake of the hair.':MKR.mode==='new'?'Shops and barbers have plenty more, once you\'re earning.':'','Move something and see. There\'s an undo.','new'===MKR.mode?'':MKR.mode==='mirror'?'A new name comes with a certificate.':''][MKR.step];$('mkSay').textContent=say;};
const NATCLERK={aldmoor:'"Changing sides? No hard feelings. There\'s a form, but it\'s a short one."',norvale:'"One stamp, no yodelling test. They stopped the test. There were complaints."',dalmalio:'"Everybody is from here, a little. Now we write it down."',tortanya:'"You want to be from here? Sit in the shade for a bit first. There. You are."',yunhai:'"It takes one stamp and one cup of tea. The stamp is optional."'};
const NATVISA={aldmoor:'No charge. You\'ll need a visa for Norvale and one for Yunhai.',norvale:'No charge, and no visa needed for Norvale: you carry a citizen\'s card instead.',dalmalio:'No charge. You\'ll need a visa for Norvale, like anybody else.',tortanya:'No charge. You\'ll need a visa for Norvale, and a coat.',yunhai:'No charge, and no visa needed for Yunhai. You\'ll need one for Norvale.'};

/* ---- the pages ---- */
const MKPAGE=[
  ()=>{const I=$('mkIn');I.append(hmk('h3','',MKR.mode==='new'?'First things first. You are':'You are'));
    mkGroup('sex','You are',[[0,'Man'],[1,'Woman']],()=>MKR.d.look[0],v=>{const D=MKR.d;mkPut(0,v);if(MKR.mode==='new'&&!D.hairy)mkPut(5,D.base[5]=v?2:0);},{bare:1,kind:'two',full:1,pic:v=>{const l=mkWorn();l[0]=v;if(MKR.mode==='new'&&!MKR.d.hairy)l[5]=v?2:0;return l;}});
    I.append(hmk('p','','It decides how your clothes are cut, and that\'s all. Every haircut, hat, job and motorbike is for everybody.'));},
  ()=>{const I=$('mkIn'),D=MKR.d,here=HALLK.H&&HALLK.H.k,L=MKR.mode==='card'?NATS.filter(n=>n.k===D.nat):NATS.filter(n=>!n.ask||MKR.mode==='mirror'&&(here===n.k||NATION===n.k)),box=hmk('div');box.id='mkLand';
    mkGroup('nat','Where you\'re from',L.map(n=>[n.k,LANDS[n.k].name]),()=>D.nat,mkNation,{bare:1,kind:'c',cards:(b,v)=>{const f=hmk('i');f.style.background=natFlag(v);b.append(f,hmk('span','',LANDS[v].name));}});
    box._mark=()=>{if(box._k===D.nat)return;box._k=D.nat;box.textContent='';const n=natOf(D.nat),h=hmk('h3'),f=hmk('i'),a=hmk('div'),b=hmk('div');f.style.background=natFlag(n.k);h.append(f,document.createTextNode(LANDS[n.k].name),hmk('span','',n.say));a.append(hmk('h4','','The place'),hmk('p','',n.place));b.append(hmk('h4','','The people'),hmk('p','',n.folk));
      box.append(h,a,b,hmk('p','wake',MKR.mode==='new'?'You wake up at '+natInn(n)+'.':MKR.mode==='mirror'&&!L.some(q=>q.ask)?'Tortanya does its own papers. Ask at the town hall in Halumeca.':'Newcomers wake up at '+natInn(n)+'.'));};box.setAttribute('aria-live','polite');I.append(box);},
  ()=>{const D=MKR.d,hex=c=>'#'+c.toString(16).padStart(6,'0'),at=(q,o)=>v=>{const l=D.look.slice();l[8]=0;l[LOOKS_[q]]=v;return l;},I=$('mkIn'),only=mkOnly(D.nat),
      mine=k=>STOCK[k].map((q,i)=>i).filter(i=>{const q=STOCK[k][i];return q.na?q.na!==D.nat&&owns(k,i)&&(OWN[k].has(i)||LOOK[LOOKS_[k]]===i):owns(k,i);}),put=(k,plain)=>v=>{mkPut(LOOKS_[k],v);if(k==='cut')D.hairy=true;if(plain)D.base[LOOKS_[k]]=v;MKR.hat=false;};
    mkGroup('skin','Skin',[1,0,2,3,4,5].map(i=>[i,SKINS[i][0],mkRGB(SKINS[i].slice(1))]),()=>D.look[12],put('skin'),{name:1,view:'cut'});
    mkGroup('eyes','Eyes',[['Brown',.40,.25,.14],['Blue',.33,.50,.66],['Green',.32,.44,.24],['Dark',.17,.11,.08]].map((c,i)=>[i,c[0],mkRGB(c.slice(1))]),()=>D.look[9],put('eyes'),{name:1,view:'cut'});
    mkGroup('hair','Hair',mine('cut').map(i=>[i,CUTS[i].n]),()=>D.look[5],put('cut',1),{wide:1,view:'cut',pic:at('cut')});
    /* the row only people from there have. Hair and beards are one of each; a hat goes on and off */
    if(only.length){const s=hmk('div','s w nat'),h=hmk('div','h'),f=hmk('i'),g=hmk('div','p');f.style.background=natFlag(D.nat);h.id='mk-only';h.append(f,document.createTextNode('From '+LANDS[D.nat].name),hmk('span','','Only people from there have these'));g.setAttribute('role','group');g.setAttribute('aria-labelledby',h.id);
      for(const[k,i]of only){const q=LOOKS_[k],b=hmk('button');b.type='button';b.append(mkCanvas(),hmk('span','',STOCK[k][i].n));b.title=STOCK[k][i].d;b._q=[k,i];b.onclick=()=>{const off=D.look[q]===i;mkPut(q,off?D.base[q]:i);if(k==='cut')D.hairy=true;MKR.hat=k==='cap'&&!off;mkLook(k==='beard'?'beard':'cut');mkMark();};g.append(b);}
      s._mark=()=>{for(const b of g.children){const[k,i]=b._q,l=D.look.slice();l[8]=0;l[LOOKS_[k]]=i;b.setAttribute('aria-pressed',D.look[LOOKS_[k]]===i);mkShoot(b,l);}};s.append(h,g);I.append(s);}
    mkGroup('hue','Hair colour',mine('hue').map(i=>[i,HUES[i].n,hex(HUES[i].c)]),()=>D.look[6],put('hue'),{name:1,view:'cut'});
    mkGroup('specs','Glasses',SPECS.map((q,i)=>[i,q.n]),()=>D.look[13],put('specs'),{view:'beard'});
    mkGroup('beard','Beard',mine('beard').map(i=>[i,BEARDS[i].n]),()=>D.look[7],put('beard',1),{view:'beard'});
    if(D.look[1]===0)mkGroup('dye','Your jacket',DYES.map((q,i)=>[i,q.n,mkRGB(q.c)]),()=>D.look[15],put('dye'),{name:1});
    mkGroup('bike','Your bike',BIKECOLS.map((c,i)=>[i,c[0],hex(c[1])]).filter(q=>q[0]<8||NVX.cols.has(q[0])||q[0]===COOP.col),()=>D.col,v=>{D.col=v;MKR.hat=false;},{name:1,view:'helmet'});},
  ()=>mkFacePage(),
  ()=>{const I=$('mkIn'),D=MKR.d,s=hmk('div','s nmw'),l=hmk('label','h','What shall we call you?'),r=hmk('div','nm'),i=hmk('input'),b=hmk('button','','Suggest one');i.id=l.htmlFor='mkName';i.type='text';i.maxLength=14;i.autocomplete='off';i.spellcheck=false;i.placeholder='Up to 14 letters';i.value=D.name;
    i.oninput=()=>{D.name=cleanName(i.value);MKR.warn='';mkMark();};b.type='button';b.onclick=()=>{i.value=D.name=mkNameFor(D.nat,D.look[0],D.name);MKR.warn='';mkMark();};b.setAttribute('aria-label','Suggest a name from '+LANDS[D.nat].name);r.append(i,b);s.append(l,r);I.append(s);
    mkGroup('plate','On your number plate',[[true,'Your name'],[false,'A number']],()=>D.plate,v=>{D.plate=v;},{name:1,cls:'pl',words:v=>plateWords(D.name,v)});
    const p=hmk('div');p.id='mkPass';const t=hmk('div','t'),f=hmk('i'),dl=hmk('dl'),m=hmk('pre'),c=hmk('canvas');c.width=220;c.height=270;c.setAttribute('role','img');m.setAttribute('aria-hidden','true');f.style.background=natFlag(D.nat);t.style.backgroundImage=mkPic(D.nat);t.append(f,hmk('span','',LANDS[D.nat].name),hmk('small','','Courier\'s passport'));p.append(t,c,dl,m);I.append(p);
    p._mark=()=>{const n=cleanName(D.name)||'',N=natOf(D.nat),k=mkWorn().join()+D.col;if(p._k!==k){p._k=k;const g=c.getContext('2d'),face=visaFace(mkWorn(),D.col);g.drawImage(face,0,0);c.setAttribute('aria-label','Your photo');}
      dl.textContent='';const cap=D.look[8]?CAPS[D.look[8]]:null,row=(a,b,q)=>{const e=hmk('div',q||'');e.append(hmk('dt','',a),hmk('dd','',b));dl.append(e);};row('Name',n||'Still to come','w n');row('From',LANDS[D.nat].name);row('Occupation','Courier');row('Hair',HUES[D.look[6]].n+', '+CUTS[D.look[5]].n.toLowerCase()+(cap&&cap.na?', under a '+cap.n.toLowerCase():''),'w');row(MKR.mode==='new'?'Wakes up at':'Gender',MKR.mode==='new'?natInn(N):['Man','Woman'][D.look[0]]);row('Distinguishing marks',D.look[13]?'Glasses, and glad of them':N.mark);
      const z=(s,q)=>(s.toUpperCase().normalize('NFD').replace(/[^A-Z0-9]/g,'<')+'<'.repeat(60)).slice(0,q);m.textContent='P<'+z(LANDS[D.nat].name+'<<'+(n||'?'),42)+'\n'+z('LM'+(shiftHash(n+D.nat)>>>0)%1e7+'<<LAST MILE<<SIGNED FOR',44);};}];
const mkNameFor=(k,x,was)=>{const n=natOf(k),L=x?n.w:n.m;let s=was;for(let i=0;i<20&&s===was;i++){s=L[Math.floor(Math.random()*L.length)];const l=s+' '+n.l[Math.floor(Math.random()*n.l.length)];if(Math.random()<.5&&l.length<=14)s=l;}return s;};
/* tab: it was asked for from the row of tabs, so that keeps the focus */
function mkStep(i,tab){i=clamp(i,0,4);const I=$('mkIn');MKR.step=i;MKR.seen.add(i);MKR.jobs=[];MKR.warn='';I.textContent='';$('mkOv').classList.toggle('nat',i===1);[...$('mkTabs').children].forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1;});I.setAttribute('aria-labelledby','mkT'+i);
  MKPAGE[i]();mkLook(i===2?'cut':i===3?'face':'you');if(i!==2&&i!==3&&MKR.goal===undefined)MKR.yaw=.35;const nw=MKR.mode==='new',last=i===4;$('mkBack').hidden=!i;$('mkNext').hidden=last;$('mkNext').className=nw?'':'q';$('mkNext').textContent=nw?'Next: '+MKSTEPS[Math.min(4,i+1)].toLowerCase():'Next';$('mkGo').hidden=nw&&!last;mkMark();I.scrollTop=0;
  /* on a phone, going straight to the name would throw the keyboard up over everything */
  if(!tab){const n=i===4&&!MKR.d.name&&!(window.matchMedia&&matchMedia('(pointer:coarse)').matches)&&$('mkName');(n||I.querySelector('[tabindex="0"]')||I).focus({preventScroll:true});}else $('mkT'+i).focus({preventScroll:true});}
function openMaker(mode,page){if(MKR.on||ST.on)return;const D=MKR.d={name:COOP.name,look:LOOK.slice(),col:COOP.col,plate:PLNAME.on,nat:NATION,base:LOOK.slice(),hairy:mode!=='new'};
  for(const k of['cut','beard','cap'])if(STOCK[k][D.base[LOOKS_[k]]].na)D.base[LOOKS_[k]]=0;
  if(mode==='new')D.look[8]=D.base[8]=0;      /* no courier's cap to begin with, or nobody would see the hair they've just chosen. It's in the wardrobe */
  Object.assign(MKR,{on:true,mode,view:'',hist:[],hw:'',t:performance.now(),seen:new Set(),hat:false,warn:'',pic:'',yaw:.35});mkLook('you');for(const k in keys)keys[k]=false;if(started)boardOpen=true;try{document.exitPointerLock&&document.exitPointerLock();}catch(_){}
  $('mkH').textContent=mode==='new'?'Who\'s riding, then?':mode==='mirror'?'The registrar':'Your courier';$('mkGo').textContent=mode==='new'?'Start':'Keep it';
  mkPics();for(const q of $('mkPic').children)q.style.backgroundImage='';$('mkOv').hidden=false;if(!ST.look)ST.look=LOOK.slice();try{const R=styleRig();$('mkView').prepend(R.r.domElement);}catch(_){}
  mkStep(page||0);}
/* then: what to do instead of going back to the registrar */
function shutMaker(then){if(!MKR.on)return;MKR.on=false;MKR.jobs=[];$('mkOv').hidden=true;if(ST.R){$('stView').prepend(ST.R.r.domElement);ST.R.key='';ST.R.r.setSize(1,1,false);}
  if(typeof then==='function')then();else if(MKR.mode==='mirror'&&HALLK.H)hallReg(MKR.said||'"That\'s you, then. We thought so."');else if(started)closeBoard();else{$('go').focus({preventScroll:true});$('go').scrollIntoView({block:'nearest'});}MKR.said='';}
/* keep the draft */
function makerDone(){const D=MKR.d,n=cleanName(D.name),was=cleanName(COOP.name),hall=MKR.mode==='mirror'&&HALLK.H;
  if(MKR.mode==='new'&&!n){if(MKR.step!==4)mkStep(4);MKR.warn='You\'ll want a name first. Any name. We can suggest one.';mkMark();$('mkName').focus();return;}
  if(n){COOP.name=n;mkeep('lm-name',n);}
  if(D.look[12]!==LOOK[12]){for(const k in _gripG)delete _gripG[k];if(fpHands)fpHands.build=-1;if(BATHME){scene.remove(BATHME);BATHME=null;}}      /* hands made earlier are the wrong colour now */
  LOOK=D.look.slice();skinTo(LOOK[12]);mkeep('lm-sex',SEXES[LOOK[0]]);saveStyle();COOP.col=D.col;mkeep('lm-col',D.col);PLNAME.on=D.plate;mkeep('lm-plate',D.plate?'name':'number');paintOwnBike();
  const v=hallVisa();HOWN.sig=WALV.sig='';if(typeof LOOKS!=='undefined')LOOKS.sig='';mkCard();
  if(MKR.mode!=='new'){sfx('camera-flash',.4);const nm=hall&&n&&n!==was,to=hall&&D.nat!==NATION?D.nat:'';if(nm)hallNamed(n,was);
    if(to){shutMaker(()=>natTake(to));return;}if(nm){shutMaker(()=>hallCert(n,was,v));return;}
    MKR.said='"Ah. Much better. No, there was nothing wrong with the last one."';shutMaker();return;}
  setNation(D.nat);told('faces');MKR.fresh=false;$('startOv').classList.remove('fresh');NVIN.pick=natOf(D.nat).pick;NVIN.pick?mkeep('lm-inn',NVIN.pick):0;shutMaker();
  /* the land round that hotel is built behind the start card, the same as for anybody who wakes up there */
  if(startBay()){const g=$('go');g.disabled=true;g.textContent='Building '+LANDS[D.nat].name+'…';}else $('go').click();}
/* the quick choices on the start card, and whatever you've got on */
function mkCard(){$('coopName').value=COOP.name;[...$('coopSex').children].forEach((q,k)=>{q.classList.toggle('on',k===LOOK[0]);q.setAttribute('aria-pressed',k===LOOK[0]);});[...$('coopHair').children].forEach((q,k)=>q.classList.toggle('on',hairIs(k)));for(const q of $('coopCols').children)q.classList.toggle('on',q.title===BIKECOLS[COOP.col][0]);}
function makerMirror(page){const H=HALLK.H;hallShut();HALLK.H=H;openMaker('mirror',page===undefined?2:page);}

/* every frame, started or not */
{const f=updateLands;let was=0;updateLands=now=>{f(now);makerTick();if(started)faceNews(Math.min(.2,(now-was)/1000));was=now;};}
function makerTick(){if(!MKR.on)return;if(started&&!boardOpen){MKR.mode='card';shutMaker();return;}
  const now=performance.now(),dt=Math.min(.05,(now-MKR.t)/1000);MKR.t=now;const v=$('mkView'),w=v.clientWidth,h=v.clientHeight,R=ST.R;if(!R||!w||!h)return;
  if(MKR.goal!==undefined)MKR.yaw+=(MKR.goal-MKR.yaw)*Math.min(1,dt*7);else if(MKR.spin)MKR.yaw+=dt*.45;
  const was=COOP.col;COOP.col=MKR.d.col;try{styleDress(R,mkWorn());mkSnap(R);R.r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.r.setSize(w,h,false);styleDress(R,mkWorn());styleDraw(R,MKR.view,MKR.yaw,w,h);}finally{COOP.col=was;}}
/* it hears every key before the game does */
addEventListener('keydown',e=>{if(!MKR.on)return;e.stopPropagation();const k=e.key,t=e.target,rg=t&&t.type==='range',ty=t&&t.tagName==='INPUT'&&!rg;
  if(k==='Escape'){e.preventDefault();e.stopImmediatePropagation();shutMaker();return;}
  if(k==='Tab'){const L=[...$('mkOv').querySelectorAll('button,input')].filter(q=>q.tabIndex>=0&&q.offsetParent),i=L.indexOf(document.activeElement);e.preventDefault();e.stopImmediatePropagation();if(L.length)L[(i+(e.shiftKey?-1:1)+L.length)%L.length].focus();return;}
  if(ty&&k==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)makerDone();return;}
  if(rg&&/^Arrow|^Home$|^End$|^Page/.test(k))return;      /* a slider's own */
  const g=!ty&&t&&t.closest&&t.closest('[role=radiogroup],[role=tablist]');if(g){if(/^Arrow/.test(k))mkArrow(g,k,e);}else if(!ty&&(k==='ArrowLeft'||k==='ArrowRight')){e.preventDefault();mkTurn(k==='ArrowLeft'?-1:1);}
  e.stopImmediatePropagation();},true);
function mkArrow(g,k,e){e.preventDefault();const d=k==='ArrowRight'||k==='ArrowDown'?1:-1,l=[...g.children],b=l[(l.indexOf(document.activeElement)+d+l.length)%l.length];b.focus();b.click();}

/* ================= where you're from ================= */
function setNation(k){NATION=natOf(k).k;mkeep('lm-nation',NATION);WALV.sig='';WALV.card=null;}
/* first in the list of what a mate hears, and only from abroad. Once it's been said, it has to be unsaid */
{const f=myState;let said=false;myState=function(){const s=f(),i=NATKEY.indexOf(NATION);if(i>0){s.na=i;said=true;}else if(said)s.na=null;return s;};}
/* the registrar's page for a new citizenship is the maker's own */
function natPage(){makerMirror(1);}
function natTake(k){const was=NATION,H=HALLK.H,n=natOf(k);if(k===was)return;natKeep();setNation(k);let v=false;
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
