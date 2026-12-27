/* ================= Dalmalio: work and play =================
   The light half, loaded with the game: who you'd be working for, their messages, the lines on the phone and the badges on the map. It has
   to be here from the start because a job's number goes in the co-op message (shift.js), so it can't depend on what's been fetched.
   The rest comes with the country: js/dmgelato.js (DMGE: ice cream on the front at Portamare), js/dmboat.js (DMBO: Nino's boats and the
   oyster baskets) and js/dmkart.js (DMKA: the kart track above the town). Karts aren't a shift: you just turn up.
   Everything in those three is worked the same way: whatever's next has a gold ring on it, and it's click, hold, or hold and let go. */
const DMW={
  gel:{x:38403,z:-7484,yaw:Math.PI,way:{name:'Gelateria Pia',type:'gelato',x:38403,z:-7494,y:3.45}},
  boat:{x:38900,z:-7322,way:{name:'Nino\'s boats',type:'boats',x:38900,z:-7446,y:3.45}},
  kart:{x:39800,z:-10528,way:{name:'Pista Portamare',type:'kart',x:39786,z:-10516,y:48.1}},t:9,
  grape:{x:37842,z:-14990,way:{name:'Zio Beppe\'s vat',type:'grape',x:37820,z:-14981,y:184.1}}};
PLK.air={name:'Airport',near:'Airport',col:'#2f6fb0',fg:'#fff8ea',pri:2.0};PLG.air={f:'M12 2.500c.9 0 1.400 1 1.400 2.300v4.700l7.600 4.600v2l-7.600-2.200v4.100l2.200 1.700v1.500L12 20.200l-3.600 1v-1.500l2.200-1.700v-4.100L3 16.100v-2l7.600-4.600V4.800c0-1.300.5-2.300 1.400-2.300z'};NEAR_ORDER.push('air');
PLK.gelato={name:'Gelateria',near:'Gelateria',col:'#f08aa8',fg:'#fff8ea',pri:3.4};
PLG.gelato={f:'M7.400 11.800h9.200L12 21.400zM17 10.200a5 5 0 0 0-10 0c0 .7.500 1 1.200 1h7.600c.7 0 1.200-.3 1.200-1zM14.200 4.600a2.200 2.200 0 1 1-4.400 0a2.200 2.200 0 1 1 4.400 0'};
PLK.boats={name:'Boats and pots',near:'Boats',col:'#1f8fb0',fg:'#fff',pri:3.45};
PLG.boats={f:'M3 14.200h18l-2.600 5H5.800zM11 3.400v9.400H4.600zM12.600 5.600l5.400 7.200h-5.400z'};
PLK.kart={name:'Kart track',near:'Karts',col:'#d8402a',fg:'#fff',pri:3.5};
PLG.kart={f:'M3 13.400l4-1.400 3-3.600h4l1.200 3.600 5.800 1.200v3.600H3zM8.800 17.600a2.300 2.300 0 1 1-4.600 0a2.300 2.300 0 1 1 4.600 0M19.800 17.600a2.300 2.300 0 1 1-4.600 0a2.300 2.300 0 1 1 4.600 0'};
PLK.grape={name:'Grape treading',near:'Grapes',col:'#7a2a5a',fg:'#f6e2f0',pri:3.2};
PLG.grape={f:'M8.200 10.400a2.300 2.300 0 1 1-.01 0zM12.600 10.400a2.300 2.300 0 1 1-.01 0zM17 10.400a2.300 2.300 0 1 1-.01 0zM10.400 14a2.300 2.300 0 1 1-.01 0zM14.800 14a2.300 2.300 0 1 1-.01 0zM12.600 17.600a2.300 2.300 0 1 1-.01 0z',s:'M12.600 9.600V4.400M12.600 6.200c1.600-2.400 4-2.400 5.600-1.600'};
NEAR_ORDER.push('gelato','boats','kart','grape');
{const p=(k,o)=>{PALS[k]=o;MSG.th[k]=[];MSG.opt[k]=[];MSG.q[k]=[];MSG.un[k]=0;},go=(k,w,s)=>['Where are you?',()=>{setWay(w);tell(k,[s]);}];
 p('pia',{name:'Pia',sub:'Gelateria Pia, Portamare',col:'#e86a8e',i:'P',opts:()=>[go('pia',DMW.gel.way,'On the front in Portamare, across the road from the big square. There\'s a cone on my roof taller than my husband. It\'s on your GPS.'),
   ['How does it work?',()=>tell('pia',['They show you what they want. You take a cone, you hold the scoop in the tub and let go when it\'s round. On the cone, a bit of something on top, hand it over.','If you\'re lost, look for the gold ring. If you spill it, that one\'s yours.'])]]});
 p('nino',{name:'Nino',sub:'Boats, Portamare marina',col:'#1f7f9a',i:'N',opts:()=>[go('nino',DMW.boat.way,'End of the long jetty in Portamare. Look for two small blue boats and one large hat.'),
   ['How does it work?',()=>tell('nino',['{w} goes, {s} slows, {a} and {d} steer. Come alongside at the jetty and she ties herself up. Cleverest boat I ever had.','For the pots: follow the orange flags, stop by one, hold to haul. Big ones in the box, small ones back to their mothers.'])]]});
 p('beppe',{name:'Zio Beppe',sub:'Winery Lane, Vignola',col:'#7a2a5a',i:'B',opts:()=>[go('beppe',DMW.grape.way,'By the winery, below Vignola. Look for a big tub and a man who has never owned a watch.'),['How does it work?',()=>tell('beppe',['Boots off. Hold to lift a foot, let go when the ring is green. Squash. Other foot. That\'s it, that\'s winemaking.'])]]});
 p('franca',{name:'Franca',sub:'Pista Portamare',col:'#c8381f',i:'F',opts:()=>[go('franca',DMW.kart.way,'Up the hill behind Portamare. Follow the smell of tyres.'),
   ['How does it work?',()=>tell('franca',['Get in a kart. Five lights, then go. Three laps against whoever is hanging about.','Lift off before the bend, power on out of it. The tyres are soft. Ask my nephew, he has met all of them.'])]]});}
function dmwInvite(){if(MSG.step!==9||!P.done||P.job||SHF.on||DMR.on||MSG.q.dispatch.length||landOf(bodyX(),bodyZ())!=='dalmalio')return;
  const near=(o,r)=>Math.hypot(o.x-bodyX(),o.z-bodyZ())<r,ask=(k,L,yes,say,no,w)=>tell(k,L,[[yes,()=>{setWay(w);tell(k,[say]);},'dmw'],['Maybe later',()=>tell(k,[no]),'dmw']]);
  if(near(DMW.gel,1300)&&!told('dm-gel')){ask('pia',['Hello! I am Pia, I have the gelateria on the front at Portamare. Maud says you are good with your hands.','It is hot, the coach parties are coming, and my niece has fallen in love again. Five minutes with a scoop? Paid, and you may lick the spoon. Bring your friend, there are two windows.'],'On my way','Bravi! It\'s on your GPS. Wash your hands.','The sun is not going anywhere. Come when you like.',DMW.gel.way);DMW.wait=70;}
  else if(near(DMW.boat,2600)&&!DMW.wait&&!told('dm-boat')){ask('nino',['Nino here, end of the long jetty. I rent boats. Also I have eight baskets of oysters out there, pearls in them, and a bad knee.','Take a boat round the coast any time you like, no charge, bring it back or don\'t, it knows the way. If you empty my pots while you\'re out, I pay you.'],'I\'ll come and look','Good. It\'s on your GPS. Wear shoes you don\'t love.','The lobsters are in no hurry either.',DMW.boat.way);DMW.wait=70;}
  else if(near(DMW.kart,2600)&&!DMW.wait&&!told('dm-kart')){ask('franca',['Franca, from the kart track above Portamare. I hear you ride for a living.','Four wheels, no gears, nowhere to hide. Three laps against my regulars, on the house. The lap record is on the board and it annoys me, because it is my mother\'s.'],'Go on then','Ha! It\'s on your GPS. Bring your elbows.','Mamma says that is what she thought you\'d say.',DMW.kart.way);DMW.wait=70;}
  else if(near(DMW.grape,1800)&&!DMW.wait&&!told('dm-grape')){ask('beppe',['This is Beppe. Zio to everybody. I have a vat of grapes below Vignola and my knees have resigned.','Half a minute, bare feet, you squash. I give you a little something for the first one of the day. Two people is better, it stops you falling over.'],'Boots off, then','Bravo. It\'s on your GPS. Wash them first. Or don\'t, it adds something.','The grapes will only get squashier.',DMW.grape.way);DMW.wait=70;}}
/* kept short: near() is asked every frame */
function dmwTick(){const n=performance.now();if(n<(DMW.at||0))return;DMW.at=n+1000;if(DMW.wait)DMW.wait--;dmwInvite();}
{const J=(k,o)=>Object.assign({flour:false,apron:false,
   near(){if(k==='gel')dmwTick();const H=o.H();return!!H&&!!H.ready&&(SHF.on&&SHF.on.job===this||H.close());},
   tick(dt,live){o.H().tick(dt,live);},far(){o.H().far();},late(dt){const H=o.H();H.late&&H.late(dt);},
   prompt(pr){return o.H().prompt(pr);},use(){return o.H().use();},top(){const H=o.H();return H.top?H.top():null;},
   ticket(i,r){return o.H().ticket(i,r);},gap(i,c){return o.H().gap(i,c);},quit(T){return o.H().quit(T);},hold(T){return o.H().hold(T);},
   start(j){o.H().start(j);},stop(w,s){o.H().stop(w,s);},fresh(T){const H=o.H();H.fresh&&H.fresh(T);},mateDid(T,r,n){const H=o.H();H.mateDid&&H.mateDid(T,r,n);},
   out(){return o.H().out();},heard(s,t){const H=o.H();if(H)H.heard(s,t);},mateHands(m,s){const H=o.H();return H&&H.mateHands?H.mateHands(m,s):null;},home(){return o.H().home();},board(){const H=o.H();H&&H.board&&H.board();}},o);
 addJob({},J('gel',{id:'gelato',who:'Pia',name:'Scooping at Gelateria Pia',what:'Portamare, on the front. Cones, cups, sprinkles and small children who know their rights',pay:'£700 to £2,400',len:300,more:60,apron:true,
   H:()=>typeof DMGE==='undefined'?null:DMGE,at:()=>DMW.gel,way:()=>DMW.gel.way,place(add){add('gelato','Gelateria Pia',DMW.gel.x,DMW.gel.z,DMW.gel.way);}}),
  J('boat',{id:'pots',who:'Nino',name:'Nino\'s pearls',what:'Portamare marina. A small boat, eight baskets of oysters, and the whole coast to look at',pay:'£1,100 to £2,000',len:900,more:300,
   /* two flags out at a time, eight in all */due:n=>n<8&&openTickets().filter(T=>T.i<8).length<2,
   H:()=>typeof DMBO==='undefined'?null:DMBO,at:()=>DMW.boat,way:()=>DMW.boat.way,place(add){add('boats','Nino\'s boats',DMW.boat.x,DMW.boat.z,DMW.boat.way);add('kart','Pista Portamare',DMW.kart.x,DMW.kart.z,DMW.kart.way);add('grape','Zio Beppe\'s vat',DMW.grape.x,DMW.grape.z,DMW.grape.way);}}));}
/* the karts are on the Jobs page too, under their own heading */
{const f=shiftsPhone;shiftsPhone=function(){if(visaBars(DMW.kart.x,DMW.kart.z))return f();const w=DMW.kart.way,b=typeof DMKA!=='undefined'&&DMKA.best?' · your best lap '+DMKA.best.toFixed(1)+' s':'';
  return f()+C('JUST FOR FUN','<div class="row"><b>Go-karts at Pista Portamare</b></div><div class="dim">Above Portamare. Three laps against five locals, or each other</div><div class="row"><span class="dim">'+(landOf(bodyX(),bodyZ())==='dalmalio'?(routeDist(w)/1000).toFixed(1)+' km · ':'')+'free'+b+'</span></div><button class="tog wide" data-dmkart="1" style="margin:6px 0 10px">'+(MSG.way===w?'On your GPS':'Take me there')+'</button><div class="row"><b>Treading grapes for Zio Beppe</b></div><div class="dim">Below Vignola. Boots off, in you get. £25 to £45, once a day</div><button class="tog wide" data-dmkart="2" style="margin:6px 0 10px">'+(MSG.way===DMW.grape.way?'On your GPS':'Take me there')+'</button>');};}
$('phone').addEventListener('click',e=>{const b=e.target.closest('[data-dmkart]');if(!b)return;if(P.job){toast('Deliver your parcel first');return;}setWay(b.dataset.dmkart==='2'?DMW.grape.way:DMW.kart.way);phoneT=0;});
