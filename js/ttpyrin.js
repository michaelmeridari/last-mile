/* ---------- inside the pyramid: the way in, the hall of doors, and what's at the top ----------
   js/ttpkit.js is the workshop all of this is made in. The puzzles behind the doors are js/ttpuzzles.js.
     TYH           the hall: doors, the five lights over the bowl, the four drums
     tyDoorOpen(k) should the door to room k be open? Worked out from the run's bits, so it's the same for both riders
     tyAll(dt)     every frame while somebody's near (from TTTICKS at the bottom)
   The hall's eight sides, clockwise from the way in: frogs, beam, swing, up (north), water, scales, pair. Each side's own frame has z 0 at the
   back of the hall's wall and the wall's face at z 2.4. The wall itself, for bumping into, belongs to the room behind it. */
const TYSIDE={pass:Math.PI,frogs:Math.PI*.75,beam:Math.PI*.5,swing:Math.PI*.25,up:0,water:-Math.PI*.25,scales:-Math.PI*.5,pair:-Math.PI*.75};
const TYDSG={frogs:'frog',beam:'eye',swing:'leaf',up:'star',water:'fish',scales:'cat',pair:'two',pass:'ring'};
const TYLCOL={frogs:0x9dff9a,beam:0xffe28a,swing:0xffa8c8,water:0x8ad8ff,scales:0xffb070};
const TYORD=['frogs','beam','swing','water','scales'];
const TYH={door:{},orb:{},dr:[],fly:[],bow:null,t:0,up:0};
tyRoom('hall',tyFrame(0,0,0),[-16.4,16.4,-16.4,16.4,-4,22.5],{pri:-1,start:[0,0,8,0],look:{dim:1.15,a:0x586468,ag:0x4a3e30,f:0x141c1f,fd:.00012,moss:.75,water:[.03,.14,.13]},name:'The hall'});
tyRoom('pass',tyFrame(TYSIDE.pass,16.4,0),[-7,7,-61.4,1.2,-6,9],{start:[0,0,-59,Math.PI],pri:1,look:{a:0x33383a,ag:0x2c241c,f:0x0c0e10,fd:.0005,moss:.85},water:null,name:'The way in'});
/* a way through: from z0 to z1, hw either side of the middle, h tall, with ribs, and a floor */
function tyCorr(R,b,z0,z1,hw,h,o){o=o||{};const y=o.y||0,X=o.x||0,w1=h*.66,c=TYC.st;b.st(0);const q=(...a)=>b.quad(...a,c),P=[[-hw,0],[-hw,w1],[-hw+.34,w1],[-hw+.34,h*.84],[-hw+.72,h*.84],[-hw+.72,h],[hw-.72,h],[hw-.72,h*.84],[hw-.34,h*.84],[hw-.34,w1],[hw,w1],[hw,0]];
  for(let i=1;i<P.length;i++){const[a,s]=P[i-1],[e,t]=P[i];q([X+a,y+s,z1],[X+a,y+s,z0],[X+e,y+t,z0],[X+e,y+t,z1]);}q([X-hw,y,z1],[X+hw,y,z1],[X+hw,y,z0],[X-hw,y,z0]);
  /* and a stone face at each end, where it meets something squarer */for(const z of[z0,z1])for(const s of[-1,1]){const f=(a,e,p,t)=>q([X+s*a,y+p,z],[X+s*e,y+p,z],[X+s*e,y+t,z],[X+s*a,y+t,z]);f(hw,hw-.34,w1,h+.05);f(hw-.34,hw-.72,h*.84,h+.05);}
  const N=Math.max(1,Math.round((z1-z0)/(o.rib||3.4)));for(let i=0;i<=N;i++){const z=lerp(z0+.25,z1-.25,i/N);b.st(1);for(const s of[-1,1]){const x=X+s*hw;b.blk(Math.min(x,x-s*.20),y,z-.24,Math.max(x,x-s*.20),y+w1-.02,z+.24,TYC.st2,.05);b.blk(Math.min(x,x-s*.30),y,z-.30,Math.max(x,x-s*.30),y+.34,z+.30,TYC.dk,.06);b.blk(Math.min(x,x-s*.52),y+w1-.28,z-.28,Math.max(x,x-s*.52),y+w1+.10,z+.28,TYC.pale,.06,true);b.blk(Math.min(x-s*.3,x-s*.86),y+h*.84-.16,z-.24,Math.max(x-s*.3,x-s*.86),y+h*.84+.16,z+.24,TYC.st2,.05,true);}b.blk(X-hw+.7,y+h-.20,z-.24,X+hw-.7,y+h+.05,z+.24,TYC.pale,.05,true);
    if(i<N&&o.signs!==0){const zm=lerp(z0+.25,z1-.25,(i+.5)/N),S=o.signs||[2,4,8,10,5,14];for(const s of[-1,1])if((i+(s>0?1:0))%2===0)b.sign(S[(i*2+(s>0?1:0))%S.length],X+s*(hw-.02),y+w1*.62,zm,.72,-s*Math.PI/2,i%2?TYC.st:TYC.pale,{g:o.g||0});}}
  b.st(1);for(const s of[-1,1])b.blk(X+(s<0?-hw:hw-.14),y,z0,X+(s<0?-hw+.14:hw),y+.18,z1,TYC.dk,.04);
  tySol(R,X-hw-1.2,X-hw,z0,z1,y-6,y+h+3);tySol(R,X+hw,X+hw+1.2,z0,z1,y-6,y+h+3);tySol(R,X-hw,X+hw,z0,z1,y-2,y,{safe:o.safe===undefined?1:o.safe,floor:1});}
/* the hall's side of a room's wall, and its door */
function tyHallSide(k){const R=TYB[k];tySol(R,-7.4,-1.62,0,2.4,-4,20);tySol(R,1.62,7.4,0,2.4,-4,20);tySol(R,-1.7,1.7,0,2.4,3.5,20);tySol(R,-1.7,1.7,0,2.5,-2,0,{floor:1,safe:k==='pass'?0:1});if(k!=='pass'){const d=tyDyn(R,0,1.2,1.7,.34,4,4.2);d.dyn=false;d.y0=-.2;TYH.door[k]={d,o:0,to:0};}}

function*tyBuildPass(){const R=TYB.pass,b=new TyB();
  tyCorr(R,b,-60.8,-42,1.75,3.7,{signs:[4,2,10,4,8,5]});yield;tyCorr(R,b,-26,.05,1.75,3.7,{signs:[14,4,0,6,7,2]});yield;
  /* the first room: a floor that gave way a long time ago */
  tyShell(R,b,{x0:-6,x1:6,z0:-42,z1:-26,y0:0,y1:7.4,doors:[['n',0,1.6,3.3],['s',0,1.6,3.3,14]],ceil:3,holes:[[-1.6,1.6,-35.6,-32.4]],signs:[2,4,2,10]});yield;
  tyLedge(R,b,-6,6,-42,-38.6,0,-4,{lip:'s',s:{safe:1}});tyLedge(R,b,-6,6,-29.6,-26,0,-4,{lip:'n',s:{safe:1}});b.st(0);b.quad([-6,-4,-29.6],[6,-4,-29.6],[6,-4,-38.6],[-6,-4,-38.6],TYC.dk);for(const s of[-1,1])b.quad([s*6,-4,s*-34.1+(s>0?0:0)],[s*6,-4,-29.6],[s*6,0,-29.6],[s*6,0,-34.1],TYC.dk);b.quad([-6,-4,-38.6],[-6,-4,-29.6],[-6,0,-29.6],[-6,0,-38.6],TYC.dk);b.quad([6,-4,-29.6],[6,-4,-38.6],[6,0,-38.6],[6,0,-29.6],TYC.dk);
  /* what's left of it: four big stones, a comfortable stride apart */
  for(const[x,z,w,d,y,a]of[[-.7,-36.6,1.05,.9,-.08,.05],[.9,-34.4,1.1,.9,-.16,-.08],[-.6,-32.3,1.15,.85,-.06,.04]]){b.st(0);b.blk(x-w,y-3.9,z-d,x+w,y,z+d,TYC.st,.09);b.st(1);b.sign(4,x,y,z,1.1,Math.PI+a,TYC.pale,{up:1,d:.02,f:.1});tySol(R,x-w,x+w,z-d,z+d,-4,y);}
  for(const[x,z,s]of[[-4.2,-36.2,1.1],[4.4,-31.4,.9],[3.9,-37.2,.7],[-4.6,-31,.8]]){b.st(0);b.blk(x-s,-4,z-s*.8,x+s,-1.3-s*.5,z+s*.8,TYC.st2,.15);}
  tyPool(R,-6,6,-38.6,-29.6,-.95);R.water=(x,z,y)=>z>-38.6&&z<-29.6?-.95:null;yield;
  /* the story, on both long walls: people, a hill of steps, lights. Read it or don't */
  const st=[['moon','two','hill','rain'],['frog','hand','star','ring']];for(const s of[-1,1])for(let i=0;i<4;i++)b.sign(st[s<0?0:1][s<0?3-i:i],s*5.97,2.75,-38.6+i*3,1.7,-s*Math.PI/2,TYC.pale,{f:.16,d:.09,g:2});
  const r=mulberry(12);for(let i=0;i<9;i++){const s=i%2?1:-1,z=-41+r()*14;tyRoot(b,[[s*(5.9),7+r(),z],[s*5.6,4.6,z+(r()-.5)*2],[s*5.8,2,z+(r()-.5)*3],[s*(4.9+r()*.6),-1.5,z+(r()-.5)*4]],.10+r()*.10);for(let k=0;k<2;k++)tyLeaves(b,s*5.6,3.4+r()*3,z+(r()-.5),.8,4,r,{a:s>0?Math.PI:0});}
  for(let i=0;i<14;i++){const a=r()*6.28,q=1.7+r()*.3,x=Math.cos(a)*q,z=-34+Math.sin(a)*q,l=1+r()*2.6;tyRoot(b,[[x,8.6,z],[x+(r()-.5)*.3,7.2-l*.5,z+(r()-.5)*.3],[x+(r()-.5)*.5,7-l,z+(r()-.5)*.5]],.035,TYC.leaf2);tyLeaves(b,x,7-l*r(),z,.45,3,r);}
  yield;
  /* the curtain: roots and leaves, thick enough that you can't see the jungle from in here */
  for(let i=0;i<26;i++){const x=-1.7+3.4*(i+.5)/26,z=-60.4+(i%3)*.12;tyRoot(b,[[x,3.8,z],[x+(r()-.5)*.25,2.4,z+(r()-.5)*.15],[x+(r()-.5)*.3,1.1,z+(r()-.5)*.2],[x+(r()-.5)*.3,.15+r()*.5,z+(r()-.5)*.3]],.045+r()*.03,r()<.5?TYC.root:TYC.leaf);for(let k=0;k<4;k++)tyLeaves(b,x,.4+r()*3.1,z+.05,.42,3,r,{a:-Math.PI/2+Math.PI});}
  b.st(5.8);b.quad([-1.75,0,-60.9],[1.75,0,-60.9],[1.75,3.7,-60.9],[-1.75,3.7,-60.9],0xb8c890);
  tyFrog(b.st(1),-4.7,0,-40.6,.8,-2.3,TYC.pale,{eye:5.3,ec:TYC.glow});tyFrog(b,4.7,0,-27.4,.8,.7,TYC.pale,{eye:5.3,ec:TYC.glow});tySol(R,-5.3,-4.1,-41.2,-40,0,1);tySol(R,4.1,5.3,-28,-26.8,0,1);
  tyTorches(R,b,[[-1.24,2.0,-55,Math.PI/2],[1.24,2.0,-48,-Math.PI/2],[-3.9,2.7,-41.5,0,1.2],[3.9,2.7,-41.5,0,1.2],[-3.9,2.7,-26.5,Math.PI,1.2],[3.9,2.7,-26.5,Math.PI,1.2],[-1.24,2.0,-20.4,Math.PI/2],[1.24,2.0,-13.6,-Math.PI/2],[-1.24,2.0,-6.8,Math.PI/2]]);
  tyLamp(R,0,2,-59.4,0xc8dca0,9,.7).sky=1;tyMesh(R,b);tyMotes(R,-5,5,-1,5,-41,-27,60,.7);tyShaft(R,0,8.8,-34,1.6,1.6,-1,1.2,.6);tyLamp(R,0,-.4,-34,0x58c8a8,8,.45);
  tyHallSide('pass');R.ready=true;}

function*tyBuildHall(){const R=TYB.hall,b=new TyB(),AP=14,HS=5.8,r=mulberry(33);
  /* eight walls */
  for(const k in TYSIDE){const a=TYSIDE[k],f=tyFrame(a,16.4,0);b.at(f.x,0,f.z,a);const z=2.4,W=(u,v,s,t,d)=>b.quad([u,s,z+(d||0)],[v,s,z+(d||0)],[v,t,z+(d||0)],[u,t,z+(d||0)],TYC.st);b.st(0);
    W(-HS,-1.62,0,9);W(1.62,HS,0,9);W(-1.62,1.62,3.5,9);for(const s of[-1,1]){b.quad([s*1.62,0,z],[s*1.62,0,0],[s*1.62,3.5,0],[s*1.62,3.5,z],TYC.st);}b.quad([-1.62,3.5,z],[1.62,3.5,z],[1.62,3.5,0],[-1.62,3.5,0],TYC.st2);
    b.st(1);/* the doorway: three great stones a side, a lintel in two steps, and its sign in a round of its own */
    for(const s of[-1,1]){let y=0;for(let i=0;i<3;i++){const w=.85+(i===1?.22:0),h=1.16;b.blk(s<0?-1.66-w:1.66,y+.01,z-.05,s<0?-1.66:1.66+w,y+h-.01,z+.42-i*.05,i%2?TYC.st2:TYC.pale,.09,true);y+=h;}b.sign(s<0?4:10,s*2.14,1.75,z+.36,.52,0,TYC.st,{f:.04,d:.02});}
    b.blk(-2.75,3.52,z-.05,2.75,4.22,z+.52,TYC.pale,.10,true);b.blk(-2.15,4.24,z-.05,2.15,4.62,z+.40,TYC.st2,.08,true);b.blk(-1.0,4.64,z-.05,1.0,6.4,z+.30,TYC.pale,.22,true);b.sign(TYDSG[k],0,5.52,z+.31,1.28,0,TYC.pale,{g:k==='pass'?0:TYORD.includes(k)?TYORD.indexOf(k)+2:k==='up'?7:8,f:.10,d:.05});
    /* the band high up */
    b.blk(-HS,7.2,z-.05,HS,7.42,z+.34,TYC.pale,.06,true);b.blk(-HS,8.62,z-.05,HS,9.0,z+.44,TYC.pale,.09,true);for(let i=0;i<9;i++)b.sign([2,14,4,14,10,14,4,14,2][i],-4.96+i*1.24,8.02,z+.03,.82,0,i%2?TYC.st2:TYC.pale,{f:.10,d:.06,g:1});b.blk(-HS,0,z-.05,-2.9,.5,z+.22,TYC.dk,.08);b.blk(2.9,0,z-.05,HS,.5,z+.22,TYC.dk,.08);
    /* and a pillar on each corner, half in the wall */
    b.blk(-HS-.55,0,z-.7,-HS+.42,.9,z+.55,TYC.dk,.12);b.blk(-HS-.45,.9,z-.7,-HS+.30,6.5,z+.42,TYC.st2,.10);b.blk(-HS-.6,6.5,z-.7,-HS+.48,7.2,z+.62,TYC.pale,.14,true);yield;}
  b.m=null;const oct=(R0,y0,R1,y1,c,mt)=>{b.st(mt||0);b.turn(0,0,[[R0/Math.cos(Math.PI/8),y0],[R1/Math.cos(Math.PI/8),y1]],8,c,{a:Math.PI/8});};
  /* the roof: ring on ring, each reaching in over the last, and the sky at the top */
  let ap=14.2,y=9;for(let i=0;i<9;i++){const n=ap-1.24;oct(ap,y,n,y,TYC.st2);oct(n,y,n,y+1.12,i%3===1?TYC.pale:TYC.st);if(i%3===1)oct(n-.02,y+.46,n-.02,y+.64,TYC.teal,6);ap=n;y+=1.12;}oct(ap,y,ap,y+2.6,TYC.pale);oct(ap,y+2.6,0,y+2.6,0xffffff,5.9);TYH.top=y;yield;
  /* the floor: a ring of water let into it, and steps up to the bowl */
  oct(0,0,8.4,0,TYC.st);oct(8.4,0,8.4,-.3,TYC.pale,1);oct(8.4,-.3,9.5,-.3,TYC.teal,6);oct(9.5,-.3,9.5,0,TYC.pale,1);oct(9.5,0,17,0,TYC.st);for(const[a0,a1]of[[8.1,8.4],[9.5,9.8]]){oct(a1,0,a1,.04,TYC.pale,1);oct(a0,.04,a1,.04,TYC.pale,1);oct(a0,0,a0,.04,TYC.pale,1);}
  tySol(R,-17,17,-17,17,-3,-.3,{floor:1});
  R.S.push({x:0,z:0,hx:17,hz:17,y0:-3,y1:0,floor:1,safe:1,R,top:(x,z)=>{const q=Math.max(Math.abs(x),Math.abs(z),(Math.abs(x)+Math.abs(z))*.7071);return q>8.4&&q<9.5?-.3:0;}});
  for(const[q,h]of[[5.4,.3],[4.7,.6],[4.0,.9]]){oct(q,h-.3,q,h,TYC.st2,1);oct(0,h,q,h,TYC.st);oct(q,h-.06,q+.05,h-.06,TYC.pale,1);tyCyl(R,0,0,q+.12,-1,h);}
  /* the bowl: a stem of roots in stone, five petals, a light for each */
  b.st(1);b.turn(0,0,[[1.35,.9],[1.15,1.1],[.55,1.45],[.42,1.9],[.60,2.3],[1.5,2.62],[1.72,2.74],[1.70,2.86],[1.45,2.80],[.4,2.62],[0,2.58]],16,TYC.pale);tyCyl(R,0,0,1.15,.5,3);b.st(6);b.turn(0,0,[[1.44,2.805],[.4,2.63]],16,TYC.teal);
  for(let i=0;i<5;i++){const a=TYH.a5(i),s=Math.sin(a),c=Math.cos(a);b.st(1);for(let k=0;k<6;k++){const t0=k/6,t1=(k+1)/6,P=t=>[(1.5+.9*t)*s,2.7+.55*t*t,(1.5+.9*t)*c],w=t=>.42*Math.sin(Math.PI*(.18+.70*t)),A=P(t0),B=P(t1),q=(p,w)=>[[p[0]-c*w,p[1]+.07,p[2]+s*w],[p[0]+c*w,p[1]+.07,p[2]-s*w]],[a0,a1]=q(A,w(t0)),[b0,b1]=q(B,w(t1));b.quad(a0,A,B,b0,TYC.pale);b.quad(A,a1,b1,B,TYC.pale);}
    /* and a frog for each at the foot of the steps, looking at its own door */
    const g=TYSIDE[TYORD[i]],x=-Math.sin(g)*6.6,z=-Math.cos(g)*6.6;b.st(1);b.blk(x-.62,0,z-.62,x+.62,.42,z+.62,TYC.dk,.10);tyFrog(b,x,.42,z,.92,g,TYC.pale,{eye:5+(i+2)/10,ec:TYLCOL[TYORD[i]]});tyCyl(R,x,z,.72,0,1.6);}
  yield;
  /* green things: roots down from the hole in the roof, creepers in the corners */
  for(let i=0;i<20;i++){const a=r()*6.283,q=2.6,l=2+r()*6,x=Math.cos(a)*q,z=Math.sin(a)*q;tyRoot(b,[[x,y+2.2,z],[x*1.05,y-l*.4,z*1.05],[x*1.15+(r()-.5),y-l,z*1.15+(r()-.5)]],.05+r()*.05,r()<.5?TYC.root:TYC.leaf);for(let k=0;k<3;k++)tyLeaves(b,x*1.08,y-l*r(),z*1.08,.7,4,r);}
  for(let i=0;i<8;i++){if(i%2)continue;const a=(i+.5)*Math.PI/4,s=Math.sin(a),c=Math.cos(a),at=(d,o,h)=>[s*d+c*o,h,c*d-s*o];for(let k=0;k<4;k++){const o=(r()-.5)*1.6;tyRoot(b,[at(14.4,o,9.4),at(14.1,o*1.2,6),at(14.3,o*1.4,3),at(13.6-r(),o*1.8,.6),at(12.4-r()*1.4,o*2.6,.0)],.12+r()*.12);}for(let k=0;k<9;k++){const p=at(13.9,(r()-.5)*2.2,1+r()*7.6);tyLeaves(b,...p,.8,4,r,{a:Math.atan2(-c,-s)});}
    /* mushrooms that give off a little light of their own */for(let k=0;k<6;k++){const p=at(13.2-r()*1.1,(r()-.5)*2.6,0),h=.12+r()*.3;b.st(7);b.tube(p,[p[0],h,p[2]],.02,.016,5,0xd8d0b0);b.st(5);b.turn(p[0],p[2],[[.10+h*.22,h-.02],[.07+h*.18,h+.06],[0,h+.10]],8,0x58d8a0);}tyLamp(R,...at(12.6,0,.7),0x58e0a8,5,.55);}
  yield;tyTorches(R,b,[0,1,2,3,4,5,6,7].map(i=>{const a=(i+.5)*Math.PI/4,d=14.25;return[Math.sin(a)*d,3.2,Math.cos(a)*d,a+Math.PI,1.25];}),{r:16,k:1.25});tyMesh(R,b);
  {const g=new THREE.RingGeometry(8.4/Math.cos(Math.PI/8),9.5/Math.cos(Math.PI/8),8,1,Math.PI/8);g.rotateX(-Math.PI/2);const m=tyMesh(R,g,{w:1});m.position.y=-.08;m.updateMatrix();}
  R.shaft=tyShaft(R,0,y+1.6,0,2.6,2.6,.9,.6,.4);R.shaft.r=24;R.shaft.y=8;R.shaft.k=1.7;tyMotes(R,-10,10,.5,12,-10,10,130,.55);yield;
  /* the four drums by the north door: they come up out of the floor once all five lights are home */
  {const f=TYB.up.f;for(let i=0;i<4;i++){const g=new TyB(),x=[-4.75,-3.15,3.15,4.75][i];g.st(1);for(let j=0;j<8;j++){const a=j*Math.PI/4,q=.66;g.sign(TYSIGN[j],Math.sin(a)*q*.924,1.25,Math.cos(a)*q*.924,.44,a,j%2?TYC.pale:TYC.st,{f:.035,d:.03});}g.turn(0,0,[[.72,.72],[.66,.80],[.66,.96]],8,TYC.st2,{a:Math.PI/8});g.turn(0,0,[[.66,1.54],[.70,1.60],[.70,1.86],[.34,2.02],[.20,2.22],[0,2.26]],8,TYC.st2,{a:Math.PI/8});g.turn(0,0,[[.62,.96],[.62,1.54]],8,TYC.dk,{a:Math.PI/8});
      const s=new TyB();s.st(1);s.turn(0,0,[[.92,0],[.92,.18],[.80,.24],[.76,.66],[.86,.72],[.86,.78],[0,.78]],12,TYC.dk);for(let k=0;k<=i;k++)s.ball((k-i/2)*.20,.46,.79,.065,.065,.04,TYC.gold);const gr=new THREE.Group();gr.position.set(f.x+x*f.co+4.0*f.si,-2.4,f.z-x*f.si+4.0*f.co);R.g.add(gr);const m=tyMesh(R,g,{mv:1,p:gr}),q=tyMesh(R,s,{mv:1,p:gr});const S=tyCyl(TYB.up,x,4.0,.86,-1,2.2,{on:()=>TYH.up>.3});TYH.dr.push({g:gr,m,q,a:0,S});
      TYB.up.U.push({x,y:0,z:4.9,r:1.5,say:()=>TYH.up>.95&&!tyHas('dial')?'E: Turn the '+['first','second','third','fourth'][i]+' drum'+(tyDrum(i)<8?' ('+TYSIGN[tyDrum(i)]+')':''):null,act(){const v=tyV('dial'),p=8**i,c=Math.floor(v/p)%8;tyPut('dial',v+(((c+1)%8)-c)*p);tySnd('turn',.7);tyDialOk();}});}}
  /* a glow for each light, where it'll sit */
  TYORD.forEach((k,i)=>{const a=TYH.a5(i),o=TYH.orb[k]={k,a,x:Math.sin(a)*1.95,y:3.35,z:Math.cos(a)*1.95,s:tyGlow(R,TYLCOL[k],1.5),l:tyLamp(R,Math.sin(a)*2,3.5,Math.cos(a)*2,TYLCOL[k],15,.7),on:0};o.s.position.set(o.x,o.y,o.z);o.s.visible=false;o.l.on=0;});
  R.ready=true;}
/* the door slabs, once every room has its frame of one */
function*tyBuildDoors(){const R=TYB.hall;
  for(const k in TYH.door){const d=TYH.door[k],f=TYB[k].f,g=new TyB();g.st(0);g.blk(-1.6,0,-.24,1.6,3.6,.24,TYC.st2,.06,true);g.st(1);g.blk(-1.15,.35,.18,1.15,3.2,.34,TYC.pale,.10,true);g.sign(TYDSG[k],0,2.12,.345,1.3,0,TYC.pale,{f:.10,d:.04});for(let i=0;i<3;i++)g.sign(2,-.74+i*.74,.86,.345,.56,0,TYC.st,{f:.03,d:.02});g.st(6);g.blk(-1.02,1.24,.33,1.02,1.32,.37,TYC.teal,.01,true);d.m=tyMesh(R,g,{mv:1});d.m.position.set(f.x+f.si*1.2,0,f.z+f.co*1.2);d.m.rotation.y=f.a;d.bx=d.m.position.x;d.bz=d.m.position.z;yield;}}
TYH.a5=i=>TYSIDE[TYORD[i]]+Math.PI;      /* each petal towards its own door */
/* which sign drum i is showing: a scramble that goes with the run, and however often it's been turned */
const tyDrum=i=>{const r=tyDice(4);let s=0;for(let k=0;k<=i;k++)s=k+1+Math.floor(r()*7);return(s+Math.floor(tyV('dial')/8**i))%8;};
function tyDialOk(){if(tyHas('dial'))return;for(let i=0;i<4;i++)if(tyDrum(i)!==i)return;tyBit('dial');tyChime([0,2,4,5,7,9],.5,.16);toast('Sun, heron, wave, hand','Something very large has just made up its mind');}
const tyDoorOpen=k=>k==='frogs'?true:k==='beam'?tyHas('frogs'):k==='swing'?tyHas('beam'):k==='water'?tyHas('swing'):k==='scales'?tyHas('water'):k==='up'?tyHas('dial'):k==='pair'?TYH.two>0:true;

/* ================= the last room: where they keep the lights =================
   A round room full of still, black water, with a stone tree in the middle of it. Everybody who ever came this far has left a light, and yours is
   what wakes them. It's worked out from TYQ.fin, the moment yours was set down (on the clock), so you both see the same thing at the same time. */
tyRoom('sky',tyFrame(0,0,24),[-17,17,-17,17,-6,26],{pri:2,start:[0,0,13.5,0],look:{dim:1,a:0x2a3450,ag:0x20263a,f:0x080b14,fd:.00012,moss:.15,water:[.012,.022,.045],clear:.55},name:'The last room'});
const TYW={t:-1,n:2600,pts:null,ref:null,u:null,mine:[],m:0,said:0,tree:null,bloom:null};
const TYWM=()=>new THREE.ShaderMaterial({uniforms:{uT:FX.time,uK:{value:-1},uPx:{value:900},uMir:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`attribute vec4 s;attribute vec3 h,sg;uniform float uT,uK,uPx,uMir;varying vec3 c;varying float a;
  void main(){float r=length(position.xz),d=s.x;float w=uK-2.-r*.45-d*3.;float up=smoothstep(0.,2.2,w);vec3 p=position;p.y+=.05*sin(uT*1.1+d*40.)*(1.-smoothstep(9.,14.,uK));
    /* up off the water, round the room, and into the shapes of the signs on the dome */
    float t1=smoothstep(11.+d*9.,21.+d*9.,uK),t2=smoothstep(26.+d*4.,35.+d*4.,uK),t3=smoothstep(50.+d*8.,64.+d*9.,uK);
    float an=uT*.05*(.5+d)+d*6.283+t1*4.;vec3 q=vec3(cos(an)*(5.+8.*fract(d*7.3)),2.+13.*fract(d*13.7),sin(an)*(5.+8.*fract(d*7.3)));
    p=mix(p,q,t1);p=mix(p,sg,t2);vec3 z=h*vec3(.10,1.,.10);z.y=60.;p=mix(p,z,t3*t3);
    if(uMir<0.)p.y=-p.y;vec4 v=viewMatrix*modelMatrix*vec4(p,1.);float tw=.65+.35*sin(uT*(1.+d*2.)+d*80.);a=up*tw*(1.-smoothstep(.6,1.,t3));a=max(a,step(.985,d)*.5*tw*(1.-t3));
    c=mix(mix(vec3(1.,.74,.36),vec3(.55,.9,1.),step(.62,fract(d*5.1))),vec3(1.,.62,.78),step(.86,fract(d*5.1)));c=mix(c,vec3(1.,.93,.75),t2*(1.-t3)*.5);gl_PointSize=clamp(uPx*(.10+.09*s.y+.12*step(.985,d)-.03*t2)/-v.z,2.,40.);gl_Position=projectionMatrix*v;}`,
  fragmentShader:'varying vec3 c;varying float a;uniform float uMir;void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,0.,d);gl_FragColor=vec4(c*(k*k*.55+pow(k,7.)*1.3)*a*(uMir<0.?.45:1.),1.);}'});
function*tyBuildSky(){const R=TYB.sky,b=new TyB(),RR=15.2,r=mulberry(91);
  /* sixteen sides, a floor of water, a walk round the edge, a causeway to the island */
  b.st(0);b.turn(0,0,[[RR/.98,-.1],[RR/.98,8.6]],16,TYC.st2,{a:Math.PI/16});for(let i=0;i<16;i++){const a=i*Math.PI/8;if(i===8||i===0)continue;b.at(Math.sin(a+Math.PI/16)*RR,0,Math.cos(a+Math.PI/16)*RR,a+Math.PI/16+Math.PI);b.st(1);b.blk(-.42,0,-.35,.42,.7,.5,TYC.dk,.1);b.blk(-.32,.7,-.35,.32,7.2,.36,TYC.st,.09);b.blk(-.48,7.2,-.35,.48,7.9,.56,TYC.pale,.12,true);b.m=null;}
  b.st(1);b.turn(0,0,[[RR,7.9],[RR-.6,7.9],[RR-.6,8.6],[RR,8.6]],16,TYC.pale,{a:Math.PI/16});yield;
  /* the dome: plain and dark, because it's there to be drawn on */
  {const L=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI/2;L.push([RR*Math.cos(a)*.99+.01,8.6+11.6*Math.sin(a)]);}b.st(1);b.turn(0,0,L.slice(0,12),32,0x5a5870,{smooth:1});b.turn(0,0,[[2.0,20.1],[2.0,23]],16,TYC.pale);b.st(5.9);b.turn(0,0,[[2.0,23],[0,23.01]],16,0xdfeaff);b.st(1);}yield;
  tyMesh(R,b);const c=new TyB();
  c.st(0);c.turn(0,0,[[RR+.2,0],[RR-2.6,0],[RR-2.6,-4]],16,TYC.st,{a:Math.PI/16});c.st(1);c.turn(0,0,[[RR-2.4,0],[RR-2.4,.05],[RR-2.75,.05],[RR-2.75,-.2]],16,TYC.pale,{a:Math.PI/16});
  R.S.push({x:0,z:0,hx:16,hz:16,y0:-4,y1:0,floor:1,safe:1,R,top:(x,z)=>{const q=Math.hypot(x,z);return q>12.55?0:null;}});
  /* the stair, when you're high enough to be on it, and its own back to stop you walking in underneath */R.S.push({x:0,z:0,hx:16,hz:16,y0:-1,y1:21,floor:1,safe:0,R,top:(x,z)=>tySkyStair(x,z)});{const a=Math.PI*.8-.09*Math.PI*1.4;tyCyl(R,Math.sin(a)*14.1,Math.cos(a)*14.1,.75,0,1.75);}
  /* the wall is a ring: a sum rather than a box */R.wall=15.0-.36;
  tyLedge(R,c,-1.15,1.15,3.4,12.9,0,-4,{lip:'we',s:{safe:1}});for(let i=0;i<5;i++)for(const s of[-1,1]){const z=4.6+i*1.9;c.st(1);c.blk(s*1.32-.2,-.6,z-.2,s*1.32+.2,.34,z+.2,TYC.dk,.05);c.st(5.2);c.ball(s*1.32,.44,z,.09,.09,.09,0xffd890,{n:8,m:6});}
  c.st(1);c.turn(0,0,[[4.1,-4],[4.1,-.1],[3.95,0],[3.4,0],[3.4,.22],[2.7,.22],[2.7,.44],[0,.44]],20,TYC.st);tyCyl(R,0,0,4.0,-4,0,{safe:1});tyCyl(R,0,0,3.42,-1,.22);tyCyl(R,0,0,2.72,-1,.44);
  for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;c.sign([0,1,2,3,4,5,6,7][i],Math.sin(a)*3.05,.225,Math.cos(a)*3.05,.62,a+Math.PI,TYC.pale,{up:1,d:.012,f:.05,g:2});}yield;
  /* the tree: stone that has been taught to grow */
  const T=new TyB();T.st(1);const Tc=0x8f8f9c;for(let i=0;i<9;i++){const a=i*.698+.2,s=Math.sin(a),e=Math.cos(a);tyRoot(T,[[s*2.4,.40,e*2.4],[s*1.2,.75,e*1.2],[s*.45,1.9,e*.45],[Math.sin(a+.5)*.30,3.9,Math.cos(a+.5)*.30]],.26,Tc,{taper:.35,mt:1});}
  const tips=[];for(let i=0;i<9;i++){const a=i*.698,s=Math.sin(a),e=Math.cos(a),q=2.6+r()*2.2,h=6+r()*2.6;tyRoot(T,[[Math.sin(a+.4)*.2,3.6,Math.cos(a+.4)*.2],[s*.6,4.9,e*.6],[s*q*.6,h*.88,e*q*.6],[s*q,h,e*q]],.24,Tc,{taper:.8,mt:1});for(let k=0;k<4;k++){const t=.45+k*.16,x=s*q*t,z=e*q*t,y=lerp(5,h,t)+.2,a2=a+(k%2?.9:-.9),l=1+r()*1.3,X=x+Math.sin(a2)*l,Z=z+Math.cos(a2)*l,Y=y+.4+r()*.9;tyRoot(T,[[x,y-.1,z],[(x+X)/2,(y+Y)/2+.15,(z+Z)/2],[X,Y,Z]],.075,Tc,{taper:.7,mt:1,s:5});tips.push([X,Y,Z]);}tips.push([s*q,h,e*q]);yield;}
  tyCyl(R,0,0,1.25,0,4);tyMesh(R,T);
  /* flowers of glass at the ends, dark until they're wanted */
  const F=new TyB();F.st(5.3);for(const p of tips)for(let k=0;k<11;k++){const o=k<6,a=k*(o?1.047:1.2566)+(o?0:.5),s=Math.sin(a),e=Math.cos(a),q=o?1:.62,h=o?1:1.9,c1=o?0xff9ec0:0xffd2c0,c2=o?0xffc4d4:0xfff0d8,P=(u,v,w)=>[p[0]+(s*u+e*w)*q,p[1]+v*h,p[2]+(e*u-s*w)*q];F.quad(p,P(.16,.05,.10),P(.27,.13,0),P(.16,.05,-.10),c1);F.tri(P(.16,.05,.10),P(.30,.16,.09),P(.27,.13,0),c2);F.tri(P(.16,.05,-.10),P(.27,.13,0),P(.30,.16,-.09),c2);F.quad(P(.27,.13,0),P(.30,.16,.09),P(.40,.22,0),P(.30,.16,-.09),c2);}tyMesh(R,F);{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(tips.map(p=>[p[0],p[1]+.12,p[2]]).flat(),3));const m=TYW.bl=new THREE.Points(g,new THREE.PointsMaterial({map:tyGlowTex(),color:0xffb4c8,size:1.5,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.frustumCulled=false;m.renderOrder=6;TYW.blr=m;}yield;
  /* the bowl by the edge of the island, where yours goes in */
  c.st(1);c.turn(0,2.95,[[.34,.44],[.24,.52],[.17,.66],[.15,.86],[.20,1.0],[.36,1.12],[.45,1.22],[.46,1.25],[.42,1.25],[.30,1.17],[.1,1.12],[0,1.12]],28,TYC.pale,{smooth:1});c.st(6);c.turn(0,2.95,[[.215,1.005],[.30,1.075]],28,TYC.teal);tyCyl(R,0,2.95,.36,0,1.2);
  /* the stairs out: up the inside of the wall, and a slab at the top */
  {const N=46,a0=Math.PI*.80,a1=-Math.PI*.60;for(let i=0;i<N;i++){const t=i/N,a=lerp(a0,a1,t),e=lerp(a0,a1,(i+1.25)/N),y=(i+1)*.445,q0=RR-2.1,q1=RR+.1;const P=(A,q)=>[Math.sin(A)*q,Math.cos(A)*q];const A=P(a,q0),B=P(a,q1),C=P(e,q1),D=P(e,q0);c.st(1);const h=y-.5-.2*(i%3===0);c.quad([D[0],y,D[1]],[A[0],y,A[1]],[B[0],y,B[1]],[C[0],y,C[1]],i%2?TYC.st:TYC.pale);c.quad([A[0],h,A[1]],[A[0],y,A[1]],[D[0],y,D[1]],[D[0],h,D[1]],TYC.st2);c.quad([A[0],h,A[1]],[B[0],h,B[1]],[B[0],y,B[1]],[A[0],y,A[1]],TYC.st2);c.quad([A[0],h,A[1]],[D[0],h,D[1]],[C[0],h,C[1]],[B[0],h,B[1]],TYC.dk);}
   /* as ground it's one long ramp round the wall */TYW.ra=[a0,a1,N*.445];}
  tyMesh(R,c);yield;
  /* the other half of the room, upside down in the water: only what glows and what's pale needs to be there */
  {const g=new THREE.Group();g.scale.y=-1;g.position.y=-.36;const m=new THREE.Mesh(R.g.children[1].geometry,R.mt.m),q=new THREE.Mesh(R.g.children[2].geometry,R.mt.m),d=new THREE.Mesh(R.g.children[0].geometry,R.mt.m);for(const o of[m,q,d]){o.matrixAutoUpdate=false;g.add(o);}R.g.add(g);}
  {const g=new THREE.CircleGeometry(13.2,40);g.rotateX(-Math.PI/2);const m=tyMesh(R,g,{w:1});m.position.y=-.18;m.updateMatrix();}R.water=(x,z,y)=>y<4?-.18:null;yield;
  /* the lights */
  {const n=TYW.n,p=new Float32Array(n*3),s=new Float32Array(n*4),h=new Float32Array(n*3),sg=new Float32Array(n*3);
    /* points along the strokes of a sign, by looking at a small picture of it */
    const dots=k=>{const cv=document.createElement('canvas');cv.width=cv.height=96;const g=cv.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,96,96);g.strokeStyle=g.fillStyle='#fff';tyDrawSign(g,k,48,48,.82,4);const d=g.getImageData(0,0,96,96).data,l=[];for(let y=0;y<96;y++)for(let x=0;x<96;x++)if(d[(y*96+x)*4]>140)l.push([(x-48)/42,(48-y)/42]);return l;};
    const SG=['sun','heron','wave','hand','frog','two'],D=[];for(const k of SG){D.push(dots(k));yield;}
    for(let i=0;i<n;i++){if(i%500===499)yield;const a=tyH(i,1)*6.283,q=4.6+8*Math.sqrt(tyH(i,2));p.set([Math.sin(a)*q,-.10,Math.cos(a)*q],i*3);if(Math.abs(p[i*3])<1.7&&p[i*3+2]>0)p[i*3]+=Math.sign(p[i*3]||1)*1.9;s.set([tyH(i,3),tyH(i,4),tyH(i,5),tyH(i,6)],i*4);const u=tyH(i,7)*6.283;h.set([Math.sin(u)*8,20,Math.cos(u)*8],i*3);
      /* six great signs round the dome, big enough to walk under; one in eight is just a star */
      const k=i%8;if(k<6||k===6){const j=k===6?4:k,l=D[j],d=l[Math.floor(tyH(i,8)*l.length)],az=j*Math.PI/3+Math.PI,el=.62,sc=3.3,cx=d[0]*sc,cy=d[1]*sc,e=el+cy/13,A=az-cx/(13*Math.cos(el)),R0=13.3;sg.set([Math.sin(A)*Math.cos(e)*R0,7.0+Math.sin(e)*R0*.86,Math.cos(A)*Math.cos(e)*R0],i*3);}else{const e=.1+1.2*tyH(i,9),A=tyH(i,10)*6.283;sg.set([Math.sin(A)*Math.cos(e)*13.6,7+Math.sin(e)*11.4,Math.cos(A)*Math.cos(e)*13.6],i*3);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('s',new THREE.BufferAttribute(s,4));g.setAttribute('h',new THREE.BufferAttribute(h,3));g.setAttribute('sg',new THREE.BufferAttribute(sg,3));
    for(const k of[1,-1]){const m=TYWM();m.uniforms.uMir.value=k;const q=new THREE.Points(g,m);q.frustumCulled=false;q.renderOrder=k<0?1:6;if(k<0)q.position.y=-.36;R.g.add(q);k>0?TYW.pts=q:TYW.ref=q;}}
  R.g.add(TYW.blr);TYW.a=tyLamp(R,0,5.5,0,0xffd0b0,19,0);TYW.b=tyLamp(R,0,15,0,0xfff0d0,24,0);TYW.c=tyLamp(R,0,1.4,9,0xffc880,13,1.1);TYW.d=tyLamp(R,0,3.4,13,0x88a8ff,15,.9);TYW.e=tyLamp(R,0,2.4,-8,0x7090ff,19,1.0);TYW.f=[];for(let i=0;i<2;i++){const s=tyGlow(R,0xffffff,.9);s.visible=false;const l=tyLamp(R,0,1.5,3,0xffffff,8,0);TYW.f.push({s,l});}
  R.U.push({x:0,y:.44,z:2.95,r:1.9,say:()=>TYQ.fin?null:'E: Set your light down',act(){TYQ.fin=Math.max(1,Math.floor(tyT())%753570);tyKeepRun();TYW.who=1;}},
    {x:Math.sin(-Math.PI*.60)*13.9,y:20,z:Math.cos(-Math.PI*.60)*13.9,r:2.4,see:false,say:()=>tyHas('crown')||TYS.done?'E: Push the slab':null,act(){tyOutTop();}});
  R.near=[R,TYB.up];R.ready=true;}
/* feet in the last room: the round wall, the stairs round it */
function tySkyFeet(l){const q=Math.hypot(l.x,l.z);if(q>15&&!(Math.abs(l.x)<1.7&&l.z<0)){l.x*=14.95/q;l.z*=14.95/q;return true;}return false;}
/* how high the stair is at a spot on it, or null */
function tySkyStair(x,z){const q=Math.hypot(x,z),A=TYW.ra;if(!A||q<13.0||q>15.4)return null;let a=Math.atan2(x,z);const[a0,a1,h]=A;if(a>a0+.02)return null;const t=(a0-a)/(a0-a1);if(t<0||t>1.03)return null;return Math.min(h,.445+Math.floor(clamp(t,0,.9999)*46)*.445);}
function tyOutTop(){blackout(()=>{if(!TYM.in)return;tyLeave(TY.X+2.2,TY.Z+3.6,TY.Y+TYP.top+.02,Math.PI*.0-Math.PI/2);if(!told('tytop'))note('Notebook','That slab opens from up here too, now');});}
function tyInTop(){blackout(()=>{if(!P.foot||TYM.in||!TY.built)return;const a=-Math.PI*.52,R=TYB.sky;TYM.in=true;TYM.R=R;tyStand(R,Math.sin(a)*14,20.1,Math.cos(a)*14,0);TYM.fell=0;tyShow(true);});}

/* ---- the last room, playing out. t: seconds since the light went down ---- */
const TYSAY=[[3,'','You hear it touch the water'],[7,'Four thousand eight hundred and twelve lights','That\'s how many the notebook makes it. Now there\'s one more'],[27,'They\'ve been waiting for company','Everybody who ever got this far left one'],[42,'It\'s written round the floor','"Nobody who comes this far is the first. Nobody is the last."'],[60,'','And up they go']];
function tySkyTick(dt,live){const R=TYB.sky,u=TYW.pts?TYW.pts.material.uniforms:null;if(!u)return;const T=TYQ.fin?((tyT()-TYQ.fin)%753570+753570)%753570:-1,t=T>4000&&T>1e5?-1:T;const old=TYW.t;TYW.t=t;const k=t<0?-1:Math.min(t,200);u.uK.value=k;TYW.ref.material.uniforms.uK.value=k;const px=innerHeight*renderer.getPixelRatio();u.uPx.value=TYW.ref.material.uniforms.uPx.value=px;
  if(TYW.bl)TYW.bl.material.opacity=.10+.55*smooth(12,24,k)*(1-.4*smooth(58,72,k));const a=smooth(2,9,k),bl=smooth(12,24,k),hi=smooth(24,34,k)*(1-smooth(58,72,k)*.55),G=R.mt.u.uG.value;G[2]=.25+.75*a;G[3]=.05+bl*.95;G[9]=0;TYW.a.on=1;TYW.a.k=.55+.8*bl;TYW.b.on=1;TYW.b.k=.15+.75*hi;R.mt.u.uA.value.set(.165+.12*hi+.05*a,.20+.11*hi+.05*a,.315+.10*hi);TYW.e.k=1.0+.4*a;
  /* yours, and your mate's: they go round each other */
  const L=[];if(TYM.in)L.push(BIKECOLS[COOP.col][1]);for(const m of tyMates())if(L.length<2)L.push(BIKECOLS[m.col][1]);TYW.f.forEach((o,i)=>{const on=k>=0&&k<90&&i<L.length;o.s.visible=on;o.l.on=on?1:0;if(!on)return;o.s.material.color.set(L[i]);o.l.c.set(L[i]);const e=smooth(.2,3,k),w=smooth(10,20,k),g=k*.6+i*Math.PI,q=lerp(.25,2.8,w),y=k<3?lerp(1.6,.1,e):lerp(.1,3.6+Math.sin(k*.4+i)*1.2,w)+smooth(60,80,k)*17;const z=lerp(lerp(2.95,5.2,e),0,w);o.s.position.set(Math.sin(g)*q*(L.length>1||w?1:0),y,z+Math.cos(g)*q*(L.length>1||w?1:0));o.s.scale.setScalar(.9+.5*Math.sin(k*2)*.2+w*.5);o.l.x=o.s.position.x;o.l.y=y+.2;o.l.z=o.s.position.z;o.l.k=.8;});
  if(!live||t<0||TYM.R!==R)return;
  /* the tune: slow, five notes, never quite the same */
  if(old<0&&t<3){tySnd('note',.6,{n:12,soft:1});TYW.nt=1.5;}
  if(t<78&&(TYW.nt=(TYW.nt||0)-dt)<0){const s=Math.floor(t*2),r=tyH(s,TYQ.id),v=.18+.30*smooth(2,30,t)*(1-smooth(62,78,t));TYW.nt=t<20?1.1:.55+.55*(r>.7);const base=[0,2,4,7,5,4,2,1][Math.floor(t/4)%8];tySnd('note',v,{n:TYSCALE[clamp(base+Math.floor(r*4),0,13)],soft:r<.3});if(r<.35)tySnd('note',v*.7,{n:TYSCALE[clamp(base+4,0,13)]-12,soft:1,len:4});}
  for(const[q,x,y]of TYSAY)if(old<q&&t>=q&&t<q+3){if(x)toast(x,y);else toast(y);HINT.t=5.5;}
  if(t>66&&!tyHas('crown')){tyBit('crown');tyFinish();}}

/* ================= every frame ================= */
function tyShut(dt){/* how far each door has gone, wherever you are */TYH.two=Math.max(0,(TYH.two||0)-dt);
  if(TYM.in){const L=tyMates();if(TYM.R&&(TYM.R.k==='pair'||L.some(m=>{const x=m.fx-TY.X,z=m.fz-TY.Z;_tl.x=x;_tl.z=z;_tl.y=0;TYB.pair.f.L(_tl,_tw);return _tw.z<1.4&&_tw.z>-62&&Math.abs(_tw.x)<8;})))TYH.two=2;
    /* two riders in the hall, both near that door, and it opens by itself */else if(L.length&&tyLights()>=1){TYB.pair.f.L(TYM,_tl);if(_tl.z>2&&_tl.z<8&&Math.abs(_tl.x)<4)for(const m of L){_tw.x=m.fx-TY.X;_tw.z=m.fz-TY.Z;_tw.y=0;TYB.pair.f.L(_tw,_tyo);if(_tyo.z>2&&_tyo.z<8&&Math.abs(_tyo.x)<4){if(!TYH.two)tyChime([0,4,7],.4);TYH.two=2;}}}}
  /* walk up to a shut one and it tells you what it's waiting for */if(TYM.in&&TYM.R===TYB.hall&&!TYM.sp){let q=null;for(const k in TYH.door)if(TYH.door[k].o<.02&&TYB[k].ready){TYB[k].f.L(TYM,_tl);if(_tl.z>2&&_tl.z<4.1&&Math.abs(_tl.x)<1.9)q=k;}if(!q)TYH.at=0;else if((TYH.at=(TYH.at||0)+dt)>.45&&(TYH.said!==q||FX.time.value-TYH.sat>14)){TYH.said=q;TYH.sat=FX.time.value;const L=q==='pair'&&tyMates().length&&!tyLights()?['It wants two, and a light','Wake one of the five first, then come back here together']:TYWANT[q];if(L){toast(...L);HINT.t=4.5;}}}
  for(const k in TYH.door){const d=TYH.door[k],w=tyDoorOpen(k)?1:0;if(d.o===w)continue;if(TYM.in&&!d.mv&&!TYM.fresh){d.mv=1;if(w)tySnd('grind',.7,{len:2.6});}d.o=TYM.fresh?w:clamp(d.o+Math.sign(w-d.o)*dt/2.8,0,1);if(d.o===w)d.mv=0;d.d.y0=-.2+3.75*d.o;d.d.y1=4+3.75*d.o;if(d.m){d.m.position.y=3.72*d.o+(d.mv?Math.sin(FX.time.value*60)*.006:0);d.m.updateMatrix();}}}
function tyHallTick(dt){const H=TYH,R=TYB.hall,G=R.mt.u.uG.value,t=FX.time.value;
  TYORD.forEach((k,i)=>{const o=H.orb[k];if(!o)return;const on=tyHas(k);if(on&&!o.on){o.on=TYM.fresh?1:.001;if(!TYM.fresh&&TYM.in)tyFlight(k);}if(!on)o.on=0;if(o.on>0&&o.on<1&&!H.fly.some(f=>f.k===k))o.on=Math.min(1,o.on+dt*1.2);const v=on&&o.on>.01?o.on:0;o.s.visible=v>0;o.l.on=v;o.s.position.set(o.x,o.y+.08*Math.sin(t*1.1+i*2),o.z);o.s.scale.setScalar(1.35*v+.12*Math.sin(t*2.3+i));G[i+2]=v>0?.9*v:tyDoorOpen(k)?.45+.25*Math.sin(t*2.2):.06;});
  G[7]=tyHas('dial')?1:tyLights()>=5?.4+.3*Math.sin(t*2):.05;G[8]=tyMates().length?.55+.3*Math.sin(t*2):.22;G[1]=.10+.16*tyLights();
  const w=tyLights()>=5?1:0;if(H.up!==w){if(TYM.fresh)H.up=w;else{if(w&&H.up===0&&TYM.in){tySnd('grind',.7,{len:3.4});}H.up=clamp(H.up+(w?1:-1)*dt/3.6,0,1);}for(const d of H.dr){d.g.position.y=lerp(-2.4,0,H.up);}}
  H.dr.forEach((d,i)=>{const to=-tyDrum(i)*Math.PI/4+TYB.up.f.a;if(d.q){d.q.rotation.y=TYB.up.f.a;}d.a=TYM.fresh?to:turn_(d.a,to,1-Math.exp(-dt*7));d.m.rotation.y=d.a;});}
/* a light on its way home: out of its room and along to the bowl, and you can walk along under it */
function tyFlight(k){const R=TYB[k],p=R.lightAt||[0,1.4,-20],s=tyGlow(TYB.hall,TYLCOL[k],1.6);_tl.x=p[0];_tl.y=p[1];_tl.z=p[2];const a=R.f.W(_tl,{}),d={x:0,y:2.2,z:-4};const e=R.f.W(d,{});const c=R.f.W({x:0,y:2.2,z:3},{}),o=TYH.orb[k];o.on=.001;TYH.fly.push({k,s,t:0,L:[[a.x,a.y,a.z],[a.x*.98,a.y+1.6,a.z*.98],[lerp(a.x,e.x,.6),Math.max(a.y*.5,2.6),lerp(a.z,e.z,.6)],[e.x,e.y,e.z],[c.x,c.y,c.z],[o.x*1.6,4.4,o.z*1.6],[o.x,o.y,o.z]],l:tyLamp(R,p[0],p[1],p[2],TYLCOL[k],11,.9)});}
const _tyCv=new THREE.Vector3();
function tyFlyTick(dt){for(let i=TYH.fly.length-1;i>=0;i--){const f=TYH.fly[i],R=TYB[f.k];if(!f.c)f.c=new THREE.CatmullRomCurve3(f.L.map(p=>new THREE.Vector3(...p)),false,'centripetal');f.t+=dt/11;const u=smooth(0,1,Math.min(1,f.t));f.c.getPoint(u,_tyCv);f.s.position.copy(_tyCv);f.s.position.y+=.12*Math.sin(FX.time.value*2.1);f.s.scale.setScalar(1.5+.15*Math.sin(FX.time.value*5));R.f.L(_tyCv,_tl);f.l.x=_tl.x;f.l.y=_tl.y;f.l.z=_tl.z;if(f.t>=1){TYH.fly.splice(i,1);TYB.hall.g.remove(f.s);f.s.material.dispose();R.L.splice(R.L.indexOf(f.l),1);TYH.orb[f.k].on=.3;if(TYM.in)tyChime([TYORD.indexOf(f.k),TYORD.indexOf(f.k)+2,TYORD.indexOf(f.k)+4],.45);}}}
/* the lights are out in the corridor too, so it's drawn wherever the hall is */
/* which rooms are worth drawing from where you are */
function tySeen(){const M=TYM,R=M.R;for(const Q of TYR)Q.v=Q===R;const H=TYB.hall;if(R===H)for(const k in TYSIDE){const Q=TYB[k];Q.v=k==='pass'||TYH.door[k]&&TYH.door[k].o>.02;}
  else if(R.k in TYSIDE){R.f.L(M,_tl);if(!(R.k==='up')||_tl.z>-12&&_tl.y<6)H.v=!TYH.door[R.k]||TYH.door[R.k].o>.02;if(R.k==='up'&&_tl.y>19)TYB.sky.v=true;if(R.k==='pass')for(const k of['up'])TYB[k].v=TYH.door[k].o>.02&&_tl.z>-20;}
  if(R.k==='sky')TYB.up.v=true;if(TYH.fly.length)H.v=true;
  for(const Q of TYR)if(Q.g.visible!==!!Q.v)Q.g.visible=!!Q.v;}
/* sun by day, moon by night, through every slot */
function tySkyLight(){const h=W.hour,day=smooth(5.6,8,h)*smooth(19.6,17.5,h),low=smooth(5.4,6.6,h)*smooth(9,7.2,h)+smooth(16,18,h)*smooth(19.8,18.8,h),k=.42+.58*day*(1-W.rain*.4),c=TYSHU.c.value;c.set(lerp(.55,1,Math.max(day,low)),lerp(.70,.92-.22*low,Math.max(day,low)),lerp(1.05,.74-.34*low,Math.max(day,low)));TYSHU.k.value=k;for(const R of TYR){if(!R.v)continue;R.mt.u.uG.value[9]=.65*k+.1;for(const l of R.L)if(l.sky){l.on=k;l.c.setRGB(c.x,c.y,c.z);}}TY.day=day;}
const _tyF=()=>{for(const R of TYR)for(const im of R.fl||[])im.visible=R.v;};
function tyAll(dt,live){const M=TYM;
  if(M.in){if(M.lastR!==M.R){M.lastR=M.R;if(M.R.name&&!M.fresh&&M.R!==TYB.hall&&!(M.said||(M.said={}))[M.R.k]){M.said[M.R.k]=1;const L=TYHELLO[M.R.k];if(L)toast(...L);}}
    if(live&&!TYQ.fin)TYQ.s=Math.min(16000,TYQ.s+dt);tyMerge();}
  else if(COOP.mates.size&&_frameN%20===0)tyMerge();
  tyShut(dt);for(const R of TYR)if(R.ready&&R.tick)for(const s of R.D){s.px=s.x;s.py=s.y1;s.pz=s.z;}
  const t=tyT();for(const R of TYR)if(R.ready&&R.tick&&(M.in||R.always))R.tick(t,dt,live);
  if(!M.in)return;
  if(live){if(keys['t'])keys['t']=false;tyMove(Math.min(dt,.05),live);if(M.R===TYB.sky){const f=M.R.f;f.L(M,_tl);if(tySkyFeet(_tl)){f.W(_tl,_tw);M.x=_tw.x;M.z=_tw.z;tyFeet();}}}
  if(!M.in)return;tyHallTick(dt);tyFlyTick(dt);if(M.R===TYB.sky||TYB.sky.v)tySkyTick(dt,live);
  tySeen();tySkyLight();const cx=FT.x,cy=(FT.y||0)+1.65,cz=FT.z;for(const R of TYR)if(R.v)tyLight(R,cx,cy,cz);TYMOT.uniforms.uPx.value=innerHeight*renderer.getPixelRatio();
  tyHum(live,dt,!!M.R.water);M.fresh=0;if(_tyKR&&(TY.kt=(TY.kt||0)-dt)<0){TY.kt=2;tyKeepNow();}
  /* the way out, through the roots */if(M.R===TYB.pass){M.R.f.L(M,_tl);if(_tl.z<-60.55){tyLeave();FT.y=TY.Y;tySnd('crumble',.25);}}}
const TYWANT={beam:['Not yet','It\'s waiting for the light behind the frog door'],swing:['Not yet','It\'s waiting for the light in the room with the eye on it'],water:['Not yet','It\'s waiting for the light behind the leaf door'],scales:['Not yet','It\'s waiting for the light behind the fish door'],up:['The tall door','Five lights first. Then whatever it is that comes up out of the floor'],pair:['This one wants two','Not today, then. Bring somebody you like. It isn\'t going anywhere']};
const TYHELLO={pass:['It\'s cool in here, and it smells of rain'],frogs:['The Frogs\' Steps','Frogs float. Most stones don\'t'],beam:['The House of the Eye','It wants light, and it\'s particular about where'],swing:['The Long Garden','Everything in here is on the move. None of it\'s in a hurry'],water:['Three Cisterns','Eight, five and three. Somebody enjoyed setting this'],scales:['The Sleeping Cat','Don\'t worry. It\'s stone. Probably'],up:['The Quiet Floor','Read the wall before you trust the ground'],pair:['The Pair\'s Way','One of you holds, the other one goes'],sky:['Oh']};
