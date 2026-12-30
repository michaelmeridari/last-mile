/* ---------- the couriers' own bodies ----------
   What a courier wears is still made by courierGeo() in courier.js, a part at a time, with every stitch where it was. This file takes those parts
   and lays them on the same smooth figure the townspeople have (folk.js), as one mesh that bends at the joints instead of coming apart there.
   So a new jacket or a new pair of trousers needs nothing here: whatever stood off the old body by so much stands off the new one by as much.
   - cbBody(look,G)      all the clothes, hung on eleven joints that courier.js works out for every pose (skinned)
   - headGeo(look,..)    a head, its hair, beard, hat and glasses. The face itself is painted by the pixels (folkpaint.js), from cbFace(look)
   - cbHang, cbDress     put the two on a courier; cbStill(m) is the skinned mesh as it stands, for shop windows
   Heights in here are the townspeople's (C) until the last step, which stretches them to the courier's joints. */
const CB_PARTS=new Set(['upper','fore','thigh','shin','pelvis','torso']);
const CB_NOG=(()=>{const g=new THREE.BufferGeometry();for(const k of['position','normal','color'])g.setAttribute(k,new THREE.Float32BufferAttribute([0,0,0],3));g.setIndex([0,0,0]);return g;})();
/* ---- who somebody is: the dials of a face, 0 to 1, and of a body ---- */
/* the dials (faces.js) to what the paint and the modelling take. The ends of each are as far as it goes without something else giving: a chin
   into a collar, a nose through goggles, a tummy out of a jacket */
const CB_LIM={jaw:[.05,.98],chin:[.10,.90],cheek:[.12,.88],nose:[.10,.94],nw:[.08,.92],eyes:[.22,.90],bt:[.10,.95],bh:[.08,.95],smile:[.22,1],age:[0,1]};
function cbFace(look){const D=dialsOf(look);if(D.f)return D.f;const f=D.f={fw:(D.fw-.5)*2,es:(D.es-.5)*.0076,et:(D.et-.5)*.46,mw:lerp(.86,1.22,D.mw),fr:D.fr,st:D.st,lips:look[0]===1?.70:.22,tilt:look[0]===1?.36:.48};for(const k in CB_LIM)f[k]=lerp(CB_LIM[k][0],CB_LIM[k][1],D[k]);return f;}
/* sx: how much further out the shoulders are, each */
function cbShape(look){const D=dialsOf(look);return D.s||(D.s={belly:D.tum*.95,hips:lerp(-.35,1.35,D.hip),bust:look[0]===1?.7:0,sx:(D.sh-.5)*.044});}
const cbTall=look=>BUILDS[look[0]].h*(1+(dialsOf(look).ht-.5)*.09);
function cbBulk(look){const D=dialsOf(look);if(D.b)return D.b;const t=clamp((D.wt-.5)*4,-2,2),q=BULKS[t<0?1:2],m=Math.abs(t),B={n:''};for(const k of['a','b','d','h'])B[k]=1+(q[k]-1)*m;return D.b=Math.abs(t)<.01?BULKS[0]:B;}
/* the clothes of a look, without the person: what has to be made again when it changes, and what doesn't */
const cbFig=look=>{const D=dialsOf(look);return D.g||(D.g=[D.wt,D.sh,D.tum,D.hip].map(v=>v.toFixed(2)).join());};
const cbCloth=look=>look.slice(0,14).join()+'/'+look[15];
/* ---- the surface ----
   For each sort of body, how far out the clothes are at every height and angle, looked up from a table */
const _cbS=new Map();
function cbSurf(look){const S=Object.create(cbSurf0(look[0],cbBulk(look)));S.sh=cbShape(look);S.sx=S.sx0+S.sh.sx;return S;}
function cbSurf0(f,B){const id=f+'/'+B.a.toFixed(4);let S=_cbS.get(id);if(S)return S;if(_cbS.size>14)_cbS.clear();
  const T=folkKit().T,{mix,ss}=T,fem=f===1,TT=T.TR.jacket.map(r=>r.slice()).filter(r=>r[0]>.86);TT.unshift([.893,.170,.139,.143],[.905,.182,.148,.150]);TT.splice(2,1);
  for(const r of TT){const q=ss(1.42,1.30,r[0]);r[1]*=(1+.045*q)*B.b;r[2]*=(1+.09*q)*B.d;r[3]*=(1+.07*q)*B.d;}
  const U=T.upper(TT,T.arm((fem?.90:1)*1.12*1.09*B.a,(fem?.92:1)*1.24*1.12*B.a)),L=T.lower(T.leg((fem?.93:.98)*1.07*1.11*B.a,.92*1.08*1.10*B.a)),NA=72;
  /* rays out from (cx,0) through F, no further than r0+cap */
  const grid=(F,cx,y0,y1,ny,r0,cap)=>{const D=new Float32Array((ny+1)*NA);for(let j=0;j<=ny;j++){const y=mix(y0,y1,j/ny),lim=r0(y)+cap(y);for(let i=0;i<NA;i++){const a=i/NA*6.283185,c=Math.cos(a),s=Math.sin(a);let r=0;for(let k=0;k<26&&r<lim;k++){const d=F(cx+c*r,y,s*r);if(d>-2e-4)break;r+=Math.max(-d*.72,.0004);}D[j*NA+i]=r>=lim?r0(y)*.95:r;}}
    return(y,a)=>{const v=Math.max(0,Math.min(ny-1e-4,(y-y0)/(y1-y0)*ny)),j=v|0,q=v-j,u=((a/6.283185)%1+1)%1*NA,i=u|0,p=u-i,k=(i+1)%NA,b=i%NA,A=D[j*NA+b],E=D[j*NA+k],G=D[(j+1)*NA+b],H=D[(j+1)*NA+k];return(A*(1-p)+E*p)*(1-q)+(G*(1-p)+H*p)*q;};};
  S={f,B,U,L,SY:1.0235+BUILDS[f].shy,sx0:BUILDS[f].sho*B.b-.185,
    trunk:grid(U.ft,0,.893,1.485,64,y=>U.T.at(0,Math.max(.893,Math.min(1.485,y))),y=>y>1.33?.09:.05),
    sleeve:grid((x,y,z)=>U.fa(1)(x,y,z),0,.902,1.4075,56,()=>.056*B.a,()=>.045),   /* set below: round its own axis */
    thigh:grid(L.f,.0905,.040,.985,72,y=>Math.max(.03,L.L.at(0,Math.max(.04,Math.min(1,y)))),()=>.040),
    hip:grid(L.f,0,.797,1.02,24,y=>L.P.at(0,y),()=>.05)};
  {const ax=y=>U.L.at(3,Math.max(.902,Math.min(1.4075,y))),F=U.fa(1);S.ax=ax;S.sleeve=grid((x,y,z)=>F(x+ax(y),y,z),0,.902,1.4075,56,y=>Math.max(.01,U.L.at(0,y)),()=>.045);}
  /* heights: the townspeople's to the courier's joints, and back */
  const k=.2993/.255,SY=S.SY;S.up=y=>SY+(y-1.385)*(y>1.385?.94:k);S.low=y=>y>=1.25?S.up(y):y>=.92?mix(.9885,SY-.135*k,(y-.92)/.33):y>=.50?mix(.5385,.9885,(y-.50)/.42):y>=.085?mix(.10,.5385,(y-.085)/.415):y*.10/.085;
  S.iup=v=>1.385+(v-SY)/(v>SY?.94:k);const m=SY-.135*k;S.ilow=v=>v>=m?S.iup(v):v>=.9885?.92+(v-.9885)/(m-.9885)*.33:v>=.5385?.50+(v-.5385)/.45*.42:v>=.10?.085+(v-.10)/.4385*.415:v*.85;
  _cbS.set(id,S);return S;}
/* a build pushed and pulled: belly, hips, chest and shoulders. p in C, l the limb (0 trunk, 1 arm, 5 leg) */
function cbPush(p,l,B,sx){const{ss,g2}=folkKit().T,y=p[1],ax=Math.abs(p[0]),sg=p[0]<0?-1:1;let x=p[0],z=p[2];
  if(l!==1){const g1=g2((y-1.035)/.165),h1=g2((y-.90)/.12),w1=g2((y-1.09)/.075),fr=ss(.05,-.10,z);z-=B.belly*.092*g1*fr*(1-.45*Math.min(1,ax/.17));z-=B.bust*.036*g2((y-1.262)/.055)*g2((ax-.070)/.058)*ss(0,-.06,z);z+=B.hips*.016*h1*(1-fr);x*=1+B.belly*.22*g1+B.hips*(.10*h1-.09*w1);if(!l)x+=sg*sx*ss(.04,.17,ax)*ss(1.08,1.33,y);}else x+=sg*sx;return[x,y,z];}
/* the way a surface faces once it's been moved by fn */
function cbNrm(fn,p,n,e){const h=Math.abs(n[1])<.9?[0,1,0]:[1,0,0],t=nsN(nsX(n,h)),b=nsX(n,t),p0=fn(p),a=fn([p[0]+t[0]*e,p[1]+t[1]*e,p[2]+t[2]*e]),c=fn([p[0]+b[0]*e,p[1]+b[1]*e,p[2]+b[2]*e]),q=nsX(nsV(a,p0),nsV(c,p0)),l=Math.hypot(...q);return[p0,l<1e-12?n:[q[0]/l,q[1]/l,q[2]/l]];}
/* the old parts: half width, front and back at a height, in each part's own space. The same tables as courierGeo's, smoothed to where the cloth lies */
const CB_UP=[[-.34,.0445,.0480,.0505],[-.318,.0455,.0490,.0515],[-.27,.0490,.0530,.0545],[-.20,.0520,.0570,.0570],[-.124,.0555,.0620,.0610],[-.05,.0570,.0660,.0650],[-.012,.0545,.0620,.0610],[.016,.043,.051,.050],[.034,.026,.032,.032]],
  CB_FO=[[-.272,.0410,.0435,.0425],[-.238,.0400,.0430,.0420],[-.20,.0410,.0440,.0430],[-.134,.0460,.0490,.0485],[-.05,.0490,.0520,.0530],[-.01,.0485,.0510,.0530],[.042,.0470,.0500,.0520]],
  CB_TH=[[-.50,.0540,.0560,.0620],[-.43,.0590,.0640,.0660],[-.37,.0625,.0700,.0680],[-.27,.0700,.0810,.0760],[-.16,.0800,.0930,.0910],[-.06,.0855,.0980,.1030],[.02,.0840,.0960,.1040],[.075,.0660,.0800,.0850]],
  CB_SH=[[-.47,.0470,.0580,.0530],[-.38,.0460,.0540,.0530],[-.30,.0510,.0560,.0590],[-.214,.0560,.0590,.0690],[-.12,.0575,.0590,.0720],[-.05,.0565,.0600,.0640],[0,.0575,.0610,.0640],[.046,.0560,.0600,.0630]],
  CB_PE=[[-.135,.045,.055,.05],[-.105,.110,.095,.085],[-.055,.162,.122,.120],[0,.170,.124,.128],[.066,.158,.112,.114],[.12,.150,.106,.108]];
const cbCol=(T,k,y)=>{const n=T.length;if(y<=T[0][0])return T[0][k];if(y>=T[n-1][0])return T[n-1][k];let i=1;while(T[i][0]<y)i++;const a=T[i-1],b=T[i];return a[k]+(b[k]-a[k])*(y-a[0])/(b[0]-a[0]);};
/* how far out the old cloth was, in the direction (c,s) */
const cbOld=(T,y,c,s,k,e)=>{const w=cbCol(T,1,y)*k,d=cbCol(T,s<0?2:3,y)*k,p=2/e;return 1/Math.pow(Math.pow(Math.abs(c)/w,p)+Math.pow(Math.abs(s)/d,p),1/p);};
/* a point of the old part k, laid on the new surface: gives it in C */
function cbLay(S,k,look){const{ss,mix}=folkKit().T,Bd=BUILDS[S.f],B=S.B,Q=trOf(look),TJ=Bd.T,skd=!!Q.skirt;
  const put=(r,r0,r1)=>r<r0?r*r1/r0:r1+(r-r0)*1.05+.0022*Math.min(1,(r-r0)/.0012),{armB,armX}=folkKit().T;
  if(k==='torso'||k==='bag')return q=>{const x=q[0]*B.b,z=q[2]*B.d,y=q[1],r=Math.hypot(x,z)||1e-6,c=x/r,s=z/r,cy=Math.max(.8932,S.ilow(1.0235+y)),n=cbCol(TJ,1,y)*B.b,d=cbCol(TJ,s<0?2:3,y)*B.d,r0=1/Math.pow(Math.pow(Math.abs(c)/n,2.18)+Math.pow(Math.abs(s)/d,2.18),1/2.18),
      r1=S.trunk(cy,Math.atan2(z,x))-(k==='torso'?.005*ss(.45,.8,armB(cy)*armX(x)):0),h=ss(.395,.435,y),nk=1.17+.03*ss(.44,.50,y);let R=put(r,r0,r1);if(h>0)R=mix(R,r*nk,h);
      /* the chin's lower than it was: collars dip in front to make room */
      const dy=h>0?-h*(.004+.16*Math.max(0,-s*R-.03)):0;return[c*R,cy+dy,s*R];};
  if(k==='pelvis'){const h=Bd.hip*(skd?.95:1);return q=>{const y=q[1],r=Math.hypot(q[0],q[2])||1e-6,c=q[0]/r,s=q[2]/r,cy=Math.max(.798,S.ilow(1.0035+y)),r0=cbOld(CB_PE,y,c,s,h,.92),a=Math.atan2(q[2],q[0]);let r1=S.hip(cy,a)*(y>.03?mix(1,.97,ss(.03,.08,y)):1);if(cy>.99)r1=Math.min(r1,S.trunk(cy,a)*.95);if(skd)r1=Math.min(r1,r0*1.04);return[c*Math.min(r,r0+.02)/Math.max(r0,1e-4)*r1,cy,s*Math.min(r,r0+.02)/Math.max(r0,1e-4)*r1];};}
  if(k==='upper'||k==='fore'){const T=k==='upper'?CB_UP:CB_FO,t0=k==='upper'?0:.300;return q=>{let y=k==='upper'?Math.max(q[1],-.300):Math.min(q[1],0);const r=Math.hypot(q[0],q[2])||1e-6,c=q[0]/r,s=q[2]/r,cy=Math.max(.8,Math.min(1.4074,S.iup(S.SY-t0+y))),r0=cbOld(T,y,c,s,Bd.arm,.95),rr=y!==q[1]&&r>r0*.7?r0:r,a1=Math.atan2(q[2],q[0]);let r1=S.sleeve(Math.max(.9021,cy),a1);r1-=.005*armB(cy)*ss(.62,.30,armX(S.ax(cy)+c*r1));return[S.ax(cy)+c*put(rr,r0,r1),cy,s*put(rr,r0,r1)];};}
  const T=k==='thigh'?CB_TH:CB_SH,t0=k==='thigh'?.9885:.5385;return q=>{const y=k==='thigh'?Math.max(q[1],-.45):Math.min(q[1],0),z=q[2]-(k==='thigh'?0:.004),r=Math.hypot(q[0],z)||1e-6,c=q[0]/r,s=z/r,cy=Math.max(.02,S.ilow(t0+y)),r0=cbOld(T,y,c,s,Bd.leg,.95),rr=y!==q[1]&&r>r0*.7?r0:r;let r1=S.thigh(Math.max(.0405,cy),Math.atan2(z,q[0]));if(skd)r1=Math.min(r1,r0*mix(1,.97,ss(.7,.9,cy)));
    if(Q.esp&&k==='shin'&&y<-.186)r1=Math.min(r1,r0*1.04);const R=k==='thigh'&&rr>r0?mix(put(rr,r0,r1),r1-.002,ss(-.09,-.02,y)):put(rr,r0,r1);return[.0905+c*R,cy,s*R+(k==='thigh'?0:.004)];};}
/* near the end of a sleeve or a leg the old parts were rounded off to go inside the next one. Now they meet edge to edge, so they face straight out */
function cbEnd(k,q,n,puff){const y=q[1],[a,b]=k==='upper'?[-.300,.2]:k==='fore'?[-.9,0]:k==='thigh'?[-.45,.2]:[-.9,0];if(y>a+.012&&y<b-.012)return null;const l=Math.hypot(q[0],q[2]);if(l>.03){n[0]=q[0]/l;n[1]=0;n[2]=q[2]/l;}return[q[0],Math.max(a+.006,Math.min(b-.006,y)),q[2]];}
/* ---- the clothes, all in one ---- */
const CB_J=['pelvis','torso','ua0','ua1','fa0','fa1','th0','th1','sh0','sh1'];
const cbNear=(c,r,g,b)=>Math.abs(c.r-r)+Math.abs(c.g-g)+Math.abs(c.b-b)<.004;
/* skin isn't cloth: it's closer in, and has a waist, elbows, calves and a neck. How much closer, by height, for the trunk, the arms and the legs.
   suit: something tight, all the way down. Trunks (short) stay as loose as they were */
const cbSkinK=(l,y,f)=>cbEase(y,l===1?[[.90,.56],[.94,.60],[1.0,.72],[1.07,.82],[1.18,f?.82:.88],[1.30,.90],[1.40,.985]]:l===5?[[.05,.80],[.16,.78],[.32,.88],[.45,.84],[.50,.87],[.68,.93],[.86,.98]]:[[.89,.955],[.97,.90],[1.05,f?.84:.88],[1.14,f?.86:.91],[1.26,.955],[1.37,.985],[1.405,.90],[1.44,.70],[1.485,.60]]);
const cbEase=(y,a)=>{let i=1;while(i<a.length-1&&y>a[i][0])i++;const n=a.length,A=a[i-1],B=a[i],t=Math.max(0,Math.min(1,(y-A[0])/(B[0]-A[0]))),g=j=>{const p=a[Math.max(0,j-1)],q=a[Math.min(n-1,j+1)];return(q[1]-p[1])/(q[0]-p[0])*(B[0]-A[0]);},t2=t*t,t3=t2*t;return A[1]*(2*t3-3*t2+1)+g(i-1)*(t3-2*t2+t)+B[1]*(3*t2-2*t3)+g(i)*(t3-t2);};
function cbSmooth(S,l){const M=S.skT||(S.skT={});if(M[l])return M[l];const Y=l===1?[.905,1.0,1.1,1.2,1.3,1.40]:l===5?[.05,.16,.32,.45,.52,.68,.84,.97]:[.90,.98,1.07,1.17,1.27,1.355,1.40],F=l===1?S.sleeve:l===5?S.thigh:S.trunk,T={w:[],f:[],b:[]},P=Math.PI,av=(y,a)=>{let v=0,n=0;for(const dy of[-.02,0,.02])for(const da of l?[-.7,-.3,0,.3,.7]:[-.15,0,.15]){v+=F(Math.max(l===1?.9021:l===5?.0405:.8935,Math.min(l===1?1.4074:1.48,y+dy)),a+da);n++;}return v/n;};
  for(const y of Y){const r=av(y,0),u=av(y,P),f=av(y,-P/2),b=av(y,P/2);if(l){const m=(r+u+f+b)/4;T.w.push([y,m]);T.f.push([y,m*(l===5?1.02:1.0)]);T.b.push([y,m*(l===5?1.06:1.0)]);}else{T.w.push([y,(r+u)/2]);T.f.push([y,f]);T.b.push([y,b]);}}return M[l]=T;}
/* fp: your own, seen from inside. The arms aren't blended into the shoulders then, since at a bench they're moved to where the camera wants them */
function cbBody(look,G,fp){const S=cbSurf(look),{ss,armB,armX,hipY,hipX,mix}=folkKit().T,J=jktOf(look),wool=J.col==='knit'||J.rib&&J.col!=='hood',P=[],N=[],C=[],R=[],K=[],SI=[],SW=[],I=[];
  /* from inside, a deep chest would come up through the camera: that much of it is left off */const chest=fp&&S.B.d>1.02?1/S.B.d:0;if(fp)S.sh={...S.sh,bust:Math.min(S.sh.bust,.5),belly:S.sh.belly*.8};
  const Q0=trOf(look),bareJ=J.skin,bareQ=Q0&&Q0.bareFeet&&!(Q0.skirt&&!J.swim),hem=Q0&&Q0.swim?.735:9,cut=(a,k,arm,leg)=>{if(arm?!bareJ:leg?!bareQ:k==='torso'?!bareJ:!(bareJ&&J.swim))return a;if(leg&&a[1]>hem)return a;const y=a[1],l=arm?1:leg?5:0,s=cbSkinK(l,y,look[0]),x=arm?S.ax(Math.max(.9021,Math.min(1.4074,y))):leg?.0905:0;
      /* onto a surface of its own: the cloth's, seen from far enough off that you can't see the folds */
      const T=cbSmooth(S,l),dx=a[0]-x,dz=a[2],q=Math.hypot(dx,dz)||1e-6,c=dx/q,n=dz/q,w=cbEase(y,T.w),d=cbEase(y,n<0?T.f:T.b),p=arm||leg?2:2.35,r=1/Math.pow(Math.pow(Math.abs(c)/w,p)+Math.pow(Math.abs(n)/d,p),1/p)*s,m=k==='pelvis'?q*s:Math.min(r,q*1.25);
      const R=leg&&hem<9?mix(m,q,ss(hem-.03,hem,y)):!arm&&!leg&&y>1.40?mix(m,cbEase(y,[[1.40,.09],[1.43,.066],[1.485,.056]]),ss(1.40,1.44,y)):m;return[x+c*R,y,n*R];},
  hard=[C_LEA,C_LEA2,J.m,bareJ||bareQ?C_SKIN:null].filter(Boolean),seen=new Map();
  for(const k of CB_PARTS)for(const i of k==='torso'||k==='pelvis'?[0]:[0,1]){const g=G[k],p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color.array,lay=cbLay(S,k,look),arm=k==='upper'||k==='fore',leg=k==='thigh'||k==='shin',l=arm?1:k==='torso'?0:5,side=arm||leg?i?1:-1:1,mir=leg||arm?side:1,o=P.length/3,m=p.length/3;
    /* a leg is the other one turned round; an arm is the same way round on both sides, so its own right is found by turning it */
    const fn=q=>{let a;if(arm){a=cut(lay([q[0]*side,q[1],q[2]]),k,true);a[0]*=side;}else if(leg){a=cut(lay(q),k,false,true);a[0]*=side;}else a=cut(lay(q),k);const w=cbPush(a,l,S.sh,S.sx);if(chest&&w[2]<0&&l===0)w[2]*=mix(1,chest,ss(1.06,1.22,w[1]));return[w[0],arm?S.up(w[1]):S.low(w[1]),w[2]];},at=q=>{const a=arm?lay([q[0]*side,q[1],q[2]]):lay(q);if(arm||leg)a[0]*=side;return a;};
    /* a striped cloth has every corner in it two or four times over: work each out once */const M=new Map();
    for(let v=0;v<m;v++){const q=[p[v*3],p[v*3+1],p[v*3+2]],nn=[n[v*3],n[v*3+1],n[v*3+2]],key=(Math.round(q[0]*2e4)+1e4)*4e10+(Math.round(q[1]*2e4)+2e4)*2e5*1+(Math.round(q[2]*2e4)+1e4),h=M.get(key),cr=c[v*3],cg=c[v*3+1],cb=c[v*3+2],col={r:cr,g:cg,b:cb};let a,y;
      if(h&&h.n[0]*nn[0]+h.n[1]*nn[1]+h.n[2]*nn[2]>.998){P.push(...h.P);N.push(...h.N);R.push(...h.R);for(let k=0;k<4;k++){SI.push(h.I[k]);SW.push(h.W[k]);}C.push(cr,cg,cb);y=h.R[1];K.push(hard.some(h=>cbNear(col,h.r,h.g,h.b))||leg&&y<.305?0:wool&&l<2?4:3,arm?1+2*i:leg?5+2*i:l?6:0,k==='shin'?-1:0);continue;}
      const n0=nn.slice(),E=arm||leg?cbEnd(k,q,nn,J.puff):null,b=E?fn(q):null,[b1,d]=cbNrm(fn,E||q,nn,.0025),s0=(a=at(q),y=a[1],0);P.push(...(b||b1));const sg=leg&&side<0?-1:1;N.push(d[0]*sg,d[1]*sg,d[2]*sg);C.push(cr,cg,cb);R.push(...a);
      let W;if(arm){const e=ss(1.185,1.075,y),t=fp?1:mix(1,armX(a[0]),armB(y));W=[[4+i,e],[2+i,(1-e)*t],[1,(1-e)*(1-t)]];}else if(!l){const t=fp?0:armB(y)*armX(a[0])*(y<1.43?1:0);W=[[a[0]<0?2:3,t],[1,1-t]];}
      else{const j=leg?i:a[0]<0?0:1,e=k==='pelvis'?0:ss(.565,.435,y),t=y>.985?0:hipY(y)*mix(1,hipX(a[0]),ss(.765,.845,y));W=[[8+j,e],[6+j,(1-e)*t],[0,(1-e)*(1-t)]];}
      while(W.length<4)W.push([0,0]);for(const[x,w]of W){SI.push(x);SW.push(w);}
      const o4=SI.length-4,o3=P.length-3;M.set(key,{n:n0,P:P.slice(o3),N:N.slice(o3),R:a,I:SI.slice(o4),W:SW.slice(o4)});K.push(hard.some(h=>cbNear(col,h.r,h.g,h.b))||leg&&y<.305?0:wool&&l<2?4:3,arm?1+2*i:leg?5+2*i:l?6:0,k==='shin'?-1:0);}
    const ix=g.index.array,fl=leg&&side<0,lo=k==='upper'?-.3005:k==='thigh'?-.4505:-9,hi=k==='fore'||k==='shin'?.0005:9,out=i=>{const y=p[i*3+1];return y<lo||y>hi;};for(let v=0;v<ix.length;v+=3)if((arm||leg)&&out(ix[v])&&out(ix[v+1])&&out(ix[v+2]));else fl?I.push(o+ix[v],o+ix[v+2],o+ix[v+1]):I.push(o+ix[v],o+ix[v+1],o+ix[v+2]);}
  const g=new THREE.BufferGeometry(),F=(a,s)=>new THREE.Float32BufferAttribute(a,s);g.setAttribute('position',F(P,3));g.setAttribute('normal',F(N,3));g.setAttribute('color',F(C,3));g.setAttribute('aR',F(R,3));g.setAttribute('aC',F(K,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',F(SW,4));g.setIndex(I);return cbPure(g);}
/* the joints as they stand when nothing's going on, the other way about */
const _cbI=new Map();function cbInv(look){const f=look[0],W=BUILDS[f].sho*bulkOf(look).b+cbShape(look).sx,id=f+'/'+W.toFixed(4);let L=_cbI.get(id);if(L)return L;if(_cbI.size>60)_cbI.clear();const SY=1.0235+BUILDS[f].shy,J={};for(const k of CB_J)J[k]=new THREE.Object3D();J.pelvis.position.set(0,1.0035,0);J.torso.position.set(0,1.0235,0);
  for(const i of[0,1]){const s=i?1:-1,A=_V(s*W,SY,.002),E=_V(s*(W+.021),SY-.2993,.002),H=_V(s*.088,.9885,0),K=_V(s*.0895,.5385,-.002);layLimb(J['ua'+i],A,E,ARM[0],FWD);layLimb(J['fa'+i],E,_V(s*(W+.029),SY-.2993-.2619,0),ARM[1],FWD);layLimb(J['th'+i],H,K,LEG[0],FWD);layLimb(J['sh'+i],K,_V(s*.0905,.10,.004),LEG[1],FWD);J['th'+i].scale.x=J['sh'+i].scale.x=s;}
  L=CB_J.map(k=>{J[k].updateMatrix();return J[k].matrix.clone().invert();});_cbI.set(id,L);return L;}
/* hands and boots a little bigger, to go with the rest. In first person the hands stay as they were: they're holding things */
/* kept: the head and neck came out of the shop's store, where they've been given their size once already */
function cbSizes(G,look,fp,kept){G.boot.scale(1.20,1,1.09);if(!fp)G.mitt.scale(1.14,1.03,1.14);if(kept)return;G.lid=G.lid.scale(...cbLid(look));if(G.neck){G.neck.scale(1.12,1,1.10);G.sleeve.scale(1.20,1,1.18);}}
const cbLid=look=>HELMETS[look[4]].shape==='open'?[1.235,1.22,1.235]:[1.17,1.15,1.17];
function cbBag(g,look){const S=cbSurf(look),lay=cbLay(S,'bag',look),p=g.attributes.position,n=g.attributes.normal,fn=q=>{const far=q[2]>.128,a=lay([q[0]/S.B.b,q[1],q[2]/S.B.d]),b=cbPush(a,0,{...S.sh,bust:0},S.sx);return far?[q[0]*S.B.b,q[1],q[2]*S.B.d+.022]:[b[0],q[1]>.40?q[1]+.012:S.low(b[1])-1.0235,b[2]];};
  for(let i=0;i<p.count;i++){const[a,b]=cbNrm(fn,[p.getX(i),p.getY(i),p.getZ(i)],[n.getX(i),n.getY(i),n.getZ(i)],.002);p.setXYZ(i,...a);n.setXYZ(i,...b);}return g;}
/* something made to go over the old trunk (an apron, a life jacket), let out to go over this one. Gives the geometry back */
function cbWear(g,f,look){look=look||[f,0,0];const S=cbSurf(look),lay=cbLay(S,'bag',[f,0,0]),p=g.attributes.position,n=g.attributes.normal,fn=q=>{const y=Math.max(-.04,q[1]),b=cbPush(lay([q[0],y,q[2]]),0,S.sh,S.sx),k=1+.10*Math.min(1,Math.max(0,-.04-q[1])/.3);return[b[0]*k,(y>.40?y:S.low(b[1])-1.0235)+q[1]-y,b[2]*k-.004];};
  for(let i=0;i<p.count;i++){const[a,b]=cbNrm(fn,[p.getX(i),p.getY(i),p.getZ(i)],[n.getX(i),n.getY(i),n.getZ(i)],.002);p.setXYZ(i,...a);n.setXYZ(i,...b);}return g;}
/* ---- paint ----
   The townspeople's face, with a few more things that move: how far apart and how tilted the eyes are, the width of the mouth, and stubble and freckles by degrees */
let _cbP='';function CB_PAINT(){if(_cbP)return _cbP;let s=FOLK_PAINT;for(const[a,b]of[['hr*.74+.005','vBr*.74+.005'],['fkB(s-.0325,.022)','fkB(s-.0325-uX.x,.022)'],['ex=(s-.0325)/wx,ey=y-.0030','ex=(s-.0325-uX.x)/wx,ey=y-.0030-(s-.0325-uX.x)*uX.z'],['ix=q.x-sg*.0318','ix=q.x-sg*(.0318+uX.x)'],['u=(s-.0130)/.0400','u=(s-.0130-uX.x)/.0400'],['(age>.5?.2:.5)),mx','(age>.5?.2:.5))*uX.y,mx'],['ag*=.42;','ag*=.80;'],['if(wh>99.&&wh<199.)','if(uX.w>.01)'],['(.34+.30*vn(','uX.w*(.34+.30*vn('],['if(wh>199.)','if(uFr>.01)'],['.60*f*fr','(.25+.55*uFr)*f*fr'],['smoothstep(.76,.86,vn(q.xy*440.+7.))','smoothstep(.90-.14*uFr,.95-.11*uFr,vn(q.xy*620.+q.z*90.+7.))']]){if(!s.includes(a))throw new Error('cbody: folkpaint has changed: '+a);s=s.replace(a,b);}return _cbP=s;}
function cbDial(U,look){const f=cbFace(look),k=CUTS[look[5]].k,h=HUES[look[6]],q=SKINS[look[12]]||SKINS[0],st=k==='shaved'?0:k==='buzz'||k==='afro'?9:look[0]===1?6:1;U.uF0.value.set(f.jaw,f.chin,f.cheek,f.nose);U.uF1.value.set(f.nw,f.eyes,f.bh,f.bt);U.uF2.value.set(f.lips,f.age,[0,2,3,1][look[9]]||0,f.tilt);U.uF3.value.set(f.smile,U.uF3.value.y,st,h.w?1:0);U.uX.value.set(f.es,f.mw,f.et,f.st);U.uFr.value=f.fr;U.uHr.value.set(h.c);U.uBr.value.set(h.w||0);U.uSk.value.setRGB(q[1],q[2],q[3]);}
function cbMat(look){const V=()=>({value:new THREE.Vector4()}),C=()=>({value:new THREE.Color()}),U={uF0:V(),uF1:V(),uF2:V(),uF3:V(),uHd:V(),uX:V(),uFr:{value:0},uWi:{value:0},uHr:C(),uBr:C(),uSk:C(),uT:{value:new THREE.Matrix4()},uBd:{value:Array.from({length:14},()=>new THREE.Matrix4())}};cbDial(U,look);U.uHd.value.set(0,0,0,0);U.uF3.value.y=0;
  const m=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x161616,shininess:16,side:THREE.DoubleSide}),{photo:'own',photoL:'bare',key:'cbody',beam:false,noFlip:true,uniforms:{...ROOMLIT,...U},
    vert:FOLK_VARY+'varying vec3 vPC,vWN,vBr;attribute vec3 aR;attribute vec3 aC;uniform vec4 uF0,uF1,uF2,uF3,uHd;uniform vec3 uHr,uSk,uBr;uniform mat4 uT;uniform mat4 uBd[14];uniform float uWi;',
    vertMain:'vD0=uF0;vD1=uF1;vD2=uF2;vMSm=uF3.x;if(uWi>.001&&aC.x>2.5&&aC.y>.5&&aC.y<3.5)transformed+=normal*uWi*.0042*(1.-smoothstep(1.20,1.36,aR.y))*(sin(aR.y*64.+aR.z*38.-uTime*46.)+.7*sin(aR.y*27.+aR.x*41.-uTime*31.));vK=vec4(aC.x,aC.y,uF3.y,uF3.z);vHr=uHr;vSk=uSk;vR=aR;vPC=color;vBr=uF3.w>.5?uBr:uHr;vec3 nB=objectNormal;if(aC.z>1.5){float z=aC.z-2.,b=floor(z*.5+.001),f=clamp((z-b*2.)/.98,0.,1.)*6.,s=min(floor(f),5.);int i=int(s)+int(b)*7;f-=s;vec4 v=vec4(transformed,1.);transformed=mix((uBd[i]*v).xyz,(uBd[i+1]*v).xyz,f);nB=normalize(mix(mat3(uBd[i])*nB,mat3(uBd[i+1])*nB,f));}else if(aC.z>0.)transformed=mix(transformed,(uT*vec4(transformed,1.)).xyz,aC.z);vWN=mat3(modelMatrix)*nB;',
    /* a limb that's been put away */vertEnd:'{float l=aC.y;if(l>.5&&l<1.5&&uHd.x>.5||l>2.5&&l<3.5&&uHd.y>.5||l>4.5&&l<8.5&&uHd.w>.5||aC.z<-.5&&(l<6.?uHd.z>.5&&uHd.z<1.5||uHd.z>2.5:uHd.z>1.5))gl_Position=vec4(2.,2.,2.,1.);}',
    frag:ROOM_DECL+'varying vec3 vBr;uniform vec4 uX;uniform float uFr;'+CB_PAINT(),color:'diffuseColor.rgb=folkCol();',emissive:'{vec3 fn=folkN();if(!gl_FrontFacing)fn=-fn;normal=normalize((viewMatrix*vec4(fn,0.)).xyz);}'+BEAM_SOFT+ROOM_SOFT});Object.defineProperty(m.userData,'U',{value:U});return m;}   /* hidden, or clone() would try to write it all down */
const cbSkinM=m=>{if(m.userData.s)return m.userData.s;const q=m.clone();q.onBeforeCompile=m.onBeforeCompile;q.customProgramCacheKey=()=>'cbodyS';q.skinning=true;Object.defineProperty(m.userData,'s',{value:q});return q;};
/* ---- on a courier ---- */
const _cbQ=new THREE.Quaternion(),_cb0=new THREE.Vector3(),_cb1=new THREE.Vector3(),_cb2=new THREE.Vector3(),_cbM=new THREE.Matrix4();
/* the rider and the walker share one paint, so only whichever's on show has a say in it */
const cbSeen=c=>{for(let o=c.g;o;o=o.parent)if(!o.visible)return false;return true;};
/* a skeleton reckoned from where its mesh is, not from the middle of the world: 28 km out the graphics card can't tell one millimetre from the next few, and
   everybody's jacket shivered. mesh: any one of those hung on it, as long as they all stand in the same place */
function nearSkel(mesh,sk){const I=new THREE.Matrix4(),M=new THREE.Matrix4();mesh.bindMode='detached';mesh.bindMatrixInverse.identity();sk.update=function(){I.copy(mesh.matrixWorld).invert();const B=this.bones,V=this.boneInverses,A=this.boneMatrices;for(let i=0;i<B.length;i++){M.multiplyMatrices(I,B[i].matrixWorld).multiply(V[i]);M.toArray(A,i*16);}if(this.boneTexture)this.boneTexture.needsUpdate=true;};}
function cbHang(c){const fa=c.cbF=[new THREE.Object3D(),new THREE.Object3D()];c.g.add(...fa);const b=c.body=new THREE.SkinnedMesh(CB_NOG,courierMat);b.frustumCulled=false;b.userData.k='body';c.g.add(b);
  /* the forearm turns with the elbow and never twists, or the sleeve would wring itself out */
  const up=b.updateMatrixWorld;b.updateMatrixWorld=function(f){for(const i of[0,1]){const u=c.ua[i],w=c.fa[i],l=ARM[1]*w.scale.y;_cb0.set(0,-1,0).applyQuaternion(u.quaternion);_cb1.set(0,-1,0).applyQuaternion(w.quaternion);_cb2.set(0,0,-1).applyQuaternion(u.quaternion).applyQuaternion(_cbQ.setFromUnitVectors(_cb0,_cb1));_ce.copy(w.position);_cb0.copy(_cb1).multiplyScalar(l).add(_ce);layLimb(fa[i],_ce,_cb0,ARM[1],_cb2);fa[i].scale.x=w.scale.x;fa[i].scale.z=w.scale.z;fa[i].updateMatrix();fa[i].matrixWorld.multiplyMatrices(c.g.matrixWorld,fa[i].matrix);}
    if(cbSeen(c))c.kit.mat.userData.U.uHd.value.set(c.ua[0].visible?0:1,c.ua[1].visible?0:1,(c.sh[0].visible?0:1)+(c.sh[1].visible?0:2),c.pelvis.visible?0:1);this.visible=c.torso.visible;up.call(this,true);};
  if(c.face){const F=c.face,uf=F.updateMatrixWorld;F.updateMatrixWorld=c.helmet.updateMatrixWorld=function(f){const U=c.kit.mat.userData.U;if(!cbSeen(c))return uf.call(this,f);if(this===F)U.uF3.value.y=c.shut.visible&&this.visible?1:0;
    /* plaits hang from the head but rest on your back */
    if(this.visible){c.torso.updateMatrix();c.head.updateMatrix();U.uT.value.copy(c.head.matrix).invert().multiply(c.torso.matrix).multiply(CB_HT);cbSwing(c,this);}uf.call(this,f);};}}
/* the beads: the first one is on your head, the rest would like to lie where they were drawn, on your chest or down your back, and follow when they can. They swing when you stop, stream
   when you ride, keep their length and stay outside your clothes */
const _pltH=new THREE.Matrix4(),_pltT=new THREE.Matrix4(),_pltI=new THREE.Matrix4(),_pltTi=new THREE.Matrix4(),_pltA=new THREE.Vector3(),_pltB=new THREE.Vector3(),_pltC=new THREE.Vector3(),_pltD=new THREE.Vector3(),_pltQh=new THREE.Quaternion(),_pltQt=new THREE.Quaternion(),_pltQ=new THREE.Quaternion(),_pltR=new THREE.Quaternion(),_pltS=new THREE.Vector3(),_pltM=new THREE.Matrix4();
function cbSwing(c,F){let g=null;for(const m of F.children)if(m.visible&&m.geometry&&m.geometry.userData.brd)g=m.geometry;if(!g)return;const L=g.userData.brd,N=CB_BN,U=c.kit.mat.userData.U.uBd.value,now=FX.time.value;c.g.updateWorldMatrix(true,false);
  _pltH.multiplyMatrices(c.g.matrixWorld,c.head.matrix);_pltT.multiplyMatrices(c.g.matrixWorld,c.torso.matrix).multiply(CB_HT);_pltI.copy(_pltH).invert();_pltTi.copy(_pltT).invert();_pltH.decompose(_pltA,_pltQh,_pltS);_pltT.decompose(_pltA,_pltQt,_pltB);
  let S=c.brd;const dt=S?now-S.t:0,fresh=!S||S.g!==L||dt<0||dt>.5;if(fresh)S=c.brd={g:L,t:now,b:L.map(R=>R.map(()=>({x:new THREE.Vector3(),v:new THREE.Vector3(),g:new THREE.Vector3()})))};S.t=now;
  /* sitting in something that moves, or walking about in it (nobody runs this fast): your hair goes along with it, and there's no wind in there. The rides have their own */
  {const M=c.g.matrixWorld,e=M.elements;if(S.m&&!fresh&&dt>1e-5&&c.onFoot&&performance.now()-(c.rideT||-1e9)>400&&(c.sit||Math.hypot(e[12]-S.m.elements[12],e[14]-S.m.elements[14])/dt>6.5)){_pltM.copy(S.m).invert().premultiply(M);_pltQ.setFromRotationMatrix(_pltM);for(const B of S.b)for(const b of B){b.x.applyMatrix4(_pltM);b.g.applyMatrix4(_pltM);b.v.applyQuaternion(_pltQ);}}(S.m||(S.m=new THREE.Matrix4())).copy(M);}
  L.forEach((R,j)=>{const B=S.b[j],goal=(i,o)=>{const w=smooth(0,.62,i/N);_pltA.copy(R[i]).applyMatrix4(_pltH);_pltB.copy(R[i]).applyMatrix4(_pltT);return o.lerpVectors(_pltA,_pltB,w);};goal(0,_pltC);
    const jump=fresh||_pltC.distanceToSquared(B[0].g)>2.5;if(jump)for(let i=0;i<=N;i++){goal(i,B[i].g);B[i].x.copy(B[i].g);B[i].v.set(0,0,0);}
    else if(dt>1e-5){const n=Math.min(6,Math.ceil(dt/.0112)),h=dt/n,G=[];for(let i=0;i<=N;i++)G.push([B[i].g.clone(),goal(i,new THREE.Vector3())]);
      /* leaning over the tank, down isn't along your front any more */_pltD.set(0,-1,0).applyQuaternion(_pltQt);const gx=-_pltD.x*5.5,gy=(-1-_pltD.y)*5.5,gz=-_pltD.z*5.5,sg=R[N].z<0?-1:1;
      /* most of it comes along with you: nobody's hair takes being stopped dead as hard as this would */
      for(let s=1;s<=n;s++){B[0].x.lerpVectors(G[0][0],G[0][1],s/n);for(let i=1;i<=N;i++){const b=B[i],u=i/N,k=lerp(190,30,smooth(0,.75,u)),d=lerp(17,4.6,smooth(0,.75,u));_pltA.lerpVectors(G[i][0],G[i][1],s/n);_pltB.subVectors(G[i][1],G[i][0]).divideScalar(dt);const sp=_pltB.length(),go=1-Math.min(.22,(sg<0?1.2:1.7)/(sp+.01)),wd=sp>7&&sg>0?-Math.min(9,.007*sp*sp)*u/sp*(1+.35*Math.sin(now*11+i*1.3+j)):0;
            b.v.x+=(k*(_pltA.x-b.x.x)-d*b.v.x+gx*u+wd*_pltB.x)*h;b.v.y+=(k*(_pltA.y-b.x.y)-d*b.v.y+gy*u+wd*_pltB.y+(wd?1.2*Math.sin(now*7+i)*u:0))*h;b.v.z+=(k*(_pltA.z-b.x.z)-d*b.v.z+gz*u+wd*_pltB.z)*h;b.x.addScaledVector(_pltB,go*h);_pltC.copy(b.x);b.x.addScaledVector(b.v,h);
            /* rope bends, it doesn't fold: each bead leans towards the middle of its neighbours, give or take the curve it was drawn with */if(i<N){_pltA.addVectors(R[i-1],R[i+1]).multiplyScalar(.5).sub(R[i]).multiplyScalar(-.7*_pltS.x).applyQuaternion(_pltQ.copy(_pltQh).slerp(_pltQt,.5));_pltA.addScaledVector(B[i-1].x,.5).addScaledVector(B[i+1].x,.5);b.x.lerp(_pltA,.30);}
            /* its length */const len=R[i].distanceTo(R[i-1])*_pltS.x;_pltA.subVectors(b.x,B[i-1].x);const q=_pltA.length()||1e-4;b.x.copy(B[i-1].x).addScaledVector(_pltA,len/q);
            /* and outside what you're wearing */{/* and it's heavy: it won't stand on end */const T=B[0].x.y+.02-len*i*.35;if(b.x.y>T&&sp<14)b.x.y=T;}if(i>1){/* where your clothes were at this moment, not at the end of the frame */_pltB.subVectors(G[0][1],G[0][0]).multiplyScalar(1-s/n);_pltA.copy(b.x).add(_pltB).applyMatrix4(_pltTi);const z=R[i].z-sg*.010;if((_pltA.z-z)*sg<0){_pltA.z=z;b.x.copy(_pltA).applyMatrix4(_pltT).sub(_pltB);}}
            b.v.subVectors(b.x,_pltC).divideScalar(h);if(b.v.lengthSq()>16)b.v.setLength(4);}}
      for(let i=0;i<=N;i++)B[i].g.copy(G[i][1]);}
    for(let i=0;i<=N;i++){const a=Math.max(0,i-1),e=Math.min(N,i+1);_pltQ.copy(_pltQh).slerp(_pltQt,smooth(0,.62,i/N));_pltA.subVectors(R[e],R[a]).normalize().applyQuaternion(_pltQ);_pltB.subVectors(B[e].x,B[a].x).normalize();if(i)_pltQ.premultiply(_pltR.setFromUnitVectors(_pltA,_pltB));
      _pltM.compose(B[i].x,_pltQ,_pltS);_pltC.copy(R[i]).negate();_pltM.multiply(_pltI2.makeTranslation(_pltC.x,_pltC.y,_pltC.z));U[j*7+i].multiplyMatrices(_pltI,_pltM);}});}
const _pltI2=new THREE.Matrix4();
const CB_HT=new THREE.Matrix4().makeTranslation(0,.632,-.02);   /* where the head is on the trunk, standing up straight */
function cbDress(c){const k=c.kit,b=c.body;if(!b)return;b.material=cbSkinM(k.mat);b.bind(new THREE.Skeleton([c.pelvis,c.torso,c.ua[0],c.ua[1],c.cbF[0],c.cbF[1],c.th[0],c.th[1],c.sh[0],c.sh[1]],cbInv(k.look)),_cbM.identity().clone());nearSkel(b,b.skeleton);
  if(c.face){for(const g of[c.face,c.helmet])for(const m of g.children)if(m.userData.k==='face'||m.userData.k==='under')m.material=k.mat;c.shut.geometry=CB_NOG;}}
/* the skinned mesh as it stands: an ordinary geometry, in the world */
function cbStill(m){m.updateMatrixWorld(true);m.skeleton.update();const g=new THREE.BufferGeometry(),s=m.geometry.attributes,n=s.position.count,P=new Float32Array(n*3),N=new Float32Array(n*3),v=new THREE.Vector3(),w=new THREE.Vector3(),q=new THREE.Vector3(),B=m.skeleton.bones.map((b,i)=>new THREE.Matrix4().multiplyMatrices(b.matrixWorld,m.skeleton.boneInverses[i])),nm=B.map(b=>new THREE.Matrix3().setFromMatrix4(b));
  for(let i=0;i<n;i++){v.set(0,0,0);w.set(0,0,0);for(let k=0;k<4;k++){const a=s.skinWeight.array[i*4+k],b=s.skinIndex.array[i*4+k];if(!a)continue;v.addScaledVector(q.fromBufferAttribute(s.position,i).applyMatrix4(B[b]),a);w.addScaledVector(q.fromBufferAttribute(s.normal,i).applyMatrix3(nm[b]),a);}w.normalize();P.set([v.x,v.y,v.z],i*3);N.set([w.x,w.y,w.z],i*3);}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',s.color.clone());g.setIndex(m.geometry.index.clone());return g;}
/* ---- heads ---- */
function cbFaceJS(p,f){const{ss,g2}=folkKit().T;let[x,y,z]=p;x*=1+(f.fw||0)*.065*ss(.085,.030,y);const s=x<0?-1:1,ax=Math.abs(x),fr=ss(.03,-.05,z);x*=1+(f.jaw-.5)*.36*ss(.030,-.095,y);x*=1+(f.cheek-.5)*.07*g2((y+.045)/.055);
  const n=g2(ax/.0165)*ss(-.052,-.034,y)*ss(.022,-.028,y)*ss(-.070,-.090,z);z-=(f.nose-.45)*.022*n;y-=(f.nose-.5)*.009*n;x*=1+(f.nw-.5)*.95*n;z-=(f.tilt-.5)*.012*g2((y-.026)/.012)*g2(ax/.045)*fr;y-=(f.chin-.5)*.030*ss(-.050,-.100,y);z-=(f.chin-.5)*.010*ss(-.075,-.100,y)*fr;x+=s*f.age*.0015*g2((ax-.044)/.018)*g2((y+.078)/.018)*fr;return[x,y,z];}
const cbDense=(a,k)=>{const r=[];a.forEach((v,i)=>{if(i)for(let j=1;j<k;j++)r.push(lerp(a[i-1],v,j/k));r.push(v);});return r;};
/* the bare head, twice as fine as a townsperson's. Kept, since only the dials change it */
let _cbH=null;function cbSkull(){if(_cbH)return _cbH;const K=folkKit().T,{HEAD,HC,ray,sph,grad,ss,mix}=K,A=cbDense(K.HAZ,2),az=A.slice(1).reverse().map(v=>-v).concat(A).map(v=>v*Math.PI/180),R=cbDense(K.HEL,2).map(e=>az.map(a=>{const d=sph(a,e*Math.PI/180),r=ray(HEAD,HC,d),p=[HC[0]+d[0]*r,HC[1]+d[1]*r,HC[2]+d[2]*r];return{p,n:grad(HEAD,...p,mix(.0055,.011,ss(.018,.034,Math.abs(p[0]))*ss(.030,-.005,p[1])*ss(.02,-.03,p[2])))};}));
  const P=[],N=[],I=[],n=az.length;for(const r of R)for(const q of r){P.push(q.p);N.push(q.n);}for(let j=0;j<R.length-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;I.push(a,a+n,a+n+1,a,a+n+1,a+1);}
  const ears=[];for(const s of[-1,1]){const t=new Tint(),E=(u,v,o)=>{const a=v*6.283185,r=Math.sqrt(u),y=-.006+Math.cos(a)*r*.0215,z=.011+Math.sin(a)*r*.0150*(1+.18*Math.cos(a))+(y+.006)*.25;return[s*(.0750+.195*z+o*.72),y,z];};pkSheet(t,[[0,.0060],[.30,.0060],[.55,.0070],[.80,.0125],[1.0,.0095],[.72,-.012]].map(([u,o])=>{const r=[];for(let i=0;i<=14;i++)r.push(E(u,-s*(i%14)/14,o));return r;}).reverse(),C_SKIN);ears.push(t);}
  for(const t of ears){const o=P.length;for(let i=0;i<t.k;i++){P.push([t.p[i*3],t.p[i*3+1],t.p[i*3+2]]);N.push([t.n[i*3],t.n[i*3+1],t.n[i*3+2]]);}for(const i of t.i)I.push(o+i);}return _cbH={P,N,I};}
/* the cuts that are done afresh. The rest are the old ones, let out to fit and painted as hair. mode: bare, cap, lid (under an open helmet), tails (a full one) */
const CB_CUT={crop:'short',swept:'short',quiff:'quiff',bob:'bob',straight:'long',tail:'back',bun:'back',plaits:'back',longplaits:'back',yplait:'plaited',fish:'plaited'};
function cbHair(p,cut,H,mode,fem){const K=folkKit().T,{ss,mix,HEAD,ray,sph}=K,name=CB_CUT[cut],lid=mode==='lid'||mode==='tails',pl=cut==='plaits'||cut==='longplaits';if(!name||mode==='cap'&&!pl||lid&&!pl)return false;
  const T=C=>C,b={i:p.i,get k(){return p.k;},tone:()=>p.tone(H),v:(...a)=>p.v(...a)};
  if(!lid){const Q=K.HAIR[pl&&mode!=='cap'?'plaited':name],part=pl?t0=>(A,y,s,rs,P_,a,v)=>t0(A,y,s,rs,P_,a,v)-.0085*K.g2(a/.075)*ss(1.05,.9,v)*ss(0,.1,v):t0=>t0;p.tone(H);
    if(mode==='cap')K.shell(b,{vs:cbDense(K.VS,2),line:K.lineF,na:44,t:(A,y,s,rs,P_,a,v)=>ss(0,.30,v)*.0095+.0009});
    else K.shell(b,{...Q,ys:Q.ys&&cbDense(Q.ys,2),vs:Q.vs&&cbDense(Q.vs,3),line:fem?K.lineF:K.lineM,na:52,ne:14,t:part(Q.t)});
    if(name==='short'){const sw=cut==='swept'?-.62:-.30;for(const[a0,w,lo,h,k]of[[.50,.26,.062,.017,1],[-.66,.24,.057,.016,.7],[.22,.30,.055,.020,1.1],[-.40,.28,.053,.020,.9],[-.10,.32,.050,.023,1.1]])pkPatch(p,(u,v)=>{const wd=w*Math.pow(Math.sin(Math.PI*(.02+.62*v)),.75),A=a0+sw*k*(1-v)*(1-v)+u*wd,y=mix(lo,.106,v),r=ray(HEAD,[0,y,.006],sph(A,0)),q=mix(.0045,h,ss(0,.7,v))*(1-.62*u*u)-.012*ss(.78,1,v)+.0012*Math.sin(u*7+a0*9)*v;return[Math.sin(A)*(r+q),y+.012*Math.sin(Math.PI*v),.006-Math.cos(A)*(r+q)];},10,12,H);}
    if(name==='long'||name==='back'&&!pl&&cut!=='bun')for(const s of name==='long'?[-1,1]:[])pkPatch(p,(u,v)=>{const A=s*.62+.10+s*.30*(1-v)*(1-v)+u*.34*Math.pow(Math.sin(Math.PI*(.02+.62*v)),.75),y=mix(.030,.106,v),r=ray(HEAD,[0,y,.006],sph(A,0)),q=mix(.0045,.021,ss(0,.7,v))*(1-.62*u*u)-.012*ss(.78,1,v);return[Math.sin(A)*(r+q),y+.012*Math.sin(Math.PI*v),.006-Math.cos(A)*(r+q)];},8,10,H);
    if(cut==='tail'){pkSheet(p,[[-.235,.004,.004,.128],[-.200,.018,.015,.134],[-.140,.030,.025,.144],[-.075,.034,.029,.150],[-.015,.031,.027,.146],[.028,.022,.021,.128],[.050,.008,.008,.106]].map(([y,w,d,z],j)=>pkRing(16,y,w,d,d,.005*Math.sin(j*1.9),z)),H);pkSheet(p,[[.012,.0275,.0250],[.026,.0260,.0245]].map(([y,w,d])=>pkRing(14,y,w,d,d,0,.140-y*.4)),C_ORG);}
    if(cut==='bun'){pkBall(p,0,.150,.030,.044,.040,.044,20,12,H);pkSheet(p,[[.112,.030],[.124,.034]].map(([y,w])=>pkRing(16,y,w,w,w,0,.030)),C_ORG);}}
  /* one plait: the shell above, and only the plait itself from where the cut was first drawn */
  if(name==='plaited'){const no=()=>{},H2=H.clone().multiplyScalar(.86),o={top:no,fringe:no,cur:no,bump:()=>no,H,H2,H3:H,bare:true,lid:false,F:-Math.PI/2,L:fem?LINE_F:LINE_M,fem,shell:true};winterHair(p,cut,o)||natHair(p,cut,o);}
  if(pl){const long=cut==='longplaits',L=lid?[[.066,-.085,.040],[.092,-.125,.014],[.104,-.165,-.036],[.100,-.215,-.082]]:[[.056,-.022,.070],[.084,-.066,.062],[.104,-.124,.012],[.100,-.185,-.076]],E=long?[[.090,-.255,-.112],[.082,-.330,-.114]]:[],Z=L.concat(E);for(const s of[-1,1]){const n=Z.length-1,at=v=>{const t=clamp(v*n,0,n-1e-6),i=t|0,f=t-i,a=Z[Math.max(0,i-1)],b=Z[i],c=Z[i+1],d=Z[Math.min(n,i+2)];return[0,1,2].map(k=>(k?1:s)*.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f));};
      nsBraid(p,at,long?lid?13:18:lid?8:11,v=>.0305*(1-.30*v),H,H.clone().multiplyScalar(.90));const e=at(1),tie=long?new THREE.Color(.62,.14,.17):C_ORG;pkTube(p,at(.965),[e[0],e[1]-.006,e[2]],.0185,.0185,12,tie);pkSheet(p,[[-.060,.002],[-.036,.021],[-.014,.020],[0,.010]].map(([y,w])=>pkRing(12,e[1]+y,w,w,w,e[0],e[2])),H);
      if(long)for(const u of[-1,1])pkBall(p,e[0]+u*.017,e[1]+.002,e[2]-.012,.013,.009,.006,9,6,tie);}}
  return true;}
/* capC: the colour of a courier cap. Everything's made at the old head's size and let out at the end, so hats and glasses need nothing new */
/* how far a colour is from this hair, or from the darker and lighter locks that are cut from it */
function cbHue(c,H){let b=9;for(const k of[.74,.80,.84,.88,.94,1,1.06]){const d=Math.abs(c[0]-H.r*k)+Math.abs(c[1]-H.g*k)+Math.abs(c[2]-H.b*k);if(d<b)b=d;}for(const t of[.05,.10,.15,.2]){const d=Math.abs(c[0]-H.r-(1-H.r)*t)+Math.abs(c[1]-H.g-(.95-H.g)*t)+Math.abs(c[2]-H.b-(.85-H.b)*t);if(d<b)b=d;}return b;}
/* what a corner is (aC.x) is a number, and between a 0 and a 2 there's a 1, which is a face. So no triangle may be two things at once:
   one that is gets corners of its own */
function cbPure(g){const K=g.attributes.aC,I=g.index&&g.index.array;if(!K||!I)return g;const kd=i=>Math.round(K.getX(i)),n=K.count,add=[],kk=[],ix=Array.from(I);
  for(let t=0;t<ix.length;t+=3){const k=[kd(ix[t]),kd(ix[t+1]),kd(ix[t+2])];if(k[0]===k[1]&&k[1]===k[2]||Math.min(...k)>2)continue;const w=k.includes(2)?0:k.includes(1)?1:Math.max(...k);for(let j=0;j<3;j++)if(k[j]!==w){add.push(ix[t+j]);kk.push(w);ix[t+j]=n+add.length-1;}}
  if(!add.length)return g;for(const name in g.attributes){const a=g.attributes[name],s=a.itemSize,A=new a.array.constructor((n+add.length)*s);A.set(a.array);add.forEach((v,q)=>{for(let j=0;j<s;j++)A[(n+q)*s+j]=a.array[v*s+j];if(name==='aC')A[(n+q)*s]=kk[q];});g.setAttribute(name,new THREE.BufferAttribute(A,s,a.normalized));}
  g.setIndex(ix);return g;}
const _cbHr=new Map();
/* ---- plaits that hang ----
   Whoever draws a plait says so first (cbBraidAt), with the line it follows. For the cuts in CB_SWING each corner from there on is given its place along it (aC.z: 2 and up for the first,
   4 and up for the second), the line itself is kept with the geometry, and the shader hangs it on a string of seven beads that's worked out in cbSwing */
const CB_SWING=new Set(['plaits','longplaits','fish','yplait']),CB_BN=6;let _cbBr=[];
function cbBraidAt(p,at){_cbBr.push({k:p.k,at});}
/* how far along one of them a corner is, 0 to 1 */
function cbAlong(at,q){let b=0,bd=9;const D=v=>{const a=at(v);return(a[0]-q[0])**2+(a[1]-q[1])**2+(a[2]-q[2])**2;};for(let i=0;i<=24;i++){const d=D(Math.min(.9999,i/24));if(d<bd){bd=d;b=i/24;}}for(let s=.02;s>.002;s*=.5)for(const v of[b-s,b+s])if(v>=0&&v<1){const d=D(v);if(d<bd){bd=d;b=v;}}return b;}
function headGeo(look,capC,mode){const f=cbFace(look),K=folkKit().T,fem=look[0]===1,tails=mode==='tails',cut=CUTS[look[5]].k,out={P:[],N:[],C:[],R:[],K:[],I:[]},put=(p,n,c,r,k,h)=>{out.P.push(p[0]*FHS,p[1]*FHS+.007,p[2]*FHS);out.N.push(...n);out.C.push(...c);out.R.push(...r);out.K.push(k,9,h||0);};
  if(mode==='shut')return CB_NOG.clone();
  if(!tails){const S=cbSkull(),fn=q=>cbFaceJS(q,f),sk=[C_SKIN.r,C_SKIN.g,C_SKIN.b];S.P.forEach((q,i)=>{const[a,n]=cbNrm(fn,q,S.N[i],.002);put(a,n,sk,q,1);});out.I=S.I.slice();}
  const soft={hair:(p,c,H,m)=>cbHair(p,c,H,tails?'tails':m,fem)};let p;if(tails){_cbBr=[];p=new Tint();soft.b0=soft.h0=0;const H=new THREE.Color(HUES[look[6]].c);if(!HELMETS[look[4]].nohair&&!cbHair(p,cut,H,'tails',fem))hairOn(p,cut,H,fem,'lid');soft.h1=p.k;}
  else{/* the hair doesn't mind what the face is doing: the last few are kept, for the sliders */const id=[look[0],look[5],look[6],look[7],look[8],look[12],look[13],capC,mode,mode==='lid'?look[4]:0].join();let h=_cbHr.get(id);if(!h){_cbBr=[];h=[headGeoOld(look,capC,mode==='lid'?'lid':mode,soft),soft.b0,soft.h0,soft.h1,_cbBr,(CAPS[look[8]]||{}).k==='ykpin'?soft.c0:1e9];if(_cbHr.size>5){const q=_cbHr.keys().next().value;_cbHr.get(q)[0].dispose();_cbHr.delete(q);}_cbHr.set(id,h);}p=h[0];[soft.b0,soft.h0,soft.h1]=[h[1],h[2],h[3]];_cbBr=h[4];soft.c0=h[5];}
  const src=p.p?{p:p.p,n:p.n,c:p.c,i:p.i,k:p.k}:{p:p.attributes.position.array,n:p.attributes.normal.array,c:p.attributes.color.array,i:p.index.array,k:p.attributes.position.count},o=out.P.length/3,HU=new THREE.Color(HUES[look[6]].c),fresh=CB_CUT[cut]&&(mode==='bare'||/plaits/.test(cut)),pl=/plaits/.test(cut),brd=CB_SWING.has(cut)?_cbBr.filter(b=>b.k>=soft.h0&&b.k<soft.h1).slice(0,2):[];
  for(let v=0;v<src.k;v++){let q=[src.p[v*3],src.p[v*3+1],src.p[v*3+2]],n=[src.n[v*3],src.n[v*3+1],src.n[v*3+2]];const c=[src.c[v*3],src.c[v*3+1],src.c[v*3+2]],hair=v>=soft.h0&&v<soft.h1||v>=soft.c0/* a pin goes wherever the hair it's in goes */,beard=v>=soft.b0&&v<soft.h0,d=cbHue(c,HU);
    /* the old head was a shade narrower; hats go outside the hair */
    const g=hair?fresh?1:1.045:beard?1:1.05;q=[q[0]*g,q[1]*(hair||beard?1:1.02),q[2]*(hair&&fresh||beard?1:q[2]<0&&!hair?1.03:1.03)];
    if(beard){const[a,m]=cbNrm(z=>cbFaceJS(z,{...f,chin:(f.chin+.5)/2}),q,n,.002);q=a;n=m;}
    const isH=(hair||beard)&&d<.09;let h=0;if(hair&&v<soft.h1)for(let j=brd.length-1;j>=0;j--)if(v>=brd[j].k){h=2+j*2+.98*cbAlong(brd[j].at,[src.p[v*3],src.p[v*3+1],src.p[v*3+2]]);break;}put(q,n,c,q,isH?2:0,h);}
  for(let i=0;i<src.i.length;i++)out.I.push(o+src.i[i]);
  const g=new THREE.BufferGeometry(),F=(a,s)=>new THREE.Float32BufferAttribute(a,s);g.setAttribute('position',F(out.P,3));g.setAttribute('normal',F(out.N,3));g.setAttribute('color',F(out.C,3));g.setAttribute('aR',F(out.R,3));g.setAttribute('aC',F(out.K,3));g.setIndex(out.I);if(brd.length)g.userData.brd=brd.map(b=>Array.from({length:CB_BN+1},(_,i)=>{const q=b.at(Math.min(.9999,i/CB_BN)),s=fresh?1:1.045;return new THREE.Vector3(q[0]*s*FHS,q[1]*FHS+.007,q[2]*(fresh?1:1.03)*FHS);}));return cbPure(g);}
/* a face or a figure being changed while the clothes stay as they are: quick enough to follow a slider. False if it'd like to be asked again next frame */
let _cbT=0;function cbTune(c,look){const k=c.kit,a=k.look,A=dialsOf(a),B=dialsOf(look),ch=ks=>ks.some(q=>A[q]!==B[q]),U=k.mat.userData.U,body=ch(['wt','sh','tum','hip']),face=ch(['fw','jaw','chin','cheek','nose','nw','age']),now=performance.now();
  if(body&&now-_cbT<70)return false;k.look=look.slice();cbDial(U,look);
  skinTo(look[12]);if(face){const col=k.capC;for(const[g,m]of[['face',look[8]&&!CAPS[look[8]].bare?'cap':'bare']]){k.G[g].dispose();k.G[g]=headGeo(look,col,m);}if(k.open){k.G.under.dispose();k.G.under=headGeo(look,col,'lid');}}
  if(body){const P_=k.parts||(k.parts=(()=>{const o={};for(const q of CB_PARTS)o[q]=courierGeo(q,look);return o;})());k.G.body.dispose();k.G.body=cbBody(look,P_,c.fp);if(k.G.bag){k.G.bag.dispose();k.G.bag=null;}}
  skinTo(LOOK[12]);dressCourier(c,k);_cbT=performance.now();return true;}
