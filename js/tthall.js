/* ---------- Halumeca Town Hall ----------
   Its front, its arms, what's on its walls and what its visitor information has to say: the rest is the same as the other halls'
   (js/townhall.js, hallroom.js, hallwork.js). Always loaded, but everything heavy waits its turn: the walls come with townhall.js, and the
   thatch, the paint and the posts with Tortanya's own kit (js/ttrooms.js), as thHallTop. */
/* the arms: a sun, a tall hat of a roof, and something with horns looking pleased about it */
function thArms(c,x,y,s){c.save();c.translate(x,y);c.scale(s/100,s/100);const P=(f,L)=>{c.fillStyle=f;c.beginPath();L.forEach(q=>c.lineTo(q[0],q[1]));c.closePath();c.fill();};
  c.beginPath();c.moveTo(-38,-44);c.lineTo(38,-44);c.lineTo(38,8);c.quadraticCurveTo(36,38,0,50);c.quadraticCurveTo(-36,38,-38,8);c.closePath();c.fillStyle='#1f6f74';c.fill();c.lineWidth=4;c.strokeStyle='#e2a22e';c.stroke();c.save();c.clip();c.fillStyle='#e2a22e';for(let i=0;i<14;i++){const a=i/14*6.283;c.beginPath();c.moveTo(Math.cos(a-.12)*15,-20+Math.sin(a-.12)*15);c.lineTo(Math.cos(a)*27,-20+Math.sin(a)*27);c.lineTo(Math.cos(a+.12)*15,-20+Math.sin(a+.12)*15);c.fill();}c.beginPath();c.arc(0,-20,13,0,7);c.fill();
  c.fillStyle='#b24a2a';c.fillRect(-40,16,80,40);for(let i=-3;i<4;i++)P(i%2?'#efe0bd':'#e2a22e',[[i*13-6.5,16],[i*13+6.5,16],[i*13,25]]);c.restore();
  c.fillStyle='#efe0bd';c.beginPath();c.ellipse(0,4,11,16,0,0,7);c.fill();c.strokeStyle='#efe0bd';c.lineWidth=5;c.lineCap='round';for(const e of[-1,1]){c.beginPath();c.moveTo(e*7,-8);c.quadraticCurveTo(e*26,-12,e*22,-30);c.stroke();c.beginPath();c.ellipse(e*15,0,6,3,e*.3,0,7);c.fill();}c.fillStyle='#3a2418';for(const e of[-1,1]){c.beginPath();c.arc(e*4.5,1,2,0,7);c.fill();c.beginPath();c.arc(e*3,14,1.4,0,7);c.fill();}c.strokeStyle='#3a2418';c.lineWidth=1.6;c.beginPath();c.arc(0,13,5,.4,2.7);c.stroke();c.restore();}

/* walls, doorway and steps; the windows on the sides and the back */
HALLFRONT.yunhai=ykHallFront;      /* Lanshu's: js/yu/yukit.js */
HALLFRONT.tortanya=(H,g,p,W,l)=>{const{HW,HD}=TH,OC=0xd9a05c,T=6.9,WD=0x6b4c30;hallSteps(p,H,0xb98458,0xa8744c);hallShell(p,T,OC,3,H);
  const sh=(x,y,w,h,D)=>{p.st(5);for(const s of[-1,1])p.cbox(x+s*(w/2+.05),y+h/2,D+.05,.16,h+.1,.16,WD,true);for(const v of[-.05,h+.05])p.cbox(x,y+v,D+.06,w+.42,.16,.22,WD,true);p.cbox(x,y+h/2,D+.05,.05,h,.06,WD,true);p.cbox(x,y+h*.55,D+.05,w,.05,.06,WD,true);};
  for(const r of[1,-1])for(const z of[-5,0,5])hallWin(p,W,r*Math.PI/2,HW,z,1.3,1.15,1.7,sh);for(const x of[-7.5,-2.6,2.6,7.5])hallWin(p,W,Math.PI,HD,x,1.3,1.15,1.7,sh);
  /* the front's own frames */
  for(const s of[-1,1])for(const x of TH.WX){const c=s*x;p.st(5);for(const e of[-1,1])p.cbox(c+e*.86,2.15,HD+.05,.18,2.5,.16,WD,true);p.cbox(c,3.42,HD+.07,2.1,.2,.22,WD,true);p.cbox(c,.90,HD+.09,2.1,.16,.26,WD,true);}
  p.st(5);for(const s of[-1,1])p.bx(s*1.12,s*1.44,0,3.1,HD,HD+.18,WD);p.bx(-1.7,1.7,2.97,3.3,HD,HD+.22,WD);
  for(const x of[-6.9,-4.5,-2.0,2.0,4.5,6.9])addCirc(...hallW(H,x,HD+3.25),.22);
  for(const s of[-1,1])l.bx(s*2.0-.09,s*2.0+.09,2.36,2.62,HD+3.02,HD+3.20,0xffffff);
  soon({land:'tortanya',x:H.x,z:H.z,r:2600,must:200},function*(){thHallTop(H,g);yield;thHallBits(H);yield;thLawn({x:H.x,z:H.z},25);});};
/* everything on it that's Tortanya's own: drawn with the town's paint */
function thHallTop(H,g){const{HW,HD}=TH,p=new GB(true),T=6.9,sd=.3318,Z=HD+3.25;p.fd=[0,0,0,0];
  /* painted bands all the way round, a dark foot, and big steps of colour up the corners */
  const R=(e)=>ttPath(HW+e,HD+e,.06+e,2);TTK.ring(p,R(.05),R(.05),4.35,5.05,0xffffff,2,sd,0,1);TTK.ring(p,R(.05),R(.05),6.25,6.9,0xffffff,2,.71,0,1);TTK.ring(p,R(.04),R(.04),5.05,6.25,0xc8743f,1,sd);
  for(const[a,b,z0,z1]of[[-HW-.12,-1.5,HD,HD+.14],[1.5,HW+.12,HD,HD+.14],[-HW-.12,HW+.12,-HD-.14,-HD],[-HW-.14,-HW,-HD,HD],[HW,HW+.14,-HD,HD]])TTK.box(p,a,-1.6,z0,b,.72,z1,0x8f4327,1,sd);
  for(const x of[-1,1])for(const z of[-1,1])for(let k=0;k<4;k++){const o=1.15-k*.24,y0=[-1.6,1.9,3.9,5.6][k],y1=[1.9,3.9,5.6,7.35][k],w=1.35-k*.12,B=(x0,x1,z0,z1)=>{const X0=Math.min(x*x0,x*x1),X1=Math.max(x*x0,x*x1),Q0=Math.min(z*z0,z*z1),Q1=Math.max(z*z0,z*z1);TTK.box(p,X0,y0,Q0,X1,y1,Q1,[0xb9583a,0xc8743f,0xd99a4c,0xefdcb4][k],1,sd+k*.1);TTK.box(p,X0-.05,y1-.16,Q0-.05,X1+.05,y1,Q1+.05,TTPAINT[k],0,0);};B(HW-w,HW+o,HD-.04,HD+o);B(HW-.04,HW+o,HD-w,HD-.04);}
  for(const x of[-1,1])for(const z of[-1,1])p.tube([x*(HW+.1),7.3,z*(HD+.1)],[x*(HW+.1),8.4,z*(HD+.1)],.30,.08,10,0xefe0bd,true);
  /* the roof: high, thick and visible from the market */
  thThatch(p,null,0,{x:0,z:0,hw:HW+1.5,hd:HD+1.5,y:7.0,m:.80,sd,r:.22,n:5,courses:9});
  /* a porch the width of the steps, on six carved posts */
  thGable(p,null,0,{x0:-7.7,x1:7.7,z0:HD-4.3,z1:HD+4.4,y:3.75,m:.27,sd:.61,front:1});for(const s of[-1,1]){const x=s*7.68;for(const q of[1,-1])p.tri(...(q*s>0?[[x,3.85,HD+4.3],[x,3.85,HD],[x,4.95,HD]]:[[x,3.85,HD],[x,3.85,HD+4.3],[x,4.95,HD]]),0xc8a262,[[0,0,8,sd],[4.3,0,8,sd],[4.3,1.1,8,sd]]);}
  p.tube([-7.6,3.78,Z],[7.6,3.78,Z],.16,.16,8,0x5e452c,true);
  [-6.9,-4.5,-2.0,2.0,4.5,6.9].forEach((x,i)=>{const y=q=>q;p.tube([x,-.02,Z],[x,.28,Z],.30,.26,10,0x9a7050,true);p.tube([x,.28,Z],[x,.55,Z],.17,.25,10,0x6b4c30);p.tube([x,.55,Z],[x,1.0,Z],.25,.14,10,0x7a5838);for(let k=0;k<5;k++)p.tube([x,1.0+k*.17,Z],[x,1.15+k*.17,Z],.165,.165,10,TTPAINT[(k+i)%4]);p.tube([x,1.0,Z],[x,2.9,Z],.14,.13,10,0x6b4c30);p.tube([x,2.55,Z],[x,2.85,Z],.13,.24,10,0x7a5838);p.tube([x,2.85,Z],[x,3.10,Z],.24,.13,10,0x7a5838);p.tube([x,3.10,Z],[x,3.75,Z],.13,.22,10,0x6b4c30);for(const e of[-1,1])p.tube([x,3.2,Z],[x+e*.8,3.72,Z],.06,.06,6,0x6b4c30);});
  for(const s of[-1,1]){const x=s*2.0;p.tube([x,2.62,HD+3.11],[x,2.74,HD+3.11],.13,.03,8,0x4a3420,true);p.tube([x,2.32,HD+3.11],[x,2.37,HD+3.11],.13,.13,8,0x4a3420,true);}
  /* a sun round the clock, over the porch */
  for(let i=0;i<20;i++){const a=i/20*6.283,q=k=>[Math.cos(a+k)*1.02,5.95+Math.sin(a+k)*1.02,HD+.16],R2=i%2?1.75:1.42;p.tri(q(-.14),q(.14),[Math.cos(a)*R2,5.95+Math.sin(a)*R2,HD+.16],i%2?0xe2a22e:0xb24a2a);}
  /* benches in the shade, jars, a stone to put requests under */
  for(const s of[-1,1]){const x=s*4.6;TTK.box(p,x-1.5,.0,HD+.16,x+1.5,.46,HD+.62,0xb98458,1,.2);for(const u of[-1,0,1])p.seat(x+u*.95,HD+.36,Math.PI,.48,true);thJar(p,s*7.25,0,HD+.65,1.25,s>0?0x1f7f7c:0xb4582f);thJar(p,s*6.5,0,HD+.5,.8,s>0?0xb4582f:0x2c3f8f);addRect(...hallW(H,x,HD+.39),1.5,.24,H.rot);addCirc(...hallW(H,s*7.0,HD+.6),.55);}
  const m=new THREE.Mesh(p.build(),ttMat);m.castShadow=m.receiveShadow=true;g.add(m);m.updateMatrixWorld(true);
  const q=[],m2=new THREE.Mesh(new THREE.PlaneGeometry(7.2,.86),ttBoard([['HALUMECA TOWN HALL','',.62]],7.2,.86));m2.position.set(0,3.42,Z+.22);g.add(m2);m2.material.userData.hall=1;hallClock(g,.98,0,5.95,HD+.19,0,1);
  {const b=new HallGB();for(const s of[-1,1])hallMast(b,s*9.4,-.6,8.6,HD+4.4,'tortanya',2.1,1.2,g);const k=new THREE.Mesh(b.build(),hallMat);g.add(k);for(const s of[-1,1])addCirc(...hallW(H,s*9.4,HD+4.4),.12);}g.updateMatrixWorld(true);
  for(const o of m.geometry.seats||[]){const[x,y,z,a,op]=o,[X,Zz]=hallW(H,x,z);SEATS.push({x:X,y:H.y+y-.475,z:Zz,yaw:a+H.rot,open:op});}}

/* inside: what's on the walls instead of mayors */
function thHallBits(H){const s=H.s,g=H.sh.inner,X1=TH.HW-TH.I,Z1=TH.HD-TH.I,CH=TH.CH,b=new Room();
  THF.discs(b,-s*(X1-.03),2.55,-4.6,s*Math.PI/2,9,3);HF.pic(b,g,thView(1),1.3,-s*(X1-.04),2.5,-6.5,s*Math.PI/2);
  for(const[x,z]of[[-2.2,.2],[2.2,.2],[0,3.6]])THF.lantern(b,x,3.35,z,CH,0x6a4426);for(const[x,z]of[[-8.2,2.4],[8.2,.2],[-7.4,-5.6],[7.4,-5.6]])THF.gourd(b,x,3.3,z,CH);
  /* the animals, in order of height. The short ones have complained */
  THF.carving(b,-s*3.4,0,6.9,-s*.6+Math.PI,1.9,0xb87a40);THF.carving(b,-s*2.55,0,7.05,-s*.4+Math.PI,1.35);THF.carving(b,-s*1.95,0,7.12,-s*.3+Math.PI,.9,0xa8682f);b.solids.push([Math.min(-s*3.7,-s*1.7),Math.max(-s*3.7,-s*1.7),6.6,7.4]);
  THF.basket(b,s*3.2,7.0,1.3,0);THF.basket(b,s*2.4,7.15,.9,2);THF.basket(b,s*9.9,.45,1.0,1);
  /* painted zigzags along the top of the wall */
  b.st(0);for(const e of[-1,1])for(let i=0;i<24;i++){const z=-Z1+.05+i*(Z1*2-.1)/24,w=(Z1*2-.1)/24,x=e*(X1-.012),P=(u,y)=>[x,y,z+(e>0?w-u*w:u*w)];b.tri(P(0,3.86),P(1,3.86),P(.5,4.22),i%2?0x1f7f7c:0xb24a2a);b.tri(P(1,4.24),P(0,4.24),P(.5,3.88),i%2?0xe2a22e:0xefe0bd);}
  for(let i=0;i<36;i++){const w=X1*2/36,x=-X1+i*w;b.tri([x,3.86,-Z1+.012],[x+w,3.86,-Z1+.012],[x+w/2,4.22,-Z1+.012],i%2?0x1f7f7c:0xb24a2a);b.tri([x+w,4.24,-Z1+.012],[x,4.24,-Z1+.012],[x+w/2,3.88,-Z1+.012],i%2?0xe2a22e:0xefe0bd);}
  g.add(new THREE.Mesh(b.build(),homeMat({ch:CH,amb:HALLSTY.tortanya.amb,lamp:0xffe0b0,lamps:[[0,3.5,1.2,1.15],[-s*8.3,2.9,0,.95],[s*8.3,2.7,4.9,.85],[0,3.4,6.4,.6],[-s*7,3.1,-6.4,.8]],win:[[-8.2,2.1,7.2,1],[0,1.6,7.3,1.1],[8.2,2.1,7.2,1]]})));for(const q of b.solids)shellSolid(H.sh,q);}

Object.assign(HALLINFO,{tortanya:{get:'No visa. West along the A8 or the A2, with a full tank and some water.',map:'Tortanya',motto:'mostly not finished yet',
  hello:'"You found us! Sit down, drink something. The map\'s right about the big things."',
  away:'"Tortanya! One town, then nothing, then everything. Take water, and tell somebody where you\'re going."',
  tip:'"Any of these. But one at a time, and be back before dark. The animals have right of way. So has the road, if you find it."',
  about:['Tortanya is grass, then a cliff, then a canyon, then trees until further notice. Most of it hasn\'t been counted.','Halumeca is the town. All of it. If you can hear the market you\'re in the middle, and if you can\'t, you\'ve left.','Phones and radios give up a little way west. People don\'t mind. The conversations are longer.'],
  special:[
   {t:'The market',w:'Fruit, cloth, opinions',s:'Straight out of the front door and mind the baskets. Eat something you can\'t name.',icon:'mall',at:[-3411,-9000],name:'Halumeca market'},
   {t:'Kiroto Gate',w:'The safari park',s:'Where the good road ends. The rangers know who\'s about today, and which of them is in a mood.',icon:'trail',find:/^Kiroto Gate/},
   {t:'The Kiroto Reserve',w:'By bus only',s:'Two gates, eight seats and a lion who thinks he owns the road. The bus goes from the ranger station.',icon:'trail',at:[-5546,-5262],name:'The safari bus'},
   {t:'The Kiroto huts',w:'Thatch, a veranda, visitors',s:'Six huts by the safari trail. All for sale, all open. Sit on the veranda, keep still, and see who comes by.',icon:'home',at:[-6320,-5170],name:'The Kiroto huts'},
   {t:'The Long Look',w:'The falls, from a safe distance',s:'The top of the road. You can see Oyemara from here, and hear her from further than that.',icon:'sight',find:/^The Long Look/},
   {t:'The Hundred Planks',w:'A bridge. There are 640',s:'Over the canyon, on ropes. Walking pace, please. It laughs back.',icon:'sight',at:[-9493,-9420],name:'The Hundred Planks'},
   {t:'The Stair',w:'Down to the pool under the falls',s:'A trail with a lot of corners in it. At the bottom there\'s a beach, a great deal of spray, and the start of the river.',icon:'trail',at:[-9930,-9550],name:'The Stair'},
   {t:'Lake Memequa',w:'A camp at the end of the trail',s:'Through the trees until they stop. Mist in the morning, frogs all night.',icon:'beach',find:/^Lake Memequa/},
   {t:'The Curtain',w:'A waterfall with a back',s:'The small one. You can walk round behind it, and you\'ll want to.',icon:'sight',find:/^The Curtain/},
   {t:'Quemataya valley',w:'Something very old',s:'Further than most people go. There\'s a pyramid. Nobody knows who left it there. It wasn\'t us, we\'d have finished it.',icon:'castle',find:/^Quemataya/},
   {t:'The Long Verandah',w:'A bed, a net, breakfast',s:'The guest house. Four rooms, one veranda, and a breakfast that goes on until you stop it.',icon:'hotel',find:/^The Long Verandah/}]}});
