/* ---------- loaded models (just the café food: Kenney Food Kit, CC0) and the courier bike set-up ----------
   Everything else in the world is built in code: see geo.js, am/blocks.js, am/flora.js and cars.js. */
const _bb=new THREE.Box3();
function loadSet(dir,names,cb){
  const out={};let left=names.length;const ld=new THREE.GLTFLoader();
  const done=()=>{if(--left===0)cb(out);};
  for(const n of names)ld.load('models/'+dir+'/'+n+'.gltf.json',g=>{toLambert(g.scene);out[n]=g.scene;done();},undefined,done);
}
const _lam=new Map();
function toLambert(root){root.traverse(o=>{if(!o.isMesh)return;const s=o.material;let l=_lam.get(s);
  if(!l){l=new THREE.MeshLambertMaterial({map:s.map,color:s.color});if(l.map){l.map.encoding=THREE.LinearEncoding;l.emissive=new THREE.Color(.62,.60,.56);l.emissiveMap=l.map;l.color.multiplyScalar(.45);}   /* food glows a little, as if lit by the café */
    _lam.set(s,l);}o.material=l;});}
function loadModels(){
  useOwnBike();
  if(THREE.GLTFLoader)loadSet('food',FOOD_NAMES,m=>{Object.assign(FOOD,m);setFood();});
}
/* ---------- café food (Kenney Food Kit, CC0) ---------- */
const FOOD={},FOOD_SPOTS=[];
const FOOD_NAMES=['croissant','donut','donut-chocolate','donut-sprinkles','muffin','cupcake','cake','cake-slicer','pie','sandwich','cup-coffee','mug','cup-saucer','soda-bottle','soda-can','plate','bread','loaf-baguette','cookie','cookie-chocolate','pancakes','waffle'];
/* queue a food item: group, model, local position, largest size in metres, turn */
function foodAt(g,name,x,y,z,size,rot){FOOD_SPOTS.push({g,name,x,y,z,size,rot:rot||0});if(FOOD[name])placeFood(FOOD_SPOTS[FOOD_SPOTS.length-1]);}
function placeFood(f){
  if(f.done||!FOOD[f.name])return;f.done=true;
  const m=FOOD[f.name].clone(true);_bb.setFromObject(m);const sz=_bb.getSize(new THREE.Vector3()),c=_bb.getCenter(new THREE.Vector3());
  const s=f.size/Math.max(sz.x,sz.y,sz.z);const w=new THREE.Group();m.position.set(-c.x,-_bb.min.y,-c.z);w.add(m);w.scale.setScalar(s);
  w.position.set(f.x,f.y,f.z);w.rotation.y=f.rot;f.g.add(f.m=w);
}
function setFood(){for(const f of FOOD_SPOTS)placeFood(f);}

/* our own courier bike (js/mybike.js): parked copy plus a first-person copy whose bars steer */
let OWNBIKE=null;const FP_OFF={y:-1.54,z:-.28};
function useOwnBike(){
  const lens=headM.clone(),makeOne=o=>bikeOf(FLT.on,o),pk=makeOne({head:lens,tail:tailM,dash:dashT,stand:true,gloves:true});for(const h of pk.hands||[])h.visible=false;   /* hands: for when you're looking at yourself riding it, third.js */
  pk.g.traverse(o=>{if(o.isMesh)o.castShadow=GFX.q>=2;});
  for(const c of parked.children)c.visible=false;parked.add(pk.g);
  /* first person: the bike's own mirrors carry the working mirror view; the GPS rides on the bars */
  const fp=makeOne({head:lens,tail:tailM,dash:dashT,gloves:true,mirrorGlass:s=>new THREE.Mesh(s<0?mirGeo(1,.5):mirGeo(.5,0),mirMat)});
  fp.g.position.set(0,FP_OFF.y,FP_OFF.z);if(fp.ride)seatFP(fp);bike.add(fp.g);dash.visible=false;
  fp.yoke.add(gpsScr);gpsScr.position.set(-.27,.2,.12);gpsScr.rotation.set(-.45,.2,0);gpsScr.scale.setScalar(.85);
  /* the radio dial pops up on the other side of the dash, in front of the mirror stalk */
  fp.yoke.add(dial);dial.position.set(.262,.205,.145);dial.rotation.set(-.45,-.2,0);
  {const st=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.13,6),new THREE.MeshLambertMaterial({color:0x1b1c22}));st.position.set(-.2,.14,.1);st.rotation.z=.6;fp.yoke.add(st);fp.gpsArm=st;}
  for(const c of bike.children)if(c.userData.proxy)c.visible=false;
  OWNBIKE={pk,fp,lens};
  
}
/* every frame: wheels roll, bars follow your steering (more at low speed, a touch at speed) */
function animOwnBike(dt){
  if(!OWNBIKE)return;bendBike(OWNBIKE.pk,P.dmg);bendBike(OWNBIKE.fp,P.dmg);setBikeInd(OWNBIKE.pk,W.ind);setBikeInd(OWNBIKE.fp,W.ind);{const j=bikeLoaded()?P.job:null;setBikeCargo(OWNBIKE.pk,j);setBikeCargo(OWNBIKE.fp,j);}const fp=OWNBIKE.fp,a=(P.foot?0:P.v)*dt/fp.R;
  fp.front.rotation.x-=a;fp.rear.rotation.x-=a;
  fp.steer.rotation.y=-(P.steer||0)*(.08+.22*Math.max(0,1-P.v/18));
}
