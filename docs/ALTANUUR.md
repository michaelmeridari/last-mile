# Altanuur (the plateau you ride through)
x 30000 to 56000, z -40000 to -22000 (metres, north is minus z). Norvale is on its west side, Dalmalio on its south, Yunhai on its east. One long road, three small towns,
general services only. Nobody starts here and nobody can be a citizen: it isn't in NATS (js/creator.js) and has no town hall, and should stay that way.

## The Yunhai gate
- World x 56000, z -30500, road and ground 1080 m (road surface 1080.2). Road AN1, class 'a' from 300 m before the line (it widens from 'b' over the 120 m before that), heading due east (tx 1, tz 0),
  dead straight and level for 220 m on this side. The post is in POSTS as {to:'Yunhai', from:'Altanuur'}, from LBORDERS in js/am/altanuur.js.
- The ground along x 56000 is alEast(z) = 1080 + (40*(1+sin(z/900)) + 20*sin(z/310)) * smooth(110, 260, |z+30500|): level near the road, the agreed formula beyond 260 m. alRaw blends to it from x 55000 on.
- **When Yunhai exists** (addLand with k 'yunhai', inland:true): the post finds it by its name, landPass() then lifts the barrier for whoever its open() lets in, and landTold() stops saying "opens soon".
  Also: the boards 'Border: opens soon' and 'Opens soon' in js/altown.js (section "the gatehouse"), Warden Isk's lines there, and the fence at x 56000 (js/border.js, z -35000 to -24000). Yunhai carries AN1 on from [56,30.5].
- The gatehouse (stone towers where the booths would be, timber hall over the road) stands across the line, x 55995.6 to 56004.4, on top of the usual post, whose own canopy it hides (p.m.visible=false).
  The turning place is on our side, south of the road: x 55852 to 55944, z -30495 to -30431, level at 1080 (ALSITES.gate).

## The wild north (Rose's)
Everything behind the ridge, z -37000 to -47500, and over the border to the Hidden Peaks. `js/am/alnorth.js` has the ground, lakes, forests, both ways through it and the gap in the border; `js/alnorthland.js` draws the water and plants the trees; the paint is `anwild` in `js/am/terrain.js`.
- The great mountain is 3,412 m, the highest on this continent (the one in the arctic is to be higher, and harder). `ANSPINE` is the ridge the trail goes up.
- The trails are roads called "Not on the map" with `wild:true`: no map draws them, the GPS and walkers don't use them, and nothing may be signposted. People in the towns may say a way exists, never where.
- No people, posts, steps or buildings up there. No bikes (`anNoWheels`). On foot or on a horse you can cross into Yunhai there without a visa (`anGap`).
- It snows instead of raining above about 1,700 m.

## The Gathering (Rose's)
On the flat north of Ondolai, 2 km up a track from the AN1, out of sight of the yurt. `js/am/algather.js` has where things stand (`GA`), the track and the round; `js/algather.js` puts it up. Three horses (`HSITE.gath`), a round of 1,025 m (`HRC.gath`) with five riders who race you (`GAR`: where each one is comes straight from the time, so it costs nothing and isn't shared between players), and yaks: big ones in `ALHERD`, young ones for the clippers in `FL_KINDS.yak` and the shed `yak`. Temur, by the fire, gives the only hint about the trail. Racing and shearing are meant to count towards a reputation per country later.

## Files
- js/am/altanuur.js: always loaded, sums and lists. Land, water, roads, plots, menus, what people say, light, colours, ALHALL (what the town halls say about it), ALSEEN (wildlife book).
- js/alland.js: ground close up, water, the salt mirror, plants, telegraph poles, the sights, sounds, updateAltanuur().
- js/altown.js: houses and round tents (ALK), wells, signs (alBoard, alSign, alSignAt, alFinger), people, gatehouse, borders, rooms (ALROOM).
- js/ttwild.js, js/ttcars.js: Tortanya's drawing kits, fetched for this country too. A script two countries ask for runs once (LANDRAN in js/lands.js), so they mustn't do anything at the top that only suits one of them.
- js/alife.js: animals, eagles, lorries and vans.

## Roads
N5 (Norvale, from the N2 east of Edelfirn, 6.2 km) becomes AN2 at the border (x 30000, z -29364, 885 m), 7.6 km to Tavrin. D5 (Dalmalio, from the D3 by Vignola, 10.6 km) becomes AN3 at (37236, -22000, 808 m), 6.1 km to Tavrin.
AN1, Tavrin to the gate, 26.9 km. It's nine entries in ROADS, all named AN1 (ALJ.AN1), because surface and class change: gravel (class algrav) at 5.25 to 6.7, 19 to 20.35 and 21.7 to 23.1 km. ALJ.K1all is the whole line in one, not in ROADS.
Tracks (altrk): The Old Way (wooden bridge), The Salt Track (over the lake), Dune Track. Each leaves AN1 and comes back to it. Trails (alpath): Bench, Keyhole, Kettle, Harp. Altanuur's roads are laid after alpLane(), last of all, so nobody's numbers moved.

## Places
| What | x, z | Height |
|---|---|---|
| Tavrin (crossroads: AN1, AN2, AN3) | 37000, -27000 | 1014 |
| Merrukh | 43300, -30200 | 1052 |
| Ondolai | 49100, -29000 | 1086 |
| The Plaits (three bridges) | 40060 to 40550, -29120 to -29500 | about 1002 |
| Kiln Canyon | 44420,-28620 to 46080,-26920 | |
| Lake Selumeh (salt, ALLAKE) | 47350, -28350 | 1079 |
| The Listeners (ALSTONES) | 49720, -28330 | |
| The Slow Sea (dunes, ALDUNE) | 52350, -33400 | |
| Ribbon Pass (ALPASS) | 54100, -30330 | about 1260 |
| Springs, bench, harp, keyhole | ALSITES | |
Each town has a depot, café, garage, inn, filling station with a shop, a well (ALWELL) and 28 or so houses and tents (ALBLD). Inn keys for lm-inn are altanuur, altanuur2 and altanuur3 (ALINNS): don't rename them. Bed n of the four is yours if you're rider n.

## Good to know
- inland:true in addLand: a country behind the others. inlandHold() keeps you in or out on all four sides and lets you through at any post whose land or from is that country. LBORDERS has the posts between two countries that aren't Aldmoor.
- Going into Norvale from here still needs a visa: landPass(). Coming here never does.
- landLean (js/am/terrain.js): the land leans to meet the roads. One grid for the roads in all three countries.
- alAir(x,z): signal, 0 to 1. The radio (radioAir in js/am/tortanya.js) and the phone's bars both ask it.
- ALSPOT: something E does on foot, {x,z,r,p,f}. ALTICKS: something every frame. alStat(mesh,x,z,far): drawn only when nearer than far.
- Animals: ALHERD goes by the clock alone; ALRUN are the herds that run along with you, worked out from both riders. New body: a mk() for TWK as in js/ttwild.js.
- Traffic is five cars at most (js/traffic.js).
- Sounds wanted: tools/sounds/waiting-altland.json. Until they come cow bells and single hooves stand in.
- The falls: ALFALL in js/am/altanuur.js (where, how high, the mountain behind), the cliff and water in js/alland.js. The bridge on the Old Way is r.timber, drawn there too.
- Steppe Folk, 88.4: tools/folk/folk.c makes every tune. tools/folk/make.sh puts them in sounds/.
- js/yurtpics.js: the picture frames. js/horsewear.js: saddles and blankets, for every horse in the game.
