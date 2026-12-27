/* ================= Gelateria Pia, on the front at Portamare =================
   A kiosk between the fish market and the gardens, looking out to sea. A shift on shift.js; the light half is in js/dmwork.js.
   Two windows, a set of six tubs at each, so there's one for each of you. By yourself everybody comes to the one you're at.
     somebody holds up a picture of what they want. Take a cone or a cup, hold the scoop in a tub and let go while the ring's green,
     click it on, a bit of something on top, and click their hand. The gold ring is always on the next thing.
   DMGE.C is what you're making: {k 'c' cone or 'p' cup, s [[flavour, size] ...], t topping '' 's' 'w' 'h', n how much}, and DMGE.cur whose it is.
   In the co-op message: which window, whose, and what's in it, about a dozen characters, and nothing at all when you're not at it. */
/* ---- the gold ring, for all three of these places: dmgRing(name, x, y, z, radius, how) with how 0 gold, 1 green, 2 too far. Gone again unless it's asked for each frame ---- */
const DMRG={L:{},geo:null};
function dmgRing(id,x,y,z,r,how,tilt){let m=DMRG.L[id];if(!m){DMRG.geo=DMRG.geo||new THREE.RingGeometry(.80,1,40).rotateX(-Math.PI/2);m=DMRG.L[id]=new THREE.Mesh(DMRG.geo,new THREE.MeshBasicMaterial({color:0xffc23a,transparent:true,opacity:.95,depthTest:false,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.renderOrder=9;m.frustumCulled=false;m.rotation.order='YXZ';scene.add(m);}
  const t=FX.time.value;m.visible=true;m.at=t;m.position.set(x,y,z);m.scale.setScalar(r*(how?1:1+.09*Math.sin(t*5.5)));m.rotation.set(tilt||0,tilt===undefined?0:Math.atan2(rig.position.x-x,rig.position.z-z),0);m.material.color.setHex([0xffc23a,0x58f08a,0xff7a4a][how||0]);m.material.opacity=how?1:.80+.2*Math.sin(t*5.5);return m;}
DMTICKS.push(()=>{const t=FX.time.value;for(const k in DMRG.L){const m=DMRG.L[k];if(m.visible&&t-m.at>.001)m.visible=false;}});

/* the kiosk's own paint: ordinary by day, and lit from inside after dark */
const dmgM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1}),{key:'dmglow',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.82,.60)*uNight*.62;'});
const DMG_F=[{n:'lemon',c:[0xf8ec9a,0xf0dc6a]},{n:'strawberry',c:[0xf0a0ae,0xe07888]},{n:'pistachio',c:[0xbccb8a,0x98ae62]},{n:'chocolate',c:[0x6e4028,0x4c2817]},{n:'stracciatella',c:[0xfaf4e4,0xe9dfc8]},{n:'blood orange',c:[0xf09a50,0xe0702e]}];
const DMG_T={s:{n:'sprinkles',at:[.62,.17]},w:{n:'a wafer',at:[.62,.42]},h:{n:'a cherry',at:[.62,.66]}},DMG_K={c:{n:'cone',at:[-.61,.20]},p:{n:'cup',at:[-.61,.52]}};
const DMG_TB=i=>[(i%3-1)*.31,.52+(i/3|0)*.27],DMG_Y=.94,DMG_S=[1.12,-1.12],DMG_MAT=[0,.21],DMG_HAND=[.20,1.10,.24];
const DMGE={ready:false,g:null,sh:null,C:null,cur:-1,st:-1,guests:[],vis:{},anim:null,spot:null,t:0,said:-99,job:null,boss:null};
const dmgOn=()=>SHF.on&&SHF.on.job.id==='gelato'?SHF.on:null;
const dmgShift=()=>{const S=dmgOn();if(S)return S;const j=shiftJob('gelato'),m=shiftMates(j)[0];if(!m)return null;const G=DMGE;if(!G.spec||G.spec.key!==m.s.key)G.spec={key:m.s.key,tk:[]};m.s.tk=G.spec.tk;return m.s;};

/* ---------- who comes, and what they say ---------- */
const DMG_FOLK=[
 {n:'Signora Bruni',lk:{kind:'coat',top:0x7a4a8a,hair:0xf4f1e6,skin:.2,size:.92},ask:'"The usual. You don\'t know the usual? It\'s this."',ok:'"Exactly as my late husband would have dropped it."'},
 {n:'Tommaso, aged six',kid:1,lk:{kind:'casual',top:0xf0c23a,hair:0x3a2414,skin:.3,size:.70},ask:'"Mamma said ONE. She didn\'t say one what."',ok:'"I am going to put my whole face in it."'},
 {n:'A cyclist',lk:{kind:'casual',top:0x2fa86a,hair:0x3a2414,skin:.35},ask:'"Quick, before my legs notice we\'ve stopped."',ok:'"This is carbohydrates. This is sport."'},
 {n:'The harbourmaster',lk:{kind:'casual',top:0xf4f1e6,leg:0x22304a,hair:0x8e8a86,skin:.3,size:1.05},ask:'"Official business. That one, officially."',ok:'"Passed. Seaworthy."'},
 {n:'Giulia',lk:{kind:'casual',her:1,top:0xe8686a,hair:0x17120f,skin:.32},ask:'"I\'m on a break from somebody. Make it a serious one."',ok:'"I\'ve forgotten his name already."'},
 {n:'A man in a very small hat',lk:{kind:'casual',top:0x4a78a8,hair:0xc9c4bd,skin:.12},ask:'"Is it cold? Good. I like it cold."',ok:'"It IS cold!"'},
 {n:'Nonno Aldo',lk:{kind:'coat',her:0,top:0x6a5a3a,hair:0xc9c4bd,skin:.3},ask:'"In my day there were two flavours, and one was snow."',ok:'"Better than snow. Don\'t tell the mountain."'},
 {n:'The bride',lk:{kind:'coat',top:0xffffff,leg:0xffffff,hair:0x5a3418,skin:.2},ask:'"I have nine minutes and a white dress. Be careful."',ok:'"Worth it. Even if. No. Worth it."'},
 {n:'Two Coats, on holiday',lk:{kind:'coat',top:0x8a6a4a,hair:0x8e8a86,skin:.08},ask:'"You never know when it\'ll turn. One of those, please."',ok:'"I might take a coat off."'},
 {n:'Lucia, aged eight',kid:1,lk:{kind:'casual',her:1,top:0xc87ad8,hair:0x17120f,skin:.38,size:.76},ask:'"I\'ve done a drawing of it so there\'s no mistakes."',ok:'"Ten out of ten. I\'d have done it neater."'},
 {n:'A nun, incognito',lk:{kind:'coat',top:0x23262c,leg:0x23262c,hair:0x23262c,skin:.2},ask:'"You didn\'t see me. Nor did He."',ok:'"Heavenly. I should know."'},
 {n:'Enzo from the ferry',lk:{kind:'casual',top:0x213f5e,hair:0x3a2414,skin:.4,size:1.08},ask:'"One like the picture. The boat can wait. It\'s always late anyway."',ok:'"Now I\'m late AND happy."'},
 {n:'A lost Norvaler',lk:{kind:'hood',top:0xc42a1e,hair:0xb07a3a,skin:.05},ask:'"It is thirty degrees. How do you live. That one."',ok:'"I will remember this in February."'},
 {n:'The bell ringer',lk:{kind:'casual',top:0x8a3a2c,hair:0x5a3418,skin:.25},ask:'"PARDON? OH. THAT ONE, PLEASE."',ok:'"DELICIOUS."'},
 {n:'Pia\'s niece',lk:{kind:'casual',her:1,top:0xf0a0c0,hair:0x3a2414,skin:.3},ask:'"I don\'t work today, I\'m heartbroken. Two scoops."',ok:'"He\'s texted! I\'m fine. Can I keep this?"'}];
const DMG_COACH=['"Coach party! Smile, everybody!"','"Here comes the coach. God help the strawberry."'];
function dmgTicket(i,r){const T={seed:r(),wait:125},rush=i>=6&&i<=9,pk=a=>a[Math.floor(r()*a.length)%a.length];const F=DMG_FOLK[(i*7+Math.floor(r()*3)*5)%DMG_FOLK.length];T.f=DMG_FOLK.indexOf(F);
  T.k=i<2?'c':r()<.30?'p':'c';const n=i===0?1:rush?1:i<3?2:r()<.25?3:2;T.s=[];while(T.s.length<n){const f=Math.floor(r()*6);if(T.s[T.s.length-1]!==f)T.s.push(f);}
  T.t=i===0?'':rush?(r()<.4?'w':''):i===1?'w':pk(['s','w','h','s','w','h','','']);
  /* once a shift somebody small has thought about this for a week */
  if(i===5){T.f=r()<.5?1:9;T.k='c';T.s=[0,1,2,3,4,5].map(f=>[r(),f]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]).slice(0,5);T.t='h';T.tower=1;T.wait=170;}
  T.folk=look(mulberry(Math.floor(T.seed*1e6)),DMG_FOLK[T.f].lk);T.rush=rush;return T;}

/* ---------- what it looks like ---------- */
const DMG_R=.037;let _dmgG=null;
function dmgGeo(){if(_dmgG)return _dmgG;const G=_dmgG={};
  G.c=wkGeo(p=>{p.geo(new THREE.CylinderGeometry(.034,.006,.118,26,14,true).translate(0,.059,0),(C,x,y,z)=>{const a=Math.atan2(z,x),q=Math.sin(a*7+y*105),w=Math.sin(a*7-y*105);C.setHex(0xd8994e);const e=Math.max(smooth(.80,.96,q),smooth(.80,.96,w));C.lerp(_dmgA.setHex(0xa8662c),e*.85);});wkLathe(p,[[.0335,.112],[.0375,.116],[.0385,.126],[.036,.128],[.0335,.120]],0xe0a45a,28);p.geo(new THREE.CylinderGeometry(.033,.033,.001,22).translate(0,.119,0),0xb87a38);});
  G.p=wkGeo(p=>{wkLathe(p,[[0,.002],[.036,.002],[.036,0],[.037,.001],[.050,.056],[.0525,.058],[.050,.060],[.047,.056],[.035,.006],[0,.006]],(C,x,y,z)=>{const a=Math.atan2(z,x);C.setHex(Math.sin(a*10)>0?0xf6a0b8:0xfff6ea);if(y>.05)C.setHex(0xfff6ea);},40);p.box(.020,.02,-.003,.026,.105,.003,0xe8d0a0,true);});
  G.b=DMG_F.map((F,f)=>wkGeo(p=>{const g=new THREE.SphereGeometry(1,26,18),A=g.attributes.position;for(let i=0;i<A.count;i++){let x=A.getX(i),y=A.getY(i),z=A.getZ(i);const a=Math.atan2(z,x),n=1+.045*Math.sin(y*13+Math.sin(a*3+f)*1.4)+.05*(vnoise(x*5+f*9+7,z*5+y*4+7)-.5);let k=n;/* the ruffled skirt a scoop leaves */if(y<-.35&&y>-.8)k*=1.16+.07*Math.sin(a*11+f);A.setXYZ(i,x*k,Math.max(-.80,y*n),z*k);}g.computeVertexNormals();
     p.geo(g,(C,x,y,z)=>{const t=vnoise(x*4+f*5+9,z*4+y*6+9);C.setHex(F.c[0]).lerp(_dmgA.setHex(F.c[1]),smooth(.35,.8,t)*.75);if(f===4&&vnoise(x*9+31,z*9+y*11+31)>.70)C.setHex(0x3a2014);if(f===2&&vnoise(x*12+3,z*12+y*12+3)>.80)C.setHex(0x6a7a34);if(f===1&&vnoise(x*13+51,z*13+y*13+51)>.80)C.setHex(0xb83a4e);});}));
  G.w=wkGeo(p=>{p.at(0,0,0,0);p.quad([-.004,0,.004],[.052,.088,.004],[.014,.112,.004],[-.026,.018,.004],0xe0aa62);p.quad([.052,.088,0],[-.004,0,0],[-.026,.018,0],[.014,.112,0],0xd09448);p.quad([-.026,.018,.004],[.014,.112,.004],[.014,.112,0],[-.026,.018,0],0xc88a40);p.quad([.052,.088,.004],[-.004,0,.004],[-.004,0,0],[.052,.088,0],0xc88a40);p.quad([.014,.112,.004],[.052,.088,.004],[.052,.088,0],[.014,.112,0],0xeac07c);for(let i=1;i<5;i++){const t=i/5;p.quad([lerp(-.026,.014,t),lerp(.018,.112,t),.0052],[lerp(-.004,.052,t),lerp(0,.088,t),.0052],[lerp(-.004,.052,t)+.0012,lerp(0,.088,t)+.002,.0052],[lerp(-.026,.014,t)+.0012,lerp(.018,.112,t)+.002,.0052],0xa8682c);}});
  G.h=wkGeo(p=>{p.geo(new THREE.SphereGeometry(.0135,16,12).translate(0,.011,0),(C,x,y,z)=>C.setHex(x<-.004&&y>.014?0xf0606a:0xc4122c));p.tube([0,.022,0],[.006,.044,.002],.0010,.0008,5,0x5a7a2a);p.tube([.006,.044,.002],[.016,.056,.004],.0009,.0008,5,0x5a7a2a);});
  G.bit=wkGeo(p=>p.box(-.0042,-.0011,-.0011,.0042,.0011,.0011,0xffffff,true));
  return G;}
const _dmgA=new THREE.Color(),DMG_BITC=[0xe8344a,0xffc83a,0x3aa0e0,0x58b850,0xf070b0,0xffffff];
/* one ice cream: a group you can hand a description to */
function dmgView(){const G=dmgGeo(),g=new THREE.Group(),V={g,sig:'',b:[]},M=(q,m)=>{const o=new THREE.Mesh(q,m||wkMat());o.frustumCulled=false;g.add(o);return o;};V.base=M(G.c,wkMat());V.base.material=wkMat();for(let i=0;i<6;i++){const o=M(G.b[0]);o.visible=false;V.b.push(o);}V.w=M(G.w);V.h=M(G.h);
  V.bits=new THREE.InstancedMesh(G.bit,dmgBitM(),40);V.bits.frustumCulled=false;for(let i=0;i<40;i++)V.bits.setColorAt(i,_dmgA.setHex(DMG_BITC[i%6]));V.bits.count=0;g.add(V.bits);V.top=new THREE.Vector3();scene.add(g);return V;}
let _dmgBM=null;const dmgBitM=()=>_dmgBM||(_dmgBM=new THREE.MeshLambertMaterial({emissive:0x4a4038}));
const _dmgO=new THREE.Object3D();
/* sway: how far over a tall one leans, melt 0 to 1 */
function dmgShow(V,c,sway,melt){const G=dmgGeo(),cup=c.k==='p';V.base.geometry=G[c.k];let y=cup?.050:.128,x=0,tilt=0,tx=0,ty=y,tr=.02,lx=0,lz=0;const n=c.s.length;
  for(let i=0;i<6;i++){const m=V.b[i],q=c.s[i];m.visible=!!q;if(!q)continue;m.geometry=G.b[q[0]];const r=DMG_R*Math.pow(clamp(q[1],.35,1.75),.38);let bx=0,bz=0,by;
    if(cup){const L=n<2?[[0,0,0]]:[[-.018,.002,0],[.019,-.004,.003],[0,.004,.047],[-.014,.0,.084],[.012,0,.118],[0,0,.15]];[bx,bz,by]=L[i];by+=y+r*.45;}
    else{by=y+r*.62;y=by+r*.80;tilt=(sway||0)*i*i*.10;x=(sway||0)*i*i*.010;bx=x+.003*Math.sin(i*2.3+q[0]);bz=.003*Math.cos(i*1.7);}
    const s=1-.20*(melt||0);m.position.set(bx,by-(melt||0)*.006,bz);m.scale.set(r*(1+.10*(melt||0)),r*s,r*(1+.10*(melt||0)));m.rotation.set(0,i*1.9+q[0],-tilt);tx=bx;ty=by+r*.62;tr=r;lx=bx;lz=bz;}
  if(!n){ty=cup?.03:.122;}V.w.visible=c.t==='w'&&c.n>0;V.w.position.set(tx+.010,ty-.018,lz-.012);V.w.rotation.set(-.15,.5,-.18-tilt);V.h.visible=c.t==='h'&&c.n>0;V.h.position.set(tx-.002,ty-.003,lz);
  const k=c.t==='s'?Math.min(40,c.n*2):0;if(V.bits.count!==k||V.sw!==sway){V.bits.count=k;V.sw=sway;for(let i=0;i<k;i++){const a=i*2.4,e=.12+1.15*Math.sqrt((i+.5)/40);_dmgO.position.set(tx+Math.sin(e)*Math.cos(a)*tr*1.03,ty-tr*.62+Math.cos(e)*tr*1.0,lz+Math.sin(e)*Math.sin(a)*tr*1.03);_dmgO.rotation.set(i*1.3,i*2.1,i*.7);_dmgO.scale.setScalar(1);_dmgO.updateMatrix();V.bits.setMatrixAt(i,_dmgO.matrix);}V.bits.instanceMatrix.needsUpdate=true;}
  V.top.set(tx,ty,lz);V.g.visible=true;return V;}
/* the picture they hold up */
const dmgHex=c=>'#'+c.toString(16).padStart(6,'0');
function dmgCard(g,T,W_,H_){g.clearRect(0,0,W_,H_);g.fillStyle='#fffaf0';g.strokeStyle='#e86a8e';g.lineWidth=10;g.beginPath();g.roundRect(8,8,W_-16,H_-16,44);g.fill();g.stroke();const cx=W_/2,n=T.s.length,cup=T.k==='p',R=n>3?30:44,stp=n>3?40:58;let y=cup?H_-92:H_-150;
  const ball=(x,y,f)=>{g.fillStyle=dmgHex(DMG_F[f].c[0]);g.strokeStyle='rgba(60,30,20,.55)';g.lineWidth=4;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.stroke();g.fillStyle=dmgHex(DMG_F[f].c[1]);for(let i=0;i<6;i++){g.beginPath();g.arc(x+Math.cos(i*2.4+f)*R*.55,y+Math.sin(i*2.4+f)*R*.55,R*(f===4?.10:.13),0,7);if(f===4)g.fillStyle='#3a2014';g.fill();}g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(x-R*.35,y-R*.4,R*.18,0,7);g.fill();};
  let top=[cx,0];if(cup){const L=n<2?[[0,-28]]:[[-34,-26],[34,-26],[0,-78]];for(let i=0;i<n;i++)ball(cx+L[i][0],y+L[i][1],T.s[i]);top=[cx+L[n-1][0],y+L[n-1][1]-R];g.fillStyle='#f6a0b8';g.strokeStyle='#8a3a50';g.lineWidth=5;g.beginPath();g.moveTo(cx-78,y-14);g.lineTo(cx+78,y-14);g.lineTo(cx+56,y+62);g.lineTo(cx-56,y+62);g.closePath();g.fill();g.stroke();g.fillStyle='#fff6ea';for(let k=-1;k<2;k++)g.fillRect(cx+k*40-9,y-10,18,68);}
  else{g.fillStyle='#e0a04e';g.strokeStyle='#8a5220';g.lineWidth=5;const w=n>3?34:46;g.beginPath();g.moveTo(cx-w,y+10);g.lineTo(cx+w,y+10);g.lineTo(cx,y+126);g.closePath();g.fill();g.stroke();g.lineWidth=3;for(const k of[-.5,0,.5]){g.beginPath();g.moveTo(cx+k*w*1.4,y+12);g.lineTo(cx+k*w*.2+w*.25,y+90);g.moveTo(cx+k*w*1.4,y+12);g.lineTo(cx+k*w*.2-w*.25,y+90);g.stroke();}for(let i=0;i<n;i++)ball(cx,y-R*.35-i*stp,T.s[i]);top=[cx,y-R*1.35-(n-1)*stp];}
  if(T.t==='h'){g.fillStyle='#c4122c';g.beginPath();g.arc(top[0],top[1]-8,14,0,7);g.fill();g.strokeStyle='#5a7a2a';g.lineWidth=4;g.beginPath();g.moveTo(top[0],top[1]-20);g.quadraticCurveTo(top[0]+4,top[1]-38,top[0]+20,top[1]-42);g.stroke();}
  else if(T.t==='w'){g.save();g.translate(top[0]+14,top[1]+22);g.rotate(.45);g.fillStyle='#d89a48';g.strokeStyle='#8a5220';g.lineWidth=4;g.fillRect(-13,-74,26,82);g.strokeRect(-13,-74,26,82);g.beginPath();for(let k=1;k<5;k++){g.moveTo(-13,-74+k*16);g.lineTo(13,-74+k*16);}g.stroke();g.restore();}
  else if(T.t==='s')for(let i=0;i<16;i++){g.save();g.translate(top[0]+Math.cos(i*2.4)*R*.75*Math.sqrt((i+1)/16),top[1]+R*.55+Math.sin(i*2.4)*R*.55*Math.sqrt((i+1)/16));g.rotate(i*1.3);g.fillStyle=dmgHex(DMG_BITC[i%5]);g.fillRect(-8,-3,16,6);g.restore();}}
function dmgBubble(st){const G=DMGE,B=G.bub||(G.bub=[]);if(B[st])return B[st];const c=document.createElement('canvas');c.width=256;c.height=352;const t=new THREE.CanvasTexture(c),m=new THREE.Mesh(new THREE.PlaneGeometry(.40,.55),new THREE.MeshBasicMaterial({map:t,transparent:true,fog:false}));m.renderOrder=4;m.i=null;scene.add(m);m.visible=false;return B[st]={m,c,t,k:''};}

/* ---------- the kiosk ---------- local: z towards the sea, x to the east. Behind the counter you face the sea */
dmLater(function*(){const G=DMGE,A=DMW.gel,y=DMSITES.harbour.y+.045,g=G.g=new THREE.Group();g.position.set(A.x,y,A.z);scene.add(g);G.sh={x:A.x,z:A.z,y,ox:0,oz:1,rx:1,rz:0,g,open:true};
  const b=new GB(),fl=new GB(true),bl=new GB(),MI=0x9fd0c0,CR=0xfbf1de,PK=0xf2a2b4,WD=0xc89a62,Y=DMG_Y;b.m=null;const W2=2.55,B=(...a)=>DMK.box(b,...a);
  /* a tiled floor, the counter with a pink band, side walls, and a back with a way in at the east end */
  fl.m=null;dmFloor(fl,-W2,W2,-2.05,.98,.012,0xefe2cc,0);dmStatic(fl,A.x,A.z,y,0,900);B(-W2,0,.86,W2,Y+.16,1.0,MI);B(-W2,0,.985,W2,.16,1.03,0x6aa898);B(-W2,.62,.99,W2,.72,1.02,PK);for(let i=0;i<17;i++){const x=-W2+.15+i*.30;B(x-.12,.20,1.0,x+.12,.58,1.012,i%2?CR:0xbfe2d6);}
  B(-W2,Y-.05,0,W2,Y,.90,0xa8c4b8);B(-W2,0,.02,W2,Y-.05,.10,0xe4d4b8);
  for(const s of[-1,1]){B(Math.min(s*W2,s*(W2-.10)),0,-2.05,Math.max(s*W2,s*(W2-.10)),1.05,1.0,MI);B(Math.min(s*W2,s*(W2-.12))-.01,1.05,-2.05,Math.max(s*W2,s*(W2-.12))+.01,1.10,1.0,CR);}
  B(-W2,0,-2.05,1.15,2.55,-1.95,CR);B(-W2,0,-2.09,1.15,1.05,-2.05,MI);B(-W2,1.05,-2.10,1.15,1.12,-2.05,PK);B(2.30,0,-2.05,W2,2.55,-1.95,CR);
  for(const x of[-W2+.06,W2-.06])for(const z of[-2.0,.94])b.tube([x,0,z],[x,2.62,z],.05,.05,8,0xffffff);b.tube([0,Y,.93],[0,2.62,.93],.035,.035,8,0xffffff);
  yield;/* roof and fascia, bulbs along it */
  B(-W2-.18,2.58,-2.22,W2+.18,2.70,1.16,0xfff6ea,0,0,true);B(-W2-.22,2.70,-2.26,W2+.22,3.02,1.20,PK);B(-W2-.26,3.02,-2.30,W2+.26,3.08,1.24,0xfff6ea);for(let i=0;i<19;i++)for(const z of[1.27,-2.33])bl.geo(new THREE.SphereGeometry(.042,8,6),0xffe2a0,new THREE.Matrix4().setPosition(-W2+i*.283,2.66,z));bl.tube([-1.2,2.55,-.7],[1.2,2.55,-.7],.03,.03,6,0xfff0d0);{const m=new THREE.Mesh(bl.build(),new THREE.MeshBasicMaterial({vertexColors:true}));m.position.set(A.x,y,A.z);scene.add(m);DMSTAT.push({m,x:A.x,z:A.z,far:900});for(const[z,k]of[[1.6,.75],[-3.2,.45]]){const q=new THREE.Mesh(poolG,poolMat);q.position.set(A.x,y+.10,A.z+z);q.scale.set(k,1,k);q.renderOrder=2;q.updateMatrixWorld();scene.add(q);POOLS.add(q);}}
  yield;/* an awning in cream and pink on the sea side, with a scalloped edge */
  {const n=19,x0=-W2-.15,w=(W2+.15)*2/n;for(let i=0;i<n;i++){const a=x0+i*w,e=a+w,c=i%2?0xfff6ea:PK,z0=1.18,z1=2.35,y0=2.98,y1=2.44;b.quad([a,y1,z1],[e,y1,z1],[e,y0,z0],[a,y0,z0],c);b.quad([e,y1-.02,z1],[a,y1-.02,z1],[a,y0-.02,z0],[e,y0-.02,z0],i%2?0xe8dccc:0xd88a9c);const m=(a+e)/2;for(const s of[1,-1]){const P_=[[a,y1,z1+.002*s],[a,y1-.12,z1+.002*s],[m,y1-.20,z1+.002*s],[e,y1-.12,z1+.002*s],[e,y1,z1+.002*s]];for(let k=1;k<4;k++)s>0?b.tri(P_[0],P_[k],P_[k+1],c):b.tri(P_[0],P_[k+1],P_[k],c);}}}
  {const m=dmStatic(b,A.x,A.z,y,0,1500,dmgM),q=m.geometry.attributes.color.array;/* pale paint in full sun would burn out */for(let i=0;i<q.length;i++)q[i]*=.66;}yield;
  /* the big cone on the roof */
  {const p=new GB();p.m=null;p.geo(new THREE.CylinderGeometry(.52,.07,1.5,28,12,true).translate(0,.75,0),(C,x,y,z)=>{const a=Math.atan2(z,x),e=Math.max(Math.sin(a*6+y*9),Math.sin(a*6-y*9));C.setHex(e>.86?0xa8662c:0xdc9c50);});p.tube([0,1.46,0],[0,1.58,0],.57,.58,28,0xe4a860);for(const[yy,r,c,f]of[[1.86,.56,0xf49ab0,1],[2.52,.48,0xc0dc9c,2],[3.06,.38,0xfff2d2,4]])p.geo(new THREE.SphereGeometry(r,26,18),(C,x,y,z)=>C.setHex(c).multiplyScalar(.93+.12*vnoise(x*4+f*3+9,z*4+y*4+9)),new THREE.Matrix4().makeScale(1,.88,1).setPosition(0,yy,0));p.geo(new THREE.SphereGeometry(.13,16,12),0xc4122c,new THREE.Matrix4().setPosition(.02,3.46,0));p.tube([.02,3.56,0],[.14,3.82,0],.018,.014,6,0x5a7a2a);
   const m=dmStatic(p,A.x,A.z-.55,y+3.0,0,2500,dmgM);m.rotation.z=.10;m.updateMatrix();m.updateMatrixWorld(true);}
  /* signs, on the sea side and on the square's */
  {const t=canTex(1024,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#fffaf0';c.font='italic 900 92px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=12;c.strokeStyle='#a83a56';c.lineJoin='round';c.strokeText('Gelateria Pia',w/2,h/2+4);c.fillText('Gelateria Pia',w/2,h/2+4);});for(const[z,ry]of[[1.225,0],[-2.275,Math.PI]]){const m=picMesh(g,t,2.5,.31,0,2.86,z,ry);m.material.transparent=true;}
   const n=canTex(512,384,(c,w,h)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.strokeStyle='#e86a8e';c.lineWidth=12;c.strokeRect(10,10,w-20,h-20);c.textAlign='center';c.fillStyle='#a83a56';c.font='italic 900 44px Georgia, serif';c.fillText('Oggi, today, always',w/2,66,w-70);c.textAlign='left';c.font='800 26px Rubik, sans-serif';DMG_F.forEach((F,i)=>{const x=34+(i%2)*226,yy=130+(i>>1)*62;c.fillStyle=dmgHex(F.c[0]);c.strokeStyle='#8a6a5a';c.lineWidth=3;c.beginPath();c.arc(x+16,yy-10,17,0,7);c.fill();c.stroke();c.fillStyle='#4a2a2a';c.fillText(F.n[0].toUpperCase()+F.n.slice(1),x+42,yy-1,176);});c.textAlign='center';c.fillStyle='#a83a56';c.font='800 34px Rubik, sans-serif';c.fillText('Round the front!',w/2,346);});picMesh(g,n,1.7,1.27,-.7,1.86,-2.105,Math.PI);
   G.clock=canTex(384,256,()=>{});picMesh(g,G.clock,.60,.40,-.80,1.75,-1.94,0);G.best=canTex(384,320,()=>{});picMesh(g,G.best,.60,.50,-1.60,1.78,-1.94,0);}
  yield;
  /* what's on the counter, at each window */
  for(const s of[0,1]){const p=new GB(),r=mulberry(9+s),X=DMG_S[s],at=(u,w)=>[X-u,w];p.m={x:X,y:Y,z:0,co:-1,si:0};   /* now x is u, and z is minus w */
    const Q=(u0,h0,w0,u1,h1,w1,c)=>p.box(u0,h0,-w1,u1,h1,-w0,c,true),ball=(x,h,z,rr,c,sy)=>p.geo(new THREE.SphereGeometry(rr,12,9),c,new THREE.Matrix4().makeScale(1,sy||1,1).setPosition(x,h,-z));
    Q(-.49,0,.375,.49,.045,.93,0xe8ecec);Q(-.505,.045,.365,.505,.058,.38,0xb8c0c4);
    for(let i=0;i<6;i++){const[u,w]=DMG_TB(i),F=DMG_F[i],hu=.138,hw=.118,N=30,M=24,H=(a,e)=>{const x=a*2-1,z=e*2-1,ed=smooth(1,.72,Math.abs(x))*smooth(1,.72,Math.abs(z));return .050+ed*(.040+.012*Math.sin(x*5+z*9+i)+.010*Math.sin(z*17+x*4+i*2)+.016*(vnoise(a*5+i*7,e*5+3)-.5));};
      for(const[a,c]of[[[u-hu-.008,w-hw-.008,u+hu+.008,w-hw],0],[[u-hu-.008,w+hw,u+hu+.008,w+hw+.008],0],[[u-hu-.008,w-hw,u-hu,w+hw],0],[[u+hu,w-hw,u+hu+.008,w+hw],0]])Q(a[0],.045,a[1],a[2],.074,a[3],0xc8d0d4);
      const V=(a,e)=>[u-hu+a*hu*2,H(a,e),-(w-hw+e*hw*2)],col=(a,e)=>{const C=new THREE.Color(F.c[0]).lerp(_dmgA.setHex(F.c[1]),clamp(.5+.9*Math.sin((e*2-1)*17+(a*2-1)*4+i*2)*.5,0,1)*.8);if(i===4&&vnoise(a*17+3,e*15+3)>.72)C.setHex(0x3a2014);return C;};
      {const k0=p.k;for(let e=0;e<=M;e++)for(let a=0;a<=N;a++){const A=a/N,E_=e/M,q=V(A,E_),nx=-(H(Math.min(1,A+.02),E_)-H(Math.max(0,A-.02),E_))/(.04*hu*2),nz=(H(A,Math.min(1,E_+.02))-H(A,Math.max(0,E_-.02)))/(.04*hw*2),l=Math.hypot(nx,1,nz);p.v(q[0],q[1],q[2],nx/l,1/l,nz/l,col(A,E_));}for(let e=0;e<M;e++)for(let a=0;a<N;a++){const k=k0+e*(N+1)+a;p.i.push(k,k+1,k+N+2,k,k+N+2,k+N+1);}}
      if(i%2)yield;/* something on top of each, so you can tell what it is */
      const gx=u+.075,gw=w+.055,top=.098;
      if(i===0||i===5)for(let k=0;k<3;k++)p.geo(new THREE.CylinderGeometry(.026,.026,.005,20),(C,x,yy,z)=>{const dx=x-(gx-k*.028),dz=z+gw,d=Math.hypot(dx,dz);C.setHex(d>.0225?(i?0xe06a1c:0xf0c820):(i?0xe8452a:0xfaf0a0));if(d<.022&&Math.abs(Math.sin(Math.atan2(dz,dx)*4))<.15)C.setHex(0xfff6d8);},new THREE.Matrix4().makeRotationX(-.5+k*.1).setPosition(gx-k*.028,top+k*.006,-gw));
      else if(i===1)for(let k=0;k<3;k++){const x=gx-k*.036,z=gw+(k%2)*.012;p.geo(new THREE.ConeGeometry(.017,.032,12).rotateX(Math.PI),(C,a,b_)=>C.setHex(Math.sin(a*900)*Math.sin(b_*700)>.6?0xf0c860:0xc8202c),new THREE.Matrix4().setPosition(x,top+.008,-z));p.tube([x,top+.024,-z],[x,top+.030,-z],.013,.004,7,0x4f8a34,true);}
      else if(i===2)for(let k=0;k<9;k++)ball(gx-.04+(r()-.5)*.09,top-.004,gw+(r()-.5)*.05,.008,k%2?0x7a9a3a:0xb89a6a,.7);
      else if(i===3)for(let k=0;k<4;k++){p.at(X-(gx-k*.026),Y+top+.004,gw+(k%2)*.02,k*.8);p.cbox(0,0,0,.034,.006,.022,k%2?0x3a1c0e:0xf0e2c4,true);p.m={x:X,y:Y,z:0,co:-1,si:0};}
      else for(let k=0;k<7;k++){p.at(X-(gx-.04+(r()-.5)*.09),Y+top,gw+(r()-.5)*.05,k);p.cbox(0,0,0,.022,.004,.010,0x3a2014,true);p.m={x:X,y:Y,z:0,co:-1,si:0};}}
    yield;/* a sheet of curved glass between them and it, its rail, and the ledge you hand things over */
    for(const u of[-.50,.50])p.tube([u,.0,-.94],[u,.20,-.965],.006,.006,7,0xd8dde0);p.tube([-.50,.20,-.965],[.50,.20,-.965],.006,.006,7,0xd8dde0);
    /* cones on their side in a holder, cups in a stack, each on its own board */
    {const[u,w]=DMG_K.c.at;Q(u-.105,0,w-.075,u+.105,.012,w+.075,WD);Q(u-.105,.060,w-.075,u+.105,.070,w+.075,WD);for(const a of[-.1,.1])for(const e of[-.07,.07])p.tube([u+a*.97,0,-(w+e)],[u+a*.97,.062,-(w+e)],.006,.006,6,WD);const cg=dmgGeo().c;for(let k=0;k<6;k++){const mm=new THREE.Matrix4().setPosition(X-(u-.068+(k%3)*.068),Y+.022,w-.034+(k/3|0)*.068);const C0=cg.attributes.color;const q=p.m;p.m=null;p.geo(cg,(c,a,b_,d,i)=>{const j=cg.index?cg.index.getX(i):i;c.setRGB(C0.getX(j),C0.getY(j),C0.getZ(j));},mm);p.m=q;}}
    {const[u,w]=DMG_K.p.at,cg=dmgGeo().p,C0=cg.attributes.color;Q(u-.075,0,w-.075,u+.075,.012,w+.075,WD);for(let k=0;k<5;k++){const q=p.m;p.m=null;p.geo(cg,(c,a,b_,d,i)=>{const j=cg.index?cg.index.getX(i):i;c.setRGB(C0.getX(j),C0.getY(j),C0.getZ(j));},new THREE.Matrix4().setPosition(X-u,Y+.012+k*.014,w));p.m=q;}}
    yield;/* sprinkles, wafers, cherries */
    {const[u,w]=DMG_T.s.at;p.tube([u,0,-w],[u,.050,-w],.052,.056,22,0x58b8c8);p.tube([u,.040,-w],[u,.0405,-w],.050,.050,20,0xf6d8e4,true);for(let k=0;k<70;k++){const a=k*2.4,d=.046*Math.sqrt(k/70);p.at(X-(u+Math.cos(a)*d),Y+.043+r()*.004,w+Math.sin(a)*d,r()*6);p.cbox(0,0,0,.010,.003,.003,DMG_BITC[k%6]);}p.m={x:X,y:Y,z:0,co:-1,si:0};}
    {const[u,w]=DMG_T.w.at;p.tube([u,0,-w],[u,.075,-w],.046,.050,20,0xf0ead8);for(let k=0;k<7;k++){const a=k*.9;p.at(X-(u+Math.cos(a)*.022),Y+.03,w+Math.sin(a)*.022,a);p.cbox(0,.055,0,.034,.11,.005,k%2?0xe0aa62:0xd09a50,true);}p.m={x:X,y:Y,z:0,co:-1,si:0};}
    {const[u,w]=DMG_T.h.at;p.tube([u,0,-w],[u,.045,-w],.045,.056,22,0xffffff);for(let k=0;k<16;k++){const a=k*2.4,d=.040*Math.sqrt((k%10+.4)/10);ball(u+Math.cos(a)*d,.045+(k>9?.018:0),w+Math.sin(a)*d,.0135,k%3?0xc4122c:0xd83a48);}}
    p.tube([0,0,-DMG_MAT[1]],[0,.006,-DMG_MAT[1]],.085,.085,30,0xffffff,true);p.tube([0,.006,-DMG_MAT[1]],[0,.0065,-DMG_MAT[1]],.074,.074,30,0xf6a0b8,true);
    p.m=null;const q=p.build();q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.k*2),2));const m=new THREE.Mesh(q,wkMat());g.add(m);
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.19),baGlass());gl.position.set(X,Y+.10,.955);gl.renderOrder=3;g.add(gl);yield;}
  /* the scoop, made to be held: the bowl of it at 0,0,0 */
  G.scoop=[0,1].map(()=>{const m=new THREE.Mesh(dmgScoopG(),wkShine());m.frustumCulled=false;m.rotation.order='YXZ';m.visible=false;g.add(m);return m;});G.ball=[0,1].map(()=>{const m=new THREE.Mesh(dmgGeo().b[0],wkMat());m.frustumCulled=false;m.visible=false;g.add(m);return m;});
  G.tool=new THREE.Mesh(dmgGeo().w,wkMat());G.tool.frustumCulled=false;G.tool.visible=false;g.add(G.tool);G.pinch=new THREE.InstancedMesh(dmgGeo().bit,dmgBitM(),14);for(let i=0;i<14;i++)G.pinch.setColorAt(i,_dmgA.setHex(DMG_BITC[i%6]));G.pinch.frustumCulled=false;G.pinch.visible=false;g.add(G.pinch);
  /* two tables in the sun, and pots of lemon trees */
  {const t=new GB(true),f=new DmLeaf(),r=mulberry(77);t.m=null;dmTable(t,-4.6,.4,0,r,0xf2a2b4);dmTable(t,4.6,.4,0,r,0x9fd0c0);for(const x of[-3.1,3.1])DMK.pot(t,x,0,-1.7,2.0,r,f);const m=dmCellMesh({x:A.x,z:A.z},t,f,true);m.position.y=y;m.updateMatrixWorld(true);m.traverse(o=>{o.updateMatrix();o.updateMatrixWorld();});DMSTAT.push({m,x:A.x,z:A.z,far:900});}
  addRect(A.x,A.z+.95,W2,.10,0);addRect(A.x-.70,A.z-2.0,1.85,.10,0);addRect(A.x+2.42,A.z-2.0,.13,.10,0);for(const s of[-1,1])addRect(A.x+s*(W2-.05),A.z-.52,.06,1.52,0);addRoof(A.x,A.z-.1,W2+.2,2.3,0);
  G.boss=look(mulberry(41),{kind:'staff',top:0xf2a2b4,leg:0x3a4a5a,hair:0x3a2414,skin:.34,size:.95,va:{x:4,y:0,z:1,w:1.06,s:.96}});G.job=shiftJob('gelato');G.ready=true;DMGE.board();});
let _dmgS=null;function dmgScoopG(){return _dmgS||(_dmgS=wkGeo(p=>{const R=DMG_R*1.06,g=new THREE.SphereGeometry(R,22,12,0,6.2832,0,Math.PI*.5);p.geo(g,0xd8dee2);p.geo(new THREE.TorusGeometry(R,.0022,6,30).rotateX(Math.PI/2),0xeef2f4);p.tube([0,R*.55,R*.75],[0,.050,.075],.006,.0065,9,0xc8ced2);p.tube([0,.050,.072],[0,.086,.150],.0115,.0135,14,0xf08aa8);p.tube([0,.086,.150],[0,.0875,.153],.0135,.008,12,0xd0708c,true);}));}

/* ---------- at the window ---------- */
/* what's next: {k, at:[u,h,w], r, say} */
function dmgWant(T,c){if(!T)return null;if(!c)return{k:T.k,z:'k'};const L=T.s.slice();for(const q of c.s){const i=L.indexOf(q[0]);if(i>=0)L.splice(i,1);}return L.length&&c.s.length<T.s.length?{k:L[0],z:'t'}:T.t&&!c.n?{k:T.t,z:'x'}:{z:'give'};}
/* are they at the window yet? */
const dmgHere=T=>{const g=DMGE.guests.find(g=>g.T.i===T.i);return!!g&&g.near;};
const dmgT=()=>{const S=dmgOn(),G=DMGE;return S&&G.cur>=0&&!S.res.has(G.cur)?shiftTicket(S,G.cur):null;};
function dmgZone(u,w){const n=(a,b,r)=>Math.hypot(u-a,w-b)<r;if(w>.90&&w<1.25&&u>-.35&&u<.60)return{z:'hand'};if(n(...DMG_MAT,.115))return{z:'mat'};for(const k in DMG_K)if(n(...DMG_K[k].at,.13))return{z:'k',k};for(const k in DMG_T)if(n(...DMG_T[k].at,.105))return{z:'x',k};if(w>.38&&w<.93&&Math.abs(u)<.49)return{z:'t',k:clamp(Math.floor((u+.465)/.31),0,2)+(w>.655?3:0)};return{z:''};}
const dmgSize=t=>Math.min(1.75,.15+t*1.0),dmgHow=z=>z<.66?0:z<=1.36?1:2;
function dmgWork(st){const G=DMGE,S=dmgOn();G.st=st;const W=shiftWork({id:st?'H':'G',sh:G.sh,x:DMG_S[st],z:0,yaw:Math.PI,y:DMG_Y,back:.34,reach:1.10,u:[-.78,.78],w:[.03,1.22],cu:.05,cw:.24,eye:[.0,.76,-.34],look:[.0,.13,.86],fov:66,speed:1.12,hh:[.1,.1,.2],sc:null,ball:null,tool:null,
   leave(){if(G.anim&&!G.anim.done)G.anim.fin();G.scoop[0].visible=G.ball[0].visible=G.tool.visible=G.pinch.visible=false;W.ball=null;W.tool=null;},
   down(){const T=dmgT(),z=dmgZone(W.cu,W.cw),c=G.C;if(G.anim)return;
     if(W.tool){if(z.z==='mat'&&c){if(W.tool!=='s'){if(c.t&&c.t!==W.tool)c.n=0;c.t=W.tool;c.n=9;W.tool=null;wkTick(900,.05,.10,'sine',1200);shiftDirty();}return;}if(z.z==='x'){W.tool=z.k===W.tool?null:z.k;return;}W.tool=null;if(z.z!=='t'&&z.z!=='hand')return;}
     if(W.ball){if(z.z==='mat'&&c){if(c.s.length>=6)return;c.s.push([W.ball.f,W.ball.z]);W.ball=null;W.plop=.25;if(SFX['gelato-plop'])sfx('gelato-plop',.7);else{wkTick(190,.10,.22,'sine',90);wkTone('gelp',.05,420,.8);}shiftDirty();return;}if(z.z==='t'&&z.k===W.ball.f){W.ball=null;return;}if(z.z==='t'){W.ball=null;}else return;}
     if(z.z==='k'){if(!c||!c.s.length){G.C={k:z.k,s:[],t:'',n:0};G.born=S.t;wkTick(z.k==='c'?700:420,.05,.10,'triangle');shiftDirty();}return;}
     if(z.z==='t'){W.sc={f:z.k,t:0};return;}
     if(z.z==='x'){W.tool=z.k;wkTick(1100,.04,.07,'sine');return;}
     if(z.z==='hand'&&c&&c.s.length&&T&&dmgHere(T)){dmgGive(W,T);return;}},
   up(){const q=W.sc;W.sc=null;if(q&&q.t>.12){W.ball={f:q.f,z:dmgSize(q.t)};const h=dmgHow(W.ball.z);wkTick(h===1?880:h?300:520,.09,.12,'sine',h===1?1320:h?200:560);}},
   drag(dt){const c=G.C,z=dmgZone(W.cu,W.cw);W.plop=Math.max(0,(W.plop||0)-dt);
     /* a look down at the tubs, or up at whoever's waiting */
     {const up=smooth(.72,1.0,W.cw);W.look[1]=lerp(W.look[1],lerp(.13,.25,up),Math.min(1,dt*5));}
     if(W.held&&W.sc){const p=dmgHow(dmgSize(W.sc.t));W.sc.t+=dt;const q=dmgHow(dmgSize(W.sc.t));if(SFX['gelato-scoop'])sfx('gelato-scoop',.55,.7);else wkTone('gel',.035,620+W.sc.t*260+Math.sin(W.sc.t*26)*120,1.6);if(p===0&&q===1)wkTick(1200,.07,.09,'sine');}
     if(W.held&&W.tool==='s'&&z.z==='mat'&&c){if(c.t!=='s'){c.t='s';c.n=0;}W.sp=(W.sp||0)+dt;if(W.sp>.05){W.sp=0;if(c.n<20){c.n++;shiftDirty();}sfx('pizza-sprinkle',.35,.25);}}
     else if(W.tool==='s'&&!W.held&&c&&c.t==='s'&&c.n>5)W.tool=null;},
   hands(H){dmgHands(W,H);}});shiftDirty();return W;}
function dmgGive(W,T){const G=DMGE,S=dmgOn(),c=G.C;G.anim={t:0,c,T,done:false,fin(){if(this.done)return;this.done=true;G.anim=null;G.C=null;const w=S.t-(S.born[T.i]||0),J=dmgJudge(T,c,w);dmgGuestGets(T.i,c);if(shiftDone(T.i,J.q,J.pay,J.tip)){toast(starTxt(J.q)+'  '+DMG_FOLK[T.f].n,J.say);sfx(J.q>84?'order-bell':'cup-saucer',.35);}G.cur=-1;shiftDirty();}};}
/* kind marking: turn up with something cold and you'll be thanked for it */
function dmgJudge(T,c,w){const F=DMG_FOLK[T.f],need=T.s.slice();let hit=0,sz=0;for(const q of c.s){const i=need.indexOf(q[0]);if(i>=0){need.splice(i,1);hit++;}const h=dmgHow(q[1]);sz+=h===1?1:h?.85:.45;}const n=T.s.length,fl=hit/n-Math.max(0,c.s.length-n)*.05,sq=sz/Math.max(1,c.s.length),top=T.t?c.t===T.t&&c.n>3?1:c.n?.5:.15:c.n?.8:1,q=100*(.18+.42*clamp(fl,0,1)+.18*sq+.12*top+.05*(c.k===T.k?1:0)+.05*clamp(1-(w-45)/70,0,1));
  const big=c.s.some(q=>dmgHow(q[1])===2),wee=c.s.some(q=>dmgHow(q[1])===0),miss=need[0];let say=F.ok;
  if(T.tower&&fl>.9)say='"IT\'S TALLER THAN MY HEAD."';else if(fl<.99&&miss!==undefined&&c.s.length>=n)say='"I pointed at the '+DMG_F[miss].n+'. This is '+DMG_F[c.s[0][0]].n+'. You know what? Fine. It\'s fate."';else if(c.s.length<n)say='"There was more of it in the picture. But I like the start."';else if(top<.4)say='"No '+DMG_T[T.t].n.replace(/^an? /,'')+'? I\'ll imagine it."';else if(big&&T.seed<.6)say='"That is not a scoop, that is a hat. I\'m not complaining."';else if(wee)say='"Is this for my doll? She\'ll be delighted."';else if(c.k!==T.k)say=T.k==='c'?'"I said a cone, but a cup is very grown up."':'"I wanted a cup. My sleeve will find out why."';
  return{q:clamp(Math.round(q),20,100),pay:2.4+n*1.2+q*.035+(T.tower?5:0),tip:(q>=88?2:q>=60?1:0)+(big?1:0),say};}
function dmgHands(W,H){const G=DMGE,z=dmgZone(W.cu,W.cw),c=G.C,u=W.cu,w=W.cw,t=FX.time.value;let h=.13;
  if(z.z==='t'||W.sc)h=W.sc?.112-.012*Math.sin(W.sc.t*9):.150;else if(z.z==='mat')h=c?(c.k==='c'?.15:.08)+c.s.length*.05*(c.k==='c'?1:.45)+.045-(W.plop||0)*.06:.10;else if(z.z==='k')h=.13;else if(z.z==='x')h=.11;else if(z.z==='hand')h=.30;
  if(W.tool==='s'&&W.held&&z.z==='mat')h+=.05;let U=u,V=w>.84?.84+(w-.84)*.25:w;/* it's the left hand that hands it over: this one needn't go all the way */if(W.sc){const s=Math.min(1,W.sc.t);U=lerp(u,DMG_TB(W.sc.f)[0]+.02,.5)+Math.sin(W.sc.t*7)*.018;V=lerp(w,DMG_TB(W.sc.f)[1],.5)+Math.cos(W.sc.t*7)*.03;}
  const q=W.hh,k=W.sc?.5:.38;for(const[i,v]of[[0,U],[1,h],[2,V]])q[i]+=(v-q[i])*k;
  const S_=G.scoop[0],B_=G.ball[0],Tm=G.tool,X=DMG_S[G.st],put=(m,a,b,d)=>{m.visible=true;m.position.set(X-a,DMG_Y+b,d);};G.pinch.visible=Tm.visible=false;
  if(W.tool){S_.visible=false;B_.visible=false;if(W.tool==='s'){G.pinch.visible=true;G.pinch.position.set(X-q[0],DMG_Y+q[1]-.02,q[2]);const f=W.held&&z.z==='mat';for(let i=0;i<14;i++){const d=f?((t*1.9+i*.071)%1):0;_dmgO.position.set(Math.cos(i*2.4)*.012*(1+d),-d*.09+(f?0:Math.sin(i*5)*.004),Math.sin(i*2.4)*.012*(1+d));_dmgO.rotation.set(i,i*2+t*3*d,i*3);_dmgO.scale.setScalar(1);_dmgO.updateMatrix();G.pinch.setMatrixAt(i,_dmgO.matrix);}G.pinch.instanceMatrix.needsUpdate=true;}
    else{Tm.geometry=dmgGeo()[W.tool];put(Tm,q[0],q[1]-(W.tool==='w'?.075:.045),q[2]);Tm.rotation.set(0,Math.PI,0);}H.r=[q[0]+.004,q[1]+.006,q[2]-.006];H.rt=1.0;}
  else{put(S_,q[0],q[1],q[2]);/* bowl down in the tub, up when there's something in it */const f=W.sc?Math.sin(W.sc.t*9)*.35:0;S_.rotation.set(W.ball?-.15:.12+f,Math.PI,0);H.r=[q[0]+.004,q[1]+.075,q[2]-.118];H.rt=.55;
    const Z=W.sc?dmgSize(W.sc.t):W.ball?W.ball.z:0;B_.visible=Z>0;if(Z){B_.geometry=dmgGeo().b[W.sc?W.sc.f:W.ball.f];const r=DMG_R*Math.pow(Z,.55);put(B_,q[0],q[1]-r*.42,q[2]);B_.scale.setScalar(r);B_.rotation.set(0,Z*2,0);if(W.sc){const h=dmgHow(Z),[x,y,z_]=W.at(q[0],q[1]-.005,q[2]);dmgRing('sc',x,y,z_,.050+.035*Z,h===1?1:h?2:0);}}}
  /* the left hand's round whatever you're making */
  const a=G.anim;if(c&&!a){H.l=[-.052,c.k==='c'?.075:.040,DMG_MAT[1]-.008];H.lt=.35;}else if(a){const e=smooth(0,.55,a.t);H.l=[lerp(-.05,DMG_HAND[0]-.04,e),lerp(.075,DMG_HAND[2]+.03,e)+Math.sin(e*3.1)*.12,lerp(DMG_MAT[1],DMG_HAND[1]-.10,e)];H.lt=.2;}else{H.l=[-.34,.03,.12];H.lt=.5;}
  if(u<-.36&&!W.sc&&!W.ball&&!W.tool&&!c&&!a){H.l=[u,.10,w-.03];H.lt=.5;H.r=[.18,.10,.02];S_.position.set(X-.18,DMG_Y+.04,.14);}}
/* the line at the bottom: two to four words */
function dmgSay(W){const G=DMGE,T=dmgT(),c=G.C,z=dmgZone(W.cu,W.cw),n=dmgWant(T,c);if(G.anim)return'';if(W.sc){const h=dmgHow(dmgSize(W.sc.t));return h===0?'Keep holding':h===1?'Let go!':'That\'s enormous';}
  if(W.ball)return c?'Click: On the '+(c.k==='c'?'cone':'cup'):'Get a cone first';if(W.tool)return W.tool==='s'?'Hold: Sprinkle':'Click: Pop it on';if(!T)return openTickets().length?'':'Nobody waiting. Breathe';if(!n)return'';
  return n.z==='k'?'Click: Take a '+DMG_K[n.k].n:n.z==='t'?'Hold: Scoop '+DMG_F[n.k].n:n.z==='x'?'Click: '+DMG_T[n.k].n[0].toUpperCase()+DMG_T[n.k].n.slice(1):'Click: Hand it over';}

/* ---------- whose turn, and who's where ---------- */
const dmgMates=()=>myCrew().map(m=>({m,q:m.s.ge})).filter(o=>o.q);
function dmgClaim(S){const G=DMGE,M=dmgMates(),taken=new Set(M.map(o=>o.q.cur));
  /* both of you had the same idea: whoever's been on longer keeps them */
  if(G.cur>=0&&(S.res.has(G.cur)||M.some(o=>o.q.cur===G.cur&&o.m.s.slot<S.slot)))G.cur=-1;if(G.cur>=0||!SHF.work||G.anim)return;for(const T of openTickets())if(!taken.has(T.i)){const w=G.guests.find(g=>g.T.i===T.i);if(!w||Math.hypot(w.x-DMG_S[G.st],w.z-1.6)>4.2)return;/* once they're nearly here */G.cur=T.i;const g=G.guests.find(g=>g.T.i===T.i);G.asked=T.i;toast(DMG_FOLK[T.f].n,DMG_FOLK[T.f].ask);shiftDirty();return;}}
const DMG_Q=[[0,2.75],[.75,3.3],[-.7,3.6],[.3,4.2],[-.4,4.8],[.6,5.4],[-.8,6]];
function dmgGuestGets(i,c){const g=DMGE.guests.find(g=>g.T.i===i);if(g){g.c={k:c.k,s:c.s.map(q=>q.slice()),t:c.t,n:c.n};}}
function dmgFolk(S,dt){const G=DMGE,g=G.g;
  if(!G.crowd){G.crowd={};for(const k of['casual','coat','hood']){G.crowd[k]=crowd(BODY[k],pplMat,9);g.add(G.crowd[k]);}G.bossM=crowd(BODY.staff,pplMat,1);g.add(G.bossM);G.vw=[0,1,2,3,4].map(()=>dmgView());}
  if(S)S.born.forEach((b,i)=>{if(b>S.t||S.res.has(i)||G.guests.some(q=>q.T.i===i&&q.key===S.key))return;const T=shiftTicket(S,i),sd=T.rush?-1:T.seed<.5?-1:1;G.guests.push({T,key:S.key,x:sd*(9+T.seed*3),z:5+T.seed*3,a:sd>0?Math.PI/2:-Math.PI/2,ph:T.seed*9,sd,st:'in'});if(S.t-b>12){const q=G.guests[G.guests.length-1];q.x=DMG_Q[0][0];q.z=DMG_Q[0][1];}});
  const at=new Map();if(S){if(S===dmgOn()&&G.cur>=0)at.set(G.cur,G.st);for(const m of shiftMates(G.job))if(m.s.key===S.key&&m.s.ge&&m.s.ge.cur>=0)at.set(m.s.ge.cur,m.s.ge.st);}
  let n=0,v=0;for(const q of G.guests){const r=S&&q.key===S.key?S.res.get(q.T.i):{lost:true};let tx,tz,fa=0;const w=at.get(q.T.i);
    if(r){if(q.out===undefined)q.out=r.lost?0:1.5;q.out-=dt;}
    if(q.out!==undefined&&q.out<=0){tx=q.sd*14;tz=7+q.T.seed*4;if(Math.abs(q.x)>12.5)q.gone=true;}
    else if(w!==undefined||q.out!==undefined){const X=DMG_S[w!==undefined?w:q.w||0];q.w=w!==undefined?w:q.w;tx=X-.10;tz=1.62-(DMG_FOLK[q.T.f].kid?.12:0);}
    else{const s=DMG_Q[Math.min(n++,DMG_Q.length-1)];tx=s[0];tz=s[1];}
    const dx=tx-q.x,dz=tz-q.z,d=Math.hypot(dx,dz),go=d>.06,sp=Math.min(d/Math.max(dt,.001),go?1.6+Math.min(1.2,d*.12):0);if(go){q.x+=dx/d*sp*dt;q.z+=dz/d*sp*dt;}q.mv=lerp(q.mv||0,go&&d>.2?1:0,Math.min(1,dt*8));q.ph+=dt*6.2*q.mv;q.near=d<.35;const ya=q.mv>.3?Math.atan2(-dx,-dz):0;let e=ya-q.a;e=Math.atan2(Math.sin(e),Math.cos(e));q.a+=e*Math.min(1,dt*7);
    const m=G.crowd[q.T.folk.kind];q.i=m&&!q.gone?1:0;if(q.c&&!q.gone&&v<5){const V=G.vw[v++];dmgShow(V,q.c,.35*Math.sin(FX.time.value*3+q.ph)*q.mv+(q.T.tower?.5*Math.sin(FX.time.value*2.2):0),.25);const z_=q.T.folk.size,c=Math.cos(q.a),s=Math.sin(q.a),ox=.16*z_,oz=-.34*z_;V.g.position.set(G.sh.x+q.x+ox*c+oz*s,G.sh.y+1.04*z_,G.sh.z+q.z-ox*s+oz*c);V.g.rotation.set(0,q.a,0);V.g.scale.setScalar(1.15);}}
  for(let i=v;i<5;i++)G.vw[i].g.visible=false;G.guests=G.guests.filter(q=>!q.gone);
  const C=G.crowd;for(const k in C)C[k].count=0;for(const q of G.guests){const m=C[q.T.folk.kind];if(!m||m.count>=9)continue;const p=q.T.folk;p.phase=q.mv>.05?q.ph:q.T.seed*6;const w=at.has(q.T.i)&&q.near;putPerson(m,m.count++,p,q.x,0,q.z,q.a,q.mv>.05?q.mv:0,q.c?1.3:w?4:q.mv>.05?0:q.T.seed<.4?2:0);}
  for(const k in C){C[k].instanceMatrix.needsUpdate=true;for(const n of['iTop','iLeg','iHair','iMisc','iVar'])C[k].geometry.attributes[n].needsUpdate=true;}
  const p=G.boss;p.phase=1.7;putPerson(G.bossM,0,p,0,.012,-1.0,Math.PI,0,3);G.bossM.count=1;G.bossM.instanceMatrix.needsUpdate=true;for(const n of['iTop','iLeg','iHair','iMisc','iVar'])G.bossM.geometry.attributes[n].needsUpdate=true;
  /* the pictures, one at each window */
  for(const st of[0,1]){const B=dmgBubble(st);let T=null,q=null;for(const[i,w]of at)if(w===st&&!S.res.has(i)){T=shiftTicket(S,i);q=G.guests.find(g=>g.T.i===i&&g.key===S.key);}const on=!!T&&!!q&&q.near;if(on!==B.m.visible){B.m.visible=on;B.in=0;if(on)sfx('phone-pop',.25);}if(!on)continue;const k=S.key+T.i;if(B.k!==k){B.k=k;dmgCard(B.c.getContext('2d'),T,256,352);B.t.needsUpdate=true;}B.in=Math.min(1,B.in+dt*5);const s=smooth(0,1,B.in);B.m.scale.setScalar(s*(1+.15*Math.sin(s*3.1)));B.m.position.set(G.sh.x+DMG_S[st]-.46,G.sh.y+1.50,G.sh.z+1.42);B.m.rotation.set(-.12,Math.PI+.22,0);B.m.material.color.setScalar(lerp(1,.86,FX.night.value));}}

/* ---------- every frame, while you're about ---------- */
let _dmgV=null;
Object.assign(DMGE,{
  close(){return Math.abs(DMW.gel.x-bodyX())<90&&Math.abs(DMW.gel.z-bodyZ())<90;},
  home(){return P.foot&&Math.hypot(DMW.gel.x-FT.x,DMW.gel.z-FT.z)<16;},
  ticket:dmgTicket,gap:(i,c)=>i===1&&c>1?3.5:(i>=7&&i<=9?8:i===6?18:i<3?24:20)*(c>1?.62:1),quit:()=>({q:0,pay:0}),
  hold(T){const S=SHF.on,G=DMGE;return S.t-S.born[T.i]-T.wait<60&&(G.cur===T.i||dmgMates().some(o=>o.q.cur===T.i));},
  far(){const G=DMGE;G.spot=null;G.guests=[];if(G.crowd)for(const k in G.crowd)G.crowd[k].count=0;for(const V of[...(G.vw||[]),G.myV,G.maV])if(V)V.g.visible=false;for(const B of G.bub||[])if(B)B.m.visible=false;G.scoop[1].visible=G.ball[1].visible=false;wkHush(true);},
  tick(dt,live){const G=DMGE,S=dmgShift(),me=dmgOn();G.t+=dt;const nt=FX.night.value>.45;if(G.crowd&&nt!==G.nt){G.nt=nt;for(const m of[...Object.values(G.crowd),G.bossM])m.material=nt?pplInMat:pplMat;}
    dmgFolk(S,dt);if(me)dmgClaim(me);if(!G.myV){G.myV=dmgView();G.maV=dmgView();}
    if(G.anim&&(G.anim.t+=dt)>.62)G.anim.fin();
    G.myV.g.visible=G.maV.g.visible=false;if(me&&G.C&&(G.st>=0)){const a=G.anim,c=G.C,e=a?smooth(0,.6,a.t):0,x=lerp(DMG_MAT[0],DMG_HAND[0],e),y=lerp(.004,DMG_HAND[2],e)+Math.sin(e*3.1)*.12,w=lerp(DMG_MAT[1],DMG_HAND[1],e),W=SHF.work;const n=c.s.length;G.sw=lerp(G.sw||0,clamp(((W&&W.mu)||0)*0+Math.sin(G.t*2.1)*(n>3?.9:.15)*(1+e),-1.4,1.4),Math.min(1,dt*3));dmgShow(G.myV,c,G.sw,clamp((me.t-(G.born||0)-30)/40,0,1));G.myV.g.position.set(G.sh.x+DMG_S[G.st]-x,G.sh.y+DMG_Y+y,G.sh.z+w);G.myV.g.rotation.set(0,Math.PI,0);G.myV.g.scale.setScalar(1);}
    /* what your mate's making */
    if(S){const m=shiftMates(G.job).find(m=>m.s.key===S.key&&m.s.ge&&m.s.ge.k);if(m){const q=m.s.ge;dmgShow(G.maV,{k:q.k,s:q.s,t:q.t,n:q.n},Math.sin(G.t*2)*(q.s.length>3?.8:.1),0);G.maV.g.position.set(G.sh.x+DMG_S[q.st]-DMG_MAT[0],G.sh.y+DMG_Y+.004,G.sh.z+DMG_MAT[1]);G.maV.g.rotation.set(0,Math.PI,0);}
      const h=shiftMates(G.job).find(m=>m.s.key===S.key&&m.s.hands);G.scoop[1].visible=!!h;if(h){const st=h.s.hands.id==='H'?1:0,Z=dmgZone(h.s.hands.u,h.s.hands.w);G.scoop[1].position.set(DMG_S[st]-h.s.hands.u,DMG_Y+(Z.z==='mat'?.22:.13),h.s.hands.w);G.scoop[1].rotation.set(.1,Math.PI,0);}}else G.scoop[1].visible=false;
    G.clkT=(G.clkT||0)-dt;if(G.clkT<0){G.clkT=.25;wkClock(G,S,!!me,G.job,['Shutters in','Last cones','served']);}wkHush();
    /* where you'd start */
    const lx=FT.x-G.sh.x,lz=FT.z-G.sh.z;G.spot=null;if(live&&P.foot&&!SHF.work&&!CINE.sit&&Math.abs(lx)<3.3&&lz>-3.4&&lz<2.6){const st=dmgFreeSt(lx);if(me)G.spot=lz<1.2?['E: Back to the scoops',()=>dmgWork(st)]:null;else if(!SHF.on){const m=shiftMates(G.job)[0];G.spot=[m?'E: Help '+m.name:'E: Start scooping',()=>{if(clockOn('gelato'))dmgWork(dmgFreeSt(lx));}];}
      if(!S&&G.t-G.said>70){G.said=G.t;toast('Pia',pick(['"Bello, bella, whoever you are. Have you eaten?"','"Hot? This isn\'t hot. August is hot."','"The scoop\'s here. I\'m only saying."']));}}},
  late(dt){const G=DMGE,W=SHF.work;if(!W||W.sh!==G.sh||G.anim)return;const T=dmgT(),c=G.C,n=dmgWant(T,c);if(!n||W.sc)return;let p,r=.10;if(W.ball||W.tool){p=[DMG_MAT[0],c&&c.k==='c'?.135+c.s.length*.05:.07+(c?c.s.length*.02:0),DMG_MAT[1]];r=.062;if(!c){p=[...DMG_K[T?T.k:'c'].at];p.splice(1,0,.09);r=.12;}}else if(n.z==='k'){p=[DMG_K[n.k].at[0],n.k==='c'?.15:.10,DMG_K[n.k].at[1]];r=.115;}else if(n.z==='t'){const[u,w]=DMG_TB(n.k);p=[u,.112,w];r=.105;}else if(n.z==='x'){const[u,w]=DMG_T[n.k].at;p=[u,n.k==='w'?.13:.075,w];r=.075;}else if(!dmgHere(T))return;else{p=[DMG_HAND[0],DMG_HAND[2]+.04,DMG_HAND[1]+.06];r=.095;}
    dmgRing('g',...W.at(...p),r);},
  prompt(){const G=DMGE,W=SHF.work;if(W&&W.sh===G.sh)return dmgSay(W);return G.spot?G.spot[0]:undefined;},
  use(){const G=DMGE,W=SHF.work;if(W&&W.sh===G.sh){if(W.t>.3)leaveWork();return true;}if(G.spot){const f=G.spot[1];G.spot=null;f();return true;}return false;},
  start(joined){const G=DMGE;if(!joined){G.C=null;G.cur=-1;}toast('Pia',joined?'"Two of you! One window each. No fighting over the pistachio."':'"Bravi. Look at the picture, follow the gold ring."');},
  fresh(T){if(T.i===6)toast('Pia',DMG_COACH[T.seed<.5?0:1]);else sfx('shop-bell',.22);if(T.tower)toast('Pia','"Ah. This one has been planning."');},
  mateDid(T,r,name){if(r.lost)return;const G=DMGE,g=G.guests.find(g=>g.T.i===T.i);if(g&&!g.c)g.c={k:T.k,s:T.s.map(f=>[f,1]),t:T.t,n:9};},
  stop(why,R){const G=DMGE;G.C=null;G.cur=-1;G.anim=null;G.st=-1;if(why==='left'){note('Gelateria Pia','Shift over. Pia has eaten your last cone');return;}const L=[{label:starTxt(R.q)+'  '+(R.q>=88?'Bravissimi':R.q>=70?'Very good':R.q>=50?'Good and sticky':'It was all cold, at least'),sub:pick(['"You can come back. The tubs like you."','"Look at this counter. A battlefield. A beautiful one."','"My niece never sold this much, and she sings."']),act:closeBoard},{label:R.n+(R.n===1?' ice cream':' ice creams'),sub:R.lost?R.lost+' wandered off to look at the sea':'Everybody went away sticky',act:closeBoard},{label:R.best?'Your best shift yet':'Takings',sub:'£'+(R.pay-R.tip)+' and £'+R.tip+' in tips',price:'£'+R.pay,act:closeBoard}];
    if(P.foot&&!phoneOpen&&why==='done'&&G.home())openMenu('Shutters down',L);else note('Gelateria Pia','Shift done: '+starTxt(R.q)+', '+R.n+' served, £'+R.pay);},
  /* window, whose, cone or cup, topping, how much, then flavour and size for each scoop */
  out(){const G=DMGE,c=G.C;if(G.st<0||!SHF.work&&!c)return'';return(G.st?'1':'0')+c1(G.cur+1)+(c?c.k+(c.t||'-')+c1(c.n)+c.s.map(q=>c1(q[0]*15+Math.min(14,Math.round(q[1]*8)))).join(''):'');},
  heard(s,t){s.ge=null;if(!/^[01]./.test(t))return;const q=s.ge={st:+t[0],cur:d1(t,1)-1,k:null,s:[],t:'',n:0};if(t[2]==='c'||t[2]==='p'){q.k=t[2];q.t='swh'.includes(t[3])?t[3]:'';q.n=d1(t,4);for(let i=5;i<Math.min(11,t.length);i++){const v=d1(t,i);q.s.push([Math.min(5,Math.floor(v/15)),(v%15)/8]);}}},
  mateHands(m,s){const G=DMGE,st=s.hands.id==='H'?1:s.hands.id==='G'?0:-1;if(st<0)return null;const p=(u,h,w)=>{const dx=G.sh.x+DMG_S[st]-u-m.fx,dz=G.sh.z+w-m.fz,q=m.fyaw;return[dx*Math.cos(q)-dz*Math.sin(q),DMG_Y+h,dx*Math.sin(q)+dz*Math.cos(q)];};return[p(-.06,.08,.18),p(s.hands.u,.16,Math.min(.52,s.hands.w-.10))];},
  board(){if(DMGE.best)wkBest(DMGE.best,'gelato',[['Pia',164],['The niece',58],['A seagull',12]]);}});
function dmgFreeSt(lx){const L=shiftMates(shiftJob('gelato')).filter(m=>m.s.ge||m.s.hands).map(m=>m.s.hands?+(m.s.hands.id==='H'):m.s.ge.st);let st=lx>0?0:1;if(L.includes(st))st=1-st;return st;}
