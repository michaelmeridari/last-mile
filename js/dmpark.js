/* ================= Festamar: the seaside theme park in Dalmalio =================
   Everything here is in the park's own space: x east, z south, both from the middle of its flat pad, y up from the ground.
   dmW(x,z) gives the world's. The files, in the order they're fetched:
     dmpark.js    this one: what the rest is made with, the grounds, gates, stalls, planting, lamps and people
     dmrides.js   getting on and off a ride and being carried by it, the Tramontana (the coaster), the Big Orange (the wheel)
     dmfun.js     Bumper Bay (dodgems), the Gallopers (carousel), the Sardine Run (flume), the Lemon Drop (tower)
     dmghost.js   Nonna's Attic, the ghost train
     dmfair.js    the Mad Beaver (log flume), the Sirena (swinging ship)
     dmshows.js   the sideshows, prizes, the ride photograph, sound, and the last touches
   Rides go by the shared clock TT(), so everybody sees the same train in the same place. DMR (sit.js) is what the rest of the game calls. */
const DMP={X:43600,Z:-8300,W:260,D:190,Y:groundH(43600,-8300),lamps:[],lampN:-1,bulbs:[],signs:[],until:-1,price:18,left:0,near:false,rides:[],decks:[],shows:[],ticks:[],walk:[],still:[]};
const fest_DMC={cream:0xf4ead2,terra:0xc8643c,sea:0x2f6fb0,sun:0xf2b632,coral:0xe8645a,mint:0x86cbb2,rose:0xe79aa6,sky:0x8cc4dc,wood:0x8a5c36,wood2:0x6a4427,white:0xece6d8,steel:0x8d949c,dark:0x2c2f38,leaf:0x4d7a35,gold:0xd9a63c,red:0xc8352f,navy:0x23406e,plum:0x7a3f78};
const dmW=(x,z)=>[DMP.X+x,DMP.Z+z];
const dmLX=()=>bodyX()-DMP.X,dmLZ=()=>bodyZ()-DMP.Z;
/* far: what you see of it from miles off. near: everything else */
DMP.far=new THREE.Group();DMP.nr=new THREE.Group();for(const g of[DMP.far,DMP.nr]){g.position.set(DMP.X,DMP.Y,DMP.Z);g.visible=false;scene.add(g);g.updateMatrixWorld();}
/* build something here once somebody's on the way */
const dmSoon=fn=>{DMP.left++;soon({land:'dalmalio',x:DMP.X,z:DMP.Z,r:3600,must:420},fn).then(()=>DMP.left--);};

/* ================= light: one picture of the whole park from above says how much coloured light falls where ================= */
const dmLC=document.createElement('canvas');dmLC.width=520;dmLC.height=380;
const dmLT=new THREE.CanvasTexture(dmLC);dmLT.flipY=false;dmLT.generateMipmaps=false;dmLT.minFilter=THREE.LinearFilter;
const DMU={uPL:{value:dmLT},uPk:{value:new THREE.Vector3(DMP.X,DMP.Y,DMP.Z)}};
const DM_GL='uniform sampler2D uPL;uniform vec3 uPk;vec3 dmLit(vec3 p){vec2 q=(p.xz-uPk.xz)/vec2(520.,380.)+.5;vec2 e=step(vec2(0.),q)*step(q,vec2(1.));vec3 l=texture2D(uPL,q).rgb*e.x*e.y*exp(-max(0.,p.y-uPk.y-3.)*.055);return l*2.6/(1.+2.*max(l.r,max(l.g,l.b)));}\n';
/* an electric light: c red, green, blue; r how far it reaches */
const fest_dmLamp=(x,z,r,c)=>DMP.lamps.push([x,z,r,c]);
function dmPaint(){const g=dmLC.getContext('2d');g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,520,380);g.globalCompositeOperation='lighter';
  for(const[x,z,r,c]of DMP.lamps){const X=x+260,Z=z+190,q=g.createRadialGradient(X,Z,0,X,Z,r),k=a=>`rgba(${c.map(v=>Math.round(clamp(v,0,1)*255)).join()},${a})`;q.addColorStop(0,k(.72));q.addColorStop(.25,k(.46));q.addColorStop(.6,k(.15));q.addColorStop(1,k(0));g.fillStyle=q;g.fillRect(X-r,Z-r,r*2,r*2);}
  dmLT.needsUpdate=true;DMP.lampN=DMP.lamps.length;}
/* indoors at Nonna's Attic (dmghost.js) the sun doesn't reach: x0,z0,x1,z1 in the park's space */
DMU.uGh={value:new THREE.Vector4(-191.9,-8.9,-142.2,33.9)};const DM_GH='uniform vec4 uGh;float dmIn(vec3 w){vec3 p=w-uPk;return step(uGh.x,p.x)*step(p.x,uGh.z)*step(uGh.y,p.z)*step(p.z,uGh.w)*step(p.y,6.4);}\n';
const DM_EM='totalEmissiveRadiance+=diffuseColor.rgb*(dmLit(vWP)+vec3(.17,.14,.18))*max(uNight,dmIn(vWP)*.8);';
const fest_dmMake=(key,o,x)=>worldFX(new THREE.MeshPhongMaterial(Object.assign({vertexColors:true,specular:0x141414,shininess:22},o)),Object.assign({key,uniforms:DMU,frag:DM_GL+DM_GH,color:'diffuseColor.rgb*=.86*(1.-.75*dmIn(vWP));',emissive:DM_EM},x||{}));
/* each with a twin for instanced meshes (three.js works a shared one out afresh every time it changes over), which always have a colour each */
const dmPair=(...a)=>{const m=fest_dmMake(...a);m.userData.I=fest_dmMake(...a);return m;};
const fest_dmMat=dmPair('dmm',{}),dmGloss=dmPair('dmg',{specular:0x2c2c2c,shininess:60}),dmTwo=dmPair('dm2',{side:THREE.DoubleSide,specular:0});
function dmInst(geo,mat,n,par){const m=new THREE.InstancedMesh(geo,mat.userData.I||mat,n);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;(par||DMP.nr).add(m);return m;}
/* cloth and leaves that stir: the further from where they're held, the more (held in the green of a second colour: aS) */
const dmCloth=dmPair('dmc',{side:THREE.DoubleSide,specular:0},{vert:'attribute float aS;',vertMain:'{float w=sin(uTime*2.3+position.x*1.7+position.z*1.3)+.6*sin(uTime*3.7+position.x*.9-position.z*2.1);transformed+=vec3(.05,.02,.06)*w*aS;}'});
/* lit from inside: globes, tubes and the like */
const dmGlowM=worldFX(new THREE.MeshBasicMaterial({vertexColors:true}),{key:'dmglow',beam:false,color:'diffuseColor.rgb*=mix(.78,1.25,uNight);'});dmGlowM.userData.I=worldFX(new THREE.MeshBasicMaterial({vertexColors:true}),{key:'dmglow',beam:false,color:'diffuseColor.rgb*=mix(.78,1.25,uNight);'});
/* people under the same lights */
const dmPpl=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0}),{key:'dmppl',vert:PPL_VERT,vertMain:PPL_MAIN,noFlip:true,uniforms:DMU,frag:FOLK_PAINT+DM_GL+DM_GH,color:'diffuseColor.rgb=folkCol()*(1.-.75*dmIn(vWP));',emissive:'normal=normalize((viewMatrix*vec4(folkN(),0.)).xyz);'+DM_EM});

/* ================= bulbs: hundreds of little coloured lamps in one go =================
   [x,y,z,colour,size,ph]: ph -1 steady, 0 to 3.99 running along in fours, 10 and up twinkling */
const dmBulbM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{n:FX.night,t:FX.time,px:{value:600}},
  vertexShader:'attribute vec4 aC;attribute float aP;uniform float n,t,px;varying vec3 c;varying vec3 q;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_Position.z-=.0004*gl_Position.w;float d=max(.3,-v.z),on=1.;if(aP>9.5)on=.50+.50*sin(t*(1.6+fract(aP*.37)*3.)+aP*7.);else if(aP>-.5){float f=fract(t*.75-aP*.25);on=.22+.78*smoothstep(.0,.10,f)*smoothstep(.62,.45,f);}float k=mix(1.15,5.5,n),s=px*aC.a*k*2./d,m=2.2;float a=min(1.,s/m);c=aC.rgb;q=vec3(on*n,k,a*(1.-smoothstep(2200.,3300.,d)));gl_PointSize=clamp(s,m,190.);}',
  fragmentShader:'uniform float n;varying vec3 c,q;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float k=1./q.y,co=smoothstep(k*1.05,k*.75,d),h=pow(1.-d,2.6)*.62*q.x;vec3 l=c*(co*mix(.80,.35+1.1*q.x,n)+h)+vec3(1.,.95,.85)*co*q.x*.45;gl_FragColor=vec4(l*q.z,co*q.z);}'});
function dmBulbMesh(L){const n=L.length,p=new Float32Array(n*3),c=new Float32Array(n*4),h=new Float32Array(n),C=new THREE.Color();L.forEach((b,i)=>{p.set([b[0],b[1],b[2]],i*3);C.set(b[3]);c.set([C.r,C.g,C.b,b[4]||.055],i*4);h[i]=b[5]===undefined?-1:b[5];});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aC',new THREE.BufferAttribute(c,4));g.setAttribute('aP',new THREE.BufferAttribute(h,1));const m=new THREE.Points(g,dmBulbM);m.renderOrder=4;return m;}
const DMBC=[0xff5a4a,0xffc23a,0x5ad08a,0x4aa8ff,0xff8ad0],DMWARM=0xffd58a;
/* a bulb where a builder is at the moment; without one, straight into the park */
function dmBulb(g,x,y,z,col,ph,sz,L){const m=g&&g.m;if(m){const X=x*m.co+z*m.si+m.x;z=-x*m.si+z*m.co+m.z;x=X;y+=m.y;}(L||DMP.bulbs).push([x,y,z,col,sz,ph]);}
/* a row of them from a to b, sagging */
function dmRow(g,a,b,step,col,o){o=o||{};const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.round(l/step));let q=a;for(let i=0;i<=n;i++){const t=i/n,p=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-(o.sag||0)*4*t*(1-t),lerp(a[2],b[2],t)];
    if(o.wire&&i)g.tube(q,p,.012,.012,3,0x2a2a30);q=p;if(o.skip&&(i===0||i===n))continue;dmBulb(g,p[0],p[1]-(o.wire?.06:0),p[2],Array.isArray(col)?col[(i+(o.off||0))%col.length]:col,o.ph==='run'?i%4:o.ph==='tw'?10+i*1.37:-1,o.sz,o.L);}}

/* ================= signs: all painted on one big sheet ================= */
const dmSC=document.createElement('canvas');dmSC.width=dmSC.height=2048;const dmSG=dmSC.getContext('2d');dmSG.fillStyle='#f4ead2';dmSG.fillRect(0,0,2048,2048);
const dmST=new THREE.CanvasTexture(dmSC);dmST.anisotropy=4;const DMSH={x:0,y:0,h:0,p:[],n:[],u:[],i:[],k:0};
/* a flat board facing yaw (0 is -z), w by h metres, painted by draw(c,W,H); px is dots to a metre. Everything on the sheet is one mesh */
function fest_dmSign(g,x,y,z,w,h,yaw,draw,px){px=px||Math.min(110,900/w);const W=Math.round(w*px),H=Math.round(h*px),S=DMSH;if(S.x+W>2048){S.x=0;S.y+=S.h+4;S.h=0;}if(S.y+H>2048){console.warn('Festamar: the sign sheet is full');return;}
  const c=dmSG;c.save();c.beginPath();c.rect(S.x,S.y,W,H);c.clip();c.translate(S.x,S.y);draw(c,W,H);c.restore();
  const m=g&&g.m;let X=x,Z=z,A=yaw;if(m){X=x*m.co+z*m.si+m.x;Z=-x*m.si+z*m.co+m.z;y+=m.y;A+=Math.atan2(m.si,m.co);}const rx=-Math.cos(A)*w/2,rz=Math.sin(A)*w/2,nx=-Math.sin(A),nz=-Math.cos(A),u0=(S.x+.5)/2048,u1=(S.x+W-.5)/2048,v1=1-(S.y+.5)/2048,v0=1-(S.y+H-.5)/2048;
  for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){S.p.push(X+rx*s,y+t*h/2,Z+rz*s);S.n.push(nx,0,nz);S.u.push(s<0?u0:u1,t<0?v0:v1);}S.i.push(S.k,S.k+1,S.k+2,S.k,S.k+2,S.k+3);S.k+=4;S.x+=W+4;S.h=Math.max(S.h,H);}
/* signs that go with something that moves: everything painted inside fn becomes a mesh of its own */
function dmSignsOn(par,fn){const S=DMSH,o={p:S.p,n:S.n,u:S.u,i:S.i,k:S.k};Object.assign(S,{p:[],n:[],u:[],i:[],k:0});fn();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(S.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(S.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(S.u,2));g.setIndex(S.i);Object.assign(S,o);dmST.needsUpdate=true;const m=new THREE.Mesh(g,dmSignM);par.add(m);return m;}
const dmSignM=worldFX(new THREE.MeshPhongMaterial({map:dmST,specular:0,emissive:0xffffff,emissiveMap:dmST,emissiveIntensity:0}),{key:'dmsign',uniforms:DMU,frag:DM_GL,emissive:'totalEmissiveRadiance=diffuseColor.rgb*.85*uNight;'});
function dmSignMesh(){const S=DMSH,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(S.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(S.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(S.u,2));g.setIndex(S.i);dmST.needsUpdate=true;
  if(DMP.signM){DMP.nr.remove(DMP.signM);DMP.signM.geometry.dispose();}DMP.signM=new THREE.Mesh(g,dmSignM);DMP.signM.receiveShadow=true;DMP.nr.add(DMP.signM);DMP.signN=S.k;}
/* fairground lettering: fat, slanted, with an outline and a drop shadow; shrinks to fit */
function dmText(c,s,x,y,max,size,fill,line,o){o=o||{};c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const F=z=>c.font=(o.up?'':'italic ')+'900 '+z+'px Rubik, sans-serif';let z=size;F(z);const w=c.measureText(s).width;if(w>max){z=Math.floor(z*max/w);F(z);}
  if(line!==undefined){c.strokeStyle=c.fillStyle=o.shade||line;c.lineWidth=z*.22;c.strokeText(s,x+z*.05,y+z*.07);c.strokeStyle=line;c.strokeText(s,x,y);}c.fillStyle=fill;c.fillText(s,x,y);return z;}
const dmHex=c=>'#'+c.toString(16).padStart(6,'0');
/* the usual board: a ground, a rule round the edge, one big line and a smaller one */
const fest_dmBoard=(a,b,bg,fg,line)=>(c,W,H)=>{c.fillStyle=dmHex(bg);c.fillRect(0,0,W,H);c.strokeStyle=dmHex(fg);c.lineWidth=Math.max(3,H*.03);c.strokeRect(H*.05,H*.05,W-H*.1,H-H*.1);if(b){dmText(c,a,W/2,H*.38,W*.9,H*.46,dmHex(fg),dmHex(line));dmText(c,b,W/2,H*.78,W*.88,H*.17,dmHex(fg),undefined,{up:1});}else dmText(c,a,W/2,H*.53,W*.9,H*.62,dmHex(fg),dmHex(line));};

/* ================= building with it ================= */
const dmMesh=(g,mat,par)=>{const m=new THREE.Mesh(g.build?g.build():g,mat||fest_dmMat);m.castShadow=m.receiveShadow=true;(par||DMP.nr).add(m);return m;};
/* many of the same thing: list of [x,z,yaw,scale,y] */
function dmMany(geo,mat,list,par){const m=dmInst(geo,mat,list.length,par),o=new THREE.Object3D();list.forEach((q,i)=>{o.position.set(q[0],q[4]||0,q[1]);o.rotation.y=q[2]||0;o.scale.setScalar(q[3]||1);o.updateMatrix();m.setMatrixAt(i,o.matrix);});return m;}
/* solid: a box standing on the ground, and a place under cover */
const dmSolid=(x,z,hw,hd,rot,y0,y1)=>{const[a,b]=dmW(x,z);addRect(a,b,hw,hd,rot||0,DMP.Y+(y0??-3),DMP.Y+(y1??4));};
const dmPost=(x,z,r)=>{const[a,b]=dmW(x,z);addCirc(a,b,r);};
const dmCover=(x,z,hw,hd,rot)=>{const[a,b]=dmW(x,z);addRoof(a,b,hw,hd,rot||0);};
/* floors you can walk up on to: height h, or a ramp from h to h1 along x or z ('x','z') */
const dmDeck=(x0,z0,x1,z1,h,h1,ax)=>DMP.decks.push([x0,z0,x1,z1,h,h1??h,ax]);
{const d0=deckAt;deckAt=(x,z,y)=>{const u=x-DMP.X,v=z-DMP.Z;if(u>-DMP.W&&u<DMP.W&&v>-DMP.D&&v<DMP.D){let h=null;for(const d of DMP.decks)if(u>=d[0]&&u<=d[2]&&v>=d[1]&&v<=d[3]){const q=d[6]==='x'?lerp(d[4],d[5],(u-d[0])/(d[2]-d[0])):d[6]==='z'?lerp(d[4],d[5],(v-d[1])/(d[3]-d[1])):d[4];if(h===null||q>h)h=q;}if(h!==null&&(y===undefined||y>90||DMP.Y+h<y+.9))return DMP.Y+h;}return d0?d0(x,z,y):null;};}
/* a ring of n points */
const fest_dmRing=(n,r,y,a0)=>Array.from({length:n+1},(_,i)=>{const a=(a0||0)+i/n*Math.PI*2;return[Math.cos(a)*r,y,Math.sin(a)*r];});
/* spun like a pot: rows of [r,y], a colour for each band or a function (band, side) */
function dmPot(g,x,y,z,rows,n,col){for(let j=1;j<rows.length;j++){const[r0,y0]=rows[j-1],[r1,y1]=rows[j];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,P_=(r,q,h)=>[x+Math.cos(q)*r,y+h,z+Math.sin(q)*r],c=typeof col==='function'?col(j-1,i):Array.isArray(col)?col[(j-1)%col.length]:col;
    if(r0>.001&&r1>.001)g.quad(P_(r0,b,y0),P_(r0,a,y0),P_(r1,a,y1),P_(r1,b,y1),c);else if(r0>.001)g.tri(P_(r0,b,y0),P_(r0,a,y0),P_(0,0,y1),c);else g.tri(P_(0,0,y0),P_(r1,a,y1),P_(r1,b,y1),c);}}}
const dmBall=(g,x,y,z,r,col,n,sy)=>g.geo(new THREE.SphereGeometry(r,n||10,Math.round((n||10)*.7)),col,new THREE.Matrix4().makeScale(1,sy||1,1).setPosition(x,y,z));
/* a striped awning along x from x0 to x1: from the wall (y1,z1) down to the front (y0,z0), with a scalloped edge */
function dmAwning(g,x0,x1,z0,y0,z1,y1,ca,cb,n){n=n||Math.max(4,Math.round((x1-x0)/.5));const w=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+i*w,b=a+w,c=i%2?cb:ca;const f=z0<z1,Q=(p,q,r,s)=>{g.quad(p,q,r,s,c);g.quad(q,p,s,r,c);};Q(f?[b,y0,z0]:[a,y0,z0],f?[a,y0,z0]:[b,y0,z0],f?[a,y1,z1]:[b,y1,z1],f?[b,y1,z1]:[a,y1,z1]);
    const k=5;for(let j=0;j<k;j++){const t0=j/k,t1=(j+1)/k,h=t=>y0-.10-.16*Math.sin(Math.PI*t);Q([lerp(a,b,t0),h(t0),z0],[lerp(a,b,t1),h(t1),z0],[lerp(a,b,t1),y0,z0],[lerp(a,b,t0),y0,z0]);}}}

/* ================= people ================= */
const DMSUN=[0xf2e6c8,0xe8645a,0x4a90c8,0xf2b632,0x86cbb2,0xe79aa6,0xffffff,0x2f6fb0,0xc8643c,0x9a6ab0,0xf0d8a0,0x3f8a6a],DMLEG=[0xd8c8a0,0x35507a,0xf0e8d8,0x6a7a5a,0x23406e,0xb08a60,0xe8d0c0];
/* dressed for the heat: short sleeves, bare legs, no scarves */
function dmLook(r,o){const p=look(r,Object.assign({kind:pick2(r,['casual','casual','coat']),top:pick2(r,DMSUN),leg:pick2(r,DMLEG)},o||{}));p.va=variety(p);p.va.z=(p.va.z&~(128|16|64))|4|8;return p;}
const dmStaff=(r,o)=>{const p=look(r,Object.assign({kind:'staff',top:0xf4ead2,leg:fest_DMC.coral},o||{}));p.va=variety(p);return p;};
DMP.C={};for(const[k,n]of[['casual',90],['coat',60],['staff',36]]){const m=DMP.C[k]=crowd(BODY[k],dmPpl,n);m.userData.n=n;m.castShadow=true;DMP.nr.add(m);}
const _dmv=new THREE.Vector3(),_dmf=new THREE.Vector3(),_dmm=new THREE.Matrix4(),_dms=new THREE.Vector3(),_dmq=new THREE.Quaternion();
/* is a spot worth drawing somebody at? cx,cz,fx,fz: the camera, set by dmPeople */
const dmSees=(x,z)=>{const V=DMP.eye,dx=x-V[0],dz=z-V[1],d=dx*dx+dz*dz;return d<V[4]&&(d<64||dx*V[2]+dz*V[3]>.35*Math.sqrt(d));};
function dmPut(p,x,y,z,yaw,stride,pose){const m=DMP.C[p.kind];if(m.count>=m.userData.n||!dmSees(x,z))return;putPerson(m,m.count++,p,x,y,z,yaw,stride,pose);}
/* the same for somebody tipped about by a ride */
function dmPutQ(p,v,q,pose){const m=DMP.C[p.kind];if(m.count>=m.userData.n||!dmSees(v.x,v.z))return;const i=m.count++;putPerson(m,i,p,0,0,0,0,0,pose);m.setMatrixAt(i,_dmm.compose(v,q,_dms.setScalar(p.size*p.va.s)));}
/* where they stroll: loops round the paths, worked out from the clock so that everybody sees the same faces */
const DMLOOPS=[[[-3,-166],[-3,-90],[-22,-68],[-24,-42],[-8,-32],[8,-32],[24,-42],[22,-68],[3,-90],[3,-166]],
 [[-24,-55],[-60,-57],[-112,-57],[-122,-44],[-121,-12],[-119,30],[-121,80],[-112,96],[-60,97],[-24,95],[-27,56],[-14,26],[0,16],[0,-28],[-14,-34]],
 [[24,-55],[60,-53],[108,-55],[118,-44],[117,-12],[117,30],[119,80],[108,96],[60,99],[24,97],[27,56],[14,26],[2,16],[2,-28],[14,-34]],
 [[-205,95],[-100,96],[0,97],[100,96],[205,95],[205,101],[100,101],[0,102],[-100,101],[-205,101]],
 [[-114,-9],[-60,-8],[-8,-9],[-6,14],[6,14],[8,-9],[60,-8],[112,-9],[112,-12],[60,-12],[0,-13],[-60,-12],[-114,-12]]];
for(const L of DMLOOPS){let s=0;L.forEach((p,i)=>{p[2]=s;const q=L[(i+1)%L.length];s+=p[3]=Math.hypot(q[0]-p[0],q[1]-p[1]);});L.len=s;}
function dmLoopAt(L,s,o){s=((s%L.len)+L.len)%L.len;let i=0;while(i<L.length-1&&L[i+1][2]<=s)i++;const a=L[i],b=L[(i+1)%L.length],t=(s-a[2])/a[3];o[0]=lerp(a[0],b[0],t);o[1]=lerp(a[1],b[1],t);return o;}
{const r=mulberry(7101);for(let i=0;i<84;i++){const l=pick2(r,[0,0,1,1,2,2,3,4]),L=DMLOOPS[l];DMP.walk.push(Object.assign(dmLook(r),{L,s0:r()*L.len,v:(.8+r()*.5)*(r()<.5?-1:1),off:(r()-.5)*4.4,seg:14+r()*30,stop:3+r()*9,face:(r()-.5)*3,ph:r()*6.28,cone:r()<.2}));
  /* couples: the next one along keeps them company */
  if(r()<.45&&i<83){const a=DMP.walk[DMP.walk.length-1];DMP.walk.push(Object.assign({},a,dmLook(r),{off:a.off+.62,ph:a.ph+.6,cone:false}));i++;}}}
const _dma=[0,0],_dmb=[0,0],_dmc=[0,0];
/* how full the place is */
const dmBusy=()=>{const h=W.hour;return clamp(Math.min(smooth(8.5,11,h),1-smooth(23,24.5,h)+smooth(1,0,h)*.4),.10,1)*(1-W.rain*.55);};
function dmPeople(t,dt){const c=camera.getWorldPosition(_dmv),f=camera.getWorldDirection(_dmf),l=Math.hypot(f.x,f.z)||1;DMP.eye=[c.x-DMP.X,c.z-DMP.Z,f.x/l,f.z/l,GFX.q>0?150*150:95*95];for(const k in DMP.C)DMP.C[k].count=0;
  for(const p of DMP.still)if(!p.on||p.on())dmPut(p,p.x,p.y||0,p.z,p.yaw,0,p.pose||0);
  const n=Math.round(DMP.walk.length*dmBusy()),bx=dmLX(),bz=dmLZ();
  for(let i=0;i<n;i++){const w=DMP.walk[i],T=w.seg/Math.abs(w.v)+w.stop,u=t/T+w.ph,k=Math.floor(u),q=(u-k)*T,go=Math.min(q*Math.abs(w.v),w.seg),mv=q*Math.abs(w.v)<w.seg?1:0,sg=Math.sign(w.v),s=w.s0+(k*w.seg%w.L.len+go)*sg;
    dmLoopAt(w.L,s,_dma);if(!dmSees(_dma[0],_dma[1]))continue;dmLoopAt(w.L,s+1.3*sg,_dmb);dmLoopAt(w.L,s-1.3*sg,_dmc);let dx=_dmb[0]-_dmc[0],dz=_dmb[1]-_dmc[1];const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;let x=_dma[0]-dz*w.off*sg,z=_dma[1]+dx*w.off*sg;
    /* they step round you */
    const ex=x-bx,ez=z-bz,e=Math.hypot(ex,ez);if(P.foot&&e<1.1&&e>.01){x+=ex/e*(1.1-e);z+=ez/e*(1.1-e);}
    const ramp=Math.min(1,q*2,Math.max(0,(w.seg-q*Math.abs(w.v))*2)),yaw=Math.atan2(-dx,-dz)+(mv?0:w.face*Math.min(1,(q-w.seg/Math.abs(w.v))*1.5)*Math.min(1,(T-q)*1.5));w.phase=q*Math.abs(w.v)*4.1;dmPut(w,x,0,z,yaw,mv*ramp,w.cone&&!mv?1:0);}
  for(const R of DMP.rides)if(R.folk)R.folk(t);
  for(const k in DMP.C){const m=DMP.C[k];m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;for(const a of['iTop','iLeg','iHair','iMisc','iVar'])m.geometry.attributes[a].needsUpdate=true;}}

/* ================= the grounds ================= */
/* paths as fat lines: [x0,z0,x1,z1,half width]. Same ends for a round place */
const DMPATH=[[0,-190,0,-85,6.4],[0,-55,0,-55,31],[-28,-55,-122,-55,5],[28,-55,118,-55,5],[-122,-55,-120,-12,4.4],[-120,-12,-118,30,4.4],[-118,30,-122,98,4.4],[118,-55,117,-12,4.4],[117,-12,116,30,4.4],[116,30,120,98,4.4],[-120,-10,118,-10,4],[0,-28,0,14,5.6],[0,22,0,22,17],[-14,26,-27,54,4],[-27,54,-24,96,4],[14,26,27,54,4],[27,54,24,96,4],[-214,99,214,99,6.6],
 [-176,99,-176,112,5],[-122,-55,-150,-62,4],[118,-55,150,-60,4],[-118,20,-134,20,6],[116,20,132,20,4],[72,-10,72,2,4],[-72,-10,-72,4,5],[-72,12,-72,12,11],[-176,-60,-150,-62,4],[-60,-55,-60,-55,8],[60,-55,60,-55,8],[-100,-60.2,-46,-60.2,3.4],[42,-60.2,108,-60.2,3.4],[59,-65,89,-65,9],[-138.6,-3,-138.6,29,1.9],[6,-140.5,34,-140.5,3.2],[35,-140,35,-122,4.4],[-6,-140.5,-40,-140.5,3.2],[-43,-140,-43,-124,5.4],[36,-122,52,-81,3],[52,-79,106,-79,2.6]];
const dmPathD=(x,z)=>{let d=99;for(const p of DMPATH){const dx=p[2]-p[0],dz=p[3]-p[1],l=dx*dx+dz*dz,t=l?clamp(((x-p[0])*dx+(z-p[1])*dz)/l,0,1):0,q=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t)-p[4];if(q<d)d=q;}return d;};
dmSoon(function*(){const N=520,M=380,D=new Uint8Array(N*M*4);for(let j=0;j<M;j++){for(let i=0;i<N;i++){const x=i+.5-260,z=j+.5-190,k=(j*N+i)*4;D[k]=clamp(128-dmPathD(x,z)*16,0,255);D[k+1]=clamp(128-(118-z+Math.sin(x*.05)*2.4+Math.sin(x*.017+2)*3)*10,0,255);D[k+3]=255;}if(j%7===6)yield;}
  const T=new THREE.DataTexture(D,N,M,THREE.RGBAFormat);T.magFilter=T.minFilter=THREE.LinearFilter;T.needsUpdate=true;
  const g=new THREE.PlaneGeometry(506,372,46,34);g.rotateX(-Math.PI/2);const mat=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-30}),{photo:'earth',key:'dmground',uniforms:Object.assign({uZn:{value:T}},DMU),
    frag:DM_GL+DM_GH+`uniform sampler2D uZn;
    vec3 dmFloor(vec2 p,float dist){vec4 q=texture2D(uZn,p/vec2(520.,380.)+.5);float d=(.50196-q.r)*15.94,sa=(q.g-.50196)*25.5,far=smoothstep(30.,140.,dist);
      float n1=vn(p*.33),n2=vn(p*2.3),n3=vn(p*11.);
      vec3 grass=mix(vec3(.30,.43,.16),vec3(.40,.50,.20),n1);grass*=.94+.10*step(.5,fract(p.x/7.));grass*=mix(.80+.40*n3,1.,far)*(.9+.2*n2);grass=mix(grass,vec3(.56,.52,.28),smoothstep(.62,.9,vn(p*.09+7.))*.45);
      vec3 sand=vec3(.76,.68,.49)*(.92+.10*n1+mix(.12*n3-.06,0.,far));grass=mix(grass,sand,smoothstep(-.8,.8,sa+(n2-.5)*2.5));
      /* paving: slabs laid in courses, a terracotta kerb, and rings round the carousel and the wheel */
      vec2 c=p-vec2(0.,-55.);float r=length(c),r2=length(p-vec2(0.,22.));vec2 u=p/vec2(1.2,.6);u.x+=.5*mod(floor(u.y),2.);vec2 id=floor(u),f=abs(fract(u)-.5);float aa=.004+dist*.0016,j=1.-smoothstep(.5-.03-aa,.5-.012+aa,max(f.x+.012,f.y));
      vec3 pv=mix(vec3(.87,.78,.62),vec3(.80,.68,.52),h21(id))*mix(.80,1.,mix(j,.94,smoothstep(12.,45.,dist)));
      if(r<31.){float a=atan(c.y,c.x)/6.28318,bd=floor(r/3.1),cells=6.+bd*6.,w=a*cells+bd*.5;float k=mod(floor(w)+bd,3.);vec3 m=k<.5?vec3(.80,.42,.27):k<1.5?vec3(.90,.82,.66):vec3(.33,.52,.68);float ln=min(abs(fract(r/3.1)-.5),1.)*2.,e=max(ln,abs(fract(w)-.5)*2.);m*=.90+.14*vn(p*3.);pv=mix(m,vec3(.92,.86,.72),smoothstep(.93-aa,.97,e)*(1.-far));}
      else if(r2<17.){float a=atan(p.y-22.,p.x)/6.28318;pv=mix(vec3(.93,.60,.24),vec3(.97,.85,.55),step(.5,fract(a*12.)));pv=mix(pv,vec3(.94,.88,.74),smoothstep(.40-.02,.40,abs(fract(a*24.)-.5))*0.+step(15.6,r2));pv*=.92+.12*n2;}
      else if(abs(p.x)<7.&&p.y<-84.){float q=abs(p.x);pv=mix(pv,vec3(.76,.40,.26)*(.9+.2*n2),smoothstep(.04+aa,0.,abs(q-3.2)-.22));}
      pv*=.72+.10*n2;float kb=smoothstep(.42+aa,.38,abs(d+.35));pv=mix(pv,vec3(.72,.37,.24)*(.86+.2*h21(floor(p*2.))),kb*step(-.8,d));
      vec3 o=mix(pv,grass,smoothstep(-aa*2.,aa*2.,d));o*=1.-.22*smoothstep(1.1,0.,d)*step(0.,d);return o;}`,
    color:'if(dmIn(vWP)>.5)discard;diffuseColor.rgb=.84*dmFloor(vWP.xz-uPk.xz,distance(vWP,cameraPosition));',emissive:DM_EM});
  const m=new THREE.Mesh(g,mat);m.position.y=.035;m.receiveShadow=true;DMP.far.add(m);DMP.floor=m;});

/* ---- planting ---- */
const fest_DMG={};
/* a leaf blade in two halves, folded along the middle: from a, along dir, drooping */
function dmFrond(g,x,y,z,a,l,w,up,drop,col,S){const n=6,ca=Math.cos(a),sa=Math.sin(a);let p=null;for(let i=0;i<=n;i++){const t=i/n,r=l*t,h=y+up*t*l-drop*t*t*l,wd=w*Math.sin(Math.PI*Math.min(1,.12+t*.9))+.01,c=[x+ca*r,h,z+sa*r],L_=[c[0]-sa*wd,h-wd*.55,c[2]+ca*wd],R_=[c[0]+sa*wd,h-wd*.55,c[2]-ca*wd];if(p){const k=new THREE.Color(col).multiplyScalar(.8+.3*t);g.quad(p[1],p[0],c,L_,k);g.quad(p[0],p[2],R_,c,k);if(S)for(const q of[t-1/n,t-1/n,t,t,t-1/n,t-1/n,t,t])S.push(q*q*1.6);}p=[c,L_,R_];}}
dmSoon(()=>{/* a date palm */const g=new GB(),r=mulberry(31);let p=[0,-.3,0];for(let i=1;i<=9;i++){const t=i/9,q=[.5*t*t,t*7.6,.12*Math.sin(t*3)];g.tube(p,q,.26-.09*t+.03,.24-.09*t,8,i%2?0x9a7a54:0x86673f);p=q;}dmBall(g,p[0],p[1]+.1,p[2],.34,0x7a5a34,8);fest_DMG.palmT=g.build();
 const f=new GB(),S=[];for(let i=0;i<22;i++){const u=i/22;dmFrond(f,p[0],p[1]+.2,p[2],i*2.4,2.5+r()*.7,.34,1.0-u*1.25,.72+.25*r(),[0x5f8a3a,0x4d7a35,0x74994a][i%3],S);}for(let i=0;i<5;i++){const a=i*1.26;for(let k=0;k<5;k++)dmBall(f,p[0]+Math.cos(a)*(.4+k*.05),p[1]-.1-k*.13,p[2]+Math.sin(a)*(.4+k*.05),.09,0xd08a30,5);}const G=f.build();const s=new Float32Array(G.attributes.position.count);S.forEach((v,i)=>s[i]=v);G.setAttribute('aS',new THREE.BufferAttribute(s,1));fest_DMG.palmF=G;});
dmSoon(()=>{/* an umbrella pine */const g=new GB(),r=mulberry(32);g.tube([0,-.3,0],[.25,3.4,.1],.30,.22,8,0x8a5a3c);g.tube([.25,3.4,.1],[.1,6.4,0],.22,.15,8,0x8a5a3c);for(let i=0;i<7;i++){const a=i*.9;g.tube([.15,5.0+i*.14,.05],[Math.cos(a)*2.4,7.3,Math.sin(a)*2.4],.09,.05,5,0x7a4e34);}
 for(let i=0;i<26;i++){const a=i*2.4,q=3.3*Math.sqrt((i+.5)/26),x=Math.cos(a)*q,z=Math.sin(a)*q;g.geo(new THREE.IcosahedronGeometry(1,1),(C,X,Y)=>C.setRGB(.20,.33,.13).lerp(new THREE.Color(.36,.50,.20),clamp((Y-7)/1.3,0,1)*.8+r()*.12),new THREE.Matrix4().makeScale(1.15+r()*.3,.62+r()*.2,1.15+r()*.3).setPosition(x,7.7-q*q*.035+r()*.2,z));}fest_DMG.pine=g.build();});
dmSoon(()=>{/* a cypress */const g=new GB(),r=mulberry(33);g.tube([0,-.2,0],[0,1,0],.13,.12,6,0x6a4a34);const R_=[[.02,.5],[.62,.9],[.80,1.8],[.78,3.2],[.62,5],[.36,6.8],[.02,8.2]];dmPot(g,0,0,0,R_.map(([a,b])=>[a*.8,b]),9,(j,i)=>new THREE.Color(.13,.24,.11).multiplyScalar(.85+.4*r()+.04*j));fest_DMG.cyp=g.build();});
dmSoon(()=>{/* an oleander or bougainvillea bush in flower */const mk=(c1,c2,sd)=>{const g=new GB(),r=mulberry(sd);for(let i=0;i<9;i++){const a=i*2.4,q=.55*Math.sqrt(i/9);g.geo(new THREE.IcosahedronGeometry(.42+r()*.14,i%3?0:1),(C)=>C.setRGB(.24,.38,.15).multiplyScalar(.75+.5*r()),new THREE.Matrix4().setPosition(Math.cos(a)*q,.36+.34*(1-q)+r()*.1,Math.sin(a)*q));}
   for(let i=0;i<70;i++){const a=r()*6.28,e=r()*1.4,R=.86,x=Math.cos(a)*Math.cos(e)*R,y=.42+Math.sin(e)*.62,z=Math.sin(a)*Math.cos(e)*R,s=.05+.03*r();g.quad([x-s,y-s,z+s],[x+s,y-s,z-s],[x+s,y+s,z-s],[x-s,y+s,z+s],r()<.7?c1:c2);}return g.build();};fest_DMG.bush=[mk(0xe0408a,0xf28ab8,34),mk(0xf4ead2,0xe79aa6,35),mk(0xe8742e,0xf2b632,36)];});
dmSoon(()=>{/* a clump of bedding: leaves and a dozen flowers */fest_DMG.bed=[[0xf0d048,0xe8742e],[0xe0408a,0xf6f2e8],[0x7a6ad8,0xb0a0f0]].map(([a,b],k)=>{const g=new GB(),r=mulberry(40+k);for(let i=0;i<9;i++){const a=i*2.4+r(),c=Math.cos(a),s=Math.sin(a),w=.10,L=.44;g.quad([-s*w*.3,.02,c*w*.3],[s*w*.3,.02,-c*w*.3],[c*L*.6+s*w,.26,s*L*.6-c*w],[c*L*.6-s*w,.26,s*L*.6+c*w],0x4d7a35);g.tri([c*L*.6-s*w,.26,s*L*.6+c*w],[c*L*.6+s*w,.26,s*L*.6-c*w],[c*L,.20,s*L],0x6a9a42);}for(let i=0;i<13;i++){const t=i*2.4,q=.46*Math.sqrt(i/13),x=Math.cos(t)*q,z=Math.sin(t)*q,y=.30+.16*r(),s=.062,c=r()<.65?a:b;g.quad([x-s,y,z+s],[x+s,y,z+s],[x+s,y+.02,z-s],[x-s,y+.02,z-s],c);g.quad([x-s,y-.05,z],[x+s,y-.05,z],[x+s,y+.06,z],[x-s,y+.06,z],c);}return g.build();});});
dmSoon(()=>{/* a round terracotta tub with an agave, and one with geraniums */const g=new GB();dmPot(g,0,0,0,[[.34,0],[.50,.62],[.56,.62],[.56,.74],[.46,.74],[.44,.66],[0,.66]],14,[fest_DMC.terra,0xb4552f,0xb4552f,0xd07a50,0x9a4a2a,0x5a3a26]);for(let i=0;i<16;i++)dmFrond(g,0,.66,0,i*2.4,.62+.1*(i%3),.085,1.5-i*.07,.5,i%2?0x7fa08a:0x6a917c);fest_DMG.agave=g.build();
 const h=new GB(),r=mulberry(38);dmPot(h,0,0,0,[[.34,0],[.50,.62],[.56,.62],[.56,.74],[.46,.74],[.44,.66],[0,.66]],14,[fest_DMC.sea,fest_DMC.sea,0xf4ead2,fest_DMC.sea,0x23406e,0x5a3a26]);for(let i=0;i<9;i++){const a=i*2.4,q=.30*Math.sqrt(i/9);h.geo(new THREE.IcosahedronGeometry(.20,0),C=>C.setRGB(.26,.42,.17).multiplyScalar(.8+.4*r()),new THREE.Matrix4().setPosition(Math.cos(a)*q,.80,Math.sin(a)*q));}for(let i=0;i<26;i++){const a=r()*6.28,q=.46*Math.sqrt(r());h.geo(new THREE.IcosahedronGeometry(.065,0),i%5?0xe0352f:0xf28ab8,new THREE.Matrix4().setPosition(Math.cos(a)*q,.98+.12*(1-q)+r()*.06,Math.sin(a)*q));}fest_DMG.pot=h.build();});
dmSoon(()=>{/* bench, bin, lamp with three globes */const g=new GB();for(const s of[-1,1]){g.box(s*.78-.03,0,-.22,s*.78+.03,.42,.22,fest_DMC.navy,true);g.tube([s*.78,.42,.20],[s*.78,.92,.32],.025,.025,6,fest_DMC.navy);g.tube([s*.78,.62,-.20],[s*.78,.62,.22],.022,.022,6,fest_DMC.navy);g.tube([s*.78,.42,-.20],[s*.78,.62,-.20],.02,.02,6,fest_DMC.navy);}
 for(let k=0;k<4;k++)g.box(-.9,.43,-.22+k*.115,.9,.47,-.22+k*.115+.095,[fest_DMC.cream,fest_DMC.sky][k%2],true);for(let k=0;k<3;k++)g.box(-.9,.56+k*.13,.24+k*.032,.9,.665+k*.13,.27+k*.032,[fest_DMC.sky,fest_DMC.cream][k%2],true);fest_DMG.bench=g.build();
 const b=new GB();dmPot(b,0,0,0,[[.24,0],[.28,.05],[.30,.85],[.33,.88],[.33,.94],[.24,.94],[.22,.80],[0,.6]],14,(j,i)=>j===1?(i%2?fest_DMC.coral:fest_DMC.cream):j<1||j>4?fest_DMC.dark:fest_DMC.navy);fest_DMG.bin=b.build();
 const l=new GB(),q=new GB();dmPot(l,0,0,0,[[.26,0],[.26,.12],[.16,.24],[.11,.5],[.075,.9],[.06,3.4]],10,[fest_DMC.navy,fest_DMC.navy,fest_DMC.gold,fest_DMC.navy,fest_DMC.navy]);for(let k=0;k<3;k++){const a=k*2.094,X=Math.cos(a)*.5,Z=Math.sin(a)*.5;l.tube([0,3.2,0],[X*.6,3.05,Z*.6],.03,.03,6,fest_DMC.navy);l.tube([X*.6,3.05,Z*.6],[X,3.36,Z],.03,.03,6,fest_DMC.navy);l.tube([X,3.34,Z],[X,3.42,Z],.07,.09,8,fest_DMC.gold,true);dmBall(q,X,3.55,Z,.16,0xffe4b0,12);}l.tube([0,3.4,0],[0,3.8,0],.05,.04,8,fest_DMC.navy);dmBall(q,0,4.0,0,.20,0xffe4b0,12);fest_DMG.lampP=l.build();fest_DMG.lampG=q.build();});

/* a stretch of rail to keep a queue in line: points, with posts */
function dmRail(g,pts,col,solid){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/1.8));for(let k=0;k<=n;k++){if(k===n&&i<pts.length-1)continue;const x=lerp(a[0],b[0],k/n),z=lerp(a[1],b[1],k/n),y=lerp(a[2]||0,b[2]||0,k/n);g.tube([x,y,z],[x,y+1.0,z],.032,.032,7,col||fest_DMC.navy);dmBall(g,x,y+1.03,z,.055,fest_DMC.gold,7);}
    const y=a[2]||0,y2=b[2]||0;g.tube([a[0],y+.95,a[1]],[b[0],y2+.95,b[1]],.026,.026,6,col||fest_DMC.navy);g.tube([a[0],y+.5,a[1]],[b[0],y2+.5,b[1]],.018,.018,5,col||fest_DMC.navy);if(solid!==false){const m=g.m;let mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,rot=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);if(m){const X=mx*m.co+mz*m.si+m.x;mz=-mx*m.si+mz*m.co+m.z;mx=X;rot+=Math.atan2(m.si,m.co);}dmSolid(mx,mz,l/2,.05,rot,Math.min(y,y2)-1.5,Math.max(y,y2)+1.3);}}}

/* ---- stalls ---- */
DMP.stalls=[];
/* a stall w wide facing local -z: counter in front, goods, awning, sign with bulbs round it */
function dmStall(g,x,z,yaw,w,o){g.at(x,0,z,yaw);const h=w/2,D=1.6,A=o.a,B=o.b;
  g.box(-h,0,-D,h,.92,-D+.55,A);for(let i=0;i<Math.round(w/.5);i++){const u=-h+.04+i*.5;if(i%2===0)g.box(u,.08,-D-.012,Math.min(h-.04,u+.42),.84,-D,B,true);}g.box(-h-.06,.92,-D-.10,h+.06,.99,-D+.60,fest_DMC.white,true);
  g.box(-h,0,D-.12,h,2.75,D,B);for(const s of[-1,1]){g.box(s*h-(s>0?.10:0),0,-D+.55,s*h+(s>0?0:.10),2.75,D,A);g.box(s*(h-.06)-.06,.92,-D,s*(h-.06)+.06,2.75,-D+.12,fest_DMC.white);}g.box(-h,-.02,-D,h,.05,D,0xb59a78);
  /* stripes down the sides, and a painted sun on the back */for(const s of[-1,1])for(let i=0;i<5;i+=2){const z0=-D+.62+i*.5;g.box(s*h-(s>0?0:.015),.05,z0,s*h+(s>0?.015:0),2.70,z0+.46,B,true);}for(let i=0;i<Math.round(w/.5);i+=2)g.box(-h+i*.5,.05,D,-h+i*.5+.5,2.70,D+.015,A,true);g.tube([0,1.5,D],[0,1.5,D+.03],.62,.62,20,fest_DMC.sun,true);for(let i=0;i<12;i++){const a=i/12*6.283;g.tri([Math.cos(a-.11)*.68,1.5+Math.sin(a-.11)*.68,D+.025],[Math.cos(a+.11)*.68,1.5+Math.sin(a+.11)*.68,D+.025],[Math.cos(a)*.98,1.5+Math.sin(a)*.98,D+.025],fest_DMC.sun);}
  g.box(-h-.05,2.75,-D-.05,h+.05,2.88,D+.05,fest_DMC.white,true);dmAwning(g,-h-.12,h+.12,-D-1.25,2.12,-D-.02,2.74,A,B);
  /* sign board, with a curved top edge */
  const sh=.92,n=14;for(let i=0;i<n;i++){const u=i/n*2-1,v=(i+1)/n*2-1,H_=q=>2.88+sh+.32*Math.sqrt(Math.max(0,1-q*q));for(const k of[1,-1]){const zz=-D-.02+(k<0?.10:0);k>0?g.quad([v*h,2.88,zz],[u*h,2.88,zz],[u*h,H_(u),zz],[v*h,H_(v),zz],A):g.quad([u*h,2.88,zz],[v*h,2.88,zz],[v*h,H_(v),zz],[u*h,H_(u),zz],A);}g.quad([u*h,H_(u),-D+.08],[v*h,H_(v),-D+.08],[v*h,H_(v),-D-.02],[u*h,H_(u),-D-.02],B);dmBulb(g,(u+v)/2*h,H_((u+v)/2)-.10,-D-.07,i%2?0xffc23a:0xffe9c0,i%4,.05);}
  fest_dmSign(g,0,2.88+.50,-D-.045,w*.9,.74,0,fest_dmBoard(o.name,'',A,fest_DMC.white,o.line||fest_DMC.navy));for(let i=0;i<Math.round(w/.4);i++)dmBulb(g,-h+.2+i*.4,2.62,-D-.10,DMWARM,-1,.045);
  fest_dmLamp(...dmAt(g,0,-D-1.2),7,o.c||[1,.72,.40]);fest_dmLamp(...dmAt(g,0,0),4,[1,.8,.5]);
  {const[a,b]=dmAt(g,0,0);dmSolid(a,b,h+.05,D+.05,yaw);dmCover(a,b,h,D+1.2,yaw);const r=mulberry(Math.round(x*7+z));const[sx,sz]=dmAt(g,-w*.12,-.35);DMP.still.push(dmStaff(r,{x:sx,z:sz,yaw:yaw,pose:3,top:0xffffff,leg:A}));if(o.menu){const[q,t]=dmAt(g,0,-D-.7);DMP.stalls.push({x:q,z:t,w:h+.4,yaw,name:o.name,menu:o.menu,say:o.say});}}
  if(o.goods)o.goods(g,h,D);g.at(0,0,0,0);}
/* where a spot in a builder's own space is in the park */
const dmAt=(g,x,z)=>{const m=g.m;return m?[x*m.co+z*m.si+m.x,-x*m.si+z*m.co+m.z]:[x,z];};
function dmCone(g,x,y,z,k,c){c=c||[0xf6e8c0,0xf09aa8,0x7a4a2c,0xb8e0a0];g.tube([x,y,z],[x,y+.16*k,z],.012*k,.05*k,9,0xd8a058);dmBall(g,x,y+.19*k,z,.058*k,c[0],9);dmBall(g,x+.01*k,y+.27*k,z,.050*k,c[1],9);}
const DMGOODS={
  ice(g,h,D){for(let i=0;i<8;i++){const x=-h+.4+i*(2*h-.8)/7,c=[0xf6e8c0,0xf09aa8,0x7a4a2c,0xb8e0a0,0xf2b632,0x9ad0e8,0xe8e0d8,0xd05a6a][i];g.box(x-.15,.99,-D+.02,x+.15,1.03,-D+.42,0xb8bec6,true);dmBall(g,x,1.03,-D+.22,.14,c,9,.55);}
    /* a cone as tall as a child on the roof */g.tube([0,2.88,-.4],[0,4.0,-.4],.09,.07,9,fest_DMC.white);g.tube([0,2.88,-.4],[0,2.95,-.4],.26,.22,12,fest_DMC.white,true);g.tube([0,3.9,-.4],[0,5.3,-.4],.05,.46,14,0xd8a058);for(let i=0;i<6;i++){const y=4.2+i*.18;g.tube([0,y,-.4],[0,y+.02,-.4],.12+i*.052,.125+i*.052,14,0xb87f3c);}dmBall(g,0,5.5,-.4,.56,0xf6e8c0,14);dmBall(g,.05,6.15,-.38,.46,0xf09aa8,14);dmBall(g,0,6.68,-.4,.33,0xb8e0a0,12);dmBall(g,0,7.05,-.4,.10,0xd0202a,8);
    for(let i=0;i<5;i++)dmCone(g,h-.35-i*.14,.99,-D+.05,1,[[0xf6e8c0,0xf09aa8],[0x7a4a2c,0xf6e8c0]][i%2]);},
  floss(g,h,D){const C=[0xffa8d0,0xa8d8ff,0xffe08a,0xc8f0c0];for(let i=0;i<9;i++){const x=-h+.35+i*(2*h-.7)/8;g.tube([x,.99,-D+.25],[x,1.25,-D+.25],.008,.008,4,0xf4f1e6);dmBall(g,x,1.42,-D+.25,.17,C[i%4],9,1.25);}for(let i=0;i<7;i++)for(let j=0;j<2;j++)dmBall(g,-h+.5+i*(2*h-1)/6,1.5+j*.6,D-.32,.22,C[(i+j)%4],8,1.2);dmBall(g,0,4.75,-.5,.72,0xffa8d0,14,.95);dmBall(g,.45,4.95,-.5,.45,0xffb8da,12);dmBall(g,-.42,5.1,-.45,.48,0xff98c8,12);dmBall(g,.05,5.45,-.5,.42,0xffc0e0,12);g.tube([0,2.88,-.5],[0,4.3,-.5],.09,.08,9,0xf4f1e6);g.tube([0,2.88,-.5],[0,2.95,-.5],.26,.22,12,0xf4f1e6,true);},
  food(g,h,D){for(let i=0;i<4;i++){const x=-h+.6+i*(2*h-1.2)/3;g.tube([x,.99,-D+.22],[x,1.01,-D+.22],.24,.25,16,0x9aa0a8,true);if(i%2){g.tube([x,1.01,-D+.22],[x,1.03,-D+.22],.22,.21,16,0xe0a050,true);g.tube([x,1.03,-D+.22],[x,1.04,-D+.22],.19,.18,16,0xd0402a,true);for(let k=0;k<7;k++)dmBall(g,x+Math.cos(k*2.4)*.05*Math.sqrt(k),1.045,-D+.22+Math.sin(k*2.4)*.055*Math.sqrt(k),.028,k%2?0xf6f0dc:0x4d8a35,5,.4);}else for(let k=0;k<10;k++)dmBall(g,x+Math.cos(k*2.4)*.055*Math.sqrt(k),1.06+(k<4?.07:0),-D+.22+Math.sin(k*2.4)*.055*Math.sqrt(k),.055,0xd08a38,6);}
    g.box(-h+.2,0,D-.8,-h+1.4,1.5,D-.14,0xb4552f);g.box(-h+.5,.7,D-.83,-h+1.1,1.1,D-.79,0x2a1a14);g.box(-h+.55,.72,D-.84,-h+1.05,.85,D-.82,0xff8a3a);
    /* a slice of pizza on the roof */const y=4.1;g.tri([.9,y,-.62],[-.9,y+.15,-.62],[.05,y+2.1,-.62],0xf2c23a);g.tri([-.9,y+.15,-.5],[.9,y,-.5],[.05,y+2.1,-.5],0xd8a058);g.tube([.95,y-.02,-.56],[-.95,y+.13,-.56],.13,.13,8,0xc88a48,true);for(const[a,b]of[[-.3,.5],[.35,.45],[.05,1.05],[0,1.5]])g.tube([a,y+b,-.61],[a,y+b,-.66],.14,.13,10,0xc8352f,true);},
  lemon(g,h,D){for(let i=0;i<14;i++)dmBall(g,-h+.35+(i%7)*(2*h-.7)/6,1.06+(i>6?.10:0),-D+.18+(i%2)*.16,.075,0xf4d434,7,.85);for(let i=0;i<3;i++){const x=-.5+i*.5;g.tube([x,.99,-D+.42],[x,1.35,-D+.42],.10,.12,12,0xdfeef2);g.tube([x,1.0,-D+.42],[x,1.28,-D+.42],.095,.112,12,0xf6e27a,true);}g.tube([0,2.88,-.5],[0,4.1,-.5],.09,.08,9,0xf4f1e6);g.tube([0,2.88,-.5],[0,2.95,-.5],.26,.22,12,0xf4f1e6,true);dmBall(g,0,4.55,-.5,.72,0xf4d434,16,.86);g.tube([.60,4.55,-.5],[.86,4.62,-.5],.16,.05,8,0xf4d434,true);dmFrond(g,-.3,5.1,-.5,.5,.9,.24,.5,.5,0x4d7a35);dmFrond(g,-.3,5.1,-.5,2.6,.8,.22,.4,.5,0x5f8a3a);},
  hats(g,h,D){for(let i=0;i<10;i++){const x=-h+.4+(i%5)*(2*h-.8)/4,y=1.45+(i>4?.55:0),c=[0xe8d49a,0xf6f2e8,0xe8645a,0x4a90c8,0xf2b632][i%5];dmPot(g,x,y,D-.34,[[.26,0],[.14,.02],[.13,.14],[0,.17]],12,[c,fest_DMC.navy,c]);}for(let i=0;i<8;i++){const x=-h+.3+i*(2*h-.6)/7;dmBall(g,x,1.13,-D+.2,.13,[0xe8645a,0xf2b632,0x4a90c8,0x86cbb2][i%4],10);g.tube([x-.12,1.13,-D+.2],[x+.12,1.13,-D+.2],.045,.045,8,0xf6f2e8);}}};
/* eat it, wear it, or wonder why you bought it */
const dmBuy=(name,cost,line,fn)=>({label:name,sub:line,price:'£'+cost,act:()=>{if(P.cash<cost){toast('Not enough cash');return;}P.cash-=cost;ledger('Festamar: '+name.toLowerCase(),-cost);closeBoard();fn&&fn();}});
/* something to carry about in your right hand while you finish it */
function dmHold(kind){DMP.hold={k:kind,t:46};DMR.dirty=true;}

/* ---- laying it all out ---- */
dmSoon(function*(){const g=new GB(),r=mulberry(909),W=fest_DMC;
  /* the wall round it: low, cream, with a tiled coping and blue railings */
  const wall=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/8)),al=Math.abs(x1-x0)>1;dmSolid((x0+x1)/2,(z0+z1)/2,al?l/2:.25,al?.25:l/2,0,-3,6);
    for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,A=[lerp(x0,x1,a),lerp(z0,z1,a)],B=[lerp(x0,x1,b),lerp(z0,z1,b)];const X0=Math.min(A[0],B[0])-(al?0:.16),X1=Math.max(A[0],B[0])+(al?0:.16),Z0=Math.min(A[1],B[1])-(al?.16:0),Z1=Math.max(A[1],B[1])+(al?.16:0);g.box(X0,-.3,Z0,X1,.85,Z1,W.cream);g.box(X0-(al?0:.07),.85,Z0-(al?.07:0),X1+(al?0:.07),.95,Z1+(al?.07:0),W.terra,true);
      for(let k=1;k<11;k++){const t=k/11,x=lerp(A[0],B[0],t),z=lerp(A[1],B[1],t);g.box(x-.02,.95,z-.02,x+.02,1.95,z+.02,W.sea);}g.box(al?X0:A[0]-.03,1.80,al?A[1]-.03:Z0,al?X1:A[0]+.03,1.86,al?A[1]+.03:Z1,W.sea,true);
      g.cbox(A[0],1.0,A[1],.62,2.5,.62,W.cream);g.cbox(A[0],2.30,A[1],.78,.12,.78,W.terra,true);dmBall(g,A[0],2.55,A[1],.22,i%2?W.sun:W.sea,8);}};
  wall(-250,-180,-19,-180);yield;wall(19,-180,250,-180);yield;wall(-250,-180,-250,183);yield;wall(250,-180,250,183);yield;wall(-250,183,250,183);yield;dmMesh(g);yield;
  const list=(k,a)=>a;const free=(x,z,m)=>dmPathD(x,z)>m&&!DMP.keep.some(q=>Math.abs(x-q[0])<q[2]+m&&Math.abs(z-q[1])<q[3]+m);
  /* ground wanted by rides and stalls: [x,z,half,half] */
  DMP.keep=[[0,-176,20,10],[-166,12,32,26],[72,12,22,14],[-72,14,14,14],[0,50,20,14],[142,20,14,22],[188,48,24,9],[190,-12,34,6],[224,18,8,34],[214,20,3,3],[0,148,250,36],[0,-55,12,12],[-11,-127,4,44],[11,-127,4,44],[-85,-66,40,6],[85,-66,34,6],[-85,-44,40,6],[162,-66,16,12],[-176,-66,14,10],[47,-126,13,20],[78,-157,34,5],[150,-157,62,6],[196,-137,12,26],[178,-104,10,20],[120,-90,54,10],[60,-96,12,14],[-61,-128,14,17]];
  /* trees: avenues where they were meant, the rest where there's room */
  const palms=[],pines=[],cyps=[],bush=[[],[],[]],pots=[],agv=[],put=(L,x,z,s,rad)=>{L.push([x,z,r()*6.28,s||1]);if(rad)dmPost(x,z,rad);};
  for(let z=-168;z<-88;z+=16)for(const s of[-1,1])put(palms,s*17.5,z,.95+r()*.2,.28);
  for(let i=0;i<16;i++){const a=i/16*6.283+.196,x=Math.cos(a)*34.5,z=-55+Math.sin(a)*34.5;if(free(x,z,1.2))put(palms,x,z,.9+r()*.25,.28);}
  for(let x=-206;x<=206;x+=16.5)for(const s of[-1,1])if(free(x,99+s*8.4,.9))put(palms,x,99+s*8.4,.9+r()*.3,.28);
  for(let x=-240;x<=240;x+=7.5)if(Math.abs(x)>26)put(cyps,x,-172-r()*1.5,.85+r()*.4,.45);for(let z=-164;z<104;z+=8)for(const s of[-1,1])put(cyps,s*(243+r()*2),z,.85+r()*.4,.45);yield;
  for(let i=0,n=0;i<900&&n<46;i++){const x=(r()-.5)*470,z=-168+r()*270;if(!free(x,z,5)||pines.some(q=>Math.hypot(q[0]-x,q[1]-z)<13))continue;put(pines,x,z,.8+r()*.45,.42);n++;}
  for(let i=0,n=0;i<4000&&n<330;i++){if(i%600===599)yield;const x=(r()-.5)*480,z=-172+r()*278,d=dmPathD(x,z);if(!free(x,z,.9)||d>9&&r()<.86)continue;bush[Math.floor(vnoise(x/16,z/16)*2.99)].push([x,z,r()*6.28,.7+r()*.7]);n++;}yield;
  /* a hedge in flower behind the stalls */for(let x=-108;x<112;x+=1.7)if(Math.abs(x)>40&&(x<54||x>95))bush[Math.floor(vnoise(x/9,3)*2.99)].push([x,-70+r()*.8,r()*6.28,1.7+r()*.6]);for(let x=54;x<96;x+=1.7)bush[0].push([x,-75.6+r()*.6,r()*6.28,1.6+r()*.5]);
  /* borders of flowers along the paths, in runs of one kind */
  const beds=[[],[],[]];let nb=0;for(let x=-240;x<242;x+=1.05){if(++nb%14===0)yield;for(let z=-172;z<106;z+=1.05){const X=x+(r()-.5)*.5,Z=z+(r()-.5)*.5,d=dmPathD(X,Z);if(d<.75||d>2.3||vnoise(X/13+5,Z/13)<.46||!free(X,Z,.6))continue;beds[Math.floor(vnoise(X/22+40,Z/22)*2.99)].push([X,Z,r()*6.28,.85+r()*.4]);}}yield;
  for(let i=0;i<8;i++){const a=i/8*6.283+.39;pots.push([Math.cos(a)*16,-55+Math.sin(a)*16,0,1.15]);}for(const s of[-1,1]){for(const z of[-160,-100])agv.push([s*6.3,z,0,1.1]);for(let i=0;i<9;i++)(i%2?pots:agv).push([s*(24+i*22),92.9,0,1.05]);for(const z of[-40,8,60,84])pots.push([s*(z<20?115:122.5)+(s<0?-4:0),z,0,1]);}
  for(const[x,z]of[...pots,...agv])dmPost(x,z,.55);
  yield;dmMany(fest_DMG.palmT,fest_dmMat,palms);const F=dmMany(fest_DMG.palmF,dmCloth,palms);dmMany(fest_DMG.pine,fest_dmMat,pines);dmMany(fest_DMG.cyp,fest_dmMat,cyps);bush.forEach((l,i)=>dmMany(fest_DMG.bush[i],dmTwo,l));beds.forEach((l,i)=>dmMany(fest_DMG.bed[i],dmTwo,l));dmMany(fest_DMG.pot,fest_dmMat,pots);dmMany(fest_DMG.agave,dmTwo,agv);yield;
  /* benches (you can sit on them: SEATS, people.js), bins and lamps */
  const bn=[],bins=[],lam=[],bench=(x,z,a)=>{bn.push([x,z,a]);for(const o of[-.45,.45]){const[X,Z]=dmW(x+Math.cos(a)*o,z-Math.sin(a)*o);SEATS.push({x:X,y:DMP.Y+.005,z:Z,yaw:a});}dmSolid(x,z,.9,.18,a,-1,.8);};
  for(let i=0;i<8;i++){const a=i/8*6.283+.196;if(Math.abs(Math.cos(a))>.9||Math.abs(Math.sin(a))>.9)continue;bench(Math.cos(a)*28.4,-55+Math.sin(a)*28.4,Math.atan2(Math.cos(a),Math.sin(a)));}
  for(let x=-198;x<=198;x+=22)if(Math.abs(Math.abs(x)-24)>7&&Math.abs(Math.abs(x)-121)>8){bench(x+8,94,Math.PI);if(Math.abs(x+176)>9)bench(x-3,104.4,Math.PI);}
  for(const s of[-1,1]){bench(s*7.4,-88,s*Math.PI/2);bench(s*(s<0?115.6:112.6),-30,-s*Math.PI/2+Math.PI);bench(s*(s<0?115:113),64,-s*Math.PI/2+Math.PI);bench(s*15.4,14,s*Math.PI/2);}
  for(const[x,z]of[[7.4,-150],[-7.4,-116],[20,-30],[-20,-30],[-40,-49],[40,-49],[-112,-49],[108,-49],[-12,8],[12,8],[-60,93],[60,93],[-160,93],[160,93],[-113,24],[111,24]]){bins.push([x,z]);dmPost(x,z,.32);}
  const lamp=(x,z)=>{lam.push([x,z,r()*2]);dmPost(x,z,.2);fest_dmLamp(x,z,11,[1,.74,.42]);dmBulb(null,x,4.0,z,0xffd9a0,-1,.20);};
  for(let z=-164;z<-86;z+=19)for(const s of[-1,1])lamp(s*6.7,z);for(let i=0;i<8;i++){const a=i/8*6.283+.39;lamp(Math.cos(a)*30,-55+Math.sin(a)*30);}for(let x=-208;x<=208;x+=32)lamp(x,92.6);for(let x=-192;x<=192;x+=32)if(Math.abs(x+176)>8)lamp(x,105.4);
  for(const s of[-1,1]){for(const x of[50,76,102])lamp(s*x,-49.2);for(const z of[-36,-2,40,72])lamp(s*(z<20?124.2:123.8),z);for(const x of[24,50,92])lamp(s*x,-14.6);lamp(s*32,46);lamp(s*30,78);}
  dmMany(fest_DMG.bench,fest_dmMat,bn);dmMany(fest_DMG.bin,fest_dmMat,bins);dmMany(fest_DMG.lampP,fest_dmMat,lam);dmMany(fest_DMG.lampG,dmGlowM,lam);});

/* ---- the way in ---- */
DMP.bars=[];
dmSoon(function*(){const g=new GB(),W=fest_DMC,Z=-178;
  for(const s of[-1,1]){const x=s*14.5;g.at(x,0,Z,0);/* a tower: arcaded foot, shutters, a tiled dome */
    g.box(-3.4,-.4,-3.4,3.4,.7,3.4,0xd8c8a4);g.box(-3.1,.7,-3.1,3.1,8.6,3.1,s<0?W.rose:W.sun);for(const y of[4.4,8.4])g.box(-3.35,y,-3.35,3.35,y+.28,3.35,W.white,true);for(const a of[-1,1])for(const b of[-1,1])g.box(a*2.95-.3,.7,b*2.95-.3,a*2.95+.3,8.4,b*2.95+.3,W.white);
    for(let k=0;k<4;k++){const q=[[0,-1],[0,1],[-1,0],[1,0]][k],T=(u,y,d)=>q[1]?[u*-q[1]*-1,y,q[1]*(3.1+d)]:[q[0]*(3.1+d),y,u];const P4=(u0,u1,y0,y1,d,c)=>{const fl=q[1]<0||q[0]>0;const a=T(fl?u0:u1,y0,d),b=T(fl?u1:u0,y0,d),e=T(fl?u1:u0,y1,d),f=T(fl?u0:u1,y1,d);g.quad(a,b,e,f,c);};
      /* a tall arched window with shutters, up and down */for(const y of[1.3,5.3]){P4(-.62,.62,y,y+1.9,.02,0x3a4a5c);for(let i=0;i<6;i++){const a=i/6*Math.PI,b=(i+1)/6*Math.PI,m=(a+b)/2;P4(Math.min(Math.cos(a),Math.cos(b))*.62,Math.max(Math.cos(a),Math.cos(b))*.62,y+1.9,y+1.9+Math.sin(m)*.6,.02,0x3a4a5c);}for(const e of[-1,1]){P4(e*1.02-.36,e*1.02+.36,y,y+2.0,.06,W.sea);for(let j=0;j<6;j++)P4(e*1.02-.30,e*1.02+.30,y+.14+j*.31,y+.32+j*.31,.075,0x255a92);}P4(-1.0,1.0,y-.22,y-.06,.10,W.white);if(y>5)for(let j=0;j<7;j++)dmBall(g,...T(-.8+j*.27,y+.02,.22),.13,j%3?0xe0408a:0x4d7a35,6);}}
    dmPot(g,0,8.68,0,[[2.9,0],[2.9,.5],[3.05,.55],[2.85,1.5],[2.3,2.6],[1.35,3.5],[.45,3.95],[.42,4.7],[.55,4.75],[0,5.5]],20,(j,i)=>j<2?W.white:j<6?((i+j)%2?W.sea:W.mint):j<7?W.white:W.gold);g.tube([0,14.1,0],[0,16.6,0],.05,.04,6,W.white);
    for(let i=0;i<20;i++){const a=i/20*6.283;dmBulb(g,Math.cos(a)*3.0,9.25,Math.sin(a)*3.0,DMWARM,i%4,.075);}for(const a of[-1,1])for(const b of[-1,1])dmRow(g,[a*3.3,1,b*3.3],[a*3.3,8.3,b*3.3],.62,DMBC,{ph:'run',sz:.06});
    dmSolid(x,Z,3.4,3.4);fest_dmLamp(x,Z-5,13,s<0?[1,.45,.55]:[1,.75,.3]);fest_dmLamp(x,Z+5,10,[1,.7,.4]);}
  yield;g.at(0,0,Z,0);
  /* the arch: two curves with a sunburst standing on them, and the name in lights */
  const cy=6.2,R0=12.3,ell=(a,k)=>[Math.cos(a)*(R0-1.2+k*.0),cy+Math.sin(a)*(3.0+k),0];const n=30;for(let i=0;i<n;i++){const a=Math.PI*i/n,b=Math.PI*(i+1)/n;for(const[z0,z1]of[[-.5,.5]]){const p=ell(a,0),q=ell(b,0),P1=ell(a,1.1),Q1=ell(b,1.1);g.quad([p[0],p[1],z0-.0],[q[0],q[1],z0],[Q1[0],Q1[1],z0],[P1[0],P1[1],z0],i%2?W.coral:W.cream);g.quad([q[0],q[1],z1],[p[0],p[1],z1],[P1[0],P1[1],z1],[Q1[0],Q1[1],z1],i%2?W.coral:W.cream);g.quad([p[0],p[1],z1],[q[0],q[1],z1],[q[0],q[1],z0],[p[0],p[1],z0],W.white);g.quad([P1[0],P1[1],z0],[Q1[0],Q1[1],z0],[Q1[0],Q1[1],z1],[P1[0],P1[1],z1],W.gold);}
    for(const e of[-1,1])for(const k of[.12,.98]){const p=ell((a+b)/2,k);dmBulb(g,p[0],p[1],e*.56,k<.5?0xffe2a0:0xff9a4a,i%4,.075);}}
  for(let i=0;i<17;i++){const a=Math.PI*(i+.5)/17,L=i%2?3.6:5.0,p=[Math.cos(a)*3.2,10.2+Math.sin(a)*2.0],w=.30;const q=[Math.cos(a)*(3.2+L),10.2+Math.sin(a)*(2+L*.92)],nx=-Math.sin(a)*w,ny=Math.cos(a)*w;for(const e of[-1,1]){const T=[[p[0]+nx*1.9,p[1]+ny*1.9,e*.12],[p[0]-nx*1.9,p[1]-ny*1.9,e*.12],[q[0],q[1],e*.12]];e>0?g.tri(T[1],T[0],T[2],i%2?W.coral:W.sun):g.tri(T[0],T[1],T[2],i%2?W.coral:W.sun);dmRow(g,[p[0],p[1],e*.2],[q[0],q[1],e*.2],.62,i%2?0xff7a5a:0xffd050,{ph:'run',off:0,sz:.07});}}
  dmPot(g,0,10.1,0,[[0,0]],3,W.sun);for(const e of[-1,1]){const m=24;for(let i=0;i<m;i++){const a=Math.PI*i/m,b=Math.PI*(i+1)/m,p=[Math.cos(a)*3.5,10.1+Math.sin(a)*3.1,e*.2],q=[Math.cos(b)*3.5,10.1+Math.sin(b)*3.1,e*.2];e>0?g.tri([0,10.1,.2],p,q,W.sun):g.tri([0,10.1,-.2],q,p,W.sun);}
    /* the sun has a face */for(const s of[-1,1]){g.tube([s*1.15,11.45,e*.18],[s*1.15,11.45,e*.27],.25,.25,14,0x5a3018,true);g.tube([s*1.95,10.9,e*.18],[s*1.95,10.9,e*.24],.42,.42,14,0xf29a5a,true);}for(let i=0;i<9;i++){const a=Math.PI*(1.18+i*.08),b=a+Math.PI*.08;g.tube([Math.cos(a)*1.2,11.35+Math.sin(a)*.72,e*.24],[Math.cos(b)*1.2,11.35+Math.sin(b)*.72,e*.24],.08,.08,5,0x5a3018);}
    dmRow(g,[-9.6,8.0,e*.95],[9.6,8.0,e*.95],.55,DMBC,{ph:'run',sz:.07});dmRow(g,[-9.6,10.35,e*.95],[9.6,10.35,e*.95],.55,DMBC,{ph:'run',sz:.07});}
  g.box(-9.8,7.9,-.85,9.8,10.45,.85,W.navy,true);const nm=(c,Q,H)=>{c.fillStyle='#23406e';c.fillRect(0,0,Q,H);const l='FESTAMAR',C=['#ff6a5a','#ffc83a','#7ae0a8','#5ac0ff','#ff9ad0','#ffc83a','#7ae0a8','#ff6a5a'],F=H*.92;c.font='italic 900 '+F+'px Rubik, sans-serif';c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';for(let i=0;i<8;i++){const x=Q*(.085+.118*i+(i>5?.005:0)),y=H*(.54+(i%2?.03:-.02));c.lineWidth=H*.14;c.strokeStyle='#fff';c.strokeText(l[i],x,y);c.fillStyle=C[i];c.fillText(l[i],x,y);}};
  fest_dmSign(g,0,9.17,-.87,19,2.2,0,nm,52);fest_dmSign(g,0,9.17,.87,19,2.2,Math.PI,(c,Q,H)=>{c.fillStyle='#23406e';c.fillRect(0,0,Q,H);dmText(c,'COME BACK SOON',Q/2,H*.53,Q*.9,H*.7,'#ffc83a','#fff');},36);fest_dmLamp(0,Z-6,16,[1,.7,.45]);yield;
  /* booths and turnstiles */
  g.at(0,0,0,0);for(const x of[-7.2,0,7.2]){g.at(x,0,-175.5,0);const n=8,R1=1.35;for(let i=0;i<n;i++){const a=(i+.5)/n*6.283,b=(i+1.5)/n*6.283,p=[Math.cos(a)*R1,Math.sin(a)*R1],q=[Math.cos(b)*R1,Math.sin(b)*R1];g.quad([q[0],0,q[1]],[p[0],0,p[1]],[p[0],1.0,p[1]],[q[0],1.0,q[1]],i%2?W.coral:W.cream);g.quad([q[0],1.0,q[1]],[p[0],1.0,p[1]],[p[0]*1.1,1.07,p[1]*1.1],[q[0]*1.1,1.07,q[1]*1.1],W.white);g.tube([p[0],1.0,p[1]],[p[0],2.4,p[1]],.05,.05,6,W.white);dmBulb(g,p[0]*1.32,2.42,p[1]*1.32,DMWARM,i%4,.06);}
    g.tube([0,.05,0],[0,.1,0],R1*.9,R1*.9,8,0xb59a78,true);dmPot(g,0,2.36,0,[[1.85,0],[1.75,.12],[.9,.9],[.16,1.9],[0,2.1]],16,(j,i)=>i%2?W.coral:W.cream);/* and a ceiling under it */dmPot(g,0,2.34,0,[[0,.03],[1.86,.02]],16,(j,i)=>i%2?W.cream:W.white);dmBall(g,0,4.5,0,.17,W.gold,10);
    fest_dmSign(g,0,2.12,-1.62,2.1,.46,0,fest_dmBoard('TICKETS','',W.sea,W.white,W.navy),120);dmSolid(x,-175.5,1.35,1.35,0,-1,3.2);fest_dmLamp(x,-177.6,6,[1,.8,.5]);
    const r=mulberry(50+x);DMP.still.push(dmStaff(r,{x:x,z:-175.4,yaw:0,pose:4,top:0xf4ead2,leg:W.sea}));}
  g.at(0,0,0,0);
  /* the lanes: posts, and a bar that lets you by once you've a ticket */
  const px=[];for(const[a,b]of[[-11.1,-8.6],[-5.8,-1.4],[1.4,5.8],[8.6,11.1]]){const n=Math.round((b-a)/1.12);for(let i=0;i<=n;i++)px.push(lerp(a,b,i/n));px.push(null);}
  for(let i=0;i<px.length;i++){const x=px[i];if(x===null)continue;g.box(x-.09,0,-176.3,x+.09,1.02,-174.7,W.navy);g.box(x-.12,1.02,-176.35,x+.12,1.08,-174.65,W.gold,true);dmSolid(x,-175.5,.09,.8,0,-1,1.6);const y=px[i+1];if(y!=null){const c={t:1,x:DMP.X+(x+y)/2,z:DMP.Z-175.5,hw:(y-x)/2,hd:.12,co:1,si:0,y0:DMP.Y-2,y1:DMP.Y+3};addCol(c,1);DMP.bars.push({x:(x+y)/2,w:y-x,c,a:0});}}
  dmMesh(g);const b=new GB();for(let k=0;k<3;k++){const a=k/3*6.283;b.tube([0,0,0],[0,Math.cos(a)*.42,Math.sin(a)*.42],.028,.028,8,0xc8ccd2,true);}b.tube([-.12,0,0],[.12,0,0],.075,.075,10,W.gold,true);
  DMP.barM=dmMany(b.build(),dmGloss,DMP.bars.map(q=>[q.x-q.w*.32,-175.5,0,1,.78]));
  /* what it costs, by the way in */const s=new GB();for(const e of[-1,1]){s.at(e*9.4,0,-184.5,e*.32);s.box(-1.25,.5,-.05,1.25,2.6,.05,W.white,true);for(const q of[-1,1])s.tube([q*1.1,0,0],[q*1.1,.5,0],.05,.05,7,W.navy);fest_dmSign(s,0,1.55,-.06,2.4,2.0,0,(c,Q,H)=>{c.fillStyle='#23406e';c.fillRect(0,0,Q,H);c.fillStyle='#c8643c';c.fillRect(0,0,Q,H*.24);dmText(c,'WELCOME!',Q/2,H*.13,Q*.9,H*.17,'#fff');const T=['Day ticket  £18','Every ride, all day','Stalls and shows extra','Open till late'];T.forEach((t,i)=>dmText(c,t,Q/2,H*(.36+i*.155),Q*.88,H*(i?.085:.135),i?'#e8dcc0':'#ffd25a',undefined,{up:1}));});dmSolid(...dmAt(s,0,0),1.2,.1,e*.32);}
  dmMesh(s);});

/* ---- stalls, bunting and strings of lights ---- */
dmSoon(function*(){const g=new GB(),W=fest_DMC,T='Dalmalian lemon';
  const ice=()=>[dmBuy('Two scoops in a cone',4,'Pistachio and strawberry',()=>{dmHold('cone');}),dmBuy('The Vesuvius',7,'Five scoops, a flake and a sparkler. The sparkler\'s been confiscated',()=>dmHold('cone')),dmBuy(T+' ice',3,'So sour your ears move',()=>dmHold('cone'))];
  const floss=()=>[dmBuy('Candy floss',3,'Bigger than your head, lighter than your purse',()=>dmHold('floss')),dmBuy('Toffee apple',3,'Counts as fruit',()=>dmHold('apple'))];
  const food=()=>[dmBuy('Slice of pizza',4,'Folded, as is right and proper',()=>{P.warm=100;toast('Proper pizza','You\'ve got some on your chin');}),dmBuy('Bag of arancini',5,'Hot rice balls. Wait. No, really, wait',()=>{P.warm=100;toast('You didn\'t wait','Nobody ever does');}),dmBuy('Chips',3,'For the traditionalist',()=>{P.warm=Math.min(100,P.warm+50);toast('A gull has seen your chips');sfx('gull',.9);})];
  const lemon=()=>[dmBuy('Fresh lemonade',3,'Three lemons died for this',()=>toast('Cold, sharp and gone','You could have another')),dmBuy('Iced coffee',4,'Hello again, legs',()=>toast('Iced coffee','You can hear colours'))];
  dmStall(g,-11,-150,-Math.PI/2,6,{name:'GELATI GINO',a:W.rose,b:W.cream,goods:DMGOODS.ice,menu:ice,c:[1,.6,.6]});dmStall(g,11,-150,Math.PI/2,5.5,{name:'LEMONS!',a:W.sun,b:W.white,goods:DMGOODS.lemon,menu:lemon,c:[1,.85,.35]});yield;
  dmStall(g,-11,-131,-Math.PI/2,5.5,{name:'SUN HATS & BALLS',a:W.sea,b:W.cream,goods:DMGOODS.hats,menu:()=>[dmBuy('A beach ball',2,'It went over the wall straight away',()=>toast('And it\'s gone','Over the wall, first bounce')),dmBuy('A postcard',1,'The big wheel at sunset',()=>note('Festamar','You\'ve bought a postcard. You\'ll never post it, but nobody does'))],c:[.6,.8,1]});dmStall(g,11,-131,Math.PI/2,5.5,{name:'CANDY FLOSS',a:0xd86aa8,b:W.white,goods:DMGOODS.floss,menu:floss,c:[1,.5,.8]});yield;
  dmStall(g,-11,-112,-Math.PI/2,6,{name:'PIZZA & CHIPS',a:W.red,b:W.cream,goods:DMGOODS.food,menu:food,c:[1,.6,.35]});dmStall(g,11,-112,Math.PI/2,6,{name:'GELATI GINA',a:W.mint,b:W.white,goods:DMGOODS.ice,menu:ice,c:[.6,1,.75],line:0x2a6a50});
  dmStall(g,42,88.6,Math.PI,6,{name:'SEASIDE FRY',a:W.sea,b:W.white,goods:DMGOODS.food,menu:food,c:[.6,.8,1]});dmStall(g,-42,88.6,Math.PI,6,{name:'GELATI NINO',a:W.coral,b:W.cream,goods:DMGOODS.ice,menu:ice,c:[1,.6,.5]});yield;
  /* strings across the street, round the square and along the front */
  const S=(a,b,sag,o)=>dmRow(g,a,b,.75,DMBC,Object.assign({sag,wire:true,skip:true,ph:'tw',sz:.06},o||{}));for(let z=-164;z<-88;z+=19){S([-6.7,3.9,z],[6.7,3.9,z],.7);if(z+19<-86){S([-6.7,3.9,z],[6.7,3.9,z+19],.9,{off:2});S([6.7,3.9,z],[-6.7,3.9,z+19],.9,{off:3});}}
  for(let i=0;i<8;i++){const a=i/8*6.283+.39,b=a+.785,p=q=>[Math.cos(q)*30,3.9,-55+Math.sin(q)*30];S(p(a),p(b),1.0);S(p(a),[Math.cos(a)*10.5,6.0,-55+Math.sin(a)*10.5],1.0,{off:1});}yield;for(let x=-208;x<208;x+=32){const q=x+16;if(Math.abs(q+176)>8){S([x,3.9,92.6],[q,3.9,105.4],.9);if(x+32<=208)S([q,3.9,105.4],[x+32,3.9,92.6],.9);}else S([x,3.9,92.6],[x+32,3.9,92.6],1.2);}
  for(const s of[-1,1]){const L=[50,76,102];for(let i=1;i<3;i++)S([s*L[i-1],3.9,-49.2],[s*L[i],3.9,-49.2],1.1);const M=[24,50,92];for(let i=1;i<3;i++)S([s*M[i-1],3.9,-14.6],[s*M[i],3.9,-14.6],1.2);}
  dmMesh(g);yield;
  /* bunting: little flags on a line */const b=new GB(),B=[],fl=(a,c,sag)=>{const l=Math.hypot(c[0]-a[0],c[2]-a[2]),n=Math.round(l/.42),at=t=>[lerp(a[0],c[0],t),lerp(a[1],c[1],t)-sag*4*t*(1-t),lerp(a[2],c[2],t)];for(let i=0;i<n;i++){const p=at((i+.12)/n),q=at((i+.88)/n),m=at((i+.5)/n);b.tri(p,q,[m[0],m[1]-.42,m[2]],[W.coral,W.cream,W.sea,W.sun,W.mint][i%5]);B.push(0,0,1.3);}};
  for(let z=-154.5;z<-90;z+=19){fl([-9.6,3.7,z],[9.6,3.7,z],.6);}for(let i=0;i<8;i++){const a=i/8*6.283+.39,b_=a+.785,p=q=>[Math.cos(q)*30,3.3,-55+Math.sin(q)*30];fl(p(a),p(b_),.7);}for(let x=-208;x<176;x+=32)fl([x,3.4,92.6],[x+32,3.4,92.6],.8);for(let x=-160;x<176;x+=32)fl([x,3.4,105.4],[x+32,3.4,105.4],.8);
  const G=b.build();G.setAttribute('aS',new THREE.Float32BufferAttribute(B,1));const m=dmMesh(G,dmCloth);m.castShadow=false;});

/* ================= the gate, and every frame ================= */
/* a day, or for as long as you're inside, whichever's longer: DMP.got is somebody who came in with one and hasn't walked out since */
const dmTicket=()=>DMP.until>W.day*24+W.hour||!!DMP.got||NVIN.pick==='festamar';
/* ---- a map of the park, folded wrong by whoever had it before you. M opens it while you're in here ---- */
try{DMP.map=!!localStorage.getItem('lm-dmmap');}catch(_){}
const dmMapRow=()=>DMP.map?[{label:'A map of the park',sub:'You\'ve got one. {m} opens it'.replace('{m}','M'),off:true,why:'It\'s in your pocket',act(){}}]:[{label:'A map of the park',sub:'All the rides, and where the chips are. M opens it while you\'re in here',price:'£2',off:P.cash<2,why:'Not enough cash',act(){P.cash-=2;ledger('Festamar: a map',-2);DMP.map=true;try{localStorage.setItem('lm-dmmap',1);}catch(_){}sfx('ticket-print',.7);dmMapShow();}}];
function dmMapDraw(){const c=document.createElement('canvas'),k=2.4;c.width=520*k;c.height=386*k;const g=c.getContext('2d'),X=x=>(260-x)*k,Y=z=>(192-z)*k,W_=c.width,H_=c.height;g.fillStyle='#cfe0a4';g.fillRect(0,0,W_,H_);
  /* a few trees, for the look of it */const r=mulberry(5);for(let i=0;i<170;i++){const x=(r()-.5)*500,z=(r()-.5)*370;if(dmPathD(x,z)<5||DMP.rides.some(R=>Math.hypot(R.x-x,R.z-z)<R.r+7))continue;g.fillStyle=i%3?'#a9c67c':'#93b56a';g.beginPath();g.arc(X(x),Y(z),(2.4+r()*2)*k,0,7);g.fill();}
  g.lineCap='round';for(const[o,col]of[[1.1,'#c8643c'],[0,'#f3e2bc']])for(const p of DMPATH){g.strokeStyle=g.fillStyle=col;if(p[0]===p[2]&&p[1]===p[3]){g.beginPath();g.arc(X(p[0]),Y(p[1]),(p[4]+o)*k,0,7);g.fill();}else{g.lineWidth=(p[4]+o)*2*k;g.beginPath();g.moveTo(X(p[0]),Y(p[1]));g.lineTo(X(p[2]),Y(p[3]));g.stroke();}}
  /* the lines of the two that go furthest */for(const[T,col]of[[DMT.T,'#c8352f'],[DMBV.T,'#2f8fb8']]){if(!T||!T.X)continue;g.strokeStyle=col;g.lineWidth=1.9*k;g.lineJoin='round';g.beginPath();for(let i=0;i<T.N;i+=4)i?g.lineTo(X(T.X[i]),Y(T.Z[i])):g.moveTo(X(T.X[i]),Y(T.Z[i]));g.closePath();g.stroke();}
  const say=(t,x,y,s,col,al)=>{g.font=`800 ${s}px Rubik, sans-serif`;g.textAlign=al||'center';g.textBaseline='middle';const w=g.measureText(t).width/2+4;if(!al)x=clamp(x,w+4,W_-w-4);g.lineJoin='round';g.lineWidth=s*.28;g.strokeStyle='#fffaf0';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y);};
  const C=['#c8352f','#e07a1e','#7a3fa0','#c89a12','#2f6fb0','#4d8a35','#a03a78','#2f8fb8','#1f7f7c'];DMP.rides.forEach((R,i)=>{if(!R)return;const x=X(R.x),y=Y(R.z);g.fillStyle='#fffaf0';g.beginPath();g.arc(x,y,17,0,7);g.fill();g.fillStyle=C[i%9];g.beginPath();g.arc(x,y,14,0,7);g.fill();g.fillStyle='#fff';g.font='800 17px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,x,y+1);say(R.name,x,y+31,23,C[i%9]);});
  for(const s of DMP.stalls){const x=X(s.x),y=Y(s.z);g.fillStyle='#e8645a';g.fillRect(x-5,y-5,10,10);g.fillStyle='#fff';g.fillRect(x-1.7,y-5,3.4,10);}
  const seen=[];for(const s of DMP.stalls){const n=s.name.charAt(0).toUpperCase()+s.name.slice(1).toLowerCase(),x=X(s.x),y=Y(s.z)+16;if(seen.some(q=>Math.abs(q[0]-x)<110&&Math.abs(q[1]-y)<17))continue;seen.push([x,y]);say(n,x,y,14,'#6a4427');}
  say('FESTAMAR',W_-118,34,40,'#c8352f');say('The way in',X(0),H_-22,19,'#23406e');
  const pin=(x,z,n,col)=>{const a=X(clamp(x,-255,255)),b=Y(clamp(z,-190,190));g.fillStyle=col;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(a,b);g.bezierCurveTo(a-20,b-24,a-11,b-42,a,b-42);g.bezierCurveTo(a+11,b-42,a+20,b-24,a,b);g.fill();g.stroke();say(n,a,b-54,20,col);};
  for(const m of COOP.mates.values())if(m.s.foot&&Math.abs(m.fx-DMP.X)<255&&Math.abs(m.fz-DMP.Z)<190)pin(m.fx-DMP.X,m.fz-DMP.Z,m.name,'#2f6fb0');pin(dmLX(),dmLZ(),'You','#c8352f');return c;}
function dmMapShow(){const c=dmMapDraw();openMenu('Festamar, all of it',[{label:'Fold it up',sub:'It won\'t go back the way it was',act:closeBoard},{label:'The big map',sub:'The rest of Dalmalio, and everywhere else',act(){closeBoard();dmBigMap();}}]);c.style.cssText='display:block;width:100%;max-width:980px;margin:0 auto 12px;border-radius:6px;box-shadow:0 6px 24px #0008';c.setAttribute('role','img');c.setAttribute('aria-label','A map of Festamar with the rides, the stalls and where you are');$('jobs').prepend(c);}
const dmBigMap=mapKey;mapKey=function(){if(DMP.map&&P.foot&&!P.inside&&!boardOpen&&!phoneOpen&&!FM.open&&started&&!paused&&!DMR.on&&!SHF.work&&!isTyping()&&Math.abs(dmLX())<258&&dmLZ()>-186&&dmLZ()<190){dmMapShow();return;}return dmBigMap();};
function dmTickets(){const c=[...COOP.mates.values()].filter(m=>awake(m.s)&&Math.hypot(m.fx-bodyX(),m.fz-bodyZ())<250)[0],buy=(n,cost,l)=>({label:n,sub:l,price:'£'+cost,act:()=>{if(P.cash<cost){toast('Not enough cash');return;}P.cash-=cost;ledger('Festamar day ticket',-cost);DMP.until=Math.round((W.day*24+W.hour+24)*10)/10;if(cost>DMP.price)DMP.treat=[DMP.until,(DMP.treat?DMP.treat[1]:0)+1];closeBoard();sfx('ticket-print',.8);toast('Enjoy yourself!','Good for every ride, as often as you like');}});
  openMenu('Festamar tickets',[buy('Day ticket',DMP.price,'Every ride, as often as you like. Stay as long as you want'),...(c?[buy('Two day tickets',DMP.price*2-4,'One for you and one for '+c.name+'. A bit cheaper together')]:[]),...dmMapRow(),{label:'Maybe later',sub:'The wall\'s free to look at',act:closeBoard}]);}
function dmGateNear(){const x=dmLX(),z=dmLZ();return!dmTicket()&&z>-181&&z<-175.8&&Math.abs(x)<11.5;}
/* bikes wait outside. Dropped in beside a mate who's in here already, you're put down at the gate instead */
DMP.ticks.push(()=>{if(P.foot)return;const x=P.pos.x-DMP.X,z=P.pos.z-DMP.Z;if(Math.abs(x)<249&&z>-174&&z<182){P.pos.set(DMP.X+4+2*(COOP.t0%3),surfaceH(DMP.X+4,DMP.Z-187),DMP.Z-187);P.yaw=Math.PI;P.v=0;P.rev=0;toast('No bikes in the park','Leave it here and walk in');}});
DMP.ticks.push((t,dt,live)=>{const ok=dmTicket(),x=dmLX(),z=dmLZ(),M=DMP.barM;if(!M)return;let ch=false;
  DMP.bars.forEach((b,i)=>{const near=P.foot&&Math.abs(x-b.x)<b.w*.5&&Math.abs(z+175.5)<1.0;b.c.y0=P.foot&&(ok||z>-175.4)?1e9:DMP.Y-2;if(near&&ok&&!b.go){b.go=true;b.v=2.094;sfx('ticket-clip',.5,.4);}if(!near)b.go=false;if(b.v>0){const d=Math.min(b.v,dt*4.2);b.v-=d;b.a+=d;ch=true;_dmm.makeRotationX(b.a);_dmm.setPosition(b.x-b.w*.32,.78,-175.5);M.setMatrixAt(i,_dmm);}});if(ch)M.instanceMatrix.needsUpdate=true;});
/* what you're near, for the line at the bottom and the E key: [what it says, what it does] */
function dmSpot(){const x=dmLX(),z=dmLZ();if(!P.foot||Math.abs(x)>DMP.W||Math.abs(z)>DMP.D+6)return null;if(dmGateNear())return['E: Buy a ticket',dmTickets];if(!DMP.map&&z>-181&&z<-175.8&&Math.abs(x)<11.5)return['E: Buy a map of the park',dmTickets];
  for(const s of DMP.stalls){const dx=x-s.x,dz=z-s.z,c=Math.cos(s.yaw),q=Math.sin(s.yaw);if(Math.abs(dx*c-dz*q)<s.w&&Math.abs(dx*q+dz*c)<1.5)return['E: '+(s.verb||'See what they\'ve got'),()=>s.use?s.use():openMenu(s.name.charAt(0)+s.name.slice(1).toLowerCase().replace(/^(Gelati|Bar) ./,q=>q.slice(0,-1)+q.slice(-1).toUpperCase()),[...s.menu(),{label:'Just looking',sub:'They don\'t mind',act:closeBoard}])];}
  return null;}
