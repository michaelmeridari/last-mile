/* ---------- made in Dalmalio: the lists ----------
   What Dalmalio's motorcycle shop and garage sell, as plain lists, like nvkit.js. Loaded before gauges.js, fleet.js and coop.js, which
   put these at the END of their own (GAUGES, FLEET, BIKECOLS): places in those are saved and sent, so only ever add to the end of these.
   The bikes are drawn in dmbikes.js, and the bits and pieces in dmextras.js, which also has the shop's stock list. All the makers are made up.
   dm: only sold in Dalmalio. col: which paint it stands in the shop in (BIKECOLS: 14 is the first of these below) */
const DMFLEET=[
  {id:'cicala',dm:1,col:14,mk:'Zefiro',n_:'Cicala 150',yr:'1961',p:1650,d:'Curves like a bay, sings like a cicada. A rack, a glovebox and a flat floor, so the shopping comes too.',
    n:{pow:.90,top:.66,brake:.86,nim:1.26,quick:1.32,hold:.86,care:.70,use:.34,tank:10,gears:4,lean:.94,climb:.9},snd:{p:1.30,cut:2500,q:4,beat:31,deep:.30,vol:.74}},
  {id:'fulmine',dm:1,disc:1,col:17,mk:'Corsari',n_:'Fulmine 750',yr:'1974',p:6200,d:'Red, naturally. Two big pots set at right angles, half a fairing and no patience whatsoever.',
    n:{pow:1.30,top:1.17,brake:1.20,nim:1.10,quick:1.32,hold:1.02,care:1.28,use:1.26,tank:18,gears:5,lean:1.12},snd:{p:.88,cut:4200,q:1.8,beat:17,deep:.26,vol:1.2}},
  {id:'balestra',dm:1,col:16,mk:'Bellandi',n_:'Balestra 500',yr:'1967',p:3100,d:'One pot lying flat on its back, a flywheel out in the wind, and a saddle stitched by somebody\'s aunt.',
    n:{pow:.90,top:1.02,brake:.92,nim:1.16,quick:1.28,hold:.98,care:1.16,use:.88,tank:16,gears:5,lean:1.08},snd:{p:.72,cut:2100,q:2.8,beat:8.8,deep:.42,vol:1.15}},
  {id:'formica',dm:1,col:15,mk:'Zefiro',n_:'Formica 200',yr:'1956',p:2300,d:'The front half of a scooter, the back half of a market. Named after the ant, for what it can carry.',
    n:{pow:.60,top:.56,brake:.76,nim:.90,quick:.80,hold:1.40,care:.42,use:.62,tank:12,gears:4,lean:.05,climb:.8},snd:{p:1.10,cut:1900,q:4.5,beat:24,deep:.38,vol:.82}}];

/* pl: the colour of the plate three clocks are set in; mid: where the small dark plate between two clocks goes, if not in the middle */
const DMGAUGES=[
  {id:'riviera',dm:1,n:'Riviera enamel',s:'Sea blue enamel with the sun coming up in the middle',p:140,face:'#eaf4f4',ink:'#1f5a86',needle:0xd8482a,cap:0xd8b04a,red:'#d8482a',rim:'chrome',cup:0x8ec4d6,pl:['#a9d6e2','#5f9fbe'],lit:[.84,.96,1],plate:true,serif:true,dials:[[256,128,120],[62,150,50],[450,150,50]]},
  {id:'maiolica',dm:1,n:'Painted tiles',s:'Fired and painted by hand. No two lemons alike',p:165,face:'#f7f2e2',ink:'#234a8c',needle:0xc8502a,cap:0xe8b428,red:'#c8502a',rim:'brass',cup:0x2f5f9e,lit:[1,.90,.70],serif:true,dials:[[118,128,112],[394,128,112]]},
  {id:'corsa',dm:1,n:'Corsa clocks',s:'White on black, the big one\'s the revs, and it starts at the bottom for a reason',p:175,face:'#101114',ink:'#fbfbf6',needle:0xffd23a,cap:0x2a2c30,red:'#e8201c',rim:'black',cup:0x1a1b1e,lit:[1,.92,.80],mid:212,dials:[[92,146,88],[366,128,122]]},
  {id:'rondine',dm:1,n:'Swallow clocks',s:'Ivory and racing green, with a swallow on each',p:155,face:'#f3ead0',ink:'#1d3a2c',needle:0x9c1c1a,cap:0x1d3a2c,red:'#b0281e',rim:'brass',cup:0x1f4634,lit:[1,.86,.60],serif:true,dials:[[118,128,112],[394,128,112]]},
  {id:'tramonto',dm:1,n:'Sundown screen',s:'The bay at sunset, all day long. The sea gets up when the revs do',p:210,modern:true}];

/* 1 pearl, 2 metal flake, as in nvkit.js */
const DMCOLS=[['Portamare blue',0x4a9ac8],['Limoncello',0xf0cc3c],['Terracotta',0xc8643c],['Corsa red',0xc4161c],['Pistachio',0xa6cc96],['Bougainvillea',0xc23a80,1],['Sea glass',0x46b0a6,2],['Almond blossom',0xf0c4c4]];
