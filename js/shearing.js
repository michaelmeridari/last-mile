/* ---------- shearing ----------
   A shed, a pen of woolly customers and somebody who'd be glad of a hand. Fetch one, sit it down, run the clippers along it in
   long smooth strokes, let it go, throw the fleece on the table. Nobody's hurt: the worst that happens is a daft haircut.
   Everything that belongs to one place is in its entry in SHEDS (built by shedAdd), so there can be more than one of them.
   Shed space: x to the right and z towards you as you stand looking in; y 0 is the boards. */
const SHEDS=[],SH_T=240,SH_PAY=34;                       /* a shift in seconds, and what a perfect fleece is worth */
const SHBEST={};try{Object.assign(SHBEST,JSON.parse(localStorage.getItem('lm-shear')||'{}')||{});}catch(_){}
const SHRIV={};try{const o=JSON.parse(localStorage.getItem('lm-shear-rivals')||'{}')||{};for(const n of Object.keys(o).slice(0,12)){const k=cleanRival(n);if(k)SHRIV[k]=o[n];}}catch(_){}
const shSave=()=>{try{localStorage.setItem('lm-shear',JSON.stringify(SHBEST));}catch(_){}};
/* the best scores go round with everybody else's, as one more thing on the end of the list phone.js sends: 'w' and a number for each shed */
{const f=bestState,h=heardBest;bestState=function(){const a=f(),w=SHEDS.map(S=>SHBEST[S.k]?Math.round(SHBEST[S.k].s):0);return w.some(v=>v)?[...(a||Object.keys(GAMES).map(()=>0)),'w'+w.join('-')]:a;};
 heardBest=function(name,a){h(name,a);if(!Array.isArray(a))return;const w=a.find(v=>typeof v==='string'&&/^w\d{1,4}(-\d{1,4}){0,3}$/.test(v)),n=cleanRival(name);if(!w||!n)return;const m=SHRIV[n]||(Object.keys(SHRIV).length<12?SHRIV[n]={}:null);if(!m)return;let ch=false;
   w.slice(1).split('-').forEach((v,i)=>{const S=SHEDS[i];v=Math.min(1500,+v);if(!S||!v||v<=(m[S.k]||0))return;const mine=SHBEST[S.k]&&SHBEST[S.k].s;if(m[S.k]&&mine&&v>mine&&m[S.k]<=mine)note(S.name,n+' has beaten your best tally: '+v);m[S.k]=v;ch=true;});
   if(ch){try{localStorage.setItem('lm-shear-rivals',JSON.stringify(SHRIV));}catch(_){}for(const S of SHEDS)shBoard(S);}};}

/* ================= a fleece coming away =================
   One sheet of corners. What's still on the animal goes where the animal goes; what's been cut hangs from it, drapes over it
   and heaps up on the boards, heavy and slow. */
class Fleece{
  constructor(D,par){this.C=D.coat;this.m=flWool(D.coat,D.wool[2],true);this.m.visible=false;par.add(this.m);const n=this.n=this.C.n;this.cut=this.m.geometry.attributes.aC;this.P=this.m.geometry.attributes.position.array;this.N=this.m.geometry.attributes.normal.array;this.O=new Float32Array(n*3);this.A=new Float32Array(n*3);this.B=new Float32Array(n*3);this.loose=0;this.acc=0;
    const W=FL_NU+1,L=[],p=this.C.pos,d=(a,b)=>Math.hypot(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2]);for(let j=0;j<=FL_NV;j++)for(let i=0;i<=FL_NU;i++){const k=j*W+i;if(i<FL_NU)L.push([k,k+1]);if(j<FL_NV)L.push([k,k+W]);if(i<FL_NU&&j<FL_NV)L.push((i+j)%2?[k,k+W+1]:[k+1,k+W]);}
    this.la=new Uint16Array(L.map(l=>l[0]));this.lb=new Uint16Array(L.map(l=>l[1]));this.ll=new Float32Array(L.map(l=>d(...l)*1.03));
    this.row=[];for(let k=0;k<=64;k++){const z=lerp(-.40,.50,k/64);let v=0;for(let t=0;t<=40;t++)if(Math.abs(this.C.row(t/40)[0]-z*this.zs())<Math.abs(this.C.row(v)[0]-z*this.zs()))v=t/40;this.row.push(this.C.row(v).slice(1));}this.skin();}
  zs(){return this.C.T[0][0]/.47;}
  reset(){this.cut.array.fill(0);this.cut.needsUpdate=true;this.loose=0;this.m.visible=true;this.off=false;this.mode='sim';}
  /* corners still held go with the trunk: M, its place in the shed */
  pin(M){const e=M.elements,s=this.C.pos,P=this.P,O=this.O,c=this.cut.array;for(let i=0,k=0;i<this.n;i++,k+=3){if(c[i]>.5)continue;const x=s[k],y=s[k+1],z=s[k+2];O[k]=P[k]=e[0]*x+e[4]*y+e[8]*z+e[12];O[k+1]=P[k+1]=e[1]*x+e[5]*y+e[9]*z+e[13];O[k+2]=P[k+2]=e[2]*x+e[6]*y+e[10]*z+e[14];}}
  sim(dt,M,Mi,front){this.acc=Math.min(.05,this.acc+dt);while(this.acc>=1/60){this.acc-=1/60;this.step(M,Mi,front);}}
  step(M,Mi,front){const P=this.P,O=this.O,c=this.cut.array,h=1/60,g=-6.4*h*h,n=this.n,all=this.off;
    for(let i=0,k=0;i<n;i++,k+=3){if(c[i]<.5&&!all)continue;for(let q=0;q<3;q++){const v=clamp((P[k+q]-O[k+q])*.955,-.045,.045);O[k+q]=P[k+q];P[k+q]+=v+(q===1?g:q===2&&!all?.0007:0);}}
    const la=this.la,lb=this.lb,ll=this.ll;for(let t=0;t<5;t++)for(let i=0;i<la.length;i++){const a=la[i],b=lb[i],fa=all||c[a]>.5,fb=all||c[b]>.5;if(!fa&&!fb)continue;const A=a*3,B=b*3,x=P[B]-P[A],y=P[B+1]-P[A+1],z=P[B+2]-P[A+2],l=Math.sqrt(x*x+y*y+z*z)||1e-5,w=ll[i];if(l<w*.80||l>w){const f=(l-(l>w?w:w*.80))/l*(fa&&fb?.5:1);if(fa){P[A]+=x*f;P[A+1]+=y*f;P[A+2]+=z*f;}if(fb){P[B]-=x*f;P[B+1]-=y*f;P[B+2]-=z*f;}}}
    const e=M.elements,f=Mi.elements,R=this.row,zs=1/this.zs();
    for(let i=0,k=0;i<n;i++,k+=3){if(c[i]<.5&&!all)continue;let x=P[k],y=P[k+1],z=P[k+2];
      if(!all){const X=f[0]*x+f[4]*y+f[8]*z+f[12],Y=f[1]*x+f[5]*y+f[9]*z+f[13],Z=f[2]*x+f[6]*y+f[10]*z+f[14],q=(Z*zs+.40)/.90*64;if(q>0&&q<64){const r=R[q|0],u=X/(r[1]+.012),v=(Y-r[0])/(r[2]+.012),d=u*u+v*v;if(d<1){const s=1/Math.sqrt(d||1e-4),nx=X*s,ny=r[0]+(Y-r[0])*s;P[k]=x=e[0]*nx+e[4]*ny+e[8]*Z+e[12];P[k+1]=y=e[1]*nx+e[5]*ny+e[9]*Z+e[13];P[k+2]=z=e[2]*nx+e[6]*ny+e[10]*Z+e[14];for(let t=0;t<3;t++)O[k+t]=lerp(O[k+t],P[k+t],.35);}}}
      if(y<.022){P[k+1]=.022;O[k]=lerp(O[k],P[k],.6);O[k+2]=lerp(O[k+2],P[k+2],.6);O[k+1]=.022;}if(front!==undefined&&P[k+2]>front)P[k+2]=front;}}
  /* shapes it's put into: gathered in your arms, flat on the table, rolled. fn(u -1..1, v 0..1, i, out) in shed space */
  shape(to,fn){const o=[0,0,0];for(let j=0;j<=FL_NV;j++)for(let i=0;i<=FL_NU;i++){const k=(j*(FL_NU+1)+i)*3;fn(i/FL_NU*2-1,j/FL_NV,k,o);to[k]=o[0];to[k+1]=o[1];to[k+2]=o[2];}}
  mix(k,arc,wave){const P=this.P,A=this.A,B=this.B;for(let i=0,q=0;i<this.n;i++,q+=3){const u=(i%(FL_NU+1))/FL_NU,t=clamp((k*(1+wave)-u*wave),0,1),s=t*t*(3-2*t);P[q]=lerp(A[q],B[q],s);P[q+1]=lerp(A[q+1],B[q+1],s)+arc*Math.sin(Math.PI*t);P[q+2]=lerp(A[q+2],B[q+2],s);}this.O.set(P);}
  skin(){const P=this.P,N=this.N,W=FL_NU+1,s=this.sg||1;for(let j=0;j<=FL_NV;j++)for(let i=0;i<W;i++){const k=(j*W+i)*3,l=(j*W+(i?i-1:0))*3,r=(j*W+(i<FL_NU?i+1:i))*3,d=((j?j-1:0)*W+i)*3,u=((j<FL_NV?j+1:j)*W+i)*3,ax=P[r]-P[l],ay=P[r+1]-P[l+1],az=P[r+2]-P[l+2],bx=P[u]-P[d],by=P[u+1]-P[d+1],bz=P[u+2]-P[d+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,m=s/(Math.sqrt(x*x+y*y+z*z)||1);N[k]=x*m;N[k+1]=y*m;N[k+2]=z*m;}
    if(!this.sg){const q=(12*W+20)*3,n=this.C.nor;this.sg=1;/* which way is out: ask before it's been anywhere */this.sg=N[q]*n[q]+N[q+1]*n[q+1]+N[q+2]*n[q+2]<0?-1:1;this.skin();return;}this.m.geometry.attributes.position.needsUpdate=this.m.geometry.attributes.normal.needsUpdate=true;}
}
/* run the comb along the skin from (a0,v0) to (a1,v1): a is the angle from the spine, v tail to shoulders. How many corners came away; got(i) for each */
function shCut(C,cut,a0,v0,a1,v1,R,got){const c=cut.array,W=FL_NU+1,len=C.len,j0=Math.max(0,Math.floor(((Math.min(v0,v1)*len-R)/len-C.u0)/(1-C.u0)*FL_NV)),j1=Math.min(FL_NV,Math.ceil(((Math.max(v0,v1)*len+R)/len-C.u0)/(1-C.u0)*FL_NV));let n=0;
  for(let j=j0;j<=j1;j++){const v=C.u0+(1-C.u0)*j/FL_NV,r=C.rr[j],y=v*len,x0=a0*r,x1=a1*r,y0=v0*len,y1=v1*len,dx=x1-x0,dy=y1-y0,l=dx*dx+dy*dy;for(let i=0;i<W;i++){const k=j*W+i;if(c[k]>.5)continue;const x=(i/FL_NU*2-1)*FL_A*r,t=l?clamp(((x-x0)*dx+(y-y0)*dy)/l,0,1):0,d=Math.hypot(x-x0-dx*t,y-y0-dy*t);if(d<R*(j<2||j>FL_NV-2||i<2||i>FL_NU-2?1.55:1)){c[k]=1;n++;if(got)got(k);}}}
  if(n)cut.needsUpdate=true;return n;}
for(const k in FL_KINDS){const C=FL_KINDS[k].coat;shRadii(C);}
function shRadii(C){C.rr=[];for(let j=0;j<=FL_NV;j++){const r=C.row(C.u0+(1-C.u0)*j/FL_NV);C.rr.push(Math.max(.05,(r[2]+r[3])/2));}return C;}
/* how much of one side is done. The spine belongs to both */
function shDone(cut,s){let n=0,d=0;const c=cut.array,W=FL_NU+1;for(let j=0;j<=FL_NV;j++)for(let i=0;i<W;i++){const u=(i/FL_NU*2-1)*s;if(s&&u<-.02)continue;n++;d+=c[j*W+i]>.5?1:0;}return d/n;}

/* ================= how they sit =================
   Propped against your shins on one hip, spine to you, one side up. S 1: head to your left, its right side up; -1 the other way about */
const _shM=new THREE.Matrix4(),_shX=new THREE.Vector3(),_shY=new THREE.Vector3(),_shZ=new THREE.Vector3(),_shU=new THREE.Vector3(),_shQ=new THREE.Quaternion(),_shQ2=new THREE.Quaternion(),_shP=new THREE.Vector3(),_shE=new THREE.Euler(0,0,0,'YXZ');
function shSit(K,S,q,p,roll){const th=K.sitUp||.36;_shU.set(-S*Math.cos(th),Math.sin(th),0);const N=_shX.set(0,.90,.44);N.addScaledVector(_shU,-N.dot(_shU)).normalize();const D=_shY.crossVectors(_shU,N);if(D.z<0)D.multiplyScalar(-1);const f=1.02+(roll||0);const Y=_shP.copy(N).multiplyScalar(Math.cos(f)).addScaledVector(D,Math.sin(f)).normalize();_shZ.copy(_shU).multiplyScalar(-1);_shX.crossVectors(Y,_shZ);_shM.makeBasis(_shX,Y,_shZ);q.setFromRotationMatrix(_shM);
  /* the middle of the trunk goes where the lap is */const c=K.mid;p.set(...c).applyQuaternion(q).multiplyScalar(-1);p.x+=0;p.y+=K.lap||.47;p.z+=-.60;}
/* legs when they're off their feet, and a kick when they've had enough */
function shLegs(r,k,kick,T){r.legs.forEach((L,i)=>{const f=i<2,w=kick*Math.sin(T*23+i*1.9);L.h.rotation.set(k*(f?.55:-.35)+w*.55,0,(i%2?1:-1)*.10*k);L.n.rotation.set(k*(f?-1.05:.75)+w*.5,0,0);});}

/* ================= building one ================= */
const shMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c}),{key:'shfurn',uniforms:{uLit:FLIT,uBox:FBOX},frag:FL_SHADE,color:FL_SHADED,emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.1,.84,.56)*uNight*.62*uLit;'}),shW=(S,x,z)=>toWorld(S,x,z),shL=(S,x,z)=>toLocal(S,x,z);
function shedAdd(S){S.i=SHEDS.length;SHEDS.push(S);S.rx=S.oz;S.rz=-S.ox;S.rot=Math.atan2(S.ox,S.oz);let hi=-1e9;for(let x=-5;x<=5;x+=1.25)for(let z=-3;z<=3;z+=1)hi=Math.max(hi,groundH(...shW(S,x,z)));S.y=hi+.07;
  for(let x=-7;x<=11;x+=3)for(let z=-9;z<=6;z+=3)plotTake(...shW(S,x,z),4.5);
  const g=S.g=new THREE.Group();g.position.set(S.x,S.y,S.z);g.rotation.y=S.rot;scene.add(g);g.updateMatrixWorld(true);S.gi=g.matrixWorld.clone().invert();
  const p=new GB();S.build(p,S);const m=new THREE.Mesh(p.build(),shMat);m.castShadow=m.receiveShadow=true;g.add(m);S.solid.forEach(([x0,x1,z0,z1,low])=>{const[x,z]=shW(S,(x0+x1)/2,(z0+z1)/2);low?addRect(x,z,(x1-x0)/2,(z1-z0)/2,S.rot,S.y-3,S.y+HOPOVER):addRect(x,z,(x1-x0)/2,(z1-z0)/2,S.rot);});{const[x,z]=shW(S,0,.1);addRoof(x,z,5,3,S.rot);}
  /* the flaps they go out by, one behind each stand */
  S.flaps=S.stands.map(q=>{const p=new GB();for(let k=0;k<5;k++)p.box(-.46+k*.186,-1.02,-.02,-.46+k*.186+.176,0,.02,k%2?S.wood[0]:S.wood[1],true);p.box(-.47,-.30,.02,.47,-.20,.045,S.wood[2],true);p.box(-.47,-.86,.02,.47,-.76,.045,S.wood[2],true);const f=new THREE.Mesh(p.build(),shMat);f.position.set(q[0],1.12,S.back+.03);f.castShadow=true;g.add(f);return{f,a:0,v:0};});
  /* lamps */
  {const q=new GB();for(const[x,y,z]of S.lamps)q.geo(new THREE.SphereGeometry(.055,10,8),0xffffff,new THREE.Matrix4().setPosition(x,y,z));g.add(new THREE.Mesh(q.build(),lampHeadMat));for(const[x,,z]of S.lamps){const o=new THREE.Mesh(new THREE.PlaneGeometry(4.4,4.0),poolMat);o.rotation.x=-Math.PI/2;o.position.set(x,.03,z);o.renderOrder=2;g.add(o);POOLS.add(o);}}
  /* whoever runs it */
  standing([{...S.boss.look,x:S.boss.at[0],z:S.boss.at[1],yaw:S.boss.at[2],pose:0}],g,false);S.bossM=g.children[g.children.length-1];{const[x,z]=shW(S,...S.boss.at);addCirc(x,z,.30);}
  /* the board */
  S.bt=canTex(640,470,(c,w,h)=>shBoardDraw(S,c,w,h));{const b=new THREE.Mesh(new THREE.PlaneGeometry(S.board[3],S.board[3]*470/640),new THREE.MeshLambertMaterial({map:S.bt,emissive:0xffffff,emissiveMap:S.bt,emissiveIntensity:.10}));b.position.set(S.board[0],S.board[1],S.board[2]);g.add(b);S.bm=b.material;}
  /* the flock waiting, and the ones who've been. Both are herds like any other, so you can lean over and make a fuss of them */
  const D=S.D=FL_KINDS[S.kind],mk=(L,geo,geo2)=>{L.im=new THREE.InstancedMesh(geo,sheepMat,L.length);L.im2=new THREE.InstancedMesh(geo2,sheepMat,L.length);for(const im of[L.im,L.im2]){im.frustumCulled=false;im.castShadow=true;im.receiveShadow=true;scene.add(im);}for(let i=0;i<L.length;i++)herdShow(L,i,true);return L;},lo=S.lo||[sheepG,shLoBare()];
  S.pen=S.penAt.map(([x,z,a],i)=>{const[X,Z]=shW(S,x,z);return[X,groundH(X,Z)-.01,Z,S.rot+a,.94+.09*(i*.37%1)];});S.pen.gone=new Set();S.pen.shorn=new Map();mk(S.pen,...lo);
  S.done=S.outAt.map(([x,z,a])=>{const[X,Z]=shW(S,x,z);return[X,groundH(X,Z)-.01,Z,S.rot+a,.97];});S.done.gone=new Set(S.done.map((_,i)=>i));S.done.shorn=new Map();mk(S.done,...lo);HERDS.set('pen'+S.k,{sheep:S.pen,cow:[]});HERDS.set('out'+S.k,{sheep:S.done,cow:[]});
  /* rolled fleeces, and the pipe down to each handpiece */
  S.rolls=[];S.rollG=shRollG;S.pipes=S.stands.map(()=>{const im=new THREE.InstancedMesh(shPipeG,shMat,12);im.frustumCulled=false;g.add(im);return im;});S.hand=S.stands.map(q=>{const m=new THREE.Mesh(shHandG(),shMat);m.castShadow=true;g.add(m);return m;});S.stands.forEach((q,i)=>shHang(S,i));shBoard(S);return S;}
const shPipeG=(()=>{const g=new THREE.CylinderGeometry(.0115,.0115,1,8,1,true),n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){const v=(i%9)%2?.20:.13;c.set([v,v,v*1.05],i*3);}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;})();
/* the handpiece: comb to -z, cable out of the back */
const shHandG=flGeo(()=>{const p=new GB(),M=0xb9bec4,D=0x2a2c30,R=0x8a2a22;p.tube([0,.030,.215],[0,.024,.05],.020,.024,14,D,true);p.tube([0,.024,.055],[0,.018,.012],.0245,.021,14,M);p.tube([0,.030,.215],[0,.031,.245],.022,.017,12,R,true);p.box(-.030,.004,-.012,.030,.030,.030,M,true);p.quad([-.030,.004,-.012],[.030,.004,-.012],[.046,.003,-.042],[-.046,.003,-.042],M);p.quad([-.046,.006,-.042],[.046,.006,-.042],[.030,.026,-.012],[-.030,.026,-.012],M);p.quad([-.046,.003,-.042],[.046,.003,-.042],[.046,.006,-.042],[-.046,.006,-.042],M);
  for(let k=0;k<13;k++){const x=lerp(-.0445,.0445,k/12);p.tube([x,.0045,-.040],[x*1.05,.0025,-.076],.0024,.0010,5,0xd8dce0,true);}p.tube([0,.028,-.004],[0,.040,-.004],.009,.009,10,0xc9a45a,true);p.tube([-.012,.028,.018],[.012,.028,.018],.0045,.0045,6,D,true);return p.build();});
const shRollG=flGeo(()=>flSmall((u,v)=>{const a=u*6.2832,b=(v-.5)*Math.PI*.98,c=Math.pow(Math.max(0,Math.cos(b)),.5),x=Math.sin(b);return[[c*Math.cos(a)*.135,.150+c*Math.sin(a)*.135,x*.25],[Math.cos(a)*c,Math.sin(a)*c,x*1.0],.055*(.7+.6*vnoise(u*8,v*7)),[a*.13,v*.5]];},24,14));
function shBits(){}
const _shA=new THREE.Vector3(),_shB=new THREE.Vector3(),_shC=new THREE.Vector3();
/* from the drive overhead to the back of the handpiece, with a bit of slack in it */
function shPipe(S,i){const im=S.pipes[i],q=S.stands[i],a=_shA.set(q[0]+.52,2.18,q[1]-.62),h=S.hand[i],b=_shB.set(0,.031,.24).applyMatrix4(h.matrix),c=_shC.set(0,.05,.52).applyMatrix4(h.matrix);if(c.y<b.y-.02)c.y=b.y-.02;let px=a.x,py=a.y,pz=a.z;for(let k=1;k<=12;k++){const t=k/12,u=1-t,f=[u*u*u,3*u*u*t,3*u*t*t,t*t*t],x=f[0]*a.x+f[1]*a.x+f[2]*c.x+f[3]*b.x,y=f[0]*a.y+f[1]*(a.y-.75)+f[2]*c.y+f[3]*b.y,z=f[0]*a.z+f[1]*a.z+f[2]*c.z+f[3]*b.z;_shP.set(x-px,y-py,z-pz);const l=_shP.length()||1e-4;_shQ.setFromUnitVectors(_flY,_shP.divideScalar(l));_shM.compose(_shU.set((x+px)/2,(y+py)/2,(z+pz)/2),_shQ,_shX.set(1,l*1.06,1));im.setMatrixAt(k-1,_shM);px=x;py=y;pz=z;}im.instanceMatrix.needsUpdate=true;}
/* back on its hook */
function shHang(S,i){const q=S.stands[i],h=S.hand[i];h.position.set(q[0]+.50,1.52,q[1]-.60);h.rotation.set(-Math.PI/2+.05,.3,0,'YXZ');h.updateMatrix();shPipe(S,i);}
/* a shorn one for a distance: the flock's own shape without the wool */
const shLoBare=flGeo(()=>shLo(FL_SHEEP,FL_PALE,FL_K));
function shLo(C,pale,dark){const p=new GB(),b=new GB(),n=12,m=12,k0=p.k;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2-Math.PI;p.v(...C.pt(a,j/m),...C.norm(a,j/m),pale);if(i&&j){const o=k0+j*(n+1)+i,e=n+1;p.i.push(o-e-1,o-e,o-1,o-e,o,o-1);}}
  const h0=p.k;for(let i=0;i<4;i++){const q=t=>[0,.70+.16*t,-.32-.20*t],a=i/4,c=(i+1)/4;p.tube(q(a),q(c),lerp(.115,.075,a),lerp(.115,.075,c),9,pale);}blob(p,[0,.86,-.58],[.072,.088,.15],dark,.45);blob(p,[0,.945,-.50],[.070,.045,.065],pale);for(const s of[-1,1])blob(p,[s*.11,.90,-.51],[.065,.022,.035],dark,0,0,s*-.3);const h1=p.k;for(const s of[-1,1])for(const z of[-.235,.285])p.tube([s*.12,.56,z],[s*.12,0,z],.038,.022,7,dark);const G=p.build(),N=G.attributes.normal.array;for(let i=h0*3;i<h1*3;i++)N[i]*=2;return G;}

/* ================= the board on the wall ================= */
function shBoardDraw(S,c,w,h){c.fillStyle='#22302a';c.fillRect(0,0,w,h);c.strokeStyle='#8a6a48';c.lineWidth=16;c.strokeRect(8,8,w-16,h-16);const F=(s,x,y,z,col,al)=>{c.fillStyle=col||'#f2efe2';c.textAlign=al||'left';c.font='700 '+z+'px Rubik, sans-serif';c.fillText(s,x,y);};
  F(S.title,w/2,66,40,'#ffe2a0','center');const L=S.tally||[];F('TODAY',40,122,24,'#a9c8b4');let x=40;L.forEach((q,i)=>{c.strokeStyle='#f2efe2';c.lineWidth=5;c.beginPath();if(i%5===4){c.moveTo(x-92,188);c.lineTo(x+4,144);x+=26;}else{c.moveTo(x+8,142);c.lineTo(x+5,190);x+=24;}c.stroke();});if(!L.length)F('Nobody yet',40,176,28,'#8fa598');else F(Math.round(L.reduce((a,b)=>a+b,0))+' points',w-40,182,32,'#ffd84a','right');
  F('BEST SHIFT',40,246,24,'#a9c8b4');const R=[];if(SHBEST[S.k])R.push([COOP.name||'You',SHBEST[S.k].s,1]);for(const n in SHRIV)if(SHRIV[n][S.k]&&n!==COOP.name)R.push([n,SHRIV[n][S.k]]);R.push([S.boss.name,S.boss.best]);R.sort((a,b)=>b[1]-a[1]).slice(0,4).forEach((r,i)=>{F((i+1)+'  '+r[0],40,292+i*46,32,r[2]?'#ffd84a':'#f2efe2');F(Math.round(r[1]),w-40,292+i*46,32,r[2]?'#ffd84a':'#f2efe2','right');});}
function shBoard(S){if(!S.bt)return;const c=S.bt.image;shBoardDraw(S,c.getContext('2d'),c.width,c.height);S.bt.needsUpdate=true;}

/* ================= a shift ================= */
/* stage: null looking for one, lead, sit, shear, turn, up, fleece, carry, throw */
const SHR={S:null,sh:null,stage:null,t:0,st:0,rig:null,fl:null,i:-1,side:1,a:0,v:0,ta:0,tv:0,on:false,mx:0,my:0,dir:new THREE.Vector3(1,0,0),sp:0,cross:0,wr:0,wrN:0,rough:0,strokes:0,lift:1,buzz:null,bundle:0,tbl:null,hud:null};
const shSeated=()=>!!SHR.stage&&['sit','shear','turn','up'].includes(SHR.stage);
const shNear=(r)=>{for(const S of SHEDS)if(Math.abs(S.x-bodyX())<r&&Math.abs(S.z-bodyZ())<r)return S;return null;};
const shMate=S=>{for(const m of COOP.mates.values()){const q=shHeard(m);if(q&&q.S===S)return{m,q};}return null;};
const shSay=(S,s)=>{const l=pick(s);toast(S.boss.name,'"'+l+'"');HINT.t=Math.max(3.2,l.length*.062);if(S.boss.snd)sfx(S.boss.snd,.7);};
function shStart(S,mode,join){const now=TT(),t0=join?join.t0:now;for(let i=0;i<S.pen.length;i++){if(!join&&S.pen.gone.delete(i))herdShow(S.pen,i,true);}
  SHR.S=S;SHR.sh={t0,end:t0+SH_T,mode,q:[],pay:0,mask:0,late:false,bell:false};SHR.stage=null;SHR.i=-1;S.tally=[];shBoard(S);sfx('race-beep',.5);shSay(S,S.boss.go);
  if(!told('shear1'))tell('dispatch',['So you\'re shearing now. Fetch one from the pen with {e}, walk it to a stand and sit it down.','Then hold the left mouse button and run the clippers along the wool, end to end, nice and steady. Rush it and they fidget.','Turn it round for the other side, let it up, and throw the fleece on the table. Four minutes, and '+S.boss.name+' pays by how neat they are.']);}
function shMenu(S){const mt=shMate(S),m=[...COOP.mates.values()].find(m=>m.s.foot&&Math.hypot(m.fx-S.x,m.fz-S.z)<14),b=SHBEST[S.k],J=mt&&mt.q.end-TT()>25?mt:null;
  openMenu(S.name,[...(J&&!SHR.sh?[{label:(J.q.mode?'Race ':'Join ')+J.m.name,sub:J.q.mode?'They\'ve started. Same clock, a stand each, best tally wins':'Same clock, a stand each, and the fleeces all go on one tally',act:()=>{closeBoard();shStart(S,J.q.mode,J.q);}}]:[]),
    {label:'Work a shift',sub:'Four minutes, paid by the fleece, the neater the better'+(b?'. Your best is '+Math.round(b.s):''),off:!!SHR.sh,why:'You\'re on one already',act:()=>{closeBoard();shStart(S,0);}},
    {label:m?'Race '+m.name:'Race a mate',sub:m?'A stand each and four minutes. They pick it too, once you\'ve started':'There\'s a second stand, if you bring somebody',off:!m||!!SHR.sh,why:SHR.sh?'You\'re on a shift':'Nobody\'s here with you',act:()=>{closeBoard();shStart(S,1);}},
    {label:'How\'s it done?',sub:'It\'s all in the wrist, and the back, and the knees',act:()=>{closeBoard();tell('dispatch',S.how);}},
    ...(SHR.sh?[{label:'Call it a day',sub:'You\'ll be paid for what you\'ve done',act:()=>{closeBoard();shEnd();}}]:[])]);}
/* what E would do about any of this. null: nothing, so whatever else is here gets a say */
function shThing(){const S=shNear(16);if(!S||!P.foot||P.inside||PACT.o)return null;const H=SHR,[x,z]=shL(S,FT.x,FT.z),d=(a,b)=>Math.hypot(x-a,z-b);
  if(H.sh&&H.S===S){if(H.stage==='lead'){const i=shFree(S,x,z);return i<0?null:{k:'sit',i};}if(H.stage==='fleece')return d(...S.stands[H.st])<2.0?{k:'gather'}:null;if(H.stage==='carry')return d(S.table[0]+S.table[2]*S.tdir,S.table[1])<1.6?{k:'throw'}:null;if(shSeated()||H.stage==='throw')return null;
    if(TT()<H.sh.end&&d(...S.gate)<1.5&&!P.job_)return shNext(S,x,z)>=0?{k:'fetch'}:{k:'empty'};}
  if(!H.stage&&d(S.boss.at[0],S.boss.at[1])<2.1)return{k:'talk'};return null;}
const shFree=(S,x,z)=>{const m=shMate(S);let b=-1,bd=1.25;S.stands.forEach(([a,c],i)=>{const d=Math.hypot(x-a,z-c);if(d<bd&&!(m&&m.q.stand===i&&m.q.st>1)){bd=d;b=i;}});return b;};
function shNext(S,x,z){let b=-1,bd=1e9;S.pen.forEach((a,i)=>{if(S.pen.gone.has(i))return;const[u,v]=shL(S,a[0],a[2]),d=Math.hypot(u-S.gate[0],v-S.gate[1]);if(d<bd){bd=d;b=i;}});return b;}
function shearPrompt(){const H=SHR,S=H.S;
  if(shSeated()){if(H.stage!=='shear')return'';const d=H.dn,o=H.dn2;return d>.965&&o>.965?'E: Let it up':d>.965?'E: Turn it round':H.t<9&&H.n<3?'Hold the left mouse button and sweep along the fleece':(H.cross>.62?'Gently  ·  ':'')+(H.all>.55?'E: Turn it round  ·  Q: Let it up as it is':'E: Turn it round');}
  const q=H.q=shThing();if(!q){if(H.stage==='carry')return'Take it to the table';if(H.stage==='lead')return'Walk it to a stand';return null;}
  return{fetch:'E: Fetch the next one',empty:'That\'s all of them, for now',sit:'E: Sit it down',gather:'E: Gather up the fleece',throw:'E: Throw it on the table',talk:'E: Talk to '+(shNear(16)||{boss:{}}).boss.name}[q.k];}
function shearUse(){if(shSeated())return true;const q=shThing();if(!q)return false;const S=shNear(16),H=SHR;
  if(q.k==='talk'){if(P.job&&P.job.at==='hand')toast(S.boss.name,'"Put your parcel down somewhere clean first."');else shMenu(S);}
  if(q.k==='fetch')shFetch(S);if(q.k==='sit')shSitDown(S,q.i);if(q.k==='gather')shGather(S);if(q.k==='throw')shThrow(S);return true;}
function shRig(S){const l=RIGS[S.kind]||(RIGS[S.kind]=[]);let r=l.find(r=>!r.used);if(!r){r=flWoolly(S.kind);l.push(r);}r.used=true;r.g.visible=true;S.g.add(r.g);r.g.scale.setScalar(1);r.g.quaternion.identity();return r;}
const shDrop=r=>{if(!r)return;r.used=false;r.g.visible=false;scene.add(r.g);r.g.rotation.set(0,0,0);r.trunk.scale.set(1,1,1);};
function shFetch(S){const H=SHR,i=shNext(S);if(i<0)return;if(P.job&&P.job.at==='hand'){toast('Your hands are full');return;}standFree(S.pen,i);S.pen.gone.add(i);herdShow(S.pen,i,false);H.sh.mask|=1<<i;H.i=i;const r=H.rig=shRig(S);flShorn(r,0);flLids(r,0);const a=S.pen[i],[x,z]=shL(S,a[0],a[2]);H.from=[x,z,a[3]-S.rot];H.stage='lead';H.t=0;H.ph=0;H.yaw=H.from[2];r.g.position.set(x,a[1]-S.y,z);sfx('sheep',.8);sfx('shed-gate',.6);}
function shSitDown(S,i){const H=SHR;H.stage='sit';H.st=i;H.t=0;H.side=S.first||1;H.cross=0;H.wr=0;H.wrN=0;H.rough=0;H.n=0;H.lift=1;H.p0=H.rig.g.position.clone();H.q0=H.rig.g.quaternion.clone();H.f0=[FT.x,FT.z,FT.yaw,FT.pitch];if(!H.fl||H.fl.C!==S.D.coat||H.fl.busy){H.fl=(S.fl||(S.fl=[])).find(f=>!f.busy);if(!H.fl){H.fl=new Fleece(S.D,S.g);S.fl.push(H.fl);}}H.fl.reset();H.fl.m.visible=false;H.a=H.ta=S.a0||1.0;H.v=H.tv=.12;H.dn=H.dn2=H.all=0;sfx('shed-sit',.6);keysOff();}
const keysOff=()=>{for(const k of['w','a','s','d',' ','arrowup','arrowdown','arrowleft','arrowright','shift'])keys[k]=false;};

/* while you've one on the boards the mouse is the clippers, not your head, and your feet stay put */
addEventListener('mousemove',e=>{if(!shSeated()||!started||paused||boardOpen||phoneOpen)return;if(locked||dragging||SHR.on){SHR.mx+=e.movementX;SHR.my+=e.movementY;}e.stopImmediatePropagation();},true);
canvas.addEventListener('mousedown',e=>{if(shSeated()&&e.button===0&&!phoneOpen)SHR.on=true;},true);
addEventListener('mouseup',e=>{if(e.button===0)SHR.on=false;});addEventListener('blur',()=>{SHR.on=false;});
addEventListener('keydown',e=>{if(!shSeated()||!started||paused||boardOpen||phoneOpen)return;const k=gameKey(e);if(k===' ')SHR.spc=true;if(!e.repeat&&SHR.stage==='shear'){if(k==='e'){SHR.dn>.965&&SHR.dn2>.965?shUp():shTurn();}else if(k==='q'&&SHR.all>.55)shUp();}
  if(['w','a','s','d',' ','e','q','b','arrowup','arrowdown','arrowleft','arrowright','shift','u','j','g'].includes(k)){e.preventDefault();e.stopImmediatePropagation();}},true);
addEventListener('keyup',e=>{if(gameKey(e)===' ')SHR.spc=false;});
function shTurn(){const H=SHR;if(H.stage!=='shear'||H.wr>0)return;H.stage='turn';H.t=0;H.p0=H.rig.g.position.clone();H.q0=H.rig.g.quaternion.clone();H.side=-H.side;H.lift=1;sfx('shed-sit',.4);if(Math.random()<.4)sfx('sheep',.5);}
function shUp(){const H=SHR,S=H.S;H.stage='up';H.t=0;H.p0=H.rig.g.position.clone();H.q0=H.rig.g.quaternion.clone();H.lift=1;H.fl.off=true;{/* what's come off settles in a heap where it was sat */const f=H.fl,q=S.stands[H.st],w=2*FL_A*f.C.mid;f.A.set(f.P);f.shape(f.B,(u,v,k,o)=>{const n1=vnoise(u*2.6+5,v*4.1+2),n2=vnoise(u*6+1,v*8+7);o[0]=q[0]+(v-.5)*f.C.len*.86+.13*(n1-.5);o[1]=.035+.15*n1*(1-u*u*.7)+.05*n2;o[2]=q[1]-.62+u*w*.36+.12*(n2-.5);});}
  const c=shDone(H.fl.cut,0),q=H.q_=Math.round(clamp(100*clamp((c-.50)/.485,0,1)-H.wrN*5-Math.min(12,H.rough*3),5,100));H.cutA=H.fl.cut.array.slice();sfx('sheep',.9);
  /* where it'll stand about afterwards */H.out=[...S.done.gone][0];if(H.out===undefined){H.out=(S.nOut||0)%S.done.length;S.nOut=(S.nOut||0)+1;standFree(S.done,H.out);herdShow(S.done,H.out,false);S.done.gone.add(H.out);}
  S.done.shorn.set(H.out,H.cutA);H.sh.q.push(q);const pay=Math.max(3,Math.round(SH_PAY*q/100));H.sh.pay+=pay;S.tally=[...(S.tally||[]),q];shBoard(S);
  const L=q>=96?S.says.top:q>=82?S.says.good:q>=60?S.says.fair:S.says.daft;setTimeout(()=>shSay(S,L),900);}
function shGather(S){const H=SHR,f=H.fl;H.stage='carry';H.t=0;f.mode='bundle';f.A.set(f.P);H.bk=0;sfx('fleece',.7);}
function shThrow(S){const H=SHR,f=H.fl;H.stage='throw';H.t=0;f.mode='throw';f.busy=true;f.A.set(f.P);const T=S.table,n=f.C.len,w=2*FL_A*f.C.mid;f.shape(f.B,(u,v,k,o)=>{o[0]=T[0]+(v-.5)*n*1.12*T[5]+.02*Math.sin(u*9);o[1]=T[4]+.035+.035*vnoise(u*4+9,v*6)+.02*Math.sin(v*12+u*7);o[2]=T[1]+u*w*.5*1.06*T[5];});H.thr={f,t:0,S};S.on=H.thr;H.thr.roll=0;sfx('fleece-throw',.9);if(!SFX['fleece-throw'])sfx('step-grass',.8);}
function shEnd(quiet){const H=SHR,S=H.S,s=H.sh;if(!s)return;H.sh=null;if(H.rig){shDrop(H.rig);H.rig=null;}if(H.fl&&!H.fl.busy)H.fl.m.visible=false;S.stands.forEach((q,i)=>shHang(S,i));H.stage=null;
  const n=s.q.length,sum=s.q.reduce((a,b)=>a+b,0),mt=shMate(S),mq=mt&&Math.abs(mt.q.t0-s.t0)<.5?mt.q:null;
  if(!n){if(!quiet)shSay(S,S.says.none);return;}let pay=s.pay;const bonus=mq&&!s.mode&&mq.n?Math.round(pay*.15):0;pay+=bonus;P.cash+=pay;ledger('Shearing at '+S.at,pay);loanCut(pay);sfx('delivery-done',.6);
  const b=SHBEST[S.k],pb=!b||sum>b.s;if(pb){SHBEST[S.k]={s:sum,n};shSave();}note('Bank','£'+pay+' · '+n+(n>1?' fleeces':' fleece')+', '+sum+' points'+(pb?b?', your best yet':'':'')+(bonus?', with a bit extra for the pair of you':''));
  if(mq){const ms=mq.score;setTimeout(()=>{const q=shHeard(mt.m),o=q&&q.S===S?q.score:ms;if(s.mode)note(S.name,sum===o?'A dead heat with '+mt.m.name+', '+sum+' each':sum>o?'You beat '+mt.m.name+', '+sum+' to '+o:mt.m.name+' beat you, '+o+' to '+sum);else note(S.name,'Between you: '+(sum+o)+' points');},2500);}
  else shSay(S,sum/n>=90?S.says.endTop:sum/n>=70?S.says.endGood:S.says.endDaft);
  /* some of the farm's own stay shorn for a day */if(S.after)S.after(n);shBoard(S);}

/* ---- the noise it makes. A clip if there is one, or a small motor made up on the spot ---- */
function shBuzz(on,load,vol,at){const H=SHR;if(!audio||!audio.ac)return;let b=H.buzz;if(!b){if(!on)return;const ac=audio.ac,g=ac.createGain();g.gain.value=0;g.connect(audio.sfxBus);b=H.buzz={g};if(SFX['shear-loop']){b.l=loopLayer('shear-loop');}else{const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=.7;f.connect(g);b.f=f;b.o=[[52,.30],[104.6,.22],[211,.10]].map(([q,v])=>{const o=ac.createOscillator(),k=ac.createGain();o.type='sawtooth';o.frequency.value=q;k.gain.value=v;o.connect(k);k.connect(f);o.start();return[o,q];});}}
  const t=audio.ac.currentTime,v=on&&!W.mute?vol:0;if(b.l){b.l.g.gain.setTargetAtTime(v,t,.05);b.l.src.playbackRate.setTargetAtTime(1-.10*load,t,.05);return;}b.g.gain.setTargetAtTime(v*.16,t,.05);for(const[o,q]of b.o)o.frequency.setTargetAtTime(q*(1-.13*load),t,.05);b.f.frequency.setTargetAtTime(900-420*load,t,.06);}

/* ================= every frame ================= */
/* world hands from shed space */
const SHT=[{p:new THREE.Vector3(),n:new THREE.Vector3(),f:new THREE.Vector3(),r:1.4},{p:new THREE.Vector3(),n:new THREE.Vector3(),f:new THREE.Vector3(),r:1.4}];
const SHGRIP={p:new THREE.Vector3(),n:new THREE.Vector3(0,1,0),ax:new THREE.Vector3(),r:1.45};
const shOut=(S,T)=>{T.p.applyMatrix4(S.g.matrixWorld);T.n.transformDirection(S.g.matrixWorld);T.f.transformDirection(S.g.matrixWorld);return T;};
const shMx=(r,M)=>{r.g.updateMatrix();r.trunk.updateMatrix();return M.multiplyMatrices(r.g.matrix,r.trunk.matrix);};
/* a point on the fleece in shed space, with which way is out and which way is towards the head */
function shSkin(r,C,a,v,o,p,n,f){const M=shMx(r,_shM);p.set(...C.pt(a,clamp(v,.01,.99),o)).applyMatrix4(M);n.set(...C.norm(a,clamp(v,.03,.97))).transformDirection(M);if(f){f.set(...C.pt(a,Math.min(.99,v+.05))).applyMatrix4(M).sub(_shA.set(...C.pt(a,Math.max(.01,v-.05))).applyMatrix4(M)).normalize();}}
const _shMi=new THREE.Matrix4(),_shMm=new THREE.Matrix4(),_tq=new THREE.Quaternion(),_tp=new THREE.Vector3(),_hF=new THREE.Vector3(),_hN=new THREE.Vector3(),_hP=new THREE.Vector3(),_hX=new THREE.Vector3();
/* clippers at (a,v), heading along d (round, along); up: how far off the skin */
function shClip(S,st,r,C,a,v,d,up,dt){const h=S.hand[st];shSkin(r,C,a,v,0,_hP,_hN,_hF);_hX.crossVectors(_hF,_hN);/* _hF to the head; _hX round the body */
  const sx=Math.sign(_hX.dot(_shB.set(...C.pt(a+.05,v)).sub(_shC.set(...C.pt(a-.05,v))).transformDirection(shMx(r,_shM)))||1);_shB.copy(_hF).multiplyScalar(d.y).addScaledVector(_hX,d.x*sx);_shB.addScaledVector(_hN,-_shB.dot(_hN)).normalize();
  _shZ.copy(_shB).multiplyScalar(-1);_shX.crossVectors(_hN,_shZ).normalize();_shM.makeBasis(_shX,_hN,_shZ);_tq.setFromRotationMatrix(_shM);h.quaternion.slerp(_tq,1-Math.exp(-(dt||.05)*16));h.position.copy(_hP).addScaledVector(_hN,.006+up*.13);h.updateMatrix();
  /* the fist round it */const T=SHGRIP;T.p.set(0,.027,.135).applyMatrix4(h.matrix).applyMatrix4(S.g.matrixWorld);T.ax.set(0,.03,1).transformDirection(h.matrix).transformDirection(S.g.matrixWorld);shPipe(S,st);}
function shearLate(dt,live){const S=shNear(90),H=SHR;FLIT.value=S&&shNear(26)?1:.10;if(S)FBOX.value.set(S.x,S.z,Math.cos(S.rot),Math.sin(S.rot));
  if(!S){if(H.sh)shEnd();if(H.lastS){for(const i of H.lastS.pen.gone)H.lastS.pen.gone.delete(i),herdShow(H.lastS.pen,i,true);H.lastS.tally=[];H.lastS=null;shBuzz(false,0,0);}return;}
  H.lastS=S;if(live&&P.foot&&!H.sh&&MSG.step>=9&&Math.hypot(S.x-FT.x,S.z-FT.z)<45&&!told('shed'+S.k))tell('dispatch',S.first_);
  S.bm.emissiveIntensity=.10+.42*FX.night.value;if(H.sh&&H.S!==S)shEnd();
  /* fleeces on their way to, on, and off the table */
  for(const Q of SHEDS)if(Q.on)shTable(Q,dt);
  for(const f of S.flaps){f.v+=(-f.a*42-f.v*3.2)*dt;f.a=clamp(f.a+f.v*dt,-1.25,1.25);f.f.rotation.x=f.a;}
  if(H.sh){const s=H.sh,left=s.end-TT();if(!P.foot||P.inside||Math.hypot(S.x-FT.x,S.z-FT.z)>30){shEnd();}else if(left<=0){if(!s.bell){s.bell=true;sfx('race-beep',1);if(H.stage&&H.stage!=='lead')shSay(S,S.says.last);}if(!H.stage||H.stage==='lead'||left<-70)shEnd();}}
  if(H.stage)shStep(S,dt,live);else shBuzz(false,0,0);
  shMates(S,dt);shHud(S,dt);}
function shStep(S,dt,live){const H=SHR,r=H.rig,C=S.D.coat,K=S.K,T=FX.time.value,q=S.stands[H.st];H.t+=dt;const t=H.t,g=r&&r.g;
  if(H.stage==='lead'){/* it goes in front of you, you behind with a hand under its chin */
    const[x,z]=shL(S,FT.x,FT.z),yw=FT.yaw-S.rot,k=smooth(0,1.1,t),tx=x-Math.sin(yw)*.78,tz=z-Math.cos(yw)*.78,c=1-Math.exp(-dt*7),px=g.position.x,pz=g.position.z;g.position.x+=(lerp(H.from[0],tx,k)-g.position.x)*(t<1.1?Math.max(c,k*.5):c);g.position.z+=(lerp(H.from[1],tz,k)-g.position.z)*(t<1.1?Math.max(c,k*.5):c);const fy=(FT.y||0)-S.y;g.position.y=lerp(g.position.y,Math.max(fy,0)-.0,Math.min(1,dt*8));H.yaw+=clamp(angTo(H.yaw,yw),-4*dt,4*dt);g.rotation.set(0,H.yaw,0);
    const mv=dt?Math.hypot(g.position.x-px,g.position.z-pz)/dt:0;H.am=lerp(H.am||0,clamp(mv/1.3,0,1),Math.min(1,dt*6));H.ph+=mv*dt*6.2;flStand(r,{amp:H.am,ph:H.ph,turn:.25*Math.sin(T*.9),nod:.10,ear:.3});flLids(r,(T*.3)%1>.95?1:0);
    if(k>.75){const L=SHT[0],R=SHT[1];shSkin(r,C,-.35,.93,.05,L.p,L.n);L.f.set(-Math.sin(yw),-.2,-Math.cos(yw));shSkin(r,C,.35,.40,.06,R.p,R.n);R.f.copy(L.f);shOut(S,L);shOut(S,R);shBody(S,smooth(.75,1,k),.10,L,R,false);}return;}
  if(H.stage==='carry'||H.stage==='throw'){const f=H.fl;if(H.stage==='carry'){H.bk=Math.min(1,H.bk+dt*1.8);const[x,z]=shL(S,FT.x,FT.z),y=(FT.y||0)-S.y,yw=FT.yaw-S.rot,sx=-Math.sin(yw),sz=-Math.cos(yw),bob=.012*Math.sin(FT.bob*2);
      f.shape(f.B,(u,v,k,o)=>{const a=-u*2.7-v*5.1,b=(v-.5)*2.5,rr=.17+.05*vnoise(u*5+3,v*7),X=Math.cos(b)*Math.sin(a)*rr*1.5,Y=Math.sin(b)*rr*.85+.03*Math.sin(a*3),Z=Math.cos(b)*Math.cos(a)*rr;o[0]=x+sx*(.47+Z)+(-sz)*X;o[1]=y+1.16+Y+bob;o[2]=z+sz*(.47+Z)+sx*X;});f.mix(smooth(0,1,H.bk),.10,.25);f.skin();
      const L=SHT[0],R=SHT[1];for(const[Q,s]of[[L,-1],[R,1]]){Q.p.set(x+sx*.42-sz*s*.23,y+1.04+bob,z+sz*.42+sx*s*.23);Q.n.set(-sx*.2+sz*s*.75,-.62,-sz*.2-sx*s*.75).normalize();Q.f.set(sx,.05,sz);shOut(S,Q);}shBody(S,smooth(0,.6,t),lerp(.55,.02,smooth(.1,.7,t)),L,R,false);}
    else{const L=SHT[0],R=SHT[1],k=t<.28?1:1-smooth(.28,.9,t),[x,z]=shL(S,FT.x,FT.z),yw=FT.yaw-S.rot,sx=-Math.sin(yw),sz=-Math.cos(yw),y=(FT.y||0)-S.y,u=smooth(0,.28,t);for(const[Q,s]of[[L,-1],[R,1]]){Q.p.set(x+sx*lerp(.36,.66,u)-sz*s*lerp(.2,.3,u),y+lerp(.97,1.42,u),z+sz*lerp(.36,.66,u)+sx*s*lerp(.2,.3,u));Q.n.set(-sx*.2,.9,-sz*.2).normalize();Q.f.set(sx,.2,sz);shOut(S,Q);}shBody(S,k,0,L,R,false);if(t>.95){H.stage=null;H.fl=null;}}return;}
  /* on the boards: walk you into place, and hold your eyes on the work */
  const wx=shW(S,...q),M=_shMm;
  if(H.stage==='sit'){const k=smooth(0,.9,t);FT.x=lerp(H.f0[0],wx[0],k);FT.z=lerp(H.f0[1],wx[1],k);FT.yaw=H.f0[2]+angTo(H.f0[2],S.rot)*k;shSit(K,H.side,_tq,_tp);_tp.x+=q[0];_tp.z+=q[1];const u=smooth(.25,1.25,t);g.position.lerpVectors(H.p0,_tp,u);g.position.y+=.16*Math.sin(Math.PI*u);g.quaternion.copy(H.q0).slerp(_tq,u);flStand(r,{nod:.15*u,ear:.7*u,amp:(1-u)*.4,ph:t*9});shLegs(r,u,u<1?.6*Math.sin(Math.PI*u):0,T);if(t>1.35){H.stage='shear';H.t=0;H.fl.m.visible=true;H.fl.pin(shMx(r,M));H.fl.skin();sfx('sheep',.4);}}
  else if(H.stage==='turn'){const u=smooth(0,1.05,t);shSit(K,H.side,_tq,_tp);_tp.x+=q[0];_tp.z+=q[1];g.position.lerpVectors(H.p0,_tp,u);g.position.y+=.06*Math.sin(Math.PI*u);g.position.z-=.30*Math.sin(Math.PI*u);/* up on its tail and round, rather than over */_shQ.copy(H.q0);_shE.set(-1.25,0,0);_shQ2.setFromEuler(_shE);const w=Math.sin(Math.PI*u);g.quaternion.copy(_shQ).slerp(_tq,u);if(w>0)g.quaternion.slerp(_shQ2.set(0,0,0,1).setFromAxisAngle(_shX.set(1,0,0),.85),w*.70);flStand(r,{nod:.1,ear:.8});shLegs(r,1,.35*w,T);if(t>1.1){H.stage='shear';H.t=20;H.a=H.ta=H.side*(S.a0||1.0);H.v=H.tv=.12;}}
  else if(H.stage==='up'){/* a scramble, a shake, and out through the flap with its nose in the air */
    const u=smooth(0,.75,t),z1=S.back-.35,go=smooth(.95,2.0,t);_tp.set(q[0],0,q[1]-.86);_tq.identity();g.position.lerpVectors(H.p0,_tp,u);g.position.z=lerp(g.position.z,z1-.75,go);g.position.y+=.10*Math.sin(Math.PI*u);g.quaternion.copy(H.q0).slerp(_tq,u);const sh=smooth(.65,.8,t)*(1-smooth(1.0,1.15,t));flStand(r,{amp:go>0&&go<1?1:(1-u)*.8,ph:t*13,nod:.22+.1*u,ear:.2,tilt:sh*.3*Math.sin(T*38)});r.trunk.rotation.z+=sh*.12*Math.sin(T*36);if(u<1)shLegs(r,1-u,1-u,T);else if(t>1.35&&t<1.5&&S.flaps[H.st].v>-6)S.flaps[H.st].v=9;
    if(!H.shd&&t>.02){H.shd=true;flShorn(r,H.cutA);}if(t>2.0){H.shd=false;S.done.gone.delete(H.out);const o=S.done[H.out];shDrop(r);H.rig=null;(S.walk=S.walk||[]).push({i:H.out,t:0,x:q[0],z:z1-.75,rig:null});herdShow(S.done,H.out,true);H.stage='fleece';H.t=0;H.fl.still=0;}}
  if(H.stage==='fleece'){const f=H.fl;if(t<.5&&live)shEye(S,1-smooth(0,.5,t));return;}
  /* the job itself */
  let eye=1;if(H.stage==='sit')eye=smooth(.1,1.1,t);if(H.stage==='up')eye=1;
  if(H.stage==='shear'){const s=H.side,cut=H.fl.cut,wrig=H.wr>0;if(live){
      const kx=.00205/C.len,ky=.00190/.21,press=(H.on||H.spc)&&!wrig;H.press=press;H.tv=clamp(H.tv-s*H.mx*kx,-.01,1.01);H.ta=clamp(H.ta-s*H.my*ky*(press?.55:1),s>0?-.42:-2.42,s>0?2.42:.42);H.mx=H.my=0;
      const a0=H.a,v0=H.v,c=1-Math.exp(-dt*13);if(!wrig){H.a+=(H.ta-H.a)*c;H.v+=(H.tv-H.v)*c;}else{H.ta=H.a;H.tv=H.v;}
      const j=clamp(Math.round((H.v-C.u0)/(1-C.u0)*FL_NV),0,FL_NV),dx=(H.a-a0)*C.rr[j],dy=(H.v-v0)*C.len,l=Math.hypot(dx,dy),sp=dt?l/dt:0;H.sp=lerp(H.sp,sp,Math.min(1,dt*10));if(l>.0008){const e=Math.min(1,l*26);H.dx=lerp(H.dx||0,dx/l,e);H.dy=lerp(H.dy===undefined?1:H.dy,dy/l,e);}
      H.lift=lerp(H.lift,press?0:1,Math.min(1,dt*11));let got=0;
      if(press&&H.lift<.45&&dt>0){const fast=clamp((H.sp-1.45)/1.1,0,1),R=.064*(1-.55*fast);H.rough+=fast*dt;
        got=shCut(C,cut,a0,v0,H.a,H.v,R,k=>{const f=H.fl,n=f.N,O=f.O,P_=f.P,q=k*3;/* it lifts off the comb and rolls over */O[q]=P_[q]-n[q]*.014;O[q+1]=P_[q+1]-n[q+1]*.014-.004;O[q+2]=P_[q+2]-n[q+2]*.014;});if(got){r.cut.array.set(cut.array);r.cut.needsUpdate=true;H.n+=got/60;}
        H.cross+=fast*dt*1.5;/* sawing at it is no better */const rv=Math.sign(dy*s);if(H.sp>.75&&rv&&H.rv&&rv!==H.rv&&TT()-(H.rvT||0)<.35)H.cross+=.10;if(rv&&rv!==H.rv){H.rv=rv;H.rvT=TT();}}
      H.load=lerp(H.load||0,got?1:0,Math.min(1,dt*9));H.cross=Math.max(0,H.cross-dt*(press?.10:.22));
      if(H.cross>1&&!wrig){H.wr=1.15;H.cross=.30;H.wrN++;sfx('sheep',1);P.shake=Math.max(P.shake,.25);if(H.wrN<4)shSay(S,S.says.cross);}H.wr=Math.max(0,H.wr-dt);
      if((H.dT=(H.dT||0)-dt)<0){H.dT=.2;H.dn=shDone(cut,s);H.dn2=shDone(cut,-s);H.all=shDone(cut,0);r.neckW.visible=H.all<.45;}
      /* a neat finish: the last wisps along an edge come away with their neighbours */if(H.dn>.985&&H.dn<1){const W_=FL_NU+1;for(let k=0;k<cut.array.length;k++){const u=((k%W_)/FL_NU*2-1)*s;if(u>=-.02)cut.array[k]=1;}cut.needsUpdate=true;r.cut.array.set(cut.array);r.cut.needsUpdate=true;H.dn=1;sfx('phone-pop',.25);}}
    shSit(K,s,_tq,_tp);_tp.x+=q[0];_tp.z+=q[1];const w=H.wr>0?Math.sin(Math.min(1,H.wr)*Math.PI):0,br=.004*Math.sin(T*1.9);g.position.copy(_tp);g.position.x+=w*.035*Math.sin(T*21);g.position.y+=br+w*.03*Math.abs(Math.sin(T*17));g.quaternion.copy(_tq).multiply(_shQ.setFromAxisAngle(_shX.set(0,0,1),w*.12*Math.sin(T*19)));
    flStand(r,{nod:.12+.04*Math.sin(T*.7)-w*.3*Math.sin(T*15),turn:.10*Math.sin(T*.43)+w*.5*Math.sin(T*13),ear:clamp(.35+H.cross*.65,0,1),flick:H.cross<.4&&(T*.21)%1>.96?.6:0});shLegs(r,1,w,T);flLids(r,H.cross>.5||w?0:.55+.35*Math.sin(T*.35));}
  if(H.stage!=='sit'){const f=H.fl;shMx(r,M);if(!f.off)f.pin(M);_shMi.copy(M).invert();if(H.stage==='up')f.mix(smooth(.05,1.3,t),.05,.3);else f.sim(dt,M,_shMi,q[1]+.30);f.skin();}
  /* hands: the clippers in one, the other holding it steady at the shoulder */
  const L=SHT[0];let R=SHT[1];if(H.stage==='shear'){R=SHGRIP;const d=_shD.set(H.dx||0,H.dy===undefined?1:H.dy);shClip(S,H.st,r,C,H.a,H.v,d,H.lift+(H.wr>0?.8:0),dt);shBuzz(true,H.load||0,H.press?.62:.40);}
  else{shBuzz(H.stage==='turn',0,.30);if(H.stage==='up'&&t<dt*2)shHang(S,H.st);const a=H.stage==='sit'?.6:H.side*.7;shSkin(r,C,a,.35,.05,R.p,R.n,R.f);R.f.set(0,-.3,-1).normalize();shOut(S,R);}
  {const a=H.side*(H.stage==='sit'?-.5:.42);shSkin(r,C,a,.93,.045,L.p,L.n);L.f.set(-.35,-.35,-.8).normalize();shOut(S,L);}
  if(H.stage==='turn'){/* both arms under it, and round */const u=Math.sin(Math.PI*smooth(0,1.05,t));for(const[Q,s]of[[L,-1],[SHT[1],1]]){Q.p.set(q[0]+s*lerp(.26,.20,u),.46+.10*u,q[1]-.46);Q.n.set(-s*.8,.35,.2).normalize();Q.f.set(-s*.25,-.1,-1).normalize();shOut(S,Q);}}
  const k=H.stage==='up'?1-smooth(.15,.8,t):H.stage==='sit'?smooth(.1,.7,t):1;if(H.stage==='shear'&&H.side<0){/* its head's by your right hand now, so the left comes over to its hip */shSkin(r,C,-.35,.20,.045,L.p,L.n);L.f.set(.2,-.35,-.9).normalize();shOut(S,L);}
  shBody(S,k,.36*eye+.0,L,R,true,eye);}
const _shD=new THREE.Vector2();
/* put your own body to it, and your eyes over the work */
function shBody(S,k,st,L,R,eyes,e){if(!MYSELF)return;const c=MYSELF.walk,y=(FT.y||0);c.g.position.set(FT.x+Math.sin(FT.yaw)*.165,y+.01,FT.z+Math.cos(FT.yaw)*.165);c.g.rotation.y=FT.yaw;if(c.g.rotation.x)c.g.rotation.x=0;petPose(c,R,k,st,L,{legs:!eyes,lean:eyes?lerp(.10,.78,e):undefined,back:eyes?.10*e:0});if(eyes)shEye(S,e);}
function shEye(S,e){const H=SHR,q=S.stands[H.st],w=shW(S,q[0],q[1]),s=S.eye||[1.40,.20,-1.06],y=S.y,cx=H.stage==='shear'?(H.v-.5)*-H.side*.10:0;H.ex=lerp(H.ex||0,cx,.06);const f=s[1];rig.position.set(lerp(FT.x,w[0]-Math.sin(S.rot)*f,e),lerp((FT.y||0)+1.65,y+s[0],e),lerp(FT.z,w[1]-Math.cos(S.rot)*f,e));const p=lerp(H.f0?H.f0[3]:0,s[2],e);head.rotation.set(p,-H.ex*.6,0);rig.rotation.y=FT.yaw;if(P.shake>0)rig.position.y+=P.shake*Math.sin(FX.time.value*70)*.012;FT.pitch=e>.5?-.75:FT.pitch;}
/* the table: a fleece lands, is looked at, is rolled up and put with the others */
function shTable(S,dt){const Q=S.on,f=Q.f,T=S.table;Q.t+=dt;const t=Q.t;if(t<.95){f.mix(clamp(t/.95,0,1),.62,.55);f.skin();if(t+dt>=.95){sfx('fleece',.8);if(!SFX.fleece)sfx('step-grass',.7);}return;}
  if(t<3.4)return;if(!Q.roll){Q.roll=1;f.A.set(f.P);const n=S.rolls.length;f.shape(f.B,(u,v,k,o)=>{const a=v*10.5,r=.035+.115*v;o[0]=T[0]+Math.cos(a)*r;o[1]=T[4]+.17+Math.sin(a)*r;o[2]=T[1]+u*.27;});}
  if(t<4.6){f.mix((t-3.4)/1.2,.06,.10);f.skin();return;}
  /* onto the heap */const i=S.rollN=(S.rollN||0)+1,n=(i-1)%S.heap.length;let m=S.rolls[n];if(!m){m=S.rolls[n]=flInst(S.rollG(),S.D.wool[1]);const h=S.heap[n];m.position.set(h[0],h[1],h[2]);m.rotation.set(0,h[3]||0,0);m.scale.setScalar(h[4]||1);S.g.add(m);}m.visible=true;f.m.visible=false;f.busy=false;S.on=null;}
/* the clock and the tally, where the GPS usually is */
{const st=document.createElement('style');st.textContent='#shHud{right:16px;top:16px;width:180px;height:180px;border-radius:22px;border:5px solid #23202f;background:#0c0a1d;display:none}body.shearing #shHud{display:block}body.shearing #gpsHud{display:none!important}body.shearing #prompt{bottom:26px}';document.head.appendChild(st);const c=document.createElement('canvas');c.id='shHud';c.className='hud';c.width=c.height=256;$('gpsHud').after(c);SHR.hud=c;}
function shHud(S,dt){const H=SHR,s=H.sh,on=!!s&&!phoneOpen&&started;if(document.body.classList.contains('shearing')!==on)document.body.classList.toggle('shearing',on);if(!on||(H.hT=(H.hT||0)-Math.max(dt,.016))>0)return;H.hT=.1;const g=H.hud.getContext('2d'),F=(t,y,c,z)=>{g.fillStyle=c;g.font='italic 900 '+z+'px Rubik, sans-serif';g.fillText(t,128,y);};g.fillStyle='#0c0a1d';g.fillRect(0,0,256,256);g.textAlign='center';
  const left=s.end-TT(),mt=shMate(S),mq=mt&&Math.abs(mt.q.t0-s.t0)<.5?mt.q:null,sum=s.q.reduce((a,b)=>a+b,0);F(s.mode?'RACE':'SHIFT',38,'#5fe3ff',24);F(left>0?fmtTime(left):'LAST ONE',96,left<30?'#ff8a7a':'#fff',left>0?54:38);
  F((s.q.length+(mq&&!s.mode?mq.n:0))+(s.q.length+(mq&&!s.mode?mq.n:0)===1?' FLEECE':' FLEECES'),136,'#ffb347',24);F(mq&&s.mode?sum+' : '+mq.score:(sum+(mq?mq.score:0))+' PTS',176,'#7cf2a0',32);
  if(H.stage==='shear'){g.fillStyle='#2b2740';g.fillRect(32,196,192,14);g.fillStyle=H.dn>.965?'#7cf2a0':'#f2efe2';g.fillRect(32,196,192*H.dn,14);g.fillStyle='#2b2740';g.fillRect(32,218,192,8);g.fillStyle=H.cross>.62?'#ff8a7a':'#ffb347';g.fillRect(32,218,192*clamp(H.cross,0,1),8);g.fillStyle='#8f8aa8';g.font='700 13px Rubik, sans-serif';g.fillText('HOW CROSS IT IS',128,243);}else F(SHBEST[S.k]?'BEST '+Math.round(SHBEST[S.k].s):s.q.length?'LAST '+s.q[s.q.length-1]:'',232,'#c9c6ff',22);}

/* ================= with a mate =================
   ['s', shed, when the shift began, race, stage, stand, side, a, v, clippers down, how much is cut, fleeces, score, which are out of the pen, cross] */
const SH_ST=['','lead','sit','shear','turn','up','fleece','carry','throw'];
function shedState(){const H=SHR,s=H.sh;if(!s)return petState();const r=(v,k)=>Math.round(v*k)/k;return['s',H.S.i,r(s.t0,10),s.mode,SH_ST.indexOf(H.stage||''),H.st,H.side,r(H.a,100),r(H.v,100),H.press&&H.stage==='shear'?1:0,Math.round((H.all||0)*100),s.q.length,s.q.reduce((a,b)=>a+b,0),s.mask,H.wr>0?1:0,H.i];}
function shHeard(m){const q=m.s.raw&&m.s.raw.SH;if(!Array.isArray(q)||q[0]!=='s'||!awake(m.s)||!m.s.foot)return null;const S=SHEDS[q[1]];if(!S)return null;const n=(i,a,b)=>num(q[i],a,b,a),t0=n(2,0,1e10);return{S,t0,end:t0+SH_T,mode:q[3]===1?1:0,st:Math.round(n(4,0,8)),stand:Math.round(n(5,0,S.stands.length-1)),side:q[6]===-1?-1:1,a:num(q[7],-2.5,2.5,0),v:n(8,-.1,1.1),on:q[9]===1,all:n(10,0,100)/100,n:Math.round(n(11,0,30)),score:Math.round(n(12,0,3000)),mask:Math.round(n(13,0,65535)),wr:q[14]===1,i:Math.round(n(15,-1,S.pen.length-1))};}
function shMates(S,dt){for(const m of COOP.mates.values()){const q=shHeard(m),X=m.shx;if(!q||q.S!==S||Math.hypot(m.fx-S.x,m.fz-S.z)>30){if(X){shDrop(X.r);if(X.heap)X.heap.visible=false;m.shx=null;}continue;}
    /* the ones they've fetched aren't in my pen either */for(let i=0;i<S.pen.length;i++)if(q.mask>>i&1&&!S.pen.gone.has(i)&&!(SHR.sh&&SHR.i===i&&SHR.stage)){standFree(S.pen,i);S.pen.gone.add(i);herdShow(S.pen,i,false);}
    const Y=X||(m.shx={r:null,st:0,t:0,n:q.n,cut:{array:new Float32Array(S.D.coat.n)},a:q.a,v:q.v,side:q.side,k:0});Y.t+=dt;if(Y.st!==q.st){Y.st=q.st;Y.t=0;if(q.st===3&&Y.stand!==q.stand)Y.stand=q.stand;}
    /* one more tally mark for theirs */if(q.n>Y.n){Y.n=q.n;const o=[...S.done.gone][0];if(o!==undefined){S.done.shorn.set(o,1);S.done.gone.delete(o);herdShow(S.done,o,true);}}
    const on=q.st>=1&&q.st<=5,C=S.D.coat,w=m.walk,T=FX.time.value,st=S.stands[q.stand];if(!on){if(Y.r){shDrop(Y.r);Y.r=null;shHang(S,q.stand);}if(q.st>=6&&q.st<=8){if(!Y.heap){Y.heap=flInst(S.rollG(),S.D.wool[1]);S.g.add(Y.heap);}const[x,z]=shL(S,m.fx,m.fz),yw=m.fyaw-S.rot;Y.heap.visible=q.st<8;if(q.st===6)Y.heap.position.set(st[0],0,st[1]-.6),Y.heap.scale.set(2.1,.7,1.7);else Y.heap.position.set(x-Math.sin(yw)*.42,m.fy-S.y+.88,z-Math.cos(yw)*.42),Y.heap.scale.set(1.5,1.1,1.0),Y.heap.rotation.y=yw+Math.PI/2;
        if(q.st===7)for(const[Q,s]of[[SHT[0],-1],[SHT[1],1]]){const sx=-Math.sin(yw),sz=-Math.cos(yw);Q.p.set(x+sx*.36-sz*s*.2,m.fy-S.y+.93,z+sz*.36+sx*s*.2);Q.n.set(sz*s*.7,-.7,-sx*s*.7).normalize();Q.f.set(sx,.05,sz);shOut(S,Q);}if(q.st===7)petPose(w,SHT[1],1,.05,SHT[0],{legs:true});}else if(Y.heap)Y.heap.visible=false;continue;}
    if(Y.heap)Y.heap.visible=false;if(!Y.r){Y.r=shRig(S);Y.cut.array.fill(0);flShorn(Y.r,0);Y.side=q.side;}const r=Y.r,g=r.g;
    if(q.st===1){const[x,z]=shL(S,m.fx,m.fz),yw=m.fyaw-S.rot;g.position.set(x-Math.sin(yw)*.78,Math.max(0,m.fy-S.y),z-Math.cos(yw)*.78);g.rotation.set(0,yw,0);flStand(r,{amp:clamp(m.amp,0,1),ph:m.ph*1.4,nod:.1,ear:.3});continue;}
    if(q.side!==Y.side){Y.side=q.side;Y.a=q.a;Y.v=q.v;}shSit(S.K,q.side,_tq,_tp);_tp.x+=st[0];_tp.z+=st[1];const e=1-Math.exp(-dt*6);if(q.st===5){_tp.set(st[0],0,st[1]-.86-Math.max(0,Y.t-.9)*2.2);_tq.identity();if(_tp.z<S.back-1){g.visible=false;}}else g.visible=true;g.position.lerp(_tp,e);g.quaternion.slerp(_tq,e);const kk=q.wr?1:0;flStand(r,{nod:.12-kk*.3*Math.sin(T*15),ear:.4});if(q.st!==5)shLegs(r,1,kk,T);
    const a0=Y.a,v0=Y.v,c=1-Math.exp(-dt*12);Y.a+=(q.a-Y.a)*c;Y.v+=(q.v-Y.v)*c;if(q.on&&q.st===3){if(shCut(C,Y.cut,a0,v0,Y.a,Y.v,.066)){r.cut.array.set(Y.cut.array);r.cut.needsUpdate=true;}}if(q.all>.45)r.neckW.visible=false;
    const dx=Y.a-a0,dy=Y.v-v0,l=Math.hypot(dx,dy);if(l>.002){Y.dx=dx/l;Y.dy=dy/l;}w.g.position.set(m.fx,m.fy,m.fz);w.g.rotation.y=m.fyaw;
    const cl=q.st===3;if(cl)shClip(S,q.stand,r,C,Y.a,Y.v,_shD.set(Y.dx||0,Y.dy===undefined?1:Y.dy),q.on?0:1,dt);else{shSkin(r,C,.6*q.side,.35,.05,SHT[1].p,SHT[1].n);SHT[1].f.set(0,-.3,-1).normalize();shOut(S,SHT[1]);}shSkin(r,C,q.side*(q.side>0?.42:.35),q.side>0?.93:.2,.045,SHT[0].p,SHT[0].n);SHT[0].f.set(0,-.35,-.9).normalize();shOut(S,SHT[0]);petPose(w,cl?SHGRIP:SHT[1],1,.42,SHT[0],{lean:.80,back:.1});}}

/* ================= Hawthorn Farm ================= */
{const h=HSITES.farm;if(h){const F={...h,rx:h.oz,rz:-h.ox},[x,z]=toWorld(F,-46.8,-.6);
  const RED=0x7a3a2a,RED2=0x642e22,OAK=0x6a5236,BRD=[0x9a7a54,0x8c6d4a,0x6a5236];
  FL_KINDS.sheep.K={mid:[0,.655,.03],lap:.46,sitUp:.34};
  shedAdd({k:'haw',kind:'sheep',K:FL_KINDS.sheep.K,name:'Hawthorn Farm shearing',at:'Hawthorn Farm',title:'HAWTHORN SHEARING',x,z,ox:h.ox,oz:h.oz,first:1,a0:1.05,wood:[0x7a5a3e,0x6e5036,0x4f3a28],back:-2.5,
    stands:[[2.35,-.62],[-.35,-.62]],gate:[4.45,.35],table:[-3.35,.55,1,.9,.86,.92],tdir:1,board:[1.0,1.92,-2.44,1.10],lamps:[[2.4,2.42,-.4],[-.4,2.42,-.4],[-3.2,2.42,.4]],
    heap:[[-4.35,1.32,-1.6],[-4.35,1.32,-1.05],[-4.35,1.32,-2.15],[-4.35,1.56,-1.33],[-4.35,1.56,-1.88],[-4.35,.62,-1.6],[-4.35,.62,-1.05],[-4.35,.62,-2.15]].map(q=>[q[0]+.06,q[1]-.28,q[2],Math.PI/2+.1*q[2],.92]),
    penAt:[[5.7,.5,1.3],[6.0,-1.2,.2],[7.0,1.3,2.2],[7.3,-.2,-1.2],[8.3,.9,.6],[8.2,-1.5,2.8],[6.5,2.0,-.4],[6.9,-2.0,1.0]],outAt:[[2.2,-5.2,.6],[-.6,-5.9,-1.0],[3.6,-6.2,2.0],[1.0,-4.6,-2.4],[-2.2,-4.9,.3],[-3.4,-6.2,1.6],[.4,-6.7,2.8],[-1.6,-6.9,-.4],[3.9,-4.3,-1.6],[-3.9,-4.0,2.5]],
    boss:{name:'Dilys',best:372,at:[.95,2.75,Math.PI+.25],look:{...look(mulberry(3),{kind:'coat',top:0x4a5a3a,leg:0x4a4032,hair:0xc9c4bd,skin:.08,size:.95,phase:1.7}),va:{x:4,y:1,z:128,w:1.04,s:.97}},
      go:['Kettle\'s on when you\'re done. Off you go.','Long strokes. Pretend it\'s asleep.','Mind the third one. She\'s a talker.','They don\'t bite. They just think about it.']},
    says:{top:['Well, I\'ll be. Not a tuft on her.','That\'s a showroom sheep, that is.','Mam would\'ve wept. In a good way.'],good:['Tidy, that. Very tidy.','She\'ll thank you when it warms up.','I\'ve seen worse on professionals.'],fair:['It\'ll grow out.','Bit of a fringe left there. Suits her.','She\'s asked not to be photographed.'],daft:['What do you call that? Modern?','I\'ve seen neater gorse.','She\'s got a wedding Saturday, you know.'],cross:['Steady. She\'s not a carpet.','Slower, love. She can feel you worrying.','Whoa now. Give her a moment.'],last:['That\'s time. Finish the one you\'re on.'],none:['Changed your mind? They\'ll be glad.'],endTop:['You can come again. Here, that\'s yours.','Lovely work. The sheep say so too, only quieter.'],endGood:['Not bad at all. Here\'s your money.','That\'ll do nicely. Tea\'s in the pot.'],endDaft:['Well, they\'re lighter. Here you go.','They\'ll laugh about it one day. Probably.']},
    how:['Dilys says: one hand on the sheep, one on the clippers, and never be in a hurry.','Hold the left mouse button and go the whole length of her in one sweep, then come back a bit higher up. If her ears go flat you\'re rushing.','The spine\'s nearest you and the belly\'s furthest away. When one side\'s bare, {e} turns her round.'],
    first_:['That\'s Dilys\'s shearing shed, at the end of Hawthorn Lane. She\'s always short of hands this time of year, whatever time of year it is.','Have a word with her if you fancy a few minutes\' work. She pays by the fleece.'],
    after(n){const o=shFlock();o.until=W.day*24+W.hour+24;o.n=Math.min(11,Math.max(o.n||0,0)+n);try{localStorage.setItem('lm-flock',JSON.stringify([Date.now(),o.n]));}catch(_){}shFlockShow();},
    solid:[[-4.86,4.86,-2.56,-2.44],[-4.86,-4.74,-2.5,2.5],[4.74,4.86,-2.5,-.55],[4.74,4.86,1.25,2.5],[-4.88,-4.68,2.4,2.6],[-1.62,-1.42,2.4,2.6],[1.62,1.82,2.4,2.6],[4.68,4.88,2.4,2.6],[-4.25,-2.45,-.32,1.42],[-4.74,-3.95,-2.44,-.75],[4.8,9.2,-2.86,-2.74,1],[4.8,9.2,2.74,2.86,1],[9.14,9.26,-2.8,2.8,1],[4.74,4.86,-.55,1.25,1],[-4.8,4.8,-7.66,-7.54,1],[-4.86,-4.74,-7.6,-2.5,1],[4.74,4.86,-7.6,-2.8,1],[-6.1,-5.0,-1.9,.6]],
    build(p,S){const G=(x,z)=>groundH(...shW(S,x,z))-S.y,x0=-4.8,x1=4.8,z0=-2.5,z1=2.5,H=2.62;
      /* boards, worn pale where the work's done */
      for(let k=0;k<40;k++){const a=x0+k*.24,c=[0x67513a,0x5d4933,0x705940][k*7%3];p.box(a+.004,-.55,z0,a+.236,0,z1+.25,c);}for(const[x,z]of S.stands)for(let k=0;k<7;k++)p.box(x-.80,.001,z-1.35+k*.24,x+.80,.012,z-1.35+k*.24+.232,k%2?0x7d654a:0x745d43);
      for(const x of[-4.78,-1.52,1.72,4.78]){p.box(x-.09,-.6,z1-.09,x+.09,H,z1+.09,OAK);p.box(x-.09,-.6,z0-.06,x+.09,H,z0+.10,OAK);if(Math.abs(x)<4)for(const s of[-1,1])p.tube([x+s*.08,H-.62,z1],[x+s*.62,H-.02,z1],.045,.045,5,OAK);}p.box(x0-.1,H-.02,z1-.10,x1+.1,H+.20,z1+.10,OAK,true);
      /* the back wall, with a way out behind each stand, and the ends */
      const plank=(a,b,y0,y1,z,f)=>{for(let x=a;x<b-.01;x+=.2)p.box(x,y0,z-.03-.006*(Math.round(x*5)&1),Math.min(b,x+.2),y1,z+.03+.006*(Math.round(x*5)&1),(Math.round(x*5)*5)%3?RED:RED2,true);};let a=x0;for(const[x]of[...S.stands].sort((q,r)=>q[0]-r[0])){plank(a,x-.5,-.5,H+.2,z0);plank(x-.5,x+.5,1.16,H+.2,z0);p.box(x-.58,0,z0-.05,x-.49,1.2,z0+.06,OAK);p.box(x+.49,0,z0-.05,x+.58,1.2,z0+.06,OAK);p.box(x-.58,1.13,z0-.05,x+.58,1.22,z0+.06,OAK,true);a=x+.5;}plank(a,x1,-.5,H+.2,z0);
      for(let z=z0;z<z1-.01;z+=.2){p.box(x0-.03-.006*(Math.round(z*5)&1),-.5,z,x0+.03+.006*(Math.round(z*5)&1),H,z+.2,(Math.round(z*5)*7)%3?RED:RED2,true);if(z<-.6||z>1.2)p.box(x1-.03,-.5,z+.004,x1+.03,1.25,z+.196,(Math.round(z*5)*7)%3?RED:RED2,true);}p.box(x1-.05,1.22,z0,x1+.05,1.30,-.55,OAK,true);p.box(x1-.05,1.22,1.25,x1+.05,1.30,z1,OAK,true);
      gable(p,x0-.05,z0-.05,x1+.05,z1+.05,H+.16,1.15,new THREE.Color(0x6a6f72),new THREE.Color(RED),.2,0,.55);for(let k=0;k<33;k++){const x=x0-.3+k*.3125,o=.55,e=1.15*o/2.55;for(const s of[-1,1]){const A=[x,H+.175-e,s*(2.55+o)],B=[x,H+1.325,0];p.tube(A,B,.018,.018,4,0x7b8083);}}
      {const y=H+.12,t=H+1.24;p.quad([x0,y,z0],[x1,y,z0],[x1,t,0],[x0,t,0],0x54483a);p.quad([x0,t,0],[x1,t,0],[x1,y,z1],[x0,y,z1],0x54483a);for(const x of[-4.7,-1.52,1.72,4.7]){p.box(x-.06,H+.02,z0,x+.06,H+.16,z1,OAK,true);p.tube([x,H+.1,0],[x,t,0],.05,.05,5,OAK);}p.box(x0,t-.12,-.06,x1,t,.06,OAK,true);}
      /* overhead: a shaft along the back, a belt wheel, and a box over each stand */
      p.tube([-1.4,2.30,-1.24],[4.5,2.30,-1.24],.026,.026,10,0x9aa0a4,true);p.geo(new THREE.CylinderGeometry(.24,.24,.06,26),0x3a3d42,new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(4.25,2.30,-1.24));p.box(3.75,2.02,-1.44,4.08,2.30,-1.06,0x3f6a52,true);for(const x of[-1.35,1.05,3.55])p.box(x-.03,2.28,-1.28,x+.03,H+.1,-1.20,0x55585c,true);
      for(const[x,z]of S.stands){p.box(x+.40,2.17,z-.74,x+.64,2.42,z-.50,0x3f6a52,true);p.tube([x+.52,2.10,z-.62],[x+.52,2.18,z-.62],.045,.055,10,0xb0b4b8);p.box(x+.44,1.80,z0+.03,x+.56,1.84,z0+.10,0x3a3d42,true);p.tube([x+.62,1.95,z-.62],[x+.62,2.18,z-.62],.004,.004,3,0xe8e2d0);p.geo(new THREE.SphereGeometry(.018,8,6),0xb03a2a,new THREE.Matrix4().setPosition(x+.62,1.94,z-.62));}
      /* a tidy of oil can, combs and brush on a shelf between the ways out */
      p.box(.45,1.18,z0+.03,1.55,1.21,z0+.24,0x8a6a48,true);p.tube([.62,1.21,z0+.13],[.62,1.33,z0+.13],.045,.040,12,0xb03a2a,true);p.tube([.62,1.33,z0+.13],[.70,1.44,z0+.13],.010,.004,6,0xb0b4b8);for(let k=0;k<3;k++)p.box(.80+k*.12,1.21,z0+.08,.89+k*.12,1.235,z0+.18,[0xb9bec4,0x2f6a9a,0xb9bec4][k],true);p.tube([1.28,1.24,z0+.13],[1.48,1.24,z0+.13],.020,.028,8,0xa87444,true);p.tube([1.36,1.21,z0+.13],[1.46,1.21,z0+.13],.03,.03,6,0xe8dcc0,true);
      /* the wool table: slats, so the bits fall through */
      const T=S.table,W2=.86,D2=.80;for(let k=0;k<17;k++){const z=T[1]-D2+k*(2*D2/16);p.tube([T[0]-W2,T[4],z],[T[0]+W2,T[4],z],.021,.021,7,k%2?0xb89a6e:0xa88a60,true);}for(const s of[-1,1]){p.box(T[0]+s*W2-.03,T[4]-.10,T[1]-D2-.05,T[0]+s*W2+.03,T[4]+.012,T[1]+D2+.05,0x7a5a3e,true);for(const e of[-1,1])p.box(T[0]+s*(W2-.04)-.04,0,T[1]+e*(D2-.04)-.04,T[0]+s*(W2-.04)+.04,T[4]-.02,T[1]+e*(D2-.04)+.04,0x7a5a3e);}p.box(T[0]-W2,.28,T[1]-.03,T[0]+W2,.34,T[1]+.03,0x7a5a3e,true);for(let k=0;k<9;k++)p.geo(new THREE.SphereGeometry(.05,7,5),0xe6dfcc,new THREE.Matrix4().makeScale(1,.35,1).setPosition(T[0]-.6+.15*k,.012,T[1]+.5*Math.sin(k*2.3)));
      /* shelves for the rolled ones */
      for(const y of[.30,1.0]){p.box(-4.74,y-.04,-2.42,-3.98,y,-.78,0x8a6a48,true);}for(const z of[-2.38,-.82])for(const x of[-4.68,-4.02])p.box(x-.035,0,z-.035,x+.035,1.55,z+.035,0x6a5236);
      /* wool bags: one hung open in its frame, two sewn up outside */
      const bag=(x,y,z,h,r,c)=>{const n=16,R=[[0,.70],[.06,.92],[.3,1.04],[.6,1.0],[.86,.94],[1,.80]];for(let j=1;j<R.length;j++)for(let i=0;i<n;i++){const q=(i_,k)=>{const a=i_/n*6.2832,w=r*R[k][1]*(1+.05*Math.sin(a*5+k*2)+.04*Math.sin(a*2+k));return[x+Math.cos(a)*w,y+h*R[k][0],z+Math.sin(a)*w];};p.quad(q(i+1,j-1),q(i,j-1),q(i,j),q(i+1,j),new THREE.Color(c).multiplyScalar(.90+.12*Math.sin(i*1.7+j)));}};
      bag(-2.45,.10,-1.75,1.16,.36,0xd6c8a4);for(const s of[-1,1])for(const e of[-1,1])p.tube([-2.45+s*.43,0,-1.75+e*.43],[-2.45+s*.43,1.42,-1.75+e*.43],.022,.022,6,0x8a8f94);for(const s of[-1,1]){p.tube([-2.45+s*.43,1.40,-2.18],[-2.45+s*.43,1.40,-1.32],.02,.02,6,0x8a8f94);p.tube([-2.88,1.40,-1.75+s*.43],[-2.02,1.40,-1.75+s*.43],.02,.02,6,0x8a8f94);}for(let k=0;k<7;k++)p.geo(new THREE.SphereGeometry(.15,9,7),new THREE.Color(.86,.82,.72),new THREE.Matrix4().setPosition(-2.45+.17*Math.cos(k*.9)*(k?1:0),1.16+.03*(k%3),-1.75+.17*Math.sin(k*.9)*(k?1:0)));
      for(const[x,z,q]of[[-5.55,-1.4,.0],[-5.5,-.4,.3],[-5.6,.2,.6]]){const y=G(x,z);bag(x,y-.02,z,1.02+q*.2,.42,0xd0c29e);p.geo(new THREE.SphereGeometry(.31,12,6),0xd0c29e,new THREE.Matrix4().makeScale(1,.34,1).setPosition(x,y+.98+q*.2,z));for(const s of[-1,1])p.geo(new THREE.SphereGeometry(.09,8,6),0xc6b890,new THREE.Matrix4().makeScale(1,.7,.6).setPosition(x+s*.27,y+1.04+q*.2,z));}
      /* hurdles round both pens */
      const hurdle=(ax,az,bx,bz,gate)=>{const l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(l/1.9));for(let i=0;i<n;i++){const q=t=>{const x=lerp(ax,bx,t),z=lerp(az,bz,t);return[x,G(x,z),z];},A=q((i+.02)/n),B=q((i+.98)/n);for(const h of[.22,.42,.64,.90])p.tube([A[0],A[1]+h,A[2]],[B[0],B[1]+h,B[2]],.022,.022,6,0xa39a88);for(const Q of[A,B])p.tube([Q[0],Q[1]-.25,Q[2]],[Q[0],Q[1]+1.0,Q[2]],.030,.027,7,0x8d8472,true);p.tube([A[0],A[1]+.22,A[2]],[B[0],B[1]+.90,B[2]],.018,.018,5,0xa39a88);}};
      hurdle(4.85,2.8,9.2,2.8);hurdle(9.2,2.8,9.2,-2.8);hurdle(9.2,-2.8,4.85,-2.8);hurdle(4.80,1.22,4.80,-.52);hurdle(4.80,-2.8,4.80,-7.6);hurdle(4.8,-7.6,-4.8,-7.6);hurdle(-4.8,-7.6,-4.8,-2.6);
      /* straw in the pen, a trough, a bucket, a broom, and two mugs on a barrel by the post */
      for(let k=0;k<150;k++){const x=5.0+(k*.6180%1)*4.0,z=-2.6+(k*.7549%1)*5.2,a=k*2.4,y=G(x,z)+.012;p.tube([x,y,z],[x+Math.cos(a)*.17,y+.012,z+Math.sin(a)*.17],.006,.005,3,k%3?0xd8b862:0xc4a24e);}{const x=8.4,z=2.45,y=G(x,z);p.box(x-.6,y,z-.16,x+.6,y+.24,z+.16,0x8f8a7c);p.box(x-.54,y+.20,z-.11,x+.54,y+.215,z+.11,0x5a7f8c,true);}
      p.tube([4.35,0,1.95],[4.35,.30,1.95],.14,.17,14,0x9aa0a4);p.tube([4.35,.24,1.95],[4.35,.245,1.95],.155,.155,14,0x4f6f7a,true);p.tube([-1.95,0,2.2],[-1.62,1.45,2.36],.016,.016,6,0xb08a5a);p.box(-2.12,0,2.08,-1.78,.09,2.26,0x7a4a2a,true);
      p.tube([2.55,-.12,2.85],[2.55,.30,2.85],.24,.29,16,0x7a5236);p.tube([2.55,.30,2.85],[2.55,.72,2.85],.29,.24,16,0x7a5236,true);for(const y of[.10,.52])p.tube([2.55,y,2.85],[2.55,y+.04,2.85],.292,.292,16,0x3a3d42);for(const[x,z,c]of[[2.46,2.80,0x8a2a22],[2.65,2.92,0xe6dcc6]]){p.tube([x,.72,z],[x,.81,z],.036,.040,12,c);p.tube([x,.795,z],[x,.80,z],.036,.036,10,0x4a2c18,true);p.tube([x+.038,.75,z],[x+.062,.77,z],.006,.006,5,c);p.tube([x+.062,.77,z],[x+.038,.79,z],.006,.006,5,c);}
      for(const[x,y,z]of S.lamps){p.tube([x,y+.10,z],[x,H+1.0,z],.006,.006,4,0x2a2c30);p.tube([x,y+.02,z],[x,y+.13,z],.15,.05,14,0x35584a);}
      p.box(S.board[0]-.60,S.board[1]-.46,z0+.03,S.board[0]+.60,S.board[1]+.46,z0+.055,0x6a5236,true);}});
  /* the sign, seen from the end of the lane */
  {const S=SHEDS[0],s=signBoard('SHEARING','#ffe2a0','#5a2a20',2.3,.52,0,[]);s.position.set(0,2.36,3.09);s.scale.setScalar(1);S.g.add(s);}}}
/* the farm's own flock: however many you did today are bald till this time tomorrow */
const _shF={n:0,until:0};let _shFd=false;function shFlock(){if(!_shFd){_shFd=true;try{const o=JSON.parse(localStorage.getItem('lm-flock')||'null');/* a game day is sixteen minutes */if(Array.isArray(o)&&o[1]>0&&Date.now()-o[0]<96e4){_shF.n=clamp(Math.round(o[1]),0,11);_shF.until=W.day*24+W.hour+24*(1-(Date.now()-o[0])/96e4);}}catch(_){}}return _shF;}
function shFlockShow(){const L=HERDS.get('farm');if(!L||!L.sheep||!L.sheep.im)return;const l=L.sheep,o=shFlock();if(!l.im2){l.im2=new THREE.InstancedMesh(shLoBare(),sheepMat,l.length);l.im2.frustumCulled=false;l.im2.castShadow=true;l.im.parent.add(l.im2);l.shorn=new Map();}for(const s of[0,1])if(USTAND[s]&&USTAND[s].l===l&&!USTAND[s].act)standOff(s);l.shorn.clear();for(let i=0;i<Math.min(o.n,l.length);i++)l.shorn.set(i,1);for(let i=0;i<l.length;i++)herdShow(l,i,!(USTAND.some(U=>U&&U.l===l&&U.i===i)));}
let _shFt=3;setInterval(()=>{if(!started||!SHEDS.length)return;const o=shFlock();if(o.n&&!o.up){o.up=1;shFlockShow();}if(o.n&&W.day*24+W.hour>o.until){o.n=0;o.up=0;try{localStorage.removeItem('lm-flock');}catch(_){}shFlockShow();}},4000);
/* a floor to stand on */
function shedFloor(x,z){for(const S of SHEDS){if(Math.abs(x-S.x)>8||Math.abs(z-S.z)>8)continue;const[a,b]=toLocal(S,x,z);if(Math.abs(a)<4.9&&b>-2.55&&b<2.85)return S.y;}return null;}
{const d0=deckAt;deckAt=(x,z,y)=>{const h=shedFloor(x,z);return h!==null?h:d0?d0(x,z,y):null;};}
/* on the map */
PLK.shear={name:'Shearing sheds',near:'Shearing',col:'#efe6d0',fg:'#4a3626',pri:3.4};
PLG.shear={f:'M6.200 9.200a3 3 0 0 1 3-3.400a3.200 3.200 0 0 1 5.600-.2a3 3 0 0 1 3.600 3.200a2.900 2.900 0 0 1-.6 5.400H8.400a3 3 0 0 1-2.200-5zM3.200 10.200a2 2 0 0 1 3.600-1v4.200a2 2 0 0 1-3.600-1z',s:'M9.400 14v5M15.600 14v5'};
NEAR_ORDER.splice(NEAR_ORDER.indexOf('harbour'),0,'shear');
function shearPlaces(add,way){for(const S of SHEDS){const[x,z]=toWorld(S,1,4.5);add('shear',S.name,S.x,S.z,way(S.name,'shear',x,z,S.y));}}
