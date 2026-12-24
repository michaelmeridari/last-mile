/* ---------- inside the two stations: a ticket hall, the ticket office at one end and a café facing it at the other ----------
   The building is the one railway.js puts up, x 8.6 to 15 and z -2 to 22 in the station's own space (js/am/rail.js: -z up the line,
   +x away from it). This file says where its doors and windows are, for both of them, and fills the room.
   One open doorway on the yard side, and another straight across the hall from it, out to the trains, with a low gate in it and an officer at
   his desk beside it (RGATE.hall in railway.js). The rest of the platform side is glass from bench height up. Bikes never come in here.
     STHALL           sizes and openings. An opening is [middle z, half width, sill, head]
     hallPieces()   what's left of a wall once its openings are cut out: [z0,z1,y0,y1]
     hallOutside()  called by railStation: walls, frames, the door and the sign over it
     S.hall         its entry in SHELLS, so P.inside and all that goes with it work as in any shop */
const STHALL={X0:8.6,X1:15,Z0:-2,Z1:22,CX:11.8,CZ:10,CH:3.9,DZ:10.95,DW:.95,TZ:2.62,AZ:13.05,KZ:19.55,
  names:['The Branch Line Café','The Warm Mitten'],
  front:k=>{const t=k?2.35:2.8,w=k?.62:.8;return[[0,.62,.95,t],[3.95,w,.95,t],[8.6,k?.62:.7,.95,t],[10.95,.95,-.1,k?2.35:2.45],[13.95,.7,.95,t],...(k?[]:[[15.75,.8,.95,t]]),[18,w,.95,t],[20.4,.5,.95,t]];},
  back:k=>[[-.4,.5,.95,2.35],[6.15,2.95,.78,2.62],[RGATE.hall.z,RGATE.hall.hw,-.1,2.45],[15.3,.8,.95,2.4],[17.9,.8,.95,2.4]]};
function hallPieces(ops,z0,z1,y0,y1){const L=[];let z=z0;for(const[c,w,a,b]of ops){L.push([z,c-w,y0,y1]);if(a>y0)L.push([c-w,c+w,y0,a]);L.push([c-w,c+w,b,y1]);z=c+w;}L.push([z,z1,y0,y1]);return L;}
/* the glazing bars of one opening: far apart in the great window, one down the middle of the others */
const hallBars=([c,w])=>w>2?[1,2,3,4,5,6,7].map(i=>c-w+i*w/4):[c];

/* b: walls, g: joinery, l: lamps, all in the station's space */
function hallOutside(S,G,b,g,l,H,wc,trim,dark){const AL=S.k===1,{X0,X1,Z0,Z1}=STHALL,F=STHALL.front(S.k),K=STHALL.back(S.k),MAR=0x7a2434,DR=AL?0x6a4128:0x24443c;
  for(const[z0,z1,y0,y1]of hallPieces(F,Z0,Z1,-1.2,H))b.box(X1-.3,y0,z0,X1,y1,z1,wc,true);for(const[z0,z1,y0,y1]of hallPieces(K,Z0,Z1,-1.2,H))b.box(X0,y0,z0,X0+.3,y1,z1,wc,true);for(const z of[Z0,Z1-.3])b.box(X0+.3,-1.2,z,X1-.3,H,z+.3,wc,true);
  const far=S.hall.farW,pn=new GB();
  for(const[s,L]of[[1,F],[-1,K]])for(const o of L){const[c,w,y0,y1]=o,door=y0<0,B=(a,d,ya,yb,za,zb,col)=>{const p=s>0?[X1+a,X1+d]:[X0-d,X0-a];g.box(p[0],ya,za,p[1],yb,zb,col,true);};
    for(const e of[-1,1])B(-.13,.09,door?0:y0-.08,y1+.02,c+e*(w-.01)-.05,c+e*(w-.01)+.05,trim);B(-.13,.09,y1-.05,y1+.13,c-w-.1,c+w+.1,trim);
    {const p=s>0?[X1-.2,X1-.17]:[X0+.17,X0+.2];pn.box(p[0],Math.max(y0,0),c-w,p[1],y1,c+w,0xffffff,true);}
    if(door)continue;B(-.13,.16,y0-.10,y0+.03,c-w-.14,c+w+.14,trim);const big=w>2,ty=big?2.12:(y0+y1)/2;
    hallBars(o).forEach((z,i)=>{const q=big?(i%2?.055:.03):.03;B(-.12,big&&i%2?.05:0,y0,y1,z-q,z+q,trim);});B(-.12,0,ty-.028,ty+.028,c-w,c+w,trim);
    if(AL&&s>0&&w>.55)for(const e of[-1,1]){B(0,.07,y0-.05,y1+.05,c+e*(w+.38)-.26,c+e*(w+.38)+.26,MAR);B(.07,.09,(y0+y1)/2-.03,(y0+y1)/2+.03,c+e*(w+.38)-.2,c+e*(w+.38)+.2,0xf0d060);}}
  far.add(new THREE.Mesh(pn.build(),rlyPaneMat));G.add(far);
  /* the step, the two leaves hooked back against the inside, and a lamp by them */
  const dz=STHALL.DZ,dw=STHALL.DW,hd=F[3][3];g.box(X1-.3,-.2,dz-dw,X1+.02,.014,dz+dw,0x9a948a,true);
  if(AL)for(const e of[-1,1]){const z=dz+e*1.62,x=X1+.34;g.tube([x,3.24,z],[x,3.02,z],.02,.02,5,dark);g.tube([x,3.06,z],[x,2.94,z],.05,.15,8,dark);l.cbox(x,2.89,z,.14,.12,.14,0xffffff,true);}
  else for(const e of[-1,1]){const z=dz+e*1.22;g.box(X1,1.98,z-.05,X1+.16,2.04,z+.05,dark,true);l.cbox(X1+.16,1.86,z,.13,.2,.13,0xffffff,true);g.tube([X1+.16,1.97,z],[X1+.16,2.12,z],.13,.03,4,dark);g.cbox(X1+.16,1.75,z,.17,.03,.17,dark,true);}
  /* the way out to the trains: a step, and its two leaves folded back flat against the wall outside */
  {const h=RGATE.hall,D=AL?0x7a2434:0x2c5a4c;g.box(X0-.04,-.2,h.z-h.hw,X0+.3,.014,h.z+h.hw,0x9a948a,true);for(const e of[-1,1]){const a=h.z+e*(h.hw+.07),c=a+e*.72,z0=Math.min(a,c),z1=Math.max(a,c);g.box(X0-.075,.04,z0,X0-.02,2.38,z1,D,true);g.box(X0-.088,.16,z0+.09,X0-.075,.90,z1-.09,_gc.set(D).multiplyScalar(1.25).clone(),true);g.box(X0-.088,1.10,z0+.09,X0-.075,2.24,z1-.09,0x2b4452,true);g.box(X0-.10,1.0,(e>0?z1-.07:z0+.03),X0-.075,1.06,(e>0?z1-.03:z0+.07),0xc9a24a,true);}}
  /* what's in here, over the door: you can read it from the gate and from the road */
  const w=2.72,h=.46,y=AL?2.74:2.86,t=canTex(1024,173,(c,W_,H_)=>{c.fillStyle=AL?'#7a2434':'#24443c';c.fillRect(0,0,W_,H_);c.strokeStyle=AL?'#f0d060':'#f0e6cc';c.lineWidth=8;c.strokeRect(9,9,W_-18,H_-18);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';let s=112;do c.font='800 '+s+'px Rubik, sans-serif';while(c.measureText('TICKETS AND CAFÉ').width>W_-80&&--s);c.fillText('TICKETS AND CAFÉ',W_/2,H_/2+7);}),
    m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.34}));m.onBeforeRender=()=>{m.material.emissiveIntensity=.32+.5*FX.night.value;};m.position.set(X1+.142,y,dz);m.rotation.y=Math.PI/2;g.box(X1,y-h/2-.04,dz-w/2-.05,X1+.135,y+h/2+.04,dz+w/2+.05,dark,true);G.add(m);
  RW.pools.push([S,17.6,dz,7],[S,16.9,3.95,5],[S,16.9,17.4,5]);}

/* the room itself, a piece at a time */
function*hallInside(S,sh){const k=S.k,AL=k===1,g=sh.inner,b=new Room(),gl=new GB(),{X0,X1,Z0,Z1,CH,TZ,AZ,KZ,DZ,DW}=STHALL,rn=mulberry(270+k*31),I0=X0+.31,I1=X1-.31,J0=Z0+.31,J1=Z1-.31,XM=(I0+I1)/2,F=STHALL.front(k),K=STHALL.back(k);
  const L=AL?{dado:0xa9744a,rail:0x6a4128,wall:0xe9e0ca,ceil:0xb98a5c,beam:0x5f3d26,wd:0x8a5a34,dk:0x553621,cl:0x7a2434,trim:0xe9e2d0,brass:0xc9a24a}:{dado:0x3c6656,rail:0x24443c,wall:0xeadfc0,ceil:0xf1ead9,beam:0xe2d6b8,wd:0x7a4c2c,dk:0x4a2f1f,cl:0x24443c,trim:0xf0e6cc,brass:0xc9a24a},DARK=0x24282d;
  const pic=(t,w,h,x,y,z,ry,fr)=>{picMesh(g,t,w,h,x,y,z,ry);b.at(x,y,z,ry).st(7);for(const s of[-1,1]){b.box(s*(w/2+.02)-.02,-h/2-.04,-.03,s*(w/2+.02)+.02,h/2+.04,.012,fr||L.dk,true);b.box(-w/2-.04,s*(h/2+.02)-.02,-.03,w/2+.04,s*(h/2+.02)+.02,.012,fr||L.dk,true);}b.m=null;};
  /* ---- floor: tiles in the hall, boards in the office and the café; at Varnholt boards all through ---- */
  const FY=.012,flat=(x0,x1,z0,z1,c)=>b.quad([x0,FY,z1],[x1,FY,z1],[x1,FY,z0],[x0,FY,z0],c);
  if(AL){b.st(1);flat(I0,I1,J0,J1,0xa87a50);}else{b.st(1);flat(I0,I1,J0,TZ,0x8a6242);flat(I0,I1,AZ,J1,0x9a6b45);b.st(2);const T=.62;for(let i=Math.floor(I0/T);i*T<I1;i++)for(let j=Math.floor(TZ/T);j*T<AZ;j++)flat(Math.max(I0,i*T),Math.min(I1,i*T+T),Math.max(TZ,j*T),Math.min(AZ,j*T+T),i+j&1?0xa2503c:0xdccfae);b.st(7);b.box(I0,0,AZ-.05,I1,.022,AZ+.05,L.dk,true);}
  b.st(3);b.box(X1-1.75,.012,DZ-.75,X1-.45,.026,DZ+.75,0x4a3c30,true);
  /* ---- walls: panelled to the rail, plaster above, the openings lined ---- */
  const wall=(P,Q,ops,a0,a1)=>{for(const[u0,u1,y0,y1]of hallPieces(ops,a0,a1,0,CH)){if(u1-u0<.01)continue;for(const[ya,yb,st,c]of[[0,1.0,4,L.dado],[1.0,CH,5,L.wall]]){const p=Math.max(y0,ya),q=Math.min(y1,yb);if(q>p){b.st(st);b.quad(P(u0,p),P(u1,p),P(u1,q),P(u0,q),c);}}if(y0<1&&y1>1)Q(u0,u1,.97,1.04,.035,L.rail);if(y0<=0)Q(u0,u1,0,.13,.025,L.rail);}};
  const side=(s,ops)=>{const x=s>0?I1:I0,bx=(u0,u1,y0,y1,d,c)=>{b.st(7);b.box(s>0?x-d:x,y0,u0,s>0?x:x+d,y1,u1,c,true);};
    /* the platform wall is run the other way, so that its panels face into the room as well */
    if(s>0)wall((u,y)=>[x,y,u],bx,ops,J0,J1);else wall((u,y)=>[x,y,J0+J1-u],(u0,u1,...q)=>bx(J0+J1-u1,J0+J1-u0,...q),ops.map(([c,...q])=>[J0+J1-c,...q]).reverse(),J0,J1);
    for(const o of ops){const[c,w,y0,y1]=o,big=w>2,xa=s>0?X1-.33:X0+.13,xb=s>0?X1-.13:X0+.33,q=.05;b.st(7);if(y0>0)b.box(s>0?xa-.10:xa,y0-.05,c-w-.08,s>0?xb:xb+.10,y0+.01,c+w+.08,L.trim,true);for(const e of[-1,1])b.box(xa,Math.max(0,y0),c+e*w-q,xb,y1+.05,c+e*w+q,L.trim,true);b.box(xa,y1-.03,c-w-q,xb,y1+.09,c+w+q,L.trim,true);if(y0<0)continue;
      const m0=s>0?X1-.18:X0+.12,m1=s>0?X1-.12:X0+.18;hallBars(o).forEach((z,i)=>{const t=big&&i%2?.055:.03;b.box(big&&i%2?(s>0?m0-.06:m0):m0,y0,z-t,big&&i%2?(s>0?m1:m1+.06):m1,y1,z+t,L.trim,true);});const ty=big?2.12:(y0+y1)/2;b.box(m0,ty-.028,c-w,m1,ty+.028,c+w,L.trim,true);
      const gx=s>0?X1-.12:X0+.12;gl.quad([gx,y0,c+w],[gx,y0,c-w],[gx,y1,c-w],[gx,y1,c+w],0xffffff);}};
  side(1,F);side(-1,K);
  for(const[z,s]of[[J0,1],[J1,-1]])wall(s>0?(u,y)=>[u,y,z]:(u,y)=>[I0+I1-u,y,z],(u0,u1,y0,y1,d,c)=>{b.st(7);b.box(u0,y0,s>0?z:z-d,u1,y1,s>0?z+d:z,c,true);},[],I0,I1);
  yield;
  /* ---- ceiling and beams ---- */
  b.st(AL?1:4);b.quad([I0,CH,J0],[I1,CH,J0],[I1,CH,J1],[I0,CH,J1],L.ceil);b.st(7);
  if(AL){for(let z=-.6;z<21.5;z+=2.05)b.box(I0,CH-.26,z-.11,I1,CH,z+.11,L.beam,true);for(const x of[I0,I1-.16])b.box(x,CH-.30,J0,x+.16,CH-.02,J1,L.beam,true);for(let z=3.5;z<21.5;z+=4.1)for(const s of[-1,1]){if(s<0&&Math.abs(z-DZ)<1.4)continue;const x=s<0?I0:I1;b.tube([x,2.95,z],[x-s*.62,CH-.24,z],.06,.06,6,L.beam);b.box(x-.10,2.80,z-.10,x+.10,2.98,z+.10,L.beam,true);}}
  else{for(let z=.4;z<21.5;z+=3.15)b.box(I0,CH-.16,z-.09,I1,CH,z+.09,L.beam,true);for(const x of[I0,I1-.12])b.box(x,CH-.14,J0,x+.12,CH,J1,L.beam,true);for(const z of[J0,J1-.12])b.box(I0,CH-.14,z,I1,CH,z+.12,L.beam,true);}
  /* ---- the door's two leaves, open and hooked back ---- */
  for(const e of[-1,1]){const z=DZ+e*(DW+.015),x0=X1-.36,x1=x0-.90,hd=F[3][3]-.06,C=AL?0x7a2434:0x2c5a4c,z0=z-.025,z1=z+.025;b.st(7);b.box(x1,.03,z0,x0,1.02,z1,C,true);b.box(x1,1.02,z0,x1+.1,hd,z1,C,true);b.box(x0-.1,1.02,z0,x0,hd,z1,C,true);b.box(x1,hd-.12,z0,x0,hd,z1,C,true);b.box((x0+x1)/2-.02,1.02,z0,(x0+x1)/2+.02,hd,z1,C,true);b.box(x1+.12,.2,z0-.008,x0-.12,.85,z1+.008,_gc.set(C).multiplyScalar(1.22).clone(),true);b.st(9);b.box(x1+.03,1.08,z0-.04,x1+.06,1.3,z1+.04,L.brass,true);gl.quad([x1,1.02,z],[x0,1.02,z],[x0,hd,z],[x1,hd,z],0xffffff);b.solids.push([x1,x0+.1,z-.03,z+.03]);}
  yield;

  /* ================= the ticket office ================= */
  const G0=9.75,G1=13.05,WD=AL?0x8f5f38:0x6b4028,W2=AL?0x7a4c2c:0x54301e;
  /* the counter front, the glass over it with its brass, and a door for the staff */
  b.st(4);b.box(I0,0,TZ-.06,13.45,1.0,TZ+.06,AL?0x9a6a40:0x2f5548);b.st(7);b.box(I0,.0,TZ+.06,13.45,.12,TZ+.075,W2,true);for(let i=0;i<5;i++){const x=I0+.16+i*.89;b.box(x,.24,TZ+.06,x+.72,.86,TZ+.078,AL?0xa9774a:0x3c6656,true);}
  b.box(I0,1.0,TZ-.55,13.45,1.055,TZ+.36,AL?0xa9774a:0x7a4c2c,true);b.box(I0,.93,TZ+.30,13.45,1.0,TZ+.345,W2,true);
  for(const x of[I0+.04,G0,(G0+G1)/2,G1,13.41])b.box(x-.045,1.055,TZ-.05,x+.045,2.42,TZ+.05,WD,true);b.box(I0,2.36,TZ-.06,I1,2.50,TZ+.06,WD,true);b.st(4);b.box(I0,2.50,TZ-.045,I1,CH,TZ+.045,AL?0xa9744a:0xe3d6b2,true);
  for(const[a,c]of[[I0+.08,G0-.05],[G1+.05,13.37]]){b.st(4);b.box(a,1.055,TZ-.03,c,2.38,TZ+.03,AL?0xa9774a:0x2f5548,true);}
  for(const[a,c]of[[G0+.045,(G0+G1)/2-.045],[(G0+G1)/2+.045,G1-.045]]){const m=(a+c)/2;b.st(9);for(let i=1;i<9;i++){const x=lerp(a,c,i/9);b.tube([x,2.02,TZ],[x,2.36,TZ],.008,.008,5,L.brass);}b.box(a,2.0,TZ-.012,c,2.025,TZ+.012,L.brass,true);b.box(a,1.055,TZ-.012,m-.24,1.075,TZ+.012,L.brass,true);b.box(m+.24,1.055,TZ-.012,c,1.075,TZ+.012,L.brass,true);
    for(const s of[-1,1])b.box(m+s*.24-.01,1.055,TZ-.012,m+s*.24+.01,1.26,TZ+.012,L.brass,true);b.box(m-.25,1.255,TZ-.012,m+.25,1.275,TZ+.012,L.brass,true);gl.quad([a,1.27,TZ],[c,1.27,TZ],[c,2.0,TZ],[a,2.0,TZ],0xffffff);for(const[p,q]of[[a,m-.24],[m+.24,c]])gl.quad([p,1.07,TZ],[q,1.07,TZ],[q,1.27,TZ],[p,1.27,TZ],0xffffff);b.st(9);b.tube([m,1.056,TZ+.08],[m,1.062,TZ+.08],.15,.15,18,0xb09050,true);}
  b.st(7);b.box(13.50,0,TZ-.03,14.32,2.18,TZ+.03,AL?0x7a2434:0x2c5a4c,true);b.box(13.62,.22,TZ+.03,14.20,.95,TZ+.042,AL?0x8f3444:0x3c7060,true);b.box(13.62,1.12,TZ+.03,14.20,2.02,TZ+.042,AL?0x8f3444:0x3c7060,true);b.st(9);b.ball(13.58,1.05,TZ+.06,.028,L.brass);b.st(7);b.box(14.32,0,TZ-.05,I1,2.40,TZ+.05,WD,true);b.box(13.45,0,TZ-.05,13.50,2.40,TZ+.05,WD,true);b.box(13.45,2.18,TZ-.05,I1,2.40,TZ+.05,WD,true);
  b.solids.push([I0-.1,13.45,TZ-.1,TZ+.30],[13.4,I1+.1,TZ-.06,TZ+.06]);b.shade(11.2,TZ+.25,4.9,1.1,.5);
  /* behind it: racks of tickets, ledgers, a desk, the safe, a lamp and somebody's lunch */
  b.st(7);b.box(9.5,.86,J0,13.1,2.5,J0+.05,W2,true);for(let r=0;r<5;r++){b.st(7);b.box(9.5,.98+r*.29,J0+.04,13.1,1.0+r*.29,J0+.20,WD,true);b.st(0);for(let c=0;c<20;c++){const x=9.58+c*.176;b.box(x,1.0+r*.29,J0+.06,x+.13,1.2+r*.29-.02*(c*7%3),J0+.17,[0xd8b45a,0x8a3a2e,0x3f6a55,0xe6dcc0,0x3a5a7a][(r*5+c*3)%5],true);}}
  b.st(7);b.box(9.5,0,J0,13.1,.80,J0+.52,WD);b.box(9.46,.80,J0,13.14,.86,J0+.56,W2,true);for(let i=0;i<6;i++){b.box(9.56+i*.59,.12,J0+.52,10.08+i*.59,.72,J0+.535,AL?0xa9774a:0x7f5236,true);b.st(9);b.box(9.76+i*.59,.44,J0+.535,9.88+i*.59,.465,J0+.56,L.brass,true);b.st(7);}
  for(let i=0;i<9;i++){const h=.22+rn()*.08;b.st(0);b.box(12.0+i*.09,.86,J0+.24,12.08+i*.09,.86+h,J0+.46,[0x7a2434,0x24443c,0x2a3a5a,0x6a4a2a][i%4],true);}
  b.st(9);b.box(13.55,0,J0+.02,14.35,1.05,J0+.68,0x2c3a34);b.box(13.62,.08,J0+.68,14.28,.98,J0+.70,0x3a4c44,true);b.tube([13.95,.6,J0+.70],[13.95,.6,J0+.74],.09,.09,14,L.brass,true);
  b.st(9);b.tube([9.9,.86,J0+.32],[9.9,.88,J0+.32],.08,.07,12,L.brass,true);b.tube([9.9,.88,J0+.32],[9.9,1.16,J0+.32],.012,.012,6,L.brass);b.tube([9.9,1.14,J0+.32],[9.9,1.26,J0+.32],.13,.07,14,0x2f6a50,true);b.st(6);b.quadDisc(9.9,1.15,J0+.32,.11,0xffe0a0);
  b.st(9);b.box(11.0,1.055,TZ-.46,11.30,1.24,TZ-.22,DARK,true);b.tube([11.15,1.24,TZ-.34],[11.15,1.36,TZ-.34],.012,.03,8,L.brass,true);b.st(0);for(let i=0;i<4;i++)b.box(12.55,1.056+i*.012,TZ-.48,12.80,1.066+i*.012,TZ-.20,[0xf6f2e4,0xe8dcc0][i&1],true);b.st(6);b.box(11.85,CH-.07,.2,11.95,CH-.06,1.0,0xfff0d0,true);
  foodAt(g,AL?'mug':'cup-saucer',9.35,1.056,TZ-.35,.11,1);
  b.people.push(look(rn,{kind:'staff',top:AL?0x7a2434:0x24443c,leg:0x1c2230,hair:AL?0x8e8a86:0x4a3222,skin:.25,size:1,phase:1.4,x:10.55,z:TZ-.92,yaw:Math.PI,pose:3}));
  /* the words over it, and the time */
  picMesh(g,canTex(1024,150,(c,w,h)=>{c.fillStyle=AL?'#7a2434':'#24443c';c.fillRect(0,0,w,h);c.strokeStyle=AL?'#f0d060':'#d8b45a';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#ffe9b8';c.textAlign='center';c.textBaseline='middle';c.font='800 92px Rubik, sans-serif';c.fillText('TICKET OFFICE',w/2,h/2+6);}),2.7,.395,11.4,2.76,TZ+.06,0);
  {const t=canTex(256,256,c=>{c.fillStyle='#f7f3e6';c.beginPath();c.arc(128,128,126,0,7);c.fill();c.strokeStyle='#22262c';c.lineWidth=9;c.beginPath();c.arc(128,128,121,0,7);c.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6,q=i%3?94:82;c.lineWidth=i%3?6:13;c.beginPath();c.moveTo(128+Math.sin(a)*109,128-Math.cos(a)*109);c.lineTo(128+Math.sin(a)*q,128-Math.cos(a)*q);c.stroke();}}),r=.33,q=new THREE.Group(),hand=(l,w,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,l,.01),new THREE.MeshBasicMaterial({color:0x1a1c22}));m.geometry.translate(0,l*.42,0);m.position.z=z;q.add(m);return m;};
   q.add(new THREE.Mesh(new THREE.CircleGeometry(r,32),new THREE.MeshBasicMaterial({map:t,color:0xf2ecdc})));const a=hand(r*.6,r*.09,.012),c=hand(r*.88,r*.06,.02);q.position.set(11.4,3.38,TZ+.115);g.add(q);RW.clocks.push([a,c,S]);b.st(7);b.tube([11.4,3.38,TZ+.03],[11.4,3.38,TZ+.105],.39,.39,28,L.dk,true);}
  yield;

  /* ================= the hall ================= */
  const bench=(x,z,yaw,n)=>{const W=n||1.05,C=AL?0x9a6a3e:0x7f4e2e;b.at(x,0,z,yaw).st(7);for(let i=0;i<4;i++)b.box(-W,.42,-.24+i*.125,W,.47,-.135+i*.125,C,true);for(let i=0;i<4;i++)b.box(-W,.56+i*.14,.27+i*.022,W,.67+i*.14,.30+i*.022,C,true);for(const a of[-W+.08,W-.08]){b.box(a-.035,0,-.22,a+.035,.42,-.14,L.dk);b.box(a-.035,0,.26,a+.035,1.14,.34,L.dk);b.box(a-.04,.63,-.25,a+.04,.68,.32,L.dk,true);b.box(a-.03,.42,-.22,a+.03,.63,-.16,L.dk,true);}for(const a of[-W*.55,.03,W*.58])b.seat(a,0,0,.475);b.shade(0,.05,W*2+.5,1.1,.5);b.m=null;const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));b.solid(x+.06*Math.sin(yaw),z+.06*Math.cos(yaw),c*W+s*.26,s*W+c*.26);};
  bench(I0+.42,5.0,-Math.PI/2);bench(I0+.42,8.0,-Math.PI/2);bench(I1-.42,8.35,Math.PI/2,.98);
  const cx_=(x,y,z,w,h,d,rot,c)=>{b.at(x,y,z,rot).st(0);b.box(-w/2,0,-d/2,w/2,h,d/2,c,true);b.st(7);const q=_gc.set(c).multiplyScalar(.62).clone();for(const e of[-1,1]){b.box(e*w*.32-.018,-.001,-d/2-.004,e*w*.32+.018,h+.003,d/2+.004,q,true);for(const f of[-1,1])b.st(9).box(e*(w/2-.03)-.034,h-.06,f*(d/2-.03)-.034,e*(w/2-.03)+.034,h+.004,f*(d/2-.03)+.034,L.brass,true);b.st(7);}b.box(-.07,h,-.015,.07,h+.035,.015,q,true);b.m=null;};
  /* luggage: by the bench, and a porter's trolley of it */
  cx_(I0+.42,.012,6.42,.24,.42,.62,.08,0x8a5a34);cx_(I0+.40,.012,9.42,.20,.38,.55,-.1,0x3f5a78);cx_(I0+.42,.012,9.76,.17,.32,.48,.12,0x8a2a3a);
  {const x=I1-.55,z=TZ+.92;b.at(x,0,z,Math.PI/2).st(7);b.box(-.5,.30,-.34,.5,.35,.34,L.wd,true);b.st(9);for(const a of[-.36,.36])for(const e of[-1,1])b.tube([a,.14,e*.30-.02],[a,.14,e*.30+.02],.14,.14,14,DARK,true);for(const e of[-1,1])b.tube([-.50,.35,e*.30],[-.62,1.05,e*.30],.016,.016,6,L.brass);b.tube([-.62,1.05,-.30],[-.62,1.05,.30],.016,.016,6,L.brass);b.shade(0,0,1.4,1.0,.5);b.m=null;b.solid(x,z,.36,.56);cx_(x,.35,z+.06,.62,.24,.80,0,0x7a4a2c);cx_(x-.02,.592,z+.02,.50,.20,.66,.06,0x2f5548);cx_(x+.02,.795,z+.10,.40,.17,.50,-.09,0xb07f4c);b.parcel(x-.02,.97,z+.08,.3,.16,.26,.3);}
  /* the stove, on its hearth, with the pipe going up through the ceiling */
  {const x=I1-.52,z=6.05;b.st(AL?10:8);b.box(I1-1.2,.012,z-.72,I1,.05,z+.72,AL?0x8d8a86:0x7a3c2c,true);
   if(AL){/* a tiled one, as they have up there, with a warm ledge round it */
     const T=0x3f8a6e,T2=0x2f6a54;b.st(8);b.box(x-.42,.05,z-.52,I1-.04,.30,z+.52,T2,true);b.box(x-.36,.30,z-.46,I1-.04,1.30,z+.46,T,true);b.box(x-.42,1.30,z-.52,I1-.04,1.40,z+.52,T2,true);b.box(x-.26,1.40,z-.36,I1-.04,2.30,z+.36,T,true);b.box(x-.32,2.30,z-.42,I1-.04,2.40,z+.42,T2,true);b.st(9);b.box(x-.375,.48,z-.25,x-.355,1.02,z+.25,0x1a1c1e,true);for(const[a,c,d,e]of[[-.25,.25,.48,.54],[-.25,.25,.96,1.02],[-.25,-.19,.48,1.02],[.19,.25,.48,1.02]])b.box(x-.40,d,z+a,x-.37,e,z+c,L.brass,true);fireAt(g,x-.385,.55,z,-Math.PI/2,.30,.34,{glow:.7,floor:.06});b.tube([x+.1,2.4,z],[x+.1,CH,z],.10,.10,12,0x2a2c2e);
     b.st(7);b.box(x-.44,.40,z+.56,x+.2,.45,z+1.0,L.wd,true);for(const a of[x-.38,x+.14])for(const c of[z+.62,z+.94])b.tube([a,.012,c],[a,.4,c],.025,.025,6,L.dk);for(let i=0;i<9;i++){const r=.055+rn()*.02;b.tube([x-.36+(i%4)*.15,.06+Math.floor(i/4)*.12,z+.60],[x-.36+(i%4)*.15,.06+Math.floor(i/4)*.12,z+.96],r,r,8,[0x8a6a48,0x9a7a54,0x7a5a3a][i%3],true);}b.solids.push([x-.44,I1+.1,z-.54,z+1.02]);}
   else{/* a pot-bellied iron one, with a kettle on */
     const q=0x2b2d30;b.st(9);for(const[a,c]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])b.tube([x+a*1.25,.05,z+c*1.25],[x+a,.26,z+c],.025,.035,6,q);const P_=[[.24,.26],[.32,.29],[.38,.46],[.40,.62],[.36,.80],[.29,.93],[.31,.96],[.31,1.0],[.26,1.05]];for(let i=1;i<P_.length;i++)b.tube([x,P_[i-1][1],z],[x,P_[i][1],z],P_[i-1][0],P_[i][0],20,i===6||i===7?0x4a4d52:q,i===P_.length-1);
     b.box(x-.42,.44,z-.17,x-.33,.76,z+.17,q,true);b.box(x-.425,.48,z-.13,x-.415,.72,z+.13,0x140c08,true);fireAt(g,x-.43,.50,z,-Math.PI/2,.21,.20,{glow:.8,floor:.06});for(let i=-1;i<=1;i++)b.box(x-.452,.48,z+i*.065-.008,x-.444,.72,z+i*.065+.008,0x3a3d42,true);b.tube([x+.12,1.05,z],[x+.12,CH,z],.075,.075,12,q);b.tube([x+.12,CH-.06,z],[x+.12,CH,z],.13,.14,14,L.brass);b.tube([x-.10,1.05,z+.06],[x-.10,1.20,z+.06],.10,.07,14,0xb5663a,true);b.tube([x-.18,1.10,z+.06],[x-.27,1.19,z+.06],.018,.012,6,0xb5663a);
     b.tube([x-.12,.05,z+.60],[x-.12,.36,z+.60],.14,.17,14,0x3a3d42);b.st(0);for(let i=0;i<14;i++)b.ball(x-.12+(rn()-.5)*.2,.33+rn()*.07,z+.60+(rn()-.5)*.2,.05,[0x17181b,0x26282d][i&1]);b.solids.push([x-.46,I1+.1,z-.40,z+.40],[x-.28,x+.05,z+.42,z+.76]);}
   b.shade(x,z,1.9,1.9,.45);}
  /* departures, across from the door over the big window; the way to the trains */
  {const B=RW.boards[k],w=2.35,h=w*320/768,y=CH-.30-h/2;b.st(9);b.box(I0+.02,y-h/2-.05,DZ-w/2-.06,I0+.09,y+h/2+.05,DZ+w/2+.06,DARK,true);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:B.t,color:0xf2eee4}));m.position.set(I0+.10,y,DZ);m.rotation.y=Math.PI/2;g.add(m);}
  pic(canTex(768,220,(c,w,h)=>{c.fillStyle=AL?'#7a2434':'#24443c';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='left';c.font='800 66px Rubik, sans-serif';c.fillText('To the trains',196,76);c.font='600 42px Rubik, sans-serif';c.fillStyle='#ffe9b8';c.fillText(AL?'Have your ticket ready':'Have your ticket and visa ready',196,150);c.strokeStyle='#ffe9b8';c.lineWidth=20;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(150,110);c.lineTo(48,110);c.moveTo(92,64);c.lineTo(46,110);c.lineTo(92,156);c.stroke();}),1.75,.50,I0+.045,3.05,6.35,Math.PI/2);
  /* the officer at the platform door: a tall desk to one side of the way through, and a rope along the other */
  {const G=RGATE.hall,z0=G.z+G.hw+.10,x0=I0+.10,x1=I0+1.12;b.st(4);b.box(x0,0,z0,x1,.98,z0+.36,AL?0x9a6a40:0x2f5548);b.st(7);b.box(x0-.03,0,z0-.02,x1+.03,.10,z0+.38,W2,true);b.box(x0+.10,.20,z0-.015,x1-.10,.84,z0,AL?0xa9774a:0x3c6656,true);b.box(x0-.05,.98,z0-.05,x1+.05,1.035,z0+.42,AL?0xa9774a:0x7a4c2c,true);
   b.st(0);for(let i=0;i<5;i++)b.box(x0+.10+i*.004,1.036+i*.006,z0+.05,x0+.32+i*.004,1.041+i*.006,z0+.33,[0xf6f2e4,0xe8dcc0][i&1],true);b.st(9);b.tube([x1-.30,1.035,z0+.17],[x1-.30,1.07,z0+.17],.05,.045,10,DARK,true);b.tube([x1-.30,1.07,z0+.17],[x1-.30,1.17,z0+.17],.018,.026,8,L.wd,true);
   b.tube([x1-.12,1.035,z0+.24],[x1-.12,1.05,z0+.24],.07,.06,12,L.brass,true);b.tube([x1-.12,1.05,z0+.24],[x1-.12,1.30,z0+.24],.01,.01,6,L.brass);b.tube([x1-.12,1.28,z0+.24],[x1-.12,1.38,z0+.24],.11,.05,14,0x2f6a50,true);b.st(6);b.box(x1-.17,1.275,z0+.19,x1-.07,1.285,z0+.29,0xffe8bc,true);
   b.solids.push([I0-.1,x1+.06,z0-.04,AZ]);b.shade((x0+x1)/2,z0+.3,1.6,1.3,.5);
   const rz=G.z-G.hw-.08;b.st(9);for(const x of[I0+.12,I0+1.35]){b.tube([x,.012,rz],[x,.04,rz],.15,.13,16,L.brass,true);b.tube([x,.04,rz],[x,.93,rz],.022,.022,8,L.brass);b.ball(x,.96,rz,.04,L.brass);}b.st(3);for(let i=0;i<8;i++){const p=i/8,q=(i+1)/8,y=t=>.86-.62*t*(1-t);b.tube([lerp(I0+.12,I0+1.35,p),y(p),rz],[lerp(I0+.12,I0+1.35,q),y(q),rz],.024,.024,6,AL?0x7a2434:0x9c2f34);}b.solids.push([I0-.1,I0+1.42,rz-.05,rz+.05]);
   b.box(I0+.05,.013,G.z-.68,I0+1.55,.027,G.z+.68,0x4a3c30,true);
   pic(canTex(640,230,(c,w,h)=>{c.fillStyle='#f6f1e0';c.fillRect(0,0,w,h);c.strokeStyle=AL?'#7a2434':'#24443c';c.lineWidth=10;c.strokeRect(9,9,w-18,h-18);c.fillStyle='#22262c';c.textAlign='center';c.textBaseline='middle';c.font='800 62px Rubik, sans-serif';c.fillText(AL?'Tickets, please':'Tickets and visas',w/2,82);c.font='600 36px Rubik, sans-serif';c.fillText('Look up and hold up your phone',w/2,160,w-50);}),.92,.33,I0+.60,2.12,AZ-.135,Math.PI);
   const o={look:{kind:'coat',top:AL?0x243a5a:0x7a2434,leg:0x1c2230,hair:AL?0x5a3a22:0x8e8a86,skin:AL?.15:.5,size:.98,phase:3+k},x:I0+.50,y:0,z:z0+.68,home:0,yaw:0,max:1.5,pose:-1,nod:0,m:crowd(BODY.coat,pplInMat,1)};o.m.count=1;g.add(o.m);const add=()=>S.offs?S.offs.push({w:'hall',o,at:[o.x,o.y,o.z]}):setTimeout(add,200);add();}
  /* posters: fares, the line, and somewhere to go */
  const HD=(c,w,t,bg)=>{c.fillStyle=bg;c.fillRect(0,0,w,96);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';let s=54;do c.font='800 '+s+'px Rubik, sans-serif';while(c.measureText(t).width>w-40&&--s);c.fillText(t,w/2,51);},to=STNS[1-k].name,CB=AL?'#7a2434':'#24443c';
  const fares=canTex(480,660,(c,w,h)=>{c.fillStyle='#f6f1e0';c.fillRect(0,0,w,h);HD(c,w,'FARES',CB);c.fillStyle='#22262c';[['Single to '+to,'£'+FARE],['You and your bike','£'+(FARE+FARE_BIKE)],['Dogs','Free'],['Cheese','Free, if wrapped']].forEach(([a,q],i)=>{const y=160+i*74;c.textAlign='left';c.font='600 31px Rubik, sans-serif';c.fillText(a,30,y);c.textAlign='right';c.font='800 31px Rubik, sans-serif';c.fillText(q,w-30,y);c.fillRect(30,y+34,w-60,2);});c.textAlign='center';c.font='600 29px Rubik, sans-serif';['On foot, by the door over there.','Bikes ride in the van: take yours','to the gate at the end of the yard.'].forEach((t,i)=>c.fillText(t,w/2,496+i*42,w-40));});
  const line=canTex(480,660,(c,w,h)=>{c.fillStyle='#f6f1e0';c.fillRect(0,0,w,h);HD(c,w,'THE MARMOT LINE',CB);c.fillStyle='#22262c';c.lineWidth=12;c.strokeStyle='#8a2a3a';c.beginPath();c.moveTo(110,150);c.lineTo(110,560);c.stroke();[['Varnholt','Snow, cheese, more snow'],['The long tunnel','Mind your elbows'],['The viaduct','Sit by the window'],['The border','Officers aboard'],['Larch Cross','Fields and a kettle']].forEach(([a,q],i)=>{const y=150+i*102.5,e=i%4===0;c.fillStyle=e?'#8a2a3a':'#f6f1e0';c.lineWidth=7;c.beginPath();c.arc(110,y,e?20:13,0,7);c.fill();c.stroke();c.fillStyle='#22262c';c.textAlign='left';c.font=(e?'800 36':'700 31')+'px Rubik, sans-serif';c.fillText(a,158,y-13);c.font='500 24px Rubik, sans-serif';c.fillStyle='#5a5a5a';c.fillText(q,158,y+20);});c.textAlign='center';c.fillStyle=CB;c.font='700 26px Rubik, sans-serif';c.fillText('A train every five minutes or so',w/2,626);});
  const away=canTex(480,660,(c,w,h)=>{if(!AL){alps(c,w,h,mulberry(12),{rows:3,y:.55});}else{const q=mulberry(6),s=c.createLinearGradient(0,0,0,h);s.addColorStop(0,'#7fb4d2');s.addColorStop(.5,'#f3e2ba');c.fillStyle=s;c.fillRect(0,0,w,h);c.fillStyle='#ffe9a0';c.beginPath();c.arc(340,190,46,0,7);c.fill();['#8fa86a','#7d9a56','#c9b35a','#5f8a46'].forEach((f,i)=>{c.fillStyle=f;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=16)c.lineTo(x,300+i*74+Math.sin(x*.011+i*2)*26);c.lineTo(w,h);c.fill();});for(let i=0;i<34;i++){const x=q()*w,y=410+q()*160;c.fillStyle='#fff';c.beginPath();c.ellipse(x,y,9,6,0,0,7);c.fill();c.fillStyle='#222';c.fillRect(x+7,y-4,5,5);}}
    c.fillStyle=AL?'rgba(36,68,60,.92)':'rgba(122,36,52,.92)';c.fillRect(0,h-150,w,150);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='italic 900 62px Rubik, sans-serif';c.fillText(AL?'ALDMOOR':'NORVALE',w/2,h-98);c.font='600 30px Rubik, sans-serif';c.fillText(AL?'You can feel your fingers there':'Bring a jumper. Bring two',w/2,h-42,w-30);});
  pic(fares,.60,.825,I0+.435,1.72,TZ+.045,0);pic(line,.80,1.10,I1-.62,1.92,AZ-.135,Math.PI);pic(away,.62,.85,I1-.02,2.12,7.32-.05,-Math.PI/2);
  /* the archway through to the café */
  b.st(5);for(const[a,c]of[[I0,I0+1.22],[I1-1.22,I1]]){for(const[y0,y1,st,cc]of[[0,1.0,4,L.dado],[1.0,CH,5,L.wall]]){b.st(st);b.box(a,y0,AZ-.11,c,y1,AZ+.11,cc,true);}b.st(7);b.box(a,.97,AZ-.135,c,1.04,AZ+.135,L.rail,true);b.box(a,0,AZ-.13,c,.13,AZ+.13,L.rail,true);b.solids.push([a-.05,c,AZ-.12,AZ+.12]);}
  for(const x of[I0+1.22,I1-1.22]){b.st(7);b.box(x-.07,0,AZ-.15,x+.07,2.75,AZ+.15,AL?L.beam:L.trim,true);}b.st(5);b.box(I0+1.2,2.75,AZ-.11,I1-1.2,CH,AZ+.11,L.wall,true);b.st(7);b.box(I0+1.1,2.70,AZ-.16,I1-1.1,2.86,AZ+.16,AL?L.beam:L.trim,true);
  for(const s of[-1,1]){const x=XM+s*(XM-I0-1.22);b.tube([x,2.2,AZ],[x-s*.5,2.72,AZ],.05,.05,6,AL?L.beam:L.trim);}
  const cafeS=canTex(1024,190,(c,w,h)=>{c.fillStyle=AL?'#7a5230':'#5a2f22';c.fillRect(0,0,w,h);c.strokeStyle='#e8c878';c.lineWidth=6;c.strokeRect(9,9,w-18,h-18);c.fillStyle='#ffe9b8';c.textAlign='center';c.textBaseline='middle';let s=104;do c.font='italic 900 '+s+'px Rubik, sans-serif';while(c.measureText(STHALL.names[k]).width>w-90&&--s);c.fillText(STHALL.names[k],w/2,h/2+6);});
  pic(cafeS,2.75,.51,XM,3.28,AZ-.125,Math.PI);
  yield;

  /* ================= the café ================= */
  const C0=I0,C1=13.35,KC=AL?0x9a6a40:0x7a3328,KP=AL?0xa9774a:0x8f4234;
  b.st(4);b.box(C0,0,KZ-.30,C1,1.0,KZ+.30,KC);b.st(7);for(let i=0;i<5;i++)b.box(C0+.12+i*.87,.2,KZ-.318,C0+.82+i*.87,.86,KZ-.30,KP,true);b.box(C0,0,KZ-.32,C1,.12,KZ-.30,L.dk,true);b.box(C0,1.0,KZ-.38,C1+.05,1.055,KZ+.36,AL?0x7c5030:0x4a2f1f,true);b.st(9);b.tube([C0,.26,KZ-.42],[C1,.26,KZ-.42],.018,.018,8,L.brass);for(const x of[C0+.3,11.1,C1-.2])b.tube([x,.26,KZ-.42],[x,.26,KZ-.30],.012,.012,6,L.brass);
  /* the flap at the end, down */
  b.st(7);b.box(C1+.05,.98,KZ-.30,I1,1.02,KZ+.28,AL?0x8a5a34:0x5a3a26,true);b.box(C1+.12,.1,KZ-.03,I1,.92,KZ+.02,KP,true);b.solids.push([C0-.1,I1+.1,KZ-.36,KZ+.36]);b.shade((C0+I1)/2,KZ-.2,6.2,1.5,.55);
  /* the back: cupboards, cups, tins, and what there is today */
  b.st(4);b.box(C0,0,J1-.46,I1,.88,J1,AL?0x8f5f38:0x3c6656);b.st(7);b.box(C0,.88,J1-.50,I1,.93,J1,L.wd,true);b.st(8);b.quad([I1,.93,J1-.012],[C0,.93,J1-.012],[C0,1.50,J1-.012],[I1,1.50,J1-.012],AL?0xe6dcc6:0xe4e2d6);for(const y of[1.55,2.0]){b.st(7);for(const[a,c]of[[C0+.05,10.15],[12.95,I1-.05]]){b.box(a,y,J1-.24,c,y+.035,J1,L.wd,true);for(let x=a+.1;x<c-.06;x+=.145+rn()*.05){const q=rn(),z=J1-.13;if(q<.55){b.st(0);b.tube([x,y+.035,z],[x,y+.12,z],.034,.044,10,_p(rn,AL?[0xf0ece2,0x8a2436,0xe3b02c]:[0xf0ece2,0x3f7686,0xc4523e]));}else{b.st(0);const h=.16+rn()*.07;b.tube([x,y+.035,z],[x,y+h,z],.05,.05,10,_p(rn,[0x8a5a34,0x3f6a55,0xc9a24a,0x7a2434]));b.tube([x,y+h,z],[x,y+h+.025,z],.052,.05,10,DARK,true);}}b.st(7);}}
  pic(boardTexC(['HOT','Flat white  £4','Pot of tea  £3','Bacon roll  £6']),1.14,1.0,10.88,2.30,J1-.03,Math.PI);pic(boardTexC(AL?['TODAY','Cake  £3','It has cheese in','They all do']:['TODAY','Cake  £3','Lemon, or','the other one']),1.14,1.0,12.20,2.30,J1-.03,Math.PI);
  /* on the counter: the urn, the till, cakes under glass and on stands */
  {const u=C0+.50,T=1.055;b.st(9);b.tube([u,T,KZ],[u,T+.05,KZ],.20,.18,22,0x8a6a34);b.tube([u,T+.05,KZ],[u,T+.52,KZ],.17,.17,24,AL?0xb86f42:0xc9ced2);for(const y of[.12,.46])b.tube([u,T+y,KZ],[u,T+y+.02,KZ],.176,.176,24,L.brass);b.tube([u,T+.52,KZ],[u,T+.60,KZ],.17,.07,24,AL?0xb86f42:0xc9ced2,true);b.ball(u,T+.63,KZ,.032,DARK);b.tube([u,T+.16,KZ-.17],[u,T+.16,KZ-.27],.018,.018,8,L.brass);b.tube([u,T+.17,KZ-.26],[u,T+.10,KZ-.26],.016,.012,8,L.brass,true);b.tube([u,T+.18,KZ-.23],[u,T+.23,KZ-.23],.01,.02,6,DARK,true);b.box(u-.13,T,KZ-.36,u+.13,T+.012,KZ-.20,0x8a8f94,true);
   b.st(0);for(let i=0;i<8;i++){const x=u+.36+(i%4)*.105,z=KZ+.08+Math.floor(i/4)*.12;b.tube([x,T,z],[x,T+.085,z],.034,.044,12,AL?(i&1?0x8a2436:0xf0ece2):0xf0ece2);b.tube([x,T+.012,z],[x,T+.014,z],.034,.034,12,0xd8d2c4,true);}
   const c0=10.55,c1=12.15;b.st(9);b.box(c0,T,KZ-.26,c1,T+.04,KZ+.24,DARK,true);b.box(c0,T+.255,KZ-.24,c1,T+.265,KZ+.24,0xc8d2d4,true);b.box(c0,T+.50,KZ-.18,c1,T+.52,KZ+.24,DARK,true);for(const x of[c0+.01,c1-.01]){b.tube([x,T,KZ-.25],[x,T+.51,KZ-.17],.011,.011,6,L.brass);b.tube([x,T,KZ+.23],[x,T+.51,KZ+.23],.011,.011,6,L.brass);}b.st(6);b.box(c0+.05,T+.492,KZ-.12,c1-.05,T+.499,KZ-.06,0xffe8bc,true);gl.quad([c1,T+.04,KZ-.25],[c0,T+.04,KZ-.25],[c0,T+.50,KZ-.175],[c1,T+.50,KZ-.175],0xffffff);
   foodAt(g,'cake',c0+.30,T+.04,KZ,.30);foodAt(g,'pie',c0+.72,T+.04,KZ,.29);foodAt(g,AL?'loaf-baguette':'waffle',c0+1.22,T+.04,KZ,.28,.3);for(let i=0;i<4;i++){foodAt(g,'muffin',c0+.16+i*.13,T+.265,KZ+(i&1)*.10,.115);foodAt(g,i&1?'croissant':'cookie-chocolate',c0+.80+i*.18,T+.265,KZ+.02+(i&1)*.08,.14,i);}
   b.st(9);b.tube([12.52,T,KZ],[12.52,T+.012,KZ],.09,.08,16,L.trim,true);b.tube([12.52,T+.01,KZ],[12.52,T+.13,KZ],.014,.014,8,L.trim);b.tube([12.52,T+.13,KZ],[12.52,T+.142,KZ],.17,.17,24,L.trim,true);foodAt(g,AL?'donut-sprinkles':'cupcake',12.46,T+.142,KZ-.05,.12);foodAt(g,AL?'donut-chocolate':'cupcake',12.59,T+.142,KZ+.03,.12,1);foodAt(g,AL?'donut':'cupcake',12.48,T+.142,KZ+.08,.12,2);
   b.at(13.02,T,KZ+.04,Math.PI).st(9);b.box(-.19,0,-.15,.19,.12,.15,AL?0x6a4128:0x3a2a20);b.quad([-.19,.12,.15],[.19,.12,.15],[.19,.22,-.05],[-.19,.22,-.05],0xb08a4a);for(let q=0;q<12;q++)b.cbox(-.12+(q%4)*.08,.135+Math.floor(q/4)*.032,.115-Math.floor(q/4)*.062,.05,.018,.03,0xf0ece2);b.box(-.16,.18,-.13,.16,.40,-.04,AL?0x6a4128:0x3a2a20,true);b.st(6);b.box(-.12,.26,-.041,.12,.36,-.036,0x8ad0a0);b.box(-.12,.26,-.134,.12,.36,-.129,0x8ad0a0);b.m=null;}
  b.people.push(look(rn,{kind:'staff',top:AL?0xe6dcc6:0xf0ece2,leg:AL?0x7a2434:0x24443c,hair:AL?0xb98d4f:0x1b1512,skin:AL?.2:.6,size:.98,phase:4.2,x:11.35,z:KZ+.82,yaw:0,pose:3}));
  yield;
  /* tables under the windows, two to a table */
  const TB=[[I0+.80,15.3],[I0+.80,17.45],[I1-.80,14.95],[I1-.80,17.2]];
  TB.forEach(([x,z],i)=>{b.roundTable(x,z,.42,L.wd);b.st(3);b.tube([x,.771,z],[x,.775,z],.33,.33,24,AL?0x8a2436:0xe9e2d0,true);b.tube([x,.775,z],[x,.777,z],.25,.25,24,AL?0xe9e2d0:0x9c4a36,true);for(const e of[-1,1])b.chair(x,z+e*.72,e>0?0:Math.PI,L.dk);b.st(0);b.tube([x+.02,.777,z],[x+.02,.89,z],.03,.022,8,AL?0xf0ece2:0x8fb0b8);for(let q=0;q<4;q++)b.ball(x+.02+Math.cos(q*1.7)*.028,.93+(q%2)*.03,z+Math.sin(q*1.7)*.028,.022,AL?[0xf6f2ea,0xe6dcc0][q&1]:[0xe05a7a,0xf0c23a][q&1]);foodAt(g,i&1?'mug':'cup-saucer',x+(x<XM?.18:-.18),.777,z+.16,.12,i*1.7);if(i!==2)foodAt(g,['cookie-chocolate','muffin','','croissant'][i],x+(x<XM?.12:-.14),.777,z-.17,.13,i);});
  b.people.push(look(rn,{kind:'coat',top:AL?0x3a5a45:0xb96a34,x:TB[0][0],y:-.01,z:TB[0][1]-.68,yaw:Math.PI,pose:10}),look(rn,{kind:'casual',x:TB[3][0],y:-.01,z:TB[3][1]+.68,yaw:0,pose:11}),look(rn,{kind:AL?'hood':'coat',x:I0+.42,z:4.44,yaw:-Math.PI/2,pose:10}));
  for(const[x,z]of TB)b.pendant(x,z,2.12,AL?0x8a2436:0x2f5a4a);for(const x of[10.1,11.6,12.9])b.pendant(x,KZ-.1,2.42,AL?0x8a2436:0x2f5a4a);
  /* bigger lamps down the hall */
  for(const z of[5.2,9.1]){b.st(9);b.tube([XM,CH,z],[XM,3.02,z],.012,.012,5,DARK);if(AL){for(let i=0;i<18;i++){const a=i/18*6.2832,c=(i+1)/18*6.2832;b.tube([XM+Math.cos(a)*.42,3.0,z+Math.sin(a)*.42],[XM+Math.cos(c)*.42,3.0,z+Math.sin(c)*.42],.028,.028,5,L.beam);}for(let i=0;i<6;i++){const a=i/6*6.2832,x=XM+Math.cos(a)*.42,w=z+Math.sin(a)*.42;b.tube([XM,3.42,z],[x,3.02,w],.008,.008,4,DARK);b.st(0);b.tube([x,3.02,w],[x,3.12,w],.022,.022,7,0xf4ecd8);b.st(6);b.ball(x,3.155,w,.026,0xffd88a,.042);b.st(9);}}else{b.tube([XM,3.02,z],[XM,2.96,z],.05,.09,12,L.brass);b.st(6);b.ball(XM,2.84,z,.155,0xffeac0);}}
  /* ---- each to its own ---- */
  if(AL){picMesh(g,canTex(220,260,(c,w,h)=>{c.fillStyle='#e9e0ca';c.fillRect(0,0,w,h);norvCrest(c,w/2,h/2,200);}),.62,.73,I1-.012,2.55,12.35,-Math.PI/2);
    b.st(7);for(const s of[-1,1]){const P=t=>[I1-.045+s*.012,lerp(1.25,3.0,t),16.65+s*lerp(.30,-.24,t)],w=(a,c,h,q)=>{const A=P(a),C=P(c),x=I1-.06+s*.012;b.quad([x,A[1],A[2]-h],[x,A[1],A[2]+h],[x,C[1],C[2]+h*q],[x,C[1],C[2]-h*q],0xc8322a);};b.tube(P(0),P(1),.03,.03,4,0xf0d060);w(0,.92,.05,1);w(.92,1,.05,.2);{const c=P(.45);b.box(c[0]-.06,c[1]-.13,c[2]-.045,c[0],c[1]+.13,c[2]+.045,DARK,true);}b.tube([I0+.06,2.72,13.75+s*.02],[I0+.06,2.9,13.75+s*.2],.012,.01,5,0xe8dcc0);}
    b.st(9);for(let i=0;i<4;i++){const z=AZ+.16,x=I0+.28+i*.24;b.tube([x,2.45,z],[x,2.36,z],.006,.006,4,L.dk);b.tube([x,2.36,z],[x,2.20-i*.015,z],.035,.075+i*.008,12,L.brass);}pic(landscapeTex(1),.86,.64,I1-.62,1.95,AZ+.135,0);
    b.st(3);b.box(XM-.95,.013,13.7,XM+.95,.018,17.9,0x7a2434,true);b.box(XM-.80,.018,13.9,XM+.80,.020,17.7,0xe6dcc6,true);b.box(XM-.68,.020,14.05,XM+.68,.022,17.55,0x8a3040,true);
    /* sledges and a spruce in a tub */
    b.st(7);b.at(I1-.10,0,12.52,0);for(const s of[-1,1]){b.tube([-.02,.05,s*.16],[-.02,1.15,s*.16],.018,.018,6,L.wd);b.tube([-.02,1.15,s*.16],[-.16,1.28,s*.16],.018,.014,6,L.wd);}for(let i=0;i<5;i++)b.box(-.05,.25+i*.18,-.18,-.02,.30+i*.18,.18,0xa9774a,true);b.m=null;
    for(let i=0;i<3;i++)foodAt(g,'bread',14.0+i*.2,.94,J1-.26,.17,i);}
  else{pic(landscapeTex(0),.86,.64,I0+.62,1.95,AZ+.135,0);pic(landscapeTex(2),.86,.64,I1-.62,1.95,AZ+.135,0);
    b.plant(I1-.42,12.42,.95,rn);
    /* bunting, red and cream, round the café */
    for(const x of[I0+.06,I1-.06])for(let i=0;i<22;i++){const z=AZ+.35+i*.29,y=2.78-.10*Math.sin((i%7)/7*3.1416);b.st(3);b.quad([x,y,z+.12],[x,y,z-.12],[x,y-.20,z],[x,y-.20,z],i&1?0x9c4a36:0xf0e6cc);}
    b.st(3);b.box(XM-.85,.013,13.9,XM+.85,.018,17.7,0x7a3328,true);b.box(XM-.73,.018,14.05,XM+.73,.020,17.55,0xd8c8a0,true);b.box(XM-.63,.020,14.17,XM+.63,.022,17.43,0x84392c,true);}
  /* a coat stand by the arch */
  {const x=I1-.30,z=13.55;b.at(x,0,z,0).st(7);b.tube([0,0,0],[0,1.8,0],.03,.025,7,L.dk);for(let i=0;i<4;i++){const a=i*1.57+.4;b.tube([0,.12,0],[Math.cos(a)*.22,.02,Math.sin(a)*.22],.02,.02,5,L.dk);b.tube([0,1.68,0],[Math.cos(a)*.15,1.8,Math.sin(a)*.15],.014,.012,5,L.dk);}b.st(3);b.tube([-.10,1.66,.02],[-.11,.95,.02],.07,.14,9,AL?0x3a5a78:0x7a2e2b);b.m=null;b.solid(x,z,.12,.12);}
  yield;
  /* ---- all of it in one mesh, lit by its lamps and by whatever comes in from outside ---- */
  const mat=homeMat({ch:CH,amb:AL?0x73685a:0x767061,lamp:0xffdcaa,lamps:[[11.6,2.7,.3,.75],[11.2,2.6,3.5,.62],[XM,2.85,5.6,.72],[XM,2.85,9.6,.80],[13.2,.9,6.05,.42],[9.9,2.0,16.3,.62],[13.7,2.0,16.0,.62],[10.4,2.3,KZ-.3,.55],[12.5,2.3,KZ-.3,.55],[11.6,2.8,20.9,.55]],
    win:[[9.0,1.7,4.8,1.15],[9.0,1.7,7.8,1.15],[9.0,1.7,10.8,1.15],[9.0,1.7,16.6,.8],[14.6,1.8,8.6,.6],[14.6,1.4,10.95,.9],[14.6,1.8,14.4,.75],[14.6,1.8,18,.6]]});
  g.add(new THREE.Mesh(b.build(),mat));{const m=new THREE.Mesh(gl.build(),paneMat);m.renderOrder=3;g.add(m);}
  {const p=[],uv=[],idx=[];b.sh.forEach(([x,z,w,d],i)=>{const y=.027+i*.0003,x0=Math.max(I0,x-w/2),x1=Math.min(I1,x+w/2),z0=z-d/2,z1=z+d/2,u0=(x0-x+w/2)/w,u1=(x1-x+w/2)/w,q=i*4;p.push(x0,y,z1,x1,y,z1,x1,y,z0,x0,y,z0);uv.push(u0,0,u1,0,u1,1,u0,1);idx.push(q,q+1,q+2,q,q+2,q+3);});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(idx);const m=new THREE.Mesh(G,roomShade);m.renderOrder=1;g.add(m);}
  standing(b.people,g,true);
  return b.solids.map(([x0,x1,z0,z1])=>[x0-STHALL.CX,x1-STHALL.CX,z0-STHALL.CZ,z1-STHALL.CZ]);}

/* ---- both of them, in the list of places you can walk into ---- */
for(const S of STNS)if(S.tx!==undefined){const{X0,X1,Z0,Z1,CX,CZ,DZ,DW}=STHALL,[x,z]=stW(S,CX,CZ),[fx,fz]=stW(S,16.4,DZ),hw=(X1-X0)/2,hd=(Z1-Z0)/2,g=new THREE.Group(),inner=new THREE.Group(),farW=new THREE.Group();
  g.position.set(S.x,S.y,S.z);g.rotation.y=S.rot;scene.add(g);g.add(inner);inner.visible=false;
  /* its axes are the station's own, so ox,oz (which way is +z) isn't the way the door faces */
  const sh=S.hall={type:'stnhall',stn:S,name:S.name+' Station: tickets and café',loc:{name:S.name,type:'station'},x,z,y:S.y,rx:-S.tz,rz:S.tx,ox:-S.tx,oz:-S.tz,hw,hd,g,inner,farW,fx,fz,
    rects:[[-hw,hw,-hd,-hd+.3],[-hw,hw,hd-.3,hd],[-hw,-hw+.3,-hd,RGATE.hall.z-RGATE.hall.hw-CZ],[-hw,-hw+.3,RGATE.hall.z+RGATE.hall.hw-CZ,hd],[hw-.3,hw,-hd,DZ-DW-CZ],[hw-.3,hw,DZ+DW-CZ,hd]]};
  for(const q of sh.rects)shellSolid(sh,q);addRoof(x,z,hw,hd,S.rot);SHELLS.push(sh);
  const c=document.createElement('canvas');c.width=768;c.height=320;const t=new THREE.CanvasTexture(c);t.anisotropy=8;RW.boards[S.k]={c,t,s:''};
  roomLater(sh,140,()=>hallInside(S,sh));}

/* ---- using it ---- */
function hallSpot(){const H=P.foot&&!CINE.sit&&P.inside&&P.inside.stn;if(!H)return null;const[x,z]=stL(H,FT.x,FT.z);return z<STHALL.TZ+1.55&&z>STHALL.TZ?{w:'tickets',S:H}:z>STHALL.KZ-1.7&&z<STHALL.KZ?{w:'cafe',S:H}:null;}
{const f=roomSpot;roomSpot=()=>P.inside&&P.inside.stn?null:f();}
{const f=borderPrompt;borderPrompt=()=>{const q=started&&hallSpot();return q?q.w==='cafe'?'E: Order at the counter':'E: Buy a ticket':f();};}
{const f=borderUse;borderUse=()=>{const q=started&&!boardOpen&&hallSpot();if(!q)return f();if(q.w==='cafe')cafeMenu(STHALL.names[q.S.k]);else ticketMenu(q.S);return true;};}
/* tiles in the hall at Larch Cross, boards everywhere else */
{const f=footing;footing=()=>{const H=P.inside&&P.inside.stn;if(!H)return f();const z=stL(H,FT.x,FT.z)[1];return!H.k&&z<STHALL.AZ?['step-pave',.34]:['step-wood',.45];};}
/* bikes stay outside */
{const f=holdOnFerry;holdOnFerry=(who,x,z,R)=>{if(who==='bike'&&!trainOn('bike'))for(const S of STNS){if(!S.hall||Math.abs(x-S.x)>40||Math.abs(z-S.z)>40)continue;const[a,b]=stL(S,x,z);if(a>12&&a<15.6&&Math.abs(b-STHALL.DZ)<STHALL.DW+.1){const p=stW(S,15.62,b);return{x:p[0],z:p[1],hit:true};}}return f(who,x,z,R);};}
ROOM_LOOP.stnhall=['cafe-room',.55];
