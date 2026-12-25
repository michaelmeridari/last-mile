/* ---------- the water's edge in Aldmoor ----------
   Marram grass, driftwood, weed, pebbles, old wooden groynes and an upturned boat now and then along the beaches, and reeds down both banks
   of the rivers. One mesh a tile, made when the tile is, the same for everybody. Nothing to do here but look at it.
     SHORE  tile -> bits of coast [x,z, nx,nz (out to sea), metres along]     REEDT  tile -> bits of river {r,i} */
rivSoft=true;
const SHORE=new Map(),REEDT=new Map();
{const put=(M,x,z,v)=>{const k=Math.floor(x/TILE)+','+Math.floor(z/TILE);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(v);};let along=0;
 for(const P of TER.sea.concat(TER.isle.map(i=>i.P)))for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1)continue;const tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
   const s=seaSD0(mx-tz*6,mz+tx*6)>seaSD0(mx+tz*6,mz-tx*6)?1:-1;for(let d=2;d<l;d+=4,along+=4){const x=a[0]+tx*d,z=a[1]+tz*d;if(x<WB.x0+4||x>WB.x1-4||z>WB.z1-4||z<WB.z0)continue;put(SHORE,x,z,[x,z,-tz*s,tx*s,along]);}}
 for(const r of RIVERS)for(let i=1;i<r.pts.length;i++)if(r.lev[i]>.5)put(REEDT,r.pts[i][0],r.pts[i][1],{r,i});}
const _shoreSolid=new Set();
TILE_HOOKS.push({*build(ti,tj){const key=ti+','+tj,C=SHORE.get(key),R=REEDT.get(key);if(!C&&!R)return null;const ox=ti*TILE,oz=tj*TILE,p=new Plant(),r=mulberry(ti*7919+tj*104729+31),solid=!_shoreSolid.has(key);_shoreSolid.add(key);
  /* a tuft: n blades out from the middle, h high, w across, leaning l */
  const tuft=(x,y,z,n,h,w,l,cs)=>{for(let k=0;k<n;k++){const a=r()*6.28,c=Math.cos(a),s=Math.sin(a),b=r()*w,H=h*(.6+r()*.5),L=l*(.4+r()),W=.022+.012*r(),bx=x+c*b,bz=z+s*b;p.tri([bx-s*W,y-.08,bz+c*W],[bx+s*W,y-.08,bz-c*W],[bx+c*L,y+H,bz+s*L],cs[Math.floor(r()*cs.length)]);}p.mark(0);};
  const free=(x,z,m)=>!nearRoad(x,z,m)&&plotFree(x,z,m)&&!padsAt(x,z).some(q=>Math.hypot(q.x-x,q.z-z)<q.r+m)&&!onQuay(x,z);
  let n=0;
  if(C)for(const[X,Z,nx,nz,al]of C){if(++n%4===0)yield;const at=(u,v)=>[X-nx*u-nz*v,Z-nz*u+nx*v],G=(u,v)=>{const[x,z]=at(u,v);return[x-ox,groundH(x,z),z-oz,x,z];};
    /* marram on the bank above the sand, thick in some places and gone in others */
    const th=vnoise(al/70,3.7);if(th>.34)for(let k=0;k<5;k++){const q=G(13+r()*38*th,(r()-.5)*5);if(q[1]>1.3&&q[1]<6.5&&free(q[3],q[4],3))tuft(q[0],q[1],q[2],13,.62+r()*.38,.24,.38,[0x9aa05a,0xb4ab62,0x7f8c4c,0xc2b878]);}
    /* the tide line: weed, and what came in with it */
    if(r()<.62){const q=G(-1.5+r()*2.4,(r()-.5)*4);if(q[1]>.12&&free(q[3],q[4],2))p.clump(q[0],q[1]+.01,q[2],.35+r()*.5,.05,.18+r()*.2,[0x3a3a22,0x4a4026,0x2e3826][Math.floor(r()*3)],0,r,.8,1.1);}
    if(r()<.30){const q=G(-2+r()*14,(r()-.5)*4);if(q[1]>.1&&free(q[3],q[4],2))for(let k=0;k<4;k++){const s=.06+r()*.13;p.clump(q[0]+(r()-.5)*1.1,q[1]+s*.25,q[2]+(r()-.5)*1.1,s*1.3,s*.6,s,[0x8a8a86,0x77736c,0xa39c8e,0x6a6e74][Math.floor(r()*4)],0,r,.7,1.1);}}
    if(r()<.055){const q=G(1+r()*8,0),a=r()*6.28,L=.8+r()*1.7,w=.07+r()*.08,c=Math.cos(a)*L,s=Math.sin(a)*L;if(q[1]>.2&&free(q[3],q[4],3)){const e=[q[3]+c,q[4]+s],y1=groundH(e[0],e[1]);p.wood([q[0]-c,groundH(q[3]-c,q[4]-s)+w*.6,q[2]-s],[q[0]+c,y1+w*.8,q[2]+s],w,w*.6,0xa89c88,6);if(r()<.6)p.wood([q[0]+c*.3,q[1]+w,q[2]+s*.3],[q[0]+c*.3-s*.4,q[1]+.35+r()*.4,q[2]+s*.3+c*.4],w*.45,w*.12,0xa09480,5);
      if(solid&&w>.11)addRect(q[3],q[4],.16,L*.9,Math.atan2(c,s),q[1]-1,q[1]+.5);}}
    /* groynes, in threes, with a long gap between; posts leaning a little, planks along them */
    const g=Math.round(al/4)%190;if(g===20||g===34||g===48){const q0=G(14,0);if(free(q0[3],q0[4],12)){let pr=null;for(let u=14;u>=-20;u-=2.4){const q=G(u,0),top=Math.max(q[1]+.75,.55-(14-u)*.012),b=[q[0]+(r()-.5)*.08,top,q[2]+(r()-.5)*.08];p.wood([q[0],q[1]-.5,q[2]],b,.12,.10,0x5a5044,6);if(pr)for(const d of[.16,.42]){const s=d+.02;p.wood([pr[0],pr[1]-s,pr[2]],[b[0],b[1]-s,b[2]],.075,.075,u<-2?0x3f4434:0x6a5e4e,4);}pr=b;}
      if(solid)addRect(X+nx*3,Z+nz*3,.2,17,Math.atan2(nx,nz),-6,2.4);}}
    /* somebody's rowing boat, keel up, above the tide */
    if(g===118){const q=G(17,0);if(q[1]>1&&q[1]<5&&free(q[3],q[4],8)){const a=r()*6.28,c=Math.cos(a),s=Math.sin(a),col=[0x2f5d7a,0x8a3a2c,0x3f6a4a,0xd8d2c0][Math.floor(r()*4)],N=9,ring=t=>{const k=Math.pow(1-Math.pow(Math.abs(t),2.6),.6),w=.72*k,h=.56-.12*t*t;return[[-w,.06],[-w*.96,.24],[-w*.62,h*.82],[0,h],[w*.62,h*.82],[w*.96,.24],[w,.06]].map(([u,y])=>[q[0]+c*t*1.75-s*u,q[1]+y,q[2]+s*t*1.75+c*u]);};
        for(let i=1;i<=N;i++){const A=ring(-1+2*(i-1)/N),B=ring(-1+2*i/N);for(let j=1;j<7;j++)p.quad(A[j-1],B[j-1],B[j],A[j],j===1||j===6?0xe6e0d0:col);}p.mark(0);p.wood([q[0]-c*1.6,q[1]+.44,q[2]-s*1.6],[q[0]+c*1.6,q[1]+.44,q[2]+s*1.6],.03,.03,0x4a4036,4);p.wood([q[0]-s*1.3-c,q[1]+.05,q[2]+c*1.3-s],[q[0]-s*1.1+c*1.4,q[1]+.05,q[2]+c*1.1+s*1.4],.03,.022,0xb8a27c,5);
        if(solid)addRect(q[3],q[4],.75,1.75,Math.atan2(c,s),q[1]-1,q[1]+.8);}}}
  if(R)for(const{r:V,i}of R){if(++n%2===0)yield;const a=V.pts[i-1],b=V.pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l,lev=V.lev[i];
    for(const s of[-1,1])for(let d=0;d<l;d+=.7){if(vnoise(i*.34+d*.013+s*9,V.hw)<.34+.25*r())continue;const u=V.hw*.8+2.6+r()*3.6,x=lerp(a[0],b[0],d/l)-tz*s*u,z=lerp(a[1],b[1],d/l)+tx*s*u,y=groundH(x,z);if(y<lev-.6||y>lev+.5||nearRoad(x,z,4))continue;
      tuft(x-ox,y,z-oz,7,1.25+r()*.5,.22,.26,[0x6f8a42,0x86984e,0x5c7638,0xa8a45c]);if(r()<.35){const X=x-ox+(r()-.5)*.2,Z=z-oz+(r()-.5)*.2,H=y+1.45+r()*.35;p.wood([X,y,Z],[X+.05,H,Z],.010,.008,0x7f8c4a,4);p.wood([X+.045,H-.22,Z],[X+.05,H-.02,Z],.028,.024,0x5a3a20,5);}}}
  if(!p.k)return null;p.mark(0);yield;const g=new THREE.Group(),m=new THREE.Mesh(p.build(),floraMat);g.position.set(ox,0,oz);m.userData.own=true;m.receiveShadow=true;g.add(m);return g;}});
