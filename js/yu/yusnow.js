/* ---------- the stable at Snow at the Door ----------
   Rose's idea. Three boxes and a place for the saddles under one long roof with its corners up, all of it timber, and a paddock in the snow in front. Where it stands is SNF in js/am/yupark.js;
   Inkstone, Persimmon and First Snow are in js/horses.js (HSITE.snow), and so is everything they do all day. Called from the house's own plan (js/yu/yupark5.js), since it's part of the place.
   u along the front, v out from it, y up from the yard. p: the house's builder, S: the house's list of what's solid, in its own metres */
function*ySnowStable(p,B,S){
  const T=0x6a5240,RG=0x3a2c22,PL=0xa67a4c,PD=0x6a4630,DK=0x4a3024,RD=0x8a2a22,HAY=0xb89a50,K=(...a)=>YUK.box(p,...a),r=mulberry(1712),at=()=>p.at(SNF.U,0,SNF.V,0),off=()=>{p.m=null;},
    sol=(a,b,c,d)=>S.push([SNF.U+a,SNF.U+b,SNF.V+c,SNF.V+d]),gy=(u,v)=>{const[x,z]=SNF.W(u,v);return groundH(x,z)-B.y;},E=2.95,L0=-5.2,L1=5.5,Z0=-4.6,PA=[-5.1,-2.1,.9,3.9],H=1.18;
  at();
  /* a floor of boards on sleepers, with straw on it where it's wanted */
  K(L0,-.9,Z0,L1,.03,.16,PD,12,.33);yhBoards(p,L0,L1,Z0,.16,.035,'z',0x7c5a3c);
  for(let n=0;n<3;n++){const a=PA[n],b=PA[n+1];p.quad([a+.08,.045,-.16],[b-.08,.045,-.16],[b-.08,.045,Z0+.2],[a+.08,.045,Z0+.2],0xa88c4c);for(let i=0;i<70;i++){const x=lerp(a+.3,b-.3,r()),z=lerp(Z0+.35,-.35,r()),t=r()*6.28,l=.10+.16*r();p.tube([x,.05+r()*.05,z],[x+Math.cos(t)*l,.05+r()*.06,z+Math.sin(t)*l],.006,.004,3,new THREE.Color(.74,.60,.30).multiplyScalar(.7+.5*r()));}yield;at();}
  /* the back and the two ends: boards, standing up, with a rail half way */
  K(L0,.03,Z0-.06,L1,E+.1,Z0+.06,PL,12,.41);sol(L0,L1,Z0-.1,Z0+.1);for(const y of[1.3,2.5])K(L0,y,Z0+.06,L1,y+.12,Z0+.12,DK,0);
  for(const x of[L0,L1]){K(x-.06,.03,Z0,x+.06,E+.1,0,PL,12,.47);sol(x-.1,x+.1,Z0,.05);K(x-.09,1.3,Z0,x+.09,1.42,0,DK,0);}
  /* between the boxes: solid as high as a horse's shoulder, then bars, so they can see who's next door */
  for(const x of PA.slice(1)){K(x-.045,.03,Z0,x+.045,1.45,-.08,PL,12,.52);K(x-.06,1.45,Z0,x+.06,1.54,-.08,DK,12,.2,true);for(let i=0;i<=14;i++){const z=lerp(Z0+.15,-.2,i/14);p.tube([x,1.54,z],[x,2.20,z],.018,.018,5,DK);}K(x-.05,2.20,Z0,x+.05,2.29,-.08,DK,12,.2,true);sol(x-.08,x+.08,Z0,0);}
  yield;at();
  /* the front: a post at every corner, a beam over them, and a half door to each box with lattice over it that stays open */
  for(const x of[L0+.08,...PA.slice(1),L1-.08]){K(x-.10,.03,-.10,x+.10,E+.05,.10,PD,12,.28);}
  K(L0-.15,E-.16,-.11,L1+.15,E+.10,.11,PD,12,.2,true);
  for(let n=0;n<3;n++){const a=PA[n]+(n?.10:.0),b=PA[n+1]-.10,w=b-a,m=(a+b)/2;K(a,.09,-.045,b,H,.045,PL,12,.61+n*.07,true);K(a-.01,H-.02,-.07,b+.01,H+.06,.07,DK,12,.2,true);for(const s of[-1,1]){for(const y of[.22,H-.20])K(a+.02,y,s*.045-.02,b-.02,y+.13,s*.045+.02,DK,0,0,true);}
    /* the cross on a stable door, and iron */for(const s of[-1,1])p.tube([m-s*(w/2-.1),.36,.072],[m+s*(w/2-.1),H-.24,.072],.032,.032,5,DK);for(const y of[.28,H-.14])p.tube([a+.05,y,.07],[a+.42,y,.07],.022,.014,5,0x26221f);p.geo(new THREE.TorusGeometry(.055,.012,6,14),C=>C.set(0x26221f),new THREE.Matrix4().setPosition(b-.16,.74,.085));
    /* a strip of lattice under the beam */for(let i=0;i<=8;i++){const x=lerp(a+.02,b-.02,i/8);K(x-.018,2.42,-.02,x+.018,E-.16,.02,RD,0);}for(const y of[2.42,2.60])K(a,y-.02,-.025,b,y+.02,.025,RD,0,0,true);
    sol(PA[n],PA[n+1],-.12,.12);}
  yield;at();
  /* the saddles' end: open at the front, with a red curtain tied back, three saddle bars, a shelf, brushes, and a hook for the lantern */
  for(let i=0;i<3;i++){const z=-1.35-i*1.0,x=L1-.06;p.tube([x,1.22,z],[x-.62,1.26,z],.055,.045,8,DK,true);p.soft(x-.56,1.28,z-.20,x-.10,1.46,z+.20,[0x8a1f26,0x1f5a4c,0x35507e][i]);p.soft(x-.50,1.43,z-.17,x-.16,1.56,z+.17,0x4a2a18);for(const s of[-1,1])p.tube([x-.33,1.40,z+s*.19],[x-.33,.98,z+s*.22],.012,.012,4,0x3a2214);}
  K(PA[3]+.05,1.55,Z0+.06,L1-.1,1.60,Z0+.36,PD,12,.3,true);for(let i=0;i<5;i++)p.soft(PA[3]+.18+i*.25,1.60,Z0+.12,PA[3]+.34+i*.25,1.68+.04*(i%2),Z0+.28,[0x7a5636,RD,0x3f6a58][i%3]);
  for(let i=0;i<3;i++){p.tube([PA[3]+.12,1.9,-1.0-i*.5],[PA[3]+.2,1.9,-1.0-i*.5],.02,.014,5,0x26221f);p.geo(new THREE.TorusGeometry(.13,.014,6,16),C=>C.set(0x3a2214),new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(PA[3]+.17,1.76,-1.0-i*.5));}
  /* hay, in a stack at the back of it */for(const[x,y,z]of[[4.35,0,-4.0],[5.0,0,-4.0],[4.66,.42,-4.0]])p.soft(x-.33,.03+y,z-.42,x+.33,.45+y,z+.42,HAY);sol(PA[3]+.1,L1-.1,Z0,-3.5);
  yield;at();
  /* under each name there's a hay net, just inside, where a horse can reach it */for(let n=0;n<3;n++){const x=PA[n]+.42;p.geo(_ico[1],0x7e6a38,new THREE.Matrix4().makeScale(.20,.30,.17).setPosition(x,1.52,-.42));p.tube([x,1.84,-.42],[x,2.9,-.2],.008,.008,4,0x3a2a1c);}
  /* the roof, like the house's: long, low, and turned up at the ends, out over the front on posts of its own */
  off();p.at(SNF.U+.15,E+.05,SNF.V-1.35,0);YUK.roof(p,yhRL(T,{hw:6.5,hd:4.35,y:0,h:2.35,t:'gable',lift:1.0,wx:5.35,wz:[1.35,3.25],sd:.52,nu:11,nv:5,under:0x5a3a28,line:0x6a4a34,end:.95,r:RG,tk:12}));yvWoody(()=>{for(const s of[-1,1])YUK.gable(p,s*5.33,3.25,.03,2.35,0,1,.4,s);});at();yield;at();
  for(const x of[L0-.1,-1.95,1.85,L1+.1]){K(x-.09,-.5,1.72,x+.09,E-.10,1.90,PD,12,.3);YUK.bracket(p,x,E-.42,1.72,1,[PD,RD],.62);sol(x-.11,x+.11,1.70,1.92);}K(L0-.4,E-.14,1.72,L1+.4,E+.06,1.90,PD,12,.2,true);
  /* a wind board at each end, painted, with a fish on it against fire */
  for(const s of[-1,1]){const x=.15+s*5.42;K(x-.03,E+1.45,-1.35-.28,x+.03,E+2.05,-1.35+.28,RD,0,0,true);p.geo(_ico[1],0xc8952e,new THREE.Matrix4().makeScale(.03,.09,.19).setPosition(x+s*.03,E+1.76,-1.35));}
  off();for(const u of[-5.0,-2.1,.9,3.9])yhLan(p,SNF.U+u,2.45,SNF.V+1.35,.55,0);HX.roof.push([SNF.U-6.2,SNF.U+6.5,SNF.V-5.4,SNF.V+2.8]);yield;at();
  /* stones to walk on along the front, and over to the house */
  for(let i=0;i<9;i++){const x=-4.4+i*1.18,z=2.5+.25*Math.sin(i*2.1);K(x-.44,-.4,z-.36,x+.44,.05,z+.36,YUC_.stone2,7,r());}
  /* a rail to tie up at, a block to get on from, carrots in a tub, a trough */
  {const[u,v]=HSITE.snow.tied,z=v+2.25;for(const s of[-1.15,1.15])p.tube([u+s,-.5,z],[u+s,1.18,z],.075,.065,7,PD,true);p.tube([u-1.3,1.06,z],[u+1.3,1.06,z],.055,.055,8,DK,true);for(const s of[-1.15,1.15])p.geo(_ico[1],RD,new THREE.Matrix4().makeScale(.09,.09,.09).setPosition(u+s,1.24,z));sol(u-1.3,u+1.3,z-.1,z+.1);}
  {const[u,v]=HSITE.snow.block;for(let k=0;k<3;k++)K(u-.38,0,v-.9+k*.34,u+.42,.23*(k+1),v+.7,[PL,PD,PL][k],12,.3);sol(u-.38,u+.42,v-.9,v+.7);}
  {const[u,v]=HSITE.snow.carrots;p.tube([u,0,v],[u,.52,v],.24,.30,14,PL);p.tube([u,.40,v],[u,.42,v],.27,.27,14,0x4a3020,true);for(const y of[.10,.38])p.tube([u,y,v],[u,y+.035,v],.258+.10*y,.264+.10*y,14,0x3a3430);for(let k=0;k<15;k++){const t=k*2.4,q=.03+.18*Math.sqrt(k/15),x=u+Math.cos(t)*q,z=v+Math.sin(t)*q;p.tube([x,.42,z],[x+Math.cos(t)*.05,.60+.04*(k%3),z+Math.sin(t)*.05],.012,.024,6,0xe0701c,true);p.tube([x+Math.cos(t)*.05,.60+.04*(k%3),z+Math.sin(t)*.05],[x+Math.cos(t)*.10,.72+.04*(k%3),z+Math.sin(t)*.09],.006,.003,3,0x4a7a2a);}sol(u-.28,u+.28,v-.28,v+.28);}
  yield;at();
  /* ---- the paddock: two rails on posts that follow the ground, a gate that only the horses use, and a round tub of hay in the middle ---- */
  const Q=HSITE.snow.pad,C=[[Q[0],Q[2]],[Q[1],Q[2]],[Q[1],Q[3]],[Q[0],Q[3]],[Q[0],Q[2]]],rot=SNF.rot,G=[1.2,3.0];
  for(let i=1;i<5;i++){const a=C[i-1],b=C[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/2.1);let q=null;for(let k=0;k<=n;k++){const u=lerp(a[0],b[0],k/n),v=lerp(a[1],b[1],k/n),y=gy(u,v);K(u-.07,y-.5,v-.07,u+.07,y+1.22,v+.07,PD,12,.3);p.tube([u,y+1.22,v],[u,y+1.32,v],.085,.03,6,RD,true);if(q)for(const h of[.52,1.02]){p.tube([q[0],q[1]+h,q[2]],[u,y+h,v],.045,.045,6,h>.8?PL:0x8c6642);}q=[u,y,v];}
    const[x,z]=SNF.W((a[0]+b[0])/2,(a[1]+b[1])/2);addCol({t:1,x,z,hw:Math.abs(b[0]-a[0])/2+.07,hd:Math.abs(b[1]-a[1])/2+.07,y0:B.y-4,y1:B.y+1.15,co:Math.cos(rot),si:Math.sin(rot),jmp:1},l/2+.2);yield;at();}
  for(const u of G){const y=gy(u,Q[2]);K(u-.10,y-.5,Q[2]-.10,u+.10,y+1.9,Q[2]+.10,PD,12,.3);p.tube([u,y+1.9,Q[2]],[u,y+2.06,Q[2]],.13,.04,8,RD,true);}
  {const[u,v]=HSITE.snow.ring,y=gy(u,v);p.tube([u,y-.3,v],[u,y+.62,v],.92,1.02,18,PL);p.tube([u,y+.46,v],[u,y+.50,v],.95,.95,18,HAY,true);for(const h of[.08,.48])p.tube([u,y+h,v],[u,y+h+.05,v],.95+.1*h,.96+.1*h,18,0x3a3430);p.geo(_ico[1],HAY,new THREE.Matrix4().makeScale(.82,.34,.82).setPosition(u,y+.52,v));for(let i=0;i<60;i++){const t=r()*6.28,q=.9*Math.sqrt(r()),x=u+Math.cos(t)*q,z=v+Math.sin(t)*q,h=y+.55+.28*(1-q*q);p.tube([x,h,z],[x+Math.cos(t+1)*.14,h+.05+.08*r(),z+Math.sin(t+1)*.14],.007,.004,3,new THREE.Color(.74,.60,.30).multiplyScalar(.7+.5*r()));}const[x,z]=SNF.W(u,v);addCirc(x,z,1.05,B.y-3,B.y+1);}
  off();
  /* the names over the doors. What's on them is drawn by js/horses.js, whenever one changes */
  for(let n=0;n<3;n++){const b=hyCanvas(1.25,.32,400,102,.22),x=(PA[n]+PA[n+1])/2;b.m.position.set(SNF.U+x,2.24,SNF.V+.075);B.g.add(b.m);SNB.push(b);at();K(x-.68,2.05,.02,x+.68,2.43,.065,DK,0,0,true);off();}HO.sig='';
}
