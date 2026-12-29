/* ---------- made in Norvale: the lists ----------
   What Norvale's motorcycle shop and garage sell, as plain lists. Loaded before gauges.js, fleet.js and coop.js, which add these
   to the END of their own (GAUGES, FLEET, BIKECOLS): places in those are saved and sent, so only ever add to the end of these too.
   The bikes are built in nvbikes.js, the shop in nvshop.js, and what the garage fits in nvextras.js. All the makers are made up.
   Three more numbers than Aldmoor's: climb (less of a hill is felt), snow (how much a snowy road unsettles it), cosy (how much
   of the cold reaches you). nv: only sold in Norvale. col: which paint it stands in the shop in. disc: it has discs, not drums */
/* came later. Bikes are known by their place in the list, so these go on the end of it, after Dalmalio's */
const NVFLEET2=[
  {id:'postillion690',nv:1,col:10,mk:'Brannhof',n_:'Postillion 690',yr:'1938',p:2600,d:'The 600 with a bigger pot and neat little leg shields tucked flat against the frame. For riders with standards.',
    n:{pow:.98,top:1.13,brake:.82,nim:.99,quick:.95,hold:1.05,care:.55,use:.76,tank:23,gears:4,climb:.55,snow:.45,cosy:.5},snd:{p:.57,cut:930,q:3,beat:5.7,deep:.6,vol:1.18}}];
const NVFLEET=[
  {id:'postillion',nv:1,col:10,mk:'Brannhof',n_:'Postillion 600',yr:'1936',p:2200,d:'Took the post over the passes for thirty winters. Leather panniers, a deep saddle and a horn to warn the cows.',
    n:{pow:.72,top:.85,brake:.76,nim:.98,quick:.90,hold:1.05,care:.55,use:.72,tank:23,gears:4,climb:.55,snow:.45,cosy:.6},snd:{p:.60,cut:950,q:3,beat:6.0,deep:.55,vol:1.15}},
  {id:'silberdistel',nv:1,col:8,mk:'Lindar',n_:'Silberdistel 500',yr:'1952',p:3900,d:'A flat twin and a shaft where the chain should be. Snow white and maroon, and quiet enough to hear the cowbells.',
    n:{pow:.82,top:.94,brake:.90,nim:1.03,quick:1.02,hold:1.04,care:.68,use:.76,tank:19,gears:4,climb:.8,snow:.6,cosy:.9},snd:{p:.76,cut:1250,q:1.8,beat:11,deep:.28,vol:.9}},
  {id:'murmel',nv:1,col:11,mk:'Zwick',n_:'Murmel 150',yr:'1963',p:1350,d:'A tiny two-stroke on great big wheels. Named after the marmot: small, round and always halfway up something.',
    n:{pow:.86,top:.63,brake:.84,nim:1.20,quick:1.28,hold:.88,care:.98,use:.40,tank:9,gears:4,climb:.55,snow:.6,lean:.96},snd:{p:1.34,cut:2900,q:5,beat:30,deep:.34,vol:.78}},
  {id:'bernhard',nv:1,col:12,mk:'Brannhof',n_:'Bernhard & Sledge',yr:'1938',p:3400,d:'The mountain rescue\'s own: a vee-twin with a sledge on the left, a ski under it, and a seat made for a very large dog.',
    n:{pow:.62,top:.67,brake:.74,nim:.80,quick:.72,hold:1.60,care:.40,use:1.12,tank:22,gears:4,lean:.05,climb:.6,snow:.1,cosy:.85},snd:{p:.58,cut:1050,q:2.6,beat:7.6,deep:.5,vol:1.2}},
  {id:'ibex',nv:1,col:9,disc:1,mk:'Torvik',n_:'Ibex 900',yr:'New',p:6900,d:'Tall, spoked and wrapped in crash bars. Built to go over the pass whether or not the road has been ploughed.',
    n:{pow:1.08,top:1.04,brake:1.10,nim:1.08,quick:1.15,hold:1.18,care:.88,use:1.12,tank:24,gears:6,climb:.65,snow:.25,cosy:.75},snd:{p:1.02,cut:4600,q:1.6,beat:27,deep:.2,vol:1.1}}];

/* two old sets and a new one. alt: the second needle is an altimeter, in metres above the sea */
const NVGAUGES=[
  {id:'carved',nv:1,n:'Carved pair',s:'Pear wood, burnt numbers and an edelweiss, by hand',p:160,face:'#e6cf9f',ink:'#3b2210',needle:0x7a2434,cap:0x4a2a14,red:'#9a2f24',rim:'wood',cup:0x8a5a30,lit:[1,.78,.48],serif:true,dials:[[118,128,112],[394,128,112]]},
  {id:'summit',nv:1,n:'Summit altimeter',s:'How fast on the left, how high on the right. It really knows',p:190,face:'#26343c',ink:'#eef4f6',needle:0xf0d060,cap:0x8a2a3a,red:'#e8604a',rim:'brass',cup:0x4a3a24,lit:[.80,1,.92],alt:1200,dials:[[118,128,112],[394,128,112]]},
  {id:'polar',nv:1,n:'Northern lights',s:'A modern screen with the winter sky behind it',p:210,modern:true}];

/* paint only Norvale mixes: name, colour, and the finish that goes with it (fleetMat in fleet.js).
   1 pearl, 2 metal flake, 3 changes colour as the light moves across it */
const NVCOLS=[['Varnholt maroon',0x8a2436],['Glacier blue',0x5fa3c4,2],['Post yellow',0xe8b428],['Spruce green',0x1f4a3a,2],['Edelweiss pearl',0xe9ecec,1],['Northern lights',0x2a7a6a,3]];
