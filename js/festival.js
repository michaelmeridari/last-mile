/* ---------- festivals on the six squares ----------
   A few days that every square keeps in its own way, on top of whatever season it is. When: a line in SEAEV with dress:'name' (js/seasons.js). What: FEST['name'] here.
   Everything that moves goes by the game's own clock, which riders share, so two of you see the same procession in the same place. What E does goes through sqAct
   (js/squares.js) as 7 (the thing in the middle) and 8 (something to wear or hold), so everybody sees that too.
     FEST[k]={tune:{sq:[...]}, sq:{ald:{...}}}, and for each square:
       build(o)      put the big thing on the stones. o.mesh(f,x,y,z) makes a group from f(b,l): b solid, l shining. It gives back a function(dt,t,a) that moves it:
                     t the shared time in seconds, a how long since somebody did the thing (big if nobody has)
       march         who goes round: {n, gap metres, v speed, z what they wear (see variety in js/people.js), hat, pose, pole(b,l) what's on their stick, waist(b,l),
                     bob how high they skip, lift how far off the ground they are (stilts), stride how long a step, surge how far they run when somebody does the thing}
       crowd         {n, hold and lamp(b,l): some of them have one of these held up, z, some(r) extra per person}
       at,r,p,toast  where E is, from the middle of the stones; what it says; what you're told
       act(o,who)    what everybody hears and sees
     feT()           the shared time       fePath      a way round that touches nothing        feStep      go round people, not through them */
const FEST={},FE={t:0,want:null},feT=()=>(W.day*24+W.hour)*40;
const feI=(b,c,sx,sy,sz,x,y,z,d)=>b.geo(_ico[d===undefined?1:d],c,new THREE.Matrix4().makeScale(sx,sy,sz).setPosition(x,y,z));
/* solid while it's up, and gone when it's taken down */
function feCols(o,f){const was=addCol;addCol=function(c,r){was(c,r);o.cols.push([c,r]);};try{f();}finally{addCol=was;}}
function feUncol(o){for(const[c,r]of o.cols||[])for(let a=Math.floor((c.x-r)/CGS);a<=Math.floor((c.x+r)/CGS);a++)for(let b=Math.floor((c.z-r)/CGS);b<=Math.floor((c.z+r)/CGS);b++){const l=CG.get(a+','+b),i=l?l.indexOf(c):-1;if(i>=0)l.splice(i,1);}o.cols=[];}
/* round whoever's standing there, by the shortest way */
function feStep(S,x,z,r){for(const L of[S.still,S.avoid])if(L)for(const q of L){if(q.s!==undefined&&q.s!==2)continue;const dx=x-q.x,dz=z-q.z,d=dx*dx+dz*dz;if(d<r*r&&d>1e-6){const k=Math.sqrt(d);x+=dx/k*(r-k);z+=dz/k*(r-k);}}for(const q of S.keep||[]){const dx=x-q.x,dz=z-q.z,k=Math.hypot(dx,dz)||1;if(k<q.r){x+=dx/k*(q.r-k);z+=dz/k*(q.r-k);}}return[x,z];}
/* a loop: start from an oval and let everything solid push it out of the way, smoothing as it goes. Then it can be asked for a point so many metres along */
function fePath(S,q,R){const n=150,P_=[];for(let i=0;i<n;i++){const a=i/n*6.2832;P_.push([q[0]+Math.cos(a)*q[2],q[1]+Math.sin(a)*q[3]]);}
  for(let k=0;k<46;k++){for(const p of P_){const[X,Z]=SQS.W(S,p[0],p[1]),h=collideWorld(X,Z,R,S.Y+.4);if(h.hit){const u=SQS.loc(S,h.x,h.z);p[0]=u[0];p[1]=u[1];}for(const w of S.still||[]){const dx=p[0]-w.x,dz=p[1]-w.z,d=Math.hypot(dx,dz)||1;if(d<R+.25){p[0]=w.x+dx/d*(R+.25);p[1]=w.z+dz/d*(R+.25);}}}
    if(k<42)for(let i=0;i<n;i++){const a=P_[(i+n-1)%n],b=P_[(i+1)%n],p=P_[i];p[0]+=((a[0]+b[0])/2-p[0])*.45;p[1]+=((a[1]+b[1])/2-p[1])*.45;}}
  const L=[0];for(let i=1;i<=n;i++)L.push(L[i-1]+Math.hypot(P_[i%n][0]-P_[i-1][0],P_[i%n][1]-P_[i-1][1]));const len=L[n];
  const pt=s=>{s=((s%len)+len)%len;let a=0,b=n;while(b-a>1){const m=(a+b)>>1;L[m]<=s?a=m:b=m;}const k=(s-L[a])/(L[b]-L[a]||1),p=P_[a],e=P_[b%n];return[lerp(p[0],e[0],k),lerp(p[1],e[1],k)];};
  return{len,P:P_,at(s){const p=pt(s),a=pt(s-.5),b=pt(s+.5);return[p[0],p[1],Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]))];}};}
/* many of one thing, moved about: gives back put(i,position,quaternion,scale, and another scale for along its length) */
function feMany(o,f,n){const b=new GB(),l=new GB();f(b,l);const M=[];for(const[q,m]of[[b,sqMat],[l,sqGlow]])if(q.k){const im=new THREE.InstancedMesh(q.build(),m,n);im.frustumCulled=false;im.castShadow=m===sqMat&&GFX.q>=2;o.g.add(im);M.push(im);}
  const V=new THREE.Vector3(),m=new THREE.Matrix4();return{M,put(i,x,y,z,q,s,sz){_ps.setScalar(s||1);if(sz)_ps.z=sz;m.compose(V.set(x,y,z),q,_ps);for(const k of M)k.setMatrixAt(i,m);},done(){for(const k of M)k.instanceMatrix.needsUpdate=true;}};}
function feCrowd(o,L){const by={};for(const p of L)(by[p.kind]=by[p.kind]||[]).push(p);const C=[];for(const k in by){const m=crowd(BODY[k],pplMat,by[k].length);m.count=by[k].length;o.g.add(m);C.push(m);by[k].forEach((p,i)=>{p.m=m;p.i=i;});}return C;}
const feDirty=C=>{for(const m of C){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.iMisc.needsUpdate=true;}};

/* ================= put it up ================= */
function*feBuild(S,g,ev){const F=FEST[ev.k],Q=F.sq[S.k],r=mulberry(SQUARES.indexOf(S)*131+ev.k.length*17),T=SQL[S.k].T,o={S,ev,Q,r,T,g:new THREE.Group(),cols:[],a:-1e9,k:Math.floor(feT()/90),s:feT()};g.add(o.g);
  o.mesh=(f,x,y,z,par)=>{const b=new GB(),l=new GB(),G=new THREE.Group();f(b,l);for(const[q,m]of[[b,sqMat],[l,sqGlow]])if(q.k){const M=new THREE.Mesh(q.build(),m);if(m===sqMat)M.castShadow=GFX.q>=1;G.add(M);}G.position.set(x||0,y||0,z||0);(par||o.g).add(G);return G;};
  o.path=fePath(S,Q.path||{por:[0,8.5,17,13],hal:[0,.2,9.6,8.2]}[S.k]||[0,-.6,21.8,9.6],Q.wide||.85);yield;
  o.move=Q.build(o);yield;
  /* whoever's going round */const M=Q.march;if(M){const L=[];for(let i=0;i<M.n;i++){const p=look(r,{});p.cold=landCold(S.x,S.z);const va=variety(p);p.va={...va,y:M.hat!==undefined&&r()<(M.hats||1)?M.hat:M.bare||(M.z&12288)?0:va.y,z:(va.z&~(M.z?3|32:32))|(M.z||0)|(typeof M.some==='function'?M.some(r,i):0)};p.w=(i%2?1:-1)*(M.side===undefined?.28:M.side);L.push(p);}o.L=L;o.MC=feCrowd(o,L);if(M.pole)o.pole=feMany(o,M.pole,M.n);if(M.waist)o.waist=feMany(o,M.waist,M.n);}yield;
  /* and whoever's watching: a ring of them outside the way round, facing in, and a few near the stones */const c=Q.crowd||{},n=Math.round((c.n||(S.k==='hal'?14:26))*(GFX.q>=2?1:GFX.q?.8:.5)),P_=nySpots(S,r,n*5),W_=[],E=[T[0]+(Q.at||[0,3.6])[0],T[1]+(Q.at||[0,3.6])[1]];
  for(const[x,z]of P_){if(W_.length>=n)break;if(Math.hypot(x-E[0],z-E[1])<1.9||(S.keep||[]).some(q=>Math.hypot(q.x-x,q.z-z)<q.r)||o.path.P.some(p=>Math.hypot(p[0]-x,p[1]-z)<(Q.wide||.85)+.75)||(S.still||[]).some(p=>Math.hypot(p.x-x,p.z-z)<.8))continue;const p=look(r,{x,z,s:2});let near=null,nd=1e9;for(const q of o.path.P){const d=Math.hypot(q[0]-x,q[1]-z);if(d<nd){nd=d;near=q;}}
    /* towards the procession, or towards the middle of things, whichever's nearer */const to=nd<Math.hypot(T[0]-x,T[1]-z)?near:T;p.yaw=Math.atan2(-(to[0]-x),-(to[1]-z))+(r()-.5)*.5;p.cold=landCold(S.x,S.z);const va=variety(p),m=(c.z||c.hat)&&r()<(c.part===undefined?.5:c.part);p.va=m?{...va,y:c.hat!==undefined?c.hat:c.z&12288?0:va.y,z:(va.z&~3)|(c.z||0)}:va;p.idle=m&&c.hold?7:[0,0,1,4,0][Math.floor(r()*5)];p.up=r();W_.push(p);}
  if(c.lamp){const H=W_.filter(p=>p.idle===7);if(H.length){const I=feMany(o,c.lamp,H.length);H.forEach((p,i)=>{const h=nyHand(p,.72);I.put(i,h[0],h[1],h[2],_feQ.identity(),1);});I.done();}for(const p of H)p.up=1;}
  o.W=W_;o.WC=feCrowd(o,W_);S.avoid=W_;for(const p of W_)putPerson(p.m,p.i,p,p.x,0,p.z,p.yaw,0,p.idle);for(const m of o.WC)m.instanceMatrix.needsUpdate=true;yield;
  /* the rack: things to borrow, where there's room for it */if(F.rack){const s=[...nySpots(S,mulberry(5),60)].filter(([x,z])=>{const[X,Z]=SQS.W(S,x,z);return!collideWorld(X,Z,1.5,S.Y+.4).hit&&!W_.some(p=>Math.hypot(p.x-x,p.z-z)<1.5)&&!o.path.P.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.0)&&Math.hypot(x-E[0],z-E[1])>3;}).sort((a,b)=>Math.hypot(a[0]-E[0],a[1]-E[1])-Math.hypot(b[0]-E[0],b[1]-E[1]))[0];
    if(s){o.rack=s;const f=NYP[S.k].f,yaw=f>0?0:Math.PI;const G=o.mesh((b,l)=>F.rack(b,l,S),s[0],0,s[1]);G.rotation.y=yaw;feCols(o,()=>sqSolid(S,s[0],s[1],.85,.22,yaw,1.6));}}
  if(!S.feSpots){S.feSpots=true;const on=()=>S.fe&&S.fe.ok?S.fe:null;/* the spots stay; where they are and what they say is up to whichever festival it is */const spot=(where,p,f)=>TR.spots.push({y:S.Y,get x(){const e=on(),w=e&&where(e);return w?SQS.W(S,w[0],w[1])[0]:1e9;},get z(){const e=on(),w=e&&where(e);return w?SQS.W(S,w[0],w[1])[1]:1e9;},get r(){const e=on();return e&&p!==8&&e.Q.r||1.5;},get p(){const e=on();return e?p===8?FE.mine===e.ev.k?FEST[e.ev.k].back:FEST[e.ev.k].take:e.Q.p:'';},f});
    spot(e=>{const A=e.Q.at||[0,3.6];return[e.T[0]+A[0],e.T[1]+A[1]];},7,()=>feAsk(S,7));spot(e=>e.rack?[e.rack[0],e.rack[1]+NYP[S.k].f*.9]:null,8,()=>feAsk(S,8));}
  S.fe=o;S.tune=F.tune&&F.tune[S.k];o.ok=true;}
function feDown(S){const o=S.fe;S.avoid=S.keep=null;S.tune=null;if(o)feUncol(o);S.fe=null;}

/* ---- things more than one festival wants ---- */
const feBump=(a,at,len)=>a<at?0:a<at+len*.22?smooth(at,at+len*.22,a):1-smooth(at+len*.6,at+len,a);
/* a petal, or a leaf: from its foot up, h long and w wide, curling outwards (+z) */
function fePetal(q,h,w,curl,c,c2){const n=5,p=(j,u)=>{const v=j/n,s=Math.sin(Math.PI*Math.min(1,.12+v*.88))*w*(1-.25*v);return[u*s,h*(v-.10*curl*v*v),h*curl*(.55*v*v)-.10*Math.abs(u)*w*Math.sin(v*3)];};for(let j=0;j<n;j++)for(const[a,b]of[[-1,0],[0,1]]){const A=p(j,a),B=p(j,b),C=p(j+1,b),D=p(j+1,a),k=j>2?c2:c;q.quad(A,B,C,D,k);q.quad(B,A,D,C,sqCol(k,.86));}}
/* rings of them that open and shut. R: [{n, h, w, curl, c, c2 the tips, glow, r how far out, off turned by, shut and open how far they lean}]. Gives back f(how open, scale, how high) */
function feBloom(o,at,R){const L=R.map(q=>({q,I:feMany(o,(b,l)=>fePetal(q.glow?l:b,q.h,q.w,q.curl||.5,q.c,q.c2),q.n)}));return(k,s,y)=>{for(const{q,I}of L){for(let i=0;i<q.n;i++){const a=(i+(q.off||0))/q.n*6.2832,t=lerp(q.shut,q.open,k);_feQ.setFromEuler(_feE.set(t,a,0,'YXZ'));I.put(i,at[0]+Math.sin(a)*(q.r||.1)*(s||1),at[1]+(y||0),at[2]+Math.cos(a)*(q.r||.1)*(s||1),_feQ,s||1);}I.done();}};}
/* a clump of flowers */
function fePosy(b,x,y,z,r,n,cs,seed){const q=mulberry(seed||3);feI(b,0x4f7a3a,r*.92,r*.80,r*.92,x,y,z);for(let i=0;i<n;i++){const d=fwDir(i,n,1),s=r*(.16+q()*.10);feI(b,cs[Math.floor(q()*cs.length)],s,s,s,x+d[0]*r*.95,y+d[1]*r*.85,z+d[2]*r*.95,0);}}
/* lines between two things that both move: ribbons, strings, sticks. Gives back put(i,A,B) and done() */
function feLines(o,r,c,n){const I=c.map(k=>feMany(o,(b,l)=>b.tube([0,0,0],[0,1,0],r,r,4,k),n)),A=new THREE.Vector3(),V=new THREE.Vector3(),m=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),O=new THREE.Matrix4().makeScale(0,0,0);return{put(i,a,b){A.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=A.length()||1;q.setFromUnitVectors(Y,A.divideScalar(L));m.compose(V.set(a[0],a[1],a[2]),q,_ps.set(1,L,1));I.forEach((k,j)=>{for(const M of k.M)M.setMatrixAt(i,i%c.length===j?m:O);});},done(){for(const k of I)k.done();}};}

/* ================= E ================= */
let _feAt=0;function feAsk(S,a){const o=S.fe,n=performance.now();if(!o||n-_feAt<1500)return;_feAt=n;const F=FEST[o.ev.k];if(a===8){FE.mine=FE.mine===o.ev.k?null:o.ev.k;sfx('cloth-tie',.5);if(!FE.mine){FE.at=null;sqAct(S,9);toast(...pick(F.off));return;}FE.at=S;sqAct(S,8);toast(...pick(F.on));return;}sqAct(S,7);toast(...pick(o.Q.toast));}
/* what everybody sees. 7 the thing in the middle, 8 and 9 something put on and taken off */
function feDo(S,a,who){const o=S.fe;if(!o||!o.ok)return;if(a===7){o.a=performance.now();o.Q.act(o,1);const[x,z]=SQS.W(S,o.T[0],o.T[1]);AMB.later.push([.5,()=>sfxAt('club-cheer',.35,x,S.Y+2,z,2)]);}
  else if(who)for(const[id,m]of COOP.mates)if(m.name===who.name)feWear(m,a===8?o.ev.k:null);}
const FESAID={7:'has started something',get 8(){const e=seaEvent(),F=e&&FEST[e.dress];return F&&F.said||'has borrowed something';},9:'has given it back'};
/* on a mate's head. Your own you can only feel */
const _feW={};function feWear(m,k){if(m.feM){m.feM.parent&&m.feM.parent.remove(m.feM);m.feM=null;}if(!k||!m.walk.head)return;const F=FEST[k];if(!F.wear)return;const G=_feW[k]||(_feW[k]=(()=>{const b=new GB();F.wear(b);return b.build();})());m.feM=new THREE.Mesh(G,sqMat);m.feM.scale.setScalar(FHS*1.03);m.walk.head.add(m.feM);m.feAt=m.fx;}

/* ================= every frame ================= */
const _feQ=new THREE.Quaternion(),_feE=new THREE.Euler();
function feTick(dt,live){const S=SQT.near,o=S&&S.fe;
  /* what you borrowed goes back by itself if you ride off with it */if(FE.mine&&(!FE.at||Math.hypot(FE.at.x-bodyX(),FE.at.z-bodyZ())>160||!seaEvent()||seaEvent().k!==FE.mine)){FE.mine=null;FE.at=null;note('The square','You left it on the wall, and somebody else is wearing it');}
  if(!o||!o.ok)return;const t=feT(),a=(performance.now()-o.a)/1000,Q=o.Q,M=Q.march,k=Math.floor(t/90);
  const run=(M&&M.surge||0)*(a>0&&a<40?smooth(0,5,a)-smooth(7,36,a):0),v=M&&M.v||1,s0=t*v+run;o.s=s0;
  /* it all happens by itself now and then, for whoever's watching */if(k!==o.k){o.k=k;if(a>30&&!P.inside){o.a=performance.now();Q.act(o,.6);}}
  const foot=P.foot?SQS.loc(S,FT.x,FT.z):null,hop=a<9?1:0;
  if(o.L){o.L.forEach((p,i)=>{const s=s0-(M.lead||0)-i*M.gap;let[x,z,y]=o.path.at(s);x+=Math.cos(y)*p.w;z-=Math.sin(y)*p.w;if(foot){const dx=x-foot[0],dz=z-foot[1],d=Math.hypot(dx,dz)||1;if(d<1.3){x+=dx/d*(1.3-d);z+=dz/d*(1.3-d);}}const ph=s*4.1+i*1.7,b=(M.bob||0)*Math.abs(Math.sin(ph*.5))*(1+hop*.6),up=M.lift||0;p.phase=((ph%6283.2)+6283.2)%6283.2;p.x=x;p.z=z;p.yaw=y;p.b=b;putPerson(p.m,p.i,p,x,b+up,z,y,M.stride||1,M.pose||0);
      if(o.pole){const h=nyHand(p,.87);_feQ.setFromEuler(_feE.set(.05*Math.sin(ph*.5),y,.07*Math.sin(ph*.5+1),'YXZ'));o.pole.put(i,h[0],h[1]+b+up,h[2],_feQ);}
      if(o.waist){const w=p.size*p.va.s;_feQ.setFromEuler(_feE.set((M.rock||0)*Math.sin(ph*.5),y,0,'YXZ'));o.waist.put(i,x,b*1.25,z,_feQ,w);}});feDirty(o.MC);if(o.pole)o.pole.done();if(o.waist)o.waist.done();}
  /* the ones watching throw their arms up when it happens */const up=a<5.5?1:0;if(up!==o.up){o.up=up;for(const p of o.W)putPerson(p.m,p.i,p,p.x,0,p.z,p.yaw,0,up&&p.up<.75?6:p.idle);for(const m of o.WC){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.iMisc.needsUpdate=true;}}
  o.move(dt,t,a,live);
  if(o.paper){const q=performance.now()/1000;if(q-o.paper>21){o.paper=0;fwOff();}else{fwOn(S,S.Y);fwTick(dt,q-o.p0,false);}}}
{const f=squareTick;squareTick=function(dt,live){f(dt,live);feTick(dt,live);};}
/* open the card, and say what time it is on it */
function feSky(o){const n=performance.now()/1000;if(!o.paper){fwOff();fwOn(o.S,o.S.Y);o.p0=n;}o.paper=n;return n-o.p0;}
/* water from p, going v metres a second and spreading by k, for len seconds */
function feWater(o,p,v,k,len,n,col){if(!NY.off)return;const t=feSky(o),r=mulberry(Math.floor(o.r()*999)),c=col?new THREE.Color(col):new THREE.Color(.62,.84,1);fwSlot(t+len+2,()=>{for(let i=0;i<(n||400);i++)fwPut(p[0],p[1],p[2],t+r()*len,v[0]+(r()-.5)*k,v[1]+(r()-.5)*k,v[2]+(r()-.5)*k,1.1+r()*.5,c,.07+r()*.10,0,.25,9.8,7,c);});}
/* paper over everybody, off the same card as the fireworks */
function fePaper(o,cs,w,d,at){if(!NY.off)return;fwPaper(feSky(o),cs,w,d,Math.floor(o.r()*999),o.T[0]+(at||[0,0])[0],o.T[1]+(at||[0,0])[1]);}
/* a recording if it's here, and what stood in for it if it isn't yet */
const feRec=(o,n,v,d,syn,at)=>{const b=SFX[n];if(b&&b.length)feSnd(o,n,v,d,at);else{if(b)clipWant(n);if(syn)syn();}};
const FEREC={masks:['fe-boo','fe-grump','fe-longhorn','fe-gong'],opening:['fe-watering','fe-frogs'],midsummer:['fe-heave','fe-band','fe-cheese'],weighing:['fe-scales','fe-kettle'],dimming:['fe-owl','fe-howl','fe-snore'],ny:['ny-burst-near','ny-burst-far','ny-crackle','ny-crowd-ooh','ny-cork','ny-sparkler']};
let _feRt=0;{const f=squareTick;squareTick=function(dt,live){f(dt,live);const n=performance.now();if(n-_feRt<4000||!audio)return;_feRt=n;const S=SQT.near;if(S&&S.fe&&FEREC[S.fe.ev.k])for(const c of FEREC[S.fe.ev.k])clipWant(c);if(FWORK.S&&typeof NY!=='undefined'&&NY.dist<4200)for(const c of FEREC.ny)clipWant(c);};}
const feSnd=(o,n,v,d,at)=>AMB.later.push([d||0,()=>{const[x,z]=SQS.W(o.S,...(at||o.T));if(SQT.near===o.S)sfxAt(n,v,x,o.S.Y+2,z);}]),feTone=(o,...a)=>{const[x,z]=SQS.W(o.S,...o.T);synTone(a[0],a[1],a[2],a[3],a[4]||'sine',[x,o.S.Y+3,z],a[5]||0);};

/* ================= faces =================
   Carved ones with a snout and ears, and thin ones that only cover the top half. feFace is in js/people.js, since it goes round everybody's head; for a rider's helmet it's a size up */
/* the same, painted, for hanging on a rack or a rider */
function feFaceGB(b,k,g,cs){const v=b.v.bind(b),C={5:0x17120f,6:0xe8dcc0,9:0xf2ecdc,11:cs,17:0x7a1a1a},K={};let c=null;b.tone=h=>{c=K[h]||(K[h]=new THREE.Color(C[h]===undefined?cs:C[h]));return b;};b.v=(x,y,z,a,d,e)=>v(x,y,z,a,d,e,c);feFace(b,k,g);delete b.v;delete b.tone;}
