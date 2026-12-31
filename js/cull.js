/* ---------- what isn't drawn ----------
   The whole world is one scene, and three.js draws whatever's in front of you however far off it is: a petrol station's door sign eighteen kilometres away costs as much
   as the one you're parked at. So:
     what would be a dot isn't drawn at all: anything under a pixel or two across, or small and right inside the haze
     a building that far off is left out of the scene altogether while the picture's being made, parts and all (nearKids)
     whatever hasn't moved since the last picture isn't worked out again (scene.updateMatrixWorld)
   SEE is where it's being looked at from. k: how small is too small, as radius over distance. It's nothing for anybody's scene but this one */
const SEE={k:0,x:0,y:0,z:0,far:1e9,sh:false,off:/[?&]nocull/.test(location.search),out:0,kids:[],n:0};
{const S=new THREE.Sphere(),P=THREE.Frustum.prototype;
 P.intersectsObject=function(o){const g=o.geometry;if(o._tw){/* somebody's far ones (seeView): only ever in your own view, and never in a shadow */const v=o._tw._vw;return SEE.main&&!SEE.sun&&v!==undefined&&v.f===SEE.n&&o.count>0;}
   if(o.isInstancedMesh&&o._fc===false){const b=seeMany(o);if(!b)return true;if(!b.n)return false;S.center.copy(b.c);S.radius=b.r;S.applyMatrix4(o.matrixWorld);
     if(SEE.k){const c=S.center,d=Math.hypot(c.x-SEE.x,c.y-SEE.y,c.z-SEE.z)-S.radius;if(d>0&&b.one<d*SEE.k)return false;}if(!this.intersectsSphere(S))return false;if(SEE.k&&b.r>45){if(SEE.sun){if(b.r>95&&b.n>=20)seeNear(o,b);}else if(SEE.main&&b.n>=12)return seeView(o,b);}
     if(SEE.k&&(SEE.main||SEE.sun)&&!(o._vw&&o._vw.lent)){const c=S.center,d=Math.hypot(c.x-SEE.x,c.y-SEE.y,c.z-SEE.z)-S.radius,sc=(b.one-.3)/(g.boundingSphere?g.boundingSphere.radius:1);if(SEE.sun)seeLend(o,40,b.one-.3,SGLENT);else seeLend(o,d*seeZoom()/Math.max(sc,.2),b.one-.3,GLENT);}return true;}
   if(g.boundingSphere===null)g.computeBoundingSphere();S.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
   if(SEE.k&&!o.isInstancedMesh){const c=S.center,r=S.radius,x=c.x-SEE.x,y=c.y-SEE.y,z=c.z-SEE.z,d2=x*x+y*y+z*z;if(r*r<d2*SEE.k*SEE.k)return false;if(r<120&&d2>(SEE.far+r)*(SEE.far+r)){const m=o.material;if((Array.isArray(m)?m[0]:m).fog!==false)return false;}
     if(!this.intersectsSphere(S))return false;if(SEE.main&&!SEE.sun&&d2>r*r)seeLend(o,(Math.sqrt(d2)-r)*seeZoom(),r,GLENT);return true;}
   return this.intersectsSphere(S);};}
/* a lot of the same thing in one go: three.js only knows how big one of them is, so they've all been told not to be left out (frustumCulled=false), and every one in the world was
   drawn, wherever you were looking. This finds out where they really are. Not if their shader moves them about, though (vertMain, the last number in worldFX's key): null, always drawn */
Object.defineProperty(THREE.InstancedMesh.prototype,'frustumCulled',{configurable:true,get(){return true;},set(v){this._fc=v;}});
/* how far off a thing counts as, for being left out or drawn roughly: nearer through a zoomed-in camera (it was the wrong way round, and whole woods went when you looked closer). Never further than it is */
const seeZoom=()=>Math.min(1,SEE.k/.0022);
const SEESTILL=new WeakMap();
/* a vertMain as short as that can only be handing things on to the other shader */
const seePlain=k=>{const q=/_(\d+)$/.exec(k);return/^fxyutowni/.test(k)||!!q&&+q[1]<=30;};
function seeStill(m){if(Array.isArray(m))m=m[0];let v=SEESTILL.get(m);if(v===undefined){const k=m.customProgramCacheKey?String(m.customProgramCacheKey()):'';v=m.isShaderMaterial?0:/^fx/.test(k)?/^fx(graze|ppl|dmppl|flora)/.test(k)?4:seePlain(k)?.3:0:/^function ?\w*\(\) ?\{\s*\}$/.test(k)?.3:0;SEESTILL.set(m,v);}return v;}
/* the shadows only reach seventy-five metres, so of something that's all over a park only the near ones are asked to cast any: they've a list of their own, lent to the mesh for that long */
const SEELENT=[];
function seeNear(o,b){const V=o._vw&&o._vw.lent?o._vw:null,A0=o.instanceMatrix,n0=o.count,A=V?V.A:A0,n=V?V.n:n0,x=bodyX(),z=bodyZ(),p=sun.position,t=sun.target.position,R=clamp(88*Math.hypot(p.x-t.x,p.y-t.y,p.z-t.z)/Math.max(1,p.y-t.y)+12,100,170)*(seeStill(o.material)>1&&/ppl/.test(o.material.customProgramCacheKey().slice(0,8))?.5:1);/* nobody looks at a stranger's shadow from further than that */let q=o._nr;if(!q||q.v!==b.v||q.n!==n||(q.x-x)**2+(q.z-z)**2>100){const m=A.array,w=o.matrixWorld.elements,k=[];for(let i=0,j=0;i<n;i++,j+=16){const a=m[j+12],c=m[j+13],d=m[j+14],X=w[0]*a+w[4]*c+w[8]*d+w[12]-x,Z=w[2]*a+w[6]*c+w[10]*d+w[14]-z;if(X*X+Z*Z<(R+b.one)**2)k.push(j);}
    if(!q||q.a.count<k.length){const N=Math.min(n,k.length+24);q=o._nr={a:new THREE.InstancedBufferAttribute(new Float32Array(N*16),16).setUsage(THREE.DynamicDrawUsage)};}k.forEach((j,i)=>{const t=q.a.array;for(let e=0;e<16;e++)t[i*16+e]=m[j+e];});q.a.needsUpdate=true;q.v=b.v;q.n=n;q.x=x;q.z=z;q.k=k.length;}
  SEELENT.push(o,A0,n0);o.instanceMatrix=q.a;o.count=q.k;}
/* ---- a lot of the same thing, seen by you ----
   Of something there are hundreds of: the ones you've your back to aren't drawn, nor the ones that'd be a dot, and past a certain distance they're drawn from a rougher copy
   (seeRough), rougher again past three times that. o._vw has the lists: [near, further, far], gone through again when you've moved or turned a bit. The near list is lent to
   the mesh itself while the picture's made and taken back after; the other two have meshes of their own next to it (_tw) */
const VIEWS=[],_ALLV=[],_seC=new THREE.Vector3();
/* the rough copies of something that's been taken away */
function viewSweep(){for(let i=_ALLV.length-1;i>=0;i--){let p=_ALLV[i];while(p.parent)p=p.parent;if(p===scene)continue;const v=_ALLV[i]._vw;_ALLV[i]._vw=undefined;for(const T of v.T)if(T){if(T.parent)T.parent.remove(T);T.geometry.dispose();T.dispose();}_ALLV.splice(i,1);}}
/* a copy with every corner within c of another one brought together, and whatever comes out with no size left out */
function* seeRough(g,c){const P=g.attributes.position,I=g.index,n=I?I.count:P.count,id=new Int32Array(P.count),M=new Map(),X=[],Y=[],Z=[],N=[];
  for(let i=0;i<P.count;i++){if(i%1500===1499)yield;const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=((Math.floor(x/c+.5)+65536)*131072+Math.floor(y/c+.5)+65536)*131072+Math.floor(z/c+.5)+65536;let q=M.get(k);if(q===undefined){M.set(k,q=X.length);X.push(0);Y.push(0);Z.push(0);N.push(0);}id[i]=q;X[q]+=x;Y[q]+=y;Z[q]+=z;N[q]++;}
  const keep=[],seen=new Set(),e0=Math.min(n,g.drawRange.count),NN=g.attributes.normal;for(let i=0;i+2<e0;i+=3){if(i%4500===4497)yield;const a=I?I.getX(i):i,b=I?I.getX(i+1):i+1,d=I?I.getX(i+2):i+2,A=id[a],B=id[b],D=id[d];if(A===B||B===D||A===D)continue;const m=Math.min(A,B,D),t=m===A?[A,B,D]:m===B?[B,D,A]:[D,A,B],k=t[0]*1e12+t[1]*1e6+t[2];if(seen.has(k))continue;seen.add(k);keep.push(a,b,d);}
  yield;const map=new Map(),use=[],ix=[];let kn=0;for(const v of keep){if(++kn%1200===0)yield;const k=id[v]+(NN?','+Math.round(NN.getX(v)*3)+','+Math.round(NN.getY(v)*3)+','+Math.round(NN.getZ(v)*3):'')+(g.attributes.color?','+g.attributes.color.getX(v).toFixed(2)+g.attributes.color.getY(v).toFixed(2):'')+(g.attributes.fA?','+g.attributes.fA.getX(v).toFixed(1)+','+g.attributes.fA.getY(v).toFixed(1)+','+g.attributes.fA.getZ(v):'');let q=map.get(k);if(q===undefined){map.set(k,q=use.length);use.push(v);}ix.push(q);}yield;
  const G=new THREE.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k];if(a.isInstancedBufferAttribute)continue;const z=a.itemSize,o=new a.array.constructor(use.length*z);use.forEach((v,i)=>{for(let q=0;q<z;q++)o[i*z+q]=a.array[v*z+q];if(k==='position'){const w=id[v];o[i*3]=X[w]/N[w];o[i*3+1]=Y[w]/N[w];o[i*3+2]=Z[w]/N[w];}});G.setAttribute(k,new THREE.BufferAttribute(o,z,a.normalized));}
  G.setIndex(ix);G.boundingSphere=g.boundingSphere.clone();return G;}
/* made a couple of thousandths of a second at a time, whatever's next in the queue. The copies are kept with what they're copies of */
const ROUGH=[];
function roughOf(g,c){const R=g._ro||(g._ro={}),k=c.toFixed(3);if(R[k]===undefined){R[k]=null;ROUGH.push({g,c,k,it:seeRough(g,c)});}return R[k];}
function roughRun(){if(!ROUGH.length)return;const t=performance.now();do{const j=ROUGH[0];let r;try{r=j.it.next();}catch(e){console.error(e);r={done:true,value:null};}if(r.done){j.g._ro[j.k]=r.value||false;ROUGH.shift();}}while(ROUGH.length&&performance.now()-t<1.6);}
/* one thing, or a handful close together, d away from its nearest edge: the roughest copy you couldn't tell from the real one */
const RSTEP=[.05,.15,.45,1.3];
function seeLend(o,d,r,to){const g=o.geometry,P=g.attributes.position;if(!P||g.isInstancedBufferGeometry||g.groups.length||g.morphAttributes.position||P.isInterleavedBufferAttribute||P.version>1)return;const t=(g.index?g.index.count:P.count)/3;if(t<700||t*(o.isInstancedMesh?o.count:1)<2500||g.drawRange.count<t*3||seeStill(o.material)>1||!seeStill(o.material))return;
  let c=0;for(const s of RSTEP)if(s*620<=d&&s<=r/3.5)c=s;if(!c)return;const G=roughOf(g,c);if(!G)return;for(const k in g.attributes)if(g.attributes[k].isInstancedBufferAttribute)G.attributes[k]=g.attributes[k];to.push(o,g);o.geometry=G;}
const GLENT=[],SGLENT=[];const geoBack=L=>{for(let i=0;i<L.length;i+=2)L[i].geometry=L[i+1];L.length=0;};
function seeView(o,b){let v=o._vw;if(v&&v.lent)return o.count>0;const g=o.geometry,A=o.instanceMatrix,n=o.count,tri=(g.index?g.index.count:g.attributes.position.count)/3;
  if(!v){if(tri*n<3000||g.groups.length||A.isInterleavedBufferAttribute)return true;const sc=o.userData.grove?1:(b.one-.3)/g.boundingSphere.radius,ex=[];for(const k in g.attributes)if(g.attributes[k].isInstancedBufferAttribute)ex.push(k);v=o._vw={D:o.userData.grove?900:clamp(b.one*45,45,280),sc:Math.max(sc,.01),ex,L:[],T:[null,null,null],off:0,ch:0,at:-99,turn:.07+(o.id%10)*.012,lod:seeStill(o.material)<1||!!o.userData.grove};_ALLV.push(o);}
  if(v.off>SEE.n)return true;const C=o.instanceColor,ver=A.version+'/'+(C?C.version:0)+v.ex.map(k=>'/'+g.attributes[k].version).join(''),same=v.ver===ver&&v.n0===n&&v.A0===A;
  let dy=Math.abs(SEE.yaw-v.yaw)%6.28319;if(dy>Math.PI)dy=6.28319-dy;
  const far=v.go||8;
  if(v.wait&&(SEE.n+o.id)%20===0){v.wait=false;v.redo=true;}
  if(!same||v.redo||dy>v.turn||(v.x-SEE.x)**2+(v.z-SEE.z)**2+(v.y-SEE.y)**2>far*far||Math.abs(v.half-SEE.half)>.05){v.redo=false;_seC.copy(b.c).applyMatrix4(o.matrixWorld);v.go=Math.max(8,(Math.hypot(_seC.x-SEE.x,_seC.z-SEE.z)-b.r)*.06);
    if(!same&&v.ver!==undefined){if(SEE.n-v.at<7&&!o.userData.grove){if(++v.ch>5){v.ch=0;v.off=SEE.n+900;v.f=0;return true;}}else v.ch=0;v.at=SEE.n;}
    v.ver=ver;v.n0=n;v.A0=A;v.yaw=SEE.yaw;v.x=SEE.x;v.y=SEE.y;v.z=SEE.z;v.half=SEE.half;
    const m=A.array,w=o.matrixWorld.elements,zm=seeZoom(),mx=o.userData.max||1e9,pad=b.one+9,w9=v.lod?1:0,k=SEE.k,cone=v.half+v.turn+.08,all=cone>1.5,fx=Math.sin(v.yaw),fz=Math.cos(v.yaw),cc=Math.cos(cone),L=[[],[],[]],D1=v.D,D2=o._ch?1e9:v.D*3,H=o._ch||[[0,n]];
    for(const h_ of H){if(o._ch){/* a whole tile at once, if it's all behind you or all too far */const X=h_[2]-SEE.x,Z=h_[3]-SEE.z,h=Math.hypot(X,Z);if((h-380)*zm>mx||!all&&h>380+pad&&X*fx+Z*fz<h*cc-380-pad)continue;}
    for(let i=h_[0],e=i+h_[1],j=i*16;i<e;i++,j+=16){if(!m[j+15])continue;const a=m[j+12],c=m[j+13],d=m[j+14],x=w[0]*a+w[4]*c+w[8]*d+w[12]-SEE.x,y=w[1]*a+w[5]*c+w[9]*d+w[13]-SEE.y,z=w[2]*a+w[6]*c+w[10]*d+w[14]-SEE.z,h=Math.hypot(x,z),q=(Math.hypot(h,y)-b.one)*zm;
      if(q>mx||q>0&&b.one<(q-9)*.0022)continue;if(!all&&h>pad&&x*fx+z*fz<h*cc-pad)continue;L[!w9||q<D1||tri<30?0:q<D2||tri<90?1:2].push(i);}}
    for(let t=1;t<3;t++)if(L[t].length&&!v.T[t]){const G=roughOf(g,v.D*(t===2?3:1)/620/v.sc);if(!G){/* not made yet: good ones for now */for(const e of L[t])L[0].push(e);L[t]=[];v.wait=true;continue;}
      const T=v.T[t]=new THREE.InstancedMesh(G.clone(),o.material,0);T.geometry.boundingSphere=G.boundingSphere;T._tw=o;T.frustumCulled=false;T.castShadow=false;T.receiveShadow=o.receiveShadow;T.renderOrder=o.renderOrder;T.position.copy(o.position);T.quaternion.copy(o.quaternion);T.scale.copy(o.scale);/* the scene's own list is a short one while the picture's being made (nearKids), so that has to go in the real one */if(o.parent===scene){T.parent=scene;SEE.all.push(T);}else o.parent.add(T);T.updateMatrixWorld();}
    for(let t=0;t<3;t++){const l=L[t];let q=v.L[t];if(!l.length){if(t){if(v.T[t])v.T[t].count=0;}else if(q)q.n=0;continue;}
      if(!q||q.cap<l.length){const cap=Math.min(n,Math.ceil(l.length*1.3)+8),I=(z,Q)=>new THREE.InstancedBufferAttribute(new Q(cap*z),z).setUsage(THREE.DynamicDrawUsage);q=v.L[t]={cap,m:I(16,Float32Array),c:C?I(3,Float32Array):null,x:v.ex.map(k=>I(g.attributes[k].itemSize,g.attributes[k].array.constructor))};if(t){const T=v.T[t];T.instanceMatrix=q.m;if(q.c)T.instanceColor=q.c;v.ex.forEach((k,i)=>T.geometry.setAttribute(k,q.x[i]));}}
      const cp=(to,fr,z)=>{for(let i=0;i<l.length;i++){const a=l[i]*z,c=i*z;for(let e=0;e<z;e++)to.array[c+e]=fr.array[a+e];}to.needsUpdate=true;to.updateRange.count=l.length*z;};cp(q.m,A,16);if(C)cp(q.c,C,3);v.ex.forEach((k,i)=>cp(q.x[i],g.attributes[k],g.attributes[k].itemSize));q.n=l.length;if(t)v.T[t].count=l.length;}}
  v.f=SEE.n;for(let t=1;t<3;t++)if(v.T[t]){const T=v.T[t];if(T.material!==o.material)T.material=o.material;if(!T.position.equals(o.position)){T.position.copy(o.position);T.updateMatrixWorld();}}
  const q=v.L[0];v.A=A;v.n=n;v.C=C;v.X=v.ex.map(k=>g.attributes[k]);v.lent=true;VIEWS.push(o);if(!q||!q.n){o.count=0;return false;}
  o.instanceMatrix=q.m;if(C)o.instanceColor=q.c;v.ex.forEach((k,i)=>g.attributes[k]=q.x[i]);o.count=q.n;return true;}
function viewBack(){for(const o of VIEWS){const v=o._vw;o.instanceMatrix=v.A;o.instanceColor=v.C;v.ex.forEach((k,i)=>o.geometry.attributes[k]=v.X[i]);o.count=v.n;v.lent=false;}VIEWS.length=0;geoBack(GLENT);roughRun();if(SEE.n%600===0)viewSweep();}
function seeBack(){for(let i=0;i<SEELENT.length;i+=3){SEELENT[i].instanceMatrix=SEELENT[i+1];SEELENT[i].count=SEELENT[i+2];}SEELENT.length=0;}
{const f=renderer.shadowMap.render;if(f)renderer.shadowMap.render=function(l,s,c){if(s!==scene)return f.call(this,l,s,c);SEE.sun=true;try{f.call(this,l,s,c);}finally{SEE.sun=false;seeBack();geoBack(SGLENT);}};}
function seeMany(o){const pad=seeStill(o.material);if(!pad||!o.geometry.attributes.position)return null;const V=o._vw&&o._vw.lent?o._vw:null,A=V?V.A:o.instanceMatrix,n=V?V.n:o.count;let b=o._ib;if(b&&b.v===A.version&&b.n===n)return b;
  if(!b)b=o._ib={v:-1,n:-1,c:new THREE.Vector3(),r:0,one:0,at:-99,hot:0};if(n>300){if(SEE.n-b.at<7&&b.v>=0){b.hot=SEE.n+300;}if(b.hot>SEE.n)return null;}b.at=SEE.n;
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
    if(!o.frustumCulled&&(o.material===farMat||o.material.userData.far||o.material===farD&&o.renderOrder>-59)){/* a country's far hills: big, but they do have an edge */o.geometry.computeBoundingSphere();o.frustumCulled=true;}
    if(rear&&o.userData.norear)continue;
    if(o.isGroup&&o.children.length){const x=o.position.x-SEE.x,z=o.position.z-SEE.z,d2=x*x+z*z;if(d2>25e4&&(o.position.x||o.position.z)){let c=o._see;if(!c||SEE.n>c.n&&left>0&&c.kids!==o.children.length||SEE.n>c.n+600&&left>0){left--;c=o._see={r:seeSize(o),n:SEE.n+30+i%30,kids:o.children.length};}if(c.r&&c.r*c.r<d2*k*k)continue;}}
    L.push(o);}SEE.out=all.length-L.length;return L;}
/* on a sled or a ride you can look right over your shoulder, and then you'd be looking down your own collar: nobody can see their own back */
function ownBack(e){if(typeof MYSELF==='undefined'||!MYSELF||/* seen from outside, there's nothing to hide */V3.on||V3.k>0||V3.rk>0||Math.hypot(e[8],e[10])<.15)return null;const g=P.foot?MYSELF.walk.g:MYSELF.ride.g;if(!g.visible)return null;/* on a board you stand sideways: what counts is which way it's going */const s=P.foot&&SK.on&&!SK.lift,m=g.matrixWorld.elements,a=s?Math.sin(SK.yaw):m[8],b=s?Math.cos(SK.yaw):m[10],l=Math.hypot(a,b)*Math.hypot(e[8],e[10])||1;return(e[8]*a+e[10]*b)/l<-.20?g:null;}
{const R=renderer.render;renderer.render=function(s,c){/* three.js only passes a skeleton's bones on, or a crowd's looks, when its frame number has gone up, and with the readout on nobody else puts it up */if(!renderer.info.autoReset)renderer.info.render.frame++;if(s!==scene||SEE.off)return R.call(renderer,s,c);
   const e=c.matrixWorld.elements,all=scene.children,main=c===camera;SEE.all=all;if(c.parent)c.updateWorldMatrix(true,false);SEE.x=e[12];SEE.y=e[13];SEE.z=e[14];const zoom=Math.tan(Math.min(c.fov||72,90)*.00872665)/.7265;SEE.main=main;SEE.k=(main?.0022:.006)*zoom;if(main){SEE.yaw=Math.atan2(-e[8],-e[10]);const T=Math.tan((c.fov||72)*.00872665),q=Math.sqrt(1-e[9]*e[9])-Math.abs(e[9])*T;/* how far round the corners of the screen reach: further, the more you look up or down */SEE.half=q<.25?3:Math.atan(T*(c.aspect||1.8)/q);}SEE.far=scene.fog?scene.fog.far*1.02:1e9;
   const me=main?ownBack(e):null;if(me)me.visible=false;
   try{scene.children=nearKids(all,SEE.k*1.4,c===rearCam);R.call(renderer,s,c);}finally{if(me)me.visible=true;scene.children=all;SEE.k=0;viewBack();}};}
/* the same sums three.js does, but only for what's changed. What's hidden is looked at every fourth time, for the sake of anything that asks where it is */
{const base=THREE.Object3D.prototype.updateMatrixWorld,own=THREE.Object3D.prototype.updateMatrix;let N=0;
 const go=(o,f)=>{if(o.updateMatrixWorld!==base){o.updateMatrixWorld(f);return;}
   /* somebody's neck, say, that works out where it goes when it's asked (courier.js): ask it every time */if(o.updateMatrix!==own){if(o.matrixAutoUpdate)o.updateMatrix();}
   else if(o.matrixAutoUpdate){const p=o.position,q=o.quaternion,s=o.scale,c=o._mc;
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
function ringOwn(g){g.userData.ring=[];g.traverse(o=>{if(o.isInstancedMesh&&o.userData.lod){o.castShadow=false;o.visible=false;g.userData.ring.push(o);}});RING.key='';
  GROVE.own.add(g);for(const im of g.userData.ring){let L=GROVE.L.get(im.userData.lod);if(!L)GROVE.L.set(im.userData.lod,L={T:im.userData.lod,mat:im.material,rec:im.receiveShadow,ims:new Set(),redo:new Set(),im:null,cap:0,dirty:true});im._g=g;L.ims.add(im);L.dirty=true;}}
/* the rough ones: every tile's, one list for each sort of tree, so that a wood is forty things to draw and not five hundred. The tiles' own meshes only keep them, and are never drawn */
const GROVE={L:new Map(),own:new Set()};
function groveTick(x,z){for(const g of GROVE.own)if(!g.parent){GROVE.own.delete(g);for(const im of g.userData.ring){const L=GROVE.L.get(im.userData.lod);L.ims.delete(im);L.dirty=true;}}
  let left=6;for(const L of GROVE.L.values()){if(!L.dirty){if(L.redo.size&&L.im){for(const im of L.redo)if(L.ims.has(im))grovePut(L,im);L.redo.clear();L.im.instanceMatrix.needsUpdate=true;L.im._ib.v=L.im.instanceMatrix.version;}continue;}
    if(left--<=0)continue;L.dirty=false;L.redo.clear();let n=0;for(const im of L.ims)n+=im.instanceMatrix.count;if(!n){if(L.im)L.im.visible=false;continue;}
    if(!L.im||L.cap<n){if(L.im){scene.remove(L.im);L.im.dispose();}L.cap=Math.ceil(n*1.35)+32;const q=L.im=new THREE.InstancedMesh(L.T.lo,L.mat,L.cap);q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(L.cap*3),3).setUsage(THREE.DynamicDrawUsage);q.frustumCulled=false;q.castShadow=false;q.receiveShadow=L.rec;q.userData.norear=q.userData.grove=true;q._ch=[];scene.add(q);}
    const q=L.im;L.ox=Math.round(x/1000)*1000;L.oz=Math.round(z/1000)*1000;let i=0;q._ch.length=0;for(const im of L.ims){im._off=i;const p=im._g.position;q._ch.push([i,im.instanceMatrix.count,p.x+TILE/2,p.z+TILE/2]);i+=im.instanceMatrix.count;grovePut(L,im);}
    q.position.set(L.ox,0,L.oz);q.count=n;q.visible=true;q.instanceMatrix.needsUpdate=q.instanceColor.needsUpdate=true;
    if(!L.T.lo.boundingSphere)L.T.lo.computeBoundingSphere();/* a tree's gone when it's three pixels tall: smaller than that it only flickers, and the ground has the wood painted on it from there */q.userData.max=Math.min(2500,L.T.lo.boundingSphere.radius*370);
    q._ib={v:q.instanceMatrix.version,n,c:new THREE.Vector3(),r:4200,one:L.T.lo.boundingSphere.radius*1.5+4,at:-99,hot:0};}}
/* one tile's share of the list, always in the same place. The ones the ring has are marked by a nought where every matrix has a one: seeView passes them by */
function grovePut(L,im){const q=L.im,M=q.instanceMatrix.array,K=q.instanceColor.array,o=im._off,N=im.instanceMatrix.count,dx=im._g.position.x-L.ox,dz=im._g.position.z-L.oz;M.set(im.instanceMatrix.array.subarray(0,N*16),o*16);for(let e=0;e<N;e++){const j=(o+e)*16;M[j+12]+=dx;M[j+14]+=dz;if(e>=im.count)M[j+15]=0;}if(im.instanceColor)K.set(im.instanceColor.array.subarray(0,N*3),o*3);else K.fill(1,o*3,(o+N)*3);}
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
      if(moved||im.count!==end)GROVE.L.get(T).redo.add(im);im.count=end;}}
  for(const im of RING.used)if(!now.has(im)){im.count=im.instanceMatrix.count;const L=GROVE.L.get(im.userData.lod);if(L)L.redo.add(im);}RING.used=now;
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
