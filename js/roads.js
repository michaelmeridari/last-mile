/* ---------- the road (closed loop) ---------- */
const S = 1.7;
const ctrl = [[0,0],[0,-900],[0,-1600],[250,-2000],[750,-2150],[1200,-1900],[1450,-1500],[1300,-1150],[1550,-850],[1700,-450],[1450,-120],[1600,250],[1300,600],[800,700],[350,550],[80,300]];
const curve = new THREE.CatmullRomCurve3(ctrl.map(p=>new THREE.Vector3(p[0]*S,0,p[1]*S)),true,'centripetal');
const L = curve.getLength();
const N = Math.round(L/2);
const D = L/N;
const sp = curve.getSpacedPoints(N);
const px=new Float32Array(N),pz=new Float32Array(N),tx=new Float32Array(N),tz=new Float32Array(N);
for(let i=0;i<N;i++){px[i]=sp[i].x;pz[i]=sp[i].z;}
for(let i=0;i<N;i++){const a=(i-1+N)%N,b=(i+1)%N;let dx=px[b]-px[a],dz=pz[b]-pz[a];const l=Math.hypot(dx,dz)||1;tx[i]=dx/l;tz[i]=dz/l;}
const wrapS = s=>((s%L)+L)%L;
function sampleAt(s){
  s=wrapS(s);const f=s/D;const i=Math.floor(f)%N,j=(i+1)%N,a=f-Math.floor(f);
  let x=lerp(tx[i],tx[j],a),z=lerp(tz[i],tz[j],a);const l=Math.hypot(x,z)||1;
  return {x:lerp(px[i],px[j],a),z:lerp(pz[i],pz[j],a),tx:x/l,tz:z/l};
}
function distToLoop(x,z){let m=1e12;for(let i=0;i<N;i+=3){const dx=px[i]-x,dz=pz[i]-z,d=dx*dx+dz*dz;if(d<m)m=d;}return Math.sqrt(m);}
function distToRoad(x,z){return Math.min(distToLoop(x,z),nearestCross(x,z).dist);}

/* ---------- connector roads: two-lane country roads across the middle of the map ---------- */
const CROSS_DEF=[
  {name:'Moor Road',a:.10,b:.56,mid:[[700,-1450],[1650,-1550]]},
  {name:'Kestrel Road',a:.30,b:.88,mid:[[950,-2700],[1050,-1500],[1100,-300]]},
  {name:'Fen Lane',a:.62,b:.95,mid:[[2300,-520],[1700,120],[1100,220],[560,420]]}];
const CROSS_HALF=5.2;
const CROSS=CROSS_DEF.map((d,k)=>{
  const A=sampleAt(d.a*L),B=sampleAt(d.b*L);
  const cc=new THREE.CatmullRomCurve3([new THREE.Vector3(A.x,0,A.z),...d.mid.map(m=>new THREE.Vector3(m[0],0,m[1])),new THREE.Vector3(B.x,0,B.z)],false,'centripetal');
  const len=cc.getLength(),n=Math.round(len/4),pts=cc.getSpacedPoints(n),x=new Float32Array(n+1),z=new Float32Array(n+1),tx_=new Float32Array(n+1),tz_=new Float32Array(n+1);
  for(let i=0;i<=n;i++){x[i]=pts[i].x;z[i]=pts[i].z;}
  for(let i=0;i<=n;i++){const a=Math.max(0,i-1),b=Math.min(n,i+1);let dx=x[b]-x[a],dz=z[b]-z[a];const l=Math.hypot(dx,dz)||1;tx_[i]=dx/l;tz_[i]=dz/l;}
  return{name:d.name,id:k+1,x,z,tx:tx_,tz:tz_,n:n+1,step:len/n,len,la:d.a*L,lb:d.b*L};});
function nearestCross(x,z,hint){
  let best={r:null,i:0,dist:1e9};
  for(const r of CROSS){let bi=-1,bd=1e18;
    const lo=hint&&hint.r===r?Math.max(0,hint.i-30):0,hi=hint&&hint.r===r?Math.min(r.n-1,hint.i+30):r.n-1,st=hint&&hint.r===r?1:3;
    for(let i=lo;i<=hi;i+=st){const dx=r.x[i]-x,dz=r.z[i]-z,d=dx*dx+dz*dz;if(d<bd){bd=d;bi=i;}}
    const d=Math.sqrt(bd);if(d<best.dist)best={r,i:bi,dist:d};}
  return best;
}
function nearestIdx(x,z,hint,range){
  let best=-1,bd=1e12;
  if(hint<0){for(let i=0;i<N;i+=2){const dx=px[i]-x,dz=pz[i]-z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=i;}}hint=best;range=4;}
  for(let k=-range;k<=range;k++){const i=(hint+k+N)%N;const dx=px[i]-x,dz=pz[i]-z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=i;}}
  return best;
}
const ROAD_HALF=8.6;
const roadMat=new THREE.MeshPhongMaterial({color:0x2c2e3c,specular:0x111111,shininess:20,side:THREE.DoubleSide});
{
  const step=4,segs=Math.floor(N/step),pos=[],idx=[];
  for(let k=0;k<=segs;k++){const i=(k*step)%N,rx=-tz[i],rz=tx[i];pos.push(px[i]-rx*ROAD_HALF,0.02,pz[i]-rz*ROAD_HALF,px[i]+rx*ROAD_HALF,0.02,pz[i]+rz*ROAD_HALF);}
  for(let k=0;k<segs;k++){const a=k*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  scene.add(new THREE.Mesh(g,roadMat));
}
function stripe(off,w,dash,col,y){
  const step=4,segs=Math.floor(N/step),pos=[],idx=[];let v=0;
  for(let k=0;k<segs;k++){
    if(dash&&(k%3)!==0)continue;
    const i=(k*step)%N,j=((k+1)*step)%N;
    for(const q of[i,j]){const rx=-tz[q],rz=tx[q];pos.push(px[q]+rx*(off-w/2),y,pz[q]+rz*(off-w/2),px[q]+rx*(off+w/2),y,pz[q]+rz*(off+w/2));}
    idx.push(v,v+1,v+2,v+1,v+3,v+2);v+=4;
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const c=new THREE.Color(col);
  scene.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c,emissive:c.clone().multiplyScalar(.18),side:THREE.DoubleSide})));
}
stripe(-8,.25,false,0xe8e8f0,.04);stripe(8,.25,false,0xe8e8f0,.04);
stripe(0,.3,false,0xf5c542,.04);
stripe(-4,.2,true,0xe8e8f0,.04);stripe(4,.2,true,0xe8e8f0,.04);

{
  const mat=new THREE.MeshLambertMaterial({color:0x2c2e3c,side:THREE.DoubleSide});
  const strip=(r,off,w,dash,col,y)=>{const pos=[],idx=[];let v=0;
    for(let i=0;i<r.n-1;i++){if(dash&&(i%6)>2)continue;for(const q of[i,i+1]){const rx=-r.tz[q],rz=r.tx[q];pos.push(r.x[q]+rx*(off-w/2),y,r.z[q]+rz*(off-w/2),r.x[q]+rx*(off+w/2),y,r.z[q]+rz*(off+w/2));}idx.push(v,v+1,v+2,v+1,v+3,v+2);v+=4;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    scene.add(new THREE.Mesh(g,col===null?mat:new THREE.MeshLambertMaterial({color:col,emissive:new THREE.Color(col).multiplyScalar(.18),side:THREE.DoubleSide})));};
  for(const r of CROSS){strip(r,0,CROSS_HALF*2,false,null,.018);strip(r,0,.2,true,0xe8e8f0,.036);strip(r,-CROSS_HALF+.2,.18,false,0xe8e8f0,.036);strip(r,CROSS_HALF-.2,.18,false,0xe8e8f0,.036);}
}

for(const r of CROSS)for(const[ld,i]of[[r.la,0],[r.lb,r.n-1]]){const q=sampleAt(ld),side=i?-1:1;
  const sg=signBoard(r.name.toUpperCase()+'  →','#ffffff','#1e6a46',5,1.25,2,[-2,2]);
  const px_=r.x[i]+r.tx[i]*side*16-r.tz[i]*9,pz_=r.z[i]+r.tz[i]*side*16+r.tx[i]*9;sg.position.set(px_,0,pz_);sg.rotation.y=Math.atan2(q.tx,q.tz);scene.add(sg);}
/* ---------- road network graph for GPS routes and job distances ---------- */
const NETJ=[];const ROADJ=[[]];for(const r of CROSS)ROADJ[r.id]=[];
const roadLen=id=>id?CROSS[id-1].len:L;
for(const r of CROSS){for(const[ld,cd]of[[r.la,0],[r.lb,r.len]]){const j=NETJ.length;NETJ.push({});ROADJ[0].push({d:ld,j});ROADJ[r.id].push({d:cd,j});}}
for(let a=0;a<CROSS.length;a++)for(let b=a+1;b<CROSS.length;b++){const A=CROSS[a],B=CROSS[b];
  for(let i=0;i<A.n-1;i++)for(let k=0;k<B.n-1;k++){const p={x:A.x[i],z:A.z[i]},q={x:A.x[i+1],z:A.z[i+1]},r_={x:B.x[k],z:B.z[k]},s_={x:B.x[k+1],z:B.z[k+1]};
    const den=(q.x-p.x)*(s_.z-r_.z)-(q.z-p.z)*(s_.x-r_.x);if(Math.abs(den)<1e-9)continue;
    const t=((r_.x-p.x)*(s_.z-r_.z)-(r_.z-p.z)*(s_.x-r_.x))/den,u=((r_.x-p.x)*(q.z-p.z)-(r_.z-p.z)*(q.x-p.x))/den;
    if(t>=0&&t<=1&&u>=0&&u<=1){const j=NETJ.length;NETJ.push({x:p.x,z:p.z});ROADJ[A.id].push({d:(i+t)*A.step,j});ROADJ[B.id].push({d:(k+u)*B.step,j});}}}
/* shortest route between two points on the network: {road, d} each */
function route(from,to){
  const S_=NETJ.length,E_=S_+1,adj=Array.from({length:E_+1},()=>[]);
  for(let rd=0;rd<ROADJ.length;rd++){const it=ROADJ[rd].slice();if(from.road===rd)it.push({d:from.d,j:S_});if(to.road===rd)it.push({d:to.d,j:E_});it.sort((a,b)=>a.d-b.d);
    for(let k=0;k<it.length-1;k++){const a=it[k],b=it[k+1],w=b.d-a.d;adj[a.j].push({n:b.j,w,rd,d0:a.d,d1:b.d});adj[b.j].push({n:a.j,w,rd,d0:b.d,d1:a.d});}
    if(rd===0&&it.length>1){const a=it[it.length-1],b=it[0],w=L-a.d+b.d;adj[a.j].push({n:b.j,w,rd,d0:a.d,d1:b.d+L});adj[b.j].push({n:a.j,w,rd,d0:b.d+L,d1:a.d});}}
  if(from.road===to.road&&from.road!==0){const w=Math.abs(to.d-from.d);adj[S_].push({n:E_,w,rd:from.road,d0:from.d,d1:to.d});}
  const dist=new Array(E_+1).fill(1e12),prev=new Array(E_+1).fill(null),done=new Array(E_+1).fill(false);dist[S_]=0;
  for(;;){let u=-1;for(let i=0;i<=E_;i++)if(!done[i]&&(u<0||dist[i]<dist[u]))u=i;if(u<0||dist[u]>=1e12)break;done[u]=true;if(u===E_)break;
    for(const e of adj[u])if(dist[u]+e.w<dist[e.n]){dist[e.n]=dist[u]+e.w;prev[e.n]={u,e};}}
  const path=[];let c=E_;while(prev[c]){path.unshift(prev[c].e);c=prev[c].u;}
  return{dist:dist[E_],path};
}
function roadPoint(rd,d){if(!rd){const q=sampleAt(d);return[q.x,q.z];}const r=CROSS[rd-1],f=clamp(d/r.step,0,r.n-1),i=Math.min(r.n-2,Math.floor(f)),a=f-i;return[lerp(r.x[i],r.x[i+1],a),lerp(r.z[i],r.z[i+1],a)];}
