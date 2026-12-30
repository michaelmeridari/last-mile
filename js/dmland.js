/* ---------- Dalmalio: the land close up ----------
   Fetched when you come near (js/lands.js). Banks and cuttings beside the roads, stone parapets on the drop side, tunnels, the
   galleries over the cliffs, viaducts, olive groves, vineyards, terraces, everything that grows, the depth of the sea, the
   crickets. Roads, heights and sites are in js/am/dalmalio.js.
     dmLater(fn)            something for the whole country, once you're near
     dmTile(M,x,z,v)        put v in a list by terrain tile, for a TILE_HOOK of your own
     dmStoneM               pale ashlar, for anything built of stone: colour per corner, courses painted by the shader
     DMPLANT                the plants' names, for plantAll: olive cypress upine palm cactus agave lavender oleander maquis lrock */
const dmLater=fn=>soon({land:'dalmalio'},fn),DML_=LANDS.dalmalio;
const dmTile=(M,x,z,v)=>{const k=Math.floor(x/TILE)+','+Math.floor(z/TILE);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(v);};
const DMST=0xb9ae96,DMST2=0xa89c84,DMST3=0xaca28c;
const dmStoneM=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0,side:THREE.DoubleSide,vertexColors:true}),{photo:'stone',key:'dmstone',color:`{vec3 gn=abs(normalize(cross(dFdx(vWP),dFdy(vWP))+vec3(1e-9)));vec2 p=vec2(abs(gn.x)>abs(gn.z)?vWP.z:vWP.x,vWP.y),a=fwidth(p);vec3 c=diffuseColor.rgb;
  if(gn.y<.7){float row=floor(p.y/.27),w=.52;p.x+=h21(vec2(row,3.))*4.;vec2 q=vec2(p.x/w,p.y/.27),e=abs(fract(q)-.5);float f=smoothstep(.45,.08,max(a.x/w,a.y/.27)*.5);
    c*=(.86+.22*vn(p*.45))*(1.+f*((h21(floor(q))-.5)*.30-.34*smoothstep(.43,.5,max(e.x*.5+.25,e.y))))*(.94+.12*vn(p*9.));c=mix(c,vec3(.45,.40,.30),smoothstep(.62,.9,vn(p*vec2(.5,.13)+4.))*.35);}
  else c*=.90+.16*vn(vWP.xz*1.7);diffuseColor.rgb=c*(1.-uRain*.2);}`});

/* ---- 1. the ground beside the roads, finer than the tiles ---- */
const DMR_AT=new Map(),DM_E=[-.7,.35,1.3,2.1,3.1,5.4,9,14.5,22,31,34];
{const add=(P_,half,r)=>{for(let i=1;i<P_.length;i++){const a=P_[i-1],b=P_[i];if(r.tunnel||a.br&&b.br||b.x<DMB.x0+2)continue;dmTile(DMR_AT,(a.x+b.x)/2,(a.z+b.z)/2,{P:P_,i,half,r});}};
 for(const r of DMROADS)add(r.pts,r.wide||r.half,r);for(const r of ROADS)if(!r.land&&r.pts[r.n-1].x>30900)add(r.pts,r.half,r);
 if(RAIL2.len)add(RAIL2.pts,RAIL2.half,{rail:1,cls:'rail',pts:[],n:0,len:RAIL2.len});}      /* and the railway */
/* strips from two roads meet half way */
function dmReach(x,z,nx,nz,half,max){const past=e=>{const px=x+nx*(half+e),pz=z+nz*(half+e),L=DMG.get(dmKey(Math.floor(px/60),Math.floor(pz/60)));if(!L)return false;for(let k=0;k<L.length;k++){const s=L[k];if(s.tun||s.br)continue;let t=((px-s.ax)*s.dx+(pz-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;if(looseEnd(s,t))continue;if((t===0||t===1)&&Math.abs(s.ax+t*s.dx-x)+Math.abs(s.az+t*s.dz-z)<1.2)continue;const ex=s.ax+t*s.dx-px,ez=s.az+t*s.dz-pz;if(Math.sqrt(ex*ex+ez*ez)-s.half<e-.5)return true;}return false;};
  for(let e=2;e<=max;e+=3)if(past(e)){let a=Math.max(-.7,e-3),b=e;for(let k=0;k<5;k++){const m=(a+b)/2;past(m)?b=m:a=m;}return a;}return max;}
TILE_HOOKS.push({*build(ti,tj){const L=DMR_AT.get(ti+','+tj);if(!L)return null;const pos=[],col=[],aF=[],idx=[],ox=ti*TILE,oz=tj*TILE,N=DM_E.length,C=new THREE.Color();
  const rows=new Map(),row=(q,i,s)=>{const k=i*2+(s>0?1:0);let M=rows.get(q.P);if(!M)rows.set(q.P,M=new Map());if(M.has(k))return M.get(k);const p=q.P===q.r.pts?flareEnd(q.r,i):q.P[i],nx=-p.tz*s,nz=p.tx*s,half=q.r.rail?q.half:q.r.taper?lerp(q.r.taper[0],q.r.taper[1],p.s/q.r.len):flareHalf(q.r,p.s,q.half),R=dmReach(p.x,p.z,nx,nz,half,34),b=pos.length/3;let hp=p.y,ep=0,le=null,lh=0;
    for(let n=0;n<N;n++){const e=Math.min(DM_E[n],R),x=p.x+nx*(half+e),z=p.z+nz*(half+e);let h=n===0?p.y-(q.r.rail?.24:.05):e===le?lh:groundH(x,z);le=e;lh=h;if(n===N-1&&R>=32)h-=1.6;pos.push(x-ox,h,z-oz);
      dmColour(x,z,h,n>3?Math.abs(h-hp)/Math.max(1,e-ep):0,C);if(e<4&&!/paved|street/.test(q.r.cls)){_c1.setRGB(.60,.53,.38);C.lerp(_c1,smooth(4,.6,e)*.7);}hp=h;ep=e;col.push(C.r,C.g,C.b);aF.push(-.3);}
    M.set(k,b);return b;};
  const fill=stripFill(pos,idx,[[col,3],[aF,1]],ox,oz,N,groundH);
  let nq=0;for(const q of L)for(const s of[-1,1]){if(++nq%5===0)yield;fill(row(q,q.i-1,s),row(q,q.i,s),s);}
  for(const q of L)if(q.r.rail){const a=row(q,q.i-1,-1),b=row(q,q.i-1,1),c=row(q,q.i,-1),d=row(q,q.i,1);idx.push(a,b,c,b,d,c);}
  yield;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('aF',new THREE.Float32BufferAttribute(aF,1));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,terrainMat);m.receiveShadow=true;m.userData.own=true;const G=new THREE.Group();G.position.set(ox,0,oz);G.add(m);G.userData.long=true;return G;}});

/* ---- 2. parapets: a low stone wall wherever the ground falls away beside the road ---- */
const DMBARR=new Map(),DMGAL=[];      /* DMGAL: the galleries, {r,i,n,s} */
const dmInGal=(r,i)=>DMGAL.some(g=>g.r===r&&i>=g.i-1&&i<=g.i+g.n+1);
dmLater(function*(){dmGalFind();yield;for(const r of DMROADS){if(r.tunnel||r.cls==='street'||r.cls==='roundabout'||r.cls==='pad')continue;for(const s of[-1,1]){yield;const town=r.cls==='paved';
    const need=r.pts.map((p,i)=>{if(p.br||dmInGal(r,i))return false;const at=e=>groundH(p.x-p.tz*s*(r.half+e),p.z+p.tx*s*(r.half+e));return p.y-at(6)>1.9||p.y-at(11)>(town?3.2:4);});
    const open=r.pts.map((p,i)=>{const x=p.x-p.tz*s*(r.half+1.4),z=p.z+p.tx*s*(r.half+1.4),q=roadAt(x,z,p.y);/* and well short of a roundabout, where its end would be a corner to catch on */if(DMRND.some(c=>Math.abs(c.y-p.y)<3&&Math.hypot(c.x-x,c.z-z)<c.R+RC.roundabout.half+3.4))return false;if(q&&q.d<q.r.half+1.2&&Math.abs(q.y-p.y)<3||RS.on(x,z))return false;return!dmBldAt(x,z).some(b=>dmInside(b,x,z,.5));});
    const f=need.map((_,i)=>open[i]&&(need[i]||need[i-1]||need[i+1]||need[i-2]||need[i+2]||need[i-3]||need[i+3]));
    for(let i=0;i<r.n;i++){if(!f[i])continue;let j=i;while(j<r.n-1&&f[j+1])j++;if(j-i>=(town?1:3))for(let k=i+1;k<=j;k++){const a=r.pts[k-1],b=r.pts[k];dmTile(DMBARR,(a.x+b.x)/2,(a.z+b.z)/2,{r,k,s,a:k===i+1,z:k===j,rail:r.cls==='motorway'||r.cls==='slip'});
          const o=r.half+.95;addRect((a.x+b.x)/2-(a.tz+b.tz)/2*s*o,(a.z+b.z)/2+(a.tx+b.tx)/2*s*o,.3,(b.s-a.s)/2+.3,Math.atan2(b.x-a.x,b.z-a.z),a.y-2.5,a.y+3);}
      i=j;}}}});
TILE_HOOKS.push({build(ti,tj){const L=DMBARR.get(ti+','+tj);if(!L)return null;const ox=ti*TILE,oz=tj*TILE,g=new GB(),h=new GB();
  for(const q of L){const{r,k,s}=q,a=r.pts[k-1],b=r.pts[k],at=(p,o,y)=>[p.x-p.tz*s*(r.half+o)-ox,p.y+y,p.z+p.tx*s*(r.half+o)-oz],quad=(G,A,B,C,D,c)=>s>0?G.quad(A,B,C,D,c):G.quad(B,A,D,C,c);
    if(q.rail){for(const[y0,y1,o]of[[.45,.56,.86],[.56,.68,.92],[.68,.80,.86]]){quad(h,at(b,.86,y0),at(a,.86,y0),at(a,o,y1),at(b,o,y1),0xaab0b5);quad(h,at(a,.95,y0),at(b,.95,y0),at(b,.95,y1),at(a,.95,y1),0x7d848b);}const c=at(a,1.0,0);h.box(c[0]-.06,c[1]-.6,c[2]-.06,c[0]+.06,c[1]+.72,c[2]+.06,0x7a8087);continue;}
    /* a pier every so often, a coping that oversails it, and a cap a little rounder than it's square */
    const T=.68,I=.72,O=1.14,pr=k%5===0;
    quad(g,at(b,I,-.5),at(a,I,-.5),at(a,I,T),at(b,I,T),DMST);quad(g,at(a,O,-3.4),at(b,O,-3.4),at(b,O,T),at(a,O,T),DMST);
    quad(g,at(b,I-.05,T),at(a,I-.05,T),at(a,I-.05,T+.10),at(b,I-.05,T+.10),DMST3);quad(g,at(a,O+.05,T),at(b,O+.05,T),at(b,O+.05,T+.10),at(a,O+.05,T+.10),DMST3);quad(g,at(b,I-.05,T+.10),at(a,I-.05,T+.10),at(a,(I+O)/2,T+.17),at(b,(I+O)/2,T+.17),DMST3);quad(g,at(b,(I+O)/2,T+.17),at(a,(I+O)/2,T+.17),at(a,O+.05,T+.10),at(b,O+.05,T+.10),DMST3);
    if(q.a)quad(g,at(a,I,-.5),at(a,O,-.5),at(a,O,T+.12),at(a,I,T+.12),DMST2);if(q.z)quad(g,at(b,O,-.5),at(b,I,-.5),at(b,I,T+.12),at(b,O,T+.12),DMST2);
    if(pr||q.a||q.z){const c=at(q.z?b:a,.93,0);g.at(c[0],c[1],c[2],Math.atan2(a.tx,a.tz));g.box(-.33,-2.6,-.33,.33,.94,.33,DMST);g.box(-.38,.94,-.38,.38,1.04,.38,DMST3);g.m=null;}}
  const G=new THREE.Group();G.position.set(ox,0,oz);for(const[q,m]of[[g,dmStoneM],[h,furnMat]])if(q.k){const M=new THREE.Mesh(q.build(),m);M.userData.own=true;M.castShadow=GFX.q>=2;M.receiveShadow=true;G.add(M);}G.userData.long=true;return G;}});

/* ---- 3. tunnels ---- */
dmLater(function*(){for(const r of DMROADS){if(!r.tunnel)continue;const m=boreMesh(r.pts,r.half+1.4,6.4,r.half);nvBig(m);const g=new GB();for(let k=0;k<r.n;k+=3){const p=r.pts[k],s=(k/3)%2?1:-1,o=r.half*.6;g.at(p.x-p.tz*s*o,p.y+5.35,p.z+p.tx*s*o,Math.atan2(p.tx,p.tz));g.box(-.2,0,-1.3,.2,.1,1.3,0xffffff,true);}nvBig(new THREE.Mesh(g.build(),tunnelLightMat));
    for(let k=0;k<r.n;k++){const p=r.pts[k];for(const s of[-1,1])addRect(p.x-p.tz*s*(r.half+1.4),p.z+p.tx*s*(r.half+1.4),.4,3,Math.atan2(p.tx,p.tz),p.y-2,p.y+8);addRoof(p.x,p.z,r.half+1.5,3,Math.atan2(p.tx,p.tz));}yield;}
  for(const q of DMPORTALS){yield;const rot=Math.atan2(q.tx,q.tz),g=new GB(),hw=q.hw,hh=q.hh,A=archPts(hw,hh,12),W=hw+5.5,T=hh+2.4,F=-1.2;g.at(q.x,q.y,q.z,rot);
    const out=([u,v])=>v<hh*.52?[Math.sign(u)*W,v]:Math.abs(u)/hw>.72?[Math.sign(u)*W,hh*.52+(T-hh*.52)*Math.min(1,(v-hh*.52)/(hh*.48)*1.5)]:[u/.72/hw*W,T];
    for(let k=1;k<A.length;k++){const a=A[k-1],b=A[k],c=out(b),d=out(a);g.quad([a[0],a[1]-.4,F],[b[0],b[1]-.4,F],[c[0],c[1]-.4,F],[d[0],d[1]-.4,F],DMST);
      const o=t=>[t[0]*1.1,t[1]*(t[1]>.1?1.085:1)],x=o(a),y=o(b),V=k%2?DMST3:0xc2b79d;g.quad([a[0],a[1],F-.14],[b[0],b[1],F-.14],[y[0],y[1],F-.14],[x[0],x[1],F-.14],V);g.quad([b[0],b[1],F-.14],[a[0],a[1],F-.14],[a[0],a[1],1.5],[b[0],b[1],1.5],DMST2);g.quad([x[0],x[1],F-.14],[y[0],y[1],F-.14],[y[0],y[1],F],[x[0],x[1],F],V);}
    g.box(-W-.3,T-.45,F-.4,W+.3,T,1.2,DMST3,true);g.box(-W-.1,T,F-.2,W+.1,T+.7,.8,DMST);g.box(-W-.2,T+.7,F-.3,W+.2,T+.85,.9,DMST3);
    for(const s of[-1,1]){const x0=s*W,x1=s*(W+10),z0=F,z1=F-3.5,a=[x0,-3,z0],b=[x1,-3,z1],c=[x1,1.6,z1],d=[x0,T-.4,z0];s>0?g.quad(b,a,d,c,DMST2):g.quad(a,b,c,d,DMST2);const e=[x1,1.6,z1+.9],f=[x0,T-.4,z0+.9];s>0?g.quad(c,d,f,e,DMST3):g.quad(d,c,e,f,DMST3);}
    const m=new THREE.Mesh(g.build(),dmStoneM);m.castShadow=m.receiveShadow=true;nvBig(m);
    /* the hillside over the first stretch, where the tiles are held back from the mouth */
    const pos=[],idx=[],aF=[],col=[],C=new THREE.Color(),U=[-25,-19.5,-14.5,-10,-5.5,-1.5].map(u=>u-hw).concat([-hw*.5,0,hw*.5],[1.5,5.5,10,14.5,19.5,25].map(u=>u+hw)),V=[.85,.9,3,6,9.5,13.5,18,23,28,33],n=U.length;V.forEach((v,j)=>U.forEach((u,i)=>{const x=q.x+q.tx*v-q.tz*u,z=q.z+q.tz*v+q.tx*u;let h=Math.max(groundH(x,z),q.y+hh+1.2-1.4*Math.max(0,Math.abs(u)-hw-1.6));if(j===V.length-1)h-=2.5;if(!i||i===n-1)h=groundH(x,z)-3;if(!j)h=Math.abs(u)<=hw+1.6?q.y+hh+.5:Math.min(h,groundH(x,z))-2;pos.push(x,h,z);aF.push(-.3);dmColour(x,z,h,.5,C);col.push(C.r,C.g,C.b);if(i&&j){const k=j*n+i;idx.push(k-n-1,k-n,k-1,k-n,k,k-1);}}));
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.setAttribute('aF',new THREE.Float32BufferAttribute(aF,1));G.setIndex(idx);G.computeVertexNormals();const M=new THREE.Mesh(G,terrainMat);M.receiveShadow=true;nvBig(M);}});

/* ---- 4. galleries: the coast road cut into the cliff under a stone roof, with arches open to the sea ---- */
function dmGalFind(){for(const[e0,n0]of[[34.55,5.2],[36.88,6.05],[42.5,6.2]]){const[X,Z]=dmP(e0,n0),n=24;let best=null;for(const r of DMROADS){if(r.tunnel||r.name!=='D2')continue;for(let i=8;i<r.n-n-8;i+=2){const m=r.pts[i+12],d=Math.hypot(m.x-X,m.z-Z);if(d>750)continue;let bad=0;for(let k=i-2;k<=i+n+2;k++){const p=r.pts[k];if(p.br||p.hp)bad=1;}if(bad)continue;
        for(const s of[-1,1]){let sea=0,up=0;for(let k=i;k<=i+n;k+=6){const p=r.pts[k],x=-p.tz*s,z=p.tx*s;sea+=clamp(p.y-groundH(p.x-x*(r.half+11),p.z-z*(r.half+11)),0,9);up+=clamp(groundH(p.x+x*(r.half+7),p.z+z*(r.half+7))-p.y,0,7);}
          const q=sea+up*1.6-d*.012;if(!best||q>best.q)best={q,r,i,n,s};}}}
    if(best&&!DMGAL.some(g=>g.r===best.r&&Math.abs(g.i-best.i)<60))DMGAL.push(best);}}
dmLater(function*(){for(const{r,i,n,s}of DMGAL){yield;const g=new GB(),P_=r.pts,h=r.half,at=(k,o,y)=>{const p=P_[k];return[p.x-p.tz*s*o,p.y+y,p.z+p.tx*s*o];},Q=(a,b,c,d,col)=>s<0?g.quad(a,b,c,d,col):g.quad(b,a,d,c,col),pt=(u,o,y)=>{const k=Math.min(i+n-1,Math.floor(u)),f=u-k,a=at(k,o,y),b=at(k+1,o,y);return[lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f)];};
    const FL=-h-.7,FO=-h-1.55,TOP=6.2,SP=3.0;
    for(let k=i;k<i+n;k++){const j=k+1;Q(at(k,h+.9,-.3),at(j,h+.9,-.3),at(j,h+.9,TOP),at(k,h+.9,TOP),DMST);Q(at(j,h+1.6,TOP-.5),at(k,h+1.6,TOP-.5),at(k,FO,TOP-.5),at(j,FO,TOP-.5),DMST2);
      Q(at(k,FO-.25,TOP),at(j,FO-.25,TOP),at(j,FO-.25,TOP+.35),at(k,FO-.25,TOP+.35),DMST3);Q(at(j,FO-.25,TOP),at(k,FO-.25,TOP),at(k,FO,TOP),at(j,FO,TOP),DMST2);Q(at(k,FO-.25,TOP+.35),at(j,FO-.25,TOP+.35),at(j,h+1.4,TOP+1.5),at(k,h+1.4,TOP+1.5),0x9a8f62);Q(at(k,h+1.4,TOP+1.5),at(j,h+1.4,TOP+1.5),at(j,h+14,TOP+5),at(k,h+14,TOP+5),0x9a8f62);
      {const p=P_[k],[x,,z]=at(k,h+1,0),w=(P_[j].s-p.s)/2+.3;addRect(x,z,.35,w,Math.atan2(p.tx,p.tz),p.y-2,p.y+6);const[a,,c]=at(k,.2,0);addRoof(a,c,h+1.6,w,Math.atan2(p.tx,p.tz));}}
    /* arches one sample wide and a bit: piers on every other sample, a round head between them */
    for(let k=i;k<i+n;k+=2){const m=10,wd=P_[k+2].s-P_[k].s,pw=.62/wd*2;for(const[o,dir]of[[FL,1],[FO,-1]]){const q=(a,b,c,d,col)=>dir>0?Q(b,a,d,c,col):Q(a,b,c,d,col);
        for(const[u0,u1]of[[k,k+pw],[k+2-pw,k+2]])q(pt(u0,o,-.4),pt(u1,o,-.4),pt(u1,o,TOP),pt(u0,o,TOP),DMST);
        for(let e=0;e<m;e++){const u=t=>k+pw+(2-pw*2)*t,y=t=>SP+Math.sqrt(Math.max(0,1-(2*t-1)**2))*(TOP-SP-.75),a=e/m,b=(e+1)/m;q(pt(u(a),o,y(a)),pt(u(b),o,y(b)),pt(u(b),o,TOP),pt(u(a),o,TOP),DMST);
          if(dir>0)Q(pt(u(a),FL,y(a)),pt(u(b),FL,y(b)),pt(u(b),FO,y(b)),pt(u(a),FO,y(a)),DMST2);}
        }
      for(const u of[k+pw,k+2-pw]){const A=pt(u,FL,-.4),B=pt(u,FO,-.4),C=pt(u,FO,SP),D=pt(u,FL,SP);u<k+1?Q(A,B,C,D,DMST2):Q(B,A,D,C,DMST2);}
      /* the sill between the piers, low enough to see over */
      Q(pt(k+2-pw,FL,.62),pt(k+pw,FL,.62),pt(k+pw,FO,.62),pt(k+2-pw,FO,.62),DMST3);Q(pt(k+2-pw,FL,-.4),pt(k+pw,FL,-.4),pt(k+pw,FL,.62),pt(k+2-pw,FL,.62),DMST);Q(pt(k+pw,FO,-3),pt(k+2-pw,FO,-3),pt(k+2-pw,FO,.62),pt(k+pw,FO,.62),DMST);
      {const a=pt(k+1,(FL+FO)/2,0),p=P_[k];addRect(a[0],a[2],.45,wd/2,Math.atan2(p.tx,p.tz),p.y-2,p.y+6);}}
    for(const k of[i,i+n]){const e=k===i?1:-1,q=(a,b,c,d,col)=>(s<0)===(e>0)?g.quad(b,a,d,c,col):g.quad(a,b,c,d,col);q(at(k,FO-.25,TOP-.5),at(k,h+1.6,TOP-.5),at(k,h+1.4,TOP+1.6),at(k,FO-.25,TOP+.35),DMST3);q(at(k,h+.9,-.3),at(k,h+13,-.3),at(k,h+13,TOP+4.4),at(k,h+.9,TOP+1.4),DMST);}
    const m=new THREE.Mesh(g.build(),dmStoneM);m.castShadow=m.receiveShadow=true;nvBig(m);}});

/* ---- 5. viaducts on stone arches (but not over the D1, which needs its lanes clear) ---- */
dmLater(function*(){for(const r of DMROADS){if(r.cls==='bridge')continue;let i=0;while(i<r.n){if(!r.pts[i].br){i++;continue;}let j=i;while(j<r.n-1&&r.pts[j+1].br)j++;yield;if(nearestOn(DMJ.s1,r.pts[(i+j)>>1].x,r.pts[(i+j)>>1].z).d<40){i=j+1;continue;}
    const s0=r.pts[i].s,s1=r.pts[j].s,n=Math.max(1,Math.round((s1-s0)/15)),sp=(s1-s0)/n,g=new GB(),w=r.half*.9,gy=(x,z)=>dmRaw(x,z)-3,at=(s,l)=>{const p=roadAlong(r,s);return[p.x-p.tz*l,0,p.z+p.tx*l,p.y];};
    for(let k=0;k<=n;k++){const s=s0+k*sp,p=roadAlong(r,s),b=Math.min(gy(p.x,p.z),gy(p.x-p.tz*w,p.z+p.tx*w),gy(p.x+p.tz*w,p.z-p.tx*w)),H=p.y-1.3-b,f=Math.min(1.1,H*.022);g.at(p.x,b,p.z,Math.atan2(p.tx,p.tz));
      for(const[A,B]of[[[-1,1],[1,1]],[[1,-1],[-1,-1]],[[1,1],[1,-1]],[[-1,-1],[-1,1]]]){const o=(q,e)=>[q[0]*(w+e),0,q[1]*(1.15+e*.6)],a0=o(A,f),b0=o(B,f),a1=o(A,0),b1=o(B,0);a1[1]=b1[1]=H;g.quad(a0,b0,b1,a1,DMST);}
      if(k===n)break;g.m=null;const m=9,rad=sp/2-1.15,yb=u=>{const d=Math.abs(u-sp/2);return d>=rad?rad:rad-Math.sqrt(rad*rad-d*d);};
      for(let q=0;q<m*2;q++){const u0=sp*q/(m*2),u1=sp*(q+1)/(m*2);for(const e of[-1,1]){const a=at(s+u0,e*w),b=at(s+u1,e*w);a[1]=a[3]-1.25;b[1]=b[3]-1.25;const c=[b[0],b[1]-.9-yb(u1),b[2]],d=[a[0],a[1]-.9-yb(u0),a[2]];e<0?g.quad(d,c,b,a,DMST2):g.quad(c,d,a,b,DMST2);}
        const a=at(s+u0,-w),b=at(s+u0,w),c=at(s+u1,w),d=at(s+u1,-w);g.quad([a[0],a[3]-2.15-yb(u0),a[2]],[b[0],b[3]-2.15-yb(u0),b[2]],[c[0],c[3]-2.15-yb(u1),c[2]],[d[0],d[3]-2.15-yb(u1),d[2]],DMST);}}
    /* the net's plain parapet gets a stone coat */
    const wall=s=>{for(let k=i;k<j;k++){const a=r.pts[k],b=r.pts[k+1],A=(p,o,y)=>[p.x-p.tz*s*(r.half+o),p.y+y,p.z+p.tx*s*(r.half+o)],Q=(a,b,c,d,col)=>s>0?g.quad(a,b,c,d,col):g.quad(b,a,d,c,col);Q(A(b,.16,0),A(a,.16,0),A(a,.16,1.05),A(b,.16,1.05),DMST);Q(A(a,.66,-1.5),A(b,.66,-1.5),A(b,.66,1.05),A(a,.66,1.05),DMST);Q(A(b,.1,1.05),A(a,.1,1.05),A(a,.72,1.05),A(b,.72,1.05),DMST3);}};g.m=null;wall(1);wall(-1);
    const M=new THREE.Mesh(g.build(),dmStoneM);M.castShadow=M.receiveShadow=true;nvBig(M);i=j+1;}}});

/* ---- 6. what grows ---- */
Object.assign(TREE_MAKERS,{
  olive(r,lo){const p=new Plant(),B=0x7d7262,n=lo?2:6,L=[];for(let k=0;k<n;k++){const a=k*2.4+r(),q=lo?.45:k===0?0:1.1+r()*.45;L.push([Math.cos(a)*q,k===0?3.3:2.5+r()*.8,Math.sin(a)*q,lo?1.8:1.15+r()*.35,lo?1.35:.85+r()*.25]);}
    /* a trunk that forks low, and a limb that goes all the way up into each bit of leaf */
    p.wood([0,-.4,0],[.18,.9,.1],.34,.22,B,lo?4:7);if(lo)p.wood([.18,.85,.1],[0,2.4,0],.18,.10,B,4);else L.forEach(([x,y,z,,h],k)=>{const m=[lerp(.16,x,.52)+(r()-.5)*.16,lerp(.8,y-h*.45,.50),lerp(.09,z,.52)+(r()-.5)*.16],w=k?.13:.17;p.wood([.16,.76,.09],m,w,w*.72,B,6);p.wood([m[0],m[1]-.03,m[2]],[x*.92,y-h*.30,z*.92],w*.74,w*.40,B,5);});
    L.forEach(([x,y,z,w,h],k)=>p.clump(x,y,z,w,h,w,k%2?0x87966e:0x9aa883,lo||k>2?0:1,r,1.2,4.5));return p;},
  cypress(r,lo){const p=new Plant(),n=lo?2:7;p.wood([0,-.4,0],[0,1.2,0],.16,.14,0x5d4c3a,4);for(let k=0;k<n;k++){const t=k/(n-1||1),w=lo?1.0:(1.12*Math.sin(Math.PI*(.24+.70*t))+.10);p.clump((r()-.5)*.12,lo?3.6+k*5:1.6+t*9.6,(r()-.5)*.12,w,lo?3.7:1.7,w,k%2?0x33502f:0x3b5a34,lo?0:1,r,.2,12.5);}return p;},
  upine(r,lo){const p=new Plant(),lx=(r()-.5)*1.6,lz=(r()-.5)*1.6,B=0x86604a;p.wood([0,-.4,0],[lx*.5,5,lz*.5],.30,.24,B,lo?4:7);p.wood([lx*.5,5,lz*.5],[lx,9.2,lz],.24,.16,B,lo?4:6);if(!lo)for(let k=0;k<6;k++){const a=k*1.05+r()*.4;p.wood([lx*.9,8,lz*.9],[lx+Math.cos(a)*2.7,10.3+r()*.4,lz+Math.sin(a)*2.7],.10,.05,B,4);}
    const n=lo?1:9;for(let k=0;k<n;k++){const a=k*2.4+r(),q=lo||k===0?0:2.0+r()*1.5;p.clump(lx+Math.cos(a)*q,lo?11:k===0?11.5:10.7+r()*.5,lz+Math.sin(a)*q,lo?4.4:1.9+r()*.4,lo?1.25:.80,lo?4.4:1.9+r()*.4,k%2?0x476336:0x55713c,lo?0:1,r,9.4,12.6);}return p;},
  palm(r,lo){const p=new Plant(),H=8.2,bx=(r()-.5)*1.1,bz=(r()-.5)*1.1,S=lo?2:9,at=t=>[bx*t*t,H*t,bz*t*t];for(let k=0;k<S;k++){const a=at(k/S),b=at((k+1)/S);if(!k)a[1]=-.4;p.wood(a,b,.24+(k?0:.08),.19,k%2?0x8b7a60:0x7c6c54,lo?4:7);}
    const n=lo?9:20,C=new THREE.Color();for(let k=0;k<n;k++){const a=k*2.4+r()*.3,up=k<n*.45?1:k<n*.8?.45:-.15,L=2.9+r()*.6,ca=Math.cos(a),sa=Math.sin(a),m=lo?3:6;let pr=null;for(let i=0;i<=m;i++){const t=i/m,d=L*t*(1-.10*t),y=H+.15+up*1.5*t-2.1*t*t*(1.15-up*.3),w=(lo?.44:.40)*Math.sin(Math.PI*Math.min(1,.12+t*.9))+.02,dr=w*.55,X=bx+ca*d,Z=bz+sa*d;C.set(k%3?0x6d8a3c:0x82994a).multiplyScalar(.62+.5*t+(up>0?.12:-.1));
          const q=[[X-sa*w,y-dr,Z+ca*w],[X,y,Z],[X+sa*w,y-dr,Z-ca*w]];const b=p.k;for(const[v,nx]of[[q[0],-1],[q[1],0],[q[2],1]])p.v(v[0],v[1],v[2],-sa*nx*.5,.85,ca*nx*.5,C);if(pr!==null)p.i.push(pr,b,pr+1,pr+1,b,b+1,pr+1,b+1,pr+2,pr+2,b+1,b+2);pr=b;}}
    if(!lo)for(let k=0;k<7;k++){const a=k*.9;p.wood([bx+Math.cos(a)*.1,H,bz+Math.sin(a)*.1],[bx+Math.cos(a)*.42,H-.85,bz+Math.sin(a)*.42],.05,.02,0x9a7a48,3);}p.mark(0);return p;},
  cactus(r,lo){const p=new Plant(),n=lo?3:11,g=new THREE.SphereGeometry(1,lo?5:9,lo?4:6),M=new THREE.Matrix4(),E=new THREE.Euler();const put=(x,y,z,s,ya,ti,c)=>{M.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(E.set(ti,ya,ti*.4)),new THREE.Vector3(s*.72,s,s*.17));p.geo(g,(C,a,b)=>C.set(c).multiplyScalar(.75+.3*b),M);};
    for(let k=0;k<n;k++){const a=k*2.4+r(),lv=lo?k*.5:k<4?0:k<8?1:1.8,q=.18+lv*.28*r()+(k%3)*.16;put(Math.cos(a)*q,.36+lv*.55,Math.sin(a)*q,.42-lv*.05,a+r(),(r()-.5)*.7,k%2?0x6f8a4c:0x7f9a58);if(!lo&&lv>1)for(let f=0;f<2;f++)p.geo(g,(C)=>C.set(f?0xd8682c:0xc23a4a),M.compose(new THREE.Vector3(Math.cos(a)*q+(f-.5)*.24,.36+lv*.55+.38,Math.sin(a)*q),new THREE.Quaternion(),new THREE.Vector3(.055,.09,.055)));}p.mark(0);return p;},
  agave(r,lo){const p=new Plant(),n=lo?8:19,C=new THREE.Color();for(let k=0;k<n;k++){const a=k*2.4,u=k/n,e=.25+u*1.05,L=1.15-u*.35,ca=Math.cos(a),sa=Math.sin(a),w=.11;C.set(k%2?0x7d9a86:0x8fab92).multiplyScalar(.75+.4*u);const b=p.k,mx=ca*L*.45*Math.cos(e),my=L*.45*Math.sin(e)+.05,mz=sa*L*.45*Math.cos(e);p.v(0,0,0,0,1,0,C);p.v(mx-sa*w,my+.03,mz+ca*w,-ca*.5,.8,-sa*.5,C);p.v(mx+sa*w,my+.03,mz-ca*w,-ca*.5,.8,-sa*.5,C);p.v(ca*L*Math.cos(e*.93),L*Math.sin(e*.93),sa*L*Math.cos(e*.93),0,1,0,C);p.i.push(b,b+1,b+2,b+1,b+3,b+2);}p.mark(0);return p;},
  lavender(r,lo){const p=new Plant(),n=lo?1:3;for(let k=0;k<n;k++){const a=k*2.1+r();p.clump(Math.cos(a)*(n>1?.22:0),.22,Math.sin(a)*(n>1?.22:0),.42,.30,.42,0x7d8a6a,0,r,-.1,.5);p.clump(Math.cos(a)*(n>1?.22:0),.46,Math.sin(a)*(n>1?.22:0),.44,.22,.44,k%2?0x8a6cc0:0x9a7ccc,0,r,.1,.8);}return p;},
  oleander(r,lo){const p=new Plant(),n=lo?1:4,f=[0xe06a92,0xf0e6e0,0xd84a6a][Math.floor(r()*3)];for(let k=0;k<n;k++){const a=k*2.1+r();p.clump(Math.cos(a)*(n>1?.6:0),1.25+r()*.4,Math.sin(a)*(n>1?.6:0),lo?1.25:.95,lo?1.25:1,lo?1.25:.95,0x5c7a42,lo?0:1,r,-.1,2.6);}for(let k=0;k<(lo?2:11);k++){const a=k*2.4+r(),y=1.1+r()*1.3,q=1.15-(y-1.1)*.35;p.clump(Math.cos(a)*q,y,Math.sin(a)*q,lo?.5:.24,lo?.4:.2,lo?.5:.24,f,0,r,-1,1.6);}return p;},
  maquis(r,lo){const p=new Plant(),n=lo?1:3;for(let k=0;k<n;k++){const a=k*2.1+r();p.clump(Math.cos(a)*(n>1?.55:0),.62+r()*.25,Math.sin(a)*(n>1?.55:0),.92,.72,.92,k%2?0x66703c:0x565f33,lo?0:1,r,-.3,1.7);}return p;},
  lrock(r,lo){const p=TREE_MAKERS.rock(r,lo);for(let i=0;i<p.k*3;i++)p.c[i]=Math.min(1,p.c[i]*[1.42,1.36,1.22][i%3]);return p;}});
const DMPLANT={olive:4.6,cypress:12.4,upine:12.4,palm:9.6,cactus:1.7,agave:1.1,lavender:.7,oleander:2.5,maquis:1.6,lrock:1.5};
Object.assign(TREE_H,DMPLANT);
for(const k in DMPLANT){TREES[k]=[];for(let v=0;v<3;v++){const s=k.length*977+v*131+k.charCodeAt(0)*31;TREES[k].push({hi:TREE_MAKERS[k](mulberry(s),false).build(),lo:TREE_MAKERS[k](mulberry(s),true).build()});}}

/* the fields: plots 150 by 128 m on a slanting grid, each of one thing or of nothing */
const DMF=new Map(),DMF_A=.32,DMF_C=Math.cos(DMF_A),DMF_S=Math.sin(DMF_A),DMFW=150,DMFH=128;
const dmFieldXZ=(u,v)=>[DMB.x0+u*DMF_C-v*DMF_S,DMB.z0+u*DMF_S+v*DMF_C];
function dmFieldAt(i,j){const k=i*1000+j;if(DMF.has(k))return DMF.get(k);let f=null;const[x,z]=dmFieldXZ((i+.5)*DMFW,(j+.5)*DMFH);
  if(x>DMB.x0+500&&x<DMB.x1&&z<-4000&&z>-17000){const h=dmRaw(x,z),sd=DMI.sd,near=(e,n,a,b)=>smooth(b,a,Math.hypot(x-e*1000,z+n*1000));
    if(sd>150&&h>7&&h<395){const sl=Math.max(Math.abs(dmRaw(x+45,z)-dmRaw(x-45,z)),Math.abs(dmRaw(x,z+45)-dmRaw(x,z-45)))/90,V=Math.max(near(37.4,15.2,900,2500),.55*near(38.3,11.3,500,1500),.4*near(40.4,9,500,1500)),O=Math.max(near(33,13,800,2600),.62*near(35.2,11.6,500,1800),.5*near(40.8,10.6,600,2000),.45*near(39.6,8.6,300,1100),.5*near(41.6,6.9,300,1200),.16),A=.55*near(39.6,9.4,300,1300)+.35*near(41,14.2,300,1300),r=hash2(i*3+1,j*5+2),q=hash2(i+77,j+31);
      let kind=null,p=V*.72;if(r<p&&sl<.2)kind='vine';else if(r<(p+=O*.62)&&sl<.42)kind='olive';else if(r<(p+=A*.4)&&sl<.16)kind='lav';else if(r<p+.16&&sl<.14)kind='wheat';
      const pl=placeOf(x,z);if(kind&&(Math.hypot(x-pl.x,z-pl.z)<pl.R*.92+60||Object.values(DMSITES).some(s=>Math.abs(s.x-x)<s.hw+85&&Math.abs(s.z-z)<s.hd+75)))kind=null;
      if(kind)f={kind,i,j,x,z,sl,turn:q<.5,cs:dmFieldXZ(0,0)};}}
  DMF.set(k,f);return f;}
const dmFieldOf=(x,z)=>{const dx=x-DMB.x0,dz=z-DMB.z0,u=dx*DMF_C+dz*DMF_S,v=-dx*DMF_S+dz*DMF_C;return dmFieldAt(Math.floor(u/DMFW),Math.floor(v/DMFH));};
/* the ones that touch a tile */
function dmFieldsIn(ti,tj){const out=[],x0=ti*TILE,z0=tj*TILE,R=TILE/2+100,c=[x0+TILE/2-DMB.x0,z0+TILE/2-DMB.z0],u=c[0]*DMF_C+c[1]*DMF_S,v=-c[0]*DMF_S+c[1]*DMF_C;for(let i=Math.floor((u-R*1.3)/DMFW);i<=(u+R*1.3)/DMFW;i++)for(let j=Math.floor((v-R*1.3)/DMFH);j<=(v+R*1.3)/DMFH;j++){const f=dmFieldAt(i,j);if(f)out.push(f);}return out;}
/* a field's heights on a coarse grid, read in between */
function dmFieldH(f){if(f.H)return f.H;const n=11,m=9,H=new Float32Array(n*m);for(let b=0;b<m;b++)for(let a=0;a<n;a++){const[x,z]=dmFieldXZ((f.i+a/(n-1))*DMFW,(f.j+b/(m-1))*DMFH);H[b*n+a]=groundH(x,z);}
  return f.H=(u,v)=>{const a=clamp(u/DMFW*(n-1),0,n-1.001),b=clamp(v/DMFH*(m-1),0,m-1.001),i=Math.floor(a),j=Math.floor(b),p=a-i,q=b-j;return lerp(lerp(H[j*n+i],H[j*n+i+1],p),lerp(H[(j+1)*n+i],H[(j+1)*n+i+1],p),q);};}
/* the yards and drives of the houses for sale, in their own metres: nothing's planted there, however near a road or an olive grove they run */
const DMDRIVES={dmtrullo:[[-20,14,4.6,22],[-22,19,-8.6,4.8],[-63,-44,42,62],[-53.4,-44.6,13,50],[-53,-20,8.6,18],[-9.5,9.5,24,36]],dmwhite:[[-34,5.4,5.2,13.4],[-15.6,-8.5,-4.4,5.2]],dmvilla:[[-16,17,-17,-5.8],[-5,5,-36,-17]]};
function dmOnDrive(x,z,m){for(const k in DMDRIVES){const s=DMHOUSE[k],dx=x-s.x,dz=z-s.z;if(Math.abs(dx)>80||Math.abs(dz)>80)continue;const u=dx*s.rx+dz*s.rz,v=dx*s.ox+dz*s.oz;for(const[a,b,c,d]of DMDRIVES[k])if(u>a-m&&u<b+m&&v>c-m&&v<d+m)return true;}return false;}
const dmClear=(x,z,m)=>!dmOnDrive(x,z,1.8)&&railDist(x,z)>13&&dmEdge(x,z)>m&&plotFree(x,z,1)&&!PADS_NEAR(x,z,4)&&!dmBldAt(x,z).some(b=>dmInside(b,x,z,2.2));
/* red earth under the vines and olives, gold under the corn: worked into the ground colours */
{const was=dmColour;DML_.colour=(x,z,h,sl,C)=>{was(x,z,h,sl,C);if(h<4)return;const f=dmFieldOf(x,z);if(f){const dx=x-DMB.x0,dz=z-DMB.z0,u=(dx*DMF_C+dz*DMF_S)/DMFW-f.i,v=(-dx*DMF_S+dz*DMF_C)/DMFH-f.j,e=Math.min(u,1-u,v,1-v),w=smooth(.02,.09,e)*(sl>.45?.3:1);if(f.kind==='wheat')_c1.setRGB(.74,.60,.31);else if(f.kind==='olive')_c1.setRGB(.60,.47,.29);else if(f.kind==='lav')_c1.setRGB(.52,.44,.38);else _c1.setRGB(.59,.40,.25);C.lerp(_c1,w*.72);}};}

/* rows along the roads: cypresses up the lanes, palms on the front, oleanders by the D1 */
const DMAV=new Map();
const DMLOW=new Set(['agave','lavender','lrock']),dmBlocks=(S,q)=>{if(DMLOW.has(q.kind))return false;const dx=q.x-S.x,dz=q.z-S.z,f=dx*S.s+dz*S.c;if(f<-1.2||f>52)return false;return Math.abs(dx*S.c-dz*S.s)<S.w+(q.kind==='upine'||q.kind==='palm'?.8:1.6);},dmInSight=q=>typeof DMSIGNS!=='undefined'&&DMSIGNS.some(g=>dmBlocks(g.see,q));
dmLater(function*(){const rnd_=mulberry(515),row=(r,s0,s1,gap,off,kind,size,both,skip)=>{for(let s=s0;s<s1;s+=gap)for(const e of both?[-1,1]:[1]){const p=roadAlong(r,s),x=p.x-p.tz*e*(r.half+off),z=p.z+p.tx*e*(r.half+off);if(rnd_()<(skip||0)||p.br||dmOnDrive(x,z,1.5))continue;const y=groundH(x,z);if(Math.abs(y-p.y)>3.2||dmEdge(x,z)<1.2||doorway(x,z)||SHELL_REQ.some(h=>Math.hypot(h.x-x,h.z-z)<17)||COURTS.some(c=>Math.hypot(c.cx-x,c.cz-z)<15)||dmBldAt(x,z).some(b=>dmInside(b,x,z,1.3)))continue;
      const q={kind,x,y:y-.1,z,rot:rnd_()*6.28,v:Math.floor(rnd_()*3),tint:rnd_()-.5,size:size*(.86+rnd_()*.28)};if(!RS.on(x,z))dmTile(DMAV,x,z,q);}},R=(n,k)=>DMROADS.filter(r=>r.name===n&&!r.tunnel)[k||0],near=(r,e,n)=>{const[x,z]=dmP(e,n);let b=0,bd=1e12;for(const p of r.pts){const d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=p.s;}}return b;};
  for(const n of['Olive Lane','Winery Lane'])row(R(n),16,R(n).len-8,8,2.3,'cypress',9.5,true);row(R('White Lane'),14,R('White Lane').len,9,2.1,'lavender',.8,true);row(R('Festamar Drive'),12,R('Festamar Drive').len-20,14,3,'palm',9.5,true);yield;
  {const r=R('D3',0),a=near(r,36.95,14.4),b=near(r,37.24,15.12);row(r,a,b,13,3,'cypress',11.5,true,.05);row(r,near(r,33.2,13.62),near(r,33.12,13.48),12,3,'cypress',10,true);}{const r=R('D4',1);row(r,near(r,37.8,14.25),near(r,37.47,15.02),14,3,'cypress',11.5,true,.05);row(r,40,near(r,38.24,11.2),24,3.6,'upine',11,true,.15);}yield;
  {const r=DMROADS.find(r=>r.name==='D1'&&r.cls==='a'&&!r.taper);row(r,40,r.len*.32,22,4.2,'upine',12,true,.1);row(r,r.len*.7,r.len-40,17,3.4,'palm',9.6,true,.05);row(r,r.len*.34,r.len*.68,11,3,'oleander',2.5,true,.35);}
  {const r=DMJ.s1;row(r,300,r.len-120,12,4.4,'oleander',2.6,true,.45);}yield;
  {const r=R('Lighthouse Lane');row(r,30,r.len-30,17,2.8,'agave',1.3,true,.35);row(r,60,r.len*.6,55,6,'upine',10,true,.3);}
  /* the front at Portamare: a row of palms between the road and the promenade, and another by the water */
  const s2=DMROADS.filter(r=>r.name==='D2'&&!r.tunnel).find(r=>r.pts.some(p=>p.x>38300&&p.x<38500&&p.z<-7500));for(let x=37985;x<39140;x+=15){for(const z of[-7466])if(Math.abs(x-38900)>9&&Math.abs(x-38200)>9)dmTile(DMAV,x,z,{kind:'palm',x,y:groundH(x,z)-.1,z,rot:x,v:x%3,tint:0,size:9+((x*7)%5)*.35});}
  if(s2)for(const p of s2.pts)if(p.x>37985&&p.x<39140&&Math.floor(p.s/15)!==Math.floor((p.s-NVSTEP)/15)){const e=p.tz*0+(p.tx>0?1:-1),x=p.x-p.tz*e*(s2.half+3.4),z=p.z+p.tx*e*(s2.half+3.4);if(dmEdge(x,z)>2)dmTile(DMAV,x,z,{kind:'palm',x,y:groundH(x,z)-.1,z,rot:x,v:Math.floor(p.s)%3,tint:0,size:9.5});}
  for(const l of DMAV.values())for(const q of l)addCirc(q.x,q.z,q.kind==='palm'||q.kind==='upine'?.34:.25);});

DML_.items=(ti,tj)=>{const rand=mulberry(ti*92821+tj*68917+7),x0=ti*TILE,z0=tj*TILE,out=(DMAV.get(ti+','+tj)||[]).slice();if(z0>-1500&&x0<39000)return out;
  const inT=(x,z)=>x>=x0&&x<x0+TILE&&z>=z0&&z<z0+TILE,put=(x,z,kind,size,y)=>{const k=.82+rand()*.38;out.push({kind,x,y:(y===undefined?groundH(x,z):y)-.12,z,rot:rand()*6.28,v:Math.floor(rand()*3),tint:rand()*1.2-.6,size:size*k,sy:kind==='lrock'?.6+.6*rand():1,tilt:kind==='lrock'?rand()*.3:0});};
  for(const f of dmFieldsIn(ti,tj)){if(f.kind!=='olive'&&f.kind!=='lav')continue;const H=dmFieldH(f),st=f.kind==='olive'?8.6:1.7,sv=f.kind==='olive'?8.6:3.4,sz=f.kind==='olive'?4.4:.72;if(f.kind==='lav')continue;
    for(let u=9;u<DMFW-6;u+=st)for(let v=9;v<DMFH-6;v+=sv){const a=u+(rand()-.5)*1.3,b=v+(rand()-.5)*1.3,s=rand();const[x,z]=dmFieldXZ(f.i*DMFW+a,f.j*DMFH+b);if(!inT(x,z)||s<.05||!dmClear(x,z,3.5))continue;put(x,z,f.kind,sz,H(a,b));}}
  /* what grows by itself */
  for(let k=0;k<330;k++){const x=x0+rand()*TILE,z=z0+rand()*TILE,q=rand(),q2=rand();if(!inT(x,z)||x>DMB.x1)continue;const h=dmRaw(x,z),sd=DMI.sd,cl=DMI.cl;if(sd<5||h<1.6||dmFieldOf(x,z))continue;const e=dmEdge(x,z);if(e<3.4||!dmClear(x,z,3.4))continue;if(Object.values(DMSITES).some(s=>Math.abs(s.x-x)<s.hw+6&&Math.abs(s.z-z)<s.hd+6))continue;
    const beach=cl<.5&&sd<130;if(beach){if(q<.05&&sd>70)put(x,z,q2<.5?'agave':'maquis',1.1);continue;}
    const pl=placeOf(x,z),town=Math.hypot(x-pl.x,z-pl.z)<pl.R,sl=Math.hypot(dmRaw(x+6,z)-h,dmRaw(x,z+6)-h)/6,w=vnoise(x/230+3,z/230),y=groundH(x,z);
    if(Math.hypot(x-DMFUMO.x,z-DMFUMO.z)<1200)continue;
    if(z>1500&&dmRosa(x,z)>-40){/* round the lighthouse: low things, and a pine or two well down the side */const a=Math.hypot(x-DMROSA.x,z-DMROSA.z),d=dmRosaPath(x,z)[0];if(a<26||d<3.5||sl>1.3)continue;if(a>54&&q<.14&&d>9)put(x,z,'upine',6.5,y);else if(q<.55)put(x,z,'maquis',1.1+q2*.5,y);else if(q<.7)put(x,z,'agave',1,y);else if(q<.85)put(x,z,'lavender',.75,y);continue;}
    if(sl>.75){if(q<.35)put(x,z,'maquis',1.5,y);continue;}
    if(h>470){if(q<.16)put(x,z,'lrock',2.2,y);else if(q<.34)put(x,z,'maquis',1.3,y);else if(q<.40&&h<700)put(x,z,'upine',7,y);continue;}
    if(town){if(q<.14)put(x,z,'cypress',9,y);else if(q<.26)put(x,z,'olive',4.2,y);else if(q<.36)put(x,z,'oleander',2.2,y);else if(q<.40)put(x,z,'upine',10,y);else if(q<.48)put(x,z,'cactus',1.6,y);continue;}
    if(w>.60&&q<.55)put(x,z,'upine',10.5,y);else if(q<.52)put(x,z,'maquis',1.6+q2*.7,y);else if(q<.60){if(sl<.3&&e>7)put(x,z,'lrock',1.1+q2*1.6,y);}else if(q<.665)put(x,z,'cypress',9.5,y);else if(q<.73)put(x,z,sd<900?'cactus':'olive',sd<900?1.8:4.2,y);else if(q<.78&&sd<700)put(x,z,'agave',1.2,y);else if(q<.82)put(x,z,'lavender',.75,y);}
  return out;};
{const f=DML_.items;DML_.items=(ti,tj)=>{const l=f(ti,tj),A=DMAIR;/* nothing tall on the airfield, or under her nose as she comes and goes */
  return l.filter(q=>!dmInSight(q)&&!(q.x>A.x0-420&&q.x<A.x1+420&&q.z>A.z0-8&&q.z<A.z1+2&&(q.x>A.x0-26&&q.x<A.x1+26||Math.abs(q.z+10420)<46)));};}
/* ---- vines close up ----
   A row of vines is drawn as a slim hedge up on its wires, and that does for anything further off than the next bend. Within 50 m of you real
   ones stand round it: a gnarled stock, two arms along the wire, leaves in loose heaps, and grapes. One vine, turned and stretched, does for all
   of them, in one call. DMVINE.b: where they go, by squares of 40 m; each tile adds its own and takes them away again */
const DMVINE={b:new Map(),im:null,x:1e9,z:1e9,v:0,sv:-1,max:3200,r:50};
function dmVineGeo(){const p=new Plant(),r=mulberry(1861);p.tube([0,-.15,0],[.06,.45,.03],.055,.042,4,0x5a4632);p.tube([.06,.45,.03],[-.02,.82,-.02],.042,.030,4,0x64503a);for(const s of[-1,1])p.tube([-.02,.80,-.02],[s*.64,.88,.02],.026,.014,3,0x6a553c);p.mark(0);
  for(const[x,y,z,a,b,c]of[[-.42,1.10,.05,.34,.27,.31],[.38,1.14,-.05,.36,.29,.32],[-.02,1.44,.02,.42,.25,.29]])p.clump(x,y,z,a,b,c,0xffffff,0,r,.72,1.62);
  const C=new THREE.Color();for(let i=0;i<20;i++){const w=r()*6.283,x=(r()-.5)*1.4,y=.72+r()*1.02,z=Math.sin(w)*(.26+r()*.20),s=.08+r()*.07,u=r()*6.283,v=(r()-.5)*1.2,A=[Math.cos(u)*s,Math.sin(v)*s,Math.sin(u)*s],B=[-Math.sin(u)*s*.8,s*.5,Math.cos(u)*s*.8];C.setScalar(.62+.5*(y-.7)+r()*.18);const k=p.k;for(const[e,g]of[[-1,0],[0,-1],[1,0],[0,1]])p.v(x+A[0]*e+B[0]*g,y+A[1]*e+B[1]*g,z+A[2]*e+B[2]*g,0,.8,z<0?-.6:.6,C);p.i.push(k,k+1,k+2,k,k+2,k+3);}p.mark(1);
  for(const[x,z]of[[-.30,.27],[.26,-.27]]){p.tube([x,.88,z],[x,.80,z],.05,.066,4,0x4a2c52);p.tube([x,.80,z],[x,.64,z],.066,.014,4,0x3a2444);}p.mark(0);return p.build();}
const dmVineKey=(x,z)=>Math.floor(x/40)+','+Math.floor(z/40);
function dmVineTick(){const V=DMVINE;if(_frameN%6)return;const x=bodyX(),z=bodyZ();if(Math.hypot(x-V.x,z-V.z)<8&&V.sv===V.v)return;V.x=x;V.z=z;V.sv=V.v;let n=0;const a=Math.floor((x-V.r)/40),b=Math.floor((x+V.r)/40),c=Math.floor((z-V.r)/40),d=Math.floor((z+V.r)/40);
  for(let i=a;i<=b;i++)for(let j=c;j<=d;j++)for(const L of V.b.get(i+','+j)||[]){if(!V.im){/* every colour is there from the start, whatever's drawn first */const im=V.im=new THREE.InstancedMesh(dmVineGeo(),floraMat,V.max);for(let k=0;k<V.max;k++)im.setColorAt(k,_fc.setScalar(1));im.frustumCulled=false;im.castShadow=GFX.q>=2;im.receiveShadow=true;scene.add(im);}
    for(const q of L){const D=Math.hypot(q[0]-x,q[2]-z);if(D>V.r||n>=V.max)continue;const h=dmHash(q[0],q[2],3),k=dmHash(q[0],q[2],5),e=lerp(1,.72,smooth(V.r-14,V.r,D));_fo.position.set(q[0],q[1],q[2]);_fo.rotation.set(0,q[3]+(h<.5?Math.PI:0)+(k-.5)*.16,0);_fo.scale.set(.98+k*.22,(.90+h*.22)*e,(.9+k*.4)*e);_fo.updateMatrix();V.im.setMatrixAt(n,_fo.matrix);_fc.setHex(0x6d8a3c).multiplyScalar(1.04+(h-.5)*.36);V.im.setColorAt(n++,_fc);}}
  if(V.im){V.im.count=n;V.im.visible=n>0;V.im.instanceMatrix.needsUpdate=true;V.im.instanceColor.needsUpdate=true;}}
/* the vines and the lavender run in rows, and the steeper groves stand on terraces, all as strips */
TILE_HOOKS.push({*build(ti,tj){if(landOf(ti*TILE+9,tj*TILE+9)!=='dalmalio')return null;const F=dmFieldsIn(ti,tj);if(!F.length)return null;let p=new Plant();const vines=new Map(),ox=ti*TILE,oz=tj*TILE,rand=mulberry(ti*31+tj*877),ms=[],put=()=>{if(!p.k)return;const m=new THREE.Mesh(p.build(),floraMat);m.userData.own=true;m.castShadow=GFX.q>=2;m.receiveShadow=true;ms.push(m);p=new Plant();};   /* in pieces of a few thousand corners, so no one frame has all of it to do */
  for(const f of F){yield;const H=dmFieldH(f);if(f.kind==='vine'||f.kind==='lav'){const vine=f.kind==='vine',at=[],L=f.turn?DMFW:DMFH,W=f.turn?DMFH:DMFW,gap=vine?3.1:2.5,st=vine?7.5:9,xz=(a,b)=>{const u=f.turn?a:b,v=f.turn?b:a,[x,z]=dmFieldXZ(f.i*DMFW+u,f.j*DMFH+v);return[x,z,u,v];};
      for(let b=7;b<W-6;b+=gap){let cur=[];const col=vine?(rand()<.5?0x5f7c34:0x6d8a3c):(rand()<.5?0x8468b8:0x9478c6),flush=()=>{if(cur.length>1){hedgeRun(p,vine?cur.map(q=>[q[0],q[1]+.82,q[2]]):cur,vine?.74:.62,vine?.40:.95,col,rand);if(vine)cur.forEach((q,i)=>{p.m=null;p.cbox(q[0],q[1]+.7,q[2],.08,1.7,.08,0x8a7758);if(i){const a=cur[i-1],dx=q[0]-a[0],dy=q[1]-a[1],dz=q[2]-a[2],D=Math.hypot(dx,dz)||1,n=Math.max(2,Math.round(D/1.45)),w=Math.atan2(-dz,dx);for(const y of[.80,1.42])p.tube([a[0],a[1]+y,a[2]],[q[0],q[1]+y,q[2]],.012,.012,3,0x6a6a64);for(let j=0;j<n;j++){const t=(j+.5)/n;at.push([a[0]+dx*t,a[1]+dy*t,a[2]+dz*t,w]);}}p.mark(0);});}cur=[];};
        for(let a=6;a<=L-5;a+=st){const[x,z,u,v]=xz(a,b);if(x<ox||x>=ox+TILE||z<oz||z>=oz+TILE||!dmClear(x,z,4)){flush();continue;}cur.push([x-ox,H(u,v)-.04,z-oz]);}flush();if(p.k>7000)put();yield;}
      for(const q of at){const x=q[0]+ox,z=q[2]+oz,k=dmVineKey(x,z);let L=vines.get(k);if(!L)vines.set(k,L=[]);L.push([x,q[1],z,q[3]]);}}
    else if(f.kind==='olive'&&f.sl>.10){   /* dry stone walls along the contours, 2.6 m of climb apart */
      const n=11,m=9,G=[],gx=DMFW/(n-1),gz=DMFH/(m-1),D=f.sl>.24?4.4:2.8;for(let b=0;b<m;b++)for(let a=0;a<n;a++)G.push(H(a*gx*.999,b*gz*.999));
      for(let b=0;b<m-1;b++,p.k>7000&&put(),yield)for(let a=0;a<n-1;a++){const c=[[a,b],[a+1,b],[a+1,b+1],[a,b+1]].map(([i,j])=>[i*gx,j*gz,G[j*n+i]]),lo=Math.min(...c.map(q=>q[2])),hi=Math.max(...c.map(q=>q[2]));for(let y=Math.ceil(lo/D)*D;y<hi;y+=D){const X=[];for(let e=0;e<4;e++){const A=c[e],B=c[(e+1)%4];if((A[2]<y)!==(B[2]<y)){const t=(y-A[2])/(B[2]-A[2]);X.push([lerp(A[0],B[0],t),lerp(A[1],B[1],t)]);}}if(X.length!==2)continue;
          const W_=X.map(([u,v])=>{const[x,z]=dmFieldXZ(f.i*DMFW+u,f.j*DMFH+v);return[x-ox,y-.35,z-oz];}),mx=(W_[0][0]+W_[1][0])/2+ox,mz=(W_[0][2]+W_[1][2])/2+oz;if(mx<ox||mx>=ox+TILE||mz<oz||mz>=oz+TILE||dmEdge(mx,mz)<9||PADS_NEAR(mx,mz,6))continue;wallRun(p,W_,rand);}}}}
  put();if(!ms.length)return null;yield;const g=new THREE.Group();g.position.set(ox,0,oz);g.add(...ms);
  if(vines.size){const V=DMVINE;V.v++;for(const[k,L]of vines){const B=V.b.get(k);B?B.push(L):V.b.set(k,[L]);}g.addEventListener('removed',()=>{V.v++;for(const[k,L]of vines){const B=V.b.get(k),i=B?B.indexOf(L):-1;if(i>=0)B.splice(i,1);if(B&&!B.length)V.b.delete(k);}});}
  g.userData.flora=true;return g;}});
/* dry grass, thicker by the road, with poppies and daisies in it */
DML_.grass=(x,y,z,r,col)=>{if(y<3||dmOnDrive(x,z,-.5)||z<-8480&&z>-8552&&Math.abs(x-DMSITES.festamar.x)<11.4||z<-8494&&z>-8546&&x>43626&&x<43678)return 0;const e=dmEdge(x,z);if(e<1.1)return 0;if(e<3.8){/* that's pavement, in a town */const pl=placeOf(x,z);if(Math.hypot(x-pl.x,z-pl.z)<pl.R)return 0;}if(e<30){const a=groundH(x+1.2,z),b=groundH(x,z+1.2);if(Math.hypot(a-y,b-y)>.8)return 0;}const f=dmFieldOf(x,z);if(y<3.6&&x>37980&&x<39140&&z>-7548&&z<-7494&&typeof DMGARD!=='undefined'){const g=DMGARD.find(g=>x>g[0]&&x<g[1]);if(!g||Math.abs(x-(g[0]+g[1])/2)<1.8||Math.abs(z+7521)<1.7||Math.hypot(x-(g[0]+g[1])/2,z+7521)<8.2)return 0;col.setRGB(.42,.52,.22).multiplyScalar(.8+r()*.4);return .16+r()*.14;}if(!plotFree(x,z,1)||dmSiteAt(x,z,2)||dmBldAt(x,z).some(b=>dmInside(b,x,z,.6)))return 0;const q=r();
  if(f&&f.kind==='wheat'){col.setRGB(.82,.66,.33).multiplyScalar(.85+r()*.3);return .75+q*.25;}if(f&&f.kind==='vine'&&q<.7)return 0;if(q>(vnoise(x/13,z/13)>.4?.8:.34))return 0;
  col.setRGB(.70,.60,.33).multiplyScalar(.78+r()*.42);const s=r();if(s<.05)col.setRGB(.86,.20,.12);else if(s<.08)col.setRGB(.95,.93,.85);else if(s<.11)col.setRGB(.92,.74,.18);else if(s<.3)col.setRGB(.50,.52,.26);return(.22+r()*.34)*(e<7?1.15:1);};

/* ---- 7. how deep the sea is ---- */
dmLater(function*(){const W=272,H=408,d=new Uint8Array(W*H*4);for(let j=0;j<H;j++){for(let i=0;i<W;i++){const x=DMB.x0+(i+.5)/W*17000,z=DMB.z0+(j+.5)/H*25500;let v=1;if(z>-8000&&z<800||x>42000&&z>-20000){let h=dmNat(x,z);v=clamp(-h/16,0,1);}d.set([Math.round(v*255),0,0,255],(j*W+i)*4);}if(j%4===3)yield;}
  const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;DMSEA.value=t;});

/* ---- 8. every frame: cicadas while it's hot, and a dry whisper after dark. Made here out of noise, no clip needed ---- */
const DMA={n:null,g:null,t:0};
function dmCicadas(){const ac=audio.ac,N=ac.sampleRate*3,b=ac.createBuffer(1,N,ac.sampleRate),d=b.getChannelData(0),s=ac.createBufferSource(),f=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),g=ac.createGain();
  /* three insects out of step, each a rasp of fast ticks that swells and dies */
  for(let i=0;i<N;i++){const t=i/ac.sampleRate;let v=0;for(const[r,ph,sw]of[[43,0,1.5],[51,.4,1],[38,.7,3]]){const e=Math.pow(Math.max(0,Math.sin(t*r*6.2832)),6),w=.35+.65*Math.pow(Math.sin(Math.PI*((t/sw+ph)%1)),2);v+=(Math.random()*2-1)*e*w;}d[i]=v*.5;}
  s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=5200;f.Q.value=2.6;f2.type='highpass';f2.frequency.value=2600;g.gain.value=0;s.connect(f);f.connect(f2);f2.connect(g);g.connect(audio.sfxBus);s.start();DMA.n=s;DMA.g=g;}
function updateDalmalio(dt,live){if((DMA.t-=dt)<0){DMA.t=.5;const x=bodyX(),z=bodyZ(),here=landOf(x,z)==='dalmalio';if(audio&&audio.ac&&audio.sfxBus&&(here||DMA.n)){if(!DMA.n)dmCicadas();const h=W.hour,hot=smooth(8,10.5,h)*smooth(20.3,18.6,h),pl=placeOf(x,z),town=smooth(pl.R,pl.R*.6,Math.hypot(x-pl.x,z-pl.z)),up=smooth(640,380,bodyY());
      DMA.g.gain.setTargetAtTime(here&&live&&!W.mute?.10*hot*(1-W.rain)*(1-town*.7)*up*(P.inside?.1:1)*(P.foot?1:.7*(1-clamp(P.v/26,0,1))):0,audio.ac.currentTime,.6);}}
  if(typeof dmTick==='function')dmTick(dt,live);}
