/* ================= mirrors that are mirrors =================
   Anything that puts a mirror on a wall calls mirGlass(b,[X,Y,Z,rot],ly,lz,w,h,o) for the glass: b.at's own four numbers, how high the bottom of the glass is from there, how far out from the wall,
   how wide and how tall. o.round: a round head; o.disc: a round one, w across; o.tint: [r,g,b], for bronze and the like. The line it leaves in b.mirs goes out with the geometry, as tables do for
   laptops, so it works in anybody's house or shop as long as that's in HBLD, SHELLS or MALLS (mirScan).
   The nearest in front of you is alive, and every other one on the same wall with it, since they show the same reflection. What's in it is drawn just before the picture is (beforeDraw, js/gfx.js),
   from behind the glass, with a whole you standing where your eyes are. The rest have plain grey glass */
const MIR={rt:null,me:null,key:'',on:[],list:[],at:0,tex:{value:null},M:{value:new THREE.Matrix4()},cam:new THREE.PerspectiveCamera(),mat:null};
MIR.mk=tint=>new THREE.ShaderMaterial({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-40,uniforms:{t:MIR.tex,M:MIR.M,c0:{value:new THREE.Vector3(...(tint||[.93,.97,.96]))}},vertexShader:'uniform mat4 M;varying vec4 vU;varying vec2 vP;void main(){vP=uv;vec4 w=modelMatrix*vec4(position,1.);vU=M*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D t;uniform vec3 c0;varying vec4 vU;varying vec2 vP;void main(){vec3 c=texture2DProj(t,vU).rgb;gl_FragColor=vec4(c*c0+.006,1.);}'});
MIR.mat=MIR.mk();
const mirGlass=(b,A,ly,lz,w,h,o)=>{o=o||{};const G=o.grey||0x9fb2b6,W=w/2;b.st(0);
  if(o.disc)for(let i=0;i<24;i++){const a=i/24*6.2832,e=(i+1)/24*6.2832,y=ly+W;b.tri([0,y,lz],[Math.cos(a)*W,y+Math.sin(a)*W,lz],[Math.cos(e)*W,y+Math.sin(e)*W,lz],G);}
  else if(o.round){const hw=y=>y<h-W?W:Math.sqrt(Math.max(0,W*W-(y-h+W)**2));for(let k=0;k<16;k++){const Y=k=>k<4?(h-W)*k/4:h-W+W*Math.sin((k-4)/12*1.5708),y0=Y(k),y1=Y(k+1);b.quad([-hw(y0),ly+y0,lz],[hw(y0),ly+y0,lz],[hw(y1),ly+y1,lz],[-hw(y1),ly+y1,lz],G);}}
  else b.quad([-W,ly,lz],[W,ly,lz],[W,ly+h,lz],[-W,ly+h,lz],G);
  (b.mirs=b.mirs||[]).push([A[0]+Math.sin(A[3])*(lz+(o.d||.022)),A[1]+ly,A[2]+Math.cos(A[3])*(lz+(o.d||.022)),A[3],w,o.disc?w:h,o.disc?2:o.round?1:0,o.tint||0]);};
function mirMake(q){const S=new THREE.Shape(),W=q.w/2;if(q.f===2)S.absarc(0,W,W,0,Math.PI*2,false);else{S.moveTo(-W,0);S.lineTo(W,0);if(q.f){S.lineTo(W,q.h-W);S.absarc(0,q.h-W,W,0,Math.PI,false);}else{S.lineTo(W,q.h);S.lineTo(-W,q.h);}S.lineTo(-W,0);}
  const m=q.m=new THREE.Mesh(new THREE.ShapeGeometry(S,q.f===2?28:14),q.tint?MIR.mk(q.tint):MIR.mat);m.position.set(q.x,q.y,q.z);m.rotation.y=q.rot;m.visible=false;q.g.add(m);m.updateWorldMatrix(true,false);
  const e=m.matrixWorld.elements;q.n=new THREE.Vector3(e[8],e[9],e[10]).normalize();q.p=new THREE.Vector3(0,q.h/2,0).applyMatrix4(m.matrixWorld);q.k=q.n.dot(q.p);}
/* what there is round here, twice a second. Each mesh remembers its own */
function mirScan(){const x=FT.x,z=FT.z,L=[],R=[];MIR.list=L;if(!P.foot)return;for(const B of HBLD)if(B.g&&Math.abs(B.x-x)<34&&Math.abs(B.z-z)<34)R.push(B.g);for(const s of SHELLS)if(s.inner&&Math.abs(s.x-x)<26&&Math.abs(s.z-z)<26)R.push(s.inner);for(const m of MALLS)if(m.g&&Math.abs(m.x-x)<70&&Math.abs(m.z-z)<70)R.push(m.g);
  for(const r of R)r.traverse(o=>{const g=o.geometry&&o.geometry.mirs;if(!g)return;L.push(...(o.userData.mirs||(o.userData.mirs=g.map(([x,y,z,rot,w,h,f,tint])=>({g:o,x,y,z,rot,w,h,f,tint})))));});}
const mirShown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};
/* flat against the plaster, whatever was asked for: a centimetre too far in and the wall came through the glass */
function mirSnap(b,x,z,rot){const L=b.hrL,s=Math.sin(rot),c=Math.cos(rot),X=Math.abs(s)>.99;if(!L||!L.walls||!X&&Math.abs(c)<.99)return[x,z];const n=Math.sign(X?s:c),p=X?x:z,u=X?z:x;let f=null,bd=.16;
  for(const w of L.walls){if((w.ax==='z')!==X||w.ghost||u<w.a-.1||u>w.b+.1)continue;const T=w.t||(w.out?.3:.12),q=w.at+n*(T/2+.025),d=Math.abs(q-p);if(d<bd){bd=d;f=q;}}return f===null?[x,z]:X?[f+n*.004,z]:[x,f+n*.004];}
const _mrC=new THREE.Vector3(),_mrF=new THREE.Vector3(),_mrT=new THREE.Vector3(),_mrU=new THREE.Vector3(),_mirPl=new THREE.Plane(),_mr4=new THREE.Vector4(),_mrQ=new THREE.Vector4(),_mrX=new THREE.Matrix4();
function mirPick(){const now=performance.now();if(now>MIR.at){MIR.at=now+500;mirScan();}const A=MIR.list;for(const q of MIR.on)q.m.visible=false;MIR.on=[];if(!P.foot||!A.length||CINE.sit&&CINE.sit.lie||phoneOpen||LT.on)return;
  camera.updateMatrixWorld();camera.getWorldPosition(_mrC);camera.getWorldDirection(_mrF);let b=null,bd=8;
  for(const q of A){if(!q.m)mirMake(q);if(!mirShown(q.g))continue;_mrT.subVectors(q.p,_mrC);const d=_mrT.length(),front=-_mrT.dot(q.n);if(front<.04||d>8||_mrT.dot(_mrF)<(d<1.2?-.2:.35)*d)continue;const s=d-1.5*_mrT.dot(_mrF)/d;if(s<bd){bd=s;b=q;}}
  if(b)for(const q of A)if(q.n.dot(b.n)>.999&&Math.abs(q.k-b.k)<.02&&q.p.distanceToSquared(b.p)<200&&mirShown(q.g)){q.m.visible=true;MIR.on.push(q);}}
/* you, head and all */
function mirMe(){const M=MYSELF;if(!M||V3.me&&M.walk===V3.me)return null;const key=LOOK.join()+COOP.col;if(MIR.key!==key){const kit=courierKit(LOOK,BIKECOLS[COOP.col][1]);if(MIR.me){const o=MIR.me.kit;dressCourier(MIR.me,kit);o.dispose();}else{MIR.me=makeCourier({kit,seed:0});scene.add(MIR.me.g);}MIR.key=key;MIR.me.g.scale.setScalar(cbTall(LOOK));}
  const c=MIR.me,s=CINE.sit;c.back=false;if(s){c.sit=true;c.g.position.set(s.x,s.y+.01,s.z);c.g.rotation.y=s.yaw;courierSit(c);}else{c.sit=false;c.dance=EMO.m;c.g.position.set(FT.x,(FT.y||0)+(FT.hop||0)+.01,FT.z);c.g.rotation.y=FT.yaw;gaitAs(c,M.walk);courierWalk(c,FT.bob,FT.go?paceOf(FT.gv):0,COOP.waveT>0);}
  if(c.head)c.head.rotation.x=clamp(FT.pitch,-.6,.5);if(c.bag)c.bag.visible=false;c.g.visible=true;c.g.updateMatrixWorld(true);return c;}
function mirDraw(){mirPick();if(!MIR.on.length){if(MIR.me)MIR.me.g.visible=false;return;}const q=MIR.on[0],k=GFX.q>=2?.85:.6,sz=renderer.getDrawingBufferSize(new THREE.Vector2()),w=Math.min(1400,Math.round(sz.x*k)),h=Math.round(w*sz.y/sz.x);
  if(!MIR.rt||MIR.rt.width!==w||MIR.rt.height!==h){if(MIR.rt)MIR.rt.dispose();MIR.rt=new THREE.WebGLRenderTarget(w,h);MIR.tex.value=MIR.rt.texture;}
  /* your eyes, on the other side of the glass */const V=MIR.cam,n=q.n,R=v=>v.addScaledVector(n,-2*(v.dot(n)-q.k)),D=v=>v.addScaledVector(n,-2*v.dot(n));
  R(V.position.copy(_mrC));_mrT.copy(_mrC).add(_mrF);R(_mrT);const e=camera.matrixWorld.elements;D(_mrU.set(e[4],e[5],e[6]));V.up.copy(_mrU);V.lookAt(_mrT);V.updateMatrixWorld(true);V.matrixWorldInverse.copy(V.matrixWorld).invert();V.projectionMatrix.copy(camera.projectionMatrix);V.fov=camera.fov;V.aspect=camera.aspect;V.near=camera.near;V.far=camera.far;
  MIR.M.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(V.projectionMatrix).multiply(V.matrixWorldInverse);
  /* nothing nearer than the glass: that's the wall it hangs on, and next door */_mirPl.setFromNormalAndCoplanarPoint(n,q.p);_mirPl.applyMatrix4(V.matrixWorldInverse);const N=_mirPl.normal,p=V.projectionMatrix.elements;_mr4.set(N.x,N.y,N.z,_mirPl.constant);_mrQ.set((Math.sign(_mr4.x)+p[8])/p[0],(Math.sign(_mr4.y)+p[9])/p[5],-1,(1+p[10])/p[14]);_mr4.multiplyScalar(2/_mr4.dot(_mrQ));p[2]=_mr4.x;p[6]=_mr4.y;p[10]=_mr4.z+1-.002;p[14]=_mr4.w;V.projectionMatrixInverse.copy(V.projectionMatrix).invert();
  const c=mirMe(),W_=MYSELF&&MYSELF.walk.g,v=W_&&W_.visible,r=rainL.visible,a=renderer.shadowMap.autoUpdate,t=renderer.getRenderTarget();if(c&&W_)W_.visible=false;rainL.visible=false;renderer.shadowMap.autoUpdate=false;for(const o of MIR.on)o.m.visible=false;
  renderer.setRenderTarget(MIR.rt);renderer.clear();renderer.render(scene,V);renderer.setRenderTarget(t);for(const o of MIR.on)o.m.visible=true;renderer.shadowMap.autoUpdate=a;rainL.visible=r;if(c){c.g.visible=false;if(W_)W_.visible=v;}}
beforeDraw.push(mirDraw);
