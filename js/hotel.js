/* ---------- The Lantern Hotel: where you wake up, and where the reset button brings you back to ---------- */
const INN=SHELLS.find(s=>s.type==='hotel');
/* the first empty room, and you keep it */
function myRoom(){if(P.room)return HROOMS[P.room-1];const full=[...COOP.peers.values()].map(s=>s.room);return HROOMS.find(o=>!full.includes(o.n))||HROOMS[0];}
/* ---- bedroom doors: yours to open and shut; your mate's shows whatever they've done with it ---- */
function updateDoors(dt){const mine=HDOORS[P.room];for(const n in HDOORS){const d=HDOORS[n];if(d!==mine)d.shut=[...COOP.peers.values()].some(s=>s.room===+n&&s.shut);d.m.rotation.y=lerp(d.m.rotation.y,d.shut?d.cl:d.op,1-Math.exp(-dt*7));}}
function doorHold(x,z){const[lx,lz]=toLocal(INN,x,z);for(const n in HDOORS){const d=HDOORS[n];if(!d.shut||Math.abs(lz-d.zd)>.62)continue;const u=lx*d.s-1.16;if(Math.abs(u)<.36){const[a,b]=toWorld(INN,d.s*(1.16+(u<0?-.36:.36)),lz);return{x:a,z:b};}}return null;}
function flipDoor(){const d=HDOORS[P.room];d.shut=!d.shut;const[x,z]=toWorld(INN,d.s*1.2,d.zd);sfxAt('step-wood',1.2,x,INN.y+1,z);}
/* the house rules for what E does where you're standing */
function hotelSpot(lx,lz){
  {const d=HDOORS[P.room];if(d&&Math.abs(lx-d.s*1.16)<1.35&&Math.abs(lz-d.zd)<1.0)return'door';}
  {const q=HLIT.sw[(P.room||1)-1];if(q&&Math.hypot(q.x-lx,q.z-lz)<1.0){const[a,b]=toWorld(INN,q.x,q.z),dx=a-FT.x,dz=b-FT.z,d=Math.hypot(dx,dz);if((-Math.sin(FT.yaw)*dx-Math.cos(FT.yaw)*dz)/(d||1)>.7)return'light';}}
  if(lx>-7&&lx<-2.9&&lz>3.4&&lz<5.2)return'desk';
  {const q=hrInn();if(q){const[a,b]=toWorld(INN,q.x,q.z),dx=a-FT.x,dz=b-FT.z,d=Math.hypot(dx,dz);if(d<1.15&&(-Math.sin(FT.yaw)*dx-Math.cos(FT.yaw)*dz)/(d||1)>.6)return'radio';}}
  const o=HROOMS[(P.room||1)-1];if(Math.abs(lx-o.s*5.3)<2&&Math.abs(lz-(o.zh-o.q*1.05))<1.9&&(lz-(-2.65))*o.q>0)return'bed';
  if(wardrobeSpot(lx,lz))return'wardrobe';
  return null;}
function hotelPrompt(sp){return sp==='light'?swSay(HLIT.sw[(P.room||1)-1]):sp==='radio'?hrSay(hrInn()):sp==='wardrobe'?'E: Open the wardrobe':sp==='door'?(HDOORS[P.room].shut?'E: Open your door':'E: Shut your door'):sp==='desk'?'E: Ask at reception':sp==='bed'?bedSay(''):'';}
function toHotel(){
  {const L=LANDS[landOf(bodyX(),bodyZ())];if(L.stuck&&L.stuck())return;}      /* js/lands.js: a country to come has somewhere of its own */
  if(landOf(bodyX(),bodyZ())==='norvale'&&!homeNear()&&(nvInn()||nvDrop()))return;      /* alps.js: no crossing the border just to be put to bed */
  MSG.later=null;const o=myRoom(),bay=hotelBay(o.n-1);P.room=o.n;if(P.job&&P.job.at==='hand')P.job.at=P.job.going?'bike':'bay';AB.bike=AB.foot=-1;
  P.v=P.rev=P.revHold=P.steer=P.lean=0;P.limiter=0;P.idx=-1;P.shake=P.crashT=0;P.fuel=Math.max(P.fuel,25);P.dmg=Math.min(P.dmg||0,88);P.pos.set(bay.x,surfaceH(bay.x,bay.z),bay.z);P.yaw=bay.yaw;
  Object.assign(DRY,{x:bay.x,z:bay.z,yaw:bay.yaw,nx:bay.x,nz:bay.z,nyaw:bay.yaw,t:.7});
  P.foot=true;const lx=o.s*7.0,lz=o.zc-o.q*.55;[FT.x,FT.z]=toWorld(INN,lx,lz);FT.y=INN.y;FT.stair=FT.lx=FT.lz=undefined;P.inside=INN;{const d=HDOORS[o.n];d.shut=true;d.m.rotation.y=d.cl;}
  /* facing the door, with the bed on one side */
  const[dx,dz]=toWorld(INN,o.s*1.2,o.zc+o.q*.25);FT.yaw=Math.atan2(-(dx-FT.x),-(dz-FT.z));FT.pitch=-.08;lookYaw=lookPitch=0;trafficFill=true;
  homeStart()||(ALINNS[NVIN.pick]?alInn(NVIN.pick):NVIN.pick==='tortanya'?thInn():NVIN.pick==='yunhai'?yuInn():NVIN.pick==='bamhut'?yvHutIn():NVIN.pick==='dalmalio'?dmInn():NVIN.pick==='festamar'?dmFInn():NVIN.pick&&visaOk()&&nvInn());   /* or wherever you've made your home (homes.js) */
}
function blackout(fn){const f=$('fade');f.style.opacity=1;setTimeout(()=>{fn();setTimeout(()=>f.style.opacity=0,220);},300);}
/* a lie down in the daytime, which doesn't move the clock */
function napHome(){blackout(()=>{P.warm=100;});toast('Five minutes','Nobody noticed');}
/* your own bed, or your room at an inn. After dark it's for sleeping in; in the daytime it's where you say that this is where you'd like to wake up.
   k: a home, or an inn by the name innPick() knows it by ('' the Lantern) */
const bedNight=()=>W.hour>18||W.hour<5,bedHere=k=>k&&k.k?HOWN.home===k.k:!myHome()&&(NVIN.pick||'')===k;
function bedSay(k){if(bedNight())return'E: Sleep until morning';if(k&&k.k&&!homeMine(k))return'E: Lie down for a minute';return bedHere(k)?'You wake up here':'E: Wake up here from now on';}
function bedUse(k){if(bedNight())return sleepIn();if(k&&k.k){if(!homeMine(k))return napHome();if(!bedHere(k))setHome(k);return;}if(bedHere(k))return;if(k)innPick(k,{dalmalio:'The Rondine',norvale:'The Golden Chamois',tortanya:'The Long Verandah',yunhai:'The Unhurried Crane',bamhut:'The bamboo hut'}[k]);else{if(NVIN.pick){NVIN.pick='';try{localStorage.removeItem('lm-inn');}catch(_){}}setHome(null);}}
function sleepIn(till){
  if(coopGuest()){toast(coopGuest().name+' keeps the clock');return;}
  for(const m of COOP.mates.values())if(Math.hypot(m.x-FT.x,m.z-FT.z)>60){toast('Not while '+m.name+' is out riding');return;}
  if(P.job){toast('Not with a parcel to deliver');return;}
  blackout(()=>{if(till)W.hour=Math.max(W.hour,till);else{if(W.hour>7)W.day++;W.hour=7;}P.warm=100;W.rainT=0;});}
function hotelUse(sp){
  if(sp==='door')return flipDoor();if(sp==='bed')return bedUse('');
  if(sp==='light')return swUse(HLIT.sw[(P.room||1)-1]);if(sp==='radio')return hrUse(hrInn());if(sp==='wardrobe')return openStyle('wardrobe');
  if(sp!=='desk')return;
  openMenu('The Lantern Hotel',[
    {label:'Which room am I in?',sub:'Room '+P.room+', down the corridor',act:()=>{closeBoard();}},
    /* somewhere else has your bed: have it back */
    ...(myHome()||NVIN.pick?[{label:'Wake up here from now on',sub:'Instead of '+(myHome()?myHome().name.split(',')[0]+'. It stays yours':innName()),act:()=>{closeBoard();if(NVIN.pick){NVIN.pick='';try{localStorage.removeItem('lm-inn');}catch(_){}}setHome(null);}}]:[{label:'Where do I wake up?',sub:'Here. If you\'d rather, make a house you own your home, or ask at the Golden Chamois in Varnholt, the Rondine in Portamare, the Long Verandah in Halumeca, or the Unhurried Crane in Lanshu',act:()=>closeBoard()}]),
    {label:'Full breakfast',sub:'Warms you through for the road',price:'£7',act:()=>{if(P.cash<7){toast('Not enough cash');return;}P.cash-=7;ledger('Hotel breakfast',-7);P.warm=100;closeBoard();note('Bank','£7 · Full breakfast');}}]);
}
/* ---- the parking courts: tarmac, four bays and a sign; the hotel's has a shelter and room numbers ---- */
for(const C of COURTS){const s=C.s,inn=C.kind==='hotel',cw=inn?0x8a5a48:C.kind==='depot'?0x4a5a7a:0x9a948a,g=new THREE.Group(),p=new GB(),e=C.sd,T=new THREE.Color(.24,.24,.26),W=0xe6e4dc,X=(a,b)=>[Math.min(e*a,e*b),Math.max(e*a,e*b)],B=(a,b,y0,y1,z0,z1,c,o)=>{const[x0,x1]=X(a,b);p.box(x0,y0,z0,x1,y1,z1,c,o);};
 g.position.set(s.x,s.y,s.z);g.rotation.y=Math.atan2(s.ox,s.oz);scene.add(g);
 B(9.4,21,-.6,.07,-3.4,9.1,T);if(C.kind!=='fuel'){for(let k=0;k<=4;k++)B(11.1+k*2.1,11.2+k*2.1,.07,.074,-.9,2.6,W,true);B(11.1,19.7,.07,.074,-.95,-.85,W,true);}
 /* low wall round the back and side, and a lean-to over the bays */
 B(9.4,21,0,1.1,-3.6,-3.35,cw,true);/* the side wall stops where the pavement starts */let wz=8.6;while(wz>4&&kerbHit(s.x+s.oz*e*20.9+s.ox*wz,s.z-s.ox*e*20.9+s.oz*wz,s.y,.1))wz-=.2;B(20.8,21.05,0,1.1,-3.6,wz,cw,true);B(9.4,21.1,1.1,1.18,-3.65,-3.3,0xb8b0a0,true);B(20.75,21.1,1.1,1.18,-3.65,wz+.05,0xb8b0a0,true);
 if(inn)for(const x of[10.8,15.4,20.0]){p.tube([e*x,.07,-2.9],[e*x,3.1,-2.9],.06,.06,7,0x1f4a44);p.tube([e*x,.07,2.7],[e*x,2.7,2.7],.06,.06,7,0x1f4a44);p.tube([e*x,3.1,-2.9],[e*x,2.7,2.7],.05,.05,6,0x1f4a44);}
 if(inn){const[x0,x1]=X(10.5,20.3);p.quad([x0,2.72,3.0],[x1,2.72,3.0],[x1,3.2,-3.2],[x0,3.2,-3.2],0x3a5a54);p.quad([x1,2.67,3.0],[x0,2.67,3.0],[x0,3.15,-3.2],[x1,3.15,-3.2],0x8a8f88);}
 const m=new THREE.Mesh(p.build(),furnMat);m.castShadow=m.receiveShadow=true;g.add(m);
 if(inn)for(let k=0;k<4;k++){const q=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshLambertMaterial({map:canTex(96,96,(c,w,h)=>{c.fillStyle='#1f4a44';c.fillRect(0,0,w,h);c.fillStyle='#ffd98a';c.font='900 64px Rubik, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(k+1,w/2,h/2+4);})}));q.position.set(e*(12.2+k*2.1),1.55,-2.93);g.add(q);const b=new THREE.Mesh(new THREE.BoxGeometry(.05,.9,.05),postMat);b.position.set(e*(12.2+k*2.1),1.1,-2.98);g.add(b);}
 const sg=signBoard(inn?'GUEST PARKING':C.kind==='depot'?'COURIER BAYS':C.kind==='fuel'?'FUEL · CAFÉ':'PARKING',inn?'#ffd98a':C.kind==='depot'?'#ffb347':'#ffffff',inn?'#1f4a44':C.kind==='depot'?'#140e30':'#2a5a9a',3.4,.7,1.9,[-1.5,1.5]);sg.position.set(e*18.9,.07,8.2);g.add(sg);
 const at=(u,v)=>[s.x+s.oz*e*u+s.ox*v,s.z-s.ox*e*u+s.oz*v],rot=g.rotation.y,R=(u,v,hu,hv)=>{const[x,z]=at(u,v);addRect(x,z,hu,hv,rot);};R(15.2,-3.5,5.8,.15);R(20.9,(wz-3.6)/2,.15,(wz+3.6)/2);if(inn){const[x,z]=at(15.4,0);addRoof(x,z,4.9,3.1,rot);}for(const u of[17.4,20.4]){const[x,z]=at(u,8.2);addCirc(x,z,.12);}
 {const l=new THREE.Mesh(new THREE.PlaneGeometry(12,9),poolMat);l.rotation.x=-Math.PI/2;l.position.set(e*15.4,.1,.5);l.renderOrder=2;g.add(l);POOLS.add(l);}}
/* motorcycle bays by the café door at every services */
for(const v of SERVICES){const y=v.pad.pts[0].y,g=new THREE.Group(),p=new GB(),W=0xe6e4dc;g.position.set(v.x+v.nx*17.6,y+.05,v.z+v.nz*17.6);g.rotation.y=Math.atan2(v.nx,v.nz);scene.add(g);
 p.box(-6.4,0,-2.6,6.4,.012,2.9,new THREE.Color(.26,.27,.30));for(let k=0;k<=6;k++)p.box(-6.35+k*2.1,.012,-2.4,-6.25+k*2.1,.016,2.6,W,true);p.box(-6.35,.012,2.55,6.35,.016,2.65,W,true);
 const m=new THREE.Mesh(p.build(),furnMat);m.receiveShadow=true;g.add(m);const sg=signBoard('MOTORCYCLES','#ffffff','#2a5a9a',3,.62,1.7,[-1.3,1.3]);sg.position.set(-4.4,0,3.4);sg.rotation.y=Math.PI;g.add(sg);for(const x of[-5.7,-3.1]){const q=g.localToWorld(new THREE.Vector3(x,0,3.4));addCirc(q.x,q.z,.12);}}
