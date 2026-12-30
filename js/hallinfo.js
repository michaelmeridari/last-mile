/* ---------- what visitor information has to say, country by country ----------
   One entry to a country, by its key in LANDS. Everything here has to be in the game: check before adding.
     map, motto    the words along the top of the wall map
     hello         what the person at the desk says to you; away: what's said about it in another country's hall; tip: over the list
     about         a few short lines; get: how you come there from the other countries
     special       what's worth the trip: t name, w a few words for the map, s a sentence, icon a key of PLG (places.js), and where:
                     find   part of the name it has on the phone's map (k: of that kind only), so if it moves this follows
                     at     or a spot, [x,z] in metres. The GPS takes you to the road beside it
   Adding Tortanya: one more entry, a line in HALL_AT and its colours in HALLSTY (js/townhall.js). Up to ten sights fit the map. */
const HALLINFO={
 aldmoor:{get:'No visa, whoever you are. The A8 runs through the middle, and the train from Varnholt comes in at Larch Cross.',map:'The Kingdom of Aldmoor',motto:'mild, with outbreaks of tea',
  hello:'"Hello, you! First time? Doesn\'t matter. Leaflets are free, and so is my opinion."',
  away:'"Aldmoor! Lovely. Green all over. Pack for every season and you\'ll meet them by lunchtime."',
  tip:'"Right, here\'s where I\'d go. In this order, if the weather holds. It won\'t."',
  about:['Aldmoor is moor, wood, farmland and a long southern shore, joined up by the A8 and a great many opinions about the A8.','Aldbury is the city, with a ring road round it and Market Square in the middle. Brannock makes things, Fenmoor grows things, and Kestrel Bay watches the boats.','Keep left, wave to people who let you out, and never ask which village does the best scones. Saltby has asked us to say it\'s Saltby.'],
  special:[
   {t:'The ferry and Selkie Isle',w:'Seals, a lighthouse, one café',s:'Ride on at Kestrel Bay and lean on the rail. Dolphins if you\'re lucky, orcas if you\'re very lucky, and seals on the beach at the far end.',icon:'harbour',find:/^Kestrel Bay Harbour/},
   {t:'Hawthorn Stables',w:'Ride a horse through the wood',s:'Farm horses with views of their own. There\'s a sandy track through Larchwood with a gate and some jumps in it.',icon:'stable',find:/^Hawthorn Stables/},
   {t:'Shearing at Hawthorn Farm',w:'Sheep. Clippers. Dignity optional',s:'Take a turn with the clippers. The sheep have done this before, so follow their lead.',icon:'shear',find:/^Hawthorn Farm shearing/},
   {t:'Larchwood Rig Dogs',w:'Sled dogs, on wheels',s:'No snow, so the sled has wheels. The dogs haven\'t noticed.',icon:'sled',find:/^Larchwood Rig Dogs/},
   {t:'Wethercote Park',w:'Racing all day, every day',s:'Cars going round very fast. Have a flutter, or hire the track and find out how hard it is.',icon:'track',find:/^Wethercote Park/},
   {t:'Aldgate Shopping Centre',w:'Clothes, a barber, a cinema',s:'Shops, a barber, the bank and the Royal Fleapit, a cinema with proper popcorn, all under one roof. Useful if it rains, so useful.',icon:'mall',find:/^Aldgate/},
   {t:'The Velvet Gasket',w:'Dancing, after dark',s:'Aldbury\'s nightclub. Dance, or ask Roz for a go on the decks.',icon:'club',find:/^The Velvet Gasket/},
   {t:'Vesuvia\'s',w:'Pizza, and a job if you\'re quick',s:'Eat one, or roll up your sleeves and make them. Vee will tell you what she thinks either way.',icon:'pizza',find:/^Vesuvia/},
   {t:'The train to Norvale',w:'From Larch Cross, under a mountain',s:'Larch Cross to Varnholt on the Marmot Line, with your bike in the van. Get your visa sorted first.',icon:'station',find:/^Larch Cross Station/}]},
 norvale:{get:'You need a visa: from this desk, any embassy, or the small offices at the border and Larch Cross station. Then the N1, or the train.',map:'Norvale',motto:'mostly up, then down again',
  hello:'"Welcome! You made it up the hairpins. Sit, breathe. The air is free, we have plenty."',
  away:'"Norvale? Take a jumper. Take two. And be polite to the cows, they\'re consulted on planning."',
  tip:'"All of these are worth it. Some of them are uphill. All right, all of them are uphill."',
  about:['Norvale is mountains with villages wedged in between them. The valleys do cows and cheese, the tops do snow, and the marmots do as they like.','Varnholt is the town, by its lake. Edelfirn has the slopes, Klarsee has the cold blue lake, Tindal has the pass and its hairpins, and Grubenau has the old mine.','Signs are in km/h, dinner is at six, and it\'s colder the higher you go. The Market Hall sells mittens. This isn\'t an advertisement. It\'s a warning.'],
  special:[
   {t:'Skiing at Edelfirn',w:'A chairlift up, gravity down',s:'Hire skis at the bottom, take the chairlift, and come down The Long Way Down in whatever way suits you.',icon:'ski',find:/^Edelfirn ski slope/},
   {t:'Abendrot Sled Dogs',w:'A team of dogs and a trail',s:'Say hello to every dog, by name, then stand on the back and hold tight. They pull before you say go.',icon:'sled',find:/^Abendrot Sled Dogs/},
   {t:'Mountain rescue',w:'Help Hedda and Bruno out',s:'Hedda has the radio, Bruno has the nose. They can always use another pair of hands.',icon:'rescue',find:/^Edelfirn mountain rescue/},
   {t:'The Market Hall',w:'Knitwear, cheese, silly hats',s:'Two floors of warm things to wear, games, food and a bank. If you came in a thin jacket, start here.',icon:'mall',find:/^Varnholt Market Hall/},
   {t:'The Marmot Line',w:'A little red train',s:'The train to Larch Cross, over the viaduct and through the long tunnel. The café in the station does a cake with cheese in it.',icon:'station',find:/^Varnholt Station/},
   {t:'Otti\'s Oven',w:'Pizza, the mountain way',s:'A few doors from the town hall. Otti puts things on pizza that Vee in Aldbury won\'t discuss.',icon:'pizza',find:/^Otti/},
   {t:'Oberalp alpacas',w:'Fluffier than advertised',s:'Up by Tindal. Shear one, if it lets you. They hum when they\'re happy, and also when they aren\'t.',icon:'shear',find:/^Oberalp alpacas/},
   {t:'The Golden Chamois',w:'A bed with a view of the lake',s:'The hotel. Feather beds, a hot bath, and mountains where other hotels have a car park.',icon:'hotel',find:/^The Golden Chamois/},
   {t:'Tindal and the pass',w:'Hairpins, ibex, one café',s:'The road everybody comes for. Look up for ibex and eagles, but not in the bends. In the bends, look at the bends.',icon:'cafe',find:/^The Pass Café/},
   {t:'Chalets',w:'For sale, or just for looking at',s:'Chalet Abendrot is the one with the balcony. You can buy it, if parcels have been good to you.',icon:'home',at:[22704,-27640],name:'Chalet Abendrot',find:/Chalet Abendrot/},
   {t:'Obertrab',w:'Horses, alpacas, a farmhouse',s:'A snow farm west of the N3. Ride a Haflinger through the wood, shear an alpaca, or buy the big house and do both before breakfast.',icon:'stable',find:/^Obertrab Stables/}]},
 dalmalio:{get:'No visa. East along the A8 until it smells of lemons, the coast road from Saltby Lane, or the train from Larch Cross.',map:'Dalmalio',motto:'open in the morning, and again later',
  hello:'"Ciao! Sit, sit. You\'re pale. We can fix that. Have a lemon."',
  away:'"Dalmalio! Sun, sea, and lunch from twelve until it\'s finished. No visa, just wave at the officer."',
  tip:'"Go slowly. It\'s hot, and the good things don\'t run away. The goats, sometimes."',
  about:['Dalmalio is lemons, limestone and a warm sea. It has two speeds: scooter, and after lunch.','Portamare is the capital, round its harbour and its piazza. The hill towns look down on it, and it pretends not to mind.','The bell tower is four minutes slow. It has been put right twice, and both times people missed things. We leave it now.'],
  special:[
   {t:'Festamar',w:'The theme park, on the beach',s:'The Tramontana, the Big Orange, dodgems, a ghost train called Nonna\'s Attic. Go before you eat. You\'ll see why.',icon:'fair',find:/^Festamar/},
   {t:'The harbour front',w:'Boats, a fish market, a pelican',s:'Across the road from the town hall. The fish was swimming this morning, and the pelican thinks he\'s in charge. He may be.',icon:'harbour',at:[38460,-7604],name:'The harbour front, Portamare'},
   {t:'The piazza and the bell tower',w:'Arcades, a fountain, coffee',s:'Right behind the town hall. Sit by the fountain and look as if you live here.',icon:'cafe',at:[38424,-7612],name:'The piazza, Portamare'},
   {t:'The coast road',w:'The D2. Bends all the way',s:'Cliffs on one side, sea on the other, tunnels with windows in. Nobody should come here any other way.',icon:'sight',at:[36200,-4600],name:'The D2 coast road'},
   {t:'Capo Lanterna',w:'The view from the last rock',s:'Out along the cape. The lighthouse has moved to an island, so there\'s nothing in front of the sunset now. Stay for the wind, you won\'t have a choice.',icon:'sight',at:[36050,-3060],name:'Capo Lanterna viewpoint'},
   {t:'Isola Rosetta',w:'A lighthouse, and nothing else',s:'An island of crags past Monte Fumo, by boat only. Nino has boats to lend and boats to sell, and he\'ll run you over if you ask. There\'s a bell on the landing stage for getting back.',icon:'sight',at:[38900,-7440],name:'Nino\'s jetty, for Isola Rosetta'},
   {t:'Aeroporto Airone',w:'One aeroplane, one runway',s:'On the D1 just above Portamare. Twelve window seats, a captain, and a man with a coffee urn. Ten minutes round the coast and up over the clouds.',icon:'sight',at:[38456,-10158],name:'Aeroporto Airone'},
   {t:'Cala Serena',w:'A village up a cliff, and a cove',s:'Pastel houses stacked over a little beach. Every house has a view of the sea and of next door\'s washing.',icon:'beach',find:/^Bar Serena/},
   {t:'The long beach',w:'Sand, as far as Festamar',s:'Follow the coast road east from Cala Serena. Flamingos in the shallows, if you\'re quiet.',icon:'beach',at:[42830,-7050],name:'The long beach'},
   {t:'Castelvento',w:'A walled town on a hill',s:'Up the hairpins to the gate. Climb the tower in the middle, 216 steps, for the view and the bell. There\'s a cat on most of the walls.',icon:'castle',find:/^Castelvento Depot/},
   {t:'The vineyards at Vignola',w:'Rows and rows, then lunch',s:'Vines all the way up the valley. The wine\'s better than Oliveto\'s. Please don\'t tell Oliveto.',icon:'grapes',find:/^Bar della Vigna/},
   {t:'Rocca Bianca',w:'White walls, blue doors',s:'High on the mountain, whitewashed every spring. Bring sunglasses. It\'s like riding into a clean plate.',icon:'castle',find:/^Caffè Bianco/}]}};
for(const L of LANDX)if(L.hall)HALLINFO[L.k]=L.hall;      /* a country with no hall of its own brings what's said about it along (am/altanuur.js, am/yunhai.js) */
/* a few pictures of its own for the map: they're only used here */
Object.assign(PLK,{sight:{name:'View',near:'View',col:'#3f7f9a',fg:'#fff',pri:0},beach:{name:'Beach',near:'Beach',col:'#e8b64a',fg:'#7a3a1c',pri:0},castle:{name:'Hill town',near:'Hill town',col:'#a8744a',fg:'#fff3d8',pri:0},grapes:{name:'Vineyard',near:'Vineyard',col:'#6a3a78',fg:'#e8f0c0',pri:0}});
Object.assign(PLG,{sight:{s:'M2.600 12c2.600-4.200 5.800-6.200 9.400-6.200s6.800 2 9.400 6.200c-2.600 4.200-5.800 6.200-9.400 6.200S5.200 16.200 2.600 12z',f:'M15.200 12a3.200 3.200 0 1 1-6.400 0a3.200 3.200 0 1 1 6.400 0'},
 beach:{s:'M12.400 9.200L9 20.600M3.400 20.600h17.200',f:'M4.200 11.600C5.200 6 9.600 3 14.200 4.200c4.400 1.200 6.800 5.400 6.200 10.600z'},
 castle:{f:'M3.600 20.600V8.200h2.600v2h2.400v-2h2.200v2h2.400v-2h2.200v2h2.400v-2h2.600v12.400zM10 3.400h4.800v2.800H10z',c:'M9.800 20.800v-4.200a2.200 2.200 0 0 1 4.400 0v4.200z'},
 grapes:{f:'M10.200 9.600a2.300 2.300 0 1 1-4.600 0a2.300 2.300 0 1 1 4.600 0M14.900 9.600a2.300 2.300 0 1 1-4.600 0a2.300 2.300 0 1 1 4.600 0M19 9.600a2.200 2.200 0 1 1-4 0a2.200 2.200 0 1 1 4 0M12.700 13.700a2.300 2.300 0 1 1-4.600 0a2.300 2.300 0 1 1 4.600 0M17.200 13.700a2.300 2.300 0 1 1-4.600 0a2.300 2.300 0 1 1 4.600 0M14.900 17.900a2.300 2.300 0 1 1-4.600 0a2.300 2.300 0 1 1 4.600 0',s:'M12.400 6.800c0-2 1-3.400 3.200-4'}});
