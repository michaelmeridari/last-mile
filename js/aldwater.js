/* ---------- Aldbury's water front: the Fen Canal (walls, towpaths, locks, boats), two footbridges over the river, and the railings along it ----------
   Where the canal runs and how high it is: js/am/aldcanal.js. Everything's made a piece at a time as you come near it (roadPiece), and thrown away behind you.
     AWF[]        the footbridges: {x,z,tx,tz,L,h(t)}   x,z the middle, tx,tz along it, L half its length
   Railings: along the river side of Bank Street and Fen Walk, with a gap wherever there's a bridge. */
const AWC={stone:0xa89a86,cope:0xc9bda6,brick:0x7a4a3a,wood:0x2a2622,beam:0x1e1c1c,white:0xece8dc,iron:0x1c2422,path:0x9a8a70};
const awStuff=furnMat;
const awSolid=(p,x,z)=>{const m=new THREE.Mesh(p.build(),awStuff);m.position.set(x,0,z);m.castShadow=GFX.q>=2;m.receiveShadow=true;return m;};
const awAt=s=>{const P=CANAL.pts;let i=1;while(i<P.length-1&&P[i].s<s)i++;const a=P[i-1],b=P[i],t=clamp((s-a.s)/((b.s-a.s)||1),0,1),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,A=P[Math.max(0,i-2)],B=P[Math.min(P.length-1,i+1)],L=Math.hypot(B[0]-A[0],B[1]-A[1]);return{x:lerp(a[0],b[0],t),z:lerp(a[1],b[1],t),tx:(B[0]-A[0])/L,tz:(B[1]-A[1])/L,s};};
/* the ground beside it, finer than the squares of land: rows of points, each [[x,z],...] from the water's edge outwards */
function awLand(rows,ox,oz){const pos=[],col=[],aF=[],nor=[],idx=[],m=rows[0].length;rows.forEach((R,j)=>R.forEach((q,i)=>{const[x,z,o]=q,y=groundH(x,z)-(o>CANAL.out-3?.5:0),e=.6,nx=groundH(x-e,z)-groundH(x+e,z),nz=groundH(x,z-e)-groundH(x,z+e),steep=Math.abs(nx)>2||Math.abs(nz)>2,c=colourAt(x,z,y,0);pos.push(x-ox,y,z-oz);
    if(o<11.3&&o>6){_gc.set(AWC.path);const k=.9+.2*vnoise(x*.7,z*.7);col.push(_gc.r*k,_gc.g*k,_gc.b*k);}else col.push(c.r,c.g,c.b);aF.push(0);const l=Math.hypot(nx,2*e,nz);steep?nor.push(0,1,0):nor.push(nx/l,2*e/l,nz/l);
    if(i&&j){const k=j*m+i,W=[q,R[i-1],rows[j-1][i-1],rows[j-1][i]].every(v=>canalD(v[0],v[1])<CANAL.hw-.05);if(!W)idx.push(k,k-1,k-m-1,k,k-m-1,k-m);}}));
  const g=new THREE.BufferGeometry();for(const[k,A,s]of[['position',pos,3],['normal',nor,3],['color',col,3],['aF',aF,1]])g.setAttribute(k,new THREE.Float32BufferAttribute(A,s));
  /* whichever way round it was laid, it's seen from above */
  for(let i=0;i<idx.length;i+=3){const[a,b,c]=[idx[i]*3,idx[i+1]*3,idx[i+2]*3];if((pos[b+2]-pos[a+2])*(pos[c]-pos[a])-(pos[b]-pos[a])*(pos[c+2]-pos[a+2])<0){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t;}}
  g.setIndex(idx);const M=new THREE.Mesh(g,terrainMat);M.position.set(ox,0,oz);M.receiveShadow=true;return M;}
const AWO=[7,7.6,9,11.2,12.6,15,19,25,33,42,52];
/* a length of quay wall from a to b ({x,z} on the water's edge, y the path there, lo how deep), with its coping. nx,nz points away from the water */
function awWall(p,a,b,nx,nz,ox,oz){const Q=(A,o,y)=>[A.x+nx*o-ox,y,A.z+nz*o-oz],two=(A,B,C,D,c)=>{p.quad(A,B,C,D,c);};const ux=b.x-a.x,uz=b.z-a.z,flip=ux*nz-uz*nx<0,q=(A,B,C,D,c)=>flip?two(B,A,D,C,c):two(A,B,C,D,c);
  const n=Math.max(1,Math.round((Math.min(a.y,b.y)-Math.min(a.lo,b.lo))/.42));for(let i=0;i<n;i++){const f=k=>[lerp(a.lo,a.y-.06,k/n),lerp(b.lo,b.y-.06,k/n)],[a0,b0]=f(i),[a1,b1]=f(i+1);_gc.set(AWC.stone).multiplyScalar(i<2?.6:.84+.24*hash2(i+Math.round(a.x),Math.round(a.z)));q(Q(b,0,b0),Q(a,0,a0),Q(a,0,a1),Q(b,0,b1),_gc.clone());}
  q(Q(b,-.07,b.y-.16),Q(a,-.07,a.y-.16),Q(a,-.07,a.y+.09),Q(b,-.07,b.y+.09),AWC.cope);q(Q(b,-.07,b.y+.09),Q(a,-.07,a.y+.09),Q(a,.62,a.y+.09),Q(b,.62,b.y+.09),AWC.cope);q(Q(a,.62,a.y+.09),Q(a,.62,a.y-.2),Q(b,.62,b.y-.2),Q(b,.62,b.y+.09),AWC.cope);}
/* a narrowboat, bow to +z, its water line at y 0 */
function awBoat(p,x,y,z,rot,L,i){const C=[[0x1f4a3c,0xb8342c],[0x24406a,0xe0b04a],[0x7a2430,0xe8d8a8],[0x2f2a3a,0x6fa0a8],[0x3a5a2a,0xe8863a],[0x5a3a6a,0xf0d060]][i%6],B=C[0],T=C[1],h=L/2,w=1.05,k=0x17181a;p.at(x,y,z,rot);
  const hull=(z0,z1,w0,w1,t0,t1)=>{for(const s of[-1,1]){const A=[s*w0*.9,-.6,z0],D=[s*w1*.9,-.6,z1],E=[s*w1,t1,z1],F=[s*w0,t0,z0];s>0?p.quad(D,A,F,E,k):p.quad(A,D,E,F,k);const G=[s*w1*1.02,t1-.02,z1],H=[s*w0*1.02,t0-.02,z0],U=v=>[v[0],v[1]-.13,v[2]];s>0?p.quad(U(G),U(H),H,G,T):p.quad(U(H),U(G),G,H,T);}p.quad([-w0,t0-.05,z0],[-w1,t1-.05,z1],[w1,t1-.05,z1],[w0,t0-.05,z0],0x5a4a3a);};
  hull(-h+1.2,h-2.6,w,w,.42,.42);hull(h-2.6,h-1.0,w,.62,.42,.58);hull(h-1.0,h,.62,.05,.58,.82);hull(-h,-h+1.2,.62,w,.46,.42);
  const c0=-h+1.9,c1=h-3.3;/* the cabin leans in a little */for(const s of[-1,1]){const A=[s*.92,.40,c0],D=[s*.92,.40,c1],E=[s*.80,1.42,c1],F=[s*.80,1.42,c0];s>0?p.quad(D,A,F,E,B):p.quad(A,D,E,F,B);const n=Math.floor((c1-c0)/2.1);for(let j=0;j<n;j++){const v=c0+(j+.5)*(c1-c0)/n,X=(o,y)=>s*(.92-.1176*(y-.40)+o);p.at(x,y,z,rot);
        const W=(a,b,y0,y1,o,c)=>{const q=[[X(o,y0),y0,a],[X(o,y0),y0,b],[X(o,y1),y1,b],[X(o,y1),y1,a]];s>0?p.quad(q[1],q[0],q[3],q[2],c):p.quad(...q,c);};if(j%3===1){W(v-.62,v+.62,.62,1.2,.012,T);W(v-.56,v+.56,.67,1.15,.02,B);W(v-.2,v+.2,.78,1.04,.026,0xe8e0c8);}else{W(v-.42,v+.42,.72,1.2,.012,0xd8b860);W(v-.36,v+.36,.78,1.14,.02,0x2a3440);}}}
  p.quad([.92,.40,c1],[-.92,.40,c1],[-.80,1.42,c1],[.80,1.42,c1],B);p.quad([-.92,.40,c0],[.92,.40,c0],[.80,1.42,c0],[-.80,1.42,c0],T);p.box(-.30,.42,c0-.02,.30,1.34,c0-.001,B);p.box(-.88,1.42,c0-.12,.88,1.50,c1+.12,0x8a8a82,true);
  p.tube([.42,1.5,c0+1.1],[.42,2.05,c0+1.1],.075,.07,8,k,true);p.tube([.42,1.88,c0+1.1],[.42,1.93,c0+1.1],.085,.085,8,0xd0a040);for(const[v,c]of[[c0+3,0xd8503f],[c0+3.5,0xf0c23a],[c1-1.4,0xe8e4d8]]){p.box(-.3,1.5,v-.14,.02,1.68,v+.14,0x6a4028);for(let j=0;j<4;j++)p.cbox(-.26+j*.085,1.76+.03*(j%2),v,.09,.12,.12,j%2?c:0x5c7a34);}
  p.tube([-.55,1.55,c0+.6],[-.55,1.55,c1-.5],.022,.022,5,0xc8a868);p.box(-.02,.5,-h-.1,.02,1.0,-h+.5,k);p.tube([0,.95,-h+.4],[.05,1.05,-h+1.5],.025,.025,5,T);
  for(const s of[-1,1])for(const v of[-h*.4,h*.3])p.tube([s*1.1,.1,v],[s*1.1,.45,v],.09,.09,7,0x2a2a2c);p.m=null;}
/* a pair of lock gates, shut in a shallow V against the higher water, their beams over the path, a plank to walk over on */
function awGate(p,k,ox,oz){const C=CANAL,q=awAt(C.gates[k]),lo=C.lev[k],hi=C.lev[k+1],yaw=Math.atan2(q.tx,q.tz),top=hi+1.05;p.at(q.x-ox,0,q.z-oz,yaw);
  const w=C.hw,v=1.5;for(const s of[-1,1]){const A=[s*w,0],B=[0,v],L=Math.hypot(w,v),dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,nx=-dz*s,nz=dx*s,P=(t,o)=>[A[0]+dx*t+nx*o,A[1]+dz*t+nz*o];
    const slab=(t0,t1,y0,y1,o0,o1,c)=>{const E=[P(t0,o0),P(t1,o0),P(t1,o1),P(t0,o1)];for(let i=0;i<4;i++){const a=E[i],b=E[(i+1)%4],m=[(E[0][0]+E[2][0])/2,(E[0][1]+E[2][1])/2],cr=(b[0]-a[0])*(a[1]-m[1])-(b[1]-a[1])*(a[0]-m[0]);const F=cr>0?[a,b]:[b,a];p.quad([F[0][0],y0,F[0][1]],[F[1][0],y0,F[1][1]],[F[1][0],y1,F[1][1]],[F[0][0],y1,F[0][1]],c);}
      const cr=(E[1][0]-E[0][0])*(E[2][1]-E[0][1])-(E[1][1]-E[0][1])*(E[2][0]-E[0][0]);const G=cr<0?E:[E[3],E[2],E[1],E[0]];p.quad(...G.map(e=>[e[0],y1,e[1]]),c);};
    slab(0,L,lo-2.4,top-.05,-.09,.09,AWC.wood);for(let i=0;i<5;i++){const y=lerp(lo+.15,top-.35,i/4);slab(.1,L-.05,y-.12,y+.12,-.2,.2,0x3a342e);}slab(L-.3,L,lo-2.4,top+.35,-.2,.2,AWC.beam);slab(-.1,.25,lo-2.4,top+.95,-.22,.22,AWC.beam);
    /* the balance beam, white at the end: out over the path, a bit to one side of the way through */
    slab(-4.4,L-.4,top+.72,top+1.02,-.16,.16,AWC.beam);slab(-4.9,-4.4,top+.70,top+1.04,-.19,.19,AWC.white);{const[X,Z]=P(-2.4,0),c=Math.cos(yaw),n=Math.sin(yaw);addColOnce(q.x+X*c+Z*n,q.z-X*n+Z*c,.22,2.55,yaw+Math.atan2(dx,dz),top-.2,top+1.05);}
    /* a rack and windlass to let the water through, and a leak or two that nobody's ever stopped */
    slab(L*.45-.06,L*.45+.06,top-.1,top+.95,.2,.32,0x5a5f60);slab(L*.45-.16,L*.45+.16,top+.35,top+.7,.18,.42,0x2f5a48);}
  /* the plank, on the high side, with a rail */
  p.box(-w-.3,top-.02,2.1,w+.3,top+.09,3.2,0x8a7252,true);for(const s of[-1,0,1])p.box(s*w*.98-.09,hi-1.5,2.4,s*w*.98+.09,top,2.9,AWC.beam);for(let i=0;i<=5;i++){const x=lerp(-w+.1,w-.1,i/5);p.box(x-.03,top+.09,3.12,x+.03,top+1.05,3.18,AWC.white);}for(const y of[.55,1.0])p.box(-w+.05,top+y,3.125,w-.05,top+y+.05,3.175,AWC.white,true);
  /* the wall under the gate that the higher bed stands behind */p.box(-w,lo-3,-.1,w,hi-2.55,.9,0x6a6052);
  p.m=null;}
/* [metres along, which side, length, which colours] */
const AWBOATS=[[475,1,15,0],[820,-1,14,1],[838,-1,12,3],[1105,1,16,2],[1460,-1,13,5],[1476,-1,15,4],[1980,1,14,0],[2210,-1,16,1]];
const AWLAMPS=[];      /* the globes on the bridges, which glow after dark (below) */
const _awc=new Set();function addColOnce(x,z,hw,hd,r,y0,y1){const k=x.toFixed(1)+','+z.toFixed(1);if(_awc.has(k))return;_awc.add(k);addRect(x,z,hw,hd,r,y0,y1);}
const awFoam=new THREE.MeshBasicMaterial({color:0xdfe8e6,transparent:true,opacity:.5,depthWrite:false});awFoam.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:FX.time,uN:FX.night});s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vL;uniform float uT,uN;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float a=sin(vL.x*7.+vL.z*5.)*.5+.5,b=fract(vL.y*1.3+uT*1.7+a*2.);diffuseColor.a*=(.35+.65*smoothstep(.2,.9,b))*(.5+.5*a);diffuseColor.rgb*=1.-uN*.75;}');};
if(CANAL){const C=CANAL,rv0=(x,z)=>{const r=riverAt(x,z);return r?r.d-r.r.hw:99;};let S0=0;while(S0<200&&rv0(awAt(S0).x,awAt(S0).z)<2)S0+=2;C.S0=S0;
  const cuts=[S0];for(let s=Math.ceil(S0/80)*80;s<C.len;s+=80)if(s-cuts[cuts.length-1]>10)cuts.push(s);cuts.push(C.len);
  for(let c=1;c<cuts.length;c++){const a=cuts[c-1],b=cuts[c],mid=awAt((a+b)/2);roadPiece([{...awAt(a)},{...awAt(b)}],0,1,60,()=>{const out=[],p=new GB(),ox=mid.x,oz=mid.z,ss=[];
      for(let s=a;s<b-.5;s+=5)ss.push(s);ss.push(b);for(const g of C.gates)if(g>a&&g<b)ss.push(g-.01,g+.01);ss.sort((x,y)=>x-y);
      for(const e of[-1,1]){const R=ss.map(s=>{const q=awAt(s);return AWO.map(o=>[q.x-q.tz*e*o,q.z+q.tx*e*o,o]);});out.push(awLand(R,ox,oz));
        for(let i=1;i<ss.length;i++){const f=s=>{const q=awAt(s),x=q.x-q.tz*e*C.hw,z=q.z+q.tx*e*C.hw;return{x,z,y:canalPathH(s),lo:canalLev(s)-2.7,q,in:canalD(x,z)<C.hw-.3};},A=f(ss[i-1]),B=f(ss[i]);if(A.in&&B.in)continue;awWall(p,A,B,-A.q.tz*e,A.q.tx*e,ox,oz);}
        /* bollards along the edge */for(let s=a+7;s<b;s+=16){const q=awAt(s),o=8.0,x=q.x-q.tz*e*o,z=q.z+q.tx*e*o,y=canalPathH(s);if(C.gates.some(g=>Math.abs(g-s)<7)||rv0(x,z)<3)continue;p.at(x-ox,y,z-oz,0);p.tube([0,-.1,0],[0,.42,0],.13,.11,8,AWC.iron);p.tube([0,.42,0],[0,.52,0],.17,.15,8,AWC.white,true);p.m=null;}}
      C.gates.forEach((g,k)=>{if(g>=a&&g<b)awGate(p,k,ox,oz);});
      /* the water: a flat ribbon for each reach */
      const pos=[],idx=[];for(let i=1;i<ss.length;i++){const l=canalLev((ss[i-1]+ss[i])/2),A=awAt(ss[i-1]),B=awAt(ss[i]),k=pos.length/3;if(ss[i]-ss[i-1]<.1)continue;for(const q of[A,B])for(const e of[-1,1])pos.push(q.x-q.tz*e*(C.hw+.05)-ox,l,q.z+q.tx*e*(C.hw+.05)-oz);idx.push(k,k+1,k+2,k+1,k+3,k+2);}
      {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));for(let i=0;i<idx.length;i+=3){const[u,v,w]=[idx[i]*3,idx[i+1]*3,idx[i+2]*3];if((pos[v+2]-pos[u+2])*(pos[w]-pos[u])-(pos[v]-pos[u])*(pos[w+2]-pos[u+2])<0){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t;}}g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,waterMat);m.position.set(ox,0,oz);out.push(m);}
      /* water through the gates */
      {const f=new GB();C.gates.forEach((g,k)=>{if(g<a||g>=b)return;const q=awAt(g);f.at(q.x-ox,0,q.z-oz,Math.atan2(q.tx,q.tz));for(const[x,w]of[[-3.4,.5],[.05,.22],[2.8,.35]]){const z=1.5*(1-Math.abs(x)/7)-.32;f.quad([x+w,C.lev[k],z-.3],[x-w,C.lev[k],z-.3],[x-w*.6,C.lev[k+1]-.2,z],[x+w*.6,C.lev[k+1]-.2,z],0xffffff);}f.m=null;});if(f.k){const m=new THREE.Mesh(f.build(),awFoam);m.position.set(ox,0,oz);out.push(m);}}
      /* a boat here and there */
      for(const[s,e,L,i]of AWBOATS)if(s>=a&&s<b){const q=awAt(s),o=e*(C.hw-1.35);awBoat(p,q.x-q.tz*o-ox,canalLev(s),q.z+q.tx*o-oz,Math.atan2(q.tx,q.tz)+(i%2?Math.PI:0),L,i);}
      out.push(awSolid(p,ox,oz));return out;},2250);}
}

/* ---- the basin at the end of it: quays all round, boats side by side, two old cranes ---- */
if(CANAL){const B=CANAL.basin,y=canalLev(CANAL.len),h=y+1.05,X0=B.x-B.hw,X1=B.x+B.hw,Z0=B.z-B.hd,Z1=B.z+B.hd;
  const side=[[X0,Z0,X1,Z0,0,-1],[X1,Z0,X1,Z1,1,0],[X1,Z1,X0,Z1,0,1],[X0,Z1,X0,Z0,-1,0]],inC=(x,z)=>{const e=awAt(CANAL.len);return Math.abs((x-e.x)*e.tz-(z-e.z)*e.tx)<CANAL.hw-.05&&Math.abs(z-Z0)<2;};
  side.forEach(([ax,az,bx,bz,nx,nz],k)=>roadPiece([{x:ax,z:az},{x:bx,z:bz}],0,1,60,()=>{const p=new GB(),out=[],ox=(ax+bx)/2,oz=(az+bz)/2,L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/5),R=[];
    const at=t=>[lerp(ax,bx,t),lerp(az,bz,t)];for(let i=0;i<=n;i++){const[x,z]=at(i/n);R.push(AWO.map(o=>[x+nx*(o-7),z+nz*(o-7),o]));}
    /* round the corner to the next side */const[mx,mz]=side[(k+1)%4].slice(4);for(let i=1;i<=6;i++){const a=i/6*Math.PI/2,c=Math.cos(a),s=Math.sin(a);R.push(AWO.map(o=>[bx+(nx*c+mx*s)*(o-7),bz+(nz*c+mz*s)*(o-7),o]));}
    out.push(awLand(R,ox,oz));
    for(let i=1;i<=n;i++){let[x0,z0]=at((i-1)/n),[x1,z1]=at(i/n);const m=4;for(let j=0;j<m;j++){const a=[lerp(x0,x1,j/m),lerp(z0,z1,j/m)],b=[lerp(x0,x1,(j+1)/m),lerp(z0,z1,(j+1)/m)];if(inC((a[0]+b[0])/2,(a[1]+b[1])/2))continue;awWall(p,{x:a[0],z:a[1],y:h,lo:y-2.7},{x:b[0],z:b[1],y:h,lo:y-2.7},nx,nz,ox,oz);}
      const x=(x0+x1)/2+nx*1.1,z=(z0+z1)/2+nz*1.1;if(i%3===0&&!inC(x,z)){p.at(x-ox,h,z-oz,0);p.tube([0,-.1,0],[0,.42,0],.13,.11,8,AWC.iron);p.tube([0,.42,0],[0,.52,0],.17,.15,8,AWC.white,true);p.m=null;}}
    if(k===0){const e=awAt(CANAL.len);const q=new THREE.PlaneGeometry(2*B.hw+.1,2*B.hd+.1);q.rotateX(-Math.PI/2);const m=new THREE.Mesh(q,waterMat);m.position.set(B.x,y-.004,B.z);out.push(m);
      /* the water of the canal itself stops on the line of the quay, or a hand's breadth inside it */
      const w=new GB();w.quad([e.x-8.4-ox,0,Z0+.2-oz],[e.x+8.4-ox,0,Z0+.2-oz],[e.x+8.4-ox,0,Z0-6-oz],[e.x-8.4-ox,0,Z0-6-oz],0xffffff);const wm=new THREE.Mesh(w.build(),waterMat);wm.position.set(ox,y-.008,oz);out.push(wm);}
    if(k===1||k===3)for(let i=0;i<7;i++){const z=B.z-B.hd+16+i*15.5;if(i===3)continue;const len=11+((i*7+k*3)%5),x=k===1?X1-len/2-.9:X0+len/2+.9;awBoat(p,x-ox,y,z-oz,(k===1?1:-1)*Math.PI/2,len,i+k);
      /* and a finger of planks between it and the next */
      const px=k===1?X1-5:X0+5;p.box(px-5-ox,h-.42,z+2.6-oz,px+5-ox,h-.30,z+3.7-oz,0x7a6448,true);for(const u of[-4.4,0,4.4])for(const v of[2.7,3.6])p.box(px+u-.07-ox,y-2.6,z+v-.07-oz,px+u+.07-ox,h-.2,z+v+.07-oz,AWC.wood);}
    if(k===2)for(const u of[-48,30]){/* an iron crane on a stone drum */const x=B.x+u,z=Z1+5;p.at(x-ox,h,z-oz,u<0?.5:-.35);p.tube([0,-.6,0],[0,1.0,0],1.35,1.25,16,AWC.stone,true);p.tube([0,1,0],[0,5.4,0],.24,.17,10,AWC.iron,true);p.tube([0,1.3,0],[0,6.9,-6.4],.16,.12,8,AWC.iron);p.tube([0,5.3,0],[0,6.9,-6.4],.05,.05,6,AWC.iron);p.tube([0,5.3,0],[0,1.6,1.7],.05,.05,6,AWC.iron);p.box(-.5,1.5,.5,.5,2.1,1.7,0x3a4a48,true);p.tube([-.62,1.9,.9],[.62,1.9,.9],.32,.32,12,0x6a4a34,true);p.tube([0,6.85,-6.4],[0,3.1,-6.4],.025,.025,5,0x2a2a2a);p.tube([0,3.1,-6.4],[0,2.75,-6.4],.09,.05,6,AWC.iron,true);
        p.box(-.6,1.45,-7.0,.6,2.75,-5.8,0x9a7a52,true);for(const v of[-.3,.3])p.box(-.62,1.43,-6.4+v-.05,.62,2.77,-6.4+v+.05,0x4a3626,true);p.m=null;addColOnce(x,z,1.3,1.3,0,h-1,h+3);}
    out.push(awSolid(p,ox,oz));return out;},2250));}

/* ---- two white footbridges over the river, for people. Bikes are asked to go round; there's a post in the way ---- */
const AWF=[];
{const mk=(X,Z)=>{const r=riverAt(X,Z);if(!r)return;const P=r.r.pts,a=P[r.i-1],b=P[r.i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=-(b[1]-a[1])/l,tz=(b[0]-a[0])/l,[x,z]=P[r.i];const y=r.r.lev[r.i],end=s=>{/* out to the pavement of the street along the bank */for(let d=30;d<80;d+=.5){const q=roadAt(x+tx*s*d,z+tz*s*d);if(q&&q.d<q.r.half+3.6)return{d,y:q.y+.15};}return{d:52,y:y+4};};
    AWF.push({x,z,tx,tz,A:end(-1),B:end(1),y,h(u){const L=u<0?this.A:this.B,t=clamp(Math.abs(u)/L.d,0,1),m=this.y+5.9;return lerp(m,L.y,t*t*(3-2*t)*.55+t*.45);}});};
  mk(16550,-7270);mk(17520,-6700);
  for(const F of AWF){F.loc=(x,z)=>{const dx=x-F.x,dz=z-F.z;return[dx*F.tx+dz*F.tz,dx*F.tz-dz*F.tx];};const W=1.35,yaw=Math.atan2(F.tx,F.tz);
    for(const s of[-1,1])for(let u=-F.A.d+.6;u<F.B.d-1;u+=4){const e=Math.min(F.B.d-.6,u+4),m=(u+e)/2;addRect(F.x+F.tx*m+F.tz*s*(W+.08),F.z+F.tz*m-F.tx*s*(W+.08),.08,(e-u)/2+.05,yaw,Math.min(F.h(u),F.h(e))-1,Math.max(F.h(u),F.h(e))+1.4);}
    for(const u of[-F.A.d+.9,F.B.d-.9])addCirc(F.x+F.tx*u,F.z+F.tz*u,.12,F.h(u)-1,F.h(u)+1.1);
    /* the towers, down in the shallows */const TW=17.5;for(const u of[-TW,TW])for(const s of[-1,1])addCirc(F.x+F.tx*u+F.tz*s*1.75,F.z+F.tz*u-F.tx*s*1.75,.3);
    roadPiece([{x:F.x-F.tx*F.A.d,z:F.z-F.tz*F.A.d},{x:F.x+F.tx*F.B.d,z:F.z+F.tz*F.B.d}],0,1,6,()=>{const p=new GB(),w=AWC.white,n=48;p.at(0,0,0,yaw);const U=i=>lerp(-F.A.d,F.B.d,i/n);
      const cable=u=>{const a=Math.abs(u);if(a<=TW)return F.y+7.2+7.6*Math.pow(a/TW,2);const L=u<0?F.A:F.B;return lerp(F.y+14.8,L.y+.5,clamp((a-TW)/(L.d-3-TW),0,1));};
      for(let i=0;i<n;i++){const a=U(i),b=U(i+1),ya=F.h(a),yb=F.h(b),qd=(x0,x1,o0,o1,c)=>p.quad([x0,ya+o0,a],[x0,yb+o0,b],[x1,yb+o1,b],[x1,ya+o1,a],c);qd(-W,W,0,0,i%2?0x9a8460:0x94805c);
        p.quad([-W,ya-.32,a],[W,ya-.32,a],[W,yb-.32,b],[-W,yb-.32,b],0xb8b4a8);for(const s of[-1,1]){const X=s*W,Q=(x,y0,y1,c)=>s>0?p.quad([x,ya+y0,a],[x,ya+y1,a],[x,yb+y1,b],[x,yb+y0,b],c):p.quad([x,yb+y0,b],[x,yb+y1,b],[x,ya+y1,a],[x,ya+y0,a],c);Q(X,-.34,.10,w);Q(X-s*.06,.1,-.34,w);
          for(const y of[.45,.78])p.tube([X,ya+y,a],[X,yb+y,b],.018,.018,5,w);p.tube([X,ya+1.12,a],[X,yb+1.12,b],.045,.045,7,w);p.box(X-.035,ya-.1,a-.035,X+.035,ya+1.12,a+.035,w);
          /* the cable, and a hanger to each post */const xc=u=>s*(W+.05+.35*clamp(1-Math.abs(Math.abs(u)-TW)/9,0,1));p.tube([xc(a),cable(a),a],[xc(b),cable(b),b],.055,.055,6,w);if(cable(a)-ya>1.5&&Math.abs(a)<F.A.d-4)p.tube([X,ya,a],[xc(a),cable(a),a],.016,.016,4,w);}}
      for(const u of[-TW,TW]){for(const s of[-1,1]){p.tube([s*1.95,F.y-3,u],[s*1.72,F.y+15.1,u],.26,.17,10,w);p.tube([s*1.72,F.y+15.1,u],[s*1.72,F.y+15.6,u],.24,.05,10,0xd0a24a,true);p.tube([s*1.95,F.y-3,u],[s*1.95,F.y+1.2,u],.75,.6,12,AWC.stone,true);}for(const y of[10.2,14.2])p.box(-1.75,F.y+y,u-.09,1.75,F.y+y+.26,u+.09,w,true);p.box(-1.9,F.h(u)-.66,u-.16,1.9,F.h(u)-.34,u+.16,w,true);}
      for(const[u,L]of[[-F.A.d,F.A],[F.B.d,F.B]]){const s=Math.sign(u);p.tube([0,L.y-.2,u-s*.9],[0,F.h(u-s*.9)+.95,u-s*.9],.08,.07,8,AWC.iron,true);for(const e of[-1,1]){p.box(e*(W+.3)-.28,L.y-3.5,u-s*3-.6,e*(W+.3)+.28,L.y+.72,u-s*3+.6,AWC.stone);p.box(e*(W+.3)-.34,L.y+.72,u-s*3-.66,e*(W+.3)+.34,L.y+.84,u-s*3+.66,AWC.cope);p.tube([e*(W+.3),L.y+.84,u-s*3],[e*(W+.3),L.y+2.9,u-s*3],.05,.04,7,AWC.iron);p.tube([e*(W+.3),L.y+2.9,u-s*3],[e*(W+.3),L.y+3.25,u-s*3],.17,.12,8,0xffe2a8,true);}
        /* an apron where it meets the bank */p.box(-W-.1,L.y-2.4,Math.min(u,u-s*2.5),W+.1,L.y-.03,Math.max(u,u-s*2.5),AWC.stone);}
      p.m=null;const m=new THREE.Mesh(p.build(),awStuff);m.position.set(F.x,0,F.z);m.castShadow=GFX.q>=2;return m;},4200);}
  /* you walk on their decks, and on the planks over the lock gates */
  const c0=courtAt;courtAt=(x,z)=>{for(const F of AWF){if(Math.abs(x-F.x)>62||Math.abs(z-F.z)>62)continue;const[u,v]=F.loc(x,z);if(Math.abs(v)<1.42&&u>-F.A.d&&u<F.B.d)return{kind:'square',s:{y:F.h(u)-.07}};}
    if(CANAL&&x>15400&&x<16000&&z>-7920&&z<-6900){const c=canalAt(x,z);if(c&&c.d<CANAL.hw+.35)for(let k=0;k<CANAL.gates.length;k++){const g=CANAL.gates[k];if(c.s>g+2.0&&c.s<g+3.3)return{kind:'square',s:{y:CANAL.lev[k+1]+1.07}};}}
    return c0?c0(x,z):null;};}

/* ---- iron railings along the river, on the outside of the pavement, and a lamp's worth of flower baskets ---- */
for(const r of ROADS){if(r.name!=='Bank Street'&&r.name!=='Fen Walk'||!r.city)continue;const rv=riverAt(r.pts[r.n>>1].x,r.pts[r.n>>1].z),q=r.pts[r.n>>1],c=rv.r.pts[rv.i],e=(c[0]-q.x)*-q.tz+(c[1]-q.z)*q.tx>0?1:-1,O=r.half+3.35;
  const ok=k=>{const p=r.pts[k],x=p.x-p.tz*e*O,z=p.z+p.tx*e*O;if(p.br||kerbHit(x,z,p.y,.12))return false;const n=roadAt(x,z);if(n&&n.r!==r&&n.d<n.r.half+4.4)return false;return!AWF.some(F=>{const[u,v]=F.loc(x,z);return Math.abs(v)<5.5&&Math.abs(u)<70;});};
  const on=r.pts.map((p,k)=>ok(k));
  for(let i0=0;i0<r.n-1;i0+=20){const i1=Math.min(r.n-1,i0+20);let any=false;for(let i=i0;i<i1;i++)if(on[i]&&on[i+1])any=true;if(!any)continue;
    for(let i=i0;i<i1;i++)if(on[i]&&on[i+1]){const a=r.pts[i],b=r.pts[i+1],ax=a.x-a.tz*e*O,az=a.z+a.tx*e*O,bx=b.x-b.tz*e*O,bz=b.z+b.tx*e*O;addRect((ax+bx)/2,(az+bz)/2,.07,Math.hypot(bx-ax,bz-az)/2+.05,Math.atan2(bx-ax,bz-az),Math.min(a.y,b.y)-2,Math.max(a.y,b.y)+1.3);}
    roadPiece(r.pts,i0,i1,12,()=>{const p=new GB(),o=r.pts[i0],K=AWC.iron;for(let i=i0;i<i1;i++){if(!on[i]||!on[i+1])continue;const a=r.pts[i],b=r.pts[i+1],A=[a.x-a.tz*e*O-o.x,a.y+.13,a.z+a.tx*e*O-o.z],B=[b.x-b.tz*e*O-o.x,b.y+.13,b.z+b.tx*e*O-o.z],yaw=Math.atan2(B[0]-A[0],B[2]-A[2]),up=(v,h)=>[v[0],v[1]+h,v[2]];
        for(const[h,w]of[[.98,.03],[.80,.016],[.12,.02]])p.tube(up(A,h),up(B,h),w,w,5,K);const n=Math.max(4,Math.round(Math.hypot(B[0]-A[0],B[2]-A[2])/.5));for(let k=0;k<n;k++){const t=k/n,x=lerp(A[0],B[0],t),y=lerp(A[1],B[1],t),z=lerp(A[2],B[2],t);if(k%4){p.box(x-.011,y+.12,z-.011,x+.011,y+.98,z+.011,K);}else{p.box(x-.035,y-.35,z-.035,x+.035,y+1.08,z+.035,K);p.tube([x,y+1.08,z],[x,y+1.2,z],.05,.01,6,K);}}
        /* the kerb it stands on, down into the bank */p.at(0,0,0,0);const L=.12,nx=Math.cos(yaw)*L,nz=-Math.sin(yaw)*L,Q=(v,s,h)=>[v[0]+nx*s,v[1]+h,v[2]+nz*s];p.quad(Q(A,1,.03),Q(B,1,.03),Q(B,-1,.03),Q(A,-1,.03),0x9a9486);p.quad(Q(A,-1,.03),Q(B,-1,.03),Q(A,1,.03),Q(A,1,.03),0x9a9486);for(const s of[-1,1]){const F=[Q(A,s,-1.2),Q(B,s,-1.2),Q(B,s,.03),Q(A,s,.03)];s>0?p.quad(...F,0x8e887a):p.quad(F[1],F[0],F[3],F[2],0x8e887a);}p.m=null;}
      return p.k?awSolid(p,o.x,o.z):null;},700);}}

/* ---- the road bridges: faced in stone, with arches, cutwaters and a pair of lamps over every pier. The decks and parapets under all that are net.js's own ---- */
{const runOf=(name,near)=>{const o=[];for(const r of ROADS){if(!r.city||r.name!==name)continue;let i=0;while(i<r.n){if(!r.pts[i].br){i++;continue;}let j=i;while(j<r.n-1&&r.pts[j+1].br)j++;o.push(r.pts.slice(i,j+1));i=j+1;}}return o;};
  const B=[];for(const n of['Mill Bridge','Dock Street','Castle Road','Fen Road'])B.push(...runOf(n));{const a=runOf('Cathedral Road')[0],b=runOf('High Street')[0];if(a&&b)B.push(a.slice().reverse().concat(b.slice(1)));}
  for(const P0 of B){if(P0.length<3)continue;const P=[];let s=0;for(let i=1;i<P0.length;i++){const a=P0[i-1],b=P0[i],l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.round(l));for(let k=i>1?1:0;k<=n;k++)P.push({x:lerp(a.x,b.x,k/n),z:lerp(a.z,b.z,k/n),y:lerp(a.y,b.y,k/n)});}
    P.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-P[i-1].x,p.z-P[i-1].z);p.s=s;const a=P[Math.max(0,i-3)],b=P[Math.min(P.length-1,i+3)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;});
    /* the water it goes over: from where to where, and how high */
    let w0=1e9,w1=-1e9,lev=0;for(const p of P){const c=canalAt(p.x,p.z),r=riverAt(p.x,p.z);if(c&&c.d<CANAL.hw+1){w0=Math.min(w0,p.s);w1=Math.max(w1,p.s);lev=canalLev(c.s);}else if(r&&r.d<r.r.hw+3){w0=Math.min(w0,p.s);w1=Math.max(w1,p.s);lev=r.r.lev[r.i];}}
    if(w1<w0)continue;w0-=1.5;w1+=1.5;const n=Math.max(1,Math.round((w1-w0)/19)),sp=(w1-w0)/n,pw=n>1?1.25:0,O=4.5+3+.62,top=y=>y-1.02;
    const under=(s,y)=>{if(s<=w0||s>=w1)return -99;const k=Math.floor((s-w0)/sp),x=s-w0-(k+.5)*sp,h=sp/2-pw;if(Math.abs(x)>=h)return -99;const base=lev+.55,rise=Math.min(top(y)-.45-base,h*.62);return base+rise*Math.sqrt(1-(x/h)**2*.94)-rise*Math.sqrt(.06)*Math.abs(x/h);};
    const S=[];for(let q=0;q<=s;q+=.75)S.push(q);for(let k=0;k<n;k++)for(const e of[-1,1]){const m=w0+(k+.5)*sp+e*(sp/2-pw);S.push(m-.01,m+.01);}S.sort((a,b)=>a-b);const at=q=>{let i=1;while(i<P.length-1&&P[i].s<q)i++;const a=P[i-1],b=P[i],t=clamp((q-a.s)/((b.s-a.s)||1),0,1);return{x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),y:lerp(a.y,b.y,t),tx:b.tx,tz:b.tz,s:q};};
    const M=at((w0+w1)/2);for(let k=1;k<n;k++){const q=at(w0+k*sp);addRect(q.x,q.z,O+.9,pw+.1,Math.atan2(q.tx,q.tz),lev-4,q.y-1.6);}
    roadPiece(P,0,P.length-1,14,()=>{const p=new GB(),ox=M.x,oz=M.z,V=(q,e,o,y)=>[q.x-q.tz*e*o-ox,y,q.z+q.tx*e*o-oz],shade=(q,k)=>_gc.set(0xb09a80).multiplyScalar(k*(.86+.22*hash2(Math.floor(q.s/.9),k*7|0))).clone();
      for(let i=1;i<S.length;i++){const a=at(S[i-1]),b=at(S[i]),m=(S[i-1]+S[i])/2,ua=Math.abs(S[i]-S[i-1])<.1?-99:Math.max(under(S[i-1],a.y),under(m,a.y)>-90?lev-.3:-99),ub=Math.abs(S[i]-S[i-1])<.1?-99:Math.max(under(S[i],b.y),under(m,b.y)>-90?lev-.3:-99),arch=under(m,a.y)>-90,ga=arch?ua:Math.min(lev-2.7,groundH(a.x,a.z)-1),gb=arch?ub:Math.min(lev-2.7,groundH(b.x,b.z)-1);
        for(const e of[-1,1]){const q=(A,B,C,D,c)=>e>0?p.quad(A,B,C,D,c):p.quad(B,A,D,C,c),ya=a.y+.98,yb=b.y+.98;
          /* the face, in courses */const N=Math.max(1,Math.round((ya-Math.max(ga,lev-1))/.62));for(let j=0;j<N;j++){const f=(g,y,t)=>lerp(g,y,t);q(V(a,e,O,f(ga,ya,j/N)),V(b,e,O,f(gb,yb,j/N)),V(b,e,O,f(gb,yb,(j+1)/N)),V(a,e,O,f(ga,ya,(j+1)/N)),shade({s:S[i]+j*3.7},j%2?1:.94));}
          /* a string course at the level of the road, and the coping */for(const[y0,y1,o]of[[-.12,.10,.13],[.98,1.16,.10]]){q(V(a,e,O+o,a.y+y0),V(b,e,O+o,b.y+y0),V(b,e,O+o,b.y+y1),V(a,e,O+o,a.y+y1),AWC.cope);q(V(a,e,O+o,a.y+y1),V(b,e,O+o,b.y+y1),V(b,e,O-(y1>1?.5:0),b.y+y1),V(a,e,O-(y1>1?.5:0),a.y+y1),AWC.cope);q(V(a,e,O,a.y+y0),V(b,e,O,b.y+y0),V(b,e,O+o,b.y+y0),V(a,e,O+o,a.y+y0),0x7a6c5a);}
          /* the ring of stones round the arch */if(arch){q(V(a,e,O+.07,ga-.02),V(b,e,O+.07,gb-.02),V(b,e,O+.07,Math.min(gb+.5,yb-1.2)),V(a,e,O+.07,Math.min(ga+.5,ya-1.2)),i%2?AWC.cope:0xb6a88e);q(V(a,e,O+.07,Math.min(ga+.5,ya-1.2)),V(b,e,O+.07,Math.min(gb+.5,yb-1.2)),V(b,e,O,Math.min(gb+.5,yb-1.2)),V(a,e,O,Math.min(ga+.5,ya-1.2)),AWC.cope);}}
        if(arch){/* the vault, seen from the water */p.quad(V(a,1,O+.07,ga),V(a,-1,O+.07,ga),V(b,-1,O+.07,gb),V(b,1,O+.07,gb),shade({s:S[i]},.62));p.quad(V(b,1,O+.07,gb),V(b,-1,O+.07,gb),V(a,-1,O+.07,ga),V(a,1,O+.07,ga),shade({s:S[i]},.62));}}
      /* the piers: their sides, a pointed cutwater up and down stream, and a lamp over each */
      for(let k=0;k<=n;k++){const q=at(w0+k*sp),yaw=Math.atan2(q.tx,q.tz);p.at(q.x-ox,0,q.z-oz,yaw);if(k&&k<n){p.box(-O,lev-4,-pw,O,lev+.8,pw,0x8e7f6a);for(const e of[-1,1]){const T=lev+1.9,w=pw+.12,A=[e*(O+.02),-w],Bp=[e*(O+1.7),0],C=[e*(O+.02),w];for(const[u,v]of[[A,Bp],[Bp,C]]){const Q=[[u[0],lev-4,u[1]],[v[0],lev-4,v[1]],[v[0],T,v[1]],[u[0],T,u[1]]];e<0?p.quad(...Q,0xa08e76):p.quad(Q[1],Q[0],Q[3],Q[2],0xa08e76);const H=[e*O,T+1.1,0],t=[[u[0],T,u[1]],[v[0],T,v[1]],H];e<0?p.tri(...t,AWC.cope):p.tri(t[1],t[0],t[2],AWC.cope);}}}
        for(const e of[-1,1]){const x=e*(O-.22),y=q.y+1.16;p.box(x-.42,y-.35,-.42,x+.42,y+.12,.42,AWC.cope);p.tube([x,y+.1,0],[x,y+.5,0],.20,.11,10,AWC.iron);p.tube([x,y+.5,0],[x,y+2.6,0],.07,.055,8,AWC.iron);p.tube([x,y+2.6,0],[x,y+2.72,0],.16,.16,8,AWC.iron,true);p.tube([x,y+2.72,0],[x,y+3.2,0],.13,.20,8,0xffe9bd);p.tube([x,y+3.2,0],[x,y+3.42,0],.25,.05,8,AWC.iron,true);}p.m=null;}
      return awSolid(p,ox,oz);},6000);
    AWLAMPS.push(...Array.from({length:n+1},(_,k)=>{const q=at(w0+k*sp);return[-1,1].map(e=>[q.x-q.tz*e*(O-.22),q.y+4.12,q.z+q.tx*e*(O-.22)]);}).flat());}}
/* the lamps' light: one little ball for each, all in one */
if(AWLAMPS.length){for(const F of AWF)for(const[u,L]of[[-F.A.d+3,F.A],[F.B.d-3,F.B]])for(const e of[-1,1])AWLAMPS.push([F.x+F.tx*u+F.tz*e*1.65,L.y+3.07,F.z+F.tz*u-F.tx*e*1.65]);
  const m=new THREE.InstancedMesh(new THREE.SphereGeometry(.23,8,6),new THREE.MeshBasicMaterial({color:0xffdf9e,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}),AWLAMPS.length),o=new THREE.Object3D();AWLAMPS.forEach((q,i)=>{o.position.set(...q);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.frustumCulled=false;m.visible=false;scene.add(m);
  m.onBeforeRender=()=>{m.material.opacity=.9*FX.night.value;};AWLAMPS.m=m;}
function aldWaterTick(){if(AWLAMPS.m)AWLAMPS.m.visible=FX.night.value>.05&&Math.hypot(bodyX()-17000,bodyZ()+6900)<2600;}
{const f=updateTrails;updateTrails=function(dt,live){f(dt,live);aldWaterTick();};}

/* ---- Market Square, outside the part where things go on: two lawns with paths through them, rows of trees, benches and lamps ---- */
{const S=SQUARES.find(S=>S.k==='ald'),Y=S?S.Y:18,tree=(x,z,k)=>{bucket(STREET_TREES,x,z,{kind:k%3?'ash':'birch',x,y:Y,z,rot:x*1.7+z,v:k%3,tint:.1-(k%4)*.06,size:6.6+(k%4)*.45});addCirc(x,z,.24,Y-1,Y+5);pits.push([x,z]);},pits=[],
   poly=PEDS[0],inset=(x,z,m)=>inPoly(x,z,poly)&&polyEdgeDist(x,z,poly)>=m-.1;
 if(S){let k=0;
  /* along the three streets and the far side, 5 m in, every 13 m. Nothing on the way in from the bridge */
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor((l-12)/13);if(n<1)continue;let cx=0,cz=0;for(const q of poly){cx+=q[0]/poly.length;cz+=q[1]/poly.length;}let nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if((cx-a[0])*nx+(cz-a[1])*nz<0){nx=-nx;nz=-nz;}
    for(let j=0;j<=n;j++){const t=(6+(l-12)*j/n)/l,x=lerp(a[0],b[0],t)+nx*5,z=lerp(a[1],b[1],t)+nz*5;if(Math.hypot(x-17044,z+7082)<44||!inset(x,z,4.6)||pits.some(q=>Math.hypot(q[0]-x,q[1]-z)<8)||SQS.at(x,z)||Math.hypot(x-17173,z+7269)<20)continue;tree(x,z,k++);
      if(j%2&&j<n){const u=t+6.5/l,X=lerp(a[0],b[0],u)+nx*5,Z=lerp(a[1],b[1],u)+nz*5;if(inset(X,Z,4.6)&&!SQS.at(X,Z)&&Math.hypot(X-17044,Z+7082)>44){bucket(BENCHES,X,Z,{x:X,z:Z,y:Y,rot:Math.atan2(nx,nz)});addRect(X,Z,.95,.3,Math.atan2(nx,nz),Y-1,Y+.6);}}}}
  /* an avenue in from the bridge, past the statue on both sides, to where things go on */
  {const ax=17056,az=-7090,bx=17164,bz=-7119,l=Math.hypot(bx-ax,bz-az),tx=(bx-ax)/l,tz=(bz-az)/l;for(let d=20;d<l-3;d+=13.5)for(const e of[-1,1]){const x=ax+tx*d-tz*e*17,z=az+tz*d+tx*e*17;if(!inset(x,z,4)||SQS.at(x,z)||pits.some(q=>Math.hypot(q[0]-x,q[1]-z)<9))continue;tree(x,z,k++);
      /* a lamp a little inside each tree, its light on the way through */{const u=x+tz*e*4.4+tx*2.2,v=z-tx*e*4.4+tz*2.2;if(Math.hypot(u-ALDSTAT.x,v-ALDSTAT.z)>9){bucket(LAMPS,u,v,{x:u,z:v,y:Y,rot:Math.atan2(tz*e,-tx*e),hy:[0,0]});addCirc(u,v,.25,Y-1,Y+7);}}
      const X=x+tx*6.7,Z=z+tz*6.7;if(d+7<l-6&&inset(X,Z,4)){bucket(BENCHES,X,Z,{x:X,z:Z,y:Y,rot:Math.atan2(tz*e,-tx*e)});addRect(X,Z,.95,.3,Math.atan2(tz*e,-tx*e),Y-1,Y+.6);}}}
  /* the lawns: [middle x, z, half across, half along] */
  const beds=[];for(const[cx,cz,hw,hd]of[[17181,-7204,34,25],[17188,-7030,27,19]]){const g=2.1;for(const a of[-1,1])for(const b of[-1,1])beds.push({x:cx+a*(hw+g)/2,z:cz+b*(hd+g)/2,hw:(hw-g)/2,hd:(hd-g)/2,a,b,cx,cz});
    /* a round bed in the middle, where the paths meet */beds.push({x:cx,z:cz,r:1,cx,cz});}
  const ok=beds.filter(b=>b.r||[[-1,-1],[1,-1],[1,1],[-1,1]].every(([u,v])=>inset(b.x+u*b.hw,b.z+v*b.hd,6)));ALD.beds=ok;
  for(const b of ok){if(b.r)continue;for(const[u,v]of[[-b.a*.1,-b.b*.05],[b.a*.62,b.b*.55]]){tree(b.x+u*b.hw,b.z+v*b.hd,k++);pits.pop();}
    /* benches on the paths, and a lamp at the outer corner */const bz=b.cz+b.b*(b.hd+.5),X=b.cx+b.a*1.75;bucket(BENCHES,X,bz,{x:X,z:bz,y:Y,rot:-b.a*Math.PI/2});addRect(X,bz,.3,.95,0,Y-1,Y+.6);
    const lx=b.x+b.a*(b.hw+1.2),lz=b.z+b.b*(b.hd+1.2);bucket(LAMPS,lx,lz,{x:lx,z:lz,y:Y,rot:Math.atan2(-b.a,-b.b),hy:[0,0]});addCirc(lx,lz,.25,Y-1,Y+7);}
  for(const cz of[-7204,-7030])roadPiece([{x:17185,z:cz}],0,0,42,()=>{const p=new GB(),ox=17185,r=mulberry(cz);
    for(const b of ok){if(b.cz!==cz)continue;const X=b.x-ox,Z=b.z-cz;if(b.r){p.at(X,Y,Z,0);p.tube([0,-.3,0],[0,.42,0],1.25,1.2,20,AWC.cope,true);p.tube([0,.42,0],[0,.46,0],1.0,1.0,20,0x3a2c22,true);for(let i=0;i<46;i++){const a=r()*6.28,q=Math.sqrt(r())*.92;p.cbox(Math.cos(a)*q,.55+r()*.16,Math.sin(a)*q,.15,.2,.15,[0x5c7a34,0xd8503f,0xf0c23a,0x5c7a34,0xe8e4d8][i%5]);}p.m=null;continue;}
      const kerb=.22;p.box(X-b.hw-kerb,Y-.4,Z-b.hd-kerb,X+b.hw+kerb,Y+.16,Z+b.hd+kerb,AWC.cope);
      /* the grass, a little domed, and a border of flowers along the paths */
      const n=6,H=(u,v)=>Y+.17+.22*(1-u*u)*(1-v*v),c=(i,j)=>_gc.set(0x5a7a34).multiplyScalar(.9+.2*hash2(i*3+cz,j*7)).clone();for(let i=0;i<n;i++)for(let j=0;j<n;j++){const f=(a,q)=>{const u=a/n*2-1,v=q/n*2-1;return[X+u*b.hw,H(u,v),Z+v*b.hd];};p.quad(f(i,j+1),f(i+1,j+1),f(i+1,j),f(i,j),c(i,j));}
      for(let i=0;i<70;i++){const t=r(),side=r()<b.hw/(b.hw+b.hd),x=side?X+(t*2-1)*b.hw*.94:X-b.a*(b.hw-.35-r()*.5),z=side?Z-b.b*(b.hd-.35-r()*.5):Z+(t*2-1)*b.hd*.94;p.cbox(x,Y+.33+r()*.1,z,.2,.24,.2,[0x5c7a34,0x4c6a2c,0xd84a5a,0xf0c23a,0xf4f0e8,0x5c7a34,0x8a4ab0][i%7]);}}
    return awSolid(p,ox,cz);},900);
  for(const b of ok)if(b.r)addCirc(b.x,b.z,1.25,Y-1,Y+.5);
  roadPiece([{x:17140,z:-7120}],0,0,170,()=>{const p=new GB();for(const[x,z]of pits){const X=x-17140,Z=z+7120;p.box(X-.72,Y-.3,Z-.72,X+.72,Y+.05,Z+.72,0x4a4a48);p.box(X-.58,Y+.05,Z-.58,X+.58,Y+.056,Z+.58,0x3a2c20);}return awSolid(p,17140,-7120);},900);}}
/* and the paving goes on from the edge of the square to the pavement of each street round it */
{const poly=PEDS[0],S=SQUARES.find(S=>S.k==='ald');if(S){let cx=0,cz=0;for(const q of poly){cx+=q[0]/poly.length;cz+=q[1]/poly.length;}
  roadPiece([{x:cx,z:cz}],0,0,160,()=>{const out=[],Y=S.Y+.0;const rows=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/3));for(let j=0;j<n;j++){const x=lerp(a[0],b[0],j/n),z=lerp(a[1],b[1],j/n);
      /* square to the street it's nearest to */const r=roadAt(x,z,Y);if(!r||r.d>26||!r.r.city){rows.push(null);continue;}const p=roadAlong(r.r,r.r.pts[r.i-1].s+r.t*(r.r.pts[r.i].s-r.r.pts[r.i-1].s)),s=(x-p.x)*-p.tz+(z-p.z)*p.tx>0?1:-1,o=r.r.half+2.96;rows.push({r:r.r,x,z,X:p.x-p.tz*s*o,Z:p.z+p.tx*s*o,y:p.y+.12});}}
    for(let i=0;i<rows.length;i++){const a=rows[i],b=rows[(i+1)%rows.length];if(!a||!b)continue;const Q=a.r===b.r?[[a.x,Y,a.z],[a.X,a.y,a.Z],[b.X,b.y,b.Z],[b.x,Y,b.z]]:[[a.x,Y,a.z],[a.X,a.y,a.Z],[b.X,b.y,b.Z],[b.x,Y,b.z]];out.push(Q.map(v=>[v[0],v[1],v[2],v[0],v[2],0]));}
    return out.length?pavingMesh(out,ROADMATS.square,[cx,cz]):null;});}}
/* ---- Castle Brae: a path in two easy bends down the grass from Castle Road to Bank Street, with benches that look at the river ---- */
{const Q=[[17653,-6911],[17628,-6893],[17618,-6868],[17630,-6845],[17606,-6822],[17580,-6812],[17566,-6786],[17553,-6757]],cv=new THREE.CatmullRomCurve3(Q.map(q=>new THREE.Vector3(q[0],0,q[1])),false,'centripetal'),N=Math.round(cv.getLength()/2),P=cv.getSpacedPoints(N).map((v,i,A)=>{const a=A[Math.max(0,i-1)],b=A[Math.min(N,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;return{x:v.x,z:v.z,tx:(b.x-a.x)/l,tz:(b.z-a.z)/l};});ALD.brae=P;
  const seats=[];for(const i of[Math.round(N*.24),Math.round(N*.5),Math.round(N*.78)]){const p=P[i],d=[-.555,.832],e=(-p.tz*d[0]+p.tx*d[1])>0?-1:1,x=p.x-p.tz*e*2.3,z=p.z+p.tx*e*2.3;seats.push([x,z,Math.atan2(d[0],d[1])]);bucket(BENCHES,x,z,{x,z,y:groundH(x,z),rot:Math.atan2(d[0],d[1])});addRect(x,z,.95,.3,Math.atan2(d[0],d[1]),groundH(x,z)-1,groundH(x,z)+.6);}
  roadPiece(P,0,N,6,()=>{const p=new GB(),ox=17605,oz=-6835,W=1.5,at=(q,o,h)=>{const x=q.x-q.tz*o,z=q.z+q.tx*o;return[x-ox,groundH(x,z)+h,z-oz];};for(let i=1;i<=N;i++){const a=P[i-1],b=P[i];const r=roadAt((a.x+b.x)/2,(a.z+b.z)/2);if(r&&r.d<r.r.half+2.9)continue;for(const[u,v,h,c]of[[-W,0,.07,0xb2a48c],[0,W,.07,0xac9e86]])p.quad(at(b,u,h),at(a,u,h),at(a,v,h),at(b,v,h),_gc.set(c).multiplyScalar(.93+.14*hash2(i,u<0?1:2)).clone());
        for(const s of[-1,1]){const A=[at(b,s*W,.12),at(a,s*W,.12),at(a,s*(W+.16),.12),at(b,s*(W+.16),.12)],F=[at(a,s*(W+.16),-.2),at(b,s*(W+.16),-.2),at(b,s*(W+.16),.12),at(a,s*(W+.16),.12)];s>0?p.quad(...A,AWC.stone):p.quad(A[1],A[0],A[3],A[2],AWC.stone);s>0?p.quad(F[1],F[0],F[3],F[2],AWC.stone):p.quad(...F,AWC.stone);}}
      for(const[x,z,r]of seats){p.at(x-ox,groundH(x,z),z-oz,r);p.box(-1.3,-.5,-.6,1.3,.04,1.0,AWC.stone);p.m=null;}return awSolid(p,ox,oz);},900);}
