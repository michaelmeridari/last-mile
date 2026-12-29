/* ---------- UI bits ---------- */
/* a short line at the bottom of the view, for "can't do that" and for people talking to you */
const HINT={s:'',t:0};
function toast(a,b){HINT.s=keyText(b?a+' · '+b:a);HINT.t=b?3.2:2.2;}
const TIERS=[
  {name:'Standard',ref:16,slack:45,rate:112,cargo:['Boxed parts','Online orders','Mail sacks','Spare tyres'],col:'#c9c6ff'},
  {name:'Express',ref:24,slack:20,rate:160,cargo:['Legal documents','Laptop repair','Contract papers','Signed deeds'],col:'#5fe3ff'},
  {name:'Priority',ref:30,slack:12,rate:248,cargo:['Lab samples (keep cold)','Pharmacy cooler','Blood bank cooler'],col:'#ff5fa8',rep:3},
  {name:'Fragile',ref:14,slack:60,rate:216,cargo:['Antique clock','Glassware','Wedding cake','Stained glass panel'],col:'#7cf2a0',fragile:true}
];
let board=[],boardLoc=null;
let menu=[];
function openMenu(title,items){
  menu=items;boardOpen=true;$('boardH').textContent=title;$('jobs').innerHTML='';
  items.forEach((it,i)=>{
    const row=document.createElement('div');row.className='job'+(it.off?' lock':'');
    const k=document.createElement('div');k.className='k';k.textContent=i+1;
    const mid=document.createElement('div');const t=document.createElement('div');t.className='t';
    if(it.tag){const tag=document.createElement('span');tag.className='tag';tag.style.color=it.col||'#fff';tag.textContent=it.tag;t.append(tag);}
    t.append(document.createTextNode(it.label));const s_=document.createElement('div');s_.className='s';s_.textContent=it.sub||'';mid.append(t,s_);
    const pr=document.createElement('div');pr.className='p';pr.textContent=it.price||'';
    if(it.pic){const w=document.createElement('div');w.className='sw'+(it.tall?' tall':'');if(it.svg)w.innerHTML=it.pic;else w.style.background=it.pic;row.className+=' pic';row.append(k,w,mid,pr);}else{const I=menuIcon(it);/* js/menuicons.js */if(I){const n=document.createElement('span');n.textContent=k.textContent;k.textContent='';k.className='k ki';k.append(n,I);row.className+=' hasmi';}row.append(k,mid,pr);}row.style.cursor='pointer';row.onclick=()=>menuPick(i);$('jobs').appendChild(row);
  });
  $('boardOv').hidden=false;try{document.exitPointerLock&&document.exitPointerLock();}catch(_){}
}
function menuPick(i){const it=menu[i];if(!it)return;if(it.off){if(it.why)toast(it.why);return;}it.act();}
function cafeMenu(name){if(ALMENU[name])return ALMENU[name]();if(name==='The Second Cup')return thCafeMenu();
  const buy=(cost,fn,msg)=>()=>{if(P.cash<cost){toast('Not enough cash');return;}P.cash-=cost;ledger(msg,-cost);fn();note('Bank','£'+cost+' · '+msg);closeBoard();};
  openMenu(name,[
    {label:'Flat white',sub:'Warms you right up',price:'£4',act:buy(4,()=>P.warm=100,'Lovely flat white')},
    {label:'Pot of tea',sub:'A decent warm-up',price:'£3',act:buy(3,()=>P.warm=Math.min(100,P.warm+50),'Proper cup of tea')},
    {label:'Bacon roll',sub:'Warm and fed for the next run',price:'£6',act:buy(6,()=>P.warm=100,'Bacon roll, brown sauce')},
    {label:'Slice of cake',sub:'Purely for morale',price:'£3',act:buy(3,()=>{},'Cake. Excellent decision')},
    {label:'For the road',sub:'Sandwiches, water, a jerrycan',price:'From £2',act:()=>supShop(()=>cafeMenu(name))}]);
}
function gamesMenu(){openMenu('Pixel Pit',[{label:'Games',sub:'For your phone',act:gameShelf},...LOOK_KINDS.map(([k,l,sub])=>({label:l,sub,act:()=>lookShelf(k)}))]);}
function gameShelf(nv){nv=nv==='yu'||nv==='nv'||nv==='dm'||nv==='tt'?nv:'';
  openMenu(nv==='yu'?YKSTALL+': games':nv==='tt'?THSTALL+': games':nv==='dm'?DMSTALL+': games':nv?'Pixel Peak':'Pixel Pit: games',[...Object.entries(GAMES).filter(([id,g])=>id!=='snek'&&(g.nv||'')===nv).map(([id,g])=>{
    const own=OWNED.has(id);return{label:g.name,sub:g.desc,price:own?'Owned':'£'+g.price,off:own,why:'Already on your phone',
      act:()=>{if(P.cash<g.price){toast('Not enough cash','£'+g.price+' needed');return;}P.cash-=g.price;ledger(g.name,-g.price);OWNED.add(id);saveOwned();renderGameList();note('Games',g.name+' installed. Ready to play in Games');closeBoard();}};}),nv==='yu'||nv==='dm'||nv==='tt'?{label:'Back',sub:'See everything else',act:nv==='yu'?ykStallMenu:nv==='tt'?thStallMenu:dmStallMenu}:nv?{label:'Just looking',sub:'They don\'t mind',act:closeBoard}:{label:'Back',sub:'See everything else',act:gamesMenu}]);
}
/* about what a shift pays for the same time in the saddle (SHIFT_X in shift.js). A fee for turning out, then so much a kilometre, a little more for a good name, and the ferry on top */
const payFor=(t,d,sea)=>Math.round((d/1000*t.rate*(1+Math.min(P.rep,20)*.03)+120+(sea?600:0))/5)*5;
/* how far: 'local', 'national' or 'intl'. Left out, it's whichever there is, more often near than far. While you're being shown the ropes you stay in the country */
function makeJob(l,t,k){const has=k=>!(k==='intl'&&MSG.step>0&&MSG.step<9)&&jobScope(l,k).length>0;if(!k||!has(k)){const r=Math.random(),W_=MSG.step>0&&MSG.step<9?['national','local']:r<.32?['local','national','intl']:r<.76?['national','local','intl']:['intl','national','local'];k=W_.find(has)||'national';}
  const L=jobScope(l,k),dest=pick(L.length?L:towns.filter(x=>x!==l&&!visaBars(x.x,x.z))),d=netDist(l,dest),sea=netSea(l,dest),hill=netHill(l,dest);
  return{tier:t,dest,from:l,k,d,sea,time:d/t.ref+t.slack*(k==='local'?1.7:1)+(sea?480:0)+hill*.03,pay:payFor(t,d,sea)+Math.round(hill/1000*24/5)*5+(k==='intl'?300:k==='local'?180:0),cargo:pick(t.cargo)};}
const JOBK=[['local','LOCAL','Round the corner'],['national','NATIONAL','Across the country'],['intl','INTERNATIONAL','Over a border, with £300 for the paperwork']];
function openBoard(l){
  boardLoc=l;boardOpen=true;
  const held=MSG.held&&MSG.held.from===l?MSG.held:null;
  board=held?[held]:[];{const T=[...TIERS].sort(()=>Math.random()-.5),early=MSG.step>0&&MSG.step<9;let n=0;for(const[k]of JOBK){if(k==='intl'&&early)continue;const D=jobScope(l,k),u=new Set();for(let q=0;q<2&&D.length;q++){const t=T[n++%4];let j=makeJob(l,t,k);for(let z=0;z<6&&u.has(j.dest)&&D.length>1;z++)j=makeJob(l,t,k);u.add(j.dest);board.push(j);}}}
  $('boardH').textContent=l.name+' depot';
  $('jobs').innerHTML='';
  menu=board.map((j,i)=>({act:()=>acceptJob(i)}));
  try{document.exitPointerLock&&document.exitPointerLock();}catch(_){}
  let grp='';const head=(t,sub)=>{const h=document.createElement('div');h.className='jh';h.textContent=t;const q=document.createElement('span');q.textContent=sub;h.append(q);$('jobs').appendChild(h);};
  board.forEach((j,i)=>{
    const g=j===held?'held':j.k;if(g!==grp){grp=g;const K=JOBK.find(q=>q[0]===g);g==='held'?head('HELD FOR YOU','Maud put your name on it'):K&&head(K[1],K[2]);}
    const lockd=j.tier.rep&&P.rep<j.tier.rep;
    const row=document.createElement('div');row.className='job'+(lockd?' lock':'');
    const k=document.createElement('div');k.className='k';k.textContent=i+1;
    const mid=document.createElement('div');
    const t=document.createElement('div');t.className='t';const tag=document.createElement('span');tag.className='tag';tag.style.color=j.tier.col;tag.textContent=j.tier.name;t.append(tag,document.createTextNode(j.cargo));
    const s=document.createElement('div');s.className='s';s.textContent=lockd?'Needs reputation '+j.tier.rep:('To '+j.dest.name+' · '+(j.d/1000).toFixed(1)+' km · '+fmtTime(j.time)+(j.sea?' · ferry':'')+(j.tier.fragile?' · riding scored':'')+(j===held?' · held for you':''));
    mid.append(t,s);
    const p=document.createElement('div');p.className='p';p.textContent='£'+j.pay;
    row.append(k,mid,p);row.style.cursor='pointer';row.onclick=()=>acceptJob(i);$('jobs').appendChild(row);
  });
  if(!(MSG.step>0&&MSG.step<9)&&!board.some(j=>j.k==='intl'))head(JOBK[2][1],'Nothing you\'ve a visa for yet. Any town hall will sell you one');
  $('boardOv').hidden=false;
}
$('boardX').onclick=()=>closeBoard();
function closeBoard(){boardOpen=false;$('boardOv').hidden=true;if(started&&!locked)tryLock();}
function acceptJob(i){
  const j=board[i];if(!j)return;
  if(j.tier.rep&&P.rep<j.tier.rep){toast('Not yet','Priority jobs need reputation '+j.tier.rep);return;}
  P.job={...j,left:j.time,cond:100,at:'bay',going:false};COOP.ride=null;closeBoard();toast('Bay '+(myBay()+1)+', through the back');

}
function nearLoc(){let b=null,bd=26;for(const l of LOCS){const d=Math.hypot(l.x-bodyX(),l.z-bodyZ());if(d<bd){bd=d;b=l;}}return b;}
function interact(){
  if(DMR.use&&DMR.use())return;
  if(sledUse())return;
  if(horseUse())return;
  if(shiftOverUse()||skiUse()||shiftUse())return;
  if(sitUse())return;
  if(gdUse()||trUse())return;
  if(bikesUse())return;
  if(ferryUse())return;if(cargoUse())return;
  if(petUse())return;
  if(homeUse())return;
  if(P.inside&&P.inside.type==='mall'){mallUse(mallSpot());return;}
  if(P.inside){const sp=roomSpot(),t=P.inside.type,loc=P.inside.loc;if(t==='hotel'){hotelUse(sp);return;}if(t==='club'){clubUse(sp);return;}if(t==='track'){trackUse(sp);return;}
    if(sp==='counter'){if(t==='cafe')cafeMenu(P.inside.name);else if(t==='games')gamesMenu();else if(t==='garage')garageMenu();else if(t==='bank')bankMenu();else if(t==='embassy'){VF.here=false;embassyMenu();}
      else if(t==='depot'){const j=P.job;if(!j)openBoard(loc);else if(j.at==='shelf'&&j.dest===loc)deliver();else if(j.at==='bay'&&j.from===loc)toast('Your parcel\'s in bay '+(myBay()+1)+', through the back');else if(j.dest===loc)toast('Put it under '+DROPS[j.tier.name].name+' in the back first');else toast('You\'ve one for '+j.dest.name+' to deliver first');}}
    return;}
  {const sh=!P.foot&&P.v<4&&nearShellFront(P.pos.x,P.pos.z,7);if(sh&&sh.type!=='depot'){toast('Press B to get off, then walk in');return;}}
  const l=nearLoc();if(!l)return;
  if(P.v>4){toast('Slow down first');return;}
  if(l.type==='town'){
    toast(P.foot?'The desk is inside':'Press B to get off. The desk is inside');
  } else toast('The café is inside','Get off the bike (B) and walk in');
}
function deliver(){
  const j=P.job;const onTime=j.left>=0;
  let pay=j.pay*(j.cond/100);
  if(!onTime)pay*=j.tier.name==='Priority'?.2:.4;
  else if(j.left>j.time*.3)pay*=1.15;
  pay=coopDelivered(j,Math.round(pay),onTime&&j.cond>=70);P.cash+=pay;ledger('Delivery to '+j.dest.name,pay);loanCut(pay);P.done=(P.done||0)+1;
  let dr=0;if(onTime&&j.cond>=70)dr=j.tier.name==='Priority'?2:1;else if(!onTime||j.cond<40)dr=-1;
  P.rep=Math.max(0,P.rep+dr);
  deliveredMsg(j,pay,onTime,dr);
  sfx('delivery-done',.7);leaveParcel();P.job=null;
}
function ledger(what,amt){(P.ledger=P.ledger||[]).push([what,amt]);if(P.ledger.length>30)P.ledger.shift();}
function recover(){
  if(P.dmg>=100)return towToGarage();
  let best=null,bd=1e12;for(const l of LOCS){if(l.type!=='services'||visaBars(l.x,l.z))continue;const d=Math.hypot(l.x-P.pos.x,l.z-P.pos.z)+(landOf(l.x,l.z)!==landOf(P.pos.x,P.pos.z)?3e4:0);if(d<bd){bd=d;best=l;}}
  if(P.job&&P.job.at==='hand')P.job.at=P.job.going?'bike':'bay';P.cash-=40;ledger('Recovery truck',-40);AB.bike=AB.foot=-1;P.foot=false;lookYaw=0;lookPitch=0;P.pos.set(best.x,surfaceH(best.x,best.z),best.z);P.yaw=best.yaw||0;P.v=0;P.fuel=Math.max(P.fuel,25);P.idx=-1;FT.stair=FT.lx=FT.lz=undefined;trafficFill=true;return best;
}
