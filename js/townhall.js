/* ---------- the town halls: one to a country ----------
   Aldbury's is red sandstone with stepped gables, three arches at the door and a clock tower on the corner, Varnholt's a painted Rathaus with a carved balcony, and
   Portamare's a white palazzo with an arcade and a tiled dome. Inside they're the same plan, dressed for the country: the requests
   desk at the far end, the registrar on one side, and visitor information on the other, with the country's map on the wall.
     HALL_AT      where each one stands. Found by hand on empty ground, after everything else had its plot, so nothing moved for them:
                  if something else is ever to be built there, change it here
     HALLS        the ones that are up: {k, s, sh, x,z,y, ...}. s is 1 or -1: which side the information desk is on
     hallOutside_(H), hallRoom(H)    the building, and everything in it
   Its own axes: x across the front, z out of the front door (0 in the middle), y 0 at the floor.
   What the desks do is in js/hallwork.js; what the visitors are told, country by country, in js/hallinfo.js.
   Tortanya's front, arms and words are in js/tthall.js. */
const HALLS=[],HALL_CLOCKS=[];
const TH={HW:11,HD:8,I:.31,CH:4.7,DW:1.1,DH:2.95,WX:[4.1,8.2],WW:.75,W0:1.0,W1:3.3};
/* gy: the paving in front; y: the floor; porch: how far it comes out, pw: half its width */
const HALL_AT={
  aldmoor:{name:'Aldbury Town Hall',town:'Aldbury',...aldHall(),porch:3.5,pw:6.6,s:1},
  norvale:{name:'Varnholt Town Hall',town:'Varnholt',x:21351.5,z:-25064.2,ox:-.588,oz:-.809,gy:78.92,y:79.34,porch:2.2,pw:4.9,s:-1},
  dalmalio:{name:'Portamare Town Hall',town:'Portamare',x:38352.9,z:-7630.1,ox:.04,oz:.999,gy:4.2,y:4.78,porch:3.5,pw:10.9,s:1},
  tortanya:{name:'Halumeca Town Hall',town:'Halumeca',x:TTSITES.townhall.x,z:TTSITES.townhall.z-2,ox:0,oz:1,gy:TTSITES.townhall.y+.05,y:TTSITES.townhall.y+.56,porch:3.8,pw:7.6,s:-1},
  yunhai:{name:'Lanshu Town Hall',town:'Lanshu',x:YUSITES.townhall.x,z:YUSITES.townhall.z-2,ox:0,oz:1,gy:YUSITES.townhall.y+.05,y:YUSITES.townhall.y+.61,porch:4.2,pw:10.2,s:1}};
/* what the room's made of */
const HALLSTY={
  aldmoor:{wall:0x8fa38c,dado:[4,0x4a2f1f],rail:0x3a2418,ceil:0xf1ead9,beam:0xe6dcc2,trim:0xefe8d6,wd:0x5a3624,wd2:0x7a4c2e,dk:0x33200f,cl:0x24406a,brass:0xc9a24a,amb:0x77736a,ink:'#24406a',pap:'#f4eedb',cloth:0x2a4468,foot:['step-pave',.34]},
  norvale:{wall:0xeadfc6,dado:[4,0xa8733f],rail:0x6a4128,ceil:0xb98a5c,beam:0x5f3d26,trim:0x7a4a2a,wd:0x9a6a40,wd2:0xb07f4c,dk:0x553621,cl:0x8a2a3a,brass:0xd0a850,amb:0x776c5e,ink:'#7a2434',pap:'#f6efdc',cloth:0x7a2434,foot:['step-wood',.45]},
  dalmalio:{wall:0xf6f1e4,dado:[8,0x4a86ba],rail:0xf4f1e6,ceil:0xf8f4ea,beam:0x8a5c36,trim:0xf4f1e6,wd:0x7f4e2c,wd2:0xa06a3c,dk:0x4a2f1f,cl:0x2f6fb0,brass:0xd8a63c,amb:0x7e7a70,ink:'#1f5f96',pap:'#fbf6e8',cloth:0x2f6fb0,foot:['step-pave',.34]},
  tortanya:{wall:0xeacb94,dado:[5,0x1f7f7c],rail:0x6b4c30,ceil:0xc8a262,beam:0x6b4c30,trim:0x7a5636,wd:0x7a5434,wd2:0x9a6a40,dk:0x4a3020,cl:0x1f6f74,brass:0xd0a24a,amb:0x7c6e56,ink:'#1d5f64',pap:'#f6e8c8',cloth:0xb24a2a,foot:['step-wood',.40]},
  yunhai:{wall:0xeee6d2,dado:[4,0x5a3022],rail:0x4a2418,ceil:0x8a5a38,beam:0x7e2a22,trim:0x5a2a1e,wd:0x6a3a26,wd2:0x8a5434,dk:0x3a1e14,cl:0x2f6a5c,brass:0xd0a24a,amb:0x7a7060,ink:'#7a1c1e',pap:'#f6eeda',cloth:0x8e1f22,foot:['step-pave',.34]}};

/* ================= outside ================= */
/* painted by style number (the third of fA): 0 plain, 1 brick, 2 dressed stone, 3 stucco, 4 slates or tiles, 5 boards, 7 paving. In the building's own space */
const hallMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c}),{photo:'{int k=int(floor(vSt+.5));if(k==3)phM(diffuseColor.rgb,phP(),1,1.);else if(k==5)phM(diffuseColor.rgb,phP(),2,1.);else if(k>0&&k<8)phM(diffuseColor.rgb,phP(),3,.9);else phAuto(diffuseColor.rgb);}',key:'hall',thaw:'vLP.y>3.3',vert:'attribute vec4 fA;varying float vSt;varying vec3 vLP,vLN;',vertMain:'vSt=fA.z;vLP=position;vLN=normal;',frag:'varying float vSt;varying vec3 vLP,vLN;',
  color:`{float st=floor(vSt+.5);vec3 ln=normalize(vLN),c=diffuseColor.rgb;bool sd=abs(ln.x)>abs(ln.z);vec2 w=abs(ln.y)>.75?vLP.xz:sd?vec2(vLP.z,vLP.y):vec2(vLP.x,vLP.y);
   if(st==1.){vec2 q=w/vec2(.235,.078);q.x+=.5*mod(floor(q.y),2.);vec2 a=fwidth(q);float f=smoothstep(1.1,.3,max(a.x,a.y));vec2 e=abs(fract(q)-.5);float m=max(smoothstep(.45-a.x,.5,e.x),smoothstep(.40-a.y,.5,e.y));c*=(.90+.22*mix(.5,h21(floor(q)),f))*(.90+.18*vn(w*.8));c=mix(c,vec3(.72,.66,.58)*(.5+dot(c,vec3(.45))),m*f*.62);}
   else if(st==2.){vec2 q=w/vec2(.95,.46);q.x+=.5*mod(floor(q.y),2.);vec2 a=fwidth(q),e=abs(fract(q)-.5);c*=(.93+.10*h21(floor(q)))*(.93+.12*vn(w*3.));c*=1.-.26*max(smoothstep(.487-a.x,.5,e.x),smoothstep(.475-a.y,.5,e.y))*smoothstep(.7,.15,max(a.x,a.y));}
   else if(st==3.)c*=.93+.07*vn(w*.7)+.05*vn(w*7.);
   else if(st==4.){vec2 q=vec2((sd?vLP.z:vLP.x)/.32,vLP.y/.19);q.x+=.5*mod(floor(q.y),2.);vec2 a=fwidth(q),e=abs(fract(q)-.5);float f=smoothstep(.9,.25,max(a.x,a.y));c*=.80+.30*mix(.5,h21(floor(q)),f)+.10*vn(w*.9);c*=1.-f*.38*max(smoothstep(.46,.5,e.x),smoothstep(.24,.0,fract(q.y)));}
   else if(st==5.){float r=w.y/.21,a=fwidth(r);c*=(.82+.34*h21(vec2(floor(r),3.)))*(.88+.24*vn(vec2(w.x*.9,floor(r)*3.1)));c*=1.-.45*smoothstep(.40,.5,abs(fract(r)-.5))*smoothstep(.6,.15,a);}
   else if(st==7.){vec2 q=w/.62,a=fwidth(q),e=abs(fract(q)-.5);c*=.88+.18*h21(floor(q))+.08*vn(w*4.);c*=1.-.34*max(smoothstep(.47-a.x,.5,e.x),smoothstep(.47-a.y,.5,e.y))*smoothstep(.8,.2,max(a.x,a.y));}
   diffuseColor.rgb=c;}`,
  /* the lanterns by the door, after dark */
  emissive:`{vec3 d=(vLP-vec3(0.,2.6,9.8))*vec3(.20,.36,.42);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.42)*uNight*.80*exp(-dot(d,d));}`});
class HallGB extends GB{constructor(){super(true);this.fd=[0,0,0,0];}st(n){this.fd=[0,0,n,0];return this;}
  bx(x0,x1,y0,y1,z0,z1,c){this.box(Math.min(x0,x1),y0,Math.min(z0,z1),Math.max(x0,x1),y1,Math.max(z0,z1),c,true);return this;}
  /* a column, or anything round, from a list of [height, radius] */
  turn(x,z,L,n,c){for(let i=1;i<L.length;i++)this.tube([x,L[i-1][0],z],[x,L[i][0],z],L[i-1][1],L[i][1],n,c,i===L.length-1);return this;}}
const hallSpeck=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5;return v-Math.floor(v);};      /* 0 to 1, for leaves and blossom */
/* a clock that tells the time. st: 0 white, 1 sunburst, 2 blue and white */
function hallClock(g,r,x,y,z,ry,st){const t=canTex(256,256,c=>{const F=['#f7f3e6','#f3e3b4','#fbf8ee'][st],I=['#22262c','#5a1f28','#1f4f86'][st];c.fillStyle=F;c.beginPath();c.arc(128,128,127,0,7);c.fill();c.strokeStyle=I;c.lineWidth=8;c.beginPath();c.arc(128,128,121,0,7);c.stroke();c.fillStyle=I;c.font='700 34px Georgia, serif';c.textAlign='center';c.textBaseline='middle';['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>{const a=i*Math.PI/6;c.save();c.translate(128+Math.sin(a)*93,128-Math.cos(a)*93);c.rotate(a);c.fillText(n,0,2);c.restore();});for(let i=0;i<60;i++){const a=i*Math.PI/30;c.lineWidth=i%5?2:4;c.beginPath();c.moveTo(128+Math.sin(a)*116,128-Math.cos(a)*116);c.lineTo(128+Math.sin(a)*110,128-Math.cos(a)*110);c.stroke();}}),
   q=new THREE.Group(),m=new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3});q.add(new THREE.Mesh(new THREE.CircleGeometry(r,36),m));m.userData.hall=1;
  const hand=(l,w,d)=>{const h=new THREE.Mesh(new THREE.BoxGeometry(w,l,.012),new THREE.MeshBasicMaterial({color:st===2?0x173e6c:0x1a1c22}));h.geometry.translate(0,l*.4,0);h.position.z=d;q.add(h);return h;};
  const a=hand(r*.62,r*.09,.03),b=hand(r*.92,r*.06,.05);q.position.set(x,y,z);q.rotation.y=ry||0;g.add(q);HALL_CLOCKS.push([a,b,m]);return q;}
/* a flag in soft folds on a slanting pole: from a to b, cols from the pole's tip inward */
function hallFlag(p,a,b,cols,D,g){p.st(0);p.tube(a,b,.05,.035,7,0xf0ece0);p.tube(b,[b[0],b[1]+.11,b[2]+.08],.08,.08,7,0xd8b040,true);const at=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
  flagFly(g,cols,(u,v)=>{const P=at(.98-v*.64),d=u*D;return[P[0]+.03*d,P[1]-d,P[2]-.05*d];},.7);}
/* one flying from a mast, out along +x */
function hallMast(p,x,y0,y1,z,cols,L,H,g){p.st(0);p.tube([x,y0,z],[x,y1,z],.07,.045,8,0xf0ece0);p.tube([x,y1,z],[x,y1+.14,z],.09,.09,8,0xd8b040,true);flagFly(g,cols,(u,v)=>[x+.06+u*L,y1-.15-v*H-.15*u*u,z]);}
const hallLit=(t,k)=>{const m=new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:k||.3});m.userData.hall=1;return m;};
function hallWords(g,t,x,y,z,w,h,o){o=o||{};const W=1024,Hh=Math.round(W*h/w),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),hallLit(canTex(W,Hh,(c,a,b)=>{c.fillStyle=o.bg;c.fillRect(0,0,a,b);if(o.ed){c.strokeStyle=o.ed;c.lineWidth=b*.05;c.strokeRect(b*.08,b*.08,a-b*.16,b*.84);}c.fillStyle=o.fg;c.textAlign='center';c.textBaseline='middle';let s=b*(o.k||.66);const f=o.f||'700 #px Georgia, serif';try{c.letterSpacing=(o.ls||0)+'px';}catch(_){}do c.font=f.replace('#',Math.round(s));while(c.measureText(t).width>a*.92&&(s-=2)>10);c.fillText(t,a/2,b*.54);})));m.position.set(x,y,z);m.rotation.y=o.ry||0;g.add(m);HALL_CLOCKS.push([null,null,m.material]);return m;}
/* the walls: front with its door and four windows, plain sides and back. T: how high, wc: colour, st: what of */
function hallShell(p,T,wc,st,H){const{HW,HD,WX,WW,W0,W1,DW,DH}=TH,ops=[[-WX[1],WW,W0,W1],[-WX[0],WW,W0,W1],[0,DW,-.02,DH],[WX[0],WW,W0,W1],[WX[1],WW,W0,W1]];p.st(st);
  for(const[a,b,y0,y1]of hallPieces(ops,-HW,HW,-1.6,T))p.bx(a,b,y0,y1,HD-.3,HD,wc);
  p.bx(-HW,HW,-1.6,T,-HD,-HD+.3,wc);for(const s of[-1,1])p.bx(s*HW,s*(HW-.3),-1.6,T,-HD+.3,HD-.3,wc);return ops;}
/* a window that isn't one: a pane that lights up after dark, on the wall that faces rot. The frame and its dressing are drawn round it by dress(x,y,w,h) */
function hallWin(p,W,rot,D,x,y,w,h,dress){p.at(0,0,0,rot);W.at(0,0,0,rot);W.quad([x-w/2,y,D+.03],[x+w/2,y,D+.03],[x+w/2,y+h,D+.03],[x-w/2,y+h,D+.03],0xffffff);dress(x,y,w,h,D);p.m=W.m=null;}
const hallSash=(p,c)=>(x,y,w,h,D)=>{p.st(0);for(const s of[-1,1])p.cbox(x+s*w/2,y+h/2,D+.04,.09,h+.08,.1,c,true);p.cbox(x,y+h,D+.04,w+.1,.08,.1,c,true);p.cbox(x,y,D+.06,w+.14,.08,.14,c,true);p.cbox(x,y+h*.5,D+.05,w,.06,.07,c,true);for(const u of[-w/6,w/6])p.cbox(x+u,y+h/2,D+.045,.03,h,.05,c,true);for(const v of[.25,.75])p.cbox(x,y+h*v,D+.045,w,.03,.05,c,true);};
/* the floor in front and the steps down from it */
function hallSteps(p,H,c,c2){const{HD}=TH,z1=HD+H.porch,d=H.y-H.gy,n=Math.max(2,Math.round(d/.17)),w=H.pw;p.st(7);p.bx(-w,w,-1.6,-.01,HD-.02,z1,c);p.st(2);for(let i=1;i<n;i++)p.bx(-w-i*.12,w+i*.12,-1.6,-.01-d*i/n,HD-.02,z1+i*.34,c2||c);H.run=(n-1)*.34;}

/* ---- the three fronts ---- */
const HALLFRONT={
 aldmoor(H,g,p,W0,l){const{HW,HD,WX}=TH,A=ALH,ST=0xcf9a78,ST2=0xdbb092,RS=0xa5553d,RD=0x8a4532,SL=0x474d59,LD=0x6b7078,T=8.9,D=HD,R=6.6,WH=0xe9e2d0,c=o=>new THREE.Color(o),box=(...q)=>p.bx(...q);
  /* the windows that aren't: panes from the façade shader, some of them lit at night */
  const PN=new GB(true),W={at:(...q)=>PN.at(...q),set m(v){PN.m=v;},get m(){return PN.m;},quad(a,b,c,d){const w=Math.abs(b[0]-a[0]),h=c[1]-b[1],s=hallSpeck(a[0],a[1],a[2]+PN.m.si)*.95;PN.quad(a,b,c,d,0xddd3c0,[[0,0,12,s],[w,0,12,s],[w,h,12,s],[0,h,12,s]],[w,h]);}};W0.quad([-.2,2,HD-.5],[.2,2,HD-.5],[.2,2.1,HD-.5],[-.2,2.1,HD-.5],0);
  hallSteps(p,H,0xb9a68e,0xa8957e);hallShell(p,T,RS,2,H);
  /* paving from the street to the steps */
  p.st(7);box(-7.4,7.4,-1.8,-.67,HD,14.8,0xa89a88);
  /* red sandstone: a plinth, dressed corners, string courses */
  p.st(2);for(const[x0,x1,z0,z1]of[[-HW-.12,HW+.12,-HD-.12,-HD+.1],[-HW-.12,-HW+.1,-HD,HD+.1],[HW-.1,HW+.12,-HD,HD+.1],[-HW-.12,-1.6,HD-.1,HD+.12],[1.6,HW+.12,HD-.1,HD+.12]])box(x0,x1,-1.6,.62,z0,z1,RD);
  p.st(3);for(const[y,h,e]of[[4.62,.22,.16],[T-.34,.36,.34]]){box(-HW-e,HW+e,y,y+h,HD-.02,HD+e,ST);box(-HW-e,HW+e,y,y+h,-HD-e,-HD+.02,ST);for(const s of[-1,1])box(s*(HW-.02),s*(HW+e),y,y+h,-HD,HD,ST);}
  const quoin=(x,z,sx,sz,y0,y1)=>{p.st(3);for(let k=0,y=y0;y+.42<=y1;k++,y+=.46){const a=k%2?.40:.70,b=k%2?.70:.40;box(x+sx*.05,x-sx*a,y,y+.43,z+sz*.05,z-sz*.08,ST);box(x+sx*.05,x-sx*.08,y,y+.43,z+sz*.05,z-sz*b,ST);}};
  /* windows with a stone cross in them, a hood over each */
  const cross=(x,y,w,h,Z)=>{p.st(3);for(const s of[-1,1])p.cbox(x+s*(w/2+.09),y+h/2,Z+.05,.24,h+.1,.16,ST2,true);p.cbox(x,y+h+.12,Z+.07,w+.5,.26,.2,ST2,true);p.cbox(x,y+h+.31,Z+.12,w+.66,.12,.30,ST,true);p.cbox(x,y-.11,Z+.10,w+.6,.18,.28,ST2,true);p.cbox(x,y+h/2,Z+.05,.13,h,.14,ST2,true);p.cbox(x,y+h*.64,Z+.045,w,.12,.13,ST2,true);p.st(0);for(const s of[-1,1])p.cbox(x+s*w*.27,y+h*.32,Z+.035,.03,h*.62,.05,WH,true);};
  for(const s of[-1,1])for(const x of WX){const q=s*x;p.st(3);box(q-1.05,q+1.05,.80,.99,D,D+.22,ST2);box(q-1.0,q+1.0,3.31,3.58,D,D+.14,ST2);box(q-1.08,q+1.08,3.58,3.70,D,D+.26,ST);for(const e of[-1,1])box(q+e*.76,q+e*.96,.98,3.32,D,D+.10,ST2);}
  for(const x of[-8.4,-6.2,6.2,8.4])hallWin(p,W,0,HD,x,5.45,1.35,2.5,cross);for(const x of[-2.6,0,2.6])hallWin(p,W,0,HD,x,5.45,1.35,2.5,cross);
  for(const z of[-5,-1.2])hallWin(p,W,-Math.PI/2,HW,z,5.45,1.3,2.4,cross);for(const z of[-5,-1.2])hallWin(p,W,-Math.PI/2,HW,z,1.1,1.3,2.2,cross);
  for(const x of[-8,-4,0,4,8])for(const[y,h]of[[1.1,2.2],[5.45,2.4]])hallWin(p,W,Math.PI,HD,x,y,1.3,h,cross);
  /* the roof: steep slates, a stepped gable at each end, two broad ones on the front and a small one between */
  const pit=R/D,L=(st,F)=>F.map(u=>[u[0],u[1],st,0]);p.st(4);p.quad([-HW,T-.15,D+.12],[HW,T-.15,D+.12],[HW,T+R,0],[-HW,T+R,0],SL);p.quad([HW,T-.15,-D-.12],[-HW,T-.15,-D-.12],[-HW,T+R,0],[HW,T+R,0],SL);p.st(0);box(-HW+.3,HW-.3,T+R-.07,T+R+.12,-.15,.15,LD);
  p.st(2);p.tri([HW,T,D],[HW,T,-D],[HW,T+R,0],RS);p.tri([-HW,T,-D],[-HW,T,D],[-HW,T+R,0],RS);p.st(3);A.crow(p,'z',0,D,T,R,HW-.34,HW+.06,c(ST),12);A.crow(p,'z',0,D,T,R,-HW-.06,-HW+.34,c(ST),12);
  const gab=(x,w,hr,gr,Z,n)=>{const a=w/2,y=T+hr,Y=y+gr,zb=Z-(Z-D)-(hr)/pit,zr=D-(hr+gr)/pit;p.st(2);p.quad([x-a,T,Z],[x+a,T,Z],[x+a,y,Z],[x-a,y,Z],RS);p.tri([x-a,y,Z],[x+a,y,Z],[x,Y,Z],RS);p.quad([x+a,T,Z],[x+a,T,zb],[x+a,y,zb],[x+a,y,Z],RS);p.quad([x-a,T,zb],[x-a,T,Z],[x-a,y,Z],[x-a,y,zb],RS);p.st(4);p.quad([x-a,y,zb],[x-a,y,Z],[x,Y,Z],[x,Y,zr],SL);p.quad([x+a,y,Z],[x+a,y,zb],[x,Y,zr],[x,Y,Z],SL);p.st(3);A.crow(p,'x',x,a,y,gr,Z-.34,Z+.07,c(ST),n);p.st(0);A.spike(p,x,Y+.2,Z-.14,1.0,0xd0a640);};
  for(const s of[-1,1]){gab(s*7.3,6.2,.9,4.0,D+.01,6);hallWin(p,W,0,HD+.01,s*7.3,T+.85,1.25,1.9,cross);p.st(3);p.tube([s*7.3,T+3.45,HD+.02],[s*7.3,T+3.45,HD+.12],.36,.32,14,ST2,true);quoin(s*(HW),HD,s,1,.66,T-.4);quoin(s*HW,-HD,s,-1,.66,T-.4);}
  gab(0,3.0,1.1,1.9,D+.01,3);hallWin(p,W,0,HD+.01,0,T+.40,1.1,1.45,cross);
  /* stacks on the ridge and at the back */
  for(const[x,z]of[[HW-.9,-3.2],[-3.6,-2.6],[3.6,-2.6]]){const y1=T+R+1.9;p.st(2);box(x-.5,x+.5,T+1,y1,z-1.1,z+1.1,RS);p.st(3);box(x-.62,x+.62,y1-.34,y1-.08,z-1.22,z+1.22,ST);p.st(0);A.pots(p,x,z,y1,5,2.2,.31);}
  /* a little lantern on the ridge */
  {const y=T+R;p.st(0);for(let k=0;k<6;k++){const a=k*Math.PI/3;p.tube([Math.sin(a)*.62,y-.6,Math.cos(a)*.62],[Math.sin(a)*.62,y+1.5,Math.cos(a)*.62],.07,.07,5,LD);}p.tube([0,y-.6,0],[0,y+.35,0],.78,.72,8,LD,true);p.tube([0,y+1.45,0],[0,y+3.6,0],.92,.05,8,0x5f7f74);A.spike(p,0,y+3.4,0,1.0,0xd0a640);}
  /* the clock tower, on the corner towards the river: a face each way, a turret at each corner, a tall slated spire */
  {const x0=-HW-4.0,x1=-HW+.4,z0=HD-3.75,z1=HD+.65,X=(x0+x1)/2,Z=(z0+z1)/2,a=(x1-x0)/2,Y=21.4;p.st(2);box(x0,x1,-1.6,Y,z0,z1,RS);p.st(2);box(x0-.14,x1+.14,-1.6,.75,z0-.14,z1+.14,RD);p.st(3);for(const y of[4.62,9.5,14.6,19.6])box(x0-.16,x1+.16,y,y+.24,z0-.16,z1+.16,ST);for(const sx of[-1,1])for(const sz of[-1,1])if(!(sx>0&&sz<0))quoin(X+sx*a,Z+sz*a,sx,sz,.8,Y-3.6);
   for(const y of[1.3,5.7,10.6])hallWin(p,W,0,z1,X,y,.95,2.2,cross);for(const y of[5.7,10.6])hallWin(p,W,-Math.PI/2,-x0,Z,y,.95,2.2,cross);hallWin(p,W,Math.PI,-z0,-X,10.6,.95,2.2,cross);
   /* the faces: stone round them */
   for(let k=0;k<4;k++){const r=k*Math.PI/2,sx=Math.sin(r),cz=Math.cos(r);hallClock(g,1.38,X+sx*(a+.13),17.3,Z+cz*(a+.13),r,0);p.at(X,0,Z,r);p.st(3);for(let i=0;i<32;i++){const q=i/32*6.2832,e=(i+1)/32*6.2832;p.tube([Math.sin(q)*1.52,17.3+Math.cos(q)*1.52,a+.08],[Math.sin(e)*1.52,17.3+Math.cos(e)*1.52,a+.08],.17,.17,5,ST2);}p.m=null;}
   p.st(3);const P=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]];A.ledge(p,P,.45,Y-.45,Y,c(ST),true);A.ledge(p,P,.45,Y,Y+.95,c(RS),true,.17);A.ledge(p,P,.52,Y+.95,Y+1.12,c(ST),true,.10);
   for(const[x,z]of P){const u=x+Math.sign(x-X)*.12,v=z+Math.sign(z-Z)*.12;p.st(3);A.slope(p,A.ring(u,v,.25,8,.5),A.ring(u,v,.82,8,.5),Y-2.2,Y-1.0,c(ST),3,0);p.st(2);A.path(p,A.ring(u,v,.82,8,.5),Y-1.0,Y+2.2,c(RS),2,0);p.st(3);A.ledge(p,A.ring(u,v,.82,8,.5).slice(0,-1),.14,Y+2.0,Y+2.2,c(ST),true);A.slope(p,A.ring(u,v,1.02,8,.5),[[u,v]],Y+2.18,Y+5.0,c(SL),4,0);p.st(0);A.spike(p,u,Y+4.8,v,.8,0xd0a640);}
   {const E=P.map(([x,z])=>[x+Math.sign(X-x)*.25,z+Math.sign(Z-z)*.25]),M=P.map(([x,z])=>[X+Math.sign(x-X)*1.05,Z+Math.sign(z-Z)*1.05]);A.slope(p,[...E,E[0]],[...M,M[0]],Y+.3,Y+5.4,c(SL),4,0);A.slope(p,[...M,M[0]],[[X,Z]],Y+5.4,Y+11.6,c(SL),4,0);p.st(0);p.quad([E[0][0],Y+.3,E[0][1]],[E[1][0],Y+.3,E[1][1]],[E[2][0],Y+.3,E[2][1]],[E[3][0],Y+.3,E[3][1]],LD);
    /* the gilded fox that turns with the wind, if anybody oils it */
    const y1=Y+11.4,B=y1+1.3;p.tube([X,y1,Z],[X,y1+1.9,Z],.05,.03,6,0xd0a640);box(X-.5,X+.5,y1+.7,y1+.74,Z-.02,Z+.02,0xd0a640);box(X-.02,X+.02,y1+.7,y1+.74,Z-.5,Z+.5,0xd0a640);box(X-.42,X+.30,B,B+.17,Z-.02,Z+.02,0xe0b84a);box(X+.24,X+.52,B+.08,B+.24,Z-.02,Z+.02,0xe0b84a);box(X-.86,X-.40,B+.06,B+.2,Z-.025,Z+.025,0xd89a3a);for(const u of[-.36,.2])box(X+u,X+u+.06,B-.18,B,Z-.02,Z+.02,0xe0b84a);for(const u of[.27,.36])p.tri([X+u,B+.24,Z],[X+u+.08,B+.24,Z],[X+u+.04,B+.36,Z],0xe0b84a);}
   shellSolid(H.sh,[x0-.1,-HW+.02,z0-.1,z1+.1]);H.sh.rects.push([x0-.1,-HW+.02,z0-.1,z1+.1]);}
  /* a lower wing on the other side, its own stepped gable to the square */
  {const x0=HW-.02,x1=HW+3.95,z1=HD-1.6,z0=-HD+1.5,y=5.4,X=(x0+x1)/2,a=(x1-x0)/2,h=2.9;p.st(2);box(x0,x1,-1.6,y,z0,z1,RS);box(x0,x1+.12,-1.6,.62,z0-.12,z1+.12,RD);for(const[Z,s]of[[z1,1],[z0,-1]])s>0?p.tri([x0,y,Z],[x1,y,Z],[X,y+h,Z],RS):p.tri([x1,y,Z],[x0,y,Z],[X,y+h,Z],RS);p.st(4);p.quad([x0,y,z0],[x0,y,z1],[X,y+h,z1],[X,y+h,z0],SL);p.quad([x1+.12,y-.18,z1],[x1+.12,y-.18,z0],[X,y+h,z0],[X,y+h,z1],SL);p.st(3);A.crow(p,'x',X,a,y,h,z1-.3,z1+.06,c(ST),5);A.crow(p,'x',X,a,y,h,z0-.06,z0+.3,c(ST),5);quoin(x1,z1,1,1,.66,y-.2);box(x0,x1+.1,4.62,4.84,z1-.02,z1+.14,ST);
   hallWin(p,W,0,z1,X,1.1,1.5,2.6,cross);hallWin(p,W,0,z1,X,5.35,.8,1.2,cross);for(const z of[-3.8,0,3.8])hallWin(p,W,Math.PI/2,x1,-z,1.1,1.3,2.6,cross);hallWin(p,W,Math.PI,-z0,-X,1.1,1.3,2.6,cross);const q=[HW-.02,x1+.1,z0-.1,z1+.1];shellSolid(H.sh,q);H.sh.rects.push(q);}
  /* the way in: three arches on square piers, a parapet with the name, a small stepped gable with the city's arms */
  {const Z=HD+3.05,t=.36,F=4.35,XS=[-5.75,-1.9,1.9,5.75],w=.42;for(const x of XS){p.st(2);box(x-w,x+w,-1.2,F,Z-w*2,Z,RS);p.st(3);box(x-w-.09,x+w+.09,-1.2,.5,Z-w*2-.09,Z+.09,ST);box(x-w-.08,x+w+.08,2.52,2.72,Z-w*2-.08,Z+.08,ST);const[a,b]=hallW(H,x,Z-w);addRect(a,b,w+.06,w+.06,H.rot);p.st(3);if(Math.abs(x)>2)box(x-w,x+w,3.0,F+1.4,HD-.02,HD+.2,ST);}
   for(let i=0;i<3;i++){const a=XS[i]+w,b=XS[i+1]-w,m=(a+b)/2,r=(b-a)/2,rise=1.42,n=10,at=k=>{const q=Math.PI*(1-k/n);return[m+r*Math.cos(q),2.72+rise*Math.sin(q)];};for(let k=0;k<n;k++){const[u,v]=at(k),[s,q]=at(k+1),z0=Z-.62;p.st(2);p.quad([u,v,Z],[s,q,Z],[s,F,Z],[u,F,Z],RS);p.quad([s,q,z0],[u,v,z0],[u,F,z0],[s,F,z0],RS);p.st(3);p.quad([u,v,z0],[s,q,z0],[s,q,Z+.03],[u,v,Z+.03],ST);
      const e=.26,U=[m+(r+e)*Math.cos(Math.PI*(1-k/n)),2.72+(rise+e*.75)*Math.sin(Math.PI*(1-k/n))],V=[m+(r+e)*Math.cos(Math.PI*(1-(k+1)/n)),2.72+(rise+e*.75)*Math.sin(Math.PI*(1-(k+1)/n))];p.quad([u,v,Z+.04],[s,q,Z+.04],[V[0],V[1],Z+.04],[U[0],U[1],Z+.04],ST2);}}
   const x1=6.17;p.st(2);for(const s of[-1,1])box(s*x1,s*(x1-.3),3.2,F,HD-.02,Z-w*2,RS);p.st(3);box(-x1-.12,x1+.12,F,F+.26,HD-.02,Z+.14,ST);p.st(2);box(-x1,x1,F+.26,F+1.12,Z-t,Z,RS);for(const s of[-1,1])box(s*x1,s*(x1-t),F+.26,F+1.12,HD-.02,Z-t,RS);p.st(3);box(-x1-.09,x1+.09,F+1.12,F+1.30,Z-t-.08,Z+.10,ST);for(const s of[-1,1]){box(s*(x1+.09),s*(x1-t-.08),F+1.12,F+1.30,HD-.02,Z-t,ST);box(s*(x1+.1),s*(x1-.62),F+1.3,F+1.62,Z-.68,Z+.1,ST);p.tube([s*(x1-.26),F+1.6,Z-.29],[s*(x1-.26),F+2.5,Z-.29],.26,.03,8,ST2);}
   p.st(2);const y=F+1.28;p.quad([-1.9,y,Z+.02],[1.9,y,Z+.02],[1.9,y+.2,Z+.02],[-1.9,y+.2,Z+.02],RS);p.tri([-1.9,y+.2,Z+.02],[1.9,y+.2,Z+.02],[0,y+2.1,Z+.02],RS);p.tri([1.9,y+.2,Z-.30],[-1.9,y+.2,Z-.30],[0,y+2.1,Z-.30],RS);p.quad([1.9,y,Z-.30],[-1.9,y,Z-.30],[-1.9,y+.2,Z-.30],[1.9,y+.2,Z-.30],RS);p.st(3);A.crow(p,'x',0,1.95,y+.2,1.9,Z-.34,Z+.09,c(ST),4);
   p.st(0);hallWords(g,'ALDBURY TOWN HALL',0,F+.69,Z+.03,8.2,.62,{bg:'#8a4532',fg:'#f6e3bd',ls:14});
   const ar=new THREE.Mesh(new THREE.PlaneGeometry(1.35,1.35),new THREE.MeshLambertMaterial({transparent:true,alphaTest:.4,map:canTex(320,320,(c,w,h)=>{c.clearRect(0,0,w,h);aldArms(c,w/2,h/2,w*.94);})}));ar.position.set(0,y+.86,Z+.05);g.add(ar);
   /* the door's own stone */
   p.st(3);box(-1.62,-1.12,0,3.25,HD,HD+.16,ST2);box(1.12,1.62,0,3.25,HD,HD+.16,ST2);box(-1.85,1.85,3.25,3.55,HD,HD+.34,ST2);box(-1.70,1.70,2.97,3.25,HD,HD+.12,ST2);p.st(0);
   for(const s of[-1,1]){box(s*2.6-.03,s*2.6+.03,2.5,2.56,HD,HD+.4,0x22262a);box(s*2.6-.17,s*2.6+.17,2.44,2.5,HD+.2,HD+.54,0x22262a);box(s*2.6-.13,s*2.6+.13,1.96,2.0,HD+.24,HD+.5,0x22262a);l.bx(s*2.6-.11,s*2.6+.11,2.0,2.44,HD+.26,HD+.48,0xffffff);
    const x=s*3.83,z=HD+2.6;p.tube([x,0,z],[x,.55,z],.30,.38,8,0x2f3a44);p.tube([x,.5,z],[x,.52,z],.36,.36,8,0x3a2c22,true);p.turn(x,z,[[.5,.05],[1.35,.05]],6,0x5a4030);for(const[y,r]of[[1.62,.46],[2.25,.32]])p.geo(new THREE.SphereGeometry(r,12,9),C=>C.setRGB(.17,.30+.05*Math.sin(p.k*7.7),.15),new THREE.Matrix4().setPosition(x,y,z));addCirc(...hallW(H,x,z),.42);}
   g.add(new THREE.Mesh(PN.build(),blockMat));hallMast(p,HW+2,8.2,13.4,HD-1.8,'aldmoor',2.0,1.15,g);}},

 norvale(H,g,p,W,l){const{HW,HD,WX,WW,W0,W1,DW,DH}=TH,OC=0xe9cb92,WD=0x6a4128,WD2=0x8a5a34,DK=0x4a2c1a,ST=0xb8b0a2,RF=0x74402f,T=6.9,PK=.86,RY=T+(HW)*PK;
  hallSteps(p,H,0xb8b0a2,0xa8a092);hallShell(p,T,OC,3,H);
  /* stone skirting; the gable ends */
  p.st(2);for(const[x0,x1,z0,z1]of[[-HW-.1,HW+.1,-HD-.1,-HD+.1],[-HW-.1,-HW+.1,-HD,HD+.05],[HW-.1,HW+.1,-HD,HD+.05],[-HW-.1,-1.5,HD-.1,HD+.1],[1.5,HW+.1,HD-.1,HD+.1]])p.bx(x0,x1,-1.6,.55,z0,z1,ST);
  p.st(3);p.tri([-HW,T,HD-.02],[HW,T,HD-.02],[0,RY,HD-.02],OC);p.tri([HW,T,-HD],[-HW,T,-HD],[0,RY,-HD],OC);
  /* the painted front: one big picture, with holes where the door and the windows are */
  {const w=HW*2,h=RY+.6,X=2048,Y=Math.round(X*h/w),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),worldFX(new THREE.MeshLambertMaterial({alphaTest:.5,map:canTex(X,Y,(c,a,b)=>rathausPaint(c,a,b,w,h,RY,T))}),{key:'rathaus',vert:'varying vec3 vLP;',vertMain:'vLP=position+vec3(0.,'+(h/2).toFixed(3)+',8.);',frag:'varying vec3 vLP;',emissive:'{vec3 d=(vLP-vec3(0.,2.6,9.8))*vec3(.20,.36,.42);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.42)*uNight*.80*exp(-dot(d,d));}'}));m.material.map.anisotropy=8;m.position.set(0,h/2-.0,HD+.015);m.receiveShadow=true;g.add(m);}
  /* the gable's timbers, over the paint */
  {const Z=HD+.02,Q=(a,b,r)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=-dy/L*r,ny=dx/L*r,A=[a[0]-nx,a[1]-ny],B=[b[0]-nx,b[1]-ny],C=[b[0]+nx,b[1]+ny],D=[a[0]+nx,a[1]+ny],f=(q,z)=>[q[0],q[1],z];p.st(5);p.quad(f(A,Z+.1),f(B,Z+.1),f(C,Z+.1),f(D,Z+.1),WD);p.quad(f(D,Z+.1),f(C,Z+.1),f(C,Z),f(D,Z),DK);p.quad(f(B,Z+.1),f(A,Z+.1),f(A,Z),f(B,Z),DK);};
   const at=y=>(RY-y)/PK;for(const y of[T+.05,T+3.3,T+6.2])Q([-at(y)+.1,y],[at(y)-.1,y],.13);for(const x of[-7.6,-4.6,-1.9,1.9,4.6,7.6])Q([x,T+.1],[x,Math.min(T+3.3,RY-Math.abs(x)*PK)],.11);for(const x of[-3.4,-1.7,1.7,3.4])Q([x,T+3.3],[x,Math.min(T+6.2,RY-Math.abs(x)*PK)],.10);for(const s of[-1,1]){Q([s*7.6,T+.15],[s*4.6,T+3.2],.09);Q([s*3.4,T+3.4],[s*1.7,T+6.1],.08);}Q([0,T+6.2],[0,RY-.3],.10);}
  /* windows under the roof, with shutters */
  const sh=(x,y,w,h,D)=>{p.st(0);for(const s of[-1,1])p.cbox(x+s*w/2,y+h/2,D+.05,.1,h+.08,.12,0xf2ead8,true);for(const v of[0,h])p.cbox(x,y+v,D+.06,w+.14,.1,.16,0xf2ead8,true);p.cbox(x,y+h/2,D+.055,.06,h,.08,0xf2ead8,true);p.cbox(x,y+h*.6,D+.055,w,.05,.08,0xf2ead8,true);for(const s of[-1,1]){const q=x+s*(w/2+.34);p.cbox(q,y+h/2,D+.06,.5,h+.05,.07,0x8a2a3a,true);for(let k=0;k<6;k++)p.cbox(q,y+.2+k*(h-.4)/5,D+.10,.38,.05,.03,0x6e2030,true);p.cbox(q,y+h*.5,D+.105,.14,.14,.03,0xf0d060,true);}
    p.st(5);p.bx(x-w/2-.15,x+w/2+.15,y-.36,y-.12,D+.05,D+.34,WD);p.st(0);for(let k=0;k<9;k++)p.cbox(x-w/2+k*w/8,y-.05+(k%2)*.06,D+.22,.17,.18,.2,[0xc8322a,0x4c6a34,0xe04a4a][k%3],true);};
  for(const x of[-3.2,3.2])hallWin(p,W,0,HD+.02,x,T+.95,1.05,1.5,sh);
  for(const x of[-8.0,-5.0,5.0,8.0])hallWin(p,W,0,HD+.02,x,4.55,.95,1.45,(x_,y,w,h,D)=>{sh(x_,y,w,h,D);});
  for(const r of[1,-1])for(const z of[-5,0,5])for(const y of[1.2,4.4])hallWin(p,W,r*Math.PI/2,HW,z,y,1.05,1.5,sh);for(const x of[-7,-2.4,2.4,7])for(const y of[1.2,4.4])hallWin(p,W,Math.PI,HD,x,y,1.05,1.5,sh);hallWin(p,W,Math.PI,HD,0,T+2,1.05,1.5,sh);
  /* the roof: deep eaves, carved bargeboards */
  {const o=1.5,f=1.7,yb=T-o*PK,Z0=-HD-1.0,Z1=HD+f,X=HW+o,th=.24;for(const s of[-1,1]){const a=[s*X,yb],b=[0,RY],Q=(A,B,C,D,c)=>s>0?p.quad(A,B,C,D,c):p.quad(B,A,D,C,c),v=(q,h,z)=>[q[0],q[1]+h,z];p.st(4);Q(v(a,th,Z1),v(a,th,Z0),v(b,th,Z0),v(b,th,Z1),RF);p.st(5);Q(v(a,0,Z0),v(a,0,Z1),v(b,0,Z1),v(b,0,Z0),WD2);p.st(0);Q(v(a,0,Z1),v(a,0,Z0),v(a,th,Z0),v(a,th,Z1),0x4a5a50);
     /* the boards along the edge, cut into waves */
     const n=26;for(const z of[Z1,Z0])for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,A=[lerp(a[0],0,t0),lerp(a[1],RY,t0)],B=[lerp(a[0],0,t1),lerp(a[1],RY,t1)],M=[(A[0]+B[0])/2,(A[1]+B[1])/2],fw=z>0?1:-1,y0=-.22,E=z+fw*.05,T3=(...q)=>{(s>0)===(fw>0)?p.tri(q[1],q[0],q[2],q[3]):p.tri(q[0],q[1],q[2],q[3]);},Q4=(A1,B1,C1,D1,c)=>{(s>0)===(fw>0)?p.quad(B1,A1,D1,C1,c):p.quad(A1,B1,C1,D1,c);};Q4([A[0],A[1]+y0,E],[B[0],B[1]+y0,E],[B[0],B[1]+th+.05,E],[A[0],A[1]+th+.05,E],WD);T3([A[0],A[1]+y0,E],[M[0],M[1]+y0-.26,E],[B[0],B[1]+y0,E],i%2?WD:0x8a2a3a);Q4([A[0],A[1]+th-.04,E+fw*.015],[B[0],B[1]+th-.04,E+fw*.015],[B[0],B[1]+th+.05,E+fw*.015],[A[0],A[1]+th+.05,E+fw*.015],0xf0d060);}}
   p.st(0);p.bx(-.16,.16,RY+th-.1,RY+th+.12,Z0,Z1,0x5a3226);
   for(const z of[Z1-.25])for(const s of[-1,1])for(const t of[.18,.55,.9]){const x=s*X*(1-t),y=lerp(yb,RY,t);p.st(5);p.bx(x-.1,x+.1,y-.28,y-.02,HD,z,WD);}
   /* the bell turret */
   const z=3.2,y=RY-.4;p.st(5);p.bx(-1.0,1.0,y,y+2.3,z-1.0,z+1.0,WD2);p.st(0);p.bx(-1.12,1.12,y+2.3,y+2.45,z-1.12,z+1.12,0xf0d060);for(const a of[-1,1])for(const e of[-1,1])p.bx(a*.92,a*.74,y+2.45,y+3.75,z+e*.92,z+e*.74,WD);p.bx(-1.1,1.1,y+3.75,y+3.92,z-1.1,z+1.1,WD);p.tube([0,y+2.8,z],[0,y+3.35,z],.42,.2,14,0x9a7a3c);p.tube([0,y+3.3,z],[0,y+3.8,z],.04,.04,5,0x2a2a2a);p.turn(0,z,[[y+3.92,1.32],[y+4.15,1.12],[y+4.45,1.02],[y+4.85,1.12],[y+5.2,1.0],[y+5.6,.6],[y+5.95,.26],[y+6.5,.10],[y+7.0,.04]],14,0x5f9484);p.geo(new THREE.SphereGeometry(.16,10,8),0xe0b84a,new THREE.Matrix4().setPosition(0,y+7.1,z));p.tube([0,y+7.2,z],[0,y+7.9,z],.025,.02,5,0xe0b84a);p.bx(.02,.62,y+7.5,y+7.8,z-.015,z+.015,0xe0b84a);
   const cx=-5.4,cz=-3;p.st(2);p.bx(cx-.6,cx+.6,RY-7,RY-1.7,cz-.6,cz+.6,0xd8cfbc);p.st(4);p.bx(cx-.8,cx+.8,RY-1.7,RY-1.5,cz-.8,cz+.8,RF);}
  /* the clock, on its painted sun */
  hallClock(g,1.05,0,T+4.72,HD+.17,0,1);p.st(0);for(let i=0;i<30;i++){const a=i/30*6.2832,c=(i+1)/30*6.2832;p.tube([Math.sin(a)*1.1,T+4.72+Math.cos(a)*1.1,HD+.18],[Math.sin(c)*1.1,T+4.72+Math.cos(c)*1.1,HD+.18],.07,.07,5,0xd8a63c);}
  /* the carved balcony over the door, on posts, and more geraniums than is sensible */
  {const X=4.4,Y=3.62,Z=HD+1.95;p.st(5);p.bx(-X,X,Y,Y+.20,HD,Z,WD2);for(const x of[-X+.25,-1.75,1.75,X-.25]){p.bx(x-.13,x+.13,0,Y,Z-.34,Z-.08,WD);p.bx(x-.09,x+.09,Y-.22,Y,HD,Z,WD);addCirc(...hallW(H,x,Z-.2),.2);for(const s of[-1,1])if(Math.abs(x+s*.7)<X){p.quad([x,Y-.85,Z-.14],[x+s*.75,Y-.02,Z-.14],[x+s*.6,Y-.02,Z-.14],[x,Y-.62,Z-.14],WD2);p.quad([x+s*.75,Y-.02,Z-.15],[x,Y-.85,Z-.15],[x,Y-.62,Z-.15],[x+s*.6,Y-.02,Z-.15],WD2);}}
   p.st(0);p.bx(-X-.05,X+.05,Y-.02,Y+.06,Z,Z+.05,0xf0d060);
   const rail=(a,b,n)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),al=Math.abs(b[0]-a[0])>.1,h=(w,y0,y1,c)=>al?p.bx(x-w,x+w,y0,y1,z-.025,z+.025,c):p.bx(x-.025,x+.025,y0,y1,z-w,z+w,c);h(.14,Y+.26,Y+.48,WD2);h(.09,Y+.48,Y+.60,WD2);h(.15,Y+.60,Y+.88,WD2);h(.08,Y+.88,Y+1.0,WD2);h(.045,Y+.68,Y+.80,0x8a2a3a);}const al=Math.abs(b[0]-a[0])>.1;for(const[y,q,c]of[[Y+.18,.07,WD],[Y+1.0,.08,WD]])al?p.bx(a[0],b[0],y,y+.09,a[1]-q,a[1]+q,c):p.bx(a[0]-q,a[0]+q,y,y+.09,a[1],b[1],c);};
   rail([-X,Z-.06],[X,Z-.06],26);for(const s of[-1,1])rail([s*(X-.04),HD],[s*(X-.04),Z],5);
   p.st(5);p.bx(-X,X,Y+.70,Y+.98,Z+.02,Z+.30,WD);p.st(0);{const r=mulberry(41);for(let i=0;i<78;i++){const x=-X+.1+i*(X*2-.2)/77,dn=r()*.34;p.cbox(x,Y+1.06-dn*.9+r()*.08,Z+.18+dn*.42,.17,.16,.17,[0xc8322a,0xe04a48,0x4c6a34,0xd83a5a,0x5a7a3a][i%5],true);}}
   /* the balcony's own door, and the flag */
   for(const x of[-1.35,0,1.35]){W.quad([x-.52,Y+.24,HD+.05],[x+.52,Y+.24,HD+.05],[x+.52,Y+2.45,HD+.05],[x-.52,Y+2.45,HD+.05],0xffffff);for(const s of[-1,1])p.cbox(x+s*.52,Y+1.34,HD+.07,.12,2.3,.14,WD,true);p.cbox(x,Y+2.48,HD+.07,1.2,.14,.16,WD,true);p.cbox(x,Y+1.34,HD+.07,.05,2.2,.1,WD,true);p.cbox(x,Y+1.7,HD+.07,1.0,.05,.1,WD,true);p.cbox(x,Y+.5,HD+.075,1.0,.5,.08,WD2,true);}
   for(const s of[-1,1])hallFlag(p,[s*3.4,Y+1.05,Z],[s*3.6,Y+3.4,Z+1.9],'norvale',1.7,g);}
  /* the door's frame and its lanterns */
  p.st(5);for(const s of[-1,1])p.bx(s*1.12,s*1.42,0,3.1,HD,HD+.14,WD);p.bx(-1.42,1.42,2.97,3.25,HD,HD+.16,WD);p.st(0);for(const s of[-1,1]){const x=s*2.35;p.bx(x-.04,x+.04,2.6,2.66,HD,HD+.36,0x24282c);p.tube([x,2.62,HD+.36],[x,2.42,HD+.36],.02,.17,4,0x24282c);p.tube([x,1.96,HD+.36],[x,1.90,HD+.36],.14,.05,4,0x24282c,true);l.bx(x-.10,x+.10,1.96,2.42,HD+.26,HD+.46,0xffffff);}
  /* a bench each side in the sun, and a spruce in a tub */
  for(const s of[-1,1]){const x=s*3.1,z=HD+.55;p.st(5);p.bx(x-.75,x+.75,.42,.48,z-.2,z+.2,WD2);for(const e of[-.6,.6])p.bx(x+e-.05,x+e+.05,0,.42,z-.18,z+.18,WD);}},

 dalmalio(H,g,p,W,l){const{HW,HD,WX}=TH,WH=0xf7f2e6,CR=0xefe4cc,T=9.3,BL=0x2f6fb0,TC=0xc8643c,Z=HD+3.3,SH=0x2f6a94;
  hallSteps(p,H,0xe2c9a4,0xe6dcc6);hallShell(p,T,WH,3,H);
  /* the arcade: five arches, coloured tiles in the corners between them */
  {const XX=[-8.2,-4.1,0,4.1,8.2],R=1.62,SP=2.35,TOP=4.75,X1=10.3,wz=.62;
   const face=(z,fw)=>{p.st(3);for(let i=0;i<=5;i++){const a=i?XX[i-1]+R:-X1,b=i<5?XX[i]-R:X1,q=[[a,-.3,z],[b,-.3,z],[b,SP,z],[a,SP,z]];fw>0?p.quad(...q,WH):p.quad(q[1],q[0],q[3],q[2],WH);}
     for(const x of XX){const n=14;for(let i=0;i<n;i++){const a=Math.PI*(1-i/n),c=Math.PI*(1-(i+1)/n),A=[x+Math.cos(a)*R,SP+Math.sin(a)*R*.98,z],B=[x+Math.cos(c)*R,SP+Math.sin(c)*R*.98,z],q=[A,B,[B[0],TOP,z],[A[0],TOP,z]];fw>0?p.quad(...q,WH):p.quad(q[1],q[0],q[3],q[2],WH);}}
     for(let i=0;i<=5;i++){const a=i?XX[i-1]+R:-X1,b=i<5?XX[i]-R:X1,q=[[a,SP,z],[b,SP,z],[b,TOP,z],[a,TOP,z]];fw>0?p.quad(...q,WH):p.quad(q[1],q[0],q[3],q[2],WH);}};
   face(Z,1);face(Z-wz,-1);
   for(const x of XX){const n=14;p.st(3);for(let i=0;i<n;i++){const a=Math.PI*(1-i/n),c=Math.PI*(1-(i+1)/n),A=[x+Math.cos(a)*R,SP+Math.sin(a)*R*.98],B=[x+Math.cos(c)*R,SP+Math.sin(c)*R*.98];p.quad([A[0],A[1],Z],[A[0],A[1],Z-wz],[B[0],B[1],Z-wz],[B[0],B[1],Z],CR);
       /* a painted band round each arch: blue and white by turns */
       const k=(q,r,z)=>[x+Math.cos(q)*r,SP+Math.sin(q)*r*.98,z];p.st(0);p.quad(k(a,R,Z+.03),k(c,R,Z+.03),k(c,R+.26,Z+.03),k(a,R+.26,Z+.03),i%2?BL:0xfdfaf0);p.quad(k(a,R+.26,Z+.03),k(c,R+.26,Z+.03),k(c,R+.26,Z),k(a,R+.26,Z),CR);p.st(3);}
     for(const s of[-1,1])p.quad(...(s<0?[[x-R,-.3,Z],[x-R,-.3,Z-wz],[x-R,SP,Z-wz],[x-R,SP,Z]]:[[x+R,-.3,Z-wz],[x+R,-.3,Z],[x+R,SP,Z],[x+R,SP,Z-wz]]),CR);}
   for(let i=0;i<=5;i++){const a=i?XX[i-1]+R:-X1,b=i<5?XX[i]-R:X1,m=(a+b)/2;p.st(0);p.bx(a-.07,b+.07,SP-.16,SP,Z-wz-.07,Z+.08,0xe6d2a8);p.bx(a-.06,b+.06,-.3,.34,Z-wz-.06,Z+.07,0xd8c49a);const[u,v]=hallW(H,m,Z-wz/2),rot=Math.atan2(H.ox,H.oz);addRect(u,v,(b-a)/2+.05,wz/2+.05,rot);
     if(i&&i<5){const y=SP+1.5;p.at(m,y,Z+.035,0);for(let k=0;k<4;k++){const q=k*Math.PI/2;p.tri([0,0,0],[Math.cos(q)*.36,Math.sin(q)*.36,0],[Math.cos(q+1.5708)*.36,Math.sin(q+1.5708)*.36,0],k%2?BL:0xf0b83c);}p.m=null;}}
   for(const s of[-1,1]){p.st(3);p.bx(s*X1,s*(X1-.5),SP+.4,TOP,HD,Z,WH);p.bx(s*X1,s*(X1-.5),-.3,TOP,HD,HD+.5,WH);}
   p.st(3);p.quad([-X1,TOP-.35,HD],[X1,TOP-.35,HD],[X1,TOP-.35,Z-wz],[-X1,TOP-.35,Z-wz],0xf2ead6);p.st(0);for(const x of[-6.15,-2.05,2.05,6.15])p.bx(x-.2,x+.2,TOP-.6,TOP-.34,HD,Z-wz,0x8a5c36);
   p.bx(-X1-.15,X1+.15,TOP,TOP+.22,HD,Z+.16,0xe6d2a8);
   /* the terrace on top, with a white balustrade, pots, and washing somebody has been asked about */
   p.st(0);p.bx(-X1,X1,TOP+1.10,TOP+1.24,Z-.24,Z+.06,WH);for(const s of[-1,1])p.bx(s*X1,s*(X1-.3),TOP+1.10,TOP+1.24,HD,Z,WH);for(let i=0;i<=5;i++){const x=-X1+.2+i*(X1*2-.4)/5;p.bx(x-.2,x+.2,TOP+.2,TOP+1.3,Z-.28,Z+.08,WH);}
   for(let x=-X1+.62;x<X1-.4;x+=.40){if(Math.abs(((x+X1-.2)/((X1*2-.4)/5)+.5)%1-.5)<.075)continue;p.turn(x,Z-.09,[[TOP+.2,.09],[TOP+.34,.05],[TOP+.62,.10],[TOP+.95,.05],[TOP+1.1,.08]],7,WH);}
   for(const x of[-6.2,6.2,-2.1,2.1]){p.tube([x,TOP+.22,Z-.8],[x,TOP+.75,Z-.8],.20,.30,10,TC);p.geo(new THREE.SphereGeometry(.52,11,8),(C,a,b)=>{const q=hallSpeck(a,b,0);q>.62?C.setRGB(.80,.20,.46):C.setRGB(.24,.40,.18);},new THREE.Matrix4().setPosition(x,TOP+1.12,Z-.8));}
   /* lanterns in the arches, lemon trees between them */
   for(const x of[-4.1,0,4.1]){const z=Z-wz/2;p.tube([x,SP+R-.02,z],[x,SP+R-.5,z],.012,.012,4,0x23302e);p.tube([x,SP+R-.5,z],[x,SP+R-.62,z],.04,.19,6,0x23302e);p.tube([x,SP+R-1.02,z],[x,SP+R-1.07,z],.13,.05,6,0x23302e,true);l.cbox(x,SP+R-.82,z,.20,.38,.20,0xffffff,true);}
   for(const s of[-1,1]){const x=s*6.15,z=HD+.62;p.tube([x,0,z],[x,.55,z],.26,.38,12,TC);p.tube([x,.5,z],[x,1.3,z],.05,.045,6,0x6a4a30);p.geo(new THREE.SphereGeometry(.55,12,9),(C,a,b,c)=>{const q=hallSpeck(a,b,c);q>.86?C.setRGB(.95,.78,.16):C.setRGB(.20,.36,.15);},new THREE.Matrix4().setPosition(x,1.75,z));addCirc(...hallW(H,x,z),.42);}}
  /* above: tall arched windows with blue shutters, bands, a tiled eaves */
  const fr=(x,y,w,h,D)=>{const s2=hallSash(p,0xfbf8ee);s2(x,y,w,h,D);p.st(0);const n=10;for(let i=0;i<n;i++){const a=Math.PI*(1-i/n),c=Math.PI*(1-(i+1)/n),k=(q,r)=>[x+Math.cos(q)*r,y+h+.02+Math.sin(q)*r*.55,D+.06];p.tri([x,y+h+.02,D+.06],k(a,w/2),k(c,w/2),i%2?0xf0b83c:BL);p.quad(k(a,w/2),k(c,w/2),k(c,w/2+.18),k(a,w/2+.18),CR);}
    for(const s of[-1,1]){const q=x+s*(w/2+.36);p.cbox(q,y+h/2,D+.05,.56,h,.07,SH,true);for(let k=0;k<11;k++)p.cbox(q,y+.16+k*(h-.3)/10,D+.09,.44,.05,.03,0x24587e,true);}p.bx(x-w/2-.2,x+w/2+.2,y-.16,y-.02,D,D+.2,CR);};
  for(const x of[-8.2,-4.1,0,4.1,8.2])hallWin(p,W,0,HD,x,5.55,1.15,2.15,fr);for(const r of[1,-1])for(const z of[-5,0,5])for(const y of[1.0,5.55])hallWin(p,W,r*Math.PI/2,HW,z,y,1.15,2.0,fr);for(const x of[-7.5,-2.5,2.5,7.5])for(const y of[1.0,5.55])hallWin(p,W,Math.PI,HD,x,y,1.15,2.0,fr);
  p.st(0);p.bx(-HW-.08,HW+.08,4.62,4.84,-HD-.08,HD+.08,CR);p.bx(-HW-.12,HW+.12,T-.3,T,-HD-.12,HD+.12,CR);
  p.bx(-HW-.45,HW+.45,T,T+.16,-HD-.45,HD+.45,CR);p.st(4);{const a=.5,y0=T+.16,y1=T+1.25,b=3.2,A=[[-HW-a,y0,HD+a],[HW+a,y0,HD+a],[HW+a,y0,-HD-a],[-HW-a,y0,-HD-a]],B=[[-HW+b,y1,HD-b],[HW-b,y1,HD-b],[HW-b,y1,-HD+b],[-HW+b,y1,-HD+b]];for(let i=0;i<4;i++){const j=(i+1)%4;p.quad(A[i],A[j],B[j],B[i],0xc06a44);}p.st(7);p.quad(B[0],B[1],B[2],B[3],0xd8b894);}
  /* the clock, in a curly gable with a bell on top */
  {const y=T+.15,z0=HD-.55,z1=HD+.12,O=[[-3.1,0],[-3.1,.55],[-2.6,.7],[-2.25,1.2],[-2.1,2.2],[-1.6,2.75],[-1.15,2.95],[-1.05,3.3],[1.05,3.3],[1.15,2.95],[1.6,2.75],[2.1,2.2],[2.25,1.2],[2.6,.7],[3.1,.55],[3.1,0]];p.st(3);for(let i=1;i<O.length;i++){const a=O[i-1],b=O[i];p.tri([0,y,z1],[b[0],y+b[1],z1],[a[0],y+a[1],z1],WH);p.tri([0,y,z0],[a[0],y+a[1],z0],[b[0],y+b[1],z0],WH);p.quad([a[0],y+a[1],z1],[b[0],y+b[1],z1],[b[0],y+b[1],z0],[a[0],y+a[1],z0],CR);p.quad([a[0]*1.03,y+a[1]+.10,z1+.08],[a[0],y+a[1]-.06,z1+.08],[b[0],y+b[1]-.06,z1+.08],[b[0]*1.03,y+b[1]+.10,z1+.08],CR);p.quad([a[0]*1.03,y+a[1]+.10,z1+.08],[b[0]*1.03,y+b[1]+.10,z1+.08],[b[0]*1.03,y+b[1]+.10,z0-.05],[a[0]*1.03,y+a[1]+.10,z0-.05],CR);}
   hallClock(g,.98,0,y+1.62,z1+.05,0,2);p.st(0);for(let i=0;i<32;i++){const a=i/32*6.2832,c=(i+1)/32*6.2832,k=(q,r)=>[Math.sin(q)*r,y+1.62+Math.cos(q)*r,z1+.06];p.quad(k(c,1.0),k(a,1.0),k(a,1.26),k(c,1.26),i%2?BL:0xf0b83c);}
   for(const s of[-1,1])p.bx(s*.78,s*.46,y+3.3,y+4.6,z0+.1,z1-.05,WH);for(let i=0;i<8;i++){const a=Math.PI*(1-i/8),c=Math.PI*(1-(i+1)/8),k=(q,r,z)=>[Math.cos(q)*r,y+4.6+Math.sin(q)*r,z];for(const z of[z1-.05])p.quad(k(a,.46,z),k(c,.46,z),k(c,.78,z),k(a,.78,z),WH);p.quad(k(c,.46,z0+.1),k(a,.46,z0+.1),k(a,.78,z0+.1),k(c,.78,z0+.1),WH);p.quad(k(a,.78,z1-.05),k(c,.78,z1-.05),k(c,.78,z0+.1),k(a,.78,z0+.1),CR);p.quad(k(c,.46,z1-.05),k(a,.46,z1-.05),k(a,.46,z0+.1),k(c,.46,z0+.1),CR);}p.tube([0,y+3.75,HD-.2],[0,y+4.35,HD-.2],.36,.18,12,0x9a7a3c);p.tube([0,y+4.3,HD-.2],[0,y+5.05,HD-.2],.03,.03,5,0x2a2a2a);p.tube([0,y+5.35,HD-.2],[0,y+6.0,HD-.2],.05,.03,5,0xe0b84a);}
  /* the dome: eight sided drum, and fish scale tiles in blue, white, yellow */
  {const z=-1.6,y=T+1.0,R=3.5,n=8;p.st(3);for(let i=0;i<n;i++){const a=(i-.5)/n*6.2832,c=(i+.5)/n*6.2832,k=(q,r,v)=>[Math.sin(q)*r,v,z+Math.cos(q)*r];p.quad(k(a,R,y),k(c,R,y),k(c,R,y+2.5),k(a,R,y+2.5),WH);p.st(0);p.quad(k(a,R+.28,y+2.5),k(c,R+.28,y+2.5),k(c,R+.28,y+2.75),k(a,R+.28,y+2.75),CR);p.quad(k(a,R,y+2.5),k(c,R,y+2.5),k(c,R+.28,y+2.5),k(a,R+.28,y+2.5),CR);p.quad(k(a,R+.28,y+2.75),k(c,R+.28,y+2.75),k(c,R-.4,y+2.75),k(a,R-.4,y+2.75),CR);p.st(3);hallWinAt(p,W,i/n*6.2832,z,R*Math.cos(Math.PI/n),y+.75,.9,1.2,CR);}
   p.st(0);const N=40,M=20,Rd=3.35,col=(i,j)=>{const b=(i+(j&1)*.5),d=Math.abs(((b+j*.5)%5)-2.5);return j%5===4?0xf4f1e6:d<.6?0xf0b83c:d<1.2?0xf4f1e6:(i+j)%2?BL:0x25609c;};for(let j=0;j<M;j++)for(let i=0;i<N;i++){const e0=j/M*1.5,e1=(j+1)/M*1.5,f=(j&1)*.5,a=(i+f)/N*6.2832,c=(i+1+f)/N*6.2832,r=e=>Math.cos(e)*Rd,h=e=>y+2.75+Math.sin(e)*Rd*1.08,k=(q,e,o)=>[Math.sin(q)*(r(e)+o),h(e),z+Math.cos(q)*(r(e)+o)];p.quad(k(a,e0,.06),k(c,e0,.06),k(c,e1,0),k(a,e1,0),col(i,j));}
   const t=y+2.75+Rd*1.07;p.turn(0,z,[[t-.1,.55],[t+.25,.5],[t+.3,.62],[t+.42,.62]],12,CR);for(let i=0;i<6;i++){const a=i/6*6.2832;p.turn(Math.sin(a)*.40,z+Math.cos(a)*.40,[[t+.4,.06],[t+1.3,.06]],5,WH);}p.turn(0,z,[[t+1.3,.60],[t+1.42,.60]],12,CR);p.turn(0,z,[[t+1.42,.52],[t+1.7,.44],[t+1.95,.2],[t+2.1,.05]],12,BL);p.geo(new THREE.SphereGeometry(.15,10,8),0xe0b84a,new THREE.Matrix4().setPosition(0,t+2.2,z));p.tube([0,t+2.3,z],[0,t+3.0,z],.025,.02,5,0xe0b84a);}
  /* over the middle arch, in tiles; and the flags */
  hallWords(g,'MUNICIPIO DI PORTAMARE',0,4.86,Z+.18,6.2,.40,{bg:'#fdfaf0',fg:'#1f5f96',ed:'#2f6fb0',ls:8,k:.58});p.st(0);p.bx(-3.15,3.15,4.63,5.09,Z,Z+.17,CR);
  for(const s of[-1,1])hallFlag(p,[s*2.05,5.95,Z],[s*2.15,8.3,Z+1.9],'dalmalio',1.7,g);
  /* painted tiles either side of the door: what the town's for, and what it's really for */
  for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.35,1.9),hallLit(canTex(420,592,(c,w,h)=>azulejo(c,w,h,s)),.12));m.position.set(s*2.15,1.75,HD+.05);g.add(m);p.bx(s*2.15-.74,s*2.15+.74,.74,.80,HD,HD+.10,TC);p.bx(s*2.15-.74,s*2.15+.74,2.70,2.76,HD,HD+.10,TC);}
  p.bx(-1.42,-1.12,0,3.1,HD,HD+.12,0xe6d2a8);p.bx(1.12,1.42,0,3.1,HD,HD+.12,0xe6d2a8);p.bx(-1.42,1.42,2.97,3.25,HD,HD+.14,0xe6d2a8);}};
/* a small arched window on a drum */
function hallWinAt(p,W,rot,z,D,y,w,h,c){p.at(0,0,z,rot);W.at(0,0,z,rot);W.quad([-w/2,y,D+.03],[w/2,y,D+.03],[w/2,y+h,D+.03],[-w/2,y+h,D+.03],0xffffff);const f=p.fd;p.st(0);for(const s of[-1,1])p.cbox(s*w/2,y+h/2,D+.05,.14,h+.1,.12,c,true);for(const v of[0,h])p.cbox(0,y+v,D+.05,w+.2,.14,.14,c,true);p.cbox(0,y+h/2,D+.045,.05,h,.06,c,true);p.fd=f;p.m=W.m=null;}

/* ---- things painted by hand ---- */
/* Aldbury's arms. A fox carrying a parcel, on blue, over the sea */
function aldArms(c,x,y,s){c.save();c.translate(x,y);c.scale(s/100,s/100);const sh=()=>{c.beginPath();c.moveTo(-40,-44);c.lineTo(40,-44);c.lineTo(40,6);c.bezierCurveTo(40,30,16,42,0,50);c.bezierCurveTo(-16,42,-40,30,-40,6);c.closePath();};sh();c.fillStyle='#24406a';c.fill();c.save();sh();c.clip();c.fillStyle='#efe8d6';c.fillRect(-50,16,100,40);c.strokeStyle='#24406a';c.lineWidth=3;for(const v of[22,30,38]){c.beginPath();for(let u=-48;u<=48;u+=4)c.lineTo(u,v+Math.sin(u*.45+v)*2);c.stroke();}
  c.fillStyle='#e8812a';c.beginPath();c.moveTo(-34,-8);c.quadraticCurveTo(-30,-22,-16,-12);c.quadraticCurveTo(0,-20,14,-14);c.lineTo(16,-26);c.lineTo(21,-19);c.lineTo(27,-25);c.lineTo(28,-13);c.lineTo(36,-6);c.lineTo(26,-3);c.quadraticCurveTo(20,2,18,12);c.lineTo(13,12);c.lineTo(12,1);c.lineTo(-10,1);c.lineTo(-12,12);c.lineTo(-17,12);c.lineTo(-17,-2);c.quadraticCurveTo(-28,4,-34,-8);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(-34,-8);c.quadraticCurveTo(-32,-16,-26,-15);c.lineTo(-27,-6);c.fill();c.fillStyle='#c99a5a';c.fillRect(28,-6,11,9);c.strokeStyle='#7a5228';c.lineWidth=1.2;c.strokeRect(28,-6,11,9);c.fillStyle='#24406a';c.beginPath();c.arc(25,-14,1.4,0,7);c.fill();c.fillStyle='#e8c860';for(const u of[-22,0,22]){c.beginPath();for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,r=i%2?2.2:5;c.lineTo(u+Math.cos(q)*r,-34+Math.sin(q)*r);}c.fill();}c.restore();sh();c.strokeStyle='#e8c860';c.lineWidth=4;c.stroke();c.restore();}
/* Portamare's: a pelican, a lemon and a wave */
function portArms(c,x,y,s){c.save();c.translate(x,y);c.scale(s/100,s/100);const sh=()=>{c.beginPath();c.ellipse(0,0,38,48,0,0,7);};sh();c.fillStyle='#fdfaf0';c.fill();c.save();sh();c.clip();c.fillStyle='#2f6fb0';c.fillRect(-50,18,100,40);c.strokeStyle='#fdfaf0';c.lineWidth=3;for(const v of[26,34]){c.beginPath();for(let u=-48;u<=48;u+=4)c.lineTo(u,v+Math.sin(u*.4+v)*2.4);c.stroke();}
  c.fillStyle='#e9e2d0';c.strokeStyle='#5a4a3a';c.lineWidth=1.4;c.beginPath();c.moveTo(-20,14);c.quadraticCurveTo(-28,-6,-6,-8);c.quadraticCurveTo(4,-12,0,-24);c.quadraticCurveTo(0,-36,10,-33);c.quadraticCurveTo(17,-30,12,-20);c.quadraticCurveTo(12,-4,10,6);c.quadraticCurveTo(4,18,-20,14);c.fill();c.stroke();c.fillStyle='#f0a63c';c.beginPath();c.moveTo(13,-30);c.lineTo(34,-14);c.quadraticCurveTo(24,-6,14,-20);c.fill();c.stroke();c.fillStyle='#222';c.beginPath();c.arc(8,-28,1.6,0,7);c.fill();c.strokeStyle='#e0862c';c.lineWidth=2.4;for(const u of[-6,2]){c.beginPath();c.moveTo(u,14);c.lineTo(u,22);c.stroke();}
  c.fillStyle='#f0c83c';c.beginPath();c.ellipse(-20,-26,8,6,-.5,0,7);c.fill();c.fillStyle='#4f7a3a';c.beginPath();c.ellipse(-12,-33,6,2.6,-.5,0,7);c.fill();c.restore();sh();c.strokeStyle='#c8643c';c.lineWidth=5;c.stroke();c.restore();}
const hallArms=(k,c,x,y,s)=>k==='yunhai'?ykArms(c,x,y,s):k==='tortanya'?thArms(c,x,y,s):k==='norvale'?norvCrest(c,x,y,s):k==='dalmalio'?portArms(c,x,y,s):aldArms(c,x,y,s);
/* a panel of blue and white tiles. s 1: boats; -1: lunch */
function azulejo(c,w,h,s){const B='#2464a4',L='#7fb0d8';c.fillStyle='#fdfbf2';c.fillRect(0,0,w,h);c.strokeStyle=B;c.lineWidth=10;c.strokeRect(24,24,w-48,h-48);c.lineWidth=3;c.strokeRect(38,38,w-76,h-76);for(let i=0;i<9;i++)for(const y of[24,h-24]){c.fillStyle=i%2?'#f0b83c':B;c.beginPath();c.arc(24+i*(w-48)/8,y,9,0,7);c.fill();}
  if(s>0){c.fillStyle=L;c.fillRect(44,h*.62,w-88,h*.29);c.strokeStyle=B;c.lineWidth=4;for(let k=0;k<6;k++){c.beginPath();for(let x=50;x<w-48;x+=8)c.lineTo(x,h*.66+k*25+Math.sin(x*.06+k)*5);c.stroke();}c.fillStyle=B;c.beginPath();c.moveTo(w*.24,h*.62);c.lineTo(w*.78,h*.62);c.quadraticCurveTo(w*.72,h*.72,w*.62,h*.72);c.lineTo(w*.36,h*.72);c.closePath();c.fill();c.lineWidth=6;c.beginPath();c.moveTo(w*.5,h*.62);c.lineTo(w*.5,h*.22);c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(w*.48,h*.24);c.lineTo(w*.26,h*.56);c.lineTo(w*.48,h*.56);c.fill();c.stroke();c.fillStyle='#f0b83c';c.beginPath();c.moveTo(w*.52,h*.27);c.lineTo(w*.72,h*.56);c.lineTo(w*.52,h*.56);c.fill();c.stroke();c.beginPath();c.arc(w*.76,h*.2,26,0,7);c.fill();}
  else{c.strokeStyle=B;c.lineWidth=5;c.fillStyle='#e6eef6';c.beginPath();c.ellipse(w*.5,h*.62,w*.35,h*.12,0,0,7);c.fill();c.stroke();c.beginPath();c.ellipse(w*.5,h*.62,w*.27,h*.088,0,0,7);c.stroke();c.fillStyle=L;c.beginPath();c.ellipse(w*.47,h*.61,w*.19,h*.045,-.1,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(w*.64,h*.60);c.lineTo(w*.76,h*.55);c.lineTo(w*.74,h*.65);c.closePath();c.fill();c.stroke();c.fillStyle=B;c.beginPath();c.arc(w*.34,h*.605,5,0,7);c.fill();for(const[x,y]of[[.3,.36],[.52,.30],[.70,.38]]){c.fillStyle='#f0b83c';c.beginPath();c.ellipse(w*x,h*y,34,25,.4,0,7);c.fill();c.stroke();c.fillStyle='#5d8f4a';c.beginPath();c.ellipse(w*x+22,h*y-28,20,8,-.6,0,7);c.fill();}}
  c.fillStyle=B;c.textAlign='center';c.font='italic 700 '+Math.round(h*.055)+'px Georgia, serif';c.fillText(s>0?'The sea':'And lunch',w/2,h*.88);
  c.strokeStyle='rgba(60,80,100,.42)';c.lineWidth=2;const q=w/4;for(let x=q;x<w-1;x+=q){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}for(let y=h/6;y<h-1;y+=h/6){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}}
/* the Rathaus front. w by h metres on an a by b canvas; (0,0) in the middle at the floor */
function rathausPaint(c,a,b,w,h,RY,T){const k=a/w,X=x=>(x+w/2)*k,Y=y=>b-y*k,{WX,WW,W0,W1,DW,DH,HW}=TH,q=mulberry(77),R=(x0,x1,y0,y1)=>[X(x0),Y(y1),(x1-x0)*k,(y1-y0)*k],box=(x0,x1,y0,y1,f)=>{c.fillStyle=f;c.fillRect(...R(x0,x1,y0,y1));};
  c.clearRect(0,0,a,b);c.save();c.beginPath();c.moveTo(X(-HW),Y(0));c.lineTo(X(HW),Y(0));c.lineTo(X(HW),Y(T));c.lineTo(X(0),Y(RY));c.lineTo(X(-HW),Y(T));c.closePath();c.clip();
  const G=c.createLinearGradient(0,Y(T),0,Y(0));G.addColorStop(0,'#f0d6a0');G.addColorStop(1,'#e6c184');c.fillStyle=G;c.fillRect(0,0,a,b);c.fillStyle='#f2e7cf';c.fillRect(0,0,a,Y(T));
  for(let i=0;i<900;i++){c.fillStyle=q()<.5?'rgba(255,246,220,.10)':'rgba(140,90,40,.05)';c.beginPath();c.arc(q()*a,q()*b,20+q()*70,0,7);c.fill();}
  /* below: painted stonework, and arches round the windows */
  for(let r=0;r<7;r++)for(let i=-1;i<12;i++){const x=-11+i*2+(r%2),y=.5+r*.47;c.fillStyle=['#c9b590','#d3bf9a','#c2ad88'][Math.floor(q()*3)];c.fillRect(...R(x+.02,x+1.98,y+.02,y+.45));c.strokeStyle='rgba(110,80,50,.55)';c.lineWidth=3;c.strokeRect(...R(x+.02,x+1.98,y+.02,y+.45));}
  const band=(y0,y1,f,e)=>{box(-11,11,y0,y1,f);box(-11,11,y0,y0+.05,e);box(-11,11,y1-.05,y1,e);};band(3.72,4.0,'#8a2a3a','#f0d060');for(let x=-10.8;x<11;x+=.55){c.fillStyle='#f0d060';c.beginPath();c.moveTo(X(x),Y(3.95));c.lineTo(X(x+.2),Y(3.86));c.lineTo(X(x),Y(3.77));c.lineTo(X(x-.2),Y(3.86));c.fill();}
  for(const s of[-1,1])for(const x of WX){const u=s*x;c.fillStyle='#f4ead2';c.fillRect(...R(u-1.12,u+1.12,.86,3.5));c.strokeStyle='#8a2a3a';c.lineWidth=.06*k;c.strokeRect(...R(u-1.06,u+1.06,.92,3.44));c.fillStyle='#2f5a48';for(const e of[-1,1])for(let j=0;j<9;j++){c.beginPath();c.ellipse(X(u+e*.93),Y(1.15+j*.25),.085*k,.045*k,j%2?.7:-.7,0,7);c.fill();}c.fillStyle='#c8322a';for(const e of[-1,1])for(let j=0;j<4;j++){c.beginPath();c.arc(X(u+e*.93),Y(1.28+j*.5),.05*k,0,7);c.fill();}}
  /* over the door: what it is, on a scroll held up by two marmots */
  /* above: four painted scenes between the windows */
  const frame=(x,y,rx,ry,f)=>{c.save();c.beginPath();c.ellipse(X(x),Y(y),rx*k,ry*k,0,0,7);c.clip();f(X(x),Y(y),rx*k,ry*k);c.restore();c.lineWidth=.10*k;c.strokeStyle='#8a2a3a';c.beginPath();c.ellipse(X(x),Y(y),rx*k,ry*k,0,0,7);c.stroke();c.lineWidth=.035*k;c.strokeStyle='#f0d060';c.beginPath();c.ellipse(X(x),Y(y),(rx+.08)*k,(ry+.08)*k,0,0,7);c.stroke();for(let i=0;i<22;i++){const t=i/22*6.283;c.fillStyle=i%3?'#4a7a4a':'#c8322a';c.beginPath();c.ellipse(X(x+Math.cos(t)*(rx+.2)),Y(y+Math.sin(t)*(ry+.2)),.10*k,.055*k,-t+1.2,0,7);c.fill();}};
  const hills=(x,y,rx,ry,s)=>{const g=c.createLinearGradient(0,y-ry,0,y+ry);g.addColorStop(0,s[0]);g.addColorStop(1,s[1]);c.fillStyle=g;c.fillRect(x-rx,y-ry,rx*2,ry*2);c.fillStyle='#f6fafc';c.beginPath();c.moveTo(x-rx,y+ry*.2);c.lineTo(x-rx*.5,y-ry*.6);c.lineTo(x-rx*.15,y-ry*.05);c.lineTo(x+rx*.35,y-ry*.75);c.lineTo(x+rx,y+ry*.2);c.fill();c.fillStyle='#a8c0d4';c.beginPath();c.moveTo(x-rx*.5,y-ry*.6);c.lineTo(x-rx*.15,y-ry*.05);c.lineTo(x-rx*.35,y+ry*.2);c.fill();c.beginPath();c.moveTo(x+rx*.35,y-ry*.75);c.lineTo(x+rx,y+ry*.2);c.lineTo(x+rx*.45,y+ry*.2);c.fill();c.fillStyle='#6f9a56';c.fillRect(x-rx,y+ry*.15,rx*2,ry);};
  frame(-6.5,5.35,.62,1.05,(x,y,rx,ry)=>{hills(x,y,rx,ry,['#7fb4d8','#f3d9a8']);/* a cow with flowers on */const s=rx*.9;c.fillStyle='#7a4a2a';c.beginPath();c.ellipse(x+s*.1,y+ry*.45,s*.55,s*.32,0,0,7);c.fill();for(const u of[-.25,0,.35,.5])c.fillRect(x+s*u,y+ry*.5,s*.1,s*.6);c.beginPath();c.ellipse(x-s*.5,y+ry*.28,s*.22,s*.28,.4,0,7);c.fill();c.fillStyle='#f3d8c0';c.beginPath();c.ellipse(x-s*.58,y+ry*.36,s*.13,s*.12,0,0,7);c.fill();for(let i=0;i<5;i++){c.fillStyle=['#c8322a','#f0d060','#fff'][i%3];c.beginPath();c.arc(x-s*(.68-i*.09),y+ry*(.10-.02*(i%2)),s*.075,0,7);c.fill();}});
  frame(6.5,5.35,.62,1.05,(x,y,rx,ry)=>{hills(x,y,rx,ry,['#5a86b8','#f0c8a0']);/* a red train */c.fillStyle='#5a4a3a';c.fillRect(x-rx,y+ry*.62,rx*2,ry*.06);for(const[u,w_]of[[-.95,.5],[-.40,.5],[.15,.62]]){c.fillStyle='#a02430';c.fillRect(x+rx*u,y+ry*.34,rx*w_,ry*.24);c.fillStyle='#ffe9b8';for(let i=0;i<3;i++)c.fillRect(x+rx*(u+.06+i*.14),y+ry*.38,rx*.09,ry*.08);}c.fillStyle='#fff';for(let i=0;i<4;i++){c.beginPath();c.arc(x+rx*(.6-i*.24),y+ry*(.2-i*.09),rx*(.10+i*.03),0,7);c.fill();}});
  /* the corner posts, painted to look like marble, which nobody believes */
  for(const s of[-1,1]){const u=s*10.35;box(u-.5,u+.5,.5,T-.25,'#dcc9b4');c.strokeStyle='rgba(138,42,58,.13)';c.lineWidth=5;for(let i=0;i<26;i++){c.beginPath();let x=X(u-.45+q()*.9),y=Y(.6+q()*(T-1));c.moveTo(x,y);for(let j=0;j<4;j++){x+=(q()-.5)*30;y+=20+q()*26;c.lineTo(Math.min(X(u+.5),Math.max(X(u-.5),x)),y);}c.stroke();}box(u-.58,u+.58,T-.5,T-.22,'#f0d060');box(u-.58,u+.58,.5,.72,'#f0d060');}
  /* in the gable: a sun round the clock, two stags, and the date */
  const cy=T+4.72;for(let i=0;i<24;i++){const t=i/24*6.283,l=i%2?1.75:2.25;c.fillStyle=i%2?'#e8812a':'#f0c040';c.beginPath();c.moveTo(X(Math.cos(t-.10)*1.1),Y(cy+Math.sin(t-.10)*1.1));c.lineTo(X(Math.cos(t)*l),Y(cy+Math.sin(t)*l));c.lineTo(X(Math.cos(t+.10)*1.1),Y(cy+Math.sin(t+.10)*1.1));c.fill();}
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#7a2434';c.font='italic 700 '+.40*k+'px Georgia, serif';c.fillText('Built 1612',X(0),Y(T+2.35));c.font='italic 600 '+.30*k+'px Georgia, serif';c.fillText('Painted every May',X(0),Y(T+1.92));c.font='italic 600 '+.30*k+'px Georgia, serif';c.fillText('Leaning since 1788',X(0),Y(T+1.52));
  c.restore();
  /* RATHAUS, on a banner under the balcony */
  c.fillStyle='#7a2434';c.fillRect(...R(-1.75,1.75,3.28,3.60));c.fillStyle='#ffe9b8';c.textAlign='center';c.textBaseline='middle';c.font='700 '+.27*k+'px Georgia, serif';try{c.letterSpacing='10px';}catch(_){}c.fillText('RATHAUS',X(0),Y(3.43));try{c.letterSpacing='0px';}catch(_){}
  /* the holes */
  for(const s of[-1,1])for(const x of WX)c.clearRect(...R(s*x-WW,s*x+WW,W0,W1));c.clearRect(...R(-DW,DW,-.1,DH));}

/* a spot in a hall's own space, out in the world */
const hallW=(H,x,z)=>[H.x+x*H.oz+z*H.ox,H.z-x*H.ox+z*H.oz];
function hallOutside_(H){const g=H.g,p=new HallGB(),W=new GB(),l=new HallGB(),{HW,HD,WX,WW,W0,W1}=TH,S=HALLSTY[H.k];HALLFRONT[H.k](H,g,p,W,l);
  /* the real windows' frames; seen from far off they're plain panes, as in every shop */
  p.st(0);const fw=new GB(),FC=H.k==='norvale'?0x6a4128:H.k==='tortanya'?0x6b4c30:H.k==='yunhai'?0x5a3022:0xf6f2e6;for(const s of[-1,1])for(const x of WX){const c=s*x;for(const e of[-1,1])p.bx(c+e*WW,c+e*(WW-.09),W0,W1,HD-.24,HD+.04,FC);for(const[a,b]of[[W0,W0+.09],[W1-.09,W1],[2.42,2.48]])p.bx(c-WW,c+WW,a,b,HD-.24,HD+.04,FC);p.bx(c-.03,c+.03,W0,W1,HD-.2,HD-.02,FC);if(H.k==='aldmoor')for(const y of[1.72,2.86])p.bx(c-WW,c+WW,y-.015,y+.015,HD-.18,HD-.06,FC);fw.quad([c-WW,W0,HD-.13],[c+WW,W0,HD-.13],[c+WW,W1,HD-.13],[c-WW,W1,HD-.13],0xffffff);}
  fw.quad([-TH.DW,0,HD-.2],[TH.DW,0,HD-.2],[TH.DW,TH.DH,HD-.2],[-TH.DW,TH.DH,HD-.2],0xffffff);
  const m=new THREE.Mesh(p.build(),hallMat);m.castShadow=m.receiveShadow=true;g.add(m);const wm=new THREE.MeshBasicMaterial({color:0xffd98a});winMats.push(wm);g.add(new THREE.Mesh(W.build(),wm));H.sh.farW.add(new THREE.Mesh(fw.build(),wm));if(l.k)g.add(new THREE.Mesh(l.build(),lampHeadMat));
  {const q=new THREE.Mesh(new THREE.PlaneGeometry(17,9),poolMat);q.rotation.x=-Math.PI/2;q.position.set(0,.06,HD+3.4);q.renderOrder=2;g.add(q);POOLS.add(q);}}

/* ================= where they stand ================= */
for(const k in HALL_AT){if(!LANDS[k])continue;const A=HALL_AT[k],{HW,HD,DW}=TH,rot=Math.atan2(A.ox,A.oz),g=new THREE.Group(),inner=new THREE.Group(),farW=new THREE.Group(),l=Math.hypot(A.ox,A.oz),H={k,...A,ox:A.ox/l,oz:A.oz/l,rot,g,run:.7};
  g.position.set(H.x,H.y,H.z);g.rotation.y=rot;scene.add(g);g.add(inner,farW);inner.visible=false;const[fx,fz]=hallW(H,0,HD+1.5);
  const sh=H.sh={type:'townhall',hall:H,name:H.name,loc:{name:H.town,type:'shop'},x:H.x,z:H.z,y:H.y,ox:H.ox,oz:H.oz,rx:H.oz,rz:-H.ox,hw:HW,hd:HD,g,inner,farW,fx,fz,rects:[[-HW,HW,-HD,-HD+.32],[-HW,-HW+.32,-HD,HD],[HW-.32,HW,-HD,HD],[-HW,-DW,HD-.32,HD],[DW,HW,HD-.32,HD]]};
  for(const q of sh.rects)shellSolid(sh,q);addRoof(H.x,H.z,HW,HD,rot);{const[x,z]=hallW(H,0,HD+H.porch/2);addRoof(x,z,H.pw,H.porch/2,rot);}
  for(let u=-8;u<=8;u+=8)for(let v=-5;v<=11;v+=8)plotTake(...hallW(H,u,v),7);      /* no grass coming up through the floor */
  SHELLS.push(sh);HALLS.push(H);soon({x:H.x,z:H.z,r:2600,must:260},()=>hallOutside_(H));roomLater(sh,140,()=>hallRoom(H));}
/* the floor in front of the door, and the steps down */
{const c0=courtAt;courtAt=(x,z)=>{const c=c0&&c0(x,z);if(c)return c;for(const H of HALLS){const dx=x-H.x,dz=z-H.z;if(dx*dx+dz*dz>520)continue;const u=Math.abs(dx*H.oz-dz*H.ox),v=dx*H.ox+dz*H.oz-TH.HD,o=Math.max(v-H.porch,(u-H.pw)*2.6,0);if(v<-.4||o>H.run+.1)continue;return{kind:'townhall',s:{y:H.y-.07-(H.y-H.gy)*clamp(Math.ceil(o/.34)/Math.round(H.run/.34+1),0,1)}};}return aldApron(x,z);};}
/* bikes stay outside */
{const f=holdOnFerry;holdOnFerry=(who,x,z,R)=>{if(who==='bike')for(const H of HALLS){const dx=x-H.x,dz=z-H.z;if(dx*dx+dz*dz>200)continue;const u=dx*H.oz-dz*H.ox,v=dx*H.ox+dz*H.oz;if(Math.abs(u)<TH.DW+.1&&v>TH.HD-2&&v<TH.HD+.6){const p=hallW(H,u,TH.HD+.62);return{x:p[0],z:p[1],hit:true};}}return f(who,x,z,R);};}
{const f=footing;footing=()=>P.inside&&P.inside.hall?HALLSTY[P.inside.hall.k].foot:f();}
ROOM_LOOP.townhall=['cafe-room',.4];
PLK.townhall={name:'Town halls',near:'Town hall',col:'#f4f1e6',fg:'#24406a',pri:5.6};
PLG.townhall={f:'M12 2.600l9 5.400v1.600H3V8zM4.200 18.400h15.600v2.600H4.200z',s:'M6.400 11v6M12 11v6M17.600 11v6'};
NEAR_ORDER.splice(NEAR_ORDER.indexOf('hotel'),0,'townhall');
