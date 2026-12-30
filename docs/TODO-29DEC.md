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

SHIPPED 29 Dec 22:55 (499911b): game built behind the launcher, full screen asked once, updates in the launcher, signs to Rose's area.

Michael, 29 Dec 23:16, NOT STARTED, to be talked through first (he has now been to Rose's area, so it's no longer a secret from him). Pictures: /mnt/user-data/uploads/{83afd7c7,0f718de4,b8468199,9e1580ee,d43919f4,df04719e,3a8ec8ee,afb694b2,1b77c0e5,4dbe3bc7,8ae5e209,4595773a,3df59e6e,59a42173,0a74731d,b73e14bb,4392a890,14a93764,1d43c00a,f00da098}-image.png
- Launcher: show the building progress there; all preloading and downloading moved to it
- Lanshu hotel: see-through strip at the side of the bathroom; stairs see-through and you clip in; same in some Yunhai homes
- Aldmoor's flag still looks like Norway's, inside and outside the embassy
- Sign between Lanshu hotel and Lanshu Motors is behind a house; all signs too small to read
- Gauges behind the Ockham's crossbar; plate eaten by the mudguard; clock on the green Lanshu gauges off, or a choice
- F10 fuel does nothing for him, works for Rose
- 690 no faster (flat out about 81 mph stock, 92 tuned; the 600 is 77 and 87; the depot's own bike does 104, so both Postillions are slow). No bike over 120 mph however tuned; the 200 km/h award to match
- Rice fields swallowed by the grass
- Hidden Peaks: more realistic mountain texture; missing triangles in the mountains; mist seems to turn with the bike (puffs are cards that face you, cloud sheets follow you); floaty grass by the bridge to the echo lookout
- Lip Lane: traffic is turning round outside the house (the roads are marked still, but cars get there). Road to stop further up, grass track after; no strangers in the hot tub
- The House That Faces Away: grass through the garage, tree through the roof, fireplace over the window, stove and pottery racks on glass, teapot handle, bathroom heard from other rooms and can't be entered, windows all one style, bench blocking the bedroom's sliding doors, sitting wrong way in the hot tub, no laptop in baths and tubs, gap between wall and roof, sink and all water better, screens blinding from the inside
- A skill or check so that helpers look for such things themselves

Safari bus merged 30 Dec (Kiroto Reserve, js/ttres*.js). Next: his 23:16 list once he has answered, then Aldbury.
House/peaks/kit in work 29 Dec 23:40: helpers h1 (branch house), h2 (branch peaks); main has bikes, signs? see briefs. Pictures by name: /home/claude/shots

Michael, 29 Dec 23:37, for the Aldbury rebuild: a statue of Claude, and perhaps of the helpers, somewhere central, in whatever image we think fits, with a plaque you can read, commemorating the team's work. Put its place on the map he sees first.
His answers, 23:33: Play waits until all is finished; Aldmoor's flag is the old tricolour; Postillion 690 110 to 120, Ockham a bit slower; F10 doesn't matter; clock on gauges a choice; Notebook on N, mute on Ctrl+M.

SHIPPED 29 Dec 23:58 (d971547): launcher shows the building and Play waits; old flag; 120 mph cap; gauges, plates, clock choice; N notebook, Ctrl+M; traffic off still roads on the server.
Asked 29 Dec 23:43: Microsoft Store for the app (he opens the account 30 Dec, I make the MSIX, listing, pictures). 23:47: another way to carry couriers across, a Google account or such: answered with a courier code kept on our server, waiting for his choice.
House helper merged 30 Dec 00:20 (branch house). Its checker: tools/check/rooms.cjs.

30 Dec: courier codes (js/kept.js, worker/kept.js). Michael, 02:35: one PERMANENT code, to email yourself or save, instead of one-time codes, and instead of accounts.

30 Dec 03:00: peaks helper merged (rock, seams, mist, paddies, signs, Lip Lane track; tools/check/{seams,steps}.cjs, look.js). Left over: distant mountains in mist are flat pale shapes; steep cliffs up to 3 m between what's drawn and what's stood on.
Michael, 30 Dec 01:58: would rather have optional ACCOUNTS (email and a six-digit code, no password) beside the courier codes, with a privacy policy. Proposed Resend + a domain of his; waiting for his yes. Nothing built.

30 Dec 03:10: first Aldbury map drawn (docs/aldbury-map.py makes it: streets, bridges, places in km) and sent to Michael. DON'T build until he's said yes to it.

30 Dec: after Aldbury, Michael said yes to (1) a robot rider that rides every road on the real bike and reports where it gets stuck (tools/check), then (2) photographed textures (CC0) tried on one street, to compare side by side.
