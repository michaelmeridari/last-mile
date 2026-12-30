/* ---------- the courier bike: built here, in the same chunky style as the kits ----------
   Nose points along -z, wheels on the ground at y=0. The fork, front wheel and bars sit in
   their own group, so they really turn when you steer.
   opts: head/tail lamp materials, dash (canvas texture), mirrorGlass(side) for working mirrors,
   gloves (first person), stand (parked). Returns the parts the game animates. */
const BIKE_COL=0xe8812a;   /* courier orange */
function lastMileDecal(){
  const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');
  g.fillStyle='#f3e6c8';g.fillRect(0,0,256,128);g.fillStyle='#e8812a';g.fillRect(0,96,256,14);
  g.fillStyle='#1b1230';g.font='900 46px Rubik, sans-serif';g.textAlign='center';g.fillText('LAST',128,50);g.fillText('MILE',128,90);
  return new THREE.CanvasTexture(c);
}
/* a gloved hand closed round the grip, with the cuff and sleeve running back to the rider.
   Built along the grip: u runs outwards, the fingers curl over the top and round the front. */
/* G: the gloves, from GLOVES in style.js */
function riderHand(s,G){
  const p=new GB(),A=[s*.332,.100,.117],B=[s*.448,.111,.142],lea=G?G.a:new THREE.Color(.105,.098,.10),lea2=G?G.b:new THREE.Color(.16,.15,.15),org=G?G.c:new THREE.Color(.82,.42,.12),tip=G&&G.t?new THREE.Color(.86,.64,.50):null,slv=new THREE.Color(.145,.175,.235),cream=new THREE.Color(.80,.76,.66);
  const at=t=>[lerp(A[0],B[0],t),lerp(A[1],B[1],t),lerp(A[2],B[2],t)];
  const ell=(c,r,col,rx,ry,rz)=>{const g=new THREE.SphereGeometry(1,14,10),m=new THREE.Matrix4().compose(new THREE.Vector3(...c),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(...r));p.geo(g,(C,x,y,z)=>{C.copy(col).multiplyScalar(.86+.22*vnoise(x*160,z*160+y*90));},m);};
  /* four fingers: three joints each, knuckle on top, tip tucked under the front of the bar */
  if(G&&G.mt)winterGrip(ell,at,p,G);else for(let f=0;f<4;f++){const c=at(.12+f*.245),R=.047,r=[.0128,.0135,.013,.0112][f],J=[[.012,.050],[-.030,.044],[-.050,.004],[-.034,-.030]].map(q=>[c[0],c[1]+q[1],c[2]+q[0]+.004]);
    for(let k=0;k<3;k++){p.tube(J[k],J[k+1],r*(1-k*.06),r*(.96-k*.08),8,tip&&k?tip:k===1?lea2:lea);ell(J[k+1],[r*1.02*(1-k*.07),r*1.02*(1-k*.07),r*1.02*(1-k*.07)],tip&&k?tip:lea);}
    ell([c[0],c[1]+.0485,c[2]+.017],G&&G.bare?[.0128,.0085,.021]:[.0138,.0100,.020],org);}
  /* back of the hand sloping up from the wrist to the knuckles, palm heel behind the grip */
  const m=at(.5);ell([m[0],m[1]+.034,m[2]+.050],[.054,.024,.050],lea,.42);ell([m[0],m[1]+.004,m[2]+.046],[.050,.030,.030],lea2,.3);
  if(!(G&&G.bare))p.cbox(m[0],m[1]+.058,m[2]+.048,.062,.004,.040,lea2);
  /* thumb round the inside end */
  const t=at(-.02);p.tube([t[0]+s*.012,t[1]+.022,t[2]+.046],[t[0]-s*.004,t[1]+.006,t[2]+.012],.0155,.0145,8,lea);p.tube([t[0]-s*.004,t[1]+.006,t[2]+.012],[t[0]+s*.004,t[1]-.022,t[2]-.018],.0142,.0115,8,tip||lea2);ell([t[0]+s*.012,t[1]+.022,t[2]+.046],[.0157,.0157,.0157],lea);ell([t[0]-s*.004,t[1]+.006,t[2]+.012],[.0147,.0147,.0147],lea);ell([t[0]+s*.004,t[1]-.022,t[2]-.018],[.0117,.0117,.0117],tip||lea2);
  /* cuff and strap; the sleeve is the courier's (courier.js) */
  const w0=[m[0]+s*.004,m[1]+.020,m[2]+.088],w1=[m[0]+s*.020,m[1]+.006,m[2]+.150];
  ell([w1[0]+s*.004,w1[1]-.002,w1[2]+.004],G&&G.bare?[.032,.032,.034]:[.043,.042,.044],lea);   /* rounds the wrist off, whichever way the sleeve comes in */
  if(G&&G.gl)p.tube(w0,[w1[0]+s*.012*G.gl,w1[1]-.008*G.gl,w1[2]+.075*G.gl],.040,.060,14,lea2);if(G&&G.bare)p.tube(w0,w1,.031,.034,14,lea);else p.tube(w0,w1,.036,.047,14,lea);if(!(G&&G.bare))p.tube([lerp(w0[0],w1[0],.35),lerp(w0[1],w1[1],.35),lerp(w0[2],w1[2],.35)],[lerp(w0[0],w1[0],.62),lerp(w0[1],w1[1],.62),lerp(w0[2],w1[2],.62)],.0425,.0455,14,org);
  const g=new THREE.Mesh(p.build(),new THREE.MeshPhongMaterial({vertexColors:true,specular:0x1a1a1a,shininess:18,side:THREE.DoubleSide}));return g;
}
function makeCourierBike(opts){
  opts=opts||{};
  const soft={mirs:[],spr:[],fork:[]},L=(c,flat)=>new THREE.MeshLambertMaterial({color:c,flatShading:!!flat});
  /* paint and metal show the sky; the tyres and the seat have the grain of the real thing */const S=(c,flat,f0,k)=>shineFX(new THREE.MeshPhongMaterial({color:c,flatShading:!!flat,specular:0x222222,shininess:50}),f0,k),G=(c,kind,flat)=>worldFX(new THREE.MeshPhongMaterial({color:c,flatShading:!!flat,specular:0x080808,shininess:12}),{photo:kind,photoL:1,key:'hack',beam:false});
  const body=S(opts.col||BIKE_COL,true,.05,.5),black=L(0x1b1c22),grey=S(0x55596a,false,.10,.4),chrome=S(0x9aa0ad,false,.42,.4),tyre=G(0x121216,'concrete'),seatM=G(0x24252c,'leather',true),cream=L(0xf3e6c8),ind=[new THREE.MeshBasicMaterial({color:0xa8641a}),new THREE.MeshBasicMaterial({color:0xa8641a})],glove=L(0xb9854f,true),jacket=L(0x3a4a6a,true),mirFace=new THREE.MeshBasicMaterial({color:0x8fa3b8});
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
    add(w,new THREE.CylinderGeometry(R-.13,R-.13,.05,18),grey,0,0,0,0,0,Math.PI/2);
    for(let k=0;k<3;k++){const s=add(w,new THREE.BoxGeometry(.08,.36,.035),chrome,0,0,0);s.rotation.x=k*Math.PI/3;}
    add(w,new THREE.CylinderGeometry(.07,.07,.16,10),chrome,0,0,0,0,0,Math.PI/2);
    return w;
  }
  /* rear: wheel, swingarm, shocks, chain guard, mudguard */
  const rear=wheel();rear.position.set(0,R,.7);g.add(rear);
  for(const s of[-1,1]){tube(g,V(s*.125,.4,.12),V(s*.125,R,.7),.04,black);tube(g,V(s*.12,.36,.62),V(s*.12,.74,.46),.03,chrome);
    soft.spr.push(add(g,new THREE.CylinderGeometry(.045,.045,.16,8),BIKE_COL===0?black:body,s*.12,.64,.51,-.4));}
  add(g,new THREE.BoxGeometry(.03,.07,.52),black,-.175,.38,.42,.08);
  {const rg=add(g,new THREE.TorusGeometry(R+.03,.05,5,8,1.6),black,0,R,.7);rg.rotation.set(0,Math.PI/2,1.0);}
  /* frame, engine with side covers and finned cylinder, footpegs */
  tube(g,V(0,.98,-.5),V(0,.5,.1),.04,black);tube(g,V(0,.98,-.5),V(0,.8,.35),.04,black);tube(g,V(0,.45,-.32),V(0,.98,-.5),.04,black);
  add(g,new THREE.BoxGeometry(.3,.34,.46),grey,0,.44,-.08);
  for(const s of[-1,1])add(g,new THREE.CylinderGeometry(.11,.11,.04,12),chrome,s*.165,.42,-.02,0,0,Math.PI/2);
  const cyl=new THREE.Group();cyl.position.set(0,.68,-.16);cyl.rotation.x=-.2;g.add(cyl);
  add(cyl,new THREE.BoxGeometry(.24,.22,.2),grey,0,0,0);for(let k=0;k<4;k++)add(cyl,new THREE.BoxGeometry(.28,.018,.24),black,0,-.08+k*.055,0);
  for(const s of[-1,1])add(g,new THREE.BoxGeometry(.12,.035,.05),black,s*.21,.3,.1);
  /* exhaust: header, elbow, pipe, silencer lying back along the wheel */
  tube(g,V(.13,.32,-.22),V(.17,.3,.25),.035,chrome);add(g,new THREE.SphereGeometry(.05,8,6),chrome,.17,.3,.25);
  tube(g,V(.17,.3,.25),V(.2,.44,.58),.045,chrome);
  soft.ex=add(g,new THREE.CylinderGeometry(.065,.075,.36,10),grey,.21,.52,.74,1.2);
  /* tank with a centre stripe, seat, tail, lamps, yellow plate */
  const tank=add(g,new THREE.SphereGeometry(.2,10,7),body,0,.87,-.2);tank.scale.set(1,.8,1.5);soft.tank=tank;
  const stripe=add(g,new THREE.SphereGeometry(.2,24,7,0,Math.PI*2,Math.PI/2-.13,.26),cream,0,.87,-.2);stripe.rotation.z=Math.PI/2;stripe.scale.set(.83,1.03,1.545);
  add(g,new THREE.BoxGeometry(.26,.12,.58),seatM,0,.84,.28,-.04);
  soft.tail=add(g,new THREE.BoxGeometry(.22,.14,.36,3,2,4),body,0,.82,.66,-.12);
  add(g,new THREE.BoxGeometry(.14,.05,.04),opts.tail||L(0xff3030),0,.8,.86);
  for(const s of[-1,1])add(g,new THREE.BoxGeometry(.05,.035,.06),ind[s<0?0:1],s*.13,.79,.86);
  add(g,new THREE.BoxGeometry(.18,.12,.015),L(0xf2c230),0,.57,1.01,-.2);
  /* luggage rack: plate and rails; the top box only rides on it when there's a delivery */
  add(g,new THREE.BoxGeometry(.32,.025,.32),black,0,.91,.68);
  for(const s of[-1,1])tube(g,V(s*.15,.93,.52),V(s*.15,.93,.84),.012,chrome);
  tube(g,V(-.15,.93,.84),V(.15,.93,.84),.012,chrome);
  const box=new THREE.Group();g.add(box);
  const crate=add(box,new THREE.BoxGeometry(.46,.36,.42),cream,0,1.11,.7);
  add(box,new THREE.BoxGeometry(.465,.06,.425),body,0,1.19,.7);
  const labelC=document.createElement('canvas');labelC.width=256;labelC.height=128;
  const labelT=new THREE.CanvasTexture(labelC);
  {const dm=new THREE.MeshLambertMaterial({map:labelT});
   for(const s of[-1,1])add(box,new THREE.PlaneGeometry(.34,.17),dm,s*.232,1.07,.7,0,s*Math.PI/2);
   add(box,new THREE.PlaneGeometry(.34,.17),dm,0,1.07,.912);}
  box.visible=false;
  /* side stand for the parked bike (it leans to the left) */
  const standMesh=opts.stand?tube(g,V(-.12,.34,.08),V(-.3,.036,.14),.022,black):null;
  /* the front end: steering head pivot, raked */
  const rake=new THREE.Group();rake.position.set(0,.98,-.5);rake.rotation.x=.38;g.add(rake);
  const steer=new THREE.Group();rake.add(steer);
  const forkLen=.71;
  for(const s of[-1,1]){soft.fork.push(add(steer,new THREE.CylinderGeometry(.03,.03,.44,8),chrome,s*.125,-.22,0));
    add(steer,new THREE.CylinderGeometry(.042,.042,.32,8),black,s*.125,-.55,0);}
  for(const y of[0,-.14])add(steer,new THREE.BoxGeometry(.32,.035,.09),grey,0,y,0);
  const front=wheel(),fh=new THREE.Group();fh.position.set(0,-forkLen,0);fh.rotation.x=-.38;fh.add(front);steer.add(fh);
  {const mg=add(fh,new THREE.TorusGeometry(R+.03,.05,5,8,1.9),body,0,0,0);mg.rotation.set(0,Math.PI/2,.62);soft.mg=mg;}
  /* headlight (level, lens flush in the housing) and front indicators */
  const hlG=new THREE.Group();hlG.position.set(0,-.08,-.15);hlG.rotation.x=-.38;steer.add(hlG);soft.hl=hlG;
  add(hlG,new THREE.CylinderGeometry(.11,.11,.12,14),black,0,0,0,Math.PI/2);
  add(hlG,new THREE.CircleGeometry(.09,14),opts.head||L(0xfff6dc),0,0,-.062,0,Math.PI);
  for(const s of[-1,1]){tube(hlG,V(s*.1,-.02,.02),V(s*.2,-.02,.03),.012,black);add(hlG,new THREE.BoxGeometry(.05,.035,.045),ind[s<0?0:1],s*.225,-.02,.03);}
  /* bars on risers, grips, levers, mirrors, dash on a bracket */
  const hands=[],yoke=new THREE.Group();yoke.position.set(0,.12,.02);yoke.rotation.x=-.38;steer.add(yoke);
  /* risers run from the top clamp up to the bar, so the bars are joined to the fork */
  for(const s of[-1,1])tube(yoke,V(s*.07,-.13,.0),V(s*.07,.08,.08),.024,grey);
  /* swept chrome bar: straight middle, ends sweeping back and up */
  add(yoke,new THREE.CylinderGeometry(.02,.02,.3,8),chrome,0,.08,.08,0,0,Math.PI/2);
  for(const s of[-1,1]){
    tube(yoke,V(s*.15,.08,.08),V(s*.44,.11,.14),.02,chrome);
    tube(yoke,V(s*.32,.098,.115),V(s*.45,.111,.142),.032,tyre);
    add(yoke,new THREE.BoxGeometry(.03,.04,.04),black,s*.27,.095,.105);
    const lv=add(yoke,new THREE.BoxGeometry(.16,.015,.025),black,s*.35,.105,.035);lv.rotation.y=s*.2;
    if(opts.gloves){const h=riderHand(s);hands.push(h);yoke.add(h);}
    if(opts.mirrors!==false){
      /* arm: up from the bar to the back of the mirror, clear of the glass */
      tube(yoke,V(s*.26,.08,.07),V(s*.395,.2,-.012),.015,black);tube(yoke,V(s*.395,.2,-.012),V(s*.435,.255,.018),.015,black);
      const mir=add(yoke,new THREE.BoxGeometry(.18,.1,.03),black,s*.44,.26,.04,0,s*-.2);soft.mirs.push(mir);
      if(opts.mirrorGlass){const gl=opts.mirrorGlass(s);gl.position.set(0,0,.017);gl.scale.set(1.33,1.85,1);mir.add(gl);}
      else add(mir,new THREE.PlaneGeometry(.16,.085),mirFace,0,0,.017);
    }
  }
  let dg=null;if(opts.dash){
    tube(yoke,V(0,.08,.08),V(0,.14,.11),.016,black);
    dg=makeDash({dash:opts.dash,grey});dg.position.set(0,.17,.12);dg.rotation.x=-.45;yoke.add(dg);   /* gauges.js */
  }
  return{g,soft,fh,ind,hands,bodyMat:body,standMesh,steer,front,rear,R,crate,yoke,dash:dg,box,labelC,labelT,cargo:null};
}

/* what tuning adds (levels from js/tune.js): front discs, sports exhaust, screen, springs and forks, bar brace.
   Parts are made the first time they're fitted, so a standard bike costs nothing extra. */
const TPM={};
function fitTune(bk,lv){if(bk.tunePts){fitFleetTune(bk,lv);return;}
  const key=lv.join('');if(bk.tuneQ===key||bk.tuneQ===undefined&&key==='00000')return;bk.tuneQ=key;const[a,s,b,h,u]=lv,S=bk.soft;
  if(!TPM.gold){const L=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o});Object.assign(TPM,{steel:L(0xb4bac4),dark:L(0x202228),gold:L(0xc99a3a),red:L(0xc4282a),org:L(0xe07a1c),glass:L(0x33475c,{transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false})});}
  const add=(par,geo,mat,x,y,z,rx,ry,rz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);par.add(m);return m;},cyl=(r,q,l,n)=>new THREE.CylinderGeometry(r,q,l,n||14),K=bk.tp||(bk.tp={std:{ex:S.ex.material,spr:S.spr[0].material,fork:S.fork[0].material}});
  if(b&&!K.disc){K.disc=[-1,1].map(q=>{const d=new THREE.Group();d.position.x=q*.082;bk.front.add(d);add(d,cyl(.17,.17,.008,28),TPM.steel,0,0,0,0,0,Math.PI/2);add(d,cyl(.10,.10,.013,10),TPM.dark,0,0,0,0,0,Math.PI/2);return d;});K.cal=[-1,1].map(q=>add(bk.fh,new THREE.BoxGeometry(.045,.10,.055),TPM.dark,q*.094,0,0));}
  if(K.disc){const r=[0,.72,.72,.9,.9,1.06][b];K.disc.forEach(d=>{d.visible=b>0;d.scale.set(1,r||1,r||1);});K.cal.forEach(c=>{c.visible=b>0;c.material=b>2?TPM.red:TPM.dark;c.position.y=.17*r*.45;c.position.z=.17*r*.82;c.rotation.x=.45;c.scale.setScalar(b>4?1.25:1);});}
  if(a>1&&!K.tip){K.tip=add(S.ex,cyl(.05,.05,.07),TPM.steel,0,.20,0);add(K.tip,cyl(.038,.038,.072),TPM.dark,0,.001,0);K.band=add(S.ex,cyl(.0705,.0715,.05),TPM.org,0,.06,0);
    K.twin=add(S.ex,cyl(.05,.055,.34,10),TPM.dark,0,.02,-.125);add(K.twin,cyl(.036,.036,.07),TPM.steel,0,.19,0);add(K.twin,cyl(.0535,.054,.05),TPM.org,0,.05,0);}
  if(K.tip){K.tip.visible=K.band.visible=a>1;K.twin.visible=a>4;}S.ex.material=a>1?TPM.dark:K.std.ex;
  if(s&&!K.scr){K.scr=new THREE.Group();K.scr.position.set(0,0,.09);S.hl.add(K.scr);const g=new THREE.CylinderGeometry(.17,.21,1,14,1,true,Math.PI-.95,1.9);g.translate(0,.5,0);K.pane=add(K.scr,g,TPM.glass,0,0,0,.42);for(const q of[-1,1])add(K.scr,cyl(.008,.008,.10,6),TPM.dark,q*.13,.03,-.10,.4);}
  if(K.scr){K.scr.visible=s>0;K.pane.scale.set(1,[.1,.15,.15,.15,.23,.23][s],1);}
  S.spr.forEach(m=>m.material=h?TPM.red:K.std.spr);S.fork.forEach(m=>m.material=h>2?TPM.gold:K.std.fork);
  if(u&&!K.brace){K.brace=add(bk.yoke,cyl(.012,.012,.50,8),TPM.org,0,.125,.075,0,0,Math.PI/2);for(const q of[-1,1])add(K.brace,cyl(.017,.017,.03,8),TPM.dark,0,q*.245,0);K.ends=[-1,1].map(q=>add(bk.yoke,cyl(.026,.030,.035,10),TPM.org,q*.466,.1135,.1455,0,q*-.23,-q*Math.PI/2+q*.1));}
  if(K.brace){K.brace.visible=u>0;K.ends.forEach(e=>e.visible=u>1);}
}

/* the cargo label on the top box: a symbol for what's inside and its name */
function cargoSymbol(g,name,x,y){
  const n=name.toLowerCase();g.save();g.translate(x,y);g.lineWidth=5;g.strokeStyle='#1b1230';g.fillStyle='#1b1230';
  const rr_=(a,b,w,h)=>{g.beginPath();g.rect(a,b,w,h);};
  if(/tyre/.test(n)){g.beginPath();g.arc(0,0,30,0,7);g.stroke();g.beginPath();g.arc(0,0,14,0,7);g.stroke();for(let k=0;k<8;k++){const a=k*Math.PI/4;g.beginPath();g.moveTo(Math.cos(a)*18,Math.sin(a)*18);g.lineTo(Math.cos(a)*28,Math.sin(a)*28);g.stroke();}}
  else if(/mail/.test(n)){rr_(-32,-20,64,42);g.stroke();g.beginPath();g.moveTo(-32,-20);g.lineTo(0,6);g.lineTo(32,-20);g.stroke();}
  else if(/laptop/.test(n)){rr_(-26,-26,52,34);g.stroke();rr_(-36,10,72,10);g.fill();}
  else if(/document|papers|deeds|legal/.test(n)){rr_(-22,-32,44,62);g.stroke();for(let k=0;k<4;k++){g.beginPath();g.moveTo(-13,-18+k*12);g.lineTo(13,-18+k*12);g.stroke();}g.fillStyle='#d8282a';g.beginPath();g.arc(12,22,8,0,7);g.fill();}
  else if(/lab|pharmacy|blood|cooler/.test(n)){rr_(-30,-22,60,48);g.stroke();rr_(-16,-34,32,12);g.stroke();g.fillStyle='#d8282a';g.fillRect(-5,-14,10,30);g.fillRect(-15,-4,30,10);}
  else if(/clock/.test(n)){g.beginPath();g.arc(0,0,30,0,7);g.stroke();g.beginPath();g.moveTo(0,0);g.lineTo(0,-20);g.moveTo(0,0);g.lineTo(14,6);g.stroke();}
  else if(/cake/.test(n)){rr_(-30,4,60,24);g.stroke();rr_(-20,-16,40,20);g.stroke();g.beginPath();g.moveTo(0,-16);g.lineTo(0,-30);g.stroke();g.fillStyle='#e8812a';g.beginPath();g.arc(0,-34,5,0,7);g.fill();}
  else if(/glass/.test(n)){g.beginPath();g.moveTo(-20,-30);g.lineTo(20,-30);g.lineTo(0,4);g.closePath();g.stroke();g.beginPath();g.moveTo(0,4);g.lineTo(0,26);g.moveTo(-16,28);g.lineTo(16,28);g.stroke();}
  else {rr_(-28,-24,56,50);g.stroke();g.beginPath();g.moveTo(-28,-6);g.lineTo(28,-6);g.moveTo(0,-24);g.lineTo(0,26);g.stroke();}
  g.restore();
}
/* side: -1 left, 1 right, 0 neither */
function setBikeInd(bk,side){const on=side&&(FX.time.value*1.45)%1<.5;for(const i of[0,1])bk.ind[i].color.setHex(on&&side===(i?1:-1)?0xffd070:0xa8641a);}
function setBikeCargo(bk,job){
  const key=job?job.cargo:'';if(bk.cargo===key)return;bk.cargo=key;
  bk.box.visible=!!job;if(!job)return;
  const c=bk.labelC,g=c.getContext('2d');g.fillStyle='#f3e6c8';g.fillRect(0,0,256,128);
  g.fillStyle='#e8812a';g.fillRect(0,112,256,16);
  cargoSymbol(g,key,52,56);
  g.fillStyle='#1b1230';g.textAlign='left';g.textBaseline='middle';
  /* wrap the name onto up to two lines beside the symbol */
  const words=key.replace(/[()]/g,'').split(' ');let lines=[''];
  g.font='800 26px Rubik, sans-serif';
  for(const w of words){const t=(lines[lines.length-1]+' '+w).trim();if(g.measureText(t).width>150&&lines[lines.length-1])lines.push(w);else lines[lines.length-1]=t;}
  lines=lines.slice(0,2);const fs=lines.some(l=>g.measureText(l).width>150)?20:26;g.font='800 '+fs+'px Rubik, sans-serif';
  lines.forEach((l,i)=>g.fillText(l,98,56+(i-(lines.length-1)/2)*30));
  bk.labelT.needsUpdate=true;
}
