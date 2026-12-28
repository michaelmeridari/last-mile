/* ---------- what isn't drawn ----------
   The whole world is one scene, and three.js draws whatever's in front of you however far off it is: a petrol station's door sign eighteen kilometres away costs as much
   as the one you're parked at. So:
     what would be a dot isn't drawn at all: anything under a pixel or two across, or small and right inside the haze
     a building that far off is left out of the scene altogether while the picture's being made, parts and all (nearKids)
     whatever hasn't moved since the last picture isn't worked out again (scene.updateMatrixWorld)
   SEE is where it's being looked at from. k: how small is too small, as radius over distance. It's nothing for anybody's scene but this one */
const SEE={k:0,x:0,y:0,z:0,far:1e9,sh:false,off:/[?&]nocull/.test(location.search),out:0,kids:[],n:0};
{const S=new THREE.Sphere(),P=THREE.Frustum.prototype;
 P.intersectsObject=function(o){const g=o.geometry;if(o.isInstancedMesh&&o._fc===false){const b=seeMany(o);if(!b)return true;if(!b.n)return false;S.center.copy(b.c);S.radius=b.r;S.applyMatrix4(o.matrixWorld);
     if(SEE.k){const c=S.center,d=Math.hypot(c.x-SEE.x,c.y-SEE.y,c.z-SEE.z)-S.radius;if(d>0&&b.one<d*SEE.k)return false;}if(!this.intersectsSphere(S))return false;if(SEE.k&&b.r>95&&o.count>=20&&SEE.sun)seeNear(o,b);return true;}
   if(g.boundingSphere===null)g.computeBoundingSphere();S.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
   if(SEE.k&&!o.isInstancedMesh){const c=S.center,r=S.radius,x=c.x-SEE.x,y=c.y-SEE.y,z=c.z-SEE.z,d2=x*x+y*y+z*z;if(r*r<d2*SEE.k*SEE.k)return false;if(r<120&&d2>(SEE.far+r)*(SEE.far+r)){const m=o.material;if((Array.isArray(m)?m[0]:m).fog!==false)return false;}}
   return this.intersectsSphere(S);};}
/* a lot of the same thing in one go: three.js only knows how big one of them is, so they've all been told not to be left out (frustumCulled=false), and every one in the world was
   drawn, wherever you were looking. This finds out where they really are. Not if their shader moves them about, though (vertMain, the last number in worldFX's key): null, always drawn */
Object.defineProperty(THREE.InstancedMesh.prototype,'frustumCulled',{configurable:true,get(){return true;},set(v){this._fc=v;}});
const SEESTILL=new WeakMap();
function seeStill(m){if(Array.isArray(m))m=m[0];let v=SEESTILL.get(m);if(v===undefined){const k=m.customProgramCacheKey?String(m.customProgramCacheKey()):'';v=m.isShaderMaterial?0:/^fx/.test(k)?/^fx(graze|ppl|dmppl|flora)/.test(k)?4:/_0$/.test(k)?.3:0:/^function ?\w*\(\) ?\{\s*\}$/.test(k)?.3:0;SEESTILL.set(m,v);}return v;}
/* the shadows only reach seventy-five metres, so of something that's all over a park only the near ones are asked to cast any: they've a list of their own, lent to the mesh for that long */
const SEELENT=[];
function seeNear(o,b){const A=o.instanceMatrix,n=o.count,x=bodyX(),z=bodyZ();let q=o._nr;if(!q||q.v!==b.v||q.n!==n||(q.x-x)**2+(q.z-z)**2>100){const m=A.array,w=o.matrixWorld.elements,k=[];for(let i=0,j=0;i<n;i++,j+=16){const a=m[j+12],c=m[j+13],d=m[j+14],X=w[0]*a+w[4]*c+w[8]*d+w[12]-x,Z=w[2]*a+w[6]*c+w[10]*d+w[14]-z;if(X*X+Z*Z<(150+b.one)**2)k.push(j);}
    if(!q||q.a.count<k.length){const N=Math.min(n,k.length+24);q=o._nr={a:new THREE.InstancedBufferAttribute(new Float32Array(N*16),16).setUsage(THREE.DynamicDrawUsage)};}k.forEach((j,i)=>{const t=q.a.array;for(let e=0;e<16;e++)t[i*16+e]=m[j+e];});q.a.needsUpdate=true;q.v=b.v;q.n=n;q.x=x;q.z=z;q.k=k.length;}
  SEELENT.push(o,A,n);o.instanceMatrix=q.a;o.count=q.k;}
function seeBack(){for(let i=0;i<SEELENT.length;i+=3){SEELENT[i].instanceMatrix=SEELENT[i+1];SEELENT[i].count=SEELENT[i+2];}SEELENT.length=0;}
{const f=renderer.shadowMap.render;if(f)renderer.shadowMap.render=function(l,s,c){if(s!==scene)return f.call(this,l,s,c);SEE.sun=true;try{f.call(this,l,s,c);}finally{SEE.sun=false;seeBack();}};}
function seeMany(o){const pad=seeStill(o.material);if(!pad||!o.geometry.attributes.position)return null;const A=o.instanceMatrix,n=o.count;let b=o._ib;if(b&&b.v===A.version&&b.n===n)return b;
  if(!b)b=o._ib={v:-1,n:-1,c:new THREE.Vector3(),r:0,one:0,at:-99,hot:0};if(n>300){if(SEE.n-b.at<40&&b.v>=0){b.hot=SEE.n+300;}if(b.hot>SEE.n)return null;}b.at=SEE.n;
  const g=o.geometry;if(g.boundingSphere===null)g.computeBoundingSphere();const s=g.boundingSphere,c=s.center,m=A.array;let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9,one=0;
  for(let i=0,k=0;i<n;i++,k+=16){const q=Math.sqrt(Math.max(m[k]*m[k]+m[k+1]*m[k+1]+m[k+2]*m[k+2],m[k+4]*m[k+4]+m[k+5]*m[k+5]+m[k+6]*m[k+6],m[k+8]*m[k+8]+m[k+9]*m[k+9]+m[k+10]*m[k+10]));if(q<1e-3)continue;if(q>one)one=q;
    const x=m[k]*c.x+m[k+4]*c.y+m[k+8]*c.z+m[k+12],y=m[k+1]*c.x+m[k+5]*c.y+m[k+9]*c.z+m[k+13],z=m[k+2]*c.x+m[k+6]*c.y+m[k+10]*c.z+m[k+14];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}
  b.v=A.version;b.n=n;b.one=one*s.radius+pad;if(!one){b.r=0;b.c.set(0,-1e6,0);return b;}b.c.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);b.r=Math.hypot(x1-x0,y1-y0,z1-z0)/2+b.one;return b;}
/* how big one of the scene's own groups is, about where it stands. 0: don't know, or it's something that isn't to be trusted, so it's always in */
const _seB=new THREE.Box3(),_seS=new THREE.Sphere(),_seM=new THREE.Matrix4();
function seeSize(o){let ok=true;o.updateMatrixWorld();_seB.makeEmpty();_seM.copy(o.matrixWorld).invert();o.traverse(q=>{if(!ok||q.isGroup||q.type==='Object3D')return;if(!q.isMesh||q.isInstancedMesh||q.isSkinnedMesh||!q.frustumCulled||!q.geometry){ok=false;return;}const g=q.geometry;if(g.boundingSphere===null)g.computeBoundingSphere();
    _seS.copy(g.boundingSphere).applyMatrix4(q.matrixWorld).applyMatrix4(_seM);const c=_seS.center,r=_seS.radius;if(!(r<1e4)){ok=false;return;}_seB.min.set(Math.min(_seB.min.x,c.x-r),Math.min(_seB.min.y,c.y-r),Math.min(_seB.min.z,c.z-r));_seB.max.set(Math.max(_seB.max.x,c.x+r),Math.max(_seB.max.y,c.y+r),Math.max(_seB.max.z,c.z+r));});
  if(!ok||_seB.isEmpty())return 0;const a=_seB.min,b=_seB.max;return Math.hypot(Math.max(-a.x,b.x),Math.max(-a.y,b.y),Math.max(-a.z,b.z))*Math.max(o.scale.x,o.scale.y,o.scale.z)*1.15+2;}
function nearKids(all,k,rear){const L=SEE.kids;L.length=0;SEE.n++;let left=6;for(let i=0;i<all.length;i++){const o=all[i];if(!o.visible){if(!((o.id+SEE.n)&3))L.push(o);continue;}
    if(rear&&o.userData.flora)continue;   /* what's in the mirror is the ring */
    if(!o.frustumCulled&&o.material===farMat){/* a country's far hills: big, but they do have an edge */o.geometry.computeBoundingSphere();o.frustumCulled=true;}
    if(rear&&o.userData.norear)continue;
    if(o.isGroup&&o.children.length){const x=o.position.x-SEE.x,z=o.position.z-SEE.z,d2=x*x+z*z;if(d2>25e4&&(o.position.x||o.position.z)){let c=o._see;if(!c||SEE.n>c.n&&left>0&&c.kids!==o.children.length||SEE.n>c.n+600&&left>0){left--;c=o._see={r:seeSize(o),n:SEE.n+30+i%30,kids:o.children.length};}if(c.r&&c.r*c.r<d2*k*k)continue;}}
    L.push(o);}SEE.out=all.length-L.length;return L;}
{const R=renderer.render;renderer.render=function(s,c){if(s!==scene||SEE.off)return R.call(renderer,s,c);
   const e=c.matrixWorld.elements,all=scene.children,main=c===camera;if(c.parent)c.updateWorldMatrix(true,false);SEE.x=e[12];SEE.y=e[13];SEE.z=e[14];const zoom=Math.tan(Math.min(c.fov||72,90)*.00872665)/.7265;SEE.k=(main?.0022:.006)*zoom;SEE.far=scene.fog?scene.fog.far*1.02:1e9;
   try{scene.children=nearKids(all,SEE.k*1.4,c===rearCam);R.call(renderer,s,c);}finally{scene.children=all;SEE.k=0;}};}
/* the same sums three.js does, but only for what's changed. What's hidden is looked at every fourth time, for the sake of anything that asks where it is */
{const base=THREE.Object3D.prototype.updateMatrixWorld;let N=0;
 const go=(o,f)=>{if(o.updateMatrixWorld!==base){o.updateMatrixWorld(f);return;}
   if(o.matrixAutoUpdate){const p=o.position,q=o.quaternion,s=o.scale,c=o._mc;
     if(!c){o._mc=[p.x,p.y,p.z,q._x,q._y,q._z,q._w,s.x,s.y,s.z];o.updateMatrix();}
     else if(c[0]!==p.x||c[1]!==p.y||c[2]!==p.z||c[3]!==q._x||c[4]!==q._y||c[5]!==q._z||c[6]!==q._w||c[7]!==s.x||c[8]!==s.y||c[9]!==s.z){c[0]=p.x;c[1]=p.y;c[2]=p.z;c[3]=q._x;c[4]=q._y;c[5]=q._z;c[6]=q._w;c[7]=s.x;c[8]=s.y;c[9]=s.z;o.updateMatrix();}}
   if(o.matrixWorldNeedsUpdate||f){o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix);o.matrixWorldNeedsUpdate=false;f=true;}
   const C=o.children;for(let i=0;i<C.length;i++){const k=C[i];if(!k.visible&&(k.id+N)&3){if(f)k.matrixWorldNeedsUpdate=true;continue;}go(k,f);}};
 if(!SEE.off)scene.updateMatrixWorld=function(f){N++;f=!!f||this.matrixWorldNeedsUpdate;if(f){this.updateMatrix();this.matrixWorld.copy(this.matrix);this.matrixWorldNeedsUpdate=false;}const C=this.children;for(let i=0;i<C.length;i++){const k=C[i];if(!k.visible&&(k.id+N)&3){if(f)k.matrixWorldNeedsUpdate=true;continue;}go(k,f);}};}
/* ---- trees: the good ones round you ----
   Every tile's trees are the rough sort. The ones within RING.R of you are taken off the end of the tile's list (im.count) and drawn from one list of good ones instead,
   sorted into the nearest, which have shadows, and the rest, which are too far off for theirs to show. So a tree gets better by itself as you come up to it, not five
   hundred metres' worth of them all at once, and it doesn't matter which way you're looking: they're in your mirror as well */
const RING={R:300,S:150,x:1e9,z:1e9,key:'',M:new Map(),used:new Set()};
function ringOwn(g){g.userData.ring=[];g.traverse(o=>{if(o.isInstancedMesh&&o.userData.lod){o.castShadow=false;g.userData.ring.push(o);}});RING.key='';}
function ringList(T,mat,b){let q=RING.M.get(T);if(!q)RING.M.set(T,q=[null,null]);let L=q[b];if(!L)L=q[b]={n:0,cap:0,im:null,m:null,c:null,T,mat,b};return L;}
function ringTick(x,z,y){const L=[];let key='';const up=y!==undefined&&y-groundH(x,z)>220,R=up?1:RING.R,ti=Math.floor(x/TILE),tj=Math.floor(z/TILE);
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=(ti+a)*TILE,Z=(tj+b)*TILE,dx=Math.max(X-x,0,x-X-TILE),dz=Math.max(Z-z,0,z-Z-TILE);if(dx*dx+dz*dz>R*R)continue;const t=TILES.get((ti+a)+','+(tj+b));if(!t||!t.extras)continue;for(const g of t.extras)if(g&&g.userData.flora){if(!g.userData.ring)ringOwn(g);if(g.userData.ring.length){L.push(g);key+=g.id+',';}}}
  if(up)key+='up';if(key===RING.key&&(x-RING.x)**2+(z-RING.z)**2<196)return;RING.key=key;RING.x=x;RING.z=z;
  const ox=ti*TILE,oz=tj*TILE,now=new Set(),A=[];for(const q of RING.M.values())for(const l of q)if(l)l.n=0;
  for(const g of L){const gx=g.position.x,gz=g.position.z;for(const im of g.userData.ring){const m=im.instanceMatrix.array,c=im.instanceColor&&im.instanceColor.array,N=im.instanceMatrix.count,T=im.userData.lod;let end=N,i=0,moved=false;now.add(im);
      while(i<end){const px=m[i*16+12]+gx-x,pz=m[i*16+14]+gz-z,d2=px*px+pz*pz;if(d2>R*R){i++;continue;}end--;
        const l=ringList(T,im.material,d2>RING.S*RING.S?1:0),k=l.n++;if(l.n>l.cap){const cap=Math.max(64,l.cap*2),M=new Float32Array(cap*16),K=new Float32Array(cap*3);if(l.m){M.set(l.m);K.set(l.c);}l.m=M;l.c=K;l.cap=cap;}
        for(let q=0;q<16;q++)l.m[k*16+q]=m[i*16+q];l.m[k*16+12]+=gx-ox;l.m[k*16+14]+=gz-oz;if(c)for(let q=0;q<3;q++)l.c[k*3+q]=c[i*3+q];else l.c[k*3]=l.c[k*3+1]=l.c[k*3+2]=1;
        if(i!==end){moved=true;for(let q=0;q<16;q++){const v=m[i*16+q];m[i*16+q]=m[end*16+q];m[end*16+q]=v;}if(c)for(let q=0;q<3;q++){const v=c[i*3+q];c[i*3+q]=c[end*3+q];c[end*3+q]=v;}}}
      im.count=end;im.visible=end>0;if(moved){im.instanceMatrix.needsUpdate=true;if(c)im.instanceColor.needsUpdate=true;}}}
  for(const im of RING.used)if(!now.has(im)){im.count=im.instanceMatrix.count;im.visible=true;}RING.used=now;
  for(const q of RING.M.values())for(const l of q){if(!l)continue;if(!l.n){if(l.im)l.im.visible=false;continue;}
    if(!l.im||l.im.instanceMatrix.count!==l.cap){if(l.im){scene.remove(l.im);l.im.dispose();}const im=l.im=new THREE.InstancedMesh(l.T.hi,l.mat,l.cap);im.instanceMatrix=new THREE.InstancedBufferAttribute(l.m,16).setUsage(THREE.DynamicDrawUsage);im.instanceColor=new THREE.InstancedBufferAttribute(l.c,3).setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;scene.add(im);}
    const im=l.im;im.castShadow=GFX.q>=2&&!l.b;im.visible=true;im.count=l.n;im.position.set(ox,0,oz);im.instanceMatrix.needsUpdate=im.instanceColor.needsUpdate=true;}}
/* ---- how fast it's going: a line in the corner, from the pause menu. For telling me about */
const SPD={on:false,el:null,t:0,n:0,js:0,mx:0,g:''};
function spdShow(v){SPD.on=v;if(!SPD.el){if(!v)return;const e=SPD.el=document.createElement('div');e.style.cssText='position:fixed;left:8px;top:8px;z-index:60;background:rgba(12,10,29,.8);color:#d8f5e4;font:600 12px/1.5 ui-monospace,monospace;padding:5px 9px;border-radius:6px;pointer-events:none;white-space:pre';document.body.append(e);
    try{const g=renderer.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');SPD.g=x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)).slice(0,70):'';}catch(_){}}
  SPD.el.style.display=v?'block':'none';SPD.t=performance.now();SPD.n=SPD.js=SPD.mx=0;renderer.info.autoReset=!v;renderer.info.reset();const b=document.getElementById('spdBtn');if(b)b.classList.toggle('on',v);}
/* from the main loop, last thing: t0 is when the frame started, gap how long since the one before */
function spdTick(t0,gap){if(!SPD.on)return;const n=performance.now();SPD.n++;SPD.js+=n-t0;SPD.mx=Math.max(SPD.mx,gap);if(n-SPD.t<1000)return;const i=renderer.info,k=SPD.n;
  SPD.el.textContent=(k*1000/(n-SPD.t)).toFixed(0)+' pictures a second, slowest '+(SPD.mx*1000).toFixed(0)+' ms\n'+(SPD.js/k).toFixed(1)+' ms thinking   '+Math.round(i.render.calls/k)+' things   '+(i.render.triangles/k/1e6).toFixed(2)+' M triangles\n'+innerWidth+'x'+innerHeight+' x'+renderer.getPixelRatio().toFixed(2)+'   '+['Low','Medium','High'][GFX.q]+'\n'+SPD.g;
  i.reset();SPD.t=n;SPD.n=SPD.js=SPD.mx=0;}
