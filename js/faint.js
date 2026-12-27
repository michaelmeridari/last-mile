/* ---------- fainting ----------
   You faint if you're frozen through for a minute out of doors, if something with an engine hits you while you're on foot, if you ride into
   something solid at a really silly speed, or if you come down a long way all at once. Never on a ride, a horse, skis, a sledge, a boat or a train, never
   in a game or on a shift, and never twice in a couple of minutes. It goes dark, gently, and you wake up in the nearest hospital (js/hospital.js),
   or at home if you've one that's nearer. The bike comes too. There's no bill.
     faint(why)     why: 'cold', 'hit', 'crash' or 'fall'. true if you do. Safe to call from anywhere: it says no when it ought to
     FNT.on         while it's going on: {why, ph: 'go', 'dark' or 'wake', t}. FNT.cold: seconds spent frozen, FNT.cool: seconds until it could happen again
     FNT.tx         what your mates are told (FN in the co-op message): a number for half a minute, and nothing the rest of the time:
                    hundreds count up so the same news twice is news, tens are why, units which hospital (HSPITS), or 9 for home
     HSPSAY[k]      what's said and written in each country's hospital. The nurse says one line about why, then one of the others */
const FNT={on:null,cold:0,w1:false,w2:false,cool:0,air:0,p:null,tx:null,txT:0,n:0,say:[],sayT:0,seen:new Map(),el:null,bed:null,t:0,last:{},near:null},
  FNCOLD=60,FNHIT=7,FNCRASH=26,FNFALL=9,FNWHY=['cold','hit','crash','fall','storm','shark'];      /* seconds, metres a second, metres a second straight into it, metres */

/* ================= who says what ================= */
const HSPSAY={
 aldmoor:{nurse:'Nurse Hattersley',desk:'Ring the bell. Once.',tea:['TEA','Free. The biscuits are for show'],plant:['DO NOT WATER','It knows'],wash:['NOW WASH YOUR HANDS','Both of them'],eyes:['K','E E','P L E','F T T H','A N K Y O U','IF YOU CAN READ THIS YOU CAN RIDE'],
  cold:['"You were the colour of skimmed milk when they brought you in. You\'re up to semi-skimmed."','"It\'s called a coat. They come in sizes."','"If you can\'t feel your hands, that isn\'t the weather being nice about it."','"Frozen solid, you were. We had to thaw you before we could tell you off."'],
  hit:['"The driver\'s ever so sorry. He brought grapes, and then he ate them."','"That was a car, love. Big, shiny, lives on the road."','"They had the right of way. It isn\'t the law, it\'s just physics."','"You want to look both ways. There are only the two."'],
  crash:['"The wall\'s fine, since you didn\'t ask."','"You stopped very suddenly. The whole street came out to look."','"There\'s a middle setting between off and that. Try it."','"I\'ve seen what\'s written on your speedometer. They don\'t mean it as a suggestion."'],
  fall:['"That\'s a lot of down for one day."','"You can\'t fly. We checked while you were asleep."','"Most people use the road. It goes to the same place, only slower."','"You landed on the only soft bit in the county. Don\'t go looking for it again."'],
  gen:['"Don\'t get up fast. Get up like it\'s a Sunday."','"You talked in your sleep. Parcels, mostly, and somebody called Derek."','"There\'s no bill. We pay our taxes, and this is what they\'re for. This and roundabouts."','"I took your boots off twice. You put them back on twice. We\'ve agreed to differ."','"The tea\'s at the front. It\'s strong enough to discharge you."','"You\'re as good as new. Which isn\'t to say new."'],
  bike:['"Your bike\'s round the side. Two porters pushed it, and they\'d like you to know it was uphill."','"Somebody\'s brought your bike. I\'ve told it about you."'],parcel:['"Your parcel\'s with the bike. I haven\'t shaken it. I\'ve wanted to."','"Your parcel\'s safe. It\'ll be late, but then so were you, nearly."'],
  chat:['"I trained for four years. Mostly it\'s telling people to sit down."','"Bed three\'s the one with the good pillow. Don\'t tell bed two."','"We had a quiet day once. It was awful."','"No, you can\'t have a sticker. You\'re a grown up. Well, go on, but there aren\'t any."','"The plant? It came in for a minor procedure in 1998."'],
  hello:'"Name? Never mind, you\'re the courier. Everybody\'s seen you go past."',owe:'"Owe us? Nothing. We pay our taxes. Now stop it, you\'ll frighten the auditors."',cuppa:['That\'s better','You could stand a spoon in it. Somebody has'],
  board:[['LOST','One set of teeth. Upper. Sentimental value. If found, please do not try.'],['VISITING HOURS','Two till four, or whenever Nurse Hattersley isn\'t looking. She is always looking.'],['QUIET PLEASE','People are trying to get better. Other people are trying to do the crossword.'],['BLOOD DONORS','Tea and a biscuit afterwards. Regulars know about the second biscuit.'],['TO WHOEVER TOOK THE SKELETON','He was load bearing. The coat stand has been doing his job since March.'],['FEELING BETTER?','Then please may we have the chair back.']]},
 norvale:{nurse:'Nurse Annelies',desk:'Please state your problem briefly',tea:['HOT TEA','For all. Even skiers'],plant:['EDELWEISS','It was picked for luck. Whose is not known'],wash:['HANDS, PLEASE','Thirty seconds. We count'],eyes:['S','N O','W A N','D M O R','E S N O W T','OMORROW ALSO SNOW BRING A HAT'],
  cold:['"You froze. In Norvale. In the snow. I have written \'surprised\' on the form, but I am not."','"The marmots are asleep under the ground. They have understood something that you have not."','"We put you by the stove, and turned you every ten minutes. Like bread."','"There is no bad weather, my mother said. She stayed in."'],
  hit:['"It was the post bus. It was on time. You were in the timetable."','"The driver has apologised to you, and then to the bus."','"On the road, one looks up. It is where the vehicles are."'],
  crash:['"You found the one straight road in the country, and then you found the end of it."','"The rock has been there eleven thousand years. It says you came out of nowhere."','"You were going very fast. The cows have made a statement."'],
  fall:['"There is a path down. There is also a bench half way, with a view. You passed it."','"I measured on the map. It is a personal best, but we do not give a prize."','"The mountain is higher at the top than at the bottom. It is good to remember which one you are on."'],
  gen:['"You will lie there until you are bored. Bored is healthy."','"There is no bill. We pay our taxes. We are quite proud of it."','"I have hung your helmet on the hook. It is the wrong hook. We will not speak of it."','"You snore in time. Hannes at the desk began to tap his foot."','"You may go when I nod. I do not nod often. There. That was it."','"Your temperature is now a temperature. Before, it was only a number."'],
  bike:['"Your motorcycle is in the bay outside. The plough brought it, and it was very gentle."','"The bike is outside. It is straight, which is more than it was yesterday."'],parcel:['"Your parcel has had a chair, and a blanket. It will be late, but it will be warm."','"The parcel is with your bike. It arrived in better order than you."'],
  chat:['"I have delivered nine babies and one goat. The goat was the least trouble."','"In winter they break the left leg. In summer, the right. I have stopped asking."','"The mountain rescue sends us people. We send them back a thank you card. It is a system."','"Hannes writes everything down. Do not say anything interesting."'],
  hello:'"Good day. You are standing, so it is not urgent. Continue."',owe:'"Nothing. We pay our taxes, and in return nobody has to ask that question. You have asked it. It is all right."',cuppa:['Hot, and tastes of hay','They say it\'s good for you. They say it about everything'],
  board:[['SKI SCHOOL','Will the beginners\' group please stop using our entrance as the finish.'],['LEFT LEGS','Plaster for left legs is out of stock until Tuesday. Kindly fall to the right.'],['FOUND','One glove. We have started a second box for these. There is now a box for the boxes.'],['THE HERBAL TEA','Is made from seventeen mountain herbs. Sixteen are known.'],['SNOW REPORT','Yes.'],['PLEASE KNOCK','The snow off your boots. Not on the door. The door is open.']]},
 dalmalio:{nurse:'Nurse Fiammetta',desk:'Sit. Breathe. Have you eaten?',tea:['TEA','For foreigners, and emergencies'],plant:['BASIL','It was fine until he watered it. Ask him'],wash:['WASH THE HANDS','Then dry them, we are not animals'],eyes:['S','I T','D O W','N Y O U','A R E T O O','THIN EAT SOMETHING THEN WE TALK'],
  cold:['"Cold! In Dalmalio! My grandmother has lit a candle, and she never lights it for less than a wedding."','"You were like a fish. Not a good fish. A fish from Monday."','"I put you in the sun by the window. Two hours, like a tomato. Look at the colour now."'],
  hit:['"The driver cried. You were asleep, so we comforted the driver."','"He says you came from nowhere. I know nowhere. My cousin has a garage there."','"A three-wheeled van! You were beaten by three wheels! With four I would understand."'],
  crash:['"You hit the wall so fast the wall has asked for a holiday."','"My uncle rides like you. We have a bed with his name on it."','"The road was going left. The whole road, all together. Only you had another idea."'],
  fall:['"Off the cliff! There are stairs! They are beautiful stairs, my cousin made them!"','"Everybody comes to see the view. You are the first to go and touch it."','"You fell past a restaurant. They say you did not even look at the menu."'],
  gen:['"No bill, no bill! We pay our taxes. Also we complain about them. It\'s the same breath."','"Slowly, slowly. Nobody ever got better in a hurry."','"You are thin. I have written it down. In the big book."','"While you slept, four people visited you. They had the wrong room. Lovely people."','"You will be fine. I say this to everybody, but to you I say it louder."','"Rest. It\'s nearly lunch. It\'s always nearly lunch, that\'s the secret."'],
  bike:['"Your motorcycle\'s in the shade outside. My cousin rode it here. Only the long way."','"The bike is by the wall. Three men have already told each other what\'s wrong with it."'],parcel:['"The parcel\'s with your bike. It\'s late, yes. Here, late means it\'s expected."','"I put your parcel out of the sun. If it was cheese, it\'s all right. If it was not cheese, why not?"'],
  chat:['"I wanted to be a singer. Then I saw how people look when you bring soup."','"The doctor is at lunch. The doctor is a very good doctor. The lunch is a very good lunch."','"Everybody here is my cousin. You, I\'m not sure yet. Turn your head."','"Bed four squeaks. We tell people it\'s the sea."'],
  hello:'"Ah, the courier! Standing up! Everybody, look, standing up!"',owe:'"Money? Put it away, you\'ll make him nervous. We pay our taxes. You want to thank somebody, eat something."',cuppa:['It\'s tea','They made it with great suspicion, but they made it'],
  board:[['THE DOCTOR IS AT LUNCH','If urgent, the doctor is at Bar Sole, second table, by the wall. Bring a chair.'],['TO MY COUSIN','You know what you did. Mamma knows also. Sunday, one o\'clock.'],['BINGO','Thursdays in the ward. Patients in bed two are asked not to shout before it\'s true.'],['FOR SALE','Scooter. Red. Fast. Reason for sale: see bed four.'],['PASTA IS NOT A MEDICINE','This notice was put up by a visiting doctor. We have left it up because it makes us laugh.'],['SILENCE','Please. (It\'s been tried.)']]},
 tortanya:{nurse:'Nurse Okkala',desk:'Everybody gets seen. Some twice',tea:['RED BUSH TEA','Sweet. Do not argue'],plant:['NEW HERE','Give it time. We did you'],wash:['WASH YOUR HANDS','You don\'t know what that goat has'],eyes:['T','H A','T W A','S N O T','A S T I C K','WALK BACKWARDS SLOWLY SAY SORRY'],
  cold:['"Cold. In Halumeca. People are coming from the next village to look at you."','"The nights fool everybody. The sun goes home and takes the blankets with it."','"We put a hot stone at your feet, and a small child to watch the stone."'],
  hit:['"It was a truck. It had seen you. It thought you\'d seen it."','"Elephants, you hear coming. Trucks are worse mannered."','"The driver stopped, helped, drank two teas and drove home slowly. You did somebody some good."'],
  crash:['"The tree has been there two hundred years. You weren\'t paying attention for any of them."','"You were going faster than the news. You got here first and had to tell us yourself."','"There\'s one wall on that road. One. People drive out specially."'],
  fall:['"The canyon has been taken off your list of short cuts. I did it for you."','"You came down like fruit. We\'ve all had a look for bruises and there aren\'t any. Very good fruit."','"Next time take the path. The goats made it, and they\'re careful people."'],
  gen:['"No bill. We pay our taxes. One man pays in chickens, and the office has got used to it."','"Sit up when the room stops walking about. It does stop."','"You slept through a storm, a goat and my singing. I\'m only hurt by one of those."','"You\'ll do. I\'ve sent worse back out, and they came back with mangoes."','"A monkey tried on your helmet. It suits him, I\'m afraid."','"The clock\'s wrong, the kettle\'s right. Go by the kettle."'],
  bike:['"Your bike came in on a cart. The ox would like it known that he\'s stronger."','"The bike\'s outside. The children have counted the buttons for you. There are eleven."'],parcel:['"Your parcel\'s with the bike. Late is fine. Here things arrive when they\'ve finished travelling."','"Nobody\'s opened the parcel. Several people have guessed."'],
  chat:['"I\'ve been bitten by nearly everything. It saves time when people come in pointing."','"The safari sends us hats with nobody in them. So far the nobody\'s always turned up."','"My mother mended people with leaves. I do it with a certificate. The leaves were quicker."','"Bed one has the breeze. Bed four has the gossip. Choose."'],
  hello:'"You came in on your own feet! Sit down anyway, we\'ve just swept."',owe:'"Nothing at all. We pay our taxes. Tell somebody the roof leaks, if you meet anybody important."',cuppa:['Red, sweet and serious','You can feel it going down to your boots'],
  board:[['THE GOAT','Is not a patient. The goat is not staff. Please stop asking the goat.'],['BITTEN?','Bring the animal, or a drawing of it. Not the animal. Whoever wrote that has been spoken to.'],['STORY NIGHT','When the lamps are lit. Beds one to four take turns. No snakes after nine.'],['WATER','Drink some. This notice has cured more people than the building.'],['MISSING','One ladder. One roof mender. They may be together.'],['THANK YOU','To whoever left the mangoes. To whoever ate them: we have your boot size.']]},
 yunhai:{nurse:'Nurse Tamsit',desk:'You may wait. Waiting is most of it',tea:['TEA','Pour for somebody else first'],plant:['RESTING','So are you'],wash:['WASH YOUR HANDS','Think about where they have been'],eyes:['L','O O','K A W','A Y N O','W L O O K B','ACK SEE IT WAS HERE ALL THE TIME'],
  cold:['"Frost gathers on whatever stands still outdoors too long. You had begun to look like a gate."','"The cloud came up and you did not go in. The cloud meant nothing by it."','"We warmed you slowly. Quick warmth goes out by the same door."'],
  hit:['"A road is a river that has made up its mind. You stepped in."','"The driver waited here until you breathed properly. Then they breathed properly too."','"The moth van is small and pale and nearly silent. That is its charm, and also the difficulty."'],
  crash:['"You arrived before you had finished setting off. It tires the body."','"There is a saying about haste. It was too long for you, so I will let the wall tell it."','"The wall asks me to say that it was not in a race."'],
  fall:['"The Long Stair has four hundred steps. You found a way with one."','"A leaf falls the same distance and is not surprised. But it is a leaf."','"You fell through some very good scenery. You should go back and look at it, from the top."'],
  gen:['"There is no bill. We pay our taxes, and once a year we pay them a compliment."','"Do not hurry to be well. It can hear you, and it slows down."','"This is the House of Lying Down. You are doing it correctly."','"You asked in your sleep what time it was. I said, night. You seemed content."','"Your boots are on. I respect it."','"Look at the ceiling a little longer. A carpenter gave it eleven weeks."'],
  bike:['"Your motorcycle was carried here by four people and a philosopher. The four people did well."','"The bike stands outside, facing the road. It has already forgiven you."'],parcel:['"The parcel sits beside your bike. It will be late. It does not know that, and is quite calm."','"Your parcel has been turned the right way up. It may be the first time today."'],
  chat:['"The doctor visits on days with a wind. It gives them something to talk about on the road."','"My teacher could tell what was wrong with a person from their hat. Yours is a helmet. So, that."','"People ask how long they must stay. I say, until the tea is finished. Then I pour."','"The window over bed two has the best cloud. Be there early."'],
  hello:'"You are upright. Then there is time. Sit, or stand, or have a cup of something."',owe:'"Nothing. We pay our taxes so that nobody needs to stand where you are standing, looking like that."',cuppa:['Pale, and very hot','You hold it for a while first. That seems to be half of it'],
  board:[['THE QUIET HOUR','Is from dawn until the following dawn. Bells excepted.'],['LOST','One umbrella, plain. Its owner is asked to consider whether it is raining.'],['FOR THE PATIENT IN BED ONE','Your heron has been fed. It is not our heron. It says it is yours.'],['CHESS','The game on the bench has been going since autumn. Do not help.'],['PLEASE DO NOT HURRY IN THE CORRIDOR','There is no corridor. Somebody hurried.'],['ADVICE','Is free. Good advice is on Wednesdays.']]}};
/* at home it's Maud, by phone */
const FNHOME={cold:['You froze solid on me. Somebody found you, and your own front door was nearer than the hospital, so that\'s where you are.','Stay in until you can feel your nose. That isn\'t a figure of speech.'],hit:['You had a disagreement with something with wheels. You weren\'t far from home, so they carried you in and put the bike away.','Look both ways, please. I\'ve only the one of you.'],crash:['I\'m told the whole street heard that. You were nearly home, so home\'s where they put you, and the bike as well.','Slower. I mean it. I\'ll be asking your speedometer.'],fall:['You came down rather a long way, by the sound of it. Home was nearest, so they tucked you in.','There are such things as stairs. I\'ll send you a picture.']};

/* ================= is this a time and a place for it? ================= */
const fntOK=()=>started&&!paused&&!boardOpen&&!LWT.on&&!DMR.on&&!TKV.on&&!SK.on&&!SK.held&&!SLD.held&&HO.me<0&&AB.foot<0&&(P.foot||AB.bike<0)&&TRV.on.foot<0&&(P.foot||TRV.on.bike<0)&&!RES.car&&!SHF.on&&!SHF.work&&!HIRE.run&&!snek.on&&!(typeof EXT!=='undefined'&&EXT.in)&&!(typeof TYM!=='undefined'&&TYM.in)&&!CLUB.dance&&!P.inside&&!HM.cur&&!(typeof YA!=='undefined'&&YA.on>=0);
function faint(why,must){if(FNT.on||!must&&(FNT.cool>0||!fntOK()))return false;
  FNT.on={why,ph:'go',t:0,d:why==='cold'?2.6:why==='fall'?.9:1.1};FNT.say.length=0;if(phoneOpen)setPhone(false);if(NPAD.on)npAway();if(CAM.on)camOff();
  if(why==='cold')toast('Everything goes white','And then it goes the other way');else sfx('step-grass',.8);return true;}

/* ================= where you wake up ================= */
const fntPick=a=>{const l=a.filter(s=>!FNT.last[s]);if(!l.length){for(const s of a)delete FNT.last[s];l.push(...a);}const s=l[Math.floor(Math.random()*l.length)];FNT.last[s]=1;return s;};      /* not the same line again until they've all been said */
const fntHosp=(x,z)=>HSPITS.filter(H=>!visaBars(H.x,H.z)).map(H=>({H,d:Math.hypot(H.x-x,H.z-z)})).sort((a,b)=>a.d-b.d)[0];
const fntHome=(x,z)=>HOMES.filter(h=>HOWN.own.has(h.k)&&hbOf(h)).map(h=>{const B=hbOf(h);return{h,d:Math.hypot(B.x-x,B.z-z)};}).filter(o=>!visaBars(hbOf(o.h).x,hbOf(o.h).z)).sort((a,b)=>a.d-b.d||(a.h.k===HOWN.home?-1:1))[0];
/* where somebody lies in bed n: hips, in the world */
const hspBedAt=(H,n)=>{const[x,z]=hspW(H,HSPT.BX[n],-HSPT.HD+HSPT.I+.98);return{x,z,y:H.y+.20};};
const hspWho=(H,n)=>{const b=hspBedAt(H,n);return[...COOP.mates.values()].find(m=>m.s.foot&&m.s.lie&&Math.hypot(m.s.fx-b.x,m.s.fz-b.z)<.6);};
function fntWake(){const F=FNT.on,x=bodyX(),z=bodyZ(),A=fntHosp(x,z),B=fntHome(x,z),home=B&&(!A||B.d<A.d&&F.why!=='storm'&&F.why!=='shark'),H=home?null:A.H,job=P.job&&!P.job.shift?P.job:null;
  /* an hour or two goes by, if it's your clock, and nobody's out riding by it */
  const mine=!coopGuest()&&[...COOP.mates.values()].every(m=>Math.hypot((m.s.foot?m.fx:m.x)-x,(m.s.foot?m.fz:m.z)-z)<60);
  MSG.later=null;if(CINE.sit)CINE.sit=null;if(job&&job.at==='hand')job.at=job.going?'bike':'bay';AB.bike=AB.foot=TRV.on.bike=-1;P.v=P.rev=P.revHold=P.steer=P.lean=P.slide=0;P.limiter=0;P.idx=-1;P.shake=P.crashT=0;FT.hop=0;homeLeave();
  F.job=!!job;F.home=home?B.h:null;F.H=H;
  if(home)homeStart(B.h);
  else{let n=0;while(n<3&&hspWho(H,n))n++;let k=0;const at=q=>[...COOP.mates.values()].some(m=>Math.hypot(m.x-q.x,m.z-q.z)<1.1);while(k<3&&at(hspBayAt(H,k)))k++;hspBike(H,k);hspLie(H,n);}
  P.warm=80;if(mine){const h=1+Math.random();W.hour+=h;if(W.hour>=24){W.hour-=24;W.day++;}W.rainT=0;W.wxTimer=Math.max(W.wxTimer,60);if(job&&job.going)job.left-=h/.025;}
  FNT.n=FNT.n%9+1;FNT.tx=FNT.n*100+FNWHY.indexOf(F.why)*10+(home?9:H.i);FNT.txT=30;RSM.t=1;}
function hspBike(H,k){const b=hspBayAt(H,k);P.pos.set(b.x,surfaceH(b.x,b.z,H.gy),b.z);P.yaw=b.yaw;P.pitch=0;Object.assign(DRY,{x:b.x,z:b.z,yaw:b.yaw,nx:b.x,nz:b.z,nyaw:b.yaw,t:.7});}
function hspLie(H,n){const b=hspBedAt(H,n),yaw=H.rot+Math.PI;P.foot=true;P.inside=H.sh;FT.x=b.x;FT.z=b.z;FT.y=H.y;FT.stair=FT.lx=FT.lz=undefined;FT.yaw=yaw;FT.pitch=-.10;lookYaw=lookPitch=0;trafficFill=true;
  CINE.sit={x:b.x,y:b.y,z:b.z,yaw,t:0,chair:true,lie:'lounge',from:hspW(H,HSPT.BX[n]+.86,-HSPT.HD+1.75),bed:n};FNT.bed={H,n};}

/* ================= every frame ================= */
const fntSlow=()=>1-.48*smooth(12,FNCOLD,FNT.cold);
function fntSay(who,s){FNT.say.push([who,s]);}
function fntTick(dt,live){const F=FNT.on,f=$('fade');
  if(live){FNT.cool=Math.max(0,FNT.cool-dt);if(FNT.txT>0&&(FNT.txT-=dt)<=0)FNT.tx=null;}
  if(!F){fntCold(dt,live);fntFall(dt,live);}
  else{for(const k in keys)if(F.ph!=='wake'||F.t<1.4)keys[k]=false;if(!paused)F.t+=dt;
    if(F.ph==='go'){f.style.transition='none';f.style.opacity=smooth(0,F.d,F.t);if(!P.foot)P.v*=Math.exp(-dt*2.4);if(F.t>F.d+.2){fntWake();F.ph='dark';F.t=0;f.style.opacity=1;}}
    else if(F.ph==='dark'){f.style.opacity=LWT.on?0:1;if(!LWT.on&&F.t>1.2&&(!landMissing(bodyX(),bodyZ())||F.t>8)){F.ph='wake';F.t=0;fntNews(F);}}
    else{/* eyes open, shut again, and then properly */const t=F.t;f.style.opacity=clamp(t<.9?1-.7*smooth(0,.9,t):t<1.5?.3+.55*smooth(.9,1.5,t):.85*(1-smooth(1.5,3,t)),0,1);if(t>3.05){f.style.opacity=0;f.style.transition='opacity .25s';FNT.on=null;FNT.cool=150;}}}
  /* whoever's talking, one line after another */
  if(FNT.say.length&&live&&(!FNT.on||FNT.on.ph==='wake'&&FNT.on.t>1.6)&&(FNT.sayT-=dt)<=0){const[w,s]=FNT.say.shift();toast(w,s);HINT.t=FNT.sayT=2.4+s.length*.045;if(!FNT.say.length)FNT.sayT=0;}
  /* going pale round the edges */
  {const k=smooth(8,FNCOLD,FNT.cold);if(k>0||FNT.el&&FNT.pale){if(!FNT.el){const e=FNT.el=document.createElement('div');e.className='hud';e.id='pale';e.style.cssText='inset:0;opacity:0;background:radial-gradient(ellipse at 50% 50%,rgba(236,242,250,0) 28%,rgba(236,242,250,.55) 62%,rgba(244,248,252,.98) 100%)';f.before(e);}
    FNT.pale=k;FNT.el.style.opacity=(k*(.82+.18*Math.sin(FX.time.value*1.7))).toFixed(3);}}
  if((FNT.t-=dt)<=0||F){FNT.t=.25;fntHeard();fntBeds();}}
/* frozen through, and still out in it */
function fntCold(dt,live){if(!live)return;const out=fntOK();
  if(P.inside||HM.cur||P.warm>3)FNT.cold=Math.max(0,FNT.cold-dt*30);else if(out&&P.warm<.6)FNT.cold+=dt;else if(P.warm>=.6)FNT.cold=Math.max(0,FNT.cold-dt*2);
  if(FNT.cold<=0){FNT.w1=FNT.w2=false;return;}
  if(FNT.cold>12&&!FNT.w1){FNT.w1=true;MSG.opt.dispatch=MSG.opt.dispatch.filter(o=>o[2]!=='cold');tell('dispatch',['You\'ve stopped shivering. That isn\'t the good sign it sounds like.','Get indoors, or get something hot down you. Now, please, or you\'ll be waking up in hospital.'],[['Where\'s the nearest café?',()=>goNearest('cafe'),'cold'],['I\'m on my way in',null,'cold']],true);}
  if(FNT.cold>38&&!FNT.w2){FNT.w2=true;toast('Your feet have gone heavy','Get in somewhere warm, quickly');HINT.t=5;}
  if(FNT.cold>=FNCOLD&&faint('cold'))FNT.cold=0;}
/* a long way down in a short time: how far you've dropped while there was next to nothing under you. Being put somewhere else doesn't count */
function fntFall(dt,live){if(!live||dt<=0)return;const o=P.foot?FT:P.pos,x=o.x,z=o.z,y=o.y,p=FNT.p;if(!fntOK()||y===undefined){FNT.p=null;FNT.air=0;return;}
  if(!p||p[3]!==P.foot||Math.hypot(x-p[0],z-p[2])>(P.foot?1.5:6)){FNT.p=[x,y,z,P.foot];FNT.air=0;return;}
  const h=Math.max(.02,Math.hypot(x-p[0],z-p[2])),d=p[1]-y;if(d>.02&&d/h>(P.foot?2.4:1.7))FNT.air+=d;else FNT.air*=Math.exp(-dt*9);p[0]=x;p[1]=y;p[2]=z;
  if(FNT.air>FNFALL+(P.foot?0:3)){FNT.air=0;if(!P.foot&&faint('fall'))bikeHurt(24);else faint('fall');}}
/* what you hear when you come round */
function fntNews(F){if(F.home){tell('dispatch',FNHOME[F.why].concat(F.job?['Your parcel\'s on the bike. Late is better than flat.']:[]),null,true);note('Hospital','They looked in on you. No charge: we pay our taxes');return;}
  const T=HSPSAY[F.H.k];fntSay(T.nurse,fntPick(T[F.why]||FNSEA[F.why]));fntSay(T.nurse,fntPick(F.job&&Math.random()<.75?T.parcel:Math.random()<.35?T.bike:T.gen));note('Hospital',F.H.name+'. Your bike\'s in the bay outside. No charge: we pay our taxes');
  tell('dispatch',[FNBED[F.why]+' You\'re in bed at '+F.H.name+(landOf(F.H.x,F.H.z)!=='aldmoor'?', in '+LANDS[F.H.k].name:'')+'.','Your bike\'s in the bay outside'+(F.job?', and your parcel\'s safe. Late is better than flat.':'. Get up when you\'re ready, there\'s no rush.')],null,true);}
/* and the same from us, on the phone, for whoever missed what the nurse said */
/* out at sea it's the same news whoever's nursing */
const FNSEA={storm:['"The coastguard found you holding a cushion and giving it orders."','"You drank a good deal of the sea. It will want some of it back."','"It was on the radio. It was on every radio. They said: do not go out there."'],
  shark:['"It let go of you. The doctor says that\'s rude, if you think about it."','"Four teeth. We\'ve put them in a jar for you. The jar is by the bed."','"He only wanted to see what you were. He knows now. He didn\'t finish."']};
const FNBED={cold:'You froze right through and went over. Somebody found you in time.',hit:'You were run over. Something with wheels, while you were on foot.',crash:'You rode into something that wasn\'t going anywhere, and it won.',fall:'You fell a long way, and the ground was at the bottom of it.',storm:'You sailed into a storm, a long way out. The coastguard went and got you.',shark:'You went out too far, and something with a lot of teeth came to see who you were.'};
/* your mates' news */
{const f=myState;myState=function(){const s=f();s.FN=FNT.tx;return s;};}
function fntHeard(){for(const[id,s]of COOP.peers){const v=s.raw&&s.raw.FN;if(!Number.isInteger(v)||v<100||v>999){if(FNT.seen.has(id)&&!FNT.on)FNT.seen.delete(id);continue;}if(FNT.seen.get(id)===v)continue;FNT.seen.set(id,v);if(!started)continue;
    const why={cold:'frozen right through',hit:'something with wheels, while they were on foot',crash:'they rode into something that wasn\'t going anywhere',fall:'they came down a long way without using the stairs',storm:'they sailed into a storm, miles out',shark:'a shark. A real one'}[FNWHY[Math.floor(v/10)%10]]||'nobody\'s sure why',H=HSPITS[v%10],pl=H&&placeList().find(p=>p.k==='hospital'&&p.x===H.x);
    if(H)tell('dispatch',[s.name+' has fainted: '+why+'. They\'re in bed at '+H.name+(landOf(H.x,H.z)!=='aldmoor'?', in '+LANDS[H.k].name:'')+', and being told off nicely.'],pl&&!visaBars(H.x,H.z)?[['I\'ll go and visit',()=>{setWay(pl.way);tell('dispatch',['It\'s on your GPS. Take grapes. Don\'t eat them on the way.']);},'visit'],['They\'ll live',null,'visit']]:null);
    else tell('dispatch',[s.name+' has fainted: '+why+'. They were near home, so they\'re there, in their own bed, with orders to stay in it.']);}
  for(const id of FNT.seen.keys())if(!COOP.peers.has(id))FNT.seen.delete(id);}
/* the blankets, and where the nurse stands. If two of you were put in one bed, whoever joined later moves over */
function fntBeds(){for(const H of HSPITS){if(!H.nurse||!H.sh.inner.visible)continue;const s=CINE.sit,me=s&&s.bed!==undefined&&P.inside===H.sh?s.bed:-1,L=[0,1,2,3].map(n=>n===me?1:hspWho(H,n)?2:0);
    if(me>=0){const m=hspWho(H,me);if(m&&(m.s.t0<COOP.t0||m.s.t0===COOP.t0&&m.name<COOP.name)){const n=L.indexOf(0);if(n>=0){hspLie(H,n);continue;}}}
    L.forEach((v,n)=>{H.cover[n].visible=!!v;});const n=me>=0?me:L.indexOf(2),p=H.nurse.position;if(n>=0){const x=HSPT.BX[n]+(n===1||n===3?-.62:.62);p.set(x,0,-HSPT.HD+3.35);H.nurse.rotation.y=Math.atan2(x-HSPT.BX[n],2.4);}else if(!(me<0&&P.inside===H.sh&&L.every(v=>!v)&&FNT.near==='nurse')){p.set(...HSPN);H.nurse.rotation.y=.5;}}}
{const f=rsmTick;rsmTick=function(dt,live){f(dt,live);fntTick(dt,live);};}
/* heavier feet */
{const f=footing;footing=()=>{const q=f();if(FNT.cold<12)return q;return[q[0],q[1]*(1+1.1*smooth(12,FNCOLD,FNT.cold))];};}
/* nothing you press does anything while you're out, but the pause screen's still there */
addEventListener('keydown',e=>{if(!FNT.on||FNT.on.ph==='wake'&&FNT.on.t>1.4)return;const k=gameKey(e);if(k==='p'||k==='escape')return;e.stopImmediatePropagation();e.preventDefault();},true);

/* ================= in the hospital ================= */
function hspSpot(){const H=P.foot&&P.inside&&P.inside.hosp;if(!H||CINE.sit)return null;const[x,z]=toLocal(H.sh,FT.x,FT.z);
  if(x>-7.6&&x<-2.6&&z>2.2&&z<3.9)return{w:'desk',H,say:'E: Ask at the desk'};
  for(let n=0;n<4;n++){const m=hspWho(H,n);if(m&&Math.hypot(x-HSPT.BX[n],z+5.9)<1.9)return{w:'mate',H,m,say:'E: Plump up '+m.name+'\'s pillow'};}
  if(H.nurse&&Math.hypot(x-H.nurse.position.x,z-H.nurse.position.z)<1.7)return{w:'nurse',H,say:'E: Talk to '+HSPSAY[H.k].nurse};
  if(Math.abs(x-2.75)<1.2&&z>-.8&&z<1.0)return{w:'tea',H,say:'E: Pour yourself a tea'};if(Math.hypot(x+7.95,z-6.45)<1.2)return{w:'plant',H,say:'E: Have a word with the plant'};return null;}
{const f=borderPrompt;borderPrompt=()=>{const q=started&&hspSpot();FNT.near=q&&q.w;return q?q.say:f();};}
{const f=borderUse;borderUse=()=>{if(FNT.on)return true;const q=started&&!boardOpen&&!phoneOpen&&hspSpot();if(!q)return f();hspUse(q);return true;};}
{const f=sitPrompt;sitPrompt=(pr,live)=>CINE.sit&&CINE.sit.bed!==undefined?live?'E: Get up':'':f(pr,live);}
function hspTea(H){const T=HSPSAY[H.k];P.warm=Math.min(100,P.warm+60);sfx('cup-saucer',.6);toast(...T.cuppa);HINT.t=4;}
function hspUse(q){const H=q.H,T=HSPSAY[H.k];
  if(q.w==='tea')return hspTea(H);
  if(q.w==='nurse'){const s=fntPick(T.chat);toast(T.nurse,s);HINT.t=2.4+s.length*.045;return;}
  if(q.w==='mate'){sfx('step-grass',.4);const s=pick(['It was fine. Now it\'s your fault','They\'ve asked for the other side','Nobody asked you to, and it was kind']);toast(q.m.name+'\'s pillow',s);HINT.t=4;return;}
  if(q.w==='plant'){const s=pick(['It leans away slightly','No reply. You both know why','One leaf comes off. You put it back','It seems pleased, or it\'s the draught']);toast('You tell it that it\'s doing well',s);HINT.t=4;return;}
  const say=(w,s)=>()=>{closeBoard();toast(w,s);HINT.t=2.6+s.length*.045;},w=P.warm,l=[...Array(4).keys()].map(n=>[n,hspWho(H,n)]).filter(o=>o[1]);
  openMenu(H.name,[{label:'A cup of tea',sub:'Hot, free, and already poured',price:'Free',act:()=>{closeBoard();hspTea(H);}},
    ...l.map(([n,m])=>({label:'I\'m here to see '+m.name,sub:'Through there, bed '+(n+1),act:say('At the desk','"Bed '+(n+1)+'. Five minutes, and no jokes. It hurts when they laugh."')})),
    {label:'How do I look?',sub:'They\'ll be honest',act:say('At the desk',w<20?'"Blue. Have the tea. Have two."':w<50?'"Chilly round the edges. Tea\'s behind you."':P.dmg>65?'"You\'re fine. Whoever\'s looking after your bike isn\'t."':'"In the pink. Off you go, before somebody finds something."')},
    {label:'What do I owe you?',sub:'You\'d think there\'d be a form',act:say('At the desk',T.owe)},
    {label:'Just passing',sub:'',act:say('At the desk',T.hello)}]);}
