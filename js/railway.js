/* ---------- the railway: track, tunnel, viaduct, lineside things and the two stations ----------
   js/am/rail.js has the sums (railP, trainAt, STNS). Local spaces there and here: -z up the line to Varnholt, +x to the
   right of it, which is the platform side at both stations; y 0 is the platform. */
const RW={sig:[],arms:[],boards:[],clocks:[],gates:[],st:[],pools:[],t:0};
const ballastMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0}),{key:'ballast',vert:'attribute vec2 rd;varying vec2 vRd;',vertMain:'vRd=rd;',frag:'varying vec2 vRd;',
  color:`{vec2 a=fwidth(vRd);float px=max(a.x,a.y);if(vRd.x>-90.){float n=vn(vRd*vec2(9.,9.))*.6+vn(vRd*vec2(23.,21.))*.4;diffuseColor.rgb*=mix(.92,.62+.72*n,smoothstep(.30,.04,px));
   float d=distance(vWP,cameraPosition),sl=smoothstep(.30+a.y,.30-a.y,abs(mod(vRd.y,.68)-.34)*2.)*step(abs(vRd.x),1.28);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.135,.11),sl*smoothstep(95.,112.,d)*smoothstep(.5,.15,a.y));
   diffuseColor.rgb*=1.-.25*smoothstep(.45,.1,abs(abs(vRd.x)-.72));}}`});
/* one run of track from s0 to s1; dir picks which side of the passing loop */
function trackRun(s0,s1,dir){const pos=[],nor=[],col=[],rd=[],idx=[],n=Math.max(1,Math.ceil((s1-s0)/5)),C=(...c)=>c,G0=C(.40,.385,.365),G1=C(.31,.30,.285),RT_=C(.66,.67,.69),RS_=C(.30,.20,.15),
    /* across: [x, y, shade, a rail?] ; each pair is one strip */
    X=[[-2.35,-.47,G1],[-1.62,-.165,G0],[-1.62,-.165,G0],[1.62,-.165,G0],[1.62,-.165,G0],[2.35,-.47,G1]];for(const s of[-1,1]){const c=s*.7175;X.push([c-.075,-.165,RS_,1],[c-.035,0,RS_,1],[c-.035,0,RT_,1],[c+.035,0,RT_,1],[c+.035,0,RS_,1],[c+.075,-.165,RS_,1]);}
  const N=[];for(let i=0;i<X.length;i+=2){const a=X[i],b=X[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);N.push([-dy/l,dx/l],[-dy/l,dx/l]);}
  for(let i=0;i<=n;i++){const s=lerp(s0,s1,i/n),p=railP(s,loopOff(s,dir)),c=railCant(s);X.forEach(([x,y,q,rail],k)=>{pos.push(p.x-p.tz*x,p.y+y-x*c,p.z+p.tx*x);nor.push(-p.tz*N[k][0],N[k][1],p.tx*N[k][0]);col.push(...q);rd.push(rail?-99:x,s);
      if(i&&k%2){const b=pos.length/3-1,a=b-1,m=X.length;idx.push(a-m,b-m,a,b-m,b,a);}});}
  const g=new THREE.BufferGeometry();for(const[k,a,m]of[['position',pos,3],['normal',nor,3],['color',col,3],['rd',rd,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,m));g.setIndex(idx);const m=new THREE.Mesh(g,ballastMat);m.receiveShadow=true;return nvBig(m);}
const LOOP=[RUN.meet-LOOP_L-112,RUN.meet+LOOP_L+112];
{let s=4;while(s<RAIL.len-4){const e=Math.min(RAIL.len-4,s+350);trackRun(s,e,1);if(e>LOOP[0]&&s<LOOP[1])trackRun(Math.max(s,LOOP[0]),Math.min(e,LOOP[1]),-1);s=e;}}
/* sleepers: only the ones near you are real, and they leapfrog along as you go */
const SLP={N:330,W:.68,at:-1e9,m:null};
{const g=new GB();g.box(-1.28,-.30,-.125,1.28,-.13,.125,0x4a3c31);for(const s of[-1,1])g.box(s*.7175-.13,-.13,-.09,s*.7175+.13,-.10,.09,0x5d5148);const m=SLP.m=new THREE.InstancedMesh(g.build(),furnMat,SLP.N*2);m.frustumCulled=false;m.receiveShadow=true;scene.add(m);}
const _rlm=new THREE.Matrix4(),_rle=new THREE.Euler(0,0,0,'YXZ'),_rlq=new THREE.Quaternion(),_rlv=new THREE.Vector3(),_rlOne=new THREE.Vector3(1,1,1),_rlNil=new THREE.Vector3(1e-4,1e-4,1e-4);
function railNear(x,z){let b=0,bd=1e12;const L=RAIL.pts;for(let i=0;i<L.length;i+=4){const d=(L[i].x-x)**2+(L[i].z-z)**2;if(d<bd){bd=d;b=i;}}const p=L[b];return{s:clamp(p.s+(x-p.x)*p.tx+(z-p.z)*p.tz,0,RAIL.len),d:Math.sqrt(bd)};}
function layRail(x,z){const q=railNear(x,z);SLP.m.visible=q.d<160;if(!SLP.m.visible)return;const N=SLP.N,c=Math.round(q.s/SLP.W);if(Math.abs(c-SLP.at)<6)return;const from=c-(N>>1),was=SLP.at-(N>>1);SLP.at=c;
  for(let i=from;i<from+N;i++){if(i>=was&&i<was+N)continue;const s=i*SLP.W,k=((i%N)+N)%N,ok=s>6&&s<RAIL.len-6;
    for(const d of[1,-1]){const o=loopOff(s,d),on=ok&&(d>0||o!==0),p=railP(clamp(s,0,RAIL.len),o);_rlm.compose(_rlv.set(p.x,p.y,p.z),_rlq.setFromEuler(_rle.set(0,Math.atan2(-p.tx,-p.tz),-railCant(s))),on?_rlOne:_rlNil);SLP.m.setMatrixAt(k*2+(d>0?0:1),_rlm);}}
  SLP.m.instanceMatrix.needsUpdate=true;}

/* ---- the long tunnel: soot-dark brick, a lamp every so often, and the train's own windows on the walls ---- */
const RTUN={glow:{value:[new THREE.Vector4(0,-9e3,0,0),new THREE.Vector4(0,-9e3,0,0)]}};
const railTunMat=worldFX(new THREE.MeshPhongMaterial({color:0x5b5550,specular:0,emissive:0x0b0908,side:THREE.DoubleSide,flatShading:true}),{key:'railtun',uniforms:{uGl:RTUN.glow},vert:'attribute vec2 rd;varying vec2 vRd;',vertMain:'vRd=rd;',frag:'uniform vec4 uGl[2];varying vec2 vRd;',
  color:'float rn=.62+.55*vn(vRd*vec2(.5,.35))+.25*vn(vRd*vec2(3.,6.));{vec2 a=fwidth(vRd),q=vec2(vRd.y/.5,vRd.x/.17);q.x+=.5*mod(floor(q.y),2.);vec2 e=abs(fract(q)-.5);rn*=1.-.35*smoothstep(.42,.5,max(e.x,e.y))*smoothstep(.12,.03,max(a.x,a.y));}diffuseColor.rgb*=rn*.35;',
  emissive:`{float L=exp(-pow(abs(mod(vRd.y+20.,40.)-20.)/6.5,2.))*.40;vec3 g=vec3(1.,.70,.38)*L;for(int i=0;i<2;i++){float d=distance(vWP,uGl[i].xyz);float w=.55+.45*smoothstep(.25,.6,abs(fract(vRd.y/1.88+uGl[i].w)-.5)*2.);g+=vec3(1.,.80,.52)*.42*smoothstep(50.,40.,d)*w*smoothstep(4.8,2.6,abs(vRd.x-2.9));}totalEmissiveRadiance+=vec3(.36,.33,.31)*rn*g;}`});
for(const[a,b]of RAIL.tunnels){const I=RAIL.pts.map((p,i)=>p.s>=a-1&&p.s<=b+1?i:-1).filter(i=>i>=0);for(let k=0;k<I.length-1;k+=45){const L=RAIL.pts.slice(I[k],I[Math.min(I.length-1,k+45)]+1),m=boreMesh(L,4.4,7.4,2.3),n=m.geometry.attributes.position.count,M=n/L.length,rd=new Float32Array(n*2);
    /* how far up the wall, and how far along */
    for(let i=0;i<L.length;i++)for(let j=0;j<M;j++){const q=(i*M+j)*3,P_=m.geometry.attributes.position.array;rd[(i*M+j)*2]=P_[q+1]-L[i].y;rd[(i*M+j)*2+1]=L[i].s;}
    m.geometry.setAttribute('rd',new THREE.BufferAttribute(rd,2));m.material=railTunMat;nvBig(m);}
  const g=new GB(),h=new GB();for(let s=Math.ceil(a/40)*40;s<b;s+=40){const p=railP(s),d=s/40%2?1:-1;for(const G of[g,h])G.at(p.x,p.y,p.z,Math.atan2(-p.tx,-p.tz));g.cbox(d*4.12,3.3,0,.22,.34,.30,0xffffff,true);h.cbox(d*4.22,3.55,0,.34,.08,.42,0x24282d,true);h.cbox(d*4.3,3.2,0,.1,.5,.1,0x24282d,true);
    if(s%200===0){h.box(-4.45,-.1,1.2,-3.7,2.2,2.4,0x15120f);}}
  const lm=new THREE.Mesh(g.build(),tunnelLightMat);nvBig(lm);nvBig(new THREE.Mesh(h.build(),furnMat));}

/* ---- the viaduct's deck and parapets (its arches are built with the road ones, in alps.js) ---- */
{const L=RAIL.pts;let i=0;while(i<L.length){if(!L[i].br){i++;continue;}let j=i;while(j<L.length-1&&L[j+1].br)j++;
  for(let a=i;a<j;a+=40){const b=Math.min(j,a+40),g=new GB(),at=(p,x,y)=>[p.x-p.tz*x,p.y+y,p.z+p.tx*x];
    for(let k=a+1;k<=b;k++){const p=L[k-1],q=L[k];g.quad(at(p,-4.9,-.26),at(p,4.9,-.26),at(q,4.9,-.26),at(q,-4.9,-.26),0x6a655d);
      for(const s of[-1,1]){const F=(A,B,C,D,c)=>s>0?g.quad(A,B,C,D,c):g.quad(B,A,D,C,c);F(at(p,s*4.95,-2.4),at(q,s*4.95,-2.4),at(q,s*4.95,.92),at(p,s*4.95,.92),STONE);F(at(q,s*4.6,-.26),at(p,s*4.6,-.26),at(p,s*4.6,.92),at(q,s*4.6,.92),STONE);
        F(at(p,s*5.08,.92),at(q,s*5.08,.92),at(q,s*5.08,1.08),at(p,s*5.08,1.08),STONE2);F(at(q,s*4.48,.92),at(p,s*4.48,.92),at(p,s*4.48,1.08),at(q,s*4.48,1.08),STONE2);F(at(p,s*5.08,1.08),at(q,s*5.08,1.08),at(q,s*4.48,1.08),at(p,s*4.48,1.08),STONE2);F(at(p,s*4.95,-.62),at(q,s*4.95,-.62),at(q,s*5.2,-.42),at(p,s*5.2,-.42),STONE2);F(at(p,s*5.2,-.42),at(q,s*5.2,-.42),at(q,s*4.95,-.26),at(p,s*4.95,-.26),STONE2);}
      /* refuges, where somebody out on the line can stand clear */
      if(k%6===0)for(const s of[-1,1]){g.at(q.x-q.tz*s*5.35,q.y,q.z+q.tx*s*5.35,Math.atan2(q.tx,q.tz));g.box(-.55,-1.4,-1.1,.55,.5,1.1,STONE);g.box(-.62,.5,-1.17,.62,.62,1.17,STONE2);g.m=null;}}
    const m=new THREE.Mesh(g.build(),stoneMat);m.castShadow=m.receiveShadow=true;nvBig(m);}
  i=j+1;}}

/* ---- poles and wires, fences, signals, huts, the ends of the line ---- */
const wireMat=new THREE.LineBasicMaterial({color:0x33363c,transparent:true,opacity:.75}),RWOOD=0x6d5a46;
{const runs=[];let s=30;while(s<RAIL.len-30){const e=Math.min(RAIL.len-30,s+500);runs.push([s,e]);s=e;}
 const off=(p,x)=>[p.x-p.tz*x,p.z+p.tx*x],bare=s=>{const q=railAt(s);return q.tun||RAIL.pts[Math.min(RAIL.pts.length-1,Math.round(s/RAIL.len*(RAIL.pts.length-1)))].br;};
 for(const[a,b]of runs){const g=new GB(),w=[];let last=null;
   for(let s=Math.ceil(a/45)*45;s<b+45;s+=45){if(s>RAIL.len-30||bare(s)){last=null;continue;}const p=railP(s),[x,z]=off(p,-6.1),h=groundH(x,z),top=Math.max(h+4,p.y+5.4);
     if(s<b){g.at(x,0,z,Math.atan2(-p.tx,-p.tz));g.tube([0,h-.6,0],[0,top+.35,0],.11,.075,6,RWOOD,true);for(const y of[0,-.55]){g.cbox(0,top+y,0,1.5,.09,.09,RWOOD,true);for(const q of[-.62,-.25,.25,.62])g.cbox(q,top+y+.11,0,.06,.12,.06,0xdfe6e2);}}
     const P4=[-.62,-.25,.25,.62].flatMap(q=>[0,-.55].map(y=>[x-p.tz*q,top+y+.17,z+p.tx*q]));if(last)P4.forEach((c,k)=>{const d=last[k];for(let u=0;u<4;u++)for(const t of[u/4,(u+1)/4])w.push(lerp(d[0],c[0],t),lerp(d[1],c[1],t)-1.1*4*t*(1-t)*.5,lerp(d[2],c[2],t));});last=P4;}
   /* a post and wire fence either side through the fields, posts and rails by the stations */
   for(const e of[-1,1]){let q=null,fo=8.4;const near=a<300||b>RAIL.len-300;for(let s=a;s<=b+.1;s+=near?2.5:5){const p=railP(s),k=(s-a)%50<.1;if(bare(s)||e>0&&(s<132||s>RAIL.len-132)){q=null;continue;}const at=[8.4,12,17,23].find(d=>Math.abs(groundH(...off(p,e*(d+2)))-groundH(...off(p,e*(d-1.5))))<1.5)||8.4,[x,z]=off(p,e*(fo=clamp(at,fo-1.5,fo+1.5))),h=groundH(x,z);if(p.y-h>9||h-p.y>5||waterLevelAt(x,z)!==null){q=null;continue;}
       g.m=null;g.box(x-.055,h-.3,z-.055,x+.055,h+1.15,z+.055,near?0x8a7a62:0x75695a);if(q){if(near)for(const y of[.45,1.0])g.tube([q[0],q[1]+y,q[2]],[x,h+y,z],.04,.04,4,0x8a7a62);else for(const y of[.35,.7,1.05])w.push(q[0],q[1]+y,q[2],x,h+y,z);}q=[x,h,z];}}
   if(g.k){const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=true;nvBig(m);}if(w.length){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(w,3));const m=new THREE.LineSegments(G,wireMat);nvBig(m);}}
 /* semaphores: {s, dir}. The arm drops for the train it's meant for */
 const post=new GB();post.tube([0,-1,0],[0,6.2,0],.11,.08,7,0xe9e4d6);post.tube([0,6.2,0],[0,6.6,0],.09,.0,7,0xc8322a);post.cbox(0,.4,0,.5,1.6,.4,0x24282d);for(let k=0;k<13;k++)post.cbox(.0,1.3+k*.36,.22,.34,.03,.03,0x3a3e44);for(const x of[-.17,.17])post.cbox(x,3.4,.22,.03,4.6,.03,0x3a3e44);
 const arm=new GB();arm.box(-1.25,-.13,-.03,.12,.13,.03,0xc8322a,true);arm.box(-1.02,-.135,-.035,-.88,.135,.035,0xf4f1e6,true);arm.cbox(.2,-.02,0,.26,.34,.06,0x24282d,true);
 const pg=post.build(),ag=arm.build();for(const[s,dir]of[[150,1],[LOOP[0]-60,1],[RAIL.tunnels[0]?RAIL.tunnels[0][0]-180:5000,1],[RAIL.len-140,-1],[260,-1],[RAIL.len-420,1]]){const p=railP(s),q=railAt(s);if(q.tun)continue;const o=RAIL.pts[Math.round(s/RAIL.len*(RAIL.pts.length-1))].br?-4.2:-4.35,[x,z]=off(p,o*dir),g=new THREE.Group();g.position.set(x,p.y-.2,z);g.rotation.y=Math.atan2(-p.tx*dir,-p.tz*dir);
   const m=new THREE.Mesh(pg,furnMat),a=new THREE.Mesh(ag,furnMat),l=new THREE.Mesh(new THREE.SphereGeometry(.085,8,6),new THREE.MeshBasicMaterial({color:0xff3020}));m.castShadow=true;a.position.set(0,5.6,.14);l.position.set(.2,5.58,.2);g.add(m,a,l);scene.add(g);RW.sig.push({s,dir,g,a,l,k:0,x,z});}
 /* platelayers' huts, and a signal box where the trains pass */
 const hut=(s,x,box)=>{const p=railP(s),[X,Z]=off(p,x),y=box?p.y-.3:groundH(X,Z),g=new GB();if(!box&&Math.abs(y-p.y)>1.3||[-2,2].some(q=>Math.abs(groundH(...off(p,x+q))-y)>(box?4:.9)))return;g.at(X,y,Z,Math.atan2(-p.tx,-p.tz));const f=x<0?1:-1,br=0x8a4a38,cr=0xefe8d6;
   if(box){g.box(-1.7,-3,-2.6,1.7,2.3,2.6,br);g.box(-1.8,2.3,-2.7,1.8,2.45,2.7,cr,true);g.box(-1.6,2.45,-2.5,1.6,3.2,2.5,cr);g.box(-1.52,3.2,-2.42,1.52,4.3,2.42,0x2b4452);for(const a of[-1.58,1.58])for(let k=0;k<6;k++)g.cbox(a,3.75,-2.4+k*.96,.1,1.1,.1,cr);for(const z of[-2.48,2.48])for(let k=0;k<4;k++)g.cbox(-1.5+k,3.75,z,.1,1.1,.1,cr);
     for(const e of[-1,1])g.quad(...(e>0?[[2.1,4.3,3],[2.1,4.3,-3],[0,5.3,-2],[0,5.3,2]]:[[-2.1,4.3,-3],[-2.1,4.3,3],[0,5.3,2],[0,5.3,-2]]),0x4c5158);for(const e of[-1,1])g.tri(...(e>0?[[-2.1,4.3,3],[2.1,4.3,3],[0,5.3,2]]:[[2.1,4.3,-3],[-2.1,4.3,-3],[0,5.3,-2]]),0x4c5158);g.box(-2.1,4.2,-3,2.1,4.3,3,cr,true);
     for(let k=0;k<9;k++)g.box(-f*1.7+(f>0?-1:0),k*.27-.3,2.8+(8-k)*.27,-f*1.7+(f>0?0:1),k*.27-.18,3.1+(8-k)*.27,RWOOD,true);g.box(-f*1.7+(f>0?-1:0),2.2,1.6,-f*1.7+(f>0?0:1),2.32,2.9,RWOOD,true);}
   else{g.box(-1.3,-1,-1.7,1.3,2,1.7,br);for(const e of[-1,1])g.quad(...(e>0?[[1.55,1.95,2],[1.55,1.95,-2],[0,2.95,-2],[0,2.95,2]]:[[-1.55,1.95,-2],[-1.55,1.95,2],[0,2.95,2],[0,2.95,-2]]),0x4c5158);for(const e of[-1,1])g.tri(...(e>0?[[-1.3,2,1.7],[1.3,2,1.7],[0,2.85,1.7]]:[[1.3,2,-1.7],[-1.3,2,-1.7],[0,2.85,-1.7]]),br);
     g.box(-.28,2.2,-1.5,.28,3.5,-.95,br);g.box(f*1.3-.03,.05,-.4,f*1.3+.03,1.8,.45,0x3f5a48,true);g.box(f*1.3-.03,1,.75,f*1.3+.03,1.6,1.3,0x2b4452,true);g.box(-1.0,-.1,1.9,.2,.75,2.6,RWOOD);}
   g.m=null;const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=m.receiveShadow=true;nvBig(m);addRect(X,Z,1.8,box?2.7:1.8,Math.atan2(-p.tx,-p.tz));};
 hut(3900,-8.6,true);for(const s of[720,1900,2700])hut(s,s%200?7.0:-8.2);hut(RAIL.len-560,-8.6);
 /* buffers */
 for(const[s,e]of[[9,1],[RAIL.len-9,-1]]){const p=railP(s),g=new GB();g.at(p.x,p.y,p.z,Math.atan2(-p.tx*-e,-p.tz*-e));for(const x of[-.72,.72]){g.box(x-.14,-.3,-.3,x+.14,1.25,.1,0x4a4f55);g.quad([x-.12,-.2,1.9],[x+.12,-.2,1.9],[x+.12,1.1,.1],[x-.12,1.1,.1],0x4a4f55);g.quad([x+.12,-.2,1.9],[x-.12,-.2,1.9],[x-.12,1.1,.05],[x+.12,1.1,.05],0x4a4f55);g.tube([x*1.2,1.0,-.35],[x*1.2,1.0,-.75],.09,.09,8,0x33373c);g.tube([x*1.2,1.0,-.75],[x*1.2,1.0,-.82],.24,.24,12,0x33373c,true);}
   g.box(-1.35,.75,-.45,1.35,1.25,-.1,0xc8322a,true);g.box(-1.36,.93,-.46,1.36,1.05,-.1,0xf4f1e6,true);g.box(-2.2,-.45,1.2,2.2,.5,3.2,0x59524a);g.cbox(0,1.5,-.25,.22,.26,.22,0x24282d);const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=true;nvBig(m);}
 /* the border, up on the viaduct: a painted board on each parapet, with each country's colours */
 {let b=null;for(let s=4000;s<6000;s+=5)if(railP(s).z<NV_Z){b=s;break;}if(b){const p=railP(b),g=new GB();for(const e of[-1,1])for(const[d,cs]of[[1.1,[0x243a5a,0xe8812a,0xefe8d6]],[-1.1,[0x8a2a3a,0xf0d060,0x8a2a3a]]]){g.at(p.x-p.tz*e*4.78,p.y,p.z+p.tx*e*4.78,Math.atan2(-p.tx,-p.tz));g.tube([0,1.0,d],[0,3.1,d],.05,.05,6,0xd8d8d4);cs.forEach((c,k)=>g.box(-.04,2.95-k*.4,d-.65,.04,3.35-k*.4,d+.65,c,true));}nvBig(new THREE.Mesh(g.build(),furnMat));}}
}

/* ================= the stations ================= */
/* brick with proper bonds, boards on timber, and stone flags underfoot: which one is told by the colour it's painted */
const stnMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c}),{key:'stn',vert:'varying vec3 vLP,vLN;',vertMain:'vLP=position;vLN=normal;',frag:'varying vec3 vLP,vLN;',color:`{vec3 N=normalize(vLN);vec3 c=diffuseColor.rgb;float ay=abs(N.y);vec2 t=normalize(vec2(-N.z,N.x)+1e-5);vec2 p=vec2(dot(vLP.xz,t)+90.,vLP.y+20.),a=fwidth(p);
  if(ay<.6&&c.r>c.g*1.55&&c.r>.4&&c.g>.2){vec2 q=vec2(p.x/.225,p.y/.075);q.x+=.5*mod(floor(q.y),2.);float f=smoothstep(.75,.2,max(a.x/.225,a.y/.075));vec2 e=abs(fract(q)-.5);c*=1.+(h21(floor(q)+3.)-.5)*.34*f;c=mix(c,vec3(.62,.58,.52),max(smoothstep(.44,.48,e.x),smoothstep(.36,.44,e.y))*f*f*.45);}
  else if(ay<.6&&c.r>c.b*1.5&&c.r<.52){float row=floor(p.y/.19),f=smoothstep(.1,.02,a.y);c*=1.+f*((h21(vec2(row,floor(p.x/3.1+h21(vec2(row,1.))*4.)))-.5)*.4-.5*smoothstep(.40,.5,abs(fract(p.y/.19)-.5)))+.18*(vn(vec2(p.x*1.6,p.y*22.))-.5)*smoothstep(.06,.01,a.y);}
  else if(ay<.6&&abs(c.r-c.b)<.09&&c.r<.55&&c.r>.4){float row=floor(p.y/.21),w=.40;vec2 u=p;u.x+=h21(vec2(row,3.))*4.;vec2 q=vec2(u.x/w,p.y/.21),e=abs(fract(q)-.5);float f=smoothstep(.4,.08,max(a.x,a.y));c*=(.80+.3*vn(p*.8))*(1.+f*((h21(floor(q))-.5)*.42-.45*smoothstep(.42,.5,max(e.x,e.y))));}
  else c*=.95+.09*vn(p*7.)*smoothstep(.2,.05,max(a.x,a.y));
  diffuseColor.rgb=c;}`});
const flagMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x050505}),{key:'flag',vert:'varying vec2 vLP;',vertMain:'vLP=position.xz;',frag:'varying vec2 vLP;',color:`{vec2 p=vLP+80.,a=fwidth(p);float px=max(a.x,a.y);if(diffuseColor.r>.4&&diffuseColor.r<.75){vec2 q=p/vec2(.62,.92);q.y+=.5*mod(floor(q.x),2.);vec2 e=abs(fract(q)-.5);float f=smoothstep(.3,.05,px);diffuseColor.rgb*=1.+f*((h21(floor(q))-.5)*.16-.28*smoothstep(.475,.5,max(e.x,e.y)));}diffuseColor.rgb*=.90+.2*vn(p*2.1)*.6+.1*vn(p*13.)*smoothstep(.2,.03,px);diffuseColor.rgb*=1.-.22*uRain;}`});
const rlyPaneMat=worldFX(new THREE.MeshPhongMaterial({color:0x26343c,specular:0x8899aa,shininess:70}),{key:'rpane',emissive:'totalEmissiveRadiance+=vec3(1.,.78,.46)*uNight*(.42+.3*vn(vWP.xz*2.+vWP.y));'});
const glowMat=new THREE.MeshBasicMaterial({color:0xfff0d0,vertexColors:true});
/* a painted sign on a board, facing +z before it's turned */
const rSign=(w,h,W_,H_,f)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:canTex(W_,H_,f),emissive:0xffffff,emissiveIntensity:.0}));
function railStation(S){const G=new THREE.Group(),AL=S.k===1,g=new GB(),b=new GB(),w=new GB(),l=new GB(),f=new GB();G.position.set(S.x,S.y,S.z);G.rotation.y=S.rot;scene.add(G);S.G=G;
  const CREAM=0xf0e6cc,RED=0x9c4a36,GRN=0x24443c,DARK=0x24282d,MAR=0x7a2434,TIM=0x5f3f28,TIM2=0x6e4a2e,WHITE=0xf4f1e6,SN=0xcfd8e6,IRON=AL?0x3a2f2a:GRN,FLAG=AL?0x8d8a86:0x9a948a,TAR=0x4a4c50;
  const add=(q,m,sh)=>{if(!q.k)return null;const o=new THREE.Mesh(q.build?q.build():q,m);o.castShadow=!!sh;o.receiveShadow=true;G.add(o);return o;},solid=(x,z,hw,hd)=>{const[a,c]=stW(S,x,z);addRect(a,c,hw,hd,S.rot);},pole=(x,z,r)=>{const[a,c]=stW(S,x,z);addCirc(a,c,r);};
  /* platform: its edge follows the line */
  const ed=z=>{const p=railP(S.s-z,PLAT.x0),q=stL(S,p.x,p.z);return[q[0],p.y+CAR_FLOOR-S.y,q[1]];};
  for(let z=40;z>-40;z-=5){const A=ed(z),B=ed(z-5),A2=[A[0]+.36,A[1],A[2]],B2=[B[0]+.36,B[1],B[2]],A3=[A[0]+.62,A[1],A[2]],B3=[B[0]+.62,B[1],B[2]];f.quad(A,A2,B2,B,0xdad5c8);f.quad(A2,A3,B3,B2,AL?0xc9a93a:0xe0c040);f.quad(A3,[8.6,0,z],[8.6,0,z-5],B3,FLAG);
    b.quad([A[0]+.12,-1.75,A[2]],A,B,[B[0]+.12,-1.75,B[2]],AL?0x7d7870:RED);b.quad([A[0]-.05,A[1]-.14,A[2]],[A[0]-.05,A[1],A[2]],[B[0]-.05,B[1],B[2]],[B[0]-.05,B[1]-.14,B[2]],0xdad5c8);f.quad([A[0]-.05,A[1],A[2]],A,B,[B[0]-.05,B[1],B[2]],0xdad5c8);}
  for(const e of[-1,1])b.box(1.7,-1.75,e*40-.1,8.6,0,e*40+.1,AL?0x7d7870:RED);b.box(8.5,-1.5,-40,8.7,.02,-6.2,AL?0x7d7870:RED);b.box(8.5,-1.5,22,8.7,.02,40,AL?0x7d7870:RED);
  /* forecourt and yard, with room for bikes and cars */
  f.quad([8.6,0,-2],[15,0,-2],[15,0,-12],[8.6,0,-12],FLAG);f.quad([15,0,YARD_.z1],[17.4,0,YARD_.z1],[17.4,0,-12],[15,0,-12],FLAG);f.quad([17.4,0,YARD_.z1],[39,0,YARD_.z1],[39,0,YARD_.z0],[17.4,0,YARD_.z0],TAR);f.quad([8.6,0,-12],[17.4,0,-12],[17.4,0,YARD_.z0],[8.6,0,YARD_.z0],AL?0x9aa2ae:0x5d6b3a);
  for(const[x0,x1,z0,z1]of[[8.7,39,YARD_.z1,YARD_.z1],[8.7,39,YARD_.z0,YARD_.z0]])f.quad(...(z0>0?[[x0,-1.2,z0+1.5],[x1,-1.2,z0+1.5],[x1,0,z0],[x0,0,z0]]:[[x1,-1.2,z0-1.5],[x0,-1.2,z0-1.5],[x0,0,z0],[x1,0,z0]]),AL?0x9aa2ae:0x5d6b3a);f.quad([40.5,-1.2,YARD_.z1],[40.5,-1.2,YARD_.z0],[39,0,YARD_.z0],[39,0,YARD_.z1],AL?0x9aa2ae:0x5d6b3a);
  const PT=0xd9d6cc,ln=(x0,z0,x1,z1)=>f.quad([x0,.012,z1],[x1,.012,z1],[x1,.012,z0],[x0,.012,z0],PT);for(let k=0;k<=7;k++)ln(33.6,-34+k*3-.06,38.6,-34+k*3+.06);for(let k=0;k<=6;k++)ln(17.8,-31+k*1.4-.05,20.4,-31+k*1.4+.05);ln(17.75,-31.05,17.85,-22.5);
  {const m=rSign(2.2,1.1,256,128,(c,W_,H_)=>{c.clearRect(0,0,W_,H_);c.fillStyle='#d9d6cc';c.textAlign='center';c.textBaseline='middle';c.font='900 74px Rubik, sans-serif';c.fillText('BIKES',W_/2,H_/2+4);});m.material.transparent=true;m.rotation.set(-Math.PI/2,0,-Math.PI/2);m.position.set(21.8,.016,-26.8);G.add(m);}
  /* ---- the building: x 8.6 to 15, z -2 to 22. An opening in the front wall is the ticket window ---- */
  const X0=8.6,X1=15,Z0=-2,Z1=22,H=AL?3.0:4.3,TW=[3.0,4.8,1.02,2.3];   /* z from, to; sill, head */
  const WALL=AL?b:b,wc=AL?0x7d7870:RED,front=(z0,z1,y0,y1)=>WALL.box(X1-.3,y0,z0,X1,y1,z1,wc,true);
  front(Z0,TW[0],-1.2,H);front(TW[1],Z1,-1.2,H);front(TW[0],TW[1],-1.2,TW[2]);front(TW[0],TW[1],TW[3],H);b.box(X0,-1.2,Z0,X0+.3,H,Z1,wc);for(const z of[Z0,Z1-.3])b.box(X0+.3,-1.2,z,X1-.3,H,z+.3,wc);solid((X0+X1)/2,(Z0+Z1)/2,(X1-X0)/2,(Z1-Z0)/2);{const[a,c]=stW(S,(X0+X1)/2,(Z0+Z1)/2);addRoof(a,c,(X1-X0)/2,(Z1-Z0)/2,S.rot);}
  /* the ticket office inside */
  g.box(X1-2.6,0,TW[0]-.8,X1-.3,.02,TW[1]+.8,0x6b4a3a);g.quad([X1-2.6,0,TW[1]+.8],[X1-2.6,0,TW[0]-.8],[X1-2.6,3,TW[0]-.8],[X1-2.6,3,TW[1]+.8],0xd8c9a0);for(const z of[TW[0]-.85,TW[1]+.8])g.box(X1-2.6,0,z,X1-.3,3,z+.05,0xc9b98e);g.quad([X1-2.6,2.95,TW[1]+.8],[X1-2.6,2.95,TW[0]-.8],[X1-.3,2.95,TW[0]-.8],[X1-.3,2.95,TW[1]+.8],0xe9dfc4);
  for(let r=0;r<4;r++)for(let c=0;c<9;c++)g.cbox(X1-2.52,1.25+r*.34,TW[0]-.45+c*.34,.12,.26,.26,[0x8a5a3a,0xd8b45a,0xa33a2e,0x3f6a55][(r*5+c*3)%4]);g.box(X1-.75,.94,TW[0]-.1,X1+.24,1.06,TW[1]+.1,TIM2,true);g.cbox(X1-.55,1.16,TW[1]-.35,.3,.2,.26,DARK);
  for(let k=0;k<=5;k++)g.cbox(X1-.16,1.95,TW[0]+k*(TW[1]-TW[0])/5,.03,.7,.03,0xc9a24a);g.cbox(X1-.16,1.6,(TW[0]+TW[1])/2,.04,.04,TW[1]-TW[0],0xc9a24a);
  for(const z of[TW[0]-.09,TW[1]+.09])g.cbox(X1+.02,1.66,z,.12,1.5,.18,CREAM,true);g.cbox(X1+.02,2.4,3.9,.14,.2,2.16,CREAM,true);l.cbox(X1-1.4,2.88,3.9,.5,.06,.5,0xffffff,true);
  /* windows and doors: front and platform sides */
  const pn=new GB(),win=(z,s,hw,y0,y1,shut)=>{const x=s>0?X1:X0,o=(a,c)=>s>0?[x+a,x+c]:[x-c,x-a],B=(q,a,c,ya,yb,za,zb,col)=>{const[x0,x1]=o(a,c);q.box(x0,ya,za,x1,yb,zb,col,true);};B(pn,0,.03,y0,y1,z-hw,z+hw,0xffffff);const fr=AL?0xe9e2d0:CREAM;for(const e of[-1,1])B(g,0,.09,y0-.08,y1+.08,z+e*(hw+.05)-.06,z+e*(hw+.05)+.06,fr);B(g,0,.09,y1,y1+.16,z-hw-.1,z+hw+.1,fr);B(g,0,.16,y0-.14,y0,z-hw-.16,z+hw+.16,fr);B(g,0,.06,y0,y1,z-.03,z+.03,fr);B(g,0,.06,(y0+y1)/2-.03,(y0+y1)/2+.03,z-hw,z+hw,fr);
    if(shut)for(const e of[-1,1]){B(g,0,.07,y0-.05,y1+.05,z+e*(hw+.38)-.26,z+e*(hw+.38)+.26,shut);B(g,.07,.09,(y0+y1)/2-.03,(y0+y1)/2+.03,z+e*(hw+.38)-.2,z+e*(hw+.38)+.2,0xf0d060);}},
    door=(z,s,col)=>{const x=s>0?X1:X0,o=(a,c)=>s>0?[x+a,x+c]:[x-c,x-a],B=(q,a,c,ya,yb,za,zb,cc)=>{const[x0,x1]=o(a,c);q.box(x0,ya,za,x1,yb,zb,cc,true);};B(g,0,.10,0,2.55,z-.72,z+.72,AL?0xe9e2d0:CREAM);B(g,.1,.13,0,2.1,z-.55,z+.55,col);B(pn,.13,.14,1.15,1.95,z-.4,z+.4,0xffffff);B(pn,.10,.12,2.18,2.45,z-.5,z+.5,0xffffff);B(g,.13,.2,1.0,1.05,z+.36,z+.44,0xd8b45a);};
  for(const z of[0,8.6,13.4,18])win(z,1,.62,.95,AL?2.35:2.9,AL?MAR:0);win(20.4,1,.5,.95,AL?2.35:2.9,AL?0:0);door(10.95,1,AL?MAR:GRN);door(3,-1,AL?MAR:GRN);door(15,-1,AL?MAR:GRN);for(const z of[-.4,6.4,9.6,11.9,18.3])win(z,-1,.62,.95,AL?2.35:2.7,AL?MAR:0);
  if(!AL){/* brick and cream: a band, corner stones, hipped slates, chimneys, a deep canopy with a sawtooth edge */
    g.box(X0-.05,3.35,Z0-.05,X1+.05,3.5,Z1+.05,CREAM,true);for(const x of[X0,X1])for(const z of[Z0,Z1])for(let k=0;k<11;k++)g.cbox(x,.2+k*.38,z,k%2?.5:.74,.34,k%2?.74:.5,CREAM);g.box(X0-.35,H,Z0-.35,X1+.35,H+.2,Z1+.35,CREAM,true);
    const R=0x4c5560,y=H+.2,t=y+2.3,xm=(X0+X1)/2,a=[X0-.35,y,Z0-.35],c=[X1+.35,y,Z0-.35],d=[X1+.35,y,Z1+.35],e=[X0-.35,y,Z1+.35],p=[xm,t,Z0+3],q=[xm,t,Z1-3];g.tri(c,a,p,R);g.tri(e,d,q,R);g.quad(d,c,p,q,R);g.quad(a,e,q,p,R);g.tube(p,q,.09,.09,6,0x8a5a48);
    for(const z of[3.4,16.6]){b.box(xm-.45,t-1.1,z-.7,xm+.45,t+1.2,z+.7,RED);g.box(xm-.55,t+1.2,z-.8,xm+.55,t+1.35,z+.8,CREAM);for(const o of[-.35,.35])g.tube([xm,t+1.35,z+o],[xm,t+1.8,z+o],.14,.11,8,0xb8694a);}
    const C0=-9,C1=25,cx=2.9;g.quad([8.6,4.2,C1],[8.6,4.2,C0],[cx,3.75,C0],[cx,3.75,C1],0xe4dcc4);g.quad([cx,3.86,C1],[cx,3.86,C0],[8.6,4.34,C0],[8.6,4.34,C1],0x59636c);for(let z=C0;z<C1-.1;z+=.34){g.quad([cx-.02,3.45,z],[cx-.02,3.45,z+.34],[cx-.02,3.9,z+.34],[cx-.02,3.9,z],CREAM);g.tri([cx-.02,3.24,z+.17],[cx-.02,3.45,z+.34],[cx-.02,3.45,z],z%.68<.34?GRN:CREAM);g.quad([cx+.02,3.45,z+.34],[cx+.02,3.45,z],[cx+.02,3.9,z],[cx+.02,3.9,z+.34],CREAM);}
    for(const z of[C0,C1])for(let k=0;k<17;k++){const x=cx+k*.336;g.box(x,3.4-(k%2?0:.12),z-.02,x+.336,3.95+k*.022,z+.02,k%2?CREAM:GRN,true);}
    for(let z=-7;z<=23;z+=6){g.tube([4.3,0,z],[4.3,.5,z],.14,.11,8,GRN);g.tube([4.3,.5,z],[4.3,3.6,z],.075,.065,8,GRN);g.cbox(4.3,3.5,z,.26,.1,.26,CREAM,true);for(const d of[-1,1]){g.tube([4.3,2.9,z],[4.3,3.75,z+d*1.0],.035,.035,5,GRN);g.tube([4.3,2.9,z],[4.3+d*.9,3.75+(d>0?.1:0),z],.035,.035,5,GRN);}pole(4.3,z,.16);
      /* hanging baskets */
      if(z<23){const B=z+3,r=mulberry(z+90);g.tube([4.0,3.75,B],[4.0,2.95,B],.012,.012,4,DARK);g.geo(new THREE.SphereGeometry(.3,10,6,0,Math.PI*2,Math.PI/2,Math.PI/2),0x5a4632,new THREE.Matrix4().setPosition(4.0,2.78,B));for(let k=0;k<34;k++){const A=r()*6.28,q=.12+r()*.28,y=2.78+(.34-q)*.6-(r()<.4?r()*.4:0);g.cbox(4.0+Math.cos(A)*q,y,B+Math.sin(A)*q,.12,.11,.12,[0x4a7a34,0x5f8f3c,0xe05a7a,0xf0c23a,0xf4f1e6,0x8a5fd0,0xe8432e][k%7],true);}}}
    {const[a,c]=stW(S,5.8,8);addRoof(a,c,2.9,17,S.rot);}}
  else{/* stone below, timber above, one broad snowy roof that comes right out over the platform */
    const y0=H,y1=5.6,xm=11.2,ov0=2.9,ov1=17.4,ry=8.6,z0=Z0-1.9,z1=Z1+1.9,sl=(x)=>x<xm?lerp(4.45,ry,(x-ov0)/(xm-ov0)):lerp(ry,5.35,(x-xm)/(ov1-xm));
    w.box(X0-.12,y0,Z0-.12,X1+.12,y1,Z1+.12,TIM);g.box(X0-.2,y0-.14,Z0-.2,X1+.2,y0+.06,Z1+.2,0x4a3020,true);
    for(const[z,k]of[[Z1+.12,1],[Z0-.12,-1]]){const P_=[[X0-.12,y1],[X1+.12,y1],[X1+.12,sl(X1)-.2],[xm,ry-.25],[X0-.12,sl(X0)-.2]].map(([x,y])=>[x,y,z]);if(k<0)P_.reverse();w.tri(P_[0],P_[1],P_[2],TIM2);w.tri(P_[0],P_[2],P_[3],TIM2);w.tri(P_[0],P_[3],P_[4],TIM2);}
    const T=.5;for(const[a,c,ya,yc]of[[ov0,xm,sl(ov0),ry],[xm,ov1,ry,sl(ov1)]]){g.quad([a,ya,z0],[c,yc,z0],[c,yc,z1],[a,ya,z1],0x3f2a1c);g.quad([a+(a===ov0?.2:0),ya+T,z1-.15],[c-(c===ov1?.2:0),yc+T,z1-.15],[c-(c===ov1?.2:0),yc+T,z0+.15],[a+(a===ov0?.2:0),ya+T,z0+.15],SN);
      for(const[z,k]of[[z1,1],[z0,-1]]){const q=(A,B,C,D,col)=>k>0?g.quad(A,B,C,D,col):g.quad(B,A,D,C,col);q([a,ya-.16,z],[c,yc-.16,z],[c,yc+.1,z],[a,ya+.1,z],0x7a5230);q([a,ya+.1,z],[c,yc+.1,z],[c,yc+T,z-k*.15],[a,ya+T,z-k*.15],SN);}}
    g.quad([ov0,sl(ov0)-.16,z0],[ov0,sl(ov0)-.16,z1],[ov0,sl(ov0)+.12,z1],[ov0,sl(ov0)+.12,z0],0x7a5230);g.quad([ov0,sl(ov0)+.12,z0],[ov0,sl(ov0)+.12,z1],[ov0+.2,sl(ov0)+T,z1-.1],[ov0+.2,sl(ov0)+T,z0+.1],SN);g.quad([ov1,sl(ov1)-.16,z1],[ov1,sl(ov1)-.16,z0],[ov1,sl(ov1)+.12,z0],[ov1,sl(ov1)+.12,z1],0x7a5230);g.quad([ov1,sl(ov1)+.12,z1],[ov1,sl(ov1)+.12,z0],[ov1-.2,sl(ov1)+T,z0+.1],[ov1-.2,sl(ov1)+T,z1-.1],SN);
    /* icicles, posts and braces, beam ends */
    {const r=mulberry(31);for(let k=0;k<70;k++){const z=lerp(z0,z1,r()),h=.12+r()*.38,x=r()<.7?ov0+.02:ov1-.02,y=sl(x)-.14;g.tube([x,y,z],[x,y-h,z],.025,.003,5,0xdfeaf2);}}
    for(let z=-1;z<=22;z+=5.75){g.cbox(4.3,2.4,z,.26,5.0,.26,TIM2);b.cbox(4.3,.3,z,.5,.6,.5,0x7d7870);for(const d of[-1,1])g.tube([4.3,3.3,z],[4.3,4.75,z+d*1.3],.08,.08,4,TIM2);g.tube([4.3,3.6,z],[6.0,5.5,z],.08,.08,4,TIM2);pole(4.3,z,.24);}for(let z=z0+.4;z<z1;z+=1.6)for(const[a,c]of[[ov0,X0],[X1,ov1]])g.quad([a,sl(a)-.26,z],[c,sl(c)-.26,z],[c,sl(c)-.26,z+.16],[a,sl(a)-.26,z+.16],0x5a3b26);
    /* balcony along the front with window boxes under snow */
    g.box(X1+.1,3.25,2,X1+1.35,3.4,20,TIM2,true);g.box(X1+1.25,4.3,2,X1+1.38,4.42,20,0x7a5230,true);g.box(X1+1.22,4.42,2,X1+1.41,4.52,20,SN);for(let z=2.1;z<20;z+=.36)g.cbox(X1+1.31,3.85,z,.05,.95,.2,z%.72<.36?0x7a5230:TIM2);for(const z of[2.1,8,14,19.9]){g.tube([X1+.05,2.4,z],[X1+1.25,3.3,z],.08,.08,4,TIM2);g.cbox(X1+1.31,3.85,z,.13,1.1,.13,TIM2);}
    for(const z of[4,8.4,12.8,17.2]){const x=X1+.12;pn.box(x,3.75,z-.45,x+.03,4.95,z+.45,0xffffff,true);for(const e of[-1,1]){g.cbox(x+.05,4.35,z+e*.5,.1,1.36,.09,0xe9e2d0,true);g.cbox(x+.05,4.35,z+e*.85,.08,1.3,.5,MAR,true);}g.cbox(x+.05,5.0,z,.1,.1,1.1,0xe9e2d0,true);g.cbox(x+.05,4.35,z,.07,1.2,.05,0xe9e2d0,true);}
    /* a clock gable over the front, with a little bell turret */
    w.box(X1-2,5.3,8.6,X1+.5,8.0,13.4,TIM2);{const y=7.6,t=9.9,x0=xm-.2,x1=X1+1.3;for(const e of[-1,1]){const q=(A,B,C,D,col)=>e>0?g.quad(A,B,C,D,col):g.quad(B,A,D,C,col);q([x1,y,11+e*3.1],[x0,y,11+e*3.1],[x0,t,11],[x1,t,11],0x3f2a1c);q([x1-.1,y+.42,11+e*2.95],[x0,y+.42,11+e*2.95],[x0,t+.42,11],[x1-.1,t+.42,11],SN);q([x0,y,11+e*3.1],[x1,y,11+e*3.1],[x1,t,11],[x0,t,11],0x5a3b26);const h=(A,B,C,D,col)=>e<0?g.quad(A,B,C,D,col):g.quad(B,A,D,C,col);h([x1,y-.12,11+e*3.1],[x1,t-.12,11],[x1,t+.1,11],[x1,y+.1,11+e*3.1],0x7a5230);h([x1,y+.1,11+e*3.1],[x1,t+.1,11],[x1-.1,t+.42,11],[x1-.1,y+.42,11+e*2.95],SN);q([x1,y+.0,11+e*3.1],[x0,y+.0,11+e*3.1],[x0,y+.42,11+e*2.95],[x1-.1,y+.42,11+e*2.95],SN);}
      w.tri([X1+.5,7.9,13.2],[X1+.5,7.9,8.8],[X1+.5,9.6,11],TIM2);}
    {const[a,c]=stW(S,5.8,10);addRoof(a,c,2.9,14,S.rot);}}
  add(pn,rlyPaneMat);
  /* ---- fence and gate along the back of the platform ---- */
  const fence=(z0,z1,x,x1)=>{const n=Math.round(Math.hypot(z1-z0,(x1??x)-x)/1.6),X=x1??x;for(let k=0;k<=n;k++){const z=lerp(z0,z1,k/n),q=lerp(x,X,k/n);g.cbox(q,.6,z,.12,1.2,.12,AL?TIM2:WHITE);if(AL)g.cbox(q,1.23,z,.17,.09,.17,SN);}const m=(z0+z1)/2,xm=(x+X)/2,lz=Math.abs(z1-z0)+.06,lx=Math.abs(X-x)+.06;for(const y of[.35,.95])g.cbox(xm,y,m,lx,.09,lz,AL?TIM:WHITE,true);if(!AL){const c=Math.round(Math.max(lz,lx)/.2);for(let k=0;k<c;k++)g.cbox(lerp(x,X,k/c),.6,lerp(z0,z1,k/c),X===x?.04:.1,1.05,X===x?.1:.04,WHITE);}};
  fence(-6.2,-39.9,8.6);fence(22,39.9,8.6);for(const z of[-39.9,39.9])fence(z,z,2.2,8.6);
  g.cbox(8.6,.8,-6.2,.24,1.7,.24,IRON);g.cbox(8.6,.8,-3.0,.24,1.7,.24,IRON);g.box(8.5,0,-3,8.7,1.1,-2,AL?TIM2:WHITE);{const q=new GB();for(const y of[.18,1.05])q.cbox(0,y,-1.47,.07,.09,2.9,IRON,true);for(let k=0;k<=10;k++)q.cbox(0,.62,-.05-k*.284,.04,.92,.04,IRON);q.tube([0,.2,-.05],[0,1.03,-2.9],.03,.03,5,IRON);q.cbox(-.05,.62,-1.47,.03,.34,.9,AL?MAR:0xc8322a,true);const m=new THREE.Mesh(q.build(),furnMat);m.position.set(8.6,.03,-3.05);G.add(m);RW.gates[S.k]={m,k:0};}
  /* the officer's desk by it */
  g.box(9.2,0,-2.75,9.9,1.02,-2.05,AL?TIM2:GRN);g.box(9.1,1.02,-2.85,10.0,1.08,-1.95,AL?0x7a5230:TIM2,true);solid(9.55,-2.4,.4,.4);
  /* ---- benches, lamps, trolleys, tubs, signs ---- */
  const bench=(x,z,yaw)=>{const c=Math.cos(yaw),s=Math.sin(yaw),P_=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],col=AL?0x8a5a34:0x3f6a55,B=(a0,a1,y0,y1,d0,d1,cc)=>{const p=[P_(a0,y0,d1),P_(a1,y0,d1),P_(a1,y1,d1),P_(a0,y1,d1),P_(a0,y0,d0),P_(a1,y0,d0),P_(a1,y1,d0),P_(a0,y1,d0)];g.quad(p[0],p[1],p[2],p[3],cc);g.quad(p[5],p[4],p[7],p[6],cc);g.quad(p[1],p[5],p[6],p[2],cc);g.quad(p[4],p[0],p[3],p[7],cc);g.quad(p[3],p[2],p[6],p[7],cc);g.quad(p[4],p[5],p[1],p[0],cc);};
    for(let k=0;k<4;k++)B(-1.05,1.05,.42,.47,-.24+k*.125,-.135+k*.125,col);for(let k=0;k<3;k++)B(-1.05,1.05,.56+k*.16,.68+k*.16,.27+k*.03,.31+k*.03,col);for(const a of[-.95,.95]){B(a-.04,a+.04,0,.42,-.2,-.12,DARK);B(a-.04,a+.04,0,1.02,.26,.34,DARK);B(a-.04,a+.04,.62,.67,-.24,.3,DARK);}for(const a of[-.55,.05,.6])g.seat(x+a*c,z-a*s,yaw,.475);solid(x+.1*s,z+.1*c,Math.abs(c)*1.0+Math.abs(s)*.2,Math.abs(s)*1.0+Math.abs(c)*.2);};
  for(const z of AL?[-.9,8.0,20.2]:[1.2,8.0,20.4])bench(8.18,z,Math.PI/2);for(const z of[-16,-24])bench(8.0,z,Math.PI/2);bench(8.0,31,Math.PI/2);if(!AL)bench(15.45,14.9+.9,-Math.PI/2);
  const lamp=(x,z,dx)=>{g.tube([x,0,z],[x,.7,z],.11,.08,8,IRON);g.tube([x,.7,z],[x,3.5,z],.055,.045,8,IRON);const X=x+dx;g.tube([x,3.45,z],[x+dx*.5,3.8,z],.035,.03,6,IRON);g.tube([x+dx*.5,3.8,z],[X,3.62,z],.03,.03,6,IRON);g.tube([X,3.66,z],[X,3.42,z],.07,.24,10,IRON,true);l.cbox(X,3.36,z,.2,.12,.2,0xffffff,true);if(AL){g.tube([X,3.70,z],[X,3.62,z],.10,.2,8,SN);}pole(x,z,.14);RW.pools.push([S,X,z,8]);};
  for(const z of[-12,-20.5,-28.5,-37,29.5,37])lamp(8.05,z,-1.0);for(const z of[-30,-14,2,20])lamp(17.0,z,1.0);
  for(const z of AL?[1.8,13]:[-4,2,8,14,20]){l.cbox(6.2,AL?4.6:3.9,z,.24,.1,.24,0xffffff,true);if(AL)g.tube([6.2,4.65,z],[6.2,6.0,z],.012,.012,4,DARK);RW.pools.push([S,6.2,z,8]);}
  const trolley=(x,z)=>{g.cbox(x,.42,z,.9,.08,1.7,RWOOD,true);for(const a of[-.4,.4])for(const d of[-.6,.6])g.tube([x+a-.03,.2,z+d],[x+a+.03,.2,z+d],.2,.2,10,DARK,true);g.tube([x-.4,.45,z-.8],[x-.4,1.1,z-1.0],.025,.025,5,DARK);g.tube([x+.4,.45,z-.8],[x+.4,1.1,z-1.0],.025,.025,5,DARK);g.tube([x-.4,1.1,z-1.0],[x+.4,1.1,z-1.0],.025,.025,5,DARK);const C=[[0x7a4a2c,.7,.42,.5],[0x3f5a78,.55,.36,.42],[0x8a2a3a,.6,.3,.4]];let y=.46;C.forEach(([c,a,h,d],k)=>{g.box(x-a/2,y,z-d/2+.15*k-.2,x+a/2,y+h,z+d/2+.15*k-.2,c);g.box(x-a/2-.005,y+h*.3,z-d/2+.15*k-.205,x+a/2+.005,y+h*.38,z+d/2+.15*k-.195,0xd8b45a);y+=h;});g.box(x-.35,.46,z+.35,x+.35,.8,z+.8,0xb98a58);solid(x,z,.5,.9);};
  trolley(7.6,-9.4);
  const tub=(x,z,r)=>{g.tube([x,0,z],[x,.5,z],.36,.44,10,AL?0x6b4529:0x8a5a3a);g.tube([x,.44,z],[x,.5,z],.42,.42,10,AL?SN:0x3a2c22,true);if(AL){for(let k=0;k<4;k++)g.tube([x,.5+k*.36,z],[x,1.15+k*.36,z],.5-k*.11,.02,9,k%2?0x2f4a30:0x3d5a49);for(let k=0;k<9;k++){const a=k*2.4,h=.62+k*.14,q=.44-k*.035;l.cbox(x+Math.cos(a)*q,h,z+Math.sin(a)*q,.05,.06,.05,0xffd890);}}else for(let k=0;k<26;k++){const a=r()*6.28,q=Math.sqrt(r())*.4;g.cbox(x+Math.cos(a)*q,.56+r()*.18,z+Math.sin(a)*q,.13,.16,.13,[0x4a7a34,0x5f8f3c,0xe05a7a,0xf0c23a,0xe8432e][k%5]);}pole(x,z,.42);};
  {const r=mulberry(5+S.k);for(const[x,z]of[[15.7,1.6],[15.7,9.7],[15.7,21.4],[8.0,-13.6],[8.0,-33],[15.7,-11.4]])tub(x,z,r);}
  if(AL){/* skis against the wall, a sledge, snow shovelled into heaps */
    for(let k=0;k<7;k++){const z=16.4+k*.22;g.tube([X1+.28,.02,z],[X1+.1,1.95,z+.03],.035,.03,4,[0xc8322a,0x2f66b8,0xf0c23a,0x3f8f8a][k%4]);}const r=mulberry(9);for(const[x,z,q]of[[38,-10,2.2],[36.5,24,2.6],[20,25.5,1.8],[10.5,-20,1.9],[13,-31,2.4],[11,25,1.7],[38,-37,2]]){const s=new THREE.SphereGeometry(1,14,7,0,Math.PI*2,0,Math.PI/2);g.geo(s,(C,X,Y,Z)=>{C.set(SN).multiplyScalar(.9+.12*Y);},new THREE.Matrix4().makeScale(q,q*.42,q*.8).setPosition(x,-.02,z));pole(x,z,q*.75);}
    for(let k=0;k<3;k++)g.cbox(X1+.5,.12+k*.0,12.6+k*.16-.16,1.3,.04,.1,RWOOD,true);}
  else{/* milk churns and a water crane for the engine */
    for(let k=0;k<4;k++){const x=7.9-(k%2)*.42,z=34+Math.floor(k/2)*.45;g.tube([x,0,z],[x,.55,z],.18,.18,10,0xa9b0b6);g.tube([x,.55,z],[x,.72,z],.18,.09,10,0xa9b0b6);g.tube([x,.72,z],[x,.8,z],.11,.11,10,0x8b9298,true);}}
  /* the engine's water tower stands the other side of the line, just past the platform */
  {const z=-46,x=-5.2,c=AL?TIM2:GRN;b.box(x-1.2,-1.9,z-1.2,x+1.2,1.6,z+1.2,AL?0x7d7870:RED);g.box(x-1.5,1.6,z-1.5,x+1.5,3.4,z+1.5,c,true);g.box(x-1.6,3.3,z-1.6,x+1.6,3.45,z+1.6,AL?SN:CREAM,true);g.tube([x+1.5,1.9,z],[x+3.5,2.1,z],.10,.10,7,DARK);g.tube([x+3.5,2.1,z],[x+3.5,1.2,z],.12,.10,7,0x4a4038,true);for(let k=0;k<3;k++)g.box(x-1.52,1.8+k*.5,z-1.52,x+1.52,1.86+k*.5,z+1.52,DARK,true);solid(x,z,1.3,1.3);}
  /* name boards facing the train, an arrow to the tickets, and what's where */
  const nameTex=(c,W_,H_)=>{c.fillStyle=AL?'#7a2434':'#24443c';c.fillRect(0,0,W_,H_);c.strokeStyle=AL?'#f0d060':'#f0e6cc';c.lineWidth=12;c.strokeRect(16,16,W_-32,H_-32);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';let s=128;c.font='800 '+s+'px Rubik, sans-serif';const t=S.name.toUpperCase();while(c.measureText(t).width>W_-110)c.font='800 '+(--s)+'px Rubik, sans-serif';c.fillText(t,W_/2,H_/2+6);};
  const nm=canTex(1024,220,nameTex),nmM=new THREE.MeshLambertMaterial({map:nm,emissive:0xffffff,emissiveMap:nm,emissiveIntensity:.14});signMats.push(nmM);RW.nm=RW.nm||[];
  const board=(x,z,ry,wd,y,m,posts)=>{const h=wd*.215,P_=new THREE.Group();const p=new GB();p.cbox(0,y,-.05,wd+.14,h+.14,.08,DARK,true);if(posts)for(const e of[-1,1])p.box(e*wd*.42-.05,-.1,-.1,e*wd*.42+.05,y+h/2,-.02,IRON);if(AL&&posts)p.box(-wd/2-.1,y+h/2+.07,-.16,wd/2+.1,y+h/2+.17,.05,SN);P_.add(new THREE.Mesh(p.build(),furnMat));const q=new THREE.Mesh(new THREE.PlaneGeometry(wd,h),m);q.position.set(0,y,0);P_.add(q);P_.position.set(x,0,z);P_.rotation.y=ry;G.add(P_);};
  for(const z of[-18.5,34.6])board(8.35,z,-Math.PI/2,3.6,2.25,nmM,true);board(8.5,AL?13.4+1.5:12.6+.3,-Math.PI/2,2.6,3.0,nmM);board(X1+(AL?1.5:.12),AL?11:11,Math.PI/2,AL?3.6:4.2,AL?5.2:3.95,nmM);
  /* the sign over the ticket window */
  {const t=canTex(512,96,(c,W_,H_)=>{c.fillStyle=AL?'#7a2434':'#24443c';c.fillRect(0,0,W_,H_);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='800 58px Rubik, sans-serif';c.fillText('TICKETS',W_/2,H_/2+4);}),m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.356),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3}));m.position.set(X1+.13,2.72,3.9);m.rotation.y=Math.PI/2;g.box(X1,2.5,2.9,X1+.12,2.94,4.9,DARK,true);G.add(m);}
  {const t=canTex(512,300,(c,W_,H_)=>{c.fillStyle='#f4efe0';c.fillRect(0,0,W_,H_);c.strokeStyle=AL?'#7a2434':'#24443c';c.lineWidth=10;c.strokeRect(10,10,W_-20,H_-20);c.fillStyle='#22262c';c.textAlign='center';c.textBaseline='middle';c.font='800 46px Rubik, sans-serif';c.fillText(S.k?'Trains to Aldmoor':'Trains to Norvale',W_/2,62);c.font='600 34px Rubik, sans-serif';(S.k?['Show your ticket','at the gate','Bikes ride in the van,','at the front']:['Have your ticket and','your visa ready','Bikes ride in the van,','at the front']).forEach((q,i)=>c.fillText(q,W_/2,120+i*42));}),m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.88),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.2}));m.position.set(9.6,1.75,-7.16);m.rotation.y=0;for(const x of[9.0,10.2])g.box(x-.04,0,-7.26,x+.04,2.25,-7.18,IRON);g.box(8.82,1.28,-7.24,10.38,2.22,-7.18,DARK,true);G.add(m);solid(9.6,-7.22,.8,.1);}
  /* departures: one picture, shown by the ticket window and on the platform */
  {const c=document.createElement('canvas');c.width=768;c.height=320;const t=new THREE.CanvasTexture(c);t.anisotropy=8;const m=new THREE.MeshBasicMaterial({map:t,color:0xe6e2da});RW.boards[S.k]={c,t,s:''};
   const put=(x,y,z,ry,w_)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w_,w_*320/768),m);q.position.set(x,y,z);q.rotation.y=ry;G.add(q);};put(X1+.13,1.78,6.55+.0,Math.PI/2,1.7);g.box(X1,1.36,5.63,X1+.12,2.2,7.47,DARK,true);
   const y=AL?3.35:3.05;for(const e of[-1,1])put(6.1,y,AL?-4.2+e*.09:-5+e*.09,e>0?0:Math.PI,2.1);g.cbox(6.1,y,AL?-4.2:-5,2.26,1.04,.14,DARK,true);for(const x of[5.2,7.0])g.tube([x,y+.5,AL?-4.2:-5],[x,AL?5.4:4.1,AL?-4.2:-5],.025,.025,5,DARK);if(AL){g.cbox(6.1,5.4,-4.2,2.2,.08,.12,TIM2,true);for(const x of[4.95,7.25]){g.cbox(x,2.7,-4.2,.14,5.4,.14,TIM2);pole(x,-4.2,.15);}g.box(4.6,5.44,-4.6,7.6,5.6,-3.8,SN,true);}}
  /* clocks that keep the game's time */
  const clock=(x,y,z,ry,r)=>{const q=new THREE.Group(),t=canTex(256,256,(c)=>{c.fillStyle='#f7f3e6';c.beginPath();c.arc(128,128,126,0,7);c.fill();c.strokeStyle='#22262c';c.lineWidth=9;c.beginPath();c.arc(128,128,121,0,7);c.stroke();for(let k=0;k<12;k++){const a=k*Math.PI/6;c.lineWidth=k%3?6:13;c.beginPath();c.moveTo(128+Math.sin(a)*109,128-Math.cos(a)*109);c.lineTo(128+Math.sin(a)*(k%3?94:84),128-Math.cos(a)*(k%3?94:84));c.stroke();}}),
     d=new THREE.Mesh(new THREE.CircleGeometry(r,28),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.35}));q.add(d);const hand=(l,w_)=>{const h=new THREE.Mesh(new THREE.BoxGeometry(w_,l,.01),new THREE.MeshBasicMaterial({color:0x1a1c22}));h.geometry.translate(0,l*.42,0);h.position.z=.012;q.add(h);return h;};const a=hand(r*.6,r*.09),b_=hand(r*.88,r*.06);b_.position.z=.02;q.position.set(x,y,z);q.rotation.y=ry;G.add(q);RW.clocks.push([a,b_,S]);};
  if(AL)clock(X1+.53,8.25,11,Math.PI/2,.78);for(const e of[-1,1])clock(6.1,AL?3.2:3.3,(AL?16.4:-7.9)+e*.09,e>0?0:Math.PI,.3);{const z=AL?16.4:-7.9,y=AL?3.2:3.3;g.tube([6.1,y,z-.085],[6.1,y,z+.085],.33,.33,18,DARK);g.tube([6.1,y+.3,z],[6.1,AL?6.0:4.05,z],.02,.02,5,DARK);}
  add(b,stnMat,true);add(w,stnMat,true);add(g,furnMat,true);add(f,flagMat);add(l,glowMat);
  /* pools of light under the lamps */
  {const L=RW.pools.filter(p=>p[0]===S),im=new THREE.InstancedMesh(poolG,poolMat,L.length);im.frustumCulled=false;im.renderOrder=2;L.forEach(([,x,z,q],i)=>{_o.position.set(x,-.05,z-2.4*q/19);_o.rotation.set(0,0,0);_o.scale.set(q/19,1,q/19);_o.updateMatrix();im.setMatrixAt(i,_o.matrix);});G.add(im);POOLS.add(im);}
  /* who's here */
  const r=mulberry(61+S.k),P_=[];P_.push(look(r,{kind:'staff',top:AL?0x7a2434:0x24443c,leg:0x1c2230,hair:AL?0x8e8a86:0x4a3222,skin:.25,size:1,x:X1-1.35,z:3.9,yaw:-Math.PI/2,pose:3}));
  for(const[x,z,yaw,pose,y]of[[7.0,-17,1.9,1],[6.4,-17.7,-1.2,4],[8.05,AL?7.4:7.4,Math.PI/2,11],[8.05,-24.5,Math.PI/2,10.3],[6.9,17,1.4,0],[7.2,28,1.8,1],[24,9,2.2,1]])P_.push(look(r,{x,z,yaw,pose,y:pose>=10?-.0:0}));
  P_.push(look(r,{kind:'coat',top:AL?0x7a2434:0x2f3f63,leg:0x1c2230,hair:0x1c2230,skin:.4,size:1.02,x:7.3,z:-31,yaw:1.4,pose:3}));
  S.ppl=new THREE.Group();standing(P_,S.ppl,false);G.add(S.ppl);
  const o=S.off={look:{kind:'coat',top:AL?0x243a5a:0x7a2434,leg:0x1c2230,hair:0x1c2230,skin:.3+S.k*.3,size:1,phase:S.k*2},x:9.55,z:-3.05,home:-Math.PI/2-.0,yaw:-Math.PI/2,pose:3,nod:0};S.offM=crowd(BODY.coat,pplMat,1);S.offM.count=1;G.add(S.offM);o.x=9.35;o.z=-1.55;o.home=-2.2;o.yaw=o.home;
  S.place={x:S.x,z:S.z};YARDS.push(...[[27,-26],[27,-6],[27,14]].map(([x,z])=>{const q=stW(S,x,z);return{x:q[0],z:q[1],r:13};}));}
for(const S of STNS)if(S.tx!==undefined)railStation(S);

/* which level bit of a station is this: 'plat', 'yard' or null. d: a margin outwards */
function stnAt(x,z,d){for(const S of STNS){if(S.tx===undefined||Math.abs(x-S.x)>75||Math.abs(z-S.z)>75)continue;const[a,b]=stL(S,x,z),m=d||0;if(a>PLAT.x0-m&&a<=PLAT.x1&&Math.abs(b)<=40+m)return{S,x:a,z:b,on:'plat'};if(a>PLAT.x1-m&&a<YARD_.x1+m&&b>YARD_.z0-m&&b<YARD_.z1+m)return{S,x:a,z:b,on:'yard'};}return null;}
/* you can walk out along the viaduct, between its parapets, but not into the tunnel */
const VIA=(()=>{const L=RAIL.pts,a=L.findIndex(p=>p.br);if(a<0)return null;let b=a;while(b<L.length-1&&L[b+1].br)b++;for(let i=a;i<=b;i++)for(const s of[-1,1])addRect(L[i].x-L[i].tz*s*4.8,L[i].z+L[i].tx*s*4.8,.25,5.2,Math.atan2(L[i].tx,L[i].tz),L[i].y-3,L[i].y+3);return{a,b,x0:Math.min(L[a].x,L[b].x)-9,x1:Math.max(L[a].x,L[b].x)+9,z0:L[b].z,z1:L[a].z};})();
for(const q of PORTALS)if(q.rail)addRect(q.x+q.tx*1.5,q.z+q.tz*1.5,4.6,.5,Math.atan2(q.tx,q.tz),q.y-3,q.y+5);
{const d0=deckAt;deckAt=(x,z,y)=>{if(VIA&&y!==undefined&&x>VIA.x0&&x<VIA.x1&&z>VIA.z0&&z<VIA.z1){const L=RAIL.pts;let i=clamp(VIA.a+Math.floor((VIA.z1-z)/(VIA.z1-VIA.z0)*(VIA.b-VIA.a)),VIA.a,VIA.b-1);while(i>VIA.a&&L[i].z<z)i--;while(i<VIA.b-1&&L[i+1].z>z)i++;const p=L[i],q=L[i+1],t=clamp((p.z-z)/(p.z-q.z),0,1),h=lerp(p.y,q.y,t);if(Math.abs(x-lerp(p.x,q.x,t))<4.9&&y>h-3)return h-.2;}
  if(x<22400&&x>20600&&z<-14900&&z>-25000){const q=stnAt(x,z);if(q)return q.S.y;}return d0?d0(x,z,y):null;};}

/* ---- every frame ---- */
const railClock=h=>{h=((h%24)+24)%24;const m=Math.floor(h*60);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
function drawDepartures(S){const B=RW.boards[S.k],t=TRN.t,n=nextTrain(S.k,t),L=[];let go=n.go,bd=n.board;for(let i=0;i<3;i++){L.push([railClock(W.hour+go*.025),S.k?'Larch Cross':'Varnholt',i?mmss(go):bd<=0?'Boarding '+mmss(go-TRAIN_SHUT):mmss(go),!i&&bd<=0]);go+=RUN.H;bd+=RUN.H;}
  const s=JSON.stringify(L);if(s===B.s)return;B.s=s;const g=B.c.getContext('2d');g.fillStyle='#0b0f16';g.fillRect(0,0,768,320);g.textBaseline='middle';g.textAlign='left';g.fillStyle='#ffb347';g.font='800 40px Rubik, sans-serif';g.fillText('Departures',26,40);g.textAlign='right';g.fillStyle='#fff';g.font='700 38px Rubik, sans-serif';g.fillText(railClock(W.hour),742,40);
  L.forEach(([a,b,c,on],i)=>{const y=108+i*72;g.fillStyle=i%2?'#0b0f16':'#141b26';g.fillRect(14,y-32,740,64);g.fillStyle=on?'#7cf2a0':i?'#c8d0da':'#fff';g.font='800 40px Rubik, sans-serif';g.textAlign='left';g.fillText(a,28,y+2);g.fillText(b,170,y+2);g.textAlign='right';g.fillStyle=on?'#7cf2a0':'#5fe3ff';g.font='700 '+(on?34:38)+'px Rubik, sans-serif';g.fillText(c,740,y+2);});B.t.needsUpdate=true;}
function updateRailway(dt){const x=camera.matrixWorld.elements[12],z=camera.matrixWorld.elements[14];layRail(x,z);
  glowMat.color.setScalar(.55+.45*Math.min(1,FX.night.value*2));
  for(const q of RW.sig){const n=Math.hypot(q.x-x,q.z-z)<900;q.g.visible=n;if(!n)continue;let go=false;for(const T of TRN.L){const d=(q.s-T.s)*q.dir;if(T.dir===q.dir&&d>-6&&d<1250&&(T.st<0||T.left<14))go=true;}q.k=lerp(q.k,go?1:0,Math.min(1,(dt||.1)*3));q.a.rotation.z=q.k*.85;q.l.material.color.setHex(q.k>.5?0x40ff80:0xff3020);}
  RW.t-=Math.max(dt,.016);const slow=RW.t<0;if(slow)RW.t=.5;
  for(const S of STNS){const d=Math.hypot(S.x-x,S.z-z);S.G.visible=d<2300;S.ppl.visible=d<350;S.offM.visible=d<350;if(d>500)continue;if(slow)drawDepartures(S);
    const g=RW.gates[S.k],open=TRV.pass&&TRV.pass.k===S.k||[...COOP.mates.values()].some(m=>m.s.gate===S.k);g.k=lerp(g.k,open?1:0,Math.min(1,(dt||.1)*4));g.m.rotation.y=-g.k*1.5;officerLooks(S,dt||0);}
  const h=W.hour%12/12*6.2832,m=W.hour%1*6.2832;for(const[a,b,S]of RW.clocks)if(S.G.visible){a.rotation.z=-h;b.rotation.z=-m;}}
/* the officer at the gate looks at whoever's nearest, and nods them through */
const _on=new THREE.Matrix4();
function officerLooks(S,dt){const o=S.off,m=S.offM,[x,z]=stL(S,bodyX(),bodyZ()),d=Math.hypot(x-o.x,z-o.z);o.nod=Math.max(0,o.nod-dt);const want=d<8?Math.atan2(-(x-o.x),-(z-o.z)):o.home,a=turn_(o.yaw,want,Math.min(1,dt*5)),pose=TRV.pass&&TRV.pass.k===S.k?2:d<4?4:3,n=o.nod>0?Math.sin((1.1-o.nod)/1.1*Math.PI*2)**2*.1:0;
  if(o.set&&Math.abs(a-o.yaw)<.001&&pose===o.pose&&n===o.n)return;o.set=1;o.yaw=a;o.pose=pose;o.n=n;putPerson(m,0,o.look,o.x,0,o.z,a,0,pose);if(n){m.getMatrixAt(0,_on);_on.multiply(_rlm.makeRotationX(-n));m.setMatrixAt(0,_on);}m.instanceMatrix.needsUpdate=true;for(const k of['iTop','iLeg','iHair','iMisc','iVar'])m.geometry.attributes[k].needsUpdate=true;}
