/* ---------- Tortanya: inside its café, its garage and its depot ----------
   Fetched with the country. The three are ordinary shells (buildings.js): walls, door, counter and desk stay where the game expects them, and only
   what's in the room is ours. THFUR[name] furnishes one in place of the usual; THFIN (ttlife.js) has its floor, walls and lamps.
     thSaid()      somebody behind a counter speaks up about a second after you walk in (THFOLK, ttlife.js: who, and what they say)
     THSHOW        where the bikes for sale stand in the garage */
const thRail2=(b,x0,x1,y,z,c)=>{b.st(7);b.tube([x0,y,z],[x1,y,z],.03,.03,7,c||THC.wood,true);};
/* a counter of painted clay with a slab of timber on it, in the place all of them have theirs */
function thCounter(b,c,ks){b.st(5);b.box(-4,0,-4.45,4,1.02,-3.55,c);b.st(0);for(let i=0;i<20;i++){const u=-3.8+i*.4,z=-3.544,C=ks[i%ks.length];b.quad([u-.18,.56,z],[u,.30,z],[u+.18,.56,z],[u,.82,z],C);b.quad([u-.08,.56,z+.004],[u,.44,z+.004],[u+.08,.56,z+.004],[u,.68,z+.004],ks[(i+1)%ks.length]);}b.box(-4,.02,-3.552,4,.14,-3.53,0x7a3a22);b.st(7);b.box(-4.12,1.02,-4.55,4.12,1.10,-3.42,0x8a5c34,true);b.shade(0,-3.7,8.9,2.2,.6);}
/* poles across under the ceiling with reed between, so that it isn't an office */
function thCeil(b){b.st(3);for(let i=0;i<24;i++)b.quad([-8.36,4.12,-6.36+i*.53],[8.36,4.12,-6.36+i*.53],[8.36,4.12,-5.83+i*.53],[-8.36,4.12,-5.83+i*.53],i%2?0xb08a52:0xa07c48);b.st(7);for(let i=0;i<9;i++){const x=-7.6+i*1.9;b.tube([x,4.02,-6.36],[x+.05*Math.sin(i*2),4.02,6.36],.075,.065,8,0x6b4c30);}}
const thSign=(g,t,s,w,h,x,y,z,rot,bg)=>picMesh(g,canTex(1024,Math.round(1024*h/w),(q,W,H)=>{q.fillStyle=bg||'#1f6f74';q.fillRect(0,0,W,H);q.fillStyle='#e2a22e';for(let i=0;i<32;i++)for(const y of[0,H]){q.beginPath();q.moveTo(i*32,y);q.lineTo(i*32+32,y);q.lineTo(i*32+16,y?H-18:18);q.fill();}q.textAlign='center';q.textBaseline='middle';q.fillStyle='#f6e8c8';let f=H*(s?.42:.56);do q.font='800 '+f+'px Rubik, sans-serif';while(q.measureText(t).width>W-90&&--f>12);q.fillText(t,W/2,H*(s?.40:.53));if(s){let k=H*.18;do q.font='600 '+k+'px Rubik, sans-serif';while(q.measureText(s).width>W-90&&--k>10);q.fillStyle='#ffd98a';q.fillText(s,W/2,H*.73);}}),w,h,x,y,z,rot||0);
/* what's chalked up behind a counter */
const thChalk=(g,L,w,h,x,y,z)=>picMesh(g,canTex(512,Math.round(512*h/w),(q,W,H)=>{q.fillStyle='#3a2a22';q.fillRect(0,0,W,H);q.strokeStyle='#8a5c34';q.lineWidth=18;q.strokeRect(0,0,W,H);q.textAlign='center';q.textBaseline='middle';L.forEach((t,i)=>{q.fillStyle=i?'#f4e8d0':'#e2a22e';let f=i?44:54;do q.font=(i?'600 ':'800 ')+f+'px Rubik, sans-serif';while(q.measureText(t).width>W-70&&--f>10);q.fillText(t,W/2,H*(i+.72)/(L.length+.45));});}),w,h,x,y,z,0);

/* ================= The Second Cup ================= */
THFUR['The Second Cup']=function*(b,g,r,rn){const cs=[THC.red,THC.cream,THC.teal,THC.gold];
  thCeil(b);thCounter(b,0xd99a4c,[THC.teal,THC.cream,THC.red]);
  yield;b.m=null;
  /* the pots: clay, round-bellied, on a bed of embers let into the counter. The till's a wooden box */
  b.st(5);b.box(-3.5,1.10,-4.28,-1.7,1.20,-3.78,0x9a4a2a,true);b.st(6);for(let k=0;k<11;k++)b.ball(-3.38+k*.156,1.205,-4.03+Math.sin(k*2.1)*.13,.05,k%2?0xff7a2a:0xd8481a,.028);for(let k=0;k<3;k++){const x=-3.15+k*.55,z=-4.03;b.st(5);b.tube([x,1.22,z],[x,1.34,z],.07,.135,14,0x5a2c1c);b.tube([x,1.34,z],[x,1.45,z],.135,.05,14,0x5a2c1c);b.tube([x,1.45,z],[x,1.60,z],.042,.05,10,0x6a3624);b.st(3);b.tube([x,1.60,z],[x,1.635,z],.036,.03,8,0xc8a262,true);b.st(5);b.tube([x+.10,1.36,z],[x+.22,1.47,z],.026,.012,7,0x5a2c1c);b.tube([x-.10,1.40,z],[x-.20,1.50,z],.017,.017,6,0x5a2c1c);b.tube([x-.20,1.50,z],[x-.045,1.55,z],.017,.017,6,0x5a2c1c);}
  b.st(7);b.box(-.35,1.10,-4.2,.15,1.32,-3.85,0x7a4a28);b.box(-.37,1.32,-4.22,.17,1.35,-3.83,0x5e3820,true);b.st(9);b.ball(-.1,1.22,-3.835,.022,0xd8a63c);
  yield;b.m=null;
  /* little cups with no handles, in towers; things to eat under a gauze dome */
  for(let k=0;k<4;k++)for(let j=0;j<3+k%2;j++){b.st(0);b.tube([.55+k*.16,1.10+j*.045,-3.95],[.55+k*.16,1.16+j*.045,-3.95],.032,.05,10,[THC.cream,THC.teal,THC.gold,THC.red][(k+j)%4]);}
  foodAt(g,'bread',1.75,1.10,-4.0,.34);foodAt(g,'pie',2.35,1.10,-3.95,.28);foodAt(g,'cake',2.9,1.10,-4.02,.28);TTKb.bowl(b,3.5,1.10,-3.95,.20,[0xe08a1e,0xc8321e,0xe8c030]);
  yield;b.m=null;
  /* behind: a tiled strip, shelves of gourds and tins, sacks of beans, the menu */
  b.st(8);b.quad([-6.4,.9,-6.33],[6.4,.9,-6.33],[6.4,1.5,-6.33],[-6.4,1.5,-6.33],0x5f9f9a);b.st(5);b.box(-6.2,0,-6.35,6.2,.88,-5.85,0xc8743f);b.st(7);b.box(-6.3,.88,-6.36,6.3,.94,-5.8,0x8a5c34);
  for(const s of[-1,1])for(const y of[1.75,2.30]){const x0=s<0?-6.1:2.9,x1=s<0?-2.9:6.1;b.st(7);b.box(x0,y,-6.36,x1,y+.045,-6.02,THC.wood,true);for(let x=x0+.14;x<x1-.1;x+=.20+rn()*.09){const q=rn(),Y=y+.045,z=-6.18;b.st(0);if(q<.35){b.ball(x,Y+.09,z,.085,0xc8843c,.09);b.tube([x,Y+.16,z],[x+.02,Y+.27,z],.024,.012,6,0xb8743a);}else if(q<.7){const h=.13+rn()*.08,C=[THC.clay,THC.cream,THC.teal,0x9a4a2a][Math.floor(rn()*4)];b.tube([x,Y,z],[x,Y+h*.6,z],.045,.075,10,C);b.tube([x,Y+h*.6,z],[x,Y+h,z],.075,.045,10,C,true);}else{const C=[THC.red,THC.teal,THC.gold,THC.blue][Math.floor(rn()*4)];b.st(9);b.tube([x,Y,z],[x,Y+.18,z],.06,.06,12,C,true);b.st(0);b.tube([x,Y+.06,z],[x,Y+.12,z],.0612,.0612,12,0xf4e8d0);}}}
  thChalk(g,['POURED','Clay pot coffee  £2','Red tea  £1','Melon water  £2','Never a third'],1.75,1.45,-1.35,2.45,-6.33);thChalk(g,['EATEN','Flat bread and egg  £4','Peanut stew  £5','Honey cake  £3','Whatever that is  £2'],1.75,1.45,.75,2.45,-6.33);
  for(let k=0;k<4;k++){const x=4.7+(k%2)*.55,z=-4.9+(k>>1)*.6;b.st(3);b.tube([x,0,z],[x,.34,z],.22,.27,12,0xc0a070);b.tube([x,.34,z],[x,.52,z],.27,.20,12,0xc0a070);b.st(0);b.ball(x,.52,z,.19,0x3a2216,.05);}b.solids.push([4.45,5.55,-5.2,-4.0]);
  yield;b.m=null;
  /* one long table, because he says people who drink alone buy one cup; low tables on mats in the corners */
  b.st(7);b.box(-2.6,.70,.55,2.6,.76,1.55,0x9a6a40,true);for(const x of[-2.3,0,2.3])for(const z of[.7,1.4])b.tube([x,0,z],[x,.70,z],.06,.05,8,THC.dark);b.st(0);b.box(-2.62,.71,.53,2.62,.735,1.57,THC.teal);b.solids.push([-2.6,2.6,.55,1.55]);b.shade(0,1.05,6,2.6,.55);
  for(const s of[-1,1])for(let k=0;k<4;k++)THF.stool(b,-1.95+k*1.3,1.05+s*.82,s>0?0:Math.PI,k%2?0x7a5434:THC.wood);
  for(const x of[-1.7,.4,1.9]){b.st(5);b.tube([x,.76,1.0],[x,.88,1.0],.06,.11,12,0x5a2c1c);b.tube([x,.88,1.0],[x,1.02,1.0],.11,.035,12,0x5a2c1c,true);for(let k=0;k<3;k++){const a=k*2.1+x;b.st(0);b.tube([x+Math.cos(a)*.24,.76,1.0+Math.sin(a)*.24],[x+Math.cos(a)*.24,.82,1.0+Math.sin(a)*.24],.03,.045,10,[THC.cream,THC.gold,THC.teal][k]);}}
  for(const[s,z]of[[-1,-1.4],[1,-1.4],[-1,3.9],[1,3.9]]){const x=s*6.5;THF.mat(b,x-1.45,x+1.45,z-1.35,z+1.35,[cs[(z>0?1:0)+(s>0?2:0)],THC.cream,THC.gold,THC.blue],1);THF.table(b,x,z,.42,0,0x9a6a40);THF.sling(b,x+s*1.0,z,-s*Math.PI/2,s>0?THC.teal:THC.red);THF.sling(b,x-s*.15,z+(z>0?1.02:-1.02),z>0?Math.PI:0,s>0?THC.gold:THC.blue);b.solids.push([x+s*1.0-.35,x+s*1.0+.35,z-.35,z+.35]);foodAt(g,'cup-tea',x+.12,.75,z+.05,.12,z);foodAt(g,z>0?'plate':'cup-tea',x-.14,.75,z-.1,z>0?.2:.12,1);THF.gourd(b,x,2.15,z,4.0);}
  yield;b.m=null;
  /* the board game: it's been going since spring */
  {const x=-6.5,z=-1.4;b.st(7);b.box(x-.20,.742,z-.20,x+.20,.765,z+.20,0xc89048,true);b.st(0);for(let i=0;i<16;i++){const u=x-.15+(i%4)*.10,v=z-.15+(i>>2)*.10;b.tube([u,.766,v],[u,.768,v],.034,.034,8,0x5e3820,true);if((i*7)%3)b.ball(u,.778,v,.017,i%2?THC.cream:0x2a1c14,.014);}}
  for(const[s,z,k]of[[-1,1.3,0],[1,1.3,4],[-1,-4.3,2]]){HF.pic(b,g,thView(k),1.25,s*8.30,2.25,z,-s*Math.PI/2);}THF.discs(b,8.32,2.3,-4.2,-Math.PI/2,5,3);THF.discs(b,8.32,2.2,4.4,-Math.PI/2,4,8);THF.discs(b,-8.32,2.2,4.4,Math.PI/2,5,6);
  for(const x of[-2.2,0,2.2])THF.lantern(b,x,2.55,1.05,4.05,x?0x6a4426:0xb87a40);for(const x of[-2.6,2.6])THF.gourd(b,x,2.35,-3.6,4.05);
  THF.carving(b,8.0,0,-6.0+.35,-2.2,1.5);b.solids.push([7.6,8.4,-6.1,-5.2]);for(const s of[-1,1]){THF.basket(b,s*2.0,5.9,1.1,s<0?0:2);b.solids.push([s*2.0-.28,s*2.0+.28,5.6,6.2]);}THF.mat(b,-.85,.85,3.6,6.1,cs);
  b.people.push(look(rn,{kind:'staff',her:0,top:0x8a3a6a,leg:0x3a2a22,hair:0xb8b4aa,skin:.84,size:1.02,x:-.5,z:-5.05,yaw:Math.PI,pose:3}),look(rn,{kind:'casual',top:0xe2a22e,leg:0x2c3f8f,hair:0x120e0c,skin:.88,x:-7.42,y:-.05,z:-1.4,yaw:-Math.PI/2,pose:10}),look(rn,{kind:'casual',top:0x1f7f7c,leg:0x6a5a44,skin:.72,x:-.65,y:-.02,z:1.87,yaw:0,pose:10}),look(rn,{kind:'casual',top:0xc8452c,leg:0x2a2a30,skin:.80,x:.65,y:-.02,z:.23,yaw:Math.PI,pose:11}));
};

/* ================= Halumeca Motors ================= */
const THSHOW={at:[[6.15,-3.55,1.95],[6.15,-.75,1.95],[6.15,2.15,1.95]],g:null,n:0};
THFUR['Halumeca Motors']=function*(b,g,r,rn){const cs=[THC.red,THC.cream,THC.teal,THC.gold];
  thCeil(b);thCounter(b,0x1f7f7c,[THC.gold,THC.red,THC.cream]);
  b.st(7);b.box(-.3,1.10,-4.2,.2,1.32,-3.85,0x7a4a28);b.box(-.32,1.32,-4.22,.22,1.35,-3.83,0x5e3820,true);b.st(9);b.tube([1.3,1.10,-4.0],[1.3,1.12,-4.0],.18,.18,18,0x8a9096,true);for(let k=0;k<5;k++)b.tube([1.2+k*.05,1.13,-4.05+k%2*.07],[1.2+k*.05,1.17,-4.05+k%2*.07],.014,.014,6,0xc8ccd0,true);foodAt(g,'mug',2.6,1.10,-3.9,.12);b.st(0);b.box(-2.5,1.10,-4.2,-2.1,1.125,-3.85,0xf0e6cc);b.box(-2.48,1.125,-4.18,-2.08,1.135,-3.83,0xe8dcc0);
  thSign(g,'Halumeca Motors','IT WENT WHEN WE HAD IT',4.8,1.15,0,3.1,-6.33);
  yield;b.m=null;
  /* the tool wall: every tool has its outline painted behind it, and about half of them are home */
  b.st(7);b.box(-4.6,1.15,-6.36,4.6,2.38,-6.30,0xb07c48);for(let k=0;k<18;k++){const x=-4.35+k*.51,h=.34+rn()*.42,out=rn()<.45;b.st(0);b.box(x-.05,2.24-h,-6.298,x+.05,2.24,-6.296,THC.teal);b.box(x-.10,2.10,-6.298,x+.10,2.27,-6.296,THC.teal);if(out)continue;b.st(9);b.box(x-.022,2.22-h,-6.29,x+.022,2.22,-6.265,0xb4b8bc);b.box(x-.06,2.12,-6.29,x+.06,2.25,-6.26,k%3?0xb4b8bc:THC.red);}
  yield;b.m=null;
  /* the ramp: two tree trunks and a plank bed, a bike in bits, a chain hoist off a roof pole */
  const X=-5.9;b.st(7);for(const s of[-1,1]){b.tube([X+s*.38,.24,-3.0],[X+s*.38,.24,.4],.17,.16,10,0x6b4c30,true);}for(let i=0;i<9;i++)b.box(X-.62,.41,-2.95+i*.37,X+.62,.47,-2.60+i*.37,i%3?0x9a7850:0x8a6a44,true);for(let i=0;i<5;i++)b.quad([X-.55,.47-i*.09,.40+i*.28],[X-.55,.38-i*.09,.68+i*.28],[X+.55,.38-i*.09,.68+i*.28],[X+.55,.47-i*.09,.40+i*.28],i%2?0x9a7850:0x8a6a44);b.shade(X,-.8,2.4,5,.6);b.solids.push([X-.65,X+.65,-3.0,1.4]);
  {const bk=makeCourierBike({head:headM,tail:tailM,stand:true,col:0x6a8a4a});bk.g.position.set(X,.47,-1.4);bk.g.rotation.y=.04;setBikeCargo(bk,null);g.add(bk.g);}
  b.st(9);b.tube([X+.05,2.05,-1.5],[X+.05,4.0,-1.5],.012,.012,5,0x3a3d42);b.tube([X+.05,3.55,-1.5],[X+.05,3.80,-1.5],.10,.10,12,THC.red,true);b.tube([X+.05,2.0,-1.5],[X+.13,1.92,-1.5],.02,.014,6,0x3a3d42);b.tube([X+.13,1.92,-1.5],[X+.05,1.86,-1.5],.014,.02,6,0x3a3d42);
  yield;b.m=null;
  /* a bench along the left wall, with an engine on it that will be ready on Thursday */
  b.st(7);b.box(-8.32,.84,-4.4,-7.45,.92,.9,0x9a7850,true);for(const z of[-4.3,-1.8,.75])for(const x of[-8.2,-7.55])b.tube([x,0,z],[x,.84,z],.055,.05,7,THC.dark);b.solids.push([-8.36,-7.42,-4.45,.95]);b.shade(-7.9,-1.8,1.6,5.8,.5);
  b.at(-7.9,.92,-2.7,.25).st(9);b.box(-.22,0,-.16,.22,.19,.16,0x9aa0a6,true);for(let k=0;k<7;k++)b.box(-.15,.19+k*.035,-.13,.15,.212+k*.035,.13,k%2?0xb4babf:0x8a9096,true);b.tube([-.22,.1,0],[-.33,.1,0],.11,.11,14,0xb4babf,true);b.tube([.15,.34,.05],[.34,.10,.10],.03,.03,7,0xb8894a);b.m=null;
  for(let k=0;k<5;k++){const z=-1.6+k*.42;b.st(9);b.tube([-7.95,.92,z],[-7.95,1.06,z],.075,.075,12,[THC.red,0x8a9096,THC.gold,THC.teal,0x8a9096][k],true);if(k%2)for(let i=0;i<5;i++)b.tube([-7.95+Math.cos(i*1.3)*.03,1.06,z+Math.sin(i*1.3)*.03],[-7.95+Math.cos(i*1.3)*.09,1.24,z+Math.sin(i*1.3)*.08],.008,.008,4,0xc8ccd0,true);}
  yield;b.m=null;
  /* tyres in a heap, one with a cushion in it that's somebody's seat; oil drums painted, one of them a drum */
  for(const[x,z,n]of[[-7.7,2.4,5],[-7.0,2.75,3],[-7.75,3.2,4]])for(let k=0;k<n;k++){b.st(0);b.geo(new THREE.TorusGeometry(.25,.085,8,20),0x1c1d20,new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(x+Math.sin(k*3)*.03,.085+k*.165,z+Math.cos(k*2)*.03));}b.solids.push([-8.1,-6.65,2.05,3.6]);b.shade(-7.4,2.8,2.4,2.4,.55);
  for(const[x,z,k]of[[-7.95,4.7,0],[-7.2,5.0,1],[-7.95,5.5,2]]){b.st(9);b.tube([x,0,z],[x,.88,z],.29,.29,18,[THC.red,THC.gold,THC.teal][k],true);b.st(0);for(const y of[.26,.56])b.tube([x,y,z],[x,y+.09,z],.295,.295,18,[THC.cream,THC.teal,THC.gold][k]);b.solid(x,z,.29,.29);}b.st(3);b.tube([-7.2,.885,5.0],[-7.2,.90,5.0],.27,.27,18,0xe8d8b0,true);
  yield;b.m=null;
  /* a round of painted earth for each one that's for sale, with its price on a paddle */
  THSHOW.at.forEach(([x,z,yaw],i)=>{b.st(0);const n=36;for(let k=0;k<n;k++){const a=k/n*6.2832,c=(k+1)/n*6.2832,q=(t,R,y)=>[x+Math.cos(t)*R,y,z+Math.sin(t)*R*.82];for(const[R0,R1,C]of[[1.36,1.24,k%2?THC.cream:cs[(i*2)%4]],[1.24,1.10,THC.dark],[1.10,0,[0xc8743f,0x5f9f9a,0xd0a850][i]]])b.quad(q(a,R0,.036),q(a,R1,.036),q(c,R1,.036),q(c,R0,.036),C);}b.shade(x,z,3.0,2.3,.55);b.solids.push([x-1.0,x+1.0,z-.45,z+.45]);
    const px=x-1.62,pz=z+.72;b.st(7);b.tube([px,.0,pz],[px,1.02,pz],.024,.020,7,THC.dark);b.tube([px,0,pz],[px,.05,pz],.14,.11,12,THC.dark,true);b.at(px,1.12,pz,-1.0);b.box(-.24,-.17,-.02,.24,.17,.0,THC.wood,true);b.m=null;const id=THSHOWK()[i];if(id!==undefined)picMesh(g,canTex(320,212,(c,w,h)=>{const B=FLEET[id];c.fillStyle='#f6e8c8';c.fillRect(0,0,w,h);c.fillStyle=['#c8452c','#1f7f7c','#e2a22e'][i];c.fillRect(0,0,w,16);c.fillRect(0,h-16,w,16);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#4a2414';let f=44;do c.font='800 '+f+'px Rubik, sans-serif';while(c.measureText(bikeName(id)).width>w-34&&--f>12);c.fillText(bikeName(id),w/2,66);c.fillStyle='#c8452c';c.font='900 62px Rubik, sans-serif';c.fillText('£'+B.p.toLocaleString('en-GB'),w/2,138);}),.45,.30,px+Math.sin(-1.0)*.004,1.12,pz+Math.cos(-1.0)*.004,-1.0);});
  THF.bench(b,8.28,4.95,-Math.PI/2,.8,THC.red);b.solids.push([7.8,8.36,4.1,5.8]);thSign(g,'Mind the goat',null,1.5,.42,8.31,2.6,4.95,-Math.PI/2,'#8f4327');HF.pic(b,g,thView(1),1.3,8.30,2.35,-2.1,-Math.PI/2);HF.pic(b,g,thView(3),1.1,8.30,2.3,1.0,-Math.PI/2);THF.discs(b,-8.32,2.4,1.9,Math.PI/2,5,4);HF.pic(b,g,thView(4),1.1,-8.30,2.25,4.6,Math.PI/2);
  for(const[x,z]of[[-4.6,-1.4],[0,-.6],[4.2,-.8],[0,3.4],[4.6,3.8],[-4.6,3.4]])THF.lantern(b,x,2.85,z,4.05,0x6a4426);THF.carving(b,2.3,0,5.7,-2.6,1.2);b.solids.push([1.9,2.7,5.4,6.1]);
  b.people.push(look(rn,{kind:'staff',top:0xe2a22e,leg:0x2c3f8f,hair:0x120e0c,skin:.86,size:.98,x:.4,z:-5.1,yaw:Math.PI,pose:3}),look(rn,{kind:'casual',top:0x4a5a6a,leg:0x4a5a6a,hair:0x120e0c,skin:.82,size:.9,x:-4.75,z:-1.2,yaw:Math.PI/2,pose:3}));
  THSHOW.g=g;THSHOW.n=0;
};
/* the bikes come out when you're near, one a frame */
TTTICKS.push(()=>{const S=THSHOW;if(!S.g||S.n>=S.at.length)return;const K=THSHOWK(),k=K[S.n];if(k===undefined){S.n=99;return;}const sh=S.sh||(S.sh=SHELLS.find(s=>s.name==='Halumeca Motors'));if(Math.abs(sh.x-bodyX())>160||Math.abs(sh.z-bodyZ())>160||!oddJob())return;const[x,z,yaw]=S.at[S.n++],c=fleetGeo(k).c,m=stillBike(k,BIKECOLS[showCol(k)][1]),q=new THREE.Group();q.position.set(x,.038,z);q.rotation.y=yaw;m.rotation.z=c.tilt;q.add(m);S.g.add(q);});

/* ================= the depot: the same desk, bays and shelves, and what they've done to it since ================= */
THFUR['Halumeca Depot']=function*(b,g,r,rn){furnishDepot(b,g,r,rn);const q=new Room(),cs=[THC.teal,THC.cream,THC.gold,THC.red];
  THF.mat(q,3.9,5.9,.2,5.6,cs);THF.bench(q,8.28,5.3,-Math.PI/2,.75,THC.gold);THF.discs(q,8.32,2.3,3.2,-Math.PI/2,6,2);HF.pic(q,g,thView(2),1.4,-8.30,2.3,3.6,Math.PI/2);HF.pic(q,g,thView(5),1.0,-8.30,2.25,.9,Math.PI/2);THF.carving(q,1.6,0,5.6,2.9,1.45);THF.basket(q,-5.6,5.8,1.2,2);THF.basket(q,-4.9,5.95,1.0,3);
  for(const[x,z]of[[-5.4,3.6],[-1.8,3.6],[4.9,2.6],[7.2,3.2]])THF.lantern(q,x,2.75,z,4.15,0x6a4426);for(let i=0;i<12;i++){q.st(3);const x=-5.8+i*.4;q.tri([x,1.0,2.18],[x+.2,.74,2.18],[x+.4,1.0,2.18],cs[i%4]);}
  thSign(g,'One of these is yours',null,2.6,.42,-3.6,3.75,-.48);
  yield;b.m=null;
  /* a wall of thank-you drawings, and the parcel nobody's come for */
  q.st(7);q.box(3.6-.0,.0,5.7,4.2,.34,6.2,0xb98a58,true);q.st(3);q.box(3.87,.0,5.69,3.93,.345,6.21,THC.red);thSign(g,'Since 1987. Go on.',null,.5,.14,3.9,.44,6.0,Math.PI,'#8f4327');q.solids.push([3.6,4.2,5.7,6.2]);
  b.solids.push(...q.solids,[8.0,8.36,4.5,6.1],[1.2,2.0,5.2,6.0],[-5.95,-4.55,5.5,6.3]);b.people.push(look(rn,{kind:'staff',her:1,top:0xc8452c,leg:0x2a2a30,hair:0x120e0c,skin:.87,x:-5.3,z:.5,yaw:Math.PI+.2,pose:3}));
  g.add(new THREE.Mesh(q.build(),homeMat({ch:4.2,...THFIN['Halumeca Depot'].lamp})));};

/* ---- they notice you ---- */
let _thIn=null,_thT=0;
function thSaid(dt){const sh=P.inside,n=sh&&sh.name;if(n!==_thIn){_thIn=n;_thT=THFOLK[n]?1.1:0;return;}if(_thT>0&&(_thT-=dt)<=0&&!boardOpen)toast(THFOLK[n][0],'"'+thLine2(n)+'"');}
TTTICKS.push(dt=>thSaid(dt));
