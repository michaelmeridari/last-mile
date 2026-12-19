/* ---------- graphics: bloom, shadows, sun glow and quality levels ----------
   Low: plain render. Medium: bloom on lights, neon and windows. High: bloom plus soft sun shadows. */
const GFX={q:1};try{const v=localStorage.getItem('lm-gfx');if(v!==null)GFX.q=clamp(+v,0,2);}catch(_){}
let composer=null,bloom=null,sunGlow=null;
function gfxInit(){
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  sun.shadow.mapSize.set(2048,2048);const c=sun.shadow.camera;c.left=-75;c.right=75;c.top=75;c.bottom=-75;c.near=50;c.far=1000;
  sun.shadow.bias=-.0005;sun.shadow.normalBias=.5;
  scene.traverse(o=>{
    if(!o.isMesh)return;const m=o.material;if(!m||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial))return;
    const t=o.geometry&&o.geometry.type;
    if(t==='BufferGeometry'||t==='PlaneGeometry'||t==='CircleGeometry'){o.receiveShadow=true;return;}   /* roads, markings, pads, ground */
    o.castShadow=true;o.receiveShadow=true;});
  bike.traverse(o=>{o.castShadow=false;o.receiveShadow=false;});
  /* soft glow around the sun and moon */
  {const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);
   gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.25,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
   sunGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));
   sunGlow.scale.setScalar(1100);scene.add(sunGlow);}
  if(THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.RenderPass){
    composer=new THREE.EffectComposer(renderer);composer.addPass(new THREE.RenderPass(scene,camera));
    bloom=new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.7,.5,.8);composer.addPass(bloom);}
  addEventListener('resize',()=>{if(composer)composer.setSize(innerWidth,innerHeight);});
  gfxApply();
}
function gfxApply(){
  renderer.setPixelRatio(GFX.q>=2?Math.min(devicePixelRatio,1.5):Math.min(devicePixelRatio,1.25));
  const sh=GFX.q>=2;if(renderer.shadowMap.enabled!==sh){renderer.shadowMap.enabled=sh;scene.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true);}});}
  sun.castShadow=sh;resize();if(composer){composer.setPixelRatio&&composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight);}
  document.querySelectorAll('#gfxBtns button').forEach(b=>b.classList.toggle('on',+b.dataset.q===GFX.q));
}
document.querySelectorAll('#gfxBtns button').forEach(b=>b.onclick=()=>{GFX.q=+b.dataset.q;try{localStorage.setItem('lm-gfx',GFX.q);}catch(_){}gfxApply();});
function renderFrame(night){
  for(const m of winMats)m.color.setHex(0xffd98a).multiplyScalar(.42+.48*night);
  if(sunGlow){sunGlow.position.copy(orb.position);sunGlow.visible=orb.visible;sunGlow.material.color.copy(orbMat.color);
    const low=1-clamp((orb.position.y-camera.position.y)/1600,0,1);sunGlow.material.opacity=.35+.5*low;sunGlow.scale.setScalar(900+900*low);}
  if(composer&&GFX.q>=1){bloom.strength=lerp(.3,.85,night);bloom.threshold=lerp(.88,.72,night);composer.render();}
  else renderer.render(scene,camera);
}
