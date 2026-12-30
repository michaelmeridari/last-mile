/* ---------- the statue in Market Square: Claude and the team ----------
   Weathered bronze on stepped granite, at the end of Fen Bridge (ALDSTAT, js/am/aldcity.js). A tall figure wound round with a ribbon that's writing on one side and
   road on the other. It's in mid stride, but it has stopped for whoever's last: its head's turned to listen and one hand is held out behind. The other holds up a
   lamp that lights after dark. Round it, the team: the Level, the Map, the Spanner, the Nap, and the Parcel, still running up the last of the road.
     Clay          soft shapes run together and skinned: ball, cap (a limb), box, cut. skin(gb,cell,o) puts the result in a GB
     astSheet      anything thin with two sides, from a function giving its middle: all the ribbon, the map, the drawings
     astBuild()    a generator: {b bronze and stone, l what shines}. astTex() the words, the plaque and the map, as heights
     fA on every corner: how open it is (0 in a fold, 1 out in the air), how rubbed, what it is, and a number of its own. fB: where on the picture
     what it is: 0 bronze, 1 ribbon, writing side, 2 ribbon, road side, 3 off the picture sheet, 4 granite, 5 the green glass in the level
   Its own space: z out of the front, towards the bridge, y 0 on the paving. */
const AST={TOP:1.75,S:1.2,YW:-.42,L:[-.80,5.02,.80],g:null,
  /* the picture sheet, in its own dots: x,y,w,h */
  A:{plaque:[0,0,1536,1004],map:[0,1010,1000,1000],plan:[1010,1010,500,1000],l0:[1546,0,500,96],l1:[1546,100,500,96],l2:[1546,200,500,96],l3:[1546,300,500,96],l4:[1546,400,500,96],l5:[1546,500,500,130]},
  SAY:['CLAUDE AND THE TEAM','They laid the roads, put up the houses, taught the orcas where to be, and went round afterwards trying all the doors.','You will not have met them. They were generally one country ahead, building the next bit.','Put up by the two riders who asked for all of it, and rode every mile to check.','\u201cIs it finished?\u201d   \u201cNearly.\u201d'],
  WHO:['THE LEVEL','THE MAP','THE SPANNER','THE NAP','THE PARCEL']};
const astV={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),
  norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
/* turned about x, then y, then z: the rows of the matrix that turns it back again */
const astRot=q=>{if(!q)return null;const e=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(q[0]||0,q[1]||0,q[2]||0,'ZYX')).elements;return[e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10]];};
class Clay{constructor(){this.L=[];}
  put(f,c,r,k,cut){this.L.push({f,x:c[0],y:c[1],z:c[2],r,k:k||0,cut:!!cut});return this;}
  ball(c,r,k,q,cut){const[a,b,d]=Array.isArray(r)?r:[r,r,r],R=astRot(q),[cx,cy,cz]=c;return this.put((x,y,z)=>{x-=cx;y-=cy;z-=cz;if(R){const X=R[0]*x+R[1]*y+R[2]*z,Y=R[3]*x+R[4]*y+R[5]*z;z=R[6]*x+R[7]*y+R[8]*z;x=X;y=Y;}const u=x/a,v=y/b,w=z/d,k0=Math.sqrt(u*u+v*v+w*w),k1=Math.sqrt(u*u/(a*a)+v*v/(b*b)+w*w/(d*d));return k1>0?k0*(k0-1)/k1:-Math.min(a,b,d);},c,Math.max(a,b,d),k,cut);}
  cap(a,b,r0,r1,k,cut){r1=r1??r0;const ax=a[0],ay=a[1],az=a[2],bx=b[0]-ax,by=b[1]-ay,bz=b[2]-az,l2=bx*bx+by*by+bz*bz||1e-9;return this.put((x,y,z)=>{x-=ax;y-=ay;z-=az;let t=(x*bx+y*by+z*bz)/l2;t=t<0?0:t>1?1:t;const u=x-bx*t,v=y-by*t,w=z-bz*t;return Math.sqrt(u*u+v*v+w*w)-(r0+(r1-r0)*t);},[ax+bx/2,ay+by/2,az+bz/2],Math.sqrt(l2)/2+Math.max(r0,r1),k,cut);}
  /* a limb through several points, thinner or thicker as it goes */
  limb(P,R,k,k0){for(let i=1;i<P.length;i++)this.cap(P[i-1],P[i],R[i-1],R[i],i===1&&k0!==undefined?k0:k);return this;}
  box(c,h,r,k,q,cut){const R=astRot(q),[cx,cy,cz]=c,[a,b,d]=[h[0]-r,h[1]-r,h[2]-r];return this.put((x,y,z)=>{x-=cx;y-=cy;z-=cz;if(R){const X=R[0]*x+R[1]*y+R[2]*z,Y=R[3]*x+R[4]*y+R[5]*z;z=R[6]*x+R[7]*y+R[8]*z;x=X;y=Y;}const u=Math.abs(x)-a,v=Math.abs(y)-b,w=Math.abs(z)-d,U=u>0?u:0,V=v>0?v:0,Q=w>0?w:0;return Math.sqrt(U*U+V*V+Q*Q)+Math.min(0,Math.max(u,v,w))-r;},c,Math.hypot(...h),k,cut);}
  /* a ring: a round tube bent round n */
  ring(c,n,R0,r,k,sq){const N=astV.norm(n),[cx,cy,cz]=c;sq=sq||1;return this.put((x,y,z)=>{x-=cx;y-=cy;z-=cz;const h=x*N[0]+y*N[1]+z*N[2],u=x-N[0]*h,v=y-N[1]*h,w=z-N[2]*h,q=Math.sqrt(u*u+v*v+w*w)-R0;return Math.sqrt(q*q+h*h/(sq*sq))-r;},c,R0+r*Math.max(1,sq),k);}
  d(x,y,z){let d=1e3;const L=this.L;for(let i=0;i<L.length;i++){const p=L[i],u=x-p.x,v=y-p.y,w=z-p.z,far=Math.sqrt(u*u+v*v+w*w)-p.r;if(p.cut){if(far>-d+p.k&&far>p.k)continue;const e=-p.f(x,y,z),k=p.k;let m=d>e?d:e;if(k){const h=k-Math.abs(d-e);if(h>0)m+=h*h/(4*k);}d=m;}
      else{if(far>d+p.k)continue;const e=p.f(x,y,z),k=p.k;let m=d<e?d:e;if(k){const h=k-Math.abs(d-e);if(h>0)m-=h*h/(4*k);}d=m;}}return d;}
  /* a net drawn tight round it. o: {s,at the scale and place, kind, rub [[x,y,z,r]..], id, tint, ao how deep to look for folds, lo: stop under this height} */
  skin(gb,cell,o){for(const _ of this.skinning(gb,cell,o));return gb;}
  *skinning(gb,cell,o){o=o||{};let T=performance.now();const late=()=>performance.now()-T>5&&(T=0,true);let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(const p of this.L){if(p.cut)continue;x0=Math.min(x0,p.x-p.r);y0=Math.min(y0,p.y-p.r);z0=Math.min(z0,p.z-p.r);x1=Math.max(x1,p.x+p.r);y1=Math.max(y1,p.y+p.r);z1=Math.max(z1,p.z+p.r);}
    const g=cell*2;x0-=g;y0-=g;z0-=g;const B=4,nx=(Math.ceil((x1+g-x0)/cell/B)+1)*B,ny=(Math.ceil((y1+g-y0)/cell/B)+1)*B,nz=(Math.ceil((z1+g-z0)/cell/B)+1)*B,X=nx+1,XY=X*(ny+1),D=new Float32Array(XY*(nz+1)).fill(9),live=[],reach=cell*B*.87*1.5+cell;
    for(let c=0;c<nz;c+=B)for(let b=0;b<ny;b+=B)for(let a=0;a<nx;a+=B){const m=this.d(x0+(a+B/2)*cell,y0+(b+B/2)*cell,z0+(c+B/2)*cell);if(Math.abs(m)>reach){if(m<0)for(let k=c;k<=c+B;k++)for(let j=b;j<=b+B;j++)for(let i=a;i<=a+B;i++){const q=i+j*X+k*XY;if(D[q]===9)D[q]=-9;}continue;}live.push(a,b,c);if(late()){yield;T=performance.now();}}
    for(let l=0;l<live.length;l+=3){if(late()){yield;T=performance.now();}for(let k=live[l+2];k<=live[l+2]+B;k++)for(let j=live[l+1];j<=live[l+1]+B;j++)for(let i=live[l];i<=live[l]+B;i++){const q=i+j*X+k*XY;if(Math.abs(D[q])===9)D[q]=this.d(x0+i*cell,y0+j*cell,z0+k*cell);}}
    const V=new Map(),C=o.C||_astW,s=o.s||1,at=o.at||[0,0,0],k0=gb.k,ao=o.ao||.06,id=o.id||0,kind=o.kind||0,self=this,E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],off=[0,1,X,X+1,XY,XY+1,XY+X,XY+X+1],v=new Float64Array(8);
    for(let l=0;l<live.length;l+=3){if(late()){yield;T=performance.now();}for(let k=live[l+2];k<live[l+2]+B;k++)for(let j=live[l+1];j<live[l+1]+B;j++)for(let i=live[l];i<live[l]+B;i++){const q=i+j*X+k*XY;let m=0;for(let n=0;n<8;n++){v[n]=D[q+off[n]];if(v[n]<0)m|=1<<n;}if(m===0||m===255)continue;
      let a=0,b=0,c=0,n=0;for(const[e,f]of E){if((v[e]<0)===(v[f]<0))continue;const t=v[e]/(v[e]-v[f]),e0=e&1,e1=e>>1&1,e2=e>>2,f0=f&1,f1=f>>1&1,f2=f>>2;a+=e0+(f0-e0)*t;b+=e1+(f1-e1)*t;c+=e2+(f2-e2)*t;n++;}
      let x=x0+(i+a/n)*cell,y=y0+(j+b/n)*cell,z=z0+(k+c/n)*cell;const h=cell*.6,gr=()=>{let gx=self.d(x+h,y,z)-self.d(x-h,y,z),gy=self.d(x,y+h,z)-self.d(x,y-h,z),gz=self.d(x,y,z+h)-self.d(x,y,z-h);const r=Math.hypot(gx,gy,gz)||1;return[gx/r,gy/r,gz/r];};let N=gr();const e=clamp(this.d(x,y,z),-cell*.4,cell*.4);x-=N[0]*e;y-=N[1]*e;z-=N[2]*e;N=gr();
      let oc=0;for(const[t,w]of[[.35,.5],[1,.35],[2.2,.25]]){const r=ao*t;oc+=w*clamp(1-this.d(x+N[0]*r,y+N[1]*r,z+N[2]*r)/r,0,1);}
      let rb=0;for(const u of o.rub||[])rb=Math.max(rb,smooth(u[3],u[3]*.45,Math.hypot(x-u[0],y-u[1],z-u[2])));
      V.set(q,gb.v(at[0]+x*s,at[1]+y*s,at[2]+z*s,N[0],N[1],N[2],C,[1-clamp(oc,0,1),rb,kind,id],GB.Z2));}}
    const F=(a,b,c,d,f)=>{if(a===undefined||b===undefined||c===undefined||d===undefined)return;f?gb.i.push(a,b,c,a,c,d):gb.i.push(a,c,b,a,d,c);};
    for(const q of V.keys()){const a=D[q]<0;if(a!==D[q+1]<0)F(V.get(q-X-XY),V.get(q-XY),V.get(q),V.get(q-X),a);if(a!==D[q+X]<0)F(V.get(q-1-XY),V.get(q-1),V.get(q),V.get(q-XY),a);if(a!==D[q+XY]<0)F(V.get(q-1-X),V.get(q-X),V.get(q),V.get(q-1),a);}
    return gb;}}
const _astW=new THREE.Color(1,1,1);
/* thin things. P(u,v): the middle of it, u 0 to 1 along, v -1 to 1 across. o: {n,m, t thick, f,b what the two sides are, U(u) and uv:[..] where on the picture, cav(u,v), rub(u,v), id} */
function astSheet(gb,P,o){for(const _ of astSheeting(gb,P,o));return gb;}
function*astSheeting(gb,P,o){let T=performance.now();const n=o.n,m=o.m,t=o.t||.02,G=[],V=astV,w=m+1;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const v=-Math.cos(j/m*Math.PI);G.push([P(i/n,o.even?j/m*2-1:v),o.even?j/m*2-1:v]);if(j===m&&performance.now()-T>5){yield;T=performance.now();}}
  const Q=(i,j)=>G[clamp(i,0,n)*w+clamp(j,0,m)][0],N=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=V.sub(Q(i+1,j),Q(i-1,j)),b=V.sub(Q(i,j+1),Q(i,j-1));N.push(V.norm(V.cross(a,b)));}
  for(const s of[1,-1]){const k=gb.k,kind=s>0?o.f:o.b;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const q=i*w+j,[p,v]=G[q],nn=N[q],e=Math.pow(Math.abs(v),10),th=t/2*(1-e*.95),b=V.norm(V.sub(Q(i,j+1),Q(i,j-1))),nm=V.norm(V.add(V.mul(nn,s*(1-e*.6)),V.mul(b,Math.sign(v)*e*.8))),u=i/n,uv=o.uv?o.uv(u,v,s):[(o.U?o.U(u):u),v*.5+.5];
      gb.v(p[0]+nn[0]*th*s,p[1]+nn[1]*th*s,p[2]+nn[2]*th*s,nm[0],nm[1],nm[2],_astW,[o.cav?o.cav(u,v,s):.8,o.rub?o.rub(u,v,s):0,kind||0,o.id||0],uv);
      if(i&&j){const c=k+q,a=c-w-1,b_=c-w,d=c-1;s>0?gb.i.push(a,c,b_,a,d,c):gb.i.push(a,b_,c,a,c,d);}}}
  /* the two ends */for(const i of[0,n]){for(let j=0;j<m;j++){const a=G[i*w+j],b=G[i*w+j+1],na=N[i*w+j],nb=N[i*w+j+1],h=v=>t/2*(1-Math.pow(Math.abs(v),10)*.95),A=[V.add(a[0],V.mul(na,h(a[1]))),V.add(b[0],V.mul(nb,h(b[1]))),V.sub(b[0],V.mul(nb,h(b[1]))),V.sub(a[0],V.mul(na,h(a[1])))];if(!i)A.reverse();gb.quad(...A,_astW,[0,1,2,3].map(()=>[.8,.2,0,0]));}}return gb;}
/* a smooth line through points of any number of figures */
function astLine(K){const n=K.length-1;return u=>{const f=clamp(u,0,1)*n,i=Math.min(n-1,Math.floor(f)),t=f-i,a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(n,i+2)];return b.map((_,q)=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t));};}
/* a loose ribbon. K: [x,y,z, which way across x,y,z, how wide] all along it. curl: how far the edges turn up */
function astRibbon(gb,K,o){const L=astLine(K),V=astV;let len=0,p=L(0);const at=[0];for(let i=1;i<=60;i++){const q=L(i/60);len+=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);at.push(len);p=q;}
  const S=u=>{const f=u*60,i=Math.min(59,Math.floor(f));return lerp(at[i],at[i+1],f-i);},wd=K[0][6];
  return astSheet(gb,(u,v)=>{const q=L(u),a=L(Math.max(0,u-.01)),b=L(Math.min(1,u+.01)),T=V.norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);let W=[q[3],q[4],q[5]];W=V.norm(V.sub(W,V.mul(T,V.dot(W,T))));const N=V.cross(T,W),h=q[6]/2,c=(o.curl||0)*h*(v*v-.4)+(o.wave||0)*Math.sin(u*len*5+v*1.3)*.5*(.3+Math.abs(v));return[q[0]+W[0]*v*h+N[0]*c,q[1]+W[1]*v*h+N[1]*c,q[2]+W[2]*v*h+N[2]*c];},{n:Math.ceil(len/(o.step||.05)),m:o.m||10,U:u=>(o.u0||0)+S(u)/wd,...o});}

/* ================= the pictures: white stands up, black lies low ================= */
function astTex(){const fit=(c,s,w,px,f)=>{do c.font=f.replace('#',px);while(c.measureText(s).width>w&&--px>8);return px;};
  /* the ribbon's words: three lines that join up with themselves */
  const strip=canTex(2048,256,(c,W,H)=>{c.fillStyle='#000';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='left';
    ['and the road went over the moor, and nobody had drawn it yet, so we did  \u00b7  ','is it finished  \u00b7  nearly  \u00b7  try that door again  \u00b7  it opens  \u00b7  now the other one  \u00b7  ','keep left  \u00b7  mind the step  \u00b7  the sea goes here  \u00b7  somebody hold the ladder  \u00b7  '].forEach((s,i)=>{c.save();c.font='italic 700 62px Georgia, serif';const w=c.measureText(s).width;c.translate(0,52+i*76);c.scale(W/w,1);c.fillText(s,0,0);c.restore();});c.fillRect(0,4,W,7);c.fillRect(0,H-11,W,7);});
  strip.wrapS=THREE.RepeatWrapping;strip.anisotropy=8;
  const sheet=canTex(2048,2048,(c,W,H)=>{c.fillStyle='#000';c.fillRect(0,0,W,H);const A=AST.A,box=(k,f)=>{const[x,y,w,h]=A[k];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);f(w,h);c.restore();};c.fillStyle=c.strokeStyle='#fff';c.textBaseline='middle';
    box('plaque',(w,h)=>astPlaque(c,w,h,'#fff'));
    /* the map the Map has: this city, as it is */
    box('map',(w,h)=>{const X=x=>(x-15500)/2900*w,Y=z=>(z+8450)/2900*h;c.lineCap=c.lineJoin='round';c.strokeStyle='#fff';if(typeof RIVERS!=='undefined'){c.globalAlpha=.45;for(const r of RIVERS){if(!r.pts)continue;c.lineWidth=Math.max(8,(r.hw||10)*2/2900*w);c.beginPath();r.pts.forEach((p,i)=>i?c.lineTo(X(p.x??p[0]),Y(p.z??p[1])):c.moveTo(X(p.x??p[0]),Y(p.z??p[1])));c.stroke();}c.globalAlpha=1;}
      if(typeof ROADS!=='undefined')for(const r of ROADS){if(!r.pts||!r.pts.some(p=>p.x>15400&&p.x<18500&&p.z>-8500&&p.z<-5400))continue;c.lineWidth=r.cls==='street'?7:12;c.beginPath();r.pts.forEach((p,i)=>i?c.lineTo(X(p.x),Y(p.z)):c.moveTo(X(p.x),Y(p.z)));c.stroke();}
      c.lineWidth=9;c.strokeRect(20,20,w-40,h-40);c.fillStyle='#000';c.fillRect(56,h-172,430,112);c.fillStyle='#fff';c.lineWidth=5;c.strokeRect(56,h-172,430,112);c.textAlign='left';c.font='700 62px Georgia, serif';c.fillText('ALDBURY',78,h-114);
      {const x=X(ALDSTAT.x),y=Y(ALDSTAT.z);c.fillStyle='#000';c.beginPath();c.arc(x,y,46,0,7);c.fill();c.fillStyle='#fff';c.lineWidth=11;for(const s of[-1,1]){c.beginPath();c.moveTo(x-26,y-26*s);c.lineTo(x+26,y+26*s);c.stroke();}}});
    /* a drawing nobody has finished */
    box('plan',(w,h)=>{c.lineWidth=7;c.strokeRect(24,24,w-48,h-48);c.strokeRect(70,90,360,300);c.beginPath();for(const[a,b,d,e]of[[70,240,250,240],[250,90,250,390],[340,390,340,300],[340,300,430,300]]){c.moveTo(a,b);c.lineTo(d,e);}c.stroke();c.beginPath();c.arc(250,240,70,0,1.57);c.stroke();for(const x of[140,360]){c.beginPath();c.arc(x,640,78,0,7);c.stroke();c.beginPath();c.arc(x,640,20,0,7);c.stroke();}c.lineWidth=12;c.beginPath();c.moveTo(140,640);c.lineTo(210,560);c.lineTo(310,560);c.lineTo(360,640);c.moveTo(210,560);c.lineTo(250,640);c.lineTo(140,640);c.moveTo(310,560);c.lineTo(290,500);c.stroke();c.textAlign='left';c.font='italic 700 46px Georgia, serif';c.fillText('door goes here?',72,800);c.fillText('ask Nap',72,860);});
    AST.WHO.forEach((s,i)=>box('l'+i,(w,h)=>{c.lineWidth=5;c.strokeRect(7,7,w-14,h-14);c.textAlign='center';fit(c,s,w-60,54,'700 #px Georgia, serif');c.fillText(s,w/2,h/2+3);}));
    box('l5',(w,h)=>{c.lineWidth=5;c.strokeRect(7,7,w-14,h-14);c.textAlign='center';c.font='700 48px Georgia, serif';c.fillText('THE BUG',w/2,44);c.font='italic 700 36px Georgia, serif';c.fillText('Still at large',w/2,92);});});
  sheet.anisotropy=8;return{strip,sheet};}
/* the plaque's own lettering, on the plinth and on the screen */
function astPlaque(c,w,h,ink){const S=AST.SAY,k=w/1536;c.save();c.scale(k,k);c.strokeStyle=c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.lineWidth=9;c.strokeRect(20,20,1496,964);c.lineWidth=3;c.strokeRect(38,38,1460,928);for(const x of[74,1462])for(const y of[74,930]){c.beginPath();c.arc(x,y,15,0,7);c.fill();}
  c.font='700 92px Georgia, serif';c.fillText(S[0],768,132);c.fillRect(560,196,416,5);
  let y=268;const para=(s,f,lh,gap)=>{c.font=f;let l='';for(const q of s.split(' ')){if(l&&c.measureText(l+' '+q).width>1300){c.fillText(l,768,y);y+=lh;l=q;}else l=l?l+' '+q:q;}c.fillText(l,768,y);y+=lh+gap;};
  para(S[1],'700 60px Georgia, serif',70,22);para(S[2],'700 60px Georgia, serif',70,22);para(S[3],'700 60px Georgia, serif',70,22);c.font='italic 700 66px Georgia, serif';c.fillText(S[4],768,900);c.restore();}

/* ================= the bronze ================= */
function astMat(){const T=AST.T=AST.T||astTex(),R=k=>{const[x,y,w,h]=AST.A[k];return`vec4(${[x/2048,1-(y+h)/2048,w/2048,h/2048].map(q=>q.toFixed(5)).join(',')})`;};
  return worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0xffffff,shininess:30}),{key:'ast',uniforms:{uStrip:{value:T.strip},uSheet:{value:T.sheet}},
  vert:'attribute vec4 fA;attribute vec2 fB;varying vec4 vF;varying vec2 vU;varying vec3 vLP,vLN;',vertMain:'vF=fA;vU=fB;vLP=position;vLN=normal;',frag:'uniform sampler2D uStrip,uSheet;varying vec4 vF;varying vec2 vU;varying vec3 vLP,vLN;',
  color:`float aK=floor(vF.z+.5),aH=0.,aShine=0.,aMet=1.,aWet=uRain;vec3 aN=normalize(vLN);
   if(aK==1.)aH=texture2D(uStrip,vec2(vU.x*.125,vU.y)).r;
   else if(aK==2.){float v=abs(vU.y-.5)*2.,w=fwidth(vU.y)*2.;aH=max(smoothstep(.05+w,.05,abs(v-.86)),smoothstep(.06+w,.06,v)*smoothstep(.0,.03,.27-abs(fract(vU.x*1.1)-.5)));}
   else if(aK==3.)aH=texture2D(uSheet,vU).r;
   if(aK==4.){/* granite: speckled, a little pink, with green tears under the bronze */aMet=0.;vec2 w=abs(aN.y)>.7?vLP.xz:abs(aN.x)>abs(aN.z)?vLP.zy:vLP.xy;float f=smoothstep(.022,.004,max(fwidth(w.x),fwidth(w.y))),s=vn(w*150.+3.)*.62+vn(w*71.)*.38,q=vn(w*96.+40.)*.6+vn(w*43.+9.)*.4,e3=vn(w*58.+70.);
     vec3 c=vec3(.50,.465,.455)*(.90+.18*vn(w*2.3))*mix(.84,1.,f);c=mix(c,vec3(.66,.49,.44),smoothstep(.55,.72,e3)*.42*f);c=mix(c,vec3(.76,.73,.71),smoothstep(.60,.70,q)*.62*f);c=mix(c,vec3(.16,.16,.18),smoothstep(.62,.70,s)*.82*f);
     float dr=smoothstep(.52,.86,vn(vec2(w.x*9.,w.y*.7))*.75+.35*vn(vec2(w.x*31.,w.y*1.4)));if(abs(aN.y)<.6)c=mix(c,vec3(.36,.52,.45),dr*.55*smoothstep(.75,1.7,vLP.y));else c=mix(c,vec3(.38,.53,.46),smoothstep(.45,.8,vn(w*3.1))*.42*smoothstep(1.6,1.74,vLP.y));
     float dirt=smoothstep(.09,.0,vLP.y)+.55*smoothstep(.07,.0,abs(vLP.y-.35))+.55*smoothstep(.07,.0,abs(vLP.y-.66));c*=1.-.38*min(1.,dirt*(.6+.6*vn(w*7.)));diffuseColor.rgb=c*(1.-uRain*.34)*mix(.55,1.,vF.x);}
   else if(aK==5.){aMet=.3;diffuseColor.rgb=vec3(.38,.75,.30);aShine=1.;}
   else{float up=aN.y,n1=vn(vLP.xy*3.1+vLP.z*2.3),n2=vn(vLP.zy*11.+vLP.x*7.),st=vn(vec2(vLP.x*13.+vLP.z*9.,vLP.y*1.1)),open=vF.x;
     float green=smoothstep(.34,.98,(1.-open)*1.0+n1*.42+st*.44*(1.-abs(up))+max(up,0.)*.20+n2*.16-.14);aShine=clamp(vF.y*.72+aH*(.60+.2*n2),0.,1.);if(aK>0.)green=mix(max(green,.38+.4*n1),green*.12,aH);green*=1.-.93*vF.y;
     vec3 br=mix(vec3(.20,.125,.070),vec3(.40,.265,.145),clamp(open*.8+n2*.35-.1,0.,1.));br=mix(br,vec3(.80,.59,.29),aShine*.85);vec3 pa=mix(vec3(.25,.42,.36),vec3(.50,.68,.59),n2*.7+st*.35);
     diffuseColor.rgb=mix(br,pa,green)*mix(.42,1.,smoothstep(0.,.75,open));aMet=1.-green*.82;if(aK>0.)diffuseColor.rgb*=mix(.62,1.12,aH);aWet*=.6;}`,
  emissive:`{if(aK>0.&&aK<4.){/* the raised parts catch the light on their edges */vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1),k=.0045;vec3 g=sign(dt)*(dFdx(aH)*r1+dFdy(aH)*r2)*k;normal=normalize(abs(dt)*normal-g);}
   vec3 vD=normalize(vViewPosition),rw=inverseTransformDirection(reflect(-vD,normal),viewMatrix),nw=inverseTransformDirection(normal,viewMatrix);float fr=pow(1.-max(dot(vD,normal),0.),4.);
   /* what it sees of the sky and the paving */
   vec3 sk=vec3(.6),gr=vec3(.2);
   #if NUM_HEMI_LIGHTS>0
    sk=hemisphereLights[0].skyColor;gr=hemisphereLights[0].groundColor;
   #endif
   float hz=smoothstep(-.12,.16,rw.y);vec3 en=mix(gr*.8+sk*.16,sk*(1.15-.35*rw.y),hz)+sk*.55*exp(-pow((rw.y-.10)*7.,2.));en*=1.-.38*uRain;float gl=aMet*(.42+.75*aShine)*mix(.45,1.,vF.x)+(1.-aMet)*(.03+uRain*.16)+fr*.22;
   totalEmissiveRadiance+=en*gl*mix(vec3(.75),diffuseColor.rgb*1.9+.05,aMet);
   specularStrength=(aMet*(.24+.62*aShine)+(1.-aMet)*(.05+.35*uRain))*mix(.4,1.,vF.x);
   /* after dark: its own lamp, and four small lights let into the step */
   if(uNight>.01){vec3 d=vec3(${AST.L.map(q=>q.toFixed(3)).join(',')})-vLP;float r=length(d);d/=r;vec3 nl=normalize(vLN);float lam=max(dot(nl,d)*.86+.14,0.);vec3 am=vec3(1.,.70,.36);
     totalEmissiveRadiance+=(diffuseColor.rgb*1.25+.02)*am*uNight*lam*3.5/(r*r*.62+.70)*mix(.45,1.,vF.x);
     vec2 o=normalize(vLP.xz+1e-4);float side=max(dot(nl.xz,o),0.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.80,.56)*uNight*(.27+.78*side+.60*max(-nl.y,0.))*mix(.62,1.,smoothstep(7.,1.,vLP.y))*mix(.35,1.,vF.x);}}`});}

/* ================= the figure ================= */
/* its gown, in rings: how high, the middle (x,z), how wide, how deep. In figure units: AST.S of these to a metre and a bit */
const AST_G=[[-.02,.03,-.05,.47,.80],[.25,.03,-.05,.425,.69],[.6,.03,-.03,.355,.52],[1.0,.015,.01,.288,.37],[1.38,0,.045,.250,.262],[1.68,-.005,.075,.196,.182],[1.95,-.01,.10,.235,.19],[2.2,-.01,.125,.262,.185],[2.4,0,.145,.215,.15],[2.56,.005,.16,.115,.115],[2.72,.012,.175,.084,.088],[2.9,.02,.185,.07,.07]];
const astRing=(()=>{const L=astLine(AST_G);return y=>{let a=0,b=1;for(let i=0;i<18;i++){const m=(a+b)/2;if(L(m)[0]<y)a=m;else b=m;}return L((a+b)/2);};})();
const _astRg=[];for(let i=0;i<=300;i++)_astRg.push(astRing(-.02+i*.01));
function astGown(x,y,z){const q=_astRg[clamp(Math.round((y+.02)*100),0,300)],u=x-q[1],w=z-q[2],a=Math.atan2(u,w),k=smooth(1.75,.15,y),f=k*(.030*Math.sin(a*8+1.6*Math.sin(y*1.9+a))+.018*Math.sin(a*13-y*2.6)),A=q[3]+f,B=q[4]+f*1.2,r=Math.sqrt(u*u/(A*A)+w*w/(B*B)),g=Math.sqrt(u*u/(A*A*A*A)+w*w/(B*B*B*B));return Math.max(r>1e-4?r*(r-1)/g*.8:-A*.5,y-2.88,.02-y);}
function astBody(){const c=new Clay();c.put(astGown,[0,1.45,0],1.75,0);
  /* the knee that's going forward, under the cloth; the boots */
  c.cap([.12,1.25,.16],[.15,.82,.50],.15,.115,.16);c.cap([.15,.82,.50],[.165,.30,.66],.115,.10,.16);c.cap([-.12,1.1,-.05],[-.14,.5,-.46],.14,.10,.16);
  const boot=(a,t,h)=>{c.cap(a,h,.078,.085,.03);c.cap(h,t,.088,.080,.05);c.ball(astV.add(t,[0,.004,.03]),[.088,.070,.10],.04);};
  boot([.165,.34,.67],[.18,.075,.98],[.165,.10,.70]);boot([-.14,.42,-.60],[-.14,.075,-.50],[-.14,.22,-.70]);c.cap([.165,.024,.70],[.18,.024,1.00],.086,.092,.012);c.box([.17,-.045,.85],[.2,.045,.4],0,.004,null,true);c.box([-.14,.022,-.47],[.095,.018,.13],.014,.008);
  /* arms: one up with the lamp, one held out behind for whoever's last */
  c.limb([[-.21,2.33,.13],[-.55,2.52,.36],[-.655,3.06,.60]],[.108,.082,.060],.05,.12);c.limb([[.21,2.31,.12],[.545,1.93,-.10],[.80,1.70,-.50]],[.108,.080,.060],.05,.12);
  /* wide cuffs */c.cap([-.60,2.76,.47],[-.645,3.00,.575],.070,.122,.05);c.cap([-.59,2.66,.40],[-.63,2.90,.47],.05,.085,.07);c.ball([-.655,3.075,.608],[.092,.05,.092],.02,[.42,0,.1],true);c.cap([-.655,3.0,.58],[-.662,3.12,.625],.058,.052,.02);
  c.cap([.64,1.84,-.24],[.775,1.722,-.455],.070,.118,.05);c.cap([.60,1.80,-.18],[.755,1.60,-.42],.055,.075,.09);c.ball([.822,1.683,-.535],[.085,.085,.05],.02,[.35,-.95,0],true);c.cap([.78,1.72,-.47],[.86,1.65,-.59],.056,.050,.02);
  /* the head: no face, only the way it's held. A nod of a brow, so you know which way it's looking: down and back, at the Parcel */
  c.cap([.005,2.50,.16],[.035,2.76,.205],.092,.072,.05);{const W=AST.head;c.ball(W(0,.012,-.012),[.166,.186,.170],.03,AST.HQ);c.ball(W(0,-.072,.040),[.126,.112,.120],.08,AST.HQ);/* the team's ears, only bigger */for(const x of[-1,1])c.ball(W(x*.160,-.022,-.006),[.022,.050,.038],.018,AST.HQ);}
  /* a cowl, in folds, and the clasp */
  c.ring([.016,2.645,.175],[.07,1,.30],.140,.050,.03,1.3);c.ring([.0,2.525,.145],[-.12,1,.18],.205,.060,.03,1.35);c.ring([-.005,2.405,.13],[.09,1,.08],.275,.056,.035,1.5);
  c.ball([.02,2.44,.365],[.05,.05,.028],.01,[-.3,0,0]);
  return c;}
/* a hand: the wrist, which way the fingers go, which way the palm looks. bend 0 open, 1 shut; mir: a left one */
function astHand(c,p,f,n,s,bend,mir){const V=astV;f=V.norm(f);n=V.norm(V.sub(n,V.mul(f,V.dot(n,f))));const r=V.mul(V.cross(f,n),mir?-1:1),P=(a,b,d)=>V.add(p,V.add(V.mul(f,a*s),V.add(V.mul(r,b*s),V.mul(n,d*s))));
  c.cap(P(0,0,0),P(.05,0,0),.040*s,.044*s,.03*s);for(const b of[-.034,-.012,.012,.034])c.cap(P(.035,b*.8,.004),P(.115,b,.006),.026*s,.024*s,.022*s);
  [[-.039,.062,.9],[-.013,.075,1],[.013,.072,.97],[.038,.056,.86]].forEach(([b,l,w],i)=>{let q=P(.118,b,.004),a=.10+bend*.95+(bend<.5?i*.05:0);const sp=(1-bend)*b*1.6;let last=q;for(let k=0;k<3;k++){const L=l*[.62,.46,.36][k];const u=V.norm(V.add(V.mul(f,Math.cos(a)),V.add(V.mul(n,Math.sin(a)),V.mul(r,sp))));q=V.add(last,V.mul(u,L*s));c.cap(last,q,(.0195-.0016*k)*w*s,(.0180-.0018*k)*w*s,.007*s);last=q;a+=.18+bend*1.0;}});
  {const a=P(.03,-.036,.012),b=P(.070,-.072-.004*(1-bend),.026+.02*bend),d=P(.112-.02*bend,-.078+.05*bend,.044+.028*bend);c.cap(a,b,.025*s,.021*s,.018*s);c.cap(b,d,.021*s,.016*s,.007*s);}return P;}
const astWay=(q,at)=>{const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(q[0],q[1],q[2],'ZYX')),v=new THREE.Vector3();return(x,y,z)=>{v.set(x,y,z).applyMatrix4(M);return[at[0]+v.x,at[1]+v.y,at[2]+v.z];};};
AST.HQ=[.20,.80,-.20];AST.head=astWay(AST.HQ,[.050,2.925,.215]);
const astFig=(x,y,z)=>[x*AST.S,AST.TOP+y*AST.S,z*AST.S];
/* where the ribbon lies on the gown at an angle and a height. off: how far out */
/* one that doesn't mind the creases */
function astOver(a,y,off){const q=_astRg[clamp(Math.round((y+.02)*100),0,300)];let r=0;for(const e of[-.24,-.12,0,.12,.24]){const p=astOn(a+e,y,0);r+=Math.hypot(p[0]-q[1],p[2]-q[2])*[.12,.22,.32,.22,.12][Math.round(e/.12+2)];}{const p=astOn(a,y,0);r=Math.max(r,Math.hypot(p[0]-q[1],p[2]-q[2])-.012);}return[q[1]+Math.sin(a)*(r+off),y,q[2]+Math.cos(a)*(r+off)];}
function astOn(a,y,off){const q=_astRg[clamp(Math.round((y+.02)*100),0,300)],s=Math.sin(a),c=Math.cos(a);let r=1.0;for(let i=0;i<26;i++){const d=AST.body.d(q[1]+s*r,y,q[2]+c*r);if(d<.003)break;r-=d*.85;}return[q[1]+s*(r+off),y,q[2]+c*(r+off)];}

/* ================= the team ================= */
/* one of them, from where its joints are. j: hip, chest, head [x,y,z], look [tip,turn,lean], and l and r of each: hand, elbow, knee, foot, toe */
function astImp(j){const c=new Clay(),V=astV,s=.40;const up=V.norm(V.sub(j.chest,j.hip));
  c.cap(j.hip,j.chest,.118,.080,.05);c.ball(V.add(j.hip,V.mul(up,-.045)),[.132,.075,.122],.05,j.tilt);c.ball(V.add(j.hip,V.add(V.mul(up,.02),j.belly||[0,0,.04])),[.105,.10,.09],.05);
  for(const e of['l','r']){const q=j[e],x=e==='l'?1:-1,h=V.add(j.hip,j.lat?V.mul(j.lat,x*.055):[x*.055,-.03,0]),sh=V.add(j.chest,V.add(V.mul(up,.012),V.mul(j.lat||[1,0,0],x*.072)));c.limb([h,q.knee,q.foot],[.062,.050,.040],.02,.05);
    c.cap(q.foot,V.add(q.foot,V.mul(V.sub(q.toe,q.foot),.1)),.050,.052,.012);c.cap(q.foot,q.toe,.046,.052,.02);c.limb([sh,q.elbow,q.hand],[.046,.041,.036],.02,.045);const d=V.norm(V.sub(q.hand,q.elbow));c.cap(V.sub(q.hand,V.mul(d,.030)),V.sub(q.hand,V.mul(d,.012)),.044,.046,.006);c.ball(V.add(q.hand,V.mul(d,.022)),.037,.012);
    const t=q.thumb||[-x*.6,.5,.3];c.cap(V.add(q.hand,V.mul(d,.012)),V.add(q.hand,V.add(V.mul(d,.030),V.mul(V.norm(t),.046))),.017,.014,.012);}
  c.cap(j.chest,j.head,.050,.050,.03);const H=j.head;c.ball(H,[.118,.134,.118],.03,j.look);c.ball(j.at(0,-.035,.045),[.080,.066,.075],.05,j.look);
  /* ears, for listening */for(const x of[-1,1])if(!j.noear)c.ball(j.at(x*.113,-.012,-.005),[.016,.034,.026],.012,j.look);return c;}
/* from the head's own space: x its left, y up, z where its face would be */
function astHead(j){const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(j.look[0],j.look[1],j.look[2],'ZYX')),v=new THREE.Vector3();j.at=(x,y,z)=>{v.set(x,y,z).applyMatrix4(M);return[j.head[0]+v.x,j.head[1]+v.y,j.head[2]+v.z];};j.dir=(x,y,z)=>{v.set(x,y,z).applyMatrix4(M);return[v.x,v.y,v.z];};return j;}
/* a scarf: the same ribbon, cut short. P: where it goes after the neck */
function astScarf(c,b,j,P){const n=astV.mix(j.chest,j.head,.36),u=astV.norm(astV.sub(j.head,j.chest));c.ring(n,u,.062,.024,.006,1.25);astRibbon(b,P.map(p=>[...p,.085]),{f:1,b:2,t:.014,m:6,step:.03,wave:.012,rub:()=>.15});}
const AST_IMP={
  /* sighting along a spirit level, to see whether the plinth's straight. It is. That's the bubble, in the middle */
  level(b){const j=astHead({hip:[0,.225,-.10],chest:[0,.335,.045],head:[.02,.455,.150],look:[.06,0,-.26],belly:[0,-.02,.05],l:{knee:[.115,.17,.085],foot:[.10,.05,.02],toe:[.115,.045,.10],elbow:[.165,.31,.12],hand:[.115,.335,.215],thumb:[0,1,.2]},r:{knee:[-.11,.12,-.16],foot:[-.10,.055,-.30],toe:[-.11,.042,-.225],elbow:[-.18,.25,.08],hand:[-.125,.335,.20],thumb:[.2,1,.2]}}),c=astImp(j);
    /* a flat cap */c.ball(j.at(0,.085,-.012),[.130,.050,.135],.012,j.look);c.ball(j.at(0,.062,.115),[.085,.014,.062],.012,[j.look[0]+.22,0,j.look[2]]);c.ball(j.at(0,.135,-.012),.013,.01);
    /* a pencil behind the ear */c.cap(j.at(.125,.03,-.08),j.at(.128,.045,.09),.0075,.0075,.002);
    astScarf(c,b,j,[[-.03,.39,.02,0,1,.1],[-.09,.36,-.08,0,1,.3],[-.13,.27,-.17,.4,.9,.2],[-.15,.17,-.21,.7,.6,.2]]);return[c,[[...j.at(0,.10,0),.10]]];},
  /* sat on the edge with its boots over the side, and a map that came out longer than expected */
  map(b){const j=astHead({hip:[0,.115,-.03],chest:[0,.285,-.045],head:[.035,.462,.015],look:[.50,.10,-.20],l:{knee:[.085,.115,.175],foot:[.095,-.055,.205],toe:[.115,-.085,.275],elbow:[.185,.225,.05],hand:[.225,.315,.225],thumb:[0,1,.5]},r:{knee:[-.085,.115,.175],foot:[-.095,-.085,.200],toe:[-.110,-.125,.262],elbow:[-.185,.235,.05],hand:[-.225,.315,.225],thumb:[0,1,.5]}}),c=astImp(j);
    /* a sun hat, for a city in the rain */c.ball(j.at(0,.070,-.01),[.205,.020,.205],.02,[j.look[0]+.06,0,j.look[2]]);c.ball(j.at(0,.110,-.01),[.108,.080,.108],.018,j.look);c.ring(j.at(0,.088,-.01),j.dir(0,1,0),.104,.013,.004,1.3);
    c.cap([-.275,.335,.245],[.275,.335,.245],.017,.017,0);for(const x of[-.285,.285])c.ball([x,.335,.245],.026,.004);
    astSheet(b,(u,v)=>{const k=u*.62;return[v*.232,.325-k*.93+.03*smooth(.86,1,u)*0,.266+.05*Math.sin(u*3.0)+.012*Math.sin(v*3.4+u*5)+.045*smooth(.88,1,u)];},{n:26,m:14,t:.012,f:3,b:0,uv:(u,v)=>astAt('map',(v+1)/2,1-u),cav:()=>.85,rub:(u,v)=>.18});c.cap([-.235,-.262,.315],[.235,-.262,.315],.026,.026,0);
    astScarf(c,b,j,[[.02,.36,-.09,1,.1,0],[.05,.31,-.15,1,.2,0],[.09,.21,-.17,1,.3,0],[.10,.10,-.18,1,.1,0]]);return[c,[[...j.l.toe,.10],[...j.r.toe,.10]]];},
  /* doing up the bolt that holds the boss down. All its weight's on it. It isn't very much weight */
  spanner(b){const j=astHead({hip:[0,.116,-.130],chest:[0,.240,-.205],head:[-.01,.400,-.215],look:[.34,-.10,.13],belly:[0,.03,.05],tilt:[-.5,0,0],l:{knee:[.112,.195,.015],foot:[.085,.053,.120],toe:[.100,.075,.195],elbow:[.12,.255,-.06],hand:[.030,.180,.055],thumb:[-.3,1,0]},r:{knee:[-.118,.150,-.055],foot:[-.090,.048,.010],toe:[-.112,.050,.090],elbow:[-.13,.24,-.05],hand:[-.035,.172,.115],thumb:[.3,1,0]}}),c=astImp(j);
    /* a bobble hat */c.ball(j.at(0,.060,-.008),[.127,.094,.127],.012,j.look);c.ring(j.at(0,.045,-.004),j.dir(0,1,0),.110,.021,.006,1.25);c.ball(j.at(0,.170,-.02),.036,.006);
    /* a belt with things in it */c.ring([0,.166,-.150],[0,.7,-.62],.112,.016,.004,1.5);c.box([.115,.151,-.165],[.020,.045,.030],.010,.004);c.cap([.120,.20,-.165],[.122,.25,-.165],.010,.012,.003);
    astScarf(c,b,j,[[.03,.325,-.29,1,0,.2],[.04,.285,-.36,1,.1,.1],[.02,.195,-.39,1,.3,0],[.05,.10,-.43,1,.2,0]]);return[c,[]];},
  /* it only sat down for a minute */
  nap(b){const j=astHead({hip:[.02,.290,-.185],chest:[.0,.290,.020],head:[-.015,.345,.225],look:[1.42,0,-1.86],lat:[-.28,-.96,0],belly:[-.04,-.01,0],tilt:[1.45,0,0],l:{knee:[-.130,.235,-.165],foot:[-.075,.215,-.335],toe:[-.115,.215,-.405],elbow:[-.110,.235,.060],hand:[-.085,.250,.190],thumb:[-.5,.2,.8]},r:{knee:[-.155,.330,-.215],foot:[-.080,.320,-.385],toe:[-.125,.330,-.450],elbow:[-.165,.335,.045],hand:[-.250,.125,.075],thumb:[.2,-.2,1]}}),c=astImp(j);
    /* a nightcap, and most of it has gone over the side */c.ball(j.at(0,.062,-.012),[.127,.096,.126],.008,j.look);for(const[h,r]of[[.040,.112],[.062,.110]])c.ring(j.at(0,h,-.004),j.dir(0,1,0),r,.016,.004,1.0);c.limb([j.at(0,.13,-.02),j.at(.01,.205,-.03),[-.085,.300,.475],[-.180,.200,.480]],[.066,.046,.030,.018],.03,.03);c.ball([-.192,.155,.480],.034,.003);
    /* the pillow: a heap of drawings, rolled */for(const[x,y,z0,z1,r]of[[.115,.055,-.40,.42,.055],[.0,.052,-.46,.36,.052],[-.105,.050,-.36,.47,.050],[.055,.140,-.33,.45,.048],[-.045,.138,-.42,.30,.046],[.115,.205,.02,.50,.036]]){c.put((X,Y,Z)=>{const q=Math.hypot(X-x,Y-y),d=Math.max(Math.abs(Z-(z0+z1)/2)-(z1-z0)/2,q-r),h=r*.62;return Math.max(d,Math.min(h-q,Math.abs(Z-(z0+z1)/2)<(z1-z0)/2-.07?1:9));},[x,y,(z0+z1)/2],(z1-z0)/2+r,.004);}
    c.box([.02,.012,0],[.15,.012,.40],.008,0);
    astScarf(c,b,j,[[.03,.36,.10,0,.3,1],[-.06,.385,.115,.2,.4,1],[-.150,.335,.125,.5,.1,1],[-.215,.215,.135,.4,.1,1],[-.235,.07,.16,.3,.1,1]]);return[c,[[...j.at(-.09,.06,.0),.12],[...j.at(0,-.01,.115),.055],[...j.r.hand,.06],[...j.r.toe,.06],[-.192,.155,.480,.05]]];},
  /* always the last to leave, and it has the heaviest thing. Everybody waits */
  parcel(b){const j=astHead({hip:[0,.275,-.045],chest:[0,.420,.045],head:[.165,.590,.050],look:[.04,.12,-.36],belly:[0,0,.02],l:{knee:[.075,.245,.115],foot:[.075,.125,.055],toe:[.080,.130,.140],elbow:[.215,.385,.115],hand:[.222,.345,.255],thumb:[0,1,.2]},r:{knee:[-.065,.155,-.105],foot:[-.075,.115,-.265],toe:[-.075,.045,-.225],elbow:[-.215,.350,.115],hand:[-.222,.300,.250],thumb:[0,1,.2]}}),c=astImp(j);
    /* a courier's cap, back to front with the hurry */c.ball(j.at(0,.070,-.005),[.127,.085,.127],.012,j.look);c.ball(j.at(0,.048,-.130),[.078,.013,.060],.012,[j.look[0]-.2,j.look[1],j.look[2]]);c.ball(j.at(0,.155,-.005),.014,.008);
    /* a satchel, flying out behind */c.box([-.10,.245,-.185],[.075,.055,.030],.014,.004,[.5,.2,.5]);c.limb([[-.15,.29,-.165],[-.09,.42,-.045],[.03,.505,.0],[.085,.45,.05]],[.011,.011,.011,.011],.004);
    astScarf(c,b,j,[[.08,.50,-.05,.3,1,0],[.12,.53,-.17,.1,1,0],[.08,.52,-.30,.1,1,.2],[.13,.55,-.42,-.2,1,.1],[.09,.52,-.53,.1,1,.1]]);
    /* the parcel */const p=new Clay(),q=[.14,.0,.05],R=.185;p.box([-.012,.455,.285],[.195,.180,.180],.016,0,q);const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...q,'ZYX')),W=(x,y,z)=>{const v=new THREE.Vector3(x,y,z).applyMatrix4(M);return[v.x-.012,v.y+.455,v.z+.285];};
    for(const[A,B_]of[[[-.196,.05],[.196,.05]]])for(const s of[-1,1]){p.cap(W(-.196,s*.182,.04),W(.196,s*.182,.04),.0085,.0085,.004);p.cap(W(s*.197,-.182,.04),W(s*.197,.182,.04),.0085,.0085,.004);p.cap(W(.03,s*.182,-.181),W(.03,s*.182,.181),.0085,.0085,.004);p.cap(W(.03,-.182,s*.182),W(.03,.182,s*.182),.0085,.0085,.004);}
    p.ball(W(.03,.195,.04),.016,.006);for(const s of[-1,1]){p.ring(W(.03+s*.030,.205,.04+s*.012),[.2,.5,1],.024,.0065,.003);p.cap(W(.03,.195,.04),W(.03+s*.055,.187,.04-s*.05),.0065,.006,.004);}
    return[c,[],p];}};
const astAt=(k,u,v)=>{const[x,y,w,h]=AST.A[k];return[(x+u*w)/2048,1-(y+(1-v)*h)/2048];};

/* ================= putting it together ================= */
/* something turned: P [[y,r]..] from the bottom up; the same point twice makes an edge */
function astTurn(gb,x,z,P,n,fa){const k=gb.k,m=P.length,same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];for(let j=0;j<m;j++){const A=P[j&&!same(P[j],P[j-1])?j-1:j],B=P[j<m-1&&!same(P[j],P[j+1])?j+1:j],dy=B[0]-A[0],dr=B[1]-A[1],l=Math.hypot(dy,dr)||1;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,s=Math.sin(a),c=Math.cos(a);gb.v(x+s*P[j][1],P[j][0],z+c*P[j][1],s*dy/l,-dr/l,c*dy/l,_astW,fa,GB.Z2);if(i&&j){const t=k+j*(n+1)+i,b=t-n-1;gb.i.push(b-1,b,t,b-1,t,t-1);}}}}
/* a course of granite with its edges just taken off */
function astStone(gb,h,y0,y1,e,hz){hz=hz||h;e=e||.018;gb.fd=[1,0,4,0];const r=(y,i,c)=>[y,-h+i,h-i,-hz+i,hz-i,c||.03];gb.shell([r(y0,0),r(y1-e*2.6,0),r(y1-e,0),r(y1-e*.3,e*.3),r(y1,e),r(y1,e*2.6)],_astW,0,4);}
function astPlate(gb,k,x,y,z,ry,w,h){gb.at(x,y,z,ry);astSheet(gb,(u,v)=>[v*w/2,h/2-u*h,0],{n:3,m:16,t:.016,f:3,b:0,uv:(u,v)=>astAt(k,(v+1)/2,1-u),cav:()=>.95,rub:()=>.12});gb.m=null;}
/* q: 1 to stand in front of, 2 and more for further off */
/* the road, as points: where, which way across, how wide */
const AST_ROAD=[[0,4.63,-.06,-1,0,0,.34],[0,4.28,-.33,-1,0,0,.40],[.01,3.6,-.60,-1,0,0,.46],[.03,2.85,-.80,-1,0,0,.50],[.10,2.22,-1.02,-1,.05,-.10,.52],[.42,1.93,-1.42,-.72,.03,-.70,.54],[1.05,1.68,-1.74,-.25,0,-1,.56],[1.80,1.30,-1.80,.10,0,-1,.56],[2.55,.86,-1.58,.45,0,-.9,.56],[3.16,.46,-1.06,.80,0,-.55,.56],[3.50,.17,-.32,1,0,-.2,.56],[3.60,.05,.46,1,0,0,.56],[3.60,.035,1.20,1,0,.05,.56]];
const astTo=(x,z,y)=>{const c=Math.cos(AST.YW),s=Math.sin(AST.YW);return[x*c+z*s,y,-x*s+z*c];};
function*astBuild(Q){Q=Q||1;const b=new GB(true),l=new GB(),S=AST.S,T=AST.TOP;b.fd=[1,0,0,0];
  /* ---- granite ---- */
  astStone(b,2.35,-.35,.16);astStone(b,1.98,.10,.32);astStone(b,1.62,.28,.62,.022);astStone(b,1.20,.58,1.60,.02);
  b.fd=[.75,0,4,0];{const r=(y,h)=>[y,-h,h,-h,h,.03];b.shell([r(1.54,1.20),r(1.56,1.205),r(1.60,1.245),r(1.625,1.31),r(1.635,1.335),r(1.66,1.34),r(1.71,1.34),r(1.735,1.335),r(1.75,1.315),r(1.75,1.28)],_astW,0,4);}
  /* a skirting round the foot of the block */{const r=(y,h)=>[y,-h,h,-h,h,.03];b.shell([r(.61,1.26),r(.66,1.26),r(.69,1.25),r(.72,1.215),r(.74,1.20)],_astW,null,4);}
  yield;
  /* ---- the figure ---- */
  const core=AST.body=new Clay();core.put(astGown,[0,1.45,0],1.75,0);core.cap([.12,1.25,.16],[.15,.82,.50],.15,.115,.16);core.cap([.15,.82,.50],[.165,.30,.66],.115,.10,.16);core.cap([-.12,1.1,-.05],[-.14,.5,-.46],.14,.10,.16);
  b.at(0,0,0,AST.YW);yield*astBody().skinning(b,.0255*Q,{s:S,at:[0,T,0],ao:.07,id:1,rub:[[.18,.13,1.03,.11]]});yield;
  /* the ribbon goes round it from the hem up, closer and closer */
  {const turns=6.4,a0=2.2,Y=u=>.10+2.12*Math.pow(u,.80);const len=[0];{let q=null;for(let i=0;i<=200;i++){const u=i/200,p=astOver(a0+u*turns*Math.PI*2,Y(u),.03);if(q)len.push(len[i-1]+Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]));q=p;}}
  yield*astSheeting(b,(u,v)=>{const a=a0+u*turns*Math.PI*2,w=lerp(.29,.33,u)*smooth(0,.03,u)*lerp(1,.75,smooth(.9,1,u))+.02,y=clamp(Y(u)+v*w/2+.018*Math.sin(a*2.3),.03,2.5),p=astOver(a,y,.026+.052*(.5-v*.5)*(1-u*.45)+.018*Math.sin(a*4+v)*(1-u)*(1-u)*(1-v*.8));return astFig(...p);},{n:Math.round(300/Q),m:Math.round(9/Q),t:.022,f:1,b:2,id:2,U:u=>{const f=u*200,i=Math.min(199,Math.floor(f));return lerp(len[i],len[i+1],f-i)/.31;},cav:(u,v)=>v>.55?.30:v>.2?.62:.92,rub:(u,v)=>v<-.8?.25:0});yield;}
  /* and up the arm */
  {const A=[[-.21,2.33,.13],[-.55,2.52,.36],[-.655,3.06,.60]],L=astLine(A),R=u=>lerp(.150,.108,u)+.012;astSheet(b,(u,v)=>{const s=clamp(u*.86+.05+v*.055*(1-.3*u),0,1),p=L(s),q=L(Math.min(1,s+.02)),r=L(Math.max(0,s-.02)),t=astV.norm(astV.sub(q,r)),x=astV.norm(astV.cross(t,[0,0,1])),y=astV.cross(t,x),a=-u*3.2*Math.PI*2+1;return astFig(...astV.add(p,astV.add(astV.mul(x,Math.cos(a)*(R(s)-.010*v)),astV.mul(y,Math.sin(a)*(R(s)-.010*v)))));},{n:Math.round(110/Q),m:6,t:.016,f:1,b:2,id:2,U:u=>u*3.2*.82/.13*.9,cav:(u,v)=>v>.5?.4:.9});b.m=null;yield;}
  /* the cloak. The middle of it's the road, and it goes on down to the ground */
  const RD=AST_ROAD.map(k=>k.slice());/* the top of it hangs from the figure's own shoulders */{const c=Math.cos(AST.YW),s=Math.sin(AST.YW);RD.forEach((k,i)=>{const w=[1,1,1,.8,.35][i]||0,t=(x,z,a,b_)=>{const X=x*c+z*s,Z=-x*s+z*c;k[a]=lerp(x,X,w);k[b_]=lerp(z,Z,w);};t(k[0],k[2],0,2);t(k[3],k[5],3,5);});}
  astRibbon(b,RD,{f:2,b:1,t:.030,m:12,step:.06,curl:-.10,id:3,cav:(u,v,s)=>s>0?.93:.6,rub:(u,v,s)=>s>0&&u>.72?.22:0});
  b.at(0,0,0,AST.YW);for(const[K,c]of[[[[-.17,4.62,.0,-.6,.8,.1,.34],[-.36,4.40,-.40,-.5,.9,.1,.38],[-.60,3.98,-.92,-.25,1,.1,.38],[-.66,3.62,-1.45,.1,1,.15,.35],[-.92,3.52,-1.98,.35,1,.1,.31],[-1.02,3.20,-2.48,.1,1,.4,.27],[-.84,3.08,-2.98,-.35,1,.3,.20],[-1.0,3.12,-3.28,-.5,1,0,.10]],.25],
     [[[.17,4.58,.0,.7,.75,0,.32],[.40,4.28,-.46,.55,.85,.1,.36],[.58,3.78,-.96,.3,1,.1,.36],[.92,3.42,-1.36,.1,1,.2,.33],[1.06,3.02,-1.84,.4,1,.3,.28],[1.38,2.88,-2.22,.2,1,.4,.21],[1.42,2.70,-2.56,0,1,.4,.10]],.22],
     [[[-.24,3.52,-.12,-.5,.9,0,.24],[-.50,3.20,-.46,-.3,1,.1,.26],[-.62,2.74,-.86,-.1,1,.2,.25],[-.98,2.50,-1.16,.2,1,.2,.21],[-1.06,2.24,-1.50,.1,1,.3,.10]],.2]])astRibbon(b,K,{f:1,b:2,t:.022,m:10,step:.05,curl:c,wave:.05,id:4,cav:()=>.86});
  /* a band round its head, tied behind, to keep the rain out of eyes it hasn't got */{const W=AST.head,P=(a,h,o)=>{const c=Math.cos(a),k=Math.sqrt(Math.max(.05,1-((h-.012)/.186)**2));return W(Math.sin(a)*(.166*k+o),h,-.012+c*(.170*k+o));};
    astSheet(b,(u,v)=>{const a=u*Math.PI*2+Math.PI;return astFig(...P(a,.070+.030*Math.cos(a)+v*.042,.010+.003*(1-v*v)));},{n:72,m:6,t:.014,f:1,b:0,id:2,U:u=>u*7.4,cav:()=>.95});
    const k=new Clay(),K=W(0,.045,-.188);k.ball(K,[.030,.034,.026],.01,AST.HQ);k.skin(b,.012*Math.min(Q,2),{s:S,at:[0,T,0],id:2});
    for(const[a,l]of[[.7,1],[-.35,.78]]){const o=(x,y,z)=>astFig(...astV.add(K,astV.mul([x,y,z],l)));astRibbon(b,[[0,0,0],[.02+a*.03,.03,-.07],[a*.08,.0,-.17],[.02+a*.10,-.05,-.27],[a*.17,-.03,-.38],[a*.15+.02,-.08,-.47]].map((q,i)=>[...o(...q),.2,1,.25*Math.sin(i*1.4),[.05,.085,.10,.10,.085,.04][i]]),{f:1,b:2,t:.013,m:6,step:.03,curl:.12,id:4,cav:()=>.9});}}
  yield;
  /* the piers the road comes down on */
  {b.m=null;const L=astLine(RD);for(const u of[.535,.625,.708,.785]){const p=L(u),q=L(u+.01),a=Math.atan2(q[0]-p[0],q[2]-p[2]),y0=Math.max(Math.abs(p[0]),Math.abs(p[2]))<1.98?.30:Math.max(Math.abs(p[0]),Math.abs(p[2]))<2.35?.14:-.3;if(p[1]-y0<.42)continue;b.at(p[0],0,p[2],a);b.fd=[.9,0,4,0];const r=(y,w,d)=>[y,-w,w,-d,d,.012];b.shell([r(y0,.20,.085),r(y0+.05,.20,.085),r(p[1]-.16,.165,.065),r(p[1]-.16,.165,.065),r(p[1]-.13,.20,.09),r(p[1]-.085,.235,.12),r(p[1]-.06,.235,.12),r(p[1]-.05,.225,.11)],_astW,0,3);b.m=null;}}
  /* ---- hands, and the lamp ---- */
  const H=new Clay(),gr=astHand(H,[-.660,3.125,.625],[-.03,.42,.91],[0,-.91,.42],1.12,.80,false);AST.palm=astHand(H,[.855,1.655,-.585],[.50,-.10,-.86],[.35,.90,.12],1.12,.16,true)(.07,0,.03);b.at(0,0,0,AST.YW);yield*H.skinning(b,.0098*Q,{s:S,at:[0,T,0],ao:.03,id:1});b.m=null;yield;
  {const G0=astFig(...gr(.140,0,.030)),x=G0[0]*Math.cos(AST.YW)+G0[2]*Math.sin(AST.YW),z=-G0[0]*Math.sin(AST.YW)+G0[2]*Math.cos(AST.YW),y=G0[1],g=[.95,.12,0,5];b.fd=g;const tb=(P,r)=>{const c=new Clay();c.limb(P,P.map(()=>r),.003);c.skin(b,.007*Math.min(Q,1.5),{id:5,rub:[[x,y,z,.02]]});};
    tb([[x-.085,y-.13,z],[x-.080,y-.05,z],[x-.055,y-.008,z],[x,y,z],[x+.055,y-.008,z],[x+.080,y-.05,z],[x+.085,y-.13,z]],.0095);
    astTurn(b,x,z,[[y-.215,.138],[y-.215,.138],[y-.200,.146],[y-.185,.140],[y-.172,.118],[y-.150,.075],[y-.140,.060],[y-.140,.060],[y-.118,.060],[y-.112,.052],[y-.095,.020],[y-.088,.0]],24,g);astTurn(b,x,z,[[y-.216,.0],[y-.215,.138]],24,g);
    astTurn(b,x,z,[[y-.560,.0],[y-.560,.105],[y-.560,.105],[y-.550,.128],[y-.525,.132],[y-.505,.120],[y-.495,.118],[y-.495,.118],[y-.494,.0]],24,g);
    for(let i=0;i<6;i++){const a=i*Math.PI/3+.52;b.tube([x+Math.sin(a)*.112,y-.50,z+Math.cos(a)*.112],[x+Math.sin(a)*.120,y-.21,z+Math.cos(a)*.120],.0075,.0075,6,_astW);}for(const q of[.40,.31])for(let i=0;i<6;i++){const a=i*Math.PI/3+.52,e=a+Math.PI/3;b.tube([x+Math.sin(a)*.116,y-q,z+Math.cos(a)*.116],[x+Math.sin(e)*.116,y-q,z+Math.cos(e)*.116],.0045,.0045,5,_astW);}
    for(let i=0;i<6;i++){const a=i*Math.PI/3+.52,e=a+Math.PI/3,A=Math.sin(a),B=Math.cos(a),C=Math.sin(e),D=Math.cos(e);l.quad([x+A*.104,y-.495,z+B*.104],[x+C*.104,y-.495,z+D*.104],[x+C*.112,y-.215,z+D*.112],[x+A*.112,y-.215,z+B*.112],0xffcf86);}
    AST.L=[x,y-.35,z];}
  /* ---- the plaque, the little plates ---- */
  b.fd=[.9,0,0,0];b.at(0,1.135,1.212,0);b.soft(-.70,-.468,-.03,.70,.468,.012,_astW,.012,0,.02);b.m=null;astPlate(b,'plaque',0,1.135,1.228,0,1.34,.876);
  for(const[k,x,y,z,r,w]of[['l0',1.18,.47,1.632,0,.34],['l1',-.95,.47,1.632,0,.34],['l2',1.350,1.686,.50,Math.PI/2,.30],['l3',-1.632,.47,-.62,-Math.PI/2,.34],['l4',1.632,.47,-1.06,Math.PI/2,.34],['l5',-.55,.47,-1.632,Math.PI,.26]])astPlate(b,k,x,y,z,r,w,w*(k==='l5'?.26:.192));
  yield;
  /* ---- the team ---- */
  const L=astLine(RD),ru=.665,rp=L(ru),rq=L(ru-.02),AT={level:[1.80,.32,1.42,-Math.PI/2+.10],map:[-.95,T,1.16,0],spanner:[...astTo(.965,.43,T),-.83+AST.YW],nap:[-1.425,.62,.06,0],parcel:[rp[0],rp[1]+.012,rp[2],Math.atan2(rq[0]-rp[0],rq[2]-rp[2])]};AST.AT=AT;let id=10;
  for(const k in AT){const r=new GB(true),[c,rub,extra]=AST_IMP[k](r);yield;yield*c.skinning(r,.0122*Q,{ao:.035,id:id++,rub});if(extra)yield*extra.skinning(r,.0112*Q,{ao:.03,id:id++});b.at(...AT[k]);/* the road slopes: so does whoever's on it */const tip=k==='parcel'?(rq[1]-rp[1])/Math.hypot(rq[0]-rp[0],rq[2]-rp[2]):0,o=b.k;for(let i=0;i<r.k;i++){const q=i*3;b.v(r.p[q],r.p[q+1]+tip*r.p[q+2]*.92,r.p[q+2],r.n[q],r.n[q+1],r.n[q+2],_astW,[r.f[i*4],r.f[i*4+1],r.f[i*4+2],r.f[i*4+3]],[r.g[i*2],r.g[i*2+1]]);}for(const i of r.i)b.i.push(o+i);b.m=null;yield;}
  /* what they've got with them. The level: brass ends, and the bubble dead in the middle */
  {b.fd=[1,.75,0,20];b.at(1.17,.622,1.44,0);b.soft(-.37,0,-.019,.37,.072,.019,_astW,.005,0,.004);b.fd=[1,.3,0,20];for(const s of[-1,1])b.soft(s*.352-.024,-.001,-.021,s*.352+.024,.074,.021,_astW,.004,0,.004);b.fd=[1,0,5,0];b.tube([-.055,.068,0],[.055,.068,0],.014,.014,10,_astW,true);b.fd=[1,1,0,0];b.tube([-.019,.070,0],[-.016,.070,0],.0152,.0152,10,_astW);b.tube([.016,.070,0],[.019,.070,0],.0152,.0152,10,_astW);b.geo(new THREE.SphereGeometry(.011,10,8),0xffffff,new THREE.Matrix4().makeScale(1.25,.6,1).setPosition(0,.079,0));b.m=null;}
  /* the bolt, and a spanner as long as its owner */
  {const c=new Clay(),B=astTo(.405,.955,T),a=AT.spanner,ha=(x,y,z)=>{const co=Math.cos(a[3]),s=Math.sin(a[3]);return[a[0]+x*co+z*s,a[1]+y,a[2]-x*s+z*co];},E=ha(.030,.195,.005),F=[B[0],T+.050,B[2]],d=astV.norm(astV.sub(E,F)),n=astV.norm([-d[0]*d[1],1-d[1]*d[1],-d[2]*d[1]]);
    c.cap(astV.add(F,astV.mul(d,.05)),E,.017,.020,.02);c.ring(F,n,.052,.020,.02,.9);c.ball(E,.027,.012);c.skin(b,.0105*Math.min(Q,2),{id:21,ao:.03,rub:[[...E,.12]]});b.fd=[1,.35,0,21];b.at(B[0],0,B[2],.3);b.tube([0,T,0],[0,T+.016,0],.075,.075,20,_astW,true);for(let i=0;i<6;i++){const p=i*Math.PI/3,q=p+Math.PI/3,r=.040;b.quad([Math.sin(p)*r,T+.01,Math.cos(p)*r],[Math.sin(q)*r,T+.01,Math.cos(q)*r],[Math.sin(q)*r,T+.078,Math.cos(q)*r],[Math.sin(p)*r,T+.078,Math.cos(p)*r],_astW);b.tri([Math.sin(p)*r,T+.078,Math.cos(p)*r],[Math.sin(q)*r,T+.078,Math.cos(q)*r],[0,T+.078,0],_astW);}b.tube([0,T+.07,0],[0,T+.098,0],.020,.018,10,_astW,true);b.m=null;
    /* three more, done already */for(const[x0,z0]of[[.02,.955],[.405,1.20],[.02,1.20]]){const[x,,z]=astTo(x0,z0,T);b.at(x,0,z,x*9+z);b.tube([0,T,0],[0,T+.014,0],.060,.060,16,_astW,true);for(let i=0;i<6;i++){const p=i*Math.PI/3,q=p+Math.PI/3,r=.037;b.quad([Math.sin(p)*r,T+.01,Math.cos(p)*r],[Math.sin(q)*r,T+.01,Math.cos(q)*r],[Math.sin(q)*r,T+.05,Math.cos(q)*r],[Math.sin(p)*r,T+.05,Math.cos(p)*r],_astW);b.tri([Math.sin(p)*r,T+.05,Math.cos(p)*r],[Math.sin(q)*r,T+.05,Math.cos(q)*r],[0,T+.05,0],_astW);}b.m=null;}b.fd=[.85,0,0,1];b.at(0,0,0,AST.YW);b.soft(-.055,T-.01,.89,.475,T+.012,1.265,_astW,.008,0,.03);b.m=null;}
  yield;
  /* one of the Nap's drawings has come unrolled down the side, and there's a pencil on the step */
  astSheet(b,(u,v)=>{const z=-.02+v*.155-.18,s=u*.70;let x,y;if(s<.16){x=-1.47-s;y=.665-.012*Math.sin(s*20);}else{const q=s-.16,r=.045;if(q<r*1.57){const a=q/r;x=-1.63-Math.sin(a)*r;y=.665-r+Math.cos(a)*r;}else{const h=q-r*1.57;x=-1.675-.05*smooth(.2,.5,h)-.02*Math.sin(h*9);y=.62-h;}}return[x,y,z+.010*Math.sin(u*6)];},{n:30,m:8,t:.010,f:3,b:0,uv:(u,v)=>astAt('plan',(1-v)/2,1-u),cav:()=>.85});
  b.fd=[1,.4,0,0];b.tube([-1.80,.329,.16],[-1.745,.329,.30],.0085,.0085,6,_astW,true);b.tube([-1.745,.329,.30],[-1.735,.329,.326],.0085,.001,6,_astW);
  /* two riders have left their helmets on the step */
  for(const[x,z,r,t]of[[-1.55,1.79,.25,0],[-1.20,1.80,-.34,1]]){const c=new Clay(),g=new Clay(),co=Math.cos(r),q=Math.sin(r),W=(a,h,d)=>[x+a*co+d*q,.32+h,z-a*q+d*co],el=(u,v,w,A)=>(Math.sqrt(((u-A[0])/A[3])**2+((v-A[1])/A[4])**2+((w-A[2])/A[5])**2)-1)*Math.min(A[3],A[4],A[5]),sh=[0,.152,-.012,.130,.142,.152],
     /* the opening, and the visor cut from the same round */eye=[0,.168,.135,.170,.052,.125],vis=[0,.168,.135,.163,.046,.119],up=t?0:-.95,cu=Math.cos(up),su=Math.sin(up);
    c.ball(W(0,.152,-.012),[.130,.142,.152],.01,[0,r,0]);c.ball(W(0,.095,.028),[.108,.090,.138],.03,[0,r,0]);c.ball(W(0,.168,.135),[.170,.052,.125],.006,[0,r,0],true);if(t)c.ball(W(0,.152,-.012),[.121,.132,.142],0,[0,r,0]);else c.ball(W(0,.12,.02),[.108,.105,.115],.004,[0,r,0],true);c.box(W(0,-.040,0),[.22,.055,.24],.0,.012,null,true);
    g.put((X,Y,Z)=>{X-=x;Z-=z;const u=X*co-Z*q,h=Y-.32-.170,d=X*q+Z*co-.015,v=h*cu+d*su+.170,w=-h*su+d*cu+.015;return Math.max(el(u,v,w,sh)-(t?.003:.010),-el(u,v,w,sh)-(t?.012:.001),el(u,v,w,vis));},W(0,.17,.01),.20,0);
    for(const e of[-1,1])c.ball(W(e*.131,.170,.015),[.010,.024,.024],.004);for(const e of[-.02,0,.02])c.cap(W(e-.004,.072,.163),W(e+.004,.072,.163),.005,.005,.002,true);
    if(t)for(const e of[-.022,.022])c.cap(W(e,.262,.070),W(e,.290,-.08),.0060,.0060,.004);
    yield*c.skinning(b,.0112*Q,{id:22,ao:.03,rub:[[...W(0,.30,-.02),.10]]});yield*g.skinning(b,.0070*Q,{id:23,ao:.012,rub:[[...W(0,.17,.1),.3]]});}
  /* and something they never caught */
  {const c=new Clay(),x=-.30,z=-1.47,y=.62;c.ball([x,y+.022,z],[.034,.020,.024],.004,[0,.5,0]);c.ball([x+.034,y+.018,z-.019],[.014,.012,.014],.004);c.box([x,y+.044,z],[.05,.006,.0016],0,.002,[0,.5,0],true);for(const s of[-1,1])for(let i=-1;i<2;i++){const p=(u,h,w)=>[x+u*.878+w*.479,y+h,z-u*.479+w*.878];c.limb([p(i*.017,.016,s*.016),p(i*.026,.024,s*.036),p(i*.034,.003,s*.050)],[.0035,.003,.0025],.002);}for(const s of[-1,1])c.limb([[x+.044,y+.026,z-.022-s*.005],[x+.064,y+.040,z-.034-s*.016],[x+.080,y+.036,z-.040-s*.028]],[.0025,.002,.002],.001);if(Q===1)yield*c.skinning(b,.0034,{id:23,ao:.012,rub:[[x,y+.04,z,.03]]});}
  yield;
  /* the lights let into the paving */
  for(const x of[-1,1])for(const z of[-1,1]){astTurn(b,x*2.72,z*2.72,[[-.02,.105],[.012,.105],[.016,.095],[.016,.075],[.008,.072]],20,[1,.4,0,0]);l.tube([x*2.72,.0,z*2.72],[x*2.72,.010,z*2.72],.073,.073,16,0xffdfae,true);}
  return{b,l};}

/* ==== in the world ==== */
{const D=ALDSTAT,l=Math.hypot(D.ox,D.oz);Object.assign(AST,{x:D.x,z:D.z,ox:D.ox/l,oz:D.oz/l});AST.rot=Math.atan2(AST.ox,AST.oz);AST.W=(x,z)=>[AST.x+x*AST.oz+z*AST.ox,AST.z-x*AST.ox+z*AST.oz];AST.Loc=(X,Z)=>{const a=X-AST.x,b=Z-AST.z;return[a*AST.oz-b*AST.ox,a*AST.ox+b*AST.oz];};
 AST.y=surfaceH(AST.x,AST.z);const Y=AST.y,rect=(x,z,w,d,y1)=>addRect(...AST.W(x,z),w,d,AST.rot,Y-1,Y+y1),circ=(x,z,r,y1)=>addCirc(...AST.W(x,z),r,Y-1,Y+y1);
 rect(0,0,1.62,1.62,6.5);circ(1.80,1.42,.26,1.3);circ(-1.55,1.79,.15,.9);circ(-1.20,1.80,.15,.9);
 /* the road where it's in the air */const L=astLine(AST_ROAD);for(let u=.42;u<.90;u+=.028){const p=L(u);if(p[1]>.13&&Math.max(Math.abs(p[0]),Math.abs(p[2]))>1.3)circ(p[0],p[2],.29,p[1]+.05);}
 /* two steps up to it: you can stand on them */
 const c0=courtAt;courtAt=(x,z)=>{const dx=x-AST.x,dz=z-AST.z;if(dx*dx+dz*dz<12){const[a,b]=AST.Loc(x,z),m=Math.max(Math.abs(a),Math.abs(b));if(m<2.35)return{kind:'square',s:{y:Y+(m<1.98?.32:.16)-.07}};}return c0?c0(x,z):null;};
 plotTake(AST.x,AST.z,14);
 /* what E does. The plaque's in the square's own way of asking (trails.js) */
 const spot=(x,z,r,p,f)=>{const[X,Z]=AST.W(x,z);TR.spots.push({x:X,z:Z,y:Y+.2,r,p,f});};let n=0,k=0;
 spot(0,2.5,1.5,'E: Read the plaque',astRead);
 spot(-2.35,.05,1.25,'E: Pat the Nap',()=>{sfx('part-click',.25);toast(...[['Smooth','A lot of people have needed the luck'],['It doesn\'t wake','It has laid four hundred miles of road. Let it be'],['The pencil on the step','Is bronze as well. You weren\'t the first to try'],['Under its cheek','A drawing of a bridge, with a question mark']][n++%4]);});
 spot(-.45,-2.35,1.0,'E: What\'s that?',()=>toast(...[['A beetle','"Still at large", it says'],['You reach for it','It\'s bolted on. Somebody wasn\'t taking any chances']][k++%2]));}
/* the plaque, big, on the screen */
function astRead(){openMenu('',[]);const c=document.createElement('canvas');c.width=1536;c.height=1004;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,1536,1004);for(const[a,b]of[[0,'#3b3a28'],[.35,'#2c3a30'],[.6,'#4a4630'],[1,'#26332b']])q.addColorStop(a,b);g.fillStyle=q;g.fillRect(0,0,1536,1004);
  g.save();g.translate(3,4);astPlaque(g,1536,1004,'#12160f');g.restore();g.save();g.translate(-1.5,-1.5);astPlaque(g,1536,1004,'#fff0b8');g.restore();astPlaque(g,1536,1004,'#d9b364');
  c.style.cssText='display:block;width:100%;border-radius:6px';c.setAttribute('role','img');c.setAttribute('aria-label',AST.SAY.join('. '));const card=$('boardOv').querySelector('.card'),w=card.style.width,t=$('boardNote').textContent;card.style.width='min(860px,100%)';$('boardNote').textContent='Esc or E to close';$('jobs').append(c);sfx('step-pave',.12);
  const back=()=>{if(boardOpen&&$('jobs').contains(c)){setTimeout(back,150);return;}card.style.width=w;$('boardNote').textContent=t;};setTimeout(back,150);}
/* the road goes on: brass in the paving, as far as the bridge end */
function astStuds(){const b=new GB(true),K=astLine([[3.60,1.2],[3.56,2.3],[3.05,3.9],[1.9,5.4],[.85,6.9],[.35,8.6],[.10,10.6],[0,12.8]]);for(let i=1;i<25;i++){const u=i/25,p=K(u),q=K(u+.01),a=Math.atan2(q[0]-p[0],q[1]-p[1]);b.fd=[1,.30+.3*(i%3)/3,0,24];b.at(p[0],0,p[1],a);b.quad([-.045,.012,.15],[.045,.012,.15],[.045,.012,-.15],[-.045,.012,-.15],_astW);b.m=null;}
  const m=astMat();m.polygonOffset=true;m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-24;const o=new THREE.Mesh(b.build(),m);o.receiveShadow=true;return o;}
/* up close it's all there; from across the river there's a plainer one. soon() makes each when somebody's near enough to want it */
function*astMake(Q){const it=astBuild(Q);let r;while(!(r=it.next()).done)yield;const{b,l}=r.value;yield;AST.mat=AST.mat||astMat();if(Q===1)AST.g.add(astStuds());yield;const m=new THREE.Mesh(b.build(),AST.mat),g=new THREE.Group();yield;m.castShadow=GFX.q>=1;m.receiveShadow=true;g.add(m,new THREE.Mesh(l.build(),sqGlow));AST.g.add(g);g.visible=false;return g;}
function astStart(){const g=AST.g=new THREE.Group();g.position.set(AST.x,AST.y,AST.z);g.rotation.y=AST.rot;scene.add(g);
  /* the light it throws, and the light round the lamp */
  const p=new THREE.Mesh(new THREE.PlaneGeometry(17,17),poolMat);p.rotation.x=-Math.PI/2;p.position.set(-.6,.03,1.2);p.renderOrder=2;g.add(p);POOLS.add(p);AST.pool=p;
  const h=AST.halo=new THREE.Sprite(new THREE.SpriteMaterial({map:canTex(128,128,(c,w)=>{const q=c.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,'rgba(255,214,140,.95)');q.addColorStop(.12,'rgba(255,190,104,.42)');q.addColorStop(.4,'rgba(255,164,70,.12)');q.addColorStop(1,'rgba(255,150,60,0)');c.fillStyle=q;c.fillRect(0,0,w,w);}),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));h.scale.set(3.4,3.4,1);h.visible=false;g.add(h);
  /* two benches, turned to look at it */{const S={k:'ald',x:AST.x,z:AST.z,th:AST.rot,Y:AST.y,pools:[]},b=new GB();sqBench(b,S,3.7,7.6,.45,0);sqBench(b,S,-3.7,7.6,-.45,1);const m=new THREE.Mesh(b.build(),sqMat);m.castShadow=GFX.q>=1;m.receiveShadow=true;g.add(m);}}
soon({x:AST.x,z:AST.z,r:1400,must:260},function*(){astStart();yield;AST.far=yield*astMake(2.6);AST.far.visible=true;AST.halo.position.set(...AST.L);});
soon({x:AST.x,z:AST.z,r:300,must:70},function*(){AST.near=yield*astMake(1);});
{let t=0;const f=updateTrails;updateTrails=function(dt,live){f(dt,live);if(!AST.g)return;AST.halo.visible=FX.night.value>.05;AST.halo.material.opacity=FX.night.value*(.88+.07*Math.sin(FX.time.value*2.3)+.05*Math.sin(FX.time.value*7.1));if((t-=dt)>0)return;t=.3;const d=Math.hypot(bodyX()-AST.x,bodyZ()-AST.z),n=!!AST.near&&d<(AST.near.visible?95:80);AST.g.visible=d<1500;if(AST.near)AST.near.visible=n;if(AST.far)AST.far.visible=!n;};}
/* on the maps, the GPS and the phone */
PLK.sight={name:'Things to see',near:'Something to see',col:'#4f7f6e',fg:'#ffe9b0',pri:4.7};
PLG.sight={s:'M12 21v-7M7.500 21h9',f:'M12 2.600l2.300 5 5.400.600-4 3.700 1.100 5.400-4.800-2.700-4.800 2.700 1.100-5.400-4-3.700 5.400-.600z'};
NEAR_ORDER.push('sight');
const ALDSEE=[];/* {name,x,z,wx,wz}: where it is, and where you'd stop for it */
{const[x,z]=AST.W(0,13);ALDSEE.push({name:'The statue, Aldbury',x:AST.x,z:AST.z,wx:x,wz:z});}
{const f=trailPlaces;trailPlaces=function(add,way){f(add,way);for(const s of ALDSEE)add('sight',s.name,s.x,s.z,s.way||(s.way={name:s.name,type:'sight',x:s.wx,z:s.wz,y:surfaceH(s.wx,s.wz)}));};_plc=null;}
