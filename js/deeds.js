/* ---------- what you've done, and what people say about it ----------
   One short list of the things you two have been up to. Achievements count them (js/awards.js), and people out on the street talk about them.
     deed(k,d)     something's happened, here and now. k is a kind out of DKIND, d a number or a short name to go with it
     DEEDS.L       the list: {id, k, who, x, z, d, t: when, on a clock that only runs while you play, o: 1 if it was you}
   A tale goes by road, 45 metres a second, so the next town hears it in minutes and Yunhai in half an hour. It gets worse with distance: DKIND has four
   versions of each, from nearly true to not at all. A town always tells a thing the same way, and the next one tells it differently.
     talk()        (people.js) now and then somebody has a tale for you
     GOS           two people stopped on the pavement with their heads together. E listens in, and E again tells them something of your own
   Your mate's deeds come over the link one at a time (key DE), as a kind and numbers: the words are always this copy's own. */
const DKIND={
 race:[['{n} won at Wethercote Park. Out in front, and stayed there','Did you see {n} on the last lap at Wethercote? I had my eyes shut'],
  ['{n} won at Wethercote by a whole lap, they say. In the rain. There wasn\'t any rain','{n} won that race with one glove on'],
  ['{n} was winning by so much they stopped for a sandwich. A sit down one','They\'ve asked {n} to start last from now on. In the car park'],
  ['{n} owns the racetrack now. The bear does the paperwork','{n} won a race before it had started. They had to hold it afterwards, out of politeness']],
 bear:[['There\'s a bear on {n}\'s motorbike. Strapped in and everything. A small one','I saw {n} go by with a bear on the tank. I waved. He didn\'t'],
  ['{n} doesn\'t go anywhere without that bear. He picks the way, apparently','That bear of {n}\'s has his own helmet. I haven\'t seen it, but it stands to reason'],
  ['It\'s the bear who does the steering. {n} just sits there','{n}\'s bear is wanted in two countries. Parking'],
  ['There\'s a bear delivering parcels. He\'s got a person strapped to the tank','{n}? Oh, that\'s what the bear calls the human']],
 bike:[['{n}\'s bought another motorbike. {d}, I think it was','That\'s {n} with the new {d}. Very shiny. For now'],
  ['{n}\'s got so many motorbikes they\'ve had to give them turns','{n} bought a {d} because the last one was facing the wrong way'],
  ['{n} buys a new one every time the old one runs out of petrol','They say {n} has a motorbike for each day of the week, and two for Sunday'],
  ['{n} is a motorbike. That\'s what I was told, and he was very sure','There aren\'t any motorbikes left. {n} has them all, in a shed']],
 home:[['{n}\'s bought {d}. Moved in with one bag and no curtains','Somebody\'s finally taken {d}. {n}, it was'],
  ['{n}\'s taken {d}, and the one next door, for the quiet','{n} bought {d} without looking inside. Just nodded at it'],
  ['{n}\'s buying up the whole street. We\'re next. I\'ve hoovered','{n} has so many houses they stay in a hotel to save choosing'],
  ['{n} owns the hill, the houses on it, and the weather','There\'s a castle, and {n} lives in it, with a moat, and something in the moat']],
 police:[['{n} got pulled over near {p}. I slowed right down and had a good look','The police had a word with {n}. It looked like quite a long word'],
  ['It took two police cars to stop {n}. Well, one, but it was a big one','{n} told the officer they were late for a sandwich. It was true'],
  ['{n}\'s on the run. At a very reasonable speed, now','They\'ve named a speed camera after {n}'],
  ['{n} robbed a bank, they say. In and out in four minutes. Queued and everything','{n} is the police now. It was easier for everybody']],
 tow:[['{n} had to be fetched by the truck near {p}. The bike was making a noise like a kettle','That was {n} on the back of the recovery truck. Waving'],
  ['The truck comes for {n} so often they\'ve got a mug there','{n}\'s bike fell to bits near {p}. They found nearly all of it'],
  ['{n} pushed that motorbike home from {p}. It took nine days','{n}\'s bike exploded. Quietly. It had been brought up properly'],
  ['{n} rode into a volcano. We haven\'t got one. They brought it with them','There\'s nothing left of {n}\'s bike but the bell. It still rings at night']],
 pyr:[['{n} got to the top of the pyramid at Quemataya. All the way up, and then all the way down','{n}\'s been inside the pyramid. Came out with a scarf and a funny look'],
  ['{n} went into that pyramid for a dare and came out with a job offer','There were frogs in there, {n} says. Stone ones. One winked'],
  ['{n} found the way in, the way out, and a third one nobody\'d asked for','{n} did the pyramid in the dark, backwards, holding a cup of tea'],
  ['{n} built the pyramid. It explains a lot when you think about it','They had to dig {n} up. Four thousand years old, and still asking for a receipt']],
 river:[['{n} took the camp\'s post down the river, in a kayak. Issamay was made up','The post got through to the lake. {n} paddled it'],
  ['{n} went over the falls with the post held up in one hand','{n} delivered a letter by river that said "gone away"'],
  ['{n} posted themselves down the river. They were short of a stamp','{n} paddled UP the falls. The water was very embarrassed'],
  ['The river goes where {n} tells it to now. There\'s been a letter','{n} drank the river and walked the post across']],
 dunk:[['{n} fell out of a kayak. I\'m told the splash was very good','{n} went in the river. The boat carried on without them'],
  ['{n} was under so long an otter came to see','{n}\'s been in that river more than the fish have'],
  ['{n} lives in the river now. Comes up on Fridays','A fish fell in love with {n}. It\'s been very difficult for all of them'],
  ['{n} is a kind of otter. It came out in the end','They\'ve moved the river. {n} kept falling in it']],
 sheep:[['{n}\'s been shearing. The sheep looked surprised, but tidy','{n} did a whole pen of sheep. One of them asked for a mirror'],
  ['{n} sheared forty sheep before breakfast. And a man called Colin','{n} gave a sheep a fringe. Now they all want one'],
  ['{n} sheared a cloud. It came down over {p} and just stood there','There\'s a sheep with {n}\'s name shaved in it. It\'s very proud'],
  ['{n} knitted the sheep back together afterwards. It\'s a jumper with legs','Those aren\'t sheep. It\'s {n}, forty times, in a coat']],
 swim:[['{n} went for a swim near {p}. In all that kit','I saw {n} go in the water. On purpose, I think'],
  ['{n} swam out until they were a dot. Then the dot waved','{n} went swimming near {p} and came out with somebody else\'s hat'],
  ['{n} swam the whole way to the island. The ferry followed, to be on the safe side','{n} can hold their breath from Monday to Wednesday'],
  ['{n} swam home with the ferry under one arm','{n} pulled the plug out. That\'s why the tide goes']],
 pet:[['{n} stopped the bike to make a fuss of {d}. Held everything up','{n}\'s friends with {d} now. I\'ve been trying for years'],
  ['{n} knows every animal by name. {d} sends a card','{n} was late with a parcel because of {d}. Nobody minded'],
  ['The animals had a meeting about {n}. It went well','{d} follows {n} about. At a distance. It thinks it\'s being clever'],
  ['{n} was brought up by {d}','{n} IS {d}. Have you ever seen them both at once?']],
 dance:[['{n} was dancing at the club. If that was dancing','I saw {n} on the dance floor. You don\'t un-see it'],
  ['{n} danced till they put the chairs on the tables. Then on the tables','{n} has one dance. It\'s got four legs in it'],
  ['{n} danced so hard the floor\'s been asked to rest','They\'ve named a dance after {n}. You need a doctor\'s note'],
  ['{n} danced across the border and nobody dared ask for a visa','The sun came up early so it could watch {n}']],
 done:[['{n}\'s done {d} deliveries now. I counted. I had a quiet week','That\'s {d} parcels {n}\'s brought. Most of them the right way up'],
  ['{n} delivered {d} parcels in a day. Before lunch. Lunch was a parcel','{n} never knocks. The door just knows'],
  ['{n} delivered a parcel yesterday that nobody\'s sent yet','{n} once delivered a house. They signed for it and moved in'],
  ['{n} delivers the post, the milk, and since last spring, the mornings','There\'s no such thing as post. It\'s all {n}']],
 lie:0};
/* what you can start yourself: [what the menu says, then the four versions] */
const DLIES=[
 ['{n} can ride with no hands, for hours',['{n} can ride with no hands. For hours, somebody said','{n} rides with no hands and no feet. Just a sort of lean','{n} doesn\'t need a motorbike at all. It\'s there for company','{n} floats. We\'ve all agreed not to mention it']],
 ['{n} is secretly royal',['Don\'t say it was me, but {n}\'s royal. On the mother\'s side','{n}\'s a duke, or a duchess. One of the ones with a hat','{n} gave up a throne to bring us our parcels. It didn\'t recline','{n} is king of somewhere, and somewhere wants them back by Thursday']],
 ['Maud has never once left her chair',['Maud at the depot\'s never left that chair, I heard','Maud IS the chair. The voice is a recording','There\'s eleven Mauds. They do shifts. You can tell by the cough','Maud isn\'t a person. It\'s short for something, and nobody dares ask what']],
 ['The ferry has a swimming pool',['There\'s a swimming pool on the ferry, somebody said. Down with the lorries','There\'s two pools on that ferry. One\'s for the captain','The ferry IS a swimming pool. They\'ve just put it on the outside','They\'ve filled the ferry with water, and now it floats underneath']],
 ['A whale\'s been seen in the car park',['Somebody saw a whale in a car park. Two spaces, it took','That whale\'s been parked there since March. No ticket','The whale runs the car park. It\'s very fair. Two pounds an hour','The whale\'s standing for mayor, and I can\'t see who\'d beat it']],
 ['{n} doesn\'t like cake',['{n} doesn\'t like cake. I know. I had to sit down as well','{n} was offered cake and said "no, thank you". In front of children','{n}\'s banned from every bakery from here to the sea. They tried to reason with them','There was a war about it. {n} and the cakes. There\'s a statue. Of the cake']]];
/* and when there's nothing on: */
const DSTOCK=['They say the ferry captain can\'t swim. He says that\'s why he took up ferries','Somebody\'s been leaving bears about. Nobody knows who. Nobody\'s complained','The man at the bank smiled on Tuesday. They sent him home','I heard they\'re moving the roundabout. Just a bit. To see if anybody notices','My cousin says there\'s a bus coming. He\'s been saying it for eleven years','That new railway goes all the way to the sea and then, can you believe it, comes back'];
const DK=Object.keys(DKIND),DEEDS={L:[],T:0,c:{},pl:new Set(),ln:new Set(),heard:[],q:0,w:null};
const cleanTale=s=>String(s||'').replace(/[^\p{L}\p{N} ',.&()-]/gu,'').trim().slice(0,30);
const deedIn=q=>{if(!q||typeof q!=='object'||!DK.includes(q.k)||typeof q.id!=='string'||!/^[a-z0-9]{4,8}$/.test(q.id))return null;const d=typeof q.d==='number'?num(q.d,0,1e6,0):cleanTale(q.d);if(q.k==='lie'&&!DLIES[d])return null;return{id:q.id,k:q.k,who:cleanName(q.who)||'some courier',x:num(q.x,-1e6,1e6,0),z:num(q.z,-1e6,1e6,0),d,t:num(q.t,-1e7,1e9,0),o:q.o?1:0};};
try{const o=JSON.parse(localStorage.getItem('lm-deeds')||'null');if(o){DEEDS.T=num(o.T,0,1e9,0);for(const k in o.c||{})if(/^[a-z0-9]{1,8}$/i.test(k))DEEDS.c[k]=num(o.c[k],0,1e9,0);for(const p of o.pl||[])if(typeof p==='string')DEEDS.pl.add(p.slice(0,40));for(const l of o.ln||[])if(LANDS[l])DEEDS.ln.add(l);DEEDS.L=(Array.isArray(o.L)?o.L:[]).map(deedIn).filter(Boolean).slice(-24);}}catch(_){}
function deedKeep(){if(!DEEDS.dirty)return;DEEDS.dirty=false;try{localStorage.setItem('lm-deeds',JSON.stringify({T:Math.round(DEEDS.T),c:DEEDS.c,pl:[...DEEDS.pl],ln:[...DEEDS.ln],L:DEEDS.L}));}catch(_){}}
addEventListener('pagehide',()=>{if(started){DEEDS.dirty=true;deedKeep();}});
/* a count: n more of k, or at least v of it */
const tally=(k,n)=>{DEEDS.c[k]=(DEEDS.c[k]||0)+(n===undefined?1:n);DEEDS.dirty=true;},tallyMax=(k,v)=>{if(v>(DEEDS.c[k]||0)){DEEDS.c[k]=v;DEEDS.dirty=true;}},counted=k=>DEEDS.c[k]||0;
function deedAdd(q){const i=DEEDS.L.findIndex(o=>o.id===q.id);if(i>=0)return;DEEDS.L.push(q);if(DEEDS.L.length>24)DEEDS.L.shift();DEEDS.dirty=true;}
function deed(k,d,who){if(!started)return;/* the same again so soon isn't news */if(DEEDS.L.some(q=>q.o&&q.k===k&&q.d===(d||0)&&DEEDS.T-q.t<900))return;deedAdd({id:Math.random().toString(36).slice(2,8).padEnd(4,'0'),k,who:who||COOP.name||'that courier',x:Math.round(bodyX()),z:Math.round(bodyZ()),d:typeof d==='string'?cleanTale(d):d||0,t:Math.round(DEEDS.T),o:1});}

/* ---- the tale itself ---- */
const deedFar=(q,x,z)=>Math.hypot(q.x-x,q.z-z),deedKnown=(x,z)=>DEEDS.L.filter(q=>(DEEDS.T-q.t-25)*45>deedFar(q,x,z)&&DEEDS.T-q.t<21600);
const deedLevel=(q,x,z)=>{const d=deedFar(q,x,z);return Math.min(3,(d<2500?0:d<14000?1:d<42000?2:3)+(DEEDS.T-q.t>5400?1:0));};
const _dh=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;};
function deedSay(q,x,z){const l=deedLevel(q,x,z),pl=placeOf(x,z),at=placeOf(q.x,q.z);let s;if(q.k==='lie')s=DLIES[q.d][1][l];else{const V=DKIND[q.k][l];s=V[_dh(q.id+(pl?pl.name:''))%V.length];}
  const d=q.k==='bike'?bikeName(FLEET[q.d]?q.d:0):q.k==='home'?(HOMES[q.d]||HOMES[0]).name.split(',')[0]:q.d;return{s:s.replace(/\{n\}/g,()=>q.who).replace(/\{d\}/g,()=>d).replace(/\{p\}/g,()=>at?at.name:'the crossroads'),l};}
/* something to say here: news first, and not what you've just been told */
function deedPick(x,z){const K=deedKnown(x,z);if(!K.length)return null;const F=K.filter(q=>!DEEDS.heard.includes(q.id)),L=F.length?F:K;let w=0;for(const q of L)w+=q.w=1/(1+(DEEDS.T-q.t)/1800);let r=Math.random()*w;const q=L.find(q=>(r-=q.w)<=0)||L[0];DEEDS.heard.push(q.id);if(DEEDS.heard.length>Math.min(8,K.length-1))DEEDS.heard.shift();return q;}
function deedHeard(q,l){tally('tale');if(q&&q.o&&l===3)tallyMax('wild',1);if(q&&q.k==='lie'&&q.o&&l>=2)tallyMax('lieback',1);}
const sayFor=s=>2.2+s.length*.045;
{const f=talk;talk=function(){const w=nearW;if(P.foot&&!P.inside&&w&&w.gos)return gosUse(w);
  if(P.foot&&!P.inside&&w&&AMB.sayT<=0&&W.rain<=.4&&Math.random()<.4){const q=deedPick(w.x,w.z);if(q){const t=deedSay(q,w.x,w.z);w.hi=3.4;AMB.sayT=2.8;toast(whoIs(w).name,'"'+t.s+'."');HINT.t=sayFor(t.s);deedHeard(q,t.l);return true;}}
  return f();};}

/* ---- two of them, heads together ---- */
const GOS={a:null,b:null,t:20,q:[],w:0,heard:0,left:0};
const GOSOPEN=['Go on, then. What have you heard?','You\'ll never guess what I\'ve been told','Don\'t say it was me who said','Keep your voice down. No, further down','I shouldn\'t say. So, anyway','Are you sitting down? No. Well, lean on something'],
 GOSBACK=['Never.','On a Tuesday?','I always said so. Didn\'t I always say so?','That\'s not what my sister heard. It was worse','Well. I\'m not surprised. I am, but I\'m not','I\'m telling everybody','And nobody thought to ring me?','Who told you that? It was me, wasn\'t it','That explains the noise','I\'ll need a biscuit'],
 GOSYOU=['Shh. Isn\'t that them, over there?','Don\'t look now. Behind you. I said don\'t look','They look shorter than I thought'];
function gosEnd(){for(const w of[GOS.a,GOS.b])if(w)w.gos=null;if(GOS.b&&GOS.a)GOS.b.dir=-GOS.a.dir;GOS.a=GOS.b=null;GOS.q.length=0;GOS.heard=0;GOS.t=20+Math.random()*30;}
function gosStart(x,z){const see=w=>pplSeen(w.x-x,w.z-z,Math.hypot(w.x-x,w.z-z)),far=w=>Math.hypot(w.x-x,w.z-z);
  const A=walkers.filter(w=>w.on&&!w.dog&&!w.xing&&!w.xg&&!(w.hi>0)&&w.e.r.cls!=='beach'&&w.s>w.e.s0+7&&w.s<w.e.s1-7&&far(w)>13&&far(w)<75&&(!see(w)||far(w)>38)).sort((a,b)=>far(a)-far(b))[0];if(!A)return;
  const B=walkers.find(w=>w!==A&&!w.on&&w.look!==undefined)||walkers.filter(w=>w!==A&&w.on&&far(w)>70&&!see(w)).sort((a,b)=>far(b)-far(a))[0];if(!B)return;
  const s=A.s+.98,q=roadPointAt(A.e.r,s);Object.assign(B,{e:A.e,side:A.side,lane:A.lane,dir:-A.dir,s,xing:0,xg:null,hi:0,leap:0,amp:0,dog:false,phone:false,stop:0,dg:0,dgG:0,on:true,met:true,gy:undefined,y:A.y,jam:0,rd:0,turned:0});B.x=sideX(q,walkOff(B,0));B.z=sideZ(q,walkOff(B,0));
  if(collideWorld(B.x,B.z,.25,B.y+.1).hit||Math.hypot(B.x-A.x,B.z-A.z)>1.9){B.on=false;return;}
  /* not both called Gwyn */for(let i=0;i<9&&whoIs(B).name===whoIs(A).name;i++)B.look=(B.look+1.003/997)%1;
  A.dog=false;A.phone=false;A.met=true;A.gos=B;B.gos=A;for(const[p,q]of[[A,B],[B,A]])p.yaw=Math.atan2(-(q.x-p.x),-(q.z-p.z));GOS.a=A;GOS.b=B;GOS.left=150;GOS.heard=0;}
function gosPrompt(){return GOS.q.length?'':GOS.heard?'E: Tell them something':'E: Listen in';}
function gosUse(w){if(GOS.q.length)return true;if(GOS.heard){gosMenu();return true;}
  const A=GOS.a,B=GOS.b,q=deedPick(w.x,w.z),t=q?deedSay(q,w.x,w.z):{s:pick(DSTOCK),l:0},na=whoIs(A).name,nb=whoIs(B).name;GOS.q=[[na,pick(GOSOPEN)],[nb,t.s,q,t.l],[na,q&&q.o&&Math.random()<.45?pick(GOSYOU):pick(GOSBACK)]];GOS.w=0;GOS.left=Math.max(GOS.left,60);return true;}
const gosWho=()=>{const m=[...COOP.mates.values()][0];return[...m?[m.name]:[],COOP.name||'that courier'];};
function gosMenu(){const N=gosWho(),L=[];const s=(GOS.pick=(GOS.pick||0)+1);for(let i=0;i<4;i++){const j=(s*3+i)%DLIES.length,n=N[i%N.length];L.push({label:'"'+DLIES[j][0].replace('{n}',()=>n)+'"',sub:DEEDS.L.some(q=>q.o&&q.k==='lie'&&q.d===j)?'That one\'s already doing the rounds':'Not a word of it\'s true',price:'Say it',act:()=>{closeBoard();if(!GOS.a)return;deed('lie',j,n);tally('lies');toast(whoIs(GOS.b).name,'"'+pick(['No! I\'m telling my sister','You didn\'t hear it from me, then. But everybody will','I KNEW it','Say that again, slower, I want to get it right'])+'."');HINT.t=4;const e=GOS.left;GOS.left=Math.min(e,9);}});}
  L.push({label:'Say nothing',sub:'You\'ve heard enough',act:()=>closeBoard()});openMenu('Tell them something',L);}
function gosTick(dt,live){const G=GOS,x=bodyX(),z=bodyZ();if(!G.a){if((G.t-=dt)<0&&live&&!P.inside){G.t=2.5;const p=placeOf(x,z);if(p&&Math.hypot(p.x-x,p.z-z)<p.R*1.2)gosStart(x,z);}return;}
  const A=G.a,B=G.b;if(!A.on||!B.on||A.gos!==B||A.leap>0||B.leap>0){gosEnd();return;}const d=P.foot?Math.hypot(FT.x-A.x,FT.z-A.z):99;if((G.left-=dt)<0&&!(d<9&&!G.heard)&&!G.q.length&&!boardOpen){gosEnd();return;}
  if(G.q.length&&(G.w-=dt)<=0){if(d>8){G.q.length=0;return;}const[n,s,q,l]=G.q.shift();toast(n,'"'+s+(/[.?!]$/.test(s)?'"':'."'));G.w=HINT.t=sayFor(s);if(l!==undefined)deedHeard(q,l);if(!G.q.length)G.heard=1;}}

/* ---- noticing things: what's changed since a moment ago ---- */
const DW={t:0,x:0,z:0,s:0};
function deedSnap(){return{bike:FLT.own.length,home:HOWN.own.size,bear:BEAR.own.size,pol:POL.stops||0,pets:Object.keys(FRIENDS).length,done:P.done||0,cap:typeof TKS!=='undefined'?TKS.cap:0,swim:SWM.on?1:0,dance:CLUB.dance?1:0};}
function deedTick(dt,live){if(!live||!started)return;DEEDS.T+=dt;gosTick(dt,live);DW.t-=dt;
  {const x=bodyX(),z=bodyZ(),m=Math.hypot(x-DW.x,z-DW.z);DW.x=x;DW.z=z;if(m<8&&m>0){const mv=(k,on)=>{if(on)DW[k]=(DW[k]||0)+m;},ride=!P.foot&&AB.bike<0&&!trainOn('bike');mv('rainkm',ride&&W.rain>.3);mv('nightkm',ride&&(W.hour<5||W.hour>21.5));mv('train',!!aboardTrain());mv('ferry',P.foot?AB.foot>=0:AB.bike>=0);if(ride||P.foot){let b=99;for(const q of COOP.mates.values())b=Math.min(b,Math.hypot((q.s.foot?q.fx:q.x)-x,(q.s.foot?q.fz:q.z)-z));mv('mate',b<70);}
    if(ride&&P.v*3.6>(DW.v||0))DW.v=P.v*3.6;}}
  if(DW.t>0)return;DW.t=2;const n=deedSnap(),o=DW.o;DW.o=n;for(const k of['rainkm','nightkm','train','ferry','mate'])if(DW[k]>0){tally(k,Math.round(DW[k])/1000);DW[k]=0;}if(DW.v)tallyMax('fast',Math.round(DW.v));
  const x=bodyX(),z=bodyZ(),l=landOf(x,z),p=placeOf(x,z);if(l&&LANDS[l]&&!DEEDS.ln.has(l)){DEEDS.ln.add(l);DEEDS.dirty=true;}if(p&&Math.hypot(p.x-x,p.z-z)<p.R&&!DEEDS.pl.has(p.name)){DEEDS.pl.add(p.name);DEEDS.dirty=true;}
  if(W.hour>2.5&&W.hour<4&&!P.inside)tallyMax('owl',1);if(STORM.k>.5&&!P.inside&&!P.foot&&P.v>5)tally('storm',2);if(CINE.sit&&!CINE.sit.lie)tally('cine',2);if(P.fuel<2&&!P.foot&&P.v>3)tallyMax('fumes',1);
  if(o){if(n.bike>o.bike)deed('bike',FLT.own[FLT.own.length-1]);if(n.home>o.home){const k=[...HOWN.own].pop();deed('home',Math.max(0,HOMES.findIndex(h=>h.k===k)));}if(n.bear>o.bear)deed('bear',BEAR.on?BEAR.on.i:0);if(n.pol>o.pol)deed('police');if(n.cap>o.cap){deed('dunk');tally('dunk');}
   if(n.pets>o.pets)deed('pet',Object.keys(FRIENDS).pop().replace(/^(A|An|The) /,q=>q.toLowerCase()));if(n.swim>o.swim){deed('swim');tally('swim');}if(n.dance>o.dance){deed('dance');tally('dance');}if(n.done>o.done&&n.done%5===0)deed('done',n.done);}
  if((DW.k=(DW.k||0)+1)%8===0)deedKeep();}
{const f=ledger;ledger=function(w,a){f(w,a);if(typeof w!=='string')return;if(w==='Race prize'){if(a>=1500){tally('race');deed('race');}}else if(w==='Recovery truck'){tally('tow');deed('tow');}else if(/^Quemataya: the whole way/.test(w))deed('pyr');else if(/^The camp's post/.test(w)){tally('post');deed('river');}else if(/^Shearing at/.test(w)){tally('shear');deed('sheep');}else if(a>0&&/ won$/.test(w))tally('bet');};}
{const f=updatePeople;updatePeople=function(dt,live){f(dt,live);deedTick(dt||0,live);};}

/* ---- and your mate's ---- */
function deedOut(){const L=DEEDS.L.filter(q=>q.o&&DEEDS.T-q.t<5400).slice(-6);if(!L.length)return null;const q=L[Math.floor(performance.now()/10000)%L.length];return[q.id,DK.indexOf(q.k),q.k==='lie'?q.who:0,Math.round(q.x/100),Math.round(q.z/100),q.d,Math.round((DEEDS.T-q.t)/60)];}
function deedMate(s,name){if(!Array.isArray(s))return;const q=deedIn({id:s[0],k:DK[s[1]],who:typeof s[2]==='string'?s[2]:name,x:num(s[3],-1e4,1e4,0)*100,z:num(s[4],-1e4,1e4,0)*100,d:s[5],t:DEEDS.T-num(s[6],0,90,0)*60});if(q)deedAdd(q);}
