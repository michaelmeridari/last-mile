# Still to do, from Michael's 28 December 23:44 list
Agreed: server for clock, weather, radio time and dead links; each car owned by one rider, handed over by the server. Then two helpers (outdoors; towns and kit). Full traffic on the server only if that isn't enough.

## Co-op (worker/index.js, js/coop.js)
- DONE 29 Dec: the server keeps time, weather and radio clock (Crew in worker/index.js, srvTick in coop.js), drops a rider's old line, and cars are taken over instead of swapped (adoptCar). Test: wrangler dev, two browsers. Also done 29 Dec: the server drives the cars for riders near each other (worker/cars.js and roads.bin, made by tools/traffic/build.py from js/traffic.js; Traffic in worker/index.js; srvCars in coop.js). The old way is still there for the Claude copy and as a fallback
- time: day at half speed, night (as long as now, or a touch longer) (js/main.js W.hour+=dt*.025, coop.js and jobs' /.025 use the same number)
- faint static with the radio off
## Outdoors
- Altanuur: back row of larches goes when you're not zoomed/zoomed; rocks floating past the canyon; the sea seen from Altanuur is see-through, in bands; power line into the ground on the K road to Yunhai; Yunhai border sign in the bank; Merrukh filling station has the ground through its floor (looks like all of the cafe)
- Great gate: barriers go into the ground. Yunhai guard rails stop dead in mid air
- wild horses slide to the right round a parked bike
- Lanshu hotel has no road to it from the main road
## Towns and kit
- Lanshu: see-through bits in the house roofs' gables, tea house screen missing bars, road sign in a wall, teapot handle outside the town hall floating, Idle Thumb sign behind a pillar
- gossipers' hand in their hair; plum blossom and rose hair clips too far from the head
- embassy flags: Aldmoor's shows Norvale's (poles and inside wall), they don't move, two poles are empty. Norvale keeps the new one, everywhere the same
- number plate follows a change of citizenship
- Lanshu Motors: Yunhai gauges; icons in the long menus
- lantern: left mouse raises it, light goes further
- bikes: big ones within about 15% on top speed, and differ in handling (Rose's does 92, his 120)

DONE early on 29 Dec: number plate follows citizenship; big bikes within 15% flat out (bigTop, fleet.js).
Slower days: everything on a timetable uses W.hour*40 (or /.025) as seconds: TT, tyT, feT, ferryNow, isbT, alT, tkClock, ygClock and others. The clock has to be split into a steady one and the one the sun goes by, on the server too.
Static with the radio off: the bike radio is silent when off (statG 0 in updateRadio), so it is something else, perhaps wind or rain.

Michael and Rose, 29 Dec 02:55, this replaces the earlier plan for slower days: daylight 30 real minutes, night 15, full day 45 (now 16 in all). Two rates for the sun, one for day and one for night; the timetable clock stays at real speed.

Michael, 29 Dec 20:21: a proper safari bus: board it, through a double gate into a fenced reserve (no bikes, unsafe), a trek among the animals, and out through gates again. js/ttsafari.js has Odalo and the truck already.
Rose is writing a docx with a new area for Yunhai. It is a SURPRISE for Michael: no spoilers to him in replies, commit messages, news lines or file names.

Michael, 29 Dec 20:24: make Aldbury look like Inverness (his photo: /mnt/user-data/uploads/5638729e-image.jpg): a river through the middle with railings and a bridge, sandstone Victorian gables, turrets and dormers along the bank, twin square cathedral towers, hills behind. No grid: streets that bend with the river.
Rose sends her docx by email; Michael asks for it to be fetched from his Gmail so that he does not see it. Still a surprise.

Michael, 29 Dec 20:41: order is now tonight's fixes, then Rose's area, then the safari bus, then Aldbury. Tell him as soon as Rose's area is live. The brief is kept outside the repo, in /home/claude/surprise.

SHIPPED 29 Dec 21:12 (18f795d): the whole 28 December list and the day and night lengths. Next: Rose's area (helper on /home/claude/h2), then the safari bus, then Aldbury.

SHIPPED 29 Dec 22:30: Rose's area. Next: the safari bus, then Aldbury (show him the map first).
