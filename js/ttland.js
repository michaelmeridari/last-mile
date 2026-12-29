/* ---------- Tortanya: the land close up ----------
   Fetched when you come near (js/lands.js). Banks beside the roads, the canyon and the river banks in fine squares, rope rails
   where the ground falls away, water, the two waterfalls, the Hundred Planks, everything that grows, the marker posts, and what
   you hear. Roads, heights and sites are in js/am/tortanya.js.
     ttLater(fn)          something for the whole country, once you're near
     ttTile(M,x,z,v)      put v in a list by terrain tile, for a TILE_HOOK of your own
     ttStat(m,x,z,far)    add a mesh that's only drawn when it's nearer than far
     TTTICKS              what wants doing every frame: push (dt,live)=>{}
     TTPLANT              the plants' names and heights, for plantAll. A name with "bush" in it can be ridden through */
const ttLater=fn=>soon({land:'tortanya'},fn),TTL_=LANDS.tortanya,TTTICKS=[],TTSTAT=[];
const ttTile=(M,x,z,v)=>{const k=Math.floor(x/TILE)+','+Math.floor(z/TILE);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(v);};
function ttStat(m,x,z,far){m.updateMatrixWorld(true);m.traverse(o=>{o.matrixAutoUpdate=false;});scene.add(m);TTSTAT.push({m,x,z,far:far||1500});m.visible=Math.hypot(x-bodyX(),z-bodyZ())<(far||1500);return m;}

/* ---- 1. the ground beside the roads, finer than the tiles ---- */
const TTR_AT=new Map(),TT_E=[-.7,.35,1.3,2.1,3.1,5.4,9,14.5,22,31,34],TT_ET=[-.35,.4,1.2,2.2,3.6,6,10,16,24,31,34];
{const add=(P_,half,r)=>{for(let i=1;i<P_.length;i++){const a=P_[i-1],b=P_[i];if(a.br||b.br||b.x>-2||r.rope)continue;ttTile(TTR_AT,(a.x+b.x)/2,(a.z+b.z)/2,{P:P_,i,half,r});}};
 for(const r of TTROADS)add(r.pts,r.wide||r.half,r);for(const r of ROADS)if(!r.land&&(r.pts[r.n-1].x<-900||r.pts[0].x<-900))add(r.pts,r.half,r);}
function ttReach(x,z,nx,nz,half,max){const past=e=>{const px=x+nx*(half+e),pz=z+nz*(half+e),L=TTG.get(ttKey(Math.floor(px/60),Math.floor(pz/60)));if(!L)return false;for(let k=0;k<L.length;k++){const s=L[k];if(s.br)continue;let t=((px-s.ax)*s.dx+(pz-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;if(looseEnd(s,t))continue;if((t===0||t===1)&&Math.abs(s.ax+t*s.dx-x)+Math.abs(s.az+t*s.dz-z)<1.2)continue;const ex=s.ax+t*s.dx-px,ez=s.az+t*s.dz-pz;if(Math.sqrt(ex*ex+ez*ez)-s.half<e-.5)return true;}return false;};
  for(let e=2;e<=max;e+=3)if(past(e)){let a=Math.max(-.7,e-3),b=e;for(let k=0;k<5;k++){const m=(a+b)/2;past(m)?b=m:a=m;}return a;}return max;}
const ttGeo=(pos,col,idx)=>{const g=new THREE.BufferGeometry(),n=pos.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('aF',new THREE.BufferAttribute(new Float32Array(n).fill(-.3),1));g.setIndex(idx);g.computeVertexNormals();return g;};
TILE_HOOKS.push({*build(ti,tj){const L=TTR_AT.get(ti+','+tj);if(!L)return null;const pos=[],col=[],idx=[],ox=ti*TILE,oz=tj*TILE,N=TT_E.length,C=new THREE.Color(),V=new THREE.Color();
  const rows=new Map(),row=(q,i,s)=>{const k=i*2+(s>0?1:0);let M=rows.get(q.P);if(!M)rows.set(q.P,M=new Map());if(M.has(k))return M.get(k);const p=q.P===q.r.pts?flareEnd(q.r,i):q.P[i],nx=-p.tz*s,nz=p.tx*s,half=q.r.taper?lerp(q.r.taper[0],q.r.taper[1],p.s/q.r.len):flareHalf(q.r,p.s,q.half),R=ttReach(p.x,p.z,nx,nz,half,34),b=pos.length/3,E=q.r.cls==='trail'?TT_ET:TT_E,tr=E===TT_ET;let hp=p.y,ep=0,le=null,lh=0;
    for(let n=0;n<N;n++){const e=Math.min(E[n],R),x=p.x+nx*(half+e),z=p.z+nz*(half+e);let h=n===0?p.y-.05:e===le?lh:groundH(x,z);le=e;lh=h;if(n===N-1&&R>=32)h-=1.6;pos.push(x-ox,h,z-oz);
      ttColour(x,z,h,n>3?Math.abs(h-hp)/Math.max(1,e-ep):0,C);if(e<4){V.setRGB(.60,.33,.19);const j=ttWild(x,z);if(j)V.lerp(_c1.setRGB(.24,.19,.10),j);C.lerp(V,smooth(tr?2.2:4,.4,e)*.7);}hp=h;ep=e;col.push(C.r,C.g,C.b);}
    M.set(k,b);return b;};
  const fill=stripFill(pos,idx,[[col,3]],ox,oz,N,groundH);
  let c=0;for(const q of L)for(const s of[-1,1]){if(++c%24===0)yield;fill(row(q,q.i-1,s),row(q,q.i,s),s);}
  const m=new THREE.Mesh(ttGeo(pos,col,idx),terrainMat);m.receiveShadow=true;m.userData.own=true;const G=new THREE.Group();G.position.set(ox,0,oz);G.add(m);G.userData.long=true;return G;}});

/* ---- 2. the canyon, the falls and every bank of water, in 5 m squares over the coarse ground ---- */
TILE_HOOKS.push({*build(ti,tj){const ox=ti*TILE,oz=tj*TILE;if(ox>-4000||ox<-13800||oz<-14300||oz>-1500)return null;const S=5,n=TILE/S,E=new Float32Array((n+1)*(n+1));let any=false;
  /* a rough look first */
  {let hit=false;for(let j=0;j<=10&&!hit;j++)for(let i=0;i<=10;i++){ttRaw(ox+i*50,oz+j*50);if(TTF.e<72){hit=true;break;}}if(!hit)return null;yield;}
  for(let j=0;j<=n;j++){if(j%14===13)yield;for(let i=0;i<=n;i++){ttRaw(ox+i*S,oz+j*S);if((E[j*(n+1)+i]=TTF.e)<14)any=true;}}if(!any)return null;
  const id=new Int32Array((n+1)*(n+1)).fill(-1),pos=[],col=[],idx=[],C=new THREE.Color(),lim=22;
  for(let j=0;j<=n;j++){if(j%6===5)yield;for(let i=0;i<=n;i++){let near=false;for(const[a,b]of[[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const u=i+a,v=j+b;if(u>=0&&v>=0&&u<=n&&v<=n&&E[v*(n+1)+u]<lim){near=true;break;}}if(!near)continue;
      const e=E[j*(n+1)+i],x=ox+i*S,z=oz+j*S,h=ttGround(x,z,3);ttColour(x,z,h,0,C);id[j*(n+1)+i]=pos.length/3;pos.push(x-ox,e>=lim?h-3.2:h,z-oz);col.push(C.r,C.g,C.b);}}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=id[j*(n+1)+i],b=id[j*(n+1)+i+1],c=id[(j+1)*(n+1)+i],d=id[(j+1)*(n+1)+i+1];if(a<0||b<0||c<0||d<0||Math.min(E[j*(n+1)+i],E[j*(n+1)+i+1],E[(j+1)*(n+1)+i],E[(j+1)*(n+1)+i+1])>=lim)continue;const A=pos[a*3+1],B=pos[b*3+1],Cc=pos[c*3+1],D=pos[d*3+1];Math.abs(A-D)<Math.abs(B-Cc)?idx.push(a,c,d,a,d,b):idx.push(a,c,b,b,c,d);}
  if(!idx.length)return null;yield;const m=new THREE.Mesh(ttGeo(pos,col,idx),terrainMat);m.receiveShadow=true;m.userData.own=true;const G=new THREE.Group();G.position.set(ox,0,oz);G.add(m);G.userData.long=true;return G;}});

/* ---- 3. rope rails, wherever the ground falls away beside a road or a trail ---- */
const TTBARR=new Map();
ttLater(function*(){for(const r of TTROADS){if(!['dirt','trail','b','a'].includes(r.cls)||r.taper)continue;for(const s of[-1,1]){yield;
    const need=r.pts.map((p,i)=>{if(i%12===0&&p.x>-4000)return false;const at=e=>groundH(p.x-p.tz*s*(r.half+e),p.z+p.tx*s*(r.half+e));return p.y-at(4.5)>2.1||p.y-at(9)>4.6;});yield;const
      open=r.pts.map((p,i)=>{const x=p.x-p.tz*s*(r.half+1.3),z=p.z+p.tx*s*(r.half+1.3),q=roadAt(x,z,p.y);if(p.ford||i<2&&r.name!=='Lake Trail'||i>r.n-3)return false;return!(q&&q.r!==r&&q.d<q.r.half+1.6);});
    const f=need.map((_,i)=>{if(!open[i])return false;for(let k=-3;k<=3;k++)if(need[i+k])return true;return false;});yield;
    for(let i=0;i<r.n;i++){if(!f[i])continue;let j=i;while(j<r.n-1&&f[j+1])j++;if(j-i>=2)for(let k=i+1;k<=j;k++){const a=r.pts[k-1],b=r.pts[k],o=r.half+1.15;ttTile(TTBARR,(a.x+b.x)/2,(a.z+b.z)/2,{r,k,s,z:k===j});
        const ax=a.x-a.tz*s*o,az=a.z+a.tx*s*o,bx=b.x-b.tz*s*o,bz=b.z+b.tx*s*o;addRect((ax+bx)/2,(az+bz)/2,.16,Math.hypot(bx-ax,bz-az)/2+.25,Math.atan2(bx-ax,bz-az),Math.min(a.y,b.y)-2.5,Math.max(a.y,b.y)+3);}
      i=j;}}}
  /* and along the front of the viewpoint */
  const s=TTSITES.viewpoint,L=[];for(let k=0;k<=9;k++)L.push([s.x-s.hw+1.4+Math.abs(k-4.5)*.25,s.z-s.hd+2+k*(s.hd*2-4)/9]);const g=new GB();ttRope(g,L.map(([x,z])=>[x-s.x,groundH(x,z)-s.y,z-s.z]),1);for(let k=1;k<L.length;k++){const a=L[k-1],b=L[k];addRect((a[0]+b[0])/2,(a[1]+b[1])/2,.2,Math.hypot(b[0]-a[0],b[1]-a[1])/2+.2,Math.atan2(b[0]-a[0],b[1]-a[1]));}
  const m=new THREE.Mesh(g.build(),furnMat);m.position.set(s.x,s.y,s.z);ttStat(m,s.x,s.z,900);});
/* posts with a band of paint and two slack ropes between them. L: [x,y,z] in the piece's own space */
const TTPAINT=[0x1f8a86,0x2b3f8c,0xd9a033,0xf0e6d0];
function ttRope(g,L,big){const W=0x7a5a3a,R=0xb79c6c,h=big?1.15:1.0;L.forEach((p,i)=>{g.tube([p[0],p[1]-.7,p[2]],[p[0]+.03,p[1]+h+.1,p[2]],.075,.06,6,W,true);g.tube([p[0],p[1]+h-.22,p[2]],[p[0],p[1]+h-.08,p[2]],.082,.080,6,TTPAINT[i%3]);if(!i)return;const a=L[i-1];for(const y of[h-.02,h*.52]){let q=[a[0],a[1]+y,a[2]];for(let k=1;k<=3;k++){const t=k/3,e=[lerp(a[0],p[0],t),lerp(a[1],p[1],t)+y-.26*t*(1-t)*2,lerp(a[2],p[2],t)];g.tube(q,e,.022,.022,4,R);q=e;}}});}
TILE_HOOKS.push({build(ti,tj){const L=TTBARR.get(ti+','+tj);if(!L)return null;const ox=ti*TILE,oz=tj*TILE,g=new GB(),at=(q,k)=>{const p=q.r.pts[k],o=q.r.half+1.15;return[p.x-p.tz*q.s*o-ox,Math.min(p.y+.1,Math.max(p.y-.7,groundH(p.x-p.tz*q.s*o,p.z+p.tx*q.s*o))),p.z+p.tx*q.s*o-oz];};
  for(const q of L)ttRope(g,[at(q,q.k-1),at(q,q.k)]);const m=new THREE.Mesh(g.build(),furnMat);m.userData.own=true;m.castShadow=GFX.q>=2;const G=new THREE.Group();G.position.set(ox,0,oz);G.add(m);G.userData.flora=true;return G;}});

/* ---- 4. water. aW: [across -1 to 1, metres along, how white] ---- */
const TTWM=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x889988,shininess:80,transparent:true,opacity:.95,side:THREE.DoubleSide}),{key:'ttwater',uniforms:{uSky:skyU.hor},vert:'attribute vec3 aW;varying vec3 vW;',vertMain:'vW=aW;',frag:'uniform vec3 uSky;varying vec3 vW;',
  color:`{vec2 w=vWP.xz;float px=length(fwidth(w)),nr=smoothstep(3.,.4,px),sp=.6+2.4*vW.z,s=vW.y-uTime*(1.1+vW.z*3.5),u=vW.x*9.;float a=vn(vec2(u*.7+vn(vec2(s*.05,3.))*3.,s*.22))+.6*vn(vec2(u*1.7,s*.6+4.))+.35*vn(w*2.1+uTime*.6);
    vec3 V=normalize(cameraPosition-vWP);float fr=pow(1.-clamp(abs(V.y),0.,1.),3.);vec3 c=mix(vec3(.12,.17,.09),vec3(.20,.23,.12),a*.5);c=mix(c,uSky,.10+.55*fr);c*=(.88+.16*a*nr);
    float ed=smoothstep(.72,1.,abs(vW.x))*.35,fo=smoothstep(1.32-vW.z*.95-ed,1.58-vW.z*.75-ed,a+(vn(w*3.1-uTime*.4)-.5)*.35*nr);c=mix(c,vec3(.93,.95,.92)*(1.-uNight*.80),clamp(fo,0.,1.)*(.55+.4*vW.z)*mix(.5,1.,nr));
    diffuseColor.rgb=c*(1.-uNight*.35);diffuseColor.a=mix(.90,.98,vW.z);}`});
function ttWaterMesh(pos,aw,idx,x,z,far){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(aw,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,TTWM);m.position.set(x,0,z);m.renderOrder=1;return ttStat(m,x,z,far);}
ttLater(function*(){
  const rib=(P,ex,foam)=>{const CH=30;for(let i0=0;i0<P.length-1;i0+=CH){const i1=Math.min(P.length-1,i0+CH),c=P[(i0+i1)>>1],pos=[],aw=[],idx=[];
      for(let i=i0;i<=i1;i++){const p=P[i],hw=p.hw+ex,sl=i?Math.max(0,(P[i-1].y-p.y)/Math.max(1,p.s-P[i-1].s)):0,f=Math.max(foam?foam(p,i):0,smooth(.012,.16,sl));for(let k=0;k<5;k++){const u=(k-2)/2;pos.push(p.x-p.tz*hw*u-c.x,p.y,p.z+p.tx*hw*u-c.z);aw.push(u,p.s,f);}if(i>i0)for(let k=0;k<4;k++){const a=(i-i0-1)*5+k,b=a+5;idx.push(a,b,a+1,b,b+1,a+1);}}
      let r=0;for(const p of P.slice(i0,i1+1))r=Math.max(r,Math.hypot(p.x-c.x,p.z-c.z));ttWaterMesh(pos,aw,idx,c.x,c.z,2700+r);}};
  rib(TTUP,2,(p,i)=>smooth(130,10,TTUP[TTUP.length-1].s-p.s)*.8);yield;for(const P of TTSTREAMS){rib(P,1.6);yield;}
  /* the river itself, below the big falls, and the lake are in js/ttkayak.js */
  const disc=(x,z,y,rx,rz,far,f)=>{const pos=[0,y,0],aw=[0,0,0],idx=[],n=48;for(let r=1;r<=4;r++)for(let k=0;k<n;k++){const a=k/n*6.2832,q=r/4;pos.push(Math.cos(a)*rx*q,y,Math.sin(a)*rz*q);aw.push(Math.cos(a)*q*.6,Math.sin(a)*q*rz*.15,f?f(Math.cos(a)*rx*q,Math.sin(a)*rz*q):0);if(r===1)idx.push(0,1+(k+1)%n,1+k);else{const o=1+(r-2)*n,i=1+(r-1)*n,m=(k+1)%n;idx.push(o+k,o+m,i+k,o+m,i+m,i+k);}}ttWaterMesh(pos,aw,idx,x,z,far);};
  for(const w of TTHOLES)disc(w.x,w.z,w.y,w.rx*1.15,w.rz*1.15,2200);
  disc(TTCUR.x,TTCUR.z+10,TTCUR.y,TTCUR.r+7,TTCUR.r+3,1400,(x,z)=>smooth(13,2,Math.hypot(x*.7,z+15)));});

/* ---- 5. the falls. Falling water is a curved sheet, streaked by the shader and torn at the edges. aW: [across, metres fallen, how thick] ---- */
const TTFALLM=worldFX(new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,side:THREE.DoubleSide,depthWrite:false}),{key:'ttfall',vert:'attribute vec3 aW;varying vec3 vW;',vertMain:`vW=aW;transformed.x+=sin(uTime*1.7+aW.y*.11)*.012*aW.y;`,frag:'varying vec3 vW;',
  color:`{float y=vW.y-uTime*(9.+.10*vW.y),u=vW.x*8.,far=smoothstep(.02,.3,fwidth(u));float a=vn(vec2(u*1.6+vn(vec2(y*.04,1.)),y*.055)),b=vn(vec2(u*4.7,y*.13+3.)),c=vn(vec2(u*13.,y*.31+9.));float v=a*.55+mix(b,.5,far*.5)*.3+mix(c,.5,far)*.2;
    float ed=smoothstep(1.,.62,abs(vW.x)+(vn(vec2(y*.10,u*.5))-.5)*.35),al=smoothstep(.30-.22*vW.z,.62-.20*vW.z,v)*ed;
    diffuseColor.rgb=mix(vec3(.62,.74,.76),vec3(1.),smoothstep(.35,.7,v))*(1.-uNight*.45);diffuseColor.a=al*(.55+.42*vW.z);}`,emissive:'totalEmissiveRadiance+=diffuseColor.rgb*(.26*(1.-uNight)+.05);'});
function ttSheet(x,y,z,w0,w1,drop,out,thick,nu,nv,ph){const pos=[],aw=[],idx=[];for(let j=0;j<=nv;j++){const t=j/nv,d=drop*t*t,o=out*t,w=lerp(w0,w1,t);for(let i=0;i<=nu;i++){const u=i/nu*2-1;pos.push(u*w,-d,o-(1-u*u)*-.9*t-Math.abs(u)*.8+ .5*Math.sin(u*5+ph)*t);aw.push(u,d+t*2+ph*17,thick*(1-.25*t));if(i&&j){const a=j*(nu+1)+i;idx.push(a-nu-2,a-1,a-nu-1,a-nu-1,a-1,a);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(aw,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,TTFALLM);m.position.set(x,y,z);m.renderOrder=3;return m;}
const TTMIST={big:null,cur:null,bow:null};
/* a cloud of spray: soft blobs rising from (x,y,z), sp metres either way and h high */
function ttSpray(n,x,y,z,sx,sz,h,size,op){const t=canTex(64,64,(g)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,.85)');q.addColorStop(.4,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.clearRect(0,0,64,64);g.fillStyle=q;g.fillRect(0,0,64,64);}),g=new THREE.BufferGeometry(),p=new Float32Array(n*3),r=mulberry(n*7+3),S=[];
  for(let i=0;i<n;i++)S.push([r(),r()*2-1,r()*2-1,.5+r()]);g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({map:t,size,transparent:true,opacity:op,depthWrite:false,color:0xffffff}));m.position.set(x,y,z);m.frustumCulled=false;m.renderOrder=4;scene.add(m);m.visible=false;return{m,p,S,x,y,z,sx,sz,h,op};}
function ttSprayTick(q,dt,far){const d=Math.hypot(q.x-bodyX(),q.z-bodyZ());q.m.visible=d<far;if(!q.m.visible)return;q.m.material.color.setScalar(lerp(.95,.16,FX.night.value));q.m.material.opacity=q.op*(.75+.25*Math.sin(FX.time.value*.6));
  for(let i=0;i<q.S.length;i++){const s=q.S[i];s[0]+=dt*.10*s[3];if(s[0]>1)s[0]-=1;const t=s[0];q.p[i*3]=s[1]*q.sx*(.35+.9*t);q.p[i*3+1]=q.h*t*(1.6-.6*t);q.p[i*3+2]=s[2]*q.sz*(.35+.9*t)+t*q.sz*.5;}q.m.geometry.attributes.position.needsUpdate=true;}
/* a block of banded rock with lumps in it, as a mesh: laid where the ground alone can't make an edge */
const TTROCKM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1,side:THREE.DoubleSide,flatShading:true}),{key:'ttrock',color:'{float b=vn(vec2(vWP.y*.55+vn(vWP.xz*.12)*3.,2.)),d=vn(vec2(vWP.x*1.3+vWP.z,vWP.y*2.));diffuseColor.rgb*=(.62+.55*b)*(.8+.4*d);}'});
function ttSlab(g,x0,x1,y0,y1,z0,z1,col,seed,nx,ny,nz){const b=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0,nx||10,ny||3,nz||5),P=b.attributes.position,C=new THREE.Color(col);for(let i=0;i<P.count;i++){const x=P.getX(i)+(x0+x1)/2,y=P.getY(i)+(y0+y1)/2,z=P.getZ(i)+(z0+z1)/2,u=(x-x0)/(x1-x0)*2-1,k=1-.35*u*u;P.setXYZ(i,x+1.3*gnoise(y/3+seed,z/3),y+.8*gnoise(x/3.4+seed,z/3)-(1-k)*(y<(y0+y1)/2?-1.2:1.0),z1<z0?z:lerp(z0,z,z>z0+.1?k:1)+1.2*gnoise(x/2.7,y/2.3+seed));}
  b.computeVertexNormals();g.geo(b,(c,x,y,z)=>c.copy(C).multiplyScalar(.8+.35*vnoise(x*.7+seed,z*.7+y)));}
ttLater(function*(){
  const L=TTLIP,P=TTRIV[0],drop=L.y-P.y;for(const[w0,w1,o,th,dy,ph]of[[12.6,15.5,25,1,0,0],[10.5,13,27.5,.8,-.1,2],[13.4,19,22,.45,-.2,4]])ttStat(ttSheet(L.x,L.y+dy,L.z+3.5,w0,w1,drop,o,th,16,26,ph),L.x,L.z,5200);yield;
  /* rock on either side of the lip, and teeth in the middle of it */
  {const g=new GB();for(const[x0,x1,y0,y1,z0,z1,s]of[[-31,-12.6,-16,2.2,-9,8.5,1],[12.9,32,-19,2.6,-9,8,5],[-2.6,-.4,-6,.9,1,6,9],[3.6,5.2,-5,.7,1,5.6,13],[-26,-15,-46,-18,-2,9.5,17],[16,27,-60,-22,-2,10,21]]){ttSlab(g,x0,x1,y0,y1,z0,z1,0xa85a34,s);yield;}
    const r=mulberry(99);for(let i=0;i<34;i++){const a=(r()*.94+.53)*Math.PI*2*(i%2?1:-1),d=30+r()*11,s=.8+r()*2.6;if(Math.cos(a)<-.55&&i%3)continue;if(Math.cos(a)>.70){/* the way out, for kayaks (the same line's in ttkayak.js) */r();continue;}const q=new THREE.IcosahedronGeometry(s,1),M=new THREE.Matrix4().makeRotationY(r()*6).setPosition(P.x+Math.sin(a)*d-L.x,P.y-L.y-.2+s*.15,P.z+Math.cos(a)*d-L.z);q.scale(1.2,.8,1);g.geo(q,(c,x,y,z)=>c.set(0x8a4e32).multiplyScalar(.7+.4*vnoise(x,z+y)),M);}
    const m=new THREE.Mesh(g.build(),TTROCKM);m.castShadow=m.receiveShadow=true;m.position.set(L.x,L.y,L.z);ttStat(m,L.x,L.z,4200);}yield;
  TTMIST.big=ttSpray(110,P.x,P.y-1,P.z-26,26,15,62,32,.115);
  /* the rainbow: seven thin rings, stood facing you */
  {const pos=[],col=[],idx=[],n=40,B=[[.9,.15,.1],[1,.5,.1],[.95,.9,.2],[.2,.85,.3],[.15,.6,.95],[.25,.25,.9],[.55,.2,.8]];for(let i=0;i<=n;i++){const a=.12+(Math.PI-.24)*i/n,f=Math.sin(a)**.6;for(let k=0;k<9;k++){const r=66-k*1.25,c=B[clamp(k-1,0,6)],q=k===0||k===8?0:f;pos.push(Math.cos(a)*r,Math.sin(a)*r,0);col.push(c[0]*q,c[1]*q,c[2]*q);if(i&&k){const v=i*9+k;idx.push(v-10,v-9,v-1,v-9,v,v-1);}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false,opacity:0}));m.position.set(P.x,P.y+8,P.z-8);m.renderOrder=5;m.visible=false;scene.add(m);TTMIST.bow=m;}yield;
  /* the Curtain: a lip of rock standing well out from the cliff, the water off the end of it, and room to walk behind */
  {const c=TTCUR,top=c.drop,g=new GB();ttSlab(g,-15,15,top-3.4,top+.15,-20.5,-8.0,0x7d5638,3,14,3,7);ttSlab(g,-34,-13,-3,top+.4,-24,-13,0x774f34,7,9,9,4);ttSlab(g,13,33,-3,top+.6,-24,-12.4,0x6f4a31,11,9,9,4);
    const r=mulberry(41);for(let i=0;i<30;i++){const a=r()*6.28,s=.5+r()*1.5,x=Math.cos(a)*(23+r()*5),z=10+Math.sin(a)*(20.5+r()*4);if(z<-3&&Math.abs(x)>8||x>14&&z>12&&z<40||Math.abs(x)<5&&z>20)continue;const q=new THREE.IcosahedronGeometry(s,1);q.scale(1.25,.7,1);g.geo(q,(C,x,y,z)=>C.set(0x5a5140).multiplyScalar(.7+.4*vnoise(x,z+y)),new THREE.Matrix4().makeRotationY(r()*6).setPosition(x,.3,z));addCirc(c.x+x,c.z+z,s*.9);}
    const m=new THREE.Mesh(g.build(),TTROCKM);m.castShadow=m.receiveShadow=true;m.position.set(c.x,c.y,c.z);ttStat(m,c.x,c.z,1500);for(const e of[-1,1])addRect(c.x+e*24,c.z-18.5,9.5,4.8,0);yield;addRoof(c.x,c.z-14,14,6,0);
    ttStat(ttSheet(c.x,c.y+top-.55,c.z-7.9,4.2,5,top-.4,1.6,1,12,14,1),c.x,c.z,1500);ttStat(ttSheet(c.x,c.y+top-.6,c.z-8.2,5.2,6,top-.4,1.3,.5,12,14,6),c.x,c.z,1500);
    TTMIST.cur=ttSpray(36,c.x,c.y-.3,c.z-5,7,5,9,9,.13);
    /* what hangs from the lip */
    const v=new Plant();for(let i=0;i<46;i++){const x=-14+28*r(),z=-8.4-r()*1.1;if(Math.abs(x)<4.6&&r()<.8)continue;const l=2+r()*6;v.wood([x,top-1.6,z],[x+(r()-.5)*.5,top-1.6-l,z+(r()-.5)*.4],.035,.02,0x3f5a2a,3);for(let k=0;k<3;k++)v.clump(x,top-2-l*r(),z,.28,.38,.28,0x4f7a34,0,r,-30,30);}const M=new THREE.Mesh(v.build(),floraMat);M.position.set(c.x,c.y,c.z);ttStat(M,c.x,c.z,700);}});

/* ---- 6. the Hundred Planks: rope and plank, 194 m of it, slung between four painted posts ---- */
ttLater(function*(){const r=TTJ['The Hundred Planks'],P=r.pts,E=P[0],W_=P[P.length-1],cx=(E.x+W_.x)/2,cz=(E.z+W_.z)/2,cy=E.y,g=new GB(),H=r.half,RC_=0xa98c5e,at=(x,o,y)=>{const u=(E.x-x)/(E.x-W_.x);return[x-cx,E.y-ttSag(2*u-1)-cy+y,E.z-cz+o];},n=640,rn=mulberry(412);
  for(let i=0;i<n;i++){const x=lerp(E.x-.2,W_.x+.2,(i+.5)/n),a=at(x,0,0),w=H+.05+rn()*.12;g.box(a[0]-.125,a[1]-.07,a[2]-w,a[0]+.125,a[1]+.01,a[2]+w,[0x7a5c3c,0x8a6a46,0x6e5236,0x957650][Math.floor(rn()*4)],true);if(i%160===159)yield;}
  /* ropes: two under the deck, a hand rope and a knee rope either side, droppers between, and the main cable from post to post */
  const S=74;for(const s of[-1,1]){const o=s*(H+.12),main=x=>{const u=(E.x-x)/(E.x-W_.x)*2-1;return 1.3+3.4*u*u;};let q=null;for(let k=0;k<=S;k++){const x=lerp(E.x,W_.x,k/S),d=at(x,o,-.09),k1=at(x,o*1.06,.62),h=at(x,o*1.12,1.18),m=at(x,o*1.14,main(x));if(q){for(const[a,b,t]of[[q[0],d,.05],[q[1],k1,.024],[q[2],h,.036],[q[3],m,.045]])g.tube(a,b,t,t,5,RC_);g.tube(q[0],k1,.012,.012,3,RC_);g.tube(q[1],d,.012,.012,3,RC_);}g.tube(d,h,.018,.018,4,RC_);if(main(x)>1.35)g.tube(h,m,.014,.014,3,RC_);q=[d,k1,h,m];}yield;
    addRect(cx,E.z+s*(H+.28),(E.x-W_.x)/2+1.2,.2,0,E.y-8,E.y+4);
    for(const e of[0,1]){const x=(e?W_.x+.4:E.x-.4)-cx,z=E.z-cz+s*(H+.42);g.tube([x,-6,z],[x,5.2,z],.24,.19,9,0x6b4c30,true);for(let k=0;k<4;k++)g.tube([x,1.3+k*.85,z],[x,1.75+k*.85,z],.262-k*.006,.258-k*.006,9,TTPAINT[(k+e)%4]);const X=x+(e?-7:7);g.tube([x,4.75,z],[X,-.3,z+s*1.1],.05,.05,5,RC_);g.tube([X,-1,z+s*1.1],[X-(e?-.15:.15),.5,z+s*1.1],.15,.13,7,0x5e452c,true);addCirc(cx+x,cz+z,.26,E.y-6,E.y+6);}}
  for(const e of[0,1]){const x=(e?W_.x+.4:E.x-.4)-cx;g.tube([x,4.7,E.z-cz-H-.9],[x,4.7,E.z-cz+H+.9],.13,.13,8,0x6b4c30,true);for(let k=0;k<7;k++){const z=E.z-cz-1.2+k*.4;g.tube([x,4.6,z],[x,4.2-.12*(k%2),z],.008,.008,3,RC_);g.tri([x-.02,4.2,z-.13],[x-.02,4.2,z+.13],[x-.02,3.8,z],TTPAINT[k%4]);g.tri([x+.02,4.2,z+.13],[x+.02,4.2,z-.13],[x+.02,3.8,z],TTPAINT[k%4]);}}
  const m=new THREE.Mesh(g.build(),furnMat);m.position.set(cx,cy,cz);m.castShadow=true;ttStat(m,cx,cz,3000);});

/* ---- 7. what grows ---- */
const _ttVine=(p,r,x,y,z,l)=>{let q=[x,y,z];for(let k=1;k<=3;k++){const e=[x+(r()-.5)*.35*k,y-l*k/3,z+(r()-.5)*.35*k];p.wood(q,e,.035,.03,0x4a4a26,3);q=e;}};
/* one long leaf, bent over: from (x,y,z) out along a, l long, w wide, up at first and then dropping by d */
function ttLeaf(p,x,y,z,a,l,w,up,d,m,c0,c1){const C=new THREE.Color(),A=new THREE.Color(c0),B=new THREE.Color(c1),ca=Math.cos(a),sa=Math.sin(a);let pr=null;for(let i=0;i<=m;i++){const t=i/m,q=l*t*(1-.12*t),Y=y+up*t-d*t*t,W=w*Math.sin(Math.PI*Math.min(1,.10+t*.9))+.012;C.copy(A).lerp(B,t);const b=p.k;p.v(x+ca*q-sa*W,Y-W*.35,z+sa*q+ca*W,-sa*.4,.9,ca*.4,C);p.v(x+ca*q,Y,z+sa*q,0,1,0,C);p.v(x+ca*q+sa*W,Y-W*.35,z+sa*q-ca*W,sa*.4,.9,-ca*.4,C);if(pr!==null)p.i.push(pr,b,pr+1,pr+1,b,b+1,pr+1,b+1,pr+2,pr+2,b+1,b+2);pr=b;}}
Object.assign(TREE_MAKERS,{
  /* the flat-topped tree */
  ttacacia(r,lo){const p=new Plant(),B=0x6e4f38,n=lo?2:5,tw=r()*6;p.wood([0,-.5,0],[.15,1.5,.05],.28,.21,B,lo?4:7);for(let k=0;k<n;k++){const a=tw+k*6.283/n+r()*.5,q=1.5+r()*.8;p.wood([.12,1.4,.04],lo?[Math.cos(a)*q*1.2,5.5,Math.sin(a)*q*1.2]:[Math.cos(a)*q*.55,3.6,Math.sin(a)*q*.55],.15,.09,B,lo?3:5);if(!lo){p.wood([Math.cos(a)*q*.55,3.6,Math.sin(a)*q*.55],[Math.cos(a)*q*1.7,5.5,Math.sin(a)*q*1.7],.09,.035,B,4);p.wood([Math.cos(a)*q*.5,3.4,Math.sin(a)*q*.5],[Math.cos(a+.9)*q*1.1,5.5,Math.sin(a+.9)*q*1.1],.07,.03,B,4);}}
    const m=lo?1:7;for(let k=0;k<m;k++){const a=k*2.4+tw,q=lo||k===0?0:1.9+r()*1.5;p.clump(Math.cos(a)*q,5.75+(k===0?.42:r()*.35),Math.sin(a)*q,lo?4.1:2.0+r()*.5,lo?.78:.50,lo?4.1:2.0+r()*.5,k%2?0x6f7f38:0x82903f,lo?0:1,r,4.9,6.6);}return p;},
  /* the fat one that keeps its water to itself */
  ttbottle(r,lo){const p=new Plant(),B=0x9a7a62,s=lo?6:12;p.wood([0,-.6,0],[0,1.4,0],1.05,1.25,B,s);p.wood([0,1.4,0],[.1,5.2,0],1.25,.8,B,s);p.wood([.1,5.2,0],[.1,6.3,0],.8,.42,B,s);const n=lo?4:8;for(let k=0;k<n;k++){const a=k*6.283/n+r()*.5,q=1.8+r()*1.1,y=7+r()*1.4;p.wood([.1,5.9,0],[Math.cos(a)*q,y,Math.sin(a)*q],.24,.07,B,4);if(!lo)p.wood([Math.cos(a)*q,y,Math.sin(a)*q],[Math.cos(a+.4)*(q+1),y+.8,Math.sin(a+.4)*(q+1)],.07,.03,B,3);p.clump(Math.cos(a)*(q+.4),y+.45,Math.sin(a)*(q+.4),.95,.5,.95,0x7f8c42,0,r,6,9.3);}return p;},
  tttermite(r,lo){const p=new Plant(),n=lo?1:4;for(let k=0;k<n;k++){const h=(k?1.0+r()*.7:2.3),q=k?.42:0,a=k*2.1+r(),X=Math.cos(a)*q,Z=Math.sin(a)*q,R=k?.33:.55,c=k%2?0xa04f2e:0xad5a36,s=lo?5:7;let y=-.3,w=R*1.25;for(let i=1;i<=4;i++){const Y=h*i/4,W=R*(1.12-i*.24)*(.85+r()*.3);p.wood([X+(r()-.5)*.08,y,Z],[X+(r()-.5)*.1,Y,Z+(r()-.5)*.1],w,Math.max(.05,W),c,s);y=Y;w=Math.max(.05,W);}}return p;},
  ttbushthorn(r,lo){const p=new Plant(),n=lo?1:3;if(!lo)for(let k=0;k<5;k++){const a=k*1.26+r();p.wood([0,-.1,0],[Math.cos(a)*.7,1.2+r()*.5,Math.sin(a)*.7],.04,.015,0x6e543c,3);}for(let k=0;k<n;k++){const a=k*2.1+r();p.clump(Math.cos(a)*(n>1?.6:0),1.2+r()*.3,Math.sin(a)*(n>1?.6:0),lo?1.2:.85,.62,lo?1.2:.85,k%2?0x7d8344:0x8c8a48,lo?0:1,r,.3,2);}return p;},
  ttbushdry(r,lo){const p=new Plant(),n=lo?5:15;for(let k=0;k<n;k++)ttLeaf(p,0,-.05,0,k*2.4+r(),.75+r()*.4,.035,.95+r()*.4,.55,2,0xa8853c,0xe0c070);p.mark(0);return p;},
  ttaloe(r,lo){const p=new Plant(),n=lo?7:16;for(let k=0;k<n;k++)ttLeaf(p,0,0,0,k*2.4,.75-k*.012,.085,.35+k*.05,.18,3,0x5d7f62,0xa5774e);if(!lo){p.wood([0,.2,0],[.05,1.55,0],.03,.02,0x8a5a3a,4);for(let k=0;k<3;k++)p.clump(.05,1.25+k*.17,0,.10-k*.02,.13,.10-k*.02,0xe06a2c,0,r,.5,1.8);}p.mark(0);return p;},
  ttrock(r,lo){const p=TREE_MAKERS.rock(r,lo);for(let i=0;i<p.k*3;i++)p.c[i]=Math.min(1,p.c[i]*[1.42,.78,.56][i%3]);return p;},
  /* the giant: buttresses, a bare grey trunk, a crown like a cloud, and everything else hanging off it */
  ttkapok(r,lo){const p=new Plant(),B=0x8a7d68,H=21,lx=(r()-.5)*1.6,lz=(r()-.5)*1.6,tw=r()*6;p.wood([0,-1,0],[lx*.4,8,lz*.4],.85,.62,B,lo?5:9);p.wood([lx*.4,8,lz*.4],[lx,H,lz],.62,.42,B,lo?5:8);
    const nb=lo?3:6,C=new THREE.Color(B);for(let k=0;k<nb;k++){const a=tw+k*6.283/nb+r()*.3,ca=Math.cos(a),sa=Math.sin(a),R=2.3+r()*1.2,hh=3.4+r()*1.8,th=.10;const T=[[.55,hh],[.75,hh*.55],[1.3,hh*.22],[R,-.3]];for(let i=1;i<T.length;i++){const[u0,y0]=T[i-1],[u1,y1]=T[i];for(const s of[-1,1]){const q=(u,y)=>[ca*u-sa*th*s,y,sa*u+ca*th*s];const A=q(u0,-.6),D=q(u1,-.6),E=q(u1,y1),F=q(u0,y0);s>0?p.quad(D,A,F,E,C):p.quad(A,D,E,F,C);}}}p.mark(0);
    if(!lo)for(let k=0;k<6;k++){const a=tw+k*1.05;p.wood([lx*.9,H-2.5,lz*.9],[lx+Math.cos(a)*4.2,H+1.6+r(),lz+Math.sin(a)*4.2],.24,.09,B,5);}
    const n=lo?2:8;for(let k=0;k<n;k++){const a=k*2.4+tw,q=lo?k*1.8:k===0?0:3.4+r()*1.8;p.clump(lx+Math.cos(a)*q,H+1.8+(k===0?1.6:r()*1.3),lz+Math.sin(a)*q,lo?6.4:4.3+r()*.9,lo?2.9:2.1+r()*.5,lo?6.4:4.3+r()*.9,k%2?0x3f6428:0x52762f,lo?0:1,r,H-1,H+5.2);}
    if(!lo)for(let k=0;k<8;k++){const a=k*.8+r(),q=2.4+r()*2.8;_ttVine(p,r,lx+Math.cos(a)*q,H+.8,lz+Math.sin(a)*q,6+r()*11);}return p;},
  ttjung(r,lo){const p=new Plant(),B=0x5e4c38,lx=(r()-.5)*1.4;p.wood([0,-.6,0],[lx,8.4,0],.34,.20,B,lo?4:6);if(!lo)for(let k=0;k<4;k++){const a=k*1.6+r();p.wood([lx*.8,6.6,0],[lx+Math.cos(a)*2.2,9.6,Math.sin(a)*2.2],.13,.06,B,4);}const n=lo?2:6;for(let k=0;k<n;k++){const a=k*2.4+r(),q=lo?k*.9:k===0?0:1.7+r()*.9;p.clump(lx+Math.cos(a)*q,lo?9.7+k*1.4:k===0?12:8.9+r()*2,Math.sin(a)*q,lo?3.9:2.8+r()*.6,lo?3.1:2.0+r()*.5,lo?3.9:2.8+r()*.6,[0x38602a,0x4b7430,0x5a8234][k%3],lo?0:1,r,7,13.6);}if(!lo)for(let k=0;k<4;k++){const a=k*1.7+r();_ttVine(p,r,lx+Math.cos(a)*1.9,8.7,Math.sin(a)*1.9,3+r()*5);}return p;},
  ttpalm(r,lo){const p=new Plant(),H=7.6,bx=(r()-.5)*2,bz=(r()-.5)*2,S=lo?2:7,at=t=>[bx*t*t,H*t,bz*t*t];for(let k=0;k<S;k++){const a=at(k/S),b=at((k+1)/S);if(!k)a[1]=-.4;p.wood(a,b,.19+(k?0:.08),.15,k%2?0x7c6c50:0x6a5a42,lo?4:6);}const n=lo?7:15;for(let k=0;k<n;k++){const up=k<n*.4?1.9:k<n*.8?1.0:.2;ttLeaf(p,bx,H+.1,bz,k*2.4+r()*.3,2.9+r()*.7,lo?.42:.36,up,2.7,lo?3:5,0x3f6a2a,0x74973c);}p.mark(0);return p;},
  ttbushtfern(r,lo){const p=new Plant();p.wood([0,-.3,0],[.12,2.2,0],.13,.11,0x4a3828,lo?3:5);const n=lo?6:12;for(let k=0;k<n;k++)ttLeaf(p,.12,2.2,0,k*2.4+r()*.3,1.7+r()*.4,.26,k<n/2?1.0:.55,1.15,lo?2:4,0x3c6a2c,0x7da044);p.mark(0);return p;},
  ttbushbanana(r,lo){const p=new Plant(),n=lo?5:9;p.wood([0,-.2,0],[0,1.1,0],.14,.09,0x6a7a3a,lo?3:5);for(let k=0;k<n;k++)ttLeaf(p,0,1.0,0,k*2.4+r()*.4,1.7+r()*.5,.34,1.7-.10*k,1.15,lo?2:4,0x4c8030,0x86ad48);p.mark(0);return p;},
  ttbushlow(r,lo){const p=new Plant(),n=lo?1:3;for(let k=0;k<n;k++){const a=k*2.1+r();p.clump(Math.cos(a)*(n>1?.6:0),.75+r()*.3,Math.sin(a)*(n>1?.6:0),lo?1.3:1.0,lo?1.0:.8,lo?1.3:1.0,k%2?0x3a6228:0x4a7430,lo?0:1,r,-.2,1.9);}return p;}});
const TTPLANT={ttacacia:6.4,ttbottle:9,tttermite:2.3,ttbushthorn:1.8,ttbushdry:1.1,ttaloe:1.5,ttrock:1.5,ttkapok:25,ttjung:13.4,ttpalm:9,ttbushtfern:3,ttbushbanana:2.6,ttbushlow:1.7};
Object.assign(TREE_H,TTPLANT);
ttLater(function*(){for(const k in TTPLANT){TREES[k]=[];for(let v=0;v<3;v++){yield;const s=k.length*977+v*131+k.charCodeAt(4)*31;if(v===2&&/bush|aloe|termite/.test(k)){TREES[k].push(TREES[k][0]);continue;}TREES[k].push({hi:TREE_MAKERS[k](mulberry(s),false).build(),lo:TREE_MAKERS[k](mulberry(s),true).build()});}}
  /* from 400 m off you can't see what's growing under the trees, so nothing's drawn of it */
  for(const k of['ttbushtfern','ttbushbanana','ttbushlow']){const p=new Plant();p.wood([0,0,0],[0,.4,0],.01,.01,0x3a6228,3);const g=p.build();for(const t of TREES[k])t.lo=g;}});

/* is there room for something m metres across here? */
const ttClear=(x,z,m)=>ttEdge(x,z)>m&&plotFree(x,z,1)&&!PADS_NEAR(x,z,4)&&!ttSiteAt(x,z,3)&&!ttBldAt(x,z).some(b=>dmInside(b,x,z,2));
TTL_.items=function*(ti,tj){const rand=mulberry(ti*92821+tj*68917+7),x0=ti*TILE,z0=tj*TILE,out=[];if(x0>=0)return out;
  const wild=Math.max(ttWild(x0+250,z0+250),ttWild(x0,z0),ttWild(x0,z0+500)),N=wild>.03?950:250,two=k=>/bush|aloe|termite/.test(k);
  const put=(x,z,kind,size,y)=>{const k=.8+rand()*.42;out.push({kind,x,y:y-.12,z,rot:rand()*6.28,v:Math.floor(rand()*(two(kind)?2:3)),tint:rand()*1.2-.6,size:size*k,sy:kind==='ttrock'?.6+.6*rand():1,tilt:kind==='ttrock'?rand()*.3:0});/* nothing in the way of the safari bus, or through its fence. Taken away again, not left out, so that the rest grows where it always did */const c=ttResClear(x,z);if(c[0]<(two(kind)?4.3:5.6)||c[1]<2.6||c[0]<30&&Math.hypot(x-TTHOLES[3].x,z-TTHOLES[3].z)<62)out.pop();};
  for(let k=0;k<N;k++){if(k%50===49)yield;const x=x0+rand()*TILE,z=z0+rand()*TILE,q=rand(),u=rand();if(x>-12)continue;const j=ttWild(x,z),h=ttRaw(x,z);if(h>900||TTF.cut<.97||TTF.lake>-9)continue;const dry=TTF.dry>.2,e=ttEdge(x,z);if(e<2.6)continue;
    if(ttWater(x,z)!==null||ttWater(x+5,z)!==null||ttWater(x-5,z)!==null||ttWater(x,z+5)!==null||ttWater(x,z-5)!==null)continue;
    if(!plotFree(x,z,1)||PADS_NEAR(x,z,4)||ttSiteAt(x,z,3)||ttBldAt(x,z).some(b=>dmInside(b,x,z,2)))continue;if(Math.hypot(x-TTCUR.x,z-TTCUR.z)<52)continue;
    const sl=Math.hypot(ttLand(x+6,z)-ttLand(x,z),ttLand(x,z+6)-ttLand(x,z))/6,y=groundH(x,z);
    if(rand()<j){   /* under the trees: giants, a storey below them, palms and tree ferns, and green to your knees */
      if(sl>1.1)continue;if(q<.10){if(e>5.5)put(x,z,'ttkapok',25,y);}else if(q<.34){if(e>3.6)put(x,z,'ttjung',13,y);}else if(q<.47){if(e>3)put(x,z,'ttpalm',8.6,y);}else if(q<.60)put(x,z,'ttbushtfern',3.1,y);else if(q<.76)put(x,z,'ttbushbanana',2.7,y);else if(q<.95)put(x,z,'ttbushlow',1.7+u*.6,y);else if(e>3.4&&sl<.5)put(x,z,'ttrock',1.2+u*1.5,y);continue;}
    if(sl>.75){if(q<.3)put(x,z,q<.12?'ttrock':'ttbushthorn',1.7,y);continue;}
    if(dry){if(q<.14&&e>3.2)put(x,z,'ttrock',.7+u*.9,y);continue;}
    const w=gnoise(x/260+3,z/260),hot=TTKOP.some(k=>Math.hypot(k[0]-x,k[1]-z)<k[3]*.62);
    if(hot&&q<.6){if(e>4)put(x,z,q<.42?'ttrock':q<.5?'ttacacia':'ttaloe',q<.42?1.4+u*u*4:q<.5?6:1.4,y);continue;}
    const pl=Math.hypot(x-TTTOWN.x,z-TTTOWN.z)<TTTOWN.R;if(h>430){if(q<.12)put(x,z,'ttrock',2,y);continue;}
    if(q<(pl?.13:w>.12?.20:.07)){if(e>3.8)put(x,z,'ttacacia',6.6+u*1.6,y);}else if(q<.36)put(x,z,'ttbushthorn',1.7+u*.8,y);else if(q<(pl?.4:.62))put(x,z,'ttbushdry',1.05+u*.4,y);else if(q<.655&&!pl){if(e>3.2)put(x,z,'tttermite',1.5+u*1.5,y);}else if(q<.69){if(e>3.2)put(x,z,'ttrock',.7+u*1.4,y);}else if(q<.715)put(x,z,'ttaloe',1.3,y);else if(q<.722&&e>7&&sl<.2)put(x,z,'ttbottle',8.6,y);}
  /* a wall of it either side of the trails, where you'll see it: the rest of the jungle is thinner than it looks */
  if(wild>.03){let c=0;const seg=TTR_AT.get(ti+','+tj)||[];for(const g of seg){if(g.r.cls!=='trail'||(++c&1&&g.half<2&&false))continue;if(c%20===0)yield;const p=g.P[g.i],s=(c%2?1:-1);for(let k=0;k<4;k++){const e=2.7+Math.pow(rand(),1.7)*34,q=rand(),u=rand(),o=s*(k%2?-1:1)*(g.half+e),x=p.x-p.tz*o+(rand()-.5)*3,z=p.z+p.tx*o+(rand()-.5)*3;if(rand()>ttWild(x,z)*1.1)continue;ttRaw(x,z);if(TTF.cut<.97||TTF.lake>-9)continue;const d=ttEdge(x,z);if(d<2.5||ttSiteAt(x,z,3)||ttWater(x,z)!==null||ttWater(x+4,z)!==null||ttWater(x-4,z)!==null||ttWater(x,z+4)!==null||ttWater(x,z-4)!==null||Math.hypot(x-TTCUR.x,z-TTCUR.z)<52)continue;const y=groundH(x,z);if(Math.hypot(groundH(x+3,z)-y,groundH(x,z+3)-y)>3.6)continue;
      if(q<.10&&d>5.5)put(x,z,'ttkapok',25,y);else if(q<.34&&d>3.4)put(x,z,'ttjung',13.4,y);else if(q<.50&&d>2.9)put(x,z,'ttpalm',8.8,y);else if(q<.66)put(x,z,'ttbushtfern',3.2,y);else if(q<.84)put(x,z,'ttbushbanana',2.8,y);else put(x,z,'ttbushlow',1.8+u*.7,y);}}}
  return out;};
/* grass: gold and up to your boots in the savanna, short and green where the light gets in further west */
TTL_.grass=(x,y,z,r,col)=>{if(x>-8)return 0;if(ttResClear(x,z)[0]<2.2)return 0;const e=ttEdge(x,z);if(e<.5)return 0;ttRaw(x,z);if(TTF.cut<.95||TTF.dry>.25||TTF.lake>-12)return 0;const j=ttWild(x,z);if(e<30||TTF.e<14){const a=groundH(x+1.2,z),b=groundH(x,z+1.2);if(Math.hypot(a-y,b-y)>.8)return 0;}
  if(ttSiteAt(x,z,0)&&j<.5||ttBldAt(x,z).some(b=>dmInside(b,x,z,.6))||ttWater(x,z)!==null)return 0;const q=r();if(j>.4){if(q>.5)return 0;col.setRGB(.24,.40,.13).multiplyScalar(.6+r()*.7);return .16+r()*.24;}
  const t=gnoise(x/19,z/19)+.5*gnoise(x/7,z/7);if(q>(t>-.12?.86:.25))return 0;const g=x<-8000?.5:0;col.setRGB(lerp(.78,.60,g),lerp(.62,.57,g),lerp(.33,.27,g)).multiplyScalar(.74+r()*.45);if(r()<.02)col.setRGB(.85,.30,.12);const T=Math.hypot(x-TTTOWN.x,z-TTTOWN.z)<TTTOWN.R*.8?.45:1;return(.36+r()*.46)*T*(e<4?.35+.16*e:1);};
/* ferns and broad leaves close round you, under the trees: one plant, turned and stretched, in one call */
const TTFERN={im:null,x:1e9,z:1e9,r:38,max:900,c:new Map()};
function ttFernCell(i,j){const k=i+','+j;let L=TTFERN.c.get(k);if(L)return L;L=[];if(TTFERN.c.size>500)TTFERN.c.clear();const r=mulberry(i*7717+j*3331+5);for(let n=0;n<15;n++){const x=(i+r())*10,z=(j+r())*10,a=r(),s=.55+r()*.9,t=r();const J=ttWild(x,z);if(r()>J*.95)continue;const e=ttEdge(x,z);if(e<.35)continue;ttRaw(x,z);if(TTF.cut<.95||TTF.lake>-6||ttSiteAt(x,z,-1)||ttWater(x,z)!==null)continue;L.push([x,groundH(x,z)-.05,z,a*6.28,s*(e<1.4?.45:1),t]);}
  TTFERN.c.set(k,L);return L;}
TTTICKS.push(()=>{const F=TTFERN;if(_frameN%6||GFX.q<1){if(F.im&&GFX.q<1)F.im.visible=false;return;}const x=bodyX(),z=bodyZ();if(x>-9200){if(F.im)F.im.visible=false;return;}if(Math.hypot(x-F.x,z-F.z)<6)return;F.x=x;F.z=z;
  if(!F.im){const p=new Plant(),r=mulberry(77);for(let k=0;k<8;k++)ttLeaf(p,0,0,0,k*.785+r()*.3,.78+r()*.25,.13,.62,.55,3,0xc8d8b0,0xffffff);p.mark(0);const im=F.im=new THREE.InstancedMesh(p.build(),floraMat,F.max);for(let k=0;k<F.max;k++)im.setColorAt(k,_fc.setScalar(1));im.frustumCulled=false;im.receiveShadow=true;scene.add(im);}
  let n=0;const R=F.r;for(let i=Math.floor((x-R)/10);i<=Math.floor((x+R)/10);i++)for(let j=Math.floor((z-R)/10);j<=Math.floor((z+R)/10);j++)for(const q of ttFernCell(i,j)){const d=Math.hypot(q[0]-x,q[2]-z);if(d>R||n>=F.max)continue;const s=q[4]*smooth(R,R-12,d);_fo.position.set(q[0],q[1],q[2]);_fo.rotation.set(0,q[3],0);_fo.scale.set(s,s*(.8+q[5]*.6),s);_fo.updateMatrix();F.im.setMatrixAt(n,_fo.matrix);_fc.setHex(q[5]<.5?0x4f7a34:q[5]<.85?0x3d6a2a:0x7d9a44);F.im.setColorAt(n++,_fc);}
  F.im.count=n;F.im.visible=n>0;F.im.instanceMatrix.needsUpdate=true;F.im.instanceColor.needsUpdate=true;});

/* ---- 8. painted posts along the trails, and a cairn with an old aerial on each of the high spots ---- */
const TTPOSTM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c}),{key:'ttpost'});      /* its own: tinted and untinted instances can't share one */
ttLater(function*(){const V=[],add=(x,z,y,k,rot)=>V.push([x,y,z,k,rot]);
  for(const r of TTROADS){if(r.cls!=='trail'&&r.cls!=='dirt')continue;for(let s=70,k=0;s<r.len-30;s+=r.cls==='trail'?145:260,k++){const p=roadAlong(r,s),e=k%2?1:-1,o=r.half+1.5,x=p.x-p.tz*e*o,z=p.z+p.tx*e*o,y=groundH(x,z);if(Math.abs(y-p.y)>1.1||p.y<ttWater(x,z)||ttSiteAt(x,z,1))continue;const q=roadAt(x,z,p.y);if(q&&q.d<q.r.half+1||RS.on(x,z))continue;add(x,z,y,(k+r.name.length)%4,Math.atan2(p.tx,p.tz));addCirc(x,z,.12);}}yield;
  const g=new GB();g.tube([0,-.6,0],[.02,1.35,0],.085,.07,7,0x6b4c30,true);for(let k=0;k<3;k++)g.tube([0,.72+k*.2,0],[0,.86+k*.2,0],.088,.085,7,k===1?0xf0e6d0:0xffffff);g.box(-.05,1.0,-.10,.05,1.12,-.06,0xf0e6d0);const G=g.build(),ch=new Map();
  for(const v of V){const k=Math.floor(v[0]/1500)+','+Math.floor(v[2]/1500);let l=ch.get(k);if(!l)ch.set(k,l=[]);l.push(v);}
  for(const l of ch.values()){const im=new THREE.InstancedMesh(G,TTPOSTM,l.length);let cx=0,cz=0;l.forEach((v,i)=>{cx+=v[0]/l.length;cz+=v[2]/l.length;});l.forEach((v,i)=>{_fo.position.set(v[0]-cx,v[1],v[2]-cz);_fo.rotation.set(0,v[4],0);_fo.scale.setScalar(1);_fo.updateMatrix();im.setMatrixAt(i,_fo.matrix);im.setColorAt(i,_fc.setHex([0x6fd0c8,0x8fa4f0,0xffd080,0xffb090][v[3]]));});im.position.set(cx,0,cz);im.frustumCulled=false;ttStat(im,cx,cz,1700);}yield;
  for(const[i,h]of TTHIGH.entries()){const b=new GB(),r=mulberry(i+5),y=groundH(h.x,h.z);for(let k=0;k<16;k++){const t=k/16,a=k*2.4,q=(1-t)*.85,s=.42*(1-t*.55),I=new THREE.IcosahedronGeometry(s,1);I.scale(1.2,.6,1);b.geo(I,(c,x,y,z)=>c.set(k%3?0x9a6a4a:0x7d553c).multiplyScalar(.8+.3*vnoise(x*3,z*3)),new THREE.Matrix4().makeRotationY(a).setPosition(Math.cos(a)*q,.1+t*1.5,Math.sin(a)*q));}
    b.tube([0,1,0],[.05,5.4,0],.035,.02,6,0x8d9296);for(let k=0;k<4;k++)b.tube([-.7+k*.1,4.2+k*.3,0],[.75-k*.1,4.2+k*.3,0],.014,.014,4,0xa4a9ad);for(let k=0;k<3;k++){const a=k*2.1;b.tube([.04,4,0],[Math.cos(a)*2.6,-.1,Math.sin(a)*2.6],.009,.009,3,0x70757a);}
    const m=new THREE.Mesh(b.build(),furnMat);m.position.set(h.x,y,h.z);ttStat(m,h.x,h.z,1300);addCirc(h.x,h.z,1.1);}});

/* ---- 9. every frame ---- */
const TTA={n:null,t:0,ok:null,okf:null,said:0,ford:false,drop:null,air:1,vis:0};
function ttNoiseLoops(){const ac=audio.ac,mk=(len,fill)=>{const N=Math.floor(ac.sampleRate*len),b=ac.createBuffer(1,N,ac.sampleRate),d=b.getChannelData(0);fill(d,N,ac.sampleRate);return b;},play=(buf,F)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.loop=true;let q=s;for(const[t,f,Q]of F){const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=Q||.7;q.connect(b);q=b;}g.gain.value=0;q.connect(g);g.connect(audio.sfxBus);s.start();return g;};
  const nz=mk(4,(d,N)=>{let l=0;for(let i=0;i<N;i++){l=l*.86+(Math.random()*2-1)*.5;d[i]=l;}});
  /* insects: four of them, none in step, and one that saws */
  const bug=mk(5,(d,N,sr)=>{for(let i=0;i<N;i++){const t=i/sr;let v=0;for(const[r,ph,sw,a]of[[27,0,2.5,1],[61,.3,1.25,.7],[19,.6,5,.9],[88,.8,1,.4]]){const e=Math.pow(Math.max(0,Math.sin(t*r*6.2832)),5),w=.25+.75*Math.pow(Math.sin(Math.PI*((t/sw+ph)%1)),2);v+=(Math.random()*2-1)*e*w*a;}d[i]=v*.45;}});
  /* frogs, after dark */
  const frog=mk(6,(d,N,sr)=>{for(const[t0,f,n,a]of[[.2,310,3,.5],[1.4,420,2,.4],[2.3,260,4,.5],[3.7,520,2,.25],[4.6,330,3,.45]])for(let k=0;k<n;k++)for(let i=0;i<sr*.13;i++){const t=i/sr,q=Math.floor((t0+k*.21)*sr)+i;if(q<N)d[q]+=Math.sin(6.2832*f*t*(1+.6*t))*Math.sin(Math.PI*t/.13)*a*(.6+.4*Math.sin(t*320));}});
  TTA.n={roar:play(nz,[['lowpass',900],['highpass',50]]),hiss:play(nz,[['bandpass',2100,.5]]),bug:play(bug,[['bandpass',4300,1.6],['highpass',2200]]),frog:play(frog,[['lowpass',1500]])};}
/* too steep to stand on: you stop at the edge instead of finding out */
function ttSteady(dt){const T=TTA;for(const who of['ok','okf']){const ft=who==='okf';if(ft!==P.foot||P.inside||ft&&TKV.on||!ft&&AB.bike>=0){T[who]=null;continue;}const x=ft?FT.x:P.pos.x,z=ft?FT.z:P.pos.z,y=ft?FT.y??P.pos.y:P.pos.y,r=roadAt(x,z,y);let ok=!!(r&&r.on);
    if(!ok){const gx=(groundH(x+1.1,z)-groundH(x-1.1,z))/2.2,gz=(groundH(x,z+1.1)-groundH(x,z-1.1))/2.2;ok=Math.hypot(gx,gz)<(ft?1.9:1.45);}
    const o=T[who];if(ok||!o||Math.hypot(o[0]-x,o[1]-z)>14){if(ok)T[who]=[x,z];else T[who]=null;continue;}
    if(ft){FT.x=o[0];FT.z=o[1];}else{P.pos.x=o[0];P.pos.z=o[1];P.v*=.25;}
    if(performance.now()-T.said>9000){T.said=performance.now();const down=groundH(x,z)<groundH(o[0],o[1]);toast(down?'That\'s an edge':'Too steep',down?'You both look at it for a moment. No':'Even goats go round');}}}
const TTDROP={im:null,L:[],t:0};
function ttSplash(x,y,z,v){const D=TTDROP;if(!D.im){const im=D.im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.045,0),new THREE.MeshLambertMaterial({color:0xdde8e4,emissive:0x445050}),60);im.frustumCulled=false;im.count=0;scene.add(im);}
  for(let k=0;k<9&&D.L.length<60;k++){const a=Math.random()*6.28,q=.6+Math.random()*1.6;D.L.push([x,y,z,Math.cos(a)*q-Math.sin(P.yaw)*v*.35,1.6+Math.random()*2.6,Math.sin(a)*q-Math.cos(P.yaw)*v*.35,0]);}}
function updateTortanya(dt,live){const x=bodyX(),z=bodyZ(),T=TTA;if(x>2600)return;for(const f of TTTICKS)f(dt,live);
  if((T.vis=(T.vis+1)%20)===0||Math.hypot(x-(T.vx||0),z-(T.vz||0))>60)for(const s of TTSTAT){s.m.visible=Math.hypot(s.x-x,s.z-z)<s.far;T.vx=x;T.vz=z;}
  if(TTMIST.big){ttSprayTick(TTMIST.big,dt,2600);if(TTMIST.cur)ttSprayTick(TTMIST.cur,dt,700);const b=TTMIST.bow,d=Math.hypot(b.position.x-x,b.position.z-z),day=smooth(7,9,W.hour)*smooth(18,16.5,W.hour)*(1-W.rain);b.visible=d<2200&&d>45&&day>.02;if(b.visible){b.rotation.y=Math.atan2(x-b.position.x,z-b.position.z);b.material.opacity=.20*day*smooth(45,110,d)*smooth(2200,1500,d);}}
  if(TTDROP.im&&(TTDROP.L.length||TTDROP.im.count)){const D=TTDROP;let n=0;D.L=D.L.filter(q=>{q[6]+=dt;q[4]-=9.8*dt;q[0]+=q[3]*dt;q[1]+=q[4]*dt;q[2]+=q[5]*dt;if(q[6]>.9)return false;_fo.position.set(q[0],q[1],q[2]);_fo.rotation.set(0,0,0);_fo.scale.setScalar(1.3-q[6]);_fo.updateMatrix();D.im.setMatrixAt(n++,_fo.matrix);return true;});D.im.count=n;D.im.instanceMatrix.needsUpdate=true;}
  const here=landOf(x,z)==='tortanya';if(!here){if(T.n)for(const k in T.n)T.n[k].gain.setTargetAtTime(0,audio.ac.currentTime,.5);T.ok=T.okf=null;if(T.net!==undefined&&T.net!==3){T.net=3;$('phNet').textContent='Aldmoor Mobile ▮▮▮';}return;}
  if(live)ttSteady(dt);
  /* through a ford */
  if(live&&!P.foot&&x<-9000){const w=ttWater(x,z),on=w!==null&&w>P.pos.y&&P.v>1.5;if(on){if(!T.ford)sfx('splash',.22+Math.min(.3,P.v*.02));if((TTDROP.t-=dt)<0){TTDROP.t=.05;ttSplash(x,w,z,P.v);}}T.ford=on;}
  if((T.t-=dt)>0)return;T.t=.4;const y=bodyY(),j=ttWild(x,z)*smooth(330,240,y);
  if(audio&&audio.ac&&audio.sfxBus){if(!T.n)ttNoiseLoops();const t=audio.ac.currentTime,q=(live&&!W.mute?1:0)*(P.inside?.12:1)*(P.foot?1:.8*(1-.55*clamp(P.v/24,0,1))),h=W.hour,L=TTRIV[0],D=Math.hypot(x-L.x,z-L.z,(y-L.y)*.6),d2=Math.hypot(x-TTCUR.x,z-TTCUR.z+6),rv=TTLG.get(ttLk(x,z));let r=0;if(rv)for(const e of rv)if(e.L.k!=='wadi'){const n=ttNear(e,x,z);const p=e.L.pts[n.i];r=Math.max(r,smooth(e.L.k==='stream'?26:70,3,Math.hypot(n.d-p.hw,(y-p.y)*.8))*(e.L.k==='stream'?.10:.16));}
    const S=(k,v)=>T.n[k].gain.setTargetAtTime(v*q,t,.35),day=smooth(5,7,h)*smooth(20,18.5,h);S('roar',1.05*Math.pow(smooth(1500,30,D),2.6)+.55*Math.pow(smooth(260,8,d2),2)+r);S('hiss',.42*Math.pow(smooth(420,40,D),2)+.34*Math.pow(smooth(110,6,d2),2)+r*.55);S('bug',(.10*j*(.45+.55*day)+.025*(1-j)*smooth(9,12,h)*smooth(18,16,h))*(1-W.rain*.8));S('frog',.10*j*(1-day));}
  /* one dry line, the first time the signal goes */
  if(!live)return;const a=ttAir(x,z,y),nb=a>.75?3:a>.45?2:a>.15?1:0;if(T.net!==nb){T.net=nb;$('phNet').textContent=nb?'Aldmoor Mobile '+'▮▮▮'.slice(0,nb)+'▯▯▯'.slice(nb):'No signal';}if(a<.05&&T.air>=.05&&radio.freq>=OFF_BELOW&&!P.foot&&!told('ttstatic'))toast('The radio gives up','Try the high ground. Somebody left aerials on some of it');if(a>.5&&T.air<.2&&x<-5200&&!told('ttair'))toast('Signal','Four bars, and nobody for miles to ring');T.air=a;}
