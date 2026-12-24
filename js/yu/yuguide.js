/* ================= The two history books, and the tours =================
   Fetched with Yunhai, after js/yu/yupalace.js (which builds the Quiet City's halls and the monastery, and says where the stops are: YPS).
   Everything about the past of either place is made up, and it's all HERE: the pages (YGB[p].pages), and the facts the guides are asked for (YGB[p].facts).
   They have to agree: every answer has to be in the pages, word for word (tools/yuguide_check.mjs looks). Change one, change the other.
     a page   [title, seal (0 none), text]. A line starting with | is a row of a table; an empty title carries on from the page before
     a fact   [stop, what a visitor would ask, what the guide says with {} where the answer goes, the answer, [four or more wrong ones]]
   Then: the book on its stand (YGBOOK), the panel you choose your words from (YGASK), the group and how it walks (YGT), the job (both places
   share YGJ), and the museum's own guides, who go round by the clock (YGN).
   Co-op: the tour is worked out from the shift's key (ygPlan), so both riders have the same stops, words and visitors. The one who keeps
   the shift's clock says who's fallen behind; each of you walks the visitors along for yourself. */
const YGB={
pal:{title:'A Short History of the Quiet City',sub:'for the use of guides',ed:'Eleventh edition, with the mistakes of the tenth taken out and put somewhere safe',pages:[
['How to use this book',4,`You are about to stand in front of strangers and be believed. Please don't waste it.
Say one thing at each stop, and let it be the true one. There is always something more exciting that didn't happen, and somebody in the group will have read this book as well.
Go at the pace of the slowest pair of shoes. Count them when you set off and count them again at every gate. The Quiet City has mislaid nine ambassadors, a brass band and a pony, and has had back all but the pony.
If you're asked something you don't know, say so, and say you'll find out. Nobody has ever complained about that.
Read it here, and leave it here. It's on a chain because the last one went home with a guide called Morrow, who says it's in the post.
Threll, at the office`],
['The rulers, in order',0,`Years are counted from the Lamp, which is explained overleaf. They were called Sovereign to their faces.
|Orren the Ferryman|1 to 29
|Sefa the Early, his daughter|29 to 53
|Tamber the Brief, her son|53, for forty days
|Quilla the Measurer, his sister|53 to 81
|Hobrel the Late, her son|81 to 104
|Nerrit the Tuneful, his niece|104 to 127
|Bexa and Dorro, her twins|127 to 150
|Vannick the Careful, Dorro's son|150 to 188
|Pell the Last, his grandchild|188 to 214
Visitors like to ask who was the best. The office's view is that they were all somebody's favourite, apart from Hobrel before lunch.`],
['The ferryman',7,`There was no palace here at first. There was a river, and two armies, one on each bank of the Manhe, and one ferry. Both sides hired it on the same morning.
The ferryman was Orren. He said he'd take nobody across until they had agreed who was going first. It took them eleven days. By then they had run out of food, borrowed his, and forgotten most of what they were cross about.
They needed somebody to be in charge whom both sides had met. There was only the one.
On his first night Orren hung a lamp on his boat, so that anybody with a complaint could find him. That was the night of the Lamp, and years are counted from it.
He ruled for twenty-nine years and never learned to ride a horse. He said a horse was a boat with opinions.`],
['Building it',9,`Orren chose the place because it was the only spot on the plain where he couldn't hear frogs. Building began in the year 6 and was finished in the year 19.
The architect was Tolla Marn, who until then had built nothing but granaries. It shows, if you know: the halls are dry, well aired, and very hard for a mouse to get into.
Marn had one rule, and wrote it on every drawing: no door may be heard. The hinges are of pear wood, and are waxed on the first of every month. There are people who do nothing else.
The walls aren't there to keep an enemy out. There wasn't one. They were built to keep out the sound of the market.
When it was finished Orren walked round it once, said it was very big, and slept on his boat.`],
['The Court of Arriving Twice',12,`Come in by the south gate and there's a long pool on either side of you, flat as a tray. They were Sefa's idea, and were dug in the year 33.
She had noticed that people coming to see her were nervous, and walked badly. So she gave them something to look at. In still water a visitor arrives twice: once the right way up, for the court, and once upside down, for themselves. "By the time they get to me," she wrote, "they've already met somebody."
The water is as deep as a forearm is long, and comes from the moat by a pipe of baked clay. There have never been any fish. Fish were tried for a week, and Sefa found that nobody looked at anything else.`],
['',0,`The pools are best known for the Ambassador of the Plateau, who came in the year 36. He had never seen so much roof, was looking up at it, and walked into the western pool to the knees. He carried on to the other end, got out, and delivered his speech.
Sefa took off her own shoes and heard him barefoot. It's still good manners in Yunhai, when a guest has wet feet, to take your shoes off too.
There are ducks. They're descended from the six that Tamber left behind him, and they come under the Office of Works. They have a budget. It's mostly bread.
The lanterns round the pools are lit from the far end towards the gate, so that the light comes to meet you.`],
['The Gate of Wiped Feet',15,`The second gate has a longer name in the old plans, but nobody has used it since Sefa put a mat down.
The rule was that everybody wiped their feet: ministers, generals, and Sefa herself. The mat was of lake rush, from Taowan, and a new one was laid every seventh day. There was a minister for it.
Look at the great doors. The studs are of brass, and there ought to be seventy-eight. There are seventy-seven. The carpenter, asked about it, said that he had left one out so the door would have something to look forward to. He was not asked again.`],
['',0,`There's a dent in the beam over the gate. It was made by the hat of General Hadd Omry in the year 61. The general had been told to duck, and had said that generals do not.
Omry served for thirty years and never fought a battle. It's the best record of any general in the history of Yunhai, and there's a street named after it.
The keeper of this gate for fifty-one years was Old Fenn. In all that time Fenn turned away one person, and it was the tax inspector. Quilla sent for Fenn, to complain. Fenn asked if she'd wiped her feet.
The brush by the door is a copy. The real one's at the office. It's worn down to the wood.`],
['The Court of the Long Pause',18,`This is the great court, and four thousand people can stand in it. They did, whenever a new ruler was shown to them, and it was so quiet that you could hear the new ruler swallow.
The court is named after Sefa's best-known law, the Long Pause. Anybody asked a question here had to take nine breaths before they answered it. Quarrels went down by half in the first month. So did speeches.
The law has never been taken off the books, and guides will find it useful.
The paving is laid seven stones deep. Marn did that because she'd been told that a clever enemy might tunnel in. There still wasn't one.`],
['',0,`The six bronze vats along the sides were kept full of water, in case of fire. There never was a fire. They've been used once, for soup, in the year 104, when it rained on Nerrit's coronation and somebody thought of the kitchens.
It was ginger and egg. The third vat on the left is said to smell of it still, on a warm day. It doesn't, but nobody minds if you try.
In the middle of the court one stone is darker than the rest. That's the Asking Stone. You stood on it to put your question, and if you couldn't put it before a stick of incense had burned down by the width of a thumb, you had to go home and think about what you meant.`],
['The Hall of the Long Pause',21,`The throne hall stands on three terraces, so as to be out of reach of floods. Orren was a river man and didn't trust it.
The throne was carved by Lunt Harrow from a single pear tree that had come down in a storm. It took him four years. Among the clouds on the back he hid a mouse, because he'd been told there were to be no mice.
It isn't comfortable. Sefa had the seat planed so that it slopes forward, by the thickness of a finger. She'd noticed that a ruler who's comfortable goes on for longer.
The screen behind it shows the peaks above the cloud. There are nine. There ought to be ten, but the painter ran out of blue.`],
['',0,`Beside the throne there's a plain three-legged stool. It's from Orren's ferry. He never sat on the throne: he stood next to it for a while, to be polite, and then went and got his stool. Every ruler after him has had to look at it.
Tamber the Brief ruled from here for forty days. He listened to everybody, agreed with all of them, and on the forty-first morning he left a note on the seat and went to Taowan to keep ducks. The note said: "It isn't you."
He kept ducks for another thirty-eight years. His sister visited every spring, and brought papers for him to sign. He never did.`],
['The Hall of Robes',24,`The robes were the business of Etta Quoll, Mistress of the Needle, who served three rulers and was frightened of none of them.
The royal colour is lamp yellow. It isn't saffron, whatever they tell you in the shop. It's onion skins: it takes four sacks to do one sleeve, and the kitchens made a great deal of onion soup.
Nerrit's coronation robe weighs nineteen kilos, most of it silver thread. She was asked afterwards how it had felt, to put on the weight of the state. She said it had felt like carrying a sheep.
Hobrel's robe has fourteen pockets. A clockmaker once found his own watch in one of them.`],
['',0,`Bexa and Dorro ruled on alternate days and had one robe between them. Quoll's pupils made it to turn inside out: blue for Bexa, and russet for Dorro. Once, in the year 134, it was put on half and half, and for that whole day nobody dared to ask for anything.
Vannick's robe is lined with quilted cotton, in case of draughts, and has a second lining in case of the first one.
The last thing in the hall is not a robe. It's a grey wool coat with a bag for change, and it belonged to Pell, the last of them. There's more about it at the end of this book. Leave it till last. People go quiet, and it's nice to let them.`],
['The Hall of Clocks',27,`Hobrel the Late did not like mornings. He was too polite to say so. Instead he had a word with the clockmaker, whose name was Jast Idrel.
From the year 83 until Hobrel died, every clock in the palace was two hours slow. The Sovereign rose at nine, by the clock, like anybody else. Outside the walls it was eleven, and the whole of Lanshu knew it, and nobody said a word. Ambassadors were told that it was the height of the walls.
It was put right on the morning after his funeral. The entire court was late for breakfast.`],
['',0,`Idrel's masterpiece is the water clock. A stream fills one cup at a time, and each cup, when it's full, tips the wheel on by one tooth. There are thirty-six cups. It loses a minute a year, and it's allowed to.
The duck clock was a present for Tamber, in his retirement. At noon the duck stands up, turns round, and sits down again. It was meant to lay an egg, but Idrel thought that was undignified, for both of them.
One clock goes backwards. It was a mistake by an apprentice. Vannick bought it, and kept it by his bed: he said it was the only one in the palace that ever gave him any time back.`],
['The Hall of Maps',30,`Quilla liked to know how big things were. She had the whole country measured by one person, Wix Tarrow, with a knotted rope and a mule. It took eleven years. The mule's name was Error, and it's written in the corner of every sheet, because Tarrow was fond of it.
The great map is drawn with the east at the top, because that's where the light comes from, and Quilla saw no reason to argue with it.
Tarrow marked the bridges in red, the inns in green, and the places where the dog was unfriendly with a small black cross. There are two hundred and six. You could still use it.`],
['',0,`In the lake on the great map there's an island that isn't there. It's a tea stain. It was copied faithfully on to every chart for sixty years, and two captains reported landing on it. It's called Saucer Island, and it still pays no tax.
In the year 70 Quilla sent a party to find the bottom of the cloud sea. They let down a rope four hundred metres long, with a bell on the end. When they pulled it up, there was a goat's bite in it, and the bell had gone.
The report is one line long, and hangs by the door: "There is a bottom. It has a goat."`],
['The Hall of Instruments',33,`Nerrit loved music more than anybody who has ever lived here, and it did not love her back. Her instrument was the ollin, which has two strings. She used both at once.
She played every evening after supper, from the year 104 on, and the court had to listen. It was then that the servants' corridor was dug. It comes out in the garden.
The orchestra had thirty players. By law they had to be exactly as good as the Sovereign. It took years of practice, and several of them never really got over it.`],
['',0,`She was cured by a kindness. In the year 119 the composer Ansa Reel gave her a lute with no strings, the most beautiful ever made. Nerrit played it every night for the rest of her life, and said it was the best thing she'd ever heard. The court agreed, and for once it was true.
Reel's best-known work is still played here each spring. It's called Piece for Closed Windows.
The stone chimes are older than the palace. There are sixteen, hung in two rows, and they're tuned by rubbing a little off. You can't put it back, so one of them is a bit high, and always will be.`],
['The Hall of Small Agreements',36,`Bexa and Dorro were twins, and their mother had forgotten to say who came first. So they took turns. Bexa had the odd days and Dorro had the even ones. When there were two odd days together, at the end of a month, Dorro got a pudding.
Each could undo whatever the other had done, and for the first year they did nothing else. Then they had this hall built in the middle, with a table in it, and met there at midnight, when it was nobody's day.
The table is round, and one leg's a little short. It rocks. You have to steady it with a hand each, and it's hard to shout at somebody while you're holding their table still.`],
['',0,`The great treaty of their time is the Peace of the Two Spoons, made with the town of Tingqiao in the year 139. The quarrel was over who owned the water in the canals. It was settled when Dorro pointed out that both sides had been stirring their tea with it.
The two spoons are in the case. One is silver, and one is wood, and the wooden one is the original. The silver one was stolen, returned, apologised for, and stolen again.
The clerk who wrote it all down was called Inch Farrow. In the margin of the treaty, in small letters, it says: "They're both tired. So am I."`],
['The Hall of Porcelain',39,`Vannick the Careful owned nine hundred pieces of porcelain, and drank out of a tin mug, in case.
The best of it is the rain glaze, which is the colour of the sky about ten minutes after it stops. The secret was lost for a century. It turned out to be the ash of tea stalks, and the potters of Taowan had known all along. Nobody had asked them.
Pick out the cracked bowl in the middle case. Vannick broke it himself, on the day he was given it, by being careful. He had it mended with gold and used it for his keys.`],
['',0,`This hall is also where the great scandal happened. In the year 163 it came out that the best pieces had been copied, and the real ones sold, by Minister Skell, who looked after the keys.
It wasn't a scholar who found out. It was the cook, Auntie Brole. She said that soup went cold in them too quickly.
Skell had got forty-one pieces out in a coffin, one at a time, at the funerals of an aunt. There had been forty-one funerals.
Vannick didn't believe in prisons. He sentenced Skell to nine years of washing up, by hand, in cold water, everything that was left.`],
['The Ommeral',42,`Every country has a beast. Ours is the Ommeral. It has the body of a carp, the legs of a heron, the face of an otter and a mane of cloud, and it lives in the cloud sea and eats noise. That's why it's so quiet in the mornings.
Nobody has ever seen it. It's thought to be very good at that.
It was first described in the year 48 by a bath attendant called Moll Tansy, who heard nothing, went to see what it was, and was gone for two days. She said that it had been very civil, and that it had asked her not to say more, and she didn't.`],
['',0,`The silk one in the hall is the last of the processional Ommerals. It took twenty-two people to carry: one for the head, one for each pair of legs, and the rest for the middle, which is the hard part.
It was last taken out in the year 188, for Pell, who was seven, and who asked it a question. The head said yes and the tail said no, and it's been in here ever since.
You're supposed to whisper something to it on your way out. It's said to eat the thing that you say. People tell it worries, mostly. Somebody once told it their bank number, and please don't let the group do that.`],
['The House of the Late Riser',45,`These were Hobrel's own rooms, and everybody's since. The bed has five mattresses and a ladder. He said that the higher he slept, the further the morning had to climb.
Nobody was allowed to wake him. There was an official instead, the Groom of the Discreet Cough. The first and best of them was Ambry Toll, who could cough in such a way that you thought you'd had the idea of getting up yourself.
The windows face west. Marn's plans had them facing east, and Hobrel had the whole house taken down and turned round, in the year 82. It's the only building in the palace that has ever moved.`],
['The kitchens',48,`Auntie Brole ran the kitchens for forty-four years, under two rulers, and never wrote down a recipe. When she retired she was asked for them. She said, "Taste it, and then do something about it."
The great stove has been alight since the year 21. It went out once, in the year 176, for about an hour, and the kitchens agreed among themselves to tell nobody. It's in this book because the boy who let it out grew up to write the first edition.
Vannick had three tasters, one after another, in case the first two were in it together. Not one of them was ever ill. All of them had to have new trousers.`],
['The schoolroom',51,`Eight children of the family learned to read here, and one of them learned to rule. The tutor was Sorrel Vane, who taught Pell from the age of seven, and who believed that anything worth knowing could be explained to a frog.
There was a frog. It sat on the front desk, in a bowl, and its name was Minister.
Pell's first law was made in this room, on the second day of the reign: no lessons when it snows. It snows in Lanshu about once in ten years. It was thought to be a sign of great restraint.
If you look under the third desk, there's a list of the kings of somewhere else, carved very small. Vane never found it.`],
['The garden',54,`The garden belongs to the gardener, whatever the plans say. The first was Dubb, who planted the crooked pine in the year 58. It was straight at the time. He leaned on it every day to eat his lunch, and it grew to suit him.
The big rock in the pond was brought from Long Mirror Lake. It would have broken any cart, so they waited until the plain flooded, and floated it, on forty pigskins. That took two years, most of it waiting.
The path has no straight piece longer than nine paces. Quilla measured it. She said that if you could see where you were going, you'd only hurry.`],
['',0,`The little pavilion by the water is called the Pavilion of the Unfinished Argument. Tolla Marn and Quilla used to sit there, when Marn was very old, and disagree about roofs. On the day that Marn died, Quilla had the pavilion's roof left as it was, two tiles short, so that Marn would still be right about it.
Nobody has ever put those tiles on, and nobody's to offer.
At the back is the servants' door, where the corridor comes out that was dug in Nerrit's day. It's still locked at eight each evening. The key is on a nail beside it. The nail is thought to be the oldest thing in the garden.`],
['The last of them',57,`Pell came to the throne at seven, and was good at it, and didn't like it. On a spring morning in the year 214 Pell unlocked the south gate, propped it open with a brick, and sat down beside it on a kitchen chair to see what would happen.
What happened was a noodle seller, who asked how much it was to go in. Pell thought about it for nine breaths and said, "One egg."
That was the first ticket. The Quiet City has been a museum ever since. Pell wore the grey coat and sold tickets at the gate for another thirty-one years, and was much happier, and a good deal better paid.
The brick is still there. Please mind it.`]],
facts:[
['pools','Whose idea were these pools?','These two pools were the idea of {}, who thought that nervous people walk badly.','Sefa',['Orren','Quilla','Tolla Marn','Nerrit']],
['pools','When were they dug?','The pools were dug in {}, a good while after the walls were up.','the year 33',['the year 13','the year 53','the year 61','the year 19']],
['pools','Are there any fish in it?','There are no fish. They were tried for {}, and nobody looked at anything else.','a week',['a year','an afternoon','a whole reign','two summers']],
['pools','Didn\'t somebody walk into one of these?','The Ambassador of the Plateau walked into the western pool, and Sefa {}.','took off her own shoes and heard him barefoot',['had the pool filled in, and then dug again','laughed, and was sorry for eleven years','went in after him, robe and all','sent for a towel, and then for a smaller ambassador'],'Sefa took off her own shoes and heard him barefoot'],
['pools','Whose ducks are those?','The ducks are descended from the six that {} left behind.','Tamber',['Orren','Dubb the gardener','Hobrel','the noodle seller']],
['pools','Which way do they light the lanterns?','The lanterns are lit from {}, so that the light comes to meet you.','the far end towards the gate',['the gate towards the far end','both ends towards the middle','the middle towards both ends']],
['gate','What was the mat made of?','Everybody wiped their feet here, on a mat made of {}.','lake rush, from Taowan',['mountain straw, from Chayun','split bamboo, from Tingqiao','old rope, from Orren\'s ferry','horsehair, from the plateau']],
['gate','How many studs are there in the doors?','Count the brass studs. There are {}, which is one fewer than there ought to be.','seventy-seven',['fifty-one','eighty-eight','sixty-three','ninety-nine']],
['gate','What did the carpenter say about it?','The carpenter said he\'d left a stud out so that {}.','the door would have something to look forward to',['the door could breathe in wet weather','there\'d be a place to hang his hat','nobody could call it finished and stop paying him','the mice would have a way to look in']],
['gate','How did that dent get there?','That dent in the beam was made by {}.','the hat of General Hadd Omry',['the head of a very tall ambassador','the end of Tolla Marn\'s ladder','the antlers of a present from the plateau','the pole of Orren\'s ferry']],
['gate','How many battles did the general win?','General Omry served for thirty years, and {}.','never fought a battle',['won three battles, all by letter','lost the only battle he turned up to','fought one battle, against the frogs']],
['gate','Did they ever turn anybody away?','Old Fenn kept this gate for fifty-one years and turned away one person: {}.','the tax inspector',['General Omry','the Sovereign\'s mother-in-law','a man selling bells','the Ambassador of the Plateau']],
['court','What\'s the Long Pause?','By Sefa\'s law, anybody asked a question here had to take {} before they answered.','nine breaths',['three breaths','a turn round the court','eleven paces','a cup of tea']],
['court','How many people fit in here?','When a new ruler was shown to the people, {} of them stood in this court.','four thousand',['nine hundred','eleven thousand','forty thousand','six hundred']],
['court','What are the big bronze vats for?','The vats were for putting out fires, and they\'ve been used once: for {}.','soup',['a bath','goldfish','a wedding','hiding a minister']],
['court','What sort of soup?','It rained on Nerrit\'s coronation, so the vats were filled with soup. It was {}.','ginger and egg',['onion','fish and pepper','chicken and lotus','turnip'],'It was ginger and egg'],
['court','Why is that stone darker?','That dark stone is the Asking Stone. {}','You stood on it to put your question',['The architect is buried under it','The first lamp was spilled on it','It came from the bottom of the cloud sea','It marks where the ferry was tied up']],
['court','How deep does the paving go?','The paving under you is laid {}, in case of a tunnel. Nobody ever dug one.','seven stones deep',['three stones deep','one stone deep, whatever they tell you','twenty stones deep','eleven stones deep']],
['throne','Who carved the throne?','The throne was carved by {}, from a single tree that came down in a storm.','Lunt Harrow',['Tolla Marn','Jast Idrel','Inch Farrow','Wix Tarrow']],
['throne','What sort of wood is it?','The whole throne was carved out of {}, and it took four years.','a single pear tree',['a single walnut tree','a single plum tree','a single crooked pine','a single mulberry tree']],
['throne','Is there something hidden in the carving?','If you look among the clouds on the back, the carver hid {} there.','a mouse',['a frog','a duck','his own face','a spoon']],
['throne','Is it comfortable?','It isn\'t comfortable. The seat {}, so that nobody would go on for too long.','slopes forward',['slopes backward','is a hand too narrow','has a stud left in it','rocks from side to side']],
['throne','What\'s that old stool doing here?','That stool beside the throne came from {}.','Orren\'s ferry',['the kitchens','Tamber\'s duck pond','the schoolroom','Tolla Marn\'s workshop']],
['throne','Who had the shortest reign?','The shortest reign was Tamber\'s. He was here for {}, and then he went to keep ducks.','forty days',['nine days','one winter','a hundred days','three years less a week']],
['throne','What did his note say?','Tamber left a note on the seat of the throne. It said: "{}"','It isn\'t you.',['Back soon.','Ask my sister.','Mind the ducks.','The seat slopes.']],
['robes','Who made all these?','The robes were in the care of {}, who served three rulers and feared none.','Etta Quoll',['Moll Tansy','Auntie Brole','Ansa Reel','Sorrel Vane']],
['robes','What\'s the yellow made from?','That\'s lamp yellow, the royal colour, and it\'s dyed with {}.','onion skins',['saffron','egg yolk','marigolds','ginger root']],
['robes','How heavy is the silver one?','Nerrit\'s coronation robe weighs {}, and most of that is silver thread.','nineteen kilos',['nine kilos','thirty-one kilos','forty kilos','six kilos']],
['robes','What did it feel like to wear?','Nerrit was asked how the robe had felt. She said it was like {}.','carrying a sheep',['standing in the rain','being hugged by a minister','wearing a small house','losing an argument']],
['robes','How many pockets has that one got?','Hobrel\'s robe has {} pockets, and a clockmaker\'s watch was once found in one.','fourteen',['two','nine','twenty-two','thirty-six']],
['robes','Why does this one have two sides?','The twins\' robe turns inside out: {}.','blue for Bexa, and russet for Dorro',['russet for Bexa, and blue for Dorro','green for Bexa, and yellow for Dorro','blue for treaties, and russet for dinner','grey for Bexa, and silver for Dorro']],
['clocks','Who was the clockmaker?','Nearly everything ticking in here was made by {}.','Jast Idrel',['Lunt Harrow','Ambry Toll','Hadd Omry','Inch Farrow']],
['clocks','Is it true the clocks were wrong?','For Hobrel\'s sake, every clock in the palace was {}.','two hours slow',['one hour fast','six hours slow','half an hour slow','stopped until lunch']],
['clocks','What did they tell the ambassadors?','Visiting ambassadors who asked about the time were told that it was {}.','the height of the walls',['the damp from the moat','a local custom','the fault of the cloud','a different sort of hour']],
['clocks','How does the water clock work?','The water clock tips one cup at a time. It has {} of them.','thirty-six cups',['twelve cups','twenty-four cups','sixty cups','nine cups']],
['clocks','What does the duck do?','At noon the duck {}.','stands up, turns round, and sits down again',['lays a small brass egg','bows to each corner of the room','quacks once for every hour','puts its head under its wing'],],
['clocks','Why does that one go backwards?','The clock that goes backwards was {}.','a mistake by an apprentice',['a joke on Hobrel','a present from Tingqiao','ordered by Quilla, to check the others','made for a left-handed minister']],
['clocks','Who wanted a clock like that?','The backwards clock was bought by {}, who kept it by his bed.','Vannick',['Hobrel','Tamber','General Omry','Dorro']],
['maps','Who measured it all?','The whole country was measured by one person, {}, and a mule.','Wix Tarrow',['Inch Farrow','Hadd Omry','Quilla herself','Tolla Marn']],
['maps','What was the mule called?','The mule\'s name is in the corner of every sheet. It was called {}.','Error',['Minister','Saucer','Inch','Patience']],
['maps','How long did the measuring take?','Measuring it all took {}, and a great deal of knotted rope.','eleven years',['four years','two years, most of it waiting','thirty-eight years','nine months']],
['maps','Why is it sideways?','The great map has {} at the top.','the east',['the south','the palace','the west','the cloud sea']],
['maps','What\'s that island?','That island in the lake isn\'t there. It\'s {}.','a tea stain',['a fold in the paper','a dead beetle','a joke by the engraver','a place Quilla wished for']],
['maps','Did they ever find the bottom of the cloud?','They let a rope down into the cloud with a bell on it, and it came up with {}.','a goat\'s bite in it',['a knot nobody had tied','a polite note on it','a fish on the end','the bell upside down']],
['music','What did she play?','Nerrit\'s own instrument was the ollin, which has {}.','two strings',['no strings','nine strings','one string and a bell','sixteen strings']],
['music','How good was the orchestra?','The orchestra had thirty players, who by law had to be {}.','exactly as good as the Sovereign',['a little worse than the Sovereign','out of sight behind a screen','paid by the note','silent until she had finished']],
['music','How did they get her to stop?','She was cured in the year 119, by the gift of {}.','a lute with no strings',['a drum with no skin','a very long holiday','a pair of deaf cats','a flute filled with wax']],
['music','Who gave it to her?','The gift that cured her was from {}, the composer.','Ansa Reel',['Etta Quoll','Moll Tansy','Sorrel Vane','Ambry Toll']],
['music','Did the composer write anything we\'d know?','The best-known work by the court composer is called {}.','Piece for Closed Windows',['Supper in Two Strings','The Long Corridor','Song for a Patient Cat','March of the Thirty']],
['music','What are the stone ones?','There are {} stone chimes, and one of them is a bit high, and always will be.','sixteen',['nine','twelve','thirty','seventy-seven']],
['agree','How did the twins decide who was in charge?','The twins took turns. {}, which worked, after a year.','Bexa had the odd days and Dorro had the even ones',['Dorro had the odd days and Bexa had the even ones','Bexa had the mornings and Dorro had the evenings','Bexa had the summers and Dorro had the winters','They threw a spoon for it every morning']],
['agree','When did they meet in here?','They met in this hall {}, when it was nobody\'s day.','at midnight',['at noon','at breakfast','on the first of the month','whenever it rained']],
['agree','What\'s wrong with the table?','This table rocks. {}, and you have to steady it between you.','one leg\'s a little short',['The floor slopes towards the garden','It was made on a boat','Dorro sat on it, in the year 128','The wood was cut too green']],
['agree','What was the big treaty?','The great treaty made at this table is called {}.','the Peace of the Two Spoons',['the Peace of the Long Table','the Treaty of the Odd Day','the Truce of the Teapot','the Peace of the Half Robe']],
['agree','What was the quarrel about?','The quarrel with Tingqiao was over {}.','who owned the water in the canals',['who should sweep the bridges','the price of ducks','a boat that had been borrowed','whose lanterns were redder']],
['agree','Which spoon\'s the real one?','There are two spoons in the case, and the original is {}.','the wooden one',['the silver one','neither of them','the smaller one']],
['china','How much of it did he have?','Vannick owned nine hundred pieces of porcelain, and drank out of {}.','a tin mug',['a wooden bowl','his hands','the same cracked cup','a hollow gourd']],
['china','What\'s the secret of that blue?','The secret of the rain glaze turned out to be {}.','the ash of tea stalks',['powdered river pearl','ground heron shell','the smoke of pear wood','a spoonful of moat water']],
['china','Who broke that bowl?','The bowl that\'s mended with gold was broken by {}.','Vannick',['a duck','Minister Skell','Auntie Brole','an earthquake, in the year 163'],'Vannick broke it himself'],
['china','Who found out about the copies?','The copies were found out by {}, because the soup went cold.','the cook',['the third taster','a scholar from Taowan','the clockmaker','the Ambassador of the Plateau']],
['china','How did they get them out?','The Minister got the real pieces out one at a time, {}.','in a coffin',['in a loaf of bread','under a hat','down the servants\' corridor','by raft, at night']],
['china','What happened to the Minister?','Minister Skell was sentenced to {}.','nine years of washing up',['nine years of making pots','a winter on Saucer Island','forty-one funerals','a lifetime of guided tours']],
['beast','What does it eat?','The Ommeral lives in the cloud sea, and what it eats is {}.','noise',['fog','bells','goats','secrets'],'eats noise'],
['beast','What\'s it made of, then?','It has the body of a carp, {}, the face of an otter and a mane of cloud.','the legs of a heron',['the legs of a goat','the wings of a heron','the feet of a duck','the horns of an ox']],
['beast','Who saw it first?','It was first described by {}, who heard nothing, and went to see what it was.','a bath attendant called Moll Tansy',['a gardener called Dubb','a ferryman called Orren','a mapmaker called Wix Tarrow','a gatekeeper called Old Fenn']],
['beast','How many people did it take to carry?','The silk one took {} to carry, and the middle is the hard part.','twenty-two people',['nine people','thirty people','twelve people and a mule','forty-one people']],
['beast','When was it last taken out?','It was last carried in procession for {}.','Pell',['Vannick','Nerrit','the twins','Hobrel'],'It was last taken out in the year 188, for Pell'],
['beast','Why did they stop?','It was put away because {}.','the head said yes and the tail said no',['the mane caught fire on a lantern','it wouldn\'t go through the gate','somebody heard it sneeze','the middle went on strike']],
['bed','Why\'s the bed so high?','The bed has {} and a ladder, so the morning would have further to climb.','five mattresses',['nine mattresses','three mattresses','fourteen mattresses','one mattress, on bricks']],
['bed','Who had to wake him up?','Nobody woke him. There was an official for it, called {}.','the Groom of the Discreet Cough',['the Keeper of the Second Curtain','the Minister of the Snooze','the Usher of the Warm Slipper','the Lady of the Late Tray']],
['bed','Who was the best at it?','The first and best of those officials was {}.','Ambry Toll',['Inch Farrow','Old Fenn','Jast Idrel','Sorrel Vane']],
['bed','Which way do the windows look?','The windows face {}. He had the whole house turned round to do it.','west',['north','east','straight up','the kitchens']],
['cook','Who was in charge in here?','The kitchens were run for {} by Auntie Brole.','forty-four years',['nine years','thirty-one years','sixty years','fifty-one years']],
['cook','Did she leave any recipes?','When she was asked for her recipes, Auntie Brole said: "{}"','Taste it, and then do something about it.',['More ginger. Now go away.','They\'re behind the stove. Nobody looks.','If you have to ask, make toast.','Watch the pot, not me.']],
['cook','Has the stove ever gone out?','The stove\'s been alight since the year 21. It has gone out {}.','once',['twice','never','every time it snows','nine times, all of them secret'],'It went out once'],
['cook','Why did he need so many tasters?','Vannick kept {}, one after another, in case of a plot.','three tasters',['two tasters','nine tasters','one taster and a duck','five tasters and a doctor']],
['school','Who taught them?','The tutor in this room was {}, who could explain anything to a frog.','Sorrel Vane',['Ansa Reel','Etta Quoll','Moll Tansy','Lunt Harrow']],
['school','What was the frog\'s name?','There really was a frog. It sat on the front desk, and its name was {}.','Minister',['Sovereign','Error','General','Skell']],
['school','What was the first law Pell made?','Pell\'s first law was made in here, at the age of seven: {}.','no lessons when it snows',['no lessons before breakfast','pudding on even days','frogs may vote','everybody goes home at noon']],
['school','What\'s carved under the desk?','Under the third desk, very small, somebody carved {}.','a list of the kings of somewhere else',['the word "help" in nine languages','a very good portrait of the tutor','the answers to the arithmetic','a map of the way out']],
['garden','Why\'s that pine crooked?','The pine was straight when it was planted. It\'s crooked because {}.','the gardener leaned on it every day',['Quilla had it measured too often','it was planted upside down','the rock was floated into it','the wind was let in by mistake'],'He leaned on it every day'],
['garden','How did they get that rock in here?','They brought the rock here by {}.','waiting until the plain flooded, and floating it',['rolling it on forty logs, in the snow','breaking it up, and gluing it together','asking four thousand people to push','building the garden round it'],'they waited until the plain flooded, and floated it'],
['garden','Why does the path wind so much?','The path has no straight piece longer than {}.','nine paces',['three paces','a mule and a cart','twenty paces','a forearm']],
['garden','What\'s that little pavilion?','That\'s the Pavilion of {}.','the Unfinished Argument',['the Second Opinion','the Last Word','the Patient Architect','the Two Chairs']],
['garden','Why is there a hole in the roof?','The pavilion\'s roof is two tiles short, so that {}.','Marn would still be right about it',['the rain could join in','a heron could get out','the moon could be measured','Dubb would have something to do']],
['garden','What was the price of the first ticket?','The first ticket to the Quiet City was sold by Pell, for {}.','one egg',['one spoon','nine breaths','a bowl of noodles','a brick'],'"One egg."'],
['garden','What became of the last one?','After the gate was opened, Pell {}.','sold tickets at the gate for another thirty-one years',['went to Taowan to keep ducks','moved to a house beside the market','became a very good noodle seller','was gardener here until the end']]]},
mon:{title:'The Slow Bell',sub:'a short book, for those who have to talk',ed:'Second edition. The first had an adjective in it',pages:[
['Before you begin',27,`You have been asked to speak in a place that would rather you didn't. Don't worry. We're used to the wind.
Say what is here. Then stop. If they want more, they'll ask, and if they don't, they have understood.
Walk slowly. People arrive at the top of four hundred steps with nothing left, and it's a good time to give them something small.
If somebody asks a thing you don't know, tell them so. We've built most of this on not knowing.
Quenna, abbess, for the time being`],
['The one who stopped shouting',30,`The first of us was Marrit Soll. She was the market crier in Lanshu, and she had the loudest voice in the country. In the year 40 she lost it, on a cold morning, in the middle of the price of fish.
She waited for it to come back. After a month she noticed that she wasn't waiting any more.
She walked uphill until she couldn't hear anything that she used to shout about, and that was here. Eleven others followed her. Nobody had asked them to. She'd have said so, but she couldn't.
Her voice did come back, in the end. She said one thing with it, and that was "Mind the step."`],
['The stair',33,`The stair was cut by the first twelve, and it took them seven years. They worked from the top down, because Marrit wanted to be sure that anybody who began it could finish.
There are four hundred steps, and there's a landing at every fifty. The landings are for the view. If you're out of breath, that's also the view.
The gatehouse has no gate in it. There was one. It was lent to a farmer in the year 72, for a week, and he's looking after it very well.
There is one rule at the gate. You leave behind whatever you were about to say. People come back for it, sometimes. It's usually still there. It's usually smaller.`],
['The bell',36,`The bell was cast in Taowan in the year 47, and weighs as much as nine oxen. It was pulled up the stair by sixty people, and it took them nineteen days. They were asked what they wanted for it. They wanted to hear it.
It's called the Slow Bell because of what happened next. Marrit struck it, and nobody heard a thing. Then, when they had all begun to be sorry for her, it rang. It has a great deal of bronze to get through, and it won't be hurried.
It is struck seven times at dusk. The seventh is the quiet one. You're supposed to listen to it for as long as it takes.`],
['',0,`There's a crack in the lip of the bell, as long as a hand. It's been there since the first winter. The founder offered to melt it and make another. Marrit wrote on a slate: "Then what would we do with this one?"
The beam it's struck with is a ship's mast, from a ship that never sailed. It hangs on two ropes, and the ropes are changed by whoever has been here for the shortest time.
You can hear the bell in Lanshu, if the wind's from the north and nobody's selling anything.`],
['The drum',39,`The bell opens the evening and the drum closes it. After the drum, nobody speaks until the morning. There is one word that's allowed, and it's "Mind."
The drum is hollowed from one trunk of camphor wood, and has a skin at one end only. The other end is open, so that what goes in can come out.
In the year 97 the snow melted in one night, and the lower landings were under water. Three people and a goat came up to us in the drum. It floats very well. The goat stayed for eleven years.
It's always beaten by the youngest. At the moment that's Ulla, who is seventy-four.`],
['The court',42,`The court is swept every morning before it's light. The sweeper goes from the edge to the middle, and everybody takes a turn, in the order they arrived.
One leaf is left. It's always the last one. The second abbot, Orlo Penn, was found standing over it one morning with his broom, and he said that it seemed to have chosen its place.
The lines in the gravel are drawn with a rake made of plum wood. They don't mean anything. Scholars have come a long way to be told so, and gone home and written books.
The tree in the middle was a walking stick. Marrit put it down when she got here, and didn't need it again.`],
['The Hall of Enough',45,`There's one table in it, and a floor. In the year 171 the Sovereign Vannick sent us a lamp of solid gold, with forty bearers and a letter. The abbess of the day was Hesper Lyle. She fed the forty bearers, thanked them, and sent it back with a note. The note said: "We have enough."
He sent it again, with a bigger letter. She sent it back with the same note.
The third time he brought it himself. He sat down in here for an afternoon, and went home without a word, and left the lamp outside the gatehouse. The farmer has it now. It's in with his hens. They lay very well.`],
['Tea',48,`The tea is from the slope under the west wall. There are thirty bushes, and we make as much as they give us, and then we stop.
You never pour your own. You pour for the person on your left, and you trust to the person on your right.
There are three cups. The first is for the thirst, and the second is for the company. The third means goodbye, and nobody has ever been asked to leave in any other way. If you're brought the third cup and aren't ready to go, it's all right to drink it slowly. One man took two years.
The kettle has a dent in it. It's how you tell which way is front.`],
['The Room of Unsent Letters',51,`People write letters that they can't send. They always have. In the year 88 somebody left one on the gate, addressed to a brother they had quarrelled with, and Orlo Penn put it on a shelf, because it had to go somewhere.
There are eleven thousand of them now. We have never opened one. We dust them. They're kept in the order they came, and not by name, because we'd have to read the names.
In the year 131 a man came up the stair, very old, and asked if there might be one for him. We said that we couldn't know. He sat with them until dark, and said thank you, and went down. We think about him a good deal.`],
['The edge',54,`The bench on the north side looks at nothing. It's the best view we have. In the early morning there's only the top of the cloud, and it goes as far as you do.
On a clear day you can count five peaks. There's a sixth, and it's shy.
There was a rail put up in the year 60, after Brother Aldous walked backwards to admire the roof. He was quite all right. He landed in the tea.
The cat's name is the Deputy. There has always been a cat, and it has always been the Deputy, and nobody has ever found out whose. It goes round at night and checks that everything's shut. Nothing is ever shut.`]],
facts:[
['mgate','Who started this place?','The first of us was Marrit Soll, who had been {}.','the market crier in Lanshu',['a bell founder in Taowan','a general of the plateau','the Sovereign\'s music teacher','a ferryman on the Manhe']],
['mgate','Why did she come up here?','She had the loudest voice in the country, and in the year 40 she {}.','lost it, on a cold morning, in the middle of the price of fish',['quarrelled with her brother, and wouldn\'t write','lost a bet with an abbot about the view','heard the bell, and followed it uphill','was told by a doctor to try the stairs'],'she lost it, on a cold morning, in the middle of the price of fish'],
['mgate','What did she say when it came back?','When Marrit\'s voice came back she used it once. She said: "{}"','Mind the step.',['We have enough.','Who has the cat?','Pass the tea.','That was the bell.']],
['mgate','How long did the stair take?','The first twelve cut the stair in {}, and they did it from the top down.','seven years',['nineteen days','eleven years','forty years','one very long winter'],'it took them seven years'],
['mgate','Where\'s the gate?','There\'s no gate in the gatehouse. It was {}.','lent to a farmer',['burned, in the great snow','never finished','swapped for the bell','carried off by the flood']],
['mbell','How did they get it up here?','The bell was pulled up the stair by {}, in nineteen days.','sixty people',['nine oxen','eleven people','forty bearers','three people and a goat']],
['mbell','Where was it made?','The bell was cast in {}, in the year 47.','Taowan',['Lanshu','Chayun','Tingqiao','this court']],
['mbell','Why is it called the Slow Bell?','It\'s called the Slow Bell because, when it was first struck, {}.','nobody heard a thing until they\'d begun to be sorry for her',['they had to send down the hill for a longer beam','it went on ringing until the end of the month','everybody had got tired of waiting, and gone to bed','it rang a day late, in the middle of breakfast'],'nobody heard a thing. Then, when they had all begun to be sorry for her, it rang'],
['mbell','When do they ring it?','It\'s struck {} at dusk, and the last one is the quiet one.','seven times',['nine times','three times','twelve times','once']],
['mbell','Did you know it\'s cracked?','The bell has been cracked since the first winter. When they offered to melt it, Marrit wrote: "{}"','Then what would we do with this one?',['It is only a bell with a door in it.','So am I.','We have enough bells.','Leave it. It is thinking.']],
['mbell','What do they hit it with?','The beam that strikes it is {}.','a ship\'s mast, from a ship that never sailed',['a roof beam, from the first hall','a ferry pole, from the Manhe','the trunk of a pear tree','the axle of an ox cart']],
['mdrum','What can you say after the drum?','After the drum nobody speaks until morning, except for one word: "{}"','Mind.',['Tea.','Sorry.','Goodnight.','Cat.']],
['mdrum','What\'s it made of?','The drum is hollowed from one trunk of {}.','camphor wood',['plum wood','pear wood','pine','lake cedar']],
['mdrum','Has it ever been used for anything else?','In the year 97 the drum was used as {}.','a boat',['a hen house','a bath','a bed for a Sovereign','a pot, for soup'],'Three people and a goat came up to us in the drum'],
['mdrum','Who gets to play it?','The drum is always beaten by {}.','the youngest',['the oldest','the abbess','whoever is nearest','whoever talked last']],
['mcourt','Which way do they sweep?','The court is swept before it\'s light, {}.','from the edge to the middle',['from the middle to the edge','from the gate to the hall','in one long line that never crosses','from east to west, after the sun']],
['mcourt','You\'ve missed one.','They haven\'t missed it. {} is left where it is, every morning.','The last leaf',['The first leaf','The reddest leaf','A leaf for each of the first twelve','Whatever the cat is sitting on'],'One leaf is left. It\'s always the last one'],
['mcourt','What do the lines mean?','Scholars have come a long way to ask about the lines in the gravel. {}','They don\'t mean anything',['They\'re the peaks, seen from above','They\'re the river, before it was moved','They\'re the first twelve names','They\'re a letter that was never sent']],
['mcourt','How old\'s the tree?','The tree in the middle began as {}.','a walking stick',['a broom handle','a tea bush','a bell rope','a stake for a goat'],'The tree in the middle was a walking stick'],
['mhall','Why\'s it so empty?','A Sovereign once sent a gold lamp for this hall. It went back with a note that said: "{}"','We have enough.',['We have a lamp.','Too bright.','Please send tea.','Mind the step.']],
['mhall','Which Sovereign was that?','The lamp was sent by {}, and the third time he brought it himself.','Vannick',['Hobrel','Orren','Tamber','Pell'],'the Sovereign Vannick'],
['mhall','Where\'s the lamp now?','The gold lamp ended up {}.','in with his hens',['at the bottom of the lake','in the Quiet City','melted into the bell','on the shelf with the letters'],'It\'s in with his hens'],
['mtea','Why won\'t they let me pour?','You never pour your own here. You pour for {}.','the person on your left',['the person on your right','the oldest in the room','the person you like least','whoever came last']],
['mtea','What\'s the third cup for?','The first cup\'s for thirst and the second\'s for company. The third {}.','means goodbye',['is for the cat','is for whoever isn\'t here','is for luck','means you\'re staying']],
['mtea','How much of it do they make?','The tea comes from {}, under the west wall.','thirty bushes',['nine bushes','four hundred bushes','one very old bush','eleven bushes']],
['mlet','What are all these?','These are letters people couldn\'t send. There are {}.','eleven thousand of them',['four hundred of them','nine hundred of them','a million of them','eighty-eight of them']],
['mlet','Has anybody read them?','In all this time {}.','we have never opened one',['only the abbess has read them','we\'ve opened one, by mistake','we\'ve answered nine of them','we read them aloud at midwinter'],'We have never opened one'],
['mlet','How do you find one?','The letters are kept {}.','in the order they came',['by name','by how sad they feel','by the colour of the ink','by the town they\'re from']],
['medge','How many peaks is that?','On a clear day you can count {} from this bench, and there\'s one more that\'s shy.','five peaks',['nine peaks','three peaks','seven peaks','twelve peaks']],
['medge','Has anybody ever fallen off?','The rail was put up after Brother Aldous walked backwards off the edge, and landed in {}.','the tea',['the snow','the drum','a farmer\'s cart','the third landing']],
['medge','Whose cat is that?','The cat is called {}, and nobody has ever found out whose it is.','the Deputy',['the Abbot','the Minister','Mind','the Second Cup']]]}};
/* what's in the index at the back: worked out from the pages themselves */
YGB.pal.index=['Ambassador of the Plateau','Asking Stone','Bexa','Brole, Auntie','Dorro','Dubb','duck clock','ducks','egg','Farrow, Inch','Fenn, Old','frog','goat','Harrow, Lunt','Hobrel','Idrel, Jast','Long Pause','Marn, Tolla','mat','moat','mouse','Nerrit','noodle seller','Omry, General Hadd','Ommeral','onion','orchestra','Orren','Pell','porcelain','Quilla','Quoll, Etta','rain glaze','Reel, Ansa','Saucer Island','Sefa','Skell, Minister','soup','spoons','stove','studs','Tamber','Tansy, Moll','Tarrow, Wix','tasters','tax','tea','throne','Toll, Ambry','treaty','Vane, Sorrel','Vannick','vats','water clock'];
YGB.mon.index=['Aldous, Brother','bell','cat','crack','drum','farmer','gate','goat','hens','lamp','leaf','letters','Lyle, Hesper','Marrit','peaks','Penn, Orlo','stair','tea','tree','Ulla','Vannick'];
function ygIndex(B){const out=[];B.index.forEach(n=>{const k=n.split(',')[0],f=new RegExp('\\b'+k+'s?\\b',/^[A-Z]/.test(k)?'':'i'),L=[];B.pages.forEach((p,i)=>{if(i>1||B!==YGB.pal&&i)if(f.test(p[0]+' '+p[2]))L.push(i+1);});if(L.length)out.push([n,L]);});return out;}
/* the page a fact's on, for telling you afterwards where to look */
function ygPage(p,f){const B=YGB[p],s=(f[5]||f[3]).toLowerCase();return B.pages.findIndex(q=>q[2].toLowerCase().includes(s))+1;}

/* ================= the book on its stand ================= */
const YGBOOK={on:null,el:null,at:0,L:null,t:0,keep:{}};
try{const q=JSON.parse(localStorage.getItem('lm-yubook')||'{}');for(const k in YGB)YGBOOK.keep[k]=num(q&&q[k],0,99,0);}catch(_){}
const ygEsc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
/* the leaves: title page, contents, the pages by number, the index */
function ygLeaves(B){const L=[{t:'title'},{t:'contents'}];B.pages.forEach((p,i)=>L.push({t:'page',p,n:i+1}));if(L.length%2)L.push({t:'blank'});const I=ygIndex(B),per=27;for(let i=0;i<I.length;i+=per)L.push({t:'index',l:I.slice(i,i+per),first:!i});if(L.length%2)L.push({t:'blank'});return L;}
function ygLeaf(B,q){if(!q||q.t==='blank')return'<div class="yb-in"></div>';
  if(q.t==='title')return`<div class="yb-in yb-title"><canvas width="120" height="120" data-seal="${B===YGB.pal?4:27}"></canvas><h1>${ygEsc(B.title)}</h1><i>${ygEsc(B.sub)}</i><p>${ygEsc(B.ed)}</p></div>`;
  if(q.t==='contents')return`<div class="yb-in"><h2>What's in it</h2><div class="yb-con">${B.pages.map((p,i)=>p[0]?`<button data-go="${i+1}"><span>${ygEsc(p[0])}</span><b>${i+1}</b></button>`:'').join('')}<button data-go="index"><span>Index</span><b>at the back</b></button></div></div>`;
  if(q.t==='index')return`<div class="yb-in">${q.first?'<h2>Index</h2>':'<h2>&nbsp;</h2>'}<div class="yb-ix">${q.l.map(([n,P])=>`<div><span>${ygEsc(n)}</span>${P.map(k=>`<button data-go="${k}">${k}</button>`).join('')}</div>`).join('')}</div></div>`;
  const[h,sl,t]=q.p,ro=[],pa=[];for(const l of t.split('\n'))if(l[0]==='|'){const c=l.slice(1).split('|');ro.push(`<tr><td>${ygEsc(c[0])}</td><td>${ygEsc(c[1]||'')}</td></tr>`);if(!pa.includes('T'))pa.push('T');}else pa.push(`<p>${ygEsc(l)}</p>`);
  return`<div class="yb-in">${h?`<h2>${sl?`<canvas width="60" height="60" data-seal="${sl}"></canvas>`:''}${ygEsc(h)}</h2>`:''}<div class="yb-tx${h?'':' yb-on'}">${pa.map(x=>x==='T'?`<table>${ro.join('')}</table>`:x).join('')}</div><div class="yb-n">${q.n}</div></div>`;}
function ygBookMake(){const e=document.createElement('div');e.id='yuBook';e.style.display='none';const s=document.createElement('style');s.textContent=`#yuBook{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:rgba(10,6,4,.66)}#yuBook .yb{position:relative;display:grid;grid-template-columns:480px 480px;height:640px;filter:drop-shadow(0 24px 50px rgba(0,0,0,.65))}
 #yuBook .yb::before{content:"";position:absolute;inset:-13px -15px;background:linear-gradient(90deg,#4a1512,#6e211c 6%,#5a1a16 49%,#36100d 50%,#5a1a16 51%,#6e211c 94%,#4a1512);border-radius:9px}
 #yuBook .yb-p{position:relative;color:#2b2018;font:19px/1.46 Georgia,"Times New Roman",serif;overflow:hidden;user-select:text}#yuBook .yb-l{background:linear-gradient(90deg,#efe4c9,#f3ead2 70%,#d9c9a4 97%,#b8a47c);border-radius:5px 0 0 5px}#yuBook .yb-r{background:linear-gradient(270deg,#efe4c9,#f3ead2 70%,#d9c9a4 97%,#b8a47c);border-radius:0 5px 5px 0}
 #yuBook .yb-in{position:absolute;inset:38px 46px 34px}#yuBook h2{font:600 25px/1.2 Georgia,serif;color:#6a1f1a;margin:0 0 12px;display:flex;align-items:center;gap:11px;border-bottom:1px solid #b89a60;padding-bottom:9px}#yuBook h2 canvas{width:34px;height:34px}#yuBook p{margin:0;text-indent:1.3em}#yuBook .yb-tx:not(.yb-on) p:first-child{text-indent:0}#yuBook .yb-tx:not(.yb-on)>p:first-child::first-letter{font-size:46px;line-height:.8;float:left;padding:6px 7px 0 0;color:#6a1f1a}
 #yuBook table{border-collapse:collapse;margin:8px 0;width:100%;font-size:16.5px}#yuBook td{padding:3px 0;border-bottom:1px dotted #b89a60}#yuBook td+td{text-align:right;color:#6a4a2a;white-space:nowrap;padding-left:10px}#yuBook .yb-n{position:absolute;bottom:-14px;left:0;right:0;text-align:center;font-size:14px;color:#8a7350}
 #yuBook .yb-title{text-align:center;padding-top:96px}#yuBook .yb-title h1{font:600 37px/1.18 Georgia,serif;color:#6a1f1a;margin:26px 0 10px;letter-spacing:0}#yuBook .yb-title p{text-indent:0;margin-top:120px;font-size:15px;color:#6a5638}
 #yuBook button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}#yuBook button:focus-visible{outline:2px solid #a8402e}#yuBook .yb-con button{display:flex;justify-content:space-between;gap:12px;width:100%;text-align:left;padding:2px 0;font-size:16px;line-height:1.24;border-bottom:1px dotted #cdb98c}#yuBook .yb-con button:hover,#yuBook .yb-ix button:hover{color:#a8301e}#yuBook .yb-con b{font-weight:400;color:#8a6a3a}
 #yuBook .yb-ix{font-size:15px;line-height:1.28}#yuBook .yb-ix div{display:flex;gap:9px}#yuBook .yb-ix span{flex:1}#yuBook .yb-ix button{color:#8a3a24;min-width:20px;text-align:right}
 #yuBook .yb-t{position:absolute;bottom:-58px;left:0;right:0;display:flex;justify-content:center;gap:14px;align-items:center;color:#f0e4c8;font:600 15px Rubik,system-ui,sans-serif}#yuBook .yb-t button{background:rgba(20,12,8,.8);border:1px solid rgba(240,220,170,.35);border-radius:9px;padding:8px 15px;min-height:38px}#yuBook .yb-t button:hover{background:#6e211c}#yuBook .yb-t button:disabled{opacity:.35;cursor:default}`;
  document.head.append(s);e.innerHTML='<div class="yb"><div class="yb-p yb-l"></div><div class="yb-p yb-r"></div><div class="yb-t"><button data-t="-1">‹ Back a page</button><button data-t="c">Contents</button><button data-t="i">Index</button><button data-t="1">Next page ›</button><button data-t="x">Close the book</button></div></div>';document.body.append(e);
  e.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b){if(ev.target===e)ygBookShut();return;}const t=b.dataset.t,g=b.dataset.go;if(t==='x')ygBookShut();else if(t==='c'||g==='contents')ygTurn(0,1);else if(t==='i'||g==='index')ygTurn(YGBOOK.L.findIndex(q=>q.t==='index'),1);else if(g)ygTurn(+g+1,1);else ygTurn(+t*2);b.blur();});
  e.addEventListener('wheel',ev=>{const n=performance.now();if(n-YGBOOK.t<240||Math.abs(ev.deltaY)<8)return;YGBOOK.t=n;ygTurn(ev.deltaY>0?2:-2);});return e;}
function ygFit(){const k=Math.min(innerWidth/1010,innerHeight/792,1.35),y=YGBOOK.el.firstChild;y.style.transform=`translateY(${-22*k}px) scale(${k})`;}
function ygShow(){const K=YGBOOK,e=K.el,[l,r]=[K.L[K.at],K.L[K.at+1]];e.querySelector('.yb-l').innerHTML=ygLeaf(K.B,l);e.querySelector('.yb-r').innerHTML=ygLeaf(K.B,r);for(const c of e.querySelectorAll('canvas[data-seal]'))yuSeal(c.getContext('2d'),c.width/2,c.height/2,c.width*.94,+c.dataset.seal,'#a8301e');e.querySelector('[data-t="-1"]').disabled=K.at<=0;e.querySelector('[data-t="1"]').disabled=K.at+2>=K.L.length;ygFit();}
function ygTurn(n,abs){const K=YGBOOK,a=clamp(abs?n-(n%2):K.at+n,0,K.L.length-2);if(a===K.at)return;K.at=a;ygRustle();ygShow();}
function ygRustle(){if(SFX['yu-page']){sfx('yu-page',.6);return;}if(!audio||W.mute)return;const ac=audio.ac,n=Math.floor(ac.sampleRate*.22),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++){const t=i/n;d[i]=(Math.random()*2-1)*Math.sin(t*3.14)*(.5+.5*Math.sin(t*40))*.5;}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.frequency.value=2600;f.Q.value=.7;g.gain.value=.22;s.buffer=b;s.connect(f);f.connect(g);g.connect(audio.sfxBus);s.start();}
function ygBookOpen(p){const K=YGBOOK;if(!K.el)K.el=ygBookMake();K.B=YGB[p];K.on=p;K.L=ygLeaves(K.B);K.at=clamp(K.keep[p]-K.keep[p]%2,0,K.L.length-2);menu=[];boardOpen=true;K.el.style.display='grid';for(const k in keys)keys[k]=false;try{document.exitPointerLock&&document.exitPointerLock();}catch(_){}ygRustle();ygShow();}
function ygBookShut(){const K=YGBOOK;if(!K.on)return;K.keep[K.on]=K.at;try{localStorage.setItem('lm-yubook',JSON.stringify(K.keep));}catch(_){}K.on=null;K.el.style.display='none';closeBoard();}
addEventListener('resize',()=>{if(YGBOOK.on)ygFit();});
addEventListener('keydown',e=>{if(!YGBOOK.on)return;const k=e.key.toLowerCase(),g=gameKey(e);e.stopImmediatePropagation();if(k==='escape'||g==='e'&&!e.repeat){e.preventDefault();ygBookShut();}else if(k==='arrowright'||k==='pagedown'||k===' '||g==='d'){e.preventDefault();ygTurn(2);}else if(k==='arrowleft'||k==='pageup'||g==='a'){e.preventDefault();ygTurn(-2);}else if(k==='home')ygTurn(0,1);else if(k==='end')ygTurn(YGBOOK.L.length-2,1);},true);

/* ================= choosing what to say ================= */
/* a panel at the bottom while the world goes on. {head, sub, L: lines, pick(i)}. 1 to 4 says it; or up and down (or the wheel), and E or a click */
const YGASK={on:null,el:null,i:0};
function ygAsk(o){const A=YGASK;if(!A.el){const s=document.createElement('style');s.textContent=`#yuAsk{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);width:min(780px,calc(100vw - 40px));z-index:6;background:rgba(24,14,10,.90);border:1px solid rgba(232,196,110,.45);border-radius:14px;padding:13px 16px 12px;box-shadow:0 12px 40px rgba(0,0,0,.5);color:#f6ecd8}#yuAsk .h{font:600 14px Rubik,sans-serif;color:#e8bf6a;margin-bottom:2px}#yuAsk .s{font:600 18px/1.35 Georgia,serif;margin:0 0 8px}#yuAsk .o{display:grid;grid-template-columns:30px 1fr;gap:9px;align-items:start;padding:7px 9px;border-radius:9px;font:17px/1.34 Georgia,serif;cursor:pointer}#yuAsk .o b{font:800 15px/23px Rubik,sans-serif;text-align:center;border-radius:6px;background:rgba(255,255,255,.12)}#yuAsk .o.on{background:rgba(232,191,106,.17);outline:1px solid rgba(232,191,106,.5)}#yuAsk .f{font:13px Rubik,sans-serif;opacity:.66;margin:7px 2px 0}`;document.head.append(s);A.el=document.createElement('div');A.el.id='yuAsk';document.body.append(A.el);A.el.addEventListener('click',e=>{const q=e.target.closest('.o');if(q)ygSay(+q.dataset.i);});}
  A.on=o;A.i=-1;A.t=performance.now();A.el.innerHTML=`<div class="h">${ygEsc(o.head)}</div>${o.sub?`<div class="s">${ygEsc(o.sub)}</div>`:''}${o.L.map((l,i)=>`<div class="o" data-i="${i}"><b>${i+1}</b><span>${ygEsc(l)}</span></div>`).join('')}<div class="f">${ygEsc(o.foot||'1 to '+o.L.length+' to say it. Take nine breaths first, if you like.')}</div>`;A.el.style.display='block';}
function ygAskShut(){YGASK.on=null;if(YGASK.el)YGASK.el.style.display='none';}
function ygSay(i){const o=YGASK.on;if(!o||i<0||i>=o.L.length||performance.now()-YGASK.t<250)return;ygAskShut();o.pick(i);}
const ygLive=()=>YGASK.on&&started&&!paused&&!boardOpen&&!phoneOpen;
function ygMark(d){const A=YGASK,n=A.on.L.length;A.i=A.i<0?(d>0?0:n-1):(A.i+d+n)%n;[...A.el.querySelectorAll('.o')].forEach((e,k)=>e.classList.toggle('on',k===A.i));}
addEventListener('keydown',e=>{if(!ygLive())return;const k=e.key,g=gameKey(e);if(/^[1-9]$/.test(k)){e.stopImmediatePropagation();if(!e.repeat)ygSay(+k-1);}else if(k==='ArrowUp'||k==='ArrowDown'){e.stopImmediatePropagation();e.preventDefault();ygMark(k==='ArrowUp'?-1:1);}else if((g==='e'||k==='Enter')&&!e.repeat&&YGASK.i>=0){e.stopImmediatePropagation();ygSay(YGASK.i);}},true);
addEventListener('wheel',e=>{if(!ygLive())return;e.stopImmediatePropagation();e.preventDefault();const n=performance.now();if(n-(YGASK.w||0)<110)return;YGASK.w=n;ygMark(e.deltaY>0?1:-1);},{capture:true,passive:false});
addEventListener('mousedown',e=>{if(!ygLive()||e.button||!locked||YGASK.i<0)return;e.stopImmediatePropagation();ygSay(YGASK.i);},true);

/* ================= a tour, worked out from its key: at the palace, the middle and one side of it, or it'd be a mile and a half ================= */
const ygCap=s=>s.replace(/(^|[.:?] )([a-z])/g,(m,a,b)=>a+b.toUpperCase());
const ygTells=(f,g)=>(f[1]+' '+f[2]).toLowerCase().includes(g[3].toLowerCase().replace(/^the |^a /,''));
/* a fact as three or four things you might say, one of them true. Which ones and in what order comes from r */
function ygLines(f,r){const w=f[4].slice(),n=r()<.62||w.length<3?3:2,L=[f[3]];while(L.length<=n&&w.length)L.push(w.splice(Math.floor(r()*w.length)%w.length,1)[0]);for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]];}return{f,L:L.map(x=>ygLine(f,x)),ok:L.indexOf(f[3])};}
const ygLine=(f,x)=>ygCap(f[2].replace('{}',()=>/[.!?]$/.test(x)&&/\{\}\.$/.test(f[2])?x.slice(0,-1):x));
const YGNAME=['Ottery','Bram','Pella','Joss','Marnie','Tolliver','Effie','Wick','Sunny','Aldo','Greta','Hob','Ines','Corin','Tansy','Lute','Fenna','Rafe','Dilly','Oskar','Merle','Ivo','Beck','Nan','Pim','Sable','Hesta','Rory','Clem','Una'];
const YGPLANS=new Map();
/* how far it is on foot between two stops, and the shortest way round them all from where the group's waiting */
function ygFar(k,a,b){const N=YGNAV[k],p=YPP[k],L=ygPath(k,a?N.s[a.k]:k==='pal'?'of1':'a',N.s[b.k]),J=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]);let d=0;for(let i=1;i<L.length;i++)d+=J(N.n[L[i-1]],N.n[L[i]]);for(const s of[a,b])if(s)d+=J(N.n[N.s[s.k]],[s.x-p.X,s.z-p.Z]);return d;}
function ygOrder(k,L){const n=L.length,D=[null,...L].map(a=>L.map(b=>a===b?0:ygFar(k,a,b))),len=O=>{let d=D[0][O[0]];for(let i=1;i<n;i++)d+=D[O[i-1]+1][O[i]];return d;};let O=[],left=L.map((_,i)=>i),at=0;while(left.length){let b=left[0];for(const i of left)if(D[at][i]<D[at][b])b=i;O.push(b);left=left.filter(i=>i!==b);at=b+1;}
  for(let go=true,g=0;go&&g++<30;){go=false;let best=len(O);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const Q=[...O.slice(0,i),...O.slice(i,j+1).reverse(),...O.slice(j+1)],l=len(Q);if(l<best-.01){O=Q;best=l;go=true;}}for(let i=0;i<n;i++)for(let j=0;j<n;j++){const Q=O.slice(),[x]=Q.splice(i,1);Q.splice(j,0,x);const l=len(Q);if(l<best-.01){O=Q;best=l;go=true;}}}return O.map(i=>L[i]);}
function ygPlan(k,key){const id=k+key;let q=YGPLANS.get(id);if(q)return q;const r=mulberry(shiftHash(key)^(k==='pal'?0x51f1:0x2b7d)),p=YPP[k],side=r()<.5?['robes','maps','china','school']:['clocks','music','beast','cook'],all=k==='pal'?p.stops.filter(s=>!side.includes(s.k)):p.stops,N=k==='pal'?8:6,must=k==='pal'?['throne']:['mbell'],tries=[];
  /* a few different handfuls, and the one with the least walking in it */for(let t=0;t<4;t++){const A=new Set(must);let g=0;while(A.size<N&&g++<400)A.add(all[Math.floor(r()*all.length)%all.length].k);const O=ygOrder(k,all.filter(s=>A.has(s.k)));let d=0,a=null;for(const s of O){d+=ygFar(k,a,s);a=s;}tries.push([d,O]);}tries.sort((a,b)=>a[0]-b[0]);
  const stops=tries[0][1].map(s=>{const F=YGB[k].facts.filter(f=>f[0]===s.k),a=Math.floor(r()*F.length)%F.length;let b=(a+1+Math.floor(r()*(F.length-1))%(F.length-1))%F.length;/* not two where one gives the other away */for(let g=0;g<F.length&&(b===a||ygTells(F[a],F[b])||ygTells(F[b],F[a]));g++)b=(b+1)%F.length;return{s,say:ygLines(F[a],r),ask:ygLines(F[b],r),q:r()<.62};});
  const n=(k==='pal'?5:4)+Math.floor(r()*(k==='pal'?4:3)),used=new Set(),V=[];for(let i=0;i<n;i++){let w;do w=YGNAME[Math.floor(r()*YGNAME.length)%YGNAME.length];while(used.has(w));used.add(w);V.push(look(r,{name:w,lat:(r()-.5)*.9,pace:.94+r()*.14}));}
  /* who falls behind, and after which stop */const late=stops.map((_,i)=>i&&i<stops.length&&r()<(k==='pal'?.42:.34)?Math.floor(r()*n)%n:-1);
  q={k,p,stops,V,n,late,seed:Math.floor(r()*1e6)};if(YGPLANS.size>8)YGPLANS.delete(YGPLANS.keys().next().value);YGPLANS.set(id,q);return q;}
/* where a group waits for its guide */
const YGSTART={pal:[-68,163],mon:[-4,24]};
/* a loose half ring of places to stand, round whoever's talking, facing what's being talked about */
function ygSpots(p,s,n){const a=Math.atan2(s.fx-s.x,s.fz-s.z),out=[],y=p.Y+(s.T?s.T.y:0)+.1;for(let i=0;i<n;i++){const row=i%2,u=(i-(n-1)/2)/Math.max(1,n-1)*2.5,R=1.75+row*.75,t=a+Math.PI+u*.72;let x=s.x+Math.sin(t)*R,z=s.z+Math.cos(t)*R;const c=collideWorld(x,z,.34,y);x=c.x;z=c.z;out.push([x,z,Math.atan2(-(s.fx-x),-(s.fz-z))]);}return out;}

/* ================= the job ================= */
const YGCROWD={pal:null,mon:null};
const YGMUR=['"Is there a café?"','"I read about this. It was in the leaflet."','"Do you think they\'d let me touch it?"','"My feet have gone very quiet."','"It\'s bigger than ours."','"I\'d never keep it clean."','"Did somebody say soup?"','"Hold on, I\'m still looking at the last thing."','"Who does the dusting?"','"I could live here. I\'d need a bus."','"Shh. No, you shh."','"It\'s the roofs. I like the roofs."'],
 YGOOH=['"Well, I never knew that."','"Write that down."','"Isn\'t that nice."','"I\'m telling my sister that."','"That explains the hat."','"Oh, that\'s good."'],YGHMM=['"Is that right?"','"Hm."','"That\'s not how I\'d heard it."','"Is it? Well. You\'d know."','"I\'m sure it said something else in the leaflet."'];
const YGT={g:null,flag:null,
  job:k=>shiftJob(k==='pal'?'guide':'guide-mon'),
  near(j){const p=YPP[j.p];return ypIn(p,j.p==='pal'?70:60);},
  home(j){const p=YPP[j.p];if(P.foot&&ypIn(p,8))return true;return j.p==='mon'&&P.foot&&Math.hypot(bodyX()-YUSITES.stairfoot.x,bodyZ()-YUSITES.stairfoot.z)<40;},
  /* ---- what the shift asks ---- */
  ticket(j,i){const S=SHF.on,q=S&&ygPlan(j.p,S.key),t=q&&q.stops[i];return{wait:420,st:t||null};},
  due(j,n){const S=SHF.on,q=ygPlan(j.p,S.key),G=this.g;return n<q.stops.length&&(n?S.res.has(n-1):!!(G&&G.hi));},
  hold(){return!!YGASK.on;},quit(T){const G=this.g;void T;if(G)G.mood=Math.max(.2,G.mood-.2);return{q:12,pay:2};},
  start(j,joined){this.g=null;ygAskShut();const q=ygPlan(j.p,SHF.on.key);if(joined)toast(j.who,'"Good, two of you. Take the stops in turn, and try to agree with each other."');else toast(j.who,j.p==='pal'?'"'+['Five','Six','Seven','Eight'][q.n-5]+' of them, outside, by the lamps. They\'ve been told you know everything."':'"There are '+['four','five','six'][q.n-4]+' in the court. They\'ve just done the stairs. Be kind."');HINT.t=6;note(j.name,q.stops.length+' stops. First: '+q.stops[0].s.n);},
  stop(j,why,R){const G=this.g;ygAskShut();this.g=null;this.flagOff();if(why==='left'){note(j.name,j.who+' has gone out and found your group, and given them a biscuit');return;}
    const bad=G?G.bad:[],L=[{label:starTxt(R.q)+'  '+(R.q>=90?'They clapped':R.q>=74?'Very good':R.q>=55?'Decent':R.n?'They were polite about it':'Oh dear'),sub:R.q>=90?'One of them wants to be you':R.q>=74?'Nobody asked for their egg back':R.q>=55?'Most of it was true. Most is a lot':'There\'s a book, you know. It\'s on a chain',act:closeBoard}];
    for(const b of bad.slice(0,5))L.push({label:'At '+b.s+', you said: '+b.said,sub:'Page '+b.page+' has another view',act:closeBoard});if(!bad.length&&R.n)L.push({label:'Every word of it true',sub:j.who+' has underlined that, twice',act:closeBoard});
    L.push({label:R.best?'Your best tour yet':'Your envelope',sub:'£'+(R.pay-R.tip)+' and £'+R.tip+' in tips',price:'£'+R.pay,act:closeBoard});if(why==='done'&&P.foot&&!phoneOpen)openMenu('That\'s the tour',L);else note(j.name,'Tour over: '+starTxt(R.q)+', £'+R.pay);},
  mateDid(j,T,r,name){if(!r.lost)note(j.name,name+' did '+(T.st?T.st.s.n:'a stop')+': '+starTxt(r.q));},
  /* what I've done that the others need: said hello, who I've fetched, my last line and answer (the stop, which of them) */
  out(){const G=this.g;return G&&G.mine?c1(G.hi?1:0)+c1(G.got&63)+c1(G.got>>6)+c1(G.said[0]+1)+c1(G.said[1]+1)+c1(G.said[2]+1):'';},
  heard(s,t){s.yg=typeof t==='string'&&t.length>=6?{hi:d1(t,0)===1,got:d1(t,1)|d1(t,2)<<6,said:[d1(t,3)-1,d1(t,4)-1,d1(t,5)-1]}:null;},
  far(j){if(this.g&&this.g.q.k===j.p&&!SHF.on)this.g=null;const c=YGCROWD[j.p];if(c)for(const k in c)c[k].visible=false;},
  /* ---- whose tour it is that I can see: mine, or my mate's ---- */
  src(j){const S=SHF.on;if(S&&S.job===j)return{key:S.key,res:S.res,born:S.born,mine:true,mates:myCrew()};const L=shiftMates(j);if(!L.length)return null;const m=L[0],A=L.filter(q=>q.s.key===m.s.key),res=new Map();for(const q of A)for(const[i,r]of q.s.res)res.set(i,r);return{key:m.s.key,res,born:m.s.born,mine:false,mates:A};},
  crew(s){const L=s.mates.filter(m=>m.m).map(m=>({slot:m.s.slot,x:m.st.foot?m.m.fx:m.m.x,z:m.st.foot?m.m.fz:m.m.z,yaw:m.m.fyaw,name:m.name,yg:m.s.yg,m}));if(s.mine)L.push({slot:SHF.on.slot,x:FT.x,z:FT.z,yaw:FT.yaw,me:true});return L.sort((a,b)=>a.slot-b.slot);},
  tick(j,dt,live){ygPeople(j.p,dt);const s=this.src(j);if(!s){if(this.g&&this.g.q.k===j.p){this.g=null;ygAskShut();}ygDrawGroup(j.p,null);return;}
    if(!this.g||this.g.key!==s.key||this.g.mine!==s.mine)this.g=ygGroup(j,s);ygWalk(this.g,j,s,dt,live);ygDrawGroup(j.p,this.g);},
  late(){},
  top(j){return ygTop(j);},prompt(j,pr){const G=this.g;if(G&&G.mine&&G.q.k===j.p&&!YGASK.on&&!CINE.sit){const t=ygWhere(G,j);if(t&&!/E: |Hold |B: /.test(pr))return t;}return YGASK.on?'':undefined;},
  flagOn(c){if(!this.flag){const g=new GB();g.tube([0,-.70,0],[0,.62,0],.009,.007,8,0xa8843c);g.geo(_ico[1],0xc8a04a,new THREE.Matrix4().makeScale(.018,.018,.018).setPosition(0,.63,0));const n=7;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,w=t=>.11*(1-t),z=t=>.025*Math.sin(t*7),P=(t,s)=>[.008+t*.30,.50+s*w(t),z(t)];g.quad(P(a,-1),P(b,-1),P(b,1),P(a,1),i%3===1?0x8e2a22:0xd8a424);g.quad(P(b,-1),P(a,-1),P(a,1),P(b,1),i%3===1?0x8e2a22:0xd8a424);}this.flagG=g.build();this.flag=new Map();}
    let f=this.flag.get(c);if(!f){f=new THREE.Mesh(this.flagG,furnMat);f.scale.set(.66,.78,.66);f.frustumCulled=false;c.g.add(f);this.flag.set(c,f);}f.visible=true;const t=FX.time.value,up=this.g&&this.g.at?.10:0;c.grab=[null,[.34,1.06+up+.012*Math.sin(t*1.7),-.42]];f.position.set(.335,1.09+up+.012*Math.sin(t*1.7),-.49);f.rotation.set(-.12,.35,-.06+.02*Math.sin(t*1.1));return f;},
  flagOff(){if(this.flag)for(const[c,f]of this.flag){f.visible=false;c.grab=null;}}};
/* ---- the group: people, where each is, and the trail they follow ---- */
function ygGroup(j,s){const q=ygPlan(j.p,s.key),p=q.p,st=YGSTART[j.p],G={key:s.key,mine:s.mine,q,trail:[],len:0,V:[],mood:1,hi:false,got:0,said:[-1,-1,-1],bad:[],at:null,arr:null,leg:0,ht:0,ask:0,seen:'',mur:12,cnt:0};
  const lead=YGT.crew(s)[0],begun=s.born.length>0;for(let i=0;i<q.n;i++){const a=i/q.n*6.2832,R=1.1+.35*(i%2);let x=p.X+st[0]+Math.cos(a)*R,z=p.Z+st[1]+Math.sin(a)*R;if(begun&&lead){x=lead.x+Math.cos(a)*1.6;z=lead.z+Math.sin(a)*1.6;}G.V.push({o:q.V[i],i,x,z,y:surfaceH(x,z,p.Y+(begun?6:1)),yaw:a+Math.PI/2,s:-1,st:begun?'f':'w',amp:0,ph:i*2.1,wave:0});}if(begun)G.hi=true;return G;}
const ygTurnOf=(G,s,i)=>{const L=YGT.crew(s);return L.length?L[i%L.length]:null;};
/* the stop they're at or on the way to: the first without a result */
const ygNow=(G,s)=>{let i=0;while(i<G.q.stops.length&&s.res.has(i))i++;return i;};
function ygWalk(G,j,s,dt,live){const q=G.q,p=q.p,i=ygNow(G,s),done=i>=q.stops.length,T=done?null:q.stops[i],crew=YGT.crew(s),who=crew.length?crew[Math.min(i,q.stops.length-1)%crew.length]:null;if(!who)return;G.i=i;G.who=who;
  /* what the others have done */for(const c of crew)if(c.yg){if(c.yg.hi)G.hi=true;G.got|=c.yg.got;const k=c.yg.said.join();if(c.yg.said[0]>=0&&G.seen!==c.slot+k){const old=G.seen;G.seen=c.slot+k;const t=q.stops[c.yg.said[0]];if(t&&old!==''||t&&!s.res.has(c.yg.said[0])){const a=c.yg.said[2]>=0?t.ask.L[c.yg.said[2]]:t.say.L[c.yg.said[1]];if(a&&Math.hypot(c.x-FT.x,c.z-FT.z)<22){toast(c.name,'"'+a+'"');HINT.t=5.5;}}}}
  if(s.mine&&live)YGT.flagOn(MYSELF.walk);for(const c of crew)if(!c.me&&c.m&&c.m.m.walk)YGT.flagOn(c.m.m.walk);
  if(G.leg!==i){G.leg=i;const l=q.late[i];if(!done&&l!==undefined&&l>=0&&!(G.got>>i&1)){const v=G.V[l];if(v){v.st='b';v.bt=0;}}G.at=null;G.arr=null;G.talk=0;}
  /* a trail of where the guide's been; the group walks along it */const tr=G.trail,e=tr[tr.length-1];const gy=who.me?FT.y:who.m.m.fy;if(!e||Math.hypot(who.x-e[0],who.z-e[1])>.45){if(e&&Math.hypot(who.x-e[0],who.z-e[1])>9){tr.length=0;for(const v of G.V)if(v.st==='f'){v.s=-1;}}G.len+=e&&tr.length?Math.hypot(who.x-e[0],who.z-e[1]):0;tr.push([who.x,who.z,G.len,gy]);if(tr.length>420)tr.splice(0,60);}
  const near=T&&Math.hypot(who.x-T.s.x,who.z-T.s.z);if(T&&!G.at&&near<3.4&&G.hi){G.at=T;G.arr=ygSpots(p,T.s,q.n);G.att=0;}if(G.at&&near>9)G.at=null,G.arr=null;if(G.at)G.att+=dt;
  let c=0;const slow=1.75;for(const v of G.V){let tx=v.x,tz=v.z,go=0,yaw=v.yaw;
    if(v.st==='b'&&(G.got>>i&1))v.st='f',v.s=-1;
    if(v.st==='w'){if(G.hi)v.st='f';else yaw=Math.atan2(-(who.x-v.x),-(who.z-v.z));}
    if(v.st==='b'){yaw=v.byaw===undefined?(v.byaw=v.yaw):v.byaw;}
    else if(v.st==='f'){if(G.arr&&G.at&&(v.s<0||Math.hypot(v.x-T.s.x,v.z-T.s.z)<7.5)){const a=G.arr[v.i];tx=a[0];tz=a[1];go=Math.hypot(tx-v.x,tz-v.z);if(go<.12){go=0;const y=Math.atan2(-(who.x-v.x),-(who.z-v.z));yaw=G.talk||!s.mine?y:a[2];}else yaw=Math.atan2(-(tx-v.x),-(tz-v.z));v.s=-1;}
      else if(tr.length>1){/* join the trail at the nearest bit of it, then along it, keeping your place in the line */if(v.s<0){let b=0,bd=1e9;for(let k=0;k<tr.length;k++){const d=Math.hypot(tr[k][0]-v.x,tr[k][1]-v.z)+(tr.length-k)*.004;if(d<bd){bd=d;b=k;}}v.s=tr[b][2];}
        const want=G.len-(1.9+v.i*.62),gap=want-v.s;if(gap>.05){const sp=Math.min(slow*v.o.pace+(gap>3?.55:0)+(gap>12?.5:0),gap/dt||0);v.s+=sp*dt;}let k=tr.length-1;while(k>0&&tr[k-1][2]>=v.s)k--;const A=tr[Math.max(0,k-1)],B=tr[k],f=B[2]>A[2]?clamp((v.s-A[2])/(B[2]-A[2]),0,1):1,dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1,o=v.o.lat*.62;tx=lerp(A[0],B[0],f)-dz/l*o;tz=lerp(A[1],B[1],f)+dx/l*o;go=Math.hypot(tx-v.x,tz-v.z);if(go>.02)yaw=Math.atan2(-(tx-v.x),-(tz-v.z));if(gap>26&&s.mine)G.mood=Math.max(.25,G.mood-dt*.012);}}
    {/* nobody stands in your face: they step aside for whoever's walking through */const X=v.x-FT.x,Z=v.z-FT.z,D=Math.hypot(X,Z);if(P.foot&&D<.85&&Math.abs(v.y-FT.y)<1.5){const k=(.85-D)/Math.max(D,.05)*Math.min(1,dt*9);v.x+=X*k+(D<.05?.02:0);v.z+=Z*k;}}
    const m=Math.min(go,(v.st==='f'?2.75:slow)*dt);if(go>.001&&m>0){v.x+=(tx-v.x)/go*m;v.z+=(tz-v.z)/go*m;}const spd=dt?m/dt:0;v.amp=lerp(v.amp,clamp(spd/1.5,0,1.15),Math.min(1,dt*7));v.ph+=spd*dt*3.3;const y=surfaceH(v.x,v.z,v.y);v.y=Math.abs(y-v.y)>2.5?y:lerp(v.y,y,Math.min(1,dt*10));v.yaw=turn_(v.yaw,yaw,Math.min(1,dt*(spd>.2?8:3.5)));v.wave=Math.max(0,v.wave-dt);
    if(T&&G.at&&v.st==='f'&&Math.hypot(v.x-T.s.x,v.z-T.s.z)<6)c++;else if(!G.at&&v.st==='f'&&Math.hypot(v.x-who.x,v.z-who.z)<16)c++;}
  if(G.turn&&live){G.turn[1]-=dt;FT.yaw=turn_(FT.yaw,G.turn[0],Math.min(1,dt*6));FT.pitch=lerp(FT.pitch,-.06,Math.min(1,dt*6));if(G.turn[1]<0)G.turn=null;}
  G.cnt=c;if(!s.mine){if(!G.jn&&Math.hypot(who.x-FT.x,who.z-FT.z)<12&&P.foot){G.jn=1;toast('You\'ve joined '+who.name+'\'s tour','Stay close, and ask something awkward');HINT.t=5;}return;}
  const S=SHF.on;if(!live)return;
  /* running ahead */if(who.me&&G.hi&&!done&&keys['shift']&&!G.at){G.run=(G.run||0)+dt;if(G.run>5){G.run=-14;G.mood=Math.max(.3,G.mood-.08);toast(q.V[0].name,pick(['"Is it on fire?"','"We\'re not all in training, you know."','"I\'ve got one leg shorter than the other. Only on hills."']));}}
  /* thinking for too long */if(YGASK.on&&G.at){G.think=(G.think||0)+dt;if(G.think>34&&!G.yawn){G.yawn=1;G.mood=Math.max(.35,G.mood-.12);toast(q.V[1].name,pick(['"Is it finished?"','"I think it\'s broken down."','"That\'s a good deal more than nine breaths."']));}}
  if(YGASK.on&&T&&YGASK.on.stop===i&&Math.hypot(FT.x-T.s.x,FT.z-T.s.z)>6.5){ygAskShut();toast(q.V[0].name,'"Come back! You were about to say something."');}
  if(!G.at&&G.hi&&!done&&HINT.t<=0&&(G.mur-=dt)<0){G.mur=17+Math.random()*16;const v=pick(G.V.filter(v=>v.st==='f'&&Math.hypot(v.x-FT.x,v.z-FT.z)<9));if(v){toast(v.o.name,pick(YGMUR));HINT.t=3.6;}}
  if(G.after){G.after-=dt;if(G.after<=0){G.after=0;const f=G.next;G.next=null;f&&f();}}
  if(done&&S&&!G.end){G.end=1;G.after=0;if(iLead()||true){toast(q.V[0].name,pick(G.mood>.8?['"That was lovely. Was it all true?"','"I\'d come again. I\'d bring a cushion."']:['"Well, it was nice to be out."','"Thank you. I think my ears have stopped."']));HINT.t=4;}}
  if(done&&S&&(G.bye=(G.bye||0)+dt)>4.6&&SHF.on===S)clockOff('done');}
/* ---- one stop: what you say, what they ask, and what it comes to ---- */
function ygTalk(G,j){const S=SHF.on,i=G.i,t=G.q.stops[i],who=G.who;if(!S||!t||S.res.has(i)||!who.me)return;if(G.hold&&G.hold.i===i&&G.hold.on)return;
  const pr=G.V.filter(v=>v.st==='f'&&Math.hypot(v.x-t.s.x,v.z-t.s.z)<6.5).length/G.q.n;G.think=0;G.yawn=0;{let x=0,z=0,n=0;for(const v of G.V)if(v.st==='f'&&Math.hypot(v.x-FT.x,v.z-FT.z)<6.5){x+=v.x;z+=v.z;n++;}if(n)G.turn=[Math.atan2(-(x/n-FT.x),-(z/n-FT.z)),.8];}G.talk=1;
  ygAsk({stop:i,head:'Stop '+(i+1)+' of '+G.q.stops.length+': '+t.s.n,sub:'They\'re all looking at you. What do you tell them?',L:t.say.L,pick(o){const ok=o===t.say.ok;G.said=[i,o,-1];shiftDirty();if(!ok)G.bad.push({s:t.s.n,said:t.say.L[o],page:ygPage(j.p,t.say.f)});toast('You','"'+t.say.L[o]+'"');HINT.t=4.2;ygReact(G,ok);
     const mate=ygHand(G,i),q=mate||t.q&&t.ask.f!==t.say.f;G.hold={i,on:true};G.after=3.4;G.next=()=>{G.hold.on=false;const v=pick(G.V.filter(v=>v.st==='f'))||G.V[0];v.wave=5;if(!q){toast(v.o.name,pick(ok?YGOOH:YGHMM));HINT.t=3.4;ygScore(G,S,i,ok,pr,-1);return;}
        G.think=0;G.yawn=0;ygAsk({stop:i,head:(mate||v.o.name)+' has a hand up',sub:t.ask.f[1],L:[...t.ask.L,'"I don\'t know. I\'ll find out for you."'],pick(a){const w=a===t.ask.ok?2:a===t.ask.L.length?1:0;G.said=[i,o,a<t.ask.L.length?a:-1];shiftDirty();if(!w)G.bad.push({s:t.s.n,said:t.ask.L[a],page:ygPage(j.p,t.ask.f)});if(w===1){toast(mate||v.o.name,pick(['"That\'s the first honest guide I\'ve had."','"Fair enough. I don\'t either."','"I\'ll hold you to that."']));HINT.t=3.6;}else{toast('You','"'+t.ask.L[a]+'"');HINT.t=4;ygReact(G,w===2);}ygScore(G,S,i,ok,pr,w,!!mate);}});};}});}
function ygReact(G,ok){const t=FX.time.value;G.V.forEach((v,k)=>{if(ok&&k%3===Math.floor(t)%3)v.nod=1.6;});{const k=ok?'yu-tour-ooh':'yu-tour-hm';SFX[k]?sfx(k,.6):sfx(ok?'camera-flash':'step-wood',ok?.35:.25);}G.mood=clamp(G.mood+(ok?.06:-.14),.2,1);}
function ygScore(G,S,i,ok,pr,w,mate){if(SHF.on!==S||S.res.has(i))return;const n=G.q.n,q=(ok?66:14)+pr*14+(w<0?14:w===2?14:w===1?8:0)+G.mood*6,pay=3+n*.55*pr+(ok?3:0),tip=(ok?n*.45*pr*G.mood:0)+(w===2?2:w===1?1:0)+(mate?2:0);shiftDone(i,q,pay,tip);const L=G.q.stops[i+1];G.talk=0;}
/* a mate who's come along as a visitor can put their hand up: one number in what they send */
let YGHAND=0;const ygHand=(G,i)=>{for(const m of COOP.mates.values())if(awake(m.s)&&!m.s.shf&&m.s.raw&&m.s.raw.YQ===i+1&&Math.hypot(m.fx-FT.x,m.fz-FT.z)<16)return m.name;return null;};
{const f=shiftState;shiftState=function(s){f(s);if(YGHAND)s.YQ=YGHAND;else if(YGT.sentQ){s.YQ=null;}YGT.sentQ=!!YGHAND;};}
/* the line at the bottom while you walk: where next, which way that is from where you're looking, and whether they're all there */
function ygWhere(G,j){const s=YGT.src(j);if(!s||!G.who)return'';const n=G.q.n,i=G.i;if(!G.hi){const p=G.q.p,st=YGSTART[j.p],d=Math.hypot(p.X+st[0]-FT.x,p.Z+st[1]-FT.z);return d>4?'Your group\'s waiting '+(j.p==='pal'?'outside the office, by the lamps':'in the court, inside the gate')+', '+Math.round(d)+' m '+ygDir(p.X+st[0],p.Z+st[1]):'';}
  if(i>=G.q.stops.length)return'';const t=G.q.stops[i].s,d=Math.hypot(t.x-FT.x,t.z-FT.z),lost=G.V.some(v=>v.st==='b'),all=G.cnt>=n?'all '+n+' with you':G.cnt+' of '+n+' with you'+(lost?', somebody\'s stayed behind':'');
  if(G.who.me)return G.at?'':'Next: '+t.n+', '+Math.round(d)+' m '+ygDir(t.x,t.z)+'  ·  '+all;return G.who.name+' has this one: '+t.n+(d>12?', '+Math.round(d)+' m '+ygDir(t.x,t.z):'')+'  ·  '+all;}
function ygDir(x,z){const a=Math.atan2(-(x-FT.x),-(z-FT.z))-FT.yaw,d=Math.atan2(Math.sin(a),Math.cos(a)),q=Math.abs(d);return q<.45?'ahead':q>2.5?'behind you':d>0?(q<1.1?'ahead, to the left':'to your left'):(q<1.1?'ahead, to the right':'to your right');}

/* ================= what E does here ================= */
/* [place, hall or nothing, x, z, how near, line, what] ; for a hall, in its own space */
const ygSnd=(L,g)=>ypTing(L,g||.1);
const YGSPOT=[['pal','office',5.6,-.35,1.1,()=>SHF.on?'E: The book':'E: Read the history book',()=>{if(SHF.on&&SHF.on.job===YGT.job('pal')){toast('Threll','"Not now. They\'re looking at you."');return;}ygBookOpen('pal');}],
 ['pal','office',-.9,-1.1,1.7,()=>'E: Talk to Threll',()=>ygOffice('pal')],['pal','shop',0,-1.2,1.8,()=>'E: See what Losk\'s got',()=>ygShop()],
 ['mon','mlet',4.6,.45,1.1,()=>'E: Read the book',()=>{if(SHF.on&&SHF.on.job===YGT.job('mon')){toast('Quenna','"After."');return;}ygBookOpen('mon');}],
 ['mon','mhall',-4.5,0,1.8,()=>'E: Talk to Quenna',()=>ygOffice('mon')],
 ['pal','music',0,-4.1,2.9,()=>{const T=YPP.pal.music;if(!T.ready)return null;const s=ypStone(T);YGT.stone=s;return s?'E: Strike that one':null;},()=>{if(YGT.stone)ypStrike(YGT.stone);}],
 ['pal','music',11.6,-2.7,1.3,()=>'E: Hit the drum',()=>{ypBoom(.8);if(!told('yudrum'))toast('Somebody in the back row','"I\'m awake! I was resting my eyes."');}],
 ['pal','agree',0,0,1.75,()=>'E: Put a hand on the table',()=>{YPP.pal.agree.rock=1;sfx('step-wood',.4);if(mateNear(FT.x,FT.z,3.2)&&[...COOP.mates.values()].some(m=>m.s.foot&&Math.hypot(m.fx-FT.x,m.fz-FT.z)<3)){toast('It\'s stopped','It only wanted somebody on the other side');YPP.pal.agree.rock=0;}else toast('It rocks','It would be steadier with two');}],
 ['pal','beast',11.6,2.2,1.6,()=>'E: Whisper something to it',()=>{toast('You whisper something',pick(['It doesn\'t say anything. It seems to have heard, though','You feel lighter. About the weight of a small letter','One of its ears moves. It\'s probably the draught','It\'ll keep that to itself. It keeps everything to itself']));HINT.t=5;}],
 ['pal','school',-1.1,-.95,1.0,()=>'E: Say hello to the frog',()=>{toast('The frog',pick(['looks at you as if you\'d got the answer nearly right','blinks. That\'s a yes, in frog','has heard that one before']));}],
 ['mon',null,-27.2,14,1.6,()=>YPBELL.t<9?null:'E: Swing the mast',()=>{ypBellHit();YGT.bellAt=FX.time.value;}],
 ['mon',null,28.2,14,1.6,()=>'E: Beat the drum, once',()=>{if(YPDRUM.t>.4)ypDrumHit();}],
 ['mon','mtea',-1.8,-2.2,1.6,()=>'E: Tea',()=>ygTea()],['mon','mlet',-4.6,.35,1.3,()=>'E: Leave a letter',()=>ygLetter()]];
function ygTop(j){if(!P.foot||YGASK.on||phoneOpen)return null;const k=j.p,p=YPP[k],G=YGT.g,S=SHF.on,x=FT.x,z=FT.z;
  if(G&&G.q.k===k){if(G.mine){if(!G.hi){const st=YGSTART[k];if(Math.hypot(p.X+st[0]-x,p.Z+st[1]-z)<4.2)return['E: Say hello',()=>{G.hi=true;shiftDirty();G.V.forEach((v,i)=>{if(i%2)v.wave=2.4;});toast('You',k==='pal'?'"Good '+(W.hour<12?'morning':W.hour<18?'afternoon':'evening')+'. I\'m your guide. Mind the brick."':'"Hello. We\'ll go slowly. Everything here does."');HINT.t=4;}];}
      else{const b=G.V.find(v=>v.st==='b');if(b&&Math.hypot(b.x-x,b.z-z)<2.6)return['E: Fetch '+b.o.name,()=>{G.got|=1<<G.i;b.byaw=undefined;shiftDirty();toast(b.o.name,pick(['"Sorry. I was looking at the ceiling."','"Oh! Have you all gone?"','"I was nearly locked in. I didn\'t mind it."','"There was a duck."']));HINT.t=3.6;}];
        const t=G.q.stops[G.i];if(t&&G.at&&G.who&&G.who.me&&!(G.hold&&G.hold.i===G.i&&G.hold.on)&&!SHF.on.res.has(G.i)){const n=G.q.n;return[G.cnt>=n?'E: Begin':'E: Begin  ·  '+G.cnt+' of '+n+' here'+(G.V.some(v=>v.st==='b')?', and somebody\'s stayed behind':', the rest are coming'),()=>ygTalk(G,j)];}}}
    else if(G.at&&G.who&&Math.hypot(G.who.x-x,G.who.z-z)<9&&YGHAND!==G.i+1)return['E: Put your hand up',()=>{YGHAND=G.i+1;toast('You\'ve got your hand up',G.who.name+' will get to you');}];}
  if(YGHAND&&(!G||G.i+1!==YGHAND))YGHAND=0;
  let b=null,bd=9;for(const q of YGSPOT){if(q[0]!==k)continue;const T=q[1]?p[q[1]]:null,a=T?T.l(q[2],q[3]):[q[2],q[3]],d=Math.hypot(p.X+a[0]-x,p.Z+a[1]-z);if(d>q[4]||T&&!T.ready||Math.abs(FT.y-p.Y-(T?T.y:.4))>1.6)continue;if(d/q[4]<bd){const f=T?[T.l(q[2],q[3]-1.2),0]:null;void f;const t=q[5]();if(t){bd=d/q[4];b=[t,q[6]];}}}return b;}

/* ---- the people behind counters ---- */
function ygOffice(k){const j=YGT.job(k),who=j.who,on=SHF.on&&SHF.on.job===j,m=shiftMates(j)[0],D=(l,s,act,p)=>({label:l,sub:s,price:p||'',act:()=>{closeBoard();act&&act();}}),L=[],b=shiftBoard(j.id),nx=ygNext(k);
  if(on)L.push(D('How are we doing?',SHF.on.res.size+' of '+ygPlan(k,SHF.on.key).stops.length+' stops done',null,'£'+shiftSum(SHF.on).pay),D('Give them back early','You\'re paid for what you\'ve said',()=>clockOff('off')));
  else{L.push(D(m?'Help '+m.name+' with the tour':'Take a tour out',m?'You\'ll have the stops in turn':k==='pal'?'Eight stops, five to eight people, a good ten minutes':'Six stops, four to six people, about six minutes',()=>clockOn(j.id),j.pay));
    L.push(k==='pal'?D('I\'ll read the book first','By the window. "Oh, thank you," says Threll, and means it',()=>{ygBookOpen('pal');}):D('Where\'s the book?','"With the letters," says Quenna. "Across the court"',()=>toast('Quenna','"It\'s short. So is the tour."')));
    L.push(D('Is there a tour I can join?',nx,()=>{toast(who,k==='pal'?'"Our own guides go round all day. Stand near and listen. They don\'t mind, and they do know."':'"Ulla takes one round. She says very little. It\'s all right."');HINT.t=6;}));}
  if(k==='pal')L.push(D('Any news of the pony?','',()=>{toast('Threll',pick(['"We\'ve had a sighting. It was a dog."','"We leave a bucket out. Something drinks it."','"No. We don\'t talk about the pony."']));HINT.t=5;}));
  if(b.length)L.push(D('Best tours',b.slice(0,4).map(r=>r[0]+' £'+r[1]).join(' · ')));L.push(D(k==='pal'?'Just looking round':'Nothing. Only looking','It\'s free. '+(k==='pal'?'Pell would have liked an egg':'So are we')));openMenu(k==='pal'?'Threll, at the office':'Quenna',L);}
function ygShop(){const buy=(n,s,c,fn)=>({label:n,sub:s,price:'£'+c,off:P.cash<c,why:'Not enough cash',act:()=>{if(P.cash<c)return;P.cash-=c;ledger('Quiet City shop',-c);closeBoard();fn();}});openMenu('Losk, at the shop',[buy('One egg','Boiled. It used to get you in',2,()=>{P.warm=Math.min(100,P.warm+30);toast('One egg','Still warm. Tastes of history');}),
  buy('A tin of silence','Best before: it doesn\'t say',6,()=>{toast('You open the tin','It works');if(audio&&!W.mute){W.mute=true;setTimeout(()=>{if(W.mute){W.mute=false;toast('That was the last of it','Losk says they can\'t get the bigger tins');}},9000);}}),
  buy('A cup of ginger and something','The recipe isn\'t written down anywhere. We asked',4,()=>{P.warm=100;toast('It\'s very good','You taste it, and then you do something about it: you finish it');}),
  buy('A postcard of the ceiling','You\'d have to lie down to post it',1,()=>note('Losk','A postcard of the ceiling. On the back it says: wish you were lower')),
  {label:'A pony?',sub:'"Not since the tour," says Losk, and won\'t say which',act:()=>{closeBoard();toast('Losk','"I only do the one kind. They\'re silk."');}},{label:'Just looking',sub:'"That\'s what it\'s all for," says Losk',act:closeBoard}]);}
let YGCUP=0;function ygTea(){YGCUP=YGCUP%3+1;P.warm=Math.min(100,P.warm+45);sfx('cup-saucer',.5);const m=[...COOP.mates.values()].find(m=>m.s.foot&&Math.hypot(m.fx-FT.x,m.fz-FT.z)<4);toast(['The first cup','The second cup','The third cup'][YGCUP-1],m&&YGCUP<3?'You pour '+m.name+'\'s. That\'s how it\'s done':['Somebody you don\'t know pours it for you, and nods','Nobody says anything. It\'s very good company','Quite small. You take your time over it'][YGCUP-1]);HINT.t=5;}
function ygLetter(){let n=0;try{n=num(+localStorage.getItem('lm-yulet'),0,999,0);}catch(_){}const D=(l,s)=>({label:l,sub:s,act:()=>{closeBoard();try{localStorage.setItem('lm-yulet',n+1);}catch(_){}sfx('step-wood',.2);ygRustle();toast('It goes on the end of the shelf',pick(['Nobody will ever read it. You feel you can stand up a bit straighter','It\'s in good company','You notice that the one before it has the same sort of envelope']));HINT.t=6;}});openMenu('A letter you can\'t send'+(n?' ('+n+' of yours so far)':''),[D('To somebody I fell out with','You write more than you meant to'),D('To somebody I miss','It takes two sheets'),D('To me, ten years ago','Mostly advice about shoes'),D('To the driver of that lorry','It starts badly and gets kinder'),D('A blank one','Some of the best ones are'),{label:'Not today',sub:'There\'s always paper',act:closeBoard}]);}

/* ================= everybody else: the museum's own guides, who go by the clock; people looking round; people who work here ================= */
/* ways through, in metres from the middle of the place. A step from one name to the next is a straight walk */
const YGNAV={pal:{n:{a0:[0,190],a1:[0,168],a2:[0,139],a3:[0,130],a4:[0,114],wa:[-60,139],wb:[-60,113],ea:[60,139],eb:[60,113],of0:[-69,139],of1:[-70,163],of2:[-84,163],sh0:[69,139],sh1:[70,163],sh2:[84,163],
   c1:[0,96],c2:[0,82],c3:[0,60],c4:[2.6,51],t0:[2.6,41],t1:[0,39],t2:[0,33],e1:[25,38],e2:[25,13],e3:[2.6,12],e4:[2.6,1],b0:[0,-6],
   w1:[-44,82],w2:[-76,82],e5:[44,82],e6:[76,82],w3:[-44,26],w4:[-76,26],e7:[44,26],e8:[76,26],w5:[-44,2],e9:[44,2],
   d0:[0,-20],d1:[0,-39],g1:[0,-47],g2:[-2.6,-52],g3:[0,-57],d2:[0,-66],d3:[0,-86],w6:[-30,-28],w7:[-34,-52],w8:[-74,-52],e10:[30,-28],e11:[34,-52],e12:[72,-52],w9:[-30,-80],e13:[30,-80],
   f0:[0,-93],f1:[-5,-101],f2:[-5,-121],f3:[-1,-141.5],f4:[0,-149],x1:[-46,-116],x2:[-72,-121],y0:[30,-102],y1:[50,-116],y2:[72,-121],h1:[-6,-160],h2:[-12.5,-170],h3:[-13,-181],h4:[-9,-196],h5:[0,-203]},
  e:'a0a1 a1a2 a2a3 a3a4 a2wa wawb a2ea eaeb waof0 of0of1 of1of2 eash0 sh0sh1 sh1sh2 a4c1 wbc1 ebc1 c1c2 c2c3 c3c4 c4t0 t0t1 t1t2 t1e1 e1e2 e2e3 e3e4 e4b0 c2w1 w1w2 c2e5 e5e6 w1w3 w3w4 e5e7 e7e8 w3w5 w5b0 e7e9 e9b0 c3w1 c3e5 b0d0 d0d1 d1g1 g1g2 g2g3 g3d2 d2d3 d0w6 w6w7 w7w8 w7w9 w9d3 d0e10 e10e11 e11e12 e11e13 e13d3 d3f0 f0f1 f1f2 f2f3 f3f4 f2x1 x1x2 f1y0 y0y1 y1y2 f4h1 h1h2 h2h3 h3h4 h4h5',
  s:{pools:'a1',gate:'a2',court:'c1',throne:'t2',robes:'w2',clocks:'e6',maps:'w4',music:'e8',agree:'g2',china:'w8',beast:'e12',bed:'f2',cook:'y2',school:'x2',garden:'h2'}},
 mon:{n:{a:[0,26],b:[0,17],c:[-11.8,14],c2:[-23,14],d:[11.8,14],d2:[23,14],e:[-11.8,-7],f:[11.8,-7],g:[0,-9],w:[-24,-9],x:[24,-9],i:[-15,-15],j:[-15,-30.5],k:[15,-15],l:[15,-30.5]},e:'ab bc bd cc2 dd2 ce df eg fg ew fx ei ij jl lk kf',s:{mgate:'a',mbell:'c2',mdrum:'d2',mcourt:'e',mhall:'g',mtea:'w',mlet:'x',medge:'l'}}};
for(const k in YGNAV){const N=YGNAV[k],E=N.E={};for(const n in N.n)E[n]=[];for(const q of N.e.split(' ')){for(let i=1;i<q.length;i++)if(N.n[q.slice(0,i)]&&N.n[q.slice(i)]){const a=q.slice(0,i),b=q.slice(i);E[a].push(b);E[b].push(a);break;}}}
/* the way from one name to another, as names */
const ygPaths=new Map();
function ygPath(k,a,b){const id=k+a+'>'+b;if(ygPaths.has(id))return ygPaths.get(id);const N=YGNAV[k],D={[a]:0},F={},Q=new Set([a]);while(Q.size){let u=null;for(const q of Q)if(u===null||D[q]<D[u])u=q;Q.delete(u);if(u===b)break;for(const v of N.E[u]){const d=D[u]+Math.hypot(N.n[u][0]-N.n[v][0],N.n[u][1]-N.n[v][1]);if(D[v]===undefined||d<D[v]-1e-6){D[v]=d;F[v]=u;Q.add(v);}}}
  const L=[b];while(L[0]!==a&&F[L[0]])L.unshift(F[L[0]]);ygPaths.set(id,L);return L;}
/* the last few steps from the way to a stop: in at the door of a hall, and round to where you stand */
function ygIn_(k,s){const p=YPP[k],T=s.T,out=[];if(T){for(const[x,z]of[[0,T.S.d/2+2.6],[0,T.S.d/2-.4],[0,T.zf-1.25],...s.via]){const a=T.l(x,z);out.push(a);}if(k==='pal'&&s.k==='agree')out.length=0;}out.push([s.x-p.X,s.z-p.Z]);return out;}
/* a walk with stops in it, as a function of time: [seconds, x, z, talking about stop or -1]. L: stop keys; v m/s; wait seconds at each */
function ygTimeline(k,L,v,wait,close){const p=YPP[k],N=YGNAV[k],T=[];let t=0,q=null;const to=(x,z,s)=>{if(q)t+=Math.hypot(x-q[0],z-q[1])/v;q=[x,z];T.push([t,x,z,s===undefined?-1:s]);};
  const K=close?[...L,L[0]]:L;let at=null;K.forEach((n,i)=>{const s=p.stops.find(q=>q.k===n),node=N.s[n];if(at){for(const a of ygIn_(k,at.s).slice(0,-1).reverse())to(...a);for(const a of ygPath(k,N.s[at.n],node))to(...N.n[a]);}else to(...N.n[node]);const I=ygIn_(k,s);for(const a of I)to(...a);if(!(close&&i===K.length-1)){T.push([t,q[0],q[1],i]);t+=typeof wait==='function'?wait(i):wait;T.push([t,q[0],q[1],-1]);}at={s,n};});return{T,len:t,L:K,k};}
const _ygp={};
function ygAt(TL,t){const T=TL.T;t=clamp(t,0,TL.len);let lo=1,hi=T.length-1;while(lo<hi){const m=(lo+hi)>>1;if(T[m][0]<t)lo=m+1;else hi=m;}const a=T[lo-1],b=T[lo],d=b[0]-a[0],f=d>1e-6?(t-a[0])/d:1,o=_ygp;o.x=lerp(a[1],b[1],f);o.z=lerp(a[2],b[2],f);o.dx=b[1]-a[1];o.dz=b[2]-a[2];o.go=Math.hypot(o.dx,o.dz)>.01&&d>1e-6;o.stop=a[3];o.in=t-a[0];return o;}
/* the clock both riders share, in seconds */
const ygClock=()=>(W.day*24+W.hour)*40;
/* the museum's guides: a tour every eight hours by the palace clocks (320 seconds), a different part of it each time; one a day and a half at the monastery's pace */
const YGROUTE={pal:[['pools','gate','court','robes'],['maps','china','agree'],['throne','clocks','music'],['beast','bed','garden'],['court','throne','maps'],['agree','school','bed','garden'],['clocks','music','beast'],['china','cook','garden']],mon:[['mgate','mbell','mcourt','mhall'],['mdrum','mlet','medge'],['mcourt','mtea','mbell'],['mhall','mlet','mdrum']]},
 YGOWN={pal:{name:'Pimlow',n:6,every:320,wait:26},mon:{name:'Ulla',n:4,every:320,wait:24}},YGN={pal:{},mon:{}};
function ygTourNow(k){const O=YGOWN[k],c=ygClock(),n=Math.floor(c/O.every),N=YGN[k];if(N.n!==n){N.n=n;const R=YGROUTE[k],L=R[((n%R.length)+R.length)%R.length],r=mulberry(n*31+(k==='pal'?7:9));N.TL=ygTimeline(k,L,1.45,O.wait);N.say=L.map(s=>{const F=YGB[k].facts.filter(f=>f[0]===s),a=Math.floor(r()*F.length)%F.length;return[F[a],F[(a+1+Math.floor(r()*(F.length-1)))%F.length]].map(f=>ygLine(f,f[3]));});N.V=Array.from({length:O.n},(_,i)=>look(r,{lat:(r()-.5)*.9}));N.sp=L.map(s=>ygSpots(YPP[k],YPP[k].stops.find(q=>q.k===s),O.n));N.y=[];N.told='';}N.t=c-n*O.every;return N;}
function ygNext(k){const N=ygTourNow(k),O=YGOWN[k],p=YPP[k],nm=s=>p.stops.find(q=>q.k===s).n;if(N.t<N.TL.len-20){let i=0;for(const q of N.TL.T)if(q[3]>=0&&q[0]<=N.t)i=q[3];const a=ygAt(N.TL,N.t);return O.name+(a.stop>=0?' is at ':' is on the way from ')+nm(N.TL.L[i]);}
  const R=YGROUTE[k],L=R[(((N.n+1)%R.length)+R.length)%R.length];return'The next leaves from '+nm(L[0])+' in '+Math.max(1,Math.round((O.every-N.t)/60))+' minute'+(O.every-N.t>90?'s':'');}
/* people looking round: each goes his own way about it, over and over, by the clock */
const YGWAND={pal:null,mon:null};
function ygWanderers(k){if(YGWAND[k])return YGWAND[k];const p=YPP[k],r=mulberry(k==='pal'?606:707),A=p.stops.map(s=>s.k),n=k==='pal'?16:5,out=[];for(let i=0;i<n;i++){const L=[];let g=0;const at=Math.floor(r()*A.length);while(L.length<3&&g++<40){const q=A[clamp(at+Math.floor((r()-.5)*7),0,A.length-1)];if(!L.includes(q))L.push(q);}const w=9+r()*16;out.push({o:look(r,{}),TL:ygTimeline(k,L,1.05+r()*.35,()=>w,true),off:r()*900,ox:(r()-.5)*1.5,oz:(r()-.5)*1.5,two:r()<.45?look(r,{}):null,y:[p.Y,p.Y]});}return YGWAND[k]=out;}
/* people who work here: [hall, x, z, yaw, kind, colours, pose] */
const YGSTAFF={pal:[['office',-.9,-2.75,Math.PI,{kind:'staff',top:0x8e2a22,leg:0x2a2420,hair:0xc9c4bd,skin:.34,size:.97},3],['shop',0,-2.75,Math.PI,{kind:'casual',top:0xd8a424,leg:0x2f3e57,hair:0x1b1512,skin:.42},3],['robes',12.2,1.2,2.2,{kind:'staff',top:0x26406e,leg:0x1d1d20,hair:0x1b1512,skin:.4},0],['clocks',-10.2,1.3,-2.4,{kind:'staff',top:0x26406e,leg:0x1d1d20,hair:0x8e8a86,skin:.3},0],['throne',9.6,3.6,2.6,{kind:'staff',top:0x26406e,leg:0x1d1d20,hair:0x1b1512,skin:.5},0],['china',-14,1.4,-2.5,{kind:'staff',top:0x26406e,leg:0x1d1d20,hair:0x33231a,skin:.36},0],['beast',-14.2,3.2,-2.4,{kind:'staff',top:0x26406e,leg:0x1d1d20,hair:0x1b1512,skin:.45},0],['cook',5.6,-.9,2.4,{kind:'staff',top:0xd6cfc0,leg:0x4a4d52,hair:0x8e8a86,skin:.4},3],[null,-27,-171,1.1,{kind:'hood',top:0x5a6a3a,leg:0x6b5b45,hair:0xc9c4bd,skin:.44},0]],
 mon:[['mhall',-4.5,-1.3,Math.PI,{kind:'coat',top:0x5a6a72,leg:0x3a4044,hair:0xf4f1e6,skin:.4,hs:1,size:.95},0],['mtea',-.7,-3.2,Math.PI*.75,{kind:'coat',top:0x6a7a80,leg:0x3a4044,hair:0x1b1512,skin:.36,hs:1},3],['mlet',3.4,-2.6,.3,{kind:'coat',top:0x5a6a72,leg:0x3a4044,hair:0x8e8a86,skin:.5,hs:1},0],[null,-11,-13,2.2,{kind:'coat',top:0x6a7a80,leg:0x3a4044,hair:0x1b1512,skin:.42,hs:1},3]]};
let ygC=null;
function ygPut(o,x,y,z,yaw,stride,pose){if(ygC[o.kind]===undefined)return;const c=ygC.im[o.kind];if(!c||ygC[o.kind]>=c.instanceMatrix.count)return;putPerson(c,ygC[o.kind]++,o,x,y,z,yaw,stride||0,pose||0);}
function ygPeople(k,dt){let C=YGCROWD[k];if(!C){C=YGCROWD[k]={};for(const n of['casual','coat','hood','staff']){const c=C[n]=crowd(BODY[n],pplMat,n==='staff'?14:34);c.count=0;c.frustumCulled=false;scene.add(c);}}ygC={im:C,casual:0,coat:0,hood:0,staff:0};const p=YPP[k],bx=bodyX(),bz=bodyZ(),near=(x,z,r)=>Math.abs(x-bx)<r&&Math.abs(z-bz)<r,own=YGT.g&&YGT.g.mine;
  /* the ones who don't move much */for(const s of YGSTAFF[k]){const T=s[0]?p[s[0]]:null,a=T?T.l(s[1],s[2]):[s[1],s[2]],x=p.X+a[0],z=p.Z+a[1];if(!near(x,z,T?46:90))continue;const o=s[4];if(o.phase===undefined){o.phase=s[1]*1.7;o.size=o.size||1;const v=variety(o);o.va={...v,z:v.z&~160,y:0};}const d=Math.hypot(bx-x,bz-z),h=s[3]+(T?T.rot:0);s.yaw=turn_(s.yaw===undefined?h:s.yaw,d<3.4?Math.atan2(-(bx-x),-(bz-z)):h,Math.min(1,dt*3));ygPut(o,x,p.Y+(T?T.y:0)+.012,z,s.yaw,0,s[5]);}
  /* people looking round; fewer after dark, and none of them in the rain if they can help it */const cl=ygClock(),A=ygWanderers(k),day=W.hour>6.5&&W.hour<21?1:.4;for(let i=0;i<A.length*day;i++){const w=A[i],t=(cl+w.off)%w.TL.len,a=ygAt(w.TL,t),x=p.X+a.x+w.ox*.5,z=p.Z+a.z+w.oz*.5;if(!near(x,z,95))continue;const go=a.go,s=a.stop>=0?p.stops.find(q=>q.k===w.TL.L[a.stop]):null,yaw=go?Math.atan2(-a.dx,-a.dz):s?Math.atan2(-(s.fx-x),-(s.fz-z)):0;w.yaw=turn_(w.yaw===undefined?yaw:w.yaw,yaw,Math.min(1,dt*5));
     for(let q=0;q<(w.two?2:1);q++){const o=q?w.two:w.o,u=q?.72:0,X=x+Math.cos(w.yaw)*u,Z=z-Math.sin(w.yaw)*u,y=surfaceH(X,Z,w.y[q]);w.y[q]=Math.abs(y-w.y[q])>2.6?surfaceH(X,Z,p.Y+30):lerp(w.y[q],y,Math.min(1,dt*9));o.phase=(o.phase||0)+(go?dt*3.7:0);ygPut(o,X,w.y[q]+.012,Z,w.yaw+(go?0:q?.5:0),go?.82:0,go?0:q?0:s&&i%3===1?1:0);}}
  /* the museum's own tour */const N=ygTourNow(k),O=YGOWN[k];if(N.t<N.TL.len){const a={...ygAt(N.TL,N.t)},s=a.stop>=0?p.stops.find(q=>q.k===N.TL.L[a.stop]):null,gx=p.X+a.x,gz=p.Z+a.z;if(near(gx,gz,110)){if(!N.o)N.o=look(mulberry(12),k==='pal'?{kind:'staff',top:0xd8a424,leg:0x4a2018,hair:0x33231a,skin:.4,size:1.02}:{kind:'coat',top:0x5a6a72,leg:0x3a4044,hair:0xf4f1e6,skin:.44,hs:1,size:.93});
       const put=(i,o,x,z,yaw,go,pose)=>{const y=surfaceH(x,z,N.y[i]===undefined?p.Y+30:N.y[i]);N.y[i]=N.y[i]===undefined||Math.abs(y-N.y[i])>2.6?surfaceH(x,z,p.Y+30):lerp(N.y[i],y,Math.min(1,dt*9));o.phase=(o.phase||0)+(go?dt*3.7:0);o.yw=turn_(o.yw===undefined?yaw:o.yw,yaw,Math.min(1,dt*6));ygPut(o,x,N.y[i]+.012,z,o.yw,go?.85:0,pose);};
       let gy=a.go?Math.atan2(-a.dx,-a.dz):0;if(s){const q=N.sp[a.stop][2];gy=Math.atan2(-(q[0]-gx),-(q[1]-gz));}put(0,N.o,gx,gz,gy,a.go,s?4:0);
       N.V.forEach((o,i)=>{const lag=1.6+i*.62;if(s){const q=N.sp[a.stop][i],b=ygAt(N.TL,N.t-lag),u=smooth(0,2.6,a.in-lag*.55),X=lerp(p.X+b.x,q[0],u),Z=lerp(p.Z+b.z,q[1],u);put(i+1,o,X,Z,u<1?Math.atan2(-(q[0]-X)||.01,-(q[1]-Z)):q[2],u<1&&(b.go||u>.02),0);}
         else{const b=ygAt(N.TL,N.t-lag),l=Math.hypot(b.dx,b.dz)||1,ls=b.stop>=0?b.stop:null,c=o.lat*.6;let X=p.X+b.x-b.dz/l*c,Z=p.Z+b.z+b.dx/l*c,go=b.go,yaw=Math.atan2(-b.dx,-b.dz);if(ls!==null||!b.go){const q=N.sp[ls===null?Math.max(0,a.stop):ls];if(q){X=q[i][0];Z=q[i][1];yaw=q[i][2];go=false;}}else if(N.t-lag-0<0)go=false;if(o.lx!==undefined&&Math.hypot(X-o.lx,Z-o.lz)<6&&dt){const m=Math.hypot(X-o.lx,Z-o.lz),v=2.2*dt;if(m>v){X=o.lx+(X-o.lx)/m*v;Z=o.lz+(Z-o.lz)/m*v;go=true;}}put(i+1,o,X,Z,yaw,go,0);o.lx=X;o.lz=Z;return;}o.lx=undefined;});
       /* what the guide's saying, if you're near enough, and not in the middle of a tour of your own */if(s&&!own&&!YGASK.on&&P.foot&&Math.hypot(gx-FT.x,gz-FT.z)<13){const n=a.in>13?1:a.in>2.5?0:-1,id=N.n+'/'+a.stop+'/'+n;if(n>=0&&N.told!==id&&!boardOpen&&HINT.t<.6){N.told=id;toast(O.name,'"'+N.say[a.stop][n]+'"');HINT.t=7.5;}}
       else if(!own&&P.foot&&N.t>N.TL.len-4&&N.told!==N.n+'end'&&Math.hypot(gx-FT.x,gz-FT.z)<13){N.told=N.n+'end';toast(O.name,k==='pal'?'"That\'s the tour. Mind the brick on your way out."':'"That\'s all there is. There\'s tea."');}}}}
function ygDrawGroup(k,G){if(G)for(const v of G.V){if(Math.abs(v.x-bodyX())>120||Math.abs(v.z-bodyZ())>120)continue;v.o.phase=v.ph;ygPut(v.o,v.x,v.y+.012,v.z,v.yaw,v.amp,v.wave>0?2:v.st==='b'?1:0);}
  for(const n of['casual','coat','hood','staff']){const c=ygC.im[n],m=ygC[n];c.count=m;c.visible=m>0;if(m){c.instanceMatrix.needsUpdate=true;c.geometry.attributes.iMisc.needsUpdate=true;}}}

/* ---- Threll writes, once, when you've come in at the gate; and the ducks are let out ---- */
YUTICKS.push((dt,live)=>{if(!live||!ypIn(YPP.pal,-4)||MSG.step!==9||SHF.on)return;if(!told('yuguide'))tell('threll',['Welcome to the Quiet City. It is free, and nothing is roped off that does not deserve it. Our own guides go round all day: stand near one and listen.','If you would like to be one: the office is in the first court, on the left. There is a book. Read the book. Then I give you some people.'],[['On my way',()=>{setWay(YGW.pal.way);tell('threll',['Good. Wipe your feet.']);},'gd'],['Just looking',()=>tell('threll',['That is what it is for.']),'gd']]);});
/* Tamber's ducks: six of them, on the first pool, round and about by the clock */
const YGDUCK={im:null};
yuLater(function*(){const p=YPP.pal,g=ypGeo(q=>{const f=0xe8e2d0,h=0x2f5a4a;ypBallS(q,0,.05,0,.115,.085,.19,0x9a8a70);ypBallS(q,0,.03,.02,.10,.06,.16,f);q.tri([-.05,.10,-.17],[.05,.10,-.17],[0,.17,-.29],0x7a6a54);for(const s of[-1,1])ypBallS(q,s*.09,.075,-.03,.032,.055,.13,0x7a6a54);q.tube([0,.08,.12],[0,.21,.165],.045,.036,9,h);ypBallS(q,0,.245,.175,.056,.053,.066,h);ypBallS(q,0,.23,.25,.028,.013,.044,0xd89a2e);for(const s of[-1,1])ypBall(q,s*.045,.258,.200,.010,.012,.010,0x120c08,0);});g.setAttribute('iS',new THREE.InstancedBufferAttribute(new Float32Array(24),4));for(let i=0;i<6;i++)g.attributes.iS.setXYZW(i,0,1,0,0);const im=new THREE.InstancedMesh(g,yuMatI,6);im.frustumCulled=false;im.position.set(p.X-25,p.Y+.27,p.Z+165);im.updateMatrixWorld();im.matrixAutoUpdate=false;scene.add(im);YUSTAT.push({m:im,x:p.X-25,z:p.Z+165,far:160});YGDUCK.im=im;yield;});
YUTICKS.push(()=>{const im=YGDUCK.im;if(!im||!im.visible||Math.hypot(bodyX()-YPP.pal.X,bodyZ()-YPP.pal.Z-165)>150)return;const c=ygClock();for(let i=0;i<6;i++){const f=t=>[11*Math.sin(t*.031+i*.5+.6*Math.sin(t*.013+i)),16*Math.sin(t*.022+i*.42+1.3*Math.sin(t*.009))],a=f(c),b=f(c+.4);_fo.position.set(a[0],.012*Math.sin(c*2+i),a[1]);_fo.rotation.set(0,Math.atan2(b[0]-a[0],b[1]-a[1]),0);_fo.scale.setScalar(1);_fo.updateMatrix();im.setMatrixAt(i,_fo.matrix);}im.instanceMatrix.needsUpdate=true;});
/* sounds of the place, once there are recordings of them: the halls, a broom, a duck */
{const A={hall:0,sweep:0,duck:6};YUTICKS.push((dt,live)=>{if(!live||!P.foot)return;const pal=ypIn(YPP.pal,0),mon=!pal&&ypIn(YPP.mon,0);if(!pal&&!mon)return;for(const k in A)A[k]-=dt;
  if(A.hall<0&&SFX['yu-hall']&&YPT.some(T=>T.on&&T.dist<.1)){A.hall=17;sfx('yu-hall',.35);}if(mon&&A.sweep<0&&SFX['yu-sweep']){A.sweep=11;sfx('yu-sweep',.4*clamp(1.2-Math.hypot(FT.x-YPP.mon.X+11,FT.z-YPP.mon.Z+13)/26,0,1));}
  if(pal&&A.duck<0&&SFX['yu-duck']){A.duck=14+Math.random()*20;const d=Math.hypot(FT.x-YPP.pal.X+25,FT.z-YPP.pal.Z-165);if(d<45)sfx('yu-duck',.5*(1-d/50));}});}
