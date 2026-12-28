# Tamarrakh (the desert in the far south)
Michael's brief: it should feel far away, a mystery. On no map, no list, and never on the horizon. `secret:true` in addLand sees to that; keep it out of docs players read, MAPLIM, LMW, hallinfo and ltpedia.
x 48000 to 62000, z 62000 to 76000. Only La Cicogna goes there (js/plane.js): route `tam` out (£10,000, a new ticket each time, kept in localStorage `lm-tix` until it's flown), `bac` home, free.
No ROADS, PLACES, jobs or traffic, so nobody's numbers move.

## Files
- js/am/tamarrakh.js: always loaded. Land (tmRaw, TMF), colours, TMFINDS, light, sandstorms (tmStorm, by the day's number), tmAir.
- js/tmland.js: stones and bushes, the sights, TMTICKS / TMSPOT / tmStat. js/tmpost.js: strip, Zarifa, drums, the well, Hamou, sand under a bike. js/tmcamp.js: tent, pack (F), notebook, compass (drawGPS), cairns, water, fainting, wireless, mirage, stars.
- Its `files` begin with all of Dalmalio's, because the aeroplane and the plants live there and you may start the game in the desert.
- Camels: js/horses.js site `tam`, model HBUILD.camel in js/horsemodel.js. horseWhistle(i), camelSpec().
- The ground's shader is tama() in js/am/terrain.js. fine:true gives it 6.25 m squares close by, and you stand on the squares, not on the sums (tmGround).

## Where things are
tmP(e, s) in kilometres from the north west corner; TMFINDS has them all. TMNEXT says which find gives which hint. A new find goes at the END of TMFINDS, with a line in TMNEXT.

## Co-op
TM in the message: tent x, z, yaw, what's in it, y, then up to four cairns packed as one number each. The save is lm-tam. The plane's message carries the route (PLKEYS: only add at the end).

js/tmcamp.js now serves Isenhalm as well (docs/ISENHALM.md): the desert's own bits are in TMXT. Keepsakes for both are in js/tmkeep.js.
