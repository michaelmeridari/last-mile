# Isenhalm

The far north: ice, and one mountain. Reached only by La Cicogna from Dalmalio's airport (route `isn`, £10,000 a ticket, ten minutes; `bai` home, free). Like Tamarrakh it's `secret:true`: no map, no signal, nothing on the laptop, and its far sheet is only built within 12 km.

Box x 48000 to 62000, z -94000 to -80000. `isP(e,s)` turns kilometres east and south of its north west corner into the world.

| File | What's in it |
| --- | --- |
| `js/am/isenhalm.js` | Ground (`isRaw`, `ISF`), colours, `ISFINDS`, light, blizzards, `addLand`. Loaded with the page |
| `js/tmcamp.js` | Tent, pack (F), compass, cairns, notebook, fainting. Shared with Tamarrakh: `TMS.isn` and `TMS.tam`, `TMC` is wherever you are, `TMC.X` what's different |
| `js/tmkeep.js` | Keepsakes for both lands: `KEEPS`, the shelf in the tent, the list on the phone (Me), the sticker for all of them |
| `js/ispost.js` | The strip, Ingrid's (`ISGEAR`), the poles, the Last Hut, Per |
| `js/isclimb.js` | Snowshoes, axes, grip, screws, slides, warmth, skis, the bike in snow |
| `js/island.js` | Everything to see: the Kettle, La Gazza, the Ribs, the Blue Room, the Curtain, Station Nine, the Choir, the phone, camps, summit, floes, aurora, sea of cloud, rocks |
| `js/isbeasts.js` | Bear and cubs, seals, walruses, Thursday the fox, narwhals, ivory gulls |

## Going up

Strip, 4.8 km of poles (`ISPISTE`), the Last Hut at 122 m, then `ISUP`: red flags, Camp One, the Stair (60 m of ice), Camp Two at 800 m, Camp Three, the Face (110 m), Not Yet, the top at 1480 m. `ISRUN` is the way down on skis, blue flags, back to the hut.

`ISK` in js/isclimb.js has every number worth tweaking. A slope over 0.98 needs axes. Grip lasts a bit under a minute of climbing; E puts a screw in, which gives it back and is as far as you fall.

## Adding a find

A line at the end of `ISFINDS`, who hints at it in `ISXT.N` (js/tmcamp.js), and a keepsake in `KEEPS` by the same key.
