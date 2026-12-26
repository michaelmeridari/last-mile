/* ---------- wildlife ----------
   At sea, between Kestrel Bay and Selkie Isle: a pod of dolphins, more that race the ferry, a family of orcas and a
   humpback. Where they are comes from the shared clock (like the ferry), so riding mates see the same leap together.
   On land: seals on Selkie's beaches, sheep and Highland cows in the pastures, gulls over the harbour.
   The first sight of each goes in the wildlife book on the phone. */
/* one material a species, since each beats its tail at its own size and pace */
const wildMatFor=(len,beat)=>worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x445058,shininess:55}),{key:'wild',vert:'uniform float uLen,uBeat;',uniforms:{uLen:{value:len},uBeat:{value:beat}},
  vertMain:'{float w=smoothstep(.0,.5,position.z/uLen);transformed.y+=sin(uTime*uBeat-position.z/uLen*3.+modelMatrix[3].x*.05)*uLen*.035*w*w;}'});
/* a body along z, nose at -z: st = [t along, half width, half height, centre y]; col(C,t,a,x,y) paints it (a: 0 back, 1 belly) */
function body(p,len,st,col,seg,N){N=N||46;const S=seg||22,k0=p.k,C=new THREE.Color(),at=t=>{let i=1;while(i<st.length-1&&st[i][0]<t)i++;const a=st[i-1],b=st[i],u=clamp((t-a[0])/(b[0]-a[0]),0,1),e=u*u*(3-2*u);return[lerp(a[1],b[1],e),lerp(a[2],b[2],e),lerp(a[3]||0,b[3]||0,e)];};
  for(let j=0;j<=N;j++){const t=j/N,[rx,ry,cy]=at(t),q=at(Math.min(1,t+.01)),w=at(Math.max(0,t-.01)),sl=((q[0]+q[1])-(w[0]+w[1]))/2/(.02*len);
    for(let i=0;i<=S;i++){const a=i/S*Math.PI*2,x=Math.sin(a),y=Math.cos(a);C.setRGB(0,0,0);col(C,t,(1-y)/2,x,y);const n=Math.hypot(x/rx,y/ry)||1,nx=x/rx/n,ny=y/ry/n,m=Math.hypot(1,sl);p.v(x*rx,cy+y*ry,(t-.5)*len,nx/m,ny/m,-sl/m,C);
      if(i&&j){const o=k0+j*(S+1)+i;p.i.push(o-S-2,o-1,o-S-1,o-S-1,o-1,o);}}}
  /* close the ends */for(const t of[0,1]){const[rx,ry,cy]=at(t);if(rx<.03)continue;C.setRGB(0,0,0);col(C,t?.999:.001,.5,1,0);const k=p.v(0,cy,(t-.5)*len*(1+(t?1:1)*rx*.25/len),0,0,t?1:-1,C),r=k0+t*N*(S+1);for(let i=1;i<=S;i++)t?p.i.push(k,r+i,r+i-1):p.i.push(k,r+i-1,r+i);}}
/* a flat fin: outline in its own plane, thickened, then put in place */
function fin(p,pts,th,col,mx){const s=new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0],q[1])));const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:th*.5,bevelSize:th*.6,bevelSegments:1,curveSegments:4});g.translate(0,0,-th/2);const i0=p.i.length;p.geo(g,(C,x,y,z)=>typeof col==='function'?col(C,x,y,z):C.set(col),mx);
  if(mx&&mx.determinant()<0)for(let i=i0;i<p.i.length;i+=3){const t=p.i[i];p.i[i]=p.i[i+1];p.i[i+1]=t;}}   /* a mirrored fin still faces outwards */
const _E=(x,y,z,rx,ry,rz)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(1,1,1));
/* upright fin in the x=0 plane: outline x -> towards the tail, y -> up */
const UPR=(x,y,z,tilt)=>_E(x,y,z,0,-Math.PI/2,0).multiply(new THREE.Matrix4().makeRotationZ(tilt||0));
/* flat fin: outline x -> outwards, y -> towards the nose */
const FLAT=(x,y,z,s,droop,sweep)=>_E(x,y,z,-Math.PI/2,0,0).multiply(new THREE.Matrix4().makeRotationY(-s*droop)).multiply(new THREE.Matrix4().makeScale(s,1,1)).multiply(new THREE.Matrix4().makeRotationZ(-(sweep||0)));
const FLUKE=[[0,.28],[.25,.24],[.62,.02],[1,-.34],[.98,-.40],[.62,-.27],[.26,-.20],[0,-.10]];
const scaleP=(P,a,b)=>P.map(q=>[q[0]*a,q[1]*b]);
const dolphinG=(()=>{const p=new GB(),D=new THREE.Color(.27,.34,.41),M=new THREE.Color(.50,.57,.62),B=new THREE.Color(.86,.86,.84);
  body(p,3,[[0,.020,.016,-.066],[.016,.042,.030,-.064],[.055,.054,.044,-.056],[.078,.088,.090,-.022],[.115,.132,.150,-.004],[.19,.170,.195,.0],[.28,.215,.25,0],[.42,.245,.285,0],[.56,.21,.25,.0],[.70,.135,.17,.01],[.84,.062,.095,.02],[.95,.030,.050,.02],[1,.012,.02,.02]],(C,t,a)=>{const w=a+.10*Math.sin(t*9);C.copy(D);if(w>.42)C.lerp(M,smooth(.42,.52,w));if(w>.62)C.lerp(B,smooth(.62,.72,w)*(t<.86?1:.3));if(t<.09&&a>.5)C.copy(M);});
  fin(p,[[-.17,-.06],[-.04,.10],[.07,.20],[.18,.255],[.25,.262],[.19,.18],[.165,.08],[.19,-.06]],.020,D,UPR(0,.27,.02));for(const s of[-1,1]){fin(p,[[0,.11],[.20,.02],[.40,-.14],[.42,-.20],[.24,-.15],[0,-.09]],.02,D,FLAT(s*.17,-.13,-.56,s,.55));fin(p,scaleP(FLUKE,.40,.42),.018,D,FLAT(0,.02,1.42,s,0));blob(p,[s*.155,.005,-.99],[.012,.016,.018],new THREE.Color(.03,.03,.04));}return p.build();})();
const orcaG=male=>{const p=new GB(),K=new THREE.Color(.035,.04,.05),W=new THREE.Color(.93,.94,.93),G=new THREE.Color(.42,.45,.47),L=6.6;
  body(p,L,[[0,.05,.05,-.05],[.025,.24,.22,-.05],[.07,.43,.43,-.02],[.16,.68,.72,0],[.30,.86,.93,0],[.44,.86,.94,0],[.58,.68,.76,0],[.72,.42,.50,.03],[.85,.18,.27,.05],[.95,.08,.13,.05],[1,.03,.05,.05]],(C,t,a,x,y)=>{C.copy(K);
    if(t<.13&&a>.60||t>=.13&&t<.40&&a>.80||t>=.40&&t<.72&&a>.84-.30*smooth(.45,.60,t)*smooth(.72,.64,t))C.copy(W);const e=Math.hypot((t-.160)/.042,(a-.36-(t-.16)*.6)/.060);if(e<1&&Math.abs(x)>.3)C.copy(W);if(t>.50&&t<.62&&a<.24)C.lerp(G,smooth(.24,.14,a));},56,110);
  const h=male?1.65:.85;fin(p,male?[[-.42,-.12],[-.05,h*.6],[.12,h*.97],[.20,h],[.28,h*.8],[.42,-.12]]:[[-.40,-.12],[-.02,h*.55],[.25,h*.96],[.36,h],[.33,h*.6],[.42,-.12]],.06,K,UPR(0,.86,-.10));
  for(const s of[-1,1]){fin(p,[[0,.32],[.45,.36],[.88,.14],[1.0,-.14],[.80,-.38],[.40,-.40],[0,-.26]],.07,K,FLAT(s*.58,-.42,-1.55,s,.42));fin(p,scaleP(FLUKE,1.05,1.05),.05,K,FLAT(0,.05,L*.465,s,0));}return p.build();};
const whaleG=(()=>{const p=new GB(),K=new THREE.Color(.13,.155,.18),B=new THREE.Color(.62,.64,.63),W=new THREE.Color(.82,.84,.83),L=13;
  body(p,L,[[0,.12,.10,-.30],[.03,.55,.42,-.28],[.10,.95,.82,-.14],[.22,1.35,1.35,-.02],[.36,1.50,1.60,0],[.50,1.22,1.36,.03],[.64,.80,.96,.08],[.78,.42,.58,.12],[.90,.19,.30,.14],[1,.06,.10,.14]],(C,t,a,x)=>{C.copy(K);if(t<.52&&a>.60){C.lerp(B,smooth(.60,.70,a));if(Math.sin(Math.atan2(x,1-2*a)*34)>.3)C.multiplyScalar(.62);}else if(hash2(Math.floor(t*60),Math.floor(a*22))<.05)C.lerp(B,.35);},36);
  for(let i=0;i<9;i++)blob(p,[((i%3)-1)*.32,.10+.10*i/3-.02*Math.abs((i%3)-1),-6.1+i*.24],[.055,.04,.055],B);
  fin(p,[[-.65,-.15],[-.1,.32],[.22,.42],[.30,.28],[.62,-.15]],.12,K,UPR(0,1.20,1.55));
  const pec=(C,x,y,z)=>C.copy(z>0?K:W);for(const s of[-1,1]){fin(p,[[0,.55],[1.2,.62],[2.6,.35],[3.7,-.12],[3.9,-.35],[3.0,-.35],[1.6,-.28],[0,-.35]],.12,pec,FLAT(s*1.12,-.72,-2.3,s,.35,.45));fin(p,scaleP(FLUKE,2.25,2.0),.09,pec,FLAT(0,.14,L*.47,s,0));}return p.build();})();
/* the same outline with its corners rounded */
const finR=P=>new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(q[0],q[1],0)),true,'catmullrom',.5).getPoints(22).slice(0,-1).map(v=>[v.x,v.y]);
const sealG=(()=>{const p=new GB(),D=new THREE.Color(.33,.33,.33),B=new THREE.Color(.60,.57,.50);
  body(p,2,[[0,.03,.03,.24],[.03,.085,.075,.24],[.08,.125,.125,.25],[.15,.135,.14,.22],[.24,.19,.19,.10],[.38,.285,.255,.02],[.55,.275,.235,.0],[.72,.19,.165,-.03],[.87,.10,.09,-.08],[.95,.07,.05,-.10],[1,.03,.02,-.10]],(C,t,a)=>{C.copy(D).lerp(B,smooth(.35,.75,a));if(hash2(Math.floor(t*34),Math.floor(a*13))<.24)C.multiplyScalar(.62);});
  for(const s of[-1,1]){fin(p,finR([[0,.09],[.16,.06],[.29,-.06],[.27,-.13],[.12,-.12],[0,-.08]]),.03,D,FLAT(s*.22,-.14,-.34,s,.5));fin(p,finR([[0,.05],[.10,-.05],[.15,-.26],[.05,-.28],[0,-.10]]),.025,D,FLAT(s*.02,-.10,.93,s,0));blob(p,[s*.075,.295,-.875],[.020,.022,.018],new THREE.Color(.03,.03,.03));for(let k=0;k<3;k++)p.tube([s*.035,.225+k*.012,-.965],[s*.14,.20+k*.03,-.945],.002,.001,3,0xe8e4d8);}blob(p,[0,.262,-.995],[.022,.016,.014],new THREE.Color(.05,.05,.05));return p.build();})();

/* ---- spray and foam ---- */
const puffT=canTex(64,64,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.45,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w);});
const foamT=canTex(128,128,(g,w)=>{for(let k=0;k<900;k++){const a=Math.random()*6.283,r=(.30+Math.random()*.19*(k%3?1:-1.2))*w;g.fillStyle='rgba(255,255,255,'+(.2+Math.random()*.6)+')';g.beginPath();g.arc(w/2+Math.cos(a)*r,w/2+Math.sin(a)*r,.7+Math.random()*2,0,7);g.fill();}});
const PUFFS=[],FOAM=[];for(let k=0;k<44;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:0xf2f7fa,transparent:true,depthWrite:false,opacity:0}));s.visible=false;scene.add(s);PUFFS.push({s,t:9,life:1});}
{const fg=new THREE.PlaneGeometry(1,1);fg.rotateX(-Math.PI/2);for(let k=0;k<26;k++){const m=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({map:foamT,color:0xe8f2f6,transparent:true,depthWrite:false,opacity:0}));m.visible=false;m.renderOrder=1;scene.add(m);FOAM.push({m,t:9,life:1});}}
let _pi=0,_fi=0;
function puff(x,y,z,size,vy,life,grow,drift){const q=PUFFS[_pi=(_pi+1)%PUFFS.length];Object.assign(q,{x,y,z,size,vy,life,grow,t:0,dx:(drift||0)*(Math.random()-.5),dz:(drift||0)*(Math.random()-.5)});q.s.visible=true;}
function ring(x,z,size,life){const q=FOAM[_fi=(_fi+1)%FOAM.length];Object.assign(q,{size,life,t:0});q.m.position.set(x,.07,z);q.m.rotation.y=Math.random()*6;q.m.visible=true;}
function splashAt(x,z,k){ring(x,z,2.2*k,2.4);for(let i=0;i<3+k;i++)puff(x+(Math.random()-.5)*k,.1,z+(Math.random()-.5)*k,.5*k,2.2*Math.sqrt(k)*(.6+Math.random()),.8,1.1,2*k);}
function blowAt(x,y,z,h){for(let i=0;i<5;i++)puff(x,y+i*h*.10,z,h*(.10+i*.045),h*(.95-i*.05),1.7+i*.15,.5*h*.35,h*.12);}
function updateSpray(dt){const n=1-FX.night.value*.75;for(const q of PUFFS){if(!q.s.visible)continue;q.t+=dt;const u=q.t/q.life;if(u>=1){q.s.visible=false;continue;}q.vy-=(q.vy>0?q.vy*1.4+.8:1.2)*dt;q.y+=q.vy*dt;q.x+=q.dx*dt;q.z+=q.dz*dt;q.s.position.set(q.x,q.y,q.z);q.s.scale.setScalar(q.size+q.grow*q.t);q.s.material.opacity=.75*(1-u)*Math.min(1,u*8)*n;}
  for(const q of FOAM){if(!q.m.visible)continue;q.t+=dt;const u=q.t/q.life;if(u>=1){q.m.visible=false;continue;}q.m.scale.setScalar(q.size*(.5+u*1.6));q.m.material.opacity=.7*(1-u)*n;}}

/* ---- who swims where ---- */
const SWIM=[],dMat=wildMatFor(3,9),oMat=wildMatFor(6.6,3.2),wMat=wildMatFor(13,1.5);
const swimmer=(kind,g,mat,o)=>{const m=new THREE.Mesh(g,mat);m.rotation.order='YXZ';m.castShadow=false;m.visible=false;if(o.size)m.scale.setScalar(o.size);scene.add(m);SWIM.push({kind,m,py:-9,...o});};
for(let i=0;i<6;i++)swimmer('dolphin',dolphinG,dMat,{i,lag:i*.42+(i%2)*.2,side:[0,2.6,-2.8,5.2,-5.4,1.2][i],size:[1.3,1.38,1.25,1.3,.8,1.28][i]});
for(const k of[0,1])for(let i=0;i<4;i++)swimmer('dolphin',dolphinG,dMat,{i:20+k*10+i,boat:k,slot:i,size:1.32});
{const M=orcaG(true),F=orcaG(false);[[M,0,0,1.25],[F,1.5,8,1.08],[F,2.6,-7,1.02],[F,2.1,11,.55]].forEach(([g,lag,side,size],i)=>swimmer('orca',g,oMat,{i:50+i,lag,side,size}));}
swimmer('whale',whaleG,wMat,{i:70});
const RINGS={dolphin:{x:26250,z:-1850,rx:600,rz:470,T:320},orca:{x:26900,z:-1520,rx:660,rz:560,T:480},whale:{x:25060,z:-1720,rx:560,rz:600,T:960}};
function onRing(r,t,side){const a=t/r.T*Math.PI*2,c=Math.cos(a),s=Math.sin(a),dx=-s*r.rx,dz=c*r.rz,l=Math.hypot(dx,dz);return{x:r.x+c*r.rx-dz/l*side,z:r.z+s*r.rz+dx/l*side,dx:dx/l,dz:dz/l,v:l*2*Math.PI/r.T};}
const bump=(c,a,b)=>c>a&&c<b?Math.sin((c-a)/(b-a)*Math.PI):0;
const WILD_SEEN={dolphin:['Bottlenose dolphins',230],orca:['Orcas',520],whale:['Humpback whale',760],seal:['Grey seals',75],cow:['Highland cows',70],sheep:['Sheep',60]};
let WBOOK={};try{WBOOK=JSON.parse(localStorage.getItem('lm-wild')||'{}')||{};}catch(_){}
const _wv=new THREE.Vector3();let _look={},_wild=0;
/* in plain view, near the middle of what you're looking at, for a moment */
function sighting(kind,x,y,z,dt){if(_look[kind]===undefined)_look[kind]=0;const d=Math.hypot(x-camera.matrixWorld.elements[12],z-camera.matrixWorld.elements[14]);if(d>WILD_SEEN[kind][1]*(1+zoomF*1.2))return;_wv.set(x,y,z).project(camera);if(_wv.z>1||Math.abs(_wv.x)>.75||Math.abs(_wv.y)>.8)return;
  _look[kind]+=dt;if(_look[kind]<.5)return;_look[kind]=-60;const first=!WBOOK[kind];WBOOK[kind]=(WBOOK[kind]||0)+1;try{localStorage.setItem('lm-wild',JSON.stringify(WBOOK));}catch(_){}
  if(first&&!(typeof TWBK!=='undefined'&&TWBK[kind])){note('Wildlife book','Spotted: '+WILD_SEEN[kind][0].toLowerCase()+'. '+Object.keys(WILD_SEEN).filter(k=>WBOOK[k]).length+' of '+Object.keys(WILD_SEEN).length+' so far');}}
const wildBook=()=>Object.entries(WILD_SEEN).filter(([k])=>!TWBK[k]).map(([k,[n]])=>`<div class="row"><span>${WBOOK[k]?n:'<span class="dim">Not spotted yet</span>'}</span><b>${WBOOK[k]?WBOOK[k]+' time'+(WBOOK[k]>1?'s':''):''}</b></div>`).join('')+petBook();

function updateSea(dt,live){
  const px=bodyX(),pz=bodyZ(),on=pz>-5200&&px>22500&&px<29500;if(!on){if(_wild){_wild=0;for(const s of SWIM)s.m.visible=false;}return;}_wild=1;
  const tt=W.hour/.025;
  for(const s of SWIM){const m=s.m,k=s.kind;let x,z,dx,dz,v,y,pitch=0,roll=0,dead=false;
    if(s.boat!==undefined){ /* racing the ferry: most crossings, alongside the bow */
      const b=BOATS[s.boat],st=boatAt(b,W.hour),n=Math.floor((ferryNow(W.hour)+s.boat*FERRY_T.cycle/2)/(FERRY_T.cycle/2));if(st.open||hash2(n,s.boat+5)>.7){m.visible=false;s.py=-9;continue;}
      const e=smooth(.10,.20,st.t)*smooth(.90,.82,st.t);if(e<=.01){m.visible=false;s.py=-9;continue;}
      const dir=st.to===b.B?b.A.dir:b.B.dir,sd=s.slot%2?1:-1;x=st.x+sd*(13.5+(s.slot>1?3.4:0)+Math.sin(tt*.5+s.i)*1.1+(1-e)*70);z=st.z+dir*(23-s.slot*5+Math.sin(tt*.37+s.i*2)*4);dx=-sd*(1-e)*.0;dz=dir;v=16;}
    else{const r=RINGS[k],t=tt-(s.lag||0),q=onRing(r,t,(s.side||0)+(k==='dolphin'?Math.sin(t*.35+s.i)*1.5:0));({x,z,dx,dz,v}=q);
      /* keep clear of the boats */
      for(const b of BOATS){const ex=x-b.x,ez=Math.abs(z-b.z);if(ez<70&&Math.abs(ex)<34)x=b.x+(ex<0?-34:34)*smooth(70,40,ez)+ex*(1-smooth(70,40,ez));}}
    if(k==='dolphin'){const P0=2.5,f=(tt+s.i*.61)/P0,n=Math.floor(f),c=f-n,h=hash2(n,s.i),A=h<.30?1.7+h*4:.62,w=2*Math.PI*c;y=-.46+A*Math.sin(w);pitch=Math.atan2(A*Math.cos(w)*2*Math.PI/P0,v)*.95;if(h<.05)roll=c<.5?c*4*Math.PI:0;
      if(live&&s.py<0!==y<0&&s.py>-5&&A>1){const d=Math.hypot(x-px,z-pz);if(d<700)splashAt(x,z,y<0?1.5:.9);if(y<0&&d<130)sfxAt('dolphin',.9,x,.5,z,2.6);}}
    else if(k==='orca'){const C0=11,f=(tt+s.i*1.3)/C0,n=Math.floor(f),c=f-n,h=hash2(n,s.i),br=h<.10&&s.i!==53;if(br){const u=bump(c,.30,.52);y=-3.2+6.6*u;pitch=(c<.30?0:c<.52?lerp(1.05,-.75,(c-.30)/.22):0);roll=u*1.3;}else{const u=bump(c,.18,.62);y=-2.35+2.25*u*s.m.scale.x;pitch=c>.18&&c<.62?Math.cos((c-.18)/.44*Math.PI)*.26:0;}
      if(live){const d=Math.hypot(x-px,z-pz);if(d<1300){if(!br&&s.lc<.27&&c>=.27){blowAt(x+dx*2.3,.8,z+dz*2.3,1.9*Math.sqrt(m.scale.x));if(d<320)sfxAt('whale-blow',1.1,x,1,z,.8);ring(x,z,5,3);}if(br&&s.lc<.50&&c>=.50){splashAt(x+dx*3,z+dz*3,5);if(d<500)sfxAt('splash',1.6,x,1,z);}}}s.lc=c;}
    else{ /* the whale: three breaths, a tail-up dive, and now and then a breach */
      const C0=48,f=tt/C0,n=Math.floor(f),q=(f-n)*C0,br=hash2(n,9)<.34;y=-3.6;let blow=0;for(const a of[3,10.5,18]){const u=bump(q,a,a+5.2);if(u){y=-3.6+2.75*u;pitch=Math.cos((q-a)/5.2*Math.PI)*.13;}if(s.lq<a+1.3&&q>=a+1.3)blow=1;}
      if(q>25&&q<33){const u=(q-25)/8;y=-3.6+2.9*Math.sin(Math.min(1,u*1.6)*Math.PI)*(u<.62?1:0)-Math.max(0,u-.45)*9+Math.max(0,u-.2)*2;pitch=-smooth(.08,.62,u)*1.12;}
      if(br&&q>38.5&&q<42.2){const u=(q-38.5)/3.7;y=-6+11.4*Math.sin(u*Math.PI)**.9;pitch=lerp(1.15,-.15,smooth(.35,1,u));roll=smooth(.2,.95,u)*2.2;}
      if(live){const d=Math.hypot(x-px,z-pz);if(d<2200){if(blow){blowAt(x+dx*4.4,1.2,z+dz*4.4,5.2);ring(x,z,11,4);if(d<900)sfxAt('whale-blow',2.6,x,1,z,2);}if(br&&s.lq<41.6&&q>=41.6){for(let i=0;i<3;i++)splashAt(x+dx*(i*3-2),z+dz*(i*3-2),8);if(d<1200)sfxAt('splash',4,x,1,z);}}}s.lq=q;}
    s.py=y;m.position.set(x,y,z);m.rotation.set(pitch,Math.atan2(-dx,-dz),roll);m.visible=y>-5&&Math.hypot(x-px,z-pz)<2600;
    if(live&&m.visible&&y>(k==='whale'?-1.6:k==='orca'?-.9:-.3))sighting(k,x,Math.max(.4,y),z,k==='dolphin'?dt*.5:dt);}
}

/* ---- seals: hauled out on two of Selkie's beaches ---- */
const SEALS=[],sealMat=new THREE.MeshPhongMaterial({vertexColors:true,specular:0x222222,shininess:30});
{const I=TER.isle[0];let cx=0,cz=0;for(const p of I.P){cx+=p[0]/I.P.length;cz+=p[1]/I.P.length;}
 const shore=a=>{const dx=Math.cos(a),dz=Math.sin(a);let r=300;while(r<2200&&groundH(cx+dx*r,cz+dz*r)>.75)r+=1.5;return[cx+dx*r,cz+dz*r,dx,dz];};
 const r=mulberry(31);for(const[a0,n]of[[-Math.PI/2-.30,7],[Math.PI/2+.17,6]])for(let k=0;k<n;k++){const[x,z,dx,dz]=shore(a0+(k-n/2)*.0045+(r()-.5)*.003),back=9+r()*9,m=new THREE.Mesh(sealG,sealMat),X=x-dx*back,Z=z-dz*back;m.rotation.order='YXZ';m.scale.setScalar(k%4===3?.62:.9+r()*.25);scene.add(m);SEALS.push({m,x:X,z:Z,dx,dz,yaw:Math.atan2(-dx,-dz)+(r()-.5)*2.6,ph:r()*9,off:0,go:0,call:r()*30});}
 for(const[x,z]of[[-34,18],[31,40]]){const m=new THREE.Mesh(sealG,sealMat);m.rotation.order='YXZ';scene.add(m);const q=QUAYS[1];SEALS.push({m,x:q.x+x,z:q.z1+q.dir*z*.3,swim:true,ph:x,yaw:0,dx:0,dz:-1,off:0,go:0,call:40});}}
function updateSeals(dt,live){const px=bodyX(),pz=bodyZ(),t=FX.time.value;if(Math.hypot(px-25900,pz-300)>2600){for(const s of SEALS)s.m.visible=false;return;}
  for(const s of SEALS){const d=Math.hypot(s.x-px,s.z-pz),m=s.m;m.visible=d<700;if(!m.visible)continue;
    if(s.swim){const a=t*.10+s.ph;m.position.set(s.x+Math.cos(a)*9,-.42+Math.sin(t*1.3+s.ph)*.06-3*Math.max(0,Math.sin(t*.11+s.ph)-.82)*4,s.z+Math.sin(a)*7);m.rotation.set(.75,-a,0);if(live&&d<60)sighting('seal',m.position.x,.2,m.position.z,dt);continue;}
    /* too close and they shuffle off into the sea; they come back when it's quiet */
    if(d<(P.foot?7:15)*(1-(s.tame||0)))s.go=1;else if(s.go&&d>45&&(s.w=(s.w||0)+dt)>14){s.go=0;s.w=0;}const want=s.go?44:0,sp=(s.off<9?2.0:4)*dt;s.off+=clamp(want-s.off,-sp*.6,sp);const mv=Math.abs(want-s.off)>.05;
    const x=s.x+s.dx*s.off,z=s.z+s.dz*s.off,g=meshH(x,z)??groundH(x,z),y=Math.max(g+.2,-.30),wob=mv?Math.abs(Math.sin(t*7+s.ph))*.10:0;m.position.set(x,y+wob+(g<-.5?Math.sin(t*1.2+s.ph)*.06:0),z);
    const yaw=s.off>.1?Math.atan2(-s.dx,-s.dz)+(want<s.off?Math.PI:0):s.yaw;m.rotation.y+=Math.atan2(Math.sin(yaw-m.rotation.y),Math.cos(yaw-m.rotation.y))*Math.min(1,dt*3);m.rotation.x=(g<-.5&&!mv?.7:.05*Math.sin(t*.5+s.ph)+(mv?.10*Math.sin(t*7+s.ph):0));m.rotation.z=!mv&&Math.sin(s.ph*5)>.55?.5:0;
    if(live&&d<70)sighting('seal',x,y,z,dt);if(live&&d<120&&(s.call-=dt)<0){s.call=18+Math.random()*50;sfxAt('seal',.9,x,y+.4,z,6);}}}

/* ---- gulls: one shape, flapped by the shader. They wheel over the quays and trail after the ferries ---- */
const gullG=(()=>{const p=new GB(),W=new THREE.Color(.96,.96,.95),G=new THREE.Color(.62,.66,.70),K=new THREE.Color(.10,.10,.11);body(p,.56,[[0,.006,.006,0],[.06,.018,.016,0],[.10,.04,.042,.01],[.2,.05,.052,.01],[.4,.072,.07,0],[.7,.05,.045,0],[.9,.045,.012,0],[1,.05,.005,0]],(C,t)=>C.copy(t<.075?new THREE.Color(.95,.72,.15):W),10);
  for(const s of[-1,1])for(const[a,b,c]of[[0,.34,G],[.34,.56,G],[.56,.68,K]]){const wd=x=>lerp(.15,.03,Math.pow(x/.68,1.5)),zc=x=>-.05+.05*Math.sin(x*4.6)+x*x*.32,A=[s*a,.02,zc(a)-wd(a)],B=[s*b,.02,zc(b)-wd(b)],C=[s*b,.02,zc(b)+wd(b)],D=[s*a,.02,zc(a)+wd(a)];p.quad(A,B,C,D,c);}return p.build();})();
const gullMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,side:THREE.DoubleSide}),{key:'gull',vertMain:'{float ph=instanceMatrix[3].y*3.+float(gl_InstanceID)*2.4,ax=abs(position.x),gl=smoothstep(-.2,.5,sin(uTime*.55+ph));float f=sin(uTime*8.5+ph)*mix(.12,.62,gl)+.16;transformed.y+=ax*f-smoothstep(.3,.7,ax)*(ax-.3)*(.25+f*.7);}'});
const GULLN=26,gulls=new THREE.InstancedMesh(gullG,gullMat,GULLN);gulls.frustumCulled=false;scene.add(gulls);
const _gm=new THREE.Matrix4(),_gq=new THREE.Quaternion(),_ge=new THREE.Euler(0,0,0,'YXZ'),_gp=new THREE.Vector3(),_gs=new THREE.Vector3(1.5,1.5,1.5);
function updateGulls(){const px=bodyX(),pz=bodyZ(),t=FX.time.value,h=W.hour,on=pz>-5000&&px>23000&&px<29000&&h>5&&h<21.5;gulls.visible=on;if(!on)return;
  for(let i=0;i<GULLN;i++){let cx,cz,cy,R,w;if(i<14){const b=BOATS[i%2],e=Math.sign(b.v)||1;cx=b.x+Math.sin(i*2.1)*5;cz=b.z-e*(b.open?6:26+(i%5)*5);cy=12+(i%4)*2.2;R=7+(i%3)*4;w=.55;}else{const q=QUAYS[i%2];cx=q.x+Math.sin(i*4.7)*40;cz=q.z1-q.dir*(30+(i*37)%90);cy=10+(i%5)*3;R=13+(i%4)*8;w=.42;}
    const sg=i%3?1:-1,a=t*w*sg*(1+(i%4)*.07)+i*1.9;_gp.set(cx+Math.cos(a)*R,cy+Math.sin(t*.6+i)*1.4,cz+Math.sin(a)*R*1.3);_ge.set(0,Math.atan2(Math.sin(a)*sg,-Math.cos(a)*sg*1.3),sg*-.35);_gq.setFromEuler(_ge);_gm.compose(_gp,_gq,_gs);gulls.setMatrixAt(i,_gm);}
  gulls.instanceMatrix.needsUpdate=true;}

/* ---- pastures: a flock or a few cows in some of the grass fields ---- */
/* heads down to graze: everything in front of z1 turns about the neck (at height y0, z0) and drops, all of a piece, and the neck between z0 and z1 gives */
const grazer=(key,y0,z0,z1,a,drop,part,fx)=>worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0}),{key,...(fx||{}),vertMain:(fx?fx.first:'')+`{float ph=instanceMatrix[3].x*1.7+instanceMatrix[3].z,g=smoothstep(-.35,.35,sin(uTime*.13+ph)),k=smoothstep(${z0.toFixed(2)},${z1.toFixed(2)},position.z)*g*${part?'step(1.5,length(normal))':`step(${(y0*.62).toFixed(2)},position.y)`},t=-k*(${a.toFixed(2)}+.05*sin(uTime*2.2+ph));vec2 d=vec2(transformed.y-${y0.toFixed(2)},transformed.z-(${z0.toFixed(2)}));transformed.y=${y0.toFixed(2)}+d.x*cos(t)-d.y*sin(t)-k*${drop.toFixed(2)};transformed.z=${z0.toFixed(2)}+d.x*sin(t)+d.y*cos(t);}`});
/* a flock's wool: the fleece in flock.js in fewer layers, so a sheep looks the same from the gate as it does with your hand on it.
   aF: where on the fleece, how deep the wool is there (0: not wool), and which layer. From 50 m off the layers fold away into the bottom one */
const sheepMat=grazer('grazeS',.74,-.33,-.42,.95,.44,true,{vert:'attribute vec4 aF;varying vec4 vF;',first:`vF=aF;if(aF.z>0.){float far=smoothstep(28.,46.,distance(cameraPosition.xz,(modelMatrix*instanceMatrix[3]).xz));transformed+=normalize(normal)*aF.z*mix(aF.w,.55,far*step(aF.w,.001));if(far>=1.&&aF.w>.001)transformed=vec3(0.,.6,0.);}`,
  frag:'varying vec4 vF;',color:`if(vF.z>0.){vec2 p=vF.xy;float nr=smoothstep(.030,.004,length(fwidth(p))),big=vn(p*24.),mid=mix(.5,vn(p*62.+big*2.5),nr),fine=mix(.5,vn(p*210.+mid*4.),nr),top=.42+.42*big+.26*mid;
    if(vF.w>.01&&(vF.w>top||fine*.62+mid*.38<vF.w*.62))discard;float q=vF.w>.01?clamp(vF.w/top,0.,1.):mix(.75,.05,nr);diffuseColor.rgb*=mix(vec3(.44,.39,.31),vec3(.74,.70,.61),smoothstep(0.,.95,q))*(.80+.26*big)*(.90+.18*fine);}`}),cowMat=grazer('grazeC',1.18,-.52,-.72,.95,.42);
sheepMat.side=THREE.DoubleSide;
/* only a stand-in: flock.js puts the real shape in it */
const sheepG=(()=>{const p=new GB(),W=new THREE.Color(.86,.83,.74),K=new THREE.Color(.13,.12,.12),r=mulberry(5);const wool=(C,x,y,z)=>C.copy(W).multiplyScalar(.80+.24*vnoise(x*13+40,z*13+y*9));p.geo(new THREE.SphereGeometry(1,12,9),wool,new THREE.Matrix4().makeScale(.27,.28,.46).setPosition(0,.66,.02));for(let i=0;i<26;i++){const a=r()*6.28,z=(r()-.5)*.8,k=Math.sqrt(1-(z/.5)**2*.8);p.geo(new THREE.SphereGeometry(.10,6,4),wool,new THREE.Matrix4().setPosition(Math.cos(a)*.22*k,.66+Math.sin(a)*.22*k,z+.02));}
  const h0=p.k;for(let i=0;i<7;i++){const a=i/7,b=(i+1)/7,q=t=>[0,.70+.15*t,-.34-.20*t];p.tube(q(a),q(b),.125-.05*a,.125-.05*b,9,W.clone().multiplyScalar(.92));}
  blob(p,[0,.86,-.58],[.075,.095,.15],K,.45);blob(p,[0,.95,-.50],[.085,.06,.08],W);for(const s of[-1,1]){blob(p,[s*.11,.90,-.51],[.065,.022,.035],K,0,0,s*-.3);}const h1=p.k;for(const s of[-1,1])for(const z of[-.24,.28])p.tube([s*.13,.50,z],[s*.13,0,z],.035,.028,7,K);const G=p.build(),N=G.attributes.normal.array;for(let i=h0*3;i<h1*3;i++)N[i]*=2;return G;})();
const cowG=(()=>{const p=new GB(),R=new THREE.Color(.42,.19,.07),R2=new THREE.Color(.54,.28,.11),K=new THREE.Color(.10,.07,.06),H=new THREE.Color(.86,.80,.66),r=mulberry(9);const coat=(C,x,y,z)=>C.copy(R).lerp(R2,vnoise(x*9+20,y*5+z*7)).multiplyScalar(.82+.3*vnoise(x*26,z*26+y*6));
  p.geo(new THREE.SphereGeometry(1,22,16),coat,new THREE.Matrix4().makeScale(.40,.44,.86).setPosition(0,1.02,.12));p.geo(new THREE.SphereGeometry(1,14,10),coat,new THREE.Matrix4().makeScale(.33,.40,.38).setPosition(0,1.10,-.52));blob(p,[0,1.26,-.86],[.17,.20,.26],R2,.5);blob(p,[0,1.10,-1.06],[.105,.10,.11],new THREE.Color(.72,.52,.42),.4);
  for(let i=0;i<70;i++){const a=(r()-.5)*2.6,z=-.6+r()*1.4,x=Math.sin(a)*.40,y=1.02+Math.cos(a)*.05;p.tube([x,y-.10,z],[x*1.04,y-.45-r()*.22,z+(r()-.5)*.1],.035,.008,4,R.clone().multiplyScalar(.8+r()*.5));}for(let i=0;i<16;i++){const x=(r()-.5)*.26;p.tube([x,1.42,-.86],[x*1.2,1.14-r()*.06,-1.05+(r()-.5)*.05],.022,.006,4,R2.clone().multiplyScalar(.85+r()*.35));}
  for(const s of[-1,1]){p.tube([s*.12,1.40,-.80],[s*.36,1.42,-.82],.042,.034,8,H);p.tube([s*.36,1.42,-.82],[s*.52,1.52,-.90],.034,.024,8,H);p.tube([s*.52,1.52,-.90],[s*.58,1.70,-.95],.024,.007,8,K);blob(p,[s*.24,1.28,-.78],[.13,.05,.05],R,0,0,s*-.4);for(const z of[-.42,.62])p.tube([s*.22,.72,z],[s*.22,.0,z],.085,.062,8,R);for(const z of[-.42,.62])p.tube([s*.22,.07,z],[s*.22,0,z],.075,.08,8,K);}p.tube([0,1.22,.94],[0,.60,1.02],.03,.02,6,R);blob(p,[0,.52,1.02],[.05,.12,.05],K);return p.build();})();
const HERDS=new Map(),_grazed=new Set();
TILE_HOOKS.push({build(ti,tj){const x0=ti*TILE,z0=tj*TILE,L={sheep:[],cow:[]},seen=new Set();if(x0<WB.x0-1||x0>=WB.x1||z0<WB.z0-1)return null;
  for(let a=60;a<TILE;a+=95)for(let b=60;b<TILE;b+=80){const c=fieldCell(x0+a,z0+b),key=c.i+','+c.j;if(seen.has(key))continue;seen.add(key);if(cropAt(x0+a,z0+b)[5]!=='grass')continue;const q=ftab(c.i*5+1,c.j*7+3,2);if(q>.26)continue;
    /* the herd belongs to the tile its middle falls in */
    const u=(c.i+.5)*FW-rowOff(c.j),[mx,mz]=fieldInv(u,(c.j+.5)*FH);if(mx<x0||mx>=x0+TILE||mz<z0||mz>=z0+TILE)continue;const cow=q<.075||TER.moor.some(m=>polySD(mx,mz,m.P)>-500)&&q<.15,r=mulberry(c.i*977+c.j*131+5),n=cow?3+Math.floor(r()*4):8+Math.floor(r()*9),ox=(r()-.5)*70,oz=(r()-.5)*50;
    for(let k=0;k<n;k++){const d=Math.sqrt(r())*(cow?30:34),t=r()*6.28,x=mx+ox+Math.cos(t)*d,z=mz+oz+Math.sin(t)*d,g=groundH(x,z);if(cropAt(x,z)[5]!=='grass'||fieldW(x,z,g)<.7||nearRoad(x,z,4)||waterAt(x,z)!==null||!plotFree(x,z,2))continue;L[cow?'cow':'sheep'].push([x,g-.02,z,r()*6.28,(cow?.92:.9)+r()*.2]);}}
  if(!L.sheep.length&&!L.cow.length)return null;const g=new THREE.Group(),k=ti+','+tj;
  for(const kind in L){const l=L[kind];if(!l.length)continue;const im=new THREE.InstancedMesh(kind==='cow'?cowG:sheepG,kind==='cow'?cowMat:sheepMat,l.length);im.frustumCulled=false;im.castShadow=GFX.q>=2;l.forEach((q,i)=>{_o.position.set(q[0],q[1],q[2]);_o.rotation.set(0,q[3],0);_o.scale.setScalar(q[4]);_o.updateMatrix();im.setMatrixAt(i,_o.matrix);if(!_grazed.has(k))addCirc(q[0],q[2],kind==='cow'?.75:.4);});g.add(im);l.im=im;}
  _grazed.add(k);HERDS.set(k,L);g.addEventListener('removed',()=>HERDS.delete(k));return g;}});
let _hq=0,_moo=12;
function updateHerds(dt,live){if(!live)return;_moo-=dt;_hq+=dt;if(_hq<.25)return;const q=_hq;_hq=0;const px=bodyX(),pz=bodyZ();
  for(const L of HERDS.values())for(const k of['sheep','cow']){let b=null,bd=75;for(const a of L[k]){const d=Math.hypot(a[0]-px,a[2]-pz);if(d<bd){bd=d;b=a;}}if(k==='sheep'&&L[k].im){const G=bd<60?sheepG:sheepLo;if(L[k].im.geometry!==G)L[k].im.geometry=G;}if(!b)continue;sighting(k,b[0],b[1]+.7,b[2],q);if(k==='cow'&&_moo<0&&bd<60){_moo=14+Math.random()*25;sfxAt('cow',1.2,b[0],b[1]+1,b[2]);}}}
function updateWildlife(dt,live){updateSea(dt,live);updateSeals(dt,live);updateGulls();updateBirds(dt,live);updateHerds(dt,live);updateSpray(dt);updateAlps(dt,live);}
