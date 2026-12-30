/* ---------- Aldbury's houses ----------
   Highland sandstone: terraces with bays, crow-stepped gables, turrets with candle-snuffer roofs and tall rows of chimney pots, stone villas further out,
   the sixties in stained concrete between them, and the hotels along Fen Walk. The stone, the windows and the slates are painted by the façade shader (blocks.js, styles 14 to 16).
     MAKE.vic, MAKE.villa, MAKE.riverhotel, MAKE.brutal    as in blocks.js: local axes, +z the front, y 0 the ground floor. far: only what shows against the sky
     aldHotels()    puts the hotels on their plots (from aldSites in aldcity.js)
   ALH holds the parts they're put together from. P is a front seen from above: points from left to right, the outside in front. */
const ALH=(()=>{
  const C=h=>new THREE.Color(h),q8=v=>Math.round(v*8191)/8192,fr=v=>v-Math.floor(v);
  const STONE=[0xb97f62,0xb27258,0xc6976c,0xcfa67c,0xc2a88a,0xa99a88,0xbd8a68,0xc79c78,0xad8570,0xb8a591].map(C),SLATE=[0x4b5260,0x525866,0x474c57,0x565a64,0x504f5c].map(C),CONC=[0x9b958a,0x8d877c,0xa59d8e,0x938a80].map(C);
  const TRIM=c=>c.clone().lerp(C(0xd6c4a4),.42),DARK=c=>c.clone().multiplyScalar(.52),LEAD=0x6b7078,IRON=0x24272b;
  /* a stretch of wall from a to b, y0 to y1, facing the front when it runs from left to right. o: v0 where its own measure of height starts, W and B if the shader's to think it bigger */
  const wall=(b,x0,z0,x1,z1,y0,y1,c,st,sd,o)=>{const L=Math.hypot(x1-x0,z1-z0),v=o&&o.v!==undefined?o.v:y0,T=v+y1-y0;b.quad([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],c,[[0,v,st,sd],[L,v,st,sd],[L,T,st,sd],[0,T,st,sd]],[L,o&&o.B||T]);};
  const tri=(b,p,q,r,c,st,sd,u,B)=>b.tri(p,q,r,c,u.map(k=>[k[0],k[1],st,sd]),B||[9,99]);
  const path=(b,P,y0,y1,c,st,sd,o)=>{for(let i=1;i<P.length;i++)wall(b,P[i-1][0],P[i-1][1],P[i][0],P[i][1],y0,y1,c,Array.isArray(st)?st[i-1]:st,sd,o);};
  /* the same front standing out by e */
  const out=(P,e,shut)=>P.map((p,i)=>{const n=P.length,a=P[shut?(i+n-1)%n:Math.max(0,i-1)],c=P[shut?(i+1)%n:Math.min(n-1,i+1)],N=(u,v)=>{const l=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return l<1e-6?null:[-(v[1]-u[1])/l,(v[0]-u[0])/l];};let A=a===p?null:N(a,p),B=c===p?null:N(p,c);A=A||B;B=B||A;const x=A[0]+B[0],z=A[1]+B[1],k=2*e/(x*x+z*z);return[p[0]+x*k,p[1]+z*k];});
  /* a moulding along a front: its face, its top and its underside */
  const ledge=(b,P,e,y0,y1,c,shut,e0)=>{const O=out(P,e,shut),I=e0?out(P,e0,shut):P,n=P.length;for(let i=1;i<n+(shut?1:0);i++){const a=I[i-1],d=I[i%n],A=O[i-1],D=O[i%n];b.quad([A[0],y0,A[1]],[D[0],y0,D[1]],[D[0],y1,D[1]],[A[0],y1,A[1]],c);b.quad([A[0],y1,A[1]],[D[0],y1,D[1]],[d[0],y1,d[1]],[a[0],y1,a[1]],c);b.quad([a[0],y0,a[1]],[d[0],y0,d[1]],[D[0],y0,D[1]],[A[0],y0,A[1]],c);}
    if(!shut)for(const[i,s]of[[0,1],[n-1,-1]]){const a=I[i],A=O[i],q=[[a[0],y0,a[1]],[A[0],y0,A[1]],[A[0],y1,A[1]],[a[0],y1,a[1]]];s>0?b.quad(...q,c):b.quad(q[1],q[0],q[3],q[2],c);}};
  /* sloping from one front (or ring) to another above it: corbels, half-hipped roofs, spires */
  const slope=(b,P,Q,y0,y1,c,st,sd)=>{for(let i=1;i<P.length;i++){const a=P[i-1],d=P[i],e=Q[Q.length>1?i:0],f=Q[Q.length>1?i-1:0],L=Math.hypot(d[0]-a[0],d[1]-a[1]),m=Math.hypot(y1-y0,(a[0]+d[0]-e[0]-f[0])/2,(a[1]+d[1]-e[1]-f[1])/2),l=Math.hypot(e[0]-f[0],e[1]-f[1]),u=x=>[x,0],F=(x,v)=>[x,v,st,sd];
    Q.length>1&&l>.02?b.quad([a[0],y0,a[1]],[d[0],y0,d[1]],[e[0],y1,e[1]],[f[0],y1,f[1]],c,[F(0,0),F(L,0),F((L+l)/2,m),F((L-l)/2,m)],[9,9]):b.tri([a[0],y0,a[1]],[d[0],y0,d[1]],[e[0],y1,e[1]],c,[F(0,0),F(L,0),F(L/2,m)],[9,9]);}};
  const ring=(x,z,R,n,off)=>{const o=[];for(let i=0;i<=n;i++){const a=-Math.PI+(i+(off||0))/n*2*Math.PI;o.push([x+R*Math.sin(a),z+R*Math.cos(a)]);}return o;};
  const lid=(b,P,y,c)=>{let x=0,z=0;for(const p of P){x+=p[0]/P.length;z+=p[1]/P.length;}const F=p=>[p[0],p[1],8,0];for(let i=0;i<P.length;i++){const a=P[i],d=P[(i+1)%P.length];if(Math.hypot(a[0]-d[0],a[1]-d[1])<.01)continue;b.tri([a[0],y,a[1]],[d[0],y,d[1]],[x,y,z],c,[F(a),F(d),F([x,z])],[9,9]);}};
  const pots=(b,x,z,y,n,lz,s)=>{for(let k=0;k<n;k++){const u=(n>1?k/(n-1)-.5:0)*(lz-.42),h=.55+.22*fr(s*17+k*.37),X=x,Z=z+u;b.tube([X,y,Z],[X,y+h,Z],.15,.115,5,k%4===3?0xc9a985:0xa8623f);b.quad([X-.08,y+h-.03,Z+.08],[X+.08,y+h-.03,Z+.08],[X+.08,y+h-.03,Z-.08],[X-.08,y+h-.03,Z-.08],0x15120f);}};
  /* a chimney stack, lx across and lz deep, with its row of pots along z */
  const stack=(b,x,z,y0,y1,lx,lz,c,sd,far)=>{const a=lx/2,d=lz/2,T=TRIM(c);wall(b,x-a,z+d,x+a,z+d,y0,y1,c,14.9,sd);wall(b,x+a,z-d,x-a,z-d,y0,y1,c,14.9,sd);wall(b,x+a,z+d,x+a,z-d,y0,y1,c,14.9,sd);wall(b,x-a,z-d,x-a,z+d,y0,y1,c,14.9,sd);
    b.quad([x-a,y1,z+d],[x+a,y1,z+d],[x+a,y1,z-d],[x-a,y1,z-d],0x3a3632);if(far)return;b.box(x-a-.10,y1-.34,z-d-.10,x+a+.10,y1-.10,z+d+.10,T,true);pots(b,x,z,y1,Math.max(2,Math.round(lz/.48)),lz,sd);};
  /* the edge of a gable. ax 'x': it faces the front and lies along x about c; ax 'z': an end wall, along z. hw half its width, from y up by h, between t0 and t1 through the wall. steps: crow-stepped, otherwise a plain coping */
  const crow=(b,ax,c,hw,y,h,t0,t1,col,n)=>{for(const s of[-1,1])for(let k=0;k<n;k++){const u0=c+s*(hw+.05-k*(hw+.05)/n),u1=c+s*(k===n-1?0:hw-.0-(k+1)*(hw+.05)/n),a=y+k*h/n-(k?.12:.3),d=y+(k+1)*h/n+.24,l=Math.min(u0,u1),r=Math.max(u0,u1);if(k===n-1&&s>0)continue;const L=k===n-1?c-Math.abs(u0-c):l,R=k===n-1?c+Math.abs(u0-c):r;ax==='x'?b.box(L,a,t0,R,d,t1,col):b.box(t0,a,L,t1,d,R,col);}};
  const cope=(b,ax,c,hw,y,h,t0,t1,col)=>{const l=Math.hypot(hw,h),e=.24*l/hw,V=(u,v,t)=>ax==='x'?[u,v,t]:[t,v,u];for(const s of[-1,1]){const A=c+s*(hw+.12),ya=y-.12*h/hw,y1=y+h,Q=(p,q,r,o)=>(s>0)===(ax==='x')?b.quad(p,q,r,o,col):b.quad(q,p,o,r,col);
      /* top, the two faces, and the foot */
      Q(V(A,ya+e,t1),V(A,ya+e,t0),V(c,y1+e,t0),V(c,y1+e,t1));Q(V(A,ya-.10,t1),V(A,ya+e,t1),V(c,y1+e,t1),V(c,y1-.10,t1));Q(V(A,ya+e,t0),V(A,ya-.10,t0),V(c,y1-.10,t0),V(c,y1+e,t0));Q(V(A,ya-.10,t1),V(A,ya-.10,t0),V(A,ya+e,t0),V(A,ya+e,t1));}
    };
  /* a finial: a stalk and a ball, or a spike */
  const spike=(b,x,y,z,h,c)=>{b.tube([x,y,z],[x,y+h,z],.055,.012,4,c||LEAD);b.box(x-.10,y+h*.28,z-.10,x+.10,y+h*.28+.18,z+.10,c||LEAD,true);};
  /* a gable standing up out of the wall head at z, running back into a roof of the given pitch. w wide, hr straight, then up to a point by gr. k: 0 pointed, 1 crow-stepped, 2 timber with boards */
  const gablet=(b,x,z,H,w,hr,gr,pit,c,rc_,sd,k,far)=>{const a=w/2,T=TRIM(c),y=H+hr,Y=y+gr,zb=z-hr/pit,zr=z-Y_(hr+gr,pit),A=(u,v)=>[u+a,v];
    if(hr>.01){wall(b,x-a,z,x+a,z,H,y,c,14.5,sd,{v:0,B:99});b.tri([x-a,H,z],[x-a,y,z],[x-a,y,zb],c,...fa(14.9,sd,[[0,0],[0,hr],[hr/pit,hr]]));b.tri([x+a,y,z],[x+a,H,z],[x+a,y,zb],c,...fa(14.9,sd,[[0,hr],[0,0],[hr/pit,hr]]));}
    b.tri([x-a,y,z],[x+a,y,z],[x,Y,z],c,[[0,hr,14.5,sd],[w,hr,14.5,sd],[a,hr+gr,14.5,sd]],[w,99]);
    const s=Math.hypot(a,gr),F=(u,v)=>[u,v,15,sd];b.quad([x-a,y,zb],[x-a,y,z],[x,Y,z],[x,Y,zr],rc_,[F(0,0),F(z-zb,0),F(z-zb,s),F(z-zb-(z-zr),s)],[9,9]);b.quad([x+a,y,z],[x+a,y,zb],[x,Y,zr],[x,Y,z],rc_,[F(0,0),F(z-zb,0),F(z-zr,s),F(0,s)],[9,9]);if(far)return;
    if(k===1){crow(b,'x',x,a,y,gr,z-.28,z+.05,T,Math.max(3,Math.round(a/.5)));}else{cope(b,'x',x,a,y,gr,z-.26,z+.07,k===2?0x5a3a28:T);if(k!==2)spike(b,x,Y+.1,z-.1,.75,T);}};
  const Y_=(h,p)=>h/p,fa=(st,sd,U)=>[U.map(u=>[u[0],u[1],st,sd]),[9,99]];
  /* the two slopes of a roof with its ridge along x, from the wall heads at z=d and z=-d */
  const roof=(b,x0,x1,d,H,rise,c,sd,o)=>{const s=rise/d,O=o===undefined?.10:o,L=x1-x0,l=Math.hypot(d+O,rise+O*s),F=[[0,0,15,sd],[L,0,15,sd],[L,l,15,sd],[0,l,15,sd]];b.quad([x0,H-O*s,d+O],[x1,H-O*s,d+O],[x1,H+rise,0],[x0,H+rise,0],c,F,[9,9]);b.quad([x1,H-.22*s,-d-.22],[x0,H-.22*s,-d-.22],[x0,H+rise,0],[x1,H+rise,0],c,F,[9,9]);};
  const endTri=(b,s,x,d,H,rise,c,st,sd)=>{const P=[[x,H,d],[x,H,-d],[x,H+rise,0]],U=[[0,0],[2*d,0],[d,rise]].map(u=>[u[0],u[1],st,sd]);s>0?b.tri(P[0],P[1],P[2],c,U,[2*d,99]):b.tri(P[1],P[0],P[2],c,U,[2*d,99]);};
  /* a canted bay about x, w wide, on a front at z: from y0 to y1, on a corbel or down to the ground (foot: how far below it goes) */
  const bay=(b,x,z,w,dp,y0,y1,c,sd,o)=>{o=o||{};const a=w/2,e=a*.56,P=[[x-a,z],[x-e,z+dp],[x+e,z+dp],[x+a,z]],T=TRIM(c);path(b,P,y0,y1,c,14.4,sd,{B:o.B||y1+1});
    if(o.foot!==undefined)path(b,P,-o.foot,y0,DARK(c).lerp(c,.5),14.9,sd,{v:0});else{const m=P.map(p=>[x+(p[0]-x)*.62,z+Math.max(0,(p[1]-z)*.18)]);slope(b,m,P,y0-.62,y0,T,0,0);}
    ledge(b,P,.14,y1-.26,y1,T);return P;};
  /* its roof: up against the wall (pit 0), or lying on the main roof behind */
  const bayRoof=(b,P,x,z,y,h,pit,c,sd)=>{const Q=out(P,.16);Q[0][1]=Q[3][1]=z;slope(b,Q,[[x,pit?z-h/pit:z]],y-.01,y+h,c,15,sd);};
  /* a turret on a corner: n faces about (x,z), its foot corbelled out of the wall between y0 and y1, up to y2, then the candle snuffer, h high */
  const turret=(b,x,z,R,y0,y1,y2,h,n,c,rc_,sd,far)=>{const N=far?6:n,P=ring(x,z,R,N,n===8?.5:0),T=TRIM(c);path(b,P,y1,y2,c,far||n<11?14.4:P.slice(1).map((_,i)=>i%2?14.4:14.9),sd,{B:y2});
    if(y0<y1)slope(b,ring(x,z,far?R*.5:R*.30,N,n===8?.5:0),P,y0,y1,T,0,0);const E=ring(x,z,R+.24,N,n===8?.5:0),M=ring(x,z,R*.62,N,n===8?.5:0);if(!far){ledge(b,P.slice(0,-1),.22,y2-.30,y2,T,true);if(y1>1)ledge(b,P.slice(0,-1),.10,y1-.1,y1+.14,T,true);}
    if(far)slope(b,E,[[x,z]],y2,y2+h,rc_,15,sd);else{slope(b,E,M,y2-.02,y2+h*.34,rc_,15,sd);slope(b,M,[[x,z]],y2+h*.34,y2+h,rc_,15,sd);spike(b,x,y2+h-.2,z,1.5);}};
  /* below the floor, down into a slope */
  const skirt=(b,w,d,f,c,sd)=>{const D=c.clone().multiplyScalar(.72);wall(b,-w,d,w,d,-f,0,D,14.9,sd,{v:0});wall(b,w,-d,-w,-d,-f,0,D,14.9,sd,{v:0});wall(b,w,d,w,-d,-f,0,D,14.9,sd,{v:0});wall(b,-w,-d,-w,d,-f,0,D,14.9,sd,{v:0});};
  /* is there a street along this end of it? */
  const corner=B=>{if(B.cor===undefined){B.cor=0;const c=Math.cos(B.rot),n=Math.sin(B.rot);for(const s of[-1,1]){if(!(s<0?B.e0:B.e1))continue;for(const k of[4.5,8,11]){const u=s*(B.w/2+k),v=B.d*.12;if(!B.cor&&nearRoad(B.x+u*c+v*n,B.z-u*n+v*c,.5))B.cor=s;}}}return B.cor;};
  /* solid once, the first time it's built close to */
  const solid=(B,k,x0,x1,z0,z1,h)=>{if(B[k])return;B[k]=true;const c=Math.cos(B.rot),s=Math.sin(B.rot),u=(x0+x1)/2,v=(z0+z1)/2;addRect(B.x+u*c+v*s,B.z-u*s+v*c,(x1-x0)/2,(z1-z0)/2,B.rot,B.y-3,B.y+h);};
  /* everything plain is up out of the street light, unless it's told it's low down */
  const hi=b=>{b.fd=[0,9,0,0];},lo=b=>{b.fd=[0,3.4,0,0];};
  return{hi,lo,C,q8,fr,STONE,SLATE,CONC,TRIM,DARK,LEAD,IRON,wall,tri,path,out,ledge,slope,ring,lid,pots,stack,crow,cope,spike,gablet,roof,endTri,bay,bayRoof,turret,skirt,corner,solid};})();

/* the number a house's front is painted from. Its shop names come out of it as well (vicFace in blocks.js), so it's nudged on until they aren't the ones next door. The whole city's done the first time one's asked for */
const aldNames=(B,sd)=>!B.shop||B.kind!=='vic'?[]:(B.w<13.2?[0]:[0,1]).map(k=>Math.floor(ALH.fr(sd*3.1+k*.377+.013)*31.99));
function aldSeed(B,s0){if(B.sd===undefined&&B.city){let last=[];for(const b of ALD.rows){if(b.kind!=='vic')continue;let s=ALH.q8(rngFor(b)()),n=aldNames(b,s);if(!b.run)last=[];for(let k=0;k<12&&n.some(q=>last.includes(q));k++){s=ALH.q8(ALH.fr(s+.0713));n=aldNames(b,s);}b.sd=s;last=last.concat(n).slice(-5);}}return B.sd===undefined?s0:B.sd;}
/* ---- a house in a terrace ---- */
MAKE.vic=(b,B,r,far)=>{const A=ALH,w=B.w/2,d=B.d/2,sd=aldSeed(B,A.q8(r())),D=Array.from({length:14},r),c=A.STONE[Math.floor(D[0]*A.STONE.length)],T=A.TRIM(c),sl=A.SLATE[Math.floor(D[1]*A.SLATE.length)],f=B.fd||1.5,cor=B.back?0:A.corner(B);
  if(B.back){const H=3.3+B.fl*3.2,rise=d*(.62+.25*D[2]);for(const[x0,z0,x1,z1,st]of[[-w,d,w,d,14.7],[w,-d,-w,-d,14.7],[w,d,w,-d,14.9],[-w,-d,-w,d,14.9]])A.wall(b,x0,z0,x1,z1,0,H,c,st,sd,{B:H+.6});A.roof(b,-w-.05,w+.05,d,H,rise,sl,sd,.2);A.endTri(b,1,w,d,H,rise,c,14.9,sd);A.endTri(b,-1,-w,d,H,rise,c,14.9,sd);if(far)return;
    A.skirt(b,w,d,f,c,sd);A.stack(b,(D[3]<.5?-1:1)*(w-.42),0,H+rise-1.3,H+rise+1,.72,1.3,c,sd);return;}
  const H=3.9+B.fl*3.2+.12+D[2]*.55,shop=B.shop,pair=A.fr(sd*19)<.34,n=Math.max(1,Math.floor(B.w/(pair?3.35:2.55)+.01)),cw=B.w/n,cx=i=>-w+(i+.5)*cw,front=B.w<12.4&&D[3]<.20&&!cor,mans=!front&&!B.e0&&!B.e1&&D[3]>.86,rise=mans?3.5:d*(.80+.20*D[4]),pit=mans?3.5/1.3:rise/d;
  /* walls. The ends that stand free have windows in them */
  A.wall(b,-w,d,w,d,0,H,c,shop?14:14.1,sd);A.wall(b,w,-d,-w,-d,0,H,c,14.7,sd,{B:H+.4});A.wall(b,w,d,w,-d,0,H,c,B.e1?14.6:14.9,sd);A.wall(b,-w,-d,-w,d,0,H,c,B.e0?14.6:14.9,sd);if(!far)A.skirt(b,w,d,f,c,sd);
  const P=[[-w,d],[w,d]];if(!far){A.ledge(b,P,.30,H-.24,H+.03,T);if(shop){A.lo(b);A.ledge(b,P,.26,3.58,3.80,T);A.hi(b);}}
  if(front){ /* its own gable to the street, the ridge running back */
    const R=w*(.95+.25*D[5]),l=Math.hypot(w,R),F=(u,v)=>[u,v,15,sd],Y=H+R;b.tri([-w,H,d],[w,H,d],[0,Y,d],c,[[0,0,14.5,sd],[B.w,0,14.5,sd],[w,R,14.5,sd]],[B.w,99]);b.tri([w,H,-d],[-w,H,-d],[0,Y,-d],c,[[0,0,14.9,sd],[B.w,0,14.9,sd],[w,R,14.9,sd]],[B.w,99]);
    b.quad([-w,H,-d],[-w,H,d],[0,Y,d],[0,Y,-d],sl,[F(0,0),F(B.d,0),F(B.d,l),F(0,l)],[9,9]);b.quad([w,H,d],[w,H,-d],[0,Y,-d],[0,Y,d],sl,[F(0,0),F(B.d,0),F(B.d,l),F(0,l)],[9,9]);
    if(!far){if(D[6]<.65)A.crow(b,'x',0,w,H,R,d-.32,d+.06,T,Math.round(w/.56));else{A.cope(b,'x',0,w,H,R,d-.3,d+.08,T);A.spike(b,0,Y+.15,d-.1,1.1,T);}A.crow(b,'x',0,w,H,R,-d-.05,-d+.25,T,Math.round(w/1.2));}
    for(const s of[-1,1])if(s<0||D[7]<.5)A.stack(b,s*(w-.42),s*d*.12-.5,H-.1,H+R*.78+1.2,.78,2.1+D[8]*.7,c,sd,far);
    if(!far&&B.fl>1&&D[9]<.45){const k=n>2?1:0,x=n>2?0:cx(k);if(n>2&&n%2===0)return;const Pb=A.bay(b,x,d,Math.min(2.6,cw*.98),.85,shop?4.25:4.25,3.9+Math.min(B.fl,2)*3.2-.02,c,sd);A.bayRoof(b,Pb,x,d,3.9+Math.min(B.fl,2)*3.2-.02,1.0,0,sl,sd);}return;}
  if(mans){const Z=d-1.3,y=H+3.5,F=(u,v)=>[u,v,15,sd];for(const s of[1,-1]){b.quad([-w*s,H,d*s],[w*s,H,d*s],[w*s,y,Z*s],[-w*s,y,Z*s],sl,[F(0,0),F(B.w,0),F(B.w,3.73),F(0,3.73)],[9,9]);const e=[[s*w,H,d],[s*w,H,-d],[s*w,y,-Z],[s*w,y,Z]],u=[[0,0,14.9,sd],[B.d,0,14.9,sd],[B.d-1.3,3.5,14.9,sd],[1.3,3.5,14.9,sd]];s>0?b.quad(...e,c,u,[B.d,99]):b.quad(e[1],e[0],e[3],e[2],c,u,[B.d,99]);}
    b.quad([-w,y,Z],[w,y,Z],[w,y,-Z],[-w,y,-Z],A.LEAD);if(!far){for(const z of[Z,-Z]){b.box(-w,y-.06,z-.12,w,y+.14,z+.12,A.LEAD);if(z>0)b.box(-w+.3,y+.40,z-.02,w-.3,y+.46,z+.02,A.IRON,true);}for(let x=-w+.3;x<w-.2;x+=.78)b.box(x-.025,y+.1,Z-.025,x+.025,y+.72,Z+.025,A.IRON);}}
  else{A.roof(b,-w,w,d,H,rise,sl,sd);A.endTri(b,1,w,d,H,rise,c,B.e1?14.5:14.9,sd);A.endTri(b,-1,-w,d,H,rise,c,B.e0?14.5:14.9,sd);
    if(!far){for(const s of[-1,1]){const e=s<0?B.e0:B.e1,t0=s<0?-w-(e?.05:0):w-.30,t1=s<0?-w+.30:w+(e?.05:0);if(e&&D[6]<.5)A.crow(b,'z',0,d,H,rise,t0,t1,T,Math.round(d/.72));else if(e||s<0)A.cope(b,'z',0,d,H,rise,t0,t1,T);}b.box(-w+.3,H+rise-.07,-.13,w-.3,H+rise+.08,.13,A.LEAD);}}
  /* the stacks stand on the party walls */
  const top=H+rise,base=mans?H+3.2:top-1.5;A.stack(b,-w+.45,mans?-.6:0,base,top+1.5+D[8]*.7,.80,2.0+D[7]*1.1,c,sd,far);if(B.e1||D[9]<.42)A.stack(b,w-.45,0,base,top+1.4+D[8]*.7,.80,1.9+D[10]*.9,c,A.q8(D[11]),far);
  /* a turret on the corner of the street */
  let tx=0;if(B.fl>0&&(cor&&D[12]<.74||!cor&&(B.e0||B.e1)&&B.fl>1&&D[12]<.13)){tx=cor||(B.e1?1:-1);const R=1.55+.25*D[13],n8=D[13]<.5?8:12;A.turret(b,tx*(w-.55),d-.55,R,3.35,4.35,H+.9+D[5]*1.4,4.6+D[4]*1.6,n8,c,sl,sd,far);}
  /* what breaks the wall head, and the bays under it. Which column of windows each one's over */
  const L=[],free=i=>!(tx<0&&cx(i)-cw/2<-w+2.1)&&!(tx>0&&cx(i)+cw/2>w-2.1);const kind=D[5],stepped=D[6]<.55?1:0,mode=D[10];
  if(mode<.30&&n>=3){for(const i of n%2?[(n-1)/2]:[0,n-1])if(free(i))L.push([cx(i),Math.max(2.3,cw*.9)]);}           /* one in the middle, or one at each end */
  else if(mode<.55&&n>=2&&!pair){for(const i of D[11]<.5?[0]:[n-2])if(free(i)&&free(i+1))L.push([cx(i)+cw/2,Math.min(5.2,cw*1.85)]);}          /* a broad one over two windows */
  else for(let i=0;i<n;i++)if(free(i)&&(n<4||i%2===(D[11]<.5?0:1)||D[9]>.8))L.push([cx(i),Math.min(2.2,cw*.86)]);
  const bays=[];if(B.fl>0&&cw>2.3&&!pair&&kind<.52){const k=B.fl>1&&D[12]>.5?B.fl:Math.max(1,B.fl-1),y1=k===B.fl?H-.26:3.9+k*3.2-.02;let I=mode<.55&&n>=4?[0,n-1]:n%2?[(n-1)/2]:[D[11]<.5?n-1:0];for(const i of I)if(free(i)){const x=cx(i);bays.push(x);if(far)continue;const Pb=A.bay(b,x,d,Math.min(2.7,cw*.97),.82,4.28,y1,c,sd,{B:y1+1});if(k<B.fl)A.bayRoof(b,Pb,x,d,y1,.95,0,sl,sd);else A.bayRoof(b,Pb,x,d,H-.02,Math.min(2.1,rise*.5),pit,sl,sd);if(k===B.fl)for(let q=L.length-1;q>=0;q--)if(Math.abs(L[q][0]-x)<(L[q][1]+2.7)/2)L.splice(q,1);}}
  for(const[x,gw]of L){const hr=mans?1.35:gw>3.4?.75:1.35,gr=mans?.9:Math.min(gw*(gw>3.4?.62:.60),rise-hr-.5);if(gw>3.4&&hr+gr<3||hr+gr>rise-.1)continue;A.gablet(b,x,d,H+.0,gw,hr,gr,pit,c,sl,sd,gw>3.4||kind>.6?stepped:0,far);}
  if(far)return;
  /* skylights at the back, and an awning now and then */
  A.lo(b);if(shop&&D[13]<.40){const W0=B.w<13.2?1.9:0,uw=B.w<13.2?B.w-1.9:(B.w-1.9)/2,x0=-w+W0+.35,x1=x0+uw-.7,z=d+.02,k=A.C([0x8a2f2a,0x2f5a48,0x2c4668,0x9a6a2a,0x5a3a5a][Math.floor(D[4]*5)]),F=(u,v)=>[u,v,15.5,sd];b.quad([x0,2.42,z+1.3],[x1,2.42,z+1.3],[x1,2.86,z],[x0,2.86,z],k,[F(0,0),F(x1-x0,0),F(x1-x0,1),F(0,1)],[9,9]);b.quad([x0,2.20,z+1.3],[x1,2.20,z+1.3],[x1,2.42,z+1.3],[x0,2.42,z+1.3],k,[F(0,0),F(x1-x0,0),F(x1-x0,1),F(0,1)],[9,9]);b.quad([x1,2.40,z+1.28],[x0,2.40,z+1.28],[x0,2.84,z],[x1,2.84,z],0x3a3835);b.quad([x1,2.20,z+1.28],[x0,2.20,z+1.28],[x0,2.42,z+1.28],[x1,2.42,z+1.28],0x55524c);}
};

/* ---- the sixties ---- */
MAKE.brutal=(b,B,r,far)=>{const A=ALH,w=B.w/2,d=B.d/2,sd=A.q8(r()),D=Array.from({length:8},r),c=A.CONC[Math.floor(D[0]*4)],F=Math.max(2,Math.min(4,Math.round((B.h-7.5)/3.1))),H=3.9+F*3.3+.8,f=B.fd||1.5,e=A.corner(B)||(B.e0&&D[1]<.7?-1:B.e1&&D[1]<.7?1:0),R=4.4,n=far?3:6;
  let P=[[-w,d],[w,d]];if(e){const Q=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI/2;Q.push([w-R+R*Math.sin(a),d-R+R*Math.cos(a)]);}P=e>0?[[-w,d],...Q]:[...Q.map(q=>[-q[0],q[1]]).reverse(),[w,d]];}
  const st=P.slice(1).map((_,i)=>e?(e>0?i>0:i<P.length-2)?16.5:16:16);let U=0;for(let i=1;i<P.length;i++){const L=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);A.wall(b,P[i-1][0],P[i-1][1],P[i][0],P[i][1],0,H,c,st[i-1],sd);U+=L;}
  const l=P[0],q=P[P.length-1],side=D[2]<.5?16.4:16.9;A.wall(b,q[0],q[1],w,-d,0,H,c,B.e1?side:16.9,sd);A.wall(b,-w,-d,l[0],l[1],0,H,c,B.e0?side:16.9,sd);A.wall(b,w,-d,-w,-d,0,H,c,16.4,sd);
  const G=[...P,[w,-d],[-w,-d]];A.lid(b,G,H-.5,0x6f6c66);if(far){A.lid(b,G,H,0x6f6c66);return;}
  A.path(b,P,-f,0,A.DARK(c),16.9,sd,{v:0});A.skirt(b,w,d-.02-(e?R:0),f,c,sd);
  /* the parapet, the slab over the pavement and the frame */
  A.ledge(b,G,.16,H-.42,H+.10,c.clone().multiplyScalar(1.05),true,-.35);A.path(b,A.out(G,-.35,true).concat([A.out(G,-.35,true)[0]]).reverse(),H-.5,H+.1,c,16.9,sd,{v:0});
  A.lo(b);A.ledge(b,P,1.35,3.78,4.06,c.clone().multiplyScalar(.95));A.hi(b);
  const x0=e<0?-w+R:-w,x1=e>0?w-R:w,k=Math.max(2,Math.round((x1-x0)/(1.3*4)));for(let i=0;i<=k;i++){const x=Math.min(x1-.2,Math.max(x0+.2,A.fr(0)+x0+(x1-x0)*i/k));b.box(x-.19,4.06,d-.02,x+.19,H-.42,d+.34,c);}
  for(let i=0;i<=F&&D[3]<.6;i++){const y=3.9+i*3.3;if(i&&i<F)b.box(x0,y-.05,d-.02,x1,y+.28,d+.26,c,true);}
  {const W=w*.42,x=(D[4]-.5)*w*.7,h=2.6+D[5];for(const[a,z0,g,z1]of[[x-W/2,d*.1,x+W/2,d*.1],[x+W/2,-d*.6,x-W/2,-d*.6],[x+W/2,d*.1,x+W/2,-d*.6],[x-W/2,-d*.6,x-W/2,d*.1]])A.wall(b,a,z0,g,z1,H-.5,H+h,c,16.9,sd,{v:0});b.box(x-W/2-.1,H+h-.02,-d*.6-.1,x+W/2+.1,H+h+.14,d*.1+.1,0x5f5c57);b.tube([x+W/2-.4,H+h,0],[x+W/2-.4,H+h+3.4,0],.05,.03,5,0x8a8c8e);}
  for(let i=0;i<2;i++){const x=(D[6+i]*1.3-.65)*w,z=-d*.75+i*.6;b.box(x-.9,H-.5,z-.6,x+.9,H+.7,z+.6,0x9a9c9e);}
};
{const o=MAKE.office;MAKE.office=(b,B,r,far)=>B.city?MAKE.brutal(b,B,r,far):o(b,B,r,far);}

/* ---- a villa: one house, or two under one roof ---- */
MAKE.villa=(b,B,r,far)=>{const A=ALH,w=B.w/2,d=B.d/2,sd=A.q8(r()),D=Array.from({length:12},r),c=A.STONE[Math.floor(D[0]*A.STONE.length)],T=A.TRIM(c),sl=A.SLATE[Math.floor(D[1]*A.SLATE.length)],f=B.fd||1.4,H=7.22,rise=d*(.80+.16*D[2]),pit=rise/d,semi=B.w>12.2&&D[3]<.72,paint=[0x5a3426,0xe8e2d2,0x2f4a40,0x6a2f2c][Math.floor(D[4]*4)];
  const sides=semi?[-1,1]:[D[5]<.5?-1:1],hw=semi?w:B.w,bw=Math.min(3.0,hw*.44);
  if(semi){A.wall(b,-w,d,0,d,0,H,c,14.2,sd);A.wall(b,0,d,w,d,0,H,c,14.3,sd);}else A.wall(b,-w,d,w,d,0,H,c,sides[0]<0?14.2:14.3,sd);
  A.wall(b,w,-d,-w,-d,0,H,c,14.7,sd,{B:H+.4});for(const s of[-1,1])s>0?A.wall(b,w,d,w,-d,0,H,c,14.6,sd):A.wall(b,-w,-d,-w,d,0,H,c,14.6,sd);
  A.roof(b,-w-.28,w+.28,d,H,rise,sl,sd,.42);A.endTri(b,1,w,d,H,rise,c,14.5,sd);A.endTri(b,-1,-w,d,H,rise,c,14.5,sd);
  const X=sides.map(s=>s*(w-bw/2-.35)),kind=D[6];
  /* over each bay a gable, running back into the roof */
  X.forEach(x=>A.gablet(b,x,d+.02,H,bw+.5,.55,(bw+.5)*.56,pit,c,sl,sd,far?0:kind<.6?2:0,far));
  if(semi)A.stack(b,0,0,H+rise-1.3,H+rise+1.5,.95,2.6,c,sd,far);for(const s of[-1,1])if(!semi||D[7]<.5)A.stack(b,s*(w-.42),0,H+rise-1.5,H+rise+1.3,.76,1.6,c,sd,far);if(far)return;
  A.skirt(b,w,d,f,c,sd);A.ledge(b,[[-w,d],[w,d]],.12,H-.30,H-.12,T);b.box(-w-.28,H+rise-.06,-.12,w+.28,H+rise+.08,.12,A.LEAD);
  /* the underside of the eaves and the verges, and boards along them */
  {const O=.42,e=d+O,y=H-O*pit-.02,S=0x8f8674;b.quad([w,H-.02,d],[-w,H-.02,d],[-w,y,e],[w,y,e],S);b.quad([-w,H-.02,-d],[w,H-.02,-d],[w,y+.20*pit,-d-.22],[-w,y+.20*pit,-d-.22],S);
   for(const s of[-1,1])for(const z of[1,-1]){const q=[[s*w,y,z*e],[s*w,H+rise-.02,0],[s*(w+.28),H+rise-.02,0],[s*(w+.28),y,z*e]];s*z>0?b.quad(...q,S):b.quad(q[1],q[0],q[3],q[2],S);}}
  for(const s of[-1,1]){const x=s*(w+.28);for(const z of[1,-1]){const y=H-.42*pit,ez=z*(d+.42),q=[[x,y-.24,ez],[x,H+rise-.24,0],[x,H+rise+.05,0],[x,y+.05,ez]];(s*z>0)?b.quad(...q,paint):b.quad(q[1],q[0],q[3],q[2],paint);const p=x-s*.05;(s*z>0)?b.quad([p,q[1][1],0],[p,q[0][1],ez],[p,q[3][1],ez],[p,q[2][1],0],paint):b.quad([p,q[0][1],ez],[p,q[1][1],0],[p,q[2][1],0],[p,q[3][1],ez],paint);b.quad(...(s*z>0?[[x,y-.24,ez],[p,y-.24,ez],[p,H+rise-.24,0],[x,H+rise-.24,0]]:[[p,y-.24,ez],[x,y-.24,ez],[x,H+rise-.24,0],[p,H+rise-.24,0]]),paint);}}
  /* the bays: one floor or two */
  const two=D[8]<.6;X.forEach((x,i)=>{const y1=two?H-.30:3.72,Pb=A.bay(b,x,d,bw,.95,0,y1,c,sd,{foot:f,B:y1+1});A.solid(B,'bs'+i,x-bw/2+.2,x+bw/2-.2,d,d+.9,3);if(two){const Q=A.out(Pb,.16);Q[0][1]=Q[3][1]=d+.02;A.slope(b,Q,[[x,d+.02]],y1-.01,y1+.75,sl,15,sd);}else A.bayRoof(b,Pb,x,d,y1,.85,0,sl,sd);
    b.box(x-bw/2-.05,-f,d,x+bw/2+.05,.10,d+.4,A.DARK(c));});
  A.lo(b);
  /* a porch over the door, which is in the column of windows furthest from the bay */
  const pr=A.fr(sd*19)<.34;sides.forEach(s=>{const W=semi?w:B.w,n=Math.max(1,Math.floor(W/(pr?3.35:2.55)+.01)),cw=W/n,x=s<0?(semi?-cw/2:w-cw/2):(semi?cw/2:-w+cw/2);if(Math.abs(x-s*(w-bw/2-.35))<bw/2+1)return;
    b.box(x-.9,-f,d,x+.9,.02,d+1.15,0x8f877a);b.box(x-.7,-f,d+1.1,x+.7,-.16,d+1.5,0x9a9284);if(D[9]<.7){const y=3.18;for(const e of[-1,1])b.box(x+e*.92-.06,0,d+1.0,x+e*.92+.06,y,d+1.12,paint,true);b.box(x-1.05,y,d,x+1.05,y+.16,d+1.2,paint,true);const L=F=>[F,[9,9]],G=[[0,0,15,sd],[1.3,0,15,sd],[1.3,1.3,15,sd],[0,1.3,15,sd]];b.quad([x-1.15,y+.12,d],[x-1.15,y+.12,d+1.3],[x,y+.98,d+1.3],[x,y+.98,d],sl,G,[9,9]);b.quad([x+1.15,y+.12,d+1.3],[x+1.15,y+.12,d],[x,y+.98,d],[x,y+.98,d+1.3],sl,G,[9,9]);b.tri([x-1.05,y+.16,d+1.22],[x+1.05,y+.16,d+1.22],[x,y+.94,d+1.22],T);}});
  /* a low wall along the front with a gap for the gate, a hedge behind some of them */
  const z=d+3.55,gates=semi?[-w*.18,w*.18]:[-sides[0]*w*.55],segs=[];{let x=-w-1.2;for(const g of gates.slice().sort((a,q)=>a-q)){segs.push([x,g-.62]);x=g+.62;}segs.push([x,w+1.2]);}
  segs.forEach(([x0,x1],i)=>{const mid=(x0+x1)/2;while(x1-x0>.6&&!partFits(B,x0,z-.3,Math.min(x0+1.2,x1),z+.3))x0+=.3;while(x1-x0>.6&&!partFits(B,Math.max(x1-1.2,x0),z-.3,x1,z+.3))x1-=.3;if(x1-x0<=.7)return;A.solid(B,'gw'+i,x0,x1,z-.16,z+.16,1);const v={v:0};
    A.wall(b,x0,z+.16,x1,z+.16,-f-.4,.72,c,14.9,sd,v);A.wall(b,x1,z-.16,x0,z-.16,-f-.4,.72,c,14.9,sd,v);A.wall(b,x1,z+.16,x1,z-.16,-f-.4,.72,c,14.9,sd,v);A.wall(b,x0,z-.16,x0,z+.16,-f-.4,.72,c,14.9,sd,v);b.box(x0-.04,.70,z-.22,x1+.04,.82,z+.22,T,true);
    if(D[10]<.5&&x1-x0>1.4)b.box(x0+.1,-f-.3,z-.95,x1-.1,1.15+D[11]*.5,z-.24,_gc.set(0x465f30).multiplyScalar(.85+D[7]*.3));for(const[x,e]of[[x0,i>0],[x1,i<segs.length-1]])if(e){b.box(x-.24,-f-.4,z-.24,x+.24,1.18,z+.24,T);b.box(x-.30,1.18,z-.30,x+.30,1.32,z+.30,T,true);}});
};

/* ---- the hotels on Fen Walk, five of them, all different ----
   n: the name over the canopy, bg and fg its board, ex: where the way in is, fx: flags, fl: floors above the ground */
const ALDHOT=[
  {k:'hotel1',n:'THE STRATHFEN',c:0xcfa67c,fl:3,ex:0,bg:'#1c2f3a',fg:'#f6e6bd',fx:[0]},
  {k:'hotel2',n:'THE SILVER HERON',c:0xb97a60,fl:3,ex:-5,bg:'#efe6d0',fg:'#2a2430',fx:[-14,14]},
  {k:'hotel3',n:'FENSIDE GRAND',c:0xbba283,fl:3,ex:10,bg:'#4a1f26',fg:'#f3dcae',fx:[10]},
  {k:'hotel4',n:'GLENALDER HOTEL',c:0xc99a6a,fl:4,ex:0,bg:'#20382e',fg:'#f4e8c8',fx:[-4,4]},
  {k:'hotel5',n:'THE OTTER HOTEL',c:0xb26a52,fl:3,ex:4.6,bg:'#22304e',fg:'#f7ebcf',fx:[-10.4]}];
/* two leaves of glass and wood in a stone surround, steps, and a canopy of iron and glass on two posts */
function aldEntrance(b,x,z,w,T,far){if(far)return;const A=ALH,I=0x2b3a38;A.lo(b);b.box(x-1.75,-.4,z-.02,x-1.12,3.2,z+.30,T);b.box(x+1.12,-.4,z-.02,x+1.75,3.2,z+.30,T);b.box(x-1.95,3.2,z-.02,x+1.95,3.52,z+.42,T,true);b.box(x-1.12,0,z-.02,x+1.12,3.2,z+.05,0x3a2418);
  for(const s of[-1,1]){const u=x+s*.54;for(const[y0,y1]of[[.35,2.35],[2.5,3.08]])b.quad([u-.46,y0,z+.07],[u+.46,y0,z+.07],[u+.46,y1,z+.07],[u-.46,y1,z+.07],0xb9a070,[[0,0,12,.99],[.92,0,12,.99],[.92,y1-y0,12,.99],[0,y1-y0,12,.99]],[.92,y1-y0]);b.box(x+s*.12-.02,.95,z+.07,x+s*.12+.02,1.5,z+.12,0xc9a24a);}
  b.box(x-2,-.5,z,x+2,.0,z+1.1,0xa79c8a);b.box(x-2.15,-.5,z+1.1,x+2.15,-.09,z+1.45,0xb0a593);
  const a=w/2,o=1.75,y0=2.92,y1=3.42,n=Math.round(w/.8);for(let i=0;i<n;i++){const u=x-a+i*w/n,v=u+w/n;b.quad([u,y0+.04,z+o],[v,y0+.04,z+o],[v,y1,z+.1],[u,y1,z+.1],i%2?0xb4cbca:0xa6bfc0);b.quad([v,y0,z+o],[u,y0,z+o],[u,y1-.04,z+.1],[v,y1-.04,z+.1],0xcfd8cc,[[0,0,12,.99],[w/n,0,12,.99],[w/n,1.7,12,.99],[0,1.7,12,.99]],[w/n,1.7]);}
  b.box(x-a-.06,y0-.16,z+o-.05,x+a+.06,y0+.12,z+o+.05,I,true);for(const s of[-1,1]){const e=x+s*a;b.quad(...(s>0?[[e+.03,y0-.16,z+o],[e+.03,y1-.2,z+.1],[e+.03,y1+.06,z+.1],[e+.03,y0+.12,z+o]]:[[e-.03,y1-.2,z+.1],[e-.03,y0-.16,z+o],[e-.03,y0+.12,z+o],[e-.03,y1+.06,z+.1]]),I);b.tube([x+s*(a-.25),-.3,z+o-.15],[x+s*(a-.25),y0,z+o-.15],.07,.055,8,I);b.tube([x+s*(a-.25),-.3,z+o-.15],[x+s*(a-.25),.45,z+o-.15],.12,.10,8,I);}
  for(let i=0;i<n;i++){const u=x-a+(i+.5)*w/n;b.tri([u-.13,y0-.14,z+o+.02],[u,y0-.34,z+o+.02],[u+.13,y0-.14,z+o+.02],I);}}
/* a square tower with a steep French roof, iron cresting along the top */
function aldFrench(b,x0,x1,z0,z1,y0,H,h,t,c,sl,sd,far){const A=ALH,T=A.TRIM(c),F=(u,v)=>[u,v,15,sd];A.wall(b,x0,z1,x1,z1,y0,H,c,14.85,sd,{B:H});A.wall(b,x1,z0,x0,z0,y0,H,c,14.7,sd);A.wall(b,x1,z1,x1,z0,y0,H,c,14.6,sd);A.wall(b,x0,z0,x0,z1,y0,H,c,14.6,sd);
  const P=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]],Q=P.map(([x,z])=>[x+(x===x0?t:-t),z+(z===z0?t:-t)]);A.slope(b,[...P,P[0]],[...Q,Q[0]],H,H+h,sl,15,sd);b.quad([Q[0][0],H+h,Q[0][1]],[Q[1][0],H+h,Q[1][1]],[Q[2][0],H+h,Q[2][1]],[Q[3][0],H+h,Q[3][1]],A.LEAD);if(far)return;
  A.ledge(b,P,.36,H-.34,H+.06,T,true);A.ledge(b,Q,.12,H+h-.08,H+h+.12,A.LEAD,true);for(const[p,q]of[[Q[0],Q[1]],[Q[1],Q[2]],[Q[2],Q[3]],[Q[3],Q[0]]]){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(l/.5);b.box(Math.min(p[0],q[0])-.02,H+h+.42,Math.min(p[1],q[1])-.02,Math.max(p[0],q[0])+.02,H+h+.48,Math.max(p[1],q[1])+.02,A.IRON,true);for(let i=0;i<n;i++){const x=lerp(p[0],q[0],i/n),z=lerp(p[1],q[1],i/n),y=H+h+(i%2?.62:.82);b.box(x-.025,H+h+.1,z-.025,x+.025,y,z+.025,A.IRON);}}}
MAKE.riverhotel=(b,B,r,far)=>{const A=ALH,h=ALDHOT[B.hot],w=B.w/2,d=B.d/2-.7,z0=-B.d/2,sd=A.q8([.2222,.7311,.3512,.4419,.8537][B.hot]),c=A.C(h.c),T=A.TRIM(c),sl=A.SLATE[B.hot%5],H=3.9+h.fl*3.2+.35,D=(d-z0)/2,zc=(d+z0)/2,f=2.2;
  /* everything's about the middle of the depth: the front stands .7 back so the turrets, the bays and the steps are on its own ground */
  const M=b.m,sh={...M,x:M.x+zc*M.si,z:M.z+zc*M.co};b.m=sh;const rise=D*.92,pit=rise/D,n=Math.max(1,Math.floor(B.w/(A.fr(sd*19)<.34?3.35:2.55)+.01)),cw=B.w/n,F0=D;
  const main=(x0,x1,HH,o)=>{o=o||{};const R=o.rise||rise;A.wall(b,x0,F0,x1,F0,0,HH,c,14.85,sd);A.wall(b,x1,-D,x0,-D,0,HH,c,14.7,sd,{B:HH+.4});A.wall(b,x1,F0,x1,-D,0,HH,c,14.6,sd);A.wall(b,x0,-D,x0,F0,0,HH,c,14.6,sd);A.roof(b,x0,x1,D,HH,R,sl,sd);A.endTri(b,1,x1,D,HH,R,c,14.5,sd);A.endTri(b,-1,x0,D,HH,R,c,14.5,sd);
    if(far)return;A.ledge(b,[[x0,F0],[x1,F0]],.36,HH-.28,HH+.04,T);A.ledge(b,[[x0,F0],[x1,F0]],.18,3.28,3.44,T);b.box(x0+.2,HH+R-.07,-.14,x1-.2,HH+R+.10,.14,A.LEAD);for(const s of[-1,1]){const x=s<0?x0:x1,t0=s<0?x-.06:x-.32,t1=s<0?x+.32:x+.06;o.plain?A.cope(b,'z',0,D,HH,R,t0,t1,T):A.crow(b,'z',0,D,HH,R,t0,t1,T,13);}};
  const cx=i=>-w+(i+.5)*cw,G=(x,gw,hr,gr,k,z)=>A.gablet(b,x,z||F0,H,gw,hr,gr,pit,c,sl,sd,k,far),by=(x,W,y0,y1,rf)=>{if(far)return;const P=A.bay(b,x,F0,W,.95,y0,y1,c,sd,{B:y1+1});if(rf==='lean')A.bayRoof(b,P,x,F0,y1,1.0,0,sl,sd);else if(rf)A.bayRoof(b,P,x,F0,y1,Math.min(2.6,rise*.5),pit,sl,sd);};
  const ch=(x,z,y,e,l)=>A.stack(b,x,z,y,y+e,.95,l,c,sd,far);
  if(!far)for(const[p,q,u,v]of[[-w,D,w,D],[w,-D,-w,-D],[w,D,w,-D],[-w,-D,-w,D]])A.wall(b,p,q,u,v,-f,0,A.DARK(c),14.9,sd,{v:0});
  if(!far){A.lo(b);b.box(-w,-1.5,F0-.02,w,-.07,F0+1.62,0x86817d);A.hi(b);}
  if(B.hot===0){main(-w,w,H);for(const s of[-1,1])A.turret(b,s*4.15,F0-.35,1.75,3.6,4.7,H+2.0,7.2,12,c,sl,sd,far);G(0,5.2,.8,3.0,1,F0+.02);
    for(const s of[-1,1]){G(s*11.4,6.0,.8,3.6,1);if(!far)by(s*11.4,3.0,4.3,3.9+2*3.2,'lean');G(s*7.4,1.9,1.3,1.15,0);}for(const x of[-14.4,-7.2,7.2,14.4])ch(x,0,H+rise-1.6,3.4,2.8);}
  else if(B.hot===1){main(-w,w,H,{plain:1});for(const x of[-10.2,0,10.2]){G(x,6.6,1.0,4.6,0);by(x,3.2,4.3,H-.28,0);if(!far){for(const s of[-1,1])A.spike(b,x+s*3.3,H+1.0,F0-.15,1.5,T);A.ledge(b,[[x-1.6,F0],[x-.9,F0+.95],[x+.9,F0+.95],[x+1.6,F0]],.10,H-.30,H+.55,T,false,-.12);}}
    for(const x of[-5.1,5.1]){G(x,2.0,1.35,1.2,0);}for(const x of[-14.4,-5.1,5.1,14.4])ch(x,-.6,H+rise-1.8,3.6,2.6);}
  else if(B.hot===2){main(-w,w-9,H);for(const x of[-10.9,-2.2])G(x,5.4,.8,3.2,1);G(-6.55,2.1,1.35,1.2,0);for(const x of[-10.9,-2.2])by(x,3.0,4.3,3.9+2*3.2,'lean');
    /* the tower: one floor more, and a French roof with its dormers */
    const HT=H+3.2-.3;aldFrench(b,w-9.6,w,-D-.3,F0+.55,0,HT,5.6,2.0,c,sl,sd,far);if(!far){A.wall(b,w-9.6,F0+.55,w,F0+.55,-f,0,A.DARK(c),14.9,sd,{v:0});A.ledge(b,[[w-9.6,F0+.55],[w,F0+.55]],.18,3.28,3.44,T);}
    for(const x of[w-7.3,w-2.3])A.gablet(b,x,F0+.53,HT,2.2,1.4,1.15,2.8,c,sl,sd,0,far);for(const[x,z]of[[w-9.15,F0-.6],[w-.45,F0-.6],[w-9.15,-D+.9],[w-.45,-D+.9]])ch(x,z,HT-.1,7.6,1.7);for(const x of[-14.4])ch(x,-.4,H+rise-1.6,3.3,2.8);}
  else if(B.hot===3){main(-w,w,H,{rise:D*.80});const p2=.80;for(const s of[-1,1]){A.turret(b,s*(w-1.0),F0-1.0,2.05,0,.2,H+2.2,7.0,12,c,sl,sd,far);A.gablet(b,s*8.4,F0,H,2.2,1.35,1.3,p2,c,sl,sd,0,far);}
    /* the middle stands out, with a broad stepped gable */
    A.gablet(b,0,F0+.62,H-.02,8.6,1.2,4.6,p2,c,sl,sd,1,far);A.wall(b,-4.3,F0+.62,4.3,F0+.62,0,H,c,14.85,sd);for(const s of[-1,1])s>0?A.wall(b,4.3,F0+.62,4.3,F0-.02,0,H,c,14.9,sd):A.wall(b,-4.3,F0-.02,-4.3,F0+.62,0,H,c,14.9,sd);
    if(!far){A.wall(b,-4.3,F0+.62,4.3,F0+.62,-f,0,A.DARK(c),14.9,sd,{v:0});A.ledge(b,[[-4.3,F0],[-4.3,F0+.62],[4.3,F0+.62],[4.3,F0]],.36,H-.28,H+.04,T);A.ledge(b,[[-4.3,F0],[-4.3,F0+.62],[4.3,F0+.62],[4.3,F0]],.18,3.28,3.44,T);const P=A.bay(b,0,F0+.62,3.4,.95,4.4,3.9+3*3.2,c,sd,{B:99});A.bayRoof(b,P,0,F0+.62,3.9+3*3.2,1.1,0,sl,sd);}
    for(const x of[-11.2,-4.9,4.9,11.2])ch(x,-.5,H+D*.8-1.7,3.6,2.6);}
  else{main(-w+7,w,H);for(const x of[4.6,11.6])G(x,5.0,.8,3.0,0);G(8.1,1.9,1.3,1.1,0);for(const x of[11.6])by(x,3.0,4.3,H-.28,0);by(-2.6,3.0,4.6,H-.28,1);
    /* a square tower at one end, with a pyramid on it and a little turret at each corner */
    const x0=-w,x1=-w+7.6,HT=H+4.6,zf=F0+.6,zb=zf-7.6;A.wall(b,x0,zf,x1,zf,0,HT,c,14.85,sd);A.wall(b,x1,zf,x1,zb,0,HT,c,14.6,sd);A.wall(b,x0,zb,x0,zf,0,HT,c,14.6,sd);A.wall(b,x1,zb,x0,zb,0,HT,c,14.6,sd);A.wall(b,x0,-D,x0,zb,0,H-3.2,c,14.6,sd);A.wall(b,x1,-D,x0,-D,0,H-3.2,c,14.7,sd);
    {const e=.0,F=(u,v)=>[u,v,15,sd],y=H-3.2,Y=y+4.4;b.quad([x0,y,-D],[x0,y,zb+.02],[x1,Y,zb+.02],[x1,Y,-D],sl,[F(0,0),F(9,0),F(9,8),F(0,8)],[9,9]);b.tri([x1,y,-D],[x0,y,-D],[x1,Y,-D],c,[[0,0,14.9,sd],[7.6,0,14.9,sd],[0,4.4,14.9,sd]],[9,99]);}
    const P=[[x0,zf],[x1,zf],[x1,zb],[x0,zb]],m=[(x0+x1)/2,(zf+zb)/2],E=P.map(p=>[p[0]+(p[0]===x0?.5:-.5),p[1]+(p[1]===zb?.5:-.5)]);A.slope(b,[...E,E[0]],[m],HT-.05,HT+8.2,sl,15,sd);A.lid(b,P,HT-.06,A.LEAD);
    if(!far){A.wall(b,x0,zf,x1,zf,-f,0,A.DARK(c),14.9,sd,{v:0});A.ledge(b,P,.34,HT-.34,HT+.10,T,true);A.ledge(b,P,.12,HT+.10,HT+.75,T,true,-.16);A.ledge(b,[[x0,zf],[x1,zf]],.18,3.28,3.44,T);A.spike(b,m[0],HT+8.0,m[1],1.9);}for(const[x,z]of P)A.turret(b,x+(x===x0?.35:-.35),z+(z===zb?.35:-.35),.95,HT-3.4,HT-2.3,HT+1.5,3.4,8,c,sl,sd,far);
    A.gablet(b,m[0],zf-.5,HT,2.2,1.4,1.2,2.2,c,sl,sd,0,far);for(const x of[-7.0,1.0,14.4])ch(x<-6?-6.6:x,-.5,H+rise-1.6,3.4,2.6);}
  const fz=B.hot===2?F0+.55:B.hot===3?F0+.62:F0;aldEntrance(b,h.ex,fz,5.4,T,far);b.m=M;B.fz=zc+fz;B.hH=H;
};
/* names in lights, and flags. They come with the hotels when you do */
function aldHotels(){ALDHOT.forEach((h,i)=>{const s=ALD.at[h.k];if(!s)return;const B=building(s.x,s.z,s.w,s.d,24,s.rot,false,s.y-.02,'riverhotel');Object.assign(B,{fd:2.2,hot:i,x0:s.x,z0:s.z,fl:h.fl});h.B=B;
  const A=(x,z)=>[s.x+x*s.oz+z*s.ox,s.z-x*s.ox+z*s.oz];for(const e of[-1,1]){const p=A(h.ex+e*2.45,s.d/2-.7+(i===2?.55:i===3?.62:0)+1.60);addCirc(p[0],p[1],.16,s.y-1,s.y+3.3);if(i===3){const q=A(e*(s.w/2-1),s.d/2-1.7);addCirc(q[0],q[1],2.1);}}});
  const L=ALDHOT.filter(h=>h.B);if(!L.length)return;const m=L[0].B;soon({x:m.x,z:m.z,r:2600,must:300},()=>{const g=new GB(),P=[],U=[],I=[],G=new THREE.Group();scene.add(G);
    const t=canTex(1024,128*5,(c,W)=>{L.forEach(h=>{const y=h.B.hot*128;c.fillStyle=h.bg;c.fillRect(0,y,W,128);c.strokeStyle=h.fg;c.lineWidth=5;c.strokeRect(9,y+9,W-18,110);c.fillStyle=h.fg;c.textAlign='center';c.textBaseline='middle';try{c.letterSpacing='10px';}catch(e){}let k=78;const f=['700 #px Georgia, serif','700 #px Georgia, serif','italic 700 #px Georgia, serif','700 #px Georgia, serif','900 #px Rubik, sans-serif'][h.B.hot];do c.font=f.replace('#',k);while(c.measureText(h.n).width>W*.90&&(k-=2)>20);c.fillText(h.n,W/2,y+67);});});t.anisotropy=8;
    for(const h of L){const B=h.B,c=Math.cos(B.rot),s=Math.sin(B.rot),z=B.d/2-.7+[0,0,.55,.62,0][B.hot]+1.83,W=(x,y,z)=>[B.x+x*c+z*s,B.y+.2+y,B.z-x*s+z*c],hh=.78,k=P.length/3,v=1-B.hot/5;g.at(B.x,B.y+.2,B.z,B.rot);const y0=3.10,a=2.95,X=h.ex;g.box(X-a-.05,y0-.05,z-.10,X+a+.05,y0+hh+.05,z-.02,0x2a2622,true);for(const e of[-1,1])g.box(X+e*2.2-.03,y0+.5,z-1.75,X+e*2.2+.03,y0+.56,z-.1,0x24272b,true);
      for(const[x,y,u,w]of[[-a,0,0,0],[a,0,1,0],[a,hh,1,1],[-a,hh,0,1]]){P.push(...W(X+x,y0+y,z));U.push(u,v-.2+w*.2);}I.push(k,k+1,k+2,k,k+2,k+3);if(B.hot===2){const K=P.length/3,Y=B.hH+7.6,Z=-.1;g.box(-11.2,Y-.1,Z-.12,-2.0,Y+1.25,Z-.03,0x2a2622,true);for(let q=-11;q<-1.9;q+=2.2)g.box(q-.05,Y-1.6,Z-.2,q+.05,Y,Z-.1,0x24272b,true);for(const[x,y,u,w]of[[-11.1,0,0,0],[-2.1,0,1,0],[-2.1,1.15,1,1],[-11.1,1.15,0,1]]){P.push(...W(x,Y+y,Z));U.push(u,v-.2+w*.2);}I.push(K,K+1,K+2,K,K+2,K+3);}
      const top=[B.hH+12.4,B.hH+1.5,B.hH+10.6,B.hH+1.4,B.hH+15.2][B.hot];h.fx.forEach((x,q)=>{const zf=[0,-.4,-1.5,.2,0][B.hot],pz=B.hot===0?-1:B.hot===1?B.d/2-1.4:B.hot===2?0:B.hot===3?B.d/2-1.2:B.d/2-4.4,y1=top+(B.hot===4?2.2:0),yb=B.hot===0?B.hH+6:B.hot===2?B.hH+6:B.hot===4?y1-3.2:B.hH-1,tp=B.hot===1||B.hot===3?B.hH+7.5:y1;g.tube([x,yb,pz],[x,tp,pz],.07,.045,6,0xf0ece0);g.tube([x,tp,pz],[x,tp+.14,pz],.09,.09,6,0xd8b040,true);flagFly(G,'aldmoor',(u,v)=>W(x+.06+u*2.3,tp-.15-v*1.35-.15*u*u,pz),.7);});}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setIndex(I);q.computeVertexNormals();
    G.add(new THREE.Mesh(q,worldFX(new THREE.MeshLambertMaterial({map:t}),{key:'aldhotsign',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*uNight*.95;'})));g.m=null;G.add(new THREE.Mesh(g.build(),furnMat));});}
for(const k of['vic','villa','brutal','riverhotel']){const f=MAKE[k];MAKE[k]=(b,B,r,far)=>{const o=b.fd;ALH.hi(b);f(b,B,r,far);b.fd=o;};}
/* the paving before the town hall's steps and along the front of each hotel is something to stand on (courtAt in townhall.js) */
function aldApron(x,z){for(const h of ALDHOT){const s=h.B&&ALD.at[h.k];if(!s)continue;const dx=x-s.x,dz=z-s.z;if(dx*dx+dz*dz>420)continue;const u=dx*s.oz-dz*s.ox,v=dx*s.ox+dz*s.oz-s.d/2+.7;if(Math.abs(u)<s.w/2&&v>-.1&&v<1.62)return{kind:'townhall',s:{y:s.y+(Math.abs(u-h.ex)<2&&v<1.7?.18:.11)}};}
  const s=ALD.at.hall;if(s){const dx=x-s.x,dz=z-s.z,u=dx*s.oz-dz*s.ox,v=dx*s.ox+dz*s.oz;if(Math.abs(u)<7.4&&v>11&&v<14.8)return{kind:'townhall',s:{y:s.y+.04}};}return null;}
