/* ---------- Aldmoor: the land itself ----------
   Built from MAPDATA (maps/aldmoor.js). 1 km on the map = 1000 m here; map north is -z.
   rawH(x,z)    the natural ground: lowland, moors, Hollin Edge, coast, flattened town sites
   groundH(x,z) the final ground: rawH plus river channels, flattened road corridors and pads
   Terrain is streamed in 500 m tiles around the camera, finer close by. */
const KM=1000;
const WP=p=>[p[0]*KM,-p[1]*KM];                         /* map point (km) to world x,z */
const WB={x0:MAPDATA.bounds[0]*KM,x1:MAPDATA.bounds[2]*KM,z0:-MAPDATA.bounds[3]*KM,z1:-MAPDATA.bounds[1]*KM};

/* ---- noise ---- */
function hash2(i,j){let h=(i*374761393+j*668265263)^0x5bd1e995;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
function vnoise(x,z){const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
  const a=hash2(i,j),b=hash2(i+1,j),c=hash2(i,j+1),d=hash2(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(x,z,oct){let s=0,a=.5,f=1;for(let k=0;k<oct;k++){s+=a*vnoise(x*f,z*f);f*=2.03;a*=.5;}return s;}

/* ---- polygons and lines in world space ---- */
const polyW=pts=>pts.map(WP);
function inPoly(x,z,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function segDist(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/l;t=t<0?0:t>1?1:t;const ex=a[0]+t*dx-x,ez=a[1]+t*dz-z;return{d:Math.sqrt(ex*ex+ez*ez),t};}
function polyEdgeDist(x,z,P){let m=1e12;for(let i=0,j=P.length-1;i<P.length;j=i++){const d=segDist(x,z,P[j],P[i]).d;if(d<m)m=d;}return m;}
/* signed: positive inside */
const polySD=(x,z,P)=>(inPoly(x,z,P)?1:-1)*polyEdgeDist(x,z,P);

const TER={sea:[],moor:[],forest:[],hills:[],lakes:[]};
for(const w of MAPDATA.water){if(w.type==='sea')TER.sea.push(polyW(w.poly));if(w.type==='lake')TER.lakes.push({P:polyW(w.poly),name:w.name});}
for(const t of MAPDATA.terrain)(TER[t.type==='hills'?'hills':t.type]||[]).push({P:polyW(t.poly),name:t.name});
for(const h of TER.hills){let cx=0,cz=0;for(const p of h.P){cx+=p[0]/h.P.length;cz+=p[1]/h.P.length;}let rx=0,rz=0;for(const p of h.P){rx=Math.max(rx,Math.abs(p[0]-cx));rz=Math.max(rz,Math.abs(p[1]-cz));}Object.assign(h,{cx,cz,rx,rz});}
for(const l of TER.lakes){let cx=0,cz=0;for(const p of l.P){cx+=p[0]/l.P.length;cz+=p[1]/l.P.length;}l.cx=cx;l.cz=cz;}
const PLACES=MAPDATA.places.map(p=>{const[x,z]=WP(p.at);return{...p,x,z,R:p.r*KM};});

/* ---- the natural ground ---- */
function natH(x,z){
  let h=8+fbm(x/2200+3.1,z/2200+7.7,3)*26+fbm(x/420,z/420,2)*5;
  for(const m of TER.moor){const sd=polySD(x,z,m.P);if(sd>-600)h+=smooth(-600,900,sd)*(55+fbm(x/700,z/700,2)*40);}
  for(const k of TER.hills){const u=(x-k.cx)/k.rx,v=(z-k.cz)/k.rz,r=Math.sqrt(u*u+v*v);if(r<1.6)h+=95*smooth(1.6,.35,r)*(.85+.3*vnoise(x/150,z/150));}
  for(const P of TER.sea){const sd=polySD(x,z,P);if(sd>-700)h=sd>0?-4-Math.min(sd,400)*.03:lerp(1.5,h,smooth(0,700,-sd));}
  return h;
}
/* town sites are levelled a good deal, so streets and buildings sit flat */
for(const p of PLACES)p.base=Math.max(3,natH(p.x,p.z));
function rawH(x,z){
  let h=natH(x,z);
  for(const p of PLACES){const d=Math.hypot(x-p.x,z-p.z);if(d<p.R*1.35){const w=smooth(p.R*1.35,p.R*.7,d)*(p.type==='village'?.7:.92);h=lerp(h,p.base,w);}}
  for(const l of TER.lakes){const sd=polySD(x,z,l.P);if(sd>-120){l.lev=l.lev??natH(l.cx,l.cz)-2;h=sd>0?l.lev-2.5:lerp(l.lev+.6,h,smooth(0,120,-sd));}}
  return h;
}

/* ---- rivers: a water line that only runs downhill, and a channel cut for it ---- */
const RIVERS=MAPDATA.water.filter(w=>w.line).map(w=>{
  const pts=[];const L0=w.line.map(WP);
  for(let i=1;i<L0.length;i++){const a=L0[i-1],b=L0[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/25));for(let k=(i>1?1:0);k<=n;k++)pts.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)]);}
  const hw=Math.max(9,w.w*KM*.32);
  let lev=pts.map(p=>natH(p[0],p[1])-1.5);
  for(let i=1;i<lev.length;i++)lev[i]=Math.min(lev[i],lev[i-1]-.02);       /* downhill all the way */
  lev=lev.map(v=>Math.max(v,.2));
  return{name:w.name,pts,lev,hw};
});
/* spatial grid of river points */
const RIVG=new Map(),RG_S=150;
RIVERS.forEach((r,ri)=>r.pts.forEach((p,i)=>{const k=Math.floor(p[0]/RG_S)+','+Math.floor(p[1]/RG_S);let l=RIVG.get(k);if(!l)RIVG.set(k,l=[]);l.push(ri,i);}));
function riverAt(x,z){let best=null,bd=1e9;const a=Math.floor(x/RG_S),b=Math.floor(z/RG_S);
  for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const l=RIVG.get(i+','+j);if(!l)continue;
    for(let k=0;k<l.length;k+=2){const r=RIVERS[l[k]],p=r.pts[l[k+1]],d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;best={r,i:l[k+1],d};}}}
  return best;}

/* ---- flatten requests from roads (filled in by net.js) and pads (towns, depots, services) ---- */
let roadFlatten=null;            /* function(x,z) -> {h, w, under} or null */
const PADS=[];                   /* {x,z,r,h}: a level platform blended into the ground */
function addPad(x,z,r,h){PADS.push({x,z,r,h});}

function groundH(x,z){
  let h=rawH(x,z);
  const rv=riverAt(x,z);let rw=0,bed=0;
  if(rv&&rv.d<rv.r.hw+45){const lev=rv.r.lev[rv.i];bed=lev-2.2;rw=smooth(rv.r.hw+45,rv.r.hw*.6,rv.d);}
  if(roadFlatten){const f=roadFlatten(x,z);if(f){
    if(f.tunnel)h=Math.max(h,f.h+9);                 /* keep rock over the tunnel */
    else h=lerp(h,f.h,f.w*(1-rw));}}
  for(const p of PADS){const d=Math.hypot(x-p.x,z-p.z);if(d<p.r+30)h=lerp(h,p.h,smooth(p.r+30,p.r,d));}
  if(rw>0)h=lerp(h,Math.min(h,bed),rw);
  return h;
}
function waterLevelAt(x,z){const rv=riverAt(x,z);if(rv&&rv.d<rv.r.hw+4)return rv.r.lev[rv.i];return null;}

/* ---- ground colours by height and slope ---- */
const groundCol=new THREE.Color(),_c1=new THREE.Color();
function colourAt(x,z,h,slope){
  groundCol.setRGB(.24,.36,.24);                                     /* meadow */
  const n=vnoise(x/90,z/90);groundCol.offsetHSL(0,0,(n-.5)*.05);
  for(const m of TER.moor)if(inPoly(x,z,m.P)){_c1.setRGB(.45,.42,.27);groundCol.lerp(_c1,.75);break;}
  if(h<2.5){_c1.setRGB(.76,.7,.5);groundCol.lerp(_c1,smooth(2.5,.8,h));}   /* sand by the sea */
  if(slope>.35){_c1.setRGB(.36,.34,.31);groundCol.lerp(_c1,smooth(.35,.8,slope));} /* rocky banks */
  for(const p of PLACES){const d=Math.hypot(x-p.x,z-p.z);if(d<p.R){_c1.setRGB(.33,.36,.3);groundCol.lerp(_c1,smooth(p.R,p.R*.6,d)*.6);}}
  return groundCol;
}

/* ---------- streaming tiles ---------- */
const TILE=500;
const terrainMat=new THREE.MeshLambertMaterial({vertexColors:true});
const TILES=new Map();
function buildTile(ti,tj,res){
  const n=Math.round(TILE/res)+1,x0=ti*TILE,z0=tj*TILE;
  /* (n+2)^2 grid with a skirt ring round the edge to hide seams between detail levels */
  const N2=n+2,pos=new Float32Array(N2*N2*3),col=new Float32Array(N2*N2*3);const H=new Float32Array(n*n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)H[j*n+i]=groundH(x0+i*res,z0+j*res);
  for(let j=0;j<N2;j++)for(let i=0;i<N2;i++){
    const ii=clamp(i-1,0,n-1),jj=clamp(j-1,0,n-1),edge=i===0||j===0||i===N2-1||j===N2-1;
    const x=x0+ii*res,z=z0+jj*res,h=H[jj*n+ii]-(edge?6:0),k=(j*N2+i)*3;
    pos[k]=x;pos[k+1]=h;pos[k+2]=z;
    const hx=H[jj*n+Math.min(n-1,ii+1)]-H[jj*n+Math.max(0,ii-1)],hz=H[Math.min(n-1,jj+1)*n+ii]-H[Math.max(0,jj-1)*n+ii];
    const c=colourAt(x,z,H[jj*n+ii],Math.hypot(hx,hz)/(2*res));col[k]=c.r;col[k+1]=c.g;col[k+2]=c.b;}
  const idx=[];for(let j=0;j<N2-1;j++)for(let i=0;i<N2-1;i++){const a=j*N2+i,b=a+1,c=a+N2,d=c+1;idx.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  g.setIndex(idx);
  const nor=new Float32Array(N2*N2*3);
  for(let j=0;j<N2;j++)for(let i=0;i<N2;i++){const ii=clamp(i-1,0,n-1),jj=clamp(j-1,0,n-1),x=x0+ii*res,z=z0+jj*res;
    const hl=ii>0?H[jj*n+ii-1]:groundH(x-res,z),hr=ii<n-1?H[jj*n+ii+1]:groundH(x+res,z),hd=jj>0?H[(jj-1)*n+ii]:groundH(x,z-res),hu=jj<n-1?H[(jj+1)*n+ii]:groundH(x,z+res);
    let nx=hl-hr,ny=2*res,nz=hd-hu;const l=Math.hypot(nx,ny,nz);const k=(j*N2+i)*3;nor[k]=nx/l;nor[k+1]=ny/l;nor[k+2]=nz/l;}
  g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.computeBoundingSphere();
  const m=new THREE.Mesh(g,terrainMat);m.receiveShadow=true;m.matrixAutoUpdate=false;return m;
}
let terrainQueue=0;
/* other modules can stream their own things with the tiles: {build(ti,tj)->Object3D|null}. Built once per tile, removed with it. */
const TILE_HOOKS=[];
/* keep tiles near (cx,cz) built; nearer ones finer. Spends at most `ms` milliseconds a frame (at least one tile) so riding stays smooth. */
function updateTerrain(cx,cz,ms){
  ms=ms||6;const t0=performance.now();let budget=1e9;const R=2600,ti0=Math.floor((cx-R)/TILE),ti1=Math.floor((cx+R)/TILE),tj0=Math.floor((cz-R)/TILE),tj1=Math.floor((cz+R)/TILE);
  const want=[];
  for(let tj=tj0;tj<=tj1;tj++)for(let ti=ti0;ti<=ti1;ti++){
    const mx=(ti+.5)*TILE,mz=(tj+.5)*TILE,d=Math.hypot(mx-cx,mz-cz);if(d>R)continue;
    if(mx<WB.x0-1500||mx>WB.x1+1500||mz<WB.z0-1500||mz>WB.z1+1500)continue;
    const res=d<900?12.5:d<1700?25:50;want.push([d,ti,tj,res]);}
  want.sort((a,b)=>a[0]-b[0]);const keep=new Set();
  for(const[d,ti,tj,res]of want){const k=ti+','+tj;keep.add(k);const t=TILES.get(k);
    if(t&&t.res===res)continue;if(budget<=0||(performance.now()-t0>ms&&budget<1e9))continue;budget--;
    const m=buildTile(ti,tj,res);scene.add(m);if(t){scene.remove(t.m);t.m.geometry.dispose();}
    const extras=t?t.extras:TILE_HOOKS.map(h=>{const o=h.build(ti,tj);if(o)scene.add(o);return o;});
    TILES.set(k,{m,res,extras});}
  for(const[k,t]of TILES)if(!keep.has(k)){scene.remove(t.m);t.m.geometry.dispose();
    for(const o of t.extras||[])if(o){scene.remove(o);o.traverse(c=>{if(c.isInstancedMesh)c.dispose&&c.dispose();});}
    TILES.delete(k);}
  terrainQueue=want.filter(w=>{const t=TILES.get(w[1]+','+w[2]);return!t||t.res!==w[3];}).length;
}

/* ---------- water: the sea follows the camera; rivers and tarns are ribbons and discs ---------- */
const waterMat=new THREE.MeshPhongMaterial({color:0x2f5f86,specular:0x8899aa,shininess:60,transparent:true,opacity:.92});
const seaMesh=new THREE.Mesh(new THREE.PlaneGeometry(12000,12000),waterMat);seaMesh.rotation.x=-Math.PI/2;seaMesh.position.y=0;scene.add(seaMesh);
for(const r of RIVERS){
  const pos=[],idx=[];
  for(let i=0;i<r.pts.length;i++){const a=r.pts[Math.max(0,i-1)],b=r.pts[Math.min(r.pts.length-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
    const p=r.pts[i],y=r.lev[i];pos.push(p[0]-dz*(r.hw+3),y,p[1]+dx*(r.hw+3),p[0]+dz*(r.hw+3),y,p[1]-dx*(r.hw+3));
    if(i)idx.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,waterMat);scene.add(m);}
for(const l of TER.lakes){const s=new THREE.Shape(l.P.map(p=>new THREE.Vector2(p[0],-p[1])));const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(g,waterMat);m.position.y=(l.lev??natH(l.cx,l.cz)-2);scene.add(m);}
