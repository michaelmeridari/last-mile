/* ---------- 3D models (Kenney Car Kit, CC0) ----------
   Vehicles start as simple boxes; once the models have loaded, each one swaps
   its insides for a proper car, van or lorry. If loading fails, the boxes stay. */
const MODELS={};
/* the kit's 'truck' and 'truck-flat' are pickups, so they ride with the cars */
const CAR_POOL=['sedan','sedan','sedan-sports','hatchback-sports','hatchback-sports','suv','suv','suv-luxury','van','van','taxi','truck','truck-flat','police','ambulance'];
const BIG_POOL=['delivery','delivery','delivery-flat','garbage-truck'];
const MODEL_NAMES=[...new Set([...CAR_POOL,...BIG_POOL,'tractor','firetruck'])];
const _bb=new THREE.Box3(),_sz=new THREE.Vector3(),_c=new THREE.Vector3();

function loadModels(){
  if(!THREE.GLTFLoader)return;
  const ld=new THREE.GLTFLoader();let left=MODEL_NAMES.length;
  const done=()=>{if(--left===0)dressTraffic();};
  for(const n of MODEL_NAMES)ld.load('models/cars/'+n+'.gltf.json',g=>{toLambert(g.scene);MODELS[n]=g.scene;done();},undefined,done);
}

/* same lighting model as the rest of the world, and cheaper on laptops */
const _lam=new Map();
function toLambert(root){root.traverse(o=>{if(!o.isMesh)return;const s=o.material;let l=_lam.get(s);
  if(!l){l=new THREE.MeshLambertMaterial({map:s.map,color:s.color});if(l.map)l.map.encoding=THREE.LinearEncoding;_lam.set(s,l);}o.material=l;});}

/* a copy of a model, scaled evenly to a real-world width, nose pointing along -z, wheels on the ground */
function fitModel(name,wid){
  const src=MODELS[name];if(!src)return null;
  const m=src.clone(true);
  _bb.setFromObject(m);_bb.getSize(_sz);
  const sc=wid/_sz.x;m.scale.setScalar(sc);m.rotation.y=Math.PI;
  const g=new THREE.Group();g.add(m);
  _bb.setFromObject(g);_bb.getCenter(_c);m.position.set(-_c.x,-_bb.min.y,-_c.z);
  _bb.setFromObject(g);_bb.getSize(_sz);
  const wheels=[];
  m.traverse(o=>{if(o.isMesh){o.castShadow=GFX.q>=2;o.receiveShadow=false;}if(o.name&&o.name.startsWith('wheel'))wheels.push(o);});
  /* little lamps so traffic still reads at night */
  const w=_sz.x/2-.3,y=Math.min(.75,_sz.y*.45);
  for(const s of[-w,w]){const h=new THREE.Mesh(new THREE.BoxGeometry(.32,.16,.05),headM);h.position.set(s,y,-_sz.z/2-.02);g.add(h);
    const t=new THREE.Mesh(new THREE.BoxGeometry(.3,.16,.05),tailM);t.position.set(s,y+.05,_sz.z/2+.02);g.add(t);}
  return{g,wheels,len:_sz.z,wid:_sz.x,wr:Math.max(.25,_sz.y*.17)};
}

function dressTraffic(){
  if(!MODELS.sedan)return;
  for(const v of traffic){
    let name,wid=1.9;
    if(v.truck){name=rnd()<.06?'firetruck':pick(BIG_POOL);wid=2.5;}
    else if(v.road>0&&rnd()<.3){name='tractor';wid=2.2;v.cruise=rr(11,14);}
    else name=pick(CAR_POOL);
    const f=fitModel(name,wid);if(!f)continue;
    while(v.mesh.children.length)v.mesh.remove(v.mesh.children[0]);
    v.mesh.add(f.g);v.wheels=f.wheels;v.wr=f.wr;v.model=name;
    v.halfLen=f.len/2;v.halfWid=f.wid/2;
  }
}

/* spin the wheels; called every frame */
function spinWheels(dt){
  for(const v of traffic){if(!v.wheels||!v.wheels.length)continue;const a=(v.speed||0)*dt/v.wr;for(const w of v.wheels)w.rotation.x-=a;}
}
