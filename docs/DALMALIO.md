# Dalmalio: the Mediterranean country (shared design; everybody sticks to this)
Read docs/COUNTRIES.md and the top of js/lands.js first: that is how a country is added, loaded and tested. This is what goes in it.
Coordinates here are map km (east, north). World x = east*1000, z = -north*1000. Sea level is y 0, sea bed -16 or so.

## The land
- Box: x 30000..46000, z -22000..3000. Sea to the south AND the east; bare limestone mountains (700 to 1000 m) close it off to the north (north of about 18).
  Aldmoor's coast meets the border at about north 7.2 (sea south of that), land about 35 m high north of it. Roads already come 1 km in:
  M1 (motorway) ends at world (31094,-13909) y 30.75; Saltby Lane ends at (30983,-10891) y 36.4.
- Coast, roughly: (30,7.2) (32,6.6) (34,5.4) (35.6,3.3) Capo Lanterna, the lighthouse cape (36.6,3.4) (37,6) (38,7.4) Portamare's harbour bay (39.4,7.3) (40.6,5.6)
  (41.6,4.6) Cala Serena's cove (42.2,5.0) (42.8,7.3) long beach to (44.6,7.4) (45.2,9) (45.3,13) (44.4,18). West part and capes are cliffs 40 to 120 m; the bays are beaches.
- Monte Fumo: a small volcano island on the horizon at (40.4,0.6), 420 m high, a lazy plume of smoke. Look only, no road.
- Feel: hot, bright, dry. Pale limestone, golden grass, red earth, terraces with dry stone walls, silver olive groves in rows, vineyards in rows, cypress avenues,
  umbrella pines, prickly pear and agave, bougainvillea on walls, lavender. Turquoise shallows into deep blue. Warm light. Not a palette swap of Aldmoor.
- Hills roll 60 to 300 m in the middle, climbing to the north.

## Places
- **Portamare** (38.4,8.2): the capital, a harbour town. Arcaded piazza with a bell tower and a fountain, a promenade with palms, fishing boats and yachts, market awnings.
- **Castelvento** (35.4,12.4), 260 m up: a walled hill town on a knoll, narrow ochre streets round a castle keep, reached by hairpins. View to the sea.
- **Cala Serena** (41.7,5.2): a tiny fishing village of pastel houses stacked up the cliff round a cove.
- **Rocca Bianca** (41.0,14.2), 420 m up: whitewashed village with blue doors and shutters on a mountain shoulder.
- **Vignola** (37.4,15.4): a wine village among vineyards. **Oliveto** (33.0,13.2): small olive village near the border, first place you meet.
- **Festamar** (43.6,8.3): the theme park, on the beach. FLAT PAD kept clear by the land, centre world (43600,-8300), y 9.0, half size 260 (x) by 190 (z), blended out over 60 m.
  Entrance in the middle of the NORTH edge (43600,-8490), with a road to it and a car and bike park just outside to the north. Beach and sea to the south.
- Sites the land leaves flat and clear for later (centre, y as the ground falls, level pad): the villa on Capo Lanterna's neck (35.9,4.4) r 45; the trullo farm by Oliveto (33.7,12.3) r 60;
  the castle tower flat in Castelvento (in town); the harbour flat in Portamare (on the promenade); the white house at Rocca Bianca (41.4,14.0) r 30; a go-kart track site (39.9,10.6) flat, half 130 by 90;
  the vineyard and winery (37.9,15.0) r 80; the marina quay for boat hire (38.9,7.4).

## Roads (left-hand driving, as everywhere. English spoken, money is pounds)
- Numbered S1.. Signs: sea blue with white text, white border; towns named on white with a blue band. Limits shown in km/h: 50 town, 90 country, 130 on the S1.
- S1: the M1 carried on as an autostrada (dual carriageway as the M1) to a roundabout above Portamare, about (38.2,10.2). Then S1 single to Festamar and the park road.
- S2: the coast road from the end of Saltby Lane: cliffs, a couple of short tunnels with windows to the sea, Capo Lanterna's neck (lane out to the lighthouse), Portamare, Cala Serena, the long beach, Festamar.
  This is meant to be the best riding road in the game: flowing bends, stone parapets, laybys with views.
- S3: from the S1 by Oliveto, hairpins up to Castelvento, on to Vignola, Rocca Bianca, and down to Festamar. S4: Portamare straight up to Vignola.
- Number plates: sea blue 0x2f6fb0 with white 0xf4f1e6. Cars there: small, round, pastel little city cars, three-wheeled vans, open-top sports cars, scooters; coaches for tourists.
- Flag: sea blue 0x2f6fb0, white 0xf4f1e6, terracotta 0xc8643c.
- Buildings: stucco in ochre, terracotta, rose, cream, with low terracotta tile roofs, wooden shutters, arcades, washing lines, balconies with pots, tiled domes. Rocca Bianca all white and blue. Castelvento bare stone.
- Border: open to everyone, no visa. A cheerful officer waves you in. `landOf(x,z)` returns 'dalmalio' for x > 30000.

## Who builds what
- LAND worker: js/am/dalmalio.js (light script: terrain, coast, sea, roads, places, plots, colours, trees tables) and js/dmtown.js (fetched: buildings by street, piazza, castle, harbour, lighthouse,
  signs, border, village dressing, volcano). Depots, filling stations and cafes as Norvale has, so jobs and fuel work.
- PARK worker: js/dmpark.js, js/dmrides.js (fetched) : Festamar.
- STYLE worker: js/dmcars.js, js/dmbikes.js, js/dmanimals.js (fetched): cars and traffic looks, bikes and their dashboards, bike shop range, animals and birds, plants if land asks.
- Later: homes, shops, clothes and goods, jobs (gelateria, boat, vineyard, go-karts), radio stations.
Prefix every new top-level name with dm / DM so nothing clashes. Lists in co-op messages and saved games must be numbered independently of what has been built.
Commit often on your own branch; don't push; don't touch main. If you must edit a shared file keep the change small and say so in your report.

# Work and play in Dalmalio
- js/dmwork.js (light, in index.html after dj.js, so job numbers never depend on what's been fetched): who you work for, messages, map badges, phone lines. The two shifts are
  'gelato' and 'pots'. Karts and grapes aren't shifts.
- js/dmgelato.js (DMGE): Gelateria Pia, a kiosk at world (38403,-7484) on the front, about 5.6 by 3.5 m, with a table each side; customers use the ground 5 m to the sea side of it.
  Also dmgRing(id,x,y,z,r,how): the gold ring on whatever's to be done next. Ask for it every frame you want it.
- js/dmboat.js (DMBO): two boats at the end of the marina jetty (berths at (38890,-7315) and (38912,-7315)), eight pots a round, east or west in turn. DMBT.walls is what a boat
  can't go through, DMBT.land where else it can tie up: add to those if you build anything in the water.
  Being carried by anything that moves is DMRD in js/dmcarry.js, always loaded, for any country. A new vehicle is one object in DMRD.kinds (the top of the file says what's in it); it travels in the co-op message as DM.v.
- js/dmkart.js (DMKA): Pista Portamare, all of DMSITES.kart. DMKT.line is the middle of the track; everything else is worked out from it.
- js/dmgrape.js (DMGR): the vat at (37842,-14990), in the south west of DMSITES.winery. It takes up about 8 by 7 m; the rest of that site is still free.

## Living there: homes, hotel, shops
- js/dmlife.js is light and always loaded: the lists (DMHOMES, clothes, games, looks), where each building stands (DMHOUSE), switches (DMSW), dmInn() and waking up. The rest comes with the country:
  js/dmrooms.js (the kit: dmRaise, dmHomePut, shutters, pool, HFD and DMSF furniture), js/dmhomes.js, js/dmhotel.js (the Rondine), js/dmshops.js (Galleria del Porto, Moto Marina).
- They're buildings of the homes' sort (js/homes.js) from a plan. Doors, shutters and taps are numbered within their own building (nh 'dm', sent as N3), so nothing depends on what's been built.
- Something new for Lino & Limone: put an m in its `nv` in STOCK's list. The rails, shelves and the till's menu take it from there.
- A yard or floor outside must never cover a room's floor: use dmPlinth for foundations. Pale yards go through dmYard, which darkens them so the sun doesn't bleach them.
- Vines near you are one InstancedMesh (DMVINE in dmland.js); further off they're slim hedges.

## The tower at Castelvento (js/extower.js, ex/EX)
The keep's own walls, the tall tower and what's in it; js/dmsquare.js still does the round turrets, the ring wall and the keep's windows. In at the big door on the keep's front, 216 steps, six floors and the top.
- Feet: EXT.in while you're in it, and exFeet walks you, not main.js. exSurf(u,v,y) is the floor or stair for somebody at height y; you can't step to anything more than 0.6 m above or below you, which is what the rails do. EXT.solid[floor] is what you bump into. P.inside is EXT.room, and null on the top (it's outdoors).
- Floors: 0 the hall, 1 Nello Tappari's town in corks (built from DMBLD, so it's always the real town; the beads are you and your mates), 2 a bench and a game of draughts, 3 Ilva Soffiani's jars of wind (EXWINDS), 4 Duilio Cervone's kites, 5 the bell rope.
- The top: the bell, a telescope (the binoculars' picture, TWBIN.lent), a table of what you can see (EXSEE: add a line and it's painted on and in the menu), and the kite's reel. The kite's out from 7 to 20.18, dry days only.
- Co-op: DM.b, one character, for three seconds after somebody rings the bell or tugs the string. Sound wanted: tools/sounds/waiting-extras.json; until it comes the bell is made up on the spot.
