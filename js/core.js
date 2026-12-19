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
const camera = new THREE.PerspectiveCamera(72,1,0.05,4500);
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

const hemi = new THREE.HemisphereLight(0xbfc8ff,0x2a2540,0.6);scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffb38a,0.5);scene.add(sun);scene.add(sun.target);

function textSprite(txt,col,bg){
  const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
  g.fillStyle=bg;g.beginPath();g.roundRect?g.roundRect(4,4,504,120,24):g.rect(4,4,504,120);g.fill();
  let fs=62;g.font='italic 900 '+fs+'px Rubik, sans-serif';while(g.measureText(txt).width>460&&fs>20){fs-=2;g.font='italic 900 '+fs+'px Rubik, sans-serif';}
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,68);
  const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,fog:false}));s.scale.set(26,6.5,1);return s;
}
