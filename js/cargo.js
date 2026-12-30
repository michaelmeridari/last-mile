/* ---------- parcels you carry yourself ----------
   A job's parcel is always somewhere: j.at is
     'bay'    waiting in your numbered bay in the back store of the depot it came from
     'hand'   in your arms
     'bike'   strapped to the rack
     'shelf'  put down in the right place at the other end; the desk still has to be told
   You can take it off the bike and carry it wherever you like, or never put it on the bike at all.
   The clock (j.going) starts when it first leaves the depot and stops when it's on the shelf. */
for(const l of LOCS)if(l.type==='town')l.shell=SHELLS.find(s=>s.type==='depot'&&s.loc===l);
const myBay=()=>((P.room||1)-1)%4;
const bikeLoaded=()=>!!P.job&&P.job.at==='bike';

/* ---- what they look like: [width, builder] standing on y=0, about 40 cm across ---- */
const cargoMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x222222,shininess:25,side:THREE.DoubleSide}),{photo:'auto',photoL:1,key:'cargo'});
const _kg=new Map();
function cargoShape(name){let s=_kg.get(name);if(s)return s;const n=name.toLowerCase(),p=new GB();let w=.44;
  const box=(x0,y0,z0,x1,y1,z1,c)=>p.box(x0,y0,z0,x1,y1,z1,c,true),carton=(x,y,z,W,H,D,c)=>{box(x-W/2,y,z-D/2,x+W/2,y+H,z+D/2,c);box(x-.025,y-.001,z-D/2-.002,x+.025,y+H+.002,z+D/2+.002,0xd8b888);box(x+W*.08,y+H*.3,z+D/2,x+W*.38,y+H*.65,z+D/2+.004,0xf0ece2);box(x-W*.38,y+H*.3,z-D/2-.004,x-W*.08,y+H*.65,z-D/2,0xf0ece2);};
  const ball=(x,y,z,a,b,c,col)=>p.geo(new THREE.SphereGeometry(1,14,10),C=>C.set(col),new THREE.Matrix4().makeScale(a,b,c).setPosition(x,y,z));
  if(/tyre/.test(n)){w=.50;for(const y of[.075,.225])p.geo(new THREE.TorusGeometry(.18,.072,10,26),(C,x,yy,z)=>C.set(0x1c1d20),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(0,y,0));p.tube([0,0,0],[0,.30,0],.115,.115,18,0x2c2d31);}
  else if(/mail/.test(n)){w=.46;ball(0,.17,0,.23,.19,.17,0xb9a888);ball(.03,.10,.02,.235,.11,.18,0xae9c7c);p.tube([0,.30,0],[0,.40,0],.055,.085,12,0xb9a888,true);p.tube([0,.315,0],[0,.335,0],.066,.064,12,0x8a3b32);box(-.09,.12,.165,.09,.22,.182,0xe8e2d2);}
  else if(/laptop/.test(n)){w=.46;box(-.23,0,-.17,.23,.11,.17,0x2c3440);box(-.23,.052,-.172,.23,.060,.172,0x55616f);p.tube([-.07,.11,0],[-.07,.15,0],.01,.01,6,0x15181d);p.tube([.07,.11,0],[.07,.15,0],.01,.01,6,0x15181d);p.tube([-.07,.15,0],[.07,.15,0],.013,.013,6,0x15181d);}
  else if(/document|papers|deeds/.test(n)){w=.375;box(-.18,0,-.13,.18,.10,.13,0x7a2e2b);box(-.182,.02,-.125,.182,.08,.132,0xf0ece2);box(-.185,.10,-.135,.185,.115,.135,0x7a2e2b);box(-.02,-.001,-.137,.02,.119,.137,0xd8b45a);p.tube([0,.115,0],[0,.125,0],.03,.028,14,0xb0302a,true);}
  else if(/lab|pharmacy|blood|cooler/.test(n)){w=.50;box(-.23,0,-.16,.23,.24,.16,0xf0f2f2);box(-.24,.24,-.17,.24,.30,.17,0x3f86c4);for(const s of[-1,1])p.tube([s*.235,.27,0],[s*.235,.38,0],.011,.011,6,0xd8dcde);p.tube([-.235,.38,0],[.235,.38,0],.014,.014,6,0xd8dcde);for(const s of[-1,1])for(let k=0;k<3;k++){const a=k*Math.PI/3,c=Math.cos(a)*.065,q=Math.sin(a)*.065;p.tube([-c,.12-q,s*.163],[c,.12+q,s*.163],.008,.008,5,0x3f86c4);}}
  else if(/clock/.test(n)){w=.29;box(-.17,0,-.10,.17,.04,.10,0x4a2c1a);box(-.14,.04,-.08,.14,.30,.08,0x6e4226);box(-.16,.30,-.095,.16,.33,.095,0x4a2c1a);ball(0,.33,0,.10,.07,.07,0x6e4226);for(const s of[-1,1]){p.geo(new THREE.CylinderGeometry(.095,.095,.012,22),C=>C.set(0xf4efe0),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(0,.18,s*.083));p.geo(new THREE.TorusGeometry(.097,.010,8,24),C=>C.set(0xd8b45a),new THREE.Matrix4().setPosition(0,.18,s*.087));p.tube([0,.18,s*.092],[0,.245,s*.092],.004,.004,4,0x1c1c1c);p.tube([0,.18,s*.092],[s*.045,.195,s*.092],.005,.005,4,0x1c1c1c);}}
  else if(/cake/.test(n)){w=.405;box(-.20,0,-.20,.20,.03,.20,0xe8e2d2);p.tube([0,.03,0],[0,.14,0],.17,.17,26,0xfaf6ee,true);p.tube([0,.14,0],[0,.24,0],.12,.12,24,0xfaf6ee,true);p.tube([0,.24,0],[0,.32,0],.07,.07,20,0xfaf6ee,true);for(const[r,y]of[[.17,.035],[.12,.145],[.07,.245]])for(let k=0;k<22;k++){const a=k/22*6.283;ball(Math.cos(a)*r,y,Math.sin(a)*r,.012,.012,.012,0xf0b8c8);}for(let k=0;k<5;k++)ball(Math.cos(k*1.26)*.03,.33,Math.sin(k*1.26)*.03,.024,.022,.024,k%2?0xd86a84:0xf0a8b8);}
  else if(/glassware/.test(n)){w=.45;for(let k=0;k<3;k++){box(-.22,.015+k*.075,-.15,.22,.07+k*.075,-.135,0xb98d5e);box(-.22,.015+k*.075,.135,.22,.07+k*.075,.15,0xb98d5e);box(-.22,.015+k*.075,-.15,-.205,.07+k*.075,.15,0xb08250);box(.205,.015+k*.075,-.15,.22,.07+k*.075,.15,0xb08250);}box(-.21,.01,-.14,.21,.17,.14,0xd8c27a);for(let i=0;i<4;i++)for(const z of[-.06,.06]){const x=-.14+i*.094;p.tube([x,.16,z],[x,.23,z],.007,.007,6,0xcfe4ea);p.tube([x,.23,z],[x,.30,z],.018,.032,12,0xcfe4ea);}}
  else if(/stained/.test(n)){w=.465;box(-.23,0,-.025,.23,.42,.025,0x5a3822);const c=[0xc4322c,0xe8b23a,0x2f66b8,0x3c8a4a,0x7a4aa8,0xe87a2a];for(let i=0;i<4;i++)for(let j=0;j<4;j++)box(-.20+i*.102,.03+j*.092,-.029,-.107+i*.102,.115+j*.092,.029,c[(i*5+j*3+i*j)%6]);box(-.13,0,-.08,.13,.02,.08,0x5a3822);}
  else if(/orders/.test(n)){carton(0,0,0,.44,.20,.34,0xb98a58);carton(-.05,.20,.01,.30,.13,.24,0xc49a68);}
  else carton(0,0,0,.44,.30,.34,0xb07f4c);
  {const g=p.build();g.computeBoundingBox();const h=g.boundingBox.max.y;s={geo:g,w,h,hold:Math.min(1.02,1.31-h)};}_kg.set(name,s);return s;}
const cargoWide=j=>cargoShape(j.cargo).w;

/* ---- one parcel per rider, moved to wherever theirs is; delivered ones stay on the shelf a while ---- */
const PARCELS=new Map(),LEFT_=[];
const _slot=i=>[(i%2?.36:-.36)+(i>>1)*.1,0,-(i>>1)*.18];
function dropAt(j,i){const d=DROPS[j.tier.name],s=j.dest.shell,q=_slot(i);const[x,z]=toWorld(s,d.x+q[0]*(j.tier.name==='Standard'?.8:1)-(j.tier.name==='Standard'?.36:0),d.z+q[2]*(j.tier.name==='Standard'?1:.4));return{x,y:s.y+d.y,z,yaw:s.g.rotation.y+Math.PI};}
function showParcel(id,j,bay,walk){
  let m=PARCELS.get(id);const key=j?j.cargo:'';
  if(m&&m.userData.key!==key){unhang(m);PARCELS.delete(id);m=null;}
  if(!j)return;if(!m){m=new THREE.Mesh(cargoShape(j.cargo).geo,cargoMat);m.userData.key=key;m.castShadow=GFX.q>=2;PARCELS.set(id,m);}
  m.visible=j.at!=='bike';if(!m.visible)return;
  const par=j.at==='hand'&&walk?walk:scene;if(m.parent!==par)par.add(m);
  if(par===walk){m.position.set(0,cargoShape(j.cargo).hold,-.50);m.rotation.set(0,0,0);return;}
  if(j.at==='bay'&&j.from.shell){const b=BAYS[bay],s=j.from.shell,[x,z]=toWorld(s,b.x,b.z);m.position.set(x,s.y+b.y,z);m.rotation.set(0,s.g.rotation.y,0);}
  else if(j.at==='shelf'&&j.dest.shell){const d=dropAt(j,bay);m.position.set(d.x,d.y,d.z);m.rotation.set(0,d.yaw,0);}}
function updateCargo(){
  {const j=P.job;if(j&&j.at==='hand'&&!j.going&&P.foot&&!P.inside)j.going=true;}   /* walked out with it: the clock starts */
  showParcel('me',P.job,myBay(),MYSELF&&MYSELF.walk.g);if(MYSELF)armsFor(MYSELF.walk,P.job);
  for(const[id,m]of COOP.mates){const s=m.s;showParcel(id,s.job,((s.room||1)-1)%4,m.walk.g);armsFor(m.walk,s.job);}
  for(const id of PARCELS.keys())if(id!=='me'&&!COOP.mates.has(id)){unhang(PARCELS.get(id));PARCELS.delete(id);}
}
function armsFor(w,j){const on=j&&j.at==='hand';w.carry=on?cargoWide(j)/2:0;if(on){const s=cargoShape(j.cargo);w.carryY=s.hold+(/cake/i.test(j.cargo)?.035:Math.min(.12,s.h*.45));}}
const unhang=m=>{if(m.parent)m.parent.remove(m);};   /* three.js r128 has no removeFromParent */
function leaveParcel(){const m=PARCELS.get('me');if(!m)return;PARCELS.delete('me');LEFT_.push(m);if(LEFT_.length>5)unhang(LEFT_.shift());}

/* ---- E: pick up, strap on, take off, put down ---- */
const byBike=()=>P.foot&&!P.inside&&AB.foot===AB.bike&&Math.hypot(FT.x-P.pos.x,FT.z-P.pos.z)<2.6&&Math.abs((FT.y||0)-P.pos.y)<2;
function cargoSpot(){const j=P.job;if(!j||!P.foot)return null;const sh=P.inside;
  if(j.at==='bay'){if(sh!==j.from.shell)return null;const[x,z]=toLocal(sh,FT.x,FT.z),b=BAYS[myBay()];if(Math.hypot(x-b.x,z-b.z+.3)<1.75)return'take';const k=BAYS.findIndex(q=>Math.hypot(x-q.x,z-q.z+.3)<1.5);return k>=0?'otherbay':null;}
  if(j.at==='hand'){/* the door first: you may well have parked on the step */if(j.going&&doorHere(j))return'give';if(byBike())return'strap';if(sh&&sh===j.dest.shell&&j.going){const[x,z]=toLocal(sh,FT.x,FT.z);if(z<-.9)for(const k in DROPS){const d=DROPS[k];if(Math.abs(x-d.x)<1.15&&z>d.z-2.1)return k===j.tier.name?'drop':'wrong:'+k;}}return null;}
  if(j.at==='bike')return byBike()?'lift':null;   /* anywhere: carry it the rest of the way if you like */
  return null;}
function cargoPrompt(s){const j=P.job;if(!s)return'';const n=j.cargo.toLowerCase();
  return s==='take'?'E: Pick up the '+n:s==='otherbay'?'Yours is in bay '+(myBay()+1):s==='strap'?'E: Strap the '+n+' on the bike':s==='lift'?'E: Take the '+n+' off':s==='give'?'E: Hand over the '+n:s==='drop'?'E: Put it down here':DROPS[s.slice(6)].name+'. Yours goes under '+DROPS[j.tier.name].name;}
function cargoUse(){const s=cargoSpot(),j=P.job;if(!s)return false;
  if(s==='take'){j.at='hand';sfx('step-wood',.35);}
  else if(s==='strap'){j.at='bike';sfx('step-wood',.5);if(!j.going){j.going=true;}}
  else if(s==='lift'){j.at='hand';sfx('step-wood',.35);}
  else if(s==='give')doorGive();
  else if(s==='drop'){j.at='shelf';sfx('step-wood',.6);}
  return true;}
