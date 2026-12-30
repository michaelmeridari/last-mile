/* ---------- the Marmot Line: a steam express between Larch Cross and Varnholt ----------
   Two trains share the line. Where they are depends only on the shared clock (rail.js), so everybody sees the same train
   in the same place, and they pass each other half way, up on the viaduct. An engine at each end, so nobody has to turn
   round. This file: the model, running it, and riding on it.
   Aboard, you and your bike are kept in the train's own space (x to the right, z towards Larch Cross, measured from the
   middle of the train) and set down in the world again each frame, so no speed or hiccup can leave you behind.
   TRN   the trains: {t (their clock), L:[{k,s,v,st,left,dir,leg,x,z,cars:[{x,y,z,yaw,pitch,roll,g}],door}]}
   TRV   you: {on:{foot,bike} which train or -1, loc, leg, plat, pass (the gate's open for you), strap} */
const TRN={t:0,set:false,L:[],anim:0},TRV={on:{foot:-1,bike:-1},loc:{foot:[0,0],bike:[0,0]},w:{foot:[0,0],bike:[0,0]},leg:0,plat:{foot:-1,bike:-1},pass:null,strap:-1,clip:-1,said:{},out:0};
const trainOn=who=>TRV.on[who]>=0;
/* are you (walking, sitting or on the bike) aboard train k? */
const riding=k=>P.foot?TRV.on.foot===k:TRV.on.bike===k,aboardTrain=()=>{const k=P.foot?TRV.on.foot:TRV.on.bike;return k>=0?TRN.L[k]:null;};
const CARS=[{t:'loco',z:-42,l:13,b:3.4},{t:'van',z:-28.5,l:14,b:4.6},{t:'coach',z:-12,l:19,b:6.5,n:0},{t:'buffet',z:7,l:19,b:6.5,n:1},{t:'coach',z:26,l:19,b:6.5,n:2},{t:'loco',z:42,l:13,b:3.4,flip:true}];
const FL=CAR_FLOOR,VAN_Z=-28.5,ENGINES=['MARMOT','EDELWEISS','CHAMOIS','GENTIAN','PELICAN','LEMON','GECKO','SARDINE'];
/* bays of seats: eight to a coach, five in the buffet car. Two seats on the platform side of the aisle, one on the other */
const BAY=1.88,bayZ=i=>-6.58+i*BAY,bays=c=>c.t==='buffet'?5:8;
const TSEATS=[];for(const c of CARS)if(c.n!==undefined)for(let i=0;i<bays(c);i++)for(const f of[1,-1])for(const x of[1.07,-1.02])TSEATS.push({x,z:c.z+bayZ(i)+f*.60,yaw:f>0?0:Math.PI,c});
/* solid things inside: [x0,x1,z0,z1] in the train's space */
const TSOLID=[];{const add=(c,...r)=>TSOLID.push([r[0],r[1],c.z+r[2],c.z+r[3]]);
  for(const c of CARS){if(c.n!==undefined){for(const e of[-1,1]){add(c,-1.4,-.44,e*9.5-.5,e*9.5+.5);add(c,.44,1.4,e*9.5-.5,e*9.5+.5);add(c,-1.4,-.66,e*7.6-.05,e*7.6+.05);add(c,.36,1.4,e*7.6-.05,e*7.6+.05);}
      const z1=bayZ(bays(c)-1)+.94;add(c,.37,1.4,-7.55,z1);add(c,-1.4,-.70,-7.55,z1);if(c.t==='buffet'){add(c,.22,1.4,2.1,7.6);add(c,-1.4,-1.08,2.5,7.3);}}
    if(c.t==='van'){add(c,-1.4,-.44,6.55,7.4);add(c,.44,1.4,6.55,7.4);add(c,.62,1.4,-6.6,-3.6);add(c,.72,1.4,2.7,6.1);}}}
const BSLOT=[[-.80,VAN_Z-2.9],[-.80,VAN_Z+2.9],[-.80,VAN_Z-5.3],[-.80,VAN_Z+5.3]];
const TDOORS=[];for(const c of CARS)if(c.n!==undefined)for(const e of[-1,1])TDOORS.push({c,z:c.z+e*8.3,hw:.46});TDOORS.push({c:CARS[1],z:VAN_Z,hw:1.3,van:true});

/* ================= the model ================= */
const TCOL={mar:0x7a1f2e,cream:0xf3e7c8,yel:0xf0bf3a,dark:0x22252a,roof:0x6d7176,wood:0x8f5d36,wood2:0x6a4427,plush:[0xa03540,0x2f6152,0xa03540],brass:0xcfa64c,steel:0x9aa0a6};
/* inside the tunnel: worked out for every pixel from the two mouths, so the dark sweeps down the carriage as you go in */
const TUNU={uTA:{value:new THREE.Vector4(0,0,0,1)},uTB:{value:new THREE.Vector4(0,0,0,1)}};
if(RAIL.tunnels[0]){const[a,b]=RAIL.tunnels[0],p=railP(a),q=railP(b);TUNU.uTA.value.set(p.x,p.z,p.tx,p.tz);TUNU.uTB.value.set(q.x,q.z,-q.tx,-q.tz);}
const TUN_GL='uniform vec4 uTA,uTB;float tunl(){return smoothstep(-1.,9.,dot(vWP.xz-uTA.xy,uTA.zw))*smoothstep(-1.,9.,dot(vWP.xz-uTB.xy,uTB.zw));}\n';
const trainPaint=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x3a3a3a,shininess:46}),{key:'trainp',uniforms:{...TUNU,...SHINE.u},frag:TUN_GL+SHINE_GL,color:'diffuseColor.rgb*=1.-.72*tunl();',emissive:'{vec3 sV=normalize(vViewPosition);totalEmissiveRadiance+=shEnv(shR(sV,normal),1.4)*(.030+.42*shF(sV,normal))*(1.-.95*tunl());}'});
/* the same paint on the line to Portamare, where the red is blue */
const trainPaint2=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x3a3a3a,shininess:46}),{key:'trainp2',color:'{vec3 c=diffuseColor.rgb;if(c.r>c.g*2.4&&c.r>c.b*1.5&&c.r<.5)diffuseColor.rgb=vec3(c.g*.8,c.r*.62,c.r*1.12);}',uniforms:SHINE.u,frag:SHINE_GL,emissive:'{vec3 sV=normalize(vViewPosition);totalEmissiveRadiance+=shEnv(shR(sV,normal),1.4)*(.030+.42*shF(sV,normal));}'});
const trainInMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x101010}),{photo:'auto',photoL:1,key:'traini',beam:false,uniforms:TUNU,frag:TUN_GL,color:'float tl_=tunl(),lm_=max(tl_,uNight);vec3 base_=diffuseColor.rgb;diffuseColor.rgb*=.66*(1.-.74*tl_);',emissive:'totalEmissiveRadiance+=base_*(.20*(1.-lm_)+.60*lm_)*vec3(1.,.87,.66);'});
const trainLampMat=worldFX(new THREE.MeshBasicMaterial({color:0xffffff}),{key:'trainl',beam:false,uniforms:TUNU,frag:TUN_GL});
trainLampMat.onBeforeCompile=(f=>sh=>{f(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(vec3(.80,.74,.60),vec3(1.,.90,.66),max(tunl(),uNight));');})(trainLampMat.onBeforeCompile);
const trainGlass=()=>new THREE.MeshPhongMaterial({color:0x6a8494,specular:0x99b2c0,shininess:90,emissive:0xffc878,emissiveIntensity:0,transparent:true,opacity:.2,depthWrite:false});
/* a carriage: walls with real window openings, panelled inside. segs: along one side, [z0,z1,kind] */
function carShell(o,p,c,segs){const X=1.42,I=1.35,Y0=.82,Y1=3.18,SI=1.92,HD=2.96,L=c.l/2-.42,{mar,cream,yel,dark,wood,wood2}=TCOL;
  const Q=(s,x,z0,z1,y0,y1,col,out,q)=>{(s>0)===out?q.quad([s*x,y0,z1],[s*x,y0,z0],[s*x,y1,z0],[s*x,y1,z1],col):q.quad([s*x,y0,z0],[s*x,y0,z1],[s*x,y1,z1],[s*x,y1,z0],col);};
  for(const s of[-1,1])for(const[z0,z1,k]of segs(s)){
    if(k==='gap'){/* a doorway: its leaf is a part of its own, and this is what's over it */Q(s,X,z0,z1,3.055,Y1,mar,true,o);p.box(Math.min(s*I,s*(X-.002)),3.055,z0,Math.max(s*I,s*(X-.002)),Y1,z1,segs(s).some(q=>q[2]==='van')?0xa67c50:0xead9b4,true);continue;}
    const lo=k==='win'?SI:Y1,band=(y0,y1)=>{const cuts=[Y0,1.78,1.86,1.94,3.04,Y1];for(let i=1;i<cuts.length;i++){const a=Math.max(y0,cuts[i-1]),b=Math.min(y1,cuts[i]);if(b>a)Q(s,X,z0,z1,a,b,[mar,yel,mar,cream,mar][i-1],true,o);}};
    band(Y0,lo);if(k==='win')band(HD,Y1);const inn=(y0,y1)=>{for(const[a,b,col]of[[FL,FL+.86,wood],[FL+.86,FL+.92,wood2],[FL+.92,Y1,k==='van'?0xb98f62:0xead9b4]]){const u=Math.max(a,y0),v=Math.min(b,y1);if(v>u)Q(s,I,z0,z1,u,v,k==='van'?(col===wood2?0x7d5c3c:0xa67c50):col,false,p);}};
    inn(FL,lo);if(k==='win')inn(HD,Y1);
    if(k==='win'){/* the reveal, and a slim brass-coloured frame outside */
      const f=(a,b)=>{const[x0,x1]=[s*(I-.012),s*(X+.012)];p.box(Math.min(x0,x1),a[1],a[0],Math.max(x0,x1),b[1],b[0],wood2,true);};f([z0,SI],[z0+.05,HD]);f([z1-.05,SI],[z1,HD]);f([z0,SI-.03],[z1,SI+.02]);f([z0,HD-.03],[z1,HD+.02]);f([z0,2.62],[z1,2.655]);}}
  /* roof, inside and out */
  const N=10,arc=(r,h,y,i)=>{const a=Math.PI*(1-i/N);return[Math.cos(a)*r,y+Math.sin(a)*h];};for(let i=0;i<N;i++){const a=arc(X+.05,.60,Y1-.02,i),b=arc(X+.05,.60,Y1-.02,i+1);o.quad([a[0],a[1],L],[b[0],b[1],L],[b[0],b[1],-L],[a[0],a[1],-L],TCOL.roof);const d=arc(I,.40,Y1-.02,i),e=arc(I,.40,Y1-.02,i+1);p.quad([d[0],d[1],-L],[e[0],e[1],-L],[e[0],e[1],L],[d[0],d[1],L],0xf3ead2);
    /* and the end walls carried up to it, or you'd see the sky over the top of them */
    for(const e2 of[-1,1]){const y=Y1,z=e2*(L-.07),A=[d[0],Math.max(y+.003,d[1]),z],B=[e[0],Math.max(y+.003,e[1]),z],C=[e[0],y,z],D=[d[0],y,z],col=c.t==='van'?0xa67c50:0xead9b4;e2>0?p.quad(C,D,A,B,col):p.quad(D,C,B,A,col);}
    for(const e2 of[-1,1]){const y=Y1,z=e2*L,A=[a[0],Math.max(y+.003,a[1]),z],B=[b[0],Math.max(y+.003,b[1]),z],C=[b[0],y,z],D=[a[0],y,z];e2>0?o.quad(D,C,B,A,mar):o.quad(C,D,A,B,mar);}}
  for(const z of[-L*.66,-L*.22,L*.22,L*.66]){o.cbox(0,3.83,z,.44,.2,.7,TCOL.roof);}
  /* ends, with a way through to the next carriage */
  for(const e of[-1,1]){const open=!(c.t==='van'&&e<0||c.n===2&&e>0),z=e*L,w=(x0,x1,y0,y1,q,zz,col,out)=>(e>0)===out?q.quad([x0,y0,zz],[x1,y0,zz],[x1,y1,zz],[x0,y1,zz],col):q.quad([x1,y0,zz],[x0,y0,zz],[x0,y1,zz],[x1,y1,zz],col),zi=e*(L-.07);
    for(const[x0,x1,y0]of open?[[-X,-.46,Y0],[.46,X,Y0],[-.46,.46,FL+2.02]]:[[-X,X,Y0]]){w(x0,x1,y0,Y1,o,z,mar,true);w(Math.max(x0,-I),Math.min(x1,I),Math.max(FL,y0),Y1,p,zi,open?wood:c.t==='van'?0xa67c50:0xead9b4,false);}
    if(open){for(const s of[-1,1]){o.box(Math.min(s*.46,s*.60),FL-.12,Math.min(z,z+e*.40),Math.max(s*.46,s*.60),FL+2.12,Math.max(z,z+e*.40),dark);p.box(Math.min(s*.44,s*.462),FL,Math.min(zi,z+e*.42),Math.max(s*.44,s*.462),FL+2.03,Math.max(zi,z+e*.42),0x3a332f);}
      o.box(-.6,FL+2.02,Math.min(z,z+e*.40),.6,FL+2.14,Math.max(z,z+e*.40),dark,true);p.box(-.46,FL-.04,Math.min(zi,z+e*.42),.46,FL+.006,Math.max(zi,z+e*.42),0x55595e,true);p.quad(...(e>0?[[-.46,FL+2.008,zi],[.46,FL+2.008,zi],[.46,FL+2.008,z+.42],[-.46,FL+2.008,z+.42]]:[[-.46,FL+2.008,z-.42],[.46,FL+2.008,z-.42],[.46,FL+2.008,zi],[-.46,FL+2.008,zi]]),0x3a332f);}
    /* buffers and hoses */
    for(const s of[-1,1]){o.tube([s*.62,.98,z],[s*.62,.98,z+e*.30],.07,.07,7,dark);o.tube([s*.62,.98,z+e*.30],[s*.62,.98,z+e*.36],.18,.18,10,dark,true);}}
  /* underneath */
  o.box(-X+.02,.70,-L,X-.02,.84,L,dark,true);for(const s of[-1,1]){o.tube([s*1.1,.72,-L*.55],[s*1.1,.36,-1.4],.03,.03,5,dark);o.tube([s*1.1,.36,-1.4],[s*1.1,.36,1.4],.03,.03,5,dark);o.tube([s*1.1,.36,1.4],[s*1.1,.72,L*.55],.03,.03,5,dark);}o.box(-.9,.38,-1.3,-.2,.72,.4,0x2c3036,true);o.box(.3,.34,-.8,.95,.72,1.1,0x2c3036,true);
  for(const e of[-1,1]){const z=e*c.b;for(const s of[-1,1]){o.box(s*1.0-.06,.36,z-1.55,s*1.0+.06,.66,z+1.55,0x2c3036,true);for(const a of[-1,1]){o.tube([s*.66,.46,z+a*1.05],[s*.80,.46,z+a*1.05],.46,.46,16,0x3b3f45,true);o.tube([s*.80,.46,z+a*1.05],[s*.66,.46,z+a*1.05],.46,.46,16,0x3b3f45,true);o.cbox(s*1.05,.46,z+a*1.05,.14,.26,.26,0x1a1d21,true);}for(let k=0;k<3;k++)o.cbox(s*1.08,.44+k*.08,z,.1,.05,.8-k*.18,0x1a1d21,true);}o.box(-1.0,.44,z-.2,1.0,.6,z+.2,0x2c3036,true);}
  p.box(-I,FL-.03,-L,I,FL,L,c.t==='van'?0x7d6244:0x5a2a2e);}
const coachLeaf=(()=>{const g=new GB(),W=.47,{mar,cream,yel,wood,wood2}=TCOL;for(const[y0,y1,c]of[[.86,1.78,mar],[1.78,1.86,yel],[1.86,1.94,mar]])g.box(0,y0,-W,.05,y1,W,c,true);for(const e of[-1,1])g.box(0,1.94,e>0?W-.12:-W,.05,3.06,e>0?W:-W+.12,cream,true);g.box(0,1.94,-W,.05,2.02,W,cream,true);g.box(0,2.86,-W,.05,3.06,W,cream,true);g.box(.05,1.66,W-.2,.09,1.72,W-.06,TCOL.brass,true);g.box(-.02,FL,-W,0,1.94,W,wood,true);g.box(-.02,2.86,-W,0,3.06,W,wood2,true);return g.build();})();
const vanLeaf=(()=>{const g=new GB(),W=.66,{mar,cream,yel}=TCOL;for(const[y0,y1,c]of[[.86,1.78,mar],[1.78,1.86,yel],[1.86,1.94,mar],[1.94,3.04,cream],[3.04,3.12,mar]])g.box(0,y0,-W,.05,y1,W,c,true);for(let k=-3;k<=3;k++)g.box(.05,.9,k*.18-.008,.056,3.0,k*.18+.008,0x5a1622);g.box(.05,1.5,-.3,.1,1.56,.3,TCOL.brass,true);g.box(-.03,FL,-W,0,3.04,W,0xa67c50,true);return g.build();})();
/* what's inside: one set of parts for each kind of carriage */
function buildCar(c){const o=new GB(),p=new GB(),l=new GB(),w=new GB(),r=mulberry(400+c.z),{brass,wood,wood2,cream,dark}=TCOL,W1=new THREE.Color(1,1,1);
  if(c.t==='van'){carShell(o,p,c,s=>[[-6.58,-4.9,'van'],[-4.9,-4.1,'win'],[-4.1,-1.3,'van'],[-1.3,1.3,s>0?'gap':'van'],[1.3,4.1,'van'],[4.1,4.9,'win'],[4.9,6.58,'van']].map(q=>q[2]==='win'&&s<0?[q[0],q[1],'van']:q));
    if(1){/* the off-side doors, shut */for(const e of[-1,1])o.box(-1.47,.88,e*.66-.65,-1.42,3.0,e*.66+.65,TCOL.mar);}
    o.box(1.42,.80,-1.4,1.50,.86,1.4,brass,true);
    /* straps and chocks for the bikes, crates, sacks, a cheese or two, the guard's stool and stove */
    for(const[x,z]of BSLOT){const Z=z-c.z;p.box(-1.32,FL,Z-.95,-.28,FL+.012,Z+.95,0x5d4a34);for(const a of[-.62,.62]){p.box(-.92,FL,Z+a-.08,-.68,FL+.09,Z+a+.08,0xe0a030);p.box(-1.345,FL+.7,Z+a-.03,-1.31,FL+.78,Z+a+.03,brass,true);}}
    for(let k=0;k<6;k++)p.cbox(-1.30,FL+1.5,-6+k*2.3,.05,.06,1.9,0x7d5c3c,true);
    const crate=(x,y,z,a,h,d,cc)=>{p.box(x-a/2,y,z-d/2,x+a/2,y+h,z+d/2,cc);for(const q of[.18,.5,.82])p.box(x-a/2-.008,y+h*q-.02,z-d/2-.008,x+a/2+.008,y+h*q+.02,z+d/2+.008,0x7d5c3c);};crate(1.0,FL,-6.0,.62,.6,.9,0xb98d5e);crate(1.0,FL,-4.95,.62,.45,.8,0xa87b4c);crate(1.02,FL+.6,-6.1,.5,.42,.6,0xc49a68);crate(1.05,FL,4.2,.5,.7,.9,0xa87b4c);
    for(const[y,z,h]of[[FL,-4.0,.16],[FL+.16,-4.0,.16],[FL+.45,-4.95,.15]]){p.tube([1.0,y,z],[1.0,y+h,z],.27,.27,18,0xe0a83a,true);p.tube([1.0,y+h*.4,z],[1.0,y+h*.6,z],.274,.274,18,0x8a2a3a);}
    for(let k=0;k<4;k++)p.geo(new THREE.SphereGeometry(1,10,8),k%2?0xb9a888:0xa89672,new THREE.Matrix4().makeScale(.24,.3,.22).setPosition(1.08,FL+.26+(k>2?.34:0),3.1+(k%3)*.36));
    p.tube([1.05,FL,5.7],[1.05,FL+.62,5.7],.2,.2,12,dark,true);p.tube([1.05,FL+.62,5.7],[1.05,3.45,5.7],.06,.06,8,dark);p.cbox(1.05,FL+.3,5.49,.2,.16,.02,0xff8a3a);p.tube([.55,FL,5.9],[.55,FL+.5,5.9],.15,.17,10,wood2,true);
    for(const z of[-4.4,0,4.4]){p.tube([0,3.52,z],[0,3.34,z],.05,.12,8,dark);l.tube([0,3.34,z],[0,3.26,z],.10,.06,8,W1,true);}
    w.box(1.375,1.92,-4.9,1.39,2.96,-4.1,W1,true);w.box(1.375,1.92,4.1,1.39,2.96,4.9,W1,true);return{o,p,l,w};}
  const B=bays(c),buf=c.t==='buffet',PL=TCOL.plush[c.n],PD=new THREE.Color(PL).multiplyScalar(.74),half=.66;
  carShell(o,p,c,s=>{const L=[[-9.08,-8.77,'wall'],[-8.77,-7.83,s>0?'gap':'wall'],[-7.83,-7.55,'wall']];let z=-7.55;for(let i=0;i<8;i++){const m=bayZ(i);L.push([z,m-half,'wall'],[m-half,m+half,buf&&i>=B&&s>0?'wall':'win']);z=m+half;}L.push([z,7.83,'wall'],[7.83,8.77,s>0?'gap':'wall'],[8.77,9.08,'wall']);return L;});
  /* the doors on the side away from the platforms never open */
  for(const e of[-1,1]){o.box(-1.45,.88,e*8.3-.46,-1.42,1.92,e*8.3+.46,TCOL.mar);o.box(-1.45,2.96,e*8.3-.46,-1.42,3.06,e*8.3+.46,cream);o.box(-1.452,2.02,e*8.3-.3,-1.42,2.86,e*8.3+.3,0x26343c);p.box(-1.352,2.02,e*8.3-.3,-1.33,2.86,e*8.3+.3,0x9fb4bf);
    o.box(1.42,.66,e*8.3-.5,1.60,.72,e*8.3+.5,brass,true);for(const a of[-1,1])o.tube([1.47,1.2,e*8.3+a*.56],[1.47,2.7,e*8.3+a*.56],.018,.018,5,brass);
    /* partitions with a glazed top */
    for(const[x0,x1]of[[-1.35,-.62],[.36,1.35]]){p.box(x0,FL,e*7.6-.04,x1,FL+1.0,e*7.6+.04,wood,true);p.box(x0,FL+1.95,e*7.6-.04,x1,3.4,e*7.6+.04,wood,true);for(const x of[x0+.03,x1-.03])p.box(x-.03,FL+1,e*7.6-.04,x+.03,FL+1.95,e*7.6+.04,wood2,true);w.box(x0+.06,FL+1,e*7.6-.01,x1-.06,FL+1.95,e*7.6+.01,W1,true);}p.box(-.62,FL+2.02,e*7.6-.04,.36,3.4,e*7.6+.04,wood,true);
    p.box(-.7,FL+.001,e*8.4-.6,.7,FL+.008,e*8.4+.6,0x3f3a36);l.box(-.14,3.40,e*8.4-.14,.14,3.46,e*8.4+.14,W1,true);p.tube([0,3.56,e*8.4],[0,3.44,e*8.4],.04,.16,8,brass);}
  p.box(-.62,FL+.001,-7.55,.30,FL+.012,7.55,0x8a3038);for(const x of[-.60,.26])p.box(x,FL+.012,-7.55,x+.03,FL+.016,7.55,0xd8b45a);
  for(let i=0;i<8;i++){const z=bayZ(i);l.box(-.20,3.36,z-.1,.02,3.44,z+.1,W1,true);p.tube([-.09,3.55,z],[-.09,3.42,z],.05,.17,10,brass);if(i>=B)continue;
    for(const s of[1,-1]){const x0=s>0?.40:-.74,x1=s*1.34,xa=Math.min(x0,x1),xb=Math.max(x0,x1),n=s>0?2:1;
      for(const f of[1,-1]){const Z=(a,b)=>{const u=z+f*a,v=z+f*b;return[Math.min(u,v),Math.max(u,v)];},bx=(x_0,x_1,y0,y1,a,b,col)=>{const[u,v]=Z(a,b);p.box(x_0,FL+y0,u,x_1,FL+y1,v,col,true);};
        bx(xa,xb,.0,.30,.42,.88,wood2);bx(xa+.01,xb-.01,.30,.47,.36,.88,PL);bx(xa+.01,xb-.01,.42,1.16,.80,.94,PL);bx(xa,xb,1.16,1.20,.79,.95,wood2);
        for(let k=0;k<n;k++){const m=lerp(xa,xb,(k+.5)/n);bx(m-.17,m+.17,.90,1.17,.785,.80,cream);bx(m-.012,m+.012,.47,.88,.792,.80,PD);}
        bx(s>0?x0-.045:x0,s>0?x0:x0+.045,.0,.68,.40,.94,wood2);bx(s>0?x0-.05:x0-.005,s>0?x0+.005:x0+.05,.66,.70,.40,.90,wood);if(n>1)bx((xa+xb)/2-.02,(xa+xb)/2+.02,.47,.62,.42,.80,wood2);}
      /* table, lamp, whatever somebody's having */
      const t0=s>0?.62:-.86,t1=s*1.34;p.box(Math.min(t0,t1),FL+.70,z-.29,Math.max(t0,t1),FL+.735,z+.29,wood,true);p.box(Math.min(t0,t1)-.006,FL+.695,z-.296,Math.max(t0,t1),FL+.715,z+.296,brass,true);p.tube([s*1.18,FL,z],[s*1.18,FL+.7,z],.03,.03,7,brass);
      p.tube([s*1.25,FL+.735,z],[s*1.25,FL+.755,z],.045,.035,10,brass,true);p.tube([s*1.25,FL+.75,z],[s*1.25,FL+.87,z],.009,.009,6,brass);l.tube([s*1.25,FL+.85,z],[s*1.25,FL+.94,z],.055,.032,12,W1,true);
      const q=r();if(q<.35){p.tube([s*1.0,FL+.735,z+.12],[s*1.0,FL+.82,z+.12],.035,.042,14,0xf4f1e6);p.tube([s*1.0,FL+.80,z+.12],[s*1.0,FL+.813,z+.12],.0395,.0408,14,0x3a2114,true);p.tube([s*1.0+.040,FL+.80,z+.12],[s*1.0+.064,FL+.785,z+.12],.006,.006,6,0xf4f1e6);p.tube([s*1.0+.064,FL+.785,z+.12],[s*1.0+.038,FL+.757,z+.12],.006,.006,6,0xf4f1e6);p.tube([s*1.0,FL+.735,z+.12],[s*1.0,FL+.74,z+.12],.07,.07,10,0xf4f1e6,true);}else if(q<.5)p.cbox(s*.98,FL+.745,z-.08,.2,.02,.15,[0x2f5a7a,0xb5653a,0x4a7a4a][Math.floor(q*60)%3],true);else if(q<.6){p.tube([s*1.02,FL+.735,z-.1],[s*1.02,FL+.90,z-.1],.035,.035,12,0x2f5a3a);p.tube([s*1.02,FL+.90,z-.1],[s*1.02,FL+.965,z-.1],.035,.015,12,0x2f5a3a);p.tube([s*1.02,FL+.965,z-.1],[s*1.02,FL+1.03,z-.1],.0135,.0135,12,0x2f5a3a);p.tube([s*1.02,FL+1.015,z-.1],[s*1.02,FL+1.036,z-.1],.0155,.0155,12,0xc9a45a,true);p.tube([s*1.02,FL+.785,z-.1],[s*1.02,FL+.855,z-.1],.0356,.0356,12,0xf0e6cc);}
      /* curtains, and the rack with its luggage */
      for(const f of[-1,1]){for(let k=0;k<3;k++)p.box(s>0?1.29:-1.34,FL+.84,z+f*(half+.02)-f*k*.05-.02,s>0?1.34:-1.29,FL+1.86,z+f*(half+.02)-f*k*.05+.02,k%2?PL:PD,true);}p.tube([s*1.30,FL+1.88,z-.75],[s*1.30,FL+1.88,z+.75],.014,.014,5,brass);
      for(let k=0;k<4;k++)p.tube([s*(1.30-k*.09),FL+1.97-k*.0,z-.86],[s*(1.30-k*.09),FL+1.97,z+.86],.009,.009,4,brass);p.tube([s*1.02,FL+2.05,z-.86],[s*1.02,FL+2.05,z+.86],.013,.013,5,brass);for(const f of[-.86,.86]){p.tube([s*1.34,FL+1.8,z+f],[s*1.02,FL+1.97,z+f],.012,.012,4,brass);p.tube([s*1.02,FL+1.97,z+f],[s*1.02,FL+2.05,z+f],.012,.012,4,brass);}
      for(let k=0;k<2;k++)if(r()<.52){const a=.26+r()*.2,h=.16+r()*.08,zz=z+(k?.38:-.38),cc=[0x7a4a2c,0x3f5a78,0x5a6a3a,0xb07f4c,0x8a2a3a][Math.floor(r()*5)];p.box(s>0?1.05:-1.31,FL+1.98,zz-a,s>0?1.31:-1.05,FL+1.98+h,zz+a,cc);p.box(s>0?1.045:-1.315,FL+1.98+h*.55,zz-a-.004,s>0?1.315:-1.045,FL+1.98+h*.66,zz+a+.004,brass);p.box(s>0?1.03:-1.05,FL+2.03,zz-.06,s>0?1.05:-1.03,FL+2.06,zz+.06,dark,true);}
      w.box(s*1.375-.006,1.93,z-half+.05,s*1.375+.006,2.95,z+half-.05,W1,true);}
    }
  if(buf){/* the counter, with somebody behind it */
    const z0=2.35,z1=7.3;p.box(.24,FL,z0,.62,FL+1.0,z1,wood);for(let k=0;k<6;k++)p.box(.225,FL+.12,z0+.12+k*.82,.24,FL+.86,z0+.74+k*.82,wood2,true);p.box(.18,FL+1.0,z0-.05,.68,FL+1.05,z1+.03,cream,true);p.box(1.10,FL,z0,1.34,FL+.95,z1,wood2);p.box(1.08,FL+.95,z0,1.34,FL+.99,z1,cream,true);
    for(const y of[1.42,1.82]){p.box(1.16,FL+y,z0+.1,1.34,FL+y+.03,z1-.1,wood,true);for(let k=0;k<15;k++){const z=z0+.3+k*.3;k%3?p.tube([1.25,FL+y+.03,z],[1.25,FL+y+.13,z],.035,.045,8,[0xf4f1e6,0x8a2a3a,0xf0bf3a][k%4%3],true):p.tube([1.25,FL+y+.03,z],[1.25,FL+y+.27,z],.04,.03,8,[0x2f5a3a,0x7a4a2c,0xb5c9d0][k%2+(y>1.5?1:0)],true);}}
    p.tube([.42,FL+1.05,6.6],[.42,FL+1.52,6.6],.15,.15,12,brass,true);p.tube([.42,FL+1.52,6.6],[.42,FL+1.62,6.6],.15,.04,12,brass,true);p.cbox(.42,FL+1.12,3.2,.36,.14,.6,0xf4f1e6);for(let k=0;k<5;k++)p.geo(new THREE.SphereGeometry(.07,8,6),[0xc98a4a,0xe8c890,0x7a4a2a][k%3],new THREE.Matrix4().setPosition(.36+(k%2)*.12,FL+1.22,2.98+k*.11));p.tube([.42,FL+1.05,4.2],[.42,FL+1.10,4.2],.14,.14,14,0xf4f1e6,true);p.tube([.42,FL+1.10,4.2],[.42,FL+1.2,4.2],.11,.11,14,0xd88a9a,true);
    p.box(-1.34,FL+1.02,2.6,-1.10,FL+1.06,7.2,wood,true);for(const z of[3.2,4.9,6.6])p.box(-1.34,FL+.75,z-.03,-1.14,FL+1.02,z+.03,brass,true);for(let i=5;i<8;i++)w.box(-1.381,1.93,bayZ(i)-half+.05,-1.369,2.95,bayZ(i)+half-.05,W1,true);p.box(.22,FL,2.22,1.34,3.4,2.30,wood,true);p.box(.22,FL+2.05,2.3,.30,3.4,7.55,wood,true);}
  return{o,p,l,w};}
/* the engine: a 2-6-2 tank, chimney towards -z */
const LW={R:.80,z:[-1.9,0,1.9],pr:.45,pz:[-4.25,4.35],cr:.33,rod:2.75};
const locoG=(()=>{const g=new GB(),l=new GB(),{mar,cream,yel,dark,brass,steel}=TCOL,BL=0x1d1f23,cy=2.32,r=.70;
  g.box(-1.30,1.18,-5.75,1.30,1.30,5.85,BL,true);for(const s of[-1,1]){g.box(s*.98-.05,.62,-5.6,s*.98+.05,1.2,5.7,BL,true);g.box(s*1.28-.03,1.12,-5.75,s*1.28+.03,1.30,5.85,mar,true);g.box(s*1.29-.03,1.19,-5.75,s*1.29+.03,1.225,5.85,yel,true);}
  /* boiler and smokebox */
  g.tube([0,cy,1.4],[0,cy,-3.9],r,r,22,mar);for(const z of[-3.85,-2.6,-1.35,-.1,1.15])g.tube([0,cy,z+.035],[0,cy,z-.035],r+.014,r+.014,22,yel);g.tube([0,cy,-3.88],[0,cy,-5.35],r+.03,r+.03,22,BL);g.tube([0,cy,-5.35],[0,cy,-5.42],r+.03,r-.05,22,BL,true);g.tube([0,cy,-5.42],[0,cy,-5.52],.52,.40,20,0x2c2f35,true);g.tube([0,cy,-5.5],[0,cy,-5.6],.05,.05,8,brass,true);for(const a of[.5,2.1])g.cbox(Math.cos(a)*.2,cy+Math.sin(a)*.2-.1,-5.58,.4,.035,.03,steel);g.box(-.62,1.3,-5.3,.62,1.75,-3.95,BL);
  /* chimney, dome, valves, whistle */
  g.tube([0,cy+r-.06,-4.65],[0,3.72,-4.65],.21,.17,16,BL);g.tube([0,3.70,-4.65],[0,3.80,-4.65],.24,.25,16,brass);g.tube([0,3.80,-4.65],[0,3.84,-4.65],.25,.17,16,BL,true);g.tube([0,cy+r-.05,-4.65],[0,cy+r+.06,-4.65],.34,.22,16,BL);
  g.tube([0,cy+r-.06,-2.0],[0,3.25,-2.0],.33,.30,18,mar);g.geo(new THREE.SphereGeometry(.30,18,9,0,Math.PI*2,0,Math.PI/2),brass,new THREE.Matrix4().makeScale(1,.8,1).setPosition(0,3.25,-2.0));g.box(-.22,cy+r-.08,-3.4,.22,3.16,-2.8,mar);for(const x of[-.11,.11])g.tube([x,2.95,.35],[x,3.3,.35],.05,.045,8,brass,true);g.tube([.0,2.95,.75],[.0,3.4,.75],.022,.045,8,brass,true);
  /* side tanks, lined out in yellow */
  for(const s of[-1,1]){const x0=s*.74,x1=s*1.38,a=Math.min(x0,x1),b=Math.max(x0,x1);g.box(a,1.3,-3.3,b,2.72,1.35,mar);g.box(a+.03,2.72,-3.27,b-.03,2.76,1.32,BL);const f=(z0,z1,y0,y1,c)=>g.box(s*1.38-.004*1,y0,z0,s*1.38+.004,y1,z1,c,true);for(const[y0,y1]of[[1.46,1.50],[2.52,2.56]])f(-3.14,1.2,y0,y1,yel);for(const z of[-3.14,1.16])f(z,z+.04,1.46,2.56,yel);f(-3.0,1.06,1.56,1.58,cream);f(-3.0,1.06,2.44,2.46,cream);
    g.tube([s*.78,2.86,-5.1],[s*.78,2.86,1.3],.018,.018,5,brass);for(const z of[-5,-3.5,-1.5,.6])g.tube([s*.78,2.86,z],[s*.66,2.74,z],.014,.014,4,brass);g.tube([s*1.06,2.76,-2.7],[s*1.06,2.86,-2.7],.16,.16,10,BL,true);
    /* cylinders, slide bars, steps, sand pipes */
    g.tube([s*1.16,.86,-4.55],[s*1.16,.86,-3.45],.30,.30,16,mar);g.tube([s*1.16,.86,-3.45],[s*1.16,.86,-3.36],.31,.2,16,brass,true);g.tube([s*1.16,.86,-4.55],[s*1.16,.86,-4.66],.31,.18,16,brass,true);g.box(s*1.16-.2,1.05,-4.5,s*1.16+.2,1.2,-3.5,BL);g.box(s*1.16-.05,1.04,-3.4,s*1.16+.05,1.08,-1.95,steel,true);g.box(s*1.16-.05,.64,-3.4,s*1.16+.05,.68,-1.95,steel,true);for(const z of[2.55,-5.2])for(const y of[.42,.80])g.box(Math.min(s*1.02,s*1.34),y,z-.2,Math.max(s*1.02,s*1.34),y+.04,z+.2,BL,true);}
  /* cab, roof and bunker */
  for(const s of[-1,1]){const X=s*1.38,b=(z0,z1,y0,y1,c)=>g.box(Math.min(X,X-s*.05),y0,z0,Math.max(X,X-s*.05),y1,z1,c,true);b(1.35,1.75,1.3,3.30,mar);b(1.75,2.95,1.3,2.18,mar);b(2.95,3.75,1.3,3.30,mar);b(1.35,3.75,3.06,3.32,mar);g.box(X-.05,2.18,1.72,X+.05,2.22,2.98,brass,true);g.tube([s*1.42,1.4,3.02],[s*1.42,2.9,3.02],.016,.016,5,brass);g.box(s*1.38-.004,1.46,1.5,s*1.38+.004,1.5,5.5,yel,true);g.box(Math.min(s*1.38,s*1.33),1.3,3.75,Math.max(s*1.38,s*1.33),2.78,5.8,mar,true);g.box(s*1.38-.004,2.6,3.2,s*1.38+.004,2.64,5.6,yel,true);}
  g.box(-1.34,1.3,1.33,1.34,2.45,1.40,mar,true);g.box(-1.34,3.0,1.33,1.34,3.32,1.40,mar,true);g.box(-.34,2.45,1.33,.34,3.0,1.40,mar,true);g.box(-1.34,2.45,1.33,-1.24,3.0,1.4,mar,true);g.box(1.24,2.45,1.33,1.34,3.0,1.4,mar,true);g.box(-1.34,1.3,3.70,1.34,2.78,3.78,mar,true);g.box(-1.34,3.0,3.70,1.34,3.32,3.78,mar,true);for(const x of[-1.3,0,1.3])g.box(x-.06,2.78,3.7,x+.06,3.0,3.78,mar,true);g.box(-1.33,1.3,1.4,1.33,1.36,3.7,0x5a4632);g.box(-.6,1.36,1.4,.6,2.6,1.62,BL);for(let k=0;k<7;k++)g.tube([-.4+k*.13,1.75+(k%3)*.25,1.62],[-.4+k*.13,1.75+(k%3)*.25,1.68],.05,.05,8,k%2?brass:0xc8322a,true);g.cbox(0,1.62,1.64,.34,.26,.03,0xff7a2a);
  for(let i=0;i<8;i++){const a=i=>{const t=Math.PI*(1-i/8);return[Math.cos(t)*1.48,3.30+Math.sin(t)*.36];},p=a(i),q=a(i+1);g.quad([p[0],p[1],3.98],[q[0],q[1],3.98],[q[0],q[1],1.1],[p[0],p[1],1.1],0x3a3d43);g.quad([p[0],p[1]-.04,1.1],[q[0],q[1]-.04,1.1],[q[0],q[1]-.04,3.98],[p[0],p[1]-.04,3.98],0xe4dcc4);for(const[z,e]of[[3.75,1],[1.36,-1]])e>0?g.quad([p[0]*.93,3.28,z],[q[0]*.93,3.28,z],[q[0]*.93,q[1]-.03,z],[p[0]*.93,p[1]-.03,z],mar):g.quad([q[0]*.93,3.28,z],[p[0]*.93,3.28,z],[p[0]*.93,p[1]-.03,z],[q[0]*.93,q[1]-.03,z],mar);}
  g.box(-1.33,1.3,5.74,1.33,2.78,5.8,mar,true);{const R_=mulberry(3);for(let k=0;k<70;k++){const s=.12+R_()*.16,x=(R_()-.5)*2.3,z=3.95+R_()*1.65;g.cbox(x,2.60+.34*(1-Math.pow(Math.abs(x)/1.3,2))*R_()+.08,z,s,s*.8,s,k%4?0x17181b:0x26282d,true);}g.box(-1.3,2.5,3.8,1.3,2.62,5.7,0x17181b);}
  /* ends: red beams, buffers, a small plough, lamps */
  for(const[z,e]of[[-5.80,-1],[5.90,1]]){g.box(-1.3,.84,z-.07,1.3,1.24,z+.07,0xb82a22,true);for(const s of[-1,1]){g.tube([s*.62,1.0,z],[s*.62,1.0,z+e*.45],.09,.08,8,BL);g.tube([s*.62,1.0,z+e*.45],[s*.62,1.0,z+e*.52],.22,.22,14,steel,true);}g.tube([0,.98,z],[0,.92,z+e*.3],.05,.05,6,steel);}
  for(const s of[-1,1]){const A=[0,.16,-6.35],B=[s*1.25,.16,-5.88],C=[s*1.25,.90,-5.80],D=[0,.90,-6.02];s>0?(g.quad(B,A,D,C,0x3a3d43),g.quad(A,B,C,D,0x26282d)):(g.quad(A,B,C,D,0x3a3d43),g.quad(B,A,D,C,0x26282d));}
  const lampAt=(x,y,z,e,k)=>{g.tube([x,y,z],[x,y,z+e*.16],.13*k,.13*k,14,BL);g.tube([x,y,z+e*.16],[x,y,z+e*.19],.145*k,.145*k,14,brass);l.tube([x,y,z+e*.17],[x,y,z+e*.195],.115*k,.115*k,14,0xffffff,true);};lampAt(0,3.18,-5.3,-1,1.35);g.box(-.1,cy+r-.05,-5.3,.1,3.06,-5.1,BL);for(const s of[-1,1])lampAt(s*.92,1.46,-5.72,-1,1);
  return{g:g.build(),l:l.build()};})();
const axleG=(()=>{const mk=(R,n,drv)=>{const g=new GB();for(const s of[-1,1]){const x=s*.72;g.geo(new THREE.TorusGeometry(R-.045,.052,6,28),drv?0x8a8f95:0x8a8f95,new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(x,0,0));for(let k=0;k<n;k++){const a=k/n*Math.PI*2;g.tube([x,0,0],[x,Math.cos(a)*(R-.05),Math.sin(a)*(R-.05)],.045,.032,5,TCOL.mar);}g.tube([x-.07,0,0],[x+.07,0,0],.13,.13,12,TCOL.mar,true);g.tube([x+.07,0,0],[x-.07,0,0],.13,.13,12,TCOL.mar,true);
      if(drv){/* quartered: the pins on one side are a right angle round from the other's */const a=s>0?0:Math.PI/2,c=Math.cos(a),q=Math.sin(a);g.tube([x+s*.06,c*LW.cr,q*LW.cr],[x+s*.36,c*LW.cr,q*LW.cr],.05,.05,8,TCOL.steel,true);for(let k=-3;k<=3;k++){const b=a+Math.PI+k*.17;g.cbox(x,Math.cos(b)*(R-.17),Math.sin(b)*(R-.17),.07,.18,.18,TCOL.mar,true);}}}g.tube([-.7,0,0],[.7,0,0],.08,.08,8,0x33363b);return g.build();};return{d:mk(LW.R,14,true),p:mk(LW.pr,8,false)};})();
const rodG=(()=>{const c=new GB(),r=new GB(),x=new GB(),S=0xb4bac0;c.box(-.025,-.05,-1.95,.025,.05,1.95,S,true);for(const z of LW.z)c.tube([-.04,0,z],[.04,0,z],.11,.11,12,S,true);r.quad([.03,-.045,-LW.rod],[.03,-.075,0],[.03,.075,0],[.03,.045,-LW.rod],S);r.box(-.03,-.05,-LW.rod,.03,.05,0,S,true);r.tube([-.05,0,0],[.05,0,0],.13,.13,12,S,true);x.cbox(0,0,0,.12,.30,.34,S,true);x.tube([0,0,-.1],[0,0,-1.35],.035,.035,7,S);return{c:c.build(),r:r.build(),x:x.build()};})();
/* the whole carriage, built once and used by both trains */
const CARG=CARS.map(c=>{if(c.t==='loco')return null;const q=buildCar(c);return{o:q.o.build(),p:q.p.build(),l:q.l.build(),w:q.w.build()};});
const locoLampMat=new THREE.MeshBasicMaterial({color:0xfff2cc}),tailRed=new THREE.MeshBasicMaterial({color:0xff2a1c});
const nameTex_=n=>canTex(512,96,(c,W_,H_)=>{c.fillStyle='#8a1c26';c.fillRect(0,0,W_,H_);c.strokeStyle='#e0b85a';c.lineWidth=9;c.strokeRect(6,6,W_-12,H_-12);c.fillStyle='#f0cf7a';c.textAlign='center';c.textBaseline='middle';c.font='800 60px Rubik, sans-serif';if('letterSpacing'in c)c.letterSpacing='6px';c.fillText(n,W_/2,H_/2+4);});
const trainSign=(name,col)=>{const map=canTex(1024,96,(c,W_,H_)=>{c.fillStyle=col;c.fillRect(0,0,W_,H_);c.fillStyle='#f3e7c8';c.textAlign='center';c.textBaseline='middle';c.font='700 54px Rubik, sans-serif';if('letterSpacing'in c)c.letterSpacing='5px';c.fillText(name,W_/2,H_/2+4);});return new THREE.MeshLambertMaterial({map});},trainSignM=[trainSign('LARCH CROSS  ·  VARNHOLT','#7a1f2e'),trainSign('LARCH CROSS  ·  PORTAMARE','#1c4470')];
for(const k of RAIL2.len?[0,1,2,3]:[0,1]){const trainPaint_=k>1?trainPaint2:trainPaint,T={k,s:0,v:0,st:-1,left:0,dir:1,leg:0,x:0,z:0,door:0,dist:0,cars:[],doors:[],locos:[],glass:trainGlass(),g:new THREE.Group(),folk:-1,taken:new Set()};TRN.L.push(T);scene.add(T.g);
  CARS.forEach((c,i)=>{const g=new THREE.Group();g.rotation.order='YXZ';T.g.add(g);const C={c,g,x:0,y:0,z:0,yaw:0,pitch:0,roll:0,near:[]};T.cars.push(C);const add=(G,m,near,sh)=>{const q=new THREE.Mesh(G,m);if(sh){q.castShadow=true;q.receiveShadow=true;}g.add(q);if(near)C.near.push(q);return q;};
    if(c.t==='loco'){const b=new THREE.Group();b.rotation.y=c.flip?Math.PI:0;g.add(b);const m=new THREE.Mesh(locoG.g,trainPaint_);m.castShadow=m.receiveShadow=true;b.add(m,new THREE.Mesh(locoG.l,locoLampMat));const L={C,b,ax:[],rod:[]};
      for(const z of LW.z){const a=new THREE.Mesh(axleG.d,trainPaint_);a.position.set(0,LW.R,z);b.add(a);L.ax.push([a,LW.R]);}for(const z of LW.pz){const a=new THREE.Mesh(axleG.p,trainPaint_);a.position.set(0,LW.pr,z);b.add(a);L.ax.push([a,LW.pr]);}
      for(const s of[-1,1]){const q=[rodG.c,rodG.r,rodG.x].map(G=>{const m=new THREE.Mesh(G,trainPaint_);b.add(m);return m;});q[0].position.x=s*.86;q[1].position.x=s*.98;q[2].position.x=s*1.10;L.rod.push([s,...q]);
        const n=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.32),new THREE.MeshPhongMaterial({map:nameTex_(ENGINES[k*2+(c.flip?1:0)])}));n.position.set(s*1.388,2.02,-.98);n.rotation.y=s*Math.PI/2;b.add(n);}
      const tl=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),tailRed);tl.position.set(.92,1.46,-5.93);b.add(tl);L.tail=tl;L.hp=new THREE.Mesh(hpG,hpMat);L.hp.position.set(0,.05,-5.8);L.hp.renderOrder=2;b.add(L.hp);
      const dr=crowd(BODY.staff,pplMat,1);dr.count=1;putPerson(dr,0,{kind:'staff',top:0x33435c,leg:0x23262c,hair:0x4a3222,skin:.3,size:1,phase:i+k},.82,1.36,2.5,0,0,3);b.add(dr);C.near.push(dr);T.locos.push(L);}
    else{const G=CARG[i];add(G.o,trainPaint_,false,true);add(G.p,trainInMat,true);add(G.l,trainLampMat,true);const w=add(G.w,T.glass,false);w.renderOrder=3;
      if(c.n!==undefined){for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.2),trainSignM[k>>1]);q.position.set(s*1.425,3.12-.0,0);q.rotation.y=s*Math.PI/2;q.scale.set(1,.42,1);g.add(q);}C.crowds=['casual','coat','hood'].map(kd=>{const m=crowd(BODY[kd],pplInMat,8);g.add(m);C.near.push(m);return m;});}
      if(c.t==='buffet'){const m=crowd(BODY.staff,pplInMat,1);m.count=1;putPerson(m,0,{kind:'staff',top:0x7a2434,leg:0x1c2230,hair:0xd8c9a0,skin:.2,size:.97,phase:2},.88,FL,4.7,Math.PI/2,0,3);g.add(m);C.near.push(m);}}});
  for(const D of TDOORS){const C=T.cars[CARS.indexOf(D.c)];for(const e of D.van?[-1,1]:[1]){const m=new THREE.Mesh(D.van?vanLeaf:coachLeaf,trainPaint_);m.castShadow=true;C.g.add(m);T.doors.push([m,D,e]);if(!D.van){const w=new THREE.Mesh(new THREE.PlaneGeometry(.72,.86),T.glass);w.position.set(.025,2.44,0);w.rotation.y=Math.PI/2;m.add(w);}}}
  /* the conductor, on his rounds */
  T.cond=crowd(BODY.coat,pplInMat,1);T.cond.count=1;T.condLook={kind:'coat',top:0x23304a,leg:0x1c2230,hair:0x23304a,skin:.45,size:1,phase:0};T.g.add(T.cond);}

/* ================= steam ================= */
const STM={N:300,L:[]};
for(const T of TRN.L){const N=STM.N,g=new THREE.BufferGeometry(),q={p:new THREE.BufferAttribute(new Float32Array(N*3).fill(-1e5),3),a:new THREE.BufferAttribute(new Float32Array(N*4),4),v:new THREE.BufferAttribute(new Float32Array(N*3),3)};g.setAttribute('position',q.p);g.setAttribute('a',q.a);g.setAttribute('vel',q.v);for(const k in q)q[k].setUsage(THREE.DynamicDrawUsage);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},px:{value:600},col:{value:new THREE.Color()},shade:{value:new THREE.Color()},fogc:{value:new THREE.Color()},fogf:{value:7000}},
    vertexShader:'uniform float t,px;attribute vec4 a;attribute vec3 vel;varying float al,sd,fd;void main(){float g=t-a.x,k=g/a.y;vec3 p=position+vel*(1.-exp(-g*1.6))/1.6+vec3(1.1,.55,.35)*g*(.6+.4*a.z)+vec3(sin(g*1.3+a.z*30.),sin(g*1.1+a.z*50.)*.5,cos(g*1.2+a.z*70.))*.22*g;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;if(k<0.||k>=1.){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=0.;al=0.;return;}float s=a.w*(.35+1.55*sqrt(g)+.25*g);gl_PointSize=min(px*s/max(.5,-v.z),420.);al=smoothstep(0.,.06,k)*pow(1.-k,1.4)*smoothstep(1.,5.,-v.z)*1.35;sd=a.z;fd=-v.z;}',
    fragmentShader:'uniform vec3 col,shade,fogc;uniform float fogf;varying float al,sd,fd;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float c=n(gl_PointCoord*4.+sd*40.)*.6+n(gl_PointCoord*9.+sd*70.)*.4;float o=smoothstep(.5,.10,d+(c-.5)*.34)*al*.55;if(o<.01)discard;vec3 k=mix(shade,col,clamp(.62-q.y*1.1+(c-.5)*.8,0.,1.));gl_FragColor=vec4(mix(k,fogc,smoothstep(300.,fogf,fd)),o);}'});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=4;scene.add(o);STM.L.push({T,q,m,o,i:0,acc:0,t:0});}
function steamPuff(S,x,y,z,vx,vy,vz,life,size){const i=S.i=(S.i+1)%STM.N,q=S.q;q.p.setXYZ(i,x,y,z);q.a.setXYZW(i,S.t,life,Math.random(),size);q.v.setXYZ(i,vx,vy,vz);S.dirty=true;}
function updateSteam(dt,cx,cz){const n=FX.night.value,h=hemi.intensity;for(const S of STM.L){const T=S.T,near=Math.hypot(T.x-cx,T.z-cz)<2600;S.o.visible=near;if(!near)continue;S.t+=dt;S.m.uniforms.t.value=S.t;S.m.uniforms.px.value=renderer.domElement.height*.8;
    const L=clamp(h*1.25+sun.intensity*.12,.14,1);S.m.uniforms.col.value.setRGB(.93*L,.94*L,.97*L);S.m.uniforms.shade.value.setRGB(.60*L,.63*L,.70*L);S.m.uniforms.fogc.value.copy(scene.fog.color);S.m.uniforms.fogf.value=scene.fog.far;
    if(dt>0){const v=Math.abs(T.v),L_=T.locos[T.dir>0?0:1],C=L_.C,f=T.dir;if(!tunnelAt(T.s+f*46)){
        const chuff=v>.3&&v<13?Math.max(0,Math.sin(T.dist/LW.R*2))*1.8:1;S.acc+=dt*(v<.1?5:clamp(v*.95,9,46))*chuff;const e=carPoint(C,0,3.86,(C.c.flip?4.65:-4.65));while(S.acc>1){S.acc--;const u=Math.random()*dt,bx=-Math.sin(C.yaw)*T.v*u,bz=-Math.cos(C.yaw)*T.v*u;steamPuff(S,e[0]-bx,e[1],e[2]-bz,(Math.random()-.5)*.8-Math.sin(C.yaw)*T.v*.10,v<.1?1.4:5.2+Math.random()*2.4,(Math.random()-.5)*.8-Math.cos(C.yaw)*T.v*.10,v<.1?2.6:lerp(5.5,3.6,clamp(v/45,0,1)),v<.1?.7:1.35);}
        /* cylinder cocks open as she pulls away */
        if(v>.05&&v<4.5&&T.st<0&&T.t<16&&Math.random()<dt*16)for(const s of[-1,1]){const p=carPoint(C,s*1.3,.6,C.c.flip?4.5:-4.5);steamPuff(S,...p,Math.cos(C.yaw)*s*5,.6,-Math.sin(C.yaw)*s*5,1.7,.8);}}
      if(S.dirty){S.dirty=false;for(const k in S.q)S.q[k].needsUpdate=true;}}}}

/* ================= running it ================= */
const tunnelAt=s=>RAIL.tunnels.some(([a,b])=>s>a+2&&s<b-2);
/* a point in a carriage's own space, in the world */
function carPoint(C,x,y,z){const c=Math.cos(C.yaw),s=Math.sin(C.yaw),Y=C.y+y+x*Math.sin(C.roll)-z*Math.sin(C.pitch),X=x-y*Math.sin(C.roll),Z=z+y*Math.sin(C.pitch);return[C.x+X*c+Z*s,Y,C.z-X*s+Z*c];}
const carAt=(T,z)=>{for(const C of T.cars)if(Math.abs(z-C.c.z)<=C.c.l/2)return C;return z<0?T.cars[0]:T.cars[5];};
/* from the train's space to the world and back: x,z on the floor, and the floor's height */
function trainOut(T,x,z){const C=carAt(T,z);return[...carPoint(C,x,FL,z-C.c.z),C];}
function trainIn(T,x,z){let b=null,bd=1e9;for(const C of T.cars){const dx=x-C.x,dz=z-C.z,lz=dx*Math.sin(C.yaw)+dz*Math.cos(C.yaw),d=Math.abs(lz)-C.c.l/2;if(d<bd){bd=d;const k=FL*Math.sin(C.roll),j=FL*Math.sin(C.pitch);b=[dx*Math.cos(C.yaw)-dz*Math.sin(C.yaw)+k,lz-j+C.c.z,C];}}return b;}
function placeTrain(T){const st=trainAt(T.k,TRN.t);Object.assign(T,st);const o=st.dir;
  for(const C of T.cars){const c=C.c,s=T.s-c.z,l=T.k>>1,A=railP(railClamp(l,s+c.b),loopOff(railClamp(l,s+c.b),o)),B=railP(railClamp(l,s-c.b),loopOff(railClamp(l,s-c.b),o)),dx=A.x-B.x,dz=A.z-B.z,w=Math.min(1,Math.abs(T.v)/30),q=FX.time.value*2.1+c.z*1.7;
    C.x=(A.x+B.x)/2;C.y=(A.y+B.y)/2+.006*w*Math.sin(q*2.7);C.z=(A.z+B.z)/2;C.yaw=Math.atan2(-dx,-dz);C.pitch=Math.atan2(A.y-B.y,Math.hypot(dx,dz))+.0012*w*Math.sin(q*1.9);C.roll=-railCant(s)+w*(.0045*Math.sin(q)+.0025*Math.sin(q*2.3+1));
    C.g.position.set(C.x,C.y,C.z);C.g.rotation.set(C.pitch,C.yaw,C.roll);}
  T.x=T.cars[2].x;T.z=T.cars[2].z;}
function trainFolk(T){if(T.folk===T.leg)return;T.folk=T.leg;T.taken.clear();const r=mulberry(T.leg*131+T.k*7+900);for(const C of T.cars)if(C.crowds)for(const m of C.crowds)m.count=0;
  TSEATS.forEach((q,i)=>{const u=r(),l=look(r,{}),pose=r();if(u>.2)return;const C=T.cars[CARS.indexOf(q.c)],m=C.crowds[['casual','coat','hood'].indexOf(l.kind)];if(!m||m.count>=8)return;T.taken.add(i);putPerson(m,m.count++,l,q.x,FL,q.z-q.c.z,q.yaw,0,pose<.3?11:10.3);});
  for(const C of T.cars)if(C.crowds)for(const m of C.crowds){m.instanceMatrix.needsUpdate=true;for(const k of['iTop','iLeg','iHair','iMisc','iVar'])m.geometry.attributes[k].needsUpdate=true;}}
/* the conductor walks the length of the coaches and back; where depends only on the clock, like everything else */
function condAt(T){const a=-19.4,b=33.2,L=b-a,u=((TRN.t*.8+T.k*31)%(2*L)+2*L)%(2*L);return u<L?[a+u,Math.PI]:[b-(u-L),0];}
function updateTrain(dt,live){
  const tt=TT();TRN.t+=dt;const e=tt-TRN.t;if(!TRN.set||Math.abs(e)>2.5||keys['t']){TRN.t=tt;TRN.set=true;}else TRN.t+=e*Math.min(1,dt*.6);
  const cx=camera.matrixWorld.elements[12],cz=camera.matrixWorld.elements[14],night=FX.night.value;
  trainGrab();for(const T of TRN.L){T.was=[T.st,T.s,T.left];placeTrain(T);}trainSet(dt||0);
  for(const T of TRN.L){const[was,s0,l0]=T.was;const ds=T.s-s0;if(Math.abs(ds)<40)T.dist+=ds;
    const open=T.st>=0&&T.left>TRAIN_SHUT&&T.left<TT_D-1.2;T.open=open;T.door=lerp(T.door,open?1:0,Math.min(1,(dt||.05)*3.2));
    const d=T.far=Math.hypot(T.x-cx,T.z-cz);T.g.visible=d<3200;if(d>3200)continue;const near=d<420;for(const C of T.cars)for(const m of C.near)m.visible=near;T.cond.visible=near;trainFolk(T);
    const mine=riding(T.k),tun=tunnelAt(T.s);T.glass.emissiveIntensity=mine?0:Math.max(night,tun?1:0)*.55;T.glass.opacity=mine?.07:.2+Math.max(night,tun?1:0)*.3;
    for(const[m,D,e]of T.doors){const k=T.door,o=smooth(0,.25,k),q=smooth(.15,1,k);m.position.set(1.42-.045+.10*o,0,D.van?D.z-D.c.z+e*(.655+1.28*q):D.z-D.c.z-Math.sign(D.z-D.c.z)*.92*q);}
    if(d<600)for(const L of T.locos){const f=L.C.c.flip?-1:1,a=-T.dist*f;for(const[m,R]of L.ax)m.rotation.x=a/R;const th=a/LW.R;for(const[s,c,r,x]of L.rod){const q=th+(s>0?0:Math.PI/2),py=Math.cos(q)*LW.cr,pz=Math.sin(q)*LW.cr,h=Math.sqrt(LW.rod*LW.rod-py*py);c.position.set(c.position.x,LW.R+py,pz);r.position.set(r.position.x,LW.R+py,pz);r.rotation.x=-Math.asin(py/LW.rod);x.position.set(x.position.x,LW.R,pz-h);}
        const lead=(T.dir>0)!==!!L.C.c.flip;L.tail.visible=!lead;L.hp.visible=lead&&night>.08&&!tunnelAt(T.s+T.dir*50);}
    if(near){const[z,y]=condAt(T),C=carAt(T,z),p=carPoint(C,-.16,FL,z-C.c.z);T.condZ=z;T.condLook.phase=TRN.t*4.6;putPerson(T.cond,0,T.condLook,p[0],p[1],p[2],C.yaw+y,.55,0);T.cond.instanceMatrix.needsUpdate=true;T.cond.geometry.attributes.iMisc.needsUpdate=true;if(!T.condSet){T.condSet=1;for(const k of['iTop','iLeg','iHair','iVar'])T.cond.geometry.attributes[k].needsUpdate=true;}}
    trainNoise(T,was,l0,live);}
  /* the light from the windows, sliding along the tunnel wall */
  TRN.L.slice(0,2).forEach((T,i)=>RTUN.glow.value[i].set(T.x,T.cars[3].y+2,T.z,(((T.s-7)/1.88)%1+1)%1));
  locoLampMat.color.setScalar(.75+.25*night);
  trainRide(dt,live);updateSteam(dt,cx,cz);updateRailway(dt);}

/* ---- sounds. Anything that hasn't been made yet is simply silent (see the list in the notes) ---- */
const TSND={};
function trainNoise(T,was,l0,live){if(!live||!audio||!audio.L)return;const C=T.cars[T.dir>0?0:5],d=T.far,at=(n,v,c)=>sfxAt(n,v,C.x,C.y+3,C.z,c);
  if(d<900){if(was>=0&&T.st<0)at(SFX['train-whistle-far']?'train-whistle-far':'train-whistle',2.6,6);if(was<0&&T.st>=0&&d<300)at('train-brake',1.4,6);if(T.st>=0){if(l0>TRAIN_SHUT+2&&T.left<=TRAIN_SHUT+2)sfxAt('guard-whistle',1.6,T.x,C.y+2.5,T.z,4);if(l0>TRAIN_SHUT&&T.left<=TRAIN_SHUT||T.left>TT_D-1.3&&T.left<TT_D-1&&d<120)sfxAt(SFX['train-door']?'train-door':'step-wood',1.1,T.x,C.y+1.5,T.z,2);}
    if(T.st<0&&!tunnelAt(T.s)&&tunnelAt(T.s+T.dir*170))at(SFX['train-whistle-far']&&d>250?'train-whistle-far':'train-whistle',2.2,12);}
  const mine=riding(T.k),key='s'+T.k,t=audio.ac.currentTime;
  /* the better recordings, if they're there: standing, pulling away and running, mixed by how fast she's going */if(SFX['train-chuff-fast']&&SFX['train-chuff-slow']){const v=Math.abs(T.v),on=d<900&&!W.mute,far=mine?.30:1,set=(n,clip,vol,rate)=>{const k=n+T.k;if(!TSND[k]){if(!on||vol<.01)return;TSND[k]=ambLoop(clip,true);}const q=TSND[k];if(!q)return;setPos(q.pan,C.x,C.y+2,C.z);q.g.gain.setTargetAtTime(on?vol*far:0,t,.4);q.src.playbackRate.setTargetAtTime(rate,t,.4);},fa=smooth(12,24,v),mv=smooth(.1,1.2,v);
    set('zs','train-simmer',.9*(1-mv),1);set('zl','train-chuff-slow',1.5*mv*(1-fa),clamp(.55+v/20,.55,1.25));set('zf','train-chuff-fast',1.5*fa,clamp(.72+v/110,.8,1.2));
    if(was>=0&&T.st<0&&SFX['train-couplings']){if(mine)sfx('train-couplings',.7);else if(d<250)sfxAt('train-couplings',1.2,T.x,C.y+1.5,T.z,3);}}if(!TSND[key])TSND[key]=ambLoop('train-steam',true);const S=TSND[key];if(S&&SFX['train-chuff-fast'])S.g.gain.setTargetAtTime(0,t,.1);else if(S){setPos(S.pan,C.x,C.y+2,C.z);S.g.gain.setTargetAtTime(d<700&&!W.mute?(Math.abs(T.v)>.2?1.1:.45)*(mine?.35:1):0,t,.3);S.src.playbackRate.setTargetAtTime(clamp(.7+Math.abs(T.v)/60,.7,1.35),t,.3);}
  if(mine){if(!TSND.in)TSND.in=ambLoop(SFX['train-ride']?'train-ride':SFX['train-inside']?'train-inside':'moor-wind');const I=TSND.in,v=Math.abs(T.v),tn=tunnelAt(T.s);if(I){I.g.gain.setTargetAtTime(W.mute?0:clamp(v/40,0,1)*(tn?1:SFX['train-ride']?.8:.55),t,.4);I.src.playbackRate.setTargetAtTime(clamp(.75+v/140,.75,1.3),t,.4);I.f.frequency.setTargetAtTime(tn?2200:SFX['train-ride']?6500:3500,t,.5);}
    /* over the joints: each bogie of the carriage you're in, a rail length apart */
    if(v>2&&v<(SFX['train-ride']?14:62)){const c=carAt(T,TRV.loc.foot[1]).c,j=Math.floor((T.s-c.z)/20);if(j!==TSND.j){TSND.j=j;const g=clamp(v/45,.2,1)*.34;if(SFX['rail-clack'])sfx('rail-clack',g);else sfx('step-wood',g*.22);}}}
  else if(TSND.in&&!trainOn('foot')&&!trainOn('bike'))TSND.in.g.gain.setTargetAtTime(0,t,.3);}

/* ================= riding on it ================= */
const railSay=(who,s,t)=>{toast(who,'"'+s+'"');HINT.t=t||4;};
const FARE=12,FARE_BIKE=8,tkId=(st,bike)=>'train-'+['n','s','e','w'][st]+(bike?'b':''),hasTicket=(st,bike)=>walletHas(tkId(st,1))||!bike&&walletHas(tkId(st,0));
const dropTicket=st=>{for(const b of[0,1])if(walletHas(tkId(st,b)))walletDrop(tkId(st,b));};
/* where you are in the train's own space, taken before it moves, and put back after */
const _tg={};
function trainGrab(){for(const who of['foot','bike']){_tg[who]=null;const k=TRV.on[who];if(k<0)continue;if(who==='foot'&&!P.foot){TRV.on.foot=-1;continue;}
    const T=TRN.L[k],p=who==='foot'?FT:P.pos,q=trainIn(T,p.x,p.z);if(!T.cars[0].x||Math.abs(q[0])>2.3||Math.abs(q[1])>36.5){TRV.on[who]=-1;if(who==='bike')TRV.strap=-1;continue;}      /* something else has moved you */
    const o=_tg[who]={T,q,dy:clamp((p.y??0)-trainOut(T,q[0],q[1])[1],-.25,.25)||0,yaw:q[2].yaw};if(who==='foot'&&CINE.sit){const s=CINE.sit;o.sit=[trainIn(T,s.x,s.z),trainIn(T,...s.from)];}}}
function trainSet(dt){for(const who of['foot','bike']){const o=_tg[who];if(!o)continue;const T=o.T;if(who==='bike'&&TRV.strap>=0&&P.foot)o.q=BSLOT[TRV.strap].concat(carAt(T,VAN_Z));const p=trainOut(T,o.q[0],o.q[1]),dw=turn_(0,p[3].yaw-o.yaw,1);TRV.loc[who]=[o.q[0],o.q[1]];
    if(who==='bike'){P.pos.set(p[0],p[1],p[2]);P.yaw=TRV.strap>=0&&P.foot?p[3].yaw:P.yaw+dw;if(P.foot||!T.open){P.v=P.rev=0;}continue;}
    const dx=p[0]-FT.x,dz=p[2]-FT.z;FT.x=p[0];FT.z=p[2];FT.y=p[1]+o.dy;FT.yaw+=dw;/* the floor carrying you: courier.js sees that for itself */
    if(o.sit){const s=CINE.sit,a=trainOut(T,o.sit[0][0],o.sit[0][1]),b=trainOut(T,o.sit[1][0],o.sit[1][1]);s.x=a[0];s.y=a[1];s.z=a[2];s.yaw+=dw;s.from=[b[0],b[2]];}}}
/* inside: walls, seats and counters, and the doors when they're open. Gives back [x,z,off] */
function walkTrain(T,who,x,z,r){const foot=who==='foot',C=carAt(T,z);
  for(const D of TDOORS)if(T.open&&(foot||D.van)&&x>1.33-r-.02&&Math.abs(z-D.z)<D.hw+.12){z=clamp(z,D.z-D.hw+(foot?.16:.42),D.z+D.hw-(foot?.16:.42));return[x,z,x>1.52];}
  if(!foot)return[clamp(x,-1.33+r,1.33-r),clamp(z,VAN_Z-6.4+r+.3,VAN_Z+6.4-r-.3),false];
  for(let n=0;n<2;n++)for(const[a,b,c,d]of TSOLID){if(z<c-r||z>d+r||x<a-r||x>b+r)continue;const l=x-(a-r),q=b+r-x,u=z-(c-r),v=d+r-z,m=Math.min(l,q,u,v);if(m===l)x=a-r;else if(m===q)x=b+r;else if(m===u)z=c-r;else z=d+r;}
  return[clamp(x,-1.33+r,1.33-r),clamp(z,-35.02+r,35.02-r),false];}
/* may you get on? Your ticket, your bike's, and your visa if you're off to Norvale */
function canBoard(who,T){const st=T.st,bike=who==='bike';if(st===0&&!visaOk())return'I need to see a visa before Norvale, sorry. The little office outside does them.';if(!hasTicket(st,bike))return bike&&hasTicket(st,0)?'The bike needs a ticket too. £'+FARE_BIKE+' at the ticket office.':'You\'ll need a ticket first. The ticket office is inside the station.';return'';}
let _railSaid=0;const sayOnce=(who,s)=>{const n=performance.now();if(n-_railSaid<4500)return;_railSaid=n;railSay(who,s);};
/* called wherever the ferry's rails would be. null when the railway has nothing to say about it */
function railHold(who,x,z){const x0=x,z0=z,foot=who==='foot',r=foot?.27:.55,out=(p)=>({x:p[0],z:p[1],hit:Math.hypot(p[0]-x0,p[1]-z0)>.002});
  let k=TRV.on[who];if(k>=0){const T=TRN.L[k];if(!foot&&(P.foot||TRV.strap>=0))return{x,z,hit:false};const q=trainIn(T,x,z),w=walkTrain(T,who,q[0],q[1],r);
    if(w[2]&&T.st>=0){TRV.on[who]=-1;TRV.pa=0;TRV.plat[who]=T.st;if(foot)FT.y=STNS[T.st].y;return{x,z,hit:false};}
    TRV.loc[who]=[w[0],w[1]];const p=trainOut(T,w[0],w[1]);return Math.hypot(w[0]-q[0],w[1]-q[1])<.001?{x,z,hit:false}:out([p[0],p[2]]);}
  const y=foot?FT.y??P.pos.y:P.pos.y;
  for(const S of STNS){if(Math.abs(x-S.x)>70||Math.abs(z-S.z)>70)continue;let[a,b]=stL(S,x,z);const pl=TRV.plat[who],m=foot?.34:.62,G=RGATES.find(g=>(foot||!g.foot)&&Math.abs(b-g.z)<g.hw-m*.6),ex=G?G.x:8.6,ok=G&&TRV.pass&&TRV.pass.k===S.k&&TRV.pass.w===G.w,cl=()=>{b=clamp(b,G.z-G.hw+m,G.z+G.hw-m);};
    const inside=pl===S.k?a>1&&a<ex+.5&&Math.abs(b)<41:a>1.62&&a<8.25&&Math.abs(b)<39.9;
    if(inside){TRV.plat[who]=S.k;const T=TRN.L.find(T=>T.st===S.k),D=T&&T.open&&a<1.72+r+.35&&TDOORS.find(D=>(foot||D.van)&&Math.abs(b-D.z)<D.hw+(foot?.1:.25)),dm=D?D.hw-(foot?.14:.45):0;
      if(G&&a>8.6-m-.05){cl();if(a>ex+.35)TRV.plat[who]=-1;}else a=Math.min(a,8.55-r);
      b=clamp(b,-39.7+r,39.7-r);
      if(D){const no=canBoard(who,T);if(!no){if(Math.abs(b-D.z)>dm){const w=D.z+Math.sign(b-D.z)*dm;b+=clamp(w-b,-.05,.05);if(Math.abs(b-w)>.02)a=Math.max(a,1.66+(foot?.1:.4));}if(a<1.46){TRV.on[who]=T.k;TRV.plat[who]=-1;TRV.leg=T.leg;TRV.loc[who]=[a,b];if(!foot)TRV.strap=-1;return{x,z,hit:false};}return out(stW(S,a,b));}if(a<1.80+r&&a<(TRV.pa??0))sayOnce('Guard',no);}TRV.pa=a-.002;
      a=Math.max(a,1.66+(foot?.1:.45));return out(stW(S,a,b));}
    if(pl===S.k)TRV.plat[who]=-1;
    if(a>.9&&a<ex+r&&Math.abs(b)<40+r&&y>S.y-2.5){
      if(G&&a>6){if(ok){cl();if(a<8.35)TRV.plat[who]=S.k;}else a=ex+r;}
      else{const q=8.6+r-a,e=40+r-Math.abs(b),l=a-.9;if(q<=e&&q<=l)a=8.6+r;else if(e<=l)b=Math.sign(b)*(40+r);else a=.9;}
      return out(stW(S,a,b));}}
  if(!STNS.some(S=>Math.abs(x-S.x)<=70&&Math.abs(z-S.z)<=70))TRV.plat[who]=-1;
  /* out on the line: the train wins, but kindly */
  for(const T of TRN.L){if(Math.abs(x-T.x)>70||Math.abs(z-T.z)>70)continue;const q=trainIn(T,x,z);if(Math.abs(q[0])<1.62+r&&Math.abs(q[1])<48.8&&y<q[2].y+.75){const s=q[0]<0?-1:1,p=trainOut(T,s*(1.7+r),q[1]);if(Math.abs(T.v)>2){if(foot&&P.foot&&Math.abs(T.v)>FNHIT)faint('hit');P.shake=.8;if(!foot)P.v=0;sfxAt('train-whistle',2.6,T.x,T.cars[0].y+3,T.z,5);sayOnce('Driver','Oi! Off the line!');}return out([p[0],p[2]]);}}
  return null;}
/* where the porter stands your bike: beside the way from the van to the gate, not in it, and pointing at the gate */
const BIKE_OUT=[4.4,-25.7],BIKE_YAW=-1.02;
/* set down on a platform, bike and all */
function setDown(st,why,both){const S=STNS[st];blackout(()=>{const foot=P.foot,by=trainOn('bike');TRV.on.foot=TRV.on.bike=TRV.strap=-1;CINE.sit=null;
    const p=stW(S,4.6,-22.5);if(by||!foot){const q=stW(S,...BIKE_OUT);P.pos.set(q[0],S.y,q[1]);P.yaw=S.rot+BIKE_YAW;P.v=P.rev=0;TRV.plat.bike=st;BORD.side.bike=st===1?'n':'a';}
    if(foot&&both!==false){FT.x=p[0];FT.z=p[1];FT.y=S.y;FT.yaw=S.rot+Math.PI;FT.pitch=0;TRV.plat.foot=st;BORD.side.foot=st===1?'n':'a';}lookYaw=lookPitch=0;if(why)railSay('Guard',why,4.6);});}
/* the porter brings your bike out if you've got off without it */
function bikeOff(st,say_){const S=STNS[st],q=stW(S,...BIKE_OUT);TRV.on.bike=TRV.strap=-1;P.pos.set(q[0],S.y,q[1]);P.yaw=S.rot+BIKE_YAW;P.v=P.rev=0;TRV.plat.bike=st;BORD.side.bike=st===1?'n':'a';if(say_)railSay('Porter',say_,4.4);}
function trainRide(dt,live){
  if(TRV.pass){const p=TRV.pass,who=P.foot?'foot':'bike',S=STNS[p.k],[a,b]=stL(S,bodyX(),bodyZ());p.t+=dt;if(p.t>40||Math.abs(a-8.6)>9||Math.abs(b-RGATE[p.w].z)>9||!p.out&&TRV.plat[who]===p.k&&a<7||p.out&&TRV.plat[who]<0&&a>10)TRV.pass=null;}
  /* on your way out it's opened for you */
  if(live&&!TRV.pass)for(const S of STNS){const who=P.foot?'foot':'bike';if(TRV.plat[who]!==S.k)continue;const[a,b]=stL(S,bodyX(),bodyZ()),G=RGATES.find(g=>(P.foot||!g.foot)&&Math.abs(b-g.z)<g.hw+.9);if(a>5.4&&G){const y=(P.foot?FT.yaw:P.yaw)-S.rot;if(-Math.sin(y)>.3)TRV.pass={k:S.k,w:G.w,t:34,out:true};}}
  if(!live)return;
  if(!told_near&&started)for(const S of STNS)if(Math.hypot(S.x-bodyX(),S.z-bodyZ())<170&&!aboardTrain()){told_near=true;if(MSG.step===9&&S.k>1&&!told('train2'))tell('dispatch',[S.k===3?'Trains to Larch Cross go from here, tunnels none, visas none.':'Two lines from that yard now. The far platform\'s for Portamare: no visa, no tunnel.','It\'s £'+FARE+' at the ticket office, and £'+FARE_BIKE+' more for the bike. '+(S.k===3?'Sit on the left going home.':'Sit on the right going out. There\'s a castle, a motorway from above, and then the sea.')]);if(MSG.step===9&&!told('train'+S.k)&&!S.k)tell('dispatch',['That\'s the station for Varnholt, over in Norvale. There\'s a train every five minutes or so.','It\'s £'+FARE+' at the ticket office, just inside, and £'+FARE_BIKE+' more for the bike. On foot you go straight through the hall. The bike has a gate of its own at the far end of the yard, right by the van.',(visaOk()?'Have your '+visaWord()+' ready for the officer.':'You\'d need a visa first, mind. The little office with the flag does them, right there.')]);}
  /* the bike's in the van but you aren't aboard */
  if(trainOn('bike')&&P.foot&&!trainOn('foot')){const T=TRN.L[TRV.on.bike],there=T.leg>TRV.leg;TRV.out+=dt;if(T.st>=0&&(there?TRV.out>4:T.left<TRAIN_SHUT+.4))bikeOff(T.st,there?'There you are. She\'s all yours.':'You\'ll be wanting this, then.');else if(T.st<0)bikeOff((T.k>>1)*2+((TRV.leg%2)+2)%2,'Yours, I think? She nearly went without you.');}else TRV.out=0;
  const T=aboardTrain();if(!T){TRV.said={};return;}
  if(P.warm!==undefined)P.warm=Math.min(100,P.warm+dt*1.1);
  const said=(k,f)=>{if(TRV.said[k+T.leg])return;TRV.said[k+T.leg]=1;f();},l2=(T.k>>1)*2,st=l2+(TRV.leg%2?0:1);
  /* carried on past where you were going, or on somewhere else altogether after a gap: you're put off where you meant to be */
  if(T.leg>TRV.leg+1||T.leg===TRV.leg+1&&(T.st<0||T.left<=TRAIN_SHUT+.2)){if(TRV.said.off!==T.leg){TRV.said.off=T.leg;setDown(st,'All change, please! This is '+STNS[st].name+'.');}return;}
  if(T.leg===TRV.leg+1){said('in',()=>{dropTicket(l2+((TRV.leg%2)+2)%2);for(const w of['foot','bike'])BORD.side[w]=st===1?'n':'a';if(!trainOn('bike'))BORD.side.bike=undefined;railSay('Conductor',STNS[st].name+'! All change, please.'+(trainOn('bike')&&P.foot?' Bikes are in the van, '+(st&1?'at the front.':'at the back.'):''),5);});return;}
  if(T.st>=0&&T.left<14)said('soon',()=>{if(P.foot)railSay('Conductor',st&1?'We\'re away in a moment. Sit by a window if you can.':'We\'re away in a moment. Find yourself a seat.',4);});
  if(T.st<0){const z=TRV.loc.foot[1];if(P.foot&&T.t>12&&TRV.clip!==T.leg&&T.condZ!==undefined&&(Math.abs(T.condZ-z)<1.7||T.t>70&&Math.abs(T.condZ-z)<6)){TRV.clip=T.leg;sfx('ticket-clip',.8);railSay('Conductor',pick(['Tickets, please. Lovely, thank you.',T.k>1?'Tickets, please. All in order. Sit on the right for the view.':'Tickets, please. All in order. Mind your elbows in the tunnel.','Thank you kindly. The buffet\'s in the middle coach.']),4);}
    if(l2){const p=TRV.said,go=(k,a,b,t)=>{if(T.s-RAIL2.base>a&&T.s-RAIL2.base<b)said(k,()=>railSay('Conductor',t,4.4));};go('castle',12600,13400,'Castelvento, up on its hill. There\'s a tower. There are a lot of stairs in the tower.');go('iron',15300,15900,'The iron bridge. Wave at the motorway, everybody.');if(st===3)go('sea',18000,18600,'If you look past the olives, that\'s the sea.');if(T.left<30)said('end',()=>railSay('Conductor',STNS[st].name+' next. '+STNS[st].name+'.',4));}
    else if(st&&T.s>RAIL.tunnels[0][1]-900)said('snow',()=>railSay('Conductor','Coming up to Varnholt. Watch the windows.',4));else if(!st&&T.left<34)said('home',()=>railSay('Conductor','Larch Cross next. Larch Cross.',4));}}
let told_near=false;

const inVan=()=>TRV.loc.foot[1]<VAN_Z+6.6;
/* ---- the gate, the buffet, and tickets (the ticket office itself is in stationhall.js) ---- */
function railSpot(){if(!started||P.inside)return null;const x=bodyX(),z=bodyZ(),T=aboardTrain();
  if(T){if(!P.foot)return P.v<1.5?{w:'strap',T}:null;const[a,b]=TRV.loc.foot,c=CARS[3];if(trainOn('bike')&&T.open&&T.leg>TRV.leg&&inVan())return{w:'ride',T};if(!CINE.sit&&a<.1&&b>c.z+2.2&&b<c.z+7.5)return{w:'buffet',T};return null;}
  return null;}
function railPrompt(){const q=railSpot();if(!q||HOLD.on)return'';if(q.w==='strap')return'B: Get off, and we\'ll strap the bike down';if(q.w==='ride')return'B: Unstrap the bike and get on';return'E: Order at the counter';}
function railUse(){const q=railSpot();if(!q||q.w==='strap'||q.w==='ride'||HOLD.on)return false;if(q.w==='buffet'){cafeMenu('The Buffet Car');return true;}
  return false;}
/* the officer in the booth by the bike gate, and the one at his desk by the platform door: which of them you're in front of, and what he wants to see.
   For Norvale that's your visa and your ticket, both on the phone at once; coming home, your ticket. The rest is js/border.js */
CHKAT.push(()=>{if(!started||trainOn(P.foot?'foot':'bike'))return null;const H=P.inside&&P.inside.stn;if(P.inside&&!H)return null;const x=bodyX(),z=bodyZ(),q=H?null:stnAt(x,z,1.2),S=H||q&&q.S;if(!S||!S.offs)return null;const[a,b]=stL(S,x,z),G=H?RGATE.hall:RGATE.bike,bike=!P.foot;
  if(TRV.plat[P.foot?'foot':'bike']>=0||TRV.pass&&TRV.pass.k===S.k&&TRV.pass.w===G.w)return null;if(H?a>11.6||Math.abs(b-G.z)>1.7:a<8.55||a>15||Math.abs(b-G.z)>2.6)return null;
  const o=S.offs.find(o=>o.w===G.w);if(!o)return null;const st=S.k,vis=st!==0||visaOk(),tk=hasTicket(st,bike),[X,Z]=stW(S,o.at[0],o.at[2]),Y=S.y+o.at[1],c=()=>WALLET.find(c=>c.id===tkId(st,1))||WALLET.find(c=>c.id===tkId(st,0));
  return{id:'stn'+st+G.w,at:[[X,Y+1.5,Z,.94],[X,Y+.9,Z,.94]],seen:H?'the officer at the desk':'the officer in the booth',word:st?'ticket':visaWord()+' and ticket',ok:vis&&tk,no:'E: Speak to the officer',
    ask(){if(!vis){railSay('Officer','No visa? Then I can\'t let you on the platform, I\'m afraid. But the little office with the flag, '+(H?'out of the front door and along to the left':'just the other side of me')+', will do you one while you wait.',5.2);told('novisa');}
      else railSay('Officer',bike&&hasTicket(st,0)?'The bike needs a ticket as well. £'+FARE_BIKE+' at the ticket office.':H?'You\'ll want a ticket first. The window\'s just there, at the end of the hall.':'You\'ll want a ticket first. The ticket office is in the hall, by the front door.',4.4);},
    show:()=>{const k=c();return!!k&&showDoc((g,W_,H_)=>{if(st)docCard(g,W_,66,470,k);else{const h=docVisa(g,W_,66,W_-110);docCard(g,W_,66+h+16,H_-66-h-16-44,k);}});},
    done(){o.o.nod=1.1;TRV.pass={k:st,w:G.w,t:0};sfx('ticket-clip',.6);
      railSay('Officer',H?(st>1?pick(['Lovely. Straight through.','All in order. Bring me back a lemon.','Thank you. Mind the step.']):st?pick(['Thank you. Safe home.','Lovely. Straight through, and mind the step.','All in order. Come back when there\'s more snow.']):told('norvale')?pick(['That\'s all in order. Straight through.','You again! Mind the step.','Lovely photo. Sit on the right for the lake.','Thank you. Through you go.']):'First time? Welcome. Straight through, and any door you like.')
        :st>1?pick(['Lovely. The van\'s right in front of you.','All in order. Straight over, and mind the step.','Thank you. Straight up into the van.']):st?pick(['Thank you. Safe home. Straight up into the van.','Lovely. The van\'s right in front of you.','All in order. Come back when there\'s more snow.']):told('norvale')?pick(['That\'s all in order. The van\'s straight ahead.','You again! Straight over, and mind the step.','Lovely photo. Sit on the right for the lake.','Thank you. Through you go.']):'First time? Welcome aboard. Follow the arrows, straight up into the van.',4.8);}};});
function ticketMenu(S){const to=stOther(S.k).name,st=S.k,n=nextTrain(st,TRN.t),L=[],buy=(bike,cost)=>()=>{if(P.cash<cost){toast('Not enough cash');return;}P.cash-=cost;ledger('Train to '+to,-cost);dropTicket(st);
    walletAdd({id:tkId(st,bike),title:'Single to '+to,sub:bike?'You and your bike':'Bring nothing bigger than a cheese',rows:[['From',S.name],['Good for','Any train'],['Fare','£'+(FARE+(bike?FARE_BIKE:0))]],col:stCol(st^1)});sfx('ticket-print',.7);closeBoard();note('Wallet','Your ticket to '+to+' is in here');if(bike&&!told('vanload'))tell('dispatch',['Taking the bike on the train? It has its own gate, at the far end of the yard. Hold your phone up to the officer in the booth, then ride straight over the platform and up into the van.','Press {b} once you\'re in and they\'ll strap it down for you.']);
    railSay('Clerk',st===0&&!visaOk()?'There you go. You\'ll need a visa as well, mind. The little office with the flag does them: out of the front door and left.':(n.board<=0?'She\'s in now, so don\'t hang about.':'Next one\'s in '+mmss(n.board)+'.')+(bike?' Bikes go in by the side gate, at the end of the yard.':' The platform door\'s just behind you.')+(st?'':' Have your '+visaWord()+' ready.'),4.4);};
  const has=hasTicket(st,1)?2:hasTicket(st,0)?1:0;
  if(has<1){L.push({label:'Single to '+to,sub:'Just you',price:'£'+FARE,act:buy(0,FARE)},{label:'Single with your bike',sub:'It rides in the van, strapped down',price:'£'+(FARE+FARE_BIKE),act:buy(1,FARE+FARE_BIKE)});}
  else if(has<2)L.push({label:'Add your bike',sub:'It rides in the van, strapped down',price:'£'+FARE_BIKE,act:buy(1,FARE_BIKE)});
  L.push({label:'When\'s the next one?',sub:st>1?'It takes about five minutes, with a bridge and a view':'It takes about four minutes, tunnel and all',act:()=>{closeBoard();const q=nextTrain(st,TRN.t);railSay('Clerk',q.board<=0?'It\'s standing there now. It leaves in '+mmss(q.go)+'.':'It\'ll be in at '+railClock(hourOf(clockS()+q.board))+', which is '+mmss(q.board)+' from now.',4.4);}});
  if(has&&n.board>25&&![...COOP.peers.values()].some(awake))L.push({label:'Wake me when it\'s in',sub:'There\'s a stove in the waiting room',act:()=>{closeBoard();const s=nextTrain(st,TRN.t).board-3;if(s<5)return;blackout(()=>{clockSkip(s);if(P.job&&P.job.going)P.job.left-=s;P.warm=100;railSay('Clerk','Wakey wakey. That\'s her coming in now.',4);});}});
  if(!st&&!visaOk())L.push({label:'Do I need anything else?',sub:'For Norvale',act:()=>{closeBoard();railSay('Clerk','A visa. The little office with the flag does them: out of the front door and left. £'+VISA_FEE+'.',4.6);}});
  if(RAIL2.len&&(st===0||st===2))L.push({label:'What about '+STNS[st?1:3].name+'?',sub:'That\'s the other one',act:()=>{closeBoard();railSay('Clerk','Straight across the yard. It\'s the building looking at this one.',4.2);}});
  openMenu('Tickets: '+S.name,L);}

/* ---- joins to the rest of the game: each of these does what it always did, unless you're on the railway ---- */
{const f=holdOnFerry;holdOnFerry=(who,x,z,R)=>railHold(who,x,z)||f(who,x,z,R);}
{const f=borderHold;borderHold=(x,z,R,who)=>{if(who&&(trainOn(who)||TRV.plat[who]>=0)){BORD.side[who]=z<NZ?'n':'a';return{x,z,hit:false};}return f(x,z,R,who);};}
{const f=borderPrompt;borderPrompt=()=>railPrompt()||f();}
{const f=borderUse;borderUse=()=>railUse()||f();}
{const f=homeWalk;homeWalk=(x,z,px,pz)=>trainOn('foot')?{x,z}:f(x,z,px,pz);}
{const f=collideWorld;collideWorld=(x,z,R,y)=>trainOn('bike')&&!P.foot&&Math.hypot(x-P.pos.x,z-P.pos.z)<1?{x,z,hit:null}:f(x,z,R,y);}
{const f=footing;footing=()=>trainOn('foot')?['step-wood',.34]:!P.inside&&stnAt(FT.x,FT.z)?['step-pave',.32]:f();}
{const f=truckWay;truckWay=()=>trainOn('bike')?null:f();}
{const f=truck;truck=()=>{if(aboardTrain()||trainOn('bike')){tell('recovery',['We can\'t get a truck on the train, love. Ring us when you\'re off it.']);return;}f();};}
{const f=jumpToMate;jumpToMate=()=>{const m=[...COOP.mates.values()][0];if(aboardTrain()){toast('Wait till you\'re off the train');return;}if(m&&(m.s.tf>=0||m.s.tb>=0&&!m.s.foot)){toast(m.name+' is on the train','Catch the next one, or meet them at the station');return;}f();};}
{const f=toggleFoot;toggleFoot=()=>{
  if(P.foot&&trainOn('foot')){const T=TRN.L[TRV.on.foot];if(paused||boardOpen)return;const van=trainOn('bike')&&inVan();if(!van){toast(trainOn('bike')?'Your bike\'s in the van':'Your bike isn\'t aboard');return;}if(!T.open){toast('Leave it strapped for now','You can ride it off when the doors open');return;}
    CINE.sit=null;P.pos.set(FT.x,FT.y,FT.z);f();if(P.foot){const q=trainOut(T,...BSLOT[Math.max(0,TRV.strap)]);P.pos.set(q[0],q[1],q[2]);return;}TRV.strap=-1;TRV.on.foot=-1;const p=trainOut(T,-.45,VAN_Z);P.pos.set(p[0],p[1],p[2]);P.yaw=p[3].yaw-Math.PI/2;P.v=P.rev=0;return;}
  const was=P.foot;f();if(was||!P.foot||!trainOn('bike'))return;
  /* off the bike in the van: it's put in a place of its own, clear of anybody else's */
  const T=TRN.L[TRV.on.bike],free=BSLOT.findIndex(([x,z])=>{const q=trainOut(T,x,z);return![...COOP.mates.values()].some(m=>Math.hypot(m.x-q[0],m.z-q[2])<1.3);}),i=Math.max(0,free),q=trainOut(T,...BSLOT[i]);TRV.strap=i;P.pos.set(q[0],q[1],q[2]);P.yaw=q[3].yaw;
  const w=trainOut(T,.12,VAN_Z+(BSLOT[i][1]>VAN_Z?1.6:-1.6));TRV.on.foot=TRV.on.bike;FT.x=w[0];FT.z=w[2];FT.y=w[1];FT.yaw=q[3].yaw+Math.PI;FT.pitch=0;sfx('step-wood',.8);railSay('Guard','Strapped down. '+(MSG.told.van?'Seats are through the end door.':'She won\'t go anywhere. Seats are through the end door, and don\'t forget her at the other end.'),4.6);told('van');};}
{const d0=deckAt;deckAt=(x,z,y)=>{for(const T of TRN.L){if(Math.abs(x-T.x)>60||Math.abs(z-T.z)>60)continue;const q=trainIn(T,x,z);if(Math.abs(q[1])<35.6&&Math.abs(q[0])<(TRV.on.bike===T.k&&!P.foot?3:1.6)&&(y===undefined||y>q[2].y+FL-.95))return carPoint(q[2],q[0],FL,q[1]-q[2].c.z)[1];}return d0?d0(x,z,y):null;};}
/* rain and snow stay outside, but you can still see them through the windows */
const TCAR={uCar:{value:new THREE.Vector4(0,-9e4,0,1)}},TCAR_GL='uniform vec4 uCar;float inCar(vec3 w){vec2 d=w.xz-uCar.xy;return step(abs(dot(d,uCar.zw)),21.)*step(abs(dot(d,vec2(-uCar.w,uCar.z))),1.62);}\n';
{const m=SNOWF.material;m.uniforms.uCar=TCAR.uCar;m.vertexShader=TCAR_GL+m.vertexShader.replace('vec4 v=viewMatrix*vec4(q+cam,1.);','a*=1.-inCar(q+cam);vec4 v=viewMatrix*vec4(q+cam,1.);');
 rainMat.onBeforeCompile=sh=>{sh.uniforms.uCar=TCAR.uCar;sh.vertexShader=TCAR_GL+'varying float vIn;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvIn=inCar(position);');sh.fragmentShader='varying float vIn;\n'+sh.fragmentShader.replace('void main() {','void main() {if(vIn>.5)discard;');};}
{const f=boatCover;boatCover=(x,z)=>{if(f&&f(x,z))return true;if(TRV.sky)return false;const T=aboardTrain();if(!T)return false;const q=trainIn(T,x,z);return Math.abs(q[0])<1.5&&Math.abs(q[1])<35;};}
{const f=updateSnow;updateSnow=(dt,cw)=>{const T=aboardTrain();TRV.sky=!!T;f(dt,cw);TRV.sky=false;if(T){const C=carAt(T,P.foot?TRV.loc.foot[1]:VAN_Z);TCAR.uCar.value.set(C.x,C.z,-Math.sin(C.yaw),-Math.cos(C.yaw));if(tunnelAt(T.s-C.c.z)){SNOWF.visible=false;rainL.visible=false;}}else TCAR.uCar.value.set(0,-9e4,0,1);};}
/* the land is made ready ahead of the train. In the tunnel, where there's nothing to see, it's the country at the far end */
{const f=updateTerrain;updateTerrain=(x,z,ms)=>{const T=aboardTrain();if(T&&T.st<0&&Math.hypot(x-T.x,z-T.z)<90){const d=T.dir,q=T.k<2&&RAIL.tunnels[0];
    if(q&&T.s>q[0]+260&&T.s<q[1]-260||q&&(d>0?T.s>=q[1]-260&&T.s<q[1]:T.s<=q[0]+260&&T.s>q[0])){const p=railP(clamp(d>0?q[1]+120:q[0]-120,0,RAIL.len));f(p.x,p.z,ms>50?ms:9);return;}
    const p=railP(railClamp(T.k>>1,T.s)),l=6*Math.abs(T.v)*.9;x+=p.tx*d*Math.min(250,l);z+=p.tz*d*Math.min(250,l);}f(x,z,ms);};}
/* where your eyes are: leaning with the carriage, sitting or standing. The seats near you go to sit.js as you pass them */
{const f=updateSit;updateSit=(dt,live)=>{const T=P.foot&&aboardTrain();if(T)SITS.t=1;f(dt,live);if(!T||TRV.on.foot<0)return;
  const s=CINE.sit,q=s?trainIn(T,s.x,s.z):trainIn(T,FT.x,FT.z),C=q[2],h=s?1.17:1.65+gaitEye()+(FT.hop||0),y=s?s.yaw-C.yaw:0,p=carPoint(C,q[0]-(s?Math.sin(y)*.1:0),FL+h,q[1]-C.c.z-(s?Math.cos(y)*.1:0)),a=FT.yaw-C.yaw,c=Math.cos(a),n=Math.sin(a);
  rig.position.set(p[0],p[1],p[2]);leanG.rotation.x=C.pitch*c-C.roll*n;leanG.rotation.z=C.pitch*n+C.roll*c;
  SITS.list=[];if(!s)TSEATS.forEach((o,i)=>{if(Math.abs(o.z-q[1])<2.4&&!T.taken.has(i)){const w=trainOut(T,o.x,o.z);SITS.list.push({x:w[0],y:w[1],z:w[2],yaw:w[3].yaw+o.yaw,open:false});}});};}

/* ---- riding with a mate: key R, [bike on train, you on train, gate open at: the station, and 2 more if it's the hall's]. Positions are given in the train's space ---- */
function trainState(s,r1){const b=TRV.on.bike,f=P.foot?TRV.on.foot:-1,g=TRV.pass?gateNo(TRV.pass.k,RGATE[TRV.pass.w].n):-1;s.R=b>=0||f>=0||g>=0?[b,f,g]:null;
  if(b>=0){const q=trainIn(TRN.L[b],P.pos.x,P.pos.z);s.p[0]=r1(q[0],100);s.p[2]=r1(q[1],100);s.p[3]=r1(turn_(0,P.yaw-q[2].yaw,1),1000);}
  if(f>=0){const q=trainIn(TRN.L[f],FT.x,FT.z);s.p[9]=r1(q[0],100);s.p[11]=r1(q[1],100);s.p[12]=r1(turn_(0,(CINE.sit?CINE.sit.yaw:FT.yaw)-q[2].yaw,1),100);}}
function trainHeard(st,a){const ok=v=>Number.isInteger(v)&&v>=0&&v<TRN.L.length?v:-1;st.tb=st.tf=st.gate=-1;if(!Array.isArray(a))return;st.tb=ok(a[0]);st.tf=ok(a[1]);st.gate=Number.isInteger(a[2])&&a[2]>=0&&a[2]<8?a[2]:-1;
  if(st.tb>=0)st.tbl=[clamp(st.x,-2,2),clamp(st.z,-36,36),st.yaw];if(st.tf>=0)st.tfl=[clamp(st.fx,-2,2),clamp(st.fz,-36,36),st.fyaw];}
function trainDeck(s){if(s.tb>=0){const p=trainOut(TRN.L[s.tb],s.tbl[0],s.tbl[1]);s.x=p[0];s.y=p[1];s.z=p[2];s.yaw=p[3].yaw+s.tbl[2];if(TRN.L[s.tb].st<0)s.v=0;}if(s.tf>=0){const p=trainOut(TRN.L[s.tf],s.tfl[0],s.tfl[1]);s.fx=p[0];s.fy=p[1];s.fz=p[2];s.fyaw=p[3].yaw+s.tfl[2];}}
/* the train carries your mate along between one word from them and the next */
function trainMate(m,s){if(m.tb>=0&&m.tb===s.tb&&m.tbq){const p=trainOut(TRN.L[s.tb],m.tbq[0],m.tbq[1]);m.x=p[0];m.y=p[1];m.z=p[2];m.yaw=p[3].yaw+m.tbq[2];}if(m.tf>=0&&m.tf===s.tf&&m.tfq){const p=trainOut(TRN.L[s.tf],m.tfq[0],m.tfq[1]);m.fx=p[0];m.fy=p[1];m.fz=p[2];m.fyaw=p[3].yaw+m.tfq[2];}m.tb=s.tb??-1;m.tf=s.tf??-1;}
function trainMateEnd(m){if(m.tb>=0){const q=trainIn(TRN.L[m.tb],m.x,m.z);m.tbq=[q[0],q[1],m.yaw-q[2].yaw];}if(m.tf>=0){const q=trainIn(TRN.L[m.tf],m.fx,m.fz);m.tfq=[q[0],q[1],m.fyaw-q[2].yaw];}}
