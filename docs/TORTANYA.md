# Tortanya, as built (stage 1A: the land)
West of Aldmoor, x -20000 to 0, z -22000 to 4000. Read docs/COUNTRIES.md first. Map km here are (east, north); world x = east*1000, z = -north*1000.
Kenya and Mesoamerica in feel, but its people, names and ruins are made up: keep it that way, and never make fun of anybody.
- js/am/tortanya.js: light, always loaded. Land, river, roads, plots, light and haze, how much radio there is. The top comment lists what it offers.
- js/ttland.js, js/tttown.js: fetched as you come near. Banks, canyon, water, falls, bridge, plants, sounds; then Halumeca, signs, border.
- A new script goes in `files` in addLand, after those. Prefix global names tt or TT. Heavy work: ttLater(function*(){... yield ...}); keep slices under 8 ms.
- Every frame: TTTICKS.push((dt,live)=>{...}). A one-off mesh: ttStat(mesh,x,z,far) shows it only when it's near enough.

## Where things are
East of x -8000: savanna. An escarpment runs north to south at about x -8000, with a break in it at north 9.5 where the road goes up. Then a
plateau at 200 m with the canyon in it, and jungle from about x -10500 on. Mount Ombaluque stands at (-13000,-17600).
- Halumeca (-3340,-8930): the only town. Depot, The Second Cup (café), Halumeca Motors, a filling station, a market square.
- Kiroto Gate (-5600,-5285), The Long Look (-9446,-9740), The Hundred Planks (bridge, x -9493 to -9687 at z -9420).
- Oyemara, the big falls (lip -9550,-10347, 106 m). The Curtain, the small ones: TTCUR is the middle of its pool; you can walk behind it.
- TTHIGH: five hidden high spots where the radio comes back. They're not on the map, and shouldn't be.

## Sites kept level and clear: TTSITES.key = {x,z,y,hw,hd} (centre, height, half sizes)
| key | x, z | y | half sizes | for |
|---|---|---|---|---|
| townhall | -3411, -9088 | 76 | 24 x 20 | the town hall, facing south over the market |
| guesthouse | -3310, -8790 | 77 | 22 x 20 | a guest house. T2 is on its east side |
| market | -3411, -9012 | 77 | 28 x 25 | built on: stalls, sails, a cistern |
| station | -5600, -5285 | 81 | 62 x 46 | the ranger station. Only a gate over the start of the loop so far |
| huts1 to huts6 | round the Kiroto Loop | | 20 x 20 each | hut homes, 30 to 60 m off the trail |
| viewpoint | -9446, -9740 | 206 | 33 x 24 | rope rail along the west edge; keep the view north clear |
| putin | -9592, -10262 | 97.3 | 16 x 20 | the beach by the plunge pool, at the bottom of The Stair: kayaks go in here |
| takeout | -11860, -7449 | 82.9 | 22 x 12 | the lake beach, on the water's edge below the camp: kayaks come out here |
| camp | -11870, -7570 | 85.6 | 42 x 34 | the lake camp, at the end of the Lake Trail |
| curtainyard | -12846, -10052 | 110 | 13 x 11 | end of the Curtain Trail |
| approach | -14300, -11360 | 124 | 15 x 340 | dead straight, due north, to the pyramid. The trail runs up the middle |
| pyramid | -14300, -11800 | 124 | 104 x 104 | the pyramid. Entrance on the south side |
| bridgeE, bridgeW | -9490 / -9690, -9420 | 206 | 11 x 9 | the ends of the bridge |
Waterholes: TTHOLES, at (-6950,-2600) and (-4850,-2350). Nothing grows on a site: ttSiteAt(x,z,margin) says if you're on one.
Numbers used by co-op or saved games must not depend on what's been built yet.

## The river: TTRIV
[{x,z,y,hw,bk,s,tx,tz}], one every 20 m, from the plunge pool (index 0) to the lake (last), 4.1 km. y: the water; hw: half its width (7 to 11, 36 at the
pool); bk: how wide the bank is; s: metres so far; tx,tz: which way it flows. It falls 14 m in all. The first 1.6 km or so is the canyon. No trail comes near it between the two ends.
ttWater(x,z) (or waterAt) gives the level at a spot, or null. ttGround(x,z) is the bed. Under the bridge, pass surfaceH your own height as its third argument,
or it gives you the bridge. ttSteady (ttland.js) stops bikes and walkers on steep ground and deep() (ferry.js) fishes them out of water: a boat has to be excused both.
TTUP is the river on the plateau, TTLIP the lip, TTLAKE the lake (level 82).

## Roads (TTROADS; TTJ['Lake Trail'] by name)
Classes of its own: dust (town), dirt (6 m), trail (2.6 m), plank (the bridge). No cars on any of them. T1 from the M1, T2 from the A2, both to Halumeca.
Long Look Road (7.6 km) and Kiroto Road (4 km) are dirt. Trails: Kiroto Loop (10 km), Canyon Trail, Lake Trail, The Stair (down to the pool), Curtain Trail, Quemataya Trail.
Streams cross three trails as fords. Add a road at the END of TTLINESR so nothing before it moves; plots at the end of ttPlots() likewise.

## Radio and light
radioAir() is 0 to 1: full to Halumeca, thinning to nothing by x -8300, back at Kiroto Gate and on the high spots. The phone's bars follow it. FX.tt and FX.ttj: how far into
Tortanya and into the jungle you are. In the jungle the fog is close (1 km, 200 m in the morning mist), so anything meant to be seen from far off there won't be.
Never tint one InstancedMesh that shares its material with an untinted one (three.js r128 throws): the marker posts have TTPOSTM for that.

## Homes, public buildings, shops, bikes and cars (th, TH)
Always loaded: ttkit.js (lists: THFLEET, THCOLS, THSTICKS), ttbikes.js (how the bikes look), ttlife.js (THHOMES, where buildings stand, THFIN, THFOLK), ttgear.js (clothes nv 't', the phone
game Long Lunch, cases, wallpapers, charms), ttgoods.js (things for the home), ttgarage.js (selling at Halumeca Motors), tthall.js (the town hall). Fetched with the country: ttrooms.js (the
kit: thRaise, thSkin, thThatch, THF furniture), tthomes.js, ttinn.js, ttshops.js, ttshady.js, ttcars.js.
Homes: thhut1 to thhut6 by the Kiroto trails, thtown (the Painted House) in Halumeca. They are the homes' sort (HBLD, DMHOUSE, DMLK, numbered nh:'dm', sent in N3).
Another building: a line at the end of THHOUSE_ and DMLK, a plan, thHomePut(k,plan,{shop:1}). levels[i].more is a list of furnishing steps, each in a slice of its own: use it for full rooms.
thguest is the Long Verandah (Immi Tolaqui; NVIN.pick 'tortanya'; rooms THINN). thshops is the Shady Side on the market: the Useful Room, Click Click, Tamsi Cloth, and Wendo's fruit.
THFIN[name] and THFUR[name] do up an ordinary shell (makeShell): the Second Cup, Halumeca Motors, Halumeca Depot. THFUR is a generator: yield between pieces, and set b.m=null first.
THFOLK[name]=[who,line,line..]: said about a second after you walk in, and thTalk(name) is a menu row for more.
The garage was laid on top of the cafe's car park, so thLifePlots() takes that car park away.
THG: things from the Useful Room. own (put by), out ([home, item, floor, x, z, turn]), saved in lm-thhome. "Put something out" at the keys of any home. TG in a message: one thing at a time, only at home.
Bikes: dustdevil, errand, verandah (tt:1), the end of FLEET. cfg.tall: bikePic stands further back. THSHOW: where they stand on the floor.
Skirts have to stay last in TROUSERS, so Tortanya has skirts (TH_SKIRTS, end of SKIRTS) and no trousers of its own.
Cars: THV (runabout, pickup, minibus, truck), worn by anything in the traffic pool with a Tortanyan plate, like dmcars.js. v.ttOn; thUncar(v) gives the old body back, and dmSwap asks for it.
