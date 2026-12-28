/* ---------- skiing ----------
   Hire skis at the hut, ride up (skilift.js), and go. While you're on skis or on the chair, SK.held is set and main.js
   leaves your feet alone: updateSki() moves you, places the camera and poses your body.
   Steering is the same as the bike: A and D carve, the mouse looks about. W tucks (or pushes you along on the flat),
   S snowploughs, Space hops. */
/* how it feels: everything worth tweaking is here */
const SKT={g:9.81,
  glide:.020,        /* how much the snow drags, as a share of your weight */
  drag:.0060,        /* the wind when you stand up, and tucked in. Smaller is faster: top speed on the 18% average slope is about sqrt(1.5/drag) */
  tuck:.0027,
  plough:4.6,        /* how hard a snowplough brakes, m/s² */
  turn:2.05,         /* quickest turn when slow, radians a second */
  carve:12.5,        /* hardest sideways pull in a carved turn, m/s². Bigger turns tighter at speed */
  grip:15,           /* how hard edges hold. Below `carve` the tail slides out */
  steer:6.5,         /* how quickly a key press becomes a full turn */
  scrub:.55,         /* how much speed a skid costs */
  deep:[.60,.085],   /* off the piste: drag at any speed, and more for each m/s */
  push:5.0,walk:8.2, /* pushing with the poles: how hard, and up to what speed */
  hop:3.3,           /* Space: metres a second upwards */
  fall:8.2,          /* landing harder than this, m/s, and over you go */
  side:.95,          /* landing or sliding this far sideways, radians, and over you go */
  lean:.52,          /* how far you lean in a hard turn, radians */
  roll:.42,          /* how much of that the camera takes on */
  look:-.24};        /* where the camera rests: a little down, so you can see your tips */
const SK={kit:-1,until:0,on:false,held:false,lift:null,x:0,y:0,z:0,vx:0,vz:0,vy:0,air:0,yaw:0,st:0,lean:0,cr:.3,pl:0,pitch:0,cross:0,up:0,look:0,lookP:0,lookT:0,tum:0,falls:0,skid:0,push:0,ph:0,run:null,top:0,v:0,fx:0,fz:0,deep:false,snd:null,hud:null,imp:0,back:0};
const SKBEST={s:0,d:0,v:0,sp:null};try{Object.assign(SKBEST,JSON.parse(localStorage.getItem('lm-ski')||'{}'));}catch(_){}
const skOk=v=>typeof v==='number'&&v>=20&&v<999?v:0;   /* a believable time, or none */
const SKRIV={};try{const o=JSON.parse(localStorage.getItem('lm-ski-rivals')||'{}');for(const n of Object.keys(o).slice(0,12)){const k=cleanRival(n);if(k)SKRIV[k]={s:skOk(o[n].s),d:skOk(o[n].d),v:num(o[n].v,0,200,0)};}}catch(_){}
const SK_MEDALS=[['Gold',108],['Silver',120],['Bronze',138]];
const skTime=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
function skiSaveBest(){try{localStorage.setItem('lm-ski',JSON.stringify(SKBEST));}catch(_){}skiBoardDraw();}
/* the high scores: ours go at the end of the list phone.js sends, theirs come out of it */
function skiBestState(a){return SKBEST.s||SKBEST.d?[...(a||Object.keys(GAMES).map(()=>0)),{s:SKBEST.s,d:SKBEST.d,v:SKBEST.v}]:a;}
function skiHeardBest(n,a){const q=a.find(v=>v&&typeof v==='object');if(!q)return;const m=SKRIV[n]||(Object.keys(SKRIV).length<12?SKRIV[n]={s:0,d:0,v:0}:null);if(!m)return;let ch=false;
  for(const k of['s','d']){const v=skOk(q[k]);if(v&&(!m[k]||v<m[k]-.004)){if(m[k]&&SKBEST[k]&&v<SKBEST[k]&&m[k]>=SKBEST[k])note('Edelfirn',n+' has beaten your '+(k==='s'?'slalom':'head to head')+' time: '+skTime(v));m[k]=v;ch=true;}}
  const v=num(q.v,0,200,0);if(v>m.v){m.v=v;ch=true;}if(ch){try{localStorage.setItem('lm-ski-rivals',JSON.stringify(SKRIV));}catch(_){}skiBoardDraw();}}
function skiBoardRows(){const L=[];if(SKBEST.s||SKBEST.d)L.push({name:COOP.name||'You',me:true,...SKBEST});for(const n in SKRIV)if(n!==COOP.name&&(SKRIV[n].s||SKRIV[n].d))L.push({name:n,...SKRIV[n]});return L.sort((a,b)=>(a.s||9e3)-(b.s||9e3)).map(r=>({name:r.name,me:r.me,a:r.s?skTime(r.s):'',b:r.d?skTime(r.d):''}));}
function skiBoardDraw(){const t=SKB.bestT;if(!t)return;skBestDraw(t.image.getContext('2d'),t.image.width,t.image.height);t.needsUpdate=true;}

/* ================= the body ================= */
const _sq=new THREE.Quaternion(),_sq2=new THREE.Quaternion(),_seu=new THREE.Euler(0,0,0,'YXZ'),_sv1=new THREE.Vector3(),_sv2=new THREE.Vector3(),_sDn=new THREE.Vector3(0,-1,0),_sUp=new THREE.Vector3(0,1,0);
const _skiG=[],skiMeshG=k=>_skiG[k]||(_skiG[k]=skiGeo(k).build()),_plG=[],poleMeshG=k=>_plG[k]||(_plG[k]=poleGeo2(SKIKIT[k].c[0]).build());
/* a gloved fist round a pole that runs up through it (y), with the arm coming in from behind (+z). The right hand; mirrored for the left */
const _skF=[];function skFist(id){if(_skF[id])return _skF[id];const G=GLOVES[id],g=new GB(),A=G.a,B=G.b||A,run=(L,r,c)=>{for(let i=1;i<L.length;i++){g.tube(L[i-1],L[i],r,r*(i===L.length-1?.86:1),7,c,true);g.geo(new THREE.SphereGeometry(r*1.02,7,5),C=>C.copy(c),new THREE.Matrix4().setPosition(...L[i-1]));}};
  for(let k=0;k<4;k++){const y=.033-k*.0225,q=k===3?.90:1;run([[.026,y,.030],[.036*q,y,-.008],[.016,y-.002,-.036*q],[-.016,y-.003,-.034*q],[-.030,y-.002,-.010]],.0122*q,k%2?A:A);}
  run([[-.014,.030,.040],[-.034,.044,.012],[-.026,.050,-.018],[-.004,.049,-.036]],.0125,A);
  g.geo(new THREE.SphereGeometry(1,12,9),C=>C.copy(A),new THREE.Matrix4().makeScale(.036,.050,.034).setPosition(.002,0,.036));g.geo(new THREE.SphereGeometry(1,10,7),C=>C.copy(B),new THREE.Matrix4().makeScale(.014,.036,.026).setPosition(.032,.004,.034));
  g.tube([.002,-.002,.055],[.002,-.006,.100],.033,G.bare?.034:.037,12,A);if(G.bare)g.tube([.002,-.006,.098],[.002,-.010,.150],.034,.036,12,A,true);else g.tube([.002,-.006,.098],[.002,-.010,.150],.043,.047,12,B,true);return _skF[id]=g.build();}
const _sM=new THREE.Matrix4(),_sX=new THREE.Vector3(),_sZ=new THREE.Vector3();
/* put pole and fist i at the end of an arm that points along `a`, the pole running down along `d` */
function skHold(w,i,at,a,d,fp){const p=w.po[i],f=w.fi[i];p.position.copy(at).addScaledVector(a,.10);p.quaternion.setFromUnitVectors(_sDn,d);_sZ.copy(a).multiplyScalar(-1);_sX.crossVectors(_sv3.copy(d).multiplyScalar(-1),_sZ).normalize();_sv3.crossVectors(_sZ,_sX);_sM.makeBasis(_sX,_sv3,_sZ);f.position.copy(p.position);f.quaternion.setFromRotationMatrix(_sM);f.scale.set(i?1:-1,1,1);}
const _sv3=new THREE.Vector3();
/* two skis (or a board) and two poles, worn by courier c */
function skiGear(c,kind){let w=c.ski;if(w&&(w.kind!==kind||w.gl!==c.kit.look[3])){for(const m of[...w.sk,...w.po,...w.fi])c.g.remove(m);w=c.ski=null;}
  if(!w){const mk=(G)=>{const m=new THREE.Mesh(G,skFurn);m.frustumCulled=false;m.castShadow=true;c.g.add(m);return m;};const gl=c.kit.look[3];w=c.ski={kind,gl,fi:SKIKIT[kind].board?[]:[mk(skFist(gl)),mk(skFist(gl))],sk:SKIKIT[kind].board?[mk(skiMeshG(kind))]:[mk(skiMeshG(kind)),mk(skiMeshG(kind))],po:SKIKIT[kind].board?[]:[mk(poleMeshG(kind)),mk(poleMeshG(kind))]};}
  return w;}
function skiGearOff(c){if(!c.ski)return;for(const m of[...c.ski.sk,...c.ski.po,...c.ski.fi])c.g.remove(m);c.ski=null;for(const m of[c.torso,c.pelvis,...c.ua,...c.fa,...c.th])m.visible=true;const y=c.g.rotation.y;c.g.rotation.set(0,y,0);}
/* stand somebody on their skis. o: {kind, cr crouch 0 to 1, roll, plough 0 to 1, st steer, push 0 to 1, ph, air, tum 1 to 0} */
function skiPose(c,o){const w=skiGear(c,o.kind),B=SKIKIT[o.kind].board,tm=FX.time.value,cr=clamp(o.cr+(o.air?.15:0),0,1.25),T=o.tum||0,dn=Math.sin(Math.PI*clamp(T*1.15,0,1)),ps=Math.sin(o.ph||0),pu=o.push||0,wob=(o.air?.05:.012)*Math.sin(tm*3.1+c.seed);
  c.onFoot=true;c.tm=undefined;const P1=c.pole||(c.pole=_V(0,0,0)),sr=Math.sin(o.roll||0),cs=Math.cos(o.roll||0);
  if(!B){/* your own trunk stays more upright than it looks to others, or your hands would fill the view */
    const F=c.fp?1:0,hy=lerp(.845,F?.70:.585,cr)-dn*.34,hz=lerp(.10,.24,cr)+dn*.18,ln=lerp(F?.30:.40,F?.50:1.02,cr)+pu*(F?.10:.22)*(1+ps)*.5-dn*.9,rc=F?1.28:1.04;
    courierTrunk(c,-(o.st||0)*.035,hy,hz,ln,(o.st||0)*.16+wob,(o.st||0)*.10,(o.st||0)*-.10,0);
    for(const i of[0,1]){const s=i?1:-1,pl=o.plough||0,x=s*(.115+.03*cr+.15*pl+pu*.05),sk=pu*Math.max(0,s*ps),z=-s*(o.st||0)*.07+pl*.10+sk*.16-(1-sk)*pu*.05,yw=s*pl*.30-s*pu*(.16+.18*sk);
      c.an[i].set(x,(.150-x*sr)/cs+(o.air?.05+.03*Math.sin(tm*5+i*2):0)+sk*.05+dn*.10*(1+s*.4),z);c.boot[i].rotation.set(0,yw,0,'YXZ');w.sk[i].position.set(x,c.an[i].y-.148,z);w.sk[i].scale.z=F?1.62:1;w.sk[i].rotation.set(o.air?.10:0,yw,o.air?0:-(o.roll||0)*.15,'YXZ');
      /* hands out in front, together when you tuck, planting and pushing when you pole along */
      const px=pu*(ps*.5+.5);c.wr[i].set(s*(lerp(.335,F?.245:.155,cr)+.06*pl+(o.air?.10:0)+dn*.22),lerp(F?1.06:1.02,F?.84:.80,cr)+(o.air?.10:0)-s*(o.st||0)*.07+pu*.10*ps-dn*.10+(o.wave&&i?.62:0),lerp(F?-.60:-.42,F?-.66:-.50,cr)+pu*(.10-.26*ps)+dn*.25);P1.set(s*.85,-.45,.35);const e=bend(c.sho[i],c.wr[i],ARM[0]*rc,ARM[1]*rc,P1,c.j);c.mitt[i].visible=false;_sv1.subVectors(c.wr[i],e).normalize();courierArm(c,i,e);
      _sv2.set(s*(lerp(.22,F?.10:.02,cr)+dn*.8),-lerp(.80,F?.80:.22,cr)+dn*.4-pu*.2,lerp(F?.30:.58,F?.45:.98,cr)-pu*(.25+.35*ps)).normalize();skHold(w,i,c.wr[i],_sv1,_sv2);}
    c.skA=-1;courierLegs(c,.24);}
  else{/* sideways on: the left foot leads, so your body faces the right of the way you're going */
    const hy=lerp(.80,.58,cr)-dn*.32,sw=(o.st||0);courierTrunk(c,-.02,hy,.05+sw*.05,lerp(.16,.50,cr)+sw*.12-dn*.5,.34+wob,-.05,.10,0);w.sk[0].position.set(0,0,0);w.sk[0].rotation.set(0,Math.PI/2,0);w.sk[0].scale.z=c.fp?1.45:1;
    for(const i of[0,1]){const s=i?1:-1;c.an[i].set(s*.27,.150+(o.air?.06:0)+dn*.12,0);c.boot[i].rotation.set(0,-s*.22,0,'YXZ');P1.set(s*.5,-.6,.6);c.wr[i].set(s*(.43-.06*cr)-.02,hy+(i?.10:.13)+(o.air?.14:0)+s*sw*.08+(o.wave&&!i?.42:0),-.33-(i?0:.06)+wob);const e=bend(c.sho[i],c.wr[i],ARM[0]*1.04,ARM[1]*1.04,P1,c.j);c.mitt[i].visible=true;courierArm(c,i,e);}
    w.sk[0].position.y=c.an[0].y-.150;c.skA=-1;courierLegs(c,.42);}
  if(c.head){c.helmet.visible=true;c.face.visible=true;c.head.rotation.set(B?-.05:-.30*cr+.02,B?1.15:-(o.st||0)*.25,0);if(c.helmet.visible)c.face.visible=!!c.kit.open;}}
/* on the chair, with whatever's on your feet */
function skiSitPose(c,kind){courierSit(c);if(c.head){c.helmet.visible=kind>=0;c.face.visible=kind<0||!!c.kit.open;}if(kind<0){if(c.ski)skiGearOff(c);return;}const w=skiGear(c,kind),B=SKIKIT[kind].board,tm=FX.time.value;
  if(B){w.sk[0].position.set(0,c.an[0].y-.150,c.an[0].z-.03);w.sk[0].rotation.set(.05*Math.sin(tm),Math.PI/2-.25,0);}
  else for(const i of[0,1]){const s=i?1:-1,q=.10*Math.sin(tm*.9+i*1.7+c.seed);w.sk[i].position.set(c.an[i].x,c.an[i].y-.148,c.an[i].z);w.sk[i].rotation.set(.10+q*.4,-s*.06+q*.5,0,'YXZ');c.mitt[i].visible=false;_sv2.set(s*.10,-.42,-.90).normalize();skHold(w,i,c.wr[i],_sv1.set(-s*.35,-.25,-.9).normalize(),_sv2);}}
/* put a posed body on the snow: turned, tipped with the slope and leant over, and for a board turned side on */
function skiPlace(c,x,y,z,yaw,pitch,roll,kind,tum){_seu.set(pitch+(tum?Math.sin(Math.PI*clamp(tum*1.1,0,1))*.95:0),yaw+(tum?Math.sin(tum*5)*.5:0),roll+(tum?Math.sin(tum*3.1)*.35:0));_sq.setFromEuler(_seu);if(SKIKIT[kind]&&SKIKIT[kind].board){_seu.set(0,-Math.PI/2+.22,0);_sq.multiply(_sq2.setFromEuler(_seu));}c.g.position.set(x,y,z);c.g.quaternion.copy(_sq);}

/* ================= tracks and spray ================= */
/* two lines pressed into the snow behind each skier: a ring of little quads */
const SKTR=new Map(),trackMat=new THREE.MeshLambertMaterial({color:0x5f7396,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-20});
const SK_TN=1500;
function skTrail(id,board){let t=SKTR.get(id);if(t)return t;const g=new THREE.BufferGeometry(),n=SK_TN*2;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*4*3),3).setUsage(THREE.DynamicDrawUsage));const N=new Float32Array(n*4*3);for(let i=1;i<N.length;i+=3)N[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(N,3));const I=new Uint32Array(n*6);for(let i=0;i<n;i++)I.set([i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2],i*6);g.setIndex(new THREE.BufferAttribute(I,1));
  const m=new THREE.Mesh(g,trackMat);m.frustumCulled=false;m.renderOrder=1;scene.add(m);t={m,i:0,l:[null,null]};SKTR.set(id,t);return t;}
function skTrack(id,x,y,z,yaw,o){const t=skTrail(id),A=t.m.geometry.attributes.position,B=o.board,rx=Math.cos(yaw),rz=-Math.sin(yaw);if(o.air||o.tum){t.l[0]=t.l[1]=null;return;}
  const mx=t.l[0]?Math.hypot(x-t.l[0].cx,z-t.l[0].cz):9;if(mx<.42)return;if(mx>4)t.l[0]=t.l[1]=null;
  for(let i=0;i<(B?1:2);i++){const s=B?0:i?1:-1,o1=s*(.115+.15*(o.plough||0)),hw=(B?.10:.042)+(o.skid||0)*(B?.16:.11),cx=x+rx*o1,cz=z+rz*o1,a=[cx-rx*hw,0,cz-rz*hw],b=[cx+rx*hw,0,cz+rz*hw];a[1]=skiY(a[0],a[2])+.045;b[1]=skiY(b[0],b[2])+.045;const l=t.l[i];
    if(l){const k=((t.i*2+i)%(SK_TN*2))*12;A.array.set([...l.a,...l.b,...a,...b],k);}t.l[i]={a,b,cx:x,cz:z};}
  const from=((t.i*2)%(SK_TN*2))*12;t.i=(t.i+1)%SK_TN;if(A.updateRange.count>0&&A.updateRange.offset+A.updateRange.count===from)A.updateRange.count+=24;else{A.updateRange.offset=from;A.updateRange.count=24;}A.needsUpdate=true;}
/* snow in the air: one pool of soft specks for everybody */
const SKSP={n:700,i:0,live:0};
{const n=SKSP.n,g=new THREE.BufferGeometry();SKSP.p=new Float32Array(n*3);SKSP.a=new Float32Array(n*2);SKSP.v=new Float32Array(n*3);SKSP.t=new Float32Array(n);SKSP.p.fill(-999);g.setAttribute('position',new THREE.BufferAttribute(SKSP.p,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aS',new THREE.BufferAttribute(SKSP.a,2).setUsage(THREE.DynamicDrawUsage));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{px:{value:600},col:{value:new THREE.Color()}},vertexShader:'attribute vec2 aS;uniform float px;varying float a;void main(){vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;a=aS.y*smoothstep(.15,.7,-v.z);gl_PointSize=clamp(px*aS.x/max(.3,-v.z),1.,90.);}',fragmentShader:'uniform vec3 col;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float o=a*smoothstep(1.,.15,d);if(o<.01)discard;gl_FragColor=vec4(col,o);}'});
 SKSP.m=new THREE.Points(g,m);SKSP.m.frustumCulled=false;SKSP.m.renderOrder=3;SKSP.m.visible=false;scene.add(SKSP.m);}
function skPuff(x,y,z,vx,vy,vz,size,life){const S=SKSP,k=S.i;S.i=(S.i+1)%S.n;S.p.set([x,y,z],k*3);S.v.set([vx,vy,vz],k*3);S.a[k*2]=size;S.a[k*2+1]=.75;S.t[k]=life;S.live=Math.max(S.live,life);}
function skSprayTick(dt,lit){const S=SKSP;if(S.live<=0){S.m.visible=false;return;}S.live-=dt;S.m.visible=true;for(let k=0;k<S.n;k++){if(S.t[k]<=0)continue;S.t[k]-=dt;if(S.t[k]<=0){S.a[k*2+1]=0;continue;}const q=k*3;S.v[q+1]-=5.5*dt;const f=Math.exp(-1.6*dt);S.v[q]*=f;S.v[q+2]*=f;S.p[q]+=S.v[q]*dt;S.p[q+1]+=S.v[q+1]*dt;S.p[q+2]+=S.v[q+2]*dt;S.a[k*2]+=dt*.12;S.a[k*2+1]=Math.min(.75,S.t[k]*1.8);}
  S.m.geometry.attributes.position.needsUpdate=S.m.geometry.attributes.aS.needsUpdate=true;const u=S.m.material.uniforms;u.px.value=renderer.domElement.height*.62;const n=FX.night.value,l=lerp(1,.30+.62*lit,n);u.col.value.setRGB(.86*l,.89*l,(.95-.10*n)*l);}
/* what a skier throws up: a fan off the outside edge when they skid, a light plume when it's deep */
function skSnowFrom(x,y,z,yaw,v,o,dt){if(o.air)return;const k=(o.skid*1.0+(o.plough||0)*.45)*Math.min(1,v/7)+(o.deep?.5*Math.min(1,v/6):0)+.05*Math.min(1,v/16);let n=k*95*dt;n=Math.floor(n)+(Math.random()<n%1?1:0);const rx=Math.cos(yaw),rz=-Math.sin(yaw),fx=-Math.sin(yaw),fz=-Math.cos(yaw),sd=o.out||0;
  for(let i=0;i<n;i++){const s=(Math.random()-.5)*.5,b=(Math.random()-.5)*1.2,r=.6+Math.random();skPuff(x+rx*s+fx*b,y+.06,z+rz*s+fz*b,fx*v*.42+rx*sd*v*.30*r+(Math.random()-.5)*1.4,.6+Math.random()*(1.2+k*2.2),fz*v*.42+rz*sd*v*.30*r+(Math.random()-.5)*1.4,.07+Math.random()*.13,.45+Math.random()*.6);}}

/* ================= trees ================= */
/* where the trunks and boulders are, read from the trees as planted, a tile at a time */
const SKTREE=new Map();
function skTrees(ti,tj){const k=ti+','+tj;let L=SKTREE.get(k);if(L)return L;const t=TILES.get(k);if(!t||t.extras.length<TILE_HOOKS.length)return null;L=[];const m=new THREE.Matrix4();
  for(const g of t.extras)if(g&&g.userData.flora)for(const im of g.children){if(!im.isInstancedMesh||!im.userData.lod)continue;const kind=Object.keys(TREES).find(k=>TREES[k].includes(im.userData.lod));if(!kind||/bush|gorse/.test(kind))continue;for(let i=0;i<im.instanceMatrix.count;i++){/* all of them: count leaves out the ones the ring has (cull.js) */im.getMatrixAt(i,m);const e=m.elements,s=Math.hypot(e[0],e[1],e[2]);L.push(e[12]+g.position.x,e[14]+g.position.z,/rock/.test(kind)?s*1.0:.32);}}
  SKTREE.set(k,L);if(SKTREE.size>40)SKTREE.delete(SKTREE.keys().next().value);return L;}
function skHitTree(x,z,r){const a=Math.floor((x-3)/TILE),b=Math.floor((x+3)/TILE),c=Math.floor((z-3)/TILE),d=Math.floor((z+3)/TILE);for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const L=skTrees(i,j);if(L)for(let k=0;k<L.length;k+=3){const dx=x-L[k],dz=z-L[k+1],q=L[k+2]+r;if(dx*dx+dz*dz<q*q){const l=Math.hypot(dx,dz)||1;return{nx:dx/l,nz:dz/l,x:L[k]+dx/l*q,z:L[k+1]+dz/l*q};}}}return null;}

/* ================= getting them on and off ================= */
const skSlope=(x,z)=>Math.hypot(skiY(x+1.2,z)-skiY(x-1.2,z),skiY(x,z+1.2)-skiY(x,z-1.2))/2.4;
const skSnow=(x,z,y)=>{const l=landOf(x,z);return l==='norvale'&&y>150||l==='isenhalm'&&y>1;};
function skiOn(){if(P.job&&P.job.at==='hand'){toast('Put the parcel down first');return;}Object.assign(SK,{on:true,held:true,x:FT.x,z:FT.z,y:skiY(FT.x,FT.z),vx:0,vz:0,vy:0,air:0,yaw:FT.yaw,st:0,lean:0,look:0,lookP:0,tum:0,cr:.3,pl:0,push:0,back:0,fx:FT.x,fz:FT.z});SK.sy=FT.yaw;SK.sp=FT.pitch=0;CINE.sit=null;sfx('ski-clip',.7);if(!SFX['ski-clip'])sfx('step-wood',.5);
  if(!told('ski'))tell('dispatch',['Skis on, is it? {a} and {d} carve. {w} tucks you in for speed, or pushes you along on the flat. {s} is a snowplough, and Space hops.','The lift\'s the long line of chairs. Stand by the red mat and press {e}. And mind the trees, they never move first.']);}
function skiOff(quiet){if(!SK.on)return;SK.on=false;SK.held=!!SK.lift;runOver();SK.air=0;SK.tum=0;FT.pitch=0;FT.hop=0;if(!quiet){FT.yaw=SK.yaw;FT.y=SK.y;sfx('ski-clip',.6);if(!SFX['ski-clip'])sfx('step-wood',.5);}if(MYSELF)skiGearOff(MYSELF.walk);}
function hireSkis(){const own=SK.kit;openMenu('Ski hire',[...SKIKIT.map((k,i)=>({label:k.n,sub:k.s+(own===i?'. You\'ve got these':''),price:own>=0?(own===i?'Yours':'Swap'):'£15',off:own===i,why:'They\'re already yours for the day',act:()=>{if(own<0){if(P.cash<15){toast('Not enough cash','£15 for the day');return;}P.cash-=15;ledger('Ski hire',-15);SK.until=W.day*24+Math.max(W.hour+10,28);note('Bank','£15 · Ski hire, yours for the day');}if(SK.on)skiOff(true);SK.kit=i;closeBoard();skiOn();}})),
    ...(own>=0?[{label:'Hand them back',sub:'All done for today',act:()=>{skiOff(true);SK.kit=-1;closeBoard();toast('Ta. Mind how you go');}}]:[])]);}
function startMenu(){if(SK.kit<0){toast('You\'ll need skis','The hire hut\'s at the bottom, by the lift');return;}if(!SK.on)skiOn();const m=[...COOP.mates.values()][0];
  openMenu('The Long Way Down',[{label:'Just ski',sub:'No clock, no hurry. '+(SKI.len/1000).toFixed(1)+' km to the bottom'+(SKBEST.v?'. Your fastest is '+Math.round(SKBEST.v)+' km/h':''),act:()=>{runOver();closeBoard();}},
    {label:'Slalom',sub:SKGATES.length+' gates, red then blue. Miss one and it\'s 3 seconds. Gold is '+skTime(SK_MEDALS[0][1])+(SKBEST.s?'. Your best is '+skTime(SKBEST.s):''),act:()=>{closeBoard();runStart('s');}},
    {label:m?'Head to head with '+m.name:'Head to head',sub:m?'Side by side out of the gates. First past the finish wins. They\'ll need to pick it too':'You\'ll need somebody skiing with you',off:!m,why:'Nobody\'s with you yet',act:()=>{closeBoard();runStart('d');}}]);}

/* ================= runs ================= */
/* slalom gates: red and blue in turn, left and right in turn */
const SKGATES=[];{const r=mulberry(1913);let s=SK_START+58,k=0;while(s<SK_FIN-34){const lat=(k%2?1:-1)*(4.6+r()*2.2);SKGATES.push({s,lat,c:k%2});s+=43+r()*9;k++;}}
{const mk=c=>{const g=new GB();for(const x of[-3,3]){g.tube([x,-.3,0],[x,1.75,0],.022,.018,6,c);for(const o of[1,-1]){const a=[x-Math.sign(x)*.02,.95,o*.004],b=[x-Math.sign(x)*.62,.95,o*.004],d=[x-Math.sign(x)*.62,1.60,o*.004],e=[x-Math.sign(x)*.02,1.60,o*.004];(o>0)===(x<0)?g.quad(a,b,d,e,c):g.quad(b,a,e,d,c);}}return g.build();};
 SKGATES.im=[0xd0202c,0x1f55c8].map((c,i)=>{const l=SKGATES.filter(g=>g.c===i).map(g=>{const p=pistePt(g.s,g.lat);g.x=p.x;g.z=p.z;g.tx=p.tx;g.tz=p.tz;return{x:p.x,z:p.z,y:skiY(p.x,p.z),rot:Math.atan2(-p.tx,-p.tz)};});const m=skInst(mk(c),skFurn,l);m.visible=false;return m;});}
const SKSPLIT=[.25,.5,.75].map(k=>SK_START+(SK_FIN-SK_START)*k);
/* whoever got here first starts on the left */
const skFirst=s=>COOP.t0<s.t0||COOP.t0===s.t0&&(COOP.name||'')<s.name;
function runStart(kind){const m=kind==='d'?[...COOP.mates.values()][0]:null,lane=m&&!skFirst(m.s)?3.75:-3.75,p=pistePt(SK_START-1.1,lane);Object.assign(SK,{x:p.x,z:p.z,y:skiY(p.x,p.z),yaw:Math.atan2(-p.tx,-p.tz),vx:0,vz:0,air:0,tum:0,look:0,lookP:0,back:0,push:0});FT.x=SK.fx=SK.x;FT.z=SK.fz=SK.z;
  SK.run={kind,lane,stage:'set',t0:kind==='s'?TT()+4.2:0,t:0,sp:[],pen:0,g:0,ok:0,s:SK_START,off:0,beep:9,fin:0,flash:'',ft:0,mate:m?m.name:''};
  if(m&&!(m.s.ski&&m.s.ski.d))note('Edelfirn',m.name+' needs to pick Head to head at the start hut as well');}
function runOver(msg){if(!SK.run)return;const r=SK.run;SK.run=null;if(msg&&r.stage==='go')note('Edelfirn',msg);}
function mateRun(){for(const m of COOP.mates.values())if(m.s.ski&&m.s.ski.d&&awake(m.s))return m;return null;}
function runTick(dt,ps,p){const r=SK.run;if(!r)return;r.ft-=dt;
  if(r.stage==='set'){SK.vx=SK.vz=0;
    if(r.kind==='d'){const m=mateRun(),d=m&&m.s.ski.d;if(d&&d.st===1||d&&d.t0){if(!r.t0&&skFirst(m.s))r.t0=TT()+4.6;if(!skFirst(m.s)&&d.t0&&Math.abs(d.t0-TT())<9)r.t0=d.t0;}else if(!r.t0&&!m)r.wait=true;}
    if(r.t0){const l=r.t0-TT();if(l>12||l<-6){r.t0=r.kind==='s'?TT()+4.2:0;return;}const n=Math.ceil(l);if(n!==r.beep&&n<=3&&n>0){r.beep=n;sfx('race-beep',.7);}if(l<=0){r.stage='go';r.t=-l;sfx('ski-go',.8);if(!SFX['ski-go']){sfx('race-beep',1);sfx('race-beep',1);}SK.vx=-Math.sin(SK.yaw)*2.2;SK.vz=-Math.cos(SK.yaw)*2.2;}}
    return;}
  if(r.stage==='go'){r.t+=dt;if(!p||p.d>70){if((r.off+=dt)>9){runOver('That run\'s over: you\'re a long way off the piste');return;}}else r.off=0;
    if(p){const s0=r.s;if(p.s>r.s&&p.s-r.s<40)r.s=p.s;
      if(r.kind==='s')while(r.g<SKGATES.length&&SKGATES[r.g].s<=r.s){const g=SKGATES[r.g++],side=-(SK.x-g.x)*g.tz+(SK.z-g.z)*g.tx;if(Math.abs(side)<3.15){r.ok++;if(Math.abs(Math.abs(side)-3)<.45)sfx('step-wood',.7);else sfx('ski-gate',.35);}else{r.pen+=3;r.flash='+3';r.ft=1.5;sfx('indicator-tick',.8);}}
      SKSPLIT.forEach((q,i)=>{if(s0<q&&r.s>=q){const t=r.t+r.pen;r.sp[i]=t;const b=SKBEST.sp&&r.kind==='s'?SKBEST.sp[i]:0;r.flash=b?(t<=b?'-':'+')+Math.abs(t-b).toFixed(2):skTime(t);r.good=b?t<=b:1;r.ft=2.6;}});
      if(r.s>=SK_FIN&&s0<SK_FIN)runDone(r);}}
  if(r.stage==='done'&&r.kind==='d'){const m=mateRun(),d=m&&m.s.ski.d;r.since=(r.since||0)+dt;
    if(d&&d.fin&&!r.told){r.told=1;const won=r.fin<=d.fin;note('Edelfirn',(won?'You beat '+m.name+' by ':m.name+' beat you by ')+Math.abs(r.fin-d.fin).toFixed(2)+' seconds');racePrize('Race down the mountain',won);if(won)sfx('race-cheer',.7);r.result=won?'YOU WON':m.name.toUpperCase()+' WON';}
    else if(!r.told&&r.since>1&&(!d||r.since>90)){r.told=1;r.result='FINISHED';racePrize('Race down the mountain',true);}
    if(r.told&&(r.end=(r.end||0)+dt)>8)SK.run=null;}
  else if(r.stage==='done'&&(r.end=(r.end||0)+dt)>8)SK.run=null;}
function runDone(r){r.stage='done';r.fin=Math.round((r.t+r.pen)*100)/100;sfx('race-cheer',.6);
  if(r.kind==='s'){const md=SK_MEDALS.find(m=>r.fin<=m[1]),pb=!SKBEST.s||r.fin<SKBEST.s,was=SKBEST.s;r.medal=md?md[0]:'';r.result=md?md[0].toUpperCase():'FINISHED';if(pb){SKBEST.s=r.fin;SKBEST.sp=r.sp.slice();skiSaveBest();}
    note('Edelfirn','Slalom in '+skTime(r.fin)+(r.pen?', with '+r.pen/3+' missed':', and every gate')+'. '+(md?md[0]+' medal!':'Bronze is '+skTime(SK_MEDALS[2][1]))+(pb&&was?' Your best yet':''));sportPrize('Slalom',r.medal,pb&&was);if(md&&bearGive('white'))setTimeout(()=>{toast('Look who was at the finish','A white bear, in the snow. You nearly skied over him');sfx('delivery-done',.6);note('Edelfirn','The starter says nobody\'s claimed him since 1961. He\'s on your bike');},2600);}
  else{if(!SKBEST.d||r.fin<SKBEST.d){SKBEST.d=r.fin;skiSaveBest();}const m=mateRun();/* the prize waits for both times: see runTick */if(m&&!m.s.ski.d.fin)toast('First to the bottom!');}}

/* ================= the skiing itself ================= */
function skTumble(hit){if(SK.tum>0)return;SK.tum=1.75;SK.falls++;P.shake=.8;SK.air=0;sfx('crash',.16);sfx('ski-fall',.8);sfx('step-grass',1);for(let i=0;i<46;i++)skPuff(SK.x+(Math.random()-.5)*1.4,SK.y+.2+Math.random()*.7,SK.z+(Math.random()-.5)*1.4,SK.vx*.35+(Math.random()-.5)*5,1+Math.random()*3.2,SK.vz*.35+(Math.random()-.5)*5,.12+Math.random()*.22,.6+Math.random()*.8);
  const k=hit?.10:.55;SK.vx*=k;SK.vz*=k;}
const SK_OOPS=['Ha! Snow right down your neck','Nothing broken but the silence','That\'ll be in somebody\'s holiday photos','Up you get. Everyone\'s pretending not to have seen'];
function skiStep(dt,live){const K=live&&!phoneOpen?keys:{},kit=SKIKIT[Math.max(0,SK.kit)],w=K['w']||K['arrowup']?1:0,s=K['s']||K['arrowdown']?1:0,inp=((K['d']||K['arrowright'])?1:0)-((K['a']||K['arrowleft'])?1:0);
  const v0=Math.hypot(SK.vx,SK.vz),p=pisteAt(SK.x,SK.z),rd=roadAt(SK.x,SK.z,SK.y),[ld,le]=skL(SK.x,SK.z),
    trod=ld>-48&&ld<62&&le>-42&&le<60||ld>SKB.L-64&&ld<SKB.L+24&&le>-92&&le<26;SK.deep=isIn(SK.x,SK.z)?(isRaw(SK.x,SK.z),ISF.pack<.35&&ISF.ice<.4):!(p&&p.d<22.5)&&!trod;const hard=rd&&rd.on,bare=!skSnow(SK.x,SK.z,SK.y);
  const E=1.1,gx=(skiY(SK.x+E,SK.z)-skiY(SK.x-E,SK.z))/(2*E),gz=(skiY(SK.x,SK.z+E)-skiY(SK.x,SK.z-E))/(2*E),n2=1+gx*gx+gz*gz;
  if(SK.run&&SK.run.stage==='set'){SK.v=0;SK.st=0;SK.lean*=Math.exp(-dt*5);SK.cr=lerp(SK.cr,.45,Math.min(1,dt*4));SK.skid=0;SK.push=0;SK.pl=0;skPitch(dt,gx,gz);runTick(dt,0,p);return;}
  SK.st+=((SK.tum>0?0:inp)-SK.st)*Math.min(1,dt*SKT.steer*(inp?1:1.25));
  if(SK.tum>0){SK.tum-=dt;if(SK.tum<=0){SK.tum=0;if(v0<1){const l=Math.hypot(gx,gz);if(l>.03){/* face across the slope, so you're not off again at once */const a=Math.atan2(gx,gz),b=[a+Math.PI/2,a-Math.PI/2].sort((q,r)=>Math.abs(Math.atan2(Math.sin(q-SK.yaw),Math.cos(q-SK.yaw)))-Math.abs(Math.atan2(Math.sin(r-SK.yaw),Math.cos(r-SK.yaw))))[0];SK.yaw=b;}}sfx('ski-laugh',.8);toast(SK_OOPS[(SK.falls-1)%SK_OOPS.length]);}
    const f=Math.exp(-dt*2.4);SK.vx*=f;SK.vz*=f;}
  const h0=skiY(SK.x,SK.z);
  if(SK.air){SK.vy-=SKT.g*dt;SK.x+=SK.vx*dt;SK.z+=SK.vz*dt;SK.y+=SK.vy*dt;SK.yaw-=SK.st*1.5*dt;SK.airT+=dt;const h=skiY(SK.x,SK.z);
    if(SK.y<=h){const down=-(SK.vy-(gx*SK.vx+gz*SK.vz)),v=Math.hypot(SK.vx,SK.vz);SK.y=h;SK.air=0;let a=v>3?Math.atan2(-SK.vx,-SK.vz)-SK.yaw:0;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));SK.imp=clamp(down/6,0,1);sfx('step-grass',clamp(down/5,.2,1.4));sfx('ski-land',clamp(down/6,.2,1));
      for(let i=0;i<down*4;i++)skPuff(SK.x+(Math.random()-.5),SK.y+.1,SK.z+(Math.random()-.5),SK.vx*.5+(Math.random()-.5)*3,.8+Math.random()*1.6,SK.vz*.5+(Math.random()-.5)*3,.1+Math.random()*.15,.5+Math.random()*.4);
      SK.up=gx*SK.vx+gz*SK.vz;if(down>SKT.fall||a>SKT.side&&v>5&&!(kit.board&&a>Math.PI-SKT.side))skTumble();}}
  else{
    const fx=-Math.sin(SK.yaw),fz=-Math.cos(SK.yaw),rx=Math.cos(SK.yaw),rz=-Math.sin(SK.yaw);let vf=SK.vx*fx+SK.vz*fz,vr=SK.vx*rx+SK.vz*rz;const v=Math.hypot(vf,vr);
    /* turning: as quick as you like when slow, and held to what the edges can take when fast */
    const om=Math.min(SKT.turn,SKT.carve/Math.max(1,v))*kit.turn*(SK.deep?.72:1)*(s?1.18:1)*(v<.4?.8:1);if(!SK.tum)SK.yaw-=SK.st*om*dt;
    const ax=-SKT.g*gx/n2,az=-SKT.g*gz/n2;let af=ax*fx+az*fz,ar=ax*rx+az*rz;
    /* sideways: the edges take it out, and give most of it back as speed along the skis */
    const mu=(s?SKT.grip*.55:SKT.grip)*(SK.deep?.75:hard?.35:1)*(SK.tum>0?.2:1),r1=vr+ar*dt,cut=clamp(r1,-mu*dt,mu*dt),r2=r1-cut;const kept=Math.sqrt(Math.max(0,vf*vf+(r1*r1-r2*r2)*.93));if(v>1.2)vf=Math.sign(vf||1)*kept;vr=r2;
    SK.skid=lerp(SK.skid,clamp(Math.abs(vr)/3.2+(Math.abs(SK.st)*v>9&&s?.35:0),0,1),Math.min(1,dt*9));
    const tuck=w&&v>SKT.walk?1:0;SK.pl=lerp(SK.pl,s&&!SK.tum?1:0,Math.min(1,dt*7));
    let dr=SKT.glide*SKT.g+(tuck?SKT.tuck:SKT.drag)*v*v/kit.fast+Math.abs(vr)*SKT.scrub;if(SK.deep)dr+=(SKT.deep[0]+SKT.deep[1]*v)*(kit.board?.72:1);if(hard)dr+=3.0;else if(bare)dr+=2.6;if(s)dr+=SKT.plough+.10*v;
    af-=clamp(dr,0,Math.abs(vf)/Math.max(dt,.001)+Math.abs(af))*Math.sign(vf||af);
    /* pushing along */
    const po=w&&!SK.tum&&vf<SKT.walk*(hard||bare?.55:1)?1:0;SK.push=lerp(SK.push,po,Math.min(1,dt*5));if(po){af+=SKT.push*(1-Math.max(0,vf)/SKT.walk)*(1-SK.pl)+Math.max(0,-(ax*fx+az*fz))*.75;SK.ph+=dt*4.6;}
    /* shuffling back is for the flat. On a slope, holding the brake keeps you where you are */
    if(s&&vf<.25&&Math.abs(ax*fx+az*fz)<.55){SK.back=Math.min(1,SK.back+dt*2);if(SK.back>.8&&!SK.tum)vf=lerp(vf,-.9,Math.min(1,dt*4)),af=0;}else SK.back=0;
    vf+=af*dt;if(!w&&!SK.back&&Math.abs(vf)<.22&&Math.abs(ax*fx+az*fz)<.42)vf=0;
    if(Math.hypot(vf,vr)>42){const k=42/Math.hypot(vf,vr);vf*=k;vr*=k;}
    const F=[-Math.sin(SK.yaw),-Math.cos(SK.yaw)];SK.vx=fx*vf+rx*vr;SK.vz=fz*vf+rz*vr;
    SK.x+=SK.vx*dt;SK.z+=SK.vz*dt;const h1=skiY(SK.x,SK.z),up=SK.up=lerp(SK.up||0,(h1-h0)/Math.max(dt,.004),Math.min(1,dt*28)),V=Math.hypot(SK.vx,SK.vz);SK.y=h1;
    /* a hop, or the ground dropping away faster than you do */
    if(K[' ']&&!SK.hopHeld&&!SK.tum){SK.hopHeld=true;SK.air=1;SK.airT=0;SK.vy=clamp(up,-14,9)+SKT.hop;SK.y+=.03;sfx('step-grass',.6);}
    else if(V>5&&!SK.tum){const T=.16,a=h1+up*T-.5*SKT.g*T*T-skiY(SK.x+SK.vx*T,SK.z+SK.vz*T);if(a>.11){SK.air=1;SK.airT=0;SK.vy=clamp(up,-14,9);}}
    if(!K[' '])SK.hopHeld=false;}
  if(SK.air&&!K[' '])SK.hopHeld=false;
  /* things in the way */
  {const c=collideWorld(SK.x,SK.z,.32,SK.y),t=c.hit?null:skHitTree(SK.x,SK.z,.28),h=c.hit||t;if(h&&(!SK.air||SK.y-skiY(SK.x,SK.z)<2.2)){const q=c.hit?c:t;SK.x=q.x;SK.z=q.z;const nx=h.nx,nz=h.nz,into=-(SK.vx*nx+SK.vz*nz);if(into>0){SK.vx+=nx*into*1.25;SK.vz+=nz*into*1.25;}if(into>4.6)skTumble(true);else if(into>1.2)sfx('step-wood',.5,.4);}
   for(const n of SKFOLKPOS)if(!SK.tum&&Math.hypot(n[0]-SK.x,n[1]-SK.z)<.8&&Math.hypot(n[2]-SK.vx,n[3]-SK.vz)>3){SK.vx+=(SK.x-n[0])*4;SK.vz+=(SK.z-n[1])*4;if(Math.hypot(n[2]-SK.vx,n[3]-SK.vz)>7)skTumble();}}
  const v=SK.v=Math.hypot(SK.vx,SK.vz);if(v*3.6>SK.top)SK.top=v*3.6;if(SK.top>SKBEST.v+1&&v*3.6<SK.top-8){SKBEST.v=Math.round(SK.top);skiSaveBest();}
  const om2=SK.st*Math.min(SKT.turn*v,SKT.carve)/SKT.g;SK.lean=lerp(SK.lean,SK.tum?0:clamp(-om2*.55,-SKT.lean,SKT.lean),Math.min(1,dt*7));SK.imp=Math.max(0,SK.imp-dt*2.2);
  SK.cr=lerp(SK.cr,SK.air?.35:clamp((w&&v>SKT.walk+.8?.95:s?.42:.22)+Math.abs(SK.lean)*.35+SK.imp*.6,0,1.15),Math.min(1,dt*(SK.imp>.3?14:6)));skPitch(dt,gx,gz);
  runTick(dt,0,p);
  skTrack('me',SK.x,SK.y,SK.z,SK.yaw,{air:SK.air,tum:SK.tum>.9,plough:SK.pl,skid:SK.skid,board:kit.board});skSnowFrom(SK.x,SK.y,SK.z,SK.yaw,v,{air:SK.air,skid:SK.skid,plough:SK.pl,deep:SK.deep,out:Math.sign(SK.st)*-1},dt);}
function skPitch(dt,gx,gz){const f=-(gx*Math.sin(SK.yaw)+gz*Math.cos(SK.yaw)),t=SK.air?clamp(Math.atan2(SK.vy,Math.max(4,SK.v))*.5,-.5,.4):Math.atan(f);SK.pitch=lerp(SK.pitch,t,Math.min(1,dt*(SK.air?3:9)));SK.cross=lerp(SK.cross||0,SK.air?0:Math.atan(gx*Math.cos(SK.yaw)-gz*Math.sin(SK.yaw)),Math.min(1,dt*8));}

/* ================= on the lift ================= */
const LQ={up:3.4,down:SKB.L+Math.PI*LFT.G+3.4};
const mateLift=()=>{const l=[];for(const m of COOP.mates.values())if(m.s.ski&&m.s.ski.k>=0&&awake(m.s))l.push(m);return l;};
function liftPick(dir,min){let b=-1,be=1e9;for(let k=0;k<LFT.N;k++){if(dir==='up'&&LFT.taken(k)&&LFT.busy()||mateLift().filter(m=>m.s.ski.k===k).length>1)continue;const e=LFT.eta(k,LQ[dir]);if(e>min&&e<be){be=e;b=k;}}return b;}
function liftOn(dir){if(P.job&&P.job.at==='hand'){toast('Not with a parcel in your arms');return;}runOver();const ms=mateLift().filter(m=>m.s.ski.dir===dir&&LFT.eta(m.s.ski.k,LQ[dir])<LFT.T*.5&&LFT.eta(m.s.ski.k,LQ[dir])>.4);let k=-1,seat=0;
  for(const m of ms)if(ms.filter(o=>o.s.ski.k===m.s.ski.k).length<2){k=m.s.ski.k;seat=1-m.s.ski.seat;break;}
  if(k<0){const [d,e]=skL(FT.x,FT.z),near=[...COOP.mates.values()].some(m=>m.s.foot&&Math.hypot(m.fx-FT.x,m.fz-FT.z)<14&&!(m.s.ski&&m.s.ski.k>=0));k=liftPick(dir,near?5.5:1.3);}
  SK.lift={k,seat,dir,stage:'wait',t:0,hold:0,q:0,let:false};SK.held=true;SK.fx=FT.x;SK.fz=FT.z;SK.tum=0;SK.air=0;SK.vx=SK.vz=0;SK.v=0;FT.yaw=SKB.yaw+(dir==='up'?0:Math.PI);FT.pitch=0;SK.sy=FT.yaw;SK.look=SK.lookP=0;}
function liftOffAt(dir){const up=dir==='up',[x,z]=up?skW(SKB.L+8.4,3.2):skW(-8.6,-4.2),t=up?pistePt(18,-3):null;SK.lift=null;SK.x=FT.x=SK.fx=x;SK.z=FT.z=SK.fz=z;SK.y=FT.y=skiY(x,z);SK.yaw=up?SKB.yaw+Math.PI/2-.12:SKB.yaw+Math.PI;FT.yaw=SK.sy=SK.yaw;FT.pitch=0;SK.look=SK.lookP=0;SK.pitch=0;
  if(SK.on){SK.vx=-Math.sin(SK.yaw)*2.4;SK.vz=-Math.cos(SK.yaw)*2.4;SK.st=SK.lean=0;}SK.held=SK.on;
  if(up&&!told('skitop'))tell('dispatch',['Top of the lift. The start hut\'s off to your left, past the end of the building: slalom, or a race, or just point them down and go.','There\'s a bench with a view as well. No rush.']);}
function liftRide(dt,live){const L=SK.lift,up=L.dir==='up',o=LFT.at(LFT.pos(L.k),{}),q0=LQ[L.dir],end=up?SKB.L-2.6:q0+SKB.L-6;L.t+=dt;
  for(const m of mateLift())if(m.s.ski.k===L.k&&m.s.ski.seat===L.seat&&!skFirst(m.s)){if(!mateLift().some(n=>n.s.ski.k===L.k&&n.s.ski.seat===1-L.seat))L.seat=1-L.seat;else if(L.stage==='wait')L.k=liftPick(L.dir,1);}
  if(L.stage==='wait'){const[x,z]=skW(up?3.4:SKB.L-3.4,(up?1:-1)*LFT.G+(L.seat?.32:-.32)*(up?-SKB.uz*0+1:-1));const f=1-Math.exp(-dt*6);FT.x=lerp(FT.x,x,f);FT.z=lerp(FT.z,z,f);SK.x=FT.x;SK.z=FT.z;FT.y=SK.y=skiY(FT.x,FT.z);SK.yaw=SKB.yaw+(up?0:Math.PI);SK.cr=lerp(SK.cr,.2,Math.min(1,dt*4));SK.lean=SK.st=0;SK.pitch*=Math.exp(-dt*6);SK.cross=0;SK.push=SK.pl=0;
    const a=o.q-q0;if(a>=0&&a<3&&L.t>.25){L.stage='ride';L.t=0;L.q=o.q;sfx('step-wood',.7);sfx('lift-seat',.7);}else if(L.t>LFT.T/LFT.N*4+6)L.k=liftPick(L.dir,1);
    return;}
  /* the clock can jump (somebody else's takes over): stay where you are on the line, on the nearest chair */
  let dq=o.q-L.q;if(dq<-LFT.C/2)dq+=LFT.C;if(dq>LFT.C/2)dq-=LFT.C;if(Math.abs(dq)>Math.max(30,dt*60)&&L.t>.2){let b=L.k,bd=1e9;for(let k=0;k<LFT.N;k++){if(up&&LFT.taken(k)&&LFT.busy())continue;const d=Math.abs(LFT.pos(k)-L.q);if(d<bd){bd=d;b=k;}}L.k=b;LFT.at(LFT.pos(b),o);}
  L.q=o.q;
  if(o.q<q0-2||o.q>=end){liftOffAt(L.dir);return;}
  if(!keys['e'])L.let=true;L.hold=live&&L.let&&keys['e']?L.hold+dt:0;if(L.hold>.85&&!L.skip){L.skip=true;blackout(()=>{if(SK.lift===L)liftOffAt(L.dir);});}
  const s=liftSeat(L.k,L.seat,{});L.s=s;FT.x=SK.x=s.sx;FT.z=SK.z=s.sz;FT.y=SK.y=s.sy;SK.yaw=s.yaw;}

/* ================= what the others see ================= */
/* {s:[mode 1 skiing 2 waiting for a chair 3 on one, x,y,z, yaw,pitch,roll, crouch,plough,steer, kind, vx,vz, air, tumbling, pushing, chair, seat, 1 up 0 down], d: a race} */
function skiState(){if(!SK.held)return null;const r1=(v,k)=>Math.round(v*k)/k,L=SK.lift,R=SK.run,o={s:[L?L.stage==='ride'?3:2:1,r1(SK.x,100),r1(SK.y,100),r1(SK.z,100),r1(SK.yaw%6.28319,1000),r1(SK.pitch,100),r1(SK.lean,100),r1(SK.cr,100),r1(SK.pl,10),r1(SK.st,100),SK.on?SK.kit:-1,r1(SK.vx,10),r1(SK.vz,10),SK.air?1:0,r1(SK.tum/1.75,100),r1(SK.push,10),L?L.k:-1,L?L.seat:0,L&&L.dir==='down'?0:1,r1(SK.skid,10)]};
  if(R)o.d=[R.kind==='d'?1:0,R.stage==='set'?1:R.stage==='go'?2:3,r1(R.t0,100),Math.round(R.s),R.fin||0];return o;}
function skiHeard(q){if(!q||typeof q!=='object'||!Array.isArray(q.s))return null;const a=q.s,n=(i,lo,hi,d)=>num(a[i],lo,hi,d||0),o={mode:Math.round(n(0,1,3,1)),x:n(1,WW.x0-900,WW.x1+900),y:n(2,-50,FAR_Y),z:n(3,FAR_Z-900,WW.z1+900),yaw:n(4,-7,7),pitch:n(5,-1.4,1.4),roll:n(6,-1,1),cr:n(7,0,1.3),plough:n(8,0,1),st:n(9,-1,1),kind:Math.round(n(10,-1,SKIKIT.length-1,-1)),vx:n(11,-45,45),vz:n(12,-45,45),air:!!a[13],tum:n(14,0,1),push:n(15,0,1),k:Math.round(n(16,-1,LFT.N-1,-1)),seat:a[17]===1?1:0,dir:a[18]===0?'down':'up',skid:n(19,0,1),d:null,slalom:false};
  if(Array.isArray(q.d)){const d=q.d;if(d[0]===1)o.d={st:Math.round(num(d[1],1,3,1)),t0:num(d[2],0,1e10,0),s:num(d[3],0,9999,0),fin:num(d[4],0,9999,0)};else o.slalom=true;}return o;}
function skiMates(dt,live){const now=performance.now()/1000;for(const[id,m]of COOP.mates){const s=m.s.ski,c=m.walk;if(!s||!m.s.foot){if(m.sk){m.sk=null;skiGearOff(c);c.g.rotation.set(0,m.fyaw,0);}continue;}
    const age=clamp(now-m.s.at,0,.6),k=1-Math.exp(-dt*11);let q=m.sk;if(!q)q=m.sk={x:s.x,y:s.y,z:s.z,yaw:s.yaw,pitch:s.pitch,roll:s.roll,cr:s.cr,st:0,pl:0,ph:0};
    if(s.mode===3&&s.k>=0){const o=liftSeat(s.k,s.seat,{});q.x=o.sx;q.y=o.sy;q.z=o.sz;q.yaw=o.yaw;q.pitch=q.roll=0;skiSitPose(c,s.kind);c.g.position.set(q.x,q.y,q.z);c.g.rotation.set(0,q.yaw,0);}
    else{const tx=s.x+s.vx*(age+.04),tz=s.z+s.vz*(age+.04);if(Math.hypot(tx-q.x,tz-q.z)>25){q.x=tx;q.z=tz;}q.x+=s.vx*dt;q.z+=s.vz*dt;q.x+=(tx-q.x)*k;q.z+=(tz-q.z)*k;const g=skiY(q.x,q.z);q.y=s.air?Math.max(g,lerp(q.y,s.y,k)):lerp(q.y,g,1-Math.exp(-dt*22));if(!s.air&&q.y<g-.02)q.y=g-.02;q.yaw=turn_(q.yaw,s.yaw,k);for(const f of['pitch','roll','cr','st'])q[f]+=(s[f]-q[f])*k;q.pl+=(s.plough-q.pl)*k;
      if(s.kind<0){if(c.ski)skiGearOff(c);courierWalk(c,0,0,m.wv>0);c.g.position.set(q.x,q.y,q.z);c.g.rotation.set(0,q.yaw,0);}
      else{const v=Math.hypot(s.vx,s.vz);q.ph+=dt*4.6*s.push;skiPose(c,{kind:s.kind,cr:q.cr,roll:q.roll,plough:q.pl,st:q.st,push:s.push,ph:q.ph,air:s.air,tum:s.tum,wave:m.wv>0});skiPlace(c,q.x,q.y,q.z,q.yaw,q.pitch,q.roll,s.kind,s.tum);
        if(Math.hypot(q.x-bodyX(),q.z-bodyZ())<500){skTrack(id,q.x,q.y,q.z,q.yaw,{air:s.air,tum:s.tum>.5,plough:q.pl,skid:s.skid,board:SKIKIT[s.kind].board});skSnowFrom(q.x,q.y,q.z,q.yaw,v,{air:s.air,skid:s.skid,plough:q.pl,out:-Math.sign(q.st)},dt);}}}
    m.fx=q.x;m.fy=q.y;m.fz=q.z;m.fyaw=q.yaw;}
  for(const id of SKTR.keys())if(id!=='me'&&!COOP.mates.has(id)){const t=SKTR.get(id);scene.remove(t.m);t.m.geometry.dispose();SKTR.delete(id);}}

/* ---- a few others on the slope, worked out from the clock so you both see the same ones ---- */
const SKFOLKPOS=[],SKF_N=7,SKF_T=330;
const SKFIM=[0,1,2,3].map(v=>{const m=new THREE.InstancedMesh(skierOf(v,0),skFurn,2);m.frustumCulled=false;m.count=0;m.castShadow=true;scene.add(m);return m;});
const _fo2=new THREE.Object3D();_fo2.rotation.order='YXZ';
function folkTick(cx,cz){SKFOLKPOS.length=0;const n=[0,0,0,0],h=W.hour,busy=h>8.5&&h<17?SKF_N:h>7.5&&h<22?3:0,near=cx>24300&&cx<27200&&cz<-27700&&cz>-31000,t=TT();
  if(near)for(let i=0;i<busy;i++){const u=t/SKF_T+i/SKF_N,id=Math.floor(u),r=mulberry(id*131+i*7+3),V=8.2+r()*2.6,A=6+r()*7,lm=30+r()*16,ph=r()*6.28,off=(r()-.5)*8,s=20+(u-id)*SKF_T*V;if(s>SKI.len-34)continue;
      const w=s/lm+ph,lat=off+A*Math.sin(w),p=pistePt(s,lat),dl=A*Math.cos(w)/lm,yaw=Math.atan2(-p.tx,-p.tz)-Math.atan(dl),v=(i+id)%4;if(Math.hypot(p.x-cx,p.z-cz)>1500||n[v]>1)continue;
      const y=skiY(p.x,p.z),f=1.2,ya=skiY(p.x-Math.sin(yaw)*f,p.z-Math.cos(yaw)*f);_fo2.position.set(p.x,y,p.z);_fo2.rotation.set(Math.atan2(ya-y,f),yaw,clamp(-A*Math.sin(w)/(lm*lm)*V*V/9.81*-1.1,-.5,.5)*-1);_fo2.updateMatrix();SKFIM[v].setMatrixAt(n[v]++,_fo2.matrix);SKFOLKPOS.push([p.x,p.z,-Math.sin(yaw)*V,-Math.cos(yaw)*V]);}
  SKFIM.forEach((m,i)=>{m.count=n[i];m.visible=n[i]>0;if(n[i])m.instanceMatrix.needsUpdate=true;});}

/* ================= sound ================= */
/* until there's a recording, wind and edges are made from filtered noise */
function skNoise(type,freq,Q){const ac=audio.ac;if(!skNoise.b){const b=skNoise.b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=l*.55+w*.45;d[i]=l*1.4;}}const src=ac.createBufferSource();src.buffer=skNoise.b;src.loop=true;const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=Q;const g=ac.createGain();g.gain.value=0;src.connect(f);f.connect(g);g.connect(audio.sfxBus);src.start();return{src,f,g,syn:true};}
function skiSound(live){if(!audio||!audio.L)return;const t=audio.ac.currentTime,on=live&&!W.mute;if(!SK.held){if(SK.snd)for(const k in SK.snd)SK.snd[k].g.gain.setTargetAtTime(0,t,.15);return;}
  const S=SK.snd||(SK.snd={wind:ambLoop('wind-loop')||skNoise('lowpass',500,.4),glide:snowLoop('run'),edge:snowLoop('edge'),deep:snowLoop('deep'),lift:ambLoop('lift-chair-loop')||skNoise('lowpass',120,.6)});
  const v=SK.lift?0:SK.v,gd=!SK.air&&!SK.lift,brd=SK.kit>=0&&SKIKIT[SK.kit].board,set=(k,g,rate,cut)=>{const l=S[k];l.g.gain.setTargetAtTime(on?g:0,t,k==='edge'?.05:.10);if(rate)l.src.playbackRate.setTargetAtTime(rate,t,.12);if(cut)l.f.frequency.setTargetAtTime(cut,t,.10);};
  /* packed snow: a low mutter at walking pace that opens up as you go. The edges: how hard you're turning, by how fast. Off the piste it's a soft rush instead */
  const pk=SK.deep?.18:1,bite=clamp((.30*Math.abs(SK.st)*smooth(2,14,v)+.75*SK.skid*smooth(1,7,v)+.55*SK.pl*smooth(.5,6,v))*(brd?1.15:1),0,1),lo=brd?.80:1;
  set('wind',SK.lift&&SK.lift.stage==='ride'?.10:.62*Math.pow(clamp(v/30,0,1),1.6));set('glide',gd?pk*.34*Math.pow(smooth(.15,20,v),.7):0,lo*(.80+.32*smooth(0,26,v)),lo*(700+2900*smooth(1,24,v)));set('edge',gd?(SK.deep?.35:1)*.62*bite:0,lo*(.78+.30*smooth(2,24,v)),lo*(1300+3300*smooth(3,22,v)));set('deep',gd&&SK.deep?.55*smooth(.3,14,v):0,.85+.3*smooth(0,20,v),500+1100*smooth(2,18,v));set('lift',SK.lift&&SK.lift.stage==='ride'?.22:0);}

/* ================= the little screen in the corner while you're on skis ================= */
{const st=document.createElement('style');st.textContent='#skiHud{right:16px;top:16px;width:180px;height:180px;border-radius:22px;border:5px solid #23202f;background:#0c0a1d;display:none}body.skiing #skiHud{display:block}body.skiing #gpsHud{display:none!important}';document.head.appendChild(st);const c=document.createElement('canvas');c.id='skiHud';c.className='hud';c.width=c.height=256;document.body.appendChild(c);SK.hud=c;}
function skiHud(dt){const show=SK.on&&!SK.lift&&!phoneOpen&&started;if(document.body.classList.contains('skiing')!==show)document.body.classList.toggle('skiing',show);if(!show||(SK.hudT=(SK.hudT||0)-dt)>0)return;SK.hudT=.08;const g=SK.hud.getContext('2d'),r=SK.run,F=(s,y,c,z)=>{g.fillStyle=c;g.font='italic 900 '+z+'px Rubik, sans-serif';g.fillText(s,128,y);};g.fillStyle='#0c0a1d';g.fillRect(0,0,256,256);g.textAlign='center';g.textBaseline='alphabetic';
  const kmh=Math.round(SK.v*3.6);
  if(!r){F('SKIING',42,'#5fe3ff',26);F(kmh,136,'#fff',88);F('km/h',164,'#c9c6ff',22);F('TOP '+Math.round(SK.top),204,'#ffb347',26);F(Math.round(SK.y)+' m up',236,'#7cf2a0',22);return;}
  const N=r.kind==='s'?'SLALOM':'HEAD TO HEAD';
  if(r.stage==='set'){F(N,46,'#5fe3ff',26);if(r.t0){const l=Math.ceil(r.t0-TT());F(l>3?'READY':Math.max(1,l),l>3?148:170,'#ffb347',l>3?52:120);}else{F('Waiting for',120,'#fff',30);F(r.mate||'your mate',158,'#ffb347',30);}return;}
  F(r.stage==='done'?r.result||'FINISHED':N,42,r.medal==='Gold'?'#ffd84a':r.medal==='Silver'?'#dfe6ee':r.medal==='Bronze'?'#e0935a':'#5fe3ff',r.stage==='done'?30:26);F(skTime(r.fin||r.t+r.pen),106,'#fff',52);
  if(r.kind==='s'){if(r.ft>0&&r.stage==='go')F(r.flash,154,r.flash==='+3'||r.flash[0]==='+'?'#ff8a7a':'#7cf2a0',38);else F('GATE '+Math.min(SKGATES.length,r.g+(r.stage==='go'?1:0))+' / '+SKGATES.length,150,'#ffb347',26);F(r.pen?r.pen/3+' MISSED':'CLEAN',188,r.pen?'#ff8a7a':'#7cf2a0',24);F(SKBEST.s?'BEST '+skTime(SKBEST.s):kmh+' km/h',230,'#c9c6ff',22);}
  else{const m=mateRun(),d=m&&m.s.ski.d;if(d){const q=d.fin?SKI.len:d.s,df=Math.round(r.s-q);F(r.stage==='done'&&!d.fin?m.name+' is still coming':d.fin&&!r.fin?m.name+' is down':df>=0?df+' m AHEAD':-df+' m BEHIND',156,df>=0||r.fin?'#7cf2a0':'#ff8a7a',r.stage==='done'||d.fin?20:30);}F(kmh+' km/h',194,'#ffb347',26);F(SKBEST.d?'BEST '+skTime(SKBEST.d):'',230,'#c9c6ff',22);}}

/* ================= what you can do where you're standing ================= */
function skiSpot(){if(!P.foot||P.inside||!skNear(FT.x,FT.z)||AB.foot>=0)return'';if(SK.lift)return'lift';const x=FT.x,z=FT.z,[d,e]=skL(x,z),v=SK.on?SK.v:0;if(SK.run)return SK.run.stage==='set'?'set':'';if(v>3.2||SK.air||SK.tum)return'';
  if(d>-10&&d<6.5&&e>.4&&e<4)return'up';if(d>SKB.L-7&&d<SKB.L+5&&e<-.4&&e>-4)return'down';
  const H=SKP.hut,[hx,hz]=H.L(x,z);if(Math.abs(hx)<2.9&&hz<-H.hd-.2&&hz>-H.hd-2.3)return'hut';const C=SKP.cafe,[cx,cz]=C.L(x,z);if(Math.abs(cx)<3.1&&cz<-C.hd-.2&&cz>-C.hd-1.7)return'cafe';const S=SKP.start,[sx,sz]=S.L(x,z);if(Math.abs(sx)<2.9&&sz<-S.hd-.2&&sz>-S.hd-3.6)return'start';return'';}
function skiPrompt(pr,live){if(!live||!P.foot||P.inside)return pr;const L=SK.lift;if(L)return L.stage==='wait'?'Here it comes':L.t<16||L.hold>0?(L.hold>0?'Keep holding':'Hold E to skip to the '+(L.dir==='up'?'top':'bottom')):'';
  const s=skiSpot(),q={up:'E: Get on the chairlift',down:'E: Ride the chairlift down',hut:SK.kit<0?'E: Hire skis':'E: Swap or hand back your skis',cafe:'E: Order something warm',start:'E: Pick a run',set:SK.run&&!SK.run.t0?'E: Stop waiting':''}[s];if(q!==undefined)return q;
  if(SK.on)return SK.v<.8&&!SK.air&&!SK.tum&&skSlope(SK.x,SK.z)<.24&&!SK.run?(pr.startsWith('B:')?pr.split('  ·  ')[0]+'  ·  ':'')+'E: Take your skis off':pr.startsWith('B:')?pr:'';
  if(SK.kit>=0&&!CINE.sit&&!/E: |Hold /.test(pr)&&skNear(FT.x,FT.z))return(pr.startsWith('B:')?pr.split('  ·  ')[0]+'  ·  ':'')+'E: Put your skis on';
  return pr;}
/* called first by interact(): true if E was for us */
function skiUse(){if(!P.foot||P.inside)return false;if(SK.lift)return true;const s=skiSpot();
  if(s==='up'||s==='down'){liftOn(s);return true;}if(s==='hut'){hireSkis();return true;}if(s==='cafe'){cafeMenu(SKCAFE);return true;}if(s==='start'){startMenu();return true;}if(s==='set'){runOver();return true;}
  if(SK.on){if(SK.v<.8&&!SK.air&&!SK.tum&&!SK.run){if(skSlope(SK.x,SK.z)<.24)skiOff();else toast('Too steep to take them off here');}return true;}
  if(CINE.sit||SITS.near)return false;if(SK.kit>=0&&skNear(FT.x,FT.z)&&!cargoSpot()){skiOn();return true;}return false;}
/* the symbol on the phone's map: called by placeList() */
function skiPlaces(add,way){const[x,z]=skW(-14,8);add('ski','Edelfirn ski slope',x,z,way('Edelfirn ski slope','ski',25057,-28608,surfaceH(25057,-28608)));}

/* ================= every frame, from main.js, once everybody else has had their say about the camera ================= */
const _skh=new THREE.Vector3();
function updateSki(dt,live){
  const c=camera.getWorldPosition(_skh),cx=c.x,cz=c.z;
  /* somebody has put you somewhere else, or on the bike, or you've gone indoors */
  if(SK.held){if(!P.foot||P.inside||Math.hypot(FT.x-SK.fx,FT.z-SK.fz)>2.5){SK.lift=null;if(SK.on)skiOff(true);SK.held=false;if(MYSELF)skiGearOff(MYSELF.walk);}}
  if(SK.kit>=0&&!SK.held&&W.day*24+W.hour>SK.until){SK.kit=-1;note('Edelfirn','Your ski hire\'s up. They\'ve gone back to the hut');}
  if(cz<NV_Z+6000){resortTick(dt,cx,cz);liftTick(dt,cx,cz);folkTick(cx,cz);
    const sl=SK.run&&SK.run.kind==='s'||[...COOP.mates.values()].some(m=>m.s.ski&&m.s.ski.slalom);for(const m of SKGATES.im)m.visible=!!sl;}
  skiMates(dt,live);
  if(SK.held&&P.foot&&MYSELF){
    /* the mouse turned FT: take that as looking about */
    if(!SK.lift){const dy=FT.yaw-SK.sy,dp=FT.pitch-SK.sp;if(dy||dp){SK.look=V3.mt?Math.atan2(Math.sin(SK.look+dy),Math.cos(SK.look+dy)):clamp(SK.look+dy,-1.72,1.72);SK.lookP=clamp(SK.lookP+dp,-.8,.7);SK.lookT=.7;}if(!W.lookLock&&(SK.lookT-=dt)<0){const f=Math.exp(-dt*4);SK.look*=f;SK.lookP*=f;}}
    if(SK.lift)liftRide(dt,live);else if(live&&dt>0){const n=Math.max(1,Math.ceil(dt/.0175));for(let i=0;i<n&&SK.on;i++)skiStep(dt/n,live);}
    const w=MYSELF.walk,L=SK.lift;if(w===V3.me)w.g.scale.setScalar(1);
    if(SK.held){const kind=SK.on?SK.kit:-1;
      if(L&&L.stage==='ride'&&L.s){const s=L.s;/* as far round as a neck goes */FT.yaw=s.yaw+clamp(Math.atan2(Math.sin(FT.yaw-s.yaw),Math.cos(FT.yaw-s.yaw)),-1.72,1.72);w.sit=w.lie=0;skiSitPose(w,kind);w.g.position.set(s.sx,s.sy+.01,s.sz);w.g.rotation.set(0,s.yaw,0);rig.position.set(s.sx-Math.sin(s.yaw)*.10,s.sy+1.17,s.sz-Math.cos(s.yaw)*.10);const e=Math.min(1,L.t*2);if(e<1)rig.position.y+=.25*(1-e);SK.sy=FT.yaw;SK.sp=FT.pitch;}
      else{const roll=SK.lean+(SK.air?0:SK.cross*.35)*(1-Math.min(1,SK.v/9)*.6);
        if(kind>=0){skiPose(w,{kind,cr:SK.cr,roll,plough:SK.pl,st:SK.st,push:SK.push,ph:SK.ph,air:SK.air,tum:SK.tum/1.75,wave:COOP.waveT>0});skiPlace(w,SK.x,SK.y+(SKIKIT[kind].board?.055:.012),SK.z,SK.yaw,SK.pitch,roll,kind,SK.tum/1.75);for(const m of[w.torso,w.pelvis,...w.ua,...w.fa,...w.th])m.visible=!(SK.tum>0);
          /* your eyes are where your head would be */
          w.g.updateMatrix();const B=SKIKIT[kind].board;_sv1.set(0,.60,B?-.02:-.06).applyMatrix4(w.torso.matrix).applyMatrix4(w.g.matrix);const T=SK.tum/1.75;rig.position.copy(_sv1);if(T>0)rig.position.y=Math.max(rig.position.y,SK.y+.45);const vb=SK.air?0:VIEWK.k*Math.min(1,SK.v/22)*(SK.deep?.030:.012);rig.position.y+=Math.sin(FX.time.value*31)*vb*.5+Math.sin(FX.time.value*47)*vb*.5;
          rig.rotation.y=SK.yaw;leanG.rotation.x=SK.pitch*.86;leanG.rotation.z=roll*SKT.roll+(T>0?Math.sin(T*6.28)*.9*Math.min(1,T*3):0);head.rotation.set(clamp(SKT.look*(1-SK.cr*.25)+SK.lookP+(SK.cr>.6?.10:0)+(T>0?Math.sin(T*9)*.35:0),-1.3,1),SK.look,0);
          camera.fov+=clamp((SK.v-8)/24,0,1)*13;camera.updateProjectionMatrix();}
        else{rig.position.set(FT.x,FT.y+1.65,FT.z);w.g.rotation.set(0,FT.yaw,0);}
        if(!L){FT.x=SK.x;FT.z=SK.z;FT.y=SK.y;FT.yaw=SK.sy=SK.yaw;FT.pitch=SK.sp=0;}else{SK.sy=FT.yaw;SK.sp=FT.pitch;if(kind>=0){head.rotation.set(FT.pitch-.05,FT.yaw-SK.yaw,0);}}}
      FT.hop=0;SK.fx=FT.x;SK.fz=FT.z;}}
  if(!SK.held&&leanG.rotation.x&&P.foot)leanG.rotation.x=0;
  /* the floodlights catch you as well as the snow: the bike's lamp, hung overhead while you're off it */
  const lit=skLightAt(cx,cz,dt);/* not a lamp of its own any more: that hung from your eyes, and drew a bright ring on the snow wherever you looked. litHere (js/wear.js) puts the light on you */if(SK.lamp){SK.lamp=false;hl.angle=.38;hl.position.set(0,-.8,-1);hlT.position.set(0,-1.6,-40);}
  skSprayTick(dt,lit);skiSound(live);skiHud(Math.max(dt,.016));}
let _sll=0,_slt=0,_sln=0;function skLightAt(x,z,dt){if((_slt-=dt)<0){_slt=.12;_sln=x>24700&&x<26600&&z<-28200&&z>-30300?skLight(x,z):0;}_sll=lerp(_sll,_sln,Math.min(1,dt*6));return _sll;}
