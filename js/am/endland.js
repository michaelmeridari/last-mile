/* ---------- where a road simply stops ----------
   Most of them end at something. These few don't, so there's somewhere to arrive: a round of paving with a rail and two benches at either end of the promenade, a place to
   turn on a lane, a bench at the end of a path. Found with tools/check/paths.cjs. Like the rest areas it comes after every plot, throws no dice and only adds to PADS.
     RENDS   {name, x,z: near which of its ends, k:'prom' | 'turn' | 'bench', land, look: [x,z] what the bench looks at (left out: the way you were going)} */
const RENDS=[{name:'Kestrel Promenade',x:23900,z:-4000,k:'prom'},{name:'Kestrel Promenade',x:26300,z:-3900,k:'prom'},{name:'Driftwood Lane',x:26140,z:1505,k:'turn'},
  {name:'Lighthouse Lane',x:36047,z:-3046,k:'turn',land:'dalmalio'},{name:'Lakeside Walk',x:67205,z:-43300,k:'bench',land:'yunhai',look:[67300,-43262]},{name:'Keyhole Trail',x:45600,z:-28560,k:'bench',land:'altanuur',look:[45630,-28630]}];
for(const E of RENDS){let b=null;for(const r of ROADS)if(r.name===E.name)for(const e of[0,1]){const p=r.pts[e?r.n-1:0],d=Math.hypot(p.x-E.x,p.z-E.z);if(d<60&&(!b||d<b.d))b={r,e,p,d};}if(!b)continue;
  const s=b.e?1:-1;Object.assign(E,{ok:true,r:b.r,e:b.e,hx:b.p.tx*s,hz:b.p.tz*s,ex:b.p.x,ez:b.p.z,y:b.p.y,R:E.k==='prom'?7.5:5.6});const o=E.k==='prom'?5:E.k==='turn'?2.2:0;E.cx=E.ex+E.hx*o;E.cz=E.ez+E.hz*o;if(E.k==='prom'||E.k==='turn'&&!E.land)addPad(E.cx,E.cz,E.R+2,E.y-.04);}
/* a round of road: its paint goes on from the road's own (prom), or runs in a ring (turn), and thins out at the edge */
/* over the end of the road itself, not under it */let RENDM=null;const rendMat=()=>{if(!RENDM){RENDM=roadMatFor('altrk');RENDM.polygonOffset=true;RENDM.polygonOffsetFactor=-3;RENDM.polygonOffsetUnits=-70;}return RENDM;};
function rendDisc(E,cls){const N=40,M=8,pos=[],rd=[],idx=[],r=E.r,sg=E.e?1:-1;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,q=E.R*j/M,u=Math.cos(a)*q,v=Math.sin(a)*q,x=E.cx-E.hz*u+E.hx*v,z=E.cz+E.hx*u+E.hz*v;pos.push(x-E.cx,groundH(x,z)+.045+(cls==='promenade'?0:.12*(1-(j/M)**2))/* the lane lies a little over the ground */,z-E.cz);
    if(cls==='promenade'){const s=(x-E.ex)*E.hx+(z-E.ez)*E.hz,m=(x-E.ex)*-E.hz+(z-E.ez)*E.hx;rd.push(m*sg,(E.e?r.len:0)+s*sg);}else rd.push(RC[cls].half*j/M,i/N*E.R*5);}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;idx.push(a,a+1,b,a+1,b+1,b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('rd',new THREE.Float32BufferAttribute(rd,2));g.setAttribute('aE',new THREE.BufferAttribute(new Float32Array(pos.length/3),1));g.setIndex(idx);g.computeVertexNormals();
  const n=g.attributes.normal;if(n.getY(n.count-2)<0){for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t;}g.setIndex(idx);g.computeVertexNormals();}
  const m=new THREE.Mesh(g,cls==='promenade'?ROADMATS[cls]:rendMat());m.position.set(E.cx,0,E.cz);m.receiveShadow=true;if(cls!=='promenade')m.renderOrder=.6;return m;}
function rendBench(G,x,z,yaw,wood,leg){const y=groundH(x,z),p=new GB();p.at(0,0,0,0);for(let i=0;i<3;i++)p.box(-.85,.42,-.21+i*.145,.85,.465,-.09+i*.145,wood,true);for(let i=0;i<2;i++)p.box(-.85,.60+i*.16,-.27-i*.02,.85,.72+i*.16,-.235-i*.02,wood,true);
  for(const e of[-.68,.68]){p.box(e-.035,-.35,-.25,e+.035,.86,-.19,leg);p.box(e-.035,-.35,.12,e+.035,.42,.18,leg);p.box(e-.035,.36,-.22,e+.035,.42,.18,leg);}
  const m=new THREE.Mesh(p.build(),furnMat);m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);m.rotation.y=yaw;G.add(m);addRect(x,z,.86,.28,yaw,y-1,y+1);for(const e of[-.38,.38])SEATS.push({x:x+Math.cos(yaw)*e,y:y+.005,z:z-Math.sin(yaw)*e,yaw:yaw+Math.PI,open:true});}
function rendProm(E,G){const b=new GB(),R=E.R,W=0xe9ece8,B=0x2f5f86,at=(a,q)=>[E.cx-E.hz*Math.cos(a)*q+E.hx*Math.sin(a)*q,E.cz+E.hx*Math.cos(a)*q+E.hz*Math.sin(a)*q];b.at(0,0,0,0);
  /* the kerb goes round to where it meets the paving; the rail stops a little sooner */const a0=-Math.acos(Math.min(1,E.r.half/R)),a1=Math.PI-a0,N=44,P=(a,q,h)=>{const[x,z]=at(a,q);return[x-E.cx,groundH(x,z)-E.y+h,z-E.cz];};
  for(let i=0;i<N;i++){const u=lerp(a0,a1,i/N),v=lerp(a0,a1,(i+1)/N),A=P(u,R-.08,.10),C=P(v,R-.08,.10),D=P(v,R+.22,.10),F=P(u,R+.22,.10),dn=(p,k)=>[p[0],p[1]-k,p[2]];b.quad(A,C,D,F,0xb9b4aa);b.quad(dn(A,.1),dn(C,.1),C,A,0xa9a49a);b.quad(F,D,dn(D,.5),dn(F,.5),0xa9a49a);}
  const n=15,r0=-.12,r1=Math.PI+.12;let L=null;for(let i=0;i<=n;i++){const a=lerp(r0,r1,i/n),q=R+.07,p=P(a,q,0),up=h=>[p[0],p[1]+h,p[2]];b.tube(up(0),up(1.02),.035,.03,7,W);b.tube(up(1.02),up(1.10),.05,.02,7,B,true);if(L){for(const h of[.38,.70])b.tube([L[0],L[1]+h,L[2]],up(h),.014,.014,5,W);b.tube([L[0],L[1]+.98,L[2]],up(.98),.026,.026,6,B);const x=E.cx+(p[0]+L[0])/2,z=E.cz+(p[2]+L[2])/2;addRect(x,z,.06,Math.hypot(p[0]-L[0],p[2]-L[2])/2+.03,Math.atan2(p[0]-L[0],p[2]-L[2]),E.y-1,E.y+1.6);}L=p;}
  const m=new THREE.Mesh(b.build(),furnMat);m.castShadow=m.receiveShadow=true;m.position.set(E.cx,E.y,E.cz);G.add(m);
  for(const a of[Math.PI/2-.55,Math.PI/2+.55]){const[x,z]=at(a,R-2.1);rendBench(G,x,z,Math.atan2(x-E.cx,z-E.cz),0x8a5f3c,0x2b3a44);}}
for(const E of RENDS)if(E.ok)soon({land:E.land,x:E.ex,z:E.ez,r:900,must:80},function*(){const G=new THREE.Group();
  if(E.k==='prom'){G.add(rendDisc(E,'promenade'));yield;rendProm(E,G);}
  else if(E.k==='turn')G.add(rendDisc(E,'altrk'));
  else{const l=E.look,o=1.9,x=E.ex+E.hx*1.2-E.hz*o,z=E.ez+E.hz*1.2+E.hx*o;rendBench(G,x,z,l?Math.atan2(l[0]-x,l[1]-z):Math.atan2(E.hx,E.hz),0x7a5a3c,0x4a3826);}
  scene.add(G);});
