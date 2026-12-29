/* ---------- the safari bus: into the Kiroto Reserve and out again ----------
   It works the way Odalo's truck does (js/ttsafari.js): vehicle 'z' in DMRD (js/dmcarry.js), eight seats, and all that's remembered or sent is the moment
   it left, TRB.t0 on the shared clock. The drive itself is the same every time, so TRPLAN is worked out once: where the bus is at every quarter second,
   where it waits, and what the four gates do. The animals (js/ttreslife.js) go by the same clock, so everybody aboard sees the same lion get up.
     TRPLAN.s      metres along, every quarter second.  .at / .off: when it gets to each stop, and when it leaves.  .end: how long it all takes
     trBusS(u)     how far along it is u seconds in.  trWhen(s)  when it gets to a spot */
const TRB={t0:null,u:0,x:0,z:0,y:0,yaw:0,pitch:0,roll:0,v:0,berth:null,g:null,spin:0,paid:null,just:0,home:false,said:-1,pause:null,last:0,pools:null};
const TRFARE=25,TRPLAN={s:null,at:{},off:{},end:0,gates:null,say:[]};
/* the base of each seat: x right, z back. Four rows of two, each a bit higher than the one in front */
const TRSEAT=[];for(let r=0;r<4;r++)for(const e of[-1,1])TRSEAT.push([e*.78,1.0+r*.10,-1.75+r*1.22]);
const trBusS=u=>{const L=TRPLAN.s,i=clamp(u*4,0,L.length-1.001),k=Math.floor(i);return lerp(L[k],L[k+1],i-k);},trWhen=s=>{const L=TRPLAN.s;let lo=0,hi=L.length-1;while(lo<hi){const m=(lo+hi)>>1;if(L[m]<s)lo=m+1;else hi=m;}return lo/4;};

/* ================= the bus ================= */
function trBusGeo(){const p=new GB(),T=0x1f8a86,N=0x2b3f8c,Y=0xd9a033,K=0xf0e6d0,M=0x2a2a28,Wd=0x8a6640,Fl=0x7a6a52,W=1.22,F=-4.35,B=4.4,top=2.95;
  p.box(-.75,.55,F+.2,.75,.80,B-.1,M,true);p.box(-W+.06,.86,F,W-.06,1.0,B-.06,Fl,true);
  /* sides: teal to the windows, cream under them, and a band that does what the pots at the station do. Cut away over the wheels */
  for(const e of[-1,1]){const s=(z0,z1,y0,y1,c,o)=>{const a=e*(W-(o?.02:.05)),b=e*(W+(o||0));p.box(Math.min(a,b),y0,z0,Math.max(a,b),y1,z1,c,true);};const door=e<0;
    for(const[z0,z1]of[[F,-3.55],[-2.25,2.25],[3.55,B]])s(z0,z1,.50,1.0,T);for(const z of[-2.9,2.9])s(z-.65,z+.65,.84,1.0,T);if(door){s(F,-3.95,1.0,1.72,T);s(-3.0,B,1.0,1.72,T);}else s(F,B,1.0,1.72,T);s(door?-3.0:F,B,1.56,1.70,K,.015);
    for(let k=0;k<26;k++){const z=lerp(door?-2.95:F+.05,B-.05,k/26),q=(B-.05-(door?-2.95:F+.05))/26,X=e*(W+.018),c=k%2?Y:N,a=[X,k%2?1.36:1.50,z],b=[X,k%2?1.36:1.50,z+q],d=[X,k%2?1.50:1.36,z+q/2];(e>0)===(k%2===0)?p.tri(a,b,d,c):p.tri(b,a,d,c);}
    if(door)s(F,-3.95,1.33,1.355,K,.02);s(door?-3.0:F,B,1.33,1.355,K,.02);
    /* a wing over each wheel */for(const z of[-2.9,2.9])for(let k=0;k<7;k++){const a=k/7*Math.PI,b=(k+1)/7*Math.PI,q=(t,x)=>[x,.50+Math.sin(t)*.58,z-Math.cos(t)*.62],A=q(a,e*.80),b1=q(b,e*.80),C=q(b,e*(W+.09)),E=q(a,e*(W+.09));if(e>0){p.quad(A,b1,C,E,N);p.quad(E,C,b1,A,M);}else{p.quad(E,C,b1,A,N);p.quad(A,b1,C,E,M);}}
    /* window posts, thin: it's the whole point of the thing */for(const z of door?[-3.95,-3.0,-1.13,.09,1.31,2.53,B-.04]:[-2.55,-1.13,.09,1.31,2.53,B-.04])p.box(e*W-.035,1.7,z-.028,e*W+.035,top,z+.028,K,true);p.box(e*W-.05,top,F,e*W+.05,3.10,B,T,true);p.box(e*W-.03,1.70,door?-3.0:F,e*W+.03,1.745,B,Wd,true);}
  /* the front, rounded off a bit, and a windscreen you could put a sofa through */
  const nose=(y0,y1,c)=>{const L=[[-W,F],[-W+.16,F-.22],[W-.16,F-.22],[W,F]];for(let i=1;i<4;i++){const a=L[i-1],b=L[i];p.quad([b[0],y0,b[1]],[a[0],y0,a[1]],[a[0],y1,a[1]],[b[0],y1,b[1]],c);p.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],c);}p.quad([-W,y1,F],[-W+.16,y1,F-.22],[W-.16,y1,F-.22],[W,y1,F],c);};
  nose(.50,1.28,T);nose(1.28,1.42,K);nose(top,3.10,T);for(const x of[-W+.02,W-.02])p.tube([x,1.4,F],[x,top,F],.035,.035,6,K);for(const x of[-W+.16,0,W-.16])p.tube([x,1.4,F-.21],[x,top,F-.21],.025,.025,6,K);
  for(let k=0;k<6;k++)p.box(-.52,.72+k*.085,F-.25,.52,.765+k*.085,F-.215,k%2?K:M,true);p.box(-W-.02,.36,F-.38,W+.02,.52,F-.25,M,true);p.tube([-1.05,.62,F-.36],[1.05,.62,F-.36],.04,.04,7,M,true);for(const x of[-.8,.8]){p.tube([x,1.0,F-.20],[x,1.0,F-.33],.15,.16,16,K);p.tube([x,1.0,F-.325],[x,1.0,F-.335],.135,.135,16,0xfff2cc,true);p.tube([x,.36,F-.33],[x,.95,F-.33],.03,.03,6,M);}
  /* the back */p.box(-W,.50,B-.05,W,1.72,B,T,true);p.box(-W,1.56,B,W,1.70,B+.015,K,true);p.box(-W,top,B-.06,W,3.10,B,T,true);for(const x of[-W+.03,0,W-.03])p.box(x-.03,1.7,B-.05,x+.03,top,B,K,true);p.tube([.45,1.05,B],[.45,1.05,B+.2],.42,.42,18,0x1c1c1c,true);p.tube([.45,1.05,B+.2],[.45,1.05,B+.22],.2,.2,12,Y,true);for(const e of[-1,1])p.box(e*1.02-.07,.80,B,e*1.02+.07,1.0,B+.04,0xb02a1a,true);
  for(const x of[-.85,-.45])p.tube([x,.6,B+.05],[x,3.2,B+.05],.02,.02,6,M);for(let k=0;k<8;k++)p.tube([-.85,.75+k*.31,B+.05],[-.45,.75+k*.31,B+.05],.016,.016,5,M);
  /* the roof: solid at the edges, and a long raised piece down the middle with nothing under its sides but air */
  const ro=(x0,x1,z0,z1)=>p.box(x0,3.06,z0,x1,3.12,z1,K,true);ro(-W,-.86,F,B);ro(.86,W,F,B);ro(-.86,.86,F,-2.5);ro(-.86,.86,3.05,B);for(const x of[-.86,.86])for(const z of[-2.5,-1.11,.28,1.67,3.05])p.tube([x,3.08,z],[x,3.50,z],.022,.022,6,M);
  for(let i=0;i<8;i++){const q=u=>[u*1.04,3.50+.13*(1-u*u)],a=q(i/4-1),b=q((i+1)/4-1),z0=-2.75,z1=3.3,c=i%2?0xd8c594:0xc9b27a;p.quad([a[0],a[1],z1],[b[0],b[1],z1],[b[0],b[1],z0],[a[0],a[1],z0],c);p.quad([a[0],a[1]-.02,z0],[b[0],b[1]-.02,z0],[b[0],b[1]-.02,z1],[a[0],a[1]-.02,z1],K);}for(const z of[-2.75,3.3])p.tube([-1.02,3.50,z],[1.02,3.50,z],.025,.025,6,M);
  /* boxed in over the wheels, indoors */for(const e of[-1,1])for(const z of[-2.9,2.9])p.box(Math.min(e*.76,e*1.17),1.0,z-.52,Math.max(e*.76,e*1.17),z>0?1.30:1.10,z+.52,Fl,true);
  /* the floor in steps, and the seats, each with a rail to hold when something looks in */
  for(let r=1;r<4;r++)p.box(-W+.05,1.0,-2.36+r*1.22,W-.05,1.0+r*.10,B-.06,Fl,true);
  const seat=(x,y,z,dr)=>{const w=dr?.28:.32;p.box(x-w,y+.18,z-.2,x+w,y+.36,z+.24,Wd,true);for(const u of[-w+.06,w-.06])p.box(x+u-.03,y,z-.12,x+u+.03,y+.2,z+.14,M,true);for(let k=0;k<5;k++){const X=x-w+(k+.5)*w*.4,c=dr?0x5a3a26:k%2?0x7a4a2c:0x8c5832;p.tube([X,y+.40,z-.24],[X,y+.40,z+.22],w*.21,w*.21,8,c,true);p.tube([X,y+.47,z+.25],[X,y+.98,z+.30],w*.21,w*.20,8,c,true);}if(!dr){p.tube([x-w,y+1.03,z+.32],[x+w,y+1.03,z+.32],.020,.020,6,Y);for(const u of[-w,w])p.tube([x+u,y+.3,z+.30],[x+u,y+1.03,z+.32],.016,.016,5,M);}};
  for(const[x,y,z]of TRSEAT)seat(x,y,z+.05);seat(.55,1.0,-3.33,true);
  /* up front: a dash with a fern on it, the wheel, a rail behind the driver, the step, and the door folded back */
  p.box(-W+.1,1.0,F+.02,W-.1,1.38,F+.34,Wd,true);p.box(.25,1.38,F+.06,.85,1.50,F+.32,M,true);p.tube([1.0,1.38,F+.16],[1.0,1.54,F+.16],.07,.09,10,0xb9583a,true);for(let k=0;k<9;k++){const a=k*.7;p.tube([1.0,1.52,F+.16],[1.0+Math.sin(a)*.13,1.70+.03*(k%3),F+.18+Math.cos(a)*.12],.012,.004,4,0x5a7a3a);}
  p.tube([.55,1.45,F+.30],[.55,1.74,-3.78],.022,.022,6,M);for(let k=0;k<16;k++){const q=t=>[.55+Math.cos(t)*.23,1.77+Math.sin(t)*.13,-3.76-Math.sin(t)*-.17],a=k/16*6.2832;p.tube(q(a),q(a+.3927),.017,.017,5,M);}
  p.tube([.12,2.0,-2.75],[1.15,2.0,-2.75],.02,.02,6,Y);for(const x of[.12,1.15])p.tube([x,1.0,-2.75],[x,2.0,-2.75],.02,.02,6,M);p.box(-W-.12,.42,-3.9,-W+.2,.48,-3.05,M,true);p.box(-W+.02,.62,-3.9,-W+.35,.68,-3.05,Fl,true);for(const z of[-3.90,-3.82])p.box(-W-.02,1.02,z,-W+.26,1.62,z+.04,T,true);for(const x of[-W+.0,-W+.24])p.tube([x,1.6,-3.84],[x,2.92,-3.84],.02,.02,6,T);p.tube([-W,2.9,-3.84],[-W+.24,2.9,-3.84],.02,.02,6,T);
  return p.build();}
/* a wheel you can look at from either side */
const trWheelG=()=>{const p=new GB();for(const e of[-1,1]){p.tube([-e*.15,0,0],[e*.15,0,0],.50,.50,22,0x1e1d1b,true);p.tube([e*.15,0,0],[e*.17,0,0],.30,.28,16,0xf0e6d0,true);p.tube([e*.17,0,0],[e*.20,0,0],.09,.07,8,0x2b3f8c,true);for(let k=0;k<6;k++){const a=k*1.0472;p.tube([e*.165,Math.cos(a)*.19,Math.sin(a)*.19],[e*.182,Math.cos(a)*.19,Math.sin(a)*.19],.026,.026,6,0x2a2a28,true);}}return p.build();};
/* glass, in one piece: [the way it faces, four corners] */
function trGlassGeo(){const p=new GB(),W=1.215,q=(a,b,c,d)=>p.quad(a,b,c,d,0xffffff);const y0=1.745,y1=2.95,F=-4.35;for(const e of[-1,1]){const z0=e<0?-3.0:F;q([e*W,y0,z0],[e*W,y0,4.36],[e*W,y1,4.36],[e*W,y1,z0]);}q([-1.06,1.42,F-.215],[1.06,1.42,F-.215],[1.06,y1,F-.215],[-1.06,y1,F-.215]);q([-1.2,y0,4.37],[1.2,y0,4.37],[1.2,y1,4.37],[-1.2,y1,4.37]);return p.build();}
function trBusUp(){const S=TRB,g=S.g=new THREE.Group(),b=new THREE.Mesh(trBusGeo(),furnMat);b.castShadow=GFX.q>=2;b.receiveShadow=true;g.add(b);const wg=trWheelG();g.wh=[[-1.0,-2.9],[1.0,-2.9],[-1.0,2.9],[1.0,2.9]].map(([x,z])=>{const m=new THREE.Mesh(wg,furnMat);m.position.set(x,.50,z);m.castShadow=GFX.q>=2;g.add(m);return m;});
  const gl=new THREE.Mesh(trGlassGeo(),new THREE.MeshPhongMaterial({color:0xdfeef0,transparent:true,opacity:.09,specular:0xffffff,shininess:90,depthWrite:false,side:THREE.DoubleSide}));gl.renderOrder=6;g.add(gl);
  /* its name, down both sides and over the windscreen */{const t=canTex(1024,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#f0e6d0';c.textAlign='center';c.textBaseline='middle';c.font='800 74px Rubik, sans-serif';c.fillText('KIROTO RESERVE',w/2,h/2);}),e=new THREE.BufferGeometry(),V=[],U=[],I=[];const put=(a,b,c,d)=>{const n=V.length/3;V.push(...a,...b,...c,...d);U.push(0,0,1,0,1,1,0,1);I.push(n,n+1,n+2,n,n+2,n+3);};put([-1.245,1.02,-1.6],[-1.245,1.02,1.2],[-1.245,1.33,1.2],[-1.245,1.33,-1.6]);put([1.245,1.02,1.4],[1.245,1.02,-1.4],[1.245,1.33,-1.4],[1.245,1.33,1.4]);put([.62,2.95,-4.585],[-.62,2.95,-4.585],[-.62,3.10,-4.585],[.62,3.10,-4.585]);
    e.setAttribute('position',new THREE.Float32BufferAttribute(V,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));e.setIndex(I);e.computeVertexNormals();g.add(new THREE.Mesh(e,new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.22,transparent:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})));}
  /* what the giraffe leaves on the window: breath, and a nose. It's cleaned off at the station */{const t=canTex(128,128,(c)=>{c.clearRect(0,0,128,128);const r=c.createRadialGradient(64,64,6,64,64,60);r.addColorStop(0,'rgba(240,244,240,.42)');r.addColorStop(.6,'rgba(240,244,240,.20)');r.addColorStop(1,'rgba(240,244,240,0)');c.fillStyle=r;c.fillRect(0,0,128,128);c.fillStyle='rgba(70,62,50,.26)';for(const e of[-1,1]){c.beginPath();c.ellipse(64+e*17,66,7,12,e*.35,0,7);c.fill();}c.strokeStyle='rgba(120,112,90,.25)';c.lineWidth=9;c.beginPath();c.moveTo(48,96);c.quadraticCurveTo(66,108,96,92);c.stroke();});
    const m=S.smear=new THREE.Mesh(new THREE.PlaneGeometry(.36,.36),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,color:0xffffff}));m.position.set(1.232,2.34,TRSEAT[3][2]-.42);m.rotation.y=Math.PI/2;m.renderOrder=7;m.visible=false;g.add(m);}
  /* after dark: two lamps in the ceiling, and light on the ground in front */{const m=S.lamps=new THREE.Mesh(new THREE.BoxGeometry(.5,.03,.12),new THREE.MeshBasicMaterial({color:0xffd9a0}));m.position.set(0,3.045,-2.6);g.add(m);const q=S.beam=new THREE.Mesh(poolG,poolMat);q.scale.set(.42,1,.72);q.position.set(0,.1,-12.5);q.renderOrder=2;q.visible=false;g.add(q);const i=S.glow=new THREE.Mesh(poolG,poolMat);i.scale.set(.13,1,.40);i.position.set(0,1.12,-.6);i.renderOrder=2;i.visible=false;g.add(i);}
  g.rotation.order='YXZ';scene.add(g);S.dr=crowd(BODY.casual,pplMat,1);S.dr.count=1;S.who=look(mulberry(58),{kind:'casual',her:1,top:0x1f8a86,leg:0x4a4030,hair:0x14100e,skin:.78,size:1.0,phase:2,va:{x:3,y:1,z:1,w:1.0,s:1.0}});scene.add(S.dr);}

/* ================= the drive ================= */
function trPlanUp(){const V=TRESV,P=V.P,L=V.len,Q=TRPLAN,G=TTRES.gate,O=TTRES.out,I=TTRES.x,nr=(x,z,a,b)=>trkNear(x,z,a,b);
  const sAo=nr(O,G[0],0,L/2),sAi=nr(I,G[0],0,L/2),sBi=nr(I,G[1],L/2),sBo=nr(O,G[1],L/2);Q.mark={sAo,sAi,sBi,sBo};
  /* where it waits, and for how long */const st=[{k:'gate1',s:sAo-8.5,w:6},{k:'lock1',s:(sAo+sAi)/2,w:11.5},{k:'giraffe',s:nr(-4945,-5571),w:18},{k:'water',s:nr(-4722,-5541),w:22},{k:'lion',s:nr(-4852,-5272),w:21},{k:'ostrich',s:nr(-4860,-5090),w:11},{k:'gate2',s:sBi-8.5,w:6},{k:'lock2',s:(sBi+sBo)/2,w:11.5},{k:'home',s:L,w:0}];
  /* and where it dawdles: [from, to, m/s] */const sG=st[2].s,sW=st[3].s,sL=st[4].s,sO=st[5].s,slow=[[0,26,4],[L-40,L,4],[sAo-24,sAi+10,3.4],[sAi+62,sAi+108,5.4],[sG-24,sG+22,5],[sW-30,sW+34,4.8],[sL-20,sL,4],[sL,sL+23,1.4],[sO-16,sO+16,4.5],[sBi-88,sBi-52,5.4],[sBi-24,sBo+10,3.4]];Q.slow=slow;
  const vm=P.map(p=>{let v=p.s<sAo||p.s>sBo?12.5:9.6;v=Math.min(v,Math.sqrt(3.6/Math.max(p.k,.004)));for(const[a,b,q]of slow)if(p.s>=a&&p.s<=b)v=Math.min(v,q);return v;});for(let i=vm.length-2;i>=0;i--)vm[i]=Math.min(vm[i],Math.sqrt(vm[i+1]**2+2*1.5*(P[i+1].s-P[i].s)));
  const o=Q.s=[],dt=.25;let s=0,v=0,u=0,n=0,wait=0;while(u<1200){o.push(s);const q=st[n];if(wait>0){wait-=dt;if(wait<=0){Q.off[q.k]=u+dt;n++;}}else{const i=trIdx(s),m=Math.min(vm[i],vm[i+1]??9,Math.sqrt(2*1.4*Math.max(0,q.s-s))+.05);v=Math.max(.12,Math.min(m,v+1.5*dt));s+=v*dt;if(q.s-s<.05){s=q.s;v=0;Q.at[q.k]=u+dt;if(q.k==='home'){o.push(s);u+=dt;break;}wait=q.w;}}u+=dt;}
  Q.end=u;Q.st=st;
  /* the gates: each opens, and shuts behind the bus before the next one so much as stirs. [begins to open, begins to shut] */
  Q.gates=[[Q.at.gate1+1,Q.at.lock1+.8],[Q.at.lock1+7,trWhen(sAi+9)],[Q.at.gate2+1,Q.at.lock2+.8],[Q.at.lock2+7,trWhen(sBo+9)]];
  /* what Sefa says, and when. A few of some, by which trip it is */
  const A=Q.at,D=Q.off,W=trWhen;Q.say=[[2.5,['Morning, all. Or whatever it is. I\'m Sefa. Odalo\'s my brother. He got the truck. I got the roof.','I\'m Sefa. You\'ve met my brother Odalo. I\'m the one who passed the test.','Sefa. Sit anywhere, look at everything, open nothing.']],
    [26,['It\'s the same animals as outside, near enough. These ones just have less patience.','The fence isn\'t to keep them in. They could leave. They\'ve read the reviews.']],
    [A.gate1+1.2,['First gate. The keeper writes your name in the book. Don\'t ask which column.']],
    [A.lock1+1.4,['That one shuts, then this one opens. Never both. We did both once.','Shut behind, then open in front. It\'s the whole of my training, that.']],
    [D.lock1+3,['Right. Hands in, windows shut. That\'s not a rule, it\'s advice. The rule\'s shorter.']],
    [W(sAi+70),['And that\'s a zebra crossing. Eleven years I\'ve been doing that one.','Zebra crossing. I\'ll wait while you enjoy it.']],
    [W(sG-46),['Something tall coming up. Don\'t wave food at it. Don\'t wave anything at it.']],
    [A.giraffe+8,['She\'s only looking. She does that at every window. We think she\'s choosing a sofa.','Say hello. She can\'t hear you, but she can see you\'ve made the effort.','That\'s the glass I cleaned this morning. Thank you, Margaret.']],
    [D.giraffe+5,['That\'ll be there till I get a cloth to it. Giraffe\'s nose. Doesn\'t come off with water.']],
    [A.water+1.5,['The Bath. Elephants this end, hippos in the deep, and those logs aren\'t logs.','This is the Bath. Have a look at the logs. Now count their eyes.']],
    [A.water+13,['He\'s four months old and he\'s never been told no. Watch. There. That was no.','That\'s his mother. The bus and I are the same size to her: small.']],
    [D.water+7,['I\'ve asked for a horn. They said it\'d only start a conversation.','If you see something moving in the long grass, so did it.']],
    [A.lion-6,['Ah.','Here we go. It\'s his road, in fairness. We only put the gravel on it.']],
    [A.lion+5,['He knows we\'re here. He\'s deciding how much he minds.','We don\'t hoot. Someone hooted. There\'s a plaque.']],
    [A.lion+14.5,['There. That\'s him doing us a favour. He\'ll want it back.','And up. No hurry. None at all. I\'m on the clock, he isn\'t.']],
    [D.lion+6,['Keep an eye on the lady on the right. She likes to see us off.','Right-hand side, down a bit. She walks every bus out. It\'s not affection.']],
    [W(sL+95),['Ostrich, on the left. It thinks this is a race. Nobody\'s ever told it who won.']],
    [A.ostrich+3.5,['It\'s seen another ostrich in the glass. It doesn\'t like the look of it.','It does this for a while. They\'ve got an eye bigger than their brain, and you can tell.']],
    [W(sBi-84),['Warthogs. Tails up, straight across, no signal. I\'ve reported it.']],
    [A.lock2+1.4,['Same again backwards. Have a look under your seat. If it looks back, tell me now.','Shut, then open. If anyone\'s got on since the lions, now\'s the time to say.']],
    [D.lock2+9,['And we\'ve the same number as we went in with. I\'ll put that in the book. They like it when I can put that in.']],
    [Q.end-9,['That\'s us. Mind the step. If you left anything in there, it was a present.']]];}

function trPark(){const S=TRB,p=TRESV.P[0],e=trAt(0);S.t0=null;S.u=0;S.x=p.x;S.z=p.z;S.y=e[1];S.yaw=Math.atan2(-p.tx,-p.tz);S.pitch=S.roll=S.v=0;S.pause=null;}
function trDepart(t0){const S=TRB;if(S.t0===t0)return;S.t0=t0;S.said=-1;S.last=0;}
const trOnMe=()=>{const o=dmrdMine();return o&&o.k==='z'?o:null;};
function trGo(){if(!TRPLAN.end||!TWH.full){toast('Sefa','"One minute. Still counting the last lot."');return;}if(P.cash<TRFARE){toast('The bus is £'+TRFARE,'Sefa looks at your shoes, and then, kindly, out of the window');return;}trDepart(Math.ceil(twT())+2);}
/* everybody pays their own, once a trip, wherever they got on */
function trPay(){const S=TRB;if(!trOnMe()||S.t0===null||S.paid===S.t0)return;S.paid=S.t0;P.cash-=TRFARE;ledger('The bus at Kiroto Reserve',-TRFARE);}
soon({land:'tortanya',x:-5200,z:-5300,r:2600,must:290},function*(){while(!TRESV.ready)yield;trBusUp();yield;trPlanUp();trPark();yield;
  /* where you wait for it: a bench under a bit of thatch, and the board */const st=TTSITES.station,X=st.x+44.5,Z=st.z+13,b=new GB();for(const[x,z]of[[-1,-2.2],[1,-2.2],[-1,2.2],[1,2.2]]){b.tube([x,-.6,z],[x,2.5,z],.09,.08,8,0x6b4c30,true);for(let k=0;k<3;k++)b.tube([x,.9+k*.36,z],[x,1.1+k*.36,z],.098,.096,8,TTPAINT[k]);addCirc(X+x,Z+z,.12,st.y-1,st.y+3);}
  for(let k=0;k<5;k++){const y=2.42+k*.17,a=1.65-k*.33,c=a-.33,l=2.9-k*.28,m=l-.28;for(const e of[-1,1]){const A=[e*a,y,-l],B=[e*a,y,l],C=[e*c,y+.17,m],D=[e*c,y+.17,-m];e<0?b.quad(A,B,C,D,k%2?0xc0a05a:0xb29048):b.quad(B,A,D,C,k%2?0xc0a05a:0xb29048);e<0?b.quad(D,C,B,A,0x8a7040):b.quad(C,D,A,B,0x8a7040);const E=[-a,y,e*l],F=[a,y,e*l],G=[c,y+.17,e*m],H=[-c,y+.17,e*m];e>0?b.quad(E,F,G,H,0xb29048):b.quad(F,E,H,G,0xb29048);}}
  b.box(-.62,.42,-1.7,-.18,.50,1.7,0x8a6640,true);for(const z of[-1.4,1.4])b.box(-.58,0,z-.06,-.22,.42,z+.06,0x6b4c30,true);b.box(-.66,.62,-1.7,-.60,.98,1.7,0x1f8a86,true);addRect(X-.4,Z,.24,1.7,0,st.y-1,st.y+2);for(const z of[-1.05,0,1.05])SEATS.push({open:true,x:X-.36,z:Z+z,y:st.y+.03,yaw:-Math.PI/2});
  const m=new THREE.Mesh(b.build(),furnMat);m.castShadow=GFX.q>=2;m.position.set(X,st.y,Z);ttStat(m,X,Z,700);addRoof(X,Z,1.6,2.9,0);
  ttSign(X-1.7,Z+5.0,-Math.PI/2,ttBoard([['SAFARI BUS','',.75],['Into the reserve. £'+TRFARE+', about eight minutes','',.36],['Leaves when somebody says so','',.36],['Lost property: ask, but don\'t get your hopes up','',.29]],2.7,1.5),2.7,1.5,1.0);TRB.ready=true;});

function trTalk(live){const S=TRB,Q=TRPLAN;if(!live||!trOnMe()||S.t0===null||CINE.sit)return;let i=-1;for(let k=0;k<Q.say.length;k++)if(S.u>=Q.say[k][0])i=k;if(i<0||i===S.said)return;const late=S.u-Q.say[i][0]>6;S.said=i;if(late)return;const L=Q.say[i][1],s=L[Math.floor(S.t0/3)%L.length];toast('Sefa','"'+s+'"');HINT.t=clamp(s.length*.07,3,7);S.last=S.u;}
function trBusTick(dt,live){const S=TRB,Q=TRPLAN;if(!S.g||!Q.end)return;const t=twT();
  /* a mate aboard may know when it left when we don't */for(const q of dmrdMates('z'))if(q.v.t0!=null&&S.t0===null&&!S.just)trDepart(q.v.t0);if(S.just&&(S.just-=dt)<0)S.just=0;
  if(S.t0!==null){const u=S.u=t-S.t0;if(u>Q.end+1.5||u<-30){S.just=6;trPark();}else{const s=S.s=trBusS(u),e=trAt(s),f=trAt(s+2.9),r=trAt(s-2.9);S.x=e[0];S.z=e[2];S.y=(f[1]+r[1])/2;S.roll=(f[3]+r[3])/2;S.pitch=Math.atan((f[1]-r[1])/Math.max(1,Math.hypot(f[0]-r[0],f[2]-r[2])));if(s>2.9&&s<TRESV.len-2.9)S.yaw=Math.atan2(-(f[0]-r[0]),-(f[2]-r[2]));else{const p=TRESV.P[s>50?TRESV.P.length-1:0];S.yaw=Math.atan2(-p.tx,-p.tz);}S.v=u<0?0:(trBusS(u+.25)-trBusS(u))*4;S.pause=null;for(const k in Q.off)if(u>=Q.at[k]&&u<Q.off[k])S.pause=k;}}
  const T=FX.time.value,on=S.t0!==null,d=Math.hypot(bodyX()-S.x,bodyZ()-S.z),near=d<1100;if(S.g.visible!==near)S.g.visible=near;
  /* the gates go with the bus. Nobody aboard, and they're all shut */const g=[0,0,0,0];if(on)Q.gates.forEach(([a,b],i)=>{g[i]=smooth(0,3.6,S.u-a)*(1-smooth(0,3.6,S.u-b));});trGates(g);
  S.dr.visible=near&&d<320;if(!near)return;const q=clamp(S.v/8,0,1);
  S.g.position.set(S.x,S.y+.016*Math.sin(S.x*.8+S.z*.7)*q+(on?.0018*Math.sin(T*43):0),S.z);S.g.rotation.set(S.pitch+.006*Math.sin(S.z*.43)*q,S.yaw,S.roll+.010*Math.sin(S.x*.29+S.z*.25)*q);S.spin-=S.v*dt/.5;for(const w of S.g.wh)w.rotation.x=S.spin;
  const n=FX.night.value;S.beam.visible=on&&n>.25;if(S.beam.visible){/* it lies along the road ahead, which isn't as flat as the bus is */const a=trAt((S.s||0)+6)[1],b=trAt((S.s||0)+19)[1],k=Math.tan(S.pitch);S.beam.rotation.x=Math.atan((b-a)/13-k);S.beam.position.y=(a+b)/2-S.y-k*12.5+.12;}S.glow.visible=n>.25;S.lamps.material.color.setRGB(lerp(.62,1,n),lerp(.58,.85,n),lerp(.50,.62,n));S.smear.visible=on&&S.u>Q.at.giraffe+7.2;if(S.smear.visible)S.smear.material.color.setScalar(lerp(1,.3,n));S.g.updateMatrixWorld();
  if(S.dr.visible){/* Sefa, on the driver's seat, trip or no trip */_dvV.set(.55,1.0,-3.30).applyMatrix4(S.g.matrixWorld);putPerson(S.dr,0,S.who,_dvV.x,_dvV.y,_dvV.z,S.yaw,0,10.3);S.dr.instanceMatrix.needsUpdate=true;S.dr.geometry.attributes.iMisc.needsUpdate=true;}
  if(on&&d<160)dmrdHum('resbus',SFX['truck-engine']?'truck-engine':'engine-low',S.x,S.y+1,S.z,.24+.20*q,.70+.42*q);trTalk(live);trPay();
  /* you can't walk through it, and it doesn't run you over: it nudges you aside */if(!DMR.on&&live){const O=P.foot?FT:P.pos,dx=O.x-S.x,dz=O.z-S.z,c=Math.cos(S.yaw),s=Math.sin(S.yaw),a=dx*c-dz*s,b=dx*s+dz*c,R=P.foot?.35:.6;if(Math.abs(a)<1.3+R&&Math.abs(b)<4.65+R&&Math.abs((P.foot?FT.y:P.pos.y)-S.y)<2.5){const pa=1.3+R-Math.abs(a),pb=4.65+R-Math.abs(b);let A=a,B=b;if(pa<pb)A=Math.sign(a||1)*(1.3+R);else B=Math.sign(b||1)*(4.65+R);O.x=S.x+A*c+B*s;O.z=S.z-A*s+B*c;if(!P.foot)P.v*=.5;}}}
DMRD.kinds.z={n:8,eye:[0,1.18,-.04],ahead:()=>false,near:()=>!!TRB.g&&bodyX()<-3500&&bodyX()>-6900&&bodyZ()>-6900&&bodyZ()<-3700,
  seat(i,o){const q=TRSEAT[i];o.q.copy(TRB.g.quaternion);o.p.set(q[0],q[1],q[2]).applyQuaternion(o.q).add(TRB.g.position);return o;},
  pose(c){courierSit(c);},
  drive(o,dt,live){/* both sat down in the same seat at once: whoever came second budges up */if(o.t>.4&&dmrdMates('z').some(q=>q.v.i===o.seat&&skFirst(q.m.s)))for(let i=0;i<8;i++)if(!dmrdTaken('z',i)){o.seat=i;break;}
    if(live&&TRB.t0===null&&!TRB.just&&keys['w']&&o.t>1){keys['w']=false;trGo();}
    /* had enough: off at the station, and nowhere else */o.hold=live&&TRB.t0!==null&&TRB.u>8&&TRB.u<TRPLAN.end-10&&keys['e']?(o.hold||0)+dt:0;if(o.hold>1.1){o.hold=0;keys['e']=false;blackout(()=>{if(!trOnMe())return;const S=TTSITES.station;dmrdLeave();DMRD.land=null;FT.x=S.x+42;FT.z=S.z+6;FT.y=S.y;FT.yaw=-Math.PI/2;toast('Back at the station','The keeper ran you home. Sefa has given your seat to somebody\'s hat');});}},
  say(o){const S=TRB;if(S.t0===null)return S.just?'E: Get off':(P.cash>=TRFARE?'W: Off we go, £'+TRFARE:'It\'s £'+TRFARE+' each')+'  ·  E: Get off';if(o.hold>.15)return'Keep holding: back to the station';if(S.u<9)return'Look round as you like. Right mouse: closer';if(o.no&&S.u-o.no<4)return'Not here. Hold E: Back to the station';return S.last&&S.u-S.last<7?'':o.age<34?'Hold E: Back to the station':'';},
  use(o){const S=TRB;if(S.t0===null){const c=Math.cos(S.yaw),s=Math.sin(S.yaw),a=-2.3,b=-2.6;dmrdOff(S.x+a*c+b*s,S.z-a*s+b*c,S.yaw+Math.PI/2,S.y+.5);return true;}o.no=S.u;return true;},
  out(){return TRB.t0===null?'-':c3(((TRB.t0%753570)+753570)%753570);},
  heard(s){if(s.length<3)return{t0:null};const v=d3(s,0),n=twT(),t0=v+Math.round((n-v)/753570)*753570;return Math.abs(n-t0)<900?{t0}:{t0:null};},
  tick(dt,live){trBusTick(dt,live);},shut(){const S=TRB;if(S.g&&S.g.visible){S.g.visible=false;S.dr.visible=false;}}};
DMRD.near.push(()=>{const S=TRB;if(!S.ready||S.t0!==null||Math.abs(FT.x-S.x)>8||Math.abs(FT.z-S.z)>8)return null;const dx=FT.x-S.x,dz=FT.z-S.z,c=Math.cos(S.yaw),s=Math.sin(S.yaw),a=dx*c-dz*s,b=dx*s+dz*c;if(Math.abs(a)>3.4||Math.abs(b)>5.8)return null;
  /* the door's at the front on the left, but nobody's going to make you walk round: the seat nearest to where you stand, on your side */let q=-1,bd=1e9;for(let i=0;i<8;i++){if(dmrdTaken('z',i))continue;const d=Math.abs(TRSEAT[i][0]-clamp(a,-1,1))*1.4+Math.abs(TRSEAT[i][2]-b);if(d<bd){bd=d;q=i;}}return q<0?['The bus is full. Another trip in eight minutes',null]:['E: Get on the bus',()=>dmrdOn('z',q)];});
/* dry inside, even with the roof up on its props */{const f=underRoof;underRoof=(x,z)=>{const S=TRB,dx=x-S.x,dz=z-S.z;if(S.g&&S.g.visible&&dx*dx+dz*dz<26){const c=Math.cos(S.yaw),s=Math.sin(S.yaw);if(Math.abs(dx*c-dz*s)<1.3&&Math.abs(dx*s+dz*c)<4.7)return true;}return f(x,z);};}
