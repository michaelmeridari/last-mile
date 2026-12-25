/* ---------- the time of year ----------
   What the big squares (js/squares.js) are dressed for, by the real date. Both riders work it out from the same calendar, so nothing is sent.
     SEASONS       in order. from, to: [month, day], both included; to may be earlier in the year than from. The first that fits wins, so put something
                   short (a single day's fair) above the season it falls in. dress: which set of decorations, a key of SQDRESS in js/squares.js
     seasonNow()   the one that's on. It never comes back empty: a date nobody has thought of gets the quiet season
     SEA           {test}: set SEA.test='spring' in the console, or lm-season in localStorage, to see another one
     SQNEWS[k]     what each square's notice board says about each season: [title, words]
     SEAEV         the short ones on top of a season: a day or two that every square keeps (New Year, js/newyear.js). Without a dress they don't take anything down; with one it's FEST[dress], in js/festival.js, instead of the season's decorations. tell: what Maud says about it beforehand (js/whatson.js)
     seaNow()      the real date and time. SEA.at('2026-12-31T22:58') starts the calendar from there and lets it run, to see what's coming; SEA.at() puts it right
   To add an event: a line in SEASONS, and if it needs decorations of its own a function in SQDRESS. A square with no words for it says what the season says. */
const SEASONS=[
  {k:'winter',name:'Midwinter',from:[11,24],to:[1,6],dress:'winter',say:'Lights, something hot, and home before it gets silly.'},
  {k:'quiet',name:'The quiet weeks',from:[1,7],to:[2,29],dress:'quiet',say:'The lights stay up until somebody finds the ladder.'},
  {k:'spring',name:'Spring',from:[3,1],to:[5,31],dress:'spring',say:'Flowers. Please don\'t pick them. There\'s a stall.'},
  {k:'summer',name:'Summer',from:[6,1],to:[8,31],dress:'summer',say:'Bunting, shade, and a long evening to sit in.'},
  {k:'autumn',name:'Harvest',from:[9,1],to:[11,23],dress:'autumn',say:'Everything that grew is here, in a heap, being admired.'}];
const SEAEV=[{k:'newyear',name:'New Year',from:[12,31],to:[1,1],say:'Fireworks on the hour, every hour, for two days. It\'s midnight somewhere.',
  tell:{days:4,say:['Are you doing anything for New Year? There are fireworks on all the big squares, on the hour, every hour, the 31st and the 1st. All day and all night.','I asked who\'s paying for it and everybody looked at their shoes. Midnight\'s the long one. Wrap up, and take somebody.']}},
  {k:'masks',name:'The Shooing',from:[2,6],to:[2,14],dress:'masks',say:'Winter\'s outstayed. Everybody puts on a face and asks it to leave.',tell:{days:3,say:['It\'s the Shooing this week, on all the big squares. You put a face on and tell winter to go home. It never listens, but it does get embarrassed.','They\'ll lend you a face. Don\'t take the goat. I always have the goat.']}}];
const SEA={test:null,was:null,t:0,off:0,at(s){SEA.off=s?new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s)?s:s+'Z').getTime()-Date.now():0;SEA.t=0;try{SEA.off?localStorage.setItem('lm-clock',SEA.off):localStorage.removeItem('lm-clock');}catch(_){}return seaNow().toISOString();}};try{SEA.test=localStorage.getItem('lm-season');SEA.off=+localStorage.getItem('lm-clock')||0;}catch(_){}
const seaNow=()=>new Date(Date.now()+SEA.off);
const seaIn=(s,d)=>{const n=(d.getUTCMonth()+1)*100+d.getUTCDate(),a=s.from[0]*100+s.from[1],b=s.to[0]*100+s.to[1];return a<=b?n>=a&&n<=b:n>=a||n<=b;};
const seaEvent=d=>SEAEV.find(s=>seaIn(s,d||seaNow()))||null;
function seasonNow(d){const t=SEA.test&&SEASONS.find(s=>s.k===SEA.test);if(t&&!d)return t;d=d||seaNow();return SEASONS.find(s=>seaIn(s,d))||SEASONS.find(s=>s.k==='quiet');}
const seaDay=([m,d])=>d+' '+['January','February','March','April','May','June','July','August','September','October','November','December'][m-1];
const seaDates=s=>'From '+seaDay(s.from)+' to '+seaDay(s.k==='quiet'?[2,28]:s.to);
/* what comes after s: the next season, unless there's a day or two of something before that */
const seaNext=s=>{const A=wonAll().filter(q=>q.s!==s);return A.length?A[0].s:s;};
const SQNEWS={
  ald:{masks:['Seeing Off Old Drizzle','He\'s made of last year\'s raincoats, and he\'s sat here since November. Bring a lit umbrella. Boo when you\'re told to, or before.'],newyear:['New Year, Repeatedly','Fireworks on the hour, every hour, both days. The council bought them by weight. There is a band. There was a band.'],
    winter:['The Aldbury Tree','It comes from Larch Cross every year on a lorry that is slightly too short. There is a brass button at the foot of it. The council would rather you didn\'t.'],
    spring:['Bulbs','Planted by the council in October and forgotten by the council in November. They came up anyway.'],summer:['The Long Bunting','The same bunting as last year, and the year before. One of the flags is a tea towel.'],autumn:['Fenmoor Comes to Town','The biggest marrow is on the left. The argument about it is on the right.'],quiet:['Nothing On','Enjoy it while it lasts.']},
  var:{masks:['Waking the Grump','He sleeps in the wood all winter and must be told it\'s over. Wear a face he doesn\'t know. Bells are compulsory. So is running away.'],newyear:['Knallwacht','Every hour the committee lights one more than it agreed to. Hold on to your hat, and to somebody else\'s.'],
    winter:['Sternlichter','A spruce off the Rotwand, hung with straw stars. Ring the bell once and wish for something. Ring it twice and you\'re just making a noise.'],
    spring:['The Lime Wakes Up','When the first leaf opens, everybody under the tree gets a bun. People have been standing under it since Tuesday.'],summer:['Long Tables','Bring a chair. If you\'ve brought two, somebody will sit on it.'],autumn:['The Cows Come Down','They come down from the high pastures in flowers and bells, past here, at about eleven. They do not queue.'],quiet:['Quiet, Please','The marmots are asleep, and so is the committee.']},
  por:{masks:['Borrowed Faces','For nine days nobody is anybody. Please return your face to the rack, and your cousin\'s wife to your cousin.'],newyear:['Both Feet','On the stroke, everybody jumps, so as to land in the new year with both feet. The fireworks go up over the sea, where they can\'t argue with the washing.'],
    winter:['The Boat of Lights','Portamare doesn\'t put up a tree. It hauls up a boat, because boats are what people here wait for. Light a lamp on it for somebody who isn\'t back yet.'],
    spring:['Lemon Week','Every lemon you can see is for looking at. The ones for eating are behind the lemons for looking at.'],summer:['Late Evenings','The square is open until the last person goes home. That was in 1987.'],autumn:['New Oil','Bread, salt, this year\'s oil. Lunch is suspended so that people can eat.'],quiet:['After the Feast','The boat has gone back to work. It says it had a lovely time.']},
  hal:{masks:['Counting the Stripes','Halumeca has no winter to shoo. It came to help, brought a zebra, and nobody has agreed how many stripes it\'s got. A mango for the right answer. The mango is from last year.'],newyear:['The Lifting','When the drums stop, lift your gourd. Whatever was in it is last year\'s now.'],
    winter:['The Night of Gourds','Midwinter here is one warm, long evening. You whisper your grudges into a gourd and hang it up with a light in it. In the morning you open it, and they\'ve gone stale.'],
    spring:['First Rain','Everybody goes and stands in it. Then everybody discusses it until June.'],summer:['The Dry','Sit down. Stay sat down. Somebody will bring you something.'],autumn:['Mango Court','Disputes about mangoes are heard daily at the Talking Stump. Bring the mango.'],quiet:['Market as Usual','Which is to say, loudly.']},
  tav:{masks:['The Felt Horses','The real ones are resting. When the long horn goes, everybody runs. There is no finish. People have been looking for it since the forties.'],newyear:['Three Roads, One Fire','Something goes up for each of the roads, and the fire is fed until it can be seen from all of them. Bring wood. Bring a coat.'],
    winter:['Turning Night','The longest night. The three roads bring wood, and the fire is kept in so the sun can see where to come back to. Throw something on that you\'re finished with.'],
    spring:['The Shearing','You may stroke the sheep. The sheep has asked that you be brief.'],summer:['The Wind Fair','Kites, ribbons and hats. Mostly hats, and mostly leaving.'],autumn:['Kettle Swap','Bring a kettle, take a kettle. Nobody has ever gone home with a better one.'],quiet:['Wind','Mostly wind.']},
  lan:{masks:['Walking the Carp','It swam up the river to bring the spring, and somebody has to carry it the last bit. Fourteen metres. Eight people. Two of them are listening.'],newyear:['The Late Lanterns','The light came back a week ago. These are for anybody who missed it. On the hour, by the big drum.'],
    winter:['The Returning Light','Nine tiers of lanterns, one for every night the light is said to be late. On any of them you may send one up yourself. They always come down. Nobody asks where.'],
    spring:['Blossom Watching','Please watch quietly. The blossom is nervous.'],summer:['The Cool of the Evening','Fans may be borrowed. They may not be waved at the palace.'],autumn:['Moon Rehearsal','The moon will be full on the night. Until then it is practising.'],quiet:['Waiting','The court has been here for eight hundred years for people to wait in. You\'re doing it very well.']}};
/* the season, or whatever short thing is on top of it today */
const seaIs=s=>s===seasonNow()&&seaEvent()||s;
function sqNews(S,s){s=seaIs(s);const n=(SQNEWS[S.k]||{})[s.k];return n||[s.name,s.say];}
