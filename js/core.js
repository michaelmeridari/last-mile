/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const clamp = (x,a,b)=>Math.max(a,Math.min(b,x));
const lerp = (a,b,t)=>a+(b-a)*t;
const smooth = (e0,e1,x)=>{const t=clamp((x-e0)/(e1-e0),0,1);return t*t*(3-2*t);};
let seed = 1337;
const rnd = ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const rr = (a,b)=>a+rnd()*(b-a);
const pick = arr=>arr[Math.floor(rnd()*arr.length)];
/* ---------- the clock ----------
   Half an hour of daylight (06:00 to 20:00) and a quarter of an hour of night: three quarters of an hour, start to finish. An hour by day is longer
   than one by night, then, so nothing that moves can go by W.hour. Ferries, trains, races, films and animals go by clockS(): how many real seconds the
   clock has been going since the first day began. The two always agree, whichever of them you change. worker/index.js has secOf and hourOf as well */
const DAYS=2700,secOf=H=>{const d=Math.floor(H/24),h=H-d*24;return d*DAYS+(h<6?h*90:h<20?540+(h-6)*1800/14:2340+(h-20)*90);},
  hourOf=T=>{const d=Math.floor(T/DAYS),s=T-d*DAYS;return d*24+(s<540?s/90:s<2340?6+(s-540)*14/1800:20+(s-2340)/90);};
const clockS=()=>secOf((W.day||0)*24+W.hour),clockTo=T=>{const H=hourOf(T);W.day=Math.floor(H/24);W.hour=H-W.day*24;},clockSkip=s=>clockTo(clockS()+s);
const fmtTime = s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};

/* ---------- renderer & scene ---------- */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x5a3d7a,150,1100);
const camera = new THREE.PerspectiveCamera(72,1,0.14,60000);
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

const hemi = new THREE.HemisphereLight(0xbfc8ff,0x2a2540,0.6);scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffb38a,0.5);scene.add(sun);scene.add(sun.target);

/* a picture painted on a canvas, but not until something with it on is about to be drawn, and the canvas is let go again once
   the graphics card has its copy. paint(g,w,h) has to give the same picture every time, as it may be asked twice (a font that
   turned up late, a lost graphics card). To paint something else on it later: t.image.getContext('2d'), paint all of it, needsUpdate */
function lazyTex(w,h,paint){
  const t=new THREE.CanvasTexture();let c=null;
  Object.defineProperty(t,'image',{configurable:true,set(v){c=v;},get(){if(!c){c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
    const f=document.fonts;if(f&&f.status==='loading')f.ready.then(()=>{c=null;t.needsUpdate=true;});}return c;}});
  t.onUpdate=()=>{c=null;};t.anisotropy=8;return t;}
/* the game's own lettering, asked for at once so that it's there by the time anything is painted */
if(document.fonts&&document.fonts.load)for(const f of['500','700','italic 800','italic 900'])document.fonts.load(f+' 20px Rubik').catch(()=>{});
/* a real sign: a board readable from both sides, optionally on posts. Faces along +z before rotation. */
const postMat=new THREE.MeshLambertMaterial({color:0x2a2a38});
function signBoard(txt,col,bg,w,h,postH,posts){
  const g=new THREE.Group(),tex=signTex(txt,col,bg),m=new THREE.MeshLambertMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.25});
  const f=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m),b=f.clone();b.rotation.y=Math.PI;
  const edge=new THREE.Mesh(new THREE.BoxGeometry(w+.12,h+.12,.06),postMat);
  f.position.z=.035;b.position.z=-.035;for(const o of[f,b,edge]){o.position.y=(postH||0)+h/2;g.add(o);}
  for(const x of posts||[]){const p=new THREE.Mesh(new THREE.BoxGeometry(.14,(postH||0)+h+2.6,.14),postMat);p.position.set(x,((postH||0)+h-2.6)/2,0);/* well into the ground: it's not always level */g.add(p);}
  signMats.push(m);return g;
}
const signMats=[];
function signTex(txt,col,bg){return lazyTex(512,128,g=>{
  g.fillStyle=bg;g.fillRect(0,0,512,128);g.strokeStyle=col;g.lineWidth=6;g.strokeRect(10,10,492,108);
  let fs=60;g.font='italic 900 '+fs+'px Rubik, sans-serif';while(g.measureText(txt).width>450&&fs>18){fs-=2;g.font='italic 900 '+fs+'px Rubik, sans-serif';}
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,68);});
}
function textSprite(txt,col,bg){
  const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
  g.fillStyle=bg;g.beginPath();g.roundRect?g.roundRect(4,4,504,120,24):g.rect(4,4,504,120);g.fill();
  let fs=62;g.font='italic 900 '+fs+'px Rubik, sans-serif';while(g.measureText(txt).width>460&&fs>20){fs-=2;g.font='italic 900 '+fs+'px Rubik, sans-serif';}
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,68);
  const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,fog:false}));s.scale.set(26,6.5,1);return s;
}
