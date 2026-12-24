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
