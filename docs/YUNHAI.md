# Yunhai (the land of cloud)
x 56000 to 76000, z -40000 to -18000 (metres, north is minus z; below, "east, north" are km, so 67, 28.4 is x 67000, z -28400). Altanuur is on its west side and
the great gate is the only way in. Invented from top to bottom: no real place, dynasty, faith or person, and **no real writing**: seals are squares and strokes from
yuSeal(), and every sign is in English. Plates and signs are deep red and cream. Left-hand traffic, km/h.
This stage is the land, the roads, the outsides of the towns, and level ground for everything that's still to come.

## Files
- js/am/yunhai.js: always loaded, sums and lists only. Land, water, sites, roads, plots, what people say, light and cloud, gate rule, map, YUHALL (what the town halls say about it).
- js/yuland.js: fetched. Banks, water, the cloud sea, stone peaks, rice, tea, plants, sounds, updateYunhai().
- js/yutown.js: fetched. The building kit, houses, bridges, canals, the Quiet City's walls, monastery stair, signs, boats, border wall and gate, visa desk.
- tools/sounds/waiting-yunland.json: sounds wanted (bell, drum, cormorant, poling, bamboo, market). Until then everything you hear is synthesised (yuNoise in js/yuland.js).
Room for later stages: put them in as few files as you can (512 file limit) and add them to `files` at the bottom of js/am/yunhai.js, after js/yutown.js.

## Level sites: YUSITES.key = {x, z, y, hw, hd, b, yaw}
Centre, ground height, half sizes (x, z), how far the ground takes to blend out, and the way the front faces. hw and hd are always along x and z, whatever the yaw.
Facing: north yaw 0 (YUN), west pi/2 (YUW), south pi (YUS), east -pi/2 (YUEA). A thing drawn with its front on +z turns by yaw + pi. Nothing else is put on them (plants,
houses, peaks and fields all keep off) and the ground is flat to the edge. Use the live values, not this table: heights marked * come from the land.

| Key | x, z | Height | Size (x by z) | Faces | For |
|---|---|---|---|---|---|
| gate | 56078, -30479 | 1080 | 34 x 18 | south | visa office, built |
| court | 67000, -28622 | 491 | 190 x 110 | north | square before the palace, paved |
| palace | 67000, -28950 | 491.2 | 300 x 440 | south | the Quiet City: the museum |
| townhall | 66860, -28328 | 491 | 56 x 44 | south | town hall |
| hotel | 67180, -27957 | 491 | 60 x 48 | north | hotel, and where new players would wake up |
| games | 67130, -28317 | 491 | 32 x 26 | south | games shop |
| clothes | 67176, -28317 | 491 | 32 x 26 | south | clothes shop |
| shops | 67130, -28281.5 | 491 | 52 x 26 | north | one long or two small shops |
| noodles | 66625, -28317.5 | 491 | 36 x 28 | south | noodle bar (see below) |
| lanterns | 66665, -28280.5 | 491 | 36 x 28 | north | The Fifth Treasure, the stationer's (js/stationer.js), 8.6 x 7.4 m in the middle of the street side at 66662, -28286. The rest is spare |
| courthouse | 66632, -28825 | 491 | 44 x 48 | east | home: a courtyard house in Lanshu |
| embassy | 67620, -28045 | 491 | 44 x 40 | south | embassies |
| landing | 68838, -28360 | 486.2 | 30 x 48 | east | raft landing on the Manhe, a job site |
| canalhouse | 66310, -23930 | 484 | 26 x 24 | south | home: on the canal in Tingqiao |
| watermarket | 66050, -23940 | 484 | 48 x 32 | south | floating market, a job site |
| teahouse | 63520, -34440 | * | 32 x 28 | east | home: among the tea, Chayun |
| teahut | 63430, -34200 | * | 28 x 22 | south | tea picking, a job site |
| square | 63245, -34665 | 742.6 | 34 x 28 | south | the square in Chayun |
| cliffhouse | 69796.5, -33725.3 | 727.6 | 24 x 24 | south west | home: over the drop, on Monastery Road (moved: the road ran through the first spot). The ground goes from under it 9 m in front |
| pottery | 71980, -25210 | 485.6 | 60 x 48 | west | the potteries, a job site. The long kiln is on it, at the back |
| boathouse | 71574, -25432 | 484.3 | 24 x 28 | west | home: on the lake in Taowan (moved to the shore, and a bite taken out of that for the boat) |
| jetty | 71600, -25330 | 485 | 32 x 40 | west | fishing jetty, a job site |
| pandas | 64720, -26950 | * | 170 x 120 | west | animal reserve |
| zoo | 65710, -27880 | 493 | 220 x 170 | east | the walk-round zoo garden (see below) |
| zoocars | 65842, -27880 | 493 | 38 x 60 | east | its car park, for about 20, and the space before its gate |
| peakhome | 64140, -33770 | 846 | 45 x 35 | south | Rose's house on the mountain (see below) |
| stairfoot | 70600, -34310 | 792 | 64 x 52 | north | foot of the Long Stair |
| monastery | 70600, -34612 | 860 | 90 x 70 | south | the monastery |
| sunrise | 64600, -31190 | 798 | 34 x 28 | east | pavilion for the sunrise, built |
| lookout | 57930, -29620 | * | 52 x 32 | east | lookout over the cloud, built |

### The zoo garden: YUSITES.zoo and YUSITES.zoocars
- Garden: x 65600 to 65820, z -27965 to -27795, level 493. Level at the edge all round, and rolling by half a metre or so inside: **use groundH(x, z)**, not the site's y. Lowest point 491.3.
- A dry hollow winds through it from the north west corner to the south east, 6 to 8 m wide and 1.3 m deep, and opens out to a pond about 34 m across round (65716, -27882). YUZOO is its line ([x, z, half width]);
  water lies right at YUZOOY = 492.35. It has no water in it yet. To give it some, make yuWater() answer YUZOOY there and lay a mesh with yuWaterMesh. Bridges: YUDECK.
- The gate goes in the **east** side, about (65820, -27880), facing the car park. The car park is x 65823 to 65861, z -27910 to -27850, level at 493, bare ground: surface, bays and fence are for whoever builds it.
  Its way in is on its east side from **Garden Lane** (x 65868, z -27940 to -27810), 265 m from the Y1 at (65880, -28080), level with the car park (493.2) all along it, with no rail between. There's a sign on the Y1. The lane carries traffic.
- A belt of tall bamboo stands 2 to 30 m outside the garden on the other three sides (yuZooRim). No other trees, fields, houses or roads inside.
### The house on the mountain: YUSITES.peakhome
- x 64117.5 to 64162.5, z -33787.5 to -33752.5, level at 846, clear and flat. **It faces south (YUS)**: the ground stops 2.5 m past the south edge (z -33752.5) and drops 40 m in the next 40, with the plain, the peaks and
  Old Heron beyond, and the cloud sea 200 m below in the mornings. Put the terrace there, with a rail: there is none.
- **You come in from the west**: Whistling Lane ends inside the pad at (64124, -33782), its north west corner, so leave about 10 x 10 m there for the bike. The lane is 897 m from the Y3 at (63240, -33900), up from 792 m, 12% at the steepest,
  railed on the drops, with no traffic and a sign saying it's private. No solid wall across x 64115 to 64130, z -33788 to -33776.
- Three stone peaks stand by it (first in yuPeaks): east, south west and south east. The east one hides it from the monastery, 6.5 km off. Nearest other road 600 m or more.
### The noodle bar's site
YUSITES.noodles: centre x 66625, z -28317.5, ground 491. The level ground is **36 m along the street by 28 m deep** (x 66607 to 66643, z -28331.5 to -28303.5).
**It faces south (YUS) on to Lantern Street**, whose middle is z -28299 and whose edge is z -28303.5, right along the site. Building of 13 x 11 m: put its front wall
at about z -28306 with the hatch in it, which leaves 11 m either side for the yard and the delivery bike, and 14 m behind. Silk Street (x 66500) is 125 m west, West Moat Walk
(x 66755) 130 m east, and both meet the Y1. Lantern Street is lamps and shops from end to end, and it's the busiest place in the country on foot after dark. 'lanterns' is over the road.

## The Quiet City (palace museum)
Walls, four gates, corner towers and moat: js/yutown.js, YUPAL. The gates stand open (yuPalOpen(true) is called by js/yu/yupalace.js; yuPalOpen(false) shuts them again). In by the south gate, on foot. Nothing bigger than a person
goes in, and there's no road inside. It's free, day and night.
From south to north: the Court of Arriving Twice (two pools, office on the west side, shop on the east), the Gate of Wiped Feet, the great court with the throne hall on its three terraces, robes and maps down the west side, clocks and
instruments down the east, the Inner Gate, the Hall of Small Agreements with porcelain west and the Ommeral east, moon gate, the Late Riser's house with the schoolroom west and the kitchens east, moon gates, the garden, the north gate.
Thirteen halls, all with something in them. **More below, under "The palace, the monastery and their guides".**

## The Monastery of the Slow Bell
YUSITES.stairfoot is where Monastery Road ends (park there). The Long Stair is a road of class yustair, 400 steps in 8 flights of 50 with landings between (YUJ['The Long Stair'].flights), 792 to 860 m, on foot
only. At the top: a bell and a drum anybody can sound, raked gravel round a tree, the Hall of Enough (Quenna), tea, the Room of Unsent Letters (the book, and paper), and a bench on the north side.

## Bamboo reserve
YUSITES.pandas, off Bamboo Lane by Reserve Path. Reserve Walk goes round it. The height is the land's own, so it isn't quite flat: use groundH. For the animals: no fence or beast is there yet. The
walk and path are for people on foot. yuBamboo(x,z) says how thick the bamboo is.

## Roads (YUJ[name])
| Road | From, to | Class |
|---|---|---|
| Y1 | the gate, down the bends, across the plain, into Lanshu. 19 km | a, 90 km/h |
| Y2 river road | Lanshu, Tingqiao, over the Manhe, Taowan | b, 80 |
| Y3 mountain road | the plain, Chayun, the Rain Bridge (covered), the high valleys, Lanshu | b, 80 |
| Y4 lake road | Lanshu, over the causeway and humped bridges of Long Mirror Lake, Taowan | b, 80 |
| Bamboo Lane, Terrace Lane, Monastery Road | off the Y1 and Y3 | lane, 50 |
| Garden Lane (zoo), Whistling Lane (house on the mountain) | off the Y1; off the Y3 | lane, 30 |
| Stone streets | Lanshu (Drum, Lantern, Silk, Scholars', the Moat Walks, Kiln, Low Lantern, Ferry and lanes), Tingqiao's quays and bridges, Chayun, Taowan | yustone, 20 to 30 |
| Sunrise Trail (to YUSITES.sunrise), Porters' Path, Heron Walk, Reserve Walk and Path | on foot | yupath |
Yunhai's roads are laid last of all, so nobody else's numbers moved. If you add one, add it at the end of YULINESR. YUSPAN has the bridges (span: river, hump, canal, gorge, brook).
RC[class].paint gives a class its own surface in js/am/net.js.

## Towns (YUPLACES)
| Town | East, north | What's there |
|---|---|---|
| Lanshu, the capital | 67, 28.4 | depot, fuel, garage (Lanshu Motors), café (The Patient Teapot), palace, drum tower at (67000, -28140), market streets |
| Tingqiao, on its canals | 66.28, 23.9 | depot, fuel (YKFUEL, in the last bit of room there was), café (The Second Bridge) |
| Chayun, tea in the mountains | 63.2, 34.62 | depot, fuel, café (First Leaf) |
| Taowan, pots and fish | 71.87, 25.28 | depot, fuel (YKFUEL), café (The Chipped Cup), long kiln, Enna Orlo's wheels, jetty |
The four cafés and the garage are ordinary shells with rooms (THFIN, THFUR) and menus (ALMENU) of their own, all in js/yu/yushop.js.
The street houses are instanced (YUHI). They're outsides only: a home to buy needs its own building on a site.

## Water
The Manhe (YURIV, about 90 m wide, falling gently north to south), Long Mirror Lake (YULAKE, level 482.4), its island with a pagoda at (71120, -26120), a gorge stream (YUGORGE) under the Rain Bridge, the moat and canals (YUCUT).
yuWater(x,z) gives the surface or null. Rafts and cormorant boats go by the clock alone (yuBoatAt), so two riders see the same ones and nothing is sent.

## Cloud and light
The cloud sea lies at YUCLOUD (640 m). YUA.m is how much there is now, by the clock and the day: most from about 4 to 9 in the morning. FX.yu (0 to 1) is how far you're in Yunhai's light. Sunrise is about half past five.
YUTICKS: something every frame, (dt, live). yuLater(fn): something once you're near.

## The kit (js/yutown.js)
- const b=new GB(true); then YUK.box, .roof ({hw, hd, y, h, t:'hip'|'gable'|'cone', c, lift, beasts}), .gable, .column, .bracket, .bays (a wall of doors and lattice windows), .lantern, .rail, .fence; then yuOne(b, x, y, z, rot, far). Fronts are drawn on +z.
- yuHall(b, {w, d, h, n, m, double, plinth, tile, ridge, eave, doors, beasts, wall}): a whole hall in one go, floor at y 0. The palace halls should be a table of these.
- yuPavilion(b, R, h, o), yuArch, yuPave(x0, z0, x1, z1, y, colour, far), yuAt(x, z, rot, lx, lz) for a spot in a thing's own space. YUC_ is the palette: whitewash, timber, grey tiles; red walls and gold tiles for the palace only.
- Paint kinds are listed at the top of js/yutown.js (paper windows and lanterns light up at dusk by themselves). yuMatO is for anything lying flat on something else.
- yuBoard(rows, w, h, {seal}) and yuSign, yuSignAt(road, metres, dir, ...). yuPool(x, y, z, size): lantern light on the ground; call it before the last yuLater runs, or make your own.
- YUDECK: floors above the ground you can walk on. addRect, addCirc and addRoof as everywhere.
- Never colour one InstancedMesh that shares its material with an uncoloured one.

## The gate and the visa
The box starts at x 56000 and the post is Altanuur's (LBORDERS), but **the wall and the great gate are at x 56120** (YUWALL), inside Yunhai, with YUGATE and the office beside them. So open() is true near the line, bars() (in addLand) is what jobs, GPS and U ask, and yuHold()
does the stopping at 56120, on either side of the road too. YUGA.k is how far the barrier's up. Nobody goes in without a visa, by the road, U, GPS or a job.
- The visa is £40, for good, from the officer (E in the lane). It's kept in localStorage lm-yuvisa ("YH dddd ddd") and lm-yuwhy, with the card 'yuvisa' in the Wallet. yuVisaOk() asks; yuCit() is a citizen, who needs none.
- **An embassy or office anywhere else** only has to call yuVisaMenu(), once js/yutown.js is there. For one in Aldmoor or Altanuur, move YUQ, YUFEE, yuVisaMenu and yuVisaCard into js/am/yunhai.js as they stand. Then also: a line for Yunhai
  at the embassy in Aldbury (js/visa.js), 'Visas for Yunhai' in the offices, and a case beside Norvale's in hallGo (js/hallwork.js), which now shows `closed` from addLand. YUSITES.embassy in Lanshu is for the other countries' embassies.
- Altanuur's boards and Warden Isk (js/altown.js) change what they say by themselves when LANDS.yunhai exists, and so does the post at x 56000.
- Maud writes once, 260 m past the gate (told 'yumaud'). told('yunhai') is the first arrival.

## The homes and the hotel (24 Dec)
Lists, always loaded, at the end of js/ttlife.js: YUHOMES (the end of HOMES), YUHOUSE_ (where each stands), YUINN (the hotel's rooms), yuInn(), yuInnBay(n), yuHomeHere(). Fetched: js/yu/yuhomes.js (kit and six homes),
js/yu/yuhotel.js. They're DMHOUSE buildings numbered at the end of DMLK, so doors, screens and taps go in N3 as Dalmalio's and Tortanya's do, and nothing new is sent.
| k | Name | Where | Price | What's particular |
|---|---|---|---|---|
| yupeak | The House Above the Weather | Whistling Lane | 24000 | moon gate, pond with nine koi, bridge, covered walk, tea room, stone bath for two, terrace over the cloud |
| yucourt | Persimmon Court | Lanshu, by Persimmon Lane | 13500 | four roofs round a yard; study, hall, kitchen wing |
| yucanal | The Listening House | North Quay, Tingqiao | 8200 | two floors, gallery over the quay, walled garden |
| yutea | Second Steeping | Kettle Lane, above Chayun | 6800 | on legs in the tea, the bikes underneath |
| yucliff | The Held Breath | Monastery Road | 16500 | two floors, balcony past the edge with a grille to look down through, hot tub upstairs |
| yuboat | The Heron's Lodger | Oar Lane, Taowan | 5600 | open to the roof, loft, two jetties, a boat, a heron |
| yuinn | The Unhurried Crane | the Y1, Lanshu | | hall, breakfast room, garden with bronze cranes, four rooms with bath and balcony. Mirrit Sool at the desk, Old Pell in the kitchen |
- **After changing a plan here run `tools/check/rooms.cjs`** (docs/CHECKING.md). Outside walls go up to the roof by themselves (yhTops), inside walls get ends and corners (caps in buildLevelG), stairs with `shut:[-1]` are boarded in on that side,
  a roof's `wz:[front, back]` says where the walls under it are, `half:-1` is a lean-to, `line` boards one from below. Water indoors is YHWA (YHWO out of doors), yhStillAt and yhTrickle. Paper screens look different from inside (yhPaper), and YHLIT is whether the lamps are on where you are.
  A tub you sit in out of doors is a SEATS entry with lie:'bath', tk:1 and w (yvTub). Give anything in SEATS on somebody's plot tk:1; findSitters leaves plots alone too (seatHome). What runs in a bathroom is heard there only (wallHush, js/baths.js).
- **Kit**, for anybody building rooms here (the list is at the top of yuhomes.js): yhRaise(k, plan, o) and yhPut; yhScreen (sliding paper screens, one switch each, `open` in the plan names those that start open); yhLat (lattice in a
  window: `lat` 0 to 3 on an hWin); YHF (canopy bed, couch, round-backed chair, tea things, stove, bath for two, lanterns, folding screen, zither ...); yhPaint(k) and yhScroll; yhWall with a moon gate, yhPond, yhKoi (by the clock), yhRail,
  yhStoneLamp, yhShed, yhLan. Decks are YHD: [x0,x1,z0,z1,y0,y1,'x'|'z',where,height] in the building's own metres.
- Three short lanes were added at the end of YULINESR with a fifth word 'q': no traffic, no houses along them, and any house in the way isn't built, so no other moved. Monastery Road is pinned where it was before the Held Breath moved.
- Baths marked `hot` and screens in `open` are switched on in the building's own switches before anybody has touched them (n 0, so nothing is said about it).
- B.by: which way a bike stands at a house you ride up to from behind (homeBay in js/homes.js).
- Grass keeps out from under roofs and off yards by yhBare (roofs and `bare` in a plan).
- homeState sends the walls of your own homes only, as far as the last that isn't 0: shorter than before, and there's room for 36 homes (a[11] up to 2^30).
- Sounds wanted: tools/sounds/waiting-yuhome.json (screen, spring, zither, wind bells, heron). The first four are wired up and start by themselves when they're in the manifest; until then a door's click, silence, and a synthesised zither.

## Starting in Yunhai, and being a citizen
On since the hotel. New players may pick it (js/creator.js, NATS; 'yunhai' is last in NATKEY), wake up in the hotel, and get the first lesson from the Lanshu depot. Altanuur can't be picked, and Tortanya only by asking at a town hall.
Citizens need no visa. Whoever stops being one gets a visa free (yuVisaGift, js/am/yunhai.js). lm-inn 'yunhai' is the hotel as the place to wake up; stuck() takes you home if home's in Yunhai, to your room if you're in Lanshu or that's
where you wake up, and to the nearest depot otherwise. YUQ and yuVisaCard now live in js/am/yunhai.js.
**Still to do with the town hall:** HALL_AT and HALLSTY (js/townhall.js; natTake uses red until there's an ink for it), hallArms, HALLREG and the registrar's name (js/hallwork.js), and the map's colours in js/hallroom.js. HALLINFO.yunhai is there
already, from YUHALL. The registrar's greeting for Yunhai is written (natPage).

## Radio
STATION_SETS.yunhai in js/audio.js has three stations: lanshu 88.4, cloudsea 92.1, teahouse 101.3. They're recorded: radio-lanshu-1 to 3, radio-cloudsea-1 and 2, radio-teahouse-1 and 2, an ident each and what they say (tools/sounds/prompts.json). Signal is full everywhere in the country.

## The rock, the paddies, the mist and the signs (30 Dec)
- **Rock**: one square picture of broken limestone (yuRockTex in js/yuland.js, worked out once), laid on at three sizes by cliff() in js/am/terrain.js. Peaks (YUPKM), cuttings and mountains all use it. Its alpha says where it's level enough for earth, grass and snow.
- **Fine ground**: YUF.e must go up a metre for a metre as you leave whatever wanted fine squares, to 22 or more, or a bank ends in the air. yuEndAt does it round the ends of roads and bridges. skirtY hangs the edges of the big squares low enough to have no holes between them.
- **Paddies on the plain**: whole or not at all: yuPad(I,J), yuPadAt(x,z), YUPE. Level, banked, and the same ones painted far off (YUPD.T). yuNoPad is the ground without them. The terraces on the hill are as they were.
- **The cloud sea and the puffs stand still**: the sheet's corners are steps of a grid fixed to the world (yuCloudNet), and a puff is worked out dot by dot as a lump of mist, so neither cares where you are or which way you look.
- **Lip Lane** past its bridge is `mat:'yugrass'`, a track in the grass; still the same road in ROADS. Nobody drives it.
- **Signs**: signK (js/am/net.js) is how much bigger than life they are, RSIGN is all of them, signSeen and signFit find a place where nothing's in the way. In Yunhai nothing tall grows between a sign and the sixty metres it's read from (yuInSight).

## Co-op
This stage sends nothing. Cloud, boats and light go by the shared clock; plots and houses by mulberry() seeds, never rnd().

## The Garden of Idle Paws (the zoo)
On YUSITES.zoo and YUSITES.zoocars, off Garden Lane. Two files, fetched last but one of Yunhai's: js/yu/yuzoo.js (the garden, people, passes, stamps) and js/yu/yuzooan.js (the animals). Port of call for GPS: "The Garden of Idle Paws".
- Places are [u,v], metres east and south of the middle (YZ.x, YZ.z). yzH(u,v) is the ground. YZN_ has the enclosures, YZPATH the paths (the first is the ring visitors walk), YZST the stamp posts and boards, YZDECK the bridges and the walkway.
- The digging is one sum, YUZH in js/am/yunhai.js, null until yuzoo.js sets it. The garden draws its own ground, a metre to a square; the coarse tiles are sunk 3 m under it (yuGround). YUZH.wet(x,z) is the water there.
- A pass is £12, once, from Miss Perrit's window by the moon gate; without one the wicket stays shut (YZ.bar). Bikes never go in. Save: lm-yuzoo {pass, st (a bit for each of YZST, so add stamps only at the end), gift, bis (deer biscuits)}. A full book gets the phone charm 'yupanda' (js/looks.js; tagged 'yu', so no shop sells it).
- E: ticket window, stamp posts, Old Hamsa's biscuits, deer (biscuit, or a stroke), Ketta's apple and then Pocket the red panda on her shelf, Aunt Moli's tea house (The Second Kettle).
### How the animals work
- One skeleton for everybody (YZB), carved bodies, dog-style coats (js/husky.js lends dogFur's shells and its material). YZMK[kind]() describes a kind; yzKind(kind) makes it a slice at a time. A bird's front legs are its wings.
- A pose is a list of numbers (YK); YZP[name](p,s,o,a) fills it, s seconds in. Paws are given as places, and held to the ground (0), the body (1) or the head (2).
- A day is a track: [t, pose, u, v, h, yaw, o], t is forty to the hour of the game's day (yzBe turns it into real seconds). Whoever has to be elsewhere next sets off in time. yzPandaDay writes the pandas' by hand; yzRoam makes one for anybody else from a list of spots.
  Everything's a sum of the shared clock, so nothing is sent and two riders see the same fall. Only deer coming for a biscuit (yzDeerDo) are worked out on your own computer.
- Pandas: play at 6, 12 and 5; fed at 10 and 3 (Dov brings it); the sneeze is at about ten past two. Cranes dance at half seven, eleven, two and six. Pocket's on her shelf roughly 7 to 10, 12 to 3 and 5 to 8.
- Barrel, Plum, Soot, and the cubs Button and Thud. Three more, with no names, live in the bamboo reserve (YZWILD).
- Sounds wanted: tools/sounds/waiting-yuzoo.json. Until then yzVoice makes them up.

## Still to come
Rooms for the rest of the sites, jobs of its own, animals (herons, cormorants on the wing, whatever lives in the bamboo), bikes and cars, clothes, games, cinema of a kind, sounds and music.

## The palace, the monastery and their guides
- js/yu/yupalace.js, fetched: both places. YPP.pal and YPP.mon ({X, Z, Y}; everything's given in metres east and south of X, Z), YPHALLS (the table of halls), YPFIT[k] (what's inside each), YPLQ (plaques), YPSTOPS (where a guide stands), ypDeck (floors and stairs).
- js/yu/yuguide.js, fetched: YGB, the two books and their facts; the book you read (YGBOOK), the panel you choose words from (YGASK), tours (YGT, ygPlan), the museum's own guides, visitors, staff and the walkways between stops (YGNAV).
- The light half is at the end of js/yu/yunoodjob.js: addJob ids `guide` and `guide-mon` (for ever), Threll on the phone, the badge. One small change in js/courier.js: `grab` may hold just one hand.
### The history is in one place
YGB[p].pages is the book, YGB[p].facts is what guides get asked: [stop, a visitor's question, what the guide says with {} for the answer, the answer, [wrong ones], words to look for in the book if the answer isn't there as it stands].
87 facts for the palace, 31 for the monastery. **Run `node tools/yuguide_check.mjs` after touching either**: every answer has to be in the pages, no wrong line may be, no plaque may give one away, the right one mustn't stick out by its length, and no dashes.
### A tour
Clock on with Threll (or Quenna), say hello to the group, walk. ygPlan(place, shift's key) works out all of it: eight stops of fifteen (the middle and one side; six of eight at the monastery), the shortest way round them, who's come, who falls behind and when,
which facts, which wrong lines, in what order. E at a stop, 1 to 4 to say a line. A visitor may ask something: "I don't know" is worth more than a wrong answer. Walk, don't run. Somebody who's stayed behind has to be fetched (E).
Score per stop: the line 66 (14 if it's wrong), who's there 14, the question 14, their mood 6. At the end you're told what you got wrong, and the page.
### Two riders
A ticket is a stop. The turn goes round by slot (ygTurnOf). out() is six characters: said hello, who I've fetched (a bit a stop), my last line and answer. Everybody walks the visitors along for themselves, on the guide's own trail.
Somebody who isn't on the shift sees the group, hears the lines, and can put a hand up (YQ, one number, only while it's up): the question then comes from them, and pays more.
### By the clock
The museum's own tours (YGROUTE, YGOWN: Pimlow at the palace, Ulla at the monastery) leave every 320 seconds of play, and are sums of W.day and W.hour, like the people looking round (ygWanderers) and the ducks. Nothing's sent. They say true things only.
### Adding a hall
A line in YPHALLS, a function in YPFIT (a generator: yield now and then; T.i is the builder, T.lamp, T.solid, T.plaque, T.glass, T.pic, T.part for what moves), plaques in YPLQ. The insides are lit by ypBake from T.lamps and the doors, once: anything put in later should use T.part.
For a stop there: YPSTOPS, a node in YGNAV, four facts or more.
Sounds wanted: tools/sounds/waiting-yupalace.json. Until then bell, drum, chimes, frog and pages are synthesised.

## Town hall, shops, bikes, traffic, the raft and the wheel
Two files. **js/yu/yukit.js** is always loaded, right after js/ttkit.js: lists and functions, nothing drawn until asked for. **js/yu/yushop.js** is fetched with the country and
builds everything you see. Names begin YK or yk. Every list below is saved or sent by its place in it, so only ever add to the end.

| What | Where | Notes |
|---|---|---|
| Town hall | HALL_AT.yunhai (townhall.js), YUSITES.townhall | walls ykHallFront (yukit), roof and porch ykHallTop, inside ykHallBits. Arms ykArms. Registrar B. Quillon. What the desk says is YUHALL in js/am/yunhai.js |
| The Idle Thumb, The Long Sleeve, Everything Else, The Second Steeping, The House of Other Countries, Enna Orlo's wheels | YKSH: one line each, a site and how far along it | ykRaise puts them up as SHELLS of type 'ykshop'; YKOUT[k] what they're built of and what's outside; YKIN[k] the room. K.nv is the list of things to press E for. To add another: a line in ykSites, one in YKOUT and one in YKIN |
| Bikes | YKFLEET, YKCOLS, YKBIKES | Porter 110, Two Teas 750 (an outfit; the other seat's for show), Nine Passes 900, Swallow 175. yu:1 keeps them to Lanshu Motors. Paints: nvPaints asks ykHere() |
| Clothes | nv 'y'; ykJackets, ykTrousers, ykHelmets, YK_CAPS, YK_SCARVES, YK_PACKS, YK_SKIRTS | Yunhai's skirts come in with its trousers, not in SKIRTS, so TROUSERS keeps its order. The next country should do the same |
| Phone | YK_GAMES (nv 'yu'), ykLooks | Hungry Koi, Peak to Peak, Lantern Street; three cases, three wallpapers, three charms |
| For the home | YKGOODS, YKGR | they join the end of THGOODS and THGR; THGOODS with yu are only sold at Everything Else |
| Visa | yuVisaMenu in js/am/yunhai.js | the gate, the embassy in Lanshu and the one in Aldbury (ykAbroad asks whose visa you want) |
| Traffic | YKV, ykTraffic | moth, van, bus, cart, scooter. The pool in traffic.js as it is, in our bodies when v.nv is Yunhai's. v.yuOn tells ttcars.js to leave one alone |
| Bicycles | YKCY | the paved streets have no traffic, so these go by the clock: the same for both riders and nothing sent. They ring, lean out of the way, and stop you if you ride into one |
| Petrol | YKFUEL | put down at the very end of yuPlots, so no house moved |

**The raft** (YKR, job 'raft', Ferris Low at YUSITES.landing). A ticket is a trip: 585 m down the Manhe, eleven gates, 40-odd rocks, six things to point out. DMRD kind 'm' carries you: seat 0 poles, seat 1
talks. Where everything is on the river is fixed (YKG, YKRK, YKSI), so only the raft itself is sent: ten characters from the back, one from the front.
**The wheel** (YKP, job 'potwheel', Enna Orlo at YUSITES.pottery). An order is a shape (YKPS) and a glaze (YKGL). A pot is a height and thirteen radii, shaped with the mouse; ykpLike says how near it is to the
drawing. Two wheels. Eighteen characters while you're at one.
Both light halves are ykWork in yukit.js, called from the end of js/yu/yunoodjob.js: a job's number is its place in JOBS_, so 'raft' and 'potwheel' come straight after 'noodle'.
The Second Bridge, Tingqiao's café, has a room and a menu waiting in yushop.js, but shopSpot in yuPlots never finds it a plot, so it isn't standing (true before this too). Give it a site and it'll furnish itself.
Sounds they'd like, with stand-ins till then: tools/sounds/waiting-yushop.json.
