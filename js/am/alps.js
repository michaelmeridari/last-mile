/* ---------- Norvale: what stands along its roads ----------
   Banks and cuttings drawn finely beside every road (the ground tiles are too coarse for a mountainside), stone walls and
   guard rails on the drop side, tunnels, the avalanche gallery, viaducts, snow poles, signs, frozen lakes and falling snow.
   All built a terrain tile at a time, apart from the few big things. */
const NVR_AT=new Map(),nvPut=(M,x,z,v)=>{const k=Math.floor(x/TILE)+','+Math.floor(z/TILE);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(v);};
const stoneMat=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0,side:THREE.DoubleSide,vertexColors:true}),{key:'alpstone',frag:'',color:`{vec3 gn=abs(normalize(cross(dFdx(vWP),dFdy(vWP))));vec2 p=vec2(vWP.x*.72+vWP.z*.69,vWP.y),a=fwidth(p);if(gn.y<.7&&diffuseColor.r<.6){float row=floor(p.y/.34),w=.62;p.x+=h21(vec2(row,3.))*4.;vec2 q=vec2(p.x/w,p.y/.34),e=abs(fract(q)-.5);float f=smoothstep(.4,.08,max(a.x,a.y));
   diffuseColor.rgb*=(.84+.24*vn(vWP.xz*.4+vWP.y))*(1.+f*((h21(floor(q))-.5)*.42-.45*smoothstep(.42,.5,max(e.x,e.y))));}else diffuseColor.rgb*=.93+.1*vn(vWP.xz*1.7);}`});
const STONE=0x7d7870,STONE2=0x8d877c,SNOWC=0xcfd8e6;
/* ---- 1. the ground beside the roads and the railway ---- */
const ST_E=[-.7,.35,1.3,2.1,3.1,5,8,12.5,18,25];
{const add=(P_,half,rail,r)=>{for(let i=1;i<P_.length;i++){const a=P_[i-1],b=P_[i];if(r&&(r.tunnel||a.br&&b.br)||a.tun&&b.tun)continue;if(!rail&&b.z>NV_Z&&a.z>NV_Z)continue;nvPut(NVR_AT,(a.x+b.x)/2,(a.z+b.z)/2,{P:P_,i,half,rail,r});}};
 for(const r of NVROADS)add(r.pts,r.half,false,r);add(RAIL.pts,RAIL.half,true,null);for(const r of ROADS)if(r.name==='A5'&&r.pts[r.n-1].z<NV_Z)add(r.pts,r.half,false,r);}
/* how far out from the edge the ground is still nearer to this bit of road than to any other: strips meet half way */
function stripReach(x,z,nx,nz,half,max){const l=NVG.get(nvKey(Math.floor(x/NVC),Math.floor(z/NVC)));if(!l)return max;let R=max;
  for(let e=2;e<=max;e+=3){const px=x+nx*(half+e),pz=z+nz*(half+e),L=NVG.get(nvKey(Math.floor(px/NVC),Math.floor(pz/NVC)));if(!L)continue;for(let k=0;k<L.length;k++){const s=L[k];if(s.tun)continue;let t=((px-s.ax)*s.dx+(pz-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-px,ez=s.az+t*s.dz-pz;if(Math.sqrt(ex*ex+ez*ez)-s.half<e-.8)return Math.max(-.7,e-2.6);}}
  return R;}
TILE_HOOKS.push({build(ti,tj){const L=NVR_AT.get(ti+','+tj);if(!L)return null;const pos=[],col=[],aF=[],idx=[],ox=ti*TILE,oz=tj*TILE,N=ST_E.length;
  /* one row of corners across each side of the road at every sample, shared by the pieces either side of it */
  const rows=new Map(),row=(q,i,s)=>{const k=i*2+(s>0?1:0);let M=rows.get(q.P);if(!M)rows.set(q.P,M=new Map());if(M.has(k))return M.get(k);const p=q.P[i],nx=-p.tz*s,nz=p.tx*s,R=stripReach(p.x,p.z,nx,nz,q.half,26),b=pos.length/3;
    for(let n=0;n<N;n++){const e=Math.min(ST_E[n],R),x=p.x+nx*(q.half+e),z=p.z+nz*(q.half+e);let h=n===0?p.y-.05:groundH(x,z);if(q.rail&&n<2)h=p.y-.24;if(n===N-1&&R>=25)h-=2.2;pos.push(x-ox,h,z-oz);
      if(z<NV_Z){col.push(.7,.74,.8);aF.push(-1);}else{const c=colourAt(x,z,h,0);col.push(c.r,c.g,c.b);aF.push(0);}}
    M.set(k,b);return b;};
  for(const q of L){for(const s of[-1,1]){const a=row(q,q.i-1,s),b=row(q,q.i,s);for(let n=1;n<N;n++){const A=a+n-1,B=a+n,C=b+n-1,D=b+n;s>0?idx.push(A,C,B,B,C,D):idx.push(A,B,C,B,D,C);}}
    if(q.rail){const a=row(q,q.i-1,-1),b=row(q,q.i-1,1),c=row(q,q.i,-1),d=row(q,q.i,1);idx.push(a,b,c,b,d,c);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('aF',new THREE.Float32BufferAttribute(aF,1));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,terrainMat);m.receiveShadow=true;m.userData.own=true;const G=new THREE.Group();G.position.set(ox,0,oz);G.add(m);G.userData.long=true;return G;}});

/* ---- 2. barriers on the drop side ---- */
const BARR=new Map();
for(const r of NVROADS){if(r.tunnel||r.cls==='street')continue;for(const s of[-1,1]){
    const need=r.pts.map(p=>{if(p.br)return false;const at=e=>groundH(p.x-p.tz*s*(r.half+e),p.z+p.tx*s*(r.half+e));return p.y-at(7)>2.3||p.y-at(12)>5;});
    const open=r.pts.map(p=>{const x=p.x-p.tz*s*(r.half+1.4),z=p.z+p.tx*s*(r.half+1.4),q=roadAt(x,z,p.y);return!(q&&q.d<q.r.half+1.2&&Math.abs(q.y-p.y)<3);});
    const f=need.map((_,i)=>open[i]&&(need[i]||need[i-1]||need[i+1]||need[i-2]||need[i+2]));
    for(let i=0;i<r.n;i++){if(!f[i])continue;let j=i;while(j<r.n-1&&f[j+1])j++;if(j-i>=4)for(let k=i+1;k<=j;k++){const a=r.pts[k-1],b=r.pts[k];nvPut(BARR,(a.x+b.x)/2,(a.z+b.z)/2,{r,k,s,a:k===i+1,z:k===j,rail:r.cls==='a'});
          const o=r.half+.95;addRect((a.x+b.x)/2-(a.tz+b.tz)/2*s*o,(a.z+b.z)/2+(a.tx+b.tx)/2*s*o,.3,(b.s-a.s)/2+.3,Math.atan2(b.x-a.x,b.z-a.z),a.y-2.5,a.y+3);}
      i=j;}}}
TILE_HOOKS.push({build(ti,tj){const L=BARR.get(ti+','+tj);if(!L)return null;const ox=ti*TILE,oz=tj*TILE,g=new GB(),h=new GB();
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
function boreMesh(P_,hw,hh,step){const A=archPts(hw,hh,10),pos=[],idx=[],m=A.length;for(let i=0;i<P_.length;i++){const p=P_[i];for(const[u,v]of A)pos.push(p.x-p.tz*u,p.y+v-.05,p.z+p.tx*u);if(i)for(let k=1;k<m;k++){const a=(i-1)*m+k-1,b=i*m+k-1;idx.push(a,a+1,b,b,a+1,b+1);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const q=new THREE.Mesh(g,tunnelMat);q.matrixAutoUpdate=false;g.computeBoundingSphere();return q;}
for(const r of NVROADS){if(!r.tunnel)continue;for(let i0=0;i0<r.n-1;i0+=60){const m=boreMesh(r.pts.slice(i0,Math.min(r.n,i0+61)),r.half+1.6,6.6);scene.add(m);ROADMESHES.push(m);
    const g=new GB();for(let k=i0;k<Math.min(r.n,i0+60);k+=3){const p=r.pts[k],s=(k/3)%2?1:-1,o=r.half*.62;g.at(p.x-p.tz*s*o,p.y+5.55,p.z+p.tx*s*o,Math.atan2(p.tx,p.tz));g.box(-.2,0,-1.3,.2,.1,1.3,0xffffff,true);}
    const l=new THREE.Mesh(g.build(),tunnelLightMat);scene.add(l);ROADMESHES.push(l);}
  for(let k=0;k<r.n;k++){const p=r.pts[k];for(const s of[-1,1])addRect(p.x-p.tz*s*(r.half+1.5),p.z+p.tx*s*(r.half+1.5),.4,3,Math.atan2(p.tx,p.tz),p.y-2,p.y+8);}}
/* portals: local x across, z going in */
for(const q of PORTALS){const rot=Math.atan2(q.tx,q.tz),g=new GB(),hw=q.hw,hh=q.hh,A=archPts(hw,hh,10),W=hw+7,T=hh+2.1;g.at(q.x,q.y,q.z,rot);
  const F=-1.2;   /* the face stands a little out from the rock */
  /* the face, cut round the arch: a strip from the arch out to the edge of the wall */
  const out=([u,v])=>v<hh*.52?[Math.sign(u)*W,v]:Math.abs(u)/hw>.72?[Math.sign(u)*W,hh*.52+(T-hh*.52)*Math.min(1,(v-hh*.52)/(hh*.48)*1.5)]:[u/.72/hw*W,T];
  for(let k=1;k<A.length;k++){const a=A[k-1],b=A[k],c=out(b),d=out(a);g.quad([a[0],a[1]-.4,F],[b[0],b[1]-.4,F],[c[0],c[1]-.4,F],[d[0],d[1]-.4,F],STONE);
    /* the ring of dressed stone, and the thickness of the wall */
    const o=t=>[t[0]*1.09,t[1]*(t[1]>.1?1.075:1)];const x=o(a),y=o(b);g.quad([a[0],a[1],F-.12],[b[0],b[1],F-.12],[y[0],y[1],F-.12],[x[0],x[1],F-.12],0xa39c8e);g.quad([b[0],b[1],F-.12],[a[0],a[1],F-.12],[a[0],a[1],1.5],[b[0],b[1],1.5],0x6d6860);g.quad([x[0],x[1],F-.12],[y[0],y[1],F-.12],[y[0],y[1],F],[x[0],x[1],F],0x8f897d);}
  g.box(-W-.3,T-.5,F-.35,W+.3,T,1.2,0x8f897d,true);g.box(-W-.2,T,F-.25,W+.2,T+.42,1.1,SNOWC);
  /* wing walls, falling away either side */
  for(const s of[-1,1]){const x0=s*W,x1=s*(W+13),z0=F,z1=F-5;const a=[x0,-2,z0],b=[x1,-2,z1],c=[x1,2.6,z1],d=[x0,T-.4,z0];s>0?g.quad(b,a,d,c,STONE):g.quad(a,b,c,d,STONE);const e=[x1,2.6,z1+1.4],f=[x0,T-.4,z0+1.4];s>0?g.quad(c,d,f,e,SNOWC):g.quad(d,c,e,f,SNOWC);}
  const m=new THREE.Mesh(g.build(),stoneMat);m.castShadow=m.receiveShadow=true;scene.add(m);m.geometry.computeBoundingSphere();m.matrixAutoUpdate=false;ROADMESHES.push(m);
  /* snow over the first stretch, where the ground tiles are held back from the mouth */
  {const pos=[],idx=[],aF=[],col=[],U=[-34,-26,-19,-13,-hw-1.5,-hw*.5,0,hw*.5,hw+1.5,13,19,26,34],V=[.9,3,6,10,15,21,28,36,46],n=U.length;V.forEach((v,j)=>U.forEach((u,i)=>{const x=q.x+q.tx*v-q.tz*u,z=q.z+q.tz*v+q.tx*u;let h=Math.max(groundH(x,z),q.y+hh+1.2-1.15*Math.max(0,Math.abs(u)-hw-1.6));if(j===V.length-1||!i||i===n-1)h-=1.5;pos.push(x,h,z);aF.push(z<NV_Z?-1:0);const c=z<NV_Z?groundCol.setRGB(.7,.74,.8):colourAt(x,z,h,0);col.push(c.r,c.g,c.b);if(i&&j){const k=j*n+i;idx.push(k-n-1,k-n,k-1,k-n,k,k-1);}}));
   const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.setAttribute('aF',new THREE.Float32BufferAttribute(aF,1));G.setIndex(idx);G.computeVertexNormals();G.computeBoundingSphere();const m=new THREE.Mesh(G,terrainMat);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);ROADMESHES.push(m);}}
/* tell the ground shader where the two nearest mouths are */
function nvBores(x,z){const L=PORTALS.map(p=>[Math.hypot(p.x-x,p.z-z),p]).sort((a,b)=>a[0]-b[0]);for(let i=0;i<2;i++){const p=L[i]&&L[i][1];if(!p)continue;BORE.uClipA.value[i].set(p.x+p.tx*36,p.y,p.z+p.tz*36,37.2);BORE.uClipB.value[i].set(p.tx,p.tz,p.hw+.15,p.hh+.5);}}

/* ---- 4. viaducts: stone arches under every stretch that leaves the ground ---- */
for(const r of NVROADS){let i=0;while(i<r.n){if(!r.pts[i].br){i++;continue;}let j=i;while(j<r.n-1&&r.pts[j+1].br)j++;
    const s0=r.pts[i].s,s1=r.pts[j].s,n=Math.max(1,Math.round((s1-s0)/17)),sp=(s1-s0)/n,g=new GB(),w=r.half*.86,gy=(x,z)=>nvRaw(x,z)-2.5,at=(s,l,y)=>{const p=roadPointAt2(r,s);return[p.x-p.tz*l,y,p.z+p.tx*l,p.y];};
    for(let k=0;k<=n;k++){const s=s0+k*sp,p=roadPointAt2(r,s),b=Math.min(gy(p.x,p.z),gy(p.x-p.tz*w,p.z+p.tx*w),gy(p.x+p.tz*w,p.z-p.tx*w)),t=p.y-1.3,H=t-b;g.at(p.x,b,p.z,Math.atan2(p.tx,p.tz));const f=Math.min(.9,H*.022);
      for(const[A,B,C,D]of[[[-1,1],[1,1]],[[1,-1],[-1,-1]],[[1,1],[1,-1]],[[-1,-1],[-1,1]]].map(([a,b])=>[a,b])){const o=(q,e)=>[q[0]*(w+e),0,q[1]*(1.25+e*.6)];const a0=o(A,f),b0=o(B,f),a1=o(A,0),b1=o(B,0);a1[1]=b1[1]=H;g.quad(a0,b0,b1,a1,STONE);}
      if(k===n)break;g.m=null;
      const m=8,rad=sp/2-1.25;const yb=u=>{const d=Math.abs(u-sp/2);return d>=rad?rad:rad-Math.sqrt(rad*rad-d*d);};
      for(let q=0;q<m*2;q++){const u0=sp*q/(m*2),u1=sp*(q+1)/(m*2);for(const e of[-1,1]){const a=at(s+u0,e*w,0),b=at(s+u1,e*w,0);a[1]=a[3]-1.25;b[1]=b[3]-1.25;const c=[b[0],b[1]-.9-yb(u1),b[2]],d=[a[0],a[1]-.9-yb(u0),a[2]];e<0?g.quad(d,c,b,a,STONE2):g.quad(c,d,a,b,STONE2);}
        const a=at(s+u0,-w,0),b=at(s+u0,w,0),c=at(s+u1,w,0),d=at(s+u1,-w,0);g.quad([a[0],a[3]-2.15-yb(u0),a[2]],[b[0],b[3]-2.15-yb(u0),b[2]],[c[0],c[3]-2.15-yb(u1),c[2]],[d[0],d[3]-2.15-yb(u1),d[2]],STONE);}}
    const M=new THREE.Mesh(g.build(),stoneMat);M.castShadow=M.receiveShadow=true;M.geometry.computeBoundingSphere();M.matrixAutoUpdate=false;scene.add(M);ROADMESHES.push(M);i=j+1;}}
function roadPointAt2(r,s){let lo=1,hi=r.n-1;while(lo<hi){const m=(lo+hi)>>1;if(r.pts[m].s<s)lo=m+1;else hi=m;}const a=r.pts[lo-1],b=r.pts[lo],t=clamp((s-a.s)/((b.s-a.s)||1),0,1);return{x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t),tx:a.tx,tz:a.tz};}

/* ---- 5. frozen lakes ---- */
const iceMat=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x8899aa,shininess:70}),{key:'ice',uniforms:{uSky:skyU.hor},frag:'uniform vec3 uSky;',
  color:`{vec2 w=vWP.xz;float px=length(fwidth(w));float n=vn(w*.018)*.6+vn(w*.07+4.)*.4,d=smoothstep(.40,.62,n+(vn(w*.6)-.5)*.10);
   vec3 V=normalize(cameraPosition-vWP);float fr=pow(1.-clamp(V.y,0.,1.),3.);
   vec2 q=w*.09+vec2(vn(w*.05),vn(w*.05+9.))*2.2;float c1=abs(vn(q)-.5),c2=abs(vn(q*2.7+5.)-.5);float cr=smoothstep(.012+px*.02,.0,c1)+.6*smoothstep(.02+px*.05,.0,c2);
   vec3 ice=mix(vec3(.20,.36,.44),vec3(.33,.50,.57),vn(w*.2))+cr*vec3(.20,.22,.22);ice=mix(ice,uSky*.85,.12+.55*fr);
   diffuseColor.rgb=mix(ice,vec3(.74,.785,.86)*(.95+.07*vn(w*.9)),d);}`});
for(const l of NVL){const s=new THREE.Shape(l.P.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,iceMat);m.position.y=l.lev;m.updateMatrix();m.matrixAutoUpdate=false;m.receiveShadow=true;scene.add(m);}
