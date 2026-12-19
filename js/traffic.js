/* ---------- traffic ---------- */
const carCols=[0xd84a4a,0x3f7fd8,0xe8e8f0,0x2a2a33,0xf5c542,0x4ab88a,0x9a6ad8,0x8a8f9a];
const headM=new THREE.MeshBasicMaterial({color:0xfff6dc}),tailM=new THREE.MeshBasicMaterial({color:0xff3030});
const glass=new THREE.MeshLambertMaterial({color:0x1a2033});
function makeCar(){
  const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:pick(carCols)});
  const b=new THREE.Mesh(new THREE.BoxGeometry(1.9,.8,4.4),m);b.position.y=.65;g.add(b);
  const c=new THREE.Mesh(new THREE.BoxGeometry(1.6,.6,2.2),glass);c.position.set(0,1.3,.25);g.add(c);
  for(const s of[-.65,.65]){const h=new THREE.Mesh(new THREE.BoxGeometry(.45,.2,.08),headM);h.position.set(s,.75,-2.22);g.add(h);
    const t=new THREE.Mesh(new THREE.BoxGeometry(.45,.2,.08),tailM);t.position.set(s,.8,2.22);g.add(t);}
  return g;
}
function makeTruck(){
  const g=new THREE.Group();
  const cab=new THREE.Mesh(new THREE.BoxGeometry(2.5,2.8,2.6),new THREE.MeshLambertMaterial({color:pick(carCols)}));cab.position.set(0,1.9,-5.6);g.add(cab);
  const tr=new THREE.Mesh(new THREE.BoxGeometry(2.6,3.4,10.6),new THREE.MeshLambertMaterial({color:pick([0xd8d8e0,0x9aa0b0,0xc8504a,0x4a6ad8])}));tr.position.set(0,2.4,1.1);g.add(tr);
  for(const s of[-.9,.9]){const h=new THREE.Mesh(new THREE.BoxGeometry(.4,.25,.08),headM);h.position.set(s,.9,-6.92);g.add(h);
    const t=new THREE.Mesh(new THREE.BoxGeometry(.35,.25,.08),tailM);t.position.set(s,.8,6.42);g.add(t);}
  return g;
}
const traffic=[];
for(let k=0;k<46;k++){
  const truck=k%4===0,dir=k%2?1:-1;
  const lane=truck?6:(rnd()<.5?2:6);
  const off=dir>0?-lane:lane;
  const v={mesh:truck?makeTruck():makeCar(),truck,road:0,dir,off,offT:off,s:rr(0,L),cruise:truck?rr(21,25):rr(27,37),speed:0,halfLen:truck?6.9:2.25,halfWid:truck?1.3:.95,blocked:0,cool:0};
  v.speed=v.cruise;scene.add(v.mesh);traffic.push(v);
}
/* traffic on the connector roads; vehicles also swap between them and the main road at junctions */
const CROSS_LANE=2.6;
for(let k=0;k<15;k++){
  const truck=k%5===0,dir=k%2?1:-1,r=CROSS[k%CROSS.length];
  const v={mesh:truck?makeTruck():makeCar(),truck,road:r.id,dir,off:dir>0?-CROSS_LANE:CROSS_LANE,s:rr(0,r.len),cruise:truck?rr(21,25):rr(27,37),speed:0,halfLen:truck?6.9:2.25,halfWid:truck?1.3:.95,blocked:0,cool:0};
  v.offT=v.off;v.speed=18;scene.add(v.mesh);traffic.push(v);
}
function roadSample(rd,s){if(!rd)return sampleAt(s);const r=CROSS[rd-1],f=clamp(s/r.step,0,r.n-1),i=Math.min(r.n-2,Math.floor(f)),a=f-i;
  let x=lerp(r.tx[i],r.tx[i+1],a),z=lerp(r.tz[i],r.tz[i+1],a);const l=Math.hypot(x,z)||1;return{x:lerp(r.x[i],r.x[i+1],a),z:lerp(r.z[i],r.z[i+1],a),tx:x/l,tz:z/l};}
const gapOn=(rd,from,to,dir)=>rd?(to-from)*dir:wrapS((to-from)*dir);
/* world position of a lane on a road */
function lanePos(rd,s_,off){const q=roadSample(rd,s_);return[q.x-q.tz*off,q.z+q.tx*off];}
/* turning between roads: follow a curve from the current lane, through the junction, into the new lane */
function startTurn(v,to,cx,cz){const p0=[v.mesh.position.x,v.mesh.position.z],p2=lanePos(to.road,to.s,to.off),p1=[cx,cz];
  v.tr={p0,p1,p2,t:0,len:Math.hypot(p1[0]-p0[0],p1[1]-p0[1])+Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),to};v.road=-1;v.cool=8;v.joinDir=null;}
/* is the main road clear enough near a junction to pull out? */
function joinClear(js){for(const o of traffic){if(o.road!==0)continue;const d=gapOn(0,o.s,js,o.dir);if(d<45||d>L-10)return false;}return true;}
/* turning across the oncoming lanes (we drive on the left, so that's a right turn): wait for a gap, the player included */
function oncomingClear(js,dir,pS,pDir){for(const o of traffic){if(o.road!==0||o.dir!==-dir)continue;const d=gapOn(0,o.s,js,o.dir);if(d<55||d>L-8)return false;}
  if(!P.foot&&P.net&&P.net.road===0&&pDir===-dir){const d=gapOn(0,pS,js,pDir);if(d<55||d>L-8)return false;}return true;}
/* crossroads between country roads: first to arrive goes, others wait */
const XJ=[];for(let rd=1;rd<ROADJ.length;rd++)for(const e of ROADJ[rd]){if(NETJ[e.j].x!==undefined)XJ.push({rd,d:e.d,J:NETJ[e.j]});}
function laneFree(v,off){for(const o of traffic){if(o===v||o.road!==0||o.dir!==v.dir||Math.abs(o.off-off)>2.5)continue;let g=Math.abs(wrapS(o.s-v.s+L/2)-L/2);if(g<o.halfLen+v.halfLen+22)return false;}return true;}
