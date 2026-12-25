/* ---------- heads that turn ----------
   Wherever you look, your mate sees your head go there: on the bike, a horse, a sled, a ride or a chair, and up and down on foot.
   Everything you can sit on turns the camera the same way: rig is where your body faces, head is where you look from there. So one place
   can read it for all of them, and one place can turn a mate's head, after everything else has put it somewhere.
     HEADS.me   [round, up] in hundredths of a radian, sent as LK, and left out when you're looking straight ahead
     headsTick  the last thing before the picture's drawn */
const HEADS={me:null};
{const f=myState;myState=function(){const s=f();s.LK=HEADS.me;
  /* the whole message stays under a thousand: on a very busy street the farthest-listed cars are left out */
  if(s.k){const no=(k,v)=>v===null?undefined:v;let n=JSON.stringify(s,no).length;while(n>970&&s.k.length>8){const c=s.k.splice(-6);n-=JSON.stringify(c).length-1;}}return s;};}
const headWrap=a=>{a%=6.28319;return a>3.14159?a-6.28319:a<-3.14159?a+6.28319:a;};
function headsTick(dt){
  headsLook(dt);camTick(dt);}   /* camera.js: after your own look has been read */
function headsLook(dt){
  {const s=CINE.sit,far=CINE.zk>.3;let y=headWrap(head.rotation.y+(s&&P.foot?rig.rotation.y-s.yaw:0)),x=head.rotation.x;if(!P.foot)x+=.03;if(far||CLUB.dance){y=x=0;}
    y=Math.round(clamp(y,-2.6,2.6)*100);x=Math.round(clamp(x,-1.2,1.1)*100);HEADS.me=Math.abs(y)<4&&Math.abs(x)<4?null:[y,x];}
  const k=1-Math.exp(-dt*11);
  for(const m of COOP.mates.values()){const s=m.s,c=s.foot?m.walk:m.seat;if(!c.head||!c.g.visible)continue;const L=Array.isArray(s.raw&&s.raw.LK)?s.raw.LK:[0,0],ty=num(L[0],-260,260,0)/100,tx=num(L[1],-120,110,0)/100;
    m.hy=(m.hy||0)+(ty-(m.hy||0))*k;m.hx=(m.hx||0)+(tx-(m.hx||0))*k;if(s.dance)continue;
    /* a neck goes so far: beyond that the shoulders would have to come too */const y=1.35*Math.tanh(m.hy/1.35),x=clamp(m.hx,-.85,.7),r=c.head.rotation;
    r.y=y+(s.foot?0:r.y*.35);r.x=x*(1-.25*Math.abs(y))+(s.lie?-.12:0);r.z=-y*.06;neckBend(c);}}
/* the neck: its top goes with the head and its foot stays in the collar. The head's one solid piece, so without this a mate looking
   down at their work had a neck standing out behind them. Only the neck's own points are moved, and only when something's changed */
const _nkQ=new THREE.Quaternion(),_nkA=new THREE.Quaternion(),_nkV=new THREE.Vector3();
function neckBend(c){_nkQ.copy(c.head.quaternion).conjugate().multiply(c.torso.quaternion);
  for(const G of[c.face,c.helmet]){if(!G.visible)continue;for(const m of G.children){const g=m.geometry,N=g&&g.neck;if(!N||!m.visible)continue;const P=g.attributes.position,M=g.attributes.normal,a=N[0],n=N[1]-a;
      if(!g.nk0)g.nk0={p:P.array.slice(a*3,N[1]*3),n:M.array.slice(a*3,N[1]*3),q:new THREE.Quaternion()};const O=g.nk0;if(M.itemSize!==3||P.itemSize!==3||Math.abs(O.q.dot(_nkQ))>.999995)continue;O.q.copy(_nkQ);let y0=9;
      for(let i=0;i<n;i++){const k=i*3,y=O.p[k+1];if(y!==y0){y0=y;_nkA.set(0,0,0,1).slerp(_nkQ,smooth(-.055,-.165,y));}
        _nkV.set(O.p[k],y,O.p[k+2]).applyQuaternion(_nkA);const j=(a+i)*3;P.array[j]=_nkV.x;P.array[j+1]=_nkV.y;P.array[j+2]=_nkV.z;_nkV.set(O.n[k],O.n[k+1],O.n[k+2]).applyQuaternion(_nkA);M.array[j]=_nkV.x;M.array[j+1]=_nkV.y;M.array[j+2]=_nkV.z;}
      for(const A of[P,M]){A.updateRange.offset=a*3;A.updateRange.count=n*3;A.needsUpdate=true;}}}}
