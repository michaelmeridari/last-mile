# Countries to come (agreed with Michael, 23 Dec 2026)

Mirrors: call `mirGlass` (js/mirrors.js) for the glass and it reflects by itself.
Order: finish the farm and jobs work, then load each country as you near its border, then Dalmalio, then Tortanya, then polish and bug fixing.

## Dalmalio (east, replaces Eastmere)
Mediterranean. Hill towns, olive groves, vineyards, warm sea, cliff roads. A theme park with rides you can go on. Own plates, car and bike styles,
houses to buy, clothing and customisation, phone goods and games, animals, jobs that suit it.

## Tortanya (west, replaces Westmark)
Wild and little explored. Bigger than the others, far less infrastructure: most of it is near the border, then roads shrink to single lane bike
paths through forest and jungle. Kenya / Mesoamerica in feel, but its peoples and ruins are invented. GREEN number plates.
- Kayak trail: leave the bike behind, come out on the other side to explore on foot.
- Safari tour, and hut homes near the safari trails with properly wild animals roaming past.
- Pyramid adventure: jumping puzzles, real puzzles, rewards. Some for two.
- Big waterfalls, canyons, a canyon bridge.
- Own bikes, cars, animals, customisation and games.
Each new thing in stages: land and safari, river, pyramid.
Dalmalio plates: sea blue with white.

# How countries load (js/lands.js)
At the start the game works out the light things for every country: roads, plots, place names, borders. That is sums and short lists, always in
the same order, so everybody in a co-op game gets the same positions and the same numbers. The heavy things (meshes, rooms, animals, whole scripts) are
built a few milliseconds a frame once you're within 7.5 km of the country; its scripts are fetched from 10.5 km. A mate over there fetches them too.
Riding up to a border, the barrier stays down until the country behind it is ready. Set down there any other way (U, the train, the hotel, a saved
home), you see a short cover with its flag until it is. Nothing needs doing for a new way of arriving: updateLands() looks at where you are.
Nothing is taken down again but road surfaces, tiles and spare sounds, which come and go with distance everywhere.

## Adding one
1. Make js/dalmalio.js and put it in index.html after js/am/norvale.js and before js/am/net.js; raise `tot=` by one. Keep it light: no meshes, no
   canvases, no rnd() (the shared dice: one more throw moves things in Aldmoor. Use mulberry(some number) instead). It calls addLand({...}); every
   field is listed at the top of js/lands.js. Only k, name, the box, raw and colour are needed.
2. The box is in metres and lies wholly outside x 0 to 30000: Dalmalio from x 30000 up, Tortanya from x 0 down. North is minus z. Don't change the
   box once people have houses there.
3. roads(): landRoad(name, class, [[km east, km north], ...], {land, lim}). The M1 and the A2 already run about 1 km past the fence, so begin at the
   last point of the road that's there (look it up in ROADS, by its end, not by its name alone: there are several stretches of A2). Its height is
   matched for you. Push your PLACES first, with land set, so that streets get their speed limit.
4. plots(): addShell, addDepot and so on, as in js/nvtown.js. They come after every plot that exists, which is what keeps the old ones in place.
5. The heavy scripts go in `files`, not in index.html. They run in that order, in the same shared scope, so top-level names must still be unique
   across the game. Whatever the rest of the game calls before they've come needs a stand-in in `stubs`. Fetched files count towards the 512 file limit.
6. In those, soon({land:'dalmalio'}, fn) for the whole country and soon({x, z}, fn) for one place. Make fn a function* with a yield between parts
   for anything over about 10 ms. Its far hills go in the light script instead, as
   soon({far:'dalmalio'},()=>landFar(LANDS.dalmalio)): they show on the horizon from 27 km, long before the rest is wanted.
7. Rooms: build the shell at once and what's in it with roomLater (js/buildings.js). Whatever has a number that co-op sends (doors, curtains, homes)
   needs a number of its own that doesn't depend on what has been built: homes in Norvale do that with nvFinish and `nh`.
8. The border: the posts are there. Without `open` anyone may cross. With open(){return ...} and closed:'"what the officer says"' you decide. For a desk
   with an officer and papers, as at Varnholt, look at js/border.js and js/visa.js. GPS, jobs and U all ask the same open().
9. plate gives its cars their colours. Money is pounds everywhere, so there is nothing to declare for it. A country with its own would be new work.
10. On the map its name and ground colour come by themselves. The old TORTANYA and DALMALIO labels at the edge step aside for it.

## Before it goes out
- Nothing that existed may have moved: compare ROADS, LOCS, BLDS, SHELL_REQ and HOMES with and without the new script. The old list must be the
  beginning of the new one.
- `await landsAll()` in the console builds everything at once, for errors and for counting. Duplicate-name check over all scripts, fetched ones too.
- Arrive by road at full speed, by U to a mate, by Stuck?, from a saved home there; once with the network slowed to 5 KB/s and once with a file
  missing (it asks again, and says so).
- Two riders, one on each side, then together.
- LWT.longest is the longest slice in ms since the start. Under 25 is good.

# Dalmalio, as built
js/am/dalmalio.js (light: land, coast, roads, plots) and, fetched: js/dmland.js (banks, parapets, tunnels, galleries, viaducts, plants, fields, sea
depth, cicadas), js/dmtown.js (houses and the kit DMK), js/dmsquare.js (piazza, bell tower, castle, chapels), js/dmcoast.js (harbour, boats,
lighthouse, Monte Fumo), js/dmsigns.js (signs, border, roundabouts, shop fronts). To add a script put it in `files` in addLand, after those.
- DMSITES has the level ground kept clear for later: {x,z,y,hw,hd}. Building over one: dmGround(x,z) is its height, and nothing grows on it.
- A plot in a town: DMBLD, laid by dmPlots(). Add yours at the end of dmPlots() and nobody's house moves.
- A street narrower than a street: class 'paved'. dmBldAt(x,z) gives the houses near a spot, dmEdge(x,z) metres to the nearest road's edge.
- Never tint one InstancedMesh (setColorAt) that shares its material with an untinted one: three.js r128 throws, and the game stops.
- Things lying flat on something flat want dmMatO or at least 15 cm: the picture is drawn with a 16 bit depth buffer.

# Tortanya, as built
The land is done: docs/TORTANYA.md has its files, sites, river and roads. West of the border a country can have water of its own: water(x,z) in addLand.

# The laptop, and what a new country owes it
js/ltdesk.js (desks for shops and rooms), js/laptop.js (the laptop, sitting down, co-op, Kettle and its programs), js/ltweb.js (Magpie and its pages).
- Homes: a table built with HF.table or THF.table is found by itself, with the nearest chair. Any other: `b.laps=[[x,z,half w,half d,top y,kind,rot]]`
  on the builder (0 table, 1 round, 2 a laptop that's always there). If the wrong table is picked, say where in LTPICK.
- Hotels: a line at the END of LTINN, as its order is what co-op sends (homes go by HOMES in the same way: only ever add at the end).
- Games shop: ltBar(b,g,x,z,rot,n,o) puts n laptops with chairs along a wall. A builder that merges others must carry `seats` and `laps` over.
- Its Visit page comes from HALLINFO without being asked. LTVISIT in ltweb.js is for pictures and words of its own.
- LTNEWS in ltweb.js is the "What's new" list: newest first, [date, headline, text].
- A new phone app in APPS turns up on the laptop by itself, in a window. A new address is LTWEB['name.last']={title,fav,about,page(path,X)}.
  Pages are built with ltH and textContent, never innerHTML.
- Co-op key LT:[homes, hotels, typing and status, nudges]; the save is lm-lt.

# Altanuur, as built
docs/ALTANUUR.md has its files, places, roads and the Yunhai gate. It's the first country that doesn't touch Aldmoor: `inland:true` in addLand keeps its border on all four sides, and
posts between two such countries go in LBORDERS ({at, road, from, to, dir}). Its roads are laid after everybody else's. A script in two countries' `files` runs once.

# Yunhai, as built
docs/YUNHAI.md has its files, level sites, roads, building kit and visa, and the ten steps that let people start there. The only way in is across Altanuur.

## A country in the character maker
js/creator.js is the first thing a new player sees, and the registrar's mirror and citizenship desk as well. For somebody to be from a country: a line in NATS (the words, the hotel, names to suggest;
`ask:true` if it can only be had by asking at its own town hall), its key at the END of NATKEY, a line in NATCLERK and NATVISA, a picture (img/creator.jpg holds one of each, 1280 x 720, one under
the other; MKPICS says where), and at least three things only its people have, at the ENDS of NAT_CUTS, NAT_BEARDS and NAT_CAPS in js/natstyle.js, with `na` for whose they are. Nothing else to do: the row,
the wardrobe and co-op take them from there. Without a picture you see its flag.
A look is 16 numbers now: 13 glasses (SPECS), 14 build (BULKS), 15 the colour of the courier jacket (DYES).

## Picnic and rest areas
js/am/restland.js (always loaded: the list RSLIST, level ground, heights) and js/rests.js (what's there). A new one is a line at the END of RSLIST: key, name, country, road, a point on
the road, side, extras. It wants about 100 m of nearly level road with 30 m clear beside it. A new country also needs a line in RSC (colours and heading) and one in RSLAND (its own
shelter). Anything that puts posts or rails along roads by itself should skip a spot when RS.on(x,z) is true.

## The stationers
js/stationer.js: STN_ is one line a shop (where it stands, its name, who's in it, colours), stnFront has its outside. A country without one can sell notepads over any counter by a line in
NPSHOP (js/notepad.js). What's sold where is `land` in NPCOV and PENCILS, both only ever added to at the end.

## Hospitals and fainting
js/hospital.js (the buildings, one plan for all) and js/faint.js (when you faint, waking up, everything the nurses say), both always loaded. A new country wants a line in HSP_AT (where: 18 by 15 m, bikes to one side,
8.6 m back from the road), one in HSPSTY, a front in HSPFRONT, a board in HSPSIGN and its words in HSPSAY. Without one, whoever faints there goes to the nearest. HSPITS' order is sent to other riders, so only ever add at the end.
`faint(why)` can be called from anywhere (cold, hit, crash, fall) and says no by itself on rides, animals, boats, trains, shifts and races: a new kind of ride wants a word in fntOK. Co-op: FN, one number for half a minute, null otherwise.

## The big squares and the seasons
- js/am/squareland.js: where the six are (SQUARES), the level ground and paving heights. A new country's square is one line there, a plan in SQL and a colour set in SQC (js/squares.js), its own centrepiece in SQLAND, its midwinter in SQTREE and SQDO, a menu in SQMENU, and its words in SQNEWS (js/seasons.js).
- js/seasons.js: the calendar, by the real date in UTC. An event is one line in SEASONS; short ones go above the season they fall in. To look at another season: `SEA.test='spring'` in the console, or lm-season in localStorage.
- js/newyear.js and js/fireworks.js: 31 December and 1 January. A country's New Year is a line in NYS (colours, shells, picture, paper, words) and one in NYP if its square isn't laid out like the others. To see it: `SEA.at('2026-12-31T22:58')` in the console, `SEA.at()` to put the clock right.
- js/festival.js is the engine for a festival (procession, crowd, the thing on the stones, the rack), js/shooing.js is the one in February and js/opening.js the one in spring, js/midsummer.js the one in June, js/weighing.js in September and js/dimming.js in autumn. Another: a line in SEAEV with dress, FEST[dress] and SQDRESS[dress] in a file of its own, and words in SQNEWS. To see it: `SEA.at('2027-02-08T12:00')`.
- Snow in Varnholt goes by the real date too: FX.thaw (0 winter, 1 summer, from seaThaw in js/seasons.js) and thawAt() in js/geo.js, which is a circle round the town. A material that's painted snow a corner at a time wants thaw:true in its worldFX options. The lake stays frozen, and so do the higher villages.
- js/whatson.js: whatson.last and Maud's reminder, both read from js/seasons.js.
- What's on comes from the clock, so it isn't sent. What E does is: one number, state.SQ. Nothing is saved except that Maud's told you.
