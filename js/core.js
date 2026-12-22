/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const clamp = (x,a,b)=>Math.max(a,Math.min(b,x));
const lerp = (a,b,t)=>a+(b-a)*t;
const smooth = (e0,e1,x)=>{const t=clamp((x-e0)/(e1-e0),0,1);return t*t*(3-2*t);};
let seed = 1337;
const rnd = ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const rr = (a,b)=>a+rnd()*(b-a);
const pick = arr=>arr[Math.floor(rnd()*arr.length)];
const fmtTime = s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};

/* ---------- renderer & scene ---------- */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x5a3d7a,150,1100);
const camera = new THREE.PerspectiveCamera(72,1,0.14,14000);
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

const hemi = new THREE.HemisphereLight(0xbfc8ff,0x2a2540,0.6);scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffb38a,0.5);scene.add(sun);scene.add(sun.target);

/* a real sign: a board readable from both sides, optionally on posts. Faces along +z before rotation. */
const postMat=new THREE.MeshLambertMaterial({color:0x2a2a38});
function signBoard(txt,col,bg,w,h,postH,posts){
  const g=new THREE.Group(),tex=signTex(txt,col,bg),m=new THREE.MeshLambertMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.25});
  const f=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m),b=f.clone();b.rotation.y=Math.PI;
  const edge=new THREE.Mesh(new THREE.BoxGeometry(w+.12,h+.12,.06),postMat);
  f.position.z=.035;b.position.z=-.035;for(const o of[f,b,edge]){o.position.y=(postH||0)+h/2;g.add(o);}
  for(const x of posts||[]){const p=new THREE.Mesh(new THREE.BoxGeometry(.14,(postH||0)+h,.14),postMat);p.position.set(x,((postH||0)+h)/2,0);g.add(p);}
  signMats.push(m);return g;
}
const signMats=[];
function signTex(txt,col,bg){
  const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
  g.fillStyle=bg;g.fillRect(0,0,512,128);g.strokeStyle=col;g.lineWidth=6;g.strokeRect(10,10,492,108);
  let fs=60;g.font='italic 900 '+fs+'px Rubik, sans-serif';while(g.measureText(txt).width>450&&fs>18){fs-=2;g.font='italic 900 '+fs+'px Rubik, sans-serif';}
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,68);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t;
}
function textSprite(txt,col,bg){
  const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
  g.fillStyle=bg;g.beginPath();g.roundRect?g.roundRect(4,4,504,120,24):g.rect(4,4,504,120);g.fill();
  let fs=62;g.font='italic 900 '+fs+'px Rubik, sans-serif';while(g.measureText(txt).width>460&&fs>20){fs-=2;g.font='italic 900 '+fs+'px Rubik, sans-serif';}
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,68);
  const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,fog:false}));s.scale.set(26,6.5,1);return s;
}
