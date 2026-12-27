/* ================= boats of your own, and how far out you can take them =================
   Nino sells two: a launch like his (it joins his in DMBO.B, js/dmboat.js, places 2 to 5) and the yacht, the Dolce Far Tardi, with decks you can walk about on
   while somebody steers, or while she steers herself. Both stay where you leave them, and Nino will fetch either.
     YOWN          what you've bought, and where it is: {boat:{x,z,yaw,home}, yacht:{...}}, kept in lm-boats
     yaSlot()      which of four you are, by your room, so two riders' boats never get mixed up. Yours are DMBO.B[2+slot] and YAC[slot]
     YA            you, walking about on a yacht: on (which, or -1), lx,lz where on her deck, lv 0 the deck or 1 the roof, st on the steps between
     yaStep        what's in the way of walking there. Everything's in her own metres: x to starboard, z towards the stern, the deck 1.30 up
     DMRD.kinds.y  sitting down on one: seven places each, the first at the wheel. DMRD.more.d is a mate walking about, DMRD.more.o where their boats are
     seaTick       the edge of the sea. East is Yunhai's: their coast guard sees you coming and turns you round, and nobody gets hurt. Everywhere else There's a warning, another, weather or a fin, and then the hospital (faint.js: 'storm' and 'shark') */
const YAPRICE={boat:1800,yacht:95000},YANAME='Dolce Far Tardi',YOWN={boat:null,yacht:null,t:0};
try{const o=JSON.parse(localStorage.getItem('lm-boats')||'null');for(const k of['boat','yacht']){const q=o&&o[k];if(q&&typeof q==='object')YOWN[k]=q.home||![q.x,q.z,q.yaw].every(Number.isFinite)||q.x<DMBT.x0||q.x>DMB.x1||q.z<-7440||q.z>DMBT.z1?{home:true}:{x:q.x,z:q.z,yaw:q.yaw,home:false};}}catch(_){}
const yaKeep=()=>{try{localStorage.setItem('lm-boats',JSON.stringify({boat:YOWN.boat,yacht:YOWN.yacht}));}catch(_){}},yaSlot=()=>clamp((P.room||1)-1,0,3);
/* the yacht's berths (bow out to sea, stern by the jetty) and where else she can tie up: x, z, yaw, and where you step off */
const YAB=[[38932.75,-7312.8,Math.PI,38927.6,-7319,'Portamare'],[38867.25,-7312.8,Math.PI,38872.4,-7319,'Portamare'],[38941,-7290,Math.PI,38927.6,-7319,'Portamare'],[38859,-7290,Math.PI,38872.4,-7319,'Portamare']],
  YAT=[[41593.8,1612.0,Math.PI/2,41600.1,1616.4,'Isola Rosetta'],[41600.8,-4991.8,Math.PI/2,41607,-4996.4,'Cala Serena']];
const YAC=[0,1,2,3].map(i=>({i,alive:false,x:1e7,z:0,yaw:0,v:0,vx:0,vz:0,st:0,roll:0,pit:0,y:0,g:null,tied:null,home:false,auto:null,tr:[],tie:null})),YA={on:-1,lx:0,lz:0,lv:0,st:0,y:0,wx:0,wz:0},
  YDK=1.30,YRF=3.52,YST={x0:1.0,x1:1.72,z0:5.62,z1:3.0};
/* where you can sit: x, floor, z */
const YSEAT=[[.82,1.52,-2.34],[-.10,1.52,-2.34],[-.95,YDK,7.38],[.05,YDK,7.38],[-.55,YRF,1.62],[.45,YRF,1.62],[0,YDK,-5.35]];
const yaHW=z=>z>-1.5?2.36:2.36*Math.sqrt(Math.max(.002,1-Math.pow((-1.5-z)/7.15,2.1)));

/* ---------- she herself ---------- */
const yaM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x050505,shininess:8,side:THREE.DoubleSide}),{key:'dmyacht',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.80,.54)*uNight*.34;'});
function yaBuild(i){const g=new THREE.Group(),NV=[0x24466e,0x7a2f3a,0x2f6a5a,0x3a3a44][i],CR=0xf4efe2,TK=0x957049,TD=0x86592f,WD=0x8a5a34,ST=0xc4cad0,CU=[0xc87a86,0x5f8fb8,0xe0b83a,0x8aa88f][i];
  const top=z=>YDK+.42+.42*smooth(0,-8.6,z)+.06*smooth(4,8.5,z),ZS=[-8.6,-8.2,-7.5,-6.5,-5.2,-3.6,-1.5,1.5,4.5,7,8.5];
  g.add(dmbMesh(b=>{const ring=z=>{const w=yaHW(z),k=smooth(-8.7,-5,z),t=top(z);return[[-w,t,z],[-w*.985,.92,z],[-w*(.90+.05*k),.22,z],[-w*.62*(.4+.6*k),-.42,z],[0,-.85*(.35+.65*k),z],[w*.62*(.4+.6*k),-.42,z],[w*(.90+.05*k),.22,z],[w*.985,.92,z],[w,t,z]];};
    /* the stem: both sides come together at the front, so there's no gap between them */{const r=ring(-8.6),S=r.map(q=>[0,q[1],-8.62-.30*clamp((q[1]+.5)/2.2,0,1)]);for(let k=1;k<9;k++)b.quad(S[k-1],r[k-1],r[k],S[k],k===1||k===8?CR:k===2||k===7?NV:0x8a3a2c);b.tri(r[0],r[8],S[0],TD);const f=yaHW(-8.6),t=top(-8.6);b.quad([-f,YDK-.1,-8.59],[f,YDK-.1,-8.59],[f,t,-8.59],[-f,t,-8.59],CR);b.box(-.05,t-.02,-8.98,.05,t+.05,-8.55,WD,true);}
    let p=null,pz=0;for(const z of ZS){const r=ring(z);if(p){for(let k=1;k<9;k++)b.quad(p[k-1],r[k-1],r[k],p[k],k===1||k===8?CR:k===2||k===7?NV:0x8a3a2c);
        const f=q=>Math.max(.02,yaHW(q)-.13);for(const s of[-1,1]){b.quad([s*f(pz),YDK,pz],[s*f(z),YDK,z],[s*f(z),top(z),z],[s*f(pz),top(pz),pz],CR);b.quad([s*f(pz),top(pz),pz],[s*f(z),top(z),z],[s*yaHW(z),top(z),z],[s*yaHW(pz),top(pz),pz],TD);b.tube([s*(yaHW(pz)-.06),top(pz)+.02,pz],[s*(yaHW(z)-.06),top(z)+.02,z],.05,.05,6,WD);b.tube([s*(yaHW(pz)+.0),.98,pz],[s*(yaHW(z)+.0),.98,z],.035,.035,5,0xd8a83a);}
        b.quad([-f(pz),YDK,pz],[-f(z),YDK,z],[f(z),YDK,z],[f(pz),YDK,pz],TK);}p=r;pz=z;}
    for(let k=1;k<8;k++)b.tri(p[0],p[k],p[k+1],k===1||k===7?CR:NV);b.quad([-2.0,YDK,8.38],[2.0,YDK,8.38],[2.0,top(8.5),8.38],[-2.0,top(8.5),8.38],CR);
    /* the planks */for(let x=-2.1;x<2.2;x+=.21)for(let z=-7.6;z<8.3;z+=.8)if(Math.abs(x)<yaHW(z)-.2&&Math.abs(x)<yaHW(z+.8)-.2)b.box(x,YDK+.001,z,x+.014,YDK+.005,z+.8,0x6a4a2a);
    /* a place to climb out of the sea */b.box(-1.7,.30,8.45,1.7,.38,9.35,TK,true);for(const s of[-1,1])b.tube([s*.9+.6,-.7,9.38],[s*.9+.6,1.0,9.38],.022,.022,6,ST);for(let y=-.6;y<.4;y+=.28)b.tube([-.3,y,9.38],[1.5,y,9.38],.018,.018,5,ST);
    /* rails forward */let q=null;for(let k=0;k<=10;k++){const z=lerp(-1.6,-8.35,k/10),w=yaHW(z)-.07,t=top(z);for(const s of[-1,1]){b.tube([s*w,t,z],[s*w,t+.46,z],.014,.014,5,ST);if(q)b.tube([s*q[0],q[1]+.46,q[2]],[s*w,t+.46,z],.018,.018,5,ST);}q=[w,t,z];}b.tube([-q[0],q[1]+.46,q[2]],[q[0],q[1]+.46,q[2]],.018,.018,5,ST);
    /* the foredeck: a hatch, an anchor and the thing that winds it */b.box(-.35,YDK,-6.9,.35,YDK+.09,-6.3,0x3a4a54,true);b.tube([-.2,YDK+.18,-7.35],[.2,YDK+.18,-7.35],.13,.13,12,ST,true);b.tube([0,top(-8.6)+.03,-8.75],[0,YDK+.2,-7.4],.02,.02,5,0x6a7078);b.tube([-.24,top(-8.6)-.30,-8.72],[.24,top(-8.6)-.30,-8.72],.03,.03,6,0x6a7078,true);
    /* the wheelhouse: white, with windows you can see through all the way round */const X=1.62,Z0=-3.6,Z1=2.2,W=(ax,at,a,c,y0,y1,C)=>ax==='x'?b.box(a,y0,at-.04,c,y1,at+.04,C||CR,true):b.box(at-.04,y0,a,at+.04,y1,c,C||CR,true),y0=YDK,y1=YDK+.72,y2=YDK+1.78,y3=YRF-.09;
    for(const s of[-1,1]){W('z',s*X,Z0,Z1,y0,y1);W('z',s*X,Z0,Z1,y2,y3);for(const z of[Z0+.04,-2.2,-.75,.72,Z1-.04])W('z',s*X,z-.05,z+.05,y1,y2,TD);b.box(s*X-.06,y1,Z0,s*X+.06,y1+.04,Z1,TD,true);}
    b.quad([-X,y1,Z0-.02],[X,y1,Z0-.02],[X,y0,Z0-.24],[-X,y0,Z0-.24],CR);W('x',Z0,-X,X,y0,y1);W('x',Z0+.12,-X,X,y2,y3);for(const x of[-X+.04,-.55,.55,X-.04])b.tube([x,y1,Z0],[x,y2,Z0+.12],.035,.035,6,TD);b.box(-X,y1,Z0-.05,X,y1+.05,Z0+.25,TD,true);
    W('x',Z1,-X,-.52,y0,y3);W('x',Z1,.52,X,y0,y3);W('x',Z1,-.52,.52,y0+2.02,y3);for(const s of[-1,1])b.box(s*.52-.04,y0,Z1-.06,s*.52+.04,y0+2.02,Z1+.06,TD,true);
    /* its roof is a deck too */b.box(-1.80,YRF-.10,-3.75,1.80,YRF,3.0,CR,true);b.box(-1.80,YRF-.10,3.0,.90,YRF,4.35,CR,true);b.box(-1.66,YRF,-3.6,1.66,YRF+.006,2.96,TK);b.box(-1.66,YRF,2.96,.80,YRF+.006,4.25,TK);for(const x of[-1.7,.78])b.tube([x,YDK+.4,4.25],[x,YRF-.1,4.25],.035,.035,7,ST);
    {const R=[[.90,3.0],[.90,4.28],[-1.72,4.28],[-1.72,-2.75],[-1.2,-3.6],[1.2,-3.6],[1.72,-2.75],[1.72,3.0]];for(let k=1;k<R.length;k++){const A=R[k-1],B=R[k],l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.round(l/.8));for(const h of[.45,.88])b.tube([A[0],YRF+h,A[1]],[B[0],YRF+h,B[1]],.016,.016,5,ST);for(let j=0;j<=n;j++)b.tube([lerp(A[0],B[0],j/n),YRF,lerp(A[1],B[1],j/n)],[lerp(A[0],B[0],j/n),YRF+.88,lerp(A[1],B[1],j/n)],.014,.014,4,ST);}}
    /* up top: a bench facing forward, a table, and a mast with the lights on */b.soft(-1.15,YRF,1.40,1.15,YRF+.32,1.98,CR,.04);b.soft(-1.12,YRF+.32,1.38,1.12,YRF+.44,1.96,CU,.05,.03,.06);b.soft(-1.12,YRF+.40,1.92,1.12,YRF+.86,2.10,CU,.05,.02,.05);b.tube([0,YRF,.35],[0,YRF+.55,.35],.04,.04,8,ST);b.tube([0,YRF+.55,.35],[0,YRF+.59,.35],.42,.42,20,TD,true);
    b.tube([0,YRF,-2.75],[0,YRF+1.9,-2.65],.05,.035,8,CR);b.tube([-.6,YRF+1.3,-2.68],[.6,YRF+1.3,-2.68],.025,.025,6,CR);b.tube([0,YRF+1.42,-2.67],[0,YRF+1.50,-2.67],.30,.30,16,CR,true);
    /* the steps up, on the starboard side */{const n=9,S=YST;for(let k=0;k<n;k++){const z=lerp(S.z0,S.z1,(k+.5)/n),y=lerp(YDK,YRF,(k+1)/n);b.box(S.x0+.04,y-.04,z-.13,S.x1-.04,y,z+.13,TK,true);}for(const x of[S.x0+.02,S.x1-.02]){b.tube([x,YDK,S.z0+.1],[x,YRF-.05,S.z1],.03,.03,6,ST);b.tube([x,YDK+.9,S.z0+.1],[x,YRF+.86,S.z1],.018,.018,6,ST);b.tube([x,YDK,S.z0+.1],[x,YDK+.9,S.z0+.1],.018,.018,6,ST);}}
    /* the cockpit: a bench across the stern, a table laid for a drink */b.soft(-1.72,YDK,7.12,.62,YDK+.32,7.82,CR,.04);b.soft(-1.70,YDK+.32,7.10,.60,YDK+.44,7.78,CU,.05,.03,.06);b.soft(-1.70,YDK+.40,7.72,.60,YDK+.86,7.92,CU,.05,.02,.05);b.tube([-.55,YDK,6.2],[-.55,YDK+.68,6.2],.05,.05,8,ST);b.soft(-1.15,YDK+.68,5.85,.05,YDK+.73,6.55,TD,.02);b.tube([-.75,YDK+.73,6.2],[-.75,YDK+.87,6.2],.032,.035,9,0xd8a058,true);b.tube([-.4,YDK+.73,6.35],[-.4,YDK+.87,6.35],.032,.035,9,0xd87a5a,true);b.tube([-.58,YDK+.73,6.05],[-.58,YDK+.79,6.05],.07,.13,12,CR);for(let k=0;k<4;k++)b.ball?b.ball(-.62+k*.03,YDK+.80,6.03+(k%2)*.05,.035,0xe0b030):b.box(-.64+k*.04,YDK+.77,6.02,-.61+k*.04,YDK+.81,6.06,0xe0b030,true);
    /* indoors: a sofa down one side, a galley down the other, the wheel at the front */b.box(-1.55,YDK+.001,-3.4,1.55,YDK+.008,2.12,0xa87848);b.box(-.85,YDK+.009,-1.6,.55,YDK+.014,1.5,CU);b.box(-.75,YDK+.0145,-1.5,.45,YDK+.018,1.4,0xb9ad92);
    b.soft(-1.56,YDK,-1.75,-.92,YDK+.30,1.55,TD,.02);b.soft(-1.56,YDK+.30,-1.73,-.90,YDK+.44,1.53,NV,.05,.03,.06);b.soft(-1.57,YDK+.40,-1.73,-1.38,YDK+.74,1.53,NV,.05,.02,.05);for(const[z,c]of[[-1.4,CU],[-.1,CR],[1.2,CU]])b.soft(-1.42,YDK+.44,z-.18,-1.28,YDK+.76,z+.18,c,.05,.03,.06);
    b.box(1.02,YDK,-1.45,1.57,YDK+.84,1.55,NV,true);b.box(.99,YDK+.84,-1.48,1.58,YDK+.89,1.58,TD,true);b.box(1.12,YDK+.891,-1.1,1.48,YDK+.90,-.5,0x23262a,true);for(const z of[-.95,-.65])b.tube([1.30,YDK+.90,z],[1.30,YDK+.908,z],.09,.09,14,0x4a4e54,true);b.tube([1.30,YDK+.905,-.65],[1.30,YDK+1.05,-.65],.08,.095,14,CU,true);/* the kettle */b.tube([1.30,YDK+.908,-.95],[1.30,YDK+1.03,-.95],.095,.085,16,0xc9ccd0);b.tube([1.30,YDK+1.03,-.95],[1.30,YDK+1.07,-.95],.085,.03,16,0xc9ccd0,true);b.tube([1.30,YDK+1.07,-.95],[1.30,YDK+1.10,-.95],.018,.018,8,0x23262a,true);b.tube([1.22,YDK+.98,-.95],[1.13,YDK+1.05,-.95],.02,.012,7,0xc9ccd0,true);for(let k=0;k<8;k++){const a=k/8*3.1416,e=(k+1)/8*3.1416;b.tube([1.30+Math.cos(a)*.08,YDK+1.05+Math.sin(a)*.11,-.95],[1.30+Math.cos(e)*.08,YDK+1.05+Math.sin(e)*.11,-.95],.009,.009,5,0x23262a);}b.box(1.12,YDK+.80,.25,1.48,YDK+.893,.85,0xc4cad0,true);for(let k=0;k<3;k++)b.tube([1.2+k*.12,YDK+.89,1.3],[1.2+k*.12,YDK+.99,1.3],.035,.04,9,[CR,CU,NV][k],true);
    b.box(-.65,YDK,-3.35,1.55,YDK+.22,-1.85,0x9a6c40,true);b.box(.25,YDK+.22,-3.4,1.50,YDK+.98,-3.0,CR,true);b.quad([.25,YDK+.98,-3.0],[1.50,YDK+.98,-3.0],[1.50,YDK+1.14,-3.3],[.25,YDK+1.14,-3.3],WD);for(let k=0;k<3;k++)b.tube([1.18+k*.13-.02,YDK+1.0+.0,-3.05],[1.18+k*.13-.02,YDK+1.02,-3.06],.05,.05,12,0xd8a23a,true);
    for(const x of[.82,-.10]){b.tube([x,YDK+.22,-2.2],[x,YDK+.62,-2.2],.045,.045,8,ST);b.soft(x-.24,YDK+.60,-2.42,x+.24,YDK+.68,-2.0,NV,.04,.02,.05);b.soft(x-.22,YDK+.70,-2.02,x+.22,YDK+1.08,-1.94,NV,.04,.02,.05);}
    /* a lifebelt, fenders, a flag at the back */for(const s of[-1,1])for(let k=0;k<20;k++){const a=k/20*6.283,e=(k+1)/20*6.283;b.tube([s*1.70,YDK+.45+Math.sin(a)*.2,-.0+Math.cos(a)*.2],[s*1.70,YDK+.45+Math.sin(e)*.2,Math.cos(e)*.2],.045,.045,7,Math.floor(k/5)%2?0xe8602a:0xffffff);}for(const z of[-3,1.2,5.6])for(const s of[-1,1])b.tube([s*2.46,1.35,z],[s*2.48,.62,z],.11,.11,9,0xf4f1ea,true);
    b.tube([1.2,top(8.4),8.42],[1.2,top(8.4)+1.35,8.72],.018,.014,6,WD);},yaM));
  /* Dalmalio's flag, flying */flagFly(g,LANDS.dalmalio.flag,(u,v)=>[1.2,top(8.4)+1.30-v*.62-.05*u,8.71-v*.138+u*1.0],1.1);
  /* glass, lamps, her name */
  {const b=new GB(),y1=YDK+.76,y2=YDK+1.78;for(const s of[-1,1])b.quad([s*1.62,y1,-3.5],[s*1.62,y1,2.1],[s*1.62,y2,2.1],[s*1.62,y2,-3.5],0xffffff);b.quad([-1.58,y1,-3.6],[1.58,y1,-3.6],[1.58,y2,-3.48],[-1.58,y2,-3.48],0xffffff);const m=new THREE.Mesh(b.build(),paneMat);m.renderOrder=3;m.frustumCulled=false;g.add(m);}
  {const L=new GB();for(const[x,y,z,r]of[[0,YRF+1.95,-2.65,.05],[-1.0,YRF-.13,3.6,.05],[.3,YRF-.13,3.6,.05],[-.6,YRF-.13,-.8,.07],[.4,YRF-.13,.9,.07],[.3,YRF-.13,-.8,.07]])L.cbox(x,y,z,r*2,.03,r*2,0xffffff,true);const m=new THREE.Mesh(L.build(),lampHeadMat);m.frustumCulled=false;g.add(m);for(const[x,c]of[[-1.86,0xff4a3a],[1.86,0x4aff7a]]){const q=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),new THREE.MeshBasicMaterial({color:c}));q.position.set(x,YRF-.05,-3.2);g.add(q);}}
  {const t=canTex(512,96,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#f4e6c0';c.textAlign='center';c.textBaseline='middle';c.font='italic 700 58px Georgia, serif';c.fillText(YANAME,w/2,h/2);}),m=new THREE.Mesh(new THREE.PlaneGeometry(2.7,.5),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.position.set(0,.70,8.53);g.add(m);}
  const wh=g.wheel=dmbMesh(b=>{for(let k=0;k<24;k++){const a=k/24*6.283,e=(k+1)/24*6.283;b.tube([Math.cos(a)*.24,Math.sin(a)*.24,0],[Math.cos(e)*.24,Math.sin(e)*.24,0],.017,.017,6,0x7a4c2c);}for(let k=0;k<6;k++){const a=k*1.0472;b.tube([0,0,0],[Math.cos(a)*.30,Math.sin(a)*.30,0],.011,.011,5,0x7a4c2c);}b.tube([0,0,-.03],[0,0,.03],.045,.045,12,0xb08a3a,true);},yaM);wh.position.set(.82,YDK+1.12,-2.84);wh.rotation.order='YXZ';wh.rotation.x=-.45;g.add(wh);
  g.visible=false;scene.add(g);return g;}

/* ---------- walking about on her ---------- */
/* x0,x1,z0,z1: wheelhouse walls either side of the door, sofa, galley, wheel, table, stern bench, cushion, steps */
const YRECT=[[-1.68,-1.54,-3.8,2.28],[1.54,1.68,-3.8,2.28],[-1.64,1.64,-3.84,-3.0],[-1.72,-.50,2.12,2.28],[.50,1.72,2.12,2.28],[-1.6,-.92,-1.75,1.55],[1.0,1.6,-1.5,1.6],[.5,1.1,-2.45,-1.95],[-.4,.2,-2.45,-1.95],[-1.15,.05,5.85,6.55],[-1.75,.65,7.1,8.4],[-.4,.4,-7.6,-7.1],[.96,1.76,2.9,5.62],[-1.78,-1.62,4.17,4.33],[.70,.86,4.17,4.33]],YRECT1=[[-1.2,1.2,1.38,2.12],[-.42,.42,-.07,.77],[-.1,.1,-2.9,-2.5]];
function yaStep(nx,nz){const A=YA,S=YST,R=.23;
  if(A.st){A.lx=clamp(nx,S.x0+.2,S.x1-.2);A.lz=nz;if(nz>=S.z0+.18){A.st=0;A.lv=0;A.lz=S.z0+.28;}else if(nz<=S.z1){A.st=0;A.lv=1;A.lz=S.z1-.16;}A.y=lerp(YDK,YRF,clamp((S.z0+.1-A.lz)/(S.z0+.1-S.z1),0,1));if(!A.st)A.y=A.lv?YRF:YDK;return;}
  if(!A.lv){/* sideways past the wheelhouse there's less room, so you breathe in */const R=nz<2.7&&Math.abs(nx)>1.55&&nz>-4.4?.14:.23;if(nx>S.x0&&nx<S.x1&&nz<S.z0+.26&&A.lz>=S.z0+.2&&nz<A.lz){A.st=1;A.lz=Math.min(nz,S.z0+.12);A.lx=clamp(nx,S.x0+.2,S.x1-.2);return;}
    [nx,nz]=hPush(YRECT,nx,nz,R);nz=clamp(nz,-7.75,8.1);const w=Math.max(.05,yaHW(nz)-.13-R);nx=clamp(nx,-w,w);const[a,b]=hPush(YRECT,nx,nz,R-.02);if(Math.abs(a-nx)>.03||Math.abs(b-nz)>.03)return;/* pinched between the two: stay put */A.lx=nx;A.lz=nz;A.y=YDK;return;}
  if(nx>S.x0&&nx<S.x1&&nz>S.z1-.24&&A.lz<=S.z1-.08&&nz>A.lz){A.st=1;A.lz=Math.max(nz,S.z1+.04);A.lx=clamp(nx,S.x0+.2,S.x1-.2);return;}
  [nx,nz]=hPush(YRECT1,nx,nz,R);nx=clamp(nx,-1.46,1.46);nz=clamp(nz,-2.75,nx<.66&&A.lx<.70?4.02:2.76);if(nz>2.76)nx=Math.min(nx,.64);A.lx=nx;A.lz=nz;A.y=YRF;}
const yaOn=()=>YA.on>=0?YAC[YA.on]:null,_yaV=new THREE.Vector3();
/* a place on her in the world. Through the mesh, so the deck comes up to meet you when she rolls */
const yaAt=(b,x,y,z)=>_yaV.set(x,y,z).applyMatrix4(b.g.matrixWorld);
{const f=homeWalk;homeWalk=function(x,z,px,pz){const b=yaOn();if(!b)return f(x,z,px,pz);if(!b.g||Math.hypot(px-YA.wx,pz-YA.wz)>2.2){YA.on=-1;return f(x,z,px,pz);}/* how far you've stepped, not where that is: she's pitching, and you'd slide down her a bit every frame */const[u,v]=toLocal(b.sh,x,z),[u0,v0]=toLocal(b.sh,px,pz),du=u-u0,dv=v-v0;if(du||dv)yaStep(YA.lx+du,YA.lz+dv);const p=yaAt(b,YA.lx,YA.y,YA.lz);YA.wx=p.x;YA.wz=p.z;return{x:p.x,z:p.z};};}
{const f=surfaceH;surfaceH=function(x,z,y){if(YA.on>=0&&(y===undefined||y>.2)&&Math.abs(x-FT.x)<2.5&&Math.abs(z-FT.z)<2.5){const b=YAC[YA.on];return b.g?yaAt(b,YA.lx,YA.y,YA.lz).y:YDK;}return f(x,z,y);};}
{const f=underRoof;underRoof=(x,z)=>YA.on>=0&&!YA.lv&&!YA.st&&YA.lz>-3.6&&YA.lz<4.3&&Math.abs(x-FT.x)<2&&Math.abs(z-FT.z)<2||f(x,z);}
function yaBoard(b,lx,lz,yaw){SWM.on=false;Object.assign(YA,{on:b.i,lx,lz,lv:0,st:0,y:YDK});const p=yaAt(b,lx,YDK,lz);FT.x=YA.wx=p.x;FT.z=YA.wz=p.z;FT.y=p.y;FT.yaw=yaw===undefined?b.yaw:yaw;FT.hop=0;FT.stair=FT.lx=FT.lz=undefined;P.inside=null;homeLeave();sfx('step-wood',.6);if(!told('yacht'))toast(YANAME,'Go where you like on her. The wheel\'s at the front, and there are steps to the roof');}
function yaAshore(x,z){YA.on=-1;FT.x=x;FT.z=z;FT.y=surfaceH(x,z,3);FT.hop=0;FT.stair=FT.lx=FT.lz=undefined;sfx('step-wood',.6);}
function yaSwim(b){const p=yaAt(b,.4,0,10.4),x=p.x,z=p.z;if(!deep(x,z,surfaceH(x,z,-1))){toast('It\'s too shallow just here');return;}YA.on=-1;FT.x=x;FT.z=z;FT.y=-SWD;FT.stair=FT.lx=FT.lz=undefined;SWM.on=false;swmGo(x,z,x,z);}

/* ---------- steering ---------- */
const yaWet=(x,z)=>x>DMBT.x0&&x<DMB.x1-300&&z<DMBT.z1&&!dmbWall(x,z,2.75)&&(z<-7100&&z>-7437&&x>37960&&x<39140||x>41545&&x<41855&&z<-4900&&z>-5043||dmbOut(x,z)>17)&&dmFumo(x,z)<-16&&dmRosa(x,z)<-9;
const yaWho=b=>{const o=dmrdMine();if(o&&o.k==='y'&&o.seat===b.i*7)return'me';return dmrdMates('y').find(q=>q.v.i===b.i*7)||null;};
/* everybody aboard: is it anybody? */
const yaAboard=()=>{const o=dmrdMine();return o&&o.k==='y'?YAC[Math.floor(o.seat/7)]:yaOn();};
const yaPorts=b=>[YAB[b.i],...YAT];
function yaPort(b){if(Math.abs(b.v)>4)return null;let q=null,bd=30;for(const p of yaPorts(b)){const d=Math.hypot(p[0]-b.x,p[1]-b.z);if(d<bd&&!YAC.some(o=>o!==b&&o.alive&&Math.hypot(o.x-p[0],o.z-p[1])<9)){bd=d;q=p;}}return q;}
function yaMove(b,dt,want,turn,acc){b.st+=(turn-b.st)*Math.min(1,dt*2);b.v+=clamp(want-b.v,-(want<0||want<1?2.6:1.4)*dt,(acc||1.7)*dt);b.yaw-=b.st*dt*.40*clamp(b.v/3.5,-1,1)*(1-.35*clamp(b.v/20,0,1));
  const hx=-Math.sin(b.yaw),hz=-Math.cos(b.yaw),k=1-Math.exp(-dt*1.6);b.vx+=(hx*b.v-b.vx)*k;b.vz+=(hz*b.v-b.vz)*k;const ok=(x,z)=>yaWet(x,z)&&yaWet(x+hx*7.8,z+hz*7.8)&&yaWet(x-hx*7.6,z-hz*7.6),nx=b.x+b.vx*dt,nz=b.z+b.vz*dt;
  if(ok(nx,nz)||!ok(b.x,b.z)&&(dmbOff(nx,nz)>dmbOff(b.x,b.z)-.001||b.tied||b.tie||yaPorts(b).some(p=>Math.hypot(p[0]-nx,p[1]-nz)<24)&&!dmbWall(nx,nz,2.3))){b.x=nx;b.z=nz;}
  else{const hit=Math.hypot(b.vx,b.vz),[gx,gz]=dmbAway(b.x,b.z);b.x+=gx*dt*1.4;b.z+=gz*dt*1.4;b.vx*=-.2;b.vz*=-.2;b.v*=Math.exp(-dt*5);if(hit>2&&!(b.bump>0)){b.bump=1.2;sfx('step-wood',.8);wkTick(70,.3,.3,'sine',44);toast('Steady','She\'s sixteen metres long, and you\'re at the front of her');}}b.bump=(b.bump||0)-dt;}
function yaDrive(b,dt,live){const on=live&&!phoneOpen&&!SHF.work,f=on?(keys['w']||keys['arrowup']?1:0)-(keys['s']||keys['arrowdown']?1:0):0,s=on?(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0):0;b.auto=null;b.home=false;
  if(b.tie){b.tieT-=dt;const k=1-Math.exp(-dt*2.2),t=b.tie;b.x+=(t[0]-b.x)*k;b.z+=(t[1]-b.z)*k;b.yaw=turn_(b.yaw,t[2],k);b.v=b.vx=b.vz=0;b.st*=1-k;if(b.tieT<0){b.x=t[0];b.z=t[1];b.yaw=t[2];b.tied=t;b.tie=null;b.home=t===YAB[b.i];sfx('step-wood',.5);toast('Tied up at '+t[5],'Leave the wheel, and step ashore by the stern');}return;}
  if(b.tied){if(f>0){b.tied=null;b.cast=3;toast('Cast off',YANAME);}else{b.v=0;return;}}
  if(b.cast>0){/* the first few metres are Nino's problem: straight off the quay */b.cast-=dt;}
  yaMove(b,dt,f>0?9+13*smooth(110,300,dmbOff(b.x,b.z)):f<0?-2.2:0,s);}

/* ---------- where everybody's are ---------- */
const yaMine=b=>b.i-2===yaSlot(),yaPos=b=>c3((b.x-30000)*20)+c3((b.z+22000)*20)+c2(((b.yaw%6.28319)+6.28319)%6.28319*1300);
const yaRead=(s,i)=>{const x=30000+d3(s,i)/20,z=d3(s,i+3)/20-22000,yaw=d2(s,i+6)/1300;return x>=DMB.x0&&x<=DMB.x1&&z>=-7450&&z<=3000&&Number.isFinite(yaw)?{x,z,yaw}:null;};
/* what a mate says about theirs, by which of the four they are */
const yaMate=s=>{for(const m of COOP.mates.values())if((m.s.room||1)-1===s&&m.s.dm&&m.s.dm._o)return m.s.dm._o;return null;};
/* called by dmbTick for the launches: is there one, and whose? */
function yaBoat(b){const s=b.i-2,me=s===yaSlot()&&YOWN.boat,q=me?null:yaMate(s),off=()=>{if(b.alive){b.alive=false;b.x=1e7;b.home=false;if(b.g)b.g.visible=b.wake.visible=false;}return false;};
  if(!me&&!(q&&q.boat))return off();if(!b.g){b.g=dmbBoat(b.i);b.sh={x:b.x,z:b.z,y:0,ox:0,oz:1,rx:1,rz:0,g:new THREE.Object3D(),open:true};b.wake=dmbWake();}
  const B=DMBT.berth[b.i],put=p=>{b.x=p.x;b.z=p.z;b.yaw=p.yaw;b.v=b.vx=b.vz=0;};
  if(!b.alive){b.alive=true;b.tr.length=0;const o=me?YOWN.boat:q.boat;b.home=!!o.home;put(o.home?{x:B[0],z:B[1],yaw:B[2]}:o);}
  const w=dmbWho(b);if(me){const o=YOWN.boat;if(b.home)YOWN.boat={home:true};else if(Math.hypot((o.x||0)-b.x,(o.z||0)-b.z)>.5||o.home)YOWN.boat={x:b.x,z:b.z,yaw:b.yaw,home:false};}
  else if(!w&&q.boat){if(q.boat.home!==b.home&&q.boat.home){b.home=true;}else if(!q.boat.home){b.home=false;if(Math.hypot(q.boat.x-b.x,q.boat.z-b.z)>.6)put(q.boat);}}
  if(w&&b.home&&Math.abs(b.v)>.4)b.home=false;return true;}
function yaShip(b,dt){const s=b.i,me=s===yaSlot()&&YOWN.yacht,q=me?null:yaMate(s);if(!me&&!(q&&q.yacht)){if(b.alive){b.alive=false;b.x=1e7;b.g.visible=b.wake.visible=false;if(YA.on===s)yaLost(b);}return false;}
  if(!b.g){b.g=yaBuild(s);b.wake=dmbWake();b.sh={x:0,z:0,y:0,ox:0,oz:1,rx:1,rz:0,g:new THREE.Object3D(),open:true};}
  const B=YAB[s],put=p=>{b.x=p.x;b.z=p.z;b.yaw=p.yaw;b.v=b.vx=b.vz=0;b.tied=yaPorts(b).find(t=>Math.hypot(t[0]-b.x,t[1]-b.z)<.6)||null;};
  if(!b.alive){b.alive=true;const o=me?YOWN.yacht:q.yacht;b.home=!!o.home;put(o.home?{x:B[0],z:B[1],yaw:B[2]}:o);}
  const w=yaWho(b);
  if(w&&w!=='me'){const v=w.v;b.auto=null;b.tie=null;if(v.x!==undefined){const age=clamp(performance.now()/1000-w.m.s.at,0,.5),fx=-Math.sin(v.yaw),fz=-Math.cos(v.yaw),X=v.x+fx*v.v*age,Z=v.z+fz*v.v*age,k=1-Math.exp(-dt*5);if(Math.hypot(X-b.x,Z-b.z)>40){b.x=X;b.z=Z;b.yaw=v.yaw;}b.x+=fx*v.v*dt;b.z+=fz*v.v*dt;b.x+=(X-b.x)*k;b.z+=(Z-b.z)*k;b.yaw=turn_(b.yaw,v.yaw,k);b.v=v.v;b.st+=(v.st-b.st)*k;b.tied=v.tied?yaPorts(b).find(t=>Math.hypot(t[0]-b.x,t[1]-b.z)<1.2)||null:null;b.home=!!b.tied&&b.tied===B;}}
  else if(!w){let A=null;for(const m of COOP.mates.values()){const d=m.s.dm&&m.s.dm._d;if(m.s.foot&&d&&d.i===s&&d.at){A=d;break;}}
    if(A&&!b.auto){/* a mate's left her steering herself */const k=1-Math.exp(-dt*4),fx=-Math.sin(A.at.yaw),fz=-Math.cos(A.at.yaw);b.tied=null;b.home=false;b.v=A.v;b.x+=fx*A.v*dt+(A.at.x-b.x)*k;b.z+=fz*A.v*dt+(A.at.z-b.z)*k;b.yaw=turn_(b.yaw,A.at.yaw,k);}
    else if(b.auto){if(yaAboard()!==b)b.auto=null;else{const fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw);if(!yaWet(b.x+fx*70,b.z+fz*70)||!yaWet(b.x+fx*35,b.z+fz*35)||seaEdge(b.x+fx*60,b.z+fz*60)<820){b.auto=null;toast(YANAME,'She\'s stopped, all by herself. There\'s something ahead');}else yaMove(b,dt,b.auto,0);}}
    else if(!b.tied&&!b.tie){b.st*=Math.exp(-dt*2);if(Math.abs(b.v)>.03)yaMove(b,dt,0,0);}
    if(b.tie){b.tied=b.tie;b.x=b.tie[0];b.z=b.tie[1];b.yaw=b.tie[2];b.tie=null;}
    if(!me&&!A&&q.yacht&&Math.abs(b.v)<.3){const o=q.yacht;if(o.home){if(!b.home){b.home=true;put({x:B[0],z:B[1],yaw:B[2]});}}else{b.home=false;if(Math.hypot(o.x-b.x,o.z-b.z)>1)put(o);}}}
  if(me){const o=YOWN.yacht;if(b.home&&b.tied)YOWN.yacht={home:true};else if(o.home||Math.hypot(o.x-b.x,o.z-b.z)>.6)YOWN.yacht={x:b.x,z:b.z,yaw:b.yaw,home:false};}
  return true;}
function yaLost(b){YA.on=-1;const p=YAB[b.i];FT.x=p[3];FT.z=p[4];FT.y=1.53;}
/* what we tell the others: where ours are, and where we are on one of them */
DMRD.more.o={out(){if(!YOWN.boat&&!YOWN.yacht||!COOP.mates.size||bodyX()<DMB.x0-1500||bodyZ()<-9500)return null;const s=yaSlot(),b=DMBO.B[2+s],y=YAC[s],q=YOWN.boat&&!b.home&&b.alive,w=YOWN.yacht&&!y.home&&y.alive;return c1((YOWN.boat?1:0)+(YOWN.yacht?2:0)+(q?4:0)+(w?8:0))+(q?yaPos(b):'')+(w?yaPos(y):'');},
  heard(v){if(typeof v!=='string'||v.length<1||v.length>17)return null;const f=d1(v,0),o={boat:null,yacht:null};if(!(f>=0&&f<16))return null;let i=1;if(f&1){o.boat={home:true};if(f&4){const p=v.length>=i+8&&yaRead(v,i);if(p)o.boat={...p,home:false};i+=8;}}if(f&2){o.yacht={home:true};if(f&8){const p=v.length>=i+8&&yaRead(v,i);if(p)o.yacht={...p,home:false};}}return o;}};
DMRD.more.d={out(){const b=yaAboard();if(!b||yaWho(b)==='me'||!COOP.mates.size)return null;const w=YA.on>=0;return c1(b.i+(b.auto?4:0))+c1(w?YA.st?2:YA.lv:9)+(w?c2((YA.lx+4)*100)+c2((YA.lz+12)*100)+c1((YA.y)*20):'')+(b.auto?yaPos(b)+c1(b.v*3+8):'');},
  heard(v){if(typeof v!=='string'||v.length<2||v.length>16)return null;const f=d1(v,0),l=d1(v,1),o={i:f&3,seated:l===9,at:null,v:0};if(!(f>=0&&f<8))return null;let i=2;if(l!==9){if(v.length<7)return null;o.lx=clamp(d2(v,2)/100-4,-2.4,2.4);o.lz=clamp(d2(v,4)/100-12,-8,8.6);o.y=clamp(d1(v,6)/20,1,4);if(![o.lx,o.lz,o.y].every(Number.isFinite))return null;i=7;}if(f&4&&v.length>=i+9){o.at=yaRead(v,i);o.v=clamp((d1(v,i+8)-8)/3,-3,26);if(!Number.isFinite(o.v))o.at=null;}return o;}};

/* ---------- a place to sit ---------- */
DMRD.kinds.y={n:28,eye:[0,1.20,-.06],ahead:o=>o.seat%7===0,near:()=>DMBO.ready&&Math.abs(bodyX()-39000)<9000&&bodyZ()>-9200,
  seat(i,o){const b=YAC[Math.floor(i/7)],s=YSEAT[i%7];if(!b.g){o.p.set(b.x,0,b.z);return o;}o.q.copy(b.g.quaternion);o.p.set(s[0],s[1],s[2]).applyQuaternion(o.q).add(b.g.position);return o;},
  pose(c,i){if(i%7){courierSit(c);return;}const b=YAC[Math.floor(i/7)];dmrdWheel(c,[0,.90,-.50],.24,-(b.st||0)*1.3,.45,[.13,.10,-.36]);},
  drive(o,dt,live){const b=YAC[Math.floor(o.seat/7)];if(!b.alive){dmrdLeave();return;}if(o.seat%7===0){if(o.t>.4&&dmrdMates('y').some(q=>q.v.i===o.seat&&skFirst(q.m.s))){yaUp(o);return;}yaDrive(b,dt,live);}
    const was=o.hold||0;o.hold=live&&o.seat%7===0&&!b.tie&&!b.tied&&keys['e']&&(o.hold>0||o.t>1)?was+dt:0;if(was>0&&!o.hold&&live&&!phoneOpen){const p=yaPort(b);if(p){b.tie=p;b.tieT=2.2;b.auto=null;sfx('step-wood',.4);}else yaUp(o);}},
  say(o){const b=YAC[Math.floor(o.seat/7)];if(YSEA.go)return'';if(o.seat%7)return o.age<6?'E: Get up':'';if(b.tie)return'';if(b.tied)return'W: Cast off  ·  E: Leave the wheel';const p=yaPort(b);if(p)return'E: Tie up at '+p[5];if(o.age<9)return keyText('W: Go')+'  ·  '+keyText('A: Left')+'  ·  '+keyText('D: Right');return o.age<20?'E: Leave the wheel. She\'ll hold her course':'';},
  use(o){const b=YAC[Math.floor(o.seat/7)];if(o.seat%7===0&&!b.tied)return true;/* it's a tap or a hold: drive() decides */yaUp(o);return true;},
  out(o){const b=YAC[Math.floor(o.seat/7)];return o.seat%7?'-':yaPos(b)+c1(b.v*3+8)+c1(b.st*40+45)+c1(b.tied?1:0);},
  heard(s,i){if(i%7)return{};if(s.length<11)return null;const p=yaRead(s,0);return p?{...p,v:clamp((d1(s,8)-8)/3,-3,26)||0,st:(d1(s,9)-45)/40||0,tied:d1(s,10)===1}:{};},
  gone(){},tick(dt,live){yaTick(dt,live);},shut(){for(const b of YAC)if(b.g&&b.g.visible){b.g.visible=b.wake.visible=false;}if(YA.on>=0&&P.inside)YA.on=-1;}};
/* up out of a seat and on to the deck beside it */
function yaUp(o){const i=o.seat%7,b=YAC[Math.floor(o.seat/7)],s=YSEAT[i],[x,z,lv]=[[.35,-1.62,0],[.35,-1.62,0],[-1.45,6.82,0],[.85,6.75,0],[-.55,1.05,1],[.55,1.05,1],[1.28,-5.0,0]][i];if(!i&&b.v>2.5&&!b.tied)b.auto=Math.min(b.v,7);
  const yaw=FT.yaw;YA.on=b.i;YA.lx=x;YA.lz=z;YA.lv=lv;YA.st=0;YA.y=lv?YRF:YDK;const p=yaAt(b,x,YA.y,z),X=p.x,Z=p.z;dmrdOff(X,Z,yaw,4);YA.on=b.i;YA.wx=X;YA.wz=Z;FT.y=yaAt(b,x,YA.y,z).y;DMRD.land=null;if(b.auto)toast(YANAME,'She\'ll hold her course, slowly. Go and look at the view');}
/* anywhere she can go, without the sailing */
function yaWhere(b){const y=YAC.includes(b),L=y?yaPorts(b):[[...DMBT.berth[b.i],0,0,'Portamare'],...DMBT.land.filter((l,i)=>i!==2)],go=p=>()=>{closeBoard();blackout(()=>{b.x=p[0];b.z=p[1];b.yaw=p[2];b.v=b.vx=b.vz=0;b.tr.length=0;YSEA.type='';YSEA.w=0;if(y){b.tied=p;b.home=p===YAB[b.i];b.auto=b.tie=null;}else{b.home=p[0]===DMBT.berth[b.i][0];b.went=false;}});};
  openMenu('Straight there',[...L.map(p=>({label:p[5],sub:p[5]==='Portamare'?'Back to her berth by Nino\'s jetty':p[5]==='Isola Rosetta'?'The landing stage under the lighthouse':'The village at the end of the bay',act:go(p)})),{label:'No, the long way',sub:'It\'s what boats are for',act:closeBoard}]);}

/* ---------- every frame ---------- */
function yaTick(dt,live){seaTick(dt,live);const ex=bodyX(),ez=bodyZ(),c=yaAboard();
  for(const b of YAC){if(!yaShip(b,dt))continue;const y0=b.yaw,d=Math.hypot(b.x-ex,b.z-ez),vis=d<3400||b===c;b.g.visible=vis;if(!vis){b.wake.visible=false;b.oy=b.yaw;continue;}
    const t=FX.time.value,q=clamp(Math.abs(b.v)/16,0,1),h=(b.tied?.3:1)*(1+5*SEAK.k);b.pit=lerp(b.pit,.035*q,Math.min(1,dt));b.roll=lerp(b.roll,-(b.st||0)*.07*q,Math.min(1,dt*1.5));b.y=(Math.sin(t*.8+b.i)*.05+Math.sin(t*1.3+b.x*.01)*.025)*h+.05*q;
    b.g.position.set(b.x,b.y,b.z);b.g.rotation.set(b.pit+(Math.sin(t*.62+b.i)*.010+q*.006*Math.sin(t*2.3))*h,b.yaw,b.roll+(Math.sin(t*.85+b.i*1.7)*.013)*h+(YSEA.go&&b===c?YSEA.tip:0),'YXZ');b.g.updateMatrixWorld();b.g.wheel.rotation.z=(b.st||0)*-1.5;
    const S=b.sh,co=Math.cos(b.yaw),s=Math.sin(b.yaw);S.x=b.x;S.z=b.z;S.y=b.y+YDK;S.ox=s;S.oz=co;S.rx=co;S.rz=-s;const dy=turnBy(b.oy===undefined?b.yaw:b.oy,b.yaw);b.oy=b.yaw;
    /* you go where the deck goes, and so do your eyes: they've been put in place already this frame */
    if(YA.on===b.i&&P.foot&&!dmrdMine()){const p=yaAt(b,YA.lx,YA.y,YA.lz),X=p.x-FT.x,Z=p.z-FT.z,Y=p.y-FT.y;if(Math.hypot(X,Z)<6){FT.x=YA.wx=p.x;FT.z=YA.wz=p.z;const up=Math.abs(Y)<1?Y*Math.min(1,dt*14):0;FT.y+=up;FT.yaw+=dy;rig.position.x+=X;rig.position.z+=Z;rig.position.y+=up;rig.rotation.y+=dy;rig.updateMatrixWorld();if(MYSELF){const g=MYSELF.walk.g;g.position.x+=X;g.position.z+=Z;g.position.y+=up;g.rotation.y+=dy;}}else YA.on=-1;}
    if(b.v>1){const v=b.v;b.v=Math.min(v,15);yaTrail(b,dt);b.v=v;}else{b.tr.length=0;b.wake.visible=false;}
    if(Math.abs(b.v)>.5||yaWho(b)||b.auto){const w=clamp(b.v/20,0,1);dmrdHum('ya'+b.i,'engine-low',b.x,b.y+.5,b.z,live&&d<320?.14+.26*w:0,.38+.34*w);if(b===c&&b.v>4)dmrdHum('sea','coast',b.x,0,b.z,.45*w,1.15);}}
  /* mates on their feet aboard one */
  for(const m of COOP.mates.values()){const q=m.s.foot&&m.s.dm&&m.s.dm._d;if(!q||q.seated||m.s.dm.v)continue;const b=YAC[q.i];if(!b.alive||!b.g)continue;const k=1-Math.exp(-dt*9);m.yx=m.yx===undefined||Math.abs(m.yx-q.lx)+Math.abs(m.yz-q.lz)>4?q.lx:lerp(m.yx,q.lx,k);m.yz=m.yz===undefined||Math.abs(m.yz-q.lz)>4?q.lz:lerp(m.yz,q.lz,k);m.yy=lerp(m.yy||q.y,q.y,k);const p=yaAt(b,m.yx,m.yy,m.yz);m.fx=p.x;m.fy=p.y;m.fz=p.z;m.walk.g.position.copy(p);}
  if((YOWN.t-=dt)<0){YOWN.t=2;const s=JSON.stringify([YOWN.boat,YOWN.yacht]);if(s!==YOWN.sig){YOWN.sig=s;yaKeep();}}}
const turnBy=(a,b)=>{let d=(b-a)%6.283185;if(d>Math.PI)d-=6.283185;if(d<-Math.PI)d+=6.283185;return d;};
/* a longer, wider one of the launches' wakes: the same ribbon from further back */
function yaTrail(b,dt){const s=Math.sin(b.yaw)*5.6,c=Math.cos(b.yaw)*5.6;b.x+=s;b.z+=c;dmbTrail(b,dt);b.x-=s;b.z-=c;if(b.v>7&&Math.random()<dt*24){const k=Math.random()<.5?-1:1,p=yaAt(b,k*1.5,.2,-6.6);puff(p.x,.3,p.z,.3,1.6,.5,1,3);}}
/* on foot, nearby or aboard: what E does */
DMRD.near.push(()=>{if(!DMBO.ready||SHF.work||CINE.sit)return null;const b=yaOn();if(b){const x=YA.lx,z=YA.lz,lv=YA.lv;if(!lv&&!YA.st&&x>.35&&z>-1.3&&z<-.35)return['E: Put the kettle on',brewMenu];let q=null,bd=1.25;YSEAT.forEach((s,i)=>{if(i===6/* was on the foredeck's cushion, which has gone. Its number stays */||(s[1]>3)!==!!lv||YA.st||dmrdTaken('y',b.i*7+i))return;const d=Math.hypot(s[0]-x,s[2]-z)-(i?0:.15);if(d<bd+(i===6?.3:0)){bd=d;q=i;}});
    if(q!==null)return[q?'E: Sit down':'E: Take the wheel',()=>{const s=b.i*7+q;YA.on=-1;dmrdOn('y',s);b.auto=q?b.auto:null;}];
    if(b.tied&&!lv&&z>4.4&&!YA.st)return['E: Step ashore',()=>yaAshore(b.tied[3],b.tied[4])];
    if(!lv&&z>6.7&&x>.6&&Math.abs(b.v)<1.2)return['E: Go for a swim',()=>yaSwim(b)];return null;}
  if(FT.y>3.4||SWM.on)return null;for(const y of YAC)if(y.alive&&y.g&&y.tied&&Math.hypot(FT.x-y.tied[3],FT.z-y.tied[4])<2.9)return['E: Step aboard',()=>yaBoard(y,toLocal(y.sh,FT.x,FT.z)[0]>0?1.75:-1.75,6.75)];return null;});
/* out of the water, by the ladder */
{const f=swmOut;swmOut=function(){if(SWM.on)for(const b of YAC)if(b.alive&&b.g){const[u,v]=toLocal(b.sh,FT.x,FT.z);if(Math.abs(u)<4.4&&v>-9&&v<12.5)return{say:'E: Climb aboard',f(){yaBoard(b,1.2,6.9);}};}return f();};}

/* ---------- Nino's other business ---------- */
function yaShop(back){const s=yaSlot(),L=[],gbp=n=>'£'+n.toLocaleString('en-GB'),buy=(k,w)=>()=>{if(P.cash<YAPRICE[k])return;P.cash-=YAPRICE[k];ledger(k==='boat'?'A boat':'The '+YANAME,-YAPRICE[k]);YOWN[k]={home:true};yaKeep();sfx('delivery-done',.7);closeBoard();note('Nino',w);};
  const sh=n=>'You\'re £'+Math.ceil(n-P.cash).toLocaleString('en-GB')+' short';
  if(!YOWN.boat)L.push({label:'I\'d like a boat of my own',sub:'"The same as mine. My cousin builds them. You leave her where you like and she stays there. That\'s the difference."',price:gbp(YAPRICE.boat),off:P.cash<YAPRICE.boat,why:sh(YAPRICE.boat),act:buy('boat','She\'s alongside, here by the others. Bring me back the first fish')});
  if(!YOWN.yacht)L.push({label:'What about the yacht?',sub:'"The '+YANAME+'. Seventeen metres. A kitchen. A roof you can sit on. She belonged to a man who was never on time for anything, and he recommends it."',price:gbp(YAPRICE.yacht),off:P.cash<YAPRICE.yacht,why:sh(YAPRICE.yacht),act:buy('yacht','She\'s at the '+(s%2?'west':'east')+' end of the jetty. Walk up to the stern and step aboard')});
  for(const[k,b,n]of[['boat',DMBO.B[2+s],'my boat'],['yacht',YAC[s],'the yacht']])if(YOWN[k]&&!(k==='boat'?b.home:b.home&&b.tied)&&!(k==='boat'?dmbWho(b):yaWho(b)))L.push({label:'Could you fetch '+n+'?',sub:'"Again. Where did you leave her? Don\'t tell me. I\'ll smell the diesel."',act(){closeBoard();const B=k==='boat'?DMBT.berth[b.i]:YAB[s];b.x=B[0];b.z=B[1];b.yaw=B[2];b.v=b.vx=b.vz=0;b.home=true;if(k==='yacht')b.tied=YAB[s];YOWN[k]={home:true};yaKeep();toast('Nino','"She\'s back. She missed me."');}});
  L.push({label:'Can you run me over to Isola Rosetta?',sub:'"To the lighthouse? Hop in. I\'ll sing. When you\'ve had enough, ring the bell."',act(){closeBoard();lhOver();}});return L;}

/* ---------- the edge of the sea ---------- */
const YSEA={type:'',w:0,go:null,tip:0,fin:null,shark:null,a:0,cut:null},seaEdge=(x,z)=>Math.min(x-DMBT.x0-90,DMB.x1-390-x,DMBT.z1-90-z);
const SEAX=[['Harbour radio',{storm:'"You\'re a long way out. There\'s black weather past the islands. Turn round while it\'s only grey."',shark:'"You\'re a long way out. Nobody fishes there. The fish do."'}],['Harbour radio',{storm:'"That\'s the storm, that is. Turn round. Turn ROUND."',shark:'"Is there a fin? Don\'t count it. Turn round."'}],['Harbour radio',{storm:'"I\'m ringing the hospital now. To save time."',shark:'"I\'m ringing the hospital now. To save time."'}]];
/* the Yunhai Coast Guard: they've a small white cutter with a tiled roof, and all day */
const SEAG=['"Unknown vessel. Good day. You are sailing towards Yunhai. Yunhai is not that kind of place. Please consider turning round."','"You are still coming. It is a lovely boat. It would look even better from behind."','"Thank you for your visit. We will now help you to have been leaving."'];
function seaCutter(){const g=dmbMesh(b=>{const W=0xf2f0ea,R=0xb23a34,ST=0x2c4a44,Z=[[-7,.05,1.9],[-6,1.0,1.7],[-3.6,1.75,1.45],[0,1.95,1.3],[5.6,1.8,1.35]];let p=null;for(const[z,w,h]of Z){const q=[[-w,h,z],[-w*.94,.5,z],[-w*.55,-.4,z],[w*.55,-.4,z],[w*.94,.5,z],[w,h,z]];if(p){for(let k=1;k<6;k++)b.quad(p[k-1],q[k-1],q[k],p[k],W);b.quad(p[0],q[0],q[5],p[5],0x9a8a6a);if(z>-3&&z<1)for(const s of[-1,1])for(const u of[0,.55])b.quad([s*1.99,1.25,-2.6+u],[s*1.99,1.25,-2.25+u],[s*1.93,.3,-1.9+u],[s*1.93,.3,-2.25+u],R);}p=q;}for(let k=1;k<5;k++)b.tri(p[0],p[k],p[k+1],W);
    b.box(-1.25,1.3,-2.4,1.25,3.3,2.6,W,true);b.box(-1.28,2.2,-2.45,1.28,2.95,2.4,ST,true);/* the roof, with its corners turned up */for(const[y,w,l,c]of[[3.3,1.75,3.0,ST],[4.5,1.1,1.6,ST]]){const n=6;for(let i=0;i<n;i++){const u=i/n*2-1,v=(i+1)/n*2-1,e=t=>.32*Math.pow(Math.abs(t),3);for(const s of[-1,1]){b.quad([s*w,y+e(u),.1+u*l],[s*w,y+e(v),.1+v*l],[s*.12,y+.75,.1+v*l*.7],[s*.12,y+.75,.1+u*l*.7],c);b.quad([u*w,y+e(u),.1+s*l],[v*w,y+e(v),.1+s*l],[v*.12,y+.75,.1+s*l*.7],[u*.12,y+.75,.1+s*l*.7],c);}}}
    b.box(-.7,3.9,-.9,.7,4.55,1.1,W,true);b.tube([0,5.2,0],[0,7.0,0],.05,.03,6,0x6a4a30);for(const s of[-1,1])b.tube([s*1.5,3.0,-2.8],[s*1.5,3.35,-2.8],.13,.13,10,0xe8b04a,true);b.quad([0,6.1,0],[0,6.1,1.5],[0,6.9,1.45],[0,6.95,0],0x2f7f72);b.tube([0,6.5,.7],[.01,6.5,.7],.26,.26,14,0xf4ecd4,true);b.tube([-1.2,2.0,3.6],[1.2,2.0,3.6],.05,.05,6,0x6a4a30);});g.visible=false;scene.add(g);return g;}
/* a grey one, nose at -z, jaw apart so that it opens */
function seaShark(){const g=new THREE.Group(),GR=0x5f6a74,WH=0xe6e8e4,body=dmbMesh(b=>{const n=14,P_=(t,a)=>{const w=.62*Math.pow(Math.sin(Math.min(1,t*1.02)*Math.PI*.96+.06),.8)*(1-.35*t),h=w*1.1;return[Math.cos(a)*w,Math.sin(a)*h+.05,-2.3+t*4.6];};for(let i=0;i<n;i++)for(let k=0;k<14;k++){const a=k/14*6.283,e=(k+1)/14*6.283,t=i/n,u=(i+1)/n,m=(a+e)/2;if(t<.16&&m>3.4&&m<6)continue;b.quad(P_(t,e),P_(t,a),P_(u,a),P_(u,e),Math.sin(m)<-.35?WH:GR);}
    b.tri([0,.55,-.5],[0,.55,.55],[0,1.45,.45],GR);for(const s of[-1,1]){b.quad([s*.5,-.05,-.7],[s*.5,-.05,.1],[s*1.5,-.35,.65],[s*1.35,-.32,.35],GR);b.tube([s*.42,.22,-1.62],[s*.44,.23,-1.60],.06,.06,9,0x0c0e10,true);for(let k=0;k<4;k++)b.box(s*.56-.01,-.12,-1.02+k*.11,s*.56+.01,.22,-1.0+k*.11,0x39424a,true);}b.tri([0,.05,2.1],[0,1.05,2.95],[0,.12,2.5],GR);b.tri([0,.05,2.1],[0,-.65,2.75],[0,.05,2.5],GR);
    /* the end of his nose, which is what gets to you first */b.geo(new THREE.SphereGeometry(1,14,9),(C,X,Y)=>C.setHex(Y<-.02?WH:GR),new THREE.Matrix4().makeScale(.36,.30,.62).setPosition(0,.16,-1.86));
    for(let k=0;k<11;k++){const a=3.35+k/10*2.72,x=Math.cos(a)*.36,z=-1.72+Math.sin(a)*.42;b.tri([x-.045,-.06,z],[x+.045,-.06,z],[x,-.20,z],0xffffff);}b.quad([-.36,-.05,-1.5],[.36,-.05,-1.5],[.30,.0,-2.1],[-.30,.0,-2.1],0x8a3a3e);}),jaw=dmbMesh(b=>{for(let k=0;k<10;k++){const a=3.35+k/10*2.72,e=3.35+(k+1)/10*2.72,A=[Math.cos(a)*.36,0,-.5+Math.sin(a)*.42],B=[Math.cos(e)*.36,0,-.5+Math.sin(e)*.42];b.quad(A,B,[B[0]*.7,-.18,B[2]*.8],[A[0]*.7,-.18,A[2]*.8],WH);b.tri([A[0],.0,A[2]],[B[0],.0,B[2]],[(A[0]+B[0])/2,.13,(A[2]+B[2])/2],0xffffff);b.tri([0,-.06,-.3],A,B,0x8a3a3e);}});jaw.position.set(0,-.12,-1.22);g.add(body,jaw);g.jaw=jaw;g.visible=false;g.scale.setScalar(1.25);g.rotation.order='YXZ';scene.add(g);return g;}
/* the only part you usually see */
function seaFin(){const m=dmbMesh(b=>{const q=[[0,-.5,.42],[0,-.5,-.55],[0,.55,.30],[0,.62,.38]];b.tri(q[0],q[1],q[2],0x55606a);b.tri(q[0],q[2],q[3],0x4a545e);for(const s of[-1,1])b.quad([s*.07,-.5,.2],[s*.05,-.5,-.5],[0,.5,.25],[0,.55,.33],0x5a656f);const t=[[0,-.45,2.3],[0,-.45,1.95],[0,.18,2.32]];b.tri(t[0],t[1],t[2],0x55606a);});m.visible=false;m.scale.setScalar(1.7);scene.add(m);return m;}
function seaTake(){const S=YSEA,T=S.type;S.go=null;S.tip=0;S.type='';S.w=0;if(S.shark)S.shark.visible=false;const o=dmrdMine(),b=dmbMine(),y=yaAboard();if(dmbOn())clockOff('left');if(o)dmrdLeave();DMRD.land=null;
  /* she's towed home, whoever's she is */if(b){const B=DMBT.berth[b.i];b.x=B[0];b.z=B[1];b.yaw=B[2];b.v=b.vx=b.vz=0;b.home=true;b.by=null;b.tr.length=0;}if(y){const B=YAB[y.i];y.x=B[0];y.z=B[1];y.yaw=B[2];y.v=y.vx=y.vz=0;y.tied=B;y.home=true;y.auto=null;}YA.on=-1;SWM.on=false;$('flash').style.opacity=0;faint(T||'storm',true);}
function seaTick(dt,live){const S=YSEA,x=bodyX(),z=bodyZ(),o=dmrdMine(),b=o&&o.k==='b'?dmbMine():null,y=yaAboard(),sw=SWM.on&&P.foot,at=b||y||sw;
  if(!S.fin){S.fin=seaFin();S.shark=seaShark();}
  if(S.go){const g=S.go;g.t+=dt;const c=camera.matrixWorld.elements;for(const k in keys)keys[k]=false;
    if(S.type==='shark'){const m=S.shark,u=clamp(g.t/1.35,0,1),fx=-Math.sin(g.a),fz=-Math.cos(g.a),r=lerp(10,3.9,smooth(.05,1,u));m.visible=true;m.position.set(c[12]+fx*r,lerp(-3.2,c[13]-1.45,smooth(0,.7,u))+.35*Math.sin(u*3.1),c[14]+fz*r);m.rotation.set(lerp(.75,.20,u),g.a+Math.PI,0);m.jaw.rotation.x=-lerp(.1,.75,smooth(.2,.7,u))*(1-.9*smooth(.90,1,u));if(!g.s&&u>.25){g.s=1;splashAt(m.position.x,m.position.z,2.4);sfx('splash',1);}$('flash').style.opacity=0;}
    else{S.tip=1.15*smooth(.1,1.3,g.t);if(!g.s){g.s=1;STORM.fl=1;sfx('splash',1);sfx('crash',.5);$('flash').style.opacity=.6;}else $('flash').style.opacity=Math.max(0,.6-g.t*1.5);if(b){b.g.rotation.z+=S.tip;}}
    if(g.t>1.4)seaTake();return;}
  let e=at?seaEdge(x,z):1e4;if(sw)e=Math.min(e,(430-dmbOff(x,z))*1.6);if(x<DMB.x0||x>DMB.x1||z<-9000)e=1e4;
  const east=DMB.x1-390-x<Math.min(x-DMBT.x0-90,DMBT.z1-90-z);if(at&&live&&e<760&&!S.type){S.type=east&&!sw?'guard':y?'storm':sw?'shark':shiftHash(Math.floor(W.day*24+W.hour)+'sea')%2?'storm':'shark';S.w=0;}
  if(S.type&&(e>980||!at)){S.type='';S.w=0;}
  if(S.type&&live){const n=e<170?3:e<430?2:1;if(n>S.w){S.w=n;const q=SEAX[n-1];S.type==='guard'?toast('Yunhai Coast Guard',SEAG[n-1]):toast(q[0],q[1][S.type]);HINT.t=4.5;sfx('order-bell',.5);}}
  const k=S.type&&S.type!=='guard'?S.type==='storm'?smooth(720,140,e):.30*smooth(720,140,e):0;SEAK.k+=clamp(k-SEAK.k,-dt*.30,dt*.35);if(SEAK.k<.002&&!k)SEAK.k=0;
  /* it goes round you, and the circles get smaller */
  const f=S.fin;f.visible=S.type==='shark'&&e<600;if(f.visible){const r=lerp(7,34,smooth(0,600,e));S.a+=dt*Math.min(1.1,9/r);const X=x+Math.sin(S.a)*r,Z=z+Math.cos(S.a)*r;f.position.set(X,.10+.10*Math.sin(S.a*5),Z);f.rotation.y=S.a-Math.PI/2;if(Math.random()<dt*7)puff(X,.08,Z,.18,.3,.3,.7,1);}
  /* their cutter keeps between you and home */
  if(S.type==='guard'&&e<620){const m=S.cut||(S.cut=seaCutter()),tx=x+Math.max(38,Math.min(150,e*.35+36)),tz=z+16*Math.sin(FX.time.value*.21);if(!m.visible){m.visible=true;m.position.set(tx+90,0,tz-60);}const q=1-Math.exp(-dt*.7);m.position.x+=(tx-m.position.x)*q;m.position.z+=(tz-m.position.z)*q;m.position.y=.05+.06*Math.sin(FX.time.value*1.1);m.rotation.set(0,turn_(m.rotation.y,.35,q),.02*Math.sin(FX.time.value*.9));}else if(S.cut)S.cut.visible=false;
  if(S.type==='guard'&&e<=0&&live&&!S.w0){S.w0=1;const V=b||y;blackout(()=>{S.w0=0;S.type='';S.w=0;if(!V)return;V.x=DMB.x1-390-1100;V.yaw=Math.PI/2;V.v=V.vx=V.vz=0;V.auto=null;V.tr.length=0;if(YA.on>=0){const p=(V.g.position.set(V.x,V.y,V.z),V.g.rotation.y=V.yaw,V.oy=V.yaw,V.g.updateMatrixWorld(),yaAt(V,YA.lx,YA.y,YA.lz));FT.x=YA.wx=p.x;FT.z=YA.wz=p.z;}toast('Yunhai Coast Guard','"There. That way is Dalmalio. They have lunch. Go well."');});return;}
  if(S.type==='guard')return;
  if(e<=0&&live&&at&&S.type&&!FNT.on&&!boardOpen&&!phoneOpen)S.go={t:0,a:FT.yaw,s:0};}
