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
/* stage 1 of the Aldmoor world: no traffic yet; stage 2 brings it back on the new road network */
const traffic=[];
