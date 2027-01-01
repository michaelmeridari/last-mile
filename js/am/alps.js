/* ---------- Norvale: what stands along its roads ----------
   Banks and cuttings drawn finely beside every road (the ground tiles are too coarse for a mountainside), stone walls and
   guard rails on the drop side, tunnels, the avalanche gallery, viaducts, snow poles, signs, frozen lakes and falling snow.
   All built a terrain tile at a time, apart from the few big things. */
const NVR_AT=new Map(),nvPut=(M,x,z,v)=>{const k=Math.floor(x/TILE)+','+Math.floor(z/TILE);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(v);};
const stoneMat=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0,side:THREE.DoubleSide,vertexColors:true}),{photo:'stone',key:'alpstone',frag:'',color:`{vec3 gn=abs(normalize(cross(dFdx(vWP),dFdy(vWP))+vec3(1e-9)));vec2 p=vec2(vWP.x*.72+vWP.z*.69,vWP.y),a=fwidth(p);if(gn.y<.7&&diffuseColor.r<.6){float row=floor(p.y/.21),w=.40;p.x+=h21(vec2(row,3.))*4.;vec2 q=vec2(p.x/w,p.y/.21),e=abs(fract(q)-.5);float f=smoothstep(.4,.08,max(a.x,a.y));
   diffuseColor.rgb*=(.84+.24*vn(vWP.xz*.4+vWP.y))*(1.+f*((h21(floor(q))-.5)*.42-.45*smoothstep(.42,.5,max(e.x,e.y))));}else diffuseColor.rgb*=.93+.1*vn(vWP.xz*1.7);}`});
/* something big that's always there, drawn when it's near enough (cullRoads in net.js) */
function nvBig(m){m.geometry.computeBoundingSphere();m.updateMatrix();m.matrixAutoUpdate=false;scene.add(m);ROADMESHES.push(m);_rcx=1e9;return m;}
const STONE=0x7d7870,STONE2=0x8d877c,SNOWC=0xcfd8e6;
/* everything here that only Norvale needs, one thing at a time, once you're within reach of it (js/lands.js) */
const nvLater=fn=>soon({land:'norvale'},fn);
/* ---- 1. the ground beside the roads and the railway ---- */
const ST_E=[-.7,.35,1.3,2.1,3.1,5,7.5,10,12.5,15.2,18,21.5,25,28.5,32,34];
{const add=(P_,half,rail,r)=>{for(let i=1;i<P_.length;i++){const a=P_[i-1],b=P_[i];if(r&&r.tunnel||a.br&&b.br||a.tun&&b.tun)continue;if(!rail&&b.z>NV_Z&&a.z>NV_Z)continue;nvPut(NVR_AT,(a.x+b.x)/2,(a.z+b.z)/2,{P:P_,i,half,rail,r});}};
 for(const r of NVROADS)add(r.pts,r.wide||r.half,false,r);add(RAIL.pts,RAIL.half,true,null);if(RAIL2.len)add(RAIL2.pts.filter(p=>p.x<WB.x1+12),RAIL2.half,true,null);add(SLT.pts,SLT.half,false,null);for(const r of ROADS)if(r.name==='A5'&&r.pts[r.n-1].z<NV_Z)add(r.pts,r.half,false,r);}
/* how far out from the edge the ground is still nearer to this bit of road than to any other: strips meet half way.
   Were they to stop short, you'd look down between them on to the big squares, which lie a metre or two lower beside every road */
function stripReach(x,z,nx,nz,half,max){if(!NVG.get(nvKey(Math.floor(x/NV_C),Math.floor(z/NV_C))))return max;
  /* is something else nearer, e metres out? Past the end of a road there's no strip to meet */
  const past=e=>{const px=x+nx*(half+e),pz=z+nz*(half+e),L=NVG.get(nvKey(Math.floor(px/NV_C),Math.floor(pz/NV_C)));if(!L)return false;for(let k=0;k<L.length;k++){const s=L[k];if(s.tun||s.br)continue;let t=((px-s.ax)*s.dx+(pz-s.az)*s.dz)/s.l2;if(t<0&&!s.j0||t>1&&!s.j1)continue;t=t<0?0:t>1?1:t;if((t===0||t===1)&&Math.abs(s.ax+t*s.dx-x)+Math.abs(s.az+t*s.dz-z)<1.2)continue;const ex=s.ax+t*s.dx-px,ez=s.az+t*s.dz-pz;if(Math.sqrt(ex*ex+ez*ez)-s.half<e-.5)return true;}return false;};
  /* and exactly where that begins, and a little further, so the two strips overlap and no gap's left between them at a street corner or in the bends */
  for(let e=2;e<=max;e+=3)if(past(e)){let a=Math.max(-.7,e-3),b=e;for(let k=0;k<5;k++){const m=(a+b)/2;past(m)?b=m:a=m;}return Math.min(max,a+(a>3?.9:.3));}
  return max;}
TILE_HOOKS.push({*build(ti,tj){const L=NVR_AT.get(ti+','+tj);if(!L)return null;const pos=[],col=[],aF=[],idx=[],ox=ti*TILE,oz=tj*TILE,N=ST_E.length;
  /* its outer edge goes over bit by bit to the height of the big squares as they're drawn, so it slides in under them and doesn't stand out in steps */
  const QH=new Map(),node=(i,j)=>{const k=i*65536+j;let h=QH.get(k);if(h===undefined)QH.set(k,h=tileH(i*12.5,j*12.5,12.5));return h;},
    big=(x,z)=>{const u=x/12.5,v=z/12.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;return a+b<1?node(i,j)*(1-a-b)+node(i+1,j)*a+node(i,j+1)*b:node(i+1,j+1)*(a+b-1)+node(i,j+1)*(1-a)+node(i+1,j)*(1-b);},
    out=(x,z,h,e)=>e>15&&z<NV_Z-15?h+clamp(big(x,z)+.03-h,-.7,.7)*smooth(15,28.5,e):h;   /* never far from where your feet are */
  /* one row of corners across each side of the road at every sample, shared by the pieces either side of it */
  const rows=new Map(),row=(q,i,s)=>{const k=i*2+(s>0?1:0);let M=rows.get(q.P);if(!M)rows.set(q.P,M=new Map());if(M.has(k))return M.get(k);const p=q.P[i],nx=-p.tz*s,nz=p.tx*s,R=stripReach(p.x,p.z,nx,nz,q.half,34),b=pos.length/3;
    for(let n=0;n<N;n++){const e=Math.min(ST_E[n],R),x=p.x+nx*(q.half+e),z=p.z+nz*(q.half+e);let h=n===0?p.y-.05:groundH(x,z)-nvFine(x,z,5)-(nvTrail&&TR.dist(x,z)<27?.6:0);if(q.rail&&n<2)h=p.y-.24;if(R>=32){h=out(x,z,h,e);if(n===N-1)h-=1.6;}pos.push(x-ox,h,z-oz);
      if(z<NV_Z){col.push(.7,.74,.8);aF.push(-1);}else{const c=colourAt(x,z,h,0);col.push(c.r,c.g,c.b);aF.push(0);}}
    M.set(k,b);return b;};
  const fill=stripFill(pos,idx,[[col,3],[aF,1]],ox,oz,N,(x,z)=>groundH(x,z)-nvFine(x,z,5));
  let qn=0;for(const q of L){if(++qn%8===0)yield;for(const s of[-1,1]){fill(row(q,q.i-1,s),row(q,q.i,s),s);}
    /* where a road stops, or leaves the ground for a viaduct, the strip carries on round its end */
    for(const o of[-1,1]){const j=o>0?q.i:q.i-1,p=q.P[j],m=q.P[j+o],K=10,W=N+3;if(!q.r&&!q.rail||(m?!(p.br&&m.br):PORTALS.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<3)))continue;const b=pos.length/3;
      for(let k=0;k<=K;k++){const a=k/K*Math.PI,c=Math.cos(a),n=Math.sin(a)*o,dx=-p.tz*c+p.tx*n,dz=p.tx*c+p.tz*n,R=stripReach(p.x,p.z,dx,dz,q.half,34);
        for(let i=0;i<W;i++){const e=i<3?-q.half*(1-i/3):Math.min(ST_E[i-3],R),x=p.x+dx*(q.half+e),z=p.z+dz*(q.half+e);let h=groundH(x,z)-nvFine(x,z,5);if(R>=32){h=out(x,z,h,e);if(i===W-1)h-=1.6;}/* never up through the deck that carries on from here */if(m){const u=x-p.x,w=z-p.z,al=(u*p.tx+w*p.tz)*o;if(al>0&&Math.abs(-u*p.tz+w*p.tx)<q.half+.9)h=Math.min(h,p.y+(m.y-p.y)*Math.min(4,al/Math.max(1,Math.abs(m.s-p.s)))-.4);}pos.push(x-ox,h,z-oz);if(z<NV_Z){col.push(.7,.74,.8);aF.push(-1);}else{const c=colourAt(x,z,h,0);col.push(c.r,c.g,c.b);aF.push(0);}}
        if(k)for(let i=1;i<W;i++){const A=b+(k-1)*W+i-1,C=b+k*W+i-1;o>0?idx.push(A,A+1,C,A+1,C+1,C):idx.push(A,C,A+1,A+1,C,C+1);}}}
    if(q.rail){const a=row(q,q.i-1,-1),b=row(q,q.i-1,1),c=row(q,q.i,-1),d=row(q,q.i,1);idx.push(a,b,c,b,d,c);}}
  yield;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('aF',new THREE.Float32BufferAttribute(aF,1));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,terrainMat);m.receiveShadow=true;m.userData.own=true;const G=new THREE.Group();G.position.set(ox,0,oz);G.add(m);G.userData.long=true;return G;}});

/* the fine sheets (NVFINE in norvale.js): a corner every metre, lying exactly where your feet go */
/* where one road runs into another out in the country, the strips beside the two of them met in folds and flaps: there's one of these over each of those, and one round the bay by the sled dogs */
{const C=[];for(const r of NVROADS){if(r.tunnel||r.cls==='street'||r.cls==='roundabout')continue;for(const p of[r.pts[0],r.pts[r.n-1]]){if(p.br||p.z>NV_Z-60)continue;const pl=placeOf(p.x,p.z);if(Math.hypot(p.x-pl.x,p.z-pl.z)<pl.R*.95)continue;
   if(!NVROADS.some(q=>q!==r&&!q.tunnel&&q.pts.some(o=>Math.abs(o.x-p.x)<14&&Math.abs(o.z-p.z)<14&&Math.abs(o.y-p.y)<4)))continue;if(C.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<60)||NVFINE.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<c.r+58)||PORTALS.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<75))continue;C.push({x:p.x,z:p.z,r:56,core:44});}}
 NVFINE.push(...C,{x:22872,z:-27698,r:42,core:31});}
for(const q of NVFINE)soon({land:'norvale',x:q.x,z:q.z,r:1500,must:250},function*(){const S=q.r<60?.8:1,n=Math.ceil(q.r*2/S)+1,x0=q.x-q.r,z0=q.z-q.r,pos=[],nor=[],col=[],aF=[],idx=[],at=new Int32Array(n*n).fill(-1);
  for(let j=0;j<n;j++){if(j%5===4)yield;for(let i=0;i<n;i++){const x=x0+i*S,z=z0+j*S,d=Math.hypot(x-q.x,z-q.z);if(d>q.r)continue;const h=groundH(x,z),hx=(groundH(x+1.2,z)-groundH(x-1.2,z))/2,hz=(groundH(x,z+1.2)-groundH(x,z-1.2))/2,l=Math.hypot(hx,1.2,hz);nvRaw(x,z);const ice=NVI.ice;
      at[j*n+i]=pos.length/3;pos.push(x-q.x,h-(d>q.r-S*1.5?.9:0)-(ice&&h<=ice.lev+.01?.5:0),z-q.z);nor.push(-hx/l,1.2/l,-hz/l);col.push(.7,.74,.8);aF.push(-1-nvTree(x,z,h,l>0?Math.hypot(hx,hz)/1.2:0));}}
  for(let j=1;j<n;j++)for(let i=1;i<n;i++){const a=at[(j-1)*n+i-1],b=at[(j-1)*n+i],c=at[j*n+i-1],d=at[j*n+i];if(a<0||b<0||c<0||d<0)continue;/* cut each square along the slope, not across it, or a steep bank has teeth */const y=k=>pos[k*3+1];if(Math.abs(y(a)-y(d))<Math.abs(y(b)-y(c)))idx.push(a,c,d,a,d,b);else idx.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();for(const[k,A,s]of[['position',pos,3],['normal',nor,3],['color',col,3],['aF',aF,1]])g.setAttribute(k,new THREE.Float32BufferAttribute(A,s));g.setIndex(idx);const m=new THREE.Mesh(g,terrainMat);m.position.set(q.x,0,q.z);m.receiveShadow=true;nvBig(m);});

/* ---- 2. barriers on the drop side ---- */
const NVBARR=new Map();
nvLater(function*(){for(const r of NVROADS){if(r.tunnel||r.cls==='street')continue;for(const s of[-1,1]){yield;
    const need=[],open=[];for(let i=0;i<r.n;i++){const p=r.pts[i];if(i%120===119)yield;need.push((p=>{if(p.br)return false;const at=e=>groundH(p.x-p.tz*s*(r.half+e),p.z+p.tx*s*(r.half+e));return p.y-at(7)>2.3||p.y-at(12)>5;})(p));open.push((p=>{const x=p.x-p.tz*s*(r.half+1.4),z=p.z+p.tx*s*(r.half+1.4),q=roadAt(x,z,p.y);return!(q&&q.d<q.r.half+1.2&&Math.abs(q.y-p.y)<3)&&!RS.on(x,z);})(p));}
    const f=need.map((_,i)=>open[i]&&(need[i]||need[i-1]||need[i+1]||need[i-2]||need[i+2]));
    for(let i=0;i<r.n;i++){if(!f[i])continue;let j=i;while(j<r.n-1&&f[j+1])j++;if(j-i>=4)for(let k=i+1;k<=j;k++){const a=r.pts[k-1],b=r.pts[k];nvPut(NVBARR,(a.x+b.x)/2,(a.z+b.z)/2,{r,k,s,a:k===i+1,z:k===j,rail:r.cls==='a'||r.cls==='dual'});
          const o=r.half+.95;addRect((a.x+b.x)/2-(a.tz+b.tz)/2*s*o,(a.z+b.z)/2+(a.tx+b.tx)/2*s*o,.3,(b.s-a.s)/2+.3,Math.atan2(b.x-a.x,b.z-a.z),a.y-2.5,a.y+3);}
      i=j;}}}});
TILE_HOOKS.push({build(ti,tj){const L=NVBARR.get(ti+','+tj);if(!L)return null;const ox=ti*TILE,oz=tj*TILE,g=new GB(),h=new GB();
  for(const q of L){const{r,k,s}=q,a=r.pts[k-1],b=r.pts[k],at=(p,o,y)=>[p.x-p.tz*s*(r.half+o)-ox,p.y+y,p.z+p.tx*s*(r.half+o)-oz],quad=(G,A,B,C,D,c)=>s>0?G.quad(A,B,C,D,c):G.quad(B,A,D,C,c);
    if(q.rail){   /* steel: a ribbed beam on posts */
      for(const[y0,y1,o]of[[.45,.56,.86],[.56,.68,.92],[.68,.80,.86]]){quad(h,at(b,.86,y0),at(a,.86,y0),at(a,o,y1),at(b,o,y1),0xa4abb2);quad(h,at(a,.95,y0),at(b,.95,y0),at(b,.95,y1),at(a,.95,y1),0x7d848b);}
      quad(h,at(b,.86,.80),at(a,.86,.80),at(a,.95,.80),at(b,.95,.80),SNOWC);const c=at(a,1.0,0);h.box(c[0]-.06,c[1]-.6,c[2]-.06,c[0]+.06,c[1]+.72,c[2]+.06,0x7a8087);continue;}
    const v=(k%7===0?.06:0),T=.78+v,I=.72,O=1.18;
    quad(g,at(b,I,-.5),at(a,I,-.5),at(a,I,T),at(b,I,T),STONE);quad(g,at(a,O,-2.2),at(b,O,-2.2),at(b,O,T),at(a,O,T),STONE);quad(g,at(b,I,T),at(a,I,T),at(a,O,T),at(b,O,T),SNOWC);
    /* a lip of snow along the top, and the ends */
    quad(g,at(b,I-.05,T-.02),at(a,I-.05,T-.02),at(a,I+.06,T+.09),at(b,I+.06,T+.09),SNOWC);quad(g,at(b,I+.06,T+.09),at(a,I+.06,T+.09),at(a,O+.03,T+.05),at(b,O+.03,T+.05),SNOWC);
    if(q.a)quad(g,at(a,I,-.5),at(a,O,-.5),at(a,O,T),at(a,I,T),STONE2);if(q.z)quad(g,at(b,O,-.5),at(b,I,-.5),at(b,I,T),at(b,O,T),STONE2);}
  const G=new THREE.Group();G.position.set(ox,0,oz);for(const[q,m]of[[g,stoneMat],[h,furnMat]])if(q.k){const M=new THREE.Mesh(q.build(),m);M.userData.own=true;M.castShadow=GFX.q>=2;M.receiveShadow=true;G.add(M);}G.userData.long=true;return G;}});

/* ---- 3. tunnels: a lined bore, a stone face at each end, and the snow lying over it ---- */
/* the arch, from one foot over to the other: [across, up] */
const archPts=(hw,hh,n)=>{const o=[[-hw,0],[-hw,hh*.52]];for(let i=1;i<n;i++){const a=Math.PI*(1-i/n);o.push([Math.cos(a)*hw,hh*.52+Math.sin(a)*hh*.48]);}o.push([hw,hh*.52],[hw,0]);return o;};
/* floor: how wide the road is; the rest of the way to the walls is a raised kerb */
function boreMesh(P_,hw,hh,floor){const A=archPts(hw,hh,10);if(floor){A[0]=[-hw,.17];A[A.length-1]=[hw,.17];A.unshift([-floor+.1,0],[-floor+.1,.17]);A.push([floor-.1,.17],[floor-.1,0]);}const pos=[],idx=[],m=A.length;for(let i=0;i<P_.length;i++){const p=P_[i];for(const[u,v]of A)pos.push(p.x-p.tz*u,p.y+v-.05,p.z+p.tx*u);if(i)for(let k=1;k<m;k++){const a=(i-1)*m+k-1,b=i*m+k-1;idx.push(a,a+1,b,b,a+1,b+1);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return new THREE.Mesh(g,tunnelMat);}
nvLater(function*(){for(const r of NVROADS){if(!r.tunnel)continue;for(let i0=0;i0<r.n-1;i0+=60){const m=boreMesh(r.pts.slice(i0,Math.min(r.n,i0+61)),r.half+1.6,r.half>8?8.6:6.6,r.half);nvBig(m);
    const g=new GB();for(let k=i0;k<Math.min(r.n,i0+60);k+=3){const p=r.pts[k],s=(k/3)%2?1:-1,o=r.half*.62;g.at(p.x-p.tz*s*o,p.y+(r.half>8?7.2:5.55),p.z+p.tx*s*o,Math.atan2(p.tx,p.tz));g.box(-.2,0,-1.3,.2,.1,1.3,0xffffff,true);}
    const l=new THREE.Mesh(g.build(),tunnelLightMat);nvBig(l);}
  for(let k=0;k<r.n;k++){const p=r.pts[k];for(const s of[-1,1])addRect(p.x-p.tz*s*(r.half+1.5),p.z+p.tx*s*(r.half+1.5),.4,3,Math.atan2(p.tx,p.tz),p.y-2,p.y+8);}}});
/* portals: local x across, z going in */
nvLater(function*(){for(const q of PORTALS){if(q.dm)continue;yield;const rot=Math.atan2(q.tx,q.tz),g=new GB(),hw=q.hw,hh=q.hh,A=archPts(hw,hh,10),W=hw+7,T=hh+2.1;g.at(q.x,q.y,q.z,rot);
  const F=-1.2;   /* the face stands a little out from the rock */
  /* the face, cut round the arch: a strip from the arch out to the edge of the wall */
  const out=([u,v])=>v<hh*.52?[Math.sign(u)*W,v]:Math.abs(u)/hw>.72?[Math.sign(u)*W,hh*.52+(T-hh*.52)*Math.min(1,(v-hh*.52)/(hh*.48)*1.5)]:[u/.72/hw*W,T];
  for(let k=1;k<A.length;k++){const a=A[k-1],b=A[k],c=out(b),d=out(a);g.quad([a[0],a[1]-.4,F],[b[0],b[1]-.4,F],[c[0],c[1]-.4,F],[d[0],d[1]-.4,F],STONE);
    /* the ring of dressed stone, and the thickness of the wall */
    const o=t=>[t[0]*1.09,t[1]*(t[1]>.1?1.075:1)];const x=o(a),y=o(b);g.quad([a[0],a[1],F-.12],[b[0],b[1],F-.12],[y[0],y[1],F-.12],[x[0],x[1],F-.12],0xa39c8e);g.quad([b[0],b[1],F-.12],[a[0],a[1],F-.12],[a[0],a[1],1.5],[b[0],b[1],1.5],0x6d6860);g.quad([x[0],x[1],F-.12],[y[0],y[1],F-.12],[y[0],y[1],F],[x[0],x[1],F],0x8f897d);}
  g.box(-W-.3,T-.5,F-.35,W+.3,T,1.2,0x8f897d,true);g.box(-W-.2,T,F-.25,W+.2,T+.42,1.1,SNOWC);
  /* wing walls, falling away either side */
  for(const s of[-1,1]){const x0=s*W,x1=s*(W+13),z0=F,z1=F-5;const a=[x0,-2,z0],b=[x1,-2,z1],c=[x1,2.6,z1],d=[x0,T-.4,z0];s>0?g.quad(b,a,d,c,STONE):g.quad(a,b,c,d,STONE);const e=[x1,2.6,z1+1.4],f=[x0,T-.4,z0+1.4];s>0?g.quad(c,d,f,e,SNOWC):g.quad(d,c,e,f,SNOWC);}
  const m=new THREE.Mesh(g.build(),stoneMat);m.castShadow=m.receiveShadow=true;nvBig(m);
  /* snow over the first stretch, where the ground tiles are held back from the mouth */
  {const pos=[],idx=[],aF=[],col=[],U=[-25,-19.5,-14.5,-10,-5.5,-1.5].map(u=>u-hw).concat([-hw*.5,0,hw*.5],[1.5,5.5,10,14.5,19.5,25].map(u=>u+hw)),V=[.9,3,6,9.5,13.5,18,23,28,33],n=U.length;V.forEach((v,j)=>U.forEach((u,i)=>{const x=q.x+q.tx*v-q.tz*u,z=q.z+q.tz*v+q.tx*u;let h=Math.max(groundH(x,z),q.y+hh+1.2-1.15*Math.max(0,Math.abs(u)-hw-1.6));if(j===V.length-1||!i||i===n-1)h-=2.5;pos.push(x,h,z);aF.push(z<NV_Z?-1:0);const c=z<NV_Z?groundCol.setRGB(.7,.74,.8):colourAt(x,z,h,0);col.push(c.r,c.g,c.b);if(i&&j){const k=j*n+i;idx.push(k-n-1,k-n,k-1,k-n,k,k-1);}}));
   const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.setAttribute('aF',new THREE.Float32BufferAttribute(aF,1));G.setIndex(idx);G.computeVertexNormals();const m=new THREE.Mesh(G,terrainMat);m.receiveShadow=true;nvBig(m);}}});
/* tell the ground shader where the two nearest mouths are */
function nvBores(x,z){const L=PORTALS.map(p=>[Math.hypot(p.x-x,p.z-z),p]).sort((a,b)=>a[0]-b[0]);for(let i=0;i<2;i++){const p=L[i]&&L[i][1];if(!p)continue;const D=p.deep||{x:p.x+p.tx*36,z:p.z+p.tz*36,y:p.y,s:0,tx:p.tx,tz:p.tz,k:37.2};BORE.uClipS.value[i]=D.s;BORE.uClipA.value[i].set(D.x,D.y,D.z,D.k);BORE.uClipB.value[i].set(D.tx,D.tz,p.hw+(p.deep?.5:.15),p.hh+.5);}}

/* ---- 4. viaducts: stone arches under every stretch that leaves the ground ---- */
nvLater(function*(){for(const r of NVROADS.concat({pts:RAIL.pts,n:RAIL.pts.length,half:RAIL.half+1.1})){yield;let i=0;while(i<r.n){if(!r.pts[i].br){i++;continue;}let j=i;while(j<r.n-1&&r.pts[j+1].br)j++;
    const s0=r.pts[i].s,s1=r.pts[j].s,n=Math.max(1,Math.round((s1-s0)/17)),sp=(s1-s0)/n,g=new GB(),w=r.half*.86,gy=(x,z)=>nvRaw(x,z)-2.5,at=(s,l,y)=>{const p=roadPointAt2(r,s);return[p.x-p.tz*l,y,p.z+p.tx*l,p.y];};
    for(let k=0;k<=n;k++){const s=s0+k*sp,p=roadPointAt2(r,s),b=Math.min(gy(p.x,p.z),gy(p.x-p.tz*w,p.z+p.tx*w),gy(p.x+p.tz*w,p.z-p.tx*w)),t=p.y-1.3,H=t-b;g.at(p.x,b,p.z,Math.atan2(p.tx,p.tz));const f=Math.min(.9,H*.022);
      for(const[A,B,C,D]of[[[-1,1],[1,1]],[[1,-1],[-1,-1]],[[1,1],[1,-1]],[[-1,-1],[-1,1]]].map(([a,b])=>[a,b])){const o=(q,e)=>[q[0]*(w+e),0,q[1]*(1.25+e*.6)];const a0=o(A,f),b0=o(B,f),a1=o(A,0),b1=o(B,0);a1[1]=b1[1]=H;g.quad(a0,b0,b1,a1,STONE);}
      if(k===n)break;g.m=null;
      const m=8,rad=sp/2-1.25;const yb=u=>{const d=Math.abs(u-sp/2);return d>=rad?rad:rad-Math.sqrt(rad*rad-d*d);};
      for(let q=0;q<m*2;q++){const u0=sp*q/(m*2),u1=sp*(q+1)/(m*2);for(const e of[-1,1]){const a=at(s+u0,e*w,0),b=at(s+u1,e*w,0);a[1]=a[3]-1.25;b[1]=b[3]-1.25;const c=[b[0],b[1]-.9-yb(u1),b[2]],d=[a[0],a[1]-.9-yb(u0),a[2]];e<0?g.quad(d,c,b,a,STONE2):g.quad(c,d,a,b,STONE2);}
        const a=at(s+u0,-w,0),b=at(s+u0,w,0),c=at(s+u1,w,0),d=at(s+u1,-w,0);g.quad([a[0],a[3]-2.15-yb(u0),a[2]],[b[0],b[3]-2.15-yb(u0),b[2]],[c[0],c[3]-2.15-yb(u1),c[2]],[d[0],d[3]-2.15-yb(u1),d[2]],STONE);}}
    const M=new THREE.Mesh(g.build(),stoneMat);M.castShadow=M.receiveShadow=true;nvBig(M);i=j+1;}}});
function roadPointAt2(r,s){let lo=1,hi=r.n-1;while(lo<hi){const m=(lo+hi)>>1;if(r.pts[m].s<s)lo=m+1;else hi=m;}const a=r.pts[lo-1],b=r.pts[lo],t=clamp((s-a.s)/((b.s-a.s)||1),0,1);return{x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t),tx:a.tx,tz:a.tz};}

/* ---- 5. frozen lakes ---- */
const ICE_C=`{vec2 w=vWP.xz;float px=length(fwidth(w));float n=vn(w*.018)*.6+vn(w*.07+4.)*.4,d=smoothstep(.40,.62,n+(vn(w*.6)-.5)*.10);
   vec3 V=normalize(cameraPosition-vWP);float fr=pow(1.-clamp(V.y,0.,1.),3.);
   vec2 q=w*.09+vec2(vn(w*.05),vn(w*.05+9.))*2.2;float c1=abs(vn(q)-.5),c2=abs(vn(q*2.7+5.)-.5);float cr=smoothstep(.012+px*.02,.0,c1)+.6*smoothstep(.02+px*.05,.0,c2);
   vec3 ice=mix(vec3(.20,.36,.44),vec3(.33,.50,.57),vn(w*.2))+cr*vec3(.20,.22,.22);ice=mix(ice,uSky*.85,.12+.55*fr);
   diffuseColor.rgb=mix(ice,vec3(.74,.785,.86)*(.95+.07*vn(w*.9)),d);}`;
const iceMat=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x8899aa,shininess:70}),{key:'ice',uniforms:{uSky:skyU.hor},frag:'uniform vec3 uSky;',color:ICE_C});
/* the Varnsee: the ice goes grey, breaks up into floes and then it's water, green over the shallows and a cold blue out in the middle. aS: metres from the shore */
const varnMat=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x3a4650,shininess:80}),{key:'icev',uniforms:{uSky:skyU.hor},vert:'attribute float aS;varying float vSh;',vertMain:'vSh=aS;',frag:'varying float vSh;uniform vec3 uSky;',
  color:'if(vSh<-.6)discard;'+ICE_C+`if(uThaw>.001){vec2 w=vWP.xz;float px=length(fwidth(w)),a=vn(w*.22+uTime*.30)+vn(w*.5-uTime*.4)*.6+vn(w*1.6+uTime*.8)*.35,near=smoothstep(6.,.5,px);vec3 V=normalize(cameraPosition-vWP);float fr=pow(1.-clamp(V.y,0.,1.),3.);
   float dp=vSh+(vn(w*.05)-.5)*16.;vec3 c=mix(vec3(.30,.50,.42),vec3(.10,.40,.42),smoothstep(0.,16.,dp));c=mix(c,vec3(.045,.20,.30),smoothstep(12.,90.,dp));c*=.86+.16*a*near;c*=.62;c=mix(c,uSky*.72,.05+.50*fr);
   c+=smoothstep(1.35,1.6,a)*smoothstep(3.,.4,px)*.11*(1.-uNight*.8);float fo=smoothstep(1.4,.2,vSh+(vn(w*.8+uTime*.25)-.5)*1.4)*smoothstep(2.,.4,px);c=mix(c,vec3(.80,.85,.84)*(1.-uNight*.7),fo*.25);
   vec2 g=w*.055+vec2(vn(w*.09),vn(w*.09+7.))*1.6;float f=vn(g)*.55+vn(g*2.3+3.)*.3+vn(w*.6)*.15,e=uThaw*1.25-.12,m=smoothstep(e-.012-px*.02,e+.012+px*.02,f+.10*smoothstep(30.,0.,vSh));
   diffuseColor.rgb=mix(c,mix(diffuseColor.rgb,vec3(.60,.68,.72),smoothstep(0.,.4,uThaw)*.6),m);}`});
/* and once it's open, a few little boats on it, going nowhere much. They keep to the game's clock, so you both see them in the same places */
const VBOAT={L:[],t:0};
function varnBoats(l){const cx=(l.bb[0]+l.bb[1])/2,cz=(l.bb[2]+l.bb[3])/2,ow=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x141414,shininess:12,side:THREE.DoubleSide}),{key:'vboat'});
  [[0xc8402c,0xf4eee0,.05],[0x2f5a86,0xe8b83c,.30],[0x3f6a4a,0xf4eee0,.55],[0xe9e2d0,0xc8402c,.80]].forEach(([hull,sail,at],i)=>{const b=new GB(),W=[[-2.4,.02,.62],[-1.9,.62,.52],[-.8,.95,.46],[.6,.92,.45],[1.7,.72,.47],[2.2,.60,.50]];
    for(let k=1;k<W.length;k++){const[z0,w0,h0]=W[k-1],[z1,w1,h1]=W[k];for(const q of[-1,1]){const A=[q*w0,h0,z0],B=[q*w1,h1,z1],C=[q*w1*.62,-.22,z1],D=[q*w0*.62,-.22,z0];q>0?b.quad(A,B,C,D,hull):b.quad(B,A,D,C,hull);
      const E=[q*w0,h0+.05,z0],F=[q*w1,h1+.05,z1];q>0?b.quad(E,F,B,A,0xb98a52):b.quad(F,E,A,B,0xb98a52);}b.quad([-w0*.86,.16,z0],[-w1*.86,.16,z1],[w1*.86,.16,z1],[w0*.86,.16,z0],0x9a7040);}
    b.quad([-.60,.55,2.2],[.60,.55,2.2],[.37,-.22,2.2],[-.37,-.22,2.2],hull);for(const z of[-.2,1.3])b.box(-.84,.34,z-.14,.84,.40,z+.14,0xb98a52,true);
    b.tube([0,.1,-.7],[0,5.6,-.55],.045,.03,7,0xb98a52,true);b.tube([0,.95,-.68],[0,.90,1.9],.035,.03,7,0xb98a52,true);
    const n=6,P=(u,v)=>{/* up the mast and back along the boom, with some wind in it */const z0=-.62+.05*u,z1=lerp(1.85,-.5,Math.pow(u,.9));return[.30*Math.sin(Math.PI*Math.min(1,v*1.05))*(1-u*.7),lerp(1.02,5.4,u),lerp(z0,z1,v)];};
    for(let j=0;j<n;j++)for(let k=0;k<n;k++)b.quad(P(j/n,k/n),P(j/n,(k+1)/n),P((j+1)/n,(k+1)/n),P((j+1)/n,k/n),j%3===2?hull:sail);
    b.tri([.02,.62,-2.3],[.16,1.0,-.85],[.02,4.3,-.60],sail);
    const g=new THREE.Group(),m=new THREE.Mesh(b.build(),ow);m.castShadow=true;g.add(m);let R=1;const pos=(t,k)=>{const a=t*6.2832+at*6.2832;return[cx+Math.sin(a)*620*k+Math.sin(a*2+i)*60*k,cz+Math.cos(a+i*.7)*170*k+Math.sin(a*3)*26*k];};
    for(;R>.2;R-=.08){let ok=true;for(let t=0;t<1&&ok;t+=.02){const[x,z]=pos(t,R);ok=polySD(x,z,l.P)>45;}if(ok)break;}
    g.visible=false;scene.add(g);VBOAT.L.push({g,pos,R,lev:l.lev,i,lap:26+i*5});});}
function varnTick(dt){if(!VBOAT.L.length)return;const on=FX.thaw.value>.97&&Math.hypot(sky.position.x-20075,sky.position.z+25410)<2600;if(on!==VBOAT.on){VBOAT.on=on;for(const q of VBOAT.L)q.g.visible=on;}if(!on)return;
  const T=W.day*24+W.hour,t=FX.time.value;for(const q of VBOAT.L){const u=T/q.lap,[x,z]=q.pos(u,q.R),[x1,z1]=q.pos(u+.002,q.R);q.g.position.set(x,q.lev+.04*Math.sin(t*1.1+q.i*2),z);q.g.rotation.set(.025*Math.sin(t*.9+q.i),Math.atan2(-(x1-x),-(z1-z)),.07+.035*Math.sin(t*.7+q.i*1.7),'YXZ');}}
/* a sheet with corners all over it, so it knows how far off the shore is */
function varnGeo(l){const S=26,nx=Math.ceil((l.bb[1]-l.bb[0]-220)/S)+2,nz=Math.ceil((l.bb[3]-l.bb[2]-220)/S)+2,x0=l.bb[0]+110-S*.5,z0=l.bb[2]+110-S*.5,pos=[],aS=[],id=[],D=new Float32Array((nx+1)*(nz+1));
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*S,z=z0+j*S,d=polySD(x,z,l.P);D[j*(nx+1)+i]=d;pos.push(x,0,z);aS.push(d);}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;if(Math.max(D[a],D[b],D[c],D[d])<-S)continue;id.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(aS,1));g.setIndex(id);g.computeVertexNormals();return g;}
nvLater(function*(){for(const l of NVL){if(l.melts){const m=new THREE.Mesh(varnGeo(l),varnMat);m.position.y=l.lev;m.updateMatrix();m.matrixAutoUpdate=false;m.receiveShadow=true;scene.add(m);varnBoats(l);continue;}const s=new THREE.Shape(l.P.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,iceMat);m.position.y=l.lev;m.updateMatrix();m.matrixAutoUpdate=false;m.receiveShadow=true;scene.add(m);}});

/* ---- 6. snow poles: red and white, so the plough and you can find the road ---- */
const NVPOLES=new Map();
nvLater(function*(){for(const r of NVROADS){if(r.tunnel||r.cls==='street')continue;yield;for(let i=2;i<r.n-2;i+=6){const p=r.pts[i];if(p.y<92||p.br)continue;const pl=placeOf(p.x,p.z);if(Math.hypot(p.x-pl.x,p.z-pl.z)<pl.R*.9)continue;for(const s of[-1,1]){const o=r.half+1.5,x=p.x-p.tz*s*o,z=p.z+p.tx*s*o,q=roadAt(x,z,p.y);if(q&&q.d<q.r.half+1.2||RS.on(x,z))continue;nvPut(NVPOLES,x,z,{x,z,y:p.y-.3,rot:0});}}}});
const poleG=(()=>{const g=new GB();for(let k=0;k<7;k++)g.tube([0,k*.36,0],[0,(k+1)*.36,0],.035,.035,6,k%2?0xf2f2ee:0xc4281e,k===6);return g.build();})();
/* seven centimetres of pole is nothing at all from sixty metres off: it gets as wide as it takes to be seen, up to a point, so you can read the road ahead and behind by them */
const nvPoleMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c}),{key:'pole',vertMain:`{vec4 q=vec4(0.,transformed.y,0.,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
float d=distance((modelMatrix*q).xyz,cameraPosition);transformed.xz*=clamp(d*.030,1.,15.);}`});
TILE_HOOKS.push({build(ti,tj){const L=NVPOLES.get(ti+','+tj);if(!L)return null;const g=new THREE.Group();instList(poleG,nvPoleMat,L,g);return g;}});

/* ---- 7. signs: white on dark red ---- */
const MAROON='#7a2434';
function nvBoard(rows,w,h){   /* rows: [text, right-hand text, size] */
  const t=canTex(512,Math.round(512*h/w),(g,W_,H_)=>{const draw=()=>{g.fillStyle=MAROON;g.fillRect(0,0,W_,H_);g.strokeStyle='#fff';g.lineWidth=7;g.strokeRect(11,11,W_-22,H_-22);g.fillStyle='#fff';g.textBaseline='middle';const n=rows.length;rows.forEach(([a,b,k],i)=>{const y=H_*(i+.5)/n*.86+H_*.075;let s=H_/n*(k||.5);const max=b?W_*.66:W_*.86;g.textAlign=b?'left':'center';do{g.font='800 '+s+'px Rubik, sans-serif';s-=2;}while(g.measureText(a).width>max&&s>12);g.fillText(a,b?38:W_/2,y);if(b){g.textAlign='right';g.fillText(b,W_-38,y);}});};draw();});t.anisotropy=8;
  return new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.22});}
const NVSIGNS=[];
function nvSign(x,z,yaw,mat,w,h,post){const g=new THREE.Group(),p=new GB(),y0=signY(x,z,yaw,w,post);for(const o of w>1.7?[-w*.36,w*.36]:[0])p.box(o-.05,-3.6,-.05,o+.05,post+h,.02,0x6f747a);p.box(-w/2-.03,post,-.02,w/2+.03,post+h+.02,.03,0x5b1a26,true);p.box(-w/2-.05,post+h,-.07,w/2+.05,post+h+.09,.09,SNOWC);g.add(new THREE.Mesh(p.build(),furnMat));
  const f=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);f.position.set(0,post+h/2,.036);g.add(f);g.position.set(x,y0,z);g.rotation.y=yaw;scene.add(g);NVSIGNS.push(g);for(const o of w>1.7?[-w*.36,w*.36]:[0])addCirc(x+Math.cos(yaw)*o,z-Math.sin(yaw)*o,.12);signReg(g,w,h,post);return g;}
/* beside road r at sample i, facing traffic that travels in direction dir, on its left */
function nvSignAt(r,i,dir,mat,w,h,post,side,out,big){if(!big){const k=signK(w);w*=k;h*=k;const f=signFit(r,r.pts[clamp(i,1,r.n-2)].s,dir,w,out||1.6,side,post);if(f)return nvSign(f[2],f[3],f[4],mat,w*f[1],h*f[1],post);}const p=r.pts[clamp(i,1,r.n-2)],tx=p.tx*dir,tz=p.tz*dir,s=side||1,o=r.half+(out||1.6)+w/2,q=clamp(i,1,r.n-2);
  /* not in the mouth of another road: a bit further back, then */if([-w/2,w/2].some(e=>onOtherRoad(p.x+tz*(o+e)*s,p.z-tx*(o+e)*s,p.y,r))&&q-dir>1&&q-dir<r.n-2)return nvSignAt(r,q-dir,dir,mat,w,h,post,side,out,1);return nvSign(p.x+tz*o*s,p.z-tx*o*s,Math.atan2(-tx,-tz),mat,w,h,post);}
nvLater(function*(){{const R=(n,k)=>NVROADS.filter(r=>r.name===n)[k||0],near=(r,x,z)=>{let b=0,bd=1e12;r.pts.forEach((p,i)=>{const d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=i;}});return b;};
 /* over the border */
 const n1=R('N1');nvSignAt(n1,12,1,nvBoard([['WELCOME TO NORVALE','',.62],['Keep left. Mind the snow','',.42],['50 in towns    80    100','',.42]],5.4,2.7),5.4,2.7,1.5);
 nvSignAt(n1,40,1,nvBoard([['N1','',.6],['Varnholt','5'],['Edelfirn','14'],['Klarsee','10']],3,2.6),3,2.6,1.5);
 /* the turnings */
 const fork=(r,i,dir,rows)=>nvSignAt(r,i,dir,nvBoard(rows,3.2,.66*rows.length+.1),3.2,.66*rows.length+.1,1.3);
 const last=NVROADS.filter(r=>r.name==='N1').pop(),n2=R('N2'),n3=R('N3'),n4=R('N4'),n2w=NVROADS.filter(r=>r.name==='N2').pop(),n3b=NVROADS.filter(r=>r.name==='N3').pop();
 fork(last,last.n-34,1,[['N2 Edelfirn','9'],['N2 Tindal','14'],['N3 Klarsee','5']]);fork(n2,30,-1,[['N1 Aldmoor','5'],['N3 Klarsee','5']]);fork(n3,30,-1,[['N1 Aldmoor','5'],['N2 Edelfirn','9']]);
 fork(n2w,n2w.n-28,1,[['N3 Klarsee','3'],['N3 Varnholt','8'],['N4 Grubenau','3']]);fork(n3b,n3b.n-28,1,[['N2 Tindal','8'],['N2 Edelfirn','13'],['N4 Grubenau','3']]);fork(n4,24,-1,[['N2 Tindal','8'],['N3 Klarsee','3']]);
 /* the hairpins: numbered from the bottom, with the height; and red and white arrows round the outside */
 const chev=new THREE.MeshLambertMaterial({map:canTex(256,128,(g,w,h)=>{g.fillStyle='#f3f1ea';g.fillRect(0,0,w,h);g.fillStyle='#a81f2c';for(let k=-1;k<3;k++){g.beginPath();const x=k*110;g.moveTo(x,0);g.lineTo(x+52,0);g.lineTo(x+104,h/2);g.lineTo(x+52,h);g.lineTo(x,h);g.lineTo(x+52,h/2);g.closePath();g.fill();}}),emissive:0xffffff,emissiveIntensity:.05});
 const warn=new THREE.MeshLambertMaterial({map:canTex(256,256,(g,w,h)=>{g.fillStyle=MAROON;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(12,12,w-24,h-24);g.lineWidth=20;g.lineCap='round';g.beginPath();g.moveTo(88,208);g.lineTo(88,112);g.arc(126,112,38,Math.PI,0);g.lineTo(164,160);g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(164,206);g.lineTo(136,150);g.lineTo(192,150);g.fill();}),emissive:0x552222,emissiveIntensity:.1});
 for(const r of NVROADS){yield;const L=[];for(let i=0;i<r.n;i++){if(!r.pts[i].hp)continue;let j=i;while(j<r.n-1&&r.pts[j+1].hp)j++;L.push([i,j]);i=j;}if(!L.length)continue;r.hairpins=L;const up=r.pts[L[0][0]].y<r.pts[L[L.length-1][0]].y;
   L.forEach(([a,b],k)=>{const m=(a+b)>>1,p=r.pts[m],s=p.cv>0?-1:1,n=up?k+1:L.length-k;   /* s: which way is the outside of the bend, as an offset along (-tz,tx) */
     for(const o of[-3,0,3]){const q=r.pts[clamp(m+o,0,r.n-1)],e=r.half+2.3,x=q.x-q.tz*s*e,z=q.z+q.tx*s*e;const inx=q.tz*s,inz=-q.tx*s;nvSign(x,z,Math.atan2(inx,inz),chev,2.1,1.05,.95);}
     {const q=r.pts[clamp(a-7,1,r.n-2)],e=r.half+2.4;nvSign(q.x-q.tz*s*e,q.z+q.tx*s*e,Math.atan2(-q.tx,-q.tz),nvBoard([['BEND '+n,'',.6],[Math.round(p.y)+' m','',.5]],2.1,1.4),2.1,1.4,1.1);}});
   for(const[i,d]of[[L[0][0]-24,1],[L[L.length-1][1]+24,-1]])if(i>2&&i<r.n-3)nvSignAt(r,i,d,warn,1.3,1.3,1.4);}
 /* the top of the pass */
 {const t=PLACES.find(p=>p.name==='Tindal'),q=NVROADS.filter(r=>r.name==='N2').find(r=>r.pts.some(p=>Math.hypot(p.x-t.x,p.z-t.z)<40));const i=near(q,t.x,t.z);nvSignAt(q,i-26,1,nvBoard([['TINDAL PASS','',.6],[Math.round(q.pts[i].y)+' m','',.5]],2.8,1.4),2.8,1.4,1.4);}}});

/* ---- 8. the avalanche gallery: a roof carried out over the road from the mountain, open on the drop side ---- */
let GALLERY=null;nvLater(function*(){let best=null;for(const r of NVROADS){if(r.tunnel||r.name!=='N2')continue;const n=26;for(let i=30;i<r.n-n-30;i+=4){if(i%80<4)yield;if(r.pts.slice(i-3,i+n+3).some(p=>p.br||p.hp||p.k>.006))continue;const pl=placeOf(r.pts[i].x,r.pts[i].z);if(Math.hypot(r.pts[i].x-pl.x,r.pts[i].z-pl.z)<pl.R*1.25)continue;
      for(const s of[-1,1]){let up=0,dn=0;for(let k=i;k<=i+n;k+=4){const p=r.pts[k],H=(o)=>nvRaw(p.x-p.tz*s*o,p.z+p.tx*s*o)-p.y;up+=clamp(H(15),-3,9)+clamp(H(28),0,16)*.4;dn+=clamp(-H(-16),-4,9);}const q=up+dn*.6;if(!best||q>best.q)best={q,r,i,n,s};}}}
  if(!best)return null;const{r,i,n,s}=best,g=new GB(),P_=r.pts,at=(k,o,y)=>{const p=P_[k];return[p.x-p.tz*s*o,p.y+y,p.z+p.tx*s*o];},h=r.half,Q=(a,b,c,d,col)=>s<0?g.quad(a,b,c,d,col):g.quad(b,a,d,c,col);
  for(let k=i;k<i+n;k++){const j=k+1;
    Q(at(k,h+.9,-.3),at(j,h+.9,-.3),at(j,h+.9,5.9),at(k,h+.9,5.9),STONE);          /* the back wall */
    Q(at(j,h+1.6,6.0),at(k,h+1.6,6.0),at(k,-h-1.5,5.0),at(j,-h-1.5,5.0),0x8d8a84);  /* the ceiling, the roof edge, snow on the roof running up into the hill */
    Q(at(k,-h-1.5,5.0),at(j,-h-1.5,5.0),at(j,-h-1.5,5.75),at(k,-h-1.5,5.75),0xa39f97);
    Q(at(k,-h-1.5,5.75),at(j,-h-1.5,5.75),at(j,-h-1.2,6.2),at(k,-h-1.2,6.2),SNOWC);Q(at(k,-h-1.2,6.2),at(j,-h-1.2,6.2),at(j,h+1.4,7.5),at(k,h+1.4,7.5),SNOWC);
    Q(at(k,h+1.4,7.5),at(j,h+1.4,7.5),at(j,h+8,9.2),at(k,h+8,9.2),SNOWC);Q(at(k,h+8,9.2),at(j,h+8,9.2),at(j,h+15,8),at(k,h+15,8),SNOWC);
    if((k-i)%2===0){const p=P_[k];g.at(...at(k,-h-1.05,0),Math.atan2(p.tx,p.tz));g.box(-.3,-1.5,-.3,.3,5.1,.3,0x98948c);g.box(-.3,4.5,-.75,.3,5.1,.75,0x98948c);g.m=null;const[x,,z]=at(k,-h-1.05,0);addRect(x,z,.35,.35,Math.atan2(p.tx,p.tz),p.y-2,p.y+6);}
    {const p=P_[k],[x,,z]=at(k,h+1,0);addRect(x,z,.35,2.7,Math.atan2(p.tx,p.tz),p.y-2,p.y+6);const[a,,c]=at(k,.2,0);addRoof(a,c,h+1.6,2.7,Math.atan2(p.tx,p.tz));}}
  for(const k of[i,i+n]){const e=k===i?-1:1,q=(a,b,c,d,col)=>(s<0)===(e>0)?g.quad(b,a,d,c,col):g.quad(a,b,c,d,col);q(at(k,-h-1.5,5.0),at(k,h+1.6,6.0),at(k,h+1.4,7.5),at(k,-h-1.2,6.2),0xa39f97);q(at(k,h+.9,-.3),at(k,h+15,-.3),at(k,h+15,8),at(k,h+.9,7.5),STONE);}
  const m=new THREE.Mesh(g.build(),stoneMat);m.castShadow=m.receiveShadow=true;nvBig(m);GALLERY=best;});

/* ---- 9. walk-in buildings get a snowy roof like their neighbours ---- */
nvLater(function*(){const RM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1}),{photo:'auto',key:'nvroof',thaw:true});   /* its own, not furnMat: that's on the furniture too, and this goes green in summer */
 if(typeof SHELLS!=='undefined')for(const sh of SHELLS){if(sh.z>=NV_Z||landOf(sh.x,sh.z)!=='norvale'||sh.type==='stationery'||sh.type==='hospital'||sh.type==='mall'||sh.type==='stnhall'||sh.type==='pizza'||sh.type==='townhall'||sh.nvs)continue;yield;const g=new GB(),w=10.4,z0=-8.2,z1=9.4,y=4.45,rise=4.1,T=.45,sn=SNOWC,bm=0x4a3020;
  for(const s of[-1,1]){const q=(a,b,c,d,col)=>s>0?g.quad(a,b,c,d,col):g.quad(b,a,d,c,col);q([s*w,y,z1],[s*w,y,z0],[0,y+rise,z0],[0,y+rise,z1],bm);q([0,y+rise-.15,z1],[0,y+rise-.15,z0],[s*w,y-.15,z0],[s*w,y-.15,z1],bm);q([s*(w-.25),y+T,z1-.1],[s*(w-.25),y+T,z0+.1],[0,y+rise+T,z0+.1],[0,y+rise+T,z1-.1],sn);q([s*w,y+.02,z1],[s*w,y+.02,z0],[s*(w-.25),y+T,z0+.1],[s*(w-.25),y+T,z1-.1],sn);
    for(const[z,k]of[[z1,1],[z0,-1]]){const f=(a,b,c,d,col)=>s*k>0?g.quad(a,b,c,d,col):g.quad(b,a,d,c,col);f([s*w,y-.15,z],[s*w,y+.05,z],[0,y+rise+.05,z],[0,y+rise-.15,z],0x7a5230);f([s*w,y+.05,z],[s*(w-.25),y+T,z-k*.1],[0,y+rise+T,z-k*.1],[0,y+rise+.05,z],sn);}}
  /* timber in the gables */
  for(const[z,k]of[[7.02,1],[-7.02,-1]])for(let i=0;i<30;i++){const x0=-9+i*.6,x1=x0+.6,h=x=>Math.max(0,rise*(1-Math.abs(x)/w)-.12);const a=[x0,y-.5,z],b=[x1,y-.5,z],c=[x1,y+h(x1),z],d=[x0,y+h(x0),z],col=[0x6b4529,0x5f3d25,0x75502f][i%3];k>0?g.quad(a,b,c,d,col):g.quad(b,a,d,c,col);}
  const m=new THREE.Mesh(g.build(),RM);m.castShadow=m.receiveShadow=true;sh.g.add(m);}});

/* ---- 10. falling snow, instead of rain ---- */
const SNOWF=(()=>{const N=9000,p=new Float32Array(N*3),r=mulberry(77);for(let i=0;i<N*3;i++)p[i]=r();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:FX.time,amt:{value:0},cam:{value:new THREE.Vector3()},wind:{value:new THREE.Vector3()},col:{value:new THREE.Color()},px:{value:600}},
    vertexShader:'uniform float t,amt,px;uniform vec3 cam,wind;varying float a;void main(){vec3 S=vec3(56.,30.,56.);float k=fract(position.x*91.7+position.y*37.3);vec3 q=position*S+wind*(.8+.4*k)+vec3(sin(t*.9+k*40.)*.9,-t*(1.5+k*1.1),cos(t*.7+k*60.)*.9);q=mod(q-cam+S*.5,S)-S*.5;a=step(k,amt)*smoothstep(28.,20.,length(q.xz))*smoothstep(.9,2.2,length(q));vec4 v=viewMatrix*vec4(q+cam,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*(.05+.055*fract(k*17.))/max(.5,-v.z),1.5,16.);}',
    fragmentShader:'uniform vec3 col;varying float a;void main(){float d=length(gl_PointCoord-.5);float o=smoothstep(.5,.12,d)*a*.85;if(o<.02)discard;gl_FragColor=vec4(col,o);}'});
  const q=new THREE.Points(g,m);q.frustumCulled=false;q.visible=false;q.renderOrder=3;scene.add(q);return q;})();
/* called by main.js: how hard it's snowing on you, 0 to 1 */
let SNOWING=0;
/* how much of what's coming down is snow: all of it in Norvale; in Altanuur it can't make up its mind. It turns from one to the other over an hour or two, by the game's own
   clock, so it's the same for both of you, and it's likelier to be snow at night and the higher you are. In between, it's both */
/* and how much falls there when the weather's dry: LSNOWB.land(x,y,z) */
const LSNOWB={},LSNOW={norvale:()=>1,altanuur:(x,y,z)=>{/* high in the north it never does anything else */if(z<-37000&&anW(x,z)>.3&&y>1690)return smooth(1690,1810,y);const t=clockS()/40;return smooth(.36,.64,vnoise(t*.55+13.7,4.2)+(FX.night.value-.4)*.22+(y-ALHI)*.0011);}},ALHI=420;
/* and the wind takes some off the top of the great one, whatever the weather */LSNOWB.altanuur=(x,y,z)=>z<-41000&&y>2400?.16*smooth(2400,3100,y)*(.6+.4*Math.sin(clockS()*.11)):0;
const snowPart=(x,y,z)=>{const f=LSNOW[landOf(x,z)];return f?f(x,y,z):0;};
function updateSnow(dt,cw){const sp=snowPart(cw.x,cw.y,cw.z),nv=sp>.02,home=landOf(cw.x,cw.z)==='norvale',u=SNOWF.material.uniforms,r=nv&&roadAt(cw.x,cw.z,cw.y-1.3),cover=nv&&(P.inside||r&&r.r.tunnel&&r.on||underRoof(cw.x,cw.z));
  const want=!nv||cover?0:clamp(Math.max(W.rain*sp,home?.10*smooth(480,640,cw.y):LSNOWB[landOf(cw.x,cw.z)]?LSNOWB[landOf(cw.x,cw.z)](cw.x,cw.y,cw.z):0),0,1);SNOWING=cover||!nv?want:lerp(SNOWING,want,Math.min(1,dt*1.5));SNOWF.visible=SNOWING>.01;
  if(!SNOWF.visible)return;u.amt.value=SNOWING;u.cam.value.copy(cw);u.wind.value.x+=dt*(1.2+W.rain*2.4);u.wind.value.z+=dt*.5;u.px.value=renderer.domElement.height*.9;const n=FX.night.value;u.col.value.setRGB(lerp(.95,.42,n),lerp(.96,.45,n),lerp(1,.55,n));}

/* ---- 11. street lamps in the villages: warm light on the snow ---- */
for(const r of NVROADS){if(r.tunnel)continue;let next=0;for(let i=2;i<r.n-2;i++){const p=r.pts[i];if(p.s<next||p.br)continue;const pl=placeOf(p.x,p.z);if(!pl.land||pl.type!=='village'||Math.hypot(p.x-pl.x,p.z-pl.z)>pl.R*.8)continue;next=p.s+36;const s=Math.floor(p.s/36)%2?1:-1,o=r.half+1.7,x=p.x-p.tz*s*o,z=p.z+p.tx*s*o;
    if(nearRoad(x,z,.6)&&roadAt(x,z).r!==r||doorway(x,z))continue;const L={x,z,y:p.y,rot:Math.atan2(p.tz*s,-p.tx*s),hy:lampRise(r,i,s)};if(pl===GR.P)GR.lamps.push({...L,y:groundH(x,z)});else bucket(LAMPS,x,z,L);addCirc(x,z,.25);}}      /* Grubenau has iron ones: js/grubmine.js */

/* set down in Varnholt, by the depot, with the bike in its yard: the reset button and a lift from Recovery, while you're in Norvale */
function nvDrop(){const l=LOCS.find(l=>l.depotName==='Varnholt Depot'),c=l&&COURTS.find(c=>c.kind==='depot'&&Math.hypot(c.cx-l.x,c.cz-l.z)<60);if(!l)return false;const s=c?c.s:null,x=c?c.cx:l.x,z=c?c.cz:l.z,yaw=s?Math.atan2(-s.ox,-s.oz):l.yaw;
  MSG.later=null;if(P.job&&P.job.at==='hand')P.job.at=P.job.going?'bike':'bay';AB.bike=AB.foot=-1;P.v=P.rev=P.revHold=P.steer=P.lean=0;P.limiter=0;P.idx=-1;P.shake=P.crashT=0;P.fuel=Math.max(P.fuel,25);P.dmg=Math.min(P.dmg||0,88);P.pos.set(x,surfaceH(x,z,l.y),z);P.yaw=yaw;
  Object.assign(DRY,{x,z,yaw,nx:x,nz:z,nyaw:yaw,t:.7});P.foot=true;P.inside=null;FT.x=x+Math.cos(yaw)*1.4;FT.z=z-Math.sin(yaw)*1.4;FT.y=undefined;FT.stair=FT.lx=FT.lz=undefined;FT.yaw=yaw;FT.pitch=0;lookYaw=lookPitch=0;trafficFill=true;return true;}
