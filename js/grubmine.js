/* ---------- Patience Mine, and what stands about in Grubenau's streets ----------
   js/grubenau.js says where everything is; this puts it there once you're near Norvale: the ground in the cutting, the tunnel, the winding
   gear, rails and tubs, heaps, the square with its miner, iron lamps, smoke, paths trodden in the snow, and stone on the café and the depot.
     updateGrub(dt,live)   every frame (main.js): the wheels, the bell, the lights, and none of it when you're far away
     GRO                   the group, and the things in it that move
   Four things do something when you press E: the shift bell, the tunnel, the plaque and the miner in the square. They're on the same list as
   the animals (petAdd in pets.js), with use() instead of being stroked. */
const GRO={G:null,near:null,wheel:null,bell:null,ring:0,spin:0,glow:null,smoke:null,n:{},t:0};
const grGlowM=new THREE.MeshBasicMaterial({vertexColors:true});
/* trodden snow: soft at the edges, gritty in the middle */
const grPathM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-20}),{photo:'earth',key:'grpath',vert:'attribute float ae;varying float vE;',vertMain:'vE=ae;',frag:'varying float vE;',
  color:`{vec2 p=vWP.xz;float n=vn(p*.8)*.55+vn(p*2.7+4.)*.45;float e=smoothstep(.12,.75,vE+(n-.5)*.7);diffuseColor.a*=e*.92;diffuseColor.rgb*=.78+.42*vn(p*5.)*vn(p*1.3+7.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.70,.77),smoothstep(.50,.72,vn(p*.55+20.)*.7+vn(p*3.)*.3));}`});
const _grM=new THREE.Matrix4();
function grubMine(){return GR.M&&GR.engine;}
if(grubMine())soon({land:'norvale'},function*(){
  const M=GR.M,Q=GR.Q,G=GRO.G=new THREE.Group();G.matrixAutoUpdate=false;scene.add(G);
  const mesh=(g,m,o)=>{const q=new THREE.Mesh(g.isBufferGeometry?g:g.build(),m);q.matrixAutoUpdate=false;const hq=m!==blockMat||GFX.q>=2;q.castShadow=hq&&!(o&&o.flat);q.receiveShadow=hq;q.geometry.computeBoundingSphere();G.add(q);return q;};
  const sol=(f,u0,u1,v0,v1,y0,y1)=>{const[x,z]=f.W((u0+u1)/2,(v0+v1)/2);addRect(x,z,(u1-u0)/2,(v1-v0)/2,f.rot,y0,y1);},cir=(f,u,v,r)=>{const[x,z]=f.W(u,v);addCirc(x,z,r);},gy=(f,u,v)=>groundH(...f.W(u,v))-f.y;
  const TIM=0x4a3626,TIM2=0x5c4430,IR=0x2a2b2e,RUST=0x5a4038,SN=GRC.snow;
  /* ---- 0. the houses, in handfuls: whatever's near each other, about a dozen cottages a time ---- */
  {const L=GR.L.slice(),T=b=>Math.floor(b.x/500)+','+Math.floor(b.z/500);GRO.houses=[];while(L.length){const a=L.shift(),l=[a],k=T(a);let n=a.u?a.u.length:3;while(n<13){let bi=-1,bd=70;L.forEach((b,i)=>{const d=Math.hypot(b.x-a.x,b.z-a.z);if(T(b)===k&&d<bd){bd=d;bi=i;}});if(bi<0)break;const b=L.splice(bi,1)[0];l.push(b);n+=b.u?b.u.length:3;}
      const q=new GB(true);q.gr=true;for(const B of l){q.at(B.x,B.y+.2,B.z,B.rot);MAKE[B.kind](q,B,rngFor(B),false);yield;}
      const m=mesh(q,blockMat);m.userData.c=[(Math.floor(a.x/500)+.5)*500,(Math.floor(a.z/500)+.5)*500];GRO.houses.push(m);yield;}}
  const s=new GB(true),w=new GB();let g=new GB();   /* stone, whatever shines, and everything else, a part of the town at a time */
  const flush=()=>{mesh(g,furnMat);g=new GB();};
  /* anything in s of the colour STONE is laid in courses, the same stone as the houses: across and up are worked out from the shape */
  {const q0=s.quad,C=new THREE.Color(0x6a655c);s.quad=function(a,b,c,d,col,fa,fb){if(col!==STONE)return q0.call(s,a,b,c,d,col,fa,fb);const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,F=p=>[((p[0]-a[0])*dx+(p[2]-a[2])*dz)/l+a[0]*dx/l+a[2]*dz/l+60,Math.max(0,p[1]),13,.36];return q0.call(s,a,b,c,d,C,[F(a),F(b),F(c),F(d)],[120,99]);};}
  const at=f=>{s.at(f.x,f.y,f.z,f.rot);g.at(f.x,f.y,f.z,f.rot);w.at(f.x,f.y,f.z,f.rot);};at(M);

  /* ---- 1. the ground in the cutting, much finer than the tiles, which are held down under it (grubSink) ---- */
  {const S=1.75,A=GRPATCH,nu=Math.round((A.u1-A.u0)/S)+1,nv=Math.round((A.v1-A.v0)/S)+1,pos=[],col=[],aF=[],idx=[];
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=A.u0+i*S,v=A.v0+j*S,[x,z]=M.W(u,v);if(!i&&j%5===4)yield;let h=groundH(x,z)+.02;if(v<-32.4&&v>-40&&Math.abs(u)<6.4)h=Math.max(h,M.y+5.25);if(!i||!j||i===nu-1||j===nv-1)h-=1.5;pos.push(x,h,z);col.push(.7,.74,.8);aF.push(-1);
      if(i&&j){const k=j*nu+i,cu=u-S/2,cv=v-S/2;if(Math.abs(cu)<6.2&&cv<-30.2&&cv>-33)continue;idx.push(k-nu-1,k-1,k-nu,k-nu,k-1,k);}}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('color',new THREE.Float32BufferAttribute(col,3));q.setAttribute('aF',new THREE.Float32BufferAttribute(aF,1));q.setIndex(idx);q.computeVertexNormals();if(q.attributes.normal.getY(400)<0){for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];q.setIndex(idx);q.computeVertexNormals();}mesh(q,terrainMat,{flat:1});}
  yield;
  /* ---- 2. the tunnel: a stone front, timbering, and lamps going away into the dark ---- */
  {const F=-31,W2=1.75,T=3.1,X=6.6,H=5.5;const face=(a,b,y0,y1)=>s.quad([a,y0,F],[b,y0,F],[b,y1,F],[a,y1,F],STONE);face(-X,-W2,-1,H);face(W2,X,-1,H);face(-W2,W2,T,H);
    s.quad([-X,-1,F-1.6],[-X,-1,F],[-X,H,F],[-X,H,F-1.6],STONE);s.quad([X,-1,F],[X,-1,F-1.6],[X,H,F-1.6],[X,H,F],STONE);s.box(-X-.25,H,F-1.7,X+.25,H+.35,F+.25,0x8f897d,true);s.box(-X-.2,H+.35,F-1.7,X+.2,H+.72,F+.18,SN);
    /* the voussoirs' poor relation: big square blocks round the mouth */
    for(let y=0;y<3;y++)for(const k of[-1,1])s.box(k*(W2+.36)-.36-(y%2)*.12,y*1.03,F,k*(W2+.36)+.36+(y%2)*.12,y*1.03+1.0,F+.14,0x9a9284);s.box(-W2-.9,T+.05,F,W2+.9,T+.75,F+.18,0x9a9284);
    /* wing walls falling away either side */
    for(const k of[-1,1]){const x0=k*X,x1=k*(X+8),a=[x0,-1,F],b=[x1,-1,F+3.4],c=[x1,1.7,F+3.4],d=[x0,H-.5,F];k>0?s.quad(a,b,c,d,STONE):s.quad(b,a,d,c,STONE);const e=[x1,1.7,F+2.4],f=[x0,H-.5,F-1];k>0?s.quad(d,c,e,f,SN):s.quad(c,d,f,e,SN);
      for(let q=0;q<3;q++){const u=k>0?X+q*8/3:-X-(q+1)*8/3;sol(M,u,u+8/3,F+(k>0?q:q)*1.13-.6,F+(q+1)*1.13+.2);}}
    /* the bore: rock, lit by its own lamps (worked out here, once), black at the end */
    const N=9,L=[];for(let k=0;k<4;k++)L.push([(k%2?1:-1)*1.15,2.35,F-1.2-k*2.7]);
    const lit=(x,y,z,c)=>{let q=.045;for(const l of L){const d=(x-l[0])**2+(y-l[1])**2+(z-l[2])**2;q+=.62/(1+d*1.3);}q*=clamp(1-(F-z)/13,0,1);return new THREE.Color(Math.min(1,c[0]*q*1.28),c[1]*q*.98,c[2]*q*.64);};
    const cell=(p,c)=>{const nx=[0,0,0],m=[0,1,2].map(i=>(p[0][i]+p[2][i])/2);w.quad(...p,lit(...m,c));},R=mulberry(77);
    for(let k=0;k<N*2;k++){const z0=F-k*.6,z1=z0-.6,rk=(a,b,c)=>{const j=.75+R()*.5;return[a*j,b*j,c*j];};for(let q=0;q<4;q++){const y0=q*T/4,y1=y0+T/4;cell([[-W2,y0,z0],[-W2,y0,z1],[-W2,y1,z1],[-W2,y1,z0]].map((p,i)=>p),rk(.62,.56,.5));cell([[W2,y0,z1],[W2,y0,z0],[W2,y1,z0],[W2,y1,z1]],rk(.62,.56,.5));const x0=-W2+q*W2/2,x1=x0+W2/2;cell([[x0,.01,z0],[x1,.01,z0],[x1,.01,z1],[x0,.01,z1]],rk(.42,.36,.3));cell([[x0,T,z1],[x1,T,z1],[x1,T,z0],[x0,T,z0]],rk(.55,.5,.45));}}
    w.quad([-W2,0,F-10.8],[W2,0,F-10.8],[W2,T,F-10.8],[-W2,T,F-10.8],0x040303);
    /* timber sets: a post each side, a bar across. The first is out in the daylight */
    for(let k=1;k<5;k++){const z=F-.5-k*2.2,bx=(x0,y0,x1,y1)=>{for(const[p]of[[0]])w.box(x0,y0,z-.13,x1,y1,z+.13,lit((x0+x1)/2,(y0+y1)/2,z+.4,[.62,.42,.26]),true);};bx(-W2,0,-W2+.26,T-.25);bx(W2-.26,0,W2,T-.25);bx(-W2,T-.28,W2,T);}
    for(const z of[F+.32]){for(const k of[-1,1]){g.tube([k*(W2+.12),-.4,z],[k*(W2-.02),T-.05,z],.19,.17,9,TIM2);g.tube([k*(W2-.0),1.9,z],[k*(W2-.95),T-.02,z],.10,.10,7,TIM);}g.tube([-W2-.65,T+.12,z],[W2+.65,T+.12,z],.2,.2,9,TIM2,true);g.box(-W2-.6,T+.29,z-.16,W2+.6,T+.40,z+.16,SN);}
    for(const l of L){w.cbox(l[0],l[1],l[2],.12,.2,.12,0xffd48a,true);g.cbox(l[0],l[1]+.13,l[2],.17,.06,.17,IR);g.tube([l[0],l[1]+.15,l[2]],[l[0],T,l[2]],.012,.012,4,IR);}
    /* rails go on in; a tub waits where you can only just see it */
    for(const k of[-.33,.33])w.box(k-.035,.02,F-10.6,k+.035,.12,F,0x4a3a2c);for(const[x0,x1,y0,y1,z0,z1]of[[-.55,.55,.3,1.05,F-7.2,F-5.7]])w.box(x0,y0,z0,x1,y1,z1,lit(0,.7,F-5.4,[.5,.4,.36]));
    /* a lantern on a bracket each side, and one bar across so that nobody goes to look */
    for(const k of[-1,1]){const x=k*(W2+1.3);g.box(x-.03,2.72,F,x+.03,2.78,F+.55,IR,true);g.box(x-.13,2.55,F+.35,x+.13,2.6,F+.61,IR,true);g.box(x-.012,2.59,F+.468,x+.012,2.73,F+.492,IR);g.box(x-.13,2.2,F+.35,x+.13,2.24,F+.61,IR,true);w.cbox(x,2.40,F+.48,.17,.30,.17,0xffcf86);GR.glow.push([...M.W(x,F+1.6),M.y,.42]);}GR.glow.push([...M.W(0,F+1.6),M.y,.55]);
    g.tube([-W2,1.0,F+.6],[W2,1.0,F+.6],.05,.05,6,0xb83a2a);for(let k=0;k<5;k++)g.tube([-W2+.35+k*.7,1.0,F+.6],[-W2+.7+k*.7,1.0,F+.6],.055,.055,6,0xe8e2d4);for(const k of[-1,1])g.tube([k*W2,-.2,F+.6],[k*W2,1.15,F+.6],.06,.06,6,TIM);
    sol(M,-X,X,F-1.6,F+.05);sol(M,-W2-.35,W2+.35,F-1,F+.62);sol(M,-X-2,X+2,F-9,F-1.4);
    /* its name, and since when */
    const T1=canTex(1024,220,(c,W_,H_)=>{c.fillStyle='#2b2119';c.fillRect(0,0,W_,H_);c.strokeStyle='#d9b25a';c.lineWidth=8;c.strokeRect(16,16,W_-32,H_-32);c.fillStyle='#ecca78';c.textAlign='center';c.textBaseline='middle';c.font='700 112px Georgia, serif';c.fillText('PATIENCE MINE',W_/2,96);c.font='italic 600 46px Georgia, serif';c.fillText('sunk 1824 and still sinking, slightly',W_/2,172);}),m=new THREE.MeshLambertMaterial({map:T1,emissive:0xffffff,emissiveMap:T1,emissiveIntensity:.22}),q=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.375),m),[x,z]=M.W(0,F+.31);q.position.set(x,M.y+4.63,z);q.rotation.y=M.rot;G.add(q);q.updateMatrix();q.matrixAutoUpdate=false;g.box(-3.3,3.9,F,3.3,5.36,F+.29,TIM,true);for(const k of[-1.6,1.6]){g.tube([k,5.4,F+.1],[k,5.62,F+.75],.025,.025,5,IR);w.cbox(k,5.56,F+.78,.26,.07,.16,0xffe0a8,true);g.box(k-.17,5.6,F+.66,k+.17,5.66,F+.9,IR,true);}
    /* good luck */
    const[a,b]=M.W(5.0,F+4.4);{const t=nvBoard([['Good luck down there','',.62],['Hard hats. Soft voices.','',.36]],2.9,1.25),yy=groundH(a,b);const p=new GB();p.at(a,yy,b,M.rot-.28);for(const o of[-1.05,1.05])p.box(o-.05,-1,-.05,o+.05,2.45,.02,0x6f747a);p.box(-1.48,1.18,-.02,1.48,2.47,.03,0x5b1a26,true);p.box(-1.5,2.45,-.07,1.5,2.55,.09,SN);mesh(p,furnMat);const f=new THREE.Mesh(new THREE.PlaneGeometry(2.9,1.25),t);f.position.set(a+Math.sin(M.rot-.28)*.036,yy+1.825,b+Math.cos(M.rot-.28)*.036);f.rotation.y=M.rot-.28;G.add(f);f.updateMatrix();f.matrixAutoUpdate=false;addCirc(a,b,.7);}}
  flush();at(M);yield;
  /* ---- 3. rails, points and tubs ---- */
  const rail=(P,o)=>{o=o||{};const L=[];let acc=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/.75));for(let k=0;k<n;k++){const t=k/n;L.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2]||0,b[2]||0,t)]);}}L.push(P[P.length-1].length>2?P[P.length-1]:[...P[P.length-1],0]);
    for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;L[i].n=[-tz,tx];if(L[i][2]===0)L[i][2]=Math.max(0,gy(M,L[i][0],L[i][1]))+.14;}
    for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];for(const k of[-.33,.33]){const p=(q,d,y)=>[q[0]+q.n[0]*(k+d),q[2]+y,q[1]+q.n[1]*(k+d)];g.quad(p(a,-.035,.10),p(b,-.035,.10),p(b,.035,.10),p(a,.035,.10),0x8a8784);g.quad(p(a,.035,.10),p(b,.035,.10),p(b,.05,-.04),p(a,.05,-.04),RUST);g.quad(p(b,-.035,.10),p(a,-.035,.10),p(a,-.05,-.04),p(b,-.05,-.04),RUST);}
      if(o.open||i%1===0){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],n=a.n,t=[n[1],-n[0]],c=(e,f,y)=>[m[0]+n[0]*e+t[0]*f,m[2]+y,m[1]+n[1]*e+t[1]*f];g.quad(c(-.55,.09,.0),c(.55,.09,0),c(.55,-.09,0),c(-.55,-.09,0),0x3e2f24);for(const f of[1,-1])f>0?g.quad(c(-.55,.09,-.1),c(.55,.09,-.1),c(.55,.09,0),c(-.55,.09,0),0x33261d):g.quad(c(.55,-.09,-.1),c(-.55,-.09,-.1),c(-.55,-.09,0),c(.55,-.09,0),0x33261d);}}
    return L;};
  const F0=[0,-31];
  rail([F0,[0,-14],[0,-6],[-.5,-2],[-2,2],[-4.6,5],[-8.2,6.6],[-12,6.7,.06],[-20,5.2,1.55],[-29,3.2,2.35],[-33,2.4,2.4]]);yield;rail([[0,-13],[.5,-8.5],[2.2,-4.4],[5,-1.4],[8.6,.1],[13,.3],[19,-1.6],[22.2,-4.4]]);yield;rail([[0,-8],[0,17]]);yield;
  /* one tub: x,z in the yard, y on its rails; what's in it: 0 nothing but snow, 1 coal, 2 ore */
  const tub=(q,x,y,z,rot,ld,tip)=>{const m=q.m,X=m.x+x*m.co+z*m.si,Z=m.z-x*m.si+z*m.co,r0=Math.atan2(m.si,m.co);q.at(X,m.y+y,Z,r0+rot);const C=ld===2?0x5e4c40:0x6a4638,h0=.34,h1=.98,b=[-.40,.40,-.62,.62],t=[-.52,.52,-.74,.74],k=tip?.55:0,P=(u,yy,v)=>[u,yy*Math.cos(k)-(v-.6)*Math.sin(k)*1,(v-.6)*Math.cos(k)+yy*Math.sin(k)+.6];
    const B=[P(b[0],h0,b[3]),P(b[1],h0,b[3]),P(b[1],h0,b[2]),P(b[0],h0,b[2])],U=[P(t[0],h1,t[3]),P(t[1],h1,t[3]),P(t[1],h1,t[2]),P(t[0],h1,t[2])];const cz=(U[0][2]+U[2][2]+B[0][2]+B[2][2])/4,N_=v=>[v[0]*.93,v[1],cz+(v[2]-cz)*.95];for(let i=0;i<4;i++){const j=(i+1)%4;q.quad(B[i],B[j],U[j],U[i],C);q.quad(N_(B[j]),N_(B[i]),N_(U[i]),N_(U[j]),0x33261f);q.tube(U[i],U[j],.03,.03,4,IR);}q.quad(B[3],B[2],B[1],B[0],C);
    if(!tip){const T_=[SN,0x1a1a1e,0x6e6a68][ld],y1=ld?h1+.1:h1-.10;q.quad([t[0]+.05,h1-.08,t[3]-.05],[t[1]-.05,h1-.08,t[3]-.05],[0+.1,y1+.06,.05],[-.1,y1+.06,.05],T_);q.quad([t[1]-.05,h1-.08,t[2]+.05],[t[0]+.05,h1-.08,t[2]+.05],[-.1,y1+.06,.05],[.1,y1+.06,.05],T_);q.tri([t[1]-.05,h1-.08,t[3]-.05],[t[1]-.05,h1-.08,t[2]+.05],[.1,y1+.06,.05],T_);q.tri([t[0]+.05,h1-.08,t[2]+.05],[t[0]+.05,h1-.08,t[3]-.05],[-.1,y1+.06,.05],T_);
      if(ld)for(let i=0;i<5;i++){const a=i*2.4;q.cbox(Math.cos(a)*.26,h1+.05,Math.sin(a)*.4,.2,.18,.22,ld===1?0x26262b:[0x8a8680,0xb8bcc4,0x7a6a5a][i%3]);}}
    q.box(-.44,.24,-.66,.44,.33,.66,IR,true);for(const u of[-.33,.33])for(const v of[-.40,.40])q.tube([u-.04,.22,v],[u+.04,.22,v],.17,.17,10,0x3a3a3e,true),q.tube([u+.04,.22,v],[u-.04,.22,v],.17,.17,10,0x3a3a3e,true);q.at(m.x,m.y,m.z,r0);};
  const RY=.19;for(const[x,z,r,l]of[[0,-20,0,2],[0,-17.9,0,2],[0,-15.8,.0,1],[0,9,0,0],[0,11.1,0,1],[11.2,.2,Math.PI/2,1],[13.4,.2,Math.PI/2,1]]){tub(g,x,RY,z,r,l);sol(M,x-(r?.75:.55),x+(r?.75:.55),z-(r?.55:.78),z+(r?.55:.78));}
  tub(g,-22.4,1.92,4.75,Math.PI/2+.02,2);
  /* ---- 4. the tipping stage: the line climbs onto trestles and stops over the heap ---- */
  for(let k=0;k<6;k++){const x=-14.5-k*3.6,z=lerp(6.4,2.4,k/5),h=clamp(lerp(.45,2.4,(k+.6)/4.4),.4,2.4)-.02;for(const q of[-1,1])g.tube([x,-1,z+q*1.05],[x,h-.12,z+q*.62],.13,.11,7,TIM);g.box(x-.14,h-.3,z-.95,x+.14,h-.08,z+.95,TIM2,true);if(h>1.2)for(const q of[-1,1])g.tube([x,.3,z+q*.95],[x,h-.3,z-q*.6],.06,.06,5,TIM);}
  g.box(-34.4,2.14,1.0,-28.6,2.30,4.6,TIM2,true);for(const z of[1.05,4.55])for(let k=0;k<4;k++)g.box(-34.2+k*1.8,2.3,z-.05,-34.1+k*1.8,3.25,z+.05,TIM,true);for(const z of[1.05,4.55])for(const y of[2.75,3.2])g.box(-34.3,y,z-.04,-28.7,y+.08,z+.04,TIM,true);
  tub(g,-33.2,2.36,2.5,-Math.PI/2,2,1);for(let k=0;k<3;k++)sol(M,-34.6+k*7.2,-27.4+k*7.2,1.6+k*1.3,4.6+k*1.3);
  flush();at(M);yield;
  /* ---- 5. heaps: spoil under snow, coal, ore ---- */
  const heap=(x,z,R,h,c,c2,sn,seed)=>{const n=34,m=13,a0=[],P=[],ix=[],C1=new THREE.Color(c),C2=new THREE.Color(c2),CS=new THREE.Color(SN);for(let i=0;i<n;i++){const a=i/n*6.2832;a0.push(.80+.34*vnoise(seed+Math.cos(a)*1.6,Math.sin(a)*1.6+seed));}
    for(let j=0;j<=m;j++)for(let i=0;i<n;i++){const t=j/m,a=i/n*6.2832,q=R*(1-t)*lerp(a0[i],1,t*.4),u=x+Math.cos(a)*q,v=z+Math.sin(a)*q;P.push(u,gy(M,u,v)+h*Math.pow(t,.94)*(1-.5*Math.max(0,t-.8))+(j&&j<m?(vnoise(u*.6+seed,v*.6)-.5)*h*.13:j?0:-.7),v);if(j){const k=(j-1)*n+i,e=(j-1)*n+(i+1)%n;ix.push(k,k+n,e,e,k+n,e+n);}}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setIndex(ix);q.computeVertexNormals();
    /* snow lies on it everywhere but where the wind gets at it, and where the last loads slid down */
    g.geo(q,(C,u,y,v)=>{const a=Math.atan2(v-z,u-x),l=Math.hypot(u-x,v-z)/R,e=vnoise(u*.42+seed*3,v*.42)*.62+vnoise(Math.cos(a)*5+seed,Math.sin(a)*5+l*1.3)*.38+(l<.12?.12:0);C.copy(C1).lerp(C2,vnoise(u*1.3,v*1.3)).lerp(CS,smooth(sn+.10,sn-.10,e));});
    cir(M,x,z,R*.80);};
  for(const q of[[-39,-4,11,7.4,0x3a3734,0x4a4540,.60,3],[-33,-19,10,6.2,0x3a3734,0x44403c,.72,8],[-50,-14,13,8.6,0x3a3734,0x4a4540,.70,14],[60,-26,13,7.6,0x3a3734,0x4a4540,.74,21],[70,-10,11,5.6,0x3a3734,0x46413c,.76,29]]){yield;heap(...q);}
  /* bays of old sleepers with coal and ore in them */
  for(const[x,c,c2,sd]of[[12.6,0x17171b,0x26262c,41],[18.8,0x6a625a,0x8a8c92,52]]){for(const k of[-1,1])g.box(x+k*2.9-.12,-.6,5.2,x+k*2.9+.12,1.35,9.6,TIM,true);g.box(x-3.0,-.6,5.05,x+3.0,1.5,5.3,TIM2,true);for(const y of[.3,.75,1.2])g.box(x-3.02,y,5.3,x+3.02,y+.04,5.34,0x2e2118);g.box(x-3.05,1.5,5.0,x+3.05,1.62,5.4,SN);heap(x,7.5,2.7,1.5,c,c2,.22,sd);sol(M,x-3.1,x+3.1,5,6.4);
    for(let i=0;i<9;i++){const a=i*1.7,q=2.4+(i%3)*.5;g.cbox(x+Math.cos(a)*q*.8,.1,7.6+Math.abs(Math.sin(a))*q,.26,.22,.24,i%2?c:c2);}}
  /* ---- 6. pit props, stacked end on ---- */
  flush();at(M);
  for(const[x,z,rot,n]of[[9.6,-20.5,0,9],[13.6,-15.4,.12,7],[-9.4,-19,.05,8]]){yield;const[X,Z]=M.W(x,z);g.at(X,groundH(X,Z),Z,M.rot+rot);const r=mulberry(x*9+90|0);for(let j=0;j<5;j++)for(let i=0;i<n-j;i++){const u=(i-(n-j-1)/2)*.30,y=.16+j*.255,l=1.35+r()*.12,c=_gc.set(0x7a5f44).multiplyScalar(.75+r()*.4).clone();g.tube([u,y,-l],[u,y,l],.14,.14,7,c);for(const k of[-1,1]){const e=new THREE.Color(0xb08c60).multiplyScalar(.8+r()*.3);g.tube([u,y,k*(l-.02)],[u,y,k*l],.135,.135,7,e,true);}}
    for(const k of[-1,1])g.tube([k*(n*.15+.12),-.2,.6],[k*(n*.15-.05),1.5,.6],.06,.06,6,TIM);g.box(-(n-4)*.17-.1,1.32,-1.3,(n-4)*.17+.1,1.46,1.3,SN);at(M);sol(M,x-n*.16,x+n*.16,z-1.5,z+1.5);}
  yield;
  /* ---- 7. the winding tower: four raking legs, two stays towards the engine, the wheels on top, a shed over the shaft ---- */
  {const X=24,Z=-9,h=16.2,p=(a,b,r0,r1,c)=>g.tube(a,b,r0,r1||r0,7,c||TIM);for(const u of[-1,1])for(const v of[-1,1])p([X+u*2.9,-1,Z+v*2.5],[X+u*1.25,h,Z+v*1.25],.26,.2);
    for(const v of[-1,1]){p([X+11.2,-1,Z+v*2.3],[X+1.1,h-.2,Z+v*1.15],.27,.2);for(const t of[.28,.55,.8]){const x=lerp(X+11.2,X+1.1,t),y=lerp(-1,h-.2,t);p([X+lerp(2.9,1.25,(y+1)/(h+1)),y,Z+v*lerp(2.5,1.25,(y+1)/(h+1))],[x,y,Z+v*lerp(2.3,1.15,t)],.09);}}
    for(let k=0;k<4;k++){const y0=k?3.3+(k-1)*4.3:-.2,y1=3.3+k*4.3,q=y=>(y+1)/(h+1),U=y=>lerp(2.9,1.25,q(y)),V=y=>lerp(2.5,1.25,q(y));if(y1>h-.1)continue;for(const v of[-1,1])p([X-U(y1),y1,Z+v*V(y1)],[X+U(y1),y1,Z+v*V(y1)],.12);for(const u of[-1,1])p([X+u*U(y1),y1,Z-V(y1)],[X+u*U(y1),y1,Z+V(y1)],.12);
      if(k){for(const v of[-1,1]){p([X-U(y0),y0,Z+v*V(y0)],[X+U(y1),y1,Z+v*V(y1)],.07);p([X+U(y0),y0,Z+v*V(y0)],[X-U(y1),y1,Z+v*V(y1)],.07);}for(const u of[-1,1])p([X+u*U(y0),y0,Z-V(y0)],[X+u*U(y1),y1,Z+V(y1)],.07);}}
    yield;/* the deck with its rail, and the bearings */
    g.box(X-2.1,h-.1,Z-2.0,X+2.1,h+.1,Z+2.0,TIM2,true);g.box(X-2.0,h+.1,Z-1.9,X+2.0,h+.18,Z+1.9,SN);for(const v of[-1,1]){g.box(X-2.1,h+.95,Z+v*1.95-.04,X+2.1,h+1.03,Z+v*1.95+.04,TIM,true);for(let k=0;k<4;k++)g.box(X-2.05+k*1.35,h,Z+v*1.95-.04,X-1.97+k*1.35,h+1,Z+v*1.95+.04,TIM);for(const e of[.28,1.22])g.box(X-.35,h+.1,Z+v*e-.09,X+.35,h+1.95,Z+v*e+.09,IR);}
    g.box(X-2.13,h+.95,Z-2,X-2.05,h+1.03,Z+2,TIM,true);
    /* a ladder up one leg */
    for(const v of[-.22,.22])g.tube([X-2.95,.1,Z+.4+v],[X-1.75,h,Z+.4+v],.03,.03,4,TIM2);for(let k=1;k<32;k++){const t=k/32;g.box(lerp(X-2.95,X-1.75,t)-.02,lerp(.1,h,t),Z+.18,lerp(X-2.95,X-1.75,t)+.02,lerp(.1,h,t)+.04,Z+.62,TIM2);}
    /* the ropes: over the wheels, one down the shaft and one to the engine */
    for(const v of[-.75,.75]){const R=1.72,cy=h+1.75;g.tube([X-R,cy,Z+v],[X-R,3.2,Z+v*.7],.025,.025,4,IR);g.tube([X+.25,cy+R,Z+v],[38.6,6.7,Z+v*.55],.025,.025,4,IR);}
    yield;/* the shed at the bottom: stone to the waist, boards above, one end open with the cage standing in it */
    for(const v of[-1,1]){s.box(X-3.7,-1,Z+v*3.3-.25,X+3.7,1.2,Z+v*3.3+.25,STONE);for(let k=0;k<18;k++)g.box(X-3.7+k*.411,1.2,Z+v*3.3-.08,X-3.7+(k+1)*.411,3.2,Z+v*3.3+.08,[TIM,0x42301f,0x523c29][k%3]);}
    s.box(X+3.4,-1,Z-3.3,X+3.8,1.2,Z+3.3,STONE);for(let k=0;k<16;k++){const z=Z-3.3+k*.4125;g.box(X+3.5,1.2,z,X+3.66,3.2,z+.4125,[TIM,0x523c29,0x42301f][k%3]);}
    /* its roof has a hole in the middle for the tower */
    for(const v of[-1,1]){const q=(a,b,c,d,col)=>v>0?g.quad(a,b,c,d,col):g.quad(b,a,d,c,col);const z0=Z+v*3.75,z1=Z+v*2.2;q([X-4.1,3.02,z0],[X+4.1,3.02,z0],[X+4.1,3.75,z1],[X-4.1,3.75,z1],SN);q([X-4.1,2.78,z0],[X+4.1,2.78,z0],[X+4.1,3.02,z0],[X-4.1,3.02,z0],SN);q([X+4.1,2.78,z0],[X-4.1,2.78,z0],[X-4.1,3.5,z1],[X+4.1,3.5,z1],TIM);}
    g.box(X-4.05,2.85,Z-3.6,X-3.7,3.2,Z+3.6,TIM2,true);for(const v of[-3.2,-1.5,1.5,3.2])g.box(X-3.95,-.4,Z+v-.12,X-3.7,2.9,Z+v+.12,TIM2);
    w.box(X-3.3,.02,Z-3.0,X+3.3,.04,Z+3.0,0x2a2018);w.quad([X+3.38,0,Z-3],[X+3.38,0,Z+3],[X+3.38,3.1,Z+3],[X+3.38,3.1,Z-3],0x33261a);
    g.box(X-2.4,.1,Z-1.2,X-2.3,2.5,Z-1.1,IR);g.box(X-2.4,.1,Z+1.1,X-2.3,2.5,Z+1.2,IR);g.box(X-2.4,2.4,Z-1.2,X-.2,2.55,Z+1.2,IR,true);for(let k=0;k<9;k++)g.box(X-2.38,.1,Z-1.05+k*.262,X-2.34,1.25,Z-1.01+k*.262,0x8a4a2a);g.box(X-2.39,1.2,Z-1.1,X-2.33,1.28,Z+1.1,0x8a4a2a,true);w.cbox(X-1.2,2.25,Z,.16,.22,.16,0xffd48a,true);w.cbox(X-3.85,2.55,Z+2.3,.17,.26,.17,0xffcf86,true);GR.glow.push([...M.W(X-4.6,Z+1),M.y,.45]);
    sol(M,X-3.8,X+3.8,Z-3.6,Z+3.6);for(const v of[-1,1])cir(M,X+10.4,Z+v*2.25,.4);
    yield;/* the wheels themselves, on their own because they turn */
    const q=new GB(),R=1.75,N=26;for(const v of[-.75,.75]){for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,P=(t,r,z)=>[Math.cos(t)*r,Math.sin(t)*r,v+z];q.quad(P(b,R,-.09),P(b,R,.09),P(a,R,.09),P(a,R,-.09),0x3a3c42);for(const k of[1,-1]){const m=[P(a,R-.17,k*.09),P(a,R+.06,k*.09),P(b,R+.06,k*.09),P(b,R-.17,k*.09)];k>0?q.quad(...m,0x7a2c2a):q.quad(m[1],m[0],m[3],m[2],0x7a2c2a);const n=[P(a,R+.06,k*.09),P(a,R+.06,k*.05),P(b,R+.06,k*.05),P(b,R+.06,k*.09)];k>0?q.quad(n[1],n[0],n[3],n[2],0x7a2c2a):q.quad(...n,0x7a2c2a);}q.quad(P(a,R-.17,-.09),P(a,R-.17,.09),P(b,R-.17,.09),P(b,R-.17,-.09),0x5a2220);}
      for(let i=0;i<8;i++){const a=i/8*6.2832;q.tube([Math.cos(a)*.15,Math.sin(a)*.15,v],[Math.cos(a)*(R-.1),Math.sin(a)*(R-.1),v],.05,.04,5,0x7a2c2a);}q.tube([0,0,v-.2],[0,0,v+.2],.2,.2,10,IR,true);}q.tube([0,0,-1.35],[0,0,1.35],.09,.09,8,IR,true);
    const m=new THREE.Mesh(q.build(),furnMat),[x,z]=M.W(X,Z);m.position.set(x,M.y+h+1.75,z);m.rotation.order='YXZ';m.rotation.y=M.rot;m.castShadow=true;G.add(m);GRO.wheel=m;}
  flush();at(M);yield;
  /* ---- 8. the engine's chimney: brick, round, taller than the tower would like ---- */
  {const[x,z,y]=GR.stack;g.at(x,y,z,0);const N=9;for(let k=0;k<N;k++){const y0=-1+k*2.1,r=q=>lerp(1.25,.78,(q+1)/18.9);g.tube([0,y0,0],[0,y0+2.1,0],r(y0),r(y0+2.1),14,_gc.set(k%2?0x7d4b39:0x744433).clone());}g.box(-1.6,-1,-1.6,1.6,1.7,1.6,0x6a655c);g.box(-1.7,1.7,-1.7,1.7,1.95,1.7,GRC.trim,true);g.box(-1.65,1.95,-1.65,1.65,2.12,1.65,SN);g.tube([0,16.4,0],[0,16.9,0],.86,1.05,14,0x8a5a44);g.tube([0,16.9,0],[0,17.9,0],1.05,.98,14,0x6a3f30);g.tube([0,17.88,0],[0,17.9,0],.98,.98,14,0x141214,true);
    /* its year, in white bricks */const t=[[0,'1','8'],[0]];at(M);
    /* a stout iron flue from the boiler house to it */g.tube([50.4,1.2,-14.8],[50.4,1.2,-16],.42,.42,10,IR);}
  /* ---- 9. about the yard: a cart, barrels, tools, the timekeeper's bell, the gate ---- */
  const cart=(f,u,v,rot,ld)=>{const[x,z]=f.W(u,v),y=groundH(x,z);g.at(x,y,z,f.rot+rot);g.box(-.75,.72,-1.35,.75,.82,1.35,TIM2,true);for(const k of[-1,1]){g.box(k*.75-.04,.82,-1.35,k*.75+.04,1.2,1.35,TIM,true);g.box(-.75,.82,k*1.35-.04,.75,1.12,k*1.35+.04,TIM,true);}for(const k of[-.52,.52])g.tube([k,.7,1.35],[k*.9,.35,3.1],.045,.04,6,TIM);
    for(const k of[-1,1])for(const q of[-.8,.8]){const R=q<0?.52:.42;for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832;g.tube([k*.9,R+Math.sin(a)*R,q+Math.cos(a)*R],[k*.9,R+Math.sin(b)*R,q+Math.cos(b)*R],.045,.045,4,IR);if(i%2)g.tube([k*.9,R,q],[k*.9,R+Math.sin(a)*R,q+Math.cos(a)*R],.03,.025,4,TIM2);}g.tube([k*.78,R,q],[k*1.0,R,q],.07,.07,7,IR,true);}
    if(ld)for(let i=0;i<9;i++)g.cbox(-.4+(i%3)*.4,1.0+(i%2)*.1,-.9+Math.floor(i/3)*.9,.42,.36,.6,i%2?0x1a1a1f:0x26262c);else g.box(-.68,.82,-1.28,.68,1.02,1.28,SN);at(M);sol(f,u-.95,u+.95,v-1.4,v+1.4);};
  yield;cart(M,-21,-7,.5,1);cart(M,17,16,-1.1,0);yield;
  const barrel=(f,u,v)=>{const[x,z]=f.W(u,v),y=groundH(x,z);g.at(x,y,z,0);for(const[a,b,r0,r1]of[[0,.42,.24,.31],[.42,.84,.31,.24]])g.tube([0,a,0],[0,b,0],r0,r1,11,TIM2);g.tube([0,.84,0],[0,.92,0],.25,.2,11,SN,true);for(const y1 of[.14,.66])g.tube([0,y1,0],[0,y1+.05,0],y1<.4?.275:.285,y1<.4?.285:.275,11,IR);at(M);cir(f,u,v,.3);};
  for(const[u,v]of[[-10.6,20.6],[-11.2,21.1],[19.6,-1.0],[20.1,-14.2],[-8.0,-24]])barrel(M,u,v);
  /* picks and shovels against the lamp room, helmets on a peg rail */
  {const f=GR.lampr.f,p=f;g.at(p.x,GR.lampr.y+.2,p.z,p.rot);const x0=-4;for(let k=0;k<5;k++){const z=-1.6+k*.62,X=4.02;g.tube([X+.55,.0,z],[X+.08,1.32,z],.02,.02,5,0x9a7048);if(k%2)g.box(X+.0,1.26,z-.30,X+.10,1.34,z+.30,0x4a5056,true);else{g.box(X+.48,-.05,z-.13,X+.62,.32,z+.13,0x4a5056,true);}}sol(p,4,4.7,-1.9,1.2);
    const T2=signBoard('LAMP ROOM','#f0d060','#3a2a20',2.4,.42,0,[]);T2.position.set(f.x+f.ox*2.78+f.rx*1.35,GR.lampr.y+.2+2.42,f.z+f.oz*2.78+f.rz*1.35);T2.rotation.y=f.rot;G.add(T2);at(M);}
  /* the shift bell, on its own post with its own small roof, out where everybody could hear it */
  {const u=6.6,v=22,[x,z]=M.W(u,v),y=gy(M,u,v);GRO.bellAt=[x,M.y+y+1.35,z];g.box(u-.5,y-.6,v-.5,u+.5,y+.24,v+.5,0x7a746a);g.box(u-.46,y+.24,v-.46,u+.46,y+.32,v+.46,SN);for(const k of[-.52,.52])g.box(u+k-.07,y+.1,v-.07,u+k+.07,y+2.75,v+.07,TIM);g.box(u-.62,y+2.62,v-.09,u+.62,y+2.78,v+.09,TIM2,true);for(const k of[-1,1]){const q=(a,b,c,d,col)=>k>0?g.quad(a,b,c,d,col):g.quad(b,a,d,c,col);q([u-.8,y+2.72,v+k*.5],[u+.8,y+2.72,v+k*.5],[u+.8,y+3.2,v],[u-.8,y+3.2,v],TIM);q([u-.78,y+2.86,v+k*.47],[u+.78,y+2.86,v+k*.47],[u+.78,y+3.38,v],[u-.78,y+3.38,v],SN);q([u-.78,y+2.72,v+k*.5],[u+.78,y+2.72,v+k*.5],[u+.78,y+2.86,v+k*.47],[u-.78,y+2.86,v+k*.47],SN);}
    for(const k of[-1,1]){const a=[u+k*.8,y+2.72,v+.5],b=[u+k*.8,y+2.72,v-.5],c=[u+k*.8,y+3.3,v];k>0?g.tri(a,b,c,TIM2):g.tri(b,a,c,TIM2);}
    const q=new GB();q.tube([0,-.62,0],[0,-.50,0],.33,.26,14,0xa8843c);q.tube([0,-.50,0],[0,-.18,0],.26,.17,14,0xb08c42);q.tube([0,-.18,0],[0,-.06,0],.17,.05,14,0xa8843c,true);q.tube([0,-.06,0],[0,.02,0],.04,.04,6,IR);q.tube([0,-.7,0],[0,-.56,0],.05,.05,7,IR,true);q.tube([0,-.62,0],[0,-.60,0],.32,.32,14,0x5a4420);q.tube([0,-.7,0],[0,-1.32,0],.012,.012,4,0xd8ccb0);q.tube([0,-1.32,0],[0,-1.44,0],.03,.04,6,0xa83a30,true);
    const m=new THREE.Mesh(q.build(),furnMat);m.position.set(x,M.y+y+2.60,z);m.rotation.order='YXZ';m.rotation.y=M.rot;G.add(m);GRO.bell=m;cir(M,u,v,.62);}
  /* the plaque, on a lump of the ore they were after */
  {const u=-5.4,v=23.4,[x,z]=M.W(u,v),y=gy(M,u,v);GRO.plaq=[x,M.y+y+1.0,z];g.box(u-.75,y-.5,v-.4,u+.75,y+.95,v+.3,0x6f6a62);g.box(u-.62,y+.95,v-.34,u+.6,y+1.25,v+.12,0x7a756c);g.quad([u-.6,y+.62,v+.34],[u+.6,y+.62,v+.34],[u+.56,y+1.2,v+.16],[u-.56,y+1.2,v+.16],0x8a6a34);g.box(u-.6,y+1.25,v-.36,u+.58,y+1.36,v+.05,SN);for(let k=0;k<5;k++)g.box(u-.42,y+.72+k*.09,v+.318-k*.028,u+.42-(k%2)*.14,y+.745+k*.09,v+.335-k*.028,0xe0c078);cir(M,u,v,.7);}
  /* the way in: two stone posts with a beam across, and a wall going off either side */
  {const v=33,y=0;for(const k of[-1,1]){s.box(k*5.2-.45,-1.2,v-.45,k*5.2+.45,4.1,v+.45,STONE);s.box(k*5.2-.55,4.1,v-.55,k*5.2+.55,4.3,v+.55,0x8f897d,true);s.box(k*5.2-.5,4.3,v-.5,k*5.2+.5,4.55,v+.5,SN);const a=k>0?5.6:-24,b=k>0?22:-5.6;s.box(a,-1.6,v-.22,b,1.0,v+.22,STONE);s.box(a,1.0,v-.27,b,1.16,v+.27,SN);sol(M,a,b,v-.24,v+.24);sol(M,k*5.2-.45,k*5.2+.45,v-.45,v+.45);
      g.box(k*3.9-.03,3.62,v-.05,k*3.9+.03,3.95,v+.05,IR);w.cbox(k*4.0,3.4,v+.0,.2,.32,.2,0xffcf86);g.box(k*4.0-.15,3.55,v-.15,k*4.0+.15,3.62,v+.15,IR,true);g.box(k*4.0-.15,3.2,v-.15,k*4.0+.15,3.24,v+.15,IR,true);GR.glow.push([...M.W(k*3.6,v+1),M.y,.5]);}
    g.box(-5.4,3.9,v-.16,5.4,4.25,v+.16,TIM,true);g.box(-5.4,4.25,v-.18,5.4,4.4,v+.18,SN);
    const t=signBoard('PATIENCE MINE','#f0d060','#3a2a20',5.6,.95,0,[]);const[x,z]=M.W(0,v);t.position.set(x,M.y+4.45,z);t.rotation.y=M.rot;G.add(t);}
  flush();at(M);yield;
  /* ---- 10. the square: a miner, his lamp and his canary, a well, benches ---- */
  at(Q);{const B=0x4f5f52,B2=0x5d6e60,BD=0x3c493f,u=0,v=1.5;for(const[h0,h1,r]of[[-.6,.22,1.7],[.22,.42,1.35]])g.box(u-r,h0,v-r,u+r,h1,v+r,GRC.trim);s.box(u-.8,.42,v-.8,u+.8,1.75,v+.8,STONE);g.box(u-.95,1.75,v-.95,u+.95,1.92,v+.95,GRC.trim,true);g.box(u-1.3,.42,v-1.3,u+1.3,.5,v-.82,SN);
    const Y=1.92,p=(a,b,r0,r1,c,n)=>g.tube([u+a[0],Y+a[1],v+a[2]],[u+b[0],Y+b[1],v+b[2]],r0,r1,n||8,c||B),ball=(x,y,z,r,c,sy)=>g.geo(new THREE.SphereGeometry(r,10,8),C=>C.set(c||B),new THREE.Matrix4().makeScale(1,sy||1,1).setPosition(u+x,Y+y,v+z));
    /* boots, legs, coat, scarf, a head with a moustache, and a hat with a candle on it */
    for(const k of[-1,1]){g.box(u+k*.17-.10,Y,v-.14+(k>0?.12:0),u+k*.17+.10,Y+.16,v+.22+(k>0?.12:0),BD);p([k*.17,.12,k>0?.10:0],[k*.14,.95,.02],.105,.13);}p([0,.82,.02],[0,1.05,.02],.27,.25);p([0,1.05,.02],[0,1.58,0],.24,.27);p([0,1.58,0],[0,1.70,0],.27,.10);p([0,.86,.02],[0,.90,.02],.285,.285,BD,10);ball(0,1.70,.02,.13,BD,.5);ball(0,1.88,.02,.125,B2,1.15);g.box(u-.08,Y+1.81,v+.12,u+.08,Y+1.85,v+.16,BD,true);p([0,1.95,.0],[0,2.0,.0],.20,.19,BD,12);ball(0,1.98,-.01,.155,BD,.8);p([0,2.02,.13],[0,2.14,.15],.02,.016,0xe6dcc0,6);w.cbox(u,Y+2.17,v+.15,.035,.07,.035,0xffd48a);
    /* the lamp held up, the cage held out */
    p([-.27,1.52,0],[-.50,1.62,.16],.085,.075);p([-.50,1.62,.16],[-.52,1.98,.30],.07,.055);ball(-.52,2.0,.30,.06,B2);p([-.52,2.0,.30],[-.52,1.92,.32],.01,.01,BD,4);g.box(u-.61,Y+1.60,v+.23,u-.43,Y+1.64,v+.41,BD,true);w.cbox(u-.52,Y+1.74,v+.32,.12,.20,.12,0xffd48a,true);g.box(u-.61,Y+1.84,v+.23,u-.43,Y+1.90,v+.41,BD,true);
    p([.27,1.52,0],[.40,1.22,.10],.085,.075);p([.40,1.22,.10],[.42,1.16,.42],.07,.055);ball(.42,1.16,.44,.06,B2);{const x=.42,z=.46,y=.62;g.box(u+x-.17,Y+y,v+z-.17,u+x+.17,Y+y+.04,v+z+.17,BD,true);for(let k=0;k<12;k++){const a=k/12*6.2832;p([x+Math.cos(a)*.155,y+.04,z+Math.sin(a)*.155],[x+Math.cos(a)*.155,y+.34,z+Math.sin(a)*.155],.008,.008,BD,3);p([x+Math.cos(a)*.155,y+.34,z+Math.sin(a)*.155],[x,y+.47,z],.008,.008,BD,3);}ball(x,y+.17,z,.062,0xe8c23a,1.15);ball(x+.02,y+.26,z+.03,.042,0xe8c23a);p([x+.03,y+.26,z+.07],[x+.035,y+.255,z+.10],.012,.002,0xd8803a,4);p([x-.02,y+.15,z-.04],[x-.05,y+.08,z-.14],.022,.008,0xc9a42c,5);}
    g.box(u-.24,Y+1.92,v-.16,u+.10,Y+2.05,v+.02,SN);g.box(u-.62,1.04,v+.80,u+.62,1.52,v+.83,0x8a6a34,true);for(let k=0;k<3;k++)g.box(u-.46+(k%2)*.1,1.38-k*.13,v+.83,u+.46-(k%2)*.1,1.42-k*.13,v+.845,0xe0c078);
    GRO.stat=[...Q.W(u,v+1.1),0];GRO.stat=[GRO.stat[0],Q.y+1.3,GRO.stat[1]];sol(Q,u-1.4,u+1.4,v-1.4,v+1.4);GR.glow.push([...Q.W(u,v+1.4),Q.y,.6]);}
  yield;{const u=8.2,v=-7;for(let k=0;k<14;k++){const a=k/14*6.2832,b=(k+1)/14*6.2832,P=(t,y)=>[u+Math.cos(t)*1.1,y,v+Math.sin(t)*1.1];s.quad(P(b,-.8),P(a,-.8),P(a,.92),P(b,.92),STONE);}g.tube([u,.92,v],[u,1.04,v],1.2,1.2,16,GRC.trim,true);g.tube([u,1.04,v],[u,1.06,v],.82,.82,16,0x0c0d10,true);for(let k=0;k<11;k++){const a=k*.5+.4;g.cbox(u+Math.cos(a)*1.02,1.09,v+Math.sin(a)*1.02,.44,.1,.4,SN);}for(const k of[-1,1])g.box(u+k*1.02-.08,.6,v-.08,u+k*1.02+.08,2.7,v+.08,TIM);g.tube([u-1.2,2.0,v],[u+1.35,2.0,v],.09,.09,8,TIM2,true);g.tube([u-.3,2.0,v],[u+.3,2.0,v],.15,.15,8,0xb8a27a);g.tube([u+1.35,2.0,v],[u+1.35,1.65,v],.025,.025,5,IR);g.tube([u,1.92,v],[u,1.52,v],.014,.014,4,0xb8a27a);g.tube([u,1.18,v],[u,1.5,v],.14,.18,10,TIM2);g.tube([u,1.26,v],[u,1.30,v],.16,.165,10,IR);
    for(const k of[-1,1]){const q=(a,b,c,d,col)=>k>0?g.quad(a,b,c,d,col):g.quad(b,a,d,c,col);q([u-1.55,2.55,v+k*1.15],[u+1.55,2.55,v+k*1.15],[u+1.55,3.35,v],[u-1.55,3.35,v],TIM);q([u-1.5,2.58,v+k*1.15],[u+1.5,2.58,v+k*1.15],[u+1.5,2.80,v+k*1.10],[u-1.5,2.80,v+k*1.10],SN);q([u-1.5,2.80,v+k*1.10],[u+1.5,2.80,v+k*1.10],[u+1.5,3.62,v],[u-1.5,3.62,v],SN);q([u+1.55,2.53,v+k*1.15],[u-1.55,2.53,v+k*1.15],[u-1.55,3.33,v],[u+1.55,3.33,v],TIM);}
    for(const k of[-1,1]){const a=[u+k*1.5,2.58,v+1.12],b=[u+k*1.5,2.58,v-1.12],c=[u+k*1.5,3.6,v];k>0?g.tri(a,b,c,0xb8c2d2):g.tri(b,a,c,0xb8c2d2);}cir(Q,u,v,1.25);}
  const bench=(f,u,v,rot)=>{const[x,z]=f.W(u,v),y=groundH(x,z),R=f.rot+rot;g.at(x,y,z,R);for(const k of[-.75,.75]){g.box(k-.05,-.1,-.24,k+.05,.44,.20,IR);g.box(k-.05,.44,-.26,k+.05,.95,-.18,IR);}for(const q of[-.16,.02,.18])g.box(-.95,.44,q-.075,.95,.49,q+.075,TIM2,true);for(const y1 of[.62,.80])g.box(-.95,y1,-.20,.95,y1+.12,-.15,TIM2,true);g.box(-.95,.92,-.24,.95,.99,-.12,SN);at(f);addRect(x,z,.95,.25,R);for(const k of[-.45,.45])SEATS.push({x:x+Math.cos(R)*k,y:y+.01,z:z-Math.sin(R)*k,yaw:R+Math.PI});};
  bench(Q,-6.5,8,.5);bench(Q,6.5,8,-.5);bench(Q,-9.5,-6,.9);{const f=GR.manor.f;}
  cart(Q,-10.5,-11.5,.3,0);barrel(Q,10.6,-9.2);barrel(Q,11.2,-9.8);tub(g,-11.4,gy(Q,-11.4,5.5)-.12,5.5,.25,0);sol(Q,-12.1,-10.7,4.7,6.3);
  flush();yield;
  /* ---- 11. a tub at each end of town, with the name on it ---- */
  const N4=NVROADS.filter(r=>r.name==='N4').pop();
  const welcome=(r,i,dir,side,rows,out)=>{const p=r.pts[i],tx=p.tx*dir,tz=p.tz*dir,o=r.half+(out||4),x=p.x+tz*o*side,z=p.z-tx*o*side,y=groundH(x,z),f=grFrame(x,z,-tx+tz*side*-.35,-tz-tx*side*-.35,y);at(f);
    s.box(-2.1,-1.4,-.7,2.1,.28,.7,STONE);g.box(-2.15,.28,-.75,2.15,.36,.75,0x8f897d,true);for(const k of[-.33,.33])g.box(-1.9,.36,k-.035,1.9,.46,k+.035,0x8a8784);tub(g,-1.05,.35,0,Math.PI/2,1);
    const t=nvBoard(rows,2.5,1.5),p2=new GB();for(const q of[.05,2.35])g.box(q-.09,.2,-.62,q+.09,2.95,-.44,TIM);g.box(-.15,1.28,-.48,2.55,2.88,-.40,TIM2,true);g.box(-.2,2.88,-.66,2.6,3.0,-.34,SN);const m=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.5),t),[a,b]=f.W(1.2,-.385);m.position.set(a,y+2.08,b);m.rotation.y=f.rot;G.add(m);
    g.tube([-1.95,.36,-.35],[-1.35,2.3,-.55],.03,.03,5,0x9a7048);g.box(-1.78,2.22,-.58,-.9,2.34,-.5,0x4a5056,true);g.box(-2.0,.36,.45,-.2,.44,.7,SN);sol(f,-2.15,2.15,-.75,.75);};
  {welcome(N4,GR.sign,1,1,[['GRUBENAU','',.62],['Silver, coal and strong coffee','',.36],['Please don\'t slam. It echoes.','',.36]],4.6);}
  {const p=N4.pts[N4.n-1],f=grFrame(p.x+N4.pts[N4.n-1].tx*9-p.tz*-9.5,p.z+p.tz*9+p.tx*-9.5,-p.tx,-p.tz,0);const x=f.x,z=f.z;f.y=groundH(x,z);at(f);s.box(-2.1,-1.4,-.7,2.1,.28,.7,STONE);g.box(-2.15,.28,-.75,2.15,.36,.75,0x8f897d,true);tub(g,-1.05,.25,0,Math.PI/2,2);for(const q of[.05,2.35])g.box(q-.09,.2,-.62,q+.09,2.95,-.44,TIM);g.box(-.15,1.28,-.48,2.55,2.88,-.40,TIM2,true);g.box(-.2,2.88,-.66,2.6,3.0,-.34,SN);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.5),nvBoard([['TOP OF THE TOWN','',.52],['Mine: straight on, then down','',.36],['Everything else: turn round','',.36]],2.5,1.5)),[a,b]=f.W(1.2,-.385);m.position.set(a,f.y+2.08,b);m.rotation.y=f.rot;G.add(m);sol(f,-2.15,2.15,-.75,.75);}
  yield;
  /* washing, out behind the rows: put up in October, back in by April */
  {const R=mulberry(61),W_=[0xc4bba8,0xb8462f,0x5a7f9a,0xd8d2c2,0x8a7a5a,0xd8a23a];for(const[k,o]of[[-26,25],[-33,31],[-41,24],[-50,30],[-19,27]]){const p=N4.pts[N4.n+k-1],x=p.x+p.tz*(N4.half+o),z=p.z-p.tx*(N4.half+o),f=grFrame(x,z,p.tz,-p.tx,groundH(x,z));if(GR.taken.some(t=>grHit({x,z,hw:3.4,hd:.6,rot:f.rot},t,.6)))continue;yield;at(f);
    for(const q of[-3.2,3.2]){g.tube([q,-1,0],[q,2.15,0],.06,.05,6,TIM2);g.box(q-.04,1.98,-.45,q+.04,2.06,.45,TIM2,true);cir(f,q,0,.12);}
    for(const v of[-.4,.4]){const y=u=>2.02-.16*(1-(u/3.2)**2);for(let i=0;i<8;i++){const a=-3.2+i*.8;g.tube([a,y(a),v],[a+.8,y(a+.8),v],.008,.008,3,0xe6e2d4);}
      let u=-2.7;while(u<2.4){const w=.35+R()*.6,h=.5+R()*.5,c=W_[Math.floor(R()*6)],Y=y(u+w/2)-.01,t=(R()-.5)*.24,q=R();if(q<.25){/* long johns, frozen */for(const e of[0,.21])g.box(u+e,Y-1.05,v-.03+t*.4,u+e+.17,Y-.4,v+.03+t*.4,c,true);g.box(u,Y-.42,v-.035,u+.38,Y,v+.035,c,true);u+=.62;}else{const A=[u,Y-h,v+t],B=[u+w,Y-h,v+t],C=[u+w,Y,v],D=[u,Y,v];g.quad(A,B,C,D,c);g.quad(B,A,D,C,c);u+=w+.12;}}}}at(M);}
  yield;
  /* ---- 12. stone on the café and the depot, outside only: they were good red barns, but so was nobody else's ---- */
  {const b=new GB(true);for(const sh of SHELLS){if(!/^(cafe|depot)$/.test(sh.type)||Math.hypot(sh.x-GR.P.x,sh.z-GR.P.z)>GR.P.R)continue;b.at(sh.x,sh.y,sh.z,Math.atan2(sh.ox,sh.oz));const c=new THREE.Color(0x6d675d),o=.05,X=9,Z=7,sd=.36,ry=x=>4.45+4.1*(1-Math.abs(x)/10.4)-.2,q=(ax,p,k,u0,u1,y0,y1)=>{const f=[[u0,y0],[u1,y0],[u1,y1],[u0,y1]];const pt=ax==='x'?f.map(([u,y])=>[u,y,p]):f.map(([u,y])=>[p,y,u]),fl=(ax==='x')===(k>0),fa=f.map(([u,y])=>[u+20,Math.max(0,y),13,sd]);fl?b.quad(...pt,c,fa,[40,99]):b.quad(pt[1],pt[0],pt[3],pt[2],c,[fa[1],fa[0],fa[3],fa[2]],[40,99]);};
      for(const k of[-1,1])q('z',k*(X+o),k,-Z-o,Z+o,-1,4.4);q('x',-Z-o,-1,-X-o,X+o,-1,4.2);
      for(const k of[-1,1]){const S=(a,d,y0,y1)=>q('x',Z+o,1,Math.min(k*a,k*d),Math.max(k*a,k*d),y0,y1);S(1.32,2.6,-1,3.4);S(7.4,X+o,-1,3.4);S(2.6,7.4,-1,.75);S(2.6,7.4,3.15,3.4);S(4.66,X+o,3.4,4.2);
        for(const p of[X+.02])for(const z of[Z])b.box(k*p-.3,-.9,z-.35,k*p+.3,4.1,z+.12,GRC.trim);}
      /* the gables: strips up to the roof, leaving the name board alone */
      for(const k of[-1,1])for(let i=0;i<20;i++){const x0=-X-o+i*(2*X+2*o)/20,x1=x0+(2*X+2*o)/20,z=k*(Z+.10),y0=k>0&&Math.abs((x0+x1)/2)<4.75?4.92:4.15,p=[[x0,y0,z],[x1,y0,z],[x1,Math.max(y0,ry(x1)),z],[x0,Math.max(y0,ry(x0)),z]],fa=p.map(v=>[v[0]+20,v[1],13,sd]);k>0?b.quad(...p,c,fa,[40,99]):b.quad(p[1],p[0],p[3],p[2],c,[fa[1],fa[0],fa[3],fa[2]],[40,99]);}
      grWin(b,'x',Z+.10,1,0,5.7,1.0,1.0,sh.type==='cafe'?0x7a2c2a:0x3f5f7a,.985,false);b.box(-X-.1,-1.2,-Z-.1,X+.1,.06,-Z+.1,GRC.plinth);for(const k of[-1,1]){b.box(k*X-.1,-1.2,-Z,k*X+.1,.08,Z,GRC.plinth);for(const z of[-3.4,1.2])grWin(b,'z',k*(X+o),k,z,1.1,1.05,1.15,sh.type==='cafe'?0x7a2c2a:0x3f5f7a,z*.1+.5+k*.07,false);}
      grChim(b,-6.2,-3.2,5.2,3.6,.55,.45,c,.36,false);GR.smoke.push([...((a)=>[a[0],sh.y+9.2,a[1]])(toWorld(sh,-6.2,-3.2))]);}
    if(b.k)mesh(b,blockMat);}
  yield;
  /* ---- 13. iron lamps, in place of the tall ones, and the light under every lantern ---- */
  {const p=new GB();p.tube([0,-.3,0],[0,.35,0],.17,.13,8,GRC.iron);p.tube([0,.35,0],[0,.42,0],.15,.15,8,GRC.iron,true);p.tube([0,.4,0],[0,3.05,0],.065,.05,7,GRC.iron);p.tube([0,2.35,0],[0,2.42,0],.09,.09,7,GRC.iron,true);p.box(-.36,2.62,-.02,.36,2.66,.02,GRC.iron,true);p.tube([0,3.05,0],[0,3.12,0],.05,.19,6,GRC.iron);for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;p.tube([Math.cos(a)*.18,3.12,Math.sin(a)*.18],[Math.cos(a)*.24,3.58,Math.sin(a)*.24],.016,.016,3,GRC.iron);}p.box(-.24,3.56,-.24,.24,3.62,.24,GRC.iron,true);p.tube([0,3.62,0],[0,3.84,0],.30,.05,4,GRC.iron);p.tube([0,3.84,0],[0,3.96,0],.03,.01,4,GRC.iron);p.box(-.22,3.64,-.22,.22,3.74,.22,SN);
    const hd=new THREE.CylinderGeometry(.20,.14,.42,4);hd.rotateY(Math.PI/4);hd.translate(0,3.35,0);const PG=p.build(),L=GR.lamps,sph=()=>new THREE.Sphere(new THREE.Vector3(GR.P.x,GR.P.base,GR.P.z),420),inst=(g_,m,l,f)=>{const q=new THREE.InstancedMesh(g_,m,l.length);l.forEach((e,i)=>{f(_o,e);_o.updateMatrix();q.setMatrixAt(i,_o.matrix);});q.frustumCulled=false;q.matrixAutoUpdate=false;G.add(q);return q;};
    const P_=(o,e)=>{o.position.set(e.x,e.y,e.z);o.rotation.set(0,e.rot,0);o.scale.setScalar(1);};inst(PG,furnMat,L,P_);inst(hd,lampHeadMat,L,P_);
    const all=L.map(e=>[e.x,e.z,e.y,.62]).concat(GR.glow),q=inst(poolG,poolMat,all,(o,e)=>{const k=e[3]*1.15;o.position.set(e[0],groundH(e[0],e[1])+.03,e[1]-2.4*k);o.rotation.set(0,0,0);o.scale.set(k,1,k);});q.renderOrder=2;POOLS.add(q);GRO.pools=q;}
  /* ---- 14. where feet have been ---- */
  {const cm=(x,z)=>{const S=12.5,i=Math.floor(x/S),j=Math.floor(z/S),a=x/S-i,b=z/S-j,T_=(p,q)=>{const k=p+','+q;let h=TC.get(k);if(h===undefined)TC.set(k,h=tileH(p*S,q*S,S));return h;},h10=T_(i+1,j),h01=T_(i,j+1);return a+b<1?T_(i,j)*(1-a-b)+h10*a+h01*b:T_(i+1,j+1)*(a+b-1)+h01*(1-a)+h10*(1-b);},TC=new Map(),lie=(x,z)=>Math.max(surfaceH(x,z),cm(x,z))+.07,
    /* the ground beside the main street as it's drawn: flat between one row of corners and the next (alps.js), which can be a hand higher than where your feet go */
    DR=new Map(),drawn=(x,z)=>{const q=roadAt(x,z);if(!q||q.r!==N4)return -1e9;const e=q.d-N4.half;if(e<0||e>30)return -1e9;let n=1;while(ST_E[n]<e)n++;const A=N4.pts[q.i-1],B=N4.pts[q.i],s=(x-A.x)*-A.tz+(z-A.z)*A.tx>0?1:-1,at=(p,i,k)=>{const y=(i*32+k)*s;let h=DR.get(y);if(h===undefined){const o=(N4.half+ST_E[k])*s;DR.set(y,h=groundH(p.x-p.tz*o,p.z+p.tx*o));}return h;},f=(e-ST_E[n-1])/(ST_E[n]-ST_E[n-1]);
     return lerp(lerp(at(A,q.i-1,n-1),at(A,q.i-1,n),f),lerp(at(B,q.i,n-1),at(B,q.i,n),f),q.t);};
   const pos=[],col=[],ae=[],idx=[],C=new THREE.Color(),strip=(P,wd,c)=>{C.set(c);const n=P.length,L=[];for(let i=1;i<n;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(l/1.6));for(let k=0;k<m;k++)L.push([lerp(a[0],b[0],k/m),lerp(a[1],b[1],k/m)]);}L.push(P[n-1]);
      L.forEach((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,end=i===0||i===L.length-1?0:1,k0=pos.length/3;for(const[t,e]of[[-1,0],[-.6,.8],[0,1],[.6,.8],[1,0]]){const x=p[0]+nx*wd*t,z=p[1]+nz*wd*t;pos.push(x,lie(x,z),z);col.push(C.r,C.g,C.b);ae.push(e*(end||.35));}if(i)for(let k=0;k<4;k++){const u=k0+k,v=u-5;idx.push(v,v+1,u,u,v+1,u+1);}});},
     disc=function*(f,hu,hv,c,S=1.7,up=0){const nu=Math.round(2*hu/S)+1,nv=Math.round(2*hv/S)+1,k0=pos.length/3;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){if(!i&&j%4===3)yield;C.set(c);const u=-hu+2*hu*i/(nu-1),v=-hv+2*hv*j/(nv-1),[x,z]=f.W(u,v);pos.push(x,up?Math.max(lie(x,z),up+Math.max(...[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]].map(([a,b])=>Math.max(drawn(x+a,z+b),nvEdge(x,z)<5?groundH(x+a,z+b):-1e9)))):lie(x,z),z);col.push(C.r,C.g,C.b);ae.push(clamp(Math.min(hu-Math.abs(u),hv-Math.abs(v))/3.4,0,1)*smooth(f.y+.75,f.y+.2,groundH(x,z)));if(i&&j){const q=k0+j*nu+i;idx.push(q-nu-1,q-1,q-nu,q-nu,q-1,q);}}};
    const W=(f,l)=>l.map(q=>f.W(...q)),e=N4.pts[N4.n-1],grit=0x5d5a57,snowy=0x8d929c;
    strip([[e.x-e.tx*1,e.z-e.tz*1],...W(M,[[0,60],[0,46],[0,33],[0,20]])],4.6,grit);{const f={W:(u,v)=>M.W(u+2,v-6),y:M.y};yield*disc(f,25,24,grit);}strip(W(M,[[14,-6],[30,-3],[38,-2],[46,1]]),2.2,grit);strip(W(M,[[-12,2],[-22,0]]),2.6,grit);
    yield;yield*disc({W:(u,v)=>Q.W(u,v+1),y:Q.y},15.5,17,0x77767a,.7,.07);yield*disc({W:(u,v)=>Q.W(u,v+17.7),y:Q.y},6,4.2,0x6a696c,.7,.07);
    if(GR.lane)strip(GR.lane.slice().sort((a,b)=>(a[0]-b[0])*e.tx+(a[1]-b[1])*e.tz),2.7,snowy);
    /* from the lane up to the main street, between the rows; the chapel; the manager's gate */
    if(GR.lane){let best=null;for(const p of N4.pts.slice(-90)){const c=GR.lane[1];const d=Math.hypot(p.x-c[0],p.z-c[1]);if(!best||d<best.d)best={d,p};}}
    {const f=GR.manor.f;strip([f.W(0,6),f.W(0,17)],1.3,snowy);}yield;let door=0;
    /* every front door has a trodden bit to the road */
    for(const b of GR.L)if(b.u){const n=b.u.length,uw=b.w/n;for(let k=0;k<n;k++){const q=b.u[k],x=-b.w/2+(k+.5)*uw+q.door*(uw/2-1.25);strip([b.f.W(x,4.3),b.f.W(x,6.2+(b.gar||0)*.8)],.8,snowy);if(++door%8===0)yield;}}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('color',new THREE.Float32BufferAttribute(col,3));q.setAttribute('ae',new THREE.Float32BufferAttribute(ae,1));q.setIndex(idx);q.computeVertexNormals();if(q.attributes.normal.getY(8)<0){for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];q.setIndex(idx);q.computeVertexNormals();}const m=mesh(q,grPathM,{flat:1});m.renderOrder=1;}
  mesh(s,blockMat);yield;flush();yield;GRO.glow=mesh(w,grGlowM,{flat:1});
  yield;
  /* ---- 15. smoke: one cloud of points for the whole town ---- */
  {const N=9,L=GR.smoke,p=[],k=[];L.forEach(([x,y,z,b],i)=>{for(let q=0;q<(b?N*2:N);q++){p.push(x,y,z);k.push(((q+hash2(i,q)*.6)/(b?N*2:N)),b?2.3:1,hash2(i,7));}});const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('k',new THREE.Float32BufferAttribute(k,3));q.boundingSphere=new THREE.Sphere(new THREE.Vector3(GR.P.x,GR.P.base+20,GR.P.z),460);
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:FX.time,col:{value:new THREE.Color()},px:{value:600}},vertexShader:'attribute vec3 k;uniform float t,px;varying float a;void main(){float u=fract(k.x+t*(.055+.02*k.z));vec3 q=position;q.y+=u*(4.6+2.*k.z)*k.y;q.x+=(u*u*3.4+sin(t*.35+k.z*40.+u*5.)*.35*u)*k.y;q.z+=(u*1.2+cos(t*.3+k.z*30.+u*4.)*.3*u)*k.y;vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*(.55+u*3.0)*k.y/max(1.,-v.z),0.,240.);a=.62*smoothstep(0.,.10,u)*(1.-u)*smoothstep(2.,6.,-v.z)*smoothstep(1500.,500.,-v.z);}',
      fragmentShader:'uniform vec3 col;varying float a;void main(){float d=length(gl_PointCoord-.5);float o=smoothstep(.5,.05,d);o*=o*a;if(o<.008)discard;gl_FragColor=vec4(col,o);}'});
    const P_=new THREE.Points(q,m);P_.matrixAutoUpdate=false;P_.renderOrder=3;G.add(P_);GRO.smoke=P_;}
  G.traverse(o=>{if(!o.matrixAutoUpdate)o.updateMatrix();});G.updateMatrixWorld(true);GRO.ready=true;
});

/* ---- what E does ---- */
const grNext=(k,L)=>{const i=GRO.n[k]=((GRO.n[k]??-1)+1)%L.length;return L[i];};
if(grubMine()){
  petAdd({name:'the shift bell',verb:'Ring the shift bell',r:2.0,at:()=>GRO.ready?GRO.bellAt:null,use(){GRO.ring=1;const a=GRO.bellAt;sfxAt(SFX['mine-bell']?'mine-bell':'cow-bell',1.4,a[0],a[1]+1,a[2],1);toast(...grNext('bell',[['The shift bell rings out over the town','Nobody starts work'],['Three doors open, look at you, and close again'],['Somewhere up the street a kettle goes on','Force of habit'],['Second shift since 1961 to start late'],['An old man in slippers gets as far as the gate','Then he remembers he\'s retired']]));}});
  petAdd({name:'the tunnel',verb:'Look into the tunnel',r:2.6,at(){if(!GRO.ready)return null;const M=GR.M,[x,z]=M.W(0,-30);return[x,M.y+1.2,z];},use(){toast(...grNext('tun',[['It\'s dark. Then, a little further in, there\'s more of it'],['A sign says mind your head','It\'s hung exactly where you\'d hit it'],['Something drips','It\'s been dripping since 1824 and sees no reason to stop'],['A cold draught, wet stone, and somebody\'s sandwich','Best before 1958'],['There\'s a shovel just inside with a note on it','Back in five minutes'],['You shout hello','It says hello back, a bit deeper and not very keen']]));}});
  petAdd({name:'the plaque',verb:'Read the plaque',r:2.1,at:()=>GRO.ready?GRO.plaq:null,use(){openMenu('Patience Mine, 1824 to 1961',[
    ['Silver first','Found by a goatherd looking for a goat. The goat never turned up, but by then nobody was asking about it'],
    ['Then coal','The silver ran thin in 1870. There was coal underneath, so they carried on down. It was too far to walk back up and think of something else'],
    ['The canaries','Every shift took one down. A canary feels bad air long before a miner does, so if the singing stopped, everybody left. Each had a cage with its own bottle of air, to bring it round again on the way up'],
    ['How they were kept','Warm water, clean seed and first place in the lift. The men had asked for the same since 1831'],
    ['The last one','Retired on full seed when the mine shut, to the cottage with the yellow shutters down the road. Her family has kept it ever since, and still checks the kitchen for gas'],
    ['Thank you for reading','You\'re the ninth']].map(([label,sub])=>({label,sub,act:closeBoard})));}});
  petAdd({name:'the miner',verb:'Look at the miner',r:2.2,at:()=>GRO.ready?GRO.stat:null,use(){toast(...grNext('stat',[['To the men who went down, and the birds who told them when to come up'],['Nobody knows who he was modelled on','Everybody in town has a cousin who says it was him'],['The canary gets polished every Friday','The miner gets done at Christmas']]));}});
}
/* ---- on the map ---- */
PLK.mine={name:'Old mines',near:'Old mine',col:'#3a3430',fg:'#f0d060',pri:3.3};
PLG.mine={s:'M5.400 19.200L16.200 7.200M18.600 19.200L7.800 7.200M3.800 9.200C6 5.600 9 4.200 12.200 4.600M20.200 9.200C18 5.600 15 4.200 11.800 4.600'};
NEAR_ORDER.splice(NEAR_ORDER.indexOf('harbour'),0,'mine');
function grubPlaces(add,way){const M=GR.M;if(!M)return;const N='Patience Mine, Grubenau',[x,z]=M.W(0,64);add('mine',N,M.x,M.z,way(N,'mine',x,z,M.y));}

/* ---- every frame ---- */
function updateGrub(dt){const G=GRO.G;if(!G||!GRO.ready)return;const x=rig.position.x,z=rig.position.z;if(GRO.houses)for(const m of GRO.houses){const c=m.userData.c;m.visible=Math.hypot(c[0]-x,c[1]-z)<2592;}const d=Math.hypot(x-GR.P.x,z-GR.P.z),on=d<2300;if(GRO.on!==on){GRO.on=on;for(const o of G.children)if(!GRO.houses.includes(o))o.visible=on;}if(!on)return;
  const n=FX.night.value,h=W.hour,work=h>6&&h<21?1:.35;GRO.spin=lerp(GRO.spin,work*(Math.sin(FX.time.value*.11)>-.75?1:0),Math.min(1,dt*.4));if(GRO.wheel)GRO.wheel.rotation.z+=dt*1.15*GRO.spin;
  grGlowM.color.setScalar(lerp(.80,1.12,n));
  if(GRO.bell){GRO.ring=Math.max(0,GRO.ring-dt*.24);GRO.bell.rotation.x=Math.sin(FX.time.value*7.5)*.62*GRO.ring*GRO.ring;}
  if(GRO.smoke){const u=GRO.smoke.material.uniforms;GRO.smoke.visible=d<1500;u.px.value=renderer.domElement.height*.9;u.col.value.setRGB(lerp(.80,.16,n),lerp(.81,.17,n),lerp(.84,.23,n));}}
