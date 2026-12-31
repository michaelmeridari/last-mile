/* ---------- things that grow: trees, hedges, walls, rocks and grass, all made here ----------
   Trees are a handful of shapes built once and stamped out per tile, each with a light copy for
   the distance. Leaves break up at their edges in the shader, so crowns look leafy, not like balls. */
const floraMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1,side:THREE.DoubleSide}),{photoL:1,photo:'if(diffuseColor.r>diffuseColor.g*1.06)phM(diffuseColor.rgb,phP(),7,.9);else {phM(diffuseColor.rgb,phP(),11,1.);if(gLf<-.42)discard;diffuseColor.rgb*=1.+vec3(.16,.10,-.10)*gLf;}',key:'flora',noFlip:true,thaw:true,
  vert:'attribute float aL;varying float vLeaf;',
  vertMain:`vLeaf=aL;
  #ifdef USE_INSTANCING
   { vec3 o=instanceMatrix[3].xyz;float sw=sin(uTime*1.3+o.x*.13+o.z*.17)+.5*sin(uTime*2.9+o.x*.7+position.x);transformed.xz+=vec2(.022,.014)*sw*max(position.y-1.,0.)*(1.+uRain*1.6); }
  #endif`,
  frag:'varying float vLeaf;',
  color:`{float d=distance(vWP,cameraPosition);
   if(vLeaf>.5){vec3 V=normalize(cameraPosition-vWP);float nd=abs(dot(normalize(vNormal),normalize(vViewPosition)));
     float fz=smoothstep(170.,60.,d),s=(vn(vWP.xz*5.1)+vn(vWP.xy*5.3+9.)+vn(vWP.zy*4.9+3.))/3.,q=(vn(vWP.xz*14.3)+vn(vWP.xy*15.1)+vn(vWP.zy*13.7))/3.;s=clamp((s-.5)*1.9+.5,0.,1.);q=clamp((q-.5)*2.+.5,0.,1.);
     float hole=s*.62+q*.5;if(d<170.&&hole*fz>nd*1.25+.30)discard;
     /* light and dark a hand across, but only while you could tell: half a mile off it was a different leaf every frame, and the hills crawled with it */diffuseColor.rgb*=mix(1.,.42+.62*s+.55*q*q+.12,(.35+.65*fz)*smoothstep(330.,90.,d));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.12,.72),smoothstep(.55,.8,q)*fz*.6);}
   else if(vLeaf>.1){   /* dry stone */
     vec2 p=vec2(vWP.x+vWP.z*.83,vWP.y),a=fwidth(p);float row=floor(p.y/.17+vn(p*1.3)*1.2);p.x+=h21(vec2(row,2.))*3.;float w=.30+.22*h21(vec2(row,5.));vec2 c=vec2(floor(p.x/w),row);float f=smoothstep(.22,.04,max(a.x,a.y));
     vec2 e=vec2(abs(fract(p.x/w)-.5),abs(fract(vWP.y/.17+vn(vec2(vWP.x+vWP.z*.83,vWP.y)*1.3)*1.2)-.5));diffuseColor.rgb*=1.+f*((h21(c)-.5)*.5-.55*smoothstep(.40,.5,max(e.x,e.y)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.45,.30),smoothstep(.6,.85,vn(vWP.xz*2.+vWP.y))*.35);}
   else diffuseColor.rgb*=mix(1.,.8+.4*vn(vec2(vWP.y*1.2,(vWP.x+vWP.z)*9.)),smoothstep(330.,90.,d));}`});
floraMat.userData.leaf=true;

const _ico=[0,1,2].map(d=>new THREE.IcosahedronGeometry(1,d));
class Plant extends GB{constructor(){super();this.L=[];}
  mark(v){while(this.L.length<this.k)this.L.push(v);}
  build(){this.mark(0);const g=super.build();g.setAttribute('aL',new THREE.Float32BufferAttribute(this.L,1));return g;}
  wood(a,b,r0,r1,col,seg){this.tube(a,b,r0,r1,seg||6,col);this.mark(0);}
  /* a lumpy clump of leaves: dark underneath, light on top, normals puffed outwards */
  clump(x,y,z,rx,ry,rz,col,det,rand,bot,top){const g=_ico[det],P=g.attributes.position,C=new THREE.Color(),B=new THREE.Color(col),sd=rand()*50;
    const nI=!g.index;const k=this.k,N=P.count;
    for(let i=0;i<N;i++){const px=P.getX(i),py=P.getY(i),pz=P.getZ(i),d=.82+.36*vnoise(px*2.1+sd,pz*2.1+py*3.3+sd);
      const X=x+px*rx*d,Y=y+py*ry*d,Z=z+pz*rz*d,t=clamp((Y-bot)/(top-bot),0,1);
      C.copy(B).multiplyScalar(.52+.62*t+.12*py);let nx=px*.9,ny=py*.7+.35,nz=pz*.9;const l=Math.hypot(nx,ny,nz);this.v(X,Y,Z,nx/l,ny/l,nz/l,C);}
    if(nI)for(let i=0;i<N;i++)this.i.push(k+i);else for(let i=0;i<g.index.count;i++)this.i.push(k+g.index.getX(i));this.mark(1);}
}
const BARK=0x5a4632,BIRCHB=0xcfcabd,PINEB=0x7a4e34;
/* each maker returns a tree about `size` metres tall standing on y=0 */
const TREE_MAKERS={
  oak(r,lo){const p=new Plant();p.wood([0,-.5,0],[.1,3.2,0],.42,.3,BARK,lo?4:7);if(!lo)for(let k=0;k<4;k++){const a=k*1.6+r();p.wood([.1,2.7,0],[Math.cos(a)*2.4,5+r(),Math.sin(a)*2.4],.2,.08,BARK,5);}
    const n=lo?2:7;for(let k=0;k<n;k++){const a=k*2.4+r(),q=lo?.6:k===0?0:2.1+r()*.9;p.clump(Math.cos(a)*q,k===0?7.6:5.1+r()*1.7,Math.sin(a)*q,lo?3.6:2.5+r()*.6,lo?2.9:1.9+r()*.4,lo?3.6:2.5+r()*.6,k%2?0x5c7a34:0x6b8a3c,lo?0:1,r,3.4,9.6);}return p;},
  ash(r,lo){const p=new Plant();p.wood([0,-.5,0],[0,5,.1],.28,.18,0x6a6050,lo?4:6);if(!lo)for(let k=0;k<3;k++){const a=k*2.1+r();p.wood([0,3.6,0],[Math.cos(a)*1.4,6.4,Math.sin(a)*1.4],.12,.05,0x6a6050,5);}
    const n=lo?2:8;for(let k=0;k<n;k++){const a=k*2.4+r()*.5,t=k/(n-1),q=lo?.2:(1-t)*1.5+.25,y=lo?6.4+k*3.4:4.9+t*6.2;p.clump(Math.cos(a)*q,y,Math.sin(a)*q,lo?2.9:2.45-t*.75,lo?2.9:2.0-t*.35,lo?2.9:2.45-t*.75,k%2?0x758b42:0x667f3a,lo?0:1,r,3.4,13);}return p;},
  birch(r,lo){const p=new Plant();p.wood([0,-.5,0],[.25,7.8,0],.15,.05,BIRCHB,lo?4:6);const n=lo?2:7;for(let k=0;k<n;k++){const a=k*2.4+r()*.5,t=k/(n-1),q=lo?.1:(1-t)*.95+.1;p.clump(Math.cos(a)*q+.15,lo?4.8+k*2.6:3.7+t*4.7,Math.sin(a)*q,lo?1.8:1.65-t*.7,lo?2.1:1.75-t*.55,lo?1.8:1.65-t*.7,k%2?0x8d9d46:0x7c913c,lo?0:1,r,2.2,9.4);}return p;},
  poplar(r,lo){const p=new Plant();p.wood([0,-.5,0],[0,4,0],.26,.2,0x6a6050,lo?4:6);const n=lo?2:6;for(let k=0;k<n;k++)p.clump((r()-.5)*.5,lo?5+k*5:3.2+k*2.15,(r()-.5)*.5,1.35-(k>3?.45:0),lo?3.6:1.9,1.35-(k>3?.45:0),k%2?0x5d7d3a:0x688a40,lo?0:1,r,1.5,16);return p;},
  pine(r,lo){const p=new Plant();p.wood([0,-.5,0],[.2,9.5,0],.24,.1,PINEB,lo?4:6);const n=lo?1:5;for(let k=0;k<n;k++){const a=k*2.1+r(),q=lo?0:1.1;p.clump(Math.cos(a)*q+.1,lo?9.6:8+k*.75,Math.sin(a)*q,lo?2.5:1.6,lo?1.9:.85,lo?2.5:1.6,k%2?0x3f5c38:0x4a6a3e,lo?0:1,r,7,12);}return p;},
  spruce(r,lo){const p=new Plant(),H=12,L=lo?3:6,S=lo?5:8;p.wood([0,-.5,0],[0,3,0],.2,.16,0x4e3b2c,4);const A=new THREE.Color(0x2f4a30),B=new THREE.Color(0x55744a),C=new THREE.Color();
    for(let k=0;k<L;k++){const y0=1.2+(H-2.6)*k/L,y1=y0+(H/L)*1.75,R=2.5*(1-k/L)+.35,tw=r()*6,t=p.k;C.copy(B).multiplyScalar(.8+.3*k/L);p.v(0,Math.min(y1,H),0,0,1,0,C);
      for(let i=0;i<=S*2;i++){const a=tw+i/(S*2)*Math.PI*2,q=R*(i%2?.72:1.05),yy=y0-(i%2?0:.35);C.copy(A).multiplyScalar(i%2?.75:1.05+.3*k/L);p.v(Math.cos(a)*q,yy,Math.sin(a)*q,Math.cos(a)*.75,.62,Math.sin(a)*.75,C);if(i)p.i.push(t,t+i+1,t+i);}}
    p.mark(0);return p;},
  bush(r,lo){const p=new Plant();const n=lo?1:3;for(let k=0;k<n;k++){const a=k*2.1+r();p.clump(Math.cos(a)*(n>1?.7:0),.95+r()*.3,Math.sin(a)*(n>1?.7:0),1.15,.95,1.15,k%2?0x5f7a38:0x546f34,lo?0:1,r,-.1,2.2);}return p;},
  gorse(r,lo){const p=new Plant();const n=lo?1:3;for(let k=0;k<n;k++){const a=k*2.1+r();p.clump(Math.cos(a)*(n>1?.6:0),.6+r()*.25,Math.sin(a)*(n>1?.6:0),.95,.75,.95,k%2?0xb99a2c:0x59683a,lo?0:1,r,-.4,1.7);}return p;},
  rock(r,lo){const p=new Plant(),g=_ico[lo?0:1],sd=r()*40;p.geo(new THREE.IcosahedronGeometry(1,lo?0:1),(C,x,y,z)=>{const n=vnoise(x*3+sd,z*3+y*2);C.setRGB(.50,.49,.45).multiplyScalar(.7+.35*n+.18*y);});
    for(let i=0;i<p.k;i++){const x=p.p[i*3],y=p.p[i*3+1],z=p.p[i*3+2],d=.72+.5*vnoise(x*1.7+sd,z*1.7+y*2.3+sd);p.p[i*3]=x*d*1.3;p.p[i*3+1]=y*d*.85+.35;p.p[i*3+2]=z*d;}
    for(let i=0;i<p.k;i+=3){const a=[0,1,2].map(q=>[p.p[(i+q)*3],p.p[(i+q)*3+1],p.p[(i+q)*3+2]]),u=a[1].map((v,q)=>v-a[0][q]),w=a[2].map((v,q)=>v-a[0][q]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;for(let q=0;q<3;q++)for(let c=0;c<3;c++)p.n[(i+q)*3+c]=n[c]/l;}
    p.mark(0);return p;}
};
/* Norvale's trees: spruce bowed down with snow, larch bare for the winter, and boulders with snow on top */
TREE_MAKERS.sspruce=(r,lo)=>{const p=new Plant(),H=15,L=lo?4:8,S=lo?5:8;p.wood([0,-.8,0],[0,3,0],.22,.17,0x4a3a2e,4);const A=new THREE.Color(0x1d3227),D=new THREE.Color(0x3d5a49),W=new THREE.Color(.70,.75,.83),C=new THREE.Color();
  for(let k=0;k<L;k++){const u=k/L,y0=1.1+(H-2.2)*u,y1=y0+(H/L)*1.55,R=2.75*Math.pow(1-u,.82)+.22,tw=r()*6,t=p.k;C.copy(D).lerp(W,.35+.4*r());p.v(0,Math.min(y1,H),0,0,1,0,C);
    for(let i=0;i<=S*2;i++){const a=tw+i/(S*2)*Math.PI*2,q=R*(i%2?.66:1.04),yy=y0-(i%2?-.1:.42);if(i%2)C.copy(A);else C.copy(A).lerp(W,.45+.45*r());p.v(Math.cos(a)*q,yy,Math.sin(a)*q,Math.cos(a)*.62,.78,Math.sin(a)*.62,C);if(i)p.i.push(t,t+i+1,t+i);}}
  p.mark(0);return p;};
TREE_MAKERS.larch=(r,lo)=>{const p=new Plant(),H=13,c=0x6b523d;p.wood([0,-.5,0],[.15,H,0],.2,.03,c,lo?3:5);const n=lo?7:26;for(let k=0;k<n;k++){const u=k/n,y=2.2+(H-3)*u,a=k*2.4+r(),l=(2.5*(1-u)+.35)*(.8+r()*.4);p.wood([0,y,0],[Math.cos(a)*l,y-.25+u*.5,Math.sin(a)*l],lo?.09:.05,.012,k%3?0x7a6048:0x8d7a66,3);}return p;};
TREE_MAKERS.srock=(r,lo)=>{const p=TREE_MAKERS.rock(r,lo);for(let i=0;i<p.k;i++){const u=smooth(.35,.75,p.n[i*3+1]);p.c[i*3]=lerp(p.c[i*3]*.72,.72,u);p.c[i*3+1]=lerp(p.c[i*3+1]*.72,.77,u);p.c[i*3+2]=lerp(p.c[i*3+2]*.76,.85,u);}return p;};
const TREE_H={sspruce:15,larch:13,srock:1.5,oak:9.6,ash:13,birch:9.4,poplar:16,pine:12,spruce:12,bush:2,gorse:1.6,rock:1.5};
const TREES={};
for(const k in TREE_MAKERS){TREES[k]=[];for(let v=0;v<3;v++){const a=mulberry(k.length*977+v*131+5),b=mulberry(k.length*977+v*131+5);TREES[k].push({hi:TREE_MAKERS[k](a,false).build(),lo:TREE_MAKERS[k](b,true).build()});}}
const FLORA_LIVE=new Set(),_fo=new THREE.Object3D(),_fc=new THREE.Color();
/* stamp a list of {kind,x,y,z,rot,size,tint} into a group whose origin is (ox,oz) */
function*plantSteps(list,g,ox,oz){
  const by={};for(const it of list){const k=it.kind+'|'+(it.v||0);(by[k]=by[k]||[]).push(it);}
  for(const k in by){const l=by[k],T=TREES[l[0].kind][l[0].v||0],im=new THREE.InstancedMesh(T.lo,T.mat||floraMat,l.length);im.frustumCulled=false;im.castShadow=GFX.q>=2;im.userData.lod=T;
    l.forEach((it,i)=>{_fo.position.set(it.x-ox,it.y,it.z-oz);_fo.rotation.set((it.tilt||0),it.rot,it.lz||0);const s=it.size/TREE_H[it.kind];_fo.scale.set(s,s*(it.sy||1),s);_fo.updateMatrix();im.setMatrixAt(i,_fo.matrix);
      const t=it.tint||0;_fc.setRGB(1+t*.22,1+t*.05,1-t*.18);im.setColorAt(i,_fc);});
    g.add(im);if(l.length>60)yield;}
}
function plantAll(list,g,ox,oz){for(const _ of plantSteps(list,g,ox,oz));}
function floraLod(g,d){const near=d<(FX.tt?FX.ttj>.3?430:520:FX.dm?380:FX.yu?(FX.bam?200:360):620);if(g.userData.near===near)return;g.userData.near=near;g.traverse(o=>{if(o.userData.lod)o.geometry=near?o.userData.lod.hi:o.userData.lod.lo;});}

/* ---- hedges, walls and fences run along lines of points ---- */
/* pts: [[x,y,z],...] in tile space */
function hedgeRun(p,pts,h,w,col,rand){
  const C=new THREE.Color(),B=new THREE.Color(col);let last=-1;
  const prof=[[-.52,-.15],[-.6,.5],[-.5,.93],[.5,.93],[.6,.5],[.52,-.15]];
  pts.forEach((q,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dz=b[2]-a[2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
    const end=i===0||i===pts.length-1,hh=h*(end?.7:.82+rand()*.36),ww=w*(end?.6:.85+rand()*.3),k=p.k;
    for(const[u,v]of prof){const j=(rand()-.5)*.22,X=q[0]-dz*(u*ww+j),Z=q[2]+dx*(u*ww+j);C.copy(B).multiplyScalar(v<0?.42:.62+v*.5+(rand()-.5)*.14);
      const ny=v>.9?.85:.3,o=u<0?-1:1,nn=Math.sqrt(1-ny*ny)*o;p.v(X,q[1]+v*hh,Z,-dz*nn,ny,dx*nn,C);}
    if(i)for(let f=0;f<5;f++){const a0=k-6+f,b0=k+f;p.i.push(a0,a0+1,b0,a0+1,b0+1,b0);}});
  p.mark(1);}
function wallRun(p,pts,rand){const C=new THREE.Color();
  pts.forEach((q,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dz=b[2]-a[2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const k=p.k,h=1.05+(rand()-.5)*.14;
    for(const[u,v,nn,ny]of[[-.32,-.3,-1,0],[-.22,h,-1,.1],[-.24,h,0,1],[.24,h,0,1],[.22,h,1,.1],[.32,-.3,1,0]]){C.setRGB(.60,.58,.52).multiplyScalar((v>0?1:.7)*(.8+rand()*.35));p.v(q[0]-dz*u,q[1]+v,q[2]+dx*u,-dz*nn,ny,dx*nn,C);}
    if(i)for(const f of[0,2,4]){const a0=k-6+f,b0=k+f;p.i.push(a0,a0+1,b0,a0+1,b0+1,b0);}});p.mark(.3);}
function fenceRun(p,pts){for(let i=0;i<pts.length;i++){const q=pts[i];p.m=null;p.cbox(q[0],q[1]+.5,q[2],.11,1.3,.11,0x7a6a54);if(i)for(const y of[.45,.8,1.08]){const a=pts[i-1];p.tube([a[0],a[1]+y,a[2]],[q[0],q[1]+y,q[2]],.045,.045,4,0x8a7a62);}}p.mark(0);}

/* where the lines go: field edges, and the sides of country roads. Built per tile. */
const RVERGE=new Map();   /* road samples by tile, for roadside hedges */
function*hedgeSteps(ti,tj){
  {const L=LANDX.length&&landX(ti*TILE+9,tj*TILE+9);if(L)return L.hedges?L.hedges(ti,tj):[];}
  if(tj*TILE<NV_Z)return[];const x0=ti*TILE,z0=tj*TILE,out=[];const rand=mulberry(ti*7717+tj*3331+11);
  const ok=(x,z,m)=>{if(x<WB.x0-1200||x>WB.x1+1200||z<WB.z0-1200||z>WB.z1)return false;const r=roadAt(x,z);if(r&&r.d<r.r.half+m)return false;const pl=placeOf(x,z);if(pl&&Math.hypot(x-pl.x,z-pl.z)<pl.R*1.03)return false;
    if(waterLevelAt(x,z)!==null||PADS_NEAR(x,z,14)||!plotFree(x,z,2)||railDist(x,z)<9)return false;return true;};
  const inT=(x,z)=>x>=x0&&x<x0+TILE&&z>=z0&&z<z0+TILE;
  const run=(pointAt,n,type,seed)=>{let cur=[],h=null;const rd=mulberry(seed);const gate=Math.floor(rd()*n);const flush=()=>{if(cur.length>2)out.push({type,pts:cur});cur=[];};
    for(let k=0;k<=n;k++){const[x,z]=pointAt(k),g=Math.abs(k-gate)<1;
      if(!inT(x,z)&&!cur.length)continue;const gh=groundH(x,z);
      if(g||!ok(x,z,5)||gh<3.2||fieldW(x,z,gh)<.55){if(type!=='moor'||g||!ok(x,z,5)||gh<3.2||fieldW(x,z,gh)>.2){flush();continue;}}
      cur.push([x-x0,gh-.12,z-z0]);if(!inT(x,z))flush();}
    flush();};
  /* which field rows and columns touch this tile */
  let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(let a=0;a<=4;a++)for(let b=0;b<=4;b++){const x=x0+a*TILE/4,z=z0+b*TILE/4,u=fieldU(x,z),v=fieldV(x,z);u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);}
  const ST=3.6,kind=(i,j,c)=>{const t=ftab(i*3+c,j*5+c,3);return t<.52?'hedge':t<.72?'hedgeT':t<.84?'fence':t<.90?'wall':null;};
  for(let j=Math.floor(v0/FH);j<=Math.ceil(v1/FH);j++){
    /* along the row line, a field's width at a time so each stretch has its own character */
    for(let i=Math.floor(u0/FW)-1;i<=Math.ceil(u1/FW)+1;i++){const ty=kind(i,j,1);if(!ty)continue;if(i%3===0)yield;const n=Math.round(FW/ST);run(k=>fieldInv((i+k/n)*FW,j*FH),n,ty,i*31+j*77+1);}
    const off=rowOff(j);for(let i=Math.floor((u0+off)/FW);i<=Math.ceil((u1+off)/FW);i++){const ty=kind(i,j,2);if(!ty)continue;const n=Math.round(FH/ST);run(k=>fieldInv(i*FW-off,(j+k/n)*FH),n,ty,i*53+j*19+2);}}
  /* roadside: A roads mostly open, B roads and lanes hedged in, stone walls over the moor */
  yield;for(const[r,i0]of RVERGE.get(ti+','+tj)||[])for(const s of[-1,1]){if(s>0)yield;
    const t=ftab(ROADNO.get(r)*7+s,Math.floor(i0/16),1),hp=r.cls==='lane'?.8:r.cls==='b'?.62:.36;if(t>hp)continue;
    let cur=[];const o=r.half+(r.cls==='a'||r.cls==='dual'?4.2:r.cls==='b'?3.1:2.1);const mid=r.pts[Math.min(r.n-1,i0+8)],mh=groundH(mid.x,mid.z),moor=fieldW(mid.x,mid.z,mh)<.3;
    const type=moor?'wall':t<hp*.72?'hedge':t<hp*.86?'hedgeT':'fence';const flush=()=>{if(cur.length>2)out.push({type,pts:cur,road:true});cur=[];};
    for(let i=i0;i<Math.min(r.n-1,i0+16);i++)for(const q of[0,.5]){const a=r.pts[i],b=r.pts[i+1],x=lerp(a.x,b.x,q)-a.tz*s*o,z=lerp(a.z,b.z,q)+a.tx*s*o,gh=groundH(x,z);
      if(a.br||!ok(x,z,(r.cls==='lane'?1.6:2.4))||Math.abs(gh-a.y)>3||gh<2.5){flush();continue;}cur.push([x-x0,gh-.12,z-z0]);}
    flush();}
  return out;
}
for(const r of ROADS){if(!(r.cls==='a'||r.cls==='dual'||r.cls==='b'||r.cls==='lane')||r.taper)continue;for(let i=0;i<r.n-1;i+=16){const p=r.pts[Math.min(r.n-1,i+8)],k=Math.floor(p.x/TILE)+','+Math.floor(p.z/TILE);let l=RVERGE.get(k);if(!l)RVERGE.set(k,l=[]);l.push([r,i]);}}

/* ---- grass, wheat and wildflowers close to the bike ----
   10 m patches in a ring round you; patches are refilled as you move, a few each frame */
const GRAD=74,GCELL=10,GCN=Math.ceil(GRAD*2/GCELL)+1,GPER=150;
const grassMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1,side:THREE.DoubleSide}),{key:'grass',noFlip:true,
  vertMain:`{vec3 o=instanceMatrix[3].xyz;float sw=sin(uTime*2.+o.x*.6+o.z*.45)+.6*sin(uTime*4.3+o.x*1.9);transformed.xz+=vec2(.09,.05)*sw*position.y*position.y*(1.+uRain);
    float d=distance((modelMatrix*vec4(o,1.)).xyz,cameraPosition);/* each tuft goes at a distance of its own, so it thins out as it goes away, and there's no ring round you where it all stops */float e=${GRAD}.*(.30+.70*sqrt(fract(sin(dot(o.xz,vec2(12.9898,78.233)))*43758.5453)));transformed*=smoothstep(e,e*.70,d);}`});
const tuftG=(()=>{const p=new GB(),r=mulberry(8);for(let k=0;k<9;k++){const a=k*.7+r(),q=.05+r()*.2,h=.65+r()*.45,x=Math.cos(a)*q,z=Math.sin(a)*q,lx=Math.cos(a)*(.12+r()*.18),lz=Math.sin(a)*(.12+r()*.18),w=.02,wx=-Math.sin(a)*w,wz=Math.cos(a)*w;
    const A=new THREE.Color(.8,.8,.76),B=new THREE.Color(1.22,1.2,1.05),b=p.k;p.v(x-wx,-.08,z-wz,0,1,0,A);p.v(x+wx,-.08,z+wz,0,1,0,A);p.v(x+lx,h,z+lz,0,1,0,B);p.i.push(b,b+1,b+2);}return p.build();})();
const grassIM=new THREE.InstancedMesh(tuftG,grassMat,GCN*GCN*GPER);grassIM.frustumCulled=false;grassIM.userData.norear=true;grassIM.count=GCN*GCN*GPER;grassIM.setColorAt(0,new THREE.Color(1,1,1));scene.add(grassIM);
{const z=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<grassIM.count;i++)grassIM.setMatrixAt(i,z);}
const grassCells=new Array(GCN*GCN).fill(null);
/* only the patches that changed are sent to the graphics card: the whole field is 1.6 MB. lo..hi: which ones it hasn't had yet; all: everything */
const GSENT={lo:1e9,hi:-1,all:true};grassIM.onAfterRender=()=>{GSENT.lo=1e9;GSENT.hi=-1;GSENT.all=false;};
function fillGrass(slot,ci,cj){{const L=LANDX.length&&landX((ci+.5)*GCELL,(cj+.5)*GCELL);if(L){landGrass(L,slot,ci,cj);return;}}if(cj*GCELL<NV_Z){alpGrass(slot,ci,cj);return;}const rand=mulberry(ci*7919+cj*104729),b=slot*GPER,col=_fc;
  const cx=(ci+.5)*GCELL,cz=(cj+.5)*GCELL,pl=placeOf(cx,cz),inTown=pl&&Math.hypot(cx-pl.x,cz-pl.z)<pl.R*.7&&pl.type!=='village';
  const near=roadAt(cx,cz);
  for(let k=0;k<GPER;k++){let s=0,x=cx,z=cz,y=0;
    if(!inTown){x=(ci+rand())*GCELL;z=(cj+rand())*GCELL;const h=shedFloor(x,z)===null?meshH(x,z):null;
      if(h!==null&&h>2.6&&!(near&&near.d<near.r.half+12&&(()=>{const q=roadAt(x,z);return q&&(q.d<q.r.half+.35||q.d<q.r.half+3.3&&pavedAt(x,z,q.y)!==null);})())&&waterLevelAt(x,z)===null&&!(PADS_NEAR(x,z,1)||sledTrod(x,z))&&!(bareAt&&bareAt(x,z))){
        y=h;const fw=fieldW(x,z,h),crop=fw>.5?cropAt(x,z):null,edge=near&&roadAt(x,z);const verge=edge&&edge.d<edge.r.half+5;
        s=.3+rand()*.3;
        if(verge){s*=.72;col.setRGB(.31,.39,.18);if(rand()<.05){col.setRGB(...[[.95,.92,.82],[.86,.72,.15],[.72,.35,.55]][Math.floor(rand()*3)]);s*=1.05;}}
        else if(crop){const n=crop[5];col.setRGB(crop[1]*1.05,crop[2]*1.05,crop[3]*1.05);if(n==='wheat'||n==='barley')s=.8+rand()*.2;else if(n==='rape')s=.95;else if(n==='plough')s=0;else if(n==='roots')s=.4;else if(rand()<.03)col.setRGB(.93,.9,.8);}
        else{const q=colourAt(x,z,h,0);col.setRGB(q.r*1.1,q.g*1.1,q.b*1.05);if(rand()<.1)col.setRGB(.47,.33,.40);}
        col.multiplyScalar(.85+rand()*.3);}}
    _fo.position.set(x,y,z);_fo.rotation.set(0,rand()*6.28,0);_fo.scale.set(s*1.1,s,s*1.1);_fo.updateMatrix();grassIM.setMatrixAt(b+k,_fo.matrix);grassIM.setColorAt(b+k,col);}
}
/* dry winter grass low in Norvale's valleys, giving way to snow */
function alpGrass(slot,ci,cj){const rand=mulberry(ci*7919+cj*104729),b=slot*GPER,col=_fc;for(let k=0;k<GPER;k++){const x=(ci+rand())*GCELL,z=(cj+rand())*GCELL;let y=meshH(x,z),s=0;const v=rand();
    if(y!==null&&y<230&&v>smooth(45,190,y+(vnoise(x/21,z/21)-.5)*80)){const e=nvEdge(x,z);if(e>1.2&&!PADS_NEAR(x,z,1)){let bank=false;if(e<34){y=groundH(x,z);bank=Math.abs(groundH(x+1.2,z)-y)+Math.abs(groundH(x,z+1.2)-y)>.95;}if(!bank&&!NVI.ice&&plotFree(x,z,1)){s=.22+rand()*.3;col.setRGB(.44,.41,.24).multiplyScalar(.75+rand()*.45);}}}
    _fo.position.set(x,y||0,z);_fo.rotation.set(0,rand()*6.28,0);_fo.scale.set(s*1.1,s,s*1.1);_fo.updateMatrix();grassIM.setMatrixAt(b+k,_fo.matrix);grassIM.setColorAt(b+k,col);}}
/* a country to come (js/lands.js) says how tall it grows at a spot, 0 for none, and paints it: grass(x,y,z,rand,col) */
function landGrass(L,slot,ci,cj){const rand=mulberry(ci*7919+cj*104729),b=slot*GPER,col=_fc;for(let k=0;k<GPER;k++){const x=(ci+rand())*GCELL,z=(cj+rand())*GCELL,y=!L.grass?null:L.ground&&L.edge&&L.edge(x,z)<34&&meshH(x,z)!==null?groundH(x,z):meshH(x,z),q=y===null?null:roadAt(x,z),tr=q&&q.r.mat==='yugrass'&&q.d<q.r.half+1/* a track in the grass: it grows between the wheel lines, short */,s=y===null||q&&q.d<q.r.half+1&&!(tr&&(q.d<.42||q.d>1.5))||PADS_NEAR(x,z,1)?0:L.grass(x,y,z,rand,col)*(tr?q.d<.5?.42:.75:1);
    _fo.position.set(x,(tr?q.y:y)||0,z);_fo.rotation.set(0,rand()*6.28,0);_fo.scale.set(s*1.1,s,s*1.1);_fo.updateMatrix();grassIM.setMatrixAt(b+k,_fo.matrix);grassIM.setColorAt(b+k,col);}}
let grassDirty=false;
function updateGrass(x,z,budget){
  if(GFX.q<1){grassIM.visible=false;return;}grassIM.visible=true;
  const ci=Math.floor(x/GCELL),cj=Math.floor(z/GCELL),h=(GCN-1)/2,all=budget>20;let done=0,first=-1;
  for(let r=0;r<=h&&done<budget;r++)for(let a=-r;a<=r&&done<budget;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;
    const i=ci+a,j=cj+b,slot=_mod(i,GCN)+_mod(j,GCN)*GCN,key=i+','+j;if(grassCells[slot]===key)continue;if(first>=0&&!all&&Math.abs(slot-first)>GCN*2)continue;if(meshH((i+.5)*GCELL,(j+.5)*GCELL)===null)continue;
    if(first<0)first=slot;grassCells[slot]=key;fillGrass(slot,i,j);done++;GSENT.lo=Math.min(GSENT.lo,slot);GSENT.hi=Math.max(GSENT.hi,slot);if(done>=budget)break;}
  if(done){if(all)GSENT.all=true;for(const[A,n]of[[grassIM.instanceMatrix,16],[grassIM.instanceColor,3]]){A.needsUpdate=true;A.updateRange.offset=GSENT.all?0:GSENT.lo*GPER*n;A.updateRange.count=GSENT.all?-1:(GSENT.hi-GSENT.lo+1)*GPER*n;}}
}
