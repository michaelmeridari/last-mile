/* ---------- for the long roads: jerrycans, food and water ----------
   Two cans at most, strapped to the back of the bike where everyone can see them for as long as there's something in them (the empties fold flat in the panniers), and a tin for sandwiches and bottles beside them.
   Garages, cafés and services sell the lot; a can's filled at any pump once the bike's own tank is full, and emptied from the
   bike's menu (H beside it), into your own tank or your mate's.
   Eating and drinking warm you up, and that's all they do: there's nothing to keep topped up. Look at the back of the bike and press E
   (F with a parcel on it) for what you've packed.
     SUP      can: how full each can is (0 to 1); e sandwiches, d bottles
     fed(n)   something eaten or drunk, worth n of warmth. Anything bought finds its own way here, by its name in the ledger (SUPEAT)
     supRow() the line in the bike's menu; supShop(back) the shelf at a garage or café
     co-op    jn: how many cans to draw; jc: [a number, a name], a can of petrol for whoever's called that */
const SUP={can:[],e:0,d:0,gift:null,seen:new Map(),own:null,at:''},CANL=40,SUPMAX={can:2,e:4,d:4};
try{const q=JSON.parse(localStorage.getItem('lm-supplies')||'{}');SUP.e=Math.round(num(q.e,0,4,0));SUP.d=Math.round(num(q.d,0,4,0));if(Array.isArray(q.can))SUP.can=q.can.slice(0,2).map(v=>num(v,0,1,0));}catch(_){}
const supKeep=()=>{try{localStorage.setItem('lm-supplies',JSON.stringify({can:SUP.can,e:SUP.e,d:SUP.d}));}catch(_){}};
function fed(n){P.warm=Math.min(100,P.warm+(n||0));}
/* what it was, by its name on the bill: [name, warmth]. The first that fits counts */
const SUPEAT=[[/breakfast/i,80],[/iced coffee|coffee over ice/i,20],[/flat white|coffee|espresso|cup of tea|tea\b|chocolate$|cocoa|blackcurrant|spiced apple/i,60],[/lemonade|drink|float|fizz|spritz|water|cola/i,20],[/granita|scoops|gelato|floss|toffee|popcorn|cake|knot|chocolates|muffin/i,20],
  [/bacon roll|sandwich|arancini|chips|slice of pizza|strudel|chestnuts|cheese roll|soup|stew|pasta|pancake/i,55],[/head gasket|slow puncture|vesuvius|tub of/i,15],[/flat bread|peanut|fruit|melon|mango|banana|skewer|fritter/i,35]];
{const f0=ledger;ledger=function(what,amt){f0(what,amt);if(amt<0&&typeof what==='string'&&!/packed|bottle of water for/i.test(what)){const q=SUPEAT.find(r=>r[0].test(what));if(q)fed(q[1]);}};
 const b0=brewMenu;brewMenu=function(){b0();for(const m of menu||[]){const a=m.act;if(a&&/tea|coffee|chocolate/i.test(m.label||''))m.act=()=>{a();fed(50);};}};}
/* wherever there's something hot to drink, there's a black coffee: Rose asked. It goes in after the last hot thing on the list */
const BLKHOT=/^(a |an |the )?(iced? )?(flat white|coffee|tea\b|pot of tea|cup of tea|mint tea|green tea|cappuccino|latte|espresso|americano|melange|hot chocolate|thick chocolate|cocoa|hot lemon)/i,
 BLKSAY={aldmoor:['Nothing in it. Nothing to talk about','As it comes. It comes black'],norvale:['Black as the tunnel, and quicker','No milk. The cow has the day off'],dalmalio:['He nods. You\'ve understood something','Two gulps, and no questions'],tortanya:['Strong enough to hold the spoon up','It was good this morning and it\'s better now'],altanuur:['The wind has nothing to blow off it','No butter in it. They did ask'],yunhai:['There\'s a pause. Then there\'s a coffee','They\'d have liked you to have the tea']};
{const f=openMenu;openMenu=function(title,items,...a){if(Array.isArray(items)&&!items.some(q=>q&&/black coffee/i.test(q.label||''))){let at=-1;items.forEach((q,i)=>{if(q&&BLKHOT.test(q.label||'')&&/^(£\d|Free)/.test(q.price||''))at=i;});
  if(at>=0){const free=items[at].price==='Free',c=free?0:Math.min(3,Math.max(1,+items[at].price.slice(1)||3)),S=BLKSAY[landOf(bodyX(),bodyZ())]||BLKSAY.aldmoor;items=items.slice();items.splice(at+1,0,{label:'Black coffee',sub:S[(title||'').length%2],price:free?'Free':'£'+c,off:P.cash<c,why:'Not enough cash',act(){closeBoard();if(c){P.cash-=c;ledger('Black coffee',-c);}else P.warm=100;sfx(SFX['slurp']?'slurp':'espresso',.6);toast('Black coffee',pick(['That\'s the one','Hot, black and on your side','You can feel your ears again']));}});}}
  return f(title,items,...a);};}
/* have you got it to hand? By the bike, or on you if there's a proper bag on your back */
const supNear=()=>P.foot?Math.hypot(FT.x-P.pos.x,FT.z-P.pos.z)<4||(LOOK[11]||0)>1||restHere():P.v<1;      /* restHere: at a picnic table with the bike in the bay (rests.js) */
function supEat(k,out){const n=k==='e'?SUP.e:SUP.d;if(!n){toast(k==='e'?'The sandwich tin is empty':'No water left','Cafés and garages sell both');return false;}
  if(!out&&!supNear()){toast(P.foot?'It\'s in the panniers, with the bike':'Stop first','A proper backpack would let you carry it');return false;}
  if(!out&&P.warm>97){toast('You\'re warm and full','Save it for a cold day');return false;}
  if(k==='e'){SUP.e--;fed(55);sfx('step-grass',.3);toast('Cheese and pickle',['Slightly squashed. Better for it','Tastes of the pannier, in a good way','You eat it looking at the view'][Math.floor(Math.random()*3)]);}
  else{SUP.d--;fed(30);sfx('bath-splash',.12);toast('That\'s better','Water. Can\'t fault it');}supKeep();return true;}
/* ---- petrol ---- */
const supFull=()=>SUP.can.filter(v=>v>.02).length;
function supPour(m){const i=SUP.can.findIndex(v=>v>.02);if(i<0)return;
  if(m){SUP.gift=[Math.floor(Math.random()*1e6)+1,m.name,Math.round(SUP.can[i]*CANL)];SUP.gt=performance.now();toast('A can of petrol for '+m.name,'They owe you a coffee');}
  else{if(P.fuel>97){toast('The tank\'s full already');return;}const need=(100-P.fuel)/CANL,u=Math.min(need,SUP.can[i]);P.fuel=Math.min(100,P.fuel+u*CANL);SUP.can[i]-=u;if(SUP.can[i]<.02)SUP.can[i]=0;toast('Glug, glug, glug','Tank at '+Math.round(P.fuel)+'%');supKeep();sfx('ferry-ramp',.12);return;}
  SUP.can[i]=0;supKeep();sfx('ferry-ramp',.12);}
/* at the pump with a full tank: the can's next. add: how much of it this frame */
const supCanWants=()=>SUP.can.some(v=>v<.995);
function supFill(dt){const i=SUP.can.findIndex(v=>v<.995);if(i<0)return;const add=Math.min(1-SUP.can[i],.7*dt),cost=add*CANL*.9;if(P.cash<cost)return;SUP.can[i]+=add;P.cash-=cost;const l=P.ledger&&P.ledger[P.ledger.length-1];if(l&&l[0]==='Petrol, in a can')l[1]-=cost;else ledger('Petrol, in a can',-cost);if(SUP.can[i]>.995){SUP.can[i]=1;supKeep();toast('Can\'s full','Strap it on tight');}}
/* ---- the menus ---- */
function supMenu(msg,from){const full=supFull(),L=[],mates=[...COOP.mates.values()].filter(m=>!m.s.foot||true).filter(m=>Math.hypot(m.x-P.pos.x,m.z-P.pos.z)<9);
  if(SUP.can.length)L.push({label:'Pour a can into the tank',sub:full?'You\'ve '+full+' with something in. An empty one folds flat and goes in the pannier. The tank\'s at '+Math.round(P.fuel)+'%':'Empty. Any pump will fill '+(SUP.can.length>1?'them':'it')+', once the tank\'s full',price:'+'+CANL+'%',off:!full,why:'Nothing in it but the smell',act:()=>{closeBoard();supPour();}});
  if(full)for(const m of mates)L.push({label:'Pour one into '+m.name+'\'s tank',sub:'That\'s what mates are for',price:'Kind',act:()=>{closeBoard();supPour(m);}});
  L.push({label:'Eat a sandwich',sub:SUP.e?SUP.e+' in the tin. Warms you up':'The tin\'s empty',price:SUP.e+'/'+SUPMAX.e,off:!SUP.e,why:'Cafés and garages sell them',act:()=>{closeBoard();supEat('e');}});
  L.push({label:'Drink some water',sub:SUP.d?SUP.d+' bottle'+(SUP.d>1?'s':'')+' left. Warms you a little':'Not a drop',price:SUP.d+'/'+SUPMAX.d,off:!SUP.d,why:'Cafés and garages sell it',act:()=>{closeBoard();supEat('d');}});
  L.push(from?{label:'That\'s all',sub:'',act:closeBoard}:{label:'Back',sub:'',act:()=>kitMenu()});openMenu(msg||'In the panniers',L);}
const supRow=()=>[{label:'In the panniers',sub:[SUP.can.length?supFull()+' of '+SUP.can.length+' cans full':'no jerrycan',SUP.e+' sandwich'+(SUP.e===1?'':'es'),SUP.d+' water'].join(', '),price:'Open',act:()=>supMenu()}];
function supShop(back,msg){const buy=(k,cost,name,say)=>({label:name,sub:say,price:'£'+cost,off:P.cash<cost||(k==='can'?SUP.can.length:SUP[k])>=SUPMAX[k],why:P.cash<cost?'Not enough cash':'There\'s no room for another',act:()=>{P.cash-=cost;ledger(k==='can'?'Jerrycan':k==='e'?'Packed sandwich':'Bottle of water for the road',-cost);if(k==='can')SUP.can.push(1);else SUP[k]++;supKeep();sfx('gear-up',.4);supShop(back,k==='can'?'Strapped to the back, and full':'In the panniers');}});
  openMenu(msg||'For the road',[buy('can',55,'Jerrycan, full','Ten litres: '+CANL+'% of a tank. You\'ve '+SUP.can.length+' of 2'),buy('e',5,'Packed sandwich','Cheese and pickle, in paper. '+SUP.e+' of 4 aboard'),buy('d',2,'Bottle of water','Wet, as advertised. '+SUP.d+' of 4 aboard'),{label:'That\'s the lot',sub:'',act:()=>back?back():closeBoard()}]);}
/* ---- on the back of the bike ---- */
let _canG=null;
function canGeo(){if(_canG)return _canG;const b=new GB(),c=0x4a5232,d=0x3a4128;b.cbox(0,0,0,.085,.235,.165,c,true);b.cbox(0,.128,.0,.07,.022,.13,d,true);for(const s of[-1,1]){const x=s*.0435;b.quad([x,-.09,-.062],[x,-.075,-.070],[x,.09,.062],[x,.075,.070],d);b.quad([x,.075,.070],[x,.09,.062],[x,-.075,-.070],[x,-.09,-.062],d);b.quad([x,-.09,.062],[x,-.075,.070],[x,.09,-.062],[x,.075,-.070],d);b.quad([x,.075,-.070],[x,.09,-.062],[x,-.075,.070],[x,-.09,.062],d);}
  for(const z of[-.035,0,.035])b.tube([0,.150,z-.013],[0,.150,z+.013],.007,.007,6,d);b.tube([0,.14,-.055],[0,.160,-.075],.016,.016,8,0x2a2c26);for(const y of[-.05,.06])b.cbox(0,y,0,.092,.014,.172,0x5a3a22,true);return _canG=b.build();}
/* bk: a bike that's drawn; n: how many. They ride either side of the rack */
function canHang(bk,n){if(!bk||bk.cans===n)return;if(bk.canM)for(const m of bk.canM)m.parent&&m.parent.remove(m);bk.canM=[];bk.cans=n;const B=bk.box?bk.box.position:{y:.9,z:.78};for(let i=0;i<n;i++){const m=new THREE.Mesh(canGeo(),furnMat),s=i?-1:1;m.position.set(Math.abs(B.x||0)>.3?B.x+s*.2:s*.235,B.y+.03,B.z-.02);m.castShadow=GFX.q>=2;bk.g.add(m);bk.canM.push(m);}}
/* ---- every frame ---- */
function supTick(dt,live){if(OWNBIKE)canHang(OWNBIKE.pk,supFull());
  for(const[id,m]of COOP.mates){const r=m.s.raw||{};canHang(m.bk,Math.round(num(r.jn,0,2,0)));const j=r.jc;if(Array.isArray(j)&&SUP.seen.get(id)!==j[0]){SUP.seen.set(id,j[0]);if(j[1]===cleanName(COOP.name)){const n=num(j[2],0,CANL,0);P.fuel=Math.min(100,P.fuel+n);toast(m.name+' poured you a can of petrol','Tank at '+Math.round(P.fuel)+'%');sfx('ferry-ramp',.12);}}}}
/* ---- the back of the bike: look at it, and there's lunch ---- */
function supPrompt(pr,live){SUP.at='';if(!live||!P.foot||P.inside||!(SUP.e||SUP.d)||P.job&&P.job.at==='hand'||!byBike())return pr;const x=P.pos.x+Math.sin(P.yaw)*.72,z=P.pos.z+Math.cos(P.yaw)*.72;
  if(Math.hypot(FT.x-x,FT.z-z)>1.9||!petFacing(x,z,.86)||Math.hypot(FT.x-x,FT.z-z)>Math.hypot(FT.x-P.pos.x+Math.sin(P.yaw)*.6,FT.z-P.pos.z+Math.cos(P.yaw)*.6))return pr;
  if(bikeLoaded()){if(nearPump(P.pos.x,P.pos.z,6))return pr;SUP.at='f';return pr+'  \u00b7  F: Food and drink';}
  SUP.at='e';return'E: Food and drink  \u00b7  B: Get on the bike';}
{const f=interact;interact=function(){if(SUP.at==='e'){SUP.at='';supMenu('',true);return;}f();};}
addEventListener('keydown',e=>{if(SUP.at!=='f'||e.repeat||!started||paused||boardOpen||phoneOpen||LT.on||e.target&&e.target.tagName==='INPUT'||gameKey(e)!=='f')return;SUP.at='';supMenu('',true);});
{const f=myState;myState=function(){const s=f();const n=supFull();if(n)s.jn=n;else if(SUP.hadCan)s.jn=null;SUP.hadCan=n>0;if(SUP.gift){s.jc=SUP.gift;if(performance.now()-SUP.gt>9000){SUP.gift=null;s.jc=null;}}return s;};}
