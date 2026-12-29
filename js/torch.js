/* ---------- T: a torch, or a lantern ----------
   On foot. Everybody has a torch; a lantern is something you buy (supShop, in Norvale, Altanuur and Yunhai), and then T is whichever you'd rather carry: H on foot, then 6, to swap.
   There's only the one lamp in the game that throws light on the world, the bike's (hl, js/bike.js), and on foot it's doing nothing, so it's lent out: a second one would mean
   every surface in the world being got ready all over again. It's put back the moment you don't need it.
     TOR      on; k 1 the torch, 2 the lantern; own: you've a lantern; lit: the lamp's lent out just now
     torOut() is it in your hand this moment?
     held up  the left button, held, lifts the lantern over your head, and it reaches further. TOR.hold: the button's down; TOR.u 0 to 1: how far up it's got
     co-op    s.tc: 1 or 2 while it's lit, s.tu: 1 while it's held up. A mate's throws a pool on the ground and that's all */
const TOR={on:false,k:1,own:false,lit:false,hold:false,u:0};try{const q=JSON.parse(localStorage.getItem('lm-torch')||'{}');TOR.own=!!q.o;TOR.k=q.o&&q.k===2?2:1;}catch(_){}
const torKeep=()=>{try{localStorage.setItem('lm-torch',JSON.stringify({o:TOR.own?1:0,k:TOR.k}));}catch(_){}},
  torOut=()=>TOR.on&&P.foot&&!SK.on&&!SK.held&&!SLD.on&&!SLD.held&&HO.me<0&&!SHF.work&&!DMR.on&&!TKV.on&&!CLUB.dance&&!(P.job&&P.job.at==='hand')&&!(CINE.sit&&CINE.sit.lie);
addEventListener('keydown',e=>{if(e.repeat||!started||paused||boardOpen||phoneOpen||LT.on||CAM.on||NPAD.on||HOLD.on||SHF.work||FM.open||e.ctrlKey||e.altKey||e.metaKey||e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||gameKey(e)!=='t')return;
  if(!P.foot){toast('The bike has a lamp of its own',keyText('L: Lights'));return;}if(HO.me>=0){toast('Both hands are on the reins');return;}if(P.job&&P.job.at==='hand'){toast('Put the parcel down first');return;}TOR.on=!TOR.on;sfx(TOR.k===2&&TOR.on?'step-grass':'indicator-tick',.6);});
/* on the canvas, so whatever else wants the button (camera, notepad, a job, a museum guide's answers: all of them listen higher up) has had it first. It takes nothing from anybody: a click still does what it did */
canvas.addEventListener('mousedown',e=>{if(e.button||!started||paused||boardOpen||phoneOpen||LT.on||CAM.on||NPAD.on||HOLD.on||FM.open||CINE.on||TOR.k!==2||!torOut()||shSeated())return;TOR.hold=true;},true);
for(const n of['mouseup','blur'])addEventListener(n,e=>{if(n==='blur'||!e.button)TOR.hold=false;},true);
const torHeld=()=>TOR.hold&&TOR.k===2&&torOut()&&!paused&&!boardOpen&&!phoneOpen&&!CAM.on&&!NPAD.on&&!HOLD.on;
/* the two of them. Y is along the handle, towards the thumb */
let _torG=null;
function torGeo(){if(_torG)return _torG;const B=new THREE.Color(.09,.10,.12),t=new GB(),l=new GB(),br=0x8a6a2c,dk=0x3a2f22;
  t.tube([0,-.075,0],[0,.075,0],.0145,.0145,14,B,true);for(let k=0;k<6;k++)t.tube([0,-.055+k*.018,0],[0,-.049+k*.018,0],.0154,.0154,14,0x2a2d33);t.tube([0,.075,0],[0,.112,0],.0150,.0250,16,B);t.tube([0,.112,0],[0,.132,0],.0250,.0250,16,0x8d929a);t.tube([0,-.081,0],[0,-.075,0],.0125,.0145,12,0x8d929a,true);t.cbox(0,.045,.0150,.010,.018,.006,0xe8812a,true);
  /* the lantern hangs from its handle, which is at 0,0,0 */
  for(const s of[-1,1])l.tube([s*.012,0,0],[s*.052,-.060,0],.0030,.0030,6,dk);l.tube([-.012,0,0],[.012,0,0],.0034,.0034,6,dk);for(const s of[-1,1])l.tube([s*.052,-.060,0],[s*.050,-.235,0],.0040,.0040,6,br);
  l.tube([0,-.056,0],[0,-.070,0],.010,.022,14,br,true);l.tube([0,-.070,0],[0,-.092,0],.036,.044,18,br,true);l.tube([0,-.092,0],[0,-.097,0],.046,.046,18,br,true);l.tube([0,-.200,0],[0,-.206,0],.044,.044,18,br,true);l.tube([0,-.206,0],[0,-.262,0],.052,.056,18,br,true);l.tube([.056,-.225,0],[.070,-.222,0],.006,.006,8,br,true);for(let k=0;k<4;k++){const a=k*Math.PI/2+.785,x=Math.cos(a)*.047,z=Math.sin(a)*.047;l.tube([x,-.095,z],[x,-.203,z],.0022,.0022,5,br);}
  const fl=new THREE.SphereGeometry(1,10,8);fl.scale(.011,.026,.011);fl.translate(0,-.160,0);const gl=new THREE.CylinderGeometry(.034,.038,.104,16,1,true);gl.translate(0,-.148,0);const ln=new THREE.CircleGeometry(.0225,18);ln.rotateX(-Math.PI/2);ln.translate(0,.1325,0);
  return _torG={t:t.build(),l:l.build(),fl,gl,ln};}
const TORM={flame:new THREE.MeshBasicMaterial({color:0xffd890}),glass:new THREE.MeshBasicMaterial({color:0xffb45a,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide}),lens:new THREE.MeshBasicMaterial({color:0xfff4da})};
function torMake(k){const g=new THREE.Group(),G=torGeo(),add=(q,m,p)=>{const o=new THREE.Mesh(q,m);o.frustumCulled=false;p.add(o);return o;};g.hand=add(new THREE.BufferGeometry(),handMat(),g);g.item=new THREE.Group();g.add(g.item);
  if(k===2){add(G.l,furnMat,g.item);add(G.fl,TORM.flame,g.item);add(G.gl,TORM.glass,g.item).renderOrder=2;}else{add(G.t,furnMat,g.item);add(G.ln,TORM.lens,g.item);}g.k=k;return g;}
const _tP=new THREE.Vector3(),_tX=new THREE.Vector3(),_tY=new THREE.Vector3(),_tZ=new THREE.Vector3(),_tD=new THREE.Vector3(),_tW=new THREE.Vector3(),_tM=new THREE.Matrix4();
/* the arm up, a hand closed round it, and the thing itself */
function torPose(c){const g=c.torG,k=g.k,S=c.sho[1],t=FX.time.value,sw=.05*Math.sin(t*1.7+c.seed)+.10*(c.a||0)*Math.sin((c.ph||0)),P1=c.pole||(c.pole=_V(0,0,0)),up=c.fp?1:0,r=.0145,H=k===2?smooth(0,1,c.torU||0):0;
  k===2?_tP.set(S.x+.05+.05*H,lerp(S.y-(up?.13:.27),S.y+(up?.25:.26),H),S.z-lerp(up?.42:.36,up?.54:.34,H)):_tP.set(S.x+.02,S.y-(up?.19:.24),S.z-(up?.40:.36));_tP.y+=.012*(c.a||0)*Math.sin(2*(c.ph||0));k===2?_tY.set(-1,.05,-.12).normalize():_tY.set(-.03,c.fp?clamp(FT.pitch,-.5,.3)*.5-.05:-.12,-1).normalize();
  P1.set(.55,-1,.35);_tW.copy(_tP);let phi=0;for(let n=0;n<3;n++){bend(S,_tW,ARM[0],ARM[1],P1,c.j);_tD.subVectors(c.j,_tP).normalize();const a=_tD.dot(_tY);phi=Math.round(clamp(Math.asin(clamp(-a,-1,1)),-.35,.9)*5)/5;_tZ.copy(_tD).addScaledVector(_tY,-a).normalize();_tX.crossVectors(_tY,_tZ);_tW.copy(_tP).addScaledVector(_tZ,r+.0235+Math.cos(phi)*.118).addScaledVector(_tY,-Math.sin(phi)*.118);}
  c.wr[1].copy(_tW);c.mitt[1].visible=true;courierArm(c,1,bend(S,c.wr[1],ARM[0],ARM[1],P1,c.j));c.mitt[1].visible=false;
  g.position.copy(_tP);g.hand.geometry=gripGeo(undefined,r,phi,c.kit.look[3]);g.hand.quaternion.setFromRotationMatrix(_tM.makeBasis(_tX,_tY,_tZ));if(k===2)g.item.rotation.set(sw,.2,sw*.6);else g.item.quaternion.copy(g.hand.quaternion);}
{const f=courierWalk;courierWalk=function(c,...a){f(c,...a);const k=c.torK||0;if(!k){c.torU=0;if(c.torG)c.torG.visible=false;return;}{const n=performance.now(),d=Math.min(.1,(n-(c.torT||n))/1000);c.torT=n;c.torU=clamp((c.torU||0)+(c.torH?1:-1)*d*4.5,0,1);}if(!c.torG||c.torG.k!==k){if(c.torG)c.g.remove(c.torG);c.torG=torMake(k);c.g.add(c.torG);}
  const ok=!c.carry&&!c.lie&&!c.grab&&!(c.flG&&c.flG.visible)&&!(c.npG&&c.npG.visible);c.torG.visible=ok;if(ok)torPose(c);};}
{const f=updateMyself;updateMyself=function(dt){if(MYSELF){MYSELF.walk.torK=torOut()&&!CAM.on&&!phoneOpen&&!NPAD.on&&!HOLD.on?TOR.k:0;MYSELF.walk.torH=torHeld();if(CAM.me)CAM.me.torK=0;}f(dt);};}
/* ---- the light: the bike's lamp, borrowed ---- */
beforeDraw.push(()=>{const on=started&&torOut();{const n=performance.now(),d=Math.min(.1,(n-(TOR.ut||n))/1000);TOR.ut=n;TOR.u=on?clamp(TOR.u+(torHeld()?1:-1)*d*4.5,0,1):0;}if(!on){if(TOR.lit){TOR.lit=false;hl.penumbra=.6;hl.angle=.38;hl.position.set(0,-.8,-1);hlT.position.set(0,-1.6,-40);hl.color.setHex(0xfff1d6);if(P.foot)hl.intensity=FX.hlI.value=0;}return;}
  TOR.lit=true;const n=lerp(.22,1,FX.night.value),t=FX.time.value,p=FT.pitch;
  if(TOR.k===2){const f=1+.05*Math.sin(t*9.3)*Math.sin(t*5.1)+.03*Math.sin(t*17);const H=smooth(0,1,TOR.u);hl.color.setHex(0xffb868);hl.intensity=lerp(1.15,2.2,H)*n*f;hl.distance=lerp(17,42,H);hl.angle=lerp(1.32,1.40,H);hl.penumbra=1;hl.position.set(.20,lerp(.55,1.25,H),.10);hlT.position.set(.20,-6,lerp(-3.2,-5.5,H));FX.hlI.value=0;}
  else{hl.color.setHex(0xfff4e0);hl.intensity=1.7*n;hl.distance=70;hl.angle=.46;hl.penumbra=.85;hl.position.set(.20,-.32,-.35);hlT.position.set(0,14*Math.sin(p)-.4,-14*Math.cos(p));FX.hlL.value=30;}
  hl.updateWorldMatrix(true,false);hlT.updateWorldMatrix(true,false);hl.getWorldPosition(FX.hlP.value);hlT.getWorldPosition(FX.hlD.value).sub(FX.hlP.value).normalize();if(TOR.k!==2)FX.hlI.value=.75*n;});
/* ---- a mate's ---- */
{const f=myState;myState=function(){const s=f();if(torOut())s.tc=TOR.k;else if(TOR.said)s.tc=null;TOR.said=torOut();if(torHeld())s.tu=1;else if(TOR.saidU)s.tu=null;TOR.saidU=torHeld();return s;};}
let _torPT=null;const torPoolM=()=>_torPT||(_torPT=new THREE.MeshBasicMaterial({map:canTex(128,128,(c,w,h)=>{const q=c.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgb(255,196,120)');q.addColorStop(.35,'rgb(130,86,42)');q.addColorStop(1,'rgb(0,0,0)');c.fillStyle=q;c.fillRect(0,0,w,h);}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-40}));
{const f=updateMates;updateMates=function(dt,live){for(const m of COOP.mates.values())if(m.walk)m.walk.torK=m.s.foot?Math.round(num((m.s.raw||{}).tc,0,2,0)):0,m.walk.torH=(m.s.raw||{}).tu===1;f(dt,live);
  for(const m of COOP.mates.values()){const k=m.walk&&m.walk.torK&&m.walk.torG&&m.walk.torG.visible&&FX.night.value>.1?m.walk.torK:0;if(m.torPk!==k){if(m.torP)m.walk.g.remove(m.torP);m.torP=null;m.torPk=k;if(k===1){m.torP=new THREE.Mesh(hpG,hpMat);m.torP.scale.set(.42,1,.50);m.torP.position.set(.1,.02,-.5);}else if(k){const G=new THREE.PlaneGeometry(9,9);G.rotateX(-Math.PI/2);m.torP=new THREE.Mesh(G,torPoolM());m.torP.position.set(.1,.10,-.3);}if(m.torP){m.torP.renderOrder=2;m.walk.g.add(m.torP);}}if(k===2)m.torP.scale.setScalar(1+.75*(m.walk.torU||0));
    if(k===2)torPoolM().opacity=.75*FX.night.value;}};}
/* ---- in a shop, and in your pocket ---- */
{const f=openMenu;openMenu=function(title,items,...a){if(Array.isArray(items)&&!TOR.own&&['norvale','altanuur','yunhai'].includes(landOf(bodyX(),bodyZ()))&&items.some(q=>q&&q.label==='Packed sandwich')){items=items.slice();const c=45;items.splice(-1,0,{label:'Oil lantern',sub:'Brass, with a handle. T on foot. Lights everything round you. Hold the left button to lift it, and it reaches a bit further',price:'£'+c,off:P.cash<c,why:'Not enough cash',act(){closeBoard();P.cash-=c;ledger('Oil lantern',-c);TOR.own=true;TOR.k=2;TOR.on=true;torKeep();sfx('gear-up',.4);toast('Lit','T puts it out again. Hold the left button to lift it up. H, then 6, if you\'d rather have the torch');}});}return f(title,items,...a);};}
function torSwap(){TOR.k=TOR.k===2?1:2;torKeep();sfx('part-click',.4);wearDraw();toast(TOR.k===2?'The lantern':'The torch',TOR.k===2?'T lights it. Hold the left button to lift it up':'T lights it');}
{const p=$('wearP'),b=document.createElement('button');b.type='button';b.append(Object.assign(document.createElement('b'),{textContent:6}),document.createElement('span'),document.createElement('small'));b.onclick=()=>{b.blur();torSwap();};
 const f=wearDraw;wearDraw=function(){b.remove();f();if(!TOR.own)return;b.children[1].textContent=TOR.k===2?'Lantern':'Torch';b.children[2].textContent=TOR.k===2?'Swap for the torch':'Swap for the lantern';p.append(b);};
 const k=wearKey;wearKey=function(q,rep){if(WEAR.on&&q==='6'&&TOR.own){if(!rep)torSwap();return true;}return k(q,rep);};}
