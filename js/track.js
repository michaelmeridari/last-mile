/* ---------- Wethercote Park as you see it: circuit, grandstand, paddock, cars, board and tannoy ---------- */
const BARR=9.6,GATE_U=[57,69];              /* barrier this far either side of the middle; the gate is on the front straight */
const TRKG=new THREE.Group();TRKG.position.set(TRK.x,TRK.base,TRK.z);scene.add(TRKG);
const STAND={u:25,v0:-100.5,rows:9,rise:.42,deep:1.05};
const standH=v=>{const k=Math.floor((STAND.v0-v)/STAND.deep);return k<0?0:.3+Math.min(k,STAND.rows-1)*STAND.rise;};
{
  const p=new GB(),CON=new THREE.Color(.55,.54,.52),R=mulberry(77);
  /* paving between the car park and the front straight, and a rail along it */
  p.box(-108,-.3,-146,112,.012,-95.6,new THREE.Color(.44,.44,.43));for(const x of[-54,54])p.box(x-.07,.012,-146,x+.07,.02,-112,0xe8e4d8);
  /* grandstand: terraces, coloured seats in four blocks, back wall and a roof on posts */
  const{u,v0,rows,rise,deep}=STAND,vb=v0-rows*deep;
  for(let k=0;k<rows;k++){const y=.3+k*rise,z=v0-k*deep;p.box(-u,0,z-deep,u,y,z,CON,true);const c=k%2?0x2f5f9a:0xc4282a;
    for(const[a,b]of[[-u+.4,-13],[-11.4,-.8],[.8,11.4],[13,u-.4]])for(let x=a;x<b-.3;x+=.58){p.box(x+.04,y+.36,z-deep+.18,x+.50,y+.41,z-deep+.58,c,true);p.box(x+.04,y+.41,z-deep+.12,x+.50,y+.78,z-deep+.18,c,true);}
    for(const x of[-12.2,0,12.2])p.box(x-.75,y+.001,z-deep,x+.75,y+.006,z-deep+.06,0xe8b23a);}
  p.box(-u,0,vb-.3,u,7.2,vb,0x3a4452);for(const s of[-1,1]){p.box(s*u-.12,0,vb,s*u+.12,1.2,v0,0x3a4452,true);p.quad([s*(u+.06),1.2,v0],[s*(u+.06),1.2,vb],[s*(u+.06),5.2,vb],[s*(u+.06),1.6,v0],0x4a5564);p.quad([s*(u+.06),1.6,v0],[s*(u+.06),5.2,vb],[s*(u+.06),1.2,vb],[s*(u+.06),1.2,v0],0x4a5564);}
  for(const x of[-u+.3,-u/3,u/3,u-.3]){p.tube([x,0,vb+.2],[x,8.6,vb+.2],.14,.14,8,0x8a9096);p.tube([x,6.2,vb+.2],[x,9.3,v0-1.5],.07,.07,6,0x8a9096);}
  p.quad([-u-.8,8.5,vb-1],[u+.8,8.5,vb-1],[u+.8,9.6,v0+1.2],[-u-.8,9.6,v0+1.2],0xb8bcc0);p.quad([-u-.8,8.42,v0*0+vb-1],[-u-.8,9.52,v0+1.2],[u+.8,9.52,v0+1.2],[u+.8,8.42,vb-1],0x7a8088);p.box(-u-.8,9.2,v0+1.15,u+.8,9.75,v0+1.3,0xc4282a);
  /* gantry over the line */
  for(const z of[-95.2,-74.8]){p.tube([1,0,z],[1,6.4,z],.085,.075,8,0x8a9096);}p.box(.7,5.9,-95.2,1.3,6.9,-74.8,0x2a2c33);
  /* floodlight masts */
  for(const[x,z]of[[-120,-60],[112,-52],[150,90],[-20,70],[-130,60],[-30,-60]]){p.tube([x,0,z],[x,15,z],.2,.12,7,0x8a9096);p.box(x-1.6,14.6,z-.2,x+1.6,15.8,z+.2,0x2a2c33);addCirc(TRK.x+x,TRK.z+z,.3);}
  /* marshals' posts and a paddock with a race transporter */
  for(const[x,z]of[[150,-82],[196,20],[74,76],[-90,140],[-198,0]]){p.box(x-1,0,z-1,x+1,2.2,z+1,0xe87a2a);p.box(x-1.2,2.2,z-1.2,x+1.2,2.35,z+1.2,0xf0ece2);addRect(TRK.x+x,TRK.z+z,1,1,0);}
  const m=new THREE.Mesh(p.build(),furnMat);m.castShadow=m.receiveShadow=true;TRKG.add(m);
  const lit=new GB();for(const[x,z]of[[-120,-60],[112,-52],[150,90],[-20,70],[-130,60],[-30,-60]])for(let k=0;k<4;k++)for(const s of[-1,1])lit.box(x-1.5+k*.78,14.75,z+s*.21-.01,x-.86+k*.78,15.65,z+s*.21+.01,0xfff4d8);
  TRKG.add(new THREE.Mesh(lit.build(),new THREE.MeshBasicMaterial({vertexColors:true})));
  addRoof(TRK.x,TRK.z+(v0+vb)/2,u+.8,(v0-vb)/2+1,0);addRect(TRK.x,TRK.z+vb-.15,u,.2,0);for(const s of[-1,1])addRect(TRK.x+s*u,TRK.z+(v0+vb)/2,.15,(v0-vb)/2,0);
  const bk=signBoard('WETHERCOTE PARK','#ffd84a','#1a2230',22,3.2,0,[]);bk.position.set(0,3.2,vb-.38);bk.rotation.y=Math.PI;TRKG.add(bk);
  const way=signBoard('WETHERCOTE PARK','#ffd84a','#1a2230',6.5,1.4,2.4,[-2.8,2.8]);const j=ROADS.find(r=>r.name==='Wethercote Park Road');if(j){const q=j.pts[2];way.position.set(q.x-q.tz*7,groundH(q.x-q.tz*7,q.z+q.tx*7),q.z+q.tx*7);way.rotation.y=Math.atan2(-q.tx,-q.tz)+.5;scene.add(way);addCirc(way.position.x,way.position.z,.4);}
}
/* white crash barrier both sides, tyre walls on the outside of the bends, and boards along the front straight */
{const p=new GB(),n=Math.round(CLEN/4);
 const rail=(lat,skip)=>{for(let i=0;i<n;i++){const a=trackPt(i*CLEN/n,lat),b=trackPt((i+1)*CLEN/n,lat);if(skip&&skip((a.x+b.x)/2-TRK.x,(a.z+b.z)/2-TRK.z))continue;const A=[a.x-TRK.x,0,a.z-TRK.z],B=[b.x-TRK.x,0,b.z-TRK.z],H=(P_,y)=>[P_[0],y,P_[2]],c=0xe6e6e2,s=lat<0?-1:1;
    for(const[y0,y1]of[[.42,.60],[.68,.86]]){p.quad(H(A,y0),H(B,y0),H(B,y1),H(A,y1),c);p.quad(H(B,y0),H(A,y0),H(A,y1),H(B,y1),c);}p.at(A[0],0,A[2],a.yaw);p.box(-.05,0,-.05,.05,.9,.05,0x868c92);p.m=null;}};
 rail(-BARR,(u,v)=>v<-90&&u>GATE_U[0]&&u<GATE_U[1]);rail(BARR);
 const tyre=(x,z,c)=>{for(let k=0;k<3;k++)p.tube([x,k*.27,z],[x,k*.27+.25,z],.32,.32,10,k===1?c:0x1c1d20,true);};
 for(let q=0;q<CLEN;q+=.68){const a=trackPt(q-10,0),b=trackPt(q+10,0);let t=b.yaw-a.yaw;t=Math.atan2(Math.sin(t),Math.cos(t));if(Math.abs(t)<.32)continue;const o=trackPt(q,(t<0?-1:1)*(BARR-.55));tyre(o.x-TRK.x,o.z-TRK.z,Math.floor(q/4)%2?0xe6e6e2:0xc4282a);}
 const m=new THREE.Mesh(p.build(),furnMat);m.castShadow=true;TRKG.add(m);
 [['PIXEL PIT','#120c26','#ff5fa8'],['LAST MILE','#e8812a','#1b1230'],['KESTREL BAY FM','#1f8f8a','#ffffff'],['THE LANTERN HOTEL','#1f4a44','#ffd98a'],['HOLLIN FREIGHT','#b03a2a','#efe8d8'],['NORTHWAY','#e9e9e6','#2c5f8a'],['PADDOCK CAFÉ','#c8643c','#fff3d8']].forEach(([s,bg,c],k)=>{
   const q=new THREE.Mesh(new THREE.PlaneGeometry(13,1.05),new THREE.MeshLambertMaterial({map:canTex(1024,84,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=c;g.font='italic 900 62px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,w/2,h/2+4);})}));q.position.set(-88+k*26,.72,-85+BARR+.25);q.rotation.y=Math.PI;TRKG.add(q);const b=q.clone();b.material=new THREE.MeshLambertMaterial({color:0x55585c});b.rotation.y=0;b.position.z+=.03;TRKG.add(b);});}
/* start line and grid boxes painted on the tarmac */
{const g=new GB(),W1=new THREE.Color(.88,.88,.85),K=new THREE.Color(.08,.08,.09);const sp=(q0,q1,l0,l1,c)=>{const a=trackPt(q0,l0),b=trackPt(q0,l1),d=trackPt(q1,l1),e=trackPt(q1,l0),f=o=>[o.x-TRK.x,.055,o.z-TRK.z];g.quad(f(a),f(b),f(d),f(e),c);g.quad(f(b),f(a),f(e),f(d),c);};
 for(let i=0;i<20;i++)for(let j=0;j<3;j++)sp(j*.5,j*.5+.5,-5+i*.5,-4.5+i*.5,(i+j)%2?W1:K);
 for(let k=0;k<7;k++){const l=k%2?2.1:-2.1,q=-7-k*5.5+2.5;sp(q-.12,q,l-1.2,l+1.2,W1);for(const s of[-1,1])sp(q-1.6,q,l+s*1.2-.06,l+s*1.2+.06,W1);}
 const m=new THREE.Mesh(g.build(),new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-40}));m.receiveShadow=true;TRKG.add(m);}
/* floodlit after dark: pools of light round the lap, over the paddock and on the stand */
const floodMat=poolMat.clone();floodMat.color.setHex(0xdfe8ff);
{const L=[];for(let q=0;q<CLEN;q+=26){const a=trackPt(q,0);L.push([a.x-TRK.x,.13,a.z-TRK.z,a.yaw,34,44]);}for(const x of[-80,-30,20,75])for(const z of[-104,-132,-165])L.push([x,.11,z,0,60,44]);
 const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),floodMat,L.length),o=new THREE.Object3D();im.frustumCulled=false;im.renderOrder=2;L.forEach(([x,y,z,r,w,d],i)=>{o.position.set(x,y,z);o.rotation.y=r;o.scale.set(w,1,d);o.updateMatrix();im.setMatrixAt(i,o.matrix);});TRKG.add(im);POOLS.add(im);}
/* the crowd, and the seats they've left for you */
const STANDSEATS=[];
{const L=[],r=mulberry(4711);for(let k=0;k<STAND.rows;k++)for(const[a,b]of[[-24.6,-13],[-11.4,-.8],[.8,11.4],[13,24.6]])for(let x=a;x<b-.3;x+=.58)if(!(r()<.30))STANDSEATS.push([x+.27,.3+k*STAND.rise-.04,STAND.v0-k*STAND.deep-.62]);else L.push(look(r,{x:x+.27,y:.3+k*STAND.rise-.06,z:STAND.v0-k*STAND.deep-.62,yaw:Math.PI,pose:r()<.2?11:10}));
 for(let k=0;k<11;k++)L.push(look(r,{x:-48+r()*98,y:.04,z:-96.7-r()*.8,yaw:Math.PI+(r()-.5)*.6,pose:r()<.4?3:0}));
 TRKG.userData.crowd=new THREE.Group();standing(L,TRKG.userData.crowd,false,true);TRKG.add(TRKG.userData.crowd);}

/* visitors' cars in the car park, a few stamped out of each kind */
{const r=mulberry(99),by={},o=new THREE.Object3D();for(const s of[-1,1])for(let k=0;k<50;k++){const q=k*2.7+1.35;if(q>138||r()>.42||s>0&&Math.abs(q-70)<9)continue;const n=['hatch','saloon','suv','estate'][Math.floor(r()*4)];(by[n]=by[n]||[]).push([-70+q,-165-s*17.4,s>0?0:Math.PI]);addRect(TRK.x-70+q,TRK.z-165-s*17.4,.95,2.25,0);}
 const col={hatch:0x7c1f22,saloon:0x35597a,suv:0x4a4e54,estate:0xc7c2b2};for(const n in by){const c=carParts(n),T=CAR_TYPES[n],L=by[n],im=(g,m,y,z)=>{const q=new THREE.InstancedMesh(g,m,L.length);L.forEach(([x,v,a],i)=>{o.position.set(x,.05,v);o.rotation.set(0,a,0);o.updateMatrix();const M=o.matrix.clone();if(y)M.multiply(new THREE.Matrix4().makeTranslation(0,y,z));q.setMatrixAt(i,M);});q.castShadow=true;q.frustumCulled=false;TRKG.add(q);};
   im(c.body,paintMat(col[n]));for(const s of c.body.pl){const g=plateGeo(false);g.applyMatrix4(s);im(g,PLATEM[0].material);}im(c.tg,new THREE.MeshLambertMaterial({color:0x6a1414}));for(const z of T.ax)im(axle(T.r,T.wid/2-.075,.22).geometry,wheelMat,T.r,z);}}
/* ---- the gate and the starting lights ---- */
const gateArm=new THREE.Group();{const p=new GB();for(let k=0;k<6;k++)p.box(k*2,.86,-.05,k*2+2,1.0,.05,k%2?0xe6e6e2:0xc4282a);gateArm.add(new THREE.Mesh(p.build(),furnMat));const q=new GB();q.box(-.5,0,-.2,-.05,1.15,.2,0xe8b23a);const o=new THREE.Mesh(q.build(),furnMat);o.position.set(GATE_U[0],0,-85-BARR);TRKG.add(o);gateArm.position.set(GATE_U[0],0,-85-BARR);TRKG.add(gateArm);}
const RLAMPS=[];for(let k=0;k<5;k++)for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.CircleGeometry(.36,18),new THREE.MeshBasicMaterial({color:0x2a0806}));m.position.set(1+s*.32,6.4,-88.4+k*1.7);m.rotation.y=s*Math.PI/2;TRKG.add(m);RLAMPS.push([m,k]);}
/* the board across the track, seen from the stand and (its back) from the infield */
{const f=new GB();for(const x of[-5.5,5.5])f.box(x-.15,0,-.15,x+.15,9.2,.15,0x55585c);f.box(-7.3,2.5,-.12,7.3,9.9,.0,0x101114);const o=new THREE.Mesh(f.build(),furnMat),s=new THREE.Mesh(new THREE.PlaneGeometry(14.2,7.1),new THREE.MeshBasicMaterial({map:RB_T}));s.position.set(0,6.2,-.14);s.rotation.y=Math.PI;const g=new THREE.Group();g.add(o,s);g.position.set(-20,0,-63);TRKG.add(g);addRect(TRK.x-20,TRK.z-63,6,.3,0);}

/* ---- the cars ---- */
const RCARS=RACERS.map(([name,col],n)=>{const c=carParts('sports'),T=CAR_TYPES.sports,g=new THREE.Group(),v={g,axles:[],lat:0,yaw:0,n};
  g.add(new THREE.Mesh(c.body,paintMat(col)),new THREE.Mesh(c.hg,headM),new THREE.Mesh(c.tg,tailM));for(const z of T.ax){const a=axle(T.r,T.wid/2-.075,.24);a.position.set(0,T.r,z);g.add(a);v.axles.push(a);}
  const t=canTex(128,128,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='#fff';q.beginPath();q.arc(64,64,60,0,7);q.fill();q.fillStyle='#111';q.font='900 86px Rubik, sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(n+1,64,70);}),M=new THREE.MeshLambertMaterial({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}),pl=(s,x,y,z,rx,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),M);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');g.add(m);};
  pl(.62,0,1.245,.36,-Math.PI/2,0);for(const s of[-1,1])pl(.5,s*.957,.56,.05,0,s*Math.PI/2);
  const w=new GB(),D=new THREE.Color(.1,.1,.11);w.box(-.8,1.28,1.86,.8,1.32,2.22,n===5?0xc4282a:0x15161a,true);for(const s of[-1,1])w.box(s*.7-.02,.86,1.95,s*.7+.02,1.30,2.12,D);{const L=[[-1.98,.608],[-1.7,.722],[-1.1,.822],[-.74,.836]];for(let i=1;i<L.length;i++)w.quad([-.07,L[i][1],L[i][0]],[.07,L[i][1],L[i][0]],[.07,L[i-1][1],L[i-1][0]],[-.07,L[i-1][1],L[i-1][0]],0xf4f1e6);}   /* the stripe lies on the bonnet */w.box(-.06,1.20,.0,.06,1.225,1.2,0xf4f1e6);g.add(new THREE.Mesh(w.build(),furnMat));
  g.visible=false;g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);return v;});
const _rs=[];
function placeCars(R,t,dt){
  const on=new Set(R?R.cars.map(c=>c.n):[]);for(const v of RCARS)v.g.visible=on.has(v.n);if(!R)return;
  _rs.length=0;for(const c of R.cars)_rs.push({c,q:c.q(t),v:RCARS[c.n]});_rs.sort((a,b)=>b.q-a.q);
  for(let i=0;i<_rs.length;i++){const o=_rs[i],a=trackPt(o.q-14,0),b=trackPt(o.q+22,0);let bend=b.yaw-a.yaw;bend=Math.atan2(Math.sin(bend),Math.cos(bend));
    /* keep to the inside of the bends, and pull out for anyone just ahead */
    let want=t<.5?o.c.latP:lerp(o.c.latP,clamp(-bend*6,-3,3)+Math.sin(t*.4+o.c.wob)*.7,smooth(.5,5,t));
    if(t>=.5)for(let k=0;k<i;k++){const e=_rs[k];if(e.q-o.q<9&&Math.abs(e.want-want)<2.3)want=e.want+(e.want>0?-2.5:2.5);}o.want=clamp(want,-4.6,4.6);
    const v=o.v,jump=Math.abs(v.lat-o.want)>8||t<0;v.lat=jump?o.want:lerp(v.lat,o.want,1-Math.exp(-dt*2.2));
    const p=trackPt(o.q,v.lat),dq=dt>0&&v.q!==undefined?clamp((o.q-v.q)/dt,0,70):0,sl=dt>0&&!jump&&v.pl!==undefined?clamp((v.lat-v.pl)/dt/Math.max(8,dq),-.2,.2):0;v.q=o.q;v.pl=v.lat;v.sp=lerp(v.sp||0,dq,.2);
    v.g.position.set(p.x,p.y,p.z);v.sl=lerp(v.sl||0,sl,.15);v.g.rotation.set(0,p.yaw-v.sl,clamp(-bend*v.sp*.0016,-.05,.05));v.axles.forEach((a,i)=>rollAxle(a,dq*dt/.33,i?0:clamp(bend*.14,-.3,.3)));}
}

/* ---- staying the right side of the barriers ---- */
const TSIDE={bike:null,foot:null};
const gateOpen=()=>!!hired();
function trackHold(kind,x,z,r){
  const dx=x-TRK.x,dz=z-TRK.z;if(dx*dx+dz*dz>260*260){TSIDE[kind]=null;return null;}
  /* the bike doesn't do stairs */
  if(kind==='bike'){const vb=STAND.v0-STAND.rows*STAND.deep;if(Math.abs(dx)<STAND.u+r&&dz<STAND.v0+r&&dz>vb-1){const a=STAND.v0+r-dz,b=STAND.u+r-Math.abs(dx);return a<b?{x,z:TRK.z+STAND.v0+r}:{x:TRK.x+Math.sign(dx)*(STAND.u+r),z};}}
  const a=trackAt(x,z),inn=Math.abs(a.lat)<BARR&&a.d<BARR+.01,p=TSIDE[kind],side=inn?'in':a.lat<0?'out':'mid',far=!p||Math.hypot(p.x-x,p.z-z)>9;
  const atGate=dz<-85&&dx>GATE_U[0]&&dx<GATE_U[1];
  const lim=(l)=>{const k=trackPt(a.q,l);return{x:k.x,z:k.z};};let to=null;
  const was=far?side:p.side;
  if(was==='in'){if(Math.abs(a.lat)>BARR-r||a.d>BARR-r)if(!(atGate&&a.lat<0))to=lim(Math.sign(a.lat)*(BARR-r));}
  else if(side==='in'||a.d<BARR+r){if(!(atGate&&was==='out'&&gateOpen()))to=lim((was==='mid'?1:-1)*(BARR+r));}
  const nx=to?to.x:x,nz=to?to.z:z;TSIDE[kind]={x:nx,z:nz,side:to?was:side};return to;}
{const d0=deckAt;deckAt=(x,z,y)=>{const u=x-TRK.x,v=z-TRK.z;if(P.foot&&Math.abs(u)<STAND.u&&v<STAND.v0&&v>STAND.v0-STAND.rows*STAND.deep)return TRK.base+standH(v);if(Math.abs(u)<112&&v>-146&&v<-95.6)return TRK.base+.015;return d0?d0(x,z,y):null;};}

/* ---- the board ---- */
let rbT=0;
function drawBoard(){const g=RB_C.getContext('2d'),N=trackNow(),t=N.t;g.fillStyle='#07090f';g.fillRect(0,0,1024,512);g.textBaseline='middle';
  const F=(z,i)=>g.font=(i?'italic ':'')+'900 '+z+'px Rubik, sans-serif',head=(a,b,c)=>{g.fillStyle='#1a2230';g.fillRect(0,0,1024,84);F(48,1);g.fillStyle='#ffd84a';g.textAlign='left';g.fillText(a,30,46);g.fillStyle=c||'#fff';g.textAlign='right';g.fillText(b,994,46);},row=(i,n,a,b,k)=>{const y=126+i*66;g.fillStyle=i%2?'#0d111b':'#121826';g.fillRect(0,y-32,1024,64);g.fillStyle=RACERS[n][2];g.fillRect(24,y-24,54,48);g.fillStyle='#111';F(36);g.textAlign='center';g.fillText(k||n+1,51,y+2);g.fillStyle='#fff';g.textAlign='left';F(42);g.fillText(a,104,y+2);g.fillStyle='#ffb347';g.textAlign='right';g.fillText(b,994,y+2);};
  if(N.h){const h=N.h,L=t<0?[]:rivals(h,t).map(o=>({...o}));const r=HIRE.run;if(r&&r.stamp===h.stamp)L.push({name:COOP.name||'You',q:r.q,fin:r.fin});L.sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||b.q-a.q);
    head(h.kind==='solo'?'TIME TRIAL':h.kind==='cars'?'CHALLENGE RACE':'HEAD TO HEAD',h.t0?t<0?'ON THE GRID':lapTxt(Math.max(0,t)):'TRACK HIRED');
    if(!L.length){F(60,1);g.fillStyle='#fff';g.textAlign='center';g.fillText(h.by.toUpperCase()+' HAS THE TRACK',512,230);F(38);g.fillStyle='#9aa4b8';g.fillText(h.t0?'Watch the lights':'Waiting for riders on the grid',512,310);}
    L.slice(0,6).forEach((o,i)=>{const n=RACERS.findIndex(q=>q[0]===o.name);row(i,n<0?2:n,o.name,o.fin?lapTxt(o.fin):'Lap '+clamp(Math.floor(o.q/CLEN)+1,1,LAPS),i+1);});}
  else{const R=N.race;if(t<0){head('NEXT RACE',t<-8?'BETS CLOSE '+Math.ceil(-t)+'s':'STARTING','#7cf2a0');R.cars.slice().sort((a,b)=>a.odds-b.odds).forEach((c,i)=>row(i,c.n,RACERS[c.n][0],'£10 pays £'+Math.round(c.odds*10)));}
    else{const L=R.cars.map(c=>({c,q:c.q(t)})).sort((a,b)=>(t>a.c.fin||t>b.c.fin)?a.c.fin-b.c.fin:b.q-a.q),done=t>R.order[0].fin;head(done?'RESULT':'LAP '+clamp(Math.floor(L[0].q/CLEN)+1,1,LAPS)+' OF '+LAPS,done?RACERS[R.order[0].n][0].toUpperCase()+' WINS':lapTxt(t));
      L.forEach((o,i)=>row(i,o.c.n,RACERS[o.c.n][0],t>o.c.fin?lapTxt(o.c.fin):i?'+'+((L[0].q-o.q)/36).toFixed(1):'Leader'));}}
  RB_T.needsUpdate=true;}

/* ---- every frame ---- */
const TRKS={seen:-9,crowd:null,eng:[],said:'',lastT:-99};
function tannoy(k){sayAt(k,TRK.x-20,TRK.base+8,TRK.z-70,2.6);}
function updateTrack(dt,live){
  if(live){settleBets();updateHire(dt);}
  const d=Math.hypot(bodyX()-TRK.x,bodyZ()-TRK.z),near=d<1100;TRKG.visible=d<2300;TRKG.userData.crowd.visible=d<520;
  if(!near){for(const v of RCARS)v.g.visible=false;for(const e of TRKS.eng)if(e)e.g.gain.value=0;if(TRKS.crowd)TRKS.crowd.g.gain.value=0;return;}
  const N=trackNow(),t=N.t;placeCars(N.race,Math.max(t,-1),dt);
  floodMat.opacity=FX.night.value*.30;
  gateArm.rotation.z=lerp(gateArm.rotation.z,gateOpen()||TSIDE.bike&&TSIDE.bike.side==='in'?1.35:0,Math.min(1,dt*3));
  /* five reds, one a second, then out */
  for(const[m,k]of RLAMPS)m.material.color.setHex(t<0&&t>-5+k*.9?0xff2a1a:0x2a0806);
  const pt=TRKS.lastT;TRKS.lastT=t;const cross=a=>pt<a&&t>=a&&t-pt<1;
  if(live){for(let k=0;k<5;k++)if(cross(-5+k*.9))sfxAt('race-beep',1.3,TRK.x,TRK.base+6,TRK.z-85);
    if(cross(0)){if(HIRE.run&&N.h)sfx('race-beep',.8);if(!N.h)tannoy('tannoy-off');}
    if(!N.h){if(cross(-55))tannoy('tannoy-bets');const R=N.race,ld=R.order[0];if(pt>0&&t>0&&t-pt<1&&R.cars.some(c=>c.q(pt)<CLEN*2&&c.q(t)>=CLEN*2)&&TRKS.said!=='l'+R.id){TRKS.said='l'+R.id;tannoy('tannoy-last');}
      if(cross(ld.fin)){sfxAt('race-cheer',2.2,TRK.x,TRK.base+4,TRK.z-104);AMB.later.push([1.6,()=>tannoy('tannoy-win-'+ld.n)]);}}
    /* on the circuit when the show starts: marshals walk you off */
    if(!N.h&&t>-4&&t<N.race.end)for(const k of['bike','foot'])if(TSIDE[k]&&TSIDE[k].side==='in'&&(k==='foot'?P.foot:true)){const x=TRK.x+63,z=TRK.z-101;TSIDE[k]=null;if(k==='bike'){P.pos.set(x,TRK.base+.04,z);P.v=0;P.yaw=0;}else{FT.x=x;FT.z=z+2;}note('Wethercote Park','The marshals have moved you off the circuit. The cars are coming out');}
    /* cars are solid */
    if(N.race&&t>0)for(const v of RCARS)if(v.g.visible){const q=v.g.position,o=P.foot?FT:P.pos,ax=o.x-q.x,az=o.z-q.z;if(ax*ax+az*az>16||P.foot)continue;const fx=-Math.sin(v.g.rotation.y),fz=-Math.cos(v.g.rotation.y),al=ax*fx+az*fz,la=ax*-fz+az*fx;if(Math.abs(al)<2.9&&Math.abs(la)<1.4){const s=la<0?-1:1;P.pos.x+=-fz*s*(1.45-Math.abs(la));P.pos.z+=fx*s*(1.45-Math.abs(la));if(P.crashT<=0){P.crashT=.8;P.v*=.82;P.shake=.5;sfx('crash',.45);bikeHurt(3);}}}}
  if((rbT-=dt)<0){rbT=.25;if(d<420)drawBoard();}
  /* sound: the nearest four engines and the crowd */
  if(audio&&audio.L){const at=audio.ac.currentTime,L=RCARS.filter(v=>v.g.visible).map(v=>[Math.hypot(v.g.position.x-bodyX(),v.g.position.z-bodyZ()),v]).sort((a,b)=>a[0]-b[0]);
    for(let i=0;i<4;i++){const e=TRKS.eng[i]||(TRKS.eng[i]=ambLoop('race-engine',true));if(!e)break;const o=L[i];if(!o||!live||o[0]>500||t<-6){e.g.gain.setTargetAtTime(0,at,.15);continue;}const v=o[1],q=v.g.position;setPos(e.pan,q.x,q.y+.6,q.z);e.g.gain.setTargetAtTime(.25+.65*clamp((v.sp||0)/40,0,1),at,.12);
      const gear=(v.sp||0)/11;e.src.playbackRate.setTargetAtTime(.62+.10*Math.floor(gear)+.42*(gear%1)+v.n*.012,at,.06);e.f.frequency.setTargetAtTime(P.inside?900:12000,at,.2);}
    const c=TRKS.crowd||(TRKS.crowd=ambLoop('race-crowd',true));if(c){setPos(c.pan,TRK.x,TRK.base+3,TRK.z-104);c.g.gain.setTargetAtTime(live&&d<400?.8:0,at,.3);c.f.frequency.setTargetAtTime(P.inside?800:14000,at,.2);}}
}
function trackPrompt(sp){return sp==='bets'?'E: Place a bet':sp==='hire'?'E: Hire the track':'';}
function trackUse(sp){sp==='bets'?betMenu():sp==='hire'&&hireMenu();}
/* a word from Maud once you've found your feet */
function trackTip(){tell('dispatch',['Got an hour to kill? There\'s a racetrack at Wethercote Park. Watch the cars, have a flutter, or hire it and have a go yourself.'],[['Put it on my GPS',()=>{MSG.way=TRKLOC;tell('dispatch',['Done. The betting desk and track hire are in the race office, left of the grandstand.']);},'trk'],['Maybe later',null,'trk']]);}
