/* ---------- Bruno, properly ----------
   He was put together from the same bits as the cows, and looked it. He's one of js/husky.js's dogs now: a St Bernard, with a barrel. Where he is and what he's up to is still alpwild.js (off duty) and mtrescue.js (on it);
   this looks at that and moves the dog. BRUNO.im is only there to say whether he's about: it isn't drawn any more */
DOGBUILD.bernard={size:1.26,leg:.96,body:1.06,girth:1.24,ruff:1.20,nose:.84,ear:0,fur:.030,tail:'sabre',bush:1.2};
DOGCOATS.bernard={top:[.40,.165,.065],mid:[.52,.25,.11],low:[.83,.81,.77],mask:.8,blaze:1,collar:1};
const BRD={d:new Dog({breed:'bernard',coat:'bernard',eyes:'dark',seed:3}),k:null,m:new THREE.Matrix4(),v:new THREE.Vector3(),v2:new THREE.Vector3()};
BRUNO.im.material=BRUNO.im.material.clone();BRUNO.im.material.visible=false;BRUNO.im.castShadow=false;
/* a red collar, and the barrel on it: hot chocolate */
function brBarrel(){const p=new GB(),R=0xb0261c,W=0x8a5a30,D=0x3a2a1e;const n=18,rx=.142,rz=.156;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;p.tube([Math.sin(a)*rx,.0,Math.cos(a)*rz],[Math.sin(b)*rx,.0,Math.cos(b)*rz],.017,.017,6,R);}
  const y=-.105,z=-.185;for(const[a,b,r,q]of[[-.075,-.03,.044,.056],[-.03,.03,.056,.056],[.03,.075,.056,.044]])p.tube([a,y,z],[b,y,z],r,q,14,W,true);for(const x of[-.052,.052])p.tube([x-.007,y,z],[x+.007,y,z],.054,.054,14,D,true);p.tube([0,y+.05,z],[0,y+.075,z+.008],.012,.012,6,D);p.tube([0,y,z-.05],[0,y,z-.068],.010,.012,7,D,true);const m=new THREE.Mesh(p.build(),furnMat);m.matrixAutoUpdate=false;m.castShadow=true;return m;}
function brunoTick(dt){const b=BRUNO,d=BRD.d,on=b.im.visible&&b.y!==undefined,e=camera.matrixWorld.elements,far=on?Math.hypot(b.x-e[12],b.z-e[14]):1e9;if(!d.show(on?far:1e9))return;
  if(!BRD.k){BRD.k=brBarrel();d.g.add(BRD.k);}
  const S=typeof mrShift==='function'&&mrShift(),C=S&&MR.C,sled=C&&C.st===3,lift=!sled&&S&&b.v===0&&b.y>surfaceH(b.x,b.z,b.y)+1,pat=b.pat>0,nose=S&&MR.scent&&b.v>.2;
  d.at(b.x,b.y,b.z,b.yaw);d.pitch=b.pi||0;d.run(b.v<.12?0:b.v);let pose='stand';if(b.v<.12){BRD.t=(BRD.t||0)+dt;pose=sled||b.bed?'lie':lift||pat?'sit':C&&C.st>0&&C.st<3?'sit':BRD.t>14?'lie':BRD.t>3.5?'sit':'stand';}else{BRD.t=0;if(nose&&b.v<6)pose='sniff';}
  d.want(pose,pose==='lie'?2.6:5);d.wag=pat?1:b.v>.12?.35:lift||sled?.25:.45;d.pant=pat?.7:b.v>3?.8:.25;d.lookP=pat?.25:0;d.lookY=pat||b.v>.12?0:Math.sin(FX.time.value*.5)*.35;d.bend=0;d.jaw=0;d.tick(dt||1e-4);
  /* the collar goes where his neck goes */const k=BRD.k,J=d.S.J;k.matrix.copy(d.b.neck.matrixWorld);BRD.m.makeRotationX(.62).setPosition(0,(J.head[1]-J.neck[1])*.30+.005,(J.head[2]-J.neck[2])*.30);k.matrix.multiply(BRD.m);k.matrixWorldNeedsUpdate=true;}
{const f=updateBruno;updateBruno=function(dt,...a){BRUNO.pi=0;f(dt,...a);brunoTick(dt);};const g=mrBr;mrBr=function(b,amp,gz,turn,pitch){b.pi=pitch||0;g(b,amp,gz,turn,pitch);};}
/* out of the country altogether, nobody calls the above */
{const f=updateAlps;updateAlps=function(dt,live){if(bodyZ()>=NV_Z+400&&BRD.d.g.visible)BRD.d.show(1e9);f(dt,live);};}
{const o=PETS.find(o=>o.name==='Bruno');if(o){o.touch=(b,T,u)=>{const d=BRD.d;if(!d.g.visible)return false;BRD.v.setFromMatrixPosition(d.b.neck.matrixWorld).applyMatrix4(d.g.matrix);BRD.v2.setFromMatrixPosition(d.b.spine.matrixWorld).applyMatrix4(d.g.matrix);T.p.lerpVectors(BRD.v,BRD.v2,.10+u*.8);T.p.y+=.125*d.size*d.B.girth+.01;T.n.set(0,1,0);T.f=null;return true;};o.react=b=>{b.pat=Math.max(b.pat,.3);};o.done=b=>{b.pat=.2;};}}
