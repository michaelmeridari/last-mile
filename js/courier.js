/* ---------- the courier ----------
   One jointed character for everybody: your own body in first person (without the head, which is where the
   camera is), and your mate's in co-op. Joints are worked out every frame: hands go to the grips and feet to
   the pegs, so arms bend by themselves as the bars turn. Same axes as the bike: -z forward, feet at y=0. */
const HAIRDOS=[['Short, brown',0x4a3222,0],['Short, dark',0x1c1a1c,0],['Short, grey',0x9a9690,0],['Long, brown',0x5a3a24,1],['Long, red',0x9a3c1c,1],['Long, fair',0xd0a860,1],['Long, dark',0x201a1e,1]];
const C_JKT=new THREE.Color(.145,.175,.235),C_JKT2=new THREE.Color(.10,.12,.165),C_CRM=new THREE.Color(.80,.76,.66),C_ORG=new THREE.Color(.82,.42,.12),C_LEA=new THREE.Color(.105,.098,.10),C_LEA2=new THREE.Color(.16,.15,.15),C_DEN=new THREE.Color(.17,.19,.225),C_DEN2=new THREE.Color(.12,.135,.165),C_SKIN=new THREE.Color(.86,.64,.50);
const courierMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x1a1a1a,shininess:18,side:THREE.DoubleSide}),{key:'courier',color:'diffuseColor.rgb*=.93+.10*vn(vWP.xz*31.+vWP.y*47.);'});
/* skin a tube through a list of ellipses: [x,y,z, rx,rz, colour] */
function loft(p,rings,seg,capA,capB){const n=seg||16,k0=p.k,cc=new THREE.Color(),down=rings[rings.length-1][1]<rings[0][1];
  rings.forEach((r,j)=>{const a=rings[Math.max(0,j-1)],b=rings[Math.min(rings.length-1,j+1)],dy=b[1]-a[1]||1e-3,sl=((b[3]+b[4])-(a[3]+a[4]))/2/dy;
    for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t);let nx=c/r[3],nz=s/r[4],l=Math.hypot(nx,nz);nx/=l;nz/=l;const ny=clamp(-sl,-1.5,1.5),m=Math.hypot(nx,ny,nz);cc.copy(r[5]);p.v(r[0]+c*r[3],r[1],r[2]+s*r[4],nx/m,ny/m,nz/m,cc);
      if(i&&j){const q=k0+j*(n+1)+i;down?p.i.push(q-n-2,q-n-1,q-1,q-n-1,q,q-1):p.i.push(q-n-2,q-1,q-n-1,q-n-1,q-1,q);}}});
  for(const[on,j,d]of[[capA,0,-1],[capB,rings.length-1,1]])if(on){const r=rings[j],e=p.k;p.v(r[0],r[1],r[2],0,d,0,r[5]);for(let i=0;i<=n;i++){const t=i/n*Math.PI*2;p.v(r[0]+Math.cos(t)*r[3],r[1],r[2]+Math.sin(t)*r[4],0,d,0,r[5]);if(i)p.i.push(e,e+i,e+i+1);}}}
const blob=(p,c,r,col,rx,ry,rz)=>p.geo(new THREE.SphereGeometry(1,16,12),(C,x,y,z)=>C.copy(col),new THREE.Matrix4().compose(new THREE.Vector3(...c),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(...r)));
const ARM=[.335,.325],LEG=[.45,.445];
const _cg={};
/* limbs hang down -y from their joint, with -z as the front */
function courierGeo(k){if(_cg[k])return _cg[k];const p=new GB(),L=(...r)=>loft(p,r,14);
  if(k==='upper'){blob(p,[0,0,0],[.078,.080,.080],C_JKT);L([0,-.01,0,.055,.057,C_JKT],[0,-.045,0,.0705,.0725,C_JKT],[0,-.10,0,.069,.071,C_JKT],[0,-.13,0,.0685,.0705,C_ORG],[0,-.165,0,.067,.069,C_ORG],[0,-.167,0,.066,.068,C_JKT],[0,-.28,0,.058,.061,C_JKT],[0,-ARM[0],0,.056,.058,C_JKT]);}
  if(k==='fore'){blob(p,[0,.004,0],[.053,.053,.055],C_JKT);blob(p,[0,-.012,.040],[.036,.055,.034],C_JKT2);L([0,0,0,.057,.059,C_JKT],[0,-.09,0,.0585,.060,C_JKT],[0,-.13,0,.057,.0585,C_CRM],[0,-.165,0,.0555,.057,C_CRM],[0,-.167,0,.0545,.056,C_JKT],[0,-.30,0,.048,.050,C_JKT],[0,-ARM[1]-.01,0,.0475,.0495,C_JKT2]);}
  if(k==='thigh'){blob(p,[0,.012,0],[.088,.082,.091],C_DEN);L([0,.02,0,.094,.098,C_DEN],[0,-.15,-.004,.087,.093,C_DEN],[0,-.32,-.006,.071,.076,C_DEN],[0,-LEG[0],0,.061,.064,C_DEN]);}
  if(k==='shin'){blob(p,[0,.004,0],[.057,.058,.060],C_DEN);blob(p,[0,-.012,-.046],[.042,.066,.036],C_LEA2);L([0,0,0,.0615,.065,C_DEN],[0,-.12,.012,.062,.069,C_DEN],[0,-.21,.008,.056,.061,C_DEN2],[0,-.212,.008,.066,.071,C_LEA],[0,-.235,.007,.067,.072,C_LEA],[0,-.34,.002,.056,.060,C_LEA],[0,-LEG[1],0,.052,.058,C_LEA]);p.cbox(0,-.25,-.068,.05,.02,.012,C_ORG);}
  if(k==='boot'){blob(p,[0,.0,.004],[.054,.058,.062],C_LEA);blob(p,[0,-.035,-.075],[.050,.045,.105],C_LEA);blob(p,[0,-.030,-.15],[.047,.038,.050],C_LEA2);p.box(-.049,-.088,-.195,.049,-.062,.062,C_LEA2,true);p.box(-.047,-.10,-.005,.047,-.062,.064,C_LEA,true);p.cbox(0,.008,-.055,.108,.018,.05,C_LEA2);}
  if(k==='pelvis'){L([0,.13,0,.150,.108,C_DEN2],[0,.10,0,.158,.115,C_LEA],[0,.075,0,.158,.115,C_LEA],[0,.07,0,.155,.113,C_DEN],[0,-.02,.008,.165,.125,C_DEN],[0,-.085,.008,.135,.105,C_DEN],[0,-.12,.005,.07,.06,C_DEN]);p.cbox(0,.088,-.118,.05,.036,.012,new THREE.Color(.75,.62,.3));}
  if(k==='torso'){ /* origin at the hips; shoulders .435 up */
    L([0,.035,0,.176,.128,C_JKT2],[0,.06,0,.178,.130,C_JKT2],[0,.065,0,.174,.126,C_JKT],[0,.16,0,.166,.118,C_JKT],[0,.26,-.006,.180,.126,C_JKT],[0,.262,-.006,.183,.129,C_CRM],[0,.30,-.008,.188,.131,C_CRM],[0,.302,-.008,.186,.129,C_JKT],[0,.36,-.004,.190,.124,C_JKT],[0,.41,.002,.172,.106,C_JKT],[0,.45,.006,.125,.082,C_JKT],[0,.475,.004,.078,.070,C_JKT2],[0,.525,-.006,.074,.072,C_JKT2],[0,.527,-.006,.062,.060,C_ORG],[0,.515,-.006,.02,.02,C_ORG]);
    for(let y=.09;y<.44;y+=.022)p.cbox(0,y,-.129+(y>.33?(y-.33)*.35:0)-(y>.25&&y<.36?.007:0),.012,.013,.012,C_CRM);p.box(-.13,.10,-.128,-.05,.112,-.112,C_JKT2);p.box(.05,.10,-.128,.13,.112,-.112,C_JKT2);
    p.cbox(-.085,.215,-.112,.055,.04,.012,C_ORG);p.cbox(-.085,.215,-.119,.035,.008,.006,C_CRM);}
  if(k==='bag'){p.box(-.15,.07,.115,.15,.43,.27,C_ORG,true);p.box(-.155,.33,.11,.155,.445,.28,C_LEA2,true);p.box(-.11,.13,.268,.11,.27,.285,C_CRM,true);for(const s of[-1,1]){p.box(s*.10-.02,.40,-.13,s*.10+.02,.455,.13,C_LEA2,true);p.box(s*.11-.02,.12,-.142,s*.11+.02,.42,-.122,C_LEA2,true);}}
  if(k==='mitt'){blob(p,[0,-.055,0],[.024,.050,.044],C_LEA);blob(p,[0,-.012,0],[.030,.028,.036],C_LEA2);for(let f=0;f<4;f++){const z=-.030+f*.019;p.tube([0,-.090,z],[.003,-.125,z-.004],.0105,.0100,7,C_LEA2);p.tube([.003,-.125,z-.004],[.014,-.146,z-.002],.0100,.0085,7,C_LEA);blob(p,[-.013,-.086,z],[.010,.013,.010],C_ORG);}p.tube([.006,-.040,-.036],[.012,-.085,-.056],.013,.0105,7,C_LEA);p.tube([0,.010,0],[0,-.006,0],.040,.040,12,C_ORG);}
  return _cg[k]=p.build();}
function helmetGeo(col){const p=new GB(),K=new THREE.Color(col),D=new THREE.Color(.03,.035,.045);
  p.geo(new THREE.SphereGeometry(.148,26,20),(C,x,y,z)=>{const vis=z<-.035&&y>-.045&&y<.055,st=Math.abs(x)<.022&&!vis;C.copy(vis?D:st?C_CRM:y<-.095?C_LEA2:K);},new THREE.Matrix4().makeScale(.90,1.0,1.06));
  p.geo(new THREE.SphereGeometry(.151,24,8,0,Math.PI*2,1.18,.56),(C)=>C.copy(D),new THREE.Matrix4().makeScale(.905,1.0,1.065).multiply(new THREE.Matrix4().makeRotationX(-.04)));   /* visor band */
  blob(p,[0,-.080,-.108],[.078,.042,.055],K);for(let i=-2;i<=2;i++)p.cbox(i*.018,-.080,-.163+Math.abs(i)*.004,.008,.026,.006,D);
  for(const s of[-1,1]){const m=new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(s*.133,-.002,-.012);p.geo(new THREE.CylinderGeometry(.026,.026,.02,14),C_LEA2,m);}
  p.tube([0,-.125,.01],[0,-.20,.02],.058,.062,14,C_ORG);return p.build();}
function faceGeo(h,cap){const p=new GB(),H=new THREE.Color(HAIRDOS[h][1]),W=new THREE.Color(.93,.92,.9),D=new THREE.Color(.10,.08,.08),B=new THREE.Color(cap),S2=C_SKIN.clone().multiplyScalar(.88);
  blob(p,[0,.0,0],[.088,.115,.100],C_SKIN);blob(p,[0,-.062,-.030],[.062,.052,.066],C_SKIN);blob(p,[0,-.012,-.104],[.013,.022,.018],S2);for(const s of[-1,1]){blob(p,[s*.034,.016,-.087],[.0165,.0115,.012],W);blob(p,[s*.034,.015,-.0965],[.0075,.009,.005],D);p.cbox(s*.034,.040,-.094,.034,.007,.012,H);blob(p,[s*.088,-.005,.006],[.012,.026,.017],S2);}
  for(let k=-3;k<=3;k++)p.cbox(k*.0075,-.060+k*k*.0011,-.0955+k*k*.0006,.0082,.0065,.008,new THREE.Color(.62,.30,.27));for(const s of[-1,1])blob(p,[s*.050,-.028,-.072],[.017,.013,.012],new THREE.Color(.90,.60,.49));p.tube([0,-.07,.012],[0,-.20,.02],.048,.055,12,C_SKIN);p.tube([0,-.145,.01],[0,-.195,.012],.066,.074,14,C_ORG);
  /* hair, and a courier's cap in the bike's colour */
  blob(p,[0,.026,.022],[.099,.112,.104],H);if(HAIRDOS[h][2]){for(const s of[-1,1])blob(p,[s*.072,-.055,.030],[.034,.115,.050],H);blob(p,[0,-.085,.070],[.080,.135,.045],H);}
  p.geo(new THREE.SphereGeometry(.108,20,10,0,Math.PI*2,0,1.45),B,new THREE.Matrix4().makeScale(1,.92,1.06).setPosition(0,.050,.006));p.tube([0,.058,.006],[0,.070,.006],.110,.109,20,B);p.geo(new THREE.CylinderGeometry(.078,.078,.010,20,1,false,Math.PI*.5,Math.PI),B,new THREE.Matrix4().makeRotationX(-.12).setPosition(0,.058,-.085));p.cbox(0,.092,-.108,.040,.028,.012,C_CRM);
  return p.build();}

const _ca=new THREE.Vector3(),_cb=new THREE.Vector3(),_cc=new THREE.Vector3(),_cd=new THREE.Vector3(),_cm=new THREE.Matrix4(),_cY=new THREE.Vector3(),_cX=new THREE.Vector3(),_cZ=new THREE.Vector3();
/* lay a limb from a to b, its front turned towards f */
function layLimb(m,a,b,len,f){_cY.subVectors(a,b);const l=_cY.length()||1e-4;_cY.divideScalar(l);_cX.crossVectors(f,_cY);if(_cX.lengthSq()<1e-6)_cX.set(1,0,0);_cX.normalize();_cX.negate();_cZ.crossVectors(_cX,_cY);
  _cm.makeBasis(_cX,_cY,_cZ);m.position.copy(a);m.quaternion.setFromRotationMatrix(_cm);m.scale.set(1,l/len,1);}
/* the middle joint: l1 from a, l2 from c, bending towards pole; pulls c in if it's out of reach */
function bend(a,c,l1,l2,pole,out){_ca.subVectors(c,a);let d=_ca.length();const mx=(l1+l2)*.997;if(d>mx){c.copy(a).addScaledVector(_ca,mx/d);d=mx;_ca.subVectors(c,a);}_ca.divideScalar(d);const x=(d*d+l1*l1-l2*l2)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  _cb.copy(pole).addScaledVector(_ca,-pole.dot(_ca)).normalize();return out.copy(a).addScaledVector(_ca,x).addScaledVector(_cb,h);}
const _V=(x,y,z)=>new THREE.Vector3(x,y,z),FWD=_V(0,0,-1);
/* where a gloved hand on the grip meets the sleeve, in the bars' own space (see riderHand) */
const wristOnBar=s=>_V(s*.408,.118,.262);

function makeCourier(o){
  o=o||{};const g=new THREE.Group(),M=k=>{const m=new THREE.Mesh(courierGeo(k),courierMat);m.frustumCulled=false;g.add(m);return m;};
  const c={g,fp:!!o.fp,torso:M('torso'),pelvis:M('pelvis'),ua:[M('upper'),M('upper')],fa:[M('fore'),M('fore')],th:[M('thigh'),M('thigh')],sh:[M('shin'),M('shin')],boot:[M('boot'),M('boot')],mitt:[M('mitt'),M('mitt')],down:0,wv:0};
  c.mitt[1].scale.x=1;
  if(!o.fp){const bg=new THREE.Mesh(courierGeo('bag'),courierMat);c.torso.add(bg);c.head=new THREE.Group();g.add(c.head);c.helmet=new THREE.Mesh(helmetGeo(o.col||BIKE_COL),new THREE.MeshPhongMaterial({vertexColors:true,specular:0x777777,shininess:70}));c.face=new THREE.Mesh(faceGeo(o.hair||0,o.col||BIKE_COL),courierMat);c.head.add(c.helmet,c.face);}
  c.H=[_V(0,0,0),_V(0,0,0)];c.sho=[_V(0,0,0),_V(0,0,0)];c.wr=[_V(0,0,0),_V(0,0,0)];c.an=[_V(0,0,0),_V(0,0,0)];c.j=_V(0,0,0);
  return c;}
/* put the trunk on its hips, leaning by `lean` (radians, forwards) and turned by `tw` */
function courierTrunk(c,x,y,z,lean,tw){c.torso.position.set(x,y,z);c.torso.rotation.set(-lean,tw||0,0,'YXZ');c.pelvis.position.set(x,y-.02,z);c.pelvis.rotation.set(-lean*.25,(tw||0)*-.4,0);c.torso.updateMatrix();
  for(const i of[0,1])c.sho[i].set((i?1:-1)*.178,.405,.004).applyMatrix4(c.torso.matrix);
  if(c.head){_cd.set(0,.655,-.012).applyMatrix4(c.torso.matrix);c.head.position.copy(_cd);}}
function courierArms(c,swap){const P1=c.pole||(c.pole=_V(0,0,0));for(const i of[0,1]){const s=i?1:-1;swap&&swap[i]?P1.set(s*.9,-.2,.25):c.onFoot?P1.set(s*.22,-.15,1):P1.set(s*.55,-.85,.25);const e=bend(c.sho[i],c.wr[i],ARM[0],ARM[1],P1,c.j);layLimb(c.ua[i],c.sho[i],e,ARM[0],FWD);layLimb(c.fa[i],e,c.wr[i],ARM[1],FWD);
    if(c.mitt[i].visible){c.mitt[i].position.copy(c.wr[i]);c.mitt[i].quaternion.copy(c.fa[i].quaternion);c.mitt[i].scale.set(s<0?1:-1,1,1);}}}
function courierLegs(c,hx,hy,hz,out){const P1=c.pole2||(c.pole2=_V(0,0,0));for(const i of[0,1]){const s=i?1:-1;_cc.set(hx+s*.088,hy-.035,hz);const hip=c.H[i].copy(_cc);P1.set(s*out,.25,-1);const k=bend(hip,c.an[i],LEG[0],LEG[1],P1,c.j);_cd.set(s*out*.5,0,-1);layLimb(c.th[i],hip,k,LEG[0],_cd);layLimb(c.sh[i],k,c.an[i],LEG[1],_cd);c.boot[i].position.copy(c.an[i]);}}
/* on the bike: c.g is a child of bk.g. stop: 0 rolling, 1 at a standstill with a foot down */
function courierRide(c,bk,dt,stop,wave){c.onFoot=false;
  c.down+=((stop?1:0)-c.down)*Math.min(1,dt*7);const d=c.down,tm=FX.time.value;
  courierTrunk(c,0,.965,.44,-.045+.02*Math.sin(tm*1.4),0);
  for(const p of[bk.yoke,bk.steer,bk.yoke.parent.parent])p.updateMatrix();
  for(const i of[0,1]){const s=i?1:-1;c.wr[i].copy(wristOnBar(s)).applyMatrix4(bk.yoke.matrix).applyMatrix4(bk.steer.matrix).applyMatrix4(bk.yoke.parent.parent.matrix);c.mitt[i].visible=false;}
  if(wave){c.wr[0].set(-.46+.07*Math.sin(tm*9),1.86,.30);c.mitt[0].visible=true;}if(bk.hands)bk.hands[0].visible=!wave;
  courierArms(c,wave?[1,0]:null);
  c.an[0].set(lerp(-.215,-.36,d),lerp(.415,.10,d),lerp(.13,.20,d));c.an[1].set(.215,.415,.13);
  courierLegs(c,0,.965,.44,.42);c.boot[0].rotation.set(0,lerp(.12,.25,d),0);c.boot[1].rotation.set(-.05,-.12,0);
  if(c.head){c.helmet.visible=true;c.face.visible=false;c.head.rotation.set(0,-(bk.steer.rotation.y||0)*-1.2,0);}
}
/* on foot: ph counts pi per step, amp 0 standing .. 1.3 running */
function courierWalk(c,ph,amp,wave){c.onFoot=true;
  const a=Math.min(1.35,amp),tm=FX.time.value,b=Math.sin(tm*1.4)*.004,run=clamp((a-1)/.35,0,1),y=.982-.022*a+Math.abs(Math.cos(ph))*.028*a+b-run*.02,sn=Math.sin(ph),cs=Math.cos(ph);
  courierTrunk(c,0,y,0,.03*a+run*.12,sn*.09*a);
  for(const i of[0,1]){const s=i?1:-1,q=s*sn,sh=c.sho[i];c.mitt[i].visible=true;c.wr[i].set(sh.x+s*(.055+.02*a),sh.y-.615+.10*Math.abs(q)*a+run*.17,sh.z-.05+q*.27*a-run*.10);
    /* feet: planted while going back, lifted while coming forward */
    const lift=Math.max(0,s*-cs)*a;c.an[i].set(s*(.095-.012*a),.10+lift*(.085+run*.10),-q*.31*a+(1-a*.6)*0);c.boot[i].rotation.set(clamp(q*.30*a-lift*.35,-.7,.5),-s*.10,0);}
  if(c.carry)for(const i of[0,1])c.wr[i].set((i?1:-1)*(c.carry+.035),c.carryY+Math.abs(sn)*.012*a,-.44);
  if(wave&&!c.carry){c.wr[1].set(c.sho[1].x+.20+.08*Math.sin(tm*9),c.sho[1].y+.52,c.sho[1].z-.10);}
  courierArms(c,wave&&!c.carry?[0,1]:null);courierLegs(c,0,y,0,.10);
  if(c.head){c.helmet.visible=false;c.face.visible=true;c.head.rotation.set(0,Math.sin(tm*.4)*.18*(1-Math.min(1,a)),0);}
}

/* ---- your own body ---- */
let MYSELF=null;
function updateMyself(dt){
  if(!OWNBIKE)return;
  if(!MYSELF){MYSELF={ride:makeCourier({fp:true}),walk:makeCourier({fp:true})};OWNBIKE.fp.g.add(MYSELF.ride.g);scene.add(MYSELF.walk.g);}
  const{ride,walk}=MYSELF;ride.g.visible=!P.foot;walk.g.visible=P.foot;
  if(!P.foot)courierRide(ride,OWNBIKE.fp,dt,P.v<.6&&!(P.rev>.1),false);
  else{const mv=clamp(COOP.walk||0,0,1.3);MYSELF.amp=lerp(MYSELF.amp||0,mv,Math.min(1,dt*9));courierWalk(walk,FT.bob,MYSELF.amp,(COOP.waveT=(COOP.waveT||0)-dt)>0);
    const y=FT.yaw,bk=.13+Math.max(0,-FT.pitch)*.05;walk.g.position.set(FT.x+Math.sin(y)*bk,(FT.y||0)+.01,FT.z+Math.cos(y)*bk);walk.g.rotation.y=y;}
}
