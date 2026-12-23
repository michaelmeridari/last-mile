/* ---------- bike (first-person) ---------- */
const rig=new THREE.Group();scene.add(rig);
const leanG=new THREE.Group();rig.add(leanG);
const head=new THREE.Group();head.rotation.order='YXZ';leanG.add(head);head.add(camera);
const dark=new THREE.MeshLambertMaterial({color:0x17181f}),dark2=new THREE.MeshLambertMaterial({color:0x26283a});
const bike=new THREE.Group();leanG.add(bike);
/* working mirrors: a small rear-facing camera renders to a texture; each mirror shows its half, flipped */
const mirRT=new THREE.WebGLRenderTarget(768,288);
const rearCam=new THREE.PerspectiveCamera(50,480/180,.9,9000);rearCam.position.set(0,-.05,.3);rearCam.rotation.y=Math.PI;leanG.add(rearCam);
const mirMat=new THREE.MeshBasicMaterial({map:mirRT.texture});
function mirGeo(u0,u1){const g=new THREE.PlaneGeometry(.12,.046);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)<.5?u0:u1);return g;}
{
  const fair=new THREE.Mesh(new THREE.BoxGeometry(.78,.3,.55),dark2);fair.position.set(0,-.86,-.82);fair.rotation.x=-.35;bike.add(fair);fair.userData.proxy=1;
  const tank=new THREE.Mesh(new THREE.BoxGeometry(.5,.25,.5),dark);tank.position.set(0,-.9,-.35);bike.add(tank);tank.userData.proxy=1;
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.8,8),dark);bar.rotation.z=Math.PI/2;bar.position.set(0,-.56,-.62);bike.add(bar);bar.userData.proxy=1;
  for(const s of[-1,1]){
    const grip=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.14,8),new THREE.MeshLambertMaterial({color:0x0b0b0f}));grip.rotation.z=Math.PI/2;grip.position.set(s*.44,-.58,-.6);bike.add(grip);grip.userData.proxy=1;
    const stalk=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.22,6),dark);stalk.position.set(s*.33,-.46,-.68);stalk.rotation.z=s*.6;bike.add(stalk);stalk.userData.proxy=1;
    const mir=new THREE.Mesh(new THREE.BoxGeometry(.13,.055,.02),new THREE.MeshBasicMaterial({color:0x17181f}));mir.position.set(s*.4,-.37,-.7);mir.rotation.y=s*-.25;bike.add(mir);mir.userData.proxy=1;
    const glass=new THREE.Mesh(s<0?mirGeo(1,.5):mirGeo(.5,0),mirMat);glass.position.z=.011;mir.add(glass);
    const knob=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.04,10),new THREE.MeshLambertMaterial({color:0xe0b020}));knob.position.set(s*.12,-.61,-.58);bike.add(knob);
  }
  const arc=new THREE.Mesh(new THREE.TorusGeometry(.26,.008,6,40,Math.PI),new THREE.MeshBasicMaterial({color:0x0a0a10}));arc.position.set(0,-.42,-.98);bike.add(arc);arc.userData.proxy=1;
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.6,.3),new THREE.MeshBasicMaterial({color:0x8899cc,transparent:true,opacity:.08,side:THREE.DoubleSide}));scr.position.set(0,-.55,-.95);scr.rotation.x=-.5;bike.add(scr);scr.userData.proxy=1;
}
const dashC=document.createElement('canvas');dashC.width=1024;dashC.height=512;const dctx=dashC.getContext('2d');dctx.scale(2,2);
const dashT=new THREE.CanvasTexture(dashC);dashT.anisotropy=renderer.capabilities.getMaxAnisotropy();
const dash=new THREE.Mesh(new THREE.PlaneGeometry(.4,.2),new THREE.MeshBasicMaterial({map:dashT}));dash.position.set(0,-.51,-.8);dash.rotation.x=-.5;bike.add(dash);
bike.position.set(0,-.06,-.12);bike.scale.setScalar(.85);
/* radio tuning dial: pops up beside the right-hand knob */
const dialC=document.createElement('canvas');dialC.width=dialC.height=256;const dlx=dialC.getContext('2d');
const dialT=new THREE.CanvasTexture(dialC);dialT.anisotropy=renderer.capabilities.getMaxAnisotropy();
const dial=new THREE.Mesh(new THREE.CircleGeometry(.08,48),new THREE.MeshBasicMaterial({map:dialT,transparent:true}));
dial.position.set(.3,-.37,-.62);dial.rotation.set(-.35,-.2,0);dial.scale.setScalar(.001);bike.add(dial);
const dialAng=f=>(-215+(f-FMIN)/(FMAX-FMIN)*250)*Math.PI/180;
function drawDial(){
  const g=dlx,c=128;g.clearRect(0,0,256,256);
  g.fillStyle='#0b0d18';g.beginPath();g.arc(c,c,124,0,7);g.fill();g.strokeStyle='#ffb347';g.lineWidth=5;g.beginPath();g.arc(c,c,120,0,7);g.stroke();
  g.strokeStyle='#4a5468';g.fillStyle='#8a93a8';g.font='700 15px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';
  for(let f=88;f<=108;f++){const a=dialAng(f),big=f%4===0,r1=big?92:100;g.lineWidth=big?3:2;g.beginPath();g.moveTo(c+Math.cos(a)*r1,c+Math.sin(a)*r1);g.lineTo(c+Math.cos(a)*108,c+Math.sin(a)*108);g.stroke();
    if(big)g.fillText(f,c+Math.cos(a)*76,c+Math.sin(a)*76);}
  const oa=dialAng(FMIN);g.fillStyle='#ff6a5a';g.font='800 13px Rubik, sans-serif';g.fillText('OFF',c+Math.cos(oa)*80,c+Math.sin(oa)*80+4);
  for(const st of STATIONS){const a=dialAng(st.f);g.fillStyle='#5fe3ff';g.beginPath();g.arc(c+Math.cos(a)*114,c+Math.sin(a)*114,5,0,7);g.fill();}
  const a=dialAng(radio.freq);g.strokeStyle='#ff4a3a';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(c,c);g.lineTo(c+Math.cos(a)*110,c+Math.sin(a)*110);g.stroke();
  g.fillStyle='#23202f';g.beginPath();g.arc(c,c,46,0,7);g.fill();
  g.fillStyle='#fff';g.font='italic 900 28px Rubik, sans-serif';g.fillText(radio.freq<OFF_BELOW?'OFF':radio.freq.toFixed(1),c,c-6);
  g.fillStyle=radio.st>=0?'#5fe3ff':'#8a93a8';g.font='700 11px Rubik, sans-serif';const nm=radio.st>=0?STATIONS[radio.st].name:(radio.freq<OFF_BELOW?'':'static');g.fillText(nm,c,c+18);
  dialT.needsUpdate=true;radio.dirty=false;
}
const hl=new THREE.SpotLight(0xfff1d6,1.5,170,.38,.6,1);hl.position.set(0,-.8,-1);leanG.add(hl);
const hlT=new THREE.Object3D();hlT.position.set(0,-1.6,-40);leanG.add(hlT);hl.target=hlT;

/* rain */
const RN=1600,rainPos=new Float32Array(RN*6);
const rainG=new THREE.BufferGeometry();rainG.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rainMat=new THREE.LineBasicMaterial({color:0xaab8e0,transparent:true,opacity:0});
const rainL=new THREE.LineSegments(rainG,rainMat);rainL.frustumCulled=false;scene.add(rainL);
let RAIN_Y=0;
function resetDrop(i,cx,cz,top){let x,z,n=0;do{x=cx+rr(-40,40);z=cz+rr(-40,40);n++;}while((Math.hypot(x-P.pos.x,z-P.pos.z)<5||underRoof(x,z))&&n<6);
  /* nowhere dry to fall this time: park it out of sight until its next turn */
  const y=underRoof(x,z)?RAIN_Y-60:RAIN_Y+(top?rr(0,30):rr(26,34));rainPos.set([x,y,z,x+.05,y+.9,z],i*6);}
