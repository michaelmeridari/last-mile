/* ---------- the courier ----------
   One jointed character for everybody: your own body in first person (without the head, which is where the
   camera is), and your mate's in co-op. Joints are worked out every frame: hands go to the grips and feet to
   the pegs, so arms bend by themselves as the bars turn. Same axes as the bike: -z forward, feet at y=0. */
const HAIRDOS=[['Short, brown',0x4a3222,0],['Short, dark',0x1c1a1c,0],['Short, grey',0x9a9690,0],['Long, brown',0x5a3a24,1],['Long, red',0x9a3c1c,1],['Long, fair',0xd0a860,1],['Long, dark',0x201a1e,1]];
const C_JKT=new THREE.Color(.145,.175,.235),C_JKT2=new THREE.Color(.10,.12,.165),C_CRM=new THREE.Color(.80,.76,.66),C_ORG=new THREE.Color(.82,.42,.12),C_LEA=new THREE.Color(.105,.098,.10),C_LEA2=new THREE.Color(.16,.15,.15),C_DEN=new THREE.Color(.17,.19,.225),C_DEN2=new THREE.Color(.12,.135,.165),C_SKIN=new THREE.Color(.86,.64,.50);
const courierMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x1a1a1a,shininess:18,side:THREE.DoubleSide}),{key:'courier',color:'diffuseColor.rgb*=.93+.10*vn(vWP.xz*31.+vWP.y*47.);'});
/* blob also makes the birds and the wildlife */
const blob=(p,c,r,col,rx,ry,rz)=>p.geo(new THREE.SphereGeometry(1,16,12),(C,x,y,z)=>C.copy(col),new THREE.Matrix4().compose(new THREE.Vector3(...c),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(...r)));
/* the clothes and head use the same kit as the townspeople (people.js), with real colours in place of theirs */
class Tint extends GB{constructor(pal){super();this.pal=pal||[];this.col=C_JKT;}tone(t){this.col=t.isColor?t:this.pal[t]||C_JKT;return this;}v(x,y,z,nx,ny,nz){return super.v(x,y,z,nx,ny,nz,this.col);}}
/* limb: rings [y, half width, front, back, z] from the top down; one colour per gap */
const cLimb=(p,L,n,tones)=>{const t=Array.isArray(tones)?tones.slice().reverse():tones;const R=L.slice().reverse(),E=r=>[r[0],0,0,0,r[4]];pkSheet(p,[E(R[0]),...R,E(R[R.length-1])].map(r=>pkRing(n,r[0],r[1],r[2],r[3],0,r[4]||0,r[5]||.95)),Array.isArray(t)?[t[0],...t,t[t.length-1]]:t);};
const ARM=[.300,.262],LEG=[.45,.445];
const T_JKT=[[-.045,.176,.132,.136,.88],[-.035,.182,.137,.140,.88],[.005,.182,.137,.139,.88],[.015,.178,.132,.134,.88],[.100,.170,.124,.122,.88],[.200,.177,.127,.122,.88],[.232,.181,.129,.124,.88],[.262,.184,.130,.126,.88],[.330,.188,.123,.128,.88],[.385,.188,.108,.120,.90],[.424,.168,.090,.102],[.450,.126,.072,.086],[.470,.080,.062,.070]];
const _cg={};
/* limbs hang down -y from their joint, with -z as the front */
function courierGeo(k){if(_cg[k])return _cg[k];const p=new Tint(),L=(l,t,n)=>cLimb(p,l,n||16,t),on=(x,y,o,bk)=>pkOn(T_JKT,x,y,o,bk),line=(x0,x1,y0,y1,o,t,w,nv)=>pkPatch(p,(u,v)=>on(lerp(x0,x1,v)+u*w,lerp(y0,y1,v),o),1,nv||4,t);
  const S1=new THREE.Color(.105,.128,.178),MET=new THREE.Color(.52,.53,.55);   /* seams; zips */
  if(k==='upper'){L([[.034,.012,.014,.014],[.030,.026,.032,.032],[.016,.043,.051,.050],[-.012,.0545,.0620,.0610],[-.05,.0570,.0660,.0650],[-.098,.0570,.0635,.0625],[-.100,.0580,.0645,.0635],[-.122,.0570,.0635,.0625],[-.124,.0555,.0620,.0610],[-.20,.0520,.0570,.0570],[-.27,.0490,.0530,.0545],[-.318,.0455,.0490,.0515],[-.340,.025,.028,.032]],[C_JKT,C_JKT,C_JKT,C_JKT,C_JKT,C_ORG,C_ORG,C_ORG,C_JKT,C_JKT,C_JKT,C_JKT]);
    p.tube([0,.030,-.050],[0,-.095,-.0655],.0022,.0022,4,S1);}
  if(k==='fore'){L([[.042,.022,.026,.028],[.022,.044,.047,.050],[-.01,.0485,.0510,.0530],[-.05,.0490,.0520,.0530],[-.105,.0475,.0505,.0500],[-.107,.0485,.0515,.0510],[-.132,.0470,.0500,.0495],[-.134,.0460,.0490,.0485],[-.20,.0410,.0440,.0430],[-.236,.0390,.0420,.0410],[-.238,.0420,.0450,.0440],[-.268,.0410,.0435,.0425],[-.272,.034,.036,.036]],[C_JKT,C_JKT,C_JKT,C_JKT,C_CRM,C_CRM,C_CRM,C_JKT,C_JKT,C_JKT2,C_JKT2,C_JKT2]);
    /* a padded elbow */
    pkSheet(p,[[-.052,.012,.004],[-.040,.030,.016],[0,.036,.021],[.028,.027,.016],[.040,.010,.004]].map(([y,w,d])=>[-1,-.6,0,.6,1].map(u=>[-u*w,y,.0525+d*(1-u*u)-.010-.016*u*u])),S1,{open:true});}
  if(k==='thigh'){L([[.075,.030,.045,.045,.006],[.058,.066,.080,.085,.006],[.02,.0840,.0960,.1040,.004],[-.06,.0855,.0980,.1030,.002],[-.16,.0800,.0930,.0910,-.002],[-.27,.0700,.0810,.0760,-.004],[-.37,.0625,.0700,.0680,-.004],[-.43,.0590,.0640,.0660,-.002],[-.475,.0540,.0560,.0620,.000],[-.500,.030,.030,.036,.004]],C_DEN);
    for(const s of[-1,1])pkPatch(p,(u,v)=>{const y=lerp(-.40,.01,v),w=pkLin(-y,[[0,.0845],[.06,.0855],[.16,.0800],[.27,.0700],[.40,.0607]]);return[s*(w+.0014),y,-u*s*.0022];},1,6,C_DEN2);}
  if(k==='shin'){L([[.046,.028,.030,.034,.002],[.028,.0530,.0550,.0600,.001],[0,.0575,.0610,.0640,0],[-.05,.0565,.0600,.0640,.004],[-.12,.0575,.0590,.0720,.006],[-.185,.0560,.0570,.0680,.006],[-.187,.0620,.0640,.0740,.006],[-.212,.0610,.0630,.0730,.006],[-.214,.0590,.0610,.0710,.006],[-.30,.0510,.0560,.0590,.004],[-.38,.0460,.0540,.0530,.002],[-.44,.0470,.0580,.0530,.002],[-.47,.040,.050,.046,.002]],[C_DEN,C_DEN,C_DEN,C_DEN,C_DEN,C_LEA2,C_LEA2,C_LEA2,C_LEA,C_LEA,C_LEA,C_LEA]);
    /* knee pad, a buckled strap */
    pkSheet(p,[[-.082,.020,.002],[-.066,.036,.012],[-.02,.043,.017],[.020,.040,.015],[.040,.024,.003]].map(([y,w,d])=>[-1,-.6,0,.6,1].map(u=>[u*w,y,-.0585-d*(1-.5*u*u)+.034*u*u])),C_LEA2,{open:true});
    pkSheet(p,[-.345,-.322].map(y=>pkRing(14,y,.0520,.0585,.0590,0,.004,.95)),C_LEA2);p.cbox(-.052,-.333,-.012,.010,.026,.026,MET,true);}
  if(k==='boot'){const R=(y,w,f,b,e)=>pkRing(20,y,w,f,b,0,.004,e||.82);
    pkSheet(p,[R(-.100,.043,.172,.058),R(-.098,.0465,.180,.062),R(-.074,.0480,.182,.064),R(-.072,.0440,.174,.060),R(-.050,.0450,.166,.060),R(-.026,.0430,.138,.058),R(-.004,.0440,.100,.056),R(.022,.0460,.070,.054,.95),R(.055,.0465,.058,.054,.95)],[C_LEA2,C_LEA2,C_LEA2,C_LEA,C_LEA,C_LEA,C_LEA,C_LEA]);
    pkPatch(p,(u,v)=>[u*.046,-.0995,lerp(-.168,.060,v)],2,1,C_LEA2,{flip:true});
    /* stitched toe cap */
    pkPatch(p,(u,v)=>{const a=u*1.1;return[Math.sin(a)*.040,lerp(-.066,-.036,v),-.055-lerp(.120,.090,v)*Math.pow(Math.cos(a),.7)+.004-.004];},8,1,C_LEA2);}
  if(k==='pelvis'){const P=[[-.135,.045,.055,.05],[-.105,.110,.095,.085],[-.055,.162,.122,.120],[.0,.170,.124,.128],[.066,.158,.112,.114],[.070,.163,.117,.119],[.100,.161,.115,.117],[.12,.150,.106,.108]];
    pkSheet(p,P.map(r=>pkRing(20,r[0],r[1],r[2],r[3],0,.004,.92)),[C_DEN,C_DEN,C_DEN,C_DEN,C_LEA,C_LEA,C_LEA]);p.cbox(0,.085,-.115,.048,.034,.012,new THREE.Color(.75,.62,.3),true);}
  if(k==='torso'){ /* origin at the hips; shoulders .405 up */
    pkSheet(p,T_JKT.map(r=>pkRing(28,r[0],r[1],r[2],r[3],0,0,r[4])),[S1,S1,S1,C_JKT,C_JKT,C_JKT,C_CRM,C_JKT,C_JKT,C_JKT,C_JKT,C_JKT]);
    /* a stand-up collar with its lining */
    pkSheet(p,[[.436,.100,.078,.088],[.480,.082,.072,.078],[.506,.075,.068,.074],[.503,.067,.060,.066],[.470,.062,.055,.062],[.44,.02,.02,.02]].map(([y,w,f,b])=>pkRing(20,y,w,f,b,0,.004,1,-.12)),[C_JKT2,C_JKT2,C_ORG,C_ORG,C_ORG]);
    /* the zip lies flat in its placket, all the way from hem to collar */
    line(0,0,-.040,.446,.0020,S1,.0165,16);line(0,0,-.038,.446,.0045,MET,.0042,16);for(const s of[-1,1])line(s*.0165,s*.0165,-.040,.446,.0040,C_JKT2,.0011,16);p.cbox(0,.418,on(0,.418,.008)[2],.010,.024,.004,C_ORG,true);
    /* slanted pockets, yoke and side seams, badge */
    for(const s of[-1,1]){line(s*.128,s*.096,.030,.130,.0040,C_JKT2,.0085,3);line(s*.128,s*.096,.030,.130,.0056,MET,.0020,3);pkPatch(p,(u,v)=>on(s*(.0165+.150*(u+1)/2),.350-.016*((u+1)/2)+v*.0045,.0022),6,1,C_JKT2,s<0?{flip:true}:{});
      for(let i=0;i<6;i++){const y0=lerp(.02,.33,i/6),y1=lerp(.02,.33,(i+1)/6),w=y=>pkCol(T_JKT,1,y)+.0012;p.tube([s*w(y0),y0,0],[s*w(y1),y1,0],.0018,.0018,4,C_JKT2);}}
    pkPatch(p,(u,v)=>on(-.085+u*.027,.290+v*.036,.0042),2,1,C_ORG);pkPatch(p,(u,v)=>on(-.085+u*.018,.305+v*.007,.0060),2,1,C_CRM);}
  if(k==='bag'){ /* a square delivery bag, its straps lying over the shoulders */
    const B=(y,w,d0,d1)=>[[w,y,lerp(d0,d1,.5)],[w,y,d1-.018],[w-.018,y,d1],[-w+.018,y,d1],[-w,y,d1-.018],[-w,y,d0],[w,y,d0],[w,y,lerp(d0,d1,.5)]];
    pkSheet(p,[B(.035,.140,.140,.262),B(.040,.150,.134,.276),B(.330,.150,.134,.276),B(.332,.156,.130,.284),B(.405,.156,.130,.284),B(.420,.140,.138,.268),B(.420,.0,.20,.20)],[C_ORG,C_ORG,C_LEA2,C_LEA2,C_LEA2,C_LEA2]);p.quad([-.14,.035,.14],[.14,.035,.14],[.14,.035,.262],[-.14,.035,.262],C_LEA2);
    p.box(-.108,.085,.274,.108,.225,.288,C_ORG,true);p.box(-.108,.200,.276,.108,.232,.292,C_LEA2,true);p.box(-.12,.268,.274,.12,.286,.280,C_CRM,true);p.box(-.012,.180,.288,.012,.206,.295,MET,true);
    p.tube([-.035,.418,.165],[-.030,.448,.165],.006,.006,6,C_LEA2);p.tube([-.030,.448,.165],[.030,.448,.165],.006,.006,6,C_LEA2);p.tube([.030,.448,.165],[.035,.418,.165],.006,.006,6,C_LEA2);
    for(const s of[-1,1]){const W=.0185,pt=[];for(const[y,x]of[[.045,.140],[.10,.132],[.18,.124],[.26,.118],[.33,.112],[.385,.106]]){const f=y=>on(s*x,y,.0065);pt.push([f(y),0]);}
      const top=[[.424,-.066],[.444,-.034],[.449,0],[.444,.040],[.425,.082],[.390,.122],[.34,.137]].map(([y,z])=>[[s*.104,y+.004,z],1]);const all=pt.concat(top);
      for(const[w,o,c]of[[W,0,C_LEA2],[W*.62,.0035,C_LEA]])pkSheet(p,all.map(([q,b],i)=>[-1,1].map(u=>{const e=Math.min(1,Math.max(0,(i-4)/3)),up=o*e,fw=o*(i<6?1-e:i>9?-1:0);return[q[0]+u*w,q[1]+up-(e>.9?Math.abs(s*q[0]+s*u*w-.075)*.22-.006:0),q[2]-fw];})),c,{open:true});
      p.cbox(s*.125,.170,on(s*.125,.170,.011)[2],.044,.020,.008,MET,true);p.tube([s*.140,.050,on(s*.140,.050,.006)[2]],[s*.176,.045,.0],.008,.008,5,C_LEA);p.tube([s*.176,.045,0],[s*.140,.055,.14],.008,.008,5,C_LEA);}
    pkPatch(p,(u,v)=>on(u*.108,.262+v*.016,.0085),8,1,C_LEA);p.cbox(0,.270,on(0,.270,.013)[2],.030,.024,.010,C_LEA2,true);}
  if(k==='mitt'){pkHand(p,-1,0,.012,0,1.06,C_LEA,C_ORG,true);pkSheet(p,[[-.034,.0215,.0310],[-.018,.0290,.0330],[.012,.0365,.0385],[.034,.0385,.0405]].map(([y,w,d])=>pkRing(14,y,w,d,d)),[C_LEA2,C_LEA2,C_LEA2]);pkSheet(p,[[-.004,.0350,.0375],[.010,.0385,.0405]].map(([y,w,d])=>pkRing(14,y,w,d,d)),C_ORG);p.cbox(-.018,-.050,0,.006,.034,.044,C_LEA2,true);}
  return _cg[k]=p.build();}
function helmetGeo(col){const p=new Tint(),K=new THREE.Color(col),D=new THREE.Color(.030,.033,.042),V=new THREE.Color(.055,.075,.105);pkHelmet(p,32,K,C_CRM,D,V);cLimb(p,[[-.112,.066,.070,.072],[-.160,.068,.072,.076],[-.20,.076,.074,.084]],16,C_JKT2);return p.build();}
/* hair for each of HAIRDOS: [shape, length] under a courier's cap in the bike's colour */
const HAIRCUT=['crop','swept','crop','wavy','tail','straight','bob'];
function faceGeo(h,cap,part){const H=new THREE.Color(HAIRDOS[h][1]),W=new THREE.Color(.93,.92,.90),D=new THREE.Color(.05,.04,.04),B=new THREE.Color(cap),B2=B.clone().multiplyScalar(.62),long=!!HAIRDOS[h][2],cut=HAIRCUT[h]||'crop',eye=new THREE.Color([.20,.13,.25,.20,.22,.20,.14][h]||.2,[.13,.09,.36,.26,.36,.34,.10][h]||.14,[.08,.07,.42,.16,.26,.46,.08][h]||.1),shade=C_SKIN.clone().multiply(new THREE.Color(.82,.72,.68)),brow=H.clone().multiplyScalar(h===2||h===5?.72:.85);
  const pal=[];pal[0]=C_SKIN;pal[3]=brow;pal[5]=D;pal[8]=new THREE.Color(.74,.40,.36);pal[9]=W;pal[10]=eye;pal[13]=shade;pal[19]=new THREE.Color(.76,.47,.40);const p=new Tint(pal);
  if(part==='shut'){for(const s of[-1,1])for(const[y0,y1,t]of[[-.0035,.0125,0],[-.0050,-.0030,5]])pkPatch(p,(u,v)=>{const x=s*.0315+.0165*u;return pkFace(x,lerp(y0,y1,v)-(v<.5?.0030*(1-u*u):0),t?.0066:.0060,long?.90:1);},8,1,t);return p.build();}
  pkFeatures(p,true,long,long?.90:1);
  /* warm cheeks and ears */
  {const P=p.p,C=p.c;for(let i=0;i<p.k;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(Math.abs(C[i*3]-C_SKIN.r)>.001)continue;const q=z<0?_g2((Math.abs(x)-.043)/.017)*_g2((y+.028)/.016):0,e=Math.abs(x)>.078?.7:0,n=_g2(x/.012)*_g2((y+.032)/.012)*(z<-.09?.7:0),m=Math.min(1,q+e+n)*.9;C[i*3]*=1+.05*m;C[i*3+1]*=1-.15*m;C[i*3+2]*=1-.16*m;}}
  /* neck, down into the collar */
  cLimb(p,[[-.062,.044,.036,.044,.004],[-.10,.046,.043,.050,.006],[-.15,.049,.048,.055,.008],[-.215,.058,.054,.064,.010]].map(r=>long?[r[0],r[1]*.92,r[2]*.94,r[3]*.94,r[4],1]:r),16,[shade,C_SKIN,C_SKIN]);
  const bump=(k)=>(i,j,A,v)=>k*Math.sin(i*2.4+j*1.7)*Math.sin(i*.9-j*2.3)*(1-v*.5);
  pkCap(p,long?LINE_F:LINE_M,.0050,long?.0130:.0125,32,8,H,bump(cut==='wavy'?.003:cut==='straight'||cut==='bob'?.0004:.0016));
  /* locks at the front, showing under the cap */
  if(cut==='swept')pkPatch(p,(u,v)=>{const q=pkHead(-Math.PI/2+u*.95+.12*(1-v),lerp(.050,.080,v)+.006*Math.sin(u*7),.0125+.007*(1-v));return q;},12,3,H);
  if(cut==='crop')pkPatch(p,(u,v)=>pkHead(-Math.PI/2+u*.85,lerp(.060+.0035*Math.sin(u*11),.085,v),lerp(.0065,.013,v)),14,2,H);
  if(long){const cur=(T,g,w)=>pkCurtain(p,T,g,28,H,.016,w);
    pkPatch(p,(u,v)=>{const A=-Math.PI/2+u*1.15,part=Math.abs(u-.25);return pkHead(A,lerp(lerp(.066,.022,Math.min(1,part*1.05)),.085,v),lerp(.0085,.014,v));},16,3,H);   /* parted, swept to either side */
    if(cut==='wavy')cur([[-.245,.066,.048,.058],[-.215,.088,.064,.054],[-.15,.097,.078,.042],[-.085,.092,.088,.026],[-.02,.093,.096,.014],[.035,.087,.100,.008],[.070,.074,.094,.004]],1.02,(i,j)=>.0065*Math.sin(j*2.1+i*.7)*(j<6?1:0));
    if(cut==='straight')cur([[-.270,.074,.046,.062],[-.262,.082,.054,.062],[-.18,.090,.066,.052],[-.10,.089,.082,.030],[-.02,.089,.093,.014],[.035,.086,.099,.008],[.070,.074,.094,.004]],1.10,(i,j)=>.0016*Math.sin(i*2.9));
    if(cut==='bob')cur([[-.118,.070,.066,.024],[-.108,.090,.086,.022],[-.06,.096,.099,.014],[0,.092,.101,.010],[.040,.086,.099,.008],[.070,.074,.094,.004]],.90,(i,j)=>.0014*Math.sin(i*2.9));
    if(cut==='tail'){pkSheet(p,[[-.255,.003,.003,.122],[-.225,.016,.013,.130],[-.16,.027,.022,.142],[-.09,.030,.026,.150],[-.03,.026,.024,.146],[.004,.018,.017,.132],[.018,.014,.013,.118]].map(([y,w,d,z],j)=>pkRing(12,y,w,d,d,.006*Math.sin(j*1.9),z)),H);pkSheet(p,[[.000,.021,.019],[.014,.0195,.018]].map(([y,w,d])=>pkRing(12,y,w,d,d,0,.128)),B);
      for(const s of[-1,1])pkSheet(p,[[-.092,.002,.002],[-.06,.0055,.0045],[-.01,.0075,.006],[.030,.006,.005]].map(([y,w,d],j)=>pkRing(8,y,w,d,d,s*(.0745+.004*Math.sin(j*2)),-.030)),H);}}
  /* the cap: panels, button, badge, and a curved peak */
  const L=[[0,.066],[1.0,.051],[1.57,.034],[3.2,.014]];pkCap(p,L,.0165,.0235,32,8,B,(i,j,A,v)=>i%8===4?-.0012:0);
  pkSheet(p,[[-.001,.0135],[.000,.0180],[.010,.0190],[.0115,.0165]].map(([d,g])=>{const r=[];for(let i=0;i<=32;i++){const a=(i%32)/32*6.28319;r.push(pkHead(a,pkLin(pkAng(a),L)+d,g));}return r;}),B2);
  pkPeak(p,.072,.102,.086,.066,.016,14,B,B2);pkBall(p,0,.141,0,.008,.004,.008,10,4,B2);
  pkPatch(p,(u,v)=>{const q=pkHead(-Math.PI/2+u*.22,lerp(.080,.102,v),.0245);return q;},4,1,C_CRM);pkPatch(p,(u,v)=>pkHead(-Math.PI/2+u*.13,lerp(.0875,.0945,v),.0262),2,1,C_ORG);
  return p.build();}

const _ca=new THREE.Vector3(),_cb=new THREE.Vector3(),_cc=new THREE.Vector3(),_cd=new THREE.Vector3(),_cm=new THREE.Matrix4(),_cY=new THREE.Vector3(),_cX=new THREE.Vector3(),_cZ=new THREE.Vector3();
/* lay a limb from a to b, its front turned towards f */
function layLimb(m,a,b,len,f){_cY.subVectors(a,b);const l=_cY.length()||1e-4;_cY.divideScalar(l);_cX.crossVectors(f,_cY);if(_cX.lengthSq()<1e-6)_cX.set(1,0,0);_cX.normalize();_cX.negate();_cZ.crossVectors(_cX,_cY);
  _cm.makeBasis(_cX,_cY,_cZ);m.position.copy(a);m.quaternion.setFromRotationMatrix(_cm);m.scale.set(1,l/len,1);}
/* the middle joint: l1 from a, l2 from c, bending towards pole; pulls c in if it's out of reach */
function bend(a,c,l1,l2,pole,out){_ca.subVectors(c,a);let d=_ca.length();const mx=(l1+l2)*.997;if(d>mx){c.copy(a).addScaledVector(_ca,mx/d);d=mx;_ca.subVectors(c,a);}_ca.divideScalar(d);const x=(d*d+l1*l1-l2*l2)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  _cb.copy(pole).addScaledVector(_ca,-pole.dot(_ca)).normalize();return out.copy(a).addScaledVector(_ca,x).addScaledVector(_cb,h);}
const _V=(x,y,z)=>new THREE.Vector3(x,y,z),FWD=_V(0,0,-1);
/* where a gloved hand on the grip meets the sleeve, in the bars' own space (see riderHand) */
const RIDE_LEAN=-.045;
const wristOnBar=s=>_V(s*.408,.118,.262);

const _ce=new THREE.Vector3();
function makeCourier(o){
  o=o||{};const g=new THREE.Group(),M=k=>{const m=new THREE.Mesh(courierGeo(k),courierMat);m.frustumCulled=false;g.add(m);return m;};
  const c={g,fp:!!o.fp,torso:M('torso'),pelvis:M('pelvis'),ua:[M('upper'),M('upper')],fa:[M('fore'),M('fore')],th:[M('thigh'),M('thigh')],sh:[M('shin'),M('shin')],boot:[M('boot'),M('boot')],mitt:[M('mitt'),M('mitt')],down:0,wv:0,seed:o.fp?0:(o.hair||0)*3.7+2};
  c.mitt[1].scale.x=1;
  if(!o.fp){const bg=new THREE.Mesh(courierGeo('bag'),courierMat);c.torso.add(bg);c.head=new THREE.Group();c.head.rotation.order='YXZ';g.add(c.head);c.helmet=new THREE.Mesh(helmetGeo(o.col||BIKE_COL),new THREE.MeshPhongMaterial({vertexColors:true,specular:0x777777,shininess:70}));
    c.face=new THREE.Group();c.shut=new THREE.Mesh(faceGeo(o.hair||0,o.col||BIKE_COL,'shut'),courierMat);c.shut.visible=false;c.face.add(new THREE.Mesh(faceGeo(o.hair||0,o.col||BIKE_COL),courierMat),c.shut);c.head.add(c.helmet,c.face);}
  c.H=[_V(0,0,0),_V(0,0,0)];c.sho=[_V(0,0,0),_V(0,0,0)];c.wr=[_V(0,0,0),_V(0,0,0)];c.an=[_V(0,0,0),_V(0,0,0)];c.el=[_V(0,0,0),_V(0,0,0)];c.j=_V(0,0,0);
  return c;}
/* put the trunk on its hips, leaning by `lean` (radians, forwards) and turned by `tw`; the hips turn (py) and tip (pr) on their own */
function courierTrunk(c,x,y,z,lean,tw,tr,py,pr){const br=Math.sin(FX.time.value*1.4+c.seed);
  c.torso.position.set(x,y,z);c.torso.rotation.set(-lean,tw||0,tr||0,'YXZ');c.torso.scale.set(1+.004*br,1,1+.013*br);c.pelvis.position.set(x,y-.02,z);c.pelvis.rotation.set(-lean*.25,py||0,pr||0,'YXZ');c.torso.updateMatrix();c.pelvis.updateMatrix();
  for(const i of[0,1])c.sho[i].set((i?1:-1)*.180,.398+.0035*br,.002).applyMatrix4(c.torso.matrix);
  if(c.head){_cd.set(0,.632,-.020).applyMatrix4(c.torso.matrix);c.head.position.copy(_cd);}}
function courierArm(c,i,e){layLimb(c.ua[i],c.sho[i],e,ARM[0],FWD);/* thumb side forwards when the arm hangs, up when it reaches out, towards the head when it's raised */
  _ce.subVectors(c.wr[i],e);if(_ce.y>Math.abs(_ce.z))_ce.set(i?-1:1,0,-.2);else _ce.set(0,-_ce.z,_ce.y);layLimb(c.fa[i],e,c.wr[i],ARM[1],_ce);if(c.mitt[i].visible){c.mitt[i].position.copy(c.wr[i]);c.mitt[i].quaternion.copy(c.fa[i].quaternion);c.mitt[i].scale.set(i?-1:1,1,1);}}
/* reaching for the bars: your own arms stretch a little to meet the gloves where the camera sees them */
function courierArms(c,swap){const P1=c.pole||(c.pole=_V(0,0,0)),k=c.fp?1.25:1.10;for(const i of[0,1]){const s=i?1:-1;swap&&swap[i]?P1.set(s*.9,-.2,.25):P1.set(s*.55,-.85,.25);courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0]*k,ARM[1]*k,P1,c.j));}}
function courierLegs(c,out){const P1=c.pole2||(c.pole2=_V(0,0,0));for(const i of[0,1]){const s=i?1:-1,hip=c.H[i].set(s*.088,-.015,0).applyMatrix4(c.pelvis.matrix);P1.set(s*out,.25,-1);const k=bend(hip,c.an[i],LEG[0],LEG[1],P1,c.j);_cd.set(s*out*.5,0,-1);layLimb(c.th[i],hip,k,LEG[0],_cd);layLimb(c.sh[i],k,c.an[i],LEG[1],_cd);c.boot[i].position.copy(c.an[i]);}}
/* on the bike: c.g is a child of bk.g. stop: 0 rolling, 1 at a standstill with a foot down */
function courierRide(c,bk,dt,stop,wave){c.onFoot=false;c.tm=undefined;
  c.down+=((stop?1:0)-c.down)*Math.min(1,dt*7);const d=c.down,tm=FX.time.value;
  courierTrunk(c,0,.965,.44,(c.fp?RIDE_LEAN:.24)+.012*Math.sin(tm*1.4),0);
  for(const p of[bk.yoke,bk.steer,bk.yoke.parent.parent])p.updateMatrix();
  for(const i of[0,1]){const s=i?1:-1;c.wr[i].copy(wristOnBar(s)).applyMatrix4(bk.yoke.matrix).applyMatrix4(bk.steer.matrix).applyMatrix4(bk.yoke.parent.parent.matrix);c.mitt[i].visible=false;}
  if(wave){c.wr[0].set(-.44+.07*Math.sin(tm*9),1.80,.24);c.mitt[0].visible=true;}if(bk.hands)bk.hands[0].visible=!wave;
  courierArms(c,wave?[1,0]:null);
  c.an[0].set(lerp(-.215,-.36,d),lerp(.415,.10,d),lerp(.13,.20,d));c.an[1].set(.215,.415,.13);
  courierLegs(c,.42);c.boot[0].rotation.set(0,lerp(.12,.25,d),0);c.boot[1].rotation.set(-.05,-.12,0);
  if(c.head){c.helmet.visible=true;c.face.visible=false;c.head.rotation.set(0,-(bk.steer.rotation.y||0)*-1.2+d*.35*Math.sin(tm*.43+c.seed)*Math.sin(tm*.17),0);}
}
/* On foot: ph counts pi per step, amp 0 standing .. 1.3 running. The pose is worked out from the feet up: each foot is
   flat on the floor while the body passes over it, rolls off its toe, swings through and lands on its heel. As the stride
   fades the feet come together, the arms drop, and standing about takes over: breathing, weight on one leg then the
   other, a look round, a tug at a glove. */
function courierWalk(c,ph,amp,wave){if(clubPose(c))return;   /* dancing: club.js */
  c.onFoot=true;const tm=FX.time.value,fresh=c.tm===undefined,dt=fresh?0:clamp(tm-c.tm,0,.1);c.tm=tm;
  /* a tiny amplitude isn't a stride, it's a boat moving under somebody who's standing still */
  const want=Math.min(1.35,amp)*smooth(.30,.55,amp);c.a=fresh?want:c.a+(want-c.a)*Math.min(1,dt*10);const a=c.a<.004?0:c.a;
  /* walking backwards plays the steps backwards */
  const G=c.g.position,ry=c.g.rotation.y;if(c.back===undefined&&dt>0){const vx=(G.x-c.px)/dt,vz=(G.z-c.pz)/dt,v=Math.hypot(vx,vz);if(v>.5&&v<6)c.fw=(-Math.sin(ry)*vx-Math.cos(ry)*vz)/v>-.35?1:-1;}c.px=G.x;c.pz=G.z;
  c.ph=fresh?ph:c.ph+(ph-c.lp)*(c.back!==undefined?(c.back?-1:1):c.fw||1);c.lp=ph;
  const p=c.ph,sn=Math.sin(p),cs=Math.cos(p),run=clamp((a-1)/.3,0,1),I=1-smooth(0,.55,a),ws=clamp(2.6*Math.sin(tm*.33+c.seed),-1,1)*I;
  const y=1.0235-(.016+.056*sn*sn)*a-run*(.035-.05*cs*cs)-.007*Math.abs(ws),x=-cs*.022*a+ws*.028;
  courierTrunk(c,x,y,0,.015*I+.045*a+run*.13,-sn*.10*a+I*.03*Math.sin(tm*.27),cs*.022*a-ws*.030,sn*.13*a,-cs*.045*a+ws*.055);
  for(const i of[0,1]){const s=i?1:-1,t=p+(i?0:Math.PI),s1=Math.sin(t),c1=Math.cos(t),un=Math.max(0,-s*ws);
    const toe=.36*a*Math.max(0,s1)*smooth(-.5,.3,c1),heel=(.72+.35*run)*a*Math.pow(Math.max(0,-Math.sin(t-.35)),1.4),r=toe-heel-un*.10;
    /* whichever of heel and toe is lower touches the floor */
    const low=Math.min(-.10*Math.cos(r)-.056*Math.sin(r),-.10*Math.cos(r)+.150*Math.sin(r)),lift=Math.max(0,c1)*a*(.030+.15*run)+.030*Math.sin(Math.PI*clamp(I,0,1))*Math.max(0,c1);
    c.an[i].set(s*lerp(.078,.108+un*.012,I),-low+lift,-(.335+.05*run)*a*s1+I*(s*.012-un*.035)+run*.05);c.boot[i].rotation.set(r,-s*lerp(.07,.20,I),0,'YXZ');
    /* arms: swung from the shoulder against the legs, elbows never quite straight */
    const fw=-s*sn*a,sh=.03*I+fw*(.31+.29*run)-run*.10+un*.03,el=.27+.10*a+.20*Math.max(0,fw)+run*.85,o=.105-.03*Math.min(1,a),q=.20+.25*run,e=c.el[i],S=c.sho[i];
    e.set(s*Math.sin(o),-Math.cos(sh)*Math.cos(o),-Math.sin(sh)).normalize().multiplyScalar(ARM[0]).add(S);
    c.wr[i].set(s*(o*.5-q*Math.sin(el)),-Math.cos(sh+el),-Math.sin(sh+el)).normalize().multiplyScalar(ARM[1]).add(e);c.mitt[i].visible=true;}
  /* things to do with your hands: hold a parcel, wave, or see to a glove now and then */
  c.cb=fresh?(c.carry?1:0):c.cb+((c.carry?1:0)-c.cb)*Math.min(1,dt*9);c.wb=fresh?(wave?1:0):c.wb+((wave&&!c.carry?1:0)-c.wb)*Math.min(1,dt*9);if(c.carry){c.cw=c.carry;c.cy=c.carryY;}
  const gt=(tm+c.seed*5+11)%27,gl=smooth(0,.7,gt)*(1-smooth(2.6,3.3,gt))*(I>.95?1:0)*(1-c.cb)*(1-c.wb);c.gl=fresh?0:(c.gl||0)+(gl-(c.gl||0))*Math.min(1,dt*6);
  const P1=c.pole||(c.pole=_V(0,0,0)),T=c.tgt||(c.tgt=_V(0,0,0));
  for(const i of[0,1]){const s=i?1:-1;let k=0;
    if(c.gl>.004){k=c.gl;if(i)T.set(x+.115,y+.085,-.235);else T.set(x-.120+.022*Math.sin(gt*5),y+.125+.008*Math.sin(gt*5),-.215);c.wr[i].lerp(T,k);P1.set(s*.7,-.6,.3);}
    if(i&&c.wb>.004){k=Math.max(k,c.wb);T.set(c.sho[1].x+.17+.08*Math.sin(tm*8.5),c.sho[1].y+.37,c.sho[1].z-.12);c.wr[1].lerp(T,c.wb);P1.set(.9,-.35,.1);}
    if(c.cb>.004){k=c.cb;T.set(s*(c.cw+.030),c.cy-.02+Math.abs(sn)*.012*a,-.40);c.wr[i].lerp(T,k);P1.set(s*.35,-.7,.45);}
    if(k){const e=bend(c.sho[i],c.wr[i],ARM[0],ARM[1],P1,c.j);if(k<.98){e.lerp(c.el[i],1-k);}courierArm(c,i,e);}else courierArm(c,i,c.el[i]);}
  courierLegs(c,.12);
  if(c.head){c.helmet.visible=false;c.face.visible=true;const gz=Math.sin(tm*.41+c.seed)*Math.sin(tm*.173+c.seed*2);c.head.rotation.set((-.03+.05*Math.sin(tm*.29+c.seed))*I-c.gl*.38-.02*a,I*(1-c.gl)*.62*gz*Math.abs(gz)+sn*.03*a+(1-I)*.10*gz,-ws*.02);c.shut.visible=(tm*.23+c.seed*.37)%1>.968;}
}

/* ---- your own body ---- */
let MYSELF=null;
function updateMyself(dt){
  if(!OWNBIKE)return;
  if(!MYSELF){MYSELF={ride:makeCourier({fp:true}),walk:makeCourier({fp:true})};OWNBIKE.fp.g.add(MYSELF.ride.g);scene.add(MYSELF.walk.g);}
  const M=MYSELF,{ride,walk}=M;ride.g.visible=!P.foot;walk.g.visible=P.foot;
  if(!P.foot){courierRide(ride,OWNBIKE.fp,dt,P.v<.6&&!(P.rev>.1),false);walk.tm=undefined;M.x=undefined;}
  else{
    /* your pace over the floor you're standing on: a boat carrying you along isn't walking */
    const b=AB.foot>=0?BOATS[AB.foot]:null;let mv=0;if(dt>0&&M.x!==undefined){const dx=FT.x-M.x-(b?b.dx||0:0),dz=FT.z-M.z-(b?b.dz||0:0);if(FT.bob!==M.bob){mv=clamp(Math.hypot(dx,dz)/dt/2.2,0,1.3);walk.back=-Math.sin(FT.yaw)*dx-Math.cos(FT.yaw)*dz<-.35*Math.hypot(dx,dz);}}
    M.x=FT.x;M.z=FT.z;M.bob=FT.bob;if(dt>0)M.amp=lerp(M.amp||0,mv,Math.min(1,dt*9));COOP.walk=M.amp||0;courierWalk(walk,FT.bob,M.amp||0,(COOP.waveT=(COOP.waveT||0)-dt)>0);
    const y=FT.yaw,bk=.165+Math.max(0,-FT.pitch)*.05;walk.g.position.set(FT.x+Math.sin(y)*bk,(FT.y||0)+.01,FT.z+Math.cos(y)*bk);walk.g.rotation.y=y;}
}
