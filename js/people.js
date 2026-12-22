/* ---------- people, made here ----------
   A few body types, stamped out many times. Each vertex knows which limb it belongs to and the
   shader swings the limbs, so a street full of walkers is a handful of draw calls.
   iMisc = skin tone, walk phase, stride (0 standing), pose (0 arms swing, 1 holding something up,
   2 waving, 3 hands at a counter, 10 sitting, 11 sitting with a phone) */
const PPL_VERT=`attribute vec2 aP;attribute vec3 iTop,iLeg,iHair;attribute vec4 iMisc;varying vec3 vPC;varying float vAcc;
void rx(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p+=o;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
void pose(inout vec3 p,inout vec3 n){float A=iMisc.z,f=iMisc.y,po=iMisc.w,l=aP.x;float sit=step(9.5,po);if(sit>.5)po-=10.;
#ifdef DOG
  if(l>4.5){float bk=step(6.5,l),sd=mod(l,2.)>.5?1.:-1.;rx(p,n,vec3(0.,.34,bk>.5?.2:-.2),A*.7*sin(f*1.7+(bk>.5?3.14:0.)+(sd>0.?0.:3.14)));}
  else if(l>3.5)p.x+=sin(uTime*9.+f)*.10*max(p.y-.4,0.)*4.;
#else
  float w=sin(f),br=sin(uTime*1.3+f)*.012*(1.-A);
  if(l>.5&&l<4.5){float sd=l<2.5?-1.:1.;float sh=-sd*w*.52*A+br,el=.16+.28*A;
    if(sit>.5){sh=.62;el=.85;if(po>.5&&po<1.2&&sd>0.){sh=.75;el=1.55;}if(po>1.2){sh=1.22;el=.22;if(po<1.8&&sd<0.){sh=2.7;el=.3+.3*sin(uTime*9.);}}}
    else if(po>.5&&po<1.5&&sd>0.){sh=.42;el=1.75;}
    else if(po>1.5&&po<2.5&&sd>0.){sh=2.45;el=.35+.35*sin(uTime*9.);}
    else if(po>2.5){sh=.38+.10*sin(uTime*1.7+f+sd);el=.92+.12*sin(uTime*2.3+f*2.+sd);}
    if(mod(l,2.)<.5)rx(p,n,vec3(sd*.200,1.13,0.),el);rx(p,n,vec3(sd*.190,1.385,0.),sh);p.x+=sd*.02*(1.-sit);}
  else if(l>4.5){float sd=l<6.5?-1.:1.;float hp=sd*w*.50*A,kn=-A*.95*max(0.,sd*cos(f));if(sit>.5){hp=po>1.2?1.2:1.5;kn=po>1.2?-1.55:-1.45;}
    if(mod(l,2.)<.5)rx(p,n,vec3(sd*.09,.50,0.),kn);rx(p,n,vec3(sd*.09,.92,0.),hp);
    if(sit>.5&&po>1.2)p.x+=sd*.14*smoothstep(0.,.30,-p.z);}   /* knees out round the tank */
  else{p.z-=(p.y-.9)*(.03*A+br);if(l<.5&&aP.y<.5||aP.y>2.5&&aP.y<3.5&&p.y>1.5){float t=.35*sin(uTime*.45+f*3.)*(1.-A);float c=cos(t),s=sin(t);p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c);n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c);}}
  if(l<.5&&aP.y>.5&&p.y<.9){float k=smoothstep(.9,.5,p.y);p.z*=1.+(A*.75+sit*1.4)*k;if(sit>.5)p.y+=.28*k;}
  if(sit>.5&&po>1.2&&l<4.5)rx(p,n,vec3(0.,.92,0.),-.24);
  p.y+=.022*A*abs(cos(f))-.355*sit;
#endif
}
vec3 skinTone(float t){return t<.34?mix(vec3(.93,.74,.62),vec3(.86,.63,.49),t*3.):t<.67?mix(vec3(.80,.56,.40),vec3(.62,.41,.28),(t-.34)*3.):mix(vec3(.50,.33,.23),vec3(.33,.21,.15),(t-.67)*3.);}
`;
const PPL_MAIN=`{vec3 nn=objectNormal;pose(transformed,nn);vNormal=normalize(normalMatrix*mat3(instanceMatrix)*nn);float c=aP.y;vPC=c<.5?skinTone(iMisc.x):c<1.5?iTop:c<2.5?iLeg:c<3.5?iHair:c<4.5?vec3(.10,.09,.09):c<5.5?vec3(.05):c<6.5?vec3(.88,.86,.82):c<7.5?iTop*.62:skinTone(iMisc.x)*vec3(.74,.52,.50);}`;
function peopleMat(indoor,dog){return worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0}),{key:'ppl'+(indoor?'I':'')+(dog?'D':''),defs:dog?'#define DOG\n':'',vert:PPL_VERT,vertMain:PPL_MAIN,noFlip:true,
  frag:'varying vec3 vPC;varying float vAcc;',beam:!indoor,
  /* normals come from the posed surface itself, softened by the model's own */
  color:`{vec3 fn=normalize(cross(dFdx(vWP),dFdy(vWP)));diffuseColor.rgb=vPC*(.93+.12*vn(vWP.xz*30.+vWP.y*40.));${indoor?'gIn=vPC*(.56+.40*clamp(fn.y*.6+.4,0.,1.)+.12*fn.x);diffuseColor.rgb*=.12;':''}}`,
  emissive:indoor?'totalEmissiveRadiance+=gIn;':'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.78,.5)*uNight*.16;',
  ...(indoor?{frag:'varying vec3 vPC;varying float vAcc;vec3 gIn;'}:{})});}
const pplMat=peopleMat(false,false),pplInMat=peopleMat(true,false),dogMat=peopleMat(false,true);

class Body extends GB{
  constructor(){super();this.a=[];this.part=0;this.hue=0;}
  v(x,y,z,nx,ny,nz){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.a.push(this.part,this.hue);return this.k++;}
  s(part,hue){this.part=part;this.hue=hue;return this;}
  /* stacked ellipses: [y, half width, half depth, z offset, x offset] */
  loft(rows,seg,capTop,capBot){const k0=this.k;rows.forEach(([y,rx,rz,oz,ox],i)=>{const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)],sl=(a[1]-b[1])/((b[0]-a[0])||1);
      for(let q=0;q<=seg;q++){const t=q/seg*Math.PI*2,c=Math.cos(t),s=Math.sin(t);let nx=c/Math.max(rx,.01),nz=s/Math.max(rz,.01);const l=Math.hypot(nx,nz);nx/=l;nz/=l;const m=Math.hypot(1,sl);this.v((ox||0)+c*rx,y,(oz||0)+s*rz,nx/m,sl/m,nz/m);
        if(i&&q){const e=k0+i*(seg+1)+q;this.i.push(e-1-seg-1,e-1,e-seg-1,e-seg-1,e-1,e);}}});
    for(const[on,r,u]of[[capTop,rows[rows.length-1],1],[capBot,rows[0],-1]])if(on){const c=this.v(r[4]||0,r[0]+u*.004,r[3]||0,0,u,0);for(let q=0;q<=seg;q++){const t=q/seg*Math.PI*2;this.v((r[4]||0)+Math.cos(t)*r[1],r[0],(r[3]||0)+Math.sin(t)*r[2],0,u,0);if(q)u>0?this.i.push(c,c+q+1,c+q):this.i.push(c,c+q,c+q+1);}}}
  ball(x,y,z,rx,ry,rz,seg,t0,t1){const g=new THREE.SphereGeometry(1,seg||10,Math.round((seg||10)*.7),0,Math.PI*2,t0||0,t1||Math.PI),P=g.attributes.position,k=this.k;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i);this.v(x+X*rx,y+Y*ry,z+Z*rz,X,Y,Z);}for(let i=0;i<g.index.count;i++)this.i.push(k+g.index.getX(i));}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(this.a,2));g.setIndex(this.i);return g;}
}
function bodyGeo(kind){
  const b=new Body(),rider=kind==='rider',coat=kind==='coat',hood=kind==='hood',apron=kind==='staff';
  /* legs */
  for(const s of[-1,1]){const o=s<0?5:7;b.s(o,2).loft([[.49,.062,.068,0,s*.09],[.70,.078,.085,0,s*.092],[.90,.086,.098,0,s*.086]],8);b.s(o+1,2).loft([[.09,.052,.058,.005,s*.09],[.30,.060,.068,.008,s*.09],[.51,.063,.068,0,s*.09]],8);
    b.s(o+1,2).ball(s*.09,.50,0,.067,.067,.071,8);b.s(o+1,4).loft([[0,.052,.135,-.045,s*.09],[.045,.052,.135,-.045,s*.09],[.10,.050,.075,-.005,s*.09]],8,true,true);}
  /* trunk */
  if(coat){b.s(0,1).loft([[.52,.215,.165],[.70,.200,.155],[.95,.175,.135],[1.08,.160,.120],[1.26,.188,.128],[1.36,.180,.118],[1.42,.145,.10],[1.475,.080,.075]],12,true,true);b.s(0,7).loft([[1.02,.170,.130],[1.06,.168,.128]],12);}
  else{b.s(0,1).loft([[.86,.176,.128],[.98,.164,.122],[1.12,.164,.122],[1.26,.186,.128],[1.36,.178,.116],[1.42,.143,.10],[1.475,.078,.072]],12,true,true);if(!hood)b.s(0,5).loft([[.90,.177,.130],[.935,.174,.128]],12);}
  if(apron){b.s(0,2).loft([[.55,.18,.135,-.012],[.95,.170,.130,-.012],[1.24,.13,.137,-.006]],12);}
  if(hood){b.s(0,7).loft([[1.38,.115,.10,.055],[1.46,.135,.115,.065],[1.52,.115,.09,.075]],10,true);b.s(0,3).loft([[1.0,.13,.075,.17],[1.1,.145,.09,.175],[1.34,.14,.085,.17],[1.42,.10,.06,.16]],10,true,true);}
  else if(!coat){b.s(0,6).loft([[1.42,.080,.076,-.004],[1.485,.066,.066,0]],10);}
  else b.s(0,7).loft([[1.41,.105,.095,0],[1.505,.090,.085,.008]],10);
  /* arms */
  for(const s of[-1,1]){const o=s<0?1:3;b.s(o,1).loft([[1.12,.043,.046,0,s*.208],[1.27,.049,.054,0,s*.204],[1.355,.054,.062,0,s*.190],[1.405,.045,.052,0,s*.170],[1.425,.022,.028,0,s*.155]],10,true);b.s(o+1,1).loft([[.90,.034,.036,0,s*.214],[1.02,.040,.043,0,s*.211],[1.14,.043,.046,0,s*.208]],8);b.s(o+1,1).ball(s*.208,1.13,0,.046,.046,.049,8);b.s(o+1,0).ball(s*.215,.855,0,.034,.055,.042,8);}
  /* head: neck, face, nose, eyes, brows, hair */
  b.s(0,0).loft([[1.42,.056,.058],[1.56,.052,.056]],9);b.ball(0,1.635,-.004,.082,.108,.098,14);b.ball(0,1.565,-.030,.055,.040,.055,10);b.ball(0,1.625,-.103,.013,.020,.016,6);for(const s of[-1,1])b.ball(s*.083,1.63,.004,.014,.024,.018,6);
  for(const s of[-1,1]){b.s(0,6).ball(s*.031,1.648,-.0905,.0135,.0085,.009,7);b.s(0,5).ball(s*.031,1.648,-.0985,.006,.007,.004,6);b.s(0,3).ball(s*.031,1.668,-.0935,.018,.0045,.008,6);}
  b.s(0,8).ball(0,1.583,-.0925,.022,.0045,.006,6);
  b.s(0,3);
  if(rider){b.ball(0,1.665,.006,.122,.128,.138,18);b.s(0,5).ball(0,1.655,-.022,.114,.050,.128,16);b.s(0,3).ball(0,1.575,-.055,.085,.045,.080,12);}
  else if(kind==='casual'){b.ball(0,1.665,.012,.090,.092,.103,14,0,1.75);b.ball(0,1.72,-.035,.075,.04,.065,10);}
  else if(coat){b.ball(0,1.662,.014,.094,.098,.106,14,0,1.75);b.loft([[1.40,.070,.040,.075],[1.50,.095,.060,.055],[1.62,.096,.075,.035]],10,false,true);b.ball(0,1.715,-.045,.078,.035,.06,10);}
  else if(hood){b.ball(0,1.668,.004,.093,.088,.105,14,0,1.62);b.loft([[1.665,.075,.055,-.115],[1.678,.080,.060,-.112]],10,true,true);}
  else{b.ball(0,1.662,.014,.090,.092,.102,14,0,1.75);b.ball(0,1.735,.085,.045,.045,.045,9);}
  return b.build();
}
const BODY={};for(const k of['casual','coat','hood','staff','rider'])BODY[k]=bodyGeo(k);
const dogG=(()=>{const b=new Body();b.s(0,3).loft([[.30,.075,.27],[.40,.095,.30],[.49,.075,.27]],10,true,true);b.ball(0,.55,-.29,.062,.085,.075,9);b.ball(0,.64,-.36,.062,.06,.085,10);b.ball(0,.615,-.45,.032,.03,.055,8);b.s(0,5).ball(0,.625,-.50,.014,.012,.01,6);for(const s of[-1,1]){b.s(0,3).ball(s*.05,.685,-.33,.02,.05,.03,6);b.s(0,5).ball(s*.03,.655,-.435,.008,.009,.007,5);}
  for(const[f,z]of[[5,-.2],[7,.2]])for(const s of[-1,1])b.s(f+(s>0?1:0),3).loft([[0,.026,.036,z-.01,s*.055],[.12,.022,.026,z,s*.055],[.36,.036,.05,z,s*.05]],7,false,true);
  b.s(4,3).loft([[.44,.022,.022,.27],[.56,.018,.02,.36],[.66,.01,.012,.40]],6,true);
  b.s(0,1).loft([[.525,.068,.080,-.285],[.55,.066,.082,-.29]],10);
  /* the lead, up to the owner's hand */
  const A=[0,.54,-.24],B=[-.46,.86,.42],n=8;for(let i=0;i<n;i++){const p=t=>[lerp(A[0],B[0],t),lerp(A[1],B[1],t)-.22*Math.sin(t*3.14),lerp(A[2],B[2],t)],u=p(i/n),v=p((i+1)/n),k=b.k;for(const q of[u,v]){b.v(q[0],q[1],q[2],0,1,0);b.v(q[0],q[1]+.013,q[2],0,1,0);}b.i.push(k,k+2,k+1,k+1,k+2,k+3,k,k+1,k+2,k+1,k+3,k+2);}
  return b.build();})();
const TOPS=[0x27415f,0x7a2e2b,0x3a5a45,0xc9b48a,0x2a2b30,0x8a8f96,0xb96a34,0x5a3c66,0xd6cfc0,0x3f7686,0x9a3f55,0xd0a236,0x55606b],LEGS=[0x232a3a,0x2f3e57,0x1d1d20,0x6b5b45,0x4a4d52,0x39404a,0x7d6f58],HAIRS=[0x1b1512,0x33231a,0x5a3a22,0x8a5a2c,0xb98d4f,0x8e8a86,0xc9c4bd,0x6e2f1c],DOGS=[0x5a3a22,0x1d1a18,0xb98a52,0xd9cdb8,0x7a6a58];
const _pc=new THREE.Color();
/* a person's looks from a random function */
function look(r,o){const p={kind:pick2(r,['casual','casual','coat','coat','hood']),top:pick2(r,TOPS),leg:pick2(r,LEGS),hair:pick2(r,HAIRS),skin:Math.pow(r(),1.4),size:.93+r()*.13,phase:r()*6.28};return Object.assign(p,o||{});}
function pick2(r,a){return a[Math.floor(r()*a.length)%a.length];}
/* an instanced crowd of up to n of one body type */
function crowd(geo,mat,n){const g=new THREE.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(geo.index);
  for(const[k,s]of[['iTop',3],['iLeg',3],['iHair',3],['iMisc',4]])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(n*s),s));
  const m=new THREE.InstancedMesh(g,mat,n);m.frustumCulled=false;m.count=0;return m;}
const _pm4=new THREE.Matrix4(),_pq=new THREE.Quaternion(),_pv=new THREE.Vector3(),_ps=new THREE.Vector3(),_pY=new THREE.Vector3(0,1,0);
function putPerson(m,i,p,x,y,z,yaw,stride,pose){_pm4.compose(_pv.set(x,y,z),_pq.setFromAxisAngle(_pY,yaw),_ps.setScalar(p.size));m.setMatrixAt(i,_pm4);const a=m.geometry.attributes;
  _pc.set(p.top);a.iTop.setXYZ(i,_pc.r,_pc.g,_pc.b);_pc.set(p.leg);a.iLeg.setXYZ(i,_pc.r,_pc.g,_pc.b);_pc.set(p.hair);a.iHair.setXYZ(i,_pc.r,_pc.g,_pc.b);a.iMisc.setXYZW(i,p.skin,p.phase,stride,pose);}
/* people who stay put (indoors): list of {x,y,z,yaw,pose,...looks} in the group's own space */
function standing(list,g,indoor){for(const k in BODY){const l=list.filter(p=>p.kind===k);if(!l.length)continue;const m=crowd(BODY[k],indoor?pplInMat:pplMat,l.length);l.forEach((p,i)=>putPerson(m,i,p,p.x,p.y||0,p.z,p.yaw||0,0,p.pose||0));m.count=l.length;g.add(m);}}

/* ---------- out on the streets ----------
   Walkers follow the pavement round their block, turning at each corner so nobody steps into the
   road, and appear and disappear out of sight. More by day and in the middle of town, fewer in rain. */
const PN=110,WG=new Map(),WG_S=150;
const walkable=e=>e.r.cls==='street'||e.r.cls==='pedestrian';
for(const e of GEDGES){if(!walkable(e)||e.len<26)continue;for(let s=e.s0;s<e.s1;s+=WG_S*.6){const m=roadPointAt(e.r,s),k=Math.floor(m.x/WG_S)+','+Math.floor(m.z/WG_S);let l=WG.get(k);if(!l)WG.set(k,l=[]);if(!l.includes(e))l.push(e);}}
const walkers=[];for(let k=0;k<PN;k++)walkers.push({on:false});
const OUT={};for(const k of['casual','coat','hood']){OUT[k]=crowd(BODY[k],pplMat,PN+60);scene.add(OUT[k]);}
const dogs=crowd(dogG,dogMat,24);scene.add(dogs);
const umbG=(()=>{const p=new GB(),W=new THREE.Color(1,1,1),D=new THREE.Color(.3,.3,.3);p.tube([0,-.95,0],[0,.06,0],.009,.009,5,D);for(let k=0;k<8;k++){const a=k*Math.PI/4,b=a+Math.PI/4,q=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r],s=_pc.setScalar(k%2?.9:1).clone();p.tri(q(b,.34,-.05),q(a,.34,-.05),[0,.04,0],s);p.quad(q(b,.56,-.2),q(a,.56,-.2),q(a,.34,-.05),q(b,.34,-.05),s);p.tri(q(a,.56,-.2),q(b,.56,-.2),[0,.02,0],D);}return p.build();})();
const umbMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x222222,side:THREE.DoubleSide}),{key:'umb'});
const umbs=new THREE.InstancedMesh(umbG,umbMat,PN);umbs.frustumCulled=false;umbs.count=0;umbs.setColorAt(0,_pc);scene.add(umbs);
/* a soft shadow under each pair of feet */
const blobMat=new THREE.MeshBasicMaterial({map:poolT,color:0x000000,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-40});
const blobG=new THREE.PlaneGeometry(1,1);blobG.rotateX(-Math.PI/2);
const blobs=new THREE.InstancedMesh(blobG,blobMat,PN);blobs.frustumCulled=false;blobs.renderOrder=1;blobs.count=0;scene.add(blobs);
function inOtherRoad(x,z,self,y){const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));if(!l)return false;for(let k=0;k<l.length;k+=2){const o=l[k];if(o===self||o.cls==='pedestrian')continue;const i=l[k+1],a=o.pts[i-1],b=o.pts[i],q=segDist(x,z,[a.x,a.z],[b.x,b.z]);if(q.d<o.half+.2&&Math.abs(lerp(a.y,b.y,q.t)-y)<2.5)return true;}return false;}
const sideX=(p,o)=>p.x-p.tz*o,sideZ=(p,o)=>p.z+p.tx*o;
/* how far from the end of a stretch the pavement corner is */
function cornerInset(e,end){const n=end?e.b:e.a;let w=0;for(const o of n.out)if(o.r!==e.r)w=Math.max(w,o.r.half);return w?w:0;}
function spawnWalker(w,x,z,minD,maxD){const a=Math.floor(x/WG_S),b=Math.floor(z/WG_S);
  for(let t=0;t<26;t++){const l=WG.get((a+Math.floor(rnd()*3)-1)+','+(b+Math.floor(rnd()*3)-1));if(!l)continue;const e=pick(l),ped=e.r.cls==='pedestrian',s=lerp(e.s0+8,e.s1-8,rnd()),p=roadPointAt(e.r,s),d=Math.hypot(p.x-x,p.z-z);if(d<minD||d>maxD)continue;
    const pl=placeOf(p.x,p.z),u=Math.hypot(p.x-pl.x,p.z-pl.z)/pl.R;if(!ped&&rnd()>smooth(.95,.2,u)*.85+.10)continue;
    Object.assign(w,look(rnd),{on:true,e,s,dir:rnd()<.5?-1:1,side:rnd()<.5?-1:1,lane:ped?-rr(.6,3.2):rnd()<.5?rr(.6,1.05):rr(2.55,2.8),v:rr(1.05,1.65),x:0,z:0,yaw:0,amp:1,pose:0,stop:0,leap:0,hi:0,look:rnd(),line:undefined,sn:undefined,met:false,phone:rnd()<.12,dog:rnd()<.1,dogC:pick(DOGS),umb:pick([0x23262c,0x23262c,0x7a2430,0x274a6a,0xc9a83a,0x3c6a4a])});
    const q=roadPointAt(e.r,s),o=w.side*(e.r.half+w.lane);w.x=sideX(q,o);w.z=sideZ(q,o);w.y=q.y+(ped?.05:.17);w.jam=0;w.yaw=Math.atan2(-q.tx*w.dir,-q.tz*w.dir);if(!ped&&inOtherRoad(w.x,w.z,e.r,q.y)){w.on=false;continue;}return true;}
  return false;}
/* at the corner: carry on round the same block, or turn back if the pavement ends */
function turnCorner(w){const e=w.e,n=w.dir>0?e.b:e.a,p=roadPointAt(e.r,w.dir>0?e.s1-.5:e.s0+.5),dx=p.tx*w.dir,dz=p.tz*w.dir,sx=-p.tz*w.side,sz=p.tx*w.side;let best=null,bd=.45;
  for(const o of n.out){if(o===e||!walkable(o)||o.len<26)continue;for(const d of[1,-1]){if((d>0?o.a:o.b)!==n)continue;const q=roadPointAt(o.r,d>0?o.s0+.5:o.s1-.5),hx=q.tx*d,hz=q.tz*d,m=hx*sx+hz*sz;if(m>bd){bd=m;best=[o,d,q];}}}
  if(!best){w.dir=-w.dir;return;}
  const[o,d,q]=best,ax=-q.tz,az=q.tx;w.side=(ax*-dx+az*-dz)>0?1:-1;const ins=cornerInset(o,d<0)+Math.max(.4,w.lane);w.e=o;w.dir=d;w.s=d>0?o.s0+ins:o.s1-ins;if(o.r.cls==='pedestrian'){if(w.lane>0)w.lane=-rr(.6,3);}else if(w.lane<0)w.lane=rr(.6,2.7);}
let pplFill=true,pplX=0,pplZ=0;const SEATS=[];   /* outdoor café chairs: filled in by buildings.js */
let sitKey='',sitters=[];
function findSitters(x,z){sitters=[];const tx=Math.floor(x/500),tz=Math.floor(z/500);
  for(let a=tx-1;a<=tx+1;a++)for(let b=tz-1;b<=tz+1;b++)for(const q of BENCHES.get(a+','+b)||[]){const r=mulberry(Math.floor(q.x*7+q.z*13));if(r()>.4)continue;for(const o of r()<.35?[-.45,.45]:[r()<.5?-.4:.35])sitters.push(look(r,{x:q.x+Math.cos(q.rot)*o,z:q.z-Math.sin(q.rot)*o,y:q.y-.02,yaw:q.rot+Math.PI,pose:r()<.35?11:10,when:r()}));}
  for(const q of SEATS){if(Math.hypot(q.x-x,q.z-z)>700)continue;const r=mulberry(Math.floor(q.x*11+q.z*5));if(r()<.5)sitters.push(look(r,{x:q.x,y:q.y,z:q.z,yaw:q.yaw,pose:r()<.25?11:10,when:r()}));}}
const HELLOS=['Lovely day for it.','Mind how you go on that thing!','Chippy closes at nine, you know.','You the courier? My parcel\'s late.','That\'s a smart orange bike.','Watch the tractors on the B roads.','They say the moor road ices over.','I\'d avoid J4 at teatime.','My cousin rides. Never delivers on time.','The cakes at the services are worth the trip.','Heard the harbour\'s busy today.','Nice weather, for Aldmoor.'];
let nearW=null;
function talk(){if(!P.foot||P.inside||!nearW)return false;const w=nearW;w.hi=2.6;if(AMB.sayT>0)return true;AMB.sayT=2.8;const p=whoIs(w);
  if(W.rain>.4){toast(p.name,'"Lovely weather. For ducks."');sayAt('say-'+p.v+'-rain',w.x,w.y+1.6,w.z);return true;}
  /* everyone has half a dozen things to say, and works through them */
  if(w.line===undefined)w.line=Math.floor(w.look*61)%6;else w.line=(w.line+1)%6;const i=w.line*2+p.par;toast(p.name,'"'+HELLOS[i]+'"');sayAt('say-'+p.v+'-'+i,w.x,w.y+1.6,w.z);return true;}
function updatePeople(dt,live){
  const x=bodyX(),z=bodyZ(),n={casual:0,coat:0,hood:0};let nd=0,nu=0,ns=0;
  if(Math.hypot(x-pplX,z-pplZ)>220)pplFill=true;pplX=x;pplZ=z;
  const h=W.hour,day=clamp(Math.min(smooth(5.5,8.5,h),smooth(23.5,18.5,h)),.12,1),want=Math.round(PN*day*(1-W.rain*.45));
  const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),px=P.pos.x,pz=P.pos.z;nearW=null;let nb=2.6,tries=0;
  walkers.forEach((w,i)=>{
    if(w.on&&(Math.hypot(w.x-x,w.z-z)>165||i>=want&&Math.hypot(w.x-x,w.z-z)>90))w.on=false;
    if(!w.on){if(i>=want||!pplFill&&tries>1)return;tries++;if(!spawnWalker(w,x,z,pplFill?7:80,pplFill?120:150))return;}
    const ped=w.e.r.cls==='pedestrian',dxb=w.x-px,dzb=w.z-pz,al=dxb*fx+dzb*fz,lt=dxb*-fz+dzb*fx,db=Math.hypot(dxb,dzb);
    /* the bike's coming along the pavement: hop out of the way */
    if(live&&!P.foot&&P.v>2.5&&w.leap<=0&&al>-1&&al<3+P.v*.55&&Math.abs(lt)<1.15){w.leap=1.1;w.lx=-fz*(lt>=0?1:-1);w.lz=fx*(lt>=0?1:-1);if(db<9&&(P.oiT||0)<=0){P.oiT=6;const q=Math.floor(Math.random()*3);toast(['"Oi!"','"Watch it!"','"Pavement\'s for walking!"'][q],'Keep to the road');sayAt('oi-'+sexOf(w)+'-'+q,w.x,w.y+1.6,w.z,2.4);}}
    let go=w.stop>0?0:1;
    if(P.foot&&!P.inside){const d=Math.hypot(w.x-FT.x,w.z-FT.z);if(d<1.5)go=0;if(d<nb){nb=d;nearW=w;}if(d<4.5&&!w.met&&rnd()<dt*.8){w.met=true;if(rnd()<.35)w.hi=1.6;}}
    if(w.hi>0){w.hi-=dt;go=0;const a=Math.atan2(-(x-w.x),-(z-w.z));let dy=a-w.yaw;w.yaw+=Math.atan2(Math.sin(dy),Math.cos(dy))*Math.min(1,dt*7);}
    w.stop-=dt;if(w.stop<-14&&rnd()<dt*.03)w.stop=rr(2,7);
    if(w.leap>0){w.leap-=dt;const k=Math.max(0,w.leap-.45)*7*dt;w.x+=w.lx*k;w.z+=w.lz*k;go=0;}
    w.amp+=(go-w.amp)*Math.min(1,dt*6);
    const sp=w.v*w.amp;w.phase+=sp*dt*4.1;w.s+=sp*dt*w.dir;
    const ins=cornerInset(w.e,w.dir>0)+(w.lane>0?w.lane:0);if(w.dir>0?w.s>w.e.s1-ins:w.s<w.e.s0+ins)turnCorner(w);
    /* another road cutting across the pavement: turn back rather than step into it */
    if(go&&!ped){const a=roadPointAt(w.e.r,clamp(w.s+w.dir*1.4,w.e.s0,w.e.s1)),u=w.side*(w.e.r.half+w.lane);if(inOtherRoad(sideX(a,u),sideZ(a,u),w.e.r,a.y)){if(inOtherRoad(w.x,w.z,w.e.r,w.y)&&(w.jam=(w.jam||0)+1)>40)w.on=false;w.dir=-w.dir;w.s+=w.dir*1.4;}}
    const q=roadPointAt(w.e.r,w.s),o=w.side*(w.e.r.half+w.lane),tx=sideX(q,o),tz=sideZ(q,o),ex=tx-w.x,ez=tz-w.z,ed=Math.hypot(ex,ez);
    if(w.leap<=0&&go){const m=Math.min(ed,Math.max(sp*1.35,.01)*dt+(ed>6?ed*.5:0));if(ed>1e-4){w.x+=ex/ed*m;w.z+=ez/ed*m;}
      const a=ed>.5?Math.atan2(-ex,-ez):Math.atan2(-q.tx*w.dir,-q.tz*w.dir);let dy=a-w.yaw;w.yaw+=Math.atan2(Math.sin(dy),Math.cos(dy))*Math.min(1,dt*6);}
    w.y=lerp(w.y,q.y+(ped?.05:.17),Math.min(1,dt*5));
    const hop=w.leap>.45?Math.sin((1.1-w.leap)/.65*3.14)*.28:0,wet=W.rain>.25&&!underRoof(w.x,w.z)&&(w.phone||w.umb!==0x23262c||i%2);
    const pose=w.hi>0?2:wet?1:w.phone&&!w.dog?1:0;putPerson(OUT[w.kind],n[w.kind]++,w,w.x,w.y+hop,w.z,w.yaw,w.amp,pose);
    _pm4.compose(_pv.set(w.x,w.y+.02,w.z),_pq.setFromAxisAngle(_pY,w.yaw),_ps.set(.95,1,1.15));blobs.setMatrixAt(ns++,_pm4);
    if(wet&&w.hi<=0){const c=Math.cos(w.yaw),s=Math.sin(w.yaw),ox=.17,oz=-.20;_pm4.compose(_pv.set(w.x+ox*c+oz*s,w.y+2.12*w.size,w.z-ox*s+oz*c),_pq.setFromAxisAngle(_pY,w.yaw),_ps.setScalar(1.08));umbs.setMatrixAt(nu,_pm4);umbs.setColorAt(nu,_pc.set(w.umb));nu++;}
    if(w.dog&&nd<24){const c=Math.cos(w.yaw),s=Math.sin(w.yaw),ox=.62,oz=-.45;putPerson(dogs,nd++,{size:1,top:0xb02a2a,leg:0,hair:w.dogC,skin:0,phase:w.phase},w.x+ox*c+oz*s,w.y,w.z-ox*s+oz*c,w.yaw,w.amp,0);}
  });
  if(pplFill)pplFill=false;P.oiT=(P.oiT||0)-dt;
  const sk=Math.floor(x/250)+','+Math.floor(z/250);if(sk!==sitKey){sitKey=sk;findSitters(x,z);}
  for(const s of sitters){if(s.when>day*(1-W.rain*1.6)||Math.abs(s.x-x)>170||Math.abs(s.z-z)>170||n[s.kind]>=PN+59)continue;putPerson(OUT[s.kind],n[s.kind]++,s,s.x,s.y,s.z,s.yaw,0,s.pose);}
  for(const k in OUT){const m=OUT[k];m.count=n[k];m.instanceMatrix.needsUpdate=true;for(const a of['iTop','iLeg','iHair','iMisc'])m.geometry.attributes[a].needsUpdate=true;}
  blobs.count=ns;blobs.instanceMatrix.needsUpdate=true;
  dogs.count=nd;dogs.instanceMatrix.needsUpdate=true;for(const a of['iTop','iLeg','iHair','iMisc'])dogs.geometry.attributes[a].needsUpdate=true;
  umbs.count=nu;umbs.instanceMatrix.needsUpdate=true;if(umbs.instanceColor)umbs.instanceColor.needsUpdate=true;
}
