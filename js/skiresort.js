/* ---------- the ski resort at Edelfirn: the snow, the buildings and the lights ----------
   skiresort.js  the groomed piste, the base and the top station, everything that stands still
   skilift.js    the chairlift, run off the shared clock
   ski.js        skis on your feet: hiring, skiing, races, what your mate sees
   Places round the lift are given as (d,e): d metres up the lift line from its foot, e metres to the right of it.
   Heights: skiG is the ground exactly as it's drawn, skiY adds the piste, the ramps and the station decks. */
const SKB={x:SKI.lift[0][0],z:SKI.lift[0][1]};
{const[a,b]=SKI.lift,L=Math.hypot(b[0]-a[0],b[1]-a[1]);SKB.L=L;SKB.ux=(b[0]-a[0])/L;SKB.uz=(b[1]-a[1])/L;SKB.yaw=Math.atan2(-SKB.ux,-SKB.uz);}
const skW=(d,e)=>[SKB.x+SKB.ux*d-SKB.uz*e,SKB.z+SKB.uz*d+SKB.ux*e];
const skL=(x,z)=>{const a=x-SKB.x,b=z-SKB.z;return[a*SKB.ux+b*SKB.uz,-a*SKB.uz+b*SKB.ux];};
/* the ground as the near tiles draw it: corners every 12.5 m, joined by flat triangles */
const _skg=new Map();
function skNode(i,j){const k=i*65536+j;let h=_skg.get(k);if(h===undefined){if(_skg.size>60000)_skg.clear();_skg.set(k,h=tileH(i*12.5,j*12.5,12.5));}return h;}
function skiG(x,z){if(z>=NV_Z||nvEdge(x,z)<36)return groundH(x,z);const u=x/12.5,v=z/12.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,p=skNode(i+1,j),q=skNode(i,j+1);
  if(a+b<1){const o=skNode(i,j);return o+(p-o)*a+(q-o)*b;}const o=skNode(i+1,j+1);return o+(q-o)*(1-a)+(p-o)*(1-b);}

/* ---- the groomed piste ----
   A ribbon 54 m wide laid over the ground, kept as a grid of heights: along it every SK_DS metres and across it every 3.
   It smooths out the ground's flat triangles, and has rollers and three jumps built into it. */
const SK_DS=3,SK_NC=19,SK_HW=27,SK_NR=Math.ceil(SKI.len/SK_DS)+1,SKH=new Float32Array(SK_NR*SK_NC);
const SK_START=14,SK_FIN=Math.round(SKI.len-62);            /* where runs begin and end, in metres down the piste */
/* [where, how long, how high] right across; and jumps, on the right-hand half only: [where, run up, height, landing] */
const SK_ROLLS=[[300,24,.55],[328,24,.6],[356,24,.55],[905,26,.7],[935,26,.75],[1290,22,.5],[1316,22,.5]],SK_JUMPS=[[520,15,1.15,7],[1085,16,1.3,8],[1560,15,1.2,8]];
/* a point s metres down the piste and lat metres to the skier's right of its middle */
function pistePt(s,lat){const P_=SKI.pts,q=clamp(s,0,SKI.len-.01);let lo=1,hi=P_.length-1;while(lo<hi){const m=(lo+hi)>>1;P_[m].s<q?lo=m+1:hi=m;}const a=P_[lo-1],b=P_[lo],t=(s-a.s)/(b.s-a.s),l=b.s-a.s;
  /* the way it runs, eased from one straight piece to the next */
  const T=i=>{const p=P_[Math.max(0,i-1)],n=P_[Math.min(P_.length-1,i+1)],k=Math.hypot(n.x-p.x,n.z-p.z);return[(n.x-p.x)/k,(n.z-p.z)/k];},A=T(lo-1),B=T(lo),u=clamp(t,0,1);let tx=lerp(A[0],B[0],u),tz=lerp(A[1],B[1],u);const k=Math.hypot(tx,tz);tx/=k;tz/=k;
  return{x:a.x+(b.x-a.x)*t-tz*(lat||0),z:a.z+(b.z-a.z)*t+tx*(lat||0),tx,tz};}
/* where a spot is against the piste: {s, lat, d}, or null when it's well away or past either end */
function pisteAt(x,z){const q=skiAt(x,z);if(!q)return null;const a=SKI.pts[q.i-1],b=SKI.pts[q.i],l=b.s-a.s,dx=(b.x-a.x)/l,dz=(b.z-a.z)/l,al=(x-a.x)*dx+(z-a.z)*dz;if(q.i===1&&al<0||q.i===SKI.pts.length-1&&al>l)return null;
  return{s:lerp(a.s,b.s,q.t),lat:Math.sign(-(x-a.x)*dz+(z-a.z)*dx||1)*q.d,d:q.d,tx:dx,tz:dz};}
function skGridH(s,lat){const u=clamp(s/SK_DS,0,SK_NR-1.001),v=clamp((lat+SK_HW)/3,0,SK_NC-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=i*SK_NC+j;return(SKH[k]*(1-b)+SKH[k+1]*b)*(1-a)+(SKH[k+SK_NC]*(1-b)+SKH[k+SK_NC+1]*b)*a;}
{const B=new Float32Array(SKH.length),F=new Float32Array(SKH.length);
 for(let i=0;i<SK_NR;i++)for(let j=0;j<SK_NC;j++){const s=i*SK_DS,lat=-SK_HW+j*3,p=pistePt(s,lat),k=i*SK_NC+j;B[k]=skiG(p.x,p.z);let f=0;for(const[a,l,h]of SK_ROLLS)if(s>a&&s<a+l)f+=h*Math.sin((s-a)/l*Math.PI)**2;
   for(const[a,l,h,o]of SK_JUMPS){const w=smooth(4,7,lat)*smooth(18.5,15.5,lat);if(s>a&&s<a+l)f+=h*w*Math.pow((s-a)/l,1.7);else if(s>=a+l&&s<a+l+o)f+=h*w*(1-(s-a-l)/o);}
   F[k]=f;}
 let H=B.slice();for(let n=0;n<14;n++){const G=H.slice();for(let i=1;i<SK_NR-1;i++)for(let j=0;j<SK_NC;j++){const k=i*SK_NC+j;G[k]=(H[k-SK_NC]+2*H[k]+H[k+SK_NC])/4;}for(let k=0;k<G.length;k++)G[k]=Math.max(G[k],B[k]);H=G;}
 /* and a last smoothing both ways, so there's no crease left to be thrown off */
 for(let n=0;n<8;n++){const G=H.slice();for(let i=1;i<SK_NR-1;i++)for(let j=1;j<SK_NC-1;j++){const k=i*SK_NC+j;G[k]=(H[k-SK_NC]+H[k+SK_NC]+H[k-1]+H[k+1]+4*H[k])/8;}H=G;}for(let k=0;k<H.length;k++)H[k]=Math.max(H[k]+.10,B[k]);
 for(let i=0;i<SK_NR;i++)for(let j=0;j<SK_NC;j++){const k=i*SK_NC+j,l=Math.abs(-SK_HW+j*3),e=smooth(27,20,l)*smooth(0,9,i*SK_DS)*smooth(SKI.len,SKI.len-9,i*SK_DS);SKH[k]=lerp(B[k],H[k]+.05+F[k],e);}}

/* ---- level decks: the stations and the hut floors stand on them, with a ramp of snow all round ---- */
const SKDECK=[];
function skDeck(x,z,yaw,hw,hd,y,fall){SKDECK.push({x,z,co:Math.cos(yaw),si:Math.sin(yaw),hw,hd,y,f:fall||.2});}
function skiY(x,z,G){let h=G===undefined?skiG(x,z):G;const p=pisteAt(x,z);if(p&&p.d<SK_HW)h=Math.max(h,skGridH(p.s,p.lat));
  for(const c of SKDECK){const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz>1200)continue;const lx=Math.abs(dx*c.co-dz*c.si)-c.hw,lz=Math.abs(dx*c.si+dz*c.co)-c.hd,q=lx<=0&&lz<=0?c.y:c.y-c.f*Math.hypot(Math.max(0,lx),Math.max(0,lz));if(q>h)h=q;}
  return h;}
const skNear=(x,z)=>x>24990&&x<26330&&z<-28470&&z>-30060;
/* for anybody else who's standing on it: feet, bikes and wheels follow the snow as well */
{const s0=surfaceH;surfaceH=function(x,z,y){if(!skNear(x,z))return s0(x,z,y);const e=nvEdge(x,z);return e<8?s0(x,z,y):skiY(x,z);};}

/* ---- a level spot at each end ---- */
{const top=(d0,d1,e0,e1)=>{let m=-1e9;for(let d=d0;d<=d1;d+=2)for(let e=e0;e<=e1;e+=2){const[x,z]=skW(d,e);m=Math.max(m,skiY(x,z));}return m;};
 SKB.y0=top(-10,13,-8,9)+.12;SKB.y1=top(SKB.L-13,SKB.L+10,-8,9)+.12;
 for(const[d,y]of[[1.5,SKB.y0],[SKB.L-1.5,SKB.y1]]){const[x,z]=skW(d,.5);skDeck(x,z,SKB.yaw,8.5,11.5,y,.16);}}
/* the buildings: {d,e} and which way the front looks, as an angle from up the line */
const SKP={hut:{d:-27,e:21,t:0,hw:4.6,hd:2.9},cafe:{d:24,e:45,t:Math.PI/2,hw:7.2,hd:4.2},start:{s:6,lat:-15.5,hw:2.4,hd:1.9},view:{d:SKB.L-46,e:-30,t:Math.PI}};
for(const k in SKP){const q=SKP[k];if(q.s!==undefined){const p=pistePt(q.s,q.lat);q.x=p.x;q.z=p.z;q.yaw=Math.atan2(p.tz,-p.tx);}else{[q.x,q.z]=skW(q.d,q.e);q.yaw=SKB.yaw+q.t;}
  const co=Math.cos(q.yaw),si=Math.sin(q.yaw);q.W=(x,z)=>[q.x+x*co+z*si,q.z-x*si+z*co];q.L=(x,z)=>{const a=x-q.x,b=z-q.z;return[a*co-b*si,a*si+b*co];};
  if(q.hw){const f=k==='cafe'?6.5:k==='hut'?2.4:1.2;let m=-1e9;for(let a=-q.hw;a<=q.hw;a+=1.5)for(let b=-q.hd-f;b<=q.hd;b+=1.5)m=Math.max(m,skiY(...q.W(a,b)));q.y=m+.08;const[cx,cz]=q.W(0,-f/2);skDeck(cx,cz,q.yaw,q.hw+.5,q.hd+f/2+.4,q.y,.22);plotTake(q.x,q.z,14);}
  else{q.y=-1e9;for(let a=-4;a<=4;a+=1)for(let b=-3.5;b<=3.5;b+=1)q.y=Math.max(q.y,skiY(...q.W(a,b)));q.y+=.12;skDeck(q.x,q.z,q.yaw,3.4,2.4,q.y,.2);plotTake(q.x,q.z,10);}}
/* no trees where people stand about, queue or stop */
for(const[d,e,r]of[[0,0,24],[-26,-12,24],[0,-32,24],[-14,26,24],[12,30,24],[34,28,22],[14,-56,26],[SKB.L,0,26],[SKB.L-14,-34,26],[SKB.L-18,-62,24],[SKB.L-40,-26,22]]){const[x,z]=skW(d,e);plotTake(x,z,r);}

/* ---- floodlights: one every 58 m down the piste, a side each in turn, and a few round the stations ---- */
const SKMASTS=[];
{const add=(x,z,ax,az,R)=>{const yaw=Math.atan2(-(ax-x),-(az-z)),y=skiY(x,z);SKMASTS.push({x,z,y,rot:yaw,lx:lerp(x,ax,.62),lz:lerp(z,az,.62),R:R||26});addCirc(x,z,.35);};
 for(let k=0,s=26;s<SKI.len-20;s+=58,k++){const m=k%2?1:-1,p=pistePt(s,m*25),q=pistePt(s,-m*2);add(p.x,p.z,q.x,q.z);}
 for(const[d,e,a,b]of[[-16,-22,-10,-6],[-14,36,-20,24],[34,26,24,34],[SKB.L+4,-26,SKB.L-4,-14],[SKB.L-34,-40,SKB.L-26,-54]]){const[x,z]=skW(d,e),[p,q]=skW(a,b);add(x,z,p,q,22);}}
/* how brightly a spot is floodlit after dark, 0 to about 1.2 */
function skLight(x,z){let l=0;for(const m of SKMASTS){const a=x-m.lx,b=z-m.lz,d2=a*a+b*b;if(d2<m.R*m.R*5)l+=Math.exp(-d2/(m.R*m.R)*1.25);}return Math.min(1.15,l);}

/* ---- the snow you ski on ----
   aK: how groomed (1), or ploughed for cars (-1), then the distance across the grooming, then floodlight */
const SKFX={tr:{value:0}};
const snowMat=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),{photo:'phM(diffuseColor.rgb,vPH.xz,1,.5);',key:'piste',defs:'#define L_NV\n#define L_NOCLIFF\n',uniforms:{...BORE},vert:'attribute vec3 aK;varying vec3 vK,vNW;',vertMain:'vK=aK;vNW=normal;transformed.y+=smoothstep(650.,2400.,distance((modelMatrix*vec4(position,1.)).xyz,cameraPosition))*5.;',frag:ALPINE+'varying vec3 vK;',
  color:`{vec2 w=vWP.xz;float px=max(length(dFdx(w)),length(dFdy(w)));vec3 c=alpine(w,vWP.y,normalize(vNW),0.,0.,px);float n=vn(w*.35),g=smoothstep(.35,.62,vK.x+(n-.5)*.3);
   /* corduroy: the comb of the piste machine, in passes 4.6 m wide */
   float q=vK.y/.16,pass=vK.y/4.6,rib=.5+.5*sin(q*6.2832),fd=smoothstep(.10,.02,px),lane=smoothstep(.06,.0,abs(fract(pass)-.5)-.44)*smoothstep(.5,.06,px);
   vec3 s=mix(vec3(.490,.538,.625),vec3(.545,.584,.647),.5+.9*(vn(w*.05)-.5))*(1.+.10*(rib-.5)*fd)*(1.-.10*(1.-lane)*smoothstep(.6,.1,px))*(.975+.05*step(1.,mod(floor(pass+.5),2.)));
   s*=.97+.05*vn(w*2.3);c=mix(c,s,g);
   float sp=h21(floor(w*46.));c+=step(.9975,sp)*smoothstep(.02,.006,px)*.30*(1.-uNight*.5);
   float d=smoothstep(-.35,-.62,vK.x+(n-.5)*.3);c=mix(c,vec3(.50,.515,.545)*(.86+.2*vn(w*.8)+.10*vn(w*3.)),d);
   if(g<.03&&d<.03)discard;diffuseColor.rgb=c;}`,
  emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.08,.93,.74)*min(vK.z,1.)*uNight*1.08;'});
/* a mesh from corners at (x,y,z) with their aK, and which corners make triangles */
function skSheet(pos,ak,idx){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(ak,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,snowMat);m.receiveShadow=true;return nvBig(m);}
/* the piste itself, in lengths of about 150 m */
for(let i0=0;i0<SK_NR-1;i0+=50){const i1=Math.min(SK_NR-1,i0+50),pos=[],ak=[],idx=[];for(let i=i0;i<=i1;i++)for(let j=0;j<SK_NC;j++){const s=Math.min(i*SK_DS,SKI.len),lat=-SK_HW+j*3,p=pistePt(s,lat),e=Math.abs(lat),end=smooth(0,8,s)*smooth(SKI.len,SKI.len-8,s);
    pos.push(p.x,(s<45?skiY(p.x,p.z):skGridH(s,lat))+(e>26?-.22:.02),p.z);ak.push(smooth(23.5,20,e)*end,lat,skLight(p.x,p.z)*smooth(25,16,e));if(i>i0&&j){const k=(i-i0)*SK_NC+j;idx.push(k-SK_NC-1,k-SK_NC,k-1,k-SK_NC,k,k-1);}}
  skSheet(pos,ak,idx);}
/* trodden snow round the stations. f(x,z) gives how groomed it is; laid on the same triangles as the ground so it never flickers */
function skPatch(x0,x1,z0,z1,f){const S=2.5,i0=Math.floor(x0/S),i1=Math.ceil(x1/S),j0=Math.floor(z0/S),j1=Math.ceil(z1/S),n=i1-i0+1,M=[],pos=[],ak=[],idx=[],at=new Map();
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i*S,z=j*S,p=pisteAt(x,z);M.push(p&&p.d<23&&p.s>5&&p.s<SKI.len-5?p.d<17&&p.s>12&&p.s<SKI.len-12?0:-9:f(x,z));}
  const v=(i,j)=>{const k=(j-j0)*n+i-i0;let q=at.get(k);if(q===undefined){const x=i*S,z=j*S,m=M[k];at.set(k,q=pos.length/3);pos.push(x,skiY(x,z)+(m===0?-.12:m<-5?-.05:.035),z);ak.push(m<-5?1:m,x*.8+z*.6,skLight(x,z)*(m<-5?1:Math.min(1,Math.abs(m)*1.15)));}return q;};
  for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const k=(j-j0)*n+i-i0;if(!M[k]&&!M[k+1]&&!M[k+n]&&!M[k+n+1])continue;const a=v(i,j),b=v(i+1,j),c=v(i,j+1),d=v(i+1,j+1);idx.push(a,c,b,b,c,d);}
  return skSheet(pos,ak,idx);}
const SKPARK=[[25057,-28614],[25060.5,-28627],[25069,-28640],[25084,-28645.5],[25103,-28648]];
const _skLane=(x,z)=>{let m=1e9;for(let i=1;i<SKPARK.length;i++)m=Math.min(m,segDist(x,z,SKPARK[i-1],SKPARK[i]).d-(i>3?8.5:3.6));return m;};
{const box=(d0,d1,e0,e1,w)=>(x,z)=>{const[d,e]=skL(x,z),q=Math.min(d-d0,d1-d,e-e0,e1-e)+(vnoise(x/9,z/9)-.5)*7;return smooth(0,w,q);};
 const base=box(-48,68,-42,62,9);skPatch(25030,25245,-28720,-28510,(x,z)=>{const l=_skLane(x,z);if(l<1.5)return nvEdge(x,z)<.4?0:-smooth(1.6,-.6,l);return smooth(9,14,nvEdge(x,z))*base(x,z)*smooth(1.5,4,l);});
 const top=box(SKB.L-66,SKB.L+26,-92,26,9);skPatch(26030,26235,-30000,-29820,top);}

/* ================= what stands there ================= */
const SK_WOOD=0x6b4529,SK_WOOD2=0x523420,SK_PINE=0x9a6b3e,SK_RED=0x8a2a3a,SK_STEEL=0x6d747c,SK_DARK=0x23262c,SK_ICE=SNOWC;
/* lamps are plain bright shapes whose colour follows the night; glows are soft round lights seen from anywhere */
const skLampM=new THREE.MeshBasicMaterial({color:0xffe9c0}),skWinM=new THREE.MeshBasicMaterial({color:0xffcf86});winMats.push(skWinM);
/* timber, steel and people under the floodlights: a little of that light on everything */
const skFurn=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c}),{photo:'auto',key:'skfurn',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.1,.84,.56)*uNight*.62;'});
const SKGLOW=[];              /* {x,y,z,r,c:[r,g,b]} */
const skGlowMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{n:FX.night,px:{value:600},rain:FX.rain},vertexShader:'attribute vec4 aC;uniform float px,n;varying vec3 c;varying float a;void main(){c=aC.rgb;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;float d=max(.4,-v.z);float s=px*aC.a/d;a=n*min(1.,s/2.2)*(1.-smoothstep(3500.,5200.,d))*smoothstep(1.2,5.,d);gl_PointSize=clamp(s,2.2,220.);}',
  fragmentShader:'uniform float rain;varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float g=pow(max(0.,1.-d),2.6)*(.75+.5*rain)+smoothstep(.16,.05,d)*.8;if(g*a<.004)discard;gl_FragColor=vec4(c*g*a,1.);}'});
function skGlows(list){const g=new THREE.BufferGeometry(),n=list.length,p=new Float32Array(n*3),c=new Float32Array(n*4);list.forEach((q,i)=>{p.set([q.x,q.y,q.z],i*3);c.set([...q.c,q.r],i*4);});g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aC',new THREE.BufferAttribute(c,4));const m=new THREE.Points(g,skGlowMat);m.frustumCulled=false;m.renderOrder=4;scene.add(m);return m;}
/* everything fixed goes in one group per end, so it can be switched off when you're far away */
const SKG=[new THREE.Group(),new THREE.Group()];for(const g of SKG){g.visible=false;scene.add(g);}
const skMesh=(b,mat,end)=>{const m=new THREE.Mesh(b.build?b.build():b,mat);m.castShadow=m.receiveShadow=true;SKG[end].add(m);return m;};
const skSolid=(q,x,z,hw,hd)=>{const[a,b]=q.W(x,z);addRect(a,b,hw,hd,q.yaw,q.y-3,q.y+3.2);};
const skInst=(geo,mat,list,end)=>{const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D();o.rotation.order='YXZ';list.forEach((q,i)=>{o.position.set(q.x,q.y,q.z);o.rotation.set(q.rx||0,q.rot||0,q.rz||0);o.scale.setScalar(q.sc||1);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.frustumCulled=false;m.castShadow=true;(end===undefined?scene:SKG[end]).add(m);return m;};
/* a broad snowy roof along x, ridge over the middle: half width across z, eaves height, rise */
function skRoof(g,x0,x1,hz,y,rise,T){T=T||.38;for(const s of[-1,1]){const q=(a,b,c,d,col)=>s>0?g.quad(a,b,c,d,col):g.quad(b,a,d,c,col);
    q([x0,y,s*hz],[x1,y,s*hz],[x1,y+rise,0],[x0,y+rise,0],SK_WOOD2);q([x1,y-.12,s*hz],[x0,y-.12,s*hz],[x0,y+rise-.12,0],[x1,y+rise-.12,0],0x7a5230);
    q([x0+.08,y+T*.8,s*(hz-.12)],[x1-.08,y+T*.8,s*(hz-.12)],[x1-.08,y+rise+T,0],[x0+.08,y+rise+T,0],SK_ICE);q([x0,y+.02,s*hz],[x1,y+.02,s*hz],[x1-.08,y+T*.8,s*(hz-.12)],[x0+.08,y+T*.8,s*(hz-.12)],SK_ICE);q([x0,y-.12,s*hz],[x1,y-.12,s*hz],[x1,y+.02,s*hz],[x0,y+.02,s*hz],0x7a5230);
    for(const[x,k]of[[x0,-1],[x1,1]]){const f=(a,b,c,d,col)=>s*k<0?g.quad(a,b,c,d,col):g.quad(b,a,d,c,col);f([x,y-.12,0+s*hz],[x,y-.12+rise,0],[x,y+.05+rise,0],[x,y+.05,s*hz],0x7a5230);f([x,y+.05,s*hz],[x,y+rise+.05,0],[x-k*.08,y+rise+T,0],[x-k*.08,y+T*.8,s*(hz-.12)],SK_ICE);}}}
/* planks standing on end, as a wall from (x0,z) to (x1,z) or along z; top follows a roof if given */
const skPlank=(g,x0,z0,x1,z1,y0,y1,out)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/.24));for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,A=[lerp(x0,x1,a),lerp(z0,z1,a)],B=[lerp(x0,x1,b),lerp(z0,z1,b)],t=typeof y1==='function'?[y1(...A),y1(...B)]:[y1,y1],c=[SK_WOOD,0x5f3d25,0x75502f][(i*7)%3];g.quad([A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],t[1],B[1]],[A[0],t[0],A[1]],c);if(out)g.quad([B[0],y0,B[1]],[A[0],y0,A[1]],[A[0],t[0],A[1]],[B[0],t[1],B[1]],c);}};
/* a board with a picture on it, facing the front (-z) */
function skBoard(q,x,y,z,w,h,tex,end,ry,lit){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:lit||.25}));const[a,b]=q.W(x,z);m.position.set(a,q.y+y,b);m.rotation.y=q.yaw+Math.PI+(ry||0);SKG[end].add(m);return m;}

/* ---- skis, boards and poles: also what's on your feet (ski.js) ---- */
const SKIKIT=[{n:'Redstart carvers',s:'Quick edges, and they like to turn',c:[0xc4282a,0xf4f1e6,0x2a2d34],turn:1.12,fast:1},{n:'Blue Hour cruisers',s:'Long, calm and fast in a straight line',c:[0x1f4fa8,0x8fd0ff,0xf0c23a],turn:.92,fast:1.1},{n:'Barn Door snowboard',s:'One plank, sideways. Loose, but it floats in deep snow',c:[0x23262c,0xffb347,0x5fe3ff],turn:1,fast:.96,board:true}];
/* one ski, the boot in the middle at z=0, soles on y=.045. Tip forward (-z) */
function skiGeo(k){const K=SKIKIT[k],g=new GB(),B=K.board,N=22,z0=B?-.86:-1.06,z1=B?.76:.74,A=new THREE.Color(K.c[0]),W_=new THREE.Color(K.c[1]).multiplyScalar(.74),D=new THREE.Color(K.c[2]);
  const at=u=>{const z=lerp(z0,z1,u),f=Math.max(0,(-(z)-(B?.60:.78))/(B?.26:.28)),b=Math.max(0,(z-(B?.52:.64))/(B?.24:.10)),e=Math.min(1,Math.sin(Math.PI*clamp((u<.5?u:1-u)*(B?5.5:u<.5?6:16),0,.5)));
    return{z,y:.010+(B?.12:.15)*f*f+(B?.12:.03)*b*b,w:(B?.133-.012*Math.sin(u*Math.PI):.050+.010*Math.abs(u-.45)*2)*Math.pow(Math.max(.02,e),.55)};};
  const P_=[];for(let i=0;i<=N;i++)P_.push(at(i/N));
  for(let i=0;i<N;i++){const a=P_[i],b=P_[i+1],u=(i+.5)/N,c=u<.10?W_:u<.16?D:u<.34?A:u<.38?W_:u>.90?W_:u>.84?D:A,T=.020;
    g.quad([-b.w,b.y+T,b.z],[b.w,b.y+T,b.z],[a.w,a.y+T,a.z],[-a.w,a.y+T,a.z],c);g.quad([-a.w,a.y,a.z],[a.w,a.y,a.z],[b.w,b.y,b.z],[-b.w,b.y,b.z],0x30343c);
    for(const s of[-1,1]){const q=[[s*a.w,a.y,a.z],[s*b.w,b.y,b.z],[s*b.w,b.y+T,b.z],[s*a.w,a.y+T,a.z]];s>0?g.quad(q[1],q[0],q[3],q[2],0xc9ccd2):g.quad(...q,0xc9ccd2);}
    /* a stripe down the middle of the top */
    if(!B&&u>.16&&u<.84)g.quad([-.008,b.y+T+.001,b.z],[.008,b.y+T+.001,b.z],[.008,a.y+T+.001,a.z],[-.008,a.y+T+.001,a.z],W_);
    if(B&&u>.12&&u<.88)g.quad([-.055,b.y+T+.001,b.z],[.012,b.y+T+.001,b.z],[.012,a.y+T+.001,a.z],[-.055,a.y+T+.001,a.z],i%4<2?W_:D);}
  if(B)for(const z of[-.27,.27]){g.cbox(0,.040,z,.20,.020,.22,0x16181c);for(const s of[-.09,.09])g.cbox(0,.095,z+s,.17,.10,.022,0x2e333c);}
  else{g.cbox(0,.045,-.155,.062,.034,.075,0x1b1d22);g.cbox(0,.050,.135,.062,.046,.095,0x1b1d22);g.cbox(0,.078,.165,.036,.020,.050,K.c[1]);g.cbox(0,.034,0,.052,.010,.36,0x3a3e46);}
  return g;}
/* a pole hanging down from the hand at the origin */
function poleGeo2(c){const g=new GB();g.tube([0,.07,0],[0,-.055,0],.017,.014,8,0x1a1c20,true);g.tube([0,.075,0],[0,.07,0],.013,.017,8,0x1a1c20);g.tube([0,-.055,0],[0,-1.06,0],.0085,.0065,6,c);g.tube([0,-1.06,0],[0,-1.10,0],.0045,.002,5,0x9aa0a8);g.tube([0,-.985,0],[0,-.995,0],.040,.046,10,0x16181c,true);g.tube([0,-.985,0],[0,-.975,0],.040,.01,10,0x16181c);return g;}

/* ---- skiers made small, for the slope, the chairs and standing about ---- */
const SKFOLK=[[0xc4282a,0x23262c,0xf4f1e6],[0x1f62b8,0x39404c,0xf0c23a],[0xf0a82a,0x2c3a5a,0x23262c],[0x2f8f6a,0x1c1d22,0xe8e4d8]];
/* pose: 0 skiing down, 1 standing about, 2 on the chair */
function skierGeo(v,pose){const g=new GB(),[J,T,H]=SKFOLK[v],S=new THREE.Color(.84,.62,.49),sit=pose===2,st=pose===1,ball=(p,r,c)=>g.geo(new THREE.SphereGeometry(1,10,8),C=>c.isColor?C.copy(c):C.set(c),new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion(),new THREE.Vector3(...r)));
  const hy=sit?.50:st?.90:.80,hz=sit?.10:st?.02:.13,sy=sit?1.02:st?1.38:1.24,sz=sit?.13:st?0:-.14;
  for(const s of[-1,1]){const A=sit?[s*.13,.10,-.44]:[s*.12,.16,0],K=sit?[s*.13,.50,-.36]:st?[s*.11,.52,-.05]:[s*.14,.50,-.20],P_=[s*.09,hy,hz];
    g.tube(P_,K,.092,.068,8,T);g.tube(K,[A[0],A[1]+.10,A[2]],.070,.062,8,T);ball(K,[.07,.075,.07],T);g.cbox(A[0],A[1]+.02,A[2]-.04,.10,.20,.27,0x2e333c,true);
    const Sh=[s*.18,sy-.03,sz],E=sit?[s*.25,.80,-.04]:st?[s*.27,1.12,.04]:[s*.31,1.02,-.20],W_=sit?[s*.14,.66,-.26]:st?[s*.30,.94,-.22]:[s*.27,.98,-.46];
    g.tube(Sh,E,.062,.052,7,J);g.tube(E,W_,.054,.042,7,J);ball(Sh,[.068,.068,.068],J);ball(W_,[.045,.050,.055],0x1d1f24);
    /* skis, tips lifted, and poles */
    const y=A[1]-.13;g.cbox(A[0],y,A[2]-.02,.09,.022,1.36,SKIKIT[v%2].c[0],true);g.quad([A[0]-.045,y+.011,A[2]-.70],[A[0]+.045,y+.011,A[2]-.70],[A[0]+.03,y+.10,A[2]-.94],[A[0]-.03,y+.10,A[2]-.94],SKIKIT[v%2].c[1]);g.quad([A[0]+.045,y+.0,A[2]-.70],[A[0]-.045,y+.0,A[2]-.70],[A[0]-.03,y+.09,A[2]-.94],[A[0]+.03,y+.09,A[2]-.94],0x30343c);
    const tip=sit?[s*.10,.62,.55]:st?[s*.42,.03,-.34]:[s*.44,.42,.50];g.tube([W_[0],W_[1]+.06,W_[2]],tip,.011,.008,5,0xb9bec6);}
  /* trunk */
  const n=10,row=(y,w,f,z)=>{const r=[];for(let i=0;i<=n;i++){const a=i/n*6.28319;r.push([Math.cos(a)*w,y,z+Math.sin(a)*f]);}return r;},L=[row(hy-.10,.13,.11,hz),row(hy,.165,.125,hz),row(lerp(hy,sy,.45),.155,.12,lerp(hz,sz,.40)),row(lerp(hy,sy,.85),.185,.13,lerp(hz,sz,.9)),row(sy+.03,.15,.10,sz),row(sy+.10,.06,.06,sz-.01)];
  for(let j=1;j<L.length;j++)for(let i=0;i<n;i++)g.quad(L[j-1][i+1],L[j-1][i],L[j][i],L[j][i+1],j===1?T:j===3?H:J);
  const hd=[0,sy+.235,sz-.035];ball(hd,[.088,.115,.098],S);ball([hd[0],hd[1]+.035,hd[2]+.012],[.118,.115,.130],H);g.cbox(0,hd[1]+.005,hd[2]-.088,.165,.062,.045,0x15181e,true);g.cbox(0,hd[1]+.006,hd[2]-.112,.140,.044,.004,0xffa23a,true);g.tube([0,sy+.05,sz],[0,sy+.13,sz-.01],.07,.062,8,H);
  return g.build();}
const _skf=new Map(),skierOf=(v,p)=>{const k=v*3+p;let g=_skf.get(k);if(!g)_skf.set(k,g=skierGeo(v,p));return g;};

/* ---- the pictures: piste map, best times, signs ---- */
const skBoardTex={};
function skMapTex(){return canTex(1024,640,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#7fb4dd');gr.addColorStop(.42,'#dcebf6');gr.addColorStop(1,'#f4f8fc');g.fillStyle=gr;g.fillRect(0,0,w,h);
  /* painted mountains */
  const pk=(P_,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(const[x,y]of P_)g.lineTo(x*w,y*h);g.lineTo(w,h);g.fill();};pk([[0,.36],[.12,.2],[.22,.31],[.36,.12],[.47,.27],[.6,.09],[.74,.29],[.88,.15],[1,.3]],'#b9cde2');pk([[0,.5],[.15,.34],[.3,.42],[.5,.24],[.68,.21],[.86,.33],[1,.42]],'#eaf1f8');
  const Y=SKI.pts.map(p=>p.y),y0=Math.min(...Y),y1=Math.max(...Y),X=SKI.pts.map(p=>p.x),x0=Math.min(...X),x1=Math.max(...X),T=(x,y)=>[lerp(.17,.80,(x-x0)/(x1-x0))*w,lerp(.86,.27,(y-y0)/(y1-y0))*h];
  g.lineJoin=g.lineCap='round';for(const[c,k]of[['#ffffff',26],['#c8242e',15]]){g.strokeStyle=c;g.lineWidth=k;g.beginPath();SKI.pts.forEach((p,i)=>{const[a,b]=T(p.x,p.y);i?g.lineTo(a,b):g.moveTo(a,b);});g.stroke();}
  const a=T(SKI.lift[0][0],y0),b=T(SKI.lift[1][0],y1+4);g.strokeStyle='#1c2430';g.lineWidth=5;g.setLineDash([]);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.fillStyle='#1c2430';for(let k=1;k<12;k++){const x=lerp(a[0],b[0],k/12),y=lerp(a[1],b[1],k/12);g.fillRect(x-5,y,10,12);}
  for(const p of[a,b]){g.beginPath();g.arc(p[0],p[1],13,0,7);g.fill();}
  /* trees */
  const r=mulberry(9);for(let k=0;k<90;k++){const x=r()*w,y=h*(.56+.42*r()),s=9+r()*9;if(g.isPointInPath(x,y))continue;let near=false;for(const p of SKI.pts){const[u,v]=T(p.x,p.y);if(Math.hypot(u-x,v-y)<42)near=true;}if(near)continue;g.fillStyle='#2f5a48';g.beginPath();g.moveTo(x,y-s*2);g.lineTo(x+s*.8,y);g.lineTo(x-s*.8,y);g.fill();}
  g.fillStyle=MAROON;g.fillRect(0,0,w,86);g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='left';g.font='italic 900 52px Rubik, sans-serif';g.fillText('EDELFIRN',30,46);g.textAlign='right';g.font='700 30px Rubik, sans-serif';g.fillText('1 lift   1 run   350 m down',w-28,46);
  const lab=(s,x,y,c)=>{g.font='800 27px Rubik, sans-serif';const m=g.measureText(s).width+26;g.fillStyle=c;g.beginPath();g.rect(x-m/2,y-20,m,40);g.fill();g.fillStyle='#fff';g.textAlign='center';g.fillText(s,x,y+2);};
  lab('Firnbahn chairlift',lerp(a[0],b[0],.34)+165,lerp(a[1],b[1],.34)+34,'#1c2430');{const p=SKI.pts[Math.floor(SKI.pts.length*.36)],q=T(p.x,p.y);lab('The Long Way Down  1.9 km',q[0]-120,q[1]-56,'#c8242e');}lab(Math.round(y1)+' m',b[0]+66,b[1]-30,MAROON);lab(Math.round(y0)+' m',a[0]-74,a[1]+16,MAROON);});}
const skSignTex=(t,bg,fg,w,h)=>canTex(w||512,h||128,(g,W_,H_)=>{g.fillStyle=bg;g.fillRect(0,0,W_,H_);let s=H_*.62;do{g.font='italic 900 '+s+'px Rubik, sans-serif';s-=2;}while(g.measureText(t).width>W_*.9&&s>10);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(t,W_/2,H_*.54);});

/* ---- 1. hire hut: an open counter, skis up the walls, a clerk who's in every day of the season ---- */
{const q=SKP.hut,g=new GB(),{hw,hd}=q,h=2.75,o=(x,z)=>h+1.5*(1-Math.abs(z)/(hd+.9))-.12;g.at(q.x,q.y,q.z,q.yaw);
 g.box(-hw,0,-hd,hw,.08,hd,0x8a6440);skPlank(g,hw,hd,-hw,hd,0,h+.42,true);skPlank(g,-hw,hd,-hw,-hd,0,o,true);skPlank(g,hw,-hd,hw,hd,0,o,true);
 for(const s of[-1,1]){skPlank(g,s>0?2.7:-hw,-hd,s>0?hw:-2.7,-hd,0,h+.42,true);g.cbox(s*2.7,h/2,-hd,.16,h,.18,SK_WOOD2);}
 g.box(-2.7,2.35,-hd-.03,2.7,h+.42,-hd+.05,SK_WOOD2);
 /* the counter, a till, the skis behind it */
 g.box(-2.62,0,-hd-.02,2.62,.95,-hd+.10,SK_PINE);g.box(-2.7,.95,-hd-.28,2.7,1.02,-hd+.42,0xb98a58,true);g.cbox(1.7,1.12,-hd+.12,.34,.2,.3,0x2b2f36);g.cbox(1.7,1.30,-hd+.2,.30,.18,.03,0x9fd8ff);
 g.cbox(-1.9,1.10,-hd+.05,.42,.16,.3,0x8a2a3a);for(let k=0;k<4;k++)g.cbox(-2.02+k*.09,1.21,-hd+.05,.05,.09,.2,[0xf4f1e6,0xf0c23a,0x5fe3ff,0xff8a5a][k]);
 for(let k=0;k<17;k++){const x=-4+k*.5,c=SKIKIT[k%5===4?2:k%2];g.box(x-.05,.12,hd-.16,x+.05,1.78+(k%3)*.07,hd-.12,c.c[0],true);g.box(x-.05,1.62+(k%3)*.07,hd-.165,x+.05,1.72+(k%3)*.07,hd-.115,c.c[1],true);}
 g.box(-hw+.1,1.28,hd-.2,hw-.1,1.34,hd-.02,SK_WOOD2,true);for(let k=0;k<9;k++){g.cbox(-3.8+k*.32,.14,hd-.6,.16,.24,.30,[0x2e333c,0x8a2a3a,0xd8dce2][k%3]);}
 skRoof(g,-hw-.8,hw+.8,hd+1.15,h,1.5);
 skMesh(g,skFurn,0);skSolid(q,0,hd,hw,.15);skSolid(q,-hw,0,.15,hd);skSolid(q,hw,0,.15,hd);skSolid(q,0,-hd,hw,.32);{const[x,z]=q.W(0,0);addRoof(x,z,hw+.8,hd+1.1,q.yaw);}
 skBoard(q,0,3.25,-hd-1.22,4.6,.62,skSignTex('SKI HIRE   £15 A DAY','#8a2a3a','#f0d060',1024,138),0,0,.35);
 {const w=new GB();w.at(q.x,q.y,q.z,q.yaw);w.cbox(0,h+.05,0,3.2,.05,.12,0xffffff,true);for(const s of[-1,1])w.cbox(s*3.6,2.3,-hd-.16,.16,.22,.12,0xffffff,true);skMesh(w,skLampM,0);for(const x of[-3.6,3.6]){const[a,b]=q.W(x,-hd-.3);SKGLOW.push({x:a,y:q.y+2.3,z:b,r:1.5,c:[.95,.66,.32]});}const[a,b]=q.W(0,-.4);SKGLOW.push({x:a,y:q.y+2.1,z:b,r:3.2,c:[.5,.34,.16]});}
 const G=new THREE.Group();{const[a,b]=q.W(.3,-hd+1.0);standing([look(mulberry(31),{kind:'staff',x:a,y:q.y+.08,z:b,yaw:q.yaw,pose:3,top:0x8a2a3a})],G,false);}SKG[0].add(G);}
/* a rack of skis: rails on two trestles, skis leaning either side */
function skRack(g,x,y,z,rot,n,seed){const r=mulberry(seed);g.at(x,y,z,rot);const L=n*.23;for(const s of[-1,1]){for(const k of[-1,1])g.tube([s*L/2,0,k*.36],[s*L/2,1.12,0],.035,.03,5,SK_WOOD2);}g.tube([-L/2-.12,1.12,0],[L/2+.12,1.12,0],.035,.035,6,SK_PINE);g.tube([-L/2,.35,-.27],[L/2,.35,-.27],.022,.022,5,SK_PINE);g.tube([-L/2,.35,.27],[L/2,.35,.27],.022,.022,5,SK_PINE);
  for(let k=0;k<n;k++)for(const s of[-1,1]){if(r()<.28)continue;const u=-L/2+(k+.5)*.23,c=SKIKIT[Math.floor(r()*3)].c,T=1.62+r()*.2,w=.045,a=[u,.02,s*.44],b=[u,T,s*-.17],m=(t,o)=>[lerp(a[1],b[1],t),lerp(a[2],b[2],t)+o*s];for(const[t0,t1,col]of[[0,.72,c[0]],[.72,.82,c[1]],[.82,1,c[0]]]){const A=m(t0,.012),B=m(t1,.012),C=m(t0,-.012),D=m(t1,-.012),W0=[u-w,u+w];
      const f=(p,q,o)=>o?g.quad([W0[1],p[0],p[1]],[W0[0],p[0],p[1]],[W0[0],q[0],q[1]],[W0[1],q[0],q[1]],col):g.quad([W0[0],p[0],p[1]],[W0[1],p[0],p[1]],[W0[1],q[0],q[1]],[W0[0],q[0],q[1]],col);f(A,B,s<0);f(C,D,s>0);for(const e of[0,1])e?g.quad([W0[1],A[0],A[1]],[W0[1],C[0],C[1]],[W0[1],D[0],D[1]],[W0[1],B[0],B[1]],0x3a3e46):g.quad([W0[0],C[0],C[1]],[W0[0],A[0],A[1]],[W0[0],B[0],B[1]],[W0[0],D[0],D[1]],0x3a3e46);}}
  g.m=null;}

/* ---- 2. the café: a hatch, a deck, tables in the sun ---- */
const SKCAFE='The Cowbell';
{const q=SKP.cafe,{hw,hd}=q,g=new Room(),w=new GB(),h=2.9,rise=2.2,o=(x,z)=>h+rise*(1-Math.abs(z)/(hd+1.3))-.12,A=()=>{g.at(q.x,q.y,q.z,q.yaw);g.st(0);};A();
 /* stone to the sills, timber above */
 for(const[x0,z0,x1,z1]of[[hw,hd,-hw,hd],[-hw,hd,-hw,-hd],[hw,-hd,hw,hd],[-hw,-hd,-3.1,-hd],[3.1,-hd,hw,-hd]]){skPlank(g,x0,z0,x1,z1,.9,x0===x1?o:h+.35,true);}
 for(const[a,b]of[[-hw-.06,-3.1],[3.1,hw+.06]])g.box(a,0,-hd-.09,b,.95,-hd+.05,STONE);g.box(-hw-.08,0,-hd-.05,-hw+.05,.95,hd+.08,STONE);g.box(hw-.05,0,-hd-.05,hw+.08,.95,hd+.08,STONE);g.box(-hw-.08,0,hd-.05,hw+.08,.95,hd+.08,STONE);
 /* the hatch, lit from inside: shelves of cups, an urn, a menu */
 g.box(-3.1,0,-hd-.04,3.1,1.0,-hd+.10,SK_PINE);g.box(-3.2,1.0,-hd-.34,3.2,1.07,-hd+.5,0xb98a58,true);g.box(-3.1,2.42,-hd-.04,3.1,h+.35,-hd+.06,SK_WOOD2);g.box(-3.1,.02,-hd+2.0,3.1,2.42,-hd+2.06,0xb08a5a);
 for(const y of[1.35,1.75])g.box(-2.7,y,-hd+1.74,1.0,y+.03,-hd+2.0,SK_WOOD2,true);for(let k=0;k<20;k++)g.cbox(-2.6+(k%10)*.36,1.35+.03+.05+(k>9?.4:0),-hd+1.86,.09,.10,.09,[0xf4f1e6,0x8a2a3a,0x2c4a68][k%3]);
 g.cbox(1.9,1.32,-hd+.2,.42,.5,.36,0xb9bec6);g.cbox(1.9,1.62,-hd+.2,.3,.1,.26,0x2b2f36);g.cbox(-1.6,1.14,-hd+.05,.5,.13,.34,0xe8d8b0);for(let k=0;k<4;k++)g.cbox(-1.75+k*.1,1.24,-hd+.05,.08,.09,.2,[0x7a4a2a,0xd89a4a][k%2]);
 for(const s of[-1,1]){g.cbox(s*3.1,h/2,-hd,.16,h,.2,SK_WOOD2);
   /* a window each side, with shutters */
   const x=s*5.15;w.at(q.x,q.y,q.z,q.yaw);w.box(x-.55,1.15,-hd-.03,x+.55,2.15,-hd-.02,0xffffff,true);for(const[a,b,c,d]of[[x-.62,1.08,x-.55,2.22],[x+.55,1.08,x+.62,2.22],[x-.62,2.15,x+.62,2.22],[x-.62,1.05,x+.62,1.15],[x-.03,1.15,x+.03,2.15],[x-.55,1.63,x+.55,1.68]])g.box(a,b,-hd-.08,c,d,-hd+.02,0xe8e0cc,true);for(const e of[-1,1]){const u=x+e*.86;g.box(u-.22,1.08,-hd-.06,u+.22,2.22,-hd,0x2f5a4a,true);g.quad([u+.09,1.62,-hd-.065],[u-.09,1.62,-hd-.065],[u,1.80,-hd-.065],[u,1.80,-hd-.065],0xf0d060);}}
 skRoof(g,-hw-1,hw+1,hd+1.5,h,rise,.5);g.box(3.4,h+.8,.9,4.3,h+3.0,1.8,STONE);g.box(3.3,h+3.0,.8,4.4,h+3.2,1.9,SK_ICE);
 /* the terrace: boards, a rail, four tables with benches, a fire bowl */
 const ty=.09,z0=-hd-6.3;for(let k=0;k<26;k++)g.box(-hw,0,z0+k*.24,hw,ty,z0+k*.24+.225,[0x8a6440,0x80593a,0x946c46][k%3]);
 for(const[a,b]of[[-hw,-1.7],[1.7,hw]]){for(let x=a;x<=b+.01;x+=(b-a)/4)g.cbox(x,.5,z0,.09,1.0,.09,SK_WOOD2);for(const y of[.55,.98])g.box(a-.04,y,z0-.03,b+.04,y+.06,z0+.03,SK_PINE,true);g.box(a-.05,1.04,z0-.05,b+.05,1.10,z0+.05,SK_ICE);const[cx,cz]=q.W((a+b)/2,z0);addRect(cx,cz,(b-a)/2,.1,q.yaw,q.y-2,q.y+1.4);}
 for(const s of[-1,1]){for(let k=0;k<4;k++)g.cbox(s*hw,.5,z0+k*1.6,.09,1.0,.09,SK_WOOD2);for(const y of[.55,.98])g.box(s*hw-.03,y,z0,s*hw+.03,y+.06,-hd,SK_PINE,true);const[cx,cz]=q.W(s*hw,z0+3.1);addRect(cx,cz,.1,3.1,q.yaw,q.y-2,q.y+1.4);}
 for(const[x,z,k]of[[-5,-hd-2.3,0],[-5,-hd-4.8,1],[5,-hd-2.3,2],[5,-hd-4.8,3]]){const c=Math.cos(q.yaw),s=Math.sin(q.yaw);g.at(q.x+x*c+z*s,q.y,q.z-x*s+z*c,q.yaw);g.box(-.95,.74,-.38,.95,.79,.38,SK_PINE,true);for(const e of[-.7,.7]){g.box(e-.04,ty,-.3,e+.04,.74,.3,SK_WOOD2);}
   for(const e of[-1,1]){g.box(-.95,.44,e*.72-.16,.95,.49,e*.72+.16,SK_PINE,true);for(const u of[-.75,.75])g.box(u-.04,ty,e*.72-.12,u+.04,.44,e*.72+.12,SK_WOOD2);for(const u of[-.45,.45])g.seat(u,e*.72,e>0?0:Math.PI,.475,true);}
   g.tube([.3,.79,.1],[.3,.88,.1],.04,.045,8,[0xf4f1e6,0x8a2a3a][k%2]);if(k!==1)g.tube([-.35,.79,-.12],[-.35,.88,-.12],.04,.045,8,0xf4f1e6);const[X,Z]=q.W(x,z);addRect(X,Z,.95,.36,q.yaw,q.y-2,q.y+1);
   /* a parasol, shut for the winter on two of them */
   g.tube([0,.0,0],[0,2.5,0],.025,.025,6,0xd8dce2);if(k%3===0){for(let i=0;i<8;i++){const a=i*.7854,b=a+.7854;for(const f of[0,1]){const P1=[Math.cos(a)*1.45,2.05,Math.sin(a)*1.45],P2=[Math.cos(b)*1.45,2.05,Math.sin(b)*1.45];f?g.tri(P1,P2,[0,2.52,0],i%2?0x8a2a3a:0xf0e6d0):g.tri(P2,P1,[0,2.52,0],i%2?0x8a2a3a:0xf0e6d0);}}}else g.tube([0,1.35,0],[0,2.45,0],.10,.03,7,0x8a2a3a);}
 A();skMesh(w,skWinM,0);
 const seats=g.seats;const m=skMesh((()=>{const b=new GB();b.p=g.p;b.n=g.n;b.c=g.c;b.i=g.i;b.k=g.k;return b;})(),skFurn,0);for(const s of seats){const f=[-Math.sin(s[3]),-Math.cos(s[3])];SEATS.push({open:true,x:s[0]+f[0]*.05,y:s[1]-.475,z:s[2]+f[1]*.05,yaw:s[3]});}
 skSolid(q,0,0,hw+.1,hd+.1);skSolid(q,0,-hd,3.2,.34);{const[x,z]=q.W(0,0);addRoof(x,z,hw+1,hd+1.4,q.yaw);}
 skBoard(q,0,3.55,-hd-1.56,4.4,.62,skSignTex(SKCAFE.toUpperCase(),'#3a2418','#f0d060',1024,144),0,0,.35);
 skBoard(q,-4.15,1.62,-hd-.12,.62,.9,canTex(256,370,(c,W_,H_)=>{c.fillStyle='#20302a';c.fillRect(0,0,W_,H_);c.fillStyle='#f4f1e6';c.textAlign='center';c.font='900 34px Rubik, sans-serif';c.fillText('TODAY',W_/2,48);c.font='600 26px Rubik, sans-serif';['Hot chocolate','Plum cake','Barley soup','Cheese toast','Tea by the pot'].forEach((t,i)=>c.fillText(t,W_/2,106+i*52));}),0,0,.3);
 /* inside light, a string of bulbs over the deck */
 const l=new GB();l.at(q.x,q.y,q.z,q.yaw);l.cbox(0,2.36,-hd+1,4.6,.05,.14,0xffffff,true);
 const wire=new GB();wire.at(q.x,q.y,q.z,q.yaw);for(const s of[-1,1])for(const[xa,za,xb,zb]of[[s*hw,z0,s*hw,-hd-1.2],[-hw,s>0?z0:z0+3,hw,s>0?z0:z0+3]]){let pv=null;for(let i=0;i<=12;i++){const t=i/12,p=[lerp(xa,xb,t),2.75-.45*4*t*(1-t)*.6,lerp(za,zb,t)];if(pv)wire.tube(pv,p,.008,.008,3,0x16181c);pv=p;if(i%2===1){l.tube([p[0],p[1]-.02,p[2]],[p[0],p[1]-.11,p[2]],.02,.034,6,0xffffff,true);const[a,b]=q.W(p[0],p[2]);SKGLOW.push({x:a,y:q.y+p[1]-.08,z:b,r:.85,c:[.95,.58,.24]});}}}
 for(const s of[-1,1])for(const z of[z0,z0+3])wire.tube([s*hw,0,z],[s*hw,2.8,z],.04,.035,6,SK_WOOD2);
 skMesh(l,skLampM,0);skMesh(wire,skFurn,0);{const[a,b]=q.W(0,-hd+.6);SKGLOW.push({x:a,y:q.y+1.9,z:b,r:4.2,c:[.55,.36,.16]});}
 const G=new THREE.Group(),r=mulberry(77);{const[a,b]=q.W(-.6,-hd+1.05);standing([look(r,{kind:'staff',x:a,y:q.y+.02,z:b,yaw:q.yaw,pose:3})],G,false);}SKG[0].add(G);}

/* ---- 3. odds and ends round the bottom ---- */
{const g=new GB(),put=(d,e)=>{const[x,z]=skW(d,e);return[x,skiY(x,z),z];};
 for(const[d,e,t,n,s]of[[-21.5,29.5,.0,9,3],[12,37,.25,8,4],[33.5,34.5,-.15,8,5],[-20,8.5,.1,7,6]]){const p=put(d,e);skRack(g,p[0],p[1],p[2],SKB.yaw+t,n,s);const n2=n*.115+.2;addRect(p[0],p[2],n2,.45,SKB.yaw+t,p[1]-2,p[1]+1.6);}
 /* flags */
 const FL=['norvale',[0x2f66b8,0xf4f1e6,0x2f66b8],[0xc4282a,0xf4f1e6,0xc4282a],[0x2f7d3a,0xf0d060,0x2f7d3a]];SKB.flags=[];
 for(let k=0;k<6;k++){const p=put(-15.5+k*.0,-14-k*4.2);g.m=null;g.tube([p[0],p[1]-.4,p[2]],[p[0],p[1]+7.6,p[2]],.055,.035,8,0xd8dce2);g.geo(new THREE.SphereGeometry(.08,8,6),0xf0d060,new THREE.Matrix4().setPosition(p[0],p[1]+7.65,p[2]));SKB.flags.push({x:p[0],y:p[1]+6.2,z:p[2],c:FL[k%4]});addCirc(p[0],p[2],.12);}
 /* snowman */
 {const p=put(7,25);g.at(p[0],p[1],p[2],SKB.yaw+2.4);const sn=(y,r)=>g.geo(new THREE.SphereGeometry(r,16,12),(C,x,Y)=>C.setRGB(.70,.75,.83).multiplyScalar(.92+.1*Y/r),new THREE.Matrix4().setPosition(0,y,0));
  const m=g.m;g.m=null;const S=(y,r,dx,dz,c,sx)=>{const co=m.co,si=m.si;g.geo(new THREE.SphereGeometry(r,14,10),c||((C,x,Y,z)=>C.setRGB(.72,.77,.85)),new THREE.Matrix4().makeScale(1,sx||1,1).setPosition(m.x+dx*co+dz*si,m.y+y,m.z-dx*si+dz*co));};S(.48,.62,0,0);S(1.28,.44,0,0);S(1.84,.32,0,0);for(const s of[-1,1])S(1.96,.035,s*.11,-.285,0x15171b);for(let k=-2;k<=2;k++)S(1.76+Math.abs(k)*.022,.022,k*.055,-.29+Math.abs(k)*.012,0x15171b);for(const y of[1.12,1.30,1.48])S(y,.035,0,-.435+Math.abs(y-1.3)*.18,0x15171b);
  g.m=m;g.tube([0,1.88,-.29],[0,1.86,-.62],.042,.006,7,0xe8762a);/* the hat's jammed well down on his head, and the scarf goes round his neck and follows his chest down */
  g.tube([0,2.045,0],[0,2.075,0],.31,.31,16,0x23262c,true);g.tube([0,2.04,0],[0,2.40,0],.205,.195,16,0x23262c,true);g.tube([0,2.075,0],[0,2.135,0],.211,.209,16,0x8a2a3a);
  g.tube([0,1.555,0],[0,1.615,0],.262,.285,16,0x8a2a3a,true);g.tube([0,1.615,0],[0,1.68,0],.285,.262,16,0x9a3444,true);
  {const R=.45,A=[1.60,1.50,1.38,1.26,1.14,1.04],pz=y=>-Math.max(.268,Math.sqrt(Math.max(0,R*R-(y-1.28)**2-.03)))-.012,px=i=>.13+i*.006;for(let i=1;i<A.length;i++){const y0=A[i-1],y1=A[i],a=px(i-1),b=px(i),w=.062,z0=pz(y0),z1=pz(y1),t=.03,C=i%2?0x8a2a3a:0x9a3444;g.quad([b+w,y1,z1-t],[b-w,y1,z1-t],[a-w,y0,z0-t],[a+w,y0,z0-t],C);g.quad([b-w,y1,z1-t],[b-w,y1,z1+.05],[a-w,y0,z0+.05],[a-w,y0,z0-t],C);g.quad([b+w,y1,z1+.05],[b+w,y1,z1-t],[a+w,y0,z0-t],[a+w,y0,z0+.05],C);if(i===A.length-1)g.quad([b-w,y1,z1-t],[b+w,y1,z1-t],[b+w,y1,z1+.05],[b-w,y1,z1+.05],C);}}
  for(const s of[-1,1]){g.tube([s*.38,1.40,0],[s*.95,1.72,-.1],.022,.012,5,0x4a3222);g.tube([s*.78,1.625,-.07],[s*.92,1.56,-.16],.012,.006,4,0x4a3222);g.tube([s*.80,1.63,-.07],[s*.82,1.84,-.10],.012,.006,4,0x4a3222);}g.m=null;addCirc(p[0],p[2],.55);}
 /* the piste map, on two posts under a little roof */
 {const[x,z]=skW(-19,2.5),y=skiY(x,z),yaw=SKB.yaw+Math.PI-.15;g.at(x,y,z,yaw);for(const s of[-1,1])g.cbox(s*1.95,1.35,0,.14,2.9,.14,SK_WOOD2);g.box(-1.95,.98,-.0,1.95,3.0,.10,SK_WOOD2,true);for(const s of[-1,1]){const f=(a,b,c,d,col)=>s>0?g.quad(a,b,c,d,col):g.quad(b,a,d,c,col);f([-2.3,2.85,s*.55],[2.3,2.85,s*.55],[2.3,3.2,0],[-2.3,3.2,0],SK_WOOD2);f([-2.3,2.97,s*.55],[2.3,2.97,s*.55],[2.3,3.4,0],[-2.3,3.4,0],SK_ICE);}
  const q={x,z,y,yaw,W:(a,b)=>[x+a*Math.cos(yaw)+b*Math.sin(yaw),z-a*Math.sin(yaw)+b*Math.cos(yaw)]};skBoard(q,0,2.0,-.02,3.1,1.94,skMapTex(),0,0,.22);addRect(x,z,2,.15,yaw,y-2,y+3);const l=new GB();l.at(x,y,z,yaw);l.cbox(0,2.80,-.35,1.6,.05,.07,0xffffff,true);skMesh(l,skLampM,0);const[a,b]=q.W(0,-.4);SKGLOW.push({x:a,y:y+2.75,z:b,r:1.6,c:[.7,.52,.3]});}
 g.m=null;skMesh(g,skFurn,0);
 /* people: standing about by the racks, the map and the queue */
 const G=new THREE.Group(),r=mulberry(5),pl=(d,e,t,o)=>{const p=put(d,e);return look(r,{x:p[0],y:p[1]+.02,z:p[2],yaw:SKB.yaw+t,...o});};
 standing([pl(-16.6,2.2,2.6,{pose:4}),pl(-16.2,3.6,-2.5,{pose:0}),pl(11,29.5,-1.2,{pose:0}),pl(12.4,28.8,1.9,{pose:1}),pl(-10,-20,.4,{pose:0}),pl(4,27.6,.9,{pose:2}),pl(-3,14,.2,{pose:0})],G,false);SKG[0].add(G);
 const S=[[[-8,11,.3],[28,29.6,1.3]],[[-9.4,12.6,-.5],[17,29,1.8]],[[-6,-14,1.2],[30,31.4,.7]],[[-12,14.5,2.2]]];S.forEach((l,v)=>skInst(skierOf(v,1),skFurn,l.map(([d,e,t])=>{const p=put(d,e);return{x:p[0],y:p[1]+.01,z:p[2],rot:SKB.yaw+t};}),0));
 /* parked cars, made the first time you're near (skiTick) */
 SKB.cars=[[25088,-28652.5,2.95],[25093.4,-28653.2,2.98],[25099,-28653.6,3.02],[25091,-28639.6,-.06],[25101.6,-28641.4,-.1]].map(([x,z,yaw])=>({x,z,yaw}));for(const c of SKB.cars)addRect(c.x,c.z,.95,2.2,c.yaw);
 nvSign(25064.5,-28621,-.15,nvBoard([['P  Lift and piste','',.62]],2.3,.62),2.3,.62,1.7);}
/* flags that move */
const skFlagM=[];
{const gg=new Map();for(const f of SKB.flags){const p=new GB(),n=10;if(typeof f.c==='string')flagCloth(p,f.c,(u,v)=>[u*1.9,.6-v*1.2,0]);else for(let i=0;i<n;i++)for(let k=0;k<3;k++){const a=i/n*1.9,b=(i+1)/n*1.9,y1=.6-k*.4,y0=y1-.4;p.quad([a,y0,0],[b,y0,0],[b,y1,0],[a,y1,0],f.c[k]);}
   const m=new THREE.Mesh(p.build(),skFlagMat());m.position.set(f.x,f.y+.7,f.z);m.rotation.y=.9;SKG[0].add(m);skFlagM.push(m);}}
function skFlagMat(){return skFlagMat.m||(skFlagMat.m=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,side:THREE.DoubleSide}),{key:'skflag',vertMain:'{float u=position.x;transformed.z+=u*.13*sin(u*4.2-uTime*5.5+modelMatrix[3][0]);transformed.y+=u*.05*sin(u*2.6-uTime*4.);transformed.x-=u*u*.03;}'}));}

/* ---- 4. fences, piste posts, the finish, the start hut ---- */
/* orange netting between posts, along a line of points; solid, so it stops you (rather than the drop) */
function skNet(P_,end){const g=new GB();for(let i=0;i<P_.length;i++){const a=P_[i],y=skiY(a[0],a[1]);g.tube([a[0],y-.3,a[1]],[a[0],y+1.55,a[1]],.028,.024,5,0x23262c);if(!i)continue;const b=P_[i-1],yb=skiY(b[0],b[1]);
    for(let k=0;k<=6;k++){const h=.2+k*.2;g.tube([b[0],yb+h,b[1]],[a[0],y+h,a[1]],k%6?.008:.018,k%6?.008:.018,3,0xf0641e);}const n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/.3);for(let k=1;k<n;k++){const t=k/n,x=lerp(b[0],a[0],t),z=lerp(b[1],a[1],t),h=lerp(yb,y,t);g.tube([x,h+.2,z],[x,h+1.4,z],.007,.007,3,0xf0641e);}
    addRect((a[0]+b[0])/2,(a[1]+b[1])/2,.12,Math.hypot(a[0]-b[0],a[1]-b[1])/2,Math.atan2(a[0]-b[0],a[1]-b[1]),Math.min(y,yb)-3,Math.max(y,yb)+1.3);}
  const m=new THREE.Mesh(g.build(),skFurn);nvBig(m);}
const SKNETS=[];
{/* round the outside of the sharper bends */
 const K=[];for(let s=0;s<SKI.len;s+=8){const a=pistePt(Math.max(0,s-22),0),b=pistePt(Math.min(SKI.len,s+22),0);let t=Math.atan2(b.tx,-b.tz)-Math.atan2(a.tx,-a.tz);t=Math.atan2(Math.sin(t),Math.cos(t));K.push(t/44);}
 for(let i=0;i<K.length;i++){if(Math.abs(K[i])<.0078)continue;const m=Math.sign(K[i]);let j=i;while(j<K.length-1&&K[j+1]*m>.0078)j++;const s0=Math.max(30,i*8-10),s1=Math.min(SK_FIN-40,j*8+22);if(s1-s0>24){const L=[];for(let s=s0;s<=s1;s+=4){const p=pistePt(s,-m*23.4);L.push([p.x,p.z]);}SKNETS.push([s0,s1,-m]);skNet(L);}i=j;}
 /* and between the end of the run and the village */
 for(const[d0,d1,e]of[[34,-1,-33],[-7,-30,-33]]){const L=[];for(let d=d0;d>=d1;d-=3.5)L.push(skW(d,e));skNet(L);}
 /* posts down both edges, blue on the left and orange on the right going down, each with a little light on it */
 const A=[],B=[];for(let s=12;s<SKI.len-25;s+=22)for(const m of[-1,1]){if(SKNETS.some(n=>n[2]===m&&s>n[0]-3&&s<n[1]+3))continue;const p=pistePt(s,m*21.8),y=skiY(p.x,p.z);(m>0?B:A).push({x:p.x,y,z:p.z,rot:s});SKGLOW.push({x:p.x,y:y+1.5,z:p.z,r:.75,c:m>0?[1,.42,.12]:[.25,.55,1]});}
 [[A,0x2f66d8],[B,0xf0641e]].forEach(([l,c])=>{const g=new GB();g.tube([0,-.3,0],[0,1.1,0],.022,.022,6,0xf0ece2);g.tube([0,1.1,0],[0,1.5,0],.034,.034,8,c,true);skInst(g.build(),skFurn,l);});
 /* the masts */
 const g=new GB(),l=new GB();g.tube([0,-1,0],[0,11,0],.15,.09,8,0x5d646c);g.tube([0,10.6,0],[0,11.2,-1.5],.05,.05,6,0x5d646c);g.box(-.95,11.12,-1.62,.95,11.22,-1.44,0x5d646c,true);for(const x of[-.62,.62]){g.box(x-.30,10.98,-1.80,x+.30,11.42,-1.50,0x2b2f36,true);l.quad([x+.26,11.02,-1.83],[x-.26,11.02,-1.83],[x-.26,11.36,-1.80],[x+.26,11.36,-1.80],0xffffff);l.box(x-.26,10.965,-1.80,x+.26,10.975,-1.52,0xffffff,true);}
 skInst(g.build(),skFurn,SKMASTS);skInst(l.build(),skLampM,SKMASTS);for(const m of SKMASTS)SKGLOW.push({x:m.x-Math.sin(m.rot)*1.8,y:m.y+11.1,z:m.z-Math.cos(m.rot)*1.8,r:5.2,c:[.95,.80,.55]});
 /* the finish: a banner across, 30 m wide */
 {const p=pistePt(SK_FIN,0),q=new GB(),yaw=Math.atan2(-p.tx,-p.tz);const T=skSignTex('FINISH','#c8242e','#ffffff',1024,96);for(const m of[-1,1]){const a=pistePt(SK_FIN,m*15),y=skiY(a.x,a.z);q.tube([a.x,y-.5,a.z],[a.x,y+5.4,a.z],.09,.07,8,0xd8dce2);addCirc(a.x,a.z,.3);q.tube([a.x,y,a.z],[a.x,y+1.6,a.z],.24,.24,10,0x2f66d8,true);}
  const a=pistePt(SK_FIN,-15),b=pistePt(SK_FIN,15),ya=skiY(a.x,a.z)+5.2,yb=skiY(b.x,b.z)+5.2;q.tube([a.x,ya,a.z],[b.x,yb,b.z],.05,.05,6,0xd8dce2);skMesh(q,skFurn,0);for(const f of[0,Math.PI]){const m=new THREE.Mesh(new THREE.PlaneGeometry(14,1.3),new THREE.MeshLambertMaterial({map:T,emissive:0xffffff,emissiveMap:T,emissiveIntensity:.35}));m.position.set(p.x,(ya+yb)/2-.75,p.z);m.rotation.y=yaw+f;SKG[0].add(m);}
  /* a line sprayed across the snow */
  const pos=[],ak=[],idx=[];for(let j=0;j<=12;j++){const l=-15+j*2.5;for(const o of[-.35,.35]){const c=pistePt(SK_FIN+o,l);pos.push(c.x,skiY(c.x,c.z)+.05,c.z);}if(j)idx.push(j*2-2,j*2-1,j*2,j*2-1,j*2+1,j*2);}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setIndex(idx);G.computeVertexNormals();const m=new THREE.Mesh(G,new THREE.MeshLambertMaterial({color:0xb01822,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-14}));SKG[0].add(m);}
 /* the start hut: a little timber box with a starter's bench, a clock, and the best times on its wall */
 {const q=SKP.start,{hw,hd}=q,h=2.5,g=new GB(),o=(x,z)=>h+1*(1-Math.abs(z)/(hd+.7))-.1;g.at(q.x,q.y,q.z,q.yaw);g.box(-hw,0,-hd,hw,.08,hd,0x8a6440);skPlank(g,hw,hd,-hw,hd,0,h+.35,true);skPlank(g,-hw,hd,-hw,-hd,0,o,true);skPlank(g,hw,-hd,hw,hd,0,o,true);skPlank(g,-hw,-hd,-1.1,-hd,0,h+.35,true);skPlank(g,1.1,-hd,hw,-hd,0,h+.35,true);g.box(-1.1,2.1,-hd-.03,1.1,h+.35,-hd+.05,SK_WOOD2);g.box(-1.1,0,-hd-.02,1.1,.95,-hd+.1,SK_PINE);g.box(-1.2,.95,-hd-.22,1.2,1.01,-hd+.3,0xb98a58,true);skRoof(g,-hw-.6,hw+.6,hd+.9,h,1);skMesh(g,skFurn,1);skSolid(q,0,0,hw,hd);
  skBoard(q,0,2.86,-hd-.96,2.9,.44,skSignTex('START','#c8242e','#ffffff',512,78),1,0,.35);SKB.bestT=canTex(512,360,skBestDraw);skBoard(q,-1.75,1.62,-hd-.06,1.25,.88,SKB.bestT,1,0,.35);skBoard(q,1.75,1.62,-hd-.06,1.25,.88,SKB.bestT,1,0,.35);
  const l=new GB();l.at(q.x,q.y,q.z,q.yaw);l.cbox(0,2.2,0,1.4,.05,.1,0xffffff,true);skMesh(l,skLampM,1);{const[a,b]=q.W(0,-hd-.3);SKGLOW.push({x:a,y:q.y+2,z:b,r:2.6,c:[.7,.46,.22]});}
  const G=new THREE.Group();{const[a,b]=q.W(.1,-hd+.75);standing([look(mulberry(12),{kind:'staff',x:a,y:q.y+.08,z:b,yaw:q.yaw,pose:3,top:0xc4282a})],G,false);}SKG[1].add(G);
  /* two gates out of the start, for racing side by side */
  const w=new GB();for(const lat of[-6,-1.5,1.5,6]){const p=pistePt(SK_START,lat),y=skiY(p.x,p.z);w.tube([p.x,y-.3,p.z],[p.x,y+1.15,p.z],.045,.045,7,0xc4282a,true);}skMesh(w,skFurn,1);}
 /* the viewpoint: a bench, a rail, a board that names the hills, and a telescope */
 {const q=SKP.view,g=new GB();g.at(q.x,q.y,q.z,q.yaw);for(let k=0;k<16;k++)g.box(-3.4,-.9,-2.3+k*.29,3.4,.075,-2.3+k*.29+.27,[0x8a6440,0x80593a,0x946c46][k%3]);for(let x=-3.4;x<=3.41;x+=1.7)g.cbox(x,.5,-2.3,.09,1.05,.09,SK_WOOD2);for(const y of[.5,1.0])g.box(-3.4,y,-2.33,3.4,y+.06,-2.27,SK_PINE,true);g.box(-3.45,1.06,-2.36,3.45,1.12,-2.24,SK_ICE);
  g.tube([2.3,0,-1.7],[2.3,1.15,-1.7],.05,.04,8,0x2f5a4a);g.tube([2.3,1.28,-1.45],[2.3,1.22,-2.05],.055,.075,10,0x2f5a4a,true);g.box(-1.5,.62,-2.28,1.5,.66,-1.85,SK_WOOD2,true);skMesh(g,skFurn,1);
  const T=canTex(1024,200,(c,W_,H_)=>{c.fillStyle='#23303a';c.fillRect(0,0,W_,H_);c.fillStyle='#cfe0ee';c.beginPath();c.moveTo(0,150);[[80,90],[170,120],[280,44],[380,104],[500,70],[620,112],[740,38],[850,100],[950,66],[1024,110]].forEach(p=>c.lineTo(...p));c.lineTo(1024,150);c.fill();c.fillStyle='#f4f1e6';c.textAlign='center';c.font='700 24px Rubik, sans-serif';for(const[t,x]of[['Old Grubena',170],['The Anvil',400],['Edelfirn',560],['Klarsee',740],['Aldmoor, on a clear day',900]])c.fillText(t,x,182);});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2.9,.56),new THREE.MeshLambertMaterial({map:T,emissive:0xffffff,emissiveMap:T,emissiveIntensity:.2}));const[a,b]=q.W(0,-2.06);m.position.set(a,q.y+.80,b);m.rotation.set(-.62,q.yaw,0,'YXZ');SKG[1].add(m);
  const[x,z]=q.W(0,.5);bucket(BENCHES,x,z,{x,z,y:q.y+.02,rot:q.yaw+Math.PI});{const[u,v]=q.W(0,-2.3);addRect(u,v,3.4,.12,q.yaw,q.y-2,q.y+2);}{const[u,v]=q.W(0,.62);addRect(u,v,.9,.12,q.yaw,q.y-2,q.y+2);}{const[u,v]=q.W(2.3,-1.7);addCirc(u,v,.12);}}}
/* the best times, on the start hut's wall: yours, then whoever you've skied with (filled in by ski.js) */
function skBestDraw(g,w,h){g.fillStyle='#16202c';g.fillRect(0,0,w,h);g.fillStyle='#c8242e';g.fillRect(0,0,w,58);g.fillStyle='#fff';g.textAlign='center';g.font='italic 900 36px Rubik, sans-serif';g.fillText('BEST TIMES',w/2,42);const L=typeof skiBoardRows==='function'?skiBoardRows():[];
  g.font='700 21px Rubik, sans-serif';g.textAlign='right';g.fillStyle='#8fb8d8';g.fillText('SLALOM',w-190,92);g.fillText('HEAD TO HEAD',w-22,92);if(!L.length){g.textAlign='center';g.fillStyle='#f4f1e6';g.font='600 25px Rubik, sans-serif';g.fillText('Nobody yet. Could be you',w/2,190);return;}
  L.slice(0,6).forEach((r,i)=>{const y=132+i*40;g.fillStyle=r.me?'#ffd84a':'#f4f1e6';g.font='700 27px Rubik, sans-serif';g.textAlign='left';g.fillText(r.name,22,y);g.textAlign='right';g.fillText(r.a||'-',w-190,y);g.fillText(r.b||'-',w-22,y);});}

/* ---- 5. signs from the road ---- */
{const near=(x,z)=>{let b=null,bd=1e12;for(const r of NVROADS)r.pts.forEach((p,i)=>{const d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=[r,i];}});return b;};
 const pl=PLACES.find(p=>p.name==='Edelfirn'),n2=NVROADS.filter(r=>r.name==='N2'&&r.pts.some(p=>Math.hypot(p.x-pl.x,p.z-pl.z)<60)),st=NVROADS.filter(r=>r.cls==='street'&&Math.hypot(r.pts[r.n-1].x-25057,r.pts[r.n-1].z+28612)<12)[0];
 const B=nvBoard([['Ski lift','',.62]],1.9,.6);if(st){nvSignAt(st,2,1,B,1.9,.6,1.9);nvSignAt(st,Math.floor(st.n*.55),1,B,1.9,.6,1.9);
   for(const r of n2)for(const e of[0,1]){const p=r.pts[e?r.n-1:0];if(Math.hypot(p.x-st.pts[0].x,p.z-st.pts[0].z)<30){const i=e?r.n-9:8;if(i>2&&i<r.n-3)nvSignAt(r,i,e?1:-1,nvBoard([['Ski lift and piste','',.55],['Turn off here','',.45]],2.7,1.15),2.7,1.15,1.5);}}}}

const SKGLOWM=skGlows(SKGLOW);
/* called every frame by skiTick: what's worth drawing, and how bright the lamps are */
let _skcar=false;
function resortTick(dt,cx,cz){const n=FX.night.value,a=Math.hypot(cx-SKB.x,cz-SKB.z),[tx,tz]=skW(SKB.L,0),b=Math.hypot(cx-tx,cz-tz);SKG[0].visible=a<1900;SKG[1].visible=b<1500;skLampM.color.setRGB(1,.90,.70).multiplyScalar(.62+.6*n);
  SKGLOWM.visible=n>.04&&Math.min(a,b)<5200;skGlowMat.uniforms.px.value=renderer.domElement.height*.5;
  if(!_skcar&&a<700){_skcar=true;const s=seed;for(const c of SKB.cars){const v={mesh:new THREE.Group(),nv:true};makeOwnCar(v,['hatch','estate','van','hatch','estate'][SKB.cars.indexOf(c)]in CAR_TYPES?['hatch','estate','van','hatch','estate'][SKB.cars.indexOf(c)]:Object.keys(CAR_TYPES)[SKB.cars.indexOf(c)%4]);v.pool.visible=false;const y=skiY(c.x,c.z);v.mesh.position.set(c.x,y+.02,c.z);v.mesh.rotation.y=c.yaw;SKG[0].add(v.mesh);
      const g=new GB();g.box(-.62,1.50,-.2,.62,1.58,1.2,SK_ICE);v.mesh.add(new THREE.Mesh(g.build(),skFurn));}seed=s;}}
