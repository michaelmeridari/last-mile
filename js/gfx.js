/* ---------- graphics: bloom, shadows, sun glow and quality levels ----------
   Low: plain render. Medium: bloom on lights, neon and windows. High: bloom plus soft sun shadows. */
const GFX={q:1};try{const v=localStorage.getItem('lm-gfx');if(v!==null)GFX.q=clamp(+v,0,2);}catch(_){}
let composer=null,bloom=null;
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
  if(THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.RenderPass){
    composer=new THREE.EffectComposer(renderer);composer.renderTarget1.stencilBuffer=composer.renderTarget2.stencilBuffer=true;   /* only so that it gets a 24 bit depth buffer: with 16, things a hundred metres off cut through each other */ composer.addPass(new THREE.RenderPass(scene,camera));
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
document.getElementById('spdBtn').onclick=()=>spdShow(!SPD.on);
/* ---- shaders made ready before they're needed ----
   The first time something with a new sort of surface comes into view its shader has to be compiled, and the game stands still for it: a small
   stutter at every border, station and tunnel. So whatever's in the scene, seen or not, is walked through a little at a time, and each new
   sort is handed to the graphics card there and then, one a frame, long before you get there. With the error check off the card does it on the side. */
renderer.debug.checkShaderErrors=/[?&]shaders/.test(location.search);
const WARM={seen:new Set(),it:null,q:[],n:0,sh:null,obj:null,sc:{isScene:true,background:null,environment:null,overrideMaterial:null,get fog(){return scene.fog;},
  traverseVisible(f){for(const l of[hemi,sun,hl]){let o=l;while(o&&o.visible)o=o.parent;if(!o)f(l);}},traverse(f){f(WARM.obj);}}};
function*warmWalk(){const st=[scene];while(st.length){const o=st.pop();for(const c of o.children)st.push(c);const m=o.material;if(m)for(const q of Array.isArray(m)?m:[m]){const k=q.uuid+(o.isInstancedMesh?o.instanceColor?2:1:0);if(!WARM.seen.has(k)){WARM.seen.add(k);WARM.q.push([o,q]);}}yield;}}
function warmTick(){const lk=(hl.parent?1:0)+(GFX.q>=2?2:0);if(WARM.sh!==lk){WARM.sh=lk;WARM.seen.clear();WARM.q.length=0;WARM.it=null;}
  if(!WARM.it)WARM.it=warmWalk();for(let i=0;i<(started?160:1500);i++)if(WARM.it.next().done){WARM.it=null;break;}
  if(!WARM.q.length)return;const rt=renderer.getRenderTarget();if(composer&&GFX.q>=1)renderer.setRenderTarget(composer.renderTarget1);
  const t0=performance.now();do{const[o,m]=WARM.q.shift();WARM.obj={material:m,geometry:o.geometry,isInstancedMesh:o.isInstancedMesh,instanceColor:o.instanceColor,isMesh:o.isMesh,isSkinnedMesh:o.isSkinnedMesh,skeleton:o.skeleton,receiveShadow:o.receiveShadow};try{renderer.compile(WARM.sc,camera);WARM.n++;}catch(_){}}while(WARM.q.length&&performance.now()-t0<(started&&!LWT.on?1:12));
  renderer.setRenderTarget(rt);}
/* seen from a long way up, with a cockpit a hand's breadth away, roads and fields a kilometre down are too close together for the depth buffer
   and flicker. So then it's drawn in two goes: the world, with nothing nearer than a few metres, and over it whatever you're sitting in.
   SPLIT.near(): the things that are near, or null when it isn't wanted (js/plane.js) */
const SPLIT={near:null};
{const R=renderer.render;renderer.render=function(s,c){const N=s===scene&&c===camera&&SPLIT.near?SPLIT.near():null;if(!N)return R.call(renderer,s,c);
  const all=scene.children,has=new Set(N),both=o=>o===rig||o.isLight||o===sun.target,n=camera.near,bg=scene.background,ac=renderer.autoClear,sa=renderer.shadowMap.autoUpdate;
  try{scene.children=all.filter(o=>!has.has(o)||both(o));camera.near=4;camera.updateProjectionMatrix();R.call(renderer,s,c);
    renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;scene.background=null;renderer.clearDepth();scene.children=all.filter(o=>has.has(o)||both(o));camera.near=n;camera.updateProjectionMatrix();R.call(renderer,s,c);}
  finally{scene.children=all;scene.background=bg;camera.near=n;camera.updateProjectionMatrix();renderer.autoClear=ac;renderer.shadowMap.autoUpdate=sa;}};}
/* whatever has something of its own to draw before the picture is: fn() */
const beforeDraw=[()=>wtTick()];
function renderFrame(night){for(const f of beforeDraw)f();
  warmTick();
  for(const m of winMats)m.color.setHex(0xffd98a).multiplyScalar(.42+.48*night);
  if(composer&&GFX.q>=1){bloom.strength=lerp(.18,.6,night);bloom.threshold=lerp(.93,.78,night);composer.render();}
  else renderer.render(scene,camera);
}
