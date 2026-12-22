/* ---------- walk-in buildings: café, depot, games shop ----------
   Hollow shells with a doorway; the room inside is flat unlit colours and only drawn when you're near. */
const SHELLS=[];const SW=18,SD=14,SH=5,ID=12,IH=4.2;
function boardTex(lines,bg,fg,w=512,h=160){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  lines.forEach((l,i)=>{g.font=(i?'700 30px':'italic 900 46px')+' Rubik, sans-serif';g.fillText(l,w/2,h*(i+1)/(lines.length+1));});return new THREE.CanvasTexture(c);}
const STYLE={
  cafe:{ext:0xc8643c,awn:0xf3e6c8,signC:'#ffd98a',floor:0x6b4a33,ceil:0xf0e6d6,back:0xe8d6b8,side:0xd8c4a4,front:0xcbb796,counter:0x5a3a28,top:0x2e2e2e},
  depot:{ext:0x4a5a7a,awn:0xffb347,signC:'#ffb347',floor:0x5a5d66,ceil:0xd0d4dc,back:0x8a9099,side:0x7a808a,front:0x747a84,counter:0x3a4a6a,top:0x22252e},
  games:{ext:0x5a3db8,awn:0xff5fa8,signC:'#5fe3ff',floor:0x1e1836,ceil:0x15102a,back:0x2a2050,side:0x241a46,front:0x201840,counter:0x3a2a7a,top:0xff5fa8}};
/* ---------- Pixel Pit high-score board (one canvas, shown in every shop) ---------- */
const LB_LOCALS=[['Gus at the depot',.9],['Mo from Kestrel Bay',.75],['Fenmoor Phil',.6],['Larch Cross Lou',.45],['Brannock Bea',.3]];
const lbC=document.createElement('canvas');lbC.width=512;lbC.height=640;const lbT=new THREE.CanvasTexture(lbC);
function drawLeaderboard(){
  try{GAMES;BEST;}catch(_){return;}   /* phone.js not loaded yet: main draws it at start */
  const g=lbC.getContext('2d');g.fillStyle='#120c26';g.fillRect(0,0,512,640);
  g.strokeStyle='#5fe3ff';g.lineWidth=6;g.strokeRect(8,8,496,624);
  g.fillStyle='#ff5fa8';g.font='900 40px Rubik, sans-serif';g.textAlign='center';g.fillText('HIGH SCORES',256,62);
  let y=104;
  for(const id in GAMES){
    /* the locals' scores are fixed per game, so the board stays the same in every shop */
    let seed=0;for(const ch of id)seed=(seed*31+ch.charCodeAt(0))%997;
    const top=[10,25,40][Object.keys(GAMES).indexOf(id)%3]+seed%17;
    const rows=LB_LOCALS.slice(0,3).map(([n,f],i)=>[n,Math.max(1,Math.round(top*f))]);
    if(BEST[id])rows.push(['YOU',BEST[id]]);rows.sort((a,b)=>b[1]-a[1]);
    g.fillStyle='#5fe3ff';g.font='800 28px Rubik, sans-serif';g.textAlign='left';g.fillText(GAMES[id].name.toUpperCase(),30,y);y+=10;
    rows.slice(0,4).forEach(([n,s],i)=>{y+=34;const me=n==='YOU';g.fillStyle=me?'#ffb347':'#f3f3f3';g.font=(me?'800 ':'600 ')+'24px Rubik, sans-serif';
      g.textAlign='left';g.fillText((i+1)+'. '+n,44,y);g.textAlign='right';g.fillText(String(s),480,y);});
    y+=44;
  }
  lbT.needsUpdate=true;
}
/* ---- rooms ----
   The whole inside of a shop is one mesh with one material: the shader lights it from the room's own
   lamps and the windows, and paints boards, carpet, plaster and screens by style number.
   0 plain 1 floorboards 2 concrete 3 arcade carpet 4 panelling 5 plaster 6 glowing 7 wood 8 tiles 9 metal 10 arcade screen */
function roomMat(o){return new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,uniforms:{uNight:FX.night,uTime:FX.time,uAmb:{value:new THREE.Color(o.amb)},uLC:{value:new THREE.Color(o.lamp)},uL:{value:o.lamps.map(l=>new THREE.Vector4(...l))}},
  vertexShader:'attribute vec4 fA;varying vec3 vP,vN,vC;varying float vS,vK;void main(){vP=position;vN=normal;vC=color;vS=fA.z;vK=fA.w;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uNight,uTime;uniform vec3 uAmb,uLC;uniform vec4 uL[${o.lamps.length}];varying vec3 vP,vN,vC;varying float vS,vK;${GLSL_NOISE}
  void main(){vec3 c=vC,p=vP,n=normalize(vN);if(!gl_FrontFacing)n=-n;float s=floor(vS+.5),glow=0.,sp=0.;vec2 fl=p.xz,wl=abs(n.x)>abs(n.z)?vec2(p.z,p.y):vec2(p.x,p.y);
   if(s==1.){float r=floor(p.x/.19),z=p.z+h21(vec2(r,3.))*4.,k=floor(z/1.9);c*=.78+.34*h21(vec2(r,k))+.16*vn(vec2(p.x*38.,p.z*2.2));float a=fwidth(p.x)/.19;vec2 e=abs(fract(vec2(p.x/.19,z/1.9))-.5);c*=1.-.55*max(smoothstep(.47-a,.5,e.x)*smoothstep(.8,.2,a),smoothstep(.497,.5,e.y));sp=.18;}
   else if(s==2.){c*=.80+.22*vn(fl*.9)+.14*vn(fl*5.)+.05*vn(fl*40.);c*=1.-.14*smoothstep(.55,.95,vn(fl*1.7+8.)*.7+vn(fl*6.)*.3);vec2 e=abs(fract(fl/3.4)-.5);c*=1.-.4*smoothstep(.494,.5,max(e.x,e.y));sp=.10;}
   else if(s==3.){c*=.8+.2*vn(fl*30.);vec2 g=fl/.95,i=floor(g),q=fract(g)-.5;float h=h21(i),t=h*6.28;q=mat2(cos(t),sin(t),-sin(t),cos(t))*q;vec3 cc=h<.33?vec3(.95,.25,.55):h<.66?vec3(.2,.75,.9):vec3(.98,.75,.2);
     float m=fract(h*7.)<.4?smoothstep(.03,.0,abs(length(q)-.2)-.025):fract(h*7.)<.7?smoothstep(.02,.0,max(abs(q.x)*1.7+q.y,-q.y)-.17):smoothstep(.02,.0,abs(q.y-.06*sin(q.x*24.))-.03)*step(abs(q.x),.32);c=mix(c,cc*.62,m);}
   else if(s==4.){float a=fwidth(wl.x)/.14;c*=1.-.35*smoothstep(.45-a,.5,abs(fract(wl.x/.14)-.5))*smoothstep(.8,.2,a);c*=.93+.1*vn(vec2(wl.x*30.,wl.y*3.));}
   else if(s==5.)c*=.96+.06*vn(wl*1.4)+.03*vn(wl*14.);
   else if(s==6.)glow=1.;
   else if(s==7.){c*=.82+.30*vn(vec2(p.x*3.+p.y*31.,p.z*3.+p.y*7.))+.08*vn(p.xz*40.);sp=.16;}
   else if(s==8.){vec2 q=wl/vec2(.2,.1);q.x+=.5*mod(floor(q.y),2.);vec2 a=fwidth(q),e=abs(fract(q)-.5);c*=(.94+.1*h21(floor(q)))*(1.-.3*max(smoothstep(.45-a.x,.5,e.x),smoothstep(.41-a.y,.5,e.y))*smoothstep(.9,.2,max(a.x,a.y)));sp=.25;}
   else if(s==9.){c*=.9+.12*vn(p.xy*3.+p.z);sp=.3;}
   else if(s==10.){glow=1.;vec2 q=vec2(fract(vK),fract(vS*0.));float g=floor(vK/10.);vec2 u=fl;u=wl*vec2(1.,1.);vec2 cell=floor(u*22.),f=fract(u*22.);float t=floor(uTime*3.+g*7.);vec3 bg=mix(vec3(.02,.03,.10),vec3(.05,.02,.10),fract(g*.37));
     float rowm=step(.55,h21(vec2(cell.x+floor(t*.5)*step(.5,fract(cell.y*.5)),cell.y+g*13.)))*step(.5,fract(cell.y*.5+.25));vec3 sc=clamp(abs(mod((cell.y*.13+g*.21)*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.);c=bg+sc*rowm*smoothstep(.5,.35,max(abs(f.x-.5),abs(f.y-.5)))*.9;c*=.85+.15*sin(p.y*420.);c+=vec3(.05,.07,.12);}
   if(glow>.5){gl_FragColor=vec4(c,1.);return;}
   vec3 L=uAmb*(.72+.28*n.y);vec3 V=normalize(cameraPosition-(vec3(0.)));
   for(int i=0;i<${o.lamps.length};i++){vec3 d=uL[i].xyz-p;float r2=dot(d,d),r=sqrt(r2);float nl=clamp(dot(n,d/r)*.85+.15,0.,1.);L+=uLC*uL[i].w*nl/(1.+r2*.16);if(sp>0.&&n.y>.9){vec3 q=vec3(uL[i].x,0.,uL[i].z)-vec3(p.x,0.,p.z);L+=uLC*uL[i].w*sp*exp(-dot(q,q)*.9);}}
   /* daylight falling in through the two front windows */
   for(int k=0;k<2;k++){vec3 d=vec3(k==0?-5.:5.,1.9,6.9)-p;float r2=dot(d,d);float nl=clamp(dot(n,normalize(d)),0.,1.);L+=vec3(.86,.93,1.)*(1.-uNight)*.95*nl/(1.+r2*.22);}
   if(n.y>.9&&p.y<.2){float px=min(abs(abs(p.x)-5.),9.);L+=vec3(1.,.93,.78)*(1.-uNight)*.38*smoothstep(2.4,2.1,px)*smoothstep(3.1,3.6,p.z)*smoothstep(6.4,6.,p.z);}
   /* corners and undersides gather shade */
   float ao=smoothstep(0.,.9,p.y+.25)*.22+.78;ao*=mix(.72,1.,smoothstep(0.,1.1,min(8.62-abs(p.x)+(abs(n.x)>.7?9.:0.),6.66-abs(p.z)+(abs(n.z)>.7?9.:0.))));ao*=mix(.80,1.,smoothstep(0.,.7,4.2-p.y+(n.y<-.7?9.:0.)));if(p.y<.35&&n.y<.5)ao*=.66+.34*smoothstep(0.,.35,p.y);
   vec3 o=c*L*ao;o=mix(o,1.-exp(-o*1.25),smoothstep(.45,1.1,max(o.r,max(o.g,o.b))));gl_FragColor=vec4(o,1.);}`});}
/* builder for a room: GB with a current style, plus helpers for furniture. rot turns a piece about its own spot */
class Room extends GB{
  constructor(){super(true);this.fd=[0,0,0,0];this.sh=[];this.people=[];this.solids=[];}
  st(n,k){this.fd=[0,0,n,k||0];return this;}
  shade(x,z,w,d,o){const m=this.m;let X=x,Z=z,W=w,D=d;if(m){X=x*m.co+z*m.si+m.x;Z=-x*m.si+z*m.co+m.z;if(Math.abs(m.si)>.7){W=d;D=w;}}this.sh.push([X,Z,W,D,o||.55]);}
  solid(x,z,hw,hd){this.solids.push([x-hw,x+hw,z-hd,z+hd]);}
  /* a wooden chair facing -z */
  chair(x,z,rot,c){this.at(x,0,z,rot).st(7);const C=c||0x6e452b;for(const a of[-.18,.18])for(const b of[-.18,.18])this.tube([a*1.05,.03,b*1.05],[a,.44,b],.016,.02,5,C);this.box(-.21,.44,-.21,.21,.475,.21,C,true);for(const a of[-.18,.18])this.tube([a,.46,.19],[a*.95,.92,.25],.018,.016,5,C);this.box(-.19,.80,.225,.19,.90,.25,C,true);this.box(-.19,.62,.21,.19,.68,.235,C,true);this.shade(0,0,.75,.75,.4);this.m=null;}
  roundTable(x,z,r,c){this.at(x,0,z,0).st(9);this.tube([0,.02,0],[0,.74,0],.035,.035,8,0x2b2b2e);this.tube([0,.0,0],[0,.035,0],.24,.22,14,0x2b2b2e,true);this.st(7);this.tube([0,.735,0],[0,.77,0],r,r,22,c||0x9a6a42,true);this.shade(0,0,r*2.6,r*2.6,.5);this.m=null;this.solid(x,z,r*.8,r*.8);}
  parcel(x,y,z,w,h,d,rot,c){this.at(x,y,z,rot).st(0);const C=new THREE.Color(c||0xb98a58);this.box(-w/2,0,-d/2,w/2,h,d/2,C);const t=C.clone().multiplyScalar(1.22);this.box(-.028,h,-d/2-.002,.028,h+.003,d/2+.002,t);this.box(-.028,h*.7,d/2,.028,h,d/2+.003,t);this.box(-.028,h*.7,-d/2-.003,.028,h,-d/2,t);this.box(w*.08,h*.22,d/2,w*.38,h*.52,d/2+.004,0xe9e6dc);this.box(-w*.38,h*.22,-d/2-.004,-w*.08,h*.52,-d/2,0xe9e6dc);this.m=null;}
  pendant(x,z,y,c){this.at(x,0,z,0).st(0);this.tube([0,y+.18,0],[0,IH,0],.007,.007,4,0x1c1c1c);this.st(9);this.tube([0,y,0],[0,y+.2,0],.22,.05,16,c||0x26392f);this.st(6);this.tube([0,y+.01,0],[0,y+.06,0],.07,.05,8,0xffe2ae,true);this.quadDisc(0,y+.03,0,.17,0xffd08a);this.m=null;}
  quadDisc(x,y,z,r,c){const C=_gc.set(c).clone(),k=this.k;this.v(x,y,z,0,-1,0,C);for(let i=0;i<=14;i++){const a=i/14*6.2832;this.v(x+Math.cos(a)*r,y,z+Math.sin(a)*r,0,-1,0,C);if(i)this.i.push(k,k+i,k+i+1);}}
  plant(x,z,h,r){this.at(x,0,z,0).st(0);this.tube([0,0,0],[0,.38,0],.15,.20,12,0xb06a45);this.tube([0,.34,0],[0,.345,0],.18,.18,12,0x33251b,true);
    for(let k=0;k<13;k++){const a=k*2.4,q=.12+.28*r(),H=h*(.6+.4*r()),tip=[Math.cos(a)*q*1.6,.38+H,Math.sin(a)*q*1.6],mid=[Math.cos(a)*q*.8,.38+H*.62,Math.sin(a)*q*.8],w=.05+.03*r(),wx=-Math.sin(a)*w,wz=Math.cos(a)*w,c=_gc.setRGB(.20+.10*r(),.38+.14*r(),.17).clone();this.quad([0,.36,0],[mid[0]+wx,mid[1],mid[2]+wz],tip,[mid[0]-wx,mid[1],mid[2]-wz],c);}this.shade(0,0,.9,.9,.5);this.m=null;}
  /* something flat with a picture on it goes in as its own little mesh */
}
const picMesh=(g,tex,w,h,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);return m;};
const canTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{f(g,w,h);t.needsUpdate=true;});return t;};
/* small framed views of Aldmoor for the café walls */
const _pics={};
function landscapeTex(k){return _pics[k]||(_pics[k]=canTex(256,192,(g,w,h)=>{const r=mulberry(k*31+4),S=[['#f0b48a','#7a86b8'],['#a9cbe0','#e8e2cf'],['#3a3560','#d98a6a'],['#d6dfe0','#8fb0c4']][k%4],gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,S[1]);gr.addColorStop(.7,S[0]);g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,244,214,.9)';g.beginPath();g.arc(w*(.25+r()*.5),h*.38,13,0,7);g.fill();for(let q=0;q<4;q++){g.fillStyle=`hsl(${95+q*8+r()*20},${22+q*5}%,${52-q*10}%)`;g.beginPath();g.moveTo(0,h);let y=h*(.5+q*.12);for(let x=0;x<=w;x+=8)g.lineTo(x,y+Math.sin(x*.02*(1+q*.4)+r()*.3+k+q*2)*12);g.lineTo(w,h);g.fill();}g.strokeStyle='rgba(60,58,64,.8)';g.lineWidth=5;g.beginPath();g.moveTo(w*.45,h);g.quadraticCurveTo(w*.62,h*.8,w*.5,h*.66);g.stroke();}));}
const pastel=[0x8a3b32,0x2f5a4a,0x2c4a68,0xc48a35,0x5b4a6e];

const FURNISH={
  cafe(b,g,r,rn){
    const zc=-4;
    /* counter: panelled front, thick timber top, glass cake case, till, espresso machine */
    b.st(4);b.box(-4,0,zc-.45,4,1.04,zc+.45,0x3f6054);b.st(7);b.box(-4.12,1.04,zc-.55,4.12,1.12,zc+.58,0x7a4c2c,true);b.st(0);b.box(-4,.02,zc+.45,4,.14,zc+.47,0x24352f);b.shade(0,zc+.3,8.9,2.2,.6);
    b.at(-2.6,1.12,zc-.02,Math.PI).st(9);b.box(-.52,.05,-.26,.52,.52,.28,0xb9bdc2);b.box(-.56,.50,-.30,.56,.58,.32,0x9ea3a8);b.box(-.46,0,-.34,.46,.06,.1,0x55585c);for(const x of[-.26,.26]){b.tube([x,.36,-.28],[x,.28,-.28],.045,.045,9,0x35383c,true);b.tube([x,.31,-.30],[x,.29,-.52],.016,.02,6,0x1d1512);}b.st(0);b.box(-.44,.38,-.265,.44,.46,-.262,0x2a2c30);b.st(6);for(const x of[-.34,-.28])b.cbox(x,.42,-.27,.025,.025,.01,0xff7a4a);b.st(0);for(let k=0;k<7;k++){const x=-.42+k*.14;b.tube([x,.58,0],[x,.67,0],.038,.045,9,0xf0ece2);}b.m=null;
    b.at(-.75,1.12,zc,Math.PI).st(0);b.box(-.2,0,-.16,.2,.07,.2,0x2a2c30);b.box(-.19,.07,.0,.19,.34,.05,0x1c1e22);b.st(6);b.box(-.165,.10,.05,.165,.31,.053,0x9fd0ea);b.m=null;
    /* tiled wall behind, shelves of cups, jars and bottles */
    b.st(8);b.quad([-6.4,.9,-6.60],[6.4,.9,-6.60],[6.4,1.62,-6.60],[-6.4,1.62,-6.60],0xe4e2d6);b.st(4);b.box(-6.2,0,-6.62,6.2,.88,-6.05,0x4a6a5e);b.st(7);b.box(-6.3,.88,-6.64,6.3,.94,-6.0,0x7a4c2c);
    for(const y of[1.72,2.25]){b.st(7);b.box(-6.1,y,-6.62,-2.7,y+.04,-6.32,0x7a4c2c,true);b.box(2.9,y,-6.62,6.1,y+.04,-6.32,0x7a4c2c,true);b.st(0);for(const[x0,x1]of[[-5.95,-2.85],[3.05,5.95]])for(let x=x0;x<x1;x+=.17+rn()*.09){const q=rn(),Y=y+.04,z=-6.47+(rn()-.5)*.08;if(q<.42)b.tube([x,Y,z],[x,Y+.09,z],.036,.044,9,_p(rn,[0xf0ece2,0xf0ece2,0x3f7686,0xc4523e]));else if(q<.7){b.tube([x,Y,z],[x,Y+.17,z],.05,.05,9,_p(rn,[0x6b4226,0xb98b4a,0x8a9a5a,0xd9c9a0]));b.tube([x,Y+.17,z],[x,Y+.20,z],.052,.05,9,0x2a2a2a,true);}else{b.tube([x,Y,z],[x,Y+.18,z],.036,.036,8,_p(rn,[0x24452f,0x6a2a22,0x4a2f1a]));b.tube([x,Y+.18,z],[x,Y+.28,z],.03,.013,8,0x24452f,true);}}}
    for(const x of[-4.9,-4.4,4.6]){b.at(x,.94,-6.32,.2);b.st(9);b.box(-.11,0,-.13,.11,.28,.13,x>0?0xc4523e:0x3a3d42);b.tube([0,.28,0],[0,.48,0],.06,.12,10,0x4a3020);b.m=null;}
    picMesh(g,boardTexC(['HOT','Flat white  £4','Tea  £3','Hot chocolate  £4']),1.65,1.45,-1.6,2.55,-6.58);picMesh(g,boardTexC(['TO EAT','Bacon roll  £6','Cake  £3','Soup & bread  £5']),1.65,1.45,.15,2.55,-6.58);picMesh(g,boardTexC(['TODAY','Riders\' special','Pie, peas & tea','£7']),1.4,1.45,1.8,2.55,-6.58);
    /* cake case */
    b.st(9);b.box(1.2,1.12,zc-.36,3.7,1.17,zc+.40,0x3a3d42);for(const y of[1.36,1.62]){b.box(1.2,y,zc-.32,3.7,y+.012,zc+.34,0xc8d2d4,true);}for(const x of[1.2,3.7])for(const z of[zc-.34,zc+.38])b.tube([x,1.15,z],[x,1.66,z],.012,.012,5,0xb9bdc2);
    g.add(glassMesh(2.5,.5,2.45,1.40,zc+.39,0));
    foodAt(g,'cake-slicer',1.55,1.17,zc,.34);foodAt(g,'pie',2.1,1.17,zc,.30);foodAt(g,'cake',2.65,1.17,zc,.30);for(let k=0;k<3;k++)foodAt(g,'muffin',3.1+k*.18,1.17,zc+(k%2)*.12,.12);
    for(let k=0;k<5;k++){foodAt(g,k%2?'donut-sprinkles':'donut-chocolate',1.4+k*.17,1.372,zc+.05+(k%2)*.14,.13);foodAt(g,'croissant',2.4+k*.2,1.372,zc+.05+(k%2)*.12,.18,.5+k);}
    foodAt(g,'sandwich',.35,1.12,zc+.2,.2);foodAt(g,'cookie-chocolate',.75,1.12,zc+.2,.16);
    /* booths down the walls, round tables in the middle */
    for(const s of[-1,1])for(const z of[-1.5,2.2]){const C=s<0?0x8a3b32:0x2f5a4a,x=s*7.35;b.st(4);for(const q of[-1,1]){b.box(x-.95,0,z+q*1.0-.27,x+.95,.42,z+q*1.0+.27,0x5a3b28);b.st(0);b.box(x-.93,.42,z+q*1.0-.26,x+.93,.52,z+q*1.0+.26,C);b.box(x-.95,.42,z+q*1.3-.07,x+.95,1.12,z+q*1.3+.07,C);b.st(4);}
      b.st(9);b.tube([x+s*.35,0,z],[x+s*.35,.73,z],.05,.05,8,0x2b2b2e);b.st(7);b.box(x-.85,.73,z-.42,x+.85,.77,z+.42,0x9a6a42,true);b.shade(x,z,2.6,3.2,.6);b.solid(x,z,1,1.4);
      const set=[['mug','cookie-chocolate'],['cup-saucer','pancakes'],['cup-coffee','sandwich'],['mug','waffle']][Math.floor(rn()*4)];foodAt(g,set[0],x-.3,.77,z+.2,.12,rn()*6);foodAt(g,'plate',x+.1,.77,z-.12,.28);foodAt(g,set[1],x+.1,.785,z-.12,.18,rn()*6);
      if(rn()<.75){const q=rn()<.5?-1:1;b.people.push(look(rn,{x:x-s*.35,y:.06,z:z+q*1.0,yaw:q>0?0:Math.PI,pose:rn()<.3?11:10}));if(rn()<.45)b.people.push(look(rn,{x:x-s*.3,y:.06,z:z-q*1.0,yaw:q>0?Math.PI:0,pose:10}));}
      picMesh(g,landscapeTex(Math.floor(rn()*4)),1.05,.79,s*8.60,2.15,z,-s*Math.PI/2);b.st(7);for(const[a,c]of[[-.56,0],[.56,0]])b.box(s*8.62-.02,1.72,z+a-.03,s*8.62+.02,2.58,z+a+.03,0x3a2a1e);for(const y of[1.72,2.52])b.box(s*8.62-.02,y,z-.58,s*8.62+.02,y+.06,z+.58,0x3a2a1e);
      b.pendant(x-s*.1,z,2.35,C);}
    for(const[x,z]of[[-3.3,.6],[3.3,.6],[-3.6,4.1],[3.6,4.1]]){b.roundTable(x,z,.46);const a=rn()*.5;b.chair(x-.72,z,-Math.PI/2);b.chair(x+.72,z,Math.PI/2);foodAt(g,rn()<.5?'mug':'cup-coffee',x+.14,.77,z+.12,.12,rn()*6);b.st(0);b.tube([x-.1,.77,z-.1],[x-.1,.89,z-.1],.03,.02,7,0x8fb0b8);b.st(6);b.cbox(x-.1,.93,z-.1,.05,.06,.05,0xf0a83a);
      if(rn()<.6){const s=rn()<.5?-1:1;b.people.push(look(rn,{x:x+s*.68,y:-.01,z,yaw:s*Math.PI/2,pose:rn()<.35?11:10}));}b.pendant(x,z,2.45,0xc48a35);}
    for(const x of[-2.4,-.4,2.4])b.pendant(x,zc,2.3,0x26392f);
    b.plant(-1.9,6,1.0,rn);b.plant(1.9,6,.9,rn);b.plant(-8,5.6,1.3,rn);
    /* mat and a coat stand by the door */
    b.st(0);b.box(-.9,.03,4.7,.9,.05,6,0x3a3230);b.at(8,0,5.6,0).st(7);b.tube([0,0,0],[0,1.8,0],.03,.025,7,0x4a3020);for(let k=0;k<4;k++){const a=k*1.57+.4;b.tube([0,.12,0],[Math.cos(a)*.28,.02,Math.sin(a)*.28],.02,.02,5,0x4a3020);b.tube([0,1.68,0],[Math.cos(a)*.17,1.8,Math.sin(a)*.17],.014,.012,5,0x4a3020);}b.st(0);b.box(-.18,.85,-.08,.02,1.7,.12,0x7a2e2b);b.m=null;
    b.people.push(look(rn,{kind:'staff',top:0xf0ece2,leg:0x26392f,x:-.8,z:-5.15,yaw:Math.PI,pose:3}));
    if(rn()<.7)b.people.push(look(rn,{x:-2.1,z:-2.6,yaw:-.15,pose:0}));
  },
  depot(b,g,r,rn){
    const zc=-4,C=[0xb98a58,0xc49a68,0xa87a48,0xb98a58,0xcfc6b4,0x8a8f96];
    /* counter with hazard edge, computer, scales */
    b.st(9);b.box(-4,0,zc-.45,4,1.02,zc+.45,0x34506e);b.st(0);for(let k=0;k<20;k++)b.quad([-4+k*.4,.9,zc+.455],[-3.8+k*.4,.9,zc+.455],[-3.7+k*.4,1.02,zc+.455],[-3.9+k*.4,1.02,zc+.455],0xe8b23a);b.st(7);b.box(-4.1,1.02,zc-.55,4.1,1.09,zc+.56,0x8a6a48,true);b.shade(0,zc+.3,8.9,2.2,.6);
    b.at(-1.4,1.09,zc-.05,Math.PI).st(0);b.box(-.06,0,.05,.06,.16,.11,0x202226);b.box(-.34,.14,.04,.34,.56,.08,0x202226);b.st(6);b.box(-.31,.17,.081,.31,.53,.084,0x4f9ac4);b.box(-.28,.46,.085,.1,.49,.086,0xe8f0f4);b.st(0);b.box(-.22,0,.18,.22,.025,.34,0x2c2f34);b.m=null;
    b.st(9);b.box(1.6,1.09,zc-.25,2.3,1.17,zc+.3,0x9ea3a8);b.parcel(1.95,1.17,zc,.42,.3,.34,.2);b.parcel(3.1,1.09,zc+.05,.5,.22,.36,-.3,0xcfc6b4);b.st(0);for(let k=0;k<5;k++)b.box(.2+k*.004,1.09+k*.012,zc-.1,.5+k*.004,1.10+k*.012,zc+.3,k%2?0xf0ece2:0xe0d8c4);
    /* racking down both walls */
    for(const s of[-1,1]){const x=s*7.75;for(let z=-5.6;z<=5.4;z+=2.75){b.st(9);for(const q of[-.5,.5])b.box(x+q-.04,0,z-.04,x+q+.04,3.5,z+.04,0x2f5f9a);}
      for(const y of[.35,1.45,2.55]){b.st(9);for(const q of[-.5,.5])b.box(x+q-.03,y-.1,-5.6,x+q+.03,y,5.4,0xe07a2a);b.st(7);b.box(x-.5,y,-5.6,x+.5,y+.03,5.4,0xa88a62,true);
        for(let z=-5.2;z<5.1;){const w=.32+rn()*.42,h=.24+rn()*.5;if(rn()<.86)b.parcel(x+(rn()-.5)*.25,y+.03,z+w/2,.4+rn()*.35,h,w,s*(rn()-.5)*.25,_p(rn,C));if(h<.42&&rn()<.4)b.parcel(x+(rn()-.5)*.2,y+.03+h,z+w/2,.32,.22,w*.7,rn()*.5,_p(rn,C));z+=w+.08;}}
      b.shade(x,0,2,12,.65);b.solid(x,-.1,.6,5.6);}
    /* roller conveyor with parcels on it, and someone sorting */
    b.at(4.6,0,1.2,0);b.st(9);for(const q of[-.42,.42])b.box(q-.03,.74,-2.6,q+.03,.86,2.6,0x8a9096);for(let z=-2.5;z<=2.5;z+=.16)b.tube([-.4,.83,z],[.4,.83,z],.035,.035,7,0xb9bdc2);for(const z of[-2.3,0,2.3])for(const q of[-.4,.4])b.box(q-.03,0,z-.03,q+.03,.75,z+.03,0x55585c);b.shade(0,0,1.7,6,.5);b.m=null;b.solid(4.6,1.2,.5,2.6);
    for(let k=0;k<4;k++)b.parcel(4.6+(rn()-.5)*.15,.87,-.9+k*1.2+(rn()-.5)*.2,.4+rn()*.2,.2+rn()*.25,.35+rn()*.15,(rn()-.5)*.5,_p(rn,C));
    /* roller cages */
    for(const[x,z,a]of[[-4.8,2.9,.08],[-4.7,1.1,-.06]]){b.at(x,0,z,a).st(9);for(const q of[-.42,.42]){for(let k=0;k<6;k++)b.tube([q,.15,-.36+k*.145],[q,1.7,-.36+k*.145],.011,.011,4,0xa9afb5);for(const y of[.2,.95,1.7])b.tube([q,y,-.38],[q,y,.38],.015,.015,4,0xa9afb5);}for(let k=0;k<6;k++)b.tube([-.4+k*.16,.15,.38],[-.4+k*.16,1.7,.38],.011,.011,4,0xa9afb5);b.box(-.45,.12,-.4,.45,.17,.4,0x55585c);for(const q of[-.36,.36])for(const w of[-.32,.32])b.tube([q-.03,.06,w],[q+.03,.06,w],.06,.06,9,0x1d1d1f);b.shade(0,0,1.4,1.3,.55);b.m=null;b.solid(x,z,.48,.42);
      let y=.17;for(let k=0;k<3;k++){const h=.28+rn()*.2;b.parcel(x+(rn()-.5)*.12,y,z,.62,h,.52,a+(rn()-.5)*.1,_p(rn,C));y+=h;}}
    /* a pallet truck with a load */
    b.at(-1.9,0,-1.2,.5).st(7);for(const q of[-.4,0,.4]){b.box(q-.09,.09,-.5,q+.09,.12,.5,0xb08c5c);b.box(q-.05,0,-.5,q+.05,.09,.5,0x9a7848);}b.shade(0,0,1.7,1.7,.55);b.m=null;b.parcel(-1.95,.12,-1.35,.7,.45,.5,.5,C[0]);b.parcel(-1.75,.12,-.85,.6,.5,.42,.42,C[1]);b.parcel(-1.9,.6,-1.2,.5,.3,.42,.8,C[4]);b.solid(-1.9,-1.2,.5,.5);
    /* floor lines, notice board, clock, the big map of Aldmoor */
    b.st(0);for(const x of[-2.9,2.9])b.box(x-.05,.03,-2.6,x+.05,.038,6.2,0xd9b13a);b.box(-2.95,.03,-2.65,2.95,.038,-2.55,0xd9b13a);
    b.st(7);b.box(-6.3,1.25,-6.64,-2.7,3.3,-6.58,0x4a3020);const mp=picMesh(g,depotMap(r),3.4,1.9,-4.5,2.28,-6.57);
    b.box(-2.1,1.45,-6.64,.55,3.15,-6.58,0x7a5a3a);picMesh(g,noticeTex(r),2.5,1.56,-.78,2.3,-6.57);
    picMesh(g,boardTex([r.loc.name.toUpperCase()+' JOBS','Ask at the counter'],'#1a2a4a','#ffb347'),3.3,1.05,3,2.6,-6.57);
    b.at(5.6,2.9,-6.6,0).st(0);b.tube([0,0,0],[0,0,.05],.24,.24,20,0x202226,true);b.tube([0,0,.05],[0,0,.052],.21,.21,20,0xf4f1e8,true);b.box(-.01,0,.055,.01,.15,.06,0x111111);b.box(0,-.01,.055,.11,.01,.06,0x111111);b.m=null;
    /* fire point and lockers by the back */
    b.st(0);b.tube([-6.75,1.0,-6.45],[-6.75,1.45,-6.45],.08,.08,10,0xc02a22,true);b.at(6.2,0,-6.2,0).st(9);for(let k=0;k<3;k++){b.box(-.6+k*.4,0,-.25,-.21+k*.4,1.9,.25,0x6a8296);b.box(-.57+k*.4,1.5,.25,-.24+k*.4,1.52,.255,0x34465a);b.box(-.57+k*.4,1.6,.25,-.24+k*.4,1.62,.255,0x34465a);}b.m=null;
    b.people.push(look(rn,{kind:'staff',top:0xd8d22e,leg:0x2c3540,x:.1,z:-5.15,yaw:Math.PI,pose:3}),look(rn,{kind:'casual',top:0xe07a2a,leg:0x2c3540,x:3.75,z:1.6,yaw:-Math.PI/2,pose:3}));
    if(rn()<.6)b.people.push(look(rn,{kind:'casual',top:0xd8d22e,leg:0x232a3a,x:-3.8,z:2,yaw:Math.PI/2+.3,pose:0}));
  },
  games(b,g,r,rn){
    const zc=-4,N=[0xff4f9a,0x47d6ff,0xffb347,0x7cf2a0,0xb98aff];
    b.st(9);b.box(-4,0,zc-.45,4,1.02,zc+.45,0x2a2150);b.st(6);b.box(-4,.98,zc+.455,4,1.02,zc+.47,0xff5fa8);b.box(-4,.06,zc+.455,4,.09,zc+.47,0x47d6ff);b.st(0);b.box(-4.1,1.02,zc-.55,4.1,1.08,zc+.56,0x16122a,true);b.shade(0,zc+.3,8.9,2.2,.6);
    /* glass-front cabinet in the counter with cartridges */
    b.st(6);for(let k=0;k<14;k++)b.cbox(-3.4+k*.3,.62,zc+.46,.2,.24,.012,_gc.set(N[k%5]).multiplyScalar(.62).clone());
    /* shelves of games: spines and face-out boxes, left wall and back */
    const spine=(x,y,z,dx,dz,n)=>{for(let k=0;k<n;k++){if(rn()<.06)continue;const c=_gc.set(_p(rn,[0xc4523e,0x2f6a9a,0x3c8a5a,0xd8a23a,0x7a4a9a,0x2a2c30,0xe0dccf,0xb0406a])).clone(),h=.24+rn()*.03;b.box(x+dx*k*.052-(dx?.022:.09),y,z+dz*k*.052-(dz?.022:.09),x+dx*k*.052+(dx?.022:.09),y+h,z+dz*k*.052+(dz?.022:.09),c);}};
    b.st(0);b.box(-8.62,0,-5.6,-8.42,2.75,4.6,0x1c1734);for(let y=.12;y<2.6;y+=.44){b.st(0);b.box(-8.45,y-.035,-5.6,-8.1,y-.008,4.6,0x2c2450,true);b.st(6);b.box(-8.1,y-.03,-5.6,-8.08,y-.012,4.6,_gc.set(0x47d6ff).multiplyScalar(.75).clone());b.st(0);if(y<1.2||y>1.7)for(let z=-5.5;z<4.4;z+=1.7)spine(-8.2,y,z,0,1,29);else for(let z=-5.3;z<4.5;z+=.42)b.box(-8.16,y,z-.13,-8.12,y+.34,z+.13,_p(rn,N));}
    b.shade(-8.1,-.5,1.8,11,.6);b.solid(-8.3,-.5,.35,5.2);
    /* arcade cabinets along the right wall, screens alive */
    [-5.2,-3.9,-2.6,-1.3,0].forEach((z,k)=>{const c=[0x7a1f3a,0x1f3a7a,0x2a6a4a,0x8a5a1a,0x4a2a7a][k];b.at(8.05,0,z,-Math.PI/2);   /* local -z is into the wall */
      b.st(9);b.box(-.40,0,-.5,.40,.92,.35,c);b.box(-.40,.92,-.5,.40,1.95,-.12,c);for(const s of[-1,1]){b.box(s*.40-.025,0,-.5,s*.40+.025,1.95,-.05,0x15131f);b.quad([s*.41,.9,.38],[s*.41,.9,-.1],[s*.41,1.95,-.05],[s*.41,1.25,.0],0x15131f);b.quad([s*.41,1.25,.0],[s*.41,1.95,-.05],[s*.41,.9,-.1],[s*.41,.9,.38],0x15131f);}
      b.st(0);b.quad([-.38,.92,.40],[.38,.92,.40],[.38,1.02,.0],[-.38,1.02,.0],0x15131f);for(let q=0;q<4;q++)b.cbox(.02+q*.09,1.0,.2,.045,.03,.045,N[q]);b.tube([-.2,.97,.2],[-.2,1.12,.2],.012,.012,5,0x888888);b.ball(-.2,1.13,.2,.032,0xd03030);
      b.st(10,k*10+5);b.quad([-.33,1.06,.0],[.33,1.06,.0],[.33,1.56,-.11],[-.33,1.56,-.11],0xffffff);b.st(6);b.quad([-.39,1.66,-.06],[.39,1.66,-.06],[.39,1.93,-.03],[-.39,1.93,-.03],_gc.set(N[k]).clone());b.st(0);b.box(-.3,1.72,-.045,.3,1.86,-.028,0x181230);b.st(6);for(let q=0;q<6;q++)b.cbox(-.22+q*.088,1.79,-.024,.055,.08,.006,0xffffff);b.shade(0,.1,1.2,1.4,.6);b.m=null;b.solid(8.1,z,.5,.42);});
    if(rn()<.85)b.people.push(look(rn,{kind:'hood',x:7.05,z:-2.6,yaw:-Math.PI/2,pose:3}));if(rn()<.5)b.people.push(look(rn,{x:7.05,z:0,yaw:-Math.PI/2,pose:3}));
    /* demo island: two consoles on a telly, beanbags in front */
    b.at(-1.2,0,.9,0).st(0);b.box(-1.1,0,-.3,1.1,.55,.3,0x2a2150);b.box(-.85,.55,-.08,.85,1.55,.02,0x101014);b.st(10,75);b.quad([-.78,.62,.025],[.78,.62,.025],[.78,1.48,.025],[-.78,1.48,.025],0xffffff);b.st(0);b.box(-.9,.55,.08,-.4,.62,.28,0x2c2f36);b.box(.4,.55,.08,.8,.64,.28,0xe6e3da);b.shade(0,0,3,1.4,.55);b.m=null;b.solid(-1.2,.9,1.1,.3);
    for(const[x,c]of[[-1.9,0xff4f9a],[-.5,0x47d6ff]]){const k=b.k;b.st(0);b.ball(x,.24,2.65,.46,_gc.set(c).multiplyScalar(.72).clone(),.27);b.ball(x,.42,2.92,.36,_gc.set(c).multiplyScalar(.66).clone(),.26);b.shade(x,2.7,1.5,1.5,.6);}
    b.people.push(look(rn,{kind:'hood',x:-.5,y:-.20,z:2.45,yaw:0,pose:10}));
    /* new-release stand */
    b.at(3.3,0,2.4,-.3).st(9);b.box(-.5,0,-.3,.5,.1,.3,0x2a2150);for(let q=0;q<4;q++){b.st(9);b.box(-.5,.4+q*.4,-.22+q*.03,.5,.42+q*.4,.1-q*.03,0x4a3f7a,true);b.st(6);for(let k=0;k<4;k++)b.box(-.44+k*.235,.42+q*.4,-.1,-.25+k*.235,.70+q*.4,-.08,_gc.set(_p(rn,N)).multiplyScalar(.7).clone());}b.st(9);for(const s of[-.5,.5])b.box(s-.02,0,-.25,s+.02,1.95,-.2,0x4a3f7a);b.shade(0,0,1.6,1.2,.5);b.m=null;b.solid(3.3,2.4,.5,.35);
    if(rn()<.6)b.people.push(look(rn,{x:3.0,z:3.3,yaw:-.25,pose:0}));
    /* neon round the ceiling and behind the till, posters, sign */
    b.st(6);for(const s of[-1,1]){b.box(s*8.55-.03,3.9,-6.5,s*8.55+.03,3.95,6.4,0xff5fa8);}b.box(-8.5,3.9,-6.58,8.5,3.95,-6.53,0x47d6ff);
    picMesh(g,boardTex(['PIXEL PIT','New games for your phone'],'#120c26','#ff5fa8'),4.6,1.25,0,2.95,-6.57);
    b.st(0);b.box(-6.9,1.0,-6.62,-2.7,2.3,-6.42,0x1c1734);for(const y of[1.05,1.5,1.95])spine(-6.8,y,-6.38,1,0,78);b.box(2.7,1.0,-6.62,6.9,2.3,-6.42,0x1c1734);for(const y of[1.05,1.5,1.95])spine(2.8,y,-6.38,1,0,78);
    ['BRAWL','MOTO 88','DRAGON','SPACE'].forEach((t,k)=>picMesh(g,posterTex(t,k),.85,1.2,8.60,2.95,-4.55+k*1.3,-Math.PI/2));
    const lb=picMesh(g,lbT,2.1,2.62,8.58,2.05,3.2,-Math.PI/2);b.st(6);for(const[z,w]of[[2.08,.05],[4.32,.05]])b.box(8.55,.72,z-.025,8.6,3.38,z+.025,0x47d6ff);b.box(8.55,.70,2.06,8.6,.75,4.34,0x47d6ff);b.box(8.55,3.36,2.06,8.6,3.41,4.34,0x47d6ff);
    b.people.push(look(rn,{kind:'staff',top:0x47d6ff,leg:0x2a2150,hair:0xff5fa8,x:.3,z:-5.15,yaw:Math.PI,pose:3}));
    drawLeaderboard();
  }};
Room.prototype.ball=function(x,y,z,r,c,ry){const g=new THREE.SphereGeometry(1,12,8);this.geo(g,C=>C.copy(_bc.set(c)),new THREE.Matrix4().makeScale(r,ry||r,r).setPosition(x,y,z));};
const _bc=new THREE.Color();
const boardTexC=l=>canTex(384,336,(g,w,h)=>{g.fillStyle='#4a3020';g.fillRect(0,0,w,h);g.fillStyle='#202824';g.fillRect(12,12,w-24,h-24);g.textAlign='center';g.textBaseline='middle';l.forEach((t,i)=>{g.fillStyle=i?'#e9e4d2':'#f2b95a';g.font=(i?'600 34px':'italic 800 50px')+' Rubik, sans-serif';g.fillText(t,w/2,64+i*68);});g.strokeStyle='#f2b95a';g.lineWidth=3;g.beginPath();g.moveTo(w*.3,94);g.lineTo(w*.7,94);g.stroke();});
const posterTex=(t,k)=>canTex(256,360,(g,w,h)=>{const C=[['#d8352a','#f7c948'],['#1f6fb0','#f58a3a'],['#3c2a6a','#7cf2a0'],['#0c1230','#ff5fa8']][k];const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,C[0]);gr.addColorStop(1,C[1]);g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.16)';for(let q=0;q<12;q++){g.beginPath();g.moveTo(w/2,h*.45);g.arc(w/2,h*.45,400,q*.5236,q*.5236+.26);g.fill();}g.fillStyle=C[1];g.beginPath();g.arc(w/2,h*.45,70,0,7);g.fill();g.fillStyle=C[0];g.beginPath();if(k===1){g.arc(w*.38,h*.5,24,0,7);g.arc(w*.64,h*.5,24,0,7);}else if(k===3){g.moveTo(w/2,h*.33);g.lineTo(w*.62,h*.54);g.lineTo(w*.38,h*.54);}else{g.arc(w/2,h*.42,34,0,7);}g.fill();g.fillStyle='#fff';g.font='italic 900 '+(t.length>5?46:58)+'px Rubik, sans-serif';g.textAlign='center';g.fillText(t,w/2,h*.86);});
const noticeTex=r=>canTex(512,320,(g,w,h)=>{const q=mulberry(r.name.length*7);g.fillStyle='#b98d5e';g.fillRect(0,0,w,h);for(let k=0;k<900;k++){g.fillStyle=q()<.5?'rgba(90,60,30,.18)':'rgba(255,230,190,.16)';g.fillRect(q()*w,q()*h,2,2);}
  [['TYRES','Check them','before you go'],['LOST','One glove','(left)'],['ROTA','Mon  Jools','Tue  Kofi'],['DRIVERS!','Tea fund','is overdue'],['J4','Mind the','roundabout'],['WANTED','Quiz team','Thursdays']].forEach((t,k)=>{const x=86+(k%3)*170,y=84+Math.floor(k/3)*152;g.save();g.translate(x,y);g.rotate((q()-.5)*.16);g.fillStyle=['#f6f2e6','#ffe98a','#dff0f4','#f7d6d6'][k%4];g.fillRect(-66,-58,132,116);g.fillStyle='#c02a22';g.beginPath();g.arc(0,-50,6,0,7);g.fill();g.fillStyle='#22242a';g.textAlign='center';g.font='800 24px Rubik, sans-serif';g.fillText(t[0],0,-18);g.font='500 19px Rubik, sans-serif';g.fillText(t[1],0,12);g.fillText(t[2],0,36);g.restore();});});
/* the wall map: the real roads, with a pin where you are */
const _dm=new Map();
function depotMap(r){const c=document.createElement('canvas');c.width=1020;c.height=570;const t=new THREE.CanvasTexture(c);t.anisotropy=8;_dm.set(c,[t,r]);return t;}
function drawDepotMaps(){for(const[c,[t,r]]of _dm){const g=c.getContext('2d'),w=c.width,h=c.height,sc=Math.max((WB.x1-WB.x0)/(w-60),(WB.z1-WB.z0)/(h-40)),cx=(WB.x0+WB.x1)/2,cz=(WB.z0+WB.z1)/2,T=(x,z)=>[(x-cx)/sc+w/2,(z-cz)/sc+h/2];
  g.fillStyle='#e9e2cc';g.fillRect(0,0,w,h);g.save();for(const m of TER.moor){g.fillStyle='#d8c59a';g.beginPath();m.P.forEach((p,i)=>{const[a,b]=T(...p);i?g.lineTo(a,b):g.moveTo(a,b);});g.fill();}for(const m of TER.forest){g.fillStyle='#b9cc9c';g.beginPath();m.P.forEach((p,i)=>{const[a,b]=T(...p);i?g.lineTo(a,b):g.moveTo(a,b);});g.fill();}for(const P0 of TER.sea){g.fillStyle='#a9cbd8';g.beginPath();P0.forEach((p,i)=>{const[a,b]=T(...p);i?g.lineTo(a,b):g.moveTo(a,b);});g.fill();}
  for(const l of TER.isle){g.fillStyle='#e9e2cc';g.beginPath();l.P.forEach((p,i)=>{const[a,b]=T(...p);i?g.lineTo(a,b):g.moveTo(a,b);});g.fill();}g.strokeStyle='#3a6f8a';g.lineWidth=3;g.setLineDash([8,7]);for(const f of FERRY_ROADS){g.beginPath();g.moveTo(...T(f.pts[0].x,f.pts[0].z));g.lineTo(...T(f.pts[f.n-1].x,f.pts[f.n-1].z));g.stroke();}g.setLineDash([]);
  g.lineCap=g.lineJoin='round';for(const[cls,col,lw]of[['lane','#b0a88e',2],['b','#c98a3a',3],['a','#3f7a4f',4.5],['ring','#3f7a4f',5],['motorway','#2a5fa8',7]])for(const q of ROADS){if(q.cls!==cls)continue;g.strokeStyle=col;g.lineWidth=lw;g.beginPath();for(let i=0;i<q.n;i+=10){const[a,b]=T(q.pts[i].x,q.pts[i].z);i?g.lineTo(a,b):g.moveTo(a,b);}g.stroke();}
  g.textAlign='center';for(const p of PLACES){const[a,b]=T(p.x,p.z);g.fillStyle='rgba(120,90,70,.28)';g.beginPath();g.arc(a,b,p.R/sc,0,7);g.fill();g.font=(p.type==='village'?'600 19px':'800 27px')+' Rubik, sans-serif';g.lineWidth=5;g.strokeStyle='#f4efdf';g.strokeText(p.name,a,b-p.R/sc-7);g.fillStyle='#2a2a33';g.fillText(p.name,a,b-p.R/sc-7);}
  const[a,b]=T(r.x,r.z);g.fillStyle='#d8282a';g.beginPath();g.moveTo(a,b);g.lineTo(a-11,b-26);g.arc(a,b-30,12,Math.PI*.9,Math.PI*2.1);g.closePath();g.fill();g.fillStyle='#fff';g.beginPath();g.arc(a,b-30,5,0,7);g.fill();g.restore();
  g.font='italic 900 34px Rubik, sans-serif';g.textAlign='left';g.fillStyle='#2a2a33';g.fillText('KINGDOM OF ALDMOOR',24,46);t.needsUpdate=true;}}
/* panes you can see through */
const paneMat=new THREE.MeshBasicMaterial({color:0xcfe4ee,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide});
function glassMesh(w,h,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),paneMat);m.position.set(x,y,z);m.rotation.y=ry||0;return m;}
const roomShade=new THREE.MeshBasicMaterial({map:poolT,color:0x000000,vertexColors:false,transparent:true,opacity:.55,depthWrite:false});

function parasol(g,x,z,c){const p=new GB();p.tube([0,0,0],[0,2.7,0],.04,.03,6,0xd8d4c8);p.tube([0,.72,0],[0,.78,0],.62,.62,16,0x8a6a4a,true);
  for(let k=0;k<8;k++){const a=k*Math.PI/4,b=a+Math.PI/4,C=k%2?0xefe8d8:c,A=[Math.cos(a)*1.5,2.2,Math.sin(a)*1.5],B=[Math.cos(b)*1.5,2.2,Math.sin(b)*1.5];p.tri(B,A,[0,2.75,0],C);p.tri(A,B,[0,2.72,0],0x8a8478);p.quad([B[0],2.02,B[2]],[A[0],2.02,A[2]],A,B,C);}
  for(let k=0;k<3;k++){const a=k*2.1+.4;p.cbox(Math.cos(a)*1.15,.45,Math.sin(a)*1.15,.4,.06,.4,0x8a6a4a);p.cbox(Math.cos(a)*1.15,.22,Math.sin(a)*1.15,.08,.44,.08,0x3a3a3a);}
  const m=new THREE.Mesh(p.build(),furnMat);m.position.set(x,0,z);g.add(m);}
/* outside seating: parasol tables on the services forecourt, bistro tables under the awning in town */
function cafeTerrace(g,r){
  g.updateMatrixWorld(true);const gy=g.rotation.y;
  const W=(x,z)=>g.localToWorld(new THREE.Vector3(x,0,z)),solid=(x,z,rad)=>{const p=W(x,z);addCirc(p.x,p.z,rad);},seat=(x,z,yaw,y)=>{const p=W(x,z);SEATS.push({x:p.x,z:p.z,y:p.y+y,yaw:yaw+gy});};
  if(r.loc.type==='services'){
    for(const[x,z]of[[-6,SD/2+4.5],[6,SD/2+4.5],[-6.5,SD/2+8.5],[6.5,SD/2+8.5]]){parasol(g,x,z,pick([0xc4523e,0x2f6a5a,0xd8a23a]));solid(x,z,.9);
      for(let k=0;k<3;k++){const a=k*2.1+.4;seat(x+Math.cos(a)*1.15,z+Math.sin(a)*1.15,Math.atan2(Math.cos(a),Math.sin(a)),-.02);}}
  } else {const p=new GB();
    for(const x of[-5.2,5.2]){const z=SD/2+1.55;p.tube([x,0,z],[x,.72,z],.035,.035,7,0x2e2e2e);p.tube([x,.72,z],[x,.75,z],.42,.42,18,0xd8d8d4,true);
      for(const s of[-1,1]){const X=x+s*.78;for(const a of[-.17,.17])for(const b of[-.17,.17])p.tube([X+a,0,z+b],[X+a*.9,.45,z+b*.9],.013,.013,4,0x2e2e2e);p.cbox(X,.46,z,.4,.03,.4,0x8a6a4a,true);p.cbox(X+s*.19,.76,z,.03,.18,.38,0x8a6a4a,true);for(const b of[-.17,.17])p.tube([X+s*.18,.45,z+b],[X+s*.19,.86,z+b],.013,.013,4,0x2e2e2e);seat(X-s*.03,z,s*Math.PI/2,-.02);}
      foodAt(g,pick(['mug','cup-saucer','cup-coffee']),x+.12,.76,z,.13,rr(0,6));solid(x,z,.5);}
    g.add(new THREE.Mesh(p.build(),furnMat));}
}
const LAMPSET={cafe:{amb:0x5e5448,lamp:0xffd9a4,lamps:[[-7.2,2.2,-1.5,0.78],[-7.2,2.2,2.2,0.78],[7.2,2.2,-1.5,0.78],[7.2,2.2,2.2,0.78],[-3.4,2.3,2.4,0.90],[3.4,2.3,2.4,0.90],[-2.4,2.2,-3.7,0.78],[2.4,2.2,-3.7,0.78],[0,3.6,-5.2,0.66]]},
  depot:{amb:0x7a8088,lamp:0xf0f4ff,lamps:[[-5.4,4,-3,0.88],[5.4,4,-3,0.88],[-5.4,4,2.6,0.88],[5.4,4,2.6,0.88],[0,4,-4.6,0.73],[0,4,0,0.99],[0,4,4.2,0.78]]},
  games:{amb:0x3c3458,lamp:0xc8b0ff,lamps:[[-6.4,3.4,-3,1.44],[-6.4,3.4,2.5,1.44],[6,3.2,-3.6,1.44],[6,3.2,0,1.44],[6,3.2,3.4,1.68],[0,3.6,-4.2,1.80],[0,3.7,1.4,2.04]]}};
const ROOM_MATS={};for(const k in LAMPSET)ROOM_MATS[k]=roomMat(LAMPSET[k]);
const FINISH={cafe:{floor:[1,0x9a6b45],ceil:0xf1ead9,wall:0xe6d6b4,dado:[4,0x5b7c6e]},depot:{floor:[2,0x8d9094],ceil:0xc9ced4,wall:0xb9bec2,dado:[0,0x3d5a78]},games:{floor:[3,0x241c46],ceil:0x1a1433,wall:0x33275f,dado:[0,0x1f1840]}};
const _extM={};
function makeShell(r){
  const st=STYLE[r.type],g=new THREE.Group();if(r.y===undefined)r.y=typeof groundH==='function'?groundH(r.x,r.z):0;g.position.set(r.x,r.y,r.z);g.rotation.y=Math.atan2(r.ox,r.oz);scene.add(g);
  const ext=_extM[r.type]||(_extM[r.type]=worldFX(new THREE.MeshPhongMaterial({color:st.ext,vertexColors:true,specular:0x0c0c0c}),{key:'shellx',color:`if(vColor.g>.97){float u=vWP.x*.77+vWP.z*.64,a=fwidth(u);float f=smoothstep(.12,.03,a),b=abs(fract(u/.42)-.5);
    diffuseColor.rgb*=(1.-.34*smoothstep(.44,.5,b)*f)*(.88+.10*h21(vec2(floor(u/.42),4.))+.14*vn(vec2(u*1.5,vWP.y*.5)));}else diffuseColor.rgb=vColor;`}));
  const e=new GB(),Wq=new THREE.Color(1,1,1),frame=new THREE.Color(.86,.85,.8),roofC=new THREE.Color(.32,.33,.34),plinth=new THREE.Color(.42,.41,.39);
  const hx=SW/2,hz=SD/2,T=.3,wx0=2.7,wx1=7.3,wy0=.85,wy1=3.05;
  e.box(-hx,-1,-hz,hx,SH,-hz+T,Wq);e.box(-hx,-1,-hz,-hx+T,SH,hz,Wq);e.box(hx-T,-1,-hz,hx,SH,hz,Wq);
  /* the front wall, with holes for the door and two shop windows */
  for(const s of[-1,1]){const B=(a,b,y0,y1)=>e.box(Math.min(s*a,s*b),y0,hz-T,Math.max(s*a,s*b),y1,hz,Wq,true);B(1.2,hx,-1,wy0);B(1.2,hx,wy1,SH);B(1.2,wx0,wy0,wy1);B(wx1,hx,wy0,wy1);
    const F=(a,b,y0,y1)=>e.box(Math.min(s*a,s*b),y0,hz-.2,Math.max(s*a,s*b),y1,hz+.05,frame,true);F(wx0,wx0+.08,wy0,wy1);F(wx1-.08,wx1,wy0,wy1);F(wx0,wx1,wy0,wy0+.08);F(wx0,wx1,wy1-.08,wy1);F(4.97,5.03,wy0,wy1);F(1.12,1.22,0,2.8);}
  e.box(-1.2,2.8,hz-T,1.2,SH,hz,Wq,true);e.box(-1.2,2.72,hz-.2,1.2,2.82,hz+.05,frame,true);e.box(-hx-.15,SH,-hz-.15,hx+.15,SH+.35,hz+.15,roofC,true);e.box(-hx-.04,-1,-hz-.04,hx+.04,.02,-hz+.1,plinth);e.box(-1.4,-.4,hz-.2,1.4,.02,hz+.7,plinth);
  /* rooftop plant */
  e.box(-6,SH+.35,-4,-4.2,SH+1.2,-2.6,new THREE.Color(.62,.63,.64));e.tube([5,SH+.3,-4],[5,SH+1.5,-4],.16,.16,8,new THREE.Color(.55,.56,.57),true);
  g.add(new THREE.Mesh(e.build(),ext));
  /* seen from far off the room isn't drawn, so the windows are plain panes that glow at night */
  const farW=new THREE.Group();g.add(farW);for(const x of[-5,5]){const w=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2.2),new THREE.MeshBasicMaterial({color:0xffd98a}));w.position.set(x,1.95,hz-.1);farW.add(w);winMats.push(w.material);g.add(glassMesh(4.5,2.1,x,1.95,hz-.08,0));}
  const aw=new GB(),AC=new THREE.Color(st.awn),A2=r.type==='games'?new THREE.Color(0x2a2150):new THREE.Color(0xf0e9da),n=26;for(let k=0;k<n;k++){const x0=-8+k*16/n,x1=x0+16/n,c=k%2?A2:AC;aw.quad([x0,2.98,hz+2.2],[x1,2.98,hz+2.2],[x1,3.5,hz],[x0,3.5,hz],c);aw.quad([x1,2.95,hz+2.2],[x0,2.95,hz+2.2],[x0,3.47,hz],[x1,3.47,hz],0x6a665e);aw.quad([x0,2.74,hz+2.2],[x1,2.74,hz+2.2],[x1,2.98,hz+2.2],[x0,2.98,hz+2.2],c);aw.quad([x1,2.74,hz+2.19],[x0,2.74,hz+2.19],[x0,2.98,hz+2.19],[x1,2.98,hz+2.19],0x6a665e);}
  for(const x of[-7.9,7.9])aw.tube([x,2.8,hz],[x,2.95,hz+2.15],.03,.03,5,0x3a3a3a);g.add(new THREE.Mesh(aw.build(),furnMat));
  const sign=signBoard(r.name.toUpperCase(),st.signC,'#140e30',9,1.2,0,[]);sign.position.set(0,3.62,hz+.06);g.add(sign);
  if(r.type==='cafe')cafeTerrace(g,r);
  /* light from the room falling on the pavement after dark */
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(20,9),poolMat);m.rotation.x=-Math.PI/2;m.position.set(0,.2,hz+3);m.renderOrder=2;g.add(m);POOLS.add(m);}
  const inner=new THREE.Group();g.add(inner);const F=FINISH[r.type],ix=hx-.32,iz=hz-.32,b=new Room(),rn=mulberry(Math.floor(Math.abs(r.x*3+r.z*7)));
  b.st(F.floor[0]);b.quad([-ix,.03,iz],[ix,.03,iz],[ix,.03,-iz],[-ix,.03,-iz],F.floor[1]);b.st(5);b.quad([-ix,IH,-iz],[ix,IH,-iz],[ix,IH,iz],[-ix,IH,iz],F.ceil);
  const dh=1.05,wall=(a,c)=>{b.st(F.dado[0]);b.quad([a[0],0,a[1]],[c[0],0,c[1]],[c[0],dh,c[1]],[a[0],dh,a[1]],F.dado[1]);b.st(5);b.quad([a[0],dh,a[1]],[c[0],dh,c[1]],[c[0],IH,c[1]],[a[0],IH,a[1]],F.wall);};
  wall([-ix,-iz],[ix,-iz]);wall([-ix,iz],[-ix,-iz]);wall([ix,-iz],[ix,iz]);
  /* inside of the front wall */
  for(const s of[-1,1]){const P=(a,c,y0,y1,q)=>{b.st(q?F.dado[0]:5);const X0=Math.max(s*a,s*c),X1=Math.min(s*a,s*c);b.quad([X0,y0,iz],[X1,y0,iz],[X1,y1,iz],[X0,y1,iz],q?F.dado[1]:F.wall);};P(1.2,ix,0,wy0,1);P(1.2,ix,wy1,IH);P(1.2,wx0,wy0,wy1);P(wx1,ix,wy0,wy1);b.st(7);b.box(Math.min(s*wx0,s*wx1)-.06,wy0-.05,iz-.16,Math.max(s*wx0,s*wx1)+.06,wy0+.01,iz+.12,0xdcd6c8,true);}
  b.st(5);b.quad([1.2,2.8,iz],[-1.2,2.8,iz],[-1.2,IH,iz],[1.2,IH,iz],F.wall);
  b.st(0);for(const[a,c]of[[[-ix,-iz+.015],[ix,-iz+.015]]])b.box(a[0],dh,a[1]-.01,c[0],dh+.06,a[1]+.02,r.type==='games'?0x47d6ff:0xdcd6c8);
  /* the open door, swung back against the inside wall, and ceiling lights */
  b.st(r.type==='depot'?9:7);b.box(1.24,.04,iz-1.08,1.29,2.7,iz-.02,r.type==='cafe'?0x3f6054:r.type==='games'?0x5a3db8:0x34506e);b.st(9);b.ball(1.34,1.1,iz-.95,.035,0xc9b26a);
  if(r.type!=='cafe')for(const l of LAMPSET[r.type].lamps){b.st(9);b.box(l[0]-.85,IH-.1,l[2]-.18,l[0]+.85,IH,l[2]+.18,0x8a8f96,true);b.st(6);b.box(l[0]-.8,IH-.115,l[2]-.13,l[0]+.8,IH-.1,l[2]+.13,r.type==='games'?0xcdb6ff:0xf6f8ff,true);}
  else{b.st(7);for(const x of[-5.6,-1.9,1.9,5.6])b.box(x-.1,IH-.2,-iz,x+.1,IH,iz,0x6a4a30,true);}
  FURNISH[r.type](b,inner,r,rn);
  inner.add(new THREE.Mesh(b.build(),ROOM_MATS[r.type]));
  {const p=[],uv=[],idx=[];b.sh.forEach(([x,z,w,d],k)=>{const y=.042+k*.0004;p.push(x-w/2,y,z+d/2,x+w/2,y,z+d/2,x+w/2,y,z-d/2,x-w/2,y,z-d/2);uv.push(0,0,1,0,1,1,0,1);const q=k*4;idx.push(q,q+1,q+2,q,q+2,q+3);});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(idx);const m=new THREE.Mesh(G,roomShade);m.renderOrder=1;inner.add(m);}
  standing(b.people,inner,true);inner.visible=false;
  const rx=r.oz,rz=-r.ox,rot=Math.atan2(r.ox,r.oz);
  const RE=[[-SW/2,SW/2,-SD/2,-SD/2+.35],[-SW/2,-SW/2+.35,-SD/2,SD/2],[SW/2-.35,SW/2,-SD/2,SD/2],[-SW/2,-1.2,SD/2-.35,SD/2],[1.2,SW/2,SD/2-.35,SD/2],[-4.1,4.1,-ID/2+1.5,-ID/2+2.5]].concat(b.solids);
  for(const[x0,x1,z0,z1]of RE){const lx=(x0+x1)/2,lz=(z0+z1)/2;addRect(r.x+lx*rx+lz*r.ox,r.z+lx*rz+lz*r.oz,(x1-x0)/2,(z1-z0)/2,rot);}
  addRoof(r.x,r.z,SW/2,SD/2,rot);{const az=SD/2+1.2;addRoof(r.x+az*r.ox,r.z+az*r.oz,SW/2-1,1.2,rot);}
  SHELLS.push({...r,g,inner,farW,rx,rz,rects:RE,fx:r.x+r.ox*(SD/2+1.5),fz:r.z+r.oz*(SD/2+1.5)});
}
for(const r of SHELL_REQ)makeShell(r);
const toLocal=(sh,x,z)=>{const dx=x-sh.x,dz=z-sh.z;return[dx*sh.rx+dz*sh.rz,dx*sh.ox+dz*sh.oz];};
const toWorld=(sh,lx,lz)=>[sh.x+lx*sh.rx+lz*sh.ox,sh.z+lx*sh.rz+lz*sh.oz];
/* push a walker out of walls and counters */
function collideShells(x,z){
  const R=.35;
  for(const sh of SHELLS){if(Math.abs(sh.x-x)>16||Math.abs(sh.z-z)>16)continue;let[lx,lz]=toLocal(sh,x,z);let moved=false;
    for(const[x0,x1,z0,z1]of sh.rects){if(lx>x0-R&&lx<x1+R&&lz>z0-R&&lz<z1+R){const pl=lx-(x0-R),pr=(x1+R)-lx,pb=lz-(z0-R),pf=(z1+R)-lz,m=Math.min(pl,pr,pb,pf);
      if(m===pl)lx=x0-R;else if(m===pr)lx=x1+R;else if(m===pb)lz=z0-R;else lz=z1+R;moved=true;}}
    if(moved)[x,z]=toWorld(sh,lx,lz);}
  return[x,z];
}
function shellAt(x,z){for(const sh of SHELLS){if(Math.abs(sh.x-x)>12||Math.abs(sh.z-z)>12)continue;const[lx,lz]=toLocal(sh,x,z);if(Math.abs(lx)<SW/2-.3&&Math.abs(lz)<SD/2-.3)return sh;}return null;}
function nearShellFront(x,z,r){let b=null,bd=r;for(const sh of SHELLS){const d=Math.hypot(sh.fx-x,sh.fz-z);if(d<bd){bd=d;b=sh;}}return b;}
function roomSpot(){if(!P.inside)return null;const[lx,lz]=toLocal(P.inside,FT.x,FT.z);return Math.abs(lx)<4.5&&lz<.5?'counter':null;}

/* ---------- parked bike (seen when on foot) ---------- */
const parked=new THREE.Group();
{
  const body=new THREE.MeshLambertMaterial({color:0xd84a4a}),blk=new THREE.MeshLambertMaterial({color:0x17181f}),chrome=new THREE.MeshLambertMaterial({color:0xb8bcc8});
  for(const z of[-.72,.72]){const w=new THREE.Mesh(new THREE.TorusGeometry(.32,.1,8,20),blk);w.rotation.y=Math.PI/2;w.position.set(0,.33,z);parked.add(w);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.12,10),chrome);hub.rotation.z=Math.PI/2;hub.position.set(0,.33,z);parked.add(hub);}
  const frame=new THREE.Mesh(new THREE.BoxGeometry(.22,.3,1.1),blk);frame.position.set(0,.55,0);parked.add(frame);
  const tank=new THREE.Mesh(new THREE.BoxGeometry(.38,.28,.55),body);tank.position.set(0,.85,-.2);parked.add(tank);
  const seat=new THREE.Mesh(new THREE.BoxGeometry(.3,.1,.6),blk);seat.position.set(0,.86,.35);parked.add(seat);
  const tail=new THREE.Mesh(new THREE.BoxGeometry(.26,.18,.35),body);tail.position.set(0,.8,.72);tail.rotation.x=-.3;parked.add(tail);
  const fair=new THREE.Mesh(new THREE.BoxGeometry(.5,.4,.3),body);fair.position.set(0,.95,-.68);fair.rotation.x=.35;parked.add(fair);
  const fork=new THREE.Mesh(new THREE.BoxGeometry(.08,.6,.08),chrome);fork.position.set(0,.6,-.66);fork.rotation.x=.3;parked.add(fork);
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.7,6),blk);bar.rotation.z=Math.PI/2;bar.position.set(0,1.08,-.5);parked.add(bar);
  const lamp=new THREE.Mesh(new THREE.BoxGeometry(.18,.1,.05),new THREE.MeshBasicMaterial({color:0xfff1d6}));lamp.position.set(0,.95,-.85);parked.add(lamp);
  const tl=new THREE.Mesh(new THREE.BoxGeometry(.14,.06,.04),tailM);tl.position.set(0,.84,.9);parked.add(tl);
  const box=new THREE.Mesh(new THREE.BoxGeometry(.42,.32,.4),blk);box.position.set(0,1.02,.62);parked.add(box);
}
/* the real dash on the parked bike, same live screen as when riding */
{const pd=new THREE.Mesh(new THREE.PlaneGeometry(.36,.18),new THREE.MeshBasicMaterial({map:dashT}));pd.position.set(0,1.16,-.52);pd.rotation.x=-.6;parked.add(pd);pd.userData.keep=1;
 const hood=new THREE.Mesh(new THREE.BoxGeometry(.42,.03,.14),new THREE.MeshLambertMaterial({color:0x111111}));hood.position.set(0,1.24,-.59);hood.rotation.x=-.35;parked.add(hood);hood.userData.keep=1;}
parked.visible=false;scene.add(parked);
const FT={x:0,z:0,yaw:0,pitch:0,bob:0};
function bodyX(){return P.foot?FT.x:P.pos.x;}function bodyZ(){return P.foot?FT.z:P.pos.z;}
function toggleFoot(){
  if(!started||paused||boardOpen)return;
  if(P.inside){toast('You\'re indoors','Head outside to your bike first');return;}
  if(!P.foot){
    if(P.v>2){toast('Stop first','Come to a stop before getting off');return;}
    P.foot=true;P.v=0;P.rev=0;P.revHold=0;const rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw);
    FT.x=P.pos.x-rx*1.1;FT.z=P.pos.z-rz*1.1;FT.yaw=P.yaw+lookYaw;FT.pitch=lookPitch;AB.foot=AB.bike;FT.y=P.pos.y;FT.stair=FT.lx=FT.lz=undefined;
  } else {
    if(Math.hypot(FT.x-P.pos.x,FT.z-P.pos.z)>3.2||Math.abs((FT.y||0)-P.pos.y)>2){toast('Too far from the bike','Walk back to it, it\'s on your map');return;}
    P.foot=false;lookYaw=0;lookPitch=0;
  }
}
