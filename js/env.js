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
/* y0, y1: only solid between those heights, for things like bridge parapets with a road underneath */
function addRect(x,z,hw,hd,rot,y0,y1){addCol({t:1,x,z,hw,hd,y0,y1,co:Math.cos(rot),si:Math.sin(rot)},Math.hypot(hw,hd));}
/* y0, y1: how low and how high it's solid. Left out, it's solid at any height: never do that where a road runs underneath */
function addCirc(x,z,r,y0,y1){addCol({t:0,x,z,r,y0,y1},r);}
/* roofs: where rain can't fall (buildings, shop awnings, the services canopies) */
const RG=new Map();
function addRoof(x,z,hw,hd,rot){const c={x,z,hw,hd,co:Math.cos(rot),si:Math.sin(rot)},rad=Math.hypot(hw,hd);
  for(let a=Math.floor((x-rad)/CGS);a<=Math.floor((x+rad)/CGS);a++)for(let b=Math.floor((z-rad)/CGS);b<=Math.floor((z+rad)/CGS);b++){const k=a+','+b;let l=RG.get(k);if(!l)RG.set(k,l=[]);l.push(c);}}
let boatCover=null;      /* ferry.js: under cover aboard a boat? */
function underRoof(x,z){if(boatCover&&boatCover(x,z))return true;const l=RG.get(Math.floor(x/CGS)+','+Math.floor(z/CGS));if(!l)return false;
  for(const c of l){const dx=x-c.x,dz=z-c.z,lx=dx*c.co-dz*c.si,lz=dx*c.si+dz*c.co;if(Math.abs(lx)<=c.hw&&Math.abs(lz)<=c.hd)return true;}return false;}
/* could you clear it? Most of what's solid only knows where it is and not how tall it looks, so the first time you jump at something, what's drawn there is measured: something below
   your chest and nothing above it. If there's nothing to see at all it's there to stop you, and does. The answer's kept (c.low). nj: never, whatever it looks like */
const _hoB=new THREE.Box3(),_hoC=new THREE.Box3(),_hoQ=new THREE.Box3(),_hoT=new THREE.Triangle(),_hoI=new THREE.Matrix4(),_hoN=new THREE.Matrix4(),_hoS=new THREE.Sphere();
let inHop=false;/* you're off the ground, on foot: js/main.js says so */
function hopOver(c,x,z,y,R){if(c.low!==undefined)return c.low;if(c.nj||R>.6||P.inside||AB.foot>=0)return false;y=y===undefined?surfaceH(x,z,P.pos.y):y-FT.hop;/* where your feet took off from */
  const dx=x-c.x,dz=z-c.z;let px,pz;if(c.t===0){const d=Math.hypot(dx,dz)||1;if(d>c.r+R)return false;const k=Math.min(d,c.r*.6)/d;px=c.x+dx*k;pz=c.z+dz*k;}
  else{const lx=dx*c.co-dz*c.si,lz=dx*c.si+dz*c.co,qx=clamp(lx,-c.hw,c.hw),qz=clamp(lz,-c.hd,c.hd);if(Math.hypot(lx-qx,lz-qz)>=R)return false;px=c.x+qx*c.co+qz*c.si;pz=c.z-qx*c.si+qz*c.co;}
  if(typeof DMP!=='undefined'&&DMP.bars&&DMP.bars.some(b=>b.c===c))return c.low=false;
  const w=.42;_hoB.min.set(px-w,y+.28,pz-w);_hoB.max.set(px+w,y+1.22,pz+w);_hoC.min.set(px-w,y+1.26,pz-w);_hoC.max.set(px+w,y+2.9,pz+w);let lo=false,hi=false;
  const mesh=(o,M)=>{const g=o.geometry,A=g.attributes.position;if(!A||A.isInterleavedBufferAttribute)return;if(!g.boundingSphere)g.computeBoundingSphere();_hoS.copy(g.boundingSphere).applyMatrix4(M);if(Math.hypot(_hoS.center.x-px,_hoS.center.y-y-1.5,_hoS.center.z-pz)>_hoS.radius+2)return;
    _hoI.copy(M).invert();const I=g.index,e=Math.min(I?I.count:A.count,g.drawRange.count);_hoQ.copy(_hoB).union(_hoC).applyMatrix4(_hoI);const a=_hoQ.min,b=_hoQ.max,P_=A.array,s=A.itemSize;
    for(let i=0;i+2<e&&!hi;i+=3){const u=(I?I.array[i]:i)*s,v=(I?I.array[i+1]:i+1)*s,t=(I?I.array[i+2]:i+2)*s;
      if(P_[u]<a.x&&P_[v]<a.x&&P_[t]<a.x||P_[u]>b.x&&P_[v]>b.x&&P_[t]>b.x||P_[u+2]<a.z&&P_[v+2]<a.z&&P_[t+2]<a.z||P_[u+2]>b.z&&P_[v+2]>b.z&&P_[t+2]>b.z||P_[u+1]<a.y&&P_[v+1]<a.y&&P_[t+1]<a.y||P_[u+1]>b.y&&P_[v+1]>b.y&&P_[t+1]>b.y)continue;
      _hoT.a.set(P_[u],P_[u+1],P_[u+2]).applyMatrix4(M);_hoT.b.set(P_[v],P_[v+1],P_[v+2]).applyMatrix4(M);_hoT.c.set(P_[t],P_[t+1],P_[t+2]).applyMatrix4(M);if(!lo&&_hoB.intersectsTriangle(_hoT))lo=true;if(_hoC.intersectsTriangle(_hoT))hi=true;}},
   walk=o=>{if(hi||!o.visible||o===rig||o===bike||o._tw||o.userData.nohop||typeof MYSELF!=='undefined'&&MYSELF&&o===MYSELF.walk.g||[...COOP.mates.values()].some(m=>m.walk.g===o||m.g===o))return;
    if(o.isMesh&&o.geometry&&!o.isSkinnedMesh){const m=Array.isArray(o.material)?o.material[0]:o.material;if(m&&m!==terrainMat&&m.visible!==false&&!(m.transparent&&m.opacity<.2)&&m.blending!==THREE.AdditiveBlending&&!/grass|water|pool/.test(m.customProgramCacheKey?String(m.customProgramCacheKey()).slice(0,40):'')){
      if(o.isInstancedMesh){if(o.material!==floraMat&&!o.geometry.folk&&o.count<6000){const Q=o._vw&&o._vw.lent?o._vw.A:o.instanceMatrix,W=o.matrixWorld.elements;if(!W[1]&&!W[9])for(let i=0;i<o.count&&!hi;i++){const q=i*16;if(Math.hypot(Q.array[q+12]*W[0]+Q.array[q+14]*W[8]+W[12]-px,Q.array[q+12]*W[2]+Q.array[q+14]*W[10]+W[14]-pz)>14)continue;_hoN.fromArray(Q.array,q).premultiply(o.matrixWorld);mesh(o,_hoN);}}}
      else mesh(o,o.matrixWorld);}}
    for(const k of o.children)walk(k);};
  for(const o of scene.children){if(hi)break;if(o.isGroup&&(o.position.x||o.position.z)&&Math.hypot(o.position.x-px,o.position.z-pz)>1200)continue;walk(o);}
  if(!lo&&!hi)return false;return c.low=lo&&!hi;}
function collideWorld(x,z,R,y){
  let hit=null;const seen=new Set();
  for(let a=Math.floor((x-R)/CGS);a<=Math.floor((x+R)/CGS);a++)for(let b=Math.floor((z-R)/CGS);b<=Math.floor((z+R)/CGS);b++){
    const l=CG.get(a+','+b);if(!l)continue;
    for(const c of l){if(seen.has(c))continue;seen.add(c);if(y!==undefined&&c.y0!==undefined&&(y<c.y0||y>c.y1))continue;if(inHop&&(c.jmp||hopOver(c,x,z,y,R)))continue;/* low enough to jump */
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
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},bel:{value:new THREE.Color(0x1a1530)},sunD:{value:new THREE.Vector3(0,1,0)},moonD:{value:new THREE.Vector3(0,1,0)},sunC:{value:new THREE.Color()},
  night:FX.night,rain:FX.rain,time:FX.time,zap:{value:new THREE.Vector4(0,1,0,0)}};      /* zap: which way the lightning is, and how bright (storm.js) */
/* the whole sky is one shader: gradient, sun, moon, stars and two layers of drifting cloud lit by the sun */
const sky=new THREE.Mesh(new THREE.SphereGeometry(3200,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform vec3 top,hor,bel,sunC;uniform vec3 sunD,moonD;uniform vec4 zap;uniform float night,rain,time;varying vec3 vW;
  float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
  float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int k=0;k<5;k++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
  void main(){vec3 d=normalize(vW);float h=d.y;
    vec3 c=h>0.?mix(hor,top,pow(clamp(h*1.5,0.,1.),.62)):mix(hor,bel,clamp((-h-clamp(cameraPosition.y/14000.,0.,.35)/* from high up the haze begins below you, and until then it's still sky */)*6.,0.,1.));
    float sd=max(dot(d,sunD),0.),clear=1.-rain;
    /* glow round the sun, stronger when it's low */
    float low=1.-clamp(sunD.y*2.2,0.,1.),up=smoothstep(-.12,.02,sunD.y);
    c+=sunC*up*clear*(pow(sd,6.)*.16*(.4+low*.5)+pow(sd,60.)*mix(.3,.07,low)+pow(sd,900.)*mix(.45,.30,low));
    c=mix(c,vec3(1.,.96,.86),smoothstep(.99955,.9998,dot(d,sunD))*up*clear);
    if(h>0.){
      /* stars, with a faint milky band */
      if(night>.05){vec3 g=d*210.,i=floor(g);float r=h3(i);vec3 o=fract(g)-.5;float tw=.75+.25*sin(time*2.+r*90.);
        float st=step(.9965,r)*smoothstep(.34,.0,length(o))*(.35+.65*fract(r*713.))*tw;
        float band=exp(-pow(dot(d,normalize(vec3(.5,.35,-.8)))*3.2,2.))*fb(d.xz*5./(d.y+.6));
        c+=(vec3(.92,.95,1.)*st+vec3(.10,.11,.17)*band)*night*clear*smoothstep(0.,.15,h);}
      float md=dot(d,moonD);if(moonD.y>-.05){float disc=smoothstep(.999893,.999903,md),sm=dot(sunD,moonD),full=.5-.5*sm;
        /* a ball, lit from where the sun is, wherever that is just now: so the phase looks after itself */
        if(md>.99987){vec3 X=normalize(sunD-moonD*sm+vec3(1e-4,2e-4,0.)),Y=cross(moonD,X);float R=.0143,u=dot(d,X)/R,v=dot(d,Y)/R,z=sqrt(max(0.,1.-u*u-v*v));vec2 q=vec2(u*.94+v*.34,v*.94-u*.34);
          float li=smoothstep(-.02,.16,u*sqrt(max(0.,1.-sm*sm))-z*sm),sea=smoothstep(.36,.70,n2(q*2.1+vec2(3.7,8.2))*.62+n2(q*4.7+1.3)*.38),pit=n2(q*13.);
          vec3 mc=vec3(.76,.78,.82)*(.95+.07*pit)*mix(1.,mix(.90,.80,night),sea)*mix(.84,1.,z);/* by day it's only a paler bit of the sky: it adds light and takes none away, and the dark side of it isn't there at all */
          vec3 nm=mix(c+vec3(.030,.036,.052)*(1.-sea*.4),mc,li),dm=c+(vec3(.86,.88,.90)-c)*li*.34*(1.-sea*.28);c=mix(c,mix(max(c,dm),nm,smoothstep(.25,.85,night)),disc*clear*smoothstep(-.05,.01,h));}
        c+=vec3(.42,.52,.80)*(pow(max(md,0.),500.)*.16+pow(max(md,0.),40.)*.06)*full*night*clear;}
      /* clouds: low cumulus and high wisps on flat sheets overhead */
      vec2 uv=d.xz/(h+.09);float t=time*.0035;
      float q=fb(uv*1.05+vec2(t,t*.4)),q2=fb(uv*1.05+vec2(t,t*.4)+sunD.xz*.16);
      float cov=mix(.5,.26,rain),dens=smoothstep(cov,cov+.24,q);
      float lit=clamp(.62+(q-q2)*2.6,0.,1.);
      vec3 day=mix(mix(hor,vec3(1.),.35)*.82,mix(vec3(1.),sunC,.25+low*.5),lit);
      vec3 cc=mix(day,mix(top,hor,.5)*1.25,night)*(1.-rain*.35);
      float wisps=smoothstep(.46,.9,fb(uv*vec2(.5,1.9)+vec2(t*1.8,3.)))*.38*clear;
      c=mix(c,mix(hor,vec3(1.)*max(max(hor.r,hor.g),hor.b),.6),wisps*smoothstep(.02,.3,h)*(1.-night*.8));
      c=mix(c,cc,dens*smoothstep(.015,.16,h)*mix(.92,1.,rain));
      if(zap.w>.004){float z=max(dot(d,zap.xyz),0.);c+=vec3(.66,.72,1.)*zap.w*(.07+.62*pow(z,7.)*(.35+.9*q)+.10*pow(z,2.));}}
    /* bright, but never burnt out: anything over the top keeps its colour. Only the sun's own disc may glow white */
    float mx=max(c.r,max(c.g,c.b)),lid=mix(1.,mix(.90,.86,low),up*smoothstep(.93,.985,sd));if(mx>lid)c*=lid/mx;c=mix(c,mix(vec3(1.,.96,.86),vec3(1.,.84,.60),low),smoothstep(.99955,.9998,dot(d,sunD))*up*clear*.9*step(0.,h));
    gl_FragColor=vec4(c,1.);}`}));
sky.renderOrder=-1;sky.frustumCulled=false;scene.add(sky);

const KEYS=[
 [0,  0x070a1f,0x161b3e,.22,.04,0x8aa4ff],
 [5,  0x070a1f,0x161b3e,.22,.04,0x8aa4ff],
 [6.5,0x3a3a78,0xe59a7a,.45,.45,0xffb38a],
 [8,  0x3f7fca,0xbdd6e6,.62,.95,0xffeccf],
 [12, 0x3a78c6,0xb8d4e8,.66,1.05,0xfff6e6],
 [17, 0x3f7fca,0xc4d4dc,.62,.95,0xffe6c0],
 [19, 0x4a2f78,0xe38c6b,.55,.45,0xff9a6a],
 [20.5,0x2a1f5c,0x6a4a8a,.38,.15,0xc08aff],
 [22, 0x0b0e2a,0x1c1f45,.25,.05,0x8aa4ff],
 [24, 0x070a1f,0x161b3e,.22,.04,0x8aa4ff]];
const MOON={f:.5,l:1,none:new THREE.Vector3(.2,.95,.24)},moonName=()=>['New moon','Crescent moon','Half moon','Nearly full moon','Full moon','Nearly full moon','Half moon','Crescent moon'][Math.round(MOON.f*8)%8];
const cA=new THREE.Color(),cB=new THREE.Color();
function applyTime(h,rain){
  let i=0;while(i<KEYS.length-2&&KEYS[i+1][0]<=h)i++;
  const a=KEYS[i],b=KEYS[i+1],t=smooth(0,1,(h-a[0])/(b[0]-a[0]));
  skyU.top.value.copy(cA.set(a[1])).lerp(cB.set(b[1]),t);
  skyU.hor.value.copy(cA.set(a[2])).lerp(cB.set(b[2]),t);
  const grey=new THREE.Color(0x4a4d5c).multiplyScalar(.4+lerp(a[3],b[3],t));
  skyU.top.value.lerp(grey,rain*.65);skyU.hor.value.lerp(grey,rain*.7);
  const amb=lerp(a[3],b[3],t)*(1-rain*.3);
  hemi.intensity=amb;hemi.groundColor.setRGB(.17,.15,.25).lerp(cA.setRGB(.60,.57,.47),smooth(.3,.6,amb));sun.intensity=lerp(a[4],b[4],t)*(1-rain*.6);sun.color.copy(cA.set(a[5])).lerp(cB.set(b[5]),t);
  scene.fog.color.copy(skyU.hor.value);
  const night=1-smooth(.3,.75,amb);
  scene.fog.far=lerp(7200,3600,night)*(1-rain*.6);scene.fog.near=lerp(220,60,night)*(1-rain*.7);
  /* thin mountain air: from the last couple of kilometres before the border you can see right across Norvale */
  const nv=FX.nv=smooth(-17600,-20400,bodyZ())*smooth(31500,30000,bodyX());if(nv){scene.fog.far=lerp(scene.fog.far,lerp(15500,9000,night)*(1-rain*.72),nv);scene.fog.near=lerp(scene.fog.near,lerp(500,250,night)*(1-rain*.8),nv);hemi.groundColor.lerp(cA.setRGB(.62,.66,.74),nv*smooth(.3,.6,amb));}
  FX.night.value=night;FX.rain.value=rain;
  const ang=(h-6)/12*Math.PI;
  const sd=new THREE.Vector3(Math.cos(ang)*.8,Math.sin(ang),-.45).normalize();
  /* the moon goes round as the real one does, by today's date: MOON.f 0 new, .25 half and growing, .5 full, .75 half and shrinking. New, it's up with the sun; full, it rises as the sun sets */
  MOON.f=((Date.now()/864e5-10962.76)/29.530589%1+1)%1;const ma=ang-MOON.f*2*Math.PI,md=new THREE.Vector3(Math.cos(ma)*.8,Math.sin(ma),-.45*Math.cos(MOON.f*2*Math.PI)+.14).normalize();
  const dark=smooth(-.05,-.22,sd.y),ml=MOON.l=(.5-.5*Math.cos(MOON.f*2*Math.PI))*smooth(-.02,.22,md.y)*(1-rain*.8);
  /* how light the night is depends on it: a full moon to ride by, or none and you'll want the torch */if(dark>0){hemi.intensity*=lerp(1,.74+.50*ml,dark);sun.intensity=lerp(sun.intensity,.02+.20*ml,dark);}
  const up=sd.y>-.05||md.y<.04?sd.y>-.05?sd:MOON.none:md;
  sun.position.copy(P.pos).addScaledVector(up,500);sun.target.position.copy(P.pos);
  skyU.sunD.value.copy(sd);skyU.moonD.value.copy(md);skyU.sunC.value.copy(sun.color);
  for(const m of bMats)m.emissiveIntensity=.08+night*1.1;
  for(const m of neonMats)m.emissiveIntensity=.5+night*.8;
  lampHeadMat.color.setRGB(1,.86,.62).multiplyScalar(.45+night*.75);
  return night;
}
