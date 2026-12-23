/* ---------- The Golden Chamois ----------
   A grand old hotel on the lake side of Varnholt: painted front, two round towers, a revolving door. It's a building of the homes'
   sort (homes.js), turned round so that +z is the lake: the street, and the way in, are at -z. Downstairs the lobby and the
   breakfast room; up the stairs a gallery over the street and four bedrooms with baths and balconies over the lake.
   Rooms go with the ones at the Lantern: whoever has room 2 there has room 2 here, so two riders never get the same one. */
const INN2={rooms:[0,1,2,3].map(i=>{const a=[-12.7,-6.29,.06,6.41][i],c=[-6.41,-.06,6.29,12.7][i],o=i%2?1:-1;return{n:i+1,a,c,o,m:(a+c)/2,bx0:o>0?a:c-2.9,bx1:o>0?a+2.9:c,bw:o>0?a+2.9:c-2.9,s:o>0?c:a};})};
/* a,c: walls either side; o: which side the bed is on (1 right, -1 left), with the bathroom on the other; bw: the bathroom's inside wall */
function nvBay(k){const B=NVIN.inn,s=B&&B.site.court;if(!s)return B?{x:B.front.x,z:B.front.z,yaw:Math.atan2(-B.site.ox,-B.site.oz)}:hotelBay(k);const u=s.sd*(12.2+(k%4)*2.1),v=.9;return{x:s.x+s.oz*u+s.ox*v,z:s.z-s.ox*u+s.oz*v,yaw:Math.atan2(-s.ox,-s.oz)};}
function nvInn(){const B=NVIN.inn;if(!B)return false;MSG.later=null;P.room=myRoom().n;const n=P.room,o=INN2.rooms[n-1],b=nvBay(n-1);
  if(P.job&&P.job.at==='hand')P.job.at=P.job.going?'bike':'bay';AB.bike=AB.foot=-1;P.v=P.rev=P.revHold=P.steer=P.lean=0;P.limiter=0;P.idx=-1;P.shake=P.crashT=0;P.fuel=Math.max(P.fuel,25);P.dmg=Math.min(P.dmg||0,88);
  P.pos.set(b.x,surfaceH(b.x,b.z),b.z);P.yaw=b.yaw;Object.assign(DRY,{x:b.x,z:b.z,yaw:b.yaw,nx:b.x,nz:b.z,nyaw:b.yaw,t:.7});
  P.foot=true;const L=B.levels[1];[FT.x,FT.z]=toWorld(B,o.bw+o.o*1.15,4.9);FT.y=B.y+L.y;FT.yaw=B.g.rotation.y+Math.PI-o.o*.55;FT.pitch=-.05;FT.stair=FT.lx=FT.lz=undefined;
  Object.assign(HM,{cur:B,lv:1,st:0,car:-1,bal:false,y:FT.y,wx:FT.x,wz:FT.z});B.in.y=FT.y;P.inside=B.in;lookYaw=lookPitch=0;trafficFill=true;
  /* your own door shut behind you */
  const d=HDRS.find(d=>d.B===B&&d.room===n);if(d&&!doorShut(d))nvFlip(0,d.i);return true;}
function innDesk(){const here=!!NVIN.pick,own=myHome();openMenu('The Golden Chamois',[
  {label:'Which room am I in?',sub:'Room '+(P.room||1)+', up the stairs, over the lake',act:closeBoard},
  here?{label:'Go back to starting at the Lantern',sub:'In Aldbury, where it\'s flat',act:()=>{closeBoard();innPick('');}}:{label:'Stay on. Wake up here next time',sub:own?'You\'ve made '+own.name.split(',')[0]+' your home, so that still comes first':'You\'ll start here when you come back to the game',act:()=>{closeBoard();innPick('norvale');}},
  {label:'Breakfast',sub:'Eggs, rye bread, four sorts of cheese. Warms you right through',price:'£8',act:hallBuy('Breakfast at the Chamois',8,100,'Through the arch, sit anywhere')}]);}
function innPick(p){NVIN.pick=p;try{p?localStorage.setItem('lm-inn',p):localStorage.removeItem('lm-inn');}catch(_){}note('The Golden Chamois',p?'You\'ll wake up here next time':'You\'ll wake up at the Lantern next time');}
const innBar=()=>openMenu('The Antler Bar',[{label:'Hot chocolate',sub:'With a hat of cream',price:'£5',act:hallBuy('Hot chocolate',5,100)},{label:'Breakfast',sub:'All day. It\'s that sort of place',price:'£8',act:hallBuy('Breakfast at the Chamois',8,100)},{label:'Spiced apple',sub:'Steaming, no alcohol, two wheels remember',price:'£4',act:hallBuy('Hot spiced apple',4,70)},{label:'A bowl of nuts',sub:'On the house. Don\'t take the bowl',price:'Free',act:closeBoard}]);

function buildNvInn(){
  const B=nvBuilding('nvinn','The Golden Chamois',true),g=B.g,C=h=>new THREE.Color(h),X=12.7,Z=8.7,CR=0xe9d8ac,MA=0x7a2434,GR=0x2f5a4a,GO=0xc99a3a,timD=0x4a2f1c,timL=0x8a6038;
  B.wallU={value:new THREE.Color(0xe6d9bd)};B.seed=.52;B.wallC=new THREE.Color(1.12,.99,.72);B.wallS=0;B.stairs={x0:9.6,x1:12.0,z0:-.9,z1:-7.15,ya:.12,yb:4.3,rail:9.6};
  const R=INN2.rooms,EW={out:1,t:.3,y0:-1},wood=0x5a3822,door={c:0x5a2f1c},ti=0xe9dfca;
  const lob=[4,0x5a3822],lw=[5,0xdcc89c];
  B.levels=[{y:.12,ch:3.85,trim:0xd8c49a,amb:0x857760,lampC:0xffdba8,
    rooms:[{x0:-X,x1:-5,z0:-Z,z1:Z,floor:[1,0x8a6242],wall:[5,0xe4d3a8],dado:[4,0x2f5a4a],ceil:0xf0e6cc},{x0:-5,x1:X,z0:-Z,z1:Z,floor:[12,0xcfc3aa],wall:lw,dado:lob,dh:1.25,ceil:0xf0e6cc}],
    walls:[{...EW,ax:'x',at:-8.85,out:-1,a:-X,b:X,ea:.3,eb:.3,top:4.3,h:[{a:-1.4,b:1.4,y0:0,y1:2.85,k:'gap',fc:0x4a2f1c},hWin(-11.8,-9.4,.8,2.9,{n:3}),hWin(-8.2,-5.8,.8,2.9,{n:3}),hWin(2.8,5.2,.8,2.9,{n:3}),hWin(6.4,8.8,.8,2.9,{n:3})]},
      {...EW,ax:'x',at:8.85,a:-X,b:X,ea:.3,eb:.3,top:4.3,h:[hWin(-11.9,-9.1,.5,3.0,{n:3}),hWin(-8.3,-5.6,.5,3.0,{n:3}),hWin(-3.6,-.2,.35,3.15,{n:4}),hWin(1.6,5.0,.35,3.15,{n:4}),hWin(6.6,10.4,.35,3.15,{n:4})]},
      {...EW,ax:'z',at:-12.85,out:-1,a:-Z,b:Z,top:4.3,h:[hWin(-6.4,-4.2,.8,2.9,{n:2})]},{...EW,ax:'z',at:12.85,a:-Z,b:Z,top:4.3},
      {ax:'z',at:-5,t:.24,a:-Z,b:Z,h:[hGap(-.9,2.3,2.7)]}],
    solid:[[9.35,9.6,-7.2,-.7],[9.4,12.2,-7.3,-7.15],[12.0,12.7,-7.2,-.9]],zones:[[-X,X,-Z,Z],[-1.35,1.35,-10.4,-Z+.1]],
    lamps:[[-9,2.7,-4.8,1.25],[-9,2.7,.6,1.25],[-9,2.7,5.6,1.25],[0,2.9,-6.2,1.3],[-1.6,2.8,-1.4,1.2],[4.4,2.9,-1.8,1.3],[1.0,2.9,3.6,1.3],[6.6,2.9,3.6,1.2],[11.4,1.0,3.8,1.6],[10.6,2.9,-3.6,1.0]],
    nv:[{x:-2.7,z:-3.2,r:1.7,p:'E: Ask at reception',f:innDesk},{x:-10.7,z:4.2,r:1.8,p:'E: Order at the bar',f:innBar}],furnish:innGround},
   {y:4.3,ch:2.85,trim:0xd8c49a,amb:0x8c7f66,lampC:0xffdba8,
    rooms:[{x0:-X,x1:X,z0:-Z,z1:.86,floor:[1,0x7a5236],wall:lw,dado:[4,0x5a3822],ceil:0xf0e6cc},
      ...R.flatMap((o,i)=>{const f=[[1,0x8a6242],[3,0xb8a484],[1,0x8a6242],[3,0xa8a08a]][i],w=[[5,0xcfd8c4],[5,0xe6cfb4],[5,0xc4d2d8],[5,0xe4d6b0]][i],d=[[4,0x4a6a54],[4,0x7a3a3a],[4,0x3a5a74],[4,0x8a6038]][i],T={floor:[2,0xb8c0bc],wall:[5,0xeae6da],dado:[8,[0x8fb0a4,0xc4a090,0x90aabc,0xc4b080][i]]};
        return[{x0:o.bx0,x1:o.bx1,z0:.86,z1:3.8,...T},{x0:o.o>0?o.bx1:o.a,x1:o.o>0?o.c:o.bx0,z0:.86,z1:3.8,floor:f,wall:w,dado:d,ceil:0xf0e8d4},{x0:o.a,x1:o.c,z0:3.8,z1:Z,floor:f,wall:w,dado:d,ceil:0xf0e8d4}];})],
    walls:[{...EW,y0:undefined,ax:'x',at:8.85,a:-X,b:X,ea:.3,eb:.3,top:3.0,h:R.flatMap(o=>{const d=o.o>0?[o.a+.7,o.a+1.75]:[o.c-1.75,o.c-.7],w=o.o>0?[o.a+2.35,o.a+4.9]:[o.c-4.9,o.c-2.35];return[hDoor(d[0],d[1],{hi:o.o>0?'a':'b',s:-1,c:0x5a3822,n:'the balcony door',glass:1},{y1:2.25,k:'glass'}),hWin(w[0],w[1],.5,2.3,{bar:false,n:3})];})},
      {...EW,y0:undefined,ax:'x',at:-8.85,out:-1,a:-X,b:X,ea:.3,eb:.3,top:3.0,h:[[-11.7,-10],[-8.6,-6.9],[-5.4,-3.7],[3.7,5.4],[6.7,8.4]].map(([a,b])=>hWin(a,b,.7,2.3,{n:2})).concat([hWin(-1.4,1.4,.35,2.4,{n:3,bar:false})])},
      {...EW,y0:undefined,ax:'z',at:-12.85,out:-1,a:-Z,b:Z,top:3.0},{...EW,y0:undefined,ax:'z',at:12.85,a:-Z,b:Z,top:3.0},
      {ax:'x',at:.86,a:-X,b:X,h:R.map(o=>{const m=(o.bw+o.s)/2-.0;return hDoor(m-.5,m+.5,{hi:o.o>0?'b':'a',s:1,c:GR,n:'your door'});})},
      ...[-6.35,0,6.35].map(x=>({ax:'z',at:x,t:.12,a:.92,b:Z})),
      ...R.map(o=>({ax:'z',at:o.bw,t:.10,a:.92,b:3.85,h:[hDoor(2.2,3.0,{hi:'b',s:-o.o,c:0xe6dfce,n:'the bathroom door'})]})),...R.map(o=>({ax:'x',at:3.8,t:.10,a:o.bx0,b:o.bx1}))],
    solid:[[9.35,9.55,-7.2,-.85],[9.35,12.7,-.95,-.8],[12.05,12.7,-7.2,-.9],[-13,13,10.95,11.2],...[-12.95,-6.35,0,6.35,12.95].map(x=>[x-.1,x+.1,8.9,11])],bal:8.98,
    zones:[[-X,X,-Z,Z],[-12.8,12.8,8.6,10.9]],
    lamps:[...R.map(o=>[o.m+o.o*.9,2.3,6.3,1.35]),...R.map(o=>[(o.bx0+o.bx1)/2,2.3,2.4,1.1]),[-7.5,2.0,-4.2,2.6],[2.4,2.0,-3.6,2.8]],
    nv:R.flatMap(o=>[{x:o.s-o.o*1.1,z:6.15,r:2.0,on:()=>P.room===o.n,p:()=>W.hour>18||W.hour<5?'E: Sleep until morning':'E: Nap until this evening',f:()=>W.hour>18||W.hour<5?sleepIn():napHome()},{x:o.s-o.o*.35,z:2.7,r:1.5,on:()=>P.room===o.n,p:'E: Open the wardrobe',f:()=>openStyle('wardrobe')}]),furnish:innUpper}];
  B.levels.forEach((L,i)=>buildLevel(B,i));B.levels[1].start=[R[0].m,5,0];
  for(const d of HDRS)if(d.B===B&&d.lv===1&&d.n==='your door'){const o=R.reduce((a,o)=>Math.abs((o.bw+o.s)/2-d.x)<Math.abs((a.bw+a.s)/2-d.x)?o:a);d.room=o.n;}
  innOutside(B);B.levels.forEach(L=>L.inner.visible=false);return B;}

/* ---- the ground floor ---- */
function innGround(b,g,e,r){const X=12.7,Z=8.7,MA=0x7a2434,GR=0x2f5a4a,GO=0xc99a3a,timD=0x4a2f1c,timL=0x8a6038,pic=(t,w,h,x,y,z,ry)=>picMesh(g,t,w,h,x,y,z,ry),lamp=(x,y,z,s)=>NF.lantern(b,x,y,z,3.85,s||1.2);
  /* beams across the ceiling, a star in the floor */
  b.st(7);for(let x=-11.4;x<12.5;x+=2.6)if(Math.abs(x+5)>.5)b.box(x-.13,3.6,-Z,x+.13,3.85,Z,timD,true);
  b.st(0);for(let k=0;k<8;k++){const a=k/8*6.283,c=(k+.5)/8*6.283,d=(k-.5)/8*6.283,P2=(t,R)=>[1.6+Math.sin(t)*R,.036,-4.6+Math.cos(t)*R];b.tri([1.6,.036,-4.6],P2(a,1.45),P2(c,.62),k%2?MA:GR);b.tri([1.6,.036,-4.6],P2(d,.62),P2(a,1.45),k%2?0x9a3444:0x3f6f5c);}
  /* the arch through to breakfast */
  b.st(7);for(const z of[-.9,2.3])b.box(-5.2,0,z-.12,-4.8,2.85,z+.12,timD);b.box(-5.22,2.7,-1.1,-4.78,2.95,2.5,timD,true);
  /* reception: a long carved desk, keys behind it */
  NF.counter(b,-3.75,-3.2,Math.PI/2,1.9,0x5a3420,0x4a2f1c);b.st(0);for(let k=0;k<5;k++){const z=-4.8+k*.8;b.box(-3.35,.25,z-.28,-3.33,.85,z+.28,k%2?MA:GR,true);b.box(-3.33,.50,z-.08,-3.32,.60,z+.08,GO,true);}
  NF.till(b,-3.75,1.09,-4.2,-Math.PI/2);b.st(9);b.tube([-3.6,1.09,-2.6],[-3.6,1.10,-2.6],.06,.06,14,0x2b2b2e,true);b.ball(-3.6,1.105,-2.6,.048,0xd8b45a,.036);b.st(0);b.box(-3.95,1.09,-3.5,-3.6,1.12,-3.0,0xf0ece2);
  b.people.push(look(r,{kind:'staff',top:MA,leg:0x22252c,x:-4.5,z:-3.2,yaw:-Math.PI/2,pose:3}));
  b.st(7);b.box(-4.87,1.45,-4.6,-4.80,2.55,-1.9,timD);for(let k=0;k<12;k++){const z=-4.35+(k%6)*.42,y=2.2-Math.floor(k/6)*.5;b.st(7);b.box(-4.80,y-.17,z-.15,-4.70,y-.14,z+.15,timL);b.st(9);b.ball(-4.77,y+.1,z,.018,0xc9b26a);b.tube([-4.77,y+.08,z],[-4.77,y-.05,z],.012,.02,5,GO);b.ball(-4.77,y-.09,z,.035,k%3?MA:GR);}
  pic(nvPaint('The Golden Chamois','Reception','#5b1a26','#f0d060',2.8,.62),2.8,.62,-4.86,3.05,-3.2,Math.PI/2);
  /* the fire: a great stone chimney breast in the wall by the lake, armchairs round it */
  HF.at(b,X-.02,3.8,-Math.PI/2);b.st(10);b.box(-1.9,0,0,-1.05,1.7,.75,0xa39a88);b.box(1.05,0,0,1.9,1.7,.75,0xa39a88);b.box(-1.9,1.7,0,1.9,2.2,.75,0xa39a88);b.quad([-1.6,2.3,.70],[1.6,2.3,.70],[1.0,3.85,.35],[-1.0,3.85,.35],0x9a917f);b.quad([1.6,2.3,.70],[1.6,2.3,0],[1.0,3.85,0],[1.0,3.85,.35],0x8f8676);b.quad([-1.6,2.3,0],[-1.6,2.3,.70],[-1.0,3.85,.35],[-1.0,3.85,0],0x8f8676);b.st(7);b.box(-2.1,2.15,0,2.1,2.32,.95,timD,true);b.st(0);b.box(-1.05,0,0,1.05,1.7,.05,0x1e1714);b.st(2);b.box(-1.9,0,0,1.9,.06,1.5,0x4a4844,true);
  b.st(7);for(let k=0;k<5;k++)b.tube([-.55+k*.05,.16+k*.06,.22+k*.07],[.55-k*.06,.16+k*.05,.36-k*.02],.075,.07,8,0x3a2418,true);b.st(6);for(let k=0;k<16;k++)b.cbox(-.5+k*.065,.09,.22+.12*(k%3),.08,.05,.09,k%3?0xff6a20:0xffa040,true);for(let k=0;k<4;k++){b.st(9);b.tube([-1.7+k*1.13,2.32,.5],[-1.7+k*1.13,2.52,.5],.05,.03,8,GO,true);b.st(0);b.tube([-1.7+k*1.13,2.52,.5],[-1.7+k*1.13,2.72,.5],.022,.022,6,0xf4efe0,true);b.st(6);b.ball(-1.7+k*1.13,2.76,.5,.022,0xffd070,.035);}
  for(let k=0;k<12;k++){b.st(7);b.tube([2.15+(k%4)*.16,.09+Math.floor(k/4)*.14,.10],[2.15+(k%4)*.16,.09+Math.floor(k/4)*.14,.62],.07,.068,8,k%2?0x7a5236:0x8d6544,true);}HF.sol(b,-1.95,2.75,0,.80);HF.end(b);
  NVIN.fire2=fireAt(g,X-.34,.12,3.8,-Math.PI/2,1.6,1.15,{floor:.068});
  /* a chamois over it: two horns on a shield, no whole animals */
  HF.at(b,X-.42,3.8,-Math.PI/2);b.st(7);b.tube([0,3.0,.0],[0,3.0,.06],.30,.28,14,timD,true);b.st(0);for(const s of[-1,1]){const q=t=>[s*(.06+.03*t),3.02+.42*t-.05*Math.pow(t,6),.10+.02*t+(t>.7?(t-.7)*.5:0)];for(let k=0;k<7;k++)b.tube(q(k/7),q((k+1)/7),.030-.0035*k,.030-.0035*(k+1),7,0x2a2420);}b.m=null;
  HF.rug(b,6.6,10.9,1.7,6.0,MA,0xd9c9a0);HF.sofa(b,6.2,3.85,Math.PI/2,GR,1.05);HF.sofa(b,8.8,1.35,0,0x8a4a2c,.55);HF.sofa(b,8.8,6.4,Math.PI,0x8a4a2c,.55);HF.low(b,8.6,3.85,.52,timD);foodAt(g,'mug',8.5,.45,3.7,.12);foodAt(g,'cookie-chocolate',8.8,.45,4.05,.13);
  b.people.push(look(r,{kind:'coat',x:8.8,y:.05,z:5.96,yaw:0,pose:11}));
  HF.sofa(b,.2,6.6,Math.PI*.75,0x5a6a44,.55);HF.sofa(b,3.4,6.6,Math.PI*1.25,0x5a6a44,.55);HF.low(b,1.8,6.0,.42,timD);HF.rug(b,-.2,3.8,4.6,7.4,0x3a5a74,0xe6dcc0);
  /* a spruce by the window, a grandfather clock, a bell trolley of cases, ski racks by the door */
  NF.spruce(b,-3.7,.0,7.3,3.1,.95,{n:8,lit:1});b.solids.push([-4.3,-3.1,6.7,7.9]);
  HF.at(b,-4.86,4.6,Math.PI/2);b.st(7);b.box(-.26,0,0,.26,2.3,.36,timD);b.box(-.32,1.75,0,.32,2.35,.42,0x5a3822,true);b.tri([-.36,2.35,.42],[.36,2.35,.42],[0,2.62,.42],0x5a3822);b.st(0);b.tube([0,2.05,.42],[0,2.05,.435],.22,.22,20,0xf4ecd8,true);b.box(-.01,2.05,.436,.01,2.2,.44,0x2a1418);b.box(0,2.04,.436,.12,2.06,.44,0x2a1418);b.box(-.16,.4,.361,.16,1.55,.365,0x24160e);b.st(9);b.ball(.03,.75,.38,.08,GO);HF.sol(b,-.32,.32,0,.42);HF.end(b);
  b.at(2.9,0,-7.5,.2).st(9);b.box(-.5,.18,-.32,.5,.22,.32,GO,true);for(const s of[-.46,.46]){b.tube([s,.2,0],[s,1.65,0],.02,.02,6,GO);for(const q of[-.24,.24])b.tube([s,0,q],[s,.18,q],.06,.06,8,0x24262a);}b.tube([-.46,1.65,0],[.46,1.65,0],.02,.02,6,GO);b.st(0);b.box(-.40,.22,-.24,.30,.62,.24,0x7a4a2c);b.box(-.32,.62,-.20,.18,.92,.20,GR);b.box(-.42,.38,-.245,.32,.42,.245,GO);b.m=null;b.solids.push([2.35,3.45,-7.9,-7.1]);
  HF.at(b,6.0,-Z+.02,0);b.m=null;b.plant(8.9,-8.1,1.2,r);b.plant(4.5,7.9,1.2,r);b.plant(11.9,7.9,1.4,r);b.solids.push([8.7,9.1,-8.3,-7.9],[11.6,12.2,7.6,8.2]);HF.sofa(b,5.8,-8.6,0,MA,1.0);
  b.st(3);b.box(-1.0,.031,-8.6,1.0,.045,-6.6,0x3a3230,true);
  innStair(b);pic(canTex(1024,512,(c,w,h)=>{alps(c,w,h,mulberry(41),{rows:3,y:.60,sky:['#3a5f9a','#a8cbe0','#f4dcb4']});c.fillStyle='#e8eef4';c.fillRect(0,h*.86,w,h);}),3.0,1.5,X-.02,2.7,-1.2+.0,-Math.PI/2);b.st(7);
  for(const[x,z]of[[0,-6.2],[-1.6,-1.0],[4.4,-1.8],[1.8,3.0],[7.4,3.8]])lamp(x,2.75,z);
  /* ---- the breakfast room: the Antler Bar along the end, a buffet, tables by the windows ---- */
  NF.counter(b,-11.35,4.2,Math.PI/2,2.5,0x3a2418,0x24160e);b.st(9);b.tube([-10.8,.22,1.8],[-10.8,.22,6.6],.03,.03,7,GO);for(let k=0;k<3;k++)b.tube([-11.35,1.09,3.4+k*.3],[-11.35,1.42,3.4+k*.3],.03,.03,8,GO,true);b.tube([-11.35,1.42,3.3],[-11.35,1.42,4.1],.035,.035,8,GO,true);
  b.people.push(look(r,{kind:'staff',top:0xf0ece2,leg:0x24282e,x:-12.15,z:4.6,yaw:-Math.PI/2,pose:3}));NF.shelves(b,-X+.02,4.2,Math.PI/2,2.4,2.4,5,timD,(y,h,k)=>{if(k<1)return;for(let q=0;q<22;q++){const x=-2.25+q*.21,c=[0x3a5a2c,0x7a3a1c,0xb8863a,0x2a3a4a,0xc8d4d8,0x7a2434][(q*5+k)%6];b.tube([x,y,.18],[x,y+.17,.18],.04,.04,8,c);b.tube([x,y+.17,.18],[x,y+.27,.18],.03,.014,7,c,true);}});
  for(const z of[2.4,3.6,4.8,6.0]){HF.at(b,-10.35,z,0);b.st(9);b.tube([0,0,0],[0,.03,0],.18,.16,14,0x2b2b2e,true);b.tube([0,0,0],[0,.68,0],.025,.025,7,0x2b2b2e);b.st(3);b.tube([0,.68,0],[0,.74,0],.18,.18,16,MA,true);HF.sol(b,-.16,.16,-.16,.16);HF.end(b);}
  pic(nvPaint('The Antler Bar','','#24302a','#f0d060',2.2,.44),2.2,.44,-X+.05,2.85,4.2,Math.PI/2);
  NF.table(b,-8.6,-8.1,0,2.4,.42,.88,timL);b.st(3);b.box(-11.0,.88,-8.52,-6.2,.895,-7.66,0xf0ece2,true);['loaf-baguette','bread','pie','croissant','croissant','pancakes','cake','muffin'].forEach((n,i)=>foodAt(g,n,-10.6+i*.58,.90,-8.1+(i%2)*.14,[.5,.3,.3,.2,.2,.26,.32,.14][i],i));
  for(const[x,z,n]of[[-10.9,-4.8,3],[-7.4,-5.0,3],[-10.7,-1.4,3],[-7.2,-2.0,2],[-7.2,5.6,3],[-7.3,7.6,2]]){b.roundTable(x,z,.48,timL);b.st(0);b.tube([x,.771,z],[x,.775,z],.40,.40,18,0xf0ece2,true);for(let k=0;k<n;k++){const a=k/n*6.283+.6+x,q=Math.atan2(Math.cos(a),Math.sin(a));b.chair(x+Math.cos(a)*.78,z+Math.sin(a)*.78,q,0x6a4529);if((k*3+n+Math.round(x))%4===0)b.people.push(look(r,{x:x+Math.cos(a)*.74,y:-.01,z:z+Math.sin(a)*.74,yaw:q,pose:11,kind:'casual'}));}foodAt(g,'cup-saucer',x+.15,.775,z+.1,.13);foodAt(g,'plate',x-.12,.775,z-.08,.24);}
  for(const[x,z]of[[-9,-4.8],[-9,.6],[-8.4,5.6]])lamp(x,2.75,z);b.plant(-5.7,-8.1,1.1,r);pic(nvPoster(3),1.0,1.4,-5.14,2.2,-5.4,-Math.PI/2);pic(landscapeTex(2),1.4,1.0,-5.14,2.2,5.4,-Math.PI/2);
  HF.curtain(b,'x',8.68,-11.9,-9.1,.2,3.15,-1,MA);HF.curtain(b,'x',8.68,6.6,10.4,.2,3.25,-1,MA);}
/* a wide oak stair up the side wall, with a carved rail; o is spare */
function innStair(b){const S={x0:9.6,x1:12.0,z0:-.9,z1:-7.15,ya:.12,yb:4.3},n=20,rise=S.yb-S.ya,timD=0x4a2f1c;for(let i=0;i<n;i++){const z0=lerp(S.z0,S.z1,i/n),z1=lerp(S.z0,S.z1,(i+1)/n),y=rise*(i+1)/n;b.st(7);b.box(S.x0,y-.05,z1,S.x1,y+.01,z0+.03,0x7c5232,true);b.box(S.x0,0,z0-.02,S.x1,y-.05,z0,0x5f4028);b.st(3);b.box(S.x0+.4,y+.01,z1,S.x1-.3,y+.022,z0+.035,0x7a2434,true);b.box(S.x0+.4,y-rise/n+.01,z0-.022,S.x1-.3,y,z0+.012,0x7a2434);}
  b.st(4);b.quad([S.x0,0,S.z1],[S.x0,0,S.z0],[S.x0,.05,S.z0],[S.x0,rise,S.z1],0x5a3822);b.quad([S.x1,0,S.z0],[S.x1,0,S.z1],[S.x1,rise,S.z1],[S.x1,.05,S.z0],0x5a3822);b.quad([S.x1,0,S.z1],[S.x0,0,S.z1],[S.x0,rise-.3,S.z1],[S.x1,rise-.3,S.z1],0x5a3822);
  b.st(7);const x=S.x0-.04;b.tube([x,1.02,S.z0],[x,rise+1.0,S.z1],.055,.055,8,timD);b.box(x-.11,0,S.z0-.02,x+.11,1.25,S.z0+.20,timD);b.ball(x,1.38,S.z0+.09,.13,0xc99a3a);for(let i=1;i<20;i++){const t=i/20,z=lerp(S.z0,S.z1,t);b.box(x-.02,rise*t,z-.05,x+.02,rise*t+1.0,z+.05,i%2?0x8a6038:0x7a2434);}}

/* ---- upstairs: the gallery over the street, then the rooms ---- */
function innUpper(b,g,e,r){const X=12.7,Z=8.7,MA=0x7a2434,GR=0x2f5a4a,GO=0xc99a3a,timD=0x4a2f1c,timL=0x8a6038,pic=(t,w,h,x,y,z,ry)=>picMesh(g,t,w,h,x,y,z,ry);
  /* rails round the stairwell */
  b.st(7);const rail=(ax,at,a,c)=>{ax==='z'?b.box(at-.05,1.0,a,at+.05,1.08,c,timD,true):b.box(a,1.0,at-.05,c,1.08,at+.05,timD,true);const n=Math.round((c-a)/.18);for(let i=0;i<n;i++){const u=lerp(a,c,(i+.5)/n),k=i%2?timL:0x6e4a2c;ax==='z'?b.box(at-.02,.02,u-.065,at+.02,1.0,u+.065,k):b.box(u-.065,.02,at-.02,u+.065,1.0,at+.02,k);}};rail('z',9.5,-7.1,-.85);rail('x',-.85,9.5,X);
  b.st(3);b.box(-X+.3,.031,-.75,9.2,.040,.55,MA,true);b.st(0);for(const z of[-.72,.48])b.box(-X+.3,.040,z,9.2,.043,z+.05,GO,true);
  /* two sitting corners, bookshelves, a chess table, pictures */
  HF.rug(b,-11.4,-6.8,-7.6,-3.2,GR,0xd9c9a0);HF.sofa(b,-11.9,-5.4,Math.PI/2,MA,.95);HF.sofa(b,-8.0,-7.9,0,0x8a6038,.55);HF.sofa(b,-6.7,-4.2,-Math.PI*.6,0x8a6038,.55);HF.low(b,-9.2,-5.4,.5,timD);HF.floorlamp(b,-12.1,-7.4);HF.shelf(b,-10.2,-1.0+0,Math.PI,1.1,2.1,r);HF.shelf(b,-7.7,-1.0,Math.PI,1.1,2.1,r);b.st(7);b.box(-11.4,0,-1.0,-6.5,2.12,-.94,timD);b.solids.push([-11.4,-6.5,-1.3,-.92]);
  HF.rug(b,-.6,4.4,-7.4,-3.4,0x3a5a74,0xe6dcc0);HF.table(b,1.9,-5.4,.42,.42,timL,[[-.85,0,-Math.PI/2],[.85,0,Math.PI/2]]);b.st(0);for(let i=0;i<8;i++)for(let j=0;j<8;j++)b.box(1.66+i*.06,.771,-5.64+j*.06,1.72+i*.06,.777,-5.58+j*.06,(i+j)%2?0x3a2418:0xe6d8b8,true);for(let k=0;k<14;k++)b.tube([1.69+((k*3)%8)*.06,.777,-5.61+((k*5)%8)*.06],[1.69+((k*3)%8)*.06,.84,-5.61+((k*5)%8)*.06],.018,.008,6,k%2?0x24160e:0xf0e6cc,true);
  HF.sofa(b,5.6,-8.6,0,GR,.95);HF.sofa(b,-2.6,-8.5,Math.PI*.1,MA,.5);b.people.push(look(r,{kind:'coat',x:1.1,y:0,z:-5.4,yaw:-Math.PI/2,pose:10}));b.plant(-3.2,-1.6,1.3,r);b.plant(8.6,-8.1,1.3,r);b.plant(6.8,-1.4,1.1,r);b.solids.push([-3.4,-3,-1.8,-1.4],[8.4,8.8,-8.3,-7.9],[6.6,7,-1.6,-1.2]);
  for(const[x,z]of[[-8.6,-5],[2,-5.4],[7,-3]])NF.lantern(b,x,1.95,z,2.85,1.1);for(const x of[-9.5,-3.2,3.2,9.5]){b.st(9);b.box(x-.05,1.75,.72,x+.05,1.95,.78,GO);b.st(6);b.ball(x,2.02,.68,.07,0xffdca4);}
  HF.pic(b,g,canTex(512,360,(c,w,h)=>{alps(c,w,h,mulberry(7),{rows:2,y:.62,sky:['#5a3a78','#e08a78','#fbd48a']});}),1.3,-X+.03,1.7,-3.0,Math.PI/2);
  /* ---- the rooms ---- */
  for(const o of INN2.rooms){const{n,a,c,o:s,bw,m}=o,wall=o.s,col=[GR,MA,0x3a5a74,0x9a6a2c][n-1],bm=(o.bx0+o.bx1)/2,dm=(bw+wall)/2,rot=-s*Math.PI/2;
    /* a painted number by the door */
    pic(canTex(128,160,(q,w,h)=>{q.fillStyle='#5b1a26';q.beginPath();q.moveTo(8,8);q.lineTo(w-8,8);q.lineTo(w-8,h-50);q.quadraticCurveTo(w-8,h-10,w/2,h-4);q.quadraticCurveTo(8,h-10,8,h-50);q.closePath();q.fillStyle='#5b1a26';q.fill();q.strokeStyle='#f0d060';q.lineWidth=6;q.stroke();q.fillStyle='#f0d060';q.font='700 84px Georgia, serif';q.textAlign='center';q.textBaseline='middle';q.fillText(n,w/2,h*.46);}),.26,.325,dm+s*(-.78),1.62,.785,Math.PI).material.transparent=true;
    HF.bed(b,wall,6.15,rot,col,{w:.95,wood:0x6a4028});
    /* a carved headboard and a fat feather bed */
    HF.at(b,wall,6.15,rot);b.st(7);b.box(-1.1,.5,.02,1.1,1.55,.10,0x5a3420,true);b.tri([-1.1,1.55,.10],[1.1,1.55,.10],[0,1.95,.10],0x5a3420);b.st(0);for(let k=0;k<5;k++){const q=k/5*6.283;b.box(-.035+Math.cos(q)*.09,1.55+Math.sin(q)*.09-.035,.10,.035+Math.cos(q)*.09,1.55+Math.sin(q)*.09+.035,.115,0xf0e6cc,true);}b.box(-.03,1.52,.10,.03,1.58,.12,GO,true);b.st(3);b.box(-.93,.61,1.0,.93,.76,2.06,0xf4efe4,true);b.box(-.94,.62,1.62,.94,.785,1.98,col,true);HF.end(b);
    HF.wardrobe(b,wall,2.55,rot,0x6a4028,.62);HF.pegs(b,bw+s*.05,1.55,s*Math.PI/2,col);
    HF.rug(b,Math.min(m-s*.1,m-s*2.2),Math.max(m-s*.1,m-s*2.2),4.9,7.5,col,0xd9cdb0);HF.table(b,bm,4.25,.75,.3,0x7c5232,[[0,.62,0]]);HF.pic(b,g,n%2?1:3,.95,bm,1.75,3.87,0);HF.helmet(b,bm+.45,.77,4.2,[0xe8812a,0x1f8f8a,0xe6dcc0,0x2f66b8][n-1]);
    HF.sofa(b,(s>0?a+.55:c-.55),6.6,s*Math.PI/2,0xb8a27a,.5);
    HF.lamp(b,m+s*.9,6.3,2.1,2.85,col);HF.lamp(b,bm,2.4,2.1,2.85,0xe6dfce);
    const w=s>0?[a+2.35,a+4.9]:[c-4.9,c-2.35];HF.curtain(b,'x',8.68,w[0],w[1],.4,2.45,-1,col);
    /* the bathroom */
    HF.bath(b,bm,.94,0,true);HF.basin(b,s>0?a+.02:c-.02,3.0,s*Math.PI/2,col);HF.loo(b,bm-s*.1,3.74,Math.PI);
    /* the balcony: boards, two chairs and a table */
    HX.bistro(e,m+s*1.0,10.1,b);
    b.st(7);b.box(a+.05,2.66,3.85,c-.05,2.85,4.0,timD,true);for(const x of[m-1.6,m,m+1.6])b.box(x-.07,2.70,4.0,x+.07,2.85,Z,timD,true);}
}

/* ---- the outside ---- */
function innOutside(B){const p=new GB(true),g=B.g,C=h=>new THREE.Color(h),W=13,D=9,CR=new THREE.Color(1.12,.99,.72),ST=0xf0e8d4,MA=0x7a2434,GR=0x2f5a4a,GO=0xc99a3a,timD=0x4a2f1c,timL=0x7a5230,sn=new THREE.Color(.70,.745,.82),T1=7.3,T2=10.4,seed=.52,W2=new GB(),out=[],lampsQ=new GB();
  /* the two floors above, plain painted plaster like the ones below, with windows that light up */
  wallQ(p,W,-D,-W,-D,T1,T2-T1,CR,0,seed);wallQ(p,-W,D,W,D,T1,T2-T1,CR,0,seed);wallQ(p,-W,-D,-W,D,T1,T2-T1,CR,0,seed);wallQ(p,W,D,W,-D,T1,T2-T1,CR,0,seed);
  for(const s of[-1,1]){p.box(s>0?1.45:-W-.1,-1.4,-D-.12,s>0?W+.1:-1.45,.42,-D+.02,0x9a917f,true);p.box(s>0?W-.02:-W-.1,-1.4,-D,s>0?W+.1:-W+.02,.42,D,0x9a917f,true);}p.box(-W-.1,-1.4,D-.02,W+.1,.42,D+.1,0x9a917f,true);p.box(-W,-1.4,-D,W,.02,D,0x9a917f);
  /* f: which way the wall faces: 'b' the street, 'f' the lake. u across, seen in B's own x */
  const put=(f,x0,y0,x1,y1,d0,d1,c)=>f==='b'?p.box(x0,y0,-D-d1,x1,y1,-D-d0,c,true):p.box(x0,y0,D+d0,x1,y1,D+d1,c,true);
  const pane=(f,x0,y0,x1,y1)=>f==='b'?W2.quad([x1,y0,-D-.02],[x0,y0,-D-.02],[x0,y1,-D-.02],[x1,y1,-D-.02],0xffffff):W2.quad([x0,y0,D+.02],[x1,y0,D+.02],[x1,y1,D+.02],[x0,y1,D+.02],0xffffff);
  const trim=(f,x,y,w,h,fake)=>{   /* painted stone round a window, shutters, a box of fir and berries, snow on it */
    if(fake){pane(f,x-w/2,y,x+w/2,y+h);for(const q of[x-w/2,x,x+w/2])put(f,q-.05,y,q+.05,y+h,0,.08,ST);for(const q of[y,y+h*.68,y+h])put(f,x-w/2,q-.04,x+w/2,q+.04,0,.08,ST);}
    put(f,x-w/2-.2,y+h+.06,x+w/2+.2,y+h+.22,0,.10,0xc48a4a);put(f,x-w/2-.12,y+h+.22,x+w/2+.12,y+h+.32,0,.07,0xd8a860);put(f,x-.12,y+h+.12,x+.12,y+h+.5,0,.12,MA);
    for(const s of[-1,1]){const q=x+s*(w/2+.34);put(f,q-.25,y-.02,q+.25,y+h+.02,.01,.07,GR);for(let k=0;k<7;k++)put(f,q-.19,y+.10+k*(h-.2)/7,q+.19,y+.16+k*(h-.2)/7,.07,.09,0x24483a);put(f,q-.10,y+h*.42,q+.10,y+h*.52,.07,.10,0xe9d6a4);}
    put(f,x-w/2-.05,y-.34,x+w/2+.05,y-.10,.06,.34,0x5a3822);const n=Math.round(w/.17);for(let k=0;k<n;k++){const q=x-w/2+.08+k*(w-.1)/n;p.geo(new THREE.SphereGeometry(.10,6,5),K=>K.set([0x28503a,0x2f5a40,0x28503a,0xb8242c][k%4]),new THREE.Matrix4().setPosition(q,y-.06,f==='b'?-D-.2:D+.2));}put(f,x-w/2-.05,y-.05,x+w/2+.05,y+.0,.10,.32,0xc4d0e0);};
  for(const[a,c]of[[-11.8,-9.4],[-8.2,-5.8],[2.8,5.2],[6.4,8.8]])trim('b',(a+c)/2,.92,c-a,2.1);
  for(const[a,c]of[[-11.7,-10],[-8.6,-6.9],[3.7,5.4],[6.7,8.4]])trim('b',(a+c)/2,5.0,c-a,1.6);for(const x of[-9.8,-6.6,6.6,9.8,-2.6,2.6,0])trim('b',x,8.1,1.3,1.6,true);
  for(const x of[-11.2,-8,-4.8,-1.6,1.6,4.8,8,11.2])trim('f',x,8.0,1.3,1.7,true);
  /* bands and corner stones */
  for(const y of[4.15,7.15])for(const f of['b','f'])put(f,-W-.08,y,W+.08,y+.2,-.05,.10,ST);for(const s of[-1,1])for(const y of[4.15,7.15])p.box(s>0?W-.05:-W-.1,y,-D,s>0?W+.1:-W+.05,y+.2,D,ST,true);
  /* the painting: a sun with a golden chamois on a crag between the windows, garlands either side */
  const lit=(t,k)=>new THREE.MeshLambertMaterial({map:t,transparent:true,emissive:0xffffff,emissiveMap:t,emissiveIntensity:k===undefined?.14:k}),pl=(t,w,h,x,y,z,ry,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),lit(t,k));m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);return m;};
  const mural=canTex(1024,560,(c,w,h)=>{c.clearRect(0,0,w,h);c.save();c.beginPath();c.moveTo(60,h-30);c.lineTo(60,190);c.bezierCurveTo(60,40,300,20,512,20);c.bezierCurveTo(724,20,964,40,964,190);c.lineTo(964,h-30);c.closePath();c.save();c.clip();alps(c,w,h,mulberry(12),{rows:3,y:.66,sky:['#4a86b8','#a8d0e0','#f8e2b0']});c.fillStyle='#f0c850';c.beginPath();c.arc(512,190,92,0,7);c.fill();c.strokeStyle='#f0c850';c.lineWidth=7;for(let k=0;k<24;k++){const a=k/24*6.283;c.beginPath();c.moveTo(512+Math.cos(a)*106,190+Math.sin(a)*106);c.lineTo(512+Math.cos(a)*(k%2?132:150),190+Math.sin(a)*(k%2?132:150));c.stroke();}
      c.fillStyle='#7d8790';c.beginPath();c.moveTo(330,h);c.lineTo(400,430);c.lineTo(470,372);c.lineTo(560,360);c.lineTo(640,420);c.lineTo(700,h);c.fill();c.fillStyle='#f4f8fb';c.beginPath();c.moveTo(400,430);c.lineTo(470,372);c.lineTo(560,360);c.lineTo(640,420);c.lineTo(596,402);c.lineTo(548,392);c.lineTo(480,404);c.fill();
      /* the chamois itself, looking out over the valley */
      c.fillStyle='#c8902c';c.strokeStyle='#7a4a14';c.lineWidth=4;c.lineJoin='round';c.beginPath();c.moveTo(452,372);c.lineTo(458,300);c.bezierCurveTo(446,262,462,232,500,228);c.lineTo(556,226);c.bezierCurveTo(572,216,578,190,584,160);c.lineTo(578,150);c.lineTo(592,138);c.lineTo(612,144);c.lineTo(640,160);c.lineTo(636,172);c.lineTo(612,176);c.bezierCurveTo(606,214,600,250,584,282);c.lineTo(588,362);c.lineTo(574,362);c.lineTo(566,296);c.lineTo(556,292);c.lineTo(552,360);c.lineTo(538,360);c.lineTo(536,290);c.lineTo(488,292);c.lineTo(486,372);c.lineTo(472,372);c.lineTo(472,306);c.lineTo(466,372);c.closePath();c.fill();c.stroke();c.strokeStyle='#3a2410';c.lineWidth=8;c.lineCap='round';for(const d of[0,12]){c.beginPath();c.moveTo(594+d,140);c.bezierCurveTo(594+d,112,600+d,92,588+d,84);c.bezierCurveTo(580+d,82,576+d,88,576+d,96);c.stroke();}c.fillStyle='#24140a';c.beginPath();c.arc(604,154,4,0,7);c.fill();c.restore();
      c.strokeStyle='#8a5a24';c.lineWidth=16;c.stroke();c.strokeStyle='#e0b050';c.lineWidth=6;c.stroke();c.restore();for(const s of[-1,1])for(let k=0;k<9;k++){const y=150+k*42,x=512+s*(470+8*Math.sin(k*1.3));c.fillStyle=k%3===1?'#b8242c':'#2f5a40';c.beginPath();c.ellipse(x,y,k%3===1?11:22,k%3===1?11:12,s*.6,0,7);c.fill();}});
  /* over the door: a stone porch with a balcony on it, and the painting above that */
  put('b',-2.9,3.75,2.9,4.15,0,3.2,ST);put('b',-3.0,4.15,3.0,4.3,0,3.35,0xc4b89a);for(const s of[-1,1]){for(const d of[.35,2.85]){const x=s*2.45,z=-D-d;p.tube([x,.42,z],[x,3.75,z],.24,.20,14,ST);p.cbox(x,.25,z,.66,.42,.66,0xc4b89a,true);p.cbox(x,3.66,z,.6,.18,.6,0xc4b89a,true);if(d>1)out.push([x-.33,x+.33,z-.33,z+.33]);}
    p.box(s*2.9-.05,4.3,-D-3.2,s*2.9+.05,5.25,-D,0x24302a);p.tube([s*2.75,5.35,-D-3.1],[s*2.75,5.6,-D-3.1],.13,.09,8,GO,true);}
  for(let k=0;k<=20;k++)p.tube([-2.8+k*.28,4.3,-D-3.15],[-2.8+k*.28,5.2,-D-3.15],.03,.03,5,0x24302a);p.box(-2.95,5.2,-D-3.22,2.95,5.3,-D-3.05,GO,true);put('b',-2.8,4.3,2.8,4.42,.1,3.0,0xc4d0e0);
  put('b',-2.8,-.6,2.8,.12,0,3.6,0xb0a894);for(const s of[-1,1])put('b',s*1.4-(s<0?.18:0),0,s*1.4+(s>0?.18:0),2.95,0,.14,timD);
  pl(mural,4.7,2.57,0,8.95-.0,-D-.115,Math.PI);
  for(const x of[-2.6,2.6,0]);   /* the painting covers those three */
  pl(nvPaint('The Golden Chamois','Hotel, since 1884','#5b1a26','#f0d060',5.4,.92),5.4,.92,0,3.22-.0,-D-3.23,Math.PI,.42).position.y=3.72;
  /* two round towers at the street corners, each with an onion on top */
  for(const s of[-1,1]){const x=s*W,z=-D,n=20;p.tube([x,-1.4,z],[x,T2+1.6,z],2.0,2.0,n,CR);p.tube([x,-1.4,z],[x,.45,z],2.12,2.08,n,0x9a917f,true);for(const y of[4.15,7.15,10.3,11.8])p.tube([x,y,z],[x,y+.22,z],2.1,2.1,n,ST,true);
    for(let f=0;f<4;f++)for(const a of[-.62,.12,.86]){const q=s*Math.PI*.75+a*s,dx=Math.sin(q+0),dz=Math.cos(q);const X0=x+dx*2.02,Z0=z+dz*2.02,tx=dz,tz=-dx,y=[1.2,5.0,8.1,10.75][f],h=[1.7,1.6,1.6,.8][f],w=.42;W2.quad([X0-tx*w,y,Z0-tz*w],[X0+tx*w,y,Z0+tz*w],[X0+tx*w,y+h,Z0+tz*w],[X0-tx*w,y+h,Z0-tz*w],0xffffff);p.at(X0,0,Z0,q);for(const e of[-w,0,w])p.box(e-.04,y,-.05,e+.04,y+h,.06,ST);for(const yy of[y-.06,y+h-.02])p.box(-w-.1,yy,-.05,w+.1,yy+.1,.12,ST,true);if(f<3)p.box(-w-.14,y+h+.1,-.05,w+.14,y+h+.2,.10,0xc48a4a,true);p.m=null;}
    const O=[[2.35,12.0],[2.45,12.3],[2.3,12.9],[1.95,13.5],[1.45,14.0],[1.0,14.5],[.72,15.0],[.55,15.6],[.40,16.3]];for(let i=1;i<O.length;i++)p.tube([x,O[i-1][1],z],[x,O[i][1],z],O[i-1][0],O[i][0],n,i<4?new THREE.Color(.70,.745,.82):0x3f6f64);p.tube([x,16.3,z],[x,18.2,z],.10,.03,6,GO);p.geo(new THREE.SphereGeometry(.24,10,8),K=>K.set(0xe0b850),new THREE.Matrix4().setPosition(x,16.7,z));out.push([x-1.7,x+1.7,z-1.9,z+.6]);}
  /* the roof: steep, under snow, with dormers in it and a big gable over the painting */
  {const yE=T2,rise=4.4,X=W+.5,zz=D+1.1,H=yE+rise,rx=X-3.6,E=(a,b,c,d,col)=>p.quad(a,b,c,d,col||sn,[[0,0,8,seed],[24,0,8,seed],[24,9,8,seed],[0,9,8,seed]]);
   p.box(-X,yE-.12,-zz,X,yE+.1,zz,timD,true);p.box(-X+.05,yE+.1,-zz+.05,X-.05,yE+.45,zz-.05,sn,true);const y0=yE+.42;E([X,y0,-zz],[-X,y0,-zz],[-rx,H,0],[rx,H,0]);E([-X,y0,zz],[X,y0,zz],[rx,H,0],[-rx,H,0]);p.tri([-X,y0,-zz],[-X,y0,zz],[-rx,H,0],sn);p.tri([X,y0,zz],[X,y0,-zz],[rx,H,0],sn);
   for(let i=0;i<40;i++)for(const s of[-1,1]){const x=lerp(-X+.4,X-.4,(i+hash2(i,s+4)*.6)/40),l=.12+.55*hash2(i,s+9)**2;p.tube([x,yE-.1,s*zz],[x,yE-.1-l,s*zz],.04,.004,4,0xc8d8e6);}
   const dorm=(x,s)=>{const z=s*(D-1.2),y=yE+.4;p.box(x-.95,y,Math.min(z,s*3),x+.95,y+1.7,Math.max(z,s*3),CR);const f=s>0?'f':'b',zf=z+s*.02;(s>0?W2.quad([x-.55,y+.45,zf],[x+.55,y+.45,zf],[x+.55,y+1.45,zf],[x-.55,y+1.45,zf],0xffffff):W2.quad([x+.55,y+.45,zf],[x-.55,y+.45,zf],[x-.55,y+1.45,zf],[x+.55,y+1.45,zf],0xffffff));for(const q of[-.55,0,.55])p.box(x+q-.05,y+.4,Math.min(z,z+s*.08),x+q+.05,y+1.5,Math.max(z,z+s*.08),ST);
     for(const e of[-1,1]){const a=[x+e*1.25,y+1.55,z+s*.45],b=[x,y+2.5,z+s*.45],c=[x,y+2.5,s*1.5],d=[x+e*1.25,y+1.55,s*2.4];(e*s>0?p.quad(a,d,c,b,sn):p.quad(d,a,b,c,sn));}const a=[x-1.1,y+1.6,z+s*.05],b=[x+1.1,y+1.6,z+s*.05],c=[x,y+2.42,z+s*.05];s>0?p.tri(a,b,c,CR):p.tri(b,a,c,CR);};
   for(const x of[-9.2,-5.6,5.6,9.2])dorm(x,-1);for(const x of[-9.6,-4.8,0,4.8,9.6])dorm(x,1);
   /* the middle gable */
   {const w=3.6,z=-D-.02,y=yE;p.quad([w,y-.1,z],[-w,y-.1,z],[-w,y+.6,z],[w,y+.6,z],CR);p.tri([w,y+.6,z],[-w,y+.6,z],[0,y+3.9,z],CR);for(const e of[-1,1]){const a=[e*(w+.6),y+.35,z-.9],b=[0,y+4.45,z-.9],c=[0,y+4.45,0],d=[e*(w+.6),y+.35,-3];e<0?p.quad(a,d,c,b,sn):p.quad(d,a,b,c,sn);const a2=[e*(w+.6),y+.05,z-.9],b2=[0,y+4.15,z-.9];e<0?p.quad(b2,a2,a,b,MA):p.quad(a2,b2,b,a,MA);e<0?p.quad(a2,b2,[0,y+4.15,z],[e*(w+.6),y+.05,z],timD):p.quad(b2,a2,[e*(w+.6),y+.05,z],[0,y+4.15,z],timD);}
    W2.tube([0,y+1.9,z-.03],[0,y+1.9,z-.05],.62,.62,18,0xffffff,true);p.geo(new THREE.TorusGeometry(.66,.09,6,22),K=>K.set(ST),new THREE.Matrix4().setPosition(0,y+1.9,z-.06));for(const q of[0,Math.PI/2])p.tube([-Math.cos(q)*.62,y+1.9-Math.sin(q)*.62,z-.08],[Math.cos(q)*.62,y+1.9+Math.sin(q)*.62,z-.08],.035,.035,4,ST);}
   for(const x of[-7,7]){p.box(x-.55,yE+2.4,.4,x+.55,H+1.5,1.5,0x9a7a62);p.box(x-.68,H+1.5,.27,x+.68,H+1.72,1.63,0xc4d0e0,true);}
   /* flags */
   for(const s of[-1,1]){const x=s*(rx-.6);p.tube([x,H-.3,0],[x,H+3.6,0],.05,.03,6,0xf0ece0);for(let k=0;k<3;k++)for(const f of[1,-1]){const a=[x+.05+k*.42,H+2.4,.02*k],b=[x+.47+k*.42,H+2.4,.02*k+.03],c=[x+.47+k*.42,H+3.5,.02*k+.03],d=[x+.05+k*.42,H+3.5,.02*k];f>0?p.quad(a,b,c,d,[MA,0xf0d060,MA][k]):p.quad(b,a,d,c,[MA,0xf0d060,MA][k]);}}}
  /* balconies over the lake: the bedrooms' own on the first floor, and the same again above */
  for(const y of[4.3,T1]){p.box(-W,y-.26,D,W,y-.02,D+2.15,timD,true);for(let x=-W;x<W;x+=.3)p.box(x,y-.02,D,x+.285,y+.03,D+2.1,Math.round(x/.3)%2?0x7a5a3c:0x84623f);
    for(let i=0;i<130;i++){const x=-W+.1+i*(2*W-.2)/130;p.box(x-.075,y+.10,D+2.03,x+.075,y+1.0,D+2.09,i%2?timL:0x6e4a2c);}p.box(-W,y+1.0,D+1.98,W,y+1.09,D+2.16,timD,true);p.box(-W,y+1.09,D+2.0,W,y+1.15,D+2.14,0xc4d0e0,true);for(const x of[-W+.05,W-.05])for(let i=0;i<10;i++)p.box(x-.03,y+.1,D+.1+i*.2,x+.03,y+1.0,D+.24+i*.2,i%2?timL:0x6e4a2c);
    for(const x of[-12.95,-6.35,0,6.35,12.95]){p.box(x-.10,y<5?-1:T1-.3,D+1.9,x+.10,y+(y<5?3:3.1),D+2.1,timD);if(y<5){p.box(x-.05,y+.03,D+.05,x+.05,y+2.1,D+2.0,timL,true);out.push([x-.15,x+.15,D+1.85,D+2.15]);}}
    for(let k=0;k<16;k++){const x=-W+1+k*1.73;p.box(x-.45,y+.72,D+2.12,x+.45,y+.95,D+2.34,0x5a3822,true);for(let j=0;j<6;j++)p.geo(new THREE.SphereGeometry(.10,6,5),K=>K.set([0x28503a,0x2f5a40,0xb8242c][(j+k)%3]),new THREE.Matrix4().setPosition(x-.38+j*.15,y+.98,D+2.23));p.box(x-.44,y+1.02,D+2.14,x+.44,y+1.06,D+2.32,0xc4d0e0,true);}}
  p.box(-W,T2-.12,D+.9,W,T2+.0,D+2.3,timD,true);
  /* the lake terrace and the forecourt */
  p.box(-W,-.8,D,W,.03,D+2.6,0x8f897d,true);{const F=B.site.gap-.2;p.box(-W,-.6,-D-F,W,.045,-D,0x8f897d,true);for(let x=-W+1.5;x<W;x+=1.5)p.box(x-.015,.045,-D-F,x+.015,.048,-D-.2,0x767064);for(let z=-D-1.2;z>-D-F;z-=1.2)p.box(-W,.045,z-.015,W,.048,z+.015,0x767064);
   for(const s of[-1,1]){for(const X of[4.6,9.2]){const x=s*X,z=-D-3.1;p.box(x-.4,0,z-.4,x+.4,.6,z+.4,MA);NF.spruce(p,x,.5,z,2.4,.75,{n:7,snow:1});out.push([x-.45,x+.45,z-.45,z+.45]);for(let k=0;k<22;k++){const t=k/22,a=k*2.4,r=.72*(1-t)+.05;lampsQ.cbox(x+Math.cos(a)*r,.92+t*1.8,z+Math.sin(a)*r,.05,.05,.05,0xffffff,true);}}
     const x=s*6.9,z=-D-2.0;p.box(x-.95,.40,z-.22,x+.95,.47,z+.24,timL,true);p.box(x-.95,.62,z+.22,x+.95,.95,z+.28,timL,true);for(const q of[-.8,.8])p.box(x+q-.05,0,z-.2,x+q+.05,.62,z+.26,timD);for(const q of[-.45,.45])p.seat(x+q,z,0,.47);out.push([x-.95,x+.95,z-.24,z+.3]);}}
  const m=new THREE.Mesh(p.build(),blockMat);m.castShadow=m.receiveShadow=true;g.add(m);B.ext=m;
  {const wm=new THREE.MeshBasicMaterial({color:0xffd98a});winMats.push(wm);g.add(new THREE.Mesh(W2.build(),wm));}
  /* lanterns in the porch, a string of lights along the eaves and the balconies */
  for(const s of[-1,1])lampsQ.cbox(s*1.75,2.75,-D-.45,.18,.30,.18,0xffffff,true);lampsQ.box(-2.4,3.70,-D-2.9,2.4,3.74,-D-.3,0xffffff,true);for(let i=0;i<56;i++)lampsQ.cbox(lerp(-W,W,(i+.5)/56),T2-.24+.05*Math.sin(i*1.4),-D-1.12,.06,.08,.06,0xffffff,true);for(let i=0;i<56;i++)lampsQ.cbox(lerp(-W,W,(i+.5)/56),T1+.93+.05*Math.sin(i*1.4),D+2.38,.06,.08,.06,0xffffff,true);
  g.add(new THREE.Mesh(lampsQ.build(),lampHeadMat));for(const x of[-8,0,8]){const o=new THREE.Mesh(new THREE.PlaneGeometry(13,9),poolMat);o.rotation.x=-Math.PI/2;o.position.set(x,.1,-D-3.2);o.renderOrder=2;g.add(o);POOLS.add(o);}
  /* the revolving door: a glass drum with four leaves that turn when somebody's near */
  {const q=new GB(),gl=new GB(),R=1.28,z=-8.85;for(const s of[-1,1])for(let k=0;k<8;k++){const a0=s*(Math.PI/2)-.80+k*.2,a1=a0+.2,A=[Math.sin(a0)*R,z+Math.cos(a0)*R],E=[Math.sin(a1)*R,z+Math.cos(a1)*R];gl.quad([A[0],.05,A[1]],[E[0],.05,E[1]],[E[0],2.5,E[1]],[A[0],2.5,A[1]],0xffffff);if(k%2===0)q.box(A[0]-.03,0,A[1]-.03,A[0]+.03,2.55,A[1]+.03,GO);q.tube([A[0],.06,A[1]],[E[0],.06,E[1]],.05,.05,5,timD);}
   q.tube([0,2.52,z],[0,2.80,z],R+.08,R+.08,28,timD,true);q.tube([0,2.50,z],[0,2.52,z],R+.02,R+.02,28,GO);g.add(new THREE.Mesh(q.build(),furnMat));const G=new THREE.Mesh(gl.build(),paneMat);G.renderOrder=3;g.add(G);
   const w=new THREE.Group();w.position.set(0,0,z);const f=new GB(),h=new GB();f.tube([0,.02,0],[0,2.5,0],.05,.05,10,GO);for(let k=0;k<4;k++){f.at(0,0,0,k*Math.PI/2);h.at(0,0,0,k*Math.PI/2);f.box(.05,.04,-.03,1.20,.30,.03,timD,true);f.box(.05,2.36,-.03,1.20,2.5,.03,timD,true);f.box(1.12,.30,-.03,1.20,2.36,.03,timD);f.box(.05,.30,-.03,.12,2.36,.03,timD);f.tube([.2,1.05,.06],[1.05,1.05,.06],.018,.018,6,GO);h.quad([.12,.30,0],[1.12,.30,0],[1.12,2.36,0],[.12,2.36,0],0xffffff);}
   w.add(new THREE.Mesh(f.build(),furnMat));const hm=new THREE.Mesh(h.build(),paneMat);hm.renderOrder=3;w.add(hm);g.add(w);B.spin=w;out.push([-1.5,-1.1,z-1.0,z+1.0],[1.1,1.5,z-1.0,z+1.0]);B.levels[0].rects.push([-1.5,-1.1,z-1.0,z+1.0],[1.1,1.5,z-1.0,z+1.0]);}
  /* the zone inside starts at the drum, so nothing's between you and the doormat */
  nvFinish(B,out,0,-D-3.8,[[-W,W,-D,D],[-2.9,2.9,-D-3.2,-D],[-W,W,D,D+2.1]]);}
function innTick(dt){const B=NVIN.inn;if(Math.hypot(B.x-bodyX(),B.z-bodyZ())>120)return;let near=false;const see=(x,z)=>{const[a,b]=toLocal(B,x,z);if(Math.abs(a)<2.2&&Math.abs(b+8.85)<2.6)near=true;};if(P.foot)see(FT.x,FT.z);for(const m of COOP.mates.values())if(m.s.foot)see(m.fx,m.fz);
  NVIN.sv=lerp(NVIN.sv,near?1.9:.12,Math.min(1,dt*2.5));B.spin.rotation.y+=NVIN.sv*dt;
  if(HM.cur===B&&!HM.lv){const[x,z]=toLocal(B,FT.x,FT.z);if(Math.hypot(x-12,z-3.8)<4.6)P.warm=Math.min(100,P.warm+dt*4);}}
