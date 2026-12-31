# Before you call it finished

Michael and Rose find these in the first five minutes. Find them first. Look at pictures, from a rider's eye height, by day and by night; a number saying it's fine isn't a look.

## Any room
- Walk in through every door and out again, on foot, by the real controls (not by placing the walker inside). Every door opens, nothing stands in the doorway on either side, and there's room to turn round.
- Stand in the middle and look all the way round, then up and down. Then stand in each corner and look back. No strip of sky, no missing face, no wall that's only there from one side, no gap where wall meets ceiling, stairs or another wall.
- Walk along every wall and up and down the stairs, pushing into them. You never end up inside anything.
- Nothing stands in front of or hangs on a window or a door: fireplace, stove, shelves, pictures, wardrobe.
- Every made thing is whole: handles, legs, spouts, taps, backs. Turn round it. Nothing hovers, nothing sinks, nothing goes through anything else.
- Things that match in life match here: windows in one house, chairs round one table.
- Light: bright enough to see by at night, and nothing so bright it hurts, from inside as well as outside.
- Sounds belong to their room. Stand next door and listen for them (check the distance sums): a tap isn't heard through the house.
- E at everything: sit, lie, wash, cook. You face the sensible way, and the camera isn't inside your head or the furniture. What makes no sense there isn't offered (a laptop in a bath).

- For homes and hotels, first run `THREE_JS=/path/to/three.min.js node tools/check/rooms.cjs yunhai` (a minute or so, no browser). It walks every room and says what stands in a doorway or a window, which walls stop short of the roof or end in the air, what roof comes down into a room, what plants grow into one, and whose seats strangers may use. Then look anyway: it can't see.
- Then `node tools/check/seethrough.cjs yunhai` (same way): pots, lamps and ladles with no bottom, and surfaces you can see through from behind. A coat, a lampshade and a lantern are open at both ends in life too, and that's fine.

## Any building from outside
- All the way round, near and far, and from below looking up under the eaves. Walls reach the roof. No tree, grass or rock through a wall, a roof or a floor, in the garage as well.
- The road to it: where do cars go, and where do they turn? Strangers don't belong in a home, its garden or its tub.

## Land
- Grass, flowers, trees, rocks and fences sit on the ground they're drawn on, near bridges, cuttings and steps above all, and near and far versions of the ground agree.
- No holes in a hillside: look at mountains against the sky, at dusk, from the road.
- Nothing slides with you: stand still and turn, then ride a circle, and watch mist, cloud and water.

- The machine can find most of this first (tools/check, how to run each is at its top): `seams.cjs` holes between squares of ground, in every country; `steps.cjs` jumps in Yunhai's ground; `names.cjs` two things with one name, one of which takes the other's place; `paths.cjs` every road and path that floats, sinks, stops short or ends nowhere (45 seconds for the lot, so run it after touching any road); and `look.js`, in the running game: `CHK.skyRound()` sky through a hillside,
  `CHK.ground(x,z,R)` and `CHK.grass()` ground, grass and trees that don't meet, `await CHK.roads(['Y5'],300)` all of those along a road. Then look anyway.

## Signs
- `await CHK.signs('yunhai',.8)` (look.js) rides past every sign in a country and says which you can't see from your lane.
- Read every new sign from the saddle at the speed limit, from where a rider would need it. Nothing in front of it.

## Bikes and riders
- Eyes at the bars: can you read the gauges on every bike, sitting up and leaning? From behind: is the plate whole?

## Say what you didn't check
- List what you looked at and what you couldn't. "Not looked at" is useful. "Should be fine" isn't.

Shader mistakes are silent: whatever has one just isn't drawn. Open the game with ?shaders and they're written in the console. A material with a lot to hand over (people) has no room for more varyings: photoL:'bare' in js/photo.js.
