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
| station | -5600, -5285 | 81 | 62 x 46 | built on: the ranger station (hall at -5630, -5262), trucks. The truck's road crosses the yard: keep clear x -5650 to -5565, z -5297 to -5287, and the south east quarter |
| huts1 to huts6 | round the Kiroto Loop | | 20 x 20 each | hut homes, 30 to 60 m off the trail |
| viewpoint | -9446, -9740 | 206 | 33 x 24 | rope rail along the west edge; keep the view north clear |
| putin | -9592, -10262 | 97.3 | 16 x 20 | the beach by the plunge pool, at the bottom of The Stair: kayaks go in here |
| takeout | -11860, -7449 | 82.9 | 22 x 12 | the lake beach, on the water's edge below the camp: kayaks come out here |
| camp | -11870, -7570 | 85.6 | 42 x 34 | the lake camp, at the end of the Lake Trail |
| curtainyard | -12846, -10052 | 110 | 13 x 11 | end of the Curtain Trail |
| approach | -14300, -11360 | 124 | 15 x 340 | dead straight, due north, to the pyramid. The trail runs up the middle |
| pyramid | -14300, -11800 | 124 | 104 x 104 | the pyramid. Entrance on the south side |
| bridgeE, bridgeW | -9490 / -9690, -9420 | 206 | 11 x 9 | the ends of the bridge |
Waterholes: TTHOLES, at (-6950,-2600), (-4850,-2350), a small one below the ranger station (-5668,-5152) and one inside the reserve (-4700,-5500). The fourth goes last: other things count on the order.
The Kiroto Reserve: TTRES, x -5238 to -4545, z -5650 to -5030, fenced. Only the safari bus goes in, by two double gates at z -5440 (in) and -5130 (out). Its track isn't in ROADS. js/ttres.js (track, fence, gates, fetching people out), js/ttresbus.js (bus and trip), js/ttreslife.js (who does what, by the trip's clock). Keep the yard clear round (-5546,-5272), where the bus stands. Nothing grows on a site: ttSiteAt(x,z,margin) says if you're on one.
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

# The animals and the safari
- js/ttwild.js: what they look like. TwSoft (on DmSoft, js/dmsoft.js), one coat shader for all with real walking (knees), necks, ears, trunks. TWK lists the kinds: size,
  how many are drawn at each of three levels of detail and how far each reaches, coats. twPut(kind, animal, how far it looks) draws one; call it from TWDRAW.
- js/ttherds.js: who's where. TTHERD is the list of rounds; twRoundOf turns one into a list of moments for each animal; thAt(a, twT()) is where it is. All from the clock,
  so nothing is sent. Reactions (shy, nosy, the cross elephant) are a few metres on top, on each rider's own computer. thNear(x,z,r,twT()): what's near a spot.
  To add a herd: a line at the END of TTHERD (its number seeds its sums). A round that's walking over 85% of the time wants more days or fewer stops.
  TWH.solid=false lets you walk through them. A new building in the savanna that's in TTSITES is walked round by itself.
- js/ttjungle.js: TWJ.S, 27 trees with a bough over the trails: monkeys, toucans, sloths, tree frogs, macaws, morphos, leafcutter ants, and the jaguar (5 to 7, 18 to 20, and
  some afternoons on a bough). Tapirs at the fords are herds. No radio call or map mark gives any of it away.
- js/ttsafari.js: the station (TWST), Pim and Odalo, the truck (TWS, vehicle 'w' in DMRD, six seats) and the lost calf (TWC). The truck's whole drive is worked out from the
  moment it left, which is all that's sent. TWSAY is what Odalo says. The route: Kiroto Loop, Rangers' Cut (a new trail across the middle), Kiroto Loop, 7.5 to 8.7 minutes.
- js/ttbook.js: always loaded. The book's two regions (TWBK), its rewards (£600, £900), the binoculars (TWBIN, twFov).
- js/dmcarry.js: always loaded. DMRD, being carried by anything that moves, for any country (it used to be in dmboat.js). DMRD.near: things to use on foot. DMRD.more: a few
  characters of your own in the co-op message.
- Saves: lm-twbook, lm-twbin, lm-twcalf. Sounds wanted: tools/sounds/waiting-ttwild.json; until they come twVoice makes something up.

## The river, the kayaks and the lake camp
js/ttkayak.js (the water, boats, what's on the way) and js/ttcamp.js (Yema's hut at the put-in, the camp, the people). TKRAP, TKBEACH, TKWALL and TKCAVE are in
js/am/tortanya.js, because the ground has to know: the river does most of its falling in four quick bits, and the cave is a hollow roofed over again in ttkayak.js.
- While you're in a boat, on the rope or swimming, TKV.on (sit.js) is set and main.js and ttSteady leave your feet alone. Anything else that moves people about on foot should ask it too.
- tkAt(x,z) says where that is on the river (s metres along, d metres right of the middle), tkSpot(s,d) goes the other way, tkRoom how much water a boat has, tkFlow the current, tkY the
  top of the waves. The wave sum is written twice, in tkWave and in TKW_GLSL: change both.
- Something new in the river that boats should hit: tkRock(x,z,radius,height,{old:1}). A new landing: TKLAND. Something to do on foot: tkAdd({x,z,r,p,f}). A deck to stand on: tkDeckAdd.
- Co-op: TK, 3 to 18 characters, only while you've a boat out or are on the rope; tkOut and tkIn say what's in it. Best times travel in it for 25 seconds after a finish.
- Saved: lm-river, everything. Stones (TKSTONE) are numbered by place in the list: add at the end only.
- **For the pyramid**: the carved wall at TKWALL (s 1235, on the right) shows people jumping from stone to stone up to a stepped hill, and four signs in this order: TKGLYPH = sun, heron, wave, hand.
- SEATS with tk set are kept free of passing strangers (people.js).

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
THGR: how much room each takes up (0: you step over it). They're solid by way of hShut, but only where thGoodsWay finds there's still a way round: never by a door or the ends of the stairs, never cutting a room in two, never while you're standing in one.
Bikes: dustdevil, errand, verandah (tt:1), the end of FLEET. cfg.bag [up, back, lean] hangs the rider's bag on the bike (the Verandah's chair back) and not on them. cfg.tall: bikePic stands further back. THSHOW: where they stand on the floor.
Skirts have to stay last in TROUSERS, so Tortanya has skirts (TH_SKIRTS, end of SKIRTS) and no trousers of its own.
Cars: THV (runabout, pickup, minibus, truck), worn by anything in the traffic pool with a Tortanyan plate, like dmcars.js. v.ttOn; thUncar(v) gives the old body back, and dmSwap asks for it.

# The pyramid at Quemataya
Out of TTSITES.pyramid and TTSITES.approach. js/ttpkit.js is the workshop (its top comment lists what's in it), js/ttpyramid.js everything out of doors, js/ttpyrin.js the way
in, the hall and the last room, js/ttpuzzles.js the chambers. Always loaded: js/ttpyrgear.js (lists: helmet, hat, scarf, and TyG, a builder with the frog in it) and js/ttpyrbook.js
(saves, notebook, rewards, the camp's conversation, the trophy, the frog on the bike).
- Everything's in metres from the middle of its floor, (TY.X, TY.Y, TY.Z). A room is built in its own frame (tyFrame): z 0 at the hall, -z further in. TYR is the list, TYB the same by name.
- In order: the way in, the hall, frogs (stones that sink), beam (mirrors), swing (by the clock), water (8, 5 and 3), scales (a cat of 13), then the four drums (sun, heron, wave, hand: on the
  way-stones TYWS outside, and TKWALL on the river), the Quiet Floor and the climb (both room 'up'), the last room ('sky'), and out through the slab in the shrine. 'pair' is the wing for two.
- A room has S (solid, still), D (solid, moving: tyDyn, with its x, z and y1 set in tick), U (things E does: {x,y,z,r,say,act}), L (lamps). A ledge with safe:1 is one you're put back on.
  R.water(x,z,y) is the level to splash into; R.catch is how far you may fall past your last ledge before you're fetched back.
- While TYM.in, your feet are tyMove's, not main.js's (homeWalk and homeAt hand over), P.inside is TY.room, and renderFrame draws only tyKids(): the rooms, you, your mates. tyLeave() ends it,
  and does so by itself if anything else moves you. Jump: TYJ. A stride with a run carries 3.7 m, and 0.97 m up: keep gaps under 2.4 m and rises under 0.85.
- Stone inside is one shader (TY_FRAG): the corner's mq.x says what it's made of, and the lamps are uniforms, twelve nearest at a time, relative to the camera. Outside it's TYOM, the same shapes in sunlight.
- The run: TYQ. b: bits that stay set (TYBIT). v: a number for each puzzle, with a count of changes: the higher count wins (tyPut, tyMerge). id also deals the tiles, codes, mirrors and drums (tyDice).
  Sent as DM.q (12 to 15 characters) only while you're inside, or for 40 s after finishing (your time, for the slate). DM.f is the frog on your bike. The clock is tyT().
- Saved: lm-typys (done, best times, frogs, way-stones, trophy) and lm-typyr (the run you're in the middle of). A finished run starts afresh next time you go in at the front.
- Up on it: tyDeck(x,z,y) is the height, surfaceH asks it; tyWall stops you at anything over knee height, and bikes at the first step.
- floraMat is always tinted, so any InstancedMesh made with it needs setColorAt too (tyMany does), or three.js r128 throws.
- Sounds wanted: tools/sounds/waiting-ttpyr.json. Until they come tySnd makes something up.
