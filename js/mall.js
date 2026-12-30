/* ---------- Aldgate Shopping Centre ----------
   A long glass-roofed arcade behind a front of seventies concrete with a round glass corner, in the middle of Aldbury: clothes and helmets by the door, then the barber and Aldmoor Bank, the
   Aldbury Café and Pixel Pit Games, and The Royal Fleapit across the far end (cinema.js). It has a shell of its own (makeShell
   skips it); towns.js picks the spot. Local axes as in buildings.js: the door is at +z, x runs to the right from outside, and
   the building goes back to z=-56. The inside is lit in stretches, each with its own mesh, so no pixel has to count every lamp. */
const MALL_LAMPS=[[0,4.4,9.6,1.15],[0,4.4,4.6,1.15],[0,4.4,-.6,1.15],[-3.3,3.4,-8.2,1.1],[3.3,3.4,-8.2,1.1],[-8.4,3.6,8.6,1.1],[-13.6,3.6,8.6,1.0],[-8.4,3.6,2.4,1.1],[-13.6,3.6,2.4,1.0],[-11,3.6,-3.4,1.2],[8.4,3.6,8.6,1.1],[13.6,3.6,8.6,1.0],[8.4,3.6,2.4,1.1],[13.6,3.6,2.4,1.0],[11,3.6,-3.4,1.2]];
const MALL_LAMPS2=[[0,4.4,-3.4,.9],[0,4.4,-7.6,1.15],[0,4.4,-13.2,1.15],[0,4.4,-18.8,1.15],[0,4.4,-24.4,1.15],[-8,3.4,-8.6,1.1],[-9.6,3.4,-13.8,1.1],[8.4,3.6,-8.6,1.05],[8.4,3.6,-14.8,1.05],[13.6,3.6,-11.7,1.1],[-8.4,3.6,-20.2,1.05],[-8.4,3.6,-26.2,1.05],[-13.4,3.6,-23.2,1.1],[9.4,3.6,-20.6,.75],[12.4,3.6,-25.8,.75]];
const mallMat_=(lamps,back)=>{const m=roomMat({amb:0x8a8680,lamp:0xffeed8,lamps});
  for(const[a,b]of[['vec3(k==0?-5.:5.,1.9,6.9)','vec3(k==0?-11.:11.,1.9,11.6)'],['abs(abs(p.x)-5.)','abs(abs(p.x)-11.)'],['smoothstep(3.1,3.6,p.z)*smoothstep(6.4,6.,p.z)','smoothstep(8.1,8.6,p.z)*smoothstep(11.4,11.,p.z)'],['8.62-abs(p.x)','16.62-abs(p.x)'],['6.66-abs(p.z)','11.62-p.z'],['*(1.-uNight)*.95*nl','*(1.-uNight)*'+(back?'0.':'.95')+'*nl'],['4.2-p.y','5.4-p.y'],
    ['/* corners and undersides','if(abs(p.x)<5.6&&p.z>-28.7)L+=vec3(.9,.95,1.)*(1.-uNight)*(.16+.42*max(n.y,0.));   /* the glass roof */\n   /* corners and undersides']]){if(!m.fragmentShader.includes(a))console.warn('mall shader',a);m.fragmentShader=m.fragmentShader.replace(a,b);}return m;},mallMat=mallMat_(MALL_LAMPS),mallMat2=mallMat_(MALL_LAMPS2,true);
const MALLS=[],mallJobs=[];
/* which shop you're standing in */
function mallSpot(){const sh=P.inside;if(!sh||sh.type!=='mall')return null;const[x,z]=toLocal(sh,FT.x,FT.z);
  if(z<-28.9)return cineSpot(x,z);
  if(z>-6&&(x>-11.7&&x<-8&&z<-3||x>-7&&x<-5.3&&Math.abs(z-8.9)<1))return'wardrobe';   /* the changing rooms, and the long mirror */
  if(z>-6)return x<-5.3?'clothes':x>5.3?'helmets':Math.abs(x-4.6)<1&&z<-3.9?'cash':null;
  if(z>-17.5)return x<-5.3?'barber':x>5.3?'bank':x>3.6&&z>-6.6?'cash':null;
  return x>11.6?'games':x<-10.7?'cafe':null;}
const MALLSAY={wardrobe:'E: Go in and change',clothes:'E: Try on some clothes',helmets:'E: Try on a helmet',barber:'E: Sit down for a haircut',bank:'E: Speak to the bank',cash:'E: Use the cash machine',games:'E: Browse games',cafe:'E: Order at the counter'};
const mallPrompt=s=>MALLSAY[s]||cinePrompt(s);
function mallUse(s){if(!s)return;if(s==='bank')bankMenu();else if(s==='games')gamesMenu();else if(s==='cafe')cafeMenu('Aldbury Café');else if(s==='cash'){sfx('indicator-tick',.6);toast('Balance: £'+Math.floor(P.cash)+(P.loan>0?'. Loan: £'+Math.ceil(P.loan)+' to pay back':''),'Please take your card');}else if(SHOPFRONT[s])openStyle(s);else cineUse(s);}

function makeMall(r){
  const HW=17,HD=12,HB=56,BZ=37.5,HT=8.7,VE=-28.6,IH2=4.6,iw=HW-.37,id=HD-.37,SF=5.5,g=new THREE.Group(),rn=mulberry(1887);g.position.set(r.x,r.y,r.z);g.rotation.y=Math.atan2(r.ox,r.oz);scene.add(g);
  const C=h=>new THREE.Color(h),stone=C(0xb3ab9c),stone2=C(0x857e73),brick=C(1,1,1).setRGB(1,1,1),frame=C(0x1f4a44),slate=C(0x55534f),brass=0xb08a4a,G=0x1f4a44;
  /* ---- outside ---- */
  /* cast concrete, in tall panels, with fifty years of rain down it */
  const ext=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,vertexColors:true,specular:0x0c0c0c}),{photo:'concrete',key:'mallx',vert:'varying vec3 vLP,vLN;',vertMain:'vLP=position;vLN=normal;',frag:'varying vec3 vLP,vLN;',color:`{vec3 ln=abs(vLN);vec2 w=ln.y>.7?vLP.xz:ln.x>ln.z?vec2(vLP.z,vLP.y):vec2(vLP.x,vLP.y);
    if(vColor.g>.97){vec2 u=w/vec2(1.6,2.8),a=fwidth(u),e=abs(fract(u)-.5);float f=smoothstep(.5,.1,max(a.x,a.y)),st=vn(vec2(w.x*2.1,w.y*.12));diffuseColor.rgb=vec3(.68,.645,.58)*(.93+.12*h21(floor(u)))*(.94+.10*vn(w*6.)*smoothstep(.2,.05,a.x))*(1.-.36*smoothstep(.45,.92,st))*(1.-.40*f*max(smoothstep(.488-a.x,.494,e.x),smoothstep(.491-a.y,.496,e.y)));}
    else diffuseColor.rgb=vColor*(.92+.12*vn(w*2.));}`});
  const e=new GB(),T=.32,H=5.6;
  e.box(-HW,-1.4,-HB,HW,HT,-HB+T,brick);e.box(-HW,H,-BZ,HW,HT,-BZ+T,brick);for(const s of[-1,1]){const B=(z0,z1,y1)=>e.box(Math.min(s*HW,s*(HW-T)),-1.4,z0,Math.max(s*HW,s*(HW-T)),y1,z1,brick);B(-BZ,HD,H);B(-HB,-BZ,HT);for(let z=-52;z<8;z+=6.4){const h=z<-BZ?HT:H;e.box(Math.min(s*HW,s*(HW+.14)),-1.4,z-.35,Math.max(s*HW,s*(HW+.14)),h-.2,z+.35,brick);e.box(Math.min(s*HW,s*(HW+.18)),-1.4,z-3.2,Math.max(s*HW,s*(HW+.18)),.3,z+3.2,stone2);}}
  /* the front: shop windows either side of a stone bay with the way in */
  for(const s of[-1,1]){const B=(a,b,y0,y1,c,o)=>e.box(Math.min(s*a,s*b),y0,HD-T+(c===stone||c===stone2?.02:0),Math.max(s*a,s*b),y1,HD+(o||0),c||brick,true);
    B(5.5,HW,-1.4,.55,stone2,.06);B(5.5,HW,3.35,H);B(5.5,6.6,.55,3.35);B(15.9,HW,.55,3.35);
    for(const[a,b,y0,y1]of[[6.6,6.7,.55,3.35],[15.8,15.9,.55,3.35],[6.6,15.9,.55,.66],[6.6,15.9,3.22,3.35],[9.66,9.74,.55,3.35],[12.76,12.84,.55,3.35]])B(a,b,y0,y1,frame,.05);
    /* pilasters, and a band along the top */
    for(const x of[5.05,16.35]){B(x,x+.9,-1.4,H+.2,stone,.18);B(x-.08,x+.98,-1.4,.35,stone2,.26);B(x-.08,x+.98,H-.15,H+.2,stone2,.26);}
    B(5.5,HW,3.62,3.80,stone,.10);
    /* the entrance: a dark green frame, glass each side of a wide gap */
    B(1.6,1.78,0,3.05,frame,.06);B(1.78,5.05,0,.42,frame,.06);B(1.78,5.05,2.92,3.05,frame,.06);for(const x of[3.35,4.95])B(x,x+.1,.42,2.92,frame,.06);}
  e.box(-5.05,3.05,HD-T,5.05,3.22,HD+.06,frame,true);
  /* over the door: a glazed half circle in a stone gable */
  {const R=3.15,cy=3.32,N=24,z0=HD-T,z1=HD+.10,top=x=>9.1;let X=[];for(let i=0;i<=N;i++)X.push(-R*Math.cos(i/N*Math.PI));X=[-5.05,...X,5.05];
    for(let i=1;i<X.length;i++){const a=X[i-1],b=X[i],y=x=>Math.abs(x)>=R?3.22:cy+Math.sqrt(Math.max(0,R*R-x*x))*.86;e.quad([a,y(a),z1],[b,y(b),z1],[b,top(b),z1],[a,top(a),z1],stone);e.quad([b,y(b),z0],[a,y(a),z0],[a,top(a),z0],[b,top(b),z0],stone2);e.quad([a,top(a),z1],[b,top(b),z1],[b,top(b),z0-.3],[a,top(a),z0-.3],stone2);e.quad([a,y(a),z0],[b,y(b),z0],[b,y(b),z1],[a,y(a),z1],stone2);
      if(Math.abs(a)<=R&&Math.abs(b)<=R&&i>1){e.tube([a,y(a),z1],[b,y(b),z1],.09,.09,6,stone2);}}
    for(let k=1;k<8;k++){const a=k/8*Math.PI;e.tube([-Math.cos(a)*.7,cy+Math.sin(a)*.6,HD-.12],[-Math.cos(a)*R,cy+Math.sin(a)*R*.86,HD-.12],.035,.035,5,frame);}for(let k=0;k<12;k++){const a=k/12*Math.PI,b=(k+1)/12*Math.PI;for(const q of[.7,1.9])e.tube([-Math.cos(a)*q,cy+Math.sin(a)*q*.86,HD-.12],[-Math.cos(b)*q,cy+Math.sin(b)*q*.86,HD-.12],.035,.035,5,frame);}
}
  /* roof: slate each side, and a long glass vault over the arcade */
  for(const s of[-1,1]){e.box(Math.min(s*SF,s*HW)-.12,H,-BZ+.05,Math.max(s*SF,s*HW)+.12,H+.34,HD+.14,slate,true);for(const z of[-5,-19,-31])e.box(Math.min(s*8.4,s*10.4),H+.34,z-2,Math.max(s*8.4,s*10.4),H+1.3,z,C(0x9ea3a8));}e.box(-SF,H,-BZ+.05,SF,H+.34,VE,slate,true);e.box(-HW-.12,HT,-HB-.12,HW+.12,HT+.34,-BZ+T+.12,slate,true);
  e.box(-HW-.05,-1.4,-HB-.05,HW+.05,.04,-HB+.1,stone2);
  /* what stands on top: a blank slab over the helmets, on a dark slatted band; and over the clothes the white floor with the round glass corner */
  for(const s of[-1,1])e.box(Math.min(s*5.05,s*5.5),H,HD-T-.7,Math.max(s*5.05,s*5.5),9.1,HD+.10,stone);
  {const F=new GB(true),A=ALH,cc=C(0xaba294),W=(P,y0,y1,st,sd,v)=>{for(let i=1;i<P.length;i++)A.wall(F,P[i-1][0],P[i-1][1],P[i][0],P[i][1],y0,y1,cc,st,sd,{v});},shut=P=>[...P,P[0]];
   const bl=(x0,x1,z0,z1,y0,y1,sd)=>{const P=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]];W(shut(P),y0,y1,16.9,sd,.4);A.lid(F,P,y1-.35,C(0x66635d));A.ledge(F,P,.10,y1-.30,y1+.08,C(0x7c766c),true,-.4);F.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],C(0x4b4741));};
   bl(5.52,17.3,-25,HD+1.7,6.1,14.4,.31);bl(-15.5,-5.52,-25,HD-4.5,H+.3,12.9,.62);bl(9,14,-21,-14,14.0,16.9,.47);
   /* the slats, all along between the shop's sign and the slab */
   F.box(5.52,5.0,HD-.02,17.3,6.12,HD+.62,C(0x1d1c1c),true);for(let y=5.06;y<6.05;y+=.17)F.box(5.50,y,HD+.6,17.34,y+.06,HD+.80,C(0x34302c),true);for(let x=5.6;x<17.4;x+=2.92)F.box(x-.07,5.0,HD+.62,x+.07,6.1,HD+.86,C(0x26231f),true);
   const RR=5,X0=-17.7,Z1=HD+2.5,P=[];for(let i=0;i<=9;i++){const a=i/9*Math.PI/2;P.push([X0+RR-RR*Math.cos(a),Z1-RR+RR*Math.sin(a)]);}P.push([-5.52,Z1]);const Q=[...P,[-5.52,-2],[X0,-2]];W(shut(Q),4.78,10.08,16.5,.44,3.4);A.lid(F,Q,9.9,C(0x55524d));
   for(let i=1;i<Q.length-1;i++){const m=[-10,4.8,4];F.tri([Q[i][0],4.78,Q[i][1]],[Q[i-1][0],4.78,Q[i-1][1]],m,C(0x5f5a53));}F.tri([Q[0][0],4.78,Q[0][1]],[Q[Q.length-1][0],4.78,Q[Q.length-1][1]],[-10,4.8,4],C(0x5f5a53));F.tri([X0,4.78,-2],[-5.52,4.78,-2],[-10,4.8,4],C(0x5f5a53));A.ledge(F,Q,.14,9.95,10.16,C(0x1c1c1e),true,-.3);
   const fm=new THREE.Mesh(F.build(),blockMat);fm.castShadow=fm.receiveShadow=true;g.add(fm);}
  const em=new THREE.Mesh(e.build(),ext);em.castShadow=em.receiveShadow=true;g.add(em);
  {const p=new GB(),N=12,R=SF-.25,y0=H+.05,q=k=>{const a=k/N*Math.PI;return[-Math.cos(a)*R,y0+Math.sin(a)*2.0];};for(let k=0;k<=N;k++)for(const z of k%2?[]:[0]){const[x,y]=q(k);p.tube([x,y,VE],[x,y,HD-.2],.05,.05,5,G);}for(let z=VE;z<=HD;z+=2.05)for(let k=0;k<N;k++){const a=q(k),b=q(k+1);p.tube([a[0],a[1],z],[b[0],b[1],z],.055,.055,5,G);}
    for(let k=0;k<N;k++){const a=q(k),b=q(k+1);p.tri([a[0],a[1],VE],[b[0],b[1],VE],[0,y0,VE],0x8a9aa0);p.tri([b[0],b[1],VE],[a[0],a[1],VE],[0,y0,VE],0x8a9aa0);}g.add(new THREE.Mesh(p.build(),furnMat));
    const v=new THREE.BufferGeometry(),P_=[],I=[];for(let k=0;k<=N;k++){const a=q(k);P_.push(a[0],a[1],VE,a[0],a[1],HD-.2);if(k)I.push(k*2-2,k*2-1,k*2,k*2,k*2-1,k*2+1);}v.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));v.setIndex(I);v.computeVertexNormals();
    const m=new THREE.Mesh(v,new THREE.MeshPhongMaterial({color:0xb8d4dc,specular:0xffffff,shininess:60,transparent:true,opacity:.30,side:THREE.DoubleSide,depthWrite:false,emissive:0xffe2b0,emissiveIntensity:0}));m.renderOrder=2;g.add(m);r.vault=m.material;}
  /* glass in the front, and plain lit panes for when you're too far off to see in */
  const farW=new THREE.Group();g.add(farW);const pane=(w,h,x,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:0xffd98a}));m.position.set(x,y,HD-.16);farW.add(m);winMats.push(m.material);};
  for(const s of[-1,1]){pane(9.1,2.65,s*11.25,1.95);pane(3.2,2.5,s*3.4,1.67);for(const x of[8.18,11.25,14.32])g.add(glassMesh(3.0,2.6,s*x,1.94,HD-.12,0));for(const x of[2.56,4.2])g.add(glassMesh(1.55,2.5,s*x,1.67,HD-.12,0));}pane(3.1,3.0,0,1.55);
  {const m=new THREE.Mesh(new THREE.CircleGeometry(3.1,24,0,Math.PI),new THREE.MeshBasicMaterial({color:0xffd98a}));m.scale.y=.86;m.position.set(0,3.32,HD-.2);farW.add(m);winMats.push(m.material);const n=new THREE.Mesh(new THREE.CircleGeometry(3.1,24,0,Math.PI),new THREE.MeshBasicMaterial({color:0xffe6b8,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));n.scale.y=.86;n.position.set(0,3.32,HD-.14);n.renderOrder=2;g.add(n);}
  {const sg=signBoard('ALDGATE','#ffb04a','#3a2418',7.2,1.3,0,[]);sg.position.set(0,8.0,HD+.2);g.add(sg);const s2=signBoard('SHOPPING CENTRE','#f3e6c8','#3a2418',7.2,.6,0,[]);s2.position.set(0,6.88,HD+.2);g.add(s2);
    for(const[s,t,c,k]of[[-1,'FETTLE & THREAD','#f3e6c8','#5a2430'],[1,'LIDS','#1b1230','#ffb347']]){const q=signBoard(t,c,k,5.4,.9,0,[]);q.position.set(s*11,4.18,HD+.10);g.add(q);}}
  g.traverse(o=>{if(o.isMesh&&o.material.emissiveMap)o.material=new THREE.MeshBasicMaterial({map:o.material.map,color:0xd8d4cc});});   /* lit signs, so you can find it after dark */
  const aw=new GB();for(const s of[-1,1])for(let k=0;k<22;k++){const x0=(s<0?-16:6.0)+k*10/22,x1=x0+10/22,c=C(k%2?0xf0e9da:s<0?0x7a2e3c:0x1f4a44),z=HD+.06;aw.quad([x0,3.02,z+1.5],[x1,3.02,z+1.5],[x1,3.62,z],[x0,3.62,z],c);aw.quad([x1,3.0,z+1.5],[x0,3.0,z+1.5],[x0,3.6,z],[x1,3.6,z],0x6a665e);aw.quad([x0,2.80,z+1.5],[x1,2.80,z+1.5],[x1,3.02,z+1.5],[x0,3.02,z+1.5],c);aw.quad([x1,2.80,z+1.49],[x0,2.80,z+1.49],[x0,3.02,z+1.49],[x1,3.02,z+1.49],0x6a665e);}
  /* the forecourt: paving, planters, benches and a pair of lamps */
  const rects=[],F0=HD-.1,F1=HD+r.gap-.3;aw.box(-HW,-.5,F0,HW,.035,F1,C(0x9a948a));for(let x=-HW+1.7;x<HW;x+=1.7)aw.box(x-.015,.035,F0,x+.015,.037,F1,0x7c776e);for(let z=F0+1.3;z<F1;z+=1.3)aw.box(-HW,.035,z-.015,HW,.037,z+.015,0x7c776e);aw.box(-1.6,.035,HD+.05,1.6,.05,HD+1.25,0x33322f,true);
  for(const s of[-1,1])for(const x of[4.6,13.4]){const z=HD+Math.min(3.4,r.gap-1.6);aw.box(s*x-1.0,0,z-.5,s*x+1.0,.55,z+.5,0x6a7078);aw.box(s*x-.92,.5,z-.42,s*x+.92,.56,z+.42,0x33251b);for(let k=0;k<18;k++){const X=s*x+(rn()-.5)*1.6,Z=z+(rn()-.5)*.6;aw.cbox(X,.70+rn()*.16,Z,.2,.3,.2,[0x4c6b32,0x5c7a34,0x3f5c2c,0xd8503f,0xf0c23a][k%5]);}rects.push([s*x-1,s*x+1,z-.5,z+.5]);
    if(x<9){const X=s*8.9;aw.box(X-1,.42,z-.24,X+1,.50,z+.24,0x7a4c2c,true);aw.box(X-1,.62,z-.28,X+1,.95,z-.22,0x7a4c2c,true);for(const q of[-.8,.8])aw.box(X+q-.04,0,z-.24,X+q+.04,.62,z+.2,0x2b2b2e);rects.push([X-1,X+1,z-.3,z+.26]);}}
  {const m=new THREE.Mesh(aw.build(),furnMat);m.castShadow=m.receiveShadow=true;g.add(m);}
  for(const x of[-11,0,11]){const m=new THREE.Mesh(new THREE.PlaneGeometry(14,8),poolMat);m.rotation.x=-Math.PI/2;m.position.set(x,.1,HD+3);m.renderOrder=2;g.add(m);POOLS.add(m);}

  const inner=new THREE.Group();g.add(inner);inner.visible=false;
  /* ---- what you can't walk through ---- */
  const rx=r.oz,rz=-r.ox,rot=Math.atan2(r.ox,r.oz),RE=[[-HW,HW,-HB,-HB+.35],[-HW,-HW+.35,-HB,HD],[HW-.35,HW,-HB,HD],[-HW,-1.6,HD-.35,HD],[1.6,HW,HD-.35,HD],[-HW,-SF,-6.25,-5.98],[SF,HW,-6.25,-5.98],[-HW,-SF,-17.75,-17.2],[SF,HW,-17.75,-17.2],[-HW,-SF,-29.2,-28.6],[SF,HW,-29.2,-28.6],[-SF-.12,-SF+.05,-6.25,-4.5],[SF-.05,SF+.12,-6.25,-4.5]].concat(rects);
  for(const[x0,x1,z0,z1]of RE){const lx=(x0+x1)/2,lz=(z0+z1)/2;addRect(r.x+lx*rx+lz*r.ox,r.z+lx*rz+lz*r.oz,(x1-x0)/2,(z1-z0)/2,rot);}
  for(const[z0,z1]of[[-HD,HD],[-34,-HD],[-HB,-34]]){const v=(z0+z1)/2;addRoof(r.x+v*r.ox,r.z+v*r.oz,HW,(z1-z0)/2,rot);}for(const s of[-1,1])addRoof(r.x+(HD+.8)*r.ox+s*11*rx,r.z+(HD+.8)*r.oz+s*11*rz,5,.8,rot);
  const sh={...r,g,inner,farW,rx,rz,rects:RE,fx:r.x+r.ox*(HD+1.5),fz:r.z+r.oz*(HD+1.5)};SHELLS.push(sh);MALLS.push(sh);
  /* the shops that other parts of the game look for by type: found by the map, the GPS and Maud, but the way in is through here */
  const dot=()=>new THREE.Object3D();for(const[type,name,u,v]of[['cafe','Aldbury Café',-10,-23.2],['games','Pixel Pit Games',10,-23.2],['bank','Aldmoor Bank',10,-11.7]])SHELLS.push({type,name,loc:r.loc,unit:sh,x:r.x+u*rx+v*r.ox,z:r.z+u*rz+v*r.oz,y:r.y,ox:r.ox,oz:r.oz,rx,rz,g:dot(),inner:dot(),farW:dot(),rects:[],fx:sh.fx,fz:sh.fz});
  roomLater(sh,150,function*(){const rects=[];
  /* ---- inside ---- */
  let b=new Room();const box=(a,c,y0,y1,z0,z1,col,o)=>b.box(Math.min(a,c),y0,Math.min(z0,z1),Math.max(a,c),y1,Math.max(z0,z1),col,o),Q=(x0,z0,x1,z1,y0,y1,c)=>b.quad([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],c),CR=0xf0e8d8;
  /* floors: pale stone with dark diamonds in the arcade, boards for the clothes, rubber for the helmets, chequers for the barber */
  const floor=(x0,x1,z0,z1,c,y)=>b.quad([x0,y||.03,z1],[x1,y||.03,z1],[x1,y||.03,z0],[x0,y||.03,z0],c);
  b.st(2);floor(-SF,SF,-4.5,id,0xd8d0c0);b.st(1);floor(-iw,-SF,-6,id,0xa87c52);b.st(2);floor(SF,iw,-6,id,0x6c7078);
  for(let z=-2.8;z<id;z+=2)for(const x of[-3.2,-1.07,1.07,3.2]){const q=.34;b.quad([x,.033,z+q],[x+q,.033,z],[x,.033,z-q],[x-q,.033,z],0x3a5a54);}for(const s of[-1,1]){box(s*4.55,s*4.67,.03,.034,-4.4,id,0x3a5a54,true);}
  /* ceilings: flat over the shops, open to the vault over the arcade */
  b.st(5);for(const s of[-1,1])b.quad([s<0?-iw:SF,IH2,-6],[s<0?-SF:iw,IH2,-6],[s<0?-SF:iw,IH2,id],[s<0?-iw:SF,IH2,id],0xf3efe6);
  for(const s of[-1,1])b.quad([s*SF,IH2,s<0?id:-4.6],[s*SF,IH2,s<0?-4.6:id],[s*SF,H+.1,s<0?-4.6:id],[s*SF,H+.1,s<0?id:-4.6],CR);
  /* walls */
  const wall=(x0,z0,x1,z1,c,d,k)=>{b.st(k===undefined?4:k);Q(x0,z0,x1,z1,0,1.0,d);b.st(5);Q(x0,z0,x1,z1,1.0,IH2,c);};
  const WC=0xe6d8c6,WH=0xc6ccd2,WB=0xd6e4e0;
  wall(-iw,id,-iw,-6,WC,0x6a3640);wall(-iw,-6,-SF,-6,WC,0x6a3640);wall(iw,-6,iw,id,WH,0x3a4048);wall(SF,-6,iw,-6,WH,0x3a4048);
  /* inside of the front wall, round the windows and the way in */
  for(const s of[-1,1]){const c=s<0?WC:WH,P1=(a,d,y0,y1,q)=>{b.st(5);const X0=Math.max(s*a,s*d),X1=Math.min(s*a,s*d);b.quad([X0,y0,id],[X1,y0,id],[X1,y1,id],[X0,y1,id],q||c);};P1(SF,iw,0,.55);P1(SF,iw,3.35,IH2);P1(SF,6.6,.55,3.35);P1(15.9,iw,.55,3.35);b.st(7);box(s*6.5,s*16,.50,.57,id-.5,id+.1,0xdcd6c8,true);
    b.st(0);box(s*1.6,s*SF,2.92,3.3,id-.05,id+.2,G,true);box(s*1.6,s*1.78,0,3.0,id-.05,id+.2,G);box(s*1.78,s*SF,0,.42,id-.05,id+.2,G,true);}
  /* shopfronts along the arcade: a low wall, glass, a painted board above. o: the way in */
  const front=(ax,at,a0,a1,o0,o1,col)=>{const R=(u0,u1,y0,y1,t,c,k)=>{b.st(k||0);ax==='x'?box(at-t,at+t,y0,y1,u0,u1,c,true):box(u0,u1,y0,y1,at-t,at+t,c,true);};
    for(const[u0,u1]of[[a0,o0],[o1,a1]]){R(u0,u1,0,.5,.09,col);R(u0,u1,.5,.58,.13,CR);const n=Math.max(1,Math.round((u1-u0)/1.9));for(let k=0;k<=n;k++){const u=lerp(u0,u1,k/n);R(u-.05,u+.05,.5,3.0,.07,col);}const w=(u1-u0)/n;for(let k=0;k<n;k++){const u=u0+w*(k+.5);g.userData.x=1;const m=glassMesh(w-.1,2.4,ax==='x'?at:u,1.78,ax==='x'?u:at,ax==='x'?Math.PI/2:0);inner.add(m);}rects.push(ax==='x'?[at-.12,at+.12,u0,u1]:[u0,u1,at-.12,at+.12]);}
    R(a0,a1,3.0,3.95,.14,col);R(a0,a1,3.95,4.05,.22,CR);R(a0,a1,2.94,3.0,.18,CR);b.st(5);ax==='x'?box(at-.06,at+.06,4.05,IH2,a0,a1,CR,true):box(a0,a1,4.05,IH2,at-.06,at+.06,CR,true);for(const u of[o0,o1])R(u-.09,u+.09,0,3.0,.13,col);};
  front('x',-SF,-4.5,id,1.6,6.4,0x5a2430);front('x',SF,-4.5,id,1.6,6.4,0x2c323a);
  const board=(t,sub,bg,fg,w,x,y,z,ry,G_)=>picMesh(G_||inner,canTex(768,144,(c,W,H_)=>{c.fillStyle=bg;c.fillRect(0,0,W,H_);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='italic 900 '+(sub?66:82)+'px Rubik, sans-serif';c.fillText(t,W/2,sub?56:H_/2+4);if(sub){c.font='600 27px Rubik, sans-serif';c.fillText(sub,W/2,114);}}),w,w*144/768,x,y,z,ry);
  board('FETTLE & THREAD','Jackets, trousers, skirts, gloves','#5a2430','#f3e6c8',4.6,-SF+.16,3.48,4,Math.PI/2);board('LIDS','Helmets for heads of all kinds','#2c323a','#ffb347',4.6,SF-.16,3.48,4,-Math.PI/2);
  /* pilasters and lanterns down the arcade */
  for(const s of[-1,1])for(const z of[-4.3,1.15,6.85,11.4]){b.st(5);box(s*(SF-.34),s*(SF-.05),0,H+.1,z-.2,z+.2,CR);box(s*(SF-.40),s*(SF-.05),0,.3,z-.26,z+.26,0xcfc4ae);box(s*(SF-.40),s*(SF-.05),4.1,4.32,z-.26,z+.26,0xcfc4ae,true);}
  for(const z of[-.6,4.6,9.6]){b.st(9);b.tube([0,4.55,z],[0,H+1.9,z],.014,.014,5,0x2b2b2e);b.tube([0,4.45,z],[0,4.58,z],.30,.08,10,brass);for(let k=0;k<6;k++){const a=k/6*6.283;b.tube([Math.cos(a)*.28,4.46,Math.sin(a)*.28],[Math.cos(a)*.19,3.95,Math.sin(a)*.19],.014,.014,4,brass);}b.tube([0,3.93,z],[0,3.97,z],.2,.2,10,brass,true);b.st(6);b.tube([0,3.98,z],[0,4.42,z],.13,.19,10,0xffe9c4,true);}
  /* a big planter with seats round it, a directory, bins */
  for(const z of[7.9,-.9]){b.st(8);b.tube([0,.0,z],[0,.50,z],.86,.92,20,0x8fb0a8);b.st(0);b.tube([0,.485,z],[0,.49,z],.84,.84,20,0x33251b,true);b.st(7);b.tube([0,.40,z],[0,.46,z],1.34,1.34,24,0x7a4c2c,true);b.tube([0,.0,z],[0,.4,z],1.0,1.0,16,0x5a3b28);const h=.42;b.at(0,.13,z,0);for(let k=0;k<30;k++){const a=k*2.4,q=.25+.55*rn(),y=h*(.5+.6*rn()),w=.07+.04*rn(),wx=-Math.sin(a)*w,wz=Math.cos(a)*w,tip=[Math.cos(a)*q*1.35,.4+y*.9,Math.sin(a)*q*1.35],m=[Math.cos(a)*q*.6,.4+y*.72,Math.sin(a)*q*.6],c=C(0).setRGB(.18+.10*rn(),.36+.16*rn(),.16);b.st(0);b.quad([0,.36,0],[m[0]+wx,m[1],m[2]+wz],tip,[m[0]-wx,m[1],m[2]-wz],c);}b.m=null;b.shade(0,z,3.6,3.6,.55);b.solids.push([-1.2,1.2,z-1.2,z+1.2]);}
  {b.st(9);b.box(3.55,0,9.9,4.45,1.95,10.02,0x1f4a44,true);picMesh(inner,canTex(300,560,(c,w,h)=>{c.fillStyle='#f3efe6';c.fillRect(0,0,w,h);c.fillStyle='#1f4a44';c.fillRect(0,0,w,86);c.fillStyle='#ffd98a';c.font='italic 900 40px Rubik, sans-serif';c.textAlign='center';c.fillText('ALDGATE',w/2,56);c.textAlign='left';c.fillStyle='#1b1230';[['Clothes','Fettle & Thread'],['Helmets','Lids'],['Barber','Short Back & Slides'],['Bank','Aldmoor Bank'],['Café','Aldbury Café'],['Games','Pixel Pit Games'],['Films','The Royal Fleapit']].forEach(([a,d],i)=>{c.font='800 25px Rubik, sans-serif';c.fillText(a,28,124+i*52);c.font='500 19px Rubik, sans-serif';c.fillText(d,28,146+i*52);});c.font='500 21px Rubik, sans-serif';c.fillStyle='#6a665e';c.fillText('Open every day',28,512);c.fillText('No skateboards',28,538);}),.78,1.46,4,1.10,10.035,0);b.shade(4,9.95,1.4,.8,.5);b.solids.push([3.5,4.5,9.85,10.08]);}
  /* lights in the shops */
  for(const l of MALL_LAMPS)if(l[1]<4&&Math.abs(l[0])>5){b.st(9);b.box(l[0]-.95,l[0]*0+IH2-.1,l[2]-.17,l[0]+.95,IH2,l[2]+.17,0xd8dadc,true);b.st(6);b.box(l[0]-.9,IH2-.115,l[2]-.12,l[0]+.9,IH2-.1,l[2]+.12,0xfff6e6,true);}

  /* a jacket on a hanger, painted from the real thing */
  const hang=(x,y,z,rot,i)=>{const J=JACKETS[i],K=C(0);b.at(x,y,z,rot);b.st(9);b.tube([0,.045,0],[0,.0,0],.006,.006,4,0x9ea3a8);b.st(0);const W=v=>lerp(.205,.180,v),nx=6,ny=7;for(const s of[-1,1])for(let j=0;j<ny;j++)for(let q=0;q<nx;q++){const v0=j/ny,v1=(j+1)/ny,u0=q/nx*2-1,u1=(q+1)/nx*2-1,Y=v=>-.02-v*.50,Z=u=>s*(.055*Math.sqrt(1-u*u*.92)),sh=(u,v)=>v<.01?-.055*u*u:0,um=(u0+u1)/2*.165,ym=.42-(v0+v1)/2*.45;K.copy(ym<.012?J.hem||J.r:J.t(um,ym,-s*.12)||J.b);const A=[[u0*W(v1),Y(v1)+sh(u0,v1),Z(u0)],[u1*W(v1),Y(v1)+sh(u1,v1),Z(u1)],[u1*W(v0),Y(v0)+sh(u1,v0),Z(u1)],[u0*W(v0),Y(v0)+sh(u0,v0),Z(u0)]];s>0?b.quad(...A,K):b.quad(A[1],A[0],A[3],A[2],K);}
    for(const s of[-1,1])for(let k=0;k<5;k++){const t0=k/5,t1=(k+1)/5,p=t=>[s*(.20+.045*Math.sin(t*2)),-.075-t*.52,.0];K.copy(J.s((t0+t1)/2*.54,.05,0)||J.b);if(k===4)K.copy(J.r);b.tube(p(t0),p(t1),lerp(.052,.042,t0),lerp(.052,.042,t1),7,K);}
    b.tube([0,-.035,0],[0,.012,0],.075,.060,9,J.c[0]);lcHang(b,J);b.m=null;};
  const rail=(x,z,w,rot,list)=>{const c=Math.cos(rot),s=Math.sin(rot),P2=u=>[x+c*u,z-s*u];b.st(9);const a=P2(-w/2),d=P2(w/2);b.tube([a[0],1.62,a[1]],[d[0],1.62,d[1]],.016,.016,7,0xb9bdc2);for(const q of[a,d])b.tube([q[0],0,q[1]],[q[0],1.62,q[1]],.018,.018,7,0xb9bdc2);for(const q of[a,d]){b.box(q[0]-.22,0,q[1]-.22,q[0]+.22,.03,q[1]+.22,0x8a8f96);}list.forEach((i,k)=>{const p=P2(lerp(-w/2+.14,w/2-.14,list.length>1?k/(list.length-1):.5));hang(p[0],1.58,p[1],rot+Math.PI/2+(rn()-.5)*.10,i);});b.shade(x,z,Math.abs(c)*w+.8,Math.abs(s)*w+.8,.55);b.solid(x,z,Math.abs(c)*w/2+.22,Math.abs(s)*w/2+.22);};
  const till=(x,z,rot)=>{b.at(x,1.07,z,rot).st(0);b.box(-.05,0,.02,.05,.14,.08,0x202226);b.box(-.27,.12,.02,.27,.46,.06,0x202226);b.st(6);b.box(-.25,.14,.0,.25,.44,.02,0x6fb0c8);b.m=null;};
  const mirror=(x,z,rot,w,h,y)=>{b.at(x,y||.25,z,rot).st(7);b.box(-w/2-.07,-.07,0,w/2+.07,h+.07,.05,0x7a5230,true);mirGlass(b,[x,y||.25,z,rot],0,.052,w,h);b.m=null;};
  const seatB=(x,z,w,rot,c)=>{b.at(x,0,z,rot).st(0);b.box(-w/2,.36,-.24,w/2,.47,.24,c,true);b.st(9);for(const q of[-w/2+.12,w/2-.12])b.box(q-.03,0,-.2,q+.03,.36,.2,0x3a3d42);b.shade(0,0,w+.5,.9,.5);b.m=null;};

  yield;
  /* ---- clothes ---- */
  {const c0=JACKETS.filter(j=>!j.nv).length;
    rail(-16.15,7.6,5.4,Math.PI/2,Array.from({length:14},(_,k)=>k%c0));rail(-16.15,.6,5.6,Math.PI/2,Array.from({length:15},(_,k)=>(k*5+3)%c0));rail(-11.2,6.1,2.2,0,[3,3,4,4,6,6,9]);rail(-11.2,1.2,2.2,0,[2,10,10,12,12,11,1]);rail(-8.5,.9,2.0,0,[]);   /* skirts go on this one: skirtRail */
    /* shelves of folded trousers along the back, and hooks of gloves */
    b.st(7);for(const y of[.45,.95,1.45,1.95]){b.box(-16.4,y,-5.95,-11.9,y+.04,-5.45,0x8a6040,true);}for(const x of[-16.4,-14.9,-13.4,-11.94])b.box(x,0,-5.96,x+.05,2.3,-5.45,0x7a5236);b.box(-16.45,2.28,-5.97,-11.85,2.34,-5.42,0x8a6040,true);b.shade(-14.2,-5.6,5.2,1.2,.5);b.solids.push([-16.6,-11.8,-6.1,-5.4]);
    b.st(0);for(let q=0;q<4;q++)for(let k=0;k<9;k++){const x=-16.1+k*.485+(k>2?.06:0)+(k>5?.06:0),T_=TROUSERS[(k+q*2)%7],n=2+Math.floor(rn()*3);for(let j=0;j<n;j++)b.box(x-.19,.49+q*.5+j*.075,-5.88,x+.19,.555+q*.5+j*.075,-5.50,j%2?T_.b:T_.b.clone().multiplyScalar(.9),true);}
    /* changing rooms */
    for(const x of[-10.6,-8.9]){b.st(4);b.box(x-.85,0,-5.98,x-.80,2.4,-4.6,0x6a3640);b.st(9);b.tube([x-.8,2.3,-4.65],[x+.8,2.3,-4.65],.015,.015,6,brass);b.st(0);for(let k=0;k<(x<-9?12:7);k++)b.tube([x-.76+k*.128,.12,-4.65+(k%2)*.04],[x-.76+k*.128,2.28,-4.65+(k%2)*.04],.062,.052,6,k%2?0xb0434f:0x9a3642);}b.st(4);b.box(-8.05,0,-5.98,-8.0,2.4,-4.6,0x6a3640);mirror(-8.9,-5.96,0,.7,1.7);b.solids.push([-11.5,-9.8,-6,-4.55],[-9.75,-9.7,-6,-4.6],[-8.05,-8,-6,-4.6]);
    mirror(-6.7,-5.95,0,1.0,1.9);mirror(-5.68,8.9,-Math.PI/2,1.1,1.9);
    /* the counter, and somebody behind it */
    b.st(4);b.box(-8.6,0,-1.9,-6.0,1.0,-1.2,0x6a3640);b.st(7);b.box(-8.7,1.0,-2.0,-5.9,1.07,-1.1,0x8a6040,true);b.shade(-7.3,-1.55,3.4,1.5,.6);b.solids.push([-8.7,-5.9,-2,-1.1]);till(-7.9,-1.6,Math.PI);b.st(0);b.box(-6.9,1.07,-1.75,-6.4,1.12,-1.4,0xf0ece2);b.box(-6.88,1.12,-1.73,-6.42,1.17,-1.42,TROUSERS[1].b);
    /* a table of gloves, a rug, a bench, a plant */
    b.st(7);b.box(-9.3,.74,8.3,-7.5,.80,9.5,0x9a6a42,true);for(const x of[-9.2,-7.6])for(const z of[8.4,9.4])b.box(x-.04,0,z-.04,x+.04,.74,z+.04,0x6e452b);b.shade(-8.4,8.9,2.4,1.8,.5);b.solid(-8.4,8.9,.9,.6);
    b.st(0);b.box(-13.6,.031,2.6,-8.9,.040,4.7,0x7a2e3c,true);b.box(-13.4,.040,2.8,-9.1,.043,4.5,0xe0d0b0,true);b.box(-13.2,.043,3.0,-9.3,.046,4.3,0x7a2e3c,true);seatB(-11.2,3.65,1.6,0,0x4a2a30);for(const q of[-.4,.4])b.seat(-11.2+q,3.65,Math.PI,.47);b.solid(-11.2,3.65,.8,.24);b.plant(-15.9,10.9,1.4,rn);b.plant(-6.3,.5,1.0,rn);
    /* the floor of the window */
    b.st(7);b.box(-15.9,.031,9.95,-9.7,.16,11.6,0xd8c8a8,true);b.solids.push([-16,-9.6,9.9,11.7]);
    picMesh(inner,canTex(300,400,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#3a2a5a');q.addColorStop(.6,'#e8812a');q.addColorStop(1,'#ffd98a');c.fillStyle=q;c.fillRect(0,0,w,h);c.fillStyle='#1b1230';c.beginPath();c.moveTo(0,h);c.lineTo(0,300);c.quadraticCurveTo(150,250,300,312);c.lineTo(300,h);c.fill();c.font='italic 900 52px Rubik, sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('DRESS',w/2,92);c.fillText('FOR THE',w/2,146);c.fillText('SLIDE',w/2,200);}),1.35,1.8,-iw+.03,2.75,4.1,Math.PI/2);}
  yield;
  /* ---- helmets ---- */
  {/* the wall of lids */
    b.st(7);b.box(6.2,.0,-5.98,16.2,.55,-5.35,0x2a2e35);for(const y of[.98,1.62,2.26]){b.st(7);b.box(6.2,y,-5.98,16.2,y+.05,-5.45,0x3a3f48,true);b.st(6);b.box(6.2,y-.02,-5.47,16.2,y,-5.445,0xffe2ae,true);}b.shade(11.2,-5.5,10.6,1.4,.5);b.solids.push([6.1,16.3,-6.1,-5.3]);
    /* counter */
    b.st(9);b.box(6.0,0,-2.0,8.8,1.0,-1.3,0x3a3f48);b.st(0);for(let k=0;k<14;k++)b.quad([6+k*.2,.10,-1.295],[6.2+k*.2,.10,-1.295],[6.3+k*.2,.24,-1.295],[6.1+k*.2,.24,-1.295],k%2?0xffb347:0x1c1d20);b.st(7);b.box(5.9,1.0,-2.1,8.9,1.07,-1.2,0x24272d,true);b.shade(7.4,-1.65,3.6,1.5,.6);b.solids.push([5.9,8.9,-2.1,-1.2]);till(6.9,-1.7,Math.PI);
    /* plinths in the middle, each with a light in its top */
    for(const[x,z]of[[9.8,2.2],[12.2,2.2],[9.8,5.6],[12.2,5.6],[11,3.9]]){b.st(5);b.box(x-.28,0,z-.28,x+.28,1.02,z+.28,0xe6e8ea);b.st(6);b.box(x-.20,1.02,z-.20,x+.20,1.03,z+.20,0xfff0d0);b.shade(x,z,1.2,1.2,.55);b.solid(x,z,.28,.28);}
    /* a bench under two mirrors, a rack of visors, boxes */
    mirror(iw-.02,1.2,-Math.PI/2,1.0,1.3,.95);mirror(iw-.02,3.2,-Math.PI/2,1.0,1.3,.95);seatB(15.9,2.2,2.6,Math.PI/2,0x24272d);for(const q of[-.85,0,.85])b.seat(15.86,2.2+q,Math.PI/2,.47);b.solid(15.9,2.2,.26,1.3);
    b.st(9);b.box(16.2,.3,5.6,16.66,2.5,8.6,0x4a5058);for(let q=0;q<4;q++)for(let k=0;k<6;k++){b.st(6);const z=5.85+k*.5,y=.55+q*.5;b.quad([16.18,y,z+.19],[16.18,y,z-.19],[16.12,y+.26,z-.17],[16.12,y+.26,z+.17],[0x2a3040,0xd8a83a,0x3a8a9a,0x8a3a5a,0x2a3040,0xc86a2a][(k+q)%6]);}b.solids.push([16.0,16.7,5.5,8.7]);
    for(const[x,y,z,c]of[[14.9,.03,-4.6,0x2f5f9a],[15.4,.03,-4.7,0xc4282a],[15.15,.40,-4.65,0xe8e4d8]]){b.st(0);b.box(x-.22,y,z-.2,x+.22,y+.36,z+.2,c);b.box(x-.12,y+.08,z+.2,x+.12,y+.26,z+.204,0xf0ece2);}b.solids.push([14.6,15.7,-5,-4.4]);
    b.st(0);for(const s of[7.6,14.4])b.box(s-.05,.031,-1,s+.05,.036,9,0xffb347,true);b.plant(6.3,11,1.2,rn);b.plant(16.0,10.9,1.3,rn);b.st(7);b.box(7.6,.031,9.95,15.6,.16,11.6,0x2a2e35,true);b.solids.push([7.5,15.7,9.9,11.7]);
    for(const x of[8.6,10.2,11.8,13.4,14.8]){b.st(5);b.box(x-.22,.16,10.6,x+.22,x%1<.5?.95:.65,11.04,0xe6e8ea);}
    picMesh(inner,posterTex('MOTO 88',0),.95,1.35,iw-.03,2.75,-1.3,-Math.PI/2);picMesh(inner,posterTex('TT 1974',1),.95,1.35,iw-.03,2.75,-2.6,-Math.PI/2);}
  yield;
  /* ---- who's about ---- */
  const who=(o,s)=>{if(s)o.stay=1;b.people.push(look(rn,o));if(s)b.solid(o.x,o.z,.16,.16);};
  who({kind:'staff',top:0x7a2e3c,leg:0x2a2430,x:-7.3,z:-2.75,yaw:Math.PI,pose:3});who({kind:'staff',top:0x2c323a,leg:0x22252c,x:7.5,z:-2.85,yaw:Math.PI,pose:3});
  who({kind:'coat',x:-12.6,z:6.9,yaw:-1.2,pose:0},1);who({kind:'casual',x:-14.6,z:1.8,yaw:1.4,pose:0},1);who({kind:'hood',x:13.4,z:4.0,yaw:1.5,pose:0},1);who({kind:'casual',x:9.9,z:-4.3,yaw:.1,pose:0},1);
  who({kind:'coat',x:-2.6,z:3.4,yaw:-2.2,pose:0},1);who({kind:'casual',x:-3.3,z:2.7,yaw:.9,pose:0},1);who({kind:'casual',x:2.9,z:5.2,yaw:2.7,pose:1},1);who({kind:'coat',x:1.05,z:7.9,yaw:-Math.PI/2,pose:11});who({kind:'casual',x:-.72,z:-.12,yaw:Math.PI-.7,pose:10});
  /* ---- the next stretch: four more shops, two a side ----
     Each is built facing +z about its own front, in a Room of its own, then turned and set down beside the arcade */
  const solids=[],finish=(b,mat,par)=>{const G_=par||inner;G_.add(new THREE.Mesh(b.build(),mat));const p=[],uv=[],idx=[];b.sh.forEach(([x,z,w,d],k)=>{const y=.048+(k%60)*.0004;p.push(x-w/2,y,z+d/2,x+w/2,y,z+d/2,x+w/2,y,z-d/2,x-w/2,y,z-d/2);uv.push(0,0,1,0,1,1,0,1);const q=k*4;idx.push(q,q+1,q+2,q,q+2,q+3);});const S=new THREE.BufferGeometry();S.setAttribute('position',new THREE.Float32BufferAttribute(p,3));S.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));S.setIndex(idx);const m=new THREE.Mesh(S,roomShade);m.renderOrder=1;G_.add(m);standing(b.people,G_,true,true);solids.push(...b.solids);};
  finish(b,mallMat);b=new Room();
  const unit=(dx,dz,rot,fn)=>{const keep=b,U=new THREE.Group(),co=Math.round(Math.cos(rot)),si=Math.round(Math.sin(rot)),X=(x,z)=>x*co+z*si+dx,Z=(x,z)=>-x*si+z*co+dz;U.position.set(dx,0,dz);U.rotation.y=rot;inner.add(U);b=new Room();fn(U);const u=b,k0=keep.k;b=keep;
    for(let i=0;i<u.k;i++){const x=u.p[i*3],z=u.p[i*3+2],nx=u.n[i*3],nz=u.n[i*3+2];b.p.push(X(x,z),u.p[i*3+1],Z(x,z));b.n.push(nx*co+nz*si,u.n[i*3+1],-nx*si+nz*co);}for(const k of['c','f','g'])for(const v of u[k])b[k].push(v);for(const i of u.i)b.i.push(i+k0);b.k+=u.k;
    for(const q of u.people){const x=q.x,z=q.z;q.x=X(x,z);q.z=Z(x,z);q.yaw=(q.yaw||0)+rot;b.people.push(q);}for(const[x0,x1,z0,z1]of u.solids){const a=X(x0,z0),c=X(x1,z1),d=Z(x0,z0),e=Z(x1,z1);b.solids.push([Math.min(a,c),Math.max(a,c),Math.min(d,e),Math.max(d,e)]);}
    for(const[x,z,w,d,o]of u.sh)b.sh.push([X(x,z),Z(x,z),si?d:w,si?w:d,o]);
    if(u.laps){(b.laps=b.laps||[]).push(...u.laps.map(([x,z,w,d,y,k,a])=>[X(x,z),Z(x,z),w,d,y,k,a+rot]));(b.seats=b.seats||[]).push(...u.seats.map(([x,h,z,a,o])=>[X(x,z),h,Z(x,z),a+rot,o]));}};
  /* the shell of a shop 11 m wide: floor [style, colour], walls, and how deep it goes */
  const shop=(fs,fc,wc,dc,dk,D,cc)=>{const z1=-.08,z0=-D,w=5.47;b.st(fs);floor(-w,w,z0,z1,fc);b.st(5);b.quad([-w,IH2,z0],[w,IH2,z0],[w,IH2,z1],[-w,IH2,z1],cc||0xf3efe6);wall(-w,z1,-w,z0,wc,dc,dk);wall(-w,z0,w,z0,wc,dc,dk);wall(w,z0,w,z1,wc,dc,dk);};
  b.st(2);floor(-SF,SF,-29.1,-4.5,0xd8d0c0);for(let z=-4.8;z>-28.6;z-=2)for(const x of[-3.2,-1.07,1.07,3.2]){const q=.34;b.quad([x,.033,z+q],[x+q,.033,z],[x,.033,z-q],[x-q,.033,z],0x3a5a54);}for(const s of[-1,1])box(s*4.55,s*4.67,.03,.034,-29,-4.4,0x3a5a54,true);
  b.st(5);for(const s of[-1,1])b.quad([s*SF,IH2,s<0?-4.6:-29.1],[s*SF,IH2,s<0?-29.1:-4.6],[s*SF,H+.1,s<0?-29.1:-4.6],[s*SF,H+.1,s<0?-4.6:-29.1],CR);
  for(const s of[-1,1])for(const z of[-6.05,-17.47]){const d=z>-7?1.55:.45;b.st(5);box(s*(SF-.06),s*(SF+.12),0,IH2,z>-7?-6.25:-17.75,z>-7?-4.5:-17.2,CR);b.st(0);box(s*(SF-.10),s*SF,0,.3,z>-7?-6.25:-17.75,z>-7?-4.5:-17.2,0xcfc4ae);rects.push([s<0?-SF-.12:SF-.06,s<0?-SF+.06:SF+.12,z>-7?-6.25:-17.75,z>-7?-4.5:-17.2]);}
  for(const s of[-1,1])for(const z of[-11.6,-17.47,-23.2,-28.6]){b.st(5);box(s*(SF-.34),s*(SF-.05),z===-11.6||z===-23.2?4.05:0,H+.1,z-.2,z+.2,CR);if(z===-17.47||z===-28.6)box(s*(SF-.40),s*(SF-.05),0,.3,z-.26,z+.26,0xcfc4ae);box(s*(SF-.40),s*(SF-.05),4.1,4.32,z-.26,z+.26,0xcfc4ae,true);}
  for(const z of[-6.6,-12.8,-19,-25.2]){b.st(9);b.tube([0,4.55,z],[0,H+1.9,z],.014,.014,5,0x2b2b2e);b.tube([0,4.45,z],[0,4.58,z],.30,.08,10,brass);for(let k=0;k<6;k++){const a=k/6*6.283;b.tube([Math.cos(a)*.28,4.46,z+Math.sin(a)*.28],[Math.cos(a)*.19,3.95,z+Math.sin(a)*.19],.014,.014,4,brass);}b.tube([0,3.93,z],[0,3.97,z],.2,.2,10,brass,true);b.st(6);b.tube([0,3.98,z],[0,4.42,z],.13,.19,10,0xffe9c4,true);}
  front('x',-SF,-17.2,-6.25,-13.4,-10.0,0x1f4a44);front('x',SF,-17.2,-6.25,-13.6,-9.8,0x2f3a36);front('x',-SF,-28.6,-17.75,-26,-20.4,0x3f6054);front('x',SF,-28.6,-17.75,-25.6,-20.8,0x2a1f4a);
  const lights=(L,c)=>{for(const[x,z]of L){b.st(9);b.box(x-.95,IH2-.1,z-.17,x+.95,IH2,z+.17,0xd8dadc,true);b.st(6);b.box(x-.9,IH2-.115,z-.12,x+.9,IH2-.1,z+.12,c||0xfff6e6,true);}};
  const cashpoint=(x,z,rot)=>{b.at(x,0,z,rot).st(9);b.box(-.42,0,0,.42,1.95,.30,0x24443c,true);b.box(-.36,.95,.30,.36,1.05,.44,0x9ea3a8,true);b.st(6);b.quad([-.24,1.15,.305],[.24,1.15,.305],[.24,1.52,.302],[-.24,1.52,.302],0x7ab8d8);b.quad([-.40,1.62,.306],[.40,1.62,.306],[.40,1.90,.306],[-.40,1.90,.306],0x2a9a6a);b.st(0);for(let i=0;i<9;i++)b.cbox(-.09+(i%3)*.06,1.056,.33+Math.floor(i/3)*.035,.04,.01,.024,0x2a2c30);b.box(.12,1.05,.32,.28,1.062,.36,0x15171c);b.m=null;};
  yield;
  /* the barber, moved round from the end of the arcade */
  unit(-.95,-11.72,Math.PI/2,U=>{b.st(0);floor(-SF+.03,SF-.03,-id,-4.63,0xe6e2d8);for(let i=0;i<14;i++)for(let j=0;j<9;j++)if((i+j)%2){const w=2*SF/14,d=(id-4.5)/9;floor(-SF+i*w,-SF+(i+1)*w,-id+j*d,-id+(j+1)*d,0x26282c,.032);}
    b.st(5);b.quad([-SF,IH2,-id],[SF,IH2,-id],[SF,IH2,-4.6],[-SF,IH2,-4.6],0xf3efe6);wall(-SF+.03,-id,SF-.03,-id,WB,0x1f4a44,8);wall(-SF+.03,-4.6,-SF+.03,-id,WB,0x1f4a44,8);wall(SF-.03,-id,SF-.03,-4.6,WB,0x1f4a44,8);lights([[-3,-8.2],[3,-8.2]]);
    board('SHORT BACK & SLIDES','Barber. No appointment, some conversation','#1f4a44','#ffd98a',4.7,0,3.48,-4.38,0,U);
    b.st(7);b.box(-4.9,.80,-id,4.9,.86,-id+.52,0x4a2f1f,true);b.st(4);b.box(-4.9,.25,-id,4.9,.80,-id+.44,0x1f4a44,true);b.solids.push([-5,5,-HD,-id+.55]);
    for(const x of[-3.2,0,3.2]){mirror(x,-id+.02,0,1.25,1.35,1.12);b.st(6);for(const s of[-1,1])for(let k=0;k<4;k++)b.ball(x+s*.78,1.25+k*.36,-id+.09,.05,0xffedc8);
      b.st(0);for(let k=0;k<7;k++){const X=x-.55+k*.17,h=.10+rn()*.12;if(rn()<.2)continue;b.tube([X,.86,-id+.22],[X,.86+h,-id+.22],.026,.026,8,[0x2f66b8,0xc4322c,0xe6dcc0,0x3a7a5a,0xb98b4a][k%5]);b.tube([X,.86+h,-id+.22],[X,.90+h,-id+.22],.012,.012,6,0x26282c,true);}
      /* the chair: chrome base, red leather, footrest; it faces the mirror */
      const z=-9.35;b.st(9);b.tube([x,.03,z],[x,.07,z],.34,.32,20,0xc8ccd0,true);b.tube([x,.07,z],[x,.42,z],.065,.055,12,0xc8ccd0);b.box(x-.22,.20,z-.72,x+.22,.24,z-.52,0xc8ccd0,true);for(const s of[-1,1]){b.tube([x+s*.18,.42,z-.2],[x+s*.18,.22,z-.62],.016,.016,6,0xc8ccd0);b.box(x+s*.31-.045,.66,z-.26,x+s*.31+.045,.72,z+.22,0x26282c,true);b.tube([x+s*.31,.46,z-.05],[x+s*.31,.66,z-.05],.02,.02,6,0xc8ccd0);}
      b.st(0);const R=0xa02c2c;b.box(x-.28,.40,z-.30,x+.28,.50,z+.26,R,true);b.at(x,.50,z+.24,0);b.quad([-.27,0,.0],[.27,0,.0],[.25,.62,.13],[-.25,.62,.13],R);b.quad([.27,0,.09],[-.27,0,.09],[-.25,.62,.21],[.25,.62,.21],R);b.quad([.27,0,0],[.27,0,.09],[.25,.62,.21],[.25,.62,.13],R);b.quad([-.27,0,.09],[-.27,0,0],[-.25,.62,.13],[-.25,.62,.21],R);b.quad([-.25,.62,.13],[.25,.62,.13],[.25,.62,.21],[-.25,.62,.21],R);b.m=null;b.st(9);for(const s of[-1,1])b.tube([x+s*.08,1.10,z+.41],[x+s*.08,1.24,z+.43],.009,.009,5,0xc8ccd0);b.st(0);b.box(x-.14,1.22,z+.38,x+.14,1.36,z+.46,R,true);b.shade(x,z,1.5,1.7,.55);b.solid(x,z,.36,.42);}
    /* waiting: a bench, magazines, coats; a basin */
    seatB(-5.05,-6.6,2.2,Math.PI/2,0x24443c);b.seat(-5.02,-6.5,-Math.PI/2,.47);b.solid(-5.05,-6.6,.28,1.1);b.st(0);b.box(-5.2,.47,-6.1,-4.92,.49,-5.75,0xc4523e);b.box(-5.18,.49,-6.08,-4.95,.505,-5.8,0x2f5a7a);for(let k=0;k<4;k++){b.st(7);b.tube([-SF+.02,1.75,-7.4+k*.45],[-SF+.14,1.78,-7.4+k*.45],.015,.015,5,0x4a3020);}b.st(0);b.tube([-SF+.12,1.1,-7.4],[-SF+.10,1.72,-7.4],.16,.05,9,0x3a4a5a);b.tube([-SF+.12,1.0,-6.5],[-SF+.10,1.72,-6.5],.17,.05,9,0x7a2e2b);
    b.st(9);b.box(4.7,.74,-7.9,5.45,.92,-7.1,0xf4f4f0,true);b.tube([5.08,0,-7.5],[5.08,.74,-7.5],.09,.13,12,0xf4f4f0);b.tube([5.38,.92,-7.5],[5.38,1.12,-7.5],.02,.02,6,0xc8ccd0);b.tube([5.38,1.12,-7.5],[5.18,1.10,-7.5],.02,.02,6,0xc8ccd0);b.solid(5.1,-7.5,.4,.45);b.plant(4.9,-5.4,1.1,rn);
    /* a price list, and a pole by the door */
    picMesh(U,canTex(360,420,(c,w,h)=>{c.fillStyle='#1b2522';c.fillRect(0,0,w,h);c.strokeStyle='#ffd98a';c.lineWidth=6;c.strokeRect(10,10,w-20,h-20);c.fillStyle='#ffd98a';c.textAlign='center';c.font='italic 900 44px Rubik, sans-serif';c.fillText('CUTS',w/2,70);c.font='600 26px Rubik, sans-serif';c.fillStyle='#fff';[['Buzz','£12'],['Quiff','£18'],['Pixie','£20'],['Mohawk','£24'],['Curls','£25'],['Colour','from £12'],['Beard','£12']].forEach(([a,d],i)=>{c.textAlign='left';c.fillText(a,36,122+i*41);c.textAlign='right';c.fillText(d,w-36,122+i*41);});}),1.05,1.22,SF-.05,2.35,-9.4,-Math.PI/2);
    for(const s of[-1,1]){const x=s*2.35,z=-4.22;b.st(9);b.tube([x,1.45,z],[x,1.55,z],.10,.10,14,0xc8ccd0,true);b.tube([x,2.45,z],[x,2.55,z],.10,.07,14,0xc8ccd0,true);b.ball(x,2.60,z,.075,0xc8ccd0);b.box(x-.03,1.9,z-.3,x+.03,2.0,z,0x8a8f96);b.st(0);for(let j=0;j<20;j++)for(let i=0;i<12;i++){const a=i/12*6.2832,d=(i+1)/12*6.2832,y0=1.55+j*.045,y1=y0+.045,w=((i/12*2+j/10)%1+1)%1,c=w<.25?0xc4282a:w<.5?0xf4f0e6:w<.75?0x2f5fa8:0xf4f0e6;b.quad([x+Math.cos(d)*.075,y0,z+Math.sin(d)*.075],[x+Math.cos(a)*.075,y0,z+Math.sin(a)*.075],[x+Math.cos(a)*.075,y1,z+Math.sin(a)*.075],[x+Math.cos(d)*.075,y1,z+Math.sin(d)*.075],c);}}
who({kind:'staff',top:0xe8e4d8,leg:0x1f4a44,x:-3.2,z:-8.42,yaw:0,pose:3},1);who({kind:'staff',top:0xe8e4d8,leg:0x1f4a44,x:1.5,z:-7.4,yaw:2.6,pose:0},1);
  who({kind:'hood',x:-3.2,y:.03,z:-9.35,yaw:0,pose:10.3});who({kind:'casual',x:-4.98,y:.0,z:-7.2,yaw:-Math.PI/2,pose:11});});
  yield;
  /* ---- Aldmoor Bank ---- */
  unit(SF,-11.72,-Math.PI/2,U=>{shop(2,0xcfc8b8,0xe2dac6,0x4a2f1f,4,11.05);lights([[-3,-3.2],[3,-3.2],[0,-8.8]]);
    board('ALDMOOR BANK','Minding your pennies since 1871','#1f3a34','#ffd98a',4.7,0,3.48,.17,0,U);
    b.st(4);b.box(-4.6,0,-7.6,2.6,1.08,-6.9,0x5a3822);b.st(7);b.box(-4.7,1.08,-7.7,2.7,1.15,-6.76,0x2f3a36,true);b.shade(-1,-7,7.8,1.9,.6);b.solids.push([-4.7,2.7,-7.7,-6.75]);b.st(9);for(let k=0;k<=3;k++){const x=-4.6+k*2.4;b.box(x-.03,1.15,-7.28,x+.03,2.5,-7.22,brass);}b.box(-4.63,2.46,-7.29,2.63,2.52,-7.21,brass,true);
    for(let k=0;k<3;k++){const x=-3.4+k*2.4;U.add(glassMesh(2.3,.95,x,1.98,-7.25,0));picMesh(U,canTex(192,64,(c,w,h)=>{c.fillStyle='#1f3a34';c.fillRect(0,0,w,h);c.fillStyle='#ffd98a';c.font='800 34px Rubik, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(k===2?'LOANS':'TILL '+(k+1),w/2,h/2+2);}),.9,.3,x,2.70,-7.20);till(x-.5,-7.35,Math.PI);if(k!==1)b.people.push(look(rn,{kind:'staff',top:0x24443c,leg:0x22252c,x,z:-8.3,yaw:Math.PI,pose:3}));}
    /* the vault, shut, and proud of it */
    b.at(3.9,1.75,-11.0,0).st(9);b.tube([0,0,0],[0,0,.18],1.30,1.30,36,0x55585c,true);b.tube([0,0,.18],[0,0,.30],1.12,1.09,36,0x9ea3a8,true);b.tube([0,0,.30],[0,0,.36],.28,.28,20,brass,true);for(let k=0;k<5;k++){const a=k*1.2566;b.tube([0,0,.40],[Math.cos(a)*.6,Math.sin(a)*.6,.40],.03,.03,6,brass);b.ball(Math.cos(a)*.6,Math.sin(a)*.6,.40,.055,brass);}for(let k=0;k<12;k++){const a=k/12*6.283;b.tube([Math.cos(a)*.98,Math.sin(a)*.98,.28],[Math.cos(a)*.98,Math.sin(a)*.98,.34],.06,.06,8,0x6a6e74,true);}b.m=null;
    /* a rope queue on a green rug, two marble columns, a desk for the sit-down sort of talk */
    b.st(0);b.box(-1.9,.031,-6.4,-.1,.040,-.6,0x24443c,true);for(const x of[-1.82,-.24])b.box(x,.040,-6.4,x+.06,.043,-.6,0xc9a45a,true);b.st(9);for(const x of[-2.2,.2])for(const z of[-5.6,-4.2,-2.8]){b.tube([x,.03,z],[x,.95,z],.025,.025,8,brass);b.tube([x,.03,z],[x,.06,z],.16,.15,14,brass,true);b.ball(x,.98,z,.045,brass);b.solid(x,z,.06,.06);}b.st(0);for(const x of[-2.2,.2])for(const z of[-5.6,-4.2])for(let k=0;k<8;k++){const y=t=>.86-.2*Math.sin(t*Math.PI);b.tube([x,y(k/8),z+k/8*1.4],[x,y((k+1)/8),z+(k+1)/8*1.4],.022,.022,6,0x7a2430);}
    for(const x of[-4.6,4.6]){b.st(5);b.tube([x,0,-4.6],[x,IH2,-4.6],.25,.22,18,0xe4e0d4);b.box(x-.33,0,-4.93,x+.33,.22,-4.27,0xd6d0c0,true);b.box(x-.31,IH2-.22,-4.91,x+.31,IH2,-4.29,0xd6d0c0);b.solid(x,-4.6,.3,.3);}
    b.st(7);b.box(2.4,.72,-3.0,4.6,.77,-2.0,0x5a3822,true);for(const x of[2.5,4.5])b.box(x-.05,0,-2.95,x+.05,.72,-2.05,0x4a2f1f);b.shade(3.5,-2.5,2.8,1.8,.5);b.solid(3.5,-2.5,1.1,.5);b.st(0);b.box(3.1,.77,-2.7,3.4,.785,-2.3,0xf0ece2);b.chair(3.5,-3.5,Math.PI,0x24443c);b.chair(3.2,-1.5,0,0x24443c);b.people.push(look(rn,{x:3.5,y:-.01,z:-3.45,yaw:Math.PI,pose:10,kind:'staff',top:0x24443c}),look(rn,{kind:'coat',x:-1.0,z:-6.1,yaw:0,pose:0}));b.solid(-1,-6.1,.16,.16);
    cashpoint(-4.7,-1.2,Math.PI/2);cashpoint(-4.7,-2.5,Math.PI/2);b.solids.push([-5.5,-4.35,-3,-.7]);picMesh(U,landscapeTex(0),1.5,1.05,5.44,2.3,-2.5,-Math.PI/2);b.plant(4.8,-1.0,1.1,rn);b.plant(-4.8,-6.1,1.0,rn);});
  yield;
  /* ---- the Aldbury Café, with half its tables out in the arcade ---- */
  const cafeSet=(U,x,z,n)=>{b.roundTable(x,z,.43);for(let k=0;k<n;k++){const a=k/n*6.283+.4,cx=x+Math.cos(a)*.74,cz=z+Math.sin(a)*.74;b.chair(cx,cz,Math.atan2(Math.cos(a),Math.sin(a)));if(rn()<.42)b.people.push(look(rn,{x:x+Math.cos(a)*.70,y:-.01,z:z+Math.sin(a)*.70,yaw:Math.atan2(Math.cos(a),Math.sin(a)),pose:rn()<.3?11:10}));}foodAt(U,rn()<.5?'mug':'cup-coffee',x+.14,.77,z+.1,.12,rn()*6);foodAt(U,['cookie-chocolate','muffin','croissant','cake'][Math.floor(rn()*4)],x-.12,.77,z-.08,.13,rn()*6);};
  unit(-SF,-23.2,Math.PI/2,U=>{shop(1,0x9a6b45,0xe6d6b4,0x5b7c6e,4,11.05);board('ALDBURY CAFÉ','Bacon rolls, proper tea, no rush','#3f6054','#f3e6c8',4.7,0,3.48,.17,0,U);
    const zc=-7.4;b.st(4);b.box(-4.3,0,zc-.4,3.2,1.04,zc+.4,0x3f6054);b.st(7);b.box(-4.4,1.04,zc-.5,3.3,1.12,zc+.52,0x7a4c2c,true);b.shade(-.5,zc+.3,8,2,.6);b.solids.push([-4.4,3.3,zc-.5,zc+.52]);
    b.at(-3.0,1.12,zc,Math.PI).st(9);b.box(-.52,.05,-.26,.52,.52,.28,0xb9bdc2);b.box(-.56,.50,-.30,.56,.58,.32,0x9ea3a8);b.box(-.46,0,-.34,.46,.06,.1,0x55585c);for(const x of[-.26,.26]){b.tube([x,.36,-.28],[x,.28,-.28],.045,.045,9,0x35383c,true);b.tube([x,.31,-.30],[x,.29,-.52],.016,.02,6,0x1d1512);}b.st(0);for(let k=0;k<7;k++)b.tube([-.42+k*.14,.58,0],[-.42+k*.14,.67,0],.038,.045,9,0xf0ece2);b.m=null;till(-1.3,zc,Math.PI);
    b.st(9);b.box(.3,1.12,zc-.32,2.8,1.17,zc+.36,0x3a3d42);for(const y of[1.36,1.62])b.box(.3,y,zc-.28,2.8,y+.012,zc+.30,0xc8d2d4,true);for(const x of[.3,2.8])for(const z of[zc-.30,zc+.34])b.tube([x,1.15,z],[x,1.66,z],.012,.012,5,0xb9bdc2);U.add(glassMesh(2.5,.5,1.55,1.40,zc+.35,0));
    foodAt(U,'cake-slicer',.65,1.17,zc,.32);foodAt(U,'pie',1.2,1.17,zc,.28);foodAt(U,'cake',1.75,1.17,zc,.30);for(let k=0;k<3;k++)foodAt(U,'muffin',2.2+k*.18,1.17,zc+(k%2)*.12,.12);for(let k=0;k<5;k++){foodAt(U,k%2?'donut-sprinkles':'donut-chocolate',.5+k*.17,1.372,zc+.02+(k%2)*.14,.13);foodAt(U,'croissant',1.5+k*.2,1.372,zc+.02+(k%2)*.12,.18,.5+k);}
    b.st(8);b.quad([-5.4,.95,-11.03],[5.4,.95,-11.03],[5.4,1.65,-11.03],[-5.4,1.65,-11.03],0xe4e2d6);b.st(4);b.box(-5.2,0,-11.04,5.2,.9,-10.5,0x4a6a5e);b.st(7);b.box(-5.3,.9,-11.05,5.3,.95,-10.45,0x7a4c2c);for(const y of[1.75,2.3]){b.st(7);b.box(-5.2,y,-11.04,-2.0,y+.04,-10.74,0x7a4c2c,true);b.box(2.6,y,-11.04,5.2,y+.04,-10.74,0x7a4c2c,true);b.st(0);for(const[x0,x1]of[[-5.1,-2.1],[2.7,5.1]])for(let x=x0;x<x1;x+=.2+rn()*.08)rn()<.6?b.tube([x,y+.04,-10.9],[x,y+.13,-10.9],.036,.044,9,_p(rn,[0xf0ece2,0x3f7686,0xc4523e])):b.tube([x,y+.04,-10.9],[x,y+.22,-10.9],.05,.05,9,_p(rn,[0x6b4226,0xb98b4a,0x8a9a5a]));}
    picMesh(U,boardTexC(['HOT','Flat white  £4','Pot of tea  £3','Refills of tea: ask']),1.45,1.27,-1.1,2.55,-11.0);picMesh(U,boardTexC(['TO EAT','Bacon roll  £6','Cake  £3','Cake for tea  £3']),1.45,1.27,.5,2.55,-11.0);picMesh(U,boardTexC(['TODAY','Bring back the','good teaspoons','please']),1.3,1.27,2.0,2.55,-11.0);
    b.people.push(look(rn,{kind:'staff',top:0xf0ece2,leg:0x26392f,x:-1.0,z:-8.5,yaw:Math.PI,pose:3}));cafeSet(U,-3.6,-3.9,2);cafeSet(U,-.6,-4.4,3);cafeSet(U,3.6,-4.2,2);
    b.st(4);b.box(4.75,0,-6.4,5.45,.42,-1.2,0x5a3b28);b.st(0);b.box(4.72,.42,-6.4,5.45,.52,-1.2,0x8a3b32,true);b.box(5.3,.52,-6.4,5.45,1.1,-1.2,0x8a3b32);b.solids.push([4.72,5.5,-6.4,-1.2]);
    for(const x of[-3.6,-.6,3.6]){b.st(0);b.tube([x,2.8,-4.2],[x,IH2,-4.2],.007,.007,4,0x1c1c1c);b.st(9);b.tube([x,2.55,-4.2],[x,2.8,-4.2],.24,.05,16,0xc48a35);b.st(6);b.quadDisc(x,2.58,-4.2,.18,0xffd08a);}lights([[-2,-9.0],[2.4,-9.0]]);b.plant(-4.8,-1.0,1.2,rn);picMesh(U,landscapeTex(1),1.4,1.05,-5.43,2.2,-4,Math.PI/2);});
  for(const[x,z]of[[-3.35,-19.4],[-3.35,-22.4],[-3.35,-25.3]])cafeSet(inner,x,z,3);
  yield;
  /* ---- Pixel Pit Games ---- */
  unit(SF,-23.2,-Math.PI/2,U=>{const N=[0xff4f9a,0x47d6ff,0xffb347,0x7cf2a0,0xb98aff];shop(3,0x241c46,0x33275f,0x1f1840,0,11.05,0x1a1433);board('PIXEL PIT GAMES','New games for your phone','#120c26','#ff5fa8',4.7,0,3.48,.17,0,U);lights([[-3,-3.6],[3,-8.4]],0xcdb6ff);
    /* cabinets down the left, screens alive */
    [-8.6,-7.3,-6.0,-4.7,-3.4,-2.1].forEach((z,k)=>{const c=[0x7a1f3a,0x1f3a7a,0x2a6a4a,0x8a5a1a,0x4a2a7a,0x1f6a7a][k],n=N[k%5];b.at(-4.9,0,z,Math.PI/2);b.st(9);b.box(-.40,0,-.5,.40,.92,.35,c);b.box(-.40,.92,-.5,.40,1.95,-.12,c);for(const s of[-1,1]){b.box(s*.40-.025,0,-.5,s*.40+.025,1.95,-.05,0x15131f);b.quad([s*.41,.9,.38],[s*.41,.9,-.1],[s*.41,1.95,-.05],[s*.41,1.25,.0],0x15131f);}
      b.st(0);b.quad([-.38,.92,.40],[.38,.92,.40],[.38,1.02,.0],[-.38,1.02,.0],0x15131f);for(let q=0;q<4;q++)b.cbox(.02+q*.09,1.0,.2,.045,.03,.045,N[q]);b.tube([-.2,.97,.2],[-.2,1.12,.2],.012,.012,5,0x888888);b.ball(-.2,1.13,.2,.032,0xd03030);
      b.st(10,k*10+5);b.quad([-.33,1.06,.0],[.33,1.06,.0],[.33,1.56,-.11],[-.33,1.56,-.11],0xffffff);b.st(6);b.quad([-.39,1.66,-.06],[.39,1.66,-.06],[.39,1.93,-.03],[-.39,1.93,-.03],_gc.set(n).clone());for(let q=0;q<6;q++)b.cbox(-.22+q*.088,1.79,-.024,.055,.08,.006,0x181230);b.shade(0,.1,1.2,1.4,.6);b.m=null;b.solid(-4.95,z,.42,.5);});
    b.people.push(look(rn,{kind:'hood',x:-3.95,z:-6.0,yaw:Math.PI/2,pose:3}),look(rn,{kind:'casual',x:-3.95,z:-3.4,yaw:Math.PI/2,pose:3}));b.solid(-3.95,-6,.16,.16);b.solid(-3.95,-3.4,.16,.16);
    /* the counter across the back, and shelves of games behind it */
    b.st(9);b.box(-2.2,0,-8.9,3.9,1.02,-8.1,0x2a2150);b.st(6);b.box(-2.2,.98,-8.095,3.9,1.02,-8.08,0xff5fa8);b.box(-2.2,.06,-8.095,3.9,.09,-8.08,0x47d6ff);for(let k=0;k<17;k++)b.cbox(-1.9+k*.34,.62,-8.09,.2,.24,.012,_gc.set(N[k%5]).multiplyScalar(.62).clone());b.st(0);b.box(-2.3,1.02,-9.0,4.0,1.08,-7.98,0x16122a,true);b.shade(.8,-8.2,7,2,.6);b.solids.push([-2.3,4,-9,-7.98]);till(-1.2,-8.5,Math.PI);b.people.push(look(rn,{kind:'staff',top:0x47d6ff,leg:0x2a2150,hair:0xff5fa8,x:.9,z:-9.5,yaw:Math.PI,pose:3}));
    const spine=(x,y,z,dx,dz,n)=>{for(let k=0;k<n;k++){if(rn()<.06)continue;const c=_gc.set(_p(rn,[0xc4523e,0x2f6a9a,0x3c8a5a,0xd8a23a,0x7a4a9a,0x2a2c30,0xe0dccf,0xb0406a])).clone(),h=.24+rn()*.03;b.box(x+dx*k*.052-(dx?.022:.09),y,z+dz*k*.052-(dz?.022:.09),x+dx*k*.052+(dx?.022:.09),y+h,z+dz*k*.052+(dz?.022:.09),c);}};
    b.st(0);b.box(-5.2,.9,-11.04,5.2,2.4,-10.84,0x1c1734);for(const y of[1.0,1.46,1.92])spine(-5.0,y,-10.78,1,0,192);
    /* a telly with two beanbags, new games on a stand, and the board that matters */
    b.at(1.2,0,-4.6,0).st(0);b.box(-1.0,0,-.3,1.0,.55,.3,0x2a2150);b.box(-.85,.55,-.08,.85,1.55,.02,0x101014);b.st(10,75);b.quad([-.78,.62,.025],[.78,.62,.025],[.78,1.48,.025],[-.78,1.48,.025],0xffffff);b.shade(0,0,2.8,1.4,.55);b.m=null;b.solid(1.2,-4.6,1.0,.3);for(const[x,c]of[[.6,0xff4f9a],[1.9,0x47d6ff]]){b.st(0);b.ball(x,.24,-2.9,.46,_gc.set(c).multiplyScalar(.72).clone(),.27);b.ball(x,.42,-2.63,.36,_gc.set(c).multiplyScalar(.66).clone(),.26);b.shade(x,-2.85,1.5,1.5,.6);b.solid(x,-2.85,.32,.32);}b.people.push(look(rn,{kind:'hood',x:1.9,y:-.20,z:-3.1,yaw:0,pose:10}));
    picMesh(U,lbT,2.1,2.62,5.42,2.15,-3.4,-Math.PI/2);b.st(6);b.box(5.40,.80,-4.55,5.46,.85,-2.25,0x47d6ff);b.box(5.40,3.45,-4.55,5.46,3.50,-2.25,0x47d6ff);for(const z of[-4.55,-2.30])b.box(5.40,.80,z,5.46,3.50,z+.05,0x47d6ff);
    ltBar(b,U,5.42,-6.45,-Math.PI/2,3,{w:.92,c:0x2a2150,top:0x4a3f7a,felt:0x47d6ff,chair:0x5a3db8});
    ['BRAWL','DRAGON','SPACE'].forEach((t,k)=>picMesh(U,posterTex(t,[0,2,3][k]),.85,1.2,5.42,2.4,-5.4-k*1.1,-Math.PI/2));b.st(6);for(const s of[-1,1])b.box(s*5.38-.03,4.3,-10.9,s*5.38+.03,4.35,-.3,0xff5fa8);b.box(-5.4,4.3,-11.0,5.4,4.35,-10.95,0x47d6ff);});
  yield;
  /* a cash machine on the corner of the bank, for people in a hurry, and a bench opposite */
  cashpoint(SF-.05,-5.35,-Math.PI/2);b.solids.push([5.05,5.6,-5.9,-4.8]);b.st(7);b.box(-5.35,.38,-6.1,-4.85,.46,-4.7,0x7a4c2c,true);for(const z of[-5.75,-5.05])b.seat(-5.07,z,-Math.PI/2,.46);b.st(9);for(const z of[-6,-4.8])b.box(-5.3,0,z-.03,-4.9,.38,z+.03,0x3a3d42);b.solids.push([-5.4,-4.8,-6.15,-4.65]);
  /* out in the arcade: planters low enough to see over, shoppers */
  for(const z of[-9.2,-15]){b.st(8);b.box(-.95,0,z-.42,.95,.46,z+.42,0x8fb0a8);b.st(0);b.box(-.88,.45,z-.35,.88,.465,z+.35,0x33251b,true);for(let k=0;k<26;k++){const x=(rn()-.5)*1.6,Z=z+(rn()-.5)*.55,y=.5+rn()*.16;b.cbox(x,y,Z,.13,.18,.13,[0x4c6b32,0x5c7a34,0x3f5c2c,0xd8503f,0xf0c23a,0xe8e4d8][k%6]);}b.shade(0,z,2.7,1.6,.5);b.solids.push([-.95,.95,z-.42,z+.42]);}
  who({kind:'coat',x:2.8,z:-9.4,yaw:-2.0,pose:0},1);who({kind:'casual',x:2.2,z:-10.1,yaw:.9,pose:0},1);who({kind:'hood',x:3.4,z:-20.3,yaw:-1.7,pose:1},1);who({kind:'casual',x:-2.6,z:-13.9,yaw:1.2,pose:0},1);who({kind:'coat',x:1.5,z:-26.8,yaw:.2,pose:0},1);
  finish(b,mallMat2);
  yield;
  /* ---- the cinema across the end ---- */
  cineBuild({g,inner,r,rects,solids,SF,HW,HB,IH2,H,CR,who:null});
  return rects.concat(solids);});
}
for(const r of SHELL_REQ)if(r.type==='mall')makeMall(r);

/* ---- the stock ----
   Mannequins and helmets are the real clothes from courier.js, frozen into one mesh the first time you come near: one item a frame. */
function bakeInto(b,geo,mx){const P_=geo.attributes.position,N=geo.attributes.normal,K=geo.attributes.color,v=new THREE.Vector3(),n=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(mx),c=new THREE.Color(),k=b.k,fl=mx.determinant()<0,I=geo.index.array;
  for(let i=0;i<P_.count;i++){v.fromBufferAttribute(P_,i).applyMatrix4(mx);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();c.fromBufferAttribute(K,i);b.v(v.x,v.y,v.z,n.x,n.y,n.z,c);}for(let i=0;i<I.length;i+=3)fl?b.i.push(k+I[i],k+I[i+2],k+I[i+1]):b.i.push(k+I[i],k+I[i+1],k+I[i+2]);}
const _mbI=new THREE.Matrix4();
function mannequin(b,look,x,y,z,yaw,lid){const kit=courierKit(look,BIKE_COL,true),c=makeCourier({fp:true,kit});c.back=false;c.seed=2;courierWalk(c,0,0,false);c.g.position.set(x,y,z);c.g.rotation.y=yaw;c.g.scale.setScalar(cbTall(look));c.g.updateMatrixWorld(true);for(const q of skirtBaked(c))bakeInto(b,q,c.g.matrixWorld);c.g.traverse(m=>{if(m.isSkinnedMesh){const q=cbStill(m);bakeInto(b,q,_mbI);q.dispose();}else if(m.isMesh&&!(c.skirt&&(m===c.skirt.m||m===c.skirt.b)))bakeInto(b,m.geometry,m.matrixWorld);});
  const h=new THREE.Matrix4().makeTranslation(0,1.6355,-.02).premultiply(c.g.matrixWorld);if(lid)bakeInto(b,kit.G.lid,h);{const p=new Tint(),W=new THREE.Color(.90,.87,.80);pkSheet(p,[[-.215,.050],[-.10,.044],[-.098,.044]].map(([q,w])=>pkRing(14,q,w,w,w,0,.006)),W);if(!lid)pkSheet(p,HEADT.map(r=>pkRing(20,r[0],Math.max(0,r[1]-.004),r[2]*.92,r[3]>0?r[3]*.96:r[3])),W);else pkSheet(p,[[-.21,.06],[-.10,.05]].map(([q,w])=>pkRing(14,q,w,w,w)),W);const G=p.build();G.scale(1.2,1.2,1.2);bakeInto(b,G,h);G.dispose();}
  b.st(9);b.tube([x,y,z],[x,y+.02,z],.24,.24,20,0x9ea3a8,true);b.st(0);kit.dispose();}
function mallTick(){if(!MALLS.length)return;const sh=MALLS[0];if(!sh.room.done)return;
  if(sh.vault)sh.vault.emissiveIntensity=FX.night.value*.75;
  if(sh.stocked||Math.hypot(sh.x-bodyX(),sh.z-bodyZ())>170)return;
  if(!sh.stk){const b=sh.stk=new Room();b.st(0);const M=(...a)=>mallJobs.push(()=>mannequin(b,...a)),L=(i,x,y,z,ry)=>mallJobs.push(()=>{const G=helmetGeo(i,BIKECOLS[(i*3+COOP.col)%8][1]);bakeInto(b,G,new THREE.Matrix4().makeRotationY(ry).setPosition(x,y+.142,z));G.dispose();});
    /* [sex, jacket, trousers, gloves, helmet] */
    skirtRail(j=>mallJobs.push(j),b,skirtsFor(),-8.5,1.60,.9,2.0,0);
    M([1,1,12,2,0,0,0,0,0,0],-14.9,.16,10.8,Math.PI-.15);M([0,4,5,1,0,0,0,0,0,0],-13.4,.16,10.9,Math.PI+.1);M([1,11,2,0,5,0,0,0,0,0],-11.9,.16,10.8,Math.PI-.1,true);M([0,6,1,1,4,0,0,0,0,0],-10.4,.16,10.9,Math.PI+.2,true);
    M([0,13,2,2,2,0,0,0,0,0],-13.6,.03,-2.6,Math.PI+.5,true);M([1,3,17,5,0,0,0,0,0,0],-12.2,.03,-2.9,Math.PI-.1);
    HELMETS.filter(h=>!h.nv).forEach((h,i,A)=>{L(i,7.0+(i%6)*1.68,i<6?1.03:1.67,-5.70,Math.PI);L((i*5+4)%A.length,7.8+(i%6)*1.62,i<6?2.31:.55,-5.70,Math.PI+.3);});
    [[9.8,2.2,9],[12.2,2.2,10],[9.8,5.6,3],[12.2,5.6,7],[11,3.9,11]].forEach(([x,z,i])=>L(i,x,1.03,z,Math.PI+.4*Math.sin(x*3+z)));[[8.6,0,.65],[10.2,5,.95],[11.8,2,.65],[13.4,8,.95],[14.8,6,.65]].forEach(([x,i])=>L(i,x,x%1<.5?.95:.65,10.82,.15*Math.sin(x*9)+0*i+Math.PI));
    GLOVES.filter(G=>!G.nv).forEach((G,i)=>mallJobs.push(()=>{for(const s of[-1,1]){const g=courierGeo('mitt',[0,0,0,i,0,0,0,0,0,0]),m=new THREE.Matrix4().makeRotationZ(-Math.PI/2*.98).premultiply(new THREE.Matrix4().makeRotationY(Math.PI/2+s*.16)).setPosition(-9.0+(i%3)*.6+s*.075,.825,8.62+(i>2?.52:0));bakeInto(b,g,m);g.dispose();}}));
    mallJobs.push(()=>{const m=new THREE.Mesh(b.build(),mallMat);sh.inner.add(m);sh.stocked=true;sh.stk=null;});}
  if(mallJobs.length&&oddJob())mallJobs.shift()();}
