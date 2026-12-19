/* ---------- UI bits ---------- */
let toastT=0;
function toast(a,b){$('toast').innerHTML='';const t=document.createTextNode(a);$('toast').appendChild(t);if(b){const s=document.createElement('small');s.textContent=b;$('toast').appendChild(s);}$('toast').style.opacity=1;toastT=3.2;}
const TIERS=[
  {name:'Standard',ref:16,slack:45,rate:30,cargo:['Boxed parts','Online orders','Mail sacks','Spare tyres'],col:'#c9c6ff'},
  {name:'Express',ref:24,slack:20,rate:46,cargo:['Legal documents','Laptop repair','Contract papers','Signed deeds'],col:'#5fe3ff'},
  {name:'Priority',ref:30,slack:12,rate:72,cargo:['Lab samples (keep cold)','Pharmacy cooler','Blood bank cooler'],col:'#ff5fa8',rep:3},
  {name:'Fragile',ref:14,slack:60,rate:56,cargo:['Antique clock','Glassware','Wedding cake','Stained glass panel'],col:'#7cf2a0',fragile:true}
];
let board=[],boardLoc=null;
const roadDist=(a,b)=>{const d=Math.abs(wrapS(a)-wrapS(b));return Math.min(d,L-d);};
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
    row.append(k,mid,pr);row.style.cursor='pointer';row.onclick=()=>menuPick(i);$('jobs').appendChild(row);
  });
  $('boardOv').hidden=false;try{document.exitPointerLock&&document.exitPointerLock();}catch(_){}
}
function menuPick(i){const it=menu[i];if(!it)return;if(it.off){if(it.why)toast(it.why);return;}it.act();}
function cafeMenu(name){
  const buy=(cost,fn,msg)=>()=>{if(P.cash<cost){toast('Not enough cash');return;}P.cash-=cost;ledger(msg,-cost);fn();toast(msg,'£'+cost);closeBoard();};
  openMenu(name,[
    {label:'Flat white',sub:'Warms you right up',price:'£4',act:buy(4,()=>P.warm=100,'Lovely flat white')},
    {label:'Pot of tea',sub:'A decent warm-up',price:'£3',act:buy(3,()=>P.warm=Math.min(100,P.warm+50),'Proper cup of tea')},
    {label:'Bacon roll',sub:'Warm and fed for the next run',price:'£6',act:buy(6,()=>P.warm=100,'Bacon roll, brown sauce')},
    {label:'Slice of cake',sub:'Purely for morale',price:'£3',act:buy(3,()=>{},'Cake. Excellent decision')}]);
}
function gamesMenu(){
  openMenu('Pixel Pit Games',Object.entries(GAMES).filter(([id])=>id!=='snek').map(([id,g])=>{
    const own=OWNED.has(id);return{label:g.name,sub:g.desc,price:own?'Owned':'£'+g.price,off:own,why:'Already on your phone',
      act:()=>{if(P.cash<g.price){toast('Not enough cash','£'+g.price+' needed');return;}P.cash-=g.price;ledger(g.name,-g.price);OWNED.add(id);saveOwned();renderGameList();toast(g.name+' installed','Find it in your phone\'s Games tab');closeBoard();}};}));
}
function openBoard(l){
  boardLoc=l;boardOpen=true;
  board=TIERS.map(t=>{const dest=pick(towns.filter(x=>x!==l));const d=netDist(l.s,dest.s);
    return{tier:t,dest,from:l,d,time:d/t.ref+t.slack,pay:Math.round(d/1000*t.rate*(1+P.rep*.04)+8),cargo:pick(t.cargo)};});
  $('boardH').textContent=l.name+' depot';
  $('jobs').innerHTML='';
  menu=board.map((j,i)=>({act:()=>acceptJob(i)}));
  try{document.exitPointerLock&&document.exitPointerLock();}catch(_){}
  board.forEach((j,i)=>{
    const lockd=j.tier.rep&&P.rep<j.tier.rep;
    const row=document.createElement('div');row.className='job'+(lockd?' lock':'');
    const k=document.createElement('div');k.className='k';k.textContent=i+1;
    const mid=document.createElement('div');
    const t=document.createElement('div');t.className='t';const tag=document.createElement('span');tag.className='tag';tag.style.color=j.tier.col;tag.textContent=j.tier.name;t.append(tag,document.createTextNode(j.cargo));
    const s=document.createElement('div');s.className='s';s.textContent=lockd?'Needs reputation '+j.tier.rep:('To '+j.dest.name+' · '+(j.d/1000).toFixed(1)+' km · '+fmtTime(j.time)+(j.tier.fragile?' · riding scored':''));
    mid.append(t,s);
    const p=document.createElement('div');p.className='p';p.textContent='£'+j.pay;
    row.append(k,mid,p);row.style.cursor='pointer';row.onclick=()=>acceptJob(i);$('jobs').appendChild(row);
  });
  $('boardOv').hidden=false;
}
function closeBoard(){boardOpen=false;$('boardOv').hidden=true;if(started&&!locked)tryLock();}
function acceptJob(i){
  const j=board[i];if(!j)return;
  if(j.tier.rep&&P.rep<j.tier.rep){toast('Not yet','Priority jobs need reputation '+j.tier.rep);return;}
  P.job={...j,left:j.time,cond:100};closeBoard();
  for(const l of LOCS)l.beam.visible=false;j.dest.beam.visible=true;
  toast(j.tier.name+' job accepted',j.cargo+' to '+j.dest.name);
}
function nearLoc(){let b=null,bd=26;for(const l of LOCS){const d=Math.hypot(l.x-bodyX(),l.z-bodyZ());if(d<bd){bd=d;b=l;}}return b;}
function interact(){
  if(P.inside){const sp=roomSpot(),t=P.inside.type,loc=P.inside.loc;
    if(sp==='counter'){if(t==='cafe')cafeMenu(P.inside.name);else if(t==='games')gamesMenu();
      else if(t==='depot'){if(P.job&&P.job.dest===loc)deliver();else if(P.job)toast('Job in progress','Deliver to '+P.job.dest.name+' first');else openBoard(loc);}}
    return;}
  if(!P.foot&&nearShellFront(P.pos.x,P.pos.z,7)&&P.v<4){toast('Get off the bike first','Press B, then walk in');return;}
  const l=nearLoc();if(!l)return;
  if(P.v>4){toast('Slow down','Stop on the pad to interact');return;}
  if(l.type==='town'){
    if(P.job&&P.job.dest===l)deliver();
    else if(P.job)toast('Job in progress','Deliver to '+P.job.dest.name+' first');
    else openBoard(l);
  } else toast('The café is inside','Get off the bike (B) and walk in');
}
function deliver(){
  const j=P.job;const onTime=j.left>=0;
  let pay=j.pay*(j.cond/100);
  if(!onTime)pay*=j.tier.name==='Priority'?.2:.4;
  else if(j.left>j.time*.3)pay*=1.15;
  pay=Math.round(pay);P.cash+=pay;ledger('Delivery to '+j.dest.name,pay);P.done=(P.done||0)+1;
  let dr=0;if(onTime&&j.cond>=70)dr=j.tier.name==='Priority'?2:1;else if(!onTime||j.cond<40)dr=-1;
  P.rep=Math.max(0,P.rep+dr);
  toast((onTime?'Delivered on time':'Delivered late')+' · £'+pay,'Condition '+Math.round(j.cond)+'% · reputation '+(dr>=0?'+':'')+dr);
  sfx('delivery-done',.7);j.dest.beam.visible=false;P.job=null;
}
function ledger(what,amt){(P.ledger=P.ledger||[]).push([what,amt]);if(P.ledger.length>30)P.ledger.shift();}
function recover(){
  if(P.cash<40){toast('Recovery needs £40');return;}
  let best=null,bd=1e12;for(const l of LOCS){if(l.type!=='services')continue;const d=Math.hypot(l.x-P.pos.x,l.z-P.pos.z);if(d<bd){bd=d;best=l;}}
  P.cash-=40;ledger('Recovery truck',-40);P.foot=false;lookYaw=0;lookPitch=0;P.pos.set(best.x,0,best.z);P.yaw=Math.atan2(-best.p.tx,-best.p.tz);P.v=0;P.fuel=Math.max(P.fuel,25);P.idx=-1;
  toast('Recovered to '+best.name,'£40 · fuel topped to 25%');
}
