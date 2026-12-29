/* ---------- the courier ----------
   One jointed character for everybody: your own body in first person (without the head, which is where the
   camera is), and your mate's in co-op. Joints are worked out every frame: hands go to the grips and feet to
   the pegs, so arms bend by themselves as the bars turn. Same axes as the bike: -z forward, feet at y=0. */
const HAIRDOS=[['Short, brown',0x4a3222,0],['Short, dark',0x1c1a1c,0],['Short, grey',0x9a9690,0],['Long, brown',0x5a3a24,1],['Long, red',0x9a3c1c,1],['Long, fair',0xd0a860,1],['Long, dark',0x201a1e,1]];
const C_JKT=new THREE.Color(.145,.175,.235),C_JKT2=new THREE.Color(.10,.12,.165),C_CRM=new THREE.Color(.80,.76,.66),C_ORG=new THREE.Color(.82,.42,.12),C_LEA=new THREE.Color(.105,.098,.10),C_LEA2=new THREE.Color(.16,.15,.15),C_DEN=new THREE.Color(.17,.19,.225),C_DEN2=new THREE.Color(.12,.135,.165),C_SKIN=new THREE.Color(.86,.64,.50);
/* C_SKIN is always your own skin (LOOK[12]), except while courierKit is making somebody else. SKINQ: how much darker or lighter lips go with it */
const SKINQ=new THREE.Color(1,1,1);function skinTo(i){const s=SKINS[i]||SKINS[0],b=SKINS[0];C_SKIN.setRGB(s[1],s[2],s[3]);C_BARE.copy(C_SKIN);SKINQ.setRGB(...[1,2,3].map(k=>1+(s[k]/b[k]-1)*.8));}
/* headlamp light on people: worked out without the slope of the surface, which goes speckled on something this small */
const BEAM_SOFT='{vec3 bl=diffuseColor.rgb*vec3(1.,.93,.8)*beam(vWP)*.5;totalEmissiveRadiance+=bl/(1.+max(0.,max(bl.r,max(bl.g,bl.b))-.55)*1.25);}';
/* the lamps of whatever room you're in, on you and whoever's with you: without this the night outside is what lights you */
const ROOMLIT={uIn:{value:0},uInP:{value:new THREE.Vector2()},uFill:LITFILL},ROOM_DECL='uniform vec3 uFill;uniform float uIn;uniform vec2 uInP;',ROOM_SOFT='totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.94,.85)*uIn*(1.-smoothstep(22.,30.,distance(vWP.xz,uInP)));totalEmissiveRadiance+=diffuseColor.rgb*uFill;';
const courierMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x1a1a1a,shininess:18,side:THREE.DoubleSide}),{key:'courier',beam:false,uniforms:ROOMLIT,frag:ROOM_DECL,emissive:BEAM_SOFT+ROOM_SOFT,color:'diffuseColor.rgb*=.93+.10*vn(vWP.xz*31.+vWP.y*47.);'});
/* blob also makes the birds and the wildlife */
const blob=(p,c,r,col,rx,ry,rz)=>p.geo(new THREE.SphereGeometry(1,16,12),(C,x,y,z)=>C.copy(col),new THREE.Matrix4().compose(new THREE.Vector3(...c),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(...r)));
/* the clothes and head use the same kit as the townspeople (people.js), with real colours in place of theirs */
class Tint extends GB{constructor(pal){super();this.pal=pal||[];this.col=C_JKT;}tone(t){this.col=t.isColor||typeof t==='function'?t:this.pal[t]||C_JKT;return this;}v(x,y,z,nx,ny,nz){return super.v(x,y,z,nx,ny,nz,typeof this.col==='function'?this.col(x,y,z):this.col);}}
/* limb: rings [y, half width, front, back, z] from the top down; one colour per gap */
const cLimb=(p,L,n,tones)=>{const t=Array.isArray(tones)?tones.slice().reverse():tones;const R=L.slice().reverse(),E=r=>[r[0],0,0,0,r[4]];pkSheet(p,[E(R[0]),...R,E(R[R.length-1])].map(r=>pkRing(n,r[0],r[1],r[2],r[3],0,r[4]||0,r[5]||.95)),Array.isArray(t)?[t[0],...t,t[t.length-1]]:t);};
const ARM=[.300,.262],LEG=[.45,.445];
const T_JKT=[[-.045,.176,.132,.136,.88],[-.035,.182,.137,.140,.88],[.005,.182,.137,.139,.88],[.015,.178,.132,.134,.88],[.100,.170,.124,.122,.88],[.200,.177,.127,.122,.88],[.232,.181,.129,.124,.88],[.262,.184,.130,.126,.88],[.330,.188,.123,.128,.88],[.385,.188,.108,.120,.90],[.424,.168,.090,.102],[.450,.126,.072,.086],[.470,.080,.062,.070]];
/* ---- bodies and clothes ----
   What somebody's wearing is a short list of numbers (see style.js: LOOKS_ says which is which). courierKit() turns
   that into a set of geometries, which seat, walk and mirror figures share, and which are thrown away when the look changes. */
/* a sheet painted cell by cell, so stripes and checks have crisp edges. fn(x,y,z,A) gives each cell its colour;
   A is the angle round from the front, positive on the right */
function stPat(p,R,fn,o){const t=new Tint(),N=R[0].length;pkSheet(t,R,C_JKT,o);const cells=new Map();
  for(let q=0;q<t.i.length;q+=3){const T=[t.i[q],t.i[q+1],t.i[q+2]],j=Math.min(...T.map(a=>Math.floor(a/N))),i=Math.min(...T.map(a=>a%N)),k=j*N+i;let c=cells.get(k);
    if(!c){const a=R[j][i],b=R[j+1][i+1];let A=((i+.5)/(N-1)-.75)*6.28319;if(A<-3.14159)A+=6.28319;cells.set(k,c={v:new Map(),col:new THREE.Color().copy(fn((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,A))});}
    p.tone(c.col);for(const a of T){let n=c.v.get(a);if(n===undefined){n=p.v(t.p[a*3],t.p[a*3+1],t.p[a*3+2],t.n[a*3],t.n[a*3+1],t.n[a*3+2]);c.v.set(a,n);}p.i.push(n);}}}
/* the rows of a table [y, ...], with extra rows put in where a pattern needs an edge. Runs the same way as the table */
function stRows(T,ys){const up=T[T.length-1][0]>T[0][0],S=T.slice().sort((a,b)=>a[0]-b[0]),lo=S[0][0],hi=S[S.length-1][0],Y=S.map(r=>r[0]);
  for(const y of ys||[])if(y>lo&&y<hi&&!Y.some(q=>Math.abs(q-y)<.0016))Y.push(y);Y.sort((a,b)=>a-b);
  const out=Y.map(y=>{const e=S.find(r=>r[0]===y);if(e)return e;let i=1;while(S[i][0]<y)i++;const a=S[i-1],b=S[i],f=(y-a[0])/(b[0]-a[0]);return b.map((v,k)=>k?lerp(a[k]===undefined?v:a[k],v,f):y);});return up?out:out.reverse();}
const stSteps=(a,b,d)=>{const l=[];for(let y=a;y<=b+1e-6;y+=d)l.push(y);return l;};
/* the jacket as she wears it: a narrower waist and shoulders, and a bit more room in front. Same rows idea as T_JKT */
const T_JKW=[[-.045,.177,.130,.136,.90],[-.035,.182,.134,.141,.90],[.005,.181,.133,.139,.90],[.015,.176,.128,.134,.90],[.058,.161,.116,.121,.92],[.105,.149,.109,.111,.94],[.150,.148,.112,.109,.94],[.200,.155,.123,.111,.94],[.235,.160,.133,.113,.94],[.268,.164,.137,.116,.94],[.300,.167,.131,.118,.92],[.345,.168,.115,.116,.92],[.385,.165,.101,.109,.92],[.424,.147,.085,.095],[.450,.113,.070,.082],[.470,.078,.061,.068]];
/* build[0] his, build[1] hers: jacket table, half the shoulder width, how thick arms, legs, hands and boots are, and height on foot */
const BUILDS=[{T:T_JKT,sho:.180,shy:.394,arm:1,leg:1,hip:1,hand:1,boot:1,h:1},{T:T_JKW,sho:.161,shy:.386,arm:.885,leg:.94,hip:1.03,hand:.90,boot:.90,h:.965}];
const _cBag=[];
/* limbs hang down -y from their joint, with -z as the front */
function courierGeo(k,look){const f=look[0],B=BUILDS[f],TJ=B.T,J=jktOf(look),Q=trOf(look),G=J.skin&&GLOVES.find(g=>g.bare)||GLOVES[look[3]],p=new Tint(),on=(x,y,o,bk)=>pkOn(TJ,x,y,o,bk),line=(x0,x1,y0,y1,o,t,w,nv)=>pkPatch(p,(u,v)=>on(lerp(x0,x1,v)+u*w,lerp(y0,y1,v),o),1,nv||4,t);
  const MET=J.m,k1=J.b,dk=J.k;
  /* a sleeve or a leg: rows from the top down, thickened, puffed up if quilted, painted by t, the distance down the limb */
  const limb=(rows,w,paint,edges,t0,n,puff)=>{let R=stRows(rows,(edges||[]).map(t=>t0-t).concat(puff?stSteps(-.33,.02,.0085):stSteps(-.29,.028,.0265)));
    R=R.map(r=>{const q=puff&&r[0]<.012&&r[0]>rows[rows.length-2][0]?puff*(Math.abs(Math.sin((t0-r[0])/.052*Math.PI))-.45):0;return[r[0],r[1]*w+q,r[2]*w+q,r[3]*w+q,r[4],r[5]];}).reverse();
    const E=r=>[r[0],0,0,0,r[4]],A=[E(R[0]),...R,E(R[R.length-1])];stPat(p,A.map(r=>pkRing(n||18,r[0],r[1],r[2],r[3],0,r[4]||0,r[5]||.95)),(x,y,z,A)=>paint(t0-y,x,z,A)||k1);};
  if(k==='upper'){limb([[.034,.012,.014,.014],[.030,.026,.032,.032],[.016,.043,.051,.050],[-.012,.0545,.0620,.0610],[-.05,.0570,.0660,.0650],[-.098,.0570,.0635,.0625],[-.124,.0555,.0620,.0610],[-.20,.0520,.0570,.0570],[-.27,.0490,.0530,.0545],[-.318,.0455,.0490,.0515],[-.340,.025,.028,.032]],B.arm,J.s,J.ts,0,J.sg||18,J.puff);
    if(J.seam)for(let i=0;i<6;i++){const q=v=>[0,lerp(.022,-.095,v),-lerp(.0500,.0655,Math.min(1,v*1.6))*B.arm];p.tube(q(i/6),q((i+1)/6),.0020,.0020,4,J.seam);}
    if(J.ep)p.cbox(0,.030,-.004,.050,.008,.075,dk,true);}
  if(k==='fore'){limb(J.skin?[[.042,.022,.026,.028],[.022,.042,.044,.047],[-.01,.0450,.0470,.0490],[-.05,.0455,.0480,.0490],[-.105,.0425,.0450,.0450],[-.16,.0370,.0385,.0385],[-.20,.0325,.0330,.0330],[-.236,.0295,.0290,.0290],[-.262,.0285,.0275,.0275],[-.272,.027,.026,.026]]:[[.042,.022,.026,.028],[.022,.044,.047,.050],[-.01,.0485,.0510,.0530],[-.05,.0490,.0520,.0530],[-.105,.0475,.0505,.0500],[-.134,.0460,.0490,.0485],[-.20,.0410,.0440,.0430],[-.236,.0390,.0420,.0410],[-.238,.0420,.0450,.0440],[-.268,.0410,.0435,.0425],[-.272,.034,.036,.036]],B.arm,(t,x,z,A)=>t>.300+.237?J.r:J.s(t,x,z,A),J.ts,.300,J.sg||18,J.puff);
    /* a padded elbow */
    if(J.elbow){const a=B.arm;pkSheet(p,[[-.052,.012,.004],[-.040,.030,.016],[0,.036,.021],[.028,.027,.016],[.040,.010,.004]].map(([y,w,d])=>[-1,-.6,0,.6,1].map(u=>[-u*w*a,y,(.0525+d*(1-u*u)-.010-.016*u*u)*a])),J.elbow,{open:true});}
    if(J.fcuff)winterCuff(p,J,B.arm);}
  const T1=(t,x,z,A)=>Q.skirt&&t<.16?Q.belt:(Q.f&&Q.f(t,x,z,A))||Q.b,LG0=B.leg,LG=LG0*(Q.fat||1);
  if(k==='thigh'){const H=B.hip*(Q.skirt?.94:1),w=y=>Q.skirt&&y>-.14?LG*lerp(.98,.74,smooth(-.14,.01,y)):y>-.06?LG0*H:lerp(LG0,LG,smooth(-.08,-.18,y));let R=stRows([[.075,.030,.045,.045,.006],[.058,.066,.080,.085,.006],[.02,.0840,.0960,.1040,.004],[-.06,.0855,.0980,.1030,.002],[-.16,.0800,.0930,.0910,-.002],[-.27,.0700,.0810,.0760,-.004],[-.37,.0625,.0700,.0680,-.004],[-.43,.0590,.0640,.0660,-.002],[-.475,.0540,.0560,.0620,.000],[-.500,.030,.030,.036,.004]],(Q.ts||[]).map(t=>-t).concat(stSteps(-.45,.05,.05))).map(r=>[r[0],r[1]*w(r[0]),r[2]*w(r[0]),r[3]*w(r[0]),r[4]]).reverse();
    const E=r=>[r[0],0,0,0,r[4]];stPat(p,[E(R[0]),...R,E(R[R.length-1])].map(r=>pkRing(Q.sg||16,r[0],r[1],r[2],r[3],0,r[4]||0,.95)),(x,y,z,A)=>T1(-y,x,z,A));
    for(const s of Q.skirt?[]:Q.wide>.005?[1]:[-1,1])pkPatch(p,(u,v)=>{const y=lerp(-.40,.01,v),q=pkLin(-y,[[0,.0845*H],[.06,.0855*H],[.0601,.0855],[.16,.0800],[.27,.0700],[.40,.0607]])*LG;return[s*(q+.0014),y,-u*s*(Q.wide||.0022)];},1,6,Q.d);
    if(Q.cargo){const at=(u,v,o)=>{const y=lerp(-.335,-.185,v),A=u*.66,W=pkLin(-y,[[.16,.0800],[.27,.0700],[.37,.0625]])*LG,D=pkLin(-y,[[.16,.092],[.27,.0785],[.37,.069]])*LG;return[Math.cos(A)*(W+o),y,Math.sin(A)*(D+o)];};pkPatch(p,(u,v)=>at(u,v,Math.abs(u)>.99||v<.01||v>.99?.001:.012),10,8,Q.b,{flip:true});pkPatch(p,(u,v)=>at(u*1.04,lerp(.72,1.04,v),Math.abs(u)>.99||v<.01||v>.99?.004:.0165),10,4,Q.d,{flip:true});p.geo(new THREE.SphereGeometry(.006,8,6),C=>C.copy(MET),new THREE.Matrix4().setPosition(...at(0,.79,.017)));}}
  if(k==='shin'){const S=[[.046,.028,.030,.034,.002],[.028,.0530,.0550,.0600,.001],[0,.0575,.0610,.0640,0],[-.05,.0565,.0600,.0640,.004],[-.12,.0575,.0590,.0720,.006],[-.185,.0560,.0570,.0680,.006],[-.187,.0620,.0640,.0740,.006],[-.212,.0610,.0630,.0730,.006],[-.214,.0590,.0610,.0710,.006],[-.30,.0510,.0560,.0590,.004],[-.38,.0460,.0540,.0530,.002],[-.44,.0470,.0580,.0530,.002],[-.47,.040,.050,.046,.002]];
    const R=stRows(S,(Q.ts||[]).filter(t=>t>.45&&t<.63).map(t=>.45-t)).map(r=>{const w=Q.esp&&r[0]<-.186?LG*.84:LG;return[r[0],r[1]*w,r[2]*w,r[3]*w,r[4]];}).reverse(),E=r=>[r[0],0,0,0,r[4]];
    stPat(p,[E(R[0]),...R,E(R[R.length-1])].map(r=>pkRing(Q.sg||16,r[0],r[1],r[2],r[3],0,r[4]||0,.95)),(x,y,z,A)=>y>-.186?T1(.45-y,x,z,A):Q.esp?C_SKIN:y>-.213?C_LEA2:C_LEA);
    if(Q.esp)return p.build();
    /* knee pad, a buckled strap */
    if(Q.knee)pkSheet(p,[[-.082,.020,.002],[-.066,.036,.012],[-.02,.043,.017],[.020,.040,.015],[.040,.024,.003]].map(([y,w,d])=>[-1,-.6,0,.6,1].map(u=>[u*w*LG,y,(-.0585-d*(1-.5*u*u)+.034*u*u)*LG])),Q.knee,{open:true});
    if(!Q.esp)pkSheet(p,[-.345,-.322].map(y=>pkRing(14,y,.0520*LG,.0585*LG,.0590*LG,0,.004,.95)),C_LEA2);if(!Q.esp)p.cbox(-.052*LG,-.333,-.012,.010,.026,.026,MET,true);}
  if(k==='boot'){const b=B.boot,R=(y,w,f,q,e)=>pkRing(20,y,w*b,f*(b+1)/2,q,0,.004,e||.82);
    pkSheet(p,[R(-.100,.043,.172,.058),R(-.098,.0465,.180,.062),R(-.074,.0480,.182,.064),R(-.072,.0440,.174,.060),R(-.050,.0450,.166,.060),R(-.026,.0430,.138,.058),R(-.004,.0440,.100,.056),R(.022,.0460,.070,.054,.95),R(.055,.0465,.058,.054,.95)],Q.esp?[Q.esp[0],Q.esp[0],Q.esp[0],Q.esp[1],Q.esp[1],Q.esp[1],C_SKIN,C_SKIN]:[C_LEA2,C_LEA2,C_LEA2,C_LEA,C_LEA,C_LEA,C_LEA,C_LEA]);
    pkPatch(p,(u,v)=>[u*.044*b*Math.pow(Math.max(0,1-Math.pow(Math.abs(v*2-1),5)),.6),-.0995,lerp(-.172*(b+1)/2,.060,v)],4,8,C_LEA2,{flip:true});
    /* stitched toe cap */
    pkPatch(p,(u,v)=>{const a=u*1.1;return[Math.sin(a)*.040*b,lerp(-.066,-.036,v),(-.055-lerp(.120,.090,v)*Math.pow(Math.cos(a),.7))*(b+1)/2];},8,1,Q.esp?Q.esp[1]:C_LEA2);}
  if(k==='pelvis'){const h=B.hip*(Q.skirt?.95:1),P=[[-.135,.045,.055,.05],[-.105,.110,.095,.085],[-.055,.162,.122,.120],[.0,.170,.124,.128],[.066,f?.160:.158,.112,.114],[.070,f?.164:.163,.117,.119],[.100,f?.160:.161,.115,.117],[.12,.150,.106,.108]].map(r=>r[0]<.05?[r[0],r[1]*h,r[2],r[3]*(f?1.03:1)]:f||Q.skirt||J.puff?[r[0],r[1]*.80,r[2]*.80,r[3]*.80]:[r[0],r[1]*.97,r[2]*.96,r[3]*.84]);
    const R=stRows(P,Q.sg?stSteps(-.10,.06,.022):[]);stPat(p,R.map(r=>pkRing(Q.sg?32:20,r[0],r[1],r[2],r[3],0,.004,.92)),(x,y,z,A)=>y>(Q.skirt?-.9:.068)?Q.belt||C_LEA:T1(-y,x,z,A));if(!f&&!Q.skirt&&!Q.swim&&!Q.bareFeet&&!J.puff)p.cbox(0,.085,-.115,.048,.034,.012,Q.buckle||new THREE.Color(.75,.62,.3),true);}
  if(k==='torso'){ /* origin at the hips; shoulders .405 up */
    let R=stRows(TJ,(J.ty||[]).concat(J.puff?stSteps(-.02,.42,.0085):stSteps(.05,.29,.04),stSteps(.30,.445,.0145)));if(J.puff)R=R.map(r=>{const q=r[0]>0&&r[0]<.42?J.puff*(Math.abs(Math.sin(r[0]/.062*Math.PI))-.9):0;return[r[0],r[1]+q,r[2]+q,r[3]+q,r[4]];});
    stPat(p,R.map(r=>pkRing(J.nt||J.sg&&J.sg*2||28,r[0],r[1],r[2],r[3],0,0,r[4])),(x,y,z,A)=>y<.010&&J.rib!==0?J.hem||J.r:J.t(x,y,z,A)||k1);
    /* collars */
    const ring=(L,t,tip,n)=>pkSheet(p,L.map(([y,w,q,b])=>pkRing(n||20,y,w*(f?.95:1),q*(f?.97:1),b*(f?.96:1),0,.004,1,tip===undefined?-.12:tip)),t);
    if(J.col==='hood'){ring([[.385,.128,.060,.150],[.430,.130,.074,.176],[.480,.112,.082,.164],[.522,.092,.076,.124],[.505,.072,.060,.086],[.46,.060,.052,.070]],[k1,k1,k1,J.c[1],J.c[1]],-.02);for(const s of[-1,1])pkTube(p,[s*.030,.455,-.086],[s*.034,.315,on(s*.034,.315,.004)[2]],.0036,.0036,4,J.c[1],true);}
    else if(J.col==='fold'){ring([[.440,.098,.078,.086],[.492,.078,.072,.078],[.500,.074,.068,.074],[.496,.080,.075,.080],[.470,.100,.089,.096],[.448,.117,.098,.104],[.452,.112,.090,.098]],[J.c[0],J.c[0],J.c[0],J.c[0],J.c[0],J.c[1]],-.13);}
    else if(J.col==='roll'||J.col==='fleece'||J.col==='none');   /* winterTorso */
    else if(J.col==='knit')ring([[.434,.100,.078,.088],[.470,.086,.075,.082],[.486,.080,.070,.076],[.482,.070,.061,.067],[.45,.03,.03,.03]],[J.c[0],J.c[0],J.c[0],J.c[1]]);
    else ring([[.436,.100,.078,.088],[.480,.082,.072,.078],[.506,.075,.068,.074],[.503,.067,.060,.066],[.470,.062,.055,.062],[.44,.02,.02,.02]],[J.c[0],J.c[0],J.c[1],J.c[1],J.c[1]]);
    winterTorso(p,J,look,on,ring,f);if(look[10]){const k0=p.k;winterScarf(p,look,on,f);if(FPGEO)fpScarf(p,k0);}
    /* fastenings: a zip in its placket, a zip across the chest, or buttons */
    if(J.z==='zip'){line(0,0,-.040,.446,.0020,J.pl||dk,.0165,18);line(0,0,-.038,.446,.0045,MET,.0042,18);for(const s of[-1,1])line(s*.0165,s*.0165,-.040,.446,.0040,dk,.0011,18);p.cbox(0,.414,on(0,.414,.0045)[2],.010,.024,.004,J.c[1],true);}
    if(J.z==='cross'){pkPatch(p,(u,v)=>{const y=lerp(-.04,.44,v),c=-lerp(.018,.092,smooth(.05,.36,y));return on(c+u*.0045,y,.0052);},1,18,MET);
      /* wide lapels, turned back */
      for(const s of[-1,1])for(const[o,t]of[[.0085,dk]])pkPatch(p,(u,v)=>{const y=lerp(.235,.440,v),w=lerp(.004,.040,Math.sin(Math.min(1,v*1.18)*1.9)),c=s*lerp(s<0?.090:.030,.052,v);return on(c+u*w,y,o);},4,8,t);
      for(const s of[-1,1])p.geo(new THREE.SphereGeometry(.0045,6,5),C=>C.copy(MET),new THREE.Matrix4().setPosition(...on(s*.066,.405,.012)));
      p.cbox(0,-.018,on(0,-.018,.008)[2],.046,.030,.008,MET,true);p.cbox(0,-.018,on(0,-.018,.010)[2]-.002,.030,.017,.009,dk,true);}
    if(J.z==='btn'){line(.0,.0,-.038,.440,.0024,J.pl||dk,.0145,18);for(let i=0;i<6;i++){const y=.005+i*.078;p.geo(new THREE.CylinderGeometry(.0068,.0068,.004,10),C=>C.copy(MET),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(...on(0,y,.0055)));}}
    /* pockets */
    if(J.pk==='slant')for(const s of[-1,1]){line(s*.128,s*.096,.030,.130,.0040,dk,.0085,3);line(s*.128,s*.096,.030,.130,.0056,MET,.0020,3);}
    const box=(x,y0,y1,w,o,t)=>pkPatch(p,(u,v)=>on(x+u*w,lerp(y0,y1,v),o),4,3,t);
    if(J.pk==='flap'||J.pk==='four')for(const s of[-1,1]){box(s*.095,.022,.115,.044,.0040,J.pc||k1);box(s*.095,.100,.128,.047,.0075,J.pf||dk);p.geo(new THREE.SphereGeometry(.0048,6,5),C=>C.copy(MET),new THREE.Matrix4().setPosition(...on(s*.095,.109,.009)));}
    if(J.pk==='chest'||J.pk==='four')for(const s of[-1,1]){box(s*.082,.255,.325,.034,.0038,J.pc||k1);box(s*.082,.312,.336,.037,.0070,J.pf||dk);p.geo(new THREE.SphereGeometry(.0048,6,5),C=>C.copy(MET),new THREE.Matrix4().setPosition(...on(s*.082,.320,.009)));}
    if(J.pk==='pouch'){pkPatch(p,(u,v)=>on(u*lerp(.112,.072,v),lerp(.022,.150,v),.0060),8,3,J.pc||k1);for(const s of[-1,1])line(s*.114,s*.074,.022,.150,.0078,dk,.0028,4);}
    /* yoke and side seams */
    if(J.yoke){for(const bk of[0,1])for(const s of[-1,1])pkPatch(p,(u,v)=>on(s*(.0165+.146*(u+1)/2*(f?.92:1)),.350-.016*((u+1)/2)+v*.0045,.0036,bk),8,1,J.yoke,(s<0)!==!!bk?{flip:true}:{});}
    if(J.seam)for(const s of[-1,1])for(let i=0;i<8;i++){const y0=lerp(.02,.33,i/8),y1=lerp(.02,.33,(i+1)/8),w=y=>pkCol(TJ,1,y)+.0012;p.tube([s*w(y0),y0,0],[s*w(y1),y1,0],.0018,.0018,4,J.seam);}
    if(J.badge){pkPatch(p,(u,v)=>on(-.085+u*.027,.290+v*.036,.0052),2,1,J.badge[0]);pkPatch(p,(u,v)=>on(-.085+u*.018,.305+v*.007,.0070),2,1,J.badge[1]);}
    if(J.disc)for(const bk of[0,1]){/* a number in a circle, front and back */const cx=bk?0:-.078,cy=bk?.255:.278,R=bk?.068:.036,o=.0048;for(const[r,oo,t]of[[R,o,J.disc[0]],[R*.86,o+.0014,J.disc[1]]]){p.tone(t);const c=p.v(...on(cx,cy,oo,bk),0,0,bk?1:-1);for(let i=0;i<=20;i++){const a=i/20*6.28319;p.v(...on(cx+Math.cos(a)*r,cy+Math.sin(a)*r,oo,bk),0,0,bk?1:-1);if(i)p.i.push(c,c+i,c+i+1);}}
      const S=R*.42,D=(x0,y0,x1,y1)=>pkPatch(p,(u,v)=>on(cx+(bk?1:-1)*lerp(x0,x1,(u+1)/2)*S,cy+lerp(y0,y1,v)*S,o+.003,bk),1,1,J.disc[0]);D(-.5,.75,.5,1.05);D(.2,-1.05,.5,.9);}   /* a seven, for luck */
    if(J.stud)for(const s of[-1,1])for(let i=0;i<5;i++)p.geo(new THREE.SphereGeometry(.0042,6,5),C=>C.copy(MET),new THREE.Matrix4().setPosition(...on(s*(.070+i*.018),.412-i*.005,.003)));}
  if(k==='bag'){ /* what's on your back (packs.js), its straps lying over the shoulders. 0 is the square delivery bag */
    const PK=PACKS[look[11]||0]||PACKS[0],M2=PK.m||new THREE.Color(.52,.53,.55),S1=PK.s||C_LEA,S2=PK.s?PK.s.clone().multiplyScalar(.72):C_LEA2;if(PK.none)return p.build();
    if(PK.c)packBody(p,PK,on,f);else{
    const B_=(y,w,d0,d1)=>[[w,y,lerp(d0,d1,.5)],[w,y,d1-.018],[w-.018,y,d1],[-w+.018,y,d1],[-w,y,d1-.018],[-w,y,d0],[w,y,d0],[w,y,lerp(d0,d1,.5)]];
    pkSheet(p,[B_(.035,.140,.140,.262),B_(.040,.150,.134,.276),B_(.330,.150,.134,.276),B_(.332,.156,.130,.284),B_(.405,.156,.130,.284),B_(.420,.140,.138,.268),B_(.420,.0,.20,.20)],[C_ORG,C_ORG,C_LEA2,C_LEA2,C_LEA2,C_LEA2]);p.quad([-.14,.035,.14],[.14,.035,.14],[.14,.035,.262],[-.14,.035,.262],C_LEA2);
    p.box(-.108,.085,.274,.108,.225,.288,C_ORG,true);p.box(-.108,.200,.276,.108,.232,.292,C_LEA2,true);p.box(-.12,.268,.274,.12,.286,.280,C_CRM,true);p.box(-.012,.180,.288,.012,.206,.295,M2,true);
    p.tube([-.035,.418,.165],[-.030,.448,.165],.006,.006,6,C_LEA2);p.tube([-.030,.448,.165],[.030,.448,.165],.006,.006,6,C_LEA2);p.tube([.030,.448,.165],[.035,.418,.165],.006,.006,6,C_LEA2);}
    for(const s of[-1,1]){const W=.0185,pt=[];for(const[y,x]of[[.045,.140],[.10,.132],[.18,.124],[.26,.118],[.33,.112],[.385,.106]]){const g=y=>on(s*x*(f?.93:1),y,.0085);pt.push([g(y),0]);}
      const top=[[.424,-.066],[.444,-.034],[.449,0],[.444,.040],[.425,.082],[.390,.122],[.34,.137]].map(([y,z])=>[[s*.104*(f?.93:1),y+.004,z],1]);const all=pt.concat(top);
      for(const[w,o,c]of[[W,0,S2],[W*.62,.0035,S1]])pkSheet(p,all.map(([q,b],i)=>[-1,1].map(u=>{const e=Math.min(1,Math.max(0,(i-4)/3)),up=o*e,fw=o*(i<6?1-e:i>9?-1:0);return[q[0]+u*w,q[1]+up-(e>.9?Math.abs(s*q[0]+s*u*w-.075)*.22-.006:0),q[2]-fw];})),c,{open:true});
      const e=f?.93:1;p.cbox(s*.125*e,.170,on(s*.125*e,.170,.013)[2],.044,.020,.008,M2,true);p.tube([s*.140*e,.050,on(s*.140*e,.050,.006)[2]],[s*.176,.045,.0],.008,.008,5,S1);p.tube([s*.176,.045,0],[s*.140,.055,.14],.008,.008,5,S1);}
    pkPatch(p,(u,v)=>on(u*.108*(f?.93:1),.262+v*.016,.0105),8,1,S1);p.cbox(0,.270,on(0,.270,.015)[2],.030,.024,.010,S2,true);}
  if(k==='mitt'&&G.bare){const h=B.hand;pkHand(p,-1,0,.012,0,1.06*h,C_SKIN,C_SKIN.clone().multiplyScalar(.93),true);pkSheet(p,[[-.040,.0200,.0290],[-.010,.0225,.0290],[.020,.0245,.0285],[.050,.0270,.0300]].map(([y,w,d])=>pkRing(14,y*h,w*h,d*h,d*h)),C_SKIN);return p.build();}
  if(k==='mitt'){const h=B.hand,main=G.t?(x,y)=>y<-.113*h?C_SKIN:G.k===2?(Math.floor(y/.011)&1?G.b:G.a):G.a:G.k===2?(x,y)=>Math.floor(y/.011)&1?G.b:G.a:G.a,W=r=>r.map((q,i)=>i?q*h:q);
    if(G.gl)winterGaunt(p,G,h);if(G.mt){winterMitt(p,-1,0,.012,0,1.06*h,G);if(G.fur)return p.build();}else pkHand(p,-1,0,.012,0,1.06*h,main,G.k===2?undefined:G.c,true);pkSheet(p,[[-.034,.0215,.0310],[-.018,.0290,.0330],[.012,.0365,.0385],[.034,.0385,.0405]].map(W).map(([y,w,d])=>pkRing(14,y,w,d,d)),G.k===2?[G.b,G.a,G.b]:[G.b,G.b,G.b]);pkSheet(p,[[-.004,.0350,.0375],[.010,.0385,.0405]].map(W).map(([y,w,d])=>pkRing(14,y,w,d,d)),G.c);if(G.k!==2)p.cbox(-.018,-.050,0,.006,.034,.044*h,G.b,true);}
  return p.build();}
/* ---- helmets ----
   shell: 'full', 'open' (a face under it, and goggles or a bubble visor) or 'moto' (a chin bar, a port for goggles, and a peak).
   Liveries use a and y: a is the angle round from the front, positive on the right; y runs from -.14 at the rim to .15 on top. */
const LIDT=HELMT.map(r=>[r[0],r[1],r[2],r[3]]);
const lidAt=(a,y,g,T)=>{T=T||LIDT;const w=pkCol(T,1,y)+g,f=pkCol(T,2,y)+g,k=pkCol(T,3,y)+g;return[Math.sin(a)*w,y,-Math.cos(a)*(Math.cos(a)>0?f:k)];};
/* where a line from the middle of the head leaves the shell, at x to one side: q is 0 at the front, pi/2 over the top, pi at the back */
const lidRay=(T,x,q)=>{let a=.02,b=.20;for(let i=0;i<16;i++){const m=(a+b)/2,y=.004+m*Math.sin(q),z=-m*Math.cos(q),w=pkCol(T,1,y),d=pkCol(T,z<0?2:3,y);y<.1495&&w>.001&&(x/w)**2+(z/d)**2<1?a=m:b=m;}return a;};
const lidAng=(x,z)=>Math.atan2(x,-z);
/* 1930s motorcyclist's goggles: two round metal cups on leather pads, a screw in the top of each, a chain-thin bridge and a buckled strap */
/* the face under them, in the helmet's own measure: both are let out at the end, and not by the same amount. face: a point on it at x, y, standing off by o.
   Round the temples it stops following and goes straight, as a frame would. head: the same by angle from the front. No look: a dummy in a shop */
function gogFit(look){if(!look)return{face:(x,y,o)=>pkFace(x,y,o,.95),head:(A,y,o)=>pkHead(-Math.PI/2+A,y,o+.009)};
  const K=folkKit().T,f=cbFace(look),S=cbLid(look),at=(A,Y)=>{const r=K.ray(K.HEAD,[0,Y,.006],K.sph(A,0));return cbFaceJS([Math.sin(A)*r,Y,.006-Math.cos(A)*r],f);},up=y=>(y*S[1]-.007)/FHS;
  return{face:(x,y,o)=>{const tx=clamp(x*S[0]/FHS,-.056,.056),ty=up(y);let A=Math.asin(clamp(tx/.082,-1,1)),Y=ty,q;for(let i=0;i<5;i++){q=at(A,Y);Y+=ty-q[1];A+=(tx-q[0])/.085;}return[x,y,q[2]*FHS/S[2]-o];},
    head:(A,y,o)=>{const q=at(A,up(y));return[q[0]*FHS/S[0]+Math.sin(A)*o,y,q[2]*FHS/S[2]-Math.cos(A)*o];}};}
function goggles30(p,H,rim,fit){const st=y=>{const r=[];for(let i=0;i<=28;i++){const A=lerp(.62,Math.PI*2-.62,i/28),B=A>Math.PI?Math.PI*2-A:A,Y=y+.022*smooth(1.0,2.4,B);r.push(B<1.15?fit.head(A,Y,.0045):lidAt(A,Math.max(Y,rim(B)+.008+y),.0035));}return r;};
  pkSheet(p,[st(-.003),st(.013)],H.gog,{open:true});
  for(const s of[-1,1]){const cx=s*.0325,ring=(r,o)=>{const l=[];for(let i=0;i<=22;i++){const a=-i/22*6.28319;l.push(fit.face(cx+Math.cos(a)*r,.004+Math.sin(a)*r*.96,o));}const m=l.reduce((q,v)=>q+v[2],0)/l.length,f=clamp((o-.004)/.018,0,1);return l.map(q=>[q[0],q[1],lerp(q[2],m,f*.75)]);};
    pkSheet(p,[ring(.0300,.001),ring(.0290,.009)],H.gog);pkSheet(p,[ring(.0262,.008),ring(.0262,.020),ring(.0275,.022),ring(.0275,.026),ring(.0238,.027),ring(.0230,.023)],H.gogM);
    p.tone(H.gl);const l=ring(.0232,.0235),c0=l.slice(1).reduce((q,v)=>[q[0]+v[0]/22,q[1]+v[1]/22,q[2]+v[2]/22],[0,0,0]),c=p.v(c0[0],c0[1],c0[2]-.003,0,.1,-1);l.forEach((q,i)=>{p.v(...q,0,.1,-1);if(i)p.i.push(c,c+i,c+i+1);});
    const t=fit.face(cx,.033,.019);pkTube(p,[t[0],t[1]-.003,t[2]],[t[0],t[1]+.004,t[2]],.0030,.0030,8,H.gogM);
    const e=fit.face(s*.066,.004,.008);pkTube(p,[e[0],e[1]-.007,e[2]],[e[0],e[1]+.012,e[2]],.0026,.0026,6,H.gogM);}
  const m=o=>fit.face(o*.0085,.008,.020);pkTube(p,m(-1),m(1),.0022,.0022,6,H.gogM);}
function helmetGeo(id,col,look){const H=HELMETS[id],p=new Tint(),K=H.c?H.c:new THREE.Color(col===undefined?BIKE_COL:col),D=new THREE.Color(.030,.033,.042),V=H.v||new THREE.Color(.055,.075,.105),paint=(a,y)=>(H.f&&H.f(a,y,K))||K;
  const n=40,ys=[-.142,-.128,-.115,-.103,...stSteps(-.090,.145,.0145).filter(y=>!(H.ys||[]).some(q=>Math.abs(q-y)<.004)),.139,...(H.ys||[]),.1445,.150].sort((a,b)=>a-b);
  const T=H.shape==='moto'?LIDT.map(r=>r[0]<-.02?[r[0],r[1],r[2]+.020*smooth(-.02,-.07,r[0]),r[3]]:r):LIDT,at=(a,y,g)=>lidAt(a,y,g,T);
  if(H.shape!=='open'){
    const R=ys.map(y=>{const r=[];for(let i=0;i<=n;i++){const t=(i%n)/n*Math.PI*2,q=at(Math.PI/2+t,y>=.150?.1499:y,0);r.push(y>=.150?[0,y,0]:q);}return r;});
    stPat(p,R,(x,y,z)=>y<-.090?D:paint(lidAng(x,z),y));
    pkSheet(p,[[-.142,.074,.082,.070],[-.120,.062,.070,.060],[-.10,0,0,0]].map(r=>pkRing(20,r[0],r[1],r[2],r[3])).reverse(),D);
    const pt=(A,y0,y1,g,dip)=>(u,v)=>{const a=u*A,e=Math.pow(Math.max(0,1-Math.pow(Math.abs(u),5)),.5),m=(y0+y1)/2;return at(a,lerp(m,lerp(y0,y1,v),.35+.65*e)+(dip||0)*u*u,g*(.4+.6*e));};
    if(H.shape==='full'){pkPatch(p,pt(1.36,-.052,.066,.0035),24,2,D);pkPatch(p,pt(1.28,-.044,.058,.0065),24,3,V);pkPatch(p,pt(.42,-.108,-.074,.003),6,1,D);
      for(const s of[-1,1])pkTube(p,[s*.108,.004,-.010],[s*.129,.004,-.010],.024,.021,14,D,true);}
    else{ /* off-road: a big dark port with goggles in it, slots in the chin, a long peak */
      pkPatch(p,pt(1.18,-.062,.070,.0035),24,2,D);const S=H.strap||K;for(const s of[-1,1])pkPatch(p,(u,v)=>at(s*lerp(1.0,3.14,(u+1)/2),lerp(-.012,.030,v),.0060),14,1,S,s<0?{flip:true}:{});
      pkPatch(p,pt(1.05,-.050,.056,.0110),20,2,H.gog||S);pkPatch(p,pt(.92,-.038,.044,.0150),20,2,V);for(const s of[-1,0,1])pkPatch(p,(u,v)=>at(s*.26+u*.09,lerp(-.108,-.080,v),.0025),2,1,D);
      for(const flip of[false,true])pkPatch(p,(u,v)=>{const a=u*1.05,q=1-v;return[Math.sin(a)*(.110+.004*q),.090+.001*q-.040*u*u*(1-.35*q),-.112*Math.cos(a)-.110*q*Math.pow(Math.cos(a*1.15),.5)-(flip?.0:.0)+0].map((c,i)=>i===1&&flip?c-.007:c);},12,3,flip?D:H.peak||K,{flip});
      for(const s of[-1,1])p.geo(new THREE.CylinderGeometry(.012,.012,.008,10),C=>C.copy(D),new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(s*.121,.052,-.040));}}
  else{ /* open: the rim runs over the brow, down past the ears and round the neck */
    const fit=gogFit(look),rim=A=>pkLin(A,H.half?[[0,.050],[.9,.046],[1.4,.030],[2.2,.010],[3.2,-.004]]:[[0,.058],[.75,.055],[1.12,.030],[1.38,-.045],[1.7,-.078],[2.3,-.096],[3.2,-.108]]),m=14,R=[];
    const row=(v,g,drop)=>{const r=[];for(let i=0;i<=n;i++){const t=Math.PI/2+(i%n)/n*Math.PI*2,A=Math.acos(clamp(Math.cos(t),-1,1)),y=lerp(rim(A)-(drop||0),.150,v);r.push(v>=1?[0,.150,0]:lidAt(t,Math.min(.1492,y),g));}return r;};
    for(let j=0;j<=m;j++)R.push(row(1-Math.pow(1-j/m,1.5),0));stPat(p,R,(x,y,z)=>paint(lidAng(x,z),y));
    pkSheet(p,[row(0,-.030,-.006),row(0,-.004,.003),row(0,.0022,.001),row(.05,.0022)],[D,H.trim||D,H.trim||D]);   /* padding and a rolled edge */
    pkSheet(p,[.0,.5,1].map(v=>{const r=[];for(let i=0;i<=20;i++){const t=(i%20)/20*Math.PI*2;r.push([Math.sin(t)*.082*(1-v),lerp(.03,.10,v),-Math.cos(t)*.09*(1-v)]);}return r;}),D);
    if(H.flap)for(const s of[-1,1]){pkPatch(p,(u,v)=>{const w=.034*(1-.45*(1-v)),q=fit.head((s>0?-.12:Math.PI+.12)+u*w*9+Math.PI/2,lerp(-.100,.022,v),.009);return q;},6,4,H.flap);pkTube(p,[s*.066,-.098,-.010],[0,-.128,-.055],.004,.004,5,H.flap);}
    else for(const s of[-1,1])pkTube(p,[s*.080,-.070,-.018],[0,-.124,-.050],.0062,.0062,6,D);
    if(H.gog30)goggles30(p,H,rim,fit);
    else if(H.gog){ /* goggles: a strap round the back, a soft frame, two lenses */
      const up=H.gogUp?.066:0;pkSheet(p,[-.004,.020].map(y=>{const r=[];for(let i=0;i<=28;i++){const A=lerp(.80,Math.PI*2-.80,i/28),B=A>Math.PI?Math.PI*2-A:A,Y=y+(up?up*smooth(2.4,.6,B):0)+.022*smooth(1.0,2.4,B);r.push(B<1.15&&!up?fit.head(A,Y,.0045):lidAt(A,Math.max(Y,rim(B)+.008+y),.0035));}return r;}),H.gog,{open:true});
      const F=(x,y,o)=>up?(q=>[q[0],q[1],q[2]])(lidAt(Math.asin(clamp(x/.115,-1,1)),y+up+.022,o-.006)):fit.face(x,y,o);
      for(const s of[-1,1]){const E=(r,o)=>(a)=>F(s*.0335+Math.cos(a)*r*1.12*(1+.10*Math.cos(a)*s),.004+Math.sin(a)*r*.90,o),rg=(r,o)=>{const l=[];for(let i=0;i<=18;i++)l.push(E(r,o)(-i/18*6.28319));return l;};
        pkSheet(p,[rg(.0340,.002),rg(.0325,.020),rg(.0265,.022),rg(.0240,.017)],[H.gog,H.gogM||H.gog,D]);p.tone(H.gl||V);const c=p.v(...F(s*.0335,.004,.019),0,.1,-1);const l=rg(.0245,.0175);l.forEach((q,i)=>{p.v(...q,0,.1,-1);if(i)p.i.push(c,c+i,c+i+1);});}
      pkPatch(p,(u,v)=>F(u*.010,.004+(v-.5)*.012,.018),2,1,H.gog);}}
  /* paint laid on top, smooth-edged: rows of [a,y], just clear of the shell */
  if(H.x){const lay=(fn,nu,nv,t,g,o)=>pkPatch(p,(u,v)=>{const q=fn(u,v);return at(q[0],Math.min(q[1],.1495),g||.0016);},nu,nv,t,o);H.x(lay,p,at);}
  for(const[x0,x1,t]of H.bands||[]){const lo=H.shape==='open'?.46:.52,row=x=>{const r=[];for(let i=0;i<=30;i++){const q=lerp(lo,Math.PI+.62,i/30),m=lidRay(T,x,q)+.0028;r.push([x,.004+m*Math.sin(q),-m*Math.cos(q)]);}return r;};pkSheet(p,[row(x1),row(lerp(x0,x1,.5)),row(x0)],t,{open:true});}
  /* extras */
  if(H.ears)for(const s of[-1,1])for(const[r,h,z,t]of[[.044,.084,0,K],[.027,.060,-.0185,H.ears]]){const c=lidAt(s*.0+s*1.15*.62,.112,-.004),ax=[s*.34,.94,0],R=[0,.25,.5,.75,1].map(v=>{const w=r*Math.pow(1-v,.72),l=[];for(let i=0;i<=12;i++){const a=(i%12)/12*Math.PI*2;l.push([c[0]+s*.004+Math.cos(a)*w+ax[0]*h*v,c[1]-.012+(t===K?0:.008)+ax[1]*h*v-Math.cos(a)*w*s*.30,.004+z+Math.sin(a)*w*.52-.010*v]);}return l;});pkSheet(p,R,t);}
  if(H.crest){const N=34,S=[];for(let i=0;i<N;i++){const u=i/(N-1),q=lerp(.56,Math.PI+.40,u),m=lidRay(T,0,q)-.004,k=(.016+.050*Math.pow(Math.sin(Math.PI*clamp(u*.90+.06,0,1)),.7))*(i%2?1:.74);S.push([m,k,Math.sin(q),-Math.cos(q)]);}
    for(const s of[-1,1])pkSheet(p,[[.013,0],[.009,.55],[.0012,1]].map(([w,e])=>S.map(([m,k,sy,cz])=>[s*w,.004+(m+k*e)*sy,(m+k*e)*cz])),[H.crest[0],H.crest[1]],{open:true,flip:s>0});}
  return p.build();}
/* a bubble visor for the retro one, see-through */
function bubbleGeo(){const p=new Tint();pkPatch(p,(u,v)=>{const a=u*1.22,y=lerp(-.092,.066,v),b=Math.sin(v*Math.PI*.92+.12);return[Math.sin(a)*(.124+.004*b),y,-Math.cos(a)*(.128+.052*b)];},24,10,new THREE.Color(1,.72,.30));return p.build();}
/* ---- heads ----
   mode: 'bare', 'cap' (the courier's cap, in the bike's colour), 'lid' (under an open helmet: just what shows below it) or 'shut' (eyelids) */
const EYES=[[.20,.13,.08],[.24,.35,.44],[.21,.28,.16],[.14,.10,.08]];
function headGeoOld(look,capC,mode,soft){const fem=look[0]===1,cut=CUTS[look[5]].k,hue=HUES[look[6]],H=new THREE.Color(hue.c),W=new THREE.Color(.93,.92,.90),D=new THREE.Color(.05,.04,.04),jaw=fem?.90:1;
  const eye=new THREE.Color(...EYES[look[9]]),shade=C_SKIN.clone().multiply(new THREE.Color(.82,.72,.68)),brow=hue.w?new THREE.Color(hue.w):H.clone().multiplyScalar(hue.l?.72:.85);
  const pal=[];pal[0]=C_SKIN;pal[3]=brow;pal[5]=D;pal[8]=new THREE.Color(.74,.40,.36).multiply(SKINQ);pal[9]=W;pal[10]=eye;pal[13]=shade;pal[19]=new THREE.Color(.76,.47,.40).multiply(SKINQ);const p=new Tint(pal);
  if(mode==='shut'){for(const s of[-1,1])for(const[y0,y1,t]of[[-.0035,.0125,0],[-.0050,-.0030,5]])pkPatch(p,(u,v)=>{const x=s*.0315+.0165*u;return pkFace(x,lerp(y0,y1,v)-(v<.5?.0030*(1-u*u):0),t?.0066:.0060,jaw);},8,1,t);return p.build();}
  if(!soft)pkFeatures(p,true,fem,jaw);
  /* warm cheeks and ears */
  if(!soft){const P=p.p,C=p.c;for(let i=0;i<p.k;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(Math.abs(C[i*3]-C_SKIN.r)>.001)continue;const q=z<0?_g2((Math.abs(x)-.043)/.017)*_g2((y+.028)/.016):0,e=Math.abs(x)>.078?.7:0,n=_g2(x/.012)*_g2((y+.032)/.012)*(z<-.09?.7:0),m=Math.min(1,q+e+n)*.9;C[i*3]*=1+.05*m;C[i*3+1]*=1-.15*m;C[i*3+2]*=1-.16*m;}}
  if(soft){soft.b0=p.k;if(look[7]!==1)beardOn(p,look[7],H,jaw);soft.h0=p.k;if(!soft.hair(p,cut,H,mode))hairOn(p,cut,H,fem,mode);soft.h1=p.k;}else{beardOn(p,look[7],H,jaw);hairOn(p,cut,H,fem,mode);}if(look[13]&&(mode!=='lid'||HELMETS[look[4]].bubble))specsOn(p,look,jaw);
  if(soft)soft.c0=p.k;if(look[8]>1&&mode!=='lid')winterHat(p,look);else
  if(mode==='cap'){ /* the cap: panels, button, badge, and a curved peak */
    const B=new THREE.Color(capC),B2=B.clone().multiplyScalar(.62),L=[[0,.066],[1.0,.051],[1.57,.034],[3.2,.014]];pkCap(p,L,.0165,.0235,32,8,B,(i,j,A,v)=>i%8===4?-.0012:0);
    pkSheet(p,[[-.001,.0135],[.000,.0180],[.010,.0190],[.0115,.0165]].map(([d,g])=>{const r=[];for(let i=0;i<=32;i++){const a=(i%32)/32*6.28319;r.push(pkHead(a,pkLin(pkAng(a),L)+d,g));}return r;}),B2);
    pkPeak(p,.072,.102,.086,.066,.016,14,B,B2);pkBall(p,0,.141,0,.008,.004,.008,10,4,B2);
    pkPatch(p,(u,v)=>{const q=pkHead(-Math.PI/2+u*.22,lerp(.080,.102,v),.0245);return q;},4,1,C_CRM);pkPatch(p,(u,v)=>pkHead(-Math.PI/2+u*.13,lerp(.0875,.0945,v),.0262),2,1,C_ORG);}
  return p.build();}
/* the neck: from under the jaw (0) down into the collar. It's laid afresh between the two for every picture (neckLay), so it stays in the
   collar when you lean over the tank or look up at a clock. The other one is the neck of a jacket, zipped up under a full-face helmet */
const NECKL=.160;
function neckGeo(look,sleeve){const p=new Tint(),fem=look[0]===1;if(sleeve){cLimb(p,[[-.030,.064,.068,.070],[-.105,.066,.069,.072],[-.150,.072,.070,.078]],16,jktOf(look).k);return p.build();}
  const shade=C_SKIN.clone().multiply(new THREE.Color(.82,.72,.68));
  cLimb(p,[[0,.044,.036,.044,-.006],[-.045,.046,.043,.050,-.004],[-.095,.049,.048,.055,0],[-.160,.056,.052,.061,.002]].map(r=>fem?[r[0],r[1]*.90,r[2]*.92,r[3]*.93,r[4],1]:r),16,[(x,y,z)=>shade.clone().lerp(C_SKIN,smooth(-.035,.02,z)),C_SKIN,C_SKIN]);return p.build();}
const _na=new THREE.Vector3(),_nb=new THREE.Vector3();
function neckLay(c){_na.set(0,-.055,.010).applyEuler(c.head.rotation).add(c.head.position);_nb.set(0,.418,.006).applyMatrix4(c.torso.matrix);layLimb(c.neck,_na,_nb,NECKL,FWD);c.sleeve.visible=c.helmet.visible&&!c.kit.open;c.skinN.visible=!c.sleeve.visible;}
function beardOn(p,b,H,jaw){if(!b)return;const M=(t,q)=>C_SKIN.clone().lerp(t,q),
  beard=(A1,g,t,top,low)=>pkPatch(p,(u,v)=>{const A=u*A1,y1=pkLin(Math.abs(A),top||[[0,-.0715],[.24,-.0720],[.42,-.052],[.8,-.044],[1.2,-.018],[1.5,.012]]),q=pkHead(-Math.PI/2+A,lerp(-.114,y1,v),v>.99?.0008:g*(v<.15?.8:1),jaw);return v<.01?[q[0]*.8,q[1]-(low||.004),q[2]*.9]:q;},24,5,t),
  tash=(w,g,t,h,droop)=>pkPatch(p,(u,v)=>pkFace(u*w,-.0555-(droop||.006)*u*u+(v-.5)*(h||.0105)*(1-.6*u*u),v===.5?g:.0022,jaw),10,2,t);
  if(b===1){const t=(x,y,z)=>M(H,.34*(1-smooth(-.040,.004,z)));beard(1.5,.0011,t);tash(.029,.0030,M(H,.34));}   /* thins out towards the ears */
  if(b===2)tash(.032,.0085,H,.0135,.010);
  if(b===3){beard(1.5,.0065,H);tash(.028,.0070,H);}
  if(b===4){beard(1.5,.0140,H,null,.010);pkSheet(p,[[-.166,0,0,-.074],[-.164,.013,.012,-.074],[-.153,.030,.023,-.071],[-.135,.0435,.034,-.066],[-.113,.0510,.042,-.060],[-.092,.0530,.046,-.054],[-.070,.0500,.044,-.050]].map(([y,w,d,z],j)=>pkRing(20,y,w*(jaw<1?.95:1),d,d*.9,0,z).map((q,i)=>j>1?[q[0]+.0013*Math.sin(i*2.51+j*1.9),q[1],q[2]+.0013*Math.sin(i*3.1+j)]:q)),H);tash(.033,.0105,H,.014,.010);}
  if(b===5){beard(.40,.0090,H,[[0,-.0715],[.24,-.0720],[.36,-.058],[.40,-.058]],.012);tash(.027,.0070,H);}
  if(b>5){winterBeard(p,b,H,jaw,beard,tash);natBeard(p,b,H,jaw,beard,tash);}}
/* hair by the name of the cut; how much shows depends on what's on top of it */
function hairOn(p,cut,H,fem,mode){const bare=mode==='bare',lid=mode==='lid',L=fem?LINE_F:LINE_M,F=-Math.PI/2,H2=H.clone().multiplyScalar(.86),H3=H.clone().lerp(new THREE.Color(1,.95,.85),.10);
  const bump=k=>(i,j,A,v)=>k*Math.sin(i*2.4+j*1.7)*Math.sin(i*.9-j*2.3)*(1-v*.5),cur=(T,g,w,th,off)=>pkCurtain(p,bare&&T[T.length-1][0]>.06?T.slice(0,-2).concat([.030,.052,.072,.088,.101,.110,.1145].map(y=>[y-.0065*smooth(.098,.112,y)+(off||.0165)*Math.pow(y/.1165,2)+.0135*Math.max(0,1-Math.pow((pkCol(HEADT,1,y)+(off||.0165))/.090,2))*smooth(.06,.10,y),pkCol(HEADT,1,y)+(off||.0165),pkCol(HEADT,3,y)+(off||.0165)-.001,0])):lid?T.map(([y,W,d,z])=>[y,W*(y>-.17?.84:.96),d*(y>-.17?.86:.96),z]):T,g,30,H,th||.016,w&&bare?(i,j)=>{const k=j-T.length+3;return w(i,j)*(k<0?1:k>3?0:1-k/4);}:w);   /* tucked in to go under a helmet */
  const dome=q=>{if(bare){const r2=(q[0]*q[0]+(q[2]-.006)*(q[2]-.006))/.0072;q[1]+=.0135*Math.max(0,1-r2)*smooth(.06,.10,q[1]);}return q;};
  const top=(g0,g1,b)=>{if(lid)return;if(!bare)g1=Math.min(g1,.0125);const n=40,m=12,R=[];for(let j=-1;j<=m;j++){const r=[];for(let i=0;i<=n;i++){const a=(i%n)/n*Math.PI*2,A=pkAng(a),y0=pkLin(A,L),v=Math.max(0,j)/m,y=lerp(y0,.1165,1-Math.pow(1-v,1.45));r.push(dome(pkHead(a,y,j<0?-.004:lerp(g0,g1,smooth(0,.8,v))+(b&&j<m?b(i%n,j,A,v):0))));}R.push(r);}pkSheet(p,R,H);};
  /* a lock laid on the forehead or over the crown: rows from its tip back */
  const fringe=(A,lo,g0,g1,yT)=>{if(!lid)pkPatch(p,(u,v)=>dome(pkHead(F+u*A,lerp(lo(u),bare?yT||.100:.085,v),lerp(g0,bare?g1:.0135,v))),18,6,H);};
  if(cut==='shaved'){if(!lid)pkCap(p,L,.0030,.0032,40,10,C_SKIN.clone().lerp(H,.16));return;}
  if(cut==='buzz'){if(!lid)pkCap(p,L,.0036,.0052,40,10,C_SKIN.clone().lerp(H,.87));return;}
  if(cut==='crop'){top(.0050,.0165,bump(.0018));fringe(.85,u=>.060+.0035*Math.sin(u*11),.0065,.0160);return;}
  if(cut==='swept'){top(.0050,.0190,bump(.0016));if(!lid)pkPatch(p,(u,v)=>pkHead(F+u*.95+.12*(1-v),lerp(.050,bare?.102:.080,v)+.006*Math.sin(u*7),.0125+(bare?.0085:.007)*(bare?Math.sin(Math.PI*(.25+.6*(1-v))):1-v)),14,5,H);return;}
  if(cut==='quiff'){top(.0035,.0150,bump(.0012));if(bare)for(const flip of[false])pkPatch(p,(u,v)=>{const a=u*.88,q=pkHead(F+a,lerp(.064,.114,v),lerp(.0115,.0035,Math.pow(Math.abs(u),5))),h=.044*Math.pow(Math.max(0,1-u*u*.92),.5)*Math.sin(Math.PI*Math.min(1,.16+v*.80));return[q[0]*(1+h*2.2),q[1]+h*.95+.0022*Math.sin(u*19),q[2]-h*.62*(1-v)];},18,9,H,{flip});else fringe(.8,()=>.062,.0065,.013);return;}
  if(cut==='mohawk'){if(!lid)pkCap(p,L,.0034,.0044,40,10,C_SKIN.clone().lerp(H,.42));if(bare)for(const s of[-1,1])pkSheet(p,[[.017,0],[.012,.55],[.0015,1]].map(([w,e])=>{const r=[];for(let i=0;i<=28;i++){const q=i/28,t=lerp(-.02,1.16,q)*Math.PI,y=q<.45?lerp(.064,.1165,Math.sin(q/.45*1.571)):lerp(.1165,-.040,Math.pow((q-.45)/.55,1.7)),f=q<.45,z=f?-pkCol(HEADT,2,y):pkCol(HEADT,3,y),l=Math.hypot(z*.7,y+.03),k=(.030+.028*Math.sin(Math.PI*q))*(i%2?1:.76)*(q<.02||q>.98?.4:1);r.push([s*w,y+(y+.03)/l*k*e,z+z*.7/l*k*e]);}return r;}),[H,H3],{open:true,flip:s>0});return;}
  /* a round head of hair: from the hairline, by angle from the front, out and over to the crown */
  const ball=(cy,cz,rx,ry,rz,el,b,n,m)=>{const R=[];for(let j=-1;j<=m;j++){const r=[];for(let i=0;i<=n;i++){const a=(i%n)/n*6.28319,A=pkAng(a),e0=pkLin(A,el),v=Math.max(0,j)/m,e=lerp(e0,1.5708,v),k=(j<0?.80:lerp(.90,1,smooth(0,.16,v)))*(1+(j>0&&j<m?b(i%n,j):0));r.push([Math.cos(a)*Math.cos(e)*rx*k,cy+Math.sin(e)*ry*k,cz+Math.sin(a)*Math.cos(e)*rz*k]);}R.push(r);}pkSheet(p,R,H);};
  if(winterHair(p,cut,{top,fringe,cur,bump,H,H2,H3,bare,lid,F,L,fem})||natHair(p,cut,{top,fringe,cur,bump,H,H2,H3,bare,lid,F,L,fem}))return;
  if(cut==='afro'){if(bare){top(.004,.010);ball(.048,.012,.121,.118,.121,[[0,.25],[.50,.20],[.85,-.06],[1.15,-.48],[1.6,-.74],[3.2,-.95]],(i,j)=>.085*(vnoise(i*7.3+j*3.1,j*5.7-i*2.9)-.5)+.035*Math.sin(i*2.9+j*3.7),48,22);}else if(!lid){top(.005,.0125);cur([[-.075,.080,.078,.022],[-.055,.104,.102,.022],[-.02,.116,.116,.020],[.018,.108,.112,.016],[.045,.088,.098,.008]],1.05,(i,j)=>.0045*Math.sin(i*2.9+j*2.1),.030);}return;}
  if(cut==='pixie'){top(.0060,.0190,bump(.0020));fringe(1.05,u=>lerp(.026,.058,smooth(-.9,.7,u))+.003*Math.sin(u*13),.0085,.0180);for(const s of[-1,1])if(!lid)pkPatch(p,(u,v)=>pkHead(s>0?-.42+u*.17:Math.PI+.42+u*.17,lerp(-.036+.034*u*u,.05,v),lerp(.0025,.0110,v)),4,5,H);return;}
  if(cut==='curls'){top(.008,bare?.0265:.0125,(i,j)=>.002*Math.sin(i*2.1+j*1.1));const lo=stRows([[-.200,.090,.068,.050],[-.150,.110,.090,.040],[-.095,.113,.103,.028],[-.03,.110,.110,.018],[.030,.098,.110,.010],[.070,.080,.098,.004]],bare?[]:stSteps(-.19,.06,.018)),W=(i,j)=>.0100*Math.sin(i*2.1+j*1.25)*Math.sin(i*.9+1);
    cur(bare?stRows(lo,stSteps(-.19,.02,.016)):lo,1.04,W,.022,.027);
    /* the ends, in ringlets */
    for(let k=0;k<22;k++){const a=1.12+k/21*(Math.PI*2-2.24),w=k%2,X=Math.sin(a),Z=-Math.cos(a),f=lid?.88:1,at=q=>[X*(.111-.022*q)*f+.007*Math.sin(q*9+k*2),-.128-.034*w-.100*q,.044+Z*(.090-.018*q)*f+.007*Math.cos(q*9+k*2)];const R=[],rq=q=>.0012+.0150*Math.pow(Math.sin(Math.PI*(.03+q/6*.94)),.65);for(let q=6;q>=0;q--){const c=at(q/6);R.push(pkRing(7,c[1],rq(q),rq(q),rq(q),c[0],c[2]));}pkSheet(p,R,w?H:H2);}
    fringe(1.10,u=>lerp(.030,.060,_g2((u+.15)/.35))+.004*Math.sin(u*14),.010,.0235);return;}
  if(cut==='mullet'){top(.0050,.0200,bump(.0022));fringe(.9,u=>.052+.004*Math.sin(u*12),.0070,.0190);cur([[-.200,.052,.040,.066],[-.185,.066,.052,.064],[-.13,.072,.064,.048],[-.075,.072,.076,.030],[-.02,.074,.088,.012],[.03,.066,.094,.004]],1.95,(i,j)=>(j<4?.004:0)*Math.sin(i*2.4+j));return;}
  if(cut==='bun'){top(.0045,.0115,(i,j)=>.0009*Math.sin(i*3));fringe(1.0,u=>.066,.0060,.0105,.09);if(bare||lid&&0)for(const[x,y,z,r]of[[0,.142,.034,.040]]){pkSheet(p,[[-.026,.020],[-.020,.030],[-.008,.0385],[.006,.0400],[.020,.0325],[.029,.019],[.033,0]].map(([h,w],j)=>{const l=[];for(let i=0;i<=20;i++){const a=(i%20)/20*6.28319,q=w+(j<6?.0020*Math.sin(i*.94*3+j*1.2):0);l.push([x+Math.cos(a)*q,y+h,z+Math.sin(a)*q]);}return l;}),H);pkSheet(p,[[-.024,.0245],[-.016,.0300]].map(([h,w])=>pkRing(16,y+h,w,w,w,0,z)),C_ORG);}
    else if(!lid)pkBall(p,0,-.028,.104,.030,.028,.026,12,8,H);if(!lid)nsWisp(p,.066,.0060,H,fem);return;}
  if(cut==='plaits'){top(.0050,.0130,(i,j)=>.0008*Math.sin(i*3));fringe(1.12,u=>lerp(.066,.018,Math.min(1,Math.abs(u)*1.02)),.0075,.0120,.104);
    for(const s of[-1,1]){const at=lid?v=>[s*lerp(.050,.086,smooth(0,.4,v)),lerp(-.122,-.262,v),lerp(.040,-.052,smooth(.05,.75,v))]:v=>[s*lerp(.082,.092,Math.sin(v*1.6)),lerp(-.012,-.262,v),lerp(.022,-.052,smooth(.05,.75,v))];nsBraid(p,at,21,v=>.0190*(1-.40*v),H,H2);const e=at(1.0);pkTube(p,at(.965),[e[0],e[1]-.004,e[2]],.0100,.0100,10,C_ORG);pkSheet(p,[[-.048,.002],[-.030,.011],[-.012,.012],[0,.0085]].map(([y,w])=>pkRing(10,e[1]+y,w,w,w,e[0],e[2])),H);}return;}
  /* the long ones: parted, swept to either side */
  top(.0050,bare?cut==='tail'?.0125:.0162:.0125,bump(cut==='wavy'?.0012:cut==='straight'||cut==='bob'?.0004:.0010));
  fringe(1.15,u=>lerp(.066,.022,Math.min(1,Math.abs(u-.25)*1.05)),.0085,.0185);
  if(cut==='wavy')cur([[-.245,.066,.048,.058],[-.215,.088,.064,.054],[-.15,.097,.078,.042],[-.085,.092,.088,.026],[-.02,.093,.096,.014],[.035,.087,.100,.008],[.070,.074,.094,.004]],1.02,(i,j)=>.0065*Math.sin(j*2.1+i*.7)*(j<6?1:0));
  if(cut==='straight')cur([[-.270,.074,.046,.062],[-.262,.082,.054,.062],[-.18,.090,.066,.052],[-.10,.089,.082,.030],[-.02,.089,.093,.014],[.035,.086,.099,.008],[.070,.074,.094,.004]],1.10,(i,j)=>.0016*Math.sin(i*2.9));
  if(cut==='bob')cur([[-.118,.070,.066,.024],[-.108,.090,.086,.022],[-.06,.096,.099,.014],[0,.092,.101,.010],[.040,.086,.099,.008],[.070,.074,.094,.004]],.90,(i,j)=>.0014*Math.sin(i*2.9));
  if(cut==='tail'){pkSheet(p,[[-.255,.003,.003,.112],[-.225,.016,.013,.118],[-.16,.027,.022,.128],[-.09,.030,.026,.135],[-.03,.026,.024,.131],[.004,.019,.018,.117],[.022,.017,.016,.100]].map(([y,w,d,z],j)=>pkRing(12,y,w,d,d,.006*Math.sin(j*1.9),z)),H);pkSheet(p,[[.000,.0225,.0205],[.014,.0215,.0200]].map(([y,w,d])=>pkRing(12,y,w,d,d,0,.1165-y*.9)),C_ORG);
    nsWisp(p,lid?.110:.092,.0060,H,fem);}}

/* everything for one look. fp: your own body in first person, with no head on it */
const helmMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x777777,shininess:70,side:THREE.DoubleSide}),{key:'helm',beam:false,uniforms:ROOMLIT,frag:ROOM_DECL,emissive:BEAM_SOFT+ROOM_SOFT}),bubbleMat=new THREE.MeshPhongMaterial({color:0xffb850,specular:0xffffff,shininess:90,transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false});
let bubbleG=null;
/* a scarf from the inside: close under your own eyes the top turn would be cut open by the edge of the view, so it lies lower and flatter there */
let FPGEO=false;function fpScarf(p,k0){for(let i=k0*3;i<p.p.length;i+=3){const y=p.p[i+1];if(y>.36)p.p[i+1]=.36+(y-.36)*.34;}}
/* hd: for the shop's dummies, somewhere to keep a head that's the same on all of them, instead of making it again for every coat */
function courierKit(look,col,fp,hd){skinTo(look[12]);const G={};FPGEO=!!fp;for(const k of['upper','fore','thigh','shin','boot','pelvis','torso','mitt'])G[k]=courierGeo(k,look);FPGEO=false;const H=HELMETS[look[4]];const hk=hd&&[look[0],...look.slice(4,14),look[16]||'',col].join(),hq=hd&&hd.get(hk);if(hq)Object.assign(G,hq);else G.lid=helmetGeo(look[4],col,look);
  if(!fp&&!hq){G.face=headGeo(look,col,look[8]&&!CAPS[look[8]].bare?'cap':'bare');G.shut=headGeo(look,col,'shut');if(H.shape==='open')G.under=headGeo(look,col,'lid');
    else G.under=headGeo(look,col,'tails');G.neck=neckGeo(look);G.sleeve=neckGeo(look,true);if(hd){if(hd.size>40)hd.clear();const o={};for(const k of['lid','face','shut','under','neck','sleeve'])if(G[k])o[k]=G[k];hd.set(hk,o);}}
  /* the lining of your own collar is all you'd see if it were bright, so in first person it's the colour of the neck warmer */
  if(fp&&!look[10]){const p=G.torso.attributes.position,q=G.torso.attributes.color;for(let i=0;i<p.count;i++)if(p.getY(i)>.36&&q.getX(i)>.45&&q.getZ(i)<.3&&Math.hypot(p.getX(i),p.getZ(i))<.13)q.setXYZ(i,.10,.11,.15);}
  G.body=cbBody(look,G,fp);cbSizes(G,look,fp,!!hq);const mat=cbMat(look);skinTo(LOOK[12]);bulkKit(G,look);return{G,mat,capC:col,look:look.slice(),open:H.shape==='open',bubble:!!H.bubble,dispose(){for(const k in G)if(G[k]&&!(hd&&/^(lid|face|shut|under|neck|sleeve)$/.test(k)))G[k].dispose();mat.dispose();for(const k in this.parts||{})this.parts[k].dispose();}};}
/* what's on your back belongs to the kit, since it's strapped round whoever's wearing it */
const bagGeo=kit=>kit.G.bag||(kit.G.bag=cbBag(courierGeo('bag',[kit.look[0],0,0,0,0,0,0,0,0,0,0,kit.look[11]||0]),kit.look));

const _ca=new THREE.Vector3(),_cb=new THREE.Vector3(),_cc=new THREE.Vector3(),_cd=new THREE.Vector3(),_cm=new THREE.Matrix4(),_cY=new THREE.Vector3(),_cX=new THREE.Vector3(),_cZ=new THREE.Vector3();
/* lay a limb from a to b, its front turned towards f */
function layLimb(m,a,b,len,f){_cY.subVectors(a,b);const l=_cY.length()||1e-4;_cY.divideScalar(l);_cX.crossVectors(f,_cY);if(_cX.lengthSq()<1e-6)_cX.set(1,0,0);_cX.normalize();_cZ.crossVectors(_cX,_cY);
  _cm.makeBasis(_cX,_cY,_cZ);m.position.copy(a);m.quaternion.setFromRotationMatrix(_cm);m.scale.set(1,l/len,1);}
/* the middle joint: l1 from a, l2 from c, bending towards pole; pulls c in if it's out of reach */
function bend(a,c,l1,l2,pole,out){_ca.subVectors(c,a);let d=_ca.length();const mx=(l1+l2)*.997;if(d>mx){c.copy(a).addScaledVector(_ca,mx/d);d=mx;_ca.subVectors(c,a);}_ca.divideScalar(d);const x=(d*d+l1*l1-l2*l2)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  _cb.copy(pole).addScaledVector(_ca,-pole.dot(_ca)).normalize();return out.copy(a).addScaledVector(_ca,x).addScaledVector(_cb,h);}
const _V=(x,y,z)=>new THREE.Vector3(x,y,z),FWD=_V(0,0,-1);
/* where a gloved hand on the grip meets the sleeve, in the bars' own space (see riderHand) */
const RIDE_LEAN=-.045;
const wristOnBar=s=>_V(s*.408,.118,.262);

const _ce=new THREE.Vector3();
let snoodG=null;
/* the camera can't see anything nearer than its near plane, so it slices your collar off: this fills what's left, chest high, in folds */
function snoodGeo(){const p=new GB(),A=new THREE.Color(.135,.145,.190),D=new THREE.Color(.070,.076,.104),L=[[.300,1.0],[.345,.97],[.372,.86],[.362,.80],[.392,.70],[.415,.64],[.448,.58],[.463,.50],[.458,.44],[.474,.35],[.468,.29],[.481,.17],[.484,0]];
  for(let k=1;k<L.length;k++){const[y0,r0]=L[k-1],[y1,r1]=L[k],n=28,at=(y,q,a)=>[Math.sin(a)*q*.150,y+.005*Math.sin(a*2+k*1.3),-Math.cos(a)*q*(Math.cos(a)>0?.100:.108)],C=y1<y0?D:A;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;r1>0?p.quad(at(y0,r0,a),at(y0,r0,b),at(y1,r1,b),at(y1,r1,a),C):p.tri(at(y0,r0,a),at(y0,r0,b),at(y1,0,0),C);}}
  /* the top of it can be nearer than the view begins. Then this is what you see down there, and not your own knees through an empty jacket */
  for(let i=0;i<28;i++){const a=i/28*Math.PI*2,b=(i+1)/28*Math.PI*2;p.tri([Math.sin(a)*.146,.330,-Math.cos(a)*.100],[Math.sin(b)*.146,.330,-Math.cos(b)*.100],[0,.345,0],D);}
  return p.build();}
/* o: {fp: first person, kit: from courierKit, bag: false to leave the delivery bag off} */
function makeCourier(o){
  const kit=o.kit,g=new THREE.Group(),M=k=>{const m=new THREE.Mesh(kit.G[k],courierMat);m.frustumCulled=false;m.userData.k=k;g.add(m);return m;};
  const c={g,fp:!!o.fp,torso:M('torso'),pelvis:M('pelvis'),ua:[M('upper'),M('upper')],fa:[M('fore'),M('fore')],th:[M('thigh'),M('thigh')],sh:[M('shin'),M('shin')],boot:[M('boot'),M('boot')],mitt:[M('mitt'),M('mitt')],down:0,wv:0,seed:o.fp?0:(o.seed||0)*3.7+2,W:.180,Y:.394};
  /* looking down at yourself: a neck warmer fills the collar, or you'd see down inside an empty jacket */
  if(o.fp){c.snood=new THREE.Mesh(snoodG||(snoodG=snoodGeo()),courierMat);c.snood.frustumCulled=false;c.snood.scale.set(1.26,1.035,1.26);c.torso.add(c.snood);}
  if(!o.fp){const part=(k,mat,par)=>{const m=new THREE.Mesh(kit.G[k],mat);m.userData.k=k;par.add(m);return m;};
    if(o.bag!==false){c.bag=new THREE.Mesh(CB_NOG,courierMat);c.torso.add(c.bag);}c.head=new THREE.Group();c.head.rotation.order='YXZ';g.add(c.head);
    c.helmet=new THREE.Group();part('lid',helmMat,c.helmet);part('under',courierMat,c.helmet);c.bubble=new THREE.Mesh(bubbleG||(bubbleG=bubbleGeo()),bubbleMat);c.bubble.renderOrder=3;c.helmet.add(c.bubble);
    c.face=new THREE.Group();c.shut=part('shut',courierMat,c.face);c.shut.visible=false;part('face',courierMat,c.face);c.head.add(c.helmet,c.face);
    c.neck=new THREE.Group();c.skinN=part('neck',courierMat,c.neck);c.sleeve=part('sleeve',courierMat,c.neck);c.skinN.frustumCulled=c.sleeve.frustumCulled=false;g.add(c.neck);c.neck.updateMatrix=function(){neckLay(c);THREE.Object3D.prototype.updateMatrix.call(this);};}
  c.H=[_V(0,0,0),_V(0,0,0)];c.sho=[_V(0,0,0),_V(0,0,0)];c.wr=[_V(0,0,0),_V(0,0,0)];c.an=[_V(0,0,0),_V(0,0,0)];c.el=[_V(0,0,0),_V(0,0,0)];c.j=_V(0,0,0);
  cbHang(c);dressCourier(c,kit);return c;}
/* the same body in a different kit: the caller throws the old one away */
function dressCourier(c,kit){const B=BUILDS[kit.look[0]];c.kit=kit;c.W=B.sho*bulkOf(kit.look).b+cbShape(kit.look).sx;c.Y=B.shy;c.g.traverse(m=>{const k=m.userData.k;if(k&&kit.G[k])m.geometry=CB_PARTS.has(k)?CB_NOG:kit.G[k];});cbDress(c);if(c.bag)c.bag.geometry=bagGeo(kit);if(c.bubble)c.bubble.visible=kit.bubble;skirtOn(c);return c;}
/* put the trunk on its hips, leaning by `lean` (radians, forwards) and turned by `tw`; the hips turn (py) and tip (pr) on their own */
function courierTrunk(c,x,y,z,lean,tw,tr,py,pr){const br=Math.sin(FX.time.value*1.4+c.seed);
  c.torso.position.set(x,y,z);c.torso.rotation.set(-lean,tw||0,tr||0,'YXZ');c.fp?c.torso.scale.set(1,1,1):c.torso.scale.set(1+.004*br,1,1+.013*br);c.pelvis.position.set(x,y-.02,z);c.pelvis.rotation.set(-lean*.25,py||0,pr||0,'YXZ');c.torso.updateMatrix();c.pelvis.updateMatrix();
  for(const i of[0,1])c.sho[i].set((i?1:-1)*c.W,c.Y+.0035*br,.002).applyMatrix4(c.torso.matrix);
  /* the head stands on the collar, and a leaning back only takes it along half way */
  if(c.head){_cd.set(0,1,0).transformDirection(c.torso.matrix);_cd.y+=1;_cd.normalize().multiplyScalar(.208);c.head.position.set(0,.424,0).applyMatrix4(c.torso.matrix).add(_cd);_cd.set(0,0,-.020).transformDirection(c.torso.matrix).multiplyScalar(.020);c.head.position.add(_cd);}}
function courierArm(c,i,e){layLimb(c.ua[i],c.sho[i],e,ARM[0],FWD);/* thumb side forwards when the arm hangs, up when it reaches out, towards the head when it's raised */
  _ce.subVectors(c.wr[i],e);if(_ce.y>Math.abs(_ce.z))_ce.set(i?-1:1,0,-.2);else _ce.set(0,-_ce.z,_ce.y);layLimb(c.fa[i],e,c.wr[i],ARM[1],_ce);if(c.mitt[i].visible){c.mitt[i].position.copy(c.wr[i]);c.mitt[i].quaternion.copy(c.fa[i].quaternion);c.mitt[i].scale.set(i?-1:1,1,1);}}
/* turn an open hand over, palm up, or towards the face if the forearm's upright: for something lying in it */
const _mpQ=new THREE.Quaternion(),_mpY=new THREE.Vector3(0,1,0),mittPalm=(c,i,a)=>c.mitt[i].quaternion.multiply(_mpQ.setFromAxisAngle(_mpY,(i?-1:1)*(a===undefined?1.5:a)));
/* reaching for the bars: your own arms stretch a little to meet the gloves where the camera sees them */
function courierArms(c,swap){const P1=c.pole||(c.pole=_V(0,0,0)),k=c.fp?1.25:1.10;for(const i of[0,1]){const s=i?1:-1;swap&&swap[i]?P1.set(s*.9,-.2,.25):P1.set(s*.55,-.85,.25);courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0]*k,ARM[1]*k,P1,c.j));}}
function courierLegs(c,out){const P1=c.pole2||(c.pole2=_V(0,0,0));for(const i of[0,1]){const s=i?1:-1,hip=c.H[i].set(s*.088,-.015,0).applyMatrix4(c.pelvis.matrix);P1.set(s*out,.25,-1);const k=bend(hip,c.an[i],LEG[0],LEG[1],P1,c.j);if(c.skirt)c.skirt.kn[i].copy(k);_cd.set(s*out*.5,0,-1);layLimb(c.th[i],hip,k,LEG[0],_cd);layLimb(c.sh[i],k,c.an[i],LEG[1],_cd);c.th[i].scale.x=c.sh[i].scale.x=s;c.boot[i].position.copy(c.an[i]);}if(c.skirt)skirtMark(c);}   /* skirts.js */
/* on the bike: c.g is a child of bk.g. stop: 0 rolling, 1 at a standstill with a foot down */
const REST=.105;      /* how far a bike leans on your left foot at a standstill. Anything that stands up by itself (ride.down null) doesn't */
const restLean=(c,bk)=>bk.ride&&!bk.ride.down?0:REST*smooth(0,1,c.down);
/* sleeves in the wind (the jacket itself stays put, it looked worse for it): nothing in town, a flutter from about 85 km/h, all of it by 160 */
function windOn(c,v){c.wi=smooth(23,44,v);const U=c.kit.mat&&c.kit.mat.userData.U;if(U)U.uWi.value=c.wi;}
const _bagM=new THREE.Matrix4();function courierRide(c,bk,dt,stop,wave){c.onFoot=false;c.tm=undefined;
  c.down+=((stop?1:0)-c.down)*Math.min(1,dt*7);const d=c.down,tm=FX.time.value;
  const Q=bk.ride;courierTrunk(c,0,Q?Q.hip[0]:.965,Q?Q.hip[1]:.44,(Q?c.fp?Q.fpl:Q.lean:c.fp?RIDE_LEAN:.24)+(c.fp?0:.012*Math.sin(tm*1.4)),0,c.fp?0:-.6*restLean(c,bk));
  for(const p of[bk.yoke,bk.steer,bk.yoke.parent.parent])p.updateMatrix();
  for(const i of[0,1]){const s=i?1:-1;c.wr[i].copy(wristOnBar(s));if(bk.gripM)c.wr[i].applyMatrix4(bk.gripM[i]);c.wr[i].applyMatrix4(bk.yoke.matrix).applyMatrix4(bk.steer.matrix).applyMatrix4(bk.yoke.parent.parent.matrix);c.mitt[i].visible=false;}
  if(wave){c.wr[0].set(-.44+.07*Math.sin(tm*9),1.80,.24);c.mitt[0].visible=true;}if(bk.hands)bk.hands[0].visible=!wave;
  courierArms(c,wave?[1,0]:null);
  c.an[0].set(lerp(-.215,-.36,d),lerp(.415,.10,d),lerp(.13,.20,d));c.an[1].set(.215,.415,.13);
  if(Q){const f=Q.foot,w=Q.down||[-f[0],f[1],f[2]];c.an[0].set(lerp(-f[0],w[0],d),lerp(f[1],w[1],d),lerp(f[2],w[2],d));c.an[1].set(f[0],f[1],f[2]);}
  /* flat on the ground whatever the bike's angle: the ankle's height is measured from the road, and the knee isn't locked */
  const ra=restLean(c,bk);if(ra){c.an[0].x-=d*(c.fp?.12:.05);c.an[0].z-=d*(c.fp?.29:.10);}if(ra)c.an[0].y-=c.an[0].x*Math.tan(ra);
  /* a seat with a back to it: the bag's hung over the back, not on yours. bag: [up, back, how it leans], the bike's own metres */
  if(c.bag&&(Q&&Q.bag||c.hung)){const h=c.hung=Q&&Q.bag;if(h){c.bag.position.set(0,h[0],h[1]);c.bag.rotation.set(h[2],0,0);c.bag.scale.set(1,1,1);c.bag.updateMatrix();_bagM.copy(c.torso.matrix).invert().multiply(c.bag.matrix).decompose(c.bag.position,c.bag.quaternion,c.bag.scale);}else{c.bag.position.set(0,0,0);c.bag.rotation.set(0,0,0);c.bag.scale.set(1,1,1);}}
  if(c.fp&&ra)c.an[0].y+=d*((-1.25-bike.position.y)/bike.scale.y-bk.g.position.y);   /* the bike under your own eyes is drawn a little low */
  c.skA=1;courierLegs(c,.42);c.boot[0].rotation.set(0,lerp(.12,.25,d),-ra);c.boot[1].rotation.set(-.05,-.12,0);
  if(c.head){c.helmet.visible=true;c.face.visible=false;c.head.rotation.set(0,-(bk.steer.rotation.y||0)*-1.2+d*.35*Math.sin(tm*.43+c.seed)*Math.sin(tm*.17),0);}
}
/* On foot: ph counts pi per step, amp 0 standing .. 1.3 running. The pose is worked out from the feet up: each foot is
   flat on the floor while the body passes over it, rolls off its toe, swings through and lands on its heel. As the stride
   fades the feet come together, the arms drop, and standing about takes over: breathing, weight on one leg then the
   other, a look round, a tug at a glove. */
function courierWalk(c,ph,amp,wave){if(c.sit){courierSit(c);return;}if(clubPose(c))return;   /* dancing: club.js */
  c.onFoot=true;const tm=FX.time.value,fresh=c.tm===undefined,dt=fresh?0:clamp(tm-c.tm,0,.1);c.tm=tm;
  /* a tiny amplitude isn't a stride, it's a boat moving under somebody who's standing still */
  const want=Math.min(1.35,amp)*smooth(.30,.55,amp);c.a=fresh?want:c.a+(want-c.a)*Math.min(1,dt*10);const a=c.a<.004?0:c.a;
  /* walking backwards plays the steps backwards */
  const G=c.g.position,ry=c.g.rotation.y;if(c.back===undefined&&dt>0){const vx=(G.x-c.px)/dt,vz=(G.z-c.pz)/dt,v=Math.hypot(vx,vz);if(v>.5&&v<6)c.fw=(-Math.sin(ry)*vx-Math.cos(ry)*vz)/v>-.35?1:-1;}c.px=G.x;c.pz=G.z;
  c.ph=fresh?ph:c.ph+(ph-c.lp)*(c.back!==undefined?(c.back?-1:1):c.fw||1);c.lp=ph;
  const p=c.ph,sn=Math.sin(p),cs=Math.cos(p),run=clamp((a-1)/.3,0,1),I=1-smooth(0,.55,a),ws=clamp(2.6*Math.sin(tm*.33+c.seed),-1,1)*I*(c.fp?.2:1);   /* under your own eyes, which stay put, only a hint of it */
  const y=1.0235-(.016+.056*sn*sn)*a-run*(.035-.05*cs*cs)-.007*Math.abs(ws),x=-cs*.022*a+ws*.028;
  courierTrunk(c,x,y,0,.015*I+.045*a+run*.13,-sn*.10*a+I*(c.fp?.006:.03)*Math.sin(tm*.27),cs*.022*a-ws*.030,sn*.13*a,-cs*.045*a+ws*.055);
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
  const gt=(tm+c.seed*5+11)%27,gl=smooth(0,.7,gt)*(1-smooth(2.6,3.3,gt))*(I>.95?1:0)*(1-c.cb)*(1-c.wb)*(c.flG&&c.flG.visible||c.npG&&c.npG.visible?0:1);c.gl=fresh?0:(c.gl||0)+(gl-(c.gl||0))*Math.min(1,dt*6);
  const P1=c.pole||(c.pole=_V(0,0,0)),T=c.tgt||(c.tgt=_V(0,0,0));
  for(const i of[0,1]){const s=i?1:-1;let k=0;
    if(c.gl>.004){k=c.gl;if(i)T.set(x+.115,y+.085,-.235);else T.set(x-.120+.022*Math.sin(gt*5),y+.125+.008*Math.sin(gt*5),-.215);c.wr[i].lerp(T,k);P1.set(s*.7,-.6,.3);}
    if(i&&c.wb>.004){k=Math.max(k,c.wb);T.set(c.sho[1].x+.17+.08*Math.sin(tm*8.5),c.sho[1].y+.37,c.sho[1].z-.12);c.wr[1].lerp(T,c.wb);P1.set(.9,-.35,.1);}
    if(c.cb>.004){k=c.cb;T.set(s*(c.cw+.030),c.cy-.02+Math.abs(sn)*.012*a,-.40);c.wr[i].lerp(T,k);P1.set(s*.35,-.7,.45);}
    if(c.grab&&c.grab[i]){k=1;c.wr[i].set(...c.grab[i]);P1.set(s*.8,-.5,.3);}   /* at a bench: shift.js */
    if(k){const e=bend(c.sho[i],c.wr[i],ARM[0],ARM[1],P1,c.j);if(k<.98){e.lerp(c.el[i],1-k);}courierArm(c,i,e);}else courierArm(c,i,c.el[i]);}
  courierLegs(c,.12);
  if(c.head){c.helmet.visible=false;c.face.visible=true;const gz=Math.sin(tm*.41+c.seed)*Math.sin(tm*.173+c.seed*2);c.head.rotation.set((-.03+.05*Math.sin(tm*.29+c.seed))*I-c.gl*.38-.02*a,I*(1-c.gl)*.62*gz*Math.abs(gz)+sn*.03*a+(1-I)*.10*gz,-ws*.02);c.shut.visible=(tm*.23+c.seed*.37)%1>.968;}
}

/* ---- your own body ---- */
let MYSELF=null;
/* put on whatever LOOK says, and throw away what you had on */
function dressMyself(){if(!MYSELF)return;const old=MYSELF.kit,kit=courierKit(LOOK,BIKECOLS[COOP.col][1],true);MYSELF.kit=kit;MYSELF.key=LOOK.join()+COOP.col;dressCourier(MYSELF.ride,kit);dressCourier(MYSELF.walk,kit);MYSELF.lid.geometry=kit.G.lid;old.dispose();gloveBike(OWNBIKE.fp,LOOK[3]);gloveBike(OWNBIKE.pk,LOOK[3]);}
/* the gloves on a bike's grips belong to the bike (mybike.js) */
function gloveBike(bk,id){(bk.hands||[]).forEach((h,i)=>{const n=riderHand(i?1:-1,GLOVES[id]);h.geometry.dispose();n.material.dispose();h.geometry=n.geometry;});}
/* a helmet that's off is on the seat of the bike, or on the desk in the hotel room */
function lidGoes(m,foot,bikeG,room){m.visible=foot;if(!foot)return;const inn=room>0&&typeof INN!=='undefined'&&INN,o=inn&&HROOMS[room-1],par=o?INN.inner:bikeG;if(m.parent!==par)par.add(m);
  if(o){m.position.set(o.s*5.0+.45*(o.q<0?-1:1),.904,o.zo+o.q*.30);m.rotation.set(0,(o.q<0?Math.PI:0)+Math.PI-.25,0);}else{m.position.set(...(bikeG.userData.lid||[0,1.045,.27]));m.rotation.set(-.05,.45,0);}}
const newLid=kit=>{const m=new THREE.Mesh(kit.G.lid,helmMat);m.visible=false;return m;};
function updateMyself(dt){
  styleTick(dt);wearTick(dt);if(!OWNBIKE)return;
  if(!MYSELF){const kit=courierKit(LOOK,BIKECOLS[COOP.col][1],true);MYSELF={kit,key:'',ride:makeCourier({fp:true,kit}),walk:makeCourier({fp:true,kit}),lid:newLid(kit)};OWNBIKE.fp.g.add(MYSELF.ride.g);scene.add(MYSELF.walk.g);dressMyself();}
  if(MYSELF.key!==LOOK.join()+COOP.col)dressMyself();
  lidGoes(MYSELF.lid,P.foot,OWNBIKE.pk.g,P.inside&&P.inside===INN?P.room:0);
  const M=MYSELF,{ride,walk}=M;ride.g.visible=!P.foot;walk.g.visible=P.foot;
  windOn(ride,P.foot?0:P.v);if(!P.foot){courierRide(ride,OWNBIKE.fp,dt,P.v<.6&&!(P.rev>.1),false);walk.tm=undefined;M.x=undefined;}
  else{
    /* your pace over the floor you're standing on: a boat carrying you along isn't walking */
    const b=AB.foot>=0?BOATS[AB.foot]:null;let mv=0;if(dt>0&&M.x!==undefined){const dx=FT.x-M.x-(b?b.dx||0:0),dz=FT.z-M.z-(b?b.dz||0:0);if(FT.bob!==M.bob){mv=clamp(Math.hypot(dx,dz)/dt/2.2,0,1.3);walk.back=-Math.sin(FT.yaw)*dx-Math.cos(FT.yaw)*dz<-.35*Math.hypot(dx,dz);}}
    M.x=FT.x;M.z=FT.z;M.bob=FT.bob;if(dt>0)M.amp=lerp(M.amp||0,mv,Math.min(1,dt*9));COOP.walk=M.amp||0;courierWalk(walk,FT.bob,M.amp||0,(COOP.waveT=(COOP.waveT||0)-dt)>0);
    const y=FT.yaw,bk=.165+Math.max(0,-FT.pitch)*.05;walk.g.position.set(FT.x+Math.sin(y)*bk,(FT.y||0)+(FT.hop||0)+.01,FT.z+Math.cos(y)*bk);walk.g.rotation.y=y;}
}
