/* ---------- parking for the sled dogs ----------
   The lane goes past below the kennels with no way in for a bike. This is a bay beside it, just before you get there, with a sign, and a trodden path with steps cut in the bank
   that goes up to the yard. The bay itself is one of the rest areas' (js/am/restland.js, bay:1); rsBuild (js/rests.js) calls this for what's on it.
     SBWAY    the path, from the back of the bay up to the yard: corners in the world, 1.7 m wide. How high it is, is how high the ground is */
const SBWAY=[[22869.5,-27698.6],[22866.5,-27701.2],[22862,-27702.6],[22857,-27702.8]];
function rsBay(b,f,g,S){const H=(x,z)=>groundH(x,z)-S.Y,X=x=>x-S.x,Z=z=>z-S.z,L=[];
  /* a corner every metre */for(let i=1;i<SBWAY.length;i++){const a=SBWAY[i-1],c=SBWAY[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.ceil(l/.8);for(let k=i>1?1:0;k<=n;k++)L.push([lerp(a[0],c[0],k/n),lerp(a[1],c[1],k/n)]);}
  const N=L.length,D=L.map((p,i)=>{const a=L[Math.max(0,i-1)],c=L[Math.min(N-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return[(c[0]-a[0])/l,(c[1]-a[1])/l];}),row=i=>[-.95,-.5,0,.5,.95].map((o,j)=>{const x=L[i][0]-D[i][1]*o,z=L[i][1]+D[i][0]*o;return[X(x),H(x,z)+(j%4?.10:-.08),Z(z)];});
  const TR_=[new THREE.Color(.50,.50,.52),new THREE.Color(.42,.40,.38)];let A=row(0);for(let i=1;i<N;i++){const R=row(i);for(let k=0;k<4;k++)f.quad(A[k],R[k],R[k+1],A[k+1],TR_[k===1||k===2?1:0]);A=R;}
  /* steps where it's steep: a log across, with the snow swept off it */
  for(let i=1;i<N-1;i++){const[x,z]=L[i],y=H(x,z),up=Math.abs(H(...L[i+1])-H(...L[i-1]))/(Math.hypot(L[i+1][0]-L[i-1][0],L[i+1][1]-L[i-1][1])||1);if(up<.12)continue;const o=.92,a=[X(x-D[i][1]*o),y+.10,Z(z+D[i][0]*o)],c=[X(x+D[i][1]*o),y+.10,Z(z-D[i][0]*o)];b.tube(a,c,.085,.085,7,0x6a4a2e,true);}
  /* posts either side with a rope between them, and a lantern at each end */
  for(const s of[-1,1]){let P0=null;for(let i=1;i<N;i+=3){const x=L[i][0]-D[i][1]*1.15*s,z=L[i][1]+D[i][0]*1.15*s,y=H(x,z),p=[X(x),y+.86,Z(z)];b.tube([p[0],y-.5,p[2]],[p[0],y+.95,p[2]],.05,.045,6,0x5a3c26,true);b.tube([p[0],y+.95,p[2]],[p[0],y+1.0,p[2]],.06,.03,6,0xd4dce8,true);addCirc(x,z,.08,S.Y+y-1,S.Y+y+1);
      if(P0){const m=[(P0[0]+p[0])/2,(P0[1]+p[1])/2-.13,(P0[2]+p[2])/2];b.tube(P0,m,.014,.014,4,0xc4281e);b.tube(m,p,.014,.014,4,0xc4281e);}P0=p;}}
  /* the sign, facing whoever's coming up the lane */
  const q=RS.up(S,S.LB-13,S.W+.9),t=slSignTex('SLED DOGS','#c4281e','#ffffff',512,120,.62),t2=slSignTex('Bikes here, then up the path','#f2eee2','#2a2020',512,64,.6),yaw=S.th+Math.PI/2,h=groundH(q.x,q.z)-S.Y,x=X(q.x),z=Z(q.z);
  for(const e of[-.95,.95])b.tube([x+Math.cos(yaw)*e,h-.4,z-Math.sin(yaw)*e],[x+Math.cos(yaw)*e,h+2.35,z-Math.sin(yaw)*e],.06,.055,7,0x5a3c26,true);addRect(q.x,q.z,1.0,.12,yaw,S.Y+h-1,S.Y+h+2.4);
  for(const[tx,y0,y1]of[[t,1.72,2.24],[t2,1.42,1.70]])for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.98,y1-y0),slBoardMat(tx,.2));m.position.set(x+Math.sin(yaw)*.05*s,h+(y0+y1)/2,z+Math.cos(yaw)*.05*s);m.rotation.y=yaw+(s<0?Math.PI:0);g.add(m);}
}
{const S=SLSITES.find(s=>s.k==='nv'),B=RESTS.find(r=>r.k==='sledbay');if(S&&B){const q=RS.up(B,0,B.W*.45);S.way=[q.x,q.z,q.y];_plc=null;}}
