/* ---------- racing at Wethercote Park: who's where, worked out from the clock ----------
   A race is a pure function of its number and the time since the start, so both riders see the same cars in
   the same places and the same winner, with nothing sent between you. */
const CIR=ROADS.find(r=>r.cls==='track'),CLEN=CIR?CIR.len:1;
const RACERS=[['Redstart',0xc4282a,'#ff6a5a'],['Kingfisher',0x1f62b8,'#6ab0ff'],['Yellowhammer',0xe8b81f,'#ffd84a'],['Greenfinch',0x2f7d3a,'#7cf2a0'],['Barn Owl',0xe9e6dc,'#f4f1e6'],['Raven',0x1c1d22,'#a9afc0']];
/* seconds of game time since day one; an ordinary second is one second */
W.day=W.day||0;const TT=()=>(W.day*24+W.hour)*40;
/* the start line is where the front straight passes the middle of the grandstand */
const S0=(()=>{let b=0,bd=1e9;for(const p of CIR.pts){const d=Math.hypot(p.x-TRK.x,p.z-(TRK.z-85));if(d<bd){bd=d;b=p.s;}}return b;})();
const wrap=s=>((s%CLEN)+CLEN)%CLEN;
/* a point q metres past the start line and lat metres to the right */
function trackPt(q,lat){const p=roadPointAt(CIR,wrap(S0+q));return{x:p.x-p.tz*lat,z:p.z+p.tx*lat,y:p.y+.04,yaw:Math.atan2(-p.tx,-p.tz),tx:p.tx,tz:p.tz};}
/* where you are against the track: s along it, lat metres right of the middle */
function trackAt(x,z){let best=null,bd=1e9;const P_=CIR.pts;for(let i=1;i<P_.length;i++){const a=P_[i-1],b=P_[i],q=segDist(x,z,[a.x,a.z],[b.x,b.z]);if(q.d<bd){bd=q.d;const l=b.s-a.s||1,tx=(b.x-a.x)/l,tz=(b.z-a.z)/l;best={d:q.d,s:lerp(a.s,b.s,q.t),lat:-(x-a.x)*tz+(z-a.z)*tx,tx,tz,y:lerp(a.y,b.y,q.t)};}}best.q=wrap(best.s-S0);return best;}
/* how fast a car takes each part of the lap: grip in the bends, brakes before them, engine after */
const PACE=(()=>{const n=Math.round(CLEN/2),v=[],ds=CLEN/n;for(let i=0;i<n;i++){const a=trackPt(i*ds-12,0),b=trackPt(i*ds+12,0);let t=b.yaw-a.yaw;t=Math.abs(Math.atan2(Math.sin(t),Math.cos(t)));v.push(Math.min(46,Math.sqrt(15*24/Math.max(.02,t))));}
  for(let k=0;k<2;k++){for(let i=1;i<=n*2;i++){const a=v[(i-1)%n],j=i%n;v[j]=Math.min(v[j],Math.sqrt(a*a+2*7*ds));}for(let i=n*2;i>0;i--){const a=v[i%n],j=(i-1)%n;v[j]=Math.min(v[j],Math.sqrt(a*a+2*11*ds));}}
  return{v,ds,n};})();
/* the distance a standard car has covered t seconds after a standing start (q=0 at the front of the grid) */
const LAPS=3,REFDT=.05,REF=(()=>{const o=[0];let q=0,v=0;while(q<CLEN*(LAPS+1.2)){const w=PACE.v[Math.floor(wrap(q)/PACE.ds)%PACE.n];v=Math.min(w,v+REFDT*Math.max(1.2,9*(1-v/60)));q+=v*REFDT;o.push(q);}return o;})();
const refQ=t=>{if(t<=0)return 0;const k=t/REFDT,i=Math.floor(k);return i>=REF.length-1?REF[REF.length-1]:lerp(REF[i],REF[i+1],k-i);};
const refT=q=>{let a=0,b=REF.length-1;while(a<b-1){const m=(a+b)>>1;REF[m]<q?a=m:b=m;}return(a+(q-REF[a])/((REF[b]-REF[a])||1))*REFDT;};
const REFLAP=refT(CLEN*2)-refT(CLEN);
/* one race. o: {laps, pace (1 = the show cars), cars} */
const _races=new Map();
function getRace(id,o){const key=id+'|'+(o?o.pace.toFixed(3)+o.cars:'');let R=_races.get(key);if(R)return R;o=o||{pace:1,cars:6};
  const r=mulberry(id*7919+1301);for(let i=0;i<5;i++)r();const ix=[0,1,2,3,4,5].map(i=>[r(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]).slice(0,o.cars),goal=CLEN*LAPS;
  const cars=ix.map((n,slot)=>{const form=r(),luck=r(),g=7+slot*5.5,k=(.972+.020*form+.014*luck)*o.pace,w=[.10+r()*.06,.19+r()*.09],f=[r()*6.28,r()*6.28],a=[.42+r()*.25,.16+r()*.12];
    const nz=t=>a[0]*(Math.sin(w[0]*t+f[0])-Math.sin(f[0]))+a[1]*(Math.sin(w[1]*t+f[1])-Math.sin(f[1])),raw=t=>t<=0?-g:refQ(Math.max(0,t*k+nz(t)*Math.min(1,t/8)))-g;
    let lo=20,hi=400;for(let i=0;i<40;i++){const m=(lo+hi)/2;raw(m)<goal?lo=m:hi=m;}
    return{n,slot,form,g,raw,fin:hi,latP:(slot%2?2.1:-2.1),wob:r()*6.28};});
  const order=cars.slice().sort((a,b)=>a.fin-b.fin);order.forEach((c,i)=>c.place=i);
  /* past the flag they ease off down the straight, in the order they finished */
  for(const c of cars)c.q=t=>t<c.fin?c.raw(t):goal+(150-c.place*9)*(1-Math.exp(-(t-c.fin)/3.6));
  /* odds: play it out many times knowing only the form, then shave a little for the house */
  const m=mulberry(id*31+7),win=cars.map(()=>.6);for(let q=0;q<400;q++){let b=0,bv=1e9;cars.forEach((c,i)=>{const t=(refT(goal+c.g)+(m()-.5)*1.6)/(.972+.020*c.form+.014*m());if(t<bv){bv=t;b=i;}});win[b]++;}
  cars.forEach((c,i)=>{const o=.92*400/win[i];c.odds=o<3?Math.max(1.4,Math.round(o*5)/5):o<10?Math.round(o*2)/2:Math.min(40,Math.round(o));});
  R={id,cars,order,laps:LAPS,end:order[order.length-1].fin};_races.set(key,R);if(_races.size>12)_races.delete(_races.keys().next().value);return R;}
/* five meetings a day: 80 seconds for the bets, then the race, then the result */
const CYCLE=192,BETS_OPEN=80;
const raceId=()=>Math.floor((TT()+1e-6)/CYCLE),raceT=()=>TT()-raceId()*CYCLE-BETS_OPEN;

/* ---- hiring the track ----
   HIRE is yours or your mate's: {stamp, kind:'solo'|'cars'|'mates', by, t0 (0 until the lights start), until, pace} */
const HIRE={mine:null,run:null,best:0};try{HIRE.best=+localStorage.getItem('lm-lap')||0;}catch(_){}
const hireOk=h=>h&&TT()<h.until&&TT()>h.until-900;
function hired(){if(hireOk(HIRE.mine))return HIRE.mine;for(const s of COOP.peers.values())if(hireOk(s.hire))return s.hire;return null;}
/* what's happening right now: {h, race, t} with t seconds from the start (negative before) */
function trackNow(){const h=hired();if(h)return{h,race:h.kind==='cars'?getRace(h.stamp%99991,{pace:h.pace,cars:5}):null,t:h.t0?TT()-h.t0:-99};return{h:null,race:getRace(raceId()),t:raceT()};}

/* ---- bets: with your courier's wages, on the scheduled races only ---- */
const BETS=[];
function placeBet(c,stake){if(P.cash<stake){toast('Not enough cash');return;}if(hired()||raceT()>-1){toast('The betting\'s closed');closeBoard();return;}
  P.cash-=stake;ledger('Bet on '+RACERS[c.n][0],-stake);BETS.push({id:raceId(),n:c.n,stake,odds:c.odds});closeBoard();note('Wethercote Park','£'+stake+' on '+RACERS[c.n][0]+'. £'+Math.round(stake*c.odds)+' back if it wins');sfx('phone-pop',.4);}
function settleBets(){const id=raceId(),t=raceT(),h=hired();for(let i=BETS.length-1;i>=0;i--){const b=BETS[i],R=getRace(b.id);
    if(h&&b.id===id&&t<0||b.id>id){BETS.splice(i,1);P.cash+=b.stake;ledger('Bet returned',b.stake);note('Wethercote Park','Race called off. Your £'+b.stake+' is back');continue;}
    if(b.id<id||t>R.order[0].fin+1){BETS.splice(i,1);const w=R.order[0];if(w.n===b.n){const v=Math.round(b.stake*b.odds);P.cash+=v;ledger(RACERS[b.n][0]+' won',v);note('Wethercote Park',RACERS[b.n][0]+' came in! £'+v+' is yours');}else note('Wethercote Park',RACERS[w.n][0]+' won it. '+RACERS[b.n][0]+' came '+['first','second','third','fourth','fifth','last'][R.cars.find(c=>c.n===b.n).place]);}}}
function betMenu(){
  if(hired()){toast('No racing while the track\'s hired');return;}const t=raceT(),R=getRace(raceId());if(t>-1){toast('This one\'s off. Bets for the next open in '+Math.ceil(CYCLE-BETS_OPEN-t)+' seconds');return;}
  const fav=Math.min(...R.cars.map(c=>c.odds));
  openMenu('Next race: who\'s your money on?',R.cars.slice().sort((a,b)=>a.odds-b.odds).map(c=>({label:RACERS[c.n][0],tag:'No. '+(c.n+1),col:RACERS[c.n][2],sub:(c.odds===fav?'The favourite. ':c.odds>12?'An outsider. ':'')+'Starts '+['first','second','third','fourth','fifth','last'][c.slot]+' on the grid',price:'£10 pays £'+Math.round(c.odds*10),
    act:()=>openMenu(RACERS[c.n][0]+': how much?',[5,10,25,50,100].map(s=>({label:'£'+s,sub:'Pays £'+Math.round(s*c.odds)+' if it wins',off:P.cash<s,why:'Not enough cash',act:()=>placeBet(c,s)})))})));}
function hireMenu(){
  if(hired()){toast(HIRE.mine&&hireOk(HIRE.mine)?'It\'s yours. The gate\'s by the café':'It\'s hired already');return;}
  if(raceT()>-1&&raceT()<getRace(raceId()).end){toast('Wait for the cars to finish this one');return;}
  const mate=[...COOP.mates.values()][0],go=(kind,fee)=>()=>{if(P.cash<fee){toast('Not enough cash');return;}P.cash-=fee;ledger('Track hire',-fee);const stamp=Date.now()%1e9;
    HIRE.mine={stamp,kind,by:COOP.name||'Rider',t0:0,until:TT()+300,pace:clamp(HIRE.base?REFLAP/(HIRE.base*1.03):1.08,1,1.5)};closeBoard();note('Wethercote Park','The track\'s yours. Ride in through the gate by the café and stop on the grid');};
  openMenu('Hire the circuit',[{label:'Time trial',sub:LAPS+' laps on your own'+(HIRE.best?'. Your best is '+lapTxt(HIRE.best):''),price:'£15',act:go('solo',15)},
    {label:'Race the club cars',sub:LAPS+' laps against five of them. £1,500 for winning, £700 for second, £400 for third',price:'£30',act:go('cars',30)},
    {label:mate?'Race '+mate.name:'Race your mate',sub:mate?LAPS+' laps, and the loser buys the tea':'You\'ll need somebody riding with you',price:'£20',off:!mate,why:'Nobody\'s riding with you yet',act:go('mates',20)}]);}
const lapTxt=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');

/* ---- your own race ---- */
const onGrid=(x,z)=>{const a=trackAt(x,z),b=a.q>CLEN/2?a.q-CLEN:a.q;return Math.abs(a.lat)<5.5&&b>-46&&b<-1.5;};
function updateHire(dt){
  const h=hired(),me=HIRE.mine&&HIRE.mine===h?HIRE.mine:null;let r=HIRE.run;
  if(!h){HIRE.run=null;return;}
  const ready=!P.foot&&P.v<1.2&&AB.bike<0&&onGrid(P.pos.x,P.pos.z);
  if(me&&!h.t0&&ready){const m=[...COOP.mates.values()].find(m=>!m.s.foot&&onGrid(m.x,m.z));me.wait=(me.wait||0)+dt;if(h.kind!=='mates'||m)if((me.wait>1.5)){me.t0=TT()+7;me.until=me.t0+300;}}else if(me&&!h.t0)me.wait=0;
  if(!h.t0)return;const t=TT()-h.t0;
  if(!r||r.stamp!==h.stamp){if(t<0&&ready||t>=0&&t<1&&onGrid(P.pos.x,P.pos.z)&&!P.foot){const a=trackAt(P.pos.x,P.pos.z);r=HIRE.run={stamp:h.stamp,q:a.q-CLEN,last:a.q,lap:0,at:0,laps:[],fin:0,beep:-9};}else return;}
  /* held on the brakes until the lights go out */
  if(t<0){P.v=0;return;}
  const a=trackAt(P.pos.x,P.pos.z);let d=a.q-r.last;if(d>CLEN/2)d-=CLEN;if(d<-CLEN/2)d+=CLEN;if(Math.abs(d)<60&&a.d<14)r.q+=d;r.last=a.q;
  if(!r.fin&&r.q>=CLEN*(r.lap+1)){r.lap++;const l=t-r.at;r.laps.push(l);r.at=t;tuneLap(l);if(!HIRE.best||l<HIRE.best){HIRE.best=l;r.pb=1;try{localStorage.setItem('lm-lap',l);}catch(_){}}
    if(r.lap>=LAPS){r.fin=t;raceDone(h,r,me);}}
  if(me&&!r.told&&(r.fin||t>280)){const all=h.kind!=='mates'||[...COOP.mates.values()].every(m=>!m.s.run||m.s.run[0]!==h.stamp||m.s.run[2]);if(all||t-r.fin>60){r.told=1;me.until=TT()+12;}}
}
const rivals=(h,t)=>{const l=[];if(h.kind==='cars')for(const c of getRace(h.stamp%99991,{pace:h.pace,cars:5}).cars)l.push({name:RACERS[c.n][0],q:c.q(t),fin:t>c.fin?c.fin:0});for(const m of COOP.mates.values())if(m.s.run&&m.s.run[0]===h.stamp)l.push({name:m.name,q:m.s.run[1],fin:m.s.run[2]});return l;};
function racePos(h,r,t){return 1+rivals(h,t).filter(o=>r.fin?o.fin&&o.fin<r.fin:o.fin||o.q>r.q).length;}
function raceDone(h,r){const t=TT()-h.t0,p=racePos(h,r,t),best=Math.min(...r.laps);sfx('race-cheer',.7);
  if(h.kind==='solo')note('Wethercote Park',LAPS+' laps in '+lapTxt(r.fin)+'. Best lap '+lapTxt(best)+(r.pb?', and that\'s your record':''));
  else{const prize=h.kind==='cars'?[0,1500,700,400][p]||0:0;if(prize){P.cash+=prize;ledger('Race prize',prize);}
    note('Wethercote Park',(p===1?'You won it!':'You came '+['','first','second','third','fourth','fifth','last'][Math.min(p,6)]+'.')+(prize?' £'+prize+' prize money.':'')+' Best lap '+lapTxt(best));
    /* the grey bear, for beating somebody (js/tankbear.js) */if(p===1&&rivals(h,t).length&&bearGive('grey')){toast('The winner\'s bear!','He goes with the cup, and nobody\'s ever wanted the cup. He\'s on your tank');HINT.t=6;note('Wethercote Park','The grey bear\'s yours. He\'s sat on your tank with his medal on. Press H by the bike to swap him, or turn him round');}}}
/* while you're racing, the GPS becomes a lap timer. Returns true if it drew */
function raceScreen(g){const h=hired(),r=HIRE.run;if(!h||!r||r.stamp!==h.stamp||P.foot)return false;const t=TT()-h.t0;
  g.fillStyle='#0c0a1d';g.fillRect(0,0,256,256);g.textAlign='center';const F=(s,y,c,z)=>{g.fillStyle=c;g.font='900 '+z+'px Rubik, sans-serif';g.fillText(s,128,y);};
  if(t<0){F('ON THE GRID',60,'#5fe3ff',26);F(Math.ceil(-t),160,'#ffb347',90);return true;}
  F(r.fin?'FINISHED':'LAP '+Math.min(LAPS,r.lap+1)+' OF '+LAPS,42,'#5fe3ff',28);F(lapTxt(r.fin||t-r.at),108,'#fff',50);const n=rivals(h,t).length;
  if(n)F('P'+racePos(h,r,t)+' / '+(n+1),166,'#ffb347',42);F(r.laps.length?'LAST '+lapTxt(r.laps[r.laps.length-1]):'',202,'#c9c6ff',22);F(HIRE.best?'BEST '+lapTxt(HIRE.best):'',234,'#7cf2a0',22);return true;}
