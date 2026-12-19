/* ---------- ground, hills ---------- */
const ground=new THREE.Mesh(new THREE.PlaneGeometry(14000,14000),new THREE.MeshLambertMaterial({color:0x2c4038}));
ground.rotation.x=-Math.PI/2;ground.position.set(1400,0,-1400);scene.add(ground);
{
  const hm=new THREE.MeshLambertMaterial({color:0x3a4a63,flatShading:true});
  for(let k=0;k<60;k++){
    const r=rr(160,420),x=rr(-1800,4600),z=rr(-5600,2800);
    if(distToRoad(x,z)<r*0.9+80)continue;
    const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),hm);
    m.position.set(x,-r*0.55,z);m.scale.y=rr(.35,.7);m.rotation.y=rr(0,6);scene.add(m);
  }
}

/* ---------- locations ---------- */
const LOCS=[
  {name:'Brannock',type:'town',u:0.015},
  {name:'Moorgate Services',type:'services',u:0.19},
  {name:'Kestrel Bay',type:'town',u:0.37},
  {name:'Hollin Services',type:'services',u:0.535},
  {name:'Fenmoor',type:'town',u:0.69},
  {name:'Larch Cross Services',type:'services',u:0.855}
];
for(const l of LOCS){
  l.s=l.u*L;const p=sampleAt(l.s);const rx=-p.tz,rz=p.tx;
  l.rx=rx;l.rz=rz;l.p=p;
  l.x=p.x-rx*26;l.z=p.z-rz*26;
}
const towns=LOCS.filter(l=>l.type==='town');
function limitAt(s){s=wrapS(s);for(const t of towns){if(Math.abs(wrapS(s-t.s+L/2)-L/2)<450)return 50;}const u=s/L;return(u<0.2||u>0.97)?120:90;}
const nearPad=(x,z,r)=>LOCS.some(l=>Math.hypot(l.x-x,l.z-z)<r);

/* ---------- side streets and shop plots ---------- */
const SIDES=[],DOORS=[],SHOPPLOTS=[];
const SIDE_HALF=5,SIDE_LEN=180;
for(const t of towns){
  const s0=t.s+150,q=sampleAt(s0),rx=-q.tz,rz=q.tx;
  const ax=q.x+rx*ROAD_HALF,az=q.z+rz*ROAD_HALF;
  const sd={ax,az,dx:rx,dz:rz,nx:-rz,nz:rx,len:SIDE_LEN,town:t};SIDES.push(sd);
  /* plots: [distance along street, side (+1 = left of the street when riding in), kind] */
  for(const[along,side,kind]of[[55,1,'cafe'],[115,-1,'games'],[60,-1,null],[120,1,null],[165,1,null],[165,-1,null]])
    SHOPPLOTS.push({sd,along,side,kind,town:t});
}
function distToSide(x,z){let m=1e9;for(const sd of SIDES){const px_=x-sd.ax,pz_=z-sd.az;const a=clamp(px_*sd.dx+pz_*sd.dz,0,sd.len);const d=Math.hypot(px_-sd.dx*a,pz_-sd.dz*a);if(d<m)m=d;}return m;}
const nearShop=(x,z,r)=>SHOPPLOTS.some(p=>{const c=plotCentre(p);return Math.hypot(c.x-x,c.z-z)<r;});
function plotCentre(p){const o=SIDE_HALF+10;return{x:p.sd.ax+p.sd.dx*p.along+p.sd.nx*p.side*o,z:p.sd.az+p.sd.dz*p.along+p.sd.nz*p.side*o};}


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
const BLDS=[];
function building(x,z,w,d,h,rot,shop){addRect(x,z,w/2,d/2,rot);addRoof(x,z,w/2,d/2,rot);
  const g=new THREE.BoxGeometry(w,h,d);g.translate(0,h/2,0);
  const uv=g.attributes.uv;
  for(let f=0;f<6;f++){
    const fw=f<2?d:w;
    for(let v=0;v<4;v++){const i=f*4+v;
      if(f===2||f===3){uv.setXY(i,0.02,0.02);}else uv.setXY(i,uv.getX(i)*fw/12,uv.getY(i)*h/12);}
  }
  const m=new THREE.Mesh(g,pick(bMats));m.position.set(x,0,z);m.rotation.y=rot;scene.add(m);
  BLDS.push({m,x,z,w,d,h,rot,shop});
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
function addShell(x,z,ox,oz,type,loc,name){SHELL_REQ.push({x,z,ox,oz,type,loc,name});}
const PUMPS=[];
const nearPump=(x,z,r)=>PUMPS.find(p=>Math.hypot(p.x-x,p.z-z)<r);
for(const l of LOCS){
  const yaw=Math.atan2(-l.p.tx,-l.p.tz);
  const pad=new THREE.Mesh(new THREE.CircleGeometry(22,40),new THREE.MeshLambertMaterial({color:0x34364a}));
  pad.rotation.x=-Math.PI/2;pad.position.set(l.x,0.015,l.z);scene.add(pad);
  const sign=signBoard(l.type==='town'?l.name.toUpperCase()+' DEPOT':l.name.toUpperCase(),l.type==='town'?'#ffb347':'#5fe3ff','#140e30',7,1.75,3.2,[-3.2,3.2]);
  sign.position.set(l.x+l.rx*6+l.p.tx*24,0,l.z+l.rz*6+l.p.tz*24);sign.rotation.y=Math.atan2(l.p.tx,l.p.tz);scene.add(sign);
  if(l.type==='town'){
    addShell(l.x-l.rx*31,l.z-l.rz*31,l.rx,l.rz,'depot',l,l.name+' Depot');
    building(l.x-l.rx*55,l.z-l.rz*55,24,30,12,yaw);
    for(let k=0;k<75;k++){
      const s=l.s+rr(-300,300),q=sampleAt(s),side=rnd()<.5?-1:1,off=side*rr(32,190);
      const x=q.x-q.tz*off,z=q.z+q.tx*off;const w=rr(14,28),d=rr(14,28);
      const cen=1-Math.abs(s-l.s)/300;const h=rr(10,30)+cen*rr(10,60);
      if(distToRoad(x,z)<Math.max(w,d)*.75+14||nearPad(x,z,46)||distToSide(x,z)<Math.max(w,d)*.75+8||nearShop(x,z,Math.max(w,d)*.75+14))continue;
      building(x,z,w,d,h,Math.atan2(-q.tx,-q.tz));
    }
    for(let k=0;k<3;k++){const s=l.s+rr(-200,200),q=sampleAt(s),off=(rnd()<.5?-1:1)*rr(16,24);const x=q.x-q.tz*off,z=q.z+q.tx*off;if(!nearPad(x,z,30)&&distToRoad(x,z)>12)billboard(x,z,Math.atan2(-q.tx,-q.tz)+(rnd()<.5?0:Math.PI));}
  } else {
    const can=new THREE.Group();
    const under=new THREE.MeshBasicMaterial({color:0xfff1d6});
    const roof=new THREE.Mesh(new THREE.BoxGeometry(20,1.2,13),new THREE.MeshLambertMaterial({color:0x2a7fa0}));roof.position.y=6.6;can.add(roof);
    const lightp=new THREE.Mesh(new THREE.BoxGeometry(18,.1,11),under);lightp.position.y=5.95;can.add(lightp);
    for(const a of[-8,8])for(const b of[-5,5]){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,6,.5),poleMat);p.position.set(a,3,b);can.add(p);}
    for(const a of[-4,4]){const pm=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.8,.8),new THREE.MeshLambertMaterial({color:0xd84a4a}));pm.position.set(a,.9,0);can.add(pm);}
    can.position.set(l.x,0,l.z);can.rotation.y=yaw;scene.add(can);
    {const co=Math.cos(yaw),si=Math.sin(yaw),W_=(a,b)=>[l.x+a*co+b*si,l.z-a*si+b*co];
     addRoof(l.x,l.z,10,6.5,yaw);
     for(const a of[-8,8])for(const b of[-5,5]){const[x,z]=W_(a,b);addRect(x,z,.3,.3,yaw);}
     for(const a of[-4,4]){const[x,z]=W_(a,0);addRect(x,z,.65,.45,yaw);PUMPS.push({x,z,loc:l});}}
    addShell(l.x-l.rx*31,l.z-l.rz*31,l.rx,l.rz,'cafe',l,l.name.replace(' Services','')+' Café');
  }
}
/* side street surface, markings and shops */
{
  const sm=new THREE.MeshLambertMaterial({color:0x2c2e3c,side:THREE.DoubleSide}),pv=new THREE.MeshLambertMaterial({color:0x4a4a5a});
  for(const sd of SIDES){
    const yaw=Math.atan2(-sd.dx,-sd.dz),cx=sd.ax+sd.dx*sd.len/2,cz=sd.az+sd.dz*sd.len/2;
    const rd=new THREE.Mesh(new THREE.PlaneGeometry(SIDE_HALF*2,sd.len),sm);rd.rotation.set(-Math.PI/2,0,yaw);rd.position.set(cx,.025,cz);scene.add(rd);
    for(const side of[-1,1]){const pw=new THREE.Mesh(new THREE.BoxGeometry(3,.15,sd.len),pv);pw.rotation.y=yaw;pw.position.set(cx+sd.nx*side*(SIDE_HALF+1.5),.075,cz+sd.nz*side*(SIDE_HALF+1.5));scene.add(pw);}
    for(let a=6;a<sd.len;a+=12){const dsh=new THREE.Mesh(new THREE.PlaneGeometry(.2,5),new THREE.MeshBasicMaterial({color:0xcfd0dc}));dsh.rotation.set(-Math.PI/2,0,yaw);dsh.position.set(sd.ax+sd.dx*a,.03,sd.az+sd.dz*a);scene.add(dsh);}
    const st=signBoard('HIGH STREET','#1b1230','#f3f3f3',2.6,.55,2.2,[0]);st.position.set(sd.ax+sd.dx*4+sd.nx*(SIDE_HALF+2.2),0,sd.az+sd.dz*4+sd.nz*(SIDE_HALF+2.2));st.rotation.y=Math.atan2(sd.nx,sd.nz);scene.add(st);addCirc(st.position.x,st.position.z,.2);
  }
  const shopName={cafe:t=>t.name+' Café',games:()=>'Pixel Pit Games'};
  for(const p of SHOPPLOTS){
    const c=plotCentre(p),face=p.sd.nx*p.side,facez=p.sd.nz*p.side;
    const yaw=Math.atan2(face,facez);
    if(!p.kind){building(c.x+face*6,c.z+facez*6,18,16,rr(10,26),yaw,true);continue;}
    addShell(c.x+face*2,c.z+facez*2,-face,-facez,p.kind,p.town,shopName[p.kind](p.town));
  }
}

/* ---------- trees & lamps (instanced) ---------- */
{
  const cone=new THREE.ConeGeometry(3.2,10,6);cone.translate(0,8,0);
  const trunk=new THREE.CylinderGeometry(.5,.6,3,5);trunk.translate(0,1.5,0);
  const ct=1400,cm=new THREE.InstancedMesh(cone,new THREE.MeshLambertMaterial({color:0x1f4a3a,flatShading:true}),ct);
  const tm=new THREE.InstancedMesh(trunk,new THREE.MeshLambertMaterial({color:0x3b2a22}),ct);
  const o=new THREE.Object3D();let n=0;
  for(let k=0;k<6000&&n<ct;k++){
    let x,z;
    if(rnd()<.7){const s=rr(0,L),q=sampleAt(s),off=(rnd()<.5?-1:1)*rr(16,140);x=q.x-q.tz*off;z=q.z+q.tx*off;}
    else{x=rr(-900,3600);z=rr(-4400,1800);}
    if(distToRoad(x,z)<15||nearPad(x,z,60)||distToSide(x,z)<14||nearShop(x,z,24))continue;
    if(towns.some(t=>Math.hypot(t.x-x,t.z-z)<170)&&rnd()<.85)continue;
    const sc=rr(.7,1.6);o.position.set(x,0,z);o.scale.set(sc,sc*rr(.8,1.3),sc);o.rotation.y=rr(0,6);o.updateMatrix();
    cm.setMatrixAt(n,o.matrix);tm.setMatrixAt(n,o.matrix);n++;addCirc(x,z,.9*sc);
  }
  cm.count=tm.count=n;scene.add(cm,tm);
}
const lampHeadMat=new THREE.MeshBasicMaterial({color:0xffe2a8});
{
  const pole=new THREE.CylinderGeometry(.18,.22,10,5);pole.translate(0,5,0);
  const head=new THREE.BoxGeometry(2.4,.35,.7);head.translate(0,10,0);
  const spots=[];
  for(let s=0;s<L;s+=55){
    const u=s/L;const nearTown=towns.some(t=>Math.abs(wrapS(s-t.s+L/2)-L/2)<420);
    if(!(u<0.2||nearTown))continue;
    for(const side of[-1,1])spots.push([s,side]);
  }
  const pm=new THREE.InstancedMesh(pole,poleMat,spots.length),hm=new THREE.InstancedMesh(head,lampHeadMat,spots.length);
  const o=new THREE.Object3D();
  spots.forEach(([s,side],k)=>{const q=sampleAt(s),off=side*10.5;o.position.set(q.x-q.tz*off,0,q.z+q.tx*off);addCirc(q.x-q.tz*off,q.z+q.tx*off,.3);o.rotation.set(0,Math.atan2(-q.tx,-q.tz)+(side<0?Math.PI/2:-Math.PI/2),0);o.updateMatrix();pm.setMatrixAt(k,o.matrix);
    o.position.set(q.x-q.tz*(off-side*1.1),0,q.z+q.tx*(off-side*1.1));o.updateMatrix();hm.setMatrixAt(k,o.matrix);});
  scene.add(pm,hm);
}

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
{
  const step=10;let prev=limitAt(0);
  for(let s=step;s<=L;s+=step){const cur=limitAt(s);if(cur!==prev){
    const q=sampleAt(s);
    for(const[side,val]of[[-1,cur],[1,prev]]){const off=side*11.5;const g=new THREE.Group();const fx=q.tx*side,fz=q.tz*side;
      const pole=new THREE.Mesh(new THREE.BoxGeometry(.12,2.4,.12),poleMat);pole.position.y=1.2;g.add(pole);
      const sg=limitSprite(val);sg.position.y=3.3;sg.rotation.y=Math.atan2(fx,fz);g.add(sg);g.position.set(q.x-q.tz*off,0,q.z+q.tx*off);scene.add(g);addCirc(q.x-q.tz*off,q.z+q.tx*off,.2);}
    prev=cur;}}
}
const cams=[];
{
  const camMat=new THREE.MeshLambertMaterial({color:0xf5c542,emissive:0x3a2a00});
  for(const t of towns)for(const d of[-260,260]){const s=wrapS(t.s+d),q=sampleAt(s);
    for(const side of[-1,1]){const off=side*11;const g=new THREE.Group();
      const pole=new THREE.Mesh(new THREE.BoxGeometry(.25,3.2,.25),poleMat);pole.position.y=1.6;g.add(pole);
      const box=new THREE.Mesh(new THREE.BoxGeometry(.8,1,.9),camMat);box.position.y=3.6;g.add(box);
      g.position.set(q.x-q.tz*off,0,q.z+q.tx*off);g.rotation.y=Math.atan2(-q.tx,-q.tz);scene.add(g);addCirc(q.x-q.tz*off,q.z+q.tx*off,.3);}
    cams.push({s,last:null});}
}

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
  scene.fog.far=lerp(1300,650,night)*(1-rain*.45);scene.fog.near=lerp(180,80,night);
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
