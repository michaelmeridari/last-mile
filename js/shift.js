/* ================= jobs in the world: clocking on, tickets, stars and pay =================
   Shared by every job you can do on your feet. The first is the pizzeria (pizzeria.js), which is the example to copy.

   HOW TO ADD A JOB
   1. Make a file, load it after shift.js, and call addJob(job, place, place ...) once. The job is what's the same everywhere;
      each place adds to it or changes it, usually one in Aldmoor and one in Norvale. Every place is a job of its own to
      everything else: its own shift, its own line on the phone and its own best score. Inside the functions, `this` is the place.
      A place has:
        id        a short name, 'barista' or 'barista-nv'. Also what its best score is kept under, so don't change it later
        name      'Barista at the Alpenglow', as it's shown on the phone
        what      a line about it; pay: '£80 to £200'; who: 'Vee', whoever runs the place
        at        ()=>{x,z} the middle of the place, and way ()=> a waypoint for the GPS (always the same object)
      The job, or a place if it's different there:
        len       how many seconds tickets keep coming; more: seconds to finish off what's open afterwards
        ticket    (i,r)=> ticket number i, made with the random function r. Both riders make the same one.
                  It needs `wait`, how many seconds they'll wait. Everything else in it is yours
        gap       (i,crew)=> seconds between ticket i-1 and ticket i
        due       (i)=> true when ticket i should come in, instead of gap, for a job that goes by a clock of its own
        home      ()=> true while you're somewhere you may be on this shift (in the shop, or out delivering for it)
        near      ()=> whether you're close enough to bother; tick (dt,live) runs every frame that you are; far () once, when you've gone
        prompt    (pr)=> what the line at the bottom says, or undefined to leave it; use ()=> true if E did something
        start     (joined), stop (why, sum) begin and tidy up. why is 'done', 'off' (you chose to) or 'left' (you wandered off,
                  slept, took the train or were taken home)
        quit      (ticket)=> {q,pay} for one that ran out of patience; hold (ticket)=> true if they'll wait a bit longer after all
        fresh     (ticket) one has just come in; mateDid (ticket,result,name) your mate has finished one
        out, heard     your own part of the co-op message: out() returns a short string, heard(state,string) gets theirs.
                  Call shiftDirty() when it has changed; otherwise it goes about twice a second in case any got lost
        mateHands (mate,state)=> [left,right] where their hands are, in their own space, while they work at a bench
        jobOut, jobIn  only if it hands out parcels (P.job.shift = this place's id): the numbers that describe one, and back again
        board     () the best scores have changed
        late      (dt) every frame, once the camera's been placed; top ()=> [prompt, what E does] when it comes before everything else, skis included
        place     (add,way) its symbol on the map; apron:false for no apron; bib:'blue' for the garages' one; flour:false for clean hands
   2. When a ticket's dealt with, whoever did it calls shiftDone(i, q, pay, tip). q is 0 to 100. Everybody on the shift hears.
   3. shiftWork({...}) holds you at a bench with your hands out and turns the mouse into a hand: see below.
   4. SHF.hand={k,d} puts something in your arms that your mate can see too. CARRY[k]={w,y} says how wide it is and how high.
   Nobody is in charge: tickets come from the shift's key, so both riders have the same ones, and whoever was here first
   keeps the clock. If one of you goes, the other carries on.
   In co-op it all travels as one key, PZ, whichever job it is: [job, key, slot, tenths of a second, when each ticket came in,
   my results, what I'm holding, where my hands are, the job's own string]. */
const JOBS_=[],CARRY={};
const SHF={on:null,hand:null,work:null,sent:0,dirty:true,best:{},rival:{},last:null,low:false};
function addJob(job,...places){for(const p of places){const j=Object.assign(Object.create(job),p);j.n=JOBS_.length;JOBS_.push(j);}}
const shiftJob=id=>JOBS_.find(j=>j.id===id);
try{const b=JSON.parse(localStorage.getItem('lm-shifts')||'{}');for(const k in b.best||{})SHF.best[k]=num(b.best[k],0,99999,0)*(b.x?1:10);for(const n of Object.keys(b.rival||{}).slice(0,12)){const c=cleanRival(n);if(c){SHF.rival[c]={};for(const k in b.rival[n])SHF.rival[c][k]=num(b.rival[n][k],0,99999,0)*(b.x?1:10);}}}catch(_){}
const saveShifts=()=>{try{localStorage.setItem('lm-shifts',JSON.stringify({x:10,best:SHF.best,rival:SHF.rival}));}catch(_){}};

/* ---- small numbers as single characters: 0 to 90, none of them a quote or a backslash ---- */
const C91=(()=>{let s='';for(let i=35;i<127;i++)if(i!==92)s+=String.fromCharCode(i);return s;})();
const c1=v=>C91[clamp(Math.round(v)||0,0,90)],c2=v=>{v=clamp(Math.round(v)||0,0,8280);return C91[Math.floor(v/91)]+C91[v%91];};
const d1=(s,i)=>{const k=s[i]===undefined?0:C91.indexOf(s[i]);return k<0?0:k;},d2=(s,i)=>d1(s,i)*91+d1(s,i+1);

/* ---- who else is on it ---- */
const shiftMates=j=>{const out=[];for(const[id,s]of COOP.peers)if(s.shf&&awake(s)&&performance.now()/1000-s.shf.stamp<4&&(!j||s.shf.job===j))out.push({id,s:s.shf,st:s,name:s.name,m:COOP.mates.get(id)});return out;};
const myCrew=()=>SHF.on?shiftMates(SHF.on.job).filter(m=>m.s.key===SHF.on.key):[];
/* the lowest slot keeps the clock and lets the next ticket in */
const iLead=()=>!!SHF.on&&!myCrew().some(m=>m.s.slot<SHF.on.slot);
const shiftHash=s=>{let h=5381;for(const c of s)h=Math.imul(h,33)^c.charCodeAt(0);return h>>>0;};
function shiftTicket(S,i){return S.tk[i]||(S.tk[i]=Object.assign(S.job.ticket(i,mulberry(shiftHash(S.key)+i*7919)),{i}));}
/* tickets that are in and not dealt with */
const openTickets=()=>{const S=SHF.on,L=[];if(S)for(let i=0;i<S.born.length;i++)if(S.born[i]<=S.t&&!S.res.has(i))L.push(shiftTicket(S,i));return L;};
const shiftDirty=()=>{SHF.dirty=true;};

/* ---- clocking on and off ---- */
/* mode: a letter at the front of the shift's key, for a job that comes in more than one sort (the pizzerias' normal and busy) */
function clockOn(id,mode){const j=shiftJob(id);if(!j||SHF.on)return false;
  if(P.job){toast(P.job.at==='hand'?'Not with a parcel in your arms':'Deliver your parcel first');return false;}
  COOP.ride=null;MSG.held=null;
  const L=shiftMates(j),m=L[0],S=SHF.on={job:j,key:m?m.s.key:(mode||'')+Math.random().toString(36).slice(2,7),slot:0,t:m?m.s.t:0,born:m?m.s.born.slice():[],tk:[],res:new Map(),mine:new Map(),warn:0,since:m?m.s.t:0};
  if(m){const used=new Set(L.map(q=>q.s.slot));while(used.has(S.slot))S.slot++;for(const q of L)for(const[i,r]of q.s.res)S.res.set(i,{...r,by:q.name,at:0});}
  CINE.sit=null;SHF.last=null;shiftDirty();j.start&&j.start(!!m);return true;}
function clockOff(why){const S=SHF.on;if(!S)return;const j=S.job;leaveWork();const R=shiftSum(S);SHF.on=null;SHF.hand=null;
  if(P.job&&P.job.shift===j.id){const m=PARCELS.get('me');if(m){unhang(m);PARCELS.delete('me');}P.job=null;MSG.wasJob=null;}
  const old=SHF.best[j.id]||0;SHF.last={job:j,...R,why,best:R.pay>old&&old>0};if(R.pay>0)shiftPay('Shift with '+j.who,R.pay);
  if(R.pay>old){SHF.best[j.id]=R.pay;saveShifts();j.board&&j.board();}
  shiftDirty();MSG.idle=-20;j.stop&&j.stop(why,SHF.last);}
/* money comes in the same way as for a delivery */
function shiftPay(what,pay){P.cash+=pay;ledger(what,pay);loanCut(pay);note('Bank','£'+pay+' · '+what);sfx('delivery-done',.7);}
/* everything the crew did while you were on. You each get all of it: it's no worse working with somebody */
/* what a job in the world is worth against the little numbers it's scored in (those stay small, so they fit in what's sent to your mate) */
const SHIFT_X=10;
/* prize money for the timed things: skiing, the sleds, the horses. md: 'Gold', 'Silver', 'Bronze' or '' ; pb: better than your last best */
const PRIZE={Gold:600,Silver:400,Bronze:250,'':100};
function sportPrize(what,md,pb){const p=PRIZE[md||'']+(pb?150:0);P.cash+=p;ledger(what+(md?', '+md.toLowerCase():''),p);loanCut(p);note('Bank','£'+p+' · '+what+(md?', '+md.toLowerCase():'')+(pb?', and your best yet':''));}
function racePrize(what,won){const p=won?400:150;P.cash+=p;ledger(what,p);loanCut(p);note('Bank','£'+p+' · '+what+(won?', first':', second'));}
function shiftSum(S){let n=0,q=0,pay=0,tip=0,lost=0,top=null;for(const[i,r]of S.res){if((S.born[i]||0)<S.since-60)continue;if(r.lost)lost++;else{n++;q+=r.q;if(!top||r.q>top.q)top={i,q:r.q};}pay+=r.pay;tip+=r.tip;}
  return{n,lost,pay:Math.round((pay+tip)*SHIFT_X),tip:Math.round(tip*SHIFT_X),q:n+lost?q/(n+lost):0,top:top?shiftTicket(S,top.i):null};}
const starTxt=q=>{const s=clamp(Math.round(q/20),1,5);return'★★★★★'.slice(0,s)+'☆☆☆☆☆'.slice(s);};
/* a ticket's dealt with. lost: they gave up, or it never got there */
function shiftDone(i,q,pay,tip,lost){const S=SHF.on;if(!S||S.res.has(i))return false;const r={q:Math.round(clamp(q,0,100)),pay:Math.round(pay||0),tip:clamp(Math.round(tip||0),0,89),lost:!!lost,by:'me',at:S.t};S.res.set(i,r);S.mine.set(i,r);shiftDirty();return true;}

/* ---- standing at a bench ----
   shiftWork({id, sh, x, z, yaw, y, back, u:[a,b], w:[a,b], eye:[u,up,w], look:[u,up,w], fov, down, up, drag, hands, leave})
     id        one letter, which bench it is
     x,z,yaw   the middle of the bench's near edge and which way you face, in the shop's own space (yaw 0 looks along -z); you stand `back` from it
     y         how high the worktop is. Your hand moves over it: u is to your right, w is away from you, 0,0 is that near edge
     down, up  the mouse button; drag(dt,du,dw) every frame; hands(H) fills H.r and H.l with [u, height above the top, w]
   While SHF.work is set the mouse moves cu and cw and your feet stay put. Any walking key steps back. */
function shiftWork(o){if(SHF.work)leaveWork();const c=Math.cos(o.yaw),s=Math.sin(o.yaw),W={cu:0,cw:.3,held:false,mu:0,mw:0,t:0,y0:FT.yaw,p0:FT.pitch,...o};
  W.at=(u,h,w)=>{const[x,z]=toWorld(o.sh,o.x+c*u-s*w,o.z-s*u-c*w);return[x,o.sh.y+o.y+h,z];};
  SHF.work=W;CINE.sit=null;shiftDirty();return W;}
function leaveWork(){const W=SHF.work;if(!W)return;SHF.work=null;W.leave&&W.leave();FT.pitch=-.25;shiftDirty();}
const working=()=>SHF.work&&started&&!paused&&!boardOpen&&!phoneOpen&&P.foot;
addEventListener('mousemove',e=>{if(!working())return;e.stopImmediatePropagation();const W=SHF.work,k=.00092*(W.speed||1),u0=W.cu,w0=W.cw;W.cu=clamp(W.cu+e.movementX*k,...W.u);W.cw=clamp(W.cw-e.movementY*k,...W.w);W.mu+=W.cu-u0;W.mw+=W.cw-w0;SHF.dirty=true;},true);
addEventListener('mousedown',e=>{if(!working()||e.button||e.target!==canvas)return;if(!locked)tryLock();e.stopImmediatePropagation();const W=SHF.work;W.held=true;W.down&&W.down(W);SHF.dirty=true;},true);
const letGo=e=>{const W=SHF.work;if(!W||e.button||!W.held)return;W.held=false;W.up&&W.up(W);SHF.dirty=true;};
addEventListener('mouseup',letGo,true);addEventListener('blur',letGo);

/* for anything handled at a bench, indoors: a warm light from above whatever the hour outside, and a shine on what's wet and red.
   {map: a picture, gl: how shiny}. The geometry needs colours, and uv if there's a map */
const warmMat=o=>new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,defines:o.map?{PIC:1}:{},uniforms:{map:{value:o.map||null},uGl:{value:o.gl===undefined?.5:o.gl},uN:FX.night},
  vertexShader:'varying vec3 vN,vC,vW;varying vec2 vU;void main(){vU=uv;vC=color;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D map;uniform float uGl,uN;varying vec3 vN,vC,vW;varying vec2 vU;void main(){vec3 c=vC;
   #ifdef PIC
   vec4 t=texture2D(map,vU);if(t.a<.5)discard;c*=t.rgb;
   #endif
   vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(.35,1.,.25)),l2=normalize(vec3(-.6,.7,-.45));
   float d=.50+.42*max(0.,dot(n,l))+.16*max(0.,dot(n,l2));float wet=smoothstep(.12,.42,c.r-c.b)*uGl;
   float s=pow(max(0.,dot(n,normalize(l+v))),42.)*.55+pow(max(0.,dot(n,normalize(l2+v))),24.)*.22;vec3 o=(c*vec3(1.05,.99,.90)*d+vec3(1.,.93,.8)*s*wet)*mix(1.,.92,uN);o=mix(o,1.-exp(-o*1.5),smoothstep(.45,1.,max(o.r,max(o.g,o.b))));gl_FragColor=vec4(o,1.);}`});
let _hMat=null;const handMat=()=>_hMat||(_hMat=warmMat({gl:0}));
/* your own two hands, bare, for close work. fpHands is made the first time you need it */
let fpHands=null;const floury=()=>!(SHF.work&&SHF.work.own)&&(!SHF.on||SHF.on.job.flour!==false);const _hm=new THREE.Matrix4(),_h0=new THREE.Vector3(),_h1=new THREE.Vector3(),_h2=new THREE.Vector3(),_hF=new THREE.Vector3(),_hU=new THREE.Vector3(),_hP=new THREE.Vector3(),_h3=new THREE.Vector3(),_h4=new THREE.Vector3(),_h5=new THREE.Vector3();
function makeFpHands(){fpHands=[0,1].map(i=>{const s=i?1:-1,p=new Tint([C_SKIN,C_SKIN.clone().multiplyScalar(.93)]);pkHand(p,s,0,0,0,BUILDS[LOOK[0]].hand*1.04,0,1,true);p.geo(new THREE.SphereGeometry(1,14,10),C=>C.copy(C_SKIN),new THREE.Matrix4().makeScale(.0200,.040,.0285).setPosition(0,.004,0));      /* the wrist, solid */
    /* a dusting of flour on the fingers */
    const g=p.build(),C_=g.attributes.color,Q=g.attributes.position;for(let q=0;q<C_.count;q++){const y=Q.getY(q),n=floury()?.30*smooth(-.055,-.15,y)+.10*Math.max(0,vnoise(Q.getX(q)*170+4,Q.getZ(q)*170+y*90)-.4):0;C_.setXYZ(q,lerp(C_.getX(q),.95,n),lerp(C_.getY(q),.92,n),lerp(C_.getZ(q),.87,n));}
    const m=new THREE.Mesh(g,handMat());m.frustumCulled=false;m.visible=false;scene.add(m);return m;});fpHands.build=LOOK[0];fpHands.fl=floury();}
/* ---- a hand with something in it. Fingers go round a handle of radius r that runs along y, thumb end up; the palm's on the +z side and the forearm
   leaves at an angle phi: 0 is square to the handle, as with a hammer, 60 degrees is nearly in line with it, as with a screwdriver.
   'pinch' is thumb and finger on something small at 0,0,0, with the arm going off along +z. The right hand; the left is this one mirrored ---- */
const _gripG={};
/* gl: whose gloves, for somebody else's hand; without it it's your own bare one */
function gripGeo(kind,r,phi,gl){const GV=gl===undefined||GLOVES[gl].bare?null:GLOVES[gl],id=[LOOK[0],kind,Math.round(r*500),Math.round(phi*5),GV?gl:'-'].join();if(_gripG[id])return _gripG[id];const p=new GB(),S=(GV?GV.a:C_SKIN).clone(),CU=GV?(GV.b||GV.a).clone():S,D=S.clone().multiplyScalar(.90),N=GV?S:S.clone().lerp(new THREE.Color(1,.86,.80),.45),k=BUILDS[LOOK[0]].hand*1.0,ball=(c,rx,ry,rz,col)=>p.geo(new THREE.SphereGeometry(1,14,10),col||S,new THREE.Matrix4().makeScale(rx,ry===undefined?rx:ry,rz===undefined?rx:rz).setPosition(...c)),
    run=(L,a,b)=>{const n=L.length-1;for(let i=0;i<n;i++){const u=lerp(a,b,i/n),v=lerp(a,b,(i+1)/n);p.tube(L[i],L[i+1],u,v,12,S);ball(L[i+1],v*1.01);}ball(L[0],a*1.03);};
  if(kind==='pinch'){const f=.0082*k;
    /* the first finger comes down to meet the thumb; the other three are tucked in beside it, each a bit further round, so it can only be one hand */
    run([[.008,.021,.066],[.0085,.0265,.040],[.0045,.0165,.016],[.001,.006,.002]],f*1.12,f*.84);ball([.0005,.0085,-.0012],f*.60,f*.72,f*.28,N);
    [[.0245,.99,.0205],[.0395,.95,.0175],[.0530,.80,.0125]].forEach(([x,q,y],j)=>{const z=.067+.004*j;run([[x,y,z],[x-.0015,y+.0035,z-.031*q],[x-.004,y-.018,z-.041*q],[x-.005,y-.029,z-.022*q]],f*1.10*q,f*.88*q);});
    /* the thumb: short, from under the first knuckle, with the web of skin that joins them */
    run([[.012,-.002,.071],[-.0005,-.0105,.047],[-.0025,-.0115,.022],[0,-.0060,.003]],f*1.28,f*.92);ball([-.0002,-.0088,.0005],f*.62,f*.28,f*.66,N);
    ball([.009,.0085,.066],.0125*k,.0145*k,.0185*k);ball([.031,.0095,.090],.0315*k,.0158*k,.034*k);ball([.017,.0035,.084],.0180*k,.0150*k,.0245*k);
    ball([.0295,.0085,.098],.0285*k,.0178*k,.036*k);p.tube([.0285,.0080,.104],[.0265,.0062,.138],.0168*k,(GV?.034:.0242)*k,18,CU);p.tube([.0265,.0062,.138],[.024,.004,.178],(GV?.034:.0242)*k,(GV?.041:.0270)*k,18,CU);return _gripG[id]=p.build();}
  const f=.0090*k,R=r+f*.92,pz=r+.0165*k,a1=Math.min(4.55,.55+.098*k/R),pt=(a,d,y)=>[Math.sin(a)*d,y,Math.cos(a)*d];
  /* four fingers: out of the knuckles, round the front and back in under the thumb */
  [[.0315,.98],[.0110,1.05],[-.0100,1.0],[-.0295,.86]].forEach(([y,q],j)=>{const L=[[.027*k,y*k,pz+.002]];for(let i=0;i<=5;i++){const a=lerp(.62*Math.PI*.62,a1*(.90+.10*q),i/5);L.push(pt(a,R*(i===0?1.10:1),(y-.0035*i/5)*k));}run(L,f*1.10*q,f*.84*q);const e=pt(a1*(.90+.10*q),R+f*.55,(y-.0035)*k);ball(e,f*.55,f*.55,f*.55,N);ball([.0275*k,y*k,pz+.005],f*1.10*q,f*1.08*q,f*1.35*q,S);});
  /* thumb: along the handle if the arm's behind it, over the fingers if it isn't */
  const t=clamp(phi/1.0,0,1);run([[-.016*k,.012*k,pz+.004],[-(R*.80+.010),lerp(.042,.040,t)*k,pz*.62],pt(-lerp(2.05,1.55,t),R+f*.35,lerp(.0475,.066,t)*k),pt(-lerp(2.95,1.75,t),R+f*lerp(.9,.1,t),lerp(.047,.090,t)*k)],f*1.50,f*1.02);
  /* the palm, the ball of the thumb, the heel, and the wrist */
  const dy=-Math.sin(phi),dz=Math.cos(phi),c=[.004*k,-.002*k,pz+.007],w=u=>[c[0],c[1]+dy*u,c[2]+dz*u];ball([.006*k,.001,pz+.004],.031*k,.041*k,.0155*k);ball([-.013*k,.010*k,pz+.006],.018*k,.028*k,.0165*k);ball(w(.030),.0285*k,.0290*k,.0255*k);p.tube(w(.016),w(.062),.0275*k,.0262*k,18,S);p.tube(w(.062),w(.135),(GV?.034:.0262)*k,(GV?.040:.0275)*k,18,CU);return _gripG[id]=p.build();}
let gripM=null;const _gX=new THREE.Vector3(),_gY=new THREE.Vector3(),_gZ=new THREE.Vector3(),_gD=new THREE.Vector3(),_gP=new THREE.Vector3();
/* q: {p where [u, height, w], ax which way the thumb end points, r, k 'pinch' or nothing, roll: turned about the handle, hi: how far off square the arm may be} */
function poseGrip(W,c,i,q,e){const s=i?1:-1;if(!gripM)gripM=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),handMat());m.frustumCulled=false;m.visible=false;scene.add(m);return m;});const m=gripM[i];_gP.set(...W.at(...q.p));const pin=q.k==='pinch';if(!pin)_gY.set(...W.at(q.p[0]+q.ax[0],q.p[1]+q.ax[1],q.p[2]+q.ax[2])).sub(_gP).normalize();
  _h0.set(...W.at(e[0]+s*.27,e[1]-.40,e[2]-.10));{const d=_h0.distanceTo(_gP),r=W.reach||.58;if(d>r)_h0.lerp(_gP,(d-r)/d*.92);}_gD.subVectors(_h0,_gP);_hP.set(s*.8,-.55,.3);let phi=0;
  /* twice: the arm goes where the hand wants it, then the hand lies in line with the arm */
  for(let n=0;n<3;n++){_gD.normalize();if(pin){_gZ.copy(_gD);_gX.crossVectors(_sUp,_gZ).normalize();_gY.crossVectors(_gZ,_gX);phi=0;}
    else{const a=_gD.dot(_gY);phi=clamp(Math.asin(clamp(-a,-1,1)),-.35,q.hi===undefined?.55:q.hi);_gZ.copy(_gD).addScaledVector(_gY,-a).normalize();if(q.roll)_gZ.applyAxisAngle(_gY,q.roll);_gX.crossVectors(_gY,_gZ);}
    if(pin)_h1.copy(_gP).addScaledVector(_gZ,.170).addScaledVector(_gX,s*.024);else{phi=Math.round(phi*5)/5;_h1.copy(_gP).addScaledVector(_gZ,(q.r||.014)+.0235+Math.cos(phi)*.118).addScaledVector(_gY,-Math.sin(phi)*.118);}
    c.sho[i].copy(_h0).applyMatrix4(_hm);c.wr[i].copy(_h1).applyMatrix4(_hm);benchElbow(W,c,i,armK(c.sho[i],c.wr[i]));_gD.copy(c.j).applyMatrix4(c.g.matrixWorld).sub(_gP);}
  m.geometry=gripGeo(pin?'pinch':'fist',q.r||.014,phi);_cX.copy(_gX).multiplyScalar(s);_cm.makeBasis(_gX,_gY,_gZ);m.quaternion.setFromRotationMatrix(_cm);m.scale.set(s,1,1);m.position.copy(_gP);m.visible=true;c.mitt[i].visible=false;courierArm(c,i,c.j);for(const l of[c.ua[i],c.fa[i]]){l.material=handMat();const f=W.arm||.80;l.scale.x*=f;l.scale.z*=f;}}
/* rg, lg: a grip for that hand (poseGrip) instead of the open one */
/* how much longer than life the arm has to be to get there */
const armK=(a,b)=>Math.max(1.12,a.distanceTo(b)/(ARM[0]+ARM[1])*1.03);
/* an elbow over the worktop rests above it, not through it: the lower it would be, the more it's held up and out */
const _hE=new THREE.Vector3(),_hB=new THREE.Vector3();
function benchElbow(W,c,i,ak){const s=i?1:-1;_hP.set(s*.8,-.55,.3);const el=bend(c.sho[i],c.wr[i],ARM[0]*ak,ARM[1]*ak,_hP,c.j);if(!W.y)return el;_hE.copy(el).applyMatrix4(c.g.matrixWorld);_hB.set(...W.at(0,0,0));const over=(_hE.x-_hB.x)*-Math.sin(W.sh.g.rotation.y+W.yaw)+(_hE.z-_hB.z)*-Math.cos(W.sh.g.rotation.y+W.yaw),k=smooth(.09,-.05,_hE.y-_hB.y)*smooth(-.12,-.02,over);if(k<=0)return el;_hP.set(s*lerp(.8,.95,k),lerp(-.55,.55,k),lerp(.3,.10,k));return bend(c.sho[i],c.wr[i],ARM[0]*ak,ARM[1]*ak,_hP,c.j);}
const HANDS={l:[0,0,0],r:[0,0,0],lt:0,rt:0,rg:null,lg:null};
/* put the forearms and hands where the bench wants them; called once the camera's in place */
function poseHands(W){const c=MYSELF&&MYSELF.walk;if(!c)return;if(!fpHands||fpHands.build!==LOOK[0]||fpHands.fl!==floury()){if(fpHands)for(const m of fpHands){scene.remove(m);m.geometry.dispose();}makeFpHands();}
  HANDS.lt=HANDS.rt=.55;HANDS.l=[-.24,.04,.16];HANDS.r=[W.cu,.045,W.cw];HANDS.rg=HANDS.lg=null;W.hands&&W.hands(HANDS);c.g.updateMatrixWorld();_hm.copy(c.g.matrixWorld).invert();
  for(const i of[0,1]){const gq=i?HANDS.rg:HANDS.lg;if(gripM)gripM[i].visible=false;if(gq){fpHands[i].visible=false;poseGrip(W,c,i,gq,W.eye);continue;}const s=i?1:-1,H=i?HANDS.r:HANDS.l,tilt=i?HANDS.rt:HANDS.lt,e=W.eye,ct=Math.cos(tilt),st=Math.sin(tilt);
    _h0.set(...W.at(e[0]+s*.27,e[1]-.40,e[2]-.10));_h1.set(...W.at(...H));{const d=_h0.distanceTo(_h1);const r=W.reach||.58;if(d>r)_h0.lerp(_h1,(d-r)/d*.92);}   /* leaning in for the far things */
    /* the hand points from the shoulder to what it's doing, tipped down by `tilt` */
    _hF.subVectors(_h1,_h0);_hF.y=0;_hF.normalize();_h2.copy(_hF).multiplyScalar(ct);_h2.y-=st;_hU.copy(_hF).multiplyScalar(st);_hU.y+=ct;
    /* fingertips on the spot: the wrist is a hand's length back. The hand then turns most of the way into line with the forearm behind it, as a wrist does */
    {const tip=_h3.copy(_h1);_hP.set(s*.8,-.55,.3);for(let k=0;k<2;k++){_h4.copy(tip).addScaledVector(_h2,-.125).applyMatrix4(_hm);c.sho[i].copy(_h0).applyMatrix4(_hm);const ak=armK(c.sho[i],_h4),el=(c.wr[i].copy(_h4),benchElbow(W,c,i,ak));_h5.copy(el).applyMatrix4(c.g.matrixWorld);_h4.copy(tip).addScaledVector(_h2,-.125).sub(_h5).normalize();const an=_h4.angleTo(_h2);if(an>.30)_h2.lerp(_h4,clamp((an-.30)/an,0,1)*(k?1:.8)).normalize();}
     _hU.addScaledVector(_h2,-_hU.dot(_h2)).normalize();}
    _h1.addScaledVector(_h2,-.135);const m=fpHands[i];_cX.copy(_hU).multiplyScalar(s);_cY.copy(_h2).negate();_cZ.crossVectors(_cX,_cY);_cm.makeBasis(_cX,_cY,_cZ);m.quaternion.setFromRotationMatrix(_cm);m.position.copy(_h1);m.visible=true;
    _h1.addScaledVector(_h2,.010);c.sho[i].copy(_h0).applyMatrix4(_hm);c.wr[i].copy(_h1).applyMatrix4(_hm);c.mitt[i].visible=false;courierArm(c,i,benchElbow(W,c,i,armK(c.sho[i],c.wr[i])));for(const m of[c.ua[i],c.fa[i]]){m.material=handMat();const f=W.arm||.80;m.scale.x*=f;m.scale.z*=f;}}}

/* ---- every frame. First, straight after the parcels, so what you're holding is in your arms ---- */
function updateShift(dt,live){
  const S=SHF.on;
  if(S&&live){S.t+=dt;MSG.idle=Math.min(MSG.idle,0);shiftSync(S);shiftRules(S,dt);}
  for(const m of COOP.mates.values())m.walk.grab=null;/* before the jobs: one of them may put something in a mate's hand */
  for(const j of JOBS_)if(j.near()){j.close=true;j.tick(dt,live);}else if(j.close){j.close=false;j.far&&j.far();}
  /* arms round whatever's being carried */
  const hold=(w,h)=>{const c=CARRY[h.k];if(c){w.carry=c.w;w.carryY=c.y;}};
  if(MYSELF&&SHF.hand)hold(MYSELF.walk,SHF.hand);
  for(const m of COOP.mates.values()){const s=m.s.shf;if(!s||!m.s.foot)continue;if(s.hand)hold(m.walk,s.hand);
    if(s.hands&&s.job.close&&s.job.mateHands)m.walk.grab=s.job.mateHands(m,s);}
}
/* what the others have done, and whose clock's right */
function shiftSync(S){const j=S.job;
  for(const m of shiftMates(j)){const s=m.s,t=s.t+Math.min(1,performance.now()/1000-s.stamp);
    if(s.key!==S.key){   /* you both clocked on at once: whoever's been on longer has the shift, the other joins it */
      if(t>S.t+.4||Math.abs(t-S.t)<=.4&&s.key<S.key){Object.assign(S,{key:s.key,tk:[],born:s.born.slice(),res:new Map(),mine:new Map(),t,slot:s.slot?0:1});j.start&&j.start(true);shiftDirty();}
      continue;}
    if(s.slot===S.slot&&(m.st.t0<COOP.t0||m.st.t0===COOP.t0&&m.name<COOP.name)){S.slot++;shiftDirty();}
    if(t>S.t+.25)S.t=t;
    s.born.forEach((b,i)=>{if(S.born[i]===undefined||b<S.born[i])S.born[i]=b;});
    for(const[i,r]of s.res)if(!S.res.has(i)){S.res.set(i,{...r,by:m.name,at:S.t});j.mateDid&&j.mateDid(shiftTicket(S,i),r,m.name);}}
  if(!iLead())return;
  /* the next ticket: when it's due, or a little sooner if there's nothing to do */
  const n=S.born.length,last=n?S.born[n-1]:0;
  if(S.t<j.len-40&&(j.due?j.due(n):n?S.t-last>j.gap(n,1+myCrew().length)||S.t-last>10&&!openTickets().length&&[...S.res.values()].every(r=>S.t-r.at>4):S.t>1.5)){S.born.push(Math.floor(S.t*10)/10);shiftDirty();}
  for(const T of openTickets())if(S.t-S.born[T.i]>T.wait&&!(j.hold&&j.hold(T))){const r=j.quit(T);shiftDone(T.i,r.q,r.pay,0,true);}
}
function shiftRules(S,dt){const j=S.job,c=j.at(),d=Math.hypot(bodyX()-c.x,bodyZ()-c.z);
  /* each ticket's told about once, whoever let it in */
  S.told=S.told||0;while(S.told<S.born.length&&S.born[S.told]<=S.t){j.fresh&&S.born[S.told]>S.t-3&&j.fresh(shiftTicket(S,S.told));S.told++;}
  if(j.home())S.warn=0;
  else{const far=d>260;if(!S.warn&&!far)toast(j.who,'"Oi! Shift\'s not over."');S.warn+=dt;if(far||S.warn>22){clockOff('left');return;}}
  if(S.t>j.len&&(!openTickets().length||S.t>j.len+j.more))clockOff('done');}
/* then, once the camera's been placed: the view from the bench */
function shiftEye(dt){for(const j of JOBS_)if(j.close&&j.late)j.late(dt);const W=SHF.work;if(!!W!==SHF.low){SHF.low=!!W;$('prompt').classList.toggle('low',SHF.low);}if(fpHands&&!W&&(fpHands[0].visible||fpHands[1].visible||gripM&&(gripM[0].visible||gripM[1].visible))){if(gripM)for(const m of gripM)m.visible=false;for(const m of fpHands)m.visible=false;for(const m of[...MYSELF.walk.ua,...MYSELF.walk.fa])m.material=courierMat;}
  for(const m of COOP.mates.values())shiftApron(m.walk,!!(m.s.shf&&m.s.foot&&m.s.shf.job.apron!==false||m.s.foot&&m.s.raw&&m.s.raw.OF===1),m.s.shf?m.s.shf.job.bib:'blue');if(MYSELF)shiftApron(MYSELF.walk,P.foot&&(!!SHF.on&&SHF.on.job.apron!==false||!!W&&!!W.own),SHF.on?SHF.on.job.bib:'blue');
  if(!W)return;
  if(!P.foot||!SHF.on&&!W.own||(W.sh.open?!!P.inside:P.inside!==(W.sh.in||W.sh))||CINE.sit||W.t>.35&&!paused&&!boardOpen&&!phoneOpen&&['w','a','s','d',' ','arrowup','arrowdown','arrowleft','arrowright'].some(k=>keys[k])){leaveWork();return;}
  W.t+=dt;const k=smooth(0,.38,W.t);{const f=W.at(0,0,-(W.back||.38));FT.x=f[0];FT.z=f[2];}FT.hop=0;FT.y=W.sh.y;FT.yaw=W.sh.g.rotation.y+W.yaw;
  const e=W.at(W.eye[0]+W.cu*.10,W.eye[1],W.eye[2]),l=W.at(W.look[0]+W.cu*.10,W.look[1],W.look[2]+(W.cw-W.look[2])*.10),dx=l[0]-e[0],dy=l[1]-e[1],dz=l[2]-e[2];
  rig.position.set(lerp(rig.position.x,e[0],k),lerp(rig.position.y,e[1],k),lerp(rig.position.z,e[2],k));
  const y1=Math.atan2(-dx,-dz),p1=Math.atan2(dy,Math.hypot(dx,dz));rig.rotation.y=W.y0+Math.atan2(Math.sin(y1-W.y0),Math.cos(y1-W.y0))*k;head.rotation.set(lerp(W.p0,p1,k),0,0);FT.pitch=p1;
  camera.fov=lerp(72,W.fov||52,k)*(innerWidth<innerHeight?1.35:1);camera.updateProjectionMatrix();rig.updateMatrixWorld();
  if(dt>0){W.drag&&W.drag(dt,W.mu,W.mw);W.mu=W.mw=0;}
  if(SHF.work)poseHands(W);}
/* a bib apron over whatever you're wearing, and the delivery bag on its hook */
const _apr={};
/* kind: a job's `bib`. 'blue' is the garages', with a spanner on it; without one it's the pizzerias' red */
function shiftApron(c,on,kind){kind=kind||'';if(!on){if(c.apron&&c.apron.visible){c.apron.visible=false;if(c.bag)c.bag.visible=!packOf(c.kit.look).none;}return;}if(c.bag)c.bag.visible=false;const f=c.kit.look[0];
  if(!c.apron||c.apron.userData.f!==f+kind+cbFig(c.kit.look)){if(c.apron)c.torso.remove(c.apron);let g=_apr[f+kind+cbFig(c.kit.look)];if(!g){const p=new Tint(),T=BUILDS[f].T,A=new THREE.Color(kind?0x2c4f7c:0x8f2f24),B=new THREE.Color(0xf0e6d0),on=(x,y,o)=>pkOn(T,x,y,o);
      pkPatch(p,(u,v)=>on(u*lerp(.150,.085,smooth(.42,.80,v)),lerp(-.045,.345,v),.016),10,10,A);pkPatch(p,(u,v)=>{const y=lerp(-.36,-.045,v);return[u*lerp(.185,.150,v),y,-lerp(.178,.150,v)*Math.sqrt(1-.30*u*u)];},10,4,A);
      pkPatch(p,(u,v)=>on(u*.085,lerp(.333,.346,v),.0175),6,1,B);if(kind){const M=new THREE.Color(0xb8c0c8),bar=(a,b,w)=>pkPatch(p,(u,v)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;return on(lerp(a[0],b[0],v)-u*w*nx,lerp(a[1],b[1],v)-u*w*ny,.0190);},1,4,M);bar([-.020,.196],[.016,.238],.0052);bar([.010,.236],[.013,.254],.0045);bar([.016,.231],[.034,.236],.0045);bar([-.032,.189],[-.017,.200],.0085);
        /* a pocket across the front, and its hem */const E=new THREE.Color(0x24426a);pkPatch(p,(u,v)=>on(u*.105,lerp(.020,.125,v),.0185),8,3,E);pkPatch(p,(u,v)=>on(u*.106,lerp(.118,.127,v),.0205),8,1,B);}else{pkPatch(p,(u,v)=>on(u*.040*(.08+.92*v),lerp(.185,.258,v),.0185),4,4,new THREE.Color(0xe8b04a));pkPatch(p,(u,v)=>on(u*.042,lerp(.252,.270,v),.0195),4,1,new THREE.Color(0xb87a34));for(const[x,y]of[[-.014,.243],[.016,.238],[.0,.218]])pkPatch(p,(u,v)=>on(x+u*.0055,y+(v-.5)*.011,.0205),1,1,A);}
      for(const s of[-1,1])pkPatch(p,(u,v)=>on(s*lerp(.078,.060,v)+u*.009,lerp(.338,.432,v),.0165),1,6,A);g=_apr[f+kind+cbFig(c.kit.look)]=cbWear(p.build(),f,c.kit.look);}
    c.apron=new THREE.Mesh(g,courierMat);c.apron.frustumCulled=false;c.apron.userData.f=f+kind+cbFig(c.kit.look);c.torso.add(c.apron);}
  c.apron.visible=true;}

/* ---- E, and the line at the bottom ---- */
function shiftPrompt(pr,live){if(live)for(const j of JOBS_)if(j.close){const q=j.prompt(pr);if(q!==undefined)return q;}return pr;}
function shiftUse(){for(const j of JOBS_)if(j.close&&j.use())return true;return false;}

/* what comes before anything else E might do: from the job you're on, or if you're on none, any that's close by */
const shiftTop=live=>{const S=SHF.on;if(!live||CINE.sit||P.job&&P.job.at==='hand')return null;if(S)return S.job.top?S.job.top():null;for(const j of JOBS_)if(j.close&&j.top){const t=j.top();if(t)return t;}return null;};
const shiftOver=(pr,live)=>{const t=shiftTop(live);return t?t[0]:pr;};
function shiftOverUse(){const t=shiftTop(true);if(!t)return false;t[1]();return true;}

/* ---- co-op ---- */
function shiftState(s){const S=SHF.on;if(!S){s.PZ=SHF.sent?0:null;return;}   /* 0: I was, but I'm not now. null would only mean there's nothing new */
  /* left out altogether when there's nothing new: whoever's listening keeps what they had */
  const now=performance.now(),ago=now-SHF.sent;if(ago<(SHF.dirty?90:480))return;SHF.sent=now;SHF.dirty=false;const W=SHF.work,h=SHF.hand;
  s.PZ=[S.job.n,S.key,S.slot,Math.round(S.t*10),S.born.map(b=>c2(b*10)).join(''),[...S.mine].map(([i,r])=>c1(i)+c1(r.q*.9)+c1(r.pay)+c1(r.lost?90:r.tip)).join(''),h?h.k+':'+h.d:0,W?W.id+c1((W.cu+1)*45)+c1((W.cw+.5)*45)+(W.held?1:0):0,S.job.out?S.job.out()||0:0];}
function shiftHeard(st,a,P0){st.shf=a===undefined?P0.shf||null:null;if(!Array.isArray(a)||!JOBS_[a[0]]||!/^[a-z0-9]{3,8}$/.test(a[1]))return;
  const str=(v,n)=>typeof v==='string'?v.slice(0,n):'',s=st.shf={job:JOBS_[a[0]],key:a[1],slot:Math.round(num(a[2],0,9,0)),t:num(a[3],0,2e4,0)/10,stamp:performance.now()/1000,born:[],res:new Map(),hand:null,hands:null},b=str(a[4],80),r=str(a[5],200),h=str(a[6],24).split(':'),w=str(a[7],4);
  for(let i=0;i+1<b.length;i+=2)s.born.push(d2(b,i)/10);
  for(let i=0;i+3<r.length;i+=4){const tip=d1(r,i+3);s.res.set(d1(r,i),{q:d1(r,i+1)/.9,pay:d1(r,i+2),tip:tip===90?0:tip,lost:tip===90});}
  if(CARRY[h[0]])s.hand={k:h[0],d:h[1]||''};
  if(w.length===4)s.hands={id:w[0],u:d1(w,1)/45-1,w:d1(w,2)/45-.5,held:w[3]==='1'};
  if(s.job.heard)s.job.heard(s,str(a[8],420));}
/* parcels a job hands out go through the ordinary co-op slot, as [key,'S',job, ...the job's own numbers] */
const shiftJobOut=j=>{if(!j.key)j.key=Math.random().toString(36).slice(2,10);const J=shiftJob(j.shift);return[j.key,'S',J.n,...J.jobOut(j)];};
function shiftJobIn(a){if(!Array.isArray(a)||a[1]!=='S')return null;const J=JOBS_[a[2]],j=J&&J.jobIn?J.jobIn(a.slice(3)):null;if(!j)return null;j.key=String(a[0]).slice(0,24);j.shift=J.id;return j;}

/* ---- best takings, kept here and swapped with your mates along with the other high scores ---- */
function shiftBests(a){return Object.keys(SHF.best).length?[...(a||Object.keys(GAMES).map(()=>0)),{J:SHF.best}]:a;}
function shiftHeardBest(n,a){const q=a.find(v=>v&&typeof v==='object'&&v.J&&typeof v.J==='object');if(!q)return;const m=SHF.rival[n]||(Object.keys(SHF.rival).length<12?SHF.rival[n]={}:null);if(!m)return;let ch=false;
  for(const j of JOBS_){const v=Math.floor(num(q.J[j.id],0,99999,0)),was=m[j.id]||0,me=SHF.best[j.id]||0;if(v<=was)continue;m[j.id]=v;ch=true;if(was&&me&&v>me&&was<=me)note(j.who,n+' has beaten your best shift: £'+v);j.board&&j.board();}
  if(ch)saveShifts();}
function shiftBoard(id){const L=[];if(SHF.best[id])L.push([COOP.name||'You',SHF.best[id],true]);for(const n in SHF.rival)if(n!==COOP.name&&SHF.rival[n][id])L.push([n,SHF.rival[n][id],false]);return L.sort((a,b)=>b[1]-a[1]);}

/* ---- the Jobs app: who wants a hand today ---- */
function shiftsPhone(){const L=JOBS_.filter(j=>!visaBars(j.at().x,j.at().z));return L.length?C('SHIFTS GOING TODAY',L.map(j=>{const on=SHF.on&&SHF.on.job===j,m=shiftMates(j)[0],w=j.way();
  return`<div class="row"><b>${j.name}</b></div><div class="dim">${j.what}</div><div class="row"><span class="dim">${on?'You\'re on now':m?m.name+' is on now. Go and join in':(landOf(w.x,w.z)===landOf(bodyX(),bodyZ())?(routeDist(w)/1000).toFixed(1)+' km · ':'')+Math.round(j.len/60)+' minutes · '+j.pay}${SHF.best[j.id]?' · best £'+SHF.best[j.id]:''}</span></div>${on?'':`<button class="tog wide" data-shift="${j.id}" style="margin:6px 0 10px">${MSG.way&&MSG.way===w?'On your GPS':'Take me there'}</button>`}`;}).join('')):'';}
$('phone').addEventListener('click',e=>{const b=e.target.closest('[data-shift]'),j=b&&shiftJob(b.dataset.shift);if(!j)return;if(P.job){toast('Deliver your parcel first');return;}setWay(j.way());phoneT=0;});
