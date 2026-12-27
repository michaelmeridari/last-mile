/* ---------- the pyramid's chambers ----------
   Five for anybody, one for two, and the climb at the end. Each is built in its own frame (js/ttpkit.js): z 0 is the door from the hall, -z further in, floor 0.
     frogs    stepping stones that sink, and some that don't         beam    a beam of light and five mirrors to turn
     swing    everything moves, by the clock                         water   three cisterns: 8, 5 and 3
     scales   a stone cat to be balanced by three of six weights     pair    two riders, neither of whom can do it alone
     up       a floor to be read off the wall, and the long way up
   Where a stone is comes from tyT() or from who's standing on what, so both riders have the same one. Going back is always possible: gates only stop
   you going forward, whoever falls in is put back on the last ledge, and the notebook can always take you to the hall. */
/* who's standing in this room, in its own frame: you first */
const _tyW=[];function tyWho(R){_tyW.length=0;const put=(x,y,z,me)=>{_tyo.x=x;_tyo.y=y;_tyo.z=z;const l=R.f.L(_tyo,{});if(tyInBB(R,l,.5)){l.me=me;_tyW.push(l);}};if(TYM.in&&!TYM.sp)put(TYM.x,TYM.y,TYM.z,true);for(const m of tyMates())put(m.fx-TY.X,m.fy-TY.Y,m.fz-TY.Z,false);return _tyW;}
const tyOn=(W,s)=>W.some(p=>Math.abs(p.x-s.x)<s.hx+.24&&Math.abs(p.z-s.z)<s.hz+.24&&p.y>s.y1-.5&&p.y<s.y1+(p.me?.12:.7)&&(!p.me||TYM.air<=0));
/* the walls and the bottom of a pit */
function tyPit(b,x0,x1,z0,z1,y,yb,c){b.st(0);c=c||TYC.dk;b.quad([x0,yb,z1],[x1,yb,z1],[x1,yb,z0],[x0,yb,z0],c);b.quad([x0,yb,z0],[x1,yb,z0],[x1,y,z0],[x0,y,z0],c);b.quad([x1,yb,z1],[x0,yb,z1],[x0,y,z1],[x1,y,z1],c);b.quad([x0,yb,z1],[x0,yb,z0],[x0,y,z0],[x0,y,z1],c);b.quad([x1,yb,z0],[x1,yb,z1],[x1,y,z1],[x1,y,z0],c);}
/* where a room's light waits: a stone flower on a stem. E wakes it, and it goes home by itself */
function tyFlower(R,b,x,y,z,k){b.st(1);b.turn(x,z,[[1.1,y],[1.1,y+.14],[.85,y+.16],[.85,y+.30],[.30,y+.36],[.20,y+.7],[.24,y+.92],[.55,y+1.08],[.60,y+1.16],[.40,y+1.10],[0,y+1.06]],12,TYC.pale);for(let i=0;i<7;i++){const a=i*.8976,s=Math.sin(a),c=Math.cos(a);b.st(5.1);b.quad([x+s*.42-c*.10,y+1.10,z+c*.42+s*.10],[x+s*.42+c*.10,y+1.10,z+c*.42-s*.10],[x+s*.80+c*.13,y+1.42,z+c*.80-s*.13],[x+s*.80-c*.13,y+1.42,z+c*.80+s*.13],TYLCOL[k]);}
  tyCyl(R,x,z,1.12,y-1,y+.15);tyCyl(R,x,z,.62,y,y+1.3);const l=tyLamp(R,x,y+1.75,z,TYLCOL[k],10,.9),g=tyGlow(R,TYLCOL[k],1.3);g.position.set(x,y+1.72,z);R.lightAt=[x,y+1.7,z];R.wake={l,g};
  R.U.push({x,y,z,r:2.2,see:false,say:()=>tyHas(k)||R.can&&!R.can()?null:'E: Wake the light',act(){if(!tyBit(k))return;tyChime([0,2,4,7,9],.5,.13);const n=tyLights();toast(TYWOKE[k][0],TYWOKE[k][1]);HINT.t=5;if(n>=5)setTimeout(()=>{if(TYM.in)note('Notebook','That\'s all five. Something\'s coming up out of the floor in the hall');},9000);}});}
const TYWOKE={frogs:['It opens its eyes','And off it goes, home. Keep up'],beam:['There you are','It\'s been in the dark since before roads'],swing:['It was only dozing','You can walk down. They\'ve put the stairs out'],water:['Level, and level','It bobs about a bit, then remembers the way'],scales:['The cat doesn\'t wake','The light does, though']};
function tyFlowerTick(R,k){const on=!tyHas(k),t=FX.time.value;R.mt.u.uG.value[1]=on?.55+.3*Math.sin(t*1.8):.12;if(R.wake){R.wake.g.visible=on;R.wake.g.scale.setScalar(1.25+.15*Math.sin(t*2.4));R.wake.l.on=on?1:0;}}
/* the bit every room starts with: a passage from the hall's door */
function tyWay(R,b,k,z1){tyHallSide(k);tyCorr(R,b,z1,0,1.62,3.5,{signs:[tySg(TYDSG[k]),2,4,14]});tyTorches(R,b,[[-1.12,2.0,z1*.5,Math.PI/2]],{r:9});}
/* steps that slide out of the right hand wall once a room's done, from a down to b */
function tyWayDown(R,k,x0,x1,z0,z1,y0,y1){const n=Math.ceil(Math.abs(z1-z0)/1.02),g=new TyB();g.st(0);g.blk(-(x1-x0)/2,-.34,-.505,(x1-x0)/2,0,.505,TYC.st,.05,true);const im=tyInst(R,g,n);im.visible=false;const S=[];for(let i=0;i<n;i++){const t=(i+.5)/n;S.push(tySol(R,x0,x1,lerp(z0,z1,t)-.52,lerp(z0,z1,t)+.52,lerp(y0,y1,t)-.34,lerp(y0,y1,t),{on:()=>R.wd>.98}));}R.wd=0;const m=new THREE.Matrix4();
  return dt=>{const w=tyHas(k)?1:0;if(R.wd===w&&!TYM.fresh)return;R.wd=TYM.fresh?w:clamp(R.wd+(w?1:-1)*dt/3.2,0,1);im.visible=R.wd>0;for(let i=0;i<n;i++){const s=S[i],q=smooth(0,1,clamp(R.wd*3-i/n*2,0,1));m.makeTranslation(s.x+(1-q)*(x1-x0+.3),s.y1,s.z);im.setMatrixAt(i,m);}im.instanceMatrix.needsUpdate=true;};}
/* creepers over a wall: side s (-1 left, 1 right) at x, from z0 to z1 */
function tyCreep(b,x,s,z0,z1,y0,y1,n,r){for(let i=0;i<n;i++){const z=lerp(z0,z1,r()),t=lerp(y0+(y1-y0)*.5,y1,r()),l=(t-y0)*(.4+r()*.6);tyRoot(b,[[x-s*.05,t,z],[x-s*.22,t-l*.4,z+(r()-.5)*1.2],[x-s*.12,t-l*.75,z+(r()-.5)*1.6],[x-s*.3,t-l,z+(r()-.5)*1.8]],.05+r()*.08,r()<.6?TYC.root:TYC.leaf,{s:6});for(let k=0;k<3;k++)tyLeaves(b,x-s*.2,t-l*r(),z+(r()-.5)*1.2,.7,4,r,{a:s>0?Math.PI:0});}}

/* ================= 1. the Frogs' Steps ================= */
tyRoom('frogs',tyFrame(TYSIDE.frogs,16.4,0),[-10,10,-45,1.2,-7,14],{look:{a:0x44565c,ag:0x323c36,f:0x0d1918,fd:.0003,moss:1,water:[.03,.15,.12]},name:'The Frogs\' Steps'});
function*tyBuildFrogs(){const R=TYB.frogs,b=new TyB(),r=mulberry(5);tyWay(R,b,'frogs',-9);
  tyShell(R,b,{x0:-9,x1:9,z0:-44,z1:-9,y0:0,y1:11,doors:[['s',0,1.6,3.3,4]],ceil:4,sh:.75,holes:[[-2.4,2.4,-18.5,-15.5],[-2.4,2.4,-36,-33]],signs:[4,2,10,2]});yield;tyPit(b,-9,9,-44,-9,0,-4.6);
  tyLedge(R,b,-9,9,-12.4,-9,0,-4.6,{lip:'n',s:{safe:1}});tyLedge(R,b,-3.4,3.4,-24.4,-21.6,.0,-4.6,{s:{safe:1}});tyLedge(R,b,-3.4,3.4,-34.6,-31.8,.3,-4.6,{s:{safe:1}});tyLedge(R,b,-9,9,-44,-40.6,.9,-4.6,{lip:'s',s:{safe:1}});
  R.water=()=>-1.15;tyPool(R,-9,9,-44,-9,-1.15);
  /* a very big one, on the far wall, with the water coming out of its mouth */
  b.st(1);tyFrog(b,0,1.3,-42.6,2.9,Math.PI,TYC.pale,{eye:5.1,ec:0xa8ffb0});tySol(R,-1.6,1.6,-44,-41.4,0,5);for(const s of[-1,1]){tyFrog(b,s*7.2,0,-10.4,.8,Math.PI-s*.9,TYC.st,{eye:5.2,ec:TYC.glow});tySol(R,s*7.2-.55,s*7.2+.55,-11,-9.8,0,.9);}
  tyFlower(R,b,5.2,.9,-42.4,'frogs');tyCreep(b,-9,-1,-43,-10,-1,9,13,r);yield;tyCreep(b,9,1,-43,-10,-1,9,13,r);
  for(let i=0;i<26;i++){const x=(r()-.5)*17,z=-13-r()*27;if(Math.abs(x)<4.6)continue;/* lily pads */const s=.35+r()*.5;b.st(3);b.turn(x,z,[[s,-1.12],[0,-1.11]],9,r()<.5?0x4c8a3c:0x6aa04a,{a:r()*6});if(r()<.35){b.st(5.2);b.turn(x+.1,z,[[.02,-1.1],[.16,-.98],[.05,-1.02]],7,0xffc0e0);}}
  tyTorches(R,b,[[-8.5,2.6,-16,Math.PI/2,1.2],[8.5,2.6,-20,-Math.PI/2,1.2],[-8.5,2.6,-28,Math.PI/2,1.2],[8.5,2.6,-32,-Math.PI/2,1.2],[-8.5,3.2,-41.6,Math.PI/2,1.2],[8.5,3.2,-41.6,-Math.PI/2,1.2]],{r:12});yield;tyMesh(R,b);yield;
  tyShaft(R,0,12.3,-17,2.4,1.5,-1.1,.8,1);tyShaft(R,0,12.3,-34.5,2.4,1.5,-1.1,.8,1);tyMotes(R,-8,8,-.8,6,-42,-10,110,.3);tyLamp(R,0,-.4,-28,0x4fc89a,13,.45);
  /* the stones. frog: carved with one, and stays put. fish: carved with a fish, and goes down like one. t: how long before it notices you */
  R.st=[];const G={};for(const k of['frog','fish','snail']){const g=new TyB();g.st(0);g.blk(-1,-3.6,-1,1,0,1,TYC.st,.10);g.st(1);g.blk(-.86,-.02,-.86,.86,.035,.86,TYC.pale,.05);g.st(0);g.sign(k,0,.036,0,1.05,Math.PI,TYC.pale,{up:1,d:.012,f:.06,g:k==='frog'?3:0});G[k]=g.build();}
  const put=(x,z,k,o)=>{const s=tyDyn(R,x,z,.95,.95,0,3.6,Object.assign({k,b:0,dp:0,ld:0,up:0},o));s.y1=s.b;s.m=tyMesh(R,G[k],{mv:1});s.m.rotation.y=o&&o.r||0;R.st.push(s);return s;};
  put(-.8,-14.5,'frog');put(1.2,-16.9,'snail');put(-.9,-19.3,'snail');
  put(-2.2,-26.6,'fish');put(1.3,-26.7,'snail');put(-1.9,-29.3,'snail');put(2.3,-29.5,'fish');put(-4.7,-27.6,'frog');
  put(.6,-36.7,'snail',{bob:0});put(-1.5,-38.6,'frog',{bob:2.4,small:1});put(1.9,-38.7,'fish');
  R.down=tyWayDown(R,'frogs',7.0,8.9,-40.4,-12.5,.9,0);R.can=()=>TYM.R===R;R.ready=true;}
TYB.frogs.reset=()=>{for(const s of TYB.frogs.st||[]){s.dp=s.ld=0;}};
TYB.frogs.tick=(t,dt)=>{const R=TYB.frogs,W=tyWho(R);for(const s of R.st){const o=tyOn(W,s);if(s.k==='frog')s.dp=lerp(s.dp,o?.06:0,Math.min(1,dt*6));else{s.ld=o?s.ld+dt:0;if(o&&s.ld>(s.k==='fish'?.12:.85)){if(s.dp<.02)tySnd('sink',.4,{cool:.3});s.dp=Math.min(2.6,s.dp+dt*(s.k==='fish'?3.4:.95));s.up=.7;}else if((s.up-=dt)<0)s.dp=Math.max(0,s.dp-dt*1.1);}
    s.y1=s.b-s.dp+(s.bob!==undefined?.30+.42*Math.sin(t*.95+s.bob):0);s.y0=s.y1-3.6;s.m.position.set(s.x+(s.ld>.3&&s.k!=='frog'?Math.sin(t*46)*.008:0),s.y1,s.z);}
  R.mt.u.uG.value[2]=.5;R.mt.u.uG.value[3]=.35+.15*Math.sin(t*1.3);tyFlowerTick(R,'frogs');R.down(dt);};

/* ================= 2. the House of the Eye ================= */
/* everything on a floor plan: mirrors stand at MIR, and turn by eighths of half a turn. The first five are the way through; the sixth is just polite */
tyRoom('beam',tyFrame(TYSIDE.beam,16.4,0),[-13,13,-40,1.2,-3,12],{look:{dim:1.1,a:0x4a4c56,ag:0x3e362c,f:0x121216,fd:.00016,moss:.35},name:'The House of the Eye'});
const TYBM={MIR:[[4,-13],[-4,-21],[8,-21],[8,-29],[0,-29],[-8,-29]],SOL:[],EYE:[[0,-17],[2,-21],[8,-25]],PIL:[[4,-17.6],[-8.4,-21],[3.6,-25.4],[-3.6,-13.6+9]],src:[-12,-13,1,0],pts:[],eye:[0,0,0],lit:false,door:0,v:-1,id:-1,cur:[]};TYBM.PIL.pop();
{const D=[[1,0],[-.7071,-.7071],[1,0],[0,-1],[-1,0],[0,-1]];for(let i=0;i<5;i++){let b=0,bd=9;for(let k=0;k<8;k++){const m=k*Math.PI/8,nx=Math.sin(m),nz=Math.cos(m),d=D[i][0]*nx+D[i][1]*nz,e=Math.hypot(D[i][0]-2*d*nx-D[i+1][0],D[i][1]-2*d*nz-D[i+1][1]);if(e<bd){bd=e;b=k;}}TYBM.SOL.push(b);}TYBM.SOL.push(3);}
const tyMir=i=>{const r=tyDice(1);let s=0;for(let k=0;k<=i;k++)s=TYBM.SOL[k]+1+Math.floor(r()*7);return(s+Math.floor(tyV('beam')/8**i))%8;};
/* where the light goes: a list of corners */
function tyTrace(){const B=TYBM,P=B.pts;P.length=0;let[x,z,dx,dz]=B.src;P.push([x,z]);B.eye=[0,0,0];B.lit=false;for(let n=0;n<18;n++){let bt=1e9,hit=null,k=-1;const near=(cx,cz,r)=>{const u=(cx-x)*dx+(cz-z)*dz;if(u<.3)return null;const v=Math.abs((cx-x)*dz-(cz-z)*dx);return v<r?u:null;};
    B.MIR.forEach((m,i)=>{const u=near(m[0],m[1],.25);if(u!==null&&u<bt){const a=tyMir(i)*Math.PI/8,q=Math.abs(dx*Math.sin(a)+dz*Math.cos(a));if(q>.1){bt=u;hit='m';k=i;}}});for(const p of B.PIL){const u=near(p[0],p[1],.62);if(u!==null&&u-.5<bt){bt=u-.5;hit='p';}}
    /* the walls, and the door with the crystal in it */for(const[w,q]of[[(12-x)/dx,0],[(-12-x)/dx,0],[(-9.2-z)/dz,0],[(-34-z)/dz,1]])if(w>.01&&w<bt){bt=w;hit=q?'n':'w';}
    B.EYE.forEach((e,i)=>{const u=near(e[0],e[1],.25);if(u!==null&&u<bt)B.eye[i]=1;});
    const nx=x+dx*bt,nz=z+dz*bt;if(hit==='n'&&Math.abs(nx)<.4&&dz<-.9){B.lit=true;P.push([0,-37.4]);return;}P.push([nx,nz]);if(hit!=='m')return;const a=tyMir(k)*Math.PI/8,c=Math.sin(a),e=Math.cos(a),d=dx*c+dz*e;dx-=2*d*c;dz-=2*d*e;x=nx;z=nz;}}
function*tyBuildBeam(){const R=TYB.beam,b=new TyB(),B=TYBM,r=mulberry(8);tyWay(R,b,'beam',-9);
  tyShell(R,b,{x0:-12,x1:12,z0:-34,z1:-9,y0:0,y1:9.6,doors:[['s',0,1.6,3.3,15],['n',0,1.3,2.9,15,3]],ceil:3,si:.8,signs:[15,14,0,14]});yield;tyLedge(R,b,-12,12,-34,-9,0,-.2,{lip:0,s:{safe:1,floor:1}});
  tyShell(R,b,{x0:-3,x1:3,z0:-40,z1:-34.8,y0:0,y1:5.4,doors:[['s',0,1.3,2.9]],ceil:2,step:3});tyLedge(R,b,-3,3,-40,-34,0,-.2,{lip:0,s:{safe:1,floor:1}});tyFlower(R,b,0,0,-37.8,'beam');
  /* lines let into the floor: they show which places can see which, if you're looking */
  b.st(6);const ln=(p,q)=>{const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),nx=-dz/l*.05,nz=dx/l*.05;b.quad([p[0]-nx,.012,p[1]-nz],[p[0]+nx,.012,p[1]+nz],[q[0]+nx,.012,q[1]+nz],[q[0]-nx,.012,q[1]-nz],TYC.teal);};const M=B.MIR;ln([-12,-13],M[0]);ln(M[0],M[1]);ln(M[1],M[2]);ln(M[2],M[3]);ln(M[3],M[5]);ln(M[4],[0,-34]);ln(M[1],M[5]);
  for(const[x,z]of B.PIL){b.st(1);b.turn(x,z,[[.85,0],[.85,.3],[.62,.42],[.52,.8],[.50,6.6],[.75,7.1],[.95,7.4],[.95,8]],10,TYC.st2);tyCyl(R,x,z,.72,0,9);for(let i=0;i<3;i++)b.sign([15,0,14][i],x,2+i*1.3,z+.47,.6,0,TYC.pale,{f:.05,d:.03});}
  /* where the light comes in: an eye in the wall */
  b.st(1);b.sign('eye',-11.9,1.5,-13,1.7,Math.PI/2,TYC.pale,{f:.22,d:.16,g:9});b.st(5);b.ball(-11.72,1.5,-13,.10,.24,.24,0xfff2c8);
  for(const e of B.EYE){b.st(1);b.turn(e[0],e[1],[[.34,0],[.34,.1],[.12,.2],[.08,1.0],[.13,1.15],[.05,1.18]],9,TYC.pale);b.turn(e[0],e[1],[[.05,1.82],[.14,1.9],[.06,2.1],[0,2.2]],9,TYC.pale);for(const s of[-1,1])b.tube([e[0]+s*.12,1.1,e[1]],[e[0]+s*.12,1.92,e[1]],.018,.018,5,TYC.gold);tyCyl(R,e[0],e[1],.2,0,2);}
  B.EYE.forEach((e,i)=>{b.st(5+(i+4)/10);b.ball(e[0],1.5,e[1],.17,.25,.17,0xffe0a0,{n:8,m:6});b.sign(15,-1.5+i*1.5,4.28,-33.93,.8,0,TYC.pale,{f:.08,d:.05,g:i+4});});
  tyCreep(b,-12,-1,-33,-16,0,8,6,r);tyCreep(b,12,1,-33,-10,0,8,8,r);
  tyTorches(R,b,[[-11.5,2.7,-26,Math.PI/2,1.1],[11.5,2.7,-15,-Math.PI/2,1.1],[-6,2.7,-9.5,Math.PI,1.1],[6,2.7,-33.5,0,1.1],[11.5,2.7,-28.5,-Math.PI/2,1.1],[-6,2.7,-33.5,0,1.1],[-11.5,2.7,-17.5,Math.PI/2,1.1]],{r:15,k:1.6});yield;tyMesh(R,b);yield;
  /* the mirrors: a disc of polished metal in a ring, on a stone you can turn */
  B.m=[];const g=new TyB();g.st(1);g.turn(0,0,[[.62,.16],[.62,.32],[.20,.40],[.13,.62],[.16,.72]],14,TYC.pale);g.st(4);for(let i=0;i<20;i++){const a=i/20*6.283,c=(i+1)/20*6.283,q=.60;g.tube([Math.cos(a)*q,1.5+Math.sin(a)*q,0],[Math.cos(c)*q,1.5+Math.sin(c)*q,0],.05,.05,6,0xb8863a);}for(const s of[-1,1]){const n=26;for(let i=0;i<n;i++){const a=i/n*6.283,c=(i+1)/n*6.283;g.tri([0,1.5,s*.03],[Math.cos(s*a)*.57,1.5+Math.sin(s*a)*.57,s*.016],[Math.cos(s*c)*.57,1.5+Math.sin(s*c)*.57,s*.016],0xe8dcc0);}}g.st(1);g.blk(-.10,.3,.45,.10,.36,.80,TYC.teal,.02,true);g.tube([0,.7,0],[0,.92,0],.08,.05,8,TYC.pale);const G=g.build();
  const q=new TyB();q.st(1);q.turn(0,0,[[.92,0],[.92,.12],[.78,.16],[0,.16]],18,TYC.dk);for(let i=0;i<16;i++){const a=i*Math.PI/8;q.st(6);q.quad([Math.sin(a-.03)*.72,.165,Math.cos(a-.03)*.72],[Math.sin(a-.03)*.88,.127,Math.cos(a-.03)*.88],[Math.sin(a+.03)*.88,.127,Math.cos(a+.03)*.88],[Math.sin(a+.03)*.72,.165,Math.cos(a+.03)*.72],TYC.teal);}const Q=q.build();
  B.MIR.forEach(([x,z],i)=>{tyMesh(R,Q,{at:[x,0,z]});const m=tyMesh(R,G,{mv:1});m.position.set(x,0,z);B.m.push(m);B.cur.push(0);tyCyl(R,x,z,.64,0,2.2);R.U.push({x,y:0,z,r:2.0,say:()=>'E: Turn the mirror',act(){const v=tyV('beam'),p=8**i,c=Math.floor(v/p)%8;tyPut('beam',v+(((c+1)%8)-c)*p);tySnd('turn',.6);}});});yield;
  /* the beam itself */
  const bg=new THREE.CylinderGeometry(1,1,1,10,1,true);bg.rotateX(Math.PI/2);B.bm=new THREE.ShaderMaterial({uniforms:{c:TYSHU.c,uT:FX.time},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:'varying vec3 n,w;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*vec3(normal.xy,0.));gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:GLSL_NOISE+'uniform vec3 c;uniform float uT;varying vec3 n,w;void main(){float f=abs(dot(normalize(cameraPosition-w),normalize(n)));gl_FragColor=vec4(c*(pow(f,6.)*.85+pow(f,1.5)*.22*(.6+.8*vn(w.xz*3.+uT*.3)))*smoothstep(.15,1.6,distance(cameraPosition,w)),1.);}'});
  B.im=new THREE.InstancedMesh(bg,B.bm,20);B.im.frustumCulled=false;B.im.renderOrder=5;R.g.add(B.im);B.lp=[];for(let i=0;i<5;i++)B.lp.push(tyLamp(R,0,1.5,0,0xffffff,7,.55));for(const l of B.lp)l.sky=0;
  /* the door it opens, with a crystal in the middle */
  const d=new TyB();d.st(0);d.blk(-1.35,0,-.3,1.35,3.0,.3,TYC.st2,.05,true);d.st(1);d.sign('eye',0,1.5,.31,1.5,0,TYC.pale,{f:.14,d:.07,g:8});d.st(5.8);d.ball(0,1.5,.36,.17,.17,.12,0xffffff);B.dm=tyMesh(R,d,{mv:1});B.dm.position.set(0,0,-34.4);B.ds=tyDyn(R,0,-34.4,1.4,.35,3.4,3.6);B.ds.dyn=false;yield;
  R.ready=true;}
TYB.beam.reset=()=>{TYBM.v=-1;};
TYB.beam.tick=(t,dt)=>{const R=TYB.beam,B=TYBM,G=R.mt.u.uG.value;if(B.v!==tyV('beam')||B.id!==TYQ.id){B.v=tyV('beam');B.id=TYQ.id;const was=B.lit;tyTrace();if(B.lit&&!was&&!TYM.fresh&&TYM.R===R){tyChime([0,4,7],.45);tySnd('grind',.6,{len:2,late:.4});}
    const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Vector3(0,0,1),v=new THREE.Vector3();let n=0;for(let i=1;i<B.pts.length&&n<20;i++){const a=B.pts[i-1],c=B.pts[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<.01)continue;v.set((c[0]-a[0])/l,0,(c[1]-a[1])/l);q.setFromUnitVectors(e,v);m.compose(new THREE.Vector3((a[0]+c[0])/2,1.5,(a[1]+c[1])/2),q,new THREE.Vector3(.085,.085,l));B.im.setMatrixAt(n++,m);}B.im.count=n;B.im.instanceMatrix.needsUpdate=true;
    B.lp.forEach((l,i)=>{const p=B.pts[i+1];l.on=p?1:0;if(p){l.x=p[0]*.97;l.z=p[1]*.985;}});}
  B.lp.forEach(l=>l.c.setRGB(TYSHU.c.value.x,TYSHU.c.value.y,TYSHU.c.value.z));
  B.m.forEach((m,i)=>{const to=tyMir(i)*Math.PI/8;let d=(to-B.cur[i])%Math.PI;if(d>Math.PI/2)d-=Math.PI;if(d<-Math.PI/2)d+=Math.PI;B.cur[i]=TYM.fresh?to:B.cur[i]+d*(1-Math.exp(-dt*9));m.rotation.y=B.cur[i];});
  for(let i=0;i<3;i++)G[i+4]=lerp(G[i+4],B.eye[i]?1.1:.06,Math.min(1,dt*5));G[8]=lerp(G[8],B.lit?1.2:.12,Math.min(1,dt*5));G[3]=.3;
  const o=B.lit||tyHas('beam')?1:0;if(B.door!==o){B.door=TYM.fresh?o:clamp(B.door+(o?1:-1)*dt/2.2,0,1);}B.dm.position.y=B.door*2.9;B.ds.y0=B.door*3.0-.2;B.ds.y1=B.ds.y0+3.4;R.can=()=>B.door>.8;tyFlowerTick(R,'beam');};

/* ================= 3. the Long Garden: everything swings ================= */
tyRoom('swing',tyFrame(TYSIDE.swing,16.4,0),[-9,9,-47,1.2,-10,18],{look:{a:0x46565e,ag:0x30362e,f:0x0b1416,fd:.00028,moss:1,water:[.02,.11,.12]},name:'The Long Garden'});
const TYSW={a:{px:0,py:12.6,z0:-16.05,L:12.6},b:{px:-1.3,py:12.6,z0:-24.25,L:12.6},W:{y:4.7,z:-40.3,r:3.3,per:26}};
function*tyBuildSwing(){const R=TYB.swing,b=new TyB(),r=mulberry(21);tyWay(R,b,'swing',-9);
  tyShell(R,b,{x0:-8,x1:8,z0:-46,z1:-9,y0:0,y1:15,doors:[['s',0,1.6,3.3,5]],ceil:4,sh:.8,holes:[[-2,2,-21.5,-18.5],[-2,2,-40.5,-37]],signs:[5,2,8,2]});yield;tyPit(b,-8,8,-46,-9,0,-8);R.water=()=>-4.4;tyPool(R,-8,8,-46,-9,-4.4);
  tyLedge(R,b,-8,8,-12.2,-9,0,-8,{lip:'n',s:{safe:1}});tyLedge(R,b,-1.6,1.6,-22.2,-20.4,0,-8,{s:{safe:1}});tyLedge(R,b,-8,-5.5,-27.2,-23,0,-8,{lip:'nse',s:{safe:1}});tyLedge(R,b,-8,-5,-42.2,-38.6,3.2,-8,{lip:'nse',s:{safe:1}});tyLedge(R,b,4.9,8,-46,-38.4,5.4,-8,{lip:'w',s:{safe:1}});
  tyFlower(R,b,6.6,5.4,-43.6,'swing');for(let i=0;i<4;i++){b.st(1);b.blk(-8,-8+i*2,-20.2+i*0,-7.4,-7.2+i*2,-9,TYC.dk,.1);}
  /* beams across the roof that it all hangs from */
  for(const z of[-16.05,-24.25]){b.st(2);b.blk(-8,12.4,z-.24,8,12.85,z+.24,TYC.wood,.05,true);}
  {const q=TYSW.W;b.st(2);b.tube([0,q.y,q.z-2.0],[0,q.y,q.z+2.0],.26,.26,12,TYC.wood,true);for(const s of[-1,1]){b.st(1);b.blk(-.5,-8,q.z+s*1.75-.28,.5,q.y+.5,q.z+s*1.75+.28,TYC.st2,.1);b.sign('sun',0,q.y,q.z+s*(1.75)+.285,.8,0,TYC.pale,{f:.06,d:.03});}}
  tyCreep(b,-8,-1,-45,-10,-3,13,16,r);yield;tyCreep(b,8,1,-45,-10,-3,13,16,r);
  for(let i=0;i<22;i++){const x=(r()-.5)*13,z=-12-r()*32,l=1.5+r()*5;if(Math.abs(x)<2&&z>-28)continue;tyRoot(b,[[x,14.8,z],[x+(r()-.5)*.5,14.8-l*.5,z+(r()-.5)*.5],[x+(r()-.5)*.8,14.8-l,z+(r()-.5)*.8]],.05,TYC.leaf,{s:5});for(let k=0;k<3;k++)tyLeaves(b,x,14.6-l*r(),z,.8,4,r);if(r()<.5){b.st(5.2);for(let k=0;k<5;k++){const a=k*1.257;b.ball(x+Math.cos(a)*.14,14.8-l-.1,z+Math.sin(a)*.14,.09,.05,.09,0xffa8d0,{n:6,m:4});}}}
  yield;tyTorches(R,b,[[-7.5,2.8,-14,Math.PI/2,1.2],[7.5,2.8,-18,-Math.PI/2,1.2],[-7.5,2.7,-25.2,Math.PI/2,1.2],[7.5,3.2,-30,-Math.PI/2,1.3],[-7.5,5.9,-40.4,Math.PI/2,1.2],[7.5,8.0,-41,-Math.PI/2,1.2]],{r:13,k:1.3});yield;tyMesh(R,b);yield;
  tyShaft(R,0,16.4,-20,2,1.5,-4.2,1,0);tyShaft(R,0,16.4,-38.7,2,1.7,-4.2,1,0);tyMotes(R,-7,7,-3,11,-44,-10,130,.35);tyLamp(R,0,-3.2,-30,0x48b8a8,16,.5);
  /* a swing: a slab with four chains */
  const g=new TyB();g.st(0);g.blk(-1.2,-.42,-1.15,1.2,0,1.15,TYC.st,.09,true);g.st(1);g.sign('leaf',0,.004,0,1.3,Math.PI,TYC.pale,{up:1,d:.012,f:.07});for(const x of[-1,1])for(const z of[-1,1]){const X=x*1.0,Z=z*.95;for(let k=0;k<34;k++){const y=.05+k*.37,t=k/34;g.st(4);g.tube([X*(1-t*.55),y,Z*(1-t*.8)],[X*(1-(t+.02)*.55),y+.30,Z*(1-(t+.02)*.8)],k%2?.045:.03,k%2?.045:.03,5,0x6a5a3c);}for(const k of[4,9,15])tyLeaves(g,X*(1-k/34*.55),k*.37,Z*(1-k/34*.8),.4,2,r);}const SG=g.build();
  R.sw=['a','b'].map(k=>{const s=tyDyn(R,TYSW[k].px,TYSW[k].z0,1.2,1.15,0,.42,{k});s.m=tyMesh(R,SG,{mv:1});return s;});yield;
  /* ledges that have had enough */
  const c=new TyB();c.st(0);c.blk(-.95,-.5,-.72,.95,0,.72,TYC.st2,.07,true);c.st(1);c.sign('ring',0,.004,0,.8,0,TYC.pale,{up:1,d:.01,f:.05});c.st(0);c.blk(-.95,-.85,-.4,-.2,-.5,.4,TYC.dk,.1,true);R.cr=tyCrumbles(R,c.build(),[[-7.05,-28.8,.6],[-7.05,-31.4,1.2],[-7.05,-34.0,1.8],[-7.05,-36.5,2.5]],.95,.72);
  /* and the wheel */
  const w=new TyB();w.st(0);w.blk(-.98,-.36,-1.15,.98,0,1.15,TYC.st,.08,true);w.st(1);w.sign('sun',0,.004,0,1.2,Math.PI,TYC.pale,{up:1,d:.012,f:.07});for(const z of[-1.08,1.08]){w.st(2);w.tube([-.8,0,z],[0,1.25,z],.05,.05,6,TYC.wood);w.tube([.8,0,z],[0,1.25,z],.05,.05,6,TYC.wood);}const WG=w.build();
  R.wh=[0,1,2,3].map(i=>{const s=tyDyn(R,0,TYSW.W.z,.98,1.15,0,.36,{i});s.m=tyMesh(R,WG,{mv:1});return s;});{const a=new TyB(),q=TYSW.W;for(let i=0;i<4;i++){const e=i*Math.PI/2,X=Math.cos(e)*q.r,Y=Math.sin(e)*q.r;for(const z of[-1.3,1.3]){a.st(2);a.tube([0,0,z],[X,Y,z],.13,.10,8,TYC.wood,true);const f=e+Math.PI/2;a.tube([X*.72,Y*.72,z],[Math.cos(f)*q.r*.72,Math.sin(f)*q.r*.72,z],.07,.07,6,TYC.wood);}a.tube([X,Y,-1.35],[X,Y,1.35],.07,.07,7,TYC.wood,true);}R.whm=tyMesh(R,a,{mv:1});R.whm.position.set(0,q.y,q.z);}
  R.down=tyWayDown(R,'swing',6.2,7.95,-38.2,-12.4,5.2,.1);R.ready=true;}
/* ledges that shake, drop, and grow back: L is [x,z,y] */
function tyCrumbles(R,g,L,hx,hz){return L.map(([x,z,y])=>{const s=tyDyn(R,x,z,hx,hz,y,.5,{b:y,ld:0,go:0});s.on=()=>s.go<=.02;s.m=tyMesh(R,g,{mv:1});s.m.position.set(x,y,z);return s;});}
function tyCrumbleTick(L,W,t,dt){for(const s of L){const o=s.go<=0&&tyOn(W,s);if(o||s.ld>0&&s.go<=0){if(!s.ld)tySnd('crumble',.35,{cool:.2});s.ld+=dt;}if(s.ld>.75&&s.go<=0){s.go=.001;tySnd('crumble',.6,{cool:.2});}if(s.go>0){s.go+=dt;if(s.go>3.6){s.go=0;s.ld=0;}}
    const g=s.go,y=g>0?g<1.2?-6.5*g*g:-9.4:0,k=g>2.6?smooth(2.6,3.6,g):1;s.m.visible=!(g>1.2&&g<2.6);s.m.position.set(s.x+(s.ld>0&&!g?Math.sin(t*61)*.018:0),s.b+(g>2.6?0:y),s.z+(s.ld>0&&!g?Math.sin(t*47)*.014:0));s.m.rotation.z=g>0&&g<1.3?g*.6:0;s.m.scale.setScalar(k);s.y1=s.b;s.y0=s.b-.5;}}
TYB.swing.tick=(t,dt)=>{const R=TYB.swing,W=tyWho(R),A=TYSW.a,B=TYSW.b,q=TYSW.W;{const s=R.sw[0],a=.204*Math.sin(t*.93);s.x=A.px;s.z=A.z0+A.L*Math.sin(a);s.y1=A.py-A.L*Math.cos(a);s.m.position.set(s.x,s.y1,s.z);s.m.rotation.set(-a,0,0);}
  {const s=R.sw[1],a=.242*Math.sin(t*.86+1);s.x=B.px+B.L*Math.sin(a);s.z=B.z0;s.y1=B.py-B.L*Math.cos(a);s.m.position.set(s.x,s.y1,s.z);s.m.rotation.set(0,0,a);}for(const s of R.sw)s.y0=s.y1-.42;
  tyCrumbleTick(R.cr,W,t,dt);const w=t*6.28319/q.per;R.whm.rotation.z=-w;for(const s of R.wh){const a=w+s.i*Math.PI/2;s.x=-q.r*Math.cos(a);s.y1=q.y+q.r*Math.sin(a)-1.25;s.y0=s.y1-.36;s.m.position.set(s.x,s.y1,s.z);}
  R.mt.u.uG.value[2]=.45+.2*Math.sin(t*.8);R.can=()=>true;tyFlowerTick(R,'swing');R.down(dt);};

/* ================= 4. the Three Cisterns ================= */
tyRoom('water',tyFrame(TYSIDE.water,16.4,0),[-12,12,-42,1.2,-9,14],{look:{a:0x3e525a,ag:0x2e3634,f:0x0a1518,fd:.00025,moss:.9,water:[.02,.15,.18]},name:'Three Cisterns'});
/* v: how much is in the big one times nine, and how much in the middle one. The rest is in the little one */
const TYCS={cap:[8,5,3],X:[[-10.4,-5.6],[-4.4,.4],[1.6,5.2]],Z:[-20.6,-14.6],n:['the big one','the middle one','the little one'],u:.7,yb:-6.3,lv:[8,0,0],w:[],r:[],H:[[-24.1,-28.95],[-29.05,-33.9]],br:[]};
const tyAmt=()=>{const v=tyV('sluice'),a=Math.min(8,Math.floor(v/9)),b=Math.min(5,v%9);return[a,b,Math.max(0,8-a-b)];};
function tyPourOk(i,j){const a=tyAmt();return a[i]>0&&a[j]<TYCS.cap[j];}
function tyPour(i,j){const a=tyAmt(),q=Math.min(a[i],TYCS.cap[j]-a[j]);if(q<=0){tySnd('thunk',.4);toast(a[i]?'It\'s full':'There\'s nothing in it');return;}a[i]-=q;a[j]+=q;tyPut('sluice',a[0]*9+a[1]);tySnd('pour',.8);tySnd('turn',.5);if(a[0]===4&&a[1]===4){tyChime([0,2,4],.45,.2);if(!tyHas('water'))toast('Four and four','The bridge gives a small satisfied grunt');}}
function*tyBuildWater(){const R=TYB.water,b=new TyB(),C=TYCS,r=mulberry(31);tyWay(R,b,'water',-9);
  tyShell(R,b,{x0:-11,x1:11,z0:-41,z1:-9,y0:0,y1:11.5,doors:[['s',0,1.6,3.3,8]],ceil:4,sh:.75,si:.7,holes:[[-6,-2,-19.5,-16.5],[5,9,-31,-27.5]],signs:[8,2,10,2]});yield;
  tyLedge(R,b,-11,11,-14,-9,0,-7,{lip:0,s:{safe:1}});tyLedge(R,b,6,11,-24,-14,0,-7,{lip:'n',s:{safe:1}});tyLedge(R,b,-11,6,-24,-21.2,0,-7,{lip:'n',s:{safe:1}});tyLedge(R,b,-11,11,-41,-34,0,-7,{lip:'s',s:{safe:1}});tyPit(b,-11,11,-34,-24,0,-7);
  R.water=(x,z,y)=>z<-24&&z>-34?-4.2:null;tyPool(R,-11,11,-34,-24,-4.2);
  /* three pits, each with its rim, and a stud for every measure it holds */
  C.X.forEach(([x0,x1],i)=>{tyPit(b,x0,x1,C.Z[0],C.Z[1],0,-7);const x=(x0+x1)/2;b.st(1);const rim=(a,c,d,e)=>{b.blk(a,-.2,d,c,.62,e,TYC.pale,.10,true);tySol(R,a,c,d,e,-1,.62);};rim(x0-.45,x1+.45,C.Z[1],C.Z[1]+.5);rim(x0-.45,x1+.45,C.Z[0]-.5,C.Z[0]);rim(x0-.45,x0,C.Z[0],C.Z[1]);rim(x1,x1+.45,C.Z[0],C.Z[1]);tySol(R,x0,x1,C.Z[0],C.Z[1],-7,-1,{on:()=>true});
    for(let k=1;k<=C.cap[i];k++){const y=C.yb+k*C.u;b.st(4);b.ball(x-.0,y,C.Z[0]+.04,.10,.10,.06,TYC.gold,{n:10,m:8});b.st(1);b.blk(x0+.02,y-.03,C.Z[0],x-.25,y+.03,C.Z[0]+.05,k===C.cap[i]?TYC.red:TYC.pale,.01,true);b.blk(x+.25,y-.03,C.Z[0],x1-.02,y+.03,C.Z[0]+.05,k===C.cap[i]?TYC.red:TYC.pale,.01,true);}
    /* its measure on the front, in studs, and two handles, each with a picture of where it sends the water */
    for(let k=0;k<C.cap[i];k++){b.st(4);b.ball(x-(C.cap[i]-1)*.13+k*.26,.30,C.Z[1]+.51,.08,.08,.05,TYC.gold,{n:10,m:8});}
    const O=[0,1,2].filter(j=>j!==i);O.forEach((j,q)=>{const X=x+(q?.95:-.95),Z=C.Z[1]+1.05;b.st(1);b.blk(X-.22,0,Z-.2,X+.22,.86,Z+.2,TYC.st2,.05);tySol(R,X-.22,X+.22,Z-.2,Z+.2,0,.9);b.blk(X-.34,.86,Z-.30,X+.34,1.0,Z+.28,TYC.pale,.04,true);
      /* the little picture: three squares, this one empty, the arrow's one full */for(let k=0;k<3;k++){const c=X-.2+k*.2;b.st(k===j?5.4:k===i?4:1);b.blk(c-.07,1.0,Z+.02,c+.07,k===j?1.05:k===i?1.03:1.015,Z+.16,k===j?0x7ad8ff:k===i?TYC.gold:TYC.dk,.01);}
      const h=new TyB();h.st(2);h.tube([0,0,0],[0,.62,0],.035,.030,7,TYC.wood,true);h.st(4);h.ball(0,.66,0,.075,.075,.075,TYC.gold,{n:10,m:8});const m=tyMesh(R,h,{mv:1});m.position.set(X,.98,Z-.12);m.rotation.x=.45;const u={x:X,y:0,z:Z+.4,r:1.15,k:0,m,say:()=>tyHas('water')?null:'E: Let '+C.n[i]+' run into '+C.n[j],act(){u.k=1;tyPour(i,j);}};R.U.push(u);(R.hd=R.hd||[]).push(u);});});yield;
  /* the sum, carved where the bridge starts: two halves, four and four */
  {const X=10.9;b.st(1);b.blk(10.6,1.1,-23.6,11,3.5,-15.4,TYC.st2,.12,true);for(const[z,q]of[[-21.5,0],[-17.5,1]]){b.sign('wave',10.6,2.0,z,1.0,-Math.PI/2,TYC.pale,{f:.1,d:.05});for(let k=0;k<4;k++){b.st(4);b.ball(10.56,2.95,z-.45+k*.3,.05,.10,.10,TYC.gold,{n:10,m:8});}}b.st(4);for(const y of[2.1,2.4])b.blk(10.5,y,-19.9,10.62,y+.09,-19.1,TYC.gold,.02,true);}
  tyFlower(R,b,-6,0,-37.8,'water');b.st(1);tyFrog(b,6.5,0,-39.4,1.5,Math.PI*.95,TYC.pale,{eye:5.2,ec:0x8ad8ff});tySol(R,5.6,7.4,-40.4,-38.4,0,1.6);tyCreep(b,-11,-1,-40,-10,-1,9,11,r);tyCreep(b,11,1,-40,-25,-1,9,6,r);
  /* the beams and wheels overhead that tie the floats to the bridge */
  b.st(2);for(const z of[-17.6,-26.5,-31.5])b.blk(-11,10.0,z-.18,11,10.36,z+.18,TYC.wood,.05,true);
  for(const[x,z]of[[-8,-17.6],[-2,-17.6],[8.5,-26.5],[8.5,-31.5]]){b.geo(new THREE.TorusGeometry(.36,.06,8,20),TYC.wood,new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(x,9.6,z));b.st(4);b.tube([x-.2,9.6,z],[x+.2,9.6,z],.07,.07,7,0x6a5a3c,true);b.st(2);}
  b.st(4);b.tube([-8,9.95,-17.6],[8.5,9.95,-26.5],.03,.03,5,0x6a5a3c);b.tube([-2,9.95,-17.6],[8.5,9.95,-31.5],.03,.03,5,0x6a5a3c);
  tyTorches(R,b,[[-10.5,2.7,-11.5,Math.PI/2,1.1],[10.5,2.7,-12,-Math.PI/2,1.1],[-10.5,2.7,-22.6,Math.PI/2,1.1],[-10.5,2.8,-37,Math.PI/2,1.1],[10.5,2.8,-37,-Math.PI/2,1.1]],{r:13,k:1.25});yield;tyMesh(R,b);yield;
  tyShaft(R,-4,12.9,-18,2,1.5,-3,0,0);tyShaft(R,7,12.9,-29.2,2,1.7,-4,0,0);tyMotes(R,-10,10,-1,7,-40,-10,90,.4);for(const x of[-8,-2,3.4]){const l=tyLamp(R,x,-1.6,-16.6,0x58c8e0,7,.75);l.cs=1;}
  C.w=C.X.map(([x0,x1])=>tyPool(R,x0,x1,C.Z[0],C.Z[1],-3));
  /* a float in each of the two that matter: a raft with a frog aboard, on a chain */
  const f=new TyB();f.st(2);for(let i=0;i<7;i++)f.tube([-1.35+i*.45,0,-1.5],[-1.35+i*.45,0,1.5],.21,.21,8,i%2?0x8a6644:TYC.wood,true);for(const z of[-1,1])f.blk(-1.6,.18,z-.1,1.6,.32,z+.1,TYC.wood,.03);f.st(1);tyFrog(f,0,.3,0,.8,Math.PI,TYC.pale,{eye:5.2,ec:0x8ad8ff});const F=f.build(),ch=new TyB();for(let k=0;k<44;k++){ch.st(4);ch.tube([0,k*.30,0],[0,k*.30+.24,0],k%2?.045:.03,k%2?.045:.03,5,0x6a5a3c);}const CH=ch.build();
  C.r=[0,1].map(i=>{const m=tyMesh(R,F,{mv:1}),c=tyMesh(R,CH,{mv:1});m.position.set((C.X[i][0]+C.X[i][1])/2,-3,-17.6);c.position.copy(m.position);return{m,c};});
  /* the bridge, in two halves */
  const h=new TyB();h.st(0);h.blk(-1.7,-.6,-2.42,1.7,0,2.42,TYC.st,.08,true);h.st(1);for(const s of[-1,1])h.blk(s*1.55-.15,0,-2.4,s*1.55+.15,.22,2.4,TYC.pale,.05);h.sign('wave',0,.004,0,1.6,Math.PI,TYC.pale,{up:1,d:.012,f:.08});const H=h.build();
  C.br=C.H.map(([z0,z1],i)=>{const s=tyDyn(R,8.5,(z0+z1)/2,1.7,2.42,0,.6,{i});s.m=tyMesh(R,H,{mv:1});s.c=tyMesh(R,CH,{mv:1});return s;});yield;R.ready=true;}
TYB.water.tick=(t,dt)=>{const R=TYB.water,C=TYCS,a=tyAmt(),done=tyHas('water');for(let i=0;i<3;i++)C.lv[i]=TYM.fresh?a[i]:C.lv[i]+clamp(a[i]-C.lv[i],-dt*1.9,dt*1.9);
  C.w.forEach((w,i)=>{w.position.y=C.yb+C.lv[i]*C.u+.02*Math.sin(t*1.7+i);w.visible=C.lv[i]>.03;});C.r.forEach((q,i)=>{q.m.position.y=C.yb+Math.max(.25,C.lv[i]*C.u)+.12+.03*Math.sin(t*1.5+i);q.m.rotation.z=.02*Math.sin(t*1.1+i);q.c.position.y=q.m.position.y+.9;q.c.scale.y=Math.max(.05,(9.4-q.c.position.y)/13.2);});
  for(const s of C.br){const y=done?0:(C.lv[s.i]-4)*1.25;s.y1=TYM.fresh?y:s.y1+clamp(y-s.y1,-dt*2.6,dt*2.6);if(Math.abs(s.y1)<.03)s.y1=0;s.y0=s.y1-.6;s.m.position.set(s.x,s.y1,s.z);s.c.position.set(s.x,s.y1,s.z);s.c.scale.y=Math.max(.05,(9.3-s.y1)/13.2);}
  for(const u of R.hd){u.k=Math.max(0,u.k-dt*1.4);u.m.rotation.x=.45-1.1*Math.sin(u.k*Math.PI);}
  R.mt.u.uG.value[2]=.5;R.mt.u.uG.value[4]=.8;R.can=()=>true;tyFlowerTick(R,'water');};

/* ================= 5. the Sleeping Cat ================= */
tyRoom('scales',tyFrame(TYSIDE.scales,16.4,0),[-11,11,-42,1.2,-8,13],{look:{a:0x484850,ag:0x362f26,f:0x100f10,fd:.00025,moss:.55,water:[.04,.11,.10]},name:'The Sleeping Cat'});
const TYWT=[['frog',1],['snail',2],['fish',3],['heron',5],['sun',7],['moon',14]],TYCATW=13;
const TYSCL={P:[[-9,-11],[9,-11],[-9,-13.6],[9,-13.6],[-9,-16.2],[9,-16.2]],m:[],tl:.14,pan:[2.9,-17.9],mine:-1};
/* where weight i is: 0 on its plinth, 1 on the pan, 2 in somebody's hands */
const tyWtAt=i=>Math.floor(tyV('stones')/3**i)%3,tyWtSet=(i,q)=>tyPut('stones',tyV('stones')+(q-tyWtAt(i))*3**i);
const tyPanW=()=>TYWT.reduce((s,q,i)=>s+(tyWtAt(i)===1?q[1]:0),0),tyPanN=()=>TYWT.reduce((s,q,i)=>s+(tyWtAt(i)===1?1:0),0);
function tyWeight(i){const[k,w]=TYWT[i],s=.27+.035*Math.min(w,9),h=.42+.03*Math.min(w,9),g=new TyB();g.st(1);g.turn(0,0,[[0,0],[s*.86,0],[s,.05],[s,h-.05],[s*.86,h],[s*.4,h],[s*.34,h+.03],[0,h+.03]],8,i%2?TYC.pale:TYC.st,{a:Math.PI/8});for(const a of[0,Math.PI/2,Math.PI,-Math.PI/2])g.sign(k,Math.sin(a)*s*.924,h/2,Math.cos(a)*s*.924,Math.min(s*.66,h*.7),a,TYC.pale,{f:.02,d:.012});g.st(4);g.tube([-.09,h,0],[-.09,h+.13,0],.02,.02,6,TYC.gold);g.tube([.09,h,0],[.09,h+.13,0],.02,.02,6,TYC.gold);g.tube([-.10,h+.13,0],[.10,h+.13,0],.024,.024,6,TYC.gold,true);return g.build();}
function tyWtDrop(){const i=TYSCL.mine;TYSCL.mine=-1;TYM.carry=false;TYM.drop=null;if(i>=0&&tyWtAt(i)===2)tyWtSet(i,0);}
function*tyBuildScales(){const R=TYB.scales,b=new TyB(),S=TYSCL,r=mulberry(44);tyWay(R,b,'scales',-9);
  tyShell(R,b,{x0:-10,x1:10,z0:-41,z1:-9,y0:0,y1:10.6,doors:[['s',0,1.6,3.3,12]],ceil:4,sh:.7,si:.65,holes:[[-2,2,-26.5,-23.5]],signs:[12,14,4,14]});yield;tyPit(b,-10,10,-33,-17.4,0,-6);R.water=(x,z)=>z<-17.4&&z>-33?-2.2:null;tyPool(R,-10,10,-33,-17.4,-2.2);
  tyLedge(R,b,-10,10,-17.4,-9,0,-6,{lip:'n',s:{safe:1}});tyLedge(R,b,-10,10,-41,-33,0,-6,{lip:'s',s:{safe:1}});tyFlower(R,b,0,0,-38,'scales');
  /* the pillar it all rests on */b.st(1);b.turn(0,-25.2,[[1.7,-6],[1.7,-2.4],[1.35,-2.1],[.9,-1.6],[.7,-.95],[.5,-.75]],12,TYC.st2);for(const s of[-1,1]){tyFrog(b,s*8.4,0,-39,1.1,Math.PI+s*.4,TYC.st,{eye:5.2,ec:TYC.warm});tySol(R,s*8.4-.8,s*8.4+.8,-39.8,-38.2,0,1.2);}
  /* the sums, carved along both walls: this weighs the same as that */
  const eq=(s,z,A,B)=>{const X=s*9.95,ry=-s*Math.PI/2,d=s<0?-1:1;b.st(1);b.blk(Math.min(X,X-s*.16),1.05,z-2.1,Math.max(X,X-s*.16),3.5,z+2.1,TYC.st2,.08,true);const put=(L,o)=>L.forEach((k,i)=>b.sign(k,X-s*.17,2.42,z+d*(o+(i-(L.length-1)/2)*.62),.50,ry,TYC.pale,{f:.04,d:.03}));put(A,-1.15);put(B,1.05);b.st(4);const x0=X-s*.20;b.tube([x0,2.02,z-1.85],[x0,2.02,z+1.85],.045,.045,7,TYC.gold,true);b.tube([x0,1.35,z],[x0,2.02,z],.06,.045,7,TYC.gold);b.tube([x0,1.35,z-.35],[x0,1.35,z+.35],.05,.05,7,TYC.gold,true);b.ball(x0,2.10,z,.08,.08,.08,TYC.gold,{n:8,m:6});for(const e of[-1,1]){b.st(1);b.blk(Math.min(x0-.12,x0+.12),2.05,z+e*1.1-.92,Math.max(x0-.12,x0+.12),2.12,z+e*1.1+.92,TYC.dk,.02,true);}};
  eq(-1,-12.3,['frog','frog'],['snail']);eq(1,-12.3,['snail','frog'],['fish']);eq(-1,-20.4,['fish','snail'],['heron']);eq(1,-20.4,['heron','snail'],['sun']);eq(-1,-28.2,['sun','sun'],['moon']);eq(1,-28.2,['cat','snail'],['sun','heron','fish']);yield;
  S.P.forEach(([x,z],i)=>{b.st(1);b.turn(x*.86,z,[[.62,0],[.62,.16],[.46,.22],[.42,.70],[.54,.80],[.54,.88],[0,.88]],10,TYC.dk);tyCyl(R,x*.86,z,.56,0,.9);R.U.push({x:x*.86,y:0,z,r:1.9,say:()=>S.mine===i?'E: Put it back':S.mine<0&&tyWtAt(i)===0&&!tyHas('scales')?'E: Pick up the '+TYWT[i][0]:null,act(){if(S.mine===i){tyWtDrop();tySnd('thunk',.4);return;}S.mine=i;tyWtSet(i,2);TYM.carry=true;TYM.drop=tyWtDrop;tySnd('thunk',.3);if(!told('tywt'))toast('It\'s heavier than it looks','They all are');}});});
  tyTorches(R,b,[[-9.5,2.7,-16.4,Math.PI/2,1.1],[9.5,2.7,-16.4,-Math.PI/2,1.1],[-9.5,2.7,-24.3,Math.PI/2,1.1],[9.5,2.7,-24.3,-Math.PI/2,1.1],[-9.5,2.7,-35,Math.PI/2,1.1],[9.5,2.7,-35,-Math.PI/2,1.1]],{r:12,k:1.3});yield;tyMesh(R,b);yield;tyShaft(R,0,12,-25,2,1.5,-2,0,0);tyMotes(R,-9,9,-1,6,-39,-10,80,.6);
  /* the balance: a stone beam you could walk along, if it would only stay level */
  const g=new TyB();g.st(0);g.blk(-.95,-.62,-7.75,.95,0,7.75,TYC.st,.09,true);g.st(1);for(let i=0;i<7;i++)g.sign([14,2,14,12,14,2,14][i],0,.004,-6.3+i*2.1,1.1,Math.PI,TYC.pale,{up:1,d:.012,f:.06});g.blk(-1.2,-.85,-.7,1.2,.03,.7,TYC.pale,.08,true);
  const pan=(x,z)=>{g.st(2);g.blk(Math.min(0,x),-.56,z-.16,Math.max(0,x),-.26,z+.16,TYC.wood,.04,true);g.st(4);for(let k=0;k<3;k++){const a=k*2.094+.5;g.tube([x+Math.cos(a)*1.0,-.62,z+Math.sin(a)*1.0],[x,-.30,z],.03,.03,5,0x8a6a34);}g.st(1);g.turn(x,z,[[0,-.80],[.9,-.76],[1.18,-.60],[1.24,-.48],[1.16,-.48],[1.08,-.60],[0,-.66]],18,TYC.pale);};pan(2.9,7.3);pan(-2.9,-7.3);
  /* the cat, asleep, tail round its nose */{const x=-2.9,z=-7.3,y=-.66,c=0x6a5a4a;g.st(1);g.ball(x,y+.38,z,.86,.44,.70,c,{n:18,m:12});g.ball(x+.62,y+.40,z+.42,.36,.30,.34,c,{n:14,m:10});for(const s of[-1,1])g.turn(x+.70+s*.19,z+.42-s*.10,[[.13,y+.60],[.06,y+.76],[0,y+.84]],6,c);tyRoot(g,[[x-.75,y+.22,z-.35],[x-.9,y+.16,z+.4],[x-.2,y+.14,z+.86],[x+.5,y+.16,z+.82]],.13,c,{mt:1,taper:.3});g.st(6);for(let i=0;i<9;i++){const a=i*2.4,q=.3+.05*i;g.ball(x+Math.cos(a)*q*.9,y+.70-.10*q,z+Math.sin(a)*q*.7,.07,.03,.06,TYC.teal,{n:6,m:4});}}
  S.bm=tyMesh(R,g,{mv:1});S.bm.position.set(0,0,-25.2);S.bs=tyDyn(R,0,-25.2,.95,7.75,0,.62,{top:(x,z)=>Math.sin(S.tl)*(z+25.2),slip:()=>Math.abs(S.tl)>.02?Math.sign(-S.tl)*4.2:0});S.bs.dyn=false;S.bs.y1=0;yield;
  for(let i=0;i<6;i++){S.m.push(tyMesh(R,tyWeight(i),{mv:1}));yield;}
  R.U.push({x:S.pan[0],y:0,z:-17.2,r:2.1,say:()=>tyHas('scales')?null:S.mine>=0?tyPanN()>=3?'E: See if there\'s room':'E: Put the '+TYWT[S.mine][0]+' on the pan':tyPanN()?'E: Take one off':null,act(){if(S.mine>=0){if(tyPanN()>=3){toast('There\'s only room for three','You try it on top. It isn\'t having it');return;}const i=S.mine;S.mine=-1;TYM.carry=false;TYM.drop=null;tyWtSet(i,1);S.last=i;tySnd('thunk',.8);if(tyPanW()===TYCATW){tyChime([0,2,4],.45,.2);toast('Level','The cat settles. You could walk across that');}}
      else{let i=S.last;if(i===undefined||tyWtAt(i)!==1)i=[0,1,2,3,4,5].reverse().find(q=>tyWtAt(q)===1);if(i===undefined)return;S.mine=i;tyWtSet(i,2);TYM.carry=true;TYM.drop=tyWtDrop;tySnd('thunk',.4);}}});R.ready=true;}
TYB.scales.reset=()=>{TYSCL.mine=-1;TYM.carry=false;TYM.drop=null;};
const _tySv=new THREE.Vector3();
TYB.scales.tick=(t,dt)=>{const R=TYB.scales,S=TYSCL,d=tyPanW()-TYCATW,lvl=d===0||tyHas('scales');const to=lvl?0:Math.sign(-d)*Math.min(.235,.2+Math.abs(d)*.003);S.tl=TYM.fresh?to:S.tl+(to-S.tl)*(1-Math.exp(-dt*2.2));if(Math.abs(S.tl-to)<.002)S.tl=to;const a=S.tl+(lvl?0:.006*Math.sin(t*1.3));
  /* the near end is +z: up when the pan's too light */
  S.bm.rotation.x=-a;S.bs.st2=0;if(S.mine>=0&&(tyWtAt(S.mine)!==2||TYM.R!==R)){if(tyWtAt(S.mine)===2)tyWtDrop();else{S.mine=-1;TYM.carry=false;TYM.drop=null;}}
  let n=0;const M=tyMates().find(m=>{R.f.L({x:m.fx-TY.X,y:0,z:m.fz-TY.Z},_tw);return tyInBB(R,{x:_tw.x,y:0,z:_tw.z},0);});for(let i=0;i<6;i++){const m=S.m[i],q=tyWtAt(i);if(q===0){m.position.set(S.P[i][0]*.86,.88,S.P[i][1]);m.rotation.set(0,Math.PI,0);m.visible=true;}
    else if(q===1){const g=n++*2.094+.5;_tySv.set(2.9+Math.cos(g)*.52,-.65,7.3+Math.sin(g)*.52).applyAxisAngle(_tyX,-a);m.position.copy(_tySv);m.position.z-=25.2;m.rotation.set(-a,g,0);m.visible=true;}
    else if(S.mine===i){const y=FT.yaw,p=FT.pitch;_tw.x=TYM.x-Math.sin(y)*.62;_tw.z=TYM.z-Math.cos(y)*.62;_tw.y=TYM.ys+.92+.012*Math.sin(FT.bob*2);R.f.L(_tw,_tl);m.position.set(_tl.x,_tl.y+Math.min(.1,p*.2),_tl.z);m.rotation.set(0,y-R.f.a+Math.PI,0);m.visible=true;}
    else if(M){_tw.x=M.fx-TY.X-Math.sin(M.fyaw)*.42;_tw.z=M.fz-TY.Z-Math.cos(M.fyaw)*.42;_tw.y=M.fy-TY.Y+.95;R.f.L(_tw,_tl);m.position.set(_tl.x,_tl.y,_tl.z);m.rotation.set(0,M.fyaw-R.f.a,0);m.visible=true;}else{/* whoever had it has gone: give it a moment, and it's back on its plinth */m.visible=false;S.lost=(S.lost||0)+dt;if(S.lost>1.5){S.lost=0;tyWtSet(i,0);}}}
  R.mt.u.uG.value[2]=.5;R.can=()=>true;tyFlowerTick(R,'scales');};
const _tyX=new THREE.Vector3(1,0,0);

/* ================= the Quiet Floor, and the long way up ================= */
tyRoom('up',tyFrame(TYSIDE.up,16.4,0),[-9.5,9.5,-55.5,1.2,-8,33],{look:{a:0x545c66,ag:0x3a3534,f:0x0a0c10,fd:.00022,moss:.7,water:[.02,.10,.13]},name:'The Quiet Floor'});
const TYTL={cx:5,rz:7,s:2.2,z0:-13,T:[],id:-1,way:[],sg:[]};
/* the pattern goes with the run: one right sign to a row, always next to the last or cornerways from it */
function tyTileDeal(){const T=TYTL,r=tyDice(2);T.id=TYQ.id;T.way=[];T.sg=[];let c=1+Math.floor(r()*3),last=-1;for(let j=0;j<T.rz;j++){const L=[0,1,2,3,4,5,6,7,8,9].map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]).filter(k=>k!==last).slice(0,T.cx);if(j){let n;do n=c+Math.floor(r()*3)-1;while(n<0||n>=T.cx||n===c&&r()<.6);c=n;}T.way.push(c);T.sg.push(L);last=L[c];}}
function*tyBuildUp(){const R=TYB.up,b=new TyB(),T=TYTL,r=mulberry(55);tyWay(R,b,'up',-9);
  tyShell(R,b,{x0:-7.5,x1:7.5,z0:-32,z1:-9,y0:0,y1:9.4,doors:[['s',0,1.6,3.3,7],['n',0,1.6,3.3,11]],ceil:3,sh:.7,holes:[[-1.6,1.6,-23,-19]],signs:[14,2,14,9]});yield;tyPit(b,-7.5,7.5,-28.4,-13,0,-4.2);tyLedge(R,b,-7.5,7.5,-13,-9,0,-4.2,{lip:'n',s:{safe:1}});tyLedge(R,b,-7.5,7.5,-32,-28.4,0,-4.2,{lip:'s',s:{safe:1}});tyPool(R,-7.5,7.5,-28.4,-13,-.85);
  /* the wall to be read: seven signs one over another, with a snail at the bottom and the trail it left. Changed when the run is */
  b.st(1);b.blk(-7.55,.2,-12.1,-7.2,7.6,-10.3,TYC.st2,.08,true);b.sign('snail',-7.19,.62,-11.2,.5,Math.PI/2,TYC.pale,{f:.04,d:.03,g:2});b.st(4);b.tube([-7.17,.9,-11.75],[-7.17,7.3,-11.75],.025,.025,5,TYC.gold);for(let k=0;k<7;k++)b.ball(-7.15,1.36+k*.86,-11.75,.055,.055,.055,TYC.gold,{n:8,m:6});b.sign('star',-7.19,7.25,-11.2,.42,Math.PI/2,TYC.pale,{f:.04,d:.03,g:2});
  /* the way through to the shaft */tyCorr(R,b,-36,-32,1.62,3.5,{signs:0});tyCreep(b,7.5,1,-31,-10,-1,8,8,r);tyCreep(b,-7.5,-1,-31,-13,-1,8,7,r);
  /* the shaft */
  tyShell(R,b,{x0:-8,x1:8,z0:-54,z1:-36,y0:0,y1:31,doors:[['s',0,1.6,3.3,7]],ceil:5,sh:.8,no:'s',holes:[[-2,2,-47,-43]],signs:[7,2,6,2],step:4.2});yield;
  /* its near wall by hand, since it has two doors, one over the other */
  {const f=(u,v,s,t)=>b.quad([v,s,-36],[u,s,-36],[u,t,-36],[v,t,-36],TYC.st);b.st(0);f(-8,-1.62,0,27);f(1.62,8,0,27);f(-1.62,1.62,3.5,24);tySol(R,-8,-1.62,-36,-35.2,-6,34);tySol(R,1.62,8,-36,-35.2,-6,34);tySol(R,-1.62,1.62,-36,-35.2,3.5,23.7);tySol(R,-1.62,1.62,-36,-35.2,27.5,34);b.st(1);for(const y of[0,24])for(const s of[-1,1]){b.blk(s<0?-2.1:1.64,y,-36.2,s<0?-1.64:2.1,y+3.3,-35.95,TYC.pale,.06,true);}for(const y of[3.5,27.4])b.blk(-2.4,y,-36.24,2.4,y+.5,-35.95,TYC.pale,.07,true);b.sign('star',0,28.6,-36.05,1.3,Math.PI,TYC.pale,{g:3});for(const y of[8,16])for(let i=0;i<8;i++)b.sign([7,2,6,14][i%4],-7+i*2,y,-36.02,.8,Math.PI,TYC.pale,{f:.08,d:.05});}
  tyPit(b,-8,8,-54,-36,0,-4.6);tyPool(R,-8,8,-54,-39.4,-1.3);R.water=(x,z,y)=>y<4?z<-13&&z>-28.4?-.85:z<-39.4?-1.3:null:null;
  const K=(x0,x1,z0,z1,y,lip,yb)=>tyLedge(R,b,x0,x1,z0,z1,y,yb===undefined?y-1.1:yb,{lip,s:{safe:1}}),St=(x,z,y,hx,hz)=>{b.st(0);b.blk(x-hx,y-.7,z-hz,x+hx,y,z+hz,TYC.st,.09,true);b.st(1);b.sign([2,14,5][Math.abs(Math.round(z))%3],x,y+.003,z,.9,0,TYC.pale,{up:1,d:.012,f:.05});tySol(R,x-hx,x+hx,z-hz,z+hz,y-.7,y);};
  K(-8,8,-39.4,-36,0,'n',-4.6);St(-7,-41.6,.75,1,.85);St(-7,-44.1,1.5,1,.85);St(-7,-46.6,2.25,1,.85);St(-7,-49.0,3.0,1,.75);K(-8,-4.6,-54,-50.4,3.6,'se');K(4.6,8,-54,-50.4,6.5,'sw');K(4.6,8,-39.3,-36,10.0,'nw');K(-8,-4.4,-39.4,-36,17.0,'ne');K(3.9,8,-54,-49.9,18.2,'sw');
  [[7,-48.4,19.0],[7,-46.1,19.8],[7,-43.8,20.65],[7,-41.6,21.45]].forEach(q=>St(q[0],q[1],q[2],1,.8));K(4.4,8,-40.1,-36,22.3,'nw');St(3.0,-37.2,23.1,.9,1.1);K(-8,1.7,-39.2,-36,23.95,'ne');
  /* the pillar up the middle, with a creeper on it */
  b.st(0);b.turn(0,-45,[[1.7,-4.6],[1.7,-1],[1.2,-.4],[1.05,1],[1.0,16.2],[1.3,16.6],[1.3,17.2],[1.0,17.5],[.9,25],[1.6,26.4],[2.2,27.4]],12,TYC.st2);tyCyl(R,0,-45,1.12,-5,28);for(let i=0;i<5;i++){const a=i*1.257;tyRoot(b,[0,1,2,3,4,5,6].map(k=>[Math.sin(a+k*.7)*1.15,-1+k*4.2,-45+Math.cos(a+k*.7)*1.15]),.10,i%2?TYC.leaf:TYC.root,{taper:.4});for(let k=0;k<9;k++){const y=r()*24,g=a+(y+1)/4.2*.7;tyLeaves(b,Math.sin(g)*1.2,y,-45+Math.cos(g)*1.2,.7,3,r,{a:Math.PI/2-g});}}
  tyCreep(b,-8,-1,-53,-37,2,28,12,r);tyCreep(b,8,1,-53,-37,2,28,12,r);yield;
  /* the top passage, and the last door */tyCorr(R,b,-36,.2,1.62,3.5,{y:23.95,signs:[0,1,2,3,4,5,6,7],g:4});
  tyTorches(R,b,[[-7,2.6,-12.7,Math.PI/2,1],[7,2.6,-11.2,-Math.PI/2,1.1],[-7,2.6,-30,Math.PI/2,1.1],[7,2.6,-30,-Math.PI/2,1.1],[-7.5,2.7,-38,Math.PI/2,1.1],[-7.5,6.4,-52.4,Math.PI/2,1.1],[7.5,9.2,-52.4,-Math.PI/2,1.1],[7.5,12.7,-37.6,-Math.PI/2,1.1],[-7.5,19.7,-37.6,Math.PI/2,1.1],[7.5,21.2,-52.2,-Math.PI/2,1.1],[-7.5,26.6,-37.6,Math.PI/2,1.1],[-1.12,25.9,-27,Math.PI/2],[1.12,25.9,-17,-Math.PI/2]],{r:13,k:1.3});yield;tyMesh(R,b);yield;
  tyShaft(R,0,10.6,-21,1.6,2,-.8,0,0);tyShaft(R,0,32.4,-45,2,2,2,0,0);tyMotes(R,-7,7,0,28,-53,-37,150,.4);tyMotes(R,-7,7,0,6,-31,-10,50,.6);tyLamp(R,-4,-.6,-46,0x48b8c8,13,.5);tyLamp(R,4,-.3,-20,0x48b8c8,10,.4);tyLamp(R,0,26,-2,0x88a0ff,9,.5);
  /* the seven signs on the wall, and the floor */
  R.rd=[];const q=new TyB();q.st(0);q.blk(-1.04,-3.2,-1.04,1.04,0,1.04,TYC.st,.06);const Q=q.build();for(let j=0;j<T.rz;j++)for(let i=0;i<T.cx;i++){const s=tyDyn(R,(i-(T.cx-1)/2)*T.s,T.z0-(j+.5)*T.s,1.06,1.06,0,3.2,{i,j,dp:0,ld:0,gl:0});s.m=tyMesh(R,Q,{mv:1});T.T.push(s);if(i===4)yield;}
  /* the ones that come out of the back wall and go in again */
  const p=new TyB();p.st(0);p.blk(-1.0,-.8,-1.15,1.0,0,1.15,TYC.st,.09,true);p.st(1);p.sign('hand',0,-.4,1.16,.62,0,TYC.pale,{f:.05,d:.03});p.sign('ring',0,.004,0,.9,0,TYC.pale,{up:1,d:.012,f:.05});const PG=p.build();R.pi=[[-2.7,4.3,0],[0,5.0,-1.1],[2.7,5.75,-2.2]].map(([x,y,ph])=>{const s=tyDyn(R,x,-52.8,1.0,1.15,y,.8,{b:y,ph});s.m=tyMesh(R,PG,{mv:1});return s;});
  const c=new TyB();c.st(0);c.blk(-.95,-.5,-.74,.95,0,.74,TYC.st2,.07,true);c.st(1);c.sign('ring',0,.004,0,.8,0,TYC.pale,{up:1,d:.01,f:.05});R.cr=tyCrumbles(R,c.build(),[[7,-48.6,7.2],[7,-46.1,7.9],[7,-43.6,8.6],[7,-41.1,9.3]],.95,.74);
  /* two that go up and down, and three that go round */
  const e=new TyB();e.st(0);e.blk(-1.15,-.5,-1.15,1.15,0,1.15,TYC.st,.09,true);e.st(1);e.sign('rain',0,.004,0,1.2,0,TYC.pale,{up:1,d:.012,f:.07});e.st(4);for(const x of[-1,1])for(const z of[-1,1])for(let k=0;k<30;k++)e.tube([x*1.02,k*.5,z*1.02],[x*1.02,k*.5+.4,z*1.02],.028,.028,4,0x6a5a3c);const E=e.build();R.li=[[2.2,10.0,13.9,0],[-1.7,13.1,17.0,2.2]].map(([x,a,c2_,ph])=>{const s=tyDyn(R,x,-37.7,1.15,1.15,a,.5,{a,c:c2_,ph});s.m=tyMesh(R,E,{mv:1});return s;});
  const w=new TyB();w.st(0);w.turn(0,0,[[0,-.5],[1.1,-.5],[1.3,-.38],[1.3,-.06],[1.24,0],[0,0]],14,TYC.st);w.st(1);w.sign('moon',0,.004,0,1.2,0,TYC.pale,{up:1,d:.012,f:.07});w.st(2);w.tube([-1.1,-.3,0],[-3.4,-.3,0],.13,.16,8,TYC.wood);const WG=w.build();R.ro=[0,1,2].map(i=>{const s=tyDyn(R,0,-45,1.1,1.1,17.6,.5,{i});s.r=1.22;s.m=tyMesh(R,WG,{mv:1});return s;});
  R.near=[R,TYB.hall,TYB.sky];R.ready=true;}
/* the pictures on the tiles and the wall, put on whenever the run changes */
function tyTilePics(){const R=TYB.up,T=TYTL;tyTileDeal();for(const m of T.pic||[]){R.g.remove(m);m.geometry.dispose();}T.pic=[];const b=new TyB();for(let j=0;j<T.rz;j++){const k=T.sg[j][T.way[j]];b.sign(TYSIGN[k],-7.19,1.36+j*.86,-11.1,.66,Math.PI/2,TYC.pale,{f:.05,d:.035,g:2});}T.pic.push(tyMesh(R,b));for(const s of T.T){const g=new TyB();g.sign(TYSIGN[T.sg[s.j][s.i]],0,.006,0,1.5,0,TYC.pale,{up:1,d:.014,f:.12});if(s.pm){s.pm.geometry.dispose();s.pm.geometry=g.build();}else s.pm=tyMesh(R,g,{mv:1});}}
TYB.up.reset=()=>{TYTL.id=-1;};TYB.up.catch=2.7;TYB.swing.catch=99;
TYB.up.tick=(t,dt)=>{const R=TYB.up,T=TYTL,W=tyWho(R);if(T.id!==TYQ.id&&(TYM.R===R||TYM.R===TYB.hall&&tyLights()>=5)&&T.T.length)tyTilePics();if(T.id<0)return;let all=true;
  for(const s of T.T){const o=tyOn(W,s),ok=T.way[s.j]===s.i;if(ok){if(o&&!s.gl){s.gl=1;tySnd('note',.4,{n:TYSCALE[s.j]});}s.dp=lerp(s.dp,o?.05:0,Math.min(1,dt*7));}else{if(o)s.ld+=dt;if(s.ld>.22){if(s.dp<.02){tySnd('sink',.5,{cool:.2});}s.dp=Math.min(2.9,s.dp+dt*4.6);if(s.dp>=2.9&&!o&&(s.ld+=dt)>3.2)s.ld=0;}else if(!o){s.dp=Math.max(0,s.dp-dt*1.4);s.ld=0;}}s.y1=-s.dp;s.y0=s.y1-3.2;s.m.position.set(s.x,s.y1,s.z);if(s.pm)s.pm.position.set(s.x,s.y1,s.z);}
  for(const s of R.pi){const u=((t*.145+s.ph*.16)%1+1)%1,k=smooth(0,.09,u)*smooth(.66,.57,u);s.z=-52.8-(1-k)*2.5;s.y1=s.b;s.m.position.set(s.x,s.b,s.z);if(Math.abs(u-.57)<dt*.145&&TYM.R===R&&Math.abs(TYM.y-s.b)<5)tySnd('turn',.25,{cool:.2});}
  tyCrumbleTick(R.cr,W,t,dt);for(const s of R.li){s.y1=lerp(s.a,s.c,.5-.5*Math.cos(clamp(((t*.115+s.ph*.16)%1+1)%1<.5?smooth(.06,.44,((t*.115+s.ph*.16)%1+1)%1):1-smooth(.56,.94,((t*.115+s.ph*.16)%1+1)%1),0,1)*Math.PI));s.y0=s.y1-.5;s.m.position.set(s.x,s.y1,s.z);}
  for(const s of R.ro){const a=t*6.28319/21+s.i*2.0944;s.x=Math.sin(a)*4.3;s.z=-45+Math.cos(a)*4.3;s.m.position.set(s.x,s.y1,s.z);s.m.rotation.y=a-Math.PI/2;}
  const G=R.mt.u.uG.value;G[2]=.55+.15*Math.sin(t*1.2);G[3]=.6;G[4]=.35+.2*Math.sin(t*.9);if(TYM.R===R&&!tyHas('quiet')){R.f.L(TYM,_tl);if(_tl.z<-29&&_tl.y>-.3&&TYM.air<=0){tyBit('quiet');toast('Read, and understood','The floor goes back to pretending to be a floor');}}};

/* ================= the Pair's Way =================
   Left hand and right hand, side by side. A plate on one side does something for whoever's on the other. */
tyRoom('pair',tyFrame(TYSIDE.pair,16.4,0),[-8,8,-60,1.2,-6,12],{look:{a:0x342e3c,ag:0x241f24,f:0x0f0c14,fd:.0003,moss:.5,water:[.06,.05,.14]},name:'The Pair\'s Way'});
const TYPR={PL:{l1:[-3.4,-14.6],r1:[3.4,-19.4],l2:[-3.4,-20.2],r2:[3.4,-32.6]},on:{},G:{},st:[],up:{l:0,r:0},BT:['sun','moon','star','fish','frog','leaf'],lift:0,w:[],hd:0};
const tyCode=s=>{const r=tyDice(s==='l'?6:7),L=[];for(let i=0;i<4;i++){let k;do k=Math.floor(r()*6);while(L[L.length-1]===k);L.push(k);}return L;};      /* what side s has to press */
const tyBo=()=>{const v=tyV('booth');return[Math.floor(v/5)%5,v%5];};
function*tyBuildPair(){const R=TYB.pair,b=new TyB(),Q=TYPR,r=mulberry(66);tyWay(R,b,'pair',-9);
  tyShell(R,b,{x0:-6.6,x1:6.6,z0:-46,z1:-9,y0:0,y1:7.6,doors:[['s',0,1.6,3.3,13],['n',0,3.4,3.6,13]],ceil:3,sh:.65,holes:[[-5,-2.4,-27,-24],[2.4,5,-27,-24]],signs:[13,14,3,14]});yield;
  tyLedge(R,b,-6.6,6.6,-21.6,-9,0,-3.6,{lip:'n',s:{safe:1}});tyLedge(R,b,-6.6,6.6,-46,-31,0,-3.6,{lip:'s',s:{safe:1}});tyPit(b,-6.6,6.6,-31,-21.6,0,-3.6);tyPool(R,-6.6,6.6,-31,-21.6,-.9);R.water=(x,z)=>z<-21.6&&z>-31?-.9:null;
  /* the wall down the middle: low enough to look over, then not */
  b.st(0);b.blk(-.4,-3.6,-35,.4,1.5,-13.4,TYC.st2,.10);tySol(R,-.4,.4,-35,-13.4,-4,2.4);b.blk(-.4,0,-46,.4,6.4,-35,TYC.st2,.10);tySol(R,-.4,.4,-46,-35,-4,9);b.st(1);b.blk(-.55,1.5,-35,.55,1.66,-13.3,TYC.pale,.05,true);for(let z=-33;z<-14;z+=4.6){b.blk(-.62,0,z-.32,.62,2.1,z+.32,TYC.pale,.08);b.st(5.2);b.ball(0,2.32,z,.16,.2,.16,0xd0a8ff,{n:10,m:8});b.st(1);}
  /* plates, with two people carved on them */
  Q.pm={};for(const k in Q.PL){const[x,z]=Q.PL[k];b.st(1);b.blk(x-.98,0,z-.98,x+.98,.05,z+.98,TYC.dk,.03);const g=new TyB();g.st(1);g.blk(-.80,0,-.80,.80,.16,.80,TYC.pale,.05);g.sign('two',0,.162,0,1.1,0,TYC.pale,{up:1,d:.01,f:.06,g:{l1:3,r1:4,l2:5,r2:6}[k]});Q.pm[k]=tyMesh(R,g,{mv:1});Q.pm[k].position.set(x,.04,z);tySol(R,x-.8,x+.8,z-.8,z+.8,-1,.12);}
  /* gates: gr is on the right and l1 lifts it, gl on the left and r1 lifts it; e is the last, both sides at once */
  const g=new TyB();g.st(1);for(let i=0;i<9;i++)g.blk(-2.95+i*.70,0,-.10,-2.65+i*.70,3.4,.10,TYC.st2,.05,true);for(const y of[.5,1.8,3.1])g.blk(-3.05,y,-.15,3.05,y+.22,.15,TYC.pale,.04,true);g.sign('hand',0,1.96,.15,.9,0,TYC.pale,{f:.08,d:.05});const GG=g.build();const gate=(k,x,z,f)=>{const d=tyDyn(R,x,z,3.1,.22,3.4,3.6);d.dyn=false;d.f=f;d.o=0;/* only ever in the way of somebody going in */d.on=()=>d.o<.75&&(R.f.L(TYM,_tw),_tw.z>z);d.m=tyMesh(R,GG,{mv:1});d.m.position.set(x,0,z);Q.G[k]=d;};
  gate('r',3.5,-16.8,()=>Q.on.l1);gate('l',-3.5,-17.4,()=>Q.on.r1);gate('el',-3.5,-45,()=>tyBo()[0]===4&&tyBo()[1]===4);gate('er',3.5,-45,()=>tyBo()[0]===4&&tyBo()[1]===4);for(const x of[-3.5,3.5])for(const z of x<0?[-17.4,-45]:[-16.8,-45])for(const s of[-1,1]){b.st(1);b.blk(x+s*3.05-.18,0,z-.35,x+s*3.05+.18,3.9,z+.35,TYC.pale,.06);}
  yield;/* stepping stones that only come up while somebody over there is standing on the right thing */
  const s=new TyB();s.st(1);s.turn(0,0,[[.55,-2.6],[.8,-.4],[1.02,-.12],[1.02,0],[0,0]],12,TYC.pale);s.sign('star',0,.006,0,1.1,Math.PI,TYC.pale,{up:1,d:.012,f:.05,g:7});const SG=s.build();for(const[k,L]of[['r',[[2.6,-23.4],[4.4,-25.4],[2.8,-27.5],[4.2,-29.4]]],['l',[[-4.4,-23.3],[-2.6,-25.2],[-4.4,-27.3],[-2.9,-29.3]]]])for(const[x,z]of L){const q=tyDyn(R,x,z,1,1,0,2.6,{k});q.r=1.02;q.on=()=>Q.up[k]>.7;q.m=tyMesh(R,SG,{mv:1});Q.st.push(q);}
  /* one side has the answer, the other has the buttons */
  for(const[k,e]of[['l',-1],['r',1]]){b.st(1);b.blk(e<0?-6.6:6.2,.9,-38.9,e<0?-6.2:6.6,2.5,-34.3,TYC.st2,.10,true);b.sign('eye',e*6.18,2.95,-36.6,.7,-e*Math.PI/2,TYC.pale,{f:.06,d:.04,g:2});
    Q.BT.forEach((n,i)=>{const x=e*(1.0+(i%3)*0),z=-39.6-(i%3)*1.55,y=i<3?1.95:1.05;const X=e*.44;b.st(1);b.sign(n,X,y,z,.62,e*Math.PI/2,TYC.pale,{f:.09,d:.10,g:0});R.U.push({x:e*1.0,y:0,z,r:1.25,bi:i,say:()=>{const t=tyBo()[e<0?0:1];if(t>=4)return null;return(FT.pitch>.02)===(i<3)?'E: Press the '+n:null;},act(){tyPress(e<0?0:1,i);}});});
    b.st(4);for(let i=0;i<4;i++){b.st(5+(e<0?8:1)/10);b.ball(e*.46,2.75,-39.9-i*.75,.05,.09,.09,0xffd890,{n:8,m:6});}}
  yield;
  /* the last bit: two wheels, one door */
  tyShell(R,b,{x0:-6.6,x1:6.6,z0:-59.6,z1:-46.8,y0:0,y1:8.4,doors:[['s',0,3.4,3.6]],ceil:3,sh:.7,signs:[13,2,13,14]});tyLedge(R,b,-6.6,6.6,-59.6,-46,0,-.4,{lip:0,s:{safe:1,floor:1}});b.st(0);b.quad([-6.6,0,-52.6],[-2.0,0,-52.6],[-2.0,7.2,-52.6],[-6.6,7.2,-52.6],TYC.st);b.quad([2.0,0,-52.6],[6.6,0,-52.6],[6.6,7.2,-52.6],[2.0,7.2,-52.6],TYC.st);b.quad([-2,4,-52.6],[2,4,-52.6],[2,7.2,-52.6],[-2,7.2,-52.6],TYC.st);tySol(R,-6.6,-2,-53.2,-52.6,-1,9);tySol(R,2,6.6,-53.2,-52.6,-1,9);tySol(R,-2,2,-53.2,-52.6,4,9);b.st(1);for(const q of[-1,1])b.blk(q*2.3-.3,0,-52.9,q*2.3+.3,4,-52.3,TYC.pale,.08,true);b.blk(-2.9,4,-52.9,2.9,4.6,-52.3,TYC.pale,.1,true);b.sign('two',0,5.5,-52.58,1.3,0,TYC.pale,{g:2});
  {const d=new TyB();d.st(0);d.blk(-2.05,0,-.25,2.05,4.05,.25,TYC.st2,.05,true);d.sign('two',0,2.2,.26,2.0,0,TYC.pale,{f:.16,d:.08,g:2});const q=tyDyn(R,0,-52.95,2.05,.28,4,4.2);q.dyn=false;q.m=tyMesh(R,d,{mv:1});Q.dr=q;}
  const w=new TyB();w.st(2);w.geo(new THREE.TorusGeometry(.62,.065,10,32),TYC.wood,new THREE.Matrix4().makeRotationY(Math.PI/2));w.st(4);w.ball(0,0,0,.12,.12,.12,TYC.gold);for(let k=0;k<4;k++){const a=k*.785;w.tube([0,-Math.sin(a)*.8,-Math.cos(a)*.8],[0,Math.sin(a)*.8,Math.cos(a)*.8],.035,.035,6,TYC.gold,true);}const WG=w.build();
  for(const e of[-1,1]){b.st(1);b.blk(e*6.1-.5,0,-50.3,e*6.1+.5,1.9,-49.1,TYC.st2,.08);const m=tyMesh(R,WG,{mv:1});m.position.set(e*5.42,1.35,-49.7);Q.w.push(m);R.U.push({x:e*5.0,y:0,z:-49.7,r:1.7,e,say:()=>tyHas('pair')?null:'E: Hold to turn the wheel',act(){Q.hd=e<0?1:2;}});}
  b.st(1);for(const e of[-1,1]){tyFrog(b,e*3.6,.5,-57.2,1.5,Math.PI+e*.35,TYC.pale,{eye:5.2,ec:0xffd0ff});b.blk(e*3.6-1.2,0,-58.6,e*3.6+1.2,.5,-55.8,TYC.dk,.1);tySol(R,e*3.6-1.2,e*3.6+1.2,-58.6,-55.8,0,2);}b.blk(-.9,0,-58,.9,.7,-56.8,TYC.st2,.08);b.st(4);b.blk(-.7,.7,-57.8,.7,1.15,-57,TYC.gold,.08);b.st(6);b.blk(-.72,.86,-57.82,.72,.94,-56.98,TYC.teal,.01,true);tySol(R,-.9,.9,-58,-56.8,0,1.2);
  R.U.push({x:0,y:0,z:-56.4,r:1.9,say:()=>TYS.pair?null:'E: Open it',act(){tyPairGot();}});
  /* and a rope, for whoever finds themselves in here on their own */
  for(const[x,z]of[[-6.2,-33],[6.2,-33],[-6.2,-47.6]]){b.st(2);b.tube([x,1.0,z],[x,6,z],.035,.035,6,0xb09060);b.ball(x,.95,z,.09,.14,.09,0xb09060,{n:8,m:6});R.U.push({x,y:0,z,r:1.6,say:()=>tyMates().length?null:'E: Pull the rope',act(){blackout(()=>{if(TYM.in)tyStand(TYB.hall,Math.sin(TYSIDE.pair+Math.PI)*11,0,Math.cos(TYSIDE.pair+Math.PI)*11,0);});toast('Somebody thought of that','It puts you down in the hall, quite gently');}});}
  tyCreep(b,-6.6,-1,-45,-10,0,6,9,r);tyCreep(b,6.6,1,-45,-10,0,6,9,r);tyTorches(R,b,[[-6.1,2.6,-12.4,Math.PI/2,1.1],[6.1,2.6,-12.4,-Math.PI/2,1.1],[-6.1,2.6,-32,Math.PI/2,1.1],[6.1,2.6,-21,-Math.PI/2,1.1],[-6.1,2.6,-41.5,Math.PI/2,1.1],[6.1,2.6,-41.5,-Math.PI/2,1.1],[-4,3,-47.3,Math.PI,1.1],[4,3,-47.3,Math.PI,1.1],[-5.6,3,-59.1,0,1.1],[5.6,3,-59.1,0,1.1]],{r:11,k:1.25});yield;tyMesh(R,b);yield;
  tyShaft(R,-3.7,9,-25.5,1.3,1.5,-.8,0,0);tyShaft(R,3.7,9,-25.5,1.3,1.5,-.8,0,0);tyMotes(R,-6,6,0,5,-58,-10,80,.5);R.ready=true;}
function tyPress(s,i){const v=tyBo(),k=s?'r':'l',C=tyCode(k);tySnd('thunk',.6);if(C[v[s]]===i){v[s]++;tySnd('note',.4,{n:TYSCALE[v[s]]});}else if(v[s]){v[s]=C[0]===i?1:0;toast('It all pops out again','Ask what comes first');}else toast('Nothing','The answer\'s on the other side of the wall');tyPut('booth',v[0]*5+v[1]);if(v[0]===4&&v[1]===4)tyChime([0,2,4,7],.45,.15);}
function tyCodePics(){const R=TYB.pair,Q=TYPR;Q.cid=TYQ.id;const g=new TyB();/* what the left has to press is up on the right, and the other way about */for(const[e,k]of[[1,'l'],[-1,'r']])tyCode(k).forEach((n,i)=>g.sign(Q.BT[n],e*6.17,1.7,-35.0-i*1.05*1,.78,-e*Math.PI/2,TYC.pale,{f:.06,d:.05,g:2}));if(Q.cm){Q.cm.geometry.dispose();Q.cm.geometry=g.build();}else Q.cm=tyMesh(R,g);}
TYB.pair.reset=()=>{TYPR.cid=-1;TYPR.lift=0;};
TYB.pair.tick=(t,dt)=>{const R=TYB.pair,Q=TYPR,G=R.mt.u.uG.value;if(Q.cid!==TYQ.id&&TYM.R===R)tyCodePics();const W=tyWho(R);for(const k in Q.PL){const[x,z]=Q.PL[k],o=W.some(p=>Math.abs(p.x-x)<1.0&&Math.abs(p.z-z)<1.0&&p.y<.7);if(o&&!Q.on[k])tySnd('thunk',.6,{cool:.3});Q.on[k]=o;Q.pm[k].position.y=lerp(Q.pm[k].position.y,o?-.05:.04,Math.min(1,dt*10));G[{l1:3,r1:4,l2:5,r2:6}[k]]=o?1:.3+.15*Math.sin(t*2);}
  for(const k in Q.G){const d=Q.G[k],o=d.f()||W.some(p=>Math.abs(p.x-d.x)<3&&Math.abs(p.z-d.z)<.7)?1:0;if(o!==d.w){d.w=o;if(!TYM.fresh&&TYM.R===R)tySnd('grind',.5,{len:1.2,cool:.4});}d.o=clamp(d.o+(o?1:-1)*dt/1.1,0,1);d.y0=-.2+3.5*d.o;d.y1=3.4+3.5*d.o;d.m.position.y=3.35*d.o;}
  Q.up.r=clamp(Q.up.r+(Q.on.l2?1:-1)*dt/.9,0,1);Q.up.l=clamp(Q.up.l+(Q.on.r2?1:-1)*dt/.9,0,1);for(const s of Q.st){s.y1=lerp(-1.6,0,smooth(0,1,Q.up[s.k]));s.y0=s.y1-2.6;s.m.position.set(s.x,s.y1,s.z);}G[7]=.8;
  const b=tyBo();G[8]=.12+.88*(b[0]/4);G[1]=.12+.88*(b[1]/4);G[2]=.6;
  /* the wheels: both held, at the same moment */
  if(Q.hd&&!(keys['e']&&TYM.R===R)){Q.hd=0;}TYNET.hold=Q.hd;const H=new Set();if(Q.hd)H.add(Q.hd);for(const m of tyMates())if(m.s.dm._q.hold)H.add(m.s.dm._q.hold);const both=H.has(1)&&H.has(2);if(tyHas('pair'))Q.lift=TYM.fresh?1:Math.min(1,Q.lift+dt);else{Q.lift=clamp(Q.lift+(both?dt/4.2:-dt/7),0,1);if(both)tySnd('grind',.45,{len:1.3,cool:1.2});if(Q.lift>=1){tyBit('pair');tyChime([0,2,4,5,7,9],.45,.12);toast('Together','It wasn\'t stuck. It was waiting to be asked properly');}}
  [1,2].forEach((k,i)=>{if(H.has(k))Q.w[i].rotation.x+=dt*(both?1.7:.25*Math.sin(t*9));});Q.dr.y0=-.2+4*Q.lift;Q.dr.y1=4+4*Q.lift;Q.dr.m.position.set(0,3.95*Q.lift,-52.95);};

/* ================= putting it up, a slice at a time ================= */
function*tyBuildAll(){const g=TY.g=new THREE.Group();g.position.set(TY.X,TY.Y,TY.Z);g.visible=false;scene.add(g);tySignTex();yield;for(const R of TYR){g.add(R.g);R.near=[R,TYB.hall];}
  for(const f of[tyBuildPass,tyBuildHall,tyBuildFrogs,tyBuildBeam,tyBuildSwing,tyBuildWater,tyBuildScales,tyBuildUp,tyBuildPair,tyBuildSky]){yield*f();yield;}
  yield*tyBuildDoors();yield*tyFrogsIn();yield;TYB.hall.near=[TYB.hall,...Object.keys(TYSIDE).map(k=>TYB[k])];TYB.pass.near=[TYB.pass,TYB.hall];TYB.up.near=[TYB.up,TYB.hall,TYB.sky];TYB.sky.near=[TYB.sky,TYB.up];g.updateMatrixWorld(true);TY.built=true;}
/* the small frogs that live indoors: there for good, and pleased to have been noticed */
function*tyFrogsIn(){for(let i=0;i<TYFRG.length;i++){const[k,x,y,z,a]=TYFRG[i];if(k==='o')continue;yield;const R=TYB[k],b=new TyB();b.st(1);tyFrog(b,0,0,0,.30,Math.PI,TYC.pale,{eye:5.2,ec:TYC.glow,c2:TYC.teal});const m=tyMesh(R,b,{mv:1});m.position.set(x,y,z);m.rotation.y=a;R.U.push({x,y,z,r:1.7,see:false,say:()=>TYS.fr>>i&1?null:'E: Say hello to the frog',act(){tyFrogGot(i);}});}}
