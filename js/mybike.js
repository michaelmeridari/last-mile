/* ---------- the courier bike: built here, in the same chunky style as the kits ----------
   Nose points along -z, wheels on the ground at y=0. The fork, front wheel and bars sit in
   their own group, so they really turn when you steer. Returns parts the game animates. */
const BIKE_COL=0xe8812a;   /* courier orange */
function makeCourierBike(opts){
  opts=opts||{};
  const L=(c)=>new THREE.MeshLambertMaterial({color:c});
  const body=L(BIKE_COL),black=L(0x1b1c22),grey=L(0x55596a),chrome=L(0xc9ccd6),tyre=L(0x121216),seatM=L(0x24252c),cream=L(0xf3e6c8);
  const g=new THREE.Group();
  const add=(par,geo,mat,x,y,z,rx,ry,rz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(ry)m.rotation.y=ry;if(rz)m.rotation.z=rz;par.add(m);return m;};
  /* a tube between two points */
  const tube=(par,a,b,r,mat)=>{const d=new THREE.Vector3().subVectors(b,a),len=d.length();
    const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),mat);m.position.copy(a).addScaledVector(d,.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());par.add(m);return m;};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const R=.32;
  function wheel(){
    const w=new THREE.Group();
    add(w,new THREE.TorusGeometry(R-.07,.075,8,22),tyre,0,0,0,0,Math.PI/2);
    add(w,new THREE.CylinderGeometry(R-.13,R-.13,.06,18),grey,0,0,0,0,0,Math.PI/2);
    for(let k=0;k<5;k++){const s=add(w,new THREE.BoxGeometry(.03,.36,.04),chrome,0,0,0);s.rotation.x=k*Math.PI/5;}
    add(w,new THREE.CylinderGeometry(.07,.07,.16,10),chrome,0,0,0,0,0,Math.PI/2);
    return w;
  }
  /* rear: wheel, swingarm, mudguard */
  const rear=wheel();rear.position.set(0,R,.7);g.add(rear);
  for(const s of[-1,1])tube(g,V(s*.1,.42,.12),V(s*.1,R,.7),.025,black);
  add(g,new THREE.BoxGeometry(.2,.04,.5),black,0,.7,.78,-.35);
  /* frame, engine, exhaust */
  tube(g,V(0,.98,-.5),V(0,.5,.1),.04,black);tube(g,V(0,.98,-.5),V(0,.88,.35),.035,black);tube(g,V(0,.45,-.32),V(0,.98,-.5),.035,black);
  add(g,new THREE.BoxGeometry(.28,.3,.42),grey,0,.42,-.08);
  add(g,new THREE.BoxGeometry(.3,.12,.22),black,0,.62,-.12);
  for(let k=0;k<4;k++)add(g,new THREE.BoxGeometry(.32,.015,.2),black,0,.48+k*.05,-.2);
  tube(g,V(.13,.36,-.2),V(.17,.3,.25),.035,chrome);tube(g,V(.17,.3,.25),V(.2,.5,.72),.05,chrome);
  add(g,new THREE.CylinderGeometry(.06,.07,.3,10),grey,.2,.54,.8,-.35);
  /* tank (chunky, with a stripe), seat, tail, plate, tail light */
  const tank=add(g,new THREE.SphereGeometry(.2,12,8),body,0,.95,-.2);tank.scale.set(1.15,.85,1.6);
  const stripe=add(g,new THREE.SphereGeometry(.201,12,8,0,Math.PI*2,1.1,.25),cream,0,.95,-.2);stripe.scale.set(1.15,.85,1.6);stripe.rotation.z=Math.PI/2;
  add(g,new THREE.BoxGeometry(.28,.09,.6),seatM,0,.92,.28,-.04);
  add(g,new THREE.BoxGeometry(.24,.14,.38),body,0,.9,.66,-.12);
  add(g,new THREE.BoxGeometry(.18,.12,.02),cream,0,.72,.96,.2);
  const tl=add(g,new THREE.BoxGeometry(.14,.05,.04),opts.tail||L(0xff3030),0,.88,.86);
  /* courier top box on a rack */
  add(g,new THREE.BoxGeometry(.32,.025,.32),black,0,.99,.68);
  const crate=add(g,new THREE.BoxGeometry(.46,.36,.42),cream,0,1.19,.7);
  add(g,new THREE.BoxGeometry(.465,.06,.425),body,0,1.27,.7);
  /* the front end: steering head pivot, raked */
  const rake=new THREE.Group();rake.position.set(0,.98,-.5);rake.rotation.x=.38;g.add(rake);
  const steer=new THREE.Group();rake.add(steer);
  const forkLen=.71;
  for(const s of[-1,1])add(steer,new THREE.CylinderGeometry(.028,.028,forkLen,8),chrome,s*.09,-forkLen/2,0);
  const front=wheel(),fh=new THREE.Group();fh.position.set(0,-forkLen,0);fh.rotation.x=-.38;fh.add(front);steer.add(fh);
  add(steer,new THREE.BoxGeometry(.16,.04,.42),body,0,-forkLen+.36,.0,-.38+.2);
  /* headlight, number board, bars with grips, mirrors */
  const hl=add(steer,new THREE.CylinderGeometry(.09,.1,.1,14),black,0,-.02,-.12,Math.PI/2-.38);
  add(steer,new THREE.CircleGeometry(.08,14),opts.head||L(0xfff6dc),0,-.02-.02,-.175).rotation.y=Math.PI;
  const yoke=new THREE.Group();yoke.position.set(0,.06,.02);yoke.rotation.x=-.38;steer.add(yoke);
  add(yoke,new THREE.CylinderGeometry(.018,.018,.7,8),black,0,.08,.08,0,0,Math.PI/2);
  for(const s of[-1,1]){add(yoke,new THREE.CylinderGeometry(.03,.03,.13,8),tyre,s*.38,.08,.08,0,0,Math.PI/2);
    if(!opts.noMirrors)tube(yoke,V(s*.26,.08,.08),V(s*.32,.32,.04),.008,black);
    if(!opts.noMirrors)add(yoke,new THREE.BoxGeometry(.12,.06,.02),black,s*.33,.34,.04,0,s*-.25);}
  /* the live dash sits on the bars and turns with them */
  if(opts.dash){const d=add(yoke,new THREE.PlaneGeometry(.3,.15),new THREE.MeshBasicMaterial({map:opts.dash}),0,.2,.12,-.7);
    add(yoke,new THREE.BoxGeometry(.34,.025,.12),black,0,.29,.08,-.3);}
  return{g,steer,front,rear,R,crate,yoke};
}
