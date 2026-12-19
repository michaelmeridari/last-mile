/* ---------- environment shared by the world: sky and time of day, collision, buildings, walk-in shell requests ---------- */
/* window textures */
function winTex(lit){
  const a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=128;a.height=b.height=128;
  const ga=a.getContext('2d'),gb=b.getContext('2d');
  ga.fillStyle='#ffffff';ga.fillRect(0,0,128,128);gb.fillStyle='#000';gb.fillRect(0,0,128,128);
  for(let y=0;y<6;y++)for(let x=0;x<4;x++){
    const X=10+x*29,Y=10+y*19;const on=rnd()<lit;
    ga.fillStyle=on?'#f5e3b0':'#3a3550';ga.fillRect(X,Y,16,11);
    if(on){gb.fillStyle=rnd()<.8?'#ffd98a':'#9fd8ff';gb.fillRect(X,Y,16,11);}
  }
  const ta=new THREE.CanvasTexture(a),tb=new THREE.CanvasTexture(b);
  for(const t of[ta,tb]){t.wrapS=t.wrapT=THREE.RepeatWrapping;}
  return [ta,tb];
}
const bTints=[0x4a4878,0x5b4f86,0x3d4a74,0x6a5a8a,0x585a7a,0x7a6a90];
const bMats=[];
for(let k=0;k<6;k++){const[a,b]=winTex(rr(.3,.6));bMats.push(new THREE.MeshLambertMaterial({color:bTints[k],map:a,emissive:0xffffff,emissiveMap:b,emissiveIntensity:.1}));}
/* ---------- solid things you can bump into: buildings, shop walls, trees ----------
   Stored in a 40 m grid so each frame only checks what's nearby. */
const CG=new Map(),CGS=40;
function addCol(c,rad){for(let a=Math.floor((c.x-rad)/CGS);a<=Math.floor((c.x+rad)/CGS);a++)for(let b=Math.floor((c.z-rad)/CGS);b<=Math.floor((c.z+rad)/CGS);b++){const k=a+','+b;let l=CG.get(k);if(!l)CG.set(k,l=[]);l.push(c);}}
function addRect(x,z,hw,hd,rot){addCol({t:1,x,z,hw,hd,co:Math.cos(rot),si:Math.sin(rot)},Math.hypot(hw,hd));}
function addCirc(x,z,r){addCol({t:0,x,z,r},r);}
/* roofs: where rain can't fall (buildings, shop awnings, the services canopies) */
const RG=new Map();
function addRoof(x,z,hw,hd,rot){const c={x,z,hw,hd,co:Math.cos(rot),si:Math.sin(rot)},rad=Math.hypot(hw,hd);
  for(let a=Math.floor((x-rad)/CGS);a<=Math.floor((x+rad)/CGS);a++)for(let b=Math.floor((z-rad)/CGS);b<=Math.floor((z+rad)/CGS);b++){const k=a+','+b;let l=RG.get(k);if(!l)RG.set(k,l=[]);l.push(c);}}
function underRoof(x,z){const l=RG.get(Math.floor(x/CGS)+','+Math.floor(z/CGS));if(!l)return false;
  for(const c of l){const dx=x-c.x,dz=z-c.z,lx=dx*c.co-dz*c.si,lz=dx*c.si+dz*c.co;if(Math.abs(lx)<=c.hw&&Math.abs(lz)<=c.hd)return true;}return false;}
function collideWorld(x,z,R){
  let hit=null;const seen=new Set();
  for(let a=Math.floor((x-R)/CGS);a<=Math.floor((x+R)/CGS);a++)for(let b=Math.floor((z-R)/CGS);b<=Math.floor((z+R)/CGS);b++){
    const l=CG.get(a+','+b);if(!l)continue;
    for(const c of l){if(seen.has(c))continue;seen.add(c);
      if(c.t===0){const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d<c.r+R&&d>1e-6){const nx=dx/d,nz=dz/d;x=c.x+nx*(c.r+R);z=c.z+nz*(c.r+R);hit={nx,nz};}continue;}
      const dx=x-c.x,dz=z-c.z;let lx=dx*c.co-dz*c.si,lz=dx*c.si+dz*c.co;
      const qx=clamp(lx,-c.hw,c.hw),qz=clamp(lz,-c.hd,c.hd);let ex=lx-qx,ez=lz-qz,d=Math.hypot(ex,ez);
      if(d>=R)continue;let nlx,nlz;
      if(d>1e-6){nlx=ex/d;nlz=ez/d;lx=qx+nlx*R;lz=qz+nlz*R;}
      else{const pl=lx+c.hw,pr=c.hw-lx,pb=lz+c.hd,pf=c.hd-lz,m=Math.min(pl,pr,pb,pf);
        if(m===pl){nlx=-1;nlz=0;lx=-c.hw-R;}else if(m===pr){nlx=1;nlz=0;lx=c.hw+R;}else if(m===pb){nlx=0;nlz=-1;lz=-c.hd-R;}else{nlx=0;nlz=1;lz=c.hd+R;}}
      x=c.x+lx*c.co+lz*c.si;z=c.z-lx*c.si+lz*c.co;hit={nx:nlx*c.co+nlz*c.si,nz:-nlx*c.si+nlz*c.co};}}
  return{x,z,hit};
}
/* buildings are only recorded here (footprint, height, ground level, kind); models.js draws them
   instanced, a terrain tile at a time, so thousands of them stay cheap */
const BLDS=[];
function building(x,z,w,d,h,rot,shop,y,kind){addRect(x,z,w/2,d/2,rot);addRoof(x,z,w/2,d/2,rot);
  const b={x,z,y:y||0,w,d,h,rot,shop,kind:kind||(h>34?'tall':'low')};BLDS.push(b);return b;
}
/* neon billboards */
function neonTex(){
  const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');
  g.fillStyle='#1a1036';g.fillRect(0,0,256,96);
  const cols=['#ffb347','#5fe3ff','#ff5fa8','#7cf2a0'];
  g.fillStyle=pick(cols);g.beginPath();g.arc(46,48,26,0,7);g.fill();
  g.fillStyle=pick(cols);for(let i=0;i<7;i++){const h=rr(15,60);g.fillRect(90+i*14,74-h,9,h);}
  g.fillStyle=pick(cols);for(let i=0;i<3;i++){g.beginPath();g.moveTo(196+i*16,30);g.lineTo(208+i*16,48);g.lineTo(196+i*16,66);g.lineTo(202+i*16,48);g.fill();}
  return new THREE.CanvasTexture(c);
}
const poleMat=new THREE.MeshLambertMaterial({color:0x2a2a38});
const neonMats=[];
function billboard(x,z,rot){
  const t=neonTex();const mat=new THREE.MeshLambertMaterial({color:0x222222,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.6});neonMats.push(mat);
  const gr=new THREE.Group();
  const b=new THREE.Mesh(new THREE.BoxGeometry(16,6,.6),mat);b.position.y=11;gr.add(b);
  for(const s of[-5,5]){const p=new THREE.Mesh(new THREE.BoxGeometry(.4,9,.4),poleMat);p.position.set(s,4.5,0);gr.add(p);}
  gr.position.set(x,0,z);gr.rotation.y=rot;scene.add(gr);
  for(const s_ of[-5,5])addCirc(x+s_*Math.cos(rot),z-s_*Math.sin(rot),.3);
}

const winMats=[];
/* walk-in buildings are requested here and built with their interiors further down; (ox,oz) points out of the front door */
const SHELL_REQ=[];
function addShell(x,z,ox,oz,type,loc,name,y){SHELL_REQ.push({x,z,ox,oz,type,loc,name,y});}
const PUMPS=[];
const nearPump=(x,z,r)=>PUMPS.find(p=>Math.hypot(p.x-x,p.z-z)<r);
const lampHeadMat=new THREE.MeshBasicMaterial({color:0xffe2a8});
/* ---------- speed limit signs & cameras ---------- */
function limitSprite(n){
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.fillStyle='#d8282a';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(64,64,46,0,7);g.fill();
  g.fillStyle='#111';g.font='900 50px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,64,68);
  const g2=new THREE.Group();const geo=new THREE.CircleGeometry(1.3,32);
  const front=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));g2.add(front);
  const back=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:0x6a6e7a}));back.rotation.y=Math.PI;back.position.z=-.02;g2.add(back);
  return g2;
}
const cams=[];
/* ---------- sky ---------- */
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},bel:{value:new THREE.Color(0x1a1530)}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(3200,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform vec3 top;uniform vec3 hor;uniform vec3 bel;varying vec3 vW;void main(){float h=normalize(vW).y;vec3 c=h>0.?mix(hor,top,pow(clamp(h*1.6,0.,1.),.7)):mix(hor,bel,clamp(-h*6.,0.,1.));gl_FragColor=vec4(c,1.);}'}));
sky.renderOrder=-1;scene.add(sky);
const starG=new THREE.BufferGeometry();{const a=[];for(let i=0;i<1400;i++){const t=rnd()*6.283,p=Math.acos(rr(.05,1));a.push(Math.sin(p)*Math.cos(t)*3000,Math.cos(p)*3000,Math.sin(p)*Math.sin(t)*3000);}starG.setAttribute('position',new THREE.Float32BufferAttribute(a,3));}
const starMat=new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false});
const stars=new THREE.Points(starG,starMat);scene.add(stars);
const orbMat=new THREE.MeshBasicMaterial({color:0xffd9a0,fog:false});
const orb=new THREE.Mesh(new THREE.SphereGeometry(70,20,12),orbMat);scene.add(orb);
const cloudMat=new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true,fog:false,emissive:0x6a4a9a,emissiveIntensity:.5});
const clouds=new THREE.Group();
for(let k=0;k<30;k++){const g=new THREE.Group();const n=3+Math.floor(rnd()*4);
  for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(rr(30,60),0),cloudMat);m.position.set(i*40-n*20+rr(-10,10),rr(0,25),rr(-20,20));m.scale.y=.6;g.add(m);}
  const a=rnd()*6.283,r=rr(900,2400);g.position.set(Math.cos(a)*r,rr(260,520),Math.sin(a)*r);g.rotation.y=rnd()*6;clouds.add(g);}
scene.add(clouds);

const KEYS=[
 [0,  0x070a1f,0x161b3e,.22,.04,0x8aa4ff],
 [5,  0x070a1f,0x161b3e,.22,.04,0x8aa4ff],
 [6.5,0x3a3a78,0xe59a7a,.45,.45,0xffb38a],
 [8,  0x4f8fd8,0xa9d1f0,.85,1.0,0xfff3e0],
 [17, 0x4f8fd8,0xa9d1f0,.85,1.0,0xfff3e0],
 [19, 0x4a2f78,0xe38c6b,.55,.45,0xff9a6a],
 [20.5,0x2a1f5c,0x6a4a8a,.38,.15,0xc08aff],
 [22, 0x0b0e2a,0x1c1f45,.25,.05,0x8aa4ff],
 [24, 0x070a1f,0x161b3e,.22,.04,0x8aa4ff]];
const cA=new THREE.Color(),cB=new THREE.Color();
function applyTime(h,rain){
  let i=0;while(i<KEYS.length-2&&KEYS[i+1][0]<=h)i++;
  const a=KEYS[i],b=KEYS[i+1],t=smooth(0,1,(h-a[0])/(b[0]-a[0]));
  skyU.top.value.copy(cA.set(a[1])).lerp(cB.set(b[1]),t);
  skyU.hor.value.copy(cA.set(a[2])).lerp(cB.set(b[2]),t);
  const grey=new THREE.Color(0x4a4d5c).multiplyScalar(.4+lerp(a[3],b[3],t));
  skyU.top.value.lerp(grey,rain*.65);skyU.hor.value.lerp(grey,rain*.7);
  const amb=lerp(a[3],b[3],t)*(1-rain*.3);
  hemi.intensity=amb;sun.intensity=lerp(a[4],b[4],t)*(1-rain*.6);sun.color.copy(cA.set(a[5])).lerp(cB.set(b[5]),t);
  scene.fog.color.copy(skyU.hor.value);
  const night=1-smooth(.3,.75,amb);
  scene.fog.far=lerp(2300,800,night)*(1-rain*.45);scene.fog.near=lerp(250,90,night);
  starMat.opacity=night*(1-rain);
  const ang=(h-6)/12*Math.PI;
  const sd=new THREE.Vector3(Math.cos(ang)*.8,Math.sin(ang),-.45).normalize();
  const md=sd.clone().multiplyScalar(-1);
  const up=sd.y>-.05?sd:md;
  sun.position.copy(P.pos).addScaledVector(up,500);sun.target.position.copy(P.pos);
  orb.position.copy(camera.getWorldPosition(new THREE.Vector3())).addScaledVector(up,2700);
  orbMat.color.set(sd.y>-.05?0xffcf8a:0xe8ecff);orb.visible=up.y>-.02&&rain<.6;
  cloudMat.emissive.copy(skyU.hor.value);cloudMat.emissiveIntensity=.55;cloudMat.color.setScalar(.3+amb*.7);
  for(const m of bMats)m.emissiveIntensity=.08+night*1.1;
  for(const m of neonMats)m.emissiveIntensity=.5+night*.8;
  lampHeadMat.color.setScalar(.45+night*.55);
  roadMat.color.set(0x2c2e3c).multiplyScalar(1-rain*.25);roadMat.specular.setScalar(.04+rain*.4);roadMat.shininess=20+rain*50;
  return night;
}
