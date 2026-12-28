/* ---------- made in Tortanya: the lists ----------
   What Halumeca Motors sells, as plain lists, like dmkit.js. Loaded before fleet.js and coop.js, which put these at the END of their own (FLEET,
   BIKECOLS): places in those are saved and sent, so only ever add to the end of these. The bikes are drawn in ttbikes.js, and so are the row in
   the garage's menu and what there is to press E for on the floor. tt: only sold in Tortanya. col: which paint it stands there in */
const THFLEET=[
  {id:'dustdevil',tt:1,col:22,mk:'Orrolo',n_:'Dust Devil 400',yr:'1973',p:3900,d:'Tall, single-minded and hard to knock over. The panniers are raffia, so they bounce.',
    n:{pow:.96,top:.92,brake:.92,nim:1.18,quick:1.24,hold:1.46,care:.74,use:.72,tank:17,gears:5,lean:.98,climb:1.35,snow:.8},snd:{p:.78,cut:2300,q:2.6,beat:10.5,deep:.38,vol:1.12}},
  {id:'errand',tt:1,col:23,mk:'Orrolo',n_:'Errand 90',yr:'1968',p:980,d:'For one-lane paths and large families. Nobody has found out what stops the engine.',
    n:{pow:.58,top:.54,brake:.80,nim:1.36,quick:1.42,hold:1.16,care:.58,use:.22,tank:7,gears:3,lean:.90,climb:1.05},snd:{p:1.34,cut:2100,q:4.6,beat:26,deep:.34,vol:.68}},
  {id:'verandah',tt:1,col:24,mk:'Morrok',n_:'Verandah 250',yr:'Last Tuesday',p:2650,d:'Zadi built it for the rainy season and got carried away. An armchair, a roof and a lamp to read by.',
    n:{pow:.74,top:.62,brake:.80,nim:.92,quick:.86,hold:1.18,care:.48,use:.70,tank:14,gears:4,lean:.78,climb:.95,cosy:.7},snd:{p:.70,cut:1500,q:3,beat:9.2,deep:.44,vol:.95}}];
/* 1 pearl, 2 metal flake, as in nvkit.js */
const THCOLS=[['Halumeca clay',0xb8562c],['Market teal',0x1f8a84],['Weaver\'s gold',0xe0a024],['Indigo cloth',0x2f3f92],['Dust',0xc9a678],['Leaf',0x6f9a3a],['Copper pot',0xb06a38,2]];
/* tank stickers, for the end of DMSTICK (dmextras.js). Drawn in ttgarage.js */
const THSTICKS=[['Giraffe','Sees further than you do',12,'tt'],['Round hut','Home, or somebody\'s',12,'tt'],['Hippo','Has right of way',12,'tt'],['The Old Man','You\'ve seen all of Tamarrakh. He\'d nod, if he did',0,'keep'],['The Halm','You\'ve seen all of Isenhalm. Both sides of the snow',0,'keep']];
