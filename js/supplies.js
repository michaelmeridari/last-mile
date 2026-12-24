/* ---------- for the long roads: jerrycans, food and water ----------
   Two cans at most, strapped to the back of the bike where everyone can see them, and a tin for sandwiches and bottles beside them.
   Garages, cafés and services sell the lot; a can's filled at any pump once the bike's own tank is full, and emptied from the
   bike's menu (H beside it), into your own tank or your mate's.
   You get hungry and thirsty, slowly: about an hour's play for the one and forty minutes for the other, quicker in the heat. Run low
   and Maud mentions it; run out and you feel the cold more and can't run. Nobody ever falls over.
     SUP      f fed, w watered (0 to 100); can: how full each can is (0 to 1); e sandwiches, d bottles
     fed(f,w) something eaten or drunk. Anything bought finds its own way here, by its name in the ledger (SUPEAT)
     supRow() the line in the bike's menu; supShop(back) the shelf at a garage or café
     co-op    jn: how many cans to draw; jc: [a number, a name], a can of petrol for whoever's called that */
const SUP={f:100,w:100,can:[],e:0,d:0,told:0,gift:null,seen:new Map(),own:null,t:0},CANL=40,SUPMAX={can:2,e:4,d:4};
try{const q=JSON.parse(localStorage.getItem('lm-supplies')||'{}');SUP.f=num(q.f,0,100,100);SUP.w=num(q.w,0,100,100);SUP.e=Math.round(num(q.e,0,4,0));SUP.d=Math.round(num(q.d,0,4,0));if(Array.isArray(q.can))SUP.can=q.can.slice(0,2).map(v=>num(v,0,1,0));}catch(_){}
const supKeep=()=>{try{localStorage.setItem('lm-supplies',JSON.stringify({f:Math.round(SUP.f),w:Math.round(SUP.w),can:SUP.can,e:SUP.e,d:SUP.d}));}catch(_){}};
function fed(f,w){SUP.f=Math.min(100,SUP.f+(f||0));SUP.w=Math.min(100,SUP.w+(w||0));if(SUP.f>40&&SUP.w>40)SUP.told=0;supKeep();}
/* what it was, by its name on the bill: [name, food, water]. The first that fits counts */
const SUPEAT=[[/breakfast/i,80,50],[/iced coffee|coffee over ice/i,14,30],[/flat white|coffee|espresso|cup of tea|tea\b|chocolate$|cocoa|blackcurrant|spiced apple/i,4,38],[/lemonade|drink|float|fizz|spritz|water|cola/i,3,48],[/granita|scoops|gelato|floss|toffee|popcorn|cake|knot|chocolates|muffin/i,18,8],
  [/bacon roll|sandwich|arancini|chips|slice of pizza|strudel|chestnuts|cheese roll|soup|stew|pasta|pancake/i,45,6],[/head gasket|slow puncture|vesuvius|tub of/i,2,20],[/flat bread|peanut|fruit|melon|mango|banana|skewer|fritter/i,34,14]];
{const f0=ledger;ledger=function(what,amt){f0(what,amt);if(amt<0&&typeof what==='string'&&!/packed|bottle of water for/i.test(what)){const q=SUPEAT.find(r=>r[0].test(what));if(q)fed(q[1],q[2]);}};
 const b0=brewMenu;brewMenu=function(){b0();for(const m of menu||[]){const a=m.act;if(a&&/tea|coffee|chocolate/i.test(m.label||''))m.act=()=>{a();fed(6,45);};}};
 /* a night's sleep comes with breakfast: there's always toast */
 const s0=sleepIn;sleepIn=function(till){const h=W.hour,d=W.day;s0(till);setTimeout(()=>{if(W.hour!==h||W.day!==d){SUP.f=Math.max(SUP.f,till?45:85);SUP.w=Math.max(SUP.w,till?55:90);supKeep();}},700);};}
const supWord=()=>{const f=SUP.f,w=SUP.w,l=Math.min(f,w);return l<=0?(f<w?'Starving':'Parched'):l<25?(f<w?'Hungry':'Thirsty'):l<55?'Could manage something':'Well looked after';};
/* have you got it to hand? By the bike, or on you if there's a proper bag on your back */
const supNear=()=>P.foot?Math.hypot(FT.x-P.pos.x,FT.z-P.pos.z)<4||(LOOK[11]||0)>1||restHere():P.v<1;      /* restHere: at a picnic table with the bike in the bay (rests.js) */
function supEat(k){const n=k==='e'?SUP.e:SUP.d;if(!n){toast(k==='e'?'The sandwich tin is empty':'No water left','Cafés and garages sell both');return false;}
  if(!supNear()){toast(P.foot?'It\'s in the panniers, with the bike':'Stop first','A proper backpack would let you carry it');return false;}
  if((k==='e'?SUP.f:SUP.w)>92){toast(k==='e'?'You couldn\'t manage another bite':'Any more and you\'ll slosh');return false;}
  if(k==='e'){SUP.e--;fed(50,4);sfx('step-grass',.3);toast('Cheese and pickle',['Slightly squashed. Better for it','Tastes of the pannier, in a good way','You eat it looking at the view'][Math.floor(Math.random()*3)]);}
  else{SUP.d--;fed(0,55);sfx('bath-splash',.12);toast('That\'s better','Water. Can\'t fault it');}supKeep();return true;}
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
function supMenu(msg){const full=supFull(),L=[],mates=[...COOP.mates.values()].filter(m=>!m.s.foot||true).filter(m=>Math.hypot(m.x-P.pos.x,m.z-P.pos.z)<9);
  if(SUP.can.length)L.push({label:'Pour a can into the tank',sub:full?'You\'ve '+full+' with something in. The tank\'s at '+Math.round(P.fuel)+'%':'Empty. Any pump will fill '+(SUP.can.length>1?'them':'it')+', once the tank\'s full',price:'+'+CANL+'%',off:!full,why:'Nothing in it but the smell',act:()=>{closeBoard();supPour();}});
  if(full)for(const m of mates)L.push({label:'Pour one into '+m.name+'\'s tank',sub:'That\'s what mates are for',price:'Kind',act:()=>{closeBoard();supPour(m);}});
  L.push({label:'Eat a sandwich',sub:SUP.e?SUP.e+' in the tin. You\'re '+(SUP.f<25?'hungry':SUP.f<60?'getting peckish':'fine'):'The tin\'s empty',price:SUP.e+'/'+SUPMAX.e,off:!SUP.e,why:'Cafés and garages sell them',act:()=>{closeBoard();supEat('e');}});
  L.push({label:'Drink some water',sub:SUP.d?SUP.d+' bottle'+(SUP.d>1?'s':'')+' left':'Not a drop',price:SUP.d+'/'+SUPMAX.d,off:!SUP.d,why:'Cafés and garages sell it',act:()=>{closeBoard();supEat('d');}});
  L.push({label:'Back',sub:'',act:()=>kitMenu()});openMenu(msg||'In the panniers',L);}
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
function supTick(dt,live){if(OWNBIKE)canHang(OWNBIKE.pk,SUP.can.length);
  for(const[id,m]of COOP.mates){const r=m.s.raw||{};canHang(m.bk,Math.round(num(r.jn,0,2,0)));const j=r.jc;if(Array.isArray(j)&&SUP.seen.get(id)!==j[0]){SUP.seen.set(id,j[0]);if(j[1]===cleanName(COOP.name)){const n=num(j[2],0,CANL,0);P.fuel=Math.min(100,P.fuel+n);toast(m.name+' poured you a can of petrol','Tank at '+Math.round(P.fuel)+'%');sfx('ferry-ramp',.12);}}}
  if(!live)return;const hot=landOf(bodyX(),bodyZ())==='dalmalio'&&W.hour>9&&W.hour<19?1.5:1,busy=P.foot&&COOP.walk>.9?1.6:1;
  SUP.f=Math.max(0,SUP.f-dt*.027*busy);SUP.w=Math.max(0,SUP.w-dt*.040*hot*busy);
  if(SUP.f<=0||SUP.w<=0)P.warm=Math.max(12,P.warm-dt*.55);
  if((SUP.t-=dt)>0)return;SUP.t=8;supKeep();const l=Math.min(SUP.f,SUP.w),lv=l<=0?2:l<25?1:0;
  if(lv>SUP.told){SUP.told=lv;const w=SUP.w<=SUP.f;if(MSG.step!==9)return;
    if(!told('hungry'))tell('dispatch',[w?'When did you last have a drink? And I don\'t mean the rain.':'When did you last eat? I can hear your stomach from here.','Any café will see to it, and they\'ll do you sandwiches and water for the panniers. Garages too. H beside the bike to get at them.']);
    else note('You',lv>1?(w?'Parched. You can\'t run like this':'Starving. You can\'t run like this'):w?'Thirsty':'Hungry');}}
/* too empty to run */
const supWeak=()=>SUP.f<=0||SUP.w<=0;
function supPhone(){const bar=(v,c)=>`<div class="m"><i style="width:${clamp(v,0,100)}%;background:${c}"></i></div>`,row=(n,v,c)=>`<div class="row" style="margin-top:6px"><span>${n}</span><span>${Math.round(v)}%</span></div>${bar(v,v<25?'#ff5a5a':c)}`,b=(a,t,ok)=>`<button class="tog wide" data-act="${a}"${ok?'':' disabled'} style="margin-top:8px${ok?'':';opacity:.55'}">${t}</button>`;
  return row('Food',SUP.f,'#ffb347')+row('Water',SUP.w,'#5fc8ff')+`<div class="dim" style="margin-top:5px">${supWord()}. ${SUP.e} sandwich${SUP.e===1?'':'es'}, ${SUP.d} water, ${SUP.can.length?supFull()+' of '+SUP.can.length+' cans full':'no jerrycan'}</div>`+b('supe','Eat a sandwich',SUP.e>0&&supNear())+b('supd','Drink some water',SUP.d>0&&supNear());}
$('phone').addEventListener('click',e=>{const q=e.target.closest('[data-act]');if(!q)return;if(q.dataset.act==='supe')supEat('e');else if(q.dataset.act==='supd')supEat('d');else return;phoneT=0;});
{const f=myState;myState=function(){const s=f();if(SUP.can.length)s.jn=SUP.can.length;else if(SUP.hadCan)s.jn=null;SUP.hadCan=SUP.can.length>0;if(SUP.gift){s.jc=SUP.gift;if(performance.now()-SUP.gt>9000){SUP.gift=null;s.jc=null;}}return s;};}
