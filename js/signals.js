/* ---------- traffic lights ----------
   At the busier town crossroads. Every set runs off the shared clock, so you and your mate see the same
   colours. Two groups of arms take turns: green, amber, red, then the red and amber together before green. */
const SIGS=[],SIG_CYC=46;
{
  for(const n of GNODES){if(n.mw)continue;const arms=[];let bad=false;for(const e of new Set(n.out)){const c=e.r.cls;if(!['street','a','dual','b','ring'].includes(c)){bad=true;break;}
      if(e.a===n)arms.push({e,dir:-1});if(e.b===n)arms.push({e,dir:1});}   /* dir: which way along the road leads to the node */
    if(bad||arms.length<4||arms.some(a=>a.e.len<34))continue;const p=placeOf(n.x,n.z),u=Math.hypot(n.x-p.x,n.z-p.z)/p.R;if(u>1)continue;
    const main=arms.some(a=>a.e.r.cls!=='street');if(!main&&!(p.type==='city'&&u<.62&&((Math.round((n.x-p.x)/200)+Math.round((n.z-p.z)/200))&1)===0))continue;
    if(SIGS.some(s=>Math.hypot(s.n.x-n.x,s.n.z-n.z)<90))continue;
    const half=Math.max(...arms.map(a=>a.e.r.half));let a0=null;
    for(const a of arms){a.stop=half+4.6;const s=a.dir>0?a.e.s1-a.stop:a.e.s0+a.stop,q=roadPointAt(a.e.r,s);a.tx=q.tx*a.dir;a.tz=q.tz*a.dir;a.x=q.x;a.z=q.z;a.y=q.y;const g=Math.atan2(a.tx,a.tz);if(a0===null)a0=g;a.grp=Math.abs(Math.sin(g-a0))>.7?1:0;}
    const S={n,arms,off:hash2(Math.round(n.x),Math.round(n.z))*SIG_CYC};SIGS.push(S);n.sig=S;for(const a of arms)a.S=S;}
}
/* 0 red, 1 red and amber, 2 green, 3 amber */
function sigPhase(S,g){let t=(TT()+S.off+(g?SIG_CYC/2:0))%SIG_CYC;return t<18?2:t<21?3:t<SIG_CYC-1.6?0:1;}
const armOf=(S,e,dir)=>S.arms.find(a=>a.e===e&&a.dir===dir);
{
  /* posts with a head at the stop line on the left, and another across the junction */
  const P_=[];for(const S of SIGS)for(const a of S.arms){const h=a.e.r.half+.75,yaw=Math.atan2(-a.tx,-a.tz);
    /* where two roads meet at a sharp angle that spot can be in the middle of the other one: then a bit further out, or not at all */
    const put=(x,z,sx,sz,y)=>{for(let q=0;q<13;q++){const X=x+sx*(h+q*.5),Z=z+sz*(h+q*.5),r=!onOtherRoad(X,Z,y);if(r){P_.push({a,x:X,z:Z,y:y+.14,yaw});return;}}};
    put(a.x,a.z,a.tz,-a.tx,a.y);const f=a.stop*2-1.6;put(a.x+a.tx*f,a.z+a.tz*f,-a.tz,a.tx,S.n.y);}
  const g=new GB();g.tube([0,0,0],[0,2.3,0],.055,.055,8,0x55585c);g.box(-.17,2.2,-.12,.17,3.22,.10,0x15161a,true);g.box(-.23,2.14,-.125,.23,3.28,-.10,0x0c0d10,true);for(let k=0;k<3;k++)g.tube([0,2.42+k*.3,.10],[0,2.42+k*.3,.24],.125,.125,12,0x15161a);
  const o=new THREE.Object3D(),post=new THREE.InstancedMesh(g.build(),furnMat,Math.max(1,P_.length));post.frustumCulled=false;post.castShadow=true;
  const lg=new THREE.CircleGeometry(.115,14),lamp=new THREE.InstancedMesh(lg,new THREE.MeshBasicMaterial({color:0xffffff}),Math.max(1,P_.length*3));lamp.frustumCulled=false;
  P_.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.yaw,0);o.updateMatrix();post.setMatrixAt(i,o.matrix);for(let k=0;k<3;k++)lamp.setMatrixAt(i*3+k,o.matrix.clone().multiply(new THREE.Matrix4().makeTranslation(0,2.42+k*.3,.13)));addCirc(p.x,p.z,.12);});
  const C=[[0x22e06a,0x0b2a17],[0xffb028,0x33230a],[0xff3a2a,0x350d0a]].map(q=>q.map(c=>new THREE.Color(c)));
  for(let i=0;i<P_.length*3;i++)lamp.setColorAt(i,C[0][1]);scene.add(post,lamp);
  /* only the ones within a mile, or every set of lights in every country is drawn all the time */
  let last='',N_=P_,ax=1e9,az=1e9;const pm=post.instanceMatrix.array.slice(),lm=lamp.instanceMatrix.array.slice();
  const near=()=>{const x=bodyX(),z=bodyZ();if(Math.hypot(x-ax,z-az)<150)return;ax=x;az=z;last='';N_=[];let far=0;const O=P_.map((p,i)=>[Math.hypot(p.x-x,p.z-z),p,i]).filter(q=>q[0]<1750).sort((a,b)=>a[0]-b[0]);O.forEach(([d,p,i])=>{if(d<600)far++;const n=N_.length;post.instanceMatrix.array.set(pm.subarray(i*16,i*16+16),n*16);lamp.instanceMatrix.array.set(lm.subarray(i*48,i*48+48),n*48);N_.push(p);});
    post.count=far;/* the post's a thread from further off than that; the light isn't */lamp.count=N_.length*3;post.visible=far>0;lamp.visible=N_.length>0;post.instanceMatrix.needsUpdate=lamp.instanceMatrix.needsUpdate=true;};
  SIGS.paint=()=>{near();const k=SIGS.map(S=>sigPhase(S,0)+''+sigPhase(S,1)).join('');if(k===last)return;last=k;N_.forEach((p,i)=>{const h=sigPhase(p.a.S,p.a.grp),on=[h===2,h===3||h===1,h<2];for(let q=0;q<3;q++)lamp.setColorAt(i*3+q,C[q][on[q]?0:1]);});lamp.instanceColor.needsUpdate=true;};
  /* solid white stop lines on your side of the road */
  const l=new GB(),W=new THREE.Color(.88,.88,.85);for(const S of SIGS)for(const a of S.arms){const at=(f,s)=>[a.x+a.tx*f+a.tz*s,a.y+.055,a.z+a.tz*f-a.tx*s],h=a.e.r.half-.4;l.quad(at(-.35,.1),at(-.35,h),at(0,h),at(0,.1),W);l.quad(at(-.35,h),at(-.35,.1),at(0,.1),at(0,h),W);}
  const m=new THREE.Mesh(l.build(),new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-40}));m.frustumCulled=false;scene.add(m);
}
/* the set of lights you're riding up to: {S, a, d} with d metres to the stop line (negative once over it) */
function sigAhead(x,z,yaw){const fx=-Math.sin(yaw),fz=-Math.cos(yaw);for(const S of SIGS){if(Math.abs(S.n.x-x)>60||Math.abs(S.n.z-z)>60)continue;
    for(const a of S.arms){if(a.tx*fx+a.tz*fz<.75)continue;const dx=a.x-x,dz=a.z-z,d=dx*a.tx+dz*a.tz,l=Math.abs(-dx*a.tz+dz*a.tx);if(d>-9&&d<45&&l<a.e.r.half+4)return{S,a,d};}}return null;}
