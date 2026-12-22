/* ---------- The Lantern Hotel: where you wake up, and where the reset button brings you back to ---------- */
const INN=SHELLS.find(s=>s.type==='hotel');
/* the first empty room, and you keep it */
function myRoom(){if(P.room)return HROOMS[P.room-1];const full=[...COOP.peers.values()].map(s=>s.room);return HROOMS.find(o=>!full.includes(o.n))||HROOMS[0];}
function hotelSpot(lx,lz){
  if(lx>-7&&lx<-2.9&&lz>3.4&&lz<5.2)return'desk';
  const o=HROOMS[(P.room||1)-1];if((W.hour>18||W.hour<5)&&Math.abs(lx-o.s*5.3)<2&&Math.abs(lz-(o.zh-o.q*1.05))<1.9&&(lz-(-2.65))*o.q>0)return'bed';
  return null;}
function hotelPrompt(sp){return sp==='desk'?'E: Ask at reception':sp==='bed'?'E: Sleep until morning':'';}
function toHotel(){
  MSG.later=null;const o=myRoom(),bay=hotelBay(o.n-1);P.room=o.n;if(P.job&&P.job.at==='hand')P.job.at=P.job.going?'bike':'bay';AB.bike=AB.foot=-1;
  P.v=P.rev=P.revHold=P.steer=P.lean=0;P.limiter=0;P.idx=-1;P.shake=P.crashT=0;P.fuel=Math.max(P.fuel,25);P.pos.set(bay.x,surfaceH(bay.x,bay.z),bay.z);P.yaw=bay.yaw;
  Object.assign(DRY,{x:bay.x,z:bay.z,yaw:bay.yaw,nx:bay.x,nz:bay.z,nyaw:bay.yaw,t:.7});
  P.foot=true;const lx=o.s*7.0,lz=o.zc-o.q*.55;[FT.x,FT.z]=toWorld(INN,lx,lz);FT.y=INN.y;FT.stair=FT.lx=FT.lz=undefined;P.inside=INN;
  /* facing the door, with the bed on one side */
  const[dx,dz]=toWorld(INN,o.s*1.2,o.zc+o.q*.25);FT.yaw=Math.atan2(-(dx-FT.x),-(dz-FT.z));FT.pitch=-.08;lookYaw=lookPitch=0;trafficFill=true;
}
function blackout(fn){const f=$('fade');f.style.opacity=1;setTimeout(()=>{fn();setTimeout(()=>f.style.opacity=0,220);},300);}
function sleepIn(){
  if(coopGuest()){toast(coopGuest().name+' keeps the clock');return;}
  for(const m of COOP.mates.values())if(Math.hypot(m.x-FT.x,m.z-FT.z)>60){toast('Not while '+m.name+' is out riding');return;}
  if(P.job){toast('Not with a parcel to deliver');return;}
  blackout(()=>{W.hour=7;P.warm=100;W.rainT=0;});}
function hotelUse(sp){
  if(sp==='bed')return sleepIn();
  if(sp!=='desk')return;
  openMenu('The Lantern Hotel',[
    {label:'Which room am I in?',sub:'Room '+P.room+', down the corridor',act:()=>{closeBoard();}},
    {label:'Full breakfast',sub:'Warms you through for the road',price:'£7',act:()=>{if(P.cash<7){toast('Not enough cash');return;}P.cash-=7;ledger('Hotel breakfast',-7);P.warm=100;closeBoard();note('Bank','£7 · Full breakfast');}}]);
}
