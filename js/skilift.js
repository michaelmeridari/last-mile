/* ---------- the Firnbahn: a two-seat chairlift from the village to the top ----------
   The whole lift is worked out from the shared clock TT(), so everybody sees the same chair in the same place. The cable's a
   loop: up on the right, round the top wheel, down on the left. Chairs let go of the cable at each end and creep round
   while people get on, then clip back on and speed away.
   LFT.at(q,out)  where a chair is, q metres round the loop from the foot of the way up
   LFT.pos(k)     how far round chair k is now */
const LFT={G:2.7,VL:10.2,VS:1.5,HANG:2.9,chairs:[],N:0,T:0,ride:null};
LFT.C=SKB.L*2+Math.PI*2*LFT.G;
/* ---- the cable: up from the wheel, over the towers, with a little sag between them ---- */
{const L=SKB.L,G=(d,e)=>{const[x,z]=skW(d,e||0);return skiY(x,z);},hi=d=>Math.max(G(d,0),G(d,LFT.G),G(d,-LFT.G)),y0=SKB.y0+.5+LFT.HANG,y1=SKB.y1+.5+LFT.HANG;
 const clear=d=>{const[x,z]=skW(d,0),p=pisteAt(x,z);return!p||p.d>23.5;};
 const gr=[];for(let d=0;d<=Math.ceil(L);d++)gr.push(hi(d));
 const T=[{d:25,h:7.6}];let d=25;
 while(d<L-25){let best=0,bs=-1e9;for(let q=d+58;q<=d+330;q++){if(q>L-25){if(!best){best=L-25;}break;}if(!clear(q)||q>L-62&&q<L-25)continue;if(q>d+104&&best)break;
     /* the best spot for a tower is where the ground stands up from what's either side of it */
     const s=gr[q]-(gr[Math.max(0,q-32)]+gr[Math.min(gr.length-1,q+32)])/2-Math.abs(q-d-84)*.05;if(s>bs){bs=s;best=q;}}
   if(!best||best>L-25)best=L-25;d=best;T.push({d,h:d>=L-25?7.6:11.2});}
 for(const t of T)t.y=gr[Math.round(t.d)]+t.h;
 const span=(a,b,q)=>{const t=(q-a.d)/(b.d-a.d);return a.y+(b.y-a.y)*t-(b.d-a.d)*(b.d-a.d)*1.05e-4*4*t*(1-t);};
 /* lift any two towers whose cable hangs too close to the ground */
 for(let n=0;n<40;n++){let bad=false;for(let i=1;i<T.length;i++){const a=T[i-1],b=T[i];let w=0;for(let q=Math.ceil(a.d);q<b.d;q+=2){const near=Math.min(q,L-q),need=near<60?5.9:7.8,m=need-(span(a,b,q)-gr[Math.round(q)]);if(m>w)w=m;}if(w>.03){bad=true;a.y+=w*.6;b.y+=w*.6;}}if(!bad)break;}
 LFT.towers=T;const K=[{d:9.5,y:y0},...T,{d:L-9.5,y:y1}],n=Math.ceil(L)+1,Y=[];for(let q=0;q<n;q++){if(q<=9.5)Y.push(y0);else if(q>=L-9.5)Y.push(y1);else{let i=1;while(K[i].d<q)i++;Y.push(span(K[i-1],K[i],q));}}
 for(let k=0;k<10;k++){const Z=Y.slice();for(let i=1;i<n-1;i++)Z[i]=(Y[i-1]+Y[i]*2+Y[i+1])/4;for(let i=0;i<n;i++)Y[i]=i<8||i>L-8?Y[i]:Z[i];}
 LFT.Y=new Float32Array(Y);LFT.y0=y0;LFT.y1=y1;}
LFT.y=d=>{if(d<=0)return LFT.y0;if(d>=SKB.L)return LFT.y1;const i=Math.min(LFT.Y.length-2,Math.floor(d));return lerp(LFT.Y[i],LFT.Y[i+1],d-i);};
LFT.at=(q,o)=>{const L=SKB.L,G=LFT.G,A=Math.PI*G;q=((q%LFT.C)+LFT.C)%LFT.C;let d,e,yaw;if(q<L){d=q;e=G;yaw=0;}else if(q<L+A){const a=(q-L)/G;d=L+Math.sin(a)*G;e=Math.cos(a)*G;yaw=a;}else if(q<L*2+A){d=L*2+A-q;e=-G;yaw=Math.PI;}else{const a=(q-L*2-A)/G;d=-Math.sin(a)*G;e=-Math.cos(a)*G;yaw=Math.PI+a;}
  o=o||{};const[x,z]=skW(d,e);o.d=d;o.e=e;o.x=x;o.z=z;o.y=LFT.y(d);o.yaw=SKB.yaw+yaw;o.up=q<L;o.q=q;return o;};
/* ---- how a chair's speed changes round the loop, turned into "how far round after t seconds" ---- */
{const C=LFT.C,L=SKB.L,A=Math.PI*LFT.G,v=q=>{q=((q%C)+C)%C;const a=q<L?Math.min(q,L-q):q<L+A?0:q<L*2+A?Math.min(q-L-A,L*2+A-q):0;return lerp(LFT.VS,LFT.VL,smooth(9,36,a));};
 const ts=[0];let t=0;for(let q=0;q<Math.ceil(C);q++){t+=1/v(q+.5);ts.push(t);}LFT.T=t;const n=4096,Q=LFT.Q=new Float32Array(n+1);let i=0;for(let k=0;k<=n;k++){const u=k/n*t;while(i<ts.length-2&&ts[i+1]<u)i++;Q[k]=Math.min(C,i+(u-ts[i])/(ts[i+1]-ts[i]));}Q[n]=C;
 LFT.up=ts[Math.floor(L)];LFT.N=Math.floor(t/3.1);}
LFT.Qof=t=>{const u=((t/LFT.T)%1+1)%1*4096,i=Math.floor(u);return lerp(LFT.Q[i],LFT.Q[i+1]??LFT.C,u-i);};
LFT.pos=k=>LFT.Qof(TT()+k*LFT.T/LFT.N);
/* seconds until chair k has gone q metres round the loop */
LFT.tq=q=>{let a=0,b=4096;while(b-a>1){const m=(a+b)>>1;LFT.Q[m]<=q?a=m:b=m;}return(a+(q-LFT.Q[a])/((LFT.Q[b]-LFT.Q[a])||1))/4096*LFT.T;};
LFT.eta=(k,q)=>{const n=((TT()+k*LFT.T/LFT.N)%LFT.T+LFT.T)%LFT.T;let w=LFT.tq(q)-n;if(w<0)w+=LFT.T;return w;};
/* some chairs have skiers on already, on the way up, while the lift's busy */
LFT.taken=k=>k%5===3;

/* ---- the chair: a stem from the cable, a slatted bench for two, a bar across your lap, a lantern ---- */
{const g=new GB(),l=new GB(),S=-LFT.HANG,R=SK_RED;g.cbox(0,.0,0,.10,.13,.34,SK_DARK,true);g.tube([0,0,0],[0,-.5,.04],.030,.030,8,SK_STEEL);g.tube([0,-.5,.04],[0,-1.75,.40],.030,.028,8,SK_STEEL);
 g.tube([-.70,-1.75,.40],[.70,-1.75,.40],.028,.028,8,SK_STEEL,true);
 for(const s of[-1,1]){g.tube([s*.70,-1.75,.40],[s*.70,S-.06,.27],.026,.026,8,SK_STEEL);g.tube([s*.70,S-.06,.27],[s*.70,S-.08,-.24],.026,.026,8,SK_STEEL,true);g.tube([s*.70,S+.28,.30],[s*.70,S+.28,-.16],.022,.022,7,SK_DARK,true);g.tube([s*.70,S+.28,-.16],[s*.70,S-.07,-.20],.018,.018,6,SK_STEEL);
   g.tube([s*.66,S+.30,.10],[s*.60,S+.24,-.40],.016,.016,6,SK_STEEL);}
 g.tube([-.60,S+.24,-.40],[.60,S+.24,-.40],.020,.020,7,0x2b2f36);
 for(let k=0;k<6;k++)g.box(-.66,S-.045,-.22+k*.082,.66,S-.012,-.22+k*.082+.070,k%5?SK_PINE:R,true);
 for(let k=0;k<4;k++){const y=S+.12+k*.125,z=.235+k*.030;g.box(-.66,y,z,.66,y+.10,z+.03,k%3?SK_PINE:R,true);}
 for(const s of[-1,1])g.cbox(s*.02+s*.3,S-.05,0,.05,.05,.5,SK_STEEL,true);
 g.tube([0,-1.42,.30],[0,-1.50,.30],.07,.085,8,SK_DARK,true);l.tube([0,-1.50,.30],[0,-1.66,.31],.055,.055,8,0xffffff,true);
 LFT.im=new THREE.InstancedMesh(g.build(),furnMat,LFT.N);LFT.lm=new THREE.InstancedMesh(l.build(),skLampM,LFT.N);LFT.lm.instanceMatrix=LFT.im.instanceMatrix;
 const pairs=[];for(let v=0;v<4;v++){const a=skierOf(v,2),b=skierOf((v+1)%4,2),p=new GB(),put=(G,dx)=>{const m=new THREE.Matrix4().setPosition(dx,S-.475,0),P_=G.attributes.position,N=G.attributes.normal,C=G.attributes.color,k=p.k;for(let i=0;i<P_.count;i++)p.v(P_.getX(i)+dx,P_.getY(i)+S-.475,P_.getZ(i),N.getX(i),N.getY(i),N.getZ(i),{r:C.getX(i),g:C.getY(i),b:C.getZ(i)});for(let i=0;i<G.index.count;i++)p.i.push(k+G.index.getX(i));};put(a,v===2?0:-.32);if(v!==2)put(b,.32);const m=new THREE.InstancedMesh(p.build(),furnMat,Math.ceil(LFT.N/20)+1);m.count=0;pairs.push(m);}
 LFT.folk=pairs;for(const m of[LFT.im,LFT.lm,...pairs]){m.frustumCulled=false;m.visible=false;m.castShadow=m!==LFT.lm;scene.add(m);}
 LFT.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);}
{const G=LFT.glow=skGlows(Array.from({length:LFT.N},()=>({x:0,y:-999,z:0,r:1.7,c:[1,.66,.30]})));G.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);G.visible=false;}

/* ---- the cable itself: thin, but never thinner than a pixel, with a twist in it that runs along as it moves ---- */
const cableMat=worldFX(new THREE.MeshPhongMaterial({color:0x2a2e35,specular:0x555555}),{key:'cable',vert:'attribute vec4 aD;varying float vD;',vertMain:'vD=aD.w;{float d=distance((modelMatrix*vec4(position,1.)).xyz,cameraPosition);transformed+=aD.xyz*max(.021,d*.00055);}',uniforms:{uTr:SKFX.tr},frag:'varying float vD;uniform float uTr;',color:'{float px=fwidth(vD);diffuseColor.rgb*=1.+.9*(step(.5,fract((vD-uTr)*3.))-.4)*smoothstep(.25,.05,px);}'});
{const pos=[],nor=[],aD=[],idx=[],L=SKB.L,row=(d,e,s,q)=>{const[x,z]=skW(d,e),y=LFT.y(d)+.075,k=pos.length/3;for(let i=0;i<6;i++){const a=i/6*6.28319,c=Math.cos(a),si=Math.sin(a),nx=-SKB.uz*c,ny=si,nz=SKB.ux*c;pos.push(x,y,z);nor.push(nx,ny,nz);aD.push(nx,ny,nz,q);}return k;};
 for(const e of[1,-1]){let p=-1;for(let d=0;;d+=d<40||d>L-44?2:5){const D=Math.min(d,L),k=row(D,e*LFT.G,0,e>0?D:-D);if(p>=0)for(let i=0;i<6;i++){const a=p+i,b=p+(i+1)%6,c=k+i,f=k+(i+1)%6;idx.push(a,b,c,b,f,c);}p=k;if(D>=L)break;}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aD',new THREE.Float32BufferAttribute(aD,4));g.setIndex(idx);cableMat.side=THREE.DoubleSide;LFT.cable=new THREE.Mesh(g,cableMat);LFT.cable.frustumCulled=false;scene.add(LFT.cable);}

/* ---- the towers ---- */
{const g=new GB();LFT.towers.forEach((t,n)=>{const[x,z]=skW(t.d,0),y=skiY(x,z),H=LFT.y(t.d)-y;g.at(x,y,z,SKB.yaw);g.box(-.7,-1.5,-.7,.7,.35,.7,0x8a8f96);g.box(-.72,.35,-.72,.72,.42,.72,SK_ICE);g.tube([0,.3,0],[0,H+.55,0],.36,.24,12,SK_STEEL,true);
   g.box(-LFT.G-.5,H+.36,-.16,LFT.G+.5,H+.66,.16,SK_STEEL,true);g.box(-LFT.G-.5,H+.66,-.17,LFT.G+.5,H+.74,.17,SK_ICE);
   for(const s of[-1,1]){const X=s*LFT.G,sl=(LFT.y(t.d+1.4)-LFT.y(t.d-1.4))/2.8;g.box(X+s*.10,H-.02,-.06,X+s*.20,H+.40,.06,SK_DARK,true);
     for(const[a,b]of[[-1.5,1.5]])g.tube([X+s*.13,H-.13+sl*-a*-1,-a],[X+s*.13,H-.13+sl*-b*-1,-b],.045,.045,6,SK_DARK,true);
     for(const o of[-1.35,-.45,.45,1.35]){const yy=H-.115+sl*o;g.tube([X-.045,yy,-o],[X+.045,yy,-o],.155,.155,12,0x3a3f47,true);g.tube([X+.045,yy,-o],[X-.045,yy,-o],.155,.155,12,0x3a3f47,true);g.tube([X-.06,yy,-o],[X+.06,yy,-o],.05,.05,8,0xb9bec6,true);}
     /* a cat walk for whoever greases them */
     g.box(X+s*.24,H-.5,-1.7,X+s*.62,H-.45,1.7,0x7d848b,true);g.tube([X+s*.60,H+.35,-1.7],[X+s*.60,H+.35,1.7],.015,.015,4,0x9aa0a8);for(const o of[-1.6,0,1.6])g.tube([X+s*.60,H-.5,o],[X+s*.60,H+.35,o],.013,.013,4,0x9aa0a8);}
   for(let k=1;k<H*2-1;k++)g.box(.24,.5+k*.5,.18,.27+.12,.53+k*.5,.21,0x9aa0a8,true);
   g.box(-.24,2.5,-.44,.24,2.95,-.40,0xf0d060,true);
   if(t.d<240||(p=>p&&p.d<30)(pisteAt(x,z))){for(let k=0;k<4;k++)g.tube([0,.4+k*.42,0],[0,.4+k*.42+.40,0],.52,.52,12,k%2?0xf4f1e6:0xf0641e,true);}
   addCirc(x,z,.75);plotTake(x,z,5);});
 LFT.tower=skMeshAll(g);}
function skMeshAll(g){const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m;}

/* ---- the two stations ---- */
LFT.wheels=[];
{const st=(d0,s,yd,yc,end)=>{const g=new GB(),l=new GB(),yaw=SKB.yaw+(s>0?0:Math.PI),[x,z]=skW(d0,0),q={x,z,y:yd,yaw,W:(a,b)=>[x+a*Math.cos(yaw)+b*Math.sin(yaw),z-a*Math.sin(yaw)+b*Math.cos(yaw)]},c=yc-yd;g.at(x,yd,z,yaw);
   /* local z runs back from the line, so the wheel's at 0 and the chairs leave towards -z. The roof stands on a spine behind it */
   for(const[zz,w]of[[3.9,.5],[-6.6,.34]]){g.box(-w,-1,zz-w,w,c+1.0,zz+w,zz>0?STONE:SK_STEEL);}g.box(-.30,c+.55,-8.6,.30,c+1.0,4.6,SK_STEEL,true);g.tube([0,c-.25,0],[0,c+.6,0],.16,.16,10,SK_STEEL);
   for(const e of[-1,1])for(const zz of[-6.6,-2.6,1.6])g.box(Math.min(0,e*(LFT.G+.35)),c+.62,zz-.09,Math.max(0,e*(LFT.G+.35)),c+.80,zz+.09,SK_STEEL,true);
   /* the rail the chairs creep along */
   for(const e of[-1,1])g.box(e*LFT.G-.05,c+.16,-9.2,e*LFT.G+.05,c+.26,0,SK_DARK,true);{const n=14;for(let i=0;i<n;i++){const a=i/n*Math.PI,b=(i+1)/n*Math.PI;g.tube([Math.cos(a)*LFT.G,c+.21,Math.sin(a)*LFT.G],[Math.cos(b)*LFT.G,c+.21,Math.sin(b)*LFT.G],.05,.05,5,SK_DARK);}}
   /* a long timber roof with the snow lying on it, ridge along the line */
   const y=c+1.05,rs=1.9,hw=4.7,z0=-9.6,z1=5.4,T=.45;for(const e of[-1,1]){const Q=(a,b,k,f,col)=>e>0?g.quad(a,b,k,f,col):g.quad(b,a,f,k,col);Q([e*hw,y,z1],[e*hw,y,z0],[0,y+rs,z0],[0,y+rs,z1],SK_WOOD2);Q([e*hw,y-.1,z0],[e*hw,y-.1,z1],[0,y+rs-.1,z1],[0,y+rs-.1,z0],0x8a6440);Q([e*(hw-.15),y+T,z1-.1],[e*(hw-.15),y+T,z0+.1],[0,y+rs+T,z0+.1],[0,y+rs+T,z1-.1],SK_ICE);Q([e*hw,y-.1,z1],[e*hw,y-.1,z0],[e*hw,y+.03,z0],[e*hw,y+.03,z1],0x7a5230);Q([e*hw,y+.03,z1],[e*hw,y+.03,z0],[e*(hw-.15),y+T,z0+.1],[e*(hw-.15),y+T,z1-.1],SK_ICE);
     for(const[zz,k]of[[z1,1],[z0,-1]]){const f=(a,b,m,o,col)=>e*k>0?g.quad(a,b,m,o,col):g.quad(b,a,o,m,col);f([e*hw,y-.1,zz],[e*hw,y+.03,zz],[0,y+rs+.03,zz],[0,y+rs-.1,zz],0x7a5230);f([e*hw,y+.03,zz],[e*(hw-.15),y+T,zz-k*.1],[0,y+rs+T,zz-k*.1],[0,y+rs+.03,zz],SK_ICE);
       /* boards in the gable */
       for(let i=0;i<9;i++){const a=i*hw/9,b=(i+1)*hw/9;const p0=[e*a,y-.02,zz-k*.12],p1=[e*b,y-.02,zz-k*.12],p2=[e*b,y+rs*(1-b/hw)-.06,zz-k*.12],p3=[e*a,y+rs*(1-a/hw)-.06,zz-k*.12],col=[SK_WOOD,0x5f3d25,0x75502f][i%3];f(p0,p1,p2,p3,col);f(p1,p0,p3,p2,col);}}}
   /* the operator's cabin, windows all round, and a rail to keep the queue in line */
   {const cx=s>0?-6.6:6.6,cz=.6;const X0=cx-1.2,X1=cx+1.2;g.box(X0,0,cz-1.3,X1,1.0,cz+1.3,SK_WOOD);g.box(X0-.05,1.0,cz-1.35,X1+.05,1.06,cz+1.35,SK_WOOD2,true);for(const a of[X0+.05,X1-.05])for(const b of[cz-1.25,cz+1.25])g.cbox(a,1.6,b,.12,1.2,.12,SK_WOOD2);g.box(X0-.35,2.15,cz-1.65,X1+.35,2.30,cz+1.65,SK_WOOD2,true);g.box(X0-.33,2.30,cz-1.63,X1+.33,2.62,cz+1.63,SK_ICE);l.box(X0+.1,1.08,cz-1.2,X1-.1,2.12,cz+1.2,0xffffff,true);const[a,b]=q.W(cx,cz);addRect(a,b,1.25,1.35,yaw,yd-2,yd+3);SKGLOW2.push({x:a,y:yd+1.7,z:b,r:3.4,c:[.7,.46,.2]});}
   const S=1;for(const xx of[LFT.G+1.5]){for(let k=0;k<5;k++)g.tube([S*xx,-.2,-1+k*1.7],[S*xx,1.0,-1+k*1.7],.03,.03,6,0xc4282a);g.tube([S*xx,.98,-1],[S*xx,.98,5.8],.026,.026,6,0xc4282a);g.tube([S*xx,.5,-1],[S*xx,.5,5.8],.018,.018,5,0xc4282a);const[a,b]=q.W(S*xx,2.4);addRect(a,b,.06,3.4,yaw,yd-2,yd+1.2);}
   /* where to stand: a red mat with a white line */
   g.box(LFT.G-1.05,.03,-4.4,LFT.G+1.05,.06,-1.6,0x8a2430,true);g.box(LFT.G-1.05,.06,-3.55,LFT.G+1.05,.066,-3.40,0xf4f1e6,true);
   for(const[a,b,r]of[[0,3.9,.55],[0,-6.6,.4]]){const[X,Z]=q.W(a,b);addRect(X,Z,r,r,yaw,yd-2,yd+4);}
   l.cbox(-1.9,c+.98,-3,.10,.05,5,0xffffff,true);l.cbox(1.9,c+.98,-3,.10,.05,5,0xffffff,true);for(const zz of[-6,-1,3]){const[a,b]=q.W(0,zz);SKGLOW2.push({x:a,y:yd+c+.5,z:b,r:3.6,c:[.62,.45,.24]});}
   skMesh(g,furnMat,end);skMesh(l,skLampM,end);const[a,b]=q.W(0,-2);addRoof(a,b,hw,7.4,yaw);
   skBoard(q,0,c+1.62,z0-.05,3.6,.62,skSignTex(end?'FIRNBAHN  '+Math.round(yd)+' m':'FIRNBAHN','#8a2a3a','#f0d060',640,110),end,0,.35);skBoard(q,0,c+1.62,z1+.06,3.6,.62,skSignTex(end?'MIND THE STEP':'WAIT ON THE RED MAT','#8a2a3a','#ffffff',640,110),end,Math.PI,.35);
   /* the wheel */
   const w=new GB();w.tube([0,-.05,0],[0,.08,0],LFT.G-.02,LFT.G-.02,40,0x3a3f47);for(const[r0,r1,yy,col]of[[LFT.G-.30,LFT.G+.02,.08,SK_STEEL],[LFT.G-.30,LFT.G+.02,-.05,SK_STEEL]]){const n=40;for(let i=0;i<n;i++){const A=i/n*6.28319,B=(i+1)/n*6.28319,p=(r,t)=>[Math.cos(t)*r,yy,Math.sin(t)*r];w.quad(p(r0,A),p(r0,B),p(r1,B),p(r1,A),col);w.quad(p(r0,B),p(r0,A),p(r1,A),p(r1,B),col);}}
   for(let i=0;i<8;i++){const t=i/8*6.28319;w.tube([Math.cos(t)*.2,.02,Math.sin(t)*.2],[Math.cos(t)*(LFT.G-.2),.02,Math.sin(t)*(LFT.G-.2)],.05,.05,6,i%2?0xf0d060:SK_STEEL);}w.tube([0,-.2,0],[0,.25,0],.26,.26,14,SK_DARK,true);
   const W_=new THREE.Mesh(w.build(),furnMat);W_.position.set(x,yc+.05,z);SKG[end].add(W_);LFT.wheels.push(W_);
   const G=new THREE.Group(),r=mulberry(40+end);{const[a,b]=q.W(s>0?-4.4:4.4,1.0);standing([look(r,{kind:'hood',x:a,y:yd+.02,z:b,yaw:yaw-(s>0?1.2:-1.2),pose:0,top:0xc4282a})],G,false);}SKG[end].add(G);};
 var SKGLOW2=[];st(0,1,SKB.y0,LFT.y0,0);st(SKB.L,-1,SKB.y1,LFT.y1,1);LFT.glow2=skGlows(SKGLOW2);}

/* ---- every frame: put the chairs where the clock says ---- */
const _lo={},_lftm=new THREE.Matrix4(),_lftq=new THREE.Quaternion(),_lfte=new THREE.Euler(0,0,0,'YXZ'),_lftp=new THREE.Vector3(),_lfts=new THREE.Vector3(1,1,1);
LFT.busy=()=>W.hour>7.5&&W.hour<21.5;
function liftTick(dt,cx,cz){const[mx,mz]=skW(SKB.L/2,0),far=Math.hypot(cx-mx,cz-mz),on=far<3600;for(const m of[LFT.im,LFT.lm,LFT.cable,LFT.tower])m.visible=on;for(const m of LFT.folk)m.visible=on&&far<2600&&LFT.busy();LFT.glow.visible=LFT.glow2.visible=FX.night.value>.04&&far<5600;if(!on)return;
  const t=TT(),step=LFT.T/LFT.N,P_=LFT.glow.geometry.attributes.position.array,nf=[0,0,0,0];
  for(let k=0;k<LFT.N;k++){const o=LFT.at(LFT.Qof(t+k*step),_lo),sw=Math.sin(t*.9+k*2.1)*.018;_lfte.set(Math.sin(t*.7+k)*.012,o.yaw,sw);_lftm.compose(_lftp.set(o.x,o.y,o.z),_lftq.setFromEuler(_lfte),_lfts);LFT.im.setMatrixAt(k,_lftm);P_[k*3]=o.x;P_[k*3+1]=o.y-1.58;P_[k*3+2]=o.z;
    if(LFT.taken(k)&&o.up&&o.q>3&&o.q<SKB.L-4){const v=Math.floor(k/5)%4,m=LFT.folk[v];if(nf[v]<m.instanceMatrix.count)m.setMatrixAt(nf[v]++,_lftm);}}
  LFT.im.instanceMatrix.needsUpdate=true;if(LFT.glow.visible)LFT.glow.geometry.attributes.position.needsUpdate=true;LFT.folk.forEach((m,i)=>{m.count=nf[i];m.instanceMatrix.needsUpdate=true;});
  SKFX.tr.value=(t*LFT.VL)%1200;LFT.wheels.forEach(w=>w.rotation.y=(t*LFT.VL/LFT.G)%6.28319);}
/* where somebody on chair k is sitting: seat 0 is the left one */
function liftSeat(k,seat,o){o=LFT.at(LFT.pos(k),o||{});const s=seat?.32:-.32;o.sx=o.x+Math.cos(o.yaw)*s;o.sz=o.z-Math.sin(o.yaw)*s;o.sy=o.y-LFT.HANG-.475;return o;}
