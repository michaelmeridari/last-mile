/* ---------- walk-in buildings: café, depot, games shop ----------
   Hollow shells with a doorway; the room inside is flat unlit colours and only drawn when you're near. */
const SHELLS=[];const SW=18,SD=14,SH=5,ID=12,IH=4.2;
function boardTex(lines,bg,fg,w=512,h=160){return lazyTex(w,h,g=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  lines.forEach((l,i)=>{let z=i?30:46;do g.font=(i?'700 ':'italic 900 ')+z+'px Rubik, sans-serif';while(g.measureText(l).width>w*.90&&--z>12);g.fillText(l,w/2,h*(i+1)/(lines.length+1));});});}
const STYLE={
  cafe:{ext:0xc8643c,awn:0xf3e6c8,signC:'#ffd98a',floor:0x6b4a33,ceil:0xf0e6d6,back:0xe8d6b8,side:0xd8c4a4,front:0xcbb796,counter:0x5a3a28,top:0x2e2e2e},
  depot:{ext:0x4a5a7a,awn:0xffb347,signC:'#ffb347',floor:0x5a5d66,ceil:0xd0d4dc,back:0x8a9099,side:0x7a808a,front:0x747a84,counter:0x3a4a6a,top:0x22252e},
  garage:{ext:0x5a5f66,awn:0xb03a2a,signC:'#ffb347'},
  club:{ext:0x2a2433,awn:0x6a1f52,signC:'#ff7ac0'},
  bikes:{ext:0x7d3b2e,awn:0x24443c,signC:'#ffd98a'},
  embassy:{ext:0xe8dcc2,awn:0x8a2a3a,signC:'#f0d060'},
  bank:{ext:0xb9b09a,awn:0x1f3a34,signC:'#ffd98a'},
  track:{ext:0x3a4452,awn:0xc4282a,signC:'#ffd84a'},
  hotel:{ext:0x7c4a3c,awn:0x1f4a44,signC:'#ffd98a'},
  games:{ext:0x5a3db8,awn:0xff5fa8,signC:'#5fe3ff',floor:0x1e1836,ceil:0x15102a,back:0x2a2050,side:0x241a46,front:0x201840,counter:0x3a2a7a,top:0xff5fa8}};
/* ---------- Pixel Pit high-score board (one canvas, shown in every shop) ---------- */
const LB_LOCALS=[['Gus at the depot',.9],['Mo from Kestrel Bay',.75],['Fenmoor Phil',.6],['Larch Cross Lou',.45],['Brannock Bea',.3]];
const lbC=document.createElement('canvas');lbC.width=512;lbC.height=640;const lbT=new THREE.CanvasTexture(lbC),lbNC=document.createElement('canvas');lbNC.width=512;lbNC.height=640;const lbNT=new THREE.CanvasTexture(lbNC);   /* the N ones hang in Pixel Peak, for the games sold there */
function drawLeaderboard(){
  try{GAMES;BEST;}catch(_){return;}   /* phone.js not loaded yet: main draws it at start */
  for(const nv of['','nv']){const g=(nv?lbNC:lbC).getContext('2d');g.fillStyle='#120c26';g.fillRect(0,0,512,640);
  g.strokeStyle='#5fe3ff';g.lineWidth=6;g.strokeRect(8,8,496,624);
  g.fillStyle='#ff5fa8';g.font='900 40px Rubik, sans-serif';g.textAlign='center';g.fillText('HIGH SCORES',256,62);
  let y=100;
  for(const id in GAMES){if((GAMES[id].nv||'')!==nv)continue;
    /* the locals' scores are fixed per game, so the board stays the same in every shop */
    let seed=0;for(const ch of id)seed=(seed*31+ch.charCodeAt(0))%997;
    const top=[10,25,40][Object.keys(GAMES).indexOf(id)%3]+seed%17;
    const rows=LB_LOCALS.slice(0,3).map(([n,f],i)=>[n,Math.max(1,Math.round(top*f))]);
    if(BEST[id])rows.push(['YOU',BEST[id]]);for(const n in RIVALS)if(RIVALS[n][id])rows.push([n,RIVALS[n][id],1]);rows.sort((a,b)=>b[1]-a[1]);
    g.fillStyle='#5fe3ff';g.font='800 28px Rubik, sans-serif';g.textAlign='left';g.fillText(GAMES[id].name.toUpperCase(),30,y);y+=10;
    rows.slice(0,4).forEach(([n,s,mate],i)=>{y+=34;const me=n==='YOU';g.fillStyle=me?'#ffb347':mate?'#7cf2a0':'#f3f3f3';g.font=(me?'800 ':'600 ')+'24px Rubik, sans-serif';
      g.textAlign='left';g.fillText((i+1)+'. '+n,44,y);g.textAlign='right';g.fillText(String(s),480,y);});
    y+=40;
  }}
  lbT.needsUpdate=lbNT.needsUpdate=true;
}
/* ---- rooms ----
   The whole inside of a shop is one mesh with one material: the shader lights it from the room's own
   lamps and the windows, and paints boards, carpet, plaster and screens by style number.
   0 plain 1 floorboards 2 concrete 3 arcade carpet 4 panelling 5 plaster 6 glowing 7 wood 8 tiles 9 metal 10 arcade screen */
/* the rooms with the light switched off (js/switches.js): sB is the one this bit of wall's in, if it's in one */
const SW_GL='uniform float uOffN;uniform vec4 uOff[12];bool inB(vec4 b,vec3 q){return q.x>b.x&&q.x<b.y&&q.z>b.z&&q.z<b.w;}',SW_IN='vec4 sB=vec4(0.);float sD=0.;for(int i=0;i<12;i++){if(float(i)>=uOffN)break;if(inB(uOff[i],p+n*.03)){sB=uOff[i];sD=1.;break;}}',swU=()=>({uOffN:{value:0},uOff:{value:Array.from({length:12},()=>new THREE.Vector4())}});
function roomMat(o){return new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,uniforms:{...PHOTO.u,...swU(),uNight:FX.night,uTime:FX.time,uAmb:{value:new THREE.Color(o.amb)},uLC:{value:new THREE.Color(o.lamp)},uL:{value:o.lamps.map(l=>new THREE.Vector4(...l))}},
  vertexShader:PHOTO_RVS[0]+'attribute vec4 fA;varying vec3 vP,vN,vC;varying float vS,vK;void main(){vP=position;vN=normal;vC=color;vS=fA.z;vK=fA.w;'+PHOTO_RVS[1]+'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:phLean(`${PHOTO_GL}uniform float uNight,uTime;uniform vec3 uAmb,uLC;uniform vec4 uL[${o.lamps.length}];${SW_GL}varying vec3 vP,vN,vC;varying float vS,vK;${GLSL_NOISE}
  void main(){vec3 c=vC,p=vP,n=normalize(vN);if(!gl_FrontFacing)n=-n;float s=floor(vS+.5),glow=0.,sp=0.;vec2 fl=p.xz,wl=abs(n.x)>abs(n.z)?vec2(p.z,p.y):vec2(p.x,p.y);
   if(s==1.){float r=floor(p.x/.19),z=p.z+h21(vec2(r,3.))*4.,k=floor(z/1.9);c*=.78+.34*h21(vec2(r,k))+.16*vn(vec2(p.x*38.,p.z*2.2));float a=fwidth(p.x)/.19;vec2 e=abs(fract(vec2(p.x/.19,z/1.9))-.5);c*=1.-.55*max(smoothstep(.47-a,.5,e.x)*smoothstep(.8,.2,a),smoothstep(.497,.5,e.y));sp=.18;}
   else if(s==2.){c*=.80+.22*vn(fl*.9)+.14*vn(fl*5.)+.05*vn(fl*40.);c*=1.-.14*smoothstep(.55,.95,vn(fl*1.7+8.)*.7+vn(fl*6.)*.3);vec2 e=abs(fract(fl/3.4)-.5);c*=1.-.4*smoothstep(.494,.5,max(e.x,e.y));sp=.10;}
   /* cloth, off the floor: seats, beds, coats, as in the homes. On the floor it's the arcade's carpet */
   else if(s==3.&&p.y>.2){float k=smoothstep(.45,.75,abs(n.y));c*=.80+.20*mix(vn(wl*34.),vn(fl*34.),k)+.10*mix(vn(wl*7.),vn(fl*7.),k);}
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
   ${PHOTO_ROOM}${SW_IN}if(glow>.5){gl_FragColor=vec4(c*(1.-sD*.74),1.);return;}
   vec3 L=uAmb*(.72+.28*n.y)*(1.-sD*mix(.12,.62,uNight));vec3 V=normalize(cameraPosition-(vec3(0.)));
   for(int i=0;i<${o.lamps.length};i++){vec3 d=uL[i].xyz-p;float r2=dot(d,d),r=sqrt(r2);float nl=clamp(dot(n,d/r)*.85+.15,0.,1.);if(sD>.5&&!inB(sB,uL[i].xyz))nl*=.10;L+=uLC*uL[i].w*nl/(1.+r2*.16);if(sp>0.&&n.y>.9){vec3 q=vec3(uL[i].x,0.,uL[i].z)-vec3(p.x,0.,p.z);L+=uLC*uL[i].w*sp*exp(-dot(q,q)*.9);}}
   /* daylight falling in through the two front windows */
   for(int k=0;k<2;k++){vec3 d=vec3(k==0?-5.:5.,1.9,6.9)-p;float r2=dot(d,d);float nl=clamp(dot(n,normalize(d)),0.,1.);L+=vec3(.86,.93,1.)*(1.-uNight)*.95*nl/(1.+r2*.22);}
   if(n.y>.9&&p.y<.2){float px=min(abs(abs(p.x)-5.),9.);L+=vec3(1.,.93,.78)*(1.-uNight)*.38*smoothstep(2.4,2.1,px)*smoothstep(3.1,3.6,p.z)*smoothstep(6.4,6.,p.z);}
   /* corners and undersides gather shade */
   float ao=smoothstep(0.,.9,p.y+.25)*.22+.78;ao*=mix(.72,1.,smoothstep(0.,1.1,min(8.62-abs(p.x)+(abs(n.x)>.7?9.:0.),6.66-abs(p.z)+(abs(n.z)>.7?9.:0.))));ao*=mix(.80,1.,smoothstep(0.,.7,4.2-p.y+(n.y<-.7?9.:0.)));if(p.y<.35&&n.y<.5)ao*=.66+.34*smoothstep(0.,.35,p.y);
   vec3 o=c*L*ao;o=mix(o,1.-exp(-o*1.25),smoothstep(.45,1.1,max(o.r,max(o.g,o.b))));gl_FragColor=vec4(o,1.);}`)});}
/* builder for a room: GB with a current style, plus helpers for furniture. rot turns a piece about its own spot */
class Room extends GB{
  constructor(){super(true);this.fd=[0,0,0,0];this.sh=[];this.people=[];this.solids=[];}
  st(n,k){this.fd=[0,0,n,k||0];return this;}
  shade(x,z,w,d,o){const m=this.m;let X=x,Z=z,W=w,D=d;if(m){X=x*m.co+z*m.si+m.x;Z=-x*m.si+z*m.co+m.z;if(Math.abs(m.si)>.7){W=d;D=w;}}this.sh.push([X,Z,W,D,o||.55]);}
  solid(x,z,hw,hd){this.solids.push([x-hw,x+hw,z-hd,z+hd]);}
  /* a wooden chair facing -z */
  chair(x,z,rot,c){this.at(x,0,z,rot).st(7);const C=new THREE.Color(c||0x6e452b),L=C.clone().multiplyScalar(1.12),D=C.clone().multiplyScalar(.86);
    /* a dished seat, legs that splay, rungs between them, a back that leans with a curved rail and slats */
    this.soft(-.21,.438,-.21,.21,.475,.20,L,.014,-.006,.06);for(const a of[-1,1]){this.tube([a*.190,.03,-.185],[a*.165,.44,-.165],.014,.021,7,C);this.tube([a*.185,.03,.200],[a*.170,.45,.180],.014,.021,7,C);this.tube([a*.170,.45,.180],[a*.176,.90,.252],.020,.014,7,C,true);this.tube([a*.180,.20,-.178],[a*.178,.20,.192],.009,.009,5,D);}this.tube([-.179,.20,.01],[.179,.20,.01],.009,.009,5,D);this.box(-.165,.40,-.172,.165,.44,-.156,D,true);
    const n=4,X=k=>lerp(-.195,.195,k/n),Z=k=>.243+.028*Math.sin(k/n*Math.PI);for(let k=0;k<n;k++){const a=X(k),e=X(k+1),p=Z(k),q=Z(k+1);this.quad([e,.80,p<q?q-.009:q-.009],[a,.80,p-.009],[a,.905,p+.007],[e,.905,q+.007],L);this.quad([a,.80,p+.011],[e,.80,q+.011],[e,.905,q+.027],[a,.905,p+.027],L);this.quad([a,.905,p+.027],[e,.905,q+.027],[e,.905,q+.007],[a,.905,p+.007],L);this.quad([a,.80,p-.009],[e,.80,q-.009],[e,.80,q+.011],[a,.80,p+.011],D);}
    for(const u of[-.095,0,.095])this.quad([u+.020,.47,.182],[u-.020,.47,.182],[u-.020,.81,.262],[u+.020,.81,.262],C);
    this.seat(0,-.02,0,0,true);this.shade(0,0,.75,.75,.4);this.m=null;}
  roundTable(x,z,r,c){this.at(x,0,z,0).st(9);this.tube([0,.02,0],[0,.74,0],.035,.035,8,0x2b2b2e);this.tube([0,.0,0],[0,.045,0],.24,.22,14,0x2b2b2e,true);this.st(7);this.tube([0,.735,0],[0,.77,0],r,r,22,c||0x9a6a42,true);this.shade(0,0,r*2.6,r*2.6,.5);this.m=null;this.solid(x,z,r*.8,r*.8);}
  parcel(x,y,z,w,h,d,rot,c){this.at(x,y,z,rot).st(0);const C=new THREE.Color(c||0xb98a58);this.box(-w/2,0,-d/2,w/2,h,d/2,C);const t=C.clone().multiplyScalar(1.22);this.box(-.028,h,-d/2-.002,.028,h+.003,d/2+.002,t);this.box(-.028,h*.7,d/2,.028,h,d/2+.003,t);this.box(-.028,h*.7,-d/2-.003,.028,h,-d/2,t);this.box(w*.08,h*.22,d/2,w*.38,h*.52,d/2+.004,0xe9e6dc);this.box(-w*.38,h*.22,-d/2-.004,-w*.08,h*.52,-d/2,0xe9e6dc);this.m=null;}
  pendant(x,z,y,c){this.at(x,0,z,0).st(0);this.tube([0,y+.18,0],[0,IH,0],.007,.007,4,0x1c1c1c);this.st(9);this.tube([0,y,0],[0,y+.2,0],.22,.05,16,c||0x26392f);this.st(6);this.tube([0,y+.01,0],[0,y+.06,0],.07,.05,8,0xffe2ae,true);this.quadDisc(0,y+.03,0,.17,0xffd08a);this.m=null;}
  quadDisc(x,y,z,r,c){const C=_gc.set(c).clone(),k=this.k;this.v(x,y,z,0,-1,0,C);for(let i=0;i<=14;i++){const a=i/14*6.2832;this.v(x+Math.cos(a)*r,y,z+Math.sin(a)*r,0,-1,0,C);if(i)this.i.push(k,k+i,k+i+1);}}
  plant(x,z,h,r){this.at(x,0,z,0).st(0);this.tube([0,0,0],[0,.38,0],.15,.20,12,0xb06a45);this.tube([0,.34,0],[0,.345,0],.18,.18,12,0x33251b,true);
    for(let k=0;k<13;k++){const a=k*2.4,q=.12+.28*r(),H=h*(.6+.4*r()),tip=[Math.cos(a)*q*1.6,.38+H,Math.sin(a)*q*1.6],mid=[Math.cos(a)*q*.8,.38+H*.62,Math.sin(a)*q*.8],w=.05+.03*r(),wx=-Math.sin(a)*w,wz=Math.cos(a)*w,c=_gc.setRGB(.20+.10*r(),.38+.14*r(),.17).clone();this.quad([0,.36,0],[mid[0]+wx,mid[1],mid[2]+wz],tip,[mid[0]-wx,mid[1],mid[2]-wz],c);}this.shade(0,0,.9,.9,.5);this.m=null;}
  /* something flat with a picture on it goes in as its own little mesh */
}
/* paper isn't a lamp: the palest parts of a picture are held just under where the night's glow begins */
const picSoft=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float pm=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));if(pm>.52)diffuseColor.rgb*=(.52+(pm-.52)*.44)/pm;}');};
const picMesh=(g,tex,w,h,x,y,z,ry)=>{const M=new THREE.MeshBasicMaterial({map:tex});M.onBeforeCompile=picSoft;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),M);m.position.set(x,y,z);m.rotation.y=ry||0;m.userData.pic=1;g.add(m);return m;};
const canTex=lazyTex;      /* core.js */
/* small framed views of Aldmoor for the café walls */
const _pics={};
function landscapeTex(k){return _pics[k]||(_pics[k]=canTex(256,192,(g,w,h)=>{const r=mulberry(k*31+4),S=[['#f0b48a','#7a86b8'],['#a9cbe0','#e8e2cf'],['#3a3560','#d98a6a'],['#d6dfe0','#8fb0c4']][k%4],gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,S[1]);gr.addColorStop(.7,S[0]);g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,244,214,.9)';g.beginPath();g.arc(w*(.25+r()*.5),h*.38,13,0,7);g.fill();for(let q=0;q<4;q++){g.fillStyle=`hsl(${95+q*8+r()*20},${22+q*5}%,${52-q*10}%)`;g.beginPath();g.moveTo(0,h);let y=h*(.5+q*.12);for(let x=0;x<=w;x+=8)g.lineTo(x,y+Math.sin(x*.02*(1+q*.4)+r()*.3+k+q*2)*12);g.lineTo(w,h);g.fill();}g.strokeStyle='rgba(60,58,64,.8)';g.lineWidth=5;g.beginPath();g.moveTo(w*.45,h);g.quadraticCurveTo(w*.62,h*.8,w*.5,h*.66);g.stroke();}));}
const pastel=[0x8a3b32,0x2f5a4a,0x2c4a68,0xc48a35,0x5b4a6e];

/* ---- The Lantern Hotel: a lobby across the front, a corridor down the middle, two rooms off each side ---- */
const HLIT={sw:[]},HDOORS={};     /* the bedroom doors, by room number */
const HWIN=[-4.69,-.6],HW2=.85;
const HROOMS=[{n:1,s:1,q:1},{n:2,s:-1,q:1},{n:3,s:1,q:-1},{n:4,s:-1,q:-1}].map(o=>({...o,zc:o.q<0?-4.69:-.6,zh:o.q<0?-6.66:1.34,zo:o.q<0?-2.71:-2.59,zd:(o.q<0?-4.69:-.6)-o.q*1.12}));
/* q: which way the bed's head points. zh: the wall it is against, zo: the wall opposite, zd: the door */
function furnishHotel(b,g,r,rn){
  const F=FINISH.hotel,dh=1.05,SK=0xe6dfce;
  const box=(a,c,y0,y1,e,f,col,o)=>b.box(Math.min(a,c),y0,Math.min(e,f),Math.max(a,c),y1,Math.max(e,f),col,o);
  const part=(x0,x1,z0,z1)=>{b.st(F.dado[0]);box(x0,x1,0,dh,z0,z1,F.dado[1]);b.st(5);box(x0,x1,dh,IH,z0,z1,F.wall);b.st(0);const e=.018;box(x0-e,x1+e,0,.13,z0-e,z1+e,SK);box(x0-e,x1+e,dh,dh+.05,z0-e,z1+e,SK,true);b.solids.push([Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1)]);};
  const arm=(x,z,rot,c)=>{b.at(x,0,z,rot).st(3);const C=new THREE.Color(c),D=C.clone().multiplyScalar(.84),K=C.clone().multiplyScalar(1.06);b.soft(-.41,.13,-.38,.41,.41,.42,D,.04);b.soft(-.29,.38,-.39,.29,.515,.24,K,.045,.012,.05);b.shell([[.13,-.42,.42,.27,.45,.04],[.80,-.41,.41,.26,.46,.05],[.98,-.37,.37,.28,.47,.06],[1.02,-.30,.30,.32,.45,.05]],C,.004);b.shell([[.50,-.28,.28,.14,.29,.05],[.56,-.29,.29,.11,.30,.06],[.82,-.28,.28,.15,.32,.06],[.92,-.22,.22,.20,.32,.04]],K,.004);for(const s of[-1,1]){const a=s<0?-.44:.29;b.shell([[.13,a+.01,a+.14,-.39,.42,.03],[.55,a+.01,a+.14,-.39,.42,.03],[.60,a-.008,a+.158,-.405,.42,.05],[.645,a+.03,a+.12,-.38,.40,.04]],C,.004);}b.st(7);for(const p of[-.35,.35])for(const q of[-.32,.36])b.tube([p*1.04,0,q],[p,.14,q],.017,.028,8,0x3a2418);b.seat(0,-.03,0,.52);b.shade(0,0,1.4,1.4,.5);b.m=null;b.solid(x,z,.42,.42);};
  /* walls */
  for(const s of[-1,1]){part(s*1.1,s*8.68,1.36,1.46);part(s*1.22,s*8.68,-2.70,-2.60);
    const D=HROOMS.filter(o=>o.s===s).sort((a,c)=>a.zd-c.zd);let z=-6.68;for(const o of D){part(s*1.1,s*1.22,z,o.zd-.6);z=o.zd+.6;b.st(5);box(s*1.1,s*1.22,2.2,IH,o.zd-.6,o.zd+.6,F.wall);b.st(0);for(const e of[-1,1])box(s*1.07,s*1.25,0,2.26,o.zd+e*.60-.05,o.zd+e*.60+.05,SK);box(s*1.07,s*1.25,2.16,2.26,o.zd-.65,o.zd+.65,SK,true);}part(s*1.1,s*1.22,z,1.36);}
  b.st(5);box(-1.1,1.1,2.75,IH,1.36,1.46,F.wall);b.st(0);box(-1.14,1.14,2.69,2.79,1.33,1.49,SK,true);for(const s of[-1,1])box(s*1.06,s*1.16,0,2.75,1.33,1.49,SK);
  /* corridor: a runner, wall lights, a view at the end */
  b.st(0);b.box(-.62,.031,-6.3,.62,.040,1.3,0x5a2430,true);for(const s of[-1,1])box(s*.52,s*.56,.040,.043,-6.3,1.3,0xc9a45a,true);
  const sconce=(x,y,z,s)=>{b.st(9);box(x,x-s*.05,y-.12,y+.02,z-.04,z+.04,0xb08a4a);b.st(6);b.ball(x-s*.10,y+.08,z,.065,0xffdca4);};
  for(const s of[-1,1])for(const z of[-3.05,.9])sconce(s*1.1,1.95,z,s);
  picMesh(g,landscapeTex(1),1.3,.95,0,1.75,-6.655);b.st(7);for(const x of[-.68,.68])b.box(x-.04,1.23,-6.67,x+.04,2.27,-6.63,0x3a2a1e);for(const y of[1.23,2.21])b.box(-.72,y,-6.67,.72,y+.06,-6.63,0x3a2a1e);
  /* the four rooms */
  for(const o of HROOMS){const{s,q,zc,zh,zo,zd,n}=o,C=[0x2f6a72,0x8a3b32,0x4d6b3a,0x5b4a7a][n-1],Cd=new THREE.Color(C).multiplyScalar(.75),rb=q<0?0:Math.PI,rd=q<0?Math.PI:0,bx=s*5.3;
    /* number by the door, and the door swung into the room */
    picMesh(g,canTex(96,96,(c,w,h)=>{c.fillStyle='#1f4a44';c.fillRect(0,0,w,h);c.strokeStyle='#ffd98a';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#ffd98a';c.textAlign='center';c.textBaseline='middle';c.font='900 58px Rubik, sans-serif';c.fillText(n,w/2,h/2+4);}),.24,.24,s*1.09,1.62,zd+q*.92,-s*Math.PI/2);
    {const p=new GB(),G=0x1f4a44;p.box(0,.04,-.022,1.14,2.14,.022,G,true);for(const f of[-1,1]){for(const[a,c]of[[.25,.95],[1.15,1.95]])p.box(.16,a,f*.022-.004,.98,c,f*.022+.004,0x18403a,true);p.tube([1.04,1.02,f*.02],[1.04,1.02,f*.065],.012,.012,6,0xc9b26a);p.tube([1.05,1.02,f*.065],[.93,1.02,f*.065],.011,.011,6,0xc9b26a,true);}
     const m=new THREE.Mesh(p.build(),furnMat),op=s>0?0:Math.PI,cl=s>0?-q*Math.PI/2:q>0?Math.PI*1.5:Math.PI/2;m.position.set(s*1.16,0,zd-q*.57);m.rotation.y=op;g.add(m);HDOORS[n]={m,op,cl,zd,s,q,shut:false};}
    /* bed */
    b.hrInn=1;HF.bed(b,bx,zh,rb,C,{w:.86,wood:0x5a3822});
    picMesh(g,landscapeTex(n),1.15,.80,bx,1.86,zh-q*.02,q<0?0:Math.PI);b.at(bx,0,zh,rb).st(7);for(const x of[-.6,.6])b.box(x-.03,1.42,0,x+.03,2.30,.04,0x3a2a1e);for(const y of[1.42,2.24])b.box(-.63,y,0,.63,y+.06,.04,0x3a2a1e);b.m=null;
    /* wardrobe between the bed and the corridor */
    HF.wardrobe(b,s*2.35,zh,rb,0x6a4529);
    /* desk, mirror, tea tray and a telly on the wall opposite */
    b.at(s*5.0,0,zo,rd).st(7);b.box(-.8,.72,.03,.8,.76,.58,0x7c5232,true);for(const x of[-.76,.76])for(const z of[.07,.54])b.box(x-.025,0,z-.025,x+.025,.72,z+.025,0x5a3822);b.box(-.76,.58,.05,.76,.72,.08,0x6a4529);b.box(-.76,.62,.08,.76,.72,.53,0x6a4529,true);for(const k of[-1,1])HF.front(b,k<0?-.74:.01,k<0?-.01:.74,.625,.715,.53,0x7c5232,'d');b.st(9);b.tube([-.5,.76,.3],[-.5,.79,.3],.17,.17,16,0xb9bdc2,true);b.tube([-.55,.79,.28],[-.55,.95,.28],.07,.055,12,0xd8dbde,true);b.st(0);for(const z of[.24,.38])b.tube([-.40,.79,z],[-.40,.87,z],.032,.036,9,z<.3?0xf2ede2:C);
    b.box(-.52,1.22,0,.52,1.84,.045,0x101114);b.st(9);b.box(-.49,1.25,.045,.49,1.81,.048,0x1a1d24);b.shade(0,.3,2,1.1,.5);b.m=null;b.solid(s*5.0,zo+q*.3,.8,.28);b.chair(s*5.05,zo+q*.86,rd+Math.PI*0+(n%2?.35:-.25),0x5a3822);
    HLIT.sw.push({i:n-1,x:s*1.30,z:zd+q*.80,key:'inn.0.'+(n-1),box:{x0:Math.min(s*1.22,s*8.7),x1:Math.max(s*1.22,s*8.7),z0:Math.min(zh,zo),z1:Math.max(zh,zo)}});swPlate(b,s*1.222,zd+q*.80,s,0);
    (b.laps=b.laps||[]).push([s*5.0+(q<0?-.02:.02),zo+q*.305,.8,.275,.76,0]);
    /* the desk is where a helmet goes when somebody's in: see lidGoes in courier.js */
    /* window: curtains, a chair in the light, and a rug */
    for(const e of[-1,1])for(let k=0;k<5;k++){b.st(0);const z=zc+e*(HW2+.06+k*.075-.12),x=s*(8.60-(k%2)*.05);b.tube([x,.12,z],[x,2.66,z],.05,.042,6,k%2?C:Cd);}b.st(9);b.tube([s*8.58,2.70,zc-1.35],[s*8.58,2.70,zc+1.35],.016,.016,6,0xb08a4a);
    arm(s*7.85,zc-q*1.18,s>0?(q>0?-.75:-2.4)+Math.PI:(q>0?.75:2.4)+Math.PI,0xb8a27a);
    b.st(0);const rz=zc-q*.45;box(bx-1.75,bx+1.75,.031,.038,rz-.95,rz+.95,Cd,true);box(bx-1.6,bx+1.6,.038,.041,rz-.8,rz+.8,0xcbb98f,true);box(bx-1.5,bx+1.5,.041,.044,rz-.7,rz+.7,C,true);
    b.pendant(s*4.1,zc-q*.35,2.65,C);
  }
  /* reception */
  b.st(4);b.box(-6.9,0,3.0,-3.0,1.06,3.5,0x5a3822);b.st(7);b.box(-7.0,1.06,2.92,-2.9,1.12,3.62,0x7c5232,true);b.box(-6.9,0,3.5,-3.0,.12,3.53,0x3a2418);b.shade(-4.95,3.4,4.6,1.9,.6);b.solids.push([-7,-2.9,2.95,3.6]);
  picMesh(g,boardTex(['THE LANTERN','Reception'],'#1f4a44','#ffd98a'),2.6,.82,-4.95,3.05,1.475);
  b.st(7);b.box(-6.0,1.35,1.46,-3.9,2.45,1.52,0x5a3822);for(let k=0;k<12;k++){const x=-5.78+(k%6)*.34,y=2.1-Math.floor(k/6)*.5;b.st(7);b.box(x-.13,y-.16,1.52,x+.13,y-.14,1.60,0x7c5232);b.st(9);b.ball(x,y+.1,1.54,.018,0xc9b26a);b.tube([x,y+.08,1.54],[x,y-.05,1.54],.012,.02,5,k%5?0xc9b26a:0x9ea3a8);}
  b.st(9);b.tube([-3.7,1.12,3.35],[-3.7,1.13,3.35],.06,.06,14,0x2b2b2e,true);b.ball(-3.7,1.135,3.35,.048,0xd8b45a,.036);b.at(-5.6,1.12,3.2,Math.PI).st(0);b.box(-.05,0,.02,.05,.12,.08,0x202226);b.box(-.27,.1,.02,.27,.44,.06,0x202226);b.st(6);b.box(-.25,.12,.0,.25,.42,.02,0x4f8aa4);b.m=null;b.st(0);b.box(-4.8,1.12,3.1,-4.35,1.14,3.42,0xf0ece2);b.box(-4.57,1.14,3.1,-4.56,1.143,3.42,0x9a948a);
  b.people.push(look(rn,{kind:'staff',top:0x1f4a44,leg:0x22252c,x:-4.6,z:2.35,yaw:Math.PI,pose:3}));
  /* fireplace and two good chairs */
  b.at(5.2,0,1.46,0).st(8);b.box(-1.0,0,0,-.55,1.25,.32,0xb06a55);b.box(.55,0,0,1.0,1.25,.32,0xb06a55);b.box(-1.0,.92,0,1.0,1.25,.32,0xb06a55);b.st(0);b.box(-.55,0,0,.55,.92,.04,0x1c1512);b.box(-1.1,0,.0,1.1,.05,.72,0x3a3634,true);b.st(7);b.box(-1.15,1.25,0,1.15,1.33,.42,0x5a3822,true);for(let k=0;k<4;k++)b.tube([-.32+k*.05,.10+k*.05,.10+k*.05],[.32-k*.05,.10+k*.05,.20-k*.02],.05,.045,8,0x3a2418,true);
  fireAt(g,5.2,.13,1.46+.17,0,.82,.66,{floor:.056});b.st(9);b.tube([-.75,1.33,.2],[-.75,1.58,.2],.02,.02,6,0xb08a4a);b.st(0);b.box(-.12,1.33,.1,.12,1.60,.18,0x5a3822);b.m=null;b.solids.push([4.0,6.4,1.4,1.95]);
  picMesh(g,landscapeTex(2),1.5,1.05,5.2,2.35,1.475);b.st(7);for(const x of[-.79,.79])b.box(5.2+x-.04,1.78,1.46,5.2+x+.04,2.92,1.50,0x3a2a1e);for(const y of[1.78,2.86])b.box(4.37,y,1.46,6.03,y+.06,1.50,0x3a2a1e);
  b.st(0);b.box(3.4,.031,2.7,7.0,.038,5.3,0x5a2430,true);b.box(3.55,.038,2.85,6.85,.042,5.15,0x8a6a3a,true);b.box(3.65,.042,2.95,6.75,.045,5.05,0x6a2c38,true);
  arm(3.95,3.7,-1.05,0x2f5a4a);arm(6.45,3.7,1.05,0x2f5a4a);b.st(7);b.tube([5.2,.40,4.1],[5.2,.45,4.1],.48,.48,20,0x7c5232,true);b.tube([5.2,0,4.1],[5.2,.40,4.1],.05,.05,8,0x5a3822);b.shade(5.2,4.1,1.5,1.5,.45);b.solid(5.2,4.1,.36,.36);foodAt(g,'cup-saucer',5.35,.45,4.2,.13);b.st(0);b.box(4.9,.45,3.9,5.2,.465,4.12,0xd8d0bc);
  b.people.push(look(rn,{x:6.40,y:-.03,z:3.72,yaw:1.05,pose:11,kind:'coat'}));
  b.plant(2.1,2.0,1.2,rn);b.plant(-8.1,6.0,1.3,rn);b.plant(8.1,6.0,1.1,rn);b.st(0);b.box(-.95,.031,4.9,.95,.045,6.3,0x3a3230);
  for(const x of[-4.95,0])b.pendant(x,x?4.1:3.9,2.8,0x1f4a44);
  picMesh(g,boardTex(['ROOMS 1 TO 4'],'#1f4a44','#ffd98a',512,96),1.7,.32,0,3.05,1.475);
}
/* ---- the depot: the desk out front, and a back store where parcels wait in bays and get dropped on the right shelf ---- */
const BAYS=[-5.2,-2.6,0,2.6].map(x=>({x,z:-6.12,y:.47}));
/* where each kind of delivery goes (by the job's tier) */
const DROPS={Express:{x:-6.35,z:-1.12,y:.93,name:'Documents',col:'#5fe3ff'},Priority:{x:-3.9,z:-1.12,y:.93,name:'Cold store',col:'#ff9fd0'},Fragile:{x:-1.5,z:-1.12,y:.86,name:'Fragile',col:'#7cf2a0'},Standard:{x:1.15,z:-1.5,y:.13,name:'General goods',col:'#ffd98a'}};
function furnishDepot(b,g,r,rn){
  const C=[0xb98a58,0xc49a68,0xa87a48,0xb98a58,0xcfc6b4,0x8a8f96],F=THFIN[r.name]||FINISH.depot,dh=1.05;
  /* the wall between, with a wide doorway on the right */
  const part=(x0,x1,z0,z1)=>{b.st(0);b.box(x0,0,z0,x1,dh,z1,F.dado[1]);b.st(5);b.box(x0,dh,z0,x1,IH,z1,F.wall);b.solids.push([x0,x1,z0,z1]);};
  part(-8.68,3.5,-.66,-.54);part(6.3,8.68,-.66,-.54);b.st(5);b.box(3.5,2.75,-.66,6.3,IH,-.54,F.wall);b.st(9);for(const x of[3.5,6.3])b.box(x-.07,0,-.70,x+.07,2.82,-.50,0xe8b23a);b.box(3.43,2.72,-.70,6.37,2.86,-.50,0xe8b23a);
  /* strips of clear plastic pushed aside at the edges */
  b.st(0);for(const[x0,s]of[[3.6,1],[6.2,-1]])for(let k=0;k<3;k++)b.box(Math.min(x0+s*k*.07,x0+s*(k*.07+.055)),.25,-.62-k*.012,Math.max(x0+s*k*.07,x0+s*(k*.07+.055)),2.72,-.61-k*.012,0xb8c6c4);
  picMesh(g,boardTex(['PARCELS','Collections and deliveries'],'#1a2a4a','#ffb347'),2.5,.78,4.9,3.4,-.53);
  /* desk with hazard edge, computer, scales */
  const X=-3.6;b.st(9);b.box(X-2.2,0,1.3,X+2.2,1.02,2.05,0x34506e);b.st(0);for(let k=0;k<11;k++)b.quad([X-2.2+k*.4,.9,2.055],[X-2+k*.4,.9,2.055],[X-1.9+k*.4,1.02,2.055],[X-2.1+k*.4,1.02,2.055],0xe8b23a);b.st(7);b.box(X-2.3,1.02,1.2,X+2.3,1.09,2.17,0x8a6a48,true);b.shade(X,1.95,5,2,.6);b.solids.push([X-2.3,X+2.3,1.2,2.2]);
  b.at(X-.7,1.09,1.65,Math.PI).st(0);b.box(-.06,0,.05,.06,.16,.11,0x202226);b.box(-.34,.14,.04,.34,.56,.08,0x202226);b.st(6);b.box(-.31,.17,.081,.31,.53,.084,0x4f9ac4);b.box(-.28,.46,.085,.1,.49,.086,0xe8f0f4);b.st(0);b.box(-.22,0,.18,.22,.025,.34,0x2c2f34);b.m=null;
  b.st(9);b.box(X+1.2,1.09,1.42,X+1.8,1.17,1.95,0x9ea3a8);b.parcel(X+1.5,1.17,1.68,.42,.3,.34,.2);b.st(0);for(let k=0;k<5;k++)b.box(X+.2+k*.004,1.09+k*.012,1.5,X+.5+k*.004,1.10+k*.012,1.9,k%2?0xf0ece2:0xe0d8c4);
  /* what's on the wall behind it */
  picMesh(g,boardTex([r.loc.name.toUpperCase()+' JOBS','Ask at the desk'],'#1a2a4a','#ffb347'),3.3,1.05,X-1.0,3.1,-.53);
  b.st(7);b.box(X-2.4,1.2,-.54,X-.0,2.5,-.50,0x7a5a3a);picMesh(g,noticeTex(r),2.2,1.16,X-1.2,1.85,-.49);
  b.box(X+.55,1.25,-.54,X+4.15,3.3,-.49,0x4a3020);picMesh(g,depotMap(r),3.4,1.9,X+2.35,2.28,-.48);
  /* somewhere to wait: a bench, a water cooler, a plant, a trolley of parcels */
  b.at(8.1,0,3.2,-Math.PI/2).st(7);b.box(-1.1,.42,-.25,1.1,.47,.25,0x8a6a48,true);b.st(9);for(const x of[-.95,.95])b.box(x-.03,0,-.2,x+.03,.42,.2,0x55585c);b.shade(0,0,2.8,1.1,.5);b.m=null;b.solid(8.1,3.2,.3,1.1);
  b.at(8.2,0,.3,0).st(0);b.box(-.17,0,-.17,.17,1.0,.17,0xe8e6de);b.tube([0,1.0,0],[0,1.42,0],.14,.14,14,0x8fc0d8,true);b.shade(0,0,.9,.9,.5);b.m=null;b.solid(8.2,.3,.2,.2);b.plant(-8.05,6.0,1.2,rn);b.plant(2.4,.1,1.1,rn);
  b.at(-7.7,0,2.6,.1).st(9);for(const q of[-.42,.42])for(let k=0;k<6;k++)b.tube([q,.15,-.36+k*.145],[q,1.5,-.36+k*.145],.011,.011,4,0xa9afb5);b.box(-.45,.12,-.4,.45,.17,.4,0x55585c);for(const q of[-.36,.36])for(const w of[-.31,.31])b.tube([q-.025,.055,w],[q+.025,.055,w],.055,.055,9,0x1c1d20,true),b.box(q-.012,.05,w-.012,q+.012,.13,w+.012,0x6a6e74);b.shade(0,0,1.4,1.4,.5);b.m=null;{let y=.17;for(let k=0;k<3;k++){const h=.28+rn()*.14;b.parcel(-7.7+(rn()-.5)*.1,y,2.6,.62,h,.52,(rn()-.5)*.1,_p(rn,C));y+=h;}}b.solid(-7.7,2.6,.5,.45);
  b.st(0);for(const x of[3.6,6.2])b.box(x-.05,.03,-.4,x+.05,.038,6.2,0xd9b13a);
  /* ---- the back store: racking at both ends ---- */
  for(const s of[-1,1]){const x=s*8.1;for(let z=-6.3;z<=-.9;z+=1.75){b.st(9);for(const q of[-.45,.45])b.box(x+q-.04,0,z-.04,x+q+.04,3.5,z+.04,0x2f5f9a);}
    for(const y of[.35,1.45,2.55]){b.st(9);for(const q of[-.45,.45])b.box(x+q-.03,y-.1,-6.3,x+q+.03,y,-1.05,0xe07a2a);b.st(7);b.box(x-.45,y,-6.3,x+.45,y+.03,-1.05,0xa88a62,true);
      for(let z=-6.1;z<-1.4;){const w=.32+rn()*.42,h=.24+rn()*.5;if(rn()<.86)b.parcel(x+(rn()-.5)*.2,y+.03,z+w/2,.4+rn()*.3,h,w,s*(rn()-.5)*.25,_p(rn,C));z+=w+.08;}}
    b.shade(x,-3.6,1.8,6,.65);b.solid(x,-3.65,.5,2.7);}
  /* outgoing: four numbered bays along the back wall */
  BAYS.forEach((q,k)=>{b.st(7);b.box(q.x-.85,.40,-6.6,q.x+.85,.46,-5.68,0xa88a62,true);b.st(9);for(const x of[-.8,.8])for(const z of[-6.52,-5.76])b.box(q.x+x-.04,0,z-.04,q.x+x+.04,.40,z+.04,0x55585c);b.st(0);b.box(q.x-.85,.40,-5.69,q.x+.85,.465,-5.66,0xe8b23a);b.shade(q.x,-6.1,2.3,1.6,.55);b.solids.push([q.x-.85,q.x+.85,-6.7,-5.75]);
    b.box(q.x-1.05,.031,-5.3,q.x+1.05,.036,-5.22,0xe8b23a,true);for(const x of[-1.05,.97])b.box(q.x+x,.031,-6.6,q.x+x+.08,.036,-5.22,0xe8b23a,true);
    picMesh(g,canTex(192,128,(c,w,h)=>{c.fillStyle='#1a2a4a';c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.font='800 30px Rubik, sans-serif';c.fillText('BAY',w/2,28);c.fillStyle='#ffb347';c.font='900 78px Rubik, sans-serif';c.fillText(k+1,w/2,84);}),.9,.6,q.x,1.75,-6.64);});
  picMesh(g,boardTex(['OUTGOING'],'#1a2a4a','#ffb347',512,96),2.6,.48,-1.3,2.75,-6.64);
  /* deliveries: four places against the dividing wall, each with its sign */
  for(const k in DROPS){const d=DROPS[k];picMesh(g,canTex(512,128,(c,w,h)=>{c.fillStyle='#1a2a4a';c.fillRect(0,0,w,h);c.fillStyle=d.col;c.fillRect(0,h-12,w,12);c.textAlign='center';c.textBaseline='middle';let s=62;c.font='900 '+s+'px Rubik, sans-serif';while(c.measureText(d.name.toUpperCase()).width>470)c.font='900 '+(--s)+'px Rubik, sans-serif';c.fillText(d.name.toUpperCase(),w/2,58);}),1.7,.425,d.x,2.5,-.68,Math.PI);b.shade(d.x,-1.3,2.4,1.7,.5);}
  picMesh(g,boardTex(['DELIVERIES'],'#1a2a4a','#ffb347',512,96),2.6,.48,-2.7,3.15,-.68,Math.PI);
  {const d=DROPS.Express;b.st(7);b.box(d.x-.95,0,-1.45,d.x+.95,.92,-.70,0x8a6a48,true);b.box(d.x-.95,.92,-.95,d.x+.95,2.15,-.68,0x7a5a3a);b.st(0);for(let i=0;i<6;i++)for(let j=0;j<4;j++){b.box(d.x-.90+i*.305,.98+j*.29,-.957,d.x-.62+i*.305,1.23+j*.29,-.952,0x3a2a1c);if(rn()<.7)b.box(d.x-.88+i*.305,.98+j*.29,-.985,d.x-.66+i*.305,1.04+j*.29+rn()*.1,-.957,_p(rn,[0xf0ece2,0xe0d2a8,0xc8d6e0]));}b.solids.push([d.x-.95,d.x+.95,-1.45,-.66]);}
  {const d=DROPS.Priority;b.st(9);b.box(d.x-.9,0,-1.5,d.x+.9,.22,-.68,0xd8dcde,true);b.box(d.x-.9,.22,-.74,d.x+.9,2.15,-.68,0xe4eaec);for(const s of[-1,1])b.box(d.x+s*.9-.03,.22,-1.5,d.x+s*.9+.03,2.15,-.68,0xd8dcde);b.box(d.x-.93,2.05,-1.52,d.x+.93,2.2,-.68,0xc4ccd0);b.st(6);b.box(d.x-.8,2.03,-1.42,d.x+.8,2.05,-1.34,0xd8f4ff);b.st(9);for(const y of[.55,.92,1.5])b.box(d.x-.87,y-.02,-1.4,d.x+.87,y,-.75,0xb4c2c8);
    for(const y of[.24,.55,1.5])for(let x=-.65;x<.8;x+=.42)if(rn()<.75){b.st(0);b.box(d.x+x-.14,y,-1.2,d.x+x+.14,y+.2,-.92,_p(rn,[0xe8eef0,0x7fb8d8,0xd8e4ea]));}b.solids.push([d.x-.93,d.x+.93,-1.5,-.66]);}
  {const d=DROPS.Fragile;b.st(7);b.box(d.x-.95,.72,-1.45,d.x+.95,.76,-.70,0x8a6a48,true);for(const x of[-.9,.9])for(const z of[-1.4,-.76])b.box(d.x+x-.04,0,z-.04,d.x+x+.04,.72,z+.04,0x6a4a30);b.st(0);b.box(d.x-.9,.76,-1.42,d.x+.9,.85,-.74,0x4f9a6c,true);for(const s of[-1,1])b.box(d.x+s*.9-.05,.76,-1.42,d.x+s*.9+.05,1.0,-.74,0x468a60,true);b.box(d.x-.9,.76,-.80,d.x+.9,1.25,-.70,0x468a60,true);b.solids.push([d.x-.95,d.x+.95,-1.45,-.66]);}
  {const d=DROPS.Standard;b.st(7);for(let k=0;k<7;k++)b.box(d.x-.8,.10,-2.15+k*.2,d.x+.8,.13,-2.02+k*.2,0xb08c5c);for(const x of[-.75,0,.75])b.box(d.x+x-.05,0,-2.15,d.x+x+.05,.10,-.82,0x9a7848);b.parcel(d.x+.45,.13,-1.05,.6,.42,.45,.1,C[0]);b.parcel(d.x+.42,.55,-1.05,.45,.3,.4,-.2,C[4]);b.solids.push([d.x-.8,d.x+.8,-2.1,-.66]);}
  /* a pallet truck, and someone sorting */
  b.at(6.6,0,-4.6,1.2).st(7);for(const q of[-.4,0,.4]){b.box(q-.09,.09,-.5,q+.09,.12,.5,0xb08c5c);b.box(q-.05,0,-.5,q+.05,.09,.5,0x9a7848);}b.shade(0,0,1.7,1.7,.55);b.m=null;b.parcel(6.6,.12,-4.6,.8,.5,.7,1.2,C[0]);b.parcel(6.55,.62,-4.6,.5,.34,.45,.9,C[4]);b.solid(6.6,-4.6,.5,.5);
  b.st(0);b.tube([4.4,1.0,-6.5],[4.4,1.45,-6.5],.08,.08,10,0xc02a22,true);
  b.people.push(look(rn,{kind:'staff',top:0xd8d22e,leg:0x2c3540,x:X+.1,z:.55,yaw:Math.PI,pose:3}),look(rn,{kind:'casual',top:0xe07a2a,leg:0x2c3540,x:7.05,z:-2.6,yaw:-Math.PI/2,pose:3}));
}
/* ---- the race office at Wethercote Park: bets on the left, track hire on the right ---- */
const RB_C=document.createElement('canvas');RB_C.width=1024;RB_C.height=512;const RB_T=new THREE.CanvasTexture(RB_C);RB_T.anisotropy=8;
function furnishTrack(b,g,r,rn){
  for(const[x,c,t]of[[-4.4,0x7a2430,'BETS'],[4.4,0x24506b,'TRACK HIRE']]){
    b.st(4);b.box(x-2.6,0,-4.4,x+2.6,1.04,-3.6,c);b.st(7);b.box(x-2.7,1.04,-4.5,x+2.7,1.11,-3.48,0x6a4529,true);b.shade(x,-3.6,6,2.2,.6);b.solids.push([x-2.7,x+2.7,-4.5,-3.45]);
    picMesh(g,boardTex([t],'#16161c',x<0?'#ffd84a':'#5fe3ff',512,96),3.2,.6,x,3.55,-6.56);
    b.at(x-.9,1.11,-4.0,Math.PI).st(0);b.box(-.05,0,.02,.05,.14,.08,0x202226);b.box(-.32,.12,.02,.32,.50,.06,0x202226);b.st(6);b.box(-.29,.15,.0,.29,.47,.02,0x4f8aa4);b.m=null;
    b.people.push(look(rn,{kind:'staff',top:c,leg:0x22252c,x:x+.3,z:-5.0,yaw:Math.PI,pose:3}));}
  /* the big screen shows the same board as the one by the track */
  b.st(0);b.box(-2.35,1.2,-6.66,2.35,3.5,-6.6,0x101114);picMesh(g,RB_T,4.5,2.2,0,2.35,-6.585);
  /* racing pictures, a trophy case, somewhere to sit, and a few regulars */
  for(const s of[-1,1])for(const z of[-2.6,.2,3.0]){picMesh(g,racePic(Math.floor(rn()*6)),1.5,.95,s*8.6,2.1,z,-s*Math.PI/2);b.st(7);for(const y of[1.58,2.56])b.box(s*8.62-.02,y,z-.8,s*8.62+.02,y+.06,z+.8,0x2a2018);for(const a of[-.8,.8])b.box(s*8.62-.02,1.58,z+a-.03,s*8.62+.02,2.62,z+a+.03,0x2a2018);}
  b.st(7);b.box(-1.0,0,-6.2,1.0,.8,-5.6,0x4a2f1f);b.st(9);for(let k=0;k<4;k++){const x=-.72+k*.48,h=.2+.08*(k%3);b.tube([x,.8,-5.9],[x,.86,-5.9],.06,.05,10,0x2b2b2e,true);b.tube([x,.86,-5.9],[x,.86+h*.5,-5.9],.012,.012,6,0xd8b45a);b.tube([x,.86+h*.5,-5.9],[x,.86+h,-5.9],.03,.075,14,0xd8b45a);}b.solids.push([-1,1,-6.5,-5.5]);
  for(const[x,z]of[[-5.6,1.2],[5.6,1.2],[-5.2,4.0],[5.2,4.0]]){b.roundTable(x,z,.46);b.chair(x-.72,z,-Math.PI/2);b.chair(x+.72,z,Math.PI/2);foodAt(g,rn()<.5?'mug':'cup-coffee',x+.14,.77,z+.12,.12,rn()*6);if(rn()<.75){const s=rn()<.5?-1:1;b.people.push(look(rn,{x:x+s*.68,y:-.01,z,yaw:s*Math.PI/2,pose:11}));}}
  b.people.push(look(rn,{kind:'coat',x:-3.4,z:-2.6,yaw:.1,pose:0}));
  for(const x of[-4.4,4.4])for(const z of[-3.6,2.6])b.pendant(x,z,2.7,0x2a2c33);b.plant(-1.9,6,1.0,rn);b.plant(8,5.6,1.2,rn);b.st(0);b.box(-.95,.031,4.7,.95,.045,6.1,0x3a3230);
}
const racePic=k=>canTex(300,190,(g,w,h)=>{const r=mulberry(k*77+5),C=RACERS_COL[k%6];const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#cfdde4');gr.addColorStop(.55,'#e9e2cc');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#7d9a58';g.fillRect(0,h*.55,w,h);g.fillStyle='#4a4c54';g.beginPath();g.moveTo(0,h*.72);g.lineTo(w,h*.62);g.lineTo(w,h);g.lineTo(0,h);g.fill();
  g.save();g.translate(w*.52,h*.78);g.rotate(-.05);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(0,18,86,9,0,0,7);g.fill();g.fillStyle=C;g.beginPath();g.moveTo(-82,10);g.lineTo(-84,-8);g.lineTo(-40,-14);g.lineTo(-16,-36);g.lineTo(28,-36);g.lineTo(52,-12);g.lineTo(84,-6);g.lineTo(86,10);g.fill();g.fillStyle='#14161c';g.beginPath();g.moveTo(-28,-14);g.lineTo(-12,-31);g.lineTo(24,-31);g.lineTo(40,-13);g.fill();for(const x of[-52,52]){g.beginPath();g.arc(x,10,15,0,7);g.fill();}g.fillStyle='#fff';g.beginPath();g.arc(-2,-2,11,0,7);g.fill();g.fillStyle='#111';g.font='900 15px Rubik, sans-serif';g.textAlign='center';g.fillText(k+1,-2,4);g.restore();
  g.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<14;i++)g.fillRect(r()*w,h*(.72+r()*.25),30+r()*40,1.5);});
const RACERS_COL=['#c4282a','#1f62b8','#e8b81f','#2f7d3a','#e9e6dc','#1c1d22'];
/* ---- the garage: a bike on the ramp, a wall of tools, and somebody who'll suck their teeth at you ---- */
function furnishGarage(b,g,r,rn){
  const X=0;b.st(9);b.box(-4,0,-4.4,4,1.0,-3.6,0xb03a2a);b.st(0);for(let k=0;k<20;k++)b.quad([-4+k*.4,.86,-3.595],[-3.8+k*.4,.86,-3.595],[-3.7+k*.4,1.0,-3.595],[-3.9+k*.4,1.0,-3.595],k%2?0xf0ece2:0x1c1d20);b.st(7);b.box(-4.1,1.0,-4.5,4.1,1.07,-3.48,0x6a4a30,true);b.shade(0,-3.7,8.9,2.2,.6);
  b.at(-1.6,1.07,-4.0,Math.PI).st(0);b.box(-.05,0,.02,.05,.14,.08,0x202226);b.box(-.32,.12,.02,.32,.50,.06,0x202226);b.st(6);b.box(-.29,.15,0,.29,.47,.02,0x4f8aa4);b.m=null;b.st(0);b.box(1.2,1.07,-4.15,1.6,1.16,-3.85,0x3a3d42);b.st(6);b.box(1.24,1.16,-4.1,1.56,1.165,-3.95,0x7cf2a0);foodAt(g,'mug',2.6,1.07,-3.9,.12);
  picMesh(g,boardTex([r.name.toUpperCase(),'Repairs, resprays, straight talking'],'#1c1d20','#ffb347'),4.6,1.15,0,3.05,-6.57);
  /* pegboard of tools behind the counter */
  b.st(7);b.box(-4.6,1.15,-6.64,4.6,2.35,-6.58,0xb98d5e);b.st(9);for(let k=0;k<17;k++){const x=-4.35+k*.27,h=.28+rn()*.4;b.box(x-.018,2.2-h,-6.57,x+.018,2.2,-6.55,0x9ea3a8);b.box(x-.045,2.12,-6.57,x+.045,2.24,-6.545,0x9ea3a8);if(k%3===0)b.box(x-.03,2.2-h-.12,-6.57,x+.03,2.2-h,-6.54,0xc4282a);}
  for(let k=0;k<5;k++){const x=1.2+k*.68;b.tube([x,1.75,-6.57],[x,1.75,-6.54],.2,.2,18,0x55585c,true);b.tube([x,1.75,-6.56],[x,1.75,-6.53],.07,.07,10,0xb98d5e,true);}
  /* two ramps, one with a bike in bits */
  for(const s of[-1,1]){const x=s*5.6;b.st(9);b.box(x-.55,.42,-1.4,x+.55,.52,1.5,0x2f5f9a,true);b.box(x-.45,.0,-.9,x+.45,.08,1.0,0x3a3d42);for(const q of[-.38,.38]){b.tube([x+q,.06,-.8],[x+q,.45,.6],.035,.035,6,0x8a9096);b.tube([x+q,.06,.6],[x+q,.45,-.8],.035,.035,6,0x8a9096);}b.quad([x-.5,.03,2.3],[x+.5,.03,2.3],[x+.5,.5,1.5],[x-.5,.5,1.5],0x2f5f9a);b.shade(x,.3,2.2,4.4,.6);b.solid(x,.3,.6,1.9);}
  {const m=stillBike(0,pick2(rn,[0x2f66b8,0x4a8a3c,0x7a4aa8,0xe6dcc0]));m.position.set(-5.6,.52,0);m.rotation.y=.06;g.add(m);}
  b.st(9);b.tube([5.6,.85,.3],[5.6,.85,-.3],.17,.17,14,0x8a9096,true);b.box(5.35,.52,-.35,5.85,.82,.35,0x55585c,true);for(let k=0;k<5;k++)b.box(5.33,.56+k*.05,-.37,5.87,.575+k*.05,.37,0x3a3d42);
  /* tyres, drums, tool chests, a bench */
  for(let k=0;k<4;k++)for(let j=0;j<5;j++){if(rn()<.12)continue;b.st(0);const z=3.2+j*.62,y=.55+k*.72;b.at(-8.2,y,z,0);b.tube([-.10,0,0],[.10,0,0],.31,.31,18,0x1c1d20,true);b.st(9);b.tube([-.105,0,0],[.105,0,0],.17,.17,14,0x6a6e74,true);b.m=null;}b.st(9);for(const z of[2.85,6.0])b.box(-8.55,0,z-.03,-7.85,3.1,z+.03,0x2f5f9a);for(let k=0;k<4;k++)b.box(-8.5,.20+k*.72,2.85,-7.9,.24+k*.72,6.0,0xe07a2a);b.shade(-8.1,4.4,1.6,3.8,.6);b.solids.push([-8.68,-7.8,2.8,6.1]);
  b.st(9);for(const[x,z,c]of[[-8.1,-1.2,0x2f5f9a],[-8.1,-.5,0xc4282a]]){b.tube([x,0,z],[x,.88,z],.29,.29,18,c,true);for(const y of[.28,.58])b.tube([x,y,z],[x,y+.03,z],.30,.30,18,c);b.solid(x,z,.3,.3);}
  for(const z of[2.2,3.4]){b.box(7.9,.12,z-.5,8.5,1.05,z+.5,0xc4282a,true);for(let k=0;k<5;k++)b.box(7.885,.2+k*.17,z-.45,7.9,.32+k*.17,z+.45,0x8a2018);b.box(7.87,.12,z-.5,7.9,.16,z+.5,0x1c1d20);for(const x of[7.99,8.41])for(const q of[-.4,.4])b.tube([x,.06,z+q-.03],[x,.06,z+q+.03],.06,.06,9,0x1c1d20,true);b.solid(8.2,z,.35,.5);}b.shade(8.1,2.8,1.5,2.8,.5);
  b.st(7);b.box(7.7,.86,-2.6,8.6,.93,.4,0x8a6a48,true);for(const z of[-2.5,.3])b.box(7.8,0,z-.05,8.5,.86,z+.05,0x5a3b28);b.st(9);b.box(8.0,.93,-1.4,8.35,1.12,-1.1,0x3a5f8a,true);b.box(7.95,1.05,-1.33,8.4,1.15,-1.17,0x55585c);b.solids.push([7.7,8.68,-2.6,.4]);b.shade(8.1,-1.1,1.6,3.6,.5);
  /* oil on the floor, yellow bay lines, posters */
  b.st(0);for(const s of[-1,1])for(const x of[4.6,6.6])b.box(s*x-.04,.031,-2.2,s*x+.04,.036,3.0,0xe8b23a,true);
  ['MOTO 88','BRAWL'].forEach((t,k)=>picMesh(g,posterTex(t,k),.85,1.2,8.60,2.3,3.9+k*1.2,-Math.PI/2));picMesh(g,racePic(2),1.5,.95,-8.6,2.4,.9,Math.PI/2);
  b.people.push(look(rn,{kind:'staff',top:0x2a4468,leg:0x2a4468,x:.4,z:-5.1,yaw:Math.PI,pose:3}),look(rn,{kind:'casual',top:0x2a4468,leg:0x2a4468,x:4.55,z:.2,yaw:-Math.PI/2,pose:3}));
  for(const[x,z]of[[-1.6,4.6],[-.8,4.7]])b.chair(x-.6,z,Math.PI);b.plant(2.4,6,.8,rn);
}
/* ---- Aldmoor Bank: marble, brass, glass screens and a very serious door ---- */
function furnishBank(b,g,r,rn){
  b.st(4);b.box(-5.2,0,-4.4,5.2,1.08,-3.6,0x5a3822);b.st(7);b.box(-5.3,1.08,-4.5,5.3,1.15,-3.46,0x2f3a36,true);b.shade(0,-3.7,11,2.2,.6);b.solids.push([-5.3,5.3,-4.5,-3.45]);
  b.st(9);for(let k=0;k<=4;k++){const x=-5.2+k*2.6;b.box(x-.03,1.15,-4.03,x+.03,2.45,-3.97,0xb08a4a);}b.box(-5.23,2.42,-4.04,5.23,2.48,-3.96,0xb08a4a,true);
  for(let k=0;k<4;k++){const x=-3.9+k*2.6;g.add(glassMesh(2.5,.95,x,1.95,-4.0,0));picMesh(g,canTex(192,64,(c,w,h)=>{c.fillStyle='#1f3a34';c.fillRect(0,0,w,h);c.fillStyle='#ffd98a';c.font='800 34px Rubik, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(k===3?'LOANS':'TILL '+(k+1),w/2,h/2+2);}),.9,.3,x,2.68,-3.95);
    if(k!==1)b.people.push(look(rn,{kind:'staff',top:0x24443c,leg:0x22252c,x:x,z:-5.0,yaw:Math.PI,pose:3}));}
  picMesh(g,boardTex(['ALDMOOR BANK','Minding your pennies since 1871'],'#1f3a34','#ffd98a'),4.4,1.15,-2.6,3.55,-6.57);
  /* the vault */
  b.at(4.6,1.75,-6.6,0).st(9);b.tube([0,0,0],[0,0,.18],1.35,1.35,36,0x55585c,true);b.tube([0,0,.18],[0,0,.30],1.15,1.12,36,0x9ea3a8,true);b.tube([0,0,.30],[0,0,.36],.30,.30,20,0xb08a4a,true);for(let k=0;k<5;k++){const a=k*1.2566;b.tube([0,0,.40],[Math.cos(a)*.62,Math.sin(a)*.62,.40],.03,.03,6,0xb08a4a);b.ball(Math.cos(a)*.62,Math.sin(a)*.62,.40,.055,0xb08a4a);}for(let k=0;k<12;k++){const a=k/12*6.283;b.tube([Math.cos(a)*1.0,Math.sin(a)*1.0,.28],[Math.cos(a)*1.0,Math.sin(a)*1.0,.34],.06,.06,8,0x6a6e74,true);}b.m=null;
  /* columns, a rope queue, a rug, desks for a sit-down talk */
  for(const x of[-6.4,6.4])for(const z of[-1.6,3.4]){b.st(5);b.tube([x,0,z],[x,IH,z],.27,.24,18,0xe4e0d4);b.box(x-.36,0,z-.36,x+.36,.22,z+.36,0xd6d0c0,true);b.box(x-.34,IH-.22,z-.34,x+.34,IH,z+.34,0xd6d0c0);b.solid(x,z,.32,.32);}
  b.st(9);for(const x of[-1.4,1.4])for(const z of[-1.8,-.2,1.4]){b.tube([x,.03,z],[x,.95,z],.025,.025,8,0xb08a4a);b.tube([x,.03,z],[x,.06,z],.16,.15,14,0xb08a4a,true);b.ball(x,.98,z,.045,0xb08a4a);b.solid(x,z,.06,.06);}b.st(0);for(const x of[-1.4,1.4])for(const z of[-1.8,-.2])for(let k=0;k<8;k++){const f=k/8,q=(k+1)/8,y=t=>.86-.22*Math.sin(t*Math.PI);b.tube([x,y(f),z+f*1.6],[x,y(q),z+q*1.6],.022,.022,6,0x7a2430);}
  b.box(-1.1,.031,-2.6,1.1,.040,5.6,0x24443c,true);for(const s of[-1,1])b.box(s*1.0-.03,.040,-2.6,s*1.0+.03,.043,5.6,0xc9a45a,true);
  for(const s of[-1,1]){const x=s*7.2;b.st(7);b.box(x-.55,.72,.3,x+.55,.77,1.5,0x5a3822,true);b.box(x-.5,0,.35,x+.5,.72,.42,0x4a2f1f);b.box(x-.5,0,1.38,x+.5,.72,1.45,0x4a2f1f);b.shade(x,.9,2,2.2,.5);b.solid(x,.9,.55,.6);b.chair(x-s*.95,.9,-s*Math.PI/2,0x24443c);b.st(0);b.box(x-.2,.77,.75,x+.12,.785,1.1,0xf0ece2);picMesh(g,landscapeTex(s>0?3:0),1.5,1.05,s*8.6,2.2,.9,-s*Math.PI/2);}
  b.people.push(look(rn,{kind:'coat',x:-1.3+1.3,z:-2.75,yaw:0,pose:0}),look(rn,{x:7.75,y:-.01,z:.9,yaw:Math.PI/2,pose:10,kind:'staff',top:0x24443c}));
  b.plant(-8.1,5.8,1.3,rn);b.plant(8.1,5.8,1.3,rn);b.at(0,3.3,-6.6,0).st(0);b.m=null;for(const x of[-3.6,0,3.6])b.pendant(x,1.6,2.9,0xb08a4a);
}
const FURNISH={embassy:(...a)=>furnishEmbassy(...a),bikes:(...a)=>furnishBikes(...a),
  club:(...a)=>furnishClub(...a),
  garage:furnishGarage,bank:furnishBank,track:furnishTrack,hotel:furnishHotel,depot:furnishDepot,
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
    for(const s of[-1,1])for(const z of[-1.5,2.2]){const C=s<0?0x8a3b32:0x2f5a4a,x=s*7.35;b.st(4);for(const q of[-1,1]){b.box(x-.95,0,z+q*1.0-.27,x+.95,.42,z+q*1.0+.27,0x5a3b28);b.st(3);b.soft(x-.95,.40,z+q*1.0-.29,x+.95,.52,z+q*1.0+.27,C,.035,.004,.03);b.soft(x-.95,.42,z+q*1.3-.06,x+.95,1.12,z+q*1.3+.07,C,.04,.0,.03);/* the back in buttoned panels */for(let k=0;k<5;k++){const a=x-.92+k*.368,f=z+q*1.225;b.soft(a+.006,.56,Math.min(f,f+q*.05),a+.362,1.06,Math.max(f,f+q*.05),k%2?C:new THREE.Color(C).multiplyScalar(1.10),.020,0,.02);}b.st(7);b.box(x-.96,1.115,z+q*1.3-.05,x+.96,1.145,z+q*1.3+.06,0x5a3b28,true);b.st(4);b.seat(x-s*.35,z+q*1.0,q>0?0:Math.PI,.52);b.seat(x+s*.35,z+q*1.0,q>0?0:Math.PI,.52);b.st(4);}
      b.st(9);b.tube([x+s*.35,0,z],[x+s*.35,.73,z],.05,.05,8,0x2b2b2e);b.st(7);b.soft(x-.85,.73,z-.42,x+.85,.77,z+.42,0x9a6a42,.010,0,.05);b.shade(x,z,2.6,3.2,.6);b.solid(x,z,1,1.4);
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
    ltBar(b,g,-5.3,6.55,Math.PI,3,{c:0x2a2150,top:0x4a3f7a,felt:0x47d6ff,chair:0x5a3db8});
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
Room.prototype.ball=function(x,y,z,r,c,ry){this.geo(_ballG,C=>C.copy(_bc.set(c)),new THREE.Matrix4().makeScale(r,ry||r,r).setPosition(x,y,z));};
const _bc=new THREE.Color(),_ballG=new THREE.SphereGeometry(1,12,8).toNonIndexed();
const boardTexC=l=>canTex(384,336,(g,w,h)=>{g.fillStyle='#4a3020';g.fillRect(0,0,w,h);g.fillStyle='#202824';g.fillRect(12,12,w-24,h-24);g.textAlign='center';g.textBaseline='middle';l.forEach((t,i)=>{g.fillStyle=i?'#e9e4d2':'#f2b95a';g.font=(i?'600 34px':'italic 800 50px')+' Rubik, sans-serif';g.fillText(t,w/2,64+i*68);});g.strokeStyle='#f2b95a';g.lineWidth=3;g.beginPath();g.moveTo(w*.3,94);g.lineTo(w*.7,94);g.stroke();});
const posterTex=(t,k)=>canTex(256,360,(g,w,h)=>{const C=[['#d8352a','#f7c948'],['#1f6fb0','#f58a3a'],['#3c2a6a','#7cf2a0'],['#0c1230','#ff5fa8']][k];const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,C[0]);gr.addColorStop(1,C[1]);g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.16)';for(let q=0;q<12;q++){g.beginPath();g.moveTo(w/2,h*.45);g.arc(w/2,h*.45,400,q*.5236,q*.5236+.26);g.fill();}g.fillStyle=C[1];g.beginPath();g.arc(w/2,h*.45,70,0,7);g.fill();g.fillStyle=C[0];g.beginPath();if(k===1){g.arc(w*.38,h*.5,24,0,7);g.arc(w*.64,h*.5,24,0,7);}else if(k===3){g.moveTo(w/2,h*.33);g.lineTo(w*.62,h*.54);g.lineTo(w*.38,h*.54);}else{g.arc(w/2,h*.42,34,0,7);}g.fill();g.fillStyle='#fff';g.font='italic 900 '+(t.length>5?46:58)+'px Rubik, sans-serif';g.textAlign='center';g.fillText(t,w/2,h*.86);});
const noticeTex=r=>canTex(512,320,(g,w,h)=>{const q=mulberry(r.name.length*7);g.fillStyle='#b98d5e';g.fillRect(0,0,w,h);for(let k=0;k<900;k++){g.fillStyle=q()<.5?'rgba(90,60,30,.18)':'rgba(255,230,190,.16)';g.fillRect(q()*w,q()*h,2,2);}
  [['TYRES','Check them','before you go'],['LOST','One glove','(left)'],['ROTA','Mon  Jools','Tue  Kofi'],['DRIVERS!','Tea fund','is overdue'],['J4','Mind the','roundabout'],['WANTED','Quiz team','Thursdays']].forEach((t,k)=>{const x=86+(k%3)*170,y=84+Math.floor(k/3)*152;g.save();g.translate(x,y);g.rotate((q()-.5)*.16);g.fillStyle=['#f6f2e6','#ffe98a','#dff0f4','#f7d6d6'][k%4];g.fillRect(-66,-58,132,116);g.fillStyle='#c02a22';g.beginPath();g.arc(0,-50,6,0,7);g.fill();g.fillStyle='#22242a';g.textAlign='center';g.font='800 24px Rubik, sans-serif';g.fillText(t[0],0,-18);g.font='500 19px Rubik, sans-serif';g.fillText(t[1],0,12);g.fillText(t[2],0,36);g.restore();});});
/* the wall map: the real roads, with a pin where you are */
function depotMap(r){return lazyTex(1020,570,(g,w,h)=>{const sc=Math.max((WB.x1-WB.x0)/(w-60),(WB.z1-WB.z0)/(h-40)),cx=(WB.x0+WB.x1)/2,cz=(WB.z0+WB.z1)/2,T=(x,z)=>[(x-cx)/sc+w/2,(z-cz)/sc+h/2];
  g.fillStyle='#e9e2cc';g.fillRect(0,0,w,h);g.save();for(const m of TER.moor){g.fillStyle='#d8c59a';g.beginPath();m.P.forEach((p,i)=>{const[a,b]=T(...p);i?g.lineTo(a,b):g.moveTo(a,b);});g.fill();}for(const m of TER.forest){g.fillStyle='#b9cc9c';g.beginPath();m.P.forEach((p,i)=>{const[a,b]=T(...p);i?g.lineTo(a,b):g.moveTo(a,b);});g.fill();}for(const P0 of TER.sea){g.fillStyle='#a9cbd8';g.beginPath();P0.forEach((p,i)=>{const[a,b]=T(...p);i?g.lineTo(a,b):g.moveTo(a,b);});g.fill();}
  for(const l of TER.isle){g.fillStyle='#e9e2cc';g.beginPath();l.P.forEach((p,i)=>{const[a,b]=T(...p);i?g.lineTo(a,b):g.moveTo(a,b);});g.fill();}g.strokeStyle='#3a6f8a';g.lineWidth=3;g.setLineDash([8,7]);for(const f of FERRY_ROADS){g.beginPath();g.moveTo(...T(f.pts[0].x,f.pts[0].z));g.lineTo(...T(f.pts[f.n-1].x,f.pts[f.n-1].z));g.stroke();}g.setLineDash([]);
  g.lineCap=g.lineJoin='round';for(const[cls,col,lw]of[['lane','#b0a88e',2],['b','#c98a3a',3],['a','#3f7a4f',4.5],['dual','#3f7a4f',6],['ring','#3f7a4f',5],['motorway','#2a5fa8',7]])for(const q of ROADS){if(q.cls!==cls)continue;g.strokeStyle=col;g.lineWidth=lw;g.beginPath();for(let i=0;i<q.n;i+=10){const[a,b]=T(q.pts[i].x,q.pts[i].z);i?g.lineTo(a,b):g.moveTo(a,b);}g.stroke();}
  g.textAlign='center';for(const p of PLACES){const[a,b]=T(p.x,p.z);g.fillStyle='rgba(120,90,70,.28)';g.beginPath();g.arc(a,b,p.R/sc,0,7);g.fill();g.font=(p.type==='village'?'600 19px':'800 27px')+' Rubik, sans-serif';g.lineWidth=5;g.strokeStyle='#f4efdf';g.strokeText(p.name,a,b-p.R/sc-7);g.fillStyle='#2a2a33';g.fillText(p.name,a,b-p.R/sc-7);}
  const[a,b]=T(r.x,r.z);g.fillStyle='#d8282a';g.beginPath();g.moveTo(a,b);g.lineTo(a-11,b-26);g.arc(a,b-30,12,Math.PI*.9,Math.PI*2.1);g.closePath();g.fill();g.fillStyle='#fff';g.beginPath();g.arc(a,b-30,5,0,7);g.fill();g.restore();
  g.font='italic 900 34px Rubik, sans-serif';g.textAlign='left';g.fillStyle='#2a2a33';g.fillText('KINGDOM OF ALDMOOR',24,46);});}
/* panes you can see through */
const paneMat=new THREE.MeshBasicMaterial({color:0xcfe4ee,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide});
function glassMesh(w,h,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),paneMat);m.position.set(x,y,z);m.rotation.y=ry||0;return m;}
const roomShade=new THREE.MeshBasicMaterial({map:poolT,color:0x000000,vertexColors:false,transparent:true,opacity:.55,depthWrite:false});

function parasol(g,x,z,c,y){const p=new GB();p.tube([0,0,0],[0,2.7,0],.04,.03,6,0xd8d4c8);p.tube([0,.72,0],[0,.78,0],.62,.62,16,0x8a6a4a,true);
  for(let k=0;k<8;k++){const a=k*Math.PI/4,b=a+Math.PI/4,C=k%2?0xefe8d8:c,A=[Math.cos(a)*1.5,2.2,Math.sin(a)*1.5],B=[Math.cos(b)*1.5,2.2,Math.sin(b)*1.5];p.tri(B,A,[0,2.75,0],C);p.tri(A,B,[0,2.72,0],0x8a8478);p.quad([B[0],2.02,B[2]],[A[0],2.02,A[2]],A,B,C);}
  for(let k=0;k<3;k++){const a=k*2.1+.4;p.cbox(Math.cos(a)*1.15,.45,Math.sin(a)*1.15,.4,.06,.4,0x8a6a4a);p.cbox(Math.cos(a)*1.15,.22,Math.sin(a)*1.15,.08,.44,.08,0x3a3a3a);}
  const m=new THREE.Mesh(p.build(),furnMat);m.position.set(x,y||0,z);g.add(m);}
/* outside seating: parasol tables on the services forecourt, bistro tables under the awning in town */
function cafeTerrace(g,r){
  g.updateMatrixWorld(true);const gy=g.rotation.y;
  const W=(x,z)=>g.localToWorld(new THREE.Vector3(x,0,z)),solid=(x,z,rad)=>{const p=W(x,z);addCirc(p.x,p.z,rad);},seat=(x,z,yaw,y)=>{const p=W(x,z);SEATS.push({open:true,x:p.x,z:p.z,y:p.y+y,yaw:yaw+gy});},
    /* the ground outside is a step or more below the shop's floor: that's what tables stand on, not on the air at floor height */
    down=(x,z)=>{if(r.loc&&r.loc.type==='track')return .015;/* the paddock's tarmac, which js/track.js lays later */const p=W(x,z);return clamp(surfaceH(p.x,p.z)-r.y,-1,.3);};
  /* picnic tables where there's a forecourt; a filling station right on a street, or with its pumps out in front, has the little ones against its wall instead */
  const PIC=[[-6,SD/2+4.5],[6,SD/2+4.5],[-6.5,SD/2+8.5],[6.5,SD/2+8.5]],roomy=!r.loc.pumpsInFront&&PIC.every(([x,z])=>{const p=W(x,z);return!nearRoad(p.x,p.z,3.4);});
  if(r.loc.type==='services'&&roomy){
    for(const[x,z]of PIC){const y=down(x,z);parasol(g,x,z,pick([0xc4523e,0x2f6a5a,0xd8a23a]),y);solid(x,z,.9);
      for(let k=0;k<3;k++){const a=k*2.1+.4;seat(x+Math.cos(a)*1.15,z+Math.sin(a)*1.15,Math.atan2(Math.cos(a),Math.sin(a)),y-.02);}}
  } else {const p=new GB();
    for(const x of[-5.2,5.2]){const z=SD/2+1.55,y=down(x,z);p.at(0,y,0,0);p.tube([x,0,z],[x,.72,z],.035,.035,7,0x2e2e2e);p.tube([x,.72,z],[x,.75,z],.42,.42,18,0xd8d8d4,true);
      for(const s of[-1,1]){const X=x+s*.78;for(const a of[-.17,.17])for(const b of[-.17,.17])p.tube([X+a,0,z+b],[X+a*.9,.45,z+b*.9],.013,.013,4,0x2e2e2e);p.cbox(X,.46,z,.4,.03,.4,0x8a6a4a,true);p.cbox(X+s*.19,.76,z,.03,.18,.38,0x8a6a4a,true);for(const b of[-.17,.17])p.tube([X+s*.18,.45,z+b],[X+s*.19,.86,z+b],.013,.013,4,0x2e2e2e);seat(X-s*.03,z,s*Math.PI/2,y-.02);}p.m=null;
      foodAt(g,pick(['mug','cup-saucer','cup-coffee']),x+.12,.76+y,z,.13,rr(0,6));solid(x,z,.5);}
    g.add(new THREE.Mesh(p.build(),furnMat));}
}
const LAMPSET={embassy:{amb:0x746a5e,lamp:0xffe2b8,lamps:[[-5.6,2.7,1.4,.9],[5.2,2.7,1.4,.9],[-2.6,2.4,-3.95,.7],[2.6,2.4,-3.95,.7],[0,3.6,-1,.9],[0,3.6,3.6,.9]]},
  bikes:{amb:0x7e7a72,lamp:0xfff0d8,lamps:[[-5.8,4,-3.4,.95],[5.8,4,-3.4,.95],[-5.8,4,1.6,.95],[5.8,4,1.6,.95],[0,3.4,1.2,1.15],[0,4,-4.6,.85],[-5,4,5,.8],[5,4,5,.8]]},
  club:{amb:0x9c9a98,lamp:0xf2f7ff,lamps:[[-5.6,4,-2.6,.8],[5.6,4,-2.6,.8],[-5.6,4,2.8,.8],[5.6,4,2.8,.8],[0,4,-1,.8],[0,4,4.6,.8]]},
  garage:{amb:0x74787c,lamp:0xf4f6ff,lamps:[[-5.4,4,-2,.9],[5.4,4,-2,.9],[-5.4,4,2.8,.9],[5.4,4,2.8,.9],[0,4,-5,.85],[0,4,0,.95],[0,4,4.4,.8]]},bank:{amb:0x7a7466,lamp:0xffe8c0,lamps:[[-5,3.8,-2.6,1],[5,3.8,-2.6,1],[-5,3.8,2.6,1],[5,3.8,2.6,1],[0,2.8,1.6,.9],[0,3.8,-5.2,.8]]},track:{amb:0x6a6660,lamp:0xffe4bc,lamps:[[-4.4,2.6,-3.6,1.1],[4.4,2.6,-3.6,1.1],[-4.4,2.6,2.6,1.1],[4.4,2.6,2.6,1.1],[0,3.4,-4.6,.9],[0,3.4,1,.9]]},hotel:{amb:0x6a6054,lamp:0xffdcae,lamps:[[-5,2.5,-4.69,1.05],[5,2.5,-4.69,1.05],[-5,2.5,-.6,1.05],[5,2.5,-.6,1.05],[0,3,-3.6,.8],[-5,3,3.6,1.05],[0,3.2,3.8,.9],[5,2.2,3.4,1.0]]},
  cafe:{amb:0x5e5448,lamp:0xffd9a4,lamps:[[-7.2,2.2,-1.5,0.78],[-7.2,2.2,2.2,0.78],[7.2,2.2,-1.5,0.78],[7.2,2.2,2.2,0.78],[-3.4,2.3,2.4,0.90],[3.4,2.3,2.4,0.90],[-2.4,2.2,-3.7,0.78],[2.4,2.2,-3.7,0.78],[0,3.6,-5.2,0.66]]},
  depot:{amb:0x7a8088,lamp:0xf0f4ff,lamps:[[-5.4,4,-3,0.88],[5.4,4,-3,0.88],[-5.4,4,2.6,0.88],[5.4,4,2.6,0.88],[0,4,-4.6,0.73],[0,4,0,0.99],[0,4,4.2,0.78]]},
  games:{amb:0x3c3458,lamp:0xc8b0ff,lamps:[[-6.4,3.4,-3,1.44],[-6.4,3.4,2.5,1.44],[6,3.2,-3.6,1.44],[6,3.2,0,1.44],[6,3.2,3.4,1.68],[0,3.6,-4.2,1.80],[0,3.7,1.4,2.04]]}};
const ROOM_MATS={};for(const k in LAMPSET)ROOM_MATS[k]=roomMat(LAMPSET[k]);
const FINISH={embassy:{floor:[1,0x8a6238],ceil:0xf3ecdd,wall:0xe9dcc0,dado:[4,0xa87444]},
  bikes:{floor:[1,0x8a6242],ceil:0xf1ead9,wall:0xdfd2b4,dado:[4,0x2c4a42]},
  club:{floor:[2,0x4a4452],ceil:0x24202a,wall:0x4a3a58,dado:[4,0x2c2234]},
  garage:{floor:[2,0x7d8084],ceil:0xc4c8cc,wall:0xc2c4c0,dado:[0,0x4a4e54]},bank:{floor:[2,0xcfc8b8],ceil:0xf3ecdd,wall:0xded6c2,dado:[4,0x4a2f1f]},track:{floor:[1,0x6b5644],ceil:0xe9e6dd,wall:0xd2d0c6,dado:[4,0x3a4452]},hotel:{floor:[1,0x7a5236],ceil:0xf3ecdd,wall:0xd9cdb0,dado:[4,0x44605a]},cafe:{floor:[1,0x9a6b45],ceil:0xf1ead9,wall:0xe6d6b4,dado:[4,0x5b7c6e]},depot:{floor:[2,0x8d9094],ceil:0xc9ced4,wall:0xb9bec2,dado:[0,0x3d5a78]},games:{floor:[3,0x241c46],ceil:0x1a1433,wall:0x33275f,dado:[0,0x1f1840]}};
const _extM={};
/* what you bump into in a walk-in building: [x0,x1,z0,z1] in its own space */
function shellSolid(sh,[x0,x1,z0,z1]){const x=(x0+x1)/2,z=(z0+z1)/2;addRect(sh.x+x*sh.rx+z*sh.ox,sh.z+x*sh.rz+z*sh.oz,(x1-x0)/2,(z1-z0)/2,Math.atan2(sh.ox,sh.oz));}
/* the inside of one is built when you're in the neighbourhood (js/lands.js), and always before you're within `must` metres of it. fn, which
   may be a generator, fills sh.inner and gives back a list of what's solid in there. sh.room.then(f) for whatever's done to the room after
   that; sh.room.done tells you if it's there. Only the room waits: the building, its walls and its place in SHELLS are there from the start */
function roomLater(sh,must,fn){sh.room=soon({land:sh.al?'altanuur':THFIN[sh.name]?'tortanya':sh.x>56000?'yunhai':null,x:sh.x,z:sh.z,must},function*(){let L=fn();if(L&&L.next)L=yield*L;for(const q of L||[]){sh.rects.push(q);shellSolid(sh,q);}});}
function makeShell(r){
  const st=STYLE[r.type],g=new THREE.Group();if(r.y===undefined)r.y=typeof groundH==='function'?groundH(r.x,r.z):0;g.position.set(r.x,r.y,r.z);g.rotation.y=Math.atan2(r.ox,r.oz);scene.add(g);
  const ext=_extM[r.type]||(_extM[r.type]=worldFX(new THREE.MeshPhongMaterial({color:st.ext,vertexColors:true,specular:0x0c0c0c}),{photo:'if(vColor.g>.97)phM(diffuseColor.rgb,phP(),2,.8);else phAuto(diffuseColor.rgb);',key:'shellx',thaw:true,color:`if(vColor.g>.97){float u=vWP.x*.77+vWP.z*.64,a=fwidth(u);float f=smoothstep(.12,.03,a),b=abs(fract(u/.42)-.5);
    diffuseColor.rgb*=(1.-.34*smoothstep(.44,.5,b)*f)*(.88+.10*h21(vec2(floor(u/.42),4.))+.14*vn(vec2(u*1.5,vWP.y*.5)));}else diffuseColor.rgb=vColor;`}));
  const e=new GB(),emb=r.type==='embassy',Wq=emb?new THREE.Color(st.ext):new THREE.Color(1,1,1),frame=new THREE.Color(.86,.85,.8),roofC=new THREE.Color(.32,.33,.34),plinth=new THREE.Color(.42,.41,.39);
  const hx=SW/2,hz=SD/2,T=.3,wx0=2.7,wx1=7.3,wy0=.85,wy1=3.05;
  e.box(-hx,-1,-hz,hx,SH,-hz+T,Wq);
  if(r.type!=='hotel'){e.box(-hx,-1,-hz,-hx+T,SH,hz,Wq);e.box(hx-T,-1,-hz,hx,SH,hz,Wq);}
  else for(const s of[-1,1]){const B=(z0,z1,y0,y1,c,o)=>e.box(Math.min(s*hx+s*(o||0),s*(hx-T)),y0,z0,Math.max(s*hx+s*(o||0),s*(hx-T)),y1,z1,c||Wq,true);let z=-hz;for(const w of HWIN){B(z,w-HW2,-1,SH);B(w-HW2,w+HW2,-1,.95);B(w-HW2,w+HW2,2.5,SH);z=w+HW2;for(const[a,b,c,d]of[[-HW2,HW2,.89,.99],[-HW2,HW2,2.44,2.52],[-HW2,-HW2+.07,.95,2.5],[HW2-.07,HW2,.95,2.5],[-.03,.03,.95,2.5]])B(w+a,w+b,c,d,frame,.05);}B(z,hz,-1,SH);}
  
  /* the front wall, with holes for the door and two shop windows */
  for(const s of[-1,1]){const B=(a,b,y0,y1)=>e.box(Math.min(s*a,s*b),y0,hz-T,Math.max(s*a,s*b),y1,hz,Wq,true);B(1.2,hx,-1,wy0);B(1.2,hx,wy1,SH);B(1.2,wx0,wy0,wy1);B(wx1,hx,wy0,wy1);
    const F=(a,b,y0,y1)=>e.box(Math.min(s*a,s*b),y0,hz-.2,Math.max(s*a,s*b),y1,hz+.05,frame,true);F(wx0,wx0+.08,wy0,wy1);F(wx1-.08,wx1,wy0,wy1);F(wx0,wx1,wy0,wy0+.08);F(wx0,wx1,wy1-.08,wy1);F(4.97,5.03,wy0,wy1);F(1.12,1.22,0,2.8);}
  e.box(-1.2,2.8,hz-T,1.2,SH,hz,Wq,true);e.box(-1.2,2.72,hz-.2,1.2,2.82,hz+.05,frame,true);e.box(-hx-.15,SH,-hz-.15,hx+.15,SH+.35,hz+.15,roofC,true);e.box(-hx-.04,-1,-hz-.04,hx+.04,.02,-hz+.1,plinth);e.box(-1.4,-.4,hz-.2,1.4,.02,hz+.7,plinth);
  /* rooftop plant */
  if(emb)embassyFront(g,r);else e.box(-6,SH+.35,-4,-4.2,SH+1.2,-2.6,new THREE.Color(.62,.63,.64));e.tube([5,SH+.3,-4],[5,SH+1.5,-4],.16,.16,8,new THREE.Color(.55,.56,.57),true);
  g.add(new THREE.Mesh(e.build(),ext));
  /* seen from far off the room isn't drawn, so the windows are plain panes that glow at night */
  const farW=new THREE.Group();g.add(farW);for(const x of[-5,5]){const w=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2.2),new THREE.MeshBasicMaterial({color:0xffd98a}));w.position.set(x,1.95,hz-.1);farW.add(w);winMats.push(w.material);g.add(glassMesh(4.5,2.1,x,1.95,hz-.08,0));}
  const aw=new GB(),AC=new THREE.Color(st.awn),A2=r.type==='games'?new THREE.Color(0x2a2150):new THREE.Color(0xf0e9da),n=26;for(let k=0;k<n;k++){const x0=-8+k*16/n,x1=x0+16/n,c=k%2?A2:AC;aw.quad([x0,2.98,hz+2.2],[x1,2.98,hz+2.2],[x1,3.5,hz],[x0,3.5,hz],c);aw.quad([x1,2.95,hz+2.2],[x0,2.95,hz+2.2],[x0,3.47,hz],[x1,3.47,hz],0x6a665e);aw.quad([x0,2.74,hz+2.2],[x1,2.74,hz+2.2],[x1,2.98,hz+2.2],[x0,2.98,hz+2.2],c);aw.quad([x1,2.74,hz+2.19],[x0,2.74,hz+2.19],[x0,2.98,hz+2.19],[x1,2.98,hz+2.19],0x6a665e);}
  for(const x of[-7.9,7.9])aw.tube([x,2.8,hz],[x,2.95,hz+2.15],.03,.03,5,0x3a3a3a);if(!emb)g.add(new THREE.Mesh(aw.build(),furnMat));
  const sign=signBoard(r.name.toUpperCase(),st.signC,'#140e30',9,1.2,0,[]);sign.position.set(0,3.62,hz+.06);if(!emb)g.add(sign);
  if(r.type==='cafe')cafeTerrace(g,r);
  /* light from the room falling on the pavement after dark */
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(20,9),poolMat);m.rotation.x=-Math.PI/2;m.position.set(0,.2,hz+3);m.renderOrder=2;g.add(m);POOLS.add(m);}
  const rx=r.oz,rz=-r.ox,rot=Math.atan2(r.ox,r.oz);
  const RE=[[-SW/2,SW/2,-SD/2,-SD/2+.35],[-SW/2,-SW/2+.35,-SD/2,SD/2],[SW/2-.35,SW/2,-SD/2,SD/2],[-SW/2,-1.2,SD/2-.35,SD/2],[1.2,SW/2,SD/2-.35,SD/2],...(r.type==='hotel'||r.type==='depot'||r.type==='track'||r.type==='bank'?[]:[[-4.1,4.1,-ID/2+1.5,-ID/2+2.5]])];
  addRoof(r.x,r.z,SW/2,SD/2,rot);{const az=SD/2+1.2;addRoof(r.x+az*r.ox,r.z+az*r.oz,SW/2-1,1.2,rot);}
  const inner=new THREE.Group();g.add(inner);inner.visible=false;const sh={...r,g,inner,farW,rx,rz,rects:RE,fx:r.x+r.ox*(SD/2+1.5),fz:r.z+r.oz*(SD/2+1.5)};SHELLS.push(sh);
  for(const q of RE)shellSolid(sh,q);
  roomLater(sh,r.type==='club'?200:120,function*(){
  const V=THFIN[r.name],F=V||FINISH[r.type],ix=hx-.32,iz=hz-.32,b=new Room(),rn=mulberry(Math.floor(Math.abs(r.x*3+r.z*7)));
  b.st(F.floor[0]);b.quad([-ix,.03,iz],[ix,.03,iz],[ix,.03,-iz],[-ix,.03,-iz],F.floor[1]);b.st(5);b.quad([-ix,IH,-iz],[ix,IH,-iz],[ix,IH,iz],[-ix,IH,iz],F.ceil);
  const dh=1.05,wall=(a,c)=>{b.st(F.dado[0]);b.quad([a[0],0,a[1]],[c[0],0,c[1]],[c[0],dh,c[1]],[a[0],dh,a[1]],F.dado[1]);b.st(5);b.quad([a[0],dh,a[1]],[c[0],dh,c[1]],[c[0],IH,c[1]],[a[0],IH,a[1]],F.wall);};
  wall([-ix,-iz],[ix,-iz]);
  if(r.type!=='hotel'){wall([-ix,iz],[-ix,-iz]);wall([ix,-iz],[ix,iz]);}
  else for(const s of[-1,1]){const Q=(z0,z1,y0,y1,q)=>{b.st(q?F.dado[0]:5);const a=s<0?z1:z0,c=s<0?z0:z1;b.quad([s*ix,y0,a],[s*ix,y0,c],[s*ix,y1,c],[s*ix,y1,a],q?F.dado[1]:F.wall);};Q(-iz,iz,0,.95,1);Q(-iz,iz,2.5,IH);let z=-iz;for(const w of HWIN){Q(z,w-HW2,.95,2.5);z=w+HW2;b.st(0);b.box(Math.min(s*ix-s*.12,s*hx-s*.05),.93,w-HW2-.05,Math.max(s*ix-s*.12,s*hx-s*.05),.98,w+HW2+.05,0xe6dfce,true);}Q(z,iz,.95,2.5);}
  /* inside of the front wall */
  for(const s of[-1,1]){const P=(a,c,y0,y1,q)=>{b.st(q?F.dado[0]:5);const X0=Math.max(s*a,s*c),X1=Math.min(s*a,s*c);b.quad([X0,y0,iz],[X1,y0,iz],[X1,y1,iz],[X0,y1,iz],q?F.dado[1]:F.wall);};P(1.2,ix,0,wy0,1);P(1.2,ix,wy1,IH);P(1.2,wx0,wy0,wy1);P(wx1,ix,wy0,wy1);b.st(7);b.box(Math.min(s*wx0,s*wx1)-.06,wy0-.05,iz-.16,Math.max(s*wx0,s*wx1)+.06,wy0+.01,iz+.12,0xdcd6c8,true);}
  b.st(5);b.quad([1.2,2.8,iz],[-1.2,2.8,iz],[-1.2,IH,iz],[1.2,IH,iz],F.wall);
  b.st(0);for(const[a,c]of[[[-ix,-iz+.015],[ix,-iz+.015]]])b.box(a[0],dh,a[1]-.01,c[0],dh+.06,a[1]+.02,r.type==='games'?0x47d6ff:0xdcd6c8);
  /* the open door, swung back against the inside wall, and ceiling lights */
  b.st(r.type==='depot'?9:7);b.box(1.24,.04,iz-1.08,1.29,2.7,iz-.02,r.type==='cafe'?0x3f6054:r.type==='hotel'?0x1f4a44:r.type==='games'?0x5a3db8:0x34506e);b.st(9);b.ball(1.34,1.1,iz-.95,.035,0xc9b26a);
  if(r.type==='hotel'||r.type==='track'||r.type==='bank'||emb||V&&!V.lights);else if(r.type!=='cafe')for(const l of LAMPSET[r.type].lamps){b.st(9);b.box(l[0]-.85,IH-.1,l[2]-.18,l[0]+.85,IH,l[2]+.18,0x8a8f96,true);b.st(6);b.box(l[0]-.8,IH-.115,l[2]-.13,l[0]+.8,IH-.1,l[2]+.13,r.type==='games'?0xcdb6ff:0xf6f8ff,true);}
  else{b.st(7);for(const x of[-5.6,-1.9,1.9,5.6])b.box(x-.1,IH-.2,-iz,x+.1,IH,iz,0x6a4a30,true);}
  if(V){yield;yield*THFUR[r.name](b,inner,r,rn);yield;}else FURNISH[r.type](b,inner,r,rn);
  inner.add(new THREE.Mesh(b.build(),V&&!V.lights?homeMat({ch:IH,...V.lamp}):ROOM_MATS[r.type]));   /* Tortanya's own: ttlife.js */
  {const p=[],uv=[],idx=[];b.sh.forEach(([x,z,w,d],k)=>{const y=.042+k*.0004;p.push(x-w/2,y,z+d/2,x+w/2,y,z+d/2,x+w/2,y,z-d/2,x-w/2,y,z-d/2);uv.push(0,0,1,0,1,1,0,1);const q=k*4;idx.push(q,q+1,q+2,q,q+2,q+3);});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(idx);const m=new THREE.Mesh(G,roomShade);m.renderOrder=1;inner.add(m);}
  standing(b.people,inner,true);
  return b.solids;});if(r.type==='hotel')stepRun(sh.room,true);      /* that one's needed from the start */
}
for(const r of SHELL_REQ)if(r.type!=='mall'&&r.type!=='home'&&!r.nvs){sqFloor(r);makeShell(r);}   /* mall.js builds its own */
const toLocal=(sh,x,z)=>{const dx=x-sh.x,dz=z-sh.z;return[dx*sh.rx+dz*sh.rz,dx*sh.ox+dz*sh.oz];};
const toWorld=(sh,lx,lz)=>[sh.x+lx*sh.rx+lz*sh.ox,sh.z+lx*sh.rz+lz*sh.oz];
/* push a walker out of walls and counters */
function collideShells(x,z){
  const R=.35;
  for(const sh of SHELLS){if(Math.abs(sh.x-x)>(sh.hw?22:16)||Math.abs(sh.z-z)>(sh.hw?22:16))continue;let[lx,lz]=toLocal(sh,x,z);let moved=false;
    for(const[x0,x1,z0,z1]of sh.rects){if(lx>x0-R&&lx<x1+R&&lz>z0-R&&lz<z1+R){const pl=lx-(x0-R),pr=(x1+R)-lx,pb=lz-(z0-R),pf=(z1+R)-lz,m=Math.min(pl,pr,pb,pf);
      if(m===pl)lx=x0-R;else if(m===pr)lx=x1+R;else if(m===pb)lz=z0-R;else lz=z1+R;moved=true;}}
    if(moved)[x,z]=toWorld(sh,lx,lz);}
  return[x,z];
}
function shellAt(x,z){for(const sh of SHELLS){if(sh.unit)continue;if(sh.hw){const[u,v]=toLocal(sh,x,z);if(Math.abs(u)<sh.hw-.3&&v<sh.hd-.3&&v>-(sh.hb||sh.hd)+.3)return sh;continue;}
    if(Math.abs(sh.x-x)>12||Math.abs(sh.z-z)>12)continue;const[lx,lz]=toLocal(sh,x,z);if(Math.abs(lx)<SW/2-.3&&Math.abs(lz)<SD/2-.3)return sh;}return null;}
function nearShellFront(x,z,r){let b=null,bd=r;for(const sh of SHELLS){const d=Math.hypot(sh.fx-x,sh.fz-z);if(d<bd){bd=d;b=sh;}}return b;}
function roomSpot(){if(!P.inside)return null;const[lx,lz]=toLocal(P.inside,FT.x,FT.z);if(P.inside.type==='hotel')return hotelSpot(lx,lz);
  if(P.inside.type==='club')return clubSpot(lx,lz);
  if(P.inside.type==='bikes')return P.inside.nvs?nvBikesSpot(lx,lz):bikesSpot(lx,lz);
  if(P.inside.type==='embassy')return Math.abs(lx)<4.4&&lz<-1.9&&lz>-3.6?'counter':null;
  if(P.inside.type==='track')return lz<-1.4&&lz>-3.8&&Math.abs(Math.abs(lx)-4.4)<2.9?lx<0?'bets':'hire':null;if(P.inside.type==='bank')return Math.abs(lx)<5.2&&lz<-1.9?'counter':null;if(P.inside.type==='depot')return lx>-6.4&&lx<-.9&&lz>1.9&&lz<4.4?'counter':null;return Math.abs(lx)<4.5&&lz<(P.inside.type==='cafe'?-1.7:.5)?'counter':null;}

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
  if(horseB())return;if(DMR.b&&DMR.b())return;
  if(P.foot&&wheelOut())return;if(P.inside){toast('Your bike\'s outside');return;}
  if(P.foot&&P.job&&P.job.at==='hand'){toast(byBike()?'Press E to strap the parcel on first':'Put the parcel down first');return;}
  if(!P.foot){
    if(P.v>2){toast('Come to a stop first');return;}
    P.foot=true;P.v=0;P.rev=0;P.revHold=0;const rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw);
    FT.x=P.pos.x-rx*1.1;FT.z=P.pos.z-rz*1.1;FT.yaw=P.yaw+lookYaw;FT.pitch=lookPitch;AB.foot=AB.bike;FT.y=P.pos.y;FT.stair=FT.lx=FT.lz=undefined;
  } else {
    if(Math.hypot(FT.x-P.pos.x,FT.z-P.pos.z)>3.2||Math.abs((FT.y||0)-P.pos.y)>2){toast('Your bike\'s further off: the pink dot on the map');return;}
    P.foot=false;sfx('engine-start',.6,1.5);lookYaw=0;lookPitch=0;
  }
}
