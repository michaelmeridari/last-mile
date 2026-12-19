/* ---------- 3D models (Kenney Car Kit, CC0) ----------
   Vehicles start as simple boxes; once the models have loaded, each one swaps
   its insides for a proper car, van or lorry. If loading fails, the boxes stay. */
const MODELS={};
/* the kit's 'truck' and 'truck-flat' are pickups, so they ride with the cars */
const CAR_POOL=['sedan','sedan','sedan-sports','hatchback-sports','hatchback-sports','suv','suv','suv-luxury','van','van','taxi','truck','truck-flat','police','ambulance','q-pickup','q-sports'];
const BIG_POOL=['delivery','delivery','delivery-flat','garbage-truck','q-truck','q-truck'];
/* Quaternius vehicles (q-*) carry their own head and brake lights; FLIP marks models whose nose points the other way */
const OWN_LIGHTS=new Set(['q-truck','q-pickup','q-sports']),FLIP=new Set();
const MODEL_NAMES=[...new Set([...CAR_POOL,...BIG_POOL,'tractor','firetruck'])];
const _bb=new THREE.Box3(),_sz=new THREE.Vector3(),_c=new THREE.Vector3(),_ray=new THREE.Raycaster(),_lampG=new THREE.BoxGeometry(.3,.15,.05);

/* load a set of models from models/<dir>/, then call back with them */
function loadSet(dir,names,cb){
  const out={};let left=names.length;const ld=new THREE.GLTFLoader();
  const done=()=>{if(--left===0)cb(out);};
  for(const n of names)ld.load('models/'+dir+'/'+n+'.gltf.json',g=>{toLambert(g.scene);out[n]=g.scene;done();},undefined,done);
}
function loadModels(){
  if(!THREE.GLTFLoader)return;
  loadSet('cars',MODEL_NAMES,m=>{Object.assign(MODELS,m);dressTraffic();});
  /* city: wait for the models and the two colour schemes */
  let cityLeft=3;const cityGo=()=>{if(--cityLeft===0)buildCity();};
  loadSet('city',CITY_NAMES,m=>{Object.assign(CITY,m);cityGo();});
  const tl=new THREE.TextureLoader();['variation-a','variation-b'].forEach((n,i)=>tl.load('models/city/Textures/'+n+'.png',t=>{t.flipY=false;t.magFilter=THREE.NearestFilter;_varTex[i+1]=t;cityGo();},undefined,cityGo));
  loadSet('food',FOOD_NAMES,m=>{Object.assign(FOOD,m);setFood();});
  loadSet('suburban',SUB_NAMES,m=>{Object.assign(SUB,m);libReady('sub');});
  loadSet('industrial',IND_NAMES,m=>{Object.assign(IND,m);libReady('ind');});
  loadSet('nature',NAT_NAMES,m=>{Object.assign(NAT,m);libReady('nat');});
  if(BIKE.own)useOwnBike();else loadSet('bike',[BIKE.file],m=>{if(m[BIKE.file])setBikeModel(m[BIKE.file]);});
}

/* same lighting model as the rest of the world, and cheaper on laptops */
const _lam=new Map();
function toLambert(root){root.traverse(o=>{if(!o.isMesh)return;const s=o.material;let l=_lam.get(s);
  if(!l){const nm=s.name||'';
    if(/headlight/i.test(nm))l=headM;else if(/brake/i.test(nm))l=tailM;
    else{l=new THREE.MeshLambertMaterial({map:s.map,color:s.color});if(l.map)l.map.encoding=THREE.LinearEncoding;}
    _lam.set(s,l);}o.material=l;});}

/* a copy of a model, scaled evenly to a real-world width, nose pointing along -z, wheels on the ground */
function fitModel(name,wid){
  const src=MODELS[name];if(!src)return null;
  const m=src.clone(true);
  _bb.setFromObject(m);_bb.getSize(_sz);
  const sc=wid/_sz.x;m.scale.setScalar(sc);m.rotation.y=FLIP.has(name)?0:Math.PI;
  const g=new THREE.Group();g.add(m);
  _bb.setFromObject(g);_bb.getCenter(_c);m.position.set(-_c.x,-_bb.min.y,-_c.z);
  _bb.setFromObject(g);_bb.getSize(_sz);
  const wheels=[];
  m.traverse(o=>{if(o.isMesh){o.castShadow=GFX.q>=2;o.receiveShadow=false;}if(o.name&&/wheel/i.test(o.name))wheels.push(o);});
  /* little lamps so traffic still reads at night, stuck onto the body where a ray from outside first hits it */
  g.updateMatrixWorld(true);
  if(OWN_LIGHTS.has(name))return{g,wheels,len:_sz.z,wid:_sz.x,wr:Math.max(.25,_sz.y*.17)};
  const w=_sz.x/2-.3,L=_sz.z;
  const stick=(x,dir)=>{for(const f of[.42,.32,.52,.25]){_ray.set(_v.set(x,_sz.y*f,dir*(L+2)),_s.set(0,0,-dir));const h=_ray.intersectObject(m,true)[0];if(h)return[_sz.y*f,h.point.z+dir*.03];}return null;};
  for(const x of[-w,w]){
    const fr=stick(x,-1);if(fr){const h=new THREE.Mesh(_lampG,headM);h.position.set(x,fr[0],fr[1]);g.add(h);}
    const bk=stick(x,1);if(bk){const t=new THREE.Mesh(_lampG,tailM);t.position.set(x,bk[0],bk[1]);g.add(t);}}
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

/* ---------- town buildings (Kenney City Kit Commercial, CC0) ----------
   building() in env.js records each one; they are drawn per terrain tile once the kits load. */
const CITY={},LOW=[...'abcdefghijklmn'].map(c=>'building-'+c),TALL=[...'abcde'].map(c=>'building-skyscraper-'+c);
const CITY_NAMES=[...LOW,...TALL,'detail-awning','detail-awning-wide','detail-parasol-a','detail-parasol-b'];
const CITY_FACE=Math.PI,PARASOLS=[];   /* Kenney buildings have their front door on -z, so turn them round to face the street */
const _m4=new THREE.Matrix4(),_m4b=new THREE.Matrix4(),_q=new THREE.Quaternion(),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_Y=new THREE.Vector3(0,1,0);

/* every mesh in a model, with its transform inside the model, plus the model's footprint */
function modelParts(root){
  root.updateMatrixWorld(true);
  const parts=[];root.traverse(o=>{if(o.isMesh)parts.push({geo:o.geometry,mat:o.material,local:o.matrixWorld.clone()});});
  _bb.setFromObject(root);const sz=_bb.getSize(new THREE.Vector3()),c=_bb.getCenter(new THREE.Vector3());
  return{parts,sx:sz.x,sy:sz.y,sz:sz.z,cx:c.x,cz:c.z,miny:_bb.min.y};
}
/* draw many copies of models: list of {name,x,y,z,rot,s,v}; adds to parent (default the scene).
   Instances are spread over a whole tile, so per-mesh culling is off; tiles are culled as a whole. */
const _info=new Map();
function infoOf(lib,name){const k=name;let i=_info.get(lib[name]);if(!i){i=modelParts(lib[name]);_info.set(lib[name],i);}return i;}
function instanceModels(lib,list,matFor,parent){
  parent=parent||scene;
  const by={};for(const it of list){if(!lib[it.name])continue;const k=it.name+'|'+(it.v||0);(by[k]=by[k]||[]).push(it);}
  for(const key in by){
    const its=by[key],info=infoOf(lib,its[0].name);
    for(const p of info.parts){
      const im=new THREE.InstancedMesh(p.geo,matFor?matFor(p.mat,its[0].v||0):p.mat,its.length);im.castShadow=GFX.q>=2;im.receiveShadow=GFX.q>=2;im.frustumCulled=false;
      its.forEach((it,i)=>{
        _m4.makeTranslation(-info.cx,-info.miny,-info.cz);
        _m4b.compose(_v.set(it.x,it.y||0,it.z),_q.setFromAxisAngle(_Y,it.rot),_s.set(it.s,it.sy||it.s,it.s));
        im.setMatrixAt(i,_m4b.multiply(_m4).multiply(p.local));
      });
      im.instanceMatrix.needsUpdate=true;parent.add(im);
    }
  }
}
/* ---------- buildings, streamed a terrain tile at a time ----------
   Each building record gets its model when it is first drawn: commercial blocks, towers,
   suburban houses or industrial sheds, scaled to fit its footprint. */
const SUB={},IND={},NAT={};
const SUB_NAMES=[...'abcdefghijklmnopqrstu'].map(c=>'building-type-'+c).concat(['planter','tree-large','tree-small','fence-low']);
const HOUSES=[...'abcdefghijklmnopqrstu'].map(c=>'building-type-'+c);
const SHEDS=[...'abcdefghijklmnopqrst'].map(c=>'building-'+c);
const IND_NAMES=SHEDS.concat(['detail-tank','detail-tank-large','shipping-container-a','shipping-container-b','chimney-large','water-tower']);
const NAT_NAMES=['tree_default','tree_oak','tree_detailed','tree_fat','tree_tall','tree_simple','tree_pineTallA','tree_pineTallB','tree_pineRoundA','tree_pineDefaultA','tree_default_dark','tree_oak_dark','plant_bush','plant_bushLarge','rock_largeA','rock_largeB','rock_tallA','rock_smallA','grass_large','stone_tallA'];
const LIBREADY={city:false,sub:false,ind:false,nat:false};
const LIBS={tall:()=>[CITY,TALL,'city'],low:()=>[CITY,LOW,'city'],house:()=>[SUB,HOUSES,'sub'],ind:()=>[IND,SHEDS,'ind']};
/* tile index for a world position (same tiles as the terrain) */
const tileKey=(x,z)=>Math.floor(x/500)+','+Math.floor(z/500);
let BLDT=null;
function bldTiles(){if(BLDT)return BLDT;BLDT=new Map();for(const b of BLDS){const k=tileKey(b.x,b.z);let l=BLDT.get(k);if(!l)BLDT.set(k,l=[]);l.push(b);}return BLDT;}
const LIVE_BTILES=new Set();
function fillBuildingTile(grp){
  const list={city:[],sub:[],ind:[]};
  for(const b of grp.userData.blds){
    if(b.drawn&&grp.userData.done.has(b))continue;
    const [lib,names,key]=LIBS[b.kind]?LIBS[b.kind]():LIBS.low();if(!LIBREADY[key])continue;
    if(b.model===undefined){let h=0;for(const ch of (b.x.toFixed(1)+b.z.toFixed(1)))h=(h*31+ch.charCodeAt(0))>>>0;b.model=names[h%names.length];b.v=(h>>>8)%3;}
    if(!lib[b.model])continue;
    const dm=infoOf(lib,b.model);const s=Math.min(b.w/dm.sx,b.d/dm.sz)*.96;
    list[key].push({name:b.model,x:b.x,y:b.y,z:b.z,rot:b.rot+CITY_FACE,s,v:key==='city'?b.v:0});grp.userData.done.add(b);
  }
  if(list.city.length)instanceModels(CITY,list.city,cityMat,grp);
  if(list.sub.length)instanceModels(SUB,list.sub,null,grp);
  if(list.ind.length)instanceModels(IND,list.ind,null,grp);
}
/* registered with the terrain's tile streaming by towns.js */
const BUILDING_HOOK={build(ti,tj){
  const l=bldTiles().get(ti+','+tj);if(!l)return null;
  const g=new THREE.Group();g.userData={blds:l,done:new Set(),ti,tj};
  g.addEventListener('removed',()=>LIVE_BTILES.delete(g));LIVE_BTILES.add(g);
  fillBuildingTile(g);return g;}};
/* a kit finished loading: draw its buildings into the tiles already on screen */
function libReady(key){LIBREADY[key]=true;for(const g of LIVE_BTILES)if(g.parent)fillBuildingTile(g);
  if(key==='sub'||key==='ind')libGlow(key==='sub'?SUB:IND,key==='sub'?SUB_NAMES:IND_NAMES);
  if(key==='nat'&&typeof natureReady==='function')natureReady();}
function buildCity(){
  if(!CITY['building-a'])return;
  LIBREADY.city=true;
  for(const g of LIVE_BTILES)if(g.parent)fillBuildingTile(g);
  /* café parasols: a few, so plain copies */
  for(const p of PARASOLS){const m=CITY[p.name];if(!m)continue;const c=m.clone(true);_bb.setFromObject(c);const sz=_bb.getSize(new THREE.Vector3()),cc=_bb.getCenter(new THREE.Vector3());
    const w=new THREE.Group();c.position.set(-cc.x,-_bb.min.y,-cc.z);w.add(c);w.scale.setScalar(2.8/sz.y);w.position.set(p.x,0,p.z);w.rotation.y=rr(0,6);p.g.add(w);}
  /* night: light up the windows on the new buildings */
  cityNight();
}
/* the kit's two other colour schemes, so streets aren't all one grey-blue */
const _varTex=[null,null,null],_varMats=new Map();
function cityMat(base,v){
  if(!v||!_varTex[v]||!base.map)return base;
  let arr=_varMats.get(base);if(!arr){arr=[base];_varMats.set(base,arr);}
  if(!arr[v]){const m=base.clone();m.map=_varTex[v];arr[v]=m;}
  return arr[v];
}
/* the colormap's glass swatches glow warm after dark */
let cityGlow=null;
function cityNight(){
  const mats=new Set();for(const n of CITY_NAMES)if(CITY[n])CITY[n].traverse(o=>{if(o.isMesh)mats.add(o.material);});
  const m0=[...mats][0];if(!m0||!m0.map||!m0.map.image)return;
  const img=m0.map.image,c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
  const d=g.getImageData(0,0,c.width,c.height),p=d.data;
  for(let i=0;i<p.length;i+=4){const r=p[i],gg=p[i+1],b=p[i+2];const glass=(b-r>70&&b>150)||(r>190&&gg>220&&b>245);   /* real glass only: saturated blue, or the bright pale glint; walls are greyish blue */
    if(glass){p[i]=255;p[i+1]=214;p[i+2]=150;}else{p[i]=p[i+1]=p[i+2]=0;}}
  g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.flipY=m0.map.flipY;t.magFilter=THREE.NearestFilter;
  for(const arr of _varMats.values())for(const m of arr)if(m)mats.add(m);
  for(const m of mats){m.emissive=new THREE.Color(0xffffff);m.emissiveMap=t;m.emissiveIntensity=0;m.needsUpdate=true;}
  cityGlow=[...mats];
}
const extraGlow=[];
/* the same window glow for the suburban and industrial kits (their own colour maps) */
function libGlow(lib,names){
  const mats=new Set();for(const n of names)if(lib[n])lib[n].traverse(o=>{if(o.isMesh)mats.add(o.material);});
  const m0=[...mats].find(m=>m.map&&m.map.image);if(!m0)return;
  const img=m0.map.image,c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
  const d=g.getImageData(0,0,c.width,c.height),p=d.data;
  for(let i=0;i<p.length;i+=4){const r=p[i],gg=p[i+1],b=p[i+2];const glass=(b-r>70&&b>150)||(r>190&&gg>220&&b>245);   /* real glass only: saturated blue, or the bright pale glint; walls are greyish blue */
    if(glass){p[i]=255;p[i+1]=214;p[i+2]=150;}else{p[i]=p[i+1]=p[i+2]=0;}}
  g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.flipY=m0.map.flipY;t.magFilter=THREE.NearestFilter;
  for(const m of mats)if(m.map){m.emissive=new THREE.Color(0xffffff);m.emissiveMap=t;m.emissiveIntensity=0;m.needsUpdate=true;extraGlow.push(m);}
}
function cityTime(night){if(cityGlow)for(const m of cityGlow)m.emissiveIntensity=night*.38;for(const m of extraGlow)m.emissiveIntensity=night*.5;}

/* ---------- café food (Kenney Food Kit, CC0) ---------- */
const FOOD={},FOOD_SPOTS=[];
const FOOD_NAMES=['croissant','donut','donut-chocolate','donut-sprinkles','muffin','cupcake','cake','cake-slicer','pie','sandwich','cup-coffee','mug','cup-saucer','soda-bottle','soda-can','plate','bread','loaf-baguette','cookie','cookie-chocolate','pancakes','waffle'];
/* queue a food item: group, model, local position, largest size in metres, turn */
function foodAt(g,name,x,y,z,size,rot){FOOD_SPOTS.push({g,name,x,y,z,size,rot:rot||0});if(FOOD[name])placeFood(FOOD_SPOTS[FOOD_SPOTS.length-1]);}
function placeFood(f){
  if(f.done||!FOOD[f.name])return;f.done=true;
  const m=FOOD[f.name].clone(true);_bb.setFromObject(m);const sz=_bb.getSize(new THREE.Vector3()),c=_bb.getCenter(new THREE.Vector3());
  const s=f.size/Math.max(sz.x,sz.y,sz.z);const w=new THREE.Group();m.position.set(-c.x,-_bb.min.y,-c.z);w.add(m);w.scale.setScalar(s);
  w.position.set(f.x,f.y,f.z);w.rotation.y=f.rot;f.g.add(w);
}
function setFood(){for(const f of FOOD_SPOTS)placeFood(f);}

/* ---------- the player's motorbike (Sketchfab, CC-BY: credit in the pause menu) ----------
   rot turns the model so its nose points along -z; fpY/fpZ sit it under the rider's eye */
const BIKE={own:true,file:'green-concept',len:2.15,rot:Math.PI/2,fpX:.09,fpY:-1.45,fpZ:-.35,credit:'Motorbike: "Green Motorbike Concept" by Sergey Pesotsky, CC-BY 4.0'};
function bikeCopy(src){
  const m=src.clone(true);m.rotation.y=BIKE.rot;const g=new THREE.Group();g.add(m);
  _bb.setFromObject(g);const sz=_bb.getSize(new THREE.Vector3()),c=_bb.getCenter(new THREE.Vector3());
  const s=BIKE.len/Math.max(sz.x,sz.z);g.scale.setScalar(s);m.position.set(-c.x,-_bb.min.y,-c.z);
  return g;
}
function setBikeModel(src){
  src.traverse(o=>{if(o.isMesh&&o.material&&o.material.name&&/steclo|glass/i.test(o.material.name)){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.35;}});
  const pm=bikeCopy(src);pm.traverse(o=>{if(o.isMesh)o.castShadow=GFX.q>=2;});
  for(const c of parked.children)if(!c.userData.keep)c.visible=false;parked.add(pm);
  const fm=bikeCopy(src);fm.position.set(BIKE.fpX,BIKE.fpY,BIKE.fpZ);bike.add(fm);
  for(const c of bike.children)if(c.userData.proxy)c.visible=false;
  const cr=document.getElementById('credits');if(cr)cr.textContent=BIKE.credit;
}

/* our own courier bike (js/mybike.js): parked copy plus a first-person copy whose bars steer */
let OWNBIKE=null;const FP_OFF={y:-1.54,z:-.28};
function useOwnBike(){
  const pk=makeCourierBike({head:headM,tail:tailM,dash:dashT,stand:true});
  pk.g.traverse(o=>{if(o.isMesh)o.castShadow=GFX.q>=2;});
  for(const c of parked.children)c.visible=false;parked.add(pk.g);
  /* first person: the bike's own mirrors carry the working mirror view; the GPS rides on the bars */
  const fp=makeCourierBike({head:headM,tail:tailM,dash:dashT,gloves:true,mirrorGlass:s=>new THREE.Mesh(s<0?mirGeo(1,.5):mirGeo(.5,0),mirMat)});
  fp.g.position.set(0,FP_OFF.y,FP_OFF.z);bike.add(fp.g);dash.visible=false;
  fp.yoke.add(gpsScr);gpsScr.position.set(-.27,.2,.12);gpsScr.rotation.set(-.45,.2,0);gpsScr.scale.setScalar(.85);
  {const st=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.13,6),new THREE.MeshLambertMaterial({color:0x1b1c22}));st.position.set(-.2,.14,.1);st.rotation.z=.6;fp.yoke.add(st);}
  for(const c of bike.children)if(c.userData.proxy)c.visible=false;
  OWNBIKE={pk,fp};
  const cr=document.getElementById('credits');if(cr)cr.textContent='';
}
/* every frame: wheels roll, bars follow your steering (more at low speed, a touch at speed) */
function animOwnBike(dt){
  if(!OWNBIKE)return;setBikeCargo(OWNBIKE.pk,P.job);setBikeCargo(OWNBIKE.fp,P.job);const fp=OWNBIKE.fp,a=(P.foot?0:P.v)*dt/fp.R;
  fp.front.rotation.x-=a;fp.rear.rotation.x-=a;
  fp.steer.rotation.y=-(P.steer||0)*(.08+.22*Math.max(0,1-P.v/18));
}
