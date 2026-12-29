/* ---------- living in Tortanya: the lists ----------
   Homes, the guest house, the shops, clothes, phone games and phone things that are only Tortanya's. Light: no meshes. Loaded just after
   dmlife.js, whose way of doing things this joins: a building here is one more in DMHOUSE and DMLK (so its doors, blinds and taps are
   numbered within it and sent as N3), and a home one more at the end of HOMES. Only ever add to the ends of the lists here.
     THHOMES           joins the end of HOMES
     THHOUSE_          where each building stands: put into DMHOUSE by thLifePlots(), once Tortanya's sites have their heights
     THPATHS           the little trails from the Kiroto Loop to each hut, and the lane to the guest house: the end of TTLINESR
     thInn()           into your room at the Long Verandah */
const THHOMES=[
  {k:'thhut1',b:'thhut1',lv:0,tt:1,name:'Sundown Hut',where:'Kiroto',price:3400,wall:4,about:'One big round room with its back to the trail. The sun goes down in front of it, by arrangement'},
  {k:'thhut2',b:'thhut2',lv:0,tt:1,name:'Long Legs',where:'Kiroto',price:6200,wall:0,about:'On stilts, so that whatever\'s passing passes underneath. Room for two bikes down there as well'},
  {k:'thhut3',b:'thhut3',lv:0,tt:1,name:'Two Kettles',where:'Kiroto',price:8400,wall:3,about:'Two round huts and a covered walk between them. One for sleeping, one for arguing about supper'},
  {k:'thhut4',b:'thhut4',lv:0,tt:1,name:'The Crow\'s Rest',where:'Kiroto',price:6900,wall:1,about:'On stilts in a hollow that everything walks through. Take the ladder slowly the first time'},
  {k:'thhut5',b:'thhut5',lv:0,tt:1,name:'The Little Round',where:'Kiroto',price:2900,wall:2,about:'The smallest of the six and the hardest to leave. The kettle can be reached from the bed'},
  {k:'thhut6',b:'thhut6',lv:0,tt:1,name:'Noon and Night',where:'Kiroto',price:9200,wall:5,about:'Two huts looking down a long slope at a waterhole. You\'ll never finish a book here'},
  {k:'thtown',b:'thtown',lv:0,tt:1,name:'The Painted House',where:'Halumeca',price:7400,wall:4,about:'Painted by whoever had it before, on every side, twice. A roof to sit on, and the market round the corner'}];
/* every building here, by number, after Dalmalio's. Only ever add to the end */
DMLK.push('thhut1','thhut2','thhut3','thhut4','thhut5','thhut6','thtown','thguest','thshops');
/* name, site, or where; which way the front looks (degrees: 0 south, 90 east, 180 north), which side the trail comes in (1 or -1) and
   where the bike goes, in the building's own metres; half sizes */
const THHOUSE_=[
  ['thhut1','Sundown Hut','huts1',255,1,[9.6,13.4,-3.2,1.6],10,10],['thhut2','Long Legs','huts2',25,1,[-2.4,2.4,-3.6,1.2],9,9],['thhut3','Two Kettles','huts3',32,1,[12.2,16,-4.2,.6],14,9],
  ['thhut4','The Crow\'s Rest','huts4',120,1,[-2.4,2.4,-3.6,1.2],9,9],['thhut5','The Little Round','huts5',170,-1,[-12.4,-8.6,-3.2,1.6],9,9],['thhut6','Noon and Night','huts6',345,-1,[-16,-12.2,-4.2,.6],14,9],
  ['thtown','The Painted House',[-3246,-9046,77.62],90,1,[5.6,9.2,-3.6,1.6],9,6],['thguest','The Long Verandah','guesthouse',90,1,null,14,18],['thshops','The Shady Side',[-3411,-8968,77.0],180,1,null,16,9]];
/* the trails: from the loop to the side of each hut, in km. The last is the lane to the guest house, off T2 */
const THPATHS=[
  ['Sundown Path','trail',[[-6.384,5.034],[-6.362,5.075],[-6.334,5.115],[-6.3265,5.1535]],30],
  ['Long Legs Path','trail',[[-6.919,4.444],[-6.975,4.452],[-7.04,4.438],[-7.095,4.447],[-7.1145,4.4455]],30],
  ['Kettle Path','trail',[[-7.307,3.443],[-7.35,3.448],[-7.40,3.428],[-7.436,3.4115]],30],
  ['Crow Path','trail',[[-6.464,2.292],[-6.38,2.305],[-6.29,2.292],[-6.20,2.318],[-6.13,2.338],[-6.1155,2.336]],30],
  ['Little Round Path','trail',[[-5.143,2.278],[-5.20,2.296],[-5.27,2.29],[-5.34,2.312],[-5.392,2.316],[-5.4055,2.3185]],30],
  ['Noon Path','trail',[[-4.606,3.691],[-4.56,3.700],[-4.52,3.712],[-4.4935,3.7175]],30],
  ['Verandah Lane','dirt',[[-3.1895,8.785],[-3.23,8.7865],[-3.2925,8.79]],20]];
/* called at the very end of ttPlots(): nothing that was there before moves */
function thLifePlots(){
  /* the garage was put down on top of the cafe's car park: the garage stays */
  {const c=COURTS.findIndex(c=>c.kind==='cafe'&&SHELL_REQ.some(s=>s.name==='The Second Cup'&&s.x===c.s.x&&s.z===c.s.z));if(c>=0){const C=COURTS[c];COURTS.splice(c,1);const y=YARDS.findIndex(y=>y.x===C.cx&&y.z===C.cz);if(y>=0)YARDS.splice(y,1);}}
  for(const[k,name,at,deg,sd,shed,hw,hd]of THHOUSE_){const S=typeof at==='string'?TTSITES[at]:{x:at[0],z:at[1],y:at[2]},a=deg*Math.PI/180,ox=Math.sin(a),oz=Math.cos(a),s=DMHOUSE[k]={k,name,x:S.x,z:S.z,ox,oz,rx:oz,rz:-ox,y:S.y+.02,sd,shed,hw,hd,levels:[],dm:true,tt:true},P2=(u,v)=>[s.x+u*s.rx+v*s.ox,s.z+u*s.rz+v*s.oz];
    if(typeof at!=='string')addPad(s.x,s.z,Math.max(hw,hd)+1,S.y);
    const[fx,fz]=k==='thtown'?P2(0,8):k==='thguest'?P2(0,16):k==='thshops'?P2(0,10):P2(sd*14,3);s.front={x:fx,z:fz};
    SHELL_REQ.push({x:s.x,z:s.z,ox,oz,y:s.y,type:'home',home:k,name,drv:4});YARDS.push({x:s.x,z:s.z,r:Math.max(hw,hd)+3,home:1},{x:fx,z:fz,r:9,home:1});plotTake(s.x,s.z,Math.max(hw,hd)+2);}}
/* the map */
function thLifePlaces(add,way){for(const[k,ic,n,kinds]of[['thguest','hotel','The Long Verandah, Halumeca',['hotel']],['thshops','mall','The Shady Side, Halumeca',['mall','games']]]){const s=DMHOUSE[k];if(s)add(ic,n,s.x,s.z,way(n,ic,s.front.x,s.front.z,s.y),kinds);}}

/* ---- waking up there ---- */
const thHomeHere=()=>{const h=myHome();return!!(h&&h.tt);};
/* the guest house's rooms, along its veranda: a..c the walls either side */
const THINN=[-17,-10.8,4.6,10.8].map((a,i)=>({n:i+1,a,c:a+6.2,m:a+3.1}));
function thInnBay(n){const s=DMHOUSE.thguest,u=-13+(n%4)*2.2,v=12.2;return{x:s.x+u*s.rx+v*s.ox,z:s.z+u*s.rz+v*s.oz,y:s.y,yaw:Math.atan2(s.ox,s.oz)};}
/* whoever has room 2 at the Lantern has room 2 here, too */
function thInn(){const B=DMSW.tinn;MSG.later=null;P.room=myRoom().n;const n=P.room,o=THINN[n-1],b=thInnBay(n-1);
  if(P.job&&P.job.at==='hand')P.job.at=P.job.going?'bike':'bay';AB.bike=AB.foot=-1;P.v=P.rev=P.revHold=P.steer=P.lean=0;P.limiter=0;P.idx=-1;P.shake=P.crashT=0;P.fuel=Math.max(P.fuel,25);P.dmg=Math.min(P.dmg||0,88);
  if(!B)return dmWait('thguest',b,thInn);
  P.pos.set(b.x,surfaceH(b.x,b.z,b.y),b.z);P.yaw=b.yaw;Object.assign(DRY,{x:b.x,z:b.z,yaw:b.yaw,nx:b.x,nz:b.z,nyaw:b.yaw,t:.7});
  P.foot=true;const L=B.levels[0];[FT.x,FT.z]=toWorld(B,o.a+3.5,1.2);FT.y=B.y+L.y;FT.yaw=B.g.rotation.y+Math.PI-.15;FT.pitch=-.03;FT.stair=FT.lx=FT.lz=undefined;
  Object.assign(HM,{cur:B,lv:0,st:0,car:-1,bal:false,y:FT.y,wx:FT.x,wz:FT.z});B.in.y=FT.y;P.inside=B.in;lookYaw=lookPitch=0;trafficFill=true;
  const d=HDRS.find(d=>d.B===B&&d.room===n);if(d&&!doorShut(d))dmFlip(0,d);return true;}

/* ---- the ordinary buildings in Halumeca, done up its own way ----
   THFIN: floor, walls and lamps by the building's name (makeShell in buildings.js looks here); lights: keep the usual strip lights and room
   material. THFUR: what's in each, filled by ttshops.js once that's fetched. THFOLK: who's behind the counter and what they say. */
const THFUR={},THWIN=[[-5,1.95,6.3,1.25],[5,1.95,6.3,1.25],[0,1.5,6.4,1]];
const THFIN={
  'The Second Cup':{floor:[2,0xb8643c],ceil:0xc8a262,wall:0xefd2a0,dado:[5,0x1f7f7c],lamp:{amb:0x6e5e48,lamp:0xffcf8c,win:THWIN,lamps:[[0,2.45,1.05,1.15],[-2.2,2.45,1.05,.8],[2.2,2.45,1.05,.8],[-6.5,2.1,-1.4,.95],[6.5,2.1,-1.4,.95],[-6.5,2.1,3.9,.95],[6.5,2.1,3.9,.95],[-2.6,2.3,-3.6,.8],[2.6,2.3,-3.6,.8],[0,3.4,-5.4,.7]]}},
  'Halumeca Motors':{floor:[2,0x9c6a48],ceil:0xc8a262,wall:0xe8c88c,dado:[5,0xb4582f],lamp:{amb:0x7a6c56,lamp:0xffdca6,win:THWIN,lamps:[[-4.6,2.7,-1.4,1.0],[0,2.7,-.6,.95],[4.2,2.7,-.8,1.1],[0,2.7,3.4,.95],[4.6,2.7,3.8,.95],[-4.6,2.7,3.4,.9],[0,3.4,-5.3,.8],[-7,2.6,-3.6,.7],[7,2.6,-3.4,.8],[7,2.6,1.6,.7]]}},
  'Halumeca Depot':{floor:[2,0xa88468],ceil:0xc9b48c,wall:0xe6c690,dado:[0,0x1f6f74],lights:1,lamp:{amb:0x7a7058,lamp:0xffe0b0,win:[[-5,1.95,6.3,1.1],[5,1.95,6.3,1.1]],lamps:[[-5.4,2.6,3.6,1],[-1.8,2.6,3.6,1],[4.9,2.6,2.6,1],[7.2,2.6,3.2,.9],[0,3.8,0,.6]]}}};
const THFOLK={
  'The Second Cup':['Old Fenno','Sit, sit. The first cup\'s for being thirsty. The second\'s for staying','You again. Good. I\'d started to enjoy the quiet','There was a First Cup, once. We don\'t say what happened. It was the milk','My wife says I talk to everyone. I said, who else is there?'],
  'Halumeca Motors':['Zadi Morrok','Don\'t tell me what\'s wrong with it. Let me have a guess','If it rattles, it\'s still attached. That\'s a good sign','My nephew Pim says he can fix anything. So we\'ve stopped letting him','Mind the goat. There isn\'t one today, but it\'s a good habit'],
  'Halumeca Depot':['Hettu Varo','Ah, a rider! With both arms! Come in, come in','Everything here is urgent, so nothing is. Take your pick','That box by the door\'s been here since I was a girl. We dust it','The long way\'s prettier. The short way has the hippo'],
  'The Shady Side':['Tamsi Orrolo','Out of the sun, all of you. It\'s cooler in here and so are the clothes']};
/* the next thing they've got to say, in turn */
const _thSay={};function thLine2(n){const L=THFOLK[n],i=_thSay[n]=(_thSay[n]===undefined?0:_thSay[n]%(L.length-1)+1);return L[1+i%(L.length-1)];}
const thTalk=(n,back)=>({label:'Have a word with '+THFOLK[n][0],sub:'No charge, and no hurry',price:'Free',act:()=>{closeBoard();toast(THFOLK[n][0],'"'+thLine2(n)+'"');}});
function thCafeMenu(){const n='The Second Cup';openMenu(n,[
  {label:'Coffee from the clay pot',sub:'Fenno pours it from as high as he can reach. It\'s mostly for show',price:'£2',act:thPay('Coffee from the clay pot',2,60)},
  {label:'The second cup',sub:'Weaker, sweeter, and the one people come for',price:'£1',act:thPay('Coffee, the second cup',1,40,'Nobody\'s ever been charged for a third. Nobody\'s ever been offered one')},
  {label:'Red tea',sub:'Strong enough to stand a spoon in. He\'ll show you',price:'£1',act:thPay('Red tea',1,45)},
  {label:'Melon water',sub:'Cold, out of the big jar',price:'£2',act:thPay('Melon water',2,5)},
  {label:'Flat bread and egg',sub:'Off the hot plate, folded, in paper',price:'£4',act:thPay('Flat bread and egg',4,80)},
  {label:'Peanut stew',sub:'Better than Orro\'s, he says. Don\'t tell Orro he said',price:'£5',act:thPay('Peanut stew',5,90)},
  {label:'Honey cake',sub:'One slice. It\'s a big slice',price:'£3',act:thPay('Honey cake',3,10)},
  {label:'For the road',sub:'Sandwiches, water, a jerrycan',price:'From £2',act:()=>supShop(thCafeMenu)},thTalk(n)]);}
/* what Halumeca Motors has in the window: places in FLEET (ttkit.js) */
const THSHOWK=()=>FLEET.map((b,i)=>i).filter(i=>FLEET[i].tt);

/* ================= living in Yunhai: the lists =================
   Six homes and a hotel (js/yu/yuhomes.js, js/yu/yuhotel.js, docs/YUNHAI.md). They're buildings of the same sort, numbered after Tortanya's: only
   ever add to the ends.
     YUHOMES           joins the end of HOMES
     yuLifePlots()     called at the end of yuPlots() (js/am/yunhai.js): puts each into DMHOUSE
     yuInn(), yuInnBay(n)   into your room at the Unhurried Crane, and where your bike stands */
const YUHOMES=[
  {k:'yupeak',b:'yupeak',lv:0,land:'yunhai',name:'The House Above the Weather',where:'Whistling Lane',price:24000,wall:0,about:'A mountain of its own, a pond with nine koi, a crooked pine, a stone bath for two and a terrace over the clouds. The lane whistles. Nobody\'s found out why'},
  {k:'yucourt',b:'yucourt',lv:0,land:'yunhai',name:'Persimmon Court',where:'Lanshu',price:13500,wall:3,about:'Four grey roofs round a courtyard with one old tree in it. The street stops at the red door. In October so do the birds'},
  {k:'yucanal',b:'yucanal',lv:0,land:'yunhai',name:'The Listening House',where:'Tingqiao',price:8200,wall:0,about:'White walls, a black gate and a gallery over the quay. You can hear every word said on the bridge, and they know it'},
  {k:'yutea',b:'yutea',lv:0,land:'yunhai',name:'Second Steeping',where:'Above Chayun',price:6800,wall:1,about:'A planter\'s house on legs, in the middle of the tea. The first steeping is for the cup. This is the good one'},
  {k:'yucliff',b:'yucliff',lv:0,land:'yunhai',name:'The Held Breath',where:'Monastery Road',price:16500,wall:6,about:'Two floors on the edge of a cliff, with a balcony that goes further than you\'d like. The builder lived in it himself, to make a point'},
  {k:'yuboat',b:'yuboat',lv:0,land:'yunhai',name:'The Heron\'s Lodger',where:'Taowan',price:5600,wall:2,about:'A boathouse with a loft to sleep in and the lake coming in at the front. The heron was here first and would like that understood'}];
DMLK.push('yupeak','yucourt','yucanal','yutea','yucliff','yuboat','yuinn','alyurt','dmcaff','dmlight');
/* and one in Altanuur: js/am/alyurt.js says where, js/alyurt.js puts it up. The end of HOMES */
const ALHOMES=[{k:'alyurt',b:'alyurt',lv:0,land:'altanuur',name:'The Long Quiet',where:'Above the Plaits',price:9800,wall:0,about:'A yurt near the top of the river, with a stove in the middle and a hole in the roof for the stars. No road to speak of, no garage, no neighbours. The horses aren\'t included, because they aren\'t anybody\'s, but they\'ll be there. So will the dog'},
  {k:'dmlight',b:'dmlight',lv:0,dm:1,name:'The Rosetta Light',where:'Isola Rosetta',price:24000,wall:0,about:'A lighthouse, all of it: six round rooms, eighty-five stairs, and a lamp room with a cushion all the way round. It has an island to itself, past the volcano. No road, no drive, no neighbours. You\'ll want a boat'}];
/* name, site, how far from the middle of it (x, z), which way the front looks in degrees (0 south, 90 east, 180 north, 270 west), where the bike goes in its own metres, half sizes, the spot the GPS goes to in its own metres, and 1 if you ride up to it from behind */
const YUHOUSE_=[
  ['yupeak','The House Above the Weather','peakhome',0,0,0,[-21.4,-16.4,-5.4,-.4],21,17,[-19,-12.5],1],
  ['yucourt','Persimmon Court','courthouse',0,0,90,[13.2,17.8,9.6,15.4],20,20,[13,22]],
  ['yucanal','The Listening House','canalhouse',0,2.6,0,[-10.6,-6.8,-4.4,1.4],12,11,[-8.6,13.4]],
  ['yutea','Second Steeping','teahouse',0,0,90,[-2.3,2.3,-3.8,1.2],12,10,[-9.5,10]],
  ['yucliff','The Held Breath','cliffhouse',0,0,318.6,[8.2,12.0,-8.8,-3.0],12,10,[8,-13],1],
  ['yuboat','The Heron\'s Lodger','boathouse',0,0,270,[-11.4,-7.4,-8.2,-2.6],11,12,[-10,-13],1],
  ['yuinn','The Unhurried Crane','hotel',0,2,180,null,26,18,[-20,27]]];
function yuLifePlots(){for(const[k,name,at,dx,dz,deg,shed,hw,hd,f,rear]of YUHOUSE_){const S=YUSITES[at],a=deg*Math.PI/180,ox=Math.sin(a),oz=Math.cos(a),s=DMHOUSE[k]={k,name,x:S.x+dx,z:S.z+dz,ox,oz,rx:oz,rz:-ox,y:S.y+.02,shed,hw,hd,levels:[],dm:true,yu:true,by:rear?Math.atan2(ox,oz):undefined,front:{x:0,z:0}};
    s.front.x=s.x+f[0]*s.rx+f[1]*s.ox;s.front.z=s.z+f[0]*s.rz+f[1]*s.oz;
    SHELL_REQ.push({x:s.x,z:s.z,ox,oz,y:s.y,type:'home',home:k,name,drv:4});YARDS.push({x:s.x,z:s.z,r:Math.max(hw,hd)+2,home:1},{x:s.front.x,z:s.front.z,r:7,home:1});plotTake(s.x,s.z,Math.max(hw,hd)+1);}}
function yuLifePlaces(add,way){const s=DMHOUSE.yuinn,n='The Unhurried Crane, Lanshu';if(s)add('hotel',n,s.x,s.z,way(n,'hotel',s.front.x,s.front.z,s.y),['hotel']);}
const yuHomeHere=()=>{const h=myHome();return!!(h&&h.land==='yunhai');};
/* the hotel's four rooms, upstairs along the front: a..c the walls either side */
const YUINN=[-12.6,-6.3,.1,6.4].map((a,i)=>({n:i+1,a,c:a+6.2,m:a+3.1}));
function yuInnBay(n){const s=DMHOUSE.yuinn,u=-20.6-(n%4)*2.1,v=12.6;return{x:s.x+u*s.rx+v*s.ox,z:s.z+u*s.rz+v*s.oz,y:s.y,yaw:Math.atan2(-s.ox,-s.oz)};}
function yuInn(){const B=DMSW.yinn;MSG.later=null;P.room=myRoom().n;const n=P.room,o=YUINN[n-1],b=yuInnBay(n-1);
  if(P.job&&P.job.at==='hand')P.job.at=P.job.going?'bike':'bay';AB.bike=AB.foot=-1;P.v=P.rev=P.revHold=P.steer=P.lean=0;P.limiter=0;P.idx=-1;P.shake=P.crashT=0;P.fuel=Math.max(P.fuel,25);P.dmg=Math.min(P.dmg||0,88);
  if(!B)return dmWait('yuinn',b,yuInn);
  P.pos.set(b.x,surfaceH(b.x,b.z,b.y),b.z);P.yaw=b.yaw;Object.assign(DRY,{x:b.x,z:b.z,yaw:b.yaw,nx:b.x,nz:b.z,nyaw:b.yaw,t:.7});
  P.foot=true;const L=B.levels[1];[FT.x,FT.z]=toWorld(B,o.a+4.6,2.6);FT.y=B.y+L.y;FT.yaw=B.g.rotation.y+Math.PI+.2;FT.pitch=-.04;FT.stair=FT.lx=FT.lz=undefined;
  Object.assign(HM,{cur:B,lv:1,st:0,car:-1,bal:false,y:FT.y,wx:FT.x,wz:FT.z});B.in.y=FT.y;P.inside=B.in;lookYaw=lookPitch=0;trafficFill=true;
  const d=HDRS.find(d=>d.B===B&&d.room===n);if(d&&!doorShut(d))dmFlip(0,d);return true;}
