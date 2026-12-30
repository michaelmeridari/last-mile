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
const WARM={pend:[],px:renderer.getContext().getExtension('KHR_parallel_shader_compile'),seen:new Set(),it:null,q:[],n:0,sh:null,obj:null,sc:{isScene:true,background:null,environment:null,overrideMaterial:null,get fog(){return scene.fog;},
  traverseVisible(f){for(const l of[hemi,sun,hl]){let o=l;while(o&&o.visible)o=o.parent;if(!o)f(l);}},traverse(f){f(WARM.obj);}}};
function*warmWalk(){const st=[scene];while(st.length){const o=st.pop();for(const c of o.children)st.push(c);if(o.isMesh&&LANDMAT.of.has(o.material))landMat(o);const m=o.material;if(m)for(const q of Array.isArray(m)?m:[m]){const k=q.uuid+(o.isInstancedMesh?o.instanceColor?2:1:0);if(!WARM.seen.has(k)){WARM.seen.add(k);WARM.q.push([o,q]);}}yield;}}
function warmTick(){const lk=(hl.parent?1:0)+(GFX.q>=2?2:0);if(WARM.sh!==lk){WARM.sh=lk;WARM.seen.clear();WARM.q.length=0;WARM.it=null;}
  if(!WARM.it)WARM.it=warmWalk();for(let i=0;i<(started?160:1500);i++)if(WARM.it.next().done){WARM.it=null;break;}
  /* no more than a few at once. Handed all of them together, Windows can be so long getting to the one that's wanted that it thinks the graphics card has died, and turns it off and on again (a white screen with a sad face in the corner) */
  if(WARM.px&&WARM.pend.length){const gl=renderer.getContext();const n=performance.now();WARM.pend=WARM.pend.filter(([p,t])=>p.program&&n-t<6000&&!gl.getProgramParameter(p.program,WARM.px.COMPLETION_STATUS_KHR));}
  if(!WARM.q.length||WARM.pend.length>=5)return;const rt=renderer.getRenderTarget();if(composer&&GFX.q>=1)renderer.setRenderTarget(composer.renderTarget1);
  const t0=performance.now();do{const[o,m]=WARM.q.shift();WARM.obj={material:m,geometry:o.geometry,isInstancedMesh:o.isInstancedMesh,instanceColor:o.instanceColor,isMesh:o.isMesh,isSkinnedMesh:o.isSkinnedMesh,skeleton:o.skeleton,receiveShadow:o.receiveShadow};try{const L=renderer.info.programs,n=L.length;renderer.compile(WARM.sc,camera);WARM.n++;if(WARM.px)for(let i=n;i<L.length;i++)WARM.pend.push([L[i],t0]);}catch(_){}}while(WARM.q.length&&WARM.pend.length<5&&performance.now()-t0<(started&&!LWT.on?1:12));
  if(WARM.pend.length)renderer.getContext().flush();renderer.setRenderTarget(rt);}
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
function renderFrame(night){
  /* at the front page, nothing's drawn till the card has had time to get its shaders ready: drawing with one that isn't means standing still for it */
  if(!started&&WARM.px&&!WARM.done){warmTick();const n=performance.now();if(!WARM.t0)WARM.t0=n;if(WARM.q.length||WARM.pend.length||WARM.n<20)WARM.quiet=0;else WARM.quiet=(WARM.quiet||0)+1;if(WARM.quiet<8&&n-WARM.t0<45000)return;WARM.done=true;}
  for(const f of beforeDraw)f();
  warmTick();
  for(const m of winMats)m.color.setHex(0xffd98a).multiplyScalar(.42+.48*night);
  if(composer&&GFX.q>=1){bloom.strength=lerp(.18,.6,night);bloom.threshold=lerp(.93,.78,night);composer.render();}
  else renderer.render(scene,camera);
}

/* if the graphics card gives up all the same (a white page and a sad face): say so, keep your place, and start again gentler. GFXL: when, and what with, for whoever's asked to look into it */
const GFXL={key:'lm-gfxlost'};
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(GFXL.on)return;GFXL.on=true;let L=[];try{L=JSON.parse(localStorage.getItem(GFXL.key)||'[]');}catch(_){}
  const g=GFX.q,card=GFXL.card||'';L.unshift({t:new Date().toISOString().slice(0,16),v:window.BUILD||'',q:g,card,n:renderer.info.programs?renderer.info.programs.length:0,tri:GFXL.tri||0,x:Math.round(bodyX()),z:Math.round(bodyZ()),up:Math.round(performance.now()/1000)});try{localStorage.setItem(GFXL.key,JSON.stringify(L.slice(0,5)));}catch(_){}
  const o=document.createElement('div');o.setAttribute('role','alertdialog');o.setAttribute('aria-label','The picture has gone');o.style.cssText='position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:#14102a;color:#fff;font:500 17px/1.55 Rubik,system-ui,sans-serif;padding:24px';
  const c=document.createElement('div');c.style.cssText='max-width:46ch';const P=(t,s)=>{const p=document.createElement('p');p.textContent=t;p.style.cssText='margin:0 0 14px;'+(s||'');c.append(p);};
  P('The graphics card stopped','font:italic 800 30px/1.1 Rubik,sans-serif;color:#ffb347');P('It isn\'t broken, and your courier is safe. It was asked for too much at once.');
  const b=(t,f)=>{const q=document.createElement('button');q.textContent=t;q.style.cssText='border:0;border-radius:10px;padding:12px 20px;margin:4px 10px 10px 0;font:700 17px Rubik,sans-serif;background:#ffb347;color:#1b1230;cursor:pointer';q.onclick=f;c.append(q);return q;};
  const go=q=>{try{if(q!==undefined)localStorage.setItem('lm-gfx',q);}catch(_){}location.reload();};
  const first=b('Start again',()=>go());if(g>0)b(g>1?'Start again on Medium':'Start again on Low',()=>go(g-1)).style.background='#d8d4f0';
  P('For Claude, if it keeps happening: '+[L[0].v,'graphics '+g,card,L[0].n+' shaders',Math.round(L[0].tri/1000)+'k triangles','at '+L[0].x+', '+L[0].z,L[0].up+' s in'].join(' · '),'font-size:13px;color:#a9a3cf;user-select:text;margin-top:14px');o.append(c);document.body.append(o);if(document.pointerLockElement)document.exitPointerLock();first.focus();},false);
try{const gl=renderer.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');if(x)GFXL.card=String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)).slice(0,90);}catch(_){}
setInterval(()=>{if(!GFXL.on)GFXL.tri=Math.max(renderer.info.render.triangles,GFXL.tri*.9||0);},2000);
