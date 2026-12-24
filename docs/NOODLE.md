# The Long Answer: the noodle bar in Lanshu
On the plot YUSITES.noodles (66625, -28317.5), Lantern Street, facing south. Hanlo runs it, a retired bridge inspector. Little Rusk takes what's left on the shelf.
- js/yu/yunoodjob.js, light, in index.html after js/dmwork.js: messages, phone, map badge, addJob id `noodle`. NDW is the place.
- js/yu/yunoodle.js, fetched last of Yunhai's files (landFiles): NDK, the food, building, work, customers. The shell goes into SHELLS in a yuLater of its own, after
  js/yutown.js has dressed the buildings it finds there; anything that comes after and walks SHELLS should leave out type `noodlebar`.
- It borrows from pizzeria.js (warm light, ticket cards, pay, doorstep) and barista.js (wk helpers).

## Playing it
Boards A and B: take dough, hold, pull past the first red line, hands together, again. 32, 64 or 128 strands. Past the second line or too jerky, and strands snap.
Pot (three baskets): 13 s thin, 19 s medium, 27 s thick. They float when they're nearly there. Click lifts, moving the mouse shakes the water off, E takes the basket.
Benches C and D: bowl, spoon of sauce, broth held to the red line, click the basket to tip them in, round and round for the nest, then the tubs. E picks it up (tied in a cloth if it's going out).
The bowl can be got ready while the noodles boil. Two riders: one pulls, one pours, or one each of everything.

## Changing it
- Dishes: ND_EASY, ND_MENU. What they say: ND_SAY, ND_ODD. Marks: ndJudge. Helpings: ND_WANT. Seconds in the pot: ND_NEED.
- Letters of toppings, sauces and broths travel in the co-op string (ndPack): never change what one means.
- Noodles are bent by the graphics card (ND_VS); ndRope(k) and ndHeap(k) are made once and shared by every view.
- Sounds wanted: tools/sounds/waiting-noodle.json. Until they're there ND_SND names the nearest thing the game has.
